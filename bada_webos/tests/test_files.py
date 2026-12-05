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

from files import bridge, demo                        # noqa: E402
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
        self.assertEqual(r["found"], ["memo.txt"])
        self.assertGreaterEqual(r["identified"], r["files"] - 1)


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


if __name__ == "__main__":
    unittest.main()
