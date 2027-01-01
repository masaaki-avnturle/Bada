#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# 録音どうしを化学反応させる (CCCXLIV)。A を B の短い切れはし (IR) でたたみ込む = A の出来事が B の響きで鳴る = 2 つが融合した新しい音
#   使い方: python reagire.py <A> <B> <出力> <B の切り出し秒> <IR 長さ秒> <低域通過 Hz> [乾いた A の混ぜ=0.0] [SOFTCLIP=3]
#   B の切れはしを左右でずらして (広がり)、たたみ込み、暗くして、山を -6 dB にそろえる。楽器は何も足さない。録音どうしの掛け算
import sys, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
A, Bp, out = sys.argv[1], sys.argv[2], sys.argv[3]
IRS, IRD, LP = float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
DRY = float(sys.argv[7]) if len(sys.argv) > 7 else 0.0
SC = float(sys.argv[8]) if len(sys.argv) > 8 else 3.0
a, sr = sf.read(A, always_2d=True, dtype='float64')
b, _ = sf.read(Bp, always_2d=True, dtype='float64')
if a.shape[1] == 1: a = np.repeat(a, 2, axis=1)
if b.shape[1] == 1: b = np.repeat(b, 2, axis=1)
i0 = int(IRS * sr); n = int(IRD * sr)
def mkir(ch, off):
    s = b[i0 + off:i0 + off + n, ch].copy()
    if len(s) < n: s = np.pad(s, (0, n - len(s)))
    s *= np.hanning(len(s))                              # 切れはしを窓で (きれいな反応)
    e = np.sqrt((s**2).sum())
    return s / (e + 1e-12)
irL = mkir(0, 0); irR = mkir(1, int(0.007 * sr))        # 左右でずらす = 広がり
N = len(a)
rl = fftconvolve(a[:, 0], irL); rr = fftconvolve(a[:, 1], irR)
M = len(rl)
L = np.zeros(M); R = np.zeros(M)
L[:N] += DRY * a[:, 0]; R[:N] += DRY * a[:, 1]           # 乾いた A を少し混ぜる (反応しきらない反応物)
L += rl; R += rr
# 暖かく: 高い所を落とす
def lp(y, f):
    sos = butter(2, f, 'low', fs=sr, output='sos'); return sosfilt(sos, sosfilt(sos, y))
L = lp(L, LP); R = lp(R, LP)
y = np.stack([L, R], axis=1)
if SC > 0:                                               # 突発音を柔らかく頭打ち
    thr = np.sqrt((y.mean(1)**2).mean()) * SC; y = thr * np.tanh(y / thr)
y = y / (np.abs(y).max() + 1e-12) * 10**(-6.0 / 20)
sf.write(out, y.astype('float32'), sr, subtype='PCM_16')
print('reagire: %s x %s -> %.1f s, lp %.0f, 平均 %.2f dB, 山 %.2f dB' % (os.path.basename(A), os.path.basename(Bp), len(y) / sr, LP, 10 * np.log10((y.mean(1)**2).mean()), 20 * np.log10(np.abs(y).max())))
