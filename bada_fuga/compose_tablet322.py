#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXII · La grande ricetta, senza parole (tablet318 から声を取り除いて、曲を作り換える — 3 つのトラックと 12/02 の鍵盤と土台だけで)
  届いたもの: 新しい音は無い。依頼は「tablet318から音声を取り除いて、曲を作り換えてください」
  読み方 (こちらの判断):
    「音声を取り除く」= CCCXVIII (tablet318) の声を全部外す: 233 の声 (calma)、声に足した広間の響き、声のために曲の言葉の帯域を下げていた仕掛け (bond)。
      もう 1 つ、土台の tablet310 の中にも声 (tablet209) が入っている。土台を、声の入る前の同じ曲 tablet307 (CCCVII) に替えて、G♭ の音階のふるいに通す (tablet310 と同じふるい)
    「曲を作り換える」= 声を外すだけでは曲にならない所を直す:
      ・初め: 声が 2 小節から、トラックは 4 小節からだった。全体を 2 小節 (8 秒) 前へ詰めて、2 小節からトラック 14
      ・トラック 8: 声の長さに合わせて途中で切っていた。自分の終わりまで鳴らす。トラック 18 と 12/02 14:23 も、切らずに終わりまで
      ・音量: 声が無いので、量り直す (全体の平均を、これまでの曲と同じ −22 dB あたりに)
    変えない所: 音階 (トラック 14・18 と土台は G♭ の長音階、トラック 8 と 12/02 の鍵盤は A♯ の短音階)、移す半音 (14 を +2、8 を +1、18 を +1)、順番 (14 → 8 → 18)、12/02 の 3 録音の順番
  使い方: python compose_tablet322.py <wav のフォルダ> <chords322.json (analyze_chords.py の出力)> [score_tablet322.json]
    wav のフォルダ: track14.wav・track08.wav・track18.wav、r141515.wav・r141951.wav・r142343.wav、tablet307.wav (tablet307.mp4 の音) と、ふるいに通した写し (scala.py):
      track14_G・track18_G・tablet307_G = G♭ のふるい (0,2,4,7,9)、track08_A・r141515_A・r141951_A・r142343_A = A♯ のふるい (2,4,7,9,11)。CCCXVIII と同じ写し (土台だけ新しい)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet322.json'
E = lambda k, v: float(os.environ.get(k, v))
GT = E('GT', '0.30')                                        # 全面のトラック (表)
GO = E('GO', '0.17')                                        # 12/02 の鍵盤 (表の下)
GB = E('GB', '0.11')                                        # 土台 tablet307 (薄い霧)
FIXPEAK = E('FIXPEAK', '1.04')
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R307 = 'tablet307'; R307_S = 'tablet307_G'
RTK = {'T14': 'track14', 'T8': 'track08', 'T18': 'track18'}
RORC = {'O1': 'r141515', 'O2': 'r141951', 'O3': 'r142343'}      # 元の録音 (画面の波形・和音の読み取り用)
RTK_S = {'T14': 'track14_G', 'T8': 'track08_A', 'T18': 'track18_G'}      # ふるった録音 (14・18 = G♭、8 = A♯)
RORC_S = {'O1': 'r141515_A', 'O2': 'r141951_A', 'O3': 'r142343_A'}       # ふるった録音 (12/02 = A♯)
CFT = {'T14': 0.771, 'T8': 0.915, 'T18': 0.837}; CFO = {'O1': 0.923, 'O2': 0.953, 'O3': 0.916}      # ふるいで小さくなった分を戻す (CCCXVIII で量った)
CFB = E('CFB', '0.938')                                      # 土台のふるいの写しの大きさ (元に対して)
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL307, COLT, COLO = (190, 185, 215), [(150, 195, 240), (245, 215, 150), (210, 170, 235)], [(170, 225, 190), (170, 215, 205), (185, 220, 180)]
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None)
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

