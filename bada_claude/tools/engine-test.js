/*
 * BadaClaude エンジンの単体テスト (Node で実行)
 *
 *   node bada_claude/tools/engine-test.js
 */
"use strict";
const path = require("path");
const B = require(path.join(__dirname, "..", "engine.js"));

let passed = 0, failed = 0;
function ok(cond, name) {
  if (cond) { passed++; console.log("ok - " + name); }
  else { failed++; console.log("NOT OK - " + name); }
}
function near(a, b, tol) { return Math.abs(a - b) <= tol; }
const st = (c) => B.verify(c).status;

/* ── 多項式の構文解析 ── */
ok(B.pstr(B.parsePoly("(x+1)^2", "x"), "x") === "x^2 + 2 x + 1", "展開 (x+1)^2");
ok(B.pstr(B.parsePoly("4/3n^3 + 3n^2 + 17/3n", "n"), "n") === "4/3 n^3 + 3 n^2 + 17/3 n", "有理係数と暗黙の積");
ok(B.pstr(B.parsePoly("n(n+1)/2", "n"), "n") === "1/2 n^2 + 1/2 n", "n(n+1)/2");
ok(B.pstr(B.parsePoly("−x² + ３x", "x"), "x") === "-x^2 + 3 x", "全角・上付き・マイナス記号の正規化");
ok(B.pstr(B.parsePoly("x - x", "x"), "x") === "0", "零多項式");
let threw = false;
try { B.parsePoly("x/(x+1)", "x"); } catch (e) { threw = true; }
ok(threw, "多項式での割り算は拒否する");
threw = false;
try { B.parsePoly("x^999", "x"); } catch (e) { threw = true; }
ok(threw, "大きすぎる指数は拒否する");

/* ── 和の恒等式 ── */
ok(st("sum(k=1..n, 2k-1) = n^2") === "proved", "奇数の和 = n^2 を証明");
ok(st("sum(k=1..n, k) = n(n+1)/2") === "proved", "1+…+n を証明");
ok(st("sum(k=1..n, k^2) = n(n+1)(2n+1)/6") === "proved", "平方和を証明");
ok(st("sum(k=1..n, k^3) = (n(n+1)/2)^2") === "proved", "立方和を証明");
ok(st("sum(k=1..n, 4k^2+2k+4) = 4/3n^3 + 3n^2 + 17/3n") === "proved", "Ruby 版と同じ命題を証明");
ok(st("sum(k=0..n, 1) = n + 1") === "proved", "下限 0 の和");
ok(st("sum(k=3..n, 1) = n - 2") === "proved", "下限 3 の和");
const bad = B.verify("sum(k=1..n, 4k+3) = 2n^2 + 6n");
ok(bad.status === "disproved" && bad.counterexample.n === 1 && bad.counterexample.lhs === "7" && bad.counterexample.rhs === "8", "偽の和を反例 n=1 (7≠8) で反証");
ok(bad.corrected === "2 n^2 + 5 n", "正しい閉形式を示す");
ok(st("sum(k=1..n, k) = n(n+1)/2 + (n-1)(n-2)(n-3)") === "disproved", "小さい n で一致しても反証する");
ok(st("Σ(k=1..n, k) = n(n+1)/2") === "proved", "Σ 記号でも読める");

/* ── 整除性 ── */
ok(st("5 | n^5 - n") === "proved", "5 | n^5 - n を証明");
ok(st("6 | n^3 - n") === "proved", "6 | n^3 - n を証明");
ok(st("30 | n^5 - n") === "proved", "30 | n^5 - n を証明");
const d7 = B.verify("7 | n^2 - n");
ok(d7.status === "disproved" && d7.counterexample.n === 2 && d7.counterexample.remainder === 2, "7 | n^2 - n を反例 n=2 で反証");
ok(st("2 | n(n+1)") === "proved", "連続する二数の積は偶数");
ok(st("3 | n^3/3") === "unknown", "係数が整数でない場合は判定しない");
ok(st("4 | n^2 - m") === "unknown", "二変数は判定しない");

