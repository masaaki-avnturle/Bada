# -*- coding: utf-8 -*-
"""ゼウスの声から、動かずに鳴り続ける高い倍音 (キーンと残る音) を取り除く (Requiem BADA — Tablet Sessions CCCXXXVII の 2 本目)

  python3 zeus337.py voce  <lirica の版の音の wav> <出すフォルダ>
      ゼウスの声 A・B を作る。元の作り方のままの声 (zeus_A.wav・zeus_B.wav)、高い倍音を消した声 (zeus_A_limpido.wav・zeus_B_limpido.wav)、
      消した分だけの音 (zeus_A_tolto.wav・zeus_B_tolto.wav)。どれも 44.1 kHz、モノラル、32 ビット浮動小数。音の並びは zeus_A.json・zeus_B.json
  python3 zeus337.py tutto <「全部が 195 Hz」の版の wav> <声のフォルダ> <出す wav>
      その版の音から、ゼウスの声の「消した分」だけを引く (声の 4 回の入りの全部で)。ほかの音は、動かさない
  python3 zeus337.py dea   <G = 195 Hz の版の wav> <声のフォルダ> <出す wav>
      その版の音に、高い倍音を消したゼウスの声を重ねる (環境変数 ENTRA = 入りの秒、FORTE = 鳴っている所の平均 dB、QUALE = A か B。渡さなければ 153 秒、−26.5 dB、B)
  python3 zeus337.py conta <wav> [始まりの秒 終わりの秒]
      動かない細い山 (1.8〜9 kHz) を、長さごとに数える (aspro337.py の misura と同じ拾い方)

  元の声の作り方 (別の枝 claude/friendly-babbage-f1wgoc のコミット 8a85ff18 の make_voice336.py の zeus、SPECCHIO=scambio336.json と同じ計算):
    lirica の版 (tablet335_lirica_437Hz.mp4) の、声だけが鳴る 2 つの所 (A = 13〜61 秒、B = 621〜666 秒) の節を読む (4A = 437 Hz の格子の E4・G4・A4・C5・D5・E5)。
    音を、G3 = 195.00 Hz の格子の D3・E3・G3・A3・C4・D4 に置き換える。言葉の形 (600 Hz の幅でならした強さの形) を 0.82 倍に縮めて、WORLD で鳴らし直す。
    音の高さは、音が替わるまで動かない (揺れを付けていない)。だから、倍音の 1 本 1 本が、同じ高さのまま、音の長さだけ (長い所で 15 秒) 鳴り続ける。
  取り除き方:
    鳴らし直しを、倍音の成分 (高さのある音) と、息の成分 (雑音の形の音) に分ける。分け方は WORLD の中の分け方のまま (息の割合 = 0.03 + 0.5 (f / 9000)^1.5 の二乗)。
    倍音の成分だけに、1.5 kHz まで通して 1.9 kHz から上を 80 dB 下げるふるい (左右対称の形。時間のずれなし) を掛ける。息の成分は、元のまま足す。
    1.5 kHz より下は、元の声と同じ。大きさも合わせ直さない (元の声と同じ倍率)。耳では確かめていない (測定だけ)
  曲の中での置き方 (別の枝の compose_tablet336.py と同じ鎖): 波の山を低くする位相のふるい 6 つ → 大きさ → 入り 0.3 秒・消え際 1.0 秒 → 残響 2.8 秒 (0.22) → 28 Hz より下を落とす → 仕上げの倍率
"""
import sys, os, json
import numpy as np

