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

  var VERSION = "1.0.0";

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

  function verifySum(body, rhs, idx, lower, upper) {
    var P = parsePoly(body, idx), Q = parsePoly(rhs, upper);
    var a = frac(BigInt(lower));
    var norm = "sum(" + idx + "=" + lower + ".." + upper + ", " + pstr(P, idx) + ") = " + pstr(Q, upper);
    var steps = [];
    var baseL = peval(P, a), baseR = peval(Q, a);
    var diff = psub(Q, pcompose(Q, [frac(-1), F1]));
    var Pn = P; /* 同じ係数列を上限の変数で読む */
    var baseOk = feq(baseL, baseR), stepOk = pequal(diff, Pn);
    steps.push("基底 " + upper + " = " + lower + ": 左辺 " + fstr(baseL) + "、右辺 " + fstr(baseR) + (baseOk ? " — 一致" : " — 不一致"));
    steps.push("差分 Q(" + upper + ") − Q(" + upper + "−1) = " + pstr(diff, upper) + "、和の一般項 = " + pstr(Pn, upper) + (stepOk ? " — 多項式として一致" : " — 不一致"));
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

  function verifyDivides(mText, exprText) {
    var m = BigInt(normalize(mText));
    var vars = variablesOf(exprText);
    if (vars.length > 1) return unknown("divides", "変数が複数あります(一変数だけ判定できます)");
    var v = vars[0] || "n";
    var P = parsePoly(exprText, v);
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

  function verifyIdentity(lhs, rhs) {
    var vars = variablesOf(lhs + " " + rhs);
    if (vars.length > 1) return unknown("identity", "変数が複数あります(一変数だけ判定できます)");
    var v = vars[0] || "x";
    var A = parsePoly(lhs, v), B = parsePoly(rhs, v);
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

  /* 命題の文字列を判定する。例外は投げず、解釈できないものは unknown を返す。 */
  function verify(text) {
    var raw = String(text == null ? "" : text);
    try {
      var s = normalize(raw).replace(/^(?:CLAIM|命題|主張)\s*[:：]\s*/i, "").replace(/[。.]$/, "").trim();
      if (!s) return unknown("empty", "命題が空です");
      var m = /^collatz\s*\(\s*(\d+)\s*\.\.\s*(\d+)\s*\)$/i.exec(s);
      if (m) return verifyCollatz(Number(m[1]), Number(m[2]));
      if (/コラッツ|collatz/i.test(s))
        return unknown("collatz", "範囲を限らないコラッツ予想は未解決です。collatz(1..N) の形なら有限範囲を全数検査します");
      m = /^(?:sum|Σ|∑)\s*\(\s*([A-Za-z])\s*=\s*(\d+)\s*\.\.\s*([A-Za-z])\s*,/i.exec(s);
      if (m) {
        var rest = s.slice(m[0].length), depth = 1, end = -1;
        for (var i = 0; i < rest.length; i++) {
          if (rest[i] === "(") depth++;
          else if (rest[i] === ")" && --depth === 0) { end = i; break; }
        }
        if (end < 0) return unknown("sum", "sum( … ) の閉じ括弧がありません");
        var tail = rest.slice(end + 1).trim();
        if (tail[0] !== "=") return unknown("sum", "sum( … ) = 式 の形で書いてください");
        if (m[1] === m[3]) return unknown("sum", "和の添字と上限には別の文字を使ってください");
        return verifySum(rest.slice(0, end), tail.slice(1), m[1], Number(m[2]), m[3]);
      }
      var bar = s.replace(/\s+divides\s+|\s*は\s*次を割り切る\s*[:：]?\s*/i, " | ");
      var div = /^(\d+)\s*\|\s*(.+)$/.exec(bar);
      if (div) return verifyDivides(div[1], div[2]);
      if (/[<>≤≥≠]/.test(s)) return unknown("inequality", "不等式は判定できる型に含まれていません");
      var eq = splitTopLevel(s, "=");
      if (eq) {
        if (splitTopLevel(eq[1], "=")) return unknown("identity", "等号は一つだけにしてください");
        return verifyIdentity(eq[0], eq[1]);
      }
      return unknown("unrecognized", "sum(k=1..n, 式) = 式 / 整数 | 式 / 式 = 式 / collatz(1..N) のいずれかの形で書いてください");
    } catch (e) {
      return unknown("error", e.message || String(e));
    }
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

  return {
    VERSION: VERSION,
    /* 有理数と多項式 */
    frac: frac, fstr: fstr, parsePoly: parsePoly, pstr: pstr, peval: peval, sumClosedForm: sumClosedForm, normalize: normalize,
    /* 検証と生成 */
    verify: verify, extractClaims: extractClaims, review: review, imagine: imagine, respondLocal: respondLocal,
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
