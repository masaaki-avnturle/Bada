#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
tablet209 の光輪の声を、土台の曲の調 (ニ短調) の音に置き直す (CCCXXXV の「調を合わせた版」の声。調律と高さを替えて、「437 Hz の音階の版」「395 Hz の声の版」「580 Hz の音階の版」「楽器の調を移した版」の声も)
  使い方: python make_voice335b.py <拾い直した声の wav (extract_voice209.py の出力)> <出す wav> [節の記録を置く npz] [土台の音の wav (曲の時間のまま)] [声が曲の中で始まる秒]
  光輪の声は、話す声の抑揚のまま動いていて、どの調の音にも乗っていない (CCVIII で ト長調へ寄せたのは、伸ばした音だけ)。土台のトラック 18 とトラック 8 は ニ短調。
  声の高さを、土台の曲でいちばん濁らない 5 つの音 (D・F・G・A・C = ニ短調の 5 音) の上に置き直す。声の高さのあたり (D3〜D4) は、そのまま:
    1. 抑揚を読む = 主の声の高さ。3 声 (主の声・5 度上・1 オクターヴ上、重さ 1 : 0.45 : 0.35) の倍音の櫛で、候補の高さ (10 セントおき) ごとの強さを量り、
       時間の向きにつなぐ (ビタビ)。答えの分かっている試しの音 (同じ 3 声と 3.5 秒の残響) では、こまの 90% を ±0.5 半音で読めた
    2. 節にする = 読みを 0.3 秒の中央値と LISCIO_S 秒の幅でならし、NOTE の音 (D3・F3・G3・A3・C4・D4) の中から、時間の向きにつないで選ぶ (ビタビ)。見るのは 3 つ:
       (a) 読んだ抑揚に近いこと (半音の差の 2 乗に ALFA)、
       (b) その時に土台で鳴っている音と濁らないこと (土台の音を渡した時だけ。下の「土台との合い方」に BETA)、
       (c) 落ち着いた節であること (音を替えるたびに PENA、替える幅の 1 半音ごとに PASSO の罰)。
       (a) と (b) は、声の大きいこまほど重く見る。MINDUR より短い音は、隣の音に入れる。音の変わり目は LEGA 秒でつなぐ。音の中の揺れは付けない
       土台との合い方 = 声の 3 声の音の名前と、土台の音の名前 (0.74 秒の窓のスペクトルから。98〜2100 Hz。ANTICIPO 秒だけ先を見る) の重なりで量る:
         半音 1.0・三全音 0.6・全音 0.25 のぶつかり − 同音 1.0・4/5 度 0.75・3/6 度 0.75 の協和 (README の「濁りの指数」と同じ重み)
       土台のいない所 (土台の大きい所から 30 dB より下) では、ニ短調の主和音 (TONICA: D 1・F 0.7・A 0.7) を土台の代わりに置いて、同じ量り方で選ぶ (重さ GRAV)。
         声だけの所でも、調の中心から離れないように
    3. 言葉の形 = 音色の動き。make_voice335.py と同じ (46 ms の窓、5 ms おきの強さの形を、周波数の向きに 600 Hz の幅でならす)
    4. 鳴らし直し = WORLD の合成。光輪の重ね方のまま 3 声: 主の声、5 度上 (7 半音。0.45、30 ms 遅れ)、1 オクターヴ上 (0.35、55 ms 遅れ)。
       主の声が 5 つの音のどれにいても、5 度上の声は ニ短調の 7 つの音の中にいる (D→A、F→C、G→D、A→E、C→G)
    5. 大きさは、元の声と同じ rms に合わせる
  言葉と速さは、元のまま (時間は動かさない)。声の形 (フォルマント) も、元のまま。元の声そのものではなく、作り直した声
  環境変数: NOTE (50,53,55,57,60,62 = D3 F3 G3 A3 C4 D4)、SPOSTA (読んだ高さを動かす半音。0)、ALFA (1)、LISCIO_S (0.6 秒)、PENA (80)、PASSO (8)、MINDUR (0.5 秒)、LEGA (0.08 秒)、
            G5 (0.45)、G8 (0.35)、BETA (32)、ANTICIPO (0.4 秒。声の響きが後に残るので)、GRAV (1.5。0 で、主和音を置かない)、TONICA (2:1,5:0.7,9:0.7 = 音の名前の番号: 強さ)、
            SECCO=1 (節だけを決めて、音は作らない)、A4 (基準の A4 の Hz。440。NOTE の番号は、この基準の格子の上の音)、
            CASA (中心の音。NOTE の番号: 重さ。節を選ぶ時に、その音にいるこまを、声の大きさ × 重さ だけ軽くする。渡さなければ、引かない)、
            ALZA (NOTE の番号: セント。コンマで並べる。鳴らす時だけ、その音を上げる。節の選び方は変えない。npz の q は決めた音の番号、mp は鳴らした高さ)
  量った値 (CCCXXXV の 2 つの声。1 回目は曲の 8 秒から、2 回目は 408 秒から鳴る。土台の音は、SOLO=basi の楽譜を synth.py で鳴らしたもの):
    節         1 回目: 音 65 個、長さの中央 2.33 秒 (いちばん長い 12.1 秒)。隣の音へ 52%、4〜5 半音 44%、7 半音より広い 5%。D3 20%・F3 36%・G3 20%・A3 23%・C4 1%・D4 1%
               2 回目: 音 74 個、長さの中央 1.72 秒 (いちばん長い 12.1 秒)。隣の音へ 55%、4〜5 半音 42%、7 半音より広い 3%。D3 28%・F3 35%・G3 9%・A3 26%・D4 2%
               読んだ抑揚から動かした量は、平均 121 / 106 セント。ならした読みと節の相関は 0.82 / 0.91
    高さ       伸びた音 (53 個 / 47 個) のスペクトルの山は、3 声とも、決めた高さから 0.4 セント以内。音にとどまるこま 97%、変わり目 3%、音階の外にとどまるこま 0
    調         ニ短調の 7 つの音の上にある強さ: 元の声 58% (でたらめでも 58%) → 81% / 80%。5 つの音の上: 42% → 68% / 66%。調律の格子 (accorda.py): ずれ 0.0 セント、まとまり 0.89 / 0.89 (元の声 0.03)
    濁りの指数  (README の量り方。声の wav のまま): 1 回目 × トラック 18 は 0.370 → 0.156、2 回目 × トラック 8 は 0.374 → 0.140
               選び方を変えて比べた値 (落ち着きの罰を付ける前の作り。BETA 0・8・32・128): 1 回目 0.246・0.208・0.162・0.143、2 回目 0.164・0.155・0.140・0.119
    声の質     帯ごとの強さは、150 Hz から上で、元の声から 1.5 dB 以内。130 Hz より下は、元の声より 8〜10 dB 小さい。標本の飛び 0 個。rms −24.1 dB (元の声と同じ)
    作り直し   2 回作って、同じ音 (md5 が同じ)。土台の音の大きさを変えても、節は変わらない (土台は、音の名前の割合と、いる・いないだけを見る)
  437 Hz の音階の版 (CCCXXXV の 7 本目) の声: 同じ決め方に A4=437 NOTE=62,65,67,69,72,74 SPOSTA=15 を渡す (格子を 4A = 437.00 Hz に。読んだ抑揚を 15 半音上げて、D4・F4・G4・A4・C5・D5 から選ぶ)。
    土台の音は、SOLO=basi NOTA=A437 の楽譜を synth.py で鳴らしたもの (土台も 437.00 Hz の格子)
    節         1 回目: 音 59 個、長さの中央 2.39 秒 (いちばん長い 17.0 秒)。隣の音へ 41%、4〜5 半音 50%、7 半音より広い 9%。D4 1%・F4 16%・G4 12%・A4 45%・C5 11%・D5 14%
               2 回目: 音 65 個、長さの中央 2.02 秒 (いちばん長い 17.0 秒)。隣の音へ 39%、4〜5 半音 59%、7 半音より広い 2%。D4 3%・F4 13%・G4 7%・A4 52%・C5 8%・D5 17%
    高さ       伸びた音 (45 個 / 50 個) のスペクトルの山は、3 声とも、決めた高さから 0.4 セント以内。437.00 Hz の格子からのずれ 0.0 セント、まとまり 0.88 / 0.88
    濁りの指数  (曲の中の音で): 1 回目 × トラック 18 は 0.374 → 0.168、2 回目 × トラック 8 は 0.378 → 0.189。声が A4 に長くいるので、調を合わせた版 (0.171 と 0.146) より、2 回目が高い
    声の質     300 Hz から上の 5 帯のうち 4 つは、元の声から 1 dB 以内。600〜1200 Hz は 3.7 dB 強い。300 Hz より下は、ほとんど無い。標本の飛び 0 個。rms −24.1 dB
    作り直し   空のフォルダで作り直して、同じ音 (md5 が同じ)。A4 を渡さない時 (440 Hz) の音は、前のまま (調を合わせた版の 2 つの声を作り直して、md5 が同じ)
  395 Hz の声の版 (CCCXXXV の 8 本目) の声: A4=437.7602 NOTE=62,65,67,69,72,74 SPOSTA=13 CASA=67:12 ALZA=67:22.0542 を渡す (格子は、G3 = 195.00 Hz の調律。G4 にいる方へ引いて選び、
    鳴らす時だけ、G4 の 390.00 Hz を 22.05 セント上げて 395.00 Hz に)。土台の音は、SOLO=basi NOTA=A395 の楽譜を synth.py で鳴らしたもの
    引き方     引かないと、G4 にいる時間は 21% と 13%。重さ 8・12・16・48 で 38/34%・51/47%・73/71%・100%。437 Hz の音階の版の A4 (45% と 52%) に近い 12 を取った
    節         1 回目: 音 53 個、長さの中央 2.55 秒 (いちばん長い 23.6 秒)。隣の音へ 58%、4〜5 半音 40%、7 半音より広い 2%。D4 7%・F4 17%・395 Hz 51%・A4 20%・C5 1%・D5 3%
               2 回目: 音 53 個、長さの中央 2.25 秒 (いちばん長い 26.4 秒)。隣の音へ 42%、4〜5 半音 56%、7 半音より広い 2%。D4 13%・F4 14%・395 Hz 47%・A4 20%・C5 2%・D5 4%
    高さ       伸びた音 (42 個 / 38 個) のスペクトルの山は、3 声とも、鳴らした高さから 0.6 セント以内。中心の音の山の頂は 395.00 Hz (394.93〜395.10)。ほかの音は、土台と同じ格子の上
    濁りの指数  (曲の中の音で): 1 回目 × トラック 18 は 0.374 → 0.170、2 回目 × トラック 8 は 0.378 → 0.188。指数は、22 セントずれた音を弱く数える。同じ節で中心を 390 Hz に置くと 0.159 と 0.213
    うなり     395 Hz が伸びている所 (あわせて 181 秒) で、帯の強さの揺れの深さ: 主の声 × 土台の G4 (5.0 Hz) は中央 1.0 dB、5 度上の声 × 土台の D5 (7.5 Hz) は中央 2.4 dB (90% が 5.3 dB より浅い)、
               1 オクターヴ上の声 × 土台の G5 (10.0 Hz) は中央 1.6 dB
  580 Hz の音階の版 (CCCXXXV の 9 本目) の声: A4=434.5091 NOTE=69,72,74,77,79,81 SPOSTA=20 を渡す (格子は、D5 = 580.00 Hz の調律。A4・C5・D5・F5・G5・A5 から選ぶ。CASA と ALZA は渡さない)。
    土台の音は、SOLO=basi NOTA=D580 の楽譜を synth.py で鳴らしたもの
    節         1 回目: 音 47 個、長さの中央 2.69 秒 (いちばん長い 16.0 秒)。隣の音へ 65%、4〜5 半音 35%、7 半音より広い 0%。A4 7%・C5 19%・D5 53%・F5 18%・G5 2%・A5 1%
               2 回目: 音 45 個、長さの中央 3.49 秒 (いちばん長い 18.5 秒)。隣の音へ 80%、4〜5 半音 20%、7 半音より広い 0%。A4 8%・C5 14%・D5 60%・F5 15%・G5 2%
               抑揚を上げる半音を 19・20・21 と替えると、D5 にいる時間は 49/59%・53/60%・49/64%
    高さ       伸びた音 (34 個 / 39 個) のスペクトルの山は、3 声とも、決めた高さから 0.3 セント以内。D5 の山の頂は 580.00 Hz と 580.01 Hz。格子からのずれ 0.0 セント、まとまり 0.86 / 0.87
    濁りの指数  (曲の中の音で): 1 回目 × トラック 18 は 0.374 → 0.158、2 回目 × トラック 8 は 0.378 → 0.121
    声の質     300 Hz より下は、ほとんど無い。言葉の強さの動きの相関 (300 Hz〜4.8 kHz をまとめて) は 0.93 (437 Hz の音階の版の声は 0.98)。標本の飛び 0 個。rms −24.1 dB。
               声が高い (435〜869 Hz) ので、倍音の間が広くて、言葉の母音は聞き分けにくくなるはず
  楽器の調を移した版 (CCCXXXV の 10 本目) の声: A4=437 NOTE=64,67,69,72,74,76 SPOSTA=15 TONICA=9:1,0:0.7,4:0.7 を渡す (格子は 4A = 437.00 Hz。E4・G4・A4・C5・D5・E5 = イ短調の 5 つの音から選ぶ。
    土台のいない所の主和音は、イ短調の A・C・E)。1 回目だけ CASA=69:3 (A4 にいる時間が 38% から 47% に。2 回目は、引かずに 54%)。
    土台の音は、SOLO=basi NOTA=LA437 の楽譜を synth.py で鳴らしたもの (楽器を イ短調に移した土台。トラック 18 は 4 度低く、ゆっくり)。2 回目の声は、曲の 472 秒から鳴る
    節         1 回目: 音 50 個、長さの中央 2.67 秒 (いちばん長い 12.9 秒)。隣の音へ 63%、4〜5 半音 31%、7 半音より広い 6%。E4 9%・G4 21%・A4 47%・C5 15%・D5 6%・E5 1%
               2 回目: 音 45 個、長さの中央 2.97 秒 (いちばん長い 18.6 秒)。隣の音へ 80%、4〜5 半音 16%、7 半音より広い 5%。E4 7%・G4 22%・A4 54%・C5 15%・D5 2%
               抑揚を上げる半音を 14・15・16 と替えると、A4 にいる時間は 37/46%・38/54%・38/56%。引く重さ 3・5・8 では、1 回目が 47・54・62%、2 回目が 64・72・79%
    高さ       伸びた音 (40 個 / 37 個) のスペクトルの山は、3 声とも、決めた高さから 0.4 セント以内。A4 の山の頂は 437.00 Hz (436.95〜437.06)。格子からのずれ 0.0 セント、まとまり 0.89 / 0.90
    濁りの指数  (曲の中の音で): 1 回目 × トラック 18 は 0.141、2 回目 × トラック 8 の続きは 0.118 (437 Hz の音階の版の声を、同じ土台の上に置くと 0.240 と 0.156)
    声の質     300 Hz より下は、ほとんど無い。言葉の強さの動きの相関 (300 Hz〜4.8 kHz をまとめて) は 0.99。標本の飛び 0 個。rms −24.1 dB
    作り直し   今の台本から土台の音を作り直して、空のフォルダで作って、同じ音 (md5 が同じ)。この台本は、10 本目では、説明書きだけを足した (動く所は、前のまま)
  作り直し (8 本目と 9 本目のあと): CASA と ALZA を渡さない時の音は、前のまま (調を合わせた版と 437 Hz の音階の版の 4 つの声を作り直して、md5 が同じ)。
    395 Hz の声と 580 Hz の声も、今の台本から土台の音を作り直して、空のフォルダで作って、同じ音 (md5 が同じ)
  限り: 抑揚の読みは、元の声では確かめようが無い (別の読み方 harvest の有声のこまとは、±1 半音で 62% が合う)。節は、抑揚に「ゆるく」沿うだけ。
        5 つの音・重さ・罰の値は、量った値を見て私が決めたもの。耳では確かめていない
