#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXVIII · La grande ricetta, in due scale (CCCXVII に A♯ の音階も混ぜる — トラック 14・18 と土台は G♭、トラック 8 とオーケストラ (12/02) は A♯)
  届いたもの: `20261202_141515.mp3`・`20261202_141951.mp3`・`20261202_142343.mp3` (12/02 の 3 録音、どれも G♭ の長音階)、`tablet310.mp4` (CCCX — G♭ で統合したレクイエム、15 分 47 秒)、
    `14 トラック 14.wma`・`08 トラック 8.wma`・`18 トラック 18.wma` (前と同じ CD)、`tablet233_voce_sola.mp3` (calma の声、前と同じ; 話すのは 5.4〜195.7 秒)
  依頼: 「トラック 14,8,18 を全面になって、233 の声をメインに、20261202 をオーケストラの調合に、全部を薬剤調合してください」
  読み方 (こちらの判断):
    依頼「A♯も混ぜてください」: CCCXVII は全部 G♭ だった。今回は 2 つの音階を混ぜる — トラック 14・18 と土台 tablet310 は G♭ の長音階、トラック 8 とオーケストラ (12/02) は A♯ の短音階。G♭ と A♯ は 7 つのうち 6 つが同じ音 (違うのは G♭ のシ = C♭ と A♯ のド)。録音を音階ごとに前もって scala.py でふるう。声は音階を持たない (そのまま)
    役: ・233 の声 = 主役。乾いた声のまま、声と曲を 4 対 1 で結ぶ (CCCIX・CCCX と同じ bond。声のいる間、曲の言葉の帯域は声の 6 dB 下を超えない)
        ・トラック 14・8・18 = 全面に。前の面 (表) で、順に替わりながら、曲の全体に鳴る (G♭ へ移す: 14 を +2、8 を −6、18 を +1)
        ・12/02 の 3 録音 = オーケストラ。表の下に、順に替わりながら重ねる (G♭ のまま、+0)
        ・tablet310 = 土台。薄い霧のように、ずっと下で鳴る (G♭ のまま。すでに統合済みなので、そのまま)
    「薬剤調合」= 量る、ふるう (G♭ の音階のふるい)、決まった比で混ぜる (声 4 対 曲 1、表 4 対 土台・オーケストラ 1)、確かめる
  使い方: python compose_tablet317.py <wav のフォルダ> <chords317.json (analyze_chords.py の出力)> [score_tablet317.json]
    wav のフォルダ: tablet310.wav (tablet310.mp4 の音)、r141515.wav・r141951.wav・r142343.wav (12/02 の録音)、voce233.wav (声)、track14.wav・track08.wav・track18.wav (届いた wma をそのまま wav に)
    録音は音階ごとに前もってふるう (scala.py): track14_G・track18_G = G♭ のふるい、track08_A・r14*_A = A♯ のふるい。tablet310 はそのまま。声にはふるいを掛けない
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet317.json'
E = lambda k, v: float(os.environ.get(k, v))
GT = E('GT', '0.30')                                        # 全面のトラックの音量 (表)
GO = E('GO', '0.17')                                        # オーケストラ (12/02) の音量 (表の下)
GB = E('GB', '0.11')                                        # 土台 tablet310 の音量 (薄い霧)
GV = E('GV', '1.10')                                        # 声の音量 (主役)
HALO = E('HALO', '0.163')                                   # 声を広間の響きにだけ送る量 (CCCX と同じ)
RATIO = E('RATIO', '6.0')                                   # 声と曲の比 (dB): 言葉の帯域で、曲は声の 4 分の 1 のエネルギー (6 dB 下) を超えない
EDGES = [250.0, 4000.0]; DMAX = E('DMAX', '10.0')
TAU_V, TAU_M, TAU_R = E('TAU_V', '1.0'), E('TAU_M', '0.05'), E('TAU_R', '0.25')
B_FIN = E('B_FIN', '1.0'); FIXPEAK = E('FIXPEAK', '1.25')
STOP = [0, 2, 4, 7, 9]                                      # 音階の外の音名 (ド・レ・ミ・ソ・ラ)。G♭ の長音階の残り
S_DEPTH, S_C1, S_C2 = E('S_DEPTH', '18.0'), 30.0, 60.0; S_LO, S_HI = 28, 96
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
RV = 'voce233'; R310 = 'tablet310'
RTK = {'T14': 'track14', 'T8': 'track08', 'T18': 'track18'}
RORC = {'O1': 'r141515', 'O2': 'r141951', 'O3': 'r142343'}      # 元の録音 (画面の波形・和音の読み取り用)
RTK_S = {'T14': 'track14_G', 'T8': 'track08_A', 'T18': 'track18_G'}      # ふるった録音 (14・18 = G♭、8 = A♯)
RORC_S = {'O1': 'r141515_A', 'O2': 'r141951_A', 'O3': 'r142343_A'}       # ふるった録音 (12/02 = A♯)
CFT = {'T14': 0.771, 'T8': 0.915, 'T18': 0.837}; CFO = {'O1': 0.923, 'O2': 0.953, 'O3': 0.916}      # ふるいで小さくなった分 (エネルギーの比) を戻す
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COLV, COL310, COLT, COLO = (255, 214, 150), (190, 185, 215), [(150, 195, 240), (245, 215, 150), (210, 170, 235)], [(170, 225, 190), (170, 215, 205), (185, 220, 180)]
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False, wet=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, faithful=faithful, wet=wet, env=None)
def send(p, k, grp):
    return dict(p, gain=p['gain'] * k, faithful=False, wet=True, tag='', grp=grp, env=None)
