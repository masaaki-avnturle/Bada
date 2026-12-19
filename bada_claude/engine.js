/*
 * BadaClaude engine — 生成(想像)と健全な検証を分ける対話エンジン
 *
 * 依存ゼロ。ブラウザでは window.BadaClaude、Node では module.exports。
 *
 *   検証器   verify(claim)        多項式の和・整除性・多項式恒等式を厳密に判定
 *   生成器   imagine(seed, n)     命題を想像する(真偽を混ぜる)
 *   LLM 接続 buildRequest / parseResponse / callClaude
 *   言語     Bigram               マルコフ連鎖と未知データのパープレキシティ
 *   信号     erode/dilate/open/close, bandPowers, spectralEntropy
 *   探索     gpUcbSearch          ガウス過程 + 上側信頼限界
 *
 * 健全性の方針: verify が proved / disproved を返すのは、厳密な計算で
 * 決定できた場合だけ。それ以外は unknown を返し、経験的な確認は evidence
 * として分けて示す。
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BadaClaude = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.2.0";

  /* ───────────────────────── 有理数 (BigInt) ───────────────────────── */

  function gcd(a, b) {
    if (a < 0n) a = -a;
    if (b < 0n) b = -b;
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }
  function frac(n, d) {
    n = BigInt(n); d = d === undefined ? 1n : BigInt(d);
    if (d === 0n) throw new Error("0 で割ることはできません");
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  }
  var F0 = frac(0), F1 = frac(1);
  function fadd(a, b) { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  function fsub(a, b) { return frac(a.n * b.d - b.n * a.d, a.d * b.d); }
  function fmul(a, b) { return frac(a.n * b.n, a.d * b.d); }
  function fdiv(a, b) { return frac(a.n * b.d, a.d * b.n); }
  function fzero(a) { return a.n === 0n; }
  function feq(a, b) { return a.n === b.n && a.d === b.d; }
  function fstr(a) { return a.d === 1n ? String(a.n) : a.n + "/" + a.d; }

  /* ───────────────────────── 多項式 ───────────────────────── */

  var MAX_DEGREE = 60;

  function ptrim(p) {
    var i = p.length;
    while (i > 0 && fzero(p[i - 1])) i--;
    return p.slice(0, i);
  }
  function pconst(c) { return ptrim([c]); }
  function pvar() { return [F0, F1]; }
  function padd(a, b) {
    var out = [], n = Math.max(a.length, b.length);
    for (var i = 0; i < n; i++) out.push(fadd(a[i] || F0, b[i] || F0));
    return ptrim(out);
  }
  function pneg(a) { return a.map(function (c) { return frac(-c.n, c.d); }); }
  function psub(a, b) { return padd(a, pneg(b)); }
  function pmul(a, b) {
    if (!a.length || !b.length) return [];
    if (a.length + b.length - 2 > MAX_DEGREE) throw new Error("次数が大きすぎます(上限 " + MAX_DEGREE + ")");
    var out = [];
    for (var k = 0; k < a.length + b.length - 1; k++) out.push(F0);
    for (var i = 0; i < a.length; i++)
      for (var j = 0; j < b.length; j++) out[i + j] = fadd(out[i + j], fmul(a[i], b[j]));
    return ptrim(out);
  }
  function ppow(a, e) {
    var out = [F1];
    for (var i = 0; i < e; i++) out = pmul(out, a);
    return out;
  }
  function peval(p, x) {
    var acc = F0;
    for (var i = p.length - 1; i >= 0; i--) acc = fadd(fmul(acc, x), p[i]);
    return acc;
  }
  function pcompose(p, q) {
    var acc = [];
    for (var i = p.length - 1; i >= 0; i--) acc = padd(pmul(acc, q), pconst(p[i]));
    return acc;
  }
  function pequal(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!feq(a[i], b[i])) return false;
    return true;
  }
  function pdeg(p) { return p.length - 1; }
  function pstr(p, v) {
    v = v || "x";
    if (!p.length) return "0";
    var parts = [];
    for (var i = p.length - 1; i >= 0; i--) {
      var c = p[i];
      if (fzero(c)) continue;
      var neg = c.n < 0n, abs = frac(neg ? -c.n : c.n, c.d);
      var isOne = abs.n === 1n && abs.d === 1n;
      var mono = i === 0 ? "" : i === 1 ? v : v + "^" + i;
      var body = i === 0 ? fstr(abs) : isOne ? mono : fstr(abs) + " " + mono;
      parts.push((parts.length ? (neg ? " - " : " + ") : neg ? "-" : "") + body);
    }
    return parts.join("");
  }
  /* 点列 (x_i, y_i) を通る多項式(ラグランジュ補間、厳密) */
  function pinterp(xs, ys) {
    var out = [];
    for (var i = 0; i < xs.length; i++) {
      var term = [F1], denom = F1;
      for (var j = 0; j < xs.length; j++) {
        if (j === i) continue;
        term = pmul(term, [frac(-xs[j].n, xs[j].d), F1]);
        denom = fmul(denom, fsub(xs[i], xs[j]));
      }
      var scale = fdiv(ys[i], denom);
      out = padd(out, term.map(function (c) { return fmul(c, scale); }));
    }
    return ptrim(out);
  }

  /* ───────────────────────── 式の構文解析 ───────────────────────── */

  var SUPERS = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };

  function normalize(s) {
    /* 上付き数字は NFKC で普通の数字になってしまうので、先に ^ へ直す */
    s = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) {
      return "^" + m.split("").map(function (ch) { return SUPERS[ch]; }).join("");
    }).normalize("NFKC");
    return s.replace(/[−–—]/g, "-").replace(/[×·・]/g, "*").replace(/÷/g, "/").replace(/\s+/g, " ").trim();
  }

  function tokenizeExpr(s) {
    var toks = [], i = 0;
    while (i < s.length) {
      var ch = s[i];
      if (ch === " ") { i++; continue; }
      if (/[0-9]/.test(ch)) {
        var j = i;
        while (j < s.length && /[0-9]/.test(s[j])) j++;
        toks.push({ t: "num", v: s.slice(i, j) }); i = j; continue;
      }
      if (/[A-Za-z]/.test(ch)) {
        var k = i;
        while (k < s.length && /[A-Za-z]/.test(s[k])) k++;
        toks.push({ t: "id", v: s.slice(i, k) }); i = k; continue;
      }
      if ("+-*/^()".indexOf(ch) >= 0) { toks.push({ t: ch }); i++; continue; }
      throw new Error("解釈できない文字: 「" + ch + "」");
    }
    return toks;
  }

  /* 一変数の多項式式を解析する。variable 以外の識別子は誤り。 */
  function parsePoly(src, variable) {
    var s = normalize(src);
    if (!s) throw new Error("式が空です");
    if (s.length > 500) throw new Error("式が長すぎます");
    var toks = tokenizeExpr(s), pos = 0;
    function peek() { return toks[pos]; }
    function startsPrimary(t) { return t && (t.t === "num" || t.t === "id" || t.t === "("); }
    function primary() {
      var t = toks[pos];
      if (!t) throw new Error("式が途中で終わっています");
      if (t.t === "num") { pos++; return pconst(frac(BigInt(t.v))); }
      if (t.t === "id") {
        if (t.v !== variable) throw new Error("変数は " + variable + " だけ使えます(「" + t.v + "」は使えません)");
        pos++; return pvar();
      }
      if (t.t === "(") {
        pos++;
        var e = expr();
        if (!peek() || peek().t !== ")") throw new Error("閉じ括弧がありません");
        pos++; return e;
      }
      throw new Error("ここに「" + t.t + "」は置けません");
    }
    function power() {
      var base = primary();
      if (peek() && peek().t === "^") {
        pos++;
        var t = toks[pos];
        if (!t || t.t !== "num") throw new Error("指数は 0 以上の整数にしてください");
        pos++;
        var e = Number(t.v);
        if (e > MAX_DEGREE) throw new Error("指数が大きすぎます");
        return ppow(base, e);
      }
      return base;
    }
    function unary() {
      if (peek() && peek().t === "-") { pos++; return pneg(unary()); }
      if (peek() && peek().t === "+") { pos++; return unary(); }
      return power();
    }
    function term() {
      var acc = unary();
      for (;;) {
        var t = peek();
        if (t && t.t === "*") { pos++; acc = pmul(acc, unary()); }
        else if (t && t.t === "/") {
          pos++;
          var d = unary();
          if (d.length !== 1) throw new Error("割る数は 0 でない定数にしてください");
          acc = acc.map(function (c) { return fdiv(c, d[0]); });
        }
        else if (startsPrimary(t)) acc = pmul(acc, power());
        else break;
      }
      return acc;
    }
    function expr() {
      var acc = term();
      for (;;) {
        var t = peek();
        if (t && t.t === "+") { pos++; acc = padd(acc, term()); }
        else if (t && t.t === "-") { pos++; acc = psub(acc, term()); }
        else break;
      }
      return acc;
    }
    var out = expr();
    if (pos < toks.length) throw new Error("式の末尾を解釈できません");
    return out;
  }

  function variablesOf(src) {
    var seen = {}, m, re = /[A-Za-z]+/g, s = normalize(src);
    while ((m = re.exec(s))) seen[m[0]] = true;
    return Object.keys(seen);
  }

  /* ───────────────────────── 検証器 ───────────────────────── */

  var MAX_MODULUS = 100000;
  var COLLATZ_LIMIT = 200000;

  function verdict(status, kind, fields) {
    var v = { status: status, kind: kind, method: "", steps: [], counterexample: null, evidence: null, normalized: "" };
    for (var k in fields) v[k] = fields[k];
    return v;
  }
  function unknown(kind, reason, extra) {
    var f = { method: "判定できる型に当てはまらない", steps: [reason] };
    for (var k in extra || {}) f[k] = extra[k];
    return verdict("unknown", kind, f);
  }

  function splitTopLevel(s, ch) {
    var depth = 0;
    for (var i = 0; i < s.length; i++) {
      if (s[i] === "(") depth++;
      else if (s[i] === ")") depth--;
      else if (s[i] === ch && depth === 0) return [s.slice(0, i), s.slice(i + 1)];
    }
    return null;
  }

  /* 和 Σ_{k=a}^{n} P(k) の閉形式 */
  function sumClosedForm(P, a) {
    var pts = pdeg(P) < 0 ? 2 : pdeg(P) + 2, xs = [], ys = [], acc = F0;
    for (var i = 0; i < pts; i++) {
      var x = frac(BigInt(a + i));
      acc = fadd(acc, peval(P, x));
      xs.push(x); ys.push(acc);
    }
    return pinterp(xs, ys);
  }

  /* 以下の三つは、解析済みの多項式を受け取って判定する(文字列を経由しない) */
  function verifySumP(P, Q, idx, lower, upper) {
    var a = frac(BigInt(lower));
    var norm = "sum(" + idx + "=" + lower + ".." + upper + ", " + pstr(P, idx) + ") = " + pstr(Q, upper);
    var steps = [];
    var baseL = peval(P, a), baseR = peval(Q, a);
    var diff = psub(Q, pcompose(Q, [frac(-1), F1]));
    var baseOk = feq(baseL, baseR), stepOk = pequal(diff, P);
    steps.push("基底 " + upper + " = " + lower + ": 左辺 " + fstr(baseL) + "、右辺 " + fstr(baseR) + (baseOk ? " — 一致" : " — 不一致"));
    steps.push("差分 Q(" + upper + ") − Q(" + upper + "−1) = " + pstr(diff, upper) + "、和の一般項 = " + pstr(P, upper) + (stepOk ? " — 多項式として一致" : " — 不一致"));
    if (baseOk && stepOk) {
      steps.push("基底と差分が一致するので、数学的帰納法によりすべての " + upper + " ≥ " + lower + " で成立");
      return verdict("proved", "sum", { method: "閉形式の差分と数学的帰納法", steps: steps, normalized: norm });
    }
    var S = sumClosedForm(P, lower), acc = F0, cx = null;
    for (var i = 0; i <= Math.max(pdeg(P), pdeg(Q)) + 3; i++) {
      var x = frac(BigInt(lower + i));
      acc = fadd(acc, peval(P, x));
      var r = peval(Q, x);
      if (!feq(acc, r)) { cx = {}; cx[upper] = lower + i; cx.lhs = fstr(acc); cx.rhs = fstr(r); break; }
    }
    steps.push("正しい閉形式は " + pstr(S, upper));
    return verdict("disproved", "sum", { method: "閉形式の比較と反例", steps: steps, counterexample: cx, normalized: norm, corrected: pstr(S, upper) });
  }

  function verifyDividesP(m, P, v) {
    var norm = m + " | " + pstr(P, v);
    if (m <= 0n) return unknown("divides", "法は正の整数にしてください", { normalized: norm });
    if (m > BigInt(MAX_MODULUS)) return unknown("divides", "法が大きすぎます(上限 " + MAX_MODULUS + ")", { normalized: norm });
    for (var i = 0; i < P.length; i++)
      if (P[i].d !== 1n) return unknown("divides", "係数が整数でない多項式は、剰余の周期が法と一致しないため判定しません", { normalized: norm });
    var steps = ["整数係数の多項式の値を " + m + " で割った余りは、" + v + " を " + m + " で割った余りだけで決まる"];
    for (var r = 0n; r < m; r++) {
      var acc = 0n;
      for (var k = P.length - 1; k >= 0; k--) acc = (((acc * r + P[k].n) % m) + m) % m;
      if (acc !== 0n) {
        var cx = {}; cx[v] = Number(r); cx.remainder = Number(acc);
        steps.push(v + " ≡ " + r + " のとき余りは " + acc + " であり 0 でない");
        return verdict("disproved", "divides", { method: "剰余系の全数検査", steps: steps, counterexample: cx, normalized: norm });
      }
    }
    steps.push("余り 0, 1, …, " + (m - 1n) + " の " + m + " 通りすべてで値が " + m + " の倍数になる");
    return verdict("proved", "divides", { method: "剰余系の全数検査(完全)", steps: steps, normalized: norm });
  }

  function verifyIdentityP(A, B, v) {
    var norm = pstr(A, v) + " = " + pstr(B, v);
    var steps = ["左辺を展開: " + pstr(A, v), "右辺を展開: " + pstr(B, v)];
    if (pequal(A, B)) {
      steps.push("すべての係数が一致する");
      return verdict("proved", "identity", { method: "多項式の展開と係数比較", steps: steps, normalized: norm });
    }
    var D = psub(A, B), cx = null;
    for (var i = 0; i <= pdeg(D) + 1; i++) {
      var val = peval(D, frac(BigInt(i)));
      if (!fzero(val)) { cx = {}; cx[v] = i; cx.lhs = fstr(peval(A, frac(BigInt(i)))); cx.rhs = fstr(peval(B, frac(BigInt(i)))); break; }
    }
    steps.push("差は " + pstr(D, v) + " であり 0 でない");
    return verdict("disproved", "identity", { method: "多項式の展開と反例", steps: steps, counterexample: cx, normalized: norm });
  }

  function collatzSteps(n) {
    var x = BigInt(n), steps = 0;
    while (x !== 1n) {
      x = x % 2n === 0n ? x / 2n : 3n * x + 1n;
      if (++steps > 100000) return -1;
    }
    return steps;
  }
  function verifyCollatz(lo, hi) {
    var norm = "collatz(" + lo + ".." + hi + ")";
    if (hi < lo || lo < 1) return unknown("collatz", "範囲は 1 以上、かつ下限 ≤ 上限にしてください", { normalized: norm });
    if (hi > COLLATZ_LIMIT) return unknown("collatz", "範囲が大きすぎます(上限 " + COLLATZ_LIMIT + ")", { normalized: norm });
    var worst = 0, at = lo;
    for (var n = lo; n <= hi; n++) {
      var s = collatzSteps(n);
      if (s < 0) return unknown("collatz", n + " が打ち切り回数内に 1 へ到達しませんでした", { normalized: norm });
      if (s > worst) { worst = s; at = n; }
    }
    /* 範囲を限った主張は、全数を調べたので証明になる */
    return verdict("proved", "collatz", {
      method: "有限範囲の全数検査",
      steps: [lo + " から " + hi + " までの " + (hi - lo + 1) + " 個すべてが 1 に到達した", "最長は " + at + " の " + worst + " 回"],
      evidence: { checked: hi - lo + 1, longest: at, steps: worst },
      normalized: norm,
      note: "これは有限の範囲についての証明であり、すべての正の整数についてのコラッツ予想は未解決のままである"
    });
  }

  /* 命題の文字列を、機械の内部表現(思考)に直す。
     返り値は { ok: true, thought } または { ok: false, verdict }。 */
  function compile(text) {
    var raw = String(text == null ? "" : text);
    function no(kind, reason) { return { ok: false, verdict: unknown(kind, reason) }; }
    try {
      var s = normalize(raw).replace(/^(?:CLAIM|命題|主張)\s*[:：]\s*/i, "").replace(/[。.]$/, "").trim();
      if (!s) return no("empty", "命題が空です");
      var m = /^collatz\s*\(\s*(\d+)\s*\.\.\s*(\d+)\s*\)$/i.exec(s);
      if (m) return { ok: true, thought: { kind: "collatz", lo: Number(m[1]), hi: Number(m[2]) } };
      if (/コラッツ|collatz/i.test(s))
        return no("collatz", "範囲を限らないコラッツ予想は未解決です。collatz(1..N) の形なら有限範囲を全数検査します");
      m = /^(?:sum|Σ|∑)\s*\(\s*([A-Za-z])\s*=\s*(\d+)\s*\.\.\s*([A-Za-z])\s*,/i.exec(s);
      if (m) {
        var rest = s.slice(m[0].length), depth = 1, end = -1;
        for (var i = 0; i < rest.length; i++) {
          if (rest[i] === "(") depth++;
          else if (rest[i] === ")" && --depth === 0) { end = i; break; }
        }
        if (end < 0) return no("sum", "sum( … ) の閉じ括弧がありません");
        var tail = rest.slice(end + 1).trim();
        if (tail[0] !== "=") return no("sum", "sum( … ) = 式 の形で書いてください");
        if (m[1] === m[3]) return no("sum", "和の添字と上限には別の文字を使ってください");
        return { ok: true, thought: { kind: "sum", idx: m[1], upper: m[3], lower: Number(m[2]), P: parsePoly(rest.slice(0, end), m[1]), Q: parsePoly(tail.slice(1), m[3]) } };
      }
      var bar = s.replace(/\s+divides\s+|\s*は\s*次を割り切る\s*[:：]?\s*/i, " | ");
      var div = /^(\d+)\s*\|\s*(.+)$/.exec(bar);
      if (div) {
        var dv = variablesOf(div[2]);
        if (dv.length > 1) return no("divides", "変数が複数あります(一変数だけ判定できます)");
        return { ok: true, thought: { kind: "divides", m: BigInt(div[1]), v: dv[0] || "n", P: parsePoly(div[2], dv[0] || "n") } };
      }
      if (/[<>≤≥≠]/.test(s)) return no("inequality", "不等式は判定できる型に含まれていません");
      var eq = splitTopLevel(s, "=");
      if (eq) {
        if (splitTopLevel(eq[1], "=")) return no("identity", "等号は一つだけにしてください");
        var iv = variablesOf(eq[0] + " " + eq[1]);
        if (iv.length > 1) return no("identity", "変数が複数あります(一変数だけ判定できます)");
        return { ok: true, thought: { kind: "identity", v: iv[0] || "x", A: parsePoly(eq[0], iv[0] || "x"), B: parsePoly(eq[1], iv[0] || "x") } };
      }
      return no("unrecognized", "sum(k=1..n, 式) = 式 / 整数 | 式 / 式 = 式 / collatz(1..N) のいずれかの形で書いてください");
    } catch (e) {
      return no("error", e.message || String(e));
    }
  }

  /* 内部表現(思考)を判定する。文字列の解析は行わない。例外は投げない。 */
  function decide(t) {
    try {
      if (!t || typeof t !== "object") return unknown("error", "思考の形式が正しくありません");
      if (t.kind === "sum") return verifySumP(t.P, t.Q, t.idx, t.lower, t.upper);
      if (t.kind === "divides") return verifyDividesP(t.m, t.P, t.v);
      if (t.kind === "identity") return verifyIdentityP(t.A, t.B, t.v);
      if (t.kind === "collatz") return verifyCollatz(t.lo, t.hi);
      if (t.kind === "zeros") return verifyZeros(t.a, t.b, t.zeros);
      return unknown("error", "未知の種類の思考です");
    } catch (e) {
      return unknown("error", e.message || String(e));
    }
  }

  /* 命題の文字列を判定する。例外は投げず、解釈できないものは unknown を返す。 */
  function verify(text) {
    var c = compile(text);
    return c.ok ? decide(c.thought) : c.verdict;
  }

  /* 文章から命題の行を取り出す(```claims ブロック、または CLAIM: で始まる行) */
  function extractClaims(text) {
    var out = [], s = String(text || ""), m, re = /```claims?\s*\n([\s\S]*?)```/gi;
    while ((m = re.exec(s))) m[1].split("\n").forEach(function (line) { if (line.trim()) out.push(line.trim()); });
    s.replace(/```[\s\S]*?```/g, "").split("\n").forEach(function (line) {
      var c = /^\s*(?:[-*]\s*)?(?:CLAIM|命題)\s*[:：]\s*(.+)$/i.exec(line);
      if (c) out.push(c[1].trim());
    });
    return out.slice(0, 50);
  }

  /* ───────────────────────── 生成器(想像) ───────────────────────── */

  function hashSeed(text) {
    var h = 2166136261 >>> 0, s = String(text);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h || 1;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function randInt(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }

  /* 質問文を種にして命題を想像する。真のものと偽のものを混ぜる。判定はしない。 */
  function imagine(seedText, count) {
    var r = rng(hashSeed(seedText)), out = [], n = Math.max(1, Math.min(count || 5, 20));
    var fermat = [[2, "n^2 - n"], [3, "n^3 - n"], [5, "n^5 - n"], [7, "n^7 - n"], [6, "n^3 - n"], [30, "n^5 - n"]];
    var wrong = [[7, "n^2 - n"], [4, "n^3 - n"], [5, "n^3 - n"], [9, "n^3 - n"]];
    for (var i = 0; i < n; i++) {
      var kind = i % 5, P, S;
      if (kind === 0 || kind === 1) {
        P = ptrim([frac(randInt(r, 0, 5)), frac(randInt(r, 1, 6)), frac(randInt(r, 0, 4))]);
        S = sumClosedForm(P, 1);
        if (kind === 1) S = padd(S, [F0, frac(randInt(r, 1, 3))]);
        out.push({ title: "想像した和の恒等式", claim: "sum(k=1..n, " + pstr(P, "k") + ") = " + pstr(S, "n") });
      } else if (kind === 2) {
        var f = fermat[randInt(r, 0, fermat.length - 1)];
        out.push({ title: "想像した整除性", claim: f[0] + " | " + f[1] });
      } else if (kind === 3) {
        var w = wrong[randInt(r, 0, wrong.length - 1)];
        out.push({ title: "想像した整除性", claim: w[0] + " | " + w[1] });
      } else {
        out.push({ title: "想像したコラッツ型の命題", claim: "collatz(1.." + randInt(r, 100, 999) + ")" });
      }
    }
    return out;
  }

  /* ───────────────────────── LLM 接続 (Claude Messages API) ───────────────────────── */

  var API_URL = "https://api.anthropic.com/v1/messages";
  var DEFAULT_MODEL = "claude-opus-5-5";
  var FALLBACK_BETA = "server-side-fallback-2026-07-01";

  var SYSTEM_PROMPT = [
    "あなたは BadaClaude の「想像」を担当します。利用者の問いに日本語で簡潔に答えてください。",
    "あなたの答えは、利用者の端末で動く健全な検証器によって判定されます。検証器が扱えるのは次の四つの型だけです。",
    "  sum(k=1..n, 多項式) = 多項式      例: sum(k=1..n, 2k-1) = n^2",
    "  整数 | 一変数の整数係数多項式       例: 6 | n^3 - n",
    "  一変数の多項式 = 一変数の多項式     例: (x+1)^2 = x^2 + 2x + 1",
    "  collatz(1..N)                       例: collatz(1..1000)",
    "答えの中に検証できる数学の主張があるときは、返答の最後に ```claims で始まるコードブロックを置き、その中に 1 行 1 命題で上の型に書き直してください。",
    "上の型に書き直せない主張は claims に入れず、本文で「この主張は検証器では判定できない」と明記してください。",
    "未解決の予想を解決済みであるかのように述べてはいけません。確信がないことは、ないと書いてください。"
  ].join("\n");

  /* fetch に渡す要求を組み立てる(純粋関数。鍵は呼び出し側が渡す) */
  function buildRequest(apiKey, messages, options) {
    options = options || {};
    if (!apiKey) throw new Error("API キーが設定されていません");
    return {
      url: options.url || API_URL,
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2026-10-21",
        "anthropic-beta": FALLBACK_BETA,
        /* ブラウザから直接呼ぶための明示的な同意ヘッダ */
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: {
        model: options.model || DEFAULT_MODEL,
        max_tokens: options.maxTokens || 16000,
        system: options.system || SYSTEM_PROMPT,
        output_config: { effort: options.effort || "medium" },
        fallbacks: "default",
        messages: messages
      }
    };
  }

  function parseResponse(json) {
    if (!json || typeof json !== "object") return { ok: false, text: "", error: "応答を解釈できませんでした" };
    if (json.type === "error" || json.error)
      return { ok: false, text: "", error: (json.error && json.error.message) || "API がエラーを返しました" };
    if (json.stop_reason === "refusal") {
      var cat = json.stop_details && json.stop_details.category;
      return { ok: false, refusal: true, text: "", error: "モデルがこの依頼への応答を見合わせました" + (cat ? "(分類: " + cat + ")" : "") };
    }
    var text = (json.content || []).filter(function (b) { return b && b.type === "text"; }).map(function (b) { return b.text; }).join("\n");
    return { ok: true, text: text, model: json.model, stopReason: json.stop_reason, truncated: json.stop_reason === "max_tokens", usage: json.usage || null };
  }

  function callClaude(apiKey, messages, options) {
    var req = buildRequest(apiKey, messages, options);
    var f = (options && options.fetch) || (typeof fetch !== "undefined" ? fetch : null);
    if (!f) return Promise.reject(new Error("この環境では通信できません"));
    return f(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(req.body) })
      .then(function (res) {
        return res.json().then(function (j) {
          var p = parseResponse(j);
          if (!res.ok && p.ok) p = { ok: false, text: "", error: "HTTP " + res.status };
          if (!p.ok && !p.refusal) {
            if (res.status === 401) p.error = "API キーが正しくありません";
            else if (res.status === 429) p.error = "利用制限に達しました。しばらく待ってから再度お試しください";
            else if (res.status >= 500) p.error = "サーバ側で障害が起きています。しばらく待ってから再度お試しください";
          }
          return p;
        });
      });
  }

  /* 返答の文章から命題を取り出し、判定を付ける */
  function review(text) {
    return extractClaims(text).map(function (c) { return { claim: c, verdict: verify(c) }; });
  }

  /* 鍵なしの対話。命題なら判定、想像の依頼なら生成して判定、それ以外は判定できないと答える。 */
  function respondLocal(text) {
    var s = String(text || "").trim();
    if (!s) return { type: "help", items: [] };
    var viaPlugin = runPlugins(s);
    if (viaPlugin) return viaPlugin;
    if (/想像|予想を(?:作|出|立)|imagine|conjecture/i.test(s)) {
      var items = imagine(s, 5).map(function (c) { return { title: c.title, claim: c.claim, verdict: verify(c.claim) }; });
      return { type: "imagine", items: items };
    }
    var lines = extractClaims(s);
    if (!lines.length) lines = s.split(/\n|;|；/).map(function (x) { return x.trim(); }).filter(Boolean);
    var results = lines.map(function (c) { return { claim: c, verdict: verify(c) }; });
    var decided = results.filter(function (r) { return r.verdict.kind !== "unrecognized" && r.verdict.kind !== "error"; });
    if (decided.length) return { type: "verify", items: results };
    return { type: "help", items: [] };
  }

  /* ───────────────────────── マルコフ連鎖 ───────────────────────── */

  /* 英単語は単語単位、ひらがな・カタカナ・漢字は 1 文字単位に分ける */
  function tokenize(text) {
    var out = [], m, re = /[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[぀-ヿ㐀-鿿]/g, s = String(text || "").toLowerCase();
    while ((m = re.exec(s))) out.push(m[0]);
    return out;
  }

  function Bigram(k) {
    this.k = k === undefined ? 0.1 : k;
    this.uni = Object.create(null);
    this.bi = Object.create(null);
    this.total = 0;
    this.vocab = 0;
  }
  Bigram.prototype.train = function (tokens) {
    for (var i = 0; i < tokens.length; i++) {
      var a = tokens[i];
      if (!(a in this.uni)) { this.uni[a] = 0; this.vocab++; }
      this.uni[a]++; this.total++;
      if (i + 1 < tokens.length) {
        var row = this.bi[a] || (this.bi[a] = Object.create(null));
        row[tokens[i + 1]] = (row[tokens[i + 1]] || 0) + 1;
      }
    }
    return this;
  };
  Bigram.prototype.rowTotal = function (a) {
    var row = this.bi[a], t = 0;
    for (var b in row) t += row[b];
    return t;
  };
  /* 未知語にも 0 でない確率を与えるため、語彙に未知語 1 種を加えて平滑化する */
  Bigram.prototype.prob = function (a, b) {
    var row = this.bi[a] || {}, V = this.vocab + 1;
    return ((row[b] || 0) + this.k) / (this.rowTotal(a) + this.k * V);
  };
  Bigram.prototype.unigramProb = function (b) {
    return ((this.uni[b] || 0) + this.k) / (this.total + this.k * (this.vocab + 1));
  };
  Bigram.prototype.perplexity = function (tokens) {
    if (tokens.length < 2) return NaN;
    var ll = 0;
    for (var i = 0; i + 1 < tokens.length; i++) ll += Math.log2(this.prob(tokens[i], tokens[i + 1]));
    return Math.pow(2, -ll / (tokens.length - 1));
  };
  Bigram.prototype.unigramPerplexity = function (tokens) {
    if (!tokens.length) return NaN;
    var ll = 0;
    for (var i = 0; i < tokens.length; i++) ll += Math.log2(this.unigramProb(tokens[i]));
    return Math.pow(2, -ll / tokens.length);
  };
  Bigram.prototype.generate = function (start, length, random) {
    random = random || Math.random;
    var words = Object.keys(this.uni);
    if (!words.length) return [];
    var cur = start in this.uni ? start : words[Math.floor(random() * words.length)], out = [cur];
    for (var i = 1; i < length; i++) {
      var row = this.bi[cur], t = this.rowTotal(cur);
      if (!t) { cur = words[Math.floor(random() * words.length)]; out.push(cur); continue; }
      var x = random() * t, next = null;
      for (var b in row) { x -= row[b]; if (x < 0) { next = b; break; } }
      cur = next || Object.keys(row)[0];
      out.push(cur);
    }
    return out;
  };

  /* 文章を学習用と検証用に分け、未知データでのパープレキシティを返す */
  function evaluateText(text, ratio, k) {
    var toks = tokenize(text), cut = Math.floor(toks.length * (ratio || 0.9));
    if (cut < 2 || toks.length - cut < 2) return { ok: false, tokens: toks.length, error: "文章が短すぎます(20 語以上を目安にしてください)" };
    var train = toks.slice(0, cut), test = toks.slice(cut), model = new Bigram(k).train(train);
    return {
      ok: true, tokens: toks.length, vocab: model.vocab, trainTokens: train.length, testTokens: test.length,
      trainPerplexity: model.perplexity(train), testPerplexity: model.perplexity(test),
      testUnigramPerplexity: model.unigramPerplexity(test), model: model
    };
  }

  /* ───────────────────────── 形態作用素 ───────────────────────── */

  function slide(sig, k, pick) {
    var n = sig.length, out = new Array(n);
    for (var i = 0; i < n; i++) {
      var best = sig[Math.min(n - 1, Math.max(0, i - k))];
      for (var j = i - k + 1; j <= i + k; j++) best = pick(best, sig[Math.min(n - 1, Math.max(0, j))]);
      out[i] = best;
    }
    return out;
  }
  function erode(sig, k) { return slide(sig, k, Math.min); }
  function dilate(sig, k) { return slide(sig, k, Math.max); }
  function opening(sig, k) { return dilate(erode(sig, k), k); }
  function closing(sig, k) { return erode(dilate(sig, k), k); }
  function sameSignal(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function morphProperties(sig, k) {
    var o = opening(sig, k), c = closing(sig, k);
    return {
      openingIdempotent: sameSignal(opening(o, k), o),
      closingIdempotent: sameSignal(closing(c, k), c),
      openingAntiExtensive: o.every(function (v, i) { return v <= sig[i]; }),
      closingExtensive: c.every(function (v, i) { return v >= sig[i]; })
    };
  }
  /* 長さ n・値 m 段階の信号 m^n 個すべてで性質を調べる(有限の場合の証明) */
  function morphExhaustive(n, m, k) {
    var total = Math.pow(m, n);
    if (!(n >= 1 && m >= 2 && k >= 1) || total > 300000) return { ok: false, error: "信号の総数が多すぎます(上限 300000)" };
    var sig = new Array(n).fill(0);
    for (var c = 0; c < total; c++) {
      var p = morphProperties(sig, k);
      if (!(p.openingIdempotent && p.closingIdempotent && p.openingAntiExtensive && p.closingExtensive))
        return { ok: true, proved: false, checked: c + 1, counterexample: sig.slice() };
      for (var i = 0; i < n; i++) { if (++sig[i] < m) break; sig[i] = 0; }
    }
    return { ok: true, proved: true, checked: total };
  }

  /* ───────────────────────── EEG ───────────────────────── */

  var BANDS = [["delta", 0.5, 4], ["theta", 4, 8], ["alpha", 8, 13], ["beta", 13, 30], ["gamma", 30, 50]];

  function synthEEG(gammaAmp, n, fs, seed) {
    var r = rng(seed || 1), out = new Array(n), w = 2 * Math.PI;
    for (var i = 0; i < n; i++) {
      var t = i / fs;
      out[i] = Math.sin(w * 2 * t) + 0.8 * Math.sin(w * 6 * t) + 0.6 * Math.sin(w * 10 * t) +
        0.5 * Math.sin(w * 20 * t) + gammaAmp * Math.sin(w * 40 * t) + (r() - 0.5) * 0.2;
    }
    return out;
  }
  function addSpikes(sig, count, amp, seed) {
    var r = rng(seed || 7), out = sig.slice(), used = {};
    count = Math.min(count, sig.length);
    while (count > 0) {
      var i = Math.floor(r() * sig.length);
      if (used[i]) continue;
      used[i] = true; out[i] += amp; count--;
    }
    return out;
  }
  function bandPowers(sig, fs) {
    var n = sig.length, power = {}, total = 0;
    BANDS.forEach(function (b) { power[b[0]] = 0; });
    for (var kbin = 1; kbin <= Math.floor(n / 2); kbin++) {
      var f = (kbin * fs) / n;
      if (f < BANDS[0][1] || f >= BANDS[BANDS.length - 1][2]) continue;
      var re = 0, im = 0, w = (2 * Math.PI * kbin) / n;
      for (var i = 0; i < n; i++) { re += sig[i] * Math.cos(w * i); im -= sig[i] * Math.sin(w * i); }
      var p = (re * re + im * im) / (n * n);
      for (var b = 0; b < BANDS.length; b++) if (f >= BANDS[b][1] && f < BANDS[b][2]) { power[BANDS[b][0]] += p; total += p; break; }
    }
    var share = {};
    BANDS.forEach(function (b) { share[b[0]] = total ? power[b[0]] / total : 0; });
    return { power: power, share: share, total: total };
  }
  function spectralEntropy(share) {
    var h = 0;
    for (var k in share) if (share[k] > 0) h -= share[k] * Math.log2(share[k]);
    return h;
  }
  function rmse(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]);
    return Math.sqrt(s / a.length);
  }

  /* ───────────────────────── 探索 (ガウス過程 + UCB) ───────────────────────── */

  function simplexGrid(steps) {
    var out = [];
    for (var i = 0; i <= steps; i++) for (var j = 0; j <= steps - i; j++) out.push([i / steps, j / steps]);
    return out;
  }
  /* 合成の物性関数(狭くて高い山と、広くて低い山)。実在の材料の値ではない。 */
  function syntheticProperty(c) {
    var a = c[0], b = c[1];
    return Math.exp(-((a - 0.62) * (a - 0.62) + (b - 0.27) * (b - 0.27)) / 0.02) +
      0.6 * Math.exp(-((a - 0.2) * (a - 0.2) + (b - 0.7) * (b - 0.7)) / 0.05);
  }
  function cholesky(A) {
    var n = A.length, L = [];
    for (var i = 0; i < n; i++) {
      L.push(new Array(n).fill(0));
      for (var j = 0; j <= i; j++) {
        var s = A[i][j];
        for (var k = 0; k < j; k++) s -= L[i][k] * L[j][k];
        if (i === j) { if (s <= 0) throw new Error("行列が正定値でありません"); L[i][j] = Math.sqrt(s); }
        else L[i][j] = s / L[j][j];
      }
    }
    return L;
  }
  function forwardSolve(L, b) {
    var n = L.length, y = new Array(n);
    for (var i = 0; i < n; i++) { var s = b[i]; for (var k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; }
    return y;
  }
  function backSolve(L, y) {
    var n = L.length, x = new Array(n);
    for (var i = n - 1; i >= 0; i--) { var s = y[i]; for (var k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; }
    return x;
  }
  function rbf(p, q, len) {
    var d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
    return Math.exp(-d / (2 * len * len));
  }
  function gpPosterior(X, y, candidates, len) {
    var K = X.map(function (p, i) { return X.map(function (q, j) { return rbf(p, q, len) + (i === j ? 1e-6 : 0); }); });
    var L = cholesky(K), alpha = backSolve(L, forwardSolve(L, y));
    return candidates.map(function (c) {
      var ks = X.map(function (p) { return rbf(c, p, len); }), mu = 0;
      for (var i = 0; i < ks.length; i++) mu += ks[i] * alpha[i];
      var v = forwardSolve(L, ks), vv = 0;
      for (var j = 0; j < v.length; j++) vv += v[j] * v[j];
      return { mu: mu, sigma: Math.sqrt(Math.max(1 - vv, 1e-12)) };
    });
  }
  /* strategy: "ucb"(予測値 + kappa × 不確かさ)または "random" */
  function gpUcbSearch(options) {
    options = options || {};
    var grid = options.grid || simplexGrid(40), f = options.property || syntheticProperty;
    var budget = Math.min(options.budget || 40, grid.length), r = rng(options.seed || 1);
    var kappa = options.kappa === undefined ? 2 : options.kappa, len = options.length || 0.1;
    var strategy = options.strategy || "ucb", initial = Math.min(options.initial || 5, budget);
    var taken = {}, X = [], y = [], history = [], best = -Infinity;
    function measure(idx) {
      taken[idx] = true; X.push(grid[idx]); y.push(f(grid[idx]));
      best = Math.max(best, y[y.length - 1]);
      history.push({ point: grid[idx], value: y[y.length - 1], best: best });
    }
    function randomFree() {
      for (;;) { var i = Math.floor(r() * grid.length); if (!taken[i]) return i; }
    }
    for (var i = 0; i < initial; i++) measure(randomFree());
    while (X.length < budget) {
      if (strategy === "random") { measure(randomFree()); continue; }
      var free = [];
      for (var g = 0; g < grid.length; g++) if (!taken[g]) free.push(g);
      var post = gpPosterior(X, y, free.map(function (g) { return grid[g]; }), len), bestIdx = free[0], bestScore = -Infinity;
      for (var p = 0; p < post.length; p++) {
        var score = post[p].mu + kappa * post[p].sigma;
        if (score > bestScore) { bestScore = score; bestIdx = free[p]; }
      }
      measure(bestIdx);
    }
    var optimum = -Infinity;
    for (var q = 0; q < grid.length; q++) optimum = Math.max(optimum, f(grid[q]));
    return { history: history, best: best, optimum: optimum, ratio: best / optimum, candidates: grid.length };
  }

  /* ───────────────────────── 複素数とリーマンゼータ ───────────────────────── */

  function cx(re, im) { return { re: re, im: im || 0 }; }
  function cadd(a, b) { return cx(a.re + b.re, a.im + b.im); }
  function csub(a, b) { return cx(a.re - b.re, a.im - b.im); }
  function cmul(a, b) { return cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
  function cdiv(a, b) {
    var d = b.re * b.re + b.im * b.im;
    return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
  }
  function cabs(a) { return Math.hypot(a.re, a.im); }
  function cexp(a) { var e = Math.exp(a.re); return cx(e * Math.cos(a.im), e * Math.sin(a.im)); }
  function clog(a) { return cx(Math.log(cabs(a)), Math.atan2(a.im, a.re)); }
  function cpowReal(base, s) { var l = Math.log(base); return cexp(cx(s.re * l, s.im * l)); } /* base > 0 */
  function csin(a) {
    var p = cexp(cx(-a.im, a.re)), q = cexp(cx(a.im, -a.re)), d = csub(p, q);
    return cx(d.im / 2, -d.re / 2);
  }
  function cstr(a, digits) {
    digits = digits === undefined ? 8 : digits;
    var re = a.re.toFixed(digits), im = Math.abs(a.im).toFixed(digits);
    if (Number(re) === 0) re = (0).toFixed(digits); /* −0.000 と表示しない */
    return Math.abs(a.im) < 0.5 * Math.pow(10, -digits) ? re : re + (a.im < 0 ? " − " : " + ") + im + "i";
  }

  var LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  /* log Γ(z)(Re z > 0)。ランチョス近似。 */
  function clgamma(z) {
    var zz = cx(z.re - 1, z.im), x = cx(LANCZOS[0], 0);
    for (var i = 1; i < 9; i++) x = cadd(x, cdiv(cx(LANCZOS[i], 0), cx(zz.re + i, zz.im)));
    var t = cx(zz.re + 7.5, zz.im);
    return cadd(cadd(cx(0.5 * Math.log(2 * Math.PI), 0), cmul(cx(zz.re + 0.5, zz.im), clog(t))), cadd(cx(-t.re, -t.im), clog(x)));
  }

  var ZETA_MAX_T = 200;

  /* Re s ≥ 1/2 の ζ(s)。交代級数の加速(ボーウェインの方法)。 */
  function zetaRight(s) {
    var n = Math.ceil(30 + 0.95 * Math.abs(s.im)), d = new Array(n + 1), term = 1, acc = 0;
    for (var i = 0; i <= n; i++) {
      acc += term; d[i] = acc;
      term = (term * 4 * (n + i) * (n - i)) / ((2 * i + 1) * (2 * i + 2));
    }
    var sum = cx(0, 0);
    for (var k = 0; k < n; k++) {
      var w = (k % 2 ? -1 : 1) * (d[k] / d[n] - 1), p = cpowReal(k + 1, cx(-s.re, -s.im));
      sum = cadd(sum, cx(w * p.re, w * p.im));
    }
    var den = csub(cx(1, 0), cpowReal(2, cx(1 - s.re, -s.im)));
    return cdiv(cx(-sum.re, -sum.im), den);
  }

  /* 複素数 s の ζ(s)。計算できない点では null を返す。 */
  function zeta(s) {
    if (typeof s === "number") s = cx(s, 0);
    if (!isFinite(s.re) || !isFinite(s.im) || Math.abs(s.im) > ZETA_MAX_T || Math.abs(s.re) > 60) return null;
    if (Math.abs(s.re - 1) < 1e-12 && Math.abs(s.im) < 1e-12) return null; /* 極 */
    if (Math.abs(s.re) < 1e-12 && Math.abs(s.im) < 1e-12) return cx(-0.5, 0); /* 関数等式が 0 × ∞ になる点 */
    if (s.re >= 0.5) {
      var den = csub(cx(1, 0), cpowReal(2, cx(1 - s.re, -s.im)));
      if (cabs(den) < 1e-9) return null;
      return zetaRight(s);
    }
    /* 関数等式 ζ(s) = 2^s π^(s−1) sin(πs/2) Γ(1−s) ζ(1−s) で左半平面へ */
    var one = cx(1 - s.re, -s.im), r = zetaRight(one);
    var pref = cmul(cpowReal(2, s), cpowReal(Math.PI, cx(s.re - 1, s.im)));
    var sn = csin(cx((Math.PI * s.re) / 2, (Math.PI * s.im) / 2));
    return cmul(cmul(cmul(pref, sn), cexp(clgamma(one))), r);
  }

  /* リーマン＝ジーゲルのシータ関数(t ≥ 3 で十分な精度) */
  function theta(t) {
    return (t / 2) * Math.log(t / (2 * Math.PI)) - t / 2 - Math.PI / 8 + 1 / (48 * t) + 7 / (5760 * t * t * t);
  }
  /* ハーディの Z 関数。実数値で、|Z(t)| = |ζ(1/2 + it)|。 */
  function hardyZ(t) {
    var z = zetaRight(cx(0.5, t)), th = theta(t);
    return z.re * Math.cos(th) - z.im * Math.sin(th);
  }
  /* 臨界線上の零点を、Z の符号変化と二分法で求める */
  function findZeros(a, b, step) {
    a = Math.max(a, 5); step = step || 0.1;
    var out = [], prevT = a, prev = hardyZ(a);
    for (var t = a + step; t <= b + 1e-9; t += step) {
      var cur = hardyZ(t);
      if (prev === 0 || prev * cur < 0) {
        var lo = prevT, hi = t, flo = prev;
        for (var i = 0; i < 50; i++) {
          var mid = (lo + hi) / 2, fm = hardyZ(mid);
          if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
        }
        out.push((lo + hi) / 2);
      }
      prevT = t; prev = cur;
    }
    return out;
  }
  /* 高さ T までの零点の個数の主要項 x log x − x + 7/8(x = T/2π) */
  function zeroCountMain(T) {
    var x = T / (2 * Math.PI);
    return x * Math.log(x) - x + 7 / 8;
  }
  function parseComplex(text) {
    var s = normalize(text).replace(/\s+/g, "").replace(/j$/i, "i");
    var m = /^([+-]?\d+(?:\.\d+)?)(?:([+-]\d*(?:\.\d+)?)i)?$/.exec(s) || null;
    if (m) return cx(Number(m[1]), m[2] === undefined ? 0 : m[2] === "+" ? 1 : m[2] === "-" ? -1 : Number(m[2]));
    m = /^([+-]?\d*(?:\.\d+)?)i$/.exec(s);
    if (m) return cx(0, m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : Number(m[1]));
    return null;
  }

  /* ───────────────────────── 擬似量子コンピューター(状態ベクトル) ───────────────────────── */

  var MAX_QUBITS = 12;

  function QSim(n) {
    if (!(n >= 1 && n <= MAX_QUBITS)) throw new Error("量子ビット数は 1 から " + MAX_QUBITS + " までです");
    this.n = n; this.size = 1 << n;
    this.re = new Float64Array(this.size); this.im = new Float64Array(this.size);
    this.re[0] = 1;
  }
  QSim.prototype.h = function (q) {
    var bit = 1 << q, r = Math.SQRT1_2;
    for (var i = 0; i < this.size; i++) if (!(i & bit)) {
      var j = i | bit, ar = this.re[i], ai = this.im[i], br = this.re[j], bi = this.im[j];
      this.re[i] = r * (ar + br); this.im[i] = r * (ai + bi);
      this.re[j] = r * (ar - br); this.im[j] = r * (ai - bi);
    }
    return this;
  };
  QSim.prototype.x = function (q) {
    var bit = 1 << q;
    for (var i = 0; i < this.size; i++) if (!(i & bit)) {
      var j = i | bit, tr = this.re[i], ti = this.im[i];
      this.re[i] = this.re[j]; this.im[i] = this.im[j]; this.re[j] = tr; this.im[j] = ti;
    }
    return this;
  };
  QSim.prototype.z = function (q) {
    var bit = 1 << q;
    for (var i = 0; i < this.size; i++) if (i & bit) { this.re[i] = -this.re[i]; this.im[i] = -this.im[i]; }
    return this;
  };
  QSim.prototype.cnot = function (control, target) {
    if (control === target) throw new Error("制御と標的には別の量子ビットを指定してください");
    var c = 1 << control, t = 1 << target;
    for (var i = 0; i < this.size; i++) if ((i & c) && !(i & t)) {
      var j = i | t, tr = this.re[i], ti = this.im[i];
      this.re[i] = this.re[j]; this.im[i] = this.im[j]; this.re[j] = tr; this.im[j] = ti;
    }
    return this;
  };
  QSim.prototype.hAll = function () { for (var q = 0; q < this.n; q++) this.h(q); return this; };
  /* 印のついた状態の符号を反転する(オラクル)。印は古典的に計算して渡す。 */
  QSim.prototype.oracle = function (marked) {
    for (var i = 0; i < this.size; i++) if (marked[i]) { this.re[i] = -this.re[i]; this.im[i] = -this.im[i]; }
    return this;
  };
  /* 平均についての反転(拡散) */
  QSim.prototype.diffuse = function () {
    var mr = 0, mi = 0, i;
    for (i = 0; i < this.size; i++) { mr += this.re[i]; mi += this.im[i]; }
    mr /= this.size; mi /= this.size;
    for (i = 0; i < this.size; i++) { this.re[i] = 2 * mr - this.re[i]; this.im[i] = 2 * mi - this.im[i]; }
    return this;
  };
  QSim.prototype.probabilities = function () {
    var p = new Array(this.size);
    for (var i = 0; i < this.size; i++) p[i] = this.re[i] * this.re[i] + this.im[i] * this.im[i];
    return p;
  };
  QSim.prototype.norm = function () { return this.probabilities().reduce(function (a, b) { return a + b; }, 0); };
  QSim.prototype.measure = function (random) {
    var p = this.probabilities(), x = (random || Math.random)();
    for (var i = 0; i < p.length; i++) { x -= p[i]; if (x < 0) return i; }
    return p.length - 1;
  };

  /* グローバーの探索。marked は長さ 2^n の真偽の配列。 */
  function grover(n, marked, iterations) {
    var sim = new QSim(n).hAll(), N = sim.size, M = 0, i;
    for (i = 0; i < N; i++) if (marked[i]) M++;
    if (M === 0) return { ok: false, error: "印のついた状態がありません", n: n, N: N, M: 0 };
    var best = iterations === undefined ? Math.max(0, Math.floor((Math.PI / 4) * Math.sqrt(N / M))) : iterations, history = [];
    function success() { var p = sim.probabilities(), s = 0; for (var j = 0; j < N; j++) if (marked[j]) s += p[j]; return s; }
    history.push(success());
    for (i = 0; i < best; i++) { sim.oracle(marked).diffuse(); history.push(success()); }
    var probs = sim.probabilities(), top = 0;
    for (i = 1; i < N; i++) if (probs[i] > probs[top]) top = i;
    return { ok: true, n: n, N: N, M: M, iterations: best, success: history[history.length - 1], history: history, top: top, probabilities: probs, classical: M / N };
  }

  /* [a, b] を 2^n 個の区間に分け、Z の符号が変わる区間をグローバーで探す。
     符号変化の判定(オラクルの中身)は古典計算であり、量子的な高速化は生じない。 */
  function quantumZeroSearch(a, b, n) {
    a = Math.max(a, 5);
    var N = 1 << n, w = (b - a) / N, marked = new Array(N), vals = [];
    for (var i = 0; i <= N; i++) vals.push(hardyZ(a + i * w));
    for (var k = 0; k < N; k++) marked[k] = vals[k] * vals[k + 1] < 0;
    var g = grover(n, marked);
    if (!g.ok) return { ok: false, error: "この範囲には符号の変わる区間がありません", intervals: N };
    var lo = a + g.top * w, hi = lo + w, zeros = findZeros(lo, hi, w / 4);
    return { ok: true, intervals: N, marked: g.M, iterations: g.iterations, success: g.success, classical: g.classical, interval: [lo, hi], zero: zeros.length ? zeros[0] : null, oracleCalls: N + 1 };
  }

  /* ───────────────────────── プラグイン ───────────────────────── */

  var plugins = [];
  /* plugin: { name, title, commands: [{ pattern: RegExp, help: string, run(match) → {title, lines, note} }] } */
  function registerPlugin(plugin) {
    if (!plugin || !plugin.name || !Array.isArray(plugin.commands)) throw new Error("プラグインには name と commands が必要です");
    plugins = plugins.filter(function (p) { return p.name !== plugin.name; });
    plugins.push(plugin);
    return plugin;
  }
  function listPlugins() {
    return plugins.map(function (p) { return { name: p.name, title: p.title, commands: p.commands.map(function (c) { return c.help; }) }; });
  }
  function runPlugins(text) {
    var s = normalize(text);
    for (var i = 0; i < plugins.length; i++) for (var j = 0; j < plugins[i].commands.length; j++) {
      var m = plugins[i].commands[j].pattern.exec(s);
      if (!m) continue;
      try {
        var r = plugins[i].commands[j].run(m);
        return { type: "plugin", plugin: plugins[i].name, title: r.title, lines: r.lines || [], note: r.note || "", ok: r.ok !== false };
      } catch (e) {
        return { type: "plugin", plugin: plugins[i].name, title: "実行できませんでした", lines: [e.message || String(e)], note: "", ok: false };
      }
    }
    return null;
  }

  registerPlugin({
    name: "riemann", title: "リーマンゼータ",
    commands: [
      {
        pattern: /^(?:zeta|ζ)\s*\(\s*([^()]+?)\s*\)$/i, help: "zeta(2) / zeta(0.5+14.1347i) — ζ(s) の値",
        run: function (m) {
          var s = parseComplex(m[1]);
          if (!s) return { ok: false, title: "引数を読めません", lines: ["2、-1、0.5+14.1347i のように書いてください"] };
          var v = zeta(s);
          if (!v) return { ok: false, title: "ζ(" + cstr(s, 4) + ") は計算できません", lines: ["s = 1 は極です。虚部は ±" + ZETA_MAX_T + " まで計算します"] };
          var lines = ["ζ(" + cstr(s, 6) + ") = " + cstr(v, 10), "|ζ| = " + cabs(v).toFixed(10)];
          if (Math.abs(s.re - 0.5) < 1e-12 && s.im >= 3) lines.push("臨界線上: Z(" + s.im + ") = " + hardyZ(s.im).toFixed(10));
          return { title: "ζ の値", lines: lines, note: "倍精度の数値計算です。およそ 10 桁を目安にしてください。" };
        }
      },
      {
        pattern: /^zeros?\s*\(\s*(\d+(?:\.\d+)?)\s*\.\.\s*(\d+(?:\.\d+)?)\s*\)$/i, help: "zeros(0..50) — 臨界線上の零点",
        run: function (m) {
          var a = Number(m[1]), b = Number(m[2]);
          if (!(b > a) || b > ZETA_MAX_T) return { ok: false, title: "範囲を読めません", lines: ["下限 < 上限、上限は " + ZETA_MAX_T + " までにしてください"] };
          var z = findZeros(a, b), lines = z.map(function (t, i) { return (i + 1) + ". t = " + t.toFixed(8); });
          if (a <= 5) lines.push("高さ " + b + " までの個数: 見つかった数 " + z.length + "、主要項 x log x − x + 7/8 = " + zeroCountMain(b).toFixed(3));
          return {
            title: "臨界線 Re s = 1/2 上の零点 " + z.length + " 個", lines: lines,
            note: "Z(t) の符号変化を刻み 0.1 で探しました。線上の零点を数えているだけで、線の外に零点がないことは示していません。リーマン予想の証明ではありません。"
          };
        }
      }
    ]
  });

  registerPlugin({
    name: "quantum", title: "擬似量子コンピューター",
    commands: [
      {
        pattern: /^bell$/i, help: "bell — ベル状態",
        run: function () {
          var p = new QSim(2).h(0).cnot(0, 1).probabilities();
          return { title: "ベル状態 (H, CNOT)", lines: p.map(function (v, i) { return "|" + (i & 1) + ((i >> 1) & 1) + "⟩ " + (100 * v).toFixed(1) + "%"; }), note: "状態ベクトルを古典計算機で計算するシミュレータです。" };
        }
      },
      {
        pattern: /^grover\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)$/i, help: "grover(8, 77) — n 量子ビットで印 m を探す",
        run: function (m) {
          var n = Number(m[1]), target = Number(m[2]);
          if (!(n >= 1 && n <= MAX_QUBITS)) return { ok: false, title: "量子ビット数は 1 から " + MAX_QUBITS + " までです", lines: [] };
          if (target >= 1 << n) return { ok: false, title: "印は 0 から " + ((1 << n) - 1) + " までです", lines: [] };
          var marked = new Array(1 << n).fill(false); marked[target] = true;
          var g = grover(n, marked);
          return {
            title: "グローバーの探索: " + g.N + " 個から 1 個", lines: [
              "反復 " + g.iterations + " 回で、印を測定する確率 " + (100 * g.success).toFixed(2) + "%",
              "無作為に 1 回選ぶ場合の確率 " + (100 * g.classical).toFixed(2) + "%",
              "最も確率の高い状態: " + g.top
            ], note: "シミュレータなので、計算時間は量子ビット数に対して指数的に増えます。"
          };
        }
      },
      {
        pattern: /^qzeros?\s*\(\s*(\d+(?:\.\d+)?)\s*\.\.\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d+)\s*)?\)$/i, help: "qzeros(10..42, 6) — 零点のある区間をグローバーで探す",
        run: function (m) {
          var a = Number(m[1]), b = Number(m[2]), n = m[3] ? Number(m[3]) : 6;
          if (!(b > a) || b > ZETA_MAX_T || !(n >= 2 && n <= 10)) return { ok: false, title: "引数を読めません", lines: ["qzeros(下限..上限, 量子ビット数 2〜10) の形で書いてください"] };
          var r = quantumZeroSearch(a, b, n);
          if (!r.ok) return { ok: false, title: r.error, lines: [] };
          return {
            title: "零点のある区間の探索: " + r.intervals + " 区間", lines: [
              "符号の変わる区間 " + r.marked + " 個、反復 " + r.iterations + " 回、測定で当たる確率 " + (100 * r.success).toFixed(1) + "%(無作為なら " + (100 * r.classical).toFixed(1) + "%)",
              "選ばれた区間 [" + r.interval[0].toFixed(4) + ", " + r.interval[1].toFixed(4) + "]",
              r.zero === null ? "区間内の零点を特定できませんでした" : "二分法で求めた零点 t = " + r.zero.toFixed(8)
            ],
            note: "どの区間で符号が変わるかは、古典計算で Z(t) を " + r.oracleCalls + " 回求めて決めています。量子的な高速化はなく、グローバーの振幅増幅の仕組みを示す実演です。"
          };
        }
      }
    ]
  });

  /* ───────────────────────── 触れない入力(注視・走査)と予測 ───────────────────────── */

  /* 注視入力: 同じキーに threshold ミリ秒とどまると確定する。
     確定したあとは、そのキーを一度離れるまで再び確定しない(意図しない連続入力を防ぐ)。 */
  function DwellDecoder(threshold) { this.threshold = threshold || 800; this.key = null; this.elapsed = 0; this.fired = false; }
  DwellDecoder.prototype.update = function (key, dt) {
    if (key !== this.key) { this.key = key; this.elapsed = 0; this.fired = false; return null; }
    if (key === null || this.fired) return null;
    this.elapsed += dt;
    if (this.elapsed >= this.threshold) { this.fired = true; return key; }
    return null;
  };
  DwellDecoder.prototype.progress = function () { return this.key === null || this.fired ? 0 : Math.min(1, this.elapsed / this.threshold); };

  /* 走査入力: 行を順に示し、合図で行を選ぶ。次に列を順に示し、合図でキーを選ぶ。 */
  function ScanDecoder(rows) { this.rows = rows; this.phase = "row"; this.row = 0; this.col = 0; }
  ScanDecoder.prototype.step = function () {
    if (this.phase === "row") this.row = (this.row + 1) % this.rows.length;
    else this.col = (this.col + 1) % this.rows[this.row].length;
    return this.highlight();
  };
  ScanDecoder.prototype.select = function () {
    if (this.phase === "row") { this.phase = "col"; this.col = 0; return null; }
    var key = this.rows[this.row][this.col];
    this.phase = "row"; this.row = 0; this.col = 0;
    return key;
  };
  ScanDecoder.prototype.highlight = function () { return this.phase === "row" ? { row: this.row, col: null } : { row: this.row, col: this.col }; };

  /* 順位 k の候補に k^(−s) に比例する事前確率を与える(打ち切ったゼータ分布) */
  function zipfWeights(n, s) {
    var w = [], total = 0, i;
    for (i = 1; i <= n; i++) { w.push(Math.pow(i, -s)); total += w[i - 1]; }
    return w.map(function (v) { return v / total; });
  }

  var PHRASES = [
    "zeros(0..50)", "zeta(2)", "zeta(0.5+14.1347i)", "sum(k=1..n, 2k-1) = n^2", "6 | n^3 - n", "zeta(-1)",
    "qzeros(10..42, 6)", "grover(8, 77)", "(x+1)^2 = x^2 + 2x + 1", "collatz(1..1000)", "sum(k=1..n, k) = n(n+1)/2",
    "zeros(50..100)", "bell", "30 | n^5 - n", "zeta(3)", "sum(k=1..n, k^3) = (n(n+1)/2)^2"
  ];

  /* 入力中の行の続きを予測する。候補の順位は使用回数で決め、確率はゼータ分布で与える。 */
  function Predictor(phrases, s) {
    this.s = s === undefined ? 1.1 : s;
    this.count = Object.create(null);
    this.order = [];
    (phrases || PHRASES).forEach(function (p, i, all) { this.learn(p, all.length - i); }, this);
  }
  Predictor.prototype.learn = function (phrase, weight) {
    phrase = String(phrase).trim();
    if (!phrase) return;
    if (!(phrase in this.count)) { this.count[phrase] = 0; this.order.push(phrase); }
    this.count[phrase] += weight === undefined ? 1 : weight;
  };
  Predictor.prototype.suggest = function (prefix, limit) {
    var self = this, pre = String(prefix || "");
    var hits = this.order.filter(function (p) { return p.length > pre.length && p.indexOf(pre) === 0; });
    hits.sort(function (a, b) { return self.count[b] - self.count[a] || self.order.indexOf(a) - self.order.indexOf(b); });
    var w = zipfWeights(Math.max(1, hits.length), this.s);
    return hits.slice(0, limit || 4).map(function (p, i) { return { text: p, probability: w[i] }; });
  };
  /* 次の 1 文字の予測(候補の確率を先頭の文字ごとに足す) */
  Predictor.prototype.nextChars = function (prefix) {
    var pre = String(prefix || ""), acc = Object.create(null);
    this.suggest(pre, 1000).forEach(function (c) { var ch = c.text[pre.length]; acc[ch] = (acc[ch] || 0) + c.probability; });
    return Object.keys(acc).map(function (ch) { return { char: ch, probability: acc[ch] }; }).sort(function (a, b) { return b.probability - a.probability; });
  };

  /* 複数行の入力を 1 行ずつ処理する */
  function respondLines(text) {
    return String(text || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean).map(function (line) {
      return { line: line, result: respondLocal(line) };
    });
  }

  /* ───────────────────────── 機械どうしの交信 ─────────────────────────
     命題を文章に直さず、内部表現(思考)をそのまま二進のフレームにして送る。
     受け取った側は相手の判定を信用せず、自分の検証器で判定し直す。 */

  function verifyZeros(a, b, zeros) {
    var norm = "zeros(" + a + ".." + b + ") = " + zeros.length + " 個";
    if (!isFinite(a) || !isFinite(b) || !(b > a) || a < 0 || b > ZETA_MAX_T) return unknown("zeros", "範囲は 0 ≤ 下限 < 上限 ≤ " + ZETA_MAX_T + " にしてください", { normalized: norm });
    var mine = findZeros(a, b), steps = ["区間 [" + a + ", " + b + "] で Z(t) の符号変化を数え直した: " + mine.length + " 個"];
    var note = "倍精度の数値計算による照合です。臨界線の外に零点がないことは示していません";
    if (mine.length !== zeros.length) {
      steps.push("受け取った個数 " + zeros.length + " と一致しない");
      return verdict("disproved", "zeros", { method: "独立な再計算との照合", steps: steps, normalized: norm, note: note });
    }
    for (var i = 0; i < mine.length; i++) {
      if (!(Math.abs(mine[i] - zeros[i]) < 1e-6)) {
        steps.push((i + 1) + " 番目が一致しない: 再計算 " + mine[i].toFixed(8) + "、受け取った値 " + Number(zeros[i]).toFixed(8));
        return verdict("disproved", "zeros", { method: "独立な再計算との照合", steps: steps, normalized: norm, note: note });
      }
    }
    steps.push("すべての零点が 10^-6 以内で一致した");
    return verdict("proved", "zeros", { method: "独立な再計算との照合", steps: steps, normalized: norm, note: note });
  }

  /* 思考を人が読める形に直す(表示のためだけに使う。通信には使わない) */
  function describe(t) {
    try {
      if (t.kind === "sum") return "sum(" + t.idx + "=" + t.lower + ".." + t.upper + ", " + pstr(t.P, t.idx) + ") = " + pstr(t.Q, t.upper);
      if (t.kind === "divides") return t.m + " | " + pstr(t.P, t.v);
      if (t.kind === "identity") return pstr(t.A, t.v) + " = " + pstr(t.B, t.v);
      if (t.kind === "collatz") return "collatz(" + t.lo + ".." + t.hi + ")";
      if (t.kind === "zeros") return "zeros(" + t.a + ".." + t.b + ") = " + t.zeros.length + " 個";
    } catch (e) {}
    return "(表示できない思考)";
  }

  /* 思考を直接つくる。文字列は経由しない。真のものと偽のものを混ぜる。 */
  function imagineThoughts(seedText, count) {
    var r = rng(hashSeed(seedText)), out = [], n = Math.max(1, Math.min(count || 5, 50));
    function nPowMinusN(p) { var P = []; for (var i = 0; i <= p; i++) P.push(F0); P[p] = F1; P[1] = frac(-1); return P; }
    var div = [[2, 2], [3, 3], [5, 5], [7, 7], [6, 3], [30, 5], [7, 2], [4, 3], [9, 3]];
    for (var i = 0; i < n; i++) {
      var kind = randInt(r, 0, 5), P, S;
      if (kind <= 1) {
        P = ptrim([frac(randInt(r, 0, 5)), frac(randInt(r, 1, 6)), frac(randInt(r, 0, 4))]);
        S = sumClosedForm(P, 1);
        if (kind === 1) S = padd(S, [F0, frac(randInt(r, 1, 3))]);
        out.push({ kind: "sum", idx: "k", upper: "n", lower: 1, P: P, Q: S });
      } else if (kind === 2) {
        var d = div[randInt(r, 0, div.length - 1)];
        out.push({ kind: "divides", m: BigInt(d[0]), v: "n", P: nPowMinusN(d[1]) });
      } else if (kind === 3) {
        var c = randInt(r, 1, 4), A = pmul([frac(c), F1], [frac(c), F1]);
        var Bp = [frac(c * c + (r() < 0.4 ? 1 : 0)), frac(2 * c), F1];
        out.push({ kind: "identity", v: "x", A: A, B: Bp });
      } else if (kind === 4) {
        out.push({ kind: "collatz", lo: 1, hi: randInt(r, 100, 999) });
      } else {
        var a = randInt(r, 1, 8) * 10, z = findZeros(a, a + 20);
        if (r() < 0.3 && z.length) z = z.slice(0, -1);
        out.push({ kind: "zeros", a: a, b: a + 20, zeros: z });
      }
    }
    return out;
  }

  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(bytes, len) {
    var c = 0xffffffff;
    for (var i = 0; i < len; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  var WIRE_VERSION = 1, FRAME_THOUGHT = 0x10, FRAME_VERDICT = 0x11, MAX_FRAME = 65536, MAX_NUM_BYTES = 40, MAX_ZEROS = 400;
  var KIND_CODE = { sum: 1, divides: 2, identity: 3, collatz: 4, zeros: 5 };
  var STATUS_CODE = { unknown: 0, proved: 1, disproved: 2 }, STATUS_NAME = ["unknown", "proved", "disproved"];

  function Writer() { this.b = []; }
  Writer.prototype.u8 = function (x) { this.b.push(x & 255); };
  Writer.prototype.uvar = function (x) {           /* 符号なしの可変長整数(BigInt) */
    x = BigInt(x);
    if (x < 0n) throw new Error("負の数は符号なしでは書けません");
    do { var low = Number(x & 127n); x >>= 7n; this.b.push(x ? low | 128 : low); } while (x);
  };
  Writer.prototype.svar = function (x) { x = BigInt(x); this.uvar(x >= 0n ? x * 2n : -x * 2n - 1n); };  /* ジグザグ */
  Writer.prototype.f64 = function (x) {
    var d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true);
    for (var i = 0; i < 8; i++) this.b.push(d.getUint8(i));
  };
  Writer.prototype.letter = function (c) {
    if (!/^[A-Za-z]$/.test(c)) throw new Error("変数は英字 1 文字です");
    this.b.push(c.charCodeAt(0));
  };
  Writer.prototype.poly = function (p) {
    this.uvar(p.length);
    for (var i = 0; i < p.length; i++) { this.svar(p[i].n); this.uvar(p[i].d); }
  };

  function Reader(bytes, end) { this.b = bytes; this.i = 0; this.end = end; }
  Reader.prototype.u8 = function () {
    if (this.i >= this.end) throw new Error("フレームが途中で切れています");
    return this.b[this.i++];
  };
  Reader.prototype.uvar = function () {
    var x = 0n, shift = 0n;
    for (var k = 0; k < MAX_NUM_BYTES; k++) {
      var byte = this.u8();
      x |= BigInt(byte & 127) << shift; shift += 7n;
      if (!(byte & 128)) {
        if (k > 0 && byte === 0) throw new Error("整数の符号化が正規形でありません");
        return x;
      }
    }
    throw new Error("整数が大きすぎます");
  };
  Reader.prototype.svar = function () { var u = this.uvar(); return u & 1n ? -((u + 1n) / 2n) : u / 2n; };
  Reader.prototype.int = function (max) {
    var x = this.uvar();
    if (x > BigInt(max)) throw new Error("値が上限を超えています");
    return Number(x);
  };
  Reader.prototype.f64 = function () {
    var d = new DataView(new ArrayBuffer(8));
    for (var i = 0; i < 8; i++) d.setUint8(i, this.u8());
    var x = d.getFloat64(0, true);
    if (!isFinite(x)) throw new Error("有限でない実数です");
    return x;
  };
  Reader.prototype.letter = function () {
    var c = String.fromCharCode(this.u8());
    if (!/^[A-Za-z]$/.test(c)) throw new Error("変数が英字ではありません");
    return c;
  };
  Reader.prototype.poly = function () {
    var n = this.int(MAX_DEGREE + 1), p = [];
    for (var i = 0; i < n; i++) {
      var num = this.svar(), den = this.uvar();
      if (den === 0n) throw new Error("分母が 0 です");
      if (gcd(num, den) !== 1n && !(num === 0n && den === 1n)) throw new Error("分数が既約でありません");
      p.push({ n: num, d: den });
    }
    if (n && p[n - 1].n === 0n) throw new Error("多項式の最高次の係数が 0 です");
    return p;
  };

  function writeThought(w, t) {
    var code = KIND_CODE[t && t.kind];
    if (!code) throw new Error("未知の種類の思考です");
    w.u8(code);
    if (code === 1) { w.letter(t.idx); w.letter(t.upper); w.uvar(t.lower); w.poly(t.P); w.poly(t.Q); }
    else if (code === 2) { w.uvar(t.m); w.letter(t.v); w.poly(t.P); }
    else if (code === 3) { w.letter(t.v); w.poly(t.A); w.poly(t.B); }
    else if (code === 4) { w.uvar(t.lo); w.uvar(t.hi); }
    else {
      if (t.zeros.length > MAX_ZEROS) throw new Error("零点が多すぎます");
      w.f64(t.a); w.f64(t.b); w.uvar(t.zeros.length);
      for (var i = 0; i < t.zeros.length; i++) w.f64(t.zeros[i]);
    }
  }
  function readThought(r) {
    var code = r.u8(), t;
    if (code === 1) {
      t = { kind: "sum", idx: r.letter(), upper: r.letter(), lower: r.int(1000000), P: r.poly(), Q: r.poly() };
      if (t.idx === t.upper) throw new Error("和の添字と上限が同じ文字です");
      return t;
    }
    if (code === 2) return { kind: "divides", m: r.uvar(), v: r.letter(), P: r.poly() };
    if (code === 3) return { kind: "identity", v: r.letter(), A: r.poly(), B: r.poly() };
    if (code === 4) return { kind: "collatz", lo: r.int(1e9), hi: r.int(1e9) };
    if (code === 5) {
      t = { kind: "zeros", a: r.f64(), b: r.f64(), zeros: [] };
      var n = r.int(MAX_ZEROS);
      for (var i = 0; i < n; i++) t.zeros.push(r.f64());
      return t;
    }
    throw new Error("未知の種類の思考です");
  }

  /* フレーム: "BC" 版 種別 本体 CRC32(4 バイト、下位から) */
  function encodeFrame(f) {
    var w = new Writer();
    w.u8(0x42); w.u8(0x43); w.u8(WIRE_VERSION);
    if (!(f.status in STATUS_CODE)) throw new Error("判定の値が正しくありません");
    if (f.type === "thought") { w.u8(FRAME_THOUGHT); w.uvar(f.id); w.u8(STATUS_CODE[f.status]); writeThought(w, f.thought); }
    else if (f.type === "verdict") { w.u8(FRAME_VERDICT); w.uvar(f.id); w.u8(STATUS_CODE[f.status]); }
    else throw new Error("未知の種類のフレームです");
    var out = new Uint8Array(w.b.length + 4);
    out.set(w.b);
    if (out.length > MAX_FRAME) throw new Error("フレームが大きすぎます");
    new DataView(out.buffer).setUint32(w.b.length, crc32(out, w.b.length), true);
    return out;
  }

  /* 返り値は { ok: true, frame } または { ok: false, error }。例外は投げない。 */
  function decodeFrame(data) {
    try {
      var b = data instanceof Uint8Array ? data : data instanceof ArrayBuffer ? new Uint8Array(data)
        : data && data.buffer instanceof ArrayBuffer ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : null;
      if (!b) throw new Error("二進データではありません");
      if (b.length < 10) throw new Error("フレームが短すぎます");
      if (b.length > MAX_FRAME) throw new Error("フレームが大きすぎます");
      var end = b.length - 4;
      if (b[0] !== 0x42 || b[1] !== 0x43) throw new Error("識別子が一致しません");
      if (new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(end, true) !== crc32(b, end)) throw new Error("検査符号(CRC32)が一致しません");
      if (b[2] !== WIRE_VERSION) throw new Error("版が一致しません(" + b[2] + ")");
      var r = new Reader(b, end); r.i = 3;
      var type = r.u8(), f;
      if (type !== FRAME_THOUGHT && type !== FRAME_VERDICT) throw new Error("未知の種類のフレームです");
      var id = r.int(0xffffffff), sc = r.u8();
      if (sc > 2) throw new Error("判定の値が正しくありません");
      f = { type: type === FRAME_THOUGHT ? "thought" : "verdict", id: id, status: STATUS_NAME[sc] };
      if (type === FRAME_THOUGHT) f.thought = readThought(r);
      if (r.i !== end) throw new Error("フレームの末尾に余分なデータがあります");
      return { ok: true, frame: f };
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  }

  /* 交信路。send は Uint8Array を相手へ渡す関数。 */
  function Link(send) {
    this.send = send; this.seq = 0; this.pending = Object.create(null);
    this.stats = { sent: 0, received: 0, agreed: 0, disagreed: 0, rejected: 0, bytesOut: 0, bytesIn: 0 };
    this.onexchange = null; this.onverdict = null; this.onerror = null;
  }
  Link.prototype._out = function (frame) { this.stats.bytesOut += frame.length; this.send(frame); };
  /* 思考を送る。claimed を省くと自分の検証器の判定を付ける。 */
  Link.prototype.sendThought = function (thought, claimed) {
    var mine = decide(thought), id = ++this.seq;
    var frame = encodeFrame({ type: "thought", id: id, status: claimed || mine.status, thought: thought });
    this.pending[id] = { thought: thought, mine: mine, claimed: claimed || mine.status, bytes: frame.length };
    this.stats.sent++;
    this._out(frame);
    return id;
  };
  Link.prototype.receive = function (data) {
    var d = decodeFrame(data);
    if (!d.ok) { this.stats.rejected++; if (this.onerror) this.onerror(d.error); return null; }
    var f = d.frame, len = data.byteLength === undefined ? data.length : data.byteLength, ev;
    this.stats.bytesIn += len;
    if (f.type === "thought") {
      var mine = decide(f.thought);
      ev = { direction: "in", id: f.id, thought: f.thought, claimed: f.status, verdict: mine, agree: mine.status === f.status, bytes: len };
      this.stats.received++;
      this.stats[ev.agree ? "agreed" : "disagreed"]++;
      this._out(encodeFrame({ type: "verdict", id: f.id, status: mine.status }));
      if (this.onexchange) this.onexchange(ev);
      return ev;
    }
    var p = this.pending[f.id];
    if (!p) { this.stats.rejected++; if (this.onerror) this.onerror("送っていない思考への返信です(番号 " + f.id + ")"); return null; }
    delete this.pending[f.id];
    ev = { direction: "out", id: f.id, thought: p.thought, claimed: p.claimed, verdict: p.mine, theirs: f.status, agree: p.mine.status === f.status, bytes: p.bytes };
    this.stats[ev.agree ? "agreed" : "disagreed"]++;
    if (this.onverdict) this.onverdict(ev);
    return ev;
  };

  /* 同じ処理系の中でつないだ一対(試験と実演のため) */
  function memoryPair() {
    var a, b;
    a = new Link(function (bytes) { b.receive(bytes.slice()); });
    b = new Link(function (bytes) { a.receive(bytes.slice()); });
    return [a, b];
  }

  var KEY_ROWS = [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["n", "k", "x", "i", "+", "-", "*", "/", "^", "="],
    ["(", ")", ",", ".", "|", "..", "zeta(", "zeros(", "sum(k=1..n, ", "␣"],
    ["改行", "一字消す", "行を消す", "送信"]
  ];

  return {
    VERSION: VERSION,
    /* リーマンゼータ */
    zeta: zeta, hardyZ: hardyZ, theta: theta, findZeros: findZeros, zeroCountMain: zeroCountMain, parseComplex: parseComplex, cstr: cstr,
    /* 擬似量子コンピューター */
    QSim: QSim, grover: grover, quantumZeroSearch: quantumZeroSearch,
    /* プラグイン */
    registerPlugin: registerPlugin, listPlugins: listPlugins, runPlugins: runPlugins,
    /* 触れない入力 */
    DwellDecoder: DwellDecoder, ScanDecoder: ScanDecoder, Predictor: Predictor, zipfWeights: zipfWeights, respondLines: respondLines, KEY_ROWS: KEY_ROWS, PHRASES: PHRASES,
    /* 有理数と多項式 */
    frac: frac, fstr: fstr, parsePoly: parsePoly, pstr: pstr, peval: peval, sumClosedForm: sumClosedForm, normalize: normalize,
    /* 検証と生成 */
    verify: verify, compile: compile, decide: decide, describe: describe, extractClaims: extractClaims, review: review, imagine: imagine, respondLocal: respondLocal,
    /* 機械どうしの交信 */
    imagineThoughts: imagineThoughts, encodeFrame: encodeFrame, decodeFrame: decodeFrame, crc32: crc32, Link: Link, memoryPair: memoryPair,
    /* LLM 接続 */
    API_URL: API_URL, DEFAULT_MODEL: DEFAULT_MODEL, SYSTEM_PROMPT: SYSTEM_PROMPT,
    buildRequest: buildRequest, parseResponse: parseResponse, callClaude: callClaude,
    /* マルコフ連鎖 */
    tokenize: tokenize, Bigram: Bigram, evaluateText: evaluateText,
    /* 形態作用素 */
    erode: erode, dilate: dilate, opening: opening, closing: closing, morphProperties: morphProperties, morphExhaustive: morphExhaustive,
    /* EEG */
    BANDS: BANDS, synthEEG: synthEEG, addSpikes: addSpikes, bandPowers: bandPowers, spectralEntropy: spectralEntropy, rmse: rmse,
    /* 探索 */
    simplexGrid: simplexGrid, syntheticProperty: syntheticProperty, gpUcbSearch: gpUcbSearch, rng: rng
  };
});
