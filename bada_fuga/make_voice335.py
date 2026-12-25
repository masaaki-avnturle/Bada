#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
tablet209 の光輪の声を、A1 (55 Hz) のあたりの低い声に作り直す (CCCXXXV の A1 の版の声)
  使い方: python make_voice335.py <拾い直した声の wav (extract_voice209.py の出力)> <出す wav> [高さの読みを置く npy]
  元の声は、3 声 (G3・D4・G4) と残響が混ざった音で、1 本の声に分けられない。それで、声の「形」だけを写して、低い高さで鳴らし直す:
    1. 言葉の形 = 音色の動き。46 ms の窓、5 ms おきの強さの形を、周波数の向きに 600 Hz の幅でならす (元の高さの縞を消すため。元の高さは 146〜286 Hz)
    2. 抑揚 = 高さの動き。harvest の読みを、0.25 秒の幅でならして、中央からのずれを DEPTH 倍 (0.5) にし、中心を A1 = 55 Hz に置く
       (読みは、有声が 3 割ほどで、短い区間の中でも大きく動く。細かい動きは信じずに、ゆっくりした動きだけを写す)
    3. 鳴らし直し = WORLD の合成 (pyworld.synthesize)。いつも有声で鳴らし、音の強さは 1. の形が決める。高い所ほど、息の音を混ぜる (APER)
    4. 3 声 = A1・A2・E3 (高さの比 1:2:3)。元の光輪は G3・D4・G4 (2:3:4) だが、そのまま下げた A1・E2・A2 は、27.5 Hz のうなりになる。
       5 度の声を 1 オクターヴ上に置いて、A1 の倍音の並び (55・110・165 Hz) にする。重さと遅れは、光輪の作り方と同じ (5 度 0.45・30 ms、オクターヴ 0.35・55 ms)
       A1 の声は、TILT_HZ より上を TILT_DB (dB/オクターヴ) で丸める。55 Hz の声は、高い倍音が 55 Hz で脈を打って、濁って聞こえやすいため。
       丸めて減った分は、上の 2 声に足して、3 声を足した強さの形を元のままにする (高い所は、上の 2 声が受け持つ)
    5. 大きさは、元の声と同じ rms に合わせる
  言葉と速さは、元のまま (時間は動かさない)。声の形 (フォルマント) も、元のまま (FORMANTE で変えられる。0.87 で、男声に近い形)
  量った値 (耳では確かめていない):
    高さの読み (dio) は、中央 55.1 Hz、5〜95% は 49.1〜61.6 Hz。高さが落ち着いた所の倍音は、55.0・110.0・165.0・220.0 Hz
    濁りの目安 (400〜4300 Hz の帯の包絡が 25〜100 Hz で揺れる深さ): 元の声 0.353、A1 の 1 声だけ 0.866、3 声をそのまま 0.585、この形 0.350
    元の声との、強さの動きの相関 (150 Hz〜4.8 kHz の 5 帯) は 0.83〜0.99。息の音は、声の全体より 20.1 dB 下。2 回作って、同じ音
  環境変数: NOTA_HZ (55)、DEPTH (0.5)、LISCIO_HZ (600)、TILT_HZ (300)、TILT_DB (12)、G2 (0.35)、G3 (0.45)、FORMANTE (1.0)、SOFFIO (1.0)、STRATI (3。1 で A1 の 1 声だけ、丸めない)