# 全面のトラック (表): 14 → 8 → 18。どれも、自分の終わりまで鳴らす。(段, 曲の始まり, 移す半音, 録音の始まり, 録音の終わり, 入りの時間, 消える時間)
DUR = {'T14': 224.4, 'T8': 249.2, 'T18': 149.1}
T14_A = 8.0; T14_B = T14_A + (DUR['T14'] - 0.75) / RATE(2)              # トラック 14 (+2): 2 小節から、終わりまで
T8_A = E('T8_A', '200.0'); T8_B = T8_A + (DUR['T8'] - 0.5) / RATE(1)    # トラック 8 (+1): トラック 14 の終わりの和音の中で入る
T18_A = E('T18_A', '422.0'); T18_B = T18_A + (DUR['T18'] - 0.75) / RATE(1)      # トラック 18 (+1): トラック 8 が消えていく所で入る
TRK = [('T14', T14_A, T14_B, 2, 0.75, 0.5, 2.0), ('T8', T8_A, T8_B, 1, 0.5, 1.0, 2.0), ('T18', T18_A, T18_B, 1, 0.75, 1.0, 2.0)]
TTAG = {'T14': 'トラック 14 — 2 半音上げて (G♭ の長音階)。全面 (表)', 'T8': 'トラック 8 — 1 半音上げて (A♯ の短音階)。全面 (表)。自分の終わりまで', 'T18': 'トラック 18 — 1 半音上げて (G♭ の長音階)。全面 (表)'}
TKL = []
for nm, a, b, s, o0, fi, fo in TRK:
    TKL += run(RTK_S[nm], a, s, o0, DUR[nm], GT * CFT[nm], 0, COLT[['T14', 'T8', 'T18'].index(nm)], TTAG[nm], nm, fin=fi, fout=fo, rid_shade=RTK[nm])
# 12/02 の鍵盤 (表の下): 14:15 → 14:19 → 14:23。A♯ の短音階にふるったもの (+0)。3 つ目は終わりまで
ODUR = {'O1': 273.0, 'O2': 132.8, 'O3': 133.1}
O1_A = 22.0; O2_A = O1_A + ODUR['O1']; O3_A = O2_A + ODUR['O2'] + 0.2
ORC = [('O1', O1_A, O1_A + ODUR['O1']), ('O2', O2_A, O2_A + ODUR['O2']), ('O3', O3_A, O3_A + ODUR['O3'])]
OTAG = {'O1': '12/02 14:15 — 鍵盤 (A♯ の短音階)', 'O2': '12/02 14:19 — 鍵盤 (A♯ の短音階)', 'O3': '12/02 14:23 — 鍵盤 (A♯ の短音階)。終わりまで'}
OL = []
for nm, a, b in ORC:
    OL += run(RORC_S[nm], a, 0, 0.0, b - a, GO * CFO[nm], 1, COLO[['O1', 'O2', 'O3'].index(nm)], OTAG[nm], nm, fin=1.0, fout=2.0, rid_shade=RORC[nm])
END = max(T18_B, ORC[-1][2])
# 土台: tablet307 (声の入る前の同じ曲) を G♭ のふるいに通したもの。曲の頭から (tablet307 自身の初めの 2 小節が無音)
B_A, B_B = 0.0, END + 2.0
BL = run(R307_S, B_A, 0, 0.0, B_B - B_A, GB * CFB, 2, COL307, 'tablet307 — 土台 (声の入る前の曲。G♭ の音階のふるい、薄く)', 'B307', fin=0.5, fout=6.0, rid_shade=R307)
PLAYS = TKL + OL + BL
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 6.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T8_A), bar(T18_A), bar(T18_A + 100)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    for nm, a, b, s, o0, fi, fo in reversed(TRK):
        if a <= q < b:
            c = CH[RTK[nm]]; return tr(c['chords'][min(int((o0 + (q - a) * RATE(s)) / c['win']), len(c['chords']) - 1)], s)
    c = CH[R307]
    if 8.0 <= q < B_B: return tr(c['chords'][min(int((q - B_A) / c['win']), len(c['chords']) - 1)], 0)
    return 'Ebm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Senza parole — トラック 14 (G♭) (♩=60)', '初めの 2 小節は無音。2 小節からトラック 14 (2 半音上げて) と土台。%s から 12/02 14:15 の鍵盤 (A♯)。声は無い' % mmss(O1_A))
    P_.section(SB[1], 'II. In La diesis — トラック 8 に替わる (A♯)', '%s からトラック 8 (1 半音上げて、A♯ の短音階)。自分の終わりまで鳴る。%s から 12/02 14:19' % (mmss(T8_A), mmss(O2_A)))
    P_.section(SB[2], 'III. Orchestra — トラック 18 に替わる (G♭)', '%s からトラック 18 (G♭)。12/02 14:23 の鍵盤は A♯ のまま。2 つの音階が重なる' % mmss(T18_A))
    P_.section(SB[3], 'IV. In paradisum', 'トラック 18 の終わり。鍵盤と土台と一緒に、%s に閉じる' % mmss(END))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

