"""Exchange of records with FileMaker Pro.

Bada Files cannot read or write ``.fmp12`` databases (a closed format), so
records travel through the text formats FileMaker itself imports and exports:

  fmpxml   FMPXMLRESULT XML   (File > Import Records > XML Data Source)
  mer      Merge: comma-separated with a header row of field names
  tab      tab-separated text, no header row
  csv      comma-separated with a header row
"""

from __future__ import annotations

import csv
import io
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape, quoteattr

from .store import StoreError

COLUMNS = ["path", "name", "folder", "kind", "type", "os", "ext", "size",
           "modified", "tags", "memo", "fs", "attributes"]
NUMERIC = {"size"}
FORMATS = {
    "fmpxml": ("xml", "application/xml; charset=utf-8"),
    "mer": ("mer", "text/plain; charset=utf-8"),
    "tab": ("tab", "text/tab-separated-values; charset=utf-8"),
    "csv": ("csv", "text/csv; charset=utf-8"),
}
NS = "http://www.filemaker.com/fmpxmlresult"


def row_of(rec: dict) -> list:
    return [rec["path"], rec["name"], rec["folder"], rec["kind"], rec["type"],
            rec["os_text"], rec["ext"], rec["size"], rec["modified"],
            rec["tags"], rec["memo"], rec.get("fs") or "",
            (rec.get("fsv") or {}).get("perm", "")]


def _clean(v) -> str:
    """XML 1.0 cannot carry control characters."""
    return "".join(c for c in str(v) if c in "\t\n\r" or ord(c) >= 32)


def to_fmpxml(recs: list) -> str:
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           f'<FMPXMLRESULT xmlns="{NS}">',
           "<ERRORCODE>0</ERRORCODE>",
           '<PRODUCT BUILD="" NAME="Bada Files" VERSION="1.0"/>',
           '<DATABASE DATEFORMAT="yyyy-MM-dd" LAYOUT="" NAME="BadaFiles" '
           f'RECORDS="{len(recs)}" TIMEFORMAT="HH:mm:ss"/>',
           "<METADATA>"]
    for c in COLUMNS:
        kind = "NUMBER" if c in NUMERIC else "TEXT"
        out.append(f'<FIELD EMPTYOK="YES" MAXREPEAT="1" NAME={quoteattr(c)} '
                   f'TYPE="{kind}"/>')
    out.append("</METADATA>")
    out.append(f'<RESULTSET FOUND="{len(recs)}">')
    for i, rec in enumerate(recs, 1):
        cols = "".join(f"<COL><DATA>{escape(_clean(v))}</DATA></COL>"
                       for v in row_of(rec))
        out.append(f'<ROW MODID="0" RECORDID="{i}">{cols}</ROW>')
    out.append("</RESULTSET>")
    out.append("</FMPXMLRESULT>")
    return "\n".join(out) + "\n"


def to_text(recs: list, fmt: str) -> str:
    if fmt == "fmpxml":
        return to_fmpxml(recs)
    buf = io.StringIO()
    if fmt == "tab":
        # FileMaker's tab format: no header; a return inside a field is a
        # vertical tab, a tab inside a field becomes a space
        for rec in recs:
            buf.write("\t".join(
                str(v).replace("\t", " ").replace("\r\n", "\x0b")
                .replace("\n", "\x0b").replace("\r", "\x0b")
                for v in row_of(rec)) + "\r\n")
        return buf.getvalue()
    if fmt not in ("mer", "csv"):
        raise StoreError("unknown export format")
    w = csv.writer(buf, quoting=csv.QUOTE_ALL if fmt == "mer"
                   else csv.QUOTE_MINIMAL)
    w.writerow(COLUMNS)
    for rec in recs:
        w.writerow(row_of(rec))
    return buf.getvalue()


def parse(data: bytes) -> list:
    """Records (dicts keyed by field name) from fmpxml / mer / csv / tab."""
    head = data.lstrip(b"\xef\xbb\xbf \t\r\n")[:200]
    if head.startswith(b"<"):
        if b"<!DOCTYPE" in data or b"<!ENTITY" in data:
            raise StoreError("XML with a DOCTYPE is not accepted")
        try:
            root = ET.fromstring(data)
        except ET.ParseError as e:
            raise StoreError(f"the XML cannot be read: {e}")
        if not root.tag.endswith("FMPXMLRESULT"):
            raise StoreError("the XML is not an FMPXMLRESULT export")
        q = "{" + NS + "}"
        names = [f.get("NAME", "") for f in root.iter(q + "FIELD")]
        rows = []
        for row in root.iter(q + "ROW"):
            vals = []
            for col in row.findall(q + "COL"):
                d = col.find(q + "DATA")
                vals.append((d.text or "") if d is not None else "")
            rows.append(dict(zip(names, vals)))
        return rows
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = data.decode("cp932", "replace")     # FileMaker on Windows (ja)
    first = text.split("\n", 1)[0]
    delim = "\t" if first.count("\t") > first.count(",") else ","
    table = list(csv.reader(io.StringIO(text), delimiter=delim))
    if not table:
        return []
    header = [h.strip() for h in table[0]]
    if "name" not in header and "path" not in header:
        if len(table[0]) == len(COLUMNS):          # our own header-less .tab
            header, body = COLUMNS, table
        else:
            raise StoreError("the first row must name the fields "
                             "(path, or name and folder; tags; memo)")
    else:
        body = table[1:]
    return [dict(zip(header, [c.replace("\x0b", "\n") for c in r]))
            for r in body if r]
