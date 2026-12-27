#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ゼウスの声と女神様の声 (Requiem BADA — Tablet Sessions CCCXXXVIII)。195 Hz と 437 Hz の比で、2 つの声を作る
  python make_voice338.py centro <声の wav>                                   声の高さの中心を量る (量るだけ)
  python make_voice338.py zeus <拾い直した声の wav> <出すゼウスの声の wav>      ゼウスの声: 高さの中心を量って、テープのように (速さごと) 少しだけ移して、中心を 195.0 Hz に置く
  python make_voice338.py dea <拾い直した声の wav> <出す女神様の声の wav>        女神様の声: 同じ声を、437 ÷ 195 倍の高さで鳴らし直して、ゼウスの声と同じだけテープのように移す (中心 437.0 Hz)
  ゼウスの声 = tablet209 の録音の声 (光輪の声。G3 に調律した声 + 5 度上 + 1 オクターヴ上、3.5 秒の残響)。声の形は何も変えない。テープの写しだけ (accorda.py の copia。標本の取り直しは soxr の VHQ)
  女神様の声 = ゼウスの声の高さの動きを、そのまま 437 ÷ 195 = 2.241 倍 (長 9 度) の所で鳴らし直した声。言葉と速さは、ゼウスの声のまま (時間は動かさない)
    1. 高さの読み = harvest (70〜600 Hz、5 ms おき)。録音の声は 3 声と残響の混ざった音なので、読める枠は 4 分の 1 ほど
       読みの中央の 0.62 倍より下 (3 声の共通の基音 = 1 オクターヴ下の読み) と、1.6 倍より上は使わない。中央の 1.28 倍より上の読みは、5 度上の声の読みとして、1.5 で割る
       声の高さの中心 = 使える枠の読みの中央。同じ声でも、標本の切り方で ±1 Hz ほど変わる (拾い直した声 195.8 Hz、その 8.84 セント下の写し 196.2 Hz)
    2. 高さの動き = 読めた枠を、対数の高さでまっすぐつないで、0.12 秒の幅でならす。高さを止めない (止めた声は、ブーと鳴る)。その 437 ÷ 195 倍が、女神様の声の高さ
       読めない間が 1 秒より長い所 (合わせて 87 秒。いちばん長い間は 3.2 秒) は、前後の読みをまっすぐつないだ線になる。高さは動くが、細かいゆれは無い
       量った動き: 1 秒の窓の中の高さの幅は、5/25/50/75% で 47 / 110 / 179 / 291 セント。2 秒の窓で幅が 20 セントより小さい所は、声のある間に 1 か所 (声の 141.0〜143.7 秒)
       ゼウスの声と女神様の声は、同じ読みから作って、同じだけテープのように移す (読み直さない。読み直すと、±1 Hz ほどのゆらぎが入る)
    3. 鳴らし直し = WORLD (pyworld.synthesize)。音色の動き (46 ms の窓の強さの形を 600 Hz の幅でならしたもの) はゼウスの声から写す。声の形 (フォルマント) は動かさない
       いつも有声で鳴らす (子音の雑音は作らない)。高い所ほど息の音を混ぜる (make_voice335.py の APER)
    4. きつい高い所を丸める = TILT_HZ (700 Hz) より上を、1 オクターヴごとに TILT_DB (6 dB) 下げる
    5. 大きさは、ゼウスの声と同じ rms に合わせる (曲の中のつまみで、後ろへ下げる)
  曲に使う前に、2 つの声とも limpido338.py togli に通す (1.8〜9 kHz に動かずに残る細い山を下げる)
  量った値は README (耳では確かめていない)
  環境変数: FORMANTE (1.0)、TILT_HZ (700)、TILT_DB (6)、SIGMA (0.12 秒)、SOFFIO (1.0)、T0・T1 (声のある所。長さ 200 秒の声で 5・196 秒)
