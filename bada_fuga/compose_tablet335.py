#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXV · L'aureola accordata · G3 / radicata · G 45 Hz / profonda · A1 / alla tastiera · G3 / intonata · re minore (tablet209 を、楽譜から作り直した 5 つの版)
  依頼: 「A4の209tabletの楽曲も、オーケストラの3Gで合わせて、オーケストラの調律の曲も、お願いします。」
        「オーケストラのバイオリンの3Gで、音を合わせて、tablet309の楽曲も、お願いします。」「tablet209です。」
        「1Aで、tablet209を、お願いします。」 (聞き返しへの答え: 声を A1 まで低くする)
        「45HzのGの音を起点にして、209tabletの音をまともにしてください。」
        「50Hzが、55Hzの1Aの半音下のGで、45Hzが一音したのGで、… 3Gは、4Aで数えて、見えて、見た目は、3Gで、この見た目で、tablet209を合わせてください。」
        「tablet209の音が、基礎の曲の音と同じ雰囲気の音調になっている曲に合わせ、作ってください。」
  曲の形は、tablet209 (CCIX、compose_tablet209.py) のまま: 3 つの音だけ、楽器は何も加えない。光輪の声を 2 回 (0.55)、トラック 18 を 3 回 (0.5 / 0.45)、
    トラック 8 を 4 度上げて全部と続き (0.5 / 0.4)。176 小節。全体の残響も tablet209 と同じ (5 秒、0.4)
  声は、tablet209 の音から拾い直した声 (extract_voice209.py)。光輪の声の元の音は、手元に無い
  読み (私の判断):
    G3 の版   「オーケストラのバイオリンの 3G」 = A4 を 442 Hz にして、純正の 5 度を 2 つ下の G3 = 196.44 Hz。3 つの音を数セントずつ移して、そこへそろえる
    G45 の版  「45 Hz の G を起点に」 = 言われた数字のとおり、G = 45.00 Hz を調律の起点にする (ふつうの G1 = 49.00 Hz より 147.41 セント低い。A4 は 404.09 Hz)。
              3 つの音を、テープのように速さごと下げる。曲の時間も同じだけ伸ばす (♩=55.10、12 分 53 秒)。「まともに」は、3 つの音の調律を同じ基準にそろえること、と読んだ
    A1 の版   光輪の声だけを、A1 = 55 Hz のあたりの低い声に作り直す (make_voice335.py)。トラックは、そのまま
    G3T の版  「見た目は 3G」 = ピアノの鍵盤を左から数えて 3 番目の G = G3。1A = 55 Hz (4A = 440 Hz) の鍵盤では 196.00 Hz。3 つの音を、A4 = 440 Hz の格子にそろえる。
              届いた言葉の Hz の並び (半音が 5 Hz ずつ) は、鍵盤の並びとは違う (鍵盤の半音は 1.0595 倍。1A の 1 音下の G は 49.0 Hz)。鍵盤の並びで合わせた
    RE の版   「基礎の曲」 = 土台の 2 つのトラック (トラック 18 とトラック 8。量ると、どちらも ニ短調)。「tablet209 の音」のうち、その調に乗っていないのは、光輪の声だけ
              (話す声の抑揚のまま動いていて、どの調にも乗っていない)。声だけを、土台と同じ ニ短調の 5 つの音 (D・F・G・A・C) の上に置き直す (make_voice335b.py)。
              「合わせ」 = 声の音は、その時に鳴っている土台の音に合わせて選ぶ。それで、1 回目 (トラック 18 と) と 2 回目 (トラック 8 の続きと) は、節の違う別の声。
              土台は、G3T の版と同じ写し (A4 = 440 Hz の格子)。作り直した声の音も、同じ格子の上にある
  量った値 (mp4 の音): G3 の版 平均 −22.6 dB・山 −5.0 dB、G45 の版 平均 −22.6 dB・山 −4.5 dB、RE の版 平均 −22.6 dB・山 −4.9 dB。どれも、初めの音から終わりの音までに、−45 dB より静かな 0.5 秒の窓は 0 個
    RE の版の、声と土台の濁りの指数 (README の量り方。曲の音で): 1 回目 × トラック 18 は 0.374 → 0.171、2 回目 × トラック 8 は 0.379 → 0.146 (土台どうしは 0.272)。
      曲の全体で、ニ短調の 7 つの音の上にある強さは 68% → 78%。いちばん近い調は、F 長調 0.71 から D 短調 0.88 に
    調律は、トラック 8 だけの所で、狙いから +0.2 セント (まとまり 0.76)。トラック 18 は、高さが揺れている録音で、読みが定まらない (まとまり 0.26〜0.29)。声は話す声で、格子が無い
  耳では確かめていない (測定だけ)
  tablet209 と違う所 (5 つの版に共通):
    音の無い所を作らない早入り (PRE_*)。声の終わりと次のトラックの間に、音が切れる所が 3 つあった (1.0 秒、20.0 秒、1.5 秒)
    仕上げは、歪ませない仕上げ (linear_master)。平均を −22.5 dB のあたりに (tablet209 は柔らかい頭打ちを通して、平均 −16.6 dB、山 0 dB)
  使い方: NOTA=G3 python compose_tablet335.py <wav のフォルダ> [score_tablet335.json]      (NOTA=G45 で 45 Hz の G の版、NOTA=A1 で A1 の版、NOTA=G3T で鍵盤の G3 の版、NOTA=RE で調を合わせた版)
    wav のフォルダ: G3 の版は voce209_g3.wav・track18_g3.wav・track08_g3.wav、G45 の版は _g45、G3T の版は _g3t の名前の 3 つ
                   (どれも accorda.py copia で作った、調律を合わせた写し。移すセントは、下の CENTS が出す値)
                   A1 の版は voce209_a1.wav (make_voice335.py で作った低い声)・track18.wav・track08.wav (届いた mp3 をそのまま wav に)
                   RE の版は voce209_re1.wav・voce209_re2.wav (make_voice335b.py で作った、1 回目と 2 回目の声)・track18_g3t.wav・track08_g3t.wav
    楽譜の隣に、空の bank_empty.json を置く ({"notes": {}} だけ)
    NOTA=G3 CENTS=1 python compose_tablet335.py x   → 写しを作る時のセントだけを出す
    SOLO=basi NOTA=RE python compose_tablet335.py <wav のフォルダ> score_basi.json   → 土台の 2 つのトラックだけの楽譜 (声の wav は要らない)。synth.py で鳴らして、make_voice335b.py に渡す
