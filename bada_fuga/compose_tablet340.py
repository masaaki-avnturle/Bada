#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXL · Mattutino (12/29 の朝の鍵盤 2 本を前に置いて、トラック 18 と tablet209 を重ねる。トラック 3 の音は使わない)
  届いたもの: 20261229_052346.mp3 (鍵盤 3 分 34 秒)、20261229_052731.mp3 (鍵盤 5 分 27 秒)、18______18.mp3 (トラック 18)、tablet209-4.mp4 (CCIX)、03_________3.wma (トラック 3)
  依頼: 「ミックスしてください。」
  読み方 (どれも、こちらの判断。聞き返さずに進めた):
    トラック 3 は、商品の音源 (ファイルの札に、作者と、本の付録の題がある)。それで、音も旋律も使わない (CLXIV と同じ)。量った性格 (主音と 5 度が長く伸びる、静かでゆっくりの曲) と同じ役を、
      tablet209 から作ったドローン (CCCXXXII・CCCXXXVIII と同じ作り方) に持たせた。ドローンは、鍵盤の初めから終わりまで鳴る
    「ミックス」= 残りの 4 つを全部使って、1 つの曲に重ねる。新しい音は鍵盤の 2 本なので、鍵盤を前に置く。録った順に、全部。速さも高さも、そのまま
    鍵盤の 2 本は、黒い鍵盤の所 (変ロ短調の 7 音 = 黒い鍵盤の 5 音と F と C が 97〜98%) と、白い鍵盤の所が、交代する
    黒い鍵盤の所の下に、もう 1 つの音を置く: 1 本目の下にトラック 18、2 本目の下に tablet209 の真ん中 (声のいない所。トラック 8 とトラック 18)。どちらも、テープのように 4 半音下げる (ニ短調 → 変ロ短調。速さは 0.79 倍)
      高さと置く所は、量って決めた (濁りの指数のいちばん小さい所)
    白い鍵盤の所は、鍵盤とドローンだけ。量ると、下に何を置いても、濁る窓が残った (指数 0.25〜0.29)。鍵盤どうしを重ねる形 (白どうしで 0.25〜0.30) も、声を重ねる形 (0.28〜0.33) も、選ばなかった
    ドローンの 2 つの音は、鍵盤の色に合わせて替わる (E♭ と B♭、G と D、D と A、B♭ と F)。区間ごとに 12 通りを量って、濁らない組。替わる時刻は、鍵盤の音が実際に替わる所。鳴り始めの位置も、33 通りを量って決めた
    tablet209 の声 (光輪様の声) は、高さも速さも変えない。初めの言葉を曲の初めに、終わりの言葉を曲の終わりに、1 回ずつ。ほかの音は重ねない
      終わりの言葉は、4 kHz より上だけ 5 dB 下げてある (addolcisci339.py。声の高い帯の立ち上がりが、きつい音の線を 2 小節で 1.5〜1.6 dB 超えたため)
    金属の高い音 (1.8〜9 kHz に動かずに残る細い山) は、鍵盤の 2 本と、下に置く音と、ドローンから取り除く (limpido338.py)。前からの決まり
  楽器は何も加えない。これは音楽で、薬ではない
  形 (♩=60、1 小節 = 4 秒。148 小節と、消えの 7 秒で、9 分 59 秒):
    Invitatorio        0:08  初めの 2 小節は無音。tablet209 の頭: 光輪様の声の初めの言葉 (そのままの音)。0:25 から、ドローン
    I.  Primo notturno 0:28  12/29 05:23 の鍵盤。初めは、音が 1 つずつ。0:40 から黒い鍵盤で続けて弾く。下に、トラック 18 (4 半音下。20 秒かけて入る)。ドローンは E♭ と B♭
                       2:54  白い鍵盤。鍵盤とドローン (G と D) だけ
                       3:45  黒い鍵盤へ戻って、途中で切れる (録音の終わり 3:58。2 秒で消す)。ドローンは B♭ と F
    II. Secondo notturno  4:01  12/29 05:27 の鍵盤。白い鍵盤。初めは静かに、音が 1 つずつ。鍵盤とドローンだけ (G と D。4:24 から D と A)
                       6:09  黒い鍵盤。6:22 から、下に、tablet209 の真ん中 (4 半音下。鍵盤が静かに弾く 6:53〜7:45 は、6 dB 下げる)。ドローンは E♭ と B♭
                       8:31  白い鍵盤。鍵盤とドローン (G と D) だけ。9:21 に、終わりの B♭ (ドローンは E♭ と B♭)
    Explicit           9:28  tablet209 の、光輪様の声の終わりの言葉 (高さも速さも、そのまま)。自分で消える
  使い方: python compose_tablet340.py <wav のフォルダ> <chords340.json> [score_tablet340.json]
    wav のフォルダ: r1229_0523.wav・r1229_0527.wav (届いた鍵盤の 2 本を wav にして、limpido338.py togli に通したもの)、
      t18_s.wav (トラック 18 を limpido338.py togli に通して、ニ短調の外の 5 音を scala.py で 18 dB 下げたもの)、
      t209.wav (tablet209 の音を wav にして、addolcisci339.py で 187.5〜208.25 秒の 4 kHz より上を 5 dB 下げたもの。その外は、元の音と同じ。声の所に使う)、
      t209_s.wav (tablet209 の音を limpido338.py togli に通して、ニ短調の外の 5 音を scala.py で 18 dB 下げたもの。真ん中を下に置く)、
      t209_d.wav (tablet209 の音から、D と A のほかの 10 音を scala.py で 36 dB 下げて、limpido338.py togli に通したもの。ドローン)
    chords340.json: analyze_chords.py で、鍵盤の 2 本と t209.wav を読んだもの (画面の和音の名前)
    環境変数 SOLO340 (例 K,DR): その組だけを鳴らす (量るための段。K = 鍵盤、DR = ドローン、T18 = トラック 18、T209 = tablet209 の真ん中、V = 声の所)
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet340.json'
E = lambda k, v: float(os.environ.get(k, v))
GKEY = E('GKEY', '0.28')                                    # 鍵盤 (つまみは、初めから終わりまで動かさない。2 本とも同じ値)
G_DR = E('G_DR', '0.064')                                   # ドローン (初めから終わりまで 1 つの値)
G_18 = E('G_18', '0.112')                                   # トラック 18 (1 本目の鍵盤の、黒い鍵盤の所の下)
G_209 = E('G_209', '0.085')                                 # tablet209 の真ん中 (2 本目の鍵盤の、黒い鍵盤の所の下)
DUCK = 10 ** (E('DUCK_DB', '-6') / 20.0)                    # 鍵盤が静かに弾く所では、tablet209 の真ん中も 6 dB 下げる (鍵盤より前に出ないように)
G_V = E('G_V', '1.0')                                       # tablet209 の声の所 (初めと終わり。そのままの音)
SOLO = [s for s in os.environ.get('SOLO340', '').split(',') if s]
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
# 鍵盤の録音 (録音の秒)。どちらも、頭の 0.35 秒に、録り始めの小さな音がある。そこは使わない
RA, A_ON, A_END = 'r1229_0523', 4.1, 214.1                  # 1 本目 (12/29 05:23)。4.1 秒から、音が 1 つずつ間をあけて鳴る。16 秒から続けて弾く。終わりは、弾いている途中で切れている
A_BK, A_WH, A_BK2 = 16.0, 149.0, 200.0                      #   黒い鍵盤で続けて弾き始める所、白い鍵盤に替わる所 (148〜150 秒の静かな間)、黒い鍵盤へ戻る所
RB, B_ON, B_END = 'r1229_0527', 1.9, 326.5                  # 2 本目 (12/29 05:27)。1.9 秒から、静かに、音が 1 つずつ。終わりは、B♭ が自分で消えていく途中まで
B_BK, B_BED, B_WH, B_BB = 127.0, 142.0, 271.5, 320.0        #   黒い鍵盤に替わる所 (120〜128 秒の静かな間)、黒い鍵盤で続けて弾き始める少し前、白い鍵盤に替わる所、終わりの B♭
B_DA = 24.0                                                 #   白い鍵盤の弾き出し (G・B・C の音) が終わって、F と D の音が中心になる所
# 鍵盤の音が、実際に替わる秒 (0.25 秒ごとに量った。画面と README の時刻に使う)。上の A_WH などは、その前の静かな間の中の、段落とドローンの境目
A_WHK, A_BK2K = 150.2, 201.3                                #   1 本目: 白い鍵盤の初めの和音、黒い鍵盤へ戻る初めの音 (A♭)
B_BKK, B_WHK, B_BBK = 129.4, 271.9, 321.6                   #   2 本目: 黒い鍵盤の初めの音 (G♭)、白い鍵盤の初めの音 (F)、終わりの B♭
B_Q0, B_Q1 = 173.0, 225.0                                   #   黒い鍵盤の所の中で、静かに、音を 1 つずつ弾く所 (前後より 10 dB ほど静か)
# tablet209 の声 (tablet209 の秒)
P_ON, P_END, P_FOUT = 13.2, 31.7, 2.5                       # 初めの言葉: 声の初めの音は 13.2 秒。トラック 18 の頭は 15.5 秒ごろ。声の 1 つ目の包は 31.2 秒に終わる。終わりの 2.5 秒で消す
X_ON, X_END = 187.5, 208.25                                 # 終わりの言葉: 188 秒ごろから、声の終わりの句。202 秒から自分で消えていく。208.5 秒に、次の段落が始まる
# ドローンに使う所 (tablet209 の秒): 声のいない真ん中の、トラック 8 とトラック 18 が両方鳴っている 132 秒。終わったら頭に戻る (CCCXXXVIII と同じ)
D_LO, D_HI = 242.0, 374.0
D_START = E('D_START', '350.0')                             # 鳴り始めの位置。4 秒おきの 33 個を比べた。頭に戻る所 (3 回) が色の替わり目から 20 秒より遠い位置の中で、鍵盤との濁りの窓がいちばん低い位置
# 下に置く音の、元の位置 (量って、いちばん濁らない所)
SEM = -4                                                    # 下に置く 2 つの高さ (半音。速さも一緒に): ニ短調 → 変ロ短調
OFF_18 = E('OFF_18', '36.0')                                # トラック 18: 鍵盤の 16 秒の所に、元の 36.0 秒が来る
OFF_209 = E('OFF_209', '270.5')                             # tablet209 の真ん中: 鍵盤の 128 秒の所に、元の 270.5 秒が来る (入るのは 142 秒の所から)
# 曲の秒
T_PRE = 8.0                                                 # 初めの音 (2 小節の無音の後): tablet209 の声
E_PRE = T_PRE + (P_END - P_ON)                              # 声の初めの言葉が消え終わる所
OFF_A = 24.0                                                # 1 本目の録音の秒 + 24 = 曲の秒
OFF_B = 240.0                                               # 2 本目の録音の秒 + 240 = 曲の秒
a2 = lambda t: t + OFF_A
b2 = lambda t: t + OFF_B
T_A, E_A = a2(A_ON), a2(A_END)
T_B, E_B = b2(B_ON), b2(B_END)
T_DR = E('T_DR', '25.5')                                    # ドローンが入る所 (声の消えと重なるのは、終わりの 1 秒だけ。ニ短調の色の声と、E♭ と B♭ のドローンは、半音でぶつかる)
T_X = 568.0                                                 # 声の終わりの言葉 (小節の線)
E_X = T_X + (X_END - X_ON)
E_DR = E('E_DR', '569.0')                                   # ドローンが消え終わる所 (声の入りと重なるのは、初めの 1 秒だけ)
T_18, E_18 = a2(A_BK), a2(A_WH) - 1.0                       # トラック 18 の入りと消え終わり (白い鍵盤に替わる 1 秒前)
T_209, E_209 = b2(B_BED), b2(B_WH) - 0.5                    # tablet209 の真ん中の入りと消え終わり
END_T = float(E('END_T', str(E_X)))
# ドローン: 黒い鍵盤の所は E♭ と B♭ (11 半音下 = 0.53 倍の速さ)。白い鍵盤の所は、G と D (7 半音下 = 0.67 倍) か、D と A (12 半音下 = 半分の速さ)。1 本目の終わり (黒い鍵盤へ戻る所) は B♭ と F (4 半音下 = 0.79 倍)。区間ごとに量って、濁らない組
FAM_D = {'b': ('DR', 't209_d', -11), 'g': ('DR', 't209_d', -7), 'w': ('DR', 't209_d', -12), 'f': ('DR', 't209_d', -4)}
# 色の替わる所は、鍵盤の音が実際に替わる所に合わせる (2 本目の鍵盤の秒。段落の境目とは 1〜2 秒ずれる):
#   2 本目の入りは、1 本目の響きが消えてから (初めの音の 1.2 秒前)。黒い鍵盤へは、白い鍵盤の終わりの B の音が消える所。終わりの B♭ へは、その前の A の音が消える所
B_0D, B_BKD, B_BBD = E('B_0D', '0.7'), E('B_BKD', str(B_BKK)), E('B_BBD', '322.0')
COL = [[T_DR, a2(A_WH), 'b'], [a2(A_WH), a2(A_BK2), 'g'], [a2(A_BK2), b2(B_0D), 'f'], [b2(B_0D), b2(B_DA), 'g'], [b2(B_DA), b2(B_BKD), 'w'], [b2(B_BKD), b2(B_WH), 'b'], [b2(B_WH), b2(B_BBD), 'g'], [b2(B_BBD), E_DR, 'b']]

