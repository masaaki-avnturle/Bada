/* Bada Penrose Knot — 結び目 (組みひもの閉包) の計算と、Penrose の図式との組み合わせ
 *
 * (1) Bada knot: bada_webos/apps/lib/jones.bada・laurent.bada (Bada 言語で書いた、Kauffman の括弧式と Jones 多項式) を、原本のまま実行する。
 * (2) Penrose: 同じ組みひもを、テンソルの図式にする。交点 1 つが、足 4 本の箱 X (正の交点)・Y (負の交点)。閉じる線に、足 2 本の箱 U。
 *       X = A·(恒等) + A⁻¹·(カップ・キャップ)    Y = A⁻¹·(恒等) + A·(カップ・キャップ)    キャップ M = [[0, −A²], [1, 0]]、カップ N = M⁻¹、U = N·Mᵀ
 *     全部の線を縮約した数は、括弧式 ⟨L⟩ に、輪 1 つぶんの値 d = −A² − A⁻² を掛けたものになる。
 *     これを、BadaMostik の PenroseStudio (penrose.js) の縮約で計算し、(1) の多項式に A を入れた値と比べる。
 * この組み合わせ方は、このアプリのために決めたもの (よく知られた、括弧式のテンソルによる表し方) で、原本のリポジトリにあったものではない。
 * 通信・保存はしない。
 */
