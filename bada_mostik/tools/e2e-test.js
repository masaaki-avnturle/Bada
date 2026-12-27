/*
 * e2e-test.js — 実際のブラウザで確かめる (Playwright と Chromium が必要。CI では実行しない)
 *   node bada_mostik/tools/e2e-test.js [スクリーンショットの出力先]
 * 1. 1 台で全役: 議題 → 決定 (検算の注記) → 製作 → 納品 (検算・封印の確認、保存ボタン)
 * 2. 相談: /mostik・/gpt・/claude (BadaGPT の主張が BadaClaude に引き継がれる)
 * 3. 議事録の節、納品されたアプリ本体が開いて使えること
 * 4. 思念波 (文字を送らない) でも同じ成果物になること
 * 思念会議そのもの (P2P 網・音響電信・電鍵など) の検査は bada_meeting/tools/e2e-test.js にある。
 */
"use strict";
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os");
const url = "file://" + path.join(__dirname, "..", "index.html"), shots = process.argv[2];
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra !== undefined ? "  → " + String(extra).slice(0, 400) : "")); } };
const send = async (p, text) => { await p.focus("#compose"); await p.fill("#compose", text); await p.keyboard.press("Control+Enter"); };
const lastLocal = p => p.evaluate(() => { const a = document.querySelectorAll("#log .msg.local"); const e = a[a.length - 1]; return e ? e.textContent : ""; });
const delivered = p => p.waitForFunction(() => BadaMostikApp.meeting().delivered() && BadaMostikApp.delivery(), null, { timeout: 60000 });

