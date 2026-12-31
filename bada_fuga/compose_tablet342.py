#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXLII · Chitarra e orchestra (ギターの録音を旋律に、トラック 8 を下に、tablet332 を生演奏ふうのオーケストラにして重ねる。全部を G = 195 Hz の調律で)
  依頼: 「上の guitar の音をトラック 8 のメロディにして、tablet332 を、このメロディにオーケストラの演奏されたライブ調にして、曲を G195 の周波数領域で曲を作ってください。」
  読み方 (どれも、こちらの判断。聞き返さずに進めた):
    「上の guitar の音をトラック 8 のメロディにして」= CCCXLI のギターの 6 つの録音を、この曲の旋律にする。トラック 8 を、その旋律の下に敷く
      (トラック 8 は、もともと イ短調。ギターのホ短調に合わせて、5 半音下げる = テープで 0.742 倍)
    「tablet332 を、このメロディにオーケストラの演奏されたライブ調にして」= tablet332 (賛美歌とキルト音楽のミックス) を、生演奏のオーケストラの色にして、旋律の下の土台にする
      作り方: 3 半音下げて (変ロ短調 → ト短調。G を芯にする)、高い所を落として暖かくし、左右を広げ、コンサートホールの響きを足す。楽器は何も加えない。録音そのものを変えただけ
    「曲を G195 の周波数領域で」= 全部を、鍵盤の 3 番目の G (G3) = 195.00 Hz の調律に置く (A440 の格子より 8.84 セント低い。A4 = 437.76 Hz。CCCXXXV の G195 と同じ)
      ギターは +40 セント高いので、テープで約 −0.48 半音。トラック 8 は −5.1284 半音 (4 度下 + 格子)。tablet332 は −3 半音 + 格子。ト短調のオーケストラが、G = 195 Hz を芯にする
    調の確かめ: ギター = ホ短調 / ト長調。トラック 8 = イ短調 → ホ短調。tablet332 = 変ロ短調 → ト短調。重なりの濁りの指数は、tablet332 をどの高さにしても変わらなかった (0.036 前後。ギター単体 0.040 より低い)
  楽器は何も加えない。これは音楽で、薬ではない

  MODE=orch (はじめの版): ギターの 6 つの録音が旋律。トラック 8 は旋律の下に低く。オーケストラが土台
  MODE=decor (飾りの版): トラック 8 を旋律にして前に出す。ギターは短い断片の飾り (フィオリトゥーラ) にして、旋律の上にちらす。オーケストラが土台
      トラック 8 を旋律にすると、full track の高い音が金属になるので、約 1.4 kHz より上を落として暗くした (t8_mel.wav)
      和音は、旋律になったトラック 8 から読む (chords342t8.json)

  形 (♩=60、1 小節 = 4 秒):
    orch:  0:08 からオーケストラ。0:32 からギターの旋律が 6 録音で順に。2:30 からトラック 8 が下に。5:24 からオーケストラが残る
    decor: 0:08 からオーケストラ。0:24 からトラック 8 が旋律として入り、ギターの飾りがちらつく。終わりにオーケストラが残る
  使い方: python compose_tablet342.py <wav のフォルダ> <chords342.json> [score_tablet342.json]
    環境変数: MODE (orch / decor)、GG (ギターのつまみ)、BEDG (オーケストラ)、T8 (トラック 8)、WET (ギターの響き送り)、FIXPEAK、END_T
      decor では GDEC (飾りギターのつまみ)、T8MEL (旋律トラック 8)、DECWET (飾りの響き)
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet342.json'
E = lambda k, v: float(os.environ.get(k, v))
MODE = os.environ.get('MODE', 'orch')
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP)) if os.path.exists(CHP) else {}
CH8P = os.path.join(os.path.dirname(os.path.abspath(CHP)), 'chords342t8.json')
CH8 = json.load(open(CH8P)) if os.path.exists(CH8P) else {}
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
mmss = lambda t: '%d:%02d' % (int(t + 1e-6) // 60, int(t + 1e-6) % 60)
WET = E('WET', '0.5')

PLAYS = []; LEAD = []
def gtr(rid, s0, s1, t, gain, pan, grp, fin=0.6, fout=1.8, lead=True, wet=None):
    d = s1 - s0
    PLAYS.append(dict(rid=rid, t=t, d=d, off=s0, gain=gain, pan=pan, grp=grp, fin=fin, fout=fout, kind='g', wet=(WET if wet is None else wet)))
    if lead: LEAD.append((t, t + d, rid, s0, 1.0, False, s1))
    return t + d
def lay(rid, off, t0, t1, gain, grp, kind, fin=6.0, fout=10.0, pan=None, wet=0.0):
    PLAYS.append(dict(rid=rid, t=t0, d=t1 - t0, off=off, gain=gain, pan=pan, grp=grp, fin=fin, fout=fout, kind=kind, wet=wet))

T0 = 8.0                                                        # 初めの音 (2 小節の無音のあと)
GG = E('GG', '1.0')
END_T = float(E('END_T', '360.0'))
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]

