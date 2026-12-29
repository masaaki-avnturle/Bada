# -*- coding: utf-8 -*-
"""台本を f 倍速く縮める (テープのように。拍番号は変えない。和音は拍で引くのでそのまま): python -I veloce.py <in score> <out score> <f>"""
import sys, json, math
d = json.load(open(sys.argv[1], encoding='utf-8')); f = float(sys.argv[3])
d['bpm'] = d['bpm'] * f                                           # 見た目の速さ (BPM 表示)
if d.get('bar_times'): d['bar_times'] = [t / f for t in d['bar_times']]
if d.get('duration') is not None: d['duration'] = d['duration'] / f
for s in d.get('sections', []):
    if 't' in s: s['t'] = s['t'] / f
for e in d.get('extras', []):
    for k in ('t', 'd', 'fin', 'fout'):
        if k in e and e[k] is not None: e[k] = e[k] / f
m = d['meta']
m['rec_tags'] = [[a / f, b / f, t] for a, b, t in m.get('rec_tags', [])]
dz = m.get('dose', {})
if 'end' in dz: dz['end'] = dz['end'] / f
dz['sections'] = [[n, a / f, b / f] for n, a, b in dz.get('sections', [])]
mk = dz.get('marks', {})
if 't' in mk: mk['t'] = [x / f for x in mk['t']]
if 'e' in mk: mk['e'] = [x / f for x in mk['e']]
if 'pt4' in mk: mk['pt4'] = [[a / f, b / f, r, s] for a, b, r, s in mk['pt4']]
if 'fr6' in mk: mk['fr6'] = [[a / f, b / f, i, s0, s1] for a, b, i, s0, s1 in mk['fr6']]
base = m.get('subtitle', '').split('。♩=')[0]
rv = round(m.get('reverb', [0, 2.0, 0])[1] * 6.9 / f)
tot = int(d['duration'] + 7.0 / f); hh, rem = divmod(tot, 60)
m['subtitle'] = base + '。♩=%d、響き 約 %d 秒、%d 分 %d 秒、%.2f 倍速く' % (round(d['bpm']), rv, hh, rem, f)
json.dump(d, open(sys.argv[2], 'w'), ensure_ascii=False)
print('bpm', d['bpm'], 'duration %.1f' % d['duration'], 'bar_times[-1] %.1f' % d['bar_times'][-1], 'sections', [round(s['t'], 1) for s in d['sections']])
