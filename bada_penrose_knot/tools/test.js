#!/usr/bin/env node
/* test.js — Bada Penrose Knot の単体テスト。原本の Bada 処理系 (bada_silent_vim) と Python の参照実装の結果 (tools/knot-ref.json) と比べる */
"use strict";
const fs = require("fs"), path = require("path");
const K = require("../src/knot.js"), Lang = require("../src/knotlang.js"), ref = JSON.parse(fs.readFileSync(path.join(__dirname, "knot-ref.json"), "utf8"));
const lib = path.join(__dirname, "..", "..", "bada_webos", "apps", "lib");
let pass = 0, fail = 0;
function ok(c, name, detail) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (detail ? "\n      " + detail : "")); } }

console.log("Bada knot (原本の jones.bada・laurent.bada を、そのまま実行する)");
{
  ok(K.source("jones.bada") === fs.readFileSync(path.join(lib, "jones.bada"), "utf8") && K.source("laurent.bada") === fs.readFileSync(path.join(lib, "laurent.bada"), "utf8") && K.source("x.bada") === null, "入っている jones.bada・laurent.bada は、bada_webos の原本と同じ (書き換えていない)");
  const bad = ref.filter(r => { const o = K.run("#include jones.bada\nbraid <- [" + r.braid.join(", ") + "]\nprint nstrands(braid)\nprint writhe(braid)\nprint normalized(braid, nstrands(braid))\nprint jones_t(braid, nstrands(braid))\nprint jones_show(braid, nstrands(braid))");
    return !o.ok || JSON.stringify(o.out.map(s => s.trim())) !== JSON.stringify([r.strands, r.writhe, r.normalized, r.jones_t, r.show.trim()]); });
  ok(ref.length === 16 && bad.length === 0, "組みひも 16 通りで、ひもの数・ねじれ数・正規化した括弧式・V(t)・jones_show の出力が、原本の Bada 処理系 (bada_silent_vim) と 1 文字ずつ同じ", bad.map(r => JSON.stringify(r.braid)).join(" "));
  const badB = ref.filter(r => JSON.stringify(K.jones(r.braid).bracket) !== JSON.stringify(r.py_bracket));
  ok(badB.length === 0, "Kauffman の括弧式が、16 通りとも、Python の参照実装 (jones_quantum_crypto) と同じ", badB.map(r => JSON.stringify(r.braid)).join(" "));
  const tre = K.jones([1, 1, 1]), fig = K.jones("1 -2 1 -2"), hopf = K.jones([1, 1]), mir = K.jones([-1, -1, -1]), py = s => s.trim().split(/\s+/).map(x => { const m = x.match(/^([+-]?\d+)\*t\^(-?[\d.]+)$/); return [Number(m[2]), Number(m[1])]; });
  const badJ = ref.filter(r => JSON.stringify(K.jones(r.braid).jones.map(t => [t[2], t[1]])) !== JSON.stringify(py(r.py_jones)));
  ok(tre.jonesText === "t + t^3 − t^4" && tre.show === "+1*t^1 +1*t^3 -1*t^4" && fig.jonesText === "t^(−2) − t^(−1) + 1 − t + t^2" && mir.jonesText === "−t^(−4) + t^(−3) + t^(−1)" && tre.components === 1 && badJ.length === 0,
    "三葉結び目 V(t) = t + t³ − t⁴、8 の字結び目 V(t) = t⁻² − t⁻¹ + 1 − t + t²。切り捨てない V(t) は、16 通りとも、Python の参照実装と同じ (半整数の指数も)", badJ.map(r => JSON.stringify(r.braid)).join(" "));
  ok(hopf.components === 2 && hopf.half && hopf.jonesText === "−t^(1/2) − t^(5/2)" && hopf.show === "-1*t^0 -1*t^2" && !tre.half && K.components([1, 2, -1, -2, 1, 2]) === 3 && K.components([]) === 1 && K.components([2]) === 2,
    "ホップ絡み目 (輪 2 つ) は、V(t) = −t^(1/2) − t^(5/2)。原本の jones_show は、これを t^0 と t^2 に切り捨てる (その違いを、画面で言う)");
  const e = [K.run("print x"), K.run("-> 1 < 2 { }", { maxSteps: 1000 }), K.run("#include none.bada"), K.run("a <- [1]\nprint a[3]"), K.run("def f() { return 1"), K.run("print idiv(1, 0)")];
  ok(e.every(r => !r.ok && r.error) && /未定義の名前 x/.test(e[0].error) && /手順が多すぎます/.test(e[1].error) && /見つかりません/.test(e[2].error) && /範囲の外/.test(e[3].error) && /0 で割れません/.test(e[5].error)
    && K.run('a <- [3, [1, 2]]\na[1][0] <- 7\n-< a[1][0] <-> 7 { print "yes " + a } >- { print "no" }\ni <- 0\n-> i < 2 { say i  i <- i + 1 }\nprint imod(0 - 7, 4) + idiv(0 - 7, 4) * 10').out.join("|") === "yes [3, [7, 2]]|0|1|-19",
    "処理系: 配列・添字への代入・分岐 -< >-・繰り返し ->・同じ行に 2 つの文・切り捨ての割り算が、原本どおり動く。誤りは、理由を言って止まる");
}
console.log("Penrose の図式との組み合わせ (テンソルの縮約)");
{
  const As = [0.7, 1.2, 1.9], rows = ref.map(r => As.map(A => K.combine(r.braid, A))), bad = [];
  rows.forEach((cs, i) => cs.forEach(c => { if (c.tensor.ok && !c.match) bad.push(JSON.stringify(ref[i].braid) + "@" + c.tensor.A); }));
  ok(bad.length === 0 && rows.every(cs => cs.every(c => c.tensor.ok)) && rows.length * As.length === 48, "組みひも 16 通り × A の値 3 通り = 48 通りで、Penrose の縮約の値が、Bada knot の ⟨L⟩(A) × d と一致する", bad.join(" "));
  const c = K.combine([1, 1, 1], 1.2), t = c.tensor;
  ok(t.einsum === "U1_{k7 k1} U2_{k8 k2} X1_{k1 k2 k3 k4} X2_{k3 k4 k5 k6} X3_{k5 k6 k7 k8} → R_{}" && t.boxes === 5 && t.wires === 8 && Math.abs(t.loop - (-1.44 - 1 / 1.44)) < 1e-12 && Math.abs(c.bracketAt - (Math.pow(1.2, -7) - Math.pow(1.2, -3) - Math.pow(1.2, 5))) < 1e-12 && c.diff < 1e-9,
    "三葉結び目の図式は、箱 5 個 (X が 3 つ、U が 2 つ)・線 8 本。⟨L⟩ = A⁻⁷ − A⁻³ − A⁵ に A = 1.2 を入れた値と合う");
  // 図式の部品が、決まりを満たすこと: カップとキャップをつなぐと、まっすぐな線 (N·M = 単位行列)。輪 1 つの値が d
  const M = t.M, N = t.N, U = t.U, mm = (a, b) => a.map((r, i) => b[0].map((_, j) => r.reduce((s, _, k) => s + a[i][k] * b[k][j], 0))), I = mm(N, M), loop = M[0][0] * N[0][0] + M[0][1] * N[0][1] + M[1][0] * N[1][0] + M[1][1] * N[1][1];
  const un = K.combine([], 1.2), twist = K.combine([1], 1.2);
  ok(Math.abs(I[0][0] - 1) < 1e-12 && Math.abs(I[1][1] - 1) < 1e-12 && Math.abs(I[0][1]) < 1e-12 && Math.abs(I[1][0]) < 1e-12 && Math.abs(loop - t.loop) < 1e-12 && Math.abs(U[0][0] + U[1][1] - t.loop) < 1e-12 && Math.abs(un.tensor.value - t.loop) < 1e-12 && Math.abs(twist.tensor.value - (-Math.pow(1.2, 3)) * t.loop) < 1e-9,
    "部品の決まり: カップ・キャップをつなぐと、まっすぐな線になる。輪 1 つの値が d = −A² − A⁻²。ひねり 1 つは −A³ 倍 (ライデマイスターの I の動き)");
  // ライデマイスターの II・III の動き、マルコフの動きで、Jones 多項式が変わらない
  const same = (a, b) => K.jones(a).jonesText === K.jones(b).jonesText;
  ok(same([1, -1, 1, 1, 1], [1, 1, 1]) && same([1, 2, 1], [2, 1, 2]) && same([1, 1, 1, 2], [1, 1, 1]) && same([1, 1, 1, -2], [1, 1, 1]) && same([1, 1, -2, 1, -2, -1], [1, -2, 1, -2]) && same([2, 1, -2, 1, -2, -2], [1, -2, 1, -2]) && !same([1, 1, 1], [-1, -1, -1]) && !same([1, 1, 1], [1, -2, 1, -2]),
    "同じ結び目になる変形 (交点の打ち消し・組みひもの関係式・ひもを 1 本足す・共役) で、V(t) が変わらない。三葉結び目と、その鏡像・8 の字結び目は、V(t) が違う");
  const big = K.tensor([1, 1, 1, 1, 1, 1, 1, 1], 1.2), pb = K.parseBraid;
  ok(!big.ok && /多すぎます/.test(big.error) && K.jones([1, 1, 1, 1, 1, 1, 1, 1]).ok && !K.tensor([1], -1).ok && JSON.stringify(pb("σ1 σ2^-1, s1").braid) === "[1,-2,1]" && JSON.stringify(pb("[1, -2, 1, -2]").braid) === "[1,-2,1,-2]" && pb("").braid.length === 0 && /読めません/.test(pb("1 a").error) && /読めません/.test(pb("0").error) && /12 個まで/.test(pb("1 1 1 1 1 1 1 1 1 1 1 1 1").error) && /8 本まで/.test(pb("9").error) && K.KNOTS.every(k => K.combine(k.braid, 1.2).match),
    "線が多すぎる図式は、理由を言う (Bada knot の結果は出る)。組みひもの言葉の読み取り (σ の書き方・角かっこ)、読めない字・大きすぎる入力の断り方。見本 7 つは、全部一致する");
}
console.log("配布するページ");
{
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), mine = ["knot.js", "knotlang.js", "knot-ui.js", "knot-ui.html"].map(f => fs.readFileSync(path.join(__dirname, "..", "src", f), "utf8")).join("\n");
  const ver = [fs.readFileSync(path.join(__dirname, "..", "app", "cordova", "config.xml"), "utf8").match(/version="([\d.]+)"/)[1], JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "electron", "package.json"), "utf8")).version];
  ok(html.indexOf("BadaPenroseKnot") > 0 && html.indexOf("def kauffman(braid, n)") > 0 && html.indexOf("library Engines") > 0 && !/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(mine) && !/fetch\(|XMLHttpRequest|WebSocket|localStorage|eval\(|new Function|Math\.random/.test(mine) && /default-src 'none'/.test(html) && ver.every(v => v === K.VERSION) && K.LIMITS.length === 7 && /原本のリポジトリにあったものではありません/.test(K.LIMITS[3]) && /同じ結び目とは限りません/.test(K.LIMITS[5]),
    "index.html は 1 つのファイルで完結し、外部を読まない (通信・保存・eval・乱数を使わない)。版の番号が 3 か所で同じ。限界の説明が入っている", ver.join());
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