if MODE == 'orch':
    # ---- ギターの旋律: 6 つの録音を順に。ホ短調 / ト長調。少しずつ重ねる
    G1 = gtr('g2141_g', 14.0, 51.0,  32.0, 1.00 * GG, -0.10, 'G1')   # 0:32〜1:09
    G2 = gtr('g2143_g',  2.0, 52.0,  66.0, 1.00 * GG,  0.10, 'G2')   # 1:06〜1:56
    G3 = gtr('g2145_g', 13.0, 68.0, 112.0, 1.02 * GG, -0.10, 'G3')   # 1:52〜2:47
    G4 = gtr('g2149_g',  4.0, 64.0, 164.0, 1.05 * GG,  0.10, 'G4')   # 2:44〜3:44
    G5 = gtr('g2148_g',  3.0, 51.0, 224.0, 1.00 * GG, -0.10, 'G5')   # 3:44〜4:32
    G6 = gtr('g2151_g',  1.0, 53.0, 272.0, 1.00 * GG,  0.00, 'G6')   # 4:32〜5:24
    MEL_END = G6
    # ---- トラック 8: 旋律の下に、低く小さく (4 度下 + 格子)。真ん中あたりで重なる
    T8 = E('T8', '0.30')
    lay('t8_g', 40.0, 150.0, 290.0, T8, 'T8', 'n', fin=10.0, fout=16.0, wet=0.22)
    # ---- オーケストラ (tablet332): 全体の土台。G を芯に、ホールの響きで
    BEDG = E('BEDG', '0.46')
    lay('t332_orch', 30.0, T0, END_T - 2.0, BEDG, 'BED', 'bed', fin=2.5, fout=9.0)
    bar = lambda t: int(t // 4)
    SB = [0, bar(32.0), bar(150.0), bar(224.0), bar(MEL_END)]
    SECTIONS = [(SB[0], 'Preludio — l\'orchestra sul G', '初めの 2 小節は無音。%s から、tablet332 を生演奏ふうのオーケストラにして、G の上に広げる' % mmss(T0)),
                (SB[1], 'La chitarra canta — canto I', '%s から、ギターの 6 つの録音 (12/29 21:41〜) を旋律にして、順に歌う。ホ短調 / ト長調' % mmss(32.0)),
                (SB[2], 'Con la traccia 8', '%s から、トラック 8 を 4 度下げて、旋律の下に低く重ねる' % mmss(150.0)),
                (SB[3], 'Canto II', '%s から、ギターの旋律が続く。オーケストラがふくらむ' % mmss(224.0)),
                (SB[4], 'Coda — l\'orchestra', '%s から、ギターが終わり、オーケストラ (tablet332) が残って閉じる' % mmss(MEL_END))]
    REC_TAGS = [[T0, 32.0, 'tablet332 (賛美歌とキルト) を 3 半音下げた、生演奏ふうのオーケストラ'],
                [32.0, 150.0, 'ギターの旋律 (12/29 21:41〜) ＋ オーケストラ'],
                [150.0, 290.0, 'ギターの旋律 ＋ トラック 8 (4 度下) ＋ オーケストラ'],
                [290.0, MEL_END, 'ギターの旋律 ＋ オーケストラ'],
                [MEL_END, END_T, 'オーケストラ (tablet332) が残る']]
    SEC = [['Preludio', T0, 32.0], ['Canto I', 32.0, 150.0], ['Traccia 8', 150.0, 224.0], ['Canto II', 224.0, MEL_END], ['Coda', MEL_END, END_T]]
    TITLE = 'Requiem BADA — CCCXLII · Chitarra e orchestra'
    SUBTITLE = 'ギターの旋律に、tablet332 を生演奏ふうのオーケストラにして重ねる。G = 195 Hz の調律。♩=60'
    FOOTER = ['CCCXLI のギターの 6 つの録音を旋律にして、トラック 8 を 4 度下げて下に、tablet332 (賛美歌とキルト音楽) を 3 半音下げて生演奏ふうのオーケストラにした。全部を G3 = 195.00 Hz の調律 (A4 = 437.76 Hz) に置いた。',
              '楽器は何も加えない。tablet332 は、高い所を落として暖かくし、左右を広げ、ホールの響きを足しただけ。これは音楽で、薬ではない。']
else:  # MODE == 'decor' — 飾りの版: トラック 8 を旋律に、ギターを飾りに
    T8MEL = E('T8MEL', '0.62')
    T8_IN, T8_OFF = 24.0, 4.0
    T8_OUT = END_T - 8.0
    lay('t8_mel', T8_OFF, T8_IN, T8_OUT, T8MEL, 'T8', 'bed', fin=3.0, fout=10.0, wet=E('T8WET', '0.14'))
    MEL_END = T8_OUT
    # ---- ギターの飾り (フィオリトゥーラ): 短い断片を、旋律の上にちらす。ホ短調 / ト長調
    GDEC = E('GDEC', '0.32'); DECWET = E('DECWET', '0.5')
    DECOS = [('g2141_g', 20.0, 24.5,  40.0, -0.28), ('g2143_g', 10.0, 14.5,  74.0,  0.28),
             ('g2145_g', 30.0, 34.5, 106.0, -0.24), ('g2149_g', 20.0, 25.0, 138.0,  0.26),
             ('g2148_g', 10.0, 14.0, 170.0, -0.28), ('g2151_g', 15.0, 19.5, 202.0,  0.24),
             ('g2141_g', 30.0, 34.5, 234.0, -0.26), ('g2143_g', 30.0, 35.0, 266.0,  0.28),
             ('g2145_g', 45.0, 49.5, 298.0, -0.24), ('g2149_g', 40.0, 44.5, 330.0,  0.26)]
    for rid, s0, s1, t, pan in DECOS:
        gtr(rid, s0, s1, t, GDEC, pan, 'DEC', fin=0.4, fout=1.6, lead=False, wet=DECWET)
    # ---- オーケストラ (tablet332): 旋律の下の土台。少し小さく
    BEDG = E('BEDG', '0.40')
    lay('t332_orch', 30.0, T0, END_T - 2.0, BEDG, 'BED', 'bed', fin=2.5, fout=9.0)
    bar = lambda t: int(t // 4)
    SB = [0, bar(T8_IN), bar(150.0), bar(260.0), bar(T8_OUT)]
    SECTIONS = [(SB[0], 'Preludio — l\'orchestra sul G', '初めの 2 小節は無音。%s から、tablet332 を生演奏ふうのオーケストラにして、G の上に広げる' % mmss(T0)),
                (SB[1], 'La traccia 8 canta — melodia', '%s から、トラック 8 を 4 度下げて旋律にして前に出す。ホ短調。暗くして金属を抑えた' % mmss(T8_IN)),
                (SB[2], 'Con le fioriture di chitarra', 'ギターの短い断片を飾り (フィオリトゥーラ) にして、旋律の上にちらす'),
                (SB[3], 'Canto II', 'トラック 8 の旋律が続く。オーケストラとギターの飾りがそえる'),
                (SB[4], 'Coda — l\'orchestra', '%s から、旋律が引いて、オーケストラ (tablet332) が残って閉じる' % mmss(T8_OUT))]
    REC_TAGS = [[T0, T8_IN, 'tablet332 (賛美歌とキルト) を 3 半音下げた、生演奏ふうのオーケストラ'],
                [T8_IN, T8_OUT, 'トラック 8 (4 度下) を旋律に ＋ ギターの飾り ＋ オーケストラ'],
                [T8_OUT, END_T, 'オーケストラ (tablet332) が残る']]
    SEC = [['Preludio', T0, T8_IN], ['Melodia (traccia 8)', T8_IN, T8_OUT], ['Coda', T8_OUT, END_T]]
    TITLE = 'Requiem BADA — CCCXLII · Traccia e fioriture'
    SUBTITLE = 'トラック 8 を旋律に、ギターを飾り (フィオリトゥーラ) にして、tablet332 のオーケストラに重ねる。G = 195 Hz の調律。♩=60'
    FOOTER = ['トラック 8 を 4 度下げて旋律にして前に出し、CCCXLI のギターの録音を短い断片の飾りにして上にちらし、tablet332 (賛美歌とキルト音楽) を 3 半音下げて生演奏ふうのオーケストラにして土台にした。全部を G3 = 195.00 Hz の調律 (A4 = 437.76 Hz) に置いた。',
              '楽器は何も加えない。トラック 8 は、旋律にするために高い所を落として暗くした。これは音楽で、薬ではない。']

END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))

