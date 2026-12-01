/* link-e2e-test.js — 思念リンクをブラウザで確かめる (Playwright と Chromium が必要)
 *   node bio_medicine/omega_telepathy/tools/link-e2e-test.js [スクリーンショットの出力先]
 * 2 つの窓を「2 台のコンピュータ」に見立てて線でつなぐ検査と、音の自己試験 (端末の中で折り返す) を行う。
 * 実際のスピーカーとマイクを通した 2 台の間の交信は、ここでは確かめられない。 */
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }); let pass = 0, fail = 0; const errors = [];
  const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "  ✓ " : "  ✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
  const url = "file://" + path.join(__dirname, "..", "www", "index.html");
  const open = async (ctx) => { const p = await ctx.newPage(); p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); }); await p.goto(url); await p.waitForSelector("#lconnect");
    p.bada = s => p.evaluate(s => OmegaBada.eval(s).value, s); p.log = () => p.locator("#llog").innerText(); p.stat = () => p.locator("#lstat").innerText(); return p; };
  const waitLog = (p, re, ms) => p.waitForFunction(s => new RegExp(s).test(document.getElementById("llog").textContent), re.source, { timeout: ms || 8000 });

  // ---- 2 つの窓を線でつなぐ ----
  const ctx = await b.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1 });
  const A = await open(ctx), B = await open(ctx);
  ok(/人の思考を読んだり、脳から脳へ送ったりするものではありません/.test(await A.locator("#plugin-link").innerText()) && /文字（文字コード）を送らずに/.test(await A.locator("#plugin-link").innerText()), "思考を読むものではないこと・文字を送らないことを画面に明記");
  await A.click("#lsendaddr"); ok(/まだつながっていません/.test(await A.stat()), "つなぐ前は送らない");
  for (const p of [A, B]) { await p.selectOption("#lmode", "wire"); await p.click("#lconnect"); }
  ok(/つながっています/.test(await A.locator("#lstate").innerText()), "線でつながる");
  // B の辞書だけを変える: 同じ番地でも、受けた側の辞書の語になる
  await B.click("#qblk-2"); await B.keyboard.type("mizu"); await B.click("#qwrite"); await B.click("#clear");
  // 線に流れるものを盗み見る (数の配列だけであること)
  const spy = await open(ctx); await spy.evaluate(() => { window.seen = []; const ch = new BroadcastChannel("omega-telepathy-link"); ch.onmessage = e => window.seen.push(e.data); });
  await A.click("#qblk-2"); await A.click("#lsendaddr"); await waitLog(B, /受信: 意図 \|0010⟩/);
  ok((await B.bada("MSG[0]")) === "MIZU " && /こちらの辞書では「MIZU」/.test(await B.log()), "A が番地 |0010⟩ (A では water) を送ると、B は自分の辞書の語 (mizu) を入力欄に入れる", [await B.bada("MSG[0]"), await B.log()]);
  await waitLog(A, /相手が受け取りました/);
  ok(/照合の値 \d+ が一致/.test(await A.log()) && /受け取ったことを確かめました/.test(await A.stat()), "B が受け取りの知らせを返し、A が照合の値を確かめる (交信)");
  const seen = await spy.evaluate(() => window.seen);
  ok(seen.length === 2 && seen.every(f => Array.isArray(f) && f.every(x => Number.isInteger(x) && x >= 0 && x <= 255)) && JSON.stringify(seen[0]) === "[1,2,3]" && !JSON.stringify(seen).match(/water|mizu|WATER|MIZU/i), "線に流れたのは数だけ ([1,2,3] と知らせ)。語の文字は流れていない", seen);
  ok(/qdisk|link: \|0010⟩ = MIZU/.test(await B.locator("#ledger").innerText()), "受け取った意図は B の台帳に書かれる");
  await A.click("#clear"); await A.click("#msg"); await A.keyboard.type("hello thank you xyz water"); await A.click("#lsendline"); await waitLog(B, /意図 \|0000⟩ \|0110⟩ \|0010⟩/);
  ok((await B.bada("MSG[0]")) === "MIZU HELLO THANK YOU MIZU " && /辞書に無いので送らなかった語: xyz/.test(await A.stat()), "行を番地の並びにして送る (2 語の句も 1 つの番地。辞書に無い語は送らず、そう伝える)", [await B.bada("MSG[0]"), await A.stat()]);
  // 量子状態: A でベル対を作って送る → B の記憶媒体に同じ振幅が入る
  await A.selectOption("#qpreset", "bell"); await A.click("#qcload"); await A.click("#qcrun"); await A.click("#lsendstate"); await waitLog(B, /受信: 量子状態/);
  ok((await B.bada("json(QD_DISK[0])")) === (await A.bada("json(QD_DISK[0])")) && /\|0000⟩ 50\.0% +\|0011⟩ 50\.0%/.test(await B.log()) && /· 50\.0%$/.test(await B.locator("#qblk-3 .qbits").innerText()), "量子状態 (振幅 32 個) を送ると、B の記憶媒体の 16 ブロックが A と同じになる", await B.log());
  await A.selectOption("#qpreset", "ghz"); await A.click("#qcload"); await A.click("#lsendcirc"); await waitLog(B, /受信: 配線 H0 C01 C12 C23/);
  await B.click("#qcrun");
  ok((await B.bada("circ_encode(QD_CIRC[0])")) === "H0 C01 C12 C23" && /\|0000⟩ 50\.0% +\|1111⟩ 50\.0%/.test(await B.locator("#qcstat").innerText()), "配線を送ると、B が自分の記憶媒体でその回路を実行できる");
  // 逆向き (B → A) と、壊れた枠
  await B.click("#qblk-3"); await B.click("#lsendaddr"); await waitLog(A, /受信: 意図 \|0011⟩/);
  ok(/YES $/.test(await A.bada("MSG[0]")), "逆向き (B → A) にも送れる", await A.bada("MSG[0]"));
  const n0 = await A.bada("LK_COUNT[1]"); await spy.evaluate(() => new BroadcastChannel("omega-telepathy-link").postMessage([1, 2, 99])); await waitLog(A, /枠が壊れていました/);
  ok((await A.bada("LK_COUNT[1]")) === n0 && /YES $/.test(await A.bada("MSG[0]")), "照合の合わない枠は捨てる");
  await spy.evaluate(() => new BroadcastChannel("omega-telepathy-link").postMessage(["text", "hello"])); await A.waitForTimeout(200);
  ok((await A.bada("LK_COUNT[1]")) === n0, "数でないもの (文字) が線に来ても、受け付けない");
  await B.click("#lstop"); await A.click("#qblk-1"); await A.click("#lsendaddr"); await A.waitForTimeout(300);
  ok(!/\|0001⟩/.test(await B.log()) && /切れています/.test(await B.locator("#lstate").innerText()), "切った側には届かない");
  if (process.argv[2]) { await A.locator("#plugin-link").scrollIntoViewIfNeeded(); await A.locator("#plugin-link").screenshot({ path: path.join(process.argv[2], "link-1100.png") }); }
  await ctx.close();

  // ---- 音の自己試験: 音にして出し、この端末の中で折り返して受ける ----
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 }), C = await open(ctx2);
  await C.selectOption("#lmode", "loop"); await C.click("#lconnect"); await C.waitForFunction(() => /受信の準備ができました/.test(document.getElementById("lstat").textContent), null, { timeout: 8000 });
  await C.click("#qblk-5"); await C.click("#lsendaddr");
  ok(/音 \d+ 個/.test(await C.log()) && /送信中/.test(await C.locator("#lstate").innerText()), "音にして送る (4 ビットごとに 1 つの高さ)", await C.log());
  await waitLog(C, /受信: 意図 \|0101⟩/, 15000);
  ok((await C.bada("MSG[0]")) === "PLEASE ", "音を聞き取って復号し、番地 |0101⟩ の語が入る", await C.bada("MSG[0]"));
  await C.selectOption("#qpreset", "interf"); await C.click("#qcload"); await C.click("#qcrun"); const before = await C.bada("json(QD_DISK[0])");
  await C.waitForFunction(() => !/送信中/.test(document.getElementById("lstate").textContent), null, { timeout: 8000 });
  await C.click("#lsendstate"); await C.click("#qblk-0");   // 送ったあとで手元の状態を変えておく → 受信で元に戻れば、音で届いたと分かる
  await waitLog(C, /受信: 量子状態/, 40000).catch(async () => console.log("    (届かず) " + await C.log() + " / " + await C.stat() + " / " + await C.bada("json([LK_RX[0][0], len(LK_RX[0][1]), LK_TX[0], LK_COUNT])")));
  ok((await C.bada("json(QD_DISK[0])")) === before && /\|0000⟩ 85\.4% +\|0001⟩ 14\.6%/.test(await C.log()), "量子状態 64 バイト (音 約 130 個) も、音で 1 ビットも違わずに届く", await C.log());
  ok(!(await C.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "横スクロールが出ない (390px)");
  await ctx2.close();
  ok(errors.length === 0, "ページのエラーが無い", errors);
  console.log(pass + " passed, " + fail + " failed"); await b.close(); process.exit(fail ? 1 : 0);
})();
