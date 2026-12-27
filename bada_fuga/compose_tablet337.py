# -*- coding: utf-8 -*-
"""Requiem BADA — Tablet Sessions CCCXXXVII · Ritagli limpidi · 195 Hz
3 本の動画の音から、きつい音と金属の高い音のない所だけを切り取って、つないだ曲。音は、切り取ったまま。
2 本目 (VERSIONE=2) · La dea ascolta Zeus: 同じ形のまま、ゼウスの声から、動かずに鳴り続ける高い倍音を取り除いて、女神様の声 (tablet209 の声の録音) と重ねた版。
3 本目 (VERSIONE=3) · Senza ronzio: ブーと鳴っていたゼウスの声を、曲から外した版。声を外すと線を超える所 (1 本目の II) は、切り取りごと外した。4 つの切り取り、74 小節。

  python3 compose_tablet337.py <3 本の音の wav のあるフォルダ> [出す楽譜 = score_tablet337.json]
    フォルダの中: g195.wav (G = 195 Hz の版)、grave.wav (55 / 195 Hz の版)、tutto.wav (「全部が 195 Hz」の版)。どれも 44.1 kHz、ステレオ。
      動画にする前の wav か、動画の音を ffmpeg で wav にしたもの。切る秒は TAGLI。どこがきれいかは、aspro337.py が量る (README)
    楽譜の隣に、空の bank_empty.json を置く ({"recordings": {}, "samples": []} だけ)
  環境変数: LIV = 全体の大きさを変える dB (何も書かなければ 0 = 切り取ったままの大きさ)
            VERSIONE = 2 で、2 本目。フォルダの中は g195z.wav・grave.wav・tuttoz.wav (g195z.wav と tuttoz.wav は、zeus337.py の dea と tutto が作る。README)
            VERSIONE = 3 で、3 本目。フォルダの中は g195.wav・grave.wav・tuttos.wav (tuttos.wav は、SENZA=1 を付けた zeus337.py の tutto が作る。README)
"""
import sys, os, json
WDIR = os.path.abspath(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else 'score_tablet337.json'
sys.argv = [sys.argv[0], '/dev/null']
from compose import *
import compose
import numpy as np, soundfile as sf

BPM, TOTAL = 60.0, 89
VER = os.environ.get('VERSIONE', '1')                        # 1 = Ritagli limpidi、2 = La dea ascolta Zeus、3 = Senza ronzio
BANKP = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'bank_empty.json')
#        (段落, 元の音, 元の音の中の始まりの秒, 終わりの秒, 曲の中の始まりの秒, 入りにかける秒, 消え際にかける秒, 画面の帯の名前)
TAGLI = [('I', 'g195', 13.0, 207.0, 8.0, 0.03, 3.0, 'G = 195 Hz の版の 0:13〜3:27 — 光輪の声とトラック 18'),
         ('II', 'tutto', 216.0, 280.0, 200.0, 0.25, 4.0, '「全部が 195 Hz」の版の 3:36〜4:40 — ゼウスの声、トラック 8、トラック 18'),
         ('III', 'grave', 36.0, 72.0, 260.0, 4.0, 4.0, '55 / 195 Hz の版の 0:36〜1:12 — 低い光輪の声とトラック 18'),
         ('IV', 'tutto', 388.0, 428.0, 292.0, 4.0, 4.0, '「全部が 195 Hz」の版の 6:28〜7:08 — トラック 8 とトラック 18'),
         ('V', 'g195', 672.0, 698.0, 328.0, 4.0, 0.5, 'G = 195 Hz の版の 11:12 から終わりまで — トラック 18')]
