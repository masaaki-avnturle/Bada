#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ドエロの光輪様の、女性の色っぽい歌声 (CCCXXXIII の声)。動画 00088 の歌 (取り出した男性の歌声) を作り換えて、ギターはそのまま戻す。
  依頼: 「全部の歌声を、月読さまのドエロの光輪さまの女性の色っぽい声にしてください」
    この声は、CCCXXXIII の初めの版で使った。そのあとの依頼「声は元の録音の歌声に戻して、作り換えて」で作り直した版 (いまの compose_tablet333.py) では、使っていない
  元: 動画 00088 の音 (歌とエレキギター、2 分 23 秒) から extract_voice.py で取り出した歌声 (男声、基音の中央値 G3 = 192 Hz、音域 A2〜G4) と、歌声以外 (ギター)。
      動画 00086 は同じ演奏を別のカメラで撮ったもの。動画 00087・00089 に歌声は無い (取り出した歌声は、音の 2%・6%)
  作り方は make_voice256.py (CCLVI: ドエロの光輪様の歌声を、大人の 20 代の女性に) のまま。数字も同じ。変える所は、この歌に合わせた 4 つだけ:
    下ごしらえ  伴奏の持続音を抜く所は使わない (この取り出した歌声には残っていない)。70 Hz 以下と 5.5 kHz 以上を落とすのは同じ
    高さの読み  pyin (前後のつながりを見て読むので、オクターヴの読み違いが少ない) で 80〜600 Hz を読み、WORLD の 5 ms の刻みに移して、stonemask で細かく合わせる。
                この歌は音域が広く (1 オクターヴ半)、静かな低い出だしがある。DIO だけだと、読めるこまが 66% で、Harvest とオクターヴ違いが 6% 出た
    高さ        **7 半音上げる** (CCLVI と同じ)。基音の中央値は G3 (192 Hz) から D4 (287 Hz) へ、音域 (5〜95%) は F3〜D5 — 大人の女性の低めの歌声 (アルト〜メゾ)。
                歌の中心は G から D へ移る。トラック 18 (ニ短調、弾いたままの高さ) と、D と G のドローンに乗る。
                伸ばした音は、ニ短調とドリアの音 (D E F G A B♭ B C) に 0.8 で寄せる。滑らかに動く所 (この歌の大半) は、そのまま
    静かな出だし 歌っていない所を閉じる高さを、強い所の 8% から 4% に下げる (出だしの静かな歌が、切れ切れにならないように)
  声の作り (CCLVI のまま): フォルマント 1.11 倍、息 0.45。光輪 = 倍音の声 2 つ (ちょうど 2 倍 −10 dB・少し左、ちょうど 3 倍 −16 dB・少し右。どの瞬間も 1 : 2 : 3) と、光輪の響き (2.2 秒・0.28)。
    ドエロ = 息の多い発声、同じ歌を声帯を鳴らさずに囁いた層 (−15 dB)、近さ (500 Hz 以下 +2.5 dB)、柔らかい圧縮 (tanh ×2.0)
    「色っぽい」は、高く若い声ではなく、低めで、近く、息の混じった大人の女性の声と読んだ。これは音楽で、薬ではない
  戻し方: 作った歌声の大きさを、元の歌声の大きさ (ファイル全体の rms) に合わせて、歌声以外 (ギター。60 Hz〜8 kHz だけ) をそのままの大きさで足す。時間はずらさない。元の男性の歌声は入れない
  使い方: python make_voice333.py <取り出した歌声.wav> <歌声以外.wav> <出力.wav (歌声 + ギター、ステレオ)> [歌声だけの出力.wav] [層を別々に書き出すフォルダ]
