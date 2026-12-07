#!/usr/bin/env node
/* src/ の template.html + engine.js + app.js + land.json から、自己完結の index.html を生成する。
   使い方: node helios_climate/tools/build.js [--check]   (--check: 生成結果がコミット済みと一致するか検査) */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), src = (f) => fs.readFileSync(path.join(root, "src", f), "utf8");
const safe = (s) => s.replace(/<\/script/gi, "<\\/script");
const html = src("template.html")
  .replace("/*LAND*/", () => src("land.json").trim())
  .replace("/*ENGINE*/", () => safe(src("engine.js")))
  .replace("/*APP*/", () => safe(src("app.js")));
const out = path.join(root, "index.html");
if (process.argv.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html) { console.error("index.html が src/ と一致しません。node helios_climate/tools/build.js を実行してください。"); process.exit(1); }
  console.log("index.html は最新です (" + html.length + " bytes)");
} else { fs.writeFileSync(out, html); console.log("wrote " + out + " (" + html.length + " bytes)"); }
