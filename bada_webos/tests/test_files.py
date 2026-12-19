"""Bada Files: every-OS identification, Reviser conversion, cut & paste,
records / find / sort — the logic runs in Bada (apps/files/lib/*.bada)."""

import io
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
import zipfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from files import bridge, demo, osclip                      # noqa: E402
from files.app import FilesApp                        # noqa: E402
from files.server import make_server                  # noqa: E402
from files.store import FileStore, StoreError         # noqa: E402

PNG = b"\x89PNG\r\n\x1a\n" + b"\0" * 24


class TestIdentify(unittest.TestCase):
    def test_content_beats_extension_and_is_tolerated(self):
        r = bridge.inspect("photo.JPG", PNG, False)
        self.assertEqual((r["kind"], r["type"], r["how"]),
                         ("image", "PNG image", "content"))
        self.assertEqual(r["ext"], "jpg")
        self.assertTrue(any("内容を優先" in n for n in r["notes"]))

    def test_no_extension_and_unknown_are_never_rejected(self):
        self.assertEqual(bridge.inspect("README", b"hi\n", False)["kind"],
                         "text")
        r = bridge.inspect("blob.zzz", bytes(range(256)), False)
        self.assertEqual((r["kind"], r["how"]), ("data", "unknown"))
        self.assertEqual(r["os"], "")

    def test_origin_os_from_each_system(self):
        cases = [
            ("a.txt", b"x\r\ny\r\n", "windows"),
            ("setup.exe", b"MZ\x90\0", "windows"),
            ("tool", b"\xcf\xfa\xed\xfe\x07\0\0\x01", "macos"),
            (".DS_Store", b"\0\0\0\x01Bud1", "macos"),
            ("app", b"\x7fELF\x02\x01\x01\0", "linux"),
            ("IMG.HEIC", b"\0\0\0\x18ftypheic", "ios"),
            ("x.apk", b"PK\x03\x04", "android"),
            ("Read Me", b"one\rtwo\r", "classicmac"),
            ("m.bada", b"print 1\n", "badaos"),
        ]
        for name, data, want in cases:
            self.assertEqual(bridge.inspect(name, data, False)["os"], want,
                             name)

    def test_amplitudes_are_normalised(self):
        for name, data in (("a.txt", b"x\r\n"), ("README", b"x\n"),
                           ("blob", bytes(range(200)))):
            amps = bridge.inspect(name, data, False)["amps"]
            self.assertAlmostEqual(sum(a * a for a in amps), 1.0, places=3)

    def test_metadata_of_every_os_is_recognised(self):
        for name, os_id in ((".DS_Store", "macos"), ("._x", "macos"),
                            ("Thumbs.db", "windows"), ("desktop.ini", "windows"),
                            (".directory", "linux"), (".nomedia", "android")):
            r = bridge.inspect(name, b"", False)
            self.assertEqual((r["junk"], r["kind"]), (os_id, "metadata"))

    def test_user_agent(self):
        self.assertEqual(bridge.ua_os("Mozilla (iPhone; CPU iPhone OS 18)"),
                         "ios")
        self.assertEqual(bridge.ua_os("Mozilla (Linux; Android 15)"),
                         "android")
        self.assertEqual(bridge.ua_os("Mozilla (Windows NT 10.0)"), "windows")
        self.assertEqual(bridge.ua_os("Mozilla (Macintosh; Intel Mac OS X)"),
                         "macos")


class TestReviser(unittest.TestCase):
    def test_names(self):
        self.assertEqual(bridge.revise_name("a:b?.txt. ", "windows"),
                         "a_b_.txt")
        self.assertEqual(bridge.revise_name("CON.txt", "windows"), "_CON.txt")
        self.assertEqual(bridge.revise_name("a:b", "macos"), "a_b")
        self.assertEqual(bridge.revise_name("a:b?", "linux"), "a:b?")
        self.assertEqual(len(bridge.revise_name("x" * 60 + ".jpeg",
                                                "classicmac")), 31)

    def test_paths_round_trip(self):
        win = "C:\\Users\\taro\\Documents\\memo.txt"
        mac = bridge.revise_path(win, "windows", "macos")
        self.assertEqual(mac, "/Users/taro/Documents/memo.txt")
        lin = bridge.revise_path(mac, "macos", "linux")
        self.assertEqual(lin, "/home/taro/Documents/memo.txt")
        self.assertEqual(bridge.revise_path(lin, "linux", "windows"), win)
        self.assertEqual(bridge.revise_path("D:\\data\\x", "windows", "linux"),
                         "/mnt/d/data/x")
        self.assertEqual(bridge.revise_path("/mnt/d/data/x", "linux",
                                            "windows"), "D:\\data\\x")
        self.assertEqual(
            bridge.revise_path(win, "windows", "android"),
            "/storage/emulated/0/Documents/memo.txt")

    def test_line_endings_bada_reference_matches_fast_path(self):
        import re
        data = b"a\r\nb\rc\nd\r\n\r\ne"
        for os_id in bridge.os_list():
            ref = bridge.revise_eol(data, os_id)
            fast = re.sub(rb"\r\n|\r|\n", bridge.eol_bytes(os_id), data)
            self.assertEqual(ref, fast, os_id)
        self.assertEqual(bridge.revise_eol(data, "windows"),
                         b"a\r\nb\r\nc\r\nd\r\n\r\ne")

    def test_shortcuts_convert_mutually(self):
        url = "https://example.com/?a=1&b=2"
        for src in ("windows", "macos", "linux"):
            text = bridge.make_shortcut(url, "Ex", src)
            self.assertEqual(bridge.shortcut_url(text), url, src)
        self.assertIn("&amp;", bridge.make_shortcut(url, "Ex", "macos"))
        self.assertEqual(bridge.shortcut_url("no link here"), "")

    def test_scripts_convert_mutually(self):
        bat = "@echo off\r\nREM hi\r\ncopy %1 %OUT%\r\ndir\r\n"
        sh = bridge.revise_script(bat, "dos", "unix")
        self.assertEqual(sh.split("\n")[:4],
                         ["#!/bin/sh", "# hi", "cp $1 $OUT", "ls"])
        back = bridge.revise_script(sh, "unix", "dos")
        self.assertEqual(back.split("\r\n")[:4],
                         ["@echo off", "REM hi", "copy %1 %OUT%", "dir"])

    def test_plan(self):
        self.assertEqual(bridge.convert_plan(".DS_Store", False, False,
                                             "windows")[0], "skip")
        self.assertEqual(bridge.convert_plan(".DS_Store", False, False,
                                             "macos")[0], "copy")
        self.assertEqual(bridge.convert_plan("l.webloc", False, True,
                                             "windows"),
                         ("shortcut", "l.url"))
        self.assertEqual(bridge.convert_plan("run.bat", False, True, "macos"),
                         ("script", "run.command"))
        self.assertEqual(bridge.convert_plan("a.txt", False, True, "linux"),
                         ("eol", "a.txt"))
        self.assertEqual(bridge.convert_plan("p.png", False, False, "ios"),
                         ("copy", "p.png"))


