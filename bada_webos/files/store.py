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
import tarfile
import tempfile
import threading
import time
import unicodedata
import zipfile

from . import bridge

TRASH = ".Trash"
CLOUD = "Cloud"                     # the cloud folder: one volume per format
CATALOG = ".bada_files.json"
INTERNAL = {TRASH, CATALOG}
TEXT_LIMIT = 64 * 1024 * 1024       # larger text files are copied unrevised
BADA_EOL_LIMIT = 4096               # small files: byte-wise Bada reference


# Names a strict host (Windows) cannot hold are stored under private-use code
# points (U+F000 + the character) — the convention Cygwin, WSL and macOS SMB
# use — so a cloud volume keeps "report:final?.txt" exactly, on any host.
_HOST_MAP = {c: chr(0xF000 + ord(c)) for c in '<>:"|?*\\'}
_HOST_MAP.update({chr(i): chr(0xF000 + i) for i in range(1, 32)})
_HOST_RESERVED = re.compile(r"^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)",
                            re.I)


def host_name(name: str) -> str:
    """The name a strict host stores a logical name under."""
    out = "".join(_HOST_MAP.get(c, c) for c in name)
    if out and out[-1] in ". ":
        out = out[:-1] + chr(0xF000 + ord(out[-1]))
    if _HOST_RESERVED.match(out):
        out = chr(0xF000 + ord(out[0])) + out[1:]
    return out


def host_twin_name(name: str) -> str:
    """Where a case-only twin goes on a host that folds case: every ASCII
    letter moves to its private-use code point, which the host never folds."""
    out = host_name(name)
    return "".join(chr(0xF000 + ord(c)) if c.isascii() and c.isalpha() else c
                   for c in out)


