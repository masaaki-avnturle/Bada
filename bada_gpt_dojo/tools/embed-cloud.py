#!/usr/bin/env python3
"""Embed the Bada Files libraries into the dojo page (the cloud-folder tab).

    python3 bada_gpt_dojo/tools/embed-cloud.py           # rewrite index.html
    python3 bada_gpt_dojo/tools/embed-cloud.py --check   # fail if out of date

The cloud folder of BadaGPT Dojo runs the same Bada source as Bada Files
(bada_webos/apps/files/lib: strings, osid, reviser, fsys).  This script
flattens fsys.bada with its #include chain and stores it as the JavaScript
string BADA_FILES_LIB between the two markers in index.html.
"""

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "bada_silent_vim"))
from bada import load_program                           # noqa: E402

PAGE = os.path.join(ROOT, "bada_gpt_dojo", "index.html")
LIB = os.path.join(ROOT, "bada_webos", "apps", "files", "lib", "fsys.bada")
BEGIN, END = "/*BADA_FILES_LIB_BEGIN*/", "/*BADA_FILES_LIB_END*/"


def literal() -> str:
    text = json.dumps(load_program(LIB), ensure_ascii=False)
    # never let the page's parser see a tag or a line separator in the string
    return (text.replace("<", "\\u003c").replace("\u2028", "\\u2028")
            .replace("\u2029", "\\u2029"))


def main() -> int:
    with open(PAGE, encoding="utf-8") as f:
        page = f.read()
    a, b = page.index(BEGIN) + len(BEGIN), page.index(END)
    new = page[:a] + literal() + page[b:]
    if "--check" in sys.argv:
        if new != page:
            print("index.html: BADA_FILES_LIB is out of date — run "
                  "python3 bada_gpt_dojo/tools/embed-cloud.py")
            return 1
        print("BADA_FILES_LIB is up to date")
        return 0
    with open(PAGE, "w", encoding="utf-8", newline="\n") as f:
        f.write(new)
    print(f"embedded {b - a} -> {len(literal())} characters")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
