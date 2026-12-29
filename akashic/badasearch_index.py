#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
アカシックレコードの方程式 2111 組を、BadaSearch と同じ索引の形にして、BadaSearch アプリに結合する
  使い方: python badasearch_index.py [dati.js か tuple2111.json] [出すフォルダ(既定 ../badasearch/akashic-index)]

  BadaSearch の字句解析 (tokenize) と BM25 の統計をそのまま使う (badasearch.py を読み込む) ので、
  できた索引は BadaSearch のブラウザ版 (index.html) とコマンド版 (badasearch.py search --index …) の両方が、そのまま読める。
  方程式 1 つを 1 文書にする。索引する文は: TeX の式 + 概念の名前 + 章の名前 + 論文の名前 + 結び目の言葉。
  meta.json に akashic の欄 (方程式ごとの 番号・動画の秒・章・結び目・論文の数) を足して、
  検索結果から動画のその秒へ飛べるようにする。
"""
import sys, os, json, importlib.util
QUI = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('badasearch', os.path.join(QUI, '..', 'badasearch', 'badasearch.py'))
bs = importlib.util.module_from_spec(spec); spec.loader.exec_module(bs)      # BadaSearch 本体 (tokenize, shard_of, 定数)

def carica(p):
    t = open(p, encoding='utf-8').read()
    if p.endswith('.js'): t = t[t.index('{'):t.rindex('}') + 1]
    return json.loads(t)

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(QUI, 'tuple2111.json')
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(QUI, '..', 'badasearch', 'akashic-index')
A = carica(SRC); V = sorted(A['voci'], key=lambda v: v['id']); NOMI = A['nomi']
import re, shutil, time
docs, heads = [], []; postings = [dict() for _ in range(bs.SHARDS)]; total = 0
ak = dict(page='../akashic/index.html', video='../akashic/akashic_record.mp4', durata=A['durata'], id=[], t=[], cap=[], nodo=[], nc=[], img=[])
for i, v in enumerate(V):
    nd = A['nodi'][v['k']]; capn = NOMI[v['c']]
    concetti = ' '.join('%s %s' % (c, NOMI.get(c, '')) for c in v['cc'] + [v['c']])
    testo = ' '.join([v['tex'], concetti, capn, ' '.join(v['p']), nd['p']])            # 索引する文
    titolo = '#%04d · %s · 論文%d' % (v['id'], capn, len(v['p']))
    corpo = bs.tokenize(testo)
    nomi_tok = bs.tokenize('#%04d %s %s' % (v['id'], capn, concetti))                   # 題として重く数える語
    tf = {}
    for t in corpo: tf[t] = tf.get(t, 0) + 1
    for t in set(nomi_tok): tf[t] = tf.get(t, 0) + bs.TITLE_BOOST
    dl = len(corpo) + len(nomi_tok); total += dl
    for t, c in tf.items():
        lst = postings[bs.shard_of(t)].setdefault(t, []); lst.append(i); lst.append(min(c, 255))
    docs.append(['akashic/%04d.tex' % v['id'], titolo, dl, len(v['tex'].encode('utf-8')), 'akashic'])
    heads.append(v['tex'])
    ak['id'].append(v['id']); ak['t'].append(v['t']); ak['cap'].append(capn); ak['nodo'].append(nd['p']); ak['nc'].append(len(v['p'])); ak['img'].append(v['img'])
tmp = OUT + '.tmp'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(os.path.join(tmp, 'p')); os.makedirs(os.path.join(tmp, 'd'))
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')); nterm = 0
for s, table in enumerate(postings):
    nterm += len(table); enc = {}
    for t in sorted(table):
        lst, prev, row = table[t], 0, []
        for k in range(0, len(lst), 2): row.append(lst[k] - prev); row.append(lst[k + 1]); prev = lst[k]
        enc[t] = row
    open(os.path.join(tmp, 'p', '%02x.json' % s), 'w', encoding='utf-8').write(dump(enc))
for c in range(0, len(heads), bs.DOC_CHUNK):
    open(os.path.join(tmp, 'd', '%d.json' % (c // bs.DOC_CHUNK)), 'w', encoding='utf-8').write(dump(heads[c:c + bs.DOC_CHUNK]))
meta = dict(format=bs.FORMAT, name='アカシックレコード', repo='', branch='', blob='', raw='', site='', built=time.strftime('%Y-%m-%d', time.gmtime()),
            shards=bs.SHARDS, chunk=bs.DOC_CHUNK, n=len(docs), avgdl=round(total / max(1, len(docs)), 2), terms=nterm, akashic=ak, docs=docs)
try:
    old = json.load(open(os.path.join(OUT, 'meta.json'), encoding='utf-8'))
    if dict(old, built='') == dict(json.loads(dump(meta)), built=''): meta['built'] = old['built']
except Exception: pass
open(os.path.join(tmp, 'meta.json'), 'w', encoding='utf-8').write(dump(meta))
shutil.rmtree(OUT, ignore_errors=True); os.replace(tmp, OUT)
sz = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fn in os.walk(OUT) for f in fn)
print('アカシックの索引: %d 文書、%d 語、%.1f KB → %s' % (len(docs), nterm, sz / 1e3, OUT))
