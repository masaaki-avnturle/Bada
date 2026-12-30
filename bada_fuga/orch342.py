import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
inp, out = sys.argv[1], sys.argv[2]
x, sr = sf.read(inp, always_2d=True, dtype='float64')
L, R = x[:,0], x[:,1]
# 1) 暖かく: 高い所を落とす (6 kHz から上を 2 次 x2)、ごく低い所も少し整える (35 Hz 以下)
def lp(y, f): 
    sos = butter(2, f, 'low', fs=sr, output='sos'); return sosfilt(sos, sosfilt(sos, y))
def hp(y, f):
    sos = butter(2, f, 'high', fs=sr, output='sos'); return sosfilt(sos, y)
L = hp(lp(L, 3500.0), 35.0); R = hp(lp(R, 3500.0), 35.0)
# 2) 広がり: M/S で S をやや持ち上げる (オーケストラの広がり)
M = (L + R) * 0.5; Sd = (L - R) * 0.5; Sd *= 1.35
L2 = M + Sd; R2 = M - Sd
# 3) 広間の響き (コンサートホール): 温かい IR (指数減衰 + ローパス), 左右で別
def hall_ir(seed, rv_len=3.6, decay=1.35):
    n = int(rv_len*sr); t = np.arange(n)/sr
    r = np.random.default_rng(seed).standard_normal(n)
    r *= np.exp(-t/decay)
    sos = butter(2, 2000.0, 'low', fs=sr, output='sos'); r = sosfilt(sos, r)   # 暖かい残響 (高い所を抑える)
    r[:int(0.02*sr)] = 0
    return (r/np.sqrt((r**2).sum())).astype(np.float64)
irL, irR = hall_ir(21), hall_ir(22)
N = len(L2)
wet = 0.33
Lw = fftconvolve(L2, irL)[:N]; Rw = fftconvolve(R2, irR)[:N]
Lo = L2 + wet*Lw*3.0; Ro = R2 + wet*Rw*3.0
y = np.stack([Lo, Ro], axis=1)
# 山をそろえる (−6 dB で保存。混ぜる時に gain で決める)
y = y / (np.abs(y).max()+1e-12) * 10**(-6.0/20)
sf.write(out, y.astype('float32'), sr, subtype='PCM_16')
rms = 10*np.log10((y**2).mean()); print('t332 オーケストラ: %.1f s, 平均 %.2f dB, 山 %.2f dB'%(len(y)/sr, rms, 20*np.log10(np.abs(y).max())))
