"""Build the standalone Bada Files package (a zip that runs with Python 3).

    python3 -m files.package [OUT_DIR]

The package holds only what the app needs: the Bada compiler + VM, the Bada
libraries, the Python host, start scripts and the read-only snapshot page.
"""

from __future__ import annotations

import os
import sys
import zipfile

_PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ROOT = os.path.dirname(_PKG)
NAME = "BadaFiles"

TREES = [
    ("bada_silent_vim/bada", (".py",)),
    ("bada_webos/files", (".py", ".md", ".png")),
    ("bada_webos/apps/files/lib", (".bada",)),
]
FILES = ["LICENSE", "bada_webos/examples/files.html"]

START_SH = """#!/bin/sh
# Bada Files — macOS / Linux.  Options: --root DIR --host 0.0.0.0 --pin 1234
cd "$(dirname "$0")/bada_webos" || exit 1
exec python3 -m files serve --demo "$@"
"""
START_BAT = """@echo off\r
rem Bada Files - Windows.  Options: --root DIR --host 0.0.0.0 --pin 1234\r
cd /d "%~dp0bada_webos"\r
py -3 -m files serve --demo %*\r
if errorlevel 1 pause\r
"""
README = """Bada Files
==========

A file-sharing file manager whose logic is written in the Bada language.
Needs Python 3.10 or later; nothing else to install.

  macOS / Linux :  sh start.sh          (or double-click start.command)
  Windows       :  double-click start.bat

Then open  http://localhost:8765/  in a browser.

The first start fills ~/BadaFiles with sample files from every operating
system (only if that folder is empty).  To open another folder, or to share
on the local network:

  sh start.sh --root /path/to/folder
  sh start.sh --host 0.0.0.0 --pin 2468

bada_webos/examples/files.html is a read-only snapshot that opens without
the server.  Full documentation: bada_webos/files/README.md
"""


def build(out_dir: str) -> str:
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, NAME + ".zip")
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        def add_text(arc: str, text: str, mode: int = 0o644):
            zi = zipfile.ZipInfo(f"{NAME}/{arc}")
            zi.external_attr = (0o100000 | mode) << 16
            zi.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(zi, text)

        for tree, exts in TREES:
            base = os.path.join(_ROOT, tree)
            for d, dirs, names in os.walk(base):
                dirs[:] = sorted(x for x in dirs
                                 if x not in ("__pycache__", "packaging"))
                for n in sorted(names):
                    if n.endswith(exts):
                        full = os.path.join(d, n)
                        z.write(full, f"{NAME}/" + os.path.relpath(
                            full, _ROOT).replace(os.sep, "/"))
        for f in FILES:
            z.write(os.path.join(_ROOT, f), f"{NAME}/{f}")
        add_text("start.sh", START_SH, 0o755)
        add_text("start.command", START_SH, 0o755)
        add_text("start.bat", START_BAT)
        add_text("README.txt", README)
    return path


if __name__ == "__main__":
    print("wrote", build(sys.argv[1] if len(sys.argv) > 1 else "dist"))
