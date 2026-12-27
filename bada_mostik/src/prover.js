/* BadaMostik — 未知事前エンジン (Prover) と、大脳基底核の体内神経システム (Basal)
 *
 * bada_ruby の Bada::Prover (lib/bada/prover/*.rb) と Bada::Basal (lib/bada/basal/*.rb) を、JavaScript に移したもの。
 *   Prover: 質問の不変量 Ξ とエントロピー H から種を作り、5 種類の命題 (真の和の恒等式・偽の和の恒等式・真の整除性・偽の整除性・未解決型) を作って、判定する。
 *     証明完了  = 完全に確かめられる方法だけ (多項式の和の閉形式 + 帰納法、剰余系の全数検査)。係数は、有理数 (分数) で、正確に計算する。
 *     反証      = 具体的な反例が見つかった。
 *     未解決    = 決められない。限られた範囲を調べた証拠だけを出し、証明とは言わない。
 *   Basal: 皮質 → 線条体 D1 / D2・視床下核 → 淡蒼球外節 → 淡蒼球内節 → 視床 の、小さな回路。熱の拡散と、温度つきの選択 (ボルツマン) で、命題に取り組む順序を選び、結果を報酬として学習する。
 *   BasalGangliaSampler: 語を選ぶ方法として、この回路を使う (原本 basal/sampler.rb)。
 * 作る命題は、型どおりの小さなものです。本物の未解決問題を解くものではありません。脳の模型は、数個の数の計算で、本物の脳の再現ではありません。
 * 通信・保存・DOM は使わない。乱数は、種から決まる (Ruby の Random と同じ並び)。
 */
