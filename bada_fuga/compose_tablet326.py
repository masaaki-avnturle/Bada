#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXVI · Incipit, tre volte (声の初めの言葉を 3 回くり返して始め、5 つの録音と 3 つの曲を、濁らないようにミックスする)
  届いたもの: `20261204_201624.mp3` (12/04 20:16)、`20261207_154830.mp3`・`20261207_155530.mp3`・`20261207_155752.mp3`・`20261207_160014.mp3` (12/07 の 15:48〜16:00)。5 つとも新しい鍵盤の録音。
    `tablet89.mp4` (LXXXIX · Requiem e Fuga)、`tablet209-4.mp4` (CCIX · L'aureola e le due tracce。光輪様の声が入っている)、`tablet324.mp4` (CCCXXIV · Due fogli)。3 つとも前と同じファイル
  依頼: 「これらの曲を、声の"命を受けたも得た、用心という聞こえを始めに、洗脳的に発して、雑音に鳴らないように、声を使って、全部をミックスしてください」
  読み方 (こちらの判断):
    「声」= tablet209 の光輪様の声。前に tablet209 から取り出した、声だけの音 (voce209.wav、3 分 19 秒) を使う
    「"命を受けたも得た、用心" という聞こえを始めに」= 声の初めの言葉を、曲の頭に置く。声の初めの 10 秒 (録音の 5.4〜15.7 秒) が、3 つのまとまりになっていて、ここがそう聞こえる所だと読んだ。
      言葉そのものは、こちらでは聞き取れない (測定だけ)。違っていたら、秒で教えてもらえれば置き直す
    「洗脳的に発して」= 音楽の作り方として読む: 同じ言葉を、同じ間隔 (12 秒 = 3 小節) で 3 回くり返す。3 回目は、そのまま声の続きへ進む。
      同じ言葉は、後で 3 回戻る: 3 つ目の録音の入り、4 つ目の録音の入り、曲の終わり
    「雑音に鳴らないように」= 濁らせない。そのために:
      ・声は乾いたまま (作り換えない)。声のいる間、曲の言葉の帯域 (250〜4000 Hz) は、声の 6 dB 下を超えない (bond; CCCIX と同じ)
      ・声は 1 つだけ。tablet209 の中の声は重ねない: tablet209 は、声のいない真ん中の所 (元の 212〜377 秒: トラック 8 とトラック 18) だけを使う
      ・声の高さは、話の中で動く (基音を量った: 初めの言葉は E・A♭・A、その続きは A♭ のまわり、4・5 包目は G♭、6〜8 包目は A と D、9 包目は D♭ と G♭、11・12 包目は B)。
        包ごとに、鍵盤の白い所と黒い所のどちらへ置くと濁りの指数が小さいかを量って、合う方へ置く (順番は変えない)。初めと終わりの下は、1 半音上げた tablet89 (黒い鍵盤の色)
      ・鍵盤の録音は、弾いた順に 1 つずつ (重ねない)。鍵盤の下に敷くテープは、鍵盤の色 (黒い鍵盤か白い鍵盤か、2 秒ごとに量った) に合わせて替える。黒と白が混ざる所は、鍵盤だけ
      ・比: 鍵盤が 4、下が 1 (6 dB 下)。約 8 秒の窓ごとに量る。濁りの指数が高い窓は、下をひそめる
    「全部をミックス」= 8 つとも使う:
      鍵盤 1 (12/04 20:16)・3 (15:55)・5 (16:00) の下に tablet89。白い鍵盤の所は、そのままの高さで、白い鍵盤の音だけを残した写し。黒い鍵盤の所は、1 半音上げて (変ホ短調)
      鍵盤 2 (15:48) の下に tablet209 の真ん中。5 半音下げると白い鍵盤だけになる (トラック 8 は元の高さに戻る)。黒い鍵盤の所は 4 半音下げて
      鍵盤 4 (15:57、黒い鍵盤) の下に tablet324 の黒い鍵盤の所 (元の 437.6 秒から)
    鍵盤は、速さも高さも変えない。楽器は何も加えない。これは音楽で、薬ではない
  使い方: python compose_tablet326.py <wav のフォルダ> <chords326.json (analyze_chords.py の出力)> [score_tablet326.json]
    wav のフォルダ: r1204_2016.wav・r1207_1548.wav・r1207_1555.wav・r1207_1557.wav・r1207_1600.wav (届いた mp3 をそのまま wav に)、voce209.wav (tablet209 から取り出した声)、
      tablet324.wav (tablet324.mp4 の音)、ふるいに通した写し (scala.py): t89_w.wav = tablet89 の 1,3,6,8,10 を下げたもの (白い鍵盤の音だけ)、
      t89_b.wav = tablet89 の 1,3,6,8,11 を下げたもの (1 半音上げると G♭ の長音階)、t209_s.wav = tablet209 の 1,3,6,8,11 を下げたもの (5 半音下げると白い鍵盤、4 半音下げると変ロ短調)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet326.json'
E = lambda k, v: float(os.environ.get(k, v))
GKEY = E('GKEY', '0.28')                                    # 鍵盤 (表)。そのまま、つまみは動かさない
GK = E('GK', '0.14')                                        # 下 (テープ) のつまみの基準 (これに、窓ごとの量 KN を掛ける)
GV = E('GV', '1.13')                                        # 声 (どの包も同じ大きさになるように、包ごとの量を掛ける)
HALO = E('HALO', '0.163')                                   # 声と同じ音を、広間の響きにだけ送る量 (CCCIX と同じ)
RATIO = E('RATIO', '6.0')                                   # 鍵盤が 4、下が 1 (エネルギーで; 6 dB)
VRATIO = E('VRATIO', '6.0')                                 # 声と曲: 言葉の帯域で、曲は声の 6 dB 下を超えない
EDGES = [250.0, 4000.0]; DMAX = E('DMAX', '10.0'); TAU_V, TAU_M, TAU_R = E('TAU_V', '1.0'), E('TAU_M', '0.05'), E('TAU_R', '0.25'); B_FIN = E('B_FIN', '1.0')
SOLO = E('SOLO', '3.0')                                     # 鍵盤が休む所 (6 秒以上): 下は、鍵盤の平均の 3 dB 下
SOLO_V = E('SOLO_V', '12.0')                                # 声だけの所 (初めと終わり): 下は、鍵盤の平均の 12 dB 下
FLOOR = E('FLOOR', '9.0')                                   # 鍵盤がとても小さい所でも、下は「鍵盤の平均 − 15 dB」より下げない
LO, HI = E('LO', '0.25'), E('HI', '2.0')                    # つまみの限り (−12〜+6 dB)
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒)
LEAD = 0.25                                                 # 録音は、音の始まりの 0.25 秒前から
FIXPEAK = E('FIXPEAK', '1.24')
HUSH = E('HUSH', '0.5'); DEEPX = E('DEEPX', '0.4')
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
# 鍵盤: (録音, 音の始まり (録音の秒), 音の終わり, 曲での音の始まり, 終わりを消す時間, 名前)
KEYS = [('r1204_2016', 4.05, 153.05, 50.0, 2.0, '12/04 20:16'), ('r1207_1548', 2.95, 219.75, 202.0, 1.0, '12/07 15:48'), ('r1207_1555', 5.50, 135.80, 422.0, 1.5, '12/07 15:55'),
        ('r1207_1557', 4.15, 135.60, 555.0, 2.0, '12/07 15:57'), ('r1207_1600', 6.55, 63.75, 689.0, 2.0, '12/07 16:00')]             # 1 つ目は、声の 1 包目が言い終わる所 (50 秒) から
