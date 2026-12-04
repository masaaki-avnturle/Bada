#!/usr/bin/env node
/* Bada w9 の画面の検査 (Chromium / Playwright が要る)。
 *   node bada_w9/tools/ui-test.js [スクリーンショットを置くディレクトリ]
 * タブレット (タッチ) と PC (マウス) の両方で、w9wm の操作・端末・bada-mostik・
 * vim・橋工房の窓を実際に動かして確かめる。 */
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const URL_ = "file://" + path.join(__dirname, "..", "index.html");
const SHOTS = process.argv[2] || null;
let pass = 0, fail = 0;
function ok(name, cond, detail){ if (cond){ pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (detail !== undefined ? "\n      " + String(typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 600) : "")); } }
const wins = (page) => page.$$eval(".w9-win", (els) => els.filter((e) => e.style.display !== "none").map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, top: e.classList.contains("top"), text: e.innerText.slice(-700) }; }));
async function type(page, text){ const inp = page.locator(".w9-win.top .t-in"); await inp.fill(text); await inp.press("Enter"); }
async function topText(page){ return page.$eval(".w9-win.top .t-out", (e) => e.innerText); }
async function shot(page, name){ if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + ".png") }); }

(async function(){
  const browser = await chromium.launch();

  console.log("── タブレット (1280×800、タッチ)");
  let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  let page = await ctx.newPage(); const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(URL_); await page.waitForTimeout(600);
  let w = await wins(page);
  ok("起動すると mlterm が 2 枚 (bash と bada-mostik)", w.length === 2, w.map((x) => x.text.slice(0, 60)));
  ok("題名の帯もタスクバーも無い", await page.$$eval(".w9-win", (els) => els.every((e) => e.children.length === 1)));
  ok("使っている窓だけが太枠", w.filter((x) => x.top).length === 1);
  ok("片方で bada-mostik が動いている", w.some((x) => /橋>/.test(x.text)), w.map((x) => x.text.slice(-80)));
  ok("bash の案内が出ている", w.some((x) => /bada@w9:~\$/.test(x.text) && /bada-mostik/.test(x.text)));
  ok("横にはみ出さない", await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await shot(page, "tablet-boot");

  /* bash の窓で bada-mostik を起動して橋を渡す */
  await type(page, "bada-mostik --demo mostik | tail -n 2");
  await page.waitForFunction(() => /橋 1\.000/.test(document.querySelector(".w9-win.top .t-out").innerText), null, { timeout: 20000 });
  ok("bash から bada-mostik を起動できる (橋 1.000)", /橋 1\.000/.test(await topText(page)));
  await type(page, "bada-mostik");
  await page.waitForFunction(() => /橋>/.test(document.querySelector(".w9-win.top .t-pr").innerText));
  for (const l of ["machine A qubits 2 seed 3", "machine B qubits 2 seed 4", "bridge A -> B layers 4", "calibrate 16 thought", "train 250", "secret A 10", "send A -> B via bridge", "B: head", "B: measure", ":show"]) await type(page, l);
  let t = await topText(page);
  ok("対話で橋を架けて思考を渡せる", /B: measure → 10/.test(t) && /忠実度/.test(t), t.slice(-300));
  await shot(page, "tablet-mostik");
  await type(page, ":quit");
  await page.waitForFunction(() => /bada@w9/.test(document.querySelector(".w9-win.top .t-pr").innerText));
  ok(":quit で bash に戻る", true);

  /* 画面のキー列 (ソフトキーボードに無いキー) */
  ok("タッチではキー列 (Tab ↑ ↓ Ctrl-C…) が出る", await page.$eval(".w9-win.top .t-keys", (e) => getComputedStyle(e).display === "flex"));
  await page.locator(".w9-win.top .t-in").fill("bada-mo");
  await page.locator(".w9-win.top .t-keys button[data-k=Tab]").tap();
  ok("Tab キーで補完", (await page.locator(".w9-win.top .t-in").inputValue()) === "bada-mostik ");
  await page.locator(".w9-win.top .t-in").fill("");
  await page.locator(".w9-win.top .t-keys button[data-k=Up]").tap();
  ok("↑ キーで履歴", (await page.locator(".w9-win.top .t-in").inputValue()) === "bada-mostik");
  await page.locator(".w9-win.top .t-in").fill("");

  /* vim */
  await type(page, "vim bada/mine.bada");
  await page.waitForSelector(".w9-win.top .t.editing");
  await page.locator(".w9-win.top .t-ta").fill("machine A qubits 2 seed 1\nmachine B qubits 2 seed 2\nfrozen\n");
  await shot(page, "tablet-vim");
  await page.locator(".w9-win.top .t-st button[data-c=':wq']").tap();
  await page.waitForSelector(".w9-win.top .t:not(.editing)");
  await type(page, "bada-mostik bada/mine.bada");
  await page.waitForTimeout(300);
  t = await topText(page);
  ok("vim で書いたプログラムを bada-mostik で実行", /凍結|frozen/.test(t) && !/エラー:/.test(t.slice(-300)), t.slice(-300));

  /* w9wm: ≡ → New → タップで既定の大きさ */
  await page.locator(".w9-mb").tap();
  ok("≡ でメニュー (New / Reshape / Move / Delete / Hide / 投稿 + 仮想画面)", (await page.$$eval(".w9-menu.open > button", (b) => b.map((x) => x.textContent))).join(",") === "New,Reshape,Move,Delete,Hide,投稿 (参考文献→会議→アプリ)" && (await page.$$(".w9-menu .scr button")).length === 4);
  await shot(page, "tablet-menu");
  await page.locator(".w9-menu button", { hasText: "New" }).tap();
  await page.touchscreen.tap(300, 200); await page.waitForTimeout(200);
  w = await wins(page); ok("New → タップで mlterm が開く", w.length === 3 && /bada@w9/.test(w.filter((x) => x.top)[0].text), w.length);
  await type(page, "echo 新しい端末"); ok("新しい端末で bash が動く", /新しい端末\n/.test(await topText(page)));

  /* Hide → メニューに並ぶ → 戻す */
  await page.locator(".w9-mb").tap(); await page.locator(".w9-menu button", { hasText: "Hide" }).tap();
  const tw = (await wins(page)).filter((x) => x.top)[0];
  await page.touchscreen.tap(tw.x + 30, tw.y + 30); await page.waitForTimeout(150);
  ok("Hide で窓が隠れる", (await wins(page)).length === 2);
  await page.locator(".w9-mb").tap();
  const hid = await page.$$eval(".w9-menu button.hid", (b) => b.map((x) => x.textContent));
  ok("隠した窓がメニューに並ぶ", hid.length === 1 && /mlterm/.test(hid[0]), hid);
  await page.locator(".w9-menu button.hid").tap(); await page.waitForTimeout(150);
  ok("選ぶと戻る", (await wins(page)).length === 3);

  /* Move: 窓をつかんで動かす (マウス相当の指の動き) */
  let before = (await wins(page)).filter((x) => x.top)[0];
  await page.locator(".w9-mb").tap(); await page.locator(".w9-menu button", { hasText: "Move" }).tap();
  await page.mouse.move(before.x + 40, before.y + 40); await page.mouse.down(); await page.mouse.move(before.x + 240, before.y + 140, { steps: 6 }); await page.mouse.up();
  let after = (await wins(page)).filter((x) => x.top)[0];
  ok("Move で窓が動く", Math.abs(after.x - before.x - 200) < 3 && Math.abs(after.y - before.y - 100) < 3, [before.x, before.y, after.x, after.y]);
  /* Reshape */
  await page.locator(".w9-mb").tap(); await page.locator(".w9-menu button", { hasText: "Reshape" }).tap();
  await page.mouse.click(after.x + 40, after.y + 40);
  await page.mouse.move(100, 300); await page.mouse.down(); await page.mouse.move(600, 700, { steps: 6 }); await page.mouse.up();
  after = (await wins(page)).filter((x) => x.top)[0];
  ok("Reshape でなぞった大きさになる", Math.abs(after.x - 100) < 3 && Math.abs(after.w - 500) < 3 && Math.abs(after.h - 400) < 3, after);
  /* 仮想画面 */
  await page.locator(".w9-mb").tap(); await page.locator(".w9-menu .scr button", { hasText: "二" }).tap();
  ok("仮想画面 二 は空", (await wins(page)).length === 0 && await page.$eval(".w9-desk", (e) => e.classList.contains("empty")));
  /* 背景の長押しでメニュー */
  await page.mouse.move(640, 400); await page.mouse.down(); await page.waitForTimeout(650); await page.mouse.up();
  ok("背景の長押しでメニュー", await page.$eval(".w9-menu", (e) => e.classList.contains("open")));
  await page.locator(".w9-menu .scr button", { hasText: "一" }).tap();
  ok("仮想画面 一 に戻ると窓がある", (await wins(page)).length === 3);
  /* Delete */
  await page.locator(".w9-mb").tap(); await page.locator(".w9-menu button", { hasText: "Delete" }).tap();
  after = (await wins(page)).filter((x) => x.top)[0];
  await page.touchscreen.tap(after.x + 30, after.y + 30); await page.waitForTimeout(150);
  ok("Delete で窓が閉じる", (await wins(page)).length === 2);
  /* exit で窓が閉じる */
  await page.mouse.click(60, 60); await page.waitForTimeout(100);
  const n0 = (await wins(page)).length;
  if (/bada@w9/.test(await page.$eval(".w9-win.top .t-pr", (e) => e.innerText))){ await type(page, "exit"); await page.waitForTimeout(200); ok("exit で端末の窓が閉じる", (await wins(page)).length === n0 - 1); }
  else { await type(page, ":quit"); await page.waitForTimeout(200); ok("bada-mostik を :quit すると bash に戻る", /bada@w9/.test(await page.$eval(".w9-win.top .t-pr", (e) => e.innerText))); }

  /* 橋工房を窓で開く */
  await page.locator(".w9-mb").tap(); await page.locator(".w9-menu button", { hasText: "New" }).tap(); await page.touchscreen.tap(200, 150); await page.waitForTimeout(200);
  await type(page, "studio");
  await page.waitForSelector(".w9-frame"); await page.waitForTimeout(2500);
  const fr = page.frames().find((f) => f !== page.mainFrame());
  ok("studio で Bada 橋工房が窓の中に開く", !!fr && (await fr.evaluate(() => document.title + "|" + !!document.querySelector(".zapp"))).indexOf("true") > 0, fr && await fr.evaluate(() => document.title));
  await shot(page, "tablet-studio");
  ok("画面の誤りが無い", errs.length === 0, errs);

  /* ファイルは再読み込みしても残る */
  await page.reload(); await page.waitForTimeout(500);
  await page.mouse.click(60, 60);
  await type(page, "cat bada/mine.bada | head -n 1"); await page.waitForTimeout(150);
  ok("作ったファイルが再起動後も残る", /machine A qubits 2 seed 1/.test(await topText(page)), (await topText(page)).slice(-200));
  await ctx.close();

  console.log("── タブレット縦 (800×1280) と小さい画面 (360×740)");
  for (const vp of [{ width: 800, height: 1280 }, { width: 360, height: 740 }]){
    ctx = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: true });
    page = await ctx.newPage(); await page.goto(URL_); await page.waitForTimeout(500);
    w = await wins(page);
    ok(vp.width + "×" + vp.height + ": 窓が画面に収まる", w.length >= 1 && w.every((x) => x.x >= 0 && x.y >= 0 && x.x + x.w <= vp.width + 1 && x.y + x.h <= vp.height + 1), w.map((x) => [x.x, x.y, x.w, x.h]));
    ok(vp.width + "×" + vp.height + ": 横にはみ出さない", await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await type(page, "bada-mostik --demo nihongo | tail -n 1"); await page.waitForTimeout(1500);
    ok(vp.width + "×" + vp.height + ": bada-mostik が動く", /橋/.test((await topText(page)).slice(-200)), (await topText(page)).slice(-200));
    await shot(page, "portrait-" + vp.width);
    await ctx.close();
  }

  console.log("── PC (マウス)");
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  page = await ctx.newPage(); await page.goto(URL_); await page.waitForTimeout(500);
  await page.mouse.click(720, 880, { button: "right" });
  ok("背景の右クリックでメニュー", await page.$eval(".w9-menu", (e) => e.classList.contains("open")));
  await page.locator(".w9-menu button", { hasText: "New" }).click();
  await page.mouse.move(200, 650); await page.mouse.down(); await page.mouse.move(900, 880, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(150);
  w = (await wins(page)).filter((x) => x.top)[0];
  ok("New → なぞった大きさで mlterm が開く", w && Math.abs(w.x - 200) < 3 && Math.abs(w.w - 700) < 3 && Math.abs(w.h - 230) < 3, w);
  await page.keyboard.type("echo キーボード"); await page.keyboard.press("Enter");
  ok("開いた窓にそのまま打てる", /キーボード\n/.test(await topText(page)));
  await page.keyboard.type("sleep 0; bada-g"); await page.keyboard.press("Tab");
  ok("Tab 補完 (キーボード)", (await page.locator(".w9-win.top .t-in").inputValue()) === "sleep 0; bada-gpt ");
  await page.keyboard.press("Control+c");
  await page.keyboard.type("bada-gpt -q ベル状態を作って"); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  ok("bada-gpt が答える", /CNOT q0 q1/.test(await topText(page)));
  ok("キー列は出ない (マウス)", await page.$eval(".w9-win.top .t-keys", (e) => getComputedStyle(e).display === "none"));
  await shot(page, "desktop");

  console.log("── 企画 → アプリ・ビルド一式・論文 (画面)");
  const frameOf = async (title) => { const h = await page.waitForSelector('iframe.w9-frame[title="' + title + '"]'); const f = await h.contentFrame(); await f.waitForLoadState("load"); return f; };
  const backToTerm = async () => { await page.locator(".w9-win .t-scr").last().click({ position: { x: 20, y: 10 } }); };
  await page.keyboard.type("clear; bada-gpt make 家計簿アプリ。項目: 日付:date, 品目, 金額:number"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector(".w9-win.top .t-out").innerText.indexOf("zip ~/kikaku/kakeibo") >= 0, null, { timeout: 15000 });
  ok("bada-gpt make が手順を開示して一式を書く", /⑤ 検証  \d+ \/ \d+ 項目に合格/.test(await topText(page)) && (await topText(page)).indexOf("cordova/config.xml (APK)") >= 0, (await topText(page)).slice(-400));
  await shot(page, "kikaku-make");
  await page.keyboard.type("open kikaku/kakeibo"); await page.keyboard.press("Enter");
  const af = await frameOf("index.html");
  await af.fill("#i_f1", "2026-12-03"); await af.fill("#i_f2", "本"); await af.fill("#i_f3", "1800"); await af.click("button[type=submit]");
  await af.fill("#i_f2", "茶"); await af.fill("#i_f3", "200"); await af.click("button[type=submit]");
  ok("作ったアプリが窓の中で動く (2 件、合計 2000)", /2 件/.test(await af.textContent("#cnt")) && /金額 の合計 2000/.test(await af.textContent("#cnt")), await af.textContent("#cnt"));
  await af.fill("#q", "茶"); ok("作ったアプリの検索が効く", /1 件 \(全 2 件\)/.test(await af.textContent("#cnt")), await af.textContent("#cnt"));
  await shot(page, "kikaku-app");
  await backToTerm();
  await page.keyboard.type("open kikaku/kakeibo/paper.html"); await page.keyboard.press("Enter");
  const pf = await frameOf("paper.html");
  ok("論文が窓で開く (題・概要・検査の表)", /家計簿:/.test(await pf.textContent("h1")) && (await pf.$$("table")).length >= 3 && /概要/.test(await pf.textContent("main")));
  await shot(page, "kikaku-paper");
  await backToTerm();
  const [dl] = await Promise.all([page.waitForEvent("download"), (async () => { await page.keyboard.type("zip kikaku/kakeibo"); await page.keyboard.press("Enter"); })()]);
  const zb = require("fs").readFileSync(await dl.path());
  ok("zip で一式が保存される (kakeibo.zip)", dl.suggestedFilename() === "kakeibo.zip" && zb.slice(0, 4).toString("hex") === "504b0304" && zb.includes(Buffer.from(".github/workflows/build.yml")), dl.suggestedFilename());
  await page.keyboard.type("bada-claude make 「橋の実験」機械どうしが文字なしで交信する && open kikaku/hashi"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelectorAll("iframe.w9-frame").length >= 3, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  let bridge = null;
  for (const f of page.frames()){ if (f !== page.mainFrame() && await f.$(".part-link")) bridge = f; }
  ok("bada-claude make (橋) の交信アプリが窓で開く", !!bridge);
  if (bridge){
    await bridge.locator(".part-link button").first().click();
    await bridge.waitForFunction(() => /橋ができました/.test(document.querySelector(".part-link .note").textContent), null, { timeout: 30000 });
    await bridge.getByRole("button", { name: "橋で送る", exact: true }).click();
    ok("交信アプリ: 橋を訓練し、考え 101 を橋で渡すと受け手が 101 を読む", (await bridge.locator(".part-link .big").textContent()) === "101" && /橋 1 \/ 1/.test(await bridge.locator(".part-link").textContent()), await bridge.locator(".part-link .note").textContent());
  }
  await shot(page, "kikaku-bridge");
  await ctx.close();

  console.log("── 要望どおりに組み立てたアプリ (全部の部品を画面で動かす)");
  {
    const fs = require("fs"), os = require("os"), vm = require("vm");
    const { parts, hashiEngine, rtSource } = require("./build.js"), K = require("../src/kikaku.js");
    const sb = {}; vm.createContext(sb); vm.runInContext(parts().engines, sb);
    const d = new Date(), today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const md = ["# 企画書: 全部入り", "名前: 全部入り", "種類: compose", "英名: zenbu", "",
      "## 画面: 家計", "- 記録: 日付:date, 品目, 金額:number, 済み:bool", "- 集計: 金額 を 月 ごと", "- グラフ: 金額 を 品目 ごと", "- カレンダー: 日付",
      "## 画面: 計算", "- 計算「BMI」: 身長(cm), 体重(kg) => BMI = round(体重 / (身長/100)^2, 1) ; 判定 = if(BMI < 25, \"普通\", \"肥満\")", "- 電卓",
      "## 画面: 時間", "- タイマー: 2秒, 1分", "- ストップウォッチ",
      "## 画面: 数", "- カウンター: 来客, 電話", "- チェックリスト: 筆箱, ノート", "- メモ",
      "## 画面: 学ぶ", "- クイズ:", "  - 1 + 1 は? | 2 | 3 | 11", "  - 日本の首都は? | 東京", "- カード: apple | りんご ; book | 本", "- サイコロ: 6", "- 説明: おわり", "- 橋", ""].join("\n");
    const made = K.kkMake(K.kkReadPlan(md), K.KK_VOICES.gpt, { hashi: sb.W9_HASHI, hashiSrc: hashiEngine(), rtSrc: rtSource() });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "w9km-")), file = path.join(dir, "index.html"); fs.writeFileSync(file, made.files["www/index.html"]);
    ok("生成時の検査がすべて合格", made.facts.passed === made.facts.checks.length, made.facts.checks.filter((c) => !c.ok));
    ctx = await browser.newContext({ viewport: { width: 800, height: 1280 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    page = await ctx.newPage(); const kerr = []; page.on("pageerror", (e) => kerr.push(e.message));
    await page.goto("file://" + file);
    const tab = async (i) => { await page.locator(".tabs button").nth(i).click(); };
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    ok("画面が 5 枚のタブになり、最初の 1 枚だけが出ている", (await page.locator(".tabs button").allTextContents()).join() === "家計,計算,時間,数,学ぶ" && (await page.$$eval(".pane", (e) => e.map((x) => x.hidden).join())) === "false,true,true,true,true");
    const rec = page.locator(".part-record");
    const addRec = async (date, item, yen) => { await rec.locator("input[type=date]").fill(date); await rec.locator("input[type=text]").fill(item); await rec.locator("input[type=number]").fill(yen); await rec.locator("button[type=submit]").click(); };
    await addRec(today, "本", "1800"); await addRec(today, "茶", "200"); await addRec("2020-01-05", "本", "500");
    ok("記録: 3 件、合計 2500", /^3 件 ・ 金額 の合計 2500/.test(await rec.locator(".cnt").textContent()), await rec.locator(".cnt").textContent());
    ok("集計: 月ごとの表と合計の行", (await page.locator(".part-agg tbody tr").allTextContents()).join("|") === "2020-015001|" + today.slice(0, 7) + "20002|合計25003", (await page.locator(".part-agg tbody tr").allTextContents()).join("|"));
    ok("グラフ: 品目ごとの棒 (本 2300、茶 200)", (await page.locator(".part-chart .chart").getAttribute("aria-label")) === "本 2300、茶 200" && (await page.$$eval(".part-chart .bar-fill", (e) => e.map((x) => Math.round(parseFloat(x.style.width))).join())) === "100,9");
    ok("カレンダー: 今日の枠に 2 件", (await page.locator(".part-cal .d.today small").textContent()) === "2 件");
    await page.locator(".part-cal .d.today").click();
    ok("カレンダー: 日を押すとその日の記録が出る", (await page.locator(".part-cal .day-list .item").allTextContents()).join("|") === "品目 本 ・ 金額 1800|品目 茶 ・ 金額 200", await page.locator(".part-cal .day-list").textContent());
    await rec.locator("button.del").first().click();
    ok("記録を消すと、集計・グラフ・カレンダーも変わる", /合計7002$/.test((await page.locator(".part-agg tbody tr").allTextContents()).join("")) && (await page.locator(".part-cal .d.today small").textContent()) === "1 件");
    await shot(page, "compose-kakei");
    await tab(1);
    const calc = page.locator(".part-calc");
    ok("計算: 入力が空のあいだは —", (await calc.locator(".out strong").allTextContents()).join() === "—,—");
    await calc.locator("input").nth(0).fill("170"); await calc.locator("input").nth(1).fill("65");
    ok("計算: 170cm・65kg → BMI 22.5・普通", (await calc.locator(".out strong").allTextContents()).join() === "22.5,普通", await calc.locator(".outs").textContent());
    await calc.locator("input").nth(1).fill("80"); ok("計算: 打ち直すとすぐ変わる (27.7・肥満)", (await calc.locator(".out strong").allTextContents()).join() === "27.7,肥満");
    await page.locator(".part-dentaku input").fill("(1200 + 800) × 1.1"); await page.locator(".part-dentaku input").press("Enter");
    ok("電卓: (1200 + 800) × 1.1 = 2200", (await page.locator(".part-dentaku .big").textContent()) === "2200" && /= 2200$/.test(await page.locator(".part-dentaku .hist .item").first().textContent()));
    await page.locator(".part-dentaku input").fill("alert(1)"); await page.locator(".part-dentaku input").press("Enter");
    ok("電卓: 式でないものは実行せず、誤りを言う", /関数「alert」はありません/.test(await page.locator(".part-dentaku .big").textContent()));
    await shot(page, "compose-keisan");
    await tab(2);
    const tm = page.locator(".part-timer");
    ok("タイマー: 最初の時間 00:02", (await tm.locator(".clock").textContent()) === "00:02");
    await tm.getByText("始める").click(); await page.waitForFunction(() => /時間です/.test(document.querySelector(".part-timer .note").textContent), null, { timeout: 6000 });
    ok("タイマー: 数え終わると 00:00 と「時間です」", (await tm.locator(".clock").textContent()) === "00:00");
    await tm.getByText("01:00").click(); ok("タイマー: 別の時間に切り替える", (await tm.locator(".clock").textContent()) === "01:00");
    const sw = page.locator(".part-stopwatch"); await sw.getByText("始める").click(); await page.waitForTimeout(450); await sw.getByText("ラップ").click(); await sw.getByText("止める").click();
    ok("ストップウォッチ: 計って止め、ラップが残る", /^00:00\.[4-9]$/.test(await sw.locator(".clock").textContent()) && (await sw.locator(".hist .item").count()) === 1, await sw.locator(".clock").textContent());
    await tab(3);
    const cn = page.locator(".part-counter .count").first(); await cn.locator("button").nth(1).click(); await cn.locator("button").nth(1).click(); await cn.locator("button").nth(1).click(); await cn.locator("button").nth(0).click();
    await page.locator(".part-check input").first().check(); await page.locator(".part-memo textarea").fill("牛乳を買う");
    ok("カウンター (＋3 −1 = 2) とチェックリスト (1 / 2)", (await cn.locator("strong").textContent()) === "2" && /^1 \/ 2/.test(await page.locator(".part-check .cnt").textContent()));
    await page.reload();
    ok("閉じて開き直しても残る (開いていた画面・数・印・メモ・記録)", (await page.$$eval(".pane", (e) => e.map((x) => x.hidden).join())) === "true,true,true,false,true" && (await page.locator(".part-counter .count strong").first().textContent()) === "2" && (await page.locator(".part-check input").first().isChecked()) && (await page.locator(".part-memo textarea").inputValue()) === "牛乳を買う" && (await page.$$eval(".part-record tbody tr", (e) => e.length)) === 2);
    await shot(page, "compose-kazu");
    await tab(4);
    const qz = page.locator(".part-quiz");
    for (let i = 0; i < 2; i++){
      const q = await qz.locator(".q").textContent();
      if (/首都/.test(q)){ await qz.locator("input[type=text]").fill("東京"); await qz.getByText("答える").click(); } else await qz.locator(".choice", { hasText: /^2$/ }).click();
      await qz.locator("button:not(.sub):not([hidden])").last().click();
    }
    ok("クイズ: 選択式と記述式に答えて 2 / 2 問 正解", /2 \/ 2 問 正解/.test(await qz.locator(".big").textContent()), await qz.textContent());
    await qz.getByText("もう一度").click(); const q2 = await qz.locator(".q").textContent();
    if (/首都/.test(q2)){ await qz.locator("input[type=text]").fill("大阪"); await qz.getByText("答える").click(); } else await qz.locator(".choice", { hasText: /^3$/ }).click();
    ok("クイズ: まちがえると正解を教える", /ちがいます。正解は「(東京|2)」/.test(await qz.locator(".note").textContent()), await qz.locator(".note").textContent());
    const fc = page.locator(".part-card .flash"); const front = await fc.textContent(); await fc.click();
    ok("カード: 押すと裏が出る", front === "apple" && (await fc.textContent()) === "りんご");
    await page.locator(".part-lot").getByText("振る").click();
    ok("サイコロ: 1〜6 が出る", /^[1-6]$/.test(await page.locator(".part-lot .big").textContent()));
    await page.locator(".part-bridge button").first().click();
    await page.waitForFunction(() => document.querySelector(".part-bridge pre").textContent.indexOf("task bv") >= 0, null, { timeout: 30000 });
    ok("橋: 部品として入れても橋が思考を渡す", /橋 (0\.9\d+|1\.000)\s+\(当て推量/.test(await page.locator(".part-bridge pre").textContent()));
    await shot(page, "compose-manabu");
    ok("組み立てたアプリに実行時の誤りが無い", kerr.length === 0, kerr);
    await ctx.close();
    ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    page = await ctx.newPage(); await page.goto("file://" + file);
    let wide = [];
    for (let i = 0; i < 5; i++){ await page.locator(".tabs button").nth(i).click(); if (!(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))) wide.push(i); }
    ok("小さい画面 (360×740) でも、どの画面も横にはみ出さない", wide.length === 0, wide);
    await shot(page, "compose-small");
    await ctx.close();
    /* 仕組みを説明して作った交信アプリ: 二台の端末 (別々のブラウザ環境) の間で、波束のファイルで考えを渡す */
    {
      const text = "「モスティク」テキストを介さずにコンピューター同士で交信するアプリ。機械 Alice と機械 Bob はそれぞれ3量子ビットで種は 5 と 9。橋は6層。較正は24個の刺激で、300歩訓練する。考え 110 を Alice から Bob へ橋で渡す。";
      const mm = K.kkMake(K.kkReadPlan(K.kkPlanMd(K.kkParse(text), K.KK_VOICES.claude)), K.KK_VOICES.claude, { hashi: sb.W9_HASHI, hashiSrc: hashiEngine(), rtSrc: rtSource() });
      const mf = path.join(dir, "mostik.html"); fs.writeFileSync(mf, mm.files["www/index.html"]);
      const open = async () => { const c = await browser.newContext({ viewport: { width: 800, height: 1280 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, acceptDownloads: true }); const pg = await c.newPage(); const er = []; pg.on("pageerror", (e) => er.push(e.message)); await pg.goto("file://" + mf); await pg.locator(".part-link button").first().click(); await pg.waitForFunction(() => /橋ができました/.test(document.querySelector(".part-link .note").textContent), null, { timeout: 30000 }); return { c, pg, er }; };
      const one = await open(), L = one.pg.locator(".part-link");
      ok("交信アプリ: 説明どおりの二台 (Alice・Bob) と、橋・文字の忠実度が出る", /機械 Alice/.test(await L.textContent()) && /機械 Bob/.test(await L.textContent()) && (await L.locator(".chart").first().locator(".v").allTextContents()).map(Number).every((v, i) => i === 0 ? v > 0.95 : v < 0.4), await L.locator(".chart").first().textContent());
      ok("交信アプリ: 最初の考えは説明に書いた 110", (await L.locator("input[type=text]").inputValue()) === "110");
      for (const s3 of ["110", "011", "101", "000"]){ await L.locator("input[type=text]").fill(s3); await L.getByRole("button", { name: "考えを刻む", exact: true }).click(); await L.getByRole("button", { name: "橋で送る", exact: true }).click(); }
      ok("橋で送る: 4 つの考えがどれも届く (橋 4 / 4)", /橋 4 \/ 4/.test(await L.locator(".cnt", { hasText: "当たった回数" }).textContent()), await L.locator(".cnt", { hasText: "当たった回数" }).textContent());
      for (let i = 0; i < 12; i++){ await L.locator("input[type=text]").fill("110"); await L.getByRole("button", { name: "文字で送る", exact: true }).click(); }
      const tm = (await L.locator(".cnt", { hasText: "当たった回数" }).textContent()).match(/文字 (\d+) \/ 12/);
      ok("文字で送る: 観測して単語にするので、ほとんど届かない (12 回中 6 回以下)", tm && +tm[1] <= 6, await L.locator(".cnt", { hasText: "当たった回数" }).textContent());
      await L.locator("input[type=text]").fill("12"); await L.getByRole("button", { name: "考えを刻む", exact: true }).click();
      ok("0 と 1 でない考えは断る", /0 と 1 を 3 個/.test(await L.locator(".note").textContent()));
      await L.locator("input[type=text]").fill("011");
      const [wd] = await Promise.all([one.pg.waitForEvent("download"), L.getByRole("button", { name: "波束を書き出す", exact: true }).click()]);
      const wb = fs.readFileSync(await wd.path());
      ok("波束を書き出す: 144 バイトの数値だけのファイル (魔法数 BADA0B1D、考えの文字列は入っていない)", wd.suggestedFilename() === "hashi.badawave" && wb.length === 144 && wb.readUInt32LE(0) === 0xBADA0B1D && wb.indexOf("011") < 0, [wd.suggestedFilename(), wb.length]);
      const wf = path.join(dir, "thought.badawave"); fs.writeFileSync(wf, wb);
      const two = await open(), R = two.pg.locator(".part-link");
      await R.locator("input[aria-label='波束のファイル']").setInputFiles(wf);
      await two.pg.waitForFunction(() => /波束を受け取りました/.test(document.querySelector(".part-link .note").textContent));
      await R.getByRole("button", { name: "橋で送る", exact: true }).click();
      ok("別の端末で波束を読み込み、橋で渡すと、送り手の考え 011 を受け手が読む", (await R.locator(".big").textContent()) === "011", await R.locator(".note").textContent());
      const junk = path.join(dir, "junk.badawave"); const jb = Buffer.from(wb); jb[30] ^= 255; fs.writeFileSync(junk, jb);
      await R.locator("input[aria-label='波束のファイル']").setInputFiles(junk); await two.pg.waitForFunction(() => /波束を読めません/.test(document.querySelector(".part-link .note").textContent));
      ok("壊れた波束は検査和で弾く", /検査和不一致/.test(await R.locator(".note").textContent()));
      /* 文章を思念波で: この端末の中で → WAV で別の端末へ */
      await L.locator("textarea[aria-label='渡す文章']").fill("明日の朝、橋で会おう");
      await L.getByRole("button", { name: "思念波で送る", exact: true }).click();
      ok("思念波で送る: 文章がそのまま受け手に届く", (await L.locator(".got").textContent()) === "明日の朝、橋で会おう" && /文字も 0\/1 の符号も渡していません。 受け手は同じ文章を読みました ✓/.test(await L.locator(".wnote").textContent()), await L.locator(".wnote").textContent());
      ok("思念波の波形が描かれる", await L.locator("canvas.wave").evaluate((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n > 500; }));
      await L.getByRole("button", { name: "文字の回線で送る (比べる)", exact: true }).click();
      ok("文字の回線で送ると、同じ文章は届かない", (await L.locator(".got").textContent()) !== "明日の朝、橋で会おう", await L.locator(".got").textContent());
      const [sd] = await Promise.all([one.pg.waitForEvent("download"), L.getByRole("button", { name: "思念波を書き出す", exact: true }).click()]);
      const sb2 = fs.readFileSync(await sd.path()), sw = path.join(dir, "shinenha.wav"); fs.writeFileSync(sw, sb2);
      ok("思念波を書き出す: 波形のファイル (WAV) で、文章の文字列は入っていない", sd.suggestedFilename() === "hashi-shinenha.wav" && sb2.slice(0, 4).toString() === "RIFF" && sb2.indexOf(Buffer.from("明日の朝")) < 0 && sb2.length === 44 + 2 * 128 * 80 * 3, [sd.suggestedFilename(), sb2.length]);
      await R.locator("input[aria-label='思念波のファイル']").setInputFiles(sw);
      await two.pg.waitForFunction(() => document.querySelector(".part-link .got").textContent !== "—", null, { timeout: 15000 });
      ok("別の端末で思念波を読み込むと、送り手の文章を受け手が読む", (await R.locator(".got").textContent()) === "明日の朝、橋で会おう", await R.locator(".wnote").textContent());
      await R.locator("input[aria-label='思念波のファイル']").setInputFiles(wf);
      await two.pg.waitForFunction(() => /WAV\) ではありません/.test(document.querySelector(".part-link").textContent), null, { timeout: 5000 });
      ok("思念波でないファイルは断る", true);
      /* 同じ端末の別の窓へ: 同じ環境の 2 ページで BroadcastChannel */
      const pg2 = await one.c.newPage(); await pg2.goto("file://" + mf); await pg2.locator(".part-link button").first().click(); await pg2.waitForFunction(() => /橋ができました/.test(document.querySelector(".part-link .note").textContent), null, { timeout: 30000 });
      await L.locator("input[type=text]").fill("100"); await L.getByRole("button", { name: "別の窓へ送る", exact: true }).click();
      const live = await pg2.waitForFunction(() => /別の窓から波束を受け取りました/.test(document.querySelector(".part-link .note").textContent), null, { timeout: 5000 }).then(() => true, () => false);
      if (live){ await pg2.locator(".part-link").getByRole("button", { name: "橋で送る", exact: true }).click(); ok("別の窓へ送る: 開いている別の窓に波束が届き、橋で渡すと 100 を読む", (await pg2.locator(".part-link .big").textContent()) === "100"); }
      else ok("別の窓へ送る: この環境では窓どうしの回線が無く、その旨を言う", /使えません|送りました/.test(await L.locator(".note").textContent()), await L.locator(".note").textContent());
      /* 空中: 送り手がスピーカーへ出した音を録り、別の環境の (偽の) マイクへ流す */
      await one.pg.evaluate(() => { const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function(){ window.__air = { rate: this.buffer.sampleRate, w: Array.from(this.buffer.getChannelData(0)) }; return st.apply(this, arguments); }; });
      await L.locator("textarea[aria-label='渡す文章']").fill("明日の朝、橋で会おう");
      await L.getByRole("button", { name: "スピーカーで流す (空中へ)", exact: true }).click();
      const air = await one.pg.evaluate(() => window.__air);
      ok("スピーカーで流す: 合図と基準の波つきの音を出す (文章のかけら 80 × 3 回 + 基準 2 波 + 終わりの合図 1 波)", !!air && /スピーカーで流しています/.test(await L.locator(".wnote").textContent()) && Math.abs(air.w.length / air.rate - (0.4 + 243 * 0.048 + 0.3)) < 0.01 && air.w.reduce((m, x) => Math.max(m, Math.abs(x)), 0) < 0.95, air && [air.rate, air.w.length]);
      if (air){
        /* 空気の代わり: 前後の無音、小さめの音量、弱い雑音。16 ビットの WAV にして偽のマイクの入力にする */
        const pre = Math.round(1.5 * air.rate), post = Math.round(2.5 * air.rate), pcm = Buffer.alloc(44 + 2 * (pre + air.w.length + post)); let sd = 12345;
        pcm.write("RIFF", 0); pcm.writeUInt32LE(pcm.length - 8, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(air.rate, 24); pcm.writeUInt32LE(air.rate * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(pcm.length - 44, 40);
        for (let i = 0; i < pre + air.w.length + post; i++){ sd = (sd * 1664525 + 1013904223) >>> 0; const x = 0.4 * (air.w[i - pre] || 0) + 0.003 * (sd / 4294967296 - 0.5); pcm.writeInt16LE(Math.round(x * 32767), 44 + 2 * i); }
        const mw = path.join(dir, "air.wav"); fs.writeFileSync(mw, pcm);
        /* 録音は実時間で進むので、機械が混んでいると音が途切れることがある。そのときアプリは「途切れた」と言うので、利用者と同じく流し直す (6 回まで。偽のマイクは 10 ms 単位で音を落とすことがあり、そのときは終わりの合図が合わない) */
        let b2, pm, er2, heard = false, tries = [];
        for (let t = 0; t < 6 && !heard; t++){
          if (b2) await b2.close();
          b2 = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=" + mw + "%noloop"] });
          const c2 = await b2.newContext({ viewport: { width: 800, height: 1280 }, permissions: ["microphone"] }); pm = await c2.newPage(); er2 = []; pm.on("pageerror", (e) => er2.push(e.message));
          await pm.goto("file://" + mf); await pm.locator(".part-link button").first().click(); await pm.waitForFunction(() => /橋ができました/.test(document.querySelector(".part-link .note").textContent), null, { timeout: 30000 });
          await pm.locator(".part-link").getByRole("button", { name: "マイクで聞く", exact: true }).click();
          await pm.waitForFunction(() => /空中から思念波|誤りがあります|使えません|途切れたか|途中で切れました/.test(document.querySelector(".part-link .wnote").textContent), null, { timeout: 60000 }).catch(() => {});
          const note = await pm.locator(".part-link .wnote").textContent(); tries.push(note); heard = /空中から思念波/.test(note);
        }
        if (tries.length > 1) console.log("    (録音が途切れて流し直した: " + (tries.length - 1) + " 回 — " + tries[0].slice(0, 90) + ")");
        ok("マイクで聞く: 読み違いを成功と言わない (途切れたときは、途切れたと言う)", tries.slice(0, -1).every((n) => /途切れたか|途中で切れました|誤りがあります/.test(n)), tries);
        ok("マイクで聞く: 別の端末がマイクの音から思念波を取り出し、流し終わると自動で読んで、送り手の文章を受け手が読む", heard && (await pm.locator(".part-link .got").textContent()) === "明日の朝、橋で会おう" && /240 波/.test(await pm.locator(".part-link .wnote").textContent()) && er2.length === 0, [await pm.locator(".part-link .wnote").textContent(), er2]);
        await b2.close();
        /* 合図の無い音 (無音) を聞いたときは、読めないと言う */
        const b3 = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=" + path.join(dir, "shinenha.wav") + "%noloop"] });
        const c3 = await b3.newContext({ permissions: ["microphone"] }), pn = await c3.newPage(); await pn.goto("file://" + mf); await pn.locator(".part-link button").first().click(); await pn.waitForFunction(() => /橋ができました/.test(document.querySelector(".part-link .note").textContent), null, { timeout: 30000 });
        await pn.locator(".part-link").getByRole("button", { name: "マイクで聞く", exact: true }).click(); await pn.waitForTimeout(1500); await pn.locator(".part-link").getByRole("button", { name: "聞き終わる", exact: true }).click();
        await pn.waitForFunction(() => /誤りがあります|空中から思念波/.test(document.querySelector(".part-link .wnote").textContent), null, { timeout: 20000 }).catch(() => {});
        ok("マイクで聞く: 合図の無い音は読まず、聞き取れなかったと言う", /始まりの合図が聞き取れませんでした|途中で切れています/.test(await pn.locator(".part-link .wnote").textContent()), await pn.locator(".part-link .wnote").textContent());
        await b3.close();
      }
      await one.pg.locator(".tabs button").nth(1).click();
      ok("仕組みの画面に、読み取った仕組みの説明が載る", /種 5・9/.test(await one.pg.locator(".part-text").textContent()) && /6 層/.test(await one.pg.locator(".part-text").textContent()));
      await one.pg.locator(".tabs button").nth(0).click(); await shot(one.pg, "compose-mostik");
      ok("交信アプリに実行時の誤りが無い", one.er.length === 0 && two.er.length === 0, one.er.concat(two.er));
      await one.c.close(); await two.c.close();
    }
    /* Bada w9 の中で: 企画文 → 作る → 窓で開く */
    ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await ctx.newPage(); await page.goto(URL_); await page.waitForTimeout(600);
    await page.keyboard.type("clear; bada-gpt make 体重を記録してグラフで見たい。BMIも計算したい。ログインもほしい && open kikaku/karada"); await page.keyboard.press("Enter");
    const kh = await page.waitForSelector('iframe.w9-frame[title="index.html"]', { timeout: 20000 }); const kf = await kh.contentFrame(); await kf.waitForLoadState("load");
    ok("bada-gpt make: 要望を画面に直し、作れない要望を知らせる", /［体の記録］記録 ［グラフ］グラフ ［BMI］計算/.test(await page.$$eval(".w9-win .t-out", (e) => e.map((x) => x.innerText).join("\n"))) && /✗ ログイン・利用者の認証/.test(await page.$$eval(".w9-win .t-out", (e) => e.map((x) => x.innerText).join("\n"))), (await page.$$eval(".w9-win .t-out", (e) => e.map((x) => x.innerText).join("\n"))).slice(-500));
    ok("できたアプリが窓で開き、タブが要望どおり", (await kf.locator(".tabs button").allTextContents()).join() === "体の記録,グラフ,BMI");
    await shot(page, "compose-in-w9");
    await ctx.close();
    /* 投稿の窓: PDF とソースコードを選ぶ → 参考文献の棚に保存 → 要望を書く → 会議 → アプリが窓で開く */
    ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await ctx.newPage(); const perr = []; page.on("pageerror", (e) => perr.push(e.message)); await page.goto(URL_); await page.waitForTimeout(600);
    await page.keyboard.type("toukou"); await page.keyboard.press("Enter");
    const post = page.locator(".w9-post"); await post.waitFor();
    const fx = (n) => path.join(__dirname, "fixtures", n), reqIn = post.locator("input[aria-label='要望']");
    await post.locator("input[aria-label='参考文献のファイル']").setInputFiles([fx("report-karada.pdf"), fx("ryokin.js")]);
    await page.waitForFunction(() => document.querySelectorAll(".w9-post-row").length === 2, null, { timeout: 20000 });
    const rows = await post.locator(".w9-post-row").allTextContents(), pnote = await post.locator(".w9-post-note").textContent();
    ok("投稿の窓: PDF とソースコードを選ぶと、参考文献の棚に保存される (PDF は文字を取り出す)", /\[1\] 体格と運動の記録に関するレポート.*report-karada\.pdf ・ PDF 1 ページ ・ \d+ 文字/.test(rows[0]) && /\[2\] ryokin\.js.*ソースコード/.test(rows[1]) && /PDF 1 ページ\) を保存しました/.test(pnote) && /BMI = 体重/.test(await page.evaluate(() => W9.fs.read("/home/bada/bunken/1-report-karada.pdf.txt"))), [rows, pnote]);
    ok("投稿の窓: 資料を保存しても、要望の欄には何も入らない", (await reqIn.inputValue()) === "" && (await post.locator("textarea[aria-label='貼り付ける資料の本文']").inputValue()) === "");
    await post.locator("summary").click(); await post.locator("input[aria-label='貼り付ける資料の名前']").fill("memo.md"); await post.locator("textarea[aria-label='貼り付ける資料の本文']").fill("# 走る速さのメモ\n速さ = 道のり / 時間 で求める。");
    await post.getByRole("button", { name: "棚に保存" }).click(); await page.waitForFunction(() => document.querySelectorAll(".w9-post-row").length === 3);
    await post.getByRole("button", { name: "走る速さのメモ を棚から消す" }).click(); await page.waitForFunction(() => document.querySelectorAll(".w9-post-row").length === 2);
    ok("投稿の窓: 貼り付けた資料も棚に保存でき、棚から消せる", (await reqIn.inputValue()) === "" && !(await page.evaluate(() => W9.fs.isFile("/home/bada/bunken/3-memo.md"))));
    await post.locator(".w9-post-row input[type=checkbox]").nth(1).uncheck();
    await reqIn.fill("BMIを計算して、体重を記録してグラフで見たい");
    await post.getByRole("button", { name: "会議して作る" }).click();
    await page.waitForFunction(() => /一式を保存/.test(Array.from(document.querySelectorAll(".w9-win .t-out")).map((x) => x.innerText).join("\n")), null, { timeout: 30000 });
    const kout = await page.$$eval(".w9-win .t-out", (e) => e.map((x) => x.innerText).join("\n")), kplan = await page.evaluate(() => W9.fs.read("/home/bada/kikaku/karada/plan.md"));
    ok("投稿 → 会議: 印を付けた PDF だけを読み、発言と採用・見送りが端末に出る", /参考文献 1 件 \(棚から\)/.test(kout) && /\[1\] 体格と運動の記録に関するレポート \(report-karada\.pdf\) — PDF 1 ページ/.test(kout) && /司会/.test(kout) && /✓ 計算 \[採用\]/.test(kout) && /− クイズ \[見送り\]/.test(kout) && !/ryokin/.test(kout) && perr.length === 0, [kout.slice(-1500), perr]);
    ok("企画書: 要望の欄は要望の文だけ、PDF は参考文献の節に入る", /^目的: BMIを計算して、体重を記録してグラフで見たい$/m.test(kplan) && kplan.split("## 企画の原文")[1].split("## ")[0].trim() === "BMIを計算して、体重を記録してグラフで見たい" && /## 参考文献\n[\s\S]*- \[1\] 体格と運動の記録に関するレポート \(report-karada\.pdf\) — PDF 1 ページ/.test(kplan) && /## 参考文献/.test(await page.evaluate(() => W9.fs.read("/home/bada/kikaku/karada/paper.md"))), kplan.slice(0, 300));
    await page.keyboard.type("open kikaku/karada"); await page.keyboard.press("Enter");
    const ph = await page.waitForSelector('iframe.w9-frame[title="index.html"]', { timeout: 20000 }); const pf = await ph.contentFrame(); await pf.waitForLoadState("load");
    const tabs = await pf.locator(".tabs button").allTextContents(); await pf.locator(".tabs button").nth(tabs.indexOf("計算")).click();
    const ins = pf.locator(".part-calc input"); await ins.nth(0).fill("65"); await ins.nth(1).fill("170");
    ok("会議で作ったアプリ: PDF の式 BMI = 体重 / (身長/100)^2 で計算する (65 kg・170 cm → 22.49…)", tabs.indexOf("計算") >= 0 && /22\.49/.test(await pf.locator(".part-calc").textContent()), [tabs, await pf.locator(".part-calc").textContent()]);
    await shot(page, "kaigi-in-w9");
    /* 資料を引く部品: 棚の PDF の文字をアプリの中に持ち、言葉で探す */
    {
      const had = await page.evaluate(() => { W9.fs.rm("/home/bada/kikaku/karada", true); return W9.fs.list("/home/bada/kikaku"); }); /* 同じ名前の企画があると作らないので、前のを消しておく */
      await reqIn.fill("体重を記録して、資料を言葉で探したい"); await post.getByRole("button", { name: "会議して作る" }).click();
      await page.waitForFunction((h) => W9.fs.list("/home/bada/kikaku").some((d) => h.indexOf(d) < 0 && W9.fs.isFile("/home/bada/kikaku/" + d + "/paper.md")), had, { timeout: 30000 });
      const nd = await page.evaluate((h) => W9.fs.list("/home/bada/kikaku").filter((d) => h.indexOf(d) < 0)[0], had);
      await page.keyboard.type("open kikaku/" + nd); await page.keyboard.press("Enter");
      const dh = await page.waitForSelector('iframe.w9-frame[title="index.html"] >> nth=1', { timeout: 30000, state: "attached" }); const df = await dh.contentFrame(); await df.waitForLoadState("load");
      const dt = await df.locator(".tabs button").allTextContents(); await df.locator(".tabs button").nth(dt.indexOf("資料を引く")).click();
      await df.locator(".part-doc input[type=search]").fill("標準体重 肥満度");
      const hits = await df.locator(".part-doc .doc-hit").allTextContents(), st1 = await df.locator(".part-doc [role=status]").textContent();
      await df.locator(".part-doc input[type=search]").fill("ぶどう"); const st2 = await df.locator(".part-doc [role=status]").textContent();
      ok("資料を引く: PDF から取り出した文字を言葉で探せる (どれも含む行だけ。無い言葉は見つからない)", dt.indexOf("資料を引く") >= 0 && hits.length >= 1 && hits.every((x) => /標準体重/.test(x) && /肥満度/.test(x)) && /行に見つかりました/.test(st1) && st2 === "見つかりません", [dt, hits, st1, st2]);
      await shot(page, "shiryo-in-w9");
    }
    /* 外部の AI に書いてもらう — api.anthropic.com への通信は、ここで受け止めて模擬の返事を返す (本物へは出さない) */
    {
      const reply = fs.readFileSync(fx("ai-reply.txt"), "utf8"), seen = [];
      const sseOf = (text) => ["event: message_start", "data: " + JSON.stringify({ type: "message_start", message: { model: "claude-opus-5-5", usage: { input_tokens: 111 } } }), ""].concat(text.match(/[\s\S]{1,500}/g).map((c) => "data: " + JSON.stringify({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: c } }))).concat(["data: " + JSON.stringify({ type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 222 } }), ""]).join("\n");
      const roleOf = (b) => { const sy = b ? JSON.parse(b).system : ""; return /あなたはプランナーです/.test(sy) ? "プランナー" : /あなたは企画の担当です/.test(sy) ? "企画" : /あなたは予見の担当です/.test(sy) ? "予見" : /あなたはエンジニアです/.test(sy) ? "エンジニア" : /あなたは検査の担当です/.test(sy) ? "検査" : b && /<problems>/.test(JSON.parse(b).messages[0].content) ? "直し" : "生成"; };
      const body = ["event: message_start", "data: " + JSON.stringify({ type: "message_start", message: { model: "claude-opus-5-5", usage: { input_tokens: 111 } } }), ""].concat(reply.match(/[\s\S]{1,500}/g).map((c) => "data: " + JSON.stringify({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: c } }))).concat(["data: " + JSON.stringify({ type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 222 } }), ""]).join("\n");
      await ctx.route("https://api.anthropic.com/**", (route) => { const q = route.request(); seen.push({ url: q.url(), method: q.method(), headers: q.headers(), body: q.postData() }); const k = roleOf(q.postData()); route.fulfill({ status: 200, headers: { "content-type": "text/event-stream", "access-control-allow-origin": "*" }, body: k === "直し" ? body : k === "生成" ? sseOf(reply.replace("draw();\n</script>", "draw(); nai();\n</script>")) : k === "検査" ? sseOf("判定: 合格\n未確認: 保存") : sseOf("【" + k + "の発言】来客を数える案です。") }); });
      await post.locator(".w9-win-title, .w9-post-h").first().click().catch(() => {});
      const goB = post.locator(".w9-post-bar button");
      const before = await goB.textContent(); await post.locator("input[aria-label='外部の AI に書いてもらう']").check();
      ok("投稿の窓: 外部の AI を選ぶと、送り先と利用料の説明とキーの欄が出て、ボタンの名前が変わる", before === "会議して作る" && (await goB.textContent()) === "外部の AI に送って作る" && /api\.anthropic\.com に送られ、キーの持ち主に利用料がかかります/.test(await post.locator(".w9-post-aimore").textContent()) && await post.locator("input[aria-label='Anthropic API キー']").isVisible(), [before, await goB.textContent()]);
      await reqIn.fill("来客を数えるアプリ"); await goB.click();
      ok("投稿の窓: キーを入れずに押しても、何も送らない", /API キーを入れてください/.test(await post.locator(".w9-post-note").textContent()) && seen.length === 0, seen.length);
      await post.locator("input[aria-label='Anthropic API キー']").fill("sk-ant-test-0000000000KEY2"); await goB.click();
      await page.waitForFunction(() => /動作が要望どおりかは確かめていません/.test(Array.from(document.querySelectorAll(".w9-win .t-out")).map((x) => x.innerText).join("\n")), null, { timeout: 30000 });
      const posts = seen.filter((x) => x.method === "POST"), sent = posts[0] ? JSON.parse(posts[0].body) : {}, tout = await page.$$eval(".w9-win .t-out", (e) => e.map((x) => x.innerText).join("\n")), kmd = await page.evaluate(() => W9.fs.read("/home/bada/kikaku/raikyaku/kaigi.md")), store = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).map((k) => localStorage.getItem(k))));
      ok("投稿 → AI の会議: プランナー・企画・予見・エンジニアが順に発言し、発言が端末と会議録に残り、最後にエンジニアが書く", posts.map((x) => roleOf(x.body)).join() === "プランナー,企画,予見,エンジニア,生成,検査,直し" && /【プランナーの発言】[\s\S]*【企画の発言】[\s\S]*【予見の発言】[\s\S]*【エンジニアの発言】[\s\S]*全員の案をもとに、アプリを書きます/.test(tout) && /## 3\. 予見\n\n【予見の発言】/.test(kmd) && /speaker="エンジニア"/.test(JSON.parse(posts[4].body).messages[0].content), [posts.map((x) => roleOf(x.body)), tout.slice(-900)]);
      ok("投稿 → 外部の AI: ボタンを押したときだけ、要望と印を付けた参考文献を送る (キーはヘッダだけ、端末には覚えない)", posts.length === 7 && posts.every((x) => x.headers["x-api-key"] === "sk-ant-test-0000000000KEY2") && posts[0].headers["x-api-key"] === "sk-ant-test-0000000000KEY2" && /<request>\n来客を数えるアプリ\n<\/request>/.test(sent.messages[0].content) && /report-karada\.pdf/.test(sent.messages[0].content) && !/ryokin\.js/.test(sent.messages[0].content) && store.indexOf("sk-ant") < 0 && (await post.locator("input[aria-label='Anthropic API キー']").inputValue()) === "", [posts.length, sent.messages && sent.messages[0].content.slice(0, 300)]);
      ok("AI の会議のあと: 書いたアプリを見えない枠で実際に読み込み、起きた誤り (nai is not defined) を拾ってエンジニアに直させ、直ったものを保存する", /✗ 動かしたときの誤り: [^\n]*nai is not defined/.test(tout) && /見つかった 1 件を直します \(1 回目\)/.test(tout) && /直し 1 回目のあと: 読み込んで動かした \(誤り 0 件\)/.test(tout) && /動かしたときの誤り: [^\n]*nai is not defined/.test(JSON.parse(posts[6].body).messages[0].content) && !(await page.evaluate(() => /nai\(\)/.test(W9.fs.read("/home/bada/kikaku/raikyaku/www/index.html")))) && (await page.evaluate(() => document.querySelectorAll("iframe[aria-hidden=true]").length)) === 0, tout.slice(-1200));
      await page.keyboard.type("open kikaku/raikyaku"); await page.keyboard.press("Enter");
      const ah = await page.waitForSelector('iframe.w9-frame[sandbox]', { timeout: 20000 }); const af = await ah.contentFrame(); await af.waitForSelector("#add");
      await af.locator("#add").click(); await af.locator("#add").click();
      const leak = await af.evaluate(() => fetch("https://api.anthropic.com/v1/x").then(() => "sent", () => "blocked")), top = await af.evaluate(() => { try { return String(parent.W9); } catch (e) { return "blocked"; } });
      ok("AI が書いたアプリ: 砂場の枠の中で動き (＋1 を 2 回 → 2)、外への通信と w9 本体への手出しは止められる", (await af.locator("#n").textContent()) === "2" && leak === "blocked" && top === "blocked" && (await ah.getAttribute("sandbox")).indexOf("allow-same-origin") < 0, [await af.locator("#n").textContent(), leak, top]);
      await shot(page, "ai-in-w9");
    }
    await ctx.close();
  }

  await browser.close();
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
