"""Bridge to the Bada Files libraries (``apps/files/lib/*.bada``).

All decisions of the app — what a file is, which OS wrote it, how it is
revised for another OS, whether a paste is allowed, which records a find
returns — are computed by Bada functions on the Bada VM.  Arguments are placed
in the VM's global frame and the result is read back from it, so no value is
ever spliced into Bada source text.
"""

from __future__ import annotations

import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_PKG = os.path.dirname(_HERE)
_ROOT = os.path.dirname(_PKG)
for p in (_ROOT, os.path.join(_ROOT, "bada_silent_vim")):
    # in a packaged app (Windows, Android) the VM is already importable and
    # these folders do not exist; a missing sys.path entry breaks Android
    if os.path.isdir(p) and p not in sys.path:
        sys.path.insert(0, p)

from bada import compile_source, load_program       # noqa: E402
from bada.vm import BadaVM                           # noqa: E402

LIB = os.path.join(_PKG, "apps", "files", "lib", "relate.bada")
_SRC = None
_CODE: dict = {}


def call(fn: str, *args):
    """Run the Bada function ``fn(*args)`` on the VM and return its value."""
    global _SRC
    if _SRC is None:
        _SRC = load_program(LIB)
    key = (fn, len(args))
    code = _CODE.get(key)
    if code is None:
        names = ", ".join(f"__a{i}" for i in range(len(args)))
        code = _CODE[key] = compile_source(f"{_SRC}\n__r <- {fn}({names})")
    vm = BadaVM(code)
    vm.vars["CR"] = "\r"          # the lexer has no \r escape
    for i, a in enumerate(args):
        vm.vars[f"__a{i}"] = a
    vm.run()
    return vm.vars["__r"]


# --- OS catalogue ----------------------------------------------------------
def os_list() -> list:
    return list(call("os_list"))


def os_label(os_id: str) -> str:
    return call("os_label", os_id)


def os_catalog() -> list:
    return [{"id": o, "label": os_label(o), "sep": call("os_sep", o),
             "eol": call("os_eol", o), "forbidden": call("os_forbidden", o),
             "case_sensitive": bool(call("os_case_sensitive", o)),
             "max_name": int(call("os_max_name", o))} for o in os_list()]


def ua_os(user_agent: str) -> str:
    return call("ua_os", user_agent or "")


def host_os() -> str:
    if sys.platform.startswith("win"):
        return "windows"
    if sys.platform == "darwin":
        return "macos"
    return "linux"


# --- identification --------------------------------------------------------
SAMPLE = 512


def inspect(name: str, sample: bytes, isdir: bool) -> dict:
    r = call("inspect", name, list(sample[:SAMPLE]), 1 if isdir else 0)
    return {"kind": r[0], "type": r[1], "ext": r[2], "how": r[3],
            "notes": list(r[4]), "os": r[5],
            "amps": [round(float(a), 4) for a in r[6]],
            "reasons": list(r[7]), "eol": r[8], "is_text": bool(r[9]),
            "junk": r[10], "os_text": r[11]}


# --- reviser ---------------------------------------------------------------
def revise_name(name: str, to_os: str) -> str:
    return call("revise_name", name, to_os)


def revise_path(path: str, from_os: str, to_os: str) -> str:
    return call("revise_path", path, from_os, to_os)


def eol_bytes(to_os: str) -> bytes:
    return bytes(call("eol_bytes", call("os_eol", to_os)))


def revise_eol(data: bytes, to_os: str) -> bytes:
    """The reference line-ending reviser, run byte by byte in Bada."""
    return bytes(call("revise_eol", list(data), to_os))


def shortcut_url(text: str) -> str:
    return call("shortcut_url", text)


def make_shortcut(url: str, title: str, to_os: str) -> str:
    return call("make_shortcut", url, title, to_os)


def revise_script(text: str, from_family: str, to_family: str) -> str:
    return call("revise_script", text, from_family, to_family)


def script_family(ext: str) -> str:
    return call("script_family", ext)


def os_family(os_id: str) -> str:
    return call("os_family", os_id)


