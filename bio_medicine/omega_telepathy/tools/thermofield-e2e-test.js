/* thermofield-e2e-test.js — Ω 熱場テレパシーのプラグインをブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/thermofield-e2e-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await p.goto("file://" + path.join(__dirname, "..", "www", "index.html"));
    const bada = s => p.evaluate(s => OmegaBada.eval(s).value, s), res = () => p.locator("#tfresult").innerText(), msg = () => bada("MSG[0]");
    const painted = () => p.evaluate(() => { const c = document.getElementById("tffield"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let r = 0, bl = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 150 && d[i + 2] < 100) r++; if (d[i + 2] > 120 && d[i] < 100) bl++; } return { r, bl }; });
    ok((await p.locator("#plugin-thermofield").count()) === 1 && /思考も脳活動も読み取れません/.test(await p.locator("#plugin-thermofield").innerText()) && /直接は測れない思考の代わりに、観測できる熱の場を模擬して/.test(await p.locator("#plugin-thermofield").innerText()), vp.width + "px: 思考を読むものではないことを画面に明記");
    let paint = await painted(); ok(paint.r < 1000, "始めは熱の場が冷たい (凡例の見本以外に温まった赤がない)");
    await p.selectOption("#tfintend", "3"); await p.click("#tffast");
    ok(/判定: 右下の場所（water）/.test(await res()) && (await msg()) === "I WOULD LIKE SOME WATER.\n" && /▶ water（右下）/.test(await res()), "右下を意図したシミュレーション → water と判定し、文を 1 行生成", await res());
    const paint2 = await painted(); ok(paint2.r > paint.r + 600, "判定後、赤外線カメラの模擬に温まった場所 (赤) が増える", [paint.r, paint2.r]);
    const rtxt = await res(); ok(/Γ\(3\) = 6/.test(rtxt) && /0\.3994/.test(rtxt) && /熱の拡散の係数 α = 0\.18/.test(rtxt), "大域的な重み (ガンマ核の正規化 Γ(3)=6・Jones の熱の重み 0.3994) と拡散の係数を表示");
    await p.selectOption("#tfintend", "0"); await p.click("#tffast");
    ok((await msg()) === "I WOULD LIKE SOME WATER.\nYES, I AGREE.\n" && (await p.locator("#lines").innerText()).startsWith("3 行") && /yes = yes|thermofield: yes/.test(await p.locator("#ledger").innerText()), "続けて判定すると次の行に書き足され、台帳にも記録される", await msg());
    await p.selectOption("#tfintend", "-1"); await p.click("#tffast");
    ok(/判定できません/.test(await res()) && (await msg()) === "I WOULD LIKE SOME WATER.\nYES, I AGREE.\n", "何もしなければ判定できず、何も書き足さない", await res());
    await p.locator(".tfopt").nth(3).fill("tea"); await p.selectOption("#tfintend", "3"); await p.click("#tffast");
    ok(/判定: 右下の場所（tea）/.test(await res()) && /I WANT TO SAY: TEA\.\n$/.test(await msg()), "選択肢の語は書き換えられる", await res());
    // 意図する選択肢のラベルが位置に対応している
    ok(/右下/.test(await p.locator("#tfintend").innerText()) && /左上/.test(await p.locator("#tfintend").innerText()), "選択肢に場所 (左上・右上・左下・右下) が対応している");
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    // プラグインの入 / 切
    await p.uncheck('[data-plugin="thermofield"]'); ok((await p.locator("#tffield").count()) === 0 && (await p.locator("#tresult").isVisible()), "切ると畳まれ、ほかのプラグインは残る");
    await p.check('[data-plugin="thermofield"]'); ok((await p.locator("#tffield").count()) === 1, "入れ直すとその場で使える");
    if (process.argv[2] && vp.width > 1000) { await p.selectOption("#tfintend", "2"); await p.click("#tffast"); await p.locator("#plugin-thermofield").scrollIntoViewIfNeeded(); await p.locator("#plugin-thermofield").screenshot({ path: path.join(process.argv[2], "thermofield-1100.png") }); }
    await ctx.close();
  }
  ok(errors.length === 0, "ページのエラーが無い", errors);
  console.log(pass + " passed, " + fail + " failed"); await b.close(); process.exit(fail ? 1 : 0);
})();
