// build.js — src/ から www/index.html (1 つのファイル) を組み立てる
//   node tools/build.js
// 中身: 画面の枠と CSS (shell.html) + Bada の処理系 (bada.js) + アプリ本体 (bada/*.bada) + ホスト (host.js)
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), src = p => fs.readFileSync(path.join(root, "src", p), "utf8");
// つなげる順 (後のものが前のものを使う)
const MODULES = ["lib", "engine", "silent", "thermal", "qdisk", "thermofield", "link", "bridge", "app", "plugin_thermal", "plugin_silent", "plugin_qdisk", "plugin_link", "plugin_thermofield", "plugin_bridge"];
const bada = MODULES.map(m => src("bada/" + m + ".bada")).join("\n");
const parts = { RUNTIME: src("bada.js"), APP: bada, HOST: src("host.js") };
let html = src("shell.html");
for (const k of Object.keys(parts)) {
  if (/<\/script/i.test(parts[k]) || parts[k].includes("<!--")) throw new Error(k + " に </script> か <!-- が含まれています");
  html = html.replace("/*BADA_" + k + "*/", () => parts[k]);
}
fs.writeFileSync(path.join(root, "www", "index.html"), html);
console.log("www/index.html " + html.length + " 文字 (Bada " + bada.split("\n").length + " 行, ホスト " + parts.HOST.split("\n").length + " 行)");
module.exports = { MODULES };
