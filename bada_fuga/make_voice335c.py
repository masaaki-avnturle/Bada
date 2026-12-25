#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
光輪の声を、G3 = 195 Hz のあたりの音に置いて、その下に、同じ言葉の低い声を 2 つ重ねる (CCCXXXV の 14 本目の声。声の基音を、55 Hz より下に置く)
  使い方: A4=437.7602 NOTE=50,53,55,57 SPOSTA=1 CASA=55:12 python make_voice335c.py <拾い直した声の wav (extract_voice209.py の出力)> <出す wav> [節の記録を置く npz] [土台の音の wav (曲の時間のまま)] [声が曲の中で始まる秒]
  節の決め方 (抑揚の読み、音の選び方、土台との合い方) は、make_voice335b.py のまま (その台本の関数を、そのまま呼ぶ。環境変数 A4・NOTE・SPOSTA・CASA・TONICA・SECCO も同じ。ALZA は読まない)。違うのは、鳴らし直しの重ね方だけ:
    make_voice335b.py  主の声、5 度上、1 オクターヴ上 (光輪の重ね方)
    この台本           主の声、1 オクターヴ下、2 オクターヴ下 (高さの比 4 : 2 : 1)。2 オクターヴ下の声が、この声の基音
  3 つの声は、同じ言葉の形 (make_voice335.py の forma) を、同じ時刻に鳴らす (遅れ 0。波の山がそろう)
    1 オクターヴ下の声は、T1 = 300 Hz から上を、1 オクターヴごとに D1 = 18 dB ずつ丸める (重さ P1 = 1)
    2 オクターヴ下の声は、その基音の K2 = 1.25 倍から上を、1 オクターヴごとに D2 = 48 dB ずつ丸める (重さ P2 = 9)。丸い音にして、上の響きを残さない (残すと、声がざらつく)
    重ねたあと、35 Hz より下を落として、元の声と同じ rms にそろえる
  音を D3・F3・G3・A3 (NOTE=50,53,55,57) に限ると、基音は 36.52・43.43・48.75・54.72 Hz (G3 = 195.00 Hz の格子)。A3 より上を使うと、基音が 55 Hz を超える (B♭3 の 2 オクターヴ下は 58.0 Hz)
  量った値 (CCCXXXV の 14 本目の 2 つの声。1 回目 / 2 回目):
    音ごとの時間は D3 5%・F3 21%・G3 43%・A3 31% / D3 8%・F3 19%・G3 40%・A3 33%。節は、音 43 個 (長さの中央 3.23 秒) / 音 40 個 (2.88 秒)
    伸びた音の間の高さ (位相の進みで読んだ): 基音 36.52・43.43・48.75・54.72 Hz (格子から 0.1 セント以内)、主の声 146.09・173.71・194.99・218.89 Hz
    伸びた音の間で、基音は、主の声の基音より 5.4〜9.1 dB 強い (1 オクターヴ下の音は 0.9〜5.5 dB 弱い)。声の強さの 68% / 66% は、40〜60 Hz の帯にある
    濁りの目安 (400〜4300 Hz の帯の強さが、25〜100 Hz で揺れる深さ) は 0.151 / 0.146 (元の声 0.353、主の声だけなら 0.063。P2 = 4 では 0.144 / 0.139)
    山と平均の比 16.4 / 16.2 dB、山 0.411 / 0.400。標本から標本への段は、いちばん大きい所で 0.133 / 0.123 (0.2 を超える段は無い)
    土台だけの音から作り直して、2 つとも同じ wav になった (md5 が同じ)。重さ (P1・P2) を変えても、節は変わらない
  曲の中では (synth.py)、この声の段だけ、落とし始める低い端を 25 Hz に下げて (楽譜の録音の段の lo)、111.1 Hz より下を、左右に同じ時刻で置く (centro)。そうしないと、基音は弱まって、左右を足すと消える
  耳では確かめていない (測定だけ)
