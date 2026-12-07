#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXVII · Incipit e le due tracce (tablet326 の、初めの言葉が聞こえる所に、トラック 18 とトラック 8 を重ねる — 声とトラック 18 は、同じ組み合わせをくり返す)
  依頼: 「tablet326に、始めの声の聞こえる個所に、トラック18とトラック8を重ねて、声とトラック18の重なりの洗脳的な組み合わせをして、曲を作ってください」
  読み方 (こちらの判断):
    「tablet326 に」= tablet326 は、そのまま (声・5 つの鍵盤・下のテープ、つまみも同じ)。その楽譜 (compose_tablet326.py) を読み込んで、段を足す
    「始めの声の聞こえる個所」= 声の初めの言葉が聞こえる所。tablet326 では 6 か所: 0:08・0:20・0:32 (初めの 3 回)、7:09、9:16、12:30
    「声とトラック 18 の重なりの洗脳的な組み合わせ」= 音楽の作り方として読む: 同じ言葉に、同じ節を、同じ間合いで重ねて、それをくり返す。
      ・トラック 18 は、頭の節 (ニ短調で始まる 9 秒) を使う。声の言葉が始まって 3.4 秒後に、初めの音が入る。この 3.4 秒は、tablet209 (この声が初めにトラック 18 と重なっていた曲) と同じ間合い
      ・高さは 1 半音上げる (変ホ短調)。元の高さのままだと、声の言葉との濁りの指数が 0.37〜0.42。1 半音上げると 0.31〜0.32 (調律 440 Hz で量った)。初めの下のテープ (1 半音上げた tablet89) とも同じ調になる
      ・初めの 3 回は、12 秒ごとに同じ形: 声が先に 3.4 秒、そこへトラック 18 の頭、次の言葉の前に消える。3 回目は、声と同じく、そのまま節の終わり (属和音) まで続いて、1 つ目の鍵盤へ渡す
    「トラック 8 を重ねて」= トラック 8 は、いちばん下の地 (じ) にする。頭から、6 半音下げて (イ短調が変ホ短調になる。速さは 0.707 倍)。
      和音が 3.4 秒ごとに替わる速さになる (声の言葉からトラック 18 までの間合いと同じ長さ)。トラック 18 と一緒に入る (声の出だしの 3.4 秒は、声だけ)。
      初めの所では、そのまま鳴り続けて、1 つ目の鍵盤が入る所で消える。終わりの所だけは、2 つ目の和音から始めて、長調の和音 (G♭) で消える
    白い鍵盤の所 (7:09) には重ねない (tablet326 のまま): 白い鍵盤に合う高さ (そのまま・+2・−5・+7・−10) では、同じ間合いで声との指数が 0.35〜0.46 にしかならない。
      WHITE=1 で、そのままの高さの写しを小さく重ねる形も残してある (試した: 声 × トラック 18 が 0.46)
    声と結ぶ (bond) のは tablet326 と同じ: 声のいる間、曲 (足した段も) の言葉の帯域は、声の 6 dB 下を超えない
  鍵盤は、速さも高さも変えない。楽器は何も加えない。これは音楽で、薬ではない
  使い方: python compose_tablet327.py <wav のフォルダ> <chords327.json> [score_tablet327.json]
    wav のフォルダ: compose_tablet326.py と同じもの + ふるいに通した写し (scala.py): t18_b.wav = トラック 18 の 1,3,6,8,11 を下げたもの (1 半音上げると G♭ の長音階)、
      t18_w.wav = トラック 18 の 1,3,6,8,10 を下げたもの (白い鍵盤の音だけ)、t8_w.wav = トラック 8 の 1,3,6,8,10 を下げたもの (白い鍵盤の音だけ。6 半音下げると G♭ の長音階)
    chords327.json: chords326.json に、track18・track08 を足したもの (analyze_chords.py)
