#!/usr/bin/env node
/* make-kit.js — 1 台で会議を最後まで進め、エンジニアの成果物 (ビルド一式) を指定の場所に書き出す。
 *   node bada_meeting/tools/make-kit.js <出力先> ["議題"]
 * CI は、こうして作ったビルド一式から実際に APK・EXE・AppImage / deb を作り、成果物が使えることを確かめる。 */
"use strict";
const fs = require("fs"), path = require("path");
const M = require("../src/meeting.js"), K = require("../src/mostik.js");
const out = process.argv[2], agenda = process.argv[3] || "スマホ向けの予約アプリを\n3か月で作りたい";
if (!out) { console.error("usage: make-kit.js <出力先> [議題]"); process.exit(2); }
const mt = new M.Meeting(); mt.build = true; let seq = 0;
mt.add({ seq: seq++, role: "host", kind: "agenda", text: K.canonicalAgenda(agenda) });
for (let g = 0; g < 60 && !mt.done(); g++) for (const role of M.ORDER) { const d = mt.next(role); if (d) { mt.add(Object.assign({ seq: seq++, role }, d)); break; } }
const d = K.deliverables(mt);
if (!d) { console.error("会議が決定に至りませんでした"); process.exit(1); }
for (const [name, text] of Object.entries(d.files)) { const p = path.join(out, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
fs.writeFileSync(path.join(out, d.name + "-kit.zip"), d.zip);
console.log(`${d.name}: ${Object.keys(d.files).length} files, zip ${d.zip.length} bytes, sha256 ${d.sha256}`);
console.log(mt.msgs.map(m => m.kind).join(" > "));
