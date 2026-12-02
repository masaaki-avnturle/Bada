/*
 * osgen.js — BadaOS を Bada ソースから生成してファイルに書き出す。
 *
 *   node bada_gpt_telegraph/tools/osgen.js            # os/ に書き出す
 *   node bada_gpt_telegraph/tools/osgen.js --check    # 生成して検証だけ (CI 用・書き出さない)
 *
 * 出力 (os/):
 *   BadaOS-14.html              … 量子スケジュール式デスクトップ環境 (製品向け)
 *   badaos14.bada               … 量子OSの Bada ソース
 *   BadaOS-Longhorn-9wm.html    … Longhorn 風 × 9wm 操作のデスクトップ環境
 *   badaos-longhorn.bada        … その Bada ソース
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { console, TextEncoder, TextDecoder, atob, btoa, Uint8Array, Float32Array, Map, Math, Date, URL };
vm.createContext(ctx);
for (const f of ["src/engine.js", "src/phasecore.js", "src/comprehend.js", "src/ledger.js", "src/silent.js", "src/telephacy.js", "src/bio.js", "src/bci.js", "src/generate.js", "src/quantumos.js", "src/longhorn9wm.js", "src/ubuntugnome.js", "src/ubuntu9wm.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
}
const generateQuantumOS = vm.runInContext("generateQuantumOS", ctx);
const verifyQuantumOS = vm.runInContext("verifyQuantumOS", ctx);
const generateLonghorn9wm = vm.runInContext("generateLonghorn9wm", ctx);
const verifyLonghorn9wm = vm.runInContext("verifyLonghorn9wm", ctx);
const generateUbuntu = vm.runInContext("generateUbuntu", ctx);
const verifyUbuntu = vm.runInContext("verifyUbuntu", ctx);
const generateUbuntu9wm = vm.runInContext("generateUbuntu9wm", ctx);
const verifyUbuntu9wm = vm.runInContext("verifyUbuntu9wm", ctx);

const builds = [
  { file: "BadaOS-14.html", bada: "badaos14.bada", name: "BadaOS 14 (量子スケジューラ)", g: generateQuantumOS({ version: 14, theme: { mode: "dark", accent: "#4f8cff" } }), verify: verifyQuantumOS },
  { file: "BadaOS-Longhorn-9wm.html", bada: "badaos-longhorn.bada", name: "BadaOS Longhorn (9wm 風)", g: generateLonghorn9wm({}), verify: verifyLonghorn9wm },
  { file: "BadaOS-Ubuntu.html", bada: "badaos-ubuntu.bada", name: "BadaOS Ubuntu (GNOME 風・mlterm + アプリ一式)", g: generateUbuntu({}), verify: verifyUbuntu },
  { file: "BadaOS-Ubuntu-w9wm.html", bada: "badaos-ubuntu-w9wm.bada", name: "BadaOS Ubuntu × w9wm (mlterm + アプリ一式を w9wm で)", g: generateUbuntu9wm({}), verify: verifyUbuntu9wm }
];

let allOk = true;
for (const b of builds) {
  const v = b.verify(b.g.html, b.g.bada);
  console.log(b.name + " — 検証:");
  v.checks.forEach((c) => console.log("  " + (c.ok ? "✓" : "✗") + " " + c.name + " — " + c.detail));
  if (!v.ok) allOk = false;
}
if (!allOk) { console.error("検証に失敗しました。"); process.exit(1); }

if (process.argv.includes("--check")) {
  console.log("OK (書き出しなし)。" + builds.map((b) => b.name + " " + Math.round(b.g.html.length / 1024) + " KB").join(" / "));
  process.exit(0);
}

const outDir = path.join(root, "os");
fs.mkdirSync(outDir, { recursive: true });
for (const b of builds) {
  fs.writeFileSync(path.join(outDir, b.file), b.g.html);
  fs.writeFileSync(path.join(outDir, b.bada), b.g.bada);
  console.log("\nwrote os/" + b.file + " (" + Math.round(b.g.html.length / 1024) + " KB) + os/" + b.bada + " (" + b.g.bada.split("\n").length + " 行)");
}
