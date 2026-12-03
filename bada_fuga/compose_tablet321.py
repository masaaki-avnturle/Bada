#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXI · Sette fogli (12/02 の 7 つの録音を、tablet304 とトラック 8・18 に重ねる — 弾いた順に、鍵盤が表)
  届いたもの: `20261202_154444.mp3`・`20261202_154631.mp3`・`20261202_154855.mp3`・`20261202_155006.mp3`・`20261202_155114.mp3`・`20261202_155236.mp3`・`20261202_155357.mp3`
    (12/02 の 15:44〜15:53 に続けて弾いた 7 つの鍵盤の録音。新しい)、`08 トラック 8.wma`・`18 トラック 18.wma` (前と同じ CD)、`tablet304.mp4` (CCCIV · Requiem su due tracce、7 分 15 秒)
  依頼: 「重ねてください」
  読み方 (こちらの判断):
    「重ねる」= 新しい 7 つの録音を表 (聞こえる側) に、tablet304 と 2 つのトラックを下に。録音は、弾いた順に並べる。速さも高さも変えない
      録音の頭の無音 (1.6〜8.7 秒) は使わない。終わりが急に切れている録音は、2 秒で消す (最後の録音は 4 秒)
    下に何を敷くかは、録音の音階で決める (量った):
      1〜4 つ目・7 つ目は A♯ の短音階 (91〜99%)。5 つ目は白い鍵盤が中心 (20〜60 秒は白 98%)。6 つ目は、黒と白が混ざって始まり、終わりの 25 秒が白い鍵盤
      A♯ の短音階の 1〜4 つ目には、同じ音階の tablet304 を敷く (tablet304 は 1 回、通して鳴る)
      白い鍵盤の所には、トラック 8 を元の高さで敷く (元がイ短調 = 白い鍵盤。tablet304 の中では 1 半音上げて鳴っていたのと同じテープ)
      7 つ目 (A♯ の短音階) には、トラック 18 を 4 半音下げて敷く (A♯ の短音階になる。tablet304 の前半と同じ)。トラック 18 の終わりの和音で閉じる
      黒と白が混ざる所 (5 つ目の初めと終わり、6 つ目の初めの 44 秒) は、鍵盤だけにする (合う下が無い)
    比: 鍵盤が 4、下が 1 (6 dB 下)。約 8 秒の窓ごとに量って、下のつまみを決める。鍵盤が休む所は、下を少し前へ (鍵盤の平均の 3 dB 下)
    tablet304 が白い鍵盤へ行く所 (4:40〜5:05) は、tablet304 だけで聞かせる (新しい録音は、その前後に置く)
    置く所は、0.5〜1 秒ずつ動かして、濁りの指数が小さい所
  使い方: python compose_tablet321.py <wav のフォルダ> <chords321.json (analyze_chords.py の出力)> [score_tablet321.json]
    wav のフォルダ: r154444.wav … r155357.wav (届いた mp3 をそのまま wav に)、tablet304.wav (tablet304.mp4 の音)、track08.wav・track18.wav (届いた wma をそのまま wav に)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet321.json'
E = lambda k, v: float(os.environ.get(k, v))
GKEY = E('GKEY', '0.28')                                    # 鍵盤 (表)。そのまま、つまみは動かさない
GK = E('GK', '0.14')                                        # 下 (tablet304・トラック) のつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 鍵盤が 4、下が 1 (エネルギーで; 6 dB)
SOLO = E('SOLO', '3.0')                                     # 鍵盤が休む所: 下は、鍵盤の平均の 3 dB 下
FLOOR = E('FLOOR', '9.0')                                   # 鍵盤がとても小さい所でも、下は「鍵盤の平均 − 15 dB」より下げない
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒)
LEAD = 0.25                                                 # 録音は、音の始まりの 0.25 秒前から
FIXPEAK = E('FIXPEAK', '1.00')
HUSH = E('HUSH', '0.5')
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
# 鍵盤: (録音, 音の始まり (録音の秒), 音の終わり, 曲での音の始まり, 終わりを消す時間, 名前)
KEYS = [('r154444', 5.90, 99.70, 16.0, 2.0, '15:44'), ('r154631', 8.65, 136.65, 112.0, 2.0, '15:46'), ('r154855', 3.75, 64.00, 306.0, 2.0, '15:48'), ('r155006', 4.55, 61.40, 368.0, 2.0, '15:50'),
        ('r155114', 1.60, 67.95, 425.5, 2.0, '15:51'), ('r155236', 5.85, 74.50, 492.5, 1.0, '15:52'), ('r155357', 3.35, 98.80, 563.5, 4.0, '15:53')]
