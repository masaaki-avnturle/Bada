/*
 * yamaguchi.js — Yamaguchi Generator (bada_ruby の Bada::Generator。山口 / TupleSpace の枠組みの上の、エントロピーで選ぶ生成器) を、JavaScript に移したもの
 *
 * 元: bada_ruby/lib/bada/{generator,entropy,manifold,special}.rb (書き換えていない)
 *   H  = シャノンのエントロピー (英数字の語と、日本語の 1 文字ずつを、単位にする)
 *   M  = Σ p_i / (x log x)²、x = 順位 + 2 (大域的部分積分多様体の線素を、分布で重み付けした和)
 *   Ξ  = β(H+1, M+1) / log(N+1)   (N = 単位の数)
 *   式と理論の文は、原本の雛形 (式 8 個・理論 5 個) から、エントロピーが H にいちばん近いものを選ぶ
 * 雛形の文字列は、原本の generator.rb から、そのまま取り出す (ここには書き写していない)。
 * 2.24.0 で足したもの (どれも、Ruby の原本の出力と、テストで突き合わせる):
 *   文章の生成 (text): 2 語のつながり (マルコフ連鎖) を、温度 7 通りでたどり、エントロピーが目標にいちばん近い文を選ぶ。
 *     乱数は、Ruby の Random と同じメルセンヌ・ツイスター (種 → 同じ並び) を使うので、同じ種なら、原本と同じ文になる
 *   誤りの訂正 (correct)、ミレニアム問題への理論の分解 (decompose)、サーストン・ペレルマン多様体への配置 (place)
 *     元: bada_ruby/lib/bada/{knowledge,error_correction,millennium,thurston}.rb
 * 選ばれる式は、文の文字の散らばり方で決まる。文の意味や、画像の内容を表す式ではない。
 */
