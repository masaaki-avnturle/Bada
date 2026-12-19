"""The Bada Files sharing server (Python stdlib only).

Serves the Files UI and a small JSON API over one drive directory.  Whoever
pulls a file gets it revised for *their* operating system (read from the
User-Agent by the Bada function ``ua_os``) unless they ask for it as stored.

    python3 cli.py files serve --root ~/BadaFiles            # this computer
    python3 cli.py files serve --host 0.0.0.0 --pin 2468     # share on a LAN
"""

from __future__ import annotations

import csv
import hashlib
import hmac
import io
import json
import mimetypes
import os
import shutil
import tempfile
import urllib.parse
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from . import bridge, exchange, osclip, ui
from .store import FileStore, StoreError

MAX_JSON = 1 << 20
INLINE = ("image/", "audio/", "video/", "application/pdf")


@lru_cache(maxsize=256)
def client_os(user_agent: str) -> str:
    return bridge.ua_os(user_agent)


def _disposition(kind: str, name: str) -> str:
    ascii_name = name.encode("ascii", "replace").decode().replace('"', "_")
    return (f'{kind}; filename="{ascii_name}"; '
            f"filename*=UTF-8''{urllib.parse.quote(name, safe='')}")


class Handler(BaseHTTPRequestHandler):
    server_version = "BadaFiles/1.0"
    protocol_version = "HTTP/1.1"

    # the server object carries: store, pin_hash, max_upload, quiet
    @property
    def store(self) -> FileStore:
        return self.server.store

    def log_message(self, fmt, *args):
        if not self.server.quiet:
            super().log_message(fmt, *args)

    # -- helpers -------------------------------------------------------------
    def _send(self, code: int, body: bytes, ctype: str, extra=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, obj, code: int = 200):
        self._send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"),
                   "application/json; charset=utf-8")

    def _error(self, code: int, msg: str):
        self._json({"error": msg}, code)

    def _stream(self, path: str, name: str, ctype: str, kind: str,
                extra=None):
        size = os.path.getsize(path)
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(size))
        self.send_header("Content-Disposition", _disposition(kind, name))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "sandbox")
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        with open(path, "rb") as f:
            shutil.copyfileobj(f, self.wfile, 1 << 16)

    def _authorised(self) -> bool:
        want = self.server.pin_hash
        if not want:
            return True
        for part in self.headers.get("Cookie", "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == "badapin" and hmac.compare_digest(v, want):
                return True
        return False

    def _local(self) -> bool:
        """The browser runs on this machine — only then may a request touch
        the machine's own clipboard (and, through it, files outside the
        drive)."""
        return self.client_address[0] in ("127.0.0.1", "::1",
                                          "::ffff:127.0.0.1")

    def _osclip(self, route: str, body: dict):
        s = self.store
        if not self._local() or not osclip.backend():
            raise StoreError("the OS clipboard is only available in Bada "
                             "Files running on this computer")
        if route == "/api/osclip":
            got = osclip.read()
            if not got:
                return {"files": 0}
            own = all(s.inside(p) or p.startswith(self.server.clip_dir + os.sep)
                      for p in got["paths"])
            return {"files": len(got["paths"]), "mode": got["mode"],
                    "own": own, "names": [os.path.basename(p.rstrip("/\\"))
                                          for p in got["paths"][:5]]}
        if route == "/api/osclip/copy":
            mode = body.get("mode", "copy")
            shutil.rmtree(self.server.clip_dir, ignore_errors=True)
            paths, staged = s.host_paths(list(body["paths"]),
                                         self.server.clip_dir)
            if staged and mode == "cut":
                mode = "copy"       # a staged copy cannot stand for a move
            osclip.write(paths, mode)
            return {"count": len(paths), "mode": mode, "staged": staged}
        if route == "/api/osclip/paste":
            got = osclip.read()
            if not got:
                return {"files": 0}
            if all(s.inside(p) or p.startswith(self.server.clip_dir + os.sep)
                   for p in got["paths"]):
                return {"files": len(got["paths"]), "own": True}
            out = s.import_host(got["paths"], body.get("dest", ""),
                                move=got["mode"] == "cut")
            out["files"] = len(got["paths"])
            return out
        raise StoreError("unknown clipboard request")

    def _client_os(self) -> str:
        return client_os(self.headers.get("User-Agent", ""))

    def _send_export(self, vpath: str, to_os: str):
        name, src, data = self.store.export(vpath, to_os)
        ctype = mimetypes.guess_type(name)[0] or "application/octet-stream"
        if data == "tmp":
            try:
                self._stream(src, name, "application/zip", "attachment")
            finally:
                os.remove(src)
        elif data is None:
            self._stream(src, name, ctype, "attachment")
        else:
            self._send(200, data, ctype, {
                "Content-Disposition": _disposition("attachment", name),
                "Content-Security-Policy": "sandbox"})

    # -- GET -----------------------------------------------------------------
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        url = urllib.parse.urlsplit(self.path)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
        route = url.path
        try:
            if route.startswith("/s/"):
                vpath = self.store.shared_path(route[3:])
                os_id = q.get("os") or self._client_os()
                return self._send_export(vpath, "" if os_id == "asis" else os_id)
            if route == "/login":
                pin = q.get("pin", "")
                h = hashlib.sha256(pin.encode()).hexdigest()
                if self.server.pin_hash and hmac.compare_digest(
                        h, self.server.pin_hash):
                    return self._send(303, b"", "text/plain", {
                        "Location": "/",
                        "Set-Cookie": f"badapin={h}; Path=/; HttpOnly; "
                                      "SameSite=Strict"})
                return self._send(200, ui.login_page(bool(pin)).encode(),
                                  "text/html; charset=utf-8")
            if not self._authorised():
                if route.startswith("/api/"):
                    return self._error(401, "PIN required")
                return self._send(303, b"", "text/plain",
                                  {"Location": "/login"})
            if route in ("/", "/index.html"):
                return self._send(200, ui.page().encode("utf-8"),
                                  "text/html; charset=utf-8")
            if route == "/api/osclip":
                return self._json(self._osclip(route, {}))
            if route == "/api/meta":
                return self._json({
                    "client_os": self._client_os(),
                    "host_os": self.store.host_os,
                    "osclip": osclip.backend() if self._local() else "",
                    "oses": bridge.os_catalog(),
                    "fields": bridge.fields(),
                    "layouts": bridge.layouts(),
                    "fss": bridge.fs_catalog(),
                    "relationships": bridge.relationships(),
                    "jfields": bridge.jfields(),
                    "join_ops": bridge.join_ops()})
            if route == "/api/related":
                return self._json(self.store.related(
                    q.get("path", ""), q.get("rel", ""),
                    json.loads(q.get("custom") or "null")))
            if route == "/api/export":
                fmt = q.get("format", "fmpxml")
                if fmt not in exchange.FORMATS:
                    return self._error(400, "unknown export format")
                res = self.store.find(
                    q.get("scope", "folder:"),
                    requests=json.loads(q.get("find") or "[]"),
                    quick=q.get("q", ""),
                    sort=json.loads(q.get("sort") or "[]"))
                ext, ctype = exchange.FORMATS[fmt]
                text = exchange.to_text(res["records"], fmt)
                if fmt == "csv":
                    text = "\ufeff" + text
                return self._send(200, text.encode("utf-8"), ctype, {
                    "Content-Disposition":
                    _disposition("attachment", "bada-files." + ext)})
            if route in ("/api/records", "/api/export.csv"):
                res = self.store.find(
                    q.get("scope", "folder:"),
                    requests=json.loads(q.get("find") or "[]"),
                    quick=q.get("q", ""),
                    sort=json.loads(q.get("sort") or "[]"))
                if route == "/api/records":
                    return self._json(res)
                buf = io.StringIO()
                w = csv.writer(buf)
                cols = ["name", "kind", "type", "os_text", "ext", "size",
                        "modified", "folder", "tags", "memo", "eol", "how"]
                w.writerow(cols)
                for r in res["records"]:
                    w.writerow([r[c] for c in cols])
                return self._send(
                    200, ("﻿" + buf.getvalue()).encode("utf-8"),
                    "text/csv; charset=utf-8",
                    {"Content-Disposition":
                     _disposition("attachment", "bada-files.csv")})
            if route == "/api/info":
                return self._json(self.store.info(q.get("path", "")))
            if route == "/api/raw":
                vpath = self.store.norm(q.get("path", ""))
                p = self.store.abs(vpath)
                if not os.path.isfile(p):
                    return self._error(404, "not a file")
                rec = self.store.record(vpath)
                ctype = mimetypes.guess_type(rec["name"])[0] or ""
                if rec["kind"] == "image" and rec["how"] == "content":
                    ctype = {"PNG image": "image/png",
                             "JPEG image": "image/jpeg",
                             "GIF image": "image/gif",
                             "WebP image": "image/webp"}.get(rec["type"], ctype)
                if not ctype.startswith(INLINE):
                    ctype = ("text/plain; charset=utf-8" if rec["is_text"]
                             else "application/octet-stream")
                return self._stream(p, rec["name"], ctype, "inline")
            if route == "/api/export-fs":
                name, tmp = self.store.export_fs(q.get("path", ""))
                try:
                    return self._stream(
                        tmp, name, "application/x-tar" if name.endswith(".tar")
                        else "application/zip", "attachment")
                finally:
                    os.remove(tmp)
            if route == "/api/download":
                os_id = q.get("os") or self._client_os()
                return self._send_export(
                    q.get("path", ""), "" if os_id == "asis" else os_id)
            return self._error(404, "not found")
        except StoreError as e:
            return self._error(400, str(e))
        except (ValueError, KeyError, TypeError) as e:
            return self._error(400, f"bad request: {e}")
        except OSError as e:
            return self._error(500, e.strerror or str(e))

    # -- POST ----------------------------------------------------------------
    def do_POST(self):
        url = urllib.parse.urlsplit(self.path)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
        route = url.path
        length = int(self.headers.get("Content-Length") or 0)
        try:
            # a custom header cannot be sent cross-site without CORS consent
            if self.headers.get("X-Bada-Files") != "1":
                self.close_connection = True
                return self._error(403, "missing X-Bada-Files header")
            if not self._authorised():
                self.close_connection = True
                return self._error(401, "PIN required")
            if route == "/api/upload":
                if length > self.server.max_upload:
                    self.close_connection = True
                    return self._error(413, "file too large for this server")
                v = self.store.save_upload(
                    q.get("path", ""), q.get("name", ""), self.rfile, length,
                    int(q.get("mtime") or 0))
                return self._json({"path": v})
            if route == "/api/import":
                if length > 16 * MAX_JSON:
                    self.close_connection = True
                    return self._error(413, "import file too large")
                rows = exchange.parse(self.rfile.read(length))
                return self._json(self.store.import_fields(rows))
            if length > MAX_JSON:
                self.close_connection = True
                return self._error(413, "request too large")
            body = json.loads(self.rfile.read(length) or b"{}")
            s = self.store
            if route == "/api/mkdir":
                return self._json({"path": s.mkdir(body.get("path", ""),
                                                   body.get("name", ""))})
            if route == "/api/rename":
                return self._json({"path": s.rename(body["path"],
                                                    body["name"])})
            if route == "/api/fields":
                s.set_fields(body["path"], str(body.get("tags", "")),
                             str(body.get("memo", "")))
                return self._json({"ok": True})
            if route.startswith("/api/osclip/"):
                return self._json(self._osclip(route, body))
            if route == "/api/attr":
                return self._json(s.set_attr(body["path"], body["key"],
                                             body.get("value")))
            if route == "/api/paste":
                return self._json(s.paste(body["mode"], list(body["paths"]),
                                          body.get("dest", "")))
            if route == "/api/trash":
                return self._json({"count": s.trash(list(body["paths"]))})
            if route == "/api/restore":
                return self._json({"paths": s.restore(list(body["paths"]))})
            if route == "/api/empty-trash":
                return self._json({"count": s.empty_trash()})
            if route == "/api/convert":
                return self._json(s.convert(body["path"], body["os"]))
            if route == "/api/share":
                return self._json({"token": s.share(body["path"])})
            if route == "/api/unshare":
                s.unshare(body["path"])
                return self._json({"ok": True})
            return self._error(404, "not found")
        except StoreError as e:
            return self._error(400, str(e))
        except (ValueError, KeyError, TypeError) as e:
            return self._error(400, f"bad request: {e}")
        except OSError as e:
            return self._error(500, e.strerror or str(e))


class _Server(ThreadingHTTPServer):
    def server_bind(self):
        # HTTPServer looks the host name up here (getfqdn), which can stall
        # where there is no resolver; the name is not used by this app
        import socketserver
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = self.server_address[:2]


def make_server(root: str, host: str = "127.0.0.1", port: int = 8765,
                pin: str = "", max_upload: int = 2 << 30,
                quiet: bool = False) -> ThreadingHTTPServer:
    srv = _Server((host, port), Handler)
    srv.daemon_threads = True
    srv.store = FileStore(root)
    srv.pin_hash = hashlib.sha256(pin.encode()).hexdigest() if pin else ""
    srv.max_upload = max_upload
    srv.quiet = quiet
    # where copies made for the OS clipboard wait to be pasted
    srv.clip_dir = os.path.join(tempfile.gettempdir(),
                                f"badafiles-clip-{os.getpid()}-{port}")
    return srv


def seed_demo(store: FileStore) -> None:
    """Fill an empty drive (and the cloud volumes) with the sample files."""
    from . import demo as demo_mod
    if not [n for n in os.listdir(store.root)
            if not n.startswith(".") and n != "Cloud"]:
        demo_mod.seed(store)
    demo_mod.seed_cloud(store)


def serve(root: str, host: str = "127.0.0.1", port: int = 8765,
          pin: str = "", demo: bool = False) -> None:
    srv = make_server(root, host, port, pin)
    srv.store.ensure_cloud()
    if demo:
        seed_demo(srv.store)
    shown = "localhost" if host in ("127.0.0.1", "0.0.0.0") else host
    print(f"Bada Files — drive {srv.store.root}")
    print(f"  open http://{shown}:{srv.server_address[1]}/")
    if host == "0.0.0.0":
        print("  shared on the network"
              + ("" if pin else " — WITHOUT a PIN: anyone on it can read "
                 "and change this folder (use --pin)"))
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print()
    finally:
        srv.server_close()
