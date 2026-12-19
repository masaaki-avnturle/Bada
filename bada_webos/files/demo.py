"""Sample files as each operating system would write them (demo drive)."""

from __future__ import annotations

import os
import struct
import zlib


def _png(rgb=(64, 132, 246), size=24) -> bytes:
    def chunk(tag, body):
        return (struct.pack(">I", len(body)) + tag + body
                + struct.pack(">I", zlib.crc32(tag + body) & 0xffffffff))
    row = b"\0" + bytes(rgb) * size
    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(row * size))
            + chunk(b"IEND", b""))


WEBLOC = (b'<?xml version="1.0" encoding="UTF-8"?>\n'
          b'<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" '
          b'"http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n'
          b'<plist version="1.0">\n<dict>\n\t<key>URL</key>\n'
          b'\t<string>https://example.org/docs?a=1&amp;b=2</string>\n'
          b'</dict>\n</plist>\n')

SAMPLES = {
    "Windows/memo.txt": "Windows のメモ\r\n2行目\r\n3行目\r\n".encode("utf-8"),
    "Windows/build.bat": (b"@echo off\r\nREM build the project\r\n"
                          b"set OUT=%TEMP%\\out\r\nmd %OUT%\r\n"
                          b"copy %1 %OUT%\r\ndir %OUT%\r\necho done\r\n"),
    "Windows/Example.url": (b"[InternetShortcut]\r\n"
                            b"URL=https://example.com/\r\n"),
    "Windows/setup.exe": b"MZ\x90\0\x03\0\0\0\x04\0\0\0\xff\xff\0\0" + b"\0" * 48,
    "Windows/REPORT.DOCX": b"PK\x03\x04\x14\0\x06\0" + b"\0" * 40,
    "Windows/Thumbs.db": b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"\0" * 40,
    "Windows/desktop.ini": b"[.ShellClassInfo]\r\nIconResource=folder.ico\r\n",
    "macOS/notes.md": "# macOS のノート\n\n- LF 改行\n- UTF-8\n".encode("utf-8"),
    "macOS/Docs.webloc": WEBLOC,
    "macOS/deploy.command": (b"#!/bin/sh\n# deploy the site\n"
                             b"export DEST=$HOME/site\nmkdir $DEST\n"
                             b"cp $1 ${DEST}\nls $DEST\necho done\n"),
    "macOS/.DS_Store": b"\0\0\0\x01Bud1" + b"\0" * 56,
    "macOS/._notes.md": b"\0\x05\x16\x07\0\x02\0\0Mac OS X        " + b"\0" * 30,
    "macOS/screen:shot 12:30.png": _png((250, 120, 60)),
    "macOS/tool": b"\xcf\xfa\xed\xfe\x0c\0\0\x01" + b"\0" * 40,
    "Linux/README": b"A file with no extension.\nIdentified as text.\n",
    "Linux/backup.sh": (b"#!/bin/sh\n# nightly backup\n"
                        b"cp -r $HOME/work /mnt/backup\necho ok $USER\n"),
    "Linux/Bada.desktop": (b"[Desktop Entry]\nEncoding=UTF-8\nType=Link\n"
                           b"Name=Bada\nURL=https://example.net/bada\n"
                           b"Icon=text-html\n"),
    "Linux/what?*.txt": b"a name Windows cannot store\n",
    "Linux/app.bin": b"\x7fELF\x02\x01\x01\0" + b"\0" * 56,
    "Linux/archive.tar.gz": b"\x1f\x8b\x08\0" + b"\0" * 30,
    "iPhone/IMG_0042.HEIC": b"\0\0\0\x18ftypheic\0\0\0\0mif1heic" + b"\0" * 20,
    "iPhone/voice.m4a": b"\0\0\0\x1cftypM4A \0\0\0\0M4A mp42isom" + b"\0" * 20,
    "Android/DCIM/photo.jpg": _png((80, 190, 120)),   # PNG named .jpg
    "Android/DCIM/.nomedia": b"",
    "Android/app-release.apk": b"PK\x03\x04\x14\0\x08\0" + b"\0" * 40,
    "Classic Mac/Read Me": b"Classic Mac OS text\rCR line endings\r",
    "BadaOS/hello.bada": b'def main() {\n  print "hello from Bada"\n}\nmain()\n',
    "paper.pdf": b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n",
    "mystery": bytes(range(256)),
    "utf16-note.txt": "UTF-16 のメモ\r\nBOM 付き\r\n".encode("utf-16"),
}

