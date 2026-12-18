/* chat-host.js — the "bada-chat" variant for the JavaScript host.
 *
 * The counterpart of bada_ruby/lib/bada/lang/chatweb.rb: it gives the Bada
 * chat program (bada/app/chat.bada + std/chat.bada + std/zone.bada — the very
 * same sources the Ruby server runs) the things a language cannot do alone.
 * Here there is no socket: `Http.serve` just registers the Bada handler, and
 * the app shell calls chat.request(...) for every click and form submit.
 *
 *   BadaChatHost.create({ sources, ledger, blobs, onAppend, onBlob, zone, knot })
 *     -> { request(req) -> response, ledgerJsonl(), interp }
 */
var BadaChatHost = (function (Lang) {
  "use strict";
  const { Tuple, ImmutableError, Interpreter, display } = Lang;

  /* ───────────── SHA-256 (synchronous; the ledger hash chain needs it) ───────────── */
  const K = new Uint32Array(64);
  (function () {
    let n = 0;
    for (let c = 2; n < 64; c++) {
      let prime = true;
      for (let d = 2; d * d <= c; d++) if (c % d === 0) { prime = false; break; }
      if (prime) { K[n++] = (Math.cbrt(c) % 1) * 4294967296; }
    }
  })();
  function sha256(bytes) {
    const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const len = bytes.length;
    const padded = new Uint8Array(((len + 9 + 63) >> 6) << 6);
    padded.set(bytes);
    padded[len] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, Math.floor(len / 536870912));
    view.setUint32(padded.length - 4, (len * 8) >>> 0);
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
    }
    return Array.from(h, (x) => x.toString(16).padStart(8, "0")).join("");
  }
  const utf8 = (s) => new TextEncoder().encode(String(s));
  const toBytes = (v) => (v instanceof Uint8Array ? v : utf8(v === null || v === undefined ? "" : v));
  const shaText = (s) => sha256(utf8(s));

  /* ───────────── Ledger: append-only, hash-chained tuples ─────────────
   * Same record format and the same hash as the Ruby host, so a ledger.jsonl
   * exported here verifies there (and the other way round). */
  const GENESIS = "0".repeat(64);
  class Ledger {
    constructor(records, onAppend) {
      this.rows = [];
      this.onAppend = onAppend || function () {};
      for (const rec of records || []) this.rows.push(Tuple.of([rec.seq, rec.hash, Tuple.of(rec.t)]));
      if (!this.verify()) throw new Error("Ledger: ハッシュ連鎖が壊れています（履歴が外部で書き換えられました）");
    }
    get size() { return this.rows.length; }
    head() { return this.rows.length ? this.rows[this.rows.length - 1][1] : GENESIS; }
    static hash(prev, elems) { return shaText(prev + "\n" + JSON.stringify(elems)); }
    append(event) {
      if (!(event instanceof Tuple)) throw new Error("Ledger.append: tuple が必要です");
      for (const e of event) {
        if (!(e === null || typeof e === "boolean" || typeof e === "number" || typeof e === "string"))
          throw new Error("Ledger.append: tuple の要素は 文字列/数値/真偽/nil のみ");
      }
      const seq = this.rows.length + 1, prev = this.head(), t = Array.from(event);
      const hash = Ledger.hash(prev, t);
      this.rows.push(Tuple.of([seq, hash, event]));
      this.onAppend({ seq, prev, hash, t });
      return seq;
    }
    verify() {
      let prev = GENESIS;
      for (let i = 0; i < this.rows.length; i++) {
        const row = this.rows[i];
        if (row[0] !== i + 1 || row[1] !== Ledger.hash(prev, Array.from(row[2]))) return false;
        prev = row[1];
      }
      return true;
    }
    jsonl() {
      let prev = GENESIS, out = "";
      for (const row of this.rows) {
        out += JSON.stringify({ seq: row[0], prev, hash: row[1], t: Array.from(row[2]) }) + "\n";
        prev = row[1];
      }
      return out;
    }
  }

  /* ───────────── Blob store: write-once, content-addressed ───────────── */
  class BlobStore {
    constructor(blobs, onBlob) {
      this.blobs = blobs || new Map();       // sha -> Uint8Array
      this.onBlob = onBlob || function () {};
      this.texts = new Map();
    }
    put(data) {
      const bytes = toBytes(data);
      const sha = sha256(bytes);
      if (!this.blobs.has(sha)) { this.blobs.set(sha, bytes); this.onBlob(sha, bytes); }
      return sha;
    }
    get(sha) { return this.blobs.get(String(sha)) || null; }
    isPdf(sha) { const b = this.get(sha); return !!b && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46; }
    text(sha) {
      sha = String(sha);
      if (this.texts.has(sha)) return this.texts.get(sha);
      const b = this.get(sha);
      let t = null;
      if (b && !this.isPdf(sha) && !b.includes(0)) {
        for (const enc of ["utf-8", "shift_jis", "euc-jp"]) {
          try { t = new TextDecoder(enc, { fatal: true }).decode(b); break; } catch (e) { /* next encoding */ }
        }
        if (t === null) t = new TextDecoder("utf-8").decode(b);
      }
      this.texts.set(sha, t);
      return t;
    }
  }

  /* ───────────── helpers ───────────── */
  const chars = (s) => Array.from(String(s));
  const mod = (a, b) => ((a % b) + b) % b;
  function regex(pattern, flags, global) {
    let f = "m" + (global ? "g" : "");
    flags = String(flags || "");
    if (flags.includes("i")) f += "i";
    if (flags.includes("m")) f += "s";            // Ruby's /m = "dot matches newline"
    try { return new RegExp(String(pattern), f + "u"); }
    catch (e1) {
      try { return new RegExp(String(pattern), f); }
      catch (e2) { const err = new Error("正規表現エラー: " + e2.message); err.status = 400; throw err; }
    }
  }
  // Ruby replacement syntax (\1, \0, \\) -> JavaScript ($1, $&, \)
  function replacement(rep) {
    return String(rep).replace(/\$/g, "$$$$").replace(/\\(\\|\d)/g, (m, c) => (c === "\\" ? "\\" : c === "0" ? "$&" : "$" + c));
  }
  function toJson(v) {
    if (v instanceof Map) { const o = {}; for (const [k, x] of v) o[String(k)] = toJson(x); return o; }
    if (Array.isArray(v)) return Array.from(v, toJson);
    return v === undefined ? null : v;
  }
  function fromJson(v) {
    if (Array.isArray(v)) return v.map(fromJson);
    if (v && typeof v === "object") return new Map(Object.entries(v).map(([k, x]) => [k, fromJson(x)]));
    return v;
  }
  const escapeHtml = (s) => display(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" }[c]));
  function now() {
    const d = new Date(), p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
  }

  /* ───────────── the variant ───────────── */
  function create(opts) {
    const ledger = new Ledger(opts.ledger, opts.onAppend);
    const blobs = new BlobStore(opts.blobs, opts.onBlob);
    const config = new Map([["port", 0], ["host", "app"], ["dir", "この端末の中"], ["zone", opts.zone || "chat.or.jp"],
                            ["knot", opts.knot || "trefoil"], ["peers", new Map()]]);
    const sources = opts.sources;
    const interp = new Interpreter({
      out: opts.out,
      loader: (path) => { if (!(path in sources)) throw new Error("Bada import: cannot find " + path); return sources[path]; }
    });
    const N = (name, fn) => interp.registerNative(name, fn);
    const frozen = (x, op) => { if (Object.isFrozen(x)) throw new ImmutableError(op); };
    let handler = null;

    // kernel
    N("str", display);
    N("len", (x) => (typeof x === "string" ? chars(x).length : x instanceof Map ? x.size : x && x.length !== undefined ? x.length : 0));
    N("round", (x, n = 0) => { const m = Math.pow(10, Math.trunc(n)); return Math.round(x * m) / m; });
    N("range", (n) => Array.from({ length: Math.max(0, Math.trunc(n)) }, (_, i) => i));
    N("tuple", (...xs) => Tuple.of(xs));
    N("is_tuple", (x) => x instanceof Tuple);
    N("push", (a, x) => { frozen(a, "push"); a.push(x); return a; });
    N("set_at", (a, i, v) => { frozen(a, "set_at"); a[Math.trunc(i)] = v; return a; });
    N("at", (a, i) => a[Math.trunc(i)]);
    N("keys", (h) => (h instanceof Map ? Array.from(h.keys()) : []));
    N("values", (h) => (h instanceof Map ? Array.from(h.values()) : []));
    N("contains", (s, sub) => display(s).includes(display(sub)));
    N("upcase", (s) => display(s).toUpperCase());
    N("fill", (n, v) => new Array(Math.trunc(n)).fill(v));
    N("abs", Math.abs); N("sqrt", Math.sqrt); N("log", Math.log); N("exp", Math.exp);
    N("floor", Math.floor); N("ceil", Math.ceil); N("pow", Math.pow); N("mod", mod); N("int", Math.trunc);
    // bada-chat builtins
    N("join", (a, sep = "") => Array.from(a, display).join(display(sep)));
    N("split", (s, sep = "\n") => display(s).split(display(sep)));
    N("trim", (s) => display(s === null ? "" : s).trim());
    N("downcase", (s) => display(s).toLowerCase());
    N("substr", (s, from, n) => { const c = chars(display(s)); from = Math.trunc(from); return (n === undefined || n === null ? c.slice(from) : c.slice(from, from + Math.trunc(n))).join(""); });
    N("starts_with", (s, p) => display(s).startsWith(display(p)));
    N("ends_with", (s, p) => display(s).endsWith(display(p)));
    N("num", (s) => (/^\s*-?\d+\s*$/.test(display(s)) ? parseInt(s, 10) : null));
    N("get", (h, k, d = null) => (h instanceof Map && h.has(k) ? h.get(k) : d));
    N("has_key", (h, k) => h instanceof Map && h.has(k));
    N("put", (h, k, v) => { frozen(h, "put"); h.set(k, v); return h; });
    N("reverse", (a) => Array.from(a).reverse());
    N("codes", (s) => { s = display(s); const out = []; for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); return out; });
    N("from_codes", (a) => { let s = ""; for (const c of a) s += String.fromCharCode(c); return s; });
    N("f5", (x) => Number(x).toFixed(5));
    N("rand", Math.random);

    interp.registerModule("Html", { esc: escapeHtml, url: (s) => encodeURIComponent(display(s)) });
    interp.registerModule("Sys", {
      now: opts.now || now,
      config: (k, d = null) => (config.has(k) ? config.get(k) : d),
      sha: (s) => sha256(toBytes(s))
    });
    interp.registerModule("Json", {
      dump: (v) => JSON.stringify(toJson(v)),
      parse: (s) => { try { return fromJson(JSON.parse(display(s))); } catch (e) { return null; } }
    });
    interp.registerModule("Re", {
      test: (s, p, f) => regex(p, f).test(display(s)),
      match: (s, p, f) => { const m = regex(p, f).exec(display(s)); return m ? Array.from(m, (x) => (x === undefined ? null : x)) : null; },
      scan: (s, p, f) => Array.from(display(s).matchAll(regex(p, f, true)), (m) => (m.length > 1 ? m.slice(1) : [m[0]])),
      count: (s, p, f) => Array.from(display(s).matchAll(regex(p, f, true))).length,
      sub: (s, p, r, f) => display(s).replace(regex(p, f), replacement(r)),
      gsub: (s, p, r, f) => display(s).replace(regex(p, f, true), replacement(r)),
      split: (s, p, f) => display(s).split(regex(p, f)),
      lines: (s, p, f, max = 200) => {
        const re = regex(p, f), hits = [];
        const lines = display(s).split("\n");
        for (let i = 0; i < lines.length && hits.length < max; i++) if (re.test(lines[i])) hits.push([i + 1, lines[i]]);
        return hits;
      },
      valid: (p, f) => { try { regex(p, f); return true; } catch (e) { return false; } }
    });
    interp.registerModule("Ledger", {
      append: (t) => ledger.append(t),
      all: () => ledger.rows.slice(),
      size: () => ledger.size,
      at: (seq) => (seq >= 1 ? ledger.rows[Math.trunc(seq) - 1] : null),
      head: () => ledger.head(),
      verify: () => ledger.verify()
    });
    interp.registerModule("Blob", {
      put: (d) => blobs.put(d),
      exists: (sha) => !!blobs.get(sha),
      text: (sha) => blobs.text(sha),
      is_pdf: (sha) => blobs.isPdf(sha),
      size: (sha) => { const b = blobs.get(sha); return b ? b.length : 0; }
    });

    // Ref — the saved material as reference: plain keyword retrieval over its lines.
    const learned = [], seen = new Set();
    function terms(q) {
      const out = new Set();
      for (const w of String(q).toLowerCase().match(/[a-z0-9_]{2,}|[^\x00-\x7f\s、。？！「」（）]+/g) || []) {
        if (/^[a-z0-9_]+$/.test(w) || w.length <= 2) out.add(w);
        else for (let i = 0; i + 2 <= w.length; i++) out.add(w.slice(i, i + 2));
      }
      return Array.from(out);
    }
    interp.registerModule("Ref", {
      learn: (text, source) => {
        const key = source + ":" + shaText(display(text));
        if (!display(text).trim() || seen.has(key)) return false;
        seen.add(key);
        for (const line of display(text).slice(0, 200000).split("\n")) if (line.trim().length > 3) learned.push({ line: line.trim(), source: display(source) });
        return true;
      },
      ask: (q) => {
        const ts = terms(q);
        const scored = learned.map((l) => ({ l, score: ts.filter((t) => l.line.toLowerCase().includes(t)).length }))
          .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 6);
        if (!scored.length) return "保存した資料の中に、関連する記述は見つかりませんでした。";
        return "関連する記述:\n" + scored.map((x) => "- " + x.l.line.slice(0, 200) + " （" + x.l.source + "）").join("\n");
      },
      size: () => learned.length
    });

    // no sockets inside the app: this node has no peers, and serve() only registers the handler
    interp.registerModule("Net", { get: () => null, post: () => null });
    interp.registerModule("Http", { serve: (_port, h) => { handler = h; return true; } });

    interp.run(sources["app/chat.bada"]);
    if (!handler) throw new Error("chat.bada did not call Http.serve");

    /* request({method, url, form: {name: value}, files: [{field, filename, type, data: Uint8Array}]})
       -> {status, type, body, location, blob: Uint8Array|null, download, inline} */
    function request(req) {
      const [rawPath, qs] = String(req.url || "/").split("#")[0].split(/\?(.*)/s);
      const query = new Map();
      for (const [k, v] of new URLSearchParams(qs || "")) query.set(k, v);
      const form = new Map(Object.entries(req.form || {}));
      let method = String(req.method || "GET").toUpperCase();
      const override = String(form.get("_method") || "").toUpperCase();
      if (method === "POST" && ["DELETE", "PUT", "PATCH"].includes(override)) method = override;
      const files = (req.files || []).map((f) => new Map([["field", f.field], ["filename", String(f.filename).split(/[\\/]/).pop()],
        ["type", f.type || "application/octet-stream"], ["size", f.data.length], ["data", f.data]]));
      const breq = new Map([["method", method], ["path", decodeURIComponent(rawPath || "/")], ["query", query], ["form", form],
        ["files", files], ["headers", new Map()], ["type", ""], ["body", req.text || ""], ["text", req.text || ""]]);
      let res;
      try { res = interp.invoke(handler, [breq]); }
      catch (e) {
        if (!e || !e.status) throw e;
        return { status: e.status, type: "text/plain; charset=utf-8", body: e.status + "\n" + e.message + "\n" };
      }
      if (!(res instanceof Map)) return { status: 500, type: "text/plain; charset=utf-8", body: "handler returned no response" };
      const sha = res.get("blob");
      return {
        status: res.get("status") || 200, type: res.get("type") || "text/html; charset=utf-8", body: display(res.get("body") || ""),
        location: res.get("location") || null, blob: sha ? blobs.get(sha) : null,
        download: res.get("download") || null, inline: !!res.get("inline")
      };
    }

    return { request, interp, ledger, ledgerJsonl: () => ledger.jsonl(), sha256 };
  }

  return { create, sha256, Ledger, BlobStore };
})(typeof BadaLang !== "undefined" ? BadaLang : require("./bada-lang.js"));
if (typeof module !== "undefined" && module.exports) module.exports = BadaChatHost;
