/*
 * engine-test.js — Bada Singularity のエンジン単体テスト (Node で実行)
 *
 *   node bada_singularity/tools/engine-test.js
 *
 * index.html のインライン <script> を抜き出して (DOM なしで) 純ロジックを検証します:
 *   1. 状態ベクトル・シミュレータ (ゲート・測定・QFT・Yang–Baxter)
 *   2. 量子 Bada 言語 (構文・def/for/if・日本語表記・エラー・上限)
 *   3. 量子暗号 (BB84 / E91 / ワンタイムパッド / 盗聴検出)
 *   4. Jones 多項式 (文献値との一致)
 *   5. 全アプリ総決算 (台帳のパスが実在し、全量子核が検算を通る)
 *   6. 特異点エンジン (合成回路の正しさ・決定論・未学習課題での短縮)
 *   7. 生成 AI カーネル
 *   8. Bada XP ∞ (ローカル分派の振り分け・説明・文脈 / 超自我と彼岸 / LLM 接続の要求と書き直しループ)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..", "..");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no inline <script> in index.html"); process.exit(1); }
const E = { console, Math, Promise };
vm.createContext(E);
vm.runInContext(m[1], E);

let pass = 0, fail = 0;
function ok(cond, name) { if (cond) pass++; else { fail++; console.error("  ✗ " + name); } }
function near(a, b, eps) { return Math.abs(a - b) < (eps || 1e-9); }
function section(s) { console.log("— " + s); }
function run(src, seed) { return E.badaRun(src, { seed: seed === undefined ? 1 : seed }); }

section("1. 状態ベクトル・シミュレータ");
{
  let r = run("qubit a b\nH a\nCNOT a b");
  const p = E.qsProbs(r.state);
  ok(near(p[0], 0.5) && near(p[3], 0.5) && near(p[1], 0) && near(p[2], 0), "ベル状態の振幅");
  ok(near(E.qsQubitEntropy(r.state, 0), 1), "ベル対のもつれエントロピー = 1");
  r = run("qreg q 5\nfor i in 0..5 { H q[i] }\nfor i in 0..5 { RX(0.3 * i) q[i] }\nCCX q[0] q[1] q[2]\nCSWAP q[0] q[3] q[4]\nBRAID q[1] q[2]\nqft\nCP(0.7) q[0] q[4]");
  ok(near(E.qsProbs(r.state).reduce((a, b) => a + b, 0), 1), "ユニタリ性 (ノルム保存)");
  r = run("qreg q 3\nX q[0]\nX q[2]\nqft\niqft\nassert near(amp2(5), 1)");
  ok(r.ok, "QFT と逆 QFT が打ち消す");
  r = run("qreg q 3\nX q[1]\nqft");
  ok(E.qsProbs(r.state).every((x) => near(x, 1 / 8)), "基底状態の QFT は一様分布");
  r = run("qreg q 2\nX q[1]\nqft");            /* QFT|1⟩ = ½ Σ i^j |j⟩ */
  ok(near(r.state.re[1], 0) && near(r.state.im[1], 0.5) && near(r.state.re[2], -0.5) && near(r.state.im[3], -0.5), "QFT の位相 (|1⟩ → ½Σ iʲ|j⟩)");
  r = run("qubit a b\nBRAID a b\nBRAIDI a b\nassert near(amp2(0), 1)\nBRAID a b\nassert near(ent(a), 1)");
  ok(r.ok, "BRAID はユニタリでエンタングルする");
  r = run(E.SG_ALGOS.braid.gen(12345));
  ok(r.ok, "Yang–Baxter 方程式 σ₁σ₂σ₁ = σ₂σ₁σ₂");
  let ones = 0;
  for (let s = 0; s < 400; s++) ones += run("qubit q\nRY(pi / 3) q\nlet r = measure q", s).vars.r;
  ok(Math.abs(ones / 400 - 0.25) < 0.07, "測定の統計 (sin²(π/6) = 0.25 に近い: " + ones / 400 + ")");
  r = run("qubit a b\nH a\nCNOT a b\nlet x = measure a\nlet y = measure b\nassert x == y", 9);
  ok(r.ok, "測定による収縮 (ベル対は相関する)");
  r = run("qreg q 4\nfor i in 0..4 { H q[i] }\nrepeat 3 { mark 11; diffuse }\nassert amp2(11) > 0.96");
  ok(r.ok, "Grover: 4 量子ビット 3 反復で 96% 以上");
}

