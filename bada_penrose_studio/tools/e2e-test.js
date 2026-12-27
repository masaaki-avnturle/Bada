#!/usr/bin/env node
/* e2e-test.js — 実際のブラウザ (Chromium) で index.html を開いて、画面を操作する。  node tools/e2e-test.js [スクリーンショットの置き場] */
"use strict";
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const url = "file://" + path.join(__dirname, "..", "index.html"), shots = process.argv[2];
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "bada_mostik", "tools", "ruby-ref.json"), "utf8"));
let pass = 0, fail = 0;
function ok(c, name, detail) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (detail ? "\n      " + String(detail).slice(0, 400) : "")); } }
(async () => {
  const browser = await chromium.launch(), errors = [], requests = [];
  for (const [w, h, label] of [[1100, 800, "PC"], [400, 800, "スマートフォン"]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: shots ? 2 : 1 });
    p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); }); p.on("request", r => { if (!r.url().startsWith("file://")) requests.push(r.url()); });
    await p.goto(url); console.log(label + " (" + w + "×" + h + ")");
    const first = await p.textContent("#out");
    ok(first.indexOf(ref.bada[0].out.trim()) === 0 && await p.locator("#diagram svg rect").count() === 2 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "開くと、見本の図式を Bada で計算して、原本と同じ結果と、図 (箱 2 つ) を出す。横にはみ出さない", first);
    if (shots) await p.screenshot({ path: path.join(shots, "penrose-" + (w > 500 ? "pc" : "phone") + "-1.png"), fullPage: true });
    await p.click("#go-num"); ok(/結果: \[\[19,22\],\[43,50\]\]/.test(await p.textContent("#out")), "「数値を計算」で、行列の積 [[19,22],[43,50]]");
    await p.click("#go-paper"); const paper = await p.textContent("#out"); ok(paper === ref.studio[0].paper, "「論文」が、原本の出力と同じ", paper.slice(0, 200));
    await p.click("#go-alone"); ok((await p.textContent("#out")) === ref.studio[0].standalone, "「単独で動く Ruby」が、原本の出力と同じ");
    await p.click("#go-pal"); ok((await p.textContent("#out")).indexOf(ref.palette) === 0, "「絵記号の一覧」が、原本と同じ");
    await p.selectOption("#example", "2"); ok(await p.locator("#diagram svg rect").count() === 3 && /A_\{i k1\} B_\{k1 k2\} C_\{k2 j\} → R_\{i j\}/.test(await p.textContent("#out")), "見本を変えると、図 (箱 3 つ) と結果が変わる");
    await p.fill("#drawing", "abc"); await p.click("#go-bada"); ok(/箱 \[X\] が見つかりません/.test(await p.textContent("#diagram")), "箱の無い絵は、理由を言う");
    await p.click("#tab-bada"); await p.fill("#prog", 'import "lib/engines.bada"\nlet n = 0\nwhile n < 3\n  n = n + 1\n  print str(n) + ": " + Engines.penrose("[A]-[B]")\nend'); await p.click("#run");
    ok((await p.textContent("#progout")) === "1: A_{k1} B_{k1} → R_{}\n2: A_{k1} B_{k1} → R_{}\n3: A_{k1} B_{k1} → R_{}" && /3 回の print/.test(await p.textContent("#runinfo")), "自分で書いた Bada のプログラム (while と Engines.penrose) が動く", await p.textContent("#progout"));
    await p.fill("#prog", "print y"); await p.click("#run"); ok(/未定義の名前 y/.test(await p.textContent("#progout")), "誤りのあるプログラムは、理由を出す");
    await p.click("#tab-app"); await p.fill("#q", "素数は無限にある"); await p.click("#runapp"); const app = await p.textContent("#appout");
    ok(app.indexOf(ref.prover.filter(r => r.q === "素数は無限にある")[0].render) > 0 && app.indexOf(ref.basal.filter(r => r.q === "素数は無限にある" && r.seed === 42)[0].render) > 0, "アプリ本体が動き、証明と大脳基底核の部分が、原本の出力と同じ", app.slice(0, 200));
    if (shots) await p.screenshot({ path: path.join(shots, "penrose-" + (w > 500 ? "pc" : "phone") + "-2.png") });
    await p.click("#tab-src"); ok(/library Engines/.test(await p.textContent("#srcout")), "原本のソースを見られる");
    await p.click("#tab-about"); ok(await p.locator("#limits li").count() === 6 && await p.isHidden("#p-studio"), "説明と限界の画面に、限界が 6 つ出る");
    await p.close();
  }
  ok(errors.length === 0 && requests.length === 0, "エラーが無く、外部への通信が 1 つも無い", errors.concat(requests).join(" | "));
  await browser.close(); console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