class TestCutPasteAndRecords(unittest.TestCase):
    def test_paste_rules(self):
        self.assertEqual(bridge.paste_name(["a.txt", "A 2.txt"], "a.txt",
                                           False), "a 3.txt")
        self.assertEqual(bridge.paste_name(["a.txt"], "A.txt", True), "A.txt")
        self.assertEqual(bridge.paste_check("cut", "a/b", True, "a/b/c"),
                         "a folder cannot be pasted into itself")
        self.assertEqual(bridge.paste_check("cut", "a/b", False, "a"), "noop")
        self.assertEqual(bridge.paste_check("copy", "a/b", False, "a"), "ok")
        self.assertEqual(bridge.paste_check("cut", "a/b", True, "a/bc"), "ok")

    def test_find_sort_summary(self):
        rows = [
            ["a.txt", "text", "Plain text", "Windows", "txt", 120,
             "2026-12-01", "", "work", "memo"],
            ["B.png", "image", "PNG image", "", "png", 5000,
             "2026-11-01", "", "", ""],
            ["c.sh", "script", "Shell script", "Linux / Unix", "sh", 40,
             "2026-12-03", "", "work", ""],
        ]
        find = bridge.perform_find
        self.assertEqual(find(rows, [[0, [["kind", "image"]]]]), [1])
        self.assertEqual(find(rows, [[0, [["size", ">1k"]]]]), [1])
        self.assertEqual(find(rows, [[0, [["size", "100...200"]]]]), [0])
        self.assertEqual(find(rows, [[0, [["tags", "==work"]]],
                                     [1, [["kind", "script"]]]]), [0])
        self.assertEqual(find(rows, [[0, [["os", "="]]]]), [1])
        self.assertEqual(find(rows, [[0, [["memo", "*"]]]]), [0])
        self.assertEqual(find(rows, [[0, [["kind", "image"]]],
                                     [0, [["os", "linux"]]]]), [1, 2])
        self.assertEqual(bridge.quick_find(rows, "WORK"), [0, 2])
        self.assertEqual(bridge.sort_idx(rows, [0, 1, 2], [["size", 1]]),
                         [1, 0, 2])
        self.assertEqual(bridge.sort_idx(rows, [0, 1, 2],
                                         [["tags", 1], ["name", 1]]),
                         [2, 0, 1])
        self.assertEqual(bridge.summary(rows, [0, 1, 2], "tags"),
                         [["work", 2], ["", 1]])