def play(rid, beat, gain, semis, off, dur, grp, fin=None, fout=None, faithful=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, grp=grp, fin=fin, fout=fout, faithful=faithful)
def lane(fam, cr, pos0, fo_end, loop=None, xw=6.0, fi0=1.5):
    """止めずに流す 1 本の段 (compose_tablet338.py と同じ)。fam = 色 → (段, 写し, 半音)。cr = 高さの区間 [始まり, 終わり, 色]。pos0 = 鳴り始めのテープの位置。loop = (頭, 終わり): 終わりまで来たら頭に戻る (xw 秒で入れ替わる)
      色が替わる所は、境目の 1 秒前から 1 秒後までの 2 秒で入れ替わる。返すのは [(段, 写し, 始まり, 終わり, 半音, 元の秒, 入り, 消え, 色)] と、頭に戻った曲の秒の並び"""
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
# 声の初めの言葉: tablet209 の頭を、そのままの音で (ステレオも帯域もそのまま。響きを足さない)
PLAYS.append(play('t209', T_PRE - LEAD, G_V, 0, P_ON - LEAD, (P_END - P_ON) + LEAD, 'V', fin=0.2, fout=P_FOUT, faithful=True))
# 鍵盤の 2 本: 録った順に、全部。速さも高さも、そのまま
PLAYS.append(play(RA, T_A - LEAD, GKEY, 0, A_ON - LEAD, (A_END - A_ON) + LEAD, 'K', fin=0.2, fout=2.0))
PLAYS.append(play(RB, T_B - LEAD, GKEY, 0, B_ON - LEAD, (B_END - B_ON) + LEAD, 'K', fin=0.2, fout=1.0))
# 下に置く 2 つ: 黒い鍵盤の所だけ。テープのように、4 半音下げる
R4 = RATE(SEM); XD = 4.0                                    # 下の音のつまみを動かす所は、同じ音を、同じ位置で 2 つ重ねて、4 秒で入れ替える (境目の 2 秒前から 2 秒後まで)
def bed(grp, rid, pos, regs, g, fi0, fo_end):
    """下に置く 1 本。pos(曲の秒) = 元の秒。regs = [始まり, 終わり, つまみの倍率]。返すのは [(組, 写し, 始まり, 終わり, 元の秒, つまみ, 入り, 消え)]"""
    out = []
    for i, (a, b, k) in enumerate(regs):
        first, last = i == 0, i == len(regs) - 1; t0 = a if first else a - XD / 2; t1 = b if last else b + XD / 2
        out.append((grp, rid, t0, t1, pos(t0), g * k, fi0 if first else XD, fo_end if last else XD))
    return out