(function (global) {
  "use strict";
  function req(g, p) { return global[g] || (typeof require === "function" ? require(p) : null); }
  var Lang = req("BadaKnotLang", "./knotlang.js"), Penrose = req("BadaMostikPenrose", "../../bada_mostik/src/penrose.js");
  var SRC = global.BADA_KNOT_SRC || (typeof require === "function" && typeof module !== "undefined" ? (function () { var fs = require("fs"), path = require("path"), d = path.join(__dirname, "..", "..", "bada_webos", "apps", "lib"); return { "jones.bada": fs.readFileSync(path.join(d, "jones.bada"), "utf8"), "laurent.bada": fs.readFileSync(path.join(d, "laurent.bada"), "utf8") }; })() : {});
  function source(name) { return SRC[name] == null ? null : SRC[name]; }
  var VERSION = "1.0.0";
  var MAX_CROSSINGS = 12, MAX_STRANDS = 8;
  var KNOTS = [
    { id: "trefoil", name: "三葉結び目 (3₁)", braid: [1, 1, 1] }, { id: "mirror", name: "三葉結び目の鏡像", braid: [-1, -1, -1] }, { id: "figure8", name: "8 の字結び目 (4₁)", braid: [1, -2, 1, -2] },
    { id: "cinquefoil", name: "五葉結び目 (5₁)", braid: [1, 1, 1, 1, 1] }, { id: "hopf", name: "ホップ絡み目 (輪 2 つ)", braid: [1, 1] }, { id: "unknot", name: "ほどけた輪 (ひねり 1 つ)", braid: [1] }, { id: "empty", name: "ただの輪", braid: [] }
  ];
  /* 組みひもの言葉を読む: 「1 1 1」「1,-2,1,-2」「σ1 σ2^-1」 → { braid, error } */
  function parseBraid(textIn) {
    var t = String(textIn == null ? "" : textIn).replace(/[σsS]_?(\d+)\s*\^?\s*[-−]\s*1/g, "-$1").replace(/[σsS]_?(\d+)/g, "$1").replace(/−/g, "-").replace(/[\[\]]/g, " ").trim();
    if (!t) return { braid: [] };
    var parts = t.split(/[\s,、]+/), braid = [];
    for (var i = 0; i < parts.length; i++) { if (!/^-?\d+$/.test(parts[i]) || Number(parts[i]) === 0) return { braid: [], error: "「" + parts[i] + "」を読めません。1 1 1 や 1 -2 1 -2 のように、0 でない整数を並べてください (数が、左から何番目のひもと、その右のひもを交わらせるか。正と負で、交点の上下が逆)。" }; braid.push(Number(parts[i])); }
    if (braid.length > MAX_CROSSINGS) return { braid: [], error: "交点は " + MAX_CROSSINGS + " 個までです (状態の数が 2 の " + braid.length + " 乗になるため)。" };
    if (Math.max.apply(null, braid.map(Math.abs)) + 1 > MAX_STRANDS) return { braid: [], error: "ひもは " + MAX_STRANDS + " 本までです。" };
    return { braid: braid };
  }
  function strandsOf(braid) { return braid.reduce(function (m, g) { return Math.max(m, Math.abs(g)); }, 0) + 1; }
  // 閉じたときの、輪の数 (ひもの入れ替わりの、巡回の数)
  function components(braid) { var n = strandsOf(braid), perm = [], seen = [], c = 0; for (var i = 0; i < n; i++) perm.push(i); braid.forEach(function (g) { var a = Math.abs(g) - 1, t = perm[a]; perm[a] = perm[a + 1]; perm[a + 1] = t; }); for (var k = 0; k < n; k++) { if (seen[k]) continue; c++; for (var j = k; !seen[j]; j = perm[j]) seen[j] = true; } return c; }
  function program(braid) { return "#include jones.bada\n\nbraid <- [" + braid.join(", ") + "]\nn <- nstrands(braid)\nprint n\nprint writhe(braid)\nprint lt_sort(kauffman(braid, n))\nprint lt_sort(normalized(braid, n))\nprint jones_show(braid, n)"; }
  function term(c, e, v, first) { var a = Math.abs(c), s = c < 0 ? (first ? "−" : " − ") : first ? "" : " + ", body = String(e) === "0" ? String(a) : (a === 1 ? "" : a) + v + (String(e) === "1" ? "" : "^" + (String(e).indexOf("/") >= 0 || e < 0 ? "(" + String(e).replace("-", "−") + ")" : e)); return s + body; }
  function polyText(terms, v) { return terms.length ? terms.map(function (t, i) { return term(t[1], t[0], v, i === 0); }).join("") : "0"; }
  function evalPoly(terms, A) { return terms.reduce(function (s, t) { return s + t[1] * Math.pow(A, t[0]); }, 0); }
  /* Bada knot で計算する → { ok, braid, strands, writhe, components, bracket: [[指数, 係数]…], normalized, jones: [[t の指数 (文字列), 係数]…], bracketText, jonesText, show (原本の jones_show), program, steps, error } */
  function jones(braidIn) {
    var braid = Array.isArray(braidIn) ? braidIn : parseBraid(braidIn).braid, prog = program(braid), r;
    try { r = Lang.run(prog, { load: source }); } catch (e) { return { ok: false, braid: braid, program: prog, error: e.message }; }
    var bracket = JSON.parse(r.out[2]), norm = JSON.parse(r.out[3]), comp = components(braid);
    // V(t): A = t^(−1/4)。輪が偶数個の絡み目では、指数が半整数になる (原本の jones_show は、整数に切り捨てる)
    var jt = norm.map(function (t) { var e = -t[0]; return [e % 4 === 0 ? String(e / 4) : e % 2 === 0 ? (e / 2) + "/2" : e + "/4", t[1], e / 4]; }).sort(function (a, b) { return a[2] - b[2]; });
    return { ok: true, braid: braid, strands: Number(r.out[0]), writhe: Number(r.out[1]), components: comp, bracket: bracket, normalized: norm, jones: jt, bracketText: polyText(bracket, "A"), jonesText: polyText(jt, "t"), show: r.out[4].trim(), half: jt.some(function (t) { return t[0].indexOf("/") >= 0; }), program: prog, steps: r.steps };
  }
  /* 同じ組みひもを、Penrose の図式 (テンソルの縮約) にする → { ok, diagram, einsum, boxes, wires, A, value, loop, expected, match, error }
   * value は、縮約した数。expected = ⟨L⟩(A)·d。 */
  function tensor(braid, A) {
    A = A == null ? 1.2 : Number(A); if (!(A > 0) || !isFinite(A)) return { ok: false, error: "A は、正の数にしてください。" };
    var n = strandsOf(braid), wiresN = 2 * braid.length + n; if (wiresN > 17) return { ok: false, error: "線が " + wiresN + " 本になり、縮約の組み合わせ (2 の " + wiresN + " 乗) が多すぎます。交点 2 つにつき線 4 本、ひも 1 本につき 1 本で、17 本までです。" };
    var a2 = A * A, M = [[0, -a2], [1, 0]], N = [[0, 1], [-1 / a2, 0]], U = [[-a2, 0], [0, -1 / a2]], d = -a2 - 1 / a2;
    function crossing(ci, ce) { var T = []; for (var i = 0; i < 2; i++) { T.push([]); for (var j = 0; j < 2; j++) { T[i].push([]); for (var k = 0; k < 2; k++) { T[i][j].push([]); for (var l = 0; l < 2; l++) T[i][j][k].push(ci * (i === k && j === l ? 1 : 0) + ce * M[i][j] * N[k][l]); } } } return T; }
    var X = crossing(A, 1 / A), Y = crossing(1 / A, A), nodes = new Map(), wires = [], cur = [], i;
    for (i = 0; i < n; i++) { nodes.set("U" + (i + 1), { name: "U" + (i + 1), legs: 2, value: U }); cur.push(["U" + (i + 1), 1]); }
    braid.forEach(function (g, k) { var name = (g > 0 ? "X" : "Y") + (k + 1), a = Math.abs(g) - 1; nodes.set(name, { name: name, legs: 4, value: g > 0 ? X : Y }); wires.push({ a: cur[a], b: [name, 0] }, { a: cur[a + 1], b: [name, 1] }); cur[a] = [name, 2]; cur[a + 1] = [name, 3]; });
    for (i = 0; i < n; i++) wires.push({ a: cur[i], b: ["U" + (i + 1), 0] });
    var diagram = { nodes: nodes, wires: wires, frees: [], decorators: [] }, e;
    try { e = Penrose.evaluate(diagram); } catch (err) { return { ok: false, error: "縮約できません: " + err.message }; }
    return { ok: true, diagram: diagram, einsum: e.einsum, boxes: nodes.size, wires: wires.length, A: A, value: e.scalar, loop: d, M: M, N: N, U: U };
  }
  /* 2 つの計算を比べる → { jones, tensor, expected, diff, match } */
  function combine(braidIn, A) {
    var j = jones(braidIn); if (!j.ok) return { ok: false, error: j.error, jones: j };
    var t = tensor(j.braid, A), r = { ok: true, jones: j, tensor: t };
    if (t.ok) { r.bracketAt = evalPoly(j.bracket, t.A); r.expected = r.bracketAt * t.loop; r.diff = Math.abs(t.value - r.expected); r.match = r.diff <= 1e-9 * Math.max(1, Math.abs(r.expected)); }
    return r;
  }
  /* 組みひもの絵の配置 → { strands, rows: [{ left (0 から), sign }], width, height } */
  function layout(braid) { var n = strandsOf(braid); return { strands: n, rows: braid.map(function (g) { return { left: Math.abs(g) - 1, sign: g > 0 ? 1 : -1 }; }), width: 60 + n * 44 + n * 16, height: 50 + Math.max(1, braid.length) * 44 }; }
  var LIMITS = [
    "結び目は、「組みひもを閉じた形」で入れます。交点は 12 個まで、ひもは 8 本までです。絵から結び目を読み取ることは、できません。",
    "Jones 多項式は、Bada 言語で書いた原本 (jones.bada) を、そのまま実行して出します。状態を全部数える方法なので、交点が 1 つ増えると、手順が 2 倍になります。",
    "輪が偶数個の絡み目 (ホップ絡み目など) では、V(t) の指数が半整数になります。原本の jones_show は、指数を整数に切り捨てるので、その場合は正しくありません。このアプリは、切り捨てない形も並べて出します。",
    "Penrose の図式との組み合わせ方 (交点を足 4 本の箱にして縮約する) は、このアプリのために決めたものです。よく知られた表し方ですが、原本のリポジトリにあったものではありません。",
    "テンソルの縮約は、A に数を 1 つ入れたときの値です。多項式そのものを出すのは、Bada knot の側です。2 つの値が合うことを、その場で確かめて表示します。",
    "Jones 多項式が同じでも、同じ結び目とは限りません。このアプリは、結び目が同じかどうかを判定しません。",
    "このアプリは、通信をしません。入力した内容は、どこにも送られず、保存もされません。"
  ];
  var api = { VERSION: VERSION, MAX_CROSSINGS: MAX_CROSSINGS, MAX_STRANDS: MAX_STRANDS, KNOTS: KNOTS, source: source, parseBraid: parseBraid, strandsOf: strandsOf, components: components, program: program, polyText: polyText, evalPoly: evalPoly, jones: jones, tensor: tensor, combine: combine, layout: layout, LIMITS: LIMITS, run: function (src, opts) { try { var r = Lang.run(src, { load: source, maxSteps: (opts || {}).maxSteps }); return { ok: true, out: r.out, steps: r.steps }; } catch (e) { return { ok: false, out: [], error: e.message }; } } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaPenroseKnot = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
