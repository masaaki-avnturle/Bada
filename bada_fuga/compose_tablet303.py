#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCIII · Come un ricordo, senza parole (思い出のように、言葉なしで — tablet302 から声を取り除いて、曲にする)
  届いたもの: 新しい音は無い。依頼は「tablet302 から、音声を取り除いて、曲にしてください」。
    CCCII (tablet302) の声 (calma の声、その響き、終わりに戻ってくる声の最後の言葉) を全部外す。残る音は 3 つ: 11/29 の 2 つの鍵盤の録音 C・D と tablet89。楽器は何も加えない。鍵盤は速さも高さもそのまま
  声を外すだけでは曲にならない所を、直した (こちらの判断):
    音量: CCCII では、声が話している間 (初めの 3 分 19 秒)、鍵盤を 0.50 倍・レクイエムを 0.63 倍に下げていた。声が無いので、後半と同じつまみに戻す (鍵盤 0.28、レクイエム I 0.16)
    初め: CCCII は 2 小節から声、4 小節から鍵盤。声が無いので、全体を 2 小節 (8 秒) 前へ詰める: 初めの 2 小節は無音、2 小節から鍵盤
    終わり: CCCII は、声の最後の言葉が先に戻り、その終わりに鍵盤の初めの音が戻った (声が、主題の頭の余韻が消えるまでの間をつないでいた)。
      声が無いので、鍵盤の初めの音だけが戻る。静かな間が空かないように、鍵盤の最初の和音を 1.5 秒早める (T_RP1)
  変えない所 (CCCII のまま; 置く位置は、鍵盤に対して同じ):
    鍵盤が白い鍵盤やミの和音へ行く所では、フーガとレクイエムはテープを回したまま息をひそめる。D の白い鍵盤の旋律 3 つ (懐かしい曲の流れている部分) には、広間の響きを足す。
    1 つ目の録音の上に主題の頭 3 回とレクイエム I、つなぎ目に Amen の和音、2 つ目の録音の上にフーガ I とレクイエム、伸びた主題の前半と後半、Amen と遠ざかる主題の頭 3 回
  使い方: python compose_tablet303.py <wav のフォルダ (20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音, 20261107_089000.wav = tablet89 の音)>
          <chords303.json (analyze_chords.py の出力)> [score_tablet303.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet303.json'
E = lambda k, v: float(os.environ.get(k, v))
GK = E('GK', '0.28')                                        # 11/29 の録音の音量 (2 つとも; CCCII で声が終わってからのつまみ 0.25 × 1.12 を、初めから)
LIFT = E('LIFT', '9.0')                                     # D の白い鍵盤の、ごく小さな所 (99 秒からの 12 秒) の持ち上げ (dB)
G89 = E('G89', '0.16')                                      # tablet89 (4 半音下げて): レクイエム I (CCCII では、声の間 0.63 倍に下げていた)
LOOP_P = (0.45, 0.65, 0.85)                                 # 主題の頭の 3 回 (1 つ目の録音の上で) — 少しずつ大きく
G89F, G89R = E('G89F', '0.16'), E('G89R', '0.12')           # フーガ I / その上に重ねるレクイエム
F_HEAD, F_HEAD_LEN, F_XF = E('F_HEAD', '1.6'), 12.0, 3.0    # フーガの入り (主題が 1 声で鳴る初めの 12 秒) は 1.6 倍 (+4 dB) に。3 秒かけて元へ
LOOP_O = (0.60, 0.80, 1.00)                                 # フーガの上の主題の頭の 3 回 — 少しずつ大きく
G89S, S2_UP = E('G89S', '0.13'), E('S2_UP', '1.25')         # 伸びたフーガの主題 (レクイエム III の終わり) / その後半は 1.25 倍 (元の音が前半より小さいので)
G89C, GPA = E('G89C', '0.28'), E('GPA', '0.95')             # Amen / つなぎ目の Amen の和音 (Amen のつまみに掛ける)
G89L = E('G89L', '0.16')                                    # 終わりの主題の頭
LOOP_L = (1.00, 0.78, 0.62)                                 # 終わりの主題の頭の 3 回 — 少しずつ遠く
W_SEND = E('W_SEND', '0.5')                                 # 懐かしい曲の流れている部分 (D の白い鍵盤の旋律 3 つ) に足す響き (その所のつまみに掛ける; 0.5 = 響きが 1.5 倍)
RP_DRY, RP_WET = E('RP_DRY', '0.24'), E('RP_WET', '0.36')   # 終わりに戻る初めの音: 乾いた音 / 響きだけ (CCCII と同じ音量: 0.25 × この倍率) — 乾いた音を小さく、響きを多く = 遠く
RP_LIFT, RP_L0, RP_LX = E('RP_LIFT', '4.0'), 25.0, 0.8      #   一節の終わりの、ごく小さな A♯ 3 つが聞こえるように、C の 25.0 秒から 0.8 秒かけて持ち上げる (dB)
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
SHIFT = 8.0                                     # CCCII より 2 小節 (8 秒) 前へ詰める
# 1 つ目の録音 (C = 11/29 09:17): 最初の和音は録音の 4.69 秒。録音は 174.8 秒で、音が鳴っているまま切れる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
TC0 = 16.2 - SHIFT - C_FIRST                    # 3.51: C の録音の c 秒は曲の c + 3.51 秒 — 最初の和音が 2 小節 (8.2 秒) に鳴る。初めの 2 小節は無音
CE = (44.0, 49.0)                               # C のミの和音の所: tablet89 は鳴らさない (主題の頭のファと、ミがぶつかる)
CWHITE = (99.0, 110.5)                          # C の白い鍵盤の所: tablet89 は鳴らさない
CK0, CKX0, CK1, CKX1 = 96.5, 2.0, 110.7, 1.5    #   C の 96.5 秒から 2 秒かけて消え、110.7 秒 (黒い鍵盤へ戻る打鍵) から 1.5 秒かけて戻る (テープは回したまま)
# 2 つ目の録音 (D = 11/29 09:20): 最初の音は録音の 3.65 秒の A♯。193.9 秒で終わる
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
TD0 = 192.0 - SHIFT - D_FIRST                   # 180.35: D の録音の d 秒は曲の d + 180.35 秒 — 最初の A♯ が 46 小節 (184 秒) に鳴る
WS1 = (56.0, 65.0)                              # D の白い鍵盤の旋律、1 つ目 (高く小さな音)
DK0, DKX0, DK1, DKX1 = 53.0, 2.0, 65.3, 1.5     #   tablet89 は D の 53.0 秒から 2 秒かけて消え、65.3 秒から 1.5 秒かけて戻る (テープは回したまま)
W0, W1, WX = 98.8, 110.8, 1.0                   # D の白い鍵盤の旋律、2 つ目の初めのごく小さな所: 98.8 秒で持ち上げ、110.8 秒で戻す
WHITE = (99.0, 125.0)                           # D の白い鍵盤の旋律、2 つ目 (この間、tablet89 は鳴らさない)
WS3 = (156.0, 168.0)                            # D の白い鍵盤の旋律、3 つ目 (この間も、tablet89 は鳴らさない)
# tablet89 (ニ短調): テープのように 4 半音下げて、A♯ の短音階に (0.794 倍速)
P, OV = 8.0, 0.3                                # 主題の頭 (レクイエム I の初めの一節): 元の 8 秒から 8 秒。4 半音下げると、ファを伸ばした下を、ファ・変ホ・変ニ
S_N = -4; R4 = RATE(S_N); L_N = P / R4          # 10.08 秒
T1 = TC0 + E('C_P', '12.0')                     # 15.51: 主題の頭の 1 回目 — C の 12.0 秒から
T_HE = T1 + 3 * L_N                             # 45.75 = C の 42.24 秒: 3 回目の終わり (元の 16 秒)。ミの和音の所 (C の 44 秒) の手前
N_REQ = 96.0
T_REQ_END = T_HE + (N_REQ - 2 * P) / R4         # 146.54 = C の 143.0 秒: レクイエム I の終わり
AM_OFF, AM_END = 373.5, 391.0                   # Amen (元の 373.5 秒から終わりまで)。4 半音下げると、A♯ とファが鳴る
PA_LEN = 5.5                                    # つなぎ目で鳴るのは、Amen の頭の 5.5 秒 (元の秒)
T_PA = E('T_PA', '%.1f' % (190.0 - SHIFT))      # 182.0: つなぎ目 — D の最初の A♯ (184.0 秒) の 2 秒前から
T_F = TD0 + E('D_F', '17.0')                    # 197.35: フーガ I の入り — D の 17 秒目。フーガは D の 97.6 秒 (白い鍵盤の旋律の手前) で終わる
N_F0, N_F1 = 96.0, 160.0
T_F_END = T_F + (N_F1 - N_F0) / R4              # 277.98
T_O = TD0 + E('D_O', '25.76')                   # 206.11: フーガの上の主題の頭の 1 回目。3 回目が D の 56.0 秒 = 白い鍵盤の旋律の手前で終わる
T_OE = T_O + 3 * L_N                            # 236.35: 3 回目の終わり (元の 16 秒)。テープはそのまま回り続けて、旋律の後 (D の 65.3 秒 = 元の 23.4 秒) からまた聞こえる
N_O1 = 2 * P + (TD0 + DK1 - T_OE) * R4
N_O_END = N_O1 + (T_F_END - TD0 - DK1) * R4     # 元の 49 秒: フーガと一緒に終わる
N_S0, N_SM, N_S1 = 224.0, 240.0, 256.0          # 伸びたフーガの主題 (元の 224〜256 秒)。前半はファで止まり、後半は A♯ で終わる
T_S1 = TD0 + E('D_S1', '135.5')                 # 315.85: 前半 — D の 135.5 秒から。3 つ目の白い鍵盤の旋律の手前で終わる
T_S2 = TD0 + E('D_S2', '172.5')                 # 352.85: 後半 — D の 172.5 秒から
T_AM = E('T_AM', '%.2f' % (TD0 + D_END - 0.25))  # 374.0: Amen — D が消える所から
AM_FIN = E('AM_FIN', '5.0')                     # Amen は 5 秒かけて入れる
T_LO = T_AM + E('D_LO', '4.7')                  # 終わりの主題の頭: Amen の 4.7 秒後から 3 回 (408.9 秒まで)
# 思い出 (IX): 曲の初めの音 (C の出だしの一節) が、遠くで戻る。CCCII では、その前に声の最後の言葉があった (鍵盤の最初の和音は、CCCII の時刻で 420 秒 = ここでは 412 秒)
T_RP1 = E('T_RP1', '410.5')                     # 初めの音が戻る所: C の最初の和音。声が無いぶん、1.5 秒早める (412 秒のままだと、その前の 1.5 秒ほどが −45 dB を下回る)
T_RP = T_RP1 - (C_FIRST - C_ON)
RP_END, RP_FOUT = 28.35, 1.0                    #   C の 28.35 秒まで = 出だしの一節の全部。一節は A♯ とファ、ごく小さな A♯ 3 つで終わる
S2, S3, S4, S5, S6, S7, S8, S9, TOTAL = 4, 44, 49, 51, 70, 76, 93, 102, int(E('TOTAL', '111'))
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, wet=wet, env=None)
def send(p, k, grp):                            # 同じ音を、残響にだけ送る (乾いた音は出さない): 元の段 p のつまみの k 倍
    return dict(p, gain=p['gain'] * k, wet=True, tag='', grp=grp, env=None)
