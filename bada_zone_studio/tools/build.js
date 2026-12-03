#!/usr/bin/env node
/* ============================================================================
 * build.js — Bada 橋工房 (bada_zone_studio/index.html) を一枚の HTML に組み立てる。
 *
 *   ランタイム <script id="zapp-runtime"> =
 *       Bada 言語コア          ../bada_gui_ide/www/bada.js
 *     + Bada 橋エンジン        ../bada_hashi/index.html の 1〜5 節
 *     + zone:// ライブラリ     ../bada_gui_ide/browser/zone-lib.bada
 *     + 結合ライブラリ         src/mostik-lib.bada, src/mostik-zone.bada
 *     + ZAPP ランタイム        src/runtime.js
 *   工房 <script> = 標準拡張 extensions/ + 雛形 templates/ + src/studio.js
 *
 * 工房が単体アプリを書き出すときは、自分の中のランタイムの <script> を
 * そのまま写す。だから書き出したアプリは工房のプレビューと同じコードで動く。
 *
 *   node tools/build.js          index.html を生成
 *   node tools/build.js --check  生成物が最新かどうかだけを確かめる
 * ==========================================================================*/
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), REPO = path.join(ROOT, "..");
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const js = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, function(c){ return c.charCodeAt(0) === 0x2028 ? "\\u2028" : "\\u2029"; });

function hashiEngine(){
  const m = read(REPO, "bada_hashi", "index.html").match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error("bada_hashi/index.html に <script> がありません");
  const a = m[1].indexOf("/* ── 1. 乱数"), b = m[1].indexOf("/* ── 6. 画面");
  if (a < 0 || b < 0) throw new Error("Bada 橋エンジンの節の目印が見つかりません");
  return m[1].slice(a, b);
}
function runtimeSource(){
  const libs = { zone: read(REPO, "bada_gui_ide", "browser", "zone-lib.bada"), mostik: read(ROOT, "src", "mostik-lib.bada"), mostikZone: read(ROOT, "src", "mostik-zone.bada") };
  return ['"use strict";', "/* ═══ Bada 言語コア (bada_gui_ide/www/bada.js) ═══ */", read(REPO, "bada_gui_ide", "www", "bada.js"),
    "/* ═══ Bada 橋エンジン (bada_hashi) ═══ */", hashiEngine(),
    "/* ═══ Bada ライブラリ: zone-lib / mostik-lib / mostik-zone ═══ */", "const ZAPP_LIBS = " + js(libs) + ";", read(ROOT, "src", "runtime.js")].join("\n");
}
function extensions(){
  const out = {};
  fs.readdirSync(path.join(ROOT, "extensions")).sort().forEach((f) => { out[f] = read(ROOT, "extensions", f); });
  return out;
}
function templates(exts){
  const order = ["zone-os", "mostik-link", "windows", "hello", "blank"], out = {};
  order.forEach((name) => {
    const dir = path.join(ROOT, "templates", name), files = {};
    fs.readdirSync(dir).sort().forEach((f) => { files[f] = read(dir, f); });
    (JSON.parse(files["app.json"]).extensions || []).forEach((x) => { if (files[x] == null && exts[x] != null) files[x] = exts[x]; });
    out[name] = { name: JSON.parse(files["app.json"]).name, files: files };
  });
  return out;
}
function build(){
  const exts = extensions(), rt = runtimeSource(), studio = "\"use strict\";\nconst STUDIO_EXTS = " + js(exts) + ";\nconst STUDIO_TEMPLATES = " + js(templates(exts)) + ";\n" + read(ROOT, "src", "studio.js");
  if (/<\/script/i.test(rt) || /<\/script/i.test(studio)) throw new Error("スクリプト内に </script が含まれています");
  const html = read(ROOT, "src", "studio.html");
  if (html.indexOf("/*__RUNTIME__*/") < 0 || html.indexOf("/*__STUDIO__*/") < 0) throw new Error("studio.html に差し込み口がありません");
  return html.replace("/*__RUNTIME__*/", () => rt).replace("/*__STUDIO__*/", () => studio);
}
module.exports = { build, runtimeSource, extensions, templates };
if (require.main === module){
  const out = path.join(ROOT, "index.html"), html = build();
  if (process.argv.includes("--check")){
    if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html){ console.error("index.html が古い: node bada_zone_studio/tools/build.js を実行してください"); process.exit(1); }
    console.log("index.html は最新です");
  } else { fs.writeFileSync(out, html); console.log("built " + path.relative(REPO, out) + " (" + html.length + " 文字)"); }
}
