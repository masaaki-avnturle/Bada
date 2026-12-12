"""Run Bada Files on its own:  ``python3 -m files [serve] [options]``."""

from __future__ import annotations

import argparse
import os

from .server import serve


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(
        prog="badafiles", description="Bada Files — every-OS file sharing")
    ap.add_argument("action", nargs="?", default="serve", choices=["serve"])
    ap.add_argument("--root", default="~/BadaFiles",
                    help="the folder to open as the drive")
    ap.add_argument("--host", default="127.0.0.1",
                    help="0.0.0.0 shares on the local network (use --pin)")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--pin", default="")
    ap.add_argument("--demo", action="store_true",
                    help="fill an empty drive with samples from every OS")
    a = ap.parse_args(argv)
    serve(os.path.expanduser(a.root), a.host, a.port, a.pin, a.demo)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