USER_FIELDS = {
    "Windows/memo.txt": ("仕事", "CRLF 改行のサンプル"),
    "macOS/notes.md": ("仕事, メモ", ""),
    "paper.pdf": ("論文", "要確認"),
}


def seed(store) -> int:
    """Fill an empty drive with the samples; returns the number written."""
    n = 0
    for rel, data in SAMPLES.items():
        parts = rel.split("/")
        # the host may be unable to store another OS's name: revise, don't fail
        from . import bridge
        parts = [bridge.revise_name(p, store.host_os) for p in parts]
        path = os.path.join(store.root, *parts)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(data)
        n += 1
    for rel, (tags, memo) in USER_FIELDS.items():
        store.set_fields(rel, tags, memo)
    return n


def seed_cloud(store) -> int:
    """Fill the cloud folder's volumes with files typical of each format."""
    import unicodedata
    from .store import CLOUD
    vols = {v.rsplit("/", 1)[-1]: v for v in store.ensure_cloud()}
    if any(os.listdir(store.abs(v)) for v in vols.values()):
        return 0
    n = 0

    def put(vol, name, data=b"", mode=None, hidden=False, age=0):
        nonlocal n
        v = store.save_upload(vols[vol], name, __import__("io").BytesIO(data),
                              len(data))
        if mode is not None:
            store.set_attr(v, "mode", oct(mode)[2:])
        if hidden:
            store.set_attr(v, "hidden", True)
        # distinct, sub-second timestamps so each format's rounding shows
        t = 1_780_000_000_123_456_789 + age * 86_400_000_000_000 + n * 1_000_000_001
        os.utime(store.abs(v), ns=(t, t))
        n += 1
        return v

    put("Linux-ext4", "build.sh", b"#!/bin/sh\nmake all\n", 0o755)
    put("Linux-ext4", "id_rsa", b"-----BEGIN KEY-----\n", 0o600)
    put("Linux-ext4", ".profile", b"export EDITOR=vim\n", 0o644)
    put("Linux-ext4", "report:final?.txt", b"a name only ext4 allows\n", 0o644)
    put("Linux-ext4", "Makefile", b"all:\n\tcc main.c\n", 0o644)
    put("Linux-ext4", "makefile", b"# differs from Makefile only by case\n", 0o644)
    put("Linux-ext4", "カフェのメモ.txt", "NFC の名前\n".encode(), 0o664)
    store.make_link(vols["Linux-ext4"], "latest", "report:final?.txt")
    put("Windows-NTFS", "Readme.txt", b"read-only on Windows\r\n", 0o444)
    put("Windows-NTFS", "pagefile.dat", bytes(64), 0o644, hidden=True)
    put("Windows-NTFS", "Setup.exe", b"MZ\x90\0" + bytes(60), 0o755)
    put("MacOSX-HFS+", unicodedata.normalize("NFD", "ガイドブック.txt"),
        "HFS+ は名前を NFD で保管\n".encode(), 0o644)
    put("MacOSX-HFS+", "Run.command", b"#!/bin/sh\necho hi\n", 0o755)
    put("Apple-APFS", "Keynote 発表.key", b"PK\x03\x04" + bytes(26), 0o644)
    put("Apple-APFS", "Photo.HEIC",
        bytes(4) + b"ftypheic" + bytes(20), 0o644)
    put("Apple-APFS", "deploy.command", b"#!/bin/zsh\necho deploy\n", 0o755)
    put("Apple-APFS", ".DS_Store", b"\0\0\0\1Bud1" + bytes(24), 0o644)
    put("Android-FAT32", "IMG_0001.JPG", _png((90, 160, 230)), 0o644)
    put("Android-FAT32", "notes.txt", b"from the SD card\r\n", 0o644)
    store.mkdir(vols["Android-FAT32"], "DCIM")
    return n