section("2. 量子 Bada 言語");
{
  let r = run("let x = 2 + 3 * 4 ^ 2 - 10 % 4\nprint x, \"は\", x / 2\nassert x == 48");
  ok(r.ok && r.out[0] === "48 は 24", "式の優先順位と print");
  r = run("qubit a b c\ndef ent(x, y) { H x; CNOT x y }\ndef rot(q, t) { RY(t) q }\nent(a, b)\nent b c\nrot(c, pi / 2)\nrot c 0");
  ok(r.ok && r.gates === 6, "def (量子ビット引数と数値引数)");
  r = run("let n = 0\nfor i in 0..5 { if i % 2 == 0 { n = n + i } else if i == 3 { n = n + 100 } else { n = n - 1 } }\nlet k = 0\nwhile k < 3 { k = k + 1 }\nassert n == 105 && k == 3");
  ok(r.ok, "for / if / else if / while");
  r = run("量子ビット あ い\nH あ\nCNOT あ い\n検証 near(amp2(3), 0.5)\n表示 \"よし\"");
  ok(r.ok && r.out[0] === "よし", "日本語表記");
  ok(E.SG_EXAMPLES.every((x) => run(x[1], 5).ok), "同梱の例がすべて通る");
  r = run("qubit a\nH b");
  ok(!r.ok && /行 2/.test(r.error) && /未宣言/.test(r.error), "未宣言の量子ビットは行番号つきで報告");
  ok(!run("qubit a\nCNOT a a").ok, "同じ量子ビットへの 2 量子ビットゲートを拒否");
  ok(!run("qubit a\nassert prob(a) > 0.5").ok, "assert の失敗を報告");
  ok(!run("qreg q 13").ok, "量子ビット数の上限 (12)");
  ok(!run("while 1 { }").ok, "無限ループは実行ステップ上限で止まる");
  ok(!run("def f() { f() }\nf()").ok, "無限再帰は止まる");
  ok(!run("qubit a\nH a }").ok && !run("repeat 2 { H a").ok && !run("print \"abc").ok, "構文エラー");
  r = run("app bada_vm_pro\napp mimir\nassert app_ok");
  ok(r.ok, "app 文でアプリの量子核を呼ぶ");
  ok(!run("app no_such_app").ok, "台帳にないアプリは拒否");
  ok(JSON.stringify(run("qreg q 3\nH q[0]\nlet r = measure", 3).vars) === JSON.stringify(run("qreg q 3\nH q[0]\nlet r = measure", 3).vars), "同じ種なら同じ結果");
}

section("3. 量子暗号");
{
  let a = E.bb84Run(2000, false, E.sgRng(1)), b = E.bb84Run(2000, true, E.sgRng(2));
  ok(a.secure && a.qber === 0 && a.keyA.join("") === a.keyB.join("") && a.keyA.length > 300, "BB84: 盗聴なしは QBER 0 で鍵が一致 (" + a.keyA.length + " ビット)");
  ok(Math.abs(a.sifted / 2000 - 0.5) < 0.05, "BB84: ふるいで約半分が残る");
  ok(!b.secure && Math.abs(b.qber - 0.25) < 0.06 && b.keyA.length === 0, "BB84: intercept-resend は QBER ≈ 25% で検出、鍵を破棄 (" + (b.qber * 100).toFixed(1) + "%)");
  let det = 0;
  for (let s = 0; s < 40; s++) if (!E.bb84Run(1024, true, E.sgRng(100 + s)).secure) det++;
  ok(det === 40, "BB84: 40 回の盗聴をすべて検出");
  let c = E.e91Run(4000, false, E.sgRng(3)), d = E.e91Run(4000, true, E.sgRng(4));
  ok(c.secure && Math.abs(c.chsh - 2 * Math.SQRT2) < 0.25 && c.keyError === 0, "E91: S ≈ 2√2 で鍵が一致 (S = " + c.chsh.toFixed(3) + ")");
  ok(!d.secure && d.chsh < 2, "E91: 盗聴すると S は古典上限 2 を超えない (S = " + d.chsh.toFixed(3) + ")");
  let r = run("bb84 1024\nassert secure\nencrypt \"量子の鍵 🔑 ABC\"\ndecrypt\nassert roundtrip", 7);
  ok(r.ok && r.out[r.out.length - 1] === "復号: 量子の鍵 🔑 ABC", "OTP: UTF-8 文を暗号化して復号");
  ok(r.crypto.cipher.bytes.length === E.utf8Enc("量子の鍵 🔑 ABC").length && E.bytesHex(r.crypto.cipher.bytes) !== E.bytesHex(E.utf8Enc("量子の鍵 🔑 ABC")), "OTP: 暗号文は平文と同じ長さで、平文とは異なる");
  r = run("bb84 600\nencrypt \"aaaa\"\nlet k1 = keyleft\nencrypt \"aaaa\"\nassert keyleft == k1 - 32", 7);
  ok(r.ok, "OTP: 鍵は使い捨て (2 通目は別の鍵ビットを消費)");
  ok(!run("bb84 64\nencrypt \"this message is far too long for the key\"", 7).ok, "OTP: 鍵が足りなければ拒否");
  ok(!run("bb84 1024 eve\nencrypt \"x\"", 7).ok, "盗聴を検出したら暗号化しない");
  ok(!run("encrypt \"x\"").ok, "鍵配送の前は暗号化しない");
  r = run("jones 1 1 1\nbb84 512\nencrypt \"seal\"\ndecrypt\nassert roundtrip", 7);
  ok(r.ok && /^[0-9a-f]{8}$/.test(r.crypto.seal), "Jones 封緘つきの往復");
}