def shade(rid, out):
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(q['gain'] for q in out)]
    for q in out: q['env'] = envp
    return out
def run(rid, T0, semis, off0, end, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.3, fout=3.0, rid_shade=None):
    """録音を、曲の T0 秒から続けて回す (semis 半音、速さごと移す)。録音の off0 秒から end 秒まで。marks = [(録音の秒, 倍率, 動かす時間)]"""
    r = RATE(semis); pts = [(off0, m0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2] * r) if nxt else end
        out.append(play(rid, T0 + (o - off0) / r, base * m, semis, o, e - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf * r, fout=(nxt[2] if nxt else fout) * r))
    return shade(rid_shade or rid, out)

# 主役: 233 の声 (乾いた声 faithful + 広間の響きにだけ送る分)。声を包に分けて、曲の全体に散らす (CCCX と同じ考え方。声のいる間、曲を 4 対 1 で結ぶ)
#   包 = (録音の言葉の始まり, 終わり)。短い句はつなぐ。最初の言葉 5.4 秒が 2 小節 = 8 秒に来るようにし、その後は前の包の終わりから GAPV 秒あけて置く
VPACK = [(5.4, 49.4), (51.0, 66.9), (67.3, 81.6), (82.5, 91.5), (92.0, 145.6), (146.0, 163.3), (163.7, 190.8), (191.8, 195.7)]
V_PRE, V_FIN, V_FOUT = 0.30, 0.25, 1.2                      # 言葉の 0.3 秒前から入れる / 入りのフェード / 切り口のフェード
GAPV = E('GAPV', '40.0')                                    # 包と包の間 (曲の秒)
VL = []; SPANS = []; VWSPAN = []; next_word0 = 8.0                 # 最初の言葉が 2 小節 = 8 秒に来るように
for k, (on, we) in enumerate(VPACK):
    last = k == len(VPACK) - 1; off = on - V_PRE; fo = 2.0 if last else V_FOUT; t_song = next_word0 - on; word0 = next_word0; word1 = t_song + we; end = we + fo
    p = play(RV, t_song + off, GV, 0, off, end - off, 0, COLV, ('tablet233 の声 (calma) — 主役、1 包目 (乾いた声のまま。声と曲を 4 対 1 で結ぶ)' if k == 0 else '声 — %d 包目' % (k + 1)), 'V', fin=V_FIN, fout=fo, faithful=True)
    VL += [p, send(p, HALO, 'VH')]; SPANS.append([round(word0 - B_FIN, 3), round(word1 + fo, 3), RATIO, B_FIN, fo]); VWSPAN.append((word0, word1))
    next_word0 = word1 + fo + GAPV                            # 次の包の最初の言葉: 前の言葉の終わり + 切り口 + GAPV 秒