# トラック 18 は、20 秒かけて入る (鍵盤の弾き始めは、まだ静か)。tablet209 の真ん中は、6 秒で入る
BL = bed('T18', 't18_s', lambda t: OFF_18 + (t - a2(16.0)) * R4, [[T_18, E_18, 1.0]], G_18, 20.0, 4.0) \
   + bed('T209', 't209_s', lambda t: OFF_209 + (t - b2(128.0)) * R4, [[T_209, b2(B_Q0), 1.0], [b2(B_Q0), b2(B_Q1), DUCK], [b2(B_Q1), E_209, 1.0]], G_209, 6.0, 4.0)
for grp, rid, t0, t1, off, g, fi, fo in BL:
    PLAYS.append(play(rid, t0, g, SEM, off, (t1 - t0) * R4, grp, fin=fi * R4, fout=fo * R4))
# ドローン: 鍵盤の初めから終わりまで。鍵盤の色に合わせて、2 つの音が替わる (E♭ と B♭、G と D、D と A、B♭ と F)
PD, SD = lane(FAM_D, COL, D_START, 3.0, loop=(D_LO, D_HI), fi0=E('DR_FIN', '0.5'))
for name, rid, a, b, semis, off0, fi, fo, c in PD:
    r = RATE(semis); PLAYS.append(play(rid, a, G_DR, semis, off0, (b - a) * r, 'DR', fin=fi * r, fout=fo * r))
