#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
risonanza.py — 倍音の共鳴: ある録音の音を、決めた音の高さの「倍音の共鳴器」に通して、その音の高さの響きだけを取り出す (CCCXXV から)
  考え方: ピアノの鍵盤を音を出さずに押さえておくと、その弦は、ほかの音に共鳴して鳴る。共鳴するのは、弦の倍音 (基音の 1 倍・2 倍・3 倍 …) と同じ高さの音だけ。
    ここでは、楽譜の音符 1 つ 1 つを「押さえておく鍵盤」にする。鳴らす側 (exciter) は録音。新しい音源 (発振器や楽器の音) は使わない: 出てくる音は、全部、録音の音が通り抜けたもの
  形: 音符ごとに、
      1. 録音の、その音符の間の音を取り出す (入りと終わりは、なめらかに)
      2. 基音 f0 の k 倍 (k = 1..K、fmax まで) の高さの共鳴器 (2 極の共鳴を 2 段) に通して、足す。倍音 k の重みは k^(−alpha)
         共鳴器の幅は max(bw_min, bw_rel × 高さ) Hz。低い倍音は細く長く鳴り (弦のように)、高い倍音は少し広く短く鳴る
      3. 音符が終わった後は、rel 秒かけて消す (ダンパーがゆっくり降りる)。crest を決めた時は、音符の中で急に大きくなる山を、音符の平均の crest dB 上までに抑える
      4. 声部ごとに左右へ置く
    録音がその高さの音を持っていない時は、ほとんど鳴らない (共鳴なので)。音符ごとの鳴りやすさの差は、level で少しならす (0 = そのまま、1 = 全部そろえる)
  使い方: python risonanza.py <鳴らす側の wav> <音符の json> <出す wav> [k=値 ...]
    音符の json: {"notes": [{"t": 始まり (秒), "d": 長さ (秒), "m": 音の番号 (MIDI; 69 = 440 Hz), "v": 声部 (0 = 低い方 … 3 = 高い方), "g": 倍率 (無くてもよい)} ...], "params": {...}}
