#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCC · Come un ricordo (思い出のように — CCXCIX を、懐かしい曲に仕上げる)
  届いたもの: 新しい音は無い。依頼は「懐かしい曲に仕上げてください」。上の曲 CCXCIX (11/29 の 2 つの鍵盤の録音・calma の声・tablet89; A♯ の音階でフーガにレクイエムを重ねた曲) を、
    同じ 4 つの音のまま、仕上げ直す (CCLXXXII の「しっとりするレクイエムに仕上げて」と同じ読み方)。楽器は何も加えない。鍵盤は速さも高さもそのまま。I〜VIII の置き方も CCXCIX のまま
  懐かしい = 前に聞いた音が、遠くから戻ってくること。音でしたこと:
    響き (少し丸く、少し遠く)
      声の高い所を少し丸く (mellow300.py: 4 kHz で −3 dB、8 kHz で −7 dB。高さも速さもそのまま)。声の音の重心は 503 → 441 Hz — tablet233 の中で鳴っていた時の声と同じ値
      声に、鍵盤と同じ広間の響きを薄く足す (synth.py の wet_only: 乾いた声はそのまま前に、響きだけを別のつまみで)。乾いた声より 10 dB 小さい響きだけ (言葉が聞き取れるように)
      2 つ目の録音の、白い鍵盤の小さな所 (小さく高い音; 持ち上げた 12 秒) の響きを 1.5 倍に
    形 (思い出す形): 終わりに段落を 1 つ足す (IX. Ricordo、104 小節から)
      声の最後の言葉 (録音の 191.8〜195.7 秒) が、遠くでもう一度 (104 小節)。その終わりに、曲のいちばん初めの音 (1 つ目の録音の出だしの一節、23.9 秒) が、遠くで戻る (105 小節)。
        初めと同じ順 (声が先、鍵盤が後)
      遠く = 乾いた音を小さく、響きを多く。鍵盤は、乾いた音が初めの時の 0.48 倍、響きが 1.2 倍。声は、乾いた声が 0.22 倍で、響きの方が 3 dB 大きい
      出だしの一節は、嬰ヘの和音の上のファと A♯ (C の 24.16 秒)、ごく小さな A♯ 3 つ (25.5・26.75・27.08 秒) で終わる。その A♯ が聞こえるように、終わりだけ 4 dB 持ち上げる
      鍵盤の最初の和音 (ミ・嬰ヘ・A♯) は、終わりの主題の頭の余韻 (ファ・変ニ) が消えてから置く: 余韻の中 (417 秒) に置くと、ミとファがぶつかる (濁りの指数 0.44)
  形 (♩=60、1 小節 = 4 秒): CCXCIX の 8 つの段落に、IX が付く
    I. Notte / II. Requiem / III. La diesis / IV. Fuga / V. Fuga e Requiem / VI. Sogno lucido / VII. Ritorno / VIII. Amen / IX. Ricordo (声の最後の言葉と、初めの音が、遠くで戻る)
  使い方: python compose_tablet300.py <wav のフォルダ (20261108_145525.wav = mellow300.py を通した calma の声, 20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音,
          20261107_089000.wav = tablet89 の音)> <chords300.json (analyze_chords.py の出力)> [score_tablet300.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet300.json'
E = lambda k, v: float(os.environ.get(k, v))
GV = E('GV', '0.95')                                        # 声の音量 (CCXCVI〜CCXCVIII と同じ)
VLIFT = [(0.0, 5.5), (30.0, 4.0), (42.0, 2.5), (60.0, 1.5), (72.0, 0.7), (82.0, 0.0)]   # 静かな話し始めの持ち上げ: (録音の秒, dB)、3 秒のクロスフェードで
GK = E('GK', '0.25')                                        # 11/29 の録音の音量 (2 つとも)
BED, SOLO = E('BED', '0.50'), E('SOLO', '1.12')             # 録音のつまみ: 声が話している間 / 声が終わってから
LIFT = E('LIFT', '9.0')                                     # 2 つ目の録音の、白い鍵盤の小さな所 (初めの 12 秒) の持ち上げ (dB)
G89, BED89 = E('G89', '0.16'), E('BED89', '0.63')           # tablet89 (4 半音下げて): レクイエム I / 声の間のつまみ
LOOP_P = (0.45, 0.65, 0.85)                                 # 主題の頭の 3 回 (1 つ目の録音の上で) — 少しずつ大きく、そのままレクイエム I へ
G89F, G89R = E('G89F', '0.16'), E('G89R', '0.12')           # フーガ I / その上に重ねるレクイエム
F_HEAD, F_HEAD_LEN, F_XF = E('F_HEAD', '1.6'), 12.0, 3.0    # フーガの入り (主題が 1 声で鳴る初めの 12 秒) は 1.6 倍 (+4 dB) に — 鍵盤の録音の下でも主題が聞こえるように。3 秒かけて元へ
LOOP_O = (0.60, 0.80, 1.00)                                 # フーガの上の主題の頭の 3 回 — 少しずつ大きく、そのままレクイエム I へ
G89S = E('G89S', '0.13')                                    # 伸ばしたフーガの主題 (レクイエム III の終わり)
G89C, GPA = E('G89C', '0.28'), E('GPA', '0.95')             # Amen / つなぎ目で先に聞こえる Amen の頭 (Amen のつまみに掛ける)
G89L = E('G89L', '0.16')                                    # 終わりの主題の頭
LOOP_L = (1.00, 0.78, 0.62)                                 # 終わりの主題の頭の 3 回 — 少しずつ遠く
HALO = E('HALO', '0.125')                                   # 声に足す響き: 声と同じ音を、残響にだけ送る時の倍率 (声のつまみに掛ける)
W_SEND = E('W_SEND', '0.5')                                 # 2 つ目の録音の、白い鍵盤の小さな所 (持ち上げた 12 秒) に足す響き (その所のつまみに掛ける; 0.5 = 響きが 1.5 倍)
RP_DRY, RP_WET = E('RP_DRY', '0.24'), E('RP_WET', '0.36')   # 終わりに戻る初めの音: 乾いた音 / 響きだけ (どちらも録音のつまみ GK に掛ける) — 乾いた音を小さく、響きを多く = 遠く
RP_LIFT, RP_L0, RP_LX = E('RP_LIFT', '4.0'), 25.0, 0.8      #   一節の終わりの、ごく小さな A♯ 3 つ (C の 25.5・26.75・27.08 秒) が聞こえるように、C の 25.0 秒から 0.8 秒かけて持ち上げる (dB)
VE_DRY, VE_WET = E('VE_DRY', '0.22'), E('VE_WET', '0.135')   # 終わりに戻る声の最後の言葉: 乾いた声 / 響きだけ (声のつまみ GV に掛ける)
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
RV, RC, RD, R89 = '20261108_145525', '20261129_091735', '20261129_092038', '20261107_089000'
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COLV, COLC, COLD, COL89, COLR = (255, 214, 150), (150, 195, 240), (245, 215, 150), (200, 180, 240), (250, 235, 190)
# 声 (calma): ファイルの 4.86 秒から (話し始めは 5.36 秒、話し終わりは 196.5 秒)
V_OFF, V_ON, V_LEN = 4.86, 5.36, 198.46
V1 = 8.0 - (V_ON - V_OFF)                       # 7.5: 2 小節 (8 秒) から話し始める
# 1 つ目の録音 (C = 11/29 09:17): 最初の音は録音の 4.69 秒 (その前は録音を始めた時の物音)。録音は 174.8 秒で、音が鳴っているまま切れる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
TC0 = 16.2 - C_FIRST                            # 11.51: C の録音の c 秒は曲の c + 11.51 秒 — 最初の音が 4 小節 (16.2 秒) に鳴る
# 2 つ目の録音 (D = 11/29 09:20): 最初の音は録音の 3.65 秒の A♯。193.9 秒で終わる
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
TD0 = 192.0 - D_FIRST                           # 188.35: D の録音の d 秒は曲の d + 188.35 秒 — 最初の A♯ が 48 小節 (192 秒) に鳴る (C の最後の和音は 184.2 秒)
DX1, XD1 = 9.0, 5.0                             # 声が終わる所で、D のつまみを戻す: D の 9〜14 秒 (曲の 197.4〜202.4 秒; 声は 199.1 秒に話し終わる)
W0, W1, WX = 98.8, 110.8, 1.0                   # D の白い鍵盤の小さな所: 98.8 秒で持ち上げ、110.8 秒で戻す (D は 111.4 秒から大きく弾く)
WHITE = (99.0, 125.0)                           # D の白い鍵盤の所 (この間、tablet89 は鳴らさない: 4 半音下げた tablet89 は A♯ の短音階で、白い鍵盤とは半音ずれる)
# tablet89 (ニ短調): テープのように 4 半音下げて、A♯ の短音階に (0.794 倍速)
P, OV = 8.0, 0.3                                # 主題の頭 (これまでの「祈りの言葉」): 元の 8 秒から 8 秒 — 伸ばしたラの下を、ラ・ソ・ファ (フーガ I の主題の頭)。4 半音下げると、ファの下をファ・変ホ・変ニ
S_N = -4; R4 = RATE(S_N); L_N = P / R4          # 10.08 秒
T1 = TC0 + E('C_P', '27.0')                     # 38.51: 主題の頭の 1 回目 — C の 27 秒目から (1 秒ずつ動かして、濁りの指数がいちばん小さい所: 0.25)
T_CONT = T1 + 3 * L_N                           # 68.75: 4 回目からそのままレクイエム I (元の 96 秒まで)
N_REQ = 96.0
T_REQ_END = T_CONT + (N_REQ - P) / R4           # 179.6
AM_OFF, AM_END = 373.5, 391.0                   # Amen (元の 373.5 秒から終わりまで)。4 半音下げると、A♯ とファ (A♯ の和音の根音と 5 度) が鳴る
PA_LEN = 5.5                                    # つなぎ目で先に聞こえるのは、Amen の頭の 5.5 秒 (元の秒)
T_PA = E('T_PA', '190.0')                       # つなぎ目: D の最初の A♯ (192.0 秒) の 2 秒前から。C の最後の和音 (変ト) の余韻が消えるのを待つ: C が切れた直後 (186.6 秒) に置くと濁りの指数 0.34、190.0 秒なら 0.20
T_F = TD0 + E('D_F', '17.0')                    # 205.35: フーガ I の入り — D の 17 秒目 (濁りの指数 0.27)。フーガは D の 97.6 秒 (白い鍵盤の所の手前) で終わる
N_F0, N_F1 = 96.0, 160.0
T_F_END = T_F + (N_F1 - N_F0) / R4              # 285.98
T_O = T_F + L_N                                 # 215.43: フーガの上の主題の頭の 1 回目 — フーガの入りの 10.08 秒後 (1 秒ずつ動かして、濁りの指数がいちばん小さい所: 0.15)
T_OC = T_O + 3 * L_N                            # 245.67: 4 回目からそのままレクイエム I (元の 16 秒から)
N_O_END = P + (T_F_END - T_OC) * R4             # 元の 40 秒: フーガと一緒に終わる
T_S = TD0 + E('D_S', '151.0')                   # 339.35: 伸ばしたフーガの主題 (元の 224〜256 秒 = レクイエム III の終わりの 8 小節) — D の 151 秒目から (濁りの指数 0.28)
N_S0, N_S1 = 224.0, 256.0
T_AM = E('T_AM', '%.2f' % (TD0 + D_END - 0.25))  # 382.0: Amen — D が消える所から (D の最後の音と重ねると濁る: 指数 0.40 以上)
AM_FIN = E('AM_FIN', '5.0')                     # Amen は 5 秒かけて入れる: D の最後の和音 (変ト) の余韻と、Amen のファがぶつからないように (D の余韻が消える間に、ゆっくり立ち上がる)
T_LO = T_AM + E('D_LO', '4.7')                  # 終わりの主題の頭: Amen の 4.7 秒後から 3 回 (Amen との濁りの指数 0.10)
# 思い出 (IX): 声の最後の言葉が遠くでもう一度 → その終わりに、曲の初めの音 (C の出だしの一節) が遠くで戻る。初めと同じ順 (声が先、鍵盤が後)
VE0, VE_ON, VE1 = 191.60, 191.80, 196.60        # 声の最後の言葉: 録音の 191.8〜195.7 秒 (その前の 0.7 秒は間)
T_VE = E('T_VE', '416.0')                       #   話し始めが 104 小節 (416 秒) — 終わりの主題の頭の 3 回目が消える所
T_RP1 = E('T_RP1', '420.0')                     # 初めの音が戻る所: C の最初の和音が 105 小節 (420 秒) — 声の最後の言葉が終わる所 (419.9 秒)。
T_RP = T_RP1 - (C_FIRST - C_ON)                 #   主題の頭の余韻 (ファ・変ニ) が消えてから: C の最初の和音 (ミ・嬰ヘ・A♯) を余韻の中 (417 秒) に置くと、ミとファがぶつかる (濁りの指数 0.44)
RP_END, RP_FOUT = 28.35, 1.0                    #   C の 28.35 秒まで = 出だしの一節の全部 (次の打鍵 28.49 秒の手前)。一節は A♯ とファ (24.16 秒)、ごく小さな A♯ 3 つで終わる
S2, S3, S4, S5, S6, S7, S8, S9, TOTAL = 9, 46, 51, 54, 72, 78, 95, 104, int(E('TOTAL', '113'))
def play(rid, beat, gain, semis, off, dur, lane, color, tag, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k):                                 # 同じ音を、残響にだけ送る (乾いた音は出さない): 元の段 p のつまみの k 倍
    return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', env=None)
def stretch(rid, T0, a, b, base, lane, color, tag, marks=(), fin=0.1, fout=1.5, faithful=False):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間)]: つまみは、同じ録音どうしのクロスフェードで動かす"""
    pts = [(a, 1.0, fin)] + sorted(marks); out = []
    for k, (o, m, xf) in enumerate(pts):
        nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, tag if k == 0 else '', fin=xf, fout=(nxt[2] if nxt else fout), faithful=faithful))
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])   # 画面の波形: 包絡に、つまみの動きを掛けておく
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def t89(T, g, a, b, lane, color, tag, fin, fout):   # tablet89 を 4 半音下げて置く: 元の a〜b 秒が、曲の T 秒から (フェードは曲の秒で書いて、元の秒に直す)
    return play(R89, T, g, S_N, a, b - a, lane, color, tag, fin=fin * R4, fout=fout * R4)

# 声: 届いたまま 1 回。静かな話し始めだけ、つまみで持ち上げる (同じ録音どうしの 3 秒のクロスフェード)
PLAYS = stretch(RV, V1 - V_OFF, V_OFF, V_LEN, GV * 10 ** (VLIFT[0][1] / 20.0), 0, COLV, 'calma の声 — 届いたまま (2 小節から)',
                marks=[(o, 10 ** ((db - VLIFT[0][1]) / 20.0), 3.0) for o, db in VLIFT[1:]], fin=0.3, fout=2.0, faithful=True)
PLAYS += [send(p, HALO) for p in list(PLAYS)]   # 声に、広間の響きを薄く足す
IC = len(PLAYS)                                 # I〜II. 1 つ目の録音 (声の下で)
PLAYS += stretch(RC, TC0, C_ON, C_END, GK * BED, 1, COLC, '11/29 09:17 の鍵盤 — 初めから終わりまで (声の下で)', fin=0.2, fout=C_FOUT)
ID = len(PLAYS)                                 # III〜VII. 2 つ目の録音: 声が終わる所でつまみを戻し、白い鍵盤の小さな所は持ち上げる
PLAYS += stretch(RD, TD0, D_ON, D_END, GK * BED, 2, COLD, '11/29 09:20 の鍵盤 — A♯ から、終わりまで',
                 marks=[(DX1, SOLO / BED, XD1), (W0, SOLO / BED * 10 ** (LIFT / 20.0), WX), (W1, SOLO / BED, WX)], fin=0.2, fout=D_FOUT)
PLAYS.append(play(RD, TD0 + W0, GK * SOLO * 10 ** (LIFT / 20.0) * W_SEND, 0, W0, W1 + WX - W0, 2, COLD, '', fin=WX, fout=WX, wet=True))   # VI. 白い鍵盤の小さな所に、響きを足す (その先の 14 秒へは、余韻だけが掛かる)
I89 = len(PLAYS)
for k, g in enumerate(LOOP_P):                  # II. 主題の頭を 3 回、少しずつ大きく (声の下で)
    PLAYS.append(t89(T1 + k * L_N, G89 * BED89 * g, P, P + P + OV, 3, COL89, 'tablet89 — フーガの主題の頭、4 半音下げて (%d 回目)' % (k + 1), 3.0 if k == 0 else OV / R4, OV / R4))
PLAYS.append(t89(T_CONT, G89 * BED89, P, N_REQ, 3, COL89, 'tablet89 — 4 回目からそのまま: レクイエム I', OV / R4, 3.0))
PLAYS.append(t89(T_PA, G89C * GPA, AM_OFF, AM_OFF + PA_LEN, 4, COLR, 'tablet89 — 終わりの和音が先に聞こえる (予告)', 1.2, 4.0))   # III. つなぎ目
N_FH = N_F0 + F_HEAD_LEN * R4                   # フーガの入りの 12 秒 (曲の秒) = 元の 9.5 秒ぶん
PLAYS += [t89(T_F, G89F * F_HEAD, N_F0, N_FH + F_XF * R4, 3, COL89, 'tablet89 — フーガ I (4 半音下げて)', 1.0, F_XF),               # IV. フーガ I: 入りは少し大きく
          t89(T_F + F_HEAD_LEN, G89F, N_FH, N_F1, 3, COL89, 'tablet89 — フーガ I (続き)', F_XF, 2.0)]
for k, g in enumerate(LOOP_O):                  # V. フーガの上で、主題の頭を 3 回 → そのままレクイエム I (重ねる)
    PLAYS.append(t89(T_O + k * L_N, G89R * g, P, P + P + OV, 4, COLR, 'tablet89 — レクイエムを重ねる: 主題の頭 (%d 回目)' % (k + 1), 2.0 if k == 0 else OV / R4, OV / R4))
PLAYS.append(t89(T_OC, G89R, P, N_O_END, 4, COLR, 'tablet89 — 4 回目からそのまま: レクイエム I (フーガの上で)', OV / R4, 2.5))
PLAYS.append(t89(T_S, G89S, N_S0, N_S1, 3, COL89, 'tablet89 — フーガの主題が 4 倍に伸びて戻る (レクイエム III の終わり)', 3.0, 3.0))   # VII
IAM = len(PLAYS)                                # VIII. Amen と、終わりの主題の頭
PLAYS.append(t89(T_AM, G89C, AM_OFF, AM_END, 3, COL89, 'tablet89 — Amen (A♯ とファ)', AM_FIN, 3.5))
for k, g in enumerate(LOOP_L):
    PLAYS.append(t89(T_LO + k * L_N, G89L * g, P, P + P + OV, 4, COLR, 'tablet89 — 主題の頭 (%d 回目、遠ざかる)' % (k + 1), 2.5 if k == 0 else OV / R4, 3.5 if k == 2 else OV / R4))
IVE = len(PLAYS)                                # IX. 思い出: 声の最後の言葉が遠くでもう一度、その終わりに、初めの音が遠くで戻る (乾いた音は小さく、響きを多く)
VE = play(RV, T_VE - (VE_ON - VE0), GV * VE_DRY, 0, VE0, VE1 - VE0, 0, COLV, 'calma の声 — 最後の言葉が、遠くでもう一度', fin=0.15, fout=0.5, faithful=True); PLAYS += [VE, send(VE, VE_WET / VE_DRY)]
IRP = len(PLAYS)
RP = stretch(RC, T_RP - C_ON, C_ON, RP_END, GK * RP_DRY, 1, COLC, '11/29 09:17 の鍵盤 — 初めの音が、遠くで戻る', marks=[(RP_L0, 10 ** (RP_LIFT / 20.0), RP_LX)], fin=0.2, fout=RP_FOUT)
PLAYS += RP + [send(p, RP_WET / RP_DRY) for p in RP]
# 和音の表示: C の録音 → D の録音 (読み取り)。A♯ の音階なので、変ロ・変ホは A♯・D♯ と書く。終わりは A♯ の短い和音
LEAD = [(IC, TC0 + C_FIRST), (ID, TD0 + D_FIRST)] + [(i, PLAYS[i]['beat']) for i in range(ID + 1, I89)]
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
    if q >= T_RP1: return sharp(CH[RC]['chords'][int((C_ON + min(q - T_RP, RP_END - C_ON - 0.01)) / CH[RC]['win'])])   # IX: 戻ってきた C の出だしの和音 (読み取り; 初めと同じ)。終わりは最後の和音のまま
    return 'A#m' if q >= T_AM else cur
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(0, 'I. Notte — 声が先に、11/29 の鍵盤 (♩=60)', '2 小節から声。4 小節から 11/29 09:17 の鍵盤 (A♯ の音階)')
    P_.section(S2, 'II. Requiem — フーガの主題の頭が 3 回、先に', '38 秒から主題の頭が 3 回、そのままレクイエム I (4 半音下げて、同じ A♯ の音階)')
    P_.section(S3, 'III. La diesis — つなぎ目の A♯', '終わりの和音が先に 1 回。3 分 12 秒、11/29 09:20 の鍵盤が A♯ から。声は 3 分 19 秒まで')
    P_.section(S4, 'IV. Fuga — 先に聞いた主題が、声を重ねて', '3 分 25 秒からフーガ I')
    P_.section(S5, 'V. Fuga e Requiem — フーガにレクイエムを重ねて', 'フーガの上で、主題の頭が 3 回、そのままレクイエム I')
    P_.section(S6, 'VI. Sogno lucido — 白い鍵盤の、澄んだ所', '4 分 47 秒から 26 秒、録音だけ')
    P_.section(S7, 'VII. Ritorno — 黒い鍵盤へ戻る', '5 分 39 秒から、フーガの主題が 4 倍に伸びて戻る')
    P_.section(S8, 'VIII. Amen — 主題の頭が 3 回、遠ざかる', '6 分 22 秒から Amen (A♯ とファ)')
    P_.section(S9, 'IX. Ricordo — 思い出のように', '声の最後の言葉が、遠くでもう一度。7 分 0 秒、曲の初めの音が、遠くで戻る')
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)   # 声: faithful (帯域を削らず、全体の残響を掛けずに前に)。鍵盤・tablet89: これまでのテープと同じ重ね方。tablet89 の移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCC · Come un ricordo',
        'subtitle': 'CCXCIX を、懐かしい曲に。11/29 の 2 つの鍵盤・calma の声・tablet89。A♯ の音階、♩=60',
        'footer': ['懐かしい = 前に聞いた音が、遠くから戻ってくる。声の高い所を少し丸く、声に広間の響きを薄く。終わりに、声の最後の言葉と、曲の初めの音が、遠くで戻る。',
                   '置き方は CCXCIX のまま: 2 つの録音は A♯ の短音階、tablet89 を 4 半音下げて合わせ、フーガの上にレクイエムを重ねる。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=300, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| C %.2f〜%.2f、主題の頭 %.2f、レクイエム I %.2f〜%.2f、予告の和音 %.1f、D %.2f〜%.2f、フーガ I %.2f〜%.2f、重ねる %.2f・そのまま %.2f (元の %.1f 秒まで)、白い所 %.1f〜%.1f、伸ばした主題 %.2f、Amen %.2f、終わりの主題の頭 %.2f〜%.2f、思い出: 声の最後の言葉 %.2f、初めの音 %.2f〜%.2f (小さな A♯ 3 つ: %.2f・%.2f・%.2f)' % (
              TC0 + C_ON, TC0 + C_END, T1, T_CONT, T_REQ_END, T_PA, TD0 + D_ON, TD0 + D_END, T_F, T_F_END, T_O, T_OC, N_O_END, TD0 + WHITE[0], TD0 + WHITE[1], T_S, T_AM, T_LO, T_LO + 3 * L_N, T_VE, T_RP, T_RP + RP_END - C_ON, T_RP + 25.50 - C_ON, T_RP + 26.75 - C_ON, T_RP + 27.08 - C_ON))
    for k, e in enumerate(d['extras']): print('  %2d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['tag']))