(async () => {
  const errors = [], browser = await chromium.launch();
  const open = async vp => { const p = await browser.newPage({ viewport: vp || { width: 1280, height: 900 }, deviceScaleFactor: shots ? 2 : 1 }); p.on("pageerror", e => errors.push(e.message)); await p.goto(url); return p; };

  console.log("1 台で全役: 会議 → 検算 → 製作 → 納品");
  const p = await open();
  ok(await p.title() === "BadaMostik" && await p.textContent("h1") === "BadaMostik", "題名");
  ok(/BadaGPT・BadaClaude・未知事前エンジンが見積りを検算/.test(await p.textContent("#log")), "最初の案内に、つないである 3 つのエンジンのことが出る");
  await send(p, "スマホ向けの予約アプリを\n3か月で作りたい");
  await delivered(p);
  ok(await p.evaluate(() => BadaMostikApp.meeting().msgs.map(m => m.kind).join(" ")) === "agenda propose estimate concern revise estimate schedule agree agree decide order deliver", "会議が納品まで進む");
  const note = await p.evaluate(() => { return Array.from(document.querySelectorAll("#log .msg.decide .plug"), e => e.textContent).filter(t => /Mostik/.test(t)).join(""); });
  ok(/Mostik \(橋\)/.test(note) && /BadaGPT の検算 7 \/ 7 項目が一致/.test(note) && /3 者の値が合う/.test(note) && /未知事前エンジン: 命題 3 \/ 3 を証明/.test(note) && /作るアプリ: 予約 \(議題の「予約」から\)/.test(note), "決定の発言に、検算の注記が付く", note);
  const info = await p.textContent("#delivinfo");
  ok(/検算 \(BadaGPT・BadaClaude・未知事前エンジン\): 一致。封印を確認/.test(info) && /鍵指紋 0661037b539b7507/.test(info), "成果物の欄に、検算と封印の確認が出る", info);
  const btns = await p.$$eval("#delivbtns button", bs => bs.map(b => b.textContent));
  ok(btns.length === 12 && btns.filter(t => /📦/.test(t)).length === 3 && btns.some(t => /アプリの検算 \(Bada\)/.test(t)) && btns.some(t => /生成プログラム \(Bada\)/.test(t)) && btns.some(t => /検算の報告/.test(t)) && btns.some(t => /再計算 \(Bada\)/.test(t)) && btns.some(t => /証明書/.test(t)), "保存ボタンに 8 つ加わる (うち 3 つは 📦 パッケージ)", btns.join(" / "));
  const kit = await p.evaluate(() => { const d = BadaMostikApp.delivery(); return { sha: d.sha256, names: Object.keys(d.files).sort(), verify: BadaMostikLink.verifyKit(d.files), cert: JSON.parse(d.files["audit/certificate.json"]), app: d.files["index.html"] }; });
  ok(kit.verify.ok && kit.cert.verdict === "consistent" && kit.cert.checks.length === 10 && kit.cert.app_kind.id === "booking" && kit.cert.app_logic.ok && /^BadaClaude/.test(kit.cert.app_made_by) && kit.cert.unknown_prior.every(x => x.status === "proved") && kit.names.includes("audit/estimate.bada"), "成果物: 証明書は 10 項目とも一致、封印とハッシュが合う。アプリ本体は BadaClaude が作った「予約」の型");
  ok(/作成元: BadaClaude \(Bada の生成プログラム/.test(info) || /BadaClaude \(Bada の生成プログラム/.test(info), "成果物の欄に、アプリ本体の作成元 (BadaClaude) が出る", info);
  const dl = p.waitForEvent("download"); await p.click("#delivbtns button:has-text('検算の報告')"); const file = await dl;
  ok(file.suggestedFilename() === "bada-booking-audit.md" && /BadaClaude \(Bada で再計算\)/.test(fs.readFileSync(await file.path(), "utf8")), "検算の報告を保存できる");
  const Pk = require("../src/packager.js"), want = Pk.build(kit.app);
  for (const [label, i] of [["Android の APK", 0], ["Windows の EXE", 1], ["Ubuntu の deb", 2]]) {
    const w = p.waitForEvent("download"); await p.click("#delivbtns button:has-text('" + label + "')"); const f = await w, got = fs.readFileSync(await f.path());
    ok(f.suggestedFilename() === want.files[i].name && got.equals(Buffer.from(want.files[i].bytes)), "📦 " + label + " を保存できる (" + got.length + " バイト。Node で作ったものと同じ)", f.suggestedFilename() + " " + got.length);
  }
  ok(/📦 のボタンで、Android の APK・Windows の EXE・Ubuntu の deb をそのまま保存できます/.test(info), "成果物の欄に、パッケージを保存できることが書いてある");
  if (shots) await p.screenshot({ path: path.join(shots, "mostik-1-delivered.png") });

  console.log("相談: /mostik・/gpt・/claude");
  await send(p, "/mostik");
  let t = await lastLocal(p);
  ok(/BadaGPT — 検証役/.test(t) && /まだ起動していません/.test(t) && /この会議の検算: BadaGPT の検算 7 \/ 7/.test(t) && /この端末だけに表示/.test(t), "/mostik: 接続の状態 (会議には送らない)", t);
  await send(p, "/gpt 検算");
  t = await lastLocal(p);
  ok(/○ G1 実装工数: Σ 工数 11 × 対応環境の係数 27\/20 = 297\/20 \(= 14\.85\)/.test(t) && /weeks := \[2, 2\.5, 1, 2\.5, 3\]/.test(t), "/gpt 検算: 厳密値と Bada のプログラム");
  await send(p, "/gpt Σ k^2 = n(n+1)(2n+1)/5");
  t = await lastLocal(p);
  ok(/反証/.test(t) && /証明完了/.test(t) && /BadaClaude に引き継げます/.test(t), "/gpt: 誤った等式を反証して修正");
  await send(p, "/claude 論文を作成して");
  t = await lastLocal(p);
  ok(/BadaGPT で扱った主張を引き継ぎました/.test(t) && /定理/.test(t) && /paper\.tex/.test(t), "/claude: BadaGPT の主張が橋を渡って届き、論文になる", t.slice(0, 200));
  await send(p, "/claude 計算 zeta(2)");
  ok(/1\.64493/.test(await lastLocal(p)), "/claude 計算 zeta(2)");
  await send(p, "/prior 6 | n^3 - n");
  ok(/∎ 証明 — 剰余系の全数検査/.test(await lastLocal(p)), "/prior: 未知事前エンジンが整除性を証明");
  await send(p, "/prior リーマン予想は正しい");
  ok(/不明/.test(await lastLocal(p)), "/prior: 判定できない命題は不明");
  await send(p, "/prior 交信");
  t = await lastLocal(p);
  ok(/二進のフレームで送りました/.test(t) && /不一致 ✗ 反証/.test(t), "/prior 交信: 受け手が偽の主張を退ける");
  await send(p, "/mostik");
  ok(/起動済み \(文書 \d+ 件\)/.test(await lastLocal(p)), "/mostik: BadaClaude の頭脳が起動済みになる");
  ok(await p.evaluate(() => BadaMostikApp.meeting().msgs.length) === 12, "相談は議事録に入らない (会議には送らない)");
  if (shots) await p.screenshot({ path: path.join(shots, "mostik-2-consult.png") });

  console.log("議事録・設定の画面・納品されたアプリ本体");
  const md = await p.evaluate(() => BadaMostikApp.minutes());
  ok(/## プラグイン: Mostik \(橋\)/.test(md) && /\| G6 \| 期限 \| ○ 一致 \|/.test(md), "議事録に検算の節が入る");
  await p.keyboard.press("F10");
  ok(await p.isVisible("#linkinfo") && /BadaGPT[\s\S]*BadaClaude[\s\S]*未知事前エンジン[\s\S]*言語モデルではない/.test(await p.textContent("#linkinfo")), "F10 の画面に、つないである AI の説明が出る");
  if (shots) await p.screenshot({ path: path.join(shots, "mostik-3-ai.png") });
  await p.keyboard.press("F10");
  const plugs = await p.evaluate(() => BadaMostikApp.plugins.plugins.map(x => x.id));
  ok(["gpt", "claude", "prior", "mostik", "vision", "penrose", "yamaguchi", "telepathy", "galois", "quantum", "agent", "evolve", "company", "dojo", "zeta", "gamma", "family"].every(id => plugs.includes(id)), "プラグインの一覧に 17 ある (画像の読み取り・PenroseStudio・Yamaguchi Generator・Bada Telepathy 合奏版・賛否の分析・擬似量子・検査官・自己進化・役職と、結合した道場・ζ-Entropy・Omega-Gamma・一家を含む)", plugs.join());
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mostik-")), appFile = path.join(tmp, "app.html"); fs.writeFileSync(appFile, kit.app);
  const app = await open({ width: 420, height: 800 }); await app.goto("file://" + appFile);
  await app.fill("#title", "田中様"); await app.click("button.primary");
  ok(/田中様/.test(await app.textContent("#list")) && /受け付けました/.test(await app.textContent("#msg")) && (await app.$$("#slots .taken")).length === 1, "納品されたアプリ本体 (予約の型): 予約を受け付けて、空き枠が埋まる");
  await app.fill("#title", "佐藤様"); await app.click("button.primary");
  ok(/「田中様」の予約と重なるので、受け付けません/.test(await app.textContent("#msg")) && /予約 1 件/.test(await app.textContent("#count")), "同じ時間の予約は受け付けない");
  ok(/予約.*アプリ/.test(await app.textContent("h1")) && /BadaClaude が Bada のプログラムで作った「予約」の型/.test(await app.textContent("main")), "アプリ本体は BadaClaude が作ったもの (企画の題名と型が入る)");
  await app.click("nav button[data-tab='features']");
  const nf = await app.$$eval("#features button", b => b.length);
  await app.click("#features button >> nth=0"); await app.click("#features button >> nth=0");
  ok(nf === 5 && await app.textContent("#features button >> nth=0") === "完了" && /進み具合 [1-9]\d*%/.test(await app.textContent("#progress")) && !(await app.isVisible("#list")), "機能の画面: 進み具合を切り替えると進捗が出る", await app.textContent("#progress"));
  await app.click("nav button[data-tab='plan']"); await app.fill("#start", "2027-01-04"); await app.dispatchEvent("#start", "change");
  const dates = await app.$$eval("#milestones td.date", c => c.map(x => x.textContent));
  ok(dates.length >= 4 && dates.every(x => /^2027-\d\d-\d\d$/.test(x)) && dates.join() === dates.slice().sort().join(), "日程の画面: 開始日から各工程の日付が出る", dates.join(" "));
  await app.click("nav button[data-tab='export']"); await app.click("#dump");
  const dump = JSON.parse(await app.inputValue("#io"));
  ok(dump.kind === "booking" && dump.saved.start === "2027-01-04" && dump.saved.main.bookings[0].name === "田中様" && Object.values(dump.saved.status)[0] === 2, "書き出しの画面: 予約・進み具合・開始日が JSON になる");
  await app.reload();
  ok(/田中様/.test(await app.textContent("#list")), "開き直しても記録が残る (端末の中に保存)");
  if (shots) { await app.screenshot({ path: path.join(shots, "mostik-4-app-booking.png"), fullPage: true }); }
  await app.close();

  console.log("いろいろな型のアプリ (配布版の画面の中で作って、開いて動かす)");
  const KINDS = [
    ["ネットショップを作りたい", "shop", async a => { await a.fill("#title", "ノート"); await a.fill("input[aria-label='値段']", "120"); await a.fill("input[aria-label='在庫']", "5"); await a.click("button.primary >> nth=0");
      for (let i = 0; i < 3; i++) await a.click("#list button:has-text('カートへ')"); const total = await a.textContent("#total"); await a.click("#order");
      return total === "396 円" && /注文 1 件 · 売上の合計 396 円/.test(await a.textContent("#count")) && /在庫 2/.test(await a.textContent("#list")); }],
    ["英単語の学習アプリ", "learn", async a => { await a.click("#sample"); const n = (await a.$$("#list li")).length; await a.click("#reveal"); const back = await a.textContent("#back"); await a.click("#right");
      return n >= 8 && /^[○×]/.test(back) && /答えた回数 1 · 正答率 100%/.test(await a.textContent("#count")) && /箱 2 · 3 日後/.test(await a.textContent("#list")); }],
    ["体重の記録アプリ", "health", async a => { for (const [d, v] of [["2027-01-04", "62"], ["2027-01-05", "64.5"], ["2027-01-06", "63"]]) { await a.fill("input[type=date]", d); await a.fill("#title", v); await a.click("button.primary"); }
      return !!(await a.$("#chart polyline")) && /記録 3 件 · 平均 63\.17 · 最小 62 · 最大 64\.5/.test(await a.textContent("#count")) && /累計 465/.test(await a.textContent("#ramp")); }],
    ["家計簿アプリを 2か月で作りたい", "ledger", async a => { await a.fill("input[aria-label='分類']", "食費"); await a.fill("#title", "3000"); await a.click("button.primary");
      await a.selectOption("select[aria-label='収入か支出か']", "1"); await a.fill("input[aria-label='分類']", "給料"); await a.fill("#title", "200000"); await a.click("button.primary");
      return await a.textContent("#balance") === "197000 円" && /食費/.test(await a.textContent("#cats")) && /12 か月の合計は 153000 円/.test(await a.textContent("#savings")); }],
    ["タスク管理アプリを作りたい", "todo", async a => { for (const t of ["設計", "実装"]) { await a.fill("#title", t); await a.click("button.primary"); }
      await a.click("[data-col='0'] li >> nth=0 >> button[aria-label='進める']"); await a.click("[data-col='1'] li >> nth=0 >> button[aria-label='進める']"); await a.click("[data-col='0'] li >> nth=0 >> button[aria-label='進める']");
      return /進み具合 75% · やること 0 · 作業中 1 · 完了 1/.test(await a.textContent("#count")); }],
    ["習慣トラッカー", "habit", async a => { await a.fill("#title", "読書"); await a.click("button.primary"); await a.click("#list button:has-text('今日やった')");
      return /連続 1 日 · 1 ポイント · 全部で 1 日/.test(await a.textContent("#list")) && (await a.$$("#list .chip.on")).length === 1; }],
    ["パズルゲーム", "game", async a => { const ans = await a.evaluate(() => LOGIC.board(state.main.seed).answer); for (const i of ans) await a.click("#cells button >> nth=" + i);
      return /できました。\+31 点 \(連続 1 回\)/.test(await a.textContent("#msg")) && /得点 31 · 連続 1 回 · 解いた数 1/.test(await a.textContent("#count")); }],
    ["社内のチャット", "board", async a => { await a.fill("input[aria-label='名前']", "田中"); await a.fill("#title", "明日は 10 時から"); await a.click("button.primary"); await a.fill("input[aria-label='名前']", "佐藤"); await a.fill("#title", "了解です"); await a.click("button.primary");
      await a.fill("input[type=search]", "了解"); return /1 件 \(全 2 件\) · 書いた人 2 人 \(1 対 1 の組は 1 通り\)/.test(await a.textContent("#count")) && /ほかの端末には届きません/.test(await a.textContent("#count")); }],
    ["分数の電卓", "calc", async a => { await a.fill("#title", "1/3 + 1/6"); await a.click("button.primary"); const r1 = await a.textContent("#result"); await a.fill("#title", "7 ÷ (1/2 + 1/3)"); await a.click("button.primary"); const r2 = await a.textContent("#result");
      await a.fill("#title", "1/0"); await a.click("button.primary"); return r1 === "1/2" && r2 === "42/5" && /0 では割れません/.test(await a.textContent("#msg")); }],
    ["日記とメモのアプリ", "notes", async a => { await a.fill("#title", "買い物"); await a.fill("textarea", "牛乳 #家"); await a.click("button.primary"); await a.fill("#title", "会議"); await a.fill("textarea", "資料 #仕事"); await a.click("button.primary");
      await a.click("#tags button:has-text('#家')"); return /1 件 \(全 2 件\)/.test(await a.textContent("#count")) && /買い物/.test(await a.textContent("#list")); }],
    ["在庫管理", "table", async a => { await a.fill("#title", "ねじ, M3"); await a.fill("input[aria-label='区分']", "部品"); await a.fill("input[aria-label='数量']", "12"); await a.fill("input[aria-label='単価']", "300"); await a.click("button.primary");
      await a.click("#csvout"); const csv = await a.inputValue("#csv"); await a.click("#csvin");
      return csv === '名前,区分,数量,単価\n"ねじ, M3",部品,12,300' && /2 行 \(全 2 行\) · 数量の合計 24 · 金額の合計 7200 円/.test(await a.textContent("#count")); }],
    ["資料集のアプリ", "library", async a => { const empty = await a.textContent("#libempty"); await a.fill("#libown", "りんごは赤い。みかんは橙色。\nりんごとみかんを並べる。"); await a.click("#libadd"); await a.fill("#libq", "りんご みかん"); const c = await a.textContent("#libcount"); await a.click(".libmark >> nth=0");
      return /資料がまだありません/.test(empty) && /2 段落に見つかりました \(言葉の回数: りんご 2 回、みかん 2 回\)/.test(c) && /しおり \(1 件\)/.test(await a.textContent("#main")) && /自分で足した資料 段落 1/.test(await a.textContent("#libmarks")); }],
    ["便利な道具", "records", async a => { await a.fill("#title", "田中様 10 時"); await a.click("button.primary"); return /田中様 10 時/.test(await a.textContent("#list")) && /1 件 \(全 1 件・済み 0 件\)/.test(await a.textContent("#count")); }]
  ];
  for (const [agenda, id, drive] of KINDS) {
    const q = await open(); await send(q, agenda); await delivered(q);
    const got = await q.evaluate(() => { const d = BadaMostikApp.delivery(); return { html: d.files["index.html"], kind: d.audit.made && d.audit.made.kind && d.audit.made.kind.id, ok: d.audit.ok, logic: d.audit.logic && d.audit.logic.ok, kit: BadaMostikLink.verifyKit(d.files).ok }; });
    await q.close();
    const f = path.join(tmp, id + ".html"); fs.writeFileSync(f, got.html);
    const a = await open({ width: 420, height: 800 }); a.setDefaultTimeout(5000); await a.goto("file://" + f);
    let worked = false, err = ""; try { worked = await drive(a); } catch (e) { err = e.message; }
    await a.reload(); const kept = (await a.textContent("#main")).length > 40;
    ok(got.kind === id && got.ok && got.logic && got.kit && worked && kept, "「" + agenda + "」→ " + id + " の型: 検算と封印が合い、画面が動き、開き直しても残る", [got.kind, got.ok, got.logic, got.kit, worked, kept, err].join(" "));
    if (shots) await a.screenshot({ path: path.join(shots, "kind-" + id + ".png"), fullPage: true });
    await a.close();
  }
  console.log("リーマン予想解析アプリ (配布版の画面の中で作って、開いて動かす)");
  const makeApp = async (agenda, id) => {
    const q = await open(); await send(q, agenda); await delivered(q);
    const got = await q.evaluate(() => { const d = BadaMostikApp.delivery(); return { html: d.files["index.html"], kind: d.audit.made && d.audit.made.kind && d.audit.made.kind.id, ok: d.audit.ok, logic: d.audit.logic && d.audit.logic.ok, kit: BadaMostikLink.verifyKit(d.files).ok, pk: d.packages && d.packages.id }; });
    await q.close(); got.file = path.join(tmp, id + ".html"); fs.writeFileSync(got.file, got.html); return got;
  };
  {
    const got = await makeApp("リーマン予想解析アプリ", "riemann"), a = await open({ width: 420, height: 800 }); a.setDefaultTimeout(20000); await a.goto("file://" + got.file);
    ok(got.kind === "riemann" && got.ok && got.logic && got.kit && got.pk === "bada-riemann" && await a.title() === "リーマン予想解析アプリ", "「リーマン予想解析アプリ」→ riemann の型: 検算 (BadaGPT・未知事前エンジンとの零点の照合を含む) と封印が合う", [got.kind, got.ok, got.logic, got.kit, got.pk].join(" "));
    await a.click("form button.primary");
    const c1 = await a.textContent("#count"), n1 = (await a.$$("#list li")).length, first = await a.textContent("#list li >> nth=0"), dots = (await a.$$("#chart circle")).length;
    ok(/零点 29 個 \(0 < t < 100\)/.test(c1) && /つじつまが合う/.test(c1) && n1 === 29 && first === "t = 14.13472514" && dots === 13 && !!(await a.$("#chart polyline")), "高さ 100 まで: 零点 29 個、最初は t = 14.13472514、Z(t) のグラフに零点の丸", [c1, n1, first, dots].join(" | "));
    await a.click("#strip"); const sm = await a.textContent("#stripmsg");
    ok(/帯の中の零点 29 個 \(整数からのずれ 0\)、臨界線の上の零点 29 個。同じ数なので/.test(sm), "偏角の原理: 帯の中の零点の数が、臨界線の上の数と同じ", sm);
    await a.fill("#point", "1000"); await a.click("#eval"); const pm = await a.textContent("#pointmsg");
    ok(/Z\(t\) = 0\.99779464 \(オイラー・マクローリン\)、0\.9977946\d \(リーマン・ジーゲル\)/.test(pm), "1 点の値: 2 つの計算法が合う (t = 1000)", pm);
    await a.fill("#title", "10000"); const t0 = Date.now(); await a.click("form button.primary"); const c2 = await a.textContent("#count"), ms = Date.now() - t0;
    ok(/零点 10142 個 \(0 < t < 10000\)/.test(c2) && /つじつまが合う/.test(c2) && (await a.$$("#list li")).length === 200 && await a.isDisabled("#strip"), "高さ 10000 まで: 零点 10142 個 (近い零点の見落としを、刻みを細かくして拾う。" + ms + " ミリ秒)", c2);
    await a.reload(); const wide = await a.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    ok(await a.inputValue("#title") === "10000" && wide && /証明でも反証でもありません/.test(await a.textContent("#main")), "開き直しても範囲が残る。幅に収まる。限界が書いてある");
    await a.fill("#title", "100"); await a.click("form button.primary");
    if (shots) await a.screenshot({ path: path.join(shots, "kind-riemann.png"), fullPage: true });
    await a.close();
  }

  console.log("音声認識アプリ (にせのマイクに合成音声を流して、登録と聞き分けを通す)");
  {
    const got = await makeApp("音声認識アプリを作りたい", "speech"), cp = require("child_process"), have = c => { try { cp.execFileSync("which", [c]); return true; } catch (e) { return false; } };
    ok(got.kind === "speech" && got.ok && got.logic && got.kit && got.pk === "bada-speech", "「音声認識アプリを作りたい」→ speech の型: 検算と封印が合う", [got.kind, got.ok, got.logic, got.kit, got.pk].join(" "));
    if (!have("espeak-ng") || !have("ffmpeg")) console.log("  (espeak-ng と ffmpeg が無いので、マイクを通す確認は飛ばします)");
    else {
      // 合成音声を、前後に無音を付けた 48000 Hz の WAV にする。Chromium が、これをマイクの音として繰り返し流す
      const voice = (name, text, speed, pitch) => { const raw = path.join(tmp, name + "-raw.wav"), out = path.join(tmp, name + ".wav"); cp.execFileSync("espeak-ng", ["-v", "ja", "-s", String(speed), "-p", String(pitch), "-w", raw, text]);
        cp.execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-af", "adelay=900,apad=pad_dur=1.3", "-ar", "48000", "-ac", "1", out]); return out; };
      const profile = fs.mkdtempSync(path.join(tmp, "mic-")), errs = [];
      const withMic = async (wav, fn) => { const ctx = await chromium.launchPersistentContext(profile, { viewport: { width: 420, height: 800 }, deviceScaleFactor: shots ? 2 : 1, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--use-file-for-fake-audio-capture=" + wav] });
        const a = ctx.pages()[0] || await ctx.newPage(); a.on("pageerror", e => errs.push(e.message)); a.setDefaultTimeout(15000); await a.goto("file://" + got.file); let r; try { r = await fn(a); } catch (e) { r = "失敗: " + e.message.split("\n")[0]; } await ctx.close(); return r; };
      const learn = (label, wav) => withMic(wav, async a => { await a.fill("#title", label); await a.click("#learn"); await a.waitForFunction(l => Array.from(document.querySelectorAll("#list li .t")).some(e => e.textContent === l), label); return await a.textContent("#spmsg"); });
      const listen = (wav, shot) => withMic(wav, async a => { await a.click("#listen"); await a.waitForFunction(() => document.getElementById("heard").textContent !== ""); const r = { heard: await a.textContent("#heard"), score: await a.textContent("#score"), text: await a.inputValue("#text") }; if (shot && shots) await a.screenshot({ path: path.join(shots, "kind-speech.png"), fullPage: true }); return r; });
      const l1 = await learn("はい", voice("hai", "はい", 150, 50)), l2 = await learn("いいえ", voice("iie", "いいえ", 150, 50)), l3 = await learn("すすむ", voice("susumu", "すすむ", 150, 50));
      ok(/「はい」を登録しました/.test(l1) && /「いいえ」を登録しました/.test(l2) && /「すすむ」を登録しました/.test(l3), "マイクの音から、3 つの言葉を登録できる", [l1, l2, l3].join(" | "));
      const h1 = await listen(voice("hai2", "はい", 170, 56)), h2 = await listen(voice("iie2", "いいえ", 135, 45)), h3 = await listen(voice("susumu2", "すすむ", 165, 54), true), h4 = await listen(voice("other", "こんにちは", 150, 50));
      ok(h1.heard === "はい" && h2.heard === "いいえ" && h3.heard === "すすむ", "速さと高さを変えた声でも、登録した言葉を聞き分ける (はい・いいえ・すすむ)", JSON.stringify([h1, h2, h3]));
      ok(/はい/.test(h3.text) && /いいえ/.test(h3.text) && /すすむ$/.test(h3.text) && /「すすむ」と聞き取りました。 距離 \d/.test(h3.score), "聞き取った言葉が並び、開き直しても残る。距離が表示される", h3.text + " | " + h3.score);
      ok(h4.heard === "?" && /聞き取れませんでした/.test(h4.score), "登録していない言葉 (こんにちは) は「聞き取れませんでした」になる", JSON.stringify(h4));
      ok(errs.length === 0, "音声認識アプリのページのエラーなし", errs.join(" | "));
    }
    // マイクの無い環境 (許可しない) での表示
    const a = await open({ width: 420, height: 800 }); await a.goto("file://" + got.file); await a.fill("#title", "はい"); await a.click("#learn"); await a.waitForFunction(() => /マイクを使えません|この環境では/.test(document.getElementById("spmsg").textContent), null, { timeout: 15000 }).catch(() => { });
    const noMic = await a.textContent("#spmsg"), wide = await a.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    ok(/マイクを使えません|この環境では、マイクを使えません/.test(noMic) && wide && await a.isDisabled("#listen") && /言葉 0 個/.test(await a.textContent("#count")) && !!(await a.$("#dictnote")), "マイクが使えないときは、その旨を表示する (落ちない)", noMic);
    await a.close();
  }

  console.log("一覧に無いアプリ (機能の説明から組み立てて、開いて動かす)");
  const add = async (a, vals) => { for (const [k, v] of Object.entries(vals)) { const sel = "[aria-label='" + k + "']"; if (v === true) await a.check(sel); else await a.fill(sel, v); } await a.click("form button.primary"); };
  const CUSTOM = [
    ["読書記録アプリを作りたい。本の題名、著者、読んだ日、評価(1〜5)、感想を記録して、月ごとの冊数と平均の評価を見たい", "book", "読書記録アプリ", async a => {
      await add(a, { "本の題名": "坊っちゃん", "著者": "夏目漱石", "読んだ日": "2027-01-04", "評価": "4", "感想": "痛快" }); await add(a, { "本の題名": "銀河鉄道の夜", "著者": "宮沢賢治", "読んだ日": "2027-02-01", "評価": "5", "感想": "静か" });
      const st = await a.textContent("#stats"), mo = await a.$$eval("#months li", x => x.map(e => e.textContent)); await a.fill("input[type=search]", "宮沢");
      return /評価合計 9 · 平均 4\.5/.test(st) && mo.length === 2 && /2027-02.*1 件 · 評価の合計 5 · 平均 5/.test(mo[0]) && /1 件 \(全 2 件\)/.test(await a.textContent("#count")) && /銀河鉄道の夜/.test(await a.textContent("#list")); }],
    ["筋トレ記録アプリ。項目: 種目、回数、重さ(kg)、日付。種目ごとの合計とグラフがほしい", "gym", "筋トレ記録アプリ", async a => {
      await add(a, { "種目": "スクワット", "回数": "10", "重さ": "60", "日付": "2027-01-04" }); await add(a, { "種目": "ベンチ", "回数": "8", "重さ": "42.5", "日付": "2027-01-05" }); await add(a, { "種目": "スクワット", "回数": "12", "重さ": "62.5", "日付": "2027-01-06" });
      const g = await a.$$eval("#groups li", x => x.map(e => e.textContent));
      return !!(await a.$("#chart polyline")) && /スクワット2 件 · 回数の合計 22 · 平均 11/.test(g[0]) && /重さ合計 165 · 平均 55/.test(await a.textContent("#stats")); }],
    ["ポモドーロタイマーのアプリ", "timer", "ポモドーロタイマーアプリ", async a => { await a.fill("input[aria-label='分']", "2"); await a.dispatchEvent("input[aria-label='分']", "change"); await a.click("#tstart"); await a.waitForTimeout(2300); await a.click("#tstop");
      const t = await a.textContent("#clock"); return /^1:5[6-8]$/.test(t) && !(await a.$("form")); }],
    ["飲み会の幹事を抽選で決めるアプリ", "lot", "飲み会の幹事を抽選で決めるアプリ", async a => { for (const n of ["田中", "佐藤", "鈴木"]) await add(a, { "名前": n }); await a.click("#pick"); return ["田中", "佐藤", "鈴木"].includes(await a.textContent("#picked")); }],
    ["試験までのカウントダウン。試験の名前と期限を登録して、あと何日か表示する", "exam", "試験までのカウントダウンアプリ", async a => { const far = await a.evaluate(() => { const d = new Date(Date.now() + 10 * 86400000); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); });
      await add(a, { "試験の名前": "英語", "期限": "2099-12-31" }); await add(a, { "試験の名前": "数学", "期限": far }); const li = await a.$$eval("#list li", x => x.map(e => e.textContent)); return /数学.*あと 10 日/.test(li[0]) && /英語.*あと \d+ 日/.test(li[1]); }],
    ["来客の人数を数えるカウンターアプリ", "count", "来客の人数を数えるカウンターアプリ", async a => { for (let i = 0; i < 4; i++) await a.click("#plus"); await a.click("#minus"); return await a.textContent("#counter") === "3"; }],
    ["買い物リスト。品名、個数、買ったかどうかを入力する", "buy", "買い物リストアプリ", async a => { await add(a, { "品名": "牛乳", "個数": "2" }); await add(a, { "品名": "卵", "個数": "10", "買ったかどうか": true }); await a.click("#list li >> nth=1 >> button:has-text('未了')");
      return /2 \/ 2 件 \(100%\)/.test(await a.textContent("#done")) && /個数合計 12 · 平均 6/.test(await a.textContent("#stats")); }]
  ];
  for (const [agenda, id, title, drive] of CUSTOM) {
    const q = await open(); await send(q, agenda); await delivered(q);
    const got = await q.evaluate(() => { const d = BadaMostikApp.delivery(); return { html: d.files["index.html"], kind: d.audit.made && d.audit.made.kind && d.audit.made.kind.id, ok: d.audit.ok, logic: d.audit.logic && d.audit.logic.ok, kit: BadaMostikLink.verifyKit(d.files).ok, pk: d.packages && d.packages.id }; });
    const info = await q.textContent("#delivinfo"), notes = await q.textContent("body");
    await q.close();
    const f = path.join(tmp, "custom-" + id + ".html"); fs.writeFileSync(f, got.html);
    const a = await open({ width: 420, height: 800 }); a.setDefaultTimeout(5000); await a.goto("file://" + f);
    const shown = await a.title() === title && /一覧の型ではありません/.test(await a.textContent("main"));
    let worked = false, err = ""; try { worked = await drive(a); } catch (e) { err = e.message; }
    await a.reload(); const kept = (await a.textContent("#main")).length > 8, wide = await a.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    ok(got.kind === "custom" && got.ok && got.logic && got.kit && /^bada-custom[0-9a-f]{8}$/.test(got.pk) && shown && worked && kept && wide && /一覧に無いので組み立てる/.test(notes), "「" + agenda.slice(0, 24) + "…」→ 組み立て「" + title + "」: 検算と封印が合い、画面が動き、開き直しても残る", [got.kind, got.ok, got.logic, got.kit, got.pk, shown, worked, kept, wide, err, info.slice(0, 80)].join(" "));
    if (shots) await a.screenshot({ path: path.join(shots, "custom-" + id + ".png"), fullPage: true });
    await a.close();
  }
  console.log("要望どおりに作る: 2 つのアプリを 1 つに、作ったアプリをその場で開く、作れないものは知らせる");
  {
    const q = await open(); await send(q, "音声認識アプリとリーマン予想解析アプリを作ってください"); await delivered(q);
    const got = await q.evaluate(() => { const d = BadaMostikApp.delivery(), k = d.audit.made.kind; return { kind: k.id, parts: k.suite.map(x => x.id).join(), ok: d.audit.ok, logic: d.audit.logic && d.audit.logic.ok, nc: d.audit.logic.cases.length, nb: d.audit.logic.behaviors.length, kit: BadaMostikLink.verifyKit(d.files).ok, pk: d.packages.id, mic: BadaMostikPackager.identify(d.files["index.html"]).perms.length }; });
    ok(got.kind === "suite" && got.parts === "speech,riemann" && got.ok && got.logic && got.nc === 6 && got.nb === 13 && got.kit && /^bada-suite[0-9a-f]{8}$/.test(got.pk) && got.mic === 1, "「音声認識アプリとリーマン予想解析アプリを作ってください」→ 2 つをまとめた 1 つのアプリ。どちらの検算も合い、封印も合う", JSON.stringify(got));
    const title = await q.textContent("#madetitle"), line = await q.textContent("#madeline0"), said = await lastLocal(q), top = await q.evaluate(() => document.getElementById("deliv").firstElementChild.id);
    ok(title === "✅ アプリが出来ました: 音声認識・リーマン予想解析アプリ" && /要望の 2 つを 1 つにまとめました: 音声認識、リーマン予想解析/.test(line) && top === "madebox" && /アプリが出来ました: 「音声認識・リーマン予想解析アプリ」/.test(said) && /▶ アプリを開く/.test(said), "納品されると、成果物の欄の先頭と記録に、何が出来たかが出る", [title, line, top, said].join(" | "));
    await q.click("#madeopen"); const f = q.frameLocator("#appframe");
    const tabsText = await f.locator("nav button").allTextContents();
    ok(await q.isVisible("#appview") && tabsText.join() === "音声認識,リーマン予想解析,機能,日程,書き出し" && await f.locator("#listen").isVisible() && !(await f.locator("#from").count()), "▶ アプリを開く: その場でアプリが開き、最初の型 (音声認識) の画面が出る", tabsText.join());
    await f.locator("nav button[data-part='1']").click(); await f.locator("#main form button.primary").click();
    const c1 = await f.locator("#count").textContent(), sel = await f.locator("nav button[aria-selected='true']").allTextContents();
    ok(/零点 29 個 \(0 < t < 100\)/.test(c1) && sel.join() === "リーマン予想解析" && !(await f.locator("#listen").count()), "ボタンでリーマン予想解析に切り替えて、零点 29 個を求める", c1 + " " + sel.join());
    await f.locator("#title").fill("50"); await f.locator("#main form button.primary").click(); await f.locator("nav button[data-part='0']").click();
    const back = await f.locator("#count").textContent(); await f.locator("nav button[data-tab='features']").click(); const feat = await f.locator("#tab-main").isHidden();
    await f.locator("nav button[data-part='1']").click(); const kept = await f.locator("#title").inputValue();
    ok(/言葉 0 個/.test(back) && feat && kept === "50" && await f.locator("#tab-main").isVisible(), "型ごとに記録が別々に残り、機能・日程・書き出しの画面とも行き来できる", [back, feat, kept].join(" | "));
    if (shots) await q.screenshot({ path: path.join(shots, "mostik-5-open-app.png") });
    await q.click("#appviewclose");
    ok(!(await q.isVisible("#appview")) && await q.isVisible("#madeopen"), "閉じると元の画面に戻る");
    if (shots) { await q.locator("#madebox").scrollIntoViewIfNeeded(); await q.screenshot({ path: path.join(shots, "mostik-6-made.png") }); }
    await q.close();

    const many = [["電卓と家計簿が一緒になったアプリ", "calc,ledger", "電卓・家計簿アプリ"], ["タスク管理と習慣トラッカーと電卓", "todo,habit,calc", "タスク・習慣・電卓アプリ"]];
    for (const [agenda, parts, name] of many) {
      const m = await makeApp(agenda, "suite-" + parts.replace(/,/g, "-")), a = await open({ width: 420, height: 800 }); a.setDefaultTimeout(5000); await a.goto("file://" + m.file);
      let worked = false, err = "";
      try {
        const n = parts.split(",").length; let seen = 0;
        for (let i = 0; i < n; i++) { await a.click("nav button[data-part='" + i + "']"); if ((await a.textContent("#main")).length > 20) seen++; }
        await a.click("nav button[data-part='" + parts.split(",").indexOf("calc") + "']"); await a.fill("#title", "1/3 + 1/6"); await a.click("#main button.primary"); const r = await a.textContent("#result");
        await a.reload(); worked = seen === n && r === "1/2" && await a.title() === name && await a.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      } catch (e) { err = e.message.split("\n")[0]; }
      ok(m.kind === "suite" && m.ok && m.logic && m.kit && worked, "「" + agenda + "」→ " + parts + " をまとめたアプリ: 検算と封印が合い、どの型の画面も動く", [m.kind, m.ok, m.logic, m.kit, worked, err].join(" "));
      if (shots) await a.screenshot({ path: path.join(shots, "suite-" + parts.replace(/,/g, "-") + ".png"), fullPage: true });
      await a.close();
    }

    for (const [agenda, want] of [["話した言葉を文字にするアプリ", "speech"], ["しゃべった内容をテキストにしたい", "speech"], ["RH の検証ツール", "riemann"], ["日記とメモのアプリ", "notes"], ["毎日の体重を記録するアプリ", "health"]]) {
      const k = await p.evaluate(a => { const k = BadaMostikLink.chooseKind({ agenda: a, domain: "一般" }); return k && k.id; }, agenda);
      ok(k === want, "言い回し: 「" + agenda + "」→ " + want, k);
    }

    const w = await open(); await send(w, "天気予報アプリ"); await delivered(w);
    const wt = await w.textContent("#madetitle"), wl = await w.textContent("#madebox"), ws = await lastLocal(w), wh = await w.evaluate(() => BadaMostikApp.delivery().files["index.html"]);
    ok(/^⚠ 要望どおりには作れませんでした/.test(wt) && /作れなかった部分: 「天気」\(外部のデータや通信が要る\)/.test(wl) && /要望から、作るアプリを読み取れませんでした/.test(wl) && /生成 AI \(F10\)/.test(wl) && /要望どおりには作れませんでした/.test(ws) && /id='fallback'/.test(wh) && /id='cannot'/.test(wh), "作れない要望 (天気予報アプリ) は、作ったふりをせず、作れないことと理由を知らせる", wt + " | " + wl.slice(0, 200));
    await w.close();
    const y = await open(); await send(y, "予約と決済ができるアプリ"); await delivered(y);
    const yt = await y.textContent("#madetitle"), yl = await y.textContent("#madebox"), yn = await y.evaluate(() => Array.from(document.querySelectorAll("#log .msg.decide .plug"), e => e.textContent).filter(t => /Mostik/.test(t)).join(""));
    ok(/^✅ アプリが出来ました: 予約/.test(yt) && /作れなかった部分: 「決済」\(サーバーやほかの端末との通信が要る\)/.test(yl) && /⚠ 作れない部分: 「決済」/.test(yn), "作れる部分は作り、作れない部分 (決済) は知らせる。決定の注記にも出る", yt + " | " + yn);
    await y.close();
  }

  await send(p, "/mostik 読む 映画の感想アプリで題名・ジャンル・観た日・点数・ひとことを残す。ジャンルごとの平均を出す");
  ok(/項目: 題名 \(文字\)、ジャンル \(分類\)、観た日 \(日付\)、点数 \(数\)、ひとこと \(文字\)/.test(await lastLocal(p)) && /一覧に無いアプリとして/.test(await lastLocal(p)), "/mostik 読む: 説明文の読み取りを表示する");
  await send(p, "/mostik 型");
  ok(/作れるアプリの型 \(17 種類\)/.test(await lastLocal(p)) && /● 家計簿 — /.test(await lastLocal(p)), "/mostik 型: 型の一覧");

  console.log("思念波交信アプリ (mostik): 説明から作り、音の波で意味を受け渡す");
  {
    const ask = "ロシアのエンジニアが作ったテキストを介さずにコンピューター同士で交信できるmostikというアプリを作ってください";
    const got = await makeApp(ask, "mostik"), a = await open({ width: 420, height: 800 }); a.setDefaultTimeout(15000); await a.goto("file://" + got.file);
    ok(got.kind === "mostik" && got.ok && got.logic && got.kit && got.pk === "bada-mostik" && await a.title() === "思念波交信アプリ", "「テキストを介さずにコンピューター同士で交信できる mostik というアプリ」→ mostik の型: 検算と封印が合う", [got.kind, got.ok, got.logic, got.kit, got.pk].join(" "));
    for (const sym of [2, 28]) await a.click("#main button[data-sym='" + sym + "']");
    await a.fill("#num", "13"); await a.click("#addnum"); await a.click("#main button[data-sym='43']");
    const th = await a.textContent("#thought"), fr = await a.textContent("#freqs");
    ok(th === "賛成 納品 13 週" && /^波にすると: 3406 Hz → 594 Hz → 1813 Hz → /.test(fr) && /→ 3453 Hz/.test(fr), "意味を選ぶと思念が組まれ、送る周波数の並びが出る (文字は打たない)", th + " | " + fr);
    await a.click("#loop");
    const lp = await a.textContent("#mkmsg"), li = await a.textContent("#list li .t");
    ok(/波にしてから受け直しました: 賛成 納品 13 週/.test(lp) && li === "賛成 納品 13 週", "音を出さずに、波にしてから受け直す", lp);
    await a.click("#send"); const sent = await a.textContent("#mkmsg"); await a.reload();
    const n = await a.locator("#list li").count(), wide = await a.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    ok(/送りました: 賛成 納品 13 週|音を出せません/.test(sent) && n >= 1 && wide && /やり取り \d+ 件/.test(await a.textContent("#count")), "波にして送る。記録は開き直しても残り、幅 420 でも横にはみ出さない", sent + " " + n);
    if (shots) await a.screenshot({ path: path.join(shots, "kind-mostik.png"), fullPage: true });
    await a.close();
    // 別の端末が出した音の代わりに、アプリと同じ計算で作った波を WAV にして、Chromium のマイクの音として流す
    const ML = new Function(got.html.match(/\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//)[1] + "\nreturn LOGIC;")();
    const wavOf = (name, syms, mangle) => {
      const x = ML.wave(ML.frame(syms)); if (mangle) for (let i = 0; i < ML.TONE; i++) x[800 + 2 * (ML.TONE + ML.GAP) + i] = 0.5 * Math.sin(2 * Math.PI * ML.bin(mangle) / ML.N * i);
      const pad = 48000, n = x.length * 6 + 2 * pad, buf = Buffer.alloc(44 + 2 * n);
      buf.write("RIFF", 0); buf.writeUInt32LE(36 + 2 * n, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(48000, 24); buf.writeUInt32LE(96000, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(2 * n, 40);
      for (let i = 0; i < x.length * 6; i++) { const j = Math.floor(i / 6), f = (i % 6) / 6, v = x[j] + ((x[j + 1] || 0) - x[j]) * f; buf.writeInt16LE(Math.round(v * 0.6 * 32767), 44 + 2 * (pad + i)); }
      const file = path.join(tmp, name + ".wav"); fs.writeFileSync(file, buf); return file;
    };
    const profile = fs.mkdtempSync(path.join(tmp, "mk-")), errs = [];
    const hear = async (wav, until, shot) => { const ctx = await chromium.launchPersistentContext(profile, { viewport: { width: 420, height: 800 }, deviceScaleFactor: shots ? 2 : 1, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--use-file-for-fake-audio-capture=" + wav] });
      const b = ctx.pages()[0] || await ctx.newPage(); b.on("pageerror", e => errs.push(e.message)); b.setDefaultTimeout(20000); await b.goto("file://" + got.file); let r;
      try { await b.click("#listen"); await b.waitForFunction(re => new RegExp(re).test(document.getElementById("mkmsg").textContent), until); r = { msg: await b.textContent("#mkmsg"), list: await b.locator("#list li").evaluateAll(els => els.map(e => e.querySelector(".m").textContent.slice(0, 1) + ":" + e.querySelector(".t").textContent)) }; if (shot && shots) await b.screenshot({ path: path.join(shots, "kind-mostik-heard.png"), fullPage: true }); }
      catch (e) { r = { msg: "失敗: " + e.message.split("\n")[0] + " / " + await b.textContent("#mkmsg").catch(() => ""), list: [] }; }
      await ctx.close(); return r; };
    const h1 = await hear(wavOf("w1", [2, 28, 49, 51, 43]), "受け取りました"), h2 = await hear(wavOf("w2", [8, 32, 16, 38]), "受け取りました", true), h3 = await hear(wavOf("w3", [2, 28, 49], 40), "受け取れませんでした");
    ok(/受け取りました: 賛成 納品 13 週/.test(h1.msg) && h1.list[0] === "受:賛成 納品 13 週", "マイクに届いた音の波から、意味を受け取る (賛成 納品 13 週)", JSON.stringify(h1));
    ok(/受け取りました: 質問 アプリ 受け取った 明日/.test(h2.msg) && h2.list[0] === "受:質問 アプリ 受け取った 明日" && h2.list.some(t => t === "受:賛成 納品 13 週"), "別の思念も受け取り、前に受けたものと並んで残る", JSON.stringify(h2));
    ok(/波が乱れていて、受け取れませんでした/.test(h3.msg) && !h3.list.some(t => /^受:賛成 納品 1$/.test(t)), "途中の音を書き換えた波は、受け取らない (確かめの数が合わない)", JSON.stringify(h3));
    ok(errs.length === 0, "思念波交信アプリのページのエラーなし", errs.join(" | "));
  }

  console.log("思念波の会議で、要望の型が番号で伝わる");
  {
    const q = await open(); await q.check("#thought"); await send(q, "音声認識アプリとリーマン予想解析アプリを作ってください"); await delivered(q);
    const r = await q.evaluate(() => { const d = BadaMostikApp.delivery(); return { kind: d.audit.made.kind.id, parts: (d.audit.made.kind.suite || []).map(x => x.id).join(), ok: d.audit.ok, agenda: BadaMostikApp.meeting().msgs[0].text, notes: Array.from(document.querySelectorAll("#log .msg"), e => e.textContent).filter(t => /型を番号にして送ります/.test(t)).join("") }; });
    ok(r.kind === "suite" && r.parts === "speech,riemann" && r.ok && /^音声認識とリーマンのアプリを、/.test(r.agenda) && /0 \(音声認識\)・1 \(リーマン予想解析\)/.test(r.notes) && /✅ アプリが出来ました: 音声認識・リーマン予想解析アプリ/.test(await q.textContent("#madetitle")), "思念波にチェックを入れて要望を送ると、文章ではなく型の番号が送られ、要望どおりのアプリが出来る", JSON.stringify(r).slice(0, 300));
    await q.close();
  }

  console.log("レポート・論文を投稿すると、読み取った議題で会議をして、アプリを作る");
  {
    const RP = require("./reports.js"), q = await open();
    await send(q, RP.two); await delivered(q);
    const r = await q.evaluate(() => { const d = BadaMostikApp.delivery(), c = JSON.parse(d.files["audit/certificate.json"]); return { kind: d.audit.made.kind.id, parts: (d.audit.made.kind.suite || []).map(x => x.id).join(), ok: d.audit.ok, kit: BadaMostikLink.verifyKit(d.files).ok, agenda: BadaMostikApp.meeting().msgs[0].text, n: BadaMostikApp.meeting().msgs.length, rep: c.report && c.report.title, paper: /## もとにしたレポート/.test(d.files["paper/paper.md"]), has: !!d.files["report/report.txt"], compose: document.getElementById("compose").value }; });
    const notes = await q.evaluate(() => Array.from(document.querySelectorAll("#log .msg"), e => e.textContent).filter(t => /レポートを読みました/.test(t)).join(""));
    ok(r.kind === "suite" && r.parts === "riemann,speech" && r.ok && r.kit && r.agenda === "リーマンと音声認識のアプリを、Web 向けに作る" && r.n > 5 && r.rep === "素数の分布と零点の数値的検証、および結果の音声による読み上げ入力" && r.paper && r.has && r.compose === "", "論文 (LaTeX) を貼って「発言する」→ 議題を読み取って会議が進み、要望の 2 つをまとめたアプリが出来る。論文と証明書に、もとにしたレポートが載る", JSON.stringify(r).slice(0, 400));
    ok(/手がかり \(アプリを作る・提案すると書かれた文/.test(notes) && /● リーマン予想解析/.test(notes) && /● 音声認識/.test(notes) && /読み取った議題: 「リーマンと音声認識のアプリを/.test(notes) && /✅ アプリが出来ました: リーマン予想解析・音声認識アプリ/.test(await q.textContent("#madetitle")), "記録に、読み取った手がかりと根拠の文、議題が出る", notes.slice(0, 300));
    if (shots) await q.screenshot({ path: path.join(shots, "mostik-7-report.png"), fullPage: true });
    await q.close();

    const f = await open(), file = path.join(tmp, "report.md"); fs.writeFileSync(file, RP.speech);
    await f.setInputFiles("#reportfile", file); await f.waitForSelector("#reflist li");
    const loaded = await lastLocal(f), kept = await f.inputValue("#compose"); await f.click("#refsgo"); await delivered(f);
    const fr = await f.evaluate(() => { const d = BadaMostikApp.delivery(); return { kind: (d.audit.made.kind.suite || [d.audit.made.kind]).map(x => x.id).join(), ok: d.audit.ok, agenda: BadaMostikApp.meeting().msgs[0].text }; });
    ok(/「report.md」\(文書・\d+ 文字\) を、参考文献に保存しました。発言の欄には入れません/.test(loaded) && kept === "" && fr.kind === "speech,library" && fr.ok && fr.agenda === "音声認識のアプリを、Android 向けに、13 週間で作る", "「📎 参考文献を追加」でファイルを選ぶ → 発言の欄は空のまま、参考文献に保存される。「参考文献から議題を作って会議を始める」→ 報告書から音声認識アプリが出来て、報告書の文章を探せる「資料」の画面が付く", loaded + " " + JSON.stringify(fr));
    const pdf = path.join(tmp, "paper.pdf"); fs.writeFileSync(pdf, "%PDF-1.4"); await f.setInputFiles("#reportfile", pdf); await f.waitForFunction(() => /paper\.pdf/.test(document.getElementById("log").textContent));
    ok(/「paper.pdf」を読み込めませんでした/.test(await lastLocal(f)), "中身の無い PDF は、読み込めないと知らせる", await lastLocal(f));
    const fixture = n => path.join(__dirname, "fixtures", n);
    const viaFile = async (file, shot) => { const q = await open(); await q.setInputFiles("#reportfile", file); await q.waitForSelector("#reflist li"); const loaded = await lastLocal(q) + (await q.inputValue("#compose") === "" ? "" : " [発言の欄に入った]"); await q.click("#refsgo"); await delivered(q);
      const r = await q.evaluate(() => { const d = BadaMostikApp.delivery(), k = d.audit.made.kind; return { kind: (k.suite || [k]).map(x => x.id).join(), fields: k.spec ? k.spec.fields.map(x => x.name).join() : "", feats: k.spec ? k.spec.features.join() : "", ok: d.audit.ok, kit: BadaMostikLink.verifyKit(d.files).ok, agenda: BadaMostikApp.meeting().msgs[0].text, paper: d.files["paper/paper.md"], notes: Array.from(document.querySelectorAll("#log .msg"), e => e.textContent).filter(t => /から、議題を読み取りました/.test(t)).join(""), refs: Object.keys(d.files).filter(n => /^references\//.test(n)).join() }; });
      r.loaded = loaded; r.made = await q.textContent("#madetitle"); if (shot && shots) await q.screenshot({ path: path.join(shots, shot), fullPage: true }); await q.close(); return r; };
    const p1 = await viaFile(fixture("chromium-speech.pdf"));
    ok(/\(PDF・347 文字\) を、参考文献に保存しました。発言の欄には入れません/.test(p1.loaded) && !/発言の欄に入った/.test(p1.loaded) && p1.refs === "references/01-chromium-speech.pdf.txt" && /## 参考文献/.test(p1.paper) && p1.kind === "speech,library" && p1.ok && p1.kit && p1.agenda === "音声認識のアプリを、Android 向けに、13 週間で作る" && /✅ アプリが出来ました: 音声認識・資料アプリ/.test(p1.made), "PDF の論文を参考文献に加える → 発言の欄には入らない。参考文献から議題を読み取って会議をし、音声認識アプリが出来る。論文に参考文献が載り、本文が同梱される", p1.loaded + " " + p1.agenda);
    const p2 = await viaFile(fixture("chromium-table.pdf"), "mostik-8-pdf.png");
    ok(p2.kind === "custom,library" && p2.fields === "名前,日付,体重,歩数,メモ" && /chart/.test(p2.feats) && p2.ok && p2.kit && /数式・図・表: 数式 1 個/.test(p2.notes) && /表 1 個 \(見出し: 日付、体重、歩数、メモ\)/.test(p2.notes) && /グラフがあるので、グラフの機能を付けます/.test(p2.notes) && /レポートにあった数式・図・表/.test(p2.paper), "表・グラフ・数式・画像のある PDF → 表の見出しを項目にした、グラフ付きのアプリが出来る。記録と論文に、数式・図・表が載る", p2.agenda + " " + p2.fields + " " + p2.feats);
    const p3 = await viaFile(fixture("word-table.docx")), py = path.join(tmp, "todo.py"); fs.writeFileSync(py, RP.code); const p4 = await viaFile(py);
    ok(/\(Word・\d+ 文字\) を、参考文献に保存しました/.test(p3.loaded) && p3.kind === "custom,library" && p3.fields === "名前,日付,体重,歩数,メモ" && p3.ok, "Word (.docx) の報告書を選んで発言する → 同じアプリが出来る", p3.loaded);
    ok(/\(Python のプログラム・\d+ 文字\) を、参考文献に保存しました/.test(p4.loaded) && p4.kind === "todo,library" && p4.ok && /プログラムの名前・コメント・文字列に繰り返し出てくる言葉から/.test(p4.notes), "プログラムのファイル (todo.py) を選んで発言する → 名前からタスクのアプリが出来る", p4.loaded + " " + p4.agenda);
    {
      const o = await open(); await o.setInputFiles("#reportfile", [fixture("chromium-speech.pdf"), py]); await o.waitForFunction(() => document.querySelectorAll("#reflist li").length === 2);
      const head = await o.textContent("#refshead"), items = await o.locator("#reflist li span").allTextContents(), empty = await o.inputValue("#compose");
      ok(/参考文献 \(2 件\)/.test(head) && items.some(t => /📎 chromium-speech.pdf — PDF・347 文字・手がかり: 音声認識/.test(t)) && items.some(t => /📎 todo.py — Python のプログラム/.test(t)) && empty === "", "ファイルを 2 つ選ぶと、参考文献の一覧に並ぶ (発言の欄は空のまま)", head + " " + items.join(" / "));
      await o.reload(); await o.waitForSelector("#reflist li"); const again = await o.locator("#reflist li").count();
      await send(o, "家計簿アプリを 2か月で作りたい"); await delivered(o);
      const r = await o.evaluate(() => { const d = BadaMostikApp.delivery(), c = JSON.parse(d.files["audit/certificate.json"]); return { kind: (d.audit.made.kind.suite || [d.audit.made.kind]).map(x => x.id).join(), agenda: BadaMostikApp.meeting().msgs[0].text, refs: c.references.map(x => x.name).join(), files: Object.keys(d.files).filter(n => /^references\//.test(n)).length, paper: /## 参考文献/.test(d.files["paper/paper.md"]), kit: BadaMostikLink.verifyKit(d.files).ok, notes: Array.from(document.querySelectorAll("#log .msg"), e => e.textContent).filter(t => /を添えて、会議を始めます/.test(t)).length }; });
      ok(again === 2 && r.kind === "ledger,library" && r.agenda === "家計簿アプリを 2か月で作りたい" && r.refs === "chromium-speech.pdf,todo.py" && r.files === 2 && r.paper && r.kit && r.notes === 1, "参考文献は開き直しても残る。要望を書いて発言すると、議題は書いたまま (家計簿) で、参考文献が論文と成果物に付く", JSON.stringify(r));
      if (shots) await o.screenshot({ path: path.join(shots, "mostik-9-references.png") });
      await o.locator("#reflist li button.refdel").first().click(); const one = await o.locator("#reflist li").count(); await o.click("#refsclear");
      ok(one === 1 && await o.isHidden("#refs") && /すべて削除しました/.test(await lastLocal(o)), "参考文献を 1 件ずつ、またはすべて削除できる");
      await o.close();
    }
    {
      // 型を読み取れない要望 + 参考文献 → 文献の文章を使う「資料」のアプリ。出来たアプリを開いて、探す・式を計算する
      const v = await open(); await v.setInputFiles("#reportfile", fixture("chromium-table.pdf")); await v.waitForSelector("#reflist li");
      await send(v, "散布図のことを調べる道具がほしい"); await delivered(v);
      const vr = await v.evaluate(() => { const d = BadaMostikApp.delivery(), k = d.audit.made.kind; return { kind: k.id, ok: d.audit.ok, logic: d.audit.logic.ok, kit: BadaMostikLink.verifyKit(d.files).ok, html: d.files["index.html"], agenda: BadaMostikApp.meeting().msgs[0].text, note: Array.from(document.querySelectorAll("#log .msg"), e => e.textContent).filter(t => /「資料」のアプリを作ります/.test(t)).length, made: document.getElementById("madebox").textContent }; });
      const lf = path.join(tmp, "library-refs.html"); fs.writeFileSync(lf, vr.html); const a = await open({ width: 480, height: 900 }); a.setDefaultTimeout(5000); await a.goto("file://" + lf);
      const title = await a.title(), warn = await a.textContent("#refsonly"), focus = await a.locator("#libfocus .chip").allTextContents(); await a.click("#libfocus .chip >> nth=0"); const cnt = await a.textContent("#libcount"), hit = await a.textContent("#libhits");
      const ftxt = await a.locator("#libformulas li .t").allTextContents(); await a.fill("#libformulas .libvar[data-var='w']", "60"); await a.fill("#libformulas .libvar[data-var='h']", "2"); const out = await a.textContent("#libformulas .libout");
      const figs = await a.textContent("#libfigs");
      ok(vr.kind === "library" && vr.ok && vr.logic && vr.kit && vr.agenda === "散布図のことを調べる道具がほしい" && vr.note === 1 && /参考文献 1 件の文章を、アプリの「資料」の画面に入れました/.test(vr.made) && /要望に書かれた働きそのものは、入っていません/.test(vr.made) && title === "散布図の資料アプリ" && /参考文献の中身を使う「資料」のアプリにしてあります/.test(warn),
        "型を読み取れない要望 (散布図のことを調べる道具) + 参考文献の PDF → 汎用の記録ではなく、文献の文章を使う「散布図の資料アプリ」が出来る。要望どおりでない点を、画面とアプリに書く", title + " " + vr.kind + " " + vr.made.slice(0, 80));
      ok(/^散布図 \([1-9]\d*\)$/.test(focus[0]) && /段落に見つかりました \(言葉の回数: 散布図 [1-9]\d* 回\)/.test(cnt) && /散布図/.test(hit) && ftxt.join() === "BMI = w ÷ h^2" && out === "= 15" && /表の見出し: \[1\] 日付、体重、歩数、メモ/.test(figs),
        "出来たアプリを開く: 要望の言葉 (散布図) で文献を探せる。文献の式 BMI = w ÷ h^2 に w = 60、h = 2 を入れると 15。表の見出しが載る", focus.join() + " " + cnt + " " + out);
      if (shots) await a.screenshot({ path: path.join(shots, "mostik-10-library.png"), fullPage: true });
      await a.close(); await v.close();
    }
    {
      // 長い PDF (300 ページ・80 万文字あまり) と、実際の 37 ページの日本語の文書 (Type3 の書体)
      const st = t => "<< /Length " + t.length + " >>\nstream\n" + t + "\nendstream", N = 300, objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [" + Array.from({ length: N }, (_, i) => (4 + 2 * i) + " 0 R").join(" ") + "] /Count " + N + " >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
      for (let pg = 1; pg <= N; pg++) { let t = "BT /F1 10 Tf 72 780 Td 12 TL (" + (pg === 1 ? "A long study of speech. We propose to develop a speech recognition app for Android." : "Page " + pg + " continues the discussion.") + ") Tj "; for (let ln = 1; ln <= 38; ln++) t += "T* (Line " + ln + " of page " + pg + " holds ordinary words that fill the width of a page.) Tj "; objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents " + (5 + 2 * (pg - 1)) + " 0 R >>", st(t + "ET")); }
      const long = path.join(tmp, "long-paper.pdf"); fs.writeFileSync(long, Buffer.from("%PDF-1.4\n" + objs.map((b, i) => (i + 1) + " 0 obj\n" + b + "\nendobj\n").join("") + "trailer\n<< /Root 1 0 R >>\n%%EOF\n", "latin1"));
      const p5 = await viaFile(long);
      ok(/\(PDF・8\d{5} 文字\) を、参考文献に保存しました/.test(p5.loaded) && !/開き直すと消えます/.test(p5.loaded) && p5.kind === "speech,library" && p5.ok && p5.kit && p5.refs === "references/01-long-paper.pdf.txt", "300 ページ (80 万文字あまり) の PDF を参考文献に加える → 最後まで読んで保存し、音声認識アプリが出来る", p5.loaded.slice(0, 120) + " " + p5.agenda);
      const real = path.join(__dirname, "..", "..", "bada_claude", "sources", "contact_blueprint.pdf"), h = await open(); await h.setInputFiles("#reportfile", real); await h.waitForSelector("#reflist li", { timeout: 60000 });
      const rl = await lastLocal(h), rt = await h.evaluate(() => JSON.parse(localStorage.getItem("badamostik:references"))[0].text);
      ok(/\(PDF・16\d{4} 文字\) を、参考文献に保存しました/.test(rl) && /異次元への輸送機 3 次元設計図書/.test(rt) && /量子プログラミング言語 Bada/.test(rt), "実際の文書 (37 ページ・日本語・Type3 の書体の PDF) を参考文献に加える → 16 万文字あまりを読んで保存する", rl.slice(0, 100));
      await h.close();
    }
    const g = await open(); await g.setInputFiles("#reportfile", fixture("rl-enc.pdf")); await g.waitForFunction(() => /rl-enc\.pdf/.test(document.getElementById("log").textContent));
    ok(/暗号やパスワードで保護された PDF は、読み込めません/.test(await lastLocal(g)) && (await g.inputValue("#compose")) === "", "暗号で保護された PDF は、読み込めないと知らせる", await lastLocal(g));
    await g.close();
    await f.close();

    const c = await open(); await send(c, RP.custom); await delivered(c);
    const cr = await c.evaluate(() => { const d = BadaMostikApp.delivery(), k = d.audit.made.kind; return { kind: k.id, fields: k.spec.fields.map(x => x.name).join(), ok: d.audit.ok }; });
    ok(cr.kind === "custom" && cr.fields === "題名,著者,読んだ日,評価,感想" && cr.ok, "項目を並べた文のあるレポート → 説明のとおりに組み立てたアプリが出来る", JSON.stringify(cr));
    await c.close();

    const n = await open(); await send(n, RP.none); await n.waitForTimeout(500);
    const nn = await lastLocal(n), started = await n.evaluate(() => BadaMostikApp.meeting().msgs.length);
    ok(/手がかりを読み取れませんでした。会議は始めません/.test(nn) && started === 0 && (await n.inputValue("#compose")).length > 100, "手がかりの無い文章では、会議を始めずに理由を知らせる (貼った文章は消さない)", nn.slice(0, 120) + " " + started);
    await n.close();
  }

  console.log("Claude との会議 (API キー): 要望を分析してアイデアを出し合い、エンジニア役がアプリを作る (接続先は偽物に差し替える)");
  {
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST, OPTIONS" };
    const mock = async (pg, mode) => { const calls = []; await pg.route("https://api.anthropic.com/v1/messages", async route => {
      const rq = route.request(); if (rq.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      const b = JSON.parse(rq.postData()); calls.push({ body: b, key: rq.headers()["x-api-key"] });
      if (mode === "badkey") return route.fulfill({ status: 401, headers: Object.assign({ "content-type": "application/json" }, cors), body: JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }) });
      if (b.stream) {
        const feats = (b.messages[0].content.match(/初版の機能 \(この名前を画面に表示する\): (.*)/) || ["", ""])[1].split("、");
        const html = "<!doctype html>\n<html lang=\"ja\"><head><meta charset=\"utf-8\"><title>星空アプリ</title></head><body><h1>星空アプリ</h1><ul>" + feats.map(f => "<li>" + f + "</li>").join("") + "</ul><button id=\"turn\">星を回す</button><p id=\"angle\">0 度</p><p>作れないもの: 現在地の取得 (通信が要る)</p><script>" + (mode === "runtime" && calls.filter(c => c.body.stream).length === 1 ? "starMap.draw();" : "") + "var a = Number(localStorage.getItem('star') || 0); localStorage.setItem('star', String(a));document.getElementById('turn').onclick = function () { a = (a + 15) % 360; document.getElementById('angle').textContent = a + ' 度'; };</script></body></html>";
        const ev = [{ type: "message_start", message: {} }].concat(html.match(/[\s\S]{1,120}/g).map(t => ({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: t } })), [{ type: "message_delta", delta: { stop_reason: "end_turn" } }, { type: "message_stop" }]);
        return route.fulfill({ status: 200, headers: Object.assign({ "content-type": "text/event-stream" }, cors), body: ev.map(e => "event: " + e.type + "\ndata: " + JSON.stringify(e) + "\n\n").join("") });
      }
      const sy = b.system, text = /管理職と、各職種の社員代表/.test(sy) ? "【プログラマー代表】承認 — 見本は良い。\n【部長】条件付き承認 — 試験を 1 週間ふやす。" : /経営層 \(役員会\)/.test(sy) ? "【専務取締役】承認 — 見積りは合っている。\n【社長 (代表取締役)】条件付き承認 — 部長の条件を守ること。" : /エンジニアが示した方法を/.test(sy) ? "検討: 15 度の刻みは良い。見本 2 は構文エラーなので直す。" : /あなたは企画の担当/.test(sy) ? "企画の案: 星図を画面に描き、ボタンで時刻を進める。" : /企画のアイデアを、実際に動くものにする/.test(sy) ? "技術: 角度を 15 度ずつ回す。\n```js\nfunction turn(a) { return (a + 15) % 360; }\n```\n```js\nfunction broken( { }\n```\n命題: (x+15)^2 = x^2 + 30x + 225\n命題: sum(k=1..n, k) = n^2" : /1 つの仕様にまとめる/.test(sy) ? "■ アプリの名前\n星空アプリ\n■ 作らないもの・作れないもの\n現在地の取得 (通信が要る)" : "聞き取り: 星の動きを眺めたい。";
      return route.fulfill({ status: 200, headers: Object.assign({ "content-type": "application/json" }, cors), body: JSON.stringify({ stop_reason: "end_turn", content: [{ type: "text", text }] }) });
    }); return calls; };
    const info = pg => pg.evaluate(() => { const d = BadaMostikApp.delivery(), logs = Array.from(document.querySelectorAll("#log .msg"), e => e.textContent); return { html: d.files["index.html"], source: d.source, ok: d.audit.ok, kit: BadaMostikLink.verifyKit(d.files).ok, disc: d.files["council/discussion.md"] || "", tech: d.files["council/techniques.md"] || "", ringi: d.files["council/ringi.md"] || "", agent: d.files["council/agent.md"] || "", actions: d.files["council/actions.md"] || "", council: d.council, paper: /## Claude との会議/.test(d.files["paper/paper.md"]), made: document.getElementById("madebox").textContent, logs, who: logs.filter(t => /\(Claude\)/.test(t)).map(t => (t.match(/(プランナー|企画|エンジニア|管理職と社員代表|役員会) \(Claude\)(要望を聞く|可能性のアイデア|具現化するテクニック|検討と反論|部門の審議|経営層の決裁|まとめ \(作るもの\)|製作)/) || []).slice(1).join(":")), kind: d.audit.made && d.audit.made.ok ? d.audit.made.kind.id : "" }; });
    const p1 = await open(), calls = await mock(p1, "ok"); await p1.evaluate(() => { document.getElementById("ai0key").value = "sk-ant-e2e"; });
    await send(p1, "星の動きを眺めるプラネタリウムがほしい"); await delivered(p1); const r = await info(p1);
    ok(calls.length === 8 && calls.every(c => c.key === "sk-ant-e2e" && c.body.model === "claude-opus-5-5") && calls[7].body.stream === true && r.who.join() === "プランナー:要望を聞く,企画:可能性のアイデア,エンジニア:具現化するテクニック,企画:検討と反論,管理職と社員代表:部門の審議,役員会:経営層の決裁,プランナー:まとめ (作るもの),エンジニア:製作,エンジニア:製作" && r.logs.some(t => /企画の案: 星図を画面に描き/.test(t)) && r.logs.some(t => /要望・企画・参考文献の抜粋を api\.anthropic\.com に送ります/.test(t)),
      "Claude のキーを入れて要望を送る → 会議の記録に、プランナー・企画・エンジニア (Claude) の発言が順に出る。接続先への呼び出しは 8 回で、送ることを先に知らせる", r.who.join() + " calls " + calls.length);
    ok(/<title>星空アプリ<\/title>/.test(r.html) && /^Claude \(claude-opus-5-5\)/.test(r.source) && r.ok && r.kit && r.council && r.council.ok && r.paper && /## 企画 — 可能性のアイデア/.test(r.disc) && /要望: 星の動きを眺めるプラネタリウムがほしい/.test(r.disc) && /✅ アプリが出来ました: 星空アプリ/.test(r.made) && /Claude \(claude-opus-5-5\) が、プランナー・企画・エンジニアの役で要望を分析し/.test(r.made),
      "エンジニア役の Claude が作ったアプリが成果物になる (型に無い要望でも、汎用の記録にならない)。検査と封印が合い、会議の発言の全文が同梱される", r.source + " " + r.made.slice(0, 60));
    const cf = path.join(tmp, "council-app.html"); fs.writeFileSync(cf, r.html); const ca = await open({ width: 420, height: 700 }); await ca.goto("file://" + cf); await ca.click("#turn"); await ca.click("#turn");
    ok(await ca.textContent("#angle") === "30 度" && /現在地の取得/.test(await ca.textContent("body")), "出来たアプリを開いて動かせる (ボタンで 30 度回る)。作れないものが、アプリに書いてある");
    if (shots) await p1.screenshot({ path: path.join(shots, "mostik-11-council.png"), fullPage: true });
    await ca.close(); await p1.close();
    const p2 = await open(), c2 = await mock(p2, "badkey"); await p2.evaluate(() => { document.getElementById("ai0key").value = "sk-ant-wrong"; }); await send(p2, "星の動きを眺めるプラネタリウムがほしい"); await delivered(p2); const r2 = await info(p2);
    const p3 = await open(), c3 = await mock(p3, "ok"); await p3.evaluate(() => { document.getElementById("ai0key").value = "sk-ant-e2e"; document.getElementById("council").checked = false; }); await send(p3, "タスク管理アプリを作りたい"); await delivered(p3); const r3 = await info(p3);
    const p4 = await open(), c4 = await mock(p4, "ok"); await send(p4, "タスク管理アプリを作りたい"); await delivered(p4); const r4 = await info(p4);
    ok(r2.logs.some(t => /Claude と会議できませんでした: .*Claude API 401: invalid x-api-key.*同梱のエンジンで続けます/.test(t)) && r2.kind === "records" && r2.ok && r2.kit && !r2.council && c2.length >= 1 && c3.length === 1 && !r3.council && r3.who.length === 0 && c4.length === 0 && r4.kind === "todo" && !r4.council,
      "キーが違うときは、理由を知らせて、同梱のエンジンで続ける。「Claude と会議する」を外すと会議はしない。キーが無ければ、どこにも送らず、これまでと同じ", [r2.kind, c2.length, c3.length, c4.length, r4.kind].join(" "));
    await p2.close(); await p3.close();
    ok(r.logs.some(t => /未知事前エンジン式の判定 \(作る前\)[\s\S]*証明: \(x\+15\)\^2 = x\^2 \+ 30x \+ 225[\s\S]*反証: sum\(k=1\.\.n, k\) = n\^2[\s\S]*正しくは 1\/2 n\^2 \+ 1\/2 n/.test(t)) && /■ 未知事前エンジン \(式の判定 \(作る前\)\)/.test(calls[6].body.messages[0].content) && /## 未知事前エンジン — 式の判定/.test(r.disc),
      "未知事前エンジンが判定役として会議に入る: エンジニア役が書いた式を、作る前に証明・反証し (正しい式つき)、その結果がまとめに渡り、記録に残る");
    ok(r.logs.some(t => /企画 \(技法集\)可能性のアイデア[\s\S]*回転と奥行き — [\s\S]*要望の言葉: 星[\s\S]*言語モデルの発言ではありません/.test(t)) && r.logs.some(t => /エンジニア \(技法集\)ソースコードのテクニック[\s\S]*function rotate\(p, deg\)[\s\S]*いま実行して、検算に合格/.test(t)) && /【同梱の技法集からの候補[\s\S]*function rotate\(p, deg\)/.test(calls[0].body.messages[0].content) &&
      r.logs.some(t => /構文の検査見本のコード \(作る前\)[\s\S]*見本のコード 2 個の構文を検査しました: 1 個に構文エラー/.test(t)) && r.logs.some(t => /企画 \(Claude\)検討と反論[\s\S]*検討: 15 度の刻みは良い/.test(t)) && /## 構文の検査 — 見本のコード/.test(r.disc) && /## 企画 — 検討と反論/.test(r.disc) && /## 回転と奥行き/.test(r.tech),
      "ソースコードのテクニック: 技法集から要望に合う技法 (見本を実行して確かめたもの) が会議に出て、Claude にも候補として渡る。Claude のエンジニア役の見本は構文を検査し、企画が検討と反論をする");
    ok(/## 月のカレンダー|## 保存と読み込み/.test(r4.tech) && r4.logs.some(t => /エンジニア \(技法集\)ソースコードのテクニック[\s\S]*function loadItems\(store, key\)/.test(t)) && c4.length === 0 && r4.kit && r4.ok,
      "API キーが無くても、会議に技法のアイデアと見本のコードが出て、成果物に council/techniques.md が入る (どこにも送らない)", r4.tech.slice(0, 80));
    ok(r4.logs.some(t => /社員代表 \(稟議\)事前の審議[\s\S]*【プランナー代表】保留/.test(t)) && r4.logs.some(t => /経営層 \(稟議\)事前の審議[\s\S]*【専務取締役】承認 — 実装工数[\s\S]*【社長 \(代表取締役\)】[\s\S]*人や言語モデルの判断ではありません/.test(t)) && /^# 稟議書/.test(r4.ringi) && /\| 監査役 \|[^\n]*\| 承認 \|/.test(r4.ringi) && /役職ごとの審議 \(28 の役職\): 社長の決裁は「(承認|条件付き承認)」/.test(r4.made) && r4.kit && c4.length === 0,
      "企業の役職: 要望を送ると、製作の前に、社員代表・専門の部門・管理職・経営層の審議が会議に出る。製作のあとに決裁し、稟議書 (council/ringi.md) が成果物に入る (API キー無しで、どこにも送らない)", r4.made.slice(0, 200));
    ok(/^# 対応表/.test(r4.actions) && r4.logs.some(t => /対応表 \(稟議\)条件と差し戻しへの対応[\s\S]*担当: /.test(t)) && /への対応 \(担当・すること・確かめ方[^)]*\) は council\/actions\.md にあります/.test(r4.made),
      "稟議の条件への対応: 会議に対応表の発言が出て、成果物に council/actions.md が入り、結果の案内に出る", r4.actions.slice(0, 300) + " / " + r4.made.slice(0, 600));
    ok(r4.logs.some(t => /エージェント \(検査官\)[\s\S]*事前の点検[\s\S]*点検の結果を伝えます。異常 0 件[\s\S]*人工知能が考えたものではありません/.test(t)) && /^# エージェント \(検査官\) の点検/.test(r4.agent) && /エージェント \(検査官\) の点検: 判定は「(適合|監視を続ける)」/.test(r4.made),
      "エージェント (検査官): 製作の前に、冷たい口調の点検の発言が会議に出る。成果物に council/agent.md が入り、結果の案内に判定が出る", r4.agent.slice(0, 120) + " / " + r4.made.slice(0, 900) + " / " + r4.logs.filter(t => /検査官/.test(t)).join(" || ").slice(0, 500));
    {
      await p4.click("#madesummary"); await p4.waitForFunction(() => { const f = document.getElementById("appframe"); return f && /会議のまとめ/.test(f.getAttribute("srcdoc") || ""); });
      const fr = p4.frames().find(f => f !== p4.mainFrame()) , sm = await p4.evaluate(() => ({ title: document.getElementById("appviewtitle").textContent, doc: document.getElementById("appframe").getAttribute("srcdoc") }));
      await p4.setViewportSize({ width: 420, height: 800 }); const wide = await p4.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(sm.title === "会議のまとめ" && /<h1>会議のまとめ — /.test(sm.doc) && /<section id="ringi">/.test(sm.doc) && /<span class="mut">検算<\/span><b>すべて一致<\/b>/.test(sm.doc) && wide <= 0 && c4.length === 0,
        "会議のまとめ: 成果物の欄の「📋 会議のまとめを開く」で、検算・決裁・点検・対応を 1 ページで見られる (幅 420 でも横にはみ出さない。どこにも送らない)", sm.title + " " + wide + " " + sm.doc.slice(0, 200));
      await p4.setViewportSize({ width: 1280, height: 800 }); await p4.click("#appviewclose");
    }
    {
      const q7 = await p4.evaluate(() => ({ kc: BadaMostikLink.kernelCheck(), txt: BadaMostikLink.quantumText("反重力"), bell: BadaMostikFamily.quantos("qubit q0 q1\nH q0\nCNOT q0 q1\nstate"), dis: BadaMostikApp.delivery().files["council/disclosure.md"] || "", n: BadaMostikLink.catalog.items.length }));
      ok(q7.kc.ok && q7.kc.checked === 12 && /\|11⟩ 0\.707/.test(q7.bell) && /グローバーの算法の模擬/.test(q7.txt) && /と、一致/.test(q7.txt) && q7.n > 400 && /^# 開示/.test(q7.dis) && /超人工知能でも、シンギュラリティーでもありません/.test(q7.dis) && c4.length === 0,
        "擬似量子: 配布版の中で、Bada QuantOS のカーネルと BadaMostik の模擬が一致し、目録 " + q7.n + " 件の上でグローバーの探索を模擬できる。開示 (council/disclosure.md) が成果物に入る (どこにも送らない)", JSON.stringify(q7.kc) + " " + q7.txt.slice(0, 300));
    }
    {
      const pngs = await p4.evaluate(() => { const V = BadaMostikLink.vision, mk = n => { const s = V.sample(n), cv = document.createElement("canvas"); cv.width = s.w * 2; cv.height = s.h * 2; const cx = cv.getContext("2d"), im = cx.createImageData(s.w * 2, s.h * 2);
        for (let y = 0; y < s.h * 2; y++) for (let x = 0; x < s.w * 2; x++) { const v = s.g[(y >> 1) * s.w + (x >> 1)], i = 4 * (y * s.w * 2 + x); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } cx.putImageData(im, 0, 0); return cv.toDataURL("image/png").split(",")[1]; }; return { stage: mk("舞台"), dia: mk("菱形"), gone: mk("消去") }; });
      const files = Object.keys(pngs).map(k => { const f = path.join(tmp, k + ".png"); fs.writeFileSync(f, Buffer.from(pngs[k], "base64")); return f; }), reqs = []; p4.on("request", r => { if (!/^(data|blob|file):/.test(r.url())) reqs.push(r.url()); });
      await p4.setInputFiles("#imagefile", files); await p4.waitForFunction(() => /画像「gone\.png」 を読み取りました/.test(document.getElementById("log").textContent));
      const rubyRef = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8")), lg = await p4.evaluate(() => document.getElementById("log").textContent), pj = await p4.evaluate(() => ({ gen: BadaMostikLink.yamaguchi.text({ seed: 1 }).text, paper: BadaMostikLink.studio.paper(BadaMostikLink.penrose.parse("i-[A]-[B]-j", { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] })), alone: BadaMostikLink.studio.standalone(BadaMostikLink.penrose.parse("i-[A]-j", {})), eq: BadaMostikLink.yamaguchi.EQUATIONS.length, mm: JSON.stringify(BadaMostikLink.penrose.compute("i-[A]-[B]-j", { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] }).result) }));
      const nnRef = JSON.parse(fs.readFileSync(path.join(__dirname, "nn-ref.json"), "utf8")).chat[0];
      const langRef = JSON.parse(fs.readFileSync(path.join(__dirname, "lang-ref.json"), "utf8"));
      const nw = await p4.evaluate((nnArg) => { const d = BadaMostikLink.appDescription(), q = BadaMostikLink.plugins().filter(p => p.id === "quantum")[0], py = BadaMostikLink.plugins().filter(p => p.id === "yamaguchi")[0]; return { ok: d.ok, n: d.sentences.length, first: d.sentences[0].text, ver: BadaMostikLink.VERSION, cmd: q.onCommand("説明"), pal: BadaMostikLink.studio.palette(), info: BadaMostikLink.yamaguchi.infoRender("長い柱 1 本が、下から、円形の舞台を支えている。", { seed: 1 }), icmd: py.onCommand("情報 ゼータ"), gal: BadaMostikLink.plugins().filter(p => p.id === "galois")[0].onCommand("見本"), tel: BadaMostikLink.plugins().filter(p => p.id === "telepathy")[0].onCommand("見本"), bada: BadaMostikLink.plugins().filter(p => p.id === "penrose")[0].onCommand("bada"), bapp: BadaMostikLink.plugins().filter(p => p.id === "penrose")[0].onCommand("bada アプリ"), prove: BadaMostikLink.prover.render("素数は無限にある"), basal: BadaMostikLink.prover.deliberateRender("素数は無限にある", { seed: 42 }), nn: [py.onCommand("神経学習 種=42 " + nnArg.text), py.onCommand("神経 長さ=16 " + nnArg.q)], lang: [py.onCommand("アプリ 種=42 evolve"), py.onCommand("アプリ 種=42 gpt"), py.onCommand("対話 種=42 " + nnArg.oq + " || " + nnArg.otext), py.onCommand("方言"), Object.keys(BADA_LANG_SRC).length] }; }, { text: nnRef.text, q: nnRef.asks[0][0], oq: langRef.omega[0].asks[0][0], otext: langRef.omega[0].text });
      ok(nw.ok && nw.n === 16 && nw.first.indexOf("BadaMostik " + nw.ver + " は、") === 0 && /基底 16 個を、1 回ずつ通った。最後に、はじめの基底に戻った。/.test(nw.cmd) && /超人工知能でもありません/.test(nw.cmd) && nw.pal === rubyRef.palette && nw.info === rubyRef.info[0].render && /質問の答えを探したり、考えたりは、していません/.test(nw.icmd) && /言葉「超人工知能」: 要求の文では 賛 1・否 0、説明文では 賛 0・否 1/.test(nw.gal) && /4 つとも、和の検査に通った/.test(nw.tel) && /→ 元の文と同じ/.test(nw.tel) && nw.bada.indexOf(rubyRef.bada[0].out.trim()) === 0 && /H \(シャノン\) = 4\.96982/.test(nw.bapp) && nw.prove === rubyRef.prover.filter(r => r.q === "素数は無限にある")[0].render && nw.basal === rubyRef.basal.filter(r => r.q === "素数は無限にある" && r.seed === 42)[0].render && !/移していない/.test(nw.bapp) && nnRef.log.every(l => nw.nn[0].indexOf(l) > 0) && nw.nn[1].indexOf(nnRef.asks[0][1]) === 0 && nw.lang[0].indexOf(langRef.apps.self_evolve.text.replace(/\n$/, "")) > 0 && /作られたファイル 10 個/.test(nw.lang[0]) && nw.lang[1].indexOf(langRef.apps.multigpt.text.replace(/\n$/, "")) > 0 && nw.lang[2].indexOf(langRef.omega[0].asks[0][1]) === 0 && nw.lang[3].indexOf(langRef.dialects.text.trim()) === 0 && nw.lang[4] === 30,
        "配布版の中でも: 説明文の擬似量子プログラム describe.bada が、カーネルで動いて 16 文を並べる。絵記号のパレットと、情報生成エンジンの表示が、Ruby の原本と同じになる。賛否の分析と、Bada Telepathy 合奏版 (符号化 → 同時に送る → 戻す) も動く。Bada 版の PenroseStudio (原本の .bada) も、Ruby の原本と同じ出力になる。Prover と Basal も、原本と同じ出力になる。小さなニューラルネットワーク Bada::NN も、学習の損失の表示と、質問への応答が、原本と同じになる。Bada 言語の全部の文法の処理系で、原本のアプリ (self_evolve・multigpt)・方言の実演・OmegaChat の応答も、原本と同じになる", nw.cmd.slice(0, 300) + " " + nw.nn[0].slice(0, 300));
      const bad = path.join(tmp, "bad.png"); fs.writeFileSync(bad, "not an image"); await p4.setInputFiles("#imagefile", bad); await p4.waitForFunction(() => /「bad\.png」は、画像として開けませんでした/.test(document.getElementById("log").textContent));
      ok(/画像「stage\.png」 を読み取りました。[\s\S]*長い柱 1 本が、下から、円形の舞台を支えている。/.test(lg) && /画像「dia\.png」 を読み取りました。[\s\S]*中央に、菱形の四角形が 1 つある。/.test(lg) && /周期グラフの一部が、線がなくなって、消されている。/.test(lg) && /言葉の仕組み: 主語「柱」/.test(lg) && /図式 1: i-\[A\]-\[B\]-j   \(A = 長い柱、B = 円形の舞台。箱を結ぶ線 = 「支えている」\)/.test(lg) && /Yamaguchi Generator: 文のエントロピー H = 4\.222 ビット/.test(lg) && pj.eq === 8 && pj.mm === "[[19,22],[43,50]]" && pj.gen === rubyRef.text[0].r.text && pj.paper === rubyRef.studio[0].paper && /^# Standalone Einstein summation for: A_\{i j\}/.test(pj.alone) && /生成した文 \(説明文の 2 字のつながりから/.test(lg) && /支える規則 .* → 規則どおり/.test(lg) && /四則演算の全部の組み合わせ: 測った数 4 つ .* 48 通り/.test(lg) && /エントロピーの模様: 周 周 欠 欠 周/.test(lg) && /どこにも送らず、保存もしません/.test(lg) && reqs.length === 0 && c4.length === 0,
        "画像を調べる: 「🖼 画像を調べる」から PNG を 3 枚選ぶと、舞台と柱・菱形・消された周期グラフを言葉に直し、説明文を PenroseStudio の図式と Yamaguchi Generator で解析する (640×480 を縮めて読む。通信なし。配布版の中でも、生成した文と論文が、Ruby の原本の出力と同じになる)。画像でないファイルは、開けないと言う", lg.slice(-900) + " " + reqs.join());
    }
    {
      const rp = path.join(tmp, "kondate.txt"); fs.writeFileSync(rp, "レポート: 給食の献立づくりについて\n私たちの調理場では、毎週の献立を紙で作っている。\n献立ごとに、材料の分量を人数に合わせて換算する必要がある。\n献立のレシピは 4 人分で書かれているので、120 人分の分量に直すのに時間がかかる。\n栄養士は、献立の分量を単位ごとに換算した表を作っている。\n調理場は朝 6 時に開く。\n");
      const p6 = await open(); await p6.setInputFiles("#reportfile", rp); await p6.waitForSelector("#reflist li");
      const note6 = await p6.evaluate(() => document.getElementById("log").textContent), st6 = await p6.evaluate(() => BadaMostikLink.evolve.status());
      await p6.reload(); await p6.waitForFunction(() => window.BadaMostikLink);
      const kept6 = await p6.evaluate(() => ({ gen: BadaMostikLink.evolve.status().gen, hit: BadaMostikTechniques.match("献立のアプリ").filter(m => !m.basic).map(m => m.id).join() }));
      await send(p6, "献立のアプリを作りたい"); await delivered(p6);
      const r6 = await p6.evaluate(() => { const d = BadaMostikApp.delivery(), logs = Array.from(document.querySelectorAll("#log .msg"), e => e.textContent); return { ok: d.audit.ok, kit: BadaMostikLink.verifyKit(d.files).ok, evo: d.files["council/evolution.md"] || "", made: document.getElementById("madebox").textContent, said: logs.some(t => /企画 \(技法集\)[\s\S]*単位の換算[\s\S]*「献立」は、提出されたレポートから覚えた言葉/.test(t)) }; });
      ok(/自己進化: 第 1 世代になりました。[\s\S]*「献立」→ 単位の換算/.test(note6) && st6.gen === 1 && kept6.gen === 1 && kept6.hit === "convert" && r6.ok && r6.kit && r6.said && /^# 自己進化の記録/.test(r6.evo) && /自己進化 \(第 1 世代\): 提出されたレポートから覚えた言葉で、技法を選びました \(単位の換算: 献立\)/.test(r6.made),
        "自己進化: レポートを提出すると「献立」を覚えて第 1 世代になり、開き直しても残る。次の会議で、その言葉から単位の換算の技法が出て、記録 (council/evolution.md) が成果物に入る", JSON.stringify(st6) + " " + JSON.stringify(kept6) + " " + JSON.stringify(Object.assign({}, r6, { evo: r6.evo.slice(0, 150), made: r6.made.slice(0, 500) })) + " " + note6.slice(-400));
      await p6.close();
    }
    {
      const p5 = await open(); await send(p5, "Windows と Linux とスマホ向けの通販アプリを作りたい"); await delivered(p5);
      const b5 = await p5.evaluate(() => { const b = document.querySelector('#madebox button[data-role="division"]'), d = BadaMostikApp.delivery(); return { text: b ? b.textContent : "", team: d.plan.team, sha: d.sha256 }; });
      await p5.click('#madebox button[data-role="division"]'); await p5.waitForFunction(sha => BadaMostikApp.delivery().sha256 !== sha, b5.sha);
      const a5 = await p5.evaluate(() => { const d = BadaMostikApp.delivery(), logs = Array.from(document.querySelectorAll("#log .msg"), e => e.textContent); return { team: d.plan.team, ok: d.audit.ok, kit: BadaMostikLink.verifyKit(d.files).ok, rev: d.files["council/revision.md"] || "", made: document.getElementById("madebox").textContent, again: !!document.querySelector('#madebox button[data-role="division"]'), said: logs.filter(t => /改訂案 1 件を採用して作り直しました/.test(t)).length }; });
      ok(/改訂案を採用して作り直す: 本部長 — 人数を 2 人から 3 人にする/.test(b5.text) && b5.team === 2 && a5.team === 3 && a5.ok && a5.kit && /^# 改訂の記録/.test(a5.rev) && /改訂案 1 件を採用して作り直しました/.test(a5.made) && !a5.again && a5.said === 1,
        "改訂案の採用: 成果物の欄の「改訂案を採用して作り直す」を押すと、3 人の企画で成果物が作り直され、検算と封印が成り立ち、記録 (council/revision.md) が入る", JSON.stringify(b5) + " " + JSON.stringify(Object.assign({}, a5, { rev: a5.rev.slice(0, 200), made: a5.made.slice(0, 400) })));
      await p5.close();
    }
    ok(r.logs.some(t => /管理職と社員代表 \(Claude\)部門の審議[\s\S]*【部長】条件付き承認 — 試験を 1 週間ふやす/.test(t)) && r.logs.some(t => /役員会 \(Claude\)経営層の決裁[\s\S]*【社長 \(代表取締役\)】条件付き承認/.test(t)) && /・専務取締役 \(視点: /.test(calls[5].body.messages[0].content) && /【役職ごとの事前の判定/.test(calls[0].body.messages[0].content) && /## 役員会 — 経営層の決裁/.test(r.disc) && /情報セキュリティ \|[^\n]*\| 条件付き承認 \| Claude との会議で/.test(r.ringi),
      "Claude との会議では、Claude が管理職・社員代表と役員会の役職を務めて、判定と意見を述べる。稟議書には、Claude に送ったことが情報セキュリティの条件として残る");
    // 結合した GPT 関係のアプリ: 会議のコマンドとして、実ブラウザーで動く
    const fam = async (pg, text) => { await send(pg, text); await pg.waitForTimeout(400); return lastLocal(pg); };
    const fj = await fam(p4, "/dojo ベル状態を作って"), fq = await fam(p4, "/dojo 予測 qubit q0 q1 H"), fg = await fam(p4, "/gamma 家計のグラフを作りたい"), fz = await fam(p4, "/zeta 散布図とは何か"), ff = await fam(p4, "/family");
    ok(/② 意図解析[\s\S]*intent = bell[\s\S]*\|00⟩ 0\.707[\s\S]*\|11⟩ 0\.707/.test(fj) && /自己注意の行の合計: 1\.000 1\.000 1\.000 1\.000/.test(fq) && /\(重なり 1\) 技法「グラフの目盛り」[\s\S]*これは AGI ではありません/.test(fg) && /資料が投稿されていないため/.test(fz) && /結合してあるもの \(10 個\)[\s\S]*● BadaGPT道場[\s\S]*● ζ-Entropy BadaGPT[\s\S]*● Omega-Gamma Agent/.test(ff),
      "結合した GPT 関係のアプリが、会議のコマンドで動く: /dojo (6 段階の開示・次トークン予測)、/gamma (ガンマ漸化の注意)、/zeta (参考文献の質問応答)、/family (一覧)", [fj, fq, fg, fz, ff].map(t => t.slice(0, 40)).join(" | "));
    const p5 = await open(), c5 = await mock(p5, "runtime"); await p5.evaluate(() => { document.getElementById("ai0key").value = "sk-ant-e2e"; }); await send(p5, "星の動きを眺めるプラネタリウムがほしい"); await delivered(p5); const r5 = await info(p5);
    ok(c5.length === 9 && /試運転で実行時エラー: .*starMap is not defined/.test(c5[8].body.messages[0].content) && !/starMap/.test(r5.html) && r5.council && r5.council.ok && r5.ok && r5.kit && r5.logs.some(t => /手直し 1[\s\S]*試運転で実行時エラー/.test(t)) && !(await p5.$("#trialframe")) && calls.length === 8,
      "試運転: 作ったアプリを隔離した枠で実際に開き、実行時エラー (構文の検査では見つからない) を拾って、エンジニア役に直させる。localStorage を使うアプリは、試運転で落ちない", (c5[8] ? c5[8].body.messages[0].content.match(/試運転[^\n]*/) || [""] : ["呼び出し " + c5.length])[0]);
    // 試運転の枠の中で起こした (拾うはずの) エラーは、ページのエラーには数えない。それ以外は数える
    const trialErrs = errors.filter(e => /starMap is not defined/.test(e)).length; for (let i = errors.length - 1; i >= 0; i--) if (/starMap is not defined/.test(errors[i])) errors.splice(i, 1);
    ok(trialErrs === 1, "試運転の枠の中のエラーは 1 回だけ (直したあとのアプリでは出ない)", String(trialErrs));
    await p5.close(); await p4.close();
  }
  console.log("思念波 (文字を送らない) でも同じ成果物");
  const w = await open();
  await w.check("#thought");
  await send(w, "スマホ向けの予約アプリを\n3か月で作りたい");
  await delivered(w);
  const wk = await w.evaluate(() => { const d = BadaMostikApp.delivery(); return { ok: BadaMostikLink.verifyKit(d.files).ok, agenda: BadaMostikApp.meeting().msgs[0].text, wire: BadaMostikApp.node().lastWire }; });
  ok(wk.ok && /検算 \(BadaGPT・BadaClaude・未知事前エンジン\): 一致/.test(await w.textContent("#delivinfo")), "思念波での会議も、検算と封印が合う", wk.agenda);
  ok(!!wk.wire && !/[぀-ヿ一-鿿]/.test(wk.wire), "送った電文に日本語の文字が無い", wk.wire);

  ok(errors.length === 0, "ページのエラーなし", errors.join(" | "));
  await browser.close();
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
