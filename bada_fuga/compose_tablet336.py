#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Requiem BADA — Tablet Sessions CCCXXXVI · Zeus e la dea (tablet209 を、G3 = 195 Hz の調律で。女神様の声 (195 Hz) と、437 Hz を 195 Hz の軸で鏡に映したゼウスの声 (87 Hz))
  音は 4 つ、楽器は何も加えない: トラック 18、トラック 8 (4 度上げて)、女神様の声 (make_voice336.py dea)、ゼウスの声 (make_voice336.py zeus。lirica の版の声だけの所 2 つから)
  声は 2 通り (環境変数 VOCI): specchio (渡さなければ、これ) = 女神様 195 Hz・ゼウス 87 Hz。scambio = 女神様 437 Hz (4A = 437.00 Hz の格子)・ゼウス 195 Hz (楽器の格子)。3 本目は FORMA=relativa VOCI=scambio
    tutto195 = 女神様もゼウスも G3 = 195.00 Hz の格子 (楽器と同じ。dea_la.wav・zeus195_A.wav・zeus195_B.wav)。4 本目は FORMA=relativa VOCI=tutto195
  形は 2 つ (環境変数 FORMA):
    FORMA=relativa (渡さなければ、これ) … tablet335 の 11 本目 (L'aureola relativa) の形。楽器の調を イ短調に (トラック 18 は 4 度下げ、トラック 8 は録音の高さ)、200 小節 (52・63・116・166・200)。
                     女神様の声は dea_la.wav (NOTE=52,55,57,60,62 = E3・G3・A3・C4・D4)。ゼウスの声は 216 秒 (A)、340 秒 (B)、622 秒 (A。女神様と 2 人)、716 秒 (B)
    FORMA=209      … tablet209 の形 (ニ短調、176 小節)。下の並び
  FORMA=209 の並び (♩=60、1 小節 4 秒)。ゼウスの声は、tablet209 で声のいない所と、女神様がひとりの所に入る:
    I   (0 小節)   女神様の声 + トラック 18
    II  (52 小節)  トラック 8 (全部) + トラック 18 (2 回目)。ゼウスの声 A (53.5 小節 = 214 秒) と B (75 小節 = 300 秒)
    III (100 小節) 女神様の声 (2 回目) + トラック 8 の続き。トラック 8 が終わったあと、女神様とゼウス (A。135 小節 = 540 秒。ゼウスは 3 dB 小さく) の 2 人だけ
    IV  (150 小節) トラック 18 の後半 + ゼウスの声 B (160 小節 = 640 秒)、消える
  調律: 楽器と女神様は G3 = 195.00 Hz の格子 (4A は 437.76 Hz)。ゼウスは、4A = 437.00 Hz の格子の鏡 (楽器の格子より 3.01 セント高い。動かさない = relativa の版と同じ「どちらも取る」)
    トラックは、テープのように速さごと移す (量ってある今の調律: トラック 18 は +9.5 セント、トラック 8 は +0.2 セント。A4 = 440 Hz の格子から)
  声の大きさは、鳴っている所の平均で −22 dB にそろえる (楽器は 1 本 −27 dB)。声の間は、楽器を 3 dB 小さくする (4 秒かけて)。残響は 2.8 秒 (声 0.22、楽器 0.10。150 Hz より下には付けない)。仕上げは歪ませない (全体を 1 つの数で掛けて、山を −1.5 dB に)
  使い方: python compose_tablet336.py <wav のフォルダ (tr18.wav tr08.wav dea.wav zeus_A.wav zeus_B.wav)> <出す wav> [記録の json]
"""
import sys, os, json
from fractions import Fraction
import numpy as np, soundfile as sf, scipy.signal as sg
SR = 44100; BAR = 4.0
QUI = os.path.dirname(os.path.abspath(__file__)); PS = json.load(open(os.path.join(QUI, 'specchio336.json')))
G3 = PS['asse_hz']; C_GRIGLIA = 1200 * np.log2(G3 / (440.0 * 2 ** (-14 / 12.0)))      # 楽器の格子 (A4 = 440 Hz の格子からのセント。−8.84)
assert abs(PS['cents_relativi'] - 1200 * np.log2(G3 * 2 ** (14 / 12.0) / PS['la_voce_hz'])) < 1e-9 and abs(PS['zeus_centro_hz'] - G3 * G3 / PS['la_voce_hz']) < 1e-9   # 検算
ORA = {'tr18': 9.5, 'tr08': 0.2}
FORMA = os.environ.get('FORMA', 'relativa')                         # relativa = 11 本目の形 (楽器は イ短調、200 小節)。209 = tablet209 の形 (ニ短調、176 小節)
MOSSA = -5 if FORMA == 'relativa' else 0                            # 楽器の調を D から A へ (近い方 = 4 度下げる。relativa335.bada と同じ決め方)
SEMI = {'tr18': 0 + MOSSA, 'tr08': 5 + MOSSA}
def forma():                                                        # 段落の小節 (relativa335.bada の forma と同じ式。鳴る長さから決める)
    k = lambda n: 2 ** (-(C_GRIGLIA - ORA[n]) / 1200.0) / 2 ** (SEMI[n] / 12.0); d18, d08, d18b = 149.1 * k('tr18'), 249.2 * k('tr08'), 89.1 * k('tr18')
    s2 = 52; t8a = 4 * s2 - (4 if FORMA == 'relativa' else 0); t8z = t8a + d08; b18 = int((t8z - d18) // 4) if FORMA == 'relativa' else s2 + 8
    s3 = int(np.ceil((t8z + 8) / 4)) if FORMA == 'relativa' else 100; s4 = s3 + 50; tot = int(np.ceil((4 * (s4 + 2) + d18b + 4) / 4)); return s2, t8a, b18, s3, s4, tot, t8z
S1 = 0; S2, T8A, B18, S3, S4, TOTAL, T8Z = forma()
assert (S2, B18, S3, S4, TOTAL) == ((52, 63, 116, 166, 200) if FORMA == 'relativa' else (52, 60, 100, 150, 176))   # 11 本目 / tablet209 と同じ小節
VOCI = os.environ.get('VOCI', 'specchio')                           # specchio = 女神様 195 Hz・ゼウス 87 Hz (1・2 本目)。scambio = 女神様 437 Hz・ゼウス 195 Hz (3 本目。dea437.wav・zeus195_A.wav・zeus195_B.wav)
ZT = dict(relativa=(216.0, 340.0, 4.0 * (S3 + 2) + 150.0, 716.0), **{'209': (214.0, 300.0, 540.0, 640.0)})[FORMA]   # ゼウスの声の入り (秒): II の A、II の B、III の A (女神様と 2 人)、IV の B
def leggi(p):
    x, sr = sf.read(p, always_2d=True, dtype='float64'); assert sr == SR; return x if x.shape[1] == 2 else np.repeat(x, 2, 1)
def nastro(x, cents):                                               # テープのように: 高さを cents だけ移す (長さも変わる)
    fr = Fraction(2 ** (-cents / 1200.0)).limit_denominator(3000); return sg.resample_poly(x, fr.numerator, fr.denominator, axis=0), float(fr)
def sfuma(x, fin, fout):
    x = x.copy(); a, b = int(fin * SR), int(fout * SR)
    if a: x[:a] *= (0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a))[:, None]
    if b: x[-b:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(b) / b))[:, None]
    return x
def rms_db(x): return 10 * np.log10(np.mean(x ** 2) + 1e-20)
def a_rms(x, db):                                                   # 鳴っている所 (山から 30 dB まで) の平均を db に
    m = x.mean(1); n = SR // 10; e = np.sqrt((m[:len(m) // n * n].reshape(-1, n) ** 2).mean(1)); on = e > e.max() * 10 ** (-30 / 20.0)
    return x * 10 ** (db / 20.0) / np.sqrt((e[on] ** 2).mean())
def sala(seed, sec=2.8):
    rng = np.random.default_rng(seed); n = int(sec * 1.3 * SR); t = np.arange(n) / SR
    h = rng.standard_normal(n) * 10 ** (-3 * t / sec); h[:int(0.012 * SR)] = 0
    h = sg.sosfilt(sg.butter(2, [150, 5000], 'band', fs=SR, output='sos'), h); return h / np.sqrt((h ** 2).sum())
IR = [sala(336), sala(337)]
def sparge(x):                                                      # ゼウスの声の波の山を低くする (位相だけを回す 2 次のふるいを 6 つ。強さの形は変わらない)
    for fc in (70, 110, 170, 260, 400, 620):
        w = 2 * np.pi * fc / SR; al = np.sin(w) / (2 * 0.6); b = np.array([1 - al, -2 * np.cos(w), 1 + al]); a = b[::-1]; x = sg.lfilter(b / a[0], a / a[0], x, axis=0)
    return x
def con_sala(x, wet): return np.stack([sg.fftconvolve(x[:, c], IR[c])[:len(x)] for c in (0, 1)], 1) * wet

if __name__ == '__main__':
    W, OUT = sys.argv[1], sys.argv[2]; REC = sys.argv[3] if len(sys.argv) > 3 else None
    N = int((TOTAL * BAR + 8) * SR); strum = np.zeros((N, 2)); voci = np.zeros((N, 2)); pres = np.zeros(N); rec = []
    def metti(bus, x, t, nome, **kw):
        o = int(t * SR); x = x[:N - o]; bus[o:o + len(x)] += x; rec.append(dict(nome=nome, t=round(t, 2), fine=round(t + len(x) / SR, 2), rms=round(rms_db(x), 1), **kw))
        return o, len(x)
    # ---- 楽器: G3 = 195.00 Hz の格子へ -----------------------------------
    T = {}
    for k in ('tr18', 'tr08'):
        c = C_GRIGLIA - ORA[k] + 100 * SEMI[k]; y, r = nastro(leggi(os.path.join(W, k + '.wav')), c); T[k] = (a_rms(y, -27.0), r, c)
    cut = lambda k, a, b: T[k][0][int(a * T[k][1] * SR):int(b * T[k][1] * SR)]             # 元の録音の秒で切る
    for k, bar, g, off, dur, fin, fout in [('tr18', 4, 0.0, 0.0, 149.1, 6.0, 10.0), ('tr08', T8A / BAR, 0.0, 0.0, 249.2, 6.0, 6.0), ('tr18', B18, -0.9, 0.0, 149.1, 6.0, 10.0),
                                           ('tr08', S3 + 2, -1.9, 100.0, 149.2, 6.0, 10.0), ('tr18', S4 + 2, -0.9, 60.0, 89.1, 6.0, 10.0)]:
        metti(strum, sfuma(cut(k, off, off + dur), fin, fout) * 10 ** (g / 20.0), bar * BAR, {'tr18': 'トラック 18', 'tr08': 'トラック 8'}[k], cents=round(T[k][2], 2), off=off)
    # ---- 声 --------------------------------------------------------------
    FD, FZ = ('dea437.wav', 'zeus195_%s.wav') if VOCI == 'scambio' else ('dea_la.wav', 'zeus195_%s.wav') if VOCI == 'tutto195' else ('dea_la.wav' if FORMA == 'relativa' else 'dea.wav', 'zeus_%s.wav')
    dea = a_rms(leggi(os.path.join(W, FD)), -22.0); za = a_rms(sparge(leggi(os.path.join(W, FZ % 'A'))), -22.0); zb = a_rms(sparge(leggi(os.path.join(W, FZ % 'B'))), -22.0)
    for x, t, nome in [(dea, 2 * BAR, '女神様の声 (1 回目)'), (za, ZT[0], 'ゼウスの声 A'), (zb, ZT[1], 'ゼウスの声 B'), (dea, (S3 + 2) * BAR, '女神様の声 (2 回目)'), (za * 10 ** (-3 / 20.0), ZT[2], 'ゼウスの声 A (女神様と。3 dB 小さく)'), (zb, ZT[3], 'ゼウスの声 B')]:
        o, n = metti(voci, sfuma(x, 0.3, 1.0), t, nome); pres[o:o + n] = 1.0
    # ---- 声の間は、楽器を 3 dB 小さく (4 秒かけて) -------------------------
    k = int(4.0 * SR); cs = np.concatenate([[0.0], np.cumsum(pres)]); i = np.arange(N); p = (cs[np.minimum(i + k // 2, N)] - cs[np.maximum(i - k // 2, 0)]) / k
    strum *= (10 ** (-3.0 * p / 20.0))[:, None]
    mix = strum + con_sala(strum, 0.10) + voci + con_sala(voci, 0.22)
    mix = sg.sosfiltfilt(sg.butter(2, 28, 'high', fs=SR, output='sos'), mix, axis=0)
    g = 10 ** (-1.5 / 20.0) / np.abs(mix).max(); mix *= g; mix = mix[:int((TOTAL * BAR + 7) * SR)]
    sf.write(OUT, mix, SR, subtype='PCM_24')
    print('長さ %.1f 秒  平均 %.1f dB  山 %.2f dB  掛けた数 %.3f' % (len(mix) / SR, rms_db(mix), 20 * np.log10(np.abs(mix).max()), g))
    for r in rec: print(r)
    print('小節', S2, B18, S3, S4, TOTAL, ' トラック 8 の入り %.0f 秒、終わり %.1f 秒' % (T8A, T8Z))
    if REC: json.dump(dict(forma=FORMA, voci=VOCI, durata=len(mix) / SR, guadagno=g, sezioni=[[S1 * BAR, 'I'], [S2 * BAR, 'II'], [S3 * BAR, 'III'], [S4 * BAR, 'IV']], pezzi=rec), open(REC, 'w'), ensure_ascii=False, indent=1)
