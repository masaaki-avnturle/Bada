#!/usr/bin/env python3
"""Embed the Bada Files libraries into the pages with a cloud-folder tab
(BadaGPT Dojo and Bada GUI GPT).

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

# every page that carries the libraries (Bada GUI GPT is built from src/, so
# after rewriting cloud.js run: node bada_gui_gpt/tools/build.js)
PAGES = [os.path.join(ROOT, "bada_gpt_dojo", "index.html"),
         os.path.join(ROOT, "bada_gui_gpt", "src", "cloud.js")]
LIB = os.path.join(ROOT, "bada_webos", "apps", "files", "lib", "fsys.bada")
BEGIN, END = "/*BADA_FILES_LIB_BEGIN*/", "/*BADA_FILES_LIB_END*/"


def literal() -> str:
    text = json.dumps(load_program(LIB), ensure_ascii=False)
    # never let the page's parser see a tag or a line separator in the string
    return (text.replace("<", "\\u003c").replace("\u2028", "\\u2028")
            .replace("\u2029", "\\u2029"))


def embed(page: str, check: bool) -> int:
    rel = os.path.relpath(page, ROOT)
    with open(page, encoding="utf-8") as f:
        text = f.read()
    a, b = text.index(BEGIN) + len(BEGIN), text.index(END)
    new = text[:a] + literal() + text[b:]
    if check:
        if new != text:
            print(f"{rel}: BADA_FILES_LIB is out of date — run "
                  "python3 bada_gpt_dojo/tools/embed-cloud.py")
            return 1
        print(f"{rel}: BADA_FILES_LIB is up to date")
        return 0
    with open(page, "w", encoding="utf-8", newline="\n") as f:
        f.write(new)
    print(f"{rel}: embedded {b - a} -> {len(literal())} characters")
    return 0


def main() -> int:
    check = "--check" in sys.argv
    return max(embed(page, check) for page in PAGES if os.path.exists(page))


if __name__ == "__main__":
    raise SystemExit(main())