# 声の終わりの言葉: tablet209 の 1 回目の声の終わり (ステレオも速さも高さも、そのまま。響きを足さない。t209.wav のこの所は、4 kHz より上を 5 dB 下げてある)
PLAYS.append(play('t209', T_X, G_V, 0, X_ON, X_END - X_ON, 'V', fin=1.0, fout=0.5, faithful=True))
if SOLO: PLAYS = [p for p in PLAYS if p['grp'] in SOLO]
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_A), bar(a2(A_WH)) + 1, bar(a2(A_BK2)), bar(b2(0.0)), bar(b2(B_BK)) + 1, bar(b2(B_WH)) + 1, bar(T_X)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]
def harm_at(q):
    """画面の和音の名前: 鍵盤の鳴っている所は、鍵盤から読んだもの。声の所は tablet209 から読んだもの。そのほかは、ドローンの 2 つの音"""
    for rid, t0, t1, off in ((RB, T_B, E_B, T_B - B_ON), (RA, T_A, E_A, T_A - A_ON), ('t209', T_PRE, T_DR, T_PRE - P_ON), ('t209', T_X, E_X, T_X - X_ON)):
        if t0 <= q < t1: c = CH[rid]; return tr(c['chords'][min(int((q - off) / c['win']), len(c['chords']) - 1)])
    for a, b, c in COL:
        if a <= q < b: return {'w': 'Asus4', 'g': 'Dsus4', 'f': 'Fsus4'}.get(c, 'Bbsus4')                            # ドローンの 2 つの音 (D と A、G と D、B♭ と F、E♭ と B♭)
    return 'Asus4'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Invitatorio — tablet209 の、光輪様の声の初めの言葉 (♩=60)', '初めの 2 小節は無音。%s に、声の初めの言葉。%s から、トラック 18。tablet209 の音を、そのまま' % (mmss(T_PRE), mmss(T_PRE + 15.5 - P_ON)))
    P_.section(SB[1], 'I. Primo notturno — 12/29 05:23 の鍵盤。黒い鍵盤。下に、トラック 18', '%s から、鍵盤。初めは音が 1 つずつ。%s から、下にトラック 18 を、4 半音下げて (変ロ短調)。ドローンは E♭ と B♭' % (mmss(T_A), mmss(T_18)))
    P_.section(SB[2], 'I. — 白い鍵盤。鍵盤とドローンだけ', '%s に、白い鍵盤へ。下の音は消えて、ドローンは G と D' % mmss(a2(A_WHK)))
    P_.section(SB[3], 'I. — 黒い鍵盤へ戻って、録音が終わる', '%s に、黒い鍵盤へ戻る。ドローンは B♭ と F。%s に、録音が終わる' % (mmss(a2(A_BK2K)), mmss(E_A)))
    P_.section(SB[4], 'II. Secondo notturno — 12/29 05:27 の鍵盤。白い鍵盤', '%s から、2 本目の鍵盤。初めは静かに、音が 1 つずつ。鍵盤とドローンだけ (G と D。%s から D と A)' % (mmss(T_B), mmss(b2(B_DA))))
    P_.section(SB[5], 'II. — 黒い鍵盤。下に、tablet209 の真ん中', '%s に、黒い鍵盤へ。%s から、下に tablet209 の真ん中 (トラック 8 とトラック 18) を、4 半音下げて。ドローンは E♭ と B♭' % (mmss(b2(B_BKK)), mmss(T_209)))
    P_.section(SB[6], 'II. — 白い鍵盤。鍵盤とドローンだけ', '%s に、白い鍵盤へ。ドローンは G と D。%s に、終わりの B♭' % (mmss(b2(B_WHK)), mmss(b2(B_BBK))))
    P_.section(SB[7], 'Explicit — tablet209 の、光輪様の声の終わりの言葉', '%s から、声の終わりの言葉。高さも速さも、そのまま (4 kHz より上だけ、5 dB 下げた)。自分で消える' % mmss(T_X))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        r = RATE(p['semis']); kw = dict(faithful=True) if p['faithful'] else {}
        add('REC', p['beat'], p['dur'] / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, p['rid'] + '.wav'), off=p['off'], fin=p['fin'], fout=p['fout'], semis=p['semis'], rid=p['rid'] + '.wav', tag='', grp=p['grp'], **kw)

