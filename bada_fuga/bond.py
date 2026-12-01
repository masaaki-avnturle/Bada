#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
bond.py — 声と曲を「結ぶ」: 声のいる間、曲の言葉の帯域を、声と決まった比より大きくならない所に保つ (超えた分だけ、超えた瞬間だけ下げる)
  synth.py が、score の meta に bond がある時だけ使う (CCCIX から)。曲 (テープの段の和; 残響も入れたもの) を music、声 (faithful の段) を key として渡す。
  決まり (定比例): 声の 1 包 (span) ごとに、帯域 b で、声のその辺り (前後 tau_v 秒) の平均のエネルギー V_b(t) を測る。
          曲の同じ帯域のエネルギー m_b(t) (11.6 ms ごと) が V_b(t) ÷ ρ を超える時だけ、曲の倍率を g² = (V_b(t) ÷ ρ) ÷ m_b(t) にする (下限は −dmax dB)。
          ρ = 声と曲のエネルギーの比 (R dB)。超えない時・声のいない時・帯域の外では g = 1 (曲はそのまま)。声が小さくなる所では、曲の上限も一緒に下がる
  音の高さも速さも変えない (帯域ごとの音量のつまみだけ)。つまみは、下げる時はすぐ、戻す時は tau_r 秒で動く
  使い方 (単独で): python bond.py <曲の wav> <声の wav> <出す wav> <R dB> — 全体を 1 包として結ぶ
