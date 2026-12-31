#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# 録音をオーケストラの演奏ふうの色にする (CCCXLIII)。orch342.py を一般にして、低域通過を引数にした
#   使い方: python orch343.py <入力> <出力> <低域通過 Hz> [響きの量=0.33] [広がり=1.35] [響きの長さ=3.6] [減衰=1.35] [seed=21]
#   やること: 1) 高い所を落として暖かく (lp x2 + hp 35)  2) 左右を広げる (M/S)  3) コンサートホールの響きを足す
#   山は −6 dB にそろえる (混ぜる時に gain で決める)。楽器は何も足さない。録音の色を変えただけ
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
inp, out = sys.argv[1], sys.argv[2]
LP = float(sys.argv[3])
WET = float(sys.argv[4]) if len(sys.argv) > 4 else 0.33
WIDTH = float(sys.argv[5]) if len(sys.argv) > 5 else 1.35
RVLEN = float(sys.argv[6]) if len(sys.argv) > 6 else 3.6
DECAY = float(sys.argv[7]) if len(sys.argv) > 7 else 1.35
SEED = int(sys.argv[8]) if len(sys.argv) > 8 else 21
x, sr = sf.read(inp, always_2d=True, dtype='float64')
if x.shape[1] == 1: x = np.repeat(x, 2, axis=1)
L, R = x[:, 0], x[:, 1]
def lp(y, f):
    sos = butter(2, f, 'low', fs=sr, output='sos'); return sosfilt(sos, sosfilt(sos, y))
def hp(y, f):
    sos = butter(2, f, 'high', fs=sr, output='sos'); return sosfilt(sos, y)
# 1) 暖かく: 高い所を落とす (LP から上を 2 次 x2)、ごく低い所も少し整える (35 Hz 以下)
L = hp(lp(L, LP), 35.0); R = hp(lp(R, LP), 35.0)
# 2) 広がり: M/S で S をやや持ち上げる (オーケストラの広がり)
M = (L + R) * 0.5; Sd = (L - R) * 0.5; Sd *= WIDTH
L2 = M + Sd; R2 = M - Sd
# 3) 広間の響き (コンサートホール): 温かい IR (指数減衰 + ローパス), 左右で別
def hall_ir(seed, rv_len=RVLEN, decay=DECAY):
    n = int(rv_len * sr); t = np.arange(n) / sr
    r = np.random.default_rng(seed).standard_normal(n)
    r *= np.exp(-t / decay)
    sos = butter(2, 2000.0, 'low', fs=sr, output='sos'); r = sosfilt(sos, r)   # 暖かい残響
    r[:int(0.02 * sr)] = 0
    return (r / np.sqrt((r**2).sum())).astype(np.float64)
irL, irR = hall_ir(SEED), hall_ir(SEED + 1)
N = len(L2)
Lw = fftconvolve(L2, irL)[:N]; Rw = fftconvolve(R2, irR)[:N]
Lo = L2 + WET * Lw * 3.0; Ro = R2 + WET * Rw * 3.0
y = np.stack([Lo, Ro], axis=1)
# 突発音を柔らかく頭打ち (SOFTCLIP = rms の何倍で頭打ちするか。0 で無効)。山と平均の差を縮める
import os
SC = float(os.environ.get('SOFTCLIP', '0'))
if SC > 0:
    thr = np.sqrt((y.mean(1)**2).mean()) * SC
    y = thr * np.tanh(y / thr)
y = y / (np.abs(y).max() + 1e-12) * 10**(-6.0 / 20)
sf.write(out, y.astype('float32'), sr, subtype='PCM_16')
print('orch343: %.1f s, lp %.0f Hz, 平均 %.2f dB, 山 %.2f dB' % (len(y) / sr, LP, 10 * np.log10((y**2).mean()), 20 * np.log10(np.abs(y).max())))
