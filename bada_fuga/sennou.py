#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# 「洗脳的な (くり返しで引き込む) 曲の部分」を自動で見つける (CCCXLV)。
#   洗脳度 = くり返しの強さ (同じ型が戻ってくる) + 拍の強さ (規則正しい脈) + 変わらなさ (和音がとどまる)
#   音の特徴を時間ごとに量り、3 つを全体でそろえて (z 化) 足し、高い所を「区間」として返す。ランク順に出す。
#   使い方: python sennou.py <出力.json> <音1.wav> [音2.wav ...]
#   環境変数: WIN=窓の秒(8)  HOP=とび幅の秒(0.5)  MINSEG=区間の最短秒(4)  MAXSEG=最長秒(18)  THR=しきい(z, 0.4)
#            WR=くり返しの重み(0.42)  WB=拍の重み(0.33)  WS=変わらなさの重み(0.25)
import sys, os, json, numpy as np, librosa, warnings
warnings.filterwarnings('ignore')
OUT = sys.argv[1]; WAVS = sys.argv[2:]
E = lambda k, v: float(os.environ.get(k, v))
WIN, HOP, MINSEG, MAXSEG, THR = E('WIN', '8'), E('HOP', '0.5'), E('MINSEG', '4'), E('MAXSEG', '18'), E('THR', '0.4')
WR, WB, WS = E('WR', '0.42'), E('WB', '0.33'), E('WS', '0.25')
SR = 22050; HL = 512; FPS = SR / HL                 # 特徴の 1 秒あたりフレーム ≒ 43

def feats(path):
    y, _ = librosa.load(path, sr=SR, mono=True)
    C = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HL)           # 12 x T (和音の色)
    C = C / (np.linalg.norm(C, axis=0, keepdims=True) + 1e-9)           # 列を単位ベクトルに (余弦用)
    ons = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HL)       # T (打ちの強さ)
    rms = librosa.feature.rms(y=y, hop_length=HL)[0]                    # T (大きさ)
    dchroma = np.r_[0.0, np.linalg.norm(np.diff(C, axis=1), axis=0)]    # 和音の変わり方 (フレーム差)
    return dict(C=C, ons=ons, rms=rms, dchroma=dchroma, T=C.shape[1], dur=len(y) / SR)

def window_scores(F):
    T = F['T']; w = int(WIN * FPS); hop = max(1, int(HOP * FPS))
    C, ons, dchroma, rms = F['C'], F['ons'], F['dchroma'], F['rms']
    laglo, laghi = int(0.30 * FPS), int(min(4.0, WIN * 0.6) * FPS)      # くり返しの周期さがし 0.3〜4 秒
    blo, bhi = int(0.28 * FPS), int(1.6 * FPS)                          # 拍の周期さがし 0.28〜1.6 秒
    res = []
    for a in range(0, max(1, T - w), hop):
        b = min(a + w, T); t = (a + w / 2) / FPS
        # くり返し (和音の自己相似。窓の中で τ ずれの余弦が高い = 同じ型が戻る)
        Cw = C[:, a:b]; Sm = Cw.T @ Cw; L = Sm.shape[0]
        rep = 0.0
        for tau in range(laglo, min(laghi, L - 1)):
            d = np.mean(np.diagonal(Sm, tau))
            if d > rep: rep = d
        # 拍 (打ちの自己相関のピーク。規則正しい脈ほど高い)
        o = ons[a:b] - ons[a:b].mean(); ac = np.correlate(o, o, 'full')[len(o) - 1:]
        ac = ac / (ac[0] + 1e-9); beat = float(ac[blo:min(bhi, len(ac))].max()) if len(ac) > blo else 0.0
        # 変わらなさ (和音が動かない = 洗脳的。変化の逆)
        stasis = -float(dchroma[a:b].mean())
        # 大きさの安定 (静かすぎる所は除く)
        loud = float(rms[a:b].mean())
        res.append([t, rep, beat, stasis, loud])
    return np.array(res) if res else np.zeros((0, 5))

# ---- 全部の窓を集めて、特徴を全体でそろえる (z 化)
F = {os.path.basename(p): feats(p) for p in WAVS}
W = {k: window_scores(v) for k, v in F.items()}
allw = np.vstack([w for w in W.values() if len(w)])
def z(col):
    x = allw[:, col]; return x.mean(), x.std() + 1e-9
mu = {c: z(c) for c in (1, 2, 3)}
loud_gate = np.percentile(allw[:, 4], 20)                               # 下位 20% の静けさは洗脳から外す

segments = []
curves = {}
for k, w in W.items():
    if not len(w): continue
    rep = (w[:, 1] - mu[1][0]) / mu[1][1]; beat = (w[:, 2] - mu[2][0]) / mu[2][1]; sta = (w[:, 3] - mu[3][0]) / mu[3][1]
    score = WR * rep + WB * beat + WS * sta
    score[w[:, 4] < loud_gate] -= 1.5                                   # 静かすぎる窓は下げる
    # なめらかに
    if len(score) >= 3: score = np.convolve(score, np.ones(3) / 3, 'same')
    curves[k] = [[round(float(t), 2), round(float(s), 3)] for t, s in zip(w[:, 0], score)]
    thr = score.mean() + THR * score.std()
    # しきいを超える連続を区間に
    hot = score >= thr; i = 0; ts = w[:, 0]
    while i < len(hot):
        if hot[i]:
            j = i
            while j + 1 < len(hot) and hot[j + 1]: j += 1
            t0 = ts[i] - WIN / 2 + HOP; t1 = ts[j] + WIN / 2 - HOP      # 窓の中心から区間の端へ
            t0 = max(0.0, t0); t1 = min(F[k]['dur'], t1)
            if t1 - t0 >= MINSEG:
                # 長すぎる区間は、いちばん洗脳度の高い所を中心に MAXSEG で切る
                seg = [t0, t1]
                if t1 - t0 > MAXSEG:
                    c = ts[i:j + 1][np.argmax(score[i:j + 1])]; seg = [max(0.0, c - MAXSEG / 2), min(F[k]['dur'], c + MAXSEG / 2)]
                segments.append(dict(video=k.replace('.wav', ''), start=round(seg[0], 2), end=round(seg[1], 2),
                                     dur=round(seg[1] - seg[0], 2), score=round(float(score[i:j + 1].mean()), 3),
                                     peak=round(float(score[i:j + 1].max()), 3)))
            i = j + 1
        else:
            i += 1
segments.sort(key=lambda s: -s['score'])
json.dump(dict(win=WIN, hop=HOP, thr=THR, weights=dict(rep=WR, beat=WB, stasis=WS),
               segments=segments, curves=curves), open(OUT, 'w'), ensure_ascii=False)
print('窓 %d 個、洗脳の区間 %d 個 (しきい z+%.1f)' % (len(allw), len(segments), THR))
for s in segments:
    print('  %-5s %6.1f〜%6.1f s (%4.1f s)  洗脳度 %+.2f (山 %+.2f)' % (s['video'], s['start'], s['end'], s['dur'], s['score'], s['peak']))