VWORD0, VWORD1 = VWSPAN[0][0], VWSPAN[-1][1]                 # 最初の言葉 / 最後の言葉 (曲の秒)
V_DUR = VWSPAN[-1][1]
# 全面のトラック (表): 14 → 8 → 18、順に替わる。14・18 は G♭、8 は A♯ (A♯ を混ぜる)
T14_A, T14_B = 16.0, 216.0                                  # トラック 14 (+2): 曲の秒
T8_A, T8_B = 216.0, 406.0                                   # トラック 8 (+1): 曲の秒 (元の録音の一部)
T18_A, T18_B = 406.0, 547.0                                 # トラック 18 (+1): 曲の秒
TRK = [('T14', T14_A, T14_B, 2, 0.75), ('T8', T8_A, T8_B, 1, 0.5), ('T18', T18_A, T18_B, 1, 0.75)]
TTAG = {'T14': 'トラック 14 — 2 半音上げて (G♭ の長音階)。全面 (表)', 'T8': 'トラック 8 — 1 半音上げて (A♯ の短音階)。全面 (表)', 'T18': 'トラック 18 — 1 半音上げて (G♭ の長音階)。全面 (表)'}
TKL = []
for nm, a, b, s, o0 in TRK:
    r = RATE(s); end = o0 + (b - a) * r
    TKL += run(RTK_S[nm], a, s, o0, end, GT * CFT[nm], 1, COLT[['T14', 'T8', 'T18'].index(nm)], TTAG[nm], nm, fin=0.5, fout=1.5, rid_shade=RTK[nm])
# オーケストラ (12/02; 表の下): 14:15 → 14:19 → 14:23、順に替わる。A♯ の短音階にふるう (+0。A♯ を混ぜる)
ORC = [('O1', 30.0, 303.0, 0.0), ('O2', 303.0, 436.0, 0.0), ('O3', 436.0, 547.0, 0.0)]      # (段, 曲の始まり, 終わり, 録音の始まり)
OTAG = {'O1': '12/02 14:15 — オーケストラ (A♯ の短音階)', 'O2': '12/02 14:19 — オーケストラ (A♯ の短音階)', 'O3': '12/02 14:23 — オーケストラ (A♯ の短音階)'}
OL = []
for nm, a, b, o0 in ORC:
    end = o0 + (b - a)
    OL += run(RORC_S[nm], a, 0, o0, end, GO * CFO[nm], 2, COLO[['O1', 'O2', 'O3'].index(nm)], OTAG[nm], nm, fin=1.0, fout=2.0, rid_shade=RORC[nm])
