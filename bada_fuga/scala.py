#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scala.py — 音階のふるい: 決めた音階の外にある音の高さだけを下げる (音階の中の音は、そのまま通す)
  synth.py が、score の meta に scale がある時だけ使う (CCCX から)。テープの段の音 (テープ・鍵盤・響きにだけ送る音) に掛ける。乾いた声 (faithful の段) には掛けない。
  形: 音階の外の音名 (stop; 0 = ド … 11 = シ) の、どのオクターブの高さでも (lo〜hi の音の番号)、
      その高さの ±c1 セントを depth dB 下げ、±c2 セントより外はそのまま (間はなめらかに)。音階の中の音の高さでは、ちょうど 0 dB。
      位相は最小位相 (音より前に響きが出ない)。音の高さも速さも変えない
  ふるいは、鳴り始めてから効くまでに時間がかかる (高さの幅が狭いので): 外の音は、打った瞬間は通り、その後に下がる。低い音ほど遅い
  使い方 (単独で): python scala.py <入れる wav> <出す wav> <外の音名 (コンマ区切り; 例 0,2,4,7,9)> [depth dB]
"""
import sys
import numpy as np

def fir(sr, stop, depth_db=18.0, c1=30.0, c2=60.0, lo=28, hi=96, taps=65536, grid=1 << 19):
    """音階のふるいのインパルス応答 (最小位相の FIR)。stop = 外の音名、lo〜hi = 掛ける音の番号 (MIDI) の範囲"""
    f = np.arange(grid // 2 + 1) * float(sr) / grid; m = 69.0 + 12.0 * np.log2(np.maximum(f, 1e-6) / 440.0); att = np.zeros(len(f))
    for n in range(lo, hi + 1):
        if n % 12 in stop:
            c = np.abs(m - n) * 100.0; att = np.maximum(att, np.where(c <= c1, 1.0, np.where(c >= c2, 0.0, 0.5 * (1.0 + np.cos(np.pi * (c - c1) / (c2 - c1))))))
    logm = -depth_db / 20.0 * np.log(10.0) * att                           # 大きさ (自然対数)
    cep = np.fft.irfft(logm, grid); fold = np.zeros(grid); fold[0] = cep[0]; fold[1:grid // 2] = 2.0 * cep[1:grid // 2]; fold[grid // 2] = cep[grid // 2]      # ケプストラムを折り返して、最小位相に
    h = np.fft.irfft(np.exp(np.fft.rfft(fold)), grid)[:taps]; fade = taps // 8; h[-fade:] *= 0.5 * (1.0 + np.cos(np.pi * np.arange(fade) / fade))
    return h.astype(np.float64)

def apply(x, h):
    """x (n,) にふるいを掛ける (長さはそのまま)"""
    from scipy.signal import oaconvolve
    return oaconvolve(np.asarray(x, dtype=np.float64), h)[:len(x)].astype(np.float32)

def response(h, sr, freqs):
    """ふるいの大きさ (dB) を、周波数 freqs で"""
    t = np.arange(len(h)) / float(sr); return np.array([20 * np.log10(abs(np.sum(h * np.exp(-2j * np.pi * f * t))) + 1e-12) for f in freqs])

if __name__ == '__main__':
    import soundfile as sf
    x, sr = sf.read(sys.argv[1], always_2d=True, dtype='float32'); h = fir(sr, [int(v) for v in sys.argv[3].split(',')], float(sys.argv[4]) if len(sys.argv) > 4 else 18.0)
    sf.write(sys.argv[2], np.stack([apply(x[:, c], h) for c in range(x.shape[1])], axis=1), sr)