"""
import sys, os
import numpy as np, soundfile as sf, pyworld as pw, scipy.signal as sg
E = lambda k, d: float(os.environ.get(k, d))
FS, FP, NFFT = 44100, 5.0, 2048
NOTA_HZ, DEPTH, LISCIO_HZ = E('NOTA_HZ', '55'), E('DEPTH', '0.5'), E('LISCIO_HZ', '600')
TILT_HZ, TILT_DB, G2, G3, FORMANTE, STRATI = E('TILT_HZ', '300'), E('TILT_DB', '12'), E('G2', '0.35'), E('G3', '0.45'), E('FORMANTE', '1.0'), int(E('STRATI', '3'))
SOFFIO = E('SOFFIO', '1.0')                                  # 息の音の割合に掛ける倍 (0 で、息の音なし。量るために)
BASSO_HZ = 250.0                                             # これより下は、形を平らに延ばす (元の声は、150 Hz より下がとても弱い。低い声の基音の所に、体を持たせる)
APER = ([0.0, 800.0, 1500.0, 3000.0, 5000.0, 22050.0], [0.002, 0.004, 0.03, 0.2, 0.5, 0.7])   # 周波数ごとの、息の音の割合 (強さの比)
STRATI_TAB = [(1.0, 1.0, 0.0, 1.0, True), (2.0, G2, 0.055, 1.026, False), (3.0, G3, 0.030, 1.06, False)]   # (高さの倍、重さ、遅れの秒、声の形の倍、上を丸めるか)

def leggi_f0(x, cache):
    if cache and os.path.exists(cache): return np.load(cache)
    f0, t = pw.harvest(x, FS, f0_floor=70.0, f0_ceil=600.0, frame_period=FP)
    if cache: np.save(cache, f0)
    return f0

def contorno(f0):
    """高さの読みから、ゆっくりした抑揚だけを取り出す: 中央からのずれ (半音) を、有声の枠だけで 0.25 秒の幅にならす。有声の枠が近くに無い所は、中央へ戻る"""
    v = f0 > 0; med = float(np.median(f0[v])); d = np.zeros(len(f0)); d[v] = np.clip(12.0 * np.log2(f0[v] / med), -7.0, 7.0)
    n = int(round(0.25 / (FP / 1000.0))); k = np.exp(-0.5 * (np.arange(-4 * n, 4 * n + 1) / float(n)) ** 2)
    num, den = np.convolve(d * v, k, 'same'), np.convolve(v.astype(float), k, 'same')
    return med, num / (den + 0.015 * k.sum()), v

def forma(x, nfr):
    """音色の動き: 46 ms の窓の強さの形を、周波数の向きに LISCIO_HZ の幅 (ハンの形) でならす。BASSO_HZ より下は平らに延ばす"""
    w = sg.get_window('hann', NFFT); xp = np.concatenate([np.zeros(NFFT // 2), x, np.zeros(NFFT)])
    c = np.round(np.arange(nfr) * FP / 1000.0 * FS).astype(int)
    nb = int(round(LISCIO_HZ / (FS / float(NFFT)))) | 1; ker = sg.windows.hann(nb + 2, sym=True)[1:-1]; ker /= ker.sum(); h = nb // 2
    kb = int(round(BASSO_HZ / (FS / float(NFFT)))); SP = np.empty((nfr, NFFT // 2 + 1))
    for a in range(0, nfr, 2000):
        idx = c[a:a + 2000, None] + np.arange(NFFT)[None, :]; P = np.abs(np.fft.rfft(xp[idx] * w, axis=1)) ** 2
        Pm = np.concatenate([P[:, h:0:-1], P, P[:, -2:-h - 2:-1]], axis=1)          # 0 Hz と上の端で折り返す
        Q = sg.fftconvolve(Pm, ker[None, :], mode='valid', axes=1); Q[:, :kb] = Q[:, kb:kb + 1]; SP[a:a + 2000] = Q
    return np.maximum(SP, 1e-16)

def sposta(SP, fm):
    """声の形を、周波数の向きに fm 倍へ伸ばす (fm > 1 で、小さい体の声の形になる)"""
    if abs(fm - 1.0) < 1e-6: return SP
    k = np.arange(SP.shape[1]); src = np.minimum(k / fm, SP.shape[1] - 1.0); i0 = np.floor(src).astype(int); i1 = np.minimum(i0 + 1, SP.shape[1] - 1); fr = src - i0
    return SP[:, i0] * (1.0 - fr) + SP[:, i1] * fr

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]; cache = sys.argv[3] if len(sys.argv) > 3 else None
    x, sr = sf.read(src, always_2d=True, dtype='float64'); assert sr == FS; x = x.mean(1)
    f0 = leggi_f0(x, cache); nfr = len(f0); med, d, v = contorno(f0)
    f0n = NOTA_HZ * 2.0 ** (DEPTH * d / 12.0)
    SP = sposta(forma(x, nfr), FORMANTE); fr = np.arange(NFFT // 2 + 1) * FS / float(NFFT)
    AP = np.ascontiguousarray(np.tile(np.sqrt(np.clip(SOFFIO * np.interp(fr, APER[0], APER[1]), 1e-6, 0.98))[None, :], (nfr, 1)))
    tilt = np.where(fr > TILT_HZ, (np.maximum(fr, 1.0) / TILT_HZ) ** (-TILT_DB / 3.0103), 1.0)    # 強さの比。1 オクターヴごとに TILT_DB dB 下がる
    y = np.zeros(len(x) + FS)
    comp = (1.0 + G2 ** 2 + G3 ** 2 - tilt) / (G2 ** 2 + G3 ** 2)      # A1 の声を丸めて減った分を、上の 2 声に足す (3 声を足した強さの形が、元の形のままになる)
    for mult, g, dly, fm, tl in STRATI_TAB[:STRATI]:
        S = sposta(SP, fm) * ((tilt if tl else comp)[None, :] if STRATI == 3 else 1.0)
        z = pw.synthesize(np.ascontiguousarray(f0n * mult), np.ascontiguousarray(S), AP, FS, FP); n0 = int(round(dly * FS)); m = min(len(z), len(y) - n0); y[n0:n0 + m] += g * z[:m]
    y = y[:len(x)]; b, a = sg.butter(2, 35.0 / (FS / 2.0), 'high'); y = sg.lfilter(b, a, y)
    rms = lambda s: float(np.sqrt((s ** 2).mean())); y *= rms(x) / (rms(y) + 1e-12); pk = float(np.abs(y).max())
    if pk > 0.98: y *= 0.98 / pk
    sf.write(out, y.astype(np.float32), FS, subtype='PCM_16')
    print('元の声: 中央 %.1f Hz、有声 %.0f%% | 低い声: 中心 %.2f Hz、高さの動き %.1f〜%.1f Hz (5〜95%%)、%d 声 | %.1f 秒、rms %.1f dB、山 %.3f'
          % (med, 100.0 * v.mean(), NOTA_HZ, np.percentile(f0n, 5), np.percentile(f0n, 95), STRATI, len(y) / float(FS), 20 * np.log10(rms(y) + 1e-12), float(np.abs(y).max())))
