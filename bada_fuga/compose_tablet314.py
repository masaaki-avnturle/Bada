#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXIV · La traccia 16, in due scale (トラック 16 を全面に — tablet312 のトラック 16 を、3 回続けて、曲の全体に鳴らす)
  届いたもの: 新しい音は無い。依頼は「同じく、tablet312のトラック16も全面にしてください」(CCCXIII = 「tablet311のトラック14を全面に」と同じ事を、tablet312 に)
  読み方 (こちらの判断):
    「全面に」= 前に出して、曲の全体に鳴らす。CCCXII では、トラック 16 はもう表 (テープ 4 に対して鍵盤 1) だが、鳴るのは 3 部のうち初めと終わりだけで、まん中はトラック 8、間は鍵盤だけだった。
      今回は、表のテープを全部トラック 16 にして、3 回続けて回す: G♭ (3 半音上げて) → A♯ (2 半音下げて) → G♭ (3 半音上げて)。トラック 8 は、場所をトラック 16 に譲る
      (トラック 16 はハ短調。3 半音上げても 2 半音下げても、同じふるいを通したテープが音階に入る)
    鍵盤だけの所は、初めの 56 秒 (鍵盤 A の初めの 1 分は、トラック 16 をどこに置いても濁る) と、1 回目と 2 回目の間の 10 秒だけ。終わりは、テープが 5 秒長く残る
    ほかは CCCXII と同じ: 鍵盤 (12/01 の 5 つ) は土台で、速さも高さもそのまま。テープと混ぜる所では、鍵盤も同じ音階のふるいに通したものを使う。
      約 8 秒の窓ごとに量って、テープ 4 に対して鍵盤 1 (6 dB) になる鍵盤のつまみを決める (KN = 量った結果)
  置き場所 (ふるいに通した録音どうしで、1 秒ずつ動かして測った): 1 回目は CCCXII と同じ 64.0 秒 (指数 0.22)。3 回目は 664.0 秒 (0.22; 8 秒ごとで 0.34 を超える窓は 60 個のうち 1 個)。
    まん中 (A♯) は、その間にちょうど収まる 326.7 秒から。A♯ のトラック 16 は、ファを多く鳴らして、鍵盤の中心の G♭ と半音で重なる (G♭・シ♭・レ♭・ファ = 長 7 の和音の響き):
    どこに置いても指数は 0.26〜0.30 で、G♭ の所 (0.22) より大きい。まん中も G♭ にすれば 0.23 になるが、A♯ の音階が無くなるので、A♯ のままにした
  使い方: python compose_tablet314.py <wav のフォルダ> <chords314.json (analyze_chords.py の出力)> [score_tablet314.json]
    wav のフォルダ: CCCXII と同じ 13 個と、20261201_055232.wav = python scala.py 20261201_055230.wav 20261201_055232.wav 2,4,7,9,11 18 (鍵盤 D を A♯ の短音階のふるいに)。
                    (20261107_080001.wav = トラック 8 は使わない)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet314.json'
