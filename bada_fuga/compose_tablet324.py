#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXIV · Due fogli (tablet319 に、12/02 の 2 つの録音を重ねる — 弾いた順に、鍵盤が表。白い鍵盤の所では、眠りの曲が半音下がる)
  届いたもの: `tablet319.mp4` (CCCXIX · Sonnifero in Sol bemolle、眠りへ導く曲、G♭ の長音階)、`20261202_155357.mp3` (12/02 15:53、1 分 39 秒)、`20261202_164010.mp3` (12/02 16:40、8 分 22 秒。新しい)
  依頼: 「重ねてください」
  読み方 (こちらの判断):
    「重ねる」= 2 つの鍵盤の録音を表 (聞こえる側) に、tablet319 を下に。録音は弾いた順 (15:53 → 16:40)。速さも高さも変えない
      2 つの録音を続けると 9 分 53 秒。tablet319 の音 (10 分 4 秒) と、ほぼ同じ長さになる。tablet319 は初めから終わりまで、そのまま回す
      録音の頭の無音 (3.4 秒・4.4 秒) は使わない。15:53 の終わりは急に切れているので、2 秒で消す
    16:40 の録音は、途中で白い鍵盤へ行く (量った): 録音の 228〜330 秒は白い鍵盤が 9 割以上。458〜476 秒も白い鍵盤
      白い鍵盤は、黒い鍵盤の半音下。長い方 (102 秒) では、tablet319 の同じテープを 1 半音下げて回す (G♭ の長音階 → ヘ長調)。ヘ長調のシ♭だけは白い鍵盤に無いので、
        その音 (元のシ) を 18 dB 下げた写しを使う (白い鍵盤の 6 音だけになる)。CCCIV で、裏のトラックを半音下げたのと同じ考え方
      短い方 (18 秒) では、tablet319 を深くひそめる (0.2 倍)。テープは回したまま
    比: 鍵盤が 4、下が 1 (6 dB 下)。約 8 秒の窓ごとに量って、下のつまみを決める。鍵盤がとても小さい所でも、下は「鍵盤の平均 − 15 dB」より下げない (静かな穴を空けない)
  使い方: python compose_tablet324.py <wav のフォルダ> <chords324.json (analyze_chords.py の出力)> [score_tablet324.json]
    wav のフォルダ: r155357.wav・r164010.wav (届いた mp3 をそのまま wav に)、tablet319.wav (tablet319.mp4 の音)、t319_w.wav (scala.py で tablet319.wav の 11 を 18 dB 下げたもの)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet324.json'
