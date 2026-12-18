/* bada-lang.js — the Bada scripting language in JavaScript.
 *
 * A port of bada_ruby/lib/bada/lang (lexer + recursive-descent parser +
 * tree-walking interpreter), so the same .bada programs that run on the Ruby
 * host run unchanged inside a web view (Android APK / Electron).
 *
 * Differences from the Ruby host, none of which the chat sources rely on:
 *   - numbers are IEEE doubles: `/` is always true division (Ruby divides two
 *     integers as integers), and integers are exact only up to 2^53;
 *   - hashes are Map objects (so 1 and "1" stay distinct keys, as in Ruby).
 */
var BadaLang = (function () {
  "use strict";

  /* ───────────── values ───────────── */

  // The immutable record. Deep-frozen at construction.
  class Tuple extends Array {
    static get [Symbol.species]() { return Array; }
    static of(elems) {
      const t = new Tuple();
      for (const e of elems) Array.prototype.push.call(t, freezeDeep(e));
      return Object.freeze(t);
    }
  }
  function freezeDeep(v) {
    if (v instanceof Tuple) return v;
    if (Array.isArray(v)) return Tuple.of(v);
    return v;
  }

  class ImmutableError extends Error {
    constructor(op) {
      super("Bada: tuple は書き換え不可です（" + (op || "書き換え") +
            " はできません。新しい tuple を作って履歴に push してください）");
    }
  }
  class ReturnSignal { constructor(value) { this.value = value; } }
  class Directive { constructor(lanes) { this.lanes = lanes; } }
  class Fn { constructor(name, params, body, closure) { this.name = name; this.params = params; this.body = body; this.closure = closure; } }
  class NativeFn { constructor(fn, name) { this.fn = fn; this.name = name; } }

  function formatFloat(x) {
    if (!isFinite(x)) return String(x);
    if (Number.isInteger(x) && Math.abs(x) < 1e15) return String(x);
    return String(Number(x.toPrecision(6)));
  }
  function display(v) {
    if (v === null || v === undefined) return "nil";
    if (typeof v === "number") return formatFloat(v);
    if (typeof v === "string") return v;
    if (typeof v === "boolean") return String(v);
    if (v instanceof Tuple) return "(" + Array.from(v, display).join(", ") + ")";
    if (Array.isArray(v)) return "[" + v.map(display).join(", ") + "]";
    if (v instanceof Map) return "{" + Array.from(v, ([k, x]) => display(k) + ": " + display(x)).join(", ") + "}";
    if (v instanceof Directive) return "<| " + v.lanes.map(display).join(", ") + " |>";
    if (v instanceof NativeFn) return "<fn " + v.name + ">";
    if (v instanceof Fn) return "<fn " + (v.name || "lambda") + ">";
    return String(v);
  }
  function equal(a, b) {
    if (a === undefined) a = null;
    if (b === undefined) b = null;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => equal(x, b[i]));
    return a === b;
  }
  const truthy = (v) => !(v === null || v === undefined || v === false);

  /* ───────────── lexer ───────────── */

  const KEYWORDS = ["let", "def", "end", "if", "elsif", "else", "while", "return", "print", "import",
                    "library", "true", "false", "and", "or", "not", "nil", "arr", "has", "loop", "in"];
  const MULTI = { "<-": "larrow", "-<": "integ", ">-": "rarrow", "==": "eq", "!=": "neq", "<=": "le",
                  ">=": "ge", "::": "colcol", "..": "dotdot", "->": "arrow" };
  const SINGLE = { "+": "plus", "-": "minus", "*": "star", "/": "slash", "(": "lparen", ")": "rparen",
                   "[": "lbracket", "]": "rbracket", "{": "lbrace", "}": "rbrace", ":": "colon",
                   ",": "comma", ".": "dot", "=": "assign", "<": "lt", ">": "gt" };
  // a line ending in one of these continues on the next line
  const CONTINUES = new Set(["plus", "minus", "star", "slash", "eq", "neq", "lt", "le", "gt", "ge",
                             "and", "or", "assign", "larrow", "integ", "rarrow"]);
  const ESCAPES = { n: "\n", t: "\t", '"': '"', "\\": "\\" };

  function tokenize(s) {
    const toks = [];
    let i = 0, line = 1;
    const push = (type, value) => toks.push({ type, value, line });
    const isDigit = (c) => c >= "0" && c <= "9";
    const identStart = (c) => /[A-Za-z_]/.test(c) || c.charCodeAt(0) >= 0x80;
    const identChar = (c) => /[A-Za-z0-9_]/.test(c) || c.charCodeAt(0) >= 0x80;
    while (i < s.length) {
      const c = s[i];
      if (c === "#") { while (i < s.length && s[i] !== "\n") i++; }
      else if (c === "\n") {
        if (!(toks.length && CONTINUES.has(toks[toks.length - 1].type))) push("newline", "\n");
        line++; i++;
      }
      else if (c === " " || c === "\t" || c === "\r") i++;
      else if (c === '"') {
        i++;
        let buf = "";
        while (i < s.length && s[i] !== '"') {
          if (s[i] === "\\") { i++; buf += (s[i] in ESCAPES) ? ESCAPES[s[i]] : s[i]; }
          else { if (s[i] === "\n") line++; buf += s[i]; }
          i++;
        }
        i++;
        push("string", buf);
      }
      else if (isDigit(c)) {
        let buf = "";
        while (i < s.length && isDigit(s[i])) buf += s[i++];
        if (s[i] === "." && i + 1 < s.length && isDigit(s[i + 1])) {
          buf += s[i++];
          while (i < s.length && isDigit(s[i])) buf += s[i++];
        }
        const n = s[i + 1];
        if ((s[i] === "e" || s[i] === "E") && n !== undefined && (isDigit(n) || n === "+" || n === "-")) {
          buf += s[i++];
          if (s[i] === "+" || s[i] === "-") buf += s[i++];
          while (i < s.length && isDigit(s[i])) buf += s[i++];
        }
        push("number", Number(buf));
      }
      else if (identStart(c)) {
        let buf = "";
        while (i < s.length && identChar(s[i])) buf += s[i++];
        if (KEYWORDS.includes(buf)) push(buf, buf); else push("ident", buf);
      }
      else {
        const two = c + (s[i + 1] || "");
        if (MULTI[two]) { push(MULTI[two], two); i += 2; }
        else if (SINGLE[c]) { push(SINGLE[c], c); i++; }
        else throw new Error("Bada lex error: unexpected " + JSON.stringify(c) + " on line " + line);
      }
    }
    push("eof", null);
    return toks;
  }

  /* ───────────── parser ───────────── */

  function parse(source) {
    const toks = tokenize(source);
    let p = 0;
    const peek = () => toks[p];
    const at = (t) => toks[p].type === t;
    const advance = () => toks[p++];
    const accept = (t) => (at(t) ? advance() : null);
    const expect = (t) => {
      if (at(t)) return advance();
      throw new Error("Bada parse error: expected " + t + ", got " + peek().type + " (" + JSON.stringify(peek().value) + ") line " + peek().line);
    };
    const skipNewlines = () => { while (at("newline")) advance(); };
    const endOfStmt = () => at("newline") || at("eof") || at("end");

    function block(terms) {
      const stmts = [];
      skipNewlines();
      while (!terms.includes(peek().type) && !at("eof")) { stmts.push(statement()); skipNewlines(); }
      return stmts;
    }
    function expectBinder() {
      if (at("assign") || at("larrow")) return advance();
      throw new Error("Bada parse error: expected '=' or '<-', got " + peek().type + " line " + peek().line);
    }
    function params() {
      expect("lparen");
      const ps = [];
      while (!at("rparen")) { ps.push(expect("ident").value); if (!accept("comma")) break; }
      expect("rparen");
      return ps;
    }
    function parseDef() {
      advance();
      const name = expect("ident").value;
      const ps = params();
      const body = block(["end"]);
      expect("end");
      return { t: "Def", name, params: ps, body };
    }
    function statement() {
      switch (peek().type) {
        case "let": {
          advance();
          const first = expect("ident").value;
          let type = null, name = first;
          if (at("ident")) { type = first; name = advance().value; }
          expectBinder();
          return { t: "Decl", type, name, expr: expression() };
        }
        case "arr": case "has": {
          const type = advance().type;
          const name = expect("ident").value;
          expectBinder();
          return { t: "Decl", type, name, expr: expression() };
        }
        case "loop": {
          advance();
          const v = expect("ident").value;
          expect("in");
          const iter = expression();
          let body;
          if (accept("arrow")) body = [statement()];
          else { body = block(["end"]); expect("end"); }
          return { t: "Loop", v, iter, body };
        }
        case "def": return parseDef();
        case "library": {
          advance();
          const name = expect("ident").value;
          skipNewlines();
          const defs = [];
          while (!at("end")) { defs.push(parseDef()); skipNewlines(); }
          expect("end");
          return { t: "Library", name, defs };
        }
        case "if": {
          advance();
          const cond = expression();
          const thenBody = block(["elsif", "else", "end"]);
          const elsifs = [];
          while (at("elsif")) { advance(); const c = expression(); elsifs.push([c, block(["elsif", "else", "end"])]); }
          let elseBody = null;
          if (accept("else")) elseBody = block(["end"]);
          expect("end");
          return { t: "If", cond, thenBody, elsifs, elseBody };
        }
        case "while": {
          advance();
          const cond = expression();
          const body = block(["end"]);
          expect("end");
          return { t: "While", cond, body };
        }
        case "return": advance(); return { t: "Return", expr: endOfStmt() ? null : expression() };
        case "print": advance(); return { t: "Print", expr: expression() };
        case "import": advance(); return { t: "Import", path: expect("string").value };
        default: {
          const expr = expression();
          if (expr.t === "Ident" && at("assign")) { advance(); return { t: "Assign", name: expr.name, expr: expression() }; }
          return { t: "ExprStmt", expr };
        }
      }
    }

    const expression = () => parseOr();
    function binaryLevel(next, types) {
      return function () {
        let left = next();
        while (types.includes(peek().type)) { const op = advance().type; left = { t: "Binary", op, left, right: next() }; }
        return left;
      };
    }
    function parseUnary() {
      if (at("not") || at("minus")) { const op = advance().type; return { t: "Unary", op, expr: parseUnary() }; }
      return parsePostfix();
    }
    const parseMul = binaryLevel(parseUnary, ["star", "slash"]);
    const parseAdd = binaryLevel(parseMul, ["plus", "minus"]);
    const parseBadaOps = binaryLevel(parseAdd, ["larrow", "integ", "rarrow"]);
    const parseCmp = binaryLevel(parseBadaOps, ["lt", "le", "gt", "ge"]);
    const parseEq = binaryLevel(parseCmp, ["eq", "neq"]);
    const parseAnd = binaryLevel(parseEq, ["and"]);
    const parseOr = binaryLevel(parseAnd, ["or"]);

    function args() {
      expect("lparen");
      skipNewlines();
      const as = [];
      while (!at("rparen")) {
        as.push(expression());
        skipNewlines();
        if (!accept("comma")) break;
        skipNewlines();
      }
      expect("rparen");
      return as;
    }
    function parsePostfix() {
      let expr = parsePrimary();
      for (;;) {
        if (accept("dot")) expr = { t: "Member", obj: expr, name: expect("ident").value };
        else if (at("lparen")) expr = { t: "Call", callee: expr, args: args() };
        else if (at("lbracket")) {
          advance();
          let idx = expression();
          if (accept("dotdot")) idx = { t: "Range", from: idx, to: expression() };
          expect("rbracket");
          expr = { t: "Index", obj: expr, index: idx };
        }
        else break;
      }
      return expr;
    }
    function hashKey() {
      if (at("ident") || at("string")) return { t: "Lit", value: advance().value };
      if (at("number")) return { t: "Lit", value: advance().value };
      return expression();
    }
    function parsePrimary() {
      switch (peek().type) {
        case "def": {
          advance();
          const ps = params();
          const body = block(["end"]);
          expect("end");
          return { t: "Lambda", params: ps, body };
        }
        case "number": case "string": return { t: "Lit", value: advance().value };
        case "true": advance(); return { t: "Lit", value: true };
        case "false": advance(); return { t: "Lit", value: false };
        case "nil": advance(); return { t: "Lit", value: null };
        case "ident": return { t: "Ident", name: advance().value };
        case "lparen": { advance(); const e = expression(); expect("rparen"); return e; }
        case "lbracket": {
          advance();
          skipNewlines();
          if (accept("rbracket")) return { t: "List", elems: [] };
          const first = expression();
          if (accept("dotdot")) { const to = expression(); skipNewlines(); expect("rbracket"); return { t: "Range", from: first, to }; }
          const elems = [first];
          skipNewlines();
          while (accept("comma")) {
            skipNewlines();
            if (at("rbracket")) break;
            elems.push(expression());
            skipNewlines();
          }
          expect("rbracket");
          return { t: "List", elems };
        }
        case "lbrace": {
          advance();
          skipNewlines();
          const pairs = [];
          while (!at("rbrace")) {
            const k = hashKey();
            expect("colon");
            pairs.push([k, expression()]);
            skipNewlines();
            if (!accept("comma")) break;
            skipNewlines();
          }
          expect("rbrace");
          return { t: "Hash", pairs };
        }
        default:
          throw new Error("Bada parse error: unexpected " + peek().type + " (" + JSON.stringify(peek().value) + ") line " + peek().line);
      }
    }

    const stmts = [];
    skipNewlines();
    while (!at("eof")) { stmts.push(statement()); skipNewlines(); }
    return stmts;
  }

  /* ───────────── interpreter ───────────── */

  class Env {
    constructor(parent) { this.vars = new Map(); this.parent = parent || null; }
    define(name, value) { this.vars.set(name, value); }
    find(name) { for (let e = this; e; e = e.parent) if (e.vars.has(name)) return e; return null; }
    set(name, value) { (this.find(name) || this).vars.set(name, value); }
  }

  class Interpreter {
    constructor(opts) {
      opts = opts || {};
      this.global = new Env();
      this.natives = new Map();
      this.modules = new Map();
      this.loader = opts.loader || null;
      this.out = opts.out || function () {};
      this.output = [];
    }
    registerNative(name, fn) { this.natives.set(name, fn); }
    registerModule(name, fns) {
      const table = this.modules.get(name) || {};
      Object.assign(table, fns);
      this.modules.set(name, table);
    }
    run(source) {
      let last = null;
      try { for (const s of parse(source)) last = this.exec(s, this.global); }
      catch (e) { if (e instanceof ReturnSignal) return e.value; throw e; }
      return last;
    }
    // call a Bada callable from the host (request handlers)
    invoke(fn, args) {
      if (!this.callable(fn)) throw new Error("Bada: not callable");
      return this.callFunction(fn, args || []);
    }
    callable(v) { return v instanceof Fn || v instanceof NativeFn; }

    exec(node, env) {
      switch (node.t) {
        case "Lit": return node.value;
        case "List": return node.elems.map((e) => this.exec(e, env));
        case "Hash": return new Map(node.pairs.map(([k, v]) => [this.exec(k, env), this.exec(v, env)]));
        case "Range": {
          const a = Math.trunc(this.exec(node.from, env)), b = Math.trunc(this.exec(node.to, env));
          const out = [];
          for (let i = a; i <= b; i++) out.push(i);
          return out;
        }
        case "Index": return this.index(this.exec(node.obj, env), this.exec(node.index, env));
        case "Decl": {
          const v = this.exec(node.expr, env);
          if (node.type === "arr" && !Array.isArray(v)) throw new Error("Bada: arr expects an array");
          if (node.type === "has" && !(v instanceof Map)) throw new Error("Bada: has expects a hash");
          env.define(node.name, v);
          return v;
        }
        case "Loop": {
          const iter = this.exec(node.iter, env);
          const items = Array.isArray(iter) ? iter
            : iter instanceof Map ? Array.from(iter, ([k, v]) => [k, v])
            : iter instanceof Directive ? iter.lanes : [iter];
          let last = null;
          for (const item of Array.from(items)) {
            env.define(node.v, item);
            for (const s of node.body) last = this.exec(s, env);
          }
          return last;
        }
        case "Ident": {
          const e = env.find(node.name);
          if (e) return e.vars.get(node.name);
          if (this.natives.has(node.name)) return new NativeFn(this.natives.get(node.name), node.name);
          throw new Error("Bada: undefined variable '" + node.name + "'");
        }
        case "Assign": { const v = this.exec(node.expr, env); env.set(node.name, v); return v; }
        case "Print": { const v = this.exec(node.expr, env); const line = display(v); this.output.push(line); this.out(line); return v; }
        case "Return": throw new ReturnSignal(node.expr ? this.exec(node.expr, env) : null);
        case "Def": { env.define(node.name, new Fn(node.name, node.params, node.body, env)); return null; }
        case "Lambda": return new Fn(null, node.params, node.body, env);
        case "Library": {
          const libEnv = new Env(this.global);
          const fns = {};
          for (const d of node.defs) { const fn = new Fn(d.name, d.params, d.body, libEnv); libEnv.define(d.name, fn); fns[d.name] = fn; }
          this.registerModule(node.name, fns);
          return null;
        }
        case "Import": {
          if (!this.loader) throw new Error("Bada: no loader configured for import");
          for (const s of parse(this.loader(node.path))) this.exec(s, this.global);
          return null;
        }
        case "If": {
          if (truthy(this.exec(node.cond, env))) return this.block(node.thenBody, env);
          for (const [c, b] of node.elsifs) if (truthy(this.exec(c, env))) return this.block(b, env);
          return node.elseBody ? this.block(node.elseBody, env) : null;
        }
        case "While": {
          let last = null;
          while (truthy(this.exec(node.cond, env))) last = this.block(node.body, env);
          return last;
        }
        case "Unary": {
          const v = this.exec(node.expr, env);
          return node.op === "not" ? !truthy(v) : -v;
        }
        case "Binary": return this.binary(node, env);
        case "Call": return this.call(node, env);
        case "Member": {
          if (node.obj.t === "Ident" && this.modules.has(node.obj.name)) {
            const mod = node.obj.name, meth = node.name;
            return new NativeFn((...a) => this.callModule(mod, meth, a), mod + "." + meth);
          }
          throw new Error("Bada: '" + node.name + "' is only valid as a call");
        }
        case "ExprStmt": return this.exec(node.expr, env);
        default: throw new Error("Bada eval error: unknown node " + node.t);
      }
    }
    block(stmts, env) { let last = null; for (const s of stmts) last = this.exec(s, env); return last; }

    index(obj, idx) {
      const one = (seq, i) => { i = Math.trunc(i); if (i < 0) i += seq.length; const v = seq[i]; return v === undefined ? null : v; };
      if (Array.isArray(obj)) return Array.isArray(idx) ? idx.map((i) => one(obj, i)) : one(obj, idx);
      if (obj instanceof Map) { const v = obj.get(idx); return v === undefined ? null : v; }
      if (typeof obj === "string") { const cs = Array.from(obj); return Array.isArray(idx) ? idx.map((i) => one(cs, i) || "").join("") : one(cs, idx); }
      if (obj instanceof Directive) return one(obj.lanes, idx);
      throw new Error("Bada: cannot index " + display(obj));
    }

    binary(node, env) {
      if (node.op === "and") { const l = this.exec(node.left, env); return truthy(l) ? this.exec(node.right, env) : false; }
      if (node.op === "or") return truthy(this.exec(node.left, env)) || truthy(this.exec(node.right, env));
      const l = this.exec(node.left, env), r = this.exec(node.right, env);
      switch (node.op) {
        case "plus": return (typeof l === "string" || typeof r === "string") ? display(l) + display(r) : l + r;
        case "minus": return l - r;
        case "star": return l * r;
        case "slash": return l / r;
        case "eq": return equal(l, r);
        case "neq": return !equal(l, r);
        case "lt": return l < r;
        case "le": return l <= r;
        case "gt": return l > r;
        case "ge": return l >= r;
        case "larrow": if (l instanceof Directive) { l.lanes = [r]; return l; } return new Directive([r]);
        case "integ": {
          const d = this.asDirective(l);
          if (this.callable(r)) return new Directive(d.lanes.map((x) => this.callFunction(r, [x])));
          if (Array.isArray(r) && r.length && r.every((e) => this.callable(e)))
            return new Directive(d.lanes.flatMap((x) => r.map((f) => this.callFunction(f, [x]))));
          if (Array.isArray(r)) return new Directive(r.slice());
          if (typeof r === "number") return new Directive(d.lanes.flatMap((x) => new Array(Math.trunc(r)).fill(x)));
          return new Directive(d.lanes.map(() => r));
        }
        case "rarrow": {
          const d = this.asDirective(l);
          if (r === null) return d.lanes.slice();
          if (!this.callable(r)) throw new Error("Bada: >- needs a 2-arg merge directive");
          if (!d.lanes.length) return null;
          return d.lanes.reduce((acc, x) => this.callFunction(r, [acc, x]));
        }
        default: throw new Error("Bada: bad operator " + node.op);
      }
    }
    asDirective(v) {
      if (v instanceof Directive) return v;
      return new Directive(Array.isArray(v) ? Array.from(v) : [v]);
    }

    call(node, env) {
      const args = node.args.map((a) => this.exec(a, env));
      const callee = node.callee;
      if (callee.t === "Member" && callee.obj.t === "Ident" && this.modules.has(callee.obj.name))
        return this.callModule(callee.obj.name, callee.name, args);
      if (callee.t === "Ident") {
        const e = env.find(callee.name);
        if (e && this.callable(e.vars.get(callee.name))) return this.callFunction(e.vars.get(callee.name), args);
        if (this.natives.has(callee.name)) return this.norm(this.natives.get(callee.name)(...args));
        throw new Error("Bada: undefined function '" + callee.name + "'");
      }
      const fn = this.exec(callee, env);
      if (this.callable(fn)) return this.callFunction(fn, args);
      throw new Error("Bada: not callable");
    }
    callModule(mod, name, args) {
      const table = this.modules.get(mod);
      if (!table) throw new Error("Bada: unknown module " + mod);
      const target = table[name];
      if (target === undefined) throw new Error("Bada: " + mod + " has no member " + name);
      return target instanceof Fn ? this.callFunction(target, args) : this.norm(target(...args));
    }
    callFunction(fn, args) {
      if (fn instanceof NativeFn) return this.norm(fn.fn(...args));
      const local = new Env(fn.closure);
      fn.params.forEach((p, i) => local.define(p, args[i] === undefined ? null : args[i]));
      let result = null;
      try { for (const s of fn.body) result = this.exec(s, local); }
      catch (e) { if (e instanceof ReturnSignal) return e.value; throw e; }
      return result;
    }
    norm(v) { return v === undefined ? null : v; }
  }

  return { Tuple, ImmutableError, Directive, Fn, NativeFn, Interpreter, tokenize, parse, display, equal, truthy, formatFloat };
})();
if (typeof module !== "undefined" && module.exports) module.exports = BadaLang;
