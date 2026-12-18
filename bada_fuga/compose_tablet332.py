#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXII · Inno e danza sul bordone (賛美歌とキルト音楽のミックス — 12/15 と 12/18 の鍵盤の録音と tablet209 を、ドローンの上でミックスする)
  届いたもの: 20261215_172011.mp3 (鍵盤 5 分 38 秒)、20261218_171055.mp3 (鍵盤 1 分 3 秒)、tablet209_audio.mp3 (CCIX の音: 光輪様の声 + トラック 18 + トラック 8。11 分 51 秒)
  依頼: 「ミックスして、賛美歌とキルト音楽のミックス曲を作ってください」
  読み方 (こちらの判断):
    「キルト音楽」= キルトを着て吹くバグパイプの音楽 (スコットランドの音楽) と読んだ。その形は 2 つ: ドローン (主音と 5 度を鳴らし続ける) と、5 音の音階の旋律。
      黒い鍵盤は、ちょうどその 5 音の音階 (G♭・A♭・B♭・D♭・E♭)。届いた 2 つの鍵盤は、どちらも黒い鍵盤で弾いている所が多い
    「賛美歌」= ゆっくりの方の録音 (12/15。音の立ち上がりは 1 秒に 0.9 個)。速い方の録音 (12/18。1 秒に 1.8 個、初めから終わりまで黒い鍵盤) を「キルトの曲」とした
      2 つの鍵盤の中に、知っている賛美歌やスコットランドの旋律は読み取れなかった (両手で弾いていて、1 本の旋律として読めない)。曲の性格 (速さと音階) で分けた
    「ミックス」= 3 つを全部使う。賛美歌の黒い鍵盤の所に、キルトの曲をそのまま重ねる (5 音どうしなので半音でぶつからない)
    楽器は何も加えない。ドローンは tablet209 から作る: 声のいない真ん中 (トラック 8 とトラック 18) を、D と A だけ残して、半分の速さで回す (1 オクターヴ下)
  形:
    Bordone  0:08  ドローンが先に鳴る (バグパイプと同じ)。0:13 に、tablet209 の頭: 光輪様の声の初めの言葉と、トラック 18 の頭 (そのままの音)
    I.   Danza  0:24  キルトの曲 (12/18) を、ドローンの上でひとりで。黒い鍵盤なので、ドローンは 1 半音上がる (E♭ と B♭)。0:58 から、tablet209 の真ん中が静かに入る
    II.  Inno   1:28  賛美歌 (12/15)。同じ時に、tablet209 の真ん中のトラック 18 が頭から (1 半音上 = 変ホ短調)
    III. Inno e danza  2:48  賛美歌の 84 秒目から、キルトの曲がもう 1 度。2 つが重なる (量って、いちばん濁らない所)
    IV.  Inno   3:50  賛美歌の白い鍵盤の節。tablet209 の真ん中がもう 1 度、トラック 18 の頭から、4 度下で (イ短調 = 白い鍵盤)。ドローンは D と A
    V.   Inno   5:56  賛美歌が黒い鍵盤に戻る。tablet209 は 1 半音上に替わって、自分の終わり方で消える。6:48 から白い鍵盤 (録音が弾いている途中で切れているので、2 秒で消す)
    Explicit  7:00  鍵盤が終わる所で、tablet209 の声の終わり (そのままの音)。声が自分で消える所で、ドローンも閉じる
  tablet209 の使い方: 声のいる所は、高さも速さも変えない (初めと終わりにだけ使う)。声のいない真ん中 (3 分) だけを、鍵盤の色に合わせた高さで 2 回流す (テープのように、速さも一緒に)
    大きさは鍵盤の 6 dB 下 (約 8 秒の窓ごとに量る)。ドローンは、初めから終わりまで 1 つのつまみ (鍵盤との差の中央が 10 dB)
  鍵盤は、速さも高さも変えない。これは音楽で、薬ではない
  使い方: python compose_tablet332.py <wav のフォルダ> <chords332.json> [score_tablet332.json]
    wav のフォルダ: r1215_1720.wav・r1218_1710.wav・tablet209a.wav (届いた 3 つをそのまま wav にしたもの) と、ふるいの写し 2 つ (scala.py):
      t209_s.wav (1,3,6,8,11 を 18 dB 下げる = ニ短調の音階の音だけ)、t209_d.wav (D と A のほかの 10 音を 36 dB 下げる = ドローン)
    chords332.json: analyze_chords.py で、r1215_1720・r1218_1710・tablet209a を読んだもの
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet332.json'
E = lambda k, v: float(os.environ.get(k, v))
GKEY = E('GKEY', '0.28')                                    # 鍵盤 (表)。そのまま、つまみは動かさない
GK = E('GK', '0.14')                                        # 下のテープのつまみの基準 (これに、窓ごとの量 KN を掛ける)
G_B2 = E('G_B2', '0.63')                                    # 賛美歌に重ねる時のキルトの曲: −4 dB (賛美歌のその所の大きさと並ぶ)
G_DR = E('G_DR', '0.93')                                    # ドローンのつまみ (鍵盤が入ってからは、終わりまで 1 つの値)。鍵盤との差の中央が 10 dB になるように量った
G_DRP = E('G_DRP', '1.3')                                   # 初めのドローン (鍵盤が入る前の 16 秒): 3 dB 前に出す
G_P1, G_P2 = E('G_P1', '8.2'), E('G_P2', '5.1')             # 初めの tablet209: 声だけの所 (初めの言葉の出だし) と、トラック 18 が入ってから
G_C = E('G_C', '5.2')                                       # 終わりの tablet209 (声の終わり)
RATIO = E('RATIO', '6.0')                                   # 鍵盤が 4、tablet209 の真ん中が 1 (エネルギーで; 6 dB)
SOLO = E('SOLO', '3.0')                                     # 鍵盤が休む所: tablet209 は、鍵盤の平均の 3 dB 下
FLOOR = E('FLOOR', '9.0')                                   # 鍵盤がとても小さい所でも、下は「鍵盤の平均 − 15 dB」より下げない
LO, HI = E('LO', '0.25'), E('HI', '2.0')                    # つまみの限り (−12〜+6 dB)
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒)
LEAD = 0.25                                                 # 録音は、音の始まりの 0.25 秒前から
HUSH = E('HUSH', '0.5')
KN = json.loads(os.environ.get('KN', '{"W209":[0.672,0.892,1.57,1.167,0.885,1.379,0.53,1.351,0.665,0.581,1.574,2.0,1.092,0.607,1.185,1.215],"B209":[2.0,2.0,2.0,2.0,0.366,0.394,0.678,0.689,0.473,0.687,0.782,1.53,1.008,0.643,0.807,0.798,0.506,0.677,0.633,0.885,1.739,1.738,1.136,0.961,1.074,1.18,1.386,1.89,1.888]}'))                 # tablet209 の真ん中のつまみ: 段ごとに、窓の順 (量った結果)
KHUSH = json.loads(os.environ.get('KHUSH', '{}'))           # 息をひそめる窓 (段の名前 → 窓の番号): 4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
# 鍵盤の録音 (録音の秒): 音の始まり、終わり
RA, A_ON, A_END = 'r1215_1720', 3.5, 337.6                   # 賛美歌 (12/15 17:20)。3.5 秒から静かな弾き出し、19 秒から続けて弾く。終わりは弾いている途中で切れている
RB, B_ON, B_END = 'r1218_1710', 2.5, 63.2                    # キルトの曲 (12/18 17:10)。初めから終わりまで黒い鍵盤。終わりは弾いている途中で切れている
A_COL = [[A_ON, 146.0, 'b'], [146.0, 271.2, 'w'], [271.2, 323.2, 'b'], [323.2, A_END, 'w']]       # 賛美歌の鍵盤の色 (0.25 秒ごとに、黒い鍵盤の音の割合を量った)
A_REST = [[186.0, 192.0]]                                    # 賛美歌の中で、鍵盤が休む所 (−40 dB より小さい)
# tablet209 の中 (tablet209 の秒)
V_ON = 12.5                                                  # 声の初めの言葉は 13.25 秒から (23.0 秒まで)。トラック 18 の頭は 16 秒から、6 秒かけて入る
M_T8, M_T18, M_FADE, M_END = 208.0, 240.0, 380.0, 390.0      # 真ん中 (声のいない所): トラック 8 の頭 (静かな入り)、トラック 18 の頭、自分で消え始める所、消え終わる所
V_TAIL, V_END = 186.5, 207.0                                 # 声の終わり: 186.5 秒 (声が小さくなる息つぎの所) から。196.5 秒から自分で消えていって、207 秒で終わる
D_LO, D_HI = 242.0, 374.0                                    # ドローンに使う所: 真ん中の、トラック 8 とトラック 18 が両方鳴っている 132 秒。終わったら頭に戻る
# 曲の秒
T_PRE = 8.0                                                  # 初めの音 (2 小節の無音の後): ドローン
T_B1 = 24.0                                                  # キルトの曲 (1 回目) の音の始まり。tablet209 の声の初めの言葉 (0:13〜0:23) が言い終わる所
T_A = 88.0                                                   # 賛美歌の音の始まり
S_MIX = E('S_MIX', '84.0')                                   # キルトの曲を重ねる所 (賛美歌の録音の秒)。量って、濁りの指数がいちばん小さい所。重なりは、賛美歌が白い鍵盤に替わる 1.3 秒前に終わる
asong = lambda f: T_A + (f - A_ON)
T_B2 = asong(S_MIX); B_LEN = B_END - B_ON
T_W, T_R, T_E, T_KEND = asong(A_COL[1][0]), asong(A_COL[2][0]), asong(A_COL[3][0]), asong(A_END)      # 白い鍵盤へ、黒い鍵盤へ戻る、白い鍵盤の終わりへ、鍵盤が終わる所
T_S1 = T_A - (M_T18 - M_T8) / RATE(1)                        # 真ん中の 1 回目の頭: トラック 18 の頭が、賛美歌の頭と同じ時に来るように
E_S1 = T_S1 + (M_END - M_T8) / RATE(1)                       # 1 回目が消え終わる所 (白い鍵盤に替わる 1 秒前)
T_V = T_KEND - 2.0                                           # 声の終わりが入る所 (鍵盤が消えていく 2 秒)
END_T = float(E('END_T', str(round(T_V + (V_END - V_TAIL) + 0.4, 1))))     # 声が消え終わる所
# 鍵盤の色の区間 (曲の秒): (始まり, 終わり, 色, 終わりを消す時間)
RUNS = [(T_B1, T_B1 + B_LEN, 'b', 1.5)] + [(asong(a), asong(b), c, 2.0 if j == len(A_COL) - 1 else 0.0) for j, (a, b, c) in enumerate(A_COL)]
KSPAN = [(a, b, fo) for a, b, c, fo in RUNS]
REST = [(asong(a), asong(b)) for a, b in A_REST]
RAW = {'t209_s': 'tablet209a', 't209_d': 'tablet209a'}       # ふるいの写し → 元の録音 (和音の読み取り・画面の波形用)
CF = json.loads(os.environ.get('CF', '{"t209_s":0.858,"t209_d":0.494}'))                                # ふるいの写しの大きさ (元に対して; 量った値)
FAM_S = {'w': ('W209', 't209_s', -5), 'b': ('B209', 't209_s', 1)}                                    # tablet209 の真ん中: 白い鍵盤の所は 4 度下 (イ短調)、黒い鍵盤の所は 1 半音上 (変ホ短調)
FAM_D = {'p': ('DR', 't209_d', -12), 'w': ('DR', 't209_d', -12), 'b': ('DR', 't209_d', -11)}       # ドローン: 半分の速さ (D と A)。黒い鍵盤の所は 1 半音上 (E♭ と B♭)
COLK = {'A': (245, 200, 160), 'B': (190, 230, 190)}
COLB = {'T209': (255, 214, 150), 'W209': (245, 235, 200), 'B209': (225, 200, 150), 'DR': (150, 170, 225)}
TAG = {'T209': 'tablet209 の頭 — 声の初めの言葉と、トラック 18 (そのままの音)', 'W209': 'tablet209 の真ん中がもう 1 度 — 4 度下げて (白い鍵盤の所)', 'B209': 'tablet209 の真ん中 — 1 半音上げて (黒い鍵盤の所)',
       'DR': 'ドローン — tablet209 の真ん中から、D と A だけ。半分の速さ'}