# 画面の録音の帯 (tablet209.mp4 と同じ 1 本の帯): 区間ごとに、鳴っている音の名前
REC_TAGS = [[T_PRE, T_DR, 'tablet209 — 光輪様の声の初めの言葉と、トラック 18 (そのままの音)'],
            [T_DR, T_18, '12/29 05:23 の鍵盤 — 初めの、1 つずつの音 ／ ドローン (E♭ と B♭)'],
            [T_18, a2(A_WH), '12/29 05:23 の鍵盤 (黒い鍵盤) ／ 下に、トラック 18 (4 半音下) と、ドローン'],
            [a2(A_WH), a2(A_BK2), '12/29 05:23 の鍵盤 (白い鍵盤) ／ ドローン (G と D)'],
            [a2(A_BK2), b2(B_0D), '12/29 05:23 の鍵盤 (黒い鍵盤へ戻る) ／ ドローン (B♭ と F)'],
            [b2(B_0D), b2(B_DA), '12/29 05:27 の鍵盤 (白い鍵盤) — 初めの、1 つずつの音 ／ ドローン (G と D)'],
            [b2(B_DA), b2(B_BKD), '12/29 05:27 の鍵盤 (白い鍵盤) ／ ドローン (D と A)'],
            [b2(B_BKD), T_209, '12/29 05:27 の鍵盤 (黒い鍵盤) ／ ドローン (E♭ と B♭)'],
            [T_209, b2(B_WH), '12/29 05:27 の鍵盤 (黒い鍵盤) ／ 下に、tablet209 の真ん中 (4 半音下) と、ドローン'],
            [b2(B_WH), b2(B_BBD), '12/29 05:27 の鍵盤 (白い鍵盤) ／ ドローン (G と D)'],
            [b2(B_BBD), T_X, '12/29 05:27 の鍵盤 (終わりの B♭) ／ ドローン (E♭ と B♭)'],
            [T_X, END_T, 'tablet209 — 光輪様の声の終わりの言葉 (高さも速さも、そのまま)']]
