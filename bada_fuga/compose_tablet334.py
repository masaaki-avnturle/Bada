#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXIV · Voce limpida sul bordone (歌声の全部の音を、A4 の 1 つの高さに。G3 の版も — 歌とギターの 2 つの演奏、キルトの曲、トラック 18・8・14 を、ドローンの上で)
  依頼: 「tablet333の歌声をダミ声ではなく、きれいに透き通っている声の女性の声にしてください」「tablet209と同じ画面でお願いします」
        「歌声を4Aで合わせて、全部4Aで、tablet334をお願いします」「3Gでも、お願いします」「画面をtablet209と同じにしてください」
    初めの版は、初めの 2 つの依頼で、歌声を 1 オクターヴ上の澄んだ女声に作り替えたもの (節は歌ったまま。1 つ前のコミット)。そのあとの 3 つの依頼で、作り直した。これがその版
  読み方 (こちらの判断):
    「4A」「3G」= 音の高さ。A4 (ラ = 440 Hz) と、G3 (ソ = 196 Hz)
    「歌声を 4A で合わせて、全部 4A で」= 歌声の全部の音を、A4 の 1 つの高さにそろえる。節の上がり下がりは無くなって、1 つの音で唱える形になる (make_voice334.py)
      歌う所・言葉・強さ・声の響きは、歌ったまま。声は、初めの版と同じ澄んだ女声 (1 人。息の音・重ねた声・圧縮・長い響きは足さない)。元の歌声は、曲の中に残していない
    「3G でも」= 同じものを、G3 でも作る。2 つの版 (NOTA=A4 と NOTA=G3)
    下の音は、歌の段 (I) だけ、新しい歌声で量り直した:
      A4 の版: トラック 18 は 4 度下 (イ短調。歌の A が主音)。ドローンは D と A (20 通りの高さのうち、いちばん濁らない)
      G3 の版: トラック 18 は 5 度下 (ト短調。歌の G が主音)。ドローンは D と G (いちばん濁らない)
      歌の高さが 1 つに決まるので、歌の段のトラック 18 とドローンは、A4 = 440 Hz の調律に合わせた (accorda.py で量ったずれの分だけ移す: トラック 18 は 10.5 セント下げ、ドローンは 1.8 セント上げ)
    歌のいない段 (II・III) は、初めの版のまま
    ギターは、歌声を取り出した残りの音 (extract_voice.py)。速さも高さも変えない
    「tablet209 と同じ画面」= tablet209.mp4 と同じ作りの画面 (題、段落の名前、音の高さの線、上に録音の名前の青い帯 1 本、今の和音の名前、小節と時間、下に説明 2 行)。文字は、この曲のもの
      tablet209 の絵を描き出して、初めの版の絵と並べて比べた。違っていたのは、下の説明の行数だけ (tablet209 は 2 行、初めの版は 3 行)。この版で 2 行にそろえた
    楽器は何も加えない。届いた映像の絵は使わない
  形 (1 小節 = 4 秒。2 つの版で同じ):
    Bordone        0:08  初めの 2 小節は無音。ドローン 2 本が先に鳴る (A4 の版は D と A、G3 の版は D と G)
    I.   Lamento   0:16  00088 のギター、0:26 から歌 (澄んだ女声、全部 A4 か G3 の 1 音)。0:40 から、トラック 18 が下に入る。歌は自分の終わり方で終わる (2:26)
    II.  Senza voce 2:36  ドローンが E と A へ。トラック 8 の頭 (4 度下 = ホ短調)。2:44 から、00087 のギターだけの演奏 (録音が弾いている途中で切れているので、2 秒で消す)
    III. In paradisum 4:48  ドローンが B♭ と E♭ へ。トラック 14 の頭 (10 半音下 = 変ホ短調、黒い鍵盤の音だけ)。4:56 から、キルトの曲 (12/18 の鍵盤)
    Explicit       5:57  鍵盤が終わる。トラック 14 とドローンが消えていく
  ドローン: tablet332 から E♭ と B♭ の 2 つの音だけを残した写し (t332_d) を 2 本。低い管と、その 1 オクターヴ上の管 (テープのように、速さも一緒に)
  大きさ: 下の音は、約 8 秒の窓ごとに表の音を量って、決まった比だけ下に置く (トラック 18 は歌とギターの 9 dB 下、トラック 8 は 7 dB 下、トラック 14 は 6 dB 下、ドローンは低い管 13 dB・上の管 15 dB 下)
  00087 のギターと鍵盤は、録音のまま (速さも高さも変えない)。トラック 18・8・14 とドローンは、テープのように高さを移す (速さも一緒に)。これは音楽で、薬ではない
  使い方: NOTA=A4 python compose_tablet334.py <wav のフォルダ> <chords334.json> [score_tablet334.json]      (NOTA=G3 で、G3 の版。何も書かなければ A4)
    wav のフォルダ: v00088_a4.wav か v00088_g3.wav (make_voice334.py で作った、1 つの高さの澄んだ女声 + ギター)・v00087.wav・r1218_1710.wav・track18.wav・track14.wav・track08.wav・tablet332a.wav (届いたものをそのまま wav にしたもの) と、ふるいの写し 2 つ (scala.py):
      t332_d.wav (tablet332a の E♭ と B♭ のほかの 10 音を 36 dB 下げる = ドローン)、t14_p.wav (track14 の 0,2,3,5,7,9,10 を 18 dB 下げる = 10 半音下げた時に、黒い鍵盤の音だけ)
    chords334.json: analyze_chords.py で、v00088_a4 (か v00088_g3)・v00087・r1218_1710・track18・track14・track08・tablet332a を読んだもの
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet334.json'
E = lambda k, v: float(os.environ.get(k, v))
NOTA = os.environ.get('NOTA', 'A4')                          # 版: 歌声の全部の音をそろえた高さ (A4 か G3)
KN_A4 = '{"T18":[0.723,0.592,0.86,0.737,0.463,0.319,0.604,0.787,0.773,2.0,0.425,1.34,0.25,0.25],"T08":[1.549,1.09,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.526],"T14":[1.36,0.764,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.642],"DR":[0.779,0.382,0.479,0.513,0.975,0.897,0.462,0.562,0.596,0.308,1.105,0.981,0.562,0.8,0.323,0.853,0.559,1.517,0.941,1.106,0.5,0.603,0.401,0.491,0.921,0.578,0.287,0.348,0.486,0.376,0.393,0.4,0.888,0.848,0.673,0.402,0.501,0.564,0.448,0.33,0.321,0.485,0.559,0.369,0.632],"DR2":[1.287,0.685,0.382,0.437,0.95,0.47,0.759,1.047,1.108,0.46,1.14,0.829,0.903,0.902,0.81,0.81,1.679,0.459,0.791,0.757,0.411,1.178,0.789,0.619,0.576,1.284,0.45,0.648,0.399,0.57,0.584,0.491,0.407,0.408,1.094,1.094,0.503,0.502,0.637,0.347,0.505,0.741,1.083,0.926,0.762,0.979]}'
KN_G3 = '{"T18":[0.664,0.56,0.932,0.818,0.467,0.25,0.597,0.697,0.643,0.922,0.906,1.474,0.552,0.535],"T08":[1.549,1.09,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.526],"T14":[1.36,0.764,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.642],"DR":[0.511,0.454,0.308,0.486,0.404,0.305,0.538,0.466,0.38,0.25,0.514,0.555,1.218,2.0,0.711,1.436,0.25,0.768,0.601,0.726,0.687,0.413,0.277,0.296,0.802,0.419,0.396,0.417,0.486,0.616,0.456,0.392,0.978,0.368,0.378,0.466,0.506,0.255,0.513,0.513,0.608,0.53,0.801,0.538],"DR2":[1.322,0.525,0.337,0.597,0.466,0.633,1.102,1.05,0.718,0.398,0.391,1.255,1.253,0.945,1.06,0.595,0.944,0.917,1.516,1.163,0.934,0.94,0.357,0.592,0.379,0.863,0.705,0.495,0.409,0.409,0.584,0.584,0.527,0.397,0.644,0.615,1.372,0.942,0.768,0.658,0.844,0.913,0.428,0.467,0.81,0.564]}'
KHUSH_A4, KHUSH_G3 = '{}', '{}'
# 版ごとの決まり: 歌声のファイル、トラック 18 の高さ (半音) と呼び名、ドローンの低い管と上の管の高さ (半音) と鳴る音、テープのいない所の和音の名前、つまみ、息をひそめる窓、全体の大きさ
V = {'A4': dict(hz=440, ra='v00088_a4', t18=-5, k18='4 度下げて (イ短調)', s18='4 度下', d1=-13, d2=-1, dn='D と A', sus='Asus4', kn=KN_A4, khush=KHUSH_A4, fix='0.815'),
     'G3': dict(hz=196, ra='v00088_g3', t18=-7, k18='5 度下げて (ト短調)', s18='5 度下', d1=-8, d2=4, dn='D と G', sus='Dsus4', kn=KN_G3, khush=KHUSH_G3, fix='1.15')}[NOTA]
