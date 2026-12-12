"""A read-only snapshot of the demo drive as one standalone HTML page."""

from __future__ import annotations

import os
import shutil
import tempfile

from . import bridge, demo, ui
from .store import FileStore


def build_snapshot() -> dict:
    root = tempfile.mkdtemp(prefix="badafiles_snap_")
    try:
        store = FileStore(root)
        demo.seed(store)
        demo.seed_cloud(store)
        store.share("paper.pdf")
        store.trash(["mystery"])
        scopes = {}
        folders = [""] + [r["path"] for r in store.scope_records("all")
                          if r["dir"]]
        names = (["folder:" + f for f in folders]
                 + ["recents", "shared", "all", "trash"]
                 + ["os:" + o for o in bridge.os_list()])
        for s in names:
            scopes[s] = store.find(s)
        info = {r["path"]: store.info(r["path"])
                for r in scopes["all"]["records"]}
        related = {}
        for rel in ("formats", "siblings"):
            for path in info:
                res = store.related(path, rel)
                res["records"] = res["records"][:30]
                related[f"{path}|{rel}"] = res
        return {
            "meta": {"client_os": "macos", "host_os": store.host_os,
                     "oses": bridge.os_catalog(), "fields": bridge.fields(),
                     "layouts": bridge.layouts(),
                     "fss": bridge.fs_catalog(),
                     "relationships": bridge.relationships(),
                     "jfields": bridge.jfields(),
                     "join_ops": bridge.join_ops()},
            "scopes": scopes, "info": info, "related": related}
    finally:
        shutil.rmtree(root, ignore_errors=True)


def write_snapshot(path: str) -> str:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(ui.page(build_snapshot()))
    return path
