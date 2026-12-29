#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
svela341.py — もやを下げる: 静かに録った録音の、音の山 (倍音の線) は残して、山の間のもや (雑音) と、低い所のブーという音を下げる。と、テープのように速さを変える (nastro)
  とても静かに録った録音 (CCCXLI のギター。全体 −32〜−43 dB) は、録音機の雑音が、音の山と同じくらいの強さで乗っている。
  そのまま 20 dB 上げて使うと、雑音も 20 dB 上がる。それで、使う前に、音の山だけを残す。
  やり方 (音の高さも速さも変えない。位相もそのまま):
    1. 低い所を切る: lo (185 Hz) より下を、通さない (ブーという音の線は、どれも 185 Hz より下にあった。ギターの音は、ほぼ 200 Hz より上にしか録れていない)
    2. こま (4096 点、512 点ずつ) ごとに、高さの方向の中央値 (1/3 オクターブ幅) を「床」にする。床より T dB (8 dB) 上の点が、山の候補
    3. 山の候補のうち、0.23 秒の間に 6 割より長く続くものだけを、音の山にする (雑音の山は、こまの長さ = 0.09 秒より長くは続かない)
    4. 音の山 (と、その上下 3 点、前後 0.03 秒) は、そのまま通す。ほかの点は depth dB (16 dB) 下げる。境目は、なめらかに
    5. 音の立ち上がりのこま (山の強さが急に増えるこま) では、下げる量を att dB (8 dB) までにする (弦をはじく音を、少し残す)
  使い方:
    python3 svela341.py togli <入れる wav> <出す wav> [記録.json]     もやを下げる
    python3 svela341.py conta <wav> [wav ...]                        音の山と、もやの強さを数える (下げる前と後を比べる時に)
    python3 svela341.py nastro <入れる wav> <出す wav> [semis=半音] [tilt=Hz] [lp=Hz] [hp=Hz] [a0=秒 a1=秒] [ord=2]
        テープのように、速さごと高さを変える (semis=-12 → 半分の速さで 1 オクターブ下。-24 → 4 分の 1 の速さで 2 オクターブ下。0.35 のような端数も使える)。
        tilt = 速さを変える前に、元の高さで、この Hz より上を、1 オクターブにつき 12 dB ずつ弱める (高い倍音ばかりが強い録音を、低い方と同じ強さにならす。位相は動かさない)
        lp・hp = 速さを変えた後に、鳴る時の高さで、lp Hz より上と hp Hz より下を切る (1 オクターブにつき 12 × ord dB。位相は動かさない)。a0・a1 = 元の録音の秒 (省くと全部)。出すのは、モノラルの 24 bit
  環境変数 (試す時に): SV_LO (185)、SV_T (8)、SV_DEPTH (16)、SV_ATT (8)
