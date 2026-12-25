#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXIV · Voce limpida in scala (歌の節を残して、歌の音を A4 の音階・G3 の音階に。歌声なしの版 (A4・G3・A5) も — 歌とギターの 2 つの演奏、キルトの曲、トラック 18・8・14 を、ドローンの上で)
  依頼 (届いた順): 「tablet333の歌声をダミ声ではなく、きれいに透き通っている声の女性の声にしてください」「tablet209と同じ画面でお願いします」
        「歌声を4Aで合わせて、全部4Aで、tablet334をお願いします」「3Gでも、お願いします」「画面をtablet209と同じにしてください」
        「A4の摂る音階、3Gの摂る音階でお願いします」「tablet209と同じ画面でお願いします」
        「歌声無しの、4Aと3Gの摂る音階もお願いします」
        「5Aで、お願いします。」「歌声は、省いてください。」
  版の移り変わり (この台本が作るのは、終わりの 3 つ):
    初めの版     歌声を 1 オクターヴ上の澄んだ女声に (節は歌ったまま)。コミット 29342724 の台本
    1 音の版     歌声の全部の音を、A4 (440 Hz) か G3 (196 Hz) の 1 つの高さに。コミット 378d4d67 の台本
    音階の版     節は歌ったまま、歌の音を、A の音階 (声は A4 のあたり) か G の音階 (声は G3 のあたり) の音に。NOTA=A4 か NOTA=G3
    歌声なしの版 音階の版 2 本から、歌声だけを抜いたもの。NOTA=A4 か NOTA=G3 に、SENZA=1 を足す
    歌声なしの A5 の版  A4 の歌声なしの版の、歌の段の下の音 (トラック 18 とドローン) を、1 オクターヴ上に。NOTA=A5 に、SENZA=1 を足す
  読み方 (こちらの判断):
    「A4 の摂る音階、3G の摂る音階」= 1 つの音ではなく、音階。主音が A で声は A4 のあたり、主音が G で声は G3 のあたりの 2 本。歌の節 (上がり下がり) は残して、歌の音の 1 つ 1 つを音階の音に置き換える (make_voice334.py)
      どの音階にするかは、ギターにいちばん濁らないものを量って決めた: 主音 A は A B C D E F♯ G、主音 G は G A B C D E F♯。2 つは同じ 7 つの音。違いは、声の高さ (1 オクターヴ) と、下に鳴る音
    下の音は、歌の段 (I) だけ、新しい歌声で量り直した:
      A4 の版: トラック 18 は 4 度下 (イ短調。音の力の 79% が、A の自然短音階の音。量った高さの中で、いちばん濁らない 0.249)。ドローンは D と A (A が、歌の段を通して鳴る)
      G3 の版: トラック 18 は 10 半音下 (ホ短調 = 歌の音階と同じ 7 つの音。力の 80%)。濁りは 2 番目 (0.270。いちばん濁らないのは 4 度下の 0.258) だが、歌の音階と同じ音になる方を選んだ。ドローンは G と D
      歌の高さの基準が A4 = 440 Hz なので、歌の段のトラック 18 とドローンは、その調律に合わせた (accorda.py で量ったずれの分だけ移す: トラック 18 は 10.5 セント下げ、ドローンは 1.8 セント上げ)
    歌のいない段 (II・III) は、初めの版のまま
    「歌声無しの、4A と 3G の摂る音階も」= 音階の版 2 本から、歌声だけを抜く。ギターは、音階の版の中で鳴っているのと同じ音 (歌声を取り出した残りと、ギターへ戻した漏れ。make_voice334.py に SENZA=1)。
      速さも高さも変えない。下の音の高さは、版ごとのまま。歌声を抜くと、2 本の違いは、下の音 (歌の段のトラック 18 とドローン) の高さだけになる
      00088 のギターが弾き続けているのは、録音の 68 秒 (曲の 1:12) まで。そのあとは、ところどころの音だけ (量った。歌のあった後ろ半分は、もともと歌がほとんど 1 人で歌っている)。
      そこで、1:12 までは、ギターを表にして下の音を量り直した。1:12 から先は「表のいない所」として、トラック 18 とドローンを、ほかの間と同じ決まりの大きさで続ける (表の平均の 6 dB 下と、13 dB 下)。
      歌に合わせて動いていた下の音のつまみは、使わない (歌がいないのに、下の音だけが 8 秒ごとに大きくなったり小さくなったりするので)
      ギターの大きさは、00087 のギターの段と同じにした (音階の版の中より 3.1 dB 大きい)。全体の大きさは、山を −3 dB より下に収める所まで上げた
    「5A で」「歌声は、省いて」= 歌声なしの、A5 の版。歌声が無いと、A4 の版と違えられるのは、下の音の高さだけ (ギターと鍵盤は、弾いた音のまま)。
      そこで、A4 の歌声なしの版の、歌の段 (I) の下の音を、1 オクターヴ上に移した: トラック 18 は 4 度下 → 5 度上 (同じイ短調。テープなので、速さは 0.74 倍 → 1.49 倍)、ドローンの 2 本も 12 半音上 (同じ D と A)
      トラック 18 は、その速さだと、2:19 に自分の終わりに着く (そこで終わる。A4 の版は 2:32 まで)。そのあと 2:34 までは、ギターの終わりの音とドローンだけ
      下の音は、1 オクターヴ上がると、同じ大きさでも耳に届きやすい。等ラウドネス曲線 (ISO 226 の 50 phon) の重みを掛けて量って、聞こえの大きさが A4 の歌声なしの版と同じになる所まで、表から離した
      (UP: トラック 18 は 3 dB、低い管は 6.5 dB、上の管は 3 dB)
      II と III は、A4 の歌声なしの版と同じ音 (ドローンのテープの位置をそろえて、つまみも同じ値にした)
      1:04〜1:12 のドローン 2 本は、半分に下げた (息をひそめる窓。1:04 の 4 秒窓で、ギター × 下の合計の濁りの指数が 0.40 だった)
    「tablet209 と同じ画面」= tablet209.mp4 と同じ作りの画面 (題、段落の名前、音の高さの線、上に録音の名前の青い帯 1 本、今の和音の名前、小節と時間、下に説明 2 行)。文字は、この曲のもの
    楽器は何も加えない。届いた映像の絵は使わない
  形 (1 小節 = 4 秒。どの版も同じ長さ):
    Bordone        0:08  初めの 2 小節は無音。ドローン 2 本が先に鳴る (A4 の版と A5 の版は D と A、G3 の版は G と D)
    I.   Lamento   0:16  00088 のギター、0:26 から歌 (澄んだ女声、音階の音で)。0:40 から、トラック 18 が下に入る。歌は自分の終わり方で終わる (2:26)
                         歌声なしの版: 0:16 から 00088 のギターだけ。1:12 からは、ギターはところどころの音だけで、トラック 18 とドローンが続く
                         A5 の版 (歌声なし): トラック 18 は 5 度上。2:19 に、テープが自分の終わりに着く
    II.  Senza voce 2:36  ドローンが E と A へ。トラック 8 の頭 (4 度下 = ホ短調)。2:44 から、00087 のギターだけの演奏 (録音が弾いている途中で切れているので、2 秒で消す)
    III. In paradisum 4:48  ドローンが B♭ と E♭ へ。トラック 14 の頭 (10 半音下 = 変ホ短調、黒い鍵盤の音だけ)。4:56 から、キルトの曲 (12/18 の鍵盤)
    Explicit       5:57  鍵盤が終わる。トラック 14 とドローンが消えていく
  ドローン: tablet332 から E♭ と B♭ の 2 つの音だけを残した写し (t332_d) を 2 本。低い管と、その 1 オクターヴ上の管 (テープのように、速さも一緒に)
  大きさ: 下の音は、約 8 秒の窓ごとに表の音を量って、決まった比だけ下に置く (トラック 18 は表の 9 dB 下、トラック 8 は 7 dB 下、トラック 14 は 6 dB 下、ドローンは低い管 13 dB・上の管 15 dB 下。A5 の版の歌の段は、そこから UP の分だけ、さらに下)
  00087 のギターと鍵盤は、録音のまま (速さも高さも変えない)。トラック 18・8・14 とドローンは、テープのように高さを移す (速さも一緒に)。これは音楽で、薬ではない
  使い方: NOTA=A4 python compose_tablet334.py <wav のフォルダ> <chords334.json> [score_tablet334.json]      (NOTA=G3 で、G3 の版。何も書かなければ A4。SENZA=1 を足すと、歌声なしの版。NOTA=A5 は、SENZA=1 と一緒にだけ)
    wav のフォルダ: v00088_la.wav か v00088_sol.wav (make_voice334.py で作った、音階の音の澄んだ女声 + ギター。歌声なしの版は v00088_senza.wav = ギターだけ)・v00087.wav・r1218_1710.wav・track18.wav・track14.wav・track08.wav・
      tablet332a.wav (届いたものをそのまま wav にしたもの) と、ふるいの写し 2 つ (scala.py):
      t332_d.wav (tablet332a の E♭ と B♭ のほかの 10 音を 36 dB 下げる = ドローン)、t14_p.wav (track14 の 0,2,3,5,7,9,10 を 18 dB 下げる = 10 半音下げた時に、黒い鍵盤の音だけ)
    chords334.json: analyze_chords.py で、v00088_la (か v00088_sol か v00088_senza)・v00087・r1218_1710・track18・track14・track08・tablet332a を読んだもの
