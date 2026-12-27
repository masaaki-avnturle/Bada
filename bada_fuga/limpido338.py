# -*- coding: utf-8 -*-
"""録音から、金属の高い音を取り除く道具 (Requiem BADA — Tablet Sessions CCCXXXVIII)。速さも高さも変えない。足す音は無い。

  python3 limpido338.py togli <元の wav> <出す wav> [記録 json]     金属の高い音を取り除いた写しを作る
  python3 limpido338.py conta <wav> [wav ...]                         金属の高い音を数える (取り除く前と後を比べる時に)
  python3 limpido338.py prova <出すフォルダ>                          確かめ用の音を作って、取り除いて、量る

金属の高い音 = aspro337.py の「細い山」と同じ決め方:
  1.8〜9 kHz に、0.35 秒より長く、動かずに残る細い山。細い山 = まわり (1/3 オクターヴの幅でならした dB の値) より 12 dB 以上高い山。
  動かない = 高さが 1 点 (10.8 Hz) より大きくずれない。全体より 55 dB より下の山は数えない
  (こま 4096 標本 = 93 ms、23 ms おき。44.1 kHz の wav)
取り除き方:
  見つけた山の、てっぺんの点と、その両隣 2 点ずつ (合わせて 5 点 = 54 Hz の幅) を、山がまわりの床と同じ高さになるまで下げる (FONDO dB だけ床の上に残す。初めの値は 0)。
  下げる量は、山ごと、こまごとに決める (てっぺんと床の差)。上の限りは MAXDB (30 dB)。こまからこまへは、0.07 秒でなめらかに動かす (音の切れ目を作らない)。
  山の無い点、1.8 kHz より下、9 kHz より上は、何もしない (1 倍のまま)。ゆれる音と、ごく短い音 (0.08 秒) は、山に数えないので、そのまま残る。
  強さを 0.23 秒の幅でならしてから山を探すので、強くて細い 0.2 秒の音は、長く見えて、少し下がる (下の「確かめ」の c)。
  強い山を下げると、床が少し下がって、隠れていた弱い山が 12 dB を超えることがある。それで、同じ手順を GIRI 回 (3 回) まで繰り返す
  波に戻す時は、同じ窓を掛けて重ねる (何もしない所は、元の波に戻る。下の「確かめ」)
確かめ (prova が作る音で。数字は README):
  桃色の雑音 + 動かない正弦波 3 本 (2.1・2.9・4.4 kHz) → 3 本とも取り除かれる。雑音は残る
  桃色の雑音 + ゆれる正弦波 (±60 Hz、6 Hz) → 何もしない      桃色の雑音 + 0.2 秒の短い正弦波 → 少し下がる (6 dB ほど)
  桃色の雑音 + 0.08 秒の短い正弦波 → 何もしない      山の無い音 → 元の波と同じ
耳では確かめていない (測定だけ)
"""
import sys, os, json
import numpy as np

N, HOP = 4096, 1024
E = lambda k, d: float(os.environ.get(k, d))
FONDO, MAXDB, GIRI = E('FONDO', '0'), E('MAXDB', '30'), int(E('GIRI', '3'))
F_LO, F_HI = 1800.0, 9000.0
db = lambda v: 10 * np.log10(np.maximum(v, 1e-30))

def _stft(x, win):
    """x (標本 × 段) → こまの並び (段、こま、点)。頭と終わりに N 標本の無音を足して切る"""
    xp = np.concatenate([np.zeros((N, x.shape[1])), x, np.zeros((N + HOP, x.shape[1]))]); nfr = (len(xp) - N) // HOP + 1
    return np.stack([np.fft.rfft(np.lib.stride_tricks.sliding_window_view(xp[:, c], N)[::HOP][:nfr] * win, axis=1) for c in range(x.shape[1])]), len(xp)

def _istft(X, win, n_pad, n):
    y = np.zeros((n_pad, X.shape[0])); w2 = np.zeros(n_pad)
    for c in range(X.shape[0]):
        fr = np.fft.irfft(X[c], N, axis=1) * win
        for j in range(fr.shape[0]): y[j * HOP:j * HOP + N, c] += fr[j]
    for j in range(X.shape[1]): w2[j * HOP:j * HOP + N] += win ** 2
    return (y / np.maximum(w2, 1e-9)[:, None])[N:N + n]

