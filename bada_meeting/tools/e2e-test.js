/*
 * e2e-test.js — 実際のブラウザで確かめる (Playwright と Chromium が必要。CI では実行しない)
 *   node bada_meeting/tools/e2e-test.js [スクリーンショットの出力先]
 * 1〜3 の操作はすべてキーボードで行う (マウス・タッチを使わない)。4 はポインタだけで行う。
 * 1. 1 台で全役: 複数行の議題 → 決定。電鍵 (Space の長短) と Alt + 数字で入力
 * 2. P2P 網 (zone): 4 つの画面を一列につなぎ、自動で網になること・主催者なしの会議・zone:// レコード・
 *    結び目の違う端末の排除・担当の引き継ぎを確かめる
 * 4. ポインタ (滞留) だけで複数行を入力して発言する
 * 6. Mostik: 思念波での会議 → 製作 → 納品、納品されたアプリの動作、3 台での交信、生成 AI (通信は模擬)
 * 5. プラグイン: 注記・命令・追加・入 / 切・議事録の節・保存・zone:// での配布
 * 3. 音響電信: 別の端末が鳴らした音 (WAV を偽のマイク入力にする) を復調して、会議に応じる
 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os");
const Tg = require("../src/telegraph.js"), Ac = require("../src/acoustic.js"), M = require("../src/meeting.js"), Th = require("../src/thought.js");
const full = "file://" + path.join(__dirname, "..", "index.html"), url = full + "?build=0", shots = process.argv[2];      // ?build=0: 製作の段階を省く (その検査は最後にまとめて行う)
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra !== undefined ? "  → " + String(extra).slice(0, 300) : "")); } };
const kinds = p => p.evaluate(() => BadaMeetingApp.meeting().msgs.map(m => m.kind + "/" + m.role).join(" "));
const decided = p => p.waitForFunction(() => BadaMeetingApp.meeting().decided(), null, { timeout: 60000 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// キーボードだけで操作する補助
const type = async (p, text) => { await p.focus("#compose"); for (const [i, line] of text.split("\n").entries()) { if (i) await p.keyboard.press("Enter"); await p.keyboard.insertText(line); } };
const press = async (p, sel) => { await p.focus(sel); await p.keyboard.press("Enter"); };
const paste = async (p, sel, text) => { await p.focus(sel); await p.keyboard.insertText(text); };

(async () => {
  const errors = [];
  const watch = p => { p.on("pageerror", e => errors.push(e.message)); return p; };
  // 複数の画面を 1 つのブラウザで開くと、背面の画面のタイマーが絞られる。実機では画面ごとに別の端末なので、この制限を外す
  const NO_THROTTLE = ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"];
  let browser = await chromium.launch({ args: NO_THROTTLE });
  const open = async vp => { const p = watch(await browser.newPage({ viewport: vp || { width: 1200, height: 860 }, deviceScaleFactor: 1 })); await p.goto(url); return p; };

  console.log("1 台で全役 (キーボードだけ)");
  const solo = await open();
  ok(await solo.evaluate(() => document.activeElement.id === "compose"), "開いた時点で発言欄にフォーカスがある");
  await type(solo, "スマホ向けの予約アプリを\n3か月で作りたい\n(複数行の議題)");
  await solo.keyboard.press("Control+Enter");
  await decided(solo);
  const k = await kinds(solo);
  ok(/^agenda\/host propose\/kikaku estimate\/engineer concern\/planner revise\/kikaku estimate\/engineer schedule\/planner/.test(k) && /decide\/planner$/.test(k), "複数行の議題 → 提案 → 見積り → 懸念 → 修正 → 日程 → 合意 → 決定", k);
  ok((await solo.evaluate(() => BadaMeetingApp.meeting().msgs[0].text)).split("\n").length === 3 && (await solo.locator(".msg.agenda .text").evaluate(e => getComputedStyle(e).whiteSpace)) === "pre-wrap", "議題の改行が保たれて表示される");
  // 電鍵: F2 で入り、Space の長短で和文モールスを打つ
  await solo.keyboard.press("F2");
  const unit = 120, keyIn = async (text, mode) => {
    for (const sym of Th.toMorse(text, mode).split(" ")) {
      for (const c of sym) { await solo.keyboard.down("Space"); await sleep(c === "." ? unit * 0.7 : unit * 3); await solo.keyboard.up("Space"); await sleep(unit * 0.8); }
      await sleep(unit * 3.2);
    }
  };
  await keyIn("よやくは", "kana"); await solo.keyboard.press("Enter"); await keyIn("ぜんじつまで", "kana");
  await sleep(500);
  ok((await solo.inputValue("#compose")) === "よやくは\nぜんじつまで", "電鍵 (和文モールス) で 2 行を入力。濁点は直前のかなに付く", JSON.stringify(await solo.inputValue("#compose")));
  await solo.keyboard.press("F3"); await solo.keyboard.press("Enter"); await keyIn("ok", "latin"); await sleep(400);
  ok(/\nok ?$/.test(await solo.inputValue("#compose")), "F3 で欧文に切り替えて打てる", JSON.stringify(await solo.inputValue("#compose")));
  await solo.keyboard.press("F2");
  await solo.keyboard.press("Control+a"); await solo.keyboard.press("Backspace");
  await solo.keyboard.press("Alt+1");
  ok((await solo.inputValue("#compose")).length > 2, "Alt + 数字で候補が入る", await solo.inputValue("#compose"));
  await solo.keyboard.press("Control+a"); await solo.keyboard.press("Backspace");
  await type(solo, "今日の昼ごはんは\n何にしますか"); await solo.keyboard.press("Control+Enter");
  await solo.waitForSelector(".msg .off");
  ok(true, "議題から外れた発言 (複数行) に印が付く");
  const [dl] = await Promise.all([solo.waitForEvent("download"), solo.keyboard.press("F6")]);
  ok(dl.suggestedFilename() === "meeting-minutes.md", "F6 で議事録を保存できる");
  ok(!(await solo.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない");
  if (shots) await solo.screenshot({ path: path.join(shots, "meeting-solo.png") });

  console.log("プラグイン (拡張機能) — キーボードだけ");
  const pg = await open();
  await type(pg, "スマホ向けの予約アプリを\n3か月で作りたい"); await pg.keyboard.press("Control+Enter"); await decided(pg);
  const plugText = await pg.locator("#log .plug").allInnerTexts();
  ok(plugText.some(t => /^Bada XP\s+Ξ = 0\.\d{4}/.test(t)) && plugText.some(t => /^リスク見張り\s+リスクに触れた発言です \(これまで 1 件\)/.test(t)), "発言に Bada XP と Bada プラグインの注記が付く", plugText.slice(0, 3).join(" | "));
  await type(pg, "/risk"); await pg.keyboard.press("Control+Enter");
  await pg.waitForSelector(".msg.local");
  ok(/リスクに触れた発言: 3 件/.test(await pg.locator(".msg.local .text").last().innerText()) && (await pg.evaluate(() => BadaMeetingApp.meeting().msgs.length)) === 10, "/risk の返答はこの端末だけに表示され、会議には送られない");
  await type(pg, "/xp リーマン予想とは"); await pg.keyboard.press("Control+Enter");
  await pg.waitForFunction(() => document.querySelectorAll(".msg.local").length === 2);
  ok(/Ξ=0\.\d{4}/.test(await pg.locator(".msg.local .text").last().innerText()), "/xp で Bada XP が応答する");
  // Bada Predict: 会議で出た語の続きが入力候補に出る
  await type(pg, "予約と");
  const cand1 = await pg.locator("#cands .tile").first().innerText();
  ok(/→ 取/.test(cand1) && /Bada Predict/.test(cand1), "Bada Predict の先読みが入力候補の先頭に出る", cand1);
  await pg.keyboard.press("Alt+1");
  ok((await pg.inputValue("#compose")) === "予約と取", "Alt+1 で先読みを入れられる", await pg.inputValue("#compose"));
  await pg.keyboard.press("Control+a"); await pg.keyboard.press("Backspace");
  await type(pg, "/predict 予約"); await pg.keyboard.press("Control+Enter");
  await pg.waitForFunction(() => document.querySelectorAll(".msg.local").length === 3);
  ok(/「予約」の続き/.test(await pg.locator(".msg.local .text").last().innerText()), "/predict で候補と確率を表示する");
  await pg.keyboard.press("F9"); await press(pg, "#plugsample"); await press(pg, "#plugadd");
  ok(/\/hello \(あいさつ\) を入れました/.test(await pg.locator("#plugmsg").innerText()) && (await pg.locator("#pluglist .p").count()) === 5, "F9 の画面で Bada プラグインを追加できる", await pg.locator("#plugmsg").innerText());
  await pg.focus('#pluglist input[data-plugin="xp"]'); await pg.keyboard.press("Space"); await pg.keyboard.press("Escape");
  const after = await pg.locator("#log .plug").allInnerTexts();
  ok(!after.some(t => /^Bada XP/.test(t)) && after.some(t => /^あいさつ\s+決定です/.test(t)) && after.some(t => /^リスク見張り/.test(t)), "Bada XP を切にすると注記が消え、追加したプラグインの注記が出る", after.join(" | ").slice(0, 200));
  await type(pg, "/hello 山口"); await pg.keyboard.press("Control+Enter");
  await pg.waitForFunction(() => document.querySelectorAll(".msg.local").length === 4);
  ok((await pg.locator(".msg.local .text").last().innerText()) === "こんにちは、山口 さん。", "追加したプラグインの命令が動く");
  await pg.keyboard.press("Alt+9");
  ok((await pg.inputValue("#compose")) === "こんにちは、山口 さん。", "Alt+9 で直前のプラグインの出力を発言欄に入れられる");
  await pg.keyboard.press("Control+a"); await pg.keyboard.press("Backspace");
  const [pdl] = await Promise.all([pg.waitForEvent("download"), pg.keyboard.press("F6")]);
  const saved = fs.readFileSync(await pdl.path(), "utf8");
  ok(/## プラグイン: リスク見張り/.test(saved) && /## プラグイン: 発言の集計/.test(saved) && !/## プラグイン: Bada XP/.test(saved), "保存した議事録に、入になっているプラグインの節が加わる");
  await pg.reload(); await pg.keyboard.press("F9");
  ok((await pg.locator("#pluglist .p").count()) === 5 && !(await pg.locator('#pluglist input[data-plugin="xp"]').isChecked()) && (await pg.locator('#pluglist input[data-plugin="hello"]').isChecked()), "開き直しても、追加したプラグインと入 / 切が残る");
  ok(!(await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない (プラグイン)");
  if (shots) await pg.screenshot({ path: path.join(shots, "meeting-plugins.png") });
  await pg.evaluate(() => localStorage.removeItem("badameeting:plugins")); await pg.close();

  console.log("ポインタ (滞留) だけで入力する");
  const ptr = await open();
  const hover = async (loc, want) => { await loc.hover(); await ptr.waitForFunction(v => document.getElementById("compose").value === v, want, { timeout: 5000 }); await ptr.mouse.move(2, 2); };
  await hover(ptr.locator("#grid .tile", { hasText: "よ" }), "よ");
  await hover(ptr.locator("#grid .tile", { hasText: "か" }), "よか");
  await hover(ptr.locator("#grid .tile", { hasText: "゛" }), "よが");
  await hover(ptr.locator("#padacts .tile", { hasText: "改行" }), "よが\n");
  await hover(ptr.locator("#grid .tile", { hasText: "も" }), "よが\nも");
  ok(true, "かな盤にポインタを留めるだけで、濁点つき・複数行を入力できる");
  await hover(ptr.locator("#padacts .tile", { hasText: "全部消す" }), "");
  const firstCand = ptr.locator("#cands .tile").first(), label = (await firstCand.innerText()).replace(/^Alt\+\d\s*/, "").replace(/\s*\(\d+%\)$/, "").trim();
  await hover(firstCand, label);
  ok(true, "候補もポインタを留めて入れられる: " + label);
  await ptr.keyboard.press("F7"); await ptr.keyboard.press("Control+a"); await ptr.keyboard.press("Backspace");
  ok(await ptr.locator("#pad").isHidden(), "F7 でポインタ入力を切ると、かな盤が隠れる");
  await ptr.locator("#cands .tile").first().hover(); await sleep(2200);
  ok((await ptr.inputValue("#compose")) === "", "切のときは、留めても入力されない");
  await ptr.mouse.move(2, 2); await ptr.keyboard.press("F7");
  for (const ch of "よやく") await hover(ptr.locator("#grid .tile", { hasText: ch }), (await ptr.inputValue("#compose")) + ch);
  await ptr.locator("#padacts .tile", { hasText: "発言する" }).hover();
  await ptr.waitForFunction(() => BadaMeetingApp.meeting().msgs.length > 0, null, { timeout: 5000 }); await ptr.mouse.move(2, 2);
  await decided(ptr);
  ok((await ptr.evaluate(() => BadaMeetingApp.meeting().msgs[0].text)) === "よやく", "ポインタだけで議題を送り、会議が決定まで進む");
  ok(!(await ptr.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない (ポインタ入力あり)");
  if (shots) await ptr.screenshot({ path: path.join(shots, "meeting-pointer.png") });
  await ptr.close();

  console.log("P2P 網 (zone): 4 台を一列につなぐ → 網が隣どうしを自動でつなぐ (キーボードだけ)");
  const names = ["tokyo", "osaka", "nagoya", "sapporo"], pages = {};
  for (const n of names) {
    const p = pages[n] = await open(n === "sapporo" ? { width: 390, height: 800 } : undefined);
    await p.keyboard.press("F8"); await p.focus("#pname"); await p.keyboard.press("Control+a"); await p.keyboard.insertText(n); await press(p, "#apply"); await p.keyboard.press("Escape");
  }
  ok(await pages.tokyo.evaluate(() => BadaMeetingApp.zoneCheck.ok && BadaMeetingApp.zoneCheck.jones.trefoil === 919492), "起動時に元の zone-lib.bada を Bada で実行し、移植した計算と一致 (Jones 鍵 919492)");
  const link = async (a, b) => {               // a が招待し、b が返信する (手でつなぐのはこの 1 本ずつ)
    await a.keyboard.press("F8"); await a.evaluate(() => { document.getElementById("invite").value = ""; }); await press(a, "#mkinvite");
    await a.waitForFunction(() => document.getElementById("invite").value.length > 100);
    await b.keyboard.press("F8"); await paste(b, "#invitein", await a.inputValue("#invite")); await press(b, "#mkanswer");
    await b.waitForFunction(() => document.getElementById("answer").value.length > 100);
    await paste(a, "#answerin", await b.inputValue("#answer")); await press(a, "#accept");
    await a.keyboard.press("Escape"); await b.keyboard.press("Escape");
    await b.evaluate(() => { document.getElementById("invitein").value = ""; document.getElementById("answer").value = ""; });
  };
  await link(pages.tokyo, pages.osaka); await link(pages.osaka, pages.nagoya); await link(pages.nagoya, pages.sapporo);
  const all = Object.values(pages);
  await Promise.all(all.map(p => p.waitForFunction(() => BadaMeetingApp.node().info().members.length === 4 && BadaMeetingApp.node().peers() === 3, null, { timeout: 90000 }))).catch(async e => {
    for (const n of names) console.log("    状態", n, await pages[n].evaluate(() => JSON.stringify([BadaMeetingApp.node().name, Object.keys(BadaMeetingApp.node().members), Object.keys(BadaMeetingApp.node().links), Object.keys(BadaMeetingApp.node().dialing)])));
    throw e;
  });
  ok(true, "手でつないだのは 3 本。うわさで 4 台を知り、残りのリンクは網が自動で張った (全台が直結 3)");
  const owners = await Promise.all(all.map(p => p.evaluate(() => BadaMeetingApp.node().owner())));
  ok(new Set(owners).size === 1, "全台が同じ担当 (部屋の鍵に最も近い端末) を選ぶ: " + owners[0], owners.join());
  const owner = owners[0], rest = names.filter(n => n !== owner), roleOf = { [rest[0]]: "kikaku", [rest[1]]: "engineer", [rest[2]]: "planner" };
  for (const n of rest) await pages[n].selectOption("#role", roleOf[n]);      // 担当の端末は役割なし (番号を付けて配るだけ)
  await type(pages[rest[2]], "AndroidとWindows向け\nチャットアプリを4週間で"); await pages[rest[2]].keyboard.press("Control+Enter");
  await Promise.all(all.map(decided));
  const logs = await Promise.all(all.map(p => p.evaluate(() => JSON.stringify(BadaMeetingApp.meeting().msgs.map(m => [m.seq, m.role, m.kind, m.text])))));
  ok(new Set(logs).size === 1 && /"decide"/.test(logs[0]), "主催者なしで会議が決定に至り、4 台の議事録が完全に一致する");
  ok(/P2P 網 4 台/.test(await pages.tokyo.locator("#status").innerText()), "状態表示", await pages.tokyo.locator("#status").innerText());
  // zone:// レコード: 預け先は URL の鍵に最も近い端末
  const A = pages[rest[0]], B = pages[rest[1]];
  await A.keyboard.press("F8"); await press(A, "#zput");
  ok(/PUT → 預け先/.test(await A.locator("#zout").innerText()), "議事録を zone:// に公開: " + (await A.locator("#zout").innerText()));
  await A.keyboard.press("Escape"); await sleep(500);
  await B.keyboard.press("F8"); await press(B, "#zget");
  await B.waitForFunction(() => /^200/.test(document.getElementById("zout").textContent), null, { timeout: 10000 });
  ok(/# 会議の議事録と計画書/.test(await B.locator("#zout").innerText()), "別の端末から GET して、封印を開いて読める");
  await B.focus("#zurl"); await B.keyboard.press("Control+a"); await B.keyboard.insertText("zone://kaigi.zone.jp/none"); await press(B, "#zget");
  await B.waitForFunction(() => /^404/.test(document.getElementById("zout").textContent), null, { timeout: 10000 });
  ok(true, "無いレコードは 404 zone-not-found"); await B.keyboard.press("Escape");
  // プラグインを zone:// で配る: A が公開し、B が取得して中身を確かめてから入れる
  await A.keyboard.press("F9"); await press(A, "#plugsample"); await press(A, "#plugadd");
  await A.locator('#pluglist .p', { hasText: "/hello" }).locator("button", { hasText: "zone に公開" }).focus(); await A.keyboard.press("Enter");
  ok(/zone:\/\/kaigi\.zone\.jp\/plugins\/hello に公開しました/.test(await A.locator("#plugmsg").innerText()), "プラグインを zone:// に公開: " + (await A.locator("#plugmsg").innerText()));
  await A.keyboard.press("Escape"); await sleep(500);
  await B.keyboard.press("F9"); await paste(B, "#plugid", "hello"); await press(B, "#plugget");
  await B.waitForFunction(() => /# plugin: hello/.test(document.getElementById("plugsrc").value), null, { timeout: 10000 });
  ok((await B.locator("#pluglist .p").count()) === 4, "別の端末が取得しても、確かめて「追加」を押すまでは入らない");
  await press(B, "#plugadd"); await B.keyboard.press("Escape");
  await type(B, "/hello"); await B.keyboard.press("Control+Enter"); await B.waitForSelector(".msg.local");
  ok(/こんにちは。議事録は 10 件です。/.test(await B.locator(".msg.local .text").last().innerText()), "取得したプラグインが別の端末で動く");
  for (const p of [A, B]) await p.evaluate(() => localStorage.removeItem("badameeting:plugins"));
  // 結び目 (鍵) が違う端末は網に入れない
  const X = await open();
  await X.keyboard.press("F8"); await X.focus("#pname"); await X.keyboard.press("Control+a"); await X.keyboard.insertText("intruder"); await X.selectOption("#knot", "figure8"); await press(X, "#apply"); await X.keyboard.press("Escape");
  await link(A, X); await sleep(2500);
  ok((await X.evaluate(() => BadaMeetingApp.node().info().members.length)) === 1 && (await A.evaluate(() => BadaMeetingApp.node().info().members.length)) === 4 && (await X.evaluate(() => BadaMeetingApp.meeting().msgs.length)) === 0, "結び目が違う端末は、つないでも網に入れず、議事録も届かない");
  await X.close();
  // 担当の端末が抜ける → 次に近い端末が引き継ぐ
  await pages[owner].close();
  const left = rest.map(n => pages[n]);
  await Promise.all(left.map(p => p.waitForFunction(() => BadaMeetingApp.node().info().members.length === 3, null, { timeout: 30000 })));
  const owners2 = await Promise.all(left.map(p => p.evaluate(() => BadaMeetingApp.node().owner())));
  ok(new Set(owners2).size === 1 && owners2[0] !== owner, "担当が抜けると、残りの全台が次に近い端末 (" + owners2[0] + ") を担当にする", owners2.join());
  await type(pages[rest[1]], "期限を12週間にしましょう"); await pages[rest[1]].keyboard.press("Control+Enter");
  await Promise.all(left.map(p => p.waitForFunction(() => /期限は 12 週間/.test((BadaMeetingApp.meeting().msgs[0] || {}).text || "") && BadaMeetingApp.meeting().decided(), null, { timeout: 60000 })));
  const logs2 = await Promise.all(left.map(p => p.evaluate(() => JSON.stringify(BadaMeetingApp.meeting().msgs.map(m => [m.seq, m.role, m.kind, m.text])))));
  ok(new Set(logs2).size === 1 && !/concern/.test(logs2[0]), "引き継いだ後も会議が進み、期限を延ばすと懸念なしで決定に至る");
  ok(!(await pages[rest[2]].evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない (P2P)");
  await pages[rest[0]].keyboard.press("F8"); await sleep(300);
  if (shots) await pages[rest[0]].screenshot({ path: path.join(shots, "meeting-p2p.png") });
  console.log("Mostik: 思念波で会議 → 製作 → 納品 (1 台)");
  const openFull = async vp => { const p = watch(await browser.newPage({ viewport: vp || { width: 1200, height: 860 }, deviceScaleFactor: 1 })); await p.goto(full); return p; };
  const delivered = p => p.waitForFunction(() => BadaMeetingApp.meeting().delivered() && !!BadaMeetingApp.delivery(), null, { timeout: 90000 });
  const mk = await openFull();
  await mk.focus("#thought"); await mk.keyboard.press("Space");
  await type(mk, "スマホ向けの予約アプリを\n3か月で作りたい"); await mk.keyboard.press("Control+Enter");
  await delivered(mk);
  const mkKinds = await kinds(mk);
  ok(/decide\/planner order\/planner deliver\/engineer$/.test(mkKinds) && (await mk.evaluate(() => BadaMeetingApp.meeting().msgs[0].text)) === "予約のアプリを、Android・iOS 向けに、13 週間で作る", "決定のあと、プランナーが製作を指示し、エンジニアが納品する。議題は数値から作った文章になる", mkKinds);
  ok(/議題を数値にして送ります: 分野 2/.test(await mk.locator(".msg.local .text").first().innerText()) && (await mk.locator("#delivbtns button").count()) === 4 && /同梱の雛形/.test(await mk.locator("#delivinfo").innerText()), "成果物の欄に 4 つの保存ボタンが出る (キーが無いので同梱の雛形)");
  const saveBtn = async (page, label) => { const [d] = await Promise.all([page.waitForEvent("download"), page.locator("#delivbtns button", { hasText: label }).focus().then(() => page.keyboard.press("Enter"))]); return d; };
  const zipDl = await saveBtn(mk, "ビルド一式"), zipPath = await zipDl.path();
  const { spawnSync } = require("child_process"), kitDir = fs.mkdtempSync(path.join(os.tmpdir(), "bm-kit-"));
  ok(zipDl.suggestedFilename() === "bada-booking-kit.zip" && spawnSync("unzip", ["-qo", zipPath, "-d", kitDir]).status === 0 && fs.existsSync(path.join(kitDir, ".github/workflows/build.yml")) && fs.existsSync(path.join(kitDir, "app/electron/package.json")) && fs.existsSync(path.join(kitDir, "paper/paper.tex")), "保存したビルド一式 (ZIP) を展開できる: アプリ本体・Cordova・Electron・Actions の設定・論文");
  ok((await saveBtn(mk, "論文 (Markdown)")).suggestedFilename() === "bada-booking-paper.md" && (await saveBtn(mk, "論文 (LaTeX)")).suggestedFilename() === "bada-booking-paper.tex", "論文 (Markdown / LaTeX) を保存できる");
  // 納品されたアプリ本体を実際に開いて使う
  const app = watch(await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 }));
  await app.goto("file://" + path.join(kitDir, "index.html"));
  await app.fill("#title", "山田さんの予約"); await app.selectOption("#feature", "予約と取り消し"); await app.fill("#memo", "15 時"); await app.focus("button.primary"); await app.keyboard.press("Enter");
  await app.fill("#title", "田中さん"); await app.keyboard.press("Enter");
  await app.fill("#q", "山田");
  ok((await app.locator("#list li").count()) === 1 && /山田さんの予約/.test(await app.locator("#list").innerText()) && /1 件 \(全 2 件\)/.test(await app.locator("#count").innerText()), "納品されたアプリが動く: 記録の追加と検索");
  await app.reload();
  const appState = [await app.locator("#list li").count(), await app.locator("#features li").count(), /口コミ/.test(await app.locator("#later").innerText()), await app.evaluate(() => document.documentElement.scrollWidth > innerWidth)];
  ok(JSON.stringify(appState) === "[2,5,true,false]", "開き直しても記録が残り、決定した機能と次期の機能が表示される (スマホ幅で横スクロールなし)", JSON.stringify(appState));
  await app.close();
  // 思念波では、一覧にある意思だけを送れる
  await type(mk, "今日は暑いですね"); await mk.keyboard.press("Control+Enter"); await sleep(300);
  ok(/一覧にある意思だけを送れます/.test(await mk.locator(".msg.local .text").last().innerText()) && (await mk.evaluate(() => BadaMeetingApp.meeting().msgs.length)) === 12, "自由な文章は思念波では送られず、理由が表示される");
  await mk.keyboard.press("Control+a"); await mk.keyboard.press("Backspace"); await mk.keyboard.press("Alt+1"); await mk.keyboard.press("Control+Enter");
  await mk.waitForFunction(() => BadaMeetingApp.meeting().msgs.length === 13);
  ok((await mk.evaluate(() => BadaMeetingApp.meeting().msgs[12].text)) === "賛成です", "候補に出る意思 (Alt+1) は送れる");
  if (shots) await mk.screenshot({ path: path.join(shots, "meeting-mostik.png") });
  await mk.close();

  console.log("Mostik: 3 台が思念波だけで交信し、エンジニアの端末が納品する");
  const tw = {}, twNames = ["kyoto", "nara", "kobe"], twRoles = { kyoto: "kikaku", nara: "engineer", kobe: "planner" };
  for (const n of twNames) {
    const p = tw[n] = await openFull();
    await p.keyboard.press("F8"); await p.focus("#pname"); await p.keyboard.press("Control+a"); await p.keyboard.insertText(n); await press(p, "#apply"); await p.keyboard.press("Escape");
    await p.focus("#thought"); await p.keyboard.press("Space");
  }
  await link(tw.kyoto, tw.nara); await link(tw.nara, tw.kobe);
  await Promise.all(twNames.map(n => tw[n].waitForFunction(() => BadaMeetingApp.node().peers() === 2, null, { timeout: 90000 })));
  for (const n of twNames) await tw[n].selectOption("#role", twRoles[n]);
  await type(tw.kobe, "AndroidとWindows向けチャットアプリを4週間で"); await tw.kobe.keyboard.press("Control+Enter");
  await Promise.all(twNames.map(n => tw[n].waitForFunction(() => BadaMeetingApp.meeting().delivered(), null, { timeout: 120000 })));
  const twLogs = await Promise.all(twNames.map(n => tw[n].evaluate(() => JSON.stringify(BadaMeetingApp.meeting().msgs.map(m => [m.seq, m.role, m.kind, m.text])))));
  ok(new Set(twLogs).size === 1 && /"order"/.test(twLogs[0]) && /"deliver"/.test(twLogs[0]), "3 台の議事録が、製作の指示と納品まで完全に一致する");
  const wires = await Promise.all(twNames.map(n => tw[n].evaluate(() => BadaMeetingApp.node().lastWire)));
  ok(wires.every(w => /^\{"w":"[A-Za-z0-9+\/=]+","seq":\d+\}$|^\{"w":"[A-Za-z0-9+\/=]+"\}$/.test(w || "")), "各端末が最後に送った会議の電文は数値の列で、文字を含まない: " + wires[1], wires.join(" | "));
  await tw.nara.waitForFunction(() => !!BadaMeetingApp.delivery(), null, { timeout: 30000 });
  const engSha = await tw.nara.evaluate(() => BadaMeetingApp.delivery().sha256);
  ok((await tw.kyoto.locator("#delivget").count()) === 1 && (await tw.nara.locator("#delivbtns button").count()) === 4, "エンジニアの端末には成果物があり、ほかの端末には「成果物を受け取る」が出る");
  await tw.kyoto.focus("#delivget"); await tw.kyoto.keyboard.press("Enter");
  await tw.kyoto.waitForFunction(() => !!BadaMeetingApp.delivery(), null, { timeout: 20000 });
  ok((await tw.kyoto.evaluate(() => BadaMeetingApp.delivery().sha256)) === engSha && (await tw.kyoto.locator("#delivbtns button").count()) === 4, "企画の端末が zone:// から成果物を受け取り、エンジニアのものと同じ ZIP になる (SHA-256 一致)");
  await tw.kyoto.keyboard.press("F8"); await sleep(200);
  ok(/最後に送った思念波/.test(await tw.kyoto.locator("#netinfo").innerText()), "F8 の画面で、送った思念波 (数値の列) を確かめられる");
  if (shots) await tw.kyoto.screenshot({ path: path.join(shots, "meeting-thought-p2p.png") });
  for (const n of twNames) await tw[n].close();

  console.log("Mostik: 外部の生成 AI を使ってアプリ本体を作る (通信は模擬)");
  const ai = await openFull(), aiCalls = [];
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST, OPTIONS" };
  const feat = ["データの登録と一覧", "権限と承認の流れ", "検索と絞り込み", "集計とレポート", "CSV の取り込みと書き出し", "通知"];
  const aiHtml = tag => '<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>' + tag + '</title></head><body><h1 id="who">' + tag + '</h1><ul>' + feat.map(f => "<li>" + f + "</li>").join("") + '</ul><p>' + "業務 ".repeat(60) + '</p><script>document.title = "' + tag + '";</script></body></html>';
  await ai.route(/api\.anthropic\.com|b\.example|c\.example/, async route => {
    const rq = route.request();
    if (rq.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const body = JSON.parse(rq.postData()); aiCalls.push({ url: rq.url(), key: rq.headers()["x-api-key"] || rq.headers().authorization, model: body.model });
    if (/anthropic/.test(rq.url())) return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ stop_reason: "end_turn", content: [{ type: "text", text: /候補 1/.test(body.messages[0].content) ? aiHtml("MERGED") : "```html\n" + aiHtml("FROM-CLAUDE") + "\n```" }] }) });
    if (/b\.example/.test(rq.url())) return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ choices: [{ message: { content: aiHtml("FROM-B") }, finish_reason: "stop" }] }) });
    return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ choices: [{ message: { content: '<!doctype html><html><body><script src="https://cdn.example/x.js"></script></body></html>' }, finish_reason: "stop" }] }) });
  });
  await ai.keyboard.press("F10");
  await paste(ai, "#ai0key", "sk-ant-test"); await paste(ai, "#ai1url", "https://b.example/v1"); await paste(ai, "#ai1model", "model-b"); await paste(ai, "#ai1key", "key-b");
  await paste(ai, "#ai2url", "https://c.example/v1"); await paste(ai, "#ai2model", "model-c"); await paste(ai, "#ai2key", "key-c"); await ai.keyboard.press("Escape");
  await type(ai, "社内の勤怠管理をWebで"); await ai.keyboard.press("Control+Enter");
  await delivered(ai);
  const aiDel = await ai.evaluate(() => ({ source: BadaMeetingApp.delivery().source, html: BadaMeetingApp.delivery().files["index.html"], paper: BadaMeetingApp.delivery().files["paper/paper.md"] }));
  ok(aiCalls.length === 4 && aiCalls.filter(c => /anthropic/.test(c.url)).length === 2 && aiCalls.some(c => c.key === "Bearer key-b" && c.model === "model-b") && aiCalls.some(c => c.key === "sk-ant-test" && c.model === "claude-opus-5-5"), "設定した 3 つの接続先に同時に依頼し、そのあと Claude にまとめを依頼する (計 4 回)", JSON.stringify(aiCalls));
  ok(/<title>MERGED<\/title>/.test(aiDel.html) && /2 個の候補を Claude がまとめたもの/.test(aiDel.source) && /生成 AI 2 個の候補を/.test(aiDel.paper), "検査に通った 2 つをまとめたアプリが納品され、論文に作成元が記される", aiDel.source);
  await ai.keyboard.press("F10");
  const rep = await ai.locator("#aireport").innerText();
  ok(/○ Claude: 検査に合格/.test(rep) && /○ model-b: 検査に合格/.test(rep) && /× model-c: 検査で不合格: .*外部の資源や通信/.test(rep) && /○ まとめ \(Claude\): 検査に合格。これを採用/.test(rep), "F10 の画面に、各 AI の検査結果が出る", rep);
  ok((await ai.inputValue("#ai0key")) === "sk-ant-test" && (await ai.evaluate(() => Object.keys(localStorage).every(k => !/sk-ant-test|key-b/.test(localStorage.getItem(k) || "")))), "キーは保存領域に書かれない (メモリの中だけ)");
  if (shots) await ai.screenshot({ path: path.join(shots, "meeting-genai.png") });
  await ai.close(); fs.rmSync(kitDir, { recursive: true, force: true });

  await browser.close();

  console.log("音響電信 (別の端末の音を、偽のマイク入力として聞かせる)");
  // 相手側 (企画とプランナー) が鳴らすはずの音を、同じモデムで作る
  const sr = 48000, agenda = "スマホ向けの予約アプリを\n3か月で作りたい", ref = M.runLocal(agenda);
  const sil = s => new Float32Array(Math.round(sr * s)), parts = [sil(4)];
  const add = (m, byAgent) => Tg.encodeMessage(m, byAgent, byAgent ? Ac.hash4(m.text) : null).forEach(p => { parts.push(Tg.modulate(p, sr).map(v => v * 0.5), sil(0.4)); });
  // 実際の端末は、次の発言が聞こえなければ送り直す。ここでも同じ電文を 2 回ずつ入れておく (重複は受け側が捨てる)
  add(ref.msgs[0], false); parts.push(sil(1)); add(ref.msgs[1], true); parts.push(sil(1.5)); add(ref.msgs[1], true);
  parts.push(sil(9));                                     // この間に、画面 (エンジニア) が見積りを送信する
  add(ref.msgs[3], true); parts.push(sil(2)); add(ref.msgs[3], true); parts.push(sil(4));
  const pcm = new Float32Array(parts.reduce((s, x) => s + x.length, 0)); let o = 0; parts.forEach(x => { pcm.set(x, o); o += x.length; });
  const wavPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "bm-")), "peer.wav"); fs.writeFileSync(wavPath, Tg.wav(pcm, sr));
  browser = await chromium.launch({ args: NO_THROTTLE.concat(["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=" + wavPath + "%noloop", "--autoplay-policy=no-user-gesture-required"]) });
  const ac = await open();
  await ac.selectOption("#role", "engineer");
  await ac.keyboard.press("F4");
  await ac.waitForFunction(() => /受信中|送信/.test(document.getElementById("acstate").textContent), null, { timeout: 15000 });
  ok(/音響電信で動作中/.test(await ac.locator("#status").innerText()), "F4 で音響電信を開始 (接続の手続きなし)");
  await ac.waitForFunction(() => BadaMeetingApp.meeting().msgs.length >= 2, null, { timeout: 40000 }).catch(() => {});
  const got = await ac.evaluate(() => BadaMeetingApp.meeting().msgs.map(m => [m.seq, m.role, m.kind, m.text]));
  ok(got.length >= 2 && got[0][3] === agenda && got[1][2] === "propose" && got[1][3] === ref.msgs[1].text, "音から複数行の議題を復調し、企画の発言をハッシュの照合で再現した", JSON.stringify(got.map(x => x[2])));
  await ac.waitForFunction(() => BadaMeetingApp.meeting().msgs.length >= 4, null, { timeout: 40000 }).catch(() => {});
  const fin = await ac.evaluate(() => BadaMeetingApp.meeting().msgs.map(m => m.kind + "/" + m.role).join(" "));
  ok(fin === "agenda/host propose/kikaku estimate/engineer concern/planner", "この端末のエンジニアが見積りを音で送信し、続くプランナーの発言も受信した", fin);
  ok((await ac.evaluate(() => BadaMeetingApp.meeting().msgs[2].text)) === ref.msgs[2].text, "この端末が作った見積りは、相手側の計算と同じ内容");
  if (shots) await ac.screenshot({ path: path.join(shots, "meeting-acoustic.png") });
  await browser.close(); fs.rmSync(path.dirname(wavPath), { recursive: true, force: true });

  ok(errors.length === 0, "ページのエラーなし", errors.join(" | "));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
