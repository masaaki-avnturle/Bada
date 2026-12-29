#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXLI · Sei studi (ギターの 6 つの録音を、現代音楽の 6 つの手法で、1 つずつ組む。下に、トラック 8・18・14 と tablet340 を、遅いテープにして敷く)
  届いたもの: ギターの録音 6 本 (20261229_214141・214305・214550・214824・214952・215126.mp3。12/29 の 21:41〜21:51 に録ったもの。61〜112 秒)、
             tablet340_mattutino.mp4 (CCCXL)、18______18.mp3 (トラック 18)、08______8.mp3 (トラック 8)、14______14.mp3 (トラック 14)
  依頼: 「ギターの曲を現代音楽風にアレンジして、全曲を現代音楽にして、曲を作ってください。」 「tablet209と同じ画面にしてください。」
  読み方 (どれも、こちらの判断。聞き返さずに進めた):
    「現代音楽風」= 戦後の現代音楽の、静かな側の手法で組む。新しい音は作らない。録音そのものを、切る、重ねる、遅くする、逆に回す、順番を替える。わざと濁らせることは、しない
    「ギターの曲をアレンジ」= 6 本の録音を、1 本ずつ、別々の手法の習作にする (Sei studi = 6 つの習作)
      I   拡大のカノン: 同じ曲を、そのままの速さ、半分の速さ (1 オクターヴ下)、4 分の 1 の速さ (2 オクターヴ下) で、同時に鳴らす
      II  同じ高さのカノン: 同じ曲を、5 秒ずつ遅らせて 3 本 (輪唱)
      III 逆行のカノン: 前からの音と、逆回しの音を、同時に
      IV  点描: 音を 1 つずつ切り離して、間を空けて置く。高さ (そのまま・1 オクターヴ下・2 オクターヴ下) と、左右の場所を、音ごとに替える
      V   収束: 上は録音をそのまま。下に、終わりの 14.5 秒を、4 分の 1 と半分の速さで。3 つが、同じ時に終わる
      VI  くじの順番 (モビール): 録音を 14 個の断片に切って、初めの 13 個の順番を、くじ (種 341) で決める
      どの録音にどの手法を当てるかは、量って決めた (重ねた時の濁りの指数が小さい組)
    「全曲を現代音楽にして」= 届いた 10 個の全部を、同じ考えで 1 つの曲にする。ギターでない 4 つ (トラック 8・18・14 と tablet340) は、テープのように遅くして (速さ 0.36〜0.61 倍。高さも一緒に下がる)、
      ギターの下に小さく敷く (ミュジック・コンクレートのテープの使い方)。II の下にトラック 8、III の下にトラック 18 (逆回し)、IV の下と V の初めに tablet340、VI の下にトラック 14
      高さと、元の録音の位置は、量って決めた (音にしたギターの段と比べて、濁りの指数の 4 秒窓の最大が小さい所)。tablet340 の声の所 (8〜26.5 秒と 568〜589 秒) は、使わない
    ギターの録音は、とても小さく (−32〜−43 dB)、電話の雑音消しが掛かっていて、低い所 (200 Hz より下) がほとんど無く、1.3〜1.6 kHz に山がある。いつもの大きさに上げると、雑音と高い音がきつくなる。それで:
      185 Hz より下 (録音に、弦の音がほとんど入っていない帯。動かない細い線だけがある) を取り除き、音の山のまわりの「もや」を 16 dB 下げた (svela341.py togli)
      400 Hz から上を、1 オクターヴごとに 12 dB まで傾けて下げ、約 1.6 kHz より上を落とした (svela341.py nastro の tilt と lp)。音は、柔らかく、こもった色になる
      遅い写しは、テープのように、速さと高さが一緒に下がる (半分の速さ = 1 オクターヴ下)。時間を伸ばす処理 (高さを保つ処理) は、使わない
    ギターの調律は、A = 440 Hz より 25〜50 セント高い。それで、テープの高さは、半音の数に 0.35 半音を足して合わせた。画面の和音の名前も、0.35 半音高い格子で読んだもの (ホ短調・ト長調の和音が多い)
    響きは、いつもより短くした (長さ 3.6 秒、時定数 0.6 秒。60 dB 下がるまで約 4.1 秒)。いつもの長い響き (長さ 8 秒、時定数 2.0 秒) では、ギターの高い倍音 (254 Hz の整数倍。開放の B の弦の高さに合う。1.0〜1.8 kHz) が、十数秒も残ったため。
      ギターから響きに送る量も、半分にした (WET 0.5)
    使わなかった所: 1 本目の 0〜14 秒 (音のない所) と 51〜65 秒 (短いひと節がある)、2 本目の 72〜112 秒 (静かに弾く所)、3 本目の 0〜13 秒 (短いひと節がある)、4 本目の、切り取った 23 個の音の間、5 本目の 0〜4 秒、6 本目の初めの 1 秒
  楽器は何も加えない。これは音楽で、薬ではない
  形 (♩=60、1 小節 = 4 秒。111 小節と、消えの 7 秒で、7 分 31 秒):
    I.   Canone per augmentazione  0:08  1 本目 (21:41) の 14〜51 秒。そのまま 2 回 (左寄り)、半分の速さで 1 回 (右寄り)、4 分の 1 の速さで 22〜40.5 秒を 1 回 (中央)。3 つとも 0:08 に始まって、1:22 に終わる
    II.  Canone all'unisono        1:24  3 本目 (21:45) の 13〜91 秒を、1:24・1:29・1:34 から 3 本 (中央・左・右)。下に、トラック 8 (1:18 から)
    III. Canone cancrizzante       2:52  2 本目 (21:43) の 2〜72 秒を、前から (左) と、逆回しで (右)。下に、トラック 18 の逆回し
    IV.  Punti                     4:04  4 本目 (21:48) から切った 23 個の音。下に、tablet340 (3:58 から)
    V.   Convergenza               5:04  5 本目 (21:49) の 4〜76.5 秒をそのまま。5:18 から、終わりの 14.5 秒の 4 分の 1 の速さ。5:47 から、半分の速さ。6:16 に、3 つがそろって終わる
    VI.  Mobile                    6:20  6 本目 (21:51) の 14 個の断片。順番は 11 6 12 4 9 5 10 3 13 1 2 7 8 14。下に、トラック 14 (6:10 から)。7:19 に終わる
  使い方: python compose_tablet341.py <wav のフォルダ> <chords341.json> [score_tablet341.json]
    wav のフォルダ:
      g2141_a.wav・g2141_b.wav・g2141_c.wav、g2143_a.wav、g2145_a.wav、g2148_a.wav・_b.wav・_c.wav、g2149_a.wav・_b.wav・_c.wav、g2151_a.wav
        = 届いたギターの録音 (名前の数字は録った時刻) を wav にして、svela341.py togli に通してから、svela341.py nastro で作ったもの
          _a: semis=0 tilt=400 lp=1600 ord=3 (そのままの速さ)、_b: semis=-12 tilt=400 lp=1600 ord=3 (半分の速さ)、_c: semis=-24 tilt=400 lp=1100 (4 分の 1 の速さ)
      n08.wav  = トラック 8 を、svela341.py nastro semis=-16.65 lp=1500 hp=45 a0=160 a1=200 で
      n18.wav  = トラック 18 を、同じく semis=-9.65 lp=1500 hp=45 a0=88 a1=136 で
      n340.wav = tablet340 の音を、同じく semis=-17.65 lp=1500 hp=45 a0=46 a1=86 で
      n14.wav  = トラック 14 を、同じく semis=-8.65 lp=1500 hp=45 a0=2 a1=50 で
    chords341.json: analyze_chords.py で、6 つの _a.wav を --tuning 0.35 で読んだもの (画面の和音の名前)
    環境変数 SOLO341 (例 G1,N2): その組だけを鳴らす (量るための段。G1A・G1B・G1C、G2A・G2B・G2C、G3A・G3R、G4、G5A・G5B・G5C、G6 = ギターの声部。N2・N3・N4・N6 = テープ。名前の頭が合う組を選ぶ)
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet341.json'
E = lambda k, v: float(os.environ.get(k, v))
SOLO = [s for s in os.environ.get('SOLO341', '').split(',') if s]
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP)) if os.path.exists(CHP) else {}
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
mmss = lambda t: '%d:%02d' % (int(t + 1e-6) // 60, int(t + 1e-6) % 60)
WET = E('WET', '0.5')                                       # 響きに送る量 (ギターの声部は、乾いた音を左右に置いて、同じ音を響きにだけ送る)
RATE = {'a': 1.0, 'b': 0.5, 'c': 0.25}                      # 写しの速さ: a = そのまま、b = 半分 (1 オクターブ下)、c = 4 分の 1 (2 オクターブ下)
PLAYS = []; LEAD = []
def gtr(g, reg, s0, s1, t, gain, pan, grp, fin=0.05, fout=0.4, rev=False, lead=False, wet=None):
    """ギターの声部 1 つ。g = 録音、reg = 写し (a・b・c)、s0〜s1 = 元の録音の秒、t = 曲の秒。返すのは、鳴り終わる曲の秒"""
    r = RATE[reg]; d = (s1 - s0) / r
    PLAYS.append(dict(rid='%s_%s' % (g, reg), t=t, d=d, off=s0 / r, gain=gain, pan=pan, grp=grp, fin=fin, fout=fout, rev=rev, kind='g', wet=WET if wet is None else wet))
    if lead: LEAD.append((t, t + d, '%s_a' % g, s0, r, rev, s1))
    return t + d
def nastro(rid, off, t0, t1, gain, grp, fin=4.0, fout=4.0, rev=False):
    """テープの段 1 つ (速さを変えた後の wav の秒で)"""
    PLAYS.append(dict(rid=rid, t=t0, d=t1 - t0, off=off, gain=gain, pan=None, grp=grp, fin=fin, fout=fout, rev=rev, kind='n', wet=0.0))

# ---- I. Canone per augmentazione: 1 本目 (21:41)。14.0〜51.0 秒 (37 秒)。そのまま 2 回、半分の速さで 1 回、4 分の 1 の速さで前半を 1 回。3 つとも同時に始まって、同時に終わる
T1 = 8.0; S1A, S1B = 14.0, 51.0; D1 = S1B - S1A
G1A, G1B, G1C = E('G1A', '1.0'), E('G1B', '0.7'), E('G1C', '0.55')
gtr('g2141', 'a', S1A, S1B, T1, G1A, -0.25, 'G1A', lead=True); gtr('g2141', 'a', S1A, S1B, T1 + D1, G1A, -0.25, 'G1A', lead=True)
gtr('g2141', 'b', S1A, S1B, T1, G1B, 0.35, 'G1B', fin=0.1, fout=1.0)
X1C = E('X1C', '8.0')                                       # 4 分の 1 の速さの声部が、元の録音のどこから始めるか (14.0 秒 + X1C)
E1 = gtr('g2141', 'c', S1A + X1C, S1A + X1C + D1 / 2, T1, G1C, 0.0, 'G1C', fin=0.2, fout=4.0)
# ---- II. Canone all'unisono: 3 本目 (21:45)。13.0〜91.0 秒 (78 秒)。同じ高さ、同じ速さで、5 秒ずつ遅れて 3 本
T2 = 84.0; S2A, S2B = 13.0, 91.0; DL2 = E('DL2', '5.0')
G2A, G2B, G2C = E('G2A', '1.12'), E('G2B', '0.71'), E('G2C', '0.45')
gtr('g2145', 'a', S2A, S2B, T2, G2A, 0.0, 'G2A', lead=True)
gtr('g2145', 'a', S2A, S2B, T2 + DL2, G2B, -0.55, 'G2B')
E2 = gtr('g2145', 'a', S2A, S2B, T2 + 2 * DL2, G2C, 0.55, 'G2C')
# ---- III. Canone cancrizzante: 2 本目 (21:43)。2.0〜72.0 秒 (70 秒)。前からと、逆回しを、同時に
T3 = 172.0; S3A, S3B = 2.0, 72.0
G3A, G3R = E('G3A', '0.94'), E('G3R', '0.66')
gtr('g2143', 'a', S3A, S3B, T3, G3A, -0.4, 'G3A', lead=True)
E3 = gtr('g2143', 'a', S3A, S3B, T3, G3R, 0.4, 'G3R', fin=1.0, fout=0.05, rev=True)
# ---- IV. Punti: 4 本目 (21:48)。鳴り始めで切った 23 個の音を、1 つずつ離して置く。高さ (そのまま・1 オクターブ下・2 オクターブ下) と、左右の場所を、音ごとに替える。順番は、録音のまま
T4 = 244.0
P4 = [(3.16, 4.78, 'a'), (5.43, 6.55, 'a'), (6.58, 7.50, 'b'), (11.06, 12.19, 'a'), (12.57, 13.20, 'c'), (15.87, 16.98, 'a'), (17.01, 18.09, 'b'), (18.62, 19.79, 'a'),
      (25.88, 27.21, 'a'), (28.73, 29.66, 'b'), (32.21, 33.34, 'a'), (34.30, 34.95, 'c'), (35.81, 37.02, 'a'), (39.68, 40.71, 'b'), (41.32, 42.29, 'a'), (42.66, 44.33, 'a'),
      (46.69, 49.80, 'a'), (50.14, 50.80, 'c'), (51.17, 52.19, 'a'), (55.90, 57.40, 'b'), (57.43, 58.93, 'a'), (58.96, 60.29, 'a'), (60.87, 62.20, 'a')]
G4 = {'a': E('G4A', '1.26'), 'b': E('G4B', '1.0'), 'c': E('G4C', '0.88')}
REST4 = [1.0, 1.6, 0.8, 1.3]; PAN4 = {'a': [-0.2, 0.2], 'b': [-0.5], 'c': [0.5]}
t = T4; PT4 = []; na = 0
for i, (s0, s1, reg) in enumerate(P4):
    pan = PAN4[reg][na % len(PAN4[reg])]; na += reg == 'a'
    e = gtr('g2148', reg, s0 - 0.04, s1, t, G4[reg], pan, 'G4', fin=0.03, fout=0.25 / RATE[reg], lead=True); PT4.append((t, e, reg, s0))
    t = (t + (e - t) * 0.6 if reg != 'a' else e) + REST4[i % 4]                       # 遅い写しの音は、6 割まで鳴った所で、次の音が入る
E4 = e
# ---- V. Convergenza: 5 本目 (21:49)。上は、録音を初めから終わりまで、そのまま。下に、終わりの 14.5 秒 (62.0〜76.5 秒) を、4 分の 1 の速さと、半分の速さで。3 つが、同じ時に終わる
T5 = float(4 * math.ceil((E4 + 0.5) / 4.0)); S5A, S5P, S5L, S5B = 4.0, 16.5, 62.0, 76.5
G5A, G5S, G5P, G5B, G5C = E('G5A', '0.71'), E('G5S', '1.4'), E('G5P', '2.2'), E('G5B', '0.47'), E('G5C', '0.38')
gtr('g2149', 'a', S5A, S5P + 0.25, T5, G5P, -0.2, 'G5A', fin=2.5, fout=0.5, lead=True)            # 初めの、とても静かな所 (4〜16.5 秒)。終わりの所より 10 dB 上げて置く。2.5 秒かけて入る
gtr('g2149', 'a', S5P - 0.25, S5L + 0.5, T5 + (S5P - 0.25 - S5A), G5S, -0.2, 'G5A', fin=0.5, fout=1.0, lead=True)   # 静かな所 (16.5〜62 秒)。終わりの所より 6 dB 上げて置く
E5 = gtr('g2149', 'a', S5L - 0.5, S5B, T5 + (S5L - 0.5 - S5A), G5A, -0.2, 'G5A', fin=1.0, fout=0.3, lead=True)   # 終わりの、強く弾く所 (62〜76.5 秒)
gtr('g2149', 'c', S5L, S5B, E5 - (S5B - S5L) * 4, G5C, 0.0, 'G5C', fin=2.0, fout=1.0)
gtr('g2149', 'b', S5L, S5B, E5 - (S5B - S5L) * 2, G5B, 0.3, 'G5B', fin=1.0, fout=0.6)
# ---- VI. Mobile: 6 本目 (21:51)。鳴り始めで 14 個に切る。初めの 13 個の順番を、くじで決める。終わりの 1 個は、終わりに置く
T6 = float(4 * math.ceil((E5 + 2.0) / 4.0))
C6 = [1.11, 5.80, 10.16, 14.33, 18.14, 22.52, 26.92, 30.64, 34.17, 37.59, 41.43, 45.79, 50.20, 54.69, 60.50]
import random
_rng = random.Random(341); ORD6 = list(range(13))
for i in range(12, 0, -1):                                   # くじ (種 341。フィッシャーとイェーツの混ぜ方を、random() だけで書く。Python の版が替わっても同じ順番になるように)
    j = int(_rng.random() * (i + 1)); ORD6[i], ORD6[j] = ORD6[j], ORD6[i]
ORD6.append(13)
G6A, G6L = E('G6A', '1.19'), E('G6L', '0.8'); t = T6; FR6 = []     # G6L = 終わりの断片のつまみ (録音の終わりは、強く弾いている。2 dB 下げて置く)
for k, i in enumerate(ORD6):
    s0, s1 = C6[i], C6[i + 1]; last = k == len(ORD6) - 1
    e = gtr('g2151', 'a', s0 - 0.04, s1 - (0.0 if last else 0.01), t, G6A * (G6L if last else 1.0), 0.0, 'G6', fin=0.03, fout=0.6 if last else 0.06, lead=True); FR6.append((t, e, i, s0, s1)); t = e - (0.0 if last else 0.03)   # 断片は、次の音の鳴り始めの直前で切る。次の断片の鳴り始めが、そこに来る
E6 = e
# ---- テープ (トラック 8、トラック 18、tablet340、トラック 14): どれも、テープのように遅くして (速さと高さが一緒に下がる)、ギターより低い所に、小さく敷く。高さと、元の位置は、量って決めた (音にしたギターの段と比べて、濁りの指数の 4 秒窓の最大がいちばん小さい所)
#      n08.wav = トラック 8 の 160〜200 秒を 0.382 倍の速さで (−16.65 半音)。n18.wav = トラック 18 の 88〜136 秒を 0.573 倍で (−9.65 半音)。n340.wav = tablet340 の 46〜86 秒を 0.361 倍で (−17.65 半音)。n14.wav = トラック 14 の 2〜50 秒を 0.607 倍で (−8.65 半音)
R08, R18, R340, R14 = 2 ** (-16.65 / 12), 2 ** (-9.65 / 12), 2 ** (-17.65 / 12), 2 ** (-8.65 / 12)
S08, S18, S340, S14 = E('S08', '162.53'), E('S18', '91.97'), E('S340', '50.56'), E('S14', '8.67')   # 元の録音の秒: トラック 8 は T2 に来る所、トラック 18 は III の終わりに来る所 (逆回し)、tablet340 は T4 に来る所、トラック 14 は T6 に来る所
GN2, GN3, GN4, GN6 = E('GN2', '0.3'), E('GN3', '0.3'), E('GN4', '0.27'), E('GN6', '0.24')
nastro('n08', (S08 - 160.0) / R08 - 6.0, T2 - 6.0, E2, GN2, 'N2', fin=4.0, fout=6.0)                      # II の下: トラック 8。ギターの 6 秒前から入って、I と II の間をつなぐ
nastro('n18', (S18 - 88.0) / R18, T3 - 2.0, T3 + 70.0, GN3, 'N3', fin=4.0, fout=5.0, rev=True)            # III の下: トラック 18 を逆回しで (元の 133.2 秒から 92.0 秒へ戻る)
E_N4 = T5 + 22.0
nastro('n340', (S340 - 46.0) / R340 - 6.0, T4 - 6.0, E_N4, GN4, 'N4', fin=4.0, fout=22.0)                 # IV の下: tablet340。V に入った所から 22 秒かけて消えていく (V の初めはギターが静かなので、テープを前に出さない)
T_N6, E_N6 = T6 - 10.0, E6 + 3.5
nastro('n14', (S14 - 2.0) / R14 - 10.0, T_N6, E_N6, GN6, 'N6', fin=4.0, fout=6.0)                         # VI の下: トラック 14 の初めの所。ギターの 10 秒前から入って、V と VI の間をつなぐ

if SOLO: PLAYS = [p for p in PLAYS if any(p['grp'].startswith(s_) for s_ in SOLO)]
END_T = float(E('END_T', str(E_N6)))
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T2), bar(T3), bar(T4), bar(T5), bar(T6)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]
def harm_at(q):
    """画面の和音の名前: その時に前で鳴っているギター (そのままの速さの声部。IV は、いま鳴っている点) から読んだもの"""
    before = [L_ for L_ in LEAD if L_[0] <= q]
    best = max(before, key=lambda L_: L_[0]) if before else min(LEAD, key=lambda L_: L_[0])      # 音の間は、前の音の和音を続ける。初めの無音の所は、初めの和音
    if best[2] not in CH: return 'G'
    t0, t1, rid, s0, r, rev, s1 = best; c = CH[rid]; u = min(max(q - t0, 0.0), t1 - t0) * r; s = (s1 - u) if rev else (s0 + u)
    return tr(c['chords'][min(int(s / c['win']), len(c['chords']) - 1)])
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Canone per augmentazione — 1 本目のギター (21:41)', '初めの 2 小節は無音。%s から、同じ曲を、そのまま・半分の速さ・4 分の 1 の速さで、同時に' % mmss(T1))
    P_.section(SB[1], 'II. Canone all\'unisono — 3 本目のギター (21:45)', '%s から、同じ高さ、同じ速さで、%g 秒ずつ遅れて 3 本。下に、トラック 8 の遅いテープ' % (mmss(T2), DL2))
    P_.section(SB[2], 'III. Canone cancrizzante — 2 本目のギター (21:43)', '%s から、前からの音と、逆回しの音を、同時に。下に、トラック 18 の遅いテープを、逆回しで' % mmss(T3))
    P_.section(SB[3], 'IV. Punti — 4 本目のギター (21:48)', '%s から、音を 1 つずつ離して置く。高さと、左右の場所を、音ごとに替える。下に、tablet340 の遅いテープ' % mmss(T4))
    P_.section(SB[4], 'V. Convergenza — 5 本目のギター (21:49)', '%s から、録音をそのまま。下に、終わりの所を、4 分の 1 と半分の速さで。%s に、3 つがそろって終わる' % (mmss(T5), mmss(E5)))
    P_.section(SB[5], 'VI. Mobile — 6 本目のギター (21:51)', '%s から、14 個に切った断片を、くじで決めた順番で。下に、トラック 14 の遅いテープ' % mmss(T6))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        src = os.path.join(WDIR, p['rid'] + '.wav'); common = dict(src=src, off=round(p['off'], 4), fin=p['fin'], fout=p['fout'], semis=0, rid=p['rid'] + '.wav', tag='', grp=p['grp'])
        if p['rev']: common['rev'] = True
        if p['kind'] == 'g':
            add('REC', p['t'], p['d'], 0, p['gain'], None, faithful=True, pan=p['pan'], **common)
            if p['wet'] > 0: add('REC', p['t'], p['d'], 0, p['gain'] * p['wet'], None, wet_only=True, **common)
        else:
            add('REC', p['t'], p['d'], 0, p['gain'], None, **common)