CENT = {'T18': -10.5, 'DR': 1.8}                             # 歌の段の下の音を、A4 = 440 Hz の調律に合わせる分 (セント; accorda.py で量ったずれの逆。トラック 18 は +10.5、ドローンの写しは −1.8 だった)
G_A = E('G_A', '0.71')                                       # 歌とギター (00088; 表)。歌声は 1 つの高さの澄んだ女声に作り替えたもの。ステレオのまま、ここでは響きを足さずに置く
G_B = E('G_B', '0.23')                                       # ギターだけの演奏 (00087; 表)
GKEY = E('GKEY', '0.25')                                    # キルトの曲 (12/18 の鍵盤; 表)
GK = json.loads(os.environ.get('GK', '{"T18":0.14,"T08":0.20,"T14":0.22,"DR":0.18,"DR2":0.11}'))      # 下の音のつまみの基準 (段ごと。これに、窓ごとの量 KN を掛ける)
R_18, R_08, R_14 = E('R_18', '9.0'), E('R_08', '7.0'), E('R_14', '6.0')      # 表との比 (dB): トラック 18 は歌とギターの 9 dB 下、トラック 8 はギターの 7 dB 下、トラック 14 は鍵盤の 6 dB 下
R_DB, R_DT = E('R_DB', '13.0'), E('R_DT', '15.0')           # ドローン: 低い管は表の 13 dB 下、上の管は 15 dB 下 (2 本で約 11 dB 下)
S_T, S_D = E('S_T', '6.0'), E('S_D', '13.0')                # 表のいない所 (初め・段の間・終わり): テープは表の平均の 6 dB 下、ドローンは 1 本ずつ 13 dB 下 (2 本で 10 dB 下)
FLOOR, F_D = E('FLOOR', '9.0'), E('F_D', '3.0')             # 表がとても小さい所でも、下は「表の平均 − 比 − これ」より下げない (ドローンは 3 dB まで: 初めの静かな歌の所で、沈みすぎない)
LO, HI = E('LO', '0.25'), E('HI', '2.0')                    # つまみの限り (−12〜+6 dB)
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒)
LEAD = 0.25                                                 # 録音は、音の始まりの 0.25 秒前から
HUSH = E('HUSH', '0.5')
KN = json.loads(os.environ.get('KN', V['kn']))                 # 下の音のつまみ: 段ごとに、窓の順 (量った結果。版ごと)
KHUSH = json.loads(os.environ.get('KHUSH', V['khush']))        # 息をひそめる窓 (段の名前 → 窓の番号。版ごと): 4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
# 表の録音 (録音の秒): 音の始まり、終わり
RA, A_ON, A_END = V['ra'], 12.0, 142.2                       # 00088 の歌とギター (歌声は 1 つの高さの澄んだ女声に作り替えたもの)。12 秒からギター、21.5 秒から歌。自分で終わる
A_VOX = 21.5
RB, B_ON, B_END = 'v00087', 5.5, 119.1                       # 00087 のギターだけの演奏。終わりは弾いている途中で切れている
RC, C_ON, C_END = 'r1218_1710', 2.5, 63.2                    # キルトの曲 (12/18 17:10 の鍵盤)。初めから終わりまで黒い鍵盤。終わりは弾いている途中で切れている
M_HEAD = 0.5                                                 # トラック 18・8・14 の頭 (どれも 0.5 秒から鳴る)
D_LO, D_HI, D_OFF = 26.0, 229.0, 100.0                       # ドローンに使う所 (tablet332 の秒): E♭ と B♭ が続けて鳴る 203 秒。終わったら頭に戻る。上の管は、100 秒先から
# 曲の秒
T_PRE = 8.0                                                  # 初めの音 (2 小節の無音の後): ドローン
T_A = 16.0                                                   # 00088 のギターの音の始まり
T_AEND = T_A + (A_END - A_ON)
T_18, E_18 = 40.0, 152.0                                     # トラック 18: 歌が大きくなる所から。歌の終わりの句と一緒に消える
T_D2, T_08, T_B = 155.0, 156.0, 164.0                        # ドローンが E と A へ、トラック 8 の頭、00087 のギターの音の始まり
T_BEND = T_B + (B_END - B_ON); E_08 = 286.0
T_D3, T_14, T_C = 287.0, 288.0, 296.0                        # ドローンが B♭ と E♭ へ、トラック 14 の頭、キルトの曲の音の始まり
T_CEND = T_C + (C_END - C_ON); E_14 = 368.0
END_T = float(E('END_T', '374.0'))                           # ドローンが消え終わる所
KSPAN = [(T_A, T_AEND, 0.6), (T_B, T_BEND, 2.0), (T_C, T_CEND, 1.5)]          # 表の区間 (曲の秒): (始まり, 終わり, 終わりを消す時間)
RAW = {'t332_d': 'tablet332a', 't14_p': 'track14'}           # ふるいの写し → 元の録音 (和音の読み取り用)
CF = json.loads(os.environ.get('CF', '{"t332_d":0.514,"t14_p":0.749}'))      # ふるいの写しの大きさ (元に対して; 量った値)
SEM = {'T18': V['t18'] + CENT['T18'] / 100.0, 'T08': -5, 'T14': -10}      # テープの高さ (半音; 速さも一緒に): 表の音にいちばん濁らない高さを量って決めた。トラック 18 は、調律の分も
FAM_D1 = {'a': ('DR', 't332_d', V['d1'] + CENT['DR'] / 100.0), 'b': ('DR', 't332_d', -6), 'k': ('DR', 't332_d', -12)}      # ドローンの低い管: 歌の段は版ごと (D と A か、D と G)、そのあと E と A、B♭ と E♭
FAM_D2 = {'a': ('DR2', 't332_d', V['d2'] + CENT['DR'] / 100.0), 'b': ('DR2', 't332_d', 6), 'k': ('DR2', 't332_d', 0)}       # 上の管: 1 オクターヴ上
COLK = {'A': (250, 190, 200), 'B': (245, 200, 160), 'C': (190, 230, 190)}
COLB = {'T18': (255, 214, 150), 'T08': (245, 235, 200), 'T14': (225, 200, 150), 'DR': (150, 170, 225), 'DR2': (170, 190, 235)}
TAG = {'T18': 'トラック 18 — ' + V['k18'], 'T08': 'トラック 8 — 4 度下げて (ホ短調)', 'T14': 'トラック 14 — 10 半音下げて、黒い鍵盤の音だけ (変ホ短調)',
       'DR': 'ドローンの低い管 — tablet332 から、E♭ と B♭ だけ', 'DR2': 'ドローンの上の管 — 1 オクターヴ上'}

