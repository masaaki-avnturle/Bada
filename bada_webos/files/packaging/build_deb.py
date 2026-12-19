"""Build the Ubuntu / Debian package of Bada Files.

    python3 build_deb.py [OUT_DIR]        ->  OUT_DIR/badafiles_<ver>_all.deb

Installs the app under /opt/badafiles, the command ``badafiles`` and an entry
in the applications menu.  Needs only ``dpkg-deb`` (present on Ubuntu).
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile

_HERE = os.path.dirname(os.path.abspath(__file__))
_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(_HERE)))
sys.path.insert(0, _HERE)
import icon                                             # noqa: E402

TREES = [
    ("bada_silent_vim/bada", (".py",)),
    ("bada_webos/files", (".py", ".md")),
    ("bada_webos/apps/files/lib", (".bada",)),
]

LAUNCH = """#!/bin/sh
# Bada Files — options: --root DIR --port N --no-browser --no-gui
export PYTHONDONTWRITEBYTECODE=1
export PYTHONPATH=/opt/badafiles/bada_webos
exec /usr/bin/python3 -m files.launcher "$@"
"""

DESKTOP = """[Desktop Entry]
Type=Application
Version=1.0
Name=Bada Files
Name[ja]=Bada Files
GenericName=File Manager
GenericName[ja]=ファイル共有・ファイル管理
Comment=Every-OS file sharing and conversion, written in Bada
Comment[ja]=全OSのファイル識別・相互変換・クラウドフォルダー（Bada 言語製）
Exec=badafiles
Icon=badafiles
Terminal=false
Categories=Utility;FileTools;
Keywords=files;convert;share;
StartupNotify=false
"""


def version() -> str:
    with open(os.path.join(_ROOT, "bada_webos/files/__init__.py"),
              encoding="utf-8") as f:
        for line in f:
            if line.startswith("__version__"):
                return line.split('"')[1]
    raise SystemExit("no __version__")


def _write(path: str, data, mode: int = 0o644):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data if isinstance(data, bytes) else data.encode("utf-8"))
    os.chmod(path, mode)


def build(out_dir: str) -> str:
    ver = version()
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.abspath(os.path.join(out_dir, f"badafiles_{ver}_all.deb"))
    with tempfile.TemporaryDirectory() as tmp:
        stage = os.path.join(tmp, "badafiles")
        size = 0
        for tree, exts in TREES:
            for d, dirs, names in os.walk(os.path.join(_ROOT, tree)):
                dirs[:] = [x for x in dirs
                           if x not in ("__pycache__", "packaging")]
                for n in names:
                    if n.endswith(exts):
                        src = os.path.join(d, n)
                        dst = os.path.join(stage, "opt/badafiles",
                                           os.path.relpath(src, _ROOT))
                        os.makedirs(os.path.dirname(dst), exist_ok=True)
                        shutil.copyfile(src, dst)
                        os.chmod(dst, 0o644)
                        size += os.path.getsize(dst)
        with open(os.path.join(_ROOT, "LICENSE"), "rb") as f:
            _write(os.path.join(stage, "usr/share/doc/badafiles/copyright"),
                   f.read())
        _write(os.path.join(stage, "usr/bin/badafiles"), LAUNCH, 0o755)
        _write(os.path.join(stage, "usr/share/applications/badafiles.desktop"),
               DESKTOP)
        _write(os.path.join(
            stage, "usr/share/icons/hicolor/256x256/apps/badafiles.png"),
            icon.png(256))
        _write(os.path.join(stage, "DEBIAN/control"), f"""Package: badafiles
Version: {ver}
Section: utils
Priority: optional
Architecture: all
Depends: python3 (>= 3.10), python3-tk, libx11-6
Recommends: xdg-utils
Installed-Size: {size // 1024 + 64}
Maintainer: Bada Files maintainers <badafiles@users.noreply.github.com>
Homepage: https://github.com/masaaki-avnturle/Bada
Description: every-OS file sharing and conversion, written in Bada
 Bada Files is a file manager whose logic runs on the Bada language VM:
 tolerant file identification for every operating system, mutual file
 conversion with the Reviser, cut and paste, cloud folders in the ext4,
 NTFS, HFS+ and FAT32 formats, and FileMaker-style records and joins.
 It serves its interface to the browser on this computer only.
""")
        for d, dirs, _ in os.walk(stage):
            os.chmod(d, 0o755)
        subprocess.run(["dpkg-deb", "--root-owner-group", "-Zxz",
                        "--build", stage, out], check=True)
    return out


if __name__ == "__main__":
    print("wrote", build(sys.argv[1] if len(sys.argv) > 1 else "dist"))