KSPAN = [(t, t + (e - o)) for _, o, e, t, _, _ in KEYS]      # 曲の中で、鍵盤が鳴っている所
ksong = lambda k, f: KEYS[k][3] + (f - KEYS[k][1])           # k 番目の録音の f 秒が来る、曲の秒
# 下: (段の名前, 録音, 曲の始まり, 曲の終わり, 移す半音, 録音の始まり, 入りの時間, 消える時間, ここから先は量らない (自分の消え方に任せる) 曲の秒)
BEDS = [('T304', 'tablet304', 8.0, 426.0, 0, 8.0, 0.5, 6.0, 400.0),
        ('T8', 'track08', ksong(4, 20.0), ksong(4, 60.0), 0, 137.0, 3.0, 3.0, None),
        ('T8', 'track08', ksong(5, 50.0), KEYS[6][3] - 0.5, 0, 190.0, 3.0, 3.0, None),
        ('T18', 'track18', KEYS[6][3], KEYS[6][3] + 101.5, -4, 68.5, 2.0, 3.0, KEYS[6][3] + 84.5)]
BNAMES = ['T304', 'T8', 'T18']
KN = json.loads(os.environ.get('KN', '{"T304":[0.693,0.693,0.847,0.496,0.751,2.0,0.611,1.038,0.629,0.946,1.061,0.796,0.784,0.713,0.791,1.083,2.0,0.652,1.237,1.212,1.081,1.502,2.0,0.358,0.25,0.537,0.611,0.25,1.295,1.203,0.733,0.756,0.879,0.567,1.448,1.184,0.764,1.278,0.837,0.789,0.999,0.697,0.697,0.697,0.697],"T8":[0.842,0.891,0.925,0.751,0.929,0.987,1.094,0.751],"T18":[1.043,0.537,0.851,1.531,0.679,1.445,2.0,0.892,1.362,1.498,1.357,1.357,1.357]}'))                 # 下のつまみ: 段ごとに、窓の順
KHUSH = json.loads(os.environ.get('KHUSH', '{"T304":[4,5,12,16,18,19,34,35],"T18":[0]}'))           # 息をひそめる窓 (段の名前 → 窓の番号)。4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
KDEEP = json.loads(os.environ.get('KDEEP', '{"T304":[34,35]}'))          # 深くひそめる窓: tablet304 が白い鍵盤へ行く所 (5:37〜5:48) に、黒い鍵盤の録音が重なる。さらに 0.4 倍 (合わせて 0.2 倍)
DEEPX = E('DEEPX', '0.4')
COLK = [(245, 200, 160), (240, 180, 190), (220, 190, 240), (180, 200, 245), (250, 240, 200), (235, 235, 215), (200, 235, 200)]
COLB = {'T304': (150, 195, 180), 'T8': (240, 215, 150), 'T18': (200, 170, 230)}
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
def regions(a, b, tail):
    """下の a〜b 秒を、鍵盤がある所 ('pair')、無い所 ('solo'; 6 秒以上)、量らない所 ('lift'; 頭の鍵盤が入る前と、tail から先) に分ける。
    返すのは [始まり, 終わり, 種類, 鍵盤の区間 (量る所を絞るため)]"""
    ks = [(max(ka, a), min(kb, b if tail is None else min(b, tail))) for ka, kb in KSPAN]; ks = [(ka, kb) for ka, kb in ks if kb - ka > 1.0]
    out = []; cur = a
    for i, (ka, kb) in enumerate(ks):
        if ka - cur >= 6.0: out.append([cur, ka, 'lift' if not out else 'solo', None]); cur = ka
        elif ka - cur > 0 and out: out[-1][1] = ka; cur = ka          # 短い切れ目は、前の区間に含める
        out.append([cur, kb, 'pair', (ka, kb)]); cur = kb
    end = b if tail is None else min(b, tail)
    if end - cur >= 6.0: out.append([cur, end, 'solo', None])
    elif out: out[-1][1] = end
    if tail is not None and b > tail: out.append([tail, b, 'lift', None])
    return out
