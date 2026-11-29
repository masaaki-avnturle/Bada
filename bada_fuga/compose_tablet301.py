#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCI · Fuga e Requiem per la Notte Santa (聖夜のためのフーガとレクイエム — 11/29 の 2 つの鍵盤の録音に)
  届いたもの: 20261129_091735.mp3 (C)・20261129_092038.mp3 (D)。CCXCIX の時と同じファイル (1 バイトも違わない)。
    依頼は「この 20261129 の 2 曲に、フーガにレクイエムを聖夜に洗脳して、優しさに満ちた曲を」。今回の言葉にも、届いたものにも、声は無い。だから声は入れない: 2 つの鍵盤が前に出る曲
  音は 3 つだけ: C・D (soften282.py でやわらかくしたもの; 速さも高さもそのまま) と、tablet89 (フーガとレクイエムの曲; テープのように 4 半音下げて、録音と同じ A♯ の短音階に)。楽器は何も加えない
  形: 2 つの録音を、2 つの夜として並べる。どちらの夜も「鍵盤だけ → フーガ → 白い鍵盤の所 (鍵盤だけ) → 黒い鍵盤へ戻る」
    1 つ目の夜 (C): フーガ I がそのまま鳴る (レクイエムは無い)。白い鍵盤の所の後で、レクイエムの初めの一節 (主題の頭) が 3 回、少しずつ大きく
    つなぎ目: Amen の和音 (A♯ とファ) が 1 回、2 秒後に D が同じ A♯ から
    2 つ目の夜 (D): フーガ II が戻り、その上で一節が 3 回、そのままレクイエム I が続く — フーガの中にレクイエムが入っている。
      白い鍵盤の所 (Notte Santa) は鍵盤だけ。黒い鍵盤へ戻ると、フーガの主題が 4 倍に伸びて戻る (レクイエム III の終わり)。D が消えると Amen、一節が 3 回、遠ざかる
  白い鍵盤の所: 2 つの録音を 2 秒ごとに測ると、A♯ の短音階から外れる所 (白い鍵盤のラ・シ・レ・ミ・ソ) が 4 つある: C の 99〜110.5 秒、D の 56〜65 秒・99〜125 秒・156〜168 秒。
    4 半音下げた tablet89 は A♯ の短音階で、白い鍵盤とは半音でぶつかるので、この 4 つの所では tablet89 を鳴らさない。
    CCXCIX では、D の 99〜125 秒だけを知っていて、ほかの 3 つには tablet89 が掛かっていた (その所だけの濁りの指数 0.39〜0.54)
  置く位置は、どれも動かしながら濁りの指数を測って決めた:
    フーガ I は C の 19.0 秒から (全体 0.25、入りの 12 秒 0.20)。C の 99.6 秒 = 白い鍵盤の所の手前で終わる
    1 つ目の夜の一節の 3 回は C の 114.0 秒から (3 回それぞれ 0.18・0.28・0.27)。C の 144 秒から先は鍵盤だけ (ミの音が多く、一節とは 0.38〜0.45)
    フーガ II は D の 17.0 秒から (全体 0.27、入りの 12 秒 0.18)。D の 97.6 秒 (Notte Santa の手前) で終わる。その上の一節の 3 回は、フーガの入りの 8.76 秒後から (フーガとは 0.15)、
      3 回目が D の 56.0 秒 = 小さな白い鍵盤の所の手前で終わる。その所の間、フーガ II とレクイエムはテープを回したまま息をひそめ (2 秒かけて消え、1.5 秒かけて戻る)、
      レクイエムは回り続けた所 (元の 23 秒) から聞こえる: D との指数 0.17 (一節を頭からやり直すと 0.30)
    伸びた主題は、長い音が前半 (嬰ハ・嬰ニ・A♯・ファ; ファで止まる) と後半 (嬰ハ・嬰ヘ・A♯; A♯ で終わる) に分かれる。前半を D の 135.5 秒から (0.27)、3 つ目の白い鍵盤の所をはさんで、
      後半を D の 172.5 秒から (0.24)。後半の 3 つの音は、D の最後の和音 (嬰ヘ・A♯・嬰ハ) と同じ音。Amen は D が消える所から 5 秒かけて (CCXCIX と同じ)
  使い方: python compose_tablet301.py <wav のフォルダ (20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音, 20261107_089000.wav = tablet89 の音)>
          <chords301.json (analyze_chords.py の出力)> [score_tablet301.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet301.json'
E = lambda k, v: float(os.environ.get(k, v))
GK = E('GK', '0.28')                                        # 11/29 の録音の音量 (2 つとも; CCXCIX で声が終わってからの D と同じ)
LIFT = E('LIFT', '9.0')                                     # D の白い鍵盤の小さな所 (初めの 12 秒) の持ち上げ (dB; CCXCIX と同じ)
G89F = E('G89F', '0.16')                                    # tablet89 (4 半音下げて): フーガ I・フーガ II
F_HEAD, F_HEAD_LEN, F_XF = E('F_HEAD', '1.6'), 12.0, 3.0    # フーガの入り (主題が 1 声で鳴る初めの 12 秒) は 1.6 倍 (+4 dB) に — 鍵盤の下でも主題が聞こえるように。3 秒かけて元へ
F2_HEAD = E('F2_HEAD', '1.9')                               #   フーガ II の入りは 1.9 倍 (入りの音が、フーガ I より 1.4 dB 小さいので)
G89P = E('G89P', '0.12'); LOOP_P = (0.60, 0.80, 1.00)       # 1 つ目の夜の主題の頭の 3 回 — 少しずつ大きく
G89R = E('G89R', '0.12'); LOOP_O = (0.60, 0.80, 1.00)       # フーガ II の上の主題の頭の 3 回 — 少しずつ大きく、そのままレクイエム I へ
G89S, S2_UP = E('G89S', '0.13'), E('S2_UP', '1.25')         # 伸ばしたフーガの主題 (レクイエム III の終わり) / その後半は 1.25 倍 (元の音が前半より小さいので)
G89C, GPA = E('G89C', '0.28'), E('GPA', '0.95')             # Amen / つなぎ目の Amen の和音 (Amen のつまみに掛ける)
G89L = E('G89L', '0.16'); LOOP_L = (1.00, 0.78, 0.62)       # 終わりの主題の頭の 3 回 — 少しずつ遠く
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
RC, RD, R89 = '20261129_091735', '20261129_092038', '20261107_089000'
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COLC, COLD, COL89, COLR = (150, 195, 240), (245, 215, 150), (200, 180, 240), (250, 235, 190)
# 1 つ目の録音 (C = 11/29 09:17): 最初の和音は録音の 4.69 秒 (その前は録音を始めた時の物音)。録音は 174.8 秒で、音が鳴っているまま切れる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
TC0 = 8.0 - C_FIRST                             # 3.31: C の録音の c 秒は曲の c + 3.31 秒 — 最初の和音が 2 小節 (8 秒) に鳴る。初めの 2 小節は無音
CWHITE = (99.0, 110.5)                          # C の白い鍵盤の所 (99.03〜109.89 秒の打鍵; 110.67 秒で黒い鍵盤へ戻る)。この間、tablet89 は鳴らさない
# 2 つ目の録音 (D = 11/29 09:20): 最初の音は録音の 3.65 秒の A♯。193.9 秒で終わる
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
TD0 = 184.0 - D_FIRST                           # 180.35: D の録音の d 秒は曲の d + 180.35 秒 — 最初の A♯ が 46 小節 (184 秒) に鳴る (C は 178.1 秒に切れる)
W0, W1, WX = 98.8, 110.8, 1.0                   # D の白い鍵盤の小さな所: 98.8 秒で持ち上げ、110.8 秒で戻す (D は 111.4 秒から大きく弾く)
WHITE = (99.0, 125.0)                           # D の白い鍵盤の所 (この間、tablet89 は鳴らさない)
DK0, DKX0, DK1, DKX1 = 53.0, 2.0, 65.3, 1.5     # D の小さな白い鍵盤の所 (56.4〜64.3 秒の打鍵; 高く小さな音): tablet89 は 53.0 秒から 2 秒かけて消え、65.3 秒から 1.5 秒かけて戻る (テープは回したまま)
WHITE3 = (156.0, 168.0)                         # D の 3 つ目の白い鍵盤の所 (この間も、tablet89 は鳴らさない)
# tablet89 (ニ短調): テープのように 4 半音下げて、A♯ の短音階に (0.794 倍速)
P, OV = 8.0, 0.3                                # 主題の頭 (レクイエム I の初めの一節): 元の 8 秒から 8 秒 — 伸ばしたラの下を、ラ・ソ・ファ。4 半音下げると、ファの下をファ・変ホ・変ニ
S_N = -4; R4 = RATE(S_N); L_N = P / R4          # 10.08 秒
N_F0, N_F1 = 96.0, 160.0                        # フーガ I (元の 96〜160 秒; 4 半音下げて 80.6 秒)
T_F1 = TC0 + E('C_F', '19.0')                   # 22.31: フーガ I の入り — C の 19.0 秒 (0.5 秒ずつ動かして、濁りの指数がいちばん小さい所: 0.25)
T_F1_END = T_F1 + (N_F1 - N_F0) / R4            # 102.94 = C の 99.6 秒: C の白い鍵盤の所の手前で終わる
T_P = TC0 + E('C_P', '114.0')                   # 117.31: 主題の頭の 1 回目 — C が黒い鍵盤へ戻って (110.7 秒) 3 秒後 (3 回の指数 0.18・0.28・0.27)
AM_OFF, AM_END = 373.5, 391.0                   # Amen (元の 373.5 秒から終わりまで)。4 半音下げると、A♯ とファが鳴る
PA_LEN = 5.5                                    # つなぎ目で鳴るのは、Amen の頭の 5.5 秒 (元の秒)
T_PA = E('T_PA', '182.0')                       # つなぎ目: D の最初の A♯ (184.0 秒) の 2 秒前。C が切れて 3.9 秒後 (C の最後の和音の余韻が消えるのを待つ; CCXCIX と同じ間)
N_G0, N_G1 = 256.0, 320.0                       # フーガ II (元の 256〜320 秒)
T_F2 = TD0 + E('D_F', '17.0')                   # 197.35: フーガ II の入り — D の 17.0 秒 (濁りの指数 0.27)。D の 97.6 秒 (白い鍵盤の所の手前) で終わる
T_F2_END = T_F2 + (N_G1 - N_G0) / R4            # 277.98
T_O = TD0 + E('D_O', '25.76')                   # 206.11: フーガ II の上の主題の頭の 1 回目 — フーガの入りの 8.76 秒後 (フーガとは 0.15)。3 回目が D の 56.0 秒 = 小さな白い鍵盤の所の手前で終わる
T_OE = T_O + 3 * L_N                            # 236.35: 3 回目の終わり (元の 16 秒)。レクイエムのテープはそのまま回り続けて、白い鍵盤の所の後 (D の 65.3 秒 = 元の 23.4 秒) からまた聞こえる:
N_O1 = 2 * P + (TD0 + DK1 - T_OE) * R4          #   D の 66 秒に元の 24 秒が来る位置は、1 秒ずつ動かした中で D との濁りの指数がいちばん小さい (0.17; 頭からやり直すと 0.30)
N_O_END = N_O1 + (T_F2_END - TD0 - DK1) * R4    # 元の 49 秒: フーガと一緒に終わる
N_S0, N_SM, N_S1 = 224.0, 240.0, 256.0          # 伸ばしたフーガの主題 (元の 224〜256 秒 = レクイエム III の終わりの 8 小節)。前半 (嬰ハ・嬰ニ・A♯・ファ) はファで止まり、後半 (嬰ハ・嬰ヘ・A♯) は A♯ で終わる
T_S1 = TD0 + E('D_S1', '135.5')                 # 315.85: 前半 — D の 135.5 秒から (0.5 秒ずつ動かして 0.27)。D の 155.7 秒 = 3 つ目の白い鍵盤の所の手前で終わる
T_S2 = TD0 + E('D_S2', '172.5')                 # 352.85: 後半 — D の 172.5 秒から (0.24)。D の 192.5 秒に終わる: 後半の 3 つの音は、D の最後の和音 (嬰ヘ・A♯・嬰ハ) と同じ
T_AM = E('T_AM', '%.2f' % (TD0 + D_END - 0.25))  # 374.0: Amen — D が消える所から (D の最後の音と重ねると濁る: 指数 0.40 以上)
AM_FIN = E('AM_FIN', '5.0')                     # Amen は 5 秒かけて入れる (D の最後の和音の余韻が消える間に、ゆっくり立ち上がる)
T_LO = T_AM + E('D_LO', '4.7')                  # 終わりの主題の頭: Amen の 4.7 秒後から 3 回 (Amen との濁りの指数 0.10)
S2, S3, S4, S5, S6, S7, S8, S9, TOTAL = 5, 25, 29, 45, 49, 70, 76, 93, int(E('TOTAL', '105'))
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None)
def stretch(rid, T0, a, b, base, lane, color, tag, grp, marks=(), fin=0.1, fout=1.5):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間)]: つまみは、同じ録音どうしのクロスフェードで動かす"""
    pts = [(a, 1.0, fin)] + sorted(marks); out = []
    for k, (o, m, xf) in enumerate(pts):
        nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, tag if k == 0 else '', grp, fin=xf, fout=(nxt[2] if nxt else fout)))
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])   # 画面の波形: 包絡に、つまみの動きを掛けておく
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def t89(T, g, a, b, lane, color, tag, grp, fin, fout):   # tablet89 を 4 半音下げて置く: 元の a〜b 秒が、曲の T 秒から (フェードは曲の秒で書いて、元の秒に直す)
    return play(R89, T, g, S_N, a, b - a, lane, color, tag, grp, fin=fin * R4, fout=fout * R4)
def fuga(T, n0, n1, name, grp, head, gap=None):  # フーガ: 入りの 12 秒 (曲の秒) は head 倍、3 秒かけて元へ。gap = (消え始める曲の秒, 消える時間, 戻り始める曲の秒, 戻る時間): その間は鳴らさない (テープは回したまま)
    nh = n0 + F_HEAD_LEN * R4; out = [t89(T, G89F * head, n0, nh + F_XF * R4, 2, COL89, 'tablet89 — %s (4 半音下げて)' % name, grp, 1.0, F_XF)]
    if not gap: return out + [t89(T + F_HEAD_LEN, G89F, nh, n1, 2, COL89, 'tablet89 — %s (続き)' % name, grp, F_XF, 2.0)]
    g0, x0, g1, x1 = gap; at = lambda t: n0 + (t - T) * R4
    return out + [t89(T + F_HEAD_LEN, G89F, nh, at(g0 + x0), 2, COL89, 'tablet89 — %s (続き)' % name, grp, F_XF, x0), t89(g1, G89F, at(g1), n1, 2, COL89, 'tablet89 — %s (白い鍵盤の所の後)' % name, grp, x1, 2.0)]

# 1 つ目の夜: C を初めから終わりまで (つまみは動かさない)
IC = 0; PLAYS = stretch(RC, TC0, C_ON, C_END, GK, 0, COLC, '11/29 09:17 の鍵盤 — 初めから終わりまで', 'C', fin=0.2, fout=C_FOUT)
ID = len(PLAYS)                                 # 2 つ目の夜: D を A♯ から終わりまで。白い鍵盤の小さな所は持ち上げる
PLAYS += stretch(RD, TD0, D_ON, D_END, GK, 1, COLD, '11/29 09:20 の鍵盤 — A♯ から、終わりまで', 'D', marks=[(W0, 10 ** (LIFT / 20.0), WX), (W1, 1.0, WX)], fin=0.2, fout=D_FOUT)
I89 = len(PLAYS)
PLAYS += fuga(T_F1, N_F0, N_F1, 'フーガ I', 'F1', F_HEAD)                                    # II. フーガ I (レクイエムは無い)
for k, g in enumerate(LOOP_P):                  # IV. 主題の頭 (レクイエムの初めの一節) を 3 回、少しずつ大きく
    PLAYS.append(t89(T_P + k * L_N, G89P * g, P, P + P + OV, 3, COLR, 'tablet89 — レクイエムの初めの一節 (主題の頭)、%d 回目' % (k + 1), 'P1', 3.0 if k == 0 else OV / R4, 3.0 if k == 2 else OV / R4))
PLAYS.append(t89(T_PA, G89C * GPA, AM_OFF, AM_OFF + PA_LEN, 3, COLR, 'tablet89 — Amen の和音が 1 回 (A♯ とファ)', 'PA', 1.2, 4.0))   # V. つなぎ目
PLAYS += fuga(T_F2, N_G0, N_G1, 'フーガ II', 'F2', F2_HEAD, gap=(TD0 + DK0, DKX0, TD0 + DK1, DKX1))   # VI. フーガ II (小さな白い鍵盤の所では息をひそめる)
for k, g in enumerate(LOOP_O):                  #     その上で、主題の頭を 3 回 (重ねる)。3 回目は白い鍵盤の所の手前で消える
    PLAYS.append(t89(T_O + k * L_N, G89R * g, P, P + P + (0.0 if k == 2 else OV), 3, COLR, 'tablet89 — レクイエムを重ねる: 主題の頭 (%d 回目)' % (k + 1), 'O', 2.0 if k == 0 else OV / R4, 2.5 if k == 2 else OV / R4))
PLAYS.append(t89(TD0 + DK1, G89R, N_O1, N_O_END, 3, COLR, 'tablet89 — そのままレクイエム I (フーガの上で)', 'O', DKX1, 2.5))
PLAYS.append(t89(T_S1, G89S, N_S0, N_SM, 2, COL89, 'tablet89 — フーガの主題が 4 倍に伸びて戻る: 前半 (ファで止まる)', 'S', 3.0, 3.0))   # VIII. 伸びた主題。白い鍵盤の所をはさんで、前半と後半
PLAYS.append(t89(T_S2, G89S * S2_UP, N_SM, N_S1, 2, COL89, 'tablet89 — 伸びた主題の後半 (A♯ で終わる)', 'S', 2.0, 3.0))
PLAYS.append(t89(T_AM, G89C, AM_OFF, AM_END, 2, COL89, 'tablet89 — Amen (A♯ とファ)', 'A', AM_FIN, 3.5))                                   # IX. Amen と、終わりの主題の頭
for k, g in enumerate(LOOP_L):
    PLAYS.append(t89(T_LO + k * L_N, G89L * g, P, P + P + OV, 3, COLR, 'tablet89 — 主題の頭 (%d 回目、遠ざかる)' % (k + 1), 'A', 2.5 if k == 0 else OV / R4, 3.5 if k == 2 else OV / R4))
# 和音の表示: C の録音 → D の録音 (読み取り)。A♯ の音階なので、変ロ・変ホは A♯・D♯ と書く。終わりは A♯ の短い和音
LEAD = [(IC, TC0 + C_FIRST)] + [(i, PLAYS[i]['beat'] if i > ID else TD0 + D_FIRST) for i in range(ID, I89)]
SHARP = {'Bb': 'A#', 'Eb': 'D#'}
def sharp(name):
    for a, b in SHARP.items():
        if name.startswith(a): return b + name[len(a):]
    return name
def harm_at(q):
    cur = 'A#m'
    for k, a in LEAD:
        p = PLAYS[k]
        if q >= a:
            c = CH[p['rid']]; ts = p['off'] + max(q - p['beat'], 0.0)
            cur = sharp(c['chords'][min(int(min(ts, p['off'] + p['dur'] - 0.01) / c['win']), len(c['chords']) - 1)])
    return 'A#m' if q >= T_AM else cur
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(0, 'I. Notte — 夜、1 つ目の鍵盤 (♩=60)', '初めの 2 小節は無音。2 小節から 11/29 09:17 の鍵盤 (A♯ の音階)')
    P_.section(S2, 'II. Fuga — フーガ', '22 秒からフーガ I (4 半音下げて、同じ A♯ の音階)。主題が 1 声で入り、声が重なる')
    P_.section(S3, 'III. Tasti bianchi — 白い鍵盤の所', '1 分 42 秒から 12 秒、鍵盤だけ')
    P_.section(S4, 'IV. Parole del Requiem — レクイエムの初めの一節が 3 回', '黒い鍵盤へ戻って、1 分 57 秒から 3 回、少しずつ大きく。そのあと鍵盤だけ')
    P_.section(S5, 'V. La diesis — つなぎ目の A♯', 'Amen の和音が 1 回。3 分 4 秒、11/29 09:20 の鍵盤が同じ A♯ から')
    P_.section(S6, 'VI. Fuga e Requiem — フーガにレクイエムを', '3 分 17 秒からフーガ II。その上で一節が 3 回。白い鍵盤の所 (3 分 56 秒) では息をひそめ、そのままレクイエム I が続く')
    P_.section(S7, 'VII. Notte Santa — 聖夜、白い鍵盤の静かな所', '4 分 39 秒から 26 秒、鍵盤だけ')
    P_.section(S8, 'VIII. Inno — 伸びた主題', '5 分 16 秒、フーガの主題が 4 倍に伸びて戻る (前半)。白い鍵盤の所をはさんで、5 分 53 秒に後半')
    P_.section(S9, 'IX. Amen — 一節が 3 回、遠ざかる', '6 分 14 秒から Amen (A♯ とファ)')
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # 鍵盤・tablet89: これまでのテープと同じ重ね方。tablet89 の移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCI · Fuga e Requiem per la Notte Santa',
        'subtitle': '11/29 の 2 つの鍵盤に、フーガとレクイエムを。tablet89 を 4 半音下げて、A♯ の音階、♩=60',
        'footer': ['2 つの録音を、2 つの夜として並べる。どちらの夜も、鍵盤だけ → フーガ → 白い鍵盤の所 → 黒い鍵盤へ戻る。',
                   '1 つ目の夜はフーガだけ。2 つ目の夜は、フーガの上でレクイエムの一節が 3 回、そのままレクイエムが続く。終わりは Amen。',
                   '声は入れていない。鍵盤は速さも高さもそのまま。楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=301, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| C %.2f〜%.2f (白い所 %.1f〜%.1f)、フーガ I %.2f〜%.2f、主題の頭 %.2f〜%.2f、Amen の和音 %.1f、D %.2f〜%.2f、フーガ II %.2f〜%.2f (息をひそめる %.2f〜%.2f)、重ねる %.2f〜%.2f・そのまま %.2f (元の %.2f〜%.2f 秒)、白い所 %.1f〜%.1f、伸ばした主題 %.2f〜%.2f・%.2f〜%.2f (白い所 %.1f〜%.1f)、Amen %.2f、終わりの主題の頭 %.2f〜%.2f' % (
              TC0 + C_ON, TC0 + C_END, TC0 + CWHITE[0], TC0 + CWHITE[1], T_F1, T_F1_END, T_P, T_P + 3 * L_N, T_PA, TD0 + D_ON, TD0 + D_END, T_F2, T_F2_END, TD0 + DK0 + DKX0, TD0 + DK1, T_O, T_OE, TD0 + DK1, N_O1, N_O_END, TD0 + WHITE[0], TD0 + WHITE[1], T_S1, T_S1 + (N_SM - N_S0) / R4, T_S2, T_S2 + (N_S1 - N_SM) / R4, TD0 + WHITE3[0], TD0 + WHITE3[1], T_AM, T_LO, T_LO + 3 * L_N))
    for k, e in enumerate(d['extras']): print('  %2d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