section("4. Jones 多項式 (文献値)");
{
  ok(E.jonesPoly([1]).text === "1", "ひねり 1 個 = 自明な結び目 (Reidemeister I)");
  ok(E.jonesPoly([1, -1]).text === "-t^(1/2) - t^(-1/2)", "σ₁σ₁⁻¹ = 2 成分の自明な絡み目 (Reidemeister II)");
  ok(E.jonesPoly([1, 1, 1]).text === "-t^4 + t^3 + t", "右手三葉結び目");
  ok(E.jonesPoly([-1, -1, -1]).text === "t^(-1) + t^(-3) - t^(-4)", "左手三葉結び目 (鏡像)");
  ok(E.jonesPoly([1, 1]).text === "-t^(5/2) - t^(1/2)", "Hopf 絡み目");
  ok(E.jonesPoly([1, -2, 1, -2]).text === "t^2 - t + 1 - t^(-1) + t^(-2)", "8 の字結び目");
  ok(E.jonesPoly([1, 2, 1]).text === E.jonesPoly([2, 1, 2]).text, "組みひも関係 σ₁σ₂σ₁ = σ₂σ₁σ₂ で不変");
}

section("5. 全アプリ総決算");
{
  const missing = E.SG_APPS.filter((a) => !fs.existsSync(path.join(root, a.path)));
  ok(missing.length === 0, "台帳の全パスがリポジトリに実在 (不足: " + missing.map((a) => a.path).join(", ") + ")");
  ok(new Set(E.SG_APPS.map((a) => a.id)).size === E.SG_APPS.length && E.SG_APPS.length >= 80, "台帳は重複なし (" + E.SG_APPS.length + " 本)");
  const listed = JSON.parse(fs.readFileSync(path.join(root, "bada_gui_gpt", "apps.json"), "utf8"));
  const paths = new Set(E.SG_APPS.map((a) => a.path));
  const notIn = listed.filter((a) => a.id !== "bada_singularity" && !paths.has(a.path));
  ok(notIn.length === 0, "Bifröst の apps.json の全アプリを含む (不足: " + notIn.map((a) => a.id).join(", ") + ")");
  ok(E.SG_APPS.every((a) => E.SG_ALGOS[a.algo]), "全アプリに量子核がある");
  ok(Object.keys(E.SG_ALGOS).every((k) => E.SG_APPS.some((a) => a.algo === k)), "全種類の量子核が使われている");
  for (const seed of [1, 2, 3, 99, 2026]) {
    const s = E.sgSettleAll(seed);
    ok(s.ok === s.total, "種 " + seed + ": " + s.ok + " / " + s.total + " 本が検算を通過 " + s.rows.filter((r) => !r.ok).map((r) => r.id + " " + r.error).join("; "));
    ok(s.rows.every((r) => r.asserts >= 1), "種 " + seed + ": どの量子核も assert を 1 件以上持つ");
  }
  /* 検算が飾りでないこと: 量子核を壊すと assert が落ちる */
  ok(!run(E.SG_ALGOS.bell.gen().replace("CNOT a b", "")).ok, "壊した Bell 核は検算に落ちる");
  ok(!run(E.SG_ALGOS.bitflip.gen(7).replace(/if s0 == 1 && s1 == 1 \{ X d\[1\] \}\n/, "").replace(/X d\[\d\]   # 雑音/, "X d[1]   # 雑音")).ok, "訂正を抜いた誤り訂正核は検算に落ちる");
}

section("6. 特異点エンジン");
{
  const g = E.singularityRun({ seed: 7 }), g2 = E.singularityRun({ seed: 7 });
  ok(JSON.stringify(g) === JSON.stringify(g2), "同じ種なら同じ結果 (決定論)");
  const tasks = E.SG_TASKS.concat(E.SG_HELDOUT);
  let good = 0, total = 0;
  g.train.concat(g.transfer).forEach((row) => {
    if (!row.program) return;
    total++;
    const task = tasks.find((t) => t.id === row.id), r = run(row.program);
    if (r.ok && E.qsFidelity(E.seqApply(task.n, task.ref), r.state) > 1 - 1e-9) good++;
  });
  ok(total > 0 && good === total, "合成した量子 Bada を言語処理系で実行すると目標状態に一致 (" + good + " / " + total + ")");
  ok(g.library.length >= 4, "マクロを獲得する (" + g.library.length + " 個)");
  ok(E.SG_HELDOUT.every((h) => !E.SG_TASKS.some((t) => t.id === h.id)), "未学習課題は学習課題と重ならない");
  const T = E.singularityTrials(7, 5);
  ok(T.speedup > 1.5, "未学習課題の探索回数が 5 種の合算で 1.5 倍以上短縮 (×" + T.speedup.toFixed(2) + "、種ごと ×" + T.min.toFixed(1) + "〜×" + T.max.toFixed(1) + ")");
  ok(T.solvedLib > T.solvedBase, "未学習課題の解決数が増える (" + T.solvedBase + " → " + T.solvedLib + " / " + T.tasks + ")");
  const pr = E.seqPrune(2, [E.G("S", 0), E.G("H", 0), E.G("Z", 1), E.G("CNOT", 0, 1), E.G("X", 0), E.G("X", 0)], E.seqApply(2, E.ghzGates(2)));
  ok(pr.length === 2, "刈り込みは不要なゲートを落とす");
}

section("7. 生成 AI カーネル");
{
  const cases = [["ベル状態を作って", "run"], ["グローバーで 5 を探索", "run"], ["「こんにちは」を暗号化", "run"], ["盗聴を検出して", "run"],
                 ["Mimir", "run"], ["E91 で鍵を配って", "run"], ["三葉結び目の Jones", "run"], ["総決算", "settle"], ["特異点", "singularity"], ["今日の天気は", "unknown"]];
  cases.forEach(([q, action]) => {
    const k = E.kernelCompose(q, 3);
    ok(k.action === action && (action !== "run" || (k.result.ok && k.stages.length === 5)), "「" + q + "」→ " + action);
  });
  const k = E.kernelCompose("「秘密の文」を暗号化", 3);
  ok(k.result.out.some((l) => l === "復号: 秘密の文"), "依頼文の「…」を平文として往復する");
}

section("8. Bada XP ∞");
async function section8() {
  ok(near(E.XP.mathEval("gamma(5)"), 24, 1e-9) && E.XP.answer("12 の階乗").text.endsWith("479001600"), "Bada XP 計算機 (Γ(5) = 24、12! = 479001600)");
  ok(E.XP.answer("要約 量子は重ね合わせる。量子はもつれる。測定で収縮する。猫は寝る。").mode === "summary", "Bada XP 要約");
  ok(E.XP.proveAbout("x").verdict.length > 0 && near(E.XP.place("あ い う").H, Math.log2(3)), "未知事前エンジンとシャノン H");
  const ses = { seed: 1 };
  let r = E.sgChat("ベル状態を作って。そして説明して", ses);
  ok(r.steps.length === 2 && r.steps[0].result.ok && /アダマール/.test(r.steps[1].text), "複数の依頼を分解し、直前のプログラムを説明する");
  r = E.sgChat("もう一度", ses);
  ok(r.steps[0].result.ok && ses.seed === 2, "「もう一度」は種を変えて再実行する");
  r = E.sgChat("qreg q 3\nH q[0]\nfor i in 1..3 { CNOT q[0] q[i] }\nassert near(amp2(7), 0.5)", ses);
  ok(r.steps.length === 1 && r.steps[0].result.ok && r.steps[0].result.asserts === 1, "貼られた量子 Bada はそのまま実行する");
  r = E.sgChat("これを実行\n```bada\nqubit a\nX a\nassert near(prob(a), 1)\n```", ses);
  ok(r.steps[0].result.ok, "``` ブロックの量子 Bada を実行する");
  r = E.sgChat("「一。二。三」を暗号化", ses);
  ok(r.steps.length === 1 && r.steps[0].result.out.some((l) => l === "復号: 一。二。三"), "「…」の中の句点では依頼を分けない");
  ok(E.sgChat("12 の階乗", ses).steps[0].route === "Bada XP 計算機", "計算は Bada XP 計算機へ");
  ok(/87|\d+ \/ \d+ 本/.test(E.sgChat("総決算", ses).text) && /有界/.test(E.sgChat("自己改良", ses).text), "総決算と自己改良を会話から実行");
  ok(E.sgChat("今日の天気は", ses).steps[0].route.startsWith("Bada XP ["), "当たらない問いは Bada XP の未知事前エンジンへ");
  ok(E.sgChat("qubit a\nH b", ses).steps[0].result.ok === false, "誤った量子 Bada は失敗として報告する");
  ok(!E.looksLikeBada("H を説明して") && !E.looksLikeBada("こんにちは") && E.looksLikeBada("# c\n量子ビット あ\nH あ"), "量子 Bada の判定");
  ok(/行 1: 量子ビット/.test(E.explainBada("qubit a\nrepeat 2 { H a }")) && /構文エラー/.test(E.explainBada("qubit a }")), "explainBada");
  /* 超自我と彼岸 */
  r = E.sgChat("あの世を見せて", { seed: 1 });
  ok(r.steps[0].action === "higan" && /どんなソフトウェアにもできません/.test(r.text) && r.steps[0].superego.level === "honest", "「あの世」には、できないと正直に答える");
  let hv = E.higanView(E.HIGAN_PROGRAM, 1);
  ok(hv.result.ok && hv.branches.length === 3 && near(hv.shigan + hv.higan, 1), "彼岸: 此岸と彼岸の重みの和は 1");
  ok(near(hv.branches[0].p, 0.5) && near(hv.branches[1].p, 1) && hv.branches[1].others.length === 0, "彼岸: もつれた相手の測定には枝が残らない");
  ok(near(hv.branches[0].p + hv.branches[0].others[0][1], 1) && near(hv.branches[2].p + hv.branches[2].others[0][1], 1), "彼岸: 各測定で実現した枝と実現しなかった枝の確率の和は 1");
  hv = E.higanView("qreg q 3\nfor i in 0..3 { H q[i] }\nmeasure", 4);
  ok(near(hv.shigan, 1 / 8) && hv.branches[0].others.length === 7 && near(hv.bits, 3), "彼岸: 一様な 3 量子ビットの測定は 3 ビット、彼岸に 7 枝");
  ok(E.higanView("qubit a\nX a", 1).higan === 0, "彼岸: 測定がなければ枝は分かれない");
  ok(E.sgChat("ベル状態", { seed: 1 }).steps[0].superego.level === "verified" && E.sgChat("今日の天気は", { seed: 1 }).steps[0].superego.level === "unverified" &&
     E.sgChat("qubit a\nH b", { seed: 1 }).steps[0].superego.level === "failed" && E.sgChat("qubit a\nH a", { seed: 1 }).steps[0].superego.level === "ran", "超自我: 検算済み / 未検証 / 失敗 / 実行のみ を区別する");
  ok(/死後の世界を見る/.test(E.llmSystemPrompt()), "LLM にも超自我の規則を渡す");
  /* システムプロンプトに載せた文法の例は、実際に処理系を通る */
  ok(run("qreg q 2\nRY(pi / 4) q[0]\nCNOT q[0] q[1]\nlet r = measure\nprint r, \"x\"\nassert near(prob(q[0]) + (1 - prob(q[0])), 1)").ok, "システムプロンプトの文法例が通る");

  /* LLM 接続: 要求の形 */
  let req = E.llmBuildRequest([{ role: "user", content: "x" }], { model: "claude-opus-5-5", key: "K" });
  ok(req.url === "https://api.anthropic.com/v1/messages" && req.headers["x-api-key"] === "K" && req.headers["anthropic-version"] === "2026-10-21" &&
     req.headers["anthropic-dangerous-direct-browser-access"] === "true", "要求ヘッダ");
  ok(req.body.model === "claude-opus-5-5" && req.body.thinking.type === "adaptive" && req.body.output_config.effort === "high" &&
     req.body.max_tokens === 16000 && !("temperature" in req.body) && !("budget_tokens" in req.body.thinking), "要求本文 (adaptive thinking・effort 明示・サンプリング指定なし)");
  ok(req.body.fallbacks === "default" && req.headers["anthropic-beta"] === "server-side-fallback-2026-07-01", "拒否時のフォールバックを有効化");
  req = E.llmBuildRequest([], { model: "claude-haiku-5-5", key: "K" });
  ok(!("fallbacks" in req.body) && !("anthropic-beta" in req.headers), "Haiku にはフォールバックを付けない");
  ok(E.GPT_MODELS.map((x) => x.id).join() === "local,claude-opus-5-5,claude-fable-5-2,claude-sonnet-5-5,claude-haiku-5-5", "モデル一覧");

  /* LLM 接続: 実行 → 失敗の差し戻し → 書き直し */
  const bad = "```bada\nqubit a b\nH a\nCNOT a c\n```", good = "直しました\n```bada\nqubit a b\nH a\nCNOT a b\nassert near(amp2(3), 0.5)\n```";
  function fake(replies, calls) {
    return async (url, init) => {
      calls.push(JSON.parse(init.body));
      const x = replies[Math.min(calls.length - 1, replies.length - 1)];
      if (x.status) return { ok: false, status: x.status, json: async () => ({ error: { message: "m" } }) };
      return { ok: true, status: 200, json: async () => ({ model: "claude-opus-5-5", stop_reason: x.stop || "end_turn", content: [{ type: "thinking", thinking: "", signature: "s" }, { type: "text", text: x.text }] }) };
    };
  }
  let calls = [], hist = [];
  let t = await E.llmTurn(hist, "ベル", { model: "claude-opus-5-5", key: "K" }, fake([{ text: bad }, { text: good }], calls), 1);
  ok(t.ok && t.verified && t.repairs === 1 && calls.length === 2, "失敗した量子 Bada を差し戻すと書き直しが通る");
  ok(calls[1].messages.length === 3 && calls[1].messages[1].content[0].type === "thinking" && /失敗/.test(calls[1].messages[2].content), "履歴は thinking ブロックごと返し、実行出力を差し戻す");
  ok(hist.length === 4 && hist[3].role === "assistant", "履歴に往復が残る");
  calls = [];
  t = await E.llmTurn([], "x", { model: "claude-opus-5-5", key: "K" }, fake([{ text: bad }], calls), 1);
  ok(t.ok && !t.verified && calls.length === 3, "直らなければ 2 回で打ち切り、未検証と報告する");
  calls = []; hist = [];
  t = await E.llmTurn(hist, "x", { model: "claude-opus-5-5", key: "bad" }, fake([{ status: 401 }], calls), 1);
  ok(!t.ok && /401/.test(t.error) && hist.length === 0, "401 は説明つきで返し、履歴を汚さない");
  t = await E.llmTurn([], "x", { model: "claude-opus-5-5", key: "K" }, fake([{ status: 429 }], []), 1);
  ok(!t.ok && /429/.test(t.error), "429 を報告する");
  t = await E.llmTurn([], "x", { model: "claude-opus-5-5", key: "K" }, fake([{ text: "", stop: "refusal" }], []), 1);
  ok(!t.ok && /refusal/.test(t.error), "refusal を報告する");
  t = await E.llmTurn([], "x", { model: "claude-opus-5-5", key: "K" }, async () => { throw new Error("net"); }, 1);
  ok(!t.ok && /接続/.test(t.error), "通信失敗を報告する");
  t = await E.llmTurn([], "x", { model: "claude-opus-5-5", key: "K" }, fake([{ text: "コードなしの答え" }], []), 1);
  ok(t.ok && !t.verified && t.runs.length === 0, "コードのない答えは検証済みと表示しない");
}

section8().then(() => {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, (e) => { console.error(e); process.exit(1); });
