#!/usr/bin/env python3
"""bifrost-bridge — Asgard OS のローカルブリッジ「Yggdrasil」

Bada GUI GPT "Bifröst" (単一 HTML) と Ubuntu のデスクトップアプリをつなぐ、
ループバック専用の小さな HTTP サーバ。標準ライブラリのみ。

  GET  /apps                 インストール済みの .desktop アプリ一覧
  GET  /status               ホスト名・カーネル・メモリ・ディスク・IP (読み取りのみ)
  POST /launch {"id": ...}   一覧にあるアプリを起動 (gtk-launch)
  POST /open   {"name","b64"} ファイルを ~/Bifrost/ に保存して既定アプリで開く

安全のための制限:
  * 127.0.0.1 にしか bind しない (外部からは到達できない)
  * すべての要求に X-Bifrost-Token が必要 (~/.cache/bifrost/token, 権限 0600)
  * Host ヘッダを検査 (DNS リバインディング対策)
  * 起動できるのは一覧に載っている .desktop の ID だけ (任意コマンドは実行しない)
  * 保存先は ~/Bifrost/ 直下のみ (パス区切りを含む名前は拒否)、上限 8 MiB

  bifrost-bridge.py [--port 7341]     起動
  bifrost-bridge.py --self-test       自己テスト (何も起動しない)
"""
import base64
import hmac
import json
import os
import re
import secrets
import shlex
import shutil
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 7341
MAX_BODY = 12 * 1024 * 1024
MAX_FILE = 8 * 1024 * 1024
CATEGORIES = [
    ("X-Bada", "Bada"),
    ("Office", "オフィス"), ("Graphics", "グラフィックス"), ("AudioVideo", "音声・動画"), ("Audio", "音声・動画"),
    ("Video", "音声・動画"), ("Network", "インターネット"), ("Development", "開発"), ("TextEditor", "エディタ"),
    ("Education", "教育・科学"), ("Science", "教育・科学"), ("Game", "ゲーム"), ("Settings", "設定"),
    ("System", "システム"), ("Utility", "ユーティリティ"),
]


def app_dirs():
    home = os.path.expanduser("~")
    data = [os.environ.get("XDG_DATA_HOME") or os.path.join(home, ".local", "share")]
    data += (os.environ.get("XDG_DATA_DIRS") or "/usr/local/share:/usr/share").split(":")
    data += ["/var/lib/snapd/desktop", "/var/lib/flatpak/exports/share"]
    return [os.path.join(d, "applications") for d in data if d]


def parse_desktop(path):
    """[Desktop Entry] セクションだけを読む (configparser は % を嫌うので自前)。"""
    entry, on = {}, False
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            for line in f:
                line = line.strip()
                if line.startswith("["):
                    on = line == "[Desktop Entry]"
                elif on and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    entry[k.strip()] = v.strip()
    except OSError:
        return None
    return entry


def scan_apps():
    apps = {}
    for d in app_dirs():
        if not os.path.isdir(d):
            continue
        for name in sorted(os.listdir(d)):
            if not name.endswith(".desktop"):
                continue
            app_id = name[:-len(".desktop")]
            if app_id in apps:
                continue                      # 先に見つかった方 (ユーザ側) を優先
            e = parse_desktop(os.path.join(d, name))
            if not e or e.get("Type") != "Application" or not e.get("Exec"):
                continue
            if e.get("NoDisplay") == "true" or e.get("Hidden") == "true":
                continue
            cats = [c for c in e.get("Categories", "").split(";") if c]
            label = next((ja for key, ja in CATEGORIES if key in cats), "その他")
            apps[app_id] = {
                "id": app_id,
                "name": e.get("Name[ja]") or e.get("Name") or app_id,
                "category": label,
                "exec": e["Exec"],
                "mime": [m for m in e.get("MimeType", "").split(";") if m][:40],
            }
    return apps


def human(n):
    for unit in ("B", "KiB", "MiB", "GiB", "TiB"):
        if n < 1024 or unit == "TiB":
            return ("%d %s" % (n, unit)) if unit == "B" else ("%.1f %s" % (n, unit))
        n /= 1024.0


