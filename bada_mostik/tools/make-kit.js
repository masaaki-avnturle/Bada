#!/usr/bin/env node
/* make-kit.js — 1 台で会議を最後まで進め、BadaGPT と BadaClaude の検算を通した成果物を指定の場所に書き出す。
 *   node bada_mostik/tools/make-kit.js <出力先> ["議題"]      (議題は環境変数 BADA_AGENDA でも渡せる)
 * 検算に不一致があれば、成果物は書き出したうえで終了コード 1 を返す。 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const M = require("../../bada_meeting/src/meeting.js"), K = require("../../bada_meeting/src/mostik.js"), L = require("../src/link.js");
const out = process.argv[2], agenda = process.argv[3] || process.env.BADA_AGENDA || "スマホ向けの予約アプリを\n3か月で作りたい";
if (!out) { console.error("usage: make-kit.js <出力先> [議題]"); process.exit(2); }
const mt = new M.Meeting(); mt.build = true; let seq = 0;
mt.add({ seq: seq++, role: "host", kind: "agenda", text: agenda });
for (let g = 0; g < 60 && !mt.done(); g++) for (const role of M.ORDER) { const d = mt.next(role); if (d) { mt.add(Object.assign({ seq: seq++, role }, d)); break; } }
const d = L.deliverables(mt, null, { checkScript: src => { try { new vm.Script(src); return null; } catch (e) { return e.message; } } });
if (!d) { console.error("会議が決定に至りませんでした"); process.exit(1); }
for (const [name, text] of Object.entries(d.files)) { const p = path.join(out, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
fs.writeFileSync(path.join(out, d.name + "-kit.zip"), d.zip);
// アプリの中で作るのと同じパッケージ (APK・EXE・deb) を packages/ に書き出す
if (d.packages) { fs.mkdirSync(path.join(out, "packages"), { recursive: true }); for (const f of d.packages.files) { fs.writeFileSync(path.join(out, "packages", f.name), f.bytes); console.log(`packages/${f.name}: ${f.bytes.length} bytes — ${f.note}`); } fs.writeFileSync(path.join(out, "packages", "ids.txt"), d.packages.id + "\n" + d.packages.android_id + "\n"); }
console.log(`${d.name}: ${Object.keys(d.files).length} files, zip ${d.zip.length} bytes, sha256 ${d.sha256}`);
console.log("アプリ本体: " + d.source);
console.log(L.summary(d.audit));
console.log(L.kitNote(d.files));
process.exit(d.audit.ok ? 0 : 1);
