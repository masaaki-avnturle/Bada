"""The Bada Files icon, drawn in code (no binary files in the repository).

    python3 icon.py OUT.png [SIZE]     python3 icon.py OUT.ico
"""

from __future__ import annotations

import struct
import sys
import zlib


def _rrect(x, y, x0, y0, x1, y1, r):
    if not (x0 <= x <= x1 and y0 <= y <= y1):
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def _pixel(x, y):
    """Colour (r, g, b, a) of the unit-square point (x, y)."""
    if _rrect(x, y, 0.08, 0.30, 0.92, 0.84, 0.07):          # folder front
        t = (y - 0.30) / 0.54
        if 0.50 < y < 0.56 and 0.30 < x < 0.70:              # label slot
            return (255, 255, 255, 255)
        return (int(64 - 30 * t), int(156 - 46 * t), int(255 - 25 * t), 255)
    if _rrect(x, y, 0.08, 0.16, 0.46, 0.40, 0.06) or \
            _rrect(x, y, 0.08, 0.24, 0.92, 0.50, 0.06):      # tab + back
        return (22, 96, 200, 255)
    return (0, 0, 0, 0)


def rgba(size: int, ss: int = 3) -> list:
    """Rows of (r, g, b, a) tuples, supersampled."""
    rows = []
    n = ss * ss
    for py in range(size):
        row = []
        for px in range(size):
            acc = [0, 0, 0, 0]
            for sy in range(ss):
                for sx in range(ss):
                    r, g, b, a = _pixel((px + (sx + .5) / ss) / size,
                                        (py + (sy + .5) / ss) / size)
                    acc[0] += r * a
                    acc[1] += g * a
                    acc[2] += b * a
                    acc[3] += a
            a = acc[3]
            row.append((acc[0] // a, acc[1] // a, acc[2] // a, a // n)
                       if a else (0, 0, 0, 0))
        rows.append(row)
    return rows


def png(size: int = 256) -> bytes:
    raw = b"".join(b"\0" + bytes(c for p in row for c in p)
                   for row in rgba(size))

    def chunk(kind, data):
        body = kind + data
        return struct.pack(">I", len(data)) + body + \
            struct.pack(">I", zlib.crc32(body))

    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def _bmp_entry(size: int) -> bytes:
    rows = rgba(size)
    head = struct.pack("<IiiHHIIiiII", 40, size, size * 2, 1, 32, 0, 0,
                       0, 0, 0, 0)
    xor = b"".join(bytes((b, g, r, a)) for row in reversed(rows)
                   for r, g, b, a in row)
    stride = ((size + 31) // 32) * 4
    return head + xor + b"\0" * (stride * size)


def ico() -> bytes:
    images = [(s, _bmp_entry(s)) for s in (16, 32, 48)] + [(256, png(256))]
    out = struct.pack("<HHH", 0, 1, len(images))
    offset = 6 + 16 * len(images)
    for s, data in images:
        out += struct.pack("<BBBBHHII", s % 256, s % 256, 0, 0, 1, 32,
                           len(data), offset)
        offset += len(data)
    return out + b"".join(d for _, d in images)


if __name__ == "__main__":
    dst = sys.argv[1]
    with open(dst, "wb") as f:
        f.write(ico() if dst.endswith(".ico")
                else png(int(sys.argv[2]) if len(sys.argv) > 2 else 256))
    print("wrote", dst)