E = lambda k, v: float(os.environ.get(k, v))
GKEY = E('GKEY', '0.28')                                    # 鍵盤 (表)。そのまま、つまみは動かさない
GK = E('GK', '0.14')                                        # 下 (tablet319) のつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 鍵盤が 4、下が 1 (エネルギーで; 6 dB)
SOLO = E('SOLO', '3.0')                                     # 鍵盤が休む所: 下は、鍵盤の平均の 3 dB 下
FLOOR = E('FLOOR', '10.0')                                  # 鍵盤がとても小さい所でも、下は「鍵盤の平均 − 16 dB」より下げない
LO, HI = E('LO', '0.18'), E('HI', '2.8')                    # つまみの限り (−15〜+9 dB)。tablet319 は後ろへ行くほど小さくなる曲なので、上の限りを広げる (眠りへ降りた分を戻すだけ)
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
KEYS = [('r155357', 3.35, 98.80, 12.0, 2.0, '15:53'), ('r164010', 4.40, 502.20, 112.0, 1.0, '16:40')]
ksong = lambda k, f: KEYS[k][3] + (f - KEYS[k][1])           # k 番目の録音の f 秒が来る、曲の秒
W0, W1 = ksong(1, 228.0), ksong(1, 330.0)                    # 16:40 の録音が白い鍵盤で弾く所 (録音の 228〜330 秒)
V0, V1 = ksong(1, 458.0), ksong(1, 476.0)                    # もう 1 度、白い鍵盤へ行く短い所 (録音の 458〜476 秒)
# 窓を切るための、鍵盤の区間: (始まり, 終わり, 終わりを消す時間)。16:40 の録音は、黒い鍵盤と白い鍵盤の境目で分ける
KSPAN = [(KEYS[0][3], KEYS[0][3] + (KEYS[0][2] - KEYS[0][1]), KEYS[0][4]), (KEYS[1][3], ksong(1, 226.5), 0.0), (W0, W1, 0.0), (W1, V0, 0.0), (V0, V1, 0.0), (V1, ksong(1, KEYS[1][2]), KEYS[1][4])]
KFULL = [(t, t + (e - o)) for _, o, e, t, _, _ in KEYS]      # 曲の中で、鍵盤が鳴っている所 (録音ごと)
RAW = {'t319_w': 'tablet319'}                                # ふるいの写し → 元の録音 (和音の読み取り・画面の波形用)
CFW = E('CFW', '0.976')                                       # 白い鍵盤用の写しの大きさ (元に対して)
# 下: (段の名前, 録音, 曲の始まり, 曲の終わり, 移す半音, 録音の始まり, 入りの時間, 消える時間, ここから先は量らない (自分の消え方に任せる) 曲の秒)
#   tablet319 は、曲の秒 = 元の秒 でそのまま回す。白い鍵盤の所だけ、同じテープを 1 半音下げて、シ♭になる音 (元のシ) を外した写しで回す
BEDS = [('T319', 'tablet319', 8.0, W0 - 0.5, 0, 8.0, 0.5, 2.0, None),
        ('TW', 't319_w', W0 - 2.0, W1 + 1.0, -1, W0 - 2.0, 2.0, 2.0, None),
        ('T319', 'tablet319', W1 - 1.0, 620.0, 0, W1 - 1.0, 2.0, 3.0, 598.0)]
BNAMES = ['T319', 'TW']
KN = json.loads(os.environ.get('KN', '{"T319":[2.8,1.056,1.413,1.146,1.03,1.55,0.807,1.003,0.697,0.748,1.069,0.834,1.0,0.18,0.18,0.199,0.181,0.18,0.413,0.18,0.18,0.195,0.18,0.18,0.297,0.743,0.625,0.587,0.537,0.18,0.437,0.792,1.086,0.829,1.315,1.198,0.959,0.309,0.358,0.332,0.294,1.982,1.994,2.051,2.039,1.792,2.491,2.178,1.64,1.72,1.431,1.483,2.163,2.189,2.284,1.944,1.227,1.0,1.0,1.861,2.551,2.552,2.552,2.552],"TW":[0.446,1.021,1.565,1.542,1.51,2.233,1.66,2.071,0.279,0.819,1.28,2.53,1.892]}'))                 # 下のつまみ: 段ごとに、窓の順
KHUSH = json.loads(os.environ.get('KHUSH', '{"T319":[16,17,18,21,57,58],"TW":[3,4]}'))           # 息をひそめる窓 (段の名前 → 窓の番号)。4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
KDEEP = json.loads(os.environ.get('KDEEP', '{"T319":[57,58]}'))          # 深くひそめる窓: 鍵盤が短く白い鍵盤へ行く所。さらに 0.4 倍 (合わせて 0.2 倍)
DEEPX = E('DEEPX', '0.4')
COLK = [(200, 235, 200), (245, 215, 170)]
COLB = {'T319': (170, 165, 215), 'TW': (235, 235, 215)}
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
    ks = [(max(ka, a), min(kb, b if tail is None else min(b, tail))) for ka, kb, _ in KSPAN]; ks = [(ka, kb) for ka, kb in ks if kb - ka > 1.0]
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
KFOUT = {i: KSPAN[i][2] for i in range(len(KSPAN))}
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
        out.append(play(rid, s, GK * (CFW if name == 'TW' else 1.0) * kn[j] * (DEEPX if j in deep else 1.0), semis, off0 + (s - a) * r, (e - s) * r, 1 if name == 'T319' else 2, COLB[name], '', name, fin=f_in * r, fout=f_out * r))
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        if kind[j] == 'pair' or (kind[j] == 'fixed' and ks):
            k = [i for i, sp in enumerate(KSPAN) if abs(sp[0] - ks[0]) < 1e-6 or (sp[0] <= ks[0] < sp[1])][0]
            b0 = max(b0, ks[0] + 0.3); b1 = min(b1, ks[1] - max(KFOUT[k], 0.3))            # 鍵盤が鳴っている所だけで量る (消えていく所は除く)
            if b1 - b0 < 1.5 and kind[j] == 'pair': kind[j] = 'lift'; b0, b1 = wa + XF / 2, wb - XF / 2
        wins.append([name, round(wa, 3), round(wb, 3), round(b0, 3), round(max(b1, b0 + 0.5), 3), kn[j], kind[j], SOLO if kind[j] == 'solo' else RATIO])
    return out, wins