def status():
    import socket
    mem = {}
    try:
        with open("/proc/meminfo") as f:
            for line in f:
                k, v = line.split(":", 1)
                mem[k] = int(v.split()[0]) * 1024
    except (OSError, ValueError):
        pass
    try:
        with open("/proc/uptime") as f:
            up = int(float(f.read().split()[0]))
        uptime = "%d 時間 %d 分" % (up // 3600, up % 3600 // 60)
    except (OSError, ValueError):
        uptime = "—"
    ip = ""
    try:                                       # 経路表を引くだけで、パケットは送らない
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("192.0.2.1", 9))
        ip = s.getsockname()[0]
        s.close()
    except OSError:
        pass
    du = shutil.disk_usage("/")
    return {"os": "Asgard", "hostname": socket.gethostname(), "kernel": os.uname().release, "uptime": uptime,
            "mem": "%s / %s" % (human(mem.get("MemAvailable", 0)), human(mem.get("MemTotal", 0))),
            "disk": "%s / %s" % (human(du.free), human(du.total)), "ip": ip}


def launch(app):
    if os.environ.get("BIFROST_DRY_RUN"):
        return True
    if shutil.which("gtk-launch"):
        cmd = ["gtk-launch", app["id"]]
    else:                                      # %f %U などのフィールドコードを落として実行
        cmd = [a for a in shlex.split(re.sub(r"%[a-zA-Z]", "", app["exec"])) if a]
    try:
        subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                         stderr=subprocess.DEVNULL, start_new_session=True)
        return True
    except OSError:
        return False


def safe_name(name):
    name = str(name or "")
    if not name or "/" in name or "\\" in name or "\0" in name or name.startswith(".") or len(name.encode()) > 200:
        return None
    return name


def token_path():
    return os.path.join(os.environ.get("XDG_CACHE_HOME") or os.path.expanduser("~/.cache"), "bifrost", "token")


def load_token():
    path = token_path()
    os.makedirs(os.path.dirname(path), mode=0o700, exist_ok=True)
    token = secrets.token_urlsafe(24)
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write(token)
    return token


