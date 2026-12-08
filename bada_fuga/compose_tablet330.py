#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXX · Incipit sopra l'aureola (tablet209 を、できあがった音のまま頭から下に流して、tablet326 を重ねる)
  依頼: 「トラック18とトラック8を全体に通して、tablet209にtablet326を重ねて、作ってください」→ CCCXXIX の後の「お願いします」
    (CCCXXIX の終わりに出した別の読み方 = 「tablet209 を、できあがった音のまま頭から下に流す形」を、という返事と読んだ)
  作り (こちらの判断):
    tablet209 (光輪様の声 2 回 + トラック 18 + トラック 8。11 分 51 秒) を、速さも高さも変えず、切らずに、頭から 1 回だけ下に流す。つまみも 1 つの値のまま (窓ごとに量り直さない)
    tablet326 (声・5 つの鍵盤・下のテープ) は、そのまま上に重ねる。トラック 18 とトラック 8 は、tablet209 の中にいる (CCCXXVIII・CCCXXIX の通し方は使わない)
    tablet209 の頭を置く所: 曲の 18.58 秒。tablet326 の 3 回目の言葉 (0:32) と、tablet209 の中の声の初めの言葉が、同じ瞬間になる
      (tablet326 の声は、tablet209 から取り出した同じ声。量ると、取り出した声の 0 秒 = tablet209 の 8.0000 秒)。トラック 18 は、tablet209 のとおり、その言葉の 2.6 秒後から 6 秒かけて入る
    tablet209 が鳴るのは、白い鍵盤の所と、初め。下げる所は 2 種類 (つまみを動かすだけ。テープは止めずに回り続ける):
      ・黒い鍵盤の所と、色が混ざる所: 音を出さない。tablet209 はニ短調で、黒い鍵盤とは半音でぶつかる (鍵盤 × tablet209 の指数の中央: 黒い鍵盤の所 0.44、色が混ざる所 0.38、白い鍵盤の所 0.29)。
        黒い鍵盤の所は、tablet326 の黒い鍵盤用のテープが下を受け持つ。色が混ざる所は、tablet326 と同じに鍵盤だけ
      ・tablet209 の中で、トラックが鳴っていなくて声だけの所: 半分に (声が白い鍵盤と濁る: 0.34〜0.49)
    tablet326 の下のテープ: tablet209 が普通の大きさで鳴っている所は 9 dB 下 (合わせて、鍵盤の 6 dB 下)。そのほかは tablet326 のまま 6 dB 下。
      tablet209 が自分で小さい所 (鍵盤より 13 dB 以上小さい窓: トラック 8 の静かな入り、真ん中の終わり、トラック 18 の終わり) も 6 dB 下のまま
    初め: tablet326 の下 (1 半音上げた tablet89 = 変ホ短調) は、tablet209 (ニ短調) のトラック 18 が入る所 (0:36〜0:40) で消える。0:49 に、黒い鍵盤と一緒に戻る
  鍵盤は、速さも高さも変えない。楽器は何も加えない。これは音楽で、薬ではない
  使い方: python compose_tablet330.py <wav のフォルダ> <chords327.json> [score_tablet330.json]
    wav のフォルダ: compose_tablet326.py と同じもの (tablet209.wav は、動画の音をそのまま wav にしたもの)