"""
import sys, os, json
WDIR = os.path.abspath(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else 'score_tablet335.json'
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
E = lambda k, d: float(os.environ.get(k, d))
NOTA = os.environ.get('NOTA', 'G3')
if NOTA not in ('G3', 'G45', 'A1', 'G3T', 'RE'): sys.exit('NOTA は G3 か G45 か A1 か G3T か RE')
SOLO = os.environ.get('SOLO', '')                           # SOLO=basi で、土台の 2 つのトラックだけの楽譜を出す (声を作る道具 make_voice335b.py に渡す、土台の音のため)
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
S1, S2, S3, S4, TOTAL = 0, 52, 100, 150, 176
T0 = 4096 / 44100.0                                          # 届いた mp3 を wav にすると、トラックの頭に 4096 標本が付く (tablet209 の時の音には無い)。同じ位置で鳴らすため、そこから読む (量った: 曲の音とのずれが 0 標本になる)
G1_440 = 440.0 * 2 ** (-38 / 12.0)                           # A4 = 440 Hz の平均律の G1 = 49.00 Hz (G3 は 196.00 Hz)
G_VIOLINO = 442.0 * 4.0 / 9.0                                # オーケストラのバイオリンの G3: A4 = 442 Hz から、純正の 5 度を 2 つ下 (A4 → D4 → G3) = 196.44 Hz
C_G3 = 1200.0 * math.log2(G_VIOLINO / (4.0 * G1_440))        # +3.94 セント
C_G45 = 1200.0 * math.log2(45.0 / G1_440)                    # 45 Hz の G: −147.41 セント (A4 は 404.09 Hz になる)
# 量った今の調律 (accorda.py、A4 = 440 Hz の半音の格子からのずれ。セント): トラック 18 は +9.5 (まとまり 0.26。音によって違う)、トラック 8 は +0.2 (まとまり 0.75)
#   声は話す声で、高さの格子が無い (まとまり 0.03) ので、0 として扱う (光輪の声は G3 = 196.0 Hz を中心に作られている)
ORA = dict(v=0.0, t18=9.5, t08=0.2)
# 版ごと: 狙いの調律 (セント)、曲の時間も一緒に伸ばすか、仕上げの大きさ
V = {'G3': dict(c=C_G3, lento=False, suf='_g3', fix='1.995'),
     'G45': dict(c=C_G45, lento=True, suf='_g45', fix='2.008'),
     'G3T': dict(c=0.0, lento=False, suf='_g3t', fix='1.995'),            # 鍵盤の G3: 1A = 55 Hz (4A = 440 Hz) の鍵盤。A4 = 440 Hz の格子そのもの
     'RE': dict(c=0.0, lento=False, suf='_g3t', fix='2.011'),             # 調を合わせた版: 土台は鍵盤の G3 の版と同じ写し。声だけ、土台の調 (ニ短調) の音に置き直した声
     'A1': dict(c=None, lento=False, suf='', fix='1.978')}[NOTA]
CV, C18, C08 = ((round(V['c'] - ORA[k], 2) if V['c'] is not None else 0.0) for k in ('v', 't18', 't08'))   # 写しを作る時に移すセント
if os.environ.get('CENTS'): print('%.2f %.2f %.2f' % (CV, C18, C08)); sys.exit(0)
RV, R18, R08 = ({'A1': 'voce209_a1', 'RE': 'voce209_re1'}.get(NOTA, 'voce209' + V['suf'])), 'track18' + V['suf'], 'track08' + V['suf']
RV2 = 'voce209_re2' if NOTA == 'RE' else RV                  # 2 回目の声。調を合わせた版だけ、1 回目と別の声 (その時に鳴っている土台に合わせて、節を選び直すので)
KV, K18, K08 = (2 ** (-c / 1200.0) for c in (CV, C18, C08))  # 写しの長さの倍率 (低く移した写しは、長い)
SC = KV if V['lento'] else 1.0                               # 曲の時間の倍率。テープの速さごと大きく下げる版は、曲も同じだけゆっくりにして、tablet209 の形を保つ
BPM = 60.0 / SC
RATE = lambda semis: 2 ** (semis / 12.0)
G_V = E('GV', '0.55')                                        # 声を置くつまみ (tablet209 と同じ 0.55)
NAMES = {RV: '光輪の声 (tablet209 から拾った声)', RV2: '光輪の声 (tablet209 から拾った声)', R18: 'トラック 18', R08: 'トラック 8'}
# 音の無い所を作らないための早入り (拍)。tablet209 の音には、声の終わりと次のトラックの間に、−45 dB より静かな所が 3 つある (207.5 秒から 1.0 秒、388.5 秒から 20.0 秒、607.5 秒から 1.5 秒)。
#   次のトラックを、同じ録音の少し前から早く入れて、つなぐ。tablet209 で鳴っていた時刻には、同じ所が鳴る (トラック 8 の 1 回目だけは、頭から鳴らすので、全体が 4 拍早い)
PRE_8, PRE_8B, PRE_18 = 4.0, 36.0, 8.0
#       (録音, 写しの倍率, 始まりの拍, つまみ, 半音, 元の録音の中の位置 (秒), 元の録音の長さ (秒), 同じ録音の前から早く入る拍)
FORM = [(RV, KV, 4 * 2, G_V, 0, 0.0, 198.5, 0.0), (R18, K18, 4 * 4, 0.5, 0, T0, 149.1, 0.0),                       # I: 光輪の声 + トラック 18
        (R08, K08, 4 * S2 - PRE_8, 0.5, 5, T0, 249.2, 0.0), (R18, K18, 4 * (S2 + 8), 0.45, 0, T0, 149.1, 0.0),     # II: トラック 8 (4 度上げて、全部) + トラック 18 (2 回目)
        (RV2, KV, 4 * (S3 + 2), G_V, 0, 0.0, 198.5, 0.0), (R08, K08, 4 * (S3 + 2), 0.4, 5, T0 + 100.0, 149.2, PRE_8B),  # III: 声 (2 回目) + トラック 8 の続き
        (R18, K18, 4 * (S4 + 2), 0.45, 0, T0 + 60.0, 89.1, PRE_18)]                                                # IV: トラック 18 の後半
FORMA = '曲の形は tablet209 のまま (光輪の声を 2 回、トラック 18 を 3 回、トラック 8 を 4 度上げて全部と続き)。'
SEC234 = [('II. トラック 8 とトラック 18', 'トラック 8 (4 度上げて、全部) に、トラック 18 をもう一度'),
          ('III. 光輪の声 (2 回目) とトラック 8 の続き', '光輪の声をもう一度、トラック 8 の続き (100 秒から)'),
          ('IV. トラック 18 の後半、消える', 'トラック 18 の後半と声の終わり、一緒に消える')]
if NOTA == 'G3':
    TITLE = 'Requiem BADA — CCCXXXV · L\'aureola accordata · G3'
    SUBT = 'tablet209 の 3 つの音を、オーケストラのバイオリンの G3 (196.44 Hz) に、調律を合わせて。楽器なし。♩=60'
    T_V, T_18, T_08 = 'バイオリンの G3 へ、3.9 セント上げて', '実音。調律を 5.6 セント下げて', '実音、4 度上げて。調律を 3.7 セント上げて'
    SEC = [('I. 光輪の声とトラック 18 (♩=60)', '光輪の声 (tablet209 から拾った声) に、トラック 18 (ニ短調)。どの音も、G が 196.44 Hz の調律に')] + SEC234
    FOOT = [FORMA + '3 つの音を、テープのように数セントずつ移して、G を 196.44 Hz にそろえた。',
            'バイオリンの G3 = A4 を 442 Hz にして、純正の 5 度を 2 つ下。声は tablet209 の音から拾い直した声。楽器は何も加えない。これは音楽で、薬ではない。176 小節。']
elif NOTA == 'G3T':
    TITLE = 'Requiem BADA — CCCXXXV · L\'aureola alla tastiera · G3'
    SUBT = 'tablet209 の 3 つの音を、鍵盤の 3 番目の G (G3 = 196.00 Hz) に、調律を合わせて。楽器なし。♩=60'
    T_V, T_18, T_08 = '鍵盤の調律のまま', '実音。調律を 9.5 セント下げて', '実音、4 度上げて。調律を 0.2 セント下げて'
    SEC = [('I. 光輪の声とトラック 18 (♩=60)', '光輪の声 (tablet209 から拾った声) に、トラック 18 (ニ短調)。どの音も、G が 49・98・196 Hz の鍵盤の調律に')] + SEC234
    FOOT = [FORMA + '3 つの音を、1A = 55 Hz (4A = 440 Hz) の鍵盤の調律にそろえた。',
            '鍵盤の 3 番目の G = G3 = 196.00 Hz。1A (55 Hz) の 1 音下の G は 49.0 Hz で、その 2 オクターヴ上。楽器は何も加えない。これは音楽で、薬ではない。176 小節。']
elif NOTA == 'RE':
    TITLE = 'Requiem BADA — CCCXXXV · L\'aureola intonata · re minore'
    SUBT = 'tablet209 の光輪の声を、土台の 2 つのトラックと同じ調 (ニ短調) の音に置き直して。楽器なし。♩=60'
    T_V, T_18, T_08 = '土台と同じ ニ短調の音 (D・F・G・A・C) に置き直して', '実音。調律を 9.5 セント下げて', '実音、4 度上げて。調律を 0.2 セント下げて'
    SEC = [('I. 調を合わせた光輪の声とトラック 18 (♩=60)', '光輪の声を、トラック 18 (ニ短調) と同じ調の音に。声の音は、その時に鳴っているトラック 18 の音に合わせて選ぶ'),
           SEC234[0], ('III. 調を合わせた光輪の声 (2 回目) とトラック 8 の続き', '光輪の声をもう一度。今度は、トラック 8 の続き (100 秒から) の音に合わせて選んだ節で'), SEC234[2]]
    FOOT = [FORMA + '声だけを、土台と同じ ニ短調の 5 つの音 (D・F・G・A・C) の上に置き直した。',
            '声 = tablet209 の音から拾い直した声の、言葉の形と抑揚を写して、作り直したもの。土台は、鍵盤の調律 (A4 = 440 Hz) に。楽器は何も加えない。これは音楽で、薬ではない。176 小節。']
elif NOTA == 'G45':
    TITLE = 'Requiem BADA — CCCXXXV · L\'aureola radicata · G 45 Hz'
    SUBT = 'tablet209 の 3 つの音を、45 Hz の G を起点にした調律に、テープの速さごと下げて。楽器なし。♩=55'
    T_V, T_18, T_08 = '45 Hz の G の調律へ、147 セント下げて', '実音。調律を 157 セント下げて', '実音、4 度上げてから、調律を 148 セント下げて'
    SEC = [('I. 光輪の声とトラック 18 (♩=55)', '光輪の声 (tablet209 から拾った声) に、トラック 18。どの音も、G が 45 Hz の倍 (90・180・360 Hz) になる調律に')] + SEC234
    FOOT = [FORMA + '3 つの音を、テープのように速さごと下げて、G を 45 Hz の倍にそろえた。',
            '45 Hz の G = ふつうの G1 (49.0 Hz) より 147 セント低い音。A4 は 404.1 Hz。曲は 8.9% ゆっくりになる。楽器は何も加えない。これは音楽で、薬ではない。176 小節。']
else:
    TITLE = 'Requiem BADA — CCCXXXV · L\'aureola profonda · A1'
    SUBT = 'tablet209 の光輪の声を、A1 (55 Hz) のあたりまで低く。2 つのトラックは、そのまま。楽器なし。♩=60'
    T_V, T_18, T_08 = '高さを 22 半音下げて、A1 のあたりに', '実音、そのまま', '実音、4 度上げて'
    SEC = [('I. 低い光輪の声とトラック 18 (♩=60)', '光輪の声を A1 (55 Hz) のあたりまで低く (言葉と速さは、そのまま)。トラック 18 (ニ短調) は、そのまま'),
           SEC234[0], ('III. 低い光輪の声 (2 回目) とトラック 8 の続き', '低い光輪の声をもう一度、トラック 8 の続き (100 秒から)'), SEC234[2]]
    FOOT = [FORMA + '声だけを、G3 のあたりから A1 のあたりへ、22 半音下げた。',
            '低い声 = tablet209 の音から拾い直した声の、言葉の形と抑揚を写して、A1・A2・E3 の 3 声で作り直したもの。楽器は何も加えない。これは音楽で、薬ではない。176 小節。']
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P = Piece(TOTAL)
    LOOP = ['Dm', 'Bb', 'F', 'C']
    for q in range(TOTAL * BPB): P.harm[q] = LOOP[(q // BPB) % 4]
    for k in range(TOTAL): P.tempo[k] = BPM; P.dyn[k] = 0.5
    for v in VOICES: P.rest_bars(v, 0, TOTAL)
    for bar, (t, s) in zip((S1, S2, S3, S4), SEC): P.section(bar, t, s)
    return P

def post(P, events, ex):
    for rid, K, beat, g, sm, o, L, pre in FORM:
        if SOLO == 'basi' and rid in (RV, RV2): continue
        p = pre * SC * RATE(sm) / K                          # 早入りの分の、元の録音の秒 (曲の 1 拍 = SC 秒、半音上げた録音は RATE 倍の速さで進む、写しは K 倍の長さ)
        # 長さ・位置・立ち上がり・消え際は、写しの秒に直して渡す (写しは K 倍の長さ)。消え際の長さは tablet209 と同じ決め方 (150 秒より長い録音は 6 秒、ほかは 10 秒)
        add('REC', beat - pre, (L + p) * K / RATE(sm) / SC, 0, g, None, src=os.path.join(WDIR, rid + '.wav'), off=round((o - p) * K, 5), fin=round(6.0 * K, 4), fout=round((6.0 if L > 150 else 10.0) * K, 4),
            semis=sm, rid=rid + '.wav', tag='%s — %s' % (NAMES[rid], T_V if rid in (RV, RV2) else (T_08 if rid == R08 else T_18)))

# 全体の大きさ (fixed_peak): 山を −3 dB より下に、平均を −22.5 dB のあたりに (量って決めた)。仕上げは、歪ませない仕上げ (linear_master。tablet209 は柔らかい頭打ちを通していた)
META = {'style': 'recsampler', 'bank': BANKP, 'rec_order': [RV] + ([RV2] if RV2 != RV else []) + [R18, R08], 'piano_decay': 2.6, 'reverb': [5.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', V['fix']),
        'title': TITLE, 'subtitle': SUBT, 'legend': [], 'vname': {}, 'footer': FOOT}

if __name__ == '__main__':
    compose.main(OUT, seed=335, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)   # 終わりの響きが 7 秒付く
    print('bars', d['nbars'], 'duration %.1f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 移すセント: 声 %+.2f、トラック 18 %+.2f、トラック 8 %+.2f | 曲の時間 %.4f 倍 (♩=%.2f)' % (CV, C18, C08, SC, BPM))