def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None, faithful=faithful)
def shade(rid, out):
    """波形の包絡に、つまみの動きを掛けておく (段の画面に切り替えた時のため)"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(max(q['gain'] for q in out), 1e-9)]
    for q in out: q['env'] = envp
    return out
def regions(a, b):
    """下の a〜b 秒を、表がある所 ('pair')、無い所 ('solo'; 6 秒以上) に分ける。返すのは [始まり, 終わり, 種類, 表の区間]"""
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
def bed(name, rid, a, b, semis, off0, fi, fo, lane, j0, ratio, solo, floor):
    """下の 1 区間。窓ごとの段の並びと、[段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB, 下の限り dB]。j0 = この段の窓の通し番号の始まり"""
    r = RATE(semis); W = []
    for ra, rb, kind, ks in regions(a, b):
        for wa, wb in ([(ra, rb)] if kind == 'solo' else windows(ra, rb)): W.append([wa, wb, kind, ks])
    n = len(W); kn = list((KN.get(name) or [])[j0:j0 + n]); kn = kn if len(kn) == n else [1.0] * n; kind = [w[2] for w in W]; rat = [solo if w[2] == 'solo' else ratio for w in W]
    hs = [j - j0 for j in KHUSH.get(name, []) if j0 <= j < j0 + n]
    for j in hs: kind[j] = 'fixed'
    span = []
    for j, (wa, wb, _, ks) in enumerate(W):                                                                          # 量る所: 入りと消えの間で、表が鳴っている所だけ。量れる長さが無い窓は 'lift' (隣の窓のつまみのまま)
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        if ks:
            fo_k = [sp[2] for sp in KSPAN if sp[0] <= ks[0] < sp[1] or abs(sp[0] - ks[0]) < 1e-6][0]; b0 = max(b0, ks[0] + 0.3); b1 = min(b1, ks[1] - max(fo_k, 0.3))
            if b1 - b0 < 1.5 and kind[j] == 'pair': kind[j] = 'lift'; b0, b1 = wa + min(XF / 2, (wb - wa) / 4), wb - min(XF / 2, (wb - wa) / 4)
        span.append((b0, max(b1, b0 + 0.5)))
    for j in range(1, n):
        if kind[j] == 'lift': kn[j] = kn[j - 1]                                                                       # 前の窓のつまみのまま
    if n > 1 and kind[0] == 'lift': kn[0] = kn[1]                                                                     # 区間の初めの窓は、次の窓のつまみで
    for j in hs: kn[j] = kn[j] * HUSH                                                                                 # 息をひそめる窓は、つまみを半分に (隣の「持ち上げ」の窓には、ひそめる前のつまみが写る)
    out = []; wins = []
    for j, (wa, wb, _, ks) in enumerate(W):
        s = wa if j == 0 else wa - XF / 2; e = wb if j == n - 1 else wb + XF / 2; f_in = fi if j == 0 else XF; f_out = fo if j == n - 1 else XF
        f_in = min(f_in, (e - s) / 3); f_out = min(f_out, (e - s) / 2)
        out.append(play(rid, s, GK[name] * CF.get(rid, 1.0) * kn[j], semis, off0 + (s - a) * r, (e - s) * r, lane, COLB[name], '', name, fin=f_in * r, fout=f_out * r))
        wins.append([name, round(wa, 3), round(wb, 3), round(span[j][0], 3), round(span[j][1], 3), kn[j], kind[j], rat[j], floor])
    return out, wins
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

# 表: 00088 の歌とギター (歌声は澄んだ女声。ステレオのまま、ここでは響きを足さない)、00087 のギター、キルトの曲
KL = []
KL += shade(RA, [play(RA, T_A - LEAD, G_A, 0, A_ON - LEAD, (A_END - A_ON) + LEAD, 0, COLK['A'], '00088 の歌とギター — 歌声は澄んだ女声、全部 %s の 1 音。ギターはそのまま' % NOTA, 'K', fin=0.2, fout=0.6, faithful=True)])
KL += shade(RB, [play(RB, T_B - LEAD, G_B, 0, B_ON - LEAD, (B_END - B_ON) + LEAD, 0, COLK['B'], '00087 のギター — そのまま', 'K', fin=0.3, fout=2.0)])
KL += shade(RC, [play(RC, T_C - LEAD, GKEY, 0, C_ON - LEAD, (C_END - C_ON) + LEAD, 0, COLK['C'], '12/18 17:10 の鍵盤 — キルトの曲 (そのまま)', 'K', fin=0.2, fout=1.5)])
# 下: テープ 3 本 (頭から) と、ドローン 2 本 (初めの音から終わりまで)
TL = [('T18', 'track18', T_18, E_18, SEM['T18'], M_HEAD, 4.0, 8.0, R_18), ('T08', 'track08', T_08, E_08, SEM['T08'], M_HEAD, 4.0, 6.0, R_08), ('T14', 't14_p', T_14, E_14, SEM['T14'], M_HEAD, 4.0, 9.0, R_14)]
CR = [[T_PRE, T_D2, 'a'], [T_D2, T_D3, 'b'], [T_D3, END_T, 'k']]
PD1, SD1 = lane(FAM_D1, CR, D_LO, 6.0, loop=(D_LO, D_HI), fi0=1.5)
PD2, SD2 = lane(FAM_D2, CR, D_LO + D_OFF, 6.0, loop=(D_LO, D_HI), fi0=1.5)
BL = []; WINS = []; cnt = {}
def put(name, rid, a, b, semis, off0, fi, fo, ln, ratio, solo, floor):
    cl, ws = bed(name, rid, a, b, semis, off0, fi, fo, ln, cnt.get(name, 0), ratio, solo, floor)
    if cnt.get(name, 0) == 0: cl[0]['tag'] = TAG[name]
    cnt[name] = cnt.get(name, 0) + len(ws); BL.extend(shade(RAW.get(rid, rid), cl)); WINS.extend(ws)
for name, rid, a, b, semis, off0, fi, fo, ratio in TL: put(name, rid, a, b, semis, off0, fi, fo, 1, ratio, S_T, FLOOR)
for PD, ratio in ((PD1, R_DB), (PD2, R_DT)):
    for name, rid, a, b, semis, off0, fi, fo, c in PD: put(name, rid, a, b, semis, off0, fi, fo, 2 if name == 'DR' else 3, ratio, S_D, F_D)
PLAYS = BL + KL
BNAMES = ['T18', 'T08', 'T14', 'DR', 'DR2']
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 2.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_A), bar(T_08), bar(T_14), bar(T_CEND)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    """画面の和音の名前: キルトの曲の所は鍵盤から、ほかはテープから読んだもの (移した高さで)。テープのいない所は、ドローンの 2 つの音"""
    if T_C <= q < T_CEND: c = CH[RC]; return tr(c['chords'][min(int((C_ON + q - T_C) / c['win']), len(c['chords']) - 1)], 0)
    for name, rid, a, b, semis, off0, *_ in TL:
        if a <= q < b: c = CH[RAW.get(rid, rid)]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], int(round(semis)))
    return V['sus'] if q < T_D2 else 'Esus4' if q < T_D3 else 'Bbsus4'                                               # テープのいない所は、ドローンの 2 つの音を含む和音の名前
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Bordone — ドローンが先に鳴る (♩=60)', '初めの 2 小節は無音。%s に、ドローン 2 本 (低い管と、1 オクターヴ上の管)。%s' % (mmss(T_PRE), V['dn']))
    P_.section(SB[1], 'I. Lamento — 歌とギター (00088)。歌声は、全部 %s の 1 音' % NOTA, '%s にギター、%s から歌。歌声は澄んだ女声で、全部の音が %s (%d Hz)。ギターはそのまま。%s から、トラック 18 が下に入る (%s)' % (mmss(T_A), mmss(T_A + A_VOX - A_ON), NOTA, V['hz'], mmss(T_18), V['s18']))
    P_.section(SB[2], 'II. Senza voce — ギターだけの演奏 (00087)', '%s に、ドローンが E と A へ。トラック 8 の頭 (4 度下 = ホ短調)。%s から、ギターだけの演奏 (そのまま)' % (mmss(T_08), mmss(T_B)))
    P_.section(SB[3], 'III. In paradisum — キルトの曲 (12/18 17:10)', '%s に、ドローンが B♭ と E♭ へ。トラック 14 の頭 (黒い鍵盤の音だけ)。%s から、キルトの曲 (黒い鍵盤の 5 音、そのまま)' % (mmss(T_14), mmss(T_C)))
    P_.section(SB[4], 'Explicit — ドローンが閉じる', '%s に鍵盤が終わる。トラック 14 とドローンが、ゆっくり消える (%s)' % (mmss(T_CEND), mmss(END_T)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[RAW.get(rid, rid)]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **({'faithful': True} if p['faithful'] else {}), **kw)

SEC = [['前奏 (ドローン)', T_PRE, T_A], ['I 歌とギター', T_A, T_AEND], ['間 1', T_AEND, T_B], ['II ギターだけ', T_B, T_BEND], ['間 2', T_BEND, T_C], ['III キルトの曲', T_C, T_CEND], ['後奏 (ドローン)', T_CEND, END]]
# 画面の録音の帯 (tablet209.mp4 と同じ 1 本の帯): 区間ごとに、鳴っている音の名前
REC_TAGS = [[T_PRE, T_A, 'ドローン — tablet332 から、E♭ と B♭ だけを残して (低い管と、1 オクターヴ上の管)'],
            [T_A, T_18, '00088 の歌とギター — 歌声は澄んだ女声、全部 %s (%d Hz) の 1 音。ギターはそのまま' % (NOTA, V['hz'])],
            [T_18, T_AEND, '00088 の歌 (澄んだ女声、全部 %s) とギター、トラック 18 (%s)' % (NOTA, V['s18'] + 'げて')],
            [T_AEND, T_B, 'ドローンが E と A へ — トラック 8 の頭 (4 度下げて)'],
            [T_B, T_BEND, '00087 のギター (そのまま)、トラック 8 (4 度下げて)'],
            [T_BEND, T_C, 'ドローンが B♭ と E♭ へ — トラック 14 の頭 (10 半音下げて、黒い鍵盤の音だけ)'],
            [T_C, T_CEND, '12/18 17:10 の鍵盤 — キルトの曲 (そのまま)、トラック 14'],
            [T_CEND, END_T, 'トラック 14 とドローンが消えていく']]
# 全体の大きさ (fixed_peak): 山を −3 dB より下に収める大きさ (量って決める)
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', V['fix']),
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXXXIV · Voce limpida sul bordone · %s' % NOTA,
        'subtitle': '歌声の全部の音を、%s (%d Hz) の 1 つの高さに — 澄んだ女声、ドローンの上で。♩=60' % (NOTA, V['hz']),
        'footer': ['歌 = 00088 の歌声を澄んだ女声に作り替えて、全部の音を %s (%d Hz) にそろえたもの (言葉と強さは歌ったまま)。ギターと鍵盤は、弾いた音のまま。' % (NOTA, V['hz']),
                   'トラック 18・8・14 とドローン (tablet332 から E♭ と B♭ だけ) は、テープのように高さを移して下に小さく。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'xf': XF, 'hush': HUSH, 'lo': LO, 'hi': HI, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'end': END,
                 'tapes': [[a, b] for a, b, fo in KSPAN], 'pairspans': [[a, b] for a, b, fo in KSPAN], 'windows': WINS, 'sections': SEC,
                 'marks': {'pre': T_PRE, 'a': T_A, 'vox': T_A + A_VOX - A_ON, 'aend': T_AEND, 't18': T_18, 'e18': E_18, 'd2': T_D2, 't08': T_08, 'b': T_B, 'bend': T_BEND, 'e08': E_08, 'd3': T_D3, 't14': T_14, 'c': T_C, 'cend': T_CEND, 'e14': E_14,
                           'drone_starts': [[round(t, 2) for t in SD1], [round(t, 2) for t in SD2]]},
                 'views': [['初め', 6, 44], ['歌の終わり → ギター', int(T_AEND - 8), int(T_B + 8)], ['ギターの終わり → キルト', int(T_BEND - 6), int(T_C + 8)], ['終わり', int(T_CEND - 6), int(END_T + 2)]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=334, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB)
    print('時刻: 前奏 %.1f、歌とギター %.1f〜%.1f (歌 %.1f〜)、トラック 18 %.1f〜%.1f、ギターだけ %.1f〜%.1f (トラック 8 %.1f〜%.1f)、キルト %.1f〜%.1f (トラック 14 %.1f〜%.1f)、終わり %.1f' % (T_PRE, T_A, T_AEND, T_A + A_VOX - A_ON, T_18, E_18, T_B, T_BEND, T_08, E_08, T_C, T_CEND, T_14, E_14, END_T))
    fmt = lambda L: ' / '.join('%s %.1f〜%.1f (%+g, 元の %.1f〜%.1f 秒)' % (n, a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in L)
    print('テープ: ' + fmt(TL)); print('ドローン (低い管): ' + fmt(PD1) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD1)); print('ドローン (上の管): ' + fmt(PD2) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD2))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