SEC = [(0, 'I. 光輪の声とトラック 18 (ニ短調)', 'G = 195 Hz の版 (tablet335 の 6 本目) の 0:13〜3:27 を、そのまま'),
       (50, 'II. ゼウスの声とトラック 8、トラック 18 (イ短調)', '「全部が 195 Hz」の版の 3:36〜4:40。女神様の声の所は、ほとんどの小節が線を超えたので、取っていない'),
       (65, 'III. 低い光輪の声とトラック 18 (ニ短調)', '55 / 195 Hz の版 (tablet335 の 14 本目) の 0:36〜1:12'),
       (73, 'IV. トラック 8 とトラック 18 (イ短調)', '「全部が 195 Hz」の版の 6:28〜7:08'),
       (82, 'V. トラック 18 の終わり (ニ短調)', 'G = 195 Hz の版の 11:12 から、終わりまで')]
LOOP = {'g195': ['Dm', 'Bb', 'F', 'C'], 'grave': ['Dm', 'Bb', 'F', 'C'], 'tutto': ['Am', 'F', 'C', 'G']}   # 画面の和音の名前 (元の動画の画面の繰り返し。元の音の小節に合わせる)
if VER == '2':
    # g195z = G = 195 Hz の版 + 高い倍音を取り除いたゼウスの声 B (153 秒から)。tuttoz = 「全部が 195 Hz」の版 − ゼウスの声の高い倍音。I と II は続けて同じ音 (つなぎ目の 1 秒は、足すと元の音と同じになる)
    TAGLI = [('I', 'g195z', 13.0, 154.0, 8.0, 0.03, 1.0, 'G = 195 Hz の版の 0:13〜2:33 — 女神様の声 (tablet209 の声の録音) とトラック 18'),
             ('II', 'g195z', 153.0, 207.0, 148.0, 1.0, 3.0, 'G = 195 Hz の版の 2:33〜3:27 — 女神様の声に、高い倍音を取り除いたゼウスの声を重ねた'),
             ('III', 'tuttoz', 216.0, 280.0, 200.0, 0.25, 4.0, '「全部が 195 Hz」の版の 3:36〜4:40 — ゼウスの声 (高い倍音を取り除いた)、トラック 8、トラック 18'),
             ('IV', 'grave', 36.0, 72.0, 260.0, 4.0, 4.0, '55 / 195 Hz の版の 0:36〜1:12 — 低い光輪の声とトラック 18'),
             ('V', 'tuttoz', 388.0, 428.0, 292.0, 4.0, 4.0, '「全部が 195 Hz」の版の 6:28〜7:08 — トラック 8 とトラック 18'),
             ('VI', 'g195z', 672.0, 698.0, 328.0, 4.0, 0.5, 'G = 195 Hz の版の 11:12 から終わりまで — トラック 18')]
    SEC = [(0, 'I. 女神様の声とトラック 18 (ニ短調)', 'G = 195 Hz の版 (tablet335 の 6 本目) の 0:13〜2:33 を、そのまま。女神様の声 = tablet209 の声の録音'),
           (37, 'II. 女神様の声とゼウスの声 (2 人だけ)', '楽器が消えたあとの女神様の声に、高い倍音を取り除いたゼウスの声 B を重ねた (女神様の声より 3 dB 小さく)'),
           (50, 'III. ゼウスの声とトラック 8、トラック 18 (イ短調)', '「全部が 195 Hz」の版の 3:36〜4:40 から、ゼウスの声の 1.9 kHz より上の倍音だけを引いた'),
           (65, 'IV. 低い光輪の声とトラック 18 (ニ短調)', '55 / 195 Hz の版 (tablet335 の 14 本目) の 0:36〜1:12'),
           (73, 'V. トラック 8 とトラック 18 (イ短調)', '「全部が 195 Hz」の版の 6:28〜7:08'),
           (82, 'VI. トラック 18 の終わり (ニ短調)', 'G = 195 Hz の版の 11:12 から、終わりまで')]
    LOOP = {'g195z': LOOP['g195'], 'grave': LOOP['grave'], 'tuttoz': LOOP['tutto']}
