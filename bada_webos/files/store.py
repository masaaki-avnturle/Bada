"""The file store behind Bada Files.

A sandboxed view of one real directory (the *drive*).  The store only moves
bytes; every decision — what a file is, which OS wrote it, how it is revised
for another OS, whether a paste is legal, which records a find returns — is
delegated to the Bada libraries through :mod:`files.bridge`.

Virtual paths are ``/``-separated and relative to the drive root (``""`` is
the root itself).
"""

from __future__ import annotations

import datetime
import json
import os
import re
import secrets
import shutil
import tempfile
import threading
import zipfile

from . import bridge

TRASH = ".Trash"
CATALOG = ".bada_files.json"
INTERNAL = {TRASH, CATALOG}
TEXT_LIMIT = 64 * 1024 * 1024       # larger text files are copied unrevised
BADA_EOL_LIMIT = 4096               # small files: byte-wise Bada reference


class StoreError(Exception):
    """A request the store refuses (shown to the user as a message)."""


def _decode(data: bytes):
    """bytes -> (text, encoding) tolerant of the encodings each OS writes."""
    if data[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return data.decode("utf-16"), "utf-16"
    if data[:3] == b"\xef\xbb\xbf":
        return data[3:].decode("utf-8", "replace"), "utf-8-sig"
    try:
        return data.decode("utf-8"), "utf-8"
    except UnicodeDecodeError:
        return data.decode("latin-1"), "latin-1"


class FileStore:
    def __init__(self, root: str):
        self.root = os.path.realpath(root)
        os.makedirs(self.root, exist_ok=True)
        self.host_os = bridge.host_os()
        self._lock = threading.RLock()
        self._idcache: dict = {}
        self._cat = None

    # -- paths ---------------------------------------------------------------
    @staticmethod
    def norm(vpath: str) -> str:
        parts = [p for p in (vpath or "").replace("\\", "/").split("/") if p]
        if any(p in (".", "..") for p in parts):
            raise StoreError("invalid path")
        return "/".join(parts)

    def abs(self, vpath: str, internal: bool = False) -> str:
        v = self.norm(vpath)
        if not internal and v.split("/")[0] in INTERNAL:
            raise StoreError("that location is reserved")
        p = os.path.join(self.root, *v.split("/")) if v else self.root
        real = os.path.realpath(p)
        if real != self.root and not real.startswith(self.root + os.sep):
            raise StoreError("path leaves the drive")
        return p

    @staticmethod
    def join(folder: str, name: str) -> str:
        return f"{folder}/{name}" if folder else name

    # -- catalog (user fields, shares, trash origins) ------------------------
    def _catalog(self) -> dict:
        if self._cat is None:
            try:
                with open(os.path.join(self.root, CATALOG), encoding="utf-8") as f:
                    self._cat = json.load(f)
            except (OSError, ValueError):
                self._cat = {}
            for k in ("fields", "shares", "trash"):
                self._cat.setdefault(k, {})
        return self._cat

    def _save(self):
        path = os.path.join(self.root, CATALOG)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(self._cat, f, ensure_ascii=False, indent=1)
        os.replace(tmp, path)

    def _rekey(self, old: str, new):
        """Follow a moved / deleted path in the catalog (None = forget)."""
        cat = self._catalog()
        for k in [k for k in cat["fields"]
                  if k == old or k.startswith(old + "/")]:
            v = cat["fields"].pop(k)
            if new is not None:
                cat["fields"][new + k[len(old):]] = v
        for tok, p in list(cat["shares"].items()):
            if p == old or p.startswith(old + "/"):
                if new is None:
                    del cat["shares"][tok]
                else:
                    cat["shares"][tok] = new + p[len(old):]

    # -- records -------------------------------------------------------------
    def record(self, vpath: str, internal: bool = False) -> dict:
        v = self.norm(vpath)
        p = self.abs(v, internal)
        try:
            st = os.stat(p)
        except OSError:
            raise StoreError("no such file: " + (v or "/"))
        isdir = os.path.isdir(p)
        name = v.rsplit("/", 1)[-1] if v else "Bada Drive"
        key = (p, st.st_mtime_ns, st.st_size, isdir)
        ident = self._idcache.get(key)
        if ident is None:
            sample = b""
            if not isdir:
                try:
                    with open(p, "rb") as f:
                        sample = f.read(bridge.SAMPLE)
                except OSError:
                    sample = b""
            ident = bridge.inspect(name, sample, isdir)
            if len(self._idcache) > 20000:
                self._idcache.clear()
            self._idcache[key] = ident
        cat = self._catalog()
        user = cat["fields"].get(v, {})
        token = next((t for t, sp in cat["shares"].items() if sp == v), "")
        rec = dict(ident)
        rec.update({
            "name": name, "path": v, "dir": isdir,
            "folder": v.rsplit("/", 1)[0] if "/" in v else "",
            "size": 0 if isdir else st.st_size, "mtime": st.st_mtime,
            "modified": datetime.datetime.fromtimestamp(
                st.st_mtime).strftime("%Y-%m-%d %H:%M"),
            "tags": user.get("tags", ""), "memo": user.get("memo", ""),
            "share": token,
        })
        return rec

    def _children(self, vpath: str, internal: bool = False) -> list:
        v = self.norm(vpath)
        p = self.abs(v, internal)
        if not os.path.isdir(p):
            raise StoreError("not a folder: " + (v or "/"))
        names = sorted(os.listdir(p), key=str.lower)
        if not v:
            names = [n for n in names
                     if n not in INTERNAL and n != CATALOG + ".tmp"]
        return [self.join(v, n) for n in names]

    def _walk(self, vpath: str = "") -> list:
        out = []
        for c in self._children(vpath):
            out.append(c)
            if os.path.isdir(self.abs(c)) and not os.path.islink(self.abs(c)):
                out.extend(self._walk(c))
        return out

    def scope_records(self, scope: str) -> list:
        """The records of a scope before any find is applied."""
        with self._lock:
            if scope.startswith("folder:"):
                return [self.record(c) for c in self._children(scope[7:])]
            if scope == "trash":
                os.makedirs(os.path.join(self.root, TRASH), exist_ok=True)
                recs = [self.record(c, True)
                        for c in self._children(TRASH, True)]
                origins = self._catalog()["trash"]
                for r in recs:
                    r["origin"] = origins.get(r["name"], r["name"])
                return recs
            if scope == "shared":
                recs = []
                for tok, sp in sorted(self._catalog()["shares"].items()):
                    try:
                        recs.append(self.record(sp))
                    except StoreError:
                        pass
                return recs
            recs = [self.record(c) for c in self._walk()]
            if scope == "recents":
                recs = [r for r in recs if not r["dir"] and not r["junk"]]
                recs.sort(key=lambda r: -r["mtime"])
                return recs[:60]
            if scope.startswith("os:"):
                return [r for r in recs if r["os"] == scope[3:]]
            if scope == "all":
                return recs
            raise StoreError("unknown scope")

    @staticmethod
    def _rows(recs: list) -> list:
        """Records as Bada rows, in the order of fields() in records.bada."""
        return [[r["name"], r["kind"], r["type"], r["os_text"], r["ext"],
                 r["size"], r["modified"], r["folder"], r["tags"], r["memo"]]
                for r in recs]

    def find(self, scope: str, requests=None, quick: str = "",
             sort=None) -> dict:
        """Browse a scope, or perform a find in it; sort; summarise."""
        recs = self.scope_records(scope)
        rows = self._rows(recs)
        idx = list(range(len(recs)))
        if requests:
            reqs = [[1 if q.get("omit") else 0,
                     [[str(f), str(c)] for f, c in q.get("criteria", [])
                      if str(c).strip()]] for q in requests]
            reqs = [q for q in reqs if q[1]]
            if reqs:
                idx = bridge.perform_find(rows, reqs)
        if quick and quick.strip():
            hits = set(bridge.quick_find(rows, quick))
            idx = [i for i in idx if i in hits]
        if sort:
            spec = [[str(f), 1 if d else 0] for f, d in sort
                    if f in bridge.fields()]
            if spec:
                idx = bridge.sort_idx(rows, idx, spec)
        elif scope.startswith("folder:"):
            idx.sort(key=lambda i: (not recs[i]["dir"],))   # folders first
        return {
            "records": [recs[i] for i in idx],
            "total": len(recs),
            "size": bridge.total_size(rows, idx),
            "summary": {"kind": bridge.summary(rows, idx, "kind"),
                        "os": bridge.summary(rows, idx, "os")},
        }

    def info(self, vpath: str) -> dict:
        """One record plus how the Reviser would present it to every OS."""
        with self._lock:
            rec = self.record(vpath)
        per_os = []
        home = bridge.revise_path(
            "/home/user/BadaFiles/" + rec["path"], "linux", "linux")
        for o in bridge.os_catalog():
            action, newname = bridge.convert_plan(
                rec["name"], rec["dir"], rec["is_text"], o["id"])
            per_os.append({
                "id": o["id"], "label": o["label"], "action": action,
                "name": newname,
                "path": bridge.revise_path(home, "linux", o["id"]),
                "eol": o["eol"]})
        rec["per_os"] = per_os
        return rec

    # -- editing -------------------------------------------------------------
    def _names(self, folder: str) -> list:
        return [c.rsplit("/", 1)[-1] for c in self._children(folder)]

    def _free_name(self, folder: str, name: str) -> str:
        """A legal, unused name in a folder (tolerant: revised, not refused)."""
        legal = bridge.revise_name(name.replace("/", "_"), self.host_os)
        return bridge.paste_name(self._names(folder), legal, False)

    def mkdir(self, folder: str, name: str) -> str:
        with self._lock:
            v = self.join(self.norm(folder),
                          self._free_name(folder, name or "untitled folder"))
            os.mkdir(self.abs(v))
            return v

    def rename(self, vpath: str, name: str) -> str:
        with self._lock:
            v = self.norm(vpath)
            if not v or not name.strip():
                raise StoreError("a name is required")
            folder = v.rsplit("/", 1)[0] if "/" in v else ""
            old = v.rsplit("/", 1)[-1]
            legal = bridge.revise_name(name.replace("/", "_"), self.host_os)
            if legal == old:
                return v
            others = [n for n in self._names(folder) if n != old]
            new = self.join(folder, bridge.paste_name(others, legal, False))
            os.rename(self.abs(v), self.abs(new))
            self._rekey(v, new)
            self._save()
            return new

    def set_fields(self, vpath: str, tags: str, memo: str):
        with self._lock:
            v = self.norm(vpath)
            self.abs(v)
            cat = self._catalog()
            if tags or memo:
                cat["fields"][v] = {"tags": tags, "memo": memo}
            else:
                cat["fields"].pop(v, None)
            self._save()

    def paste(self, mode: str, sources: list, dest: str) -> dict:
        """Cut & paste (move) or copy & paste into the folder ``dest``."""
        if mode not in ("cut", "copy"):
            raise StoreError("unknown clipboard mode")
        with self._lock:
            d = self.norm(dest)
            if not os.path.isdir(self.abs(d)):
                raise StoreError("the destination is not a folder")
            done, skipped = [], []
            for s in sources:
                s = self.norm(s)
                src = self.abs(s)
                if not os.path.lexists(src):
                    skipped.append({"path": s, "why": "no longer exists"})
                    continue
                isdir = os.path.isdir(src) and not os.path.islink(src)
                verdict = bridge.paste_check(mode, s, isdir, d)
                if verdict == "noop":
                    done.append(s)
                    continue
                if verdict != "ok":
                    skipped.append({"path": s, "why": verdict})
                    continue
                new = self.join(d, self._free_name(d, s.rsplit("/", 1)[-1]))
                if mode == "cut":
                    shutil.move(src, self.abs(new))
                    self._rekey(s, new)
                elif isdir:
                    shutil.copytree(src, self.abs(new), symlinks=True)
                else:
                    shutil.copy2(src, self.abs(new))
                done.append(new)
            self._save()
            return {"pasted": done, "skipped": skipped}

    def trash(self, paths: list) -> int:
        with self._lock:
            tdir = os.path.join(self.root, TRASH)
            os.makedirs(tdir, exist_ok=True)
            cat = self._catalog()
            n = 0
            for v in paths:
                v = self.norm(v)
                if not v:
                    continue
                src = self.abs(v)
                if not os.path.lexists(src):
                    continue
                name = bridge.paste_name(os.listdir(tdir),
                                         v.rsplit("/", 1)[-1], False)
                shutil.move(src, os.path.join(tdir, name))
                cat["trash"][name] = v
                self._rekey(v, None)
                n += 1
            self._save()
            return n

    def restore(self, names: list) -> list:
        with self._lock:
            cat = self._catalog()
            out = []
            for name in names:
                name = self.norm(name).rsplit("/", 1)[-1]
                src = os.path.join(self.root, TRASH, name)
                if not os.path.lexists(src):
                    continue
                origin = cat["trash"].pop(name, name)
                folder = origin.rsplit("/", 1)[0] if "/" in origin else ""
                if not os.path.isdir(self.abs(folder)):
                    folder = ""
                new = self.join(folder, self._free_name(
                    folder, origin.rsplit("/", 1)[-1]))
                shutil.move(src, self.abs(new))
                out.append(new)
            self._save()
            return out

    def empty_trash(self) -> int:
        with self._lock:
            tdir = os.path.join(self.root, TRASH)
            n = 0
            if os.path.isdir(tdir):
                for name in os.listdir(tdir):
                    p = os.path.join(tdir, name)
                    if os.path.isdir(p) and not os.path.islink(p):
                        shutil.rmtree(p)
                    else:
                        os.remove(p)
                    n += 1
            self._catalog()["trash"] = {}
            self._save()
            return n

    def save_upload(self, folder: str, name: str, stream, length: int) -> str:
        """Accept a file from any OS: its name is revised, never refused."""
        with self._lock:
            d = self.norm(folder)
            if not os.path.isdir(self.abs(d)):
                raise StoreError("the destination is not a folder")
            base = re.split(r"[\\/]", name or "")[-1] or "untitled"
            v = self.join(d, self._free_name(d, base))
            dst = self.abs(v)
        with open(dst, "wb") as f:
            left = length
            while left > 0:
                chunk = stream.read(min(left, 1 << 20))
                if not chunk:
                    break
                f.write(chunk)
                left -= len(chunk)
        return v

    # -- sharing -------------------------------------------------------------
    def share(self, vpath: str) -> str:
        with self._lock:
            v = self.norm(vpath)
            if not v or not os.path.lexists(self.abs(v)):
                raise StoreError("no such file")
            cat = self._catalog()
            for tok, sp in cat["shares"].items():
                if sp == v:
                    return tok
            tok = secrets.token_urlsafe(9)
            cat["shares"][tok] = v
            self._save()
            return tok

    def unshare(self, vpath: str):
        with self._lock:
            v = self.norm(vpath)
            cat = self._catalog()
            for tok in [t for t, sp in cat["shares"].items() if sp == v]:
                del cat["shares"][tok]
            self._save()

    def shared_path(self, token: str) -> str:
        with self._lock:
            v = self._catalog()["shares"].get(token)
        if v is None or not os.path.lexists(self.abs(v)):
            raise StoreError("this share link is no longer valid")
        return v

    # -- the Reviser: conversion for another OS ------------------------------
    def revise_file(self, src: str, name: str, to_os: str) -> tuple:
        """Revise one file for ``to_os``.

        Returns ``(action, new_name, data)``; ``data`` is ``None`` when the
        bytes are unchanged (the file can be streamed / copied as it is).
        """
        try:
            size = os.path.getsize(src)
            with open(src, "rb") as f:
                head = f.read(bridge.SAMPLE)
        except OSError:
            return "copy", bridge.revise_name(name, to_os), None
        ident = bridge.inspect(name, head, False)
        action, newname = bridge.convert_plan(
            name, False, ident["is_text"], to_os)
        if action in ("skip", "copy") or size > TEXT_LIMIT:
            return ("copy" if action != "skip" else "skip"), newname, None
        with open(src, "rb") as f:
            data = f.read()
        text, enc = _decode(data)
        if enc != "utf-16" and b"\0" in data:      # binary after all
            return "copy", bridge.revise_name(name, to_os), None

        if action == "shortcut":
            url = bridge.shortcut_url(text)
            if url:
                out = bridge.make_shortcut(
                    url, name.rsplit(".", 1)[0], to_os)
                return action, newname, out.encode("utf-8")
            action, newname = "eol", bridge.revise_name(name, to_os)
        if action == "script":
            fam = bridge.script_family(ident["ext"])
            out = bridge.revise_script(text, fam, bridge.os_family(to_os))
            return action, newname, out.encode(
                "utf-8" if enc == "utf-8-sig" else enc)

        # line endings
        if enc == "utf-16":
            nl = bridge.eol_bytes(to_os).decode("ascii")
            out = re.sub(r"\r\n|\r|\n", nl, text).encode("utf-16")
        elif len(data) <= BADA_EOL_LIMIT:
            out = bridge.revise_eol(data, to_os)
        else:                       # same rule, issued by Bada, applied fast
            out = re.sub(rb"\r\n|\r|\n", bridge.eol_bytes(to_os), data)
        return action, newname, (None if out == data else out)

    def _revised_tree(self, src_dir: str, to_os: str, stats: dict):
        """Yield (relative parts, source path, data|None, is_dir) revised."""
        used: dict = {}

        def unique(parent: tuple, name: str) -> str:
            names = used.setdefault(parent, [])
            n = bridge.paste_name(names, name, False)
            names.append(n)
            return n

        def walk(d: str, rel: tuple):
            for name in sorted(os.listdir(d), key=str.lower):
                p = os.path.join(d, name)
                if os.path.islink(p):
                    stats["skipped"] += 1
                    continue
                if os.path.isdir(p):
                    action, newname = bridge.convert_plan(
                        name, True, False, to_os)
                    if action == "skip":
                        stats["skipped"] += 1
                        continue
                    newname = unique(rel, newname)
                    stats["renamed"] += newname != name
                    yield rel + (newname,), p, None, True
                    yield from walk(p, rel + (newname,))
                else:
                    action, newname, data = self.revise_file(p, name, to_os)
                    if action == "skip":
                        stats["skipped"] += 1
                        continue
                    newname = unique(rel, newname)
                    stats["files"] += 1
                    stats["renamed"] += newname != name
                    if data is not None:
                        stats[action] = stats.get(action, 0) + 1
                    yield rel + (newname,), p, data, False

        yield from walk(src_dir, ())

    @staticmethod
    def _new_stats() -> dict:
        return {"files": 0, "renamed": 0, "skipped": 0, "eol": 0,
                "shortcut": 0, "script": 0}

    def convert(self, vpath: str, to_os: str) -> dict:
        """Write a copy revised for ``to_os`` beside the original."""
        if to_os not in bridge.os_list():
            raise StoreError("unknown operating system")
        with self._lock:
            v = self.norm(vpath)
            src = self.abs(v)
            if not v or not os.path.lexists(src):
                raise StoreError("no such file")
            folder = v.rsplit("/", 1)[0] if "/" in v else ""
            name = v.rsplit("/", 1)[-1]
            stats = self._new_stats()
            if os.path.isdir(src):
                new = self.join(folder, self._free_name(
                    folder, f"{name}-{to_os}"))
                dst = self.abs(new)
                os.mkdir(dst)
                for rel, p, data, isdir in self._revised_tree(
                        src, to_os, stats):
                    target = os.path.join(dst, *[
                        bridge.revise_name(x, self.host_os) for x in rel])
                    if isdir:
                        os.makedirs(target, exist_ok=True)
                    elif data is None:
                        shutil.copy2(p, target)
                    else:
                        with open(target, "wb") as f:
                            f.write(data)
                return {"path": new, "changed": True, "stats": stats}
            action, newname, data = self.revise_file(src, name, to_os)
            if action == "skip":
                return {"path": v, "changed": False, "action": action}
            if data is None and newname == name:
                return {"path": v, "changed": False, "action": "copy"}
            new = self.join(folder, self._free_name(folder, newname))
            if data is None:
                shutil.copy2(src, self.abs(new))
            else:
                with open(self.abs(new), "wb") as f:
                    f.write(data)
            return {"path": new, "changed": True, "action": action}

    def export(self, vpath: str, to_os: str = "") -> tuple:
        """What a client downloads: ``(file name, source path, data|None)``.

        A folder becomes a zip of its revised tree.  ``to_os=""`` exports the
        bytes exactly as stored.  When ``data`` is ``None`` the caller streams
        ``source path``; a temporary zip is returned as a path the caller
        deletes (third element ``"tmp"``).
        """
        v = self.norm(vpath)
        src = self.abs(v)
        if not v or not os.path.lexists(src):
            raise StoreError("no such file")
        name = v.rsplit("/", 1)[-1]
        target = to_os if to_os in bridge.os_list() else ""
        if os.path.isdir(src):
            fd, tmp = tempfile.mkstemp(prefix="badafiles_", suffix=".zip")
            os.close(fd)
            stats = self._new_stats()
            top = bridge.revise_name(name, target) if target else name
            with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
                if target:
                    tree = self._revised_tree(src, target, stats)
                else:
                    tree = self._plain_tree(src)
                for rel, p, data, isdir in tree:
                    arc = "/".join((top,) + rel)
                    if isdir:
                        z.writestr(arc + "/", b"")
                    elif data is None:
                        z.write(p, arc)
                    else:
                        z.writestr(arc, data)
            return top + ".zip", tmp, "tmp"
        if not target:
            return name, src, None
        action, newname, data = self.revise_file(src, name, target)
        return newname, src, data

    @staticmethod
    def _plain_tree(src_dir: str):
        for d, dirs, files in os.walk(src_dir):
            rel = tuple(os.path.relpath(d, src_dir).split(os.sep))
            rel = () if rel == (".",) else rel
            for n in sorted(dirs):
                yield rel + (n,), os.path.join(d, n), None, True
            for n in sorted(files):
                yield rel + (n,), os.path.join(d, n), None, False
