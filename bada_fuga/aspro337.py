# -*- coding: utf-8 -*-
"""きつい音と、金属の高い音を量る道具 (Requiem BADA — Tablet Sessions CCCXXXVII · Ritagli limpidi)。曲の音は作らない。量るだけ (prova だけが、確かめ用の音を書く)。

  python3 aspro337.py misura <wav> <出す npz> [名前 [細い山の一覧を出す npy]]   1 秒ごとに量る
  python3 aspro337.py righe <名前=npz> ...                                       小節 (4 秒) ごとに線を当てて、きれいな小節の続きを出す
  python3 aspro337.py tagli <楽譜 json> <曲の npz> [名前=元の音の npz ...]        曲を、切り取りごとに、元の音の小節の区切りで量り直す
  python3 aspro337.py monti <npy> [始まりの秒 終わりの秒]                        細い山の一覧をまとめる (高さ、音名、長さ、強さ)
  python3 aspro337.py prova <出すフォルダ>                                       確かめ用の音を 7 つ作って、量る (下の「確かめ」の数字が出る)

量るもの (こま 4096 標本 = 93 ms、23 ms おき。左右の強さの平均。44.1 kHz の wav):
  tot   全体の強さ (dB)
  la    A 特性の重みを付けた強さ (dB。耳に聞こえる大きさの粗い目安)
  b0〜b6  帯ごとの強さ (dB): 60-250、250-500、500-1k、1k-2k、2k-4k、4k-8k、8k-16k Hz
  acum  鋭さ (DIN 45692 の式を簡単にしたもの。24 の帯 (Bark) の強さに A 特性の重みを付けて、0.23 乗を大きさとし、高い帯ほど重く数える。
        1 kHz の狭い雑音で 1.01、桃色の雑音で 2.34。高い帯が強いほど大きい。耳のかくし合い (マスキング) は入れていない)
  ring  1.8〜9 kHz に、0.35 秒より長く、動かずに残る細い山の強さの合計 (dB)。細い山 = まわり (1/3 オクターヴの幅でならした dB の値) より 12 dB 以上高い山。
        全体より 55 dB より下の山は数えない。動かない = 高さが 1 点 (10.8 Hz) より大きくずれない。ゆれる音 (±60 Hz、6 Hz) や、0.2 秒の短い音は、数えない
  nring そういう山の数
  att   4〜12 kHz の、急な立ち上がりの強さ (dB。93 ms 前の 2 倍を超えた分。1 秒の中のいちばん強い所)

線 (どれも私が決めた。基準 = G = 195 Hz の版の 16〜204 秒。光輪の声とトラック 18 だけの所):
  鋭さ   1.21 acum より上の小節 → きつい (基準の所のいちばん高い小節は 1.203)
  当たり 小節の A 特性の強さの −21.0 dB より上 → きつい (基準の所のいちばん高い小節は −21.7。線は、その 0.7 dB 上)
  細い山 小節の A 特性の強さの −20.5 dB より上 → 金属の高い音 (基準の所のいちばん高い小節は −21.0。線は、その 0.5 dB 上)
  「基準の所のいちばん高い小節」は、こまの切り方を 6 通りに変えた中の最大 (環境変数 SALTA = 頭を飛ばす標本の数。0・256・341・512・683・768)。
  同じ小節でも、こまの切り方で、当たりは 0.9 dB まで、細い山は 1.2 dB まで変わる (鋭さは 0.001 より小さい)。線のすぐ下の小節は、切り方しだいで線を超える

確かめ (prova が作る音で):
  1 kHz の狭い雑音 −20 dB → 全体 −19.98、A 特性 −19.99、鋭さ 1.013        桃色の雑音 → 細い山 0 個、鋭さ 2.339
  桃色の雑音 + 3 kHz の動かない正弦波 −40 dB → 細い山 1 個、−39.4 dB (雑音の床の分 0.6 dB 高い)
  同じ正弦波を ±60 Hz、6 Hz でゆらす → 0 個        0.2 秒だけ鳴らす → 0 個        200 Hz ののこぎり波 → 36 個、−32.8 dB (計算 −32.9 dB)
  4〜8 kHz の雑音 −40 dB → 4-8 kHz の帯 −40.1 dB
"""
import sys, os, json
import numpy as np

