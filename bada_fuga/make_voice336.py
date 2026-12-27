#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA CCCXXXVI「Zeus e la dea」の 2 つの声を作る
  使い方: python make_voice336.py dea  <tablet209_voce_sola の wav> <出す wav>                       … 女神様の声 (G3 = 195.00 Hz を中心に)
            NOTE=52,55,57,60,62 を渡すと、E3・G3・A3・C4・D4 (イ短調の 5 音。11 本目の形の曲のための声)
            REF=69:437 SPOSTA=14 NOTE=64,67,69,72,74 CASA_NOTA=69 を渡すと、4A = 437.00 Hz の格子の E4・G4・A4・C5・D5 (3 本目の、437 Hz の女神様)
            SPECCHIO=scambio336.json を付けて zeus を呼ぶと、鏡ではなく、イ短調の 5 音の段で置き換えた、G3 = 195 Hz を中心にしたゼウス (3 本目)
          python make_voice336.py zeus <lirica の版の音の wav> <始まりの秒> <終わりの秒> <出す wav>   … ゼウスの声 (437 Hz の格子の声を、195 Hz を軸に鏡に映す)
  数字は specchio336.json (specchio336.rb が Bada 版 Penrose Studio で出したもの) から読む。同じ数字をここでも計算して、合わなければ止まる。

  女神様の声 (dea): 光輪様の声 (話す声の抑揚のまま動いていて、音階に乗っていない) を、楽器の格子 (G3 = 195.00 Hz) の D3・F3・G3・A3・C4 に置き直す。
    1. 抑揚を読む: 3 声 (主の声・5 度上・1 オクターヴ上、重さ 1 : 0.45 : 0.35) の倍音の櫛で、120〜330 Hz を 10 セントおきに量って、時間の向きにつなぐ (ビタビ)
    2. 節にする: 0.3 秒の中央値と 0.6 秒の幅でならして、5 つの音から選ぶ (ビタビ)。読んだ抑揚に近いこと、音を替えすぎないこと、G3 (195 Hz) にいる時を軽くすること (CASA)
    3. 言葉の形: 46 ms の窓、5 ms おきの強さの形を、周波数の向きに 600 Hz の幅でならす。形 (フォルマント) は元のまま
    4. 鳴らし直し: WORLD の合成。光輪の重ね方のまま 3 声 (主の声、5 度上 0.45・30 ms 遅れ、1 オクターヴ上 0.35・55 ms 遅れ)。大きさは元の声と同じ rms
  ゼウスの声 (zeus): lirica の版の、声だけが鳴っている所を読む。その声は 4A = 437.00 Hz の格子の E4・G4・A4・C5・D5・E5 の上にいる (作った時の決まり)。
    1. 節を読む: 同じ櫛で、6 つの音のどれかを選ぶ (ビタビ)
    2. 鏡に映す: f → 195^2 / f (Penrose Studio の図式 n-[V]-[E]-i の答え)。437 Hz は 87.01 Hz に。高い音ほど低くなる (節の上がり下がりが逆になる)
    3. 言葉の形: 同じ量り方。形を 0.82 倍に縮める (低い方へ。体の大きな声の形)。元の声に音の無い 300 Hz より下は、300 Hz の強さのまま下へ延ばす (基音を鳴らす)
    4. 鳴らし直し: WORLD の合成。1 声だけ (光輪の重ねは付けない。鏡に映すと 5 度下・1 オクターヴ下になって、聞こえない高さになるため)。大きさは元の声と同じ rms
  どちらも、言葉と速さは元のまま (時間は動かさない)。音の中の揺れは付けない。元の声そのものではなく、作り直した声。耳では確かめていない (測定だけ)