def windows(a, b):
    n = max(1, int(round((b - a) / 8.0)))
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
KFOUT = {i: KEYS[i][4] for i in range(len(KEYS))}
def bed(name, rid, a, b, semis, off0, fi, fo, tail, j0):
    """下の 1 区間。窓ごとの段の並びと、[段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB]。j0 = この段の窓の通し番号の始まり"""
    r = RATE(semis); W = []
    for ra, rb, kind, ks in regions(a, b, tail):
        for wa, wb in ([(ra, rb)] if kind == 'solo' else windows(ra, rb)): W.append([wa, wb, kind, ks])          # 鍵盤が休む所は、窓を 1 つに (下の自分の強弱をそのままに)
    n = len(W); kn = list((KN.get(name) or [])[j0:j0 + n]); kn = kn if len(kn) == n else [1.0] * n
    # 量らない窓 (lift) は、いちばん近い「量った窓」のつまみを使う (前が無ければ後ろ)
    for j in range(n):
        if W[j][2] == 'lift':
            near = [i for i in range(n) if W[i][2] != 'lift']; kn[j] = kn[min(near, key=lambda i: (abs(i - j), i > j))] if near else 1.0
    kind = [w[2] for w in W]
    for j in KHUSH.get(name, []):
        if j0 <= j < j0 + n: kind[j - j0] = 'fixed'; kn[j - j0] = kn[j - j0] * HUSH
    out = []; wins = []; deep = set(j - j0 for j in KDEEP.get(name, []) if j0 <= j < j0 + n)
    for j, (wa, wb, _, ks) in enumerate(W):
        s = wa if j == 0 else wa - XF / 2; e = wb if j == n - 1 else wb + XF / 2; f_in = fi if j == 0 else XF; f_out = fo if j == n - 1 else XF
        f_in = min(f_in, (e - s) / 3); f_out = min(f_out, (e - s) / 2)
        out.append(play(rid, s, GK * kn[j] * (DEEPX if j in deep else 1.0), semis, off0 + (s - a) * r, (e - s) * r, 1 if name == 'T304' else 2, COLB[name], '', name, fin=f_in * r, fout=f_out * r))
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        if kind[j] == 'pair' or (kind[j] == 'fixed' and ks):
            k = [i for i, sp in enumerate(KSPAN) if abs(sp[0] - ks[0]) < 1e-6 or (sp[0] <= ks[0] < sp[1])][0]
            b0 = max(b0, ks[0] + 0.3); b1 = min(b1, ks[1] - KFOUT[k])            # 鍵盤が鳴っている所だけで量る (消えていく所は除く)
            if b1 - b0 < 1.5 and kind[j] == 'pair': kind[j] = 'lift'; b0, b1 = wa + XF / 2, wb - XF / 2
        wins.append([name, round(wa, 3), round(wb, 3), round(b0, 3), round(max(b1, b0 + 0.5), 3), kn[j], kind[j], SOLO if kind[j] == 'solo' else RATIO])
    return out, wins

KL = []
for i, (rid, o, e, t, fo, nm) in enumerate(KEYS):
    KL += shade(rid, [play(rid, t - LEAD, GKEY, 0, o - LEAD, (e - o) + LEAD, 0, COLK[i], '12/02 %s — そのまま (%d つ目)' % (nm, i + 1), 'K', fin=0.2, fout=fo)])
BL = []; WINS = []; cnt = {}
BTAG = {'T304': 'tablet304 — そのまま (A♯ の短音階)。鍵盤が 4、下が 1', 'T8': 'トラック 8 — 元の高さ (白い鍵盤)。鍵盤が 4、下が 1', 'T18': 'トラック 18 — 4 半音下げて (A♯ の短音階)。鍵盤が 4、下が 1'}
for name, rid, a, b, semis, off0, fi, fo, tail in BEDS:
    cl, ws = bed(name, rid, a, b, semis, off0, fi, fo, tail, cnt.get(name, 0)); cnt[name] = cnt.get(name, 0) + len(ws)
    cl[0]['tag'] = BTAG[name]; BL += shade(rid, cl); WINS += ws