KL = []
for i, (rid, o, e, t, fo, nm) in enumerate(KEYS):
    KL += shade(rid, [play(rid, t - LEAD, GKEY, 0, o - LEAD, (e - o) + LEAD, 0, COLK[i], '12/02 %s — そのまま (%d つ目)' % (nm, i + 1), 'K', fin=0.2, fout=fo)])
BL = []; WINS = []; cnt = {}
BTAG = {'T319': 'tablet319 — そのまま (G♭ の長音階)。鍵盤が 4、下が 1', 'TW': 'tablet319 を 1 半音下げて、シ♭を外す (白い鍵盤だけになる)。鍵盤が 4、下が 1'}
for name, rid, a, b, semis, off0, fi, fo, tail in BEDS:
    cl, ws = bed(name, rid, a, b, semis, off0, fi, fo, tail, cnt.get(name, 0)); first = cnt.get(name, 0) == 0; cnt[name] = cnt.get(name, 0) + len(ws)
    if first: cl[0]['tag'] = BTAG[name]
    BL += shade(RAW.get(rid, rid), cl); WINS += ws
PLAYS = KL + BL
K_END = KFULL[-1][1]
END = max(K_END, 614.0)                                      # tablet319 の音は 614 秒あたりで消える
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 6.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(KEYS[1][3]), bar(W0), bar(W1), bar(V0)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    for (rid, o, e, t, fo, nm), (ka, kb) in zip(KEYS, KFULL):
        if ka <= q < kb: c = CH[rid]; return tr(c['chords'][min(int((o + q - ka) / c['win']), len(c['chords']) - 1)], 0)
    for name, rid, a, b, semis, off0, fi, fo, tail in BEDS:
        if a <= q < b: c = CH[RAW.get(rid, rid)]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], semis)
    return 'Bbm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Primo foglio — 15:53 の録音 (♩=60)', '初めの 2 小節は無音。2 小節から tablet319 (眠りの曲、そのまま)。%s から 15:53 の録音' % mmss(KEYS[0][3]))
    P_.section(SB[1], 'II. Secondo foglio — 16:40 の録音', '%s から 16:40 の録音 (8 分 18 秒)。静かに始まり、%s あたりから大きくなる' % (mmss(KEYS[1][3]), mmss(ksong(1, 100.0))))
    P_.section(SB[2], 'III. Bianco — 白い鍵盤', '%s から、鍵盤が白い鍵盤へ。tablet319 は、同じテープを 1 半音下げて、白い鍵盤だけの音にする' % mmss(W0))
    P_.section(SB[3], 'IV. Ritorno — 黒い鍵盤へ戻る', '%s から、鍵盤が黒い鍵盤へ戻る。tablet319 も元の高さに戻る' % mmss(W1))
    P_.section(SB[4], 'V. Fine — 眠りの曲と一緒に終わる', '%s〜%s は鍵盤がもう 1 度白い鍵盤へ (tablet319 は深くひそめる)。tablet319 が消えていく中で、鍵盤が %s に終わる' % (mmss(V0), mmss(V1), mmss(K_END)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[RAW.get(rid, rid)]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

SEC = [['tablet319 の出だし', 8.0, KEYS[0][3]], ['1 つ目 (15:53)', KFULL[0][0], KFULL[0][1]], ['2 つ目の静かな初め', KEYS[1][3], ksong(1, 100.0)], ['2 つ目 黒い鍵盤', ksong(1, 100.0), ksong(1, 226.5)],
       ['2 つ目 白い鍵盤', W0, W1], ['2 つ目 黒い鍵盤へ戻る', W1, V0], ['2 つ目 白い鍵盤 (短く)', V0, V1], ['2 つ目 終わり', V1, K_END]]
PAIRS = [[KFULL[0][0], KFULL[0][1]], [KEYS[1][3], ksong(1, 226.5)], [W0, W1], [W1, V0], [V1, 598.0]]
GM = [6, 8, 10, 11, 1, 3, 5]; WH = [0, 2, 4, 5, 7, 9, 11]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXXIV · Due fogli',
        'subtitle': 'tablet319 (眠りの曲) に、12/02 の 2 つの録音を重ねる。弾いた順に、鍵盤が表。♩=60',
        'footer': ['表は 12/02 の 15:53 と 16:40 に弾いた 2 つの録音 (そのまま)。下は tablet319 (G♭ の長音階)。',
                   '鍵盤が白い鍵盤へ行く所では、tablet319 を 1 半音下げて、シ♭を外す (白い鍵盤だけになる)。比: 鍵盤が 4、下が 1。約 8 秒ごとに量る。',
                   '速さも高さも、鍵盤はそのまま。楽器は何も加えない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': LO, 'hi': HI, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'end': END, 'tapes': [[ksong(0, 3.35), KFULL[0][1]], [ksong(1, 100.0), K_END]],
                 'pairspans': PAIRS, 'windows': WINS, 'sections': SEC,
                 'views': [['初め', 6, 30], ['1 → 2 つ目', int(KFULL[0][1] - 8), int(KFULL[0][1] + 16)], ['白い鍵盤へ', int(W0 - 12), int(W0 + 12)], ['黒い鍵盤へ戻る', int(W1 - 12), int(W1 + 12)], ['短い白い鍵盤', int(V0 - 8), int(V0 + 16)], ['終わり', int(K_END - 20), int(K_END + 8)]],
                 'profiles': [['曲の全部', 'mix', [[8.0, END]]]],
                 'scales': [['1 つ目 (15:53) の鍵盤', 'K', [[KFULL[0][0], KFULL[0][1]]], GM, 'G♭ の長音階'], ['2 つ目の黒い鍵盤の所 (初め〜)', 'K', [[KEYS[1][3], ksong(1, 224.0)]], GM, 'G♭ の長音階'],
                            ['2 つ目の白い鍵盤の所 (鍵盤)', 'K', [[W0, W1]], WH, '白い鍵盤'], ['2 つ目の白い鍵盤の所 (下)', 'TW', [[W0 + 1, W1 - 1]], WH, '白い鍵盤'],
                            ['2 つ目の黒い鍵盤へ戻った所 (鍵盤)', 'K', [[W1 + 2, V0]], GM, 'G♭ の長音階'], ['下の tablet319 (黒い鍵盤の所)', 'T319', [[12.0, W0 - 4], [W1 + 2, V0]], GM, 'G♭ の長音階']]}}

if __name__ == '__main__':
    compose.main(OUT, seed=324, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 鍵盤 %s | 白い鍵盤 %.1f〜%.1f、%.1f〜%.1f | 終わり %.1f | 段落 %s' % (' '.join('%.1f〜%.1f' % sp for sp in KFULL), W0, W1, V0, V1, END, SB))
    print('下の区間: ' + ' / '.join('%s %.1f〜%.1f (%+d, 元の %.1f 秒から)' % (n, a, b, s, o) for n, _, a, b, s, o, *_ in BEDS))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
