#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXI · Una volta, e sempre (声の初めの言葉は 1 回。トラック 18 とトラック 8 は、曲の全域に、止めずに流す)
  依頼: 「tablet330の声の3回繰り返しを一回にして、トラック18とトラック8を全域に、全部流して、作ってください」
  読み方 (こちらの判断):
    「声の 3 回繰り返しを一回に」= 初めの言葉を 12 秒ごとに 3 回言う所を、1 回にする。0:08 に 1 回言って、そのまま声の続きへ進む。曲の全部が 24 秒前へ詰まる
      (後で言葉が戻る 3 か所 = 3 つ目・4 つ目の録音の入りと、曲の終わりは、そのまま)
    「トラック 18 とトラック 8 を全域に、全部流して」= 2 つのトラックを、曲の初めから終わりまで、止めずに流す。黒い鍵盤の所でも、色が混ざる所でも止めない
      tablet330 では、2 つのトラックは tablet209 の録音の中にいた。その中では、2 つは交代で鳴り、声だけになって休む所もある (合わせて 2 分半)。
      全域に流すには、その録音のままでは足りない。そこで、2 つのトラックを元の録音から直接、頭から終わりまで、くり返して流す:
        ・トラック 18: 頭から終わりまで 5 回、続けて。言葉の 3.4 秒後に入る。5 回目の終わりが、曲の終わりに来る (12:22。曲の終わりは 12:24。長さを合わせる細工はしていない)
        ・トラック 8: 頭から終わりまで 4 回と、5 回目の初め。トラック 18 と一緒に入る
      高さは tablet209 と同じ (トラック 18 はそのまま、トラック 8 は 4 度上 = ニ短調)。黒い鍵盤の所だけ、どちらも 1 半音上げる (変ホ短調 = G♭ の長音階)。
        tablet330 では、黒い鍵盤の所は半音でぶつかるので止めていた。止めずに流すために、tablet326 の下のテープと同じに、半音動かして色に合わせる
      色が混ざる所 (6 か所) は、量って、合う方の高さで流す (下の XSEQ。鍵盤 × トラックの指数: 前の高さのままだと 0.48〜0.64 になる所が 3 か所あった。合う方にすると 0.26〜0.41)
    tablet209 の録音そのものは、2 つ目の録音の下に残る (tablet326 の下のテープ: 5 半音下げた写し)。tablet330 のように全体の下には流さない (同じトラックが、ずれて 2 重になる)
    声と鍵盤と、tablet326 の下のテープは、tablet326 のまま (24 秒前へ詰めるだけ)。下の合計は、鍵盤の 5 dB 下 (CCCXXVIII・CCCXXIX と同じ):
      tablet326 の下のテープ 9 dB 下、トラック 18 は 9 dB 下、トラック 8 は 12 dB 下
  鍵盤は、速さも高さも変えない。楽器は何も加えない。これは音楽で、薬ではない
  使い方: python compose_tablet331.py <wav のフォルダ> <chords327.json> [score_tablet331.json]
    wav のフォルダ: compose_tablet329.py と同じもの + t8_f.wav (scala.py: トラック 8 の 1,3,5,8,10 を下げたもの。5 半音上げると白い鍵盤の 6 音)。t8_g.wav は要らない