/* ── 多項式恒等式 ── */
ok(st("(x+1)^2 = x^2 + 2x + 1") === "proved", "恒等式を証明");
ok(st("(a-b)(a+b) = a^2 - b^2") === "unknown", "二変数の恒等式は判定しない");
const id = B.verify("(x+1)^3 = x^3 + 1");
ok(id.status === "disproved" && id.counterexample.x === 1, "偽の恒等式を反例で反証");
ok(st("2 + 2 = 4") === "proved" && st("2 + 2 = 5") === "disproved", "定数の等式");

/* ── 未知を未知と答える ── */
ok(st("リーマン予想は正しい") === "unknown", "自然文の主張は unknown");
ok(st("コラッツ予想はすべての n で成り立つ") === "unknown", "範囲を限らないコラッツは unknown");
ok(st("x^2 >= 0") === "unknown", "不等式は unknown");
ok(st("") === "unknown" && st(null) === "unknown", "空入力は unknown");
ok(st("sum(k=1..n, k") === "unknown", "壊れた入力でも例外を投げない");
const cz = B.verify("collatz(1..300)");
ok(cz.status === "proved" && cz.evidence.checked === 300 && /未解決/.test(cz.note), "有限範囲のコラッツは全数検査し、一般の予想は未解決と明記");
ok(st("collatz(1..99999999)") === "unknown", "大きすぎる範囲は unknown");

/* ── 無作為な検査: 生成した真の和は必ず証明され、ずらすと必ず反証される ── */
{
  const r = B.rng(12345);
  let allTrue = true, allFalse = true;
  for (let t = 0; t < 200; t++) {
    const coef = [0, 1, 2, 3].map(() => Math.floor(r() * 11) - 5);
    const body = coef.map((c, i) => c + (i ? " k^" + i : "")).join(" + ");
    const S = B.sumClosedForm(B.parsePoly(body, "k"), 1);
    if (B.verify("sum(k=1..n, " + body + ") = " + B.pstr(S, "n")).status !== "proved") allTrue = false;
    if (B.verify("sum(k=1..n, " + body + ") = " + B.pstr(S, "n") + " + n").status !== "disproved") allFalse = false;
  }
  ok(allTrue, "無作為な真の和 200 個をすべて証明");
  ok(allFalse, "それをずらした偽の和 200 個をすべて反証");
}
/* 判定を総当たりと突き合わせる(健全性の確認) */
{
  let sound = true;
  for (let m = 2; m <= 12; m++) for (let e = 1; e <= 6; e++) {
    const v = B.verify(m + " | n^" + e + " - n");
    let truth = true;
    for (let n = 0; n < 200; n++) if ((BigInt(n) ** BigInt(e) - BigInt(n)) % BigInt(m) !== 0n) { truth = false; break; }
    if ((v.status === "proved") !== truth) sound = false;
  }
  ok(sound, "整除性の判定が総当たりと一致 (66 通り)");
}

/* ── 生成器と対話 ── */
const im = B.imagine("深リーマン予想", 5);
ok(im.length === 5 && JSON.stringify(im) === JSON.stringify(B.imagine("深リーマン予想", 5)), "想像は同じ種から同じ結果");
const stats = im.map((c) => B.verify(c.claim).status);
ok(stats.includes("proved") && stats.includes("disproved"), "想像には真と偽が混ざり、検証器が振り分ける");
ok(stats.every((s) => s !== "unknown"), "想像した命題はすべて検証器の型に収まる");
ok(B.respondLocal("こんにちは").type === "help", "判定できない入力には help を返す");
ok(B.respondLocal("6 | n^3 - n").items[0].verdict.status === "proved", "対話で命題を判定");
ok(B.respondLocal("命題を想像して").type === "imagine", "対話で想像を依頼");