def trova(X, FS):
    """こまの並びから、金属の高い音 (動かずに残る細い山) を見つける。返すのは: 山の点の印 keep (点 × こま。1.8〜9 kHz の中だけ)、その dB の値 Ld、床 Fl、こまごとの山の強さ ringp、全体の強さ tot、A 特性の強さ la、k0"""
    import scipy.signal as sg, scipy.ndimage as ni
    win = sg.get_window('hann', N); wn = (win ** 2).sum(); f = np.fft.rfftfreq(N, 1.0 / FS)
    P = (np.abs(X) ** 2).mean(0).T / wn / N * 4; P[0] *= 0.5; P[-1] *= 0.5; tot = P.sum(0) / 2
    ra = 12194.0 ** 2 * f ** 4 / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194.0 ** 2) + 1e-30); la = (P * ((ra * 10 ** (2.0 / 20)) ** 2)[:, None]).sum(0) / 2
    k0, k1 = np.searchsorted(f, F_LO), np.searchsorted(f, F_HI); kA, kB = np.searchsorted(f, 1200.0), np.searchsorted(f, 11500.0)
    PhW = ni.uniform_filter1d(P[kA:kB].astype(np.float64), 10, axis=1, mode='nearest'); LdB = 10 * np.log10(PhW + 1e-20); Fl = np.empty((k1 - k0, LdB.shape[1]))
    for lo, hi in ((1800, 2500), (2500, 3500), (3500, 5000), (5000, 7000), (7000, 9000)):
        a, b = np.searchsorted(f, lo), min(np.searchsorted(f, hi), k1); w = int(round(0.5 * (lo + hi) * (2 ** (1 / 6.0) - 2 ** (-1 / 6.0)) / f[1])) | 1
        Fl[a - k0:b - k0] = ni.uniform_filter1d(LdB, w, axis=0, mode='nearest')[a - kA:b - kA]
    Ph = PhW[k0 - kA:k1 - kA]; Ld = LdB[k0 - kA:k1 - kA]
    pk = ((Ld - Fl) >= 12.0) & (Ph >= np.roll(Ph, 1, 0)) & (Ph >= np.roll(Ph, -1, 0)) & (Ph > (tot[None, :] * 10 ** (-5.5)))
    run = ni.uniform_filter1d(ni.maximum_filter(pk, size=(3, 1)).astype(np.float32), 15, axis=1, mode='constant') > 0.93
    keep = pk & ni.maximum_filter(run, size=(1, 15)); ringp = np.zeros(P.shape[1])
    for d in (-2, -1, 0, 1, 2): ringp += (np.roll(keep, d, 0) * Ph).sum(0)
    return keep, Ld, Fl, ringp / 2, tot, la, k0

def conta(p, zitto=False):
    """金属の高い音を数える: 山のある時間、1 秒ごとの山の強さ (A 特性の強さとの差)、線 (−20.5 dB) を超える秒"""
    import soundfile as sf, scipy.signal as sg
    x, FS = sf.read(p, always_2d=True, dtype='float64'); win = sg.get_window('hann', N); X, _ = _stft(x, win); keep, Ld, Fl, ringp, tot, la, k0 = trova(X, FS); FPS = FS / float(HOP)
    sec = int(len(x) / FS); r = np.array([db(ringp[int(s * FPS) + 4:int((s + 1) * FPS) + 4].mean()) - db(la[int(s * FPS) + 4:int((s + 1) * FPS) + 4].mean()) for s in range(sec)])   # + 4 = 頭に足した無音 (N 標本) の分
    on = np.array([db(la[int(s * FPS) + 4:int((s + 1) * FPS) + 4].mean()) for s in range(sec)]) > -45
    out = dict(sec=int(on.sum()), con=float((keep.any(0)).sum() / FPS), punti=float(keep.sum() / FPS), sopra=int((on & (r > -20.5)).sum()), mass=float(r[on].max()) if on.any() else -99.0,
               ring=float(db(ringp.mean()) - db(la.mean())), ring_tot=float(db(ringp.mean()) - db(tot.mean())))
    if not zitto:
        print('%s: 音のある %d 秒。金属の高い音のある時間 %.1f 秒 (山の数 × 時間 = %.1f 秒)。山の強さ (A 特性の強さとの差): 全体 %.1f dB、いちばん大きい 1 秒 %.1f dB、線 (−20.5 dB) を超える秒 %d。全体の強さとの差 %.1f dB'
              % (os.path.basename(p), out['sec'], out['con'], out['punti'], out['ring'], out['mass'], out['sopra'], out['ring_tot']))
    return out

