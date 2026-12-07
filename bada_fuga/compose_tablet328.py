#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXVIII · Due voci, due tracce (トラック 18 とトラック 8 を全体に通して、tablet326 を重ね、光輪様の声に月読様の若い淑女の 3 声を重ねる)
  依頼: 「トラック18とトラック8を全体に通して、tablet209にtablet326を、重ねて、共鳴的な倍音の月読様の若い淑女の声を3声で、重ねて、作ってください」
  読み方 (こちらの判断):
    「tablet209 に tablet326 を重ねて」「トラック 18 とトラック 8 を全体に通して」
      tablet209 = 光輪様の声 + トラック 18 + トラック 8。その声は tablet326 にもう入っている (同じ声を取り出して置き直したもの)。
      できあがった 2 曲をそのまま足すことはしない: 同じ声が、違う言葉を同時に話すことになる (聞き取れない)。黒い鍵盤の所は、ニ短調の tablet209 と半音でぶつかる。
      そこで、tablet209 の残りの半分 = トラック 18 とトラック 8 を、tablet326 の全体の下に通す (tablet326 では 2 つ目の録音の下だけ、tablet327 では言葉の所だけだった)
    トラック 18: 鍵盤の録音ごとに、頭から 1 回通す。高さは鍵盤の色に合わせる (黒い鍵盤の所は 1 半音上、白い鍵盤の所はそのまま; tablet89 と同じ動かし方)
      ・初め: 声の言葉の 3.4 秒後に頭が入る形を 3 回 (tablet327 と同じ)。3 回目は、そのまま 1 つ目の録音の下を、自分の終わり (3:00) まで
      ・2 つ目の録音の下は、tablet326 のまま (tablet209 の真ん中 = トラック 8 とトラック 18)
      ・3 つ目・4 つ目の録音: 言葉が戻る所の 3.4 秒後に、頭から。5 つ目の録音: 入りから。曲の終わり: 言葉の 3.4 秒後に、頭をもう 1 度
    トラック 8: いちばん下の地 (じ)。6 半音下げて (黒い鍵盤の所。変ホ短調)、5 半音下げて (白い鍵盤の所。白い鍵盤の 6 音だけ)。和音が 3.4 秒 / 3.2 秒ごとに替わる。
      ・1 回目: 初めのトラック 18 と一緒に入り、自分の休み (3:06 から小さくなって、3:15 に消える) まで。1 つ目の録音は 3:19 に終わる。2 回目: 3 つ目の録音の言葉 (7:09) の 3.4 秒後に、トラック 18 と一緒に入り、曲の終わりまで
        (終わりの言葉の所で、自分の終わりの和音 = 変ホ短調に着いて消える)
    下の合計: 鍵盤が 4、下が 1 の近く (tablet326 と同じ考え方)。足した所では、tablet326 の下のテープ (tablet89・tablet324) を鍵盤の 9 dB 下 (tablet326 は 6 dB 下) に下げ、
      トラック 18 を 9 dB 下、トラック 8 を 12 dB 下に。合わせると鍵盤の 5 dB 下。鍵盤は tablet326 のまま
    「共鳴的な倍音の月読様の若い淑女の声を 3 声で、重ねて」
      声は make_voice328.py: calma の声 (光輪様の声と同じ言葉・同じ間合い) から作った、基音・ちょうど 2 倍・ちょうど 3 倍の 3 声 (1 : 2 : 3)。基音の中央値 B♭3。
      光輪様の声と、同じ言葉を、同じ瞬間に重ねる (2 つの声が違う言葉を同時に話すことはない)。1 回目の言葉 (0:08) だけは光輪様ひとり。2 回目 (0:20) から、最後まで一緒
      大きさ: 月読様は、光輪様の 3 dB 下。2 つを合わせた大きさが、tablet326 の光輪様ひとりの大きさと同じになるように、重なる所では光輪様を 1.75 dB 下げる
        (声の全体の大きさは、どこでも tablet326 と同じ。そのまま足すと、声が 1.75 dB 大きくなって、山も 1.7 dB 上がる)
    声と結ぶ (bond) のは tablet326 と同じ: 声のいる間、曲の言葉の帯域は、声 (2 つの声の和) の 6 dB 下を超えない
  鍵盤は、速さも高さも変えない。楽器は何も加えない。これは音楽で、薬ではない
  使い方: python compose_tablet328.py <wav のフォルダ> <chords328.json> [score_tablet328.json]
    wav のフォルダ: compose_tablet327.py と同じもの + voce328.wav (make_voice328.py) + t8_g.wav (scala.py: トラック 8 の 1,3,6,8,10,11 を下げたもの。5 半音下げると白い鍵盤の 6 音)
    chords328.json: chords327.json に、voce328 を足したもの (analyze_chords.py)