class TestStore(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = FileStore(self.tmp.name)
        demo.seed(self.store)

    def tearDown(self):
        self.tmp.cleanup()

    def test_sandbox(self):
        for bad in ("../x", "a/../../b", ".Trash/x", ".bada_files.json"):
            with self.assertRaises(StoreError):
                self.store.abs(bad)
        os.symlink("/etc", os.path.join(self.tmp.name, "escape"))
        with self.assertRaises(StoreError):
            self.store.abs("escape/passwd")

    def test_cut_and_paste_moves_and_keeps_user_fields(self):
        s = self.store
        r = s.paste("cut", ["Windows/memo.txt"], "Linux")
        self.assertEqual(r["pasted"], ["Linux/memo.txt"])
        self.assertFalse(os.path.exists(s.abs("Windows/memo.txt")))
        self.assertEqual(s.record("Linux/memo.txt")["tags"], "仕事")
        r = s.paste("copy", ["Linux/memo.txt"], "Linux")
        self.assertEqual(r["pasted"], ["Linux/memo 2.txt"])
        s.mkdir("Linux", "inner")
        r = s.paste("cut", ["Linux"], "Linux/inner")
        self.assertEqual(r["pasted"], [])
        self.assertEqual(len(r["skipped"]), 1)

    def test_convert_folder_for_windows(self):
        s = self.store
        out = s.convert("macOS", "windows")
        names = sorted(os.listdir(s.abs(out["path"])))
        self.assertEqual(names, ["Docs.url", "deploy.bat", "notes.md",
                                 "screen_shot 12_30.png", "tool"])
        self.assertEqual(out["stats"]["skipped"], 2)      # .DS_Store, ._x
        with open(s.abs(out["path"] + "/notes.md"), "rb") as f:
            self.assertIn(b"\r\n", f.read())
        with open(s.abs(out["path"] + "/Docs.url"), "rb") as f:
            self.assertIn(b"URL=https://example.org/docs?a=1&b=2", f.read())

    def test_convert_file_and_utf16(self):
        s = self.store
        self.assertEqual(s.convert("Windows/build.bat", "linux")["path"],
                         "Windows/build.sh")
        self.assertFalse(s.convert("paper.pdf", "ios")["changed"])
        out = s.convert("utf16-note.txt", "linux")
        with open(s.abs(out["path"]), "rb") as f:
            text = f.read().decode("utf-16")
        self.assertEqual(text, "UTF-16 のメモ\nBOM 付き\n")

    def test_binary_is_never_rewritten(self):
        s = self.store
        with open(s.abs("Linux") + "/data.txt", "wb") as f:
            f.write(b"looks like text\r\n" * 40 + b"\0\r\n\xff")
        action, name, data = s.revise_file(
            s.abs("Linux/data.txt"), "data.txt", "linux")
        self.assertEqual((action, data), ("copy", None))

    def test_trash_restore_share_find(self):
        s = self.store
        self.assertEqual(s.trash(["paper.pdf"]), 1)
        self.assertEqual([r["origin"] for r in s.scope_records("trash")],
                         ["paper.pdf"])
        self.assertEqual(s.restore(["paper.pdf"]), ["paper.pdf"])
        tok = s.share("paper.pdf")
        self.assertEqual(s.shared_path(tok), "paper.pdf")
        s.rename("paper.pdf", "thesis.pdf")
        self.assertEqual(s.shared_path(tok), "thesis.pdf")
        res = s.find("all", requests=[{"criteria": [["os", "Windows"],
                                                    ["kind", "script"]]}])
        self.assertEqual([r["name"] for r in res["records"]], ["build.bat"])

    def test_upload_tolerates_foreign_names(self):
        v = self.store.save_upload("", "C:\\Users\\x\\re:port?.TXT",
                                   io.BytesIO(b"hi"), 2)
        self.assertTrue(os.path.exists(self.store.abs(v)))
        self.assertEqual(self.store.record(v)["ext"], "txt")

    def test_app_report(self):
        r = FilesApp().boot()
        self.assertTrue(r["cut_paste_ok"])
        self.assertTrue(r["cloud"]["round_trip_ok"])
        self.assertEqual(r["found"], ["memo.txt"])
        self.assertGreaterEqual(r["identified"], r["files"] - 1)


class TestCloudFilesystems(unittest.TestCase):
    """The cloud folder: one volume per filesystem format, mutual conversion
    on copy & paste (rules in apps/files/lib/fsys.bada)."""

    T = 1_780_000_003_123_456_789

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = FileStore(self.tmp.name)
        demo.seed_cloud(self.store)
        self.vol = {f["id"]: "Cloud/" + f["volume"]
                    for f in bridge.fs_catalog()}

    def tearDown(self):
        self.tmp.cleanup()

    def names(self, v):
        return sorted(r["name"] for r in
                      self.store.find("folder:" + v)["records"])

    def test_formats(self):
        self.assertEqual(bridge.fs_list(),
                         ["ext4", "ntfs", "hfsplus", "apfs", "fat32"])
        p = {f["id"]: f for f in bridge.fs_catalog()}
        self.assertTrue(p["ext4"]["case_sensitive"])
        self.assertFalse(p["ntfs"]["case_sensitive"])
        self.assertEqual(p["hfsplus"]["norm"], "NFD")
        self.assertEqual(p["fat32"]["grain"], 2_000_000_000)
        self.assertEqual(p["fat32"]["max_file"], 2 ** 32 - 1)
        self.assertFalse(p["fat32"]["links"])

    def test_one_record_seen_through_each_format(self):
        view = lambda fs, **k: bridge.fs_view(                 # noqa: E731
            fs, k.get("name", "run.sh"), False, k.get("mode", 0o750),
            k.get("hidden", False), self.T, k.get("link", ""), "")
        self.assertEqual(view("ext4")["perm"], "-rwxr-x---")
        self.assertEqual(view("ext4")["shown"], self.T)
        self.assertEqual(view("ntfs")["perm"], "A")
        self.assertEqual(view("ntfs")["shown"], self.T - self.T % 100)
        self.assertEqual(view("hfsplus")["shown"], 1_780_000_003_000_000_000)
        self.assertEqual(view("fat32")["shown"], 1_780_000_002_000_000_000)
        self.assertEqual(view("ntfs", mode=0o444, name=".x")["perm"], "RHA")
        self.assertTrue(view("fat32", link="t")["notes"])       # no symlinks
        self.assertEqual(view("ext4", link="t")["perm"], "lrwxrwxrwx")
        self.assertTrue(view("ext4", hidden=True)["notes"])     # carried
        self.assertTrue(view("hfsplus", hidden=True)["hidden"])

    def test_attribute_editing(self):
        self.assertEqual(bridge.fs_set_attr(0o644, False, False,
                                            "readonly", True), (0o444, False))
        self.assertEqual(bridge.fs_set_attr(0o444, False, False,
                                            "readonly", False), (0o644, False))
        self.assertEqual(bridge.fs_set_attr(0o644, False, False,
                                            "exec", True), (0o755, False))
        v = self.vol["ntfs"] + "/Setup.exe"
        self.assertEqual(self.store.set_attr(v, "readonly", True)
                         ["fsv"]["perm"], "RA")
        v = self.vol["ext4"] + "/build.sh"
        self.assertEqual(self.store.set_attr(v, "mode", "700")
                         ["fsv"]["perm"], "-rwx------")
        with self.assertRaises(StoreError):
            self.store.set_attr(v, "mode", "9z")

    def test_ext4_to_fat32_and_back_is_lossless(self):
        s, e, f = self.store, self.vol["ext4"], self.vol["fat32"]
        before = {r["name"]: r for r in s.find("folder:" + e)["records"]}
        out = s.paste("copy", [r["path"] for r in before.values()], f)
        self.assertEqual(out["skipped"], [])
        fat = self.names(f)
        self.assertIn("report_final_.txt", fat)      # forbidden characters
        self.assertIn("makefile 2", fat)             # case-blind collision
        link = s.record(f + "/latest")
        self.assertEqual(link["link"], "report:final?.txt")
        self.assertTrue(any("FAT32" in n for n in link["fsv"]["notes"]))
        self.assertEqual(s.record(f + "/build.sh")["fsv"]["perm"], "A")
        s.mkdir(e, "returned")
        back = s.paste("cut", out["pasted"], e + "/returned")
        self.assertEqual(back["converted"]["restored"], 2)
        after = {r["name"]: r for r in
                 s.find("folder:" + e + "/returned")["records"]}
        self.assertEqual(sorted(after), sorted(before))
        for name, b in before.items():
            a = after[name]
            self.assertEqual((a["fsv"]["perm"], a["link"], a["orig"]),
                             (b["fsv"]["perm"], b["link"], ""), name)
            if not b["link"]:
                self.assertEqual(a["fsv"]["shown"], b["fsv"]["shown"], name)

    def test_folder_contents_are_conformed(self):
        s, e = self.store, self.vol["ext4"]
        s.mkdir(e, "proj")
        s.paste("copy", [e + "/Makefile", e + "/makefile",
                         e + "/report:final?.txt"], e + "/proj")
        out = s.paste("copy", [e + "/proj"], self.vol["ntfs"])
        self.assertEqual(out["converted"]["renamed"], 2)
        self.assertEqual(self.names(self.vol["ntfs"] + "/proj"),
                         ["Makefile", "makefile 2", "report_final_.txt"])
        s.paste("cut", [self.vol["ntfs"] + "/proj"], self.vol["hfsplus"])
        self.assertEqual(self.names(self.vol["hfsplus"] + "/proj"),
                         ["Makefile", "makefile 2", "report_final?.txt"])

    def test_unicode_normalisation(self):
        import unicodedata
        s = self.store
        nfd = [n for n in self.names(self.vol["hfsplus"]) if "txt" in n][0]
        self.assertEqual(nfd, unicodedata.normalize("NFD", "ガイドブック.txt"))
        out = s.paste("copy", [self.vol["hfsplus"] + "/" + nfd],
                      self.vol["ntfs"])
        self.assertEqual(out["pasted"][0].rsplit("/", 1)[-1],
                         "ガイドブック.txt")           # recomposed (NFC)
        v = s.save_upload(self.vol["hfsplus"], "データ.txt", io.BytesIO(b""), 0)
        self.assertEqual(v.rsplit("/", 1)[-1],
                         unicodedata.normalize("NFD", "データ.txt"))

    def test_fat32_refuses_files_over_4gb(self):
        self.assertEqual(bridge.fs_paste_plan("a.iso", "", False,
                                              2 ** 32 - 1, "fat32")[0], "ok")
        self.assertNotEqual(bridge.fs_paste_plan("a.iso", "", False,
                                                 2 ** 32, "fat32")[0], "ok")
        self.assertEqual(bridge.fs_paste_plan("a.iso", "", False,
                                              2 ** 40, "ntfs")[0], "ok")
        big = self.store.abs(self.vol["ext4"] + "/big.img")
        with open(big, "wb") as f:
            f.truncate(2 ** 32 + 5)                  # sparse: no disk used
        out = self.store.paste("copy", [self.vol["ext4"] + "/big.img"],
                               self.vol["fat32"])
        self.assertEqual(out["pasted"], [])
        self.assertIn("4 GB", out["skipped"][0]["why"])

    def test_volumes_are_fixed_and_trash_keeps_the_record(self):
        s, e = self.store, self.vol["ext4"]
        with self.assertRaises(StoreError):
            s.rename(e, "x")
        self.assertEqual(s.trash([e, "Cloud"]), 0)
        self.assertEqual(s.paste("cut", [e], self.vol["ntfs"])["pasted"], [])
        s.trash([e + "/build.sh"])
        s.restore(["build.sh"])
        self.assertEqual(s.record(e + "/build.sh")["fsv"]["perm"],
                         "-rwxr-xr-x")

    def test_archives_carry_each_formats_metadata(self):
        import tarfile
        s = self.store
        name, tmp = s.export_fs(self.vol["ext4"])
        try:
            self.assertTrue(name.endswith(".ext4.tar"))
            with tarfile.open(tmp) as tar:
                m = {t.name.split("/", 1)[-1]: t for t in tar.getmembers()}
            self.assertEqual(m["build.sh"].mode, 0o755)
            self.assertEqual(m["id_rsa"].mode, 0o600)
            self.assertTrue(m["latest"].issym())
            self.assertEqual(m["latest"].linkname, "report:final?.txt")
        finally:
            os.remove(tmp)
        name, tmp = s.export_fs(self.vol["ntfs"])
        try:
            self.assertTrue(name.endswith(".ntfs.zip"))
            z = {i.filename.split("/", 1)[-1]: i.external_attr & 0xff
                 for i in zipfile.ZipFile(tmp).infolist()}
            self.assertEqual(z["Readme.txt"], 0x21)      # read-only+archive
            self.assertEqual(z["pagefile.dat"], 0x22)    # hidden+archive
        finally:
            os.remove(tmp)
        with self.assertRaises(StoreError):
            s.export_fs("")

    def test_apfs_apple_file_system(self):
        s = self.store
        p = {f["id"]: f for f in bridge.fs_catalog()}["apfs"]
        self.assertEqual((p["volume"], p["os"], p["case_sensitive"],
                          p["grain"], p["links"], p["model"]),
                         ("Apple-APFS", "macos", False, 1, True, "posix"))
        self.assertIn("Photo.HEIC", self.names(self.vol["apfs"]))
        # Linux -> Apple: ":" cannot stay, case twins cannot coexist
        out = s.paste("copy", [self.vol["ext4"] + "/" + n for n in
                               ("report:final?.txt", "Makefile", "makefile",
                                "build.sh", "latest")], self.vol["apfs"])
        names = self.names(self.vol["apfs"])
        self.assertIn("report_final?.txt", names)
        self.assertIn("makefile 2", names)
        r = {x["name"]: x for x in
             s.find("folder:" + self.vol["apfs"])["records"]}
        self.assertEqual(r["build.sh"]["fsv"]["perm"], "-rwxr-xr-x")
        self.assertEqual(r["latest"]["fsv"]["perm"], "lrwxrwxrwx")
        # Apple -> Windows -> Android -> Linux: the names come back
        for a, b in (("apfs", "ntfs"), ("ntfs", "fat32")):
            s.mkdir(self.vol[b], "hop")
            s.paste("copy", [self.vol[a] + ("/hop/" if a != "apfs" else "/")
                             + n for n in self.names(
                                 self.vol[a] + ("/hop" if a != "apfs" else ""))
                             if n.startswith(("report", "akefile", "build"))
                             or "akefile" in n], self.vol[b] + "/hop")
        s.mkdir(self.vol["ext4"], "back")
        s.paste("copy", [self.vol["fat32"] + "/hop/" + n for n in
                         self.names(self.vol["fat32"] + "/hop")],
                self.vol["ext4"] + "/back")
        self.assertEqual(self.names(self.vol["ext4"] + "/back"),
                         ["Makefile", "build.sh", "makefile",
                          "report:final?.txt"])
        back = {x["name"]: x for x in
                s.find("folder:" + self.vol["ext4"] + "/back")["records"]}
        self.assertEqual(back["build.sh"]["fsv"]["perm"], "-rwxr-xr-x")

    def test_info_shows_every_format(self):
        i = self.store.info(self.vol["ext4"] + "/report:final?.txt")
        self.assertEqual([f["name"] for f in i["per_fs"]],
                         ["report:final?.txt", "report_final_.txt",
                          "report_final?.txt", "report_final?.txt",
                          "report_final_.txt"])


class TestCloudOnStrictHost(TestCloudFilesystems):
    """The same cloud tests with the host-name mapping a Windows host needs:
    names the host refuses are stored under private-use code points."""

    def setUp(self):
        FileStore.STRICT_HOST = True
        super().setUp()

    def tearDown(self):
        super().tearDown()
        FileStore.STRICT_HOST = os.name == "nt"

    def test_host_names_are_legal(self):
        from files.store import host_name, logical_name
        for n in ["report:final?.txt", "a<b>|c*.txt", 'q"\\.txt', "dot.",
                  "space ", "NUL", "com1.txt", "plain.txt", "日本語.txt"]:
            h = host_name(n)
            self.assertEqual(logical_name(h), n)
            self.assertFalse(set(h) & set('<>:"|?*\\'), h)
            self.assertFalse(h.endswith((".", " ")), h)
        self.assertEqual(host_name("plain.txt"), "plain.txt")
        self.assertNotEqual(host_name("NUL").lower(), "nul")
        ext4 = self.store.abs(self.vol["ext4"])
        on_disk = os.listdir(ext4)
        self.assertNotIn("report:final?.txt", on_disk)
        self.assertIn(host_name("report:final?.txt"), on_disk)
        self.assertIn("report:final?.txt", self.names(self.vol["ext4"]))
        # case-only twins stay apart even where the host folds case
        self.assertEqual(len({n.lower() for n in on_disk}), len(on_disk))
        both = [n for n in self.names(self.vol["ext4"])
                if n.lower() == "makefile"]
        self.assertEqual(both, ["Makefile", "makefile"])
        for n, part in (("makefile", b"differs"), ("Makefile", b"cc main.c")):
            with open(self.store.abs(self.vol["ext4"] + "/" + n), "rb") as f:
                self.assertIn(part, f.read())
        self.store.trash([self.vol["ext4"] + "/report:final?.txt"])
        self.assertNotIn("report:final?.txt", self.names(self.vol["ext4"]))
        back = self.store.restore(["report:final?.txt"])
        self.assertEqual(back, [self.vol["ext4"] + "/report:final?.txt"])


class TestRelationshipsAndExchange(unittest.TestCase):
    """Joins between records (apps/files/lib/relate.bada) and the exchange
    formats FileMaker Pro imports and exports."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = FileStore(self.tmp.name)
        demo.seed(self.store)
        demo.seed_cloud(self.store)

    def tearDown(self):
        self.tmp.cleanup()

    def test_join_operators(self):
        rows = [
            ["a.txt", "text", "", "", "txt", 120, "2026-12-01", "d",
             "work, home", "", "ext4", "a.txt"],
            ["a.txt", "text", "", "", "txt", 120, "2026-12-05", "e",
             "Home", "", "ntfs", "a.txt"],
            ["b.png", "image", "", "", "png", 900, "2026-11-01", "d",
             "", "", "ext4", "b.png"],
        ]
        rel = bridge.related
        self.assertEqual(rel(rows, 0, [["key", "=", "key"]]), [1])
        self.assertEqual(rel(rows, 0, [["tags", "=", "tags"]]), [1])  # multi-key
        self.assertEqual(rel(rows, 2, [["tags", "=", "tags"]]), [])   # empty
        self.assertEqual(rel(rows, 0, [["size", "<", "size"]]), [2])
        self.assertEqual(rel(rows, 0, [["kind", "!=", "kind"]]), [2])
        self.assertEqual(rel(rows, 0, [["name", "x", "name"]]), [1, 2])
        self.assertEqual(rel(rows, 0, [["key", "=", "key"],
                                       ["modified", "<", "modified"]]), [1])
        self.assertEqual(rel(rows, 1, [["key", "=", "key"],
                                       ["modified", "<", "modified"]]), [])
        self.assertEqual(bridge.check_relationship([["key", "=", "key"]]),
                         "ok")
        self.assertNotEqual(bridge.check_relationship([["zz", "=", "key"]]),
                            "ok")
        self.assertNotEqual(bridge.check_relationship([["key", "~", "key"]]),
                            "ok")

    def test_same_file_is_joined_across_formats(self):
        s, e = self.store, "Cloud/Linux-ext4"
        s.paste("copy", [e + "/report:final?.txt"], "Cloud/Android-FAT32")
        s.paste("copy", [e + "/report:final?.txt"], "Cloud/Windows-NTFS")
        got = sorted(r["path"] for r in
                     s.related(e + "/report:final?.txt")["records"])
        self.assertEqual(got, ["Cloud/Android-FAT32/report_final_.txt",
                               "Cloud/Windows-NTFS/report_final_.txt"])
        back = s.related("Cloud/Windows-NTFS/report_final_.txt")["records"]
        self.assertIn(e + "/report:final?.txt", [r["path"] for r in back])

    def test_other_relationships(self):
        s = self.store
        self.assertEqual([r["name"] for r in
                          s.related("Windows/memo.txt", "tags")["records"]],
                         ["notes.md"])
        sib = s.related("Windows/memo.txt", "siblings")["records"]
        self.assertTrue(all(r["folder"] == "Windows" for r in sib))
        custom = s.related("Windows/memo.txt", custom=[
            ["ext", "=", "ext"], ["size", "<", "size"]])["records"]
        self.assertTrue(custom)
        self.assertTrue(all(r["ext"] == "txt" and r["size"] > 37
                            for r in custom))
        with self.assertRaises(StoreError):
            s.related("Windows/memo.txt", custom=[["nope", "=", "ext"]])
        with self.assertRaises(StoreError):
            s.related("Windows/memo.txt", "no-such-relationship")

    def test_filemaker_formats_round_trip(self):
        from files import exchange
        recs = self.store.find("folder:Windows")["records"]
        for fmt in exchange.FORMATS:
            rows = exchange.parse(exchange.to_text(recs, fmt).encode())
            self.assertEqual([r["name"] for r in rows],
                             [r["name"] for r in recs], fmt)
            self.assertEqual(rows[0]["folder"], "Windows", fmt)
        xml = exchange.to_fmpxml(recs)
        self.assertIn('xmlns="http://www.filemaker.com/fmpxmlresult"', xml)
        self.assertIn('NAME="size" TYPE="NUMBER"', xml)
        self.assertIn(f'<RESULTSET FOUND="{len(recs)}">', xml)
        import xml.etree.ElementTree as ET
        ET.fromstring(xml)                                  # well formed

    def test_import_takes_tags_and_memo_only(self):
        from files import exchange
        s = self.store
        data = ("name,folder,tags,memo\r\n"
                "memo.txt,Windows,FileMaker,edited in FileMaker\r\n"
                "ghost.txt,Windows,x,y\r\n").encode()
        res = s.import_fields(exchange.parse(data))
        self.assertEqual((res["rows"], res["updated"],
                          res["unmatched_count"]), (2, 1, 1))
        r = s.record("Windows/memo.txt")
        self.assertEqual((r["tags"], r["memo"]),
                         ("FileMaker", "edited in FileMaker"))
        self.assertFalse(os.path.exists(s.abs("Windows/ghost.txt")))
        with self.assertRaises(StoreError):
            exchange.parse(b'<!DOCTYPE x [<!ENTITY a "b">]><x/>')
        with self.assertRaises(StoreError):
            exchange.parse(b"just,some,cells\r\n1,2,3\r\n")
        res = s.import_fields([{"path": "../../etc/passwd", "tags": "x"}])
        self.assertEqual(res["unmatched_count"], 1)


class TestOsClipboard(unittest.TestCase):
    """Copy / cut & paste with the OS file manager (Explorer, Nautilus)."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = FileStore(os.path.join(self.tmp.name, "drive"))
        self.store.ensure_cloud()
        self.ext = os.path.join(self.tmp.name, "outside")
        os.makedirs(os.path.join(self.ext, "album", "sub"))
        files = [("plain.txt", b"BB"), ("album/sub/x.txt", b"C"),
                 ("move.txt", b"M")]
        if os.name != "nt":             # a name Windows itself refuses
            files.append(("album/aux.txt", b"D"))
        for rel, data in files:
            with open(os.path.join(self.ext, *rel.split("/")), "wb") as f:
                f.write(data)

    def tearDown(self):
        self.tmp.cleanup()

    def out(self, *rel):
        return os.path.join(self.ext, *rel)

    @unittest.skipIf(os.name == "nt", "the X11 forms carry POSIX paths; "
                     "Windows uses CF_HDROP (the round-trip test below)")
    def test_text_forms_of_the_file_managers(self):
        paths = [self.out("plain.txt"), self.out("日本語 の名前.txt")]
        offers = osclip.encode_targets(paths, "cut")
        for target in ("x-special/gnome-copied-files", "UTF8_STRING"):
            self.assertEqual(osclip.decode_target(target, offers[target]),
                             {"mode": "cut", "paths": paths})
        self.assertEqual(
            osclip.decode_target("text/uri-list", offers["text/uri-list"],
                                 offers["application/x-kde-cutselection"]),
            {"mode": "cut", "paths": paths})
        self.assertEqual(osclip.decode_target(
            "text/uri-list", b"# c\r\nfile:///a%20b\r\n")["mode"], "copy")
        self.assertIsNone(osclip.decode_target("UTF8_STRING", b"just text"))
        self.assertIsNone(osclip.decode_target(
            "text/uri-list", b"https://example.com/a\r\n"))
        self.assertEqual(osclip.from_uri("file://otherhost/etc/passwd"), "")

    def test_paste_from_the_os_into_a_cloud_volume(self):
        r = self.store.import_host(
            [self.out("plain.txt"), self.out("album")], "Cloud/Windows-NTFS")
        self.assertEqual(r["pasted"], ["Cloud/Windows-NTFS/plain.txt",
                                       "Cloud/Windows-NTFS/album"])
        self.assertFalse(r["moved"])
        names = [x["name"] for x in self.store.scope_records(
            "folder:Cloud/Windows-NTFS/album")]
        self.assertIn("sub", names)
        self.assertNotIn("aux.txt", names)      # reserved on Windows: revised
        self.assertEqual(r["converted"]["renamed"], 0 if os.name == "nt" else 1)
        self.assertTrue(os.path.exists(self.out("plain.txt")))  # a copy

    def test_cut_in_the_os_moves_the_file(self):
        r = self.store.import_host([self.out("move.txt")], "", move=True)
        self.assertEqual(r["pasted"], ["move.txt"])
        self.assertTrue(r["moved"])
        self.assertFalse(os.path.exists(self.out("move.txt")))
        with open(self.store.abs("move.txt"), "rb") as f:
            self.assertEqual(f.read(), b"M")

    def test_what_cannot_be_pasted_is_reported_not_lost(self):
        self.store.import_host([self.out("plain.txt")], "")
        r = self.store.import_host(
            [self.out("gone.txt"), self.store.abs("plain.txt"),
             self.tmp.name], "", move=True)
        self.assertEqual(r["pasted"], [])
        self.assertEqual(len(r["skipped"]), 3)
        self.assertTrue(os.path.exists(self.store.abs("plain.txt")))
        self.assertTrue(os.path.isdir(self.ext))

    def test_copy_to_the_os_gives_host_paths(self):
        self.store.import_host([self.out("plain.txt")], "Cloud/Linux-ext4")
        paths, staged = self.store.host_paths(
            ["Cloud/Linux-ext4/plain.txt"], os.path.join(self.tmp.name, "st"))
        self.assertEqual(staged, 0)
        self.assertEqual(paths, [self.store.abs("Cloud/Linux-ext4/plain.txt")])
        with self.assertRaises(StoreError):
            self.store.host_paths(["nope.txt"], self.tmp.name)

    def test_names_the_host_cannot_show_are_staged(self):
        FileStore.STRICT_HOST = True
        try:
            v = "Cloud/Linux-ext4"
            self.store.mkdir(v, "box")
            for folder, name in ((v, "report:final?.txt"),
                                 (v + "/box", "a*b.txt")):
                self.store.save_upload(folder, name, io.BytesIO(b"r"), 1)
            stage = os.path.join(self.tmp.name, "stage")
            paths, staged = self.store.host_paths(
                [v + "/report:final?.txt", v + "/box"], stage)
            self.assertEqual(staged, 2)
            self.assertEqual(sorted(os.listdir(stage)),
                             ["box", "report:final?.txt"]
                             if self.store.host_os != "windows"
                             else ["box", "report_final_.txt"])
            inner = os.listdir(os.path.join(stage, "box"))
            self.assertEqual(len(inner), 1)
            self.assertTrue(all(ord(c) < 0xF000 for c in inner[0]))
        finally:
            FileStore.STRICT_HOST = os.name == "nt"

    @unittest.skipUnless(osclip.backend(), "no OS file clipboard here")
    def test_round_trip_through_the_real_clipboard(self):
        paths = [self.out("plain.txt"), self.out("album")]
        try:
            osclip.write(paths, "cut")
        except OSError as e:
            self.skipTest(f"the clipboard is not usable here: {e}")
        got = osclip.read()
        self.assertEqual(got["mode"], "cut")
        self.assertEqual([os.path.normcase(p) for p in got["paths"]],
                         [os.path.normcase(p) for p in paths])
        osclip.write([self.out("move.txt")], "copy")    # replaces the first
        self.assertEqual(osclip.read()["mode"], "copy")
        self.assertEqual(len(osclip.read()["paths"]), 1)


class TestOsClipboardApi(unittest.TestCase):
    """The server routes, with the OS clipboard replaced by a stand-in."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.srv = make_server(os.path.join(self.tmp.name, "drive"), port=0,
                               quiet=True)
        self.srv.store.ensure_cloud()
        self.base = f"http://127.0.0.1:{self.srv.server_address[1]}"
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.clip = None
        self.saved = (osclip.backend, osclip.read, osclip.write)
        osclip.backend = lambda: "x11"
        osclip.read = lambda: self.clip
        osclip.write = lambda paths, mode="copy": setattr(
            self, "clip", {"mode": mode, "paths": list(paths)})
        self.file = os.path.join(self.tmp.name, "from os.txt")
        with open(self.file, "wb") as f:
            f.write(b"os")

    def tearDown(self):
        osclip.backend, osclip.read, osclip.write = self.saved
        self.srv.shutdown()
        self.srv.server_close()
        self.tmp.cleanup()

    def call(self, path, body=None):
        req = urllib.request.Request(
            self.base + path,
            data=None if body is None else json.dumps(body).encode(),
            headers={"X-Bada-Files": "1"})
        with urllib.request.urlopen(req) as r:
            return json.loads(r.read())

    def test_paste_copy_and_own_files(self):
        self.assertEqual(self.call("/api/meta")["osclip"], "x11")
        self.assertEqual(self.call("/api/osclip"), {"files": 0})
        self.clip = {"mode": "copy", "paths": [self.file]}
        peek = self.call("/api/osclip")
        self.assertEqual((peek["files"], peek["own"], peek["names"]),
                         (1, False, ["from os.txt"]))
        r = self.call("/api/osclip/paste", {"dest": "Cloud/Android-FAT32"})
        self.assertEqual(r["pasted"], ["Cloud/Android-FAT32/from os.txt"])
        self.assertEqual(r["fs"], "fat32")
        # Bada Files -> the OS: real host paths; then it knows them as its own
        r = self.call("/api/osclip/copy",
                      {"mode": "cut",
                       "paths": ["Cloud/Android-FAT32/from os.txt"]})
        self.assertEqual((r["count"], r["mode"], r["staged"]), (1, "cut", 0))
        self.assertEqual(self.clip["paths"], [self.srv.store.abs(
            "Cloud/Android-FAT32/from os.txt")])
        self.assertTrue(self.call("/api/osclip/paste", {"dest": ""})["own"])

    def test_only_this_computer_may_use_the_clipboard(self):
        from files import server
        orig = server.Handler._local
        server.Handler._local = lambda h: False
        try:
            self.assertEqual(self.call("/api/meta")["osclip"], "")
            self.clip = {"mode": "cut", "paths": [self.file]}
            with self.assertRaises(urllib.error.HTTPError) as e:
                self.call("/api/osclip/paste", {"dest": ""})
            self.assertEqual(e.exception.code, 400)
            self.assertTrue(os.path.exists(self.file))
        finally:
            server.Handler._local = orig


class TestServer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.srv = make_server(cls.tmp.name, port=0, quiet=True)
        demo.seed(cls.srv.store)
        cls.base = f"http://127.0.0.1:{cls.srv.server_address[1]}"
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()
        cls.srv.server_close()
        cls.tmp.cleanup()

    def get(self, path, ua="Mozilla/5.0 (X11; Linux x86_64)"):
        req = urllib.request.Request(self.base + path,
                                     headers={"User-Agent": ua})
        with urllib.request.urlopen(req) as r:
            return r.headers, r.read()

    def post(self, path, body, header=True):
        req = urllib.request.Request(
            self.base + path, data=json.dumps(body).encode(),
            headers={"X-Bada-Files": "1"} if header else {})
        with urllib.request.urlopen(req) as r:
            return json.loads(r.read())

    def test_page_and_records(self):
        self.assertIn(b"Bada Files", self.get("/")[1])
        recs = json.loads(self.get("/api/records?scope=folder:Windows")[1])
        self.assertIn("memo.txt", [r["name"] for r in recs["records"]])

    def test_download_is_revised_for_the_client_os(self):
        win = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        h, body = self.get("/api/download?path=macOS/notes.md", win)
        self.assertIn(b"\r\n", body)
        h, body = self.get("/api/download?path=macOS/deploy.command", win)
        self.assertIn("deploy.bat", h["Content-Disposition"])
        self.assertTrue(body.startswith(b"@echo off"))
        h, body = self.get("/api/download?path=macOS/notes.md&os=asis", win)
        self.assertNotIn(b"\r\n", body)

    def test_share_link_and_folder_zip(self):
        tok = self.post("/api/share", {"path": "macOS"})["token"]
        h, body = self.get("/s/" + tok, "Mozilla/5.0 (Windows NT 10.0)")
        names = zipfile.ZipFile(io.BytesIO(body)).namelist()
        self.assertIn("macOS/Docs.url", names)
        self.assertNotIn("macOS/.DS_Store", names)

    def test_posts_need_the_header_and_paths_are_sandboxed(self):
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.post("/api/mkdir", {"path": "", "name": "x"}, header=False)
        self.assertEqual(e.exception.code, 403)
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.get("/api/raw?path=../../etc/passwd")
        self.assertEqual(e.exception.code, 400)

    def test_related_export_import(self):
        rel = json.loads(self.get(
            "/api/related?path=Windows/memo.txt&rel=tags")[1])
        self.assertEqual([r["name"] for r in rel["records"]], ["notes.md"])
        h, body = self.get("/api/export?format=fmpxml&scope=folder:Windows")
        self.assertIn("bada-files.xml", h["Content-Disposition"])
        self.assertIn(b"<FMPXMLRESULT", body)
        req = urllib.request.Request(
            self.base + "/api/import",
            data=b"path,tags\r\nWindows/setup.exe,installer\r\n",
            headers={"X-Bada-Files": "1"})
        with urllib.request.urlopen(req) as r:
            self.assertEqual(json.loads(r.read())["updated"], 1)

    def test_pin(self):
        srv = make_server(self.tmp.name, port=0, pin="2468", quiet=True)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            base = f"http://127.0.0.1:{srv.server_address[1]}"
            with self.assertRaises(urllib.error.HTTPError) as e:
                urllib.request.urlopen(base + "/api/meta")
            self.assertEqual(e.exception.code, 401)
        finally:
            srv.shutdown()
            srv.server_close()


class TestLauncherAndPackaging(unittest.TestCase):
    def test_launcher_starts_once(self):
        from files import launcher
        with tempfile.TemporaryDirectory() as tmp:
            srv = launcher.start(os.path.join(tmp, "drive"), 0)
            try:
                port = srv.server_address[1]
                self.assertTrue(launcher.running(port))
                self.assertTrue(os.path.isdir(
                    os.path.join(tmp, "drive", "Cloud", "Linux-ext4")))
            finally:
                srv.shutdown()
                srv.server_close()
            self.assertFalse(launcher.running(port))

    def test_icon(self):
        sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..",
                                        "files", "packaging"))
        import icon
        self.assertTrue(icon.png(32).startswith(b"\x89PNG\r\n\x1a\n"))
        ico = icon.ico()
        self.assertEqual(ico[:6], b"\0\0\x01\0\x04\0")
        self.assertEqual(icon.rgba(16)[0][0], (0, 0, 0, 0))    # clear corner
        self.assertEqual(icon.rgba(16)[10][8][3], 255)         # solid folder


if __name__ == "__main__":
    unittest.main()