def togli(src, dst, rec=None, zitto=False):
    """金属の高い音を取り除いた写しを書く"""
    import soundfile as sf, scipy.signal as sg, scipy.ndimage as ni
    info = sf.info(src); x, FS = sf.read(src, always_2d=True, dtype='float64'); win = sg.get_window('hann', N); X, n_pad = _stft(x, win); FPS = FS / float(HOP); nb = X.shape[2]
    GdB = np.zeros((nb, X.shape[1])); giri = []
    for g in range(GIRI):
        keep, Ld, Fl, ringp, tot, la, k0 = trova(X * 10 ** (-GdB.T[None] / 20.0), FS)
        if g == 0: prima = (ringp.copy(), tot.copy(), la.copy(), keep.any(0).sum() / FPS)
        if not keep.any(): giri.append(0.0); break
        cut = np.where(keep, np.clip(Ld - Fl - FONDO, 0.0, MAXDB), 0.0)                            # てっぺんの点で下げる量 (dB): 山と床の差
        cut = ni.maximum_filter(cut, size=(5, 1))                                                    # 両隣 2 点ずつにも、同じ量
        cut = ni.maximum_filter(cut, size=(1, 5)); cut = ni.uniform_filter1d(cut, 3, axis=1, mode='nearest')   # 前後 2 こまへ広げて、3 こま (0.07 秒) でならす
        add = np.zeros_like(GdB); add[k0:k0 + cut.shape[0]] = cut; GdB = np.minimum(GdB + add, MAXDB); giri.append(float(keep.any(0).sum() / FPS))
    Y = X * 10 ** (-GdB.T[None] / 20.0); y = _istft(Y, win, n_pad, len(x))
    keep, Ld, Fl, ringp, tot, la, k0 = trova(Y, FS)
    sub = info.subtype if info.subtype in ('PCM_16', 'PCM_24', 'PCM_32', 'FLOAT', 'DOUBLE') else 'PCM_24'; sf.write(dst, y, FS, subtype=sub)
    d = y - x; p2 = lambda v: float((v ** 2).mean()); tocc = GdB > 0.05
    out = dict(src=os.path.basename(src), sec=round(len(x) / FS, 2), giri=giri, prima_sec=float(prima[3]), dopo_sec=float(keep.any(0).sum() / FPS),
               ring_prima=float(db(prima[0].mean()) - db(prima[2].mean())), ring_dopo=float(db(ringp.mean()) - db(la.mean())),
               tolto_db=float(db(p2(d)) - db(p2(x))), livello_prima=float(db(p2(x))), livello_dopo=float(db(p2(y))), punti_toccati=float(tocc.mean() * 100.0),
               taglio_medio=float(GdB[tocc].mean()) if tocc.any() else 0.0, taglio_max=float(GdB.max()), tempo_toccato=float(tocc.any(0).sum() / FPS))
    if rec: json.dump(out, open(rec, 'w'), ensure_ascii=False, indent=1)
    if not zitto:
        print('%s → %s: %.1f 秒。金属の高い音のある時間 %.1f → %.1f 秒 (回ごとに見つけた時間: %s)。山の強さ (A 特性の強さとの差) %.1f → %.1f dB' % (out['src'], os.path.basename(dst), out['sec'], out['prima_sec'], out['dopo_sec'],
              ' '.join('%.1f' % v for v in giri), out['ring_prima'], out['ring_dopo']))
        print('   取り除いた音の大きさ: 元の音の %.1f dB (全体の強さ %.2f → %.2f dB)。手を入れた点は、全部の点 (時間 × 高さ) の %.3f%%。下げた量は、平均 %.1f dB、いちばん大きい所 %.1f dB' % (out['tolto_db'], out['livello_prima'], out['livello_dopo'],
              out['punti_toccati'], out['taglio_medio'], out['taglio_max']))
    return out

