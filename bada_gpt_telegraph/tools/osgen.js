/*
 * osgen.js — BadaOS を Bada ソースから生成してファイルに書き出す。
 *
 *   node bada_gpt_telegraph/tools/osgen.js            # os/ に書き出す
 *   node bada_gpt_telegraph/tools/osgen.js --check    # 生成して検証だけ (CI 用・書き出さない)
 *
 * 出力 (os/):
 *   BadaOS-14.html   … 自己完結のデスクトップ環境 (ブラウザで開くだけで動く・製品向け)
 *   badaos14.bada    … 量子OSの Bada ソース (BadaInterp で実行できる)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { console, TextEncoder, TextDecoder, atob, btoa, Uint8Array, Float32Array, Map, Math, Date, URL };
vm.createContext(ctx);
for (const f of ["src/engine.js", "src/phasecore.js", "src/comprehend.js", "src/ledger.js", "src/silent.js", "src/telephacy.js", "src/bio.js", "src/bci.js", "src/generate.js", "src/quantumos.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
}
const generateQuantumOS = vm.runInContext("generateQuantumOS", ctx);
const verifyQuantumOS = vm.runInContext("verifyQuantumOS", ctx);

const version = 14;
const g = generateQuantumOS({ version: version, theme: { mode: "dark", accent: "#4f8cff" } });
const v = verifyQuantumOS(g.html, g.bada);

console.log("BadaOS " + version + " — 検証:");
v.checks.forEach((c) => console.log("  " + (c.ok ? "✓" : "✗") + " " + c.name + " — " + c.detail));
if (!v.ok) { console.error("検証に失敗しました。"); process.exit(1); }

if (process.argv.includes("--check")) {
  console.log("OK (書き出しなし)。HTML " + Math.round(g.html.length / 1024) + " KB / Bada " + g.bada.split("\n").length + " 行");
  process.exit(0);
}

const outDir = path.join(root, "os");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "BadaOS-" + version + ".html"), g.html);
fs.writeFileSync(path.join(outDir, "badaos" + version + ".bada"), g.bada);
console.log("\nwrote os/BadaOS-" + version + ".html (" + Math.round(g.html.length / 1024) + " KB)");
console.log("wrote os/badaos" + version + ".bada (" + g.bada.split("\n").length + " 行)");
