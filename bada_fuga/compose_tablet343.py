#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXLIII · Orchestra in Sol (6 つの録音をオーケストラの演奏ふうにして、G 短調の 3 つの楽章に。全部を G = 195 Hz の調律で)
  依頼: 「G195Hz で、オーケストラの演奏された曲に作ってください。」(6 つの録音を添えて)
  材料を量ってわかったこと:
    大きい 3 つ (m08 249s イ短調 / m14 224s 嬰ハ短調 / m18 149s ニ短調) = 暖かい音楽 (中心 700〜1438 Hz、音の芯あり)
    静かな 3 つ (t0532 98s / t0541 206s / t0548 147s) = 明るいノイズ (中心 3〜4.7 kHz、音の芯なし harm 0.9〜6.9)。音楽ではなく、空気や気配
  読み方 (どれも、こちらの判断。聞き返さずに進めた):
    大きい 3 つ = オーケストラの演奏。G 短調の i・iv・v に移調して、3 つの楽章にする (順番に鳴る)
      m08 イ短調 → Gm (i, −2 半音)、m14 嬰ハ短調 → Cm (iv, −1 半音)、m18 ニ短調 → Dm (v, 0 半音)。小さい移調で性格を保つ
    静かな 3 つ = コンサートホールの空気。暗くして (明るいノイズなので金属を避ける)、とても小さく、ずっと下に敷く
    「G195」= 全部を、鍵盤の 3 番目の G (G3) = 195.00 Hz の調律に置く (A440 の格子より 8.84 セント低い。A4 = 437.76 Hz。CCCXXXV・CCCXLII の G195 と同じ)
    「オーケストラの演奏された」= 録音を、生演奏のオーケストラの色にする = 高い所を落として暖かく、左右を広げ、コンサートホールの響きを足す (orch343.py)。楽器は何も加えない
  これは音楽で、薬ではない
  形 (♩=60、1 小節 = 4 秒):
    初めの 2 小節は無音。0:08 からホールの空気。0:16 から第 1 楽章 (Gm)。2:32 から第 2 楽章 (Cm)。4:28 から第 3 楽章 (Dm)。空気は最後まで残る
  使い方: python compose_tablet343.py <wav のフォルダ> <chords343.json> [score_tablet343.json]
    wav のフォルダ: mov1.wav mov2.wav mov3.wav (orch343.py で焼いた楽章)、air1.wav air2.wav air3.wav (ホールの空気)
    chords343.json: analyze_chords.py で移調済みの楽章 (m08_tr/m14_tr/m18_tr) を読んだもの (画面の和音)
    環境変数: M1 M2 M3 (楽章のつまみ)、AIRG (空気)、WET (楽章の響き送り)、FIXPEAK、END_T
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet343.json'
E = lambda k, v: float(os.environ.get(k, v))
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP)) if os.path.exists(CHP) else {}
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
mmss = lambda t: '%d:%02d' % (int(t + 1e-6) // 60, int(t + 1e-6) % 60)

PLAYS = []; LEAD = []
def mov(rid, chkey, s0, d, t, gain, grp, fin=3.0, fout=6.0, wet=0.0, pan=None):
    PLAYS.append(dict(rid=rid, t=t, d=d, off=s0, gain=gain, pan=pan, grp=grp, fin=fin, fout=fout, kind='bed', wet=wet))
    LEAD.append((t, t + d, chkey, s0))   # 画面の和音は、この楽章から読む
    return t + d
def air(rid, s0, d, t, gain, grp, fin=5.0, fout=8.0, pan=None):
    PLAYS.append(dict(rid=rid, t=t, d=d, off=s0, gain=gain, pan=pan, grp=grp, fin=fin, fout=fout, kind='bed', wet=0.0))

T0 = 8.0
END_T = float(E('END_T', '360.0'))
WET = E('WET', '0.22')
M1 = E('M1', '1.0'); M2 = E('M2', '1.0'); M3 = E('M3', '1.0'); AIRG = E('AIRG', '0.18')
# ---- 3 つの楽章 (順番に。短い重なりでつなぐ)。G 短調の i → iv → v。第 1 楽章はホールの空気から立ち上がる
MV1 = mov('mov1', 'm08_tr',  8.0, 146.0,   8.0, 1.00 * M1, 'M1', fin=4.0, wet=WET, pan=-0.05)   # 0:08〜2:34  Gm (i)
MV2 = mov('mov2', 'm14_tr', 12.0, 120.0, 150.0, 1.00 * M2, 'M2', wet=WET, pan= 0.05)   # 2:30〜4:30  Cm (iv)
MV3 = mov('mov3', 'm18_tr',  6.0,  92.0, 266.0, 1.00 * M3, 'M3', wet=WET, pan= 0.00)   # 4:26〜5:58  Dm (v)
# ---- ホールの空気 (ずっと下に、とても小さく。air2 が床を埋める。重ねてつなぎの穴を消す)
air('air2',  0.0, 208.0,   8.0, AIRG, 'A2', fin=1.5, fout=8.0, pan=-0.2)
air('air2',  0.0, 150.0, 210.0, AIRG, 'A2', fin=6.0, fout=10.0, pan=-0.2)
air('air1',  0.0,  98.0,  96.0, AIRG * 0.9, 'A1', pan=0.25)
air('air3',  0.0, 147.0, 210.0, AIRG * 0.9, 'A3', pan=0.2)

END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]
def harm_at(q):
    """画面の和音: その時に鳴っている楽章から読む。楽章の間は、前の和音を続ける"""
    before = [L_ for L_ in LEAD if L_[0] <= q]
    best = max(before, key=lambda L_: L_[0]) if before else min(LEAD, key=lambda L_: L_[0])
    t0, t1, chkey, s0 = best
    if chkey not in CH: return 'Gm'
    c = CH[chkey]; s = s0 + min(max(q - t0, 0.0), t1 - t0)
    return tr(c['chords'][min(int(s / c['win']), len(c['chords']) - 1)])
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

