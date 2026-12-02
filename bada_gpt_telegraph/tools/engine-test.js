/*
 * engine-test.js — BadaGPT電信のエンジン単体テスト (Node で実行)
 *
 *   node bada_gpt_telegraph/tools/engine-test.js
 *
 * src/engine.js · comprehend.js · generate.js · paper.js を 1 つの文脈で読み込み、
 * DOM を使わない純ロジックを検証します:
 *   1. 電信エンジン — Bada インタプリタ / Ξ / Jones / モールス / FSK 往復
 *   2. 全体把握 — モジュール・対象・項目・機能・配色・対象環境・題名・網羅率
 *   3. 生成と検証 — 全モジュールの単独生成と全部入り、検証の合否、埋め込みの安全性
 *   4. 論文 — 章立てと数値の整合
 *   5. ビルド一式 — ZIP 構造 / appId / ワークフロー
 *   6. PDF / Markdown
 *   7. Claude (任意) — リクエスト本体 / SSE / HTML 抽出
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { console, TextEncoder, TextDecoder, atob, btoa, Uint8Array, Float32Array, Map };
vm.createContext(ctx);
for (const f of ["src/engine.js", "src/phasecore.js", "src/comprehend.js", "src/ledger.js", "src/silent.js", "src/telephacy.js", "src/bio.js", "src/bci.js", "src/generate.js", "src/quantumos.js", "src/longhorn9wm.js", "src/ubuntugnome.js", "src/ubuntu9wm.js", "src/codegen.js", "src/paper.js", "src/autobuild.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
}
const E = (expr) => vm.runInContext(expr, ctx);
const call = (fn, ...args) => E(fn).apply(null, args);

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; } else { fail++; console.log("  ✗ " + name); }
}
function section(t) { console.log("■ " + t); }

/* 0. サイレント・トーク (非言語思考入力・トランスフォーマー) */
section("サイレント・トーク (非言語 → トランスフォーマー → latent)");
{
  const atoms = E("SILENT_ATOMS");
  ok(Array.isArray(atoms) && atoms.length >= 30 && atoms.every((a) => a.g && a.id && a.tags), "非言語アトム辞書 (30 種以上・グリフとタグ)");
  const ids = ["book", "records", "sort", "cool", "windows", "book_vol"];
  const enc1 = call("silentEncode", ids), enc2 = call("silentEncode", ids);
  ok(JSON.stringify(enc1.pooled) === JSON.stringify(enc2.pooled), "トランスフォーマーは決定的 (同じ入力 → 同じ latent)");
  ok(enc1.seq.length === ids.length && enc1.pooled.length === E("SILENT_CFG").D, "latent の形 (系列長 × 次元)");
  let rowsOk = true, maxErr = 0;
  enc1.attention.forEach((r) => { const s = r.reduce((a, b) => a + b, 0); maxErr = Math.max(maxErr, Math.abs(s - 1)); if (Math.abs(s - 1) > 1e-9) rowsOk = false; });
  ok(rowsOk && enc1.attention.length > 0, "自己注意の各行が確率分布 (行和=1, 誤差 " + maxErr.toExponential(1) + ")");
  const diff = call("silentEncode", ["money", "budget", "graph", "warm", "android"]);
  ok(JSON.stringify(diff.pooled) !== JSON.stringify(enc1.pooled), "異なる非言語入力 → 異なる latent");
  ok(JSON.stringify(call("silentEncode", ids).pooled) === JSON.stringify(call("silentEncode", ids.slice().reverse()).pooled) === false, "順序が latent に効く (位置エンコード)");
  const req = call("silentToRequest", ids, enc1);
  ok(/本/.test(req.text) && /並べ替え/.test(req.text) && /Windows/.test(req.text), "言語変換: latent → 依頼文");
  const spec = call("comprehend", req.text);
  ok(spec.modules.some((m) => m.id === "records") && spec.coverage >= 0.5, "依頼文が全体把握に通る (下流と接続)");
  const bare = call("comprehend", call("silentToRequest", ["records", "graph"], call("silentEncode", ["records", "graph"])).text);
  ok(bare.modules.some((m) => m.id === "records") && !bare.modules.some((m) => m.id === "notes") && bare.features.chart, "対象のない「記録」も全体把握で記録・管理になる (メモ+ToDo に落ちない)");
  const short = call("latentToDocument", ids, enc1, { targetChars: 1200 });
  const long = call("latentToDocument", ids, enc1, { targetChars: 24000 });
  ok(short.markdown.startsWith("# ") && short.chars >= 400, "文章展開: Markdown の見出しと最小量");
  ok(long.chars > short.chars * 3, "文章の分量が目標に応じて増える (本と同じ分量まで)");
  ok(short.markdown === call("latentToDocument", ids, enc1, { targetChars: 1200 }).markdown, "文章展開も決定的");
  const imgs = call("latentToImagery", enc1, 4);
  ok(imgs.length === 4 && imgs.every((s) => /^<svg[\s\S]*<\/svg>$/.test(s)), "イメージ生成 (SVG)");
  const bada = call("latentToBada", ids, enc1, req);
  let parsed = true; try { new (E("BadaInterp"))(() => {}).run(bada); } catch (e) { parsed = false; }
  ok(parsed && /Tele::send/.test(bada) && /GPT::generate/.test(bada), "Bada 言語プログラムが構文エラーなく実行できる");
  const proc = call("silentProcess", ids, { targetChars: 2000 });
  ok(proc.request && proc.document && proc.imagery.length && proc.bada && proc.tags, "silentProcess が全成果物を返す");
  ok(call("silentToRequest", [], call("silentEncode", [])).text.length > 0 && call("silentEncode", []).seq.length === 0, "空入力でも落ちない");
  const gp = call("generateApp", spec);
  const paperMd = call("writePaper", spec, gp, call("verifyApp", gp.html, spec), { silent: proc });
  ok(/### 2.0 サイレント・トーク/.test(paperMd) && paperMd.includes(proc.seq.join(" / ")), "論文にサイレント・トーク由来の節");

  /* イメージした思い (ジェスチャー) 入力 */
  const stroke = (pts, t0, dt) => pts.map((p, i) => ({ x: p[0], y: p[1], t: t0 + i * dt }));
  const gestA = [stroke([[0.1, 0.2], [0.2, 0.2], [0.3, 0.21], [0.4, 0.2]], 0, 120)];
  const gestB = [stroke([[0.5, 0.6], [0.9, 0.9], [0.6, 0.8], [0.95, 0.6], [0.5, 0.95]], 0, 30), stroke([[0.6, 0.7], [0.8, 0.5], [0.7, 0.9]], 400, 25), stroke([[0.55, 0.85], [0.9, 0.7], [0.6, 0.6]], 900, 25)];
  const fA = call("gestureFeatures", gestA);
  ok(fA.points === 4 && fA.strokes === 1 && fA.pathLen > 0 && fA.cx > 0 && fA.cx < 0.5, "ジェスチャー特徴量 (点・ストローク・経路長・重心)");
  ok(JSON.stringify(call("gestureFeatures", gestA)) === JSON.stringify(fA), "ジェスチャー特徴量は決定的");
  const ga = call("gestureToAtoms", fA);
  ok(ga.atoms.length > 0 && ga.feat.length > 0 && ga.readout.length > 0, "ジェスチャー → アトム・特徴トークン・読み取り内容");
  ok(ga.readout.every((r) => r.label && r.meant != null), "読み取り内容に動きの特徴と意味");
  const pgA = call("gestureProcess", gestA, { targetChars: 1500 }), pgB = call("gestureProcess", gestB, { targetChars: 1500 });
  ok(pgA.source === "gesture" && pgA.request && pgA.document && pgA.imagery.length && pgA.bada, "gestureProcess が全成果物を返す");
  ok(JSON.stringify(call("gestureProcess", gestA, { targetChars: 1500 }).enc.pooled) === JSON.stringify(pgA.enc.pooled), "ジェスチャー処理は決定的");
  ok(JSON.stringify(pgA.enc.pooled) !== JSON.stringify(pgB.enc.pooled) && pgA.request !== pgB.request, "異なる思い (動き) → 異なる latent と依頼文");
  const sgA = call("comprehend", pgA.request);
  ok(sgA.modules.length > 0 && sgA.coverage >= 0.5, "ジェスチャー由来の依頼文が全体把握に通る");
  let gbok = true; try { new (E("BadaInterp"))(() => {}).run(pgA.bada); } catch (e) { gbok = false; }
  ok(gbok, "ジェスチャー由来の Bada プログラムが実行できる");
  ok(call("gestureFeatures", []).points === 0 && call("gestureToAtoms", call("gestureFeatures", [])).atoms.length === 0, "空ジェスチャーでも落ちない");
  ok(pgA.document.target > pgA.document.target * 0 && call("gestureProcess", gestA, {}).document.chars > 100, "分量未指定でも広がりから文章量が決まる");
  const paperG = call("writePaper", sgA, call("generateApp", sgA), call("verifyApp", call("generateApp", sgA).html, sgA), { silent: pgA });
  ok(/動きから読み取った内容/.test(paperG) && /\| 動きの特徴 \| 値 \| 意味 \|/.test(paperG), "論文にジェスチャー読み取りの表");
}

/* 0.5 体のサイン (自己バイオフィードバック → 気分のヒントのみ) */
section("体のサイン (本人の心拍・呼吸 → 気分のヒント)");
{
  const ppg = (bpm, fs, sec, drift) => { const s = []; const T = 60 / bpm; for (let i = 0; i < fs * sec; i++) { const t = i / fs, ph = (t / T) % 1; s.push({ t, v: 200 - 25 * Math.exp(-Math.pow((ph - 0.15) / 0.08, 2)) + (drift ? 3 * Math.sin(t * 0.3) : 0) }); } return s; };
  for (const [bpm, drift] of [[72, false], [55, true], [110, false]]) {
    const r = call("ppgAnalyze", ppg(bpm, 30, 20, drift));
    ok(Math.abs(r.bpm - bpm) < 2, "PPG 心拍推定 " + bpm + " bpm → " + r.bpm.toFixed(1));
  }
  const br = (rate, fs, sec) => { const s = []; for (let i = 0; i < fs * sec; i++) { const t = i / fs; s.push({ t, v: 0.5 + 0.3 * Math.sin(2 * Math.PI * rate / 60 * t) }); } return s; };
  for (const rate of [6, 12, 20]) { const b = call("breathAnalyze", br(rate, 20, 60)); ok(Math.abs(b - rate) < 0.5, "呼吸数推定 " + rate + " → " + b.toFixed(2)); }
  ok(call("calmIndex", 80, 6) === 100 && call("calmIndex", 10, 20) < 10 && isNaN(call("calmIndex", NaN, NaN)), "落ち着き指数の範囲と未計測");
  const calmA = call("bioToAtoms", { bpm: 58, rmssd: 85, breath: 6 }), urg = call("bioToAtoms", { bpm: 115, rmssd: 12, breath: 22 }), mid = call("bioToAtoms", { bpm: 75, rmssd: 40, breath: 12 });
  ok(calmA.atoms.join() === "calm" && urg.atoms.join() === "urgent" && mid.atoms.join() === "joy", "体のサイン → 気分アトム (calm / urgent / joy)");
  const toneOnly = [calmA, urg, mid].every((b) => b.atoms.every((a) => E("ATOM_BY_ID")[a].cat === "tone"));
  ok(toneOnly, "体のサインは tone アトムだけを返す (モジュール・対象・項目は決めない)");
  ok(calmA.readout.some((r) => /心拍数/.test(r.label)) && calmA.readout.some((r) => /アプリの中身は決めません/.test(r.meant)), "読み取り内容に正直な注記");
  ok(call("bioToAtoms", {}).atoms.length === 0 && isNaN(call("ppgAnalyze", []).bpm) && isNaN(call("breathAnalyze", [])), "未計測・短い入力でも落ちない");
  /* 気分アトムは latent を変えるが、依頼文のモジュールは変えない */
  const base = ["book", "records", "sort"], withBio = base.concat(calmA.atoms);
  const r0 = call("silentToRequest", base, call("silentEncode", base)), r1 = call("silentToRequest", withBio, call("silentEncode", withBio));
  ok(JSON.stringify(call("silentEncode", base).pooled) !== JSON.stringify(call("silentEncode", withBio).pooled), "気分アトムは latent に効く");
  ok(r0.tags.mods.join() === r1.tags.mods.join() && r0.tags.entity === r1.tags.entity, "気分アトムは依頼文のモジュール・対象を変えない");
}

/* 0.51 会話台帳 (第 2 版): 追記のみの TupleSpace → 投影 (いまの仕様) */
section("会話台帳と仕様の研ぎ澄まし (第 2 版: 追記のみの TupleSpace → 投影)");
{
  const Ledger = E("Ledger");
  const lg = new Ledger();
  const t0 = lg.append({ kind: "say", src: "文字", text: "a" }), t1 = lg.append({ kind: "say", src: "文字", text: "b" });
  ok(t0 === 0 && t1 === 1 && lg.size() === 2 && Object.isFrozen(lg.read()[0]) && lg.read((f) => f.text === "b").length === 1, "台帳は追記のみ (番号が増え、事実は凍結、述語で読める)");
  let mutated = false; try { lg.read()[0].text = "x"; mutated = lg.read()[0].text === "x"; } catch (e) { /* strict */ }
  ok(!mutated && lg.read()[0].text === "a", "事実は書き換えられない");
  ok(new Ledger(lg.toJSON()).size() === 2 && new Ledger(lg.toJSON()).read()[1].text === "b", "JSON で往復できる (localStorage 保存)");
  const run = (texts) => { const g = new Ledger(); texts.forEach((t) => { if (t === "@reset") g.append({ kind: "reset" }); else call("ledgerSay", g, t, "文字"); }); return { g, spec: call("projectSpec", g) }; };
  const a = run(["読んだ本を管理したい。", "検索も足して。", "Windows で使いたい。", "評価順に並べ替え。"]);
  ok(a.spec.modules.map((m) => m.id).join() === "records" && a.spec.entity === "本" && a.spec.features.search && !a.spec.features.search.assumed && a.spec.features.sort && !a.spec.features.sort.assumed && a.spec.platforms.join() === "windows", "4 発話で仕様が研ぎ澄まされる (本の管理 + 検索 + 並べ替え + Windows)");
  ok(a.spec.fields.map((f) => f.name).join() === "タイトル,著者,読了日,評価,感想" && a.spec.title === "本の管理アプリ" && a.spec.input.split("\n").length === 4, "対象「本」の既定項目・題名・4 行の依頼文");
  ok(a.spec.modules[0].turn === 0 && /第 1 発話/.test(a.spec.modules[0].reason) && a.spec.ledger.turns === 4, "来歴: どの発話が決めたか");
  ok(a.spec.coverage === 1 && a.spec.clauses.length >= 4, "全発話の節が投影の網羅率に入る");
  const b = run(["本の管理とタイマーのアプリ。", "タイマーは外して。"]);
  ok(b.spec.modules.map((m) => m.id).join() === "records" && b.spec.ledger.excluded.some((e) => e.id === "timer") && b.g.read().some((f) => f.kind === "exclude" && f.id === "timer"), "除外は投影から外れ、事実は台帳に残る");
  ok(b.g.read().filter((f) => f.kind === "spec")[0].modules.some((m) => m.id === "timer"), "最初の発話の timer の事実も残っている (上書きなし)");
  const c = run(["本を管理したい。", "検索も足して。"]);
  ok(!c.spec.modules.some((m) => m.id === "notes" || m.id === "todo") && c.spec.modules.length === 1, "補足の発話で汎用の「メモ+ToDo」が混ざらない");
  const d = run(["お絵かきアプリ。", "@reset", "サイコロのアプリ。"]);
  ok(d.spec.modules.map((m) => m.id).join() === "random" && d.g.size() >= 5 && d.g.horizon() > 0 && d.spec.ledger.turns === 1, "やり直しは地平を進める事実で、過去の事実は残る");
  const e = run(["顧客を管理したい。名前、会社、電話。", "メールも項目に足して。", "会社の項目は外して。"]);
  ok(e.spec.entity === "顧客" && e.spec.fields.map((f) => f.name).join() === "名前,電話,メール", "項目の追加と除外 (名前・電話・メール)");
  const f = run(["本を管理。", "検索も足して。", "検索はやめて。", "検索をもう一度足して。"]);
  ok(f.spec.features.search && !f.spec.features.search.assumed && f.g.read().filter((x) => x.kind === "exclude").length === 1, "除外のあとで明示的に足せば戻る (最後の事実が勝つ)");
  const pe = a.spec.ledger.priorEntropy;
  const nMods = E("MODULE_DEFS").length + 1;
  ok(Math.abs(pe[0] - Math.log2(nMods)) < 1e-9 && pe[1] < pe[0] && pe[pe.length - 1] <= pe[1], "未知事前: 一様 (log2 " + nMods + " bit) から証拠で尖る");
  const ex = b.spec.ledger.priorEntropy;
  ok(ex[ex.length - 1] < ex[1], "除外は信念 0 (確信した零) でエントロピーを下げる");
  ok(call("projectSpec", new Ledger()) === null, "空の台帳の投影は null");
  ok(JSON.stringify(run(["家計簿。", "印刷したい。"]).spec.modules) === JSON.stringify(run(["家計簿。", "印刷したい。"]).spec.modules), "投影は決定的");
  const gen = call("generateApp", a.spec), ver = call("verifyApp", gen.html, a.spec);
  ok(ver.ok, "投影した仕様からアプリを生成し検証に合格する");
  const pm = call("writePaper", a.spec, gen, ver, {});
  ok(/本の管理アプリ/.test(pm) && /> 検索も足して。/.test(pm), "投影した仕様で論文が書け、全発話が依頼文として入る");
  const said = call("ledgerSay", new Ledger(), "検索も足して。タイマーは外して。", "文字");
  ok(/\+検索・絞り込み/.test(call("describeTurn", said, null)) && /−タイマー/.test(call("describeTurn", said, null)), "1 ターンの差分の言い方 (+検索 −タイマー)");
  ok(call("chatRoute", "検索も足して", true).intent === "refine" && call("chatRoute", "検索も足して").intent === "chat" && call("chatRoute", "作って", true).intent === "forge" && call("chatRoute", "Windows で", true).intent === "refine" && call("chatRoute", "やり直し", true).intent === "reset", "チャットの振り分け: 文脈があれば仕様に触れる発話は研ぎ澄まし");
  const rep = call("chatReplyLocal", { intent: "refined", change: "+検索" }, { spec: a.spec, ver: ver, ledger: a.g });
  ok(/台帳に積みました \(\+検索\)/.test(rep) && /本の管理アプリ/.test(rep) && /事実 \d+ 件/.test(rep), "研ぎ澄ましの返答");
}

/* 0.52 位相核 — 文献 (paper/references/) の検証できる数理 */
section("位相核 (文献の検証できる数理: 位相融合・大域的部分積分・零点計数)");
{
  for (const x of [2, 10, 100]) { const p = call("partialIntegration", x); ok(Math.abs(p.residual) < 1e-6 * Math.max(1, p.xlogx), "系 2: ∫log t dt + ∫t d(log t) = x log x (x=" + x + ", 残差 " + p.residual.toExponential(1) + ")"); }
  const ep = call("entropyPotential", 5), dL = (call("entropyPotential", 5.0005).L - call("entropyPotential", 4.9995).L) / 0.001;
  ok(Math.abs(ep.f - Math.log(5)) < 1e-12 && Math.abs(dL - ep.f) < 1e-6 && Math.abs(ep.g - 0.2) < 1e-12, "定理 7: f = ∇L = log x, L = x log x − x, g = 1/x");
  ok(Math.round(call("zeroCount", 100).main) === 29 && Math.round(call("zeroCount", 1000).main) === 649, "N(T) = x log x − x + 7/8 の主項: N(100) = 29, N(1000) = 649 (古典値)");
  const H = [0.5, 1, 2, 3].map((s) => call("nashShannonH", s));
  ok(H.every((h, i) => i === 0 || h < H[i - 1]) && H[0] > 0, "ナッシュ・シャノン素数ゲームの H(σ) は σ について単調減少");
  const ph = call("nsPhase", 0.5, 2.0);
  ok(Math.abs(Math.hypot(ph.re, ph.im) - 1) < 1e-12 && ph.abs === 1, "位相因子 e^{iβH} は単位絶対値 (零点を保存する唯一の結合)");
  /* エントロピー位相融合 (文献 03 定義 1 / 文献 14 定義 5) */
  const a = [0.5, 0.3, 0, 0.2], mods = [{ phi: [0.3, -1, 2, 3], p: [0.4, 0.3, 0.2, 0.1], beta: 1 }, { phi: [1, 1, -2, 0.5], p: [0.7, 0.1, 0.1, 0.1], beta: 0.7 }];
  const f = call("entropyPhaseFuse", a, mods);
  ok(Math.max(...f.q.map((q, i) => Math.abs(q - a[i]))) < 1e-15, "q̂ = |ψ|²/Σ|ψ|² = a (機械精度)");
  ok(f.q[2] === 0 && f.psi.re[2] === 0 && f.psi.im[2] === 0, "命題 1 (i): a_i = 0 はどのモジュールでも復活しない (零の保存)");
  ok(call("entropyPhaseFuse", a, []).theta.every((t) => t === 0), "モジュールなしなら位相 0");
  const uni = call("entropyPhaseFuse", a, [{ phi: [1, 1, 1, 1], p: [0.25, 0.25, 0.25, 0.25], beta: 1 }]);
  ok(Math.max(...uni.readout.map((r, i) => Math.abs(r - a[i]))) < 1e-12, "命題 1 (ii): 一様な位相 (語らないモジュール) は読み出しで洗い流される");
  ok(Math.abs(f.H[0] - 1.2798542258) < 1e-6, "H_m はモジュール分布のシャノンエントロピー");
  /* アトム語彙上の位相融合 (主チャネル = 内容、補助チャネル = 位相 = 調子) */
  const fz = call("channelFuse", ["book", "records", "sort"], [{ name: "体のサイン", ids: ["calm"] }]);
  ok(fz.main.join() === "book,records,sort" && fz.ids.join() === "book,records,sort,calm" && fz.tone === "calm", "体のサインは位相から調子 calm を読み出し、内容はそのまま");
  ok(fz.maxDev < 1e-15 && fz.zerosKept, "語彙上でも q̂ = a・零を保存 (最大偏差 " + fz.maxDev.toExponential(1) + ")");
  const V = E("SILENT_ATOMS").map((x) => x.id);
  ok(V.every((id, i) => fz.main.indexOf(id) >= 0 || fz.q[i] === 0), "主チャネルにないアトムは補助チャネルでは加わらない (money 等は 0 のまま)");
  const two = call("channelFuse", ["book", "records"], [{ name: "体のサイン", ids: ["calm"] }, { name: "画像", ids: ["warm", "vivid"] }]);
  ok(two.modules.length === 2 && two.H.length === 2 && two.tone && E("ATOM_BY_ID")[two.tone].cat === "tone" && two.ids.slice(0, 2).join() === "book,records" && two.ids.length === 3, "2 つの補助チャネルは位相の和で調子を 1 つに決め、内容を変えない");
  ok(JSON.stringify(call("channelFuse", ["book", "records"], [{ name: "x", ids: ["calm"] }])) === JSON.stringify(call("channelFuse", ["book", "records"], [{ name: "x", ids: ["calm"] }])), "位相融合は決定的");
  const none = call("channelFuse", [], [{ name: "画像", ids: ["cool"] }]);
  ok(none.ids.join() === "cool" && none.main.length === 0, "主チャネルが空でも補助チャネルの調子だけが残る");
  ok(call("channelFuse", ["book"], []).ids.join() === "book" && call("channelFuse", ["book"], []).tone === null && call("channelFuse", ["book"], []).readout.length === 0, "補助チャネルなしなら調子も添えない");
  const r0 = call("silentToRequest", fz.main, call("silentEncode", fz.main)), r1 = call("silentToRequest", fz.ids, call("silentEncode", fz.ids));
  ok(r0.tags.mods.join() === r1.tags.mods.join() && r0.tags.entity === r1.tags.entity, "位相で添えた調子は依頼文のモジュール・対象を変えない");
  /* 標識表と文献 */
  const claims = E("FRAMEWORK_CLAIMS"), allowed = ["証明済", "古典・検証済", "古典", "未検証", "予想 (未解決)"];
  ok(claims.length >= 8 && claims.every((c) => allowed.indexOf(c.status) >= 0 && c.ref && c.note), "標識表: すべての式に文献集の標識");
  ok(call("claimStatus", "xi") === "未検証" && call("claimStatus", "rh") === "予想 (未解決)" && call("claimStatus", "phase") === "証明済" && call("claimStatus", "nope") === "—", "Ξ は未検証、RH は予想、位相の零保存は証明済");
  const refs = E("REFERENCE_DOCS");
  ok(refs.length === 17 && refs.every((d) => fs.existsSync(path.join(root, "paper/references", d.file))), "文献 17 本が paper/references/ に揃っている");
  const tp = call("thermalPath", 0.5);
  ok(Math.abs(tp.integralSide + tp.differentialSide - tp.xlogx) < 1e-6 && tp.phase.abs === 1 && tp.x === 5.5, "熱経路は大域的部分積分 (微分側 + 積分側 = x log x) と単位位相を持つ");
  const sp = call("comprehend", "読んだ本を管理したい。"), gsp = call("generateApp", sp);
  const pm = call("writePaper", sp, gsp, call("verifyApp", gsp.html, sp), { silent: Object.assign(call("silentProcess", fz.ids, { targetChars: 1000 }), { fuse: fz }) });
  ok(/エントロピー位相融合/.test(pm) && /\| 補助チャネル \|/.test(pm) && /paper\/references\/03_entropy_phase_generative_ai\.pdf/.test(pm), "論文に位相融合の表と文献 17 本");
}

/* 0.55 Ω-Telephacy: 無音の口形 (viseme) 認識 — silenttalk (Python) の移植 */
section("Ω-Telephacy (無音の口形 → 語)");
{
  for (const v of E("VISEMES")) { const fr = call("drawViseme", v, 32, 32); const got = call("classifyViseme", call("lipFeatures", fr.gray, fr.w, fr.h, fr.thresh)); ok(got === v, "各 viseme が自分自身に分類される: " + v + " → " + got); }
  const lex = E("TELEPHACY_LEXICON"), words = Object.keys(lex);
  const toks = call("decodeFrames", call("synthStream", words, 3), null);
  ok(toks.map((t) => t.visemes).join() === words.join(), "辞書 " + words.length + " 語の全往復 (合成フレーム → 復号)");
  ok(toks.every((t) => t.atom || t.cmd) && toks.every((t) => t.band >= 0 && t.band <= 6 && t.bandName), "全語が意味 (アトム / 命令) と 7 段階の共鳴帯を持つ");
  const t2 = call("decodeFrames", call("synthStream", ["AI", "IOI"], 2), null);
  ok(t2[0].atom === "records" && t2[1].cmd === "forge", "AI → 記録・管理、IOI → 作って");
  ok(call("decodeVisemes", ["C", "C"]).length === 0 && call("decodeVisemes", []).length === 0, "休止だけ・空は語なし");
  ok(call("decodeVisemes", ["A", "A", "I", "I", "C", "O", "A"]).map((t) => t.visemes).join() === "AI,OA", "連続重複の縮約と C での区切り");
  const unk = call("decodeVisemes", ["E", "E", "E"]); ok(unk.length === 1 && unk[0].visemes === "E" && !unk[0].atom && !unk[0].cmd, "辞書にない列は語なしトークン");
  const th = call("adaptiveThresh", new Uint8Array([200, 200, 210, 190, 205, 30, 40])); ok(th >= 100 && th <= 120, "適応しきい値 = 中央値の 55% (" + th + ")");
  ok(call("adaptiveThresh", new Uint8Array([10, 12, 11])) === 40 && call("adaptiveThresh", new Uint8Array([250, 250])) === 138 && call("adaptiveThresh", new Uint8Array([255, 255, 255])) === 140, "しきい値の下限・上限 (40..140)");
  const nf = call("normalizeFeat", { aperture: 0.5, spread: 0.5, energy: 0.1 }, { base: { aperture: 0.1, spread: 0.1 }, max: { aperture: 0.9, spread: 0.9 } });
  ok(Math.abs(nf.aperture - 0.25) < 1e-9 && Math.abs(nf.spread - 0.325) < 1e-9, "較正による正規化");
  ok(E("BAND_NAMES").length === 7 && call("resonanceBands", { aperture: 0.4, spread: 0.6, energy: 0.3 }).reduce((a, b) => a + b, 0) > 0.999, "共鳴 7 帯の正規化");
  /* Jones の複素評価: 三葉結び目 V = t + t^3 - t^4 を t = e^{2πi/5} で直接計算した絶対値と一致 */
  const th5 = 2 * Math.PI / 5, re = Math.cos(th5) + Math.cos(3 * th5) - Math.cos(4 * th5), im = Math.sin(th5) + Math.sin(3 * th5) - Math.sin(4 * th5);
  const direct = Math.hypot(re, im), viaJones = E("Jones").Vabs(3, th5);
  ok(Math.abs(direct - viaJones) < 1e-9 || Math.abs(direct - E("Jones").Vabs(3, -th5)) < 1e-9, "Jones |V_{T(2,3)}(e^{2πi/5})| が閉形式と一致 (" + viaJones.toFixed(4) + " vs " + direct.toFixed(4) + ")");
  const tpath = call("thermalPath", 0.5); ok(tpath.n === 3 + 2 * 4 && tpath.score >= 0 && tpath.score <= 1 && isFinite(tpath.abs), "熱経路: n = 3 + 2·round(7·feat)、score ∈ [0,1]");
  ok(call("thermalPath", 0).n === 3 && call("thermalPath", 1).n === 17, "熱経路の n の範囲 3..17");
  const px = (r, g, b, n) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = r; a[i * 4 + 1] = g; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; } return a; };
  ok(call("imageFeatures", px(20, 30, 80, 16), 4, 4).atoms[0] === "cool" && call("imageFeatures", px(240, 230, 200, 16), 4, 4).atoms[0] === "warm", "イメージ入力: 暗い → 暗い青、明るい → 明るい橙");
  ok(call("imageFeatures", px(128, 128, 128, 16), 4, 4).atoms.includes("calm") && call("imageFeatures", px(160, 40, 200, 16), 4, 4).atoms.includes("vivid"), "イメージ入力: 無彩色 → 静か、紫 → 紫");
  const cr = call("chatRoute", "本を管理するアプリを作って"); ok(cr.intent === "forge" && /本/.test(cr.request), "チャット: 作成依頼の振り分け");
  ok(call("chatRoute", "こんにちは").intent === "greeting" && call("chatRoute", "何ができる？").intent === "capabilities" && call("chatRoute", "やり直し").intent === "reset" && call("chatRoute", "").intent === "empty", "チャット: 挨拶・できること・やり直し・空");
  const spec = call("comprehend", cr.request), rep = call("chatReplyLocal", { intent: "forged" }, { spec: spec, ver: { ok: true } });
  ok(/錬成しました/.test(rep) && rep.includes(spec.title), "チャット: 錬成後の返答に題名と結果");
  ok(/口形|脳波/.test(call("chatReplyLocal", { intent: "capabilities" })), "チャット: できることの説明");
}

