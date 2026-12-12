/*
 * cloud-crosscheck.js — run Bada library calls on the dojo page's
 * interpreter and print each result in a canonical text form.
 *
 *   node cloud-crosscheck.js CASES.json     (driven by cloud-crosscheck.py)
 *
 * CASES.json is [[function, [args...]], ...]; an integer too large for a
 * double is written {"$int": "digits"}.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const page = process.argv[3] || path.join(__dirname, "..", "index.html");   /* 既定は道場のページ */
const src = fs.readFileSync(page, "utf8");
const m = src.match(/<script>([\s\S]*)<\/script>/);
const el = () => new Proxy({ style: {}, value: "", innerHTML: "" }, {
  get(t, p){ return p in t ? t[p] : (p === "querySelectorAll" ? () => [] : () => el()); },
  set(t, p, v){ t[p] = v; return true; }
});
const sandbox = {
  console, setTimeout(fn){ fn(); }, setInterval(){ return 0; }, clearInterval(){}, alert(){},
  localStorage: { _d: {}, getItem(k){ return k in this._d ? this._d[k] : null; }, setItem(k, v){ this._d[k] = String(v); } },
  window: {},
  document: { getElementById(){ return el(); }, createElement(){ return el(); }, querySelectorAll(){ return []; },
              addEventListener(){}, removeEventListener(){} }
};
if (/Bifrost\.cloud/.test(src)){ delete sandbox.document; Object.assign(sandbox, { TextEncoder, TextDecoder }); }      /* Bada GUI GPT: 画面は起こさずエンジンだけ */
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(m[1], sandbox, { filename: "index.html<script>" });
const raw = vm.runInContext('typeof badaFilesRaw === "function" ? badaFilesRaw : Bifrost.cloud.raw', sandbox);

function arg(v){
  if (Array.isArray(v)) return v.map(arg);
  if (v && typeof v === "object" && "$int" in v) return BigInt(v.$int);
  return v;
}
function canon(v){
  if (v === null || v === undefined) return "nil";
  if (v === true) return "true";
  if (v === false) return "false";
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "number") return Number.isInteger(v) && Math.abs(v) < 1e15 ? v.toFixed(1) : v.toPrecision(9);
  if (typeof v === "string") return JSON.stringify(v);
  return "[" + Array.from(v, canon).join(",") + "]";
}
const cases = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const out = cases.map(([fn, args]) => {
  try { return canon(raw(fn, args.map(arg))); }
  catch (e){ return "ERROR " + e.message; }
});
process.stdout.write(JSON.stringify(out));