/* ── 命題の抽出 ── */
const reply = "奇数の和は平方数です。\n\n```claims\nsum(k=1..n, 2k-1) = n^2\n7 | n^2 - n\n```\nCLAIM: (x+1)^2 = x^2 + 2x + 1";
const rv = B.review(reply);
ok(rv.length === 3 && rv[0].verdict.status === "proved" && rv[1].verdict.status === "disproved" && rv[2].verdict.status === "proved", "LLM の返答から命題を取り出して判定");
ok(B.extractClaims("命題なしの文章").length === 0, "命題のない文章からは何も取り出さない");

/* ── LLM 接続 ── */
const req = B.buildRequest("sk-test", [{ role: "user", content: "hi" }]);
ok(req.url === "https://api.anthropic.com/v1/messages", "要求先");
ok(req.headers["x-api-key"] === "sk-test" && req.headers["anthropic-version"] === "2026-10-21", "必須ヘッダ");
ok(req.headers["anthropic-dangerous-direct-browser-access"] === "true", "ブラウザ直接呼び出しの同意ヘッダ");
ok(req.body.model === "claude-opus-5-5" && req.body.max_tokens === 16000, "既定のモデルと max_tokens");
ok(req.body.fallbacks === "default" && req.headers["anthropic-beta"] === "server-side-fallback-2026-07-01", "見合わせ時の代替モデル設定");
ok(!("temperature" in req.body) && !("thinking" in req.body), "廃止された項目を送らない");
threw = false;
try { B.buildRequest("", []); } catch (e) { threw = true; }
ok(threw, "鍵なしでは要求を作らない");
ok(B.parseResponse({ content: [{ type: "thinking", thinking: "" }, { type: "text", text: "a" }, { type: "text", text: "b" }], stop_reason: "end_turn" }).text === "a\nb", "text ブロックだけを連結");
const rf = B.parseResponse({ stop_reason: "refusal", stop_details: { category: "cyber" }, content: [] });
ok(rf.ok === false && rf.refusal === true, "refusal を成功として扱わない");
ok(B.parseResponse({ type: "error", error: { message: "bad" } }).error === "bad", "API のエラーを伝える");
ok(B.parseResponse({ content: [{ type: "text", text: "x" }], stop_reason: "max_tokens" }).truncated === true, "打ち切りを検出");
(async () => {
  const fake = (status, json) => async () => ({ ok: status < 400, status, json: async () => json });
  const a = await B.callClaude("k", [{ role: "user", content: "x" }], { fetch: fake(200, { content: [{ type: "text", text: "yo" }], stop_reason: "end_turn" }) });
  ok(a.ok && a.text === "yo", "callClaude 成功");
  const b = await B.callClaude("k", [], { fetch: fake(401, { type: "error", error: { message: "invalid x-api-key" } }) });
  ok(!b.ok && /キー/.test(b.error), "401 を分かる文言にする");
  const c = await B.callClaude("k", [], { fetch: fake(429, { type: "error", error: { message: "rate" } }) });
  ok(!c.ok && /制限/.test(c.error), "429 を分かる文言にする");

  /* ── マルコフ連鎖 ── */
  ok(B.tokenize("Hello, world! 量子化 test").join("|") === "hello|world|量|子|化|test", "英語は単語、日本語は 1 文字に分ける");
  const text = "the cat sat on the mat . the dog sat on the log . ".repeat(40) + "the cat sat on the log . the dog sat on the mat .";
  const ev = B.evaluateText(text, 0.9);
  ok(ev.ok && ev.testPerplexity < ev.testUnigramPerplexity, "文脈を使うと未知データのパープレキシティが下がる");
  const mdl = new B.Bigram(0.1).train(B.tokenize("a b a b a c"));
  let sum = 0;
  for (const w of ["a", "b", "c", "<unk>"]) sum += mdl.prob("a", w);
  ok(near(sum, 1, 1e-12), "遷移確率の行の和は 1(未知語を含めて)");
  ok(mdl.prob("zzz", "a") > 0, "未知の文脈でも確率は 0 にならない");
  const gen = mdl.generate("a", 20, B.rng(3));
  ok(gen.length === 20 && gen.every((w) => w in mdl.uni), "生成は語彙の中から行う");
  ok(B.evaluateText("short").ok === false, "短すぎる文章は断る");

  /* ── 形態作用素 ── */
  ok(B.erode([1, 5, 1, 1], 1).join() === "1,1,1,1" && B.dilate([1, 5, 1, 1], 1).join() === "5,5,5,1", "収縮と膨張");
  ok(B.opening([1, 1, 9, 1, 1], 1).join() === "1,1,1,1,1", "開放は細い山を削る");
  ok(B.closing([5, 5, 0, 5, 5], 1).join() === "5,5,5,5,5", "閉鎖は細い谷を埋める");
  const ex = B.morphExhaustive(7, 3, 1);
  ok(ex.ok && ex.proved && ex.checked === 2187, "長さ 7・3 値の全 2187 信号で冪等性などを証明");
  ok(B.morphExhaustive(30, 3, 1).ok === false, "総数が多すぎる全数検査は断る");

  /* ── EEG ── */
  const base = B.synthEEG(0.2, 1024, 256, 1), strong = B.synthEEG(1.0, 1024, 256, 1);
  const bp = B.bandPowers(base, 256), bs = B.bandPowers(strong, 256);
  ok(near(Object.values(bp.share).reduce((a, b) => a + b, 0), 1, 1e-9), "帯域の割合の和は 1");
  ok(near(bp.share.gamma, 0.019, 0.004) && near(bs.share.gamma, 0.308, 0.01), "ガンマの割合は約 1.9% と約 30.8%");
  ok(near(bs.power.gamma / bp.power.gamma, 25, 1.5), "振幅 5 倍でガンマのパワーは約 25 倍");
  ok(near(bs.power.alpha / bp.power.alpha, 1, 0.01), "ガンマを変えてもアルファのパワーは変わらない");
  ok(near(B.spectralEntropy(bp.share), 1.913, 0.02) && near(B.spectralEntropy(bs.share), 2.143, 0.02), "スペクトルエントロピー");
  const spiky = B.addSpikes(base, 12, 6, 7), cleaned = B.opening(spiky, 1);
  ok(B.rmse(cleaned, base) < B.rmse(spiky, base) / 4, "開放でスパイクの誤差が 1/4 未満になる");
  ok(B.bandPowers(spiky, 256).share.gamma > 2 * bp.share.gamma, "スパイクはガンマの割合を過大に見せる");

  /* ── 探索 ── */
  ok(B.simplexGrid(40).length === 861, "候補は 861 個");
  let ucb = 0, rnd = 0, hitU = 0, hitR = 0;
  for (let s = 1; s <= 20; s++) {
    const u = B.gpUcbSearch({ strategy: "ucb", seed: s }), q = B.gpUcbSearch({ strategy: "random", seed: s });
    ucb += u.ratio; rnd += q.ratio; hitU += u.ratio >= 0.95; hitR += q.ratio >= 0.95;
  }
  ok(ucb / 20 > rnd / 20 + 0.05, "UCB はランダムより平均で良い (" + (ucb / 20).toFixed(3) + " 対 " + (rnd / 20).toFixed(3) + ")");
  ok(hitU > hitR, "最適値の 95% への到達回数も多い (" + hitU + "/20 対 " + hitR + "/20)");
  const one = B.gpUcbSearch({ seed: 3 });
  ok(one.history.length === 40 && one.history.every((h, i, a) => !i || h.best >= a[i - 1].best), "最良値の履歴は単調");
  ok(new Set(one.history.map((h) => h.point.join())).size === 40, "同じ候補を二度測らない");

  /* ── リーマンゼータ ── */
  const zr = (x) => B.zeta(x).re;
  ok(near(zr(2), Math.PI ** 2 / 6, 1e-11) && near(zr(4), Math.PI ** 4 / 90, 1e-11), "ζ(2) = π²/6、ζ(4) = π⁴/90");
  ok(near(zr(3), 1.2020569031595942, 1e-11), "ζ(3)");
  ok(near(zr(0.5), -1.4603545088095868, 1e-10), "ζ(1/2)");
  ok(near(zr(-1), -1 / 12, 1e-10) && near(zr(-3), 1 / 120, 1e-10) && near(zr(0), -0.5, 1e-12), "ζ(−1) = −1/12、ζ(−3) = 1/120、ζ(0) = −1/2");
  ok(Math.abs(zr(-2)) < 1e-10 && Math.abs(zr(-4)) < 1e-10, "自明な零点 ζ(−2) = ζ(−4) = 0");
  ok(B.zeta(1) === null && B.zeta({ re: 0.5, im: 9999 }) === null, "極と範囲外は null");
  const known = [14.134725141734693, 21.022039638771555, 25.010857580145688, 30.424876125859513, 32.935061587739189, 37.586178158825671];
  const found = B.findZeros(0, 40);
  ok(found.length === 6 && found.every((t, i) => near(t, known[i], 1e-8)), "最初の 6 個の零点が既知の値と 8 桁一致");
  ok(known.every((t) => Math.hypot(B.zeta({ re: 0.5, im: t }).re, B.zeta({ re: 0.5, im: t }).im) < 1e-9), "既知の零点で |ζ| < 10⁻⁹");
  {
    const a = B.zeta({ re: 0.3, im: 20 }), b = B.zeta({ re: 0.3, im: -20 });
    ok(near(a.re, b.re, 1e-10) && near(a.im, -b.im, 1e-10) && Math.hypot(a.re, a.im) > 0, "左半平面でも ζ(s̄) は ζ(s) の複素共役");
  }
  ok(Math.abs(Math.abs(B.hardyZ(20)) - Math.hypot(B.zeta({ re: 0.5, im: 20 }).re, B.zeta({ re: 0.5, im: 20 }).im)) < 1e-9, "|Z(t)| = |ζ(1/2 + it)|");
  const z200 = B.findZeros(0, 200);
  ok(z200.length === 79 && near(B.zeroCountMain(200), 79.19, 0.01), "高さ 200 までの零点は 79 個、主要項は 79.19");
  ok(B.parseComplex("0.5+14.1347i").im === 14.1347 && B.parseComplex("-1").re === -1 && B.parseComplex("2i").im === 2 && B.parseComplex("abc") === null, "複素数の読み取り");

  /* ── 擬似量子コンピューター ── */
  const bell = new B.QSim(2).h(0).cnot(0, 1).probabilities();
  ok(near(bell[0], 0.5, 1e-12) && near(bell[3], 0.5, 1e-12) && near(bell[1] + bell[2], 0, 1e-12), "ベル状態");
  ok(near(new B.QSim(3).hAll().h(1).x(2).z(0).cnot(0, 2).norm(), 1, 1e-12), "ゲートはノルムを保つ");
  ok(near(new B.QSim(1).h(0).h(0).probabilities()[0], 1, 1e-12), "H を二度かけると元に戻る");
  const gm = new Array(256).fill(false); gm[77] = true;
  const g8 = B.grover(8, gm);
  ok(g8.iterations === 12 && g8.success > 0.999 && g8.top === 77, "グローバー 8 量子ビット: 12 回で 99.9% 以上");
  ok(near(g8.history[1], Math.pow(Math.sin(3 * Math.asin(1 / 16)), 2), 1e-12), "1 回目の成功確率が理論値 sin²(3θ) に一致");
  ok(B.grover(3, new Array(8).fill(false)).ok === false, "印がなければ断る");
  threw = false;
  try { new B.QSim(40); } catch (e) { threw = true; }
  ok(threw, "量子ビット数の上限を超えたら断る");
  const qz = B.quantumZeroSearch(10, 42, 6);
  ok(qz.ok && qz.marked === 7 && near(qz.zero, known[0], 1e-8) && qz.success > qz.classical * 5, "零点のある区間をグローバーで選び、零点 14.1347 に到達");

  /* ── プラグイン ── */
  ok(B.listPlugins().map((p) => p.name).join() === "riemann,quantum", "二つのプラグインが登録済み");
  ok(B.respondLocal("zeta(2)").lines[0].indexOf("1.6449340668") > 0, "対話から zeta(2)");
  ok(/3 個/.test(B.respondLocal("zeros(0..30)").title) && /証明ではありません/.test(B.respondLocal("zeros(0..30)").note), "zeros は証明ではないと明記");
  ok(B.respondLocal("zeta(1)").ok === false && B.respondLocal("grover(99, 1)").ok === false, "不正な引数は ok:false");
  ok(B.respondLocal("6 | n^3 - n").type === "verify", "プラグインに当たらない命題は検証器へ");
  B.registerPlugin({ name: "echo", title: "試験", commands: [{ pattern: /^echo (.+)$/, help: "echo x", run: (m) => ({ title: m[1], lines: [] }) }] });
  ok(B.respondLocal("echo hi").title === "hi" && B.listPlugins().length === 3, "プラグインを追加できる");
  B.registerPlugin({ name: "echo", title: "試験", commands: [{ pattern: /^echo (.+)$/, help: "echo x", run: () => { throw new Error("boom"); } }] });
  ok(B.respondLocal("echo hi").ok === false && B.listPlugins().length === 3, "プラグインの例外は外へ漏らさず、同名は置き換える");
  threw = false;
  try { B.registerPlugin({ name: "bad" }); } catch (e) { threw = true; }
  ok(threw, "不完全なプラグインは登録しない");

  /* ── 触れない入力 ── */
  const dw = new B.DwellDecoder(800);
  ok(dw.update("a", 0) === null && dw.update("a", 400) === null && near(dw.progress(), 0.5, 1e-12) && dw.update("a", 400) === "a", "注視 800 ミリ秒で確定");
  ok(dw.update("a", 5000) === null && dw.progress() === 0, "とどまり続けても二度目は確定しない");
  ok(dw.update("b", 16) === null && dw.progress() === 0 && dw.update(null, 5000) === null, "キーを離れると進行は 0 に戻る");
  const sc = new B.ScanDecoder(B.KEY_ROWS);
  sc.step(); ok(sc.select() === null && sc.highlight().col === 0, "走査: 1 回目の合図で行を選ぶ");
  sc.step(); sc.step(); ok(sc.select() === "x" && sc.phase === "row", "走査: 2 回目の合図でキー x を確定");
  const zw = B.zipfWeights(5, 1.1);
  ok(near(zw.reduce((a, b) => a + b, 0), 1, 1e-12) && zw[0] > zw[1] && near(zw[0] / zw[1], Math.pow(2, 1.1), 1e-12), "ゼータ分布の重み: 和は 1、比は 2^s");
  const pr = new B.Predictor();
  ok(pr.suggest("ze", 4)[0].text === "zeros(0..50)" && pr.suggest("zzz").length === 0, "入力の続きを予測する");
  ok(pr.nextChars("z")[0].char === "e" && near(pr.nextChars("z")[0].probability, 1, 1e-9), "次の 1 文字の予測");
  for (let i = 0; i < 40; i++) pr.learn("zeta(3)");
  ok(pr.suggest("ze", 4)[0].text === "zeta(3)", "よく使う入力ほど上位になる");
  const multi = B.respondLines("zeta(2)\n\n7 | n^2 - n\nこんにちは");
  ok(multi.length === 3 && multi[0].result.type === "plugin" && multi[1].result.items[0].verdict.status === "disproved" && multi[2].result.type === "help", "複数行を 1 行ずつ処理");

  /* ── 機械どうしの交信 ── */
  const texts = ["sum(k=1..n, k^3) = (n(n+1)/2)^2", "sum(k=1..n, 4k+3) = 2n^2 + 6n", "30 | n^5 - n", "7 | n^2 - n", "(x+1)^3 = x^3 + 3x^2 + 3x + 1", "x^2 = x", "collatz(1..500)", "sum(k=0..m, k/3) = m(m+1)/6"];
  ok(texts.every((t) => { const c = B.compile(t); return c.ok && B.decide(c.thought).status === B.verify(t).status; }), "文字列を内部表現に直してから判定しても結果は同じ");
  ok(!B.compile("リーマン予想は正しい").ok && B.decide(null).status === "unknown" && B.decide({ kind: "x" }).status === "unknown", "内部表現にできないものは不明");
  const same = (a, b) => JSON.stringify(a, (k, v) => typeof v === "bigint" ? v + "n" : v) === JSON.stringify(b, (k, v) => typeof v === "bigint" ? v + "n" : v);
  const thoughts = texts.map((t) => B.compile(t).thought).concat(B.imagineThoughts("seed", 40));
  ok(thoughts.every((t, i) => { const d = B.decodeFrame(B.encodeFrame({ type: "thought", id: i + 1, status: "proved", thought: t })); return d.ok && d.frame.id === i + 1 && same(d.frame.thought, t); }), "符号化して復号すると元の思考に戻る(" + thoughts.length + " 件)");
  const big = { kind: "identity", v: "x", A: [B.frac(-(2n ** 200n) + 1n, 3n ** 80n)], B: [B.frac(5)] };
  ok(same(B.decodeFrame(B.encodeFrame({ type: "thought", id: 4294967295, status: "unknown", thought: big })).frame.thought, big), "大きな整数と分数も正確に往復する");
  ok(B.crc32(new TextEncoder().encode("123456789"), 9) === 0xcbf43926, "CRC32 の既知の値");
  const fr = B.encodeFrame({ type: "thought", id: 7, status: "proved", thought: thoughts[0] });
  ok(fr[0] === 0x42 && fr[1] === 0x43 && !/sum|k\^3/.test(Buffer.from(fr).toString("latin1")), "フレームは二進で、命題の文章を含まない");
  let flipped = 0;
  for (let i = 0; i < fr.length; i++) for (let bit = 0; bit < 8; bit++) { const c = fr.slice(); c[i] ^= 1 << bit; if (!B.decodeFrame(c).ok) flipped++; }
  ok(flipped === fr.length * 8, "1 ビットでも変わったフレームはすべて拒否する(" + flipped + " 通り)");
  ok([0, 1, 5, 9, fr.length - 1].every((n) => !B.decodeFrame(fr.slice(0, n)).ok) && !B.decodeFrame("text").ok && !B.decodeFrame(null).ok && B.decodeFrame(fr.buffer).ok, "切れたフレームと二進でない入力を拒否する");
  const seal = (body) => { const o = new Uint8Array(body.length + 4); o.set(body); new DataView(o.buffer).setUint32(body.length, B.crc32(o, body.length), true); return o; };
  const bad = [
    [0x42, 0x43, 2, 0x11, 1, 1, 0, 0, 0, 0],                 /* 版が違う */
    [0x42, 0x43, 1, 0x7f, 1, 1, 0, 0, 0, 0],                 /* 未知のフレーム */
    [0x42, 0x43, 1, 0x11, 1, 3, 0, 0, 0, 0],                 /* 判定の値 */
    [0x42, 0x43, 1, 0x11, 1, 1, 9, 0, 0, 0],                 /* 余分なデータ */
    [0x42, 0x43, 1, 0x10, 1, 1, 9, 0, 0, 0],                 /* 未知の思考 */
    [0x42, 0x43, 1, 0x10, 1, 1, 3, 0x31, 0, 0],              /* 変数が英字でない */
    [0x42, 0x43, 1, 0x10, 1, 1, 3, 0x78, 1, 2, 0, 0],        /* 分母 0 */
    [0x42, 0x43, 1, 0x10, 1, 1, 3, 0x78, 1, 4, 2, 0],        /* 既約でない 2/2 */
    [0x42, 0x43, 1, 0x10, 1, 1, 3, 0x78, 1, 0, 1, 0],        /* 最高次が 0 */
    [0x42, 0x43, 1, 0x10, 1, 1, 3, 0x78, 0x7f, 0, 0, 0],     /* 次数が上限超え */
    [0x42, 0x43, 1, 0x10, 1, 1, 1, 0x6b, 0x6b, 1, 0, 0],     /* 添字と上限が同じ */
    [0x42, 0x43, 1, 0x10, 0x81, 0x00, 1, 4, 1, 2]            /* 正規形でない整数 */
  ];
  ok(bad.every((x) => !B.decodeFrame(seal(Uint8Array.from(x))).ok), "検査符号が正しくても、規則に合わない内容は拒否する(" + bad.length + " 種)");
  const r2 = B.rng(99); let crashed = 0;
  for (let i = 0; i < 3000; i++) {
    const n = 4 + Math.floor(r2() * 60), body = new Uint8Array(n);
    for (let j = 0; j < n; j++) body[j] = Math.floor(r2() * 256);
    body[0] = 0x42; body[1] = 0x43; body[2] = 1; body[3] = r2() < 0.8 ? 0x10 : 0x11;
    try { const d = B.decodeFrame(seal(body)); if (d.ok && d.frame.type === "thought") B.decide(d.frame.thought); } catch (e) { crashed++; }
  }
  ok(crashed === 0, "無作為な 3000 個のフレームで例外を出さない");
  ok(B.decide({ kind: "zeros", a: 10, b: 42, zeros: B.findZeros(10, 42) }).status === "proved" && B.decide({ kind: "zeros", a: 10, b: 42, zeros: [14.134725] }).status === "disproved" && B.decide({ kind: "zeros", a: 10, b: 900, zeros: [] }).status === "unknown", "零点の主張を再計算で確かめる");
  const [la, lb] = B.memoryPair(), seen = [], back = [], errs = [];
  lb.onexchange = (e) => seen.push(e); la.onverdict = (e) => back.push(e); la.onerror = (e) => errs.push(e); lb.onerror = (e) => errs.push(e);
  const sentT = B.imagineThoughts("pair", 30);
  sentT.forEach((t) => la.sendThought(t));
  ok(seen.length === 30 && back.length === 30 && seen.every((e, i) => e.agree && same(e.thought, sentT[i]) && e.verdict.status === B.decide(sentT[i]).status), "一対の交信: 30 個の思考が届き、双方の判定が一致");
  ok(new Set(seen.map((e) => e.verdict.status)).size >= 2 && la.stats.sent === 30 && lb.stats.received === 30 && la.stats.bytesOut === lb.stats.bytesIn && lb.stats.bytesOut === la.stats.bytesIn && lb.stats.bytesOut === 30 * 10, "統計と送受信バイト数が両側で合う");
  la.sendThought(B.compile("7 | n^2 - n").thought, "proved");
  ok(seen[30].claimed === "proved" && seen[30].verdict.status === "disproved" && !seen[30].agree && lb.stats.disagreed === 1 && seen[30].verdict.counterexample.n === 2, "相手が偽の判定を付けても、受け手は自分で反証する");
  lb.sendThought(B.compile("6 | n^3 - n").thought);
  ok(la.stats.received === 1 && lb.stats.agreed === 31, "交信は双方向");
  la.receive(B.encodeFrame({ type: "verdict", id: 9999, status: "proved" })); la.receive(Uint8Array.from([1, 2, 3]));
  ok(la.stats.rejected === 2 && errs.length === 2, "送っていない思考への返信と壊れたデータを数えて捨てる");

  console.log("\n" + passed + " 件成功 / " + failed + " 件失敗");
  if (failed) { console.log("FAILED"); process.exit(1); }
  console.log("ALL ENGINE TESTS PASSED");
})();
