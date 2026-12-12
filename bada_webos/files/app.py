"""Bada Files as a BadaWebOS desktop app (window + boot report)."""

from __future__ import annotations

import os
import tempfile
from html import escape

from . import bridge, demo
from .store import FileStore


class FilesApp:
    """Boots a demo drive and exercises identify / revise / cut & paste."""

    def boot(self, root: str | None = None) -> dict:
        root = root or tempfile.mkdtemp(prefix="badafiles_")
        store = self.store = FileStore(root)
        if not os.listdir(root):
            demo.seed(store)
        everything = store.find("all")
        recs = everything["records"]
        files = [r for r in recs if not r["dir"]]

        # the Reviser: one whole folder revised for another OS, both ways
        to_win = store.convert("macOS", "windows")
        to_unix = store.convert("Windows", "linux")

        # cut & paste, then put it back
        moved = store.paste("cut", ["paper.pdf"], "BadaOS")
        back = store.paste("cut", ["BadaOS/paper.pdf"], "")

        # find mode: Windows-born text files, largest first
        found = store.find(
            "folder:Windows",
            requests=[{"criteria": [["os", "Windows"], ["kind", "text"]]}],
            sort=[["size", True]])

        # the cloud folder: copy & paste across filesystem formats and back
        demo.seed_cloud(store)
        vol = {f["id"]: "Cloud/" + f["volume"] for f in bridge.fs_catalog()}
        src = vol["ext4"] + "/report:final?.txt"
        before = store.record(vol["ext4"] + "/build.sh")
        hop = store.paste("copy", [src, vol["ext4"] + "/build.sh"],
                          vol["fat32"])
        store.mkdir(vol["ext4"], "returned")
        home = store.paste("cut", hop["pasted"], vol["ext4"] + "/returned")
        after = store.record(vol["ext4"] + "/returned/build.sh")
        cloud = {
            "formats": [f["label"] for f in bridge.fs_catalog()],
            "fat32_names": [p.rsplit("/", 1)[-1] for p in hop["pasted"]],
            "returned_names": sorted(p.rsplit("/", 1)[-1]
                                     for p in home["pasted"]),
            "round_trip_ok": (
                sorted(p.rsplit("/", 1)[-1] for p in home["pasted"])
                == ["build.sh", "report:final?.txt"]
                and after["fsv"]["perm"] == before["fsv"]["perm"]
                and after["fsv"]["shown"] == before["fsv"]["shown"]),
        }

        self.report = {
            "cloud": cloud,
            "root": root,
            "records": len(recs),
            "files": len(files),
            "identified": sum(1 for r in files if r["how"] != "unknown"),
            "tolerated": sum(1 for r in recs if r["notes"]),
            "by_os": everything["summary"]["os"],
            "by_kind": everything["summary"]["kind"],
            "oses": bridge.os_list(),
            "layouts": bridge.layouts(),
            "fields": bridge.fields(),
            "to_windows": to_win["stats"],
            "to_linux": to_unix["stats"],
            "cut_paste_ok": (moved["pasted"] == ["BadaOS/paper.pdf"]
                             and back["pasted"] == ["paper.pdf"]),
            "found": [r["name"] for r in found["records"]],
        }
        return self.report

    def render_html(self) -> str:
        r = self.report
        tw, tl = r["to_windows"], r["to_linux"]
        rows = [
            ("every-OS identification",
             f"{r['identified']}/{r['files']} files identified, "
             f"{r['tolerated']} anomalies tolerated, 0 rejected"),
            ("operating systems", " · ".join(r["oses"])),
            ("Reviser macOS → Windows",
             f"{tw['files']} files, {tw['renamed']} renamed, "
             f"{tw['eol']} line endings, {tw['shortcut']} shortcuts, "
             f"{tw['script']} scripts, {tw['skipped']} metadata skipped"),
            ("Reviser Windows → Linux",
             f"{tl['files']} files, {tl['eol']} line endings, "
             f"{tl['shortcut']} shortcuts, {tl['script']} scripts, "
             f"{tl['skipped']} metadata skipped"),
            ("cut & paste", "ok" if r["cut_paste_ok"] else "FAIL"),
            ("cloud folder formats", " · ".join(r["cloud"]["formats"])),
            ("ext4 → FAT32 → ext4",
             f"{' , '.join(r['cloud']['fat32_names'])} → "
             f"{' , '.join(r['cloud']['returned_names'])} "
             f"({'lossless' if r['cloud']['round_trip_ok'] else 'FAIL'})"),
            ("records / layouts",
             f"{r['records']} records · {' / '.join(r['layouts'])}"),
            ("find mode (os=Windows, kind=text)", ", ".join(r["found"])),
        ]
        body = "".join(f"<dt>{escape(k)}</dt><dd>{escape(str(v))}</dd>"
                       for k, v in rows)
        return (
            '<section class="os-window" data-app="files">'
            '<h2>Bada Files — 全OSファイル共有</h2>'
            f'<dl class="os-detail">{body}</dl>'
            '<p>identify · revise · cut &amp; paste — all computed in Bada '
            '· <code>python3 cli.py files serve</code></p></section>')
