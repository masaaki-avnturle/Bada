/* Bada Penrose Knot — Bada 言語 (指令オブジェクトの方言。bada_silent_vim の処理系) の、小さな処理系
 *
 * bada_webos/apps/lib/jones.bada と laurent.bada (Bada 言語で書いた、結び目の Jones 多項式) を、原本のまま読んで実行する。
 * 文法 (原本の parser.py と同じ形):
 *   def 名(引数) { … }・return [式]・名 <- 式・名[i][j] <- 式・-< 条件 { … } [>- { … }] (分岐)・-> 条件 { … } (繰り返し)・if / else / while・print 式・say 式
 *   式: 数・文字列・true / false / nil・[配列]・名前・呼び出し・添字・+ - * / %・比較 (<-> は ==)
 *   組み込み: len・append・idiv・imod・abs・pow2・str      #include は、呼び出す側が渡す load で読む (同じファイルは 1 度だけ)
 * 実装していないもの: Omega::DATABASE (タプル空間)・repeat・パイプの演算子 (-< >- >> => を、式の中で使う形)。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  var KW = ["print", "say", "if", "else", "while", "def", "return", "true", "false", "nil"];
  function lex(src) {
    var toks = [], re = /\/\/[^\n]*|[ \t\r]+|(\n)|(\d+(?:\.\d+)?)|"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([A-Za-z_]\w*)|(<->|<-|-<|->|>-|==|!=|<=|>=|[-+*\/%()\[\]{}<>=,;])/y, m, line = 1; re.lastIndex = 0;
    while (re.lastIndex < src.length) {
      var from = re.lastIndex; m = re.exec(src); if (!m) throw new Error(line + " 行目: 読めない文字 「" + src.substr(from, 8) + "」");
      if (m[1]) line++; else if (m[2] != null) toks.push({ k: "num", v: Number(m[2]), line: line });
      else if (m[3] != null || m[4] != null) toks.push({ k: "str", v: (m[3] != null ? m[3] : m[4]).replace(/\\(.)/g, function (_, c) { return c === "n" ? "\n" : c === "t" ? "\t" : c; }), line: line });
      else if (m[5] != null) toks.push({ k: KW.indexOf(m[5]) >= 0 ? m[5] : "id", v: m[5], line: line }); else if (m[6] != null) toks.push({ k: m[6], line: line });
    }
    toks.push({ k: "eof", line: line }); return toks;
  }
  function parse(src) {
    var t = lex(src), p = 0;
    function at(k) { return t[p].k === k; }
    function eat(k) { if (!at(k)) throw new Error(t[p].line + " 行目: ここに " + k + " が要ります (" + (t[p].v != null ? t[p].v : t[p].k) + ")"); return t[p++]; }
    function block() { eat("{"); var s = []; while (!at("}")) { if (at("eof")) throw new Error("} が足りません"); s.push(stmt()); } p++; return s; }
    function stmt() {
      var k = t[p];
      if (at("print") || at("say")) { p++; var pe = expr(); if (at(";")) p++; return { t: "print", e: pe }; }
      if (at("def")) { p++; var name = eat("id").v, ps = []; eat("("); while (!at(")")) { ps.push(eat("id").v); if (at(",")) p++; } p++; return { t: "def", name: name, params: ps, body: block() }; }
      if (at("return")) { p++; var re = at("}") || at(";") || at("eof") ? null : expr(); if (at(";")) p++; return { t: "ret", e: re }; }
      if (at("if") || at("-<")) { var dir = at("-<"); p++; var c = expr(), th = block(), el = null; if (dir ? at(">-") : at("else")) { p++; el = block(); } return { t: "if", c: c, a: th, b: el }; }
      if (at("while") || at("->")) { p++; var wc = expr(); return { t: "while", c: wc, b: block() }; }
      if (at("id")) { var save = p, target = postfix(); if ((at("<-") || at("=")) && (target.t === "var" || target.t === "index")) { p++; var rhs = expr(); if (at(";")) p++; return { t: "set", target: target, e: rhs, line: k.line }; } p = save; }
      var e = expr(); if (at(";")) p++; return { t: "expr", e: e };
    }
    function bin(next, ops) { return function () { var l = next(); while (ops.indexOf(t[p].k) >= 0) { var o = t[p].k, line = t[p].line; p++; l = { t: "bin", o: o === "<->" ? "==" : o, l: l, r: next(), line: line }; } return l; }; }
    function unary() { if (at("-")) { var line = t[p].line; p++; return { t: "neg", e: unary(), line: line }; } return postfix(); }
    function postfix() { var n = atom(); while (at("[")) { var line = t[p].line; p++; var i = expr(); eat("]"); n = { t: "index", b: n, i: i, line: line }; } return n; }
    function list(close) { var a = []; while (!at(close)) { a.push(expr()); if (at(",")) p++; else if (!at(close)) eat(close); } p++; return a; }
    function atom() {
      var k = t[p];
      if (at("num") || at("str")) { p++; return { t: "lit", v: k.v }; }
      if (at("true") || at("false") || at("nil")) { p++; return { t: "lit", v: k.k === "true" ? true : k.k === "false" ? false : null }; }
      if (at("id")) { p++; if (at("(")) { p++; return { t: "call", name: k.v, args: list(")"), line: k.line }; } return { t: "var", name: k.v, line: k.line }; }
      if (at("[")) { p++; return { t: "arr", items: list("]") }; }
      if (at("(")) { p++; var e = expr(); eat(")"); return e; }
      throw new Error(k.line + " 行目: ここには書けません (" + (k.v != null ? k.v : k.k) + ")");
    }
    var mul = bin(unary, ["*", "/", "%"]), add = bin(mul, ["+", "-"]), expr = bin(add, ["==", "<->", "!=", "<", ">", "<=", ">="]);
    var prog = []; while (!at("eof")) prog.push(stmt()); return prog;
  }
  // 原本の to_text と同じ
  function text(v) { return v === true ? "true" : v === false ? "false" : v == null ? "nil" : Array.isArray(v) ? "[" + v.map(text).join(", ") + "]" : String(v); }
  // #include を、中身に置き換える (同じファイルは 1 度だけ)
  function resolve(src, load, seen) {
    seen = seen || {};
    return String(src).split("\n").map(function (line) { var m = line.trim().match(/^#include\s+["<]?([^">\s]+)[">]?/); if (!m) return line; if (seen[m[1]]) return ""; seen[m[1]] = 1; var inc = load ? load(m[1]) : null; if (inc == null) throw new Error("#include " + m[1] + " が見つかりません"); return resolve(inc, load, seen); }).join("\n");
  }
  /* 実行する → { out: [print した行], steps, globals }。opts: { load(名前) → 文字列, maxSteps } */
  function run(src, opts) {
    opts = opts || {}; var out = [], fns = {}, glob = {}, steps = 0, max = opts.maxSteps || 3e7, RET = {};
    function tick() { if (++steps > max) throw new Error("手順が多すぎます (" + max + " 回を超えました)"); }
    function int(v, line) { if (typeof v !== "number") throw new Error(line + " 行目: 数が要ります"); return Math.trunc(v); }
    var builtins = {
      len: function (a) { if (!Array.isArray(a[0]) && typeof a[0] !== "string") throw new Error("len は、配列か文字列に使います"); return a[0].length; },
      append: function (a) { if (!Array.isArray(a[0])) throw new Error("append は、配列に使います"); a[0].push(a[1]); return a[0]; },
      idiv: function (a, line) { var y = int(a[1], line); if (y === 0) throw new Error(line + " 行目: 0 で割れません"); return Math.floor(int(a[0], line) / y); },
      imod: function (a, line) { var y = int(a[1], line); if (y === 0) throw new Error(line + " 行目: 0 で割れません"); var x = int(a[0], line); return x - y * Math.floor(x / y); },
      abs: function (a) { return Math.abs(a[0]); }, pow2: function (a, line) { return Math.pow(2, int(a[0], line)); }, str: function (a) { return text(a[0]); }
    };
    function ev(e, env) {
      tick();
      switch (e.t) {
        case "lit": return e.v;
        case "arr": return e.items.map(function (x) { return ev(x, env); });
        case "var": if (Object.prototype.hasOwnProperty.call(env, e.name)) return env[e.name]; if (Object.prototype.hasOwnProperty.call(glob, e.name)) return glob[e.name]; throw new Error(e.line + " 行目: 未定義の名前 " + e.name);
        case "neg": return -ev(e.e, env);
        case "index": var b = ev(e.b, env), i = ev(e.i, env); if (!Array.isArray(b) && typeof b !== "string") throw new Error(e.line + " 行目: 添字は、配列に使います"); i = Math.trunc(i); if (i < 0) i += b.length; if (i < 0 || i >= b.length) throw new Error(e.line + " 行目: 添字 " + i + " が、範囲の外です"); return b[i];
        case "bin":
          var x = ev(e.l, env), y = ev(e.r, env);
          switch (e.o) {
            case "+": return typeof x === "string" || typeof y === "string" ? text(x) + text(y) : Array.isArray(x) && Array.isArray(y) ? x.concat(y) : x + y;
            case "-": return x - y; case "*": return x * y; case "/": if (y === 0) throw new Error(e.line + " 行目: 0 で割れません"); return x / y; case "%": return x - y * Math.floor(x / y);
            case "==": return x === y; case "!=": return x !== y; case "<": return x < y; case ">": return x > y; case "<=": return x <= y; default: return x >= y;
          }
        case "call":
          var argv = e.args.map(function (q) { return ev(q, env); }), f = fns[e.name];
          if (f) { var loc = {}; f.params.forEach(function (q, k) { loc[q] = argv[k]; }); try { exec(f.body, loc); } catch (z) { if (z && z.ret === RET) return z.v; throw z; } return null; }
          if (builtins[e.name]) return builtins[e.name](argv, e.line);
          throw new Error(e.line + " 行目: 未定義の関数 " + e.name);
      }
      throw new Error("実行できない式です");
    }
    function truthy(v) { return !(v === false || v == null || v === 0 || v === "" || (Array.isArray(v) && !v.length)); }
    function exec(list, env) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i]; tick();
        if (s.t === "def") fns[s.name] = s;
        else if (s.t === "print") out.push(text(ev(s.e, env)));
        else if (s.t === "ret") throw { ret: RET, v: s.e ? ev(s.e, env) : null };
        else if (s.t === "if") { if (truthy(ev(s.c, env))) exec(s.a, env); else if (s.b) exec(s.b, env); }
        else if (s.t === "while") { while (truthy(ev(s.c, env))) exec(s.b, env); }
        else if (s.t === "set") { var v = ev(s.e, env); if (s.target.t === "var") env[s.target.name] = v; else { var base = ev(s.target.b, env), ix = Math.trunc(ev(s.target.i, env)); if (!Array.isArray(base)) throw new Error(s.line + " 行目: 添字への代入は、配列に使います"); if (ix < 0 || ix >= base.length) throw new Error(s.line + " 行目: 添字 " + ix + " が、範囲の外です"); base[ix] = v; } }
        else ev(s.e, env);
      }
    }
    try { exec(parse(resolve(src, opts.load)), glob); } catch (z) { if (!(z && z.ret === RET)) throw z; }
    return { out: out, steps: steps, globals: glob };
  }
  var api = { parse: parse, resolve: resolve, run: run, text: text };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaKnotLang = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
