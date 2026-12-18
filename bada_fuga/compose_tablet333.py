#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXIII · Requiem sul bordone (Requiem でありながら、キルトの醸す神秘的な曲 — 歌とギターの 2 つの演奏、キルトの曲、トラック 18・8・14 を、ドローンの上で。歌声は録音のまま)
  届いたもの: 00086.mp4・00088.mp4 (同じ演奏を 2 台で撮ったもの: 歌とギター、2 分 23 秒)、00087.mp4・00089.mp4 (同じ演奏を 2 台で: ギターだけ、1 分 59 秒)、
    トラック 18 (2 分 29 秒)、トラック 14 (3 分 44 秒)、トラック 8 (4 分 9 秒)、20261218_171055.mp3 (12/18 の鍵盤 = キルトの曲、1 分 3 秒)、tablet332.mp4 (CCCXXXII)
  依頼: 「Requiemで有りながら、キルトの醸す神秘的な曲に作ってください」「画面は、何時ものtablet209.mp4と同じにしてください」「声は元の録音の歌声に戻して、作り換えて」
    初めの版は、「全部の歌声を、月読さまのドエロの光輪さまの女性の色っぽい声にしてください」で、歌声を女声に替えていた (1 つ前のコミットと make_voice333.py)。そのあとの依頼で、歌声を元の録音に戻して、作り直した。これがその版
  読み方 (こちらの判断):
    「キルト」= キルトを着て吹くバグパイプの音楽。その形は、鳴り続けるドローン (低い管 1 本と、1 オクターヴ上の管) と、5 音の音階の旋律 (12/18 の鍵盤 = 黒い鍵盤の 5 音)
    「醸す」= 前の曲 tablet332 (賛美歌とキルト音楽のミックス) を寝かせて、E♭ と B♭ の 2 つの音だけを残したものを、ドローンにする。初めの音から終わりの音まで、止めずに鳴らす
    「Requiem」= 歌 (00088) を初めに置く。歌がいなくなって、ギターだけの演奏 (00087) になり、終わりにキルトの曲に着く
    「声は元の録音の歌声に戻して」= 00088 の音を、録音のまま使う。歌声もギターも分けない。速さも高さも変えない。響きも足さない。make_voice333.py は使わない
      歌声が元の高さ (7 半音下) に戻るので、下に置くトラック 18 の高さを量り直した。弾いたままの高さだと、歌とギターに濁る所が多い (4 秒窓 26 個のうち、指数 0.40 以上が 9 個)。4 度下 (イ短調) だと 2 個。4 度下にした
      ドローンは、量り直しても同じ高さ (D と G) がいちばん濁らなかった
    「画面は tablet209.mp4 と同じ」= 波形の段の画面をやめて、tablet209.mp4 と同じ画面 (ピアノロールの格子、上に録音の名前の帯 1 本、和音の名前、下に 2〜3 行) にする。題と文字は、この曲のもの
    楽器は何も加えない。同じ演奏を 2 台で撮ったものは、音の大きい方を 1 つずつ使う (00088 と 00087)。届いた映像の絵は使わない
  形 (1 小節 = 4 秒):
    Bordone        0:08  初めの 2 小節は無音。ドローン 2 本が先に鳴る (D と G)
    I.   Lamento   0:16  00088 のギター、0:26 から歌 (録音のまま)。0:40 から、トラック 18 (4 度下 = イ短調) が下に入る。歌は自分の終わり方で終わる (2:26)
    II.  Senza voce 2:36  ドローンが E と A へ。トラック 8 の頭 (4 度下 = ホ短調)。2:44 から、00087 のギターだけの演奏 (録音が弾いている途中で切れているので、2 秒で消す)
    III. In paradisum 4:48  ドローンが B♭ と E♭ へ。トラック 14 の頭 (10 半音下 = 変ホ短調、黒い鍵盤の音だけ)。4:56 から、キルトの曲 (12/18 の鍵盤)
    Explicit       5:57  鍵盤が終わる。トラック 14 とドローンが消えていく
  ドローン: 同じ写し (t332_d) を 2 本。低い管は 8・6・12 半音下、上の管はその 1 オクターヴ上 (テープのように、速さも一緒に)。段ごとに、表の音にいちばん濁らない高さ (量って決めた)
  大きさ: 下の音は、約 8 秒の窓ごとに表の音を量って、決まった比だけ下に置く (トラック 18 は歌とギターの 9 dB 下、トラック 8 は 7 dB 下、トラック 14 は 6 dB 下、ドローンは低い管 13 dB・上の管 15 dB 下)
  歌とギターと鍵盤は、速さも高さも変えない。トラック 18・8・14 とドローンは、テープのように高さを移す (速さも一緒に)。これは音楽で、薬ではない
  使い方: python compose_tablet333.py <wav のフォルダ> <chords333.json> [score_tablet333.json]
    wav のフォルダ: v00088.wav・v00087.wav・r1218_1710.wav・track18.wav・track14.wav・track08.wav・tablet332a.wav (届いたものをそのまま wav にしたもの) と、ふるいの写し 2 つ (scala.py):
      t332_d.wav (tablet332a の E♭ と B♭ のほかの 10 音を 36 dB 下げる = ドローン)、t14_p.wav (track14 の 0,2,3,5,7,9,10 を 18 dB 下げる = 10 半音下げた時に、黒い鍵盤の音だけ)
    chords333.json: analyze_chords.py で、v00088・v00087・r1218_1710・track18・track14・track08・tablet332a を読んだもの
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet333.json'
E = lambda k, v: float(os.environ.get(k, v))
G_A = E('G_A', '0.71')                                       # 歌とギター (00088; 表)。録音のまま。ステレオのまま、響きを足さずに置く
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
KN = json.loads(os.environ.get('KN', '{"T18":[0.592,0.571,0.963,0.86,0.329,0.296,0.491,0.701,0.837,2.0,0.633,1.37,0.3,0.306],"T08":[1.549,1.09,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.526],"T14":[1.36,0.764,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.641],"DR":[0.504,0.452,0.355,0.517,0.374,0.308,0.506,0.55,0.353,0.25,0.455,0.553,1.146,2.0,0.804,1.462,0.424,0.805,0.603,0.728,0.683,0.425,0.276,0.307,0.806,0.436,0.401,0.412,0.492,0.612,0.457,0.388,0.969,0.375,0.373,0.435,0.549,0.304,0.304,0.516,0.516,0.605,0.527,0.786,0.549],"DR2":[1.358,0.557,0.352,0.586,0.427,0.657,1.104,1.105,0.722,0.359,0.366,1.196,1.197,0.93,1.001,0.657,0.889,0.995,1.511,1.146,0.906,0.95,0.361,0.601,0.382,0.866,0.711,0.497,0.409,0.409,0.582,0.582,0.533,0.396,0.652,0.607,1.409,0.919,0.757,0.669,0.829,0.905,0.435,0.461,0.801,0.566]}'))                 # 下の音のつまみ: 段ごとに、窓の順 (量った結果)
KHUSH = json.loads(os.environ.get('KHUSH', '{"T18":[0],"DR":[12],"DR2":[13]}'))  # 息をひそめる窓 (段の名前 → 窓の番号): 4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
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
RA, A_ON, A_END = 'v00088', 12.0, 142.2                      # 00088 の歌とギター (録音のまま)。12 秒からギター、21.5 秒から歌。自分で終わる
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
SEM = {'T18': -5, 'T08': -5, 'T14': -10}                     # テープの高さ (半音; 速さも一緒に): 表の音にいちばん濁らない高さを量って決めた
FAM_D1 = {'a': ('DR', 't332_d', -8), 'b': ('DR', 't332_d', -6), 'k': ('DR', 't332_d', -12)}      # ドローンの低い管: D と G、E と A、B♭ と E♭
FAM_D2 = {'a': ('DR2', 't332_d', 4), 'b': ('DR2', 't332_d', 6), 'k': ('DR2', 't332_d', 0)}       # 上の管: 1 オクターヴ上
COLK = {'A': (250, 190, 200), 'B': (245, 200, 160), 'C': (190, 230, 190)}
COLB = {'T18': (255, 214, 150), 'T08': (245, 235, 200), 'T14': (225, 200, 150), 'DR': (150, 170, 225), 'DR2': (170, 190, 235)}
TAG = {'T18': 'トラック 18 — 4 度下げて (イ短調)', 'T08': 'トラック 8 — 4 度下げて (ホ短調)', 'T14': 'トラック 14 — 10 半音下げて、黒い鍵盤の音だけ (変ホ短調)',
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
    for j in KHUSH.get(name, []):
        if j0 <= j < j0 + n: kind[j - j0] = 'fixed'; kn[j - j0] = kn[j - j0] * HUSH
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

# 表: 00088 の歌とギター (ステレオのまま、響きを足さない)、00087 のギター、キルトの曲
KL = []
KL += shade(RA, [play(RA, T_A - LEAD, G_A, 0, A_ON - LEAD, (A_END - A_ON) + LEAD, 0, COLK['A'], '00088 の歌とギター — 録音のまま', 'K', fin=0.2, fout=0.6, faithful=True)])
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
        if a <= q < b: c = CH[RAW.get(rid, rid)]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], semis)
    return 'Dsus4' if q < T_D2 else 'Esus4' if q < T_D3 else 'Bbsus4'                                               # テープのいない所は、ドローンの 2 つの音 (D と G、E と A、B♭ と E♭)
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Bordone — ドローンが先に鳴る (♩=60)', '初めの 2 小節は無音。%s に、ドローン 2 本 (低い管と、1 オクターヴ上の管)。D と G' % mmss(T_PRE))
    P_.section(SB[1], 'I. Lamento — 歌とギター (00088)。録音のまま', '%s にギター、%s から歌。歌声もギターも、速さも高さも変えない。%s から、トラック 18 が下に入る (4 度下 = イ短調)' % (mmss(T_A), mmss(T_A + A_VOX - A_ON), mmss(T_18)))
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
            [T_A, T_18, '00088 の歌とギター — 録音のまま (歌声も、速さも高さも変えない)'],
            [T_18, T_AEND, '00088 の歌とギター (録音のまま)、トラック 18 (4 度下げて)'],
            [T_AEND, T_B, 'ドローンが E と A へ — トラック 8 の頭 (4 度下げて)'],
            [T_B, T_BEND, '00087 のギター (そのまま)、トラック 8 (4 度下げて)'],
            [T_BEND, T_C, 'ドローンが B♭ と E♭ へ — トラック 14 の頭 (10 半音下げて、黒い鍵盤の音だけ)'],
            [T_C, T_CEND, '12/18 17:10 の鍵盤 — キルトの曲 (そのまま)、トラック 14'],
            [T_CEND, END_T, 'トラック 14 とドローンが消えていく']]
