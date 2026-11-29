#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCII · Come un ricordo, in ascolto (思い出のように、耳をすまして — 懐かしい曲 CCC を、白い鍵盤の所を察知して作り直す)
  届いたもの: 新しい音は無い。依頼は「懐かしい曲の流れている部分も、察知して、作ってください」。CCCI で、2 つの録音の白い鍵盤の所 (4 つ) を見つけて、そこでは tablet89 を止めた。
    その前の懐かしい曲 CCC (と、元の CCXCIX) では、そのうち 3 つに tablet89 が掛かっていた。今回は、懐かしい曲を、同じように察知して作り直す。
    音は CCC と同じ 4 つ (11/29 の 2 つの鍵盤の録音 C・D、高い所を少し丸くした calma の声、tablet89)。楽器は何も加えない。鍵盤は速さも高さもそのまま
  察知したもの (2 秒ごとに、A♯ の短音階の 7 つの音が占める割合を測る; 打鍵ごとに音名を読む):
    C: ミの和音の所 (44〜49 秒; 曲の出だしと同じミ・嬰ヘ・A♯)、白い鍵盤の所 (99〜110.5 秒)、終わり近くのミの和音 (148〜160 秒)
    D: 白い鍵盤の小さな旋律が 3 つ (56〜65 秒・99〜125 秒・156〜168 秒)。高い所で、1 つずつの音が並ぶ (ミ・ド・シ・ラ・ソ… / ファ・ド・ミ・レ・ミ・ファ… / レ・ミ・ソ・ラ・シ…): ここを「懐かしい曲の流れている部分」と読んだ
  作り直した所 (CCC との違い):
    1 つ目の録音の上のレクイエム: 主題の頭の 3 回を C の 12.0 秒から (CCC は 27 秒から)。3 回目が、ミの和音の所の手前 (C の 42.2 秒) で終わる。そこからテープは回したまま息をひそめ、
      ミの和音の後 (C の 49 秒) でレクイエム I の続きが聞こえる。白い鍵盤の所 (C の 96.5〜112.2 秒) でも息をひそめる。レクイエム I は C の 143 秒で終わる (終わり近くのミの和音より前)
    2 つ目の録音: フーガ I は同じ位置 (D の 17 秒から)。その上の主題の頭の 3 回を 1.3 秒早く (D の 25.76 秒から; 3 回目が白い鍵盤の小さな旋律の手前で終わる)。
      その旋律の間、フーガもレクイエムも息をひそめ、後でテープの続きが聞こえる。伸びた主題は、3 つ目の白い鍵盤の旋律をはさんで、前半 (D の 135.5 秒から) と後半 (D の 172.5 秒から) に分ける
    懐かしい曲の流れている部分 (D の 3 つの白い鍵盤の旋律) には、広間の響きを足す (響きにだけ送る分 0.5 = 響きが 1.5 倍)。CCC では 2 つ目の初めの 12 秒だけだった
  変えない所 (CCC のまま): 声の高い所を少し丸く、声に広間の響きを薄く。つなぎ目の Amen の和音。Amen と遠ざかる主題の頭の 3 回。終わりの段落 IX (声の最後の言葉と、曲の初めの音が、遠くで戻る)
  使い方: python compose_tablet302.py <wav のフォルダ (20261108_145525.wav = mellow300.py を通した calma の声, 20261129_091735.wav・20261129_092038.wav = soften282.py を通した 11/29 の録音,
          20261107_089000.wav = tablet89 の音)> <chords302.json (analyze_chords.py の出力)> [score_tablet302.json]
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet302.json'
E = lambda k, v: float(os.environ.get(k, v))
GV = E('GV', '0.95')                                        # 声の音量 (CCXCVI からと同じ)
VLIFT = [(0.0, 5.5), (30.0, 4.0), (42.0, 2.5), (60.0, 1.5), (72.0, 0.7), (82.0, 0.0)]   # 静かな話し始めの持ち上げ: (録音の秒, dB)、3 秒のクロスフェードで
GK = E('GK', '0.25')                                        # 11/29 の録音の音量 (2 つとも)
BED, SOLO = E('BED', '0.50'), E('SOLO', '1.12')             # 録音のつまみ: 声が話している間 / 声が終わってから
LIFT = E('LIFT', '9.0')                                     # D の白い鍵盤の、ごく小さな所 (99 秒からの 12 秒) の持ち上げ (dB)
G89, BED89 = E('G89', '0.16'), E('BED89', '0.63')           # tablet89 (4 半音下げて): レクイエム I / 声の間のつまみ
LOOP_P = (0.45, 0.65, 0.85)                                 # 主題の頭の 3 回 (1 つ目の録音の上で) — 少しずつ大きく
G89F, G89R = E('G89F', '0.16'), E('G89R', '0.12')           # フーガ I / その上に重ねるレクイエム
F_HEAD, F_HEAD_LEN, F_XF = E('F_HEAD', '1.6'), 12.0, 3.0    # フーガの入り (主題が 1 声で鳴る初めの 12 秒) は 1.6 倍 (+4 dB) に。3 秒かけて元へ
LOOP_O = (0.60, 0.80, 1.00)                                 # フーガの上の主題の頭の 3 回 — 少しずつ大きく
G89S, S2_UP = E('G89S', '0.13'), E('S2_UP', '1.25')         # 伸びたフーガの主題 (レクイエム III の終わり) / その後半は 1.25 倍 (元の音が前半より小さいので)
G89C, GPA = E('G89C', '0.28'), E('GPA', '0.95')             # Amen / つなぎ目の Amen の和音 (Amen のつまみに掛ける)
G89L = E('G89L', '0.16')                                    # 終わりの主題の頭
LOOP_L = (1.00, 0.78, 0.62)                                 # 終わりの主題の頭の 3 回 — 少しずつ遠く
HALO = E('HALO', '0.125')                                   # 声に足す響き: 声と同じ音を、残響にだけ送る時の倍率 (声のつまみに掛ける; 乾いた声より 10 dB 小さい響き)
W_SEND = E('W_SEND', '0.5')                                 # 懐かしい曲の流れている部分 (D の白い鍵盤の旋律 3 つ) に足す響き (その所のつまみに掛ける; 0.5 = 響きが 1.5 倍)
RP_DRY, RP_WET = E('RP_DRY', '0.24'), E('RP_WET', '0.36')   # 終わりに戻る初めの音: 乾いた音 / 響きだけ (どちらも録音のつまみ GK に掛ける) — 乾いた音を小さく、響きを多く = 遠く
RP_LIFT, RP_L0, RP_LX = E('RP_LIFT', '4.0'), 25.0, 0.8      #   一節の終わりの、ごく小さな A♯ 3 つが聞こえるように、C の 25.0 秒から 0.8 秒かけて持ち上げる (dB)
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
# 1 つ目の録音 (C = 11/29 09:17): 最初の和音は録音の 4.69 秒。録音は 174.8 秒で、音が鳴っているまま切れる
C_ON, C_FIRST, C_END, C_FOUT = 4.45, 4.69, 174.8, 1.2
TC0 = 16.2 - C_FIRST                            # 11.51: C の録音の c 秒は曲の c + 11.51 秒 — 最初の和音が 4 小節 (16.2 秒) に鳴る
CE = (44.0, 49.0)                               # C のミの和音の所 (音階の中の割合 48〜72%): tablet89 は鳴らさない (主題の頭のファと、ミがぶつかる)
CWHITE = (99.0, 110.5)                          # C の白い鍵盤の所 (18〜43%): tablet89 は鳴らさない
CK0, CKX0, CK1, CKX1 = 96.5, 2.0, 110.7, 1.5    #   C の 96.5 秒から 2 秒かけて消え、110.7 秒 (黒い鍵盤へ戻る打鍵) から 1.5 秒かけて戻る (テープは回したまま)
# 2 つ目の録音 (D = 11/29 09:20): 最初の音は録音の 3.65 秒の A♯。193.9 秒で終わる
D_ON, D_FIRST, D_END, D_FOUT = 3.40, 3.65, 193.9, 3.0
TD0 = 192.0 - D_FIRST                           # 188.35: D の録音の d 秒は曲の d + 188.35 秒 — 最初の A♯ が 48 小節 (192 秒) に鳴る
DX1, XD1 = 9.0, 5.0                             # 声が終わる所で、D のつまみを戻す: D の 9〜14 秒 (曲の 197.4〜202.4 秒; 声は 199.1 秒に話し終わる)
WS1 = (56.0, 65.0)                              # D の白い鍵盤の旋律、1 つ目 (56.4〜64.3 秒の打鍵; 高く小さな音。音階の中 2〜37%)
DK0, DKX0, DK1, DKX1 = 53.0, 2.0, 65.3, 1.5     #   tablet89 は D の 53.0 秒から 2 秒かけて消え、65.3 秒から 1.5 秒かけて戻る (テープは回したまま)
W0, W1, WX = 98.8, 110.8, 1.0                   # D の白い鍵盤の旋律、2 つ目の初めのごく小さな所: 98.8 秒で持ち上げ、110.8 秒で戻す (D は 111.4 秒から大きく弾く)
WHITE = (99.0, 125.0)                           # D の白い鍵盤の旋律、2 つ目 (この間、tablet89 は鳴らさない)
WS3 = (156.0, 168.0)                            # D の白い鍵盤の旋律、3 つ目 (音階の中 9〜37%; この間も、tablet89 は鳴らさない)
# tablet89 (ニ短調): テープのように 4 半音下げて、A♯ の短音階に (0.794 倍速)
P, OV = 8.0, 0.3                                # 主題の頭 (レクイエム I の初めの一節): 元の 8 秒から 8 秒。4 半音下げると、ファを伸ばした下を、ファ・変ホ・変ニ
S_N = -4; R4 = RATE(S_N); L_N = P / R4          # 10.08 秒
T1 = TC0 + E('C_P', '12.0')                     # 23.51: 主題の頭の 1 回目 — C の 12.0 秒から (0.25 秒ずつ動かして: 3 回それぞれ 0.15・0.24・0.35、レクイエム I の続きは 0.25・0.18)
T_HE = T1 + 3 * L_N                             # 53.75 = C の 42.24 秒: 3 回目の終わり (元の 16 秒)。ミの和音の所 (C の 44 秒) の手前
N_REQ = 96.0
T_REQ_END = T_HE + (N_REQ - 2 * P) / R4         # 154.54 = C の 143.0 秒: レクイエム I の終わり (終わり近くのミの和音 = C の 148 秒より前)
AM_OFF, AM_END = 373.5, 391.0                   # Amen (元の 373.5 秒から終わりまで)。4 半音下げると、A♯ とファが鳴る
PA_LEN = 5.5                                    # つなぎ目で鳴るのは、Amen の頭の 5.5 秒 (元の秒)
T_PA = E('T_PA', '190.0')                       # つなぎ目: D の最初の A♯ (192.0 秒) の 2 秒前から (C の最後の和音の余韻が消えるのを待つ; 濁りの指数 0.20)
T_F = TD0 + E('D_F', '17.0')                    # 205.35: フーガ I の入り — D の 17 秒目。フーガは D の 97.6 秒 (白い鍵盤の旋律の手前) で終わる
N_F0, N_F1 = 96.0, 160.0
T_F_END = T_F + (N_F1 - N_F0) / R4              # 285.98
T_O = TD0 + E('D_O', '25.76')                   # 214.11: フーガの上の主題の頭の 1 回目 — フーガの入りの 8.76 秒後 (フーガとは 0.17)。3 回目が D の 56.0 秒 = 白い鍵盤の旋律の手前で終わる
T_OE = T_O + 3 * L_N                            # 244.35: 3 回目の終わり (元の 16 秒)。テープはそのまま回り続けて、旋律の後 (D の 65.3 秒 = 元の 23.4 秒) からまた聞こえる
N_O1 = 2 * P + (TD0 + DK1 - T_OE) * R4          #   (頭からやり直すと D との濁りの指数 0.30、回り続けた所からなら 0.17)
N_O_END = N_O1 + (T_F_END - TD0 - DK1) * R4     # 元の 49 秒: フーガと一緒に終わる
N_S0, N_SM, N_S1 = 224.0, 240.0, 256.0          # 伸びたフーガの主題 (元の 224〜256 秒)。前半 (嬰ハ・嬰ニ・A♯・ファ) はファで止まり、後半 (嬰ハ・嬰ヘ・A♯) は A♯ で終わる
T_S1 = TD0 + E('D_S1', '135.5')                 # 323.85: 前半 — D の 135.5 秒から (0.27)。D の 155.7 秒 = 3 つ目の白い鍵盤の旋律の手前で終わる
T_S2 = TD0 + E('D_S2', '172.5')                 # 360.85: 後半 — D の 172.5 秒から (0.24)。後半の 3 つの音は、D の最後の和音 (嬰ヘ・A♯・嬰ハ) と同じ
T_AM = E('T_AM', '%.2f' % (TD0 + D_END - 0.25))  # 382.0: Amen — D が消える所から
AM_FIN = E('AM_FIN', '5.0')                     # Amen は 5 秒かけて入れる (D の最後の和音の余韻が消える間に、ゆっくり立ち上がる)
T_LO = T_AM + E('D_LO', '4.7')                  # 終わりの主題の頭: Amen の 4.7 秒後から 3 回
# 思い出 (IX; CCC のまま): 声の最後の言葉が遠くでもう一度 → その終わりに、曲の初めの音 (C の出だしの一節) が遠くで戻る
VE0, VE_ON, VE1 = 191.60, 191.80, 196.60        # 声の最後の言葉: 録音の 191.8〜195.7 秒
T_VE = E('T_VE', '416.0')                       #   話し始めが 104 小節 (416 秒)
T_RP1 = E('T_RP1', '420.0')                     # 初めの音が戻る所: C の最初の和音が 105 小節 (420 秒)
T_RP = T_RP1 - (C_FIRST - C_ON)
RP_END, RP_FOUT = 28.35, 1.0                    #   C の 28.35 秒まで = 出だしの一節の全部。一節は A♯ とファ、ごく小さな A♯ 3 つで終わる
S2, S3, S4, S5, S6, S7, S8, S9, TOTAL = 6, 46, 51, 53, 72, 78, 95, 104, int(E('TOTAL', '113'))
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k, grp):                            # 同じ音を、残響にだけ送る (乾いた音は出さない): 元の段 p のつまみの k 倍
    return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', grp=grp, env=None)