"""
import sys, os, json
import numpy as np, soundfile as sf, scipy.signal as sg, scipy.ndimage as ni, pyworld as pw
E = lambda k, d: float(os.environ.get(k, d))
SR, FP, HOP = 44100, 5.0, 882
QUI = os.path.dirname(os.path.abspath(__file__))
PS = json.load(open(os.path.join(QUI, os.environ.get('SPECCHIO', 'specchio336.json'))))     # SPECCHIO=scambio336.json で、3 本目の数字 (ゼウス 195 Hz、女神様 437 Hz)
ASSE, LA = PS['asse_hz'], PS['la_voce_hz']
STRATI = ((1.0, 1.0), (1.5, 0.45), (2.0, 0.35))                      # 光輪の 3 声: (高さの倍、重さ)
PENA, PASSO, ALFA = E('PENA', '80'), E('PASSO', '8'), E('ALFA', '1')
CASA = E('CASA', '6')                                                # 女神様: G3 にいるこまを、声の大きさ × CASA だけ軽くする
WARP, TIENI = E('WARP', '0.82'), E('TIENI', '300')
REF_M, REF_HZ = (float(v) for v in os.environ.get('REF', '55:195').split(':'))   # 女神様の格子: 音の番号と Hz (渡さなければ G3 = 195 Hz。3 本目は REF=69:437)
SPOSTA, CASA_NOTA = E('SPOSTA', '0'), int(E('CASA_NOTA', '55'))        # 読んだ抑揚を動かす半音 (3 本目は 14 = G3 から A4 へ)、軽くする音の番号 (3 本目は 69 = A4)                   # ゼウス: 言葉の形の縮め方と、下へ延ばし始める高さ

def spettro(y, n=8192):
    f, t, Z = sg.stft(y, SR, nperseg=n, noverlap=n - HOP, window='hann', boundary='zeros', padded=True); return f, np.abs(Z)
def pettine(f, S, hz):                                               # 候補の高さごとの強さ (こま × 候補)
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
def forma(y, nfr):
    f, t, Z = sg.stft(y, SR, nperseg=2048, noverlap=2048 - int(SR * FP / 1000), window='hann', boundary='zeros', padded=True)
    P = ni.uniform_filter1d(np.abs(Z) ** 2, int(round(600.0 / f[1])), axis=0, mode='nearest')
    P = P[:, :nfr] if P.shape[1] >= nfr else np.pad(P, ((0, 0), (0, nfr - P.shape[1])), mode='edge')
    return f, P.T.copy()
def suona(f0, sp, f, n):
    ap = np.clip(0.03 + 0.5 * (f / 9000.0) ** 1.5, 0, 0.9)[None, :].repeat(len(f0), 0)
    return pw.synthesize(np.ascontiguousarray(f0, dtype=np.float64), np.ascontiguousarray(sp + 1e-16, dtype=np.float64), np.ascontiguousarray(ap, dtype=np.float64), SR, FP)[:n]
def nota_lista(q, hz, t20, lv_w, extra=None):
    L = []; s = 0
    for j in range(1, len(q) + 1):
        if j == len(q) or q[j] != q[s]:
            d = dict(t=round(float(t20[s]), 2), d=round((j - s) * HOP / SR, 2), hz=round(float(hz[q[s]]), 3), forte=round(float(lv_w[s:j].mean()), 3))
            if extra: d.update(extra(q[s]))
            L.append(d); s = j
    return L
def linea(q, hz, nfr, lega=0.08):
    t20 = np.arange(len(q)) * HOP / SR; t5 = np.arange(nfr) * FP / 1000.0
    lf = np.log(hz[q])[np.clip(np.searchsorted(t20, t5, side='right') - 1, 0, len(q) - 1)]
    return np.exp(ni.uniform_filter1d(lf, int(lega * 1000 / FP), mode='nearest'))

def dea(y):
    nfr = int(len(y) / SR * 1000 / FP) + 1; f, S = spettro(y); lv, w = forza(S)
    cand = 120.0 * 2 ** (np.arange(0, 1760, 10) / 1200.0); sal = pettine(f, S, cand); sal /= sal.max(0, keepdims=True) + 1e-12
    k = np.arange(len(cand)); q0 = viterbi(-np.log(sal.T + 1e-3) * (0.05 + w[:, None]), 0.02 * np.abs(k[:, None] - k[None, :]))
    semi = 12 * np.log2(cand[q0] / ASSE)                                              # G3 = 195 Hz から数えた半音 (読んだ抑揚)
    semi = ni.uniform_filter1d(ni.median_filter(semi, 15, mode='nearest'), 30, mode='nearest')
    NOTE = np.array([int(v) for v in os.environ.get('NOTE', '50,53,55,57,60').split(',')]); hz = REF_HZ * 2 ** ((NOTE - REF_M) / 12.0)   # 渡さなければ D3 F3 G3 A3 C4 (楽器の格子)
    c = w[:, None] * (ALFA * (semi[:, None] + SPOSTA - (NOTE - 55)[None, :]) ** 2 - CASA * (NOTE == CASA_NOTA)[None, :])
    tr = (PENA + PASSO * np.abs(NOTE[:, None] - NOTE[None, :])) * (1 - np.eye(len(NOTE)))
    q = viterbi(c, tr); fm = linea(q, hz, nfr); ff, sp = forma(y, nfr); z = np.zeros(len(y) + SR)
    for (mult, g), rit in zip(STRATI, (0.0, 0.030, 0.055)):
        v = suona(fm * mult, sp * (195.0 / (fm * mult))[:, None], ff, len(y)); o = int(rit * SR); z[o:o + len(v)] += g * v
    z = z[:len(y)]; t20 = np.arange(len(q)) * HOP / SR
    return z, nota_lista(q, hz, t20, w, lambda i: dict(midi=int(NOTE[i]))), dict(semi=semi, w=w, q=q, note=NOTE)

def zeus(y):
    nfr = int(len(y) / SR * 1000 / FP) + 1; f, S = spettro(y); lv, w = forza(S)
    N = PS['note']; hv = np.array([n['hz_voce'] for n in N]); hz = np.array([n['hz_zeus'] for n in N])
    if PS.get('modo') == 'scambio': assert np.abs(hz - ASSE * 2 ** ((np.array([n['zeus_midi'] for n in N]) - 55) / 12.0)).max() < 1e-9   # 検算: ゼウスの音は、楽器の格子の上
    else: assert np.abs(hz - ASSE * ASSE / hv).max() < 1e-9
    assert np.abs(hv - LA * 2 ** ((np.array([n['voce_midi'] for n in N]) - 69) / 12.0)).max() < 1e-9   # 検算: Penrose Studio の数字と、ここの計算
    sal = pettine(f, S, hv); sal /= sal.max(0, keepdims=True) + 1e-12
    q = viterbi(-np.log(sal.T + 1e-3) * (0.05 + (w[:, None] > 0)), 2.0 * (1 - np.eye(len(hv))))
    f0 = linea(q, hz, nfr); ff, sp = forma(y, nfr)
    sp = np.array([np.interp(ff / WARP, ff, r) for r in sp]); kc = int(round(TIENI / ff[1])); sp[:, :kc] = sp[:, kc:kc + 1]
    z = suona(f0, sp * (87.0 / f0)[:, None], ff, len(y)); t20 = np.arange(len(q)) * HOP / SR
    return z, nota_lista(q, hz, t20, w, lambda i: dict(voce=N[i]['voce_nome'], hz_voce=round(N[i]['hz_voce'], 3), zeus=N[i]['zeus_nome'])), None

if __name__ == '__main__':
    modo, src = sys.argv[1], sys.argv[2]; x, sr = sf.read(src, always_2d=True, dtype='float64'); assert sr == SR; y = x.mean(1)
    if modo == 'zeus':
        a, b, out = float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]; y = y[int(a * SR):int(b * SR)].copy()
        fi = int(0.5 * SR); y[:fi] *= np.linspace(0, 1, fi); y[-fi:] *= np.linspace(1, 0, fi); z, note, _ = zeus(y)
    else:
        out = sys.argv[3]; z, note, _ = dea(y)
    z = sg.sosfiltfilt(sg.butter(2, 35, 'high', fs=SR, output='sos'), z); z *= np.sqrt(np.mean(y ** 2) / np.mean(z ** 2))
    sf.write(out, z, SR, subtype='FLOAT'); json.dump(note, open(out[:-4] + '.json', 'w'), ensure_ascii=False, indent=0)
    tot = {}
    for n in note: tot[n['hz']] = tot.get(n['hz'], 0) + n['d'] * n['forte']
    s = sum(tot.values()); print(out, '音 %d 個' % len(note), ' '.join('%.2f Hz %d%%' % (k, round(100 * v / s)) for k, v in sorted(tot.items())), 'rms %.1f dB 山 %.3f 段 %.3f' % (10 * np.log10(np.mean(z ** 2)), abs(z).max(), np.abs(np.diff(z)).max()))
