#!/usr/bin/env node
/* 企画 → 製品 の見本を実際のファイルに書き出す。
 *   node bada_w9/tools/kit-sample.js OUT_DIR [gpt|claude] [企画文…]
 * CI はこれで作った一式から APK・EXE・AppImage・deb を実際にビルドして、
 * BadaGPT / BadaClaude が出すビルド一式が本当に通ることを確かめる。 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { parts, hashiEngine, rtSource } = require("./build.js");
const K = require("../src/kikaku.js");
const out = process.argv[2], who = process.argv[3] || "gpt", text = process.argv.slice(4).join(" ") || "読書記録を付けるアプリ。学生向け。項目: 題名, 著者, 評価:number, 読了:bool, 感想:text";
if (!out || !K.KK_VOICES[who]){ console.error("使い方: kit-sample.js OUT_DIR [gpt|claude] [企画文…]"); process.exit(2); }
const sb = {}; vm.createContext(sb); vm.runInContext(parts().engines, sb);
const voice = K.KK_VOICES[who], plan0 = K.kkParse(text), md = K.kkPlanMd(plan0, voice), plan = K.kkReadPlan(md);
const r = K.kkMake(plan, voice, { hashi: sb.W9_HASHI, hashiSrc: hashiEngine(), rtSrc: rtSource(), tokens: sb.W9_GPT.gptTokenize });
const files = Object.assign({ "plan.md": md }, r.files);
Object.keys(files).forEach((rel) => { const p = path.join(out, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, files[rel]); });
fs.writeFileSync(path.join(out, "..", path.basename(out) + ".zip"), Buffer.from(K.kkZip(files)));
r.steps.forEach((s) => console.log(s[0] + "  " + s[1]));
console.log(voice.name + ": " + plan.name + " (" + plan.kind + ", " + plan.slug + ") → " + Object.keys(files).length + " ファイル、検査 " + r.facts.passed + "/" + r.facts.checks.length);
process.exit(r.facts.passed === r.facts.checks.length ? 0 : 1);
