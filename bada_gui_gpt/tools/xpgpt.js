/*
 * xpgpt.js — Bada XP GPT のコマンドライン (量子 Bada の処理系とシンギュラリティ)
 *
 *   node bada_gui_gpt/tools/xpgpt.js run   <file.bada>     インタプリタで実行
 *   node bada_gui_gpt/tools/xpgpt.js build <file.bada>     コンパイル (バイトコード) して VM で実行
 *   node bada_gui_gpt/tools/xpgpt.js emit  <file.bada>     バイトコードと、実行した回路の OpenQASM 3
 *   node bada_gui_gpt/tools/xpgpt.js check <file.bada>     run と build が同じ出力・同じ台帳の跡になるか
 *   node bada_gui_gpt/tools/xpgpt.js tokens|ast <file.bada>
 *   node bada_gui_gpt/tools/xpgpt.js singularity [世代数=16] [--drive=1] [--horizon=512] [--seed=2026]
 *
 * src/engine.js と src/xpgpt.js を DOM 無しの vm で読み込みます (ネットワークもファイル書き込みも使いません)。
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const sandbox = { console, Math, TextEncoder, TextDecoder };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ["engine.js", "xp.js", "xpgpt.js"]) {
  const file = path.join(__dirname, "..", "src", f);
  vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
}
const X = sandbox.Bifrost.xpgpt;

function usage() {
  console.error(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 12).map((l) => l.replace(/^ \* ?/, "")).join("\n"));
  process.exit(2);
}
function flag(name, dflt) {
  const a = process.argv.find((x) => x.startsWith("--" + name + "="));
  return a ? parseFloat(a.split("=")[1]) : dflt;
}
function report(res) {
  if (res.out.length) console.log(res.out.join("\n"));
  if (!res.ok) { console.error("エラー (" + res.kind + "): " + res.error); process.exit(1); }
}

const [cmd, arg] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!cmd) usage();

if (cmd === "singularity") {
  const n = Math.max(1, parseInt(arg || "16", 10));
  const u = new X.Singularity({ drive: flag("drive", 1), gateFuel: flag("horizon", 512), seed: flag("seed", 2026) });
  console.log("世代  損失   語彙  検証済/地平線の先/却下  新しい語  増幅率 (1 語が展開する量子命令数)");
  for (let i = 0; i < n; i++) {
    const r = u.step();
    console.log(String(r.gen).padStart(3) + (r.past ? "✦" : " ") + " " + r.loss.toFixed(3).padStart(6) + String(r.vocab).padStart(6) + "  " +
      (r.verified + "/" + r.horizon + "/" + (r.rejected + r.incomplete)).padEnd(22) + String(r.word || "—").padEnd(9) + r.ampText);
  }
  const s = u.summary();
  console.log("\n状態: " + s.state + (s.horizonGen ? " — 第 " + s.horizonGen + " 世代で地平線 (" + s.horizon + ") を超えました" : " — 地平線 (" + s.horizon + ") には未到達"));
  console.log("GPT の損失: " + s.loss0.toFixed(3) + " → " + s.loss.toFixed(3) + " nat / トークン、語彙 " + s.vocab + "、規則 " + s.rules);
  console.log("\n# リバイザが刻んだ文法 (末尾 5 行)\n" + u.prelude.trim().split("\n").slice(-5).join("\n"));
  process.exit(0);
}

if (!arg) usage();
const src = fs.readFileSync(arg, "utf8");
try {
  if (cmd === "tokens") X.lex(src).forEach((t) => console.log(t.line + "\t" + t.t + "\t" + t.lx));
  else if (cmd === "ast") console.log(JSON.stringify(X.parse(src, new X.Grammar()), (k, v) => (k === "span" || k === "pat" ? undefined : v), 1));
  else if (cmd === "run" || cmd === "build") report(X.run(src, { mode: cmd }));
  else if (cmd === "emit") {
    const res = X.run(src, { mode: "build" });
    if (res.program) console.log(X.disassemble(res.program) + "\n\n// ---- OpenQASM 3 ----\n" + X.toQasm(res.rt));
    if (!res.ok) { console.error("エラー (" + res.kind + "): " + res.error); process.exit(1); }
  } else if (cmd === "check") {
    const c = X.certify(src);
    report(c.run);
    console.log("\nインタプリタ = コンパイル版: " + (c.same ? "一致 (出力 " + c.run.out.length + " 行、台帳 " + c.run.ledger.length + " 件、量子命令 " + c.run.usedGates + ")" : "不一致"));
    process.exit(c.same ? 0 : 1);
  } else usage();
} catch (e) {
  if (e instanceof X.BadaError) { console.error("エラー (" + e.kind + "): " + e.message); process.exit(1); }
  throw e;
}