SR, FP, HOP = 44100, 5.0, 882
G3, LA = 195.0, 437.0                                                # 楽器の格子の G3、読む声の格子の 4A
VOCE_MIDI, ZEUS_MIDI, ZEUS_NOME = (64, 67, 69, 72, 74, 76), (50, 52, 55, 57, 60, 62), ('D3', 'E3', 'G3', 'A3', 'C4', 'D4')   # 読む音 → 置き換える音 (同じ段)
HV = np.array([LA * 2 ** ((m - 69) / 12.0) for m in VOCE_MIDI]); HZ = np.array([G3 * 2 ** ((m - 55) / 12.0) for m in ZEUS_MIDI])
PEZZI = {'A': (13.0, 61.0), 'B': (621.0, 666.0)}                     # lirica の版の、声だけが鳴る所 (秒)
STRATI = ((1.0, 1.0), (1.5, 0.45), (2.0, 0.35))                      # 読む声の 3 声の重ね (高さの倍、重さ)
WARP, TIENI = 0.82, 300.0                                            # 言葉の形の縮め方、下へ延ばし始める高さ
PASSA, FERMA, GIU = float(os.environ.get('PASSA', '1500')), float(os.environ.get('FERMA', '1900')), 80.0   # 倍音を通す上の端、消し始める下の端 (Hz)、下げる量 (dB)
ZT = ((216.0, 'A', 0.0), (340.0, 'B', 0.0), (622.0, 'A', -3.0), (716.0, 'B', 0.0))   # 「全部が 195 Hz」の版の、ゼウスの声の入り (秒、どの声、dB)
GUADAGNO = 0.8368983078958244                                        # その版の仕上げの倍率 (その版の記録の guadagno)
VOCE_DB, SALA_VOCE = -22.0, 0.22                                     # その版の声の大きさ (鳴っている所の平均)、残響の割合


# ---- 元の声の作り方 (make_voice336.py の zeus と同じ) ----------------------
def spettro(y, n=8192):
    import scipy.signal as sg
    f, t, Z = sg.stft(y, SR, nperseg=n, noverlap=n - HOP, window='hann', boundary='zeros', padded=True); return f, np.abs(Z)
def pettine(f, S, hz):                                               # 候補の高さごとの強さ (候補 × こま)
    df = f[1]; sal = np.zeros((len(hz), S.shape[1]))
    for i, f0 in enumerate(hz):
        for mult, w in STRATI:
            for h in range(1, 7):
                fr = f0 * mult * h
                if fr > 5000: break
                b = fr / df; b0 = int(b); a = b - b0; sal[i] += w / h * np.maximum((1 - a) * S[b0] + a * S[b0 + 1], np.maximum(S[b0], S[b0 + 1]) * 0.9)
    return sal
def forza(S):
    lv = 20 * np.log10(np.sqrt((S ** 2).sum(0)) + 1e-9); return lv, np.clip((lv - (lv.max() - 40)) / 40.0, 0, 1)
def viterbi(costo, trans):                                           # costo: こま × 状態、trans: 状態 × 状態
    T, K = costo.shape; D = costo[0].copy(); B = np.zeros((T, K), np.int32)
    for j in range(1, T):
        tr = D[None, :] + trans; B[j] = tr.argmin(1); D = tr[np.arange(K), B[j]] + costo[j]
    q = np.zeros(T, int); q[-1] = D.argmin()
    for j in range(T - 1, 0, -1): q[j - 1] = B[j, q[j]]
    return q
def forma(y, nfr):                                                   # 言葉の形: 46 ms の窓、5 ms おき、周波数の向きに 600 Hz の幅でならす
    import scipy.signal as sg, scipy.ndimage as ni
    f, t, Z = sg.stft(y, SR, nperseg=2048, noverlap=2048 - int(SR * FP / 1000), window='hann', boundary='zeros', padded=True)
    P = ni.uniform_filter1d(np.abs(Z) ** 2, int(round(600.0 / f[1])), axis=0, mode='nearest')
    P = P[:, :nfr] if P.shape[1] >= nfr else np.pad(P, ((0, 0), (0, nfr - P.shape[1])), mode='edge')
    return f, P.T.copy()
def linea(q, hz, nfr, lega=0.08):                                    # 音の高さの線 (音の替わり目だけ、0.08 秒でつなぐ)
    import scipy.ndimage as ni
    t20 = np.arange(len(q)) * HOP / SR; t5 = np.arange(nfr) * FP / 1000.0
    lf = np.log(hz[q])[np.clip(np.searchsorted(t20, t5, side='right') - 1, 0, len(q) - 1)]
    return np.exp(ni.uniform_filter1d(lf, int(lega * 1000 / FP), mode='nearest'))