SEC = [['初めの言葉 (tablet209)', T_PRE, T_DR], ['I 初めの音', T_A, T_18], ['I 黒い鍵盤とトラック 18', T_18, a2(A_WH)], ['I 白い鍵盤', a2(A_WH), a2(A_BK2)], ['I 黒い鍵盤へ戻る', a2(A_BK2), E_A],
       ['II 白い鍵盤', T_B, b2(B_BK)], ['II 黒い鍵盤 (入り)', b2(B_BK), T_209], ['II 黒い鍵盤と tablet209', T_209, b2(B_WH)], ['II 白い鍵盤 (2 回目)', b2(B_WH), b2(B_BB)], ['II 終わりの B♭', b2(B_BB), E_B], ['終わりの言葉 (tablet209)', T_X, END_T]]
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '1.0233'), 'fps': 15,   # 10 分の曲なので、画面は 1 秒に 15 こま。fixed_peak は、仕上げの大きさ (全体の平均が −22.5 dB になる値。量って決めた)
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXL · Mattutino',
        'subtitle': '朝 5 時台の鍵盤 2 本に、トラック 18 と tablet209 を重ねたミックス。♩=60',
        'footer': ['鍵盤の 2 本 (12/29 05:23 と 05:27) は、速さも高さも、そのまま。黒い鍵盤の所の下に、トラック 18 と tablet209 の真ん中を、4 半音下げて置いた。初めと終わりは、tablet209 の声。',
                   'トラック 3 は商品の音源なので、音は使っていない。同じ役の、長く伸びる 2 つの音 (ドローン) は、tablet209 から作った。楽器は何も加えない。これは音楽で、薬ではない。'],
        'dose': {'end': END, 'sections': SEC,
                 'marks': {'pre': T_PRE, 'e_pre': E_PRE, 'dr': T_DR, 'a': T_A, 't18': T_18, 'e_18': E_18, 'a_wh': a2(A_WH), 'a_bk2': a2(A_BK2), 'e_a': E_A, 'b': T_B, 'b_da': b2(B_DA), 'b_bk': b2(B_BK), 't209': T_209, 'e_209': E_209, 'q0': b2(B_Q0), 'q1': b2(B_Q1),
                           'b_wh': b2(B_WH), 'b_bb': b2(B_BB), 'k_a_wh': a2(A_WHK), 'k_a_bk2': a2(A_BK2K), 'k_b_bk': b2(B_BKK), 'k_b_wh': b2(B_WHK), 'k_b_bb': b2(B_BBK), 'dr_b0': b2(B_0D), 'dr_bk': b2(B_BKD), 'dr_bb': b2(B_BBD), 'e_b': E_B, 'x': T_X, 'e_x': E_X, 'e_dr': E_DR, 'off_a': OFF_A, 'off_b': OFF_B, 'drone_starts': [T_DR] + [round(t, 2) for t in SD]}}}

if __name__ == '__main__':
    compose.main(OUT, seed=340, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)   # 終わりに 7 秒付く
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB + (' | 組 %s だけ' % ','.join(SOLO) if SOLO else ''))
    print('時刻: 声の初めの言葉 %.1f〜%.1f、1 本目 %.1f〜%.1f (黒 %.1f、白 %.1f、黒 %.1f)、2 本目 %.1f〜%.1f (黒 %.1f、白 %.1f、B♭ %.1f)、声の終わりの言葉 %.1f〜%.1f' % (T_PRE, E_PRE, T_A, E_A, T_18, a2(A_WH), a2(A_BK2), T_B, E_B, b2(B_BK), b2(B_WH), b2(B_BB), T_X, E_X))
    print('下の音: ' + ' / '.join('%s %.1f〜%.1f (%+d、元の %.1f〜%.1f 秒、つまみ %.4f)' % (g, a, b, SEM, o, o + (b - a) * R4, gg) for g, _, a, b, o, gg, *_ in BL))
    print('ドローン: ' + ' / '.join('%.1f〜%.1f (%+d, 元の %.1f〜%.1f 秒)' % (a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in PD) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD))
