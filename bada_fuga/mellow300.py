#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""録音の高い所を、古いテープのように少し丸くする (CCC)。音の高さも速さも変えない、何も足さない。
  1 次のローパスの形 (FC で −3 dB、その 2 倍で −7 dB、半分で −1 dB)。時間のずれが出ないように、周波数の側で大きさだけを掛ける (位相は回さない)
  使い方: python mellow300.py <録音.wav> <出力.wav> [FC=4000]
"""
import sys
import numpy as np, soundfile as sf

def mellow(x, sr, fc):
    n = len(x); N = 1 << int(np.ceil(np.log2(n))); f = np.fft.rfftfreq(N, 1.0 / sr); H = 1.0 / np.sqrt(1.0 + (f / fc) ** 2)
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], N) * H, N)[:n] for c in range(x.shape[1])], axis=1)

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]; fc = float(sys.argv[3]) if len(sys.argv) > 3 else 4000.0
    x, sr = sf.read(src, always_2d=True, dtype='float64'); y = mellow(x, sr, fc); sf.write(out, y.astype(np.float32), sr, subtype='PCM_16')
    db = lambda v: 10 * np.log10((v ** 2).mean() + 1e-20); f = np.fft.rfftfreq(len(x), 1.0 / sr); X = np.abs(np.fft.rfft(x.mean(1))) ** 2; Y = np.abs(np.fft.rfft(y.mean(1))) ** 2
    cen = lambda P: (f * P).sum() / P.sum(); bands = ((0, 1000), (1000, 2000), (2000, 4000), (4000, 6000), (6000, 8000), (8000, 12000))
    print('%.1f 秒。FC %.0f Hz。全体 %+.2f dB、重心 %.0f → %.0f Hz | 帯域ごとの変化 (dB): %s' % (
        len(x) / sr, fc, db(y) - db(x), cen(X), cen(Y), ' '.join('%g〜%gk:%+.1f' % (lo / 1000, hi / 1000, 10 * np.log10(Y[(f >= lo) & (f < hi)].sum() / X[(f >= lo) & (f < hi)].sum())) for lo, hi in bands)))
