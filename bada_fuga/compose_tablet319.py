#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXIX · Sonnifero in Sol bemolle (薬剤の調合で、眠りへ導く曲 — だんだん静かに、ゆっくり低く、消えていく)
  届いたもの: `20261202_141515.mp3`・`20261202_141951.mp3`・`20261202_142213.mp3`・`20261202_142343.mp3` (12/02 の 4 録音、どれも G♭ の長音階)、
    `18 トラック 18.wma`・`08 トラック 8.wma` (前と同じ CD)、`tablet89.mp4` (LXXXIX · Requiem e Fuga、6 分 31 秒)
  依頼: 「薬剤の調合して、睡眠導入剤を作ってください」
  読み方 (こちらの判断):
    「睡眠導入剤」= 眠りへ導く音の作り: ゆっくり、静かに、低く、だんだん薄くなって消えていく (これまでの眠りへの曲 Ninna nanna・Sonnifero と同じ考え方)。これは音楽で、薬ではない
    「薬剤の調合」= 量る、ふるう (G♭ の音階のふるい; 音階の外の音の高さだけ 18 dB 下げる)、決まった比で混ぜる、確かめる
    音階: 届いた音は全部 G♭ の長音階に入る (12/02 はそのまま +0、tablet89 +1、トラック 18 +1、トラック 8 −6 でゆっくり低く)。1 つの音階に統合する (CCCX と同じふるい)
    形: 4 段階で眠りへ降りる。段ごとに薄く、静かに。tablet89 (レクイエム) が主線 → 12/02 の柔らかい土台 → トラック 8 の低い持続音 → 消えていく。
      全体に、だんだん小さくなる envelope を掛けて、終わりは長く消す (眠りに落ちる)
  使い方: python compose_tablet319.py <wav のフォルダ> <chords319.json (analyze_chords.py の出力)> [score_tablet319.json]
    wav のフォルダ: tablet89.wav (tablet89.mp4 の音)、r141515.wav・r141951.wav・r142213.wav・r142343.wav (12/02 の録音)、track18.wav・track08.wav (届いた wma をそのまま wav に)
    音階のふるいは synth.py が score の meta.scale で掛ける。眠りへの envelope は、この後で mix に掛ける (descent319.py)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet319.json'
E = lambda k, v: float(os.environ.get(k, v))
GB = E('GB', '0.28')                                        # 12/02 の柔らかい土台 (眠りの床)
G89 = E('G89', '0.22')                                      # tablet89 (主線、レクイエム)
G8 = E('G8', '0.21')                                        # トラック 8 (6 半音下げて、低い持続音)
G18 = E('G18', '0.20')                                      # トラック 18 (ゆるい手触り)
FIXPEAK = E('FIXPEAK', '1.20')
STOP = [0, 2, 4, 7, 9]                                      # G♭ の長音階の外 (ド・レ・ミ・ソ・ラ)
S_DEPTH, S_C1, S_C2 = E('S_DEPTH', '18.0'), 30.0, 60.0; S_LO, S_HI = 28, 96
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R89 = 'tablet89'; RORC = ['r141515', 'r141951', 'r142213', 'r142343']; R18 = 'track18'; R8 = 'track08'
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
COL89, COLO, COL18, COL8 = (200, 180, 240), [(170, 225, 190), (170, 215, 205), (185, 220, 180), (175, 210, 200)], (245, 190, 170), (250, 235, 190)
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
def run(rid, T0, semis, off0, end, base, lane, color, tag, grp, marks=(), m0=1.0, fin=0.3, fout=3.0):
    r = RATE(semis); pts = [(off0, m0, fin, tag)] + sorted(marks, key=lambda m: m[0]); out = []
    for k, mk in enumerate(pts):
        o, m, xf = mk[:3]; nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2] * r) if nxt else end
        out.append(play(rid, T0 + (o - off0) / r, base * m, semis, o, e - o, lane, color, mk[3] if len(mk) > 3 else '', grp, fin=xf * r, fout=(nxt[2] if nxt else fout) * r))
    return shade(rid, out)

# 主線: tablet89 (レクイエム、1 半音上げて G♭)。眠りへ向けて、後半はだんだん小さく (フーガの大きい所を抑える)
T89 = 8.0; END89 = 388.0
M89 = [(96.0, 0.68, 3.0), (160.0, 0.95, 3.0), (256.0, 0.66, 4.0), (320.0, 0.52, 4.0), (368.0, 0.42, 4.0)]      # 元の秒ごとの倍率: フーガ・ストレッタを抑える
T89L = run(R89, T89, 1, 0.0, END89, G89, 0, COL89, 'tablet89 — 1 半音上げて (G♭ の音階)。主線 (レクイエム)', 'T89', marks=M89, m0=1.0, fin=1.5, fout=6.0)
# 土台: 12/02 の 4 録音を順に (G♭ のまま +0)。眠りの柔らかい床。だんだん小さく
ORC = [(0, 30.0, 0.0, 273.0, 1.0), (1, 303.0, 0.0, 132.8, 0.92), (2, 436.0, 0.0, 87.9, 0.82), (3, 524.0, 0.0, 133.1, 0.72)]      # (番号, 曲の始まり, 録音の始まり, 長さ, 倍率)
OL = []
for i, a, o0, ln, m in ORC:
    OL += run(RORC[i], a, 0, o0, o0 + ln, GB * m, 1, COLO[i], '12/02 %s — 土台 (G♭ の音階、柔らかく)' % ['14:15', '14:19', '14:22', '14:23'][i], 'O%d' % (i + 1), fin=2.5, fout=(8.0 if i == 3 else 2.5))