"""
import sys, os, json
if len(sys.argv) < 4: sys.argv.append('score_tablet327.json')
import compose_tablet326 as B                               # tablet326 の楽譜を、同じ引数でそのまま読み込む (声・鍵盤・下のテープ・つまみ)
from compose import *
import compose
E = lambda k, v: float(os.environ.get(k, v))
OUT = B.OUT; RATE = B.RATE; mmss = B.mmss
DL = E('DL', '3.4')                                          # 声の言葉が始まってから、トラック 18 の初めの音まで (秒)。tablet209 の元の重なり方と同じ
T18_ON, T18_LOOP, T18_F, T18_END = 0.96, 10.27, 10.75, 15.5  # トラック 18 (録音の秒): 初めのはっきりした音 (0.84 秒に小さな前打ちがある)、くり返す時に消える所、ヘ長調の和音の終わり、初めの節の終わり (属和音の後の休み)
T8_ON, T8_CH = 0.73, 2.402                                   # トラック 8 (録音の秒): 初めの和音、和音の間隔
WHITE = int(E('WHITE', '0'))                                 # 白い鍵盤の所 (7:09) にも重ねるか (既定は、重ねない)
KG = json.loads(os.environ.get('KG', '{"A1":0.2586,"G1":0.2247,"A5":0.2054,"G5":0.2156,"A7":0.2593,"G7":0.247}'))                 # 足した段のつまみ (量った結果)
TG = {'A1': -26.0, 'G1': -32.0, 'A4': -30.0, 'G4': -35.0, 'A5': -28.0, 'G5': -34.0, 'A7': -26.0, 'G7': -32.0}          # 足した段の大きさの目当て (dB): 初めと終わりは、トラック 18 が鍵盤の役 (−26)、トラック 8 はその 6 dB 下。鍵盤のいる所では控えめに
CF = {'t18_b': 0.915, 't18_w': 0.891, 't8_w': 0.955}        # ふるいの写しの大きさ (元に対して)
B.RAW.update({'t18_b': 'track18', 't18_w': 'track18', 't8_w': 'track08'})
COL18, COL8 = (240, 150, 120), (130, 190, 235)
LANE = {0: 0, 1: 3, 2: 4}                                    # 段の並び: 声、トラック 18、トラック 8、鍵盤、下のテープ
for p in B.PLAYS: p['lane'] = LANE[p['lane']]
PH_T = sorted([t for w, t in B.VPLAN if w == 'ph'] + [t for w, t in B.VPLAN if w == 0])        # 初めの言葉が聞こえる所 (曲の秒)
assert PH_T[:3] == [8.0, 20.0, 32.0] and len(PH_T) == 6, PH_T
T_W, T_B, T_E = PH_T[3], PH_T[4], PH_T[5]                    # 3 つ目の録音の入り (白い鍵盤)、4 つ目の録音の入り (黒い鍵盤)、曲の終わり
PRE18, PRE8 = 0.25, 0.25                                     # 初めの音の少し前から回す (秒)
def t18(t0, black, src_end, fout, grp, tag):
    """トラック 18 の頭: 声の言葉 (t0) の DL 秒後に、初めの音。録音の src_end 秒まで。fout = 消える時間 (曲の秒)"""
    rid, semis = ('t18_b', 1) if black else ('t18_w', 0); r = RATE(semis); off = T18_ON - PRE18 * r
    return B.play(rid, t0 + DL - PRE18, KG[grp] * CF[rid], semis, off, src_end - off, 1, COL18, tag, grp, fin=0.03 * r, fout=fout * r)
def t8(t0, black, t_end, fout, grp, tag, k0=0):
    """トラック 8 の頭: トラック 18 と一緒に (声の言葉 t0 の DL 秒後に) 入る。k0 = 初めに鳴る和音 (0 = 頭の和音)。t_end (曲の秒) まで"""
    rid, semis = 't8_w', (-6 if black else 0); r = RATE(semis); off = T8_ON + k0 * T8_CH - PRE8 * r
    return B.play(rid, t0 + DL - PRE8, KG[grp] * CF[rid], semis, off, (t_end - t0 - DL + PRE8) * r, 2, COL8, tag, grp, fin=0.2 * r, fout=fout * r)
R1 = RATE(1); ch6 = T8_CH / RATE(-6)                         # 6 半音下げたトラック 8 の、和音の間隔 (3.397 秒)
end18 = lambda t0, src_end, r: t0 + DL + (src_end - T18_ON) / r          # トラック 18 が、録音の src_end 秒に着く時の、曲の秒
NEW = [t18(PH_T[0], True, T18_LOOP, 1.3, 'A1', 'トラック 18 の頭 — 1 半音上げて。声の言葉の 3.4 秒後に入る (12 秒ごとに 3 回)'),
       t18(PH_T[1], True, T18_LOOP, 1.3, 'A1', ''),
       t18(PH_T[2], True, T18_END, 0.5, 'A1', '3 回目は、節の終わりまで'),
       t8(PH_T[0], True, B.KEYS[0][3] + 1.3, 2.5, 'G1', 'トラック 8 の頭 — 6 半音下げて、ゆっくり (地)。トラック 18 と一緒に入る'),
       t18(T_B, True, T18_F, 1.6, 'A5', 'トラック 18 の頭 — 1 半音上げて'), t8(T_B, True, T_B + DL + 3 * ch6, 2.5, 'G5', 'トラック 8 の頭 — 6 半音下げて'),
       t18(T_E, True, T18_F, 2.5, 'A7', 'トラック 18 の頭 — 1 半音上げて'), t8(T_E, True, T_E + DL + 3 * ch6 + 4.0, 3.0, 'G7', 'トラック 8 — 6 半音下げて。長調の和音で消える', k0=1)]
if WHITE: NEW += [t18(T_W, False, T18_F, 1.6, 'A4', 'トラック 18 の頭 — そのままの高さで (白い鍵盤の所)'), t8(T_W, False, T_W + DL + 4 * T8_CH, 2.5, 'G4', 'トラック 8 の頭 — そのままの高さで')]
B.PLAYS += NEW
XSTEMS = ['A1', 'G1', 'A5', 'G5', 'A7', 'G7'] + (['A4', 'G4'] if WHITE else [])
CELL = [[t, t + DL, round(end18(t, T18_LOOP if k < 2 else T18_END if k == 2 else T18_F, R1 if not (WHITE and t == T_W) else 1.0), 2), 'w' if t == T_W else 'b'] for k, t in enumerate(PH_T) if WHITE or t != T_W]      # [声の言葉の始まり, トラック 18 の入り, トラック 18 の終わり, 色]
SPAN = {'A1': [PH_T[0] + DL + 0.4, PH_T[0] + DL + 7.6], 'G1': [PH_T[0] + DL + 2.0, B.KEYS[0][3] - 4.0], 'A5': [T_B + DL + 0.4, T_B + DL + 7.6], 'G5': [T_B + DL + 1.0, T_B + DL + 7.5],
        'A7': [T_E + DL + 0.4, T_E + DL + 7.6], 'G7': [T_E + DL + 1.0, T_E + DL + 10.0], 'A4': [T_W + DL + 0.4, T_W + DL + 8.1], 'G4': [T_W + DL + 1.0, T_W + DL + 7.5]}          # 段の大きさを量る所 (曲の秒)
VT = B.VT; SB = B.SB; KEYS = B.KEYS

def build():
    P_ = Piece(B.TOTAL)
    for q in range(B.TOTAL * BPB): P_.harm[q] = B.harm_at(q)
    for k in range(B.TOTAL): P_.tempo[k] = B.BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, B.TOTAL)
    P_.section(SB[0], 'Incipit — 声の言葉と、トラック 18 の頭を 3 回 (♩=60)', '初めの 2 小節は無音。%s・%s・%s に、声の初めの言葉。3.4 秒後に、トラック 18 の頭 (1 半音上) とトラック 8 (6 半音下、ゆっくり)。下に tablet89' % (VT[0], VT[1], VT[2]))
    P_.section(SB[1], 'I. 12/04 20:16 — 下に tablet89', '%s から 1 つ目の録音 (tablet326 のまま)。トラック 18 の節が終わる所で、黒い鍵盤で入る。声の 4・5 包目は %s から、6 包目は %s' % (mmss(KEYS[0][3]), VT[5], VT[7]))
    P_.section(SB[2], 'II. 12/07 15:48 — 下に tablet209 の真ん中', '%s から 2 つ目の録音 (tablet326 のまま)。声は %s・%s、%s (黒い鍵盤の所)、%s' % (mmss(KEYS[1][3]), VT[8], VT[9], VT[10], VT[11]))
    P_.section(SB[3], 'III. 12/07 15:55 — 言葉が戻る (白い鍵盤)', '%s から 3 つ目の録音。%s に、初めの言葉が戻る。%s' % (mmss(KEYS[2][3]), VT[12], 'トラック 18 とトラック 8 は、そのままの高さで (白い鍵盤の音だけ)' if WHITE else 'ここは白い鍵盤の所なので、重ねない (tablet326 のまま)'))
    P_.section(SB[4], 'IV. 12/07 15:57 — 言葉が戻る (黒い鍵盤)', '%s から 4 つ目の録音 (黒い鍵盤)。%s に、初めの言葉が戻る。同じ間合いで、トラック 18 の頭 (1 半音上) とトラック 8 (6 半音下)' % (mmss(KEYS[3][3]), VT[13]))
    P_.section(SB[5], 'V. 12/07 16:00 — 下に tablet89 の終わり', '%s から 5 つ目の録音 (tablet326 のまま)。声の終わりの 2 包は %s から' % (mmss(KEYS[4][3]), VT[14]))
    P_.section(SB[6], 'Explicit — 言葉とトラック 18 が、もう 1 度', '%s に、声の初めの言葉。3.4 秒後に、トラック 18 の頭。トラック 8 と tablet89 と一緒に、長調の和音で消える' % VT[16])
    return P_

META = dict(B.META); D0 = dict(B.META['dose'])
GMS = [6, 8, 10, 11, 1, 3, 5]
D0.update({'scales': B.META['dose']['scales'] + [['足した段: トラック 18 (+1)', 'A1', [[PH_T[0] + DL, B.KEYS[0][3]]], GMS, 'G♭ の長音階'], ['足した段: トラック 8 (−6)', 'G1', [[PH_T[0] + DL, B.KEYS[0][3]]], GMS, 'G♭ の長音階']],
           'xstems': XSTEMS, 'kg': {k: KG[k] for k in XSTEMS}, 'targets': [[k, round(SPAN[k][0], 2), round(SPAN[k][1], 2), TG[k]] for k in XSTEMS], 'cells': CELL, 'dl': DL,
           'sections': [['初め (声・トラック 18・トラック 8)', B.T_INC, KEYS[0][3]]] + B.SEC[1:-1] + [['終わり (声・トラック 18・トラック 8)', B.KFULL[4][1], B.END]],
           'views': B.META['dose']['views'] + [['3 つ目の入りの言葉', int(T_W - 4), int(T_W + 18)], ['4 つ目の入りの言葉', int(T_B - 4), int(T_B + 18)]]})
META.update({'title': 'Requiem BADA — CCCXXVII · Incipit e le due tracce',
             'subtitle': 'tablet326 の初めの言葉の所に、トラック 18 と 8 を重ねる。声とトラック 18 は同じ組み合わせで。♩=60',
             'footer': ['tablet326 は、そのまま。声の初めの言葉が聞こえる所に、トラック 18 の頭とトラック 8 の頭を重ねる。声の 3.4 秒後に、2 つが一緒に入る (どこでも同じ間合い)。',
                        'トラック 18 は 1 半音上げて (変ホ短調)、トラック 8 は 6 半音下げて (同じ調、ゆっくり)。白い鍵盤の所 (7:09) には重ねない。声のいる間、曲の言葉の帯域は、声の 6 dB 下を超えない。',
                        '速さも高さも、鍵盤はそのまま。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % B.TOTAL],
             'dose': D0})

if __name__ == '__main__':
    compose.main(OUT, seed=327, bpm=B.BPM, builder=build, meta=META, extras=B.extras, post=B.post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])) + 7, 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), 'bond', bool(d['meta'].get('bond')))
    print('初めの言葉が聞こえる所: ' + ' '.join('%.1f' % t for t in PH_T) + ' | 組み合わせ (言葉・トラック 18 の入り〜終わり・色): ' + ' / '.join('%.1f・%.1f〜%.1f・%s' % tuple(c) for c in CELL))
    for p in NEW: print('  %-3s %-6s %+d 半音: 曲の %.2f〜%.2f 秒 (録音の %.2f〜%.2f 秒)、つまみ %.3f、消える時間 %.1f 秒' % (p['grp'], p['rid'], p['semis'], p['beat'], p['beat'] + p['dur'] / RATE(p['semis']), p['off'], p['off'] + p['dur'], p['gain'], p['fout'] / RATE(p['semis'])))