def logical_name(name: str) -> str:
    """Inverse of ``host_name``."""
    return "".join(chr(ord(c) - 0xF000) if 0xF001 <= ord(c) <= 0xF07F else c
                   for c in name)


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
    STRICT_HOST = os.name == "nt"       # the host refuses some names

    def _h(self, name: str) -> str:
        return host_name(name) if self.STRICT_HOST else name

    def _l(self, name: str) -> str:
        return logical_name(name) if self.STRICT_HOST else name

    def __init__(self, root: str):
        self.root = os.path.realpath(root)
        os.makedirs(self.root, exist_ok=True)
        self.host_os = bridge.host_os()
        self._lock = threading.RLock()
        self._idcache: dict = {}
        self._cs: dict = {}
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
        p = self.root
        if v and self.STRICT_HOST:
            parts = v.split("/")
            cloud = len(parts) > 2 and parts[0] == CLOUD
            cs = cloud and self._case_sensitive(parts[1])
            for i, seg in enumerate(parts):
                p = os.path.join(p, self._host_seg(p, seg, cs)
                                 if cloud and i >= 2 else host_name(seg))
        elif v:
            p = os.path.join(self.root, *v.split("/"))
        real = os.path.realpath(p)
        if real != self.root and not real.startswith(self.root + os.sep):
            raise StoreError("path leaves the drive")
        return p

    def _case_sensitive(self, volume: str) -> bool:
        """Does this cloud volume's format tell Makefile from makefile?"""
        if volume not in self._cs:
            fs = self.fs_of(f"{CLOUD}/{volume}/x")
            self._cs[volume] = bool(
                fs and bridge.fs_profile(fs)["case_sensitive"])
        return self._cs[volume]

    @staticmethod
    def _host_seg(parent: str, seg: str, cs: bool) -> str:
        """The host name of one path segment inside a cloud volume on a
        strict host: the entry that holds exactly this name if there is one.
        A new name that differs from a neighbour only by case is kept apart
        from it (``host_twin_name``) when the volume's format is
        case-sensitive."""
        plain = host_name(seg)
        try:
            entries = os.listdir(parent)
        except OSError:
            return plain
        twin = False
        for e in entries:
            name = logical_name(e)
            if name == seg:
                return e
            twin = twin or name.lower() == seg.lower()
        return host_twin_name(seg) if twin and cs else plain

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
            for k in ("fields", "shares", "trash", "meta"):
                self._cat.setdefault(k, {})
        return self._cat

    def _save(self):
        path = os.path.join(self.root, CATALOG)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(self._cat, f, ensure_ascii=False, indent=1)
        os.replace(tmp, path)

    @staticmethod
    def _remap(table: dict, old: str, new, keep: bool = False):
        """Move (or with ``keep`` copy) the entries at/under a path."""
        for k in [k for k in table if k == old or k.startswith(old + "/")]:
            v = table[k] if keep else table.pop(k)
            if new is not None:
                table[new + k[len(old):]] = dict(v)

    def _rekey(self, old: str, new, meta_to=None):
        """Follow a moved / deleted path in the catalog (None = forget).

        ``meta_to`` sends the filesystem record somewhere else than the user
        fields (the trash keeps it so a restore brings it back)."""
        cat = self._catalog()
        self._remap(cat["fields"], old, new)
        self._remap(cat["meta"], old, new if meta_to is None else meta_to)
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
        rec.update(self._fs_fields(v, name, isdir, st))
        if rec["link"]:
            rec["kind"], rec["how"] = "shortcut", "link"
            rec["type"] = "Symbolic link → " + rec["link"]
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
        names = sorted((self._l(n) for n in os.listdir(p)),
                       key=lambda n: (n.lower(), n))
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

    # -- the cloud folder: filesystem formats --------------------------------
    def ensure_cloud(self) -> list:
        """Create the cloud folder's volumes (one per filesystem format)."""
        with self._lock:
            out = []
            for fs in bridge.fs_list():
                v = self.join(CLOUD, bridge.fs_profile(fs)["volume"])
                os.makedirs(self.abs(v), exist_ok=True)
                out.append(v)
            return out

    def fs_of(self, vpath: str) -> str:
        """The filesystem format a path lives in ("" outside the cloud)."""
        parts = self.norm(vpath).split("/")
        if len(parts) >= 2 and parts[0] == CLOUD:
            for fs in bridge.fs_list():
                if bridge.fs_profile(fs)["volume"] == parts[1]:
                    return fs
        return ""

    def _is_fixed(self, v: str) -> bool:
        """The cloud folder and its volumes cannot be moved or renamed."""
        parts = v.split("/")
        return parts[0] == CLOUD and (
            len(parts) == 1 or (len(parts) == 2 and self.fs_of(v) != ""))

    def _canon(self, v: str, isdir: bool, st) -> dict:
        """The canonical record the cloud keeps for a file."""
        m = self._catalog()["meta"].get(v, {})
        return {"mode": int(m.get("mode", st.st_mode & 0o777)),
                "hidden": bool(m.get("hidden", False)),
                "link": m.get("link", ""), "orig": m.get("orig", "")}

    def _set_meta(self, v: str, **kw):
        meta = self._catalog()["meta"]
        m = dict(meta.get(v, {}))
        for k, val in kw.items():
            if val in ("", None, False):
                m.pop(k, None)
            else:
                m[k] = val
        if m:
            meta[v] = m
        else:
            meta.pop(v, None)

    @staticmethod
    def _time_text(ns: int, grain: int) -> str:
        t = time.localtime(ns // 1_000_000_000)
        base = time.strftime("%Y-%m-%d %H:%M:%S", t)
        if grain >= 1_000_000_000:
            return base
        digits = 9 if grain == 1 else 7
        return base + "." + f"{ns % 1_000_000_000:09d}"[:digits]

    def _fs_fields(self, v: str, name: str, isdir: bool, st) -> dict:
        c = self._canon(v, isdir, st)
        fs = self.fs_of(v)
        out = {"fs": fs, "mode": c["mode"], "link": c["link"],
               "orig": c["orig"], "fsv": None}
        if fs:
            view = bridge.fs_view(fs, name, isdir, c["mode"], c["hidden"],
                                  st.st_mtime_ns, c["link"], c["orig"])
            prof = bridge.fs_profile(fs)
            view["shown_text"] = self._time_text(view["shown"], prof["grain"])
            view["norm"] = ("NFD" if unicodedata.normalize("NFD", name) == name
                            and unicodedata.normalize("NFC", name) != name
                            else "NFC")
            out["fsv"] = view
        return out

    def _place(self, folder: str, name: str, orig: str = "",
               isdir: bool = False, size: int = 0, taken=None) -> tuple:
        """The name a file takes in a folder, by that folder's format.

        Returns ``(name, original name to carry or "")``.  In a cloud volume
        the format's rules apply (Bada ``fs_paste_plan``); elsewhere the
        host's.  Raises :class:`StoreError` when the format cannot hold it.
        """
        name = name.replace("/", "_")
        fs = self.fs_of(self.join(folder, "x"))
        names = self._names(folder) if taken is None else taken
        if fs:
            verdict, new, carry = bridge.fs_paste_plan(
                name, orig, isdir, size, fs)
            if verdict != "ok":
                raise StoreError(f"{name}: {verdict}")
            prof = bridge.fs_profile(fs)
            new = unicodedata.normalize(prof["norm"], new)
            # a strict host keeps the volume's names through the mapping
            legal = new if self.STRICT_HOST \
                else bridge.revise_name(new, self.host_os)
            cs = prof["case_sensitive"] and (self.host_os == "linux"
                                             or self.STRICT_HOST)
        else:
            base = orig or name
            legal = bridge.revise_name(base, self.host_os)
            carry = base if legal != base else ""
            cs = False
        free = bridge.paste_name(names, legal, cs)
        if fs and free != legal and legal not in names and not carry:
            carry = orig or name    # displaced only by a case-blind format
        return free, carry

    def _conform(self, vdir: str, stats: dict):
        """Bring every name below a pasted folder to its new format."""
        taken: list = []
        for child in self._children(vdir):
            p = self.abs(child)
            name = child.rsplit("/", 1)[-1]
            isdir = os.path.isdir(p)
            st = os.stat(p)
            c = self._canon(child, isdir, st)
            new, carry = self._place(vdir, name, c["orig"], isdir,
                                     st.st_size, taken)
            taken.append(new)
            target = self.join(vdir, new)
            if new != name:
                os.rename(p, self.abs(target))
                self._rekey(child, target)
                stats["restored" if c["orig"] and not carry
                      else "renamed"] += 1
            self._set_meta(target, orig=carry)
            if isdir:
                self._conform(target, stats)

    def _tree_max(self, p: str) -> int:
        if not os.path.isdir(p):
            return os.path.getsize(p)
        big = 0
        for d, _dirs, files in os.walk(p):
            for n in files:
                try:
                    big = max(big, os.path.getsize(os.path.join(d, n)))
                except OSError:
                    pass
        return big

    def set_attr(self, vpath: str, key: str, value) -> dict:
        """Edit an attribute in the terms of the file's own format."""
        with self._lock:
            v = self.norm(vpath)
            p = self.abs(v)
            if not self.fs_of(v) or self._is_fixed(v):
                raise StoreError("attributes belong to files in a cloud volume")
            isdir = os.path.isdir(p)
            c = self._canon(v, isdir, os.stat(p))
            if key == "mode":
                try:
                    mode = int(str(value), 8)
                except ValueError:
                    raise StoreError("the mode is three octal digits, like 644")
                if not 0 <= mode <= 0o777:
                    raise StoreError("the mode is three octal digits, like 644")
                hidden = c["hidden"]
            elif key in ("readonly", "exec", "hidden"):
                mode, hidden = bridge.fs_set_attr(
                    c["mode"], c["hidden"], isdir, key, bool(value))
            else:
                raise StoreError("unknown attribute")
            self._set_meta(v, mode=mode, hidden=hidden)
            self._catalog()["meta"].setdefault(v, {})["mode"] = mode
            self._save()
            return self.record(v)

    def make_link(self, folder: str, name: str, target: str) -> str:
        """A symbolic link, kept as a cloud record (never a host symlink)."""
        with self._lock:
            d = self.norm(folder)
            if not self.fs_of(self.join(d, "x")):
                raise StoreError("links live in a cloud volume")
            new, carry = self._place(d, name or "link")
            v = self.join(d, new)
            with open(self.abs(v), "wb"):
                pass
            self._set_meta(v, link=target, orig=carry, mode=0o777)
            self._save()
            return v

    def export_fs(self, vpath: str) -> tuple:
        """An archive of a cloud path carrying its format's own metadata.

        POSIX formats (ext4, HFS+, APFS) become a tar with permission bits, symbolic
        links and timestamps; attribute formats (NTFS, FAT32) a zip with the
        read-only / hidden attributes.  Returns ``(file name, temp path)``.
        """
        with self._lock:
            v = self.norm(vpath)
            fs = self.fs_of(v)
            if not fs:
                raise StoreError("only cloud volumes export a filesystem archive")
            recs = [self.record(v)] + (
                [self.record(c) for c in self._walk(v)]
                if os.path.isdir(self.abs(v)) else [])
            prof = bridge.fs_profile(fs)
            top = v.rsplit("/", 1)[-1]
            base = v.rsplit("/", 1)[0]
            posix = prof["model"] == "posix"
            fd, tmp = tempfile.mkstemp(prefix="badafs_",
                                       suffix=".tar" if posix else ".zip")
            os.close(fd)
            if posix:
                with tarfile.open(tmp, "w", format=tarfile.PAX_FORMAT) as tar:
                    for r in recs:
                        ti = tarfile.TarInfo(r["path"][len(base) + 1:])
                        ti.mtime = r["fsv"]["shown"] / 1e9
                        ti.mode = r["mode"]
                        if r["link"]:
                            ti.type, ti.linkname = tarfile.SYMTYPE, r["link"]
                            tar.addfile(ti)
                        elif r["dir"]:
                            ti.type = tarfile.DIRTYPE
                            tar.addfile(ti)
                        else:
                            ti.size = r["size"]
                            with open(self.abs(r["path"]), "rb") as f:
                                tar.addfile(ti, f)
            else:
                with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
                    for r in recs:
                        t = time.localtime(r["fsv"]["shown"] // 1_000_000_000)
                        arc = r["path"][len(base) + 1:] + ("/" if r["dir"] else "")
                        zi = zipfile.ZipInfo(arc, (max(t[0], 1980),) + t[1:6])
                        zi.create_system = 0            # DOS attributes
                        fv = r["fsv"]
                        zi.external_attr = ((0x10 if r["dir"] else 0x20)
                                            | (0x01 if fv["readonly"] else 0)
                                            | (0x02 if fv["hidden"] else 0))
                        zi.compress_type = zipfile.ZIP_DEFLATED
                        if r["dir"]:
                            z.writestr(zi, b"")
                        elif r["link"]:
                            z.writestr(zi, r["link"].encode("utf-8"))
                        else:
                            with open(self.abs(r["path"]), "rb") as f, \
                                    z.open(zi, "w") as out:
                                shutil.copyfileobj(f, out, 1 << 16)
            return f"{top}.{fs}.{'tar' if posix else 'zip'}", tmp

    # -- relationships (joins) and exchange ----------------------------------
    @staticmethod
    def _key(rec: dict) -> str:
        """A file's identity across formats: its original name, folded."""
        base = rec.get("orig") or rec["name"]
        return unicodedata.normalize("NFC", base).casefold().replace(",", "\x1f")

    def related(self, vpath: str, rel_id: str = "", custom=None) -> dict:
        """The records joined to one record by a relationship (a portal)."""
        v = self.norm(vpath)
        if custom:
            rel = [[str(x) for x in pred] for pred in custom]
            verdict = bridge.check_relationship(rel)
            if verdict != "ok":
                raise StoreError(verdict)
        else:
            rel = bridge.relationship(rel_id or "formats")
            if not rel:
                raise StoreError("unknown relationship")
        recs = self.scope_records("all")
        cur = next((i for i, r in enumerate(recs) if r["path"] == v), -1)
        if cur < 0:
            raise StoreError("no such record")
        rows = [row + [r["fs"], self._key(r)]
                for row, r in zip(self._rows(recs), recs)]
        idx = bridge.related(rows, cur, rel)
        return {"relationship": rel, "records": [recs[i] for i in idx],
                "total": len(recs)}

    def import_fields(self, rows: list) -> dict:
        """Take the user fields (tags, memo) of imported records.

        A row is matched to a file by ``path``, or by ``folder`` + ``name``.
        Files are never created, moved or deleted by an import.
        """
        with self._lock:
            updated, unmatched = 0, []
            cat = self._catalog()
            for row in rows:
                path = row.get("path") or self.join(
                    (row.get("folder") or "").strip("/"), row.get("name") or "")
                try:
                    v = self.norm(path)
                    ok = bool(v) and os.path.lexists(self.abs(v))
                except StoreError:
                    ok = False
                if not ok:
                    unmatched.append(str(path)[:200])
                    continue
                old = cat["fields"].get(v, {})
                tags = str(row.get("tags", old.get("tags", "")))
                memo = str(row.get("memo", old.get("memo", "")))
                if (tags, memo) != (old.get("tags", ""), old.get("memo", "")):
                    if tags or memo:
                        cat["fields"][v] = {"tags": tags, "memo": memo}
                    else:
                        cat["fields"].pop(v, None)
                    updated += 1
            self._save()
            return {"rows": len(rows), "updated": updated,
                    "unmatched": unmatched[:20],
                    "unmatched_count": len(unmatched)}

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
        per_fs = []
        p = self.abs(rec["path"])
        st = os.stat(p)
        c = self._canon(rec["path"], rec["dir"], st)
        for fs in bridge.fs_list():
            prof = bridge.fs_profile(fs)
            verdict, name, carry = bridge.fs_paste_plan(
                rec["name"], c["orig"], rec["dir"], rec["size"], fs)
            name = unicodedata.normalize(prof["norm"], name)
            view = bridge.fs_view(fs, name, rec["dir"], c["mode"], c["hidden"],
                                  st.st_mtime_ns, c["link"], carry)
            per_fs.append({
                "id": fs, "label": prof["label"], "name": name,
                "ok": verdict == "ok", "verdict": verdict,
                "perm": view["perm"], "norm": prof["norm"],
                "shown": self._time_text(view["shown"], prof["grain"]),
                "notes": view["notes"]})
        rec["per_fs"] = per_fs
        return rec

    # -- editing -------------------------------------------------------------
    def _names(self, folder: str) -> list:
        return [c.rsplit("/", 1)[-1] for c in self._children(folder)]

    def _free_name(self, folder: str, name: str) -> str:
        """A legal, unused name in a folder (tolerant: revised, not refused)."""
        return self._place(folder, name)[0]

    def mkdir(self, folder: str, name: str) -> str:
        with self._lock:
            new, carry = self._place(folder, name or "untitled folder",
                                     isdir=True)
            v = self.join(self.norm(folder), new)
            os.mkdir(self.abs(v))
            if carry:
                self._set_meta(v, orig=carry)
                self._save()
            return v

    def rename(self, vpath: str, name: str) -> str:
        with self._lock:
            v = self.norm(vpath)
            if not v or not name.strip():
                raise StoreError("a name is required")
            if self._is_fixed(v):
                raise StoreError("the cloud volumes keep their names")
            folder = v.rsplit("/", 1)[0] if "/" in v else ""
            old = v.rsplit("/", 1)[-1]
            others = [n for n in self._names(folder) if n != old]
            isdir = os.path.isdir(self.abs(v))
            legal, carry = self._place(folder, name, "", isdir, 0, others)
            if legal == old:
                return v
            new = self.join(folder, legal)
            os.rename(self.abs(v), self.abs(new))
            self._rekey(v, new)
            self._set_meta(new, orig=carry)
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
            stats = {"renamed": 0, "restored": 0}
            dst_fs = self.fs_of(self.join(d, "x"))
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
                if mode == "cut" and self._is_fixed(s):
                    skipped.append({"path": s, "why":
                                    "the cloud volumes stay where they are"})
                    continue
                name = s.rsplit("/", 1)[-1]
                st = os.stat(src)
                c = self._canon(s, isdir, st)
                try:
                    if dst_fs:          # e.g. FAT32's 4 GB limit, whole tree
                        bridge_max = bridge.fs_profile(dst_fs)["max_file"]
                        if bridge_max and self._tree_max(src) > bridge_max:
                            self._place(d, name, c["orig"], False,
                                        self._tree_max(src))
                    free, carry = self._place(d, name, c["orig"], isdir,
                                              st.st_size)
                except StoreError as e:
                    skipped.append({"path": s, "why": str(e)})
                    continue
                new = self.join(d, free)
                if mode == "cut":
                    shutil.move(src, self.abs(new))
                    self._rekey(s, new)
                else:
                    if isdir:
                        shutil.copytree(src, self.abs(new), symlinks=True)
                    else:
                        shutil.copy2(src, self.abs(new))
                    self._remap(self._catalog()["meta"], s, new, keep=True)
                if free != name and (carry or c["orig"]):
                    stats["restored" if c["orig"] and not carry
                          else "renamed"] += 1
                self._set_meta(new, orig=carry)
                if isdir:
                    self._conform(new, stats)
                done.append(new)
            self._save()
            return {"pasted": done, "skipped": skipped, "converted": stats,
                    "fs": dst_fs}

    # -- the OS file manager's clipboard (Explorer, Nautilus) -----------------
    def inside(self, host_path: str) -> bool:
        """True when a host path lies in this drive."""
        real = os.path.realpath(host_path)
        return real == self.root or real.startswith(self.root + os.sep)

    def import_host(self, hosts: list, dest: str, move: bool = False) -> dict:
        """Paste files the OS file manager copied (or cut) into ``dest``.

        Names are revised by the destination's rules exactly as for a paste
        inside the drive; ``move`` removes each original once it is copied.
        """
        with self._lock:
            d = self.norm(dest)
            if not os.path.isdir(self.abs(d)):
                raise StoreError("the destination is not a folder")
            done, skipped = [], []
            stats = {"renamed": 0, "restored": 0}
            dst_fs = self.fs_of(self.join(d, "x"))
            for h in hosts:
                src = os.path.abspath(h)
                name = os.path.basename(src.rstrip("/\\")) or "untitled"
                isdir = os.path.isdir(src)
                if not os.path.exists(src):
                    skipped.append({"path": name, "why": "no longer exists"})
                    continue
                if self.inside(src) or self.root.startswith(
                        os.path.realpath(src) + os.sep):
                    skipped.append({"path": name, "why":
                                    "it is part of this drive"})
                    continue
                if not isdir and not os.path.isfile(src):
                    skipped.append({"path": name, "why":
                                    "not a file or a folder"})
                    continue
                try:
                    big = self._tree_max(src)
                    free, carry = self._place(d, name, "", isdir, big)
                    new = self.join(d, free)
                    if isdir:
                        shutil.copytree(src, self.abs(new), symlinks=True)
                    else:
                        shutil.copy2(src, self.abs(new))
                except StoreError as e:
                    skipped.append({"path": name, "why": str(e)})
                    continue
                except OSError as e:
                    skipped.append({"path": name,
                                    "why": e.strerror or str(e)})
                    continue
                if free != name and carry:
                    stats["renamed"] += 1
                self._set_meta(new, orig=carry)
                if isdir:
                    self._conform(new, stats)
                done.append(new)
                if move:
                    try:
                        shutil.rmtree(src) if isdir else os.remove(src)
                    except OSError as e:
                        skipped.append({"path": name, "why":
                                        "copied, but the original could not "
                                        "be removed: "
                                        + (e.strerror or str(e))})
            self._save()
            return {"pasted": done, "skipped": skipped, "converted": stats,
                    "fs": dst_fs, "moved": bool(move)}

    def _host_plain(self, p: str) -> bool:
        """True when a host path can be handed to the OS as it is stored."""
        if not self.STRICT_HOST:
            return True
        if self._l(os.path.basename(p)) != os.path.basename(p):
            return False
        if os.path.isdir(p) and not os.path.islink(p):
            for _d, dirs, files in os.walk(p):
                if any(self._l(n) != n for n in dirs + files):
                    return False
        return True

    def host_paths(self, paths: list, stage_dir: str) -> tuple:
        """Host paths of drive items, for the OS clipboard.

        Returns ``(paths, staged)``.  An item whose stored name is not the
        name the host shows (a cloud volume on a strict host) is copied to
        ``stage_dir`` under names the host accepts; ``staged`` counts them.
        """
        with self._lock:
            out, staged, taken = [], 0, []
            for v in paths:
                v = self.norm(v)
                p = self.abs(v)
                if not v or not os.path.lexists(p):
                    raise StoreError(f"{v or '/'}: no longer exists")
                if self._host_plain(p):
                    out.append(p)
                    continue
                os.makedirs(stage_dir, exist_ok=True)
                name = bridge.paste_name(taken, bridge.revise_name(
                    v.rsplit("/", 1)[-1], self.host_os), False)
                taken.append(name)
                dst = os.path.join(stage_dir, name)
                if os.path.isdir(p) and not os.path.islink(p):
                    os.mkdir(dst)
                    used: dict = {}
                    for rel, src, _x, isdir in self._plain_tree(p):
                        par = os.path.join(dst, *[used[rel[:i + 1]]
                                                  for i in range(len(rel) - 1)])
                        sib = used.setdefault(("names",) + rel[:-1], [])
                        n = bridge.paste_name(sib, bridge.revise_name(
                            rel[-1], self.host_os), False)
                        sib.append(n)
                        used[rel] = n
                        if isdir:
                            os.mkdir(os.path.join(par, n))
                        elif os.path.isfile(src):
                            shutil.copy2(src, os.path.join(par, n))
                else:
                    shutil.copy2(p, dst)
                out.append(dst)
                staged += 1
            return out, staged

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
                if not os.path.lexists(src) or self._is_fixed(v):
                    continue
                name = bridge.paste_name(
                    [self._l(n) for n in os.listdir(tdir)],
                    v.rsplit("/", 1)[-1], False)
                shutil.move(src, os.path.join(tdir, self._h(name)))
                cat["trash"][name] = v
                self._rekey(v, None, meta_to=TRASH + "/" + name)
                n += 1
            self._save()
            return n

    def restore(self, names: list) -> list:
        with self._lock:
            cat = self._catalog()
            out = []
            for name in names:
                name = self.norm(name).rsplit("/", 1)[-1]
                src = os.path.join(self.root, TRASH, self._h(name))
                if not os.path.lexists(src):
                    continue
                origin = cat["trash"].pop(name, name)
                folder = origin.rsplit("/", 1)[0] if "/" in origin else ""
                if not os.path.isdir(self.abs(folder)):
                    folder = ""
                new = self.join(folder, self._free_name(
                    folder, origin.rsplit("/", 1)[-1]))
                shutil.move(src, self.abs(new))
                self._remap(cat["meta"], TRASH + "/" + name, new)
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
            self._remap(self._catalog()["meta"], TRASH, None)
            self._save()
            return n

    def save_upload(self, folder: str, name: str, stream, length: int,
                    mtime_ms: int = 0) -> str:
        """Accept a file from any OS: its name is revised, never refused."""
        with self._lock:
            d = self.norm(folder)
            if not os.path.isdir(self.abs(d)):
                raise StoreError("the destination is not a folder")
            base = re.split(r"[\\/]", name or "")[-1] or "untitled"
            free, carry = self._place(d, base, "", False, length)
            v = self.join(d, free)
            dst = self.abs(v)
            if carry:
                self._set_meta(v, orig=carry)
                self._save()
        with open(dst, "wb") as f:
            left = length
            while left > 0:
                chunk = stream.read(min(left, 1 << 20))
                if not chunk:
                    break
                f.write(chunk)
                left -= len(chunk)
        if mtime_ms > 0:
            os.utime(dst, ns=(mtime_ms * 1_000_000, mtime_ms * 1_000_000))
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
            for name in sorted((self._l(n) for n in os.listdir(d)),
                               key=lambda n: (n.lower(), n)):
                p = os.path.join(d, self._h(name))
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
                        self._h(bridge.revise_name(x, self.host_os))
                        for x in rel])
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

    def _plain_tree(self, src_dir: str):
        for d, dirs, files in os.walk(src_dir):
            rel = tuple(os.path.relpath(d, src_dir).split(os.sep))
            rel = () if rel == (".",) else tuple(self._l(x) for x in rel)
            for n in sorted(dirs):
                yield rel + (self._l(n),), os.path.join(d, n), None, True
            for n in sorted(files):
                yield rel + (self._l(n),), os.path.join(d, n), None, False
