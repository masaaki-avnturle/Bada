#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXVI · La ricetta (tablet303 に、トラック 14・8・18 を薬剤の調合する — A♯ の短音階に統合)
  届いたもの: `08 トラック 8.wma`・`14 トラック 14.wma`・`18 トラック 18.wma`・`tablet303.mp4`。4 つとも前に届いたものと同じファイル。
    tablet303 (CCCIII · Come un ricordo, senza parole。声を外した、2 つの鍵盤とフーガとレクイエムだけの曲、A♯ の短音階、7 分 31 秒)
  読み方 (こちらの判断):
    「薬剤の調合」= CCCXI・CCCXII と同じ 4 つ (量る・ふるう・決まった比で混ぜる・確かめる)。今回は音階の指定が無い。
      tablet303 は A♯ の短音階の曲なので、その音階にそろえる (CCCX の「統合」を A♯ で)。tablet303 が土台 (4)、3 つのトラックが調合される側 (1)。
      tablet303 は速さも高さも音量もそのまま、初めから終わりまで鳴る。3 つのトラックは、A♯ の短音階にふるって、tablet303 より 6 dB 下で、順に下へ重ねる
    トラックの入れ替えは、tablet303 の段の切れ目に合わせる: トラック 14 (前) → 2:56 (La diesis) → トラック 8 (まん中) → 5:05 (Ritorno) → トラック 18 (後ろ)
  置き場所: ふるいに通したトラックを tablet303 に対して滑らせて測った。濁りの指数は 0.25〜0.29
  使い方: python compose_tablet316.py <wav のフォルダ> <chords316.json (analyze_chords.py の出力)> [score_tablet316.json]
    wav のフォルダ:
      tablet303.wav = tablet303.mp4 の音 (ffmpeg -i tablet303.mp4 -vn -ac 2 -ar 44100)
      track08.wav・track14.wav・track18.wav = 届いた wma をそのまま wav に (ffmpeg -i <wma> -ac 2 -ar 44100)
      track08_A.wav = python scala.py track08.wav track08_A.wav 1,3,6,8,10 18    (+1 半音で A♯ の短音階に: 外 = 黒い鍵盤の 5 つ)
      track14_A.wav = python scala.py track14.wav track14_A.wav 0,2,5,7,10 18    (−3 半音で A♯ の短音階に: 外 = ド・レ・ファ・ソ・シ♭)
      track18_A.wav = python scala.py track18.wav track18_A.wav 1,3,6,8,11 18    (−4 半音で A♯ の短音階に: 外 = レ♭・ミ♭・ソ♭・ラ♭・シ)
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet316.json'
E = lambda k, v: float(os.environ.get(k, v))
G303 = E('G303', '0.265')                                    # 土台 tablet303 の音量 (これまでのテープと同じ。そのまま、つまみは動かさない)
GK = E('GK', '0.18')                                        # トラックのつまみの基準 (これに、窓ごとの量 KN を掛ける)
RATIO = E('RATIO', '6.0')                                   # 調合の比: tablet303 はトラックより 6 dB 大きい (エネルギーで 4 対 1)
SOLO = E('SOLO', '3.0')
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒; 境目をまたいで)
FIXPEAK = E('FIXPEAK', '1.00')
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
R303 = 'tablet303'
RTK = {'T14': 'track14', 'T8': 'track08', 'T18': 'track18'}          # 元の録音 (和音の読み取り・画面の波形用)
RTA = {'T14': 'track14_A', 'T8': 'track08_A', 'T18': 'track18_A'}    # A♯ の短音階のふるいに通したもの
# synth は wav ごとに全体の rms をそろえる。ふるいに通した写しは、元より小さい。その分を掛けて、元の大きさの関係に戻す (帯域 60 Hz〜8 kHz の実効値の比)
CF = {'T14': 0.878, 'T8': 0.955, 'T18': 0.915}
T303_DUR = 451.0                                            # tablet303 の長さ (秒)
T0 = 0.0                                                    # tablet303 を曲の頭から (tablet303 自身の初めの 2 小節 = 8 秒が無音なので、それが曲の出だしの無音になる)
# 3 つのトラック: (段の名前, 曲の始まり, 曲の終わり, 移す半音, 録音の内側の始まり)。tablet303 の活発な段の下だけに当てる。
#   転換 (III La diesis 184〜205)、白い鍵盤だけの段 (VI Sogno 287〜313)、終わりの Amen・Ricordo (382〜) は、tablet303 だけにする (トラックは休む)
TRK = [('T14', 16.0, 176.0, -3, 0.0), ('T8', 197.0, 278.0, 1, 0.0), ('T18', 305.0, 374.0, -4, 0.0)]
# tablet303 のつまみ: そのまま (動かさない)。小さな山だけ、鍵盤と 4 対 1 で混ぜられる幅に収める
M303 = json.loads(os.environ.get('M303', '[]'))            # [(元の秒, 倍率, 動かす時間)]。既定は空 (そのまま)
# トラックのつまみ: 録音ごとに、時間の順 (約 8 秒の窓ごと)。量った結果
KN = json.loads(os.environ.get('KN', '{"T14":[1.066,1.262,1.181,1.09,0.705,0.682,1.265,0.904,0.731,0.954,2.0,2.0,1.529,1.46,1.469,0.803,1.272,0.689,0.95,1.498],"T8":[1.68,1.9,1.646,2.0,1.688,0.758,1.046,1.159,1.254,1.515],"T18":[0.784,1.081,1.464,1.366,0.388,0.744,0.54,0.626,0.869]}'))
HUSH = E('HUSH', '0.5')
KHUSH = json.loads(os.environ.get('KHUSH', '{"T14":[[74.0,80.7],[121.1,127.8]],"T8":[[42.9,51.5]],"T18":[[6.1,12.2],[24.3,36.5]]}'))          # 息をひそめる所 (録音の秒)
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
RATE = lambda semis: 2 ** (semis / 12.0)
COL303, COLTK = (170, 225, 190), [(150, 195, 240), (245, 215, 150), (210, 170, 235)]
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
def run303():
    """土台 tablet303 を、曲の T0 秒から、そのまま回す。つまみ M303 (既定は空)"""
    pts = [(0.0, 1.0, 0.5)] + sorted(M303, key=lambda m: m[0]); out = []
    for k, (o, m, xf) in enumerate(pts):
        nxt = pts[k + 1] if k + 1 < len(pts) else None; e = (nxt[0] + nxt[2]) if nxt else T303_DUR; fo = (nxt[2] if nxt else 3.0)
        out.append(play(R303, T0 + o, G303 * m, 0, o, e - o, 0, COL303, '土台 tablet303 — そのまま (A♯ の短音階)。tablet303 が 4、トラックが 1' if k == 0 else '', 'T303', fin=(0.5 if k == 0 else xf), fout=fo))
    return shade(R303, out)
