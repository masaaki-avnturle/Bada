#!/usr/bin/env node
/* ============================================================================
 * build.js — Bada w9 (bada_w9/index.html) を一枚の HTML に組み立てる。
 *
 *   <script 1> Bada 言語コア        ../bada_gui_ide/www/bada.js
 *   <script 2> Bada 橋エンジン      ../bada_hashi/index.html の 1〜5 節      → W9_HASHI
 *              BadaGPT エンジン     ../bada_gpt_dojo/index.html のエンジン部 → W9_GPT
 *              生成するアプリに埋め込む橋エンジンの原文                     → W9_HASHI_SRC
 *              最初から置くファイル ../bada_hashi/programs ほか             → W9_SEED
 *              Bada 橋工房          ../bada_zone_studio/index.html (丸ごと)  → W9_STUDIO
 *              生成するアプリに埋め込む「組み立て」の実行部 src/kumitate.js → W9_KM_RT
 *   <script 3> src/shell.js + src/kikaku.js + src/programs.js + src/ui.js + 起動
 *
 * エンジンは写しを持たず、元のアプリから毎回切り出す。だから bada-mostik も
 * bada-gpt も、元の画面版と同じコードで動く。
 *
 *   node tools/build.js          index.html を生成
 *   node tools/build.js --check  生成物が最新かどうかだけを確かめる
 * ==========================================================================*/
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), REPO = path.join(ROOT, "..");
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const js = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, function(c){ return c.charCodeAt(0) === 0x2028 ? "\\u2028" : "\\u2029"; });

function inline(file){
  const m = read(REPO, file).match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error(file + " に <script> がありません");
  return m[1];
}
function slice(src, from, to, what){
  const a = src.indexOf(from), b = src.indexOf(to);
  if (a < 0 || b < 0 || b <= a) throw new Error(what + " の節の目印が見つかりません");
  return src.slice(a, b);
}
function hashiEngine(){ return slice(inline("bada_hashi/index.html"), "/* ── 1. 乱数", "/* ── 6. 画面", "Bada 橋エンジン"); }
function hashiSource(){
  return "var W9_HASHI = (function(){\n\"use strict\";\n" + hashiEngine() +
    "\nreturn { hashiInterpret: hashiInterpret, hashiEnv: hashiEnv, SAMPLES: SAMPLES, machineLogical: machineLogical, cvProbs: cvProbs, bitsOf: bitsOf, wordOf: wordOf, machineFrozen: machineFrozen };\n})();";
}
function gptSource(){
  return "var W9_GPT = (function(){\n" + slice(inline("bada_gpt_dojo/index.html"), "/* ── 永続化", "function esc(s){", "BadaGPT エンジン") +
    "\nreturn { badaGPTReply: badaGPTReply, gptTokenize: gptTokenize, badaInterpret: badaInterpret };\n})();";
}
function seed(){
  const out = {}, home = "/home/bada/";
  const dir = path.join(REPO, "bada_hashi", "programs");
  fs.readdirSync(dir).filter((f) => /\.bada$/.test(f)).sort().forEach((f) => { out[home + "bada/" + f] = read(dir, f); });
  ["hello.bada", "quantum.bada"].forEach((f) => { out[home + "bada/lang/" + f] = read(REPO, "bada_gui_ide", "examples", f); });
  out[home + "bada/demo.sh"] = read(ROOT, "src", "demo.sh");
  out[home + "README.txt"] = read(ROOT, "src", "home-readme.txt");
  out["/tmp/"] = "";
  return out;
}
function parts(){
  const engines = [hashiSource(), gptSource(), "var W9_SEED = " + js(seed()) + ";", "var W9_HASHI_SRC = " + js(hashiEngine()) + ";", "var W9_KM_RT = " + js(read(ROOT, "src", "kumitate.js")) + ";", "var W9_STUDIO = " + js(read(REPO, "bada_zone_studio", "index.html")) + ";"].join("\n");
  const app = ['"use strict";', read(ROOT, "src", "shell.js"), read(ROOT, "src", "kikaku.js"), read(ROOT, "src", "pdf.js"), read(ROOT, "src", "ai.js"), read(ROOT, "src", "programs.js"), read(ROOT, "src", "ui.js"),
    'var W9 = w9Boot(document.getElementById("w9"), { seed: W9_SEED, engines: { hashi: W9_HASHI, hashiSrc: W9_HASHI_SRC, rtSrc: W9_KM_RT, gpt: W9_GPT, bada: typeof BadaLang !== "undefined" ? BadaLang : null, ai: W9Ai, kk: { kkAiSeal: kkAiSeal, kkAiFacts: kkAiFacts, kkAiMake: kkAiMake, kkSlug: kkSlug, kkKaigi: kkKaigi, kkParse: kkParse, kkPlanMd: kkPlanMd, kkReadPlan: kkReadPlan, kkMake: kkMake, kkZip: kkZip, KK_VOICES: KK_VOICES, KM_PARTS: KM_PARTS } }, studio: W9_STUDIO });'].join("\n");
  return { bada: read(REPO, "bada_gui_ide", "www", "bada.js"), engines: engines, app: app };
}
function build(){
  const p = parts(), html = read(ROOT, "src", "app.html");
  Object.keys(p).forEach((k) => { if (/<\/script/i.test(p[k])) throw new Error(k + ": スクリプト内に </script が含まれています"); });
  ["/*__BADA__*/", "/*__ENGINES__*/", "/*__APP__*/"].forEach((m) => { if (html.indexOf(m) < 0) throw new Error("app.html に差し込み口 " + m + " がありません"); });
  return html.replace("/*__BADA__*/", () => p.bada).replace("/*__ENGINES__*/", () => p.engines).replace("/*__APP__*/", () => p.app);
}
const rtSource = () => read(ROOT, "src", "kumitate.js");
module.exports = { build, parts, seed, hashiSource, hashiEngine, gptSource, rtSource };
if (require.main === module){
  const out = path.join(ROOT, "index.html"), html = build();
  if (process.argv.includes("--check")){
    if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html){ console.error("index.html が古い: node bada_w9/tools/build.js を実行してください"); process.exit(1); }
    console.log("index.html は最新です");
  } else { fs.writeFileSync(out, html); console.log("built " + path.relative(REPO, out) + " (" + html.length + " 文字)"); }
}
