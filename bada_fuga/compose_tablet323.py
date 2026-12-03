#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXIII · Sveglia gentile (やさしい目覚まし — 同じ節を 6 回くり返し、1 回ごとに半音ずつ上がって、長調へ出る)
  届いたもの: `18 トラック 18.wma`・`14 トラック 14.wma` (前と同じ CD)、`tablet319.mp4` (CCCXIX · Sonnifero in Sol bemolle、眠りへ導く曲)
  依頼: 「これらの曲で、目覚まし時計より優しく、洗脳的に高揚感がある曲に仕上げてください。」
  読み方 (こちらの判断):
    「目覚まし時計より優しく」= 急に鳴らない。ほとんど無音から始めて、少しずつ大きくする。いちばん大きい所も、これまでの曲と同じくらいに抑える。終わりは、やわらかい長調の和音
    「洗脳的」= 音楽の作り方として読む: 同じ節が、止まらずに、同じ長さでくり返される (これまでの「洗脳的」と同じ読み方)。
      くり返す節 = トラック 18 の初めの節 (元の 0.75〜32.9 秒、32 秒)。主和音で始まり、属和音で終わるので、頭へ戻れる
    「高揚感」= 上がっていく: ・くり返すたびに、テープを半音ずつ速く・高く (−4 → +1 の 6 回。速さ 0.79 倍 → 1.06 倍) ・くり返すたびに、2.5 dB ずつ大きく
      ・6 回の短調の後、同じ主音の長調へ出る (変ホ短調 → 変ホ長調)。長調の所は、トラック 14 の中ほどの長調の節 (元の 71.6〜106 秒) を 2 半音上げて
    tablet319 (眠りの曲) = 下に敷く。眠りの底から起きる向きへ、後ろの所から順に前へさかのぼる (元の 488 秒 → 96 秒)。くり返しの調に合わせて、テープを移す (その調の平行長調になる)
      長調の所では、tablet319 は元の高さ。変ホ長調と共有する 4 音 (ミ♭・ファ・ラ♭・シ♭) だけを残すふるいに通す (CCCXX と同じ写し)
    終わり: トラック 14 の、自分の終わりの 20 秒 (元の 204 秒から)。小さな長調の和音で、自然に消える
    これは音楽で、薬ではない。聞く人を操るものでもない
  使い方: python compose_tablet323.py <wav のフォルダ> <chords323.json (analyze_chords.py の出力)> [score_tablet323.json]
    wav のフォルダ: track18.wav・track14.wav (届いた wma をそのまま wav に)、tablet319.wav (tablet319.mp4 の音)、
      t319_f1.wav (scala.py で tablet319.wav の 0,1,2,4,6,7,9,11 を 18 dB 下げたもの = ミ♭・ファ・ラ♭・シ♭ だけ)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet323.json'
E = lambda k, v: float(os.environ.get(k, v))
G0 = E('G0', '0.10')                                        # つまみの基準 (これに、段ごとの量 KG を掛ける)
FIXPEAK = E('FIXPEAK', '1.00')
STEP = E('STEP', '2.5')                                     # くり返すたびに大きくする量 (dB)
M_FIRST = E('M_FIRST', '-36.5')                             # 1 回目の節の大きさ (dB)
BED_UNDER = E('BED_UNDER', '6.0')                           # tablet319 は、節の 6 dB 下 (節が 4、下が 1)
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
R18, R14, R319, R319S = 'track18', 'track14', 'tablet319', 't319_f1'
P0, P1 = 0.75, 32.9                                         # くり返す節: トラック 18 の元の秒
SH = [-4, -3, -2, -1, 0, 1]                                 # 6 回のくり返しの、移す半音 (変ロ短調 → ロ短調 → ハ短調 → 嬰ハ短調 → ニ短調 → 変ホ短調)
BSRC = [476.0, 420.0, 342.0, 272.0, 210.0, 130.0]           # tablet319 の、段ごとの元の秒 (眠りの底から、前へさかのぼる)。2 秒ずつ動かして、節との濁りの指数が小さい所。出だしは、1 つ目の続き (同じテープを 8 秒から回す)
BF_SRC = 78.0                                               # 長調の所の tablet319 (元の高さ、共有する 4 音だけ)
S0, S1 = 71.5, 106.0                                        # トラック 14 の長調の節 (元の秒)
C0, C1 = 204.2, 224.4                                       # トラック 14 の終わり (元の秒)
SF = 2                                                      # トラック 14 を移す半音 (嬰ハ長調 → 変ホ長調)
T_IN = 24.0                                                 # 1 回目の節が入る所 (6 小節)。その前は tablet319 だけ
XB = 3.0                                                    # tablet319 が次の段へ替わる時間 (秒; 境目をまたいで)
KG = json.loads(os.environ.get('KG', '{"B0":0.8136,"M1":0.5494,"M2":0.7522,"M3":1.0,"M4":1.3418,"M5":1.7728,"M6":2.4194,"B1":0.5733,"B2":0.7028,"B3":0.6498,"B4":0.763,"B5":0.5782,"B6":0.7039,"S":3.6712,"C":3.3698,"BF":1.2197}'))                 # 段ごとのつまみ (量った結果)
kg = lambda name: float(KG.get(name, 1.0))
COLM = [(150, 160, 215), (160, 175, 225), (175, 190, 235), (195, 205, 240), (220, 220, 240), (245, 235, 225)]
COLB, COLS, COLC = (120, 150, 140), (250, 215, 140), (250, 235, 190)
NOTE = ['変ロ短調', 'ロ短調', 'ハ短調', '嬰ハ短調', 'ニ短調', '変ホ短調']
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None)