"""
import sys, os, json
import numpy as np

N, HOP = 4096, 512
E = lambda k, v: float(os.environ.get(k, v))
LO, T_DB, DEPTH, ATT = E('SV_LO', '185'), E('SV_T', '8'), E('SV_DEPTH', '16'), E('SV_ATT', '8')
BANDS = ((200, 400), (400, 700), (700, 1000), (1000, 2000), (2000, 3000), (3000, 4400), (4400, 8000))
db = lambda v: 10 * np.log10(np.maximum(v, 1e-14))

def _stft(x, sr):
    import scipy.signal as sg
    f, t, Z = sg.stft(x, sr, nperseg=N, noverlap=N - HOP, window='hann', boundary='zeros', padded=True)
    return f, Z

def _istft(Z, sr, n):
    import scipy.signal as sg
    _, y = sg.istft(Z, sr, nperseg=N, noverlap=N - HOP, window='hann', boundary=True)
    return y[:n] if len(y) >= n else np.pad(y, (0, n - len(y)))

def floor_db(P, f, dec=4):
    """床: こまを dec 個ずつ平均してから、高さの方向の中央値 (1/3 オクターブ幅)。返り値は、P と同じ形の dB"""
    import scipy.ndimage as ni
    nf = P.shape[1]; m = (nf // dec) * dec; Pd = P[:, :m].reshape(P.shape[0], -1, dec).mean(2) if m else P.mean(1, keepdims=True)
    L = db(Pd); fl = np.empty_like(L)
    for a, b in ((0, 300), (300, 600), (600, 1200), (1200, 2400), (2400, 4800), (4800, 9600), (9600, 1e9)):
        ka, kb = np.searchsorted(f, a), min(np.searchsorted(f, b), len(f))
        if kb <= ka: continue
        w = max(5, int(round(0.5 * (a + min(b, f[-1])) * 0.2599 / f[1]))) | 1; lo, hi = max(0, ka - w), min(len(f), kb + w)
        fl[ka:kb] = ni.median_filter(L[lo:hi], size=(w, 1), mode='nearest')[ka - lo:kb - lo]
    idx = np.minimum(np.arange(nf) // dec, fl.shape[1] - 1)
    return fl[:, idx]

def monti(P, f):
    """音の山の印 (点 × こま): 床より T dB 上で、0.23 秒の間に 6 割より長く続く点。と、床 (dB)"""
    import scipy.ndimage as ni
    fl = floor_db(P, f); cand = db(P) > fl + T_DB
    run = ni.uniform_filter1d(cand.astype(np.float32), 20, axis=1, mode='constant') > 0.6          # 20 こま = 0.23 秒
    keep = cand & ni.maximum_filter(run, size=(1, 21))                                              # 続いた山の、前後の端も入れる
    return keep, fl

def gain(P, f, sr):
    """点ごとのつまみ (0〜1)。音の山は 1、ほかは depth dB 下。lo より下は 0"""
    import scipy.ndimage as ni
    keep, fl = monti(P, f); k_lo = np.searchsorted(f, LO)
    wide = ni.maximum_filter(keep, size=(7, 5)).astype(np.float32)                                  # 上下 3 点、前後 2 こま (0.03 秒)
    soft = ni.uniform_filter(wide, size=(3, 5), mode='nearest')                                     # 境目をなめらかに
    g0 = 10 ** (-DEPTH / 20.0)
    # 立ち上がりのこま: 音の山の強さ (300〜6000 Hz) が、その前の 0.05 秒より 6 dB より大きく増えるこま
    band = (f >= 300) & (f <= 6000); e = (P * keep)[band].sum(0); c = np.concatenate(([0.0], np.cumsum(e))); i = np.arange(len(e)); prev = (c[i] - c[np.maximum(i - 4, 0)]) / 4.0 + 1e-14
    rise = (db(e) - db(prev) > 6.0) & (db(e) > db(e.max()) - 45.0); rise = ni.maximum_filter1d(rise, 5).astype(np.float32); rise = ni.uniform_filter1d(rise, 3, mode='nearest')
    ga = 10 ** (-ATT / 20.0); gfl = g0 + (ga - g0) * rise[None, :]                                  # 立ち上がりでは、下げる量を att dB まで
    G = gfl + (1.0 - gfl) * soft
    G[:k_lo] = 0.0; G[k_lo:k_lo + 3] *= np.array([0.15, 0.5, 0.85])[:, None]                         # lo より下は通さない (端は 3 点でなめらかに)
    return G.astype(np.float32), keep, fl, rise

def conta(p, zitto=False):
    """音の山と、もやの強さ (鳴っているこま = 強い方の 7 割で)。帯ごとと、200〜8000 Hz の全体"""
    import soundfile as sf
    x, sr = sf.read(p, always_2d=True, dtype='float64'); m = x.mean(1); f, Z = _stft(m, sr); P = np.abs(Z) ** 2 * 8 / 3
    keep, fl = monti(P, f); import scipy.ndimage as ni
    wide = ni.maximum_filter(keep, size=(5, 1)); lv = db(P[(f > 200) & (f < 8000)].sum(0)); hi = lv >= np.percentile(lv, 30); out = {}
    for a, b in BANDS + ((200, 8000), (20, 185)):
        k = (f >= a) & (f < b); out['%d-%d' % (a, b)] = (float(db((P * wide)[k][:, hi].sum(0).mean())), float(db((P * ~wide)[k][:, hi].sum(0).mean())))
    if not zitto:
        t, n = out['200-8000']; print('%s: %.1f 秒。音の山 %.1f dB、もや %.1f dB (山 − もや %+.1f dB)。185 Hz より下 %.1f dB。全体 %.1f dB' % (os.path.basename(p), len(m) / sr, t, n, t - n, db(10 ** (out['20-185'][0] / 10) + 10 ** (out['20-185'][1] / 10)), db((m ** 2).mean())))
        print('   帯ごとの 山 − もや (dB): ' + '  '.join('%s: %+.1f' % (k, v[0] - v[1]) for k, v in out.items() if k not in ('200-8000', '20-185')))
    return out

def togli(src, dst, rec=None, zitto=False):
    import soundfile as sf
    x, sr = sf.read(src, always_2d=True, dtype='float64'); n = len(x); Y = np.zeros_like(x); st = None
    mono = x.shape[1] == 1 or np.abs(x[:, 0] - x[:, -1]).max() < 1e-9
    for c in range(x.shape[1]):
        if c and mono: Y[:, c] = Y[:, 0]; continue
        f, Z = _stft(x[:, c], sr); P = np.abs(Z) ** 2 * 8 / 3; G, keep, fl, rise = gain(P, f, sr); Y[:, c] = _istft(Z * G, sr, n)
        if st is None: st = dict(frames=int(P.shape[1]), monti=float(keep[np.searchsorted(f, LO):np.searchsorted(f, 8000)].mean()), attacchi=int((np.diff((rise > 0.5).astype(int)) > 0).sum()))
    sf.write(dst, Y, sr, subtype='PCM_24')
    a, b = conta(src, zitto=True), conta(dst, zitto=True); lev = lambda v: float(db((v ** 2).mean()))
    out = dict(src=os.path.basename(src), sec=n / float(sr), lo=LO, t=T_DB, depth=DEPTH, att=ATT, prima=a, dopo=b, livello=(lev(x), lev(Y)), tolto=lev(x - Y), **st)
    if not zitto:
        print('%s → %s: %.1f 秒。全体の強さ %.1f → %.1f dB (取り除いた音 %.1f dB)' % (os.path.basename(src), os.path.basename(dst), out['sec'], out['livello'][0], out['livello'][1], out['tolto']))
        print('   200〜8000 Hz: 音の山 %.1f → %.1f dB、もや %.1f → %.1f dB (山 − もや %+.1f → %+.1f dB)。185 Hz より下 %.1f → %.1f dB' % (a['200-8000'][0], b['200-8000'][0], a['200-8000'][1], b['200-8000'][1], a['200-8000'][0] - a['200-8000'][1], b['200-8000'][0] - b['200-8000'][1],
              db(10 ** (a['20-185'][0] / 10) + 10 ** (a['20-185'][1] / 10)), db(10 ** (b['20-185'][0] / 10) + 10 ** (b['20-185'][1] / 10))))
        print('   音の山にした点は、全部の点 (185〜8000 Hz) の %.1f%%。立ち上がりのこま %d 個' % (100 * out['monti'], out['attacchi']))
    if rec: json.dump(out, open(rec, 'w'), ensure_ascii=False, indent=1)
    return out

def nastro(src, dst, semis=0.0, tilt=0.0, lp=0.0, hp=0.0, a0=None, a1=None, ord=2, zitto=False):
    """テープのように、速さごと高さを変える。その前に tilt (元の高さで、高い方をならす)、その後に lp・hp (鳴る時の高さで切る)。返すのは (長さの秒, 強さ dB)"""
    import soundfile as sf, scipy.signal as sg
    from fractions import Fraction
    x, sr = sf.read(src, always_2d=True, dtype='float64'); m = x.mean(1)
    if a0 is not None or a1 is not None: m = m[int(round((a0 or 0.0) * sr)):(int(round(a1 * sr)) if a1 is not None else len(m))]
    if tilt and tilt > 0: m = sg.sosfiltfilt(sg.butter(1, float(tilt), 'lowpass', fs=sr, output='sos'), m)            # 1 次を行きと帰りに = 1 オクターブにつき 12 dB
    r = 2 ** (semis / 12.0)
    if abs(r - 1.0) > 1e-9:
        fr = Fraction(1.0 / r).limit_denominator(2000); m = sg.resample_poly(m, fr.numerator, fr.denominator)          # 速さ r 倍 = 標本の数を 1/r 倍に (分数で近づける。ずれは 0.01 セントより小さい)
    if lp and lp < sr / 2 - 100: m = sg.sosfiltfilt(sg.butter(int(ord), float(lp), 'lowpass', fs=sr, output='sos'), m)
    if hp and hp > 0: m = sg.sosfiltfilt(sg.butter(int(ord), float(hp), 'highpass', fs=sr, output='sos'), m)
    sf.write(dst, m, sr, subtype='PCM_24'); lev = float(db((m ** 2).mean()))
    if not zitto: print('%s → %s: %+.2f 半音 (速さ %.4f 倍)、tilt %s、lp %s、hp %s。%.1f 秒、%.1f dB、山 %.1f dB' % (os.path.basename(src), os.path.basename(dst), semis, r, *((('%.0f Hz' % v) if v else 'なし') for v in (tilt, lp, hp)), len(m) / float(sr), lev, 20 * np.log10(np.abs(m).max() + 1e-12)))
    return len(m) / float(sr), lev

if __name__ == '__main__':
    A = sys.argv[1:]
    if len(A) >= 3 and A[0] == 'togli': togli(A[1], A[2], A[3] if len(A) > 3 else None)
    elif len(A) >= 3 and A[0] == 'nastro':
        kw = {k: float(v) for k, v in (t.split('=', 1) for t in A[3:])}; bad = set(kw) - {'semis', 'tilt', 'lp', 'hp', 'a0', 'a1', 'ord'}
        if bad: sys.exit('知らない指定: %s' % ' '.join(sorted(bad)))
        nastro(A[1], A[2], **kw)
    elif len(A) >= 2 and A[0] == 'conta':
        for p in A[1:]: conta(p)
    else: print(__doc__)
