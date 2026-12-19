"""The operating system's file clipboard — what Explorer and Nautilus use.

Copy or cut files in the OS file manager and paste them into Bada Files, or
the other way round.  Two backends, both from the standard library (ctypes):

* Windows — ``CF_HDROP`` with ``Preferred DropEffect`` (Explorer).
* X11 — the CLIPBOARD selection with the targets file managers ask for:
  ``x-special/gnome-copied-files`` (Nautilus, Nemo, Caja, Thunar),
  ``text/uri-list`` (GTK 4 Nautilus, Dolphin, others) and the text form of
  Nautilus 3.30–42.  It works on any X display: a local X server, XWayland,
  or a PC X server such as ASTEC-X showing a remote Nautilus.

    read()                 -> {"mode": "copy" | "cut", "paths": [...]} | None
    write(paths, mode)     put host paths on the clipboard
    backend()              "windows", "x11" or "" (no file clipboard here)

An X selection lives only as long as its owner, so ``write`` on X11 starts
this file as a small helper process (``osclip.py --own``) that answers paste
requests until another program takes the clipboard.
"""

import ctypes
import json
import os
import subprocess
import sys
import urllib.parse

MODES = ("copy", "cut")


def backend() -> str:
    if os.name == "nt":
        return "windows"
    if sys.platform.startswith(("linux", "freebsd")) \
            and os.environ.get("DISPLAY") and _x11_lib() is not None:
        return "x11"
    return ""


def read():
    """The files on the OS clipboard, or None when it holds no files."""
    b = backend()
    try:
        got = _win_read() if b == "windows" else \
            _x11_read() if b == "x11" else None
    except OSError:
        return None
    if not got or not got["paths"]:
        return None
    return got


def write(paths: list, mode: str = "copy") -> None:
    """Put host paths on the OS clipboard, to copy or to cut (move)."""
    if mode not in MODES:
        raise ValueError("unknown clipboard mode")
    paths = [os.path.abspath(p) for p in paths]
    b = backend()
    if b == "windows":
        _win_write(paths, mode)
    elif b == "x11":
        _x11_write(paths, mode)
    else:
        raise OSError("this system has no file clipboard Bada Files can use")


# -- the text forms file managers exchange -----------------------------------
def to_uri(path: str) -> str:
    return "file://" + urllib.parse.quote(os.path.abspath(path))


def from_uri(uri: str) -> str:
    u = urllib.parse.urlsplit(uri.strip())
    if u.scheme != "file" or u.netloc not in ("", "localhost"):
        return ""
    return urllib.parse.unquote(u.path)


def encode_targets(paths: list, mode: str) -> dict:
    """Every clipboard target offered for a list of files: name -> bytes."""
    uris = [to_uri(p) for p in paths]
    gnome = "\n".join([mode] + uris)
    return {
        "x-special/gnome-copied-files": gnome.encode(),
        "text/uri-list": ("\r\n".join(uris) + "\r\n").encode(),
        "application/x-kde-cutselection": b"1" if mode == "cut" else b"0",
        "UTF8_STRING": ("x-special/nautilus-clipboard\n" + gnome
                        + "\n").encode(),
        "text/plain;charset=utf-8": ("x-special/nautilus-clipboard\n" + gnome
                                     + "\n").encode(),
    }


def decode_target(target: str, data: bytes, cut_flag: bytes = b""):
    """Parse one clipboard target into ``{"mode", "paths"}`` or None."""
    text = data.decode("utf-8", "replace").replace("\r", "")
    lines = [x for x in text.split("\n") if x.strip()]
    mode = "copy"
    if target in ("UTF8_STRING", "text/plain;charset=utf-8", "STRING",
                  "text/plain"):
        if not lines or lines[0] != "x-special/nautilus-clipboard":
            return None
        lines = lines[1:]
    if target != "text/uri-list" and lines and lines[0] in MODES:
        mode, lines = lines[0], lines[1:]
    elif target == "text/uri-list":
        lines = [x for x in lines if not x.startswith("#")]
        if cut_flag.strip() == b"1":
            mode = "cut"
    paths = [p for p in (from_uri(x) for x in lines) if p]
    return {"mode": mode, "paths": paths} if paths else None