def windows(a, b):
    n = max(1, int(round((b - a) / 8.0)))
    while n > 1 and (b - a) / n < 5.0: n -= 1
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def track(name, a_song, b_song, semis, off0, tag):
    """トラック name を、曲の a_song〜b_song 秒に、semis 半音で (速さごと移す)。録音の off0 秒から。約 8 秒の窓に分けて、つまみを決める。
    返すのは (段の並び, 窓ごとの [段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB])"""
    r = RATE(semis); col = COLTK[['T14', 'T8', 'T18'].index(name)]; rid = RTA[name]
    ws = windows(a_song, b_song); kn = list((KN or {}).get(name) or [1.0] * len(ws)); assert len(kn) == len(ws), (name, len(kn), len(ws))
    kind = ['pair'] * len(ws)
    for j, (wa, wb) in enumerate(ws):
        oc = off0 + (((wa + wb) / 2) - a_song) * r                         # 窓のまん中の、録音の秒
        if HUSH < 1.0 and any(ha <= oc < hb for ha, hb in KHUSH.get(name, [])): kind[j] = 'fixed'; kn[j] = kn[j] * HUSH
    out = []; wins = []; n = len(ws)
    for j, (wa, wb) in enumerate(ws):
        s = wa if j == 0 else wa - XF / 2; e = wb if j == n - 1 else wb + XF / 2; fi = 1.0 if j == 0 else XF; fo = 3.0 if j == n - 1 else XF
        off = off0 + (s - a_song) * r; dur = (e - s) * r
        assert fi <= (e - s) / 3 + 1e-6 and fo <= (e - s) / 2 + 1e-6, ('fade', name, j)
        out.append(play(rid, s, GK * kn[j], semis, off, dur, 1, col, (tag if j == 0 else ''), name, fin=fi * r, fout=fo * r))
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        wins.append([name, round(wa, 3), round(wb, 3), round(b0, 3), round(b1, 3), kn[j], kind[j], RATIO])
    return shade(RTK[name], out), wins

TTAG = {'T14': 'トラック 14 — 3 半音下げて (A♯ の短音階)。tablet303 が 4、トラックが 1', 'T8': 'トラック 8 — 1 半音上げて (A♯ の短音階)。tablet303 が 4、トラックが 1', 'T18': 'トラック 18 — 4 半音下げて (A♯ の短音階)。tablet303 が 4、トラックが 1'}
BASE = run303()
TL = []; WINS = []; SPAN = {}
for name, a, b, s, off0 in TRK:
    cl, ws = track(name, a, b, s, off0, TTAG[name]); TL.append(cl); WINS += ws; SPAN[name] = (a, b, s, off0)
