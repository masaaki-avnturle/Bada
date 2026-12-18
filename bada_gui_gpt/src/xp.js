/* ====================================================================
 * Bada GUI GPT "Bifröst" — xp.js
 * --------------------------------------------------------------------
 *   7b. Bada XP   bada_ruby/mobile/www (Ruby OmegaChat の PWA 移植) のうち、
 *                 鍵なしで動く中核をそのまま移した 21 番目のシステム。
 *                 計算機 / 要約 / キーワード / 文字数 / シャノン不変量 Ξ /
 *                 未知事前エンジン (多様体配置 → 基底核選択 → 証明・回路・情報)
 *
 * 【正直な範囲】ここは決定的なローカル計算だけです。Bada XP 本体が持つ
 * 「本物の LLM 接続」と API キーはこのアプリからは読みも送りもしません
 * (キーは Bada XP 自身の localStorage に残ります)。会話 AI が必要なときは
 * 🏛 Asgard OS から Bada XP を開いてください。
 * ==================================================================== */
(function (root) {
"use strict";
var B = root.Bifrost;
  var LG = 7, LC = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
                    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(x) {
    if (x === 0) return Infinity;
    if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
    x -= 1; var a = LC[0], t = x + LG + 0.5;
    for (var i = 1; i < LG + 2; i++) a += LC[i] / (x + i);
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  }
  function logGamma(x) { return Math.log(Math.abs(gamma(x))); }
  function beta(p, q) { return Math.exp(logGamma(p) + logGamma(q) - logGamma(p + q)); }
  function zetaGauge(p, q, x) { var lx = Math.log(x); return Math.abs(lx) < 1e-15 ? Infinity : beta(p, q) / lx; }
  function xLogX(x) { return x <= 0 ? 0 : x * Math.log(x); }
  var TOKEN_RE = /[A-Za-z0-9_]+|[一-鿿぀-ゟ゠-ヿ]/g;
  function tokenize(s) { return String(s).match(TOKEN_RE) || []; }
  function freqOf(tokens) { var f = {}; tokens.forEach(function (t) { f[t] = (f[t] || 0) + 1; }); return f; }
  function shannon(tokens) {
    if (!tokens.length) return 0;
    var f = freqOf(tokens), n = tokens.length, h = 0;
    Object.keys(f).forEach(function (k) { var p = f[k] / n; h -= p * Math.log2(p); });
    return h;
  }
  function distribution(tokens) {
    var f = freqOf(tokens), n = tokens.length;
    return Object.keys(f).map(function (t) { return [t, f[t] / n]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function manifoldElement(x) { if (x <= 1) return 1; var xl = xLogX(x); return Math.abs(xl) < 1e-9 ? 1 : 1 / (xl * xl); }
  function integral(dist) { return dist.reduce(function (s, e, i) { return s + e[1] * manifoldElement(i + 2); }, 0); }
  function xi(text) {
    var tk = tokenize(text);
    return zetaGauge(shannon(tk) + 1, integral(distribution(tk)) + 1, tk.length + 1);
  }
  function ofEntropy(s) { return shannon(tokenize(s)); }
  function place(q) {
    var tk = tokenize(q), H = shannon(tk), M = integral(distribution(tk)), N = tk.length;
    return { H: H, M: M, N: N, xi: xi(q), beta: beta(H + 1, M + 1) };
  }

  var EQUATIONS = [
    "ζ(s) = β(p,q)/log x = x·log x", "β(p,q) = Γ(p)Γ(q)/Γ(p+q)",
    "∬ 1/(x·log x)² dx_m = π(χ,x)∇ d∇", "□ = 2(sin(ix·log x) + cos(ix·log x))",
    "∮ e^{-□} d□ = π e,  e^π ≅ π^e", "H = -Σ p·log₂ p,  Ξ = β(H+1, M+1)/log(N+1)",
    "⊕(iℏ∇)^⊕L = e^{-x·log x}", "Γ′(γ) dx_m = T,  ζ(s) e^{-f} dV = β(p,q)/log x"
  ];
  function localEquation(q) {
    var target = ofEntropy(q);
    return EQUATIONS.slice().sort(function (a, b) { return Math.abs(ofEntropy(a) - target) - Math.abs(ofEntropy(b) - target); })[0];
  }

  /* ---- 計算機 (再帰下降。eval は使わない) ---- */
  function mathEval(input) {
    var s = String(input).replace(/Γ/g, "gamma").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/[×]/g, "*").replace(/[÷]/g, "/")
      .replace(/[−–—]/g, "-").replace(/[（]/g, "(").replace(/[）]/g, ")").replace(/[，]/g, ",");
    var i = 0;
    var FUNC = { sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2, log10: Math.log10,
      sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
      floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign,
      gamma: gamma, fact: function (x) { return gamma(x + 1); }, factorial: function (x) { return gamma(x + 1); },
      beta: beta, pow: Math.pow, atan2: Math.atan2, max: Math.max, min: Math.min, hypot: Math.hypot };
    var CONST = { pi: Math.PI, e: Math.E, euler: Math.E, tau: 2 * Math.PI };
    function ws() { while (i < s.length && /\s/.test(s[i])) i++; }
    function pk() { ws(); return s[i]; }
    function expr() { var v = term(); for (;;) { var c = pk(); if (c === "+") { i++; v += term(); } else if (c === "-") { i++; v -= term(); } else break; } return v; }
    function term() { var v = unary(); for (;;) { var c = pk(); if (c === "*") { i++; v *= unary(); } else if (c === "/") { i++; v /= unary(); } else if (c === "%") { i++; v %= unary(); } else break; } return v; }
    function unary() { var c = pk(); if (c === "-") { i++; return -unary(); } if (c === "+") { i++; return unary(); } return pow(); }
    function pow() { var b = postfix(); if (pk() === "^") { i++; return Math.pow(b, unary()); } return b; }
    function postfix() { var v = atom(); while (pk() === "!") { i++; v = gamma(v + 1); } return v; }
    function atom() {
      ws();
      if (s[i] === "(") { i++; var v = expr(); ws(); if (s[i] !== ")") throw new Error("paren"); i++; return v; }
      var num = /^\d*\.?\d+([eE][+\-]?\d+)?/.exec(s.slice(i));
      if (num) { i += num[0].length; return parseFloat(num[0]); }
      var nm = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
      if (nm) {
        var name = nm[0].toLowerCase(); i += nm[0].length; ws();
        if (s[i] === "(") {
          i++; var args = [expr()]; ws();
          while (s[i] === ",") { i++; args.push(expr()); ws(); }
          if (s[i] !== ")") throw new Error("paren");
          i++;
          if (Object.prototype.hasOwnProperty.call(FUNC, name)) return FUNC[name].apply(null, args);
          throw new Error("unknown function " + name);
        }
        if (Object.prototype.hasOwnProperty.call(CONST, name)) return CONST[name];
        throw new Error("unknown name " + name);
      }
      throw new Error("unexpected '" + (s[i] || "end") + "'");
    }
    var v = expr(); ws();
    if (i < s.length) throw new Error("trailing '" + s.slice(i) + "'");
    return v;
  }
  function fmtNum(v) {
    if (!isFinite(v)) return String(v);
    if (Number.isInteger(v)) return String(v);
    var n = Math.round(v);
    if (Math.abs(v - n) <= 1e-12 * Math.max(1, Math.abs(v))) return String(n);   /* 12! などガンマ経由の整数 */
    return String(Math.round(v * 1e10) / 1e10);
  }
  function asMath(q) {
    var s = q.replace(/[？?＝]/g, "").replace(/(は|を計算して?|を求めて|計算して|the value of|value of)/gi, "").trim();
    s = s.replace(/([0-9.]+)\s*の\s*階乗/g, "factorial($1)").replace(/([0-9.]+)\s*の\s*平方根/g, "sqrt($1)")
      .replace(/([0-9.]+)\s*の\s*二乗/g, "($1)^2").replace(/([0-9.]+)\s*の\s*三乗/g, "($1)^3")
      .replace(/たす/g, "+").replace(/ひく/g, "-").replace(/かける/g, "*").replace(/わる/g, "/");
    if (!/[0-9]/.test(s)) return null;
    if (!/^[\s0-9+\-*/^%().!,A-Za-z_Γπ×÷√（），]+$/.test(s)) return null;
    return s;
  }

  /* ---- 文章の道具 ---- */
  function stripCmd(q) {
    return q.replace(/^(要約して?|まとめて?|要約|キーワード(抽出)?|文字数|単語数|トークン数|カウント|エントロピー|不変量|summarize|summary|keywords?|count|entropy)\s*[:：]?\s*/i, "").trim();
  }
  function splitSentences(t) { return t.split(/[。．.!?！？\n]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 1; }); }
  function summarize(text, k) {
    k = k || 3;
    var sents = splitSentences(text);
    if (sents.length <= k) return text.trim();
    var freq = freqOf(tokenize(text));
    var scored = sents.map(function (sen, idx) { var tk = tokenize(sen); return { sen: sen, idx: idx, sc: tk.reduce(function (a, w) { return a + (freq[w] || 0); }, 0) / (tk.length || 1) }; });
    return scored.slice().sort(function (a, b) { return b.sc - a.sc; }).slice(0, k).sort(function (a, b) { return a.idx - b.idx; })
      .map(function (x) { return x.sen; }).join("。 ") + "。";
  }
  var STOP = {};
  "の に は を が と で て た し も へ や か な this that the a an of to and is in for on at it です ます する いる ある こと これ それ".split(" ").forEach(function (w) { STOP[w] = 1; });
  function keywords(text, k) {
    k = k || 8;
    var freq = freqOf(tokenize(text).filter(function (w) { return !STOP[w]; }));
    return Object.keys(freq).map(function (w) { return [w, freq[w]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, k);
  }
  function counts(text) { return { chars: Array.from(text).length, tokens: tokenize(text).length, lines: text.split(/\n/).length }; }

  var KB = [
    { k: ["ξ", "不変量", "invariant"], a: "Ξ は大域的部分積分多様体のエントロピー不変量で、Ξ = β(H+1, M+1) / log(N+1)。H はシャノンエントロピー、M は多様体線素 1/(x·log x)² の積分、N はトークン数です。" },
    { k: ["エントロピー", "entropy", "シャノン", "shannon"], a: "シャノンのエントロピー H = −Σ p·log₂ p(bit)。テキストを送ると実際に計算します。例: 「エントロピー こんにちは世界」" },
    { k: ["ガンマ", "gamma", "Γ", "階乗", "factorial"], a: "ガンマ関数 Γ(n)=(n−1)!(自然数で)。「Γ(5)」「gamma(5)」「5!」で実計算できます。" },
    { k: ["bada xp", "badaxp"], a: "Bada XP は Bada の ChatGPT 分派です。ここ(Bifröst)には鍵なしで動く中核 — 計算・要約・キーワード・文字数・不変量 Ξ・未知事前エンジン — が結合されています。バージョン切替と本物の LLM 接続は 🏛 Asgard OS の Bada XP 本体にあります。" },
    { k: ["円周率", "pi", "π"], a: "π ≒ 3.141592653589793。「pi*2」などで計算に使えます。" }
  ];
  function capabilities() {
    return "【Bada XP — 鍵なしで使える機能】\n" +
      "・計算機: 「2+2」「sqrt(2)」「Γ(7)」「5!」「log2(8)」「beta(2,3)」「12 の階乗」\n" +
      "・要約: 「要約 <文章>」\n・キーワード: 「キーワード <文章>」\n・文字数: 「文字数 <文章>」\n" +
      "・エントロピー / 不変量 Ξ: 「エントロピー <文章>」\n" +
      "・それ以外の問い: 未知事前エンジン(多様体配置 → 基底核選択 → 証明・回路・方程式・情報)\n" +
      "・アプリ生成 / バージョン切替 / 本物の LLM 接続は Bada XP 本体(🏛 Asgard OS)で";
  }

  /* ---- 未知事前エンジン (決定的。問いの文字列から種を作る) ---- */
  function seedFromText(t) { var h = 2166136261 >>> 0; Array.from(String(t)).forEach(function (ch) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }); return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function isPrime(m) { if (m < 2) return false; for (var d = 2; d * d <= m; d++) if (m % d === 0) return false; return true; }
  function proveAbout(q) {
    var r = rng(seedFromText(q)), N = 3 + Math.floor(r() * 8);
    var cands = [
      function () { var s = 0; for (var k = 1; k <= N; k++) s += k; var closed = N * (N + 1) / 2;
        return { claim: "Σ_{k=1}^{" + N + "} k = " + N + "·(" + N + "+1)/2", verdict: s === closed ? "proved" : "disproved",
          detail: "左辺=" + s + "、右辺=" + closed + "。この N について一致(一般の n は数学的帰納法で成立)。" }; },
      function () { var all = true; for (var n = 0; n < 4; n++) { var v = (n * n) % 4; if (!(v === 0 || v === 1)) all = false; }
        return { claim: "任意の整数 n について n² ≡ 0 または 1 (mod 4)", verdict: all ? "proved" : "disproved",
          detail: "剰余系 n∈{0,1,2,3} を網羅: n² mod 4 = {0,1,0,1}。剰余に閉じるので全整数で成立(網羅的決定)。" }; },
      function () { var cx = null; for (var n = 0; n <= 41; n++) { if (!isPrime(n * n - n + 41)) { cx = n; break; } }
        return { claim: "任意の n≥0 で n²−n+41 は素数", verdict: "disproved",
          detail: "反例 n=" + cx + ": " + cx + "²−" + cx + "+41 = " + (cx * cx - cx + 41) + " は 41 で割り切れる合成数。" }; },
      function () { var prev = null, mono = true;
        for (var n = 1; n <= 6; n++) { var x = xi(new Array(n + 1).join("多様体")); if (prev !== null && x > prev + 1e-9) mono = false; prev = x; }
        return { claim: "同一トークン反復に対し不変量 Ξ は単調非増加", verdict: mono ? "open" : "disproved",
          detail: "n=1..6 を数値評価。" + (mono ? "反例は見つからず(経験的証拠のみ)。厳密証明は未確定 = open。" : "反例を検出。") }; }
    ];
    return cands[Math.floor(r() * cands.length)]();
  }
  function proveText(q) {
    var p = proveAbout(q), mark = p.verdict === "proved" ? "✓ 証明 (proved)" : p.verdict === "disproved" ? "✗ 反証 (disproved)" : "△ 未解決 (open)";
    return "【未知事前エンジン: 健全な証明】\n命題: " + p.claim + "\n判定: " + mark + "\n根拠: " + p.detail +
      "\n(決定可能なものだけ proved / 反例があれば disproved / 未確定は open。問いそのものの証明ではなく、問いを種に選んだ命題です)";
  }
  function salience(q, words) { var s = 0, ql = q.toLowerCase(); words.forEach(function (w) { if (ql.indexOf(w.toLowerCase()) >= 0) s += 1; }); return s; }
  function basalSelect(q) {
    var r = rng(seedFromText(q) ^ 0x9e3779b9);
    var acts = [
      { name: "prove", sal: 0.2 + salience(q, ["証明", "予想", "定理", "prove", "conjecture", "真", "偽", "素数", "整数"]) },
      { name: "circuit", sal: 0.1 + salience(q, ["回路", "fpga", "verilog", "soc", "チップ", "ハード", "npu", "微小管"]) },
      { name: "equation", sal: 0.2 + salience(q, ["方程式", "式", "公式", "equation", "ガンマ", "ベータ", "ゼータ"]) },
      { name: "info", sal: 0.6 }
    ];
    var T = 0.8, ex = acts.map(function (a) { return Math.exp(a.sal / T); }), Z = ex.reduce(function (a, b) { return a + b; }, 0), p = r() * Z, c = 0;
    for (var i = 0; i < acts.length; i++) { c += ex[i]; if (p <= c) return acts[i].name; }
    return "info";
  }
  function qnpuVerilog(lanes, nmt) {
    lanes = lanes || 4; nmt = nmt || 8;
    return ["// Auto-generated by Bada XP 未知事前エンジン — microtubule oscillator + NPU SoC (教材用の骨組み)",
      "module fpga_soc #(parameter LANES=" + lanes + ", NMT=" + nmt + ") (",
      "  input clk, input rst, input signed [15:0] in_vec, output reg signed [31:0] out);",
      "  reg [15:0] omega [0:NMT-1];   // 発振器の周波数表",
      "  reg signed [31:0] mac;        // NPU 乗加算",
      "  integer k;",
      "  initial for (k=0;k<NMT;k=k+1) omega[k] = 16'd1000 + k*137;",
      "  always @(posedge clk) begin",
      "    if (rst) begin out <= 0; mac <= 0; end",
      "    else begin",
      "      mac <= mac + in_vec * $signed(omega[0]);",
      "      out <= mac;",
      "    end",
      "  end",
      "endmodule"].join("\n");
  }
  function infoDerive(q) {
    var p = place(q);
    return "【未知事前エンジン: 情報生成(ガンマ多様体)】\n問いを大域的部分積分多様体 M 上に配置しました。\n" +
      "・シャノン H = " + p.H.toFixed(3) + " bit / 多様体積分 M = " + p.M.toFixed(3) + " / 語数 N = " + p.N + "\n" +
      "・不変量 Ξ = β(H+1, M+1) / log(N+1) = " + p.xi.toFixed(4) + "(β = " + p.beta.toFixed(3) + ")\n" +
      "これは文の統計量から決まる座標で、内容を理解した回答ではありません。会話として答えてほしいときは Bada XP 本体で LLM を接続してください。";
  }

  /* 入口: Bada XP の offlineAnswer と同じ順で振り分ける → { mode, text, ... } */
  function answer(question) {
    var q = String(question || "").replace(/@xp/gi, "").replace(/bada\s*xp\s*(?:で|に|、|,|:|：)?/i, "").trim();
    if (!q || /help|ヘルプ|使い方|つかいかた|何ができ|できること/i.test(q)) return { mode: "help", text: capabilities() };
    var ex = asMath(q);
    if (ex !== null) { try { var v = mathEval(ex); if (isFinite(v)) return { mode: "calc", expr: ex, value: v, text: q + "\n= " + fmtNum(v) }; } catch (e) { /* 式でなければ次へ */ } }
    var after = stripCmd(q), hasCmd = after !== q;
    var src = (after && hasCmd && !/^(とは|って|何|の意味|を教え|\?|？)/.test(after)) ? after : "";
    if (/要約|まとめ|summary|summarize/i.test(q) && hasCmd)
      return src ? { mode: "summary", summary: summarize(src, 3), text: "【要約】\n" + summarize(src, 3) } : { mode: "summary", text: "要約する文章を「要約 …」の形で送ってください。" };
    if (/キーワード|keyword|頻出/i.test(q) && hasCmd) {
      var kw = src ? keywords(src) : [];
      return src ? { mode: "keywords", keywords: kw, text: "【キーワード】\n" + kw.map(function (e) { return e[0] + "(" + e[1] + ")"; }).join(", ") } : { mode: "keywords", text: "キーワードを抽出する文章を送ってください。" };
    }
    if (/文字数|何文字|単語数|トークン数|カウント|count|word count/i.test(q) && hasCmd) {
      var c = counts(src || q);
      return { mode: "counts", counts: c, text: "文字数 " + c.chars + " / トークン " + c.tokens + " / 行 " + c.lines };
    }
    if (/エントロピー|entropy|不変量|Ξ|ξ|\bxi\b/i.test(q) && src) {
      var p = place(src);
      return { mode: "entropy", place: p, text: "H = " + p.H.toFixed(4) + " bits / Ξ = " + p.xi.toFixed(4) + " / N = " + p.N + " tokens" };
    }
    if (/証明|予想|prove|定理|conjecture|反証/i.test(q)) return { mode: "prove", proof: proveAbout(q), text: proveText(q) };
    if (/回路|fpga|verilog|soc|チップ|ハードウェア|ハード化/i.test(q)) return { mode: "circuit", code: qnpuVerilog(4, 8), text: "【未知事前エンジン: FPGA 回路の骨組み】" };
    if (/方程式|公式|equation/i.test(q)) return { mode: "equation", equation: localEquation(q), place: place(q), text: "【未知事前エンジン: 方程式】\n" + localEquation(q) + "\n" + infoDerive(q) };
    var ql = q.toLowerCase();
    for (var i = 0; i < KB.length; i++) if (KB[i].k.some(function (k) { return ql.indexOf(k.toLowerCase()) >= 0; })) return { mode: "kb", text: KB[i].a };
    var act = basalSelect(q);
    if (act === "prove") return { mode: "prove", proof: proveAbout(q), text: proveText(q) };
    if (act === "circuit") return { mode: "circuit", code: qnpuVerilog(4, 8), text: "【未知事前エンジン: FPGA 回路の骨組み】" };
    if (act === "equation") return { mode: "equation", equation: localEquation(q), place: place(q), text: "【未知事前エンジン: 方程式】\n" + localEquation(q) + "\n" + infoDerive(q) };
    return { mode: "info", place: place(q), text: infoDerive(q) };
  }

  B.xp = { gamma: gamma, beta: beta, tokenize: tokenize, shannon: shannon, xi: xi, place: place, mathEval: mathEval, asMath: asMath, fmtNum: fmtNum,
    summarize: summarize, keywords: keywords, counts: counts, proveAbout: proveAbout, basalSelect: basalSelect, qnpuVerilog: qnpuVerilog,
    equation: localEquation, answer: answer, capabilities: capabilities };

  /* ---- BadaMostik の 21 番目のシステムとして登録 ---- */
  var sys = { id: "xp", icon: "🪟", name: "Bada XP", dir: "bada_ruby/mobile", kw: ["bada xp", "badaxp", "計算", "階乗", "平方根", "要約", "キーワード", "文字数", "エントロピー", "不変量", "Ξ"],
    metaphor: { vehicle: ["そろばん", "手帳"], tenor: "鍵なしで手元で答える分派 (計算・要約・不変量 Ξ)", ground: "電気(API キー)が無くても、珠をはじけば答えが出る" },
    example: "12 の階乗を計算して",
    run: function (text, ctx) {
      var a = answer(text), out = { text: a.text, xp: a };
      if (ctx && ctx.fallback) out.text += "\n(どのシステムの言葉にも当たらなかったので、Bada XP の鍵なしエンジンが受けました。「ヘルプ」で各システムの呼び方が出ます)";
      if (a.mode === "calc") out.gui = { type: "kv", pairs: [["式", a.expr], ["値", fmtNum(a.value)]] };
      else if (a.mode === "keywords" && a.keywords) out.gui = { type: "bars", items: a.keywords.map(function (e) { return { label: e[0], value: e[1] }; }) };
      else if (a.mode === "counts") out.gui = { type: "kv", pairs: [["文字数", a.counts.chars], ["トークン", a.counts.tokens], ["行", a.counts.lines]] };
      else if (a.mode === "circuit") out.gui = { type: "code", text: a.code };
      else if (a.place) out.gui = { type: "kv", pairs: [["H (bit)", a.place.H.toFixed(4)], ["M", a.place.M.toFixed(4)], ["N", a.place.N], ["β(H+1, M+1)", a.place.beta.toFixed(4)], ["Ξ", a.place.xi.toFixed(4)]] };
      else if (a.mode === "help" || a.mode === "kb") out.gui = { type: "apps", ids: ["bada_xp"] };
      return out;
    } };
  B.mostik.systems.push(sys);
  B.mostik.byId.xp = sys;
  B.mostik.peers.push("xp");
})(typeof globalThis !== "undefined" ? globalThis : this);