NREP = int(E('NREP', '3'))                                   # 初めの言葉を言う回数 (tablet326 は 3 回)。減らすと、その分だけ、曲の全部が前へ詰まる (鍵盤の下のテープの位置は変えない)
PERIOD = E('PERIOD', '12.0')                                 # くり返す間隔 (秒 = 3 小節)
SH = (3 - NREP) * PERIOD                                     # 前へ詰める秒 (tablet326 は 0)
KEYS = [(r_, o_, e_, t_ - SH, f_, n_) for r_, o_, e_, t_, f_, n_ in KEYS]
ksong = lambda k, f: KEYS[k][3] + (f - KEYS[k][1])           # k 番目の録音の f 秒が来る、曲の秒
KFULL = [(t, t + (e - o)) for _, o, e, t, _, _ in KEYS]      # 曲の中で、鍵盤が鳴っている所 (録音ごと)
# 鍵盤の色 (録音の秒; 2 秒ごとに、黒い鍵盤の音の割合を量って分けた): b = 黒い鍵盤 (55% 以上)、w = 白い鍵盤 (15% 以下)、x = 混ざる (下は休む)、r = 鍵盤が休む (−40 dB より小さい; 下は続く)
COLOR = [[[4.05, 31.05, 'b'], [31.05, 84.05, 'w'], [84.05, 104.05, 'b'], [104.05, 153.05, 'w']],
         [[2.95, 80.95, 'w'], [80.95, 86.95, 'x'], [86.95, 156.95, 'w'], [156.95, 174.95, 'b'], [174.95, 184.95, 'x'], [184.95, 219.75, 'w']],
         [[5.5, 33.5, 'w'], [33.5, 39.5, 'x'], [39.5, 87.5, 'w'], [87.5, 91.5, 'r'], [91.5, 135.8, 'w']],
         [[4.15, 48.15, 'b'], [48.15, 58.15, 'x'], [58.15, 64.15, 'b'], [64.15, 70.15, 'x'], [70.15, 135.6, 'b']],
         [[6.55, 47.55, 'w'], [47.55, 60.55, 'b'], [60.55, 63.75, 'x']]]