"""
import sys, os, json
if len(sys.argv) < 4: sys.argv.append('score_tablet331.json')
E = lambda k, v: float(os.environ.get(k, v))
os.environ.setdefault('NREP', '1')                           # 初めの言葉は 1 回 (compose_tablet326.py: 曲の全部が 24 秒前へ詰まる)
os.environ.setdefault('INTRO0', '44.0')                      # 初めの言葉の下の tablet89 (1 半音上): 元の 44 秒から。量って、声の出だしといちばん濁らない所 (出だし 4 秒の指数: 続きの位置 26.9 秒からだと 0.54、44 秒からだと 0.42)
KN = json.loads(os.environ.get('KN', '{"W89":[0.685,0.874,1.011,1.13,0.873,0.539,0.613,0.648,0.734,0.789,1.077,0.712,0.945,1.04,0.498,0.879,0.795,0.569,0.653,0.538,1.13,1.208,0.485,0.945,0.573,0.461,0.735,0.79,0.471,0.709,0.59,0.367,0.468,0.389,0.462,0.578],"B89":[0.793,0.58,0.731,0.349,0.547,0.823,0.667,0.669,1.338,2.0,0.593],"W209":[1.634,1.491,2.0,1.675,1.258,0.811,0.847,0.877,0.633,0.597,0.513,0.491,0.689,0.449,0.696,1.195,0.368,0.745,0.542,0.642,0.644,0.858,0.742,1.291],"B209":[0.566,0.457],"T324":[0.25,0.382,0.528,0.511,0.25,0.424,0.683,0.31,0.333,0.567,0.526,0.45,0.623,0.535,0.7],"W18":[0.52,2.0,1.387,0.752,0.811,0.978,0.782,1.325,0.999,2.0,2.0,0.763,1.188,1.186,0.562,0.646,0.594,0.52,2.0,1.182,0.695,0.983,1.267,0.62,1.173,1.187,0.712,1.005,0.727,2.0,0.741,0.622,1.271,0.585,0.59,1.58,1.146,0.791,0.95,2.0,0.326,1.014,1.27,0.827,1.265,1.225,2.0,2.0,0.855,0.399,1.031,0.565,0.431,0.674,0.773,1.764,1.112,1.117,0.669,1.092,2.0,2.0,0.479,0.83,1.64,0.666,1.401],"B18":[2.0,0.422,0.464,0.282,0.631,1.113,1.272,0.645,0.54,0.414,0.27,0.736,0.684,1.255,0.345,0.834,2.0,0.53,1.067,0.995,0.709,0.557,0.674,1.685,1.045,0.814,1.029,1.028,2.0],"W8":[0.691,0.694,0.745,0.511,0.451,0.437,0.836,0.616,0.465,0.404,0.498,0.448,0.546,0.546,1.267,1.158,1.047,1.093,0.751,0.601,0.643,0.634,0.598,0.695,0.558,0.479,0.444,1.259,0.282,0.289,0.464,0.301,0.56,0.334,0.914,1.213,1.064,1.395,0.87,1.051,0.337,0.65,0.652,0.701,0.669,0.569,0.629,0.771,0.658,0.426,0.406,0.433,0.493,0.416,0.483,0.437,0.592,0.364,0.622,0.541,0.334,0.4,0.38,0.574,1.009,1.008],"B8":[1.738,0.436,0.676,0.25,0.58,1.406,0.277,0.398,0.325,0.343,0.447,0.698,0.931,1.03,0.331,0.484,0.625,0.556,0.25,0.61,0.636,1.688,0.417,0.488,0.445,0.445,1.303,1.303,1.343]}'))                 # 下のテープのつまみ: 段ごとに、窓の順 (この曲で量ったもの)
KHUSH = json.loads(os.environ.get('KHUSH', '{"T324":[8],"W8":[44,57],"W18":[44,58],"B18":[18],"B8":[18]}'))      # 息をひそめる窓 (つまみを半分に): tablet326 と同じ所 (T324)。
#   トラックは 3 か所: 色が混ざる 7:06〜7:12 と 9:34〜9:40、黒い鍵盤の 10:04〜10:16 (tablet326 でもひそめていた所)。できた段で、鍵盤 × 下の合計の 4 秒窓が 0.40 以上だった所
if KN: os.environ['KN'] = json.dumps(KN)
os.environ['KHUSH'] = json.dumps(KHUSH)
import compose_tablet326 as B                               # tablet326 の楽譜 (声・鍵盤・下のテープ)。初めの言葉を 1 回にして読み込む
from compose import *
import compose
assert B.NREP == 1 and abs(B.SH - 24.0) < 1e-9, (B.NREP, B.SH)
OUT = B.OUT; RATE = B.RATE; mmss = B.mmss; KEYS = B.KEYS; VT = B.VT; SB = B.SB
RB, R18, R8 = E('RB', '9.0'), E('R18', '9.0'), E('R8', '12.0')       # 鍵盤に対して: tablet326 の下のテープ、トラック 18、トラック 8 (dB 下)。合わせると 5 dB 下
SOLO18, SOLO8 = E('SOLO18', '1.0'), E('SOLO8', '7.0')        # 鍵盤のいない所 (初めと終わり): トラック 18 は鍵盤の平均の 1 dB 下 (−26 dB)、トラック 8 は 7 dB 下 (−32 dB)。tablet327 と同じ
DL = E('DL', '3.4')                                          # 声の言葉が始まってから、トラック 18 の初めの音まで (秒)。tablet209 と同じ間合い
T18_ON, T18_F, T18_LEN = 0.96, 10.75, 149.07                 # トラック 18 (録音の秒): 初めのはっきりした音、初めの節のヘ長調の和音の終わり、長さ
T8_ON, T8_LEN = 0.73, 236.5                                  # トラック 8 (録音の秒): 初めの和音、音が消える所 (ファイルは 249 秒。その先は無音)
PRE = 0.25
KG7 = E('KG7', '0.259')                                      # 終わりのトラック 18 の頭のつまみ (−26 dB になるように量った値。CCCXXVIII と同じ)
B.CF.update({'t18_b': 0.915, 't18_w': 0.891, 't8_w': 0.955, 't8_f': E('CF8F', '0.937')})        # ふるいの写しの大きさ (元に対して)
B.RAW.update({'t18_b': 'track18', 't18_w': 'track18', 't8_w': 'track08', 't8_f': 'track08'})
COL18, COL8 = (240, 150, 120), (130, 190, 235)
B.COLB.update({'W18': (245, 185, 150), 'B18': COL18, 'W8': (165, 215, 240), 'B8': COL8})
F18 = {'w': ('W18', 't18_w', 0), 'b': ('B18', 't18_b', 1)}          # 白い鍵盤の所: そのまま。黒い鍵盤の所: 1 半音上
F8 = {'w': ('W8', 't8_f', 5), 'b': ('B8', 't8_w', 6)}               # 白い鍵盤の所: 4 度上 (tablet209 と同じ)。黒い鍵盤の所: もう 1 半音上
LANE = {0: 0, 1: 3, 2: 4}                                    # 段の並び: 声、トラック 18、トラック 8、鍵盤、tablet326 の下のテープ
for p in B.PLAYS: p['lane'] = LANE[p['lane']]
for w in B.WINS:                                             # tablet326 の下のテープ: 鍵盤の 9 dB 下に (tablet326 は 6 dB 下)
    if w[7] == B.RATIO: w[7] = RB
p0 = [p for p in B.PLAYS if p['grp'] == 'V'][0]; p0['tag'] = 'tablet209 の声 — 初めの言葉は 1 回。そのまま声の続きへ'
T_ON = B.T_INC + DL                                          # トラック 18 の初めの音 (曲の秒)
T_END = B.END_T                                              # 段の終わり (曲の秒)
# 鍵盤の色の区間 (曲の秒)。r (鍵盤が休む所) は前後とつなぐ。x (色が混ざる所) も入れる (窓を切るため)
RUNS = []
for k, cmap in enumerate(B.COLOR):
    rs = []
    for fa, fb, c in cmap:
        if rs and (c == 'r' or (rs[-1][3] and c == rs[-1][2])): rs[-1][1] = B.ksong(k, fb); rs[-1][3] = c == 'r'
        else: rs.append([B.ksong(k, fa), B.ksong(k, fb), c, False])
    RUNS += [(a, b, c, KEYS[k][4] if j == len(rs) - 1 else 0.0, k) for j, (a, b, c, _) in enumerate(rs)]
# テープの高さの区間: 初め (鍵盤の前) は 1 つ目の録音の入りと同じ色。録音の変わり目と、終わりは、その前の色のまま。色が混ざる所は、量って決めた色 (XSEQ: 曲の順に 6 か所)
XSEQ = os.environ.get('XSEQ', 'wwwwwb')                       # 4:16・5:50・7:06・9:35・9:51 は白い鍵盤の高さ、11:59 は黒い鍵盤の高さ
CR = [[T_ON - PRE, RUNS[0][0], RUNS[0][2]]]; nx = 0
for a, b, c, _, _ in RUNS:
    if c == 'x': c = XSEQ[nx]; nx += 1
    if c == CR[-1][2]: CR[-1][1] = b
    else: CR[-1][1] = a; CR.append([a, b, c])
CR[-1][1] = T_END + 4.0

def lane(fam, pos0, src_len, t_stop, solo, fo_end, n_pass=None, near=2.5):
    """止めずに流す 1 本の段。fam = 色 → (段, 写し, 半音)。pos0 = 鳴り始めのテープの位置、src_len = テープの長さ (終わったら、頭に戻る)、t_stop = 段を止める曲の秒、n_pass = 何回で止めるか
      色が替わる所とテープの終わりが near 秒より近い時は、写しを替えずに終わりまで回して、次の回を新しい色で始める (頭の音が 2 つの高さで重ならないように)
      返すのは、BEDS の形の並び [(段, 写し, 始まり, 終わり, 半音, 元の秒, 入り, 消え, None, solo)]、頭に戻った曲の秒の並び、止まった曲の秒"""
    out = []; starts = []; pos = pos0; a = CR[0][0]; how = 'start'; i = 0; npass = 1
    while a < t_stop - 1e-6 and i < len(CR):
        ra, rb, c = CR[i]; name, rid, semis = fam[c]; r = RATE(semis); rb = min(rb, t_stop)
        if a >= rb - 1e-6: i += 1; continue
        t_wrap = a + (src_len - pos) / r                                                                       # この写しのまま回した時に、テープが終わる曲の秒
        more = i + 1 < len(CR) and rb < t_stop - 1e-6                                                          # この先に、色の替わる所がある
        if t_wrap <= rb + 1e-6 or (more and t_wrap - rb < near): b = min(t_wrap, t_stop); end = 'wrap' if t_wrap <= t_stop + 1e-6 else 'stop'
        else: b = rb; end = 'colour' if more else 'stop'
        last = end == 'stop' or (end == 'wrap' and n_pass is not None and npass >= n_pass)
        pre = min(1.0, pos / r) if how == 'colour' else 0.0; fi = {'start': 0.03, 'wrap': 0.05, 'colour': 2.0}[how]
        post = min(1.0, (src_len - pos - (b - a) * r) / r) if end == 'colour' else 0.0; fo = fo_end if last else 0.3 if end == 'wrap' else 2.0
        out.append((name, rid, a - pre, b + post, semis, pos - pre * r, fi, fo, None, solo))
        pos += (b - a) * r; a = b
        if last: break
        if end == 'wrap':
            npass += 1; pos = 0.0; how = 'wrap'
            while i + 1 < len(CR) and min(CR[i][1], t_stop) - a < near: a = max(a, min(CR[i][1], t_stop)); i += 1      # 色の替わる所が近い時は、そこから新しい色で
            starts.append(a)
        else: how = 'colour'; i += 1
    return out, starts, a

P18, S18, E18 = lane(F18, T18_ON - PRE * RATE(F18[CR[0][2]][2]), T18_LEN, T_END + 4.0, SOLO18, 0.5, n_pass=5)       # トラック 18: 5 回で止まる (曲の終わりに来る)
P8, S8, E8 = lane(F8, T8_ON - PRE * RATE(F8[CR[0][2]][2]), T8_LEN, T_END, SOLO8, 3.0)                                  # トラック 8: 曲の終わりまで
GL = []; GW = []; cnt = {}
GTAG = {'B18': 'トラック 18 — 1 半音上げて (黒い鍵盤の所)', 'W18': 'トラック 18 — そのままの高さで (白い鍵盤の所)', 'B8': 'トラック 8 — 4 度と 1 半音上げて (黒い鍵盤の所)', 'W8': 'トラック 8 — 4 度上げて (白い鍵盤の所。tablet209 と同じ)'}
KS0 = B.KSPAN; B.KSPAN = [(a, b, fo) for a, b, c, fo, k in RUNS]      # 窓は、色の区間 (混ざる所も) に合わせて切る
for beds, lane_no, ratio in ((P18, 1, R18), (P8, 2, R8)):
    for name, rid, a, b, semis, off0, fi, fo, tail, solo in beds:
        cl, ws = B.bed(name, rid, a, b, semis, off0, fi, fo, tail, solo, cnt.get(name, 0))
        if cnt.get(name, 0) == 0: cl[0]['tag'] = GTAG[name]
        cnt[name] = cnt.get(name, 0) + len(ws)
        for c in cl: c['lane'] = lane_no
        for j, w in enumerate(ws):
            if w[7] == B.RATIO: w[7] = ratio
            if w[6] == 'lift' and j > 0: cl[j]['gain'] = cl[j - 1]['gain']; w[5] = ws[j - 1][5]            # 量る所が短すぎる窓 (録音の終わりぎわ): 前の窓のつまみのまま
        GL += B.shade(B.RAW.get(rid, rid), cl); GW += ws
B.KSPAN = KS0
for w in GW:                                                 # 鍵盤が終わった後のトラック 18: 自分の終わりの小さい所なので、持ち上げない (鍵盤の平均の 9 dB 下を目当てに)
    if w[0] in ('W18', 'B18') and w[6] == 'solo' and w[1] >= B.KFULL[-1][1] - 1.0: w[7] = R18
# 終わりの言葉の 3.4 秒後に、トラック 18 の頭をもう 1 度 (初めと同じ形。5 回目は、ここで自分の終わりの小さい所にいる)
T_E = B.VPLAN[-1][1]; r1 = RATE(1); off7 = T18_ON - PRE * r1
H7 = B.play('t18_b', T_E + DL - PRE, KG7 * B.CF['t18_b'], 1, off7, T18_F - off7, 1, COL18, 'トラック 18 の頭 — 終わりの言葉の 3.4 秒後に、もう 1 度 (初めと同じ形)', 'A7', fin=0.03 * r1, fout=2.5 * r1)
B.PLAYS += GL + [H7]
GNAMES = ['W18', 'B18', 'W8', 'B8']
ST18 = [T_ON] + [round(t + T18_ON / RATE(1 if color == 'b' else 0), 2) for t in S18 for color in [next(c for ra, rb, c in CR if ra <= t < rb)]]

def build():
    P_ = Piece(B.TOTAL)
    for q in range(B.TOTAL * BPB): P_.harm[q] = B.harm_at(q)
    for k in range(B.TOTAL): P_.tempo[k] = B.BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, B.TOTAL)
    P_.section(SB[0], 'Incipit — 初めの言葉は 1 回。トラック 18 とトラック 8 が流れ出す (♩=60)', '初めの 2 小節は無音。%s に、声の初めの言葉。そのまま声の続きへ。%s から、トラック 18 とトラック 8 (曲の終わりまで止まらない)' % (VT[0], mmss(T_ON)))
    P_.section(SB[1], 'I. 12/04 20:16 — 黒い鍵盤で入る', '%s から 1 つ目の録音。トラック 18 とトラック 8 は、黒い鍵盤の所では 1 半音上、白い鍵盤の所 (%s から) では tablet209 と同じ高さ' % (mmss(KEYS[0][3]), mmss(B.ksong(0, 31.05))))
    P_.section(SB[2], 'II. 12/07 15:48 — 下に tablet209 の真ん中も', '%s から 2 つ目の録音。tablet326 の下 (tablet209 の真ん中を 5 半音下げた写し) と一緒に、トラック 18 とトラック 8 が流れ続ける' % mmss(KEYS[1][3]))
    P_.section(SB[3], 'III. 12/07 15:55 — 白い鍵盤', '%s から 3 つ目の録音。%s に、初めの言葉が戻る。トラック 18 は 3 回目から 4 回目へ' % (mmss(KEYS[2][3]), VT[10]))
    P_.section(SB[4], 'IV. 12/07 15:57 — 黒い鍵盤。トラックは 1 半音上で流れ続ける', '%s から 4 つ目の録音 (黒い鍵盤)。%s に、初めの言葉が戻る。tablet330 では、ここでトラックを止めていた' % (mmss(KEYS[3][3]), VT[11]))
    P_.section(SB[5], 'V. 12/07 16:00 — トラック 18 の 5 回目', '%s から 5 つ目の録音。声の終わりの 2 包は %s から' % (mmss(KEYS[4][3]), VT[12]))
    P_.section(SB[6], 'Explicit — 初めの言葉が、もう 1 度', '%s に、声の初めの言葉が戻る。トラック 18 は、5 回目の自分の終わりで、曲と一緒に消える' % VT[14])
    return P_

META = dict(B.META); D0 = dict(B.META['dose']); GMS = [6, 8, 10, 11, 1, 3, 5]; WHS = [0, 2, 4, 5, 7, 9, 11]
sp_of = lambda nm: [[a, b] for n_, r_, a, b, *_ in P18 + P8 if n_ == nm]
D0.update({'kstems': B.BNAMES + GNAMES, 'windows': B.WINS + GW, 'pairspans': [[a, b] for a, b, c, _, _ in RUNS if b - a > 4.0],
           'ground': {nm: sp_of(nm) for nm in GNAMES}, 'xstems': ['A7'], 'kg': {'A7': KG7}, 'targets': [['A7', round(T_E + DL + 0.4, 2), round(T_E + DL + 7.6, 2), -26.0]], 'starts18': ST18, 'starts8': [T_ON] + [round(t, 2) for t in S8], 'end18': round(E18, 2), 'end8': round(E8, 2),
           'colours': {'white': [[a, b] for a, b, c, _, _ in RUNS if c == 'w'], 'black': [[a, b] for a, b, c, _, _ in RUNS if c == 'b'], 'mixed': [[a, b] for a, b, c, _, _ in RUNS if c == 'x']},
           'scales': B.META['dose']['scales'] + [['トラック 18 (+1)', 'B18', sp_of('B18'), GMS, 'G♭ の長音階'], ['トラック 18 (そのまま)', 'W18', sp_of('W18'), WHS, '白い鍵盤'],
                                                 ['トラック 8 (+6)', 'B8', sp_of('B8'), GMS, 'G♭ の長音階'], ['トラック 8 (+5)', 'W8', sp_of('W8'), WHS, '白い鍵盤']],
           'sections': [['初め (声・トラック 18・トラック 8)', B.T_INC, KEYS[0][3]]] + B.SEC[1:-1] + [['終わり (声・トラック 18・トラック 8)', B.KFULL[4][1], B.END]]})
META.update({'title': 'Requiem BADA — CCCXXXI · Una volta, e sempre', 'fixed_peak': E('FIXPEAK', '1.26'),
             'subtitle': '声の初めの言葉は 1 回。トラック 18 とトラック 8 は、曲の全域に、止めずに流す。♩=60',
             'footer': ['tablet326 の声と鍵盤は、そのまま (初めの言葉だけ 1 回に)。トラック 18 は頭から終わりまで 5 回、トラック 8 は 4 回と少し、続けて流す。',
                        '高さは tablet209 と同じ (トラック 8 は 4 度上)。黒い鍵盤の所だけ 1 半音上げて、止めずに流す。下の合計は、鍵盤の 5 dB 下。',
                        '速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % B.TOTAL],
             'dose': D0})

if __name__ == '__main__':
    compose.main(OUT, seed=331, bpm=B.BPM, builder=build, meta=META, extras=B.extras, post=B.post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')))
    print('高さの区間: ' + ' '.join('%.1f〜%.1f%s' % (a, b, c) for a, b, c in CR))
    for lab, beds, st in (('トラック 18', P18, ST18), ('トラック 8', P8, [T_ON] + S8)):
        print('%s の区間 (%d 個): ' % (lab, len(beds)) + ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f〜%.1f 秒)' % (n, a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in beds))
        print('  頭から始まる所: ' + ' '.join('%s (%.1f)' % (mmss(t), t) for t in st) + ' | 止まる所: %.1f 秒' % (E18 if beds is P18 else E8))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in D0['windows'])) for nm in D0['kstems']) + ' | ' + ' '.join('%s %d' % (k, sum(w[6] == k for w in D0['windows'])) for k in ('pair', 'solo', 'lift', 'fixed')))