def prova(out):
    """確かめ用の音を作って、取り除いて、量る"""
    import soundfile as sf, scipy.signal as sg
    os.makedirs(out, exist_ok=True); FS = 44100; n = FS * 12; rng = np.random.default_rng(338); t = np.arange(n) / FS
    w = np.fft.rfft(rng.standard_normal(n)); fq = np.fft.rfftfreq(n, 1.0 / FS); w[1:] /= np.sqrt(fq[1:]); w[0] = 0; rosa = np.fft.irfft(w, n); rosa *= 0.05 / np.sqrt((rosa ** 2).mean())
    s = lambda f, a: a * np.sin(2 * np.pi * f * t); fade = np.minimum(1.0, np.minimum(t, t[-1] - t) / 0.5)
    casi = {'a_fermi': ('桃色の雑音 + 動かない正弦波 3 本 (2100・2900・4400 Hz。−40 dB ずつ)', rosa + (s(2100, 0.01414) + s(2900, 0.01414) + s(4400, 0.01414)) * fade),
            'b_ondeggia': ('桃色の雑音 + ゆれる正弦波 (3 kHz ±60 Hz、6 Hz)', rosa + 0.01414 * np.sin(2 * np.pi * 3000 * t + 10.0 * np.sin(2 * np.pi * 6 * t)) * fade),
            'c_breve': ('桃色の雑音 + 0.2 秒だけの正弦波 (3 kHz。1 秒おきに)', rosa + s(3000, 0.01414) * ((t % 1.0) < 0.2)),
            'd_cortissima': ('桃色の雑音 + 0.08 秒だけの正弦波 (3 kHz。1 秒おきに)', rosa + s(3000, 0.01414) * ((t % 1.0) < 0.08)),
            'e_niente': ('桃色の雑音だけ', rosa)}
    for k, (nm, x) in casi.items():
        p = os.path.join(out, k + '.wav'); q = os.path.join(out, k + '_tolto.wav'); sf.write(p, np.stack([x, x], 1), FS, subtype='PCM_24'); r = togli(p, q, zitto=True)
        y, _ = sf.read(q, always_2d=True, dtype='float64'); x24, _ = sf.read(p, always_2d=True, dtype='float64'); f, Px = sg.welch(x24[:, 0], FS, nperseg=8192); _, Py = sg.welch(y[:, 0], FS, nperseg=8192)
        riga = ' '.join('%d Hz %+.1f dB' % (fc, db(Py[np.abs(f - fc) < 30].sum()) - db(Px[np.abs(f - fc) < 30].sum())) for fc in (2100, 2900, 3000, 4400)); senza = (f > 200) & (np.abs(f - 2100) > 100) & (np.abs(f - 2900) > 100) & (np.abs(f - 4400) > 100) & (np.abs(f - 3000) > 150)
        print('%-11s %s\n            金属の高い音のある時間 %.1f → %.1f 秒。取り除いた音は、元の音の %.1f dB。その高さの強さの変わり方: %s。ほかの所の強さの変わり方 %+.3f dB' % (k, nm, r['prima_sec'], r['dopo_sec'], r['tolto_db'], riga, db(Py[senza].sum()) - db(Px[senza].sum())))

if __name__ == '__main__':
    A = sys.argv[1:]
    if len(A) >= 3 and A[0] == 'togli': togli(A[1], A[2], A[3] if len(A) > 3 else None)
    elif len(A) >= 2 and A[0] == 'conta':
        for p in A[1:]: conta(p)
    elif len(A) >= 2 and A[0] == 'prova': prova(A[1])
    else: print(__doc__)