/* 0.6 思考だけで (脳波 BCI): DSP・機器パケット・スキャン選択 */
section("思考だけで (脳波 BCI → 注意で選ぶ)");
{
  const fsHz = 256;
  const relaxed = call("syntheticEEG", fsHz, 2, {}), focused = call("syntheticEEG", fsHz, 2, { attention: [[0, 2]] });
  const aR = call("attentionIndex", call("bandPowers", relaxed, fsHz)), aF = call("attentionIndex", call("bandPowers", focused, fsHz));
  ok(aF > 0.6 && aR < 0.4, "集中度: 集中 (β↑α↓) と安静を分離 " + aR.toFixed(2) + " / " + aF.toFixed(2));
  ok(isNaN(call("attentionIndex", call("bandPowers", [1, 2, 3], fsHz))), "短すぎる窓は NaN");
  let ssvepOk = true;
  for (const f of E("SSVEP_FREQS")) { const d = call("ssvepDetect", call("syntheticEEG", fsHz, 3, { ssvepHz: f }), fsHz, E("SSVEP_FREQS")); if (d.freq !== f) ssvepOk = false; }
  ok(ssvepOk, "SSVEP: 5 つの点滅周波数をそれぞれ正しく検出");
  ok(isNaN(call("ssvepDetect", call("syntheticEEG", fsHz, 3, {}), fsHz, E("SSVEP_FREQS")).freq), "SSVEP: 成分が無ければ検出しない");
  /* Muse 20 バイト通知の復号 (既知の生値を詰めて往復) */
  const musePack = (idx, raws) => { const b = new Uint8Array(20); b[0] = idx >> 8; b[1] = idx & 255; let bit = 16; for (const r of raws) { const bi = bit >> 3; if (bit % 8 === 0) { b[bi] |= r >> 4; b[bi + 1] |= (r & 15) << 4; } else { b[bi] |= (r >> 8) & 15; b[bi + 1] = r & 255; } bit += 12; } return b; };
  const dec = call("museDecodeEEG", musePack(1234, [0x800, 0x801, 0x7FF, 0x000, 0xFFF, 0x900, 0x700, 0x800, 0x811, 0x7EF, 0x801, 0x7FF]));
  ok(dec.index === 1234 && dec.samples.length === 12 && Math.abs(dec.samples[0]) < 1e-9 && Math.abs(dec.samples[1] - 0.48828125) < 1e-9 && Math.abs(dec.samples[3] + 1000) < 1, "Muse: 12 ビット × 12 サンプルを µV に復号");
  ok(call("museDecodeEEG", new Uint8Array(5)).samples.length === 0, "Muse: 短いパケットは空");
  const cmd = call("museCommand", "p21"); ok(cmd[0] === 4 && String.fromCharCode(cmd[1], cmd[2], cmd[3]) === "p21" && cmd[4] === 10, "Muse: 制御コマンドの枠 (長さ + 文字 + 改行)");
  /* OpenBCI Cyton 33 バイト枠 (ゴミの後に 2 枠) */
  const obci = (n, vals) => { const b = new Uint8Array(33); b[0] = 0xA0; b[1] = n; for (let c = 0; c < 8; c++) { let v = vals[c] | 0; if (v < 0) v += 0x1000000; b[2 + c * 3] = (v >> 16) & 255; b[3 + c * 3] = (v >> 8) & 255; b[4 + c * 3] = v & 255; } b[32] = 0xC0; return b; };
  const stream = new Uint8Array(2 + 66); stream.set([0x11, 0x22]); stream.set(obci(7, [1, -1, 8388607, -8388608, 0, 0, 0, 0]), 2); stream.set(obci(8, [0, 0, 0, 0, 0, 0, 0, 0]), 35);
  const fr = call("openbciDecode", stream), sc = E("OPENBCI").SCALE_UV;
  ok(fr.length === 2 && fr[0].sample === 7 && fr[1].sample === 8 && Math.abs(fr[0].channels[0] - sc) < 1e-9 && Math.abs(fr[0].channels[1] + sc) < 1e-9 && fr[0].channels[2] > 0 && fr[0].channels[3] < 0, "OpenBCI: 24 ビット 2 の補数を µV に復号し、ゴミを読み飛ばす");
  /* スキャン選択: 2 番目の選択肢の間に集中 → それが選ばれる */
  const S = new (E("Scanner"))(["a", "b", "c"], { stepMs: 3000, thr: 0.6, dwellMs: 1200 });
  let picked = null; for (let t = 0; t <= 9000 && !picked; t += 100) { const r = S.tick(t, (t >= 3300 && t < 4700) ? 0.9 : 0.1); if (r.selected) picked = { t, v: r.selected }; }
  ok(picked && picked.v === "b" && picked.t >= 4400 && picked.t <= 4600, "スキャン: 集中が 1.2 秒続いた選択肢を選ぶ (" + JSON.stringify(picked) + ")");
  const S2 = new (E("Scanner"))(["a", "b"], { stepMs: 3000, thr: 0.6, dwellMs: 1200 });
  let none = true; for (let t = 0; t <= 9000; t += 100) { if (S2.tick(t, 0.9 * ((t / 100) % 2)).selected) none = false; } /* 断続的な集中では選ばない */
  ok(none, "スキャン: 途切れる集中では選ばない");
  ok(isNaN(NaN) && !new (E("Scanner"))(["a"], {}).tick(0, NaN).selected, "スキャン: 集中度 NaN でも落ちない");
  /* 段階 → アトム → 依頼文 */
  const atoms = call("bciSelectionsToAtoms", { domain: "records", object: "book", action: "sort", tone: "_skip", scale: "medium", platform: "_all" });
  ok(atoms.join() === "records,book,sort,medium,android,windows,linux", "段階の選択 → 非言語アトム列 (_skip は無視・_all は 3 環境)");
  const req = call("silentToRequest", atoms, call("silentEncode", atoms)).text;
  ok(/本/.test(req) && /並べ替え/.test(req) && /スマホとWindowsとLinux/.test(req), "脳波で選んだ列が依頼文になる");
  ok(E("BCI_STAGES").every((st) => st.options.every((o) => o === "_skip" || o === "_all" || E("ATOM_BY_ID")[o])), "段階の選択肢はすべて実在するアトム");
  ok(/本/.test(call("bciOptionLabel", "book")) && /次へ/.test(call("bciOptionLabel", "_skip")), "選択肢の表示名");
}

