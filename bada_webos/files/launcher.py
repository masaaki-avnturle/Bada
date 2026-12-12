"""Desktop launcher for Bada Files (the installed Windows / Ubuntu app).

    python3 -m files.launcher [--root DIR] [--port N] [--no-browser] [--no-gui]

Starts the server on this computer only (127.0.0.1), opens the browser on it
and shows a small window with "open" and "quit" buttons.  A second start does
not run a second server: it just opens the browser on the running one.
"""

from __future__ import annotations

import argparse
import json
import os
import threading
import urllib.request
import webbrowser

from .server import make_server, seed_demo

TITLE = "Bada Files"


def running(port: int) -> bool:
    """True when a Bada Files server already answers on this port."""
    try:
        with urllib.request.urlopen(
                f"http://127.0.0.1:{port}/api/meta", timeout=1.5) as r:
            return "host_os" in json.loads(r.read().decode("utf-8"))
    except (OSError, ValueError):
        return False


def start(root: str, port: int = 8765, demo: bool = True, tries: int = 20):
    """Start the server in a background thread on the first free port."""
    last = None
    for p in range(port, port + tries):
        try:
            srv = make_server(root, "127.0.0.1", p, quiet=True)
            break
        except OSError as e:
            last = e
    else:
        raise last
    srv.store.ensure_cloud()
    if demo:
        seed_demo(srv.store)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def _window(url: str, root: str) -> bool:
    """The small control window; False when no display / tkinter is there."""
    try:
        import tkinter as tk
        win = tk.Tk()
    except Exception:
        return False
    win.title(TITLE)
    win.resizable(False, False)
    tk.Label(win, text="Bada Files を実行中です", font=("", 13, "bold"),
             padx=28, pady=10).pack()
    tk.Label(win, text=url, fg="#0a58ca", padx=28).pack()
    tk.Label(win, text="ドライブ: " + root, fg="#555", padx=28, pady=6).pack()
    row = tk.Frame(win, padx=20, pady=12)
    row.pack()
    tk.Button(row, text="ブラウザで開く", width=16,
              command=lambda: webbrowser.open(url)).pack(side="left", padx=6)
    tk.Button(row, text="終了", width=10,
              command=win.destroy).pack(side="left", padx=6)
    win.mainloop()
    return True


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="badafiles", description=TITLE)
    ap.add_argument("--root", default="~/BadaFiles",
                    help="the folder to open as the drive")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--no-demo", action="store_true",
                    help="do not fill an empty drive with samples")
    ap.add_argument("--no-browser", action="store_true")
    ap.add_argument("--no-gui", action="store_true",
                    help="no control window; run until the process is stopped")
    a = ap.parse_args(argv)
    root = os.path.abspath(os.path.expanduser(a.root))

    if running(a.port):
        if not a.no_browser:
            webbrowser.open(f"http://localhost:{a.port}/")
        return 0
    srv = start(root, a.port, demo=not a.no_demo)
    url = f"http://localhost:{srv.server_address[1]}/"
    if not a.no_browser:
        webbrowser.open(url)
    if a.no_gui or not _window(url, root):
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            pass
    srv.shutdown()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
