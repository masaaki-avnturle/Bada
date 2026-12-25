#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""録音の調律のずれを、A4 = 440 Hz の基準で量る (CCCXXXIV の A4 の版と G3 の版で、歌の段の下の音を、歌の高さの基準に合わせるため)。
  量り方: 録音を 22.05 kHz のモノラルにして、0.74 秒の窓で部分音の山を拾う (70〜1000 Hz。山の頂は、前後の 3 点から放物線で読む)。
          山ごとに、A4 = 440 Hz の半音の格子からのずれ (−50〜+50 セント) を出す。下に 3 分の 1・5 分の 1・7 分の 1 の山がある山は、数えない
          (その音の 3 番・5 番・7 番の倍音は、格子から +2・−14・−31 セントの所にあるので)。
          ずれを、山の高さで重みを付けて、100 セントの輪の上に積む。いちばん高い所 (幅 3 セントでならした山) を、調律のずれとする。
          「まとまり」は、輪の上の重心の長さ (0〜1)。1 に近いほど、ずれがそろっている。小さい時は、調律が 1 つに決まらない録音
  確かめ: 作った音 (ずれ 0・+7・−12・−31・+45 セント) は、そのとおりに読めた。弦の硬さのある音 (+4) は +4.2、ビブラートのある音 (+10) は +9.8
  量った値 (セント。かっこの中は、まとまり):
          曲に使う所だけ   トラック 18 (0.5〜84 秒) +10.5 (0.25。ずれがそろっていない録音)、ドローンの写し t332_d (26〜229 秒) −1.8 (0.73)、トラック 8 (0.5〜98 秒) +0.2 (0.75)、トラック 14 (0.5〜45.4 秒) +8.2 (0.92)
          録音の全体       00088 のギター (歌声を取り出した残り) +3.5 (0.35)、00087 のギター +2.2 (0.23)、12/18 の鍵盤 −1.8 (0.92)
  使ったのは、歌の段のトラック 18 とドローンだけ (compose_tablet334.py の CENT。テープのように、速さごと移す)。ギターと鍵盤は弾いた音のまま、歌のいない段も移していない
  使い方: python accorda.py <wav> [始まりの秒 終わりの秒] [<wav> ...]
          python accorda.py copia <元の wav> <写しの wav> <セント>      # テープの写し: 速さごと、高さをそのセントだけ移す (CCCXXXV の G3 の版と 45 Hz の G の版で使う)
"""
import sys
import numpy as np, soundfile as sf

def peaks(y, sr, fmin=70.0, fmax=1000.0, n_fft=16384, hop=4096):
    """部分音の山 → (ずれ セント, 重み, 周波数 Hz)。y は 22.05 kHz のモノラル"""
    import librosa
    S = np.abs(librosa.stft(y.astype(np.float32), n_fft=n_fft, hop_length=hop)); fr = np.arange(S.shape[0]) * sr / n_fft
    lo, hi = int(np.searchsorted(fr, fmin)), int(np.searchsorted(fr, fmax)); top = S[lo:hi].max() + 1e-12; D, W, F = [], [], []
    for j in range(S.shape[1]):
        c = S[:, j]; b = c[lo:hi]; m = b.max()
        if m < 0.03 * top: continue                                                                      # 静かなこま (いちばん大きいこまの 30 dB 下) は数えない
        k = np.where((b[2:-2] > b[1:-3]) & (b[2:-2] > b[3:-1]) & (b[2:-2] > b[:-4]) & (b[2:-2] > b[4:]) & (b[2:-2] > 0.1 * m))[0] + lo + 2
        if not len(k): continue
        al, be, ga = np.log(c[k - 1] + 1e-12), np.log(c[k] + 1e-12), np.log(c[k + 1] + 1e-12); f = (k + 0.5 * (al - ga) / (al - 2 * be + ga - 1e-12)) * sr / n_fft; a = c[k]
        keep = np.ones(len(k), bool)
        for h in (3.0, 5.0, 7.0):                                                                        # 下の音の 3 番・5 番・7 番の倍音は外す
            for i in range(len(k)):
                q = np.abs(f - f[i] / h) < 0.012 * f[i] / h
                if q.any() and a[q].max() > 0.3 * a[i]: keep[i] = False
        m_ = 1200.0 * np.log2(f[keep] / 440.0); D.extend(((m_ + 50.0) % 100.0) - 50.0); W.extend(a[keep]); F.extend(f[keep])
    return np.array(D), np.array(W), np.array(F)

def offset(D, W):
    """ずれの山の位置 (セント)、まとまり (0〜1)、重心の位置 (セント)"""
    if not len(D): return 0.0, 0.0, 0.0
    g = np.arange(-50.0, 50.0, 0.25); d = ((g[:, None] - D[None, :] + 50.0) % 100.0) - 50.0; dens = (np.exp(-0.5 * (d / 3.0) ** 2) * W[None, :]).sum(1)
    z = (W * np.exp(2j * np.pi * D / 100.0)).sum() / W.sum()
    return float(g[dens.argmax()]), float(abs(z)), float(np.angle(z) * 100.0 / (2 * np.pi))

def measure(path, a=None, b=None):
    import librosa
    x, sr = sf.read(path, always_2d=True, dtype='float32'); x = x.mean(1)
    if a is not None: x = x[int(a * sr):int(b * sr)]
    y = librosa.resample(x, orig_sr=sr, target_sr=22050); D, W, F = peaks(y, 22050); mode, r, mean = offset(D, W)
    h, _ = np.histogram(D, bins=np.arange(-50, 51, 10), weights=W); h = 100 * h / max(h.sum(), 1e-12)
    return mode, r, mean, h, len(D)

def copia(src, dst, cents):
    """テープの写し: 速さごと、高さを cents セントだけ移す (標本の取り直しは soxr の VHQ)。長さは 2^(−cents/1200) 倍になる"""
    import soxr
    x, sr = sf.read(src, always_2d=True, dtype='float32'); r = 2.0 ** (cents / 1200.0)
    y = soxr.resample(x, sr * r, sr, quality='VHQ').astype(np.float32); sf.write(dst, y, sr, subtype='FLOAT')
    print('%s → %s: %+.2f セント (速さ %.6f 倍)、%.3f 秒 → %.3f 秒' % (src.split('/')[-1], dst.split('/')[-1], cents, r, len(x) / sr, len(y) / sr))

if __name__ == '__main__':
    if len(sys.argv) == 5 and sys.argv[1] == 'copia': copia(sys.argv[2], sys.argv[3], float(sys.argv[4])); sys.exit(0)
    args = [q for q in sys.argv[1:] if q != 'measure']; i = 0
    if not args: print(__doc__)
    while i < len(args):
        p = args[i]; i += 1; a = b = None
        if i + 1 < len(args) and args[i].replace('.', '', 1).isdigit(): a, b = float(args[i]), float(args[i + 1]); i += 2
        mode, r, mean, h, n = measure(p, a, b)
        print('%-22s%s 調律のずれ %+5.1f セント (重心 %+5.1f、まとまり %.2f、山 %d 個) | ずれの分布 −50〜+50 (10 セントずつ、%%): %s' % (
            p.split('/')[-1][:22], '' if a is None else ' %g〜%g 秒' % (a, b), mode, mean, r, n, ' '.join('%2.0f' % v for v in h)))