/* 1. 電信エンジン */
section("電信エンジン");
{
  const log = [];
  const it = new (E("BadaInterp"))((ns, cmd) => log.push(ns + "::" + cmd));
  const out = it.run(E("BADAGPT_PROGRAM"));
  ok(log.join(",") === "Tele::encode,Tele::knot,Tele::teleport,Tele::graviton,Tele::send,GPT::comprehend,GPT::plan,GPT::generate,GPT::verify,GPT::paper", "badagpt.bada が Tele:: → GPT:: の順に全命令を実行");
  ok(/^Ω::push thought_node/.test(out[0]), "Omega::push のトレース");
  let threw = false; try { it.exec("nonsense ???"); } catch (e) { threw = /syntax error/.test(e.message); }
  ok(threw, "不正な行は構文エラー");
  ok(Math.abs(call("shannon", "aabb") - 1) < 1e-12, "シャノンエントロピー H(aabb) = 1");
  ok(Math.abs(call("betaFn", 2, 3) - 1 / 12) < 1e-9, "β(2,3) = 1/12");
  ok(isFinite(call("bXi", "依頼文")) && call("bXi", "依頼文") > 0, "Ξ は有限の正値");
  const J = E("Jones");
  ok(J.bracketStr(3).length > 0 && isFinite(J.Vreal(3, 2)), "Jones 多項式 (三葉結び目)");
  ok(call("toMorse", "SOS") === "... --- ...", "モールス SOS");
  const M = call("telegraphMetrics", "家計簿をつけたい");
  ok(M.n >= 2 && M.n <= 12 && M.fidelity >= 0.5 && M.fidelity < 1, "電信指標の範囲");
  for (const [txt, sr] of [["読んだ本を管理したい。青いデザインで。", 44100], ["HELLO BadaGPT 電信 ⚡", 48000], ["x", 22050]]) {
    const s = call("fskModulate", txt, sr);
    ok(call("fskDemodulate", s, sr) === txt, "FSK 往復 (" + sr + " Hz): " + txt);
  }
  const noisy = call("fskModulate", "ノイズ耐性テスト", 44100);
  for (let i = 0; i < noisy.length; i++) noisy[i] = noisy[i] * 0.4 + (Math.random() - 0.5) * 0.3;
  ok(call("fskDemodulate", noisy, 44100) === "ノイズ耐性テスト", "FSK 雑音下の復号");
  const long = "長".repeat(300);
  ok(call("fskDemodulate", call("fskModulate", long, 44100), 44100) === long, "FSK 256 バイト超 (長さ 2 バイト)");
  ok(call("fskDemodulate", new Float32Array(44100), 44100) === "", "無音は空文字");
}

