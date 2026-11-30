/* multiline-test.js — Ω-Telepathy の複数行入力を実際のブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/multiline-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 }); p.on("pageerror", e => errors.push(e.message));
    await p.goto("file://" + path.join(__dirname, "..", "www", "index.html"));
    const msg = () => p.evaluate(() => OmegaBada.eval("MSG[0]").value), key = ch => p.locator('.key[data-ch="' + ch + '"]');
    const dwell = async ch => { const before = await msg(); await key(ch).hover(); await p.waitForFunction(v => OmegaBada.eval("MSG[0]").value !== v, before, { timeout: 5000 }); await p.mouse.move(2, 2); };
    for (const ch of ["H", "I"]) await dwell(ch);
    await dwell("↵"); for (const ch of ["Y", "E", "S"]) await dwell(ch);
    ok((await msg()) === "HI\nYES", vp.width + "px: ドウェルだけで 2 行を入力 (↵ で改行)", await msg());
    ok((await p.locator("#lines").innerText()) === "2 行 · 5 文字" && (await p.locator("#msg").evaluate(e => getComputedStyle(e).whiteSpace)) === "pre-wrap" && (await p.locator("#msg").evaluate(e => e.innerText.split("\n").length)) === 2, "改行が画面に表示され、行数と文字数が出る", await p.locator("#lines").innerText());
    await key("↵").click(); await key("T").click(); await key("H").click();
    ok((await p.locator("#sugg .chip").count()) > 0 && /the|think|thought/.test(await p.locator("#sugg").innerText()), "3 行目でも語の予測が働く", await p.locator("#sugg").innerText());
    await p.locator("#sugg .chip").first().click();
    ok(/^HI\nYES\n(the|think|thought) $/.test(await msg()), "候補を選ぶと今の行の語だけが置き換わる", await msg());
    await dwell("行⌫"); ok((await msg()) === "HI\nYES\n", "行⌫ で今の行だけを消す", await msg());
    await key("行⌫").click(); ok((await msg()) === "HI\nYES", "空の行で 行⌫ を押すと行ごと消える", await msg());
    await key("↵").click(); await key("⌫").click(); ok((await msg()) === "HI\nYES", "行頭の ⌫ は前の行の末尾に戻る", await msg());
    await p.keyboard.press("Enter"); await p.keyboard.type("ok go"); await p.keyboard.press("Enter"); await p.keyboard.press("Enter"); await p.keyboard.type("z"); await p.keyboard.press("Backspace");
    ok((await msg()) === "HI\nYES\nOK GO\n\n" && (await p.locator("#lines").innerText()) === "5 行 · 10 文字", "キーボードでも入力でき、空行も作れる", [await msg(), await p.locator("#lines").innerText()]);
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#save")]);
    ok(dl.suggestedFilename() === "omega-telepathy.txt" && fs.readFileSync(await dl.path(), "utf8") === "HI\nYES\nOK GO\n\n", "複数行のまま保存できる");
    await p.click("#transmit"); ok((await p.locator("#txword").innerText()) === "GO" && /符号化→自己復号: 受信「/.test(await p.locator("#rxstat").innerText()), "思考コーデックは、複数行でも最後の語を符号化する (従来どおり)", await p.locator("#rxstat").innerText());
    for (let i = 0; i < 14; i++) await key("↵").click();
    ok(await p.locator("#msg").evaluate(e => e.scrollHeight > e.clientHeight && e.scrollTop + e.clientHeight >= e.scrollHeight - 2), "行が増えると入力欄の中でスクロールし、末尾が見える");
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    await p.click("#clear"); ok((await msg()) === "" && (await p.locator("#lines").innerText()) === "1 行 · 0 文字", "クリア");
    await p.keyboard.type("hi"); ok((await msg()) === "HI", "ボタンを押した直後でも、文字キーで入力できる", await msg());
    await p.locator("#msg").click(); await p.keyboard.press("Enter"); await p.keyboard.type("yes");
    if (process.argv[2]) await p.screenshot({ path: path.join(process.argv[2], "tele-" + vp.width + ".png") });
    await p.close();
  }
  ok(errors.length === 0, "ページのエラーなし", errors);
  console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail ? 1 : 0);
})();