def leggi_pezzo(src, quale):                                         # lirica の版の音から、声だけの所を切り出す (モノラル、入りと消え際 0.5 秒)
    import soundfile as sf
    a, b = PEZZI[quale]
    with sf.SoundFile(src) as fh:
        assert fh.samplerate == SR; fh.seek(int(a * SR)); y = fh.read(int(b * SR) - int(a * SR), dtype='float64', always_2d=True).mean(1)
    fi = int(0.5 * SR); y[:fi] *= np.linspace(0, 1, fi); y[-fi:] *= np.linspace(1, 0, fi); return y
def analisi(y):                                                      # 節を読んで、置き換えた高さの線と、縮めた言葉の形を返す
    nfr = int(len(y) / SR * 1000 / FP) + 1; f, S = spettro(y); lv, w = forza(S)
    sal = pettine(f, S, HV); sal /= sal.max(0, keepdims=True) + 1e-12
    q = viterbi(-np.log(sal.T + 1e-3) * (0.05 + (w[:, None] > 0)), 2.0 * (1 - np.eye(len(HV))))
    f0 = linea(q, HZ, nfr); ff, sp = forma(y, nfr)
    sp = np.array([np.interp(ff / WARP, ff, r) for r in sp]); kc = int(round(TIENI / ff[1])); sp[:, :kc] = sp[:, kc:kc + 1]
    note = []; s = 0
    for j in range(1, len(q) + 1):
        if j == len(q) or q[j] != q[s]:
            note.append(dict(t=round(s * HOP / SR, 2), d=round((j - s) * HOP / SR, 2), hz=round(float(HZ[q[s]]), 3), zeus=ZEUS_NOME[q[s]], forte=round(float(w[s:j].mean()), 3))); s = j
    return f0, sp * (87.0 / f0)[:, None], ff, note
def aria(ff, n): return np.clip(0.03 + 0.5 * (ff / 9000.0) ** 1.5, 0, 0.9)[None, :].repeat(n, 0)   # 息の割合 (元の声と同じ決まり)
def world(f0, sp, ap, n):
    import pyworld as pw
    c = lambda v: np.ascontiguousarray(v, dtype=np.float64); return pw.synthesize(c(f0), c(sp), c(ap), SR, FP)[:n]


# ---- 取り除き方 ------------------------------------------------------------
def ritaglio():                                                      # 倍音に掛けるふるい (左右対称。PASSA まで通して、FERMA から上を GIU dB 下げる)
    import scipy.signal as sg
    n, beta = sg.kaiserord(GIU, (FERMA - PASSA) / (SR / 2.0)); return sg.firwin(n | 1, 0.5 * (PASSA + FERMA), window=('kaiser', beta), fs=SR)
def fai_voce(y):
    """元の声、高い倍音を消した声、音の並びを返す"""
    import scipy.signal as sg
    f0, sp, ff, note = analisi(y); ap = aria(ff, len(f0)); n = len(y)
    z = world(f0, sp + 1e-16, ap, n)                                 # 元の声 (倍音 + 息)
    fiato = world(f0, (sp + 1e-16) * ap ** 2, np.ones_like(ap), n)   # 息の成分だけ (WORLD の中で足されているものと同じ)
    armoniche = z - fiato                                            # 倍音の成分だけ
    limpido = sg.fftconvolve(armoniche, ritaglio(), mode='same') + fiato
    hp = sg.butter(2, 35, 'high', fs=SR, output='sos'); z = sg.sosfiltfilt(hp, z); limpido = sg.sosfiltfilt(hp, limpido)
    k = np.sqrt(np.mean(y ** 2) / np.mean(z ** 2))                   # 元の声の大きさを、読んだ声と同じ rms に。消した声にも、同じ倍率
    return z * k, limpido * k, note, dict(f0=f0, sp=sp, ff=ff, fiato=sg.sosfiltfilt(hp, fiato) * k)


# ---- 曲の中での置き方 (compose_tablet336.py と同じ鎖) -----------------------
def sparge(x):                                                       # 波の山を低くする (位相だけを回す 2 次のふるいを 6 つ。強さの形は変わらない)
    import scipy.signal as sg
    for fc in (70, 110, 170, 260, 400, 620):
        w = 2 * np.pi * fc / SR; al = np.sin(w) / (2 * 0.6); b = np.array([1 - al, -2 * np.cos(w), 1 + al]); a = b[::-1]; x = sg.lfilter(b / a[0], a / a[0], x, axis=0)
    return x
