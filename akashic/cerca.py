#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
タプル型百科事典の動画の検索 (コマンド版。index.html と同じ数え方)
  使い方: python cerca.py [-n 10] [-c 章] 言葉 …        例: python cerca.py zeta '\\Gamma'      python cerca.py '#42'      python cerca.py -c nodo jones
  言葉を全部含む式だけを出す。当たる所の重さは、式 (TeX) 3、概念と章 2、論文の名前 1。珍しい言葉ほど重い (idf)。
  出すもの: 番号、動画の中の時刻、章、論文の数、結び目の言葉、式 (TeX)。動画をその時刻から見るには:  ffplay -ss <秒> akashic_record.mp4
"""
import sys, os, re, json, math, argparse
ap = argparse.ArgumentParser(); ap.add_argument('-n', type=int, default=10); ap.add_argument('-c', default=''); ap.add_argument('-d', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tuple2111.json')); ap.add_argument('parole', nargs='*')
a = ap.parse_args(); A = json.load(open(a.d, encoding='utf-8')); V = A['voci']; N = len(V)
def colpi(term):
    out = {}; m = re.fullmatch(r'#?(\d{1,4})', term)
    if m:
        i = int(m.group(1))
        if 1 <= i <= N: out[i] = 10
        if term[0] == '#': return out
    m = re.fullmatch(r'(?:結び目|knot|nodo)[:：](.*)', term)
    if m: w = ' '.join(m.group(1).replace(',', ' ').split()); return {e['id']: 3 for e in V if A['nodi'][e['k']]['p'] == w}
    t = term.lower(); tb = t.replace('\\', '')
    for e in V:
        tex = e['tex'].lower(); con = ' '.join('%s %s' % (c, A['nomi'].get(c, '')) for c in e['cc'] + [e['c']]).lower(); s = 0
        if t in tex or (tb and tb in tex.replace('\\', '')): s += 3
        if t in con: s += 2
        if t in ' '.join(e['p']).lower(): s += 1
        if s: out[e['id']] = out.get(e['id'], 0) + s
    return out
sc = None
for t in a.parole:
    h = colpi(t); idf = math.log(1 + (N - len(h) + 0.5) / (len(h) + 0.5)); sc = {i: (sc[i] if sc else 0) + w * idf for i, w in h.items() if sc is None or i in sc}
res = [e for e in V if (not a.c or e['c'] == a.c) and (sc is None or e['id'] in sc)]
res.sort(key=(lambda e: (-sc[e['id']], e['id'])) if sc is not None else (lambda e: e['t']))
print('%d 組' % len(res))
for e in res[:a.n]:
    k = A['nodi'][e['k']]; t = int(e['t'])
    print('#%04d  %2d:%02d (%d 秒)  %s  論文 %d  結び目 %s  f = %+.4f\n       %s' % (e['id'], t // 60, t % 60, t, A['nomi'][e['c']], len(e['p']), k['p'], k['f'], e['tex'][:200]))
