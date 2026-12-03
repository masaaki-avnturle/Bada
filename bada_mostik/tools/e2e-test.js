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
  ok(/Mostik \(橋\)/.test(note) && /BadaGPT の検算 7 \/ 7 項目が一致/.test(note) && /3 者の値が合う/.test(note) && /未知事前エンジン: 命題 3 \/ 3 を証明/.test(note), "決定の発言に、検算の注記が付く", note);
  const info = await p.textContent("#delivinfo");
  ok(/検算 \(BadaGPT・BadaClaude・未知事前エンジン\): 一致。封印を確認/.test(info) && /鍵指紋 0661037b539b7507/.test(info), "成果物の欄に、検算と封印の確認が出る", info);
  const btns = await p.$$eval("#delivbtns button", bs => bs.map(b => b.textContent));
  ok(btns.length === 8 && btns.some(t => /生成プログラム \(Bada\)/.test(t)) && btns.some(t => /検算の報告/.test(t)) && btns.some(t => /再計算 \(Bada\)/.test(t)) && btns.some(t => /証明書/.test(t)), "保存ボタンに 4 つ加わる", btns.join(" / "));
  const kit = await p.evaluate(() => { const d = BadaMostikApp.delivery(); return { sha: d.sha256, names: Object.keys(d.files).sort(), verify: BadaMostikLink.verifyKit(d.files), cert: JSON.parse(d.files["audit/certificate.json"]), app: d.files["index.html"] }; });
  ok(kit.verify.ok && kit.cert.verdict === "consistent" && kit.cert.checks.length === 9 && /^BadaClaude/.test(kit.cert.app_made_by) && kit.cert.unknown_prior.every(x => x.status === "proved") && kit.names.includes("audit/estimate.bada"), "成果物: 証明書は 9 項目とも一致、封印とハッシュが合う。アプリ本体は BadaClaude が作った");
  ok(/作成元: BadaClaude \(Bada の生成プログラム/.test(info) || /BadaClaude \(Bada の生成プログラム/.test(info), "成果物の欄に、アプリ本体の作成元 (BadaClaude) が出る", info);
  const dl = p.waitForEvent("download"); await p.click("#delivbtns button:has-text('検算の報告')"); const file = await dl;
  ok(file.suggestedFilename() === "bada-booking-audit.md" && /BadaClaude \(Bada で再計算\)/.test(fs.readFileSync(await file.path(), "utf8")), "検算の報告を保存できる");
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
  ok(["gpt", "claude", "prior", "mostik"].every(id => plugs.includes(id)), "プラグインの一覧に 4 つある", plugs.join());
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mostik-")), appFile = path.join(tmp, "app.html"); fs.writeFileSync(appFile, kit.app);
  const app = await open({ width: 420, height: 800 }); await app.goto("file://" + appFile);
  await app.fill("#title", "田中様 10 時"); await app.click("button.primary");
  ok(/田中様 10 時/.test(await app.textContent("#list")) && /1 件/.test(await app.textContent("#count")), "納品されたアプリ本体を開いて、記録を追加できる");
  ok(/予約.*アプリ/.test(await app.textContent("h1")) && /BadaClaude が Bada のプログラムで作った/.test(await app.textContent("main")), "アプリ本体は BadaClaude が作ったもの (企画の題名が入る)");
  await app.click("nav button[data-tab='features']");
  const nf = await app.$$eval("#features button", b => b.length);
  await app.click("#features button >> nth=0"); await app.click("#features button >> nth=0");
  ok(nf === 5 && await app.textContent("#features button >> nth=0") === "完了" && /進み具合 [1-9]\d*%/.test(await app.textContent("#progress")) && !(await app.isVisible("#list")), "機能の画面: 進み具合を切り替えると進捗が出る", await app.textContent("#progress"));
  await app.click("nav button[data-tab='plan']"); await app.fill("#start", "2027-01-04"); await app.dispatchEvent("#start", "change");
  const dates = await app.$$eval("#milestones td.date", c => c.map(x => x.textContent));
  ok(dates.length >= 4 && dates.every(x => /^2027-\d\d-\d\d$/.test(x)) && dates.join() === dates.slice().sort().join(), "日程の画面: 開始日から各工程の日付が出る", dates.join(" "));
  await app.click("nav button[data-tab='export']"); await app.click("#dump");
  const dump = JSON.parse(await app.inputValue("#io"));
  ok(dump.saved.start === "2027-01-04" && Object.values(dump.saved.records)[0][0].title === "田中様 10 時" && Object.values(dump.saved.status)[0] === 2, "書き出しの画面: 記録・進み具合・開始日が JSON になる");
  await app.reload();
  await app.click("nav button[data-tab='features']");
  ok(await app.textContent("#features button >> nth=0") === "完了", "開き直しても記録が残る (端末の中に保存)");
  if (shots) { await app.screenshot({ path: path.join(shots, "mostik-4-app-features.png") }); await app.click("nav button[data-tab='plan']"); await app.screenshot({ path: path.join(shots, "mostik-5-app-plan.png") }); }
  await app.close();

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