def forza_media(x):                                                  # 鳴っている所 (0.1 秒ごとの強さが、山から 30 dB まで) の平均の振れ幅
    m = x.mean(1); n = SR // 10; e = np.sqrt((m[:len(m) // n * n].reshape(-1, n) ** 2).mean(1)); on = e > e.max() * 10 ** (-30 / 20.0); return float(np.sqrt((e[on] ** 2).mean()))
def sfuma(x, fin, fout):
    x = x.copy(); a, b = int(fin * SR), int(fout * SR)
    x[:a] *= (0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a))[:, None]; x[-b:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(b) / b))[:, None]; return x
def sala(seed, sec=2.8):
    import scipy.signal as sg
    rng = np.random.default_rng(seed); n = int(sec * 1.3 * SR); t = np.arange(n) / SR
    h = rng.standard_normal(n) * 10 ** (-3 * t / sec); h[:int(0.012 * SR)] = 0
    h = sg.sosfilt(sg.butter(2, [150, 5000], 'band', fs=SR, output='sos'), h); return h / np.sqrt((h ** 2).sum())
def stereo(p):
    import soundfile as sf
    x, sr = sf.read(p, always_2d=True, dtype='float64'); assert sr == SR; return x if x.shape[1] == 2 else np.repeat(x, 2, 1)
def catena(x, k, coda=True):
    """声 (2 列) に、位相のふるい・倍率 k・入りと消え際・残響を掛ける。残響の尾 (3.64 秒) の分だけ長くなる"""
    import scipy.signal as sg
    x = sfuma(sparge(x) * k, 0.3, 1.0); n = len(x) + (int(2.8 * 1.3 * SR) if coda else 0); y = np.zeros((n, 2)); y[:len(x)] = x
    for c, seed in ((0, 336), (1, 337)):
        w = sg.fftconvolve(x[:, c], sala(seed))[:n] * SALA_VOCE; y[:len(w), c] += w
    return y
def fai_tutto(src, vdir, out):
    import soundfile as sf, scipy.signal as sg
    x, sr = sf.read(src, always_2d=True, dtype='float64'); assert sr == SR and x.shape[1] == 2
    hp = sg.butter(2, 28, 'high', fs=SR, output='sos')
    for t, q, db in ZT:
        v = stereo(os.path.join(vdir, 'zeus_%s.wav' % q)); k = 10 ** (VOCE_DB / 20.0) / forza_media(sparge(v))          # 倍率は、元の声で決める (その版と同じ)
        r = catena(stereo(os.path.join(vdir, 'zeus_%s_tolto.wav' % q)), k) * 10 ** (db / 20.0); pad = SR; r = np.concatenate([np.zeros((pad, 2)), r, np.zeros((pad, 2))])
        r = sg.sosfiltfilt(hp, r, axis=0) * GUADAGNO; o = int(t * SR) - pad; a = max(o, 0); b = min(o + len(r), len(x)); x[a:b] -= r[a - o:b - o]
        print('ゼウスの声 %s (%.0f 秒から、%+.0f dB): 引いた音の平均 %.1f dB、山 %.1f dB' % (q, t, db, 10 * np.log10(np.mean(r[pad:-pad] ** 2) + 1e-20), 20 * np.log10(np.abs(r).max() + 1e-12)))
    sf.write(out, x, SR, subtype='PCM_24'); print('%s: %.1f 秒、平均 %.2f dB、山 %.2f dB' % (out, len(x) / SR, 10 * np.log10(np.mean(x ** 2)), 20 * np.log10(np.abs(x).max())))
def fai_dea(src, vdir, out):
    import soundfile as sf
    q = os.environ.get('QUALE', 'B'); t = float(os.environ.get('ENTRA', '153')); db = float(os.environ.get('FORTE', '-26.5'))   # 2 本目で使った値
    x, sr = sf.read(src, always_2d=True, dtype='float64'); assert sr == SR and x.shape[1] == 2
    v = stereo(os.path.join(vdir, 'zeus_%s_limpido.wav' % q)); k = 10 ** (db / 20.0) / forza_media(sparge(stereo(os.path.join(vdir, 'zeus_%s.wav' % q))))   # 倍率は、元の声で決める
    r = catena(v, k); o = int(t * SR); b = min(o + len(r), len(x)); x[o:b] += r[:b - o]
    sf.write(out, x, SR, subtype='PCM_24')
    print('ゼウスの声 %s (高い倍音なし) を %.1f 秒から重ねた: 重ねた音の平均 %.1f dB (残響こみ)、山 %.1f dB | %s: 平均 %.2f dB、山 %.2f dB' % (q, t, 10 * np.log10(np.mean(r[:len(v)] ** 2)), 20 * np.log10(np.abs(r).max()), out, 10 * np.log10(np.mean(x ** 2)), 20 * np.log10(np.abs(x).max())))


