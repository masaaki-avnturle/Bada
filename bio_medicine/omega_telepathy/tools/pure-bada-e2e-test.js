/* pure-bada-e2e-test.js — 純 Bada 版がブラウザで動くことを確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/pure-bada-e2e-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), path = require("path"), E = require("./reference/engine.js");
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 }); p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    const t0 = Date.now(); await p.goto("file://" + path.join(__dirname, "..", "www", "index.html")); await p.waitForSelector("#kbd .key");
    const bada = s => p.evaluate(s => OmegaBada.eval(s).value, s), ms = Date.now() - t0;
    ok((await p.locator("script").count()) === 3 && (await p.locator('script[type="text/bada"]').count()) === 1, vp.width + "px: ページのスクリプトは 処理系・Bada のアプリ・ホスト の 3 つ");
    ok(!(await p.locator("#bada-error").isVisible()) && ms < 5000, "Bada のアプリが問題なく立ち上がる (" + ms + " ms)");
    ok((await p.locator(".card").count()) === 7 && (await p.locator(".key").count()) === 30, "画面 (カード 7 枚・キー 30 個) は Bada が組み立てる");
    ok(/量子計算機は使っていません/.test(await p.locator("main").innerText()) && /Bada \d/.test(await p.locator("footer").innerText()), "Bada で動いていること・量子計算機は使っていないことを画面に明記");
    await p.keyboard.type("th");
    ok(/予測語: the, think, thought/.test(await p.locator("#decstat").innerText()) && /予測の迷い H = 0\.\d\d/.test(await p.locator("#decstat").innerText()), "予測語と、その迷い (Bada の entropy) を表示", await p.locator("#decstat").innerText());
    ok((await p.locator(".key.pred").count()) === 3, "次に来やすい文字のキーに青枠 (E・I・O)");
    await p.click('.chip[data-w="think"]'); await p.keyboard.type("yes"); await p.keyboard.press("Space");
    ok((await bada("MSG[0]")) === "think YES " && /2 件/.test(await p.locator("#ledger").innerText()) && /chip: think/.test(await p.locator("#ledger").innerText()) && /key: YES/.test(await p.locator("#ledger").innerText()), "候補を選ぶ・語を打ち終えると、追記専用の台帳に書き足される", await p.locator("#ledger").innerText());
    await p.keyboard.type("yes"); await p.click("#transmit");
    const ref = E.decode("YES"), rx = await p.locator("#rxstat").innerText();   // 大文字の語が近い語に復号されるのは元の実装からの挙動。同じ結果になることを確かめる
    ok(rx.includes("受信「" + ref.best + "」") && rx.includes("一致率 " + (ref.score * 100).toFixed(1) + "%") && /脳間送信ではありません/.test(rx), "思考コーデック: 符号化 → 自己復号 が元の実装と同じ結果", rx);
    await p.click("#clear"); await p.keyboard.type("wat"); await p.click('.chip[data-w="water"]'); await p.click("#transmit");
    const ref2 = E.decode("water");
    ok((await p.locator("#rxstat").innerText()).includes("受信「" + ref2.best + "」"), "語彙の語 (water) の復号も元の実装と同じ結果 (「" + ref2.best + "」)", await p.locator("#rxstat").innerText());
    const lit = await p.evaluate(() => { const c = document.getElementById("raster"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 120) n++; return n; });
    ok(lit > 2000, "ニューラル・ラスターを Bada の指示で描く", lit);
    await p.fill("#dwell", "3"); await p.locator("#dwell").dispatchEvent("input");
    ok((await p.locator("#dwell_v").innerText()) === "0.3" && (await bada("DWELL[0]")) === "300", "ドウェル時間の変更が Bada の状態に入る");
    await p.click("#clear"); await p.locator('.key[data-ch="Q"]').hover(); await p.waitForFunction(() => OmegaBada.eval("MSG[0]").value === "Q", null, { timeout: 3000 }); await p.mouse.move(2, 2);
    ok(true, "キーの上にとどまると確定する (ドウェル)");
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    if (process.argv[2]) await p.screenshot({ path: path.join(process.argv[2], "pure-" + vp.width + ".png"), fullPage: true });
    await p.close();
  }
  ok(errors.length === 0, "ページのエラーが無い", errors);
  console.log(pass + " passed, " + fail + " failed"); await b.close(); process.exit(fail ? 1 : 0);
})();
