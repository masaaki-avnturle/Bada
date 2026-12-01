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
    // ---- 量子回路の配線 (逆リバイザ) ----
    const cstat = () => p.locator("#qcstat").innerText(), ink = () => p.evaluate(() => { const c = document.getElementById("qcirc"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 2] < 120) n++; return n; });
    await p.click("#qcclear"); const ink0 = await ink();
    await p.click("#qcrun"); ok(/配線が空です/.test(await cstat()), "配線が空なら実行しない");
    await p.selectOption("#qgate", "H"); await p.selectOption("#qq", "0"); await p.click("#qcadd");
    await p.selectOption("#qgate", "CNOT"); await p.selectOption("#qtq", "0"); await p.click("#qcadd");
    ok(/制御と的を別の量子ビットに/.test(await cstat()), "CNOT の制御と的が同じなら足さない");
    await p.selectOption("#qtq", "1"); await p.click("#qcadd");
    ok(/配線: H0 C01 +\(2 個\)/.test(await cstat()) && (await ink()) > ink0 + 100, "ゲートを足すと配線図に描かれる (H q0, CNOT q0→q1)", await cstat());
    await p.click("#qcrun"); let cs = await cstat();
    ok(/逆リバイザ/.test(cs) && /H q0 → 2 つのブロックを読んで混ぜ、2 つとも書く × 8 組 +\(READ 16 · WRITE 16\)/.test(cs) && /CNOT q0→q1 → .*\(READ 8 · WRITE 8\)/.test(cs) && /合計: READ 24 · WRITE 40/.test(cs), "実行: ゲートごとに、記憶媒体の読み書きの回数を報告する", cs);
    ok(/測定で出る状態: \|0000⟩ 50\.0% +\|0011⟩ 50\.0%/.test(cs) && (await pct(0)) === 50 && (await pct(3)) === 50 && (await pct(1)) === 0, "ベル対: |0000⟩ と |0011⟩ が 50% ずつ (ブロックの表示も同じ)", cs);
    ok(/Bada の量子レジスタ .*最大 0\.00\d\d% です/.test(cs) && /丸める前の確率の和: (1\.0000\d|0\.9999\d)/.test(cs), "検算: Bada の量子レジスタとの差と、丸めの誤差を表示する", cs);
    ok(/^[0-9a-f]{4} [0-9a-f]{4} · 50\.0%$/.test(await p.locator("#qblk-3 .qbits").innerText()), "ブロックには、保存している振幅のビット列 (16 進) を表示する", await p.locator("#qblk-3 .qbits").innerText());
    await p.reload(); await p.waitForSelector("#qblk-3");
    ok((await pct(0)) === 50 && (await pct(3)) === 50 && (await bada("circ_encode(QD_CIRC[0])")) === "H0 C01", "振幅と配線は記憶媒体に残り、読み込み直しても同じ状態から続けられる");
    let reads = []; for (let k = 0; k < 8; k++) { await p.click("#clear"); await p.click("#qcrun"); await p.click("#qread"); reads.push(await bada("MSG[0]")); }
    ok(reads.every(r => r === "HELLO " || r === "YES ") && (await pct(0)) + (await pct(3)) === 100, "ベル対を測定すると、|0000⟩ (hello) か |0011⟩ (yes) の語だけが出る", reads);
    await p.click("#qcundo"); ok((await bada("circ_encode(QD_CIRC[0])")) === "H0", "1 つ戻す");
    await p.selectOption("#qpreset", "interf"); await p.click("#qcload"); await p.click("#qcrun"); cs = await cstat();
    ok(/\|0000⟩ 85\.4% +\|0001⟩ 14\.6%/.test(cs), "見本「位相の干渉 (H·T·H)」: 85.4% と 14.6%", cs);
    await p.selectOption("#qpreset", "ghz"); await p.click("#qcload"); await p.click("#qcrun"); cs = await cstat();
    ok(/\|0000⟩ 50\.0% +\|1111⟩ 50\.0%/.test(cs), "見本「GHZ」: |0000⟩ と |1111⟩ が 50% ずつ", cs);
    await p.click("#clear");
    await p.uncheck('[data-plugin="qdisk"]'); ok((await p.locator(".qblk").count()) === 0 && (await p.locator("#tresult").isVisible()), "プラグインを切ると畳まれ、ほかのプラグインは残る");
    await p.check('[data-plugin="qdisk"]'); ok((await p.locator(".qblk").count()) === 16 && (await p.locator("#qblk-11 .qword").innerText()) === "(空)", "入れ直すとその場で使え、消したブロックは消えたまま");
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    if (process.argv[2]) { await p.click("#qcrun"); await p.locator("#plugin-qdisk").scrollIntoViewIfNeeded(); await p.locator("#plugin-qdisk").screenshot({ path: path.join(process.argv[2], "qdisk-" + vp.width + ".png") }); }
    await ctx.close();
  }
  ok(errors.length === 0, "ページのエラーが無い", errors);
  console.log(pass + " passed, " + fail + " failed"); await b.close(); process.exit(fail ? 1 : 0);
})();
