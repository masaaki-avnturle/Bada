/* qdisk-e2e-test.js — 量子キャッシュ・ディスクのプラグインをブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/qdisk-e2e-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await p.goto("file://" + path.join(__dirname, "..", "www", "index.html"));
    const bada = s => p.evaluate(s => OmegaBada.eval(s).value, s), stat = () => p.locator("#qstat").innerText(), pct = async i => parseFloat((await p.locator("#qblk-" + i + " .qbits").innerText()).split("·")[1]);
    ok((await p.locator("#plugin-qdisk .qblk").count()) === 16 && /本物の量子計算機ではありません/.test(await p.locator("#plugin-qdisk").innerText()) && /電子の量子状態は使っていません/.test(await p.locator("#plugin-qdisk").innerText()), vp.width + "px: 16 ブロックが並び、模擬であることを画面に明記");
    ok((await p.locator("#qblk-0 .qket").innerText()) === "|0000⟩" && (await p.locator("#qblk-2 .qword").innerText()) === "water" && (await pct(0)) === 100, "始めは |0000⟩ が確率 100%");
    await p.click("#qfetch");
    ok(/FETCH → 量子ゲート HADAMARD/.test(await stat()) && (await pct(0)) === 6.3 && (await pct(15)) === 6.3, "FETCH → HADAMARD: 16 ブロックが等確率 (6.25%) になる", await stat());
    await p.keyboard.type("wa"); await p.click("#qsearch");
    ok(/SEARCH → 量子ゲート GROVER/.test(await stat()) && /\|0010⟩/.test(await stat()) && (await pct(2)) > 95 && /速さの得はありません/.test(await stat()), "SEARCH → GROVER: 「wa」で始まる water のブロックの確率が 95% を超える", await stat());
    // 測定は確率的 (約 96% で water)。外れたら探し直して測定する
    let got = "";
    for (let k = 0; k < 6 && !/WATER $/.test(got); k++) { await p.click("#qread"); got = await bada("MSG[0]"); if (!/WATER $/.test(got)) { await p.click("#clear"); await p.keyboard.type("wa"); await p.click("#qsearch"); } }
    ok(got === "WATER " && /READ → 量子ゲート MEASURE/.test(await stat()) && (await pct(2)) === 100 && /qdisk: \|0010⟩ = water/.test(await p.locator("#ledger").innerText()), "READ → MEASURE: 測定で water が入力欄に入り、状態が確定し、台帳に書かれる", [got, await stat()]);
    await p.click("#qblk-11"); await p.keyboard.press("Enter"); await p.keyboard.type("good morning"); await p.click("#qwrite");
    ok(/WRITE → 量子ゲート NOT/.test(await stat()) && (await p.locator("#qblk-11 .qword").innerText()) === "GOOD MORNING" && (await p.locator("#qblk-11").getAttribute("class")).includes("sel") && (await pct(11)) === 100, "WRITE → NOT: 選んだ番地 |1011⟩ に、いまの行を書き込む", await stat());
    await p.reload(); await p.waitForSelector("#qblk-11");
    ok((await p.locator("#qblk-11 .qword").innerText()) === "GOOD MORNING", "書き込んだ語は記憶媒体に残り、読み込み直しても消えない");
    await p.click("#qblk-11"); await p.click("#qevict");
    ok(/EVICT → 量子ゲート RESET/.test(await stat()) && (await p.locator("#qblk-11 .qword").innerText()) === "(空)" && (await pct(0)) === 100, "EVICT → RESET: ブロックを消し、レジスタを |0000⟩ に戻す", await stat());
    await p.click("#clear"); await p.click("#qwrite");
    ok(/書き込む語がありません/.test(await stat()), "書き込む語が無ければ、何もしない");
    await p.keyboard.type("zz"); await p.click("#qsearch");
    ok(/で始まるブロックがありません/.test(await stat()), "当てはまるブロックが無ければ、状態を変えない");
    await p.uncheck('[data-plugin="qdisk"]'); ok((await p.locator(".qblk").count()) === 0 && (await p.locator("#tresult").isVisible()), "プラグインを切ると畳まれ、ほかのプラグインは残る");
    await p.check('[data-plugin="qdisk"]'); ok((await p.locator(".qblk").count()) === 16 && (await p.locator("#qblk-11 .qword").innerText()) === "(空)", "入れ直すとその場で使え、消したブロックは消えたまま");
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    if (process.argv[2]) { await p.click("#qfetch"); await p.locator("#plugin-qdisk").scrollIntoViewIfNeeded(); await p.locator("#plugin-qdisk").screenshot({ path: path.join(process.argv[2], "qdisk-" + vp.width + ".png") }); }
    await ctx.close();
  }
  ok(errors.length === 0, "ページのエラーが無い", errors);
  console.log(pass + " passed, " + fail + " failed"); await b.close(); process.exit(fail ? 1 : 0);
})();
