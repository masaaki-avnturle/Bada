#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
方程式のタプルから、Bada のプログラム bada/akashic_*.bada を作り、Bada の CLI (擬似量子の実行系) で動かして、答えをタプルに書き戻す
  使い方: python genera_bada.py <estrai.py の json> <Bada のリポジトリ> <出す json>

  1. Bada knot (結び目): 方程式 1 つを、3 本の紐の組み紐の言葉にする。式の中の演算を、出てくる順に、初めの 7 つまで読む:
       s1+  積分・総和・総乗 (\\int \\sum \\prod \\bigoplus …)        s1-  微分・作用素 (\\partial \\nabla \\square \\Delta、d \\over …)
       s2+  函数 (\\log \\exp \\sin \\cos \\zeta \\Gamma \\beta …)      s2-  積・合成・写像 (\\otimes \\oplus \\cdot \\times \\circ \\to …)
     組み紐を閉じた結び目 (絡み目) の図式の、Kauffman の括弧式 <D>(A) を、A = 1.2 で計算する。計算は Bada (bada_gui_ide/examples/zone.bada の kauffman を、そのまま使う)。
     ひねりの数 w で整えた値 f = (-A^3)^(-w) <D> は、図式の描き方によらない量 (Jones 多項式を 1 点で量ったもの)。
     これは、式の形 (演算の並び) に付けた目印で、式の意味を表すものではない。
  2. 擬似量子の番地: 12 量子ビットのレジスタ (2^12 = 4096 の番地) に、番号の 2 進の桁を X ゲートで書いて、測る。番号の番地の確率が 1 になることを、全部のタプルで確かめる。
     全部の量子ビットに H を掛けると、4096 の番地が同じ重さ (1/4096) で重なる。記録のある番地に当たる確率は、タプルの数 / 4096。
     擬似量子の実行系は、ふつうの計算機の上の状態ベクトルのシミュレータ。出る数字は、ふつうの計算と同じ値。
  3. タプル空間: タプル 1 つずつを [番号, 章の番号, 論文の数, 結び目の番号] として、Bada のタプル空間に書く (>> tuplespace)。
  同じ括弧式を、この台本でも計算して、Bada の答えと比べる (合わなければ止まる)。
