/* ====================================================================
 * Bada GUI GPT "Bifröst" — xpgpt.js
 * --------------------------------------------------------------------
 *   7c. Bada XP GPT   BadaMostik の 22 番目のシステム。
 *
 *     A. 量子 Bada      量子プログラミング言語 Bada の処理系
 *                       字句解析 → 再帰下降パーサ (リバイザが文法を拡張) →
 *                       インタプリタ (木を歩く) / コンパイラ (バイトコード + VM、OpenQASM 3 出力)
 *     B. リバイザ       @reviser : grammar { rule 名 head [ 型 ] => 表示 }
 *                       生成規則を追記専用の台帳の「事実」として積む。消せない・後勝ち・
 *                       その @reviser より後ろの入力にだけ効く
 *     C. GPT            1 層の decoder-only Transformer (自己注意 + MLP) を逆伝播で学習。
 *                       復号はパーサによる文法マスク → 確信ゼロ → エントロピー位相コア
 *     D. シンギュラリティ GPT が Bada を書く → 処理系が検査 → リバイザが新しい語を文法に
 *                       刻む → その語で GPT を再学習、という自己改訂の輪
 *
 * 【正直な範囲】
 *  ・量子計算は状態ベクトルのシミュレーション (10 量子ビットまで) で、実機では動かしていません。
 *    実機へ渡せるのは emit が出す OpenQASM 3 のテキストです。
 *  ・GPT は語彙が数十、パラメータ数千の小さなモデルで、この言語のプログラムしか書けません。
 *  ・「シンギュラリティ」は、1 語が展開するゲート数 (増幅率) が世代ごとに増え、検証器の
 *    燃料 (地平線) を超えた後は自分の出力を検証しきれなくなる、という輪をサンドボックス内で
 *    起こすものです。入出力もネットワークも eval もありません。止めるまで続けられますが、
 *    1 世代の計算量は有界で、知能が生まれるわけではありません。
 * ==================================================================== */
