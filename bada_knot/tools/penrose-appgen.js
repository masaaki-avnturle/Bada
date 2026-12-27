#!/usr/bin/env node
/* penrose-appgen.js — Penrose 絵記号版の仕様から、式の計算アプリを自動で作る。
 *
 *   node penrose-appgen.js check <仕様.json …>                 何個の式が計算できるかを調べる
 *   node penrose-appgen.js build <仕様の置き場> <出力先> [名前 …]  アプリ (1 枚の HTML) を作る。名前を省くと全部
 *   node penrose-appgen.js maker <仕様の置き場> <出力.html>      ブラウザで動くアプリ作成画面を作る
 *
 * アプリの中身 (計画・Bada プログラムの書き出し・画面) は appgen-core.js にあり、
 * 生成されるアプリとアプリ作成画面にも同じものを同梱する。
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const G = require("./appgen-core.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const coreSrc = fs.readFileSync(path.join(__dirname, "appgen-core.js"), "utf8");
const engineSrc = G.engineFrom(html);
const sandbox = { console, Math, BigInt, JSON };
vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1], sandbox);
const E = sandbox.BadaKnot;
const specsIn = dir => fs.readdirSync(dir).filter(f => f.endsWith(".json") && f[0] !== "_").sort().map(f => ({ name: f.replace(/\.json$/, ""), spec: JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) }));
const line = (name, s) => name + ": 式 " + s.total + " (定義 " + s.def + "・検算 " + s.check + "・値 " + s.value + (s.failed ? "・計算できない " + s.failed : "") + ")、入力の箱 " + s.vars;

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "check"){
  let bad = 0;
  args.forEach(f => {
    const spec = JSON.parse(fs.readFileSync(f, "utf8")), errs = G.checkSpec(E, spec);
    if (errs.length){ bad++; errs.forEach(e => console.log(f + ": " + e)); return; }
    const s = G.stats(E, spec, 2); console.log(line(path.basename(f, ".json"), s)); s.errors.forEach(e => console.log("  " + e));
  });
  process.exit(bad ? 1 : 0);
} else if (cmd === "build"){
  const [dir, outDir, ...names] = args; if (!dir || !outDir){ console.error("使い方: build <仕様の置き場> <出力先> [名前 …]"); process.exit(2); }
  fs.mkdirSync(outDir, { recursive: true });
  const all = specsIn(dir), pick = names.length ? names.map(n => { const x = all.find(a => a.name === n); if (!x){ console.error("仕様がありません: " + n); process.exit(1); } return x; }) : all;
  pick.forEach(({ name, spec }) => {
    const errs = G.checkSpec(E, spec); if (errs.length){ errs.forEach(e => console.error(name + ": " + e)); process.exit(1); }
    fs.writeFileSync(path.join(outDir, name + ".html"), G.buildApp(engineSrc, coreSrc, spec, name));
    fs.writeFileSync(path.join(outDir, name + ".bada"), G.program(spec, G.plan(E, spec, 2)));
    console.log(line(name, G.stats(E, spec, 2)));
  });
  console.log(pick.length + " 本のアプリを生成: " + outDir);
} else if (cmd === "maker"){
  const [dir, out] = args; if (!dir || !out){ console.error("使い方: maker <仕様の置き場> <出力.html>"); process.exit(2); }
  const specs = {}; specsIn(dir).forEach(({ name, spec }) => { specs[name] = spec; });
  const ui = fs.readFileSync(path.join(__dirname, "appmaker-ui.html"), "utf8");
  const parts = { "/*APP_CSS*/": G.APP_CSS, "/*ENGINE*/": engineSrc, "/*CORE*/": coreSrc, "/*SPECS*/": G.json(specs) };
  let page = ui; Object.keys(parts).forEach(k => { if (page.split(k).length !== 2) throw new Error("ひな形に " + k + " が 1 つ必要です"); page = page.split(k).join(parts[k]); });
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, page);
  console.log("アプリ作成画面を生成: " + out + " (仕様 " + Object.keys(specs).length + " 本を同梱)");
} else { console.error("使い方: penrose-appgen.js check <仕様.json …> | build <仕様の置き場> <出力先> [名前 …] | maker <仕様の置き場> <出力.html>"); process.exit(2); }