# 6 回のくり返し (表)
MT = [T_IN]
for s in SH: MT.append(MT[-1] + (P1 - P0) / RATE(s))          # くり返しの始まり (曲の秒)。MT[6] = 長調の所の始まり
ML = [play(R18, MT[k], G0 * kg('M%d' % (k + 1)), s, P0, P1 - P0, 0, COLM[k], 'くり返し %d 回目 — トラック 18 の初めの節、%+d 半音 (%s)' % (k + 1, s, NOTE[k]), 'M%d' % (k + 1), fin=0.05 * RATE(s), fout=0.4 * RATE(s)) for k, s in enumerate(SH)]
# 下: tablet319。段ごとに、節の調の平行長調へ移す (節の半音 − 1)
BL = []
for k, s in enumerate(SH):
    sb = s - 1; r = RATE(sb); a = MT[k] - XB / 2; b = MT[k + 1] + XB / 2
    if k == 0:                                                 # 出だし: 同じテープを 8 秒から。節が入る所で BSRC[0] に来る。大きさは別に量る (眠りの底でも聞こえるように)
        BL.append(play(R319, 8.0, G0 * kg('B0'), sb, BSRC[0] - (MT[0] - 8.0) * r, (MT[0] + XB / 2 - 8.0) * r, 1, COLB, 'tablet319 — 下に。%+d 半音 (眠りの底から)' % sb, 'B0', fin=3.0 * r, fout=XB * r))
    BL.append(play(R319, a, G0 * kg('B%d' % (k + 1)), sb, BSRC[k] - XB / 2 * r, (b - a) * r, 1, COLB, 'tablet319 %+d 半音' % sb if k else '', 'B%d' % (k + 1), fin=XB * r, fout=XB * r))
# 長調の所 (表): トラック 14 の長調の節。終わり: トラック 14 の自分の終わり
TS = MT[6]; TC = TS + (S1 - S0) / RATE(SF) + 0.2; rF = RATE(SF)
SL = [play(R14, TS, G0 * kg('S'), SF, S0, S1 - S0, 0, COLS, '長調へ — トラック 14 の長調の節、%+d 半音 (変ホ長調)' % SF, 'S', fin=0.05 * rF, fout=0.3 * rF)]
CL = [play(R14, TC, G0 * kg('C'), SF, C0, C1 - C0, 0, COLC, '終わり — トラック 14 の自分の終わり (小さな長調の和音)', 'C', fin=0.3 * rF, fout=1.0 * rF)]
END = TC + (222.0 - C0) / rF                                 # トラック 14 の終わりの和音が消える所 (元の 222 秒)
BF = [play(R319S, TS - XB / 2, G0 * kg('BF'), 0, BF_SRC - XB / 2, (END + 1.0) - (TS - XB / 2), 1, COLB, 'tablet319 元の高さ — 変ホ長調と共有する 4 音だけ (ミ♭・ファ・ラ♭・シ♭)', 'BF', fin=XB, fout=8.0)]
PLAYS = ML + BL + SL + CL + BF
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 4.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_IN), bar(TS), bar(TC)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def chord(rid, src, semis):
    c = CH[rid]; return tr(c['chords'][min(int(max(src, 0.0) / c['win']), len(c['chords']) - 1)], semis)