# -- Windows -----------------------------------------------------------------
CF_HDROP = 15
GMEM_MOVEABLE = 0x0002
DROPEFFECT_COPY, DROPEFFECT_MOVE = 1, 2


def _win_api():
    from ctypes import wintypes as w
    u, k, s = ctypes.windll.user32, ctypes.windll.kernel32, ctypes.windll.shell32
    u.OpenClipboard.argtypes, u.OpenClipboard.restype = [w.HWND], w.BOOL
    u.GetClipboardData.argtypes, u.GetClipboardData.restype = [w.UINT], w.HANDLE
    u.SetClipboardData.argtypes = [w.UINT, w.HANDLE]
    u.SetClipboardData.restype = w.HANDLE
    u.RegisterClipboardFormatW.argtypes = [w.LPCWSTR]
    u.RegisterClipboardFormatW.restype = w.UINT
    k.GlobalAlloc.argtypes, k.GlobalAlloc.restype = [w.UINT, ctypes.c_size_t], w.HGLOBAL
    k.GlobalLock.argtypes, k.GlobalLock.restype = [w.HGLOBAL], ctypes.c_void_p
    k.GlobalUnlock.argtypes = [w.HGLOBAL]
    k.GlobalFree.argtypes = [w.HGLOBAL]
    s.DragQueryFileW.argtypes = [w.HANDLE, w.UINT, w.LPWSTR, w.UINT]
    s.DragQueryFileW.restype = w.UINT
    return u, k, s


def _win_open(u):
    import time
    for _ in range(20):                 # another program may hold it briefly
        if u.OpenClipboard(None):
            return
        time.sleep(0.05)
    raise OSError("the clipboard is in use by another program")


def _win_read():
    u, k, s = _win_api()
    _win_open(u)
    try:
        h = u.GetClipboardData(CF_HDROP)
        if not h:
            return None
        paths = []
        for i in range(s.DragQueryFileW(h, 0xFFFFFFFF, None, 0)):
            n = s.DragQueryFileW(h, i, None, 0)
            buf = ctypes.create_unicode_buffer(n + 1)
            s.DragQueryFileW(h, i, buf, n + 1)
            paths.append(buf.value)
        mode = "copy"
        e = u.GetClipboardData(u.RegisterClipboardFormatW("Preferred DropEffect"))
        if e:
            p = k.GlobalLock(e)
            if p:
                if ctypes.c_uint32.from_address(p).value & DROPEFFECT_MOVE:
                    mode = "cut"
                k.GlobalUnlock(e)
        return {"mode": mode, "paths": paths}
    finally:
        u.CloseClipboard()


def _win_global(k, data: bytes):
    h = k.GlobalAlloc(GMEM_MOVEABLE, len(data))
    if not h:
        raise OSError("out of memory for the clipboard")
    p = k.GlobalLock(h)
    ctypes.memmove(p, data, len(data))
    k.GlobalUnlock(h)
    return h


def _win_write(paths: list, mode: str):
    import struct
    u, k, _ = _win_api()
    names = ("\0".join(paths) + "\0\0").encode("utf-16-le")
    drop = struct.pack("<IiiII", 20, 0, 0, 0, 1) + names    # DROPFILES, wide
    effect = struct.pack("<I", DROPEFFECT_MOVE if mode == "cut"
                         else DROPEFFECT_COPY)
    _win_open(u)
    try:
        u.EmptyClipboard()
        for fmt, data in ((CF_HDROP, drop),
                          (u.RegisterClipboardFormatW("Preferred DropEffect"),
                           effect)):
            h = _win_global(k, data)
            if not u.SetClipboardData(fmt, h):
                k.GlobalFree(h)
                raise OSError("the clipboard refused the files")
    finally:
        u.CloseClipboard()


# -- X11 ---------------------------------------------------------------------
_X = None


