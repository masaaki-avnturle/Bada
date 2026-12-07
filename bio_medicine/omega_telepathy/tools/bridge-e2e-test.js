/* bridge-e2e-test.js — Ω-Bifröst（Ω 思念橋）のプラグインをブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/bridge-e2e-test.js [スクリーンショットの出力先] */
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os");
(async () => {
  const b = await chromium.launch(); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  for (const vp of [{ width: 1100, height: 900 }, { width: 390, height: 800 }]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await p.goto("file://" + path.join(__dirname, "..", "www", "index.html"));
    const panel = () => p.locator("#plugin-bridge").innerText(), msg = s => p.evaluate(x => OmegaBada.eval(x).value, s);
    ok((await p.locator("#plugin-bridge").count()) === 1 && /思考や脳波を読むものではありません/.test(await panel()) && /文字ではなく数値（思念波）/.test(await panel()), vp.width + "px: 思考を読むものでないこと・数値で渡すことを明記");
    // 思考入力を議題にして会議を開く
    await p.fill("#bfin", "業務管理の PC アプリを 10 週間で"); await p.click("#bfrun");
    const dec = await p.locator("#bfdec").innerText(), log = await p.locator("#bflog").innerText();
    ok(/分野: 業務管理/.test(dec) && /対応環境: Windows/.test(dec) && /期間: 8\.8 週間/.test(dec) && /概算費用: \d+ 万円/.test(dec) && /多数決: 原案\(A\) \d+ 票/.test(dec) && /可決/.test(dec), "取締役会が多数決で決定し、分野・対応環境・期間・概算費用・採決結果を表示", dec.replace(/\n/g, " "));
    ok(/プランナー:/.test(log) && /経理:/.test(log) && /セキュリティ担当:/.test(log) && /課長:/.test(log) && /専務:/.test(log) && /社長:/.test(log) && /会長:/.test(log) && /納品/.test(log), "全役職の発言が納品まで並ぶ (会長・社長・専務・常務・理事・部長・課長・補佐・事務・経理・エンジニア代表・プランナー・セキュリティ担当)");
    ok(/圧縮案（B）を推します/.test(log) && /増強案（C）を推します/.test(log) && /開票します/.test(log) && /可決します/.test(log), "役職ごとに議案が対立し、討議と多数決で決める (経理=B・理事=C が対立、事務が開票、会長が可決)");
    // 成果物（アプリ本体・ビルド手順・論文）を書き出せる
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#bfdlapp")]);
    const fp = path.join(os.tmpdir(), "bf-e2e-app.html"); await dl.saveAs(fp); const app = fs.readFileSync(fp, "utf8");
    ok(/^<!doctype html>/i.test(app) && /<\/html>\s*$/i.test(app) && app.includes("データの登録と一覧") && !/https?:\/\//.test(app), "アプリ本体は自己完結の HTML で、決定した機能を含み、外部通信がない");
    const p2 = await ctx.newPage(); const e2 = []; p2.on("pageerror", e => e2.push(e.message));
    await p2.goto("file://" + fp); await p2.fill("#t", "見本"); await p2.click("#f button");
    ok(/1 件/.test(await p2.locator("#count").innerText()) && e2.length === 0, "書き出したアプリ本体が実際に開いて動く (記録を 1 件追加できる)");
    await p2.close();
    // 株主総会モード: 全役職が株主として出資の是非を議決権で決める
    await p.selectOption("#bfmode", "agm");
    await p.fill("#bfin", "通販サイトを Web とスマホで 9 週間で"); await p.click("#bfrun");
    const agmDec = await p.locator("#bfdec").innerText(), agmLog = await p.locator("#bflog").innerText();
    ok(/株主総会（この計画に出資するか）/.test(agmDec) && /必要資金: \d+ 万円/.test(agmDec) && /期待回収: 約 [\d.]+ 年/.test(agmDec) && /賛成 \d+% ／ 反対 \d+%/.test(agmDec) && /可決（出資決定・製作へ）/.test(agmDec), "株主総会: 必要資金・期待回収・議決権の賛否・可決を表示", agmDec.replace(/\n/g, " "));
    ok(/議決権 \d+%/.test(agmLog) && /賛成します（出資）/.test(agmLog) && /出資を可決します/.test(agmLog) && !(await p.locator("#bfdlapp").isDisabled()), "株主総会(可決): 各役が議決権で賛否を述べ、可決すると成果物を保存できる");
    // 否決される議題では、製作を見送り、成果物の保存ができない
    await p.fill("#bfin", "チャットアプリを作りたい"); await p.click("#bfrun");
    const noDec = await p.locator("#bfdec").innerText();
    ok(/否決（出資見送り・製作中止）/.test(noDec) && /反対します（見送り）/.test(await p.locator("#bflog").innerText()) && (await p.locator("#bfdlapp").isDisabled()), "株主総会(否決): 出資が否決されると製作を見送り、成果物の保存はできない", noDec.replace(/\n/g, " "));
    await p.selectOption("#bfmode", "board");
    // 思念波: 議題を数値にする。思念リンクが未接続なら、その旨を出す
    await p.click("#bfsend");
    ok(/4 バイト・文字 0 個/.test(await p.locator("#bfbytes").innerText()) && /思念リンクがつながっていません/.test(await p.locator("#bfstat").innerText()), "議題の数値 (4 バイト・文字 0 個) を表示し、未接続なら送らない");
    // 思念リンク (同じ端末の中の線) をつないで、議題を数値で送って受ける
    await p.check('[data-plugin="link"]'); await p.selectOption("#lmode", "wire"); await p.click("#lconnect");
    await p.fill("#bfin", "健康記録のアプリを Android と iOS で 8 週間で"); await p.click("#bfsend");
    await p.waitForTimeout(200);
    ok(/数値（4 バイト）で思念リンクに送りました/.test(await p.locator("#bfstat").innerText()), "思念リンクがつながっていれば、議題を数値で送る");
    // プラグインの入 / 切
    await p.uncheck('[data-plugin="bridge"]'); ok((await p.locator("#bfrun").count()) === 0, "切ると畳まれる");
    await p.check('[data-plugin="bridge"]'); ok((await p.locator("#bfrun").count()) === 1, "入れ直すとその場で使える");
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
    if (process.argv[2] && vp.width > 1000) { await p.fill("#bfin", "予約アプリを 3 か月で"); await p.click("#bfrun"); await p.locator("#plugin-bridge").scrollIntoViewIfNeeded(); await p.locator("#plugin-bridge").screenshot({ path: path.join(process.argv[2], "bridge-1100.png") }); }
    await ctx.close();
  }
  await b.close();
  if (errors.length) { console.log("  ✗ ブラウザのエラー:", errors.slice(0, 5)); fail++; }
  console.log("  " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
