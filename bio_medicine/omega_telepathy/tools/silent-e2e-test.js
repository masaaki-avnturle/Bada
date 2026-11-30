/* silent-e2e-test.js — プラグインの土台と Ω-Silent Talk を実際のブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/silent-e2e-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  const url = "file://" + path.join(__dirname, "..", "www", "index.html");
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on("pageerror", e => errors.push(e.message));
    await p.goto(url);
    const msg = () => p.evaluate(() => OmegaBada.eval("MSG[0]").value), stat = () => p.locator("#sstat").innerText(), vis = async s => { for (const v of s) await p.click('.vis[data-v="' + v + '"]'); };
    ok((await p.locator("#plugins .card").count()) === 3 && (await p.locator("#plugin-thermal").count()) === 1 && (await p.locator("#plugin-silent").count()) === 1, vp.width + "px: プラグインが 3 つ並ぶ (熱ブロック分析器・Ω-Silent Talk を含む)");
    ok(/自由な読唇でも、思考の読み取りでもありません/.test(await p.locator("#plugin-silent").innerText()), "読唇でも思考の読み取りでもないと画面に明記");
    await vis("OEC");
    ok((await msg()) === "HELLO" && /直前の語: お→え = 「hello」/.test(await stat()), "お→え→閉じ で「hello」が入る", [await msg(), await stat()]);
    await vis("AOC"); await vis("AAIIUC");
    ok((await msg()) === "HELLO\nYES ", "あ→お = 改行、あ→い→う = yes (同じ形の連続は 1 つにまとめる・複数行)", await msg());
    await vis("IUC");
    ok((await msg()) === "HELLO\nYES", "い→う = 1 文字消す", await msg());
    await vis("AEIC");
    ok((await msg()) === "HELLO\nYES" && /辞書にありません/.test(await stat()), "辞書に無い並びは何も入れない", await stat());
    await vis("AIC");
    ok((await msg()) === "HELLO\nYES" && /使わない命令/.test(await stat()), "編集用の命令 (INSERT など) は何も入れない", await stat());
    await p.selectOption("#sdemo", "UAE"); await p.click("#sdemogo");
    await p.waitForFunction(() => /water/.test(document.getElementById("sstat").textContent), null, { timeout: 10000 });
    ok((await msg()) === "HELLO\nYESWATER ", "合成した口の画像の列 (う→あ→え) を流すと「water」が入る", await msg());
    // カメラ (偽の映像): 落ちずに口の形を出し続ける。偽の映像は口ではないので、語の認識は確かめない
    await p.click("#scam");
    await p.waitForFunction(() => /^口の形: (あ|い|う|お|え|閉じ)（縦 /.test(document.getElementById("sstat").textContent), null, { timeout: 10000 });
    await p.waitForTimeout(700); await p.click("#sstop");
    ok(/^口の形: /.test(await stat()), "カメラの映像 (偽の映像) を 32×32 にして認識器に通せる");
    // 入 / 切: 切ると畳まれ、設定は読み込み直しても残る。ほかのプラグインは動き続ける
    await p.uncheck('[data-plugin="silent"]');
    ok(!(await p.locator("#sstat").isVisible()) && (await p.locator("#tresult").isVisible()), "Ω-Silent Talk を切ると畳まれ、熱ブロック分析器は残る");
    await p.reload();
    ok(!(await p.isChecked('[data-plugin="silent"]')) && (await p.locator("#sstat").count()) === 0 && (await p.isChecked('[data-plugin="thermal"]')), "切った設定は読み込み直しても残る (切ったプラグインは始めない)");
    await p.selectOption("#tintend", "3"); await p.click("#tfast");
    ok((await msg()) === "I WOULD LIKE SOME WATER.\n", "熱ブロック分析器はプラグインとして同じ入力欄に書ける", await msg());
    await p.check('[data-plugin="silent"]'); await vis("OEC");
    ok((await msg()) === "I WOULD LIKE SOME WATER.\nHELLO", "入れ直すとその場で使える", await msg());
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    if (process.argv[2]) { await p.locator("#plugin-silent").scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(process.argv[2], "silent-" + vp.width + ".png") }); }
    await ctx.close();
  }
  ok(errors.length === 0, "ページのエラーが無い", errors);
  console.log(pass + " passed, " + fail + " failed"); await b.close(); process.exit(fail ? 1 : 0);
})();
