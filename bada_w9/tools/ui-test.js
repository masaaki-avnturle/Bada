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
  ok("≡ でメニュー (New / Reshape / Move / Delete / Hide + 仮想画面)", (await page.$$eval(".w9-menu.open > button", (b) => b.map((x) => x.textContent))).join(",") === "New,Reshape,Move,Delete,Hide" && (await page.$$(".w9-menu .scr button")).length === 4);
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
  for (const f of page.frames()){ if (f !== page.mainFrame() && await f.$("#run")) bridge = f; }
  ok("bada-claude make (橋) のアプリが窓で開く", !!bridge);
  if (bridge){
    await bridge.click("#run");
    await bridge.waitForFunction(() => document.getElementById("out").textContent.indexOf("task bv") >= 0, null, { timeout: 30000 });
    ok("橋のアプリで「実行」すると橋が思考を渡す", /橋 (0\.9\d+|1\.000)\s+\(当て推量/.test(await bridge.textContent("#out")), (await bridge.textContent("#out")).slice(-200));
  }
  await shot(page, "kikaku-bridge");
  await ctx.close();

  await browser.close();
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
