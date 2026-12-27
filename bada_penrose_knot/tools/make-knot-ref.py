"""Bada Penrose Knot のテスト用: 原本の Bada 処理系 (bada_silent_vim) で jones.bada を実行した結果と、
Python の参照実装 (jones_quantum_crypto) の結果を、tools/knot-ref.json に書く。
    python3 bada_penrose_knot/tools/make-knot-ref.py > bada_penrose_knot/tools/knot-ref.json
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for p in (ROOT, os.path.join(ROOT, "bada_webos"), os.path.join(ROOT, "bada_silent_vim")):
    sys.path.insert(0, p)
from qcrypto.bada_jones import bada_bracket, bada_jones_show, _run
from jones_quantum_crypto.jones import jones_str, kauffman_bracket

BRAIDS = [[], [1], [-1], [1, 1], [-1, -1], [1, 1, 1], [-1, -1, -1], [1, -2, 1, -2], [1, 1, 1, 1, 1], [1, 1, -2, 1, -2], [1, 2, 1, 2], [2], [1, -1], [1, 2, -1, -2, 1, 2], [1, 1, 1, 1, 1, 1, 1], [3, 1, -2]]
out = []
for b in BRAIDS:
    lit = "[" + ", ".join(str(g) for g in b) + "]"
    extra = _run("braid <- %s\nprint nstrands(braid)\nprint writhe(braid)\nprint normalized(braid, nstrands(braid))\nprint jones_t(braid, nstrands(braid))\n" % lit)
    out.append({"braid": b, "bracket": sorted(bada_bracket(b).items()), "show": bada_jones_show(b), "strands": extra[-4], "writhe": extra[-3], "normalized": extra[-2], "jones_t": extra[-1],
                "py_bracket": sorted(dict(kauffman_bracket(b).canonical()).items()), "py_jones": jones_str(b)})
print(json.dumps(out, ensure_ascii=False))