def stretch(rid, T0, a, b, base, lane, color, tag, grp, marks=(), fin=0.1, fout=1.5, faithful=False):
    """録音の a〜b 秒を、録音の 0 秒が曲の T0 秒に来るように置く (速さはそのまま)。marks = [(録音の秒, そこからの倍率, 動かす時間[, 画面に出す名前])]: つまみは、同じ録音どうしのクロスフェードで動かす
    (倍率が前と同じ mark は、音を変えない: 画面に名前を出すためだけの区切り)"""
    pts = [(a, 1.0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; end = (nxt[0] + nxt[2]) if nxt else b
        out.append(play(rid, T0 + o, base * m, 0, o, end - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf, fout=(nxt[2] if nxt else fout), faithful=faithful))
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

# 声: 届いた声の高い所を少し丸くしたもの (mellow300.py) を 1 回。静かな話し始めだけ、つまみで持ち上げる。同じ音を、広間の響きにだけ薄く送る
VL = stretch(RV, V1 - V_OFF, V_OFF, V_LEN, GV * 10 ** (VLIFT[0][1] / 20.0), 0, COLV, 'calma の声 (2 小節から)', 'V',
             marks=[(o, 10 ** ((db - VLIFT[0][1]) / 20.0), 3.0) for o, db in VLIFT[1:]], fin=0.3, fout=2.0, faithful=True)
PLAYS = VL + [send(p, HALO, 'H') for p in VL]
# I〜II. 1 つ目の録音 (声の下で)。画面には、察知した所の名前を出す (音は変えない)
CL = stretch(RC, TC0, C_ON, C_END, GK * BED, 1, COLC, '11/29 09:17 の鍵盤 — 初めから終わりまで (声の下で)', 'C', fin=0.2, fout=C_FOUT,
             marks=[(CE[0], 1.0, 0.5, 'ミの和音 (レクイエムは息をひそめる)'), (CE[1], 1.0, 0.5), (CWHITE[0], 1.0, 0.5, '白い鍵盤の所 (レクイエムは息をひそめる)'), (CWHITE[1], 1.0, 0.5)])
# III〜VII. 2 つ目の録音: 声が終わる所でつまみを戻す。白い鍵盤の旋律 (懐かしい曲の流れている部分) は 3 つ; 2 つ目の初めのごく小さな所は持ち上げる
UP, LF = SOLO / BED, SOLO / BED * 10 ** (LIFT / 20.0)
DL = stretch(RD, TD0, D_ON, D_END, GK * BED, 2, COLD, '11/29 09:20 の鍵盤 — A♯ から、終わりまで', 'D', fin=0.2, fout=D_FOUT,
             marks=[(DX1, UP, XD1), (WS1[0], UP, 0.5, '白い鍵盤の旋律 (鍵盤だけ; 響きを足す)'), (WS1[1], UP, 0.5), (W0, LF, WX, '白い鍵盤の旋律 — 小さく澄んだ所 (鍵盤だけ; 響きを足す)'), (W1, UP, WX),
                    (WS3[0], UP, 0.5, '白い鍵盤の旋律 (鍵盤だけ; 響きを足す)'), (WS3[1], UP, 0.5)])
PLAYS += CL + DL
for a, b, g in ((WS1[0] - 0.6, WS1[1] + 0.6, GK * SOLO), (W0, W1 + WX, GK * SOLO * 10 ** (LIFT / 20.0)), (WS3[0] - 0.6, WS3[1] + 0.6, GK * SOLO)):   # 懐かしい曲の流れている部分に、響きを足す
    PLAYS.append(play(RD, TD0 + a, g * W_SEND, 0, a, b - a, 2, COLD, '', 'W', fin=1.0, fout=1.0, wet=True))
for k, g in enumerate(LOOP_P):                  # II. 主題の頭を 3 回、少しずつ大きく (声の下で)。3 回目は、ミの和音の所の手前で消える
    PLAYS.append(t89(T1 + k * L_N, G89 * BED89 * g, P, P + P + (0.0 if k == 2 else OV), 3, COL89, 'tablet89 — 主題の頭、4 半音下げて (%d 回目)' % (k + 1), 'R', 3.0 if k == 0 else OV / R4, 1.5 if k == 2 else OV / R4))
PLAYS += tape(T_HE, 2 * P, N_REQ, G89 * BED89, 3, COL89, ['tablet89 — そのままレクイエム I', 'tablet89 — レクイエム I (白い鍵盤の所の後)'], 'R', 0.0, 3.0,
              gaps=[(T_HE, 0.0, TC0 + CE[1], 1.5), (TC0 + CK0, CKX0, TC0 + CK1, CKX1)])
PLAYS.append(t89(T_PA, G89C * GPA, AM_OFF, AM_OFF + PA_LEN, 4, COLR, 'tablet89 — Amen の和音が 1 回 (A♯ とファ)', 'PA', 1.2, 4.0))   # III. つなぎ目
N_FH = N_F0 + F_HEAD_LEN * R4                   # IV. フーガ I: 入りの 12 秒は少し大きく。白い鍵盤の旋律の間は息をひそめる
PLAYS.append(t89(T_F, G89F * F_HEAD, N_F0, N_FH + F_XF * R4, 3, COL89, 'tablet89 — フーガ I (4 半音下げて)', 'F', 1.0, F_XF))
PLAYS += tape(T_F + F_HEAD_LEN, N_FH, N_F1, G89F, 3, COL89, ['tablet89 — フーガ I (続き)', 'tablet89 — フーガ I (白い鍵盤の旋律の後)'], 'F', F_XF, 2.0, gaps=[(TD0 + DK0, DKX0, TD0 + DK1, DKX1)])
for k, g in enumerate(LOOP_O):                  # V. フーガの上で、主題の頭を 3 回 (重ねる)。3 回目は白い鍵盤の旋律の手前で消える
    PLAYS.append(t89(T_O + k * L_N, G89R * g, P, P + P + (0.0 if k == 2 else OV), 4, COLR, 'tablet89 — レクイエムを重ねる: 主題の頭 (%d 回目)' % (k + 1), 'O', 2.0 if k == 0 else OV / R4, 2.5 if k == 2 else OV / R4))
PLAYS.append(t89(TD0 + DK1, G89R, N_O1, N_O_END, 4, COLR, 'tablet89 — そのままレクイエム I (フーガの上で)', 'O', DKX1, 2.5))
PLAYS.append(t89(T_S1, G89S, N_S0, N_SM, 3, COL89, 'tablet89 — フーガの主題が 4 倍に伸びて戻る: 前半 (ファで止まる)', 'S', 3.0, 3.0))   # VII. 伸びた主題。白い鍵盤の旋律をはさんで、前半と後半
PLAYS.append(t89(T_S2, G89S * S2_UP, N_SM, N_S1, 3, COL89, 'tablet89 — 伸びた主題の後半 (A♯ で終わる)', 'S', 2.0, 3.0))
PLAYS.append(t89(T_AM, G89C, AM_OFF, AM_END, 3, COL89, 'tablet89 — Amen (A♯ とファ)', 'A', AM_FIN, 3.5))                            # VIII. Amen と、終わりの主題の頭
for k, g in enumerate(LOOP_L):
    PLAYS.append(t89(T_LO + k * L_N, G89L * g, P, P + P + OV, 4, COLR, 'tablet89 — 主題の頭 (%d 回目、遠ざかる)' % (k + 1), 'A', 2.5 if k == 0 else OV / R4, 3.5 if k == 2 else OV / R4))
# IX. 思い出: 声の最後の言葉が遠くでもう一度、その終わりに、初めの音が遠くで戻る (乾いた音は小さく、響きを多く)
VE = play(RV, T_VE - (VE_ON - VE0), GV * VE_DRY, 0, VE0, VE1 - VE0, 0, COLV, 'calma の声 — 最後の言葉が、遠くでもう一度', 'MV', fin=0.15, fout=0.5, faithful=True); PLAYS += [VE, send(VE, VE_WET / VE_DRY, 'MVW')]
RP = stretch(RC, T_RP - C_ON, C_ON, RP_END, GK * RP_DRY, 1, COLC, '11/29 09:17 の鍵盤 — 初めの音が、遠くで戻る', 'MC', marks=[(RP_L0, 10 ** (RP_LIFT / 20.0), RP_LX)], fin=0.2, fout=RP_FOUT)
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
    P_.section(0, 'I. Notte — 声が先に、11/29 の鍵盤 (♩=60)', '2 小節から声。4 小節から 11/29 09:17 の鍵盤 (A♯ の音階)')
    P_.section(S2, 'II. Requiem — 主題の頭が 3 回、そのままレクイエム I', '24 秒から 3 回。鍵盤がミの和音や白い鍵盤へ行く所では、レクイエムは息をひそめる')
    P_.section(S3, 'III. La diesis — つなぎ目の A♯', 'Amen の和音が 1 回。3 分 12 秒、11/29 09:20 の鍵盤が A♯ から。声は 3 分 19 秒まで')
    P_.section(S4, 'IV. Fuga — フーガ I', '3 分 25 秒からフーガ I')
    P_.section(S5, 'V. Fuga e Requiem — フーガにレクイエムを重ねて', '3 分 34 秒から主題の頭が 3 回。白い鍵盤の旋律 (4 分 4 秒) では息をひそめ、そのままレクイエム I が続く')
    P_.section(S6, 'VI. Sogno lucido — 白い鍵盤の、澄んだ所', '4 分 47 秒から 26 秒、鍵盤だけ。懐かしい旋律に、広間の響き')
    P_.section(S7, 'VII. Ritorno — 伸びた主題', '5 分 24 秒、フーガの主題が 4 倍に伸びて戻る (前半)。白い鍵盤の旋律 (5 分 44 秒) をはさんで、6 分 1 秒に後半')
    P_.section(S8, 'VIII. Amen — 主題の頭が 3 回、遠ざかる', '6 分 22 秒から Amen (A♯ とファ)')
    P_.section(S9, 'IX. Ricordo — 思い出のように', '声の最後の言葉が、遠くでもう一度。7 分 0 秒、曲の初めの音が、遠くで戻る')
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)   # 声: faithful (帯域を削らず、全体の残響を掛けずに前に)。鍵盤・tablet89: これまでのテープと同じ重ね方。tablet89 の移調は速さごと

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCII · Come un ricordo, in ascolto',
        'subtitle': '懐かしい曲を、白い鍵盤の所を察知して作り直す。11/29 の 2 つの鍵盤・calma の声・tablet89。A♯ の音階、♩=60',
        'footer': ['鍵盤が白い鍵盤やミの和音へ行く所では、フーガとレクイエムは息をひそめる。白い鍵盤の旋律 (懐かしい曲の流れている部分) には、広間の響きを足す。',
                   '声の高い所を少し丸く、声に広間の響きを薄く。終わりに、声の最後の言葉と、曲の初めの音が、遠くで戻る。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。%d 小節。' % TOTAL]}

