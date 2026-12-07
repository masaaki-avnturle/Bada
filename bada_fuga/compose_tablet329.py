#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXIX · Le due tracce, da capo a fine (トラック 18 とトラック 8 を全体の下に通して、tablet209 に tablet326 を重ねる — 声は光輪様ひとり)
  依頼: 「トラック18とトラック8を全体に通して、tablet209にtablet326を重ねて、作ってください」
  読み方 (こちらの判断):
    前の依頼 (CCCXXVIII) と同じ言葉で、月読様の声の所だけが無い。だから、CCCXXVIII から月読様の声を除いた形にした。そのほかの読み方は CCCXXVIII と同じ:
      ・tablet209 = 光輪様の声 + トラック 18 + トラック 8。その声は tablet326 にもう入っている (同じ声を取り出して置き直したもの)。
        できあがった 2 曲をそのまま足すことはしない: 同じ声が、違う言葉を同時に話すことになる。黒い鍵盤の所は、ニ短調の tablet209 と半音でぶつかる
      ・tablet209 の残りの半分 = トラック 18 とトラック 8 を、tablet326 の全体の下に通す。高さは鍵盤の色に合わせる (作りは compose_tablet328.py)
    声は tablet326 のまま (光輪様ひとり。同じ大きさ、同じ置き方)。鍵盤も tablet326 のまま
    下のテープのつまみは、CCCXXVIII で量ったもの (下は鍵盤に合わせて量るので、声の数に関わらない)
  鍵盤は、速さも高さも変えない。楽器は何も加えない。これは音楽で、薬ではない
  使い方: python compose_tablet329.py <wav のフォルダ> <chords327.json> [score_tablet329.json]
    wav のフォルダ: compose_tablet328.py と同じもの (voce328.wav は要らない)
"""
import sys, os, json
if len(sys.argv) < 4: sys.argv.append('score_tablet329.json')
os.environ.setdefault('VDUO', '1.0')                         # 光輪様の声は、どこでも tablet326 の大きさのまま (CCCXXVIII では、月読様と重なる所を 1.75 dB 下げていた)
E = lambda k, v: float(os.environ.get(k, v))
import compose_tablet328 as C                                # トラック 18・トラック 8 を全体の下に通した楽譜 (CCCXXVIII)。ここから月読様の声を除く
from compose import *
import compose
B = C.B; OUT = B.OUT; KEYS = B.KEYS; VT = B.VT; SB = B.SB; mmss = B.mmss; PH_T = C.PH_T; DL = C.DL
B.PLAYS[:] = [p for p in B.PLAYS if p['grp'] not in ('U', 'UH')]                 # 月読様の声と、その響きを除く
LANE = {0: 0, 2: 1, 3: 2, 4: 3, 5: 4}                        # 段の並び: 声、トラック 18、トラック 8、鍵盤、下のテープ
for p in B.PLAYS: p['lane'] = LANE[p['lane']]

def build():
    P_ = Piece(B.TOTAL)
    for q in range(B.TOTAL * BPB): P_.harm[q] = B.harm_at(q)
    for k in range(B.TOTAL): P_.tempo[k] = B.BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, B.TOTAL)
    P_.section(SB[0], 'Incipit — 声の初めの言葉に、トラック 18 とトラック 8 (♩=60)', '初めの 2 小節は無音。%s・%s・%s に、声の初めの言葉。言葉の 3.4 秒後に、トラック 18 の頭。%s から、トラック 8 が下に' % (VT[0], VT[1], VT[2], mmss(PH_T[0] + DL)))
    P_.section(SB[1], 'I. 12/04 20:16 — トラック 18 とトラック 8 が下を流れる', '%s から 1 つ目の録音。トラック 18 は、初めからそのまま続いて、自分の終わり (%s) まで。トラック 8 と tablet89 も下に' % (mmss(KEYS[0][3]), mmss(C.P18_END[0])))
    P_.section(SB[2], 'II. 12/07 15:48 — 下に tablet209 の真ん中', '%s から 2 つ目の録音。下は tablet209 の真ん中 (トラック 8 とトラック 18)。ここは tablet326 のまま' % mmss(KEYS[1][3]))
    P_.section(SB[3], 'III. 12/07 15:55 — トラック 18 が頭から (白い鍵盤)', '%s から 3 つ目の録音。%s の言葉の 3.4 秒後に、トラック 18 が頭から (そのままの高さ)。トラック 8 も一緒に入って、曲の終わりまで' % (mmss(KEYS[2][3]), VT[12]))
    P_.section(SB[4], 'IV. 12/07 15:57 — トラック 18 が頭から (黒い鍵盤)', '%s から 4 つ目の録音。%s の言葉の 3.4 秒後に、トラック 18 が頭から (1 半音上)。そのまま、この録音の終わりまで' % (mmss(KEYS[3][3]), VT[13]))
    P_.section(SB[5], 'V. 12/07 16:00 — トラック 18 が頭から', '%s から 5 つ目の録音。トラック 18 が頭から。声の終わりの 2 包は %s から' % (mmss(KEYS[4][3]), VT[14]))
    P_.section(SB[6], 'Explicit — 初めの言葉が、もう 1 度', '%s に、声の初めの言葉。3.4 秒後に、トラック 18 の頭。トラック 8 は、自分の終わりの和音で消える' % VT[16])
    return P_

META = dict(C.META); D0 = dict(C.META['dose'])
for k in ('ustems', 'uspans'): D0.pop(k, None)
META.update({'title': 'Requiem BADA — CCCXXIX · Le due tracce, da capo a fine', 'fixed_peak': E('FIXPEAK', '1.24'),
             'subtitle': 'トラック 18 と 8 を全体の下に通して、tablet209 に tablet326 を重ねる。声は光輪様ひとり。♩=60',
             'footer': ['tablet326 の声と鍵盤は、そのまま。トラック 18 は鍵盤の録音ごとに頭から、トラック 8 は 6 半音下げてゆっくり、曲の全体の下に通す。',
                        'トラック 18 とトラック 8 は、tablet209 の、声のほかの半分。高さは鍵盤の色に合わせる。下の合計は、鍵盤の 5 dB 下。声のいる間、曲の言葉の帯域は、声の 6 dB 下を超えない。',
                        '速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % B.TOTAL],
             'dose': D0})

if __name__ == '__main__':
    compose.main(OUT, seed=329, bpm=B.BPM, builder=build, meta=META, extras=B.extras, post=B.post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')))
    print('段: ' + ' '.join('%s %d' % (g, sum(e.get('grp') == g for e in d['extras'])) for g in ['V', 'VH', 'K', 'A1', 'A5', 'A7'] + D0['kstems']))