(function (global) {
  "use strict";
  var FILES = { generator: "generator.rb", millennium: "millennium.rb", thurston: "thurston.rb", paper: "penrose/paper.rb", codegen: "penrose/codegen.rb", palette: "penrose/palette.rb", info: "info_engine.rb", catastrophe: "catastrophe.rb", bada_core: "../../bada/lib/core.bada", bada_manifold: "../../bada/lib/manifold.bada", bada_engines: "../../bada/lib/engines.bada", bada_app: "../../bada/app/unknown_engine.bada" };
  // 原本のソース (配布版では埋め込んだ文字列、Node ではファイル) を、書き換えずに読む
  function source(name) { return (global.BADA_YAMAGUCHI_SRC && global.BADA_YAMAGUCHI_SRC[name]) || (typeof require === "function" && typeof module !== "undefined" ? require("fs").readFileSync(require("path").join(__dirname, "..", "..", "bada_ruby", "lib", "bada", FILES[name]), "utf8") : ""); }
  var RB = source("generator");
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

  /* Ruby の Random と同じ乱数: メルセンヌ・ツイスター MT19937。種は init_genrand、実数は 53 ビット、sample は、上限までの数を、マスクして取り直す */
  function Random(seed) {
    var mt = new Uint32Array(624), idx = 624; mt[0] = seed >>> 0;
    for (var j = 1; j < 624; j++) { var p = mt[j - 1] ^ (mt[j - 1] >>> 30); mt[j] = (Math.imul(1812433253, p) + j) >>> 0; }
    function int32() {
      if (idx >= 624) { for (var k = 0; k < 624; k++) { var y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff); mt[k] = (mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0)) >>> 0; } idx = 0; }
      var v = mt[idx++]; v ^= v >>> 11; v ^= (v << 7) & 0x9d2c5680; v ^= (v << 15) & 0xefc60000; v ^= v >>> 18; return v >>> 0;
    }
    this.rand = function () { var a = int32() >>> 5, b = int32() >>> 6; return (a * 67108864 + b) / 9007199254740992; };
    this.index = function (n) { if (n < 2) return 0; var limit = n - 1, mask = limit; mask |= mask >>> 1; mask |= mask >>> 2; mask |= mask >>> 4; mask |= mask >>> 8; mask |= mask >>> 16; for (;;) { var v = (int32() & mask) >>> 0; if (v <= limit) return v; } };
    this.sample = function (arr) { return arr.length ? arr[this.index(arr.length)] : null; };
  }
  var SYMBOLS = ((RB.match(/SYMBOLS = %w\[([\s\S]*?)\]\.freeze/) || ["", ""])[1].match(/\S+/g) || []), POOL = SYMBOLS.concat((RB.match(/pool = SYMBOLS \+ %w\[([\s\S]*?)\]/) || ["", ""])[1].match(/\S+/g) || []);
  function median(a) { if (!a.length) return 0; var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  // 誤りの訂正: 中央値から遠い標本ほど、ローレンツ因子で軽くして平均する → { value, residual, samples }
  function correct(samples) {
    if (!samples || !samples.length) return { value: 0, residual: 0, samples: 0 };
    var med = median(samples), spread = Math.max(median(samples.map(function (x) { return Math.abs(x - med); })), 1e-9), acc = 0, weight = 0;
    samples.forEach(function (s) { var v = Math.min(Math.abs(Math.abs(s - med) / (spread * 6)), 0.999999), w = Math.sqrt(1 - v * v); acc += s * w; weight += w; });
    var est = weight === 0 ? med : acc / weight; return { value: est, residual: Math.sqrt(samples.reduce(function (t, s) { return t + (s - est) * (s - est); }, 0) / samples.length), samples: samples.length };
  }
  // 文章 (段落 → 文) を、知識として読む → { sentences: [{text, tokens, entropy}], median }
  function knowledge(text) {
    var out = []; String(text).replace(/\r\n/g, "\n").replace(/\r/g, "\n").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean).forEach(function (p) {
      p.split(/(?<=。|\.|\?|!|！)\s*/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { var tk = tokenize(x); if (tk.length) out.push({ text: x, tokens: tk, entropy: shannon(tk) }); });
    });
    var hs = out.map(function (x) { return x.entropy; }).sort(function (a, b) { return a - b; });
    return { sentences: out, median: hs.length ? hs[hs.length >> 1] : 0 };
  }
  /* 文章の生成 → { text, entropy, temp, target, invariant, corrected, error, corpus (知識を使ったか) }
   * opts: { seed (既定 1), corpus (文章。無ければ、枠組みの語彙から), target (目標のエントロピー), length (既定 24), seedWord } */
  // 生成器の状態 (乱数と、2 字のつながりの表)。原本の Generator と同じく、続けて文を作ると、乱数も表も、前の続きから使う
  function maker(opts) {
    opts = opts || {}; var kn = opts.corpus ? knowledge(opts.corpus) : null, big = new Map();
    if (kn) kn.sentences.forEach(function (s) { for (var i = 0; i + 1 < s.tokens.length; i++) { if (!big.has(s.tokens[i])) big.set(s.tokens[i], new Map()); var m = big.get(s.tokens[i]); m.set(s.tokens[i + 1], (m.get(s.tokens[i + 1]) || 0) + 1); } });
    return { rng: new Random(opts.seed == null ? 1 : opts.seed), kn: kn, big: big };
  }
  function text(opts) {
    opts = opts || {}; var st = opts.state || maker(opts), rng = st.rng, kn = st.kn, big = st.big, length = opts.length || 24;
    var target = opts.target != null ? opts.target : kn && kn.sentences.length ? kn.median : 3.0, usedCorpus = big.size > 0;
    function chain(temp) {
      if (!big.size) { var n = Math.max(Math.ceil(POOL.length * (temp / 3.0)), 2), sub = POOL.slice(0, n), ws = []; for (var i = 0; i < length; i++) ws.push(rng.sample(sub)); return ws; }
      var word = opts.seedWord || rng.sample(Array.from(big.keys())), out = [word];
      for (var k = 0; k < length - 1; k++) {
        if (!big.has(word)) big.set(word, new Map());      // 原本と同じく、たどった語は、続きが無くても表に入る
        var nexts = big.get(word);
        if (!nexts.size) word = rng.sample(Array.from(big.keys()));
        else { var sc = [], total = 0; nexts.forEach(function (c, w) { var v = Math.pow(c, 1 / temp); sc.push([w, v]); total += v; }); var r = rng.rand() * total, acc = 0, pick = sc[sc.length - 1][0]; for (var q = 0; q < sc.length; q++) { acc += sc[q][1]; if (r <= acc) { pick = sc[q][0]; break; } } word = pick; }
        out.push(word);
      }
      return out;
    }
    var best = null, samples = [];
    [0.3, 0.6, 0.9, 1.2, 1.6, 2.2, 3.0].forEach(function (t) { var words = chain(t), h = entropy(words.join(" ")); samples.push(h); if (!best || Math.abs(h - target) < Math.abs(best.entropy - target)) best = { text: words.join(" "), entropy: h, temp: t }; });
    best.target = target; best.invariant = invariant(best.text).invariant; best.corrected = correct(samples).value; best.error = Math.abs(best.entropy - target); best.corpus = usedCorpus; best.samples = samples; return best;
  }
  /* ミレニアム問題 7 つへの、理論の分解 (表は、原本の millennium.rb から取り出す) */
  var PROBLEMS = []; source("millennium").replace(/key: :(\w+), name: "([^"]*)", field: "([^"]*)",\s*keywords: %w\[([^\]]*)\],\s*signature: "([^"]*)",\s*link: "([^"]*)"/g, function (_, key, name, field, kw, sig, link) { PROBLEMS.push({ key: key, name: name, field: field, keywords: kw.match(/\S+/g) || [], signature: sig, link: link }); return ""; });
  function decompose(textOrTopic, top) {
    var raw = String(textOrTopic).toLowerCase(), inv = invariant(raw), xiQ = inv.invariant;
    var scored = PROBLEMS.map(function (p, i) {
      var overlap = p.keywords.filter(function (k) { return raw.indexOf(k.toLowerCase()) >= 0; }).length, xiP = p.xi == null ? (p.xi = invariant(p.signature).invariant) : p.xi, lx = Math.log(2 + Math.abs(xiQ - xiP));
      var coupling = Math.abs(lx) < 1e-15 ? Infinity : beta(xiQ + 1, xiP + 1) / lx, score = overlap + (1 / (1 + Math.abs(xiQ - xiP))) * 0.8 + coupling * 0.4;
      return { key: p.key, name: p.name, field: p.field, score: score, overlap: overlap, invariant: xiP, coupling: coupling, i: i, theory: p.name + "：ガンマ関数 Γ の大域的部分積分多様体 ∬1/(x·log x)² を起点に、" + p.link + "。(関連度 " + score.toFixed(3) + ", Ξ=" + xiP.toFixed(3) + ")" };
    }).sort(function (a, b) { return b.score - a.score || a.i - b.i; }).slice(0, top || 7);
    return { question_entropy: inv.entropy, question_invariant: xiQ, origin: "Γ → ∬ 1/(x·log x)² （ガンマ関数における大域的部分積分多様体）", dominant: scored[0].name, decomposition: scored };
  }
  /* サーストン・ペレルマン多様体への配置 (8 つの幾何の表は、原本の thurston.rb から取り出す) */
  var GEOMETRIES = []; source("thurston").replace(/\{ name: "([^"]*)",\s*curvature: (-?[\d.]+),\s*kind: :(\w+) \}/g, function (_, name, c, kind) { GEOMETRIES.push({ name: name, curvature: Number(c), kind: kind }); return ""; });
  function place(textIn) {
    var tokens = tokenize(textIn), h = shannon(tokens), ps = []; counts(tokens).forEach(function (v) { ps.push(v / tokens.length); }); ps.sort(function (a, b) { return b - a; });
    var vocab = ps.length, hn = vocab <= 1 ? 0 : h / Math.log2(vocab), geo = GEOMETRIES[Math.max(0, Math.min(GEOMETRIES.length - 1, Math.floor(hn * GEOMETRIES.length)))], fs = ps.map(function (p) { return -Math.log(p); }), f = 0, w = 0;
    ps.forEach(function (p, i) { var g2 = i < ps.length - 1 ? (fs[i + 1] - fs[i]) * (fs[i + 1] - fs[i]) : 0; f += (geo.curvature + g2) * p * element(i + 2); w += ((geo.curvature + g2) + fs[i] - ps.length) * p; });
    var g = 1, last = 1, collapsed = false; for (var s = 0; s < 20; s++) { var r = Math.abs(g) < 1e-9 ? 0 : geo.curvature / g; g -= 2 * r * 0.05; if (g <= 0) { collapsed = true; break; } last = g; }
    return { entropy: h, entropy_normalized: hn, invariant: invariant(textIn).invariant, geometry: geo.name, curvature: geo.curvature, kind: geo.kind, perelman_f: f, perelman_w: w, ricci_final: last, ricci_collapsed: collapsed };
  }
  /* カタストロフィ (カスプ) による分岐 — 原本 catastrophe.rb の decompose と同じ計算
   * V(x) = x⁴/4 + a x²/2 + b x の、つり合いの点 x³ + a x + b = 0 を解き、安定な枝ごとに、目標のエントロピーを決める */
  function cbrt(x) { return x < 0 ? -Math.pow(-x, 1 / 3) : Math.pow(x, 1 / 3); }
  function cubicRoots(p, q) {
    if (Math.abs(p) < 1e-12 && Math.abs(q) < 1e-12) return [0];
    var disc = -(4 * p * p * p + 27 * q * q);
    if (disc > 1e-12 && p < 0) { var m = 2 * Math.sqrt(-p / 3), th = Math.acos((3 * q) / (p * m)) / 3; if (th !== th) th = 0; return [0, 1, 2].map(function (k) { return m * Math.cos(th - 2 * Math.PI * k / 3); }).sort(function (x, y) { return x - y; }); }
    var d = (q / 2) * (q / 2) + (p / 3) * (p / 3) * (p / 3), sq = Math.sqrt(Math.max(d, 0)); return [cbrt(-q / 2 + sq) + cbrt(-q / 2 - sq)];
  }
  function cusp(a, b) {
    var roots = cubicRoots(a, b), br = roots.map(function (x) { var v2 = 3 * x * x + a; return { x: x, stable: v2 > 0, second_derivative: v2 }; }), disc = 4 * a * a * a + 27 * b * b;
    return { controls: [a, b], branches: br, stable_branches: br.filter(function (x) { return x.stable; }), branch_count: roots.length, on_bifurcation: Math.abs(disc) < 1e-3, discriminant: disc };
  }
  function catastrophe(textIn, span) {
    if (span == null) span = 1.5; var tokens = tokenize(textIn), h = shannon(tokens), vocab = counts(tokens).size, hn = vocab <= 1 ? 0 : h / Math.log2(vocab), xi = invariant(textIn).invariant, pl = place(textIn);
    var c = cusp(-3 * (0.2 + hn), (xi - 0.05) * 4), stable = c.stable_branches.length ? c.stable_branches : c.branches, total = stable.reduce(function (s, x) { return s + Math.exp(-Math.abs(x.second_derivative)); }, 0) + 1e-9;
    var branches = stable.map(function (x, i) { return { index: i, x: x.x, target_h: Math.max(h * (1 + span * Math.tanh(x.x / 2)), 0.3), weight: Math.exp(-Math.abs(x.second_derivative)) / total }; });
    return { entropy: h, invariant: xi, geometry: pl.geometry, perelman_f: pl.perelman_f, controls: c.controls, on_bifurcation: c.on_bifurcation, discriminant: c.discriminant, branch_count: branches.length, branches: branches };
  }
  /* 情報生成エンジン — 原本 info_engine.rb の generate と render と同じ流れ
   * 1. 質問を、サーストン・ペレルマン多様体に置く  2. カスプの安定な枝ごとに、目標のエントロピーで文を作る (乱数は、枝をまたいで続ける)  3. ミレニアム問題 7 つへ分解する
   * opts: { seed (既定 1), corpus (文章。無ければ、枠組みの語彙から), length (枝ごとの単位の数。既定 16) } */
  function info(question, opts) {
    opts = opts || {}; var pl = place(question), dc = catastrophe(question), mil = decompose(question), targets = dc.branches.map(function (b) { return b.target_h; }), st = opts.state || maker(opts);   // state を渡すと、乱数と表を、前の続きから使う (原本の InfoEngine を、使い回すとき)
    var branches = dc.branches.map(function (b) { var g = text({ state: st, target: b.target_h, length: opts.length || 16 }); return { index: b.index, equilibrium_x: b.x, weight: b.weight, target_entropy: b.target_h, text: g.text, entropy: g.entropy }; });
    return { question: String(question), placement: pl, catastrophe: { geometry: dc.geometry, controls: dc.controls, discriminant: dc.discriminant, on_bifurcation: dc.on_bifurcation, branch_count: dc.branch_count, stabilized_target: targets.length ? correct(targets).value : null }, branches: branches, millennium: mil, corpus: st.big.size > 0 };
  }
  // 表示の見出しは、原本 info_engine.rb の render から取り出す (無ければ、同じ文字を使う)
  var INFO_RB = source("info"), INFO_HEAD = (INFO_RB.match(/out << "(── [^"]*)"/) || [])[1] || "── 情報生成エンジン (Thurston–Perelman / Catastrophe / Millennium) ──";
  function infoRender(question, opts) {
    var r = info(question, opts), p = r.placement, c = r.catastrophe, m = r.millennium, out = [INFO_HEAD];
    out.push("【サーストン・ペレルマン多様体】幾何=" + p.geometry + " (曲率" + p.curvature.toFixed(2) + ") · H=" + p.entropy.toFixed(3) + " · Perelman F=" + p.perelman_f.toFixed(4) + " · Ricci" + (p.ricci_collapsed ? "=有限時間特異点(崩壊)" : "→" + p.ricci_final.toFixed(3)));
    out.push(""); out.push("【カタストロフィ分岐（情報分解の分岐点）】カスプ判別式=" + c.discriminant.toFixed(4) + (c.on_bifurcation ? " (分岐点上!)" : "") + " · 分岐数=" + c.branch_count);
    r.branches.forEach(function (b) { out.push("  分岐#" + b.index + " (x=" + b.equilibrium_x.toFixed(3) + ", 重み" + b.weight.toFixed(2) + ", 目標H=" + b.target_entropy.toFixed(2) + "): " + b.text); });
    out.push(""); out.push("【ミレニアム7問への理論分解】起点: " + m.origin); out.push("  主分解先: " + m.dominant); m.decomposition.forEach(function (d) { out.push("  - " + d.theory); });
    return out.join("\n");
  }
  var api = { source: source, Random: Random, SYMBOLS: SYMBOLS, POOL: POOL, PROBLEMS: PROBLEMS, GEOMETRIES: GEOMETRIES, correct: correct, knowledge: knowledge, text: text, decompose: decompose, place: place, maker: maker, cusp: cusp, catastrophe: catastrophe, info: info, infoRender: infoRender, EQUATIONS: EQUATIONS, THEORIES: THEORIES, tokenize: tokenize, shannon: shannon, entropy: entropy, gamma: gamma, beta: beta, invariant: invariant, equation: equation, theory: theory, analyze: analyze };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikYamaguchi = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