if __name__ == '__main__':
    compose.main(OUT, seed=302, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += ' %d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| C %.2f〜%.2f (ミの和音 %.1f〜%.1f、白い所 %.1f〜%.1f)、主題の頭 %.2f〜%.2f、レクイエム I の続き %.2f〜%.2f、Amen の和音 %.1f、D %.2f〜%.2f (白い鍵盤の旋律 %.1f〜%.1f・%.1f〜%.1f・%.1f〜%.1f)、フーガ I %.2f〜%.2f、重ねる %.2f〜%.2f・そのまま %.2f (元の %.2f〜%.2f 秒)、伸びた主題 %.2f〜%.2f・%.2f〜%.2f、Amen %.2f、終わりの主題の頭 %.2f〜%.2f、思い出: 声の最後の言葉 %.2f、初めの音 %.2f〜%.2f' % (
              TC0 + C_ON, TC0 + C_END, TC0 + CE[0], TC0 + CE[1], TC0 + CWHITE[0], TC0 + CWHITE[1], T1, T_HE, TC0 + CE[1], T_REQ_END, T_PA, TD0 + D_ON, TD0 + D_END, TD0 + WS1[0], TD0 + WS1[1], TD0 + WHITE[0], TD0 + WHITE[1], TD0 + WS3[0], TD0 + WS3[1],
              T_F, T_F_END, T_O, T_OE, TD0 + DK1, N_O1, N_O_END, T_S1, T_S1 + (N_SM - N_S0) / R4, T_S2, T_S2 + (N_S1 - N_SM) / R4, T_AM, T_LO, T_LO + 3 * L_N, T_VE, T_RP, T_RP + RP_END - C_ON))
    for k, e in enumerate(d['extras']): print('  %2d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s%s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], '(響きだけ) ' if e.get('wet_only') else '', e['tag']))