"""
import sys
import numpy as np
from scipy.signal import stft, istft

EDGES = (250.0, 4000.0)                                 # 帯域の境 (Hz)。既定は 1 つの帯域 = 言葉の帯域
NFFT, HOP = 2048, 512                                   # 44.1 kHz で 46 ms の窓、11.6 ms ごと

def weights(sr, edges=EDGES, nfft=NFFT, skirt=1.0 / 3):
    """帯域の重み W[b, 周波数の 1 本]: 境をはさんで skirt オクターブの幅で、対数の周波数に沿って直線で入れ替わる (隣の帯域と足すと 1)。いちばん外の境では 0 へ"""
    f = np.fft.rfftfreq(nfft, 1.0 / sr); x = np.log2(np.maximum(f, 1.0)); e = np.log2(np.asarray(edges, dtype=np.float64)); W = np.zeros((len(e) - 1, len(f)))
    for b in range(len(e) - 1): W[b] = np.clip((x - e[b]) / skirt + 0.5, 0.0, 1.0) * np.clip((e[b + 1] - x) / skirt + 0.5, 0.0, 1.0)
    return W

def local_mean(Pv, body, half):
    """声の帯域のエネルギー Pv[b, n] の、前後 half コマの平均 (包の中 body のコマだけで)。包の端では、中にあるコマだけの平均 (初めのコマなら、初めの half コマの平均)。half が 0 なら包の全体の平均"""
    if half <= 0: return np.repeat(Pv[:, body].mean(axis=1)[:, None], Pv.shape[1], axis=1)
    h = np.ones(2 * half + 1); den = np.convolve(body.astype(np.float64), h, mode='same'); ok = body & (den > 0.05 * h.sum()); idx = np.where(ok)[0]
    out = np.stack([np.convolve(Pv[b] * body, h, mode='same') / np.maximum(den, 1e-12) for b in range(Pv.shape[0])])
    near = idx[np.clip(np.searchsorted(idx, np.arange(Pv.shape[1])), 0, len(idx) - 1)]; left = idx[np.clip(np.searchsorted(idx, np.arange(Pv.shape[1])) - 1, 0, len(idx) - 1)]
    pick = np.where(np.abs(near - np.arange(Pv.shape[1])) <= np.abs(left - np.arange(Pv.shape[1])), near, left)          # 包の外のコマは、いちばん近い中のコマの値
    return out[:, pick]

def gains(Pm, ceil, env, gmin, dt, tau_m=0.05, tau_r=0.25):
    """帯域ごとの曲の倍率 g[b, n]。Pm = 曲の帯域のエネルギー [b, n]、ceil = 帯域ごとの上限 [b, n]、env = 声のいる度合い [n] (0〜1)"""
    km, kr = np.exp(-dt / tau_m), np.exp(-dt / tau_r); nb, nf = Pm.shape; g = np.ones((nb, nf)); m = Pm[:, 0].copy(); gs = np.ones(nb)
    for n in range(nf):
        m = m * km + Pm[:, n] * (1.0 - km)                                              # 曲: tau_m でならす
        t = np.sqrt(1.0 - env[n] * (1.0 - np.clip(ceil[:, n] / (m + 1e-20), gmin ** 2, 1.0)))  # 上限を超えた分だけ下げる。声の入りと終わりでは、声のフェードに合わせる
        gs = np.where(t < gs, t, t + (gs - t) * kr)                                     # 下げる時はすぐ、戻す時は tau_r で
        g[:, n] = gs
    return g

def carve(music, key, sr, P, info=None):
    """music (n, 2)・key (n,) → 声と結んだ曲 (n, 2)。
    P = {'spans': [[始まりの秒, 終わりの秒, R dB, 入りのフェード, 終わりのフェード], ...], 'edges': 帯域の境 (Hz), 'dmax_db': 10, 'tau_v'・'tau_m'・'tau_r': 秒}。span の外は music そのまま。
    info に list を渡すと、span ごとの (曲の倍率 g, 声の帯域のエネルギー V, 曲の帯域のエネルギー Pm) を入れる (測定用)"""
    out = np.array(music, dtype=np.float32, copy=True); W = weights(sr, P.get('edges', EDGES)); gmin = 10 ** (-P.get('dmax_db', 10.0) / 20.0); pad = int(1.0 * sr); kw = dict(nperseg=NFFT, noverlap=NFFT - HOP)
    for t0, t1, R, fin, fout in P['spans']:
        i0, i1 = max(int(t0 * sr) - pad, 0), min(int(t1 * sr) + pad, len(music)); n = i1 - i0
        K = stft(key[i0:i1], sr, **kw)[2]; S = [stft(music[i0:i1, c], sr, **kw)[2] for c in (0, 1)]; tt = i0 / float(sr) + np.arange(K.shape[1]) * HOP / float(sr)
        Pv = W @ (np.abs(K) ** 2); Pm = W @ ((np.abs(S[0]) ** 2 + np.abs(S[1]) ** 2) * 0.5)
        body = (tt >= t0 + fin) & (tt <= t1 - fout)
        if not body.any() or Pv[:, body].sum() <= 0.0: continue                      # この包に声が無い (声を入れずに書き出した時): 曲はそのまま
        V = local_mean(Pv, body, int(round(P.get('tau_v', 1.0) * sr / HOP)))       # 声の、その辺りの平均 (入りと終わりのフェードを除いた、包の中で)
        env = np.clip(np.minimum((tt - t0) / max(fin, 1e-3), (t1 - tt) / max(fout, 1e-3)), 0.0, 1.0)
        g = gains(Pm, V / 10 ** (R / 10.0), env, gmin, HOP / float(sr), P.get('tau_m', 0.05), P.get('tau_r', 0.25)); G = 1.0 - W.T @ (1.0 - g)
        y = np.zeros((n, 2), dtype=np.float32)
        for c in (0, 1):
            z = istft(S[c] * G, sr, **kw)[1][:n]; y[:len(z), c] = z
        w = np.ones(n, dtype=np.float32); w[:NFFT] = np.linspace(0, 1, NFFT); w[-NFFT:] = np.linspace(1, 0, NFFT)      # 端は、元の曲へなめらかにつなぐ (そこでは g = 1)
        out[i0:i1] = music[i0:i1] * (1.0 - w[:, None]) + y * w[:, None]
        if info is not None: info.append(dict(t0=i0 / float(sr), g=g, V=V, Pm=Pm, tt=tt))
    return out

if __name__ == '__main__':
    import soundfile as sf
    m, sr = sf.read(sys.argv[1], always_2d=True, dtype='float32'); k = sf.read(sys.argv[2], always_2d=True, dtype='float32')[0].mean(1)
    sf.write(sys.argv[3], carve(m, k[:len(m)], sr, dict(spans=[[0.0, len(m) / float(sr), float(sys.argv[4]), 0.3, 0.5]])), sr)