"""
import sys, os, json
if len(sys.argv) < 4: sys.argv.append('score_tablet328.json')
E = lambda k, v: float(os.environ.get(k, v))
KN = json.loads(os.environ.get('KN', '{"W89":[0.685,0.874,1.011,1.13,0.873,0.539,0.611,0.648,0.734,0.789,1.077,0.712,0.945,1.042,0.498,0.879,0.795,0.569,0.653,0.538,1.13,1.208,0.485,0.945,0.573,0.461,0.735,0.788,0.471,0.709,0.59,0.367,0.47,0.389,0.462,0.58],"B89":[0.705,0.583,0.731,0.349,0.547,0.823,0.667,0.671,1.338,2.0,0.593],"W209":[2.0,2.0,2.0,2.0,1.796,1.145,1.196,1.238,0.891,0.843,0.724,0.694,0.976,0.634,0.983,1.689,0.52,1.052,0.765,0.907,0.909,1.212,1.048,1.824],"B209":[0.799,0.645],"T324":[0.25,0.382,0.528,0.511,0.25,0.421,0.683,0.31,0.333,0.567,0.524,0.45,0.623,0.535,0.7],"W18":[0.522,2.0,1.387,0.753,0.811,0.978,0.78,1.325,1.0,2.0,2.0,0.803,1.168,0.712,0.626,0.638,0.584,1.067,1.38,0.618,0.618,1.351,0.711,1.002,1.399,0.803,0.563,1.023,0.773,0.66,0.547],"B18":[0.396,0.437,0.266,0.618,1.113,1.27,0.645,0.911,0.885,0.386,0.453,1.952,0.672,0.432,1.127,0.754,1.159,0.871,1.189,0.846,0.754,1.147],"W8":[0.602,0.777,0.74,0.586,0.522,0.577,0.562,0.594,0.628,0.552,0.691,0.858,2.0,1.313,1.266,1.059,1.287,1.23,0.904,0.25,0.65,0.655,0.416,0.767,0.635,0.607,0.528,1.353,0.278,0.513,0.409,0.406,0.602],"B8":[1.653,0.441,0.667,0.283,0.742,1.12,0.369,0.538,0.25,0.308,0.56,0.686,0.25,0.598,2.0,0.386,0.25,0.531,0.498,0.443,0.503,0.539,0.417,0.302,0.541,0.905,1.88]}'))                 # 下のテープのつまみ: 段ごとに、窓の順 (この曲で量り直したもの)
KHUSH = json.loads(os.environ.get('KHUSH', '{"T324":[8]}'))           # 息をひそめる窓 (tablet326 と同じ所)
os.environ['KN'] = json.dumps(KN); os.environ['KHUSH'] = json.dumps(KHUSH)
import compose_tablet326 as B                               # tablet326 の楽譜を読み込む (声・鍵盤・下のテープ)。下のテープのつまみだけ、上の KN に替わる
from compose import *
import compose
OUT = B.OUT; RATE = B.RATE; mmss = B.mmss; KEYS = B.KEYS; VT = B.VT; SB = B.SB
RB, R18, R8 = E('RB', '9.0'), E('R18', '9.0'), E('R8', '12.0')       # 鍵盤に対して: tablet326 の下のテープ (足した所)、トラック 18、トラック 8 (dB 下)
SOLO8 = E('SOLO8', '7.0')                                    # 鍵盤のいない所 (初めと終わり) のトラック 8: 鍵盤の平均の 7 dB 下 (−32 dB)
DL = E('DL', '3.4')                                          # 声の言葉が始まってから、トラック 18 の初めの音まで (秒)。tablet209・tablet327 と同じ
T18_ON, T18_LOOP, T18_F, T18_END, T18_LEN = 0.96, 10.27, 10.75, 15.5, 149.07    # トラック 18 (録音の秒): 初めのはっきりした音、くり返す時に消える所、ヘ長調の和音の終わり、初めの節の終わり、長さ (136 秒から先は −33 dB より小さい)
T8_ON, T8_CH, T8_LEN = 0.73, 2.402, 236.5                    # トラック 8 (録音の秒): 初めの和音、和音の間隔、音が消える所 (ファイルは 249 秒。232 秒から先は −33 dB より小さい)
T8_REST = 135.0                                              # トラック 8 の、自分の休みの終わり (127.5 秒から小さくなって、135.0 秒で次の節が始まる)。1 回目は、この休みで終わる
PRE18, PRE8 = 0.25, 0.25
KG = json.loads(os.environ.get('KG', '{"A1":0.2581,"A5":0.2035,"A7":0.259}'))                 # トラック 18 の頭 (鍵盤のいない所・静かな所) のつまみ (量った結果)
TG = {'A1': -26.0, 'A5': -28.0, 'A7': -26.0}                 # その大きさの目当て (dB; tablet327 と同じ)
VDUO = E('VDUO', '0.8177')                                   # 光輪様の声: 月読様と重なる包では、この倍率 (−1.75 dB)。2 つを合わせた大きさが、光輪様ひとりの大きさと同じになるように量った
GU = E('GU', '0.6284')                                       # 月読様の声のつまみ (重なる所の光輪様の声の 3 dB 下になるように量った)
U_LAG = E('U_LAG', '-0.008')                                 # 月読様の声は、音量の形が光輪様の声より 8 ms ほど早い (量った: 量り方ごとに 4〜15 ms)。そのぶん遅く置く
B.CF.update({'t18_b': 0.915, 't18_w': 0.891, 't8_w': 0.955, 't8_g': 0.900})       # ふるいの写しの大きさ (元に対して)
B.RAW.update({'t18_b': 'track18', 't18_w': 'track18', 't8_w': 'track08', 't8_g': 'track08'})
COL18, COL8, COLU = (240, 150, 120), (130, 190, 235), (205, 225, 255)
B.COLB.update({'W18': (245, 185, 150), 'B18': COL18, 'W8': (165, 215, 240), 'B8': COL8})
F18 = {'w': ('W18', 't18_w', 0), 'b': ('B18', 't18_b', 1)}; F8 = {'w': ('W8', 't8_g', -5), 'b': ('B8', 't8_w', -6)}
LANE = {0: 0, 1: 4, 2: 5}                                    # 段の並び: 光輪様の声、月読様の声、トラック 18、トラック 8、鍵盤、下のテープ
for p in B.PLAYS: p['lane'] = LANE[p['lane']]
for k in range(1, len(B.VPLAN)):                             # 月読様と重なる包 (2 回目の言葉から先の全部): 光輪様の声と、その響きを VDUO 倍に
    assert B.PLAYS[2 * k]['grp'] == 'V' and B.PLAYS[2 * k + 1]['grp'] == 'VH'
    B.PLAYS[2 * k]['gain'] *= VDUO; B.PLAYS[2 * k + 1]['gain'] *= VDUO
for w in B.WINS:                                             # tablet326 の下のテープ: 足した所 (tablet89・tablet324 の所) は、鍵盤の 9 dB 下に
    if w[0] in ('W89', 'B89', 'T324') and w[7] == B.RATIO: w[7] = RB
PH_T = sorted([t for w, t in B.VPLAN if w == 'ph'] + [t for w, t in B.VPLAN if w == 0])        # 初めの言葉が聞こえる所 (曲の秒)
assert PH_T[:3] == [8.0, 20.0, 32.0] and len(PH_T) == 6, PH_T
T_W, T_B, T_E = PH_T[3], PH_T[4], PH_T[5]

def runs_of(k):
    """k 番目の録音の、色の区間 (曲の秒)。r (鍵盤が休む所) は、前後の同じ色とつなぐ"""
    out = []
    for fa, fb, c in B.COLOR[k]:
        if out and (c == 'r' or (out[-1][3] and c == out[-1][2])): out[-1][1] = B.ksong(k, fb); out[-1][3] = c == 'r'
        else: out.append([B.ksong(k, fa), B.ksong(k, fb), c, False])
    return [(a, b, c) for a, b, c, _ in out]

def tape_pass(fam, ks, t_on, pos, pre0, fi0, src_len, solo=B.SOLO, lead=None, tail_to=None, fo_end=2.0):
    """鍵盤の色に合わせて回す、1 回ぶんのテープ (compose_tablet326 の下のテープと同じ作り)。
      fam = 色 → (段, 写し, 半音)。ks = 下を通る録音の番号 (続き番号)。t_on = 鳴り始める曲の秒、pos = その時のテープの位置 (元の秒)。pre0・fi0 = 初めの区間の、前の余白と入りの時間
      lead = 初めの録音より前から鳴る時の色 (初めの録音の初めの区間と同じ色のこと)。tail_to = 終わりの区間を、ここ (曲の秒) まで伸ばす。src_len = テープの長さ (超える前に止める)
      色が混ざる所 (x) は、音を出さずに回り続ける。返り値: BEDS の形の並び [(段, 写し, 始まり, 終わり, 半音, 元の秒, 入り, 消え, None, solo)] と、止まった時の位置"""
    out = []; t = t_on; r = None; first = True; done = False
    for n_k, k in enumerate(ks):
        rs = runs_of(k)
        for j, (a, b, c) in enumerate(rs):
            if done or b <= t: continue
            if first and lead is not None and c == lead: a = t                                # 録音より前から鳴り始める (声だけの所)
            a = max(a, t)
            if c == 'x':
                last_x = n_k == len(ks) - 1 and j == len(rs) - 1
                if not (last_x and tail_to is not None): pos += (b - a) * (r or 1.0)          # 音を出さずに回る
                t = b; continue
            name, rid, semis = fam[c]; r = RATE(semis); pre = pre0 if first else 1.0; fi = fi0 if first else 2.0; post = 1.0; fo = 2.0
            last_run = j == len(rs) - 1 or all(cc == 'x' for _, _, cc in rs[j + 1:])           # この録音の、終わりの鳴る区間
            if last_run and n_k < len(ks) - 1: post = KEYS[ks[n_k + 1]][3] - b - 0.5          # 次の録音が入る少し前まで伸ばす
            if last_run and n_k == len(ks) - 1 and tail_to is not None: post = min(tail_to - b, (src_len - 0.2 - pos - (b - a) * r) / r); fo = fo_end       # テープが先に終わる時は、そこまで
            if pos + (b - a) * r > src_len - 0.3: b = a + (src_len - 0.3 - pos) / r; post = 0.0; fo = 0.5; done = True       # テープの終わり
            out.append((name, rid, a - pre, b + post, semis, pos - pre * r, fi, fo, None, solo)); pos += (b - a) * r; t = b; first = False
            if last_run and n_k < len(ks) - 1 and not done: gap = KEYS[ks[n_k + 1]][3] - b; pos += gap * r; t = KEYS[ks[n_k + 1]][3]          # 録音の変わり目も、回り続ける
    return out, pos

R1b = RATE(1)
# トラック 18 (4 回): 1 つ目の録音の下 (初めの 3 回目の続き)、3 つ目、4 つ目 (頭は別の段)、5 つ目
P18 = []
P18 += tape_pass(F18, [0], PH_T[2] + DL + (T18_END + 0.29 - T18_ON) / R1b, T18_END + 0.29, 0.3, 0.3, T18_LEN, lead='b')[0]                  # 節の終わりの休みの後から
P18 += tape_pass(F18, [2], T_W + DL, T18_ON, PRE18, 0.03, T18_LEN)[0]                                                                    # 3 つ目: 言葉 (7:09) の 3.4 秒後に、頭から (そのままの高さ)
G4 = T_B + DL + 7.6                                                                                                                       # 4 つ目: 頭 (別の段) が消える所から、下へ続く
P18 += tape_pass(F18, [3], G4, T18_ON + 7.6 * R1b, 0.0, 1.6, T18_LEN)[0]
P18 += tape_pass(F18, [4], KEYS[4][3] + 0.4, T18_ON, PRE18, 0.03, T18_LEN)[0]                                                             # 5 つ目: 入りから、頭から
# トラック 8 (2 回): 初めのトラック 18 と一緒に入って 1 つ目の録音の終わりまで。3 つ目の録音の言葉のトラック 18 と一緒に入って、曲の終わりまで
P8 = tape_pass(F8, [0], PH_T[0] + DL, T8_ON, PRE8, 0.2, T8_REST, solo=SOLO8, lead='b')[0]                                                  # 1 回目: 自分の休みで終わる (休みの後の節は、1 つ目の録音の終わりに 4 秒だけ掛かるので、入れない)
P8b, POS8 = tape_pass(F8, [2, 3, 4], T_W + DL, T8_ON, PRE8, 0.2, T8_LEN, solo=SOLO8, tail_to=B.END_T, fo_end=3.0); P8 += P8b                  # 2 回目: 7:09 の言葉の 3.4 秒後に、トラック 18 と一緒に (初めと同じ形)
GL = []; GW = []; cnt = {}
GTAG = {'B18': 'トラック 18 — 1 半音上げて (黒い鍵盤の所)', 'W18': 'トラック 18 — そのままの高さで (白い鍵盤の所)', 'B8': 'トラック 8 — 6 半音下げて、ゆっくり (地)', 'W8': 'トラック 8 — 5 半音下げて (白い鍵盤の所)'}
for beds, lane, ratio in ((P18, 2, R18), (P8, 3, R8)):
    for name, rid, a, b, semis, off0, fi, fo, tail, solo in beds:
        cl, ws = B.bed(name, rid, a, b, semis, off0, fi, fo, tail, solo, cnt.get(name, 0))
        if cnt.get(name, 0) == 0: cl[0]['tag'] = GTAG[name]
        cnt[name] = cnt.get(name, 0) + len(ws)
        for c in cl: c['lane'] = lane
        for w in ws:
            if w[7] == B.RATIO: w[7] = ratio
        GL += B.shade(B.RAW.get(rid, rid), cl); GW += ws
# トラック 18 の頭 (つまみを決めた段): 初めの 3 回、4 つ目の録音の入り、曲の終わり
def head(t0, src_end, fout, grp, tag):
    r = R1b; off = T18_ON - PRE18 * r
    return B.play('t18_b', t0 + DL - PRE18, KG[grp] * B.CF['t18_b'], 1, off, src_end - off, 2, COL18, tag, grp, fin=0.03 * r, fout=fout * r)
HL = [head(PH_T[0], T18_LOOP, 1.3, 'A1', 'トラック 18 の頭 — 1 半音上げて。声の言葉の 3.4 秒後に入る (12 秒ごとに 3 回)'), head(PH_T[1], T18_LOOP, 1.3, 'A1', ''),
      head(PH_T[2], T18_END, 0.5, 'A1', '3 回目は、そのまま 1 つ目の録音の下へ'), head(T_B, T18_F, 1.6, 'A5', 'トラック 18 の頭 — 1 半音上げて。そのまま下へ続く'), head(T_E, T18_F, 2.5, 'A7', 'トラック 18 の頭 — 1 半音上げて')]
# 月読様の若い淑女の声 (倍音の 3 声): 光輪様の声と同じ言葉を、同じ瞬間に。1 回目の言葉だけは重ねない
RU = 'voce328'
ULEV = json.loads(os.environ.get('ULEV', '[-1.28,-0.95,-0.59,-0.75,-0.33,0.68,0.56,0.36,0.48,0.34,0.51,0.08]')); UPH = E('UPH', '-1.06')      # 包ごとの大きさ (dB; 話している所の平均を 0 として)。量った値
UL = []; USPAN = []
for k, (what, t) in enumerate(B.VPLAN):
    if k == 0: continue
    if what == 'ph': on, we, lev, fo, end = B.PH0, B.PH1, UPH, B.PH_FO, B.PH1 + B.PH_FO
    else:
        on, we, gap, _ = B.DOSE[what]; lev = ULEV[what]; last = what == len(B.DOSE) - 1; fo = 2.0 if last else min(gap, B.V_FOUT); end = B.V_LEN - 0.6 if last else we + fo
    off = on - B.V_PRE; tag = '月読様の若い淑女の声 (倍音の 3 声) — 光輪様と同じ言葉を、同じ瞬間に' if k == 1 else ''
    p = B.play(RU, t - B.V_PRE - U_LAG, GU * 10 ** (-lev / 20.0), 0, off, end - off, 1, COLU, tag, 'U', fin=B.V_FIN, fout=fo, faithful=True)
    UL += [p, B.send(p, B.HALO, 'UH')]; USPAN.append((t, t + (we - on)))
B.PLAYS += HL + GL + UL
XSTEMS = ['A1', 'A5', 'A7']; GNAMES = ['W18', 'B18', 'W8', 'B8']
SPAN = {'A1': [PH_T[0] + DL + 0.4, PH_T[0] + DL + 7.6], 'A5': [T_B + DL + 0.4, T_B + DL + 7.2], 'A7': [T_E + DL + 0.4, T_E + DL + 7.6]}

def build():
    P_ = Piece(B.TOTAL)
    for q in range(B.TOTAL * BPB): P_.harm[q] = B.harm_at(q)
    for k in range(B.TOTAL): P_.tempo[k] = B.BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, B.TOTAL)
    P_.section(SB[0], 'Incipit — 光輪様の言葉に、月読様の 3 声が重なる (♩=60)', '初めの 2 小節は無音。%s は光輪様ひとり。%s から、月読様の若い淑女の 3 声が、同じ言葉を同じ瞬間に。言葉の 3.4 秒後に、トラック 18 の頭とトラック 8' % (VT[0], VT[1]))
    P_.section(SB[1], 'I. 12/04 20:16 — トラック 18 とトラック 8 が下を流れる', '%s から 1 つ目の録音。トラック 18 は、初めからそのまま続いて、自分の終わり (%s) まで。トラック 8 と tablet89 も下に' % (mmss(KEYS[0][3]), mmss(P18_END[0])))
    P_.section(SB[2], 'II. 12/07 15:48 — 下に tablet209 の真ん中', '%s から 2 つ目の録音。下は tablet209 の真ん中 (トラック 8 とトラック 18)。ここは tablet326 のまま。声は 2 つ一緒に' % mmss(KEYS[1][3]))
    P_.section(SB[3], 'III. 12/07 15:55 — トラック 18 が頭から (白い鍵盤)', '%s から 3 つ目の録音。%s の言葉の 3.4 秒後に、トラック 18 が頭から (そのままの高さ)。トラック 8 も一緒に入って、曲の終わりまで' % (mmss(KEYS[2][3]), VT[12]))
    P_.section(SB[4], 'IV. 12/07 15:57 — トラック 18 が頭から (黒い鍵盤)', '%s から 4 つ目の録音。%s の言葉の 3.4 秒後に、トラック 18 が頭から (1 半音上)。そのまま、この録音の終わりまで' % (mmss(KEYS[3][3]), VT[13]))
    P_.section(SB[5], 'V. 12/07 16:00 — トラック 18 が頭から', '%s から 5 つ目の録音。トラック 18 が頭から。2 つの声の終わりの 2 包は %s から' % (mmss(KEYS[4][3]), VT[14]))
    P_.section(SB[6], 'Explicit — 2 つの声の言葉が、もう 1 度', '%s に、2 つの声が初めの言葉を。3.4 秒後に、トラック 18 の頭。トラック 8 は、自分の終わりの和音で消える' % VT[16])
    return P_

P18_END = [b for name, rid, a, b, *_ in P18 if a < KEYS[1][3]][-1:]
META = dict(B.META); D0 = dict(B.META['dose']); GMS = [6, 8, 10, 11, 1, 3, 5]; WHS = [0, 2, 4, 5, 7, 9, 11]
sp_of = lambda nm: [[a, b] for n_, r_, a, b, *_ in P18 + P8 if n_ == nm]
D0.update({'kstems': B.BNAMES + GNAMES, 'windows': B.WINS + GW, 'xstems': XSTEMS, 'ustems': ['U', 'UH'], 'kg': {k: KG[k] for k in XSTEMS},
           'targets': [[k, round(SPAN[k][0], 2), round(SPAN[k][1], 2), TG[k]] for k in XSTEMS], 'uspans': [[round(a, 2), round(b, 2)] for a, b in USPAN],
           'cells': [[t, t + DL] for t in PH_T], 'ground': {nm: sp_of(nm) for nm in GNAMES},
           'scales': B.META['dose']['scales'] + [['トラック 18 (+1)', 'B18', sp_of('B18'), GMS, 'G♭ の長音階'], ['トラック 18 (そのまま)', 'W18', sp_of('W18'), WHS, '白い鍵盤'],
                                                 ['トラック 8 (−6)', 'B8', sp_of('B8'), GMS, 'G♭ の長音階'], ['トラック 8 (−5)', 'W8', sp_of('W8'), WHS, '白い鍵盤']],
           'sections': [['初め (声・トラック 18・トラック 8)', B.T_INC, KEYS[0][3]]] + B.SEC[1:-1] + [['終わり (声・トラック 18・トラック 8)', B.KFULL[4][1], B.END]]})
META.update({'title': 'Requiem BADA — CCCXXVIII · Due voci, due tracce', 'fixed_peak': E('FIXPEAK', '1.265'),
             'subtitle': 'トラック 18 と 8 を全体に通し、光輪様の声に、月読様の若い淑女の 3 声を重ねる。♩=60',
             'footer': ['tablet326 の鍵盤は、そのまま。トラック 18 は鍵盤の録音ごとに頭から、トラック 8 は 6 半音下げてゆっくり、曲の全体の下に通す。',
                        '月読様の若い淑女の声 (基音・2 倍・3 倍の 3 声) は、光輪様と同じ言葉を、同じ瞬間に。2 つを合わせた大きさは、tablet326 の声と同じ。下の合計は、鍵盤の 5 dB 下。',
                        '速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % B.TOTAL],
             'dose': D0})

if __name__ == '__main__':
    compose.main(OUT, seed=328, bpm=B.BPM, builder=build, meta=META, extras=B.extras, post=B.post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')))
    for lab, beds in (('トラック 18', P18), ('トラック 8', P8)):
        print('%s の区間: ' % lab + ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f〜%.1f 秒)' % (n, a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in beds))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in D0['windows'])) for nm in D0['kstems']) + ' | ' + ' '.join('%s %d' % (k, sum(w[6] == k for w in D0['windows'])) for k in ('pair', 'solo', 'lift', 'fixed')))
    print('月読様の声: ' + ' '.join('%.1f〜%.1f' % sp for sp in USPAN))