"""
import sys, os, json
if len(sys.argv) < 4: sys.argv.append('score_tablet330.json')
E = lambda k, v: float(os.environ.get(k, v))
KN = json.loads(os.environ.get('KN', '{"W89":[0.685,0.875,1.011,1.13,0.873,0.539,0.613,0.648,0.734,0.789,1.077,0.712,1.349,1.465,0.704,1.241,0.772,0.569,0.653,0.538,1.13,1.208,0.485,0.945,0.573,0.462,0.736,0.79,0.471,1.016,0.833,0.518,0.661,0.549,0.653,0.816],"B89":[0.7,0.878,1.032,0.493,0.773,1.163,0.942,0.944,1.89,2.0,0.593],"W209":[2.0,2.0,2.0,2.0,1.796,1.146,1.197,1.238,0.614,0.597,0.513,0.491,0.689,0.449,0.696,1.195,0.368,0.745,0.542,0.642,0.924,1.212,1.048,1.826],"B209":[0.799,0.645],"T324":[0.298,0.544,0.745,0.722,0.311,0.601,0.965,0.438,0.471,0.8,0.745,0.636,0.879,0.756,0.989]}'))                 # tablet326 の下のテープのつまみ: 段ごとに、窓の順 (この曲で量り直したもの)
KHUSH = json.loads(os.environ.get('KHUSH', '{"T324":[8]}'))           # 息をひそめる窓 (tablet326 と同じ所)
if KN: os.environ['KN'] = json.dumps(KN)
os.environ['KHUSH'] = json.dumps(KHUSH)
import compose_tablet326 as B                               # tablet326 の楽譜 (声・鍵盤・下のテープ)
from compose import *
import compose
OUT = B.OUT; KEYS = B.KEYS; VT = B.VT; SB = B.SB; mmss = B.mmss
T3 = [t for w, t in B.VPLAN if w == 0][0]                    # 3 回目の言葉 (曲の秒)。ここから、声は 1〜3 包目を続けて話す
V_AT = 8.0                                                   # tablet209 の中で、声の 0 秒が来る所 (量った: 1 回目 8.0000 秒、2 回目 408.0000 秒)
TS = E('TS', str(round(T3 - B.PH0 - V_AT, 2)))               # tablet209 の頭を置く曲の秒 (= 18.58)。3 回目の言葉が、tablet209 の声の初めの言葉と同じ瞬間になる
T209_A, T209_B = 8.0, 704.0                                  # tablet209 の、音のある所 (元の秒)。初めの 8 秒は無音、704 秒から先は −58 dB より小さい
TRK = [(16.0, 165.0), (208.0, 395.0), (408.0, 520.0), (608.0, 697.0)]      # tablet209 の中で、トラック 18・トラック 8 が鳴っている所 (元の秒; compose_tablet209.py のとおり)
G0 = E('G0', '0.598')                                        # tablet209 のつまみ (1 つの値)。トラックが鳴っている白い鍵盤の所で、鍵盤との差の中央が 9 dB になるように量った
G_INC = E('G_INC', '1.266')                                  # 初め (鍵盤のいない所) のつまみ: トラック 18 が −28.0 dB になるように量った (声の 6 dB 下。tablet327 の頭は −26.0 dB だった)
HUSH_T = json.loads(os.environ.get('HUSH_T', '[]'))          # そのほかに、息をひそめる窓 (番号)
WEAK = json.loads(os.environ.get('WEAK', '[22,23,24,25,26,43,44,45,48,81,82,83]'))     # tablet209 が自分で小さい窓 (番号; 量った: 鍵盤より 13 dB 以上小さい)。tablet326 の下は 6 dB 下のまま
RB_W = E('RB_W', '9.0')                                      # tablet326 の下のテープ: tablet209 が普通の大きさで鳴っている所は 9 dB 下。そのほかは tablet326 のまま 6 dB 下
SOLO_R = E('SOLO_R', '9.0')                                  # 鍵盤が休む所 (8:24) の、tablet326 の下のテープ: 鍵盤の平均の 9 dB 下 (tablet209 と合わせて、tablet326 と同じくらい)
T_HAND, FO_HAND = E('T_HAND', '40.0'), E('FO_HAND', '4.0')   # 初めの下 (1 半音上げた tablet89) が消える所と、消える時間
COLT = (255, 190, 120); B.COLB['T209'] = COLT
# 段の並び: 声、鍵盤、tablet326 の下のテープ、tablet209 (いちばん下)
# 鍵盤の色の区間 (曲の秒): x (混ざる所) も入れる。r (鍵盤が休む所) は前後とつなぐ
RUNS = []
for k, cmap in enumerate(B.COLOR):
    rs = []
    for fa, fb, c in cmap:
        if rs and (c == 'r' or (rs[-1][3] and c == rs[-1][2])): rs[-1][1] = B.ksong(k, fb); rs[-1][3] = c == 'r'
        else: rs.append([B.ksong(k, fa), B.ksong(k, fb), c, False])
    RUNS += [(a, b, c, KEYS[k][4] if j == len(rs) - 1 else 0.0, k) for j, (a, b, c, _) in enumerate(rs)]
color_at = lambda t: next((c for a, b, c, _, _ in RUNS if a <= t < b), '-')
# tablet209: 1 本のテープ。窓は、鍵盤の色の区間に合わせて切る (compose_tablet326 の bed() を、色の区間を全部入れた並びで使う)。つまみは量らずに、決まりで置く
KS0 = B.KSPAN; B.KSPAN = [(a, b, fo) for a, b, c, fo, k in RUNS]
TL, TW = B.bed('T209', 'tablet209', TS + T209_A, TS + T209_B, 0, T209_A, 0.5, 3.0, None, 0.0, 0)
B.KSPAN = KS0
KIND = []                                                    # 窓の種類: inc = 初め、m = 音を出さない (黒い鍵盤・色が混ざる)、v = 声だけ、h = 息をひそめる、g = 普通
for j, w in enumerate(TW):
    a, b = w[1], w[2]; mid = (a + b) / 2; c = color_at(mid); trk = sum(max(0.0, min(b - TS, y) - max(a - TS, x)) for x, y in TRK) / (b - a)
    kd = 'inc' if mid < KEYS[0][3] else 'm' if c in ('b', 'x') else 'v' if trk < 0.5 else 'h' if j in HUSH_T else 'g'
    kn = {'inc': G_INC, 'm': 0.0, 'v': G0 * B.HUSH, 'h': G0 * B.HUSH, 'g': G0}[kd]
    KIND.append(kd); TL[j]['gain'] = B.GK * kn; w[5] = round(kn, 4); w[6] = 'fixed'; w[7] = 0.0
TL[0]['tag'] = 'tablet209 — できあがった音のまま、頭から (速さも高さもそのまま)'
for c in TL: c['lane'] = 3
T_END = TS + T209_B
tape_kind = lambda t: next((('weak' if j in WEAK else kd) for j, (w, kd) in enumerate(zip(TW, KIND)) if w[1] <= t < w[2]), '-')
# tablet326 の下のテープ: tablet209 が普通の大きさで鳴っている所は 9 dB 下に。鍵盤が休む所も 9 dB 下に
for w in B.WINS:
    mid = (w[1] + w[2]) / 2
    if w[0] in ('W89', 'W209') and w[6] == 'pair' and tape_kind(mid) == 'g': w[7] = RB_W
    if w[0] == 'W89' and w[6] == 'solo' and KEYS[0][3] < mid < T_END: w[7] = SOLO_R
# 初めの下 (1 半音上げた tablet89): tablet209 のトラック 18 が入る所で消える (同じ所に、半音ちがいの 2 つの調を置かない)
p0 = [p for p in B.PLAYS if p['grp'] == 'B89'][0]; w0 = [w for w in B.WINS if w[0] == 'B89'][0]; assert abs(p0['beat'] - B.T_INC) < 1e-6 and w0[6] == 'solo', (p0['beat'], w0)
r0 = B.RATE(p0['semis']); p0['dur'] = (T_HAND - p0['beat']) * r0; p0['fout'] = FO_HAND * r0; w0[2] = T_HAND; w0[4] = min(w0[4], T_HAND - FO_HAND)
TLS = B.shade('tablet209', TL)
B.PLAYS += [c for c in TLS if c['gain'] > 0]                 # 音を出さない窓 (黒い鍵盤の所・色が混ざる所) は、段を置かない
BN = B.BNAMES + ['T209']
WINS = B.WINS + TW

def build():
    P_ = Piece(B.TOTAL)
    for q in range(B.TOTAL * BPB): P_.harm[q] = B.harm_at(q)
    for k in range(B.TOTAL): P_.tempo[k] = B.BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, B.TOTAL)
    P_.section(SB[0], 'Incipit — 3 回目の言葉で、tablet209 が頭から流れ出す (♩=60)', '初めの 2 小節は無音。%s・%s は声と tablet89。%s の言葉と一緒に、tablet209 の中の声が同じ言葉を話す。続いて、トラック 18 が入る' % (VT[0], VT[1], VT[2]))
    P_.section(SB[1], 'I. 12/04 20:16 — 下に tablet209 の初め (声とトラック 18)', '%s から 1 つ目の録音。黒い鍵盤の所では、tablet209 は音を出さずに回る (ニ短調のままでは、半音でぶつかる)。%s から白い鍵盤で、戻る' % (mmss(KEYS[0][3]), mmss(B.ksong(0, 31.05))))
    P_.section(SB[2], 'II. 12/07 15:48 — 下に tablet209 の真ん中 (トラック 8 とトラック 18)', '%s から 2 つ目の録音。%s に、tablet209 のトラック 8 が頭から。%s に、トラック 18 の 2 回目。5 半音下げた写し (tablet326 の下) も一緒に' % (mmss(KEYS[1][3]), mmss(TS + 208.0), mmss(TS + 240.0)))
    P_.section(SB[3], 'III. 12/07 15:55 — 下に tablet209 のトラック 8 の続き', '%s から 3 つ目の録音。%s に、tablet209 のトラック 8 の続きが入る (2 回目の声も、その中で小さく)。tablet89 も下に' % (mmss(KEYS[2][3]), mmss(TS + 408.0)))
    P_.section(SB[4], 'IV. 12/07 15:57 — 黒い鍵盤。tablet209 は音を出さずに回る', '%s から 4 つ目の録音 (黒い鍵盤)。下は tablet324 (tablet326 のまま)。tablet209 は、音を出さずに回り続ける' % mmss(KEYS[3][3]))
    P_.section(SB[5], 'V. 12/07 16:00 — tablet209 が、自分の終わりまで', '%s から 5 つ目の録音。tablet209 のトラック 18 が戻って、自分の終わり方で消える (%s ごろ)。声の終わりの 2 包は %s から' % (mmss(KEYS[4][3]), mmss(TS + 697.0), VT[14]))
    P_.section(SB[6], 'Explicit — 初めの言葉が、もう 1 度', '%s に、声の初めの言葉が戻る。下は tablet89 だけ (tablet326 のまま)' % VT[16])
    return P_

META = dict(B.META); D0 = dict(B.META['dose']); DMS = [2, 4, 5, 7, 9, 10, 0]
spans_of = lambda kds: [[w[1], w[2]] for w, kd in zip(TW, KIND) if kd in kds]
D0.update({'kstems': BN, 'windows': WINS, 'pairspans': [[a, b] for a, b, c, _, _ in RUNS if b - a > 4.0],
           'tape': {'start': TS, 'a': T209_A, 'b': T209_B, 'g0': G0, 'g_inc': G_INC, 'kinds': KIND, 'weak': WEAK, 'full': spans_of('g'), 'half': spans_of('vh'), 'mute': spans_of('m'), 'inc': spans_of(['inc']),
                    'white': [[a, b] for a, b, c, _, _ in RUNS if c == 'w'], 'black': [[a, b] for a, b, c, _, _ in RUNS if c == 'b'], 'mixed': [[a, b] for a, b, c, _, _ in RUNS if c == 'x']},
           'scales': B.META['dose']['scales'] + [['下: tablet209 (そのまま)', 'T209', spans_of('g') + spans_of(['inc']), DMS, 'ニ短調の音階']],
           'sections': [['初め (声と tablet209 の頭)', B.T_INC, KEYS[0][3]]] + B.SEC[1:]})
META.update({'title': 'Requiem BADA — CCCXXX · Incipit sopra l\'aureola', 'fixed_peak': E('FIXPEAK', '1.24'),
             'subtitle': 'tablet209 を、できあがった音のまま頭から下に流して、tablet326 を重ねる。♩=60',
             'footer': ['tablet209 (光輪様の声・トラック 18・トラック 8) は、速さも高さも変えず、切らずに、頭から 1 回。つまみも 1 つの値のまま。3 回目の言葉が、tablet209 の声の初めの言葉と同じ瞬間。',
                        'tablet326 の声と鍵盤と下のテープは、そのまま上に。tablet209 が鳴るのは、白い鍵盤の所と初め。黒い鍵盤の所と色が混ざる所では、音を出さずに回る (ニ短調が半音でぶつかる)。',
                        '速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % B.TOTAL],
             'dose': D0})

if __name__ == '__main__':
    compose.main(OUT, seed=330, bpm=B.BPM, builder=build, meta=META, extras=B.extras, post=B.post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')), '| tablet209 の頭 %.2f 秒、終わり %.1f 秒' % (TS, T_END))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BN) + ' | ' + ' '.join('%s %d' % (k, sum(w[6] == k for w in WINS)) for k in ('pair', 'solo', 'lift', 'fixed')))
    tot = lambda kds: sum(w[2] - w[1] for w, kd in zip(TW, KIND) if kd in kds)
    print('tablet209 の窓 %d 個: 普通 %d 個 (%.0f 秒)、半分 %d 個 (%.0f 秒: 声だけ %d、ほか %d)、音を出さない %d 個 (%.0f 秒)、初め 1 個 (%.0f 秒)' % (len(TW), KIND.count('g'), tot('g'), sum(k in 'vh' for k in KIND), tot('vh'), KIND.count('v'), KIND.count('h'), KIND.count('m'), tot('m'), tot(['inc'])))
    print('  ' + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], kd) for j, (w, kd) in enumerate(zip(TW, KIND))))
    print('tablet326 の下で 9 dB 下にした窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm and w[7] == RB_W and w[6] == 'pair' for w in B.WINS)) for nm in ('W89', 'W209')) + ' | 初めの下: %.1f〜%.1f 秒' % (w0[1], w0[2]))
