#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
アカシックレコード (タプル型百科事典) の元になる方程式を取り出す
  使い方: python estrai.py <tuplenetwork のリポジトリ> <Bada のリポジトリ> <出す json> [取る数 = 2111]

  tuplenetwork には論文の PDF だけがあり、数式は PDF からは正しく読めない (pdftotext では、分数や積分が崩れる)。
  同じ名前の TeX の原稿が Bada のリポジトリにある (Kauffman_omega/reports・sokudoku/reports・system_lang/reports ほか)。それで:
    1. tuplenetwork の全部のブランチ (main・pdf・exceedpdf・altmisypdf・origin・claude/add-badaufo-os-paper) の PDF の名前を集める
    2. Bada の TeX の原稿のうち、名前 (拡張子の前) が同じものを、その論文の原稿とする (同じ名前がいくつもあれば、いちばん大きいファイル)
    3. 原稿から、別行立ての数式 (equation・align・eqnarray・gather・multline・displaymath・\\[ \\]・$$ $$) を取り出す。align などは \\\\ で行に分ける
    4. ならす: \\label・\\nonumber・\\tag・行末の句読点・揃えの & を外し、空白を 1 つに
    5. 「=」を 1 つ以上持つもの (方程式) だけを残して、同じ式を 1 つにまとめる (どの論文に出るかは、全部覚える)
    6. 並べる: 多くの論文に出る式が先。同じなら、初めに出た順。上から <取る数> 個を取る
  できるタプル: (番号, 左辺, 右辺, 式の全体, 出てくる論文, 論文の数, 概念, 章)
