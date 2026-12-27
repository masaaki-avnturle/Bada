#!/usr/bin/env node
/* e2e-test.js — 実際のブラウザ (Chromium) で index.html を開いて、画面を操作する。  node tools/e2e-test.js [スクリーンショットの置き場] */
"use strict";
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const url = "file://" + path.join(__dirname, "..", "index.html"), shots = process.argv[2];
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, "knot-ref.json"), "utf8")), rref = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "bada_mostik", "tools", "ruby-ref.json"), "utf8"));
let pass = 0, fail = 0;
function ok(c, name, detail) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (detail ? "\n      " + String(detail).slice(0, 400) : "")); } }
(async () => {
  const browser = await chromium.launch(), errors = [], requests = [];
  for (const [w, h, label] of [[1100, 800, "PC"], [400, 800, "スマートフォン"]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: shots ? 2 : 1 });
    p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); }); p.on("request", r => { if (!r.url().startsWith("file://")) requests.push(r.url()); });
    await p.goto(url); console.log(label + " (" + w + "×" + h + ")");
    const k0 = await p.textContent("#kout"), c0 = await p.textContent("#cmp");
    ok(/V\(t\) = t \+ t\^3 − t\^4/.test(k0) && k0.indexOf(ref.filter(r => r.braid.join() === "1,1,1")[0].show.trim()) > 0 && /✓ 一致しました/.test(c0) && await p.locator("#kdiagram svg path").count() > 5 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "開くと、三葉結び目を Bada knot で計算して V(t) = t + t³ − t⁴ を出し、Penrose の縮約と一致する。組みひもの図が出る。横にはみ出さない", k0 + c0);
    await p.selectOption("#kpreset", "2"); ok(/t\^\(−2\) − t\^\(−1\) \+ 1 − t \+ t\^2/.test(await p.textContent("#kout")) && /箱 7 個 · 線 11 本/.test(await p.textContent("#tout")) && /✓ 一致しました/.test(await p.textContent("#cmp")), "見本を 8 の字結び目にすると、V(t) と図式 (箱 7 個・線 11 本) が変わり、一致する");
    if (shots) await p.screenshot({ path: path.join(shots, "knot-" + (w > 500 ? "pc" : "phone") + "-1.png"), fullPage: true });
    await p.selectOption("#kpreset", "4"); ok(/−t\^\(1\/2\) − t\^\(5\/2\)/.test(await p.textContent("#kout")) && /整数に切り捨てています/.test(await p.textContent("#kout")) && /輪 2 個 \(絡み目\)/.test(await p.textContent("#kout")), "ホップ絡み目では、半整数の指数を出し、原本の jones_show が切り捨てていることを言う");
    await p.fill("#braid", "σ1 σ2^-1 σ1 σ2^-1"); await p.fill("#aval", "0.8"); await p.click("#kgo"); ok(/組みひも: \[1, -2, 1, -2\]/.test(await p.textContent("#kout")) && /A = 0\.8/.test(await p.textContent("#tout")) && /✓ 一致しました/.test(await p.textContent("#cmp")), "σ の書き方で入れても読める。A の値を変えても一致する");
    await p.fill("#braid", "1 1 1 1 1 1 1 1"); await p.click("#kgo"); ok(/多すぎます/.test(await p.textContent("#tout")) && /比べられません/.test(await p.textContent("#cmp")) && /V\(t\) = /.test(await p.textContent("#kout")), "交点 8 個では、Penrose の縮約は断るが、Bada knot の結果は出る");
    await p.fill("#braid", "1 x"); await p.click("#kgo"); ok(/読めません/.test(await p.textContent("#kout")), "読めない入力は、理由を言う");
    await p.fill("#braid", "1 1 1"); await p.click("#kgo");
    await p.click("#tab-kprog"); ok(/#include jones\.bada/.test(await p.inputValue("#kprog")), "プログラムの画面に、いま実行した Bada knot のプログラムが入っている");
    await p.fill("#kprog", '#include jones.bada\nb <- [1, 1, 1]\nprint jones_show(b, nstrands(b))\nprint writhe(b)'); await p.click("#krun"); ok((await p.textContent("#kprogout")).trim().replace(/ \n/, "\n") === "+1*t^1 +1*t^3 -1*t^4\n3", "自分で書いた Bada knot のプログラムが動く", await p.textContent("#kprogout"));
    await p.fill("#kprog", "print y"); await p.click("#krun"); ok(/未定義の名前 y/.test(await p.textContent("#kprogout")), "誤りのあるプログラムは、理由を出す");
    await p.click("#tab-studio"); await p.click("#go-num"); ok(/結果: \[\[19,22\],\[43,50\]\]/.test(await p.textContent("#out")), "Penrose の図式の画面 (Bada Penrose Studio と同じもの) が動く: 行列の積 [[19,22],[43,50]]");
    await p.click("#go-paper"); ok((await p.textContent("#out")) === rref.studio[0].paper, "Penrose の「論文」が、原本の出力と同じ");
    await p.click("#tab-app"); await p.click("#runapp"); ok(/Bada 未知事前エンジン/.test(await p.textContent("#appout")), "アプリ本体が動く");
    await p.click("#tab-src"); ok(/def kauffman\(braid, n\)/.test(await p.textContent("#srcout")), "原本のソース (jones.bada) を見られる"); await p.selectOption("#file", "lib/engines.bada"); ok(/library Engines/.test(await p.textContent("#srcout")), "Penrose の原本のソースも見られる");
    await p.click("#tab-about"); ok(await p.locator("#limits li").count() === 12 && await p.isHidden("#p-knot"), "説明と限界の画面に、限界が 12 個出る");
    if (shots) await p.screenshot({ path: path.join(shots, "knot-" + (w > 500 ? "pc" : "phone") + "-2.png"), fullPage: true });
    await p.close();
  }
  ok(errors.length === 0 && requests.length === 0, "エラーが無く、外部への通信が 1 つも無い", errors.concat(requests).join(" | "));
  await browser.close(); console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
