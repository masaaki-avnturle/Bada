/*
 * engine-test.js — Bada 結 (結び目代数シミュレータ) のエンジン単体テスト (Node で実行)
 *
 *   node bada_knot/tools/engine-test.js
 *
 * index.html のインライン <script> を抜き出し、DOM なしで純ロジック部分を検証します:
 *   1. 有理数・ローラン多項式・グレブナー基底
 *   2. 行列 (行列式・階数・逆行列)・スミス標準形・加群
 *   3. Fox 微分と Burau 行列
 *   4. 結び目表: Alexander 多項式と行列式が文献の値に一致する
 *   5. 【不変量】切る: スケイン関係式 ⟨K⟩ = A⟨K_A⟩ + A⁻¹⟨K_B⟩ と Conway 型の関係式
 *   6. 【不変量】解く: Reidemeister 移動の前後で Jones 多項式と成分数が変わらない
 *   7. 【不変量】融合: V(K # K') = V(K)·V(K'), 着色加群は直和
 *   8. 微分: V(1) = 1, V'(1) = 0, V''(1) = −3∇''(1)
 *   9. 積分: Gauss の絡み目積分 = 交点から数えた絡み数
 *  10. 擬似量子レジスタ: Yang–Baxter 方程式と 量子トレース = 状態和
 *  11. 紐算 (四則)
 *  12. Bada 結 インタプリタ (<- / -< / >- ・クラス・分岐文・エラー)
 *  13. サンプルプログラム全件と図形出力
 *  14. Penrose の絵記号 (縮約・四則・ε・微分の輪・積分・結び目のテンソル網)
 *  15. 比較オブジェクト <=> と分岐
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const m = src.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no inline <script> in index.html"); process.exit(1); }
const sandbox = { console, Math, BigInt };
vm.createContext(sandbox);
vm.runInContext(m[1], sandbox, { filename: "index.html<script>" });
const E = sandbox.BadaKnot;
if (!E) { console.error("BadaKnot export missing"); process.exit(1); }

let pass = 0, fail = 0;
function ok(cond, label){ if (cond) pass++; else { fail++; console.log("  ✘ " + label); } }
function eq(a, b, label){ ok(a === b, label + "  (期待 " + JSON.stringify(b) + ", 実際 " + JSON.stringify(a) + ")"); }
function section(t){ console.log("── " + t); }
function run(code){ return E.runBada(code); }
function texts(code){ return run(code).map(o => (o.t === "err" ? "ERR " : "") + (o.t === "svg" ? "<svg>" : o.s)); }
function last(code){ const t = texts(code); return t[t.length - 1]; }
const K = name => E.knotByName(name);
const S = p => E.pStr(p);

section("1. 有理数・多項式・グレブナー基底");
eq(last("1/3 + 1/6"), "1/2", "有理数の和");
eq(last("(2/3)^-2"), "9/4", "負べき");
eq(last("17 % 5"), "2", "剰余");
eq(last("0.25 * 8"), "2", "小数は有理数として厳密");
eq(last("(t^2 - 1) / (t - 1)"), "t + 1", "多項式の割り算");
eq(last("(A + A^-1)^2"), "A^2 + 2 + A^-2", "ローラン多項式");
eq(last("diff(t^3 - 2*t + t^-1, t)"), "3*t^2 - 2 - t^-2", "微分");
eq(last("integ(3*t^2 - 2, t)"), "t^3 - 2*t", "不定積分");
eq(last("integ(t^2, t, 0, 3)"), "9", "定積分");
eq(last("subst(t^2 + 1, t, 1/2)"), "5/4", "代入");
eq(last("gcd(t^2 - 1, t^2 - 2*t + 1)"), "t - 1", "gcd");
eq(last("divmod(t^3 + 1, t - 1)"), "[t^2 + t + 1, 2]", "商と余り");
ok(/割り切れません/.test(last("(t^2 + 1) / (t - 1)")), "割り切れない割り算はエラー");
ok(/0 で割る/.test(last("1 / 0")), "ゼロ除算はエラー");
eq(last("ring x, y, z order lp\nstd(ideal(x^2 + y^2 + z^2 - 1, x^2 + z^2 - y, x - z))"), "[z^4 + (1/2)*z^2 - 1/4, y - 2*z^2, x - z]", "グレブナー基底 (lp)");
eq(last("ring x, y order dp\nstd([x^2 - y, x*y - 1])"), "[y^2 - x, x*y - 1, x^2 - y]", "グレブナー基底 (dp)");
eq(last("ring x, y order lp\nG <- std([x^2 + y^2 - 1, x - y])\nreduce(x^4, G)"), "1/4", "イデアルを法とした簡約");
eq(last("ring x, y order lp\nG <- std([x*y - 1, x^2 - y])\nreduce((x*y - 1) * (x + 7) + (x^2 - y) * y, G)"), "0", "イデアルの元は 0 に簡約");

section("2. 行列・スミス標準形・加群");
eq(last("det(matrix([[1, 2], [3, 4]]))"), "-2", "数値行列式");
eq(last("ring x, y, z\ndet(matrix([[x, 1, 0], [0, y, 1], [1, 0, z]]))"), "x*y*z + 1", "多項式行列式 (Bareiss)");
eq(last("rank(matrix([[1, 2, 3], [2, 4, 6], [1, 0, 1]]))"), "2", "階数");
eq(last("M <- matrix([[2, 1], [1, 1]])\nM * inverse(M) == eye(2)"), "true", "逆行列");
eq(last("M <- matrix([[t, 1], [0, t^-1]])\ndet(M)"), "1", "ローラン多項式行列の行列式");
ok(/単元でない/.test(last("inverse(matrix([[2, 0], [0, 1]]) * t + eye(2))")), "行列式が単元でなければ逆行列なし");
eq(last("smith(matrix([[2, 4, 4], [-6, 6, 12], [10, -4, -16]]))"), "[2, 6, 12]", "スミス標準形");
eq(last("module(matrix([[2, 0], [0, 0]]))"), "ℤ ⊕ ℤ/2", "有限表示加群の分類");
eq(last("invariants(module(matrix([[4, 0, 0], [0, 6, 0]])))"), "[1, [2, 12]]", "不変因子");
eq(last("matrix([[1]]) >- matrix([[2]]) == matrix([[1, 0], [0, 2]])"), "true", ">- は行列の直和");
eq(last("trace(matrix([[1, 2], [3, 4]]) ^ 2)"), "29", "行列のべきとトレース");

section("3. Fox 微分と Burau 行列");
eq(last('fox("a b a^-1 b^-1", "a")'), "1 - a*b*a^-1", "Fox 微分 ∂[a,b]/∂a");
eq(last('fox("a b a^-1 b^-1", "b")'), "a - a*b*a^-1*b^-1", "Fox 微分 ∂[a,b]/∂b");
eq(last('abel(fox("a b a^-1", "a"))'), "-t + 1", "可換化");
eq(last('fox("x x x", "x")'), "1 + x + x*x", "∂x³/∂x = 1 + x + x²");
eq(last('burau(braid(2, [1])) == matrix([[1 - t, t], [1, 0]])'), "true", "Burau 生成元");
eq(last('B <- burau(braid(3, [1, 2, 1]))\nB == burau(braid(3, [2, 1, 2]))'), "true", "Burau 表現は組みひも関係式を保つ");
eq(last('burau(braid(3, [1, -1, 2, -2])) == eye(3)'), "true", "σσ⁻¹ = 1");

section("4. 結び目表 (Alexander 多項式・行列式・成分数)");
const TABLE = {
  "0_1": ["1", "1"], "3_1": ["t^2 - t + 1", "3"], "4_1": ["t^2 - 3*t + 1", "5"],
  "5_1": ["t^4 - t^3 + t^2 - t + 1", "5"], "5_2": ["2*t^2 - 3*t + 2", "7"],
  "6_1": ["2*t^2 - 5*t + 2", "9"], "6_2": ["t^4 - 3*t^3 + 3*t^2 - 3*t + 1", "11"], "6_3": ["t^4 - 3*t^3 + 5*t^2 - 3*t + 1", "13"],
  "7_1": ["t^6 - t^5 + t^4 - t^3 + t^2 - t + 1", "7"], "7_2": ["3*t^2 - 5*t + 3", "11"],
  "7_3": ["2*t^4 - 3*t^3 + 3*t^2 - 3*t + 2", "13"], "7_4": ["4*t^2 - 7*t + 4", "15"],
  "7_5": ["2*t^4 - 4*t^3 + 5*t^2 - 4*t + 2", "17"], "7_6": ["t^4 - 5*t^3 + 7*t^2 - 5*t + 1", "19"],
  "7_7": ["t^4 - 5*t^3 + 9*t^2 - 5*t + 1", "21"]
};
Object.keys(TABLE).forEach(nm => {
  const k = K(nm);
  eq(S(E.alexander(k)), TABLE[nm][0], nm + " の Alexander 多項式");
  eq(E.knotDet(k).toString(), TABLE[nm][1], nm + " の行列式");
  eq(E.components(k), 1, nm + " は 1 成分");
});
eq(S(E.jones(K("3_1"))), "-t^4 + t^3 + t", "右手系三葉の Jones 多項式");
eq(S(E.jones(K("4_1"))), "t^2 - t + 1 - t^-1 + t^-2", "8 の字の Jones 多項式");
eq(S(E.jones(K("hopf"))), "-s^5 - s", "正ホップ絡み目の Jones 多項式 (s = √t)");
eq(S(E.bracket(K("unlink2"))), "-A^2 - A^-2", "⟨○○⟩ = δ");
eq(E.components(K("borromean")), 3, "ボロミアン環は 3 成分");
eq(E.components(K("whitehead")), 2, "ホワイトヘッド絡み目は 2 成分");
eq(last('jones(mirror(knot("3_1"))) == subst(jones(knot("3_1")), t, t^-1)'), "true", "鏡像の Jones は t ↔ t⁻¹");
eq(last('jones(knot("4_1")) == jones(mirror(knot("4_1")))'), "true", "8 の字は両手型");
eq(last('alexander(torus(2, 7)) == alexander(knot("7_1"))'), "true", "T(2,7) = 7_1");
eq(last('alexander(torus(3, 4))'), "t^6 - t^5 + t^3 - t + 1", "T(3,4) の Alexander 多項式");

section("5. 切る: スケイン関係式");
["3_1", "4_1", "5_2", "6_1", "borromean", "whitehead"].forEach(nm => {
  const k = K(nm), A = E.pVar("A"), Ai = E.pVar("A", -1);
  let all = true;
  for (let c = 1; c <= k.w.length; c++){
    const [a, b] = E.cutLanes(k, [c]);
    if (!E.pEq(E.bracket(k), E.pAdd(E.pMul(A, E.bracket(a)), E.pMul(Ai, E.bracket(b))))) all = false;
  }
  ok(all, nm + ": 全交点で ⟨K⟩ = A⟨K_A⟩ + A⁻¹⟨K_B⟩");
});
eq(last('K <- knot("5_2")\n(K -< [1, 3, 5] >- def(a, b) a end) == smooth(smooth(smooth(K, 5, "A"), 3, "A"), 1, "A")'), "true", "複数交点の分岐は 2^m レーン");
eq(last('len(knot("4_1") -< [1, 2, 3])'), "8", "3 交点を切ると 8 レーン");
eq(last('K <- knot("6_2")\nx <- skein3(K, 4)\nA^4 * jonesA(x[1]) - A^-4 * jonesA(x[2]) == (A^-2 - A^2) * jonesA(x[3])'), "true", "向き付きスケイン関係式 t⁻¹V₊ − tV₋ = (√t − 1/√t)V₀");
ok(/既に切って/.test(last('K <- smooth(knot("4_1"), 2, "A")\nK -< 2')), "切った箇所は二度切れない");
eq(last('bracket(drop(knot("hopf"), 1))'), "1", "ホップ絡み目から 1 成分抜くと自明");

section("6. 解く: Reidemeister 移動の不変性");
{
  let seed = 20240607, bad = 0, reduced = 0, total = 0;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let it = 0; it < 250; it++){
    const n = 2 + Math.floor(rnd() * 3), L = Math.floor(rnd() * 10), w = [];
    for (let i = 0; i < L; i++) w.push((1 + Math.floor(rnd() * (n - 1))) * (rnd() < 0.5 ? -1 : 1));
    const k = E.mkKnot(n, w), u = E.untie(k, 1500).knot; total++;
    if (!E.pEq(E.jonesA(k), E.jonesA(u)) || E.components(k) !== E.components(u)) bad++;
    if (u.w.length < L) reduced++;
  }
  eq(bad, 0, "乱数の組みひも 250 本: 解いても Jones と成分数が不変");
  ok(reduced > total / 2, "半数以上で交点が減る (" + reduced + "/" + total + ")");
  let bad2 = 0;
  for (let it = 0; it < 150; it++){
    const n = 2 + Math.floor(rnd() * 3), L = 1 + Math.floor(rnd() * 7), w = [];
    for (let i = 0; i < L; i++){ const g = 1 + Math.floor(rnd() * (n - 1)), r = rnd(); w.push(r < 0.3 ? "e" + g : r < 0.65 ? g : -g); }
    const k = E.mkKnot(n, w), u = E.untie(k, 800).knot, b1 = E.bracket(k), b2 = E.bracket(u);
    let unit = false;
    for (let j = -12; j <= 12 && !unit; j++) if (E.pEq(b1, E.pMul(b2, E.pMul(E.pConst(j % 2 ? -1 : 1), E.pVar("A", 3 * j))))) unit = true;
    if (!unit || E.components(k) !== E.components(u)) bad2++;
  }
  eq(bad2, 0, "切り口を含む図式 150 個: 解いてもブラケットは単元 (−A³)^k 倍しか変わらない");
}
eq(last('untie(braid(3, [1, 1, 2, 1, 2, -1, 2, -2])) == knot("3_1")'), "true", "絡めた三葉はほどくと三葉");
eq(last('trivial(braid(4, [1, 2, 3, -3, -2, -1]))'), "true", "σσ⁻¹ の列は自明");
eq(last('trivial(braid(3, [1, 2]))'), "true", "σ1σ2 の閉包は自明な結び目 (Markov)");
eq(last('trivial(knot("3_1"))'), "false", "三葉はほどけない");
eq(last('unknotting(knot("3_1"))[1]'), "1", "三葉の結び目解消数 ≤ 1");
eq(last('unknotting(knot("7_4"))[1]'), "2", "7_4 の結び目解消数 ≤ 2");
eq(last('unknotting(knot("0_1"))[1]'), "0", "自明な結び目は 0");
eq(last('B <- knot("borromean")\n[trivial(B), trivial(drop(B, 1)), trivial(drop(B, 2)), trivial(drop(B, 3))]'), "[false, true, true, true]", "ボロミアン環: 1 本抜くとほどける");

section("7. 融合: 連結和と直和");
[["3_1", "4_1"], ["3_1", "3_1"], ["4_1", "5_2"]].forEach(([a, b]) => {
  eq(last('jones(knot("' + a + '") >- knot("' + b + '")) == jones(knot("' + a + '")) * jones(knot("' + b + '"))'), "true", "V(" + a + " # " + b + ") = V·V");
});
eq(last('jonesA(knot("hopf") >- knot("3_1")) == jonesA(knot("hopf")) * jonesA(knot("3_1"))'), "true", "絡み目との連結和でも f(A) は積");
eq(last('alexander(knot("3_1") >- knot("4_1")) == alexander(knot("3_1")) * alexander(knot("4_1"))'), "true", "Δ(K # K') = Δ·Δ");
eq(last('colormodule(knot("3_1") >- knot("3_1"))'), "H₁(二重分岐被覆; 3_1 # 3_1) ≅ ℤ/3 ⊕ ℤ/3", "着色加群 H₁(3_1 # 3_1)");
eq(last('invariants(colormodule(knot("3_1")) >- colormodule(knot("4_1")))'), "[0, [15]]", "ℤ/3 ⊕ ℤ/5 ≅ ℤ/15");
eq(last('colormodule(knot("7_4"))'), "H₁(二重分岐被覆; 7_4) ≅ ℤ/15", "7_4 の着色加群");
eq(last('bracket(knot("3_1") + knot("4_1")) == bracket(knot("3_1")) * bracket(knot("4_1")) * (-A^2 - A^-2)'), "true", "分離和のブラケットは δ 倍");
eq(last('jones(knot("granny")) == jones(knot("3_1"))^2'), "true", "祖母結び = 3_1 # 3_1");
eq(last('order(alexmodule(knot("5_2")))'), "2*t^2 - 3*t + 2", "Alexander 加群の位数イデアル");

section("8. 微分: Jones・Alexander の導関数");
Object.keys(TABLE).forEach(nm => {
  eq(last('V <- jones(knot("' + nm + '"))\n[subst(V, t, 1), subst(diff(V, t), t, 1), subst(diff(diff(V, t), t), t, 1) == -3 * subst(diff(diff(conway(knot("' + nm + '")), t), t), t, 1)]'), "[1, 0, true]", nm + ": V(1) = 1, V'(1) = 0, V''(1) = −3∇''(1)");
});
eq(last('subst(jones(knot("borromean")), t, 1)'), "4", "3 成分なら V(1) = (−2)² = 4");
eq(last('ring x\np <- 3*x^4 - 2*x^2 + 7*x - 5\n(p -< x -< def(m) diff(m, x) end >- add) == diff(p, x)'), "true", "項別微分の合流");
eq(last('ring x\np <- 3*x^4 - 2*x^2 + 7*x - 5\ndiff(integ(p, x), x) == p'), "true", "積分して微分すると元に戻る");

section("9. 積分: Gauss の絡み目積分");
[["hopf", 1], ["solomon", 2], ["whitehead", 0]].forEach(([nm, lk]) => {
  const k = K(nm), g = E.gaussLinking(k, 1, 2);
  eq(E.linkMatrix(k)[0][1], lk, nm + " の絡み数 (交点から)");
  ok(Math.abs(g - lk) < 5e-3, nm + " の Gauss 積分 ≈ " + lk + " (実際 " + g.toFixed(5) + ")");
});
ok(Math.abs(E.gaussLinking(E.mirror(K("hopf")), 1, 2) + 1) < 5e-3, "鏡像では絡み数の符号が反転");
{
  const B = K("borromean"); let worst = 0;
  [[1, 2], [1, 3], [2, 3]].forEach(([a, b]) => { worst = Math.max(worst, Math.abs(E.gaussLinking(B, a, b))); });
  ok(worst < 5e-3, "ボロミアン環はどの 2 成分も絡み数 0 (最大誤差 " + worst.toExponential(2) + ")");
  const T = E.torusKnot(4, 4), lk = E.linkMatrix(T);
  ok(Math.abs(E.gaussLinking(T, 1, 3) - lk[0][2]) < 1e-2, "T(4,4) の成分 1–3: Gauss 積分 = " + lk[0][2]);
}

section("10. 擬似量子レジスタ");
[[0.7, 0], [0.3, 1.1], [0, 1]].forEach(([re, im]) => {
  const A = im === 0 ? new E.Cx(Math.cos(re), Math.sin(re)) : new E.Cx(re, im);
  ok(E.yangBaxterResidual(A) < 1e-9, "Yang–Baxter 方程式 (A = " + A.re.toFixed(2) + " + " + A.im.toFixed(2) + "i)");
});
["0_1", "3_1", "4_1", "6_1", "7_7", "hopf", "borromean", "unlink2"].forEach(nm => {
  const k = K(nm), A = new E.Cx(Math.cos(0.7), Math.sin(0.7));
  const q = E.quantumBracket(k, A), p = E.pEvalNum(E.bracket(k), new Map([[E.varIndex("A"), A]]));
  ok(q.sub(p).abs() < 1e-8, nm + ": 量子トレース = 状態和の多項式");
});
{
  const k = E.smooth(K("4_1"), 2, "A"), A = new E.Cx(0.9, 0.4);
  const q = E.quantumBracket(k, A), p = E.pEvalNum(E.bracket(k), new Map([[E.varIndex("A"), A]]));
  ok(q.sub(p).abs() < 1e-8, "切り口 e を含む図式でも一致 (E ゲート)");
}

section("11. 紐算");
for (const [a, b] of [[5, 3], [-4, 7], [0, 6], [3, -3]]){
  eq(last("num(sadd(twist(" + a + "), twist(" + b + ")))"), String(a + b), a + " + " + b);
  eq(last("num(ssub(twist(" + a + "), twist(" + b + ")))"), String(a - b), a + " − " + b);
  eq(last("num(smul(twist(" + a + "), twist(" + b + ")))"), String(a * b), a + " × " + b);
}
eq(last("x <- sdiv(twist(17), twist(5))\n[num(x[1]), num(x[2])]"), "[3, 2]", "17 ÷ 5 = 3 余り 2");
eq(last("ssub(twist(5), twist(3)) == twist(2)"), "true", "5 − 3 は R-II で 2 回ひねりになる");
eq(last("17 -< 5"), "[3, 3, 3, 3, 3, 2]", "数を束に切る");
eq(last("(17 -< 5 >- add) == 17"), "true", "切って合流すると元の数");
eq(last("round(gauss(sadd(twist(4), twist(4)), 1, 2))"), "4", "8 回ひねりの絡み数を積分で読む");
ok(/ひねり 0/.test(last("sdiv(twist(3), twist(0))")), "0 では割れない");

section("12. インタプリタ");
eq(last("x <- 3\nx <- x * 2 + 1\nx"), "7", "<- 代入");
eq(last("def f(n) if n <= 1 return 1 end\nreturn n * f(n - 1) end\nf(20)"), "2432902008176640000", "再帰と多倍長整数");
eq(last("range(1, 5) -< def(x) x * x end >- add"), "55", "map-reduce");
eq(last("3 -< [def(x) x + 1 end, def(x) x * 10 end] >- add"), "34", "ファンアウトと合流");
eq(last("[1, 2] >- 3"), "[1, 2, 3]", "リストへの合流は追加");
eq(last("s <- 0\nfor i in range(1, 10)\n  if i % 2 == 0\n    s <- s + i\n  end\nend\ns"), "30", "for / if");
eq(last("i <- 0\nwhile i < 5\n  i <- i + 1\nend\ni"), "5", "while");
eq(last('class A\n  def init(v) self.v <- v end\n  def twice() return self.v * 2 end\nend\nclass B <- A\n  def init(v) super(v + 1) end\n  operator + (o) return B(self.v + o.v) end\n  operator -< (k) return [self.v, k] end\n  operator >- (o) return self.v * o end\nend\nb <- B(4) + B(10)\n[b.twice(), b -< 9, b >- 2]'), "[34, [17, 9], 34]", "クラス・継承・super・演算子定義");
eq(last('branch 7\n  -< 1 : "one"\n  -< def(x) x > 5 end : "big"\n  -< _ : "other"\n  >- r\nend\nr'), "big", "分岐文 (述語レーン)");
eq(last('branch "x"\n  -< "y" : 1\n  -< _ :\n    a <- 2\n    a * 21\n  >- r\nend\nr'), "42", "分岐文 (既定レーンとブロック)");
eq(last('x <- 3\nbranch x\n  -< x > 5 : "大"\n  -< x > 1 : "中"\n  >- r\nend\nr'), "中", "分岐文 (条件レーン)");
eq(last('knot("4_1").crossings()'), "4", "x.f() は f(x)");
eq(last('knot("4_1") -< [det, crossings, components]'), "[5, 4, 1]", "結び目を関数のレーンへ流す");
eq(last('K <- knot("3_1")\n(K * inv(K)).untie().crossings()'), "0", "K·K⁻¹ はほどける");
eq(last('結 <- 結び目("3_1")\n交点数(結)'), "3", "日本語の識別子と別名");
eq(last('分岐 2\n  -< 2 : 表示 "二"\n終'), "二", "日本語のキーワード");
ok(/^ERR 行 2: 未定義の名前: foo/.test(last("x <- 1\nfoo + 1")), "未定義名は行番号つきエラー");
ok(/^ERR 行 1: .*必要/.test(last("x <- (1 + ")), "構文エラー");
ok(/上限/.test(last("while true\nend")), "無限ループは打ち切る");
ok(/再帰が深すぎ/.test(last("def f(n) return f(n + 1) end\nf(1)")), "無限再帰は打ち切る");
ok(/範囲外/.test(last('knot("3_1") -< 9')), "範囲外の交点番号");
ok(/結び目表に/.test(last('knot("99_1")')), "存在しない結び目");
ok(/e を含まない/.test(last('jones(smooth(knot("3_1"), 1, "B"))')), "切った図式の Jones はエラーで説明する");
ok(/18 交点まで/.test(last("bracket(torus(2, 19))")), "状態和の上限");

section("13. サンプルと図形");
E.SAMPLES.forEach(s => {
  const out = run(s.src), errs = out.filter(o => o.t === "err");
  ok(errs.length === 0, "サンプル「" + s.title + "」がエラーなく走る" + (errs.length ? ": " + errs[0].s : ""));
  ok(out.length > 3, "サンプル「" + s.title + "」が出力を持つ");
});
{ const n = E.SAMPLES.reduce((n, s) => n + run(s.src).filter(o => o.t === "ok").length, 0); ok(n >= 20, "サンプル内の確認 (check) が 20 件以上通る (実際 " + n + ")"); }
{
  const svg = E.drawKnot(K("4_1"), "braid");
  ok(/^<svg /.test(svg) && svg.indexOf("</svg>") > 0, "組みひも表示が SVG を返す");
  eq((svg.match(/class="xr"/g) || []).length, 4, "交点ごとにクリック領域がある");
  const ring = E.drawKnot(K("borromean"), "ring");
  eq((ring.match(/class="xr"/g) || []).length, 6, "輪表示にも交点のクリック領域");
  ok(new Set(ring.match(/stroke="#[0-9a-f]{6}"/g)).size >= 4, "成分ごとに色が分かれる");
  const tree = E.skeinTree(K("3_1"), 3);
  eq((tree.match(/<g transform=/g) || []).length, 15, "深さ 3 のスケイン木は 15 節点");
  ok(/<svg /.test(run("plot([t^2, t^3], t, -1, 1)")[0].s), "多項式のグラフ");
  ok(!/NaN|undefined/.test(svg + ring + tree), "SVG に NaN / undefined が混ざらない");
}

section("14. Penrose の絵記号");
const AB = 'A <- matrix([[1, 2], [3, 4]])\nB <- matrix([[5, 6], [7, 8]])\n';
eq(last(AB + 'pen("i-[A]-[B]-j") == A * B'), "true", "線で結ぶ = 行列の積 (Penrose Studio と同じ描画)");
eq(last(AB + 'pen("i-[A]-[B]-j") == matrix([[19, 22], [43, 50]])'), "true", "bada_ruby の例と同じ値 [[19,22],[43,50]]");
eq(last(AB + 'einsum(penrose("i-[A]-[B]-j"))'), "A_{i k1} B_{k1 j} → R_{i j}", "einsum 文字列");
eq(last(AB + 'legs(penrose("j-[A]-[B]-i"))'), "[j, i]", "自由な線の順序");
eq(last(AB + 'pen("[A:i k][B:k j]") == A * B'), "true", "同じ添字名で縮約");
eq(last(AB + 'pen("[A:k i][B:k j]") == transpose(A) * B'), "true", "足の順序が転置を決める");
eq(last(AB + 'pen("i-[A]-j + i-[B]-j") == A + B'), "true", "加法");
eq(last(AB + 'pen("i-[A]-j - i-[B]-j") == A - B'), "true", "減法");
eq(last(AB + 'pen("3 [A:i j] - 1/2 [B:i j]") == 3 * A - B / 2'), "true", "スカラー倍");
eq(last(AB + 'pen("[A:i j] + [B:j i]") == A + transpose(B)'), "true", "和は添字名で揃える");
eq(last(AB + 'pen("[A:i i]")'), "5", "輪 = トレース");
eq(last(AB + 'pen("[A:i k][B:k i]") == trace(A * B)'), "true", "tr(AB)");
eq(last(AB + 'pen("[A:i j][B:k l]")[1][2]'), "[[5, 6], [7, 8]]".replace("[[5, 6], [7, 8]]", "[[10, 12], [14, 16]]"), "並べるだけならテンソル積");
eq(last(AB + 'pen("[ε:a b][ε:p q][A:a p][A:b q]") / 2 == det(A)'), "true", "2×2 の行列式を ε で");
eq(last('M <- matrix([[2, 0, 1], [1, 3, 0], [0, 1, 4]])\npen("[ε:a b c][ε:p q r][M:a p][M:b q][M:c r]") / 6 == det(M)'), "true", "3×3 の行列式を ε で");
eq(last('ring x, y, z\nM <- matrix([[x, 1, 0], [0, y, 1], [1, 0, z]])\npen("[ε:a b c][ε:p q r][M:a p][M:b q][M:c r]") / 6'), "x*y*z + 1", "多項式成分の行列式");
eq(last(AB + 'C <- pen("[ε:a b][ε:p q][A:b q]")\nA * transpose(C) == det(A) * eye(2)'), "true", "余因子 (除法)");
eq(last('M <- matrix([[2, 0, 1], [1, 3, 0], [0, 1, 4]])\nC <- pen("[ε:a b c][ε:p q r][M:b q][M:c r]") / 2\nM * transpose(C) == det(M) * eye(3)'), "true", "3×3 の余因子");
eq(last('u <- [1, 2, 3]\nv <- [4, 5, 6]\npen("[ε:i j k][u:j][v:k]")'), "[-3, 6, -3]", "外積 u × v");
eq(last('ring x, y\nf <- x^2*y + y^3\npen("(d [f] m)")'), "[2*x*y, x^2 + 3*y^2]", "微分の輪 = 勾配");
eq(last('ring x, y\nf <- x^2*y + y^3\npen("(d f m)")'), "[2*x*y, x^2 + 3*y^2]", "Ruby 版と同じ (d X m) の略記");
eq(last('ring x, y\nf <- x^2*y + y^3\npen("(d (d [f] m) m)")'), "8*y", "二重の輪を結ぶ = ラプラシアン");
eq(last('ring x, y\nf <- x^2*y + y^3\npen("(d (d [f] m) n)") == jacob(pen("(d [f] m)"))'), "true", "ヘッセ行列");
eq(last('ring x, y\nf <- x^2*y + y^3\npen("(d (d [f] m) n) A{m n}") == zeros(2)'), "true", "ヘッセ行列の反対称部分は 0");
eq(last('ring x, y\nV <- [x*y, x + y^2]\npen("(d [V:i] i)")'), "3*y", "発散");
eq(last('ring x, y\nV <- [x*y, x + y^2]\npen("(d [V:i] j) S{i j}") + pen("(d [V:i] j) A{i j}") == pen("(d [V:i] j)")'), "true", "対称部分 + 反対称部分 = 全体");
eq(last('ring x, y\nf <- x^2*y + y^3\npen("(I [f] x 0 1)")'), "y^3 + (1/3)*y", "∫ の絵記号 (定積分)");
eq(last('ring x, y\nf <- x^2*y + y^3\nF <- pen("(I [f] x)")\npen("(d [F] m)")[1] == f'), "true", "微積分の基本定理");
eq(last(AB + 'pen("[A:i j] (I j)")'), "[3, 7]", "(I j) は添字の総和 (Ruby 版と同じ)");
eq(last('K <- knot("3_1")\npen("(d [K] m)")[1] == diff(bracket(K), A)'), "true", "結び目の箱を輪で囲む");
["0_1", "3_1", "4_1", "5_2", "6_1", "7_7", "hopf", "whitehead", "borromean", "unlink2"].forEach(nm => {
  ok(E.pEq(E.penroseKnotValue(K(nm)), E.bracket(K(nm))), nm + ": テンソル網の縮約 = 状態和のブラケット");
});
ok(E.pEq(E.penroseKnotValue(E.smooth(K("4_1"), 2, "A")), E.bracket(E.smooth(K("4_1"), 2, "A"))), "切り口 e を含む図式のテンソル網");
eq(last('K <- knot("4_1")\nx <- K -< 3\nKA <- x[1]\nKB <- x[2]\nAi <- A^-1\npen("[A] [KA] + [Ai] [KB] - [K]")'), "0", "スケイン関係式を図式の和で");
eq(last('S1 <- burau(braid(3, [1]))\nS2 <- burau(braid(3, [2]))\npen("i-[S1]-[S2]-[S1]-j") == pen("i-[S2]-[S1]-[S2]-j")'), "true", "組みひも関係式を箱の連結で");
ok(/3 回以上/.test(last(AB + 'pen("[A:i i][B:i j]")')), "線は 2 つの端しか持てない");
ok(/階ですが/.test(last(AB + 'pen("[A:i j k]")')), "足の本数と階数の不一致");
ok(/次元が合いません/.test(last('A <- matrix([[1, 2], [3, 4]])\nv <- [1, 2, 3]\npen("[A:i j][v:j]")')), "次元の不一致");
ok(/入れる値がありません/.test(last('pen("i-[Z]-j")')), "未定義の箱");
ok(/同じ/.test(last(AB + 'pen("[A:i j] + [B:i k]")')), "和の添字の不一致");
{
  const out = run(AB + 'ring x, y\nf <- x*y\ndraw("i-[A]-[B]-j")\ndraw("(d (d [f] m) n) S{m n}")\ndraw("(I [f] x 0 1)")\ndraw(penrose(knot("4_1")))\npalette()');
  eq(out.filter(o => o.t === "svg").length, 5, "絵記号の図が 5 枚出る");
  ok(out.every(o => o.t === "svg" && !/NaN|undefined/.test(o.s)), "絵記号の SVG に NaN / undefined が混ざらない");
  eq((out[0].s.match(/<rect /g) || []).length, 2, "行列積の図には箱が 2 つ");
  ok(/∂/.test(out[1].s) && /∫/.test(out[2].s), "輪には ∂、積分には ∫ が描かれる");
  eq((out[3].s.match(/>R</g) || []).length + (out[3].s.match(/>R⁻¹</g) || []).length, 4, "4_1 のテンソル網には R の箱が 4 つ");
  eq((out[3].s.match(/>μ</g) || []).length, 3, "閉じる線ごとに μ");
}

section("15. 比較オブジェクト");
eq(last('same(knot("3_1") <=> knot("4_1"))'), "false", "3_1 と 4_1 は区別できる");
eq(last('same(knot("3_1") <=> braid(3, [1, 1, 2, 1, 2, -1, 2, -2]))'), "true", "絡めた三葉は三葉と区別できない");
eq(last('c <- knot("3_1") <=> mirror(knot("3_1"))\n[same(c), len(why(c))]'), "[false, 5]", "鏡像の三葉は Jones で区別できる");
eq(last('same(knot("4_1") <=> mirror(knot("4_1")))'), "true", "8 の字と鏡像は区別できない");
eq(last('same(knot("granny") <=> knot("square"))'), "false", "祖母結びと本結びは Jones で区別できる");
ok(/Alexander ✓/.test(last('knot("granny") <=> knot("square")')) && /Jones f\(A\) ✗/.test(last('knot("granny") <=> knot("square")')), "祖母結びと本結び: Alexander は一致、Jones は不一致");
eq(last('[rel(2 <=> 5), rel(5 <=> 5), rel(1/2 <=> 1/3)]'), "[<, =, >]", "数の比較");
eq(last('[2, 5, 9] -< def(n) (n <=> 5) -< [def(a, b) "小" end, def(a, b) "等" end, def(a, b) "大" end] end'), "[小, 等, 大]", "3 レーンの分岐");
eq(last('(knot("3_1") <=> knot("4_1")) -< [def(a, b) 0 end, def(a, b) crossings(a >- b) end]'), "7", "比較でレーンを選び融合する");
eq(last('branch 3 <=> 3\n  -< "<" : "小"\n  -< "=" : "等"\n  -< _ : "大"\n  >- r\nend\nr'), "等", "分岐文の主語になる (関係)");
eq(last('branch knot("3_1") <=> knot("5_1")\n  -< true : "同"\n  -< false : "異"\n  >- r\nend\nr'), "異", "分岐文の主語になる (真偽)");
eq(last('r <- "異"\nif knot("3_1") <=> torus(2, 3)\n  r <- "同"\nend\nr'), "同", "if の条件として使える");
eq(last('A <- matrix([[0, 1], [1, 0]])\nsame(pen("i-[A]-[A]-j") <=> eye(2))'), "true", "絵記号の値を比べる");
ok(/比較 -< \[/.test(last('(1 <=> 2) -< 3')), "比較の分岐の誤用はエラーで説明する");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
