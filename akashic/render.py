#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
方程式を 1 つずつ、LaTeX で絵 (PNG) にする
  使い方: python render.py <タプルの json> <Bada のリポジトリ> <絵を置くフォルダ>   (pdflatex と pdftoppm が要る)
  原稿の前書きにある独自の命令 (\\timebow・\\secproduct・\\variiint …。\\newcommand の定義) を集めて、いちばん多く使われている定義を前書きに入れる。
  100 個ずつ 1 つの文書にして (preview で、1 つの式が 1 ページ)、pdflatex で組む。誤りの出た束は、1 つずつ組み直して、どの式かを確かめる。
  誤りの出た式は、絵にしない (動画と検索では、TeX の文字のまま出す)。絵は、黒い字・白い地・余白を切ったもの。記録は <フォルダ>/render.json
"""
import sys, os, re, json, subprocess, collections, shutil, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
SRC, BADA, OUT = sys.argv[1:4]; D = json.load(open(SRC)); V = D['voci']; os.makedirs(OUT, exist_ok=True)
def blocco(t, i):                                                   # i から始まる \newcommand{...}[n]{...} の全体 (波かっこを数える)
    j = t.index('{', i); n = 0; gruppi = 0; k = j
    while k < len(t):
        c = t[k]
        if c == '{' and t[k - 1] != '\\': n += 1
        elif c == '}' and t[k - 1] != '\\':
            n -= 1
            if n == 0:
                gruppi += 1; m = re.match(r'\s*(\[[^\]]*\]\s*)*\{', t[k + 1:])
                if gruppi >= 2 or not m: return t[i:k + 1] if gruppi >= 2 else None
                k += m.end(); n = 1
        k += 1
    return None
defs = collections.defaultdict(collections.Counter)
for c in D['carte']:
    pre = open(os.path.join(BADA, c['tex']), encoding='utf-8', errors='ignore').read()                  # 定義は、\\begin{document} のあとに書かれていることもある。原稿の全体を見る
    for m in re.finditer(r'\\newcommand\*?\s*\{\\([A-Za-z]+)\}', pre):
        b = blocco(pre, m.start())
        if b: defs[m.group(1)][re.sub(r'%.*', '', b)] += 1
usate = {c for v in V for c in re.findall(r'\\([A-Za-z]+)', v['tex'])}
MACRO = []
for _ in range(3):                                                  # 定義の中で使う命令の定義も入れる
    for nome in sorted(defs):
        d = defs[nome].most_common(1)[0][0]
        if nome in usate and d not in MACRO: MACRO.append(d); usate |= set(re.findall(r'\\([A-Za-z]+)', d))
PRE = '\\documentclass[10pt]{article}\n\\usepackage{amsmath}\n\\usepackage{amssymb}\n\\usepackage{graphicx}\n%s\\usepackage[active,tightpage]{preview}\n\\setlength\\PreviewBorder{3pt}\n%s\n\\begin{document}\n'
def documento(ids, chem):
    s = PRE % ('\\usepackage{chemfig}\n' if chem else '', '\n'.join(m.replace('\\newcommand', '\\providecommand', 1) for m in MACRO))
    for i in ids:
        e = V[i]['tex']; e = ('{}' + e) if re.match(r'\s*[=<>+\-\\]', e) and e.lstrip().startswith('=') else e
        s += '\\begin{preview}$\\displaystyle %s$\\end{preview}\n' % e
    return s + '\\end{document}\n'
def componi(ids):
    """ids を 1 つの文書で組む。返す: (ページの数, 誤りの数, 仕事のフォルダ)"""
    d = tempfile.mkdtemp(prefix='ak_'); chem = any('chemfig' in V[i]['tex'] for i in ids)
    open(os.path.join(d, 'a.tex'), 'w', encoding='utf-8').write(documento(ids, chem))
    try: subprocess.run(['pdflatex', '-interaction=nonstopmode', '-halt-on-error' if False else '-file-line-error', 'a.tex'], cwd=d, capture_output=True, timeout=300)
    except subprocess.TimeoutExpired: return 0, 99, d
    log = open(os.path.join(d, 'a.log'), encoding='latin-1').read() if os.path.exists(os.path.join(d, 'a.log')) else '!'
    err = len(re.findall(r'^(?:!|.*:\d+: )', log, re.M)); m = re.search(r'Output written on a\.pdf \((\d+) page', log)
    return (int(m.group(1)) if m else 0), err, d
def salva(d, ids):
    subprocess.run(['pdftoppm', '-r', '300', '-gray', '-png', 'a.pdf', 'p'], cwd=d, capture_output=True)
    fs = sorted(f for f in os.listdir(d) if f.startswith('p-') and f.endswith('.png'))
    for f, i in zip(fs, ids):
        im = Image.open(os.path.join(d, f)).convert('L'); bb = ImageOps.invert(im).point(lambda p: 255 if p > 8 else 0).getbbox()
        if bb is None: return False
        im.crop((max(bb[0] - 6, 0), max(bb[1] - 6, 0), min(bb[2] + 6, im.width), min(bb[3] + 6, im.height))).save(os.path.join(OUT, '%04d.png' % V[i]['id']), optimize=True)
    return len(fs) == len(ids)
def lavora(ids):
    n, err, d = componi(ids); res = {}
    if n == len(ids) and err == 0 and salva(d, ids): res = {i: True for i in ids}
    elif len(ids) == 1: res = {ids[0]: False}
    else:
        for i in ids: res.update(lavora([i]))
    shutil.rmtree(d, ignore_errors=True); return res
gruppi = [list(range(a, min(a + 100, len(V)))) for a in range(0, len(V), 100)]
ok = {}
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(lavora, gruppi): ok.update(r)
buone = sorted(V[i]['id'] for i in ok if ok[i]); male = sorted(V[i]['id'] for i in ok if not ok[i])
json.dump(dict(macro=[re.match(r'\\newcommand\*?\s*\{\\([A-Za-z]+)\}', m).group(1) for m in MACRO], buone=len(buone), male=male), open(os.path.join(OUT, 'render.json'), 'w'))
print('独自の命令 %d 個。絵にできた式 %d、できなかった式 %d' % (len(MACRO), len(buone), len(male)))