"""
import sys, os, re, json, subprocess
SRC, BADA, OUT = sys.argv[1:4]; QUI = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(SRC)); V = D['voci']
A0 = 1.2; MAXX = 7
GEN = [(1, +1, r'\\(?:var)?i*o?i*nt\b|\\variiint|\\variint|\\magicint|\\sum|\\prod|\\bigoplus|\\bigotimes|\\bigcup|\\lim'),
       (1, -1, r'\\partial|\\nabla|\\square|\\Box|\\Delta|\\bigtriangleup|d\s*\\over|\\frac\{d|\\prime|\\dot'),
       (2, +1, r'\\log|\\ln|\\exp|e\^|\\sin|\\cos|\\tan|\\zeta|\\Gamma|\\beta|\\sqrt|\\pi\s*\('),
       (2, -1, r'\\otimes|\\oplus|\\cdot|\\times|\\circ|\\to\b|\\rightarrow|\\wedge|\\vee|\\cong|\\ll')]
PAT = re.compile('|'.join('(%s)' % g[2] for g in GEN))
def parola(tex):
    w = []
    for m in PAT.finditer(tex):
        g = GEN[m.lastindex - 1]; w.append(g[0] * g[1])
        if len(w) == MAXX: break
    return tuple(w)
def figura(w):                                                       # 組み紐を閉じた図式: 交点ごとに [番号, e0, e1, e2, e3, 符号]。e0 は下をくぐって入る辺、そこから反時計回り
    if not w: return []
    pos = sorted({p for g in w for p in (abs(g), abs(g) + 1)}); cur = {p: i for i, p in enumerate(pos)}; ini = dict(cur); nx = len(pos); X = []
    for k, g in enumerate(w):
        i = abs(g); a, b = cur[i], cur[i + 1]; c, d = nx, nx + 1; nx += 2
        X.append([k] + ([b, d, c, a] if g > 0 else [a, b, d, c]) + [1 if g > 0 else -1]); cur[i], cur[i + 1] = c, d
    ren = {cur[p]: ini[p] for p in pos}                                # 閉じる: 上の端を、下の端につなぐ
    X = [[x[0]] + [ren.get(e, e) for e in x[1:5]] + [x[5]] for x in X]
    lab = sorted({e for x in X for e in x[1:5]}); m = {e: i for i, e in enumerate(lab)}
    return [[x[0]] + [m[e] for e in x[1:5]] + [x[5]] for x in X]
def kauffman(cross, A):                                              # zone.bada の kauffman と同じ数え方 (検算用)
    n = len(cross)
    if n == 0: return 1.0
    U = max(e for x in cross for e in x[1:5]) + 1; d = -A * A - 1.0 / (A * A); s = 0.0
    for st in range(1 << n):
        par = list(range(U))
        def find(x):
            while par[x] != x: x = par[x]
            return x
        a = 0
        for i, x in enumerate(cross):
            e0, e1, e2, e3 = x[1:5]
            if not (st >> i) & 1: pr = ((e0, e1), (e2, e3)); a += 1
            else: pr = ((e1, e2), (e3, e0))
            for u, v in pr:
                ru, rv = find(u), find(v)
                if ru != rv: par[ru] = rv
        loops = len({find(u) for u in range(U)}); s += A ** (a - (n - a)) * d ** (loops - 1)
    return s
assert abs(kauffman(figura((1, 1, 1)), A0) - (A0 ** -7 - A0 ** -3 - A0 ** 5)) < 1e-9 or abs(kauffman(figura((1, 1, 1)), A0) - (A0 ** 7 - A0 ** 3 - A0 ** -5)) < 1e-9   # 三葉結び目の括弧式
assert abs(kauffman(figura((1,)), A0) - (-A0 ** 3)) < 1e-9 or abs(kauffman(figura((1,)), A0) - (-A0 ** -3)) < 1e-9                                          # ひねり 1 つの輪
parole = []; idx = {}
for v in V:
    w = parola(v['tex'])
    if w not in idx: idx[w] = len(parole); parole.append(w)
    v['_w'] = idx[w]
CAP = [c['k'] for c in D['concetti']]
zone = open(os.path.join(BADA, 'bada_gui_ide/examples/zone.bada'), encoding='utf-8').read().split('\n')
a = next(i for i, l in enumerate(zone) if l.startswith('def ipow(')); b = next(i for i, l in enumerate(zone) if l.startswith('# derive a zone key'))
TESTA = ['# ============================================================', '# アカシックレコード (タプル型百科事典) の計算。genera_bada.py が作ったプログラム (手では書いていない)',
         '#   動かし方: node ../../bada_gui_ide/cli/bada-cli.js run <このファイル>', '#   Bada の実行系は、プログラム 1 本を 2000 万手までで止める。それで、何本かに分けてある', '# ============================================================', '']
FUNZ = ['# kauffman・ipow・uf_find は、bada_gui_ide/examples/zone.bada から写したもの'] + zone[a:b]
progr = []                                                          # (名前, 行)
costo = lambda w: (1 << len(w)) * (len(w) * 60 + 120) + 500         # 手数の見積もり
blocco = []; c = 0; blocchi = []
for i, w in enumerate(parole):
    if blocco and c + costo(w) > 5e6: blocchi.append(blocco); blocco = []; c = 0
    blocco.append(i); c += costo(w)
blocchi.append(blocco)
for n, bl in enumerate(blocchi):
    P = TESTA + ['# 1. Bada knot: 組み紐の言葉 %d 通りのうち、%d 番から %d 番の、Kauffman の括弧式 (A = %s)' % (len(parole), bl[0], bl[-1], A0), ''] + FUNZ + ['', 'A := %s' % A0]
    for i in bl:
        P += ['k%d := %s' % (i, json.dumps(figura(parole[i])).replace(' ', '')), 'v := kauffman(k%d, A)' % i, 'print("@K", %d, v, v * 10000000000)' % i]   # print は小数 5 桁まで。10^10 倍した値も出して、15 桁まで読む
    progr.append(('nodi_%02d' % (n + 1), P))
progr.append(('quanto', TESTA + ['# 2. 擬似量子の番地: 12 量子ビットのレジスタに、%d 個の番号を 1 つずつ書いて測る。そのあと、全部の番地の重ね合わせ' % len(V), '',
      'def scrivi(n) {', '    q := qubit(12)', '    r := n', '    b := 0', '    while (b < 12) {', '        if (r % 2 == 1) { q := X(q, b) }', '        r := (r - r % 2) / 2', '        b := b + 1', '    }',
      '    m := Measure(q)', '    return m[n]', '}', 'giusti := 0', 'n := 1', 'while (n <= %d) {' % len(V), '    if (scrivi(n) == 1) { giusti := giusti + 1 }', '    n := n + 1', '}', 'print("@Q", giusti)',
      'tutti := qubit(12)', 'b := 0', 'while (b < 12) {', '    tutti := H(tutti, b)', '    b := b + 1', '}', 'm := Measure(tutti)', 'occ := 0.0', 'n := 1', 'while (n <= %d) {' % len(V), '    occ := occ + m[n]', '    n := n + 1', '}', 'print("@H", m[1] * 4096, occ * 4096)']))
P = TESTA + ['# 3. タプル空間: %d 個のタプル [番号, 章の番号, 論文の数, 結び目の番号] を書く' % len(V), '# (行の頭が [ の文は、前の行の添字として読まれるので、いちど名前に結ぶ)', '', 'prima := len(tuplespace)']
for v in V: P += ['t := [%d,%d,%d,%d]' % (v['id'], CAP.index(v['capitolo']), v['n_carte'], v['_w']), 't >> tuplespace']
progr.append(('tuple', P + ['print("@T", len(tuplespace) - prima)']))
os.makedirs(os.path.join(QUI, 'bada'), exist_ok=True); out = ''
for nome, P in progr:
    f = os.path.join(QUI, 'bada', 'akashic_%s.bada' % nome); open(f, 'w', encoding='utf-8').write('\n'.join(P) + '\n')
    r = subprocess.run(['node', os.path.join(BADA, 'bada_gui_ide/cli/bada-cli.js'), 'run', f], capture_output=True, text=True)
    assert r.returncode == 0 and 'error' not in (r.stdout + r.stderr), (nome, (r.stdout + r.stderr)[-400:]); out += '== %s ==\n' % nome + r.stdout
open(os.path.join(QUI, 'bada', 'akashic.out'), 'w', encoding='utf-8').write(out)
K = {}; Q = Hh = T = None
for l in out.split('\n'):
    f = l.split()
    if f[:1] == ['@K']: K[int(f[1])] = (float(f[2]), float(f[3]))
    elif f[:1] == ['@Q']: Q = int(float(f[1]))
    elif f[:1] == ['@H']: Hh = (float(f[1]), float(f[2]))
    elif f[:1] == ['@T']: T = int(float(f[1]))
assert len(K) == len(parole), (len(K), len(parole), out[-600:])
def confronta(i, w):                                                 # Bada は、値と、その 10^10 倍を、小数 5 桁で出す。後の方から 15 桁の値を読んで比べる
    v = kauffman(figura(w), A0); return abs(K[i][1] / 1e10 - v) / max(1.0, abs(v))
err = max(confronta(i, w) for i, w in enumerate(parole)); assert err < 1e-12, err          # 検算: Bada の答えと、この台本の計算
assert Q == len(V) and T == len(V) and abs(Hh[0] - 1.0) < 1e-4 and abs(Hh[1] - len(V)) < 1e-3, (Q, T, Hh)
S = lambda g: ('s%d' % abs(g)) + ('' if g > 0 else "'")
nodi = []
for i, w in enumerate(parole):
    wr = sum(1 if g > 0 else -1 for g in w); kv = K[i][1] / 1e10; f = (-A0 ** 3) ** (-wr) * kv                      # Bada の出した値を使う
    nodi.append(dict(i=i, parola=' '.join(S(g) for g in w) or '(輪)', incroci=len(w), torsione=wr, staffa=kv, f=f, n=sum(1 for v in V if v['_w'] == i)))
for v in V: v['nodo'] = v.pop('_w'); v['indirizzo'] = format(v['id'], '012b')
D['nodi'] = nodi; D['bada'] = dict(A=A0, parole=len(parole), indirizzi_giusti=Q, tuple_scritte=T, p_uno=Hh[0] / 4096.0, p_occupato=Hh[1] / 4096.0, errore_kauffman=err, programmi=[n for n, _ in progr])
json.dump(D, open(OUT, 'w'), ensure_ascii=False)
print('組み紐の言葉 %d 通り。Bada と Python の括弧式の差 %.1e。番地が合ったタプル %d、タプル空間に書いた数 %d、重ね合わせで記録に当たる確率 %.4f、プログラム %d 本' % (len(parole), err, Q, T, Hh[1] / 4096.0, len(progr)))
print('多い結び目:', [(n['parola'], n['n'], round(n['f'], 4)) for n in sorted(nodi, key=lambda n: -n['n'])[:8]])