# 鍵盤ごとの、下に敷くテープ: 色 → (段の名前, 録音, 移す半音)
FAM = [{'w': ('W89', 't89_w', 0), 'b': ('B89', 't89_b', 1)}, {'w': ('W209', 't209_s', -5), 'b': ('B209', 't209_s', -4)}, {'w': ('W89', 't89_w', 0), 'b': ('B89', 't89_b', 1)},
       {'b': ('T324', 'tablet324', 0)}, {'w': ('W89', 't89_w', 0), 'b': ('B89', 't89_b', 1)}]
RAW = {'t89_w': 'tablet89', 't89_b': 'tablet89', 't209_s': 'tablet209'}       # ふるいの写し → 元の録音 (和音の読み取り・画面の波形用)
CF = json.loads(os.environ.get('CF', '{"t89_w":0.929,"t89_b":0.966,"t209_s":0.857,"tablet324":1.0}'))     # ふるいの写しの大きさ (元に対して)
BNAMES = ['W89', 'B89', 'W209', 'B209', 'T324']
T_INC = 8.0                                                  # 声の初めの言葉 (1 回目)。tablet89 もここから
END_T = E('END_T', str(768.0 - SH))                                  # 終わりの tablet89 が消える所
# 下の区間を作る: (段の名前, 録音, 曲の始まり, 曲の終わり, 移す半音, 録音の始まり, 入りの時間, 消える時間, ここから先は量らない, 鍵盤が無い所の比 dB)
BEDS = []; KSPAN = []; pos = {'t89': 1.5 + SH * RATE(1), 't209': 213.5}     # テープの今の位置 (元の秒)。tablet89 は初め (自分の静かな入り) から、tablet209 は声のいない真ん中から
BEDS.append(('B89', 't89_b', T_INC, KEYS[0][3] + 1.0, 1, E('INTRO0', str(pos['t89'])), 0.5, 2.0, None, SOLO_V)); pos['t89'] += (KEYS[0][3] - T_INC) * RATE(1)        # 初め: 声の下に、tablet89 (1 半音上げて = 1 つ目の録音の入りと同じ色)。テープは、そのまま 1 つ目の下へ続く
for k, cmap in enumerate(COLOR):
    fam = 't324' if k == 3 else 't209' if k == 1 else 't89'; n = len(cmap); runs = []
    for j, (fa, fb, c) in enumerate(cmap):
        if c in ('w', 'b'): KSPAN.append((ksong(k, fa), ksong(k, fb), KEYS[k][4] if j == n - 1 else 0.0))             # 鍵盤が鳴っている所
        if runs and (c == 'r' or (runs[-1][5] and c == runs[-1][2])): runs[-1][1] = fb; runs[-1][4] = j; runs[-1][5] = c == 'r'      # r (鍵盤が休む所) は、前後の同じ色とつなぐ: 下は途切れない
        else: runs.append([fa, fb, c, j, j, False])
    for fa, fb, c, j0, j, _ in runs:
        a, b = ksong(k, fa), ksong(k, fb)
        if c == 'x':
            if fam != 't324': pos[fam] += (b - a) * (RATE(FAM[k]['w'][2]) if 'w' in FAM[k] else 1.0)                  # 鍵盤だけの所でも、テープは回り続ける
            continue
        if c not in FAM[k]: continue
        name, rid, semis = FAM[k][c]; r = RATE(semis); pre = 1.0; post = 1.0
        if j0 == 0 and k > 0: pre = min(1.5, a - KFULL[k - 1][1] - 0.2)                                              # 録音の変わり目: 前の録音の終わりの少し後から入る
        if j == n - 1 and k < len(COLOR) - 1: post = KEYS[k + 1][3] - b - 0.5                                        # 次の録音が入る少し前まで伸ばす
        off = (437.6 + (a - KEYS[3][3])) if fam == 't324' else pos[fam]
        if fam == 't324' and j == n - 1: post = 1.5
        BEDS.append((name, rid, a - pre, b + post, semis, off - pre * r, 2.0, 2.0, None, SOLO))
        if fam != 't324': pos[fam] += (b - a) * r