BAR = 4                                                             # 1 小節 = 4 秒 (♩=60、4 拍)
L_AC, L_AT, L_RG = 1.21, -21.0, -20.5                               # 線: 鋭さ (acum)、当たり (dB)、細い山 (dB)
BANDS = [(60, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]
BARK = [20, 100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 12000, 15500]
db = lambda v: 10 * np.log10(np.asarray(v, dtype=np.float64) + 1e-20)


def misura(p, out, nome=None, monti=None, zitto=False):
    """wav を 1 秒ごとに量って、npz に書く"""
    import soundfile as sf, scipy.signal as sg, scipy.ndimage as ni
    nome = nome or p.split('/')[-1]; FS = sf.info(p).samplerate; N, HOP = 4096, 1024; FPS = FS / HOP
    win = sg.get_window('hann', N); wn = (win ** 2).sum(); f = np.fft.rfftfreq(N, 1.0 / FS)
    ra = 12194.0 ** 2 * f ** 4 / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194.0 ** 2) + 1e-30); AW = (ra * 10 ** (2.0 / 20)) ** 2
    bidx = [(np.searchsorted(f, a), np.searchsorted(f, b)) for a, b in BANDS]; kidx = [(np.searchsorted(f, BARK[i]), np.searchsorted(f, BARK[i + 1])) for i in range(24)]
    z = np.arange(24) + 0.5; gz = np.where(z < 15.8, 1.0, 0.15 * np.exp(0.42 * (z - 15.8)) + 0.85)
    k0, k1 = np.searchsorted(f, 1800.0), np.searchsorted(f, 9000.0); kA, kB = np.searchsorted(f, 1200.0), np.searchsorted(f, 11500.0)
    def floor_db(LdB):                                              # 細い山のまわりの床: 1/3 オクターヴの幅で、dB の値をならしたもの (細い山 1 つでは、ほとんど上がらない)。幅は、帯を 5 つに分けて決める
        F = np.empty((k1 - k0, LdB.shape[1]))
        for lo, hi_ in ((1800, 2500), (2500, 3500), (3500, 5000), (5000, 7000), (7000, 9000)):
            a, b = np.searchsorted(f, lo), np.searchsorted(f, hi_); b = min(b, k1); w = int(round(0.5 * (lo + hi_) * (2 ** (1 / 6.0) - 2 ** (-1 / 6.0)) / f[1])) | 1
            F[a - k0:b - k0] = ni.uniform_filter1d(LdB, w, axis=0, mode='nearest')[a - kA:b - kA]
        return F
    PP = []
    with sf.SoundFile(p) as fh:
        BL = FS * 60; buf = np.zeros((0, fh.channels)); fh.seek(int(os.environ.get('SALTA', '0')))      # SALTA = 頭を飛ばす標本の数 (こまの切り方のゆらぎを量る時)
        while True:
            x = fh.read(BL, dtype='float64', always_2d=True)
            if len(x) == 0: break
            buf = np.concatenate([buf, x]); nfr = (len(buf) - N) // HOP + 1
            if nfr <= 0: continue
            P = 0
            for c in range(buf.shape[1]):
                fr = np.lib.stride_tricks.sliding_window_view(buf[:, c], N)[::HOP][:nfr]; P = P + np.abs(np.fft.rfft(fr * win, axis=1)) ** 2
            P = (P / buf.shape[1] / wn / N * 4).T                   # 周波数 × こま。足して 2 で割ると、1 標本あたりの強さ (二乗の平均) になる尺度
            PP.append(P.astype(np.float32)); buf = buf[nfr * HOP:]
    P = np.concatenate(PP, axis=1); del PP; T = P.shape[1]; P[0] *= 0.5; P[-1] *= 0.5      # 両端の点 (0 Hz といちばん上) は、半分だけ数える
    tot = P.sum(0) / 2; la = (P * AW[:, None]).sum(0) / 2
    bands = [P[a:b].sum(0) / 2 for a, b in bidx]
    E = np.stack([(P[a:b] * AW[a:b, None]).sum(0) for a, b in kidx]); Nz = (E + 1e-12) ** 0.23; acum = 0.11 * (Nz * (gz * z)[:, None]).sum(0) / (Nz.sum(0) + 1e-30)   # A 特性の重みを付けてから (聞こえにくい低い音を、大きさに数えすぎない)
    loud = Nz.sum(0)
    # 高い所の細い山: 0.23 秒でならしてから、床と比べる
    PhW = ni.uniform_filter1d(P[kA:kB].astype(np.float64), 10, axis=1, mode='nearest'); LdB = 10 * np.log10(PhW + 1e-20); Fl = floor_db(LdB); Ph = PhW[k0 - kA:k1 - kA]; Ld = LdB[k0 - kA:k1 - kA]; del PhW, LdB
    prom = (Ld - Fl) >= 12.0; loc = (Ph >= np.roll(Ph, 1, 0)) & (Ph >= np.roll(Ph, -1, 0)); pk = prom & loc
    pk = pk & (Ph > (tot[None, :] * 10 ** (-5.5)))                  # 全体より 55 dB より下の山は数えない
    wide = ni.maximum_filter(pk, size=(3, 1))                       # 高さが 1 点ずれても、同じ山と数える
    run = ni.uniform_filter1d(wide.astype(np.float32), 15, axis=1, mode='constant') > 0.93   # 15 こま (0.35 秒) 続く
    keep = pk & ni.maximum_filter(run, size=(1, 15))                # 続いた山に入る点だけ
    ringp = np.zeros(T)
    for d in (-2, -1, 0, 1, 2): ringp += (np.roll(keep, d, 0) * Ph).sum(0)
    ringp /= 2                                                      # 山のまわり 5 点の和は、正弦波の強さ (二乗の平均) の 2 倍になる尺度
    nring = keep.sum(0)
    if monti:                                                       # 細い山の一覧を出す (高さ、始まり、長さ、強さ)。ここの強さは、山のてっぺんの点だけから出す粗い値 (並べる時の目安)
        lab, nl = ni.label(ni.maximum_filter(keep, size=(3, 1)), structure=np.ones((3, 3))); rows = []
        for i, sl in enumerate(ni.find_objects(lab)):
            m = (lab[sl] == i + 1) & keep[sl]; pw = (Ph[sl] * m); w = pw.sum(1); fq = (f[k0 + sl[0].start:k0 + sl[0].stop] * w).sum() / (w.sum() + 1e-30); cols = m.any(0)
            rows.append((fq, sl[1].start / FPS, cols.sum() / FPS, 10 * np.log10(pw.sum(0)[cols].mean() * 1.5 / 2 + 1e-20)))
        np.save(monti, np.array(rows))
    hi = P[np.searchsorted(f, 4000.0):np.searchsorted(f, 12000.0)].astype(np.float64); fl = np.maximum(hi[:, 4:] - hi[:, :-4] * 2.0, 0).sum(0) / 2; att = np.concatenate([np.zeros(4), fl])
    sec = int(T / FPS)
    def agg(v, how='mean'):
        r = np.empty(sec)
        for s in range(sec):
            a, b = int(s * FPS), int((s + 1) * FPS); r[s] = v[a:b].mean() if how == 'mean' else v[a:b].max()
        return r
    R = dict(tot=db(agg(tot)), la=db(agg(la)), ring=db(agg(ringp)), nring=agg(nring.astype(float)), att=db(agg(att, 'max')))
    for i, b in enumerate(bands): R['b%d' % i] = db(agg(b))
    R['acum'] = agg(acum * loud) / (agg(loud) + 1e-30)              # 大きさで重みを付けた平均
    np.savez(out, **R, bande=np.array(BANDS))
    if zitto: return
    on = R['tot'] > R['tot'].max() - 35
    q = lambda v: '%.1f / %.1f / %.1f' % tuple(np.percentile(v[on], [10, 50, 90]))
    print('%s: %d 秒 (鳴っている %d 秒)  全体 %.1f dB  A 特性 %.1f dB' % (nome, sec, on.sum(), db(tot.mean()), db(la.mean())))
    print('   (10/50/90%%。帯と山と当たりは、A 特性の強さとの差) 鋭さ acum: %s | 2-4k: %s | 4-8k: %s | 細い山: %s | 細い山の数: %s | 当たり: %s' % (q(R['acum']), q(R['b4'] - R['la']), q(R['b5'] - R['la']), q(R['ring'] - R['la']), q(R['nring']), q(R['att'] - R['la'])))


