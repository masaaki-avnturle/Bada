#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
addolcisci339.py — 決めた区間だけ、高い帯を少し下げる (声の子音の、急な立ち上がりをやわらげる)。速さも高さも変えない
  Requiem BADA — Tablet Sessions CCCXXXIX · Sette nastri で、tablet332 の終わりの声の所に使う。
  理由: その所の 2 小節は、4〜12 kHz の急な立ち上がり (aspro337.py の「当たり」) が、きつい音の線 (−21.0 dB) を 0.5〜0.8 dB 超えていた (tablet332 そのものでも、同じ 2 小節が超えている)
  形: 高い方の棚 (2 次。角は f0 Hz、下げる量は gain dB)。位相は最小位相 (音より前に響きが出ない)
      区間 [t0, t1] の中は、棚を通した音。区間の外は、元の音のまま。境目は ramp 秒で、なめらかに入れ替える
  使い方: python addolcisci339.py <入れる wav> <出す wav> <t0 秒> <t1 秒> [gain dB (既定 -3)] [f0 Hz (既定 4000)] [ramp 秒 (既定 2)]
"""
import sys
import numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfiltfilt

def shelf(sr, f0, gain_db, q=0.7071):
    """高い方の棚の係数 (RBJ の式)"""
    A = 10 ** (gain_db / 40.0); w = 2 * np.pi * f0 / sr; cw, sw = np.cos(w), np.sin(w); al = sw / (2 * q); s = 2 * np.sqrt(A) * al
    b = np.array([A * ((A + 1) + (A - 1) * cw + s), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - s)])
    a = np.array([(A + 1) - (A - 1) * cw + s, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - s])
    return b / a[0], a / a[0]

if __name__ == '__main__':
    src, dst, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    gain = float(sys.argv[5]) if len(sys.argv) > 5 else -3.0; f0 = float(sys.argv[6]) if len(sys.argv) > 6 else 4000.0; ramp = float(sys.argv[7]) if len(sys.argv) > 7 else 2.0
    info = sf.info(src); x, sr = sf.read(src, always_2d=True, dtype='float64'); b, a = shelf(sr, f0, gain)
    i0, i1 = max(int((t0 - ramp) * sr), 0), min(int((t1 + ramp) * sr), len(x)); seg = x[i0:i1]; y = lfilter(b, a, seg, axis=0)          # 区間と、その前後の ramp 秒だけを通す
    t = i0 / sr + np.arange(i1 - i0) / sr; w = np.clip(np.minimum((t - (t0 - ramp)) / ramp, ((t1 + ramp) - t) / ramp), 0.0, 1.0)[:, None]
    out = x.copy(); out[i0:i1] = seg * (1.0 - w) + y * w
    sf.write(dst, out, sr, subtype=info.subtype)
    # 確かめの数字: 区間の強さと、4〜12 kHz の強さ (前と後)。区間の外が変わっていないこと
    db = lambda v: 10 * np.log10((v ** 2).mean() + 1e-20); j0, j1 = int(t0 * sr), int(t1 * sr)
    hi = lambda v: sosfiltfilt(butter(4, [4000, 12000], btype='bandpass', fs=sr, output='sos'), v.mean(1))
    print('%s → %s: %.1f〜%.1f 秒に、%.0f Hz より上を %.1f dB の棚 (境目 %.1f 秒)。区間の強さ %.2f → %.2f dB、4〜12 kHz は %.2f → %.2f dB。区間の外は、元の音と同じ (差の最大 %.1e)' % (
        src.split('/')[-1], dst.split('/')[-1], t0, t1, f0, gain, ramp, db(x[j0:j1]), db(out[j0:j1]), db(hi(x[j0:j1])), db(hi(out[j0:j1])), max(np.abs(out[:i0] - x[:i0]).max() if i0 else 0.0, np.abs(out[i1:] - x[i1:]).max() if i1 < len(x) else 0.0)))