REC_TAGS = [[T1, T2, 'ギター 1 本目 (12/29 21:41) — そのまま ／ 半分の速さ ／ 4 分の 1 の速さ'],
            [T2, T3, 'ギター 3 本目 (21:45) の 3 本のカノン ＋ トラック 8 (遅いテープ)'],
            [T3, T4, 'ギター 2 本目 (21:43) の前からと逆回し ＋ トラック 18 (遅いテープ、逆回し)'],
            [T4, T5, 'ギター 4 本目 (21:48) の点描 ＋ tablet340 (遅いテープ)'],
            [T5, T6, 'ギター 5 本目 (21:49) そのままと、遅い写し'],
            [T6, END_T, 'ギター 6 本目 (21:51) のくじの順番 ＋ トラック 14 (遅いテープ)']]
SEC = [['I 拡大のカノン', T1, E1], ['II 同じ高さのカノン', T2, E2], ['III 逆行のカノン', T3, E3], ['IV 点描', T4, E4], ['V 収束', T5, E5], ['VI くじの順番', T6, E6]]
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [E('RVL', '3.6'), E('RVD', '0.6'), E('RVW', '0.4')], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '2.95'), 'fps': 15,
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXLI · Sei studi',
        'subtitle': 'ギターの 6 つの録音を、現代音楽の 6 つの手法で。♩=60、響き 約 %.0f 秒' % (E('RVD', '0.6') * 6.9),   # 響きの長さ = 時定数 × 6.9 (60 dB 下がるまで)
        'footer': ['ギターの 6 つの録音 (12/29 21:41〜21:51) を、カノン、逆回し、点描、くじの順番で組んだ。下に、トラック 8・18・14 と tablet340 を、遅いテープにして小さく敷いた。',
                   '録音の雑音と、約 1.6 kHz より上の音は、取り除いた。遅い写しは、テープのように、速さと高さが一緒に下がる。楽器は何も加えない。これは音楽で、薬ではない。'],
        'dose': {'end': END, 'sections': SEC, 'marks': {'t': [T1, T2, T3, T4, T5, T6], 'e': [E1, E2, E3, E4, E5, E6], 'ord6': ORD6, 'pt4': [[round(a, 3), round(b, 3), r, s] for a, b, r, s in PT4], 'fr6': [[round(a, 3), round(b, 3), i, s0, s1] for a, b, i, s0, s1 in FR6]}}}

if __name__ == '__main__':
    compose.main(OUT, seed=341, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)   # 終わりに 7 秒付く
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB + (' | 組 %s だけ' % ','.join(SOLO) if SOLO else ''))
    print('時刻: ' + ' / '.join('%s %.1f〜%.1f' % (n, a, b) for n, a, b in SEC))
    print('VI のくじ: ' + ' '.join(str(i + 1) for i in ORD6))