BEDS.append(('B89', 't89_b', KFULL[-1][1] - 2.0, END_T, 1, 8.0, 3.0, 6.0, None, SOLO_V))                             # 終わり: tablet89 が初めに戻る (同じ色で)。声の初めの言葉がもう 1 度
REST = [(ksong(k, fa), ksong(k, fb)) for k, cmap in enumerate(COLOR) for fa, fb, c in cmap if c == 'r']               # 鍵盤が休む所 (曲の秒)
KN = json.loads(os.environ.get('KN', '{"W89":[0.968,1.235,1.428,1.596,1.232,0.761,0.867,0.915,1.038,1.114,1.521,1.006,1.335,1.468,0.704,1.242,1.122,0.804,0.922,0.76,1.596,1.706,0.685,1.335,0.81,0.652,1.039,1.117,0.666,1.002,0.833,0.518,0.66,0.55,0.653,0.816],"B89":[0.702,0.849,1.032,0.493,0.773,1.162,0.942,0.944,1.89,2.0,0.593],"W209":[2.0,2.0,2.0,2.0,1.796,1.145,1.196,1.238,0.894,0.843,0.724,0.694,0.973,0.634,0.983,1.689,0.52,1.052,0.765,0.907,0.909,1.212,1.048,1.824],"B209":[0.799,0.645],"T324":[0.298,0.544,0.745,0.722,0.311,0.601,0.965,0.438,0.471,0.8,0.745,0.636,0.879,0.756,0.989]}'))                 # 下のつまみ: 段ごとに、窓の順
KHUSH = json.loads(os.environ.get('KHUSH', '{"T324":[8]}'))           # 息をひそめる窓 (段の名前 → 窓の番号)。4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
KDEEP = json.loads(os.environ.get('KDEEP', '{}'))           # 深くひそめる窓 (さらに 0.4 倍)
# 声: tablet209 から取り出した光輪様の声。12 包 (CCCVIII と同じ切り分け): (言葉の始まり, 終わり, 次の言葉までの間, その包の大きさ dB (全体を 0 として))
RV = 'voce209'; V_LEN = 199.0; V_PRE, V_FIN, V_FOUT = 0.30, 0.25, 1.2
DOSE = [(5.42, 23.38, 0.48, -5.33), (23.86, 39.77, 0.42, -3.79), (40.20, 49.41, 1.60, -2.33), (51.02, 70.59, 0.58, -2.60), (71.17, 81.59, 0.94, -0.79), (82.53, 101.52, 0.66, 2.03),
        (102.17, 122.44, 0.32, 1.86), (122.76, 145.49, 0.52, 1.50), (146.01, 166.61, 0.58, 2.05), (167.19, 179.22, 0.46, 1.84), (179.67, 190.61, 1.22, 0.63), (191.83, 195.72, None, -0.79)]