E = lambda k, v: float(os.environ.get(k, v))
G16 = E('G16', '0.33')                                      # 表のテープの音量 (CCCXII と同じ)
GK = E('GK', '0.18')                                        # 鍵盤のつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 調合の比: テープは鍵盤より 6 dB 大きい (エネルギーで 4 対 1)
SOLO = E('SOLO', '3.0')                                     # 鍵盤だけになる所: テープの平均より 3 dB 小さく
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒; 境目をまたいで)。鍵盤を、録音のまま ⇄ ふるいに通したもの に入れ替える時も同じ
FIXPEAK = E('FIXPEAK', '1.00')                              # 仕上げの基準 (linear_master; 山 × 1.2515 ÷ FIXPEAK が 1 を超えないこと)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')         # サンプラーの音は使わない (録音だけ) ので、空の bank
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R16 = '20261107_160001'
RK = ['20261201_054211', '20261201_054655', '20261201_054927', '20261201_055230', '20261201_055401']       # 12/01 の鍵盤 A〜E (録った順; 録音のまま)
RG = {0: '20261201_054212', 1: '20261201_054656', 3: '20261201_055231', 4: '20261201_055402'}              # G♭ の長音階のふるいに通したもの
RA = {1: '20261201_054657', 2: '20261201_054929', 3: '20261201_055232'}                                    # A♯ の短音階のふるいに通したもの
KNAME = ['05:42', '05:46', '05:49', '05:52', '05:54']; KLEN = [281.1, 145.2, 180.9, 89.0, 216.9]     # 録音の長さ (秒)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL16, COLK = (170, 225, 190), (150, 195, 240)
K0 = [3.5, 285.0, 430.5, 606.0, 695.0]         # 鍵盤の始まり (曲の秒): CCCXII と同じ (鍵盤 A の最初の音 = 録音の 4.5 秒が、2 小節 = 8.0 秒に鳴る)
A_ON = 4.2                                      # 鍵盤 A は、最初の音の手前から (それより前は、部屋の音だけ)
E_FOUT = 7.5                                    # 鍵盤 E は鳴っているまま録音が切れるので、終わりの 7.5 秒で消す
# 表のテープ: トラック 16 を 3 回。G♭ (+3; 1.19 倍速) → A♯ (−2; 0.89 倍速) → G♭ (+3)
END16 = 300.5                                   # テープの元の、使う終わり (自分の終わりの音まで)
PASS = [(E('T16A', '64.0'), 3), (E('T16M', '326.7'), -2), (E('T16B', '664.0'), 3)]
PEND = [t + END16 / RATE(s) for t, s in PASS]   # 316.69 / 664.00 / 916.69
# テープのつまみ (テープの元の秒, 倍率, 動かす時間): 小さい所を上げ、大きい所を下げる (山を作らない; CCCXII と同じ)
M16_0 = E('M16_0', '2.5')                       # トラック 16 の静かな出だし (元の 0〜8 秒は、全体より 11〜12 dB 小さい) を持ち上げる
M16 = [(7.0, 1.0, 5.0), (265.0, 0.71, 3.0), (289.5, 0.5, 3.0)]      # 元の 8 秒から戻す。終わりの盛り上がり (元の 268 秒から +2〜+4 dB、292 秒から +6〜+9 dB) は下げる
# 鍵盤のつまみ: 録音ごとに、時間の順 (鍵盤だけの所は 1 つ、テープと混ぜる所は約 8 秒の窓ごと)。量った結果
#   (すべて 1 で書き出して量り、合うまでくり返した。上げるのは +6 dB まで、下げるのは −12 dB まで)
KN = json.loads(os.environ.get('KN', '{"KA":[1.335,0.448,0.719,1.578,2.0,0.877,1.098,1.044,1.214,0.299,2.0,0.582,0.841,2.0,0.885,1.489,0.765,0.895,1.013,1.334,0.25,0.878,1.284,0.535,0.6,0.883,0.794,0.638,0.281],"KB":[0.814,1.916,0.781,0.764,1.241,0.629,0.502,0.852,1.935,0.54,0.921,0.92,1.003,0.62,1.125,0.373,0.307,1.21],"KC":[1.745,0.92,0.498,0.56,0.603,0.952,1.16,1.626,0.724,0.665,0.928,1.524,0.425,0.769,0.837,1.491,0.688,0.679,0.855,2.0,0.781,1.049,0.25],"KD":[2.0,0.677,0.578,1.213,0.845,0.887,0.383,0.409,0.817,0.804,1.129],"KE":[1.963,2.0,0.695,2.0,1.165,1.419,0.793,0.909,0.963,1.039,0.769,0.656,0.437,1.122,0.999,0.25,2.0,1.918,0.576,0.934,1.165,0.875,0.252,0.339,0.65,0.738]}'))
HUSH = E('HUSH', '0.5')                         # 息をひそめる窓 (KHUSH): 量った量の半分に決める
# 鍵盤が息をひそめる所 (録音ごとの、録音の秒; 窓のまん中がこの中にある窓): ふるいの後も、音階の中の隣り合う音 (鍵盤の G♭ とテープのファ、鍵盤のシ = C♭ とテープのシ♭) が 4 秒より長く重なる所。
#   できた段の音で、4 秒ごとの濁りの指数が 0.40 以上の所を拾った: 1 回目に 4 窓 (CCCXII と同じ所)、2 回目 (A♯) に 7 窓、3 回目に 3 窓
KHUSH = json.loads(os.environ.get('KHUSH', '{"KA": [[68.4, 84.2]], "KB": [[15.9, 31.7], [41.7, 49.9]], "KC": [[93.5, 115.5]], "KD": [[14.0, 38.0]], "KE": [[29.0, 41.0], [89.0, 101.0]]}'))
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None)
def shade(rid, out):
    """画面の波形: 包絡に、つまみの動きを掛けておく"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def run(rid, T0, semis, end, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.3, fout=3.0):
    """テープを、曲の T0 秒から続けて回す (semis 半音、速さごと移す)。marks = [(テープの元の秒, そこからの倍率, 動かす時間 (曲の秒))]: つまみは、同じテープどうしのクロスフェードで動かす"""
    r = RATE(semis); pts = [(0.0, m0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2] * r) if nxt else end
        assert xf * r <= (e - o) / 3 + 1e-6 and (nxt[2] if nxt else fout) * r <= (e - o) / 2 + 1e-6, ('fade', grp, k, o, e)
        out.append(play(rid, T0 + o / r, base * m, semis, o, e - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf * r, fout=(nxt[2] if nxt else fout) * r))
    return shade(rid, out)
def windows(a, b):
    """テープと混ぜる所 (録音の a〜b 秒) を、約 8 秒の窓に分ける (同じ長さ; 5 秒より短くしない)"""
    n = max(1, int(round((b - a) / 8.0)))
    while n > 1 and (b - a) / n < 5.0: n -= 1
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def chain(k, parts, fin0, foutN):
    """鍵盤 k の録音を、時間の順に並べた区切り parts = [(録音の始まり, 終わり, 使う wav, 種類 (solo = 鍵盤だけ / pair = テープと混ぜる), 画面に出す名前)] でつなぐ。
    pair は約 8 秒の窓に分ける。区切りと窓の境目では、境目をまたいで XF 秒のクロスフェード (つまみを動かす・wav を入れ替える)。
    返すのは (段の並び, 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類 (pair・solo・fixed = 息をひそめる窓), 比 dB])"""
    name = 'K' + 'ABCDE'[k]; pl = []
    for a, b, rid, kind, tag in parts:
        ws = windows(a, b) if kind == 'pair' else [(a, b)]
        for j, (wa, wb) in enumerate(ws): pl.append([wa, wb, rid, 'pair' if kind == 'pair1' else kind, tag if j == 0 else ''])          # pair1 = テープと混ぜる所だが、窓に分けない
    kn = list((KN or {}).get(name) or [1.0] * len(pl)); assert len(kn) == len(pl), (name, len(kn), len(pl)); out = []; wins = []; n = len(pl)
    for j, p in enumerate(pl):
        if p[3] == 'pair' and HUSH < 1.0 and any(ha <= (p[0] + p[1]) / 2 < hb for ha, hb in KHUSH.get(name, [])): p[3] = 'fixed'; kn[j] = kn[j] * HUSH
    for j, (a, b, rid, kind, tag) in enumerate(pl):
        s = a if j == 0 else a - XF / 2; e = b if j == n - 1 else b + XF / 2; fi = fin0 if j == 0 else XF; fo = foutN if j == n - 1 else XF
        assert fi <= (e - s) / 3 + 1e-6 and fo <= (e - s) / 2 + 1e-6, ('fade', name, j, s, e, fi, fo)          # synth は、入りを長さの 1/3、消えを 1/2 までに切る: 切られないこと
        out.append(play(rid, K0[k] + s, GK * kn[j], 0, s, e - s, 3 + k % 2, COLK, tag, name, fin=fi, fout=fo))
        b0 = a + (fi if j == 0 else XF / 2 if kind != 'pair' else 0.0); b1 = b - (fo if j == n - 1 else XF / 2 if kind != 'pair' else 0.0)
        wins.append([name, round(K0[k] + a, 3), round(K0[k] + b, 3), round(K0[k] + b0, 3), round(K0[k] + b1, 3), kn[j], kind, SOLO if kind == 'solo' else RATIO])
    return shade(RK[k], out), wins

# 表: トラック 16 を 3 回 (G♭ → A♯ → G♭)
TTAG = ['トラック 16 — 3 半音上げて (G♭ の音階)。テープ 4 に鍵盤 1', 'トラック 16 — 2 半音下げて (A♯ の音階)。テープ 4 に鍵盤 1', 'トラック 16 — もう一度、3 半音上げて (G♭ の音階)。テープ 4 に鍵盤 1']
TL = [run(R16, t, s, END16, G16, j % 2, COL16, TTAG[j], 'T16', marks=M16, m0=M16_0, fin=1.0, fout=1.0) for j, (t, s) in enumerate(PASS)]
# 裏: 12/01 の鍵盤 5 つ (土台)。テープと混ぜる所は、その所の音階のふるいに通したもの。鍵盤だけの所は、録音のまま
kt = lambda k, t: t - K0[k]                      # 曲の秒 → 鍵盤 k の録音の秒
TS, TP = '12/01 %s の鍵盤 — 鍵盤だけ (録音のまま)', '12/01 %s の鍵盤 — 土台 (%s のふるいを通して)'
(T1, _), (T2, _), (T3, _) = PASS; E1, E2, E3 = PEND
PARTS = [[(A_ON, kt(0, T1), RK[0], 'solo', TS % KNAME[0]), (kt(0, T1), KLEN[0], RG[0], 'pair', TP % (KNAME[0], 'G♭'))],
         [(0.0, kt(1, E1), RG[1], 'pair', TP % (KNAME[1], 'G♭')), (kt(1, E1), kt(1, T2), RK[1], 'solo', TS % KNAME[1]), (kt(1, T2), KLEN[1], RA[1], 'pair', TP % (KNAME[1], 'A♯'))],
         [(0.0, KLEN[2], RA[2], 'pair', TP % (KNAME[2], 'A♯'))],
         [(0.0, kt(3, E2), RA[3], 'pair', TP % (KNAME[3], 'A♯')), (kt(3, E2), KLEN[3], RG[3], 'pair', TP % (KNAME[3], 'G♭'))],
         [(0.0, KLEN[4] - 16.0, RG[4], 'pair', TP % (KNAME[4], 'G♭')), (KLEN[4] - 16.0, KLEN[4], RG[4], 'pair1', '')]]          # 鍵盤 E の最後の 16 秒は 1 つの窓 (終わりの 7.5 秒で消すので)
KL = []; WINS = []
for k in range(5):
    cl, ws = chain(k, PARTS[k], 0.2 if k == 0 else 0.5, E_FOUT if k == 4 else 1.5); KL.append(cl); WINS += ws
PLAYS = [p for tl in TL for p in tl] + [p for kl in KL for p in kl]
KEND = K0[4] + KLEN[4]; END = E3
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 4.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T1), bar(E1), bar(T3)]
# 和音の表示: 表のテープの読み取りを、移した分だけ動かす (♭ で書く)。テープの無い所は、鍵盤の読み取り
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    c = CH[R16]
    for (T0, sm), te in zip(PASS, PEND):
        if T0 <= q < te: return tr(c['chords'][min(int((q - T0) * RATE(sm) / c['win']), len(c['chords']) - 1)], sm)
    for k in range(5):
        if K0[k] <= q < K0[k] + KLEN[k]:
            ck = CH[RK[k]]; return tr(ck['chords'][min(int((q - K0[k]) / ck['win']), len(ck['chords']) - 1)], 0)
    return 'Ebm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Introitus — 鍵盤だけ (♩=60)', '初めの 2 小節は無音。2 小節から 12/01 05:42 の鍵盤 (録音のまま)')
    P_.section(SB[1], 'II. In Sol bemolle — トラック 16 が表に', '%s から、トラック 16 (3 半音上げて、G♭ の音階)。ここから終わりまで、テープはトラック 16 だけ。鍵盤は G♭ のふるいを通して、土台に' % mmss(T1))
    P_.section(SB[2], 'III. In La diesis — トラック 16 をもう一度', '%s に 1 回目が終わる。10 秒の鍵盤だけの後、%s から、2 半音下げて (A♯ の音階)。鍵盤は A♯ のふるいを通して' % (mmss(E1), mmss(T2)))
    P_.section(SB[3], 'IV. In Sol bemolle — トラック 16 を 3 回目', '%s から、続けて 3 回目 (3 半音上げて、G♭ の音階)。鍵盤は %s に終わり、テープが最後の和音まで鳴る' % (mmss(T3), mmss(KEND)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)   # どれも、これまでのテープと同じ重ね方。テープの移調は速さごと

SEC = [['I 鍵盤だけ (A)', 8.0, T1], ['II 1 回目 (G♭) + 鍵盤 A・B', T1, E1], ['  鍵盤だけ (B; 10 秒)', E1, T2], ['III 2 回目 (A♯) + 鍵盤 B・C・D', T2, E2], ['  初めの 30 秒', T2, T2 + 30], ['  終わりの 30 秒', E2 - 30, E2],
       ['IV 3 回目 (G♭) + 鍵盤 D・E', T3, KEND - E_FOUT], ['  初めの 30 秒', T3, T3 + 30], ['  終わりの 30 秒', KEND - 30, KEND], ['  テープだけ (終わり)', KEND, E3]]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXIV · La traccia 16, in due scale',
        'subtitle': 'トラック 16 を全面に: G♭ の音階、A♯ の音階、G♭ の音階で、3 回続けて。12/01 の鍵盤が土台。♩=60',
        'footer': ['トラック 16 が表で、1:04 から終わりまで鳴る。1 回目と 3 回目は 3 半音上げて G♭ の音階、2 回目は 2 半音下げて A♯ の音階 (同じふるいを通したテープを、テープのように移す)。',
                   '比: テープ 4 に対して鍵盤 1。約 8 秒ごとに量って、鍵盤のつまみを決める。テープと混ぜる所では、鍵盤も同じ音階のふるいに通す。鍵盤だけの所は、録音のまま。',
                   '鍵盤は速さも高さもそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': 0.25, 'hi': 2.0, 'kstems': ['KA', 'KB', 'KC', 'KD', 'KE'], 'tstems': ['T16'], 'end': END, 'tapes': [[T1, E1], [T2, E2], [T3, E3]],
                 'pairspans': [[T1, E1], [T2, E2], [T3, KEND]], 'windows': WINS, 'sections': SEC, 'k0': K0, 'klen': KLEN,
                 'views': [['初め', 6, 30], ['1 回目の入り', int(T1 - 8), int(T1 + 20)], ['1 回目の終わり〜2 回目', int(E1 - 14), int(T2 + 16)], ['2 回目の終わり〜3 回目', int(E2 - 14), int(T3 + 16)], ['終わり', int(KEND - 20), int(E3 + 8)]],
                 'profiles': [['トラック 16 (1・3 回目; 3 半音上)', 'tape', [[T1, E1], [T3, E3]]], ['トラック 16 (2 回目; 2 半音下)', 'tape', [[T2, E2]]], ['1 回目の鍵盤 (G♭ のふるい)', 'keys', [[T1 + 2, E1 - 2]]], ['2 回目の鍵盤 (A♯ のふるい)', 'keys', [[T2 + 2, E2 - 2]]],
                              ['3 回目の鍵盤 (G♭ のふるい)', 'keys', [[T3 + 2, KEND]]], ['鍵盤だけの所 (録音のまま)', 'keys', [[8.0, T1 - 2], [E1 + 2, T2 - 2]]], ['1 回目の曲の全部', 'mix', [[T1, E1]]], ['2 回目の曲の全部', 'mix', [[T2, E2]]], ['3 回目の曲の全部', 'mix', [[T3, E3]]], ['曲の全部', 'mix', [[8.0, E3]]]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=314, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| トラック 16: %s | 鍵盤 %s | 段落 %s' % ('、'.join('%.2f〜%.2f (%+d)' % (t, e, s) for (t, s), e in zip(PASS, PEND)), ' '.join('%s %.1f〜%.1f' % ('ABCDE'[k], K0[k], K0[k] + KLEN[k]) for k in range(5)), SB))
    print('窓の数: ' + ' '.join('%s %d' % (n, sum(w[0] == n for w in WINS)) for n in ('KA', 'KB', 'KC', 'KD', 'KE')) + ' | pair %d、solo %d、fixed %d: %s' % (sum(w[6] == 'pair' for w in WINS), sum(w[6] == 'solo' for w in WINS), sum(w[6] == 'fixed' for w in WINS), ' '.join('%s %.1f〜%.1f' % (w[0], w[1], w[2]) for w in WINS if w[6] == 'fixed')))
    for k, e in enumerate(d['extras']):
        if e['grp'].startswith('T') or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  lane %d  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['lane'], e['grp'], e['tag']))
