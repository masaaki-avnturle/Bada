"""Build the Windows installer of Bada Files (run on Windows).

    pip install pyinstaller
    python build_windows.py [OUT_DIR]     ->  OUT_DIR\\BadaFiles-Setup.exe

PyInstaller freezes the launcher with its own Python (the user installs
nothing else); Inno Setup wraps the result in an installer.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(_HERE)))
sys.path.insert(0, _HERE)
import icon                                             # noqa: E402
from build_deb import version                           # noqa: E402


def iscc() -> str:
    found = shutil.which("iscc") or shutil.which("ISCC")
    if found:
        return found
    for base in (os.environ.get("ProgramFiles(x86)"),
                 os.environ.get("ProgramFiles")):
        p = os.path.join(base or "", "Inno Setup 6", "ISCC.exe")
        if os.path.exists(p):
            return p
    raise SystemExit("Inno Setup 6 (ISCC.exe) not found")


def build(out_dir: str) -> str:
    out_dir = os.path.abspath(out_dir)
    work = os.path.join(_ROOT, "build", "badafiles-win")
    os.makedirs(work, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    ico = os.path.join(work, "badafiles.ico")
    with open(ico, "wb") as f:
        f.write(icon.ico())
    lib = os.path.join(_ROOT, "bada_webos", "apps", "files", "lib")
    subprocess.run([
        sys.executable, "-m", "PyInstaller", "--noconfirm", "--clean",
        "--windowed", "--onedir", "--name", "BadaFiles", "--icon", ico,
        "--paths", os.path.join(_ROOT, "bada_webos"),
        "--paths", os.path.join(_ROOT, "bada_silent_vim"),
        "--add-data", lib + os.pathsep + os.path.join("apps", "files", "lib"),
        "--distpath", os.path.join(work, "dist"),
        "--workpath", os.path.join(work, "work"),
        "--specpath", work,
        os.path.join(_HERE, "windows", "badafiles_entry.py"),
    ], check=True)
    subprocess.run([
        iscc(), "/Qp", "/DAppVersion=" + version(),
        "/DSourceDir=" + os.path.join(work, "dist", "BadaFiles"),
        "/DOutDir=" + out_dir, "/DIconFile=" + ico,
        os.path.join(_HERE, "windows", "BadaFiles.iss"),
    ], check=True)
    return os.path.join(out_dir, "BadaFiles-Setup.exe")


if __name__ == "__main__":
    print("wrote", build(sys.argv[1] if len(sys.argv) > 1 else "dist"))