(function (root) {
"use strict";
var B = root.Bifrost;

/* ====================================================================
 * A-1. 字句解析
 * ==================================================================== */
var KEYWORDS = {};
"Omega DATABASE tuplespace TupleSpace asperal struct def typedef return if else while for in static dynamic refine star true false nil let print each".split(" ")
  .forEach(function (w) { KEYWORDS[w] = 1; });
var OPS = [":=>", ":=", "::", ">>", "<-", "=>", "->", "==", "!=", "<=", ">=", "&&", "||",
           "+", "-", "*", "/", "%", "<", ">", "=", "!", "~", "(", ")", "{", "}", "[", "]", ",", ".", ":", ";", "|"];
function BadaError(msg, kind) { this.message = msg; this.kind = kind || "error"; }
BadaError.prototype = Object.create(Error.prototype);
BadaError.prototype.name = "BadaError";

function lex(src) {
  var s = String(src), i = 0, out = [], line = 1;
  while (i < s.length) {
    var c = s[i];
    if (c === "\n") { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === "#" || (c === "/" && s[i + 1] === "/")) { while (i < s.length && s[i] !== "\n") i++; continue; }
    if (c === '"' || c === "'") {
      var j = i + 1, str = "";
      while (j < s.length && s[j] !== c) { if (s[j] === "\\" && j + 1 < s.length) { j++; str += s[j] === "n" ? "\n" : s[j]; } else str += s[j]; j++; }
      if (j >= s.length) throw new BadaError(line + " 行目: 文字列が閉じていません", "lex");
      out.push({ t: "str", v: str, lx: str, line: line }); i = j + 1; continue;
    }
    var m = /^\d+(\.\d+)?([eE][+\-]?\d+)?/.exec(s.slice(i));
    if (m) { out.push({ t: "num", v: parseFloat(m[0]), lx: m[0], line: line }); i += m[0].length; continue; }
    m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
    if (m) { out.push({ t: Object.prototype.hasOwnProperty.call(KEYWORDS, m[0]) ? "kw" : "id", lx: m[0], line: line }); i += m[0].length; continue; }
    if (c === "@") {
      m = /^@[A-Za-z_]+/.exec(s.slice(i));
      if (m && m[0] === "@reviser") { out.push({ t: "reviser", lx: "@reviser", line: line }); i += 8; continue; }
      throw new BadaError(line + " 行目: @reviser 以外の @ は使えません", "lex");
    }
    var op = null;
    for (var k = 0; k < OPS.length; k++) if (s.substr(i, OPS[k].length) === OPS[k]) { op = OPS[k]; break; }
    if (!op) throw new BadaError(line + " 行目: 読めない文字 '" + c + "'", "lex");
    out.push({ t: "op", lx: op, line: line }); i += op.length;
  }
  return out;
}

/* ====================================================================
 * A-2. 文法台帳とパーサ
 *   規則は追記のみ。parse(…, { commit: true }) のときだけ台帳に刻まれる。
 *   拡張点は 3 つ: 文の先頭 (stmt) / 一次式 (expr) / 後置 (postfix)。
 * ==================================================================== */
function Grammar() { this.rules = []; }
Grammar.prototype.facts = function () { return this.rules.map(function (r) { return ["rule", r.name, r.head, r.pattern.slice(), r.src]; }); };

function parse(input, grammar, opts) {
  opts = opts || {};
  var toks = typeof input === "string" ? lex(input) : input, p = 0;
  var base = grammar ? grammar.rules : [], local = [], prefix = !!opts.prefix;
  function allRules() { return local.length ? base.concat(local) : base; }
  function cur() { return toks[p]; }
  function fail(msg) {
    if (p >= toks.length) throw new BadaError("入力が途中で終わっています (" + msg + ")", prefix ? "incomplete" : "syntax");
    throw new BadaError(toks[p].line + " 行目 '" + toks[p].lx + "': " + msg, "syntax");
  }
  function isOp(lx) { var t = toks[p]; return !!t && t.t === "op" && t.lx === lx; }
  function isKw(lx) { var t = toks[p]; return !!t && t.t === "kw" && t.lx === lx; }
  function eat(lx) { if (isOp(lx)) { p++; return true; } return false; }
  function expect(lx) { if (!eat(lx)) fail("'" + lx + "' が必要です"); }
  function ident() { var t = toks[p]; if (!t || t.t !== "id") fail("名前が必要です"); p++; return t.lx; }

  /* ---- リバイザ ---- */
  function parseReviser() {
    p++;                                                     /* @reviser */
    while (p < toks.length && !isOp("{")) p++;                /* 見出しは注釈として読み飛ばす (本家と同じ) */
    expect("{");
    var node = { k: "reviser", rules: [], body: [] };
    while (!isOp("}")) {
      if (p >= toks.length) fail("'}' が必要です");
      if (cur().t === "id" && cur().lx === "rule") node.rules.push(parseRule());
      else node.body.push(parseDecl());
    }
    p++;
    return node;
  }
  function parseRule() {
    p++;                                                     /* rule */
    var t = cur();
    if (!t || (t.t !== "str" && t.t !== "id")) fail("規則の名前が必要です");
    var name = t.lx; p++;
    t = cur();
    if (!t || ["stmt", "expr", "postfix"].indexOf(t.lx) < 0) fail("head は stmt / expr / postfix のどれかです");
    var head = t.lx; p++;
    expect("[");
    var pattern = [];
    while (!isOp("]")) {
      if (p >= toks.length) fail("']' が必要です");
      t = cur();
      pattern.push(t.t === "id" && t.lx === "expr" ? { hole: true } : { lit: t.lx });
      p++;
    }
    p++;
    if (!pattern.length || pattern[0].hole) fail("型の先頭は引き金になる語でなければなりません");
    if (!(eat("=>") || eat("->") || eat(":=>"))) fail("'=>' が必要です");
    var rule = { name: name, head: head, pattern: pattern.map(function (x) { return x.hole ? "expr" : x.lit; }), pat: pattern, deno: null, src: "", uses1: false };
    var d0 = p;
    /* 表示 (denotation) の中では、この規則自身はまだ使えない (台帳に刻むのは解析の後) */
    rule.deno = isOp("{") ? parseBlockExpr() : parseExpr();
    rule.src = toks.slice(d0, p).map(function (x) { return x.t === "str" ? JSON.stringify(x.v) : x.lx; }).join(" ");
    rule.uses1 = toks.slice(d0, p).some(function (x) { return x.t === "id" && x.lx === "_1"; });
    rule.holes = pattern.filter(function (x) { return x.hole; }).length;
    eat(";");
    local.push(rule);
    if (opts.commit && grammar) { grammar.rules.push(rule); local.pop(); base = grammar.rules; }
    return rule;
  }
  function parseBlockExpr() {
    expect("{");
    var body = [];
    while (!isOp("}")) { if (p >= toks.length) fail("'}' が必要です"); body.push(parseDecl()); }
    p++;
    return { k: "block", body: body };
  }
  /* 規則の照合: 後勝ち (最新が最優先)、次に台帳順。失敗したら巻き戻して次の規則へ */
  function tryRules(head, left) {
    var t = cur();
    if (!t || (t.t !== "id" && t.t !== "str")) return null;
    var rules = allRules();
    for (var r = rules.length - 1; r >= 0; r--) {
      var rule = rules[r];
      if (rule.head !== head || rule.pat[0].lit !== t.lx) continue;
      var save = p, holes = left ? [left] : [], okm = true, hit = null;
      try {
        for (var k = 0; k < rule.pat.length && okm; k++) {
          if (rule.pat[k].hole) holes.push(parseExpr());
          else if (p < toks.length && toks[p].lx === rule.pat[k].lit && toks[p].t !== "num") p++;
          else if (p >= toks.length && prefix) throw new BadaError("途中", "incomplete");
          else okm = false;
        }
        /* 本家の略記: 穴の無い stmt / expr 規則が _1 を使うなら、後ろの式 1 つを _1 に取る */
        if (okm && head !== "postfix" && !rule.holes && rule.uses1) holes.push(parseExpr());
        if (okm) hit = { k: "ext", rule: rule, holes: holes };
      } catch (e) {
        if (!(e instanceof BadaError) || e.kind === "incomplete") throw e;
      }
      if (hit) return hit;
      p = save;
    }
    return null;
  }

  /* ---- 宣言と文 ---- */
  function parseDecl() {
    var t = cur();
    if (!t) fail("文が必要です");
    if (t.t === "reviser") return parseReviser();
    if (t.t === "kw" && t.lx === "def") return parseFunc();
    if (t.t === "kw" && t.lx === "Omega" && toks[p + 1] && toks[p + 1].lx === "::") {   /* Omega::DATABASE[tuplespace] { … } は台帳の見える区画 */
      while (p < toks.length && !isOp("{")) p++;
      return { k: "omega", body: parseBlock() };
    }
    return parseStmt();
  }
  function parseBlock() {
    expect("{");
    var body = [];
    while (!isOp("}")) { if (p >= toks.length) fail("'}' が必要です"); body.push(parseDecl()); }
    p++;
    return body;
  }
  function parseFunc() {
    p++;
    var name = ident(), params = [];
    if (!eat("||")) {                                         /* def f || { … } は引数なし */
      var close = eat("|") ? "|" : (expect("("), ")");
      while (!isOp(close)) { params.push(ident()); if (!eat(",")) break; }
      expect(close);
    }
    if (isOp("{")) return { k: "def", name: name, params: params, body: parseBlock() };
    if (!(eat(">>") || eat("=>") || eat(":=>") || eat("="))) fail("関数の本体が必要です");
    return { k: "def", name: name, params: params, body: [{ k: "return", e: parseExpr() }] };
  }
  function parseStmt() {
    var t = cur(), node;
    if (!t) fail("文が必要です");
    if (t.t === "op" && t.lx === ";") { p++; return { k: "nop" }; }
    if (t.t === "kw") {
      if (t.lx === "if") {
        p++; var c = parseExpr(), th = parseBlock(), el = null;
        if (isKw("else")) { p++; el = isKw("if") ? [parseStmt()] : parseBlock(); }
        return { k: "if", c: c, th: th, el: el };
      }
      if (t.lx === "while") { p++; var wc = parseExpr(); return { k: "while", c: wc, body: parseBlock() }; }
      if (t.lx === "for") {
        p++; var v = ident();
        if (!isKw("in")) fail("'in' が必要です");
        p++; var it = parseExpr();
        return { k: "for", v: v, it: it, body: parseBlock() };
      }
      if (t.lx === "return") {
        p++;
        var nx = cur(), has = nx && !(nx.t === "op" && (nx.lx === "}" || nx.lx === ";"));
        node = { k: "return", e: has ? parseExpr() : null }; eat(";"); return node;
      }
      if (t.lx === "print") {
        p++; var args = [], paren = eat("(");
        if (!(paren && isOp(")"))) { args.push(parseExpr()); while (eat(",")) args.push(parseExpr()); }
        if (paren) expect(")");
        eat(";");
        return { k: "print", args: args };
      }
    }
    var ext = tryRules("stmt", null);
    if (ext) { eat(";"); return { k: "expr", e: ext }; }
    if (t.t === "id" && toks[p + 1] && toks[p + 1].t === "op" && toks[p + 1].lx === ":=") {
      p += 2; node = { k: "bind", name: t.lx, e: parseExpr() }; eat(";"); return node;
    }
    var e = parseExpr();
    if (isOp("=")) {
      if (e.k !== "var" && e.k !== "index") fail("代入の左辺は変数か添字です");
      p++; node = { k: "assign", target: e, e: parseExpr() }; eat(";"); return node;
    }
    eat(";");
    return { k: "expr", e: e };
  }

  /* ---- 式 (優先順位は緩い方から: >> <- / || / && / == != ~ / 比較 / 加減 / 乗除 / 単項 / 後置) ---- */
  function parseExpr() {
    var l = parseOr();
    for (;;) {
      if (eat(">>")) l = { k: "commit", l: l, r: parseOr() };
      else if (eat("<-")) l = { k: "append", l: l, r: parseOr() };
      else return l;
    }
  }
  function binary(next, ops) {
    return function () {
      var l = next();
      for (;;) {
        var t = cur(), hit = false;
        if (t && t.t === "op") for (var k = 0; k < ops.length; k++) if (t.lx === ops[k]) hit = true;
        if (!hit) return l;
        p++;
        l = t.lx === "&&" || t.lx === "||" ? { k: "logic", op: t.lx, l: l, r: next() } : { k: "bin", op: t.lx, l: l, r: next() };
      }
    };
  }
  var parseMul = binary(parseUnary, ["*", "/", "%"]), parseAdd = binary(parseMul, ["+", "-"]),
      parseCmp = binary(parseAdd, ["<", "<=", ">", ">="]), parseEq = binary(parseCmp, ["==", "!=", "~"]),
      parseAnd = binary(parseEq, ["&&"]), parseOr = binary(parseAnd, ["||"]);
  function parseUnary() {
    if (eat("-")) return { k: "un", op: "-", e: parseUnary() };
    if (eat("!")) return { k: "un", op: "!", e: parseUnary() };
    return parsePostfix();
  }
  function parsePostfix() {
    var e = parsePrimary();
    for (;;) {
      if (isOp("(")) {
        if (e.k !== "var") fail("呼び出せるのは名前の付いた関数だけです");
        p++;
        var args = [];
        if (!isOp(")")) { args.push(parseExpr()); while (eat(",")) args.push(parseExpr()); }
        expect(")");
        e = { k: "call", name: e.name, args: args };
      } else if (isOp("[")) { p++; var ix = parseExpr(); expect("]"); e = { k: "index", e: e, i: ix }; }
      else {
        var ext = tryRules("postfix", e);
        if (!ext) return e;
        e = ext;
      }
    }
  }
  function parsePrimary() {
    var t = cur();
    if (!t) fail("式が必要です");
    var ext = tryRules("expr", null);
    if (ext) return ext;
    if (t.t === "num") { p++; return { k: "lit", v: t.v }; }
    if (t.t === "str") { p++; return { k: "lit", v: t.v }; }
    if (t.t === "kw") {
      if (t.lx === "true") { p++; return { k: "lit", v: true }; }
      if (t.lx === "false") { p++; return { k: "lit", v: false }; }
      if (t.lx === "nil") { p++; return { k: "lit", v: null }; }
      if (t.lx === "star") { p++; return { k: "lit", v: "*" }; }
    }
    if (t.t === "id") { p++; return { k: "var", name: t.lx }; }
    if (eat("(")) { var e = parseExpr(); expect(")"); return e; }
    if (eat("[")) {
      var items = [];
      if (!isOp("]")) { items.push(parseExpr()); while (eat(",")) items.push(parseExpr()); }
      expect("]");
      return { k: "array", items: items };
    }
    fail("式が必要です");
  }

  var body = [];
  while (p < toks.length) { var s0 = p, d = parseDecl(); d.span = [s0, p]; body.push(d); }
  return { k: "program", body: body, rules: local };
}
/* 接頭辞として文法的にあり得るか (GPT の文法マスク用) → "complete" / "incomplete" / "invalid" */
function prefixStatus(toks, grammar) {
  try { parse(toks, grammar, { prefix: true }); return "complete"; }
  catch (e) { if (e instanceof BadaError && e.kind === "incomplete") return "incomplete"; if (e instanceof BadaError) return "invalid"; throw e; }
}

/* ====================================================================
 * A-3. 実行時系 (インタプリタと VM が共有する: 台帳・位相コア・量子ビット)
 *   数値の中核をここ 1 か所に置くので、どちらの経路でも |ψ|² = a は同じ計算になる。
 * ==================================================================== */
var S2 = Math.SQRT1_2;
var GATES1 = {                                               /* [a, b, c, d] 各要素は [re, im] */
  H: [[S2, 0], [S2, 0], [S2, 0], [-S2, 0]], X: [[0, 0], [1, 0], [1, 0], [0, 0]], Y: [[0, 0], [0, -1], [0, 1], [0, 0]],
  Z: [[1, 0], [0, 0], [0, 0], [-1, 0]], S: [[1, 0], [0, 0], [0, 0], [0, 1]], T: [[1, 0], [0, 0], [0, 0], [S2, S2]]
};
var QASM = { H: "h", X: "x", Y: "y", Z: "z", S: "s", T: "t", CNOT: "cx", CZ: "cz", SWAP: "swap", Rx: "rx", Ry: "ry", Rz: "rz" };
function fmt(v) {
  if (v === null || v === undefined) return "nil";
  if (v === true || v === false) return String(v);
  if (typeof v === "number") { if (Number.isInteger(v)) return String(v); var r = Math.round(v * 1e5) / 1e5; return Object.is(r, -0) ? "0" : String(r); }
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return "[" + v.map(fmt).join(", ") + "]";
  if (v && v.q) return "<qubit " + v.n + ">";
  return String(v);
}
function Runtime(opts) {
  opts = opts || {};
  this.ledger = [];                 /* 追記専用: 事実は足すだけ */
  this.out = [];
  this.gates = [];                  /* 実行した量子命令の列 (OpenQASM の元) */
  this.regs = 0;
  this.rng = opts.rng || B.makeRng(1);
  this.fuel = opts.fuel || 400000;        /* 文・命令の上限 */
  this.gateFuel = opts.gateFuel || 65536; /* 量子命令 (ゲート・測定) の上限 = 検証の地平線 */
  this.usedGates = 0;
  this.lastA = null; this.lastDiff = 0;
}
Runtime.prototype.tick = function () { if (--this.fuel < 0) throw new BadaError("燃料切れ: 手数の上限を超えました", "fuel"); };
Runtime.prototype.spend = function () {                      /* 量子命令 (ゲート・測定) 1 つ分の燃料 */
  if (++this.usedGates > this.gateFuel) throw new BadaError("燃料切れ: 量子命令の数が検証の地平線 (" + this.gateFuel + ") を超えました", "fuel");
};
Runtime.prototype.commit = function (fact) { this.ledger.push(fact && fact.q ? ["register", fact.id] : snapshot(fact)); };
function snapshot(v) { return Array.isArray(v) ? v.map(snapshot) : (v && v.q ? "<qubit " + v.n + ">" : v); }
function need(c, msg) { if (!c) throw new BadaError(msg, "runtime"); }
function isNumArr(a) { return Array.isArray(a) && a.every(function (x) { return typeof x === "number"; }); }
function entropyOf(p) { var h = 0; for (var i = 0; i < p.length; i++) if (p[i] > 0) h -= p[i] * Math.log(p[i]); return h; }
function softmaxOf(z) {
  var mx = -Infinity, i; for (i = 0; i < z.length; i++) if (z[i] > mx) mx = z[i];
  if (mx === -Infinity) return z.map(function () { return 0; });
  var ex = z.map(function (x) { return x === -Infinity ? 0 : Math.exp(x - mx); }), s = 0;
  for (i = 0; i < ex.length; i++) s += ex[i];
  return ex.map(function (x) { return x / s; });
}
/* エントロピー位相コア: ψ_i = √a_i · exp(i Σ_m β_m H_m φ_m(i)),  q_i = |ψ_i|² / Σ|ψ|² (= a_i) */
function cognitive(a, modules, betas) {
  var V = a.length, theta = new Array(V).fill(0), m, i;
  for (m = 0; m < modules.length; m++) {
    var Hm = entropyOf(modules[m][0]), phi = modules[m][1], bm = betas && betas[m] !== undefined ? betas[m] : 1;
    for (i = 0; i < V; i++) theta[i] += bm * Hm * (phi[i] || 0);
  }
  var q = new Array(V), z = 0, re = new Array(V), im = new Array(V);
  for (i = 0; i < V; i++) { var r = Math.sqrt(a[i]); re[i] = r * Math.cos(theta[i]); im[i] = r * Math.sin(theta[i]); q[i] = re[i] * re[i] + im[i] * im[i]; z += q[i]; }
  var diff = 0;
  for (i = 0; i < V; i++) { q[i] = z > 0 ? q[i] / z : 0; diff = Math.max(diff, Math.abs(q[i] - a[i])); }
  return { q: q, theta: theta, maxdiff: diff, re: re, im: im };
}
Runtime.prototype.gate = function (name, r, qs, angle) {
  need(r && r.q, name + ": 第 1 引数は qubit(n) で作ったレジスタです");
  var self = this;
  qs.forEach(function (q) { need(Number.isInteger(q) && q >= 0 && q < r.n, name + ": 量子ビット " + fmt(q) + " は範囲外です"); });
  this.spend();
  var re = r.re, im = r.im, N = re.length, i, j, x, y;
  if (GATES1[name] || name === "Rx" || name === "Ry" || name === "Rz") {
    var m = GATES1[name];
    if (!m) {
      need(typeof angle === "number", name + ": 角度が必要です");
      var c = Math.cos(angle / 2), s = Math.sin(angle / 2);
      m = name === "Rz" ? [[c, -s], [0, 0], [0, 0], [c, s]] : name === "Rx" ? [[c, 0], [0, -s], [0, -s], [c, 0]] : [[c, 0], [-s, 0], [s, 0], [c, 0]];
    }
    var bit = 1 << (r.n - 1 - qs[0]);
    for (i = 0; i < N; i++) if (!(i & bit)) {
      j = i | bit; var ar = re[i], ai = im[i], br = re[j], bi = im[j];
      re[i] = m[0][0] * ar - m[0][1] * ai + m[1][0] * br - m[1][1] * bi; im[i] = m[0][0] * ai + m[0][1] * ar + m[1][0] * bi + m[1][1] * br;
      re[j] = m[2][0] * ar - m[2][1] * ai + m[3][0] * br - m[3][1] * bi; im[j] = m[2][0] * ai + m[2][1] * ar + m[3][0] * bi + m[3][1] * br;
    }
  } else {
    need(qs[0] !== qs[1], name + ": 2 つの量子ビットは別々でなければなりません");
    var cb = 1 << (r.n - 1 - qs[0]), tb = 1 << (r.n - 1 - qs[1]);
    for (i = 0; i < N; i++) {
      if (name === "CNOT" && (i & cb) && !(i & tb)) { j = i | tb; x = re[i]; y = im[i]; re[i] = re[j]; im[i] = im[j]; re[j] = x; im[j] = y; }
      else if (name === "CZ" && (i & cb) && (i & tb)) { re[i] = -re[i]; im[i] = -im[i]; }
      else if (name === "SWAP" && (i & cb) && !(i & tb)) { j = (i & ~cb) | tb; x = re[i]; y = im[i]; re[i] = re[j]; im[i] = im[j]; re[j] = x; im[j] = y; }
    }
  }
  self.gates.push([name, r.id].concat(qs, angle === undefined ? [] : [angle]));
  return r;
};
function probsOf(r) { var p = new Array(r.re.length); for (var i = 0; i < p.length; i++) p[i] = r.re[i] * r.re[i] + r.im[i] * r.im[i]; return p; }
function ket(i, n) { return ("0000000000" + i.toString(2)).slice(-n); }
Runtime.prototype.builtin = function (name, a) {
  var rt = this, r, i;
  if (GATES1[name]) {                                        /* H(r) は全ビット、H(r, q) は 1 ビット */
    r = a[0]; need(r && r.q, name + ": 第 1 引数は qubit(n) で作ったレジスタです");
    need(a.length <= 2, name + ": 引数は (レジスタ) か (レジスタ, 量子ビット) です");
    if (a.length < 2) { for (i = 0; i < r.n; i++) rt.gate(name, r, [i]); return r; }
    return rt.gate(name, r, [a[1]]);
  }
  var ar = ARITY[name];
  if (ar !== undefined) need(a.length === ar, name + ": 引数は " + ar + " 個です");
  switch (name) {
    case "qubit":
      need(Number.isInteger(a[0]) && a[0] >= 1 && a[0] <= 10, "qubit: 量子ビット数は 1〜10 です");
      r = { q: true, n: a[0], id: rt.regs++, re: new Float64Array(1 << a[0]), im: new Float64Array(1 << a[0]) };
      r.re[0] = 1; rt.gates.push(["qubit", r.id, r.n]); return r;
    case "Rx": case "Ry": case "Rz": return rt.gate(name, a[0], [a[1]], a[2]);
    case "CNOT": case "CZ": case "SWAP": return rt.gate(name, a[0], [a[1], a[2]]);
    case "probs": need(a[0] && a[0].q, "probs: レジスタが必要です"); return probsOf(a[0]);
    case "phases": need(a[0] && a[0].q, "phases: レジスタが必要です");
      return Array.prototype.map.call(a[0].re, function (x, k) { var pr = x * x + a[0].im[k] * a[0].im[k]; return pr < 1e-24 ? 0 : Math.atan2(a[0].im[k], x); });
    case "Measure": {                                         /* 測定 = |ψ|² を台帳に刻む (状態は潰さない) */
      need(a[0] && a[0].q, "Measure: レジスタが必要です");
      rt.spend();
      var pr = probsOf(a[0]); rt.ledger.push(["measure", a[0].id, pr.slice()]); rt.gates.push(["measure", a[0].id]); return pr;
    }
    case "Sample": {                                          /* 1 回の観測: 乱数で 1 つに潰す */
      need(a[0] && a[0].q, "Sample: レジスタが必要です");
      rt.spend();
      r = a[0]; var p = probsOf(r), u = rt.rng(), acc = 0, pick = p.length - 1;
      for (i = 0; i < p.length; i++) { acc += p[i]; if (u < acc) { pick = i; break; } }
      for (i = 0; i < p.length; i++) { r.re[i] = i === pick ? 1 : 0; r.im[i] = 0; }
      rt.ledger.push(["sample", r.id, ket(pick, r.n)]); rt.gates.push(["measure", r.id]); return ket(pick, r.n);
    }
    case "norm": need(a[0] && a[0].q, "norm: レジスタが必要です"); return probsOf(a[0]).reduce(function (s, x) { return s + x; }, 0);
    case "softmax": need(isNumArr(a[0]), "softmax: 数の配列が必要です"); return softmaxOf(a[0]);
    case "entropy": need(isNumArr(a[0]), "entropy: 数の配列が必要です"); return entropyOf(a[0]);
    case "unknown_prior": need(Number.isInteger(a[0]) && a[0] >= 1 && a[0] <= 4096, "unknown_prior: 1〜4096 の整数が必要です"); return new Array(a[0]).fill(1 / a[0]);
    case "update": {                                          /* 事後 ∝ 事前·V + 証拠。ただし事前のゼロは 0 のまま (ゼロ保存) */
      need(isNumArr(a[0]) && isNumArr(a[1]) && a[0].length === a[1].length, "update: 同じ長さの配列が 2 つ必要です");
      var V = a[0].length, post = a[0].map(function (x, k) { return x > 0 ? x * V + Math.max(0, a[1][k]) : 0; }), z = post.reduce(function (s, x) { return s + x; }, 0);
      return post.map(function (x) { return z > 0 ? x / z : 0; });
    }
    case "cognitive_system": {
      need(isNumArr(a[0]) && Array.isArray(a[1]), "cognitive_system(a, [[q_m, φ_m], …], [β_m, …])");
      a[1].forEach(function (m) { need(Array.isArray(m) && isNumArr(m[0]) && isNumArr(m[1]), "cognitive_system: 各モジュールは [分布, 位相] です"); });
      var cg = cognitive(a[0], a[1], a[2]); rt.lastA = a[0].slice(); rt.lastDiff = cg.maxdiff; return cg.q;
    }
    case "maxdiff": return rt.lastDiff;
    case "last_a": return rt.lastA ? rt.lastA.slice() : null;
    case "zeros_of": need(isNumArr(a[0]), "zeros_of: 数の配列が必要です"); return a[0].map(function (x, k) { return x === 0 ? k : -1; }).filter(function (k) { return k >= 0; });
    case "ledger": return rt.ledger.map(snapshot);
    case "len": need(Array.isArray(a[0]) || typeof a[0] === "string", "len: 配列か文字列が必要です"); return a[0].length;
    case "char_at": need(typeof a[0] === "string" && Number.isInteger(a[1]), "char_at(文字列, 位置)"); return a[1] >= 0 && a[1] < a[0].length ? a[0][a[1]] : null;
    case "sqrt": return Math.sqrt(a[0]);
    case "log": return Math.log(a[0]);
    case "exp": return Math.exp(a[0]);
    case "abs": return Math.abs(a[0]);
    case "sin": return Math.sin(a[0]);
    case "cos": return Math.cos(a[0]);
    case "floor": return Math.floor(a[0]);
    case "pi": return Math.PI;
    case "str": return fmt(a[0]);
  }
  throw new BadaError("未定義の関数: " + name, "runtime");
};
var BUILTINS = ["qubit", "H", "X", "Y", "Z", "S", "T", "Rx", "Ry", "Rz", "CNOT", "CZ", "SWAP", "Measure", "Sample", "probs", "phases", "norm",
  "softmax", "entropy", "unknown_prior", "update", "cognitive_system", "maxdiff", "last_a", "zeros_of", "ledger", "len", "char_at",
  "sqrt", "log", "exp", "abs", "sin", "cos", "floor", "pi", "str"];
var ARITY = { qubit: 1, Rx: 3, Ry: 3, Rz: 3, CNOT: 3, CZ: 3, SWAP: 3, Measure: 1, Sample: 1, probs: 1, phases: 1, norm: 1, softmax: 1, entropy: 1,
  unknown_prior: 1, update: 2, maxdiff: 0, last_a: 0, zeros_of: 1, ledger: 0, len: 1, char_at: 2, sqrt: 1, log: 1, exp: 1, abs: 1, sin: 1, cos: 1, floor: 1, pi: 0, str: 1 };
function ruleFact(r) { return ["rule", r.name, r.head, r.pattern.slice(), r.src]; }
function truthy(v) { return v !== false && v !== null && v !== undefined; }
function binop(op, l, r) {
  switch (op) {
    case "+": if (typeof l === "string" || typeof r === "string") return fmt(l) + fmt(r); need(typeof l === "number" && typeof r === "number", "+ は数か文字列に使います"); return l + r;
    case "==": return l === r;
    case "!=": return l !== r;
    case "~": return l === "*" || r === "*" || typeof l === typeof r;      /* 漸進的型付けの整合: star はすべてと整合 */
  }
  need(typeof l === "number" && typeof r === "number", "'" + op + "' は数に使います");
  switch (op) {
    case "-": return l - r; case "*": return l * r; case "/": return l / r; case "%": return l % r;
    case "<": return l < r; case "<=": return l <= r; case ">": return l > r; case ">=": return l >= r;
  }
  throw new BadaError("未知の演算子 " + op, "runtime");
}
function Env(parent) { this.v = Object.create(null); this.parent = parent || null; }
Env.prototype.find = function (n) { for (var e = this; e; e = e.parent) if (n in e.v) return e; return null; };
Env.prototype.get = function (n) { var e = this.find(n); if (!e) throw new BadaError("未定義の名前: " + n, "runtime"); return e.v[n]; };
Env.prototype.set = function (n, v) { var e = this.find(n); if (!e) throw new BadaError("未定義の名前への代入: " + n + " (最初は := で束縛します)", "runtime"); e.v[n] = v; };
function indexGet(a, i) { need((Array.isArray(a) || typeof a === "string") && Number.isInteger(i), "添字は配列[整数] の形です"); need(i >= 0 && i < a.length, "添字 " + i + " は範囲外です"); return a[i]; }
function indexSet(a, i, v) { need(Array.isArray(a) && Number.isInteger(i) && i >= 0 && i < a.length, "添字への代入が範囲外です"); a[i] = v; }

var MAX_DEPTH = 600;                                        /* 関数と語の入れ子の上限 (両方の経路で同じ) */
/* ====================================================================
 * A-4. インタプリタ (木を歩く)
 * ==================================================================== */
function interpret(ast, rt) {
  var global = new Env(null), funcs = Object.create(null), RET = { v: null }, depth = 0;
  function call(name, args) {
    var f = funcs[name];
    if (!f) return rt.builtin(name, args);
    need(args.length === f.params.length, name + ": 引数は " + f.params.length + " 個です");
    var env = new Env(global);
    f.params.forEach(function (pn, i) { env.v[pn] = args[i]; });
    if (++depth > MAX_DEPTH) throw new BadaError("燃料切れ: 入れ子が深すぎます", "fuel");
    try { block(f.body, env); } catch (e) { if (e === RET) { depth--; return RET.v; } throw e; }
    depth--;
    return null;
  }
  function ev(n, env) {
    rt.tick();
    switch (n.k) {
      case "lit": return n.v;
      case "var": return env.get(n.name);
      case "array": return n.items.map(function (x) { return ev(x, env); });
      case "index": { var a = ev(n.e, env); return indexGet(a, ev(n.i, env)); }
      case "un": { var u = ev(n.e, env); if (n.op === "!") return !truthy(u); need(typeof u === "number", "単項 - は数に使います"); return -u; }
      case "bin": { var l = ev(n.l, env); return binop(n.op, l, ev(n.r, env)); }
      case "logic": { var x = ev(n.l, env); return n.op === "&&" ? (truthy(x) ? ev(n.r, env) : x) : (truthy(x) ? x : ev(n.r, env)); }
      case "commit": rt.commit(ev(n.l, env)); return ev(n.r, env);
      case "append": { var arr = ev(n.l, env); need(Array.isArray(arr), "<- の左辺は配列です"); arr.push(ev(n.r, env)); return arr; }
      case "call": return call(n.name, n.args.map(function (x) { return ev(x, env); }));
      case "ext": {                                           /* 穴を _1, _2, … に束ねた新しい区画で表示を評価する */
        var scope = new Env(env);
        n.holes.forEach(function (hx, i) { scope.v["_" + (i + 1)] = ev(hx, env); });
        if (++depth > MAX_DEPTH) throw new BadaError("燃料切れ: 入れ子が深すぎます", "fuel");
        var val = ev(n.rule.deno, scope);
        depth--;
        return val;
      }
      case "block": {
        var last = null;
        for (var i = 0; i < n.body.length; i++) { var s = n.body[i]; if (s.k === "expr") last = ev(s.e, env); else { stmt(s, env); last = null; } }
        return last;
      }
    }
    throw new BadaError("評価できない節: " + n.k, "runtime");
  }
  function block(body, env) { for (var i = 0; i < body.length; i++) stmt(body[i], env); }
  function stmt(n, env) {
    rt.tick();
    switch (n.k) {
      case "nop": return;
      case "expr": ev(n.e, env); return;
      case "bind": env.v[n.name] = ev(n.e, env); return;
      case "assign":
        if (n.target.k === "var") env.set(n.target.name, ev(n.e, env));
        else { var a = ev(n.target.e, env), i = ev(n.target.i, env); indexSet(a, i, ev(n.e, env)); }
        return;
      case "print": rt.out.push(n.args.map(function (x) { return fmt(ev(x, env)); }).join(" ")); return;
      case "if": if (truthy(ev(n.c, env))) block(n.th, env); else if (n.el) block(n.el, env); return;
      case "while": while (truthy(ev(n.c, env))) block(n.body, env); return;
      case "for": {
        var it = ev(n.it, env); need(Array.isArray(it), "for … in の右は配列です");
        for (var k = 0; k < it.length; k++) { env.v[n.v] = it[k]; block(n.body, env); }
        return;
      }
      case "return": RET.v = n.e ? ev(n.e, env) : null; throw RET;
      case "def": funcs[n.name] = n; return;
      case "omega": block(n.body, env); return;
      case "reviser": n.rules.forEach(function (r) { rt.ledger.push(ruleFact(r)); }); block(n.body, env); return;
    }
    throw new BadaError("実行できない文: " + n.k, "runtime");
  }
  try { block(ast.body, global); } catch (e) { if (e !== RET) throw e; }
  return rt;
}

/* ====================================================================
 * A-5. コンパイラ (AST → バイトコード) と VM
 *   命令: [op, 引数…]。関数ごとに 1 つの命令列。
 * ==================================================================== */
function compile(ast) {
  var chunks = { main: { params: [], code: [] } }, order = ["main"], rules = [], tmp = 0, ruleChunks = [];
  function ruleChunk(rule, nHoles) {                          /* 規則の表示は 1 回だけ翻訳し、使うたびに呼ぶ (展開して複写しない) */
    for (var i = 0; i < ruleChunks.length; i++) if (ruleChunks[i].rule === rule && ruleChunks[i].n === nHoles) return ruleChunks[i].name;
    var name = "@" + rule.name + "#" + ruleChunks.length, ch = { params: [], code: [], rule: true };
    for (var k = 1; k <= nHoles; k++) ch.params.push("_" + k);
    ruleChunks.push({ rule: rule, n: nHoles, name: name });
    chunks[name] = ch; order.push(name);
    gen(ch.code).expr(rule.deno);
    ch.code.push(["RET_EXT"]);
    return name;
  }
  function gen(code) {
    function emit() { code.push(Array.prototype.slice.call(arguments)); return code.length - 1; }
    function patch(at) { code[at][1] = code.length; }
    function expr(n) {
      switch (n.k) {
        case "lit": emit("CONST", n.v); return;
        case "var": emit("LOAD", n.name); return;
        case "array": n.items.forEach(expr); emit("ARR", n.items.length); return;
        case "index": expr(n.e); expr(n.i); emit("INDEX"); return;
        case "un": expr(n.e); emit("UN", n.op); return;
        case "bin": expr(n.l); expr(n.r); emit("BIN", n.op); return;
        case "logic": { expr(n.l); var j = emit(n.op === "&&" ? "JF_KEEP" : "JT_KEEP", 0); emit("POP"); expr(n.r); patch(j); return; }
        case "commit": expr(n.l); emit("COMMIT"); expr(n.r); return;
        case "append": expr(n.l); expr(n.r); emit("APPEND"); return;
        case "call": n.args.forEach(expr); emit("CALL", n.name, n.args.length); return;
        case "ext":
          n.holes.forEach(expr);                              /* 穴は外の区画で評価してから */
          emit("EXT", ruleChunk(n.rule, n.holes.length), n.holes.length);
          return;
        case "block":
          if (!n.body.length) { emit("CONST", null); return; }
          n.body.forEach(function (s, i) {
            if (i < n.body.length - 1) stmt(s);
            else if (s.k === "expr") expr(s.e);
            else { stmt(s); emit("CONST", null); }
          });
          return;
      }
      throw new BadaError("コンパイルできない節: " + n.k, "compile");
    }
    function stmt(n) {
      switch (n.k) {
        case "nop": return;
        case "expr": expr(n.e); emit("POP"); return;
        case "bind": expr(n.e); emit("BIND", n.name); return;
        case "assign":
          if (n.target.k === "var") { expr(n.e); emit("STORE", n.target.name); }
          else { expr(n.target.e); expr(n.target.i); expr(n.e); emit("SETIDX"); }
          return;
        case "print": n.args.forEach(expr); emit("PRINT", n.args.length); return;
        case "if": {
          expr(n.c); var jf = emit("JF", 0); n.th.forEach(stmt);
          if (n.el) { var je = emit("JMP", 0); patch(jf); n.el.forEach(stmt); patch(je); } else patch(jf);
          return;
        }
        case "while": { var top = code.length; expr(n.c); var out = emit("JF", 0); n.body.forEach(stmt); emit("JMP", top); patch(out); return; }
        case "for": {
          var a = "$a" + (++tmp), ix = "$i" + tmp;
          expr(n.it); emit("ITER"); emit("BIND", a); emit("CONST", 0); emit("BIND", ix);
          var loop = code.length;
          emit("LOAD", ix); emit("LOAD", a); emit("CALL", "len", 1); emit("BIN", "<");
          var end = emit("JF", 0);
          emit("LOAD", a); emit("LOAD", ix); emit("INDEX"); emit("BIND", n.v);
          n.body.forEach(stmt);
          emit("LOAD", ix); emit("CONST", 1); emit("BIN", "+"); emit("STORE", ix); emit("JMP", loop);
          patch(end);
          return;
        }
        case "return": if (n.e) expr(n.e); else emit("CONST", null); emit("RET"); return;
        case "def": {
          var ch = { params: n.params, code: [] };
          if (!chunks[n.name]) order.push(n.name);
          chunks[n.name] = ch;
          var g = gen(ch.code); n.body.forEach(g.stmt); ch.code.push(["CONST", null], ["RET"]);
          emit("DEF", n.name);
          return;
        }
        case "omega": n.body.forEach(stmt); return;
        case "reviser": n.rules.forEach(function (r) { rules.push(ruleFact(r)); emit("RULE", rules.length - 1); }); n.body.forEach(stmt); return;
      }
      throw new BadaError("コンパイルできない文: " + n.k, "compile");
    }
    return { expr: expr, stmt: stmt };
  }
  var g = gen(chunks.main.code);
  ast.body.forEach(g.stmt);
  chunks.main.code.push(["HALT"]);
  return { chunks: chunks, order: order, rules: rules };
}
function disassemble(prog) {
  return prog.order.map(function (name) {
    var ch = prog.chunks[name];
    return (name === "main" ? "main:" : (ch.rule ? "rule " : "def ") + name + " |" + ch.params.join(", ") + "|:") + "\n" +
      ch.code.map(function (ins, i) { return ("    " + i).slice(-4) + "  " + ins[0] + (ins.length > 1 ? " " + ins.slice(1).map(function (x) { return typeof x === "string" ? x : fmt(x); }).join(" ") : ""); }).join("\n");
  }).join("\n");
}
function execute(prog, rt) {
  var global = new Env(null), defined = Object.create(null), stack = [], frames = [], depth = 0;
  var code = prog.chunks.main.code, pc = 0, env = global;
  for (;;) {
    rt.tick();
    var ins = code[pc++], a, b, c;
    switch (ins[0]) {
      case "CONST": stack.push(ins[1]); break;
      case "LOAD": stack.push(env.get(ins[1])); break;
      case "BIND": env.v[ins[1]] = stack.pop(); break;
      case "STORE": env.set(ins[1], stack.pop()); break;
      case "POP": stack.pop(); break;
      case "ARR": stack.push(ins[1] ? stack.splice(stack.length - ins[1], ins[1]) : []); break;
      case "INDEX": b = stack.pop(); a = stack.pop(); stack.push(indexGet(a, b)); break;
      case "SETIDX": c = stack.pop(); b = stack.pop(); a = stack.pop(); indexSet(a, b, c); break;
      case "APPEND": b = stack.pop(); a = stack[stack.length - 1]; need(Array.isArray(a), "<- の左辺は配列です"); a.push(b); break;
      case "COMMIT": rt.commit(stack.pop()); break;
      case "ITER": need(Array.isArray(stack[stack.length - 1]), "for … in の右は配列です"); break;
      case "UN": a = stack.pop(); if (ins[1] === "!") stack.push(!truthy(a)); else { need(typeof a === "number", "単項 - は数に使います"); stack.push(-a); } break;
      case "BIN": b = stack.pop(); a = stack.pop(); stack.push(binop(ins[1], a, b)); break;
      case "JMP": pc = ins[1]; break;
      case "JF": if (!truthy(stack.pop())) pc = ins[1]; break;
      case "JF_KEEP": if (!truthy(stack[stack.length - 1])) pc = ins[1]; break;
      case "JT_KEEP": if (truthy(stack[stack.length - 1])) pc = ins[1]; break;
      case "PRINT": a = ins[1] ? stack.splice(stack.length - ins[1], ins[1]) : []; rt.out.push(a.map(fmt).join(" ")); break;
      case "EXT": {                                           /* 語の適用: 穴を束ねた区画 (親は呼び出し側) で表示を実行 */
        a = ins[2] ? stack.splice(stack.length - ins[2], ins[2]) : [];
        var rc = prog.chunks[ins[1]];
        if (++depth > MAX_DEPTH) throw new BadaError("燃料切れ: 入れ子が深すぎます", "fuel");
        frames.push({ code: code, pc: pc, env: env, ext: true });
        env = new Env(env);
        for (b = 0; b < rc.params.length; b++) env.v[rc.params[b]] = a[b];
        code = rc.code; pc = 0;
        break;
      }
      case "RET_EXT": { var fe = frames.pop(); code = fe.code; pc = fe.pc; env = fe.env; depth--; break; }
      case "DEF": defined[ins[1]] = prog.chunks[ins[1]]; break;
      case "RULE": rt.ledger.push(prog.rules[ins[1]].slice()); break;
      case "CALL": {
        a = ins[2] ? stack.splice(stack.length - ins[2], ins[2]) : [];
        var f = defined[ins[1]];
        if (!f) { stack.push(rt.builtin(ins[1], a)); break; }
        need(a.length === f.params.length, ins[1] + ": 引数は " + f.params.length + " 個です");
        if (++depth > MAX_DEPTH) throw new BadaError("燃料切れ: 入れ子が深すぎます", "fuel");
        frames.push({ code: code, pc: pc, env: env });
        env = new Env(global);
        for (b = 0; b < f.params.length; b++) env.v[f.params[b]] = a[b];
        code = f.code; pc = 0;
        break;
      }
      case "RET": {
        a = stack.pop();
        var fr = null;
        while (frames.length) { fr = frames.pop(); depth--; if (!fr.ext) break; fr = null; }   /* 語の中の return は、外側の関数まで抜ける */
        if (!fr) return rt;                                   /* 最上位の return は実行を終える */
        code = fr.code; pc = fr.pc; env = fr.env; stack.push(a);
        break;
      }
      case "HALT": return rt;
      default: throw new BadaError("未知の命令 " + ins[0], "runtime");
    }
  }
}
/* 実行した回路を OpenQASM 3 に書き出す (実機や他のシミュレータへ渡せる形) */
function toQasm(rt) {
  var lines = ["OPENQASM 3.0;", 'include "stdgates.inc";'], measured = {};
  rt.gates.forEach(function (g) {
    var r = "r" + g[1];
    if (g[0] === "qubit") lines.push("qubit[" + g[2] + "] " + r + ";");
    else if (g[0] === "measure") { if (!measured[r]) { lines.push("bit[" + rt.gates.filter(function (x) { return x[0] === "qubit" && x[1] === g[1]; })[0][2] + "] c" + g[1] + ";"); measured[r] = 1; } lines.push("c" + g[1] + " = measure " + r + ";"); }
    else if (g[0] === "CNOT" || g[0] === "CZ" || g[0] === "SWAP") lines.push(QASM[g[0]] + " " + r + "[" + g[2] + "], " + r + "[" + g[3] + "];");
    else if (g.length > 3) lines.push(QASM[g[0]] + "(" + g[3] + ") " + r + "[" + g[2] + "];");
    else lines.push(QASM[g[0]] + " " + r + "[" + g[2] + "];");
  });
  return lines.join("\n");
}
/* 入口: run = インタプリタ / build = コンパイル → VM。どちらも { ok, out, ledger, … } を返す */
function runSource(src, opts) {
  opts = opts || {};
  var rt = new Runtime(opts), res = { ok: true, mode: opts.mode || "run" };
  try {
    var ast = parse(src, opts.grammar || new Grammar(), { commit: !!opts.commit });
    if (res.mode === "build") { res.program = compile(ast); execute(res.program, rt); }
    else interpret(ast, rt);
  } catch (e) {
    if (!(e instanceof BadaError)) throw e;
    res.ok = false; res.error = e.message; res.kind = e.kind;
  }
  res.out = rt.out; res.ledger = rt.ledger; res.gates = rt.gates; res.usedGates = rt.usedGates; res.maxdiff = rt.lastDiff; res.rt = rt;
  return res;
}
/* 定義 2 / 3 の検査: インタプリタとコンパイル版が、同じ出力と同じ台帳の跡を残すか */
function certify(src, opts) {
  opts = opts || {};
  function mk(mode) { return runSource(src, { mode: mode, rng: B.makeRng(opts.seed || 7), fuel: opts.fuel, gateFuel: opts.gateFuel, grammar: opts.grammar }); }
  var a = mk("run"), b = mk("build");
  var same = a.ok === b.ok && JSON.stringify(a.out) === JSON.stringify(b.out) && JSON.stringify(a.ledger) === JSON.stringify(b.ledger) &&
             (a.ok || a.kind === b.kind);
  return { same: same, run: a, build: b };
}

/* ====================================================================
 * C. GPT — 1 層の decoder-only Transformer (単一ヘッドの因果的自己注意 + MLP、残差接続)
 *   X = E[tok] + P[pos];  A = softmax(mask(QKᵀ/√d));  H1 = X + A·V;  H2 = H1 + relu(H1·W1+b1)·W2+b2
 *   logits = H2·Uᵀ + bo。逆伝播は手書き (tools/engine-test.js が数値微分と照合)、最適化は Adam。
 * ==================================================================== */
function Mat(rows, cols, rng, scale) {
  this.r = rows; this.c = cols; this.w = new Float64Array(rows * cols); this.g = new Float64Array(rows * cols);
  this.m = new Float64Array(rows * cols); this.v = new Float64Array(rows * cols);
  if (rng) for (var i = 0; i < this.w.length; i++) this.w[i] = (rng() * 2 - 1) * scale;
}
Mat.prototype.grow = function (rows, rng, scale) {         /* 語彙が増えたら行を足す (既存の重みはそのまま) */
  var old = this, n = new Mat(rows, this.c);
  n.w.set(old.w); n.m.set(old.m); n.v.set(old.v);
  if (rng) for (var i = old.w.length; i < n.w.length; i++) n.w[i] = (rng() * 2 - 1) * scale;
  this.r = rows; this.w = n.w; this.g = n.g; this.m = n.m; this.v = n.v;
};
function Gpt(vocab, opts) {
  opts = opts || {};
  this.d = opts.d || 24; this.hid = opts.hidden || 48; this.ctx = opts.ctx || 16;
  this.rng = opts.rng || B.makeRng(11);
  this.vocab = vocab.slice(); this.ix = {};
  var self = this;
  this.vocab.forEach(function (t, i) { self.ix[t] = i; });
  var V = this.vocab.length, d = this.d, r = this.rng;
  this.E = new Mat(V, d, r, 0.1); this.P = new Mat(this.ctx, d, r, 0.1);
  this.Wq = new Mat(d, d, r, 0.2); this.Wk = new Mat(d, d, r, 0.2); this.Wv = new Mat(d, d, r, 0.2);
  this.W1 = new Mat(d, this.hid, r, 0.2); this.b1 = new Mat(1, this.hid);
  this.W2 = new Mat(this.hid, d, r, 0.2); this.b2 = new Mat(1, d);
  this.U = new Mat(V, d, r, 0.1); this.bo = new Mat(1, V);
  this.steps = 0;
}
Gpt.prototype.params = function () { return [this.E, this.P, this.Wq, this.Wk, this.Wv, this.W1, this.b1, this.W2, this.b2, this.U, this.bo]; };
Gpt.prototype.count = function () { return this.params().reduce(function (s, m) { return s + m.w.length; }, 0); };
Gpt.prototype.addToken = function (tok) {
  if (this.ix[tok] !== undefined) return this.ix[tok];
  var V = this.vocab.length + 1;
  this.E.grow(V, this.rng, 0.1); this.U.grow(V, this.rng, 0.1);
  var bo = new Mat(1, V); bo.w.set(this.bo.w); bo.m.set(this.bo.m); bo.v.set(this.bo.v); this.bo = bo;
  this.vocab.push(tok); this.ix[tok] = V - 1;
  return V - 1;
};
function mulRow(x, W, out) {                                  /* out[j] = Σ_i x[i]·W[i][j] */
  var R = W.r, C = W.c, w = W.w;
  for (var j = 0; j < C; j++) out[j] = 0;
  for (var i = 0; i < R; i++) { var xi = x[i]; if (xi === 0) continue; var o = i * C; for (j = 0; j < C; j++) out[j] += xi * w[o + j]; }
}
/* 順伝播。ids は長さ T (≤ ctx) の番号列。各位置のロジットと、逆伝播に要る途中結果を返す */
Gpt.prototype.forward = function (ids) {
  var T = ids.length, d = this.d, hid = this.hid, V = this.vocab.length, sd = Math.sqrt(d), t, s, j;
  var X = [], Q = [], K = [], Vv = [], A = [], H1 = [], Z = [], H2 = [], L = [];
  for (t = 0; t < T; t++) {
    var x = new Float64Array(d), eo = ids[t] * d, po = t * d;
    for (j = 0; j < d; j++) x[j] = this.E.w[eo + j] + this.P.w[po + j];
    X.push(x);
    var q = new Float64Array(d), k = new Float64Array(d), v = new Float64Array(d);
    mulRow(x, this.Wq, q); mulRow(x, this.Wk, k); mulRow(x, this.Wv, v);
    Q.push(q); K.push(k); Vv.push(v);
  }
  for (t = 0; t < T; t++) {
    var sc = new Float64Array(t + 1), mx = -Infinity;
    for (s = 0; s <= t; s++) { var dot = 0; for (j = 0; j < d; j++) dot += Q[t][j] * K[s][j]; sc[s] = dot / sd; if (sc[s] > mx) mx = sc[s]; }
    var zs = 0; for (s = 0; s <= t; s++) { sc[s] = Math.exp(sc[s] - mx); zs += sc[s]; }
    for (s = 0; s <= t; s++) sc[s] /= zs;
    A.push(sc);
    var h1 = new Float64Array(d);
    for (j = 0; j < d; j++) h1[j] = X[t][j];
    for (s = 0; s <= t; s++) { var as = sc[s]; for (j = 0; j < d; j++) h1[j] += as * Vv[s][j]; }
    H1.push(h1);
    var z = new Float64Array(hid); mulRow(h1, this.W1, z);
    for (j = 0; j < hid; j++) z[j] += this.b1.w[j];
    Z.push(z);
    var rl = new Float64Array(hid); for (j = 0; j < hid; j++) rl[j] = z[j] > 0 ? z[j] : 0;
    var mo = new Float64Array(d); mulRow(rl, this.W2, mo);
    var h2 = new Float64Array(d); for (j = 0; j < d; j++) h2[j] = h1[j] + mo[j] + this.b2.w[j];
    H2.push(h2);
    var lg = new Float64Array(V);
    for (var w = 0; w < V; w++) { var acc = this.bo.w[w], uo = w * d; for (j = 0; j < d; j++) acc += h2[j] * this.U.w[uo + j]; lg[w] = acc; }
    L.push(lg);
  }
  return { ids: ids, X: X, Q: Q, K: K, Vv: Vv, A: A, H1: H1, Z: Z, H2: H2, L: L };
};
/* 交差エントロピー (位置の平均)。backward = true なら各行列の .g に勾配を足す */
Gpt.prototype.loss = function (ids, targets, backward) {
  var f = this.forward(ids), T = ids.length, d = this.d, hid = this.hid, V = this.vocab.length, sd = Math.sqrt(d), t, s, j, i, w;
  var loss = 0, dL = [];
  for (t = 0; t < T; t++) {
    var p = softmaxOf(Array.prototype.slice.call(f.L[t]));
    loss -= Math.log(Math.max(p[targets[t]], 1e-300));
    if (backward) { p[targets[t]] -= 1; for (w = 0; w < V; w++) p[w] /= T; dL.push(p); }
  }
  loss /= T;
  if (!backward) return loss;
  var dX = [], dQ = [], dK = [], dV = [], dC = [];
  for (t = 0; t < T; t++) { dX.push(new Float64Array(d)); dQ.push(new Float64Array(d)); dK.push(new Float64Array(d)); dV.push(new Float64Array(d)); }
  for (t = 0; t < T; t++) {
    var dH2 = new Float64Array(d), h2 = f.H2[t];
    for (w = 0; w < V; w++) { var g = dL[t][w]; if (g === 0) continue; var uo = w * d; this.bo.g[w] += g; for (j = 0; j < d; j++) { this.U.g[uo + j] += g * h2[j]; dH2[j] += g * this.U.w[uo + j]; } }
    var dH1 = new Float64Array(d), z = f.Z[t], h1 = f.H1[t];
    for (j = 0; j < d; j++) { dH1[j] = dH2[j]; this.b2.g[j] += dH2[j]; }
    for (i = 0; i < hid; i++) {
      var ri = z[i] > 0 ? z[i] : 0, dr = 0, o2 = i * d;
      for (j = 0; j < d; j++) { this.W2.g[o2 + j] += ri * dH2[j]; dr += dH2[j] * this.W2.w[o2 + j]; }
      if (z[i] <= 0) continue;
      this.b1.g[i] += dr;
      for (j = 0; j < d; j++) { this.W1.g[j * hid + i] += h1[j] * dr; dH1[j] += dr * this.W1.w[j * hid + i]; }
    }
    for (j = 0; j < d; j++) dX[t][j] += dH1[j];
    dC.push(dH1);
  }
  for (t = 0; t < T; t++) {
    var a = f.A[t], dA = new Float64Array(t + 1), mean = 0;
    for (s = 0; s <= t; s++) { var dot = 0; for (j = 0; j < d; j++) dot += dC[t][j] * f.Vv[s][j]; dA[s] = dot; mean += a[s] * dot; for (j = 0; j < d; j++) dV[s][j] += a[s] * dC[t][j]; }
    for (s = 0; s <= t; s++) { var dS = a[s] * (dA[s] - mean) / sd; for (j = 0; j < d; j++) { dQ[t][j] += dS * f.K[s][j]; dK[s][j] += dS * f.Q[t][j]; } }
  }
  var self = this;
  function backMat(W, dOut) {                                 /* out = X·W の逆: W.g += Xᵀ·dOut, dX += dOut·Wᵀ */
    for (var tt = 0; tt < T; tt++) for (var ii = 0; ii < d; ii++) {
      var xi = f.X[tt][ii], acc = 0, o = ii * d;
      for (var jj = 0; jj < d; jj++) { W.g[o + jj] += xi * dOut[tt][jj]; acc += dOut[tt][jj] * W.w[o + jj]; }
      dX[tt][ii] += acc;
    }
  }
  backMat(self.Wq, dQ); backMat(self.Wk, dK); backMat(self.Wv, dV);
  for (t = 0; t < T; t++) { var eo = ids[t] * d, po = t * d; for (j = 0; j < d; j++) { this.E.g[eo + j] += dX[t][j]; this.P.g[po + j] += dX[t][j]; } }
  return loss;
};
Gpt.prototype.adam = function (lr) {
  this.steps++;
  var b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, this.steps), c2 = 1 - Math.pow(b2, this.steps);
  this.params().forEach(function (M) {
    for (var i = 0; i < M.w.length; i++) {
      var g = M.g[i]; if (g > 5) g = 5; else if (g < -5) g = -5;
      M.m[i] = b1 * M.m[i] + (1 - b1) * g; M.v[i] = b2 * M.v[i] + (1 - b2) * g * g;
      M.w[i] -= lr * (M.m[i] / c1) / (Math.sqrt(M.v[i] / c2) + 1e-8);
      M.g[i] = 0;
    }
  });
};
Gpt.prototype.encode = function (toks) { var ix = this.ix; return toks.map(function (t) { if (ix[t] === undefined) throw new BadaError("語彙に無いトークン: " + t, "gpt"); return ix[t]; }); };
/* corpus: トークン列の配列 (<bos> と <eos> は付けて渡す)。steps 回、窓を無作為に選んで学習する */
Gpt.prototype.train = function (corpus, steps, lr) {
  var seqs = corpus.filter(function (s) { return s.length >= 2; }), total = 0, n = 0;
  if (!seqs.length) return NaN;
  for (var k = 0; k < steps; k++) {
    var s = seqs[Math.floor(this.rng() * seqs.length)], len = Math.min(this.ctx, s.length - 1);
    var st = Math.floor(this.rng() * (s.length - len)), ids = this.encode(s.slice(st, st + len)), tg = this.encode(s.slice(st + 1, st + len + 1));
    var l = this.loss(ids, tg, true); this.adam(lr || 0.01);
    if (k >= steps - 40) { total += l; n++; }
  }
  return total / n;
};
Gpt.prototype.evaluate = function (corpus) {                  /* コーパス全体の平均交差エントロピー (nat / トークン) */
  var tot = 0, n = 0, self = this;
  corpus.forEach(function (s) {
    for (var st = 0; st + 1 < s.length; st += self.ctx) {
      var len = Math.min(self.ctx, s.length - 1 - st);
      tot += self.loss(self.encode(s.slice(st, st + len)), self.encode(s.slice(st + 1, st + len + 1)), false) * len; n += len;
    }
  });
  return n ? tot / n : NaN;
};
/* 次のトークンのロジット (文脈は直近 ctx 個) */
Gpt.prototype.next = function (toks) {
  var ids = this.encode(toks.slice(-this.ctx)), f = this.forward(ids);
  return Array.prototype.slice.call(f.L[ids.length - 1]);
};
/* 文法に縛られた生成。
 *   1. Transformer のロジット
 *   2. パーサが「この接頭辞は文法的にあり得ない」と言うトークンは −∞ (= 確信ゼロ)
 *   3. a = softmax → エントロピー位相コア ψ = √a·e^{iθ} (モジュール: 文法 / 位置)。|ψ|² = a なので
 *      ゼロは生き返らず確率も変わらない (定理 1・2 をここで毎回測る)
 *   4. q から 1 つ引く                                                                  */
Gpt.prototype.generate = function (grammar, opts) {
  opts = opts || {};
  var maxLen = opts.maxLen || 48, minLen = opts.minLen || 0, temp = opts.temperature || 1, rng = opts.rng || this.rng, bias = opts.bias || null;
  var seq = ["<bos>"].concat(opts.prompt || []), V = this.vocab.length, maxdiff = 0, zeroBroken = 0, masked = 0, steps = 0, lastComplete = 0;
  var eos = this.ix["<eos>"], bos = this.ix["<bos>"], self = this;
  /* 同じ形の規則 (head と型が同じで引き金だけ違う) の語は、文法上の可否も同じ。1 つ調べて共有する */
  var shape = {}, seen = {};
  (grammar ? grammar.rules : []).forEach(function (r) { var t = r.pattern[0]; seen[t] = (seen[t] || 0) + 1; shape[t] = r.head + "|" + r.pattern.slice(1).join(" "); });
  function done(complete, truncated) {
    return { tokens: seq.slice(1, complete && truncated ? 1 + lastComplete : seq.length), complete: complete, truncated: !!truncated,
      maxdiff: maxdiff, zeroBroken: zeroBroken, masked: masked, steps: steps };
  }
  for (;;) {
    var logits = this.next(seq), body = seq.slice(1), allowed = new Array(V).fill(0), any = false, cache = {}, w;
    var whole = body.length ? prefixStatus(lexTokens(body), grammar) : "incomplete";
    if (whole === "complete") lastComplete = body.length;
    for (w = 0; w < V; w++) {
      if (w === bos) continue;
      if (w === eos) { if (whole === "complete" && body.length >= Math.max(1, minLen)) { allowed[w] = 1; any = true; } continue; }
      if (body.length + 1 >= maxLen) continue;
      var tok = this.vocab[w], key = seen[tok] === 1 && BUILTINS.indexOf(tok) < 0 ? shape[tok] : null, st;
      if (key !== null && cache[key] !== undefined) st = cache[key];
      else { st = prefixStatus(lexTokens(body.concat([tok])), grammar); if (key !== null) cache[key] = st; }
      if (st !== "invalid") { allowed[w] = 1; any = true; }
    }
    if (!any) return lastComplete >= Math.max(1, minLen) ? done(true, true) : done(false);   /* 字数が尽きた: 最後に文として閉じた所で切る */
    var z = logits.map(function (l, i) { return allowed[i] ? (l + (bias ? bias(self.vocab[i], whole === "complete") : 0)) / temp : -Infinity; }), a = softmaxOf(z), nAllowed = 0;
    for (w = 0; w < V; w++) nAllowed += allowed[w];
    var gramQ = allowed.map(function (x) { return x / nAllowed; }), gramPhi = allowed.map(function (x, i) { return x ? Math.PI * i / V : 0; });
    var posPhi = a.map(function (x, i) { return Math.sin(i + seq.length); });
    var cg = cognitive(a, [[gramQ, gramPhi], [a, posPhi]], [1, 0.5]);
    maxdiff = Math.max(maxdiff, cg.maxdiff); steps++;
    for (w = 0; w < V; w++) { if (!allowed[w]) { masked++; if (cg.q[w] !== 0) zeroBroken++; } }
    var u = rng(), acc = 0, pick = -1;
    for (w = 0; w < V; w++) { acc += cg.q[w]; if (u < acc) { pick = w; break; } }
    if (pick < 0) for (w = V - 1; w >= 0; w--) if (cg.q[w] > 0) { pick = w; break; }
    if (pick === eos) return done(true);
    seq.push(this.vocab[pick]);
  }
};
function lexTokens(words) {                                   /* GPT の語彙 1 つ = 字句 1 つ (空白で区切って渡す) */
  return words.map(function (w) {
    if (/^\d/.test(w)) return { t: "num", v: parseFloat(w), lx: w, line: 1 };
    if (/^[A-Za-z_]/.test(w)) return { t: Object.prototype.hasOwnProperty.call(KEYWORDS, w) ? "kw" : "id", lx: w, line: 1 };
    return { t: "op", lx: w, line: 1 };
  });
}

/* ====================================================================
 * D. シンギュラリティ — GPT とリバイザの自己改訂の輪
 *
 *   世代 g で:
 *     1. GPT をコーパスで学習する
 *     2. 「r := qubit(3)」を書き出し (prompt) として、GPT が文法マスクつきで続きを K 本書く。
 *        暴走係数 β > 0 のとき、命令のロジットに β·(log2 増幅率 − log2 最大増幅率) を足す
 *        (いちばん深い語が 0、浅い命令ほど負 = 深い語ほど書きたがる。β = 0 ならこの偏りは無い)
 *     3. 各プログラムを処理系が検査する
 *          verified  実行でき、ノルム 1 と「インタプリタ = コンパイル版」を確認できた
 *          horizon   文法と型は通るが、ゲート数が地平線 (gateFuel) を超えて検証しきれない
 *          rejected  実行時エラー
 *     4. 通ったプログラムを、いまある語で畳んでからコーパスに足す。コーパスは定員制で、
 *        展開したゲート数が多いものを残す (選択)
 *     5. コーパスの中で隣り合う 2 つの命令の組を数え、(出現数 × 展開ゲート数) が最大の組を
 *        新しい語 wN としてリバイザが文法に刻む (rule "wN" stmt [ wN expr ] => { … })
 *     6. コーパスの中のその組を wN に書き換え、GPT の語彙に wN を足す
 *
 *   語は語から作られるので、1 語が展開するゲート数 (増幅率) は世代とともに増える。深い語を
 *   使うプログラムほどコーパスに残り、GPT はそれを真似て深い語を並べ、並んだ深い語がまた
 *   1 語になる。増幅率が地平線を超えた世代を「特異点」と呼ぶ。
 * ==================================================================== */
var BASE_VOCAB = ["<bos>", "<eos>", "r", ":=", "qubit", "(", ")", ",", "3", "0", "1", "2", "H", "X", "Z", "S", "T", "CNOT", "Measure"];
var HEADER = ["r", ":=", "qubit", "(", "3", ")"];        /* 課題の書き出し: 3 量子ビットのレジスタ r が与えられる (GPT への prompt) */
var SEED_GATES = [["H", 1], ["X", 1], ["Z", 1], ["S", 1], ["T", 1], ["CNOT", 2]];
function atomTokens(atom) {
  if (atom.word) return [atom.word, "r"];
  var t = [atom.gate, "(", "r"]; atom.args.forEach(function (x) { t.push(",", String(x)); }); t.push(")");
  return t;
}
function atomKey(atom) { return atom.word ? atom.word : atom.gate + " " + atom.args.join(" "); }
function atomSrc(atom) { return atom.word ? atom.word + " _1" : atom.gate + "(" + ["_1"].concat(atom.args).join(", ") + ")"; }
/* 最上位の文 1 つが「命令」(レジスタ r への固定のゲート・測定、またはリバイザの語) なら、その命令を返す */
function atomOf(s) {
  if (s.k !== "expr") return null;
  var e = s.e;
  if (e.k === "call" && (GATES1[e.name] || e.name === "CNOT") && e.args.length === (e.name === "CNOT" ? 3 : 2) && e.args[0].k === "var" && e.args[0].name === "r" &&
      e.args.slice(1).every(function (x) { return x.k === "lit" && Number.isInteger(x.v); }))
    return { gate: e.name, args: e.args.slice(1).map(function (x) { return x.v; }) };
  if (e.k === "call" && e.name === "Measure" && e.args.length === 1 && e.args[0].k === "var" && e.args[0].name === "r") return { gate: "Measure", args: [] };
  if (e.k === "ext" && /^w\d+$/.test(e.rule.name) && e.holes.length === 1 && e.holes[0].k === "var" && e.holes[0].name === "r") return { word: e.rule.name };
  return null;
}
/* プログラム (語の列) → 項目の列。項目は { a: 命令 } か { raw: [そのままのトークン] } */
function itemsOf(words, ast) {
  return ast.body.map(function (s) { var a = atomOf(s); return a ? { a: a } : { raw: words.slice(s.span[0], s.span[1]) }; });
}
function tokensOf(items) {                                    /* 項目の列 → GPT の学習用のトークン列 (命令は決まった書き方に揃える) */
  var t = ["<bos>"];
  items.forEach(function (it) { t = t.concat(it.a ? atomTokens(it.a) : it.raw); });
  t.push("<eos>");
  return t;
}
function foldItems(items, a, b, name) {                       /* 隣り合う「a b」を語 1 つに畳む */
  var out = [], ka = atomKey(a), kb = atomKey(b);
  for (var i = 0; i < items.length; i++) {
    if (i + 1 < items.length && items[i].a && items[i + 1].a && atomKey(items[i].a) === ka && atomKey(items[i + 1].a) === kb) { out.push({ a: { word: name } }); i++; }
    else out.push(items[i]);
  }
  return out;
}
function Singularity(opts) {
  opts = opts || {};
  this.seed = opts.seed || 2026;
  this.rng = B.makeRng(this.seed);
  this.K = opts.samples || 10;               /* 1 世代に GPT が書くプログラムの数 */
  this.maxLen = opts.maxLen || 56;           /* 1 本の長さの上限 (トークン) */
  this.minLen = opts.minLen || 30;           /* 課題: これより短いプログラムは書き終えられない */
  this.trainSteps = opts.trainSteps || 260;
  this.gateFuel = opts.gateFuel || 512;      /* 検証の地平線 */
  this.drive = opts.drive === undefined ? 1 : opts.drive;   /* 暴走係数 β: 命令のロジットに β·(log2 増幅率 − log2 最大増幅率) を足す。0 なら足さない */
  this.corpusCap = opts.corpusCap || 60;
  this.grammar = new Grammar();
  this.prelude = "";                         /* リバイザが刻んだ文法の全文 (追記のみ) */
  this.words = {};                           /* 語 → { body: [命令, 命令], amp: BigInt, gen } */
  this.order = [];
  this.ledger = [];
  this.history = [];
  this.gen = 0;
  this.horizonGen = null;
  this.gpt = new Gpt(BASE_VOCAB, { rng: B.makeRng(this.seed ^ 0x5bd1e995), d: opts.d, hidden: opts.hidden, ctx: opts.ctx });
  this.corpus = [];                          /* 項目の列の配列 (GPT にはトークン列にして渡す) */
  for (var i = 0; i < (opts.seedPrograms || 36); i++) { var sp = this.seedProgram(); this.corpus.push(itemsOf(sp, parse(lexTokens(sp), this.grammar))); }
  this.ledger.push(["genesis", "seed=" + this.seed, "corpus=" + this.corpus.length, "vocab=" + this.gpt.vocab.length]);
  this.loss0 = this.gpt.evaluate(this.tokens());       /* 学習前: 未知の事前分布に近い (≈ log V) */
}
Singularity.prototype.seedProgram = function () {   /* 種: 3 量子ビットの短い回路 (人手の文法だけで書ける) */
  var toks = HEADER.slice(), n = 3 + Math.floor(this.rng() * 5), rng = this.rng;
  for (var k = 0; k < n; k++) {
    var g = SEED_GATES[Math.floor(rng() * SEED_GATES.length)], a = Math.floor(rng() * 3), args = [a];
    if (g[1] === 2) args.push((a + 1 + Math.floor(rng() * 2)) % 3);
    toks = toks.concat(atomTokens({ gate: g[0], args: args }));
  }
  return toks.concat(["Measure", "(", "r", ")"]);
};
Singularity.prototype.bias = function () {                  /* 浅い命令ほど書きたがらなくなる偏り (暴走係数が 0 なら無し) */
  var self = this;
  if (!this.drive) return null;
  var top = log2Big(this.maxAmp());
  /* 文の切れ目 (ここまでが文として閉じている所) でだけ掛ける。いちばん深い語が 0、浅い命令ほど負、
   * 命令でないトークンはゲート 0 個なのでさらに 1 段低い。文の途中 (引数や括弧) には掛けないので、
   * 文の形そのものは GPT が学んだとおりに決まる */
  return function (tok, atBoundary) {
    if (!atBoundary || tok === "<eos>") return 0;
    var w = self.words[tok];
    if (w) return self.drive * (log2Big(w.amp) - top);
    return GATES1[tok] || tok === "CNOT" || tok === "Measure" ? -self.drive * top : -self.drive * (top + 1);
  };
};
Singularity.prototype.tokens = function () { return this.corpus.map(tokensOf); };
Singularity.prototype.amp = function (atom) { return atom.word ? this.words[atom.word].amp : 1n; };
Singularity.prototype.maxAmp = function () { var m = 1n, self = this; this.order.forEach(function (w) { if (self.words[w].amp > m) m = self.words[w].amp; }); return m; };
function bigStr(n) { var s = n.toString(); return s.length <= 15 ? s : "2^" + (n.toString(2).length - 1) + " 超 (" + s.length + " 桁)"; }
function log2Big(n) { var b = n.toString(2); return b.length - 1 + Math.log2(parseInt(b.slice(0, 50), 2) / Math.pow(2, Math.min(b.length, 50) - 1)); }
/* プログラム 1 本を検査する → { status, ast, atoms, … } */
Singularity.prototype.inspect = function (words) {
  var src = words.join(" "), ast;
  try { ast = parse(lexTokens(words), this.grammar); } catch (e) { if (e instanceof BadaError) return { status: "rejected", why: e.message }; throw e; }
  var cert = certify(src, { grammar: this.grammar, gateFuel: this.gateFuel, fuel: 200000, seed: 3 });
  if (cert.run.ok) {
    var reg = null, normOk = true;
    cert.run.ledger.forEach(function (f) { if (f[0] === "measure") { reg = f; if (Math.abs(f[2].reduce(function (s, x) { return s + x; }, 0) - 1) > 1e-9) normOk = false; } });
    return { status: cert.same && normOk ? "verified" : "rejected", why: cert.same ? (normOk ? "" : "ノルムが 1 でない") : "インタプリタとコンパイル版が食い違う",
             ast: ast, items: itemsOf(words, ast), gates: cert.run.usedGates, measured: !!reg, same: cert.same };
  }
  if (cert.run.kind === "fuel") return { status: "horizon", ast: ast, items: itemsOf(words, ast), gates: cert.run.usedGates, same: cert.same };
  return { status: "rejected", why: cert.run.error };
};
Singularity.prototype.fold = function (items) {             /* いまある語すべてで、定義順に畳む (正規形) */
  var self = this;
  this.order.forEach(function (w) { var b = self.words[w].body; items = foldItems(items, b[0], b[1], w); });
  return items;
};
/* 選択: 定員を超えたら、展開したゲート数が少ないプログラムから捨てる (同点は古い方から)。
 * プログラムの長さには上限 (maxLen) があるので、これは「限られた字数でどれだけ深く書けたか」の競争になる */
Singularity.prototype.select = function () {
  if (this.corpus.length <= this.corpusCap) return;
  var self = this;
  var scored = this.corpus.map(function (items, i) {
    var g = 0n; items.forEach(function (it) { if (it.a) g += self.amp(it.a); });
    return { items: items, i: i, g: g };
  });
  scored.sort(function (x, y) { return x.g > y.g ? -1 : x.g < y.g ? 1 : y.i - x.i; });
  this.corpus = scored.slice(0, this.corpusCap).sort(function (x, y) { return x.i - y.i; }).map(function (x) { return x.items; });
};
/* 1 世代進める */
Singularity.prototype.step = function () {
  var self = this, g = ++this.gen;
  var loss = this.gpt.train(this.tokens(), this.trainSteps, 0.01);
  var accepted = [], counts = { verified: 0, horizon: 0, rejected: 0, incomplete: 0 }, maxdiff = 0, zeroBroken = 0, maxGates = 0, sample = null;
  for (var k = 0; k < this.K; k++) {
    var gen = this.gpt.generate(this.grammar, { maxLen: this.maxLen, minLen: this.minLen, rng: this.rng, bias: this.bias(), prompt: HEADER });
    maxdiff = Math.max(maxdiff, gen.maxdiff); zeroBroken += gen.zeroBroken;
    if (!gen.complete) { counts.incomplete++; continue; }
    var res = this.inspect(gen.tokens);
    counts[res.status]++;
    if (res.status === "rejected") continue;
    maxGates = Math.max(maxGates, res.gates || 0);
    accepted.push({ items: res.items, status: res.status });
    if (!sample || res.status === "verified") sample = gen.tokens.join(" ");
  }
  accepted.forEach(function (p) { self.corpus.push(self.fold(p.items)); });
  this.select();

  /* リバイザ: コーパスの中で隣り合う命令の組から次の語を選ぶ */
  var pairs = {}, best = null;
  this.corpus.forEach(function (items) {
    for (var i = 0; i + 1 < items.length; i++) {
      var a = items[i].a, b = items[i + 1].a;
      if (!a || !b) continue;
      var key = atomKey(a) + " | " + atomKey(b);
      if (!pairs[key]) pairs[key] = { a: a, b: b, n: 0, amp: self.amp(a) + self.amp(b) };
      pairs[key].n++;
    }
  });
  Object.keys(pairs).forEach(function (key) {
    var c = pairs[key], score = BigInt(c.n) * c.amp;
    if (!best || score > best.score || (score === best.score && c.amp > best.amp)) best = { a: c.a, b: c.b, n: c.n, amp: c.amp, score: score };
  });
  var word = null;
  if (best) word = this.revise(best.a, best.b, g, best.n);
  var top = this.maxAmp();
  if (this.horizonGen === null && top > BigInt(this.gateFuel)) { this.horizonGen = g; this.ledger.push(["singularity", "gen=" + g, "amp=" + top.toString(), "horizon=" + this.gateFuel]); }
  var row = { gen: g, loss: loss, vocab: this.gpt.vocab.length, rules: this.grammar.rules.length, params: this.gpt.count(),
    samples: this.K, verified: counts.verified, horizon: counts.horizon, rejected: counts.rejected, incomplete: counts.incomplete,
    word: word, wordSrc: word ? this.words[word].src : null, amp: top, ampText: bigStr(top), ampLog2: log2Big(top),
    capability: top * BigInt(this.maxLen), maxGates: maxGates, maxdiff: maxdiff, zeroBroken: zeroBroken, past: this.horizonGen !== null && g >= this.horizonGen, sample: sample };
  this.history.push(row);
  this.ledger.push(["generation", g, "loss=" + (isFinite(loss) ? loss.toFixed(4) : "nan"), "verified=" + counts.verified + "/" + this.K, "horizon=" + counts.horizon, "amp=" + top.toString()]);
  return row;
};
/* リバイザが新しい語を文法に刻む: 追記のみ。Bada のソースとして書き、パーサに通して登録する */
Singularity.prototype.revise = function (a, b, gen, n) {
  var name = "w" + (this.order.length + 1);
  var src = '@reviser : grammar { rule "' + name + '" stmt [ ' + name + " expr ] => { " + atomSrc(a) + " ; " + atomSrc(b) + " } }";
  parse(src, this.grammar, { commit: true });                 /* ここで文法が増える */
  this.prelude += src + "\n";
  var amp = this.amp(a) + this.amp(b);
  this.words[name] = { body: [a, b], amp: amp, gen: gen, src: src, count: n };
  this.order.push(name);
  this.gpt.addToken(name);
  this.ledger.push(["rule", name, "stmt", [name, "expr"], atomSrc(a) + " ; " + atomSrc(b)]);
  this.corpus = this.corpus.map(function (items) { return foldItems(items, a, b, name); });   /* コーパスの書き換え */
  return name;
};
Singularity.prototype.run = function (n) { var rows = []; for (var i = 0; i < n; i++) rows.push(this.step()); return rows; };
/* 語を元のゲート列まで展開する (上限つき。地平線の先の語は全部は展開できない) */
Singularity.prototype.expand = function (name, limit) {
  var out = [], self = this, cap = limit || 64;
  (function walk(atom) { if (out.length >= cap) return; if (atom.word) self.words[atom.word].body.forEach(walk); else out.push(atomKey(atom)); })({ word: name });
  return out;
};
Singularity.prototype.summary = function () {
  var h = this.history, last = h[h.length - 1], doubling = 0;
  for (var i = 1; i < h.length; i++) if (h[i].amp >= h[i - 1].amp * 2n && h[i - 1].amp > 1n) doubling++;
  var runaway = h.length >= 4 && h[h.length - 1].ampLog2 - h[Math.max(0, h.length - 5)].ampLog2 >= 2;   /* 直近 4 世代で 4 倍以上 */
  return { gens: this.gen, loss0: this.loss0, loss: last ? last.loss : this.loss0, vocab: this.gpt.vocab.length, rules: this.grammar.rules.length,
    amp: last ? last.amp : 1n, ampText: last ? last.ampText : "1", horizon: this.gateFuel, horizonGen: this.horizonGen, runaway: runaway, doubling: doubling,
    state: this.horizonGen !== null ? "特異点の先 (検証の地平線を超えた)" : runaway ? "暴走中 (増幅率が加速している)" : "助走中" };
};

/* ====================================================================
 * BadaMostik の 22 番目のシステムとして登録
 * ==================================================================== */
var EXAMPLE = [
  "@reviser : grammar {",
  '  rule "bell" stmt [ bell expr ] => { H(_1, 0) ; CNOT(_1, 0, 1) }',
  '  rule "ghz"  stmt [ ghz expr ]  => { bell _1 ; CNOT(_1, 1, 2) }',
  "}",
  "r := qubit(3)",
  "ghz r",
  'print("P =", Measure(r))'
].join("\n");
var universe = null;
function getUniverse(reset, opts) { if (!universe || reset) universe = new Singularity(opts); return universe; }
function looksLikeSource(text) { return /@reviser|:=|\bqubit\s*\(|\bMeasure\s*\(|^\s*print\s*\(/m.test(text); }
function stripLead(text) { return String(text).replace(/@xpgpt/gi, "").replace(/bada\s*xp\s*gpt\s*(?:で|に|、|,|:|：)?/i, "").trim(); }
function historyTable(rows) {
  return { type: "table", header: ["世代", "損失", "語彙", "規則", "検証済", "地平線の先", "却下", "新しい語", "増幅率 (ゲート / 語)"],
    rows: rows.map(function (r) { return [r.gen + (r.past ? " ✦" : ""), isFinite(r.loss) ? r.loss.toFixed(3) : "—", r.vocab, r.rules, r.verified + "/" + r.samples, r.horizon, r.rejected + r.incomplete, r.word || "—", r.ampText]; }) };
}
function help() {
  return "【Bada XP GPT】量子 Bada の処理系 + GPT + リバイザの自己改訂\n" +
    "・Bada のソースをそのまま送る → インタプリタとコンパイル版 (バイトコード VM) の両方で実行し、出力と台帳の跡が一致するかを検査\n" +
    "・「@xpgpt emit <ソース>」→ バイトコードと OpenQASM 3\n" +
    "・「シンギュラリティ 8」→ 自己改訂を 8 世代進める(続けて送ると続きから。「シンギュラリティ リセット」で最初から)\n" +
    "・「@xpgpt 生成」→ いまの GPT に Bada のプログラムを 1 本書かせて実行\n" +
    "・「@xpgpt 文法」→ リバイザが刻んだ規則の一覧\n" +
    "止めるまで走らせる暴走モードは 🌀 特異点 の画面にあります。量子計算はシミュレーションです。";
}
function runSystem(text, ctx) {
  var q = stripLead(text), m;
  if (/シンギュラリティ|singularity|特異点|暴走|自己改訂/i.test(q)) {
    var reset = /リセット|reset|最初から/i.test(q), u = getUniverse(reset);
    m = /(\d+)/.exec(q);
    var n = Math.max(1, Math.min(24, m ? parseInt(m[1], 10) : 6));       /* chat からは 1 回 24 世代まで */
    var rows = u.run(n), s = u.summary();
    return { text: "【シンギュラリティ】" + (reset ? "最初から " : "") + n + " 世代進めました (通算 " + s.gens + " 世代)。\n" +
        "状態: " + s.state + "\n" +
        "増幅率: 1 語 = " + s.ampText + " ゲート / 検証の地平線 " + s.horizon + " ゲート" + (s.horizonGen ? " → 第 " + s.horizonGen + " 世代で超えました (表の ✦)" : " (未到達)") + "\n" +
        "GPT の損失: " + s.loss0.toFixed(3) + " → " + s.loss.toFixed(3) + " nat / トークン (語彙 " + s.vocab + "、規則 " + s.rules + ")\n" +
        "最新の規則: " + (rows[rows.length - 1].wordSrc || "(今回は追加なし)") + "\n" +
        "これはサンドボックスの中で増幅率が伸びる輪で、知能の爆発ではありません。地平線の先のプログラムは実行しきれず、未検証のままコーパスに入ります。",
      gui: historyTable(u.history.slice(-Math.max(n, 8))), xpgpt: { mode: "singularity", rows: rows, summary: s } };
  }
  if (/^(生成|generate|書いて)/i.test(q)) {
    var uu = getUniverse(false);
    if (!uu.gen) uu.step();
    var gen = uu.gpt.generate(uu.grammar, { maxLen: uu.maxLen, minLen: uu.minLen, bias: uu.bias(), prompt: HEADER, rng: ctx && ctx.rng ? ctx.rng : uu.rng }), src = gen.tokens.join(" ");
    var res = gen.complete ? uu.inspect(gen.tokens) : { status: "incomplete" };
    return { text: "【GPT が書いた Bada (" + uu.gen + " 世代目の文法)】\n" + src + "\n判定: " + res.status + (res.why ? " — " + res.why : "") +
        "\n文法マスクで落としたトークン " + gen.masked + " 個、そのうち位相コアの後に生き返ったもの " + gen.zeroBroken + " 個、|ψ|²−a の最大 " + gen.maxdiff.toExponential(2),
      gui: { type: "code", text: uu.prelude + src.replace(/ (?=(?:[HXZST]|CNOT|Measure|w\d+) )/g, "\n") }, xpgpt: { mode: "generate", gen: gen, result: res } };
  }
  if (/^(文法|grammar|規則|rules)/i.test(q)) {
    var ug = getUniverse(false), facts = ug.grammar.facts();
    return { text: "【リバイザの文法台帳】" + facts.length + " 個の規則 (追記のみ・後勝ち)。" + (facts.length ? "" : "まだ空です。「シンギュラリティ 6」で育ちます。"),
      gui: { type: "table", header: ["名前", "head", "型", "表示", "ゲート数"], rows: facts.slice(-30).map(function (f) { return [f[1], f[2], f[3].join(" "), f[4], ug.words[f[1]] ? bigStr(ug.words[f[1]].amp) : ""]; }) },
      xpgpt: { mode: "grammar", facts: facts } };
  }
  var emit = /^emit\b/i.test(q);
  if (emit) q = q.replace(/^emit\s*/i, "");
  if (/^(例|example|デモ|demo)/i.test(q)) q = EXAMPLE;
  if (!looksLikeSource(q)) return { text: help(), gui: { type: "code", text: EXAMPLE }, xpgpt: { mode: "help" } };
  var c = certify(q, { seed: 7 });
  if (!c.run.ok) return { text: "【Bada XP GPT】エラー (" + c.run.kind + "): " + c.run.error + (c.same ? "\nコンパイル版も同じ所で止まりました。" : ""), gui: { type: "code", text: q }, xpgpt: { mode: "run", cert: c } };
  var rules = c.run.ledger.filter(function (f) { return f[0] === "rule"; }).length;
  var head = "【Bada XP GPT】インタプリタ = コンパイル版: " + (c.same ? "一致 ✓ (出力と台帳の跡)" : "不一致 ✗") +
    " / 量子命令 " + c.run.usedGates + " / 台帳 " + c.run.ledger.length + " 件" + (rules ? " (うちリバイザの規則 " + rules + ")" : "") + "\n";
  if (emit) return { text: head + "バイトコードと OpenQASM 3 を出しました。", gui: { type: "code", text: disassemble(c.build.program) + "\n\n// ---- OpenQASM 3 ----\n" + toQasm(c.build.rt) }, xpgpt: { mode: "emit", cert: c } };
  return { text: head + (c.run.out.length ? c.run.out.join("\n") : "(出力なし)"),
    gui: { type: "table", header: ["#", "事実", "内容"], rows: c.run.ledger.slice(-12).map(function (f, i) { return [i + 1, f[0], f.slice(1).map(fmt).join("  ")]; }) },
    xpgpt: { mode: "run", cert: c } };
}

B.xpgpt = { lex: lex, parse: parse, Grammar: Grammar, prefixStatus: prefixStatus, Runtime: Runtime, interpret: interpret, compile: compile, execute: execute,
  disassemble: disassemble, toQasm: toQasm, run: runSource, certify: certify, cognitive: cognitive, softmax: softmaxOf, entropy: entropyOf, fmt: fmt,
  Gpt: Gpt, Singularity: Singularity, universe: getUniverse, example: EXAMPLE, builtins: BUILTINS, baseVocab: BASE_VOCAB, bigStr: bigStr, BadaError: BadaError };

var sys = { id: "xpgpt", icon: "🌀", name: "Bada XP GPT", dir: "bada_gui_gpt",
  kw: ["bada xp gpt", "xp gpt", "xpgpt", "シンギュラリティ", "singularity", "特異点", "暴走", "リバイザ", "reviser", "コンパイラ", "インタープリタ", "インタプリタ", "自己改訂"],
  boost: function (text) { return looksLikeSource(text) ? 30 : 0; },         /* Bada のソースの形をした文はここへ */
  metaphor: { vehicle: ["渦", "ウロボロス"], tenor: "自分の文法を書き換えながら自分で学び直す GPT (量子 Bada の処理系つき)", ground: "尾をくわえた蛇のように、出力が次の入力になり、輪は回るたびに太くなる" },
  example: "シンギュラリティ 8",
  run: runSystem };
B.mostik.systems.push(sys);
B.mostik.byId.xpgpt = sys;
B.mostik.peers.push("xpgpt");
})(typeof globalThis !== "undefined" ? globalThis : this);