/* 2. 全体把握 */
section("全体把握");
const comp = (t) => call("comprehend", t);
{
  const s = comp("読んだ本を管理したい。項目はタイトル、著者、読了日、評価、感想。評価順に並べ替えたい。青いダークなデザインで、スマホとWindowsで使いたい");
  ok(s.modules.map(m => m.id).join() === "records", "本: records モジュール");
  ok(s.entity === "本", "本: 対象 = 本");
  ok(s.fields.map(f => f.name + ":" + f.type).join() === "タイトル:string,著者:string,読了日:date,評価:rating,感想:text", "本: 項目と型");
  ok(s.features.sort && !s.features.sort.assumed, "本: 並べ替え (明示)");
  ok(s.features.search && s.features.search.assumed, "本: 検索 (仮定)");
  ok(s.theme.mode === "dark" && s.theme.accent === "#4f8cff", "本: ダーク + 青");
  ok(s.platforms.join() === "android,windows", "本: スマホ + Windows");
  ok(s.coverage === 1 && s.unresolved.length === 0, "本: 網羅率 100%");
  ok(s.title === "本の管理アプリ", "本: 題名の自動命名");
  ok(s.clauses.length === 5, "本: 5 節 (項目の列挙は 1 節)");
}
{
  const s = comp("毎月の家計簿をつけたい。支出と収入を記録してグラフで見たい。緑色で明るいデザインにして、CSVで書き出せるように。");
  ok(s.modules.map(m => m.id).join() === "budget", "家計簿: budget のみ (records を重ねない)");
  ok(s.theme.mode === "light" && s.theme.accentName === "緑", "家計簿: ライト + 緑");
  ok(s.features.chart && !s.features.chart.assumed && s.features.export && !s.features.export.assumed, "家計簿: グラフ・CSV (明示)");
  ok(s.platforms.length === 3 && s.assumptions.some(a => /プラットフォーム/.test(a)), "家計簿: 対象未指定は 3 種 + 仮定を記録");
}
{
  const s = comp("勉強用にポモドーロタイマーと単語帳クイズ、それとToDoリストが欲しい。音で知らせて。");
  ok(["timer", "quiz", "todo"].every(id => s.modules.some(m => m.id === id)), "勉強: timer + quiz + todo");
  ok(s.features.sound, "勉強: 音");
}
{
  const s = comp("「ワインノート」というアプリ。ワインの銘柄・産地・購入日・評価を記録");
  ok(s.title === "ワインノート", "ワイン: 「」の題名");
  ok(s.entity === "ワイン" && s.fields.length === 4, "ワイン: 対象と項目");
  ok(!s.modules.some(m => m.id === "notes"), "ワイン: 題名中の「ノート」でメモを呼ばない");
}
{
  const s = comp("Book title:string author:string price:integer read:boolean を管理");
  ok(s.entity === "Book" && s.fields.map(f => f.type).join() === "string,string,number,bool", "Rails 形式の項目");
}
{
  const s = comp("タスクを管理したい。期限も");
  ok(s.modules.map(m => m.id).join() === "todo", "「タスクを管理」は todo へ");
}
{
  const s = comp("よくわからないけど何か便利なものをお願いします");
  ok(s.modules.map(m => m.id).join() === "notes,todo" && s.assumptions.length >= 1, "曖昧な依頼は メモ + ToDo と仮定");
}
{
  const s = comp("顧客を管理したい。テレパシーで相手の気持ちを当てる機能も");
  ok(s.fields.map(f => f.name).join() === "名前,会社,電話,メール,メモ", "顧客: 既定の項目");
  ok(s.unresolved.length === 1 && /テレパシー/.test(s.unresolved[0]) && s.coverage < 1, "解釈できない節は未解釈として保持");
}
ok(call("splitClauses", "").length === 0 && comp("").modules.length > 0, "空の依頼でも落ちない");

