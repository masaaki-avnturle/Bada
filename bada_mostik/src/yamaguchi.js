/*
 * yamaguchi.js — Yamaguchi Generator (bada_ruby の Bada::Generator。山口 / TupleSpace の枠組みの上の、エントロピーで選ぶ生成器) を、JavaScript に移したもの
 *
 * 元: bada_ruby/lib/bada/{generator,entropy,manifold,special}.rb (書き換えていない)
 *   H  = シャノンのエントロピー (英数字の語と、日本語の 1 文字ずつを、単位にする)
 *   M  = Σ p_i / (x log x)²、x = 順位 + 2 (大域的部分積分多様体の線素を、分布で重み付けした和)
 *   Ξ  = β(H+1, M+1) / log(N+1)   (N = 単位の数)
 *   式と理論の文は、原本の雛形 (式 8 個・理論 5 個) から、エントロピーが H にいちばん近いものを選ぶ
 * 雛形の文字列は、原本の generator.rb から、そのまま取り出す (ここには書き写していない)。
 * 移していないもの: 文章の生成 (マルコフ連鎖と乱数。Ruby の乱数を再現できないため)。
 * 選ばれる式は、文の文字の散らばり方で決まる。文の意味や、画像の内容を表す式ではない。
 */
(function (global) {
  "use strict";
  var RB = (global.BADA_YAMAGUCHI_SRC && global.BADA_YAMAGUCHI_SRC.generator) || (typeof require === "function" && typeof module !== "undefined" ? require("fs").readFileSync(require("path").join(__dirname, "..", "..", "bada_ruby", "lib", "bada", "generator.rb"), "utf8") : "");
  function list(name) { var m = RB.match(new RegExp(name + " = \\[([\\s\\S]*?)\\]\\.freeze")), out = []; if (m) m[1].replace(/"((?:[^"\\]|\\.)*)"/g, function (_, s) { out.push(s); return ""; }); return out; }
  var EQUATIONS = list("EQUATION_TEMPLATES"), THEORIES = list("THEORY_TEMPLATES");
  var TOKEN = /[A-Za-z0-9_]+|[一-鿿぀-ゟ゠-ヿ]/g, G = 7, C = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function tokenize(text) { return String(text).match(TOKEN) || []; }
  function counts(tokens) { var m = new Map(); tokens.forEach(function (t) { m.set(t, (m.get(t) || 0) + 1); }); return m; }
  function shannon(tokens) { if (!tokens.length) return 0; var h = 0; counts(tokens).forEach(function (v) { var p = v / tokens.length; h -= p * Math.log2(p); }); return h; }
  function entropy(text) { return shannon(tokenize(text)); }
  function gamma(x) { if (x === 0) return Infinity; if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x)); x -= 1; var a = C[0], t = x + G + 0.5; for (var i = 1; i < G + 2; i++) a += C[i] / (x + i); return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a; }
  function lg(x) { return Math.log(Math.abs(gamma(x))); }
  function beta(p, q) { return Math.exp(lg(p) + lg(q) - lg(p + q)); }
  function element(x) { if (x <= 1) return 1; var xl = x * Math.log(x); return Math.abs(xl) < 1e-9 ? 1 : 1 / (xl * xl); }
  // → { entropy, manifold_integral, extent, beta, invariant }
  function invariant(text) {
    var tokens = tokenize(text), h = shannon(tokens), ps = []; counts(tokens).forEach(function (v) { ps.push(v / tokens.length); }); ps.sort(function (a, b) { return b - a; });
    var m = ps.reduce(function (s, p, i) { return s + p * element(i + 2); }, 0), n = tokens.length, lx = Math.log(n + 1), b = beta(h + 1, m + 1);
    return { entropy: h, manifold_integral: m, extent: n, beta: b, invariant: Math.abs(lx) < 1e-15 ? Infinity : b / lx };
  }
  function nearest(listed, h) { return listed.map(function (t, i) { return { t: t, d: Math.abs(entropy(t) - h), i: i }; }).sort(function (a, b) { return a.d - b.d || a.i - b.i; }); }
  function equation(h) { if (h == null) h = 3; var e = nearest(EQUATIONS, h)[0].t; return { equation: e, entropy: entropy(e), target: h, invariant: invariant(e).invariant }; }
  function theory(h, n) { if (h == null) h = 3.5; var body = nearest(THEORIES, h).slice(0, n || 3).map(function (x) { return x.t; }).join(" "); return { theory: body, equation: equation(h).equation, entropy: entropy(body), target: h, invariant: invariant(body).invariant }; }
  // 文を解析する → { text, tokens, entropy, manifold_integral, invariant, equation, theory }
  function analyze(text) { var inv = invariant(text), th = theory(inv.entropy, 3); return { text: String(text), tokens: inv.extent, entropy: inv.entropy, manifold_integral: inv.manifold_integral, beta: inv.beta, invariant: inv.invariant, equation: th.equation, equation_entropy: entropy(th.equation), theory: th.theory }; }
  var api = { EQUATIONS: EQUATIONS, THEORIES: THEORIES, tokenize: tokenize, shannon: shannon, entropy: entropy, gamma: gamma, beta: beta, invariant: invariant, equation: equation, theory: theory, analyze: analyze };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikYamaguchi = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
