#!/usr/bin/env python3
"""Check that the dojo page's Bada interpreter (JavaScript) gives the same
results as the reference Bada VM (Python) on the Bada Files libraries.

    python3 bada_gpt_dojo/tools/cloud-crosscheck.py

Needs node.  Every case is one library call; both sides print the result in
the same canonical text form and the texts must be equal.
"""

import json
import os
import subprocess
import sys
import tempfile
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "bada_webos"))
from files import bridge, demo                          # noqa: E402

NAMES = [
    "report:final?.txt", "Makefile", "makefile", "build.sh", ".profile",
    "CON", "nul.txt", "a<b>c|d*.txt", 'say "hi".txt', "trailing dot.",
    "trailing space ", "カフェのメモ.txt",
    unicodedata.normalize("NFD", "ガイドブック.txt"), "Photo.HEIC",
    "Keynote 発表.key", "IMG_0001.JPG", "notes.txt", "a/b\\c.txt", "x" * 300,
    "絵文字😀.txt", "", ".", "archive.tar.gz", "Thumbs.db", ".DS_Store",
    "desktop.ini", "Setup.exe", "run.command", "Website.url", "Site.webloc",
    "app.desktop", "script.bat", "main.c", "README", "data.CSV",
]
SAMPLES = [
    b"", b"#!/bin/sh\nmake all\n", b"line one\r\nline two\r\n",
    b"old mac\rline\r", b"MZ\x90\x00" + bytes(60), b"PK\x03\x04" + bytes(26),
    b"\x89PNG\r\n\x1a\n" + bytes(20), b"\xff\xd8\xff\xe0\x00\x10JFIF\x00",
    bytes(4) + b"ftypheic" + bytes(20), b"%PDF-1.7\n", b"\x7fELF\x02\x01\x01",
    b"\xca\xfe\xba\xbe" + bytes(8), b"[InternetShortcut]\r\nURL=https://a/\r\n",
    b"[Desktop Entry]\nType=Application\nExec=app\n",
    "日本語のテキスト\n".encode(), "\ufeffBOM つき\r\n".encode(),
    "utf16".encode("utf-16"), bytes(range(256)), b"@echo off\r\ndir /b\r\n",
    b"<?xml version=\"1.0\"?><plist><dict><key>URL</key></dict></plist>",
    b"\0\0\0\1Bud1" + bytes(24),
]
T = 1_780_000_003_123_456_789


def cases() -> list:
    out = [("os_list", []), ("fs_list", []), ("cr", [])]
    fss = bridge.call("fs_list")
    oss = bridge.call("os_list")
    for fs in fss:
        out.append(("fs_profile", [fs]))
        out.append(("fs_label", [fs]))
    for o in oss:
        out += [("os_label", [o]), ("os_sep", [o]), ("os_eol", [o]),
                ("os_forbidden", [o]), ("os_case_sensitive", [o])]
        for n in NAMES:
            out.append(("revise_name", [n, o]))
        out.append(("revise_path", ["C:\\Users\\me\\Docs\\a b.txt", "windows", o]))
        out.append(("revise_path", ["/home/me/docs/a b.txt", "linux", o]))
    for fs in fss:
        for n in NAMES:
            for orig in ("", "report:final?.txt"):
                out.append(("fs_paste_plan", [n, orig, 0, 10, fs]))
            out.append(("fs_paste_plan", [n, "", 0, 5_000_000_000, fs]))
            out.append(("fs_paste_plan", [n, "", 1, 0, fs]))
        for mode in (0o755, 0o644, 0o600, 0o444, 0o000, 0o777, 0o664, 0o4755):
            for hidden in (0, 1):
                for isdir in (0, 1):
                    for link in ("", "target.txt"):
                        for name in ("file.txt", ".hidden"):
                            out.append(("fs_view", [fs, name, isdir, mode,
                                                    hidden, T, link, ""]))
        out.append(("fs_view", [fs, "new.txt", 0, 0o644, 0, T - 1, "",
                                "old:name.txt"]))
    for mode in (0o755, 0o644, 0o444):
        for key in ("readonly", "exec", "hidden"):
            for on in (0, 1):
                for isdir in (0, 1):
                    out.append(("fs_set_attr", [mode, 0, isdir, key, on]))
        out.append(("mode_text", [mode, 0, ""]))
        out.append(("octal", [mode]))
    taken = ["a.txt", "A 2.txt", "Makefile", "notes.txt", "notes 2.txt"]
    for n in ("a.txt", "A.TXT", "makefile", "notes.txt", "new.txt", "b"):
        for cs in (0, 1):
            out.append(("paste_name", [taken, n, cs]))
    for i, data in enumerate(SAMPLES):
        for n in (NAMES[i % len(NAMES)], "noext", "file.txt", "x.bin"):
            out.append(("inspect", [n, list(data[:bridge.SAMPLE]), 0]))
    for n in NAMES:
        out.append(("inspect", [n, [], 0]))
        out.append(("inspect", [n, [], 1]))
    for rel, data in demo.SAMPLES.items():
        out.append(("inspect", [rel.rsplit("/", 1)[-1],
                                list(data[:bridge.SAMPLE]), 0]))
    return out


def canon(v) -> str:
    if v is None:
        return "nil"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if isinstance(v, int):
        return str(v)
    if isinstance(v, float):
        if v.is_integer() and abs(v) < 1e15:
            return f"{v:.1f}"
        return js_precision(v)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    return "[" + ",".join(canon(x) for x in v) + "]"


def js_precision(v: float) -> str:
    """Number.prototype.toPrecision(9) for the magnitudes used here."""
    text = f"{v:.9g}"
    if "e" in text or "E" in text:
        return text
    digits = sum(c.isdigit() for c in text.lstrip("-0.")) if abs(v) < 1 \
        else sum(c.isdigit() for c in text)
    if digits < 9:
        text += ("" if "." in text else ".") + "0" * (9 - digits)
    return text


def tag(v):
    if isinstance(v, bool):
        return v
    if isinstance(v, int) and abs(v) > 2 ** 53:
        return {"$int": str(v)}
    if isinstance(v, list):
        return [tag(x) for x in v]
    return v


def main() -> int:
    cs = cases()
    pages = [os.path.abspath(a) for a in sys.argv[1:2]]    # default: the dojo page
    want = [canon(bridge.call(fn, *args)) for fn, args in cs]
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, "cases.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump([[fn, [tag(a) for a in args]] for fn, args in cs], f,
                      ensure_ascii=False)
        got = json.loads(subprocess.run(
            ["node", os.path.join(HERE, "cloud-crosscheck.js"), path] + pages,
            check=True, capture_output=True, text=True,
            encoding="utf-8").stdout)
    bad = [(c, w, g) for c, w, g in zip(cs, want, got) if w != g]
    for (fn, args), w, g in bad[:15]:
        print(f"MISMATCH {fn}({json.dumps(args, ensure_ascii=False)[:160]})"
              f"\n  python: {w[:300]}\n  js:     {g[:300]}")
    print(f"{len(cs) - len(bad)} / {len(cs)} library calls give the same "
          "result on the Python VM and on the page's interpreter "
          f"({os.path.relpath(pages[0]) if pages else 'bada_gpt_dojo/index.html'})")
    return 1 if bad or len(got) != len(cs) else 0


if __name__ == "__main__":
    raise SystemExit(main())