PH0, PH1, PH_LEV, PH_FO = 5.42, 15.0, -6.2, 0.7              # 初めの言葉 (3 つのまとまり: 5.4・7.5・11.5 秒から)。14.4〜15.7 秒の小さくなる所で消す (次のまとまりは 15.8 秒から)。大きさは全体の 6.2 dB 下
# 声を置く所 (曲の秒): 初めの言葉を 3 回 (3 回目は 1 包目の全部)、その後の包は、鍵盤が白い鍵盤で弾く所に。終わりに初めの言葉をもう 1 度
NAT = lambda i, t0, i0: round(t0 + DOSE[i][0] - DOSE[i0][0], 2)      # i0 包目を t0 秒に置いた時、そのまま続けて話す i 包目の来る所
T0V = T_INC + (NREP - 1) * PERIOD                            # 声が続きへ進む回の言葉 (曲の秒)
VPLAN = [('ph', T_INC + i_ * PERIOD) for i_ in range(NREP - 1)] + [(0, T0V), (1, NAT(1, T0V, 0)), (2, NAT(2, T0V, 0)),      # 初めの言葉 3 回。3 回目は 1〜3 包目をそのまま続けて (2・3 包目は、1 つ目の録音の黒い鍵盤の入りの上)
         (3, 120.0 - SH), (4, NAT(4, 120.0 - SH, 3)), (5, 158.0 - SH),                 # 4・5 包目 (G♭ のまわり) は続けて: 5 包目が黒い鍵盤の所へ来るように。6 包目 (A) は白い鍵盤の所
         (6, 234.0 - SH), (7, 306.0 - SH), (8, 354.6 - SH), (9, 404.0 - SH),                # 7・8 包目 (A・D) は白い鍵盤の所、9 包目 (D♭・G♭) は黒い鍵盤の所、10 包目は白い鍵盤の所。その中で 1 秒ずつずらして、濁りの指数がいちばん小さい所へ
         ('ph', 429.0 - SH), ('ph', 556.0 - SH),                                  # 初めの言葉が戻る: 3 つ目の録音の入り、4 つ目の録音の入り (とても静かに始まる所)
         (10, 698.0 - SH), (11, NAT(11, 698.0 - SH, 10)), ('ph', 750.0 - SH)]          # 11・12 包目 (B) は続けて (白い鍵盤の所)。終わりに、初めの言葉がもう 1 度