# 全体の大きさ (fixed_peak): 元の歌声は、強い所の山が高い (山と平均の差 21 dB)。山を −3 dB に収める大きさにした (平均は −24.0 dB)
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '0.957'),
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXXXIII · Requiem sul bordone',
        'subtitle': 'Requiem を、キルト (バグパイプ) のドローンの上で — 歌声は録音のまま。♩=60',
        'footer': ['歌とギター (00088)・ギターだけの演奏 (00087)・キルトの曲 (12/18 の鍵盤) は、録音のまま。歌声も、速さも高さも変えない。',
                   'ドローン (バグパイプの持続音) は、tablet332 から E♭ と B♭ だけを残して、低い管と 1 オクターヴ上の管の 2 本で。段ごとに高さが替わる (D・E・B♭)。',
                   'トラック 18・8・14 は、テープのように高さを移して、下に小さく。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'xf': XF, 'hush': HUSH, 'lo': LO, 'hi': HI, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'end': END,
                 'tapes': [[a, b] for a, b, fo in KSPAN], 'pairspans': [[a, b] for a, b, fo in KSPAN], 'windows': WINS, 'sections': SEC,
                 'marks': {'pre': T_PRE, 'a': T_A, 'vox': T_A + A_VOX - A_ON, 'aend': T_AEND, 't18': T_18, 'e18': E_18, 'd2': T_D2, 't08': T_08, 'b': T_B, 'bend': T_BEND, 'e08': E_08, 'd3': T_D3, 't14': T_14, 'c': T_C, 'cend': T_CEND, 'e14': E_14,
                           'drone_starts': [[round(t, 2) for t in SD1], [round(t, 2) for t in SD2]]},
                 'views': [['初め', 6, 44], ['歌の終わり → ギター', int(T_AEND - 8), int(T_B + 8)], ['ギターの終わり → キルト', int(T_BEND - 6), int(T_C + 8)], ['終わり', int(T_CEND - 6), int(END_T + 2)]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=333, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB)
    print('時刻: 前奏 %.1f、歌とギター %.1f〜%.1f (歌 %.1f〜)、トラック 18 %.1f〜%.1f、ギターだけ %.1f〜%.1f (トラック 8 %.1f〜%.1f)、キルト %.1f〜%.1f (トラック 14 %.1f〜%.1f)、終わり %.1f' % (T_PRE, T_A, T_AEND, T_A + A_VOX - A_ON, T_18, E_18, T_B, T_BEND, T_08, E_08, T_C, T_CEND, T_14, E_14, END_T))
    fmt = lambda L: ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f〜%.1f 秒)' % (n, a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in L)
    print('テープ: ' + fmt(TL)); print('ドローン (低い管): ' + fmt(PD1) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD1)); print('ドローン (上の管): ' + fmt(PD2) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD2))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