def _x11_lib():
    global _X
    if _X is None:
        try:
            x = ctypes.CDLL("libX11.so.6")
        except OSError:
            _X = False
            return None
        vp, ul, ci = ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int
        x.XOpenDisplay.argtypes, x.XOpenDisplay.restype = [ctypes.c_char_p], vp
        x.XDefaultRootWindow.argtypes, x.XDefaultRootWindow.restype = [vp], ul
        x.XCreateSimpleWindow.argtypes = [vp, ul, ci, ci, ctypes.c_uint,
                                          ctypes.c_uint, ctypes.c_uint, ul, ul]
        x.XCreateSimpleWindow.restype = ul
        x.XInternAtom.argtypes, x.XInternAtom.restype = [vp, ctypes.c_char_p, ci], ul
        x.XSetSelectionOwner.argtypes = [vp, ul, ul, ul]
        x.XGetSelectionOwner.argtypes, x.XGetSelectionOwner.restype = [vp, ul], ul
        x.XConvertSelection.argtypes = [vp, ul, ul, ul, ul, ul]
        x.XNextEvent.argtypes = [vp, vp]
        x.XPending.argtypes = [vp]
        x.XFlush.argtypes = [vp]
        x.XCloseDisplay.argtypes = [vp]
        x.XConnectionNumber.argtypes = [vp]
        x.XFree.argtypes = [vp]
        x.XDeleteProperty.argtypes = [vp, ul, ul]
        x.XChangeProperty.argtypes = [vp, ul, ul, ul, ci, ci, ctypes.c_char_p, ci]
        x.XSendEvent.argtypes = [vp, ul, ci, ctypes.c_long, vp]
        x.XGetWindowProperty.argtypes = [
            vp, ul, ul, ctypes.c_long, ctypes.c_long, ci, ul,
            ctypes.POINTER(ul), ctypes.POINTER(ci), ctypes.POINTER(ul),
            ctypes.POINTER(ul), ctypes.POINTER(vp)]
        _X = x
    return _X or None


class _SelRequest(ctypes.Structure):        # XSelectionRequestEvent
    _fields_ = [("type", ctypes.c_int), ("serial", ctypes.c_ulong),
                ("send_event", ctypes.c_int), ("display", ctypes.c_void_p),
                ("owner", ctypes.c_ulong), ("requestor", ctypes.c_ulong),
                ("selection", ctypes.c_ulong), ("target", ctypes.c_ulong),
                ("property", ctypes.c_ulong), ("time", ctypes.c_ulong)]


class _SelNotify(ctypes.Structure):         # XSelectionEvent
    _fields_ = [("type", ctypes.c_int), ("serial", ctypes.c_ulong),
                ("send_event", ctypes.c_int), ("display", ctypes.c_void_p),
                ("requestor", ctypes.c_ulong), ("selection", ctypes.c_ulong),
                ("target", ctypes.c_ulong), ("property", ctypes.c_ulong),
                ("time", ctypes.c_ulong)]


class _Event(ctypes.Union):
    _fields_ = [("type", ctypes.c_int), ("request", _SelRequest),
                ("notify", _SelNotify), ("pad", ctypes.c_long * 24)]


SELECTION_CLEAR, SELECTION_REQUEST, SELECTION_NOTIFY = 29, 30, 31
READ_TARGETS = ("x-special/gnome-copied-files", "text/uri-list",
                "UTF8_STRING")


def _x11_session():
    x = _x11_lib()
    d = x.XOpenDisplay(None)
    if not d:
        raise OSError("cannot open the X display")
    win = x.XCreateSimpleWindow(d, x.XDefaultRootWindow(d), 0, 0, 1, 1, 0, 0, 0)
    return x, d, win


def _x11_wait(x, d, seconds: float) -> bool:
    import select
    if x.XPending(d):
        return True
    x.XFlush(d)
    r, _, _ = select.select([x.XConnectionNumber(d)], [], [], seconds)
    return bool(r) or bool(x.XPending(d))


