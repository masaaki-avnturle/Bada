/* BadaMostik — Bada 言語 (bada_ruby の Bada::Lang) の、小さな処理系
 *
 * bada_ruby には、Bada 言語で書いた PenroseStudio がある:
 *   bada/lib/engines.bada   library Engines … def penrose(drawing) return Penrose.compute(drawing) end
 *   bada/lib/core.bada・manifold.bada   その土台 (区切り線・多様体の量)
 *   bada/app/unknown_engine.bada   それらを使うアプリ本体 (demo_penrose・analyze・main)
 * ここでは、その原本の .bada を、そのまま読んで実行する。Penrose・Manifold などの「ネイティブの部品」は、呼び出す側 (link.js) が、JavaScript に移したものを渡す。
 *
 * 実装している文法 (上の 4 つのファイルで使う部分):
 *   import "…"・library 名 … end・def 名(引数) … end・let 名 = 式・名 = 式・if / elsif / else / end・while … end・return [式]・print 式
 *   式: 数・文字列・true / false / nil・名前・呼び出し f(…)・部品の呼び出し 名.関数(…)・+ - * /・比較・and / or / not・( )
 * 実装していないもの: 指令オブジェクト (<- -< >- の方言)・配列と辞書・loop・外部の言語の import (ruby: python: c:)。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  var KW = { import: 1, library: 1, def: 1, end: 1, let: 1, if: 1, elsif: 1, else: 1, while: 1, return: 1, print: 1, true: 1, false: 1, nil: 1, and: 1, or: 1, not: 1 };
  function Fl(v) { this.v = v; }                       // Bada (Ruby) の実数。整数 (JavaScript の数) と区別する
  function num(x) { return x instanceof Fl ? x.v : x; }
  function isNum(x) { return typeof x === "number" || x instanceof Fl; }
  function g6(v) { if (!isFinite(v)) return v > 0 ? "Inf" : v < 0 ? "-Inf" : "NaN"; var e = v === 0 ? 0 : Math.floor(Math.log10(Math.abs(v))); if (e < -4 || e >= 6) { var p = v.toExponential(5).split("e"), ex = Number(p[1]); return String(Number(p[0])) + "e" + (ex < 0 ? "-" : "+") + (Math.abs(ex) < 10 ? "0" : "") + Math.abs(ex); } return String(Number(v.toPrecision(6))); }
  // 原本の stringify と同じ: 実数は、整数の値なら整数の形、そうでなければ %.6g
  function stringify(x) { if (x instanceof Fl) return x.v === Math.round(x.v) && Math.abs(x.v) < 1e15 ? String(Math.round(x.v)) : g6(x.v); if (x == null) return "nil"; return String(x); }
  function lex(src) {
    var toks = [], re = /#[^\n]*|[ \t\r]+|(\n)|(\d+\.\d+|\d+)|"((?:[^"\\]|\\.)*)"|([A-Za-z_]\w*)|(==|!=|<=|>=|[-+*\/()<>=,.])/y, m, line = 1; re.lastIndex = 0;
    while (re.lastIndex < src.length) {
      var from = re.lastIndex; m = re.exec(src); if (!m) throw new Error(line + " 行目: 読めない文字 「" + src.substr(from, 8) + "」");
      if (m[1]) { toks.push({ k: "nl", line: line }); line++; } else if (m[2] != null) toks.push({ k: "num", v: m[2].indexOf(".") >= 0 ? new Fl(Number(m[2])) : Number(m[2]), line: line });
      else if (m[3] != null) toks.push({ k: "str", v: m[3].replace(/\\(.)/g, function (_, c) { return c === "n" ? "\n" : c === "t" ? "\t" : c; }), line: line });
      else if (m[4] != null) toks.push({ k: KW[m[4]] === 1 && Object.prototype.hasOwnProperty.call(KW, m[4]) ? m[4] : "id", v: m[4], line: line }); else if (m[5] != null) toks.push({ k: m[5], line: line });
    }
    toks.push({ k: "eof", line: line }); return toks;
  }
  function parse(src) {
    var t = lex(src), p = 0;
    function at(k) { return t[p].k === k; }
    function eat(k) { if (!at(k)) throw new Error(t[p].line + " 行目: ここに " + k + " が要ります (" + (t[p].v != null ? t[p].v : t[p].k) + ")"); return t[p++]; }
    function nls() { while (at("nl")) p++; }
    function body(stops) { var s = []; nls(); while (!stops[t[p].k]) { if (at("eof")) throw new Error("end が足りません"); s.push(stmt()); nls(); } return s; }
    function stmt() {
      var line = t[p].line;
      if (at("import")) { p++; return { t: "import", path: eat("str").v }; }
      if (at("library")) { p++; var ln = eat("id").v, lb = body({ end: 1 }); p++; return { t: "library", name: ln, body: lb }; }
      if (at("def")) { p++; var dn = eat("id").v, ps = []; eat("("); while (!at(")")) { ps.push(eat("id").v); if (at(",")) p++; } p++; var db = body({ end: 1 }); p++; return { t: "def", name: dn, params: ps, body: db }; }
      if (at("let")) { p++; var n = eat("id").v; eat("="); return { t: "set", name: n, e: expr(), decl: true }; }
      if (at("if")) { p++; var arms = [{ c: expr(), b: body({ elsif: 1, else: 1, end: 1 }) }], el = null; while (at("elsif")) { p++; arms.push({ c: expr(), b: body({ elsif: 1, else: 1, end: 1 }) }); } if (at("else")) { p++; el = body({ end: 1 }); } eat("end"); return { t: "if", arms: arms, el: el }; }
      if (at("while")) { p++; var wc = expr(), wb = body({ end: 1 }); p++; return { t: "while", c: wc, b: wb }; }
      if (at("return")) { p++; return { t: "ret", e: at("nl") || at("eof") || at("end") ? null : expr() }; }
      if (at("print")) { p++; return { t: "print", e: expr(), line: line }; }
      if (at("id") && t[p + 1].k === "=") { var an = t[p].v; p += 2; return { t: "set", name: an, e: expr() }; }
      return { t: "expr", e: expr() };
    }
    function bin(next, ops) { return function () { var l = next(); while (ops.indexOf(t[p].k) >= 0) { var o = t[p++].k, line = t[p - 1].line; l = { t: "bin", o: o, l: l, r: next(), line: line }; } return l; }; }
    function args() { var a = []; eat("("); while (!at(")")) { a.push(expr()); if (at(",")) p++; } p++; return a; }
    function prim() {
      var k = t[p];
      if (at("num") || at("str")) { p++; return { t: "lit", v: k.v }; }
      if (at("true") || at("false") || at("nil")) { p++; return { t: "lit", v: k.k === "true" ? true : k.k === "false" ? false : null }; }
      if (at("(")) { p++; var e = expr(); eat(")"); return e; }
      if (at("-")) { p++; return { t: "neg", e: prim(), line: k.line }; }
      if (at("not")) { p++; return { t: "not", e: prim() }; }
      var id = eat("id").v;
      if (at(".")) { p++; var mem = eat("id").v; return { t: "mcall", obj: id, name: mem, args: at("(") ? args() : [], line: k.line }; }
      if (at("(")) return { t: "call", name: id, args: args(), line: k.line };
      return { t: "var", name: id, line: k.line };
    }
    var mul = bin(prim, ["*", "/"]), add = bin(mul, ["+", "-"]), cmp = bin(add, ["==", "!=", "<", ">", "<=", ">="]), and = bin(cmp, ["and"]), expr = bin(and, ["or"]);
    var prog = []; nls(); while (!at("eof")) { prog.push(stmt()); nls(); } return prog;
  }
  /* プログラムを実行する → { out: [print した行], steps, libraries, imported }
   * opts: { load(path) → .bada の文字列 (import 用), modules: { 名: { 関数: fn } } (ネイティブの部品。実数は数で返してよい), natives: { 名: fn }, maxSteps } */
  function run(src, opts) {
    opts = opts || {}; var out = [], libs = {}, fns = {}, steps = 0, max = opts.maxSteps || 2e6, imported = [], RET = {};
    var natives = { str: function (x) { return stringify(x); }, len: function (x) { return x != null && x.length != null ? x.length : 0; } };
    Object.keys(opts.natives || {}).forEach(function (k) { natives[k] = opts.natives[k]; });
    function wrap(v) { return typeof v === "number" ? new Fl(v) : v; }                    // ネイティブが返す数は、実数として扱う (原本も Float を返す)
    function truthy(v) { return v !== false && v != null; }
    function arith(o, a, b, line) {
      if (o === "+" && typeof a === "string" && typeof b === "string") return a + b;
      if (!isNum(a) || !isNum(b)) throw new Error(line + " 行目: 「" + o + "」は、数どうし (+ は文字列どうしも) にだけ使えます。数を文字列につなぐときは str(…) を使います");
      var fl = a instanceof Fl || b instanceof Fl, x = num(a), y = num(b), r;
      if (o === "+") r = x + y; else if (o === "-") r = x - y; else if (o === "*") r = x * y;
      else { if (!fl && y === 0) throw new Error(line + " 行目: 0 で割れません"); r = fl ? x / y : Math.floor(x / y); }
      return fl ? new Fl(r) : r;
    }
    function callFn(f, argv, lib) { var env = {}; f.params.forEach(function (q, i) { env[q] = argv[i]; }); try { exec(f.body, env, lib); } catch (x) { if (x && x.ret === RET) return x.v; throw x; } return null; }
    function ev(e, env, lib) {
      if (++steps > max) throw new Error("手順が多すぎます (" + max + " 回を超えました)");
      switch (e.t) {
        case "lit": return e.v;
        case "var": if (Object.prototype.hasOwnProperty.call(env, e.name)) return env[e.name]; if (Object.prototype.hasOwnProperty.call(glob, e.name)) return glob[e.name]; throw new Error(e.line + " 行目: 未定義の名前 " + e.name);
        case "neg": var nv = ev(e.e, env, lib); if (!isNum(nv)) throw new Error(e.line + " 行目: − は数に使います"); return nv instanceof Fl ? new Fl(-nv.v) : -nv;
        case "not": return !truthy(ev(e.e, env, lib));
        case "bin":
          if (e.o === "and") { var la = ev(e.l, env, lib); return truthy(la) ? ev(e.r, env, lib) : la; }
          if (e.o === "or") { var lo = ev(e.l, env, lib); return truthy(lo) ? lo : ev(e.r, env, lib); }
          var a = ev(e.l, env, lib), b = ev(e.r, env, lib);
          if (e.o === "==" || e.o === "!=") { var same = isNum(a) && isNum(b) ? num(a) === num(b) : a === b; return e.o === "==" ? same : !same; }
          if (e.o === "<" || e.o === ">" || e.o === "<=" || e.o === ">=") { if (!(isNum(a) && isNum(b)) && !(typeof a === "string" && typeof b === "string")) throw new Error(e.line + " 行目: 比べられません"); var x = isNum(a) ? num(a) : a, y = isNum(b) ? num(b) : b; return e.o === "<" ? x < y : e.o === ">" ? x > y : e.o === "<=" ? x <= y : x >= y; }
          return arith(e.o, a, b, e.line);
        case "call":
          var argv = e.args.map(function (q) { return ev(q, env, lib); }), f = (lib && libs[lib][e.name]) || fns[e.name];
          if (f) return callFn(f, argv, lib && libs[lib][e.name] ? lib : null);
          if (e.name === "str" || e.name === "len") return natives[e.name].apply(null, argv);       // 実数かどうかを、そのまま見る
          if (natives[e.name]) return wrap(natives[e.name].apply(null, argv.map(function (v) { return v instanceof Fl ? v.v : v; })));
          throw new Error(e.line + " 行目: 未定義の関数 " + e.name);
        case "mcall":
          var av = e.args.map(function (q) { return ev(q, env, lib); });
          if (libs[e.obj]) { var lf = libs[e.obj][e.name]; if (!lf) throw new Error(e.line + " 行目: ライブラリ " + e.obj + " に、関数 " + e.name + " がありません"); return callFn(lf, av, e.obj); }
          var mod = (opts.modules || {})[e.obj]; if (!mod) throw new Error(e.line + " 行目: 未定義の部品 " + e.obj);
          if (!mod[e.name]) throw new Error(e.line + " 行目: 部品 " + e.obj + " に、関数 " + e.name + " がありません");
          return wrap(mod[e.name].apply(null, av.map(function (v) { return v instanceof Fl ? v.v : v; })));
      }
      throw new Error("実行できない式です");
    }
    var glob = {};
    function exec(list, env, lib) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s.t === "import") { if (/^(ruby|python|c)\s*:/.test(s.path)) throw new Error("外部の言語の import (" + s.path + ") は、BadaMostik の処理系では使えません"); if (imported.indexOf(s.path) < 0) imported.push(s.path); if (!opts.load) throw new Error("import の読み込み先がありません"); var text = opts.load(s.path); if (text == null) throw new Error("import: " + s.path + " が見つかりません"); exec(parse(text), glob, null); }
        else if (s.t === "library") { libs[s.name] = libs[s.name] || {}; s.body.forEach(function (d) { if (d.t !== "def") throw new Error("library " + s.name + " の中は、def だけを書けます"); libs[s.name][d.name] = d; }); }
        else if (s.t === "def") fns[s.name] = s;
        else if (s.t === "set") env[s.name] = ev(s.e, env, lib);
        else if (s.t === "if") { var done = false; for (var k = 0; k < s.arms.length && !done; k++) if (truthy(ev(s.arms[k].c, env, lib))) { exec(s.arms[k].b, env, lib); done = true; } if (!done && s.el) exec(s.el, env, lib); }
        else if (s.t === "while") { while (truthy(ev(s.c, env, lib))) exec(s.b, env, lib); }
        else if (s.t === "ret") throw { ret: RET, v: s.e ? ev(s.e, env, lib) : null };
        else if (s.t === "print") out.push(stringify(ev(s.e, env, lib)));
        else ev(s.e, env, lib);
      }
    }
    try { exec(parse(src), glob, null); } catch (x) { if (x && x.ret === RET) { /* いちばん外の return は、そこで終わる */ } else throw x; }
    return { out: out, steps: steps, libraries: Object.keys(libs), imported: imported };
  }
  var api = { Fl: Fl, g6: g6, stringify: stringify, parse: parse, run: run };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikBadaLang = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