# ---- 量る ------------------------------------------------------------------
def conta(p, t0=0.0, t1=1e9):
    """動かない細い山 (1.8〜9 kHz) を、長さごとに数える。拾い方は aspro337.py の misura と同じ"""
    import tempfile, soundfile as sf
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import aspro337
    with tempfile.TemporaryDirectory() as d:
        with sf.SoundFile(p) as fh:
            a = int(max(t0, 0) * fh.samplerate); fh.seek(a); x = fh.read(int(min(t1, len(fh) / fh.samplerate) * fh.samplerate) - a, dtype='float64', always_2d=True); sr = fh.samplerate
        sf.write(d + '/x.wav', x, sr, subtype='FLOAT'); aspro337.misura(d + '/x.wav', d + '/x.npz', monti=d + '/m.npy', zitto=True); r = np.load(d + '/m.npy'); z = np.load(d + '/x.npz')
    r = r.reshape(-1, 4); sec = len(x) / sr; la = 10 * np.log10(np.mean(10 ** (z['la'] / 10.0))); ring = 10 * np.log10(np.mean(10 ** (z['ring'] / 10.0)) + 1e-20)
    row = []
    for lo, hi in ((0.35, 1), (1, 3), (3, 6), (6, 1e9)):
        k = r[(r[:, 2] >= lo) & (r[:, 2] < hi)]; row.append('%s 秒: %d 本 (合計 %.0f 秒)' % ('%g〜%g' % (lo, hi) if hi < 1e8 else '%g より長い' % lo, len(k), k[:, 2].sum()))
    L = r[r[:, 2] >= 3]
    print('%s %.0f〜%.0f 秒 | %s | 3 秒より長い山: 同時に平均 %.2f 本、いちばん長い %.1f 秒 | 細い山の強さ (A 特性の強さとの差) %.1f dB' % (os.path.basename(p), t0, t0 + sec, ' | '.join(row), L[:, 2].sum() / sec, r[:, 2].max() if len(r) else 0.0, ring - la))
    return r


if __name__ == '__main__':
    A = sys.argv[1:]
    if len(A) == 3 and A[0] == 'voce':
        import soundfile as sf
        os.makedirs(A[2], exist_ok=True)
        for q in ('A', 'B'):
            y = leggi_pezzo(A[1], q); z, limpido, note, _ = fai_voce(y); o = os.path.join(A[2], 'zeus_%s' % q)
            sf.write(o + '.wav', z, SR, subtype='FLOAT'); sf.write(o + '_limpido.wav', limpido, SR, subtype='FLOAT'); sf.write(o + '_tolto.wav', z - limpido, SR, subtype='FLOAT')
            json.dump(note, open(o + '.json', 'w'), ensure_ascii=False, indent=0); db = lambda v: 10 * np.log10(np.mean(v ** 2) + 1e-20)
            print('ゼウスの声 %s: 音 %d 個 (%s)。元の声 %.2f dB、高い倍音を消した声 %.2f dB、消した分 %.2f dB (元の声より %.1f dB 小さい)'
                  % (q, len(note), ' '.join('%s %.1f 秒' % (v['zeus'], v['d']) for v in note), db(z), db(limpido), db(z - limpido), db(z) - db(z - limpido)))
    elif len(A) == 4 and A[0] == 'tutto': fai_tutto(*A[1:])
    elif len(A) == 4 and A[0] == 'dea': fai_dea(*A[1:])
    elif len(A) in (2, 4) and A[0] == 'conta': conta(A[1], *[float(v) for v in A[2:4]])
    else: sys.exit(__doc__)
