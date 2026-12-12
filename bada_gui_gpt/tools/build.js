/*
 * build.js — src/ (shell.html + engine.js + xp.js + omega.js + cloud.js + ui.js) と apps.json を単一の index.html に組み立てる
 *
 *   node bada_gui_gpt/tools/build.js          # index.html を生成
 *   node bada_gui_gpt/tools/build.js --check  # 生成物がコミット済みの index.html と一致するか検査
 */
"use strict";
const fs = require("fs");
const path = require("path");
const src = path.join(__dirname, "..", "src");
const out = path.join(__dirname, "..", "index.html");
const read = (f) => fs.readFileSync(path.join(src, f), "utf8");
const apps = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "apps.json"), "utf8"));
const js = ["engine.js", "xp.js", "omega.js", "cloud.js", "ui.js"].map(read).join("\n").replace("/*APPS*/[]", () => JSON.stringify(apps));
if (js.includes("</script")) { console.error("src に </script が含まれています"); process.exit(1); }
const html = read("shell.html").replace("/*ENGINE*/", () => js);
if (process.argv.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html) { console.error("index.html が src/ と一致しません。node bada_gui_gpt/tools/build.js を実行してください"); process.exit(1); }
  console.log("index.html は src/ と一致");
} else {
  fs.writeFileSync(out, html);
  console.log("built " + out + " (" + html.length + " chars)");
}