PLAYS = BASE + [p for tl in TL for p in tl]
TEND = T0 + T303_DUR; END = TEND
TOTAL = int(E('TOTAL', str(int(math.ceil((END + 4.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(TRK[0][1]), bar(TRK[1][1]), bar(TRK[2][1])]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    c303 = CH[R303]
    if T0 <= q < T0 + T303_DUR: return tr(c303['chords'][min(int((q - T0) / c303['win']), len(c303['chords']) - 1)], 0)
    return 'Bbm'
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM = 60; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'I. Introitus — tablet303 だけ (♩=60)', '初めの 2 小節は無音。2 小節から tablet303 (A♯ の短音階、そのまま)')
    P_.section(SB[1], 'II. Con la traccia 14 — トラック 14 を調合', '%s から、トラック 14 (3 半音下げて、A♯ の短音階) を 6 dB 下で。tablet303 の段 (Notte・Requiem) の下に' % mmss(TRK[0][1]))
    P_.section(SB[2], 'III. Con la traccia 8 — トラック 8 に替わる', '%s (tablet303 の La diesis) から、トラック 8 (1 半音上げて) に替わる。フーガの下に' % mmss(TRK[1][1]))
    P_.section(SB[3], 'IV. Con la traccia 18 — トラック 18 に替わる', '%s (tablet303 の Ritorno) から、トラック 18 (4 半音下げて) に替わる。伸びた主題と Amen の下に。%s にトラックが終わり、tablet303 だけで閉じる' % (mmss(TRK[2][1]), mmss(TRK[2][2])))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH.get(rid, {}); r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * 60 / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **kw)

BPM = 60
SEC = [['I tablet303 だけ (出だし)', T0, TRK[0][1]]] + [['%s %s (%+d)' % (nm, {'T14': 'トラック 14', 'T8': 'トラック 8', 'T18': 'トラック 18'}[nm], s), a, b] for nm, a, b, s, _ in TRK] + [['  終わり (tablet303 だけ)', TRK[2][2], END]]
TSPANS = [[a, b] for _, a, b, _, _ in TRK]
META = {'style': 'recsampler', 'bank': BANKP, 'rec_lanes': True, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': FIXPEAK,
        'title': 'Requiem BADA — CCCXVI · La ricetta',
        'subtitle': 'tablet303 に、トラック 14・8・18 を薬剤の調合: すべて A♯ の短音階に。♩=60',
        'footer': ['tablet303 (声を外した曲、A♯ の短音階) が土台で、そのまま鳴る。トラック 14・8・18 を、A♯ の短音階にふるって、順に下へ重ねる。',
                   '比: tablet303 が 4、トラックが 1。約 8 秒ごとに量って、トラックのつまみを決める。トラックは、その所の音階のふるいに通す (音階の外の音を 18 dB 下げる)。',
                   '速さも高さもそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'ratio_db': RATIO, 'solo_db': SOLO, 'xf': XF, 'hush': HUSH, 'lo': 0.25, 'hi': 2.0, 'kstems': ['T14', 'T8', 'T18'], 'tstems': ['T303'], 'end': END, 'tapes': [[T0, TEND]],
                 'pairspans': TSPANS, 'windows': WINS, 'sections': SEC,
                 'views': [['初め', 6, 30], ['トラック 14 の入り', int(TRK[0][1] - 6), int(TRK[0][1] + 18)], ['14 → 8', int(TRK[1][1] - 10), int(TRK[1][1] + 14)], ['8 → 18', int(TRK[2][1] - 10), int(TRK[2][1] + 14)], ['終わり', int(TRK[2][2] - 14), int(END + 6)]],
                 'profiles': [['tablet303 (土台; そのまま)', 'tape', [[T0, TEND]]], ['トラック 14 (A♯ のふるい)', 'keys', [[TRK[0][1], TRK[0][2]]]], ['トラック 8 (A♯ のふるい)', 'keys', [[TRK[1][1], TRK[1][2]]]], ['トラック 18 (A♯ のふるい)', 'keys', [[TRK[2][1], TRK[2][2]]]],
                              ['曲の全部', 'mix', [[T0, END]]]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=316, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'),
          '| tablet303 %.1f〜%.1f | %s | 段落 %s' % (T0, TEND, ' '.join('%s %.1f〜%.1f (%+d)' % (nm, a, b, s) for nm, a, b, s, _ in TRK), SB))
    print('窓の数: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in ('T14', 'T8', 'T18')) + ' | pair %d、fixed %d: %s' % (sum(w[6] == 'pair' for w in WINS), sum(w[6] == 'fixed' for w in WINS), ' '.join('%s %.1f〜%.1f' % (w[0], w[1], w[2]) for w in WINS if w[6] == 'fixed')))
    for k, e in enumerate(d['extras']):
        if e['grp'] == 'T303' or e['tag']: print('  %3d %7.2f - %7.2f s  gain %.3f  semis %+d  off %6.2f  fin %.2f fout %.2f  %-4s %s' % (k, e['t'], e['t'] + e['d'], e['gain'], e['semis'], e['off'], e['fin'] or 0, e['fout'] or 0, e['grp'], e['tag']))
