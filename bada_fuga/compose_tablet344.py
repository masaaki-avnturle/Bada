#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXLIV · Reazione chimica (9 つの録音を化学反応させて、融合した音にする。変ロ短調)
  依頼: 「化学反応してください。」(9 つの録音を添えて。6 つは CCCXLIII と同じ、3 つ n1639/n1640/n1641 は新しい短い音楽)
  読み方 (どれも、こちらの判断。聞き返さずに進めた):
    「化学反応」= 録音どうしを掛け合わせて、新しい音に融合させる。やり方は たたみ込み (convolution):
      音 A を、音 B の短い切れはし (IR) でたたみ込む = A の出来事が B の響きで鳴る = 2 つが融合した 1 つの音 (reagire.py)
    量ってわかったこと: 音楽 × 音楽 は暗く融合して金属が出ない。音楽 × 空気 は明るく金属が出る。だから反応は音楽どうしにした
    6 つの音楽 (m08 イ短調 / m14 嬰ハ短調 / m18 ニ短調 / n1639 ハ長調 / n1640 変ロ短調 / n1641 変ロ短調) を、変ロ短調の仲間にそろえた (A440 格子)
      n1639 ハ長調は、変ロ短調の平行調 変ニ長調へ (同じ音の仲間)
    5 つの反応を作り、層にして、反応が進む曲にした。静かな 3 つ (空気) は暗くして、ごく小さい床に
  これは音楽で、薬ではない
  5 つの反応 (A を B の響きで):
    R1 = m08 × n1640、R2 = n1641 × m18、R3 = m14 × n1641、R4 = n1640 × m08、R5 = m18 × n1641  (どれも暗い融合、金属 0)
  形 (♩=60、1 小節 = 4 秒): 反応物が出会い (reagenti)、反応し (reazione)、融合し (fusione)、残る (residuo)
  使い方: python compose_tablet344.py <wav のフォルダ> <chords344.json> [score_tablet344.json]
    環境変数: G1..G5 (各反応のつまみ)、AIRG (空気)、FIXPEAK、END_T、LINM