"""
import sys, os, re, json, subprocess, collections
TN, BADA, OUT = sys.argv[1:4]; QUANTI = int(sys.argv[4]) if len(sys.argv) > 4 else 2111
RAMI = ['main', 'pdf', 'exceedpdf', 'altmisypdf', 'origin', 'claude/add-badaufo-os-paper']
def git(d, *a): return subprocess.run(['git', '-C', d, '-c', 'core.quotepath=off'] + list(a), capture_output=True, text=True).stdout
pdf = collections.OrderedDict()                                     # 論文の名前 -> [ブランチ/道]
for r in RAMI:
    subprocess.run(['git', '-C', TN, 'fetch', '-q', '--depth=1', 'origin', r])
    for f in git(TN, 'ls-tree', '-r', '--name-only', 'FETCH_HEAD').split('\n'):
        if f.lower().endswith('.pdf'): pdf.setdefault(os.path.splitext(os.path.basename(f))[0], []).append(r + ':' + f)
tex = collections.defaultdict(list)
for f in git(BADA, 'ls-files').split('\n'):
    if f.lower().endswith('.tex') and 'site-packages' not in f: tex[os.path.splitext(os.path.basename(f))[0]].append(f)
AMB = r'equation\*?|align\*?|eqnarray\*?|gather\*?|multline\*?|displaymath|flalign\*?|alignat\*?'
PAT = re.compile(r'\\begin\{(' + AMB + r')\}(?:\{\d+\})?(.*?)\\end\{\1\}|\\\[(.*?)\\\]|\$\$(.*?)\$\$', re.S)
def liscia(s):
    s = re.sub(r'(?<!\\)%.*', '', s); s = re.sub(r'\\(label|tag)\{[^}]*\}', '', s); s = re.sub(r'\\(nonumber|notag|displaystyle)\b', '', s)
    s = s.replace('&', ' '); s = re.sub(r'\s+', ' ', s).strip(); s = re.sub(r'[\s,.;:]+$', '', s); s = re.sub(r'^[\s,.;:]+', '', s); return s
def equilibrato(s):
    d = 0
    for i, c in enumerate(s):
        if c in '{}' and (i == 0 or s[i - 1] != '\\'): d += 1 if c == '{' else -1
        if d < 0: return False
    return d == 0 and len(re.findall(r'\\left\b', s)) == len(re.findall(r'\\right\b', s)) and len(re.findall(r'\\begin\{', s)) == len(re.findall(r'\\end\{', s))
def formule(t):
    for m in PAT.finditer(t):
        corpo = next(g for g in (m.group(2), m.group(3), m.group(4)) if g is not None)
        pezzi = [corpo] if re.search(r'\\begin\{', corpo) else re.split(r'\\\\(?:\[[^\]]*\])?', corpo)   # 中に行列などがあれば、分けない
        for p in pezzi:
            p = liscia(p)
            if len(p) >= 5 and '=' in p and equilibrato(p) and len(p) <= 600: yield p
voce = collections.OrderedDict(); ordine = 0; usati = []
for nome in sorted(pdf, key=lambda n: (0 if any(p.startswith('main:') for p in pdf[n]) else 1, n)):   # main の論文が先
    if nome not in tex: continue
    f = max(tex[nome], key=lambda x: os.path.getsize(os.path.join(BADA, x))); usati.append((nome, f))
    for e in formule(open(os.path.join(BADA, f), encoding='utf-8', errors='ignore').read()):
        v = voce.get(e)
        if v is None: v = voce[e] = dict(tex=e, carte=[], primo=ordine); ordine += 1
        if nome not in v['carte']: v['carte'].append(nome)
CONC = [('zeta', r'\\zeta|\\eta\b|\\prod|Euler|\\pi\s*\('), ('gamma', r'\\Gamma|\\gamma|\\beta|\\Beta|B\('), ('integrale', r'\\int|\\iint|\\iiint|\\oint'), ('derivata', r'\\partial|\\frac\{d|\\nabla|\\dot|\\prime|\^\{\\prime|\'|\\Box|\\square|\\bigtriangleup|\\Delta'),
        ('somma', r'\\sum|\\bigoplus|\\oplus|\\bigotimes|\\otimes|\\bigcup|\\cup|\\cap'), ('tensore', r'_\{[a-z\\]+\s*[a-z\\]+\}|\^\{\\mu|\\mu\\nu|R_\{|g_\{|T\^\{|\\Lambda'), ('esponente', r'\\log|\\ln|\\exp|e\^|\\lim'), ('trigono', r'\\sin|\\cos|\\tan|\\theta|e\^\{i'),
        ('quanto', r'\\hbar|\\psi|\\Psi|\\rangle|\\langle|\\hat|h\\nu|\\nu'), ('entropia', r'entropy|\\log\s*x|S\s*=|\\mathcal\{S\}|kT|k_B'), ('insieme', r'\\in\b|\\subset|\\cong|\\equiv|\\forall|\\exists|\\to|\\rightarrow|\\mapsto|\\ker|\\mathrm\{Im\}|\\hom'),
        ('varieta', r'M\^|\\mathcal\{M\}|\\mathbb|manifold|\\chi|\\omega|\\Omega|\\wedge|D\^'), ('radice', r'\\sqrt|\\pi|\\frac\{1\}'), ('matrice', r'matrix|\\begin\{array|\\det|\\mathrm\{tr\}|\\Tr|\\binom'), ('chimica', r'\\chemfig|\\ce\{|CH_|OH|NH_|\\rm\s*[A-Z][a-z]?_'), ('nodo', r'knot|Jones|\\bigcirc|\\circ|\\odot|\\ast|\\star|\\nabla_i\\nabla_j|V_K|braid')]
NOMI_J = dict(zeta='ゼータ・オイラー積', gamma='ガンマ・ベータ', integrale='積分', derivata='微分・作用素', somma='総和・直和', tensore='テンソル・添字', esponente='指数・対数・極限', trigono='三角・位相', quanto='量子', entropia='エントロピー',
              insieme='写像・集合・同型', varieta='多様体・形式', radice='根号・円周率', matrice='行列', chimica='化学', nodo='結び目・合成')
def concetti(e): return [k for k, p in CONC if re.search(p, e)]
tutte = sorted(voce.values(), key=lambda v: (-len(v['carte']), v['primo']))
scelte = tutte[:QUANTI]
freq = collections.Counter(k for v in tutte for k in concetti(v['tex']))            # 章: その式の概念のうち、全体でいちばん珍しいもの (よくある「微分」ばかりにならないように)
out = []
for i, v in enumerate(scelte):
    e = v['tex']; k = concetti(e); cap = min(k, key=lambda c: freq[c]) if k else 'altro'; j = e.find('=')
    out.append(dict(id=i + 1, sx=e[:j].strip(), dx=e[j + 1:].strip(), tex=e, carte=v['carte'], n_carte=len(v['carte']), concetti=k, capitolo=cap))
json.dump(dict(fonte='masaaki-avnturle/tuplenetwork (PDF の名前) + masaaki-avnturle/Bada (TeX の原稿)', rami=RAMI, pdf=len(pdf), con_tex=len(usati), trovate=len(tutte), prese=len(out),
               concetti=[dict(k=k, nome=NOMI_J[k], n=freq[k]) for k, _ in CONC] + [dict(k='altro', nome='その他', n=sum(1 for v in tutte if not concetti(v['tex'])))],
               carte=[dict(nome=n, tex=f, pdf=pdf[n]) for n, f in usati], voci=out), open(OUT, 'w'), ensure_ascii=False)
print('PDF の名前 %d、TeX の原稿がある論文 %d、方程式 (重複なし) %d、取った数 %d' % (len(pdf), len(usati), len(tutte), len(out)))
print('取った式の、論文の数: 最大 %d、1 つの論文だけ %d 個' % (out[0]['n_carte'], sum(1 for o in out if o['n_carte'] == 1)))
print('章:', collections.Counter(o['capitolo'] for o in out).most_common())