if VER == '3':
    # tuttos = 「全部が 195 Hz」の版 − ゼウスの声の全部。1 本目の II (ゼウスの声の切り取り) は、声を外すと 12 小節のうち 10 小節が線を超えるので、置かない。低い声の段の入りは 2 秒 (前の声が終わったあとの谷を浅くする)
    TOTAL = 74
    TAGLI = [('I', 'g195', 13.0, 207.0, 8.0, 0.03, 3.0, 'G = 195 Hz の版の 0:13〜3:27 — 女神様の声 (tablet209 の声の録音) とトラック 18'),
             ('II', 'grave', 36.0, 72.0, 200.0, 2.0, 4.0, '55 / 195 Hz の版の 0:36〜1:12 — 低い光輪の声とトラック 18'),
             ('III', 'tuttos', 388.0, 428.0, 232.0, 4.0, 4.0, '「全部が 195 Hz」の版の 6:28〜7:08 — トラック 8 とトラック 18 (ゼウスの声は引いてある)'),
             ('IV', 'g195', 672.0, 698.0, 268.0, 4.0, 0.5, 'G = 195 Hz の版の 11:12 から終わりまで — トラック 18')]
    SEC = [(0, 'I. 女神様の声とトラック 18 (ニ短調)', 'G = 195 Hz の版 (tablet335 の 6 本目) の 0:13〜3:27 を、そのまま。女神様の声 = tablet209 の声の録音'),
           (50, 'II. 低い光輪の声とトラック 18 (ニ短調)', '55 / 195 Hz の版 (tablet335 の 14 本目) の 0:36〜1:12。ゼウスの声の切り取りは、ここにあったが、外した'),
           (58, 'III. トラック 8 とトラック 18 (イ短調)', '「全部が 195 Hz」の版の 6:28〜7:08。ゼウスの声は、この版の全部の所から引いてある'),
           (67, 'IV. トラック 18 の終わり (ニ短調)', 'G = 195 Hz の版の 11:12 から、終わりまで')]
    LOOP = {'g195': LOOP['g195'], 'grave': LOOP['grave'], 'tuttos': LOOP['tutto']}

def rms(p):                                                  # 録音の全体の rms (synth.py の faithful の段は、これを 0.1 にそろえる)
    s, n = 0.0, 0
    with sf.SoundFile(p) as f:
        if f.samplerate != 44100: sys.exit('%s は 44.1 kHz でない' % p)
        while True:
            x = f.read(44100 * 30, dtype='float64', always_2d=True)
            if len(x) == 0: break
            s += float((x[:, :2] ** 2).sum()); n += x[:, :2].size
    return (s / n) ** 0.5

# 大きさ: synth.py の faithful の段は、録音の全体の rms を 0.1 にそろえて、つまみ × 0.707 を掛ける。仕上げ (linear_master) は、0.89 ÷ fixed_peak × (1.15 ÷ tanh 1.15) を掛ける。
#   つまみを rms ÷ 0.0707 にして、fixed_peak を 0.89 × 1.15 ÷ tanh 1.15 にすると、出る音は、元の音と同じ大きさ (1 倍) になる。3 本とも同じ倍率
UNO = 0.89 * 1.15 / float(np.tanh(1.15)); LIV = float(os.environ.get('LIV', '0'))
SRC = {k: os.path.join(WDIR, k + '.wav') for k in LOOP}
G = {k: rms(p) / 0.0707 for k, p in SRC.items()}

extras = []
for nome, k, a, b, t, fin, fout, tag in TAGLI:
    extras.append(dict(v='REC', beat=round(t, 4), dbeats=round(b - a, 4), m=0, gain=round(G[k], 6), label=None, src=SRC[k], off=a, fin=fin, fout=fout, semis=0, rid=k + '.wav', tag=tag, faithful=True))