"""
import sys, json
import numpy as np

PARAMS = dict(K=12, fmax=4200.0, bw_min=0.9, bw_rel=0.003, alpha=1.0, att=0.12, rel=2.5, level=0.6, gmin=0.5, gmax=4.0, crest=None, pan=[-0.55, -0.2, 0.2, 0.55])

def resonate(x, sr, f0, K=12, fmax=4200.0, bw_min=0.9, bw_rel=0.003, alpha=1.0):
    """x (n,) を、f0 の倍音の共鳴器の束に通す。共鳴の高さでの大きさは 1 (その高さの音は、そのまま通る)。ほかの高さは通らない"""
    from scipy.signal import lfilter
    y = np.zeros(len(x), dtype=np.float64)
    for k in range(1, K + 1):
        f = k * f0
        if f > fmax: break
        bw = max(bw_min, bw_rel * f); r = np.exp(-np.pi * bw / sr); w = 2.0 * np.pi * f / sr
        a = [1.0, -2.0 * r * np.cos(w), r * r]; b0 = (1.0 - r * r) / 2.0
        z = lfilter([b0, 0.0, -b0], a, x); z = lfilter([b0, 0.0, -b0], a, z)      # 2 段 (裾を急に: 隣の音の高さを通さない)
        y += k ** (-alpha) * z
    return y

def soften(y, sr, n_on, crest_db, win=0.25):
    """音符の中で、急に大きくなる所を抑える: win 秒ごとの大きさが、音符の平均より crest_db を超えた分だけ下げる (倍率は、なめらかにつなぐ)。
    録音がちょうどその高さの音を強く弾くと、共鳴は急に大きくなる。その山だけを低くする"""
    h = int(win * sr); n = len(y) // h
    if n < 4: return y
    e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1) + 1e-20); m = np.sqrt((y[:n_on] ** 2).mean() + 1e-20); g = np.minimum(1.0, m * 10 ** (crest_db / 20.0) / e)
    g = np.minimum(g, np.minimum(np.r_[g[1:], g[-1]], np.r_[g[0], g[:-1]]))                    # 山の前後の 1 こまも一緒に下げる
    return y * np.interp(np.arange(len(y)), (np.arange(n) + 0.5) * h, g)

def render(x, sr, notes, **kw):
    """x (n,) (モノラルの録音) と音符の並びから、共鳴だけの音 (n, 2) を作る。返すのは (音, 音符ごとの記録)"""
    p = dict(PARAMS); p.update(kw); n = len(x); out = np.zeros((n, 2), dtype=np.float64); tail = p['rel'] + 0.5; rows = []
    rms = lambda v: float(np.sqrt(np.mean(np.asarray(v, dtype=np.float64) ** 2) + 1e-20))
    for nt in notes:
        t0, d, m = float(nt['t']), float(nt['d']), float(nt['m']); f0 = 440.0 * 2.0 ** ((m - 69.0) / 12.0)
        i0 = max(int(round(t0 * sr)), 0); i1 = min(int(round((t0 + d) * sr)), n); i2 = min(int(round((t0 + d + tail) * sr)), n)
        if i1 - i0 < int(0.2 * sr): rows.append(dict(nt, q=0.0, e=0.0, gain=0.0)); continue
        seg = np.zeros(i2 - i0, dtype=np.float64); seg[:i1 - i0] = x[i0:i1]
        na = min(int(p['att'] * sr), (i1 - i0) // 3); nr = min(int(0.15 * sr), (i1 - i0) // 3)
        seg[:na] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / na); seg[i1 - i0 - nr:i1 - i0] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(nr) / nr)      # 入り (鍵盤を押さえる) と終わり (録音から切り離す)
        y = resonate(seg, sr, f0, p['K'], p['fmax'], p['bw_min'], p['bw_rel'], p['alpha'])
        nrel = i2 - i1
        if nrel > 0: y[i1 - i0:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(nrel) / nrel)) ** 2                                                  # 音符の後: ダンパーがゆっくり降りる
        if p['crest'] is not None: y = soften(y, sr, i1 - i0, float(p['crest']))
        a = min(int(0.4 * sr), (i1 - i0) // 4); e = rms(x[i0 + a:i1]); r = rms(y[a:i1 - i0])
        rows.append(dict(nt, q=r / (e + 1e-12), e=e, r=r, i0=i0, y=y))
    qs = np.array([w['q'] for w in rows if w.get('q', 0) > 0]); qmed = float(np.median(qs)) if len(qs) else 1.0
    for w in rows:
        if 'y' not in w: continue
        g = float(np.clip((qmed / max(w['q'], 1e-9)) ** p['level'], p['gmin'], p['gmax'])) * float(w.get('g', 1.0)); y = w.pop('y'); i0 = w.pop('i0')
        th = (p['pan'][int(w.get('v', 0)) % len(p['pan'])] + 1.0) * np.pi / 4.0; out[i0:i0 + len(y), 0] += np.cos(th) * g * y; out[i0:i0 + len(y), 1] += np.sin(th) * g * y; w['gain'] = g
    return out, rows, qmed

if __name__ == '__main__':
    import soundfile as sf
    kw = {}
    for a in sys.argv[4:]:
        k, v = a.split('=', 1); kw[k] = json.loads(v)
    x, sr = sf.read(sys.argv[1], always_2d=True, dtype='float32'); x = x.mean(1).astype(np.float64); d = json.load(open(sys.argv[2])); kw = dict(d.get('params', {}), **kw)
    out, rows, qmed = render(x, sr, d['notes'], **kw); pk = float(np.abs(out).max())
    if pk > 0.98: out *= 0.98 / pk
    sf.write(sys.argv[3], out.astype(np.float32), sr, subtype='PCM_16')
    NM = 'C Db D Eb E F Gb G Ab A Bb B'.split(); db = lambda v: 20 * np.log10(max(v, 1e-12))
    print('音符 %d 個、鳴りやすさ (共鳴 ÷ 録音) の中央 %.1f dB、山 %.3f%s' % (len(rows), db(qmed), pk, ' (0.98 に収めた)' if pk > 0.98 else ''))
    for w in rows:
        m = int(round(w['m'])); print('  %7.2f〜%7.2f 秒 声部 %d %-3s%d: 録音 %6.1f dB、共鳴 %6.1f dB (鳴りやすさ %6.1f dB) → 倍率 %.2f' % (w['t'], w['t'] + w['d'], int(w.get('v', 0)), NM[m % 12], m // 12 - 1, db(w.get('e', 0)), db(w.get('r', 0)), db(w.get('q', 0)), w.get('gain', 0)))