# トラック 18 (ゆるい手触り。1 段目〜2 段目)
T18_A = 150.0; T18L = run(R18, T18_A, 1, 0.0, 149.1, G18, 2, COL18, 'トラック 18 — 1 半音上げて (G♭ の音階)', 'T18', fin=3.0, fout=5.0)
# トラック 8 (6 半音下げて、低い持続音。眠りの底。後半)
T8_A = 300.0; END8 = 249.2; T8L = run(R8, T8_A, -6, 0.0, END8, G8, 3, COL8, 'トラック 8 — 6 半音下げて (G♭ の音階)。低い持続音 (眠りの底)', 'T8', marks=[(200.0, 0.7, 10.0)], fin=4.0, fout=10.0)
PLAYS = T89L + OL + T18L + T8L
T89_END = T89 + END89 / RATE(1); O_END = ORC[-1][1] + ORC[-1][3]; T8_END = T8_A + END8 / RATE(-6)
END = max(O_END, T8_END)
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 8.0) / 4.0)))))
bar = lambda t: int(t // 4)
# 段落 (眠りの 4 段): I くつろぎ / II まどろみ / III 眠りへ / IV 眠り
SB = [0, bar(180), bar(330), bar(T8_A + 200)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
TAPES = [(T89, 1, R89, T89_END)] + [(a, 0, RORC[i], a + ln) for i, a, o0, ln, m in ORC] + [(T8_A, -6, R8, T8_END)]
def harm_at(q):
    cur = None
    for T0, sm, rid, te in TAPES:
        if T0 <= q < te:
            c = CH[rid]; cur = tr(c['chords'][min(int((q - T0) * RATE(sm) / c['win']), len(c['chords']) - 1)], sm)
    return cur or 'Ebm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Veglia — くつろぎ (♩=60)', '初めの 2 小節は無音。%s から tablet89 (レクイエム、主線)。%s から 12/02 14:15 の柔らかい床。%s からトラック 18。全部 G♭ の音階' % (mmss(T89), mmss(30.0), mmss(T18_A)))
    P_.section(SB[1], 'II. Sonnolenza — まどろみ', '%s から 12/02 14:19・14:22 に替わる。tablet89 は小さくなっていく。%s からトラック 8 (6 半音下げて、低い持続音)' % (mmss(303.0), mmss(T8_A)))
    P_.section(SB[2], 'III. Addormentarsi — 眠りへ', '%s に tablet89 が消える。12/02 14:23 とトラック 8 の低い音だけ。だんだん静かに' % mmss(T89_END))
    P_.section(SB[3], 'IV. Sonno — 眠り', 'トラック 8 の低い持続音と 12/02 の床が、長く消えていく。%s に終わる' % mmss(END))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'scale': dict(stop=STOP, depth_db=S_DEPTH, c1=S_C1, c2=S_C2, lo=S_LO, hi=S_HI),
        'title': 'Requiem BADA — CCCXIX · Sonnifero in Sol bemolle',
        'subtitle': '薬剤の調合で、眠りへ導く曲。だんだん静かに、ゆっくり低く、消えていく。G♭ の音階。♩=60',
        'footer': ['tablet89 (レクイエム) が主線、12/02 の 4 録音が柔らかい床、トラック 8 (6 半音下げて) が低い持続音、トラック 18 が手触り。全部 G♭ の音階に統合する。',
                   '音階のふるい: G♭ の長音階の外の 5 つの音名 (ド・レ・ミ・ソ・ラ) の高さだけを 18 dB 下げる。音の高さも速さも変えない。4 段階で眠りへ降りて、終わりは長く消える。',
                   '楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'gb': GB, 'g89': G89, 'g8': G8, 'g18': G18, 'end': END, 'sections': [['I くつろぎ', T89, 180], ['II まどろみ', 180, 330], ['III 眠りへ', 330, T8_A + 200], ['IV 眠り', T8_A + 200, END]],
                 'tapes': {'tablet89': [T89, T89_END], 'track8': [T8_A, T8_END], 'track18': [T18_A, T18_A + 149.1 / RATE(1)], 'orc': [[ORC[i][1], ORC[i][1] + ORC[i][3]] for i in range(4)]}}}
if os.environ.get('SCALE', '1') == '0': META.pop('scale', None)

if __name__ == '__main__':
    compose.main(OUT, seed=319, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'scale', bool(d['meta'].get('scale')),
          '| tablet89 %.0f〜%.0f | トラック 8 %.0f〜%.0f | トラック 18 %.0f〜%.0f | 12/02 %s | 段落 %s' % (T89, T89_END, T8_A, T8_END, T18_A, T18_A + 149.1 / RATE(1), ' '.join('%.0f〜%.0f' % (ORC[i][1], ORC[i][1] + ORC[i][3]) for i in range(4)), SB))
    for k, e in enumerate(d['extras']):
        if e['tag']: print('  %3d %7.1f-%7.1f s g %.3f sem %+d off %6.1f  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['grp'], e['tag'][:44]))