def build():
    P = Piece(TOTAL)
    for bar in range(TOTAL):                                 # その小節に鳴っている切り取りの、元の音の小節で決める (I の段落は、元の音と 1 秒ずれるので、近い方の小節)
        nome, k, a, b, t, *_ = [c for c in TAGLI if c[4] <= max(bar * BPB, 8)][-1]
        for q in range(BPB): P.harm[bar * BPB + q] = LOOP[k][int(round((bar * BPB - t + a) / BPB)) % 4]
    for k in range(TOTAL): P.tempo[k] = BPM; P.dyn[k] = 0.5
    for v in VOICES: P.rest_bars(v, 0, TOTAL)
    for bar, t, s in SEC: P.section(bar, t, s)
    return P

META = {'style': 'recsampler', 'bank': BANKP, 'rec_order': [k + '.wav' for k in sorted(LOOP, key=lambda k: (k.startswith('grave'), k))], 'piano_decay': 2.6, 'reverb': [5.0, 2.0, 0.4], 'linear_master': True, 'fixed_peak': round(UNO / 10 ** (LIV / 20.0), 6),
        'title': 'Requiem BADA — CCCXXXVII · Ritagli limpidi · 195 Hz',
        'subtitle': '3 本の動画の音から、きつい音と金属の高い音のない所だけを切り取った。調律は G3 = 195 Hz。♩=60', 'legend': [], 'vname': {},
        'footer': ['3 本の音を小節 (4 秒) ごとに量って、きつい音と金属の高い音の線を超えない小節だけを、5 つ切り取ってつないだ。音は切り取ったまま (つなぎ目の入りと消え際だけ)。',
                   'きつい音 = 鋭さ 1.21 acum より上か、高い当たり −21 dB より上。金属の高い音 = 1.8 kHz より上に長く残る細い山が −20.5 dB より上。楽器は何も加えない。これは音楽で、薬ではない。']}

if VER == '2':
    META.update(title='Requiem BADA — CCCXXXVII · La dea ascolta Zeus · 195 Hz',
                subtitle='ゼウスの声から、動かずに残る高い倍音を取り除いて、女神様の声と重ねた。調律は G3 = 195 Hz。♩=60',
                footer=['ゼウスの声は、音の高さが動かないので、1.9 kHz より上の倍音が、同じ高さのまま 10 秒より長く鳴っていた。その倍音だけを取り除いた (息の成分と、1.5 kHz より下は、元のまま)。',
                        '女神様の声 = tablet209 の声の録音。楽器が消えたあとの声に、ゼウスの声を 3 dB 小さく重ねた。曲の形は tablet337 のまま。楽器は何も加えない。これは音楽で、薬ではない。'])
if VER == '3':
    META.update(title='Requiem BADA — CCCXXXVII · Senza ronzio · 195 Hz',
                subtitle='ブーと鳴っていたゼウスの声を、曲から外した。調律は G3 = 195 Hz。♩=60',
                footer=['ゼウスの声は、音の高さがまったく動かない作りで、低い倍音が 14 秒、同じ高さのまま鳴り続けていた (ブーという音)。その声を、曲から外した。',
                        'ゼウスの声がいた 12 小節は、声を外すと 10 小節が、きつい音の線を超える。それで、切り取りごと外した。楽器は何も加えない。これは音楽で、薬ではない。'])

if __name__ == '__main__':
    compose.main(OUT, seed=337, bpm=BPM, builder=build, meta=META, extras=extras)
    d = json.load(open(OUT))
    h, rem = divmod(int(d['duration'] + 7.0), 60); d['meta']['subtitle'] += '、%d 分 %d 秒' % (h, rem); json.dump(d, open(OUT, 'w'), ensure_ascii=False)   # 終わりに 7 秒付く
    print('bars', d['nbars'], 'duration %.1f s' % d['duration'], 'extras', len(d['extras']), 'fixed_peak', d['meta']['fixed_peak'], '| つまみ: ' + '、'.join('%s %.5f' % (k, v) for k, v in G.items()))