"""
import sys, os, json, math
import numpy as np
WDIR, CHP = os.path.abspath(sys.argv[1]), sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else 'score_tablet334.json'
E = lambda k, v: float(os.environ.get(k, v))
NOTA = os.environ.get('NOTA', 'A4')                          # 版: 歌の音を合わせた音階 (A4 = 主音 A の音階で、声は A4 のあたり。G3 = 主音 G の音階で、声は G3 のあたり。A5 = 歌声なしだけ: A4 の版の、歌の段の下の音を 1 オクターヴ上に)
KN_A4 = '{"T18":[0.512,0.626,0.908,0.715,0.384,0.307,0.359,0.462,0.857,2.0,0.438,1.677,0.25,0.25],"T08":[1.549,1.09,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.526],"T14":[1.36,0.764,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.642],"DR":[0.779,0.382,0.478,0.512,0.765,0.936,0.502,0.524,0.51,0.323,0.593,0.623,0.627,0.839,0.404,1.092,0.518,1.518,0.942,1.105,0.5,0.603,0.401,0.491,0.921,0.578,0.286,0.348,0.486,0.376,0.393,0.399,0.889,0.849,0.671,0.403,0.501,0.564,0.448,0.33,0.321,0.485,0.559,0.369,0.632],"DR2":[1.287,0.685,0.383,0.437,0.734,0.502,0.802,1.018,0.924,0.478,0.683,0.486,0.961,0.961,0.98,0.981,2.0,0.433,0.792,0.757,0.41,1.179,0.789,0.62,0.577,1.284,0.45,0.649,0.398,0.57,0.584,0.492,0.407,0.408,1.095,1.095,0.503,0.502,0.637,0.347,0.505,0.74,1.082,0.924,0.762,0.978]}'
KN_G3 = '{"T18":[0.585,0.468,0.867,1.082,0.563,0.25,0.609,0.854,0.518,0.716,0.264,1.131,1.491,1.428],"T08":[1.549,1.09,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.526],"T14":[1.36,0.764,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.642],"DR":[0.511,0.454,0.308,0.486,0.405,0.291,0.548,0.471,0.342,0.25,0.527,0.55,1.219,2.0,0.71,1.412,0.267,0.769,0.601,0.726,0.687,0.413,0.277,0.296,0.802,0.419,0.396,0.417,0.486,0.616,0.456,0.392,0.978,0.368,0.378,0.466,0.506,0.254,0.513,0.513,0.608,0.53,0.801,0.538],"DR2":[1.323,0.525,0.337,0.597,0.482,0.626,1.104,1.081,0.717,0.4,0.4,1.244,1.244,0.935,1.056,0.604,0.915,0.977,1.514,1.163,0.934,0.941,0.356,0.592,0.379,0.863,0.704,0.495,0.409,0.409,0.584,0.584,0.526,0.397,0.644,0.615,1.372,0.941,0.769,0.659,0.844,0.913,0.427,0.466,0.81,0.564]}'
KN_A4S = '{"T18":[0.524,0.584,0.778,0.533,0.633],"T08":[1.368,1.105,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.443],"T14":[1.201,0.775,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.544],"DR":[0.689,0.398,0.457,0.534,0.883,0.876,0.456,0.39,0.465,0.851,1.113,0.499,0.532,0.354,0.493,0.921,0.578,0.286,0.348,0.486,0.362,0.372,0.403,0.888,0.742,0.593,0.406,0.502,0.564,0.447,0.33,0.321,0.485,0.559,0.324,0.559],"DR2":[1.137,0.694,0.358,0.47,0.773,0.463,0.686,0.765,0.761,0.848,0.664,0.42,1.179,0.692,0.547,0.582,1.283,0.449,0.651,0.398,0.571,0.566,0.485,0.408,0.407,0.967,0.966,0.445,0.507,0.636,0.347,0.504,0.74,1.082,0.924,0.761,0.861]}'
KN_G3S = '{"T18":[0.438,0.49,0.73,0.699,0.599],"T08":[1.368,1.105,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.443],"T14":[1.201,0.775,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.544],"DR":[0.452,0.458,0.281,0.519,0.387,0.277,0.47,0.274,0.443,0.533,0.73,0.688,0.364,0.25,0.298,0.802,0.419,0.396,0.417,0.486,0.592,0.43,0.394,0.978,0.316,0.334,0.467,0.506,0.255,0.513,0.513,0.609,0.53,0.801,0.471],"DR2":[1.169,0.534,0.309,0.564,0.431,0.68,0.776,0.647,0.638,0.807,1.057,0.945,0.94,0.306,0.523,0.383,0.862,0.704,0.496,0.409,0.407,0.559,0.559,0.496,0.399,0.644,0.54,1.212,0.956,0.768,0.658,0.844,0.913,0.428,0.467,0.81,0.497]}'
KN_A5S = '{"T18":[0.528,0.622,0.458,0.393,0.907],"T08":[1.368,1.105,0.877,0.506,0.607,0.577,0.769,0.564,0.417,0.422,0.463,0.351,0.388,0.4,0.961,0.443],"T14":[1.201,0.775,0.851,0.851,1.11,0.634,0.478,1.229,0.667,0.544],"DR":[0.565,0.281,0.446,0.663,0.479,0.508,0.438,0.413,0.454,0.505,0.851,1.113,0.499,0.532,0.354,0.493,0.921,0.578,0.286,0.348,0.486,0.362,0.372,0.403,0.888,0.742,0.593,0.406,0.502,0.564,0.447,0.33,0.321,0.485,0.559,0.324,0.559],"DR2":[0.825,0.359,0.359,0.599,0.599,0.447,0.557,0.554,1.036,0.776,0.798,0.664,0.42,1.179,0.692,0.547,0.582,1.283,0.449,0.651,0.398,0.571,0.566,0.485,0.408,0.407,0.967,0.966,0.445,0.507,0.636,0.347,0.504,0.74,1.082,0.924,0.761,0.861]}'
KHUSH_A4, KHUSH_G3, KHUSH_A4S, KHUSH_G3S, KHUSH_A5S = '{}', '{}', '{}', '{}', '{"DR":[7],"DR2":[8]}'      # A5 の版: 1:04〜1:12 のドローン 2 本 (1:04 の 4 秒窓で、ギター × 下の合計が 0.40)
SENZA = os.environ.get('SENZA', '') not in ('', '0')         # 歌声なしの版: 00088 から歌声を抜いて、ギターだけ。下の音の高さは、NOTA の音階の版のまま (つまみと全体の大きさは、量り直す)
# 版ごとの決まり: 主音、音階の音、歌声のファイル、トラック 18 の高さ (半音) と呼び名、ドローンの低い管と上の管の高さ (半音) と鳴る音、テープのいない所の和音の名前、つまみ、息をひそめる窓、全体の大きさ
V = {'A4': dict(ton='A', sc='A B C D E F♯ G', ra='v00088_la', t18=-5, k18='4 度下げて (イ短調)', s18='4 度下', d1=-13, d2=-1, dn='D と A', sus='Asus4', kn=KN_A4, khush=KHUSH_A4, fix='1.04', kns=KN_A4S, khushs=KHUSH_A4S, fixs='0.672'),
     'G3': dict(ton='G', sc='G A B C D E F♯', ra='v00088_sol', t18=-10, k18='10 半音下げて (ホ短調)', s18='10 半音下', d1=-8, d2=4, dn='G と D', sus='Gsus4', kn=KN_G3, khush=KHUSH_G3, fix='0.957', kns=KN_G3S, khushs=KHUSH_G3S, fixs='0.672'),
     # A5 は、歌声なしの版だけ: A4 の歌声なしの版の、歌の段の下の音を 1 オクターヴ上に (トラック 18 は 4 度下 → 5 度上、ドローンの 2 本も 12 半音上)。トラック 18 は速さが 1.5 倍になって、自分の終わりに着く (e18)
     'A5': dict(ton='A', sc='A B C D E F♯ G', ra='v00088_senza', t18=7, k18='5 度上げて (イ短調)', s18='5 度上', d1=-1, d2=11, dn='D と A', sus='Asus4', kn=KN_A5S, khush=KHUSH_A5S, fix='0.672', kns=KN_A5S, khushs=KHUSH_A5S, fixs='0.672', e18=139.5, fo18=3.0, up={'T18': 3.0, 'DR': 6.5, 'DR2': 3.0}, dref=(-13, -1))}[NOTA]
if NOTA == 'A5' and not SENZA: sys.exit('A5 の版は、歌声なしの版だけ: SENZA=1 を付ける')
if SENZA: V.update(ra='v00088_senza', kn=V['kns'], khush=V['khushs'], fix=V['fixs'])      # 歌声なしの版: 歌声を抜いたギター (make_voice334.py に SENZA=1)。どの版でも同じ音
UP = V.get('up', {})                                         # 1 オクターヴ上げた下の音を、表からさらに離す分 (dB; 段ごと。A5 の版の、歌の段だけ)。同じ大きさでも、高い音は耳に届きやすい。
                                                             # 等ラウドネス曲線 (ISO 226 の 50〜60 phon) の重みを掛けて量ると、同じ大きさでも、A4 の歌声なしの版より、トラック 18 は 2〜4 dB、低い管は 6〜8 dB、上の管は 3 dB 大きく数えられる。その分
CENT = {'T18': -10.5, 'DR': 1.8}                             # 歌の段の下の音を、A4 = 440 Hz の調律に合わせる分 (セント; accorda.py で量ったずれの逆。トラック 18 は +10.5、ドローンの写しは −1.8 だった)
G_A = E('G_A', '0.36' if SENZA else '0.71')                  # 歌とギター (00088; 表)。歌声は、音階の音に合わせた澄んだ女声に作り替えたもの。ステレオのまま、ここでは響きを足さずに置く。
                                                             # 歌声なしの版の 0.36: synth.py は、この段の録音の全体の rms をそろえてから置くので、歌声を抜いた録音は、同じつまみで 9.0 dB 大きく出る。0.36 で、ギターは音階の版の中より 3.1 dB 大きい (00087 のギターの段と同じ大きさ)
G_B = E('G_B', '0.23')                                       # ギターだけの演奏 (00087; 表)
GKEY = E('GKEY', '0.25')                                    # キルトの曲 (12/18 の鍵盤; 表)
GK = json.loads(os.environ.get('GK', '{"T18":0.14,"T08":0.20,"T14":0.22,"DR":0.18,"DR2":0.11}'))      # 下の音のつまみの基準 (段ごと。これに、窓ごとの量 KN を掛ける)
R_18, R_08, R_14 = E('R_18', '9.0'), E('R_08', '7.0'), E('R_14', '6.0')      # 表との比 (dB): トラック 18 は歌とギターの 9 dB 下、トラック 8 はギターの 7 dB 下、トラック 14 は鍵盤の 6 dB 下
R_DB, R_DT = E('R_DB', '13.0'), E('R_DT', '15.0')           # ドローン: 低い管は表の 13 dB 下、上の管は 15 dB 下 (2 本で約 11 dB 下)
S_T, S_D = E('S_T', '6.0'), E('S_D', '13.0')                # 表のいない所 (初め・段の間・終わり): テープは表の平均の 6 dB 下、ドローンは 1 本ずつ 13 dB 下 (2 本で 10 dB 下)
FLOOR, F_D = E('FLOOR', '9.0'), E('F_D', '3.0')             # 表がとても小さい所でも、下は「表の平均 − 比 − これ」より下げない (ドローンは 3 dB まで: 初めの静かな歌の所で、沈みすぎない)
LO, HI = E('LO', '0.25'), E('HI', '2.0')                    # つまみの限り (−12〜+6 dB)
XF = E('XF', '2.5')                                         # 窓の境目で、つまみを動かす時間 (秒)
LEAD = 0.25                                                 # 録音は、音の始まりの 0.25 秒前から
HUSH = E('HUSH', '0.5')
KN = json.loads(os.environ.get('KN', V['kn']))                 # 下の音のつまみ: 段ごとに、窓の順 (量った結果。版ごと)
KHUSH = json.loads(os.environ.get('KHUSH', V['khush']))        # 息をひそめる窓 (段の名前 → 窓の番号。版ごと): 4 秒ごとの濁りの指数が 0.40 以上の所。つまみを半分に
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
CH = json.load(open(CHP))
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
json.dump({'recordings': {}, 'samples': []}, open(BANKP, 'w'))
BPM = 60
RATE = lambda semis: 2 ** (semis / 12.0)
mmss = lambda t: '%d:%02d' % (int(round(t)) // 60, int(round(t)) % 60)
# 表の録音 (録音の秒): 音の始まり、終わり
RA, A_ON, A_END = V['ra'], 12.0, 142.2                       # 00088 の歌とギター (歌声は、音階の音に合わせた澄んだ女声に作り替えたもの)。12 秒からギター、21.5 秒から歌。自分で終わる
A_VOX = 21.5
A_GEND = 68.0                                                # 00088 のギターが弾き続けているのは、ここまで (録音の秒)。そのあとは、ところどころの音だけ (量った: 1 秒ごとの大きさが −30 dB から −40 dB より下へ)
RB, B_ON, B_END = 'v00087', 5.5, 119.1                       # 00087 のギターだけの演奏。終わりは弾いている途中で切れている
RC, C_ON, C_END = 'r1218_1710', 2.5, 63.2                    # キルトの曲 (12/18 17:10 の鍵盤)。初めから終わりまで黒い鍵盤。終わりは弾いている途中で切れている
M_HEAD = 0.5                                                 # トラック 18・8・14 の頭 (どれも 0.5 秒から鳴る)
D_LO, D_HI, D_OFF = 26.0, 229.0, 100.0                       # ドローンに使う所 (tablet332 の秒): E♭ と B♭ が続けて鳴る 203 秒。終わったら頭に戻る。上の管は、100 秒先から
# 曲の秒
T_PRE = 8.0                                                  # 初めの音 (2 小節の無音の後): ドローン
T_A = 16.0                                                   # 00088 のギターの音の始まり
T_AEND = T_A + (A_END - A_ON)
T_G = T_A + (A_GEND - A_ON)                                  # 歌声なしの版で、表 (ギター) が終わる所
T_18, E_18 = 40.0, V.get('e18', 152.0)                       # トラック 18: 歌が大きくなる所から。歌の終わりの句と一緒に消える (A5 の版は、テープが自分の終わりに着く所まで)
T_D2, T_08, T_B = 155.0, 156.0, 164.0                        # ドローンが E と A へ、トラック 8 の頭、00087 のギターの音の始まり
T_BEND = T_B + (B_END - B_ON); E_08 = 286.0
T_D3, T_14, T_C = 287.0, 288.0, 296.0                        # ドローンが B♭ と E♭ へ、トラック 14 の頭、キルトの曲の音の始まり
T_CEND = T_C + (C_END - C_ON); E_14 = 368.0
END_T = float(E('END_T', '374.0'))                           # ドローンが消え終わる所
KSPAN = [(T_A, T_G if SENZA else T_AEND, 0.6), (T_B, T_BEND, 2.0), (T_C, T_CEND, 1.5)]          # 表の区間 (曲の秒): (始まり, 終わり, 終わりを消す時間)。歌声なしの版では、ギターが弾き終わった後 (T_G から) は「表のいない所」として量る
RAW = {'t332_d': 'tablet332a', 't14_p': 'track14'}           # ふるいの写し → 元の録音 (和音の読み取り用)
CF = json.loads(os.environ.get('CF', '{"t332_d":0.514,"t14_p":0.749}'))      # ふるいの写しの大きさ (元に対して; 量った値)
SEM = {'T18': V['t18'] + CENT['T18'] / 100.0, 'T08': -5, 'T14': -10}      # テープの高さ (半音; 速さも一緒に): 表の音にいちばん濁らない高さを量って決めた。トラック 18 は、調律の分も
FAM_D1 = {'a': ('DR', 't332_d', V['d1'] + CENT['DR'] / 100.0), 'b': ('DR', 't332_d', -6), 'k': ('DR', 't332_d', -12)}      # ドローンの低い管: 歌の段は版ごと (D と A か、G と D)、そのあと E と A、B♭ と E♭
FAM_D2 = {'a': ('DR2', 't332_d', V['d2'] + CENT['DR'] / 100.0), 'b': ('DR2', 't332_d', 6), 'k': ('DR2', 't332_d', 0)}       # 上の管: 1 オクターヴ上
COLK = {'A': (250, 190, 200), 'B': (245, 200, 160), 'C': (190, 230, 190)}
COLB = {'T18': (255, 214, 150), 'T08': (245, 235, 200), 'T14': (225, 200, 150), 'DR': (150, 170, 225), 'DR2': (170, 190, 235)}
TAG = {'T18': 'トラック 18 — ' + V['k18'], 'T08': 'トラック 8 — 4 度下げて (ホ短調)', 'T14': 'トラック 14 — 10 半音下げて、黒い鍵盤の音だけ (変ホ短調)',
       'DR': 'ドローンの低い管 — tablet332 から、E♭ と B♭ だけ', 'DR2': 'ドローンの上の管 — 1 オクターヴ上'}

def play(rid, beat, gain, semis, off, dur, lane, color, tag, grp, fin=None, fout=None, faithful=False):
    return dict(rid=rid, beat=beat, gain=gain, semis=semis, off=off, dur=dur, lane=lane, color=color, tag=tag, grp=grp, fin=fin, fout=fout, env=None, faithful=faithful)
def shade(rid, out):
    """波形の包絡に、つまみの動きを掛けておく (段の画面に切り替えた時のため)"""
    c = CH[rid]; env = np.asarray(c['env']); t = np.arange(len(env)) * c.get('env_dt', 0.05); gg = np.full(len(env), out[0]['gain'])
    for k in range(1, len(out)):
        a0, a1 = out[k - 1]['gain'], out[k]['gain']; gg = np.where(t >= out[k]['off'], a0 + (a1 - a0) * np.clip((t - out[k]['off']) / max(out[k]['fin'], 1e-6), 0.0, 1.0), gg)
    envp = [round(float(v), 4) for v in env * gg / max(max(q['gain'] for q in out), 1e-9)]
    for q in out: q['env'] = envp
    return out
def regions(a, b):
    """下の a〜b 秒を、表がある所 ('pair')、無い所 ('solo'; 6 秒以上) に分ける。返すのは [始まり, 終わり, 種類, 表の区間]"""
    ks = [(max(ka, a), min(kb, b)) for ka, kb, _ in KSPAN]; ks = [(ka, kb) for ka, kb in ks if kb - ka > 1.0]; out = []; cur = a
    for ka, kb in ks:
        if ka - cur >= 6.0: out.append([cur, ka, 'solo', None]); cur = ka
        elif ka - cur > 0 and out: out[-1][1] = ka; cur = ka
        out.append([cur, kb, 'pair', (ka, kb)]); cur = kb
    if b - cur >= 6.0 or not out: out.append([cur, b, 'solo', None])
    else: out[-1][1] = b
    return out
def windows(a, b):
    n = max(1, int(round((b - a) / 8.0)))
    return [(a + (b - a) * j / n, a + (b - a) * (j + 1) / n) for j in range(n)]
def bed(name, rid, a, b, semis, off0, fi, fo, lane, j0, ratio, solo, floor, gm=1.0):
    """下の 1 区間。窓ごとの段の並びと、[段の名前, 曲の始まり, 終わり, 量る所の始まり, 終わり, 量, 種類, 比 dB, 下の限り dB]。j0 = この段の窓の通し番号の始まり。gm = 基準のつまみに掛ける倍率"""
    r = RATE(semis); W = []
    for ra, rb, kind, ks in regions(a, b):
        for wa, wb in ([(ra, rb)] if kind == 'solo' else windows(ra, rb)): W.append([wa, wb, kind, ks])
    n = len(W); kn = list((KN.get(name) or [])[j0:j0 + n]); kn = kn if len(kn) == n else [1.0] * n; kind = [w[2] for w in W]; rat = [solo if w[2] == 'solo' else ratio for w in W]
    hs = [j - j0 for j in KHUSH.get(name, []) if j0 <= j < j0 + n]
    for j in hs: kind[j] = 'fixed'
    span = []
    for j, (wa, wb, _, ks) in enumerate(W):                                                                          # 量る所: 入りと消えの間で、表が鳴っている所だけ。量れる長さが無い窓は 'lift' (隣の窓のつまみのまま)
        b0 = wa + (fi if j == 0 else XF / 2); b1 = wb - (fo if j == n - 1 else XF / 2)
        if ks:
            fo_k = [sp[2] for sp in KSPAN if sp[0] <= ks[0] < sp[1] or abs(sp[0] - ks[0]) < 1e-6][0]; b0 = max(b0, ks[0] + 0.3); b1 = min(b1, ks[1] - max(fo_k, 0.3))
            if b1 - b0 < 1.5 and kind[j] == 'pair': kind[j] = 'lift'; b0, b1 = wa + min(XF / 2, (wb - wa) / 4), wb - min(XF / 2, (wb - wa) / 4)
        span.append((b0, max(b1, b0 + 0.5)))
    for j in range(1, n):
        if kind[j] == 'lift': kn[j] = kn[j - 1]                                                                       # 前の窓のつまみのまま
    if n > 1 and kind[0] == 'lift': kn[0] = kn[1]                                                                     # 区間の初めの窓は、次の窓のつまみで
    for j in hs: kn[j] = kn[j] * HUSH                                                                                 # 息をひそめる窓は、つまみを半分に (隣の「持ち上げ」の窓には、ひそめる前のつまみが写る)
    out = []; wins = []
    for j, (wa, wb, _, ks) in enumerate(W):
        s = wa if j == 0 else wa - XF / 2; e = wb if j == n - 1 else wb + XF / 2; f_in = fi if j == 0 else XF; f_out = fo if j == n - 1 else XF
        f_in = min(f_in, (e - s) / 3); f_out = min(f_out, (e - s) / 2)
        out.append(play(rid, s, GK[name] * CF.get(rid, 1.0) * gm * kn[j], semis, off0 + (s - a) * r, (e - s) * r, lane, COLB[name], '', name, fin=f_in * r, fout=f_out * r))
        wins.append([name, round(wa, 3), round(wb, 3), round(span[j][0], 3), round(span[j][1], 3), kn[j], kind[j], rat[j], floor])
    return out, wins
def lane(fam, cr, pos0, fo_end, loop=None, xw=6.0, fi0=1.5):
    """止めずに流す 1 本の段。fam = 色 → (段, 写し, 半音)。cr = 高さの区間 [始まり, 終わり, 色]。pos0 = 鳴り始めのテープの位置。loop = (頭, 終わり): 終わりまで来たら頭に戻る (xw 秒で入れ替わる)。fi0 = 鳴り始めの入りの時間
      返すのは [(段, 写し, 始まり, 終わり, 半音, 元の秒, 入り, 消え, 色)] と、頭に戻った曲の秒の並び"""
    out = []; starts = []; pos = pos0; how = 'start'; i = 0; a = cr[0][0]; t_stop = cr[-1][1]
    while a < t_stop - 1e-6 and i < len(cr):
        ra, rb, c = cr[i]; name, rid, semis = fam[c]; r = RATE(semis)
        if a >= rb - 1e-6: i += 1; continue
        t_wrap = a + (loop[1] - pos) / r if loop else float('inf'); wrap = t_wrap < rb - 1e-6; b = t_wrap if wrap else rb; last = (not wrap) and i == len(cr) - 1
        pre = {'start': 0.0, 'colour': 1.0, 'wrap': xw / 2}[how]; fi = {'start': fi0, 'colour': 2.0, 'wrap': xw}[how]
        post = 0.0 if last else xw / 2 if wrap else 1.0; fo = fo_end if last else xw if wrap else 2.0
        out.append((name, rid, a - pre, b + post, semis, pos - pre * r, fi, fo, c)); pos += (b - a) * r; a = b
        if wrap: pos = loop[0]; how = 'wrap'; starts.append(b)
        else: how = 'colour'; i += 1
    return out, starts

# 表: 00088 の歌とギター (歌声は、音階の音に合わせた澄んだ女声。ステレオのまま、ここでは響きを足さない)、00087 のギター、キルトの曲
KL = []
KL += shade(RA, [play(RA, T_A - LEAD, G_A, 0, A_ON - LEAD, (A_END - A_ON) + LEAD, 0, COLK['A'], '00088 のギター — 歌声を抜いて、ギターだけ (弾いた音のまま)' if SENZA else '00088 の歌とギター — 歌声は澄んだ女声、%s の音階の音で。ギターはそのまま' % V['ton'], 'K', fin=0.2, fout=0.6, faithful=True)])
KL += shade(RB, [play(RB, T_B - LEAD, G_B, 0, B_ON - LEAD, (B_END - B_ON) + LEAD, 0, COLK['B'], '00087 のギター — そのまま', 'K', fin=0.3, fout=2.0)])
KL += shade(RC, [play(RC, T_C - LEAD, GKEY, 0, C_ON - LEAD, (C_END - C_ON) + LEAD, 0, COLK['C'], '12/18 17:10 の鍵盤 — キルトの曲 (そのまま)', 'K', fin=0.2, fout=1.5)])
# 下: テープ 3 本 (頭から) と、ドローン 2 本 (初めの音から終わりまで)
TL = [('T18', 'track18', T_18, E_18, SEM['T18'], M_HEAD, 4.0, V.get('fo18', 8.0), R_18), ('T08', 'track08', T_08, E_08, SEM['T08'], M_HEAD, 4.0, 6.0, R_08), ('T14', 't14_p', T_14, E_14, SEM['T14'], M_HEAD, 4.0, 9.0, R_14)]
CR = [[T_PRE, T_D2, 'a'], [T_D2, T_D3, 'b'], [T_D3, END_T, 'k']]
def d_pos(pos0, k):
    """ドローンの鳴り始めのテープの位置。A5 の版は、歌の段の終わり (T_D2) で、A4 の版と同じ位置に着くように始める (II と III のドローンが、A4 の歌声なしの版と同じ音になる)。k = 0 (低い管) か 1 (上の管)"""
    if 'dref' not in V: return pos0
    L = D_HI - D_LO; r_ref = RATE(V['dref'][k] + CENT['DR'] / 100.0); r = RATE(V[('d1', 'd2')[k]] + CENT['DR'] / 100.0)
    return D_LO + ((pos0 - D_LO) + (T_D2 - T_PRE) * (r_ref - r)) % L
PD1, SD1 = lane(FAM_D1, CR, d_pos(D_LO, 0), 6.0, loop=(D_LO, D_HI), fi0=1.5)
PD2, SD2 = lane(FAM_D2, CR, d_pos(D_LO + D_OFF, 1), 6.0, loop=(D_LO, D_HI), fi0=1.5)
BL = []; WINS = []; cnt = {}
def put(name, rid, a, b, semis, off0, fi, fo, ln, ratio, solo, floor, up=0.0):
    cl, ws = bed(name, rid, a, b, semis, off0, fi, fo, ln, cnt.get(name, 0), ratio + up, solo + up, floor, gm=10 ** (-up / 20.0))      # up: 表からさらに離す分 (比にも、基準のつまみにも)
    if cnt.get(name, 0) == 0: cl[0]['tag'] = TAG[name]
    cnt[name] = cnt.get(name, 0) + len(ws); BL.extend(shade(RAW.get(rid, rid), cl)); WINS.extend(ws)
for name, rid, a, b, semis, off0, fi, fo, ratio in TL: put(name, rid, a, b, semis, off0, fi, fo, 1, ratio, S_T, FLOOR, up=UP.get(name, 0.0))
for PD, ratio in ((PD1, R_DB), (PD2, R_DT)):
    for name, rid, a, b, semis, off0, fi, fo, c in PD: put(name, rid, a, b, semis, off0, fi, fo, 2 if name == 'DR' else 3, ratio, S_D, F_D, up=UP.get(name, 0.0) if c == 'a' else 0.0)
PLAYS = BL + KL
BNAMES = ['T18', 'T08', 'T14', 'DR', 'DR2']
END = END_T
TOTAL = int(E('TOTAL', str(int(math.ceil((END_T + 2.0) / 4.0)))))
bar = lambda t: int(t // 4)
SB = [0, bar(T_A), bar(T_08), bar(T_14), bar(T_CEND)]
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def tr(name, semis):
    root = name[:2] if name[1:2] in ('#', 'b') else name[:1]; return FLAT[(PC[root] + semis) % 12] + name[len(root):]
def harm_at(q):
    """画面の和音の名前: キルトの曲の所は鍵盤から、ほかはテープから読んだもの (移した高さで)。テープのいない所は、ドローンの 2 つの音"""
    if T_C <= q < T_CEND: c = CH[RC]; return tr(c['chords'][min(int((C_ON + q - T_C) / c['win']), len(c['chords']) - 1)], 0)
    for name, rid, a, b, semis, off0, *_ in TL:
        if a <= q < b: c = CH[RAW.get(rid, rid)]; return tr(c['chords'][min(int((off0 + (q - a) * RATE(semis)) / c['win']), len(c['chords']) - 1)], int(round(semis)))
    return V['sus'] if q < T_D2 else 'Esus4' if q < T_D3 else 'Bbsus4'                                               # テープのいない所は、ドローンの 2 つの音を含む和音の名前
extras = []
def add(v, beat, dbeats, m, gain, label=None, **kw): extras.append(dict(v=v, beat=round(beat, 4), dbeats=round(dbeats, 4), m=int(m), gain=round(gain, 4), label=label, **kw))

def build():
    P_ = Piece(TOTAL)
    for q in range(TOTAL * BPB): P_.harm[q] = harm_at(q)
    for k in range(TOTAL): P_.tempo[k] = BPM; P_.dyn[k] = 0.5
    for v in VOICES: P_.rest_bars(v, 0, TOTAL)
    P_.section(SB[0], 'Bordone — ドローンが先に鳴る (♩=60)', '初めの 2 小節は無音。%s に、ドローン 2 本 (低い管と、1 オクターヴ上の管)。%s' % (mmss(T_PRE), V['dn']))
    if SENZA: P_.section(SB[1], 'I. Lamento — ギターだけ (00088 から、歌声を抜いて)', '%s から、00088 のギター (弾いた音のまま)。%s から、トラック 18 が下に入る (%s)。%s からは、ギターはところどころの音だけ。トラック 18 とドローンが続く' % (mmss(T_A), mmss(T_18), V['s18'], mmss(T_G)))
    else: P_.section(SB[1], 'I. Lamento — 歌とギター (00088)。歌は、%s の音階の音で' % V['ton'], '%s にギター、%s から歌。澄んだ女声で、節は歌ったまま、音は %s の音階 (%s) の音に。ギターはそのまま。%s から、トラック 18 が下に入る (%s)' % (mmss(T_A), mmss(T_A + A_VOX - A_ON), V['ton'], V['sc'], mmss(T_18), V['s18']))
    P_.section(SB[2], 'II. Senza voce — ギターだけの演奏 (00087)', '%s に、ドローンが E と A へ。トラック 8 の頭 (4 度下 = ホ短調)。%s から、ギターだけの演奏 (そのまま)' % (mmss(T_08), mmss(T_B)))
    P_.section(SB[3], 'III. In paradisum — キルトの曲 (12/18 17:10)', '%s に、ドローンが B♭ と E♭ へ。トラック 14 の頭 (黒い鍵盤の音だけ)。%s から、キルトの曲 (黒い鍵盤の 5 音、そのまま)' % (mmss(T_14), mmss(T_C)))
    P_.section(SB[4], 'Explicit — ドローンが閉じる', '%s に鍵盤が終わる。トラック 14 とドローンが、ゆっくり消える (%s)' % (mmss(T_CEND), mmss(END_T)))
    return P_

def post(P_, events, ex):
    for p in PLAYS:
        rid, sm, off, dur = p['rid'], p['semis'], p['off'], p['dur']; c = CH[RAW.get(rid, rid)]; r = RATE(sm)
        kw = dict(lane=p['lane'], color=list(p['color']), env=p['env'] or c.get('env'), env_dt=c.get('env_dt', 0.05) / r, env_off=off / r, env_faded=bool(p['env']))
        add('REC', p['beat'], dur / r * BPM / 60.0, 0, p['gain'], None, src=os.path.join(WDIR, rid + '.wav'), off=off, fin=p['fin'], fout=p['fout'], semis=sm, rid=rid + '.wav', tag=p['tag'], grp=p['grp'], **({'faithful': True} if p['faithful'] else {}), **kw)

SEC = [['前奏 (ドローン)', T_PRE, T_A]] + ([['I ギター (00088)', T_A, T_G], ['I の後ろ (トラック 18)', T_G, T_AEND]] if SENZA else [['I 歌とギター', T_A, T_AEND]]) + [['間 1', T_AEND, T_B], ['II ギターだけ', T_B, T_BEND], ['間 2', T_BEND, T_C], ['III キルトの曲', T_C, T_CEND], ['後奏 (ドローン)', T_CEND, END]]
# 画面の録音の帯 (tablet209.mp4 と同じ 1 本の帯): 区間ごとに、鳴っている音の名前
REC_TAGS = [[T_PRE, T_A, 'ドローン — tablet332 から、E♭ と B♭ だけを残して (低い管と、1 オクターヴ上の管)']]
if SENZA:
    REC_TAGS += [[T_A, T_18, '00088 のギター — 歌声を抜いて、ギターだけ (弾いた音のまま)'],
                 [T_18, T_G, '00088 のギター (歌声を抜いて)、トラック 18 (%s)' % (V['s18'] + 'げて')],
                 [T_G, min(E_18, T_AEND), 'トラック 18 (%s) とドローン — 00088 のギターは、ところどころの音だけ' % (V['s18'] + 'げて')]]
    if E_18 < T_AEND - 1.0: REC_TAGS += [[E_18, T_AEND, 'ドローン — トラック 18 は終わって、00088 のギターの終わりの音']]
else:
    REC_TAGS += [[T_A, T_18, '00088 の歌とギター — 歌声は澄んだ女声、%s の音階 (%s) の音で。ギターはそのまま' % (V['ton'], V['sc'])],
                 [T_18, T_AEND, '00088 の歌 (澄んだ女声、%s の音階の音で) とギター、トラック 18 (%s)' % (V['ton'], V['s18'] + 'げて')]]
REC_TAGS += [[T_AEND, T_B, 'ドローンが E と A へ — トラック 8 の頭 (4 度下げて)'],
             [T_B, T_BEND, '00087 のギター (そのまま)、トラック 8 (4 度下げて)'],
             [T_BEND, T_C, 'ドローンが B♭ と E♭ へ — トラック 14 の頭 (10 半音下げて、黒い鍵盤の音だけ)'],
             [T_C, T_CEND, '12/18 17:10 の鍵盤 — キルトの曲 (そのまま)、トラック 14'],
             [T_CEND, END_T, 'トラック 14 とドローンが消えていく']]
# 画面の題と、下の説明 (版ごと)
if SENZA:
    TITLE = 'Requiem BADA — CCCXXXIV · In scala, senza voce · %s' % NOTA
    SUBT = '歌声なし — %s の音階 (%s) の版から、歌声だけを抜いて。ギターは弾いた音のまま。♩=60' % (NOTA, V['sc'])
    FOOT1 = '00088 の録音から歌声を抜いて、ギターだけにしたもの。%s の音階 (%s) の版と同じ曲で、下のトラック 18 とドローンの高さも同じ。ギターと鍵盤は、弾いた音のまま。' % (V['ton'], V['sc'])
    if NOTA == 'A5':
        SUBT = '歌声なし — A5 の版。I の下の音を、A4 の版の 1 オクターヴ上に。ギターは弾いた音のまま。♩=60'
        FOOT1 = '00088 から歌声を抜いて、ギターだけにしたもの。A4 の歌声なしの版の、I の下のトラック 18 とドローンを、1 オクターヴ上に。II と III は同じ音。ギターと鍵盤は、弾いた音のまま。'
else:
    TITLE = 'Requiem BADA — CCCXXXIV · Voce limpida in scala · %s' % NOTA
    SUBT = '歌の音を、%s の音階 (%s) に合わせて — 節は歌ったまま、澄んだ女声で。♩=60' % (NOTA, V['sc'])
    FOOT1 = '歌 = 00088 の歌声を澄んだ女声に作り替えて、節は歌ったまま、歌の音を %s の音階 (%s。A4 = 440 Hz) の音に合わせたもの。ギターと鍵盤は、弾いた音のまま。' % (V['ton'], V['sc'])
# 全体の大きさ (fixed_peak): 山を −3 dB より下に収める大きさ (量って決める)
META = {'style': 'recsampler', 'bank': BANKP, 'legend': [], 'vname': {}, 'reverb': [8.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': E('FIXPEAK', V['fix']),
        'rec_tags': [[round(a, 2), round(b, 2), t] for a, b, t in REC_TAGS],
        'title': TITLE, 'subtitle': SUBT,
        'footer': [FOOT1,
                   'トラック 18・8・14 とドローン (tablet332 から E♭ と B♭ だけ) は、テープのように高さを移して下に小さく。楽器は何も加えない。これは音楽で、薬ではない。%d 小節。' % TOTAL],
        'dose': {'xf': XF, 'hush': HUSH, 'lo': LO, 'hi': HI, 'floor': FLOOR, 'kstems': BNAMES, 'tstems': ['K'], 'end': END,
                 'tapes': [[a, b] for a, b, fo in KSPAN], 'pairspans': [[a, b] for a, b, fo in KSPAN], 'windows': WINS, 'sections': SEC,
                 'marks': {'pre': T_PRE, 'a': T_A, 'vox': T_A + A_VOX - A_ON, 'aend': T_G if SENZA else T_AEND, 'recend': T_AEND, 't18': T_18, 'e18': E_18, 'd2': T_D2, 't08': T_08, 'b': T_B, 'bend': T_BEND, 'e08': E_08, 'd3': T_D3, 't14': T_14, 'c': T_C, 'cend': T_CEND, 'e14': E_14,
                           'drone_starts': [[round(t, 2) for t in SD1], [round(t, 2) for t in SD2]]},
                 'views': [['初め', 6, 44], ['歌の終わり → ギター', int(T_AEND - 8), int(T_B + 8)], ['ギターの終わり → キルト', int(T_BEND - 6), int(T_C + 8)], ['終わり', int(T_CEND - 6), int(END_T + 2)]]}}

if __name__ == '__main__':
    compose.main(OUT, seed=334, bpm=BPM, builder=build, meta=META, extras=extras, post=post)
    d = json.load(open(OUT))
    h, rem = divmod(int(round(d['duration'])), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)
    print('bars', d['nbars'], 'duration %.0f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta'].get('fixed_peak'), '| 段落 %s' % SB)
    print('時刻: 前奏 %.1f、歌とギター %.1f〜%.1f (歌 %.1f〜)、トラック 18 %.1f〜%.1f、ギターだけ %.1f〜%.1f (トラック 8 %.1f〜%.1f)、キルト %.1f〜%.1f (トラック 14 %.1f〜%.1f)、終わり %.1f' % (T_PRE, T_A, T_AEND, T_A + A_VOX - A_ON, T_18, E_18, T_B, T_BEND, T_08, E_08, T_C, T_CEND, T_14, E_14, END_T))
    fmt = lambda L: ' / '.join('%s %.1f〜%.1f (%+g, 元の %.1f〜%.1f 秒)' % (n, a, b, s, o, o + (b - a) * RATE(s)) for n, _, a, b, s, o, *_ in L)
    print('テープ: ' + fmt(TL)); print('ドローン (低い管): ' + fmt(PD1) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD1)); print('ドローン (上の管): ' + fmt(PD2) + ' | 頭に戻る所: ' + ' '.join('%.1f' % t for t in SD2))
    print('窓: ' + ' '.join('%s %d' % (nm, sum(w[0] == nm for w in WINS)) for nm in BNAMES) + ' | pair %d、solo %d、lift %d、fixed %d' % tuple(sum(w[6] == k for w in WINS) for k in ('pair', 'solo', 'lift', 'fixed')))
    for nm in BNAMES: print('  %s: ' % nm + ' '.join('%d:%.0f〜%.0f%s' % (j, w[1], w[2], {'pair': '', 'solo': 's', 'lift': 'L', 'fixed': 'h'}[w[6]]) for j, w in enumerate([w for w in WINS if w[0] == nm])))