"""
import sys, os
import numpy as np, soundfile as sf, pyworld as pw, scipy.signal as sg
import make_voice335 as mv
E = lambda k, d: float(os.environ.get(k, d))
FS, FP = mv.FS, mv.FP
NOTE = [float(v) for v in os.environ.get('NOTE', '50,53,55,57,60,62').split(',')]
SPOSTA, PENA, MINDUR, LEGA, G5, G8 = E('SPOSTA', '0'), E('PENA', '80'), E('MINDUR', '0.5'), E('LEGA', '0.08'), E('G5', '0.45'), E('G8', '0.35')
BETA, ANTICIPO = E('BETA', '32'), E('ANTICIPO', '0.4')
ALFA, PASSO, LISCIO_S = E('ALFA', '1'), E('PASSO', '8'), E('LISCIO_S', '0.6')
RIF = E('A4', '440')                                         # 基準の A4 (Hz)。読む時も、鳴らす時も、土台の音の名前を読む時も、この格子で
GRAV = E('GRAV', '1.5')                                        # 土台のいない所で、主和音 (TONICA) を土台の代わりに置く重さ (0 で、置かない)
TONICA = {int(k): float(v) for k, v in (u.split(':') for u in os.environ.get('TONICA', '2:1,5:0.7,9:0.7').split(','))}   # ニ短調の主和音: D、F、A (音の名前の番号: 強さ)
CASA = [float(v) for v in os.environ.get('CASA', '').split(':') if v]                              # 中心の音 (NOTE の番号: 重さ)。節を選ぶ時に、その音にいる方へ引く (渡さなければ、引かない)
ALZA = {float(k): float(v) for k, v in (u.split(':') for u in os.environ.get('ALZA', '').split(',') if u)}   # 鳴らす時だけ、決めた音を上げるセント (NOTE の番号: セント)。節の選び方は変えない
CW, CH, CF = 8192, 2756, 16384                               # 土台の音の名前を読む窓: 0.74 秒、0.25 秒おき (11025 Hz で)
URTO = np.zeros(12); URTO[[1, 11]] = 1.0; URTO[6] = 0.6; URTO[[2, 10]] = 0.25                  # ぶつかり: 半音、三全音、全音
CONS = np.zeros(12); CONS[0] = 1.0; CONS[[5, 7]] = 0.75; CONS[[3, 4, 8, 9]] = 0.75             # 協和: 同音、4/5 度、3/6 度
SR, NW, NF, HOP = 11025, 2048, 8192, 220                     # 読み: 186 ms の窓、20 ms おき
LO, HI, STEP = 48.5, 63.5, 0.1                               # 候補の高さ (MIDI): D3 の 1.5 半音下から D4 の 1.5 半音上まで、10 セントおき
QUINTA = 2.0 ** (7.0 / 12.0)                                 # 光輪の 5 度上の声 (平均律の 7 半音)
STRATI = [(1.0, 1.0, 0.0, 1.0), (QUINTA, G5, 0.030, 1.026), (2.0, G8, 0.055, 1.061)]   # (高さの倍、重さ、遅れの秒、声の形の倍)。光輪の作り方 (CCVIII) と同じ
NOMI = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']
nome = lambda m: '%s%d' % (NOMI[int(round(m)) % 12], int(round(m)) // 12 - 1)

def spettro(x):
    """読みのためのスペクトル (大きさの 0.6 乗) と、こまごとの大きさ"""
    y = sg.resample_poly(x, 1, FS // SR); nfr = 1 + len(y) // HOP; yp = np.concatenate([np.zeros(NW // 2), y, np.zeros(NW + HOP)]); w = sg.get_window('hann', NW)
    X = np.empty((NF // 2 + 1, nfr)); lv = np.empty(nfr)
    for a in range(0, nfr, 400):
        fr = yp[(np.arange(a, min(a + 400, nfr)) * HOP)[:, None] + np.arange(NW)[None, :]]
        lv[a:a + 400] = np.sqrt((fr ** 2).mean(1)); X[:, a:a + 400] = (np.abs(np.fft.rfft(fr * w, NF, axis=1)) ** 0.6).T
    return X, lv

def leggi(x, lam=0.35):
    """主の声の高さ (MIDI、20 ms おき) と、声のあるこま。3 声の倍音の櫛の強さを、時間の向きにつなぐ"""
    X, lv = spettro(x); cand = np.arange(LO, HI + 1e-9, STEP); f = RIF * 2.0 ** ((cand - 69.0) / 12.0); S = np.zeros((len(cand), X.shape[1])); bw = SR / float(NF)
    for mult, g, nh in ((1.0, 1.0, 10), (QUINTA, 0.45, 7), (2.0, 0.35, 5)):
        for h in range(1, nh + 1):
            fr = f * mult * h; ok = fr < 3600.0; k = fr / bw; k0 = np.floor(k).astype(int); a = k - k0
            S[ok] += g * h ** -0.5 * (X[k0[ok]] * (1.0 - a[ok])[:, None] + X[k0[ok] + 1] * a[ok][:, None])
    n, T = S.shape; Sn = S / (S.max(0, keepdims=True) + 1e-12); act = lv > 0.1 * np.percentile(lv, 95)
    pen = lam * np.minimum(np.abs(cand[:, None] - cand[None, :]), 4.0)
    D = np.zeros((n, T)); B = np.zeros((n, T), dtype=np.int32); D[:, 0] = Sn[:, 0]
    for t in range(1, T):
        M = D[:, t - 1][None, :] - (pen if act[t] else 0.1 * pen); B[:, t] = M.argmax(1); D[:, t] = M.max(1) + (Sn[:, t] if act[t] else 0.0)
    p = np.zeros(T, dtype=int); p[-1] = D[:, -1].argmax()
    for t in range(T - 1, 0, -1): p[t - 1] = B[p[t], t]
    return cand[p], act, lv

def croma(y):
    """土台の音の名前ごとの強さ (0.25 秒おき、12 個。とがらせて、足して 1) と、大きさ"""
    nfr = 1 + len(y) // CH; yp = np.concatenate([np.zeros(CW // 2), y, np.zeros(CW + CH)]); w = sg.get_window('hann', CW)
    f = np.arange(CF // 2 + 1) * SR / float(CF); ok = (f >= 98.0) & (f <= 2100.0); mm = 69.0 + 12.0 * np.log2(f[ok] / RIF); pc = np.round(mm).astype(int) % 12
    g = np.exp(-0.5 * ((mm - np.round(mm)) / 0.25) ** 2)                                        # 半音の真ん中に近い所を重く (幅 25 セント)
    M = np.zeros((12, ok.sum())); M[pc, np.arange(ok.sum())] = g; C = np.empty((nfr, 12)); lv = np.empty(nfr)
    for a in range(0, nfr, 100):
        fr = yp[(np.arange(a, min(a + 100, nfr)) * CH)[:, None] + np.arange(CW)[None, :]]; lv[a:a + 100] = np.sqrt((fr ** 2).mean(1)); C[a:a + 100] = np.abs(np.fft.rfft(fr * w, CF, axis=1))[:, ok] @ M.T
    k = np.exp(-0.5 * (np.arange(-6, 7) / 2.0) ** 2); k /= k.sum()                               # 0.5 秒の幅でならす
    C = np.stack([np.convolve(C[:, j], k, 'same') for j in range(12)], axis=1); C = (C / (C.max(1, keepdims=True) + 1e-12)) ** 2.5
    return C / (C.sum(1, keepdims=True) + 1e-12), lv

def stampo(n):
    """声の 3 声 (n、5 度上、1 オクターヴ上) の、音の名前ごとの強さ (倍音の分も少し: 3 番 = 5 度上、5 番 = 長 3 度上)。とがらせて、足して 1"""
    pc = int(round(n)) % 12; p = np.zeros(12) + 1e-9; p[pc] += 1.0 + G8; p[(pc + 7) % 12] += G5 + 0.25; p[(pc + 4) % 12] += 0.08; p[(pc + 2) % 12] += G5 * 0.25
    p = (p / p.max()) ** 2.5; return p / p.sum()

def accordo(bed, start, t20):
    """NOTE の音ごと、こまごとの、土台との合い方 (ぶつかり − 協和。小さいほど合う) と、土台のいる重み (0〜1)"""
    C, lv = croma(sg.resample_poly(bed, 1, FS // SR)); i = np.clip(np.round((start + t20 + ANTICIPO) / (CH / float(SR))).astype(int), 0, len(C) - 1)
    db = 20.0 * np.log10(lv + 1e-9); g = np.clip((db - (np.percentile(db, 95) - 30.0)) / 10.0, 0.0, 1.0)[i]
    ton = np.zeros(12) + 1e-9
    for pc, v in TONICA.items(): ton[pc] += v
    ton = (ton / ton.max()) ** 2.5; ton /= ton.sum()
    Bt = g[:, None] * C[i] + (1.0 - g)[:, None] * ton[None, :]                                  # 土台のいない所は、主和音を土台の代わりに
    A = np.empty((len(NOTE), len(t20)))
    for j, n in enumerate(NOTE):
        P = stampo(n); cross = np.stack([(P[None, :] * np.roll(Bt, -d, axis=1)).sum(1) for d in range(12)], axis=1); A[j] = cross @ URTO - cross @ CONS
    return A, g, g + (1.0 - g) * GRAV

def nota(m, act, lv, A=None, g=None):
    """読みを、NOTE の音の節にする (20 ms おきの、NOTE の中の番号)"""
    ns = LISCIO_S / (HOP / float(SR)); c = sg.medfilt(m, 15); k = np.exp(-0.5 * (np.arange(-int(4 * ns), int(4 * ns) + 1) / ns) ** 2)
    c = np.convolve(np.concatenate([np.full(len(k) // 2, c[0]), c, np.full(len(k) // 2, c[-1])]), k / k.sum(), 'valid') + SPOSTA        # 0.3 秒の中央値、LISCIO_S 秒の幅
    db = 20.0 * np.log10(lv + 1e-9); w = np.clip((db - (np.percentile(db, 95) - 20.0)) / 10.0, 0.0, 1.0) * act                        # 静かなこまは軽く見る (山の 20 dB 下で 0)
    N = np.array(NOTE); K, T = len(N), len(c); cost = ALFA * w[None, :] * (c[None, :] - N[:, None]) ** 2
    salto = (PENA + PASSO * np.abs(N[:, None] - N[None, :])) * (1.0 - np.eye(K))                    # 音を替える罰: 替えること自体と、幅 (半音) の分
    if A is not None: cost = cost + BETA * (w * g)[None, :] * A
    if CASA: cost[int(np.flatnonzero(N == CASA[0])[0])] -= CASA[1] * w                              # 中心の音にいるこまを、声の大きさの分だけ軽く
    D = np.zeros((K, T)); B = np.zeros((K, T), dtype=np.int32); D[:, 0] = cost[:, 0]
    for t in range(1, T):
        M = D[:, t - 1][None, :] + salto; B[:, t] = M.argmin(1); D[:, t] = M.min(1) + cost[:, t]
    q = np.zeros(T, dtype=int); q[-1] = D[:, -1].argmin()
    for t in range(T - 1, 0, -1): q[t - 1] = B[q[t], t]
    nmin = int(round(MINDUR / (HOP / float(SR))))
    while True:                                              # MINDUR より短い音を、読みに近い方の隣の音に入れる
        e = np.flatnonzero(np.diff(q)) + 1; a = np.concatenate([[0], e]); b = np.concatenate([e, [T]]); short = [i for i in range(len(a)) if b[i] - a[i] < nmin and len(a) > 1]
        if not short: break
        i = min(short, key=lambda j: b[j] - a[j]); mean = np.average(c[a[i]:b[i]], weights=w[a[i]:b[i]] + 1e-6)
        nb = [j for j in (i - 1, i + 1) if 0 <= j < len(a)]; j = min(nb, key=lambda j: abs(N[q[a[j]]] - mean)); q[a[i]:b[i]] = q[a[j]]
    return q, c, w

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]; rec = sys.argv[3] if len(sys.argv) > 3 else None
    x, sr = sf.read(src, always_2d=True, dtype='float64'); assert sr == FS; x = x.mean(1); nfr = int(len(x) / float(FS) * 1000.0 / FP) + 1
    m, act, lv = leggi(x); N = np.array(NOTE); t20 = np.arange(len(m)) * HOP / float(SR); t5 = np.arange(nfr) * FP / 1000.0; A = g = None
    if len(sys.argv) > 5:
        bed, sr2 = sf.read(sys.argv[4], always_2d=True, dtype='float64'); assert sr2 == FS; A, g, ge = accordo(bed.mean(1), float(sys.argv[5]), t20)
    q, c, w = nota(m, act, lv, A, ge if A is not None else None)
    Ns = N + np.array([ALZA.get(n, 0.0) for n in NOTE]) / 100.0                                     # 鳴らす高さ (ALZA のセントを足して)
    mq = Ns[q][np.clip(np.searchsorted(t20, t5, side='right') - 1, 0, len(q) - 1)]                  # 5 ms おきの段々
    nl = int(round(LEGA / (FP / 1000.0))) | 1; kl = sg.windows.hann(nl + 2)[1:-1]; kl /= kl.sum(); h = nl // 2
    mp = np.convolve(np.concatenate([np.full(h, mq[0]), mq, np.full(h, mq[-1])]), kl, 'valid')      # 音の変わり目を LEGA 秒でつなぐ
    f0n = RIF * 2.0 ** ((mp - 69.0) / 12.0)
    if os.environ.get('SECCO'): out = None                   # 節だけを決めて、音は作らない (量るために)
    SP = mv.forma(x, nfr) if out else None; fr = np.arange(mv.NFFT // 2 + 1) * FS / float(mv.NFFT)
    AP = np.ascontiguousarray(np.tile(np.sqrt(np.clip(np.interp(fr, mv.APER[0], mv.APER[1]), 1e-6, 0.98))[None, :], (nfr, 1))) if out else None
    y = np.zeros(len(x) + FS)
    for mult, peso, dly, fm in (STRATI if out else []):
        z = pw.synthesize(np.ascontiguousarray(f0n * mult), np.ascontiguousarray(mv.sposta(SP, fm)), AP, FS, FP); n0 = int(round(dly * FS)); k = min(len(z), len(y) - n0); y[n0:n0 + k] += peso * z[:k]
    y = y[:len(x)]; b, a = sg.butter(2, 35.0 / (FS / 2.0), 'high'); y = sg.lfilter(b, a, y)
    rms = lambda s: float(np.sqrt((s ** 2).mean())); y *= rms(x) / (rms(y) + 1e-12); pk = float(np.abs(y).max())
    if pk > 0.98: y *= 0.98 / pk
    if out: sf.write(out, y.astype(np.float32), FS, subtype='PCM_16')
    if rec: np.savez(rec, t=t20, m=m, c=c, w=w, q=N[q], act=act, t5=t5, mp=mp, g=(g if g is not None else np.zeros(len(m))))
    e = np.flatnonzero(np.diff(q)) + 1; seg = np.diff(np.concatenate([[0], e, [len(q)]])) * HOP / float(SR); ww = w / w.sum(); js = np.abs(np.diff(N[q][np.concatenate([[0], e])]))
    print('音から音への幅: 2〜3 半音 (隣の音) %.0f%%、4〜5 半音 %.0f%%、7 半音より広い %.0f%%' % (100.0 * (js <= 3).mean(), 100.0 * ((js > 3) & (js <= 5)).mean(), 100.0 * (js >= 7).mean()))
    print('読んだ高さ: 中央 %.1f (%s のあたり)、5〜95%% は %.1f〜%.1f (MIDI) | 節: 音 %d 個、長さの中央 %.2f 秒 (いちばん短い %.2f 秒)、読みから動かした量の平均 %.0f セント'
          % (np.median(m[act]), nome(np.median(m[act])), np.percentile(m[act], 5), np.percentile(m[act], 95), len(seg), np.median(seg), seg.min(), 100.0 * float((ww * np.abs(c - N[q])).sum())))
    if A is not None:
        wg = w * g; near = np.abs(c[None, :] - N[:, None]).argmin(0); print('土台との合い方 (ぶつかり − 協和。土台のいるこまの平均): 選んだ節 %+.3f | 抑揚に近い音だけで選ぶと %+.3f | いつも %s なら %+.3f | 土台のいるこま %.0f%%'
              % ((wg * A[q, np.arange(len(q))]).sum() / wg.sum(), (wg * A[near, np.arange(len(q))]).sum() / wg.sum(), nome(N[0]), (wg * A[0]).sum() / wg.sum(), 100.0 * (ww * g).sum()))
    print('音ごとの時間 (声の大きさで重み): ' + '、'.join('%s %.0f%%' % (nome(n), 100.0 * ww[N[q] == n].sum()) for n in N) + ' | %.1f 秒、rms %.1f dB、山 %.3f' % (len(y) / float(FS), 20 * np.log10(rms(y) + 1e-12), float(np.abs(y).max())))