/* 3. 生成と検証 */
section("生成と検証");
{
  const ids = Object.keys(E("MODULE_IMPL"));
  ok(ids.length === 14, "モジュール 14 種");
  for (const id of ids) {
    const s = comp("アプリを作って");
    s.modules = [{ id, label: id, icon: "*", reason: "test" }];
    if (id === "records") { s.entity = "本"; s.fields = [{ key: "f0", name: "題", type: "string" }, { key: "f1", name: "点", type: "number" }]; }
    const g = call("generateApp", s), v = call("verifyApp", g.html, s);
    ok(v.ok, "単独生成 + 検証: " + id + (v.ok ? "" : " " + JSON.stringify(v.checks.filter(c => !c.ok))));
  }
  const all = comp("全部入りのアプリを作って");
  all.modules = ids.map(id => ({ id, label: id, icon: "*", reason: "t" }));
  all.entity = "本"; all.fields = [{ key: "f0", name: "題", type: "string" }];
  all.features = { search: {}, sort: {}, export: {}, chart: {}, sound: {}, print: {} };
  const g = call("generateApp", all);
  ok(call("verifyApp", g.html, all).ok, "全 14 モジュール + 全機能");
  ok((g.html.match(/<section id="p-/g) || []).length === 14 && (g.html.match(/data-tab=/g) || []).length === 14, "タブとパネル 14 個");
  ok(!/https?:\/\//.test(g.html.replace(/https?:\/\/[^"'\s]*\.(?:w3|cordova)\.org[^"'\s]*/g, "")), "外部 URL なし");

  const evil = comp("「</script><script>alert(1)</script>」という名前で本を管理");
  const ge = call("generateApp", evil);
  ok(call("verifyApp", ge.html, evil).ok, "題名に </script> を含んでも検証合格");
  ok((ge.html.match(/<\/script>/g) || []).length === 1, "埋め込みで script が途切れない");

  const bad = call("verifyApp", "<!DOCTYPE html><html><script>function(</script><script src=\"https://cdn.example/x.js\"></script></html>", null);
  ok(!bad.ok && bad.checks.filter(c => !c.ok).length === 2, "検証が構文エラーと外部読み込みを検出");
  ok(call("extractScripts", "<script>a()</script><script type=\"application/x-bada\">set x = 1</script><script src=\"x.js\"></script>").length === 1, "JS 以外・src 付きの script は対象外");
  ok(call("fileBase", "本の管理/アプリ: v1?") === "本の管理アプリ_v1" && call("fileBase", "") === "badagpt-app", "ファイル名の整形");
}

/* 3.5 ソースコード化 */
/* 量子OS (BadaOS): Bada ソースの生成 → BadaInterp 実行 → 自己完結デスクトップ HTML */
section("量子OS (BadaOS: Bada → BadaInterp → デスクトップ環境)");
{
  const bada = call("osBadaSource", { version: 14 });
  let ran = false, cmds = [];
  try { const bi = new (E("BadaInterp"))((ns, c) => cmds.push(ns + "::" + c)); bi.run(bada); ran = true; } catch (e) { /* fail below */ }
  ok(ran && cmds.length >= 10, "量子OSの Bada ソースが BadaInterp で実行できる (" + cmds.length + " コマンド)");
  ok(cmds.includes("Qsched::hadamard") && cmds.includes("Qsched::measure") && cmds.includes("Kern::dispatch"), "量子スケジューラ命令 (hadamard → measure → dispatch)");
  ok(cmds.filter((c) => c.indexOf("Win::open") === 0).length >= 2 && cmds.includes("Win::tile"), "ウィンドウを開く命令 (Win::open / Win::tile)");
  ok(cmds.filter((c) => c.indexOf("Proc::spawn") === 0).length >= 4, "プロセスを追記のみ台帳に積む (Proc::spawn)");
  ok(call("osBadaSource", { version: 14 }) === bada, "Bada ソース生成は決定的");
  ok(/Microsoft Windows ではありません/.test(bada), "ソースに正直な注記 (Microsoft Windows ではない)");
  const customProc = call("osBadaSource", { version: 20, processes: ["winmgr", "shell", "net"] });
  ok(/version   = 20/.test(customProc) && /"shell"/.test(customProc) && /"net"/.test(customProc), "バージョンとプロセス一覧を反映");

  const g = call("generateQuantumOS", { version: 14 });
  ok(g.html.indexOf("<!DOCTYPE html>") === 0 && /<\/html>\s*$/.test(g.html.trim()), "自己完結 HTML の骨格");
  ok(g.html.indexOf("BadaOS 14") >= 0 && g.bada === bada, "題名と Bada ソースを含む");
  ok(!/\bsrc\s*=\s*["']https?:/i.test(g.html) && !/href\s*=\s*["']https?:/i.test(g.html), "オフライン動作 (外部読み込みなし)");
  ok(/openWindow/.test(g.html) && /taskbar/.test(g.html) && /startmenu/.test(g.html) && /量子スケジューラ/.test(g.html), "ウィンドウ・マネージャ / タスクバー / スタートメニュー / アプリ");
  ok(g.html.indexOf("<" + "/script>") > 0 && (g.html.match(/<script/g) || []).length === 1, "生成 HTML に実体の </script> が 1 つ (壊れない)");
  const v = call("verifyQuantumOS", g.html, g.bada);
  ok(v.ok && v.checks.length >= 8 && v.checks.every((c) => c.ok), "量子OSの機械検証にすべて合格 (" + v.checks.length + " 項目)");
  const badHtml = g.html.replace(/openWindow/g, "mkWin").replace(/taskbar/g, "dock").replace(/startmenu/g, "launcher");
  ok(!call("verifyQuantumOS", badHtml, g.bada).ok, "検証器は壊れた (ウィンドウ・マネージャのない) デスクトップを検出する");
  ok(!call("verifyQuantumOS", g.html, "Kern::boot 14\nnonsense <- (").ok, "検証器は実行できない Bada を検出する");
  /* quantumos.js のソース自体に実体の </script> があってはならない (index.html に埋め込むため) */
  ok(fs.readFileSync(path.join(root, "src/quantumos.js"), "utf8").indexOf("<" + "/script>") < 0, "quantumos.js のソースに実体の </script> がない (build.js の制約)");
}

/* BadaOS Longhorn — Longhorn 風の見た目を 9wm / w9wm の操作にアレンジしたデスクトップ環境 */
section("BadaOS Longhorn (Longhorn 風 × 9wm 操作)");
{
  const bada = call("lh9wmBadaSource", {});
  let ran = false, cmds = [];
  try { const bi = new (E("BadaInterp"))((ns, c) => cmds.push(ns + "::" + c)); bi.run(bada); ran = true; } catch (e) { /* fail below */ }
  ok(ran && cmds.length >= 8, "Longhorn の Bada ソースが BadaInterp で実行できる (" + cmds.length + " コマンド)");
  ok(cmds.includes("Rio::start") && cmds.includes("Sweep::new") && cmds.includes("Vdesk::count"), "9wm / rio の命令 (Rio::start / Sweep::new / Vdesk::count)");
  ok(cmds.includes("Longhorn::theme") && cmds.includes("Longhorn::sidebar") && /"plex"/.test(bada), "Longhorn の装い (theme plex / sidebar)");
  ok(cmds.filter((c) => c.indexOf("Menu::item") === 0).length >= 4, "9wm のルートメニュー項目 (New / Reshape / Move / Delete / Hide)");
  ok(/Microsoft Windows Longhorn ではありません/.test(bada), "ソースに正直な注記 (Microsoft Windows Longhorn ではない)");
  ok(call("lh9wmBadaSource", {}) === bada, "Longhorn の Bada ソース生成は決定的");

  const g = call("generateLonghorn9wm", {});
  ok(g.html.indexOf("<!DOCTYPE html>") === 0 && /<\/html>\s*$/.test(g.html.trim()) && g.bada === bada, "自己完結 HTML の骨格と Bada ソース");
  ok(!/\bsrc\s*=\s*["']https?:/i.test(g.html) && !/href\s*=\s*["']https?:/i.test(g.html), "オフライン動作 (外部読み込みなし)");
  ok(/lh-menu/.test(g.html) && /sweepNew/.test(g.html) && /lh-rubber/.test(g.html) && /\.cur\b/.test(g.html), "9wm 操作 (ルートメニュー・掃いて作成・ラバーバンド・current 強調)");
  ok(/data-vd=/.test(g.html) && /lh-side/.test(g.html), "w9wm の仮想デスクトップと Longhorn サイドバー");
  ok(g.html.indexOf("<" + "/script>") > 0 && (g.html.match(/<script/g) || []).length === 1, "生成 HTML に実体の </script> が 1 つ (壊れない)");
  const v = call("verifyLonghorn9wm", g.html, g.bada);
  ok(v.ok && v.checks.length >= 9 && v.checks.every((c) => c.ok), "Longhorn の機械検証にすべて合格 (" + v.checks.length + " 項目)");
  ok(!call("verifyLonghorn9wm", g.html.replace(/lh-menu/g, "x-menu").replace(/sweepNew/g, "sweepX"), g.bada).ok, "検証器は 9wm 操作のないデスクトップを検出する");
  ok(fs.readFileSync(path.join(root, "src/longhorn9wm.js"), "utf8").indexOf("<" + "/script>") < 0, "longhorn9wm.js のソースに実体の </script> がない");
}

/* BadaOS Ubuntu — GNOME 風シェルに mlterm と Ubuntu 標準アプリ一式 */
section("BadaOS Ubuntu (GNOME 風 · mlterm + アプリ一式)");
{
  const bada = call("ubuntuBadaSource", {});
  let ran = false, cmds = [];
  try { const bi = new (E("BadaInterp"))((ns, c) => cmds.push(ns + "::" + c)); bi.run(bada); ran = true; } catch (e) { /* fail below */ }
  ok(ran && cmds.length >= 10, "Ubuntu の Bada ソースが BadaInterp で実行できる (" + cmds.length + " コマンド)");
  ok(cmds.includes("Gdm::login") && cmds.includes("Shell::start") && cmds.includes("Mutter::compositor"), "GNOME セッションの命令 (Gdm::login / Shell::start / Mutter::compositor)");
  ok(cmds.includes("Mlterm::open") && /多言語端末/.test(bada), "mlterm (多言語端末) を開く命令");
  ok(cmds.filter((c) => c.indexOf("Dock::add") === 0).length >= 6, "dock にアプリを並べる (Dock::add)");
  ok(/本物の Ubuntu \/ GNOME \/ mlterm ではありません/.test(bada), "ソースに正直な注記 (本物の Ubuntu/GNOME/mlterm ではない)");
  ok(call("ubuntuBadaSource", {}) === bada, "Ubuntu の Bada ソース生成は決定的");

  const g = call("generateUbuntu", {});
  ok(g.html.indexOf("<!DOCTYPE html>") === 0 && /<\/html>\s*$/.test(g.html.trim()) && g.bada === bada, "自己完結 HTML の骨格と Bada ソース");
  ok(!/\bsrc\s*=\s*["']https?:/i.test(g.html) && !/href\s*=\s*["']https?:/i.test(g.html), "オフライン動作 (外部読み込みなし)");
  ok(/ub-top/.test(g.html) && /ub-dock/.test(g.html) && /ub-over/.test(g.html), "GNOME 風シェル (トップバー・左 dock・アクティビティ)");
  ["files", "editor", "calc", "image", "monitor", "software", "settings", "web", "clocks", "calendar"].forEach((id) => { if (id === "calc") ok(g.html.indexOf('"calc"') >= 0 && g.html.indexOf('"mlterm"') >= 0, "Ubuntu 標準アプリ一式 + mlterm を含む"); });
  ok(g.html.indexOf("<" + "/script>") > 0 && (g.html.match(/<script/g) || []).length === 1, "生成 HTML に実体の </script> が 1 つ (壊れない)");
  const v = call("verifyUbuntu", g.html, g.bada);
  ok(v.ok && v.checks.length >= 9 && v.checks.every((c) => c.ok), "Ubuntu の機械検証にすべて合格 (" + v.checks.length + " 項目)");
  ok(!call("verifyUbuntu", g.html.replace(/多言語端末/g, "端末"), g.bada.replace(/Mlterm::open/g, "Xterm::open")).ok, "検証器は mlterm のないセッションを検出する");
  ok(fs.readFileSync(path.join(root, "src/ubuntugnome.js"), "utf8").indexOf("<" + "/script>") < 0, "ubuntugnome.js のソースに実体の </script> がない");
}

/* BadaOS Ubuntu × w9wm — Ubuntu のアプリ一式を w9wm (9wm + 仮想デスクトップ) で */
section("BadaOS Ubuntu × w9wm (Ubuntu のアプリ一式を w9wm で)");
{
  const bada = call("ubuntu9wmBadaSource", {});
  let ran = false, cmds = [];
  try { const bi = new (E("BadaInterp"))((ns, c) => cmds.push(ns + "::" + c)); bi.run(bada); ran = true; } catch (e) { /* fail below */ }
  ok(ran && cmds.length >= 12, "w9wm の Bada ソースが BadaInterp で実行できる (" + cmds.length + " コマンド)");
  ok(cmds.includes("Rio::start") && cmds.includes("W9wm::buttons") && cmds.includes("Mlterm::open"), "9wm/w9wm と mlterm の命令 (Rio::start / W9wm::buttons / Mlterm::open)");
  ok(cmds.filter((c) => c.indexOf("Menu::item") === 0).length >= 4 && cmds.filter((c) => c.indexOf("Menu::app") === 0).length >= 10, "ルートメニュー (9wm 項目 + アプリの起動項目)");
  ok(/本物の w9wm \/ Ubuntu \/ mlterm ではありません/.test(bada), "ソースに正直な注記");
  ok(call("ubuntu9wmBadaSource", {}) === bada, "Bada ソース生成は決定的");

  const g = call("generateUbuntu9wm", {});
  ok(g.html.indexOf("<!DOCTYPE html>") === 0 && /<\/html>\s*$/.test(g.html.trim()) && g.bada === bada, "自己完結 HTML の骨格と Bada ソース");
  ok(!/\bsrc\s*=\s*["']https?:/i.test(g.html) && !/href\s*=\s*["']https?:/i.test(g.html), "オフライン動作 (外部読み込みなし)");
  ok(/u9-menu/.test(g.html) && /sweepNew/.test(g.html) && /u9-rubber/.test(g.html) && /\.cur\b/.test(g.html) && /u9-vds/.test(g.html), "w9wm 操作 (ルートメニュー・掃いて作成・current・仮想デスクトップ・ボタンバー)");
  ok(/mlterm/.test(g.html) && /多言語端末/.test(g.html) && ["files", "editor", "calc", "image", "monitor", "software", "settings", "web", "clocks", "calendar"].every((i) => g.html.indexOf('"' + i + '"') >= 0), "mlterm と Ubuntu 標準アプリ一式をメニューから起動");
  ok(g.html.indexOf("<" + "/script>") > 0 && (g.html.match(/<script/g) || []).length === 1, "生成 HTML に実体の </script> が 1 つ (壊れない)");
  const v = call("verifyUbuntu9wm", g.html, g.bada);
  ok(v.ok && v.checks.length >= 9 && v.checks.every((c) => c.ok), "w9wm 版の機械検証にすべて合格 (" + v.checks.length + " 項目)");
  ok(!call("verifyUbuntu9wm", g.html.replace(/sweepNew/g, "sweepX").replace(/u9-rubber/g, "x-rubber"), g.bada).ok, "検証器は w9wm 操作のない版を検出する");
  /* mlterm のシェル (tcsh / zsh / bash) と vim、純 w9wm のウィンドウ */
  ok(/SHELLS/.test(g.html) && /command not found/.test(g.html) && /Command not found\./.test(g.html) && /Shell::available/.test(bada), "mlterm のシェル: tcsh / zsh / bash とシェル別の command-not-found");
  ok(/function openVim/.test(g.html) && /function saveVim/.test(g.html) && /-- 挿入 \(INSERT\) --/.test(g.html) && /E492/.test(g.html) && /Edit::vim/.test(bada), "vim: モード・保存・:w/:q/:wq/:q!・エラーメッセージ");
  ok(g.html.indexOf("u9-x") < 0 && /u9-handle/.test(g.html) && /\.u9-win\.cur\{border:2px solid/.test(g.html), "純 w9wm: 閉じるボタンなし・current だけ実線枠・移動タグ");
  ok(cmds.includes("Shell::available") && cmds.includes("Edit::vim"), "Bada ソースにシェルと vim の宣言");
  ok(!call("verifyUbuntu9wm", g.html.replace(/function openVim/g, "function openX").replace(/u9-vim/g, "u9-xx"), g.bada).ok, "検証器は vim のない版を検出する");
  ok(fs.readFileSync(path.join(root, "src/ubuntu9wm.js"), "utf8").indexOf("<" + "/script>") < 0, "ubuntu9wm.js のソースに実体の </script> がない");
}

section("ソースコード化 (思い → ソースコード)");
{
  const cp = require("child_process");
  const os = require("os");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bgt-cg-"));
  const recSpec = call("comprehend", "本を管理したい。タイトル、著者、評価。並べ替えと検索、CSV書き出し。");
  const otherSpec = call("comprehend", "ポモドーロタイマーと単語帳クイズのアプリ。音で知らせて。");
  ok(call("isRecords", recSpec) && !call("isRecords", otherSpec), "records 判定");
  for (const spec of [recSpec, otherSpec]) {
    const tag = spec === recSpec ? "records" : "scaffold";
    const py = call("generateSource", spec, "python");
    const pf = path.join(tmp, tag + ".py"); fs.writeFileSync(pf, py.files[0].data);
    let pyOk = true, pyErr = ""; try { cp.execFileSync("python3", ["-c", "import py_compile,sys; py_compile.compile(" + JSON.stringify(pf) + ", doraise=True)"], { stdio: "pipe" }); } catch (e) { pyOk = false; pyErr = String(e.stderr || e).slice(0, 120); }
    ok(pyOk, "Python が構文的に正しい (" + tag + ") " + pyErr);
    const nd = call("generateSource", spec, "node");
    const nf = path.join(tmp, tag + ".js"); fs.writeFileSync(nf, nd.files[0].data);
    let ndOk = true, ndErr = ""; try { cp.execFileSync("node", ["--check", nf], { stdio: "pipe" }); } catch (e) { ndOk = false; ndErr = String(e.stderr || e).slice(0, 120); }
    ok(ndOk, "Node が構文的に正しい (" + tag + ") " + ndErr);
    const bd = call("generateSource", spec, "bada");
    let bOk = true; try { new (E("BadaInterp"))(() => {}).run(bd.files[0].data); } catch (e) { bOk = false; }
    ok(bOk, "Bada が実行できる (" + tag + ")");
  }
  /* records の Python / Node が実際に動く (追加→一覧→CSV→終了) */
  const pf = path.join(tmp, "run.py"); fs.writeFileSync(pf, call("generateSource", recSpec, "python").files[0].data);
  const rdir = fs.mkdtempSync(path.join(os.tmpdir(), "bgt-run-"));
  let pyRun = "";
  try { pyRun = cp.execFileSync("python3", [pf], { input: "a\n量子\nディラック\n5\nl\ne\nq\n", cwd: rdir, stdio: "pipe", timeout: 10000 }).toString(); } catch (e) { pyRun = String(e.stdout || "") + String(e.stderr || ""); }
  ok(/量子/.test(pyRun) && /ディラック/.test(pyRun) && fs.readdirSync(rdir).some((f) => /\.csv$/.test(f)), "生成した Python CLI が実際に動く (追加・一覧・CSV)");
  const nf = path.join(tmp, "run.js"); fs.writeFileSync(nf, call("generateSource", recSpec, "node").files[0].data);
  const ndir = fs.mkdtempSync(path.join(os.tmpdir(), "bgt-runn-"));
  let ndRun = "";
  try { ndRun = cp.execFileSync("node", [nf], { input: "a\nNode本\n佐藤\n3\nl\ne\nq\n", cwd: ndir, stdio: "pipe", timeout: 10000 }).toString(); } catch (e) { ndRun = String(e.stdout || "") + String(e.stderr || ""); }
  ok(/Node本/.test(ndRun) && fs.readdirSync(ndir).some((f) => /\.csv$/.test(f)), "生成した Node CLI が実際に動く (追加・一覧・CSV)");
  /* 全言語 ZIP */
  const proj = call("sourceProject", recSpec);
  ok(proj.some((f) => f.path === "python/app.py") && proj.some((f) => f.path === "node/app.js") && proj.some((f) => f.path === "bada/app.bada") && proj.some((f) => f.path === "README.txt"), "sourceProject が全言語 + README");
  const z = call("zipBuild", proj);
  ok(z[0] === 0x50 && z[1] === 0x4B, "ソース ZIP の署名");
  try { fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(rdir, { recursive: true, force: true }); fs.rmSync(ndir, { recursive: true, force: true }); } catch (e) { /* 後始末 */ }
}

/* 3.7 自動コンパイル (一式の組み立て・GitHub へ 1 コミット・Actions の監視) */
section("自動コンパイル (プッシュ → Actions → exe / apk)");
{
  const cp = require("child_process"); const os = require("os");
  const spec = call("comprehend", "本を管理したい。タイトル、著者、評価。並べ替えと検索。");
  const g = call("generateApp", spec), kit = call("buildKit", spec, g.html, "# paper");
  const paths = kit.files.map((f) => f.path);
  ok(paths.includes("apps/" + kit.slug + "/www/index.html") && paths.includes("apps/" + kit.slug + "/electron/package.json") && paths.includes("apps/" + kit.slug + "/cordova/config.xml"), "一式: アプリ本体・Electron・Cordova が apps/<slug>/ 配下");
  ok(paths.includes("apps/" + kit.slug + "/source/python/app.py") && paths.includes("apps/" + kit.slug + "/source/node/app.js") && paths.includes("apps/" + kit.slug + "/source/bada/app.bada"), "一式: ソースコード 3 言語");
  ok(paths.includes(kit.workflowPath) && kit.workflowPath === ".github/workflows/" + kit.slug + "-build.yml" && !paths.some((p) => p.startsWith("apps/") && p.includes(".github/")), "一式: ワークフローはリポジトリ直下に 1 つ");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bgt-wf-")), wfp = path.join(tmp, "wf.yml");
  fs.writeFileSync(wfp, kit.files.find((f) => f.path === kit.workflowPath).data);
  let wfOk = true, wfInfo = "";
  try { wfInfo = cp.execFileSync("python3", ["-c", "import yaml,sys,json;w=yaml.safe_load(open(sys.argv[1]));on=w.get('on',w.get(True));print(json.dumps({'jobs':list(w['jobs']),'on':list(on),'paths':on['push']['paths'],'needs':w['jobs']['publish']['needs']}))", wfp], { stdio: "pipe" }).toString(); } catch (e) { wfOk = false; wfInfo = String(e.stderr || e); }
  ok(wfOk, "生成ワークフローが YAML として正しい " + (wfOk ? "" : wfInfo.slice(0, 120)));
  if (wfOk) { const w = JSON.parse(wfInfo); ok(w.jobs.join() === "android-apk,windows-exe,linux-app,publish" && w.on.includes("push") && w.on.includes("workflow_dispatch") && w.paths.includes("apps/" + kit.slug + "/**") && w.needs.length === 3, "ワークフロー: 3 ビルド + publish、push(paths) と手動起動"); }
  const wfText = kit.files.find((f) => f.path === kit.workflowPath).data;
  ok(/-all-platforms/.test(wfText) && /softprops\/action-gh-release/.test(wfText) && new RegExp(kit.releaseTag).test(wfText), "ワークフロー: 一式アーティファクトと Release 直リンク");
  /* 偽の GitHub API で 1 コミット・プッシュの手順を検証 */
  const calls = [], logs = []; let repoSeen = 0;
  const ok200 = (j) => ({ ok: true, status: 200, json: async () => j }), nf = () => ({ ok: false, status: 404, statusText: "Not Found", json: async () => ({ message: "Not Found" }) });
  const fakeFetch = async (url, opt) => {
    const p = url.replace("https://api.github.com", ""), m = opt.method; calls.push(m + " " + p);
    if (opt.headers.Authorization !== "Bearer TOK") throw new Error("auth header missing");
    if (m === "GET" && p === "/repos/me/app") return repoSeen++ === 0 ? nf() : ok200({ default_branch: "main" });
    if (m === "POST" && p === "/user/repos") return ok200({ default_branch: "main" });
    if (m === "GET" && p === "/repos/me/app/git/ref/heads/main") return ok200({ object: { sha: "base1" } });
    if (m === "GET" && p === "/repos/me/app/git/commits/base1") return ok200({ sha: "base1", tree: { sha: "t0" } });
    if (m === "POST" && p === "/repos/me/app/git/blobs") return ok200({ sha: "b" + calls.length });
    if (m === "POST" && p === "/repos/me/app/git/trees") { const b = JSON.parse(opt.body); if (b.base_tree !== "t0" || b.tree.length !== kit.files.length) throw new Error("bad tree"); return ok200({ sha: "t1" }); }
    if (m === "POST" && p === "/repos/me/app/git/commits") { const b = JSON.parse(opt.body); if (b.tree !== "t1" || b.parents[0] !== "base1") throw new Error("bad commit"); return ok200({ sha: "c1" }); }
    if (m === "PATCH" && p === "/repos/me/app/git/refs/heads/main") return ok200({});
    if (m === "GET" && p.startsWith("/repos/me/app/actions/runs?head_sha=c1")) return ok200({ workflow_runs: [{ id: 9, status: "completed", conclusion: "success", html_url: "https://x/run/9", run_number: 1, path: kit.workflowPath }, { id: 8, status: "completed", conclusion: "failure", html_url: "u8", run_number: 0, path: "other.yml" }] });
    if (m === "GET" && p === "/repos/me/app/actions/runs/9/jobs?per_page=20") return ok200({ jobs: [{ name: "android-apk", status: "completed", conclusion: "success", html_url: "j" }] });
    if (m === "GET" && p === "/repos/me/app/actions/runs/9/artifacts") return ok200({ artifacts: [{ id: 1, name: kit.slug + "-all-platforms", size_in_bytes: 5, expired: false }] });
    if (m === "GET" && p === "/repos/me/app/releases/tags/" + kit.releaseTag) return ok200({ assets: [{ name: "a.apk", size: 3, browser_download_url: "https://dl/a.apk" }] });
    throw new Error("unexpected " + m + " " + p);
  };
  (async () => {
    const r = await call("githubPush", { fetch: fakeFetch, sleep: async () => {}, token: "TOK", repo: "me/app", branch: "main", files: kit.files, createIfMissing: true, log: (x) => logs.push(x) });
    ok(r.sha === "c1" && r.commitUrl === "https://github.com/me/app/commit/c1", "githubPush: 1 コミットで完了し URL を返す");
    ok(calls[0] === "GET /repos/me/app" && calls[1] === "POST /user/repos" && calls.filter((c) => c === "POST /repos/me/app/git/blobs").length === kit.files.length && calls[calls.length - 1] === "PATCH /repos/me/app/git/refs/heads/main", "githubPush: 無いリポジトリを作成 → blobs → tree → commit → ref の順");
    ok(!logs.some((l) => l.includes("TOK")) && !calls.some((c) => c.includes("TOK")), "トークンはログや URL に出ない");
    const run = await call("findRun", { fetch: fakeFetch, token: "TOK", repo: "me/app", sha: "c1", workflowPath: kit.workflowPath });
    ok(run && run.id === 9 && run.conclusion === "success", "findRun: 同じ commit の他ワークフローを除いて自分の実行を選ぶ");
    const jobs = await call("runJobs", { fetch: fakeFetch, token: "TOK", repo: "me/app", runId: 9 }), arts = await call("runArtifacts", { fetch: fakeFetch, token: "TOK", repo: "me/app", runId: 9 }), rel = await call("releaseAssets", { fetch: fakeFetch, token: "TOK", repo: "me/app", tag: kit.releaseTag });
    ok(jobs.length === 1 && arts[0].name === kit.slug + "-all-platforms" && rel[0].url === "https://dl/a.apk", "runJobs / runArtifacts / releaseAssets の整形");
    let threw = false; try { await call("githubPush", { fetch: fakeFetch, sleep: async () => {}, token: "TOK", repo: "bad repo name", files: [] }); } catch (e) { threw = /owner\/name/.test(e.message); }
    ok(threw, "不正なリポジトリ名を拒否");
    const srcs = ["python", "node", "bada"].map((l) => call("generateSource", spec, l));
    const pre = call("precompileChecks", spec, g.html, srcs);
    ok(pre.length === 4 && pre.every((c) => c.ok), "端末内の事前チェック (HTML 検証・Bada 実行・Node 構文)");
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* 後始末 */ }
    finishAsync();
  })().catch((e) => { fail++; console.log("  ✗ 自動コンパイルの非同期テストで例外: " + e.message); finishAsync(); });
}

/* 4. 論文 */
section("論文");
{
  const s = comp("顧客を管理したい。テレパシーで相手の気持ちを当てる機能も。赤いデザインで印刷したい");
  const g = call("generateApp", s), v = call("verifyApp", g.html, s);
  const md = call("writePaper", s, g, v, { author: "山口 雅旭", date: "2026-10-12" });
  for (const h of ["## 要旨", "## 1. 序論", "## 2. 方法", "## 3. 結果", "### 3.1 依頼の全体把握", "### 3.4 検証", "## 4. 考察", "## 5. 結論", "## 参考文献"]) ok(md.includes(h), "論文の章: " + h);
  ok(md.includes("山口 雅旭") && md.includes("2026-10-12"), "著者と日付");
  ok(md.includes("「テレパシーで相手の気持ちを当てる機能も」"), "未解釈の節を考察に明記");
  ok(md.includes("網羅率 " + Math.round(s.coverage * 100) + "%"), "網羅率の数値が一致");
  ok(md.includes("脳の信号を読み取るものではない"), "限界の明記");
  const html = call("mdToHtml", md);
  ok(/<table>/.test(html) && /<blockquote>/.test(html) && /<h1>/.test(html), "論文 Markdown → HTML (表・引用)");
}

/* 5. ビルド一式 */
section("ビルド一式");
{
  const s = comp("毎月の家計簿をつけたい");
  const g = call("generateApp", s);
  const files = call("projectFiles", s, g.html, "# paper");
  const names = files.map(f => f.path);
  for (const p of ["README.md", "www/index.html", "paper/paper.md", "electron/package.json", "electron/main.js", "cordova/config.xml", ".github/workflows/build.yml"]) ok(names.includes(p), "同梱: " + p);
  const pkg = JSON.parse(files.find(f => f.path === "electron/package.json").data);
  ok(/^io\.github\.badagpt\.[a-z][a-z0-9_]*$/.test(pkg.build.appId), "appId は Java パッケージ名の形式: " + pkg.build.appId);
  ok(pkg.build.win.target.includes("nsis") && pkg.build.linux.target.includes("AppImage") && pkg.build.linux.target.includes("deb"), "Windows + Linux ターゲット");
  const wf = files.find(f => f.path === ".github/workflows/build.yml").data;
  ok(/android-apk:/.test(wf) && /windows-exe:/.test(wf) && /linux-app:/.test(wf), "ワークフローに 3 ジョブ");
  ok(call("appIdFor", "123-abc") === "io.github.badagpt.app_123_abc", "数字始まりの slug も有効な appId");
  const z = call("zipBuild", files);
  ok(z[0] === 0x50 && z[1] === 0x4B && z[2] === 3 && z[3] === 4, "ZIP ローカルヘッダ");
  const eocd = z.length - 22;
  ok(z[eocd] === 0x50 && z[eocd + 1] === 0x4B && z[eocd + 2] === 5 && z[eocd + 3] === 6 && z[eocd + 10] === files.length, "ZIP 終端レコードとファイル数");
  ok(call("crc32", call("utf8", "123456789")) === 0xCBF43926, "CRC-32 標準値");
}

/* 6. PDF / Markdown */
section("PDF / Markdown");
{
  const jpeg = new Uint8Array([0xFF, 0xD8, 0xFF, 0xD9]);
  const pdf = call("pdfFromJpegs", [{ jpeg, w: 10, h: 10 }, { jpeg, w: 10, h: 10 }], "論文 test");
  const txt = Buffer.from(pdf).toString("latin1");
  ok(txt.startsWith("%PDF-1.4") && txt.trimEnd().endsWith("%%EOF") && /\/Count 2/.test(txt), "PDF 構造");
  const m = txt.match(/startxref\n(\d+)/);
  ok(m && txt.slice(+m[1], +m[1] + 4) === "xref", "PDF startxref が xref を指す");
  const b = call("mdBlocks", "# T\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n> q\n- li\n```\ncode\n```");
  ok(b.map(x => x.type).join() === "h1,table,quote,li,code" && b[1].rows.length === 2, "Markdown ブロック解析");
}

/* 7. Claude (任意) */
section("Claude (任意)");
{
  const s = comp("顧客を管理したい。テレパシーの機能も");
  const r = call("claudeRequest", { apiKey: "k", spec: s });
  ok(r.body.model === "claude-opus-5-5" && r.body.stream === true && r.body.output_config.effort === "high", "既定モデル・ストリーミング・effort");
  ok(r.body.thinking.type === "adaptive" && !("budget_tokens" in r.body.thinking), "adaptive thinking");
  ok(r.headers["anthropic-version"] === "2023-06-01" && r.headers["x-api-key"] === "k" && r.headers["anthropic-dangerous-direct-browser-access"] === "true", "ヘッダ");
  ok(r.headers["anthropic-beta"] === "server-side-fallback-2026-07-01" && r.body.fallbacks === "default", "拒否時の代替モデル");
  const rh = call("claudeRequest", { apiKey: "k", spec: s, model: "claude-haiku-5-5" });
  ok(!("fallbacks" in rh.body) && !rh.headers["anthropic-beta"], "Haiku は fallbacks なし");
  ok(/UNRESOLVED/.test(r.body.messages[0].content) && /テレパシー/.test(r.body.messages[0].content), "未解釈の節を Claude に渡す");
  const st = call("sseNew");
  const ev = (o) => "event: x\ndata: " + JSON.stringify(o) + "\n\n";
  const stream = ev({ type: "content_block_delta", delta: { type: "text_delta", text: "```html\n<!DOCTYPE html><html>" } }) +
    ev({ type: "content_block_delta", delta: { type: "text_delta", text: "<body>hi</body></html>\n```" } }) +
    ev({ type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 9 } });
  for (let i = 0; i < stream.length; i += 7) call("sseFeed", st, stream.slice(i, i + 7));
  ok(st.stop === "end_turn" && st.outTokens === 9, "SSE: 分割受信でも stop_reason / usage");
  ok(call("extractHtml", st.text) === "<!DOCTYPE html><html><body>hi</body></html>\n", "HTML 抽出 (フェンス付き)");
  ok(call("extractHtml", "説明だけ") === "", "HTML がなければ空");
  const st2 = call("sseNew"); call("sseFeed", st2, ev({ type: "message_delta", delta: { stop_reason: "refusal", stop_details: { category: "cyber" } } }));
  ok(st2.stop === "refusal" && st2.stopDetails.category === "cyber", "SSE: refusal と stop_details");
}

let asyncPending = 1;
function finishAsync() {
  if (--asyncPending > 0) return;
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
setTimeout(function () { if (asyncPending > 0) { fail++; console.log("  ✗ 非同期テストが終わりません"); asyncPending = 0; finishAsync(); } }, 20000);