def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None, faithful=faithful)
def shade(rid, out):
    """画面の波形: 包絡に、つまみの動きを掛けておく"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(max(q['gain'] for q in out), 1e-9)]
    for q in out: q['env'] = envp
    return out
def regions(a, b):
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
def bed(name, rid, a, b, semis, off0, fi, fo, lane, j0, fixed=None, cuts=None, hold=None, faithful=False):
    """下の 1 区間。窓ごとの段の並びと、[段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB]。j0 = この段の窓の通し番号の始まり
      fixed = 量らずに置く、決めたつまみ (1 つの値。cuts で区間を切った時は、窓ごとの並び)。hold = この秒より後に真ん中が来る窓は、前の窓のつまみのまま (テープが自分で消えていく所)
      faithful = 音をそのまま置く (ステレオも帯域もそのまま、響きも足さない)"""
    r = RATE(semis); W = []
    if cuts is not None:
        bs = [a] + list(cuts) + [b]; W = [[bs[j], bs[j + 1], 'fixed', None] for j in range(len(bs) - 1)]
    else:
        for ra, rb, kind, ks in regions(a, b):
            for wa, wb in ([(ra, rb)] if kind == 'solo' else windows(ra, rb)): W.append([wa, wb, kind, ks])
    n = len(W); kn = list((KN.get(name) or [])[j0:j0 + n]); kn = kn if len(kn) == n else [1.0] * n; kind = [w[2] for w in W]; rat = [SOLO if w[2] == 'solo' else RATIO for w in W]
    if fixed is not None: kn = list(fixed) if isinstance(fixed, (list, tuple)) else [fixed] * n; kind = ['fixed'] * n
    for j in KHUSH.get(name, []):
        if j0 <= j < j0 + n: kind[j - j0] = 'fixed'; kn[j - j0] = kn[j - j0] * HUSH
    for j, w in enumerate(W):                                                                                        # 鍵盤が休む所にかかる窓: その場の鍵盤では量らない。下は、鍵盤の平均の SOLO dB 下
        if kind[j] == 'pair' and any(min(w[1], rb) - max(w[0], ra) >= 2.0 for ra, rb in REST): kind[j] = 'solo'; rat[j] = SOLO; w[3] = None
        if hold is not None and kind[j] in ('pair', 'solo') and j > 0 and (w[0] + w[1]) / 2 > hold: kind[j] = 'lift'
    out = []; wins = []
    for j, (wa, wb, _, ks) in enumerate(W):
        s = wa if j == 0 else wa - XF / 2; e = wb if j == n - 1 else wb + XF / 2; f_in = fi if j == 0 else XF; f_out = fo if j == n - 1 else XF
        f_in = min(f_in, (e - s) / 3); f_out = min(f_out, (e - s) / 2)
        out.append(play(rid, s, GK * CF.get(rid, 1.0) * kn[j], semis, off0 + (s - a) * r, (e - s) * r, lane, COLB[name], '', name, fin=f_in * r, fout=f_out * r, faithful=faithful))
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        if ks:
            fo_k = [sp[2] for sp in KSPAN if sp[0] <= ks[0] < sp[1] or abs(sp[0] - ks[0]) < 1e-6][0]; b0 = max(b0, ks[0] + 0.3); b1 = min(b1, ks[1] - max(fo_k, 0.3))      # 鍵盤が鳴っている所だけで量る
            if b1 - b0 < 1.5 and kind[j] == 'pair': kind[j] = 'lift'; b0, b1 = wa + min(XF / 2, (wb - wa) / 4), wb - min(XF / 2, (wb - wa) / 4)
        if kind[j] == 'lift' and j > 0: kn[j] = kn[j - 1]; out[-1]['gain'] = out[-2]['gain']                           # 前の窓のつまみのまま
        wins.append([name, round(wa, 3), round(wb, 3), round(b0, 3), round(max(b1, b0 + 0.5), 3), kn[j], kind[j], rat[j]])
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

# 鍵盤: キルトの曲 (1 回目)、賛美歌、キルトの曲 (賛美歌に重ねる 2 回目)
KL = []
KL += shade(RB, [play(RB, T_B1 - LEAD, GKEY, 0, B_ON - LEAD, B_LEN + LEAD, 0, COLK['B'], '12/18 17:10 の鍵盤 — キルトの曲 (そのまま)', 'K', fin=0.2, fout=1.5)])
KL += shade(RA, [play(RA, T_A - LEAD, GKEY, 0, A_ON - LEAD, (A_END - A_ON) + LEAD, 1, COLK['A'], '12/15 17:20 の鍵盤 — 賛美歌 (そのまま)', 'K', fin=0.2, fout=2.0)])
KL += shade(RB, [play(RB, T_B2 - LEAD, GKEY * G_B2, 0, B_ON - LEAD, B_LEN + LEAD, 0, COLK['B'], 'キルトの曲がもう 1 度 — 賛美歌に重ねる', 'K', fin=0.2, fout=1.5)])
# tablet209 の真ん中 (声のいない所): 1 回目は黒い鍵盤の所 (1 半音上)。2 回目は白い鍵盤の所 (4 度下) から、黒い鍵盤に戻る所 (1 半音上) へ
S1 = [('B209', 't209_s', T_S1, E_S1, 1, M_T8, 2.0, 2.0, 'b')]
S2, _ = lane(FAM_S, [[T_W, T_R, 'w'], [T_R, T_E, 'b']], M_T18, 2.0)
H1 = T_S1 + (M_FADE - M_T8) / RATE(1); H2 = S2[-1][2] + (M_FADE - S2[-1][5]) / RATE(1)                               # テープが自分で消え始める曲の秒 (1 回目、2 回目)
# ドローン: 初めの音から終わりまで。鍵盤の色に合わせて、D と A ⇄ E♭ と B♭
PD, SD = lane(FAM_D, [[T_PRE, T_B1, 'p'], [T_B1, T_W, 'b'], [T_W, T_R, 'w'], [T_R, T_E, 'b'], [T_E, END_T + 1.0, 'w']], D_LO, 5.0, loop=(D_LO, D_HI), fi0=0.8)
BL = []; WINS = []; cnt = {}
def put(name, rid, a, b, semis, off0, fi, fo, ln, tag=None, **kw):
    cl, ws = bed(name, rid, a, b, semis, off0, fi, fo, ln, cnt.get(name, 0), **kw)
    if tag or cnt.get(name, 0) == 0: cl[0]['tag'] = tag or TAG[name]
    cnt[name] = cnt.get(name, 0) + len(ws); BL.extend(shade(RAW.get(rid, rid), cl)); WINS.extend(ws)
put('T209', 'tablet209a', V_ON, T_B1 + 0.5, 0, V_ON, 0.5, 1.5, 2, fixed=[G_P1, G_P2], cuts=[17.0], faithful=True)                   # 初め: tablet209 の頭 (曲の秒 = tablet209 の秒)
for (name, rid, a, b, semis, off0, fi, fo, c), hold in [(S1[0], H1)] + [(s, H2) for s in S2]: put(name, rid, a, b, semis, off0, fi, fo, 2, hold=hold)
put('T209', 'tablet209a', T_V, END_T, 0, V_TAIL, 2.0, 0.4, 2, tag='tablet209 の声の終わり (そのままの音)', fixed=G_C, cuts=[], faithful=True)      # 終わり: 声が自分で消える所まで
for name, rid, a, b, semis, off0, fi, fo, c in PD: put(name, rid, a, b, semis, off0, fi, fo, 3, fixed=G_DRP if c == 'p' else G_DR)
PLAYS = KL + BL
TL = [('T209', 'tablet209a', V_ON, T_B1 + 0.5, 0, V_ON)] + [s[:6] for s in S1 + S2] + [('T209', 'tablet209a', T_V, END_T, 0, V_TAIL)]      # 和音の読み取り用: tablet209 の段の並び
BNAMES = ['T209', 'W209', 'B209', 'DR']
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 2.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_B1), bar(T_A), bar(T_B2), bar(T_W), bar(T_R), bar(T_KEND)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    for rid, on, t0, t1 in ((RA, A_ON, T_A, T_KEND), (RB, B_ON, T_B1, T_B1 + B_LEN)):
        if t0 <= q < t1: c = CH[rid]; return tr(c['chords'][min(int((on + q - t0) / c['win']), len(c['chords']) - 1)], 0)
    for name, rid, a, b, semis, off0 in TL:
        if a <= q < b: c = CH[RAW.get(rid, rid)]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], semis)
    return 'Dm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Bordone — ドローンが先に鳴る。tablet209 の声の初めの言葉 (♩=60)', '初めの 2 小節は無音。%s にドローン (D と A)。%s に tablet209 の頭: 声の初めの言葉、%s からトラック 18' % (mmss(T_PRE), mmss(13.25), mmss(16.0)))
    P_.section(SB[1], 'I. Danza — キルトの曲 (12/18 17:10)', '%s から、速い方の録音を、ドローンの上でひとりで。黒い鍵盤の 5 音。ドローンは 1 半音上 (E♭ と B♭)。%s から、tablet209 の真ん中が静かに入る' % (mmss(T_B1), mmss(T_S1)))
    P_.section(SB[2], 'II. Inno — 賛美歌 (12/15 17:20)', '%s から、ゆっくりの方の録音。同じ時に、tablet209 のトラック 18 が頭から (1 半音上)。%s から続けて弾く' % (mmss(T_A), mmss(asong(19.0))))
    P_.section(SB[3], 'III. Inno e danza — 賛美歌に、キルトの曲が重なる', '%s から、キルトの曲がもう 1 度。賛美歌と重なる (どちらも黒い鍵盤の 5 音なので、半音でぶつからない)' % mmss(T_B2))
    P_.section(SB[4], 'IV. Inno — 賛美歌の、白い鍵盤の節', '%s から白い鍵盤。tablet209 の真ん中がもう 1 度、トラック 18 の頭から、4 度下で (イ短調)。ドローンは D と A' % mmss(T_W))
    P_.section(SB[5], 'V. Inno — 賛美歌が、黒い鍵盤に戻る', '%s から黒い鍵盤。tablet209 は 1 半音上に替わって、自分の終わり方で消える。%s から白い鍵盤で、録音が切れる所まで' % (mmss(T_R), mmss(T_E)))
    P_.section(SB[6], 'Explicit — 声の終わりとドローン', '%s に鍵盤が終わる。tablet209 の声の終わり (そのままの音) が、自分で消える所 (%s) で、ドローンも閉じる' % (mmss(T_KEND), mmss(END_T)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[RAW.get(rid, rid)]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **({'faithful': True} if p['faithful'] else {}), **kw)

SEC = [['前奏 (ドローンと声)', T_PRE, T_B1], ['I キルトの曲', T_B1, T_B1 + B_LEN], ['II 賛美歌 (黒)', T_A, T_B2], ['III 賛美歌とキルト', T_B2, T_B2 + B_LEN], ['IV 賛美歌 (白)', T_W, T_R],
       ['V 賛美歌 (黒に戻る)', T_R, T_E], ['V 賛美歌の終わり (白)', T_E, T_KEND], ['後奏 (声とドローン)', T_KEND, END]]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '1.035'),
        'title': 'Requiem BADA — CCCXXXII · Inno e danza sul bordone',
        'subtitle': '賛美歌とキルト音楽のミックス — 2 つの鍵盤の録音と tablet209 を、ドローンの上で。♩=60',
        'footer': ['賛美歌 = ゆっくりの録音 (12/15)。キルトの曲 = 速い録音 (12/18、黒い鍵盤の 5 音)。賛美歌の黒い鍵盤の所で、2 つをそのまま重ねる。',
                   'ドローン (バグパイプの持続音) は、tablet209 の真ん中から D と A だけを残して、半分の速さで。真ん中は、鍵盤の色に合わせた高さで 2 回。声はそのまま。',
                   '速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': LO, 'hi': HI, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'end': END,
                 'tapes': [[T_B1, T_B1 + B_LEN], [asong(19.0), T_KEND]], 'pairspans': [[a, b] for a, b, c, fo in RUNS], 'windows': WINS, 'sections': SEC,
                 'colours': {'white': [[a, b] for a, b, c, fo in RUNS if c == 'w'], 'black': [[a, b] for a, b, c, fo in RUNS if c == 'b']},
                 'marks': {'pre': T_PRE, 'b1': T_B1, 'a': T_A, 'b2': T_B2, 'blen': B_LEN, 'w': T_W, 'r': T_R, 'e': T_E, 'kend': T_KEND, 's1': T_S1, 'e_s1': E_S1, 'h1': H1, 'h2': H2, 'v': T_V,
                           'drone_starts': [T_PRE] + [round(t, 2) for t in SD], 'rest': REST},
                 'views': [['初め', 6, 30], ['キルトの終わり → 賛美歌', int(T_B1 + B_LEN - 6), int(asong(24.0))], ['重なりの終わり → 白い鍵盤', int(T_B2 + B_LEN - 8), int(T_W + 10)], ['終わり', int(T_E - 4), int(END_T + 3)]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=332, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB)
    print('時刻: 前奏 %.1f、キルト %.1f〜%.1f、賛美歌 %.1f〜%.1f (白 %.1f、黒 %.1f、白 %.1f)、重なり %.1f〜%.1f、声の終わり %.1f〜、終わり %.1f' % (T_PRE, T_B1, T_B1 + B_LEN, T_A, T_KEND, T_W, T_R, T_E, T_B2, T_B2 + B_LEN, T_V, END_T))
    fmt = lambda L: ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f〜%.1f 秒)' % (n, a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in L)
    print('tablet209 の真ん中: 1 回目 ' + fmt(S1) + ' | 2 回目 ' + fmt(S2) + ' | 自分で消え始める所 %.1f、%.1f' % (H1, H2))
    print('ドローン: ' + fmt(PD) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES[:3]: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
