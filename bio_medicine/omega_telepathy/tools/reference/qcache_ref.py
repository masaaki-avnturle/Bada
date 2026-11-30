# 検査用の照合元: 元の量子キャッシュ・ディスク (bada_webos/apps/hologram/lib/qcache.bada) を、
# bada_webos の処理系で動かして値を出す。アプリには入らない。
#   python3 qcache_ref.py   → JSON を 1 行
import sys, os, io, json, contextlib, importlib
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
sys.path.insert(0, root)
lib = os.path.join(root, "bada_webos", "apps", "hologram", "lib")
K = importlib.import_module("bada_webos.kernel.kernel")
bl = importlib.import_module("bada_webos.badalang")
prog = """#include qcache.bada
print disk_state([0, 3, 255, 16, 7, 1, 0, 128], 8)
print grover(4, 5)
print grover(3, 6)
print jones_thermal(0.5)
print jones_thermal(1.0)
print uncertainty_bound(2, 1.0)
print gamma_ibp(5)
print revise_op("READ") + " " + revise_op("WRITE") + " " + revise_op("FETCH") + " " + revise_op("EVICT") + " " + revise_op("SEARCH")
"""
tmp = os.path.join(lib, "_qcache_ref_tmp.bada")
open(tmp, "w").write(prog)
try:
    src = K.load_program(tmp)
finally:
    os.remove(tmp)
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    r = bl.run_source(src)
out = buf.getvalue().strip().split("\n")
if len(out) < 8 and isinstance(r, (list, tuple, str)):
    out = (r if isinstance(r, str) else "\n".join(map(str, r))).strip().split("\n")
print(json.dumps(out))
