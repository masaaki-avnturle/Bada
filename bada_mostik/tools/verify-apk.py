#!/usr/bin/env python3
"""verify-apk.py — BadaMostik が作った APK の署名 (APK 署名方式 v2) を、別の実装で確かめる。

  python3 bada_mostik/tools/verify-apk.py <apk>

packager.js とは別に書いたもの: ZIP の終わりの記録から署名のブロックを探し、3 つの部分のハッシュを計算し直し、
署名を証明書の公開鍵で検証する (Python の cryptography が必要)。合えば終了コード 0。
"""
import hashlib
import struct
import sys

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding


def lp_items(b):
    out, o = [], 0
    while o < len(b):
        (n,) = struct.unpack_from("<I", b, o)
        out.append(b[o + 4:o + 4 + n])
        o += 4 + n
    assert o == len(b), "長さの合わない並び"
    return out


def main(path):
    data = open(path, "rb").read()
    eocd = data.rfind(b"PK\x05\x06")
    assert eocd >= 0 and eocd + 22 == len(data), "終わりの記録が無い"
    cd_size, cd_off = struct.unpack_from("<II", data, eocd + 12)
    assert cd_off + cd_size == eocd, "目録の位置が合わない"
    assert data[cd_off - 16:cd_off] == b"APK Sig Block 42", "署名のブロックが無い"
    (size,) = struct.unpack_from("<Q", data, cd_off - 24)
    start = cd_off - size - 8
    assert struct.unpack_from("<Q", data, start)[0] == size, "署名のブロックの長さが合わない"
    pairs, o, v2 = data[start + 8:cd_off - 24], 0, None
    while o < len(pairs):
        (n,) = struct.unpack_from("<Q", pairs, o)
        (pid,) = struct.unpack_from("<I", pairs, o + 8)
        if pid == 0x7109871A:
            v2 = pairs[o + 12:o + 8 + n]
        o += 8 + n
    assert v2 is not None, "v2 の署名が無い"

    # 3 つの部分: 各ファイル、目録、終わりの記録 (目録の位置を、署名のブロックの始まりに直したもの)
    eocd_fixed = bytearray(data[eocd:])
    struct.pack_into("<I", eocd_fixed, 16, start)
    chunks = []
    for part in (data[:start], data[cd_off:eocd], bytes(eocd_fixed)):
        for i in range(0, len(part), 1 << 20):
            c = part[i:i + (1 << 20)]
            chunks.append(hashlib.sha256(b"\xa5" + struct.pack("<I", len(c)) + c).digest())
    top = hashlib.sha256(b"\x5a" + struct.pack("<I", len(chunks)) + b"".join(chunks)).digest()

    signers = lp_items(lp_items(v2)[0])
    assert len(signers) == 1, "署名者は 1 人のはず"
    signed, sigs, spki = lp_items(signers[0])
    digests, certs, _attrs = lp_items(signed)
    (alg,) = struct.unpack_from("<I", lp_items(digests)[0], 0)
    digest = lp_items(lp_items(digests)[0][4:])[0]
    assert alg == 0x0103, "署名の方式が RSA PKCS#1 v1.5 + SHA-256 でない"
    assert digest == top, "中身のハッシュが合わない (APK が書き換えられている)"
    cert = x509.load_der_x509_certificate(lp_items(certs)[0])
    pub = cert.public_key()
    assert pub.public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo) == spki, "公開鍵が証明書と違う"
    sig = lp_items(lp_items(sigs)[0][4:])[0]
    pub.verify(sig, signed, padding.PKCS1v15(), hashes.SHA256())
    print("v2 の署名は正しい: " + cert.subject.rfc4514_string() + " / 中身の SHA-256 " + top.hex()[:16] + "…")


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except Exception as e:  # noqa: BLE001
        print("署名を確かめられない: " + (str(e) or type(e).__name__))
        sys.exit(1)