bar = lambda t: int(t // 4)
SB = [0, bar(150.0), bar(266.0)]
def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Movimento I — Sol minore (i)', '初めの 2 小節は無音。%s から、第 1 楽章。m08 を 2 半音下げて Gm に。オーケストラの色で、ホールの空気から立ち上がる。G = 195 Hz' % mmss(T0))
    P_.section(SB[1], 'Movimento II — Do minore (iv)', '%s から、第 2 楽章。m14 を 1 半音下げて Cm に' % mmss(150.0))
    P_.section(SB[2], 'Movimento III — Re minore (v)', '%s から、第 3 楽章。m18 を Dm に。終わりにホールの空気が残る' % mmss(266.0))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        src = os.path.join(WDIR, p['rid'] + '.wav'); common = dict(src=src, off=round(p['off'], 4), fin=p['fin'], fout=p['fout'], semis=0, rid=p['rid'] + '.wav', tag='', grp=p['grp'])
        kw = dict(faithful=True, **common)
        if p['pan'] is not None: kw['pan'] = p['pan']
        add('REC', p['t'], p['d'], 0, p['gain'], None, **kw)
        if p['wet'] > 0: add('REC', p['t'], p['d'], 0, p['gain'] * p['wet'], None, wet_only=True, **common)

REC_TAGS = [[T0, 150.0, '第 1 楽章 — m08 を Gm に (オーケストラ) ＋ ホールの空気'],
            [150.0, 266.0, '第 2 楽章 — m14 を Cm に (オーケストラ) ＋ 空気'],
            [266.0, END, '第 3 楽章 — m18 を Dm に (オーケストラ) ＋ 空気']]
SEC = [['Mov. I (Gm)', T0, 150.0], ['Mov. II (Cm)', 150.0, 266.0], ['Mov. III (Dm)', 266.0, END]]
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [E('RVL', '3.6'), E('RVD', '0.6'), E('RVW', '0.2')], 'linear_master': bool(int(os.environ.get('LINM', '0'))), 'fixed_peak': E('FIXPEAK', '0.9'), 'fps': 15,
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXLIII · Orchestra in Sol',
        'subtitle': '6 つの録音をオーケストラの演奏ふうにして、G 短調の 3 つの楽章に重ねる。G = 195 Hz の調律。♩=60',
        'footer': ['大きい 3 つの録音を、G 短調の i・iv・v (Gm・Cm・Dm) に移調して 3 つの楽章にし、静かな 3 つの録音を暗くしてホールの空気にした。全部を G3 = 195.00 Hz の調律 (A4 = 437.76 Hz) に置いた。',
                   '楽器は何も加えない。録音を、高い所を落として暖かくし、左右を広げ、ホールの響きを足して、生演奏のオーケストラの色にしただけ。これは音楽で、薬ではない。'],
        'dose': {'end': END, 'sections': SEC}}

if __name__ == '__main__':
    compose.main(OUT, seed=343, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']))
    print('楽章: I %s-%s / II %s-%s / III %s-%s' % (mmss(8.0), mmss(MV1), mmss(150.0), mmss(MV2), mmss(266.0), mmss(MV3)))
