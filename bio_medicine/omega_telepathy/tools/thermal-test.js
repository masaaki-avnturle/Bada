/* thermal-test.js — 熱ブロック分析器の中核 (index.html の thermal-core) を Node で確かめる
 *   node bio_medicine/omega_telepathy/tools/thermal-test.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "www", "index.html"), "utf8");
const src = html.match(/<script id="thermal-core">([\s\S]*?)<\/script>/)[1];
const box = { module: { exports: {} } }; vm.createContext(box); vm.runInContext(src, box);
const T = box.module.exports;
let pass = 0, fail = 0;
const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);

ok(near(T.gamma(5), 24, 1e-9) && near(T.gamma(0.5), Math.sqrt(Math.PI), 1e-12), "Γ(5) = 24, Γ(1/2) = √π");
const h = T.kernel(0.25, 3, 1.5), peak = h.indexOf(Math.max(...h)) * 0.25;
ok(near(h.reduce((a, b) => a + b, 0), 1, 0.01) && near(peak, 3, 0.26), "応答の形 (ガンマ核): 面積 1、頂点は (a−1)·τ = 3 秒", [h.reduce((a, b) => a + b, 0), peak]);
const sched = T.schedule(4, 3, 6, 3, 0.25);
ok(sched.length === (3 + 3 * 4 * (6 + 3)) * 4 && [0, 1, 2, 3].every(k => sched.filter(x => x === k).length === 3 * 6 * 4), "提示の予定: 4 つの選択肢 × 3 回、各 6 秒、休み 3 秒 (" + sched.length / 4 + " 秒)");

// 判定の成績 (合成した温度)。意図した選択肢の時間帯にだけ 0.3 ℃ の応答、雑音 0.05 ℃
let hit = 0, wrong = 0, none = 0; const N = 400;
for (let s = 1; s <= N; s++) { const k = s % 4, r = T.analyze(T.simulate(sched, 4, k, { noise: 0.05, seed: s * 7919 }), sched, 4, {}); if (r.chosen === k) hit++; else if (r.chosen < 0) none++; else wrong++; }
console.log(`    応答 0.3 ℃・雑音 0.05 ℃: 正しく判定 ${hit}/${N}、判定できず ${none}、誤り ${wrong}`);
ok(hit >= N * 0.97 && wrong === 0, "意図した選択肢を判定できる (誤りなし)");
let fp = 0;
for (let s = 1; s <= N; s++) if (T.analyze(T.simulate(sched, 4, -1, { noise: 0.05, seed: s * 104729 }), sched, 4, {}).chosen >= 0) fp++;
console.log(`    何もしないとき: 誤って「選ばれた」と判定 ${fp}/${N}`);
ok(fp <= N * 0.01, "何もしなければ、ほとんど「判定できません」になる");
let hit2 = 0, wrong2 = 0;
for (let s = 1; s <= N; s++) { const k = s % 4, r = T.analyze(T.simulate(sched, 4, k, { noise: 0.3, amp: 0.3, seed: s * 31 }), sched, 4, {}); if (r.chosen === k) hit2++; else if (r.chosen >= 0) wrong2++; }
console.log(`    雑音が応答と同じ大きさ (0.3 ℃) のとき: 正しく判定 ${hit2}/${N}、誤り ${wrong2}`);
ok(wrong2 <= N * 0.02, "雑音が大きいときは、誤るより「判定できません」を選ぶ");
const one = T.analyze(T.simulate(sched, 4, 2, { noise: 0.05, seed: 5 }), sched, 4, {});
ok(one.chosen === 2 && one.t[2] > 6 && near(one.beta[2], 0.3, 0.08) && one.t.every((v, i) => i === 2 || Math.abs(v) < Math.abs(one.t[2])), "推定した変化の大きさが、入れた 0.3 ℃ に近い", one.beta);
const drift = T.simulate(sched, 4, 1, { noise: 0.05, seed: 9 }).map((v, i) => v + 2 * i / sched.length);
ok(T.analyze(drift, sched, 4, {}).chosen === 1, "全体がゆっくり 2 ℃ 上がっていても判定できる (基線と直線的なずれを除く)");
ok(T.analyze([34, 34.1], sched, 4, {}).chosen === -1 && T.analyze(new Array(sched.length).fill(34), sched, 4, {}).chosen === -1, "データが足りない・変化が無いときは判定しない");
ok(T.sentence("yes") === "YES, I AGREE." && T.sentence("water") === "I WOULD LIKE SOME WATER." && T.sentence("tea") === "I WANT TO SAY: TEA.", "選んだ語から文を作る");
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