def battuta(d, a):
    """a 秒から 4 秒の小節の値 (d = misura の npz)"""
    pw = lambda k: 10 ** (d[k][a:a + BAR] / 10.0); la = pw('la'); L = db(la.mean())
    return dict(la=float(L), acum=float((d['acum'][a:a + BAR] * la).sum() / (la.sum() + 1e-30)), att=float(d['att'][a:a + BAR].max() - L), ring=float(max(db(pw('ring').mean()) - L, -99.0)),
                nring=float(d['nring'][a:a + BAR].mean()), h24=float(db(pw('b4').mean()) - L), h48=float(db(pw('b5').mean()) - L), tot=float(db(pw('tot').mean())))

def giudica(d):
    """小節ごとの値と、線を超えたかどうか。音のある小節 = A 特性の強さが −45 dB より上"""
    n = len(d['tot']) // BAR; r = [battuta(d, i * BAR) for i in range(n)]; r = {k: np.array([x[k] for x in r]) for k in r[0]}
    on = r['la'] > -45; c = {'鋭さ': (r['acum'] > L_AC) & on, '当たり': (r['att'] > L_AT) & on, '細い山': (r['ring'] > L_RG) & on}
    return r, on, c['鋭さ'] | c['当たり'] | c['細い山'], c

def tratti(ok):
    out = []; s = None
    for i, v in enumerate(list(ok) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i)); s = None
    return out

