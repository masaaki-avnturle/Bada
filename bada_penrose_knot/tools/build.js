#!/usr/bin/env node
/* build.js — Bada Penrose Knot の、自己完結の index.html を作る。  --check: index.html が最新か確認する (CI 用)
 * Bada Penrose Studio の画面 (bada_penrose_studio/src/ui.html) に、結び目の画面を足す。差分は「元の画面に、その文字列がちょうど決まった回数ある」
 * ことを確かめてから当てるので、元の画面が変わって当てられなくなった場合は、黙って壊れずにここで止まる。
 * 計算の部品は bada_mostik/src と bada_penrose_studio/src から、Bada 言語の原本は bada_ruby と bada_webos から、そのまま取り込む (写しは持たない)。 */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), repo = path.join(root, "..");
const rd = (...p) => fs.readFileSync(path.join(repo, ...p), "utf8");
const lit = v => JSON.stringify(v).replace(/</g, "\\u003c");
const RUBY = [["generator", "generator.rb"], ["millennium", "millennium.rb"], ["thurston", "thurston.rb"], ["paper", "penrose/paper.rb"], ["codegen", "penrose/codegen.rb"], ["palette", "penrose/palette.rb"], ["info", "info_engine.rb"], ["catastrophe", "catastrophe.rb"],
  ["bada_core", "../../bada/lib/core.bada"], ["bada_manifold", "../../bada/lib/manifold.bada"], ["bada_engines", "../../bada/lib/engines.bada"], ["bada_app", "../../bada/app/unknown_engine.bada"]];
const libs = ["var BADA_YAMAGUCHI_SRC = " + lit(Object.fromEntries(RUBY.map(([k, f]) => [k, rd("bada_ruby", "lib", "bada", f)]))) + ";",
  "var BADA_KNOT_SRC = " + lit({ "jones.bada": rd("bada_webos", "apps", "lib", "jones.bada"), "laurent.bada": rd("bada_webos", "apps", "lib", "laurent.bada") }) + ";",
  ...["penrose.js", "yamaguchi.js", "studio.js", "badalang.js", "prover.js"].map(f => rd("bada_mostik", "src", f)), rd("bada_penrose_studio", "src", "app.js"),
  rd("bada_penrose_knot", "src", "knotlang.js"), rd("bada_penrose_knot", "src", "knot.js")].join("\n");
const knotUi = rd("bada_penrose_knot", "src", "knot-ui.js");
if (/<\/script/i.test(libs + knotUi)) throw new Error("libs must not contain </script");
const PATCHES = [
  ["<title>Bada Penrose Studio</title>", "<title>Bada Penrose Knot</title>", 1],
  ["<h1>Bada Penrose Studio</h1>", "<h1>Bada Penrose Knot</h1>", 1],
  ["<p>ペンローズの絵記号 (箱と線) を、Bada 言語で書いた PenroseStudio で計算します。", "<p>結び目の Jones 多項式を、Bada 言語の Bada knot で計算し、同じ結び目を、Penrose の図式 (テンソルの縮約) でも計算して比べます。", 1],
  ['  <button role="tab" id="tab-studio" aria-controls="p-studio" aria-selected="true">図式</button>',
   '  <button role="tab" id="tab-knot" aria-controls="p-knot" aria-selected="true">結び目</button>\n  <button role="tab" id="tab-kprog" aria-controls="p-kprog" aria-selected="false">Bada knot のプログラム</button>\n  <button role="tab" id="tab-studio" aria-controls="p-studio" aria-selected="false">Penrose の図式</button>', 1],
  ['<button role="tab" id="tab-bada" aria-controls="p-bada" aria-selected="false">Bada のプログラム</button>', '<button role="tab" id="tab-bada" aria-controls="p-bada" aria-selected="false">Penrose の Bada</button>', 1],
  ['  <section id="p-studio" role="tabpanel" aria-labelledby="tab-studio">', rd("bada_penrose_knot", "src", "knot-ui.html") + '  <section id="p-studio" role="tabpanel" aria-labelledby="tab-studio" hidden>', 1],
  ['var tabs = ["studio", "bada", "app", "src", "about"];', 'var tabs = ["knot", "kprog", "studio", "bada", "app", "src", "about"];', 1],
  ['$("ver").textContent = " v" + A.VERSION;', '$("ver").textContent = " v" + BadaPenroseKnot.VERSION;', 1],
  ['Object.keys(A.FILES).forEach(function (f) { var o = document.createElement("option"); o.value = f; o.textContent = "bada/" + f; $("file").appendChild(o); });',
   '["jones.bada", "laurent.bada"].forEach(function (f) { var o = document.createElement("option"); o.value = "knot:" + f; o.textContent = "Bada knot: " + f; $("file").appendChild(o); });\n  Object.keys(A.FILES).forEach(function (f) { var o = document.createElement("option"); o.value = f; o.textContent = "Penrose: bada/" + f; $("file").appendChild(o); });', 1],
  ['function showFile() { var f = $("file").value; $("src-title").textContent = "bada_ruby/bada/" + f; $("srcout").textContent = A.source(f); }',
   'function showFile() { var f = $("file").value, kn = f.indexOf("knot:") === 0; $("src-title").textContent = kn ? "bada_webos/apps/lib/" + f.slice(5) : "bada_ruby/bada/" + f; $("srcout").textContent = kn ? BadaPenroseKnot.source(f.slice(5)) : A.source(f); }', 1],
  ['$("file").value = "lib/engines.bada"; showFile();', '$("file").value = "knot:jones.bada"; showFile();', 1],
  ["<p class=\"note\">bada_ruby にある原本を、書き換えずに、そのまま入れてあります。</p>", "<p class=\"note\">bada_webos と bada_ruby にある原本を、書き換えずに、そのまま入れてあります。</p>", 1],
  ["A.LIMITS.forEach(function (t) {", "BadaPenroseKnot.LIMITS.slice(0, -1).concat(A.LIMITS).forEach(function (t) {", 1],
  ['<div class="panel"><h2>絵記号の書き方</h2>', '<div class="panel"><h2>組みひもの書き方</h2><pre>1 1 1              三葉結び目 (ひも 2 本を、同じ向きに 3 回交わらせて、上と下をつなぐ)\n1 -2 1 -2          8 の字結び目 (ひも 3 本。1 = 1 番目と 2 番目、2 = 2 番目と 3 番目の交点)\n-1 -1 -1           負の数は、交点の上下が逆 (三葉結び目の鏡像)\nσ1 σ2^-1           こう書いても読めます</pre></div>\n    <div class="panel"><h2>絵記号の書き方 (Penrose の図式)</h2>', 1],
  ["</body>", "<script>\n" + knotUi + "</script>\n</body>", 1]
];
let ui = rd("bada_penrose_studio", "src", "ui.html");
for (const [from, to, count] of PATCHES) {
  const n = ui.split(from).length - 1;
  if (n !== count) throw new Error(`画面への差分を当てられません (${n} 回 / 期待 ${count} 回): ${from.slice(0, 60)}`);
  ui = ui.split(from).join(to);
}
if (ui.split("/*__LIBS__*/").length !== 2) throw new Error("ui.html に /*__LIBS__*/ が 1 つ要ります");
const html = ui.replace("/*__LIBS__*/", () => libs), out = path.join(root, "index.html");
if (process.argv.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html) { console.error("index.html が古い: node bada_penrose_knot/tools/build.js を実行してください"); process.exit(1); }
  console.log("index.html は最新");
} else { fs.writeFileSync(out, html); console.log("wrote index.html (" + (html.length / 1024).toFixed(0) + " KB)"); }
