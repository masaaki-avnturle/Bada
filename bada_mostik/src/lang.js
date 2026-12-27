/* BadaMostik — Bada 言語 (bada_ruby の Bada::Lang) の、全部の文法の処理系
 *
 * bada_ruby/lib/bada/lang/ の lexer.rb・parser.rb・interpreter.rb・kernel.rb・dialect.rb・reviser.rb・llm.rb を、JavaScript に移したもの。
 * badalang.js (PenroseStudio 用の、小さな処理系) が扱わなかった文法を、ここで扱う:
 *   配列 [a, b]・範囲 [a..b]・辞書 {k: v}・添字 x[i]・arr / has / let 型 名・loop x in … -> / … end・無名関数 def(x) … end・
 *   指令オブジェクト (<- 代入・-< 分岐・>- 合流)・library の合成・方言 (予約語の言い換え・組み込みの追加・系譜)・版の台帳 (Chat.version など)
 * これで、bada_ruby/bada/app/ のアプリ 11 本と、bada/std/・bada/lib/ のライブラリを、原本のまま読んで実行する。
 *
 * 原本と違うところ (正直な但し書きは LIMITS にもある):
 *   - 外部の言語 (import "ruby:…" "python:…" "c:…"・Ruby.eval・Python.call・C.call) は、呼べない。ブラウザーに Ruby・Python・C は無い。
 *     よく使う数学の関数だけ、JavaScript の代役を置いた (FOREIGN)。代役が無いもの (Ruby.eval・getenv など) は、その行でエラーにして止める。
 *   - Chat.llm は、原本では API の鍵があると外の AI に問い合わせる。ここでは通信しない。いつも、鍵が無いときと同じ、手元の OmegaChat の答えになる。版の台帳は、名前の表を動かすだけ。
 *   - write_file は、ディスクに書かない。実行結果の files に入るだけ。
 *   - 整数は、JavaScript の数 (2^53 まで正確)。Ruby の、桁数に限りのない整数ではない。
 *   - 原本は、種を決めない乱数を使う (Info.render・Chat.generate)。ここでは、種を決める (opts.seed。既定 1)。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  function req(g, p) { return global[g] || (typeof require === "function" && typeof module !== "undefined" ? require(p) : null); }
  var Y = req("BadaMostikYamaguchi", "./yamaguchi.js"), NN = req("BadaMostikNN", "./nn.js"), Prover = req("BadaMostikProver", "./prover.js"), Penrose = req("BadaMostikPenrose", "./penrose.js");

  /* ── 原本の .bada (配布版では埋め込んだ文字列、Node ではファイル)。書き換えずに読む ── */
  function source(path) {
    if (global.BADA_LANG_SRC) return Object.prototype.hasOwnProperty.call(global.BADA_LANG_SRC, path) ? global.BADA_LANG_SRC[path] : null;
    if (typeof require === "function" && typeof module !== "undefined") { if (!/^(app|std|lib)\/[\w]+\.bada$/.test(path)) return null; try { return require("fs").readFileSync(require("path").join(__dirname, "..", "..", "bada_ruby", "bada", path), "utf8"); } catch (e) { return null; } }
    return null;
  }
  var APPS = [
    { id: "directive", file: "app/directive.bada", title: "指令オブジェクト (<- 代入・-< 分岐・>- 合流)" },
    { id: "syntax", file: "app/syntax.bada", title: "文法の見本 (配列・辞書・loop・範囲)" },
    { id: "consciousness", file: "app/consciousness.bada", title: "意識の模型 (微小管の配列の Verilog を作る)" },
    { id: "genai", file: "app/genai_fpga.bada", title: "回路の生成 (FPGA 用の Verilog と、その Bada のソースを作る)" },
    { id: "evolve", file: "app/self_evolve.bada", title: "自己進化 (世代ごとに、回路とソースを作り直す)" },
    { id: "llm", file: "app/llm_versions.bada", title: "版の台帳 (名前の表を上げ下げする。外の AI は呼ばない)" },
    { id: "gpt", file: "app/multigpt.bada", title: "MultiGPT (依頼の種類を見分けて、雛形で応える)" },
    { id: "native", file: "app/native_engine.bada", title: "Bada だけで書いたエンジン (std/ のライブラリ)" },
    { id: "engine", file: "app/unknown_engine.bada", title: "未知エンジンのアプリ本体" },
    { id: "foreign", file: "app/foreign.bada", title: "外部の言語のライブラリ (代役が無い行で止まる)" },
    { id: "directive_foreign", file: "app/directive_foreign.bada", title: "外部の関数 × 指令オブジェクト (JavaScript の代役で動く)" }
  ];

  /* ── 値: 整数は JavaScript の数、実数は Fl、nil は null。配列は配列、辞書は BHash、指令は Directive ── */
  function Fl(v) { this.v = v; }
  function F(v) { return new Fl(v); }
  function isF(x) { return x instanceof Fl; }
  function isN(x) { return typeof x === "number" || x instanceof Fl; }
  function nv(x) { return x instanceof Fl ? x.v : x; }
  function BHash() { this.m = new Map(); }
  function keyId(k) { return typeof k === "string" ? "s" + k : typeof k === "number" ? "i" + k : k instanceof Fl ? "f" + k.v : k == null ? "nil" : typeof k === "boolean" ? "b" + k : "o" + display(k); }
  BHash.prototype.set = function (k, v) { this.m.set(keyId(k), [k, v]); return this; };
  BHash.prototype.get = function (k) { var e = this.m.get(keyId(k)); return e ? e[1] : null; };
  BHash.prototype.pairs = function () { return Array.from(this.m.values()); };
  function Directive(lanes) { this.lanes = lanes; }
  function Fn(name, params, body, closure) { this.name = name; this.params = params; this.body = body; this.closure = closure; }
  function NativeFn(fn, name) { this.fn = fn; this.name = name; }
  function callable(v) { return v instanceof Fn || v instanceof NativeFn; }
  function truthy(v) { return !(v == null || v === false); }
  function toI(x) { if (typeof x === "number") return x; if (x instanceof Fl) { if (!isFinite(x.v)) throw new Error("Bada: 無限大・NaN は、整数にできません"); return Math.trunc(x.v); } if (typeof x === "string") { var m = x.match(/^\s*[-+]?\d+/); return m ? parseInt(m[0], 10) : 0; } if (x == null) return 0; throw new Error("Bada: 整数にできない値です"); }
  // C の %.6g
  function g6(v) {
    if (v === 0) return "0"; var ex = v.toExponential(5).split("e"), e = Number(ex[1]);
    if (e < -4 || e >= 6) return String(Number(ex[0])).replace(/^(-?\d)$/, "$1") + "e" + (e < 0 ? "-" : "+") + (Math.abs(e) < 10 ? "0" : "") + Math.abs(e);
    var s = NN.fx(v, 5 - e); return s.indexOf(".") >= 0 ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
  }
  function formatFloat(f) { if (!isFinite(f)) return f !== f ? "NaN" : f > 0 ? "Infinity" : "-Infinity"; var r = roundAway(f); return f === r && Math.abs(f) < 1e15 ? String(r === 0 ? 0 : r) : g6(f); }
  function roundAway(x) { var r = Math.round(Math.abs(x)); return x < 0 ? -r : r; }
  function display(v) {
    if (v instanceof Fl) return formatFloat(v.v);
    if (Array.isArray(v)) return "[" + v.map(display).join(", ") + "]";
    if (v instanceof BHash) return "{" + v.pairs().map(function (p) { return display(p[0]) + ": " + display(p[1]); }).join(", ") + "}";
    if (v instanceof Directive) return "<| " + v.lanes.map(display).join(", ") + " |>";
    if (v == null) return "nil";
    if (v instanceof NativeFn) return "<fn " + v.name + ">";
    if (v instanceof Fn) return "<fn " + (v.name || "無名") + ">";
    return String(v);
  }
  function equal(a, b) {
    if (isN(a) && isN(b)) return nv(a) === nv(b);
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every(function (x, i) { return equal(x, b[i]); });
    if (a instanceof BHash && b instanceof BHash) { var pa = a.pairs(); return pa.length === b.m.size && pa.every(function (p) { return b.m.has(keyId(p[0])) && equal(p[1], b.get(p[0])); }); }
    return a === b;
  }

  /* ── 字句 (lexer.rb) ── */
  var KEYWORDS = "let def end if elsif else while return print import library true false and or not nil arr has loop in".split(" ");
  function baseKeywordMap() { var h = {}; KEYWORDS.forEach(function (k) { h[k] = k; }); return h; }
  var MULTI = { "<-": "larrow", "-<": "integ", ">-": "rarrow", "==": "eq", "!=": "neq", "<=": "le", ">=": "ge", "::": "colcol", "..": "dotdot", "->": "arrow" };
  var SINGLE = { "+": "plus", "-": "minus", "*": "star", "/": "slash", "(": "lparen", ")": "rparen", "[": "lbracket", "]": "rbracket", "{": "lbrace", "}": "rbrace", ":": "colon", ",": "comma", ".": "dot", "=": "assign", "<": "lt", ">": "gt" };
  function lex(src, kw) {
    var s = Array.from(String(src)), i = 0, line = 1, toks = []; kw = kw || baseKeywordMap();
    function digit(c) { return c != null && c >= "0" && c <= "9"; }
    function idStart(c) { return /[A-Za-z_]/.test(c) || c.codePointAt(0) >= 0x80; }
    function idChar(c) { return /[A-Za-z0-9_]/.test(c) || c.codePointAt(0) >= 0x80; }
    function push(t, v) { toks.push({ t: t, v: v, line: line }); }
    while (i < s.length) {
      var c = s[i];
      if (c === "#") { while (i < s.length && s[i] !== "\n") i++; }
      else if (c === "\n") { push("newline", "\n"); line++; i++; }
      else if (c === " " || c === "\t" || c === "\r") i++;
      else if (c === '"') {
        i++; var buf = "";
        while (i < s.length && s[i] !== '"') { if (s[i] === "\\") { i++; var e = s[i]; buf += e === "n" ? "\n" : e === "t" ? "\t" : e == null ? "" : e; } else buf += s[i]; i++; }
        i++; push("string", buf);
      } else if (digit(c)) {
        var nb = "", fl = false;
        while (i < s.length && digit(s[i])) nb += s[i++];
        if (i < s.length && s[i] === "." && digit(s[i + 1])) { fl = true; nb += s[i++]; while (i < s.length && digit(s[i])) nb += s[i++]; }
        if (i < s.length && (s[i] === "e" || s[i] === "E") && (digit(s[i + 1]) || s[i + 1] === "+" || s[i + 1] === "-")) {
          nb += s[i++]; if (s[i] === "+" || s[i] === "-") nb += s[i++]; while (i < s.length && digit(s[i])) nb += s[i++];
          push("number", F(parseFloat(nb) || 0));
        } else push("number", fl ? F(Number(nb)) : Number(nb));
      } else if (idStart(c)) {
        var ib = ""; while (i < s.length && idChar(s[i])) ib += s[i++];
        if (Object.prototype.hasOwnProperty.call(kw, ib)) push(kw[ib], ib); else push("ident", ib);
      } else {
        var two = c + (s[i + 1] == null ? "" : s[i + 1]);
        if (Object.prototype.hasOwnProperty.call(MULTI, two)) { push(MULTI[two], two); i += 2; }
        else if (Object.prototype.hasOwnProperty.call(SINGLE, c)) { push(SINGLE[c], c); i++; }
        else throw new Error("Bada lex error: unexpected " + JSON.stringify(c) + " on line " + line);
      }
    }
    push("eof", null); return toks;
  }

  /* ── 構文 (parser.rb) ── */
  function parse(src, kw) {
    var toks = lex(src, kw), p = 0;
    function kind() { return toks[p].t; }
    function at(t) { return toks[p].t === t; }
    function adv() { return toks[p++]; }
    function accept(t) { return at(t) ? adv() : null; }
    function expect(t) { if (at(t)) return adv(); throw new Error("Bada parse error: expected " + t + ", got " + kind() + " (" + JSON.stringify(toks[p].v) + ") line " + toks[p].line); }
    function nls() { while (at("newline")) p++; }
    function endOfStmt() { return at("newline") || at("eof") || at("end"); }
    function block(stops) { var st = []; nls(); while (stops.indexOf(kind()) < 0 && !at("eof")) { st.push(statement()); nls(); } return st; }
    function binder() { if (at("assign") || at("larrow")) return adv(); throw new Error("Bada parse error: expected '=' or '<-', got " + kind() + " line " + toks[p].line); }
    function params() { expect("lparen"); var ps = []; while (!at("rparen")) { ps.push(expect("ident").v); if (!accept("comma")) break; } expect("rparen"); return ps; }
    function parseDef() { adv(); var name = expect("ident").v, ps = params(), body = block(["end"]); expect("end"); return { n: "Def", name: name, params: ps, body: body }; }
    function statement() {
      var line = toks[p].line, k = kind(), s;
      if (k === "let") { adv(); var first = expect("ident").v, type = null, name = first; if (at("ident")) { type = first; name = adv().v; } binder(); s = { n: "Decl", type: type, name: name, expr: expression() }; }
      else if (k === "arr" || k === "has") { adv(); var dn = expect("ident").v; binder(); s = { n: "Decl", type: k, name: dn, expr: expression() }; }
      else if (k === "loop") { adv(); var v = expect("ident").v; expect("in"); var iter = expression(), body; if (accept("arrow")) body = [statement()]; else { body = block(["end"]); expect("end"); } s = { n: "Loop", v: v, iter: iter, body: body }; }
      else if (k === "def") s = parseDef();
      else if (k === "library") { adv(); var ln = expect("ident").v, defs = []; nls(); while (!at("end")) { if (!at("def")) throw new Error("Bada parse error: expected def, got " + kind() + " (" + JSON.stringify(toks[p].v) + ") line " + toks[p].line); defs.push(parseDef()); nls(); } expect("end"); s = { n: "Library", name: ln, defs: defs }; }
      else if (k === "if") {
        adv(); var cond = expression(), tb = block(["elsif", "else", "end"]), elsifs = [], eb = null;
        while (at("elsif")) { adv(); var c = expression(); elsifs.push([c, block(["elsif", "else", "end"])]); }
        if (accept("else")) eb = block(["end"]); expect("end"); s = { n: "If", cond: cond, tb: tb, elsifs: elsifs, eb: eb };
      }
      else if (k === "while") { adv(); var wc = expression(), wb = block(["end"]); expect("end"); s = { n: "While", cond: wc, body: wb }; }
      else if (k === "return") { adv(); s = { n: "Return", expr: endOfStmt() ? null : expression() }; }
      else if (k === "print") { adv(); s = { n: "Print", expr: expression() }; }
      else if (k === "import") { adv(); s = { n: "Import", path: expect("string").v }; }
      else { var e = expression(); if (e.n === "Ident" && at("assign")) { adv(); s = { n: "Assign", name: e.name, expr: expression() }; } else s = { n: "ExprStmt", expr: e }; }
      s.line = line; return s;
    }
    function expression() { return parseOr(); }
    function level(next, types) { return function () { var l = next(); while (types.indexOf(kind()) >= 0) { var t = adv(); l = { n: "Binary", op: t.t, l: l, r: next(), line: t.line }; } return l; }; }
    function parseUnary() { if (at("not") || at("minus")) { var t = adv(); return { n: "Unary", op: t.t, expr: parseUnary(), line: t.line }; } return parsePostfix(); }
    var parseMul = level(parseUnary, ["star", "slash"]), parseAdd = level(parseMul, ["plus", "minus"]), parseBada = level(parseAdd, ["larrow", "integ", "rarrow"]),
      parseCmp = level(parseBada, ["lt", "le", "gt", "ge"]), parseEq = level(parseCmp, ["eq", "neq"]), parseAnd = level(parseEq, ["and"]), parseOr = level(parseAnd, ["or"]);
    function args() { expect("lparen"); nls(); var a = []; while (!at("rparen")) { a.push(expression()); nls(); if (!accept("comma")) break; nls(); } expect("rparen"); return a; }
    function parsePostfix() {
      var e = parsePrimary();
      for (;;) {
        var line = toks[p].line;
        if (accept("dot")) e = { n: "Member", obj: e, name: expect("ident").v, line: line };
        else if (at("lparen")) e = { n: "Call", callee: e, args: args(), line: line };
        else if (at("lbracket")) { adv(); var a = expression(), idx = accept("dotdot") ? { n: "Range", from: a, to: expression() } : a; expect("rbracket"); e = { n: "Index", obj: e, index: idx, line: line }; }
        else break;
      }
      return e;
    }
    function hashKey() { if (at("ident") || at("string")) return { n: "Lit", v: adv().v }; if (at("number")) return { n: "Lit", v: adv().v }; return expression(); }
    function parsePrimary() {
      var t = toks[p], k = t.t;
      if (k === "def") { adv(); var ps = params(), body = block(["end"]); expect("end"); return { n: "Lambda", params: ps, body: body }; }
      if (k === "number" || k === "string") { adv(); return { n: "Lit", v: t.v }; }
      if (k === "true") { adv(); return { n: "Lit", v: true }; }
      if (k === "false") { adv(); return { n: "Lit", v: false }; }
      if (k === "nil") { adv(); return { n: "Lit", v: null }; }
      if (k === "ident") { adv(); return { n: "Ident", name: t.v, line: t.line }; }
      if (k === "lparen") { adv(); var e = expression(); expect("rparen"); return e; }
      if (k === "lbracket") {
        adv(); nls(); if (at("rbracket")) { adv(); return { n: "List", elems: [] }; }
        var first = expression();
        if (accept("dotdot")) { var to = expression(); nls(); expect("rbracket"); return { n: "Range", from: first, to: to }; }
        var elems = [first]; nls();
        while (accept("comma")) { nls(); if (at("rbracket")) break; elems.push(expression()); nls(); }
        expect("rbracket"); return { n: "List", elems: elems };
      }
      if (k === "lbrace") {
        adv(); nls(); var pairs = [];
        while (!at("rbrace")) { var hk = hashKey(); expect("colon"); pairs.push([hk, expression()]); nls(); if (!accept("comma")) break; nls(); }
        expect("rbrace"); return { n: "Hash", pairs: pairs };
      }
      throw new Error("Bada parse error: unexpected " + k + " (" + JSON.stringify(t.v) + ") line " + t.line);
    }
    var stmts = []; nls(); while (!at("eof")) { stmts.push(statement()); nls(); }
    return stmts;
  }

  /* ── 環境 (interpreter.rb の Env) ── */
  function Env(parent) { this.vars = new Map(); this.parent = parent || null; }
  Env.prototype.define = function (n, v) { this.vars.set(n, v); };
  Env.prototype.set = function (n, v) { for (var e = this; e; e = e.parent) if (e.vars.has(n)) { e.vars.set(n, v); return v; } this.vars.set(n, v); return v; };
  Env.prototype.find = function (n) { for (var e = this; e; e = e.parent) if (e.vars.has(n)) return e; return null; };

  /* ── 外部の言語の、JavaScript の代役。ここに無いものは、呼べない ── */
  function fact(n) { n = toI(n); if (n < 0) throw new Error("factorial() not defined for negative values"); var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
  function gcd(a, b) { a = Math.abs(toI(a)); b = Math.abs(toI(b)); while (b) { var t = a % b; a = b; b = t; } return a; }
  function tgamma(x) { return x > 0 && x === Math.floor(x) && x <= 171 ? fact(x - 1) : Y.gamma(x); }
  function f1(fn) { return function (x) { return F(fn(nv(x))); }; }
  function f2(fn) { return function (a, b) { return F(fn(nv(a), nv(b))); }; }
  var MATHF = { sqrt: f1(Math.sqrt), cbrt: f1(Math.cbrt), exp: f1(Math.exp), log: f1(Math.log), log2: f1(Math.log2), log10: f1(Math.log10), sin: f1(Math.sin), cos: f1(Math.cos), tan: f1(Math.tan), atan: f1(Math.atan), sinh: f1(Math.sinh), cosh: f1(Math.cosh), tanh: f1(Math.tanh), hypot: f2(Math.hypot), atan2: f2(Math.atan2), pow: f2(Math.pow) };
  function withMath(extra) { var o = {}; Object.keys(MATHF).forEach(function (k) { o[k] = MATHF[k]; }); Object.keys(extra).forEach(function (k) { o[k] = extra[k]; }); return o; }
  function plain(v) { return v instanceof Fl ? v.v : Array.isArray(v) ? v.map(plain) : v instanceof Directive ? v.lanes.map(plain) : v; }
  var FOREIGN = {
    "ruby:Math": withMath({ gamma: f1(tgamma) }),
    "ruby:JSON": { generate: function (v) { return JSON.stringify(plain(v)); } },
    "python:math": withMath({ gcd: function (a, b) { return gcd(a, b); }, factorial: function (n) { return fact(n); }, floor: function (x) { return Math.floor(nv(x)); }, ceil: function (x) { return Math.ceil(nv(x)); }, fabs: f1(Math.abs), gamma: f1(tgamma),
      isclose: function (a, b, kw) { var rel = kw && kw.rel_tol != null ? nv(kw.rel_tol) : 1e-9, abs = kw && kw.abs_tol != null ? nv(kw.abs_tol) : 0; a = nv(a); b = nv(b); return a === b || Math.abs(a - b) <= Math.max(rel * Math.max(Math.abs(a), Math.abs(b)), abs); } }),
    "python:statistics": { mean: function (xs) { if (!Array.isArray(xs) || !xs.length) throw new Error("mean requires at least one data point"); var ints = xs.every(function (x) { return typeof x === "number"; }), s = NN.ksum(xs.map(nv)), m = s / xs.length; return ints && s % xs.length === 0 ? m : F(m); } },
    "c:m": withMath({ tgamma: f1(tgamma), fabs: f1(Math.abs), floor: f1(Math.floor), ceil: f1(Math.ceil) })
  };
  var FOREIGN_NOTE = "外部の言語は呼べません (ブラウザーに Ruby・Python・C は無い)。JavaScript の代役があるのは: " + Object.keys(FOREIGN).map(function (k) { return k + " (" + Object.keys(FOREIGN[k]).join("・") + ")"; }).join(" / ") + " / C.call の strlen・abs";
  function foreignBridge(scheme, target, used) {
    var key = scheme + ":" + target, table = FOREIGN[key];
    if (!table) throw new Error("Bada: 外部ライブラリ " + key + " は、BadaMostik では使えません。" + FOREIGN_NOTE);
    return function (method, args) { if (!Object.prototype.hasOwnProperty.call(table, method)) throw new Error("Bada: " + key + " の " + method + " は、BadaMostik では使えません。" + FOREIGN_NOTE); if (used.indexOf(key + "." + method) < 0) used.push(key + "." + method); return table[method].apply(null, args.map(function (a) { return a instanceof Directive ? a.lanes : a; })); };
  }
  function defaultAlias(target) { var b = target.split(/::|\./).pop(); return b.charAt(0).toUpperCase() + b.slice(1); }

  /* ── 版の台帳 (llm.rb)。名前の表を動かすだけで、外の AI は呼ばない。表の中身は、原本のまま ── */
  var LADDER = [
    { id: "claude-fable-5", label: "Fable 5", model: "claude-fable-5", note: "最上位（最も高性能）" },
    { id: "mythos", label: "ムートス", model: "claude-opus-4-8", note: "既定・Opus 4.8 と同等（Project Glasswing）" },
    { id: "claude-opus-4-7", label: "Opus 4.7", model: "claude-opus-4-7", note: "前世代" },
    { id: "claude-opus-4-6", label: "Opus 4.6", model: "claude-opus-4-6", note: "前々世代" },
    { id: "claude-sonnet-4-6", label: "Sonnet 4.6", model: "claude-sonnet-4-6", note: "軽量・高速" },
    { id: "claude-haiku-4-5", label: "Haiku 4.5", model: "claude-haiku-4-5", note: "最小・最速" },
    { id: "local", label: "OmegaChat 分派", model: null, note: "ローカル（鍵不要）" }
  ];
  function Ladder() { this.reset(); }
  Ladder.prototype.reset = function () { this.i = 1; this.history = [LADDER[1].id]; return LADDER[1]; };
  Ladder.prototype.current = function () { return LADDER[this.i]; };
  Ladder.prototype.move = function (d) { this.i = Math.max(0, Math.min(LADDER.length - 1, this.i + d)); return this.record(); };
  Ladder.prototype.record = function () { var id = LADDER[this.i].id; if (this.history[this.history.length - 1] !== id) this.history.push(id); return LADDER[this.i]; };
  Ladder.prototype.use = function (key) { key = String(key); var i = LADDER.findIndex(function (e) { return e.id === key || e.label.toLowerCase() === key.toLowerCase(); }); if (i < 0) i = LADDER.findIndex(function (e) { return e.model === key; }); if (i < 0) return null; this.i = i; return this.record(); };

  /* ── 方言 (dialect.rb・reviser.rb) ── */
  function Dialect(name, parent) {
    this.name = name; this.parent = parent || null; this.keywordMap = parent ? Object.assign({}, parent.keywordMap) : baseKeywordMap();
    this.builtins = parent ? Object.assign({}, parent.builtins) : {}; this.preludeParts = parent ? parent.preludeParts.slice() : []; this.foreign = parent ? parent.foreign.slice() : [];
    this.revisions = parent ? parent.revisions.slice() : []; this.children = []; if (parent) parent.children.push(this);
  }
  Dialect.prototype.aliasKeyword = function (surface, role) { this.keywordMap[surface] = role; this.revisions.push("alias " + surface + " -> " + role); return this; };
  Dialect.prototype.renameKeyword = function (role, surface) { var km = this.keywordMap; Object.keys(km).forEach(function (k) { if (km[k] === role) delete km[k]; }); km[surface] = role; this.revisions.push("rename " + role + " => " + surface); return this; };
  Dialect.prototype.addBuiltin = function (name, fn) { this.builtins[name] = fn; this.revisions.push("builtin " + name); return this; };
  Dialect.prototype.addPrelude = function (src) { this.preludeParts.push(src); this.revisions.push("prelude(+" + (src === "" ? 0 : src.replace(/\n$/, "").split("\n").length) + " lines)"); return this; };
  Dialect.prototype.addForeign = function (scheme, target, alias) { this.foreign.push([scheme, target, alias || defaultAlias(target)]); this.revisions.push("foreign " + scheme + ":" + target + " as " + (alias || defaultAlias(target))); return this; };
  Dialect.prototype.note = function (text) { this.revisions.push(String(text)); return this; };
  Dialect.prototype.fullPrelude = function () { return this.preludeParts.join("\n"); };
  function bytes(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  Dialect.prototype.signature = function () {
    var km = this.keywordMap, kws = Object.keys(km).sort(function (a, b) { return bytes(a, b) || bytes(km[a], km[b]); }).map(function (s) { return s + ":" + km[s]; }).join(","),
      frn = this.foreign.map(function (f) { return f[0] + ":" + f[1] + ">" + f[2]; }).sort(bytes).join(",");
    return this.name + "|" + kws + "|" + Object.keys(this.builtins).sort(bytes).join(",") + "|" + frn;
  };
  Dialect.prototype.invariant = function () { return Y.invariant(this.signature()).invariant; };
  Dialect.prototype.lineage = function () { var c = []; for (var d = this; d; d = d.parent) c.unshift(d); return c; };
  Dialect.prototype.descendants = function () { var o = []; this.children.forEach(function (c) { o.push(c); o = o.concat(c.descendants()); }); return o; };
  Dialect.prototype.renderTree = function (indent) { indent = indent || 0; var line = new Array(indent + 1).join("  ") + "● " + this.name + "  (Ξ=" + NN.fx(this.invariant(), 4) + ")"; return [line].concat(this.children.map(function (c) { return c.renderTree(indent + 1); })).join("\n"); };
  Dialect.prototype.surfaceFor = function (role) { var km = this.keywordMap, k = Object.keys(km).filter(function (s) { return km[s] === role; }); return k.length ? k[0] : null; };
  Dialect.prototype.diffFromParent = function () { if (!this.parent) return []; var pr = this.parent.revisions.slice(), out = []; this.revisions.forEach(function (r) { if (pr.indexOf(r) < 0) out.push(r); }); return out; };
  // 方言を分ける。revise(d) の中で、d.rename(役, 新しい語)・d.keyword(語, 役)・d.builtin(名, fn)・d.prelude(ソース)・d.ruby / d.python / d.c(対象, 別名)・d.note(文) を呼ぶ
  function fork(name, parent, revise) {
    var child = new Dialect(name, parent);
    if (revise) revise({ keyword: function (s, r) { child.aliasKeyword(s, r); }, rename: function (r, s) { child.renameKeyword(r, s); }, builtin: function (n, fn) { child.addBuiltin(n, fn); }, prelude: function (s) { child.addPrelude(s); },
      ruby: function (t, a) { child.addForeign("ruby", t, a); }, python: function (t, a) { child.addForeign("python", t, a); }, c: function (t, a) { child.addForeign("c", t, a); }, note: function (t) { child.note(t); } });
    return child;
  }

  /* ── 実行 (interpreter.rb・kernel.rb) ──
   * run(src, opts) → { ok, out: [print した値], text (puts と同じ形につないだ出力), files: { 名: 中身 } (write_file の行き先), value, steps, foreignUsed: [使った代役], error }
   * opts: { load(path) (既定は原本の bada/), dialect, seed (既定 1), maxSteps (既定 2e7), files (read_file の元), modules: { 名: { 関数 } }, natives: { 名: fn } } */
  function run(src, opts) {
    opts = opts || {}; var seed = opts.seed == null ? 1 : opts.seed, max = opts.maxSteps || 2e7, steps = 0, out = [], files = Object.assign({}, opts.files || {}), foreignUsed = [];
    var glob = new Env(), natives = {}, modules = {}, load = opts.load || source, chat = null, ladder = new Ladder(), RET = {};
    function reg(mod, fns) { modules[mod] = modules[mod] || {}; Object.keys(fns).forEach(function (k) { modules[mod][k] = fns[k]; }); }
    function printValue(v) { out.push(display(v)); return v; }
    function num(x, what) { if (!isN(x)) throw new Error("Bada: " + what + " には、数が要ります (" + display(x) + ")"); return nv(x); }
    function S(x) { return x == null ? "" : typeof x === "string" ? x : display(x); }
    function math1(name, fn, dom) { natives[name] = function (x) { var v = num(x, name); if (dom && !dom(v)) throw new Error('Bada: Numerical argument is out of domain - "' + name + '"'); return F(fn(v)); }; }
    function xlx(x) { return x <= 0 ? 0 : x * Math.log(x); }
    function coerce(v) { return isN(v) ? nv(v) : Y.invariant(S(v)).invariant; }
    function fmod(a, b) { var r = a % b; return r !== 0 && (r < 0) !== (b < 0) ? r + b : r; }
    // 組み込みの関数 (kernel.rb の install_globals)
    natives.str = function (x) { return display(x); };
    natives.len = function (x) { return typeof x === "string" ? Array.from(x).length : Array.isArray(x) ? x.length : x instanceof BHash ? x.m.size : 0; };
    natives.round = function (x, n) {
      n = n == null ? 0 : toI(n); var v = num(x, "round");
      if (n === 0) { if (!isFinite(v)) throw new Error("Bada: 無限大・NaN は、丸められません"); return roundAway(v); }
      if (!isF(x)) return n > 0 ? x : roundAway(v / Math.pow(10, -n)) * Math.pow(10, -n);
      if (!isFinite(v) || n >= 15) return F(v);
      var s = Math.pow(10, n), f = roundAway(v * s); if (v > 0) { if ((f + 0.5) / s <= v) f += 1; } else if ((f - 0.5) / s >= v) f -= 1;
      return F(f / s);
    };
    natives.range = function (n) { var a = [], m = toI(n); for (var i = 0; i < m; i++) a.push(i); return a; };
    natives.push = function (arr, x) { if (!Array.isArray(arr)) throw new Error("Bada: push には、配列が要ります"); arr.push(x == null ? null : x); return arr; };
    function at(obj, i) {
      if (Array.isArray(obj)) { var k = toI(i); if (k < 0) k += obj.length; var v = obj[k]; return v === undefined ? null : v; }
      if (typeof obj === "string") { var cs = Array.from(obj), j = toI(i); if (j < 0) j += cs.length; return cs[j] === undefined ? null : cs[j]; }
      if (obj instanceof BHash) return obj.get(toI(i));
      if (obj instanceof Directive) return at(obj.lanes, i);
      throw new Error("Bada: at には、配列か文字列が要ります (" + display(obj) + ")");
    }
    natives.at = at;
    natives.keys = function (h) { return h instanceof BHash ? h.pairs().map(function (p) { return p[0]; }) : []; };
    natives.values = function (h) { return h instanceof BHash ? h.pairs().map(function (p) { return p[1]; }) : []; };
    natives.contains = function (s, sub) { return S(s).indexOf(S(sub)) >= 0; };
    natives.upcase = function (s) { return S(s).toUpperCase(); };
    natives.p = printValue;
    natives.set_at = function (arr, i, v) { if (!Array.isArray(arr)) throw new Error("Bada: set_at には、配列が要ります"); var k = toI(i); if (k < 0) k += arr.length; if (k < 0) throw new Error("Bada: 添字が範囲の外です"); while (arr.length < k) arr.push(null); arr[k] = v == null ? null : v; return arr; };
    natives.fill = function (n, v) { var a = [], m = toI(n); if (m < 0) throw new Error("Bada: fill の個数が負です"); for (var i = 0; i < m; i++) a.push(v == null ? null : v); return a; };
    natives.abs = function (x) { var v = num(x, "abs"); return isF(x) ? F(Math.abs(v)) : Math.abs(v); };
    math1("sqrt", Math.sqrt, function (v) { return !(v < 0); }); math1("log", Math.log, function (v) { return !(v < 0); }); math1("log2", Math.log2, function (v) { return !(v < 0); });
    math1("exp", Math.exp); math1("sin", Math.sin); math1("cos", Math.cos); math1("tan", Math.tan); math1("atan", Math.atan);
    natives.acos = function (x) { return F(Math.acos(Math.max(-1, Math.min(1, num(x, "acos"))))); };
    natives.atan2 = function (y, x) { return F(Math.atan2(num(y, "atan2"), num(x, "atan2"))); };
    natives.write_file = function (path, content) { files[S(path)] = S(content); return true; };          // ディスクには書かない
    natives.read_file = function (path) { return Object.prototype.hasOwnProperty.call(files, S(path)) ? files[S(path)] : null; };
    natives.floor = function (x) { return Math.floor(num(x, "floor")); };
    natives.ceil = function (x) { return Math.ceil(num(x, "ceil")); };
    natives.pow = function (a, b) { var x = num(a, "pow"), y = num(b, "pow"); return !isF(a) && !isF(b) && y >= 0 ? Math.pow(x, y) : F(Math.pow(x, y)); };
    natives.mod = function (a, b) { var x = num(a, "mod"), y = num(b, "mod"); if (!isF(a) && !isF(b)) { if (y === 0) throw new Error("Bada: divided by 0"); return fmod(x, y); } return F(fmod(x, y)); };
    natives.int = function (x) { return toI(x); };
    natives.pi = function () { return F(Math.PI); };
    natives.euler = function () { return F(Math.E); };
    natives.directive = function (v) { return new Directive([v == null ? null : v]); };
    natives.lanes = function (d) { return d instanceof Directive ? d.lanes : [d]; };
    natives.left_act = function (a, b) { return F(Math.abs(Math.PI * coerce(b) * Math.log(Math.abs(coerce(a)) + 1))); };
    natives.right_act = function (a, b) { return F(Math.exp(-xlx(Math.abs(coerce(b)) + 1e-6))); };
    natives.manifold_integral = function (a, b) { var x = Math.abs(coerce(b)) + 2, el = x <= 1 ? 1 : (Math.abs(xlx(x)) < 1e-9 ? 1 : 1 / (xlx(x) * xlx(x))); return F(xlx(x) * el + el); };
    // エンジンの部品 (kernel.rb の install_engine_modules)
    function theChat() { return chat || (chat = new NN.OmegaChat({ seed: seed })); }
    function local(q) { var r = theChat().reply(S(q)); return r.theory.theory + " (Ξ=" + NN.fx(r.questionInvariant, 4) + ")"; }
    function steps1(n) { return n == null ? 1 : toI(n); }
    reg("Chat", {
      ask: local, line: function (q) { return theChat().reply(S(q)).theory.theory; }, equation: function (q) { return theChat().reply(S(q)).equation.equation; }, generate: function (q) { return theChat().reply(S(q)).generatedText.text; },
      llm: local,                                             // 原本は、鍵があると外の AI に聞く。ここでは、いつも手元の答え
      backend: function () { return "local"; }, live: function () { return false; }, codename: function () { return "Bada XP"; },
      version: function () { return ladder.current().label; }, model: function () { return ladder.current().model || "local"; }, versions: function () { return LADDER.map(function (e) { return e.id; }); },
      downgrade: function (n) { return ladder.move(steps1(n)).label; }, upgrade: function (n) { return ladder.move(-steps1(n)).label; }, use: function (v) { var e = ladder.use(S(v)); return e ? e.label : "?"; },
      reset: function () { return ladder.reset().label; }, history: function () { return ladder.history.slice(); }, xi: function (t) { return F(Y.invariant(S(t)).invariant); }
    });
    reg("Manifold", { xi: function (t) { return F(Y.invariant(S(t)).invariant); }, entropy: function (t) { return F(Y.entropy(S(t))); }, perelman: function (t) { return F(Y.invariant(S(t)).manifold_integral); } });
    reg("Entropy", { of: function (t) { return F(Y.entropy(S(t))); } });
    reg("Special", { gamma: function (x) { return F(Y.gamma(num(x, "gamma"))); }, beta: function (p, q) { return F(Y.beta(num(p, "beta"), num(q, "beta"))); }, zeta_gauge: function (p, q, x) { var lx = Math.log(num(x, "zeta_gauge")); return F(Math.abs(lx) < 1e-15 ? Infinity : Y.beta(num(p, "beta"), num(q, "beta")) / lx); } });
    reg("Info", { render: function (q) { return Y.infoRender(S(q), { seed: seed }); } });
    reg("Prover", { render: function (q, n) { return Prover.render(S(q), n == null ? 5 : toI(n)); }, count: function (q, n) { return Prover.imagine(S(q), n == null ? 5 : toI(n)).length; } });
    reg("Basal", { deliberate: function (q, n) { return Prover.deliberateRender(S(q), { seed: 42, count: n == null ? 5 : toI(n) }); }, select: function () { return Prover.select([].slice.call(arguments).map(nv)); } });
    reg("Penrose", { compute: function (d) { return Penrose.evaluate(Penrose.parse(S(d), {})).einsum; } });
    // 外部の言語の入口 (foreign.rb の install)。代役の表に無いものは、エラー
    reg("Ruby", { eval: function () { throw new Error("Bada: Ruby.eval は、BadaMostik では使えません (Ruby の処理系が無い)"); } });
    reg("Python", { call: function (mod, fn, args, kwargs) { var kw = {}; (kwargs || []).forEach(function (p) { kw[S(p[0])] = p[1]; }); var a = (args || []).slice(); if (kwargs && kwargs.length) a.push(kw); return foreignBridge("python", S(mod), foreignUsed)(S(fn), a); } });
    reg("C", { call: function (lib, fn, ret, argtypes, args) {
      var name = S(fn), a = args || [];
      if (name === "strlen") { if (foreignUsed.indexOf("c.strlen") < 0) foreignUsed.push("c.strlen"); return unescape(encodeURIComponent(S(a[0]))).length; }
      if (name === "abs") { if (foreignUsed.indexOf("c.abs") < 0) foreignUsed.push("c.abs"); return Math.abs(toI(a[0])); }
      if (S(lib) === "m") { var v = foreignBridge("c", "m", foreignUsed)(name, a.map(function (x) { return F(nv(x)); })); return /^(int|long)$/.test(S(ret)) ? toI(v) : v; }
      throw new Error("Bada: C の " + name + " は、BadaMostik では使えません。" + FOREIGN_NOTE);
    } });
    Object.keys(opts.modules || {}).forEach(function (m) { reg(m, opts.modules[m]); });
    Object.keys(opts.natives || {}).forEach(function (k) { natives[k] = opts.natives[k]; });
    function importForeign(scheme, target, alias) { reg(alias, { __call__: foreignBridge(scheme, target, foreignUsed) }); }

    function asDirective(v) { return v instanceof Directive ? v : Array.isArray(v) ? new Directive(v.slice()) : new Directive([v]); }
    function callFunction(fn, args) {
      if (fn instanceof NativeFn) return wrapNil(fn.fn.apply(null, args));
      var local = new Env(fn.closure); fn.params.forEach(function (q, i) { local.define(q, args[i] === undefined ? null : args[i]); });
      var result = null;
      try { for (var i = 0; i < fn.body.length; i++) result = ev(fn.body[i], local); } catch (x) { if (x && x.ret === RET) return x.value; throw x; }
      return result;
    }
    function wrapNil(v) { return v === undefined ? null : v; }
    function callModule(mod, fn, args) {
      var table = modules[mod], target = Object.prototype.hasOwnProperty.call(table, fn) ? table[fn] : null;
      if (target == null) { if (table.__call__) return wrapNil(table.__call__(fn, args)); throw new Error("Bada: " + mod + " has no member " + fn); }
      return target instanceof Fn ? callFunction(target, args) : wrapNil(target.apply(null, args));
    }
    function arith(op, l, r) {
      if (op === "plus") {
        if (typeof l === "string" || typeof r === "string") return display(l) + display(r);
        if (Array.isArray(l) && Array.isArray(r)) return l.concat(r);
      }
      if (op === "star" && typeof l === "string" && typeof r === "number") { if (r < 0) throw new Error("Bada: negative argument"); return new Array(r + 1).join(l); }
      if (!isN(l) || !isN(r)) throw new Error("Bada: 「" + ({ plus: "+", minus: "-", star: "*", slash: "/" })[op] + "」を使えない値です (" + display(l) + " と " + display(r) + ")");
      var fl = isF(l) || isF(r), x = nv(l), y = nv(r), v;
      if (op === "plus") v = x + y; else if (op === "minus") v = x - y; else if (op === "star") v = x * y;
      else { if (!fl && y === 0) throw new Error("Bada: divided by 0"); v = fl ? x / y : Math.floor(x / y); }
      return fl ? F(v) : v;
    }
    function compare(op, l, r) {
      if (!(isN(l) && isN(r)) && !(typeof l === "string" && typeof r === "string")) throw new Error("Bada: 比べられない値です (" + display(l) + " と " + display(r) + ")");
      var x = isN(l) ? nv(l) : l, y = isN(r) ? nv(r) : r; return op === "lt" ? x < y : op === "le" ? x <= y : op === "gt" ? x > y : x >= y;
    }
    function block(stmts, env) { var last = null; for (var i = 0; i < stmts.length; i++) last = ev(stmts[i], env); return last; }
    function ev(node, env) {
      if (++steps > max) throw new Error("Bada: 手順が多すぎます (" + max + " 回を超えました)");
      switch (node.n) {
        case "Lit": return node.v;
        case "List": return node.elems.map(function (e) { return ev(e, env); });
        case "Hash": var h = new BHash(); node.pairs.forEach(function (p) { var k = ev(p[0], env); h.set(k, ev(p[1], env)); }); return h;
        case "Range": var a = toI(ev(node.from, env)), b = toI(ev(node.to, env)), rg = []; if (b - a > 1e7) throw new Error("Bada: 範囲が大きすぎます"); for (var q = a; q <= b; q++) rg.push(q); return rg;
        case "Index":
          var obj = ev(node.obj, env), idx = ev(node.index, env);
          if (Array.isArray(obj)) return Array.isArray(idx) ? idx.map(function (i) { return at(obj, i); }) : at(obj, idx);
          if (obj instanceof BHash) return obj.get(idx);
          if (typeof obj === "string") return Array.isArray(idx) ? idx.map(function (i) { var c = at(obj, i); return c == null ? "" : c; }).join("") : at(obj, idx);
          if (obj instanceof Directive) return at(obj.lanes, idx);
          throw new Error("Bada: cannot index " + display(obj));
        case "Decl":
          var dv = ev(node.expr, env);
          if (node.type === "arr" && !Array.isArray(dv)) throw new Error("Bada: arr expects an array");
          if (node.type === "has" && !(dv instanceof BHash)) throw new Error("Bada: has expects a hash");
          env.define(node.name, dv); return dv;
        case "Loop":
          var it = ev(node.iter, env), items = Array.isArray(it) ? it : it instanceof BHash ? it.pairs().map(function (p) { return [p[0], p[1]]; }) : it instanceof Directive ? it.lanes : [it], last = null;
          for (var li = 0; li < items.length; li++) { env.define(node.v, items[li]); for (var bi = 0; bi < node.body.length; bi++) last = ev(node.body[bi], env); }
          return last;
        case "Ident":
          var fe = env.find(node.name); if (fe) return fe.vars.get(node.name);
          if (Object.prototype.hasOwnProperty.call(natives, node.name)) return new NativeFn(natives[node.name], node.name);
          throw new Error("Bada: undefined variable '" + node.name + "'" + (node.line ? " (" + node.line + " 行目)" : ""));
        case "Assign": return env.set(node.name, ev(node.expr, env));
        case "Print": var pv = ev(node.expr, env); out.push(display(pv)); return pv;
        case "Return": throw { ret: RET, value: node.expr ? ev(node.expr, env) : null };
        case "Def": env.define(node.name, new Fn(node.name, node.params, node.body, env)); return null;
        case "Lambda": return new Fn(null, node.params, node.body, env);
        case "Library":
          var libEnv = new Env(glob), fns = {};
          node.defs.forEach(function (d) { var f = new Fn(d.name, d.params, d.body, libEnv); libEnv.define(d.name, f); fns[d.name] = f; });
          reg(node.name, fns); return null;
        case "Import":
          var fm = node.path.match(/^(ruby|python|c)\s*:\s*([\s\S]+)$/);
          if (fm) { var parts = fm[2].split(/\s+as\s+/), target = parts[0].trim(); importForeign(fm[1], target, (parts.length > 1 ? parts.slice(1).join(" as ") : defaultAlias(target)).trim()); return null; }
          var text = load(node.path); if (text == null) throw new Error("Bada import: cannot find " + node.path);
          parse(text).forEach(function (s) { ev(s, glob); }); return null;
        case "If":
          if (truthy(ev(node.cond, env))) return block(node.tb, env);
          for (var ei = 0; ei < node.elsifs.length; ei++) if (truthy(ev(node.elsifs[ei][0], env))) return block(node.elsifs[ei][1], env);
          return node.eb ? block(node.eb, env) : null;
        case "While": var wl = null; while (truthy(ev(node.cond, env))) wl = block(node.body, env); return wl;
        case "Unary": var uv = ev(node.expr, env); if (node.op === "not") return !truthy(uv); if (!isN(uv)) throw new Error("Bada: − は、数に使います (" + display(uv) + ")"); return isF(uv) ? F(-uv.v) : -uv;
        case "Binary":
          if (node.op === "and") return truthy(ev(node.l, env)) ? ev(node.r, env) : false;
          if (node.op === "or") return truthy(ev(node.l, env)) || truthy(ev(node.r, env));
          var l = ev(node.l, env), r = ev(node.r, env);
          switch (node.op) {
            case "eq": return equal(l, r);
            case "neq": return !equal(l, r);
            case "lt": case "le": case "gt": case "ge": return compare(node.op, l, r);
            case "larrow": if (l instanceof Directive) { l.lanes = [r]; return l; } return new Directive([r]);                       // 代入オブジェクト
            case "integ":                                                                                                               // 分岐オブジェクト
              var d = asDirective(l), lanes;
              if (callable(r)) lanes = d.lanes.map(function (x) { return callFunction(r, [x]); });
              else if (Array.isArray(r) && r.length && r.every(callable)) { lanes = []; d.lanes.forEach(function (x) { r.forEach(function (f) { lanes.push(callFunction(f, [x])); }); }); }
              else if (Array.isArray(r)) lanes = r.slice();
              else if (isN(r)) { lanes = []; var cnt = toI(r); if (cnt < 0) throw new Error("Bada: negative array size"); if (cnt * d.lanes.length > 1e6) throw new Error("Bada: 分岐が多すぎます"); d.lanes.forEach(function (x) { for (var c = 0; c < cnt; c++) lanes.push(x); }); }
              else lanes = d.lanes.map(function () { return r; });
              return new Directive(lanes);
            case "rarrow":                                                                                                              // 合流オブジェクト
              var md = asDirective(l); if (r == null) return md.lanes.slice();
              if (!callable(r)) throw new Error("Bada: >- needs a 2-arg merge directive");
              if (!md.lanes.length) return null;
              return md.lanes.reduce(function (acc, x) { return callFunction(r, [acc, x]); });
            default: return arith(node.op, l, r);
          }
        case "Call":
          var args = node.args.map(function (x) { return ev(x, env); }), callee = node.callee;
          if (callee.n === "Member" && callee.obj.n === "Ident" && Object.prototype.hasOwnProperty.call(modules, callee.obj.name)) return callModule(callee.obj.name, callee.name, args);
          if (callee.n === "Ident") {
            var ce = env.find(callee.name), cv = ce ? ce.vars.get(callee.name) : null;
            if (ce && callable(cv)) return callFunction(cv, args);
            if (Object.prototype.hasOwnProperty.call(natives, callee.name)) return wrapNil(natives[callee.name].apply(null, args));
            throw new Error("Bada: undefined function '" + callee.name + "'" + (node.line ? " (" + node.line + " 行目)" : ""));
          }
          var fv = ev(callee, env); if (callable(fv)) return callFunction(fv, args);
          throw new Error("Bada: not callable");
        case "Member":
          if (node.obj.n === "Ident" && Object.prototype.hasOwnProperty.call(modules, node.obj.name)) { var mm = node.obj.name, meth = node.name; return new NativeFn(function () { return callModule(mm, meth, [].slice.call(arguments)); }, mm + "." + meth); }
          throw new Error("Bada: '" + node.name + "' is only valid as a call");
        case "ExprStmt": return ev(node.expr, env);
      }
      throw new Error("Bada eval error: unknown node " + node.n);
    }
    function runProgram(stmts) { var last = null; try { for (var i = 0; i < stmts.length; i++) last = ev(stmts[i], glob); } catch (x) { if (x && x.ret === RET) return x.value; throw x; } return last; }
    var res = { ok: false, out: out, files: files, foreignUsed: foreignUsed, value: null, steps: 0 };
    try {
      var dialect = opts.dialect || null, km = dialect ? dialect.keywordMap : null;
      if (dialect) {
        Object.keys(dialect.builtins).forEach(function (k) { natives[k] = dialect.builtins[k]; });
        dialect.foreign.forEach(function (f) { importForeign(f[0], f[1], f[2]); });
        var pre = dialect.fullPrelude(); if (pre.trim() !== "") runProgram(parse(pre, km));
      }
      res.value = runProgram(parse(src, km)); res.ok = true;
    } catch (e) { if (e instanceof RangeError) res.error = "Bada: 呼び出しが深すぎます (再帰が終わらない)"; else if (e instanceof Error) res.error = e.message; else throw e; }
    res.steps = steps; res.text = out.map(function (l) { return /\n$/.test(l) ? l : l + "\n"; }).join("");   // Ruby の puts と同じ: 行末に改行があれば、足さない
    return res;
  }
  function runApp(id, opts) { var app = APPS.filter(function (a) { return a.id === id; })[0]; if (!app) return { ok: false, out: [], files: {}, foreignUsed: [], error: "そのアプリはありません: " + id }; var r = run(source(app.file), opts); r.app = app; return r; }

  /* bin/bada の dialects と同じ実演 → 行の配列 */
  function dialectsDemo(opts) {
    var base = new Dialect("bada"), out = [];
    var ja = fork("bada-ja", base, function (d) { d.rename("def", "関数"); d.rename("end", "終"); d.rename("print", "表示"); d.rename("return", "返す"); d.builtin("二乗", function (x) { return arith2(x); }); });
    function arith2(x) { return isF(x) ? F(x.v * x.v) : x * x; }
    var jaPi = fork("bada-ja-π", ja, function (d) { d.builtin("円周率", function () { return F(Math.PI); }); d.note("adds 円周率 (pi)"); });
    var sci = fork("bada-ja-sci", ja, function (d) { d.ruby("Math", "M"); d.python("statistics", "Stat"); d.c("m", "LibM"); });
    function go(src, dialect) { var r = run(src, Object.assign({}, opts || {}, { dialect: dialect })); r.out.forEach(function (l) { out.push(l); }); if (!r.ok) out.push("(エラー: " + r.error + ")"); }
    out.push("── 言語分岐システム (Reviser / 亜種) ──");
    out.push("[bada-ja で実行]"); go("関数 sq(x)\n  返す 二乗(x)\n終\n表示 \"sq(9) = \" + str(sq(9))", ja); out.push("");
    out.push("[bada-ja-sci で実行（Ruby/Python/C を最初から内蔵）]"); go("表示 \"M.sqrt2=\" + str(M.sqrt(2)) + \" Stat.mean=\" + str(Stat.mean([2,4,6])) + \" LibM.tgamma5=\" + str(LibM.tgamma(5))", sci); out.push("");
    out.push("[分岐の系譜]"); out.push(base.renderTree()); out.push("");
    out.push("lineage(bada-ja-π): " + jaPi.lineage().map(function (d) { return d.name; }).join(" → "));
    out.push("bada-ja-sci の外部ライブラリ: " + sci.foreign.map(function (f) { return f[0] + ":" + f[1] + ">" + f[2]; }).join(", "));
    return out.join("\n").split("\n");
  }
  // bin/bada llm versions と同じ表
  function versionsTable() { return ["Bada XP — ChatGPT バージョン台帳（上=高性能 / 下=ローカル）:"].concat(LADDER.map(function (e) { var id = e.id, lb = e.label; while (id.length < 18) id += " "; while (lb.length < 14) lb += " "; return "  " + id + " " + lb + " " + e.note + (e.id === "mythos" ? " ← 現在" : ""); })); }

  var LIMITS = [
    "外部の言語 (Ruby・Python・C) は、呼んでいません。ブラウザーに、その処理系が無いためです。数学の関数など一部だけ、JavaScript の代役を置きました。代役が無い行 (Ruby.eval・getenv など) で、プログラムは止まります。",
    "版の台帳 (Chat.version・downgrade・upgrade) は、名前の表を上げ下げするだけです。どの版を選んでも、外の AI は呼ばれません。答えるのは、いつも手元の雛形です (原本でも、API の鍵が無いときは同じ)。",
    "Chat・Info・Prover・MultiGPT が返す文は、雛形と、文字の数え方から作ったものです。質問の意味を理解して答えているのではありません。",
    "回路 (Verilog) や「進化した」ソースは、文字列として作られるだけです。合成・検証・実機での動作は、していません。「意識」「自己進化」は、原本のプログラムの名前で、意識や知能が生まれるわけではありません。",
    "write_file は、ディスクに書きません。作られたファイルは、実行結果の中にだけあります。",
    "整数は 2^53 までしか正確ではありません (Ruby は、桁数に限りがない)。乱数は、種を決めて使います (原本は、実行のたびに違う)。"
  ];
  var api = { Fl: Fl, BHash: BHash, Directive: Directive, Dialect: Dialect, fork: fork, lex: lex, parse: parse, run: run, runApp: runApp, source: source, display: display, g6: g6, APPS: APPS, LADDER: LADDER, FOREIGN: FOREIGN, FOREIGN_NOTE: FOREIGN_NOTE, dialectsDemo: dialectsDemo, versionsTable: versionsTable, LIMITS: LIMITS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikLang = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
