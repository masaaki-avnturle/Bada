#!/usr/bin/env node
/* build.js — Bada Penrose Studio の、自己完結の index.html を作る。  --check: index.html が最新か確認する (CI 用)
 * 計算の部品は bada_mostik/src から、Bada 言語の原本は bada_ruby から、そのまま取り込む (写しは持たない)。 */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), repo = path.join(root, "..");
const rd = (...p) => fs.readFileSync(path.join(repo, ...p), "utf8");
const lit = v => JSON.stringify(v).replace(/</g, "\\u003c");
const RUBY = [["generator", "generator.rb"], ["millennium", "millennium.rb"], ["thurston", "thurston.rb"], ["paper", "penrose/paper.rb"], ["codegen", "penrose/codegen.rb"], ["palette", "penrose/palette.rb"], ["info", "info_engine.rb"], ["catastrophe", "catastrophe.rb"],
  ["bada_core", "../../bada/lib/core.bada"], ["bada_manifold", "../../bada/lib/manifold.bada"], ["bada_engines", "../../bada/lib/engines.bada"], ["bada_app", "../../bada/app/unknown_engine.bada"]];
const libs = ["var BADA_YAMAGUCHI_SRC = " + lit(Object.fromEntries(RUBY.map(([k, f]) => [k, rd("bada_ruby", "lib", "bada", f)]))) + ";",
  ...["penrose.js", "yamaguchi.js", "studio.js", "badalang.js", "prover.js"].map(f => rd("bada_mostik", "src", f)), rd("bada_penrose_studio", "src", "app.js")].join("\n");
if (/<\/script/i.test(libs)) throw new Error("libs must not contain </script");
const ui = rd("bada_penrose_studio", "src", "ui.html");
if (ui.split("/*__LIBS__*/").length !== 2) throw new Error("ui.html に /*__LIBS__*/ が 1 つ要ります");
const html = ui.replace("/*__LIBS__*/", () => libs), out = path.join(root, "index.html");
if (process.argv.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html) { console.error("index.html が古い: node bada_penrose_studio/tools/build.js を実行してください"); process.exit(1); }
  console.log("index.html は最新");
} else { fs.writeFileSync(out, html); console.log("wrote index.html (" + (html.length / 1024).toFixed(0) + " KB)"); }