PLAYS = KL + BL
K_END = KSPAN[-1][1]; T18_END = KEYS[6][3] + (146.0 - 68.5) / RATE(-4)      # トラック 18 の音が消える所 (元の 146 秒)
END = max(K_END, T18_END)
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 6.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(KEYS[4][3]), bar(KEYS[6][3])]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    for (rid, o, e, t, fo, nm), (ka, kb) in zip(KEYS, KSPAN):
        if ka <= q < kb: c = CH[rid]; return tr(c['chords'][min(int((o + q - ka) / c['win']), len(c['chords']) - 1)], 0)
    for name, rid, a, b, semis, off0, fi, fo, tail in BEDS:
        if a <= q < b: c = CH[rid]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], semis)
    return 'Bbm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Sul Requiem — tablet304 の上に、4 つの録音 (♩=60)', '初めの 2 小節は無音。2 小節から tablet304。%s から 15:44、%s から 15:46。%s〜%s は tablet304 だけ (白い鍵盤へ行く所)。%s から 15:48、%s から 15:50' % (mmss(KEYS[0][3]), mmss(KEYS[1][3]), mmss(KSPAN[1][1]), mmss(KEYS[2][3]), mmss(KEYS[2][3]), mmss(KEYS[3][3])))
    P_.section(SB[1], 'II. Intermezzo bianco — 白い鍵盤 (15:51・15:52)', '%s から 15:51。白い鍵盤の所 (%s〜%s) にトラック 8 を元の高さで。%s から 15:52 (初めは鍵盤だけ)、%s から白い鍵盤にトラック 8' % (mmss(KEYS[4][3]), mmss(BEDS[1][2]), mmss(BEDS[1][3]), mmss(KEYS[5][3]), mmss(BEDS[2][2])))
    P_.section(SB[2], 'III. Ritorno — A♯ の短音階へ戻る (15:53)', '%s から 15:53。下にトラック 18 (4 半音下げて、A♯ の短音階)。トラック 18 の終わりの和音と一緒に、%s に閉じる' % (mmss(KEYS[6][3]), mmss(END)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[rid]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

SEC = [['tablet304 の出だし', 8.0, KEYS[0][3]]] + [['%d つ目 (%s)' % (i + 1, KEYS[i][5]), KSPAN[i][0], KSPAN[i][1]] for i in range(2)] + [['  tablet304 だけ (白い鍵盤へ行く所)', KSPAN[1][1], KSPAN[2][0]]] \
    + [['%d つ目 (%s)' % (i + 1, KEYS[i][5]), KSPAN[i][0], KSPAN[i][1]] for i in range(2, 7)]
PAIRS = [[max(a, ka), min(b, kb)] for name, rid, a, b, semis, off0, fi, fo, tail in BEDS for ka, kb in KSPAN if min(b if tail is None else tail, kb) - max(a, ka) > 4.0]
PAIRS = [[a, min(b, 400.0) if a < 400 else b] for a, b in PAIRS]
AM = [10, 0, 1, 3, 5, 6, 8]; WH = [0, 2, 4, 5, 7, 9, 11]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXXI · Sette fogli',
        'subtitle': '12/02 の 7 つの録音を、tablet304 とトラック 8・18 に重ねる。弾いた順に、鍵盤が表。♩=60',
        'footer': ['表は 12/02 の 15:44〜15:53 に弾いた 7 つの録音 (そのまま)。下は tablet304 (A♯ の短音階)、白い鍵盤の所はトラック 8 (元の高さ)、終わりはトラック 18 (4 半音下げて)。',
                   '比: 鍵盤が 4、下が 1。約 8 秒ごとに量って、下のつまみを決める。黒と白が混ざる所は、鍵盤だけ。',
                   '速さも高さも、鍵盤はそのまま。楽器は何も加えない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': 0.25, 'hi': 2.0, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'end': END, 'tapes': [[a, b] for a, b in KSPAN],
                 'pairspans': PAIRS, 'windows': WINS, 'sections': SEC,
                 'views': [['初め', 6, 30], ['1 → 2 つ目', int(KSPAN[0][1] - 8), int(KSPAN[0][1] + 16)], ['4 → 5 つ目', int(KSPAN[3][1] - 12), int(KSPAN[3][1] + 12)], ['5 → 6 つ目', int(KSPAN[4][1] - 12), int(KSPAN[4][1] + 12)], ['6 → 7 つ目', int(KSPAN[5][1] - 12), int(KSPAN[5][1] + 12)], ['終わり', int(END - 20), int(END + 6)]],
                 'profiles': [['曲の全部', 'mix', [[8.0, END]]]],
                 'scales': [['%d つ目 (%s) の鍵盤' % (i + 1, KEYS[i][5]), 'K', [[KSPAN[i][0], KSPAN[i][1]]], AM, 'A♯ の短音階'] for i in (0, 1, 2, 3, 6)]
                           + [['5 つ目の白い鍵盤の所 (鍵盤)', 'K', [[BEDS[1][2], BEDS[1][3]]], WH, '白い鍵盤'], ['5 つ目の白い鍵盤の所 (トラック 8)', 'T8', [[BEDS[1][2] + 3, BEDS[1][3] - 3]], WH, '白い鍵盤'],
                              ['6 つ目の白い鍵盤の所 (鍵盤)', 'K', [[BEDS[2][2], KSPAN[5][1]]], WH, '白い鍵盤'], ['6 つ目の白い鍵盤の所 (トラック 8)', 'T8', [[BEDS[2][2] + 3, BEDS[2][3] - 3]], WH, '白い鍵盤'],
                              ['tablet304 (1〜2 つ目の下)', 'T304', [[KSPAN[0][0], KSPAN[1][1]]], AM, 'A♯ の短音階'], ['tablet304 (3〜4 つ目の下)', 'T304', [[KSPAN[2][0], 400.0]], AM, 'A♯ の短音階'],
                              ['トラック 18 (7 つ目の下)', 'T18', [[KSPAN[6][0], KEYS[6][3] + 84.5]], AM, 'A♯ の短音階']]}}

if __name__ == '__main__':
    compose.main(OUT, seed=321, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 鍵盤 %s | 終わり %.1f | 段落 %s' % (' '.join('%.1f〜%.1f' % sp for sp in KSPAN), END, SB))
    print('下の区間: ' + ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f 秒から)' % (n, a, b, s, o) for n, _, a, b, s, o, *_ in BEDS))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