def stretch(rid, T0, a, b, base, lane, color, tag, grp, marks=(), fin=0.1, fout=1.5):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間[, 画面に出す名前])]: つまみは、同じ録音どうしのクロスフェードで動かす
    (倍率が前と同じ mark は、音を変えない: 画面に名前を出すためだけの区切り)"""
    pts = [(a, 1.0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf, fout=(nxt[2] if nxt else fout)))
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])   # 画面の波形: 包絡に、つまみの動きを掛けておく
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def t89(T, g, a, b, lane, color, tag, grp, fin, fout):   # tablet89 を 4 半音下げて置く: 元の a〜b 秒が、曲の T 秒から (フェードは曲の秒で書いて、元の秒に直す)
    return play(R89, T, g, S_N, a, b - a, lane, color, tag, grp, fin=fin * R4, fout=fout * R4)
def tape(T, n0, n1, g, lane, color, tags, grp, fin, fout, gaps=()):
    """tablet89 のテープを、元の n0 秒が曲の T 秒に来るように回す (元の n1 秒まで)。gaps = [(消え始める曲の秒, 消える時間, 戻り始める曲の秒, 戻る時間)]: その間は鳴らさない (テープは回したまま)"""
    at = lambda t: n0 + (t - T) * R4; end = T + (n1 - n0) / R4; segs = []; t0, f0 = T, fin
    for g0, x0, g1, x1 in gaps:
        if g0 + x0 > t0 + 0.05: segs.append((t0, g0 + x0, f0, x0))
        t0, f0 = g1, x1
    segs.append((t0, end, f0, fout))
    return [t89(a, g, at(a), at(b), lane, color, tags[min(k, len(tags) - 1)], grp, fi, fo) for k, (a, b, fi, fo) in enumerate(segs)]

# I〜II. 1 つ目の録音 (つまみは動かさない)。画面には、察知した所の名前を出す (音は変えない)
CL = stretch(RC, TC0, C_ON, C_END, GK, 0, COLC, '11/29 09:17 の鍵盤 — 初めから終わりまで', 'C', fin=0.2, fout=C_FOUT,
             marks=[(CE[0], 1.0, 0.5, 'ミの和音 (レクイエムは息をひそめる)'), (CE[1], 1.0, 0.5), (CWHITE[0], 1.0, 0.5, '白い鍵盤の所 (レクイエムは息をひそめる)'), (CWHITE[1], 1.0, 0.5)])
# III〜VII. 2 つ目の録音。白い鍵盤の旋律 (懐かしい曲の流れている部分) は 3 つ; 2 つ目の初めのごく小さな所は持ち上げる
DL = stretch(RD, TD0, D_ON, D_END, GK, 1, COLD, '11/29 09:20 の鍵盤 — A♯ から、終わりまで', 'D', fin=0.2, fout=D_FOUT,
             marks=[(WS1[0], 1.0, 0.5, '白い鍵盤の旋律 (鍵盤だけ; 響きを足す)'), (WS1[1], 1.0, 0.5), (W0, 10 ** (LIFT / 20.0), WX, '白い鍵盤の旋律 — 小さく澄んだ所 (鍵盤だけ; 響きを足す)'), (W1, 1.0, WX),
                    (WS3[0], 1.0, 0.5, '白い鍵盤の旋律 (鍵盤だけ; 響きを足す)'), (WS3[1], 1.0, 0.5)])
PLAYS = CL + DL
for a, b, g in ((WS1[0] - 0.6, WS1[1] + 0.6, GK), (W0, W1 + WX, GK * 10 ** (LIFT / 20.0)), (WS3[0] - 0.6, WS3[1] + 0.6, GK)):   # 懐かしい曲の流れている部分に、響きを足す
    PLAYS.append(play(RD, TD0 + a, g * W_SEND, 0, a, b - a, 1, COLD, '', 'W', fin=1.0, fout=1.0, wet=True))
for k, g in enumerate(LOOP_P):                  # II. 主題の頭を 3 回、少しずつ大きく。3 回目は、ミの和音の所の手前で消える
    PLAYS.append(t89(T1 + k * L_N, G89 * g, P, P + P + (0.0 if k == 2 else OV), 2, COL89, 'tablet89 — 主題の頭、4 半音下げて (%d 回目)' % (k + 1), 'R', 3.0 if k == 0 else OV / R4, 1.5 if k == 2 else OV / R4))
PLAYS += tape(T_HE, 2 * P, N_REQ, G89, 2, COL89, ['tablet89 — そのままレクイエム I', 'tablet89 — レクイエム I (白い鍵盤の所の後)'], 'R', 0.0, 3.0,
              gaps=[(T_HE, 0.0, TC0 + CE[1], 1.5), (TC0 + CK0, CKX0, TC0 + CK1, CKX1)])
PLAYS.append(t89(T_PA, G89C * GPA, AM_OFF, AM_OFF + PA_LEN, 3, COLR, 'tablet89 — Amen の和音が 1 回 (A♯ とファ)', 'PA', 1.2, 4.0))   # III. つなぎ目
N_FH = N_F0 + F_HEAD_LEN * R4                   # IV. フーガ I: 入りの 12 秒は少し大きく。白い鍵盤の旋律の間は息をひそめる
PLAYS.append(t89(T_F, G89F * F_HEAD, N_F0, N_FH + F_XF * R4, 2, COL89, 'tablet89 — フーガ I (4 半音下げて)', 'F', 1.0, F_XF))
PLAYS += tape(T_F + F_HEAD_LEN, N_FH, N_F1, G89F, 2, COL89, ['tablet89 — フーガ I (続き)', 'tablet89 — フーガ I (白い鍵盤の旋律の後)'], 'F', F_XF, 2.0, gaps=[(TD0 + DK0, DKX0, TD0 + DK1, DKX1)])
for k, g in enumerate(LOOP_O):                  # V. フーガの上で、主題の頭を 3 回 (重ねる)。3 回目は白い鍵盤の旋律の手前で消える
    PLAYS.append(t89(T_O + k * L_N, G89R * g, P, P + P + (0.0 if k == 2 else OV), 3, COLR, 'tablet89 — レクイエムを重ねる: 主題の頭 (%d 回目)' % (k + 1), 'O', 2.0 if k == 0 else OV / R4, 2.5 if k == 2 else OV / R4))
PLAYS.append(t89(TD0 + DK1, G89R, N_O1, N_O_END, 3, COLR, 'tablet89 — そのままレクイエム I (フーガの上で)', 'O', DKX1, 2.5))
PLAYS.append(t89(T_S1, G89S, N_S0, N_SM, 2, COL89, 'tablet89 — フーガの主題が 4 倍に伸びて戻る: 前半 (ファで止まる)', 'S', 3.0, 3.0))   # VII. 伸びた主題。白い鍵盤の旋律をはさんで、前半と後半
PLAYS.append(t89(T_S2, G89S * S2_UP, N_SM, N_S1, 2, COL89, 'tablet89 — 伸びた主題の後半 (A♯ で終わる)', 'S', 2.0, 3.0))
PLAYS.append(t89(T_AM, G89C, AM_OFF, AM_END, 2, COL89, 'tablet89 — Amen (A♯ とファ)', 'A', AM_FIN, 3.5))                            # VIII. Amen と、終わりの主題の頭
for k, g in enumerate(LOOP_L):
    PLAYS.append(t89(T_LO + k * L_N, G89L * g, P, P + P + OV, 3, COLR, 'tablet89 — 主題の頭 (%d 回目、遠ざかる)' % (k + 1), 'A', 2.5 if k == 0 else OV / R4, 3.5 if k == 2 else OV / R4))
# IX. 思い出: 曲の初めの音が、遠くで戻る (乾いた音は小さく、響きを多く; つまみは CCCII と同じ 0.25 × RP_DRY・RP_WET)
RP = stretch(RC, T_RP - C_ON, C_ON, RP_END, 0.25 * RP_DRY, 0, COLC, '11/29 09:17 の鍵盤 — 初めの音が、遠くで戻る', 'MC', marks=[(RP_L0, 10 ** (RP_LIFT / 20.0), RP_LX)], fin=0.2, fout=RP_FOUT)
PLAYS += RP + [send(p, RP_WET / RP_DRY, 'MCW') for p in RP]
# 和音の表示: C の録音 → D の録音 (読み取り)。A♯ の音階なので、変ロ・変ホは A♯・D♯ と書く。終わりは A♯ の短い和音
LEAD = [(p, p['beat'] if k else TC0 + C_FIRST) for k, p in enumerate(CL)] + [(p, p['beat'] if k else TD0 + D_FIRST) for k, p in enumerate(DL)]
SHARP = {'Bb': 'A#', 'Eb': 'D#'}
def sharp(name):
    for a, b in SHARP.items():
        if name.startswith(a): return b + name[len(a):]
    return name
def harm_at(q):
    cur = 'A#m'
    for p, a in LEAD:
        if q >= a:
            c = CH[p['rid']]; ts = p['off'] + max(q - p['beat'], 0.0)
            cur = sharp(c['chords'][min(int(min(ts, p['off'] + p['dur'] - 0.01) / c['win']), len(c['chords']) - 1)])
    if q >= T_RP1: return sharp(CH[RC]['chords'][int((C_ON + min(q - T_RP, RP_END - C_ON - 0.01)) / CH[RC]['win'])])   # IX: 戻ってきた C の出だしの和音 (読み取り; 初めと同じ)
    return 'A#m' if q >= T_AM else cur
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(0, 'I. Notte — 夜、11/29 の鍵盤 (♩=60)', '初めの 2 小節は無音。2 小節から 11/29 09:17 の鍵盤 (A♯ の音階)')
    P_.section(S2, 'II. Requiem — 主題の頭が 3 回、そのままレクイエム I', '16 秒から 3 回。鍵盤がミの和音や白い鍵盤へ行く所では、レクイエムは息をひそめる')
    P_.section(S3, 'III. La diesis — つなぎ目の A♯', 'Amen の和音が 1 回。3 分 4 秒、11/29 09:20 の鍵盤が A♯ から')
    P_.section(S4, 'IV. Fuga — フーガ I', '3 分 17 秒からフーガ I')
    P_.section(S5, 'V. Fuga e Requiem — フーガにレクイエムを重ねて', '3 分 26 秒から主題の頭が 3 回。白い鍵盤の旋律 (3 分 56 秒) では息をひそめ、そのままレクイエム I が続く')
    P_.section(S6, 'VI. Sogno lucido — 白い鍵盤の、澄んだ所', '4 分 39 秒から 26 秒、鍵盤だけ。懐かしい旋律に、広間の響き')
    P_.section(S7, 'VII. Ritorno — 伸びた主題', '5 分 16 秒、フーガの主題が 4 倍に伸びて戻る (前半)。白い鍵盤の旋律 (5 分 36 秒) をはさんで、5 分 53 秒に後半')
    P_.section(S8, 'VIII. Amen — 主題の頭が 3 回、遠ざかる', '6 分 14 秒から Amen (A♯ とファ)')
    P_.section(S9, 'IX. Ricordo — 思い出のように', '6 分 50 秒、曲の初めの音が、遠くで戻る')
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(wet_only=True) if p['wet'] else {}), **kw)   # 鍵盤・tablet89: これまでのテープと同じ重ね方。tablet89 の移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCIII · Come un ricordo, senza parole',
        'subtitle': 'tablet302 から声を取り除いて、曲に。11/29 の 2 つの鍵盤・tablet89。A♯ の音階、♩=60',
        'footer': ['声を取り除いて、声のために下げていた前半の鍵盤とレクイエムを、後半と同じ音量に戻した。初めの 2 小節は無音、2 小節から鍵盤。',
                   '鍵盤が白い鍵盤やミの和音へ行く所では、フーガとレクイエムは息をひそめる。白い鍵盤の旋律には、広間の響きを足す。終わりに、曲の初めの音が遠くで戻る。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=303, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| C %.2f〜%.2f (ミの和音 %.1f〜%.1f、白い所 %.1f〜%.1f)、主題の頭 %.2f〜%.2f、レクイエム I の続き %.2f〜%.2f、Amen の和音 %.1f、D %.2f〜%.2f (白い鍵盤の旋律 %.1f〜%.1f・%.1f〜%.1f・%.1f〜%.1f)、フーガ I %.2f〜%.2f、重ねる %.2f〜%.2f・そのまま %.2f、伸びた主題 %.2f〜%.2f・%.2f〜%.2f、Amen %.2f、終わりの主題の頭 %.2f〜%.2f、思い出: 初めの音 %.2f〜%.2f (最初の和音 %.2f)' % (
              TC0 + C_ON, TC0 + C_END, TC0 + CE[0], TC0 + CE[1], TC0 + CWHITE[0], TC0 + CWHITE[1], T1, T_HE, TC0 + CE[1], T_REQ_END, T_PA, TD0 + D_ON, TD0 + D_END, TD0 + WS1[0], TD0 + WS1[1], TD0 + WHITE[0], TD0 + WHITE[1], TD0 + WS3[0], TD0 + WS3[1],
              T_F, T_F_END, T_O, T_OE, TD0 + DK1, T_S1, T_S1 + (N_SM - N_S0) / R4, T_S2, T_S2 + (N_S1 - N_SM) / R4, T_AM, T_LO, T_LO + 3 * L_N, T_RP, T_RP + RP_END - C_ON, T_RP1))
    for k, e in enumerate(d['extras']): print('  %2d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s%s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], '(響きだけ) ' if e.get('wet_only') else '', e['tag']))