# 土台: tablet310 (薄い霧)。すでに G♭ で統合済み。曲の 8 秒から
B_A, B_B = 8.0, 547.0
BL = run(R310, B_A, 0, 0.0, (B_B - B_A), GB, 3, COL310, 'tablet310 — 土台 (G♭ の長音階で統合した曲、薄く)', 'B310', fin=1.0, fout=4.0)
PLAYS = VL + TKL + OL + BL
END = 547.0
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 6.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T14_A), bar(T8_A), bar(T18_A)]
# 和音の表示: 表のトラックの読み取りを、移した分だけ動かす。トラックの無い所は tablet310
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    for nm, a, b, s, o0 in TRK:
        if a <= q < b:
            c = CH[RTK[nm]]; return tr(c['chords'][min(int((o0 + (q - a) * RATE(s)) / c['win']), len(c['chords']) - 1)], s)
    c = CH[R310]
    if B_A <= q < B_B: return tr(c['chords'][min(int((q - B_A) / c['win']), len(c['chords']) - 1)], 0)
    return 'Ebm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. La voce — 233 の声が主役 (♩=60)', '初めの 2 小節は無音。%s (2 小節) から声。%s から全面のトラック 14 (G♭)。土台 tablet310 (G♭) が下に' % (mmss(VWORD0), mmss(T14_A)))
    P_.section(SB[1], 'II. In La diesis — トラック 8 に替わる (A♯)', '%s から全面がトラック 8 (1 半音上げて、A♯ の短音階)。オーケストラ (12/02) も A♯。声は %s まで' % (mmss(T8_A), mmss(VWORD1)))
    P_.section(SB[2], 'III. Orchestra — トラック 18 に替わる (G♭)', '%s から全面がトラック 18 (G♭)。オーケストラ (12/02) は A♯ のまま。2 つの音階が重なる' % mmss(T18_A))
    P_.section(SB[3], 'IV. In paradisum', '%s からトラック 18 の終わり。tablet310 の土台とオーケストラが残って消える' % mmss(T18_A + 100))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'],
            **(dict(faithful=True) if p['faithful'] else {}), **(dict(wet_only=True) if p['wet'] else {}), **kw)

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'bond': dict(spans=SPANS, edges=EDGES, dmax_db=DMAX, tau_v=TAU_V, tau_m=TAU_M, tau_r=TAU_R),
        'title': 'Requiem BADA — CCCXVIII · La grande ricetta, in due scale',
        'subtitle': 'CCCXVII に A♯ を混ぜる。14・18・土台は G♭、8・オーケストラは A♯。声が主役。♩=60',
        'footer': ['233 の声が主役 (乾いた声のまま、声と曲を 4 対 1 で結ぶ)。トラック 14・8・18 が全面 (表)、12/02 の録音がオーケストラ、tablet310 が土台。',
                   '2 つの音階: トラック 14・18 と土台は G♭ の長音階、トラック 8 とオーケストラは A♯ の短音階。音階ごとにふるって (外の音を 18 dB 下げて) 混ぜる。音の高さも速さも変えない。',
                   '楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'voice_ratio_db': RATIO, 'gt': GT, 'go': GO, 'gb': GB, 'gv': GV, 'tracks': [[nm, a, b, s, ('G' if nm in ('T14','T18') else 'A')] for nm, a, b, s, _ in TRK], 'orc': [[nm, a, b, 'A'] for nm, a, b, _ in ORC], 'base': [B_A, B_B, 'G'], 'vwords': [VWORD0, VWORD1], 'end': END}}
if os.environ.get('BOND', '1') == '0': del META['bond']
# 音階のふるいは録音に前もって掛けた (global scale meta は使わない)

if __name__ == '__main__':
    compose.main(OUT, seed=318, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'bond', bool(d['meta'].get('bond')), 'scale', bool(d['meta'].get('scale')),
          '| 声 %d 包 %.1f〜%.1f | トラック %s | オーケストラ %s | 土台 %.0f〜%.0f | 段落 %s' % (len(VPACK), VWORD0, VWORD1, ' '.join('%s %.0f〜%.0f(%+d)' % (nm, a, b, s) for nm, a, b, s, _ in TRK), ' '.join('%s %.0f〜%.0f' % (nm, a, b) for nm, a, b, _ in ORC), B_A, B_B, SB))
    print('声の包 (曲の秒): ' + ' '.join('%d:%.0f〜%.0f' % (k + 1, a, b) for k, (a, b) in enumerate(VWSPAN)))
    for k, e in enumerate(d['extras']):
        if e['grp'][0] in 'TVOB' or e['tag']: print('  %3d %7.2f-%7.2f s g %.3f sem %+d off %6.1f  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['grp'], e['tag'][:40]))