(function (global) {
  "use strict";
  function req(g, p) { return global[g] || (typeof require === "function" ? require(p) : null); }
  var Y = req("BadaMostikYamaguchi", "./yamaguchi.js");
  /* ---- 有理数 (分子・分母は整数。ここで扱う大きさでは、正確) ---- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Q(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function qadd(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qsub(a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qmul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qdiv(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function qeq(a, b) { return a.n === b.n && a.d === b.d; }
  function qstr(a) { return a.n + "/" + a.d; }
  var Z = Q(0);
  /* ---- 多項式 (c[i] が x^i の係数) ---- */
  function P(c) { c = c.map(function (v) { return typeof v === "number" ? Q(v) : v; }); while (c.length && c[c.length - 1].n === 0) c.pop(); return c; }
  function padd(a, b) { var o = []; for (var i = 0; i < Math.max(a.length, b.length); i++) o.push(qadd(a[i] || Z, b[i] || Z)); return P(o); }
  function psub(a, b) { var o = []; for (var i = 0; i < Math.max(a.length, b.length); i++) o.push(qsub(a[i] || Z, b[i] || Z)); return P(o); }
  function pmul(a, b) { if (!a.length || !b.length) return []; var o = []; for (var k = 0; k < a.length + b.length - 1; k++) o.push(Z); a.forEach(function (x, i) { b.forEach(function (y, j) { o[i + j] = qadd(o[i + j], qmul(x, y)); }); }); return P(o); }
  function peq(a, b) { return a.length === b.length && a.every(function (x, i) { return qeq(x, b[i]); }); }
  function pval(a, n) { var acc = Z, x = typeof n === "number" ? Q(n) : n; for (var i = a.length - 1; i >= 0; i--) acc = qadd(qmul(acc, x), a[i]); return acc; }
  function pint(a, n) { var acc = 0; for (var i = a.length - 1; i >= 0; i--) acc = acc * n + a[i].n; return acc; }
  function pshift(a, d) { var r = []; a.forEach(function (c, i) { if (c.n === 0) return; var t = P([1]); for (var k = 0; k < i; k++) t = pmul(t, P([d, 1])); r = padd(r, pmul(t, [c])); }); return r; }
  function interpolate(pts) { var r = []; pts.forEach(function (p, i) { var li = P([p[1]]); pts.forEach(function (q, j) { if (i === j) return; var den = Q(p[0] - q[0]); li = pmul(li, P([qdiv(Q(-q[0]), den), qdiv(Q(1), den)])); }); r = padd(r, li); }); return r; }
  function pstr(a, v) {
    v = v || "n"; if (!a.length) return "0"; var terms = [];
    a.forEach(function (c, i) { if (c.n === 0) return; var cs = c.d === 1 ? String(c.n) : c.n + "/" + c.d, one = c.n === 1 && c.d === 1, neg = c.n === -1 && c.d === 1, base = i === 1 ? v : v + "^" + i; terms.push(i === 0 ? cs : one ? base : neg ? "-" + base : cs + base); });
    return terms.reverse().join(" + ").split("+ -").join("- ");
  }
  function platex(a, v) { return pstr(a, v).replace(/\^(\d+)/g, "^{$1}"); }
  /* ---- 証明 ---- */
  var SYMBOL = { proved: "∎ 証明完了 (QED)", disproved: "✗ 反証（反例あり）", open: "? 未解決（経験的証拠のみ）" };
  function proof(status, method, steps, counterexample, evidence) { return { status: status, method: method, steps: steps, counterexample: counterexample || null, evidence: evidence || null, symbol: SYMBOL[status] }; }
  // Σ_{k=1}^n f(k) の閉形式を、点を通る多項式として作り、帰納法 (C(0) = 0、C(n) − C(n−1) − f(n) = 0) で確かめる
  function closedForm(f) {
    var deg = Math.max(f.length - 1, 0), pts = [], acc = Z;
    for (var m = 0; m <= deg + 2; m++) { if (m >= 1) acc = qadd(acc, pval(f, m)); pts.push([m, acc]); }
    var c = interpolate(pts), step = psub(psub(c, pshift(c, -1)), f);
    return { c: c, verified: pval(c, 0).n === 0 && step.length === 0, step: step };
  }
  function proveIdentity(f, rhs) {
    var cf = closedForm(f), c = cf.c, steps = ["1. 和 S(n)=Σ_{k=1}^n (" + pstr(f, "k") + ") の閉形式を有限差分で構成: S(n) = " + pstr(c), "2. 帰納法の基底: S(0) = " + qstr(pval(c, 0)) + " = 0 ✓", "3. 帰納法の段階: S(n) - S(n-1) - (" + pstr(f) + ") = " + pstr(cf.step) + " ≡ 0 ✓"];
    if (!cf.verified) return proof("open", "induction", steps.concat(["閉形式の帰納検証に失敗（想定外）。"]));
    if (peq(c, rhs)) return proof("proved", "閉形式 + 数学的帰納法", steps.concat(["4. 主張の右辺 R(n) = " + pstr(rhs) + " は閉形式 S(n) と多項式として一致。"]));
    var n = null, acc = Z; for (var k = 1; k <= 1000; k++) { acc = qadd(acc, pval(f, k)); if (!qeq(acc, pval(rhs, k))) { n = k; break; } }
    return proof("disproved", "閉形式比較", steps.concat(["4. しかし R(n) = " + pstr(rhs) + " ≠ S(n)。反例 n=" + n + "。"]), { n: n, lhs: pval(c, n), rhs: pval(rhs, n) });
  }
  // m | E(n) (すべての整数 n): E(n) mod m は n mod m だけで決まるので、0 … m−1 を全部調べれば、完全な証明になる
  function proveDivisibility(e, m) {
    if (!e.every(function (c) { return c.d === 1; })) return proof("open", "modular", ["E は整数係数でない。"]);
    var res = []; for (var r = 0; r < m; r++) res.push([r, ((pint(e, r) % m) + m) % m]);
    var bad = res.filter(function (x) { return x[1] !== 0; })[0], steps = ["1. E(n) = " + pstr(e) + " の値は n mod " + m + " のみに依存する（整数係数多項式）。", "2. 剰余系を全数検査 (mod " + m + "): " + res.map(function (x) { return "E(" + x[0] + ")≡" + x[1]; }).join(", ")];
    if (!bad) return proof("proved", "剰余系の全数検査 (完全)", steps.concat(["3. すべての剰余で E≡0 (mod " + m + ") ⇒ 任意の整数 n で " + m + " | E(n)。"]));
    return proof("disproved", "剰余系の全数検査", steps.concat(["3. E(" + bad[0] + ") ≡ " + bad[1] + " ≢ 0 (mod " + m + ")。反例 n=" + bad[0] + "。"]), { n: bad[0], value: pint(e, bad[0]), mod: m });
  }
  // 決められない命題: 範囲を調べるだけ。反例が無くても、証明とは言わない
  function empirical(domain, description, pred) {
    var bad = domain.filter(function (x) { return !pred(x); })[0];
    if (bad != null) return proof("disproved", "経験的探索", [description + " の x=" + bad + " で反例を発見。"], { x: bad });
    return proof("open", "経験的検証（証明ではない）", [description + " の検証範囲では反例なし。これは証拠であって証明ではない。"], null, { checked: domain.length, range: description });
  }
  function collatz(n) { var steps = 0; while (n !== 1) { n = n % 2 === 0 ? n / 2 : 3 * n + 1; if (++steps > 100000) return false; } return true; }
  function primesUpto(n) { var s = [], o = []; for (var i = 2; i <= n; i++) { if (!s[i]) { o.push(i); for (var j = i * i; j <= n; j += i) s[j] = true; } } return o; }
  function range(a, b, step) { var o = []; for (var i = a; i <= b; i += step || 1) o.push(i); return o; }
  // Ruby の inspect と同じ形 (原本の出力と比べるため)
  function inspect(h) { return "{" + Object.keys(h).map(function (k) { var v = h[k]; return ":" + k + "=>" + (v && v.d != null ? "(" + v.n + "/" + v.d + ")" : typeof v === "string" ? '"' + v + '"' : v == null ? "nil" : String(v)); }).join(", ") + "}"; }
  /* ---- 想像: 質問から種を作り、命題を 5 つ作る (原本と同じ順に乱数を使う) ---- */
  function seedOf(question) { var q = String(question), bytes = 0, u = unescape(encodeURIComponent(q)); for (var i = 0; i < u.length; i++) bytes += u.charCodeAt(i); return Math.trunc(Math.abs(Y.invariant(q).invariant) * 1e6) + Math.trunc(Y.entropy(q) * 1000) + bytes; }
  function imagine(question, count) {
    var rng = new Y.Random(seedOf(question)), cs = [];
    function randPoly(deg) { var c = []; for (var i = 0; i <= deg; i++) c.push(1 + rng.index(4)); return P(c); }
    (function () { var f = randPoly(1 + rng.index(2)), c = closedForm(f).c; cs.push({ title: "想像した和の恒等式（真）", statement: "Σ_{k=1}^n (" + pstr(f, "k") + ") = " + pstr(c), latex: "\\sum_{k=1}^{n}\\left(" + platex(f, "k") + "\\right) = " + platex(c), kind: "sum_identity", prove: function () { return proveIdentity(f, c); } }); })();
    (function () { var f = randPoly(1 + rng.index(2)), wrong = padd(closedForm(f).c, P([0, 1])); cs.push({ title: "想像した和の恒等式（要検証）", statement: "Σ_{k=1}^n (" + pstr(f, "k") + ") = " + pstr(wrong), latex: "\\sum_{k=1}^{n}\\left(" + platex(f, "k") + "\\right) = " + platex(wrong), kind: "sum_identity", prove: function () { return proveIdentity(f, wrong); } }); })();
    (function () { var a = rng.sample([3, 5, 7]), c = []; for (var i = 0; i <= a; i++) c.push(i === a ? 1 : i === 1 ? -1 : 0); var e = P(c); cs.push({ title: "想像した整除性（フェルマーの小定理型）", statement: "すべての整数 n について " + a + " | n^" + a + " - n", latex: a + " \\mid n^{" + a + "} - n \\quad \\forall n \\in \\mathbb{Z}", kind: "divisibility", prove: function () { return proveDivisibility(e, a); } }); })();
    (function () { var m = rng.sample([5, 7]), e = P([0, -1, 1]); cs.push({ title: "想像した整除性（要検証）", statement: "すべての整数 n について " + m + " | n^2 - n", latex: m + " \\mid n^{2} - n \\quad \\forall n \\in \\mathbb{Z}", kind: "divisibility", prove: function () { return proveDivisibility(e, m); } }); })();
    (function () {
      var n;
      if (rng.rand() < 0.5) { n = 300 + rng.index(200); cs.push({ title: "想像した未解決問題（コラッツ型）", statement: "1 ≤ k ≤ " + n + " のすべての k でコラッツ列は 1 に到達する", latex: "\\forall k\\in[1," + n + "]:\\; \\text{Collatz}(k)\\to 1", kind: "open", prove: function () { return empirical(range(1, n), "コラッツ k∈[1," + n + "]", collatz); } }); }
      else { n = 200 + rng.index(200); if (n % 2) n += 1; cs.push({ title: "想像した未解決問題（ゴールドバッハ型）", statement: "4 ≤ 2m ≤ " + n + " のすべての偶数は2素数の和で書ける", latex: "\\forall\\,\\text{even } e\\in[4," + n + "]:\\; e=p+q,\\ p,q\\ \\text{prime}", kind: "open", prove: function () { var ps = primesUpto(n), set = {}; ps.forEach(function (p) { set[p] = 1; }); return empirical(range(4, n, 2), "ゴールドバッハ e∈[4," + n + "]", function (e) { return ps.some(function (p) { return p <= e - 2 && set[e - p]; }); }); } }); }
    })();
    cs = cs.slice(0, count == null ? 5 : Math.max(0, count)); cs.forEach(function (c, i) { c.id = i + 1; }); return cs;
  }
  function discover(question, count) { return imagine(question, count).map(function (c) { return { conjecture: c, proof: c.prove() }; }); }
  function render(question, count) {
    var rs = discover(question, count), q = String(question), out = ["── 未知事前エンジン (Unknown A-priori Engine) ──", "質問から想像（多様体不変量 Ξ=" + Y.invariant(q).invariant.toFixed(4) + ", 幾何=" + Y.place(q).geometry + "）。健全な自動推論で判定。", ""], n = { proved: 0, disproved: 0, open: 0 };
    rs.forEach(function (r) {
      var c = r.conjecture, p = r.proof; n[p.status]++;
      out.push("【命題" + c.id + "】" + c.title, "  主張: " + c.statement, "  判定: " + p.symbol + "  （手法: " + p.method + "）"); p.steps.forEach(function (s) { out.push("    " + s); });
      if (p.counterexample) out.push("    反例: " + inspect(p.counterexample)); if (p.evidence) out.push("    証拠: " + inspect(p.evidence)); out.push("");
    });
    out.push("要約: 証明 " + n.proved + " 件 / 反証 " + n.disproved + " 件 / 未解決 " + n.open + " 件。", "※ 未解決は経験的証拠であり証明ではない（健全性のため明示）。"); return out.join("\n");
  }
  // 命題 1 つの、証明の論文 (Markdown + LaTeX)
  function paper(c) {
    var p = c.prove(), xi = Y.invariant(c.statement).invariant, mil = Y.decompose(c.statement), verdict = { proved: "定理 (Theorem)", disproved: "反例による反証 (Refutation)", open: "予想 (Conjecture, 未解決)" }[p.status];
    return ["# " + verdict + ": " + c.title, "", "**生成**: Bada/Ruby 未知事前エンジン · **起点**: " + mil.origin, "", "## 主張 (Statement)", "", "$$" + c.latex + "$$", "", "## 判定 (Verdict): " + p.symbol, "", "手法: **" + p.method + "**", "", "## 証明 / 検証 (Proof / Verification)", "",
      p.steps.map(function (s, i) { return (i + 1) + ". " + s; }).join("\n"), p.counterexample ? "\n**反例**: `" + inspect(p.counterexample) + "`" : "", p.evidence ? "\n**経験的証拠**: `" + inspect(p.evidence) + "`（証明ではない）" : "", "", "## 文脈 (Context)", "",
      "本命題の多様体不変量は \\(\\Xi = " + xi.toFixed(4) + "\\)。理論的には", "**" + mil.dominant + "** に最も近い（ガンマ関数の大域的部分積分多様体を起点とする分解）。", "", "## 健全性に関する注記 (Soundness)", "",
      "本エンジンは、決定可能なクラス（多項式和の帰納法、剰余系の全数検査、有限領域）に", "ついてのみ「証明完了」と判定する。反例は健全な反証である。決定できない命題は", "「未解決」とし、経験的証拠のみを提示する（証明とは主張しない）。", ""].join("\n");
  }
  /* ---- 大脳基底核の回路 ---- */
  function relu(x) { return x > 0 ? x : 0; }
  function ksum(a) { var f = 0, c = 0; a.forEach(function (x) { var t = f + x; if (Math.abs(f) >= Math.abs(x)) c += (f - t) + x; else c += (x - t) + f; f = t; }); return f + c; }   // Ruby の Array#sum と同じ足し方 (丸めの誤差を補う)
  // 自然対数。JavaScript の Math.log は、原本 (Ruby) と、最後の 1 桁が違うことがある。2 … 64 の整数で違うのは 3 と 48 だけなので、その 2 つは、原本と同じ値を表で持つ
  var LN = { 3: 1.0986122886681098, 48: 3.871201010907891 };
  function ln(x) { return LN[x] || Math.log(x); }
  function element(x) { if (x <= 1) return 1; var xl = x * ln(x); return Math.abs(xl) < 1e-9 ? 1 : 1 / (xl * xl); }
  function conductance(i, j, gain) { return i === j ? 0 : gain * element(Math.abs(i - j) + 2); }
  function boltzmann(s, t) { t = Math.max(t, 1e-6); var m = Math.max.apply(null, s), ex = s.map(function (v) { return Math.exp((v - m) / t); }), z = ksum(ex); return ex.map(function (e) { return e / z; }); }
  function argmax(s) { var b = 0; s.forEach(function (v, i) { if (v > s[b]) b = i; }); return b; }
  /* 回路を作る。opts: { gate: "argmax" | "boltzmann", seed, t0, dt, gain, baseline, lr } */
  function Circuit(n, opts) {
    opts = opts || {}; var t0 = opts.t0 == null ? 1.5 : opts.t0, dt = opts.dt == null ? 0.2 : opts.dt, gain = opts.gain == null ? 0.5 : opts.gain, baseline = opts.baseline == null ? 0.3 : opts.baseline, lr = opts.lr == null ? 0.2 : opts.lr;
    var rng = opts.gate === "boltzmann" ? new Y.Random(opts.seed == null ? 1 : opts.seed) : null, w1 = [], w2 = [], da = baseline, value = 0, step = 0, trace = null, self = this; for (var i = 0; i < n; i++) { w1.push(1); w2.push(1); }
    this.n = n; this.level = baseline; this.last = {};
    this.diffuse = function (v) { return v.map(function (x, i) { var flux = 0; for (var j = 0; j < v.length; j++) flux += conductance(i, j, gain) * (v[j] - x); return x + dt * flux; }); };
    this.temperature = function () { return t0 / Math.log(step + Math.E); };
    this.evaluate = function (sal) {
      if (sal.length !== n) throw new Error(n + " 個の数が要ります");
      var c = self.diffuse(sal), d1 = c.map(function (x, i) { return relu((1 + da) * w1[i] * x); }), d2 = c.map(function (x, i) { return relu((1 - da) * w2[i] * x); }), stn = c.length ? relu(ksum(c) / c.length) : 0;
      var gpe = d2.map(function (x) { return relu(1 + 0.5 * stn - x); }), gpi = d1.map(function (x, i) { return relu(1 + 0.5 * stn - x - 0.5 * gpe[i]); }), thal = gpi.map(function (g) { return relu(1 - g); });
      return (self.last = { cortex: c, d1: d1, d2: d2, stn: stn, gpe: gpe, gpi: gpi, thalamus: thal });
    };
    this.select = function (sal) {
      var thal = self.evaluate(sal).thalamus, idx; step++;
      if (rng) { var p = boltzmann(thal, self.temperature()), r = rng.rand(), acc = 0; idx = p.length - 1; for (var k = 0; k < p.length; k++) { acc += p[k]; if (r <= acc) { idx = k; break; } } self.last.p = p; } else idx = argmax(thal);
      trace = self.last.d1; self.last.selected = idx; self.last.temperature = self.temperature(); return idx;
    };
    this.reward = function (r) { var rpe = r - value; value += lr * rpe; self.level = da = Math.min(1, Math.max(0, baseline + rpe)); if (trace) trace.forEach(function (x, i) { w1[i] += 0.1 * rpe * x; w2[i] += 0.1 * (-rpe) * x; }); return rpe; };
    this.weights = function () { return { go: w1.slice(), nogo: w2.slice() }; };
  }
  function salience(c, question) { var prox = 1 / (1 + Math.abs(Y.invariant(String(question)).invariant - Y.invariant(c.statement).invariant)); return prox + ({ sum_identity: 0.6, divisibility: 0.6, open: 0.1 }[c.kind] || 0.3); }
  /* 命題を想像し、回路が選んだ順に証明し、結果を報酬にして学習する → { order: [{ conjecture, proof, reward, index, temperature }], circuit, saliences } */
  function deliberate(question, opts) {
    opts = opts || {}; var cs = imagine(question, opts.count), n = cs.length, bg = new Circuit(n, { gate: "boltzmann", seed: opts.seed == null ? 42 : opts.seed }), base = cs.map(function (c) { return salience(c, question); }), log = [], chosen = [];
    for (var round = 0; round < n && chosen.length < n; round++) {
      var idx = bg.select(base.map(function (b, i) { return chosen.indexOf(i) >= 0 ? 0 : b; }));
      if (chosen.indexOf(idx) >= 0) { idx = -1; for (var i = 0; i < n; i++) if (chosen.indexOf(i) < 0 && (idx < 0 || base[i] > base[idx])) idx = i; }
      var p = cs[idx].prove(), reward = p.status === "proved" ? 1.0 : p.status === "disproved" ? 0.5 : -0.2; bg.reward(reward);
      log.push({ conjecture: cs[idx], proof: p, reward: reward, index: idx, temperature: bg.last.temperature }); chosen.push(idx);
    }
    return { question: question, order: log, circuit: bg, saliences: base };
  }
  function f1(x) { return x === Math.round(x) ? x.toFixed(1) : String(x); }
  function deliberateRender(question, opts) {
    var r = deliberate(question, opts), out = ["── 未知事前エンジン (体内神経システム / 大脳基底核ゲーティング) ──", "質問から命題を想像し、大脳基底核の熱ネットワークが取り組む順序を選択する。", ""];
    r.order.forEach(function (e, k) { out.push("選択" + (k + 1) + ": 【" + e.conjecture.title + "】  → " + e.proof.symbol + "  (報酬 " + f1(e.reward) + ")", "  主張: " + e.conjecture.statement, "  手法: " + e.proof.method); });
    out.push("", "ドーパミン水準（学習後）: " + r.circuit.level.toFixed(3), "※ 証明は健全な手法のみ。未解決は経験的証拠であり証明ではない。"); return out.join("\n");
  }
  // 数の並びから、いちばん強いものを 1 つ選ぶ (原本の Basal.select: 温度なし)
  function select(sal) { return new Circuit(sal.length, { gate: "argmax" }).select(sal.map(Number)); }
  /* BasalGangliaSampler — 語 (トークン) を選ぶ方法として、大脳基底核の回路を使う (原本 basal/sampler.rb)
   * ロジット (語ごとの点数) の上位 k 個を、皮質のチャンネルにして、回路が 1 つを選ぶ。回路は 1 度だけ作り、選ぶたびに温度が下がる。
   * opts: { k (既定 8), t0 (既定 0.8), seed (既定 1。原本は、種が無ければ毎回違う乱数) } */
  function Sampler(opts) {
    opts = opts || {}; var k0 = opts.k == null ? 8 : opts.k, t0 = opts.t0 == null ? 0.8 : opts.t0, seed = opts.seed == null ? 1 : opts.seed, circuit = null, self = this;
    this.pick = function (logits) {
      var k = Math.min(k0, logits.length); if (!circuit) circuit = new Circuit(k, { t0: t0, gate: "boltzmann", seed: seed });
      if (k !== circuit.n) throw new Error("この回路は " + circuit.n + " チャンネルで作ってあります。ロジットの数を途中で減らせません");
      // 強い順に k 個 (同じ点数のものは、もとの順。原本の並べ替えは、同じ点数の順が決まっていない)
      var top = logits.map(function (_, i) { return i; }).sort(function (a, b) { return logits[b] - logits[a] || a - b; }).slice(0, k), sal = top.map(function (i) { return logits[i]; }), m = Math.min.apply(null, sal);
      var c = circuit.select(sal.map(function (v) { return v - m; })); self.last = { top: top, channel: c, p: circuit.last.p, temperature: circuit.last.temperature }; return top[c];
    };
  }
  /* 文章の「2 つ続きの単位」を数えて、ロジットを作り、回路で語を選んで、文を作る。
   * これは、原本のニューラルネットワーク (Bada::NN。学習が要る) の代わりに、数えるだけの模型をロジットの元にしたもの。
   * → { tokens, text, entropy, vocab, steps: [{ token, rank, temperature }] } */
  function samplerText(corpus, opts) {
    opts = opts || {}; var toks = Y.tokenize(String(corpus)), vocab = [], id = {}, next = {}, freq = [];
    toks.forEach(function (t, i) { if (id[t] == null) { id[t] = vocab.length; vocab.push(t); freq.push(0); } freq[id[t]]++; if (i) { var a = id[toks[i - 1]]; (next[a] = next[a] || {})[id[t]] = ((next[a] || {})[id[t]] || 0) + 1; } });
    if (vocab.length < 2) return { tokens: [], text: "", entropy: 0, vocab: vocab.length, steps: [], error: "語が 2 種類以上要ります" };
    var s = new Sampler({ k: opts.k, t0: opts.t0, seed: opts.seed }), cur = id[toks[0]], out = [], steps = [], n = opts.length == null ? 16 : opts.length;
    for (var i = 0; i < n; i++) {
      var row = next[cur] || {}, logits = vocab.map(function (_, j) { return Math.log((row[j] || 0) + 0.01 * freq[j] / toks.length); }), pick = s.pick(logits);
      out.push(vocab[pick]); steps.push({ token: vocab[pick], rank: s.last.channel + 1, temperature: s.last.temperature, seen: !!row[pick] }); cur = pick;
    }
    return { tokens: out, text: out.join(" "), entropy: Y.shannon(out), vocab: vocab.length, steps: steps };
  }
  var api = { Sampler: Sampler, samplerText: samplerText, Q: Q, poly: { make: P, add: padd, sub: psub, mul: pmul, value: pval, shift: pshift, interpolate: interpolate, text: pstr, latex: platex, equal: peq }, closedForm: closedForm, proveIdentity: proveIdentity, proveDivisibility: proveDivisibility, empirical: empirical, inspect: inspect, seedOf: seedOf, imagine: imagine, discover: discover, render: render, paper: paper,
    Circuit: Circuit, conductance: conductance, boltzmann: boltzmann, salience: salience, deliberate: deliberate, deliberateRender: deliberateRender, select: select };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikProver = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
