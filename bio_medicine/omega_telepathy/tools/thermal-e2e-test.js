/* thermal-e2e-test.js — 熱ブロック分析器を実際のブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/thermal-e2e-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 }); p.on("pageerror", e => errors.push(e.message));
    await p.goto("file://" + path.join(__dirname, "..", "www", "index.html"));
    const msg = () => p.evaluate(() => OmegaBada.eval("MSG[0]").value), res = () => p.locator("#tresult").innerText();
    ok(/思考を読み取るものではありません/.test(await p.locator("main").innerText()), vp.width + "px: 思考を読むものではないと画面に明記");
    await p.selectOption("#tintend", "3"); await p.click("#tfast");
    ok(/判定: 「water」/.test(await res()) && (await msg()) === "I WOULD LIKE SOME WATER.\n" && /▶ water/.test(await res()), "合成した温度で「water」の時間帯に変化 → 判定して、文を 1 行生成", await res());
    await p.selectOption("#tintend", "0"); await p.click("#tfast");
    ok((await msg()) === "I WOULD LIKE SOME WATER.\nYES, I AGREE.\n" && (await p.locator("#lines").innerText()).startsWith("3 行"), "続けて判定すると、次の行に書き足される (複数行)", await msg());
    await p.selectOption("#tintend", "-1"); await p.click("#tfast");
    ok(/判定できません/.test(await res()) && (await msg()) === "I WOULD LIKE SOME WATER.\nYES, I AGREE.\n", "何もしなければ「判定できません」で、何も書き足さない", await res());
    await p.locator(".topt").nth(1).fill("tea"); await p.selectOption("#tintend", "1"); await p.click("#tfast");
    ok(/判定: 「tea」/.test(await res()) && /I WANT TO SAY: TEA\.\n$/.test(await msg()), "選択肢は書き換えられる", await res());
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    if (vp.width > 1000) {
      // 実時間の測定: 温度計の値を手で入力する (2 つの選択肢、3 秒 × 1 回)。2 つ目が示されている間だけ値を上げる
      await p.click("#clear"); await p.locator(".topt").nth(2).fill(""); await p.locator(".topt").nth(3).fill("");
      await p.selectOption("#tsrc", "manual"); await p.fill("#tblock", "4"); await p.fill("#tcycles", "2"); await p.fill("#tmanual", "34.0");
      await p.click("#tstart");
      for (let c = 0; c < 2; c++) {
        await p.waitForFunction(() => /選択肢: tea/.test(document.getElementById("tnow").textContent), null, { timeout: 30000 });
        await p.fill("#tmanual", "34.6");
        await p.waitForFunction(() => !/選択肢: tea/.test(document.getElementById("tnow").textContent), null, { timeout: 30000 });
        await p.fill("#tmanual", "34.0");
      }
      await p.waitForFunction(() => /判定/.test(document.getElementById("tresult").textContent), null, { timeout: 60000 });
      ok(/判定: 「tea」/.test(await res()) && (await msg()) === "I WANT TO SAY: TEA.\n", "実時間の測定: 「tea」が示されている間だけ温度計の値を上げると、tea と判定される", await res());
      if (process.argv[2]) { await p.locator("#tplot").scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(process.argv[2], "tele-thermal.png") }); }
    }
    await p.close();
  }
  ok(errors.length === 0, "ページのエラーなし", errors);
  console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})();