def convert_plan(name: str, isdir: bool, is_text: bool, to_os: str) -> tuple:
    r = call("convert_plan", name, 1 if isdir else 0, 1 if is_text else 0,
             to_os)
    return r[0], r[1]


# --- cut and paste ---------------------------------------------------------
def paste_name(names: list, name: str, case_sensitive: bool) -> str:
    return call("paste_name", list(names), name, 1 if case_sensitive else 0)


def paste_check(mode: str, src: str, src_isdir: bool, dst: str) -> str:
    return call("paste_check", mode, src, 1 if src_isdir else 0, dst)


# --- records: find / sort / summary ----------------------------------------
def fields() -> list:
    return list(call("fields"))


def layouts() -> list:
    return list(call("layouts"))


def perform_find(rows: list, requests: list) -> list:
    return list(call("perform_find", rows, requests))


def quick_find(rows: list, text: str) -> list:
    return list(call("quick_find", rows, text))


def sort_idx(rows: list, idx: list, spec: list) -> list:
    return list(call("sort_idx", rows, list(idx), spec))


def summary(rows: list, idx: list, field: str) -> list:
    return [[v, int(c)] for v, c in call("summary", rows, list(idx), field)]


def total_size(rows: list, idx: list) -> int:
    return int(call("total_size", rows, list(idx)))


# --- filesystem formats of the cloud folder --------------------------------
def fs_list() -> list:
    return list(call("fs_list"))


_PROFILES: dict = {}


def fs_profile(fs: str) -> dict:
    if fs not in _PROFILES:
        r = call("fs_profile", fs)
        _PROFILES[fs] = {
            "id": r[0], "label": r[1], "volume": r[2], "os": r[3],
            "case_sensitive": bool(r[4]), "norm": r[5], "grain": int(r[6]),
            "max_file": int(r[7]), "links": bool(r[8]), "model": r[9],
            "forbidden": r[10]}
    return _PROFILES[fs]


def fs_catalog() -> list:
    return [fs_profile(fs) for fs in fs_list()]


_VIEWS: dict = {}


def fs_view(fs: str, name: str, isdir: bool, mode: int, hidden: bool,
            mtime_ns: int, link: str, orig: str) -> dict:
    key = (fs, name, isdir, mode, hidden, mtime_ns, link, orig)
    v = _VIEWS.get(key)
    if v is None:
        r = call("fs_view", fs, name, 1 if isdir else 0, int(mode),
                 1 if hidden else 0, int(mtime_ns), link, orig)
        v = {"perm": r[0], "attrs": r[1], "shown": int(r[2]),
             "hidden": bool(r[3]), "readonly": bool(r[4]),
             "exec": bool(r[5]), "notes": list(r[6])}
        if len(_VIEWS) > 20000:
            _VIEWS.clear()
        _VIEWS[key] = v
    return dict(v)


def fs_set_attr(mode: int, hidden: bool, isdir: bool, key: str,
                on: bool) -> tuple:
    r = call("fs_set_attr", int(mode), 1 if hidden else 0,
             1 if isdir else 0, key, 1 if on else 0)
    return int(r[0]), bool(r[1])


def fs_paste_plan(name: str, orig: str, isdir: bool, size: int,
                  to_fs: str) -> tuple:
    r = call("fs_paste_plan", name, orig, 1 if isdir else 0, int(size), to_fs)
    return r[0], r[1], r[2]


# --- relationships (joins) -------------------------------------------------
def jfields() -> list:
    return list(call("jfields"))


def join_ops() -> list:
    return list(call("join_ops"))


def relationships() -> list:
    return [{"id": r[0], "label": r[1], "predicates": [list(p) for p in r[2]]}
            for r in call("relationships")]


def relationship(rel_id: str) -> list:
    return [list(p) for p in call("relationship", rel_id)]


def check_relationship(rel: list) -> str:
    return call("check_relationship", rel)


def related(rows: list, cur: int, rel: list) -> list:
    return list(call("related", rows, int(cur), rel))