def harm_at(q):
    """画面の和音: orch では鳴っているギターの旋律から、decor では旋律になったトラック 8 から読む"""
    if MODE == 'decor':
        if not CH8 or 't8_mel' not in CH8: return 'Em'
        c = CH8['t8_mel']
        if q < 24.0: return tr(c['chords'][0])
        s = 4.0 + (min(q, END_T - 8.0) - 24.0)
        return tr(c['chords'][min(int(s / c['win']), len(c['chords']) - 1)])
    before = [L_ for L_ in LEAD if L_[0] <= q]
    best = max(before, key=lambda L_: L_[0]) if before else min(LEAD, key=lambda L_: L_[0])
    if best[2] not in CH: return 'Em'
    t0, t1, rid, s0, r, rev, s1 = best; c = CH[rid]; u = min(max(q - t0, 0.0), t1 - t0) * r; s = s0 + u
    return tr(c['chords'][min(int(s / c['win']), len(c['chords']) - 1)])

extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    for sb, title, desc in SECTIONS: P_.section(sb, title, desc)
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        src = os.path.join(WDIR, p['rid'] + '.wav'); common = dict(src=src, off=round(p['off'], 4), fin=p['fin'], fout=p['fout'], semis=0, rid=p['rid'] + '.wav', tag='', grp=p['grp'])
        if p['kind'] == 'g':
            add('REC', p['t'], p['d'], 0, p['gain'], None, faithful=True, pan=p['pan'], **common)
            if p['wet'] > 0: add('REC', p['t'], p['d'], 0, p['gain'] * p['wet'], None, wet_only=True, **common)
        elif p['kind'] == 'bed':
            kw = dict(faithful=True, **common)
            if p['pan'] is not None: kw['pan'] = p['pan']
            add('REC', p['t'], p['d'], 0, p['gain'], None, **kw)
            if p['wet'] > 0: add('REC', p['t'], p['d'], 0, p['gain'] * p['wet'], None, wet_only=True, **common)
        else:
            add('REC', p['t'], p['d'], 0, p['gain'], None, **common)
            if p['wet'] > 0: add('REC', p['t'], p['d'], 0, p['gain'] * p['wet'], None, wet_only=True, **common)

META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [E('RVL', '5.0'), E('RVD', '1.6'), E('RVW', '0.38')], 'linear_master': True, 'fixed_peak': E('FIXPEAK', '2.6'), 'fps': 15,
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': TITLE, 'subtitle': SUBTITLE, 'footer': FOOTER,
        'dose': {'end': END, 'sections': SEC}}

if __name__ == '__main__':
    compose.main(OUT, seed=342, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('MODE', MODE, 'bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'))
    print('旋律の終わり %s / 曲の終わり %s / 段落小節 %s' % (mmss(MEL_END), mmss(END), SB))
