#!/usr/bin/env python3
"""bundle_apps.py — apps.json に載っている Bada アプリを 1 か所に集める

  bundle_apps.py <dest>                     リポジトリ相対パスのまま <dest>/ へコピー
  bundle_apps.py <dest> --desktop <dir>     加えて OS 用の .desktop を <dir>/ に生成

各アプリは「入口の HTML があるフォルダ以下の Web ファイル」だけをコピーします
(html / js / css / svg / json / webmanifest / png / jpg。ビルド用のフォルダは除く)。Asgard OS の ISO
(/opt/bada) と、APK・EXE・AppImage の www/apps の両方で使います。
"""
import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WEB = (".html", ".js", ".css", ".svg", ".json", ".webmanifest", ".png", ".jpg")
SKIP = {"app", "tools", "electron", "cordova", "src", "test", "tests", "node_modules", "dist", "build"}


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    dest = argv[1]
    desktop = argv[argv.index("--desktop") + 1] if "--desktop" in argv else None
    with open(os.path.join(ROOT, "bada_gui_gpt", "apps.json"), encoding="utf-8") as f:
        apps = json.load(f)
    done, files = set(), 0
    for app in apps:
        src_dir = os.path.dirname(os.path.join(ROOT, app["path"]))
        if not os.path.isfile(os.path.join(ROOT, app["path"])):
            print("missing: " + app["path"])
            return 1
        if src_dir not in done:
            done.add(src_dir)
            for cur, dirs, names in os.walk(src_dir):
                dirs[:] = sorted(d for d in dirs if d not in SKIP and not d.startswith("."))
                out_dir = os.path.join(dest, os.path.relpath(cur, ROOT))
                for name in sorted(names):
                    if name.lower().endswith(WEB):
                        os.makedirs(out_dir, exist_ok=True)
                        shutil.copyfile(os.path.join(cur, name), os.path.join(out_dir, name))
                        files += 1
        if desktop:
            os.makedirs(desktop, exist_ok=True)
            with open(os.path.join(desktop, "bada-%s.desktop" % app["id"]), "w", encoding="utf-8") as f:
                f.write("[Desktop Entry]\nType=Application\nName=%s\nComment=%s\nExec=/usr/local/bin/bada-launcher --html %s\n"
                        "Terminal=false\nCategories=X-Bada;Utility;\n" % (app["name"], app["desc"], app["path"]))
    print("bundled %d apps (%d files) into %s" % (len(apps), files, dest))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