class Handler(BaseHTTPRequestHandler):
    server_version = "BifrostBridge/1.0"
    token = ""

    def log_message(self, *args):
        pass

    def reply(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")       # トークン必須なので origin は問わない
        self.send_header("Access-Control-Allow-Headers", "X-Bifrost-Token, Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def allowed(self):
        port = self.server.server_address[1]
        if self.headers.get("Host") not in ("127.0.0.1:%d" % port, "localhost:%d" % port):
            self.reply(403, {"error": "bad host"})
            return False
        if not hmac.compare_digest(self.headers.get("X-Bifrost-Token", ""), self.token):
            self.reply(401, {"error": "token required"})
            return False
        return True

    def do_OPTIONS(self):
        self.reply(200, {})

    def do_GET(self):
        if not self.allowed():
            return
        if self.path == "/apps":
            apps = sorted(scan_apps().values(), key=lambda a: (a["category"], a["name"].lower()))
            self.reply(200, {"os": "Asgard", "apps": [{k: a[k] for k in ("id", "name", "category", "mime")} for a in apps]})
        elif self.path == "/status":
            self.reply(200, status())
        else:
            self.reply(404, {"error": "not found"})

    def do_POST(self):
        if not self.allowed():
            return
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if n < 0 or n > MAX_BODY:
                return self.reply(413, {"error": "too large"})
            body = json.loads(self.rfile.read(n) or b"{}")
            if not isinstance(body, dict):
                raise ValueError
        except ValueError:
            return self.reply(400, {"error": "bad json"})
        if self.path == "/launch":
            app = scan_apps().get(str(body.get("id", "")))
            if not app:
                return self.reply(404, {"error": "unknown app"})
            return self.reply(200 if launch(app) else 500, {"launched": app["id"]})
        if self.path == "/open":
            name = safe_name(body.get("name"))
            if not name:
                return self.reply(400, {"error": "bad name"})
            try:
                data = base64.b64decode(str(body.get("b64", "")), validate=True)
            except ValueError:
                return self.reply(400, {"error": "bad base64"})
            if len(data) > MAX_FILE:
                return self.reply(413, {"error": "too large"})
            folder = os.path.join(os.path.expanduser("~"), "Bifrost")
            os.makedirs(folder, exist_ok=True)
            path = os.path.join(folder, name)
            with open(path, "wb") as f:
                f.write(data)
            if not os.environ.get("BIFROST_DRY_RUN") and shutil.which("xdg-open"):
                subprocess.Popen(["xdg-open", path], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                                 stderr=subprocess.DEVNULL, start_new_session=True)
            return self.reply(200, {"name": name, "bytes": len(data)})
        self.reply(404, {"error": "not found"})


def serve(port):
    Handler.token = load_token()
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    return httpd


def self_test():
    import tempfile
    import threading
    import urllib.error
    import urllib.request
    tmp = tempfile.mkdtemp(prefix="bifrost-test-")
    os.environ.update(HOME=tmp, XDG_CACHE_HOME=os.path.join(tmp, "cache"), XDG_DATA_HOME=os.path.join(tmp, "data"),
                      XDG_DATA_DIRS=os.path.join(tmp, "none"), BIFROST_DRY_RUN="1")
    apps = os.path.join(tmp, "data", "applications")
    os.makedirs(apps)
    with open(os.path.join(apps, "calc.desktop"), "w", encoding="utf-8") as f:
        f.write("[Desktop Entry]\nType=Application\nName=Calc\nName[ja]=表計算\nExec=calc %U\nCategories=Office;Spreadsheet;\nMimeType=text/csv;\n")
    with open(os.path.join(apps, "hidden.desktop"), "w", encoding="utf-8") as f:
        f.write("[Desktop Entry]\nType=Application\nName=Hidden\nExec=x\nNoDisplay=true\n")
    httpd = serve(0)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    with open(token_path()) as f:
        token = f.read()

    def call(path, body=None, tok=token, host=None):
        req = urllib.request.Request("http://127.0.0.1:%d%s" % (port, path), data=None if body is None else json.dumps(body).encode())
        req.add_header("X-Bifrost-Token", tok)
        if host:
            req.add_header("Host", host)
        try:
            with urllib.request.urlopen(req, timeout=5) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    checks = []
    st, d = call("/apps")
    checks.append(("一覧 (NoDisplay は除外・日本語名・分類)", st == 200 and [(a["id"], a["name"], a["category"]) for a in d["apps"]] == [("calc", "表計算", "オフィス")]))
    with open(os.path.join(apps, "bada-mimir.desktop"), "w", encoding="utf-8") as f:
        f.write("[Desktop Entry]\nType=Application\nName=Mimir\nExec=/usr/local/bin/bada-launcher --html mimir/index.html\nCategories=X-Bada;Utility;\n")
    st, d = call("/apps")
    checks.append(("Bada アプリは Bada 分類で一覧に出る", [a["category"] for a in d["apps"] if a["id"] == "bada-mimir"] == ["Bada"]))
    st, d = call("/status")
    checks.append(("状態 (ホスト名・カーネル・メモリ・ディスク)", st == 200 and d["hostname"] and d["kernel"] and "/" in d["mem"] and "/" in d["disk"]))
    checks.append(("状態もトークン必須", call("/status", tok="x")[0] == 401))
    checks.append(("トークン無しは 401", call("/apps", tok="wrong")[0] == 401))
    checks.append(("Host 偽装は 403", call("/apps", host="evil.example:%d" % port)[0] == 403))
    checks.append(("一覧にあるアプリの起動", call("/launch", {"id": "calc"})[0] == 200))
    checks.append(("一覧に無い ID は 404", call("/launch", {"id": "rm -rf /"})[0] == 404))
    checks.append(("非表示アプリは起動不可", call("/launch", {"id": "hidden"})[0] == 404))
    st, d = call("/open", {"name": "表.csv", "b64": base64.b64encode("a,b\n".encode()).decode()})
    saved = os.path.join(tmp, "Bifrost", "表.csv")
    checks.append(("ファイルを ~/Bifrost/ に保存", st == 200 and os.path.isfile(saved) and open(saved).read() == "a,b\n"))
    checks.append(("パスを含む名前は拒否", call("/open", {"name": "../x", "b64": ""})[0] == 400 and call("/open", {"name": ".bashrc", "b64": ""})[0] == 400))
    checks.append(("不正な Base64 は拒否", call("/open", {"name": "x.txt", "b64": "@@"})[0] == 400))
    checks.append(("トークンファイルは 0600", (os.stat(token_path()).st_mode & 0o777) == 0o600))
    httpd.shutdown()
    shutil.rmtree(tmp, ignore_errors=True)
    bad = [name for name, ok in checks if not ok]
    for name, ok in checks:
        print(("  ok  " if ok else "  NG  ") + name)
    print("bifrost-bridge self-test: %d/%d" % (len(checks) - len(bad), len(checks)))
    return 1 if bad else 0


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        sys.exit(self_test())
    port = int(sys.argv[sys.argv.index("--port") + 1]) if "--port" in sys.argv else PORT
    server = serve(port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