"""
import sys, os
import numpy as np
import make_voice335 as mv
E = lambda k, d: float(os.environ.get(k, d))
FORM, TILT_HZ, TILT_DB, SIGMA, SOFFIO = E('FORMANTE', '1.0'), E('TILT_HZ', '700'), E('TILT_DB', '6'), E('SIGMA', '0.12'), E('SOFFIO', '1.0')
FS, FP, NFFT = mv.FS, mv.FP, mv.NFFT
ZEUS_HZ, DEA_HZ = 195.0, 437.0

def leggi(x):
    import pyworld as pw
    f0, _ = pw.harvest(np.ascontiguousarray(x), FS, f0_floor=70.0, f0_ceil=600.0, frame_period=FP); return f0

def centro(f0, t0=None, t1=None):
    """高さの読みから、使える枠と、声の高さの中心 (使える枠の中央) を出す。返すのは: 中心 Hz、直した読み、使える枠の印、5 度上の読みとして割った枠の数"""
    t = np.arange(len(f0)) * FP / 1000.0; dentro = (t >= (t0 if t0 is not None else 0.0)) & (t <= (t1 if t1 is not None else t[-1])); g = f0.astype(np.float64).copy(); v = g > 0
    med = float(np.median(g[v & dentro])); alto = v & (g > med * 1.28) & (g < med * 1.6); g[alto] /= 1.5                       # 5 度上の声の読み
    ok = v & (g > med * 0.62) & (g < med * 1.28)
    for _ in range(3): med = float(np.median(g[ok & dentro])); ok = v & (g > med * 0.62) & (g < med * 1.28)
    return float(np.median(g[ok & dentro])), g, ok, int(alto.sum())

def contorno(g, ok, m):
    """読めた枠をつないで、ならした高さの動き (中心 m からの、対数のずれ)"""
    i = np.flatnonzero(ok); c = np.interp(np.arange(len(g)), i, np.log2(g[i] / m)); n = SIGMA / (FP / 1000.0)
    k = np.exp(-0.5 * (np.arange(-int(4 * n), int(4 * n) + 1) / n) ** 2); k /= k.sum()
    return np.convolve(np.pad(c, len(k) // 2, mode='edge'), k, 'valid')

if __name__ == '__main__':
    import soundfile as sf, scipy.signal as sg, pyworld as pw
    A = sys.argv[1:]
    def apri(p):
        x, sr = sf.read(p, always_2d=True, dtype='float64'); assert sr == FS; x = x.mean(1); dur = len(x) / float(FS); return x, dur, E('T0', str(5.0 * dur / 200.0)), E('T1', str(196.0 * dur / 200.0))
    def dire(p, x, f0, m, g, ok, na):
        v = f0 > 0
        print('%s: %.1f 秒。高さの読めた枠 %.1f 秒 (読みの中央 %.2f Hz)。使える枠 %.1f 秒 (5 度上の読みとして 1.5 で割った枠 %.1f 秒)。声の高さの中心 %.2f Hz' % (os.path.basename(p), len(x) / float(FS), v.sum() * FP / 1000.0,
              np.median(f0[v]), ok.sum() * FP / 1000.0, na * FP / 1000.0, m))
        print('   使える枠の読み (Hz) 5/25/50/75/95%: ' + ' / '.join('%.1f' % q for q in np.percentile(g[ok], [5, 25, 50, 75, 95])))
    if len(A) >= 2 and A[0] == 'centro':
        x, dur, t0, t1 = apri(A[1]); f0 = leggi(x); m, g, ok, na = centro(f0, t0, t1); dire(A[1], x, f0, m, g, ok, na)
    elif len(A) >= 3 and A[0] == 'zeus':
        import accorda
        x, dur, t0, t1 = apri(A[1]); f0 = leggi(x); m, g, ok, na = centro(f0, t0, t1); dire(A[1], x, f0, m, g, ok, na); cents = 1200.0 * np.log2(ZEUS_HZ / m); accorda.copia(A[1], A[2], cents)
        print('%s: テープのように %+.2f セント移した (速さ %.4f 倍、長さ %.4f 倍 = %.1f 秒)。声の高さの中心 %.2f → %.1f Hz' % (os.path.basename(A[2]), cents, ZEUS_HZ / m, m / ZEUS_HZ, sf.info(A[2]).duration, m, ZEUS_HZ))
    elif len(A) >= 3 and A[0] == 'dea':
        import accorda
        x, dur, t0, t1 = apri(A[1]); f0 = leggi(x); nfr = len(f0)
        m, g, ok, na = centro(f0, t0, t1); c = contorno(g, ok, m); k = ZEUS_HZ / m; f0n = m * (DEA_HZ / ZEUS_HZ) * 2.0 ** c     # ゼウスの声の高さの動きの、437 ÷ 195 倍。テープの写しの前の高さ
        SP = mv.sposta(mv.forma(x, nfr), FORM); fr = np.arange(NFFT // 2 + 1) * FS / float(NFFT)
        if TILT_HZ > 0: SP = SP * np.where(fr > TILT_HZ, (np.maximum(fr, 1.0) / TILT_HZ) ** (-TILT_DB / 3.0103), 1.0)[None, :]
        AP = np.ascontiguousarray(np.tile(np.sqrt(np.clip(SOFFIO * np.interp(fr, mv.APER[0], mv.APER[1]), 1e-6, 0.98))[None, :], (nfr, 1)))
        y = pw.synthesize(np.ascontiguousarray(f0n), np.ascontiguousarray(SP), AP, FS, FP)[:len(x)]; b_, a_ = sg.butter(2, 35.0 / (FS / 2.0), 'high'); y = sg.lfilter(b_, a_, y)
        rms = lambda q: float(np.sqrt((q ** 2).mean())); y *= rms(x) / (rms(y) + 1e-12); pk = float(np.abs(y).max())
        if pk > 0.98: y *= 0.98 / pk
        tmp = A[2] + '.prima.wav'; sf.write(tmp, np.stack([y, y], 1), FS, subtype='FLOAT'); cents = 1200.0 * np.log2(k); accorda.copia(tmp, A[2], cents); os.remove(tmp)      # ゼウスの声と同じだけ、テープのように移す
        t = np.arange(nfr) * FP / 1000.0; s_ = (t >= t0) & (t <= t1); n05 = int(round(0.5 / (FP / 1000.0))); fz = f0n * k
        mov = np.array([1200.0 * (np.log2(fz[i:i + n05]).max() - np.log2(fz[i:i + n05]).min()) for i in np.flatnonzero(s_)[::n05]])
        print('%s: ゼウスの声の高さの中心 %.2f Hz を %.1f Hz に置くのと同じだけ、テープのように移した (%+.2f セント)。女神様の声の高さ = ゼウスの声の高さ × %.4f (437 ÷ 195)。長さ %.1f 秒' % (os.path.basename(A[2]), m, ZEUS_HZ, cents, DEA_HZ / ZEUS_HZ, sf.info(A[2]).duration))
        print('   作った高さ (Hz): ゼウスの読めた枠 (%.1f 秒) での中央 %.2f、声のある所の全部の枠の中央 %.2f、5〜95%% %.1f〜%.1f。0.5 秒の中の高さの動き (セント) 10/50/90%%: %.0f / %.0f / %.0f。山 %.3f'
              % (ok.sum() * FP / 1000.0, np.median(fz[ok & s_]), np.median(fz[s_]), np.percentile(fz[s_], 5), np.percentile(fz[s_], 95), *np.percentile(mov, [10, 50, 90]), pk))
    else: print(__doc__)
