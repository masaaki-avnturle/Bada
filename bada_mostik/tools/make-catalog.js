/*
 * make-catalog.js — 利用者の 2 つのリポジトリ (Bada と tuplenetwork) の目録を作る
 *   node bada_mostik/tools/make-catalog.js [tuplenetwork を置いた場所]
 * 入れるのは、場所・表題・説明の 1 行だけ (論文やソースの本文は入れない)。
 * tuplenetwork の場所を渡さなければ、いまの目録の tuplenetwork の分をそのまま残す。
 */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const repo = path.join(__dirname, "..", ".."), out = path.join(__dirname, "..", "vendor", "repo_catalog.json"), tn = process.argv[2];
const clean = s => String(s || "").replace(/<[^>]+>/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`#>|]/g, " ").replace(/\s+/g, " ").trim();
const readme = dir => { for (const n of ["README.md", "README", "readme.md", "README.txt"]) { const f = path.join(dir, n); if (fs.existsSync(f) && fs.statSync(f).isFile()) return fs.readFileSync(f, "utf8").slice(0, 20000); } return ""; };
const headOf = text => { const ls = text.split("\n").map(clean).filter(l => l && !/^(--+|==+)$/.test(l) && !/^\W*$/.test(l)); return { title: (ls[0] || "").slice(0, 80), text: (ls.slice(1).find(l => l.length >= 12) || "").slice(0, 160) }; };
const git = (dir, args) => cp.execFileSync("git", ["-C", dir].concat(args), { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).trim();
const items = [];
// Bada: いちばん上のフォルダーごとに、README の表題と最初の説明
git(repo, ["ls-tree", "-d", "--name-only", "HEAD"]).split("\n").filter(d => d && d[0] !== ".").sort().forEach(d => {
  const h = headOf(readme(path.join(repo, d)));
  items.push({ repo: "Bada", path: d + "/", title: h.title || d, text: h.text });
});
// Bada: 下の階層の README と、TeX の論文の表題 (\\title{…})
const SKIP = /(^|\/)(\.venv|site-packages|node_modules|vendor|dist|build)\//, files = git(repo, ["ls-files"]).split("\n").filter(f => f && !SKIP.test(f));
const texTitle = text => { const i = text.indexOf("\\title{"); if (i < 0) return ""; let d = 0, j = i + 6, out = ""; for (; j < text.length && j < i + 600; j++) { const c = text[j]; if (c === "{") { if (d++) out += c; } else if (c === "}") { if (--d === 0) break; out += c; } else out += c; }
  return out.replace(/\\\\/g, " ").replace(/\\[a-zA-Z]+\*?(\[[^\]]*\])?/g, " ").replace(/[{}$~]/g, " ").replace(/\s+/g, " ").trim(); };
const seenTitle = {};
files.filter(f => /\/README\.md$/.test(f) && f.split("/").length >= 3).forEach(f => { const h = headOf(fs.readFileSync(path.join(repo, f), "utf8").slice(0, 20000)); if (h.title) items.push({ repo: "Bada", path: f, title: h.title, text: h.text }); });
files.filter(f => /\.tex$/.test(f)).forEach(f => { let t = ""; try { t = texTitle(fs.readFileSync(path.join(repo, f), "utf8").slice(0, 60000)); } catch (e) { } t = t.slice(0, 80); const key = path.dirname(f) + "|" + t; if (t.length >= 4 && !seenTitle[key]) { seenTitle[key] = 1; items.push({ repo: "Bada", path: f, title: t, text: "" }); } });
let tnCommit = "";
if (tn) {
  tnCommit = git(tn, ["rev-parse", "--short", "HEAD"]);
  const md = fs.readFileSync(path.join(tn, "README.md"), "utf8"), re = /<summary><b>\s*\d+\s*·\s*([^\s<]+)\s*—\s*([^<]+)<\/b><\/summary>\s*\n\s*\n\*\*([^*\n]+)\*\*/g; let m;
  while ((m = re.exec(md))) items.push({ repo: "tuplenetwork", path: "pdf/" + m[1], title: clean(m[3]).slice(0, 80), text: clean(m[2]).slice(0, 160) });
  const yf = path.join(tn, "yamaguchi_framework", "README.md");
  if (fs.existsSync(yf)) fs.readFileSync(yf, "utf8").split("\n").forEach(l => { const c = /^\|\s*[\d/]+\s*\|\s*(.+?)\s*\|\s*\[([^\]]+)\]/.exec(l); if (c) items.push({ repo: "tuplenetwork", path: "yamaguchi_framework/" + c[2], title: clean(c[1]).slice(0, 80), text: "Yamaguchi Framework 論文集" }); });
  const have = {}; items.forEach(x => { if (x.repo === "tuplenetwork") have[x.path] = 1; });
  git(tn, ["ls-files"]).split("\n").filter(f => /\.pdf$/.test(f) && !have[f]).forEach(f => items.push({ repo: "tuplenetwork", path: f, title: path.basename(f, ".pdf"), text: "" }));      // 一覧に無い PDF は、ファイルの名前だけ
  const bs = headOf(readme(path.join(tn, "badasearch"))); items.push({ repo: "tuplenetwork", path: "badasearch/", title: bs.title || "badasearch", text: bs.text });
} else if (fs.existsSync(out)) {
  const old = JSON.parse(fs.readFileSync(out, "utf8")); tnCommit = old.made_from.tuplenetwork; old.items.filter(x => x.repo === "tuplenetwork").forEach(x => items.push(x));
}
const cat = { note: "利用者 (masaaki-avnturle) の 2 つのリポジトリの目録。場所・表題・説明の 1 行だけで、本文は入っていない。tools/make-catalog.js が作る。", made_from: { tuplenetwork: tnCommit }, items };
fs.writeFileSync(out, JSON.stringify(cat, null, 1) + "\n");
console.log("wrote " + path.relative(repo, out) + ": Bada " + items.filter(x => x.repo === "Bada").length + " 件・tuplenetwork " + items.filter(x => x.repo === "tuplenetwork").length + " 件");