"""
import sys, os, json, math
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet344.json'
E = lambda k, v: float(os.environ.get(k, v))
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP)) if os.path.exists(CHP) else {}
CHKEY = 'n1641_bb'
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
mmss = lambda t: '%d:%02d' % (int(t + 1e-6) // 60, int(t + 1e-6) % 60)

PLAYS = []
def react(rid, off, d, t, gain, grp, fin=5.0, fout=8.0, pan=None):
    PLAYS.append(dict(rid=rid, t=t, d=d, off=off, gain=gain, pan=pan, grp=grp, fin=fin, fout=fout))

T0 = 8.0
END_T = float(E('END_T', '360.0'))
G1 = E('G1', '1.0'); G2 = E('G2', '0.85'); G3 = E('G3', '1.0'); G4 = E('G4', '0.8'); G5 = E('G5', '0.95'); AIRG = E('AIRG', '0.14')
# ---- 5 つの反応を、層にして、反応が進む形に (たいてい 2 つ重なる)
react('R1', 10.0, 150.0,   8.0, G1, 'R1', fin=6.0, fout=12.0, pan=-0.06)   # 0:08〜2:38  反応物が出会う
react('R5', 12.0, 150.0,  88.0, G5, 'R5', fin=8.0, fout=14.0, pan= 0.06)   # 1:28〜4:18  反応が広がる
react('R2',  6.0,  72.0, 132.0, G2, 'R2', fin=6.0, fout=10.0, pan= 0.12)   # 2:12〜3:24  短い反応の山
react('R4',  5.0,  62.0, 214.0, G4, 'R4', fin=6.0, fout=10.0, pan=-0.12)   # 3:34〜4:36  明るめの反応
react('R3', 30.0, 160.0, 198.0, G3, 'R3', fin=10.0, fout=16.0, pan= 0.00)  # 3:18〜5:58  長い反応が残る
# ---- 静かな 3 つ = 空気。ごく小さい床に
AIR = [('air2', 0.0, 208.0, 8.0, 1.5, 8.0, -0.2), ('air2', 0.0, 150.0, 210.0, 6.0, 10.0, -0.2),
       ('air1', 0.0, 98.0, 96.0, 5.0, 8.0, 0.25), ('air3', 0.0, 147.0, 210.0, 5.0, 8.0, 0.2)]
for rid, off, d, t, fi, fo, pn in AIR:
    PLAYS.append(dict(rid=rid, t=t, d=d, off=off, gain=AIRG * (0.9 if rid != 'air2' else 1.0), pan=pn, grp='A', fin=fi, fout=fo))

END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 1.0) / 4.0)))))
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[PC[root] % 12] + name[len(root):]
def harm_at(q):
    """画面の和音: 変ロ短調の反応物 (n1641) の和音を、曲の時間にゆっくり広げる"""
    if CHKEY not in CH: return 'Bbm'
    c = CH[CHKEY]; ch = c['chords']
    idx = int((max(q - T0, 0.0) / max(END - T0, 1.0)) * len(ch))
    return tr(ch[min(idx, len(ch) - 1)])
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 5), label=label, **kw))

bar = lambda t: int(t // 4)
SB = [0, bar(88.0), bar(198.0), bar(276.0)]
def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Reagenti — l\'incontro', '初めの 2 小節は無音。%s から、反応物が出会う。m08 を n1640 の響きでたたみ込んだ融合音 (R1)。変ロ短調' % mmss(T0))
    P_.section(SB[1], 'Reazione — la fusione cresce', '%s から、反応が広がる。R5 (m18×n1641)、R2 (n1641×m18) が重なる' % mmss(88.0))
    P_.section(SB[2], 'Fusione — il composto', '%s から、融合が深まる。R4 (n1640×m08) の明るめの反応と、長い R3 (m14×n1641)' % mmss(198.0))
    P_.section(SB[3], 'Residuo — ciò che resta', '%s から、反応が静まり、R3 が残って閉じる。下にホールの空気' % mmss(276.0))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        src = os.path.join(WDIR, p['rid'] + '.wav'); common = dict(src=src, off=round(p['off'], 4), fin=p['fin'], fout=p['fout'], semis=0, rid=p['rid'] + '.wav', tag='', grp=p['grp'])
        kw = dict(faithful=True, **common)
        if p['pan'] is not None: kw['pan'] = p['pan']
        add('REC', p['t'], p['d'], 0, p['gain'], None, **kw)

REC_TAGS = [[T0, 88.0, '反応 R1 = m08 を n1640 の響きでたたみ込んだ融合音 ＋ 空気'],
            [88.0, 198.0, '反応 R1・R5・R2 が重なる (録音どうしのたたみ込み)'],
            [198.0, 276.0, '反応 R4・R3 の融合 ＋ R5 の名残'],
            [276.0, END, '長い反応 R3 が残る ＋ ホールの空気']]
SEC = [['Reagenti', T0, 88.0], ['Reazione', 88.0, 198.0], ['Fusione', 198.0, 276.0], ['Residuo', 276.0, END]]
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [E('RVL', '3.6'), E('RVD', '0.6'), E('RVW', '0.2')], 'linear_master': bool(int(os.environ.get('LINM', '1'))), 'fixed_peak': E('FIXPEAK', '0.9'), 'fps': 15,
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': 'Requiem BADA — CCCXLIV · Reazione chimica',
        'subtitle': '9 つの録音を化学反応させる。録音どうしをたたみ込んで融合した音に。変ロ短調。♩=60',
        'footer': ['9 つの録音を化学反応させた。録音 A を録音 B の短い切れはし (響き) でたたみ込む = 2 つが融合した 1 つの音。6 つの音楽を変ロ短調にそろえ、5 つの反応を作って層にした。',
                   '楽器は何も加えない。録音どうしの掛け算 (たたみ込み) と、暗くする・左右を広げるだけ。静かな 3 つは暗くしてホールの空気にした。これは音楽で、薬ではない。'],
        'dose': {'end': END, 'sections': SEC}}

if __name__ == '__main__':
    compose.main(OUT, seed=344, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']))