"""
import sys, os
import numpy as np, soundfile as sf, pyworld as pw, scipy.signal as sg
import make_voice335 as mv
import make_voice335b as mb
E = lambda k, d: float(os.environ.get(k, d))
FS, FP = mv.FS, mv.FP
P1, P2 = E('P1', '1.0'), E('P2', '9.0')                      # 1 オクターヴ下の声と、2 オクターヴ下の声の重さ (主の声は 1)
T1, K2 = E('T1', '300'), E('K2', '1.25')                     # 下の 2 つの声を丸め始める高さ: 1 オクターヴ下の声は T1 (Hz) から、2 オクターヴ下の声は、その声の基音の K2 倍から
D1, D2 = E('D1', '18'), E('D2', '48')                        # 丸める傾き (1 オクターヴごとの dB)。丸めるのは 60 dB まで
R1, R2 = E('R1', '0'), E('R2', '0')                          # 下の 2 つの声の遅れ (秒)
STRATI = [(1.0, 1.0, 0.0, None), (0.5, P1, R1, (T1, D1, False)), (0.25, P2, R2, (K2, D2, True))]   # (高さの倍、重さ、遅れの秒、丸め方 = (始まり、傾き、始まりが基音の倍か))
mb.G5, mb.G8 = 0.0, 1.0                                       # 土台との合い方を量る時の、声の音の名前: 3 つの声は同じ名前 (5 度上の声は無い)。重さを変えても、節は変わらない

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]; rec = sys.argv[3] if len(sys.argv) > 3 else None
    x, sr = sf.read(src, always_2d=True, dtype='float64'); assert sr == FS; x = x.mean(1); nfr = int(len(x) / float(FS) * 1000.0 / FP) + 1
    m, act, lv = mb.leggi(x); N = np.array(mb.NOTE); t20 = np.arange(len(m)) * mb.HOP / float(mb.SR); t5 = np.arange(nfr) * FP / 1000.0; A = g = ge = None
    if len(sys.argv) > 5:
        bed, sr2 = sf.read(sys.argv[4], always_2d=True, dtype='float64'); assert sr2 == FS; A, g, ge = mb.accordo(bed.mean(1), float(sys.argv[5]), t20)
    q, c, w = mb.nota(m, act, lv, A, ge)
    mq = N[q][np.clip(np.searchsorted(t20, t5, side='right') - 1, 0, len(q) - 1)]                  # 5 ms おきの段々
    nl = int(round(mb.LEGA / (FP / 1000.0))) | 1; kl = sg.windows.hann(nl + 2)[1:-1]; kl /= kl.sum(); h = nl // 2
    mp = np.convolve(np.concatenate([np.full(h, mq[0]), mq, np.full(h, mq[-1])]), kl, 'valid')      # 音の変わり目を LEGA 秒でつなぐ
    f0n = mb.RIF * 2.0 ** ((mp - 69.0) / 12.0)
    if os.environ.get('SECCO'): out = None                   # 節だけを決めて、音は作らない (量るために)
    SP = mv.forma(x, nfr) if out else None; fr = np.arange(mv.NFFT // 2 + 1) * FS / float(mv.NFFT)
    AP = np.ascontiguousarray(np.tile(np.sqrt(np.clip(np.interp(fr, mv.APER[0], mv.APER[1]), 1e-6, 0.98))[None, :], (nfr, 1))) if out else None
    y = np.zeros(len(x) + FS)
    for mult, peso, dly, tl in (STRATI if out else []):
        if peso <= 0.0: continue
        fc = None if tl is None else ((tl[0] * mult * f0n)[:, None] if tl[2] else np.full((1, 1), tl[0]))            # 丸め始める高さ (こまごと)
        S = SP if tl is None else SP * np.maximum(np.where(fr[None, :] > fc, (np.maximum(fr[None, :], 1.0) / fc) ** (-tl[1] / 3.0103), 1.0), 1e-6)
        z = pw.synthesize(np.ascontiguousarray(f0n * mult), np.ascontiguousarray(S), AP, FS, FP); n0 = int(round(dly * FS)); k = min(len(z), len(y) - n0); y[n0:n0 + k] += peso * z[:k]
    y = y[:len(x)]; b, a = sg.butter(2, 35.0 / (FS / 2.0), 'high'); y = sg.lfilter(b, a, y)
    rms = lambda s: float(np.sqrt((s ** 2).mean())); y *= rms(x) / (rms(y) + 1e-12); pk = float(np.abs(y).max())
    if pk > 0.98: y *= 0.98 / pk
    if out: sf.write(out, y.astype(np.float32), FS, subtype='PCM_16')
    if rec: np.savez(rec, t=t20, m=m, c=c, w=w, q=N[q], act=act, t5=t5, mp=mp, g=(g if g is not None else np.zeros(len(m))))
    e = np.flatnonzero(np.diff(q)) + 1; seg = np.diff(np.concatenate([[0], e, [len(q)]])) * mb.HOP / float(mb.SR); ww = w / w.sum(); js = np.abs(np.diff(N[q][np.concatenate([[0], e])]))
    print('音から音への幅: 2〜3 半音 (隣の音) %.0f%%、4〜5 半音 %.0f%%、7 半音より広い %.0f%%' % (100.0 * (js <= 3).mean(), 100.0 * ((js > 3) & (js <= 5)).mean(), 100.0 * (js >= 7).mean()))
    print('読んだ高さ: 中央 %.1f (%s のあたり)、5〜95%% は %.1f〜%.1f (MIDI) | 節: 音 %d 個、長さの中央 %.2f 秒 (いちばん短い %.2f 秒)、読みから動かした量の平均 %.0f セント'
          % (np.median(m[act]), mb.nome(np.median(m[act])), np.percentile(m[act], 5), np.percentile(m[act], 95), len(seg), np.median(seg), seg.min(), 100.0 * float((ww * np.abs(c - N[q])).sum())))
    if A is not None:
        wg = w * g; near = np.abs(c[None, :] - N[:, None]).argmin(0); print('土台との合い方 (ぶつかり − 協和。土台のいるこまの平均): 選んだ節 %+.3f | 抑揚に近い音だけで選ぶと %+.3f | いつも %s なら %+.3f | 土台のいるこま %.0f%%'
              % ((wg * A[q, np.arange(len(q))]).sum() / wg.sum(), (wg * A[near, np.arange(len(q))]).sum() / wg.sum(), mb.nome(N[0]), (wg * A[0]).sum() / wg.sum(), 100.0 * (ww * g).sum()))
    print('音ごとの時間 (声の大きさで重み): ' + '、'.join('%s %.0f%%' % (mb.nome(n), 100.0 * ww[N[q] == n].sum()) for n in N) + ' | %.1f 秒、rms %.1f dB、山 %.3f' % (len(y) / float(FS), 20 * np.log10(rms(y) + 1e-12), float(np.abs(y).max())))
    print('重ね方: 主の声 1、1 オクターヴ下 %.2f (%.0f Hz から %.0f dB/オクターヴで丸める、遅れ %.0f ms)、2 オクターヴ下 %.2f (基音の %.2f 倍から %.0f dB/オクターヴ、遅れ %.0f ms)' % (P1, T1, D1, 1000 * R1, P2, K2, D2, 1000 * R2))