def righe(args):
    for a in args:
        nm, p = a.rsplit('=', 1); d = np.load(p); r, on, bad, c = giudica(d); ok = on & ~bad
        print('== %s: 音のある %d 小節のうち、きれい %d 小節 (%.0f%%)。線を超えた小節: 鋭さ %d、当たり %d、細い山 %d (重なりあり)' % (nm, on.sum(), ok.sum(), 100.0 * ok.sum() / on.sum(), c['鋭さ'].sum(), c['当たり'].sum(), c['細い山'].sum()))
        for i0 in range(0, len(on), 60):
            print('   小節 %3d〜 ' % i0 + ''.join(' ' if not on[i] else ('.' if ok[i] else ('#' if (c['鋭さ'][i] or c['当たり'][i]) and c['細い山'][i] else ('k' if c['鋭さ'][i] or c['当たり'][i] else 'm'))) for i in range(i0, min(i0 + 60, len(on)))))
        print('   (. きれい、k きつい、m 金属の高い音、# 両方、空白 = 音なし)   きれいな続き (4 小節より長いもの。小節 = 秒 ÷ 4): ' + ' '.join('%d-%d' % (a_, b_ - 1) for a_, b_ in tratti(ok) if b_ - a_ >= 4))

def tagli(score, pezzo, args):
    d = json.load(open(score)); z = np.load(pezzo); SRC = {a.rsplit('=', 1)[0]: np.load(a.rsplit('=', 1)[1]) for a in args}
    E = [e for e in d['extras'] if e['v'] == 'REC']; tot = bad = 0
    for e in E:
        k = e['rid'][:-4]; off = int(round(e['off'] - e['t'])); s0 = int(e['off'] // BAR) * BAR; rows = []                  # 元の音の秒 = 曲の秒 + off。切り取りの頭が入る小節から
        for s in range(s0, int(e['off'] + e['d']) - BAR + 1, BAR):                                                            # 元の音の小節
            b = battuta(z, s - off)
            if b['la'] < -45: continue
            fl = (b['acum'] > L_AC, b['att'] > L_AT, b['ring'] > L_RG); rows.append((s, s - off, b, fl, battuta(SRC[k], s) if k in SRC else None)); tot += 1; bad += any(fl)
        if not rows: continue                                       # 切り取りの全部が −45 dB より小さい時
        mx = lambda key, j=2: max(r[j][key] for r in rows)
        print('%-5s 元の音 %3d〜%3d 秒 → 曲 %3d〜%3d 秒: %2d 小節。いちばん高い小節: 鋭さ %.3f、当たり %.1f、細い山 %.1f%s | 線を超えた小節 %d' % (k, s0, rows[-1][0] + BAR, s0 - off, rows[-1][1] + BAR, len(rows), mx('acum'), mx('att'), mx('ring'),
              ' (元の音では %.3f、%.1f、%.1f)' % (mx('acum', 4), mx('att', 4), mx('ring', 4)) if k in SRC else '', sum(any(r[3]) for r in rows)))
        for r in rows:
            if any(r[3]): print('      曲の %d 秒 (元の音の %d 秒): 鋭さ %.3f%s 当たり %.1f%s 細い山 %.1f%s' % (r[1], r[0], r[2]['acum'], '*' if r[3][0] else '', r[2]['att'], '*' if r[3][1] else '', r[2]['ring'], '*' if r[3][2] else ''))
    print('量った小節 %d、線を超えた小節 %d (線: 鋭さ %.2f、当たり %.1f、細い山 %.1f)' % (tot, bad, L_AC, L_AT, L_RG))

def monti(p, t0=0.0, t1=1e9, dmin=1.0):
    r = np.load(p)
    if r.size == 0: print('山なし'); return
    NOMI = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    def nota(fq, la=437.76):                                        # G3 = 195.00 Hz の格子 (4A = 437.76 Hz) での音名と、ずれ (セント)
        m = 69 + 12 * np.log2(fq / la); k = int(round(m)); return '%s%d%+3.0f' % (NOMI[k % 12], k // 12 - 1, 100 * (m - k))
    r = r[(r[:, 1] >= t0) & (r[:, 1] < t1)]
    print('山の数 %d、長さの合計 %.0f 秒。長さ (10/50/90%%): %.2f / %.2f / %.2f 秒' % ((len(r), r[:, 2].sum()) + tuple(np.percentile(r[:, 2], [10, 50, 90]))))
    e = [1800, 2200, 2700, 3300, 4000, 5000, 6500, 9000]
    for a, b in zip(e[:-1], e[1:]):
        q = r[(r[:, 0] >= a) & (r[:, 0] < b)]
        if len(q): print('  %4d〜%4d Hz: %4d 個、合計 %6.1f 秒、強さの平均 %.1f dB' % (a, b, len(q), q[:, 2].sum(), 10 * np.log10((10 ** (q[:, 3] / 10) * q[:, 2]).sum() / q[:, 2].sum())))
    L = r[r[:, 2] >= dmin]; L = L[np.argsort(-(10 ** (L[:, 3] / 10) * L[:, 2]))][:28]
    print('  強くて長い山 (高さ Hz、音名とずれ、始まりの秒、長さ、強さ dB):')
    for fq, st, du, lv in L[np.argsort(L[:, 1])]: print('    %7.1f Hz %-8s %7.1f 秒から %5.2f 秒  %6.1f dB' % (fq, nota(fq), st, du, lv))

def prova(out):
    """確かめ用の音 (20 秒ずつ) を作って、量る"""
    import soundfile as sf, scipy.signal as sg
    FS = 44100; rng = np.random.default_rng(337); n = FS * 20; t = np.arange(n) / FS
    bp = lambda x, lo, hi: sg.sosfiltfilt(sg.butter(6, [lo, hi], 'band', fs=FS, output='sos'), x)
    norm = lambda x, d: x * 10 ** (d / 20.0) / np.sqrt(np.mean(x ** 2))
    w = rng.standard_normal(n); X = np.fft.rfft(w); X[1:] /= np.sqrt(np.fft.rfftfreq(n, 1.0 / FS)[1:]); X[0] = 0; rosa = norm(np.fft.irfft(X, n), -20); s3 = norm(np.sin(2 * np.pi * 3000 * t), -40)
    T = [('n1k', '1 kHz の狭い雑音 (920〜1080 Hz) −20 dB', norm(bp(w, 920, 1080), -20)),
         ('rosa', '桃色の雑音 −20 dB', rosa),
         ('rosa_3k', '桃色の雑音 + 3 kHz の動かない正弦波 −40 dB', rosa + s3),
         ('rosa_3k_vib', '桃色の雑音 + ±60 Hz、6 Hz でゆれる 3 kHz の正弦波 −40 dB', rosa + norm(np.sin(2 * np.pi * 3000 * t + 10.0 * np.sin(2 * np.pi * 6 * t)), -40)),
         ('rosa_3k_corto', '桃色の雑音 + 1 秒おきに 0.2 秒だけ鳴る 3 kHz の正弦波', rosa + s3 * (np.mod(t, 1.0) < 0.2)),
         ('sega200', '200 Hz ののこぎり波 −20 dB', norm(sum(np.sin(2 * np.pi * 200 * k * t) / k for k in range(1, 100)), -20)),
         ('rosa_48', '250〜500 Hz の雑音 −20 dB + 4〜8 kHz の雑音 −40 dB', norm(bp(w, 250, 500), -20) + norm(bp(rng.standard_normal(n), 4000, 8000), -40))]
    for k, nm, x in T:
        sf.write('%s/%s.wav' % (out, k), x, FS, subtype='PCM_24'); misura('%s/%s.wav' % (out, k), '%s/%s.npz' % (out, k), zitto=True); d = np.load('%s/%s.npz' % (out, k)); m = slice(2, 18)
        pw = lambda key: float(db((10 ** (d[key][m] / 10.0)).mean()))
        print('%-14s %s\n               全体 %.2f dB、A 特性 %.2f dB、鋭さ %.3f、4-8 kHz の帯 %.2f dB、細い山 %.1f 個 %.2f dB' % (k, nm, pw('tot'), pw('la'), d['acum'][m].mean(), pw('b5'), d['nring'][m].mean(), max(pw('ring'), -99.0)))

if __name__ == '__main__':
    A = sys.argv[1:]
    if len(A) >= 3 and A[0] == 'misura': misura(*A[1:5])
    elif len(A) >= 2 and A[0] == 'righe': righe(A[1:])
    elif len(A) >= 3 and A[0] == 'tagli': tagli(A[1], A[2], A[3:])
    elif len(A) >= 2 and A[0] == 'monti': monti(A[1], *[float(v) for v in A[2:4]])
    elif len(A) >= 2 and A[0] == 'prova': prova(A[1])
    else: sys.exit(__doc__)