CONT = {1, 2, 4, 11}                                                 # 前の包から、そのまま続けて話す包
COLV = (255, 214, 150); COLK = [(245, 200, 160), (240, 180, 190), (220, 190, 240), (180, 200, 245), (200, 235, 200)]
COLB = {'W89': (200, 195, 225), 'B89': (160, 150, 215), 'W209': (245, 235, 200), 'B209': (225, 200, 150), 'T324': (150, 195, 180)}
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k, grp): return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', grp=grp, env=None)
def shade(rid, out):
    """画面の波形: 包絡に、つまみの動きを掛けておく"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def regions(a, b, tail):
    """下の a〜b 秒を、鍵盤がある所 ('pair')、無い所 ('solo'; 6 秒以上) に分ける。返すのは [始まり, 終わり, 種類, 鍵盤の区間]"""
    ks = [(max(ka, a), min(kb, b)) for ka, kb, _ in KSPAN]; ks = [(ka, kb) for ka, kb in ks if kb - ka > 1.0]; out = []; cur = a
    for ka, kb in ks:
        if ka - cur >= 6.0: out.append([cur, ka, 'solo', None]); cur = ka
        elif ka - cur > 0 and out: out[-1][1] = ka; cur = ka
        out.append([cur, kb, 'pair', (ka, kb)]); cur = kb
    if b - cur >= 6.0 or not out: out.append([cur, b, 'solo', None])
    else: out[-1][1] = b
    return out
def windows(a, b):
    n = max(1, int(round((b - a) / 8.0)))
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def bed(name, rid, a, b, semis, off0, fi, fo, tail, solo, j0):
    """下の 1 区間。窓ごとの段の並びと、[段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB]。j0 = この段の窓の通し番号の始まり"""
    r = RATE(semis); W = []
    for ra, rb, kind, ks in regions(a, b, tail):
        for wa, wb in ([(ra, rb)] if kind == 'solo' else windows(ra, rb)): W.append([wa, wb, kind, ks])
    n = len(W); kn = list((KN.get(name) or [])[j0:j0 + n]); kn = kn if len(kn) == n else [1.0] * n; kind = [w[2] for w in W]; rat = [solo if w[2] == 'solo' else RATIO for w in W]
    for j in KHUSH.get(name, []):
        if j0 <= j < j0 + n: kind[j - j0] = 'fixed'; kn[j - j0] = kn[j - j0] * HUSH
    for j, w in enumerate(W):                                                                                        # 鍵盤が休む所 (r) にかかる窓: その場の鍵盤では量らない。下は、鍵盤の平均の 6 dB 下
        if kind[j] == 'pair' and any(min(w[1], rb) - max(w[0], ra) >= 2.0 for ra, rb in REST): kind[j] = 'solo'; w[3] = None
    out = []; wins = []; deep = set(j - j0 for j in KDEEP.get(name, []) if j0 <= j < j0 + n)
    for j, (wa, wb, _, ks) in enumerate(W):
        s = wa if j == 0 else wa - XF / 2; e = wb if j == n - 1 else wb + XF / 2; f_in = fi if j == 0 else XF; f_out = fo if j == n - 1 else XF
        f_in = min(f_in, (e - s) / 3); f_out = min(f_out, (e - s) / 2)
        out.append(play(rid, s, GK * CF.get(rid, 1.0) * kn[j] * (DEEPX if j in deep else 1.0), semis, off0 + (s - a) * r, (e - s) * r, 2, COLB[name], '', name, fin=f_in * r, fout=f_out * r))
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        if ks:
            fo_k = [sp[2] for sp in KSPAN if sp[0] <= ks[0] < sp[1] or abs(sp[0] - ks[0]) < 1e-6][0]; b0 = max(b0, ks[0] + 0.3); b1 = min(b1, ks[1] - max(fo_k, 0.3))      # 鍵盤が鳴っている所だけで量る
            if b1 - b0 < 1.5 and kind[j] == 'pair': kind[j] = 'lift'; b0, b1 = wa + min(XF / 2, (wb - wa) / 4), wb - min(XF / 2, (wb - wa) / 4)
        wins.append([name, round(wa, 3), round(wb, 3), round(b0, 3), round(max(b1, b0 + 0.5), 3), kn[j], kind[j], rat[j]])
    return out, wins

KL = []
for i, (rid, o, e, t, fo, nm) in enumerate(KEYS):
    KL += shade(rid, [play(rid, t - LEAD, GKEY, 0, o - LEAD, (e - o) + LEAD, 1, COLK[i], '%s の鍵盤 — そのまま (%d つ目)' % (nm, i + 1), 'K', fin=0.2, fout=fo)])
BL = []; WINS = []; cnt = {}
BTAG = {'W89': 'tablet89 — そのままの高さで、白い鍵盤の音だけ', 'B89': 'tablet89 — 1 半音上げて (声の下と、黒い鍵盤の所)', 'W209': 'tablet209 の真ん中 (声のいない所) — 5 半音下げて、白い鍵盤だけ',
        'B209': 'tablet209 — 4 半音下げて (黒い鍵盤の所)', 'T324': 'tablet324 の黒い鍵盤の所 — そのまま'}
for name, rid, a, b, semis, off0, fi, fo, tail, solo in BEDS:
    cl, ws = bed(name, rid, a, b, semis, off0, fi, fo, tail, solo, cnt.get(name, 0)); first = cnt.get(name, 0) == 0; cnt[name] = cnt.get(name, 0) + len(ws)
    if first: cl[0]['tag'] = BTAG[name]
    BL += shade(RAW.get(rid, rid), cl); WINS += ws
# 声: 乾いた声 (faithful) と、同じ音を広間の響きにだけ送る分。声ごとに、曲と結ぶ所 (bond の span) を作る
VL = []; SPANS = []; VSPAN = []; nret = 0
for k, (what, t) in enumerate(VPLAN):
    if what == 'ph': on, we, lev, fo, end = PH0, PH1, PH_LEV, PH_FO, PH1 + PH_FO; nret += k >= 3
    else:
        on, we, gap, lev = DOSE[what]; last = what == len(DOSE) - 1; fo = 2.0 if last else min(gap, V_FOUT); end = V_LEN if last else we + fo
    off = on - V_PRE; tag = ('tablet209 の声 — 初めの言葉 (1 回目)。12 秒ごとに 3 回' if k == 0 else '初めの言葉 (%d 回目)' % (k + 1) if what == 'ph' and k < 3 else '初めの言葉が戻る (%d 回目)' % nret if what == 'ph' else
                             '初めの言葉 (3 回目)。そのまま声の続きへ' if what == 0 else '' if what in CONT else '声 — %d 包目から' % (what + 1) if what + 1 in CONT else '声 — %d 包目' % (what + 1))
    p = play(RV, t - V_PRE, GV * 10 ** (-lev / 20.0), 0, off, end - off, 0, COLV, tag, 'V', fin=V_FIN, fout=fo, faithful=True)
    VL += [p, send(p, HALO, 'VH')]; VSPAN.append((t, t + (we - on))); sp = [round(t - B_FIN, 4), round(t - V_PRE + end - off, 4), VRATIO, B_FIN, fo]
    if what != 'ph' and what in CONT and SPANS: SPANS[-1][1] = sp[1]; SPANS[-1][4] = fo               # 続けて話す包は、1 つにまとめて結ぶ (包の境目で、曲が戻らないように)
    else: SPANS.append(sp)
COLSP = [(ksong(k, fa), ksong(k, fb), c) for k, cmap in enumerate(COLOR) for fa, fb, c in cmap]      # 鍵盤の色 (曲の秒)
def vcolor(a, b):
    w = {c: sum(max(0.0, min(b, y) - max(a, x)) for x, y, cc in COLSP if cc == c) for c in 'wbxr'}; w['-'] = max(0.0, (b - a) - sum(w.values())); return w
PLAYS = VL + KL + BL
END = END_T - 4.0
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 2.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0] + [bar(KEYS[k][3]) for k in range(5)] + [bar(VPLAN[-1][1])]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    for (rid, o, e, t, fo, nm), (ka, kb) in zip(KEYS, KFULL):
        if ka <= q < kb: c = CH[rid]; return tr(c['chords'][min(int((o + q - ka) / c['win']), len(c['chords']) - 1)], 0)
    for name, rid, a, b, semis, off0, fi, fo, tail, solo in BEDS:
        if a <= q < b: c = CH[RAW.get(rid, rid)]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], semis)
    return 'Dm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

VT = [mmss(t) for _, t in VPLAN]
def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Incipit — 声の初めの言葉を 3 回 (♩=60)', '初めの 2 小節は無音。%s・%s・%s に、声の初めの言葉。3 回目は、そのまま声の続きへ (%s まで)。下に tablet89 (1 半音上げて)' % (VT[0], VT[1], VT[2], mmss(VSPAN[4][1])))
    P_.section(SB[1], 'I. 12/04 20:16 — 下に tablet89', '%s から 1 つ目の録音。黒い鍵盤で始まり、%s から白い鍵盤。声の 4・5 包目は %s から (黒い鍵盤の所へ)、6 包目は %s (白い鍵盤の所)' % (mmss(KEYS[0][3]), mmss(ksong(0, 31.05)), VT[5], VT[7]))
    P_.section(SB[2], 'II. 12/07 15:48 — 下に tablet209 の真ん中', '%s から 2 つ目の録音 (白い鍵盤)。下は、トラック 8 とトラック 18 (5 半音下げて、白い鍵盤だけ)。声は %s・%s、%s (黒い鍵盤の所)、%s' % (mmss(KEYS[1][3]), VT[8], VT[9], VT[10], VT[11]))
    P_.section(SB[3], 'III. 12/07 15:55 — 下に tablet89 の続き', '%s から 3 つ目の録音 (白い鍵盤)。tablet89 が、止まっていた所から続く。入りに、初めの言葉が戻る (%s)' % (mmss(KEYS[2][3]), VT[12]))
    P_.section(SB[4], 'IV. 12/07 15:57 — 下に tablet324', '%s から 4 つ目の録音 (黒い鍵盤)。下は tablet324 の黒い鍵盤の所。入りに、初めの言葉が戻る (%s)' % (mmss(KEYS[3][3]), VT[13]))
    P_.section(SB[5], 'V. 12/07 16:00 — 下に tablet89 の終わり', '%s から 5 つ目の録音。tablet89 が自分の終わりまで鳴る。声の終わりの 2 包は %s から' % (mmss(KEYS[4][3]), VT[14]))
    P_.section(SB[6], 'Explicit — 初めの言葉が、もう 1 度', '%s に、声の初めの言葉が戻る。tablet89 も初めに戻って、消える' % VT[16])
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[RAW.get(rid, rid)]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)

SEC = [['初め (声と tablet89)', T_INC, KEYS[0][3]]] + [['%d つ目 (%s)' % (i + 1, KEYS[i][5]), KFULL[i][0], KFULL[i][1]] for i in range(5)] + [['終わり (声と tablet89)', KFULL[4][1], END]]
PAIRS = [[max(a, ka), min(b, kb)] for name, rid, a, b, semis, off0, fi, fo, tail, solo in BEDS for ka, kb, _ in KSPAN if min(b, kb) - max(a, ka) > 4.0]
WH = [0, 2, 4, 5, 7, 9, 11]; GM = [6, 8, 10, 11, 1, 3, 5]; AM = [10, 0, 1, 3, 5, 6, 8]; BLK = sorted(set(GM) | set(AM))
wsp = lambda c: [[a, b] for k, cmap in enumerate(COLOR) for fa, fb, cc in cmap if cc == c for a, b in [(ksong(k, fa), ksong(k, fb))]]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'bond': dict(spans=SPANS, edges=EDGES, dmax_db=DMAX, tau_v=TAU_V, tau_m=TAU_M, tau_r=TAU_R),
        'title': 'Requiem BADA — CCCXXVI · Incipit, tre volte',
        'subtitle': '声の初めの言葉を 3 回くり返して始め、5 つの録音と 3 つの曲を、濁らないようにミックスする。♩=60',
        'footer': ['声は tablet209 の光輪様の声 (乾いたまま)。初めの言葉を 12 秒ごとに 3 回、後で 3 回戻る。声のいる間、曲の言葉の帯域は、声の 6 dB 下を超えない。',
                   '鍵盤は弾いた順に 1 つずつ。下のテープは、鍵盤の色に合わせて替える (白い鍵盤の所は白い音だけ、黒い鍵盤の所は半音上)。比は、鍵盤が 4、下が 1。',
                   '声は、包ごとに、高さの合う色の鍵盤の所へ置く。速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': LO, 'hi': HI, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'vstems': ['V', 'VH'], 'end': END, 'tapes': [[a + 2.0, b - 2.0] for a, b in KFULL],
                 'pairspans': PAIRS, 'windows': WINS, 'sections': SEC, 'vspans': [[round(a, 2), round(b, 2)] for a, b in VSPAN],
                 'views': [['初め', 6, 30], ['1 つ目の入り', 44, 68], ['1 → 2 つ目', int(KFULL[0][1] - 12), int(KFULL[0][1] + 12)], ['2 → 3 つ目', int(KFULL[1][1] - 12), int(KFULL[1][1] + 12)], ['3 → 4 つ目', int(KFULL[2][1] - 12), int(KFULL[2][1] + 12)],
                           ['4 → 5 つ目', int(KFULL[3][1] - 12), int(KFULL[3][1] + 12)], ['終わり', int(KFULL[4][1] - 8), int(END_T + 2)]],
                 'profiles': [['曲の全部', 'mix', [[8.0, END]]]],
                 'scales': [['鍵盤の白い鍵盤の所', 'K', wsp('w'), WH, '白い鍵盤'], ['鍵盤の黒い鍵盤の所', 'K', wsp('b'), BLK, '黒い鍵盤の音階 (G♭ の長音階か A♯ の短音階)'],
                            ['下: tablet89 (白)', 'W89', [[a, b] for n_, r_, a, b, *_ in BEDS if n_ == 'W89'], WH, '白い鍵盤'], ['下: tablet89 (+1)', 'B89', [[a, b] for n_, r_, a, b, *_ in BEDS if n_ == 'B89'], GM, 'G♭ の長音階'],
                            ['下: tablet209 (−5)', 'W209', [[a, b] for n_, r_, a, b, *_ in BEDS if n_ == 'W209'], WH, '白い鍵盤'], ['下: tablet209 (−4)', 'B209', [[a, b] for n_, r_, a, b, *_ in BEDS if n_ == 'B209'], AM, 'A♯ の短音階'],
                            ['下: tablet324', 'T324', [[a, b] for n_, r_, a, b, *_ in BEDS if n_ == 'T324'], BLK, '黒い鍵盤の音階']]}}
if os.environ.get('BOND', '1') == '0': del META['bond']

if __name__ == '__main__':
    compose.main(OUT, seed=326, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')), '| 鍵盤 %s | 終わり %.1f | 段落 %s' % (' '.join('%.1f〜%.1f' % sp for sp in KFULL), END, SB))
    print('下の区間: ' + ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f 秒から)' % (n, a, b, s, o) for n, _, a, b, s, o, *_ in BEDS))
    print('テープの終わりの位置: tablet89 %.1f 秒、tablet209 %.1f 秒' % (pos['t89'], pos['t209']))
    print('声: ' + ' '.join('%s@%.1f〜%.1f[%s]' % ('言' if w == 'ph' else str(w + 1), a, b, ' '.join('%s%.0f' % (c, v) for c, v in vcolor(a, b).items() if v >= 0.5)) for (w, t), (a, b) in zip(VPLAN, VSPAN)))
    print('結ぶ所: ' + ' '.join('%.1f〜%.1f' % (sp[0], sp[1]) for sp in SPANS))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