def harm_at(q):
    if q < MT[0]: return chord(R319, BSRC[0] - (MT[0] - q) * RATE(SH[0] - 1), SH[0] - 1)
    for k, s in enumerate(SH):
        if MT[k] <= q < MT[k + 1]: return chord(R18, P0 + (q - MT[k]) * RATE(s), s)
    if q < TC: return chord(R14, S0 + (q - TS) * rF, SF)
    return chord(R14, min(C0 + (q - TC) * rF, 218.0), SF)
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Buio — 眠りの底 (♩=60)', '初めの 2 小節は無音。2 小節から tablet319 (5 半音下げて、ゆっくり、とても小さく)。まだ眠っている')
    P_.section(SB[1], 'II. Mantra — 同じ節を 6 回', '%s から、トラック 18 の初めの節。同じ節を 6 回くり返す。1 回ごとに半音ずつ上がり、少しずつ速く、2.5 dB ずつ大きく (%s)' % (mmss(T_IN), ' '.join(mmss(t) for t in MT[:6])))
    P_.section(SB[2], 'III. Aurora — 長調へ', '%s から、同じ主音の長調へ (変ホ短調 → 変ホ長調)。トラック 14 の長調の節。tablet319 は元の高さに戻る' % mmss(TS))
    P_.section(SB[3], 'IV. Buongiorno — おはよう', '%s から、トラック 14 の自分の終わり。小さな長調の和音で、%s に消える' % (mmss(TC), mmss(END)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[R319 if rid == R319S else rid]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=False)
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

MN = ['M%d' % (k + 1) for k in range(6)]; BN = ['B%d' % (k + 1) for k in range(6)]; I_TG = E('I_TG', '-39.0')          # 出だしの tablet319 の大きさ (dB)
MTG = [M_FIRST + STEP * k for k in range(6)]                 # 節の大きさの目当て (dB): −36.5 から 2.5 dB ずつ
S_TG = MTG[-1] + STEP; MINOR = lambda s: sorted((p + 2 + s) % 12 for p in [0, 2, 3, 5, 7, 8, 10, 11])      # その調の短音階 (自然 + 導音)
TARGETS = [['B0', 12.0, T_IN - 2.0, I_TG]] + [[MN[k], MT[k] + 1.0, MT[k + 1] - 2.0, MTG[k]] for k in range(6)] + [[BN[k], MT[k] + 2.0, MT[k + 1] - 2.0, MTG[k] - BED_UNDER] for k in range(6)] \
    + [['S', TS + 1.0, TC - 1.0, S_TG], ['BF', TS + 2.0, TC - 1.0, S_TG - BED_UNDER - 1.0], ['C', TC + (207.5 - C0) / rF, TC + (214.0 - C0) / rF, S_TG - 2.5]]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXXIII · Sveglia gentile',
        'subtitle': 'やさしい目覚まし。同じ節を 6 回くり返し、1 回ごとに半音ずつ上がって、長調へ出る。♩=60',
        'footer': ['くり返す節は、トラック 18 の初めの 32 秒。6 回、半音ずつ速く・高く、2.5 dB ずつ大きく。下は tablet319 (眠りの曲) を、後ろから前へさかのぼる。',
                   '6 回の短調の後、同じ主音の長調へ (トラック 14 の長調の節)。終わりは、トラック 14 の自分の終わりの、小さな長調の和音。',
                   '楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'kstems': ['B0'] + BN + ['BF'], 'tstems': MN + ['S', 'C'], 'end': END, 'tapes': [[T_IN, END]], 'windows': [], 'xf': XB, 'targets': TARGETS, 'kg': {n: kg(n) for n in ['B0'] + MN + BN + ['S', 'C', 'BF']},
                 'pairspans': [[MT[k] + 1.0, MT[k + 1] - 1.0] for k in range(6)] + [[TS + 1.0, TC - 1.0]],
                 'sections': [['I 眠りの底 (tablet319 だけ)', 8.0, T_IN]] + [['くり返し %d 回目 (%+d、%s)' % (k + 1, SH[k], NOTE[k]), MT[k], MT[k + 1]] for k in range(6)] + [['III 長調へ (変ホ長調)', TS, TC], ['IV 終わり', TC, END]],
                 'groups': {'節・長調 (表)': MN + ['S', 'C'], 'tablet319 (下)': ['B0'] + BN + ['BF']},
                 'joins': [['%d → %d 回目' % (k, k + 1), MT[k]] for k in range(1, 6)] + [['6 回目 → 長調', TS], ['長調 → 終わり', TC]],
                 'scales': [['くり返し %d 回目の節 (%s)' % (k + 1, NOTE[k]), MN[k], [[MT[k], MT[k + 1]]], MINOR(SH[k]), 'その調の短音階 (導音も)'] for k in range(6)]
                           + [['くり返し %d 回目の下 (tablet319)' % (k + 1), BN[k], [[MT[k] + 2, MT[k + 1] - 2]], sorted((p + SH[k] - 1) % 12 for p in [6, 8, 10, 11, 1, 3, 5]), 'その調の平行長調'] for k in range(6)]
                           + [['長調の節 (トラック 14)', 'S', [[TS, TC]], [3, 5, 7, 8, 10, 0, 2], '変ホ長調'], ['長調の所の下 (tablet319)', 'BF', [[TS + 2, TC]], [3, 5, 8, 10], '共有する 4 音']]}}

if __name__ == '__main__':
    compose.main(OUT, seed=323, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| くり返し %s | 長調 %.1f | 終わり %.1f〜%.1f | 段落 %s' % (' '.join('%.1f' % t for t in MT[:6]), TS, TC, END, SB))
    for k, e in enumerate(d['extras']):
        print('  %3d %7.2f-%7.2f s g %.4f sem %+d off %6.1f  %-3s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['grp'], e['tag'][:50]))