GM = [6, 8, 10, 11, 1, 3, 5]; AM = [10, 0, 1, 3, 5, 6, 8]; BOTH = sorted(set(GM) | set(AM))
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXXII · La grande ricetta, senza parole',
        'subtitle': 'tablet318 から声を取り除いて、作り換える。3 つのトラックと 12/02 の鍵盤と土台だけで。♩=60',
        'footer': ['声・声の響き・声のための仕掛けを外した。土台は、声の入る前の同じ曲 (tablet307) に替えた。トラック 14・8・18 が全面 (表)、12/02 の鍵盤がその下、tablet307 が土台。',
                   '2 つの音階: トラック 14・18 と土台は G♭ の長音階、トラック 8 と鍵盤は A♯ の短音階。音階ごとにふるって (外の音を 18 dB 下げて) 混ぜる。',
                   'トラックは 3 つとも、自分の終わりまで鳴る。楽器は何も加えない。%d 小節。' % TOTAL],
        'dose': {'gt': GT, 'go': GO, 'gb': GB, 'end': END, 'kstems': ['O1', 'O2', 'O3', 'B307'], 'tstems': ['T14', 'T8', 'T18'], 'pairspans': [[O1_A, T18_A + 100]], 'tapes': [[T14_A, END]], 'windows': [],
                 'sections': [['I トラック 14 (G♭)', T14_A, T8_A], ['II トラック 8 (A♯)', T8_A, T18_A], ['III トラック 18 (G♭)', T18_A, T18_A + 100], ['IV 終わり', T18_A + 100, END]],
                 'groups': {'トラック (表)': ['T14', 'T8', 'T18'], '12/02 の鍵盤': ['O1', 'O2', 'O3'], '土台': ['B307']},
                 'joins': [['14 → 8', T8_A], ['8 → 18', T18_A], ['14:15 → 14:19', O2_A], ['14:19 → 14:23', O3_A]],
                 'scales': [['トラック 14 (+2)', 'T14', [[T14_A, T8_A]], GM, 'G♭ の長音階'], ['トラック 8 (+1)', 'T8', [[T8_A + 2, T18_A]], AM, 'A♯ の短音階'], ['トラック 18 (+1)', 'T18', [[T18_A + 2, END - 6]], GM, 'G♭ の長音階'],
                            ['12/02 14:15', 'O1', [[O1_A, O2_A]], AM, 'A♯ の短音階'], ['12/02 14:19', 'O2', [[O2_A, O3_A]], AM, 'A♯ の短音階'], ['12/02 14:23', 'O3', [[O3_A, O3_A + 131]], AM, 'A♯ の短音階'],
                            ['土台 tablet307', 'B307', [[8.0, END]], GM, 'G♭ の長音階'], ['曲の全部', 'mix', [[8.0, END]], BOTH, 'G♭ の長音階か A♯ の短音階 (8 音)']]}}

if __name__ == '__main__':
    compose.main(OUT, seed=322, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| トラック %s | 鍵盤 %s | 土台 %.0f〜%.0f | 終わり %.1f | 段落 %s' % (' '.join('%s %.1f〜%.1f(%+d)' % (nm, a, b, s) for nm, a, b, s, *_ in TRK), ' '.join('%s %.1f〜%.1f' % (nm, a, b) for nm, a, b in ORC), B_A, B_B, END, SB))
    for k, e in enumerate(d['extras']):
        print('  %3d %7.2f-%7.2f s g %.3f sem %+d off %6.1f  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['grp'], e['tag'][:44]))