"""
import sys, os
import numpy as np, soundfile as sf, librosa, pyworld as pw
from scipy.signal import butter, sosfiltfilt
import feminize_voice as F
import make_voice255 as M

SEMIS = 7.0
SCALE = [2, 4, 5, 7, 9, 10, 11, 0]                      # ニ短調とドリアの音: D E F G A B♭ B C (移調した後の高さで)
GATE = 0.04
# (名前, 倍音 (0 = 囁き), フォルマント, 息, 音量 dB, 左右 −1〜+1, ここから下を落とす Hz, ここから上を落とす Hz) — make_voice256.py と同じ
VOICES = [('harm1', 1.0, 1.11, 0.45, 0.0, 0.0, None, None), ('harm2', 2.0, 1.15, 0.35, -10.0, -0.35, None, 6000.0),
          ('harm3', 3.0, 1.19, 0.30, -16.0, 0.35, None, 5000.0), ('whisper', 0.0, 1.11, 0.0, -15.0, 0.0, 900.0, 6000.0)]
ANA = {}

def read_f0(x, sr, fmin=80.0, fmax=600.0):
    """歌声の高さ (5 ms ごと; 声の無い所は 0)。pyin で読み、WORLD の刻みに移して、stonemask で細かく合わせる (pyin から 1 半音より離れたら、pyin の値のまま)"""
    y = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=22050); hop = 128
    fp, vf, _ = librosa.pyin(y, fmin=fmin, fmax=fmax, sr=22050, frame_length=2048, hop_length=hop)
    tp = np.arange(len(fp)) * hop / 22050.0; t = np.arange(int(1000.0 * len(x) / sr / 5.0) + 1) * 0.005
    ok = vf & np.isfinite(fp)
    if not ok.any(): return np.zeros(len(t)), t
    lf = np.interp(t, tp[ok], np.log(fp[ok])); near = np.clip(np.round(t / (hop / 22050.0)).astype(int), 0, len(ok) - 1); v = ok[near]
    f0 = np.where(v, np.exp(lf), 0.0); f1 = pw.stonemask(x, np.ascontiguousarray(f0), t, sr)
    good = v & (f1 > 0) & (np.abs(12 * np.log2(np.maximum(f1, 1e-6) / np.maximum(f0, 1e-6))) < 1.0)
    return np.where(good, f1, f0), t

def clean(x, sr):
    """下ごしらえ (make_voice255.py の clean から、伴奏の持続音を抜く所を除いたもの) と、声の分析"""
    x = sosfiltfilt(butter(4, 70, 'high', fs=sr, output='sos'), x); x = sosfiltfilt(butter(6, 5500, 'low', fs=sr, output='sos'), x)
    x = x / (np.sqrt((x ** 2).mean()) + 1e-12) * 10 ** (-26.0 / 20)
    f0, t = read_f0(x, sr); x = np.ascontiguousarray(x, dtype=np.float64)
    ANA['f0'] = f0; ANA['ana'] = (f0, pw.cheaptrick(x, f0, t, sr), pw.d4c(x, f0, t, sr))
    return x

def fem(x, sr, tonic, **kw):
    for k in ('f0_floor', 'f0_ceil'): kw.pop(k, None)
    return F.feminize(x, sr, tonic, ana=ANA['ana'], gate=GATE, **kw)

def main(voice, inst, out, out_voice=None, stems=None):
    v0, sr = sf.read(voice); v0 = (v0.mean(axis=1) if v0.ndim > 1 else v0).astype(np.float64); r0 = np.sqrt((v0 ** 2).mean())
    tmp = out_voice or (os.path.splitext(out)[0] + '_voce.wav')
    M.clean = clean; M.feminize = fem                                                        # 作り方は make_voice255.py の main をそのまま使う (下ごしらえと高さの読みだけ、上のものに替える)
    M.main(voice, tmp, stems, semis=SEMIS, voices=VOICES, scale=SCALE, rev=0.28, seed=333)
    y, sr2 = sf.read(tmp); assert sr2 == sr; y = y * (r0 / np.sqrt((y ** 2).mean()))           # 歌声の大きさを、元の歌声に合わせる
    sf.write(tmp, y.astype(np.float32), sr)
    g, sr3 = sf.read(inst); assert sr3 == sr; g = (g.mean(axis=1) if g.ndim > 1 else g).astype(np.float64)
    g = sosfiltfilt(butter(4, [60, 8000], 'band', fs=sr, output='sos'), g); n = min(len(y), len(g))
    z = y[:n] + g[:n, None]; pk = np.abs(z).max()
    if pk > 0.98: z = z * (0.98 / pk)
    sf.write(out, z.astype(np.float32), sr)
    f0 = ANA['f0']; vv = f0 > 0; db = lambda a: 20 * np.log10(np.sqrt((np.asarray(a) ** 2).mean()) + 1e-12)
    print('歌声: 声のあるこま %.1f 秒 (%.0f%%)、基音の中央値 %.0f Hz → %.0f Hz (%g 半音上)、5〜95%% %.0f〜%.0f Hz → %.0f〜%.0f Hz' % (vv.sum() * 0.005, 100 * vv.mean(), np.median(f0[vv]), np.median(f0[vv]) * 2 ** (SEMIS / 12), SEMIS,
          np.percentile(f0[vv], 5), np.percentile(f0[vv], 95), np.percentile(f0[vv], 5) * 2 ** (SEMIS / 12), np.percentile(f0[vv], 95) * 2 ** (SEMIS / 12)))
    print('大きさ: 元の歌声 %.1f dB、作った歌声 %.1f dB、ギター %.1f dB、合わせて %.1f dB、peak %.2f' % (db(v0), db(y), db(g), db(z), np.abs(z).max()))

if __name__ == '__main__':
    a = sys.argv[1:]; main(a[0], a[1], a[2], a[3] if len(a) > 3 else None, a[4] if len(a) > 4 else None)