def _x11_fetch(x, d, win, clip, target: bytes, limit: int = 4 << 20):
    """Ask the clipboard owner for one target; None when it has none."""
    import time
    prop = x.XInternAtom(d, b"BADA_FILES_CLIP", 0)
    x.XDeleteProperty(d, win, prop)
    x.XConvertSelection(d, clip, x.XInternAtom(d, target, 0), prop, win, 0)
    ev, end = _Event(), time.monotonic() + 2.0
    while time.monotonic() < end:
        if not _x11_wait(x, d, max(0.01, end - time.monotonic())):
            continue
        x.XNextEvent(d, ctypes.byref(ev))
        if ev.type != SELECTION_NOTIFY:
            continue
        if not ev.notify.property:
            return None
        typ, fmt = ctypes.c_ulong(), ctypes.c_int()
        n, left, data = ctypes.c_ulong(), ctypes.c_ulong(), ctypes.c_void_p()
        x.XGetWindowProperty(d, win, prop, 0, limit // 4, 1, 0,
                             ctypes.byref(typ), ctypes.byref(fmt),
                             ctypes.byref(n), ctypes.byref(left),
                             ctypes.byref(data))
        if not data.value or fmt.value != 8:
            if data.value:
                x.XFree(data)
            return None
        out = ctypes.string_at(data.value, n.value)
        x.XFree(data)
        return out
    return None


def _x11_read():
    x, d, win = _x11_session()
    try:
        clip = x.XInternAtom(d, b"CLIPBOARD", 0)
        if not x.XGetSelectionOwner(d, clip):
            return None
        for t in READ_TARGETS:
            data = _x11_fetch(x, d, win, clip, t.encode())
            if not data:
                continue
            flag = b""
            if t == "text/uri-list":
                flag = _x11_fetch(x, d, win, clip,
                                  b"application/x-kde-cutselection") or b""
            got = decode_target(t, data, flag)
            if got:
                return got
        return None
    finally:
        x.XCloseDisplay(d)


def _x11_write(paths: list, mode: str):
    """Hand the selection to a helper process that outlives this call."""
    p = subprocess.Popen(
        [sys.executable, os.path.abspath(__file__), "--own"],
        stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL, start_new_session=True)
    p.stdin.write(json.dumps({"paths": paths, "mode": mode}).encode())
    p.stdin.close()
    if p.stdout.readline().strip() != b"owned":
        p.stdout.close()
        p.wait()
        raise OSError("could not take the X clipboard")
    p.stdout.close()
    import threading
    threading.Thread(target=p.wait, daemon=True).start()    # reap it later


def _x11_own(paths: list, mode: str) -> int:
    """Own CLIPBOARD and answer requests until another program takes it."""
    x, d, win = _x11_session()
    clip = x.XInternAtom(d, b"CLIPBOARD", 0)
    atom = lambda name: x.XInternAtom(d, name.encode(), 0)
    offers = {atom(k): v for k, v in encode_targets(paths, mode).items()}
    targets, a_atom = atom("TARGETS"), atom("ATOM")
    x.XSetSelectionOwner(d, clip, win, 0)
    x.XFlush(d)
    if x.XGetSelectionOwner(d, clip) != win:
        return 1
    sys.stdout.write("owned\n")
    sys.stdout.flush()
    os.close(1)
    ev = _Event()
    while True:
        x.XNextEvent(d, ctypes.byref(ev))
        if ev.type == SELECTION_CLEAR:
            return 0
        if ev.type != SELECTION_REQUEST:
            continue
        r = ev.request
        prop = r.property or r.target
        if r.target == targets:
            arr = (ctypes.c_ulong * (len(offers) + 1))(targets, *offers)
            x.XChangeProperty(d, r.requestor, prop, a_atom, 32, 0,
                              ctypes.cast(arr, ctypes.c_char_p), len(arr))
        elif r.target in offers:
            data = offers[r.target]
            x.XChangeProperty(d, r.requestor, prop, r.target, 8, 0,
                              data, len(data))
        else:
            prop = 0
        out = _Event()
        out.notify.type = SELECTION_NOTIFY
        out.notify.requestor, out.notify.selection = r.requestor, r.selection
        out.notify.target, out.notify.property = r.target, prop
        out.notify.time = r.time
        x.XSendEvent(d, r.requestor, 0, 0, ctypes.byref(out))
        x.XFlush(d)


if __name__ == "__main__":
    if sys.argv[1:] == ["--own"]:
        job = json.loads(sys.stdin.buffer.read().decode())
        raise SystemExit(_x11_own(job["paths"], job["mode"]))
    print(json.dumps({"backend": backend(), "clipboard": read()},
                     ensure_ascii=False))
