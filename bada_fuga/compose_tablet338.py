#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXVIII · Danza e Messa · 195 / 437 (キルト音楽とミサ曲を合わせて、tablet209 のドローンと 2 人の声を置く)
  届いたもの: 20261218_171055.mp3 (鍵盤 1 分 3 秒)、20261226_172952.mp3 (鍵盤 3 分 3 秒)、20261226_173429.mp3 (鍵盤 1 分 53 秒)、20261226_173640.mp3 (鍵盤 5 分 40 秒)
  依頼: 「キルト音楽に、ミサ曲を併せて、tablet209を、195Hzと437Hzの相対を利用して、曲の周波数のサポートを、相方同士が両方の引き立て役を果たして、
          きつい音に高音の金属音を省いて、そのきつい音と高音の金属音が引き立て役になっていることで、女神様にゼウスの声が聞こえるのを、編集して、曲を作ってください。」
        途中で: 声の割り当ては「ゼウス 195・女神様 437」(聞き返しへの答え)。「きつい音です。吃音ではありません。」「とびとびの音ではない、金属音で、取り除いてください」
  読み方 (こちらの判断):
    「キルト音楽」= 12/18 17:10 の鍵盤 (CCCXXXII で「キルトの曲」とした録音。黒い鍵盤の 5 音)。「ミサ曲」= 12/26 の 3 本の鍵盤 (17:29・17:34・17:36)。録った順に並べる
      3 本のどれが、ミサのどの楽章かは、読み取れなかった。それで、Messa I・II・III と番号だけを付けた
    「併せて」= キルトの曲をひとりで 1 回、ミサ曲を 3 本、そして終わりの黒い鍵盤の所で、キルトの曲をミサ曲に重ねる (量って、濁りの小さい所)
    「tablet209 を」= tablet209 から 3 つを使う: ドローン (トラック 8 とトラック 18 の、決めた 2 音だけ)、ゼウスの声 (録音の声)、女神様の声 (同じ声から作る)
    「195 Hz と 437 Hz の相対」= 2 つの声の高さの比 437 ÷ 195 = 2.241 (長 9 度 = 5 度を 2 つ重ねた幅)。ゼウスの声の中心を 195 Hz、女神様の声を、どの時刻でもその 2.241 倍に置く (make_voice338.py)
      2 人の間の 5 度の音は D。ドローンは、声のいる所で G と D を鳴らす (G = ゼウスの音、D = 2 人の真ん中の音)
      G と A は白い鍵盤の音。黒い鍵盤の 5 音とは半音でぶつかる。それで、2 人の声は、白い鍵盤で弾いている所 (17:36 の初めの 3 分 13 秒) にだけ置く
    「相方同士が両方の引き立て役」= 前に出る役を、順に渡す。I はキルトの曲が前でドローンが下。IV は 2 人の声が前で、鍵盤とドローンが支える。V はミサ曲が前で、キルトの曲が 3 dB 下で添う
      周波数では (量った値): 350 Hz より下は鍵盤が強く、350 Hz より上は声が強い。ドローンは、鍵盤の 10 dB 下で、初めから終わりまで鳴る。女神様の声は、ゼウスの声の 9 dB 下で、後ろに置く
    「きつい音と、高音の金属音を省いて」= 鍵盤の 4 本と、ドローンと、2 人の声の、全部の材料から、金属の高い音 (1.8〜9 kHz に動かずに残る細い山) を取り除く (limpido338.py)。仕上がった曲を、きつい音の 3 本の線 (aspro337.py) で量る
      「吃音」は言い直された (きつい音・金属音のこと)。鍵盤の弾き出しの、とびとびの音は、そのまま残す
  鍵盤は、速さも高さも変えない (A = 440 Hz の調律のまま)。楽器は何も加えない。ドローンは鍵盤の調律に合わせる (テープのように、半音の数だけ移す)。これは音楽で、薬ではない
  形 (♩=60、1 小節 = 4 秒):
    Bordone        0:08  初めの 2 小節は無音。ドローン (E♭ と B♭)
    I.   Danza     0:16  キルトの曲 (12/18 17:10) を、ドローンの上でひとりで
    II.  Messa I   1:20  ミサ曲 1 (12/26 17:29)。黒い鍵盤
    III. Messa II  4:20  ミサ曲 2 (12/26 17:34)。黒い鍵盤
    IV.  Zeus e la dea  6:12  ミサ曲 3 (12/26 17:36) の白い鍵盤の所。ドローンは G と D。ゼウスの声 (195 Hz) と、女神様の声 (437 Hz) が、同じ時刻に、初めから終わりまで 1 回
    V.   Messa e danza  9:25  ミサ曲 3 が黒い鍵盤に替わる。ドローンは E♭ と B♭ に戻る。9:52 から、キルトの曲がもう 1 度、ミサ曲に重なる
    Explicit       11:48 ごろ  ミサ曲が自分で消える。ドローンが閉じる
  使い方: python compose_tablet338.py <wav のフォルダ> <chords338.json> [score_tablet338.json]
    wav のフォルダ: r1218_1710.wav・r1226_1729.wav・r1226_1734.wav・r1226_1736.wav (届いた 4 本を wav にして、limpido338.py togli に通したもの)、
      t209_d.wav (tablet209 の音から、D と A のほかの 10 音を 36 dB 下げた写し。scala.py。これも limpido338.py togli に通す)、zeus195.wav・dea437.wav (make_voice338.py で作って、limpido338.py togli に通したもの)
    chords338.json: analyze_chords.py で、鍵盤の 4 本を読んだもの
    環境変数 SOLO338 (例 K,DR): その組だけを鳴らす (量るための段。K = 鍵盤、DR = ドローン、Z = ゼウスの声、D = 女神様の声)
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet338.json'
E = lambda k, v: float(os.environ.get(k, v))
GKEY = E('GKEY', '0.28')                                    # 鍵盤 (つまみは、初めから終わりまで動かさない)
G_Q2 = E('G_Q2', '0.2')                                     # ミサ曲に重ねる時のキルトの曲: ミサ曲の 3 dB 下
G_DR = E('G_DR', '0.064')                                   # ドローン (鍵盤が入ってからは、終わりまで 1 つの値。鍵盤の 10 dB 下になるように量った)
G_DRP = E('G_DRP', '0.101')                                 # 初めのドローン (鍵盤が入る前の 8 秒): 4 dB 前に出す
G_Z = E('G_Z', '0.22')                                      # ゼウスの声
G_D = E('G_D', '0.078')                                     # 女神様の声 (ゼウスの声の 9 dB 下)
SOLO = [s for s in os.environ.get('SOLO338', '').split(',') if s]
LEAD = 0.25                                                 # 録音は、音の始まりの 0.25 秒前から
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
mmss = lambda t: '%d:%02d' % (int(t + 1e-6) // 60, int(t + 1e-6) % 60)
# 鍵盤の録音 (録音の秒): 音の始まり、終わり
RQ, Q_ON, Q_END = 'r1218_1710', 2.5, 63.2                    # キルトの曲 (12/18 17:10)。初めから終わりまで黒い鍵盤。終わりは弾いている途中で切れている
R1, M1_ON, M1_END = 'r1226_1729', 6.8, 183.1                 # ミサ曲 1 (12/26 17:29)。6.8 秒から、音が 1 つずつ間をあけて鳴る。21.5 秒から続けて弾く。終わりは弾いている途中で切れている
R2, M2_ON, M2_END = 'r1226_1734', 3.2, 113.1                 # ミサ曲 2 (12/26 17:34)。終わりは弾いている途中で切れている
R3, M3_ON, M3_END = 'r1226_1736', 2.7, 339.5                 # ミサ曲 3 (12/26 17:36)。終わりは、自分で消える (337 秒から 2 秒で)
M3_BK = 196.0                                                # ミサ曲 3 が、白い鍵盤から黒い鍵盤に替わる所 (2 秒ごとに、黒い鍵盤の音の割合を量った。190〜204 秒は、音が 1 つずつ、静かに鳴る)
S_MIX = E('S_MIX', '222.7')                                  # キルトの曲を重ねる所 (ミサ曲 3 の録音の秒)。曲の 9:52 (小節の線)。濁りの指数は 0.135 (黒い鍵盤の所の 162 通りの置き方の中央は 0.158)
# 声 (zeus195.wav・dea437.wav の秒): 音は 5.2 秒から 200.8 秒
V_OFF, V_ON, V_END = 4.2, 5.2, 201.2
# ドローンに使う所 (tablet209 の秒): 声のいない真ん中の、トラック 8 とトラック 18 が両方鳴っている 132 秒。終わったら頭に戻る
D_LO, D_HI = 242.0, 374.0
# 曲の秒
T_PRE = 8.0                                                  # 初めの音 (2 小節の無音の後): ドローン
T_Q1 = 16.0                                                  # キルトの曲 (ひとりで)
T_M1 = 80.0                                                  # ミサ曲 1
T_M2 = 260.0                                                 # ミサ曲 2
T_M3 = 372.0                                                 # ミサ曲 3 (白い鍵盤の所から)。同じ時に、2 人の声
Q_LEN = Q_END - Q_ON
E_Q1, E_M1, E_M2, E_M3 = T_Q1 + Q_LEN, T_M1 + (M1_END - M1_ON), T_M2 + (M2_END - M2_ON), T_M3 + (M3_END - M3_ON)
m3 = lambda f: T_M3 + (f - M3_ON)                            # ミサ曲 3 の録音の秒 → 曲の秒
T_BK = m3(M3_BK)                                             # 黒い鍵盤に替わる所
T_Q2 = m3(S_MIX); E_Q2 = T_Q2 + Q_LEN                        # キルトの曲がもう 1 度
T_V = T_M3 - (V_ON - V_OFF); E_V = T_V + (V_END - V_OFF)      # 声の段の始まりと終わり (声の音は T_M3 から)
T_DW = T_M3 - 1.0                                            # ドローンが G と D に替わる所 (白い鍵盤が始まる 1 秒前を真ん中に、2 秒で入れ替わる)
END_T = float(E('END_T', str(round(E_M3 + 3.0, 1))))         # ドローンが消え終わる所
FAM_D = {'p': ('DR', 't209_d', -11), 'b': ('DR', 't209_d', -11), 'w': ('DR', 't209_d', -7)}       # ドローン: 黒い鍵盤の所は E♭ と B♭ (11 半音下 = 0.53 倍の速さ)、白い鍵盤の所は G と D (7 半音下 = 0.67 倍の速さ)

def play(rid, beat, gain, semis, off, dur, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, tag=tag, grp=grp, fin=fin, fout=fout)
def lane(fam, cr, pos0, fo_end, loop=None, xw=6.0, fi0=1.5):
    """止めずに流す 1 本の段。fam = 色 → (段, 写し, 半音)。cr = 高さの区間 [始まり, 終わり, 色]。pos0 = 鳴り始めのテープの位置。loop = (頭, 終わり): 終わりまで来たら頭に戻る (xw 秒で入れ替わる)。fi0 = 鳴り始めの入りの時間
      返すのは [(段, 写し, 始まり, 終わり, 半音, 元の秒, 入り, 消え, 色)] と、頭に戻った曲の秒の並び"""
    out = []; starts = []; pos = pos0; how = 'start'; i = 0; a = cr[0][0]; t_stop = cr[-1][1]
    while a < t_stop - 1e-6 and i < len(cr):
        ra, rb, c = cr[i]; name, rid, semis = fam[c]; r = RATE(semis)
        if a >= rb - 1e-6: i += 1; continue
        t_wrap = a + (loop[1] - pos) / r if loop else float('inf'); wrap = t_wrap < rb - 1e-6; b = t_wrap if wrap else rb; last = (not wrap) and i == len(cr) - 1
        pre = {'start': 0.0, 'colour': 1.0, 'wrap': xw / 2}[how]; fi = {'start': fi0, 'colour': 2.0, 'wrap': xw}[how]
        post = 0.0 if last else xw / 2 if wrap else 1.0; fo = fo_end if last else xw if wrap else 2.0
        out.append((name, rid, a - pre, b + post, semis, pos - pre * r, fi, fo, c)); pos += (b - a) * r; a = b
        if wrap: pos = loop[0]; how = 'wrap'; starts.append(b)
        else: how = 'colour'; i += 1
    return out, starts

PLAYS = []
# 鍵盤: キルトの曲、ミサ曲 1・2・3、キルトの曲 (ミサ曲 3 の黒い鍵盤の所に重ねる 2 回目)
PLAYS.append(play(RQ, T_Q1 - LEAD, GKEY, 0, Q_ON - LEAD, Q_LEN + LEAD, '', 'K', fin=0.2, fout=1.5))
PLAYS.append(play(R1, T_M1 - LEAD, GKEY, 0, M1_ON - LEAD, (M1_END - M1_ON) + LEAD, '', 'K', fin=0.2, fout=2.0))
PLAYS.append(play(R2, T_M2 - LEAD, GKEY, 0, M2_ON - LEAD, (M2_END - M2_ON) + LEAD, '', 'K', fin=0.2, fout=2.0))
PLAYS.append(play(R3, T_M3 - LEAD, GKEY, 0, M3_ON - LEAD, (M3_END - M3_ON) + LEAD, '', 'K', fin=0.2, fout=1.0))
PLAYS.append(play(RQ, T_Q2 - LEAD, G_Q2, 0, Q_ON - LEAD, Q_LEN + LEAD, '', 'K', fin=0.2, fout=1.5))
# 2 人の声: 同じ時刻に、初めから終わりまで 1 回 (言葉を繰り返さない)
PLAYS.append(play('zeus195', T_V, G_Z, 0, V_OFF, V_END - V_OFF, '', 'Z', fin=0.5, fout=0.4))
PLAYS.append(play('dea437', T_V, G_D, 0, V_OFF, V_END - V_OFF, '', 'D', fin=0.5, fout=0.4))
# ドローン: 初めの音から終わりまで。鍵盤の色に合わせて、E♭ と B♭ ⇄ G と D
PD, SD = lane(FAM_D, [[T_PRE, T_Q1, 'p'], [T_Q1, T_DW, 'b'], [T_DW, T_BK, 'w'], [T_BK, END_T, 'b']], D_LO, 3.0, loop=(D_LO, D_HI), fi0=0.5)
for name, rid, a, b, semis, off0, fi, fo, c in PD:
    r = RATE(semis); PLAYS.append(play(rid, a, G_DRP if c == 'p' else G_DR, semis, off0, (b - a) * r, '', 'DR', fin=fi * r, fout=fo * r))
if SOLO: PLAYS = [p for p in PLAYS if p['grp'] in SOLO]
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_Q1), bar(T_M1), bar(T_M2), bar(T_M3), bar(T_BK) + 1, bar(E_M3)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]
def harm_at(q):
    """画面の和音の名前: 鍵盤の鳴っている所は、鍵盤から読んだもの (ミサ曲が先)。鍵盤のいない所は、ドローンの 2 つの音"""
    for rid, on, t0, t1 in ((R3, M3_ON, T_M3, E_M3), (R2, M2_ON, T_M2, E_M2), (R1, M1_ON, T_M1, E_M1), (RQ, Q_ON, T_Q1, E_Q1)):
        if t0 <= q < t1: c = CH[rid]; return tr(c['chords'][min(int((on + q - t0) / c['win']), len(c['chords']) - 1)])
    return 'Dsus4' if T_DW <= q < T_BK else 'Bbsus4'                                                                 # ドローンの 2 つの音 (G と D、E♭ と B♭)
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Bordone — ドローンが先に鳴る (♩=60)', '初めの 2 小節は無音。%s に、ドローン (E♭ と B♭)。tablet209 のトラック 8 とトラック 18 から、2 つの音だけを残したもの' % mmss(T_PRE))
    P_.section(SB[1], 'I. Danza — キルトの曲 (12/18 17:10)', '%s から、キルトの曲を、ドローンの上でひとりで。黒い鍵盤の 5 音。金属の高い音だけを取り除いた録音 (速さも高さも、そのまま)' % mmss(T_Q1))
    P_.section(SB[2], 'II. Messa I — ミサ曲 1 (12/26 17:29)', '%s から、ミサ曲の 1 本目。初めは、音が 1 つずつ、間をあけて鳴る。%s から続けて弾く。黒い鍵盤' % (mmss(T_M1), mmss(T_M1 + 21.5 - M1_ON)))
    P_.section(SB[3], 'III. Messa II — ミサ曲 2 (12/26 17:34)', '%s から、ミサ曲の 2 本目。黒い鍵盤。ドローンは E♭ と B♭ のまま' % mmss(T_M2))
    P_.section(SB[4], 'IV. Zeus e la dea — ミサ曲 3 (12/26 17:36) の白い鍵盤。2 人の声', '%s から、ゼウスの声 (中心 195 Hz) と、女神様の声 (その 437 ÷ 195 倍。後ろで小さく) が、同じ時刻に。ドローンは G と D' % mmss(T_M3))
    P_.section(SB[5], 'V. Messa e danza — ミサ曲 3 の黒い鍵盤に、キルトの曲が重なる', '%s に、黒い鍵盤へ。ドローンは E♭ と B♭ に戻る。%s から、キルトの曲がもう 1 度、ミサ曲の 3 dB 下で' % (mmss(T_BK), mmss(T_Q2)))
    P_.section(SB[6], 'Explicit — ミサ曲が自分で消える', '%s に、ミサ曲が自分で消える。ドローンが閉じる (%s)' % (mmss(E_M3 - 2.5), mmss(END_T)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        r = RATE(p['semis'])
        add('REC', p['beat'], p['dur'] / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, p['rid'] + '.wav'), off=p['off'], fin=p['fin'], fout=p['fout'], semis=p['semis'], rid=p['rid'] + '.wav', tag=p['tag'], grp=p['grp'])

# 画面の録音の帯 (tablet209.mp4 と同じ 1 本の帯): 区間ごとに、鳴っている音の名前
REC_TAGS = [[T_PRE, T_Q1, 'ドローン — tablet209 のトラック 8 とトラック 18 から、E♭ と B♭ だけを残して'],
            [T_Q1, T_M1, '12/18 17:10 の鍵盤 — キルトの曲 (金属の高い音を取り除いた)、ドローン'],
            [T_M1, T_M2, '12/26 17:29 の鍵盤 — ミサ曲 1 (金属の高い音を取り除いた)、ドローン'],
            [T_M2, T_DW, '12/26 17:34 の鍵盤 — ミサ曲 2 (金属の高い音を取り除いた)、ドローン'],
            [T_DW, T_BK, '12/26 17:36 の鍵盤 — ミサ曲 3、ゼウスの声 195 Hz、女神様の声 437 Hz、ドローン (G と D)'],
            [T_BK, T_Q2, '12/26 17:36 の鍵盤 — ミサ曲 3 (黒い鍵盤へ)、ドローン (E♭ と B♭)'],
            [T_Q2, E_Q2, '12/26 17:36 の鍵盤 — ミサ曲 3 に、キルトの曲 (12/18 17:10) が重なる'],
            [E_Q2, END_T, '12/26 17:36 の鍵盤 — ミサ曲 3 が、自分で消える所まで']]
SEC = [['前奏 (ドローン)', T_PRE, T_Q1], ['I キルトの曲', T_Q1, E_Q1], ['II ミサ曲 1', T_M1, E_M1], ['III ミサ曲 2', T_M2, E_M2], ['IV ミサ曲 3 (白) と 2 人の声', T_M3, T_BK],
       ['V ミサ曲 3 (黒)', T_BK, T_Q2], ['V ミサ曲 3 とキルトの曲', T_Q2, E_Q2], ['V ミサ曲 3 の終わり', E_Q2, E_M3]]
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '1.0317'), 'fps': 15,   # 12 分の曲なので、画面は 1 秒に 15 こま
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXXXVIII · Danza e Messa · 195 / 437',
        'subtitle': 'キルト音楽とミサ曲。ゼウスの声 195 Hz を、女神様の声 437 Hz が聞く。♩=60',
        'footer': ['鍵盤の 4 本 (12/18 のキルトの曲、12/26 のミサ曲 3 本) は、速さも高さも、そのまま。1.8 kHz より上に動かずに残る細い山 (金属の高い音) だけを取り除いた。',
                   '2 人の声とドローンは tablet209 から。女神様の声は、ゼウスの声の 437 ÷ 195 倍の高さで、9 dB 下。楽器は何も加えない。これは音楽で、薬ではない。'],
        'dose': {'end': END, 'sections': SEC,
                 'marks': {'pre': T_PRE, 'q1': T_Q1, 'e_q1': E_Q1, 'm1': T_M1, 'e_m1': E_M1, 'm2': T_M2, 'e_m2': E_M2, 'm3': T_M3, 'bk': T_BK, 'q2': T_Q2, 'e_q2': E_Q2, 'e_m3': E_M3, 'v': T_V, 'e_v': E_V, 'dw': T_DW,
                           'drone_starts': [T_PRE] + [round(t, 2) for t in SD]}}}

if __name__ == '__main__':
    compose.main(OUT, seed=338, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)   # 終わりに 7 秒付く
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB + (' | 組 %s だけ' % ','.join(SOLO) if SOLO else ''))
    print('時刻: ドローン %.1f、キルト %.1f〜%.1f、ミサ曲 1 %.1f〜%.1f、ミサ曲 2 %.1f〜%.1f、ミサ曲 3 %.1f〜%.1f (黒い鍵盤へ %.1f)、キルトの 2 回目 %.1f〜%.1f、声 %.1f〜%.1f、終わり %.1f' % (T_PRE, T_Q1, E_Q1, T_M1, E_M1, T_M2, E_M2, T_M3, E_M3, T_BK, T_Q2, E_Q2, T_M3, E_V, END_T))
    print('ドローン: ' + ' / '.join('%.1f〜%.1f (%+d, 元の %.1f〜%.1f 秒)' % (a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in PD) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD))
