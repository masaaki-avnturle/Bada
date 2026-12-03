/*
 * link.js — BadaMostik の接続層: Mostik (bada_meeting/src/mostik.js) に BadaGPT と BadaClaude をつなぐ
 *
 * Mostik の「生成 AI」は、外部の API (Claude / OpenAI 互換) を API キーで呼ぶものだった。
 * BadaMostik では、このリポジトリの 2 つのローカルのエンジンを、キーなし・通信なしで同じ橋につなぐ。
 *
 *   BadaGPT    (bada_gpt/src)    — 検証役。厳密な有理数 (BigInt の分数) で見積りと日程を検算し、
 *                                  成果物の証明書を Jones 多項式の鍵で封印する
 *   BadaClaude (bada_claude/src) — 計算と照合の役。企画から Bada のプログラムを作って自分の Bada 処理系で
 *                                  見積りを計算し直し、論文の封印を確かめる。相談 (/claude) には頭脳 brain.bada が答える
 *   未知事前エンジン (vendor/unknown_prior_engine.js。1.2.0) — 判定役。BadaGPT が出した厳密値を命題
 *                                  「式 = 値」に直して受け取り、自分で式を展開して 証明 / 反証 / 不明 を決める。
 *                                  命題は文章でなく二進のフレームで渡り、受け手は送り手の判定を信用せずに判定し直す
 *
 * 製作 (企画が決まったあと):
 *   アプリ本体  — BadaClaude が Bada の生成プログラム (src/maker.bada) を自分の Bada 処理系で実行して作る
 *   ビルド一式  — Android (APK)・Windows (EXE)・Ubuntu (AppImage / deb) の設定。形は Mostik のもので、BadaGPT がそろっているかを検査する (G9)
 *   論文        — Mostik の論文に、製作と検算の節を加え、封印する
 * 実際の APK・EXE・AppImage / deb は、ビルド一式を GitHub Actions に通すと出来る (アプリの中ではコンパイルできない)。
 *
 * 流れ (検算):  成果物 → BadaGPT の検算 → BadaClaude の再計算 → 3 者の突き合わせ → 未知事前エンジンの判定
 *               → 論文に 1 節を追加 → 論文の封印 (BadaClaude が確認) → 証明書の封印 (BadaGPT が確認) → ZIP
 *
 * できないこと: どのエンジンも言語モデルではない。企画からアプリ本体を書くことはできないので、
 * BadaClaude が作るアプリ本体は、決まった生成プログラムの出力であり、機能そのもの (決済や通知など) は実装しない。
 * 検算が確かめるのは、公表された数値どうしのつじつま (計算式どおりか) であって、見積りそのものの妥当性ではない。
 */
(function (global) {
  "use strict";
  var req = function (g, f) { return global[g] || (typeof require !== "undefined" ? require(f) : null); };
  var E = req("BadaGPTEngine", "../../bada_gpt/src/engine.js"), Chat = req("BadaGPTChat", "../../bada_gpt/src/chat.js");
  var B = req("BadaEngine", "../../bada_claude/src/engine.js"), Lab = req("BadaLab", "../../bada_claude/src/lab.js");
  var K = req("BadaMostik", "../../bada_meeting/src/mostik.js");
  var U = req("BadaUnknownPrior", "../vendor/unknown_prior_engine.js");
  var VERSION = "1.2.0", BRAID = [1, 1, 1];
  // 計算式 (bada_meeting/src/agents.js の estimate と同じ値を、別に書いたもの)
  var PLATFORM_STEP = "0.35", PHASES = [["要件定義", "0.15"], ["設計", "0.15"], ["実装", "1"], ["試験", "0.25"], ["公開準備", "0.05"]];

  /* ───────────── BadaGPT: 厳密な有理数 ───────────── */
  var F = E.poly.F, fStr = E.poly.fStr;
  // 小数の表記 ("13.5" や 13.5) → 分数。読めなければ例外
  function frac(x) {
    var m = String(x).trim().match(/^(-?)(\d+)(?:\.(\d+))?$/);
    if (!m) throw new Error("数として読めません: " + x);
    var dec = m[3] || "";
    return F(BigInt(m[1] + m[2] + dec), 10n ** BigInt(dec.length));
  }
  var add = function (a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }, sub = function (a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); };
  var mul = function (a, b) { return F(a.n * b.n, a.d * b.d); }, div = function (a, b) { return F(a.n * b.d, a.d * b.n); };
  var cmp = function (a, b) { var x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
  var absF = function (a) { return F(a.n < 0n ? -a.n : a.n, a.d); };
  var HALF_STEP = F(1n, 20n);
  // 公表値 pub (小数 1 桁) が、厳密値 exact を丸めたものと言えるか: |pub − exact| ≤ 1/20
  function roundsTo(pub, exact) { try { return cmp(absF(sub(frac(pub), exact)), HALF_STEP) <= 0; } catch (e) { return false; } }
  // 分数を「729/40 (= 18.225)」の形に
  function show(a) {
    if (a.d === 1n) return String(a.n);
    var neg = a.n < 0n, n = neg ? -a.n : a.n, q = n * 10000n / a.d, s = String(q).padStart(5, "0");
    var dec = (neg ? "-" : "") + s.slice(0, -4) + "." + s.slice(-4).replace(/0+$/, "");
    return fStr(a) + " (" + (q * a.d === n * 10000n ? "= " : "≈ ") + dec.replace(/\.$/, "") + ")";
  }

  /* ───────────── 会議から、検算に使う値を取り出す ───────────── */
  var decided = function (msgs) { return msgs.some(function (m) { return m.kind === "decide"; }); };
  function inputs(meeting) {
    var msgs = meeting.msgs || [], plan = K.planOf({ msgs: msgs, decided: function () { return decided(msgs); } });
    if (!plan) return null;
    var s = null; for (var i = msgs.length - 1; i >= 0 && !s; i--) if (msgs[i].kind === "schedule") s = msgs[i];
    return { plan: plan, deadline: s && s.data && s.data.deadline_weeks != null ? s.data.deadline_weeks : null };
  }

  /* ───────────── BadaGPT: 検算 ───────────── */
  // → { exact: {impl, person_weeks, calendar_weeks, phases[]} (分数), checks: [{id, title, ok, detail}] }
  function gptAudit(plan, deadline, html, checkScript) {
    var checks = [], put = function (id, title, ok, detail) { checks.push({ id: id, title: title, ok: !!ok, detail: detail }); };
    var exact = null;
    try {
      var est = plan.estimate, team = frac(plan.team);
      var sum = plan.features.reduce(function (s, f) { return add(s, frac(f.weeks)); }, F(0n));
      var factor = add(F(1n), mul(frac(PLATFORM_STEP), F(BigInt(plan.platforms.length - 1))));
      var impl = mul(sum, factor), overhead = PHASES.reduce(function (s, p) { return add(s, frac(p[1])); }, F(0n));
      var total = mul(impl, overhead), cal = div(total, team);
      var phases = PHASES.map(function (p) { return div(mul(impl, frac(p[1])), team); });
      exact = { sum: sum, factor: factor, impl: impl, person_weeks: total, calendar_weeks: cal, phases: phases };
      put("G1", "実装工数", roundsTo(est.impl, impl), "Σ 工数 " + fStr(sum) + " × 対応環境の係数 " + fStr(factor) + " = " + show(impl) + " 人週 / 公表値 " + est.impl);
      put("G2", "合計の工数", roundsTo(est.person_weeks, total), "実装 × " + fStr(overhead) + " = " + show(total) + " 人週 / 公表値 " + est.person_weeks);
      put("G3", "期間", roundsTo(est.calendar_weeks, cal) && est.calendar_weeks === plan.total_weeks,
        "合計 ÷ " + plan.team + " 人 = " + show(cal) + " 週間 / 見積り " + est.calendar_weeks + "・日程 " + plan.total_weeks);
      var ms = plan.milestones || [], okPh = ms.length === PHASES.length, bad = [];
      PHASES.forEach(function (p, i) { if (!ms[i] || ms[i].phase !== p[0] || !roundsTo(ms[i].weeks, phases[i])) { okPh = false; bad.push(p[0]); } });
      put("G4", "工程ごとの期間", okPh, okPh ? PHASES.map(function (p, i) { return p[0] + " " + ms[i].weeks; }).join("・") + " (どれも 実装 × 比率 ÷ 人数 を丸めた値)" : "合わない工程: " + bad.join("、"));
      var mono = ms.length > 0, prev = F(0n);
      ms.forEach(function (m) { var e = frac(m.end_week); if (cmp(e, prev) < 0) mono = false; prev = e; });
      put("G5", "日程の積み上げ", mono && ms.length && ms[ms.length - 1].end_week === plan.total_weeks,
        "各工程の終わり " + ms.map(function (m) { return m.end_week; }).join(" ≤ ") + " / 全体 " + plan.total_weeks + " 週間");
      if (deadline === null) put("G6", "期限", true, "期限の指定なし (見積りの " + plan.total_weeks + " 週間を期限とする)");
      else put("G6", "期限", cmp(frac(plan.total_weeks), frac(deadline)) <= 0, "全体 " + plan.total_weeks + " 週間 ≤ 期限 " + deadline + " 週間 (余裕 " + show(sub(frac(deadline), frac(plan.total_weeks))) + ")");
    } catch (e) { put("G0", "数値の読み取り", false, e.message); }
    var names = plan.features.map(function (f) { return f.name; }), dup = plan.later.filter(function (f) { return names.indexOf(f.name) >= 0; });
    var lost = plan.later.filter(function (f) { return f.priority === 1; });
    put("G7", "初版の範囲", !dup.length && !lost.length && names.length > 0, dup.length ? "初版と次期の両方にある: " + dup.map(function (f) { return f.name; }).join("、")
      : lost.length ? "最重要の機能が次期に回っている: " + lost.map(function (f) { return f.name; }).join("、") : "初版 " + names.length + " 件・次期 " + plan.later.length + " 件。重なりなし、最重要の機能は初版に残る");
    if (html !== undefined && html !== null) {
      var v = K.verifyApp(html, plan, checkScript);
      put("G8", "アプリ本体", v.ok, v.ok ? "完結した HTML・外部の資源や通信なし・初版の機能の名前がある" + (checkScript ? "・スクリプトの構文" : "") : v.problems.join(" / "));
    }
    return { exact: exact, checks: checks };
  }

  /* ───────────── BadaGPT: ビルド一式の検査 ───────────── */
  // APK・EXE・Ubuntu 向けの設定がそろっていて、互いに食い違っていないか。→ {ok, detail}
  function kitCheck(files) {
    var miss = ["index.html", "app/cordova/config.xml", "app/electron/package.json", "app/electron/main.js", "app/electron/preload.js", ".github/workflows/build.yml"].filter(function (n) { return typeof files[n] !== "string" || !files[n]; });
    if (miss.length) return { ok: false, detail: "足りないファイル: " + miss.join("、") };
    var pkg, problems = [];
    try { pkg = JSON.parse(files["app/electron/package.json"]); } catch (e) { return { ok: false, detail: "app/electron/package.json が JSON として読めない" }; }
    var b = pkg.build || {}, wid = (files["app/cordova/config.xml"].match(/<widget id="([^"]+)"/) || [])[1], wf = files[".github/workflows/build.yml"];
    if (!wid || wid !== b.appId) problems.push("アプリの ID が APK と EXE で違う (" + wid + " / " + b.appId + ")");
    if (!/<content src="index\.html"/.test(files["app/cordova/config.xml"])) problems.push("APK の入口が index.html でない");
    if (!b.win || String(b.win.target) !== "nsis,portable") problems.push("Windows の出力が NSIS と portable でない");
    if (!b.linux || String(b.linux.target) !== "AppImage,deb") problems.push("Ubuntu の出力が AppImage と deb でない");
    if (pkg.main !== "main.js" || !pkg.scripts || !pkg.scripts.dist || !pkg.scripts["dist:linux"]) problems.push("Electron の入口かビルドの命令が無い");
    ["android-apk:", "windows-exe:", "linux-app:"].forEach(function (j) { if (wf.indexOf("  " + j) < 0) problems.push("ワークフローに " + j.slice(0, -1) + " が無い"); });
    if (wf.split("cp index.html").length - 1 < 3) problems.push("ワークフローがアプリ本体を各ビルドに渡していない");
    return { ok: !problems.length, detail: problems.length ? problems.join(" / ") : "APK (Cordova)・EXE (Electron: NSIS / portable)・Ubuntu (AppImage / deb) の設定と、3 つのジョブを持つワークフローがそろう。アプリの ID は " + wid + " で一致" };
  }

  /* ───────────── BadaClaude: アプリ本体の製作 ───────────── */
  var makerCache = null;
  function makerSource() {
    if (makerCache) return makerCache;
    if (global.BADA_MOSTIK_MAKER) return (makerCache = global.BADA_MOSTIK_MAKER);
    if (typeof require === "undefined") throw new Error("生成プログラムが同梱されていません");
    var fs = require("fs"), path = require("path"), rd = function (f) { return fs.readFileSync(path.join(__dirname, f), "utf8"); };
    return (makerCache = { bada: rd("maker.bada"), js: rd("app_runtime.js"), css: rd("app_runtime.css") });
  }
  // 企画からアプリ本体を作る: 生成プログラム maker.bada を、BadaClaude の Bada 処理系で実行する
  function claudeMake(plan) {
    try {
      var src = makerSource(), I = new B.Interp({ host: {}, maxSteps: 5e6, seed: 7 });
      I.global.def("APP_CSS", src.css.replace(/\s+$/, "")); I.global.def("APP_JS", src.js.replace(/\s+$/, ""));
      I.run(src.bada);
      var r = I.call(I.global.get("make_app"), [JSON.parse(JSON.stringify(plan)), K.kitFiles(plan, "")["app/electron/package.json"].match(/"name": "([^"]+)"/)[1] + ":state"]);
      if (!r || typeof r.html !== "string") throw new Error("結果の形が違います");
      return { ok: true, html: r.html, version: String(r.version), screens: r.screens, entities: r.entities, features: r.features, later: r.later, steps: I.steps, program: src.bada };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }

  /* ───────────── BadaClaude: Bada での再計算 ───────────── */
  // 企画から Bada のプログラムを作る (成果物 audit/estimate.bada になる)
  function estimateBada(plan) {
    return ["# estimate.bada — 見積りの再計算", "# BadaMostik が会議の決定から作り、BadaClaude の Bada 処理系 (bada_claude/src/engine.js) で実行したもの。",
      "# BadaClaude の「Bada エディタ」に貼ると、同じ結果になる。", "",
      "weeks := [" + plan.features.map(function (f) { return String(f.weeks); }).join(", ") + "]      # 初版の機能の実装工数 (人週)",
      "platforms := " + plan.platforms.length + "      # 対応環境の数", "team := " + plan.team + "      # 人数",
      "ratios := [" + PHASES.map(function (p) { return p[1]; }).join(", ") + "]      # " + PHASES.map(function (p) { return p[0]; }).join("・") + " (実装に対する比)", "",
      "fn r1(x) { return round(x * 10) / 10 }", "",
      "impl := sum(weeks) * (1 + " + PLATFORM_STEP + " * (platforms - 1))", "total := impl * sum(ratios)",
      "print(json({impl: r1(impl), person_weeks: r1(total), calendar_weeks: r1(total / team), phases: map(ratios, |r| r1(impl * r / team))}))", ""].join("\n");
  }
  function claudeRecompute(plan) {
    var src = estimateBada(plan);
    try {
      var I = new B.Interp({ host: {}, maxSteps: 2e6, seed: 7 }); I.run(src);
      var v = JSON.parse(I.out[I.out.length - 1]);
      if (!v || typeof v.impl !== "number" || !Array.isArray(v.phases)) throw new Error("結果の形が違います");
      return { ok: true, src: src, values: v };
    } catch (e) { return { ok: false, src: src, error: String(e && e.message || e) }; }
  }

  /* ───────────── 未知事前エンジン: 命題の判定 ───────────── */
  var STATUS_JA = { proved: "∎ 証明", disproved: "✗ 反証", unknown: "? 不明" };
  // BadaGPT の厳密値 exact を、未知事前エンジンが判定できる命題「式 = 値」(有理数の恒等式) に直す
  function priorClaims(plan, exact) {
    var w = plan.features.map(function (f) { return fStr(frac(f.weeks)); }).join(" + ");
    return [
      { id: "P1", title: "実装工数", claim: "(" + w + ") * (1 + " + fStr(frac(PLATFORM_STEP)) + " * " + (plan.platforms.length - 1) + ") = " + fStr(exact.impl) },
      { id: "P2", title: "合計の工数", claim: fStr(exact.impl) + " * (" + PHASES.map(function (p) { return fStr(frac(p[1])); }).join(" + ") + ") = " + fStr(exact.person_weeks) },
      { id: "P3", title: "期間", claim: fStr(exact.person_weeks) + " / " + fStr(frac(plan.team)) + " = " + fStr(exact.calendar_weeks) }
    ];
  }
  // 命題を未知事前エンジンに渡す。送り手は「証明」と主張して二進のフレームで送り、受け手は自分で判定し直して返す
  // → { ok, claims: [{id, title, claim, status, method, bytes, agree}] }
  function priorJudge(claims) {
    var pair = U.memoryPair(), back = {}, out = [];
    pair[0].onverdict = function (ev) { back[ev.id] = ev; };
    claims.forEach(function (c) {
      var row = { id: c.id, title: c.title, claim: c.claim, status: "unknown", method: "", bytes: 0, agree: false };
      try {
        var v = U.verify(c.claim), cp = U.compile(c.claim);                  // 式の展開と判定 (厳密な有理数)
        row.status = v.status; row.method = v.method || "";
        if (cp.ok) { var ev = back[pair[0].sendThought(cp.thought, "proved")]; if (ev) { row.bytes = ev.bytes; row.agree = ev.theirs === "proved"; row.status = ev.theirs; } }
      } catch (e) { row.method = String(e && e.message || e); }
      out.push(row);
    });
    return { ok: out.length > 0 && out.every(function (r) { return r.status === "proved" && r.agree; }), claims: out };
  }

  /* ───────────── 封印 (Jones 多項式の鍵) ───────────── */
  // 乱数を使わない: 同じ内容なら、どの端末でも同じ封印になる (ZIP が一致する)
  function nonceOf(digest) { return E.sha256(E.utf8("badamostik-seal|" + E.hex(digest))).subarray(0, 16); }
  // 文章の封印。形は BadaClaude の証明ラボ (lab.js の sealText) と同じで、lab_check_seal で確かめられる
  function sealText(text) {
    var key = E.braidKey(BRAID), digest = E.sha256(text);
    return { braid: BRAID.slice(), jones: E.jonesStr(BRAID), fingerprint: E.fingerprint(key), sha256: E.hex(digest), sealed: E.hex(E.jonesEncrypt(key, digest, nonceOf(digest))) };
  }
  // BadaClaude の Bada 処理系に証明ラボを載せ、組込み lab_check_seal を呼ぶ
  var labInterp = null;
  function claudeCheckSeal(text, seal) {
    try {
      if (!labInterp) { labInterp = new B.Interp({ host: {}, maxSteps: 2e6 }); Lab.install(labInterp); }
      return labInterp.call(labInterp.global.get("lab_check_seal"), [text, seal]) === true;
    } catch (e) { return false; }
  }
  // 証明書の封印。形は BadaGPT の証明書 (engine.js の seal) と同じで、BadaGPTEngine.checkSeal で確かめられる
  function sealCert(cert) {
    var key = E.braidKey(BRAID), body = {}; Object.keys(cert).forEach(function (k) { if (k !== "seal") body[k] = cert[k]; });
    var digest = E.sha256(E.stable(body));
    cert.seal = { braid: BRAID.slice(), jones_polynomial: E.jonesStr(BRAID), key_fingerprint: E.fingerprint(key), sealed_digest: E.hex(E.jonesEncrypt(key, digest, nonceOf(digest))) };
    return cert;
  }

  /* ───────────── 突き合わせ ───────────── */
  // 会議の決定について、エンジニアの公表値・BadaGPT の厳密値・BadaClaude の再計算を比べる。未決定なら null
  function crossCheck(meeting, html, checkScript, files) {
    var inp = inputs(meeting); if (!inp) return null;
    var plan = inp.plan, g = gptAudit(plan, inp.deadline, html, checkScript);
    if (files) { var kc = kitCheck(files); g.checks.push({ id: "G9", title: "ビルド一式", ok: kc.ok, detail: kc.detail }); }
    var c = claudeRecompute(plan), est = plan.estimate, rows = [];
    var row = function (name, pub, exact, cv) {
      var okE = exact ? roundsTo(pub, exact) : false, okC = exact && c.ok && typeof cv === "number" && isFinite(cv) ? roundsTo(cv, exact) : false;
      rows.push({ name: name, engineer: pub, gpt: exact ? show(exact) : "—", claude: c.ok ? cv : "—", ok: okE && okC });
    };
    if (g.exact) {
      row("実装工数 (人週)", est.impl, g.exact.impl, c.ok && c.values.impl);
      row("合計の工数 (人週)", est.person_weeks, g.exact.person_weeks, c.ok && c.values.person_weeks);
      row("期間 (週)", est.calendar_weeks, g.exact.calendar_weeks, c.ok && c.values.calendar_weeks);
      PHASES.forEach(function (p, i) { row(p[0] + " (週)", plan.milestones[i] ? plan.milestones[i].weeks : NaN, g.exact.phases[i], c.ok && c.values.phases[i]); });
    }
    var failed = g.checks.filter(function (x) { return !x.ok; }), agree = rows.length > 0 && rows.every(function (r) { return r.ok; });
    var prior = g.exact ? priorJudge(priorClaims(plan, g.exact)) : { ok: false, claims: [] };
    return { plan: plan, deadline: inp.deadline, checks: g.checks, claude: c, rows: rows, agree: agree, prior: prior, failed: failed.length, ok: !failed.length && agree && prior.ok };
  }
  function summary(rep) {
    var n = rep.checks.length;
    return "BadaGPT の検算 " + (n - rep.failed) + " / " + n + " 項目が一致" + (rep.failed ? " (不一致: " + rep.checks.filter(function (x) { return !x.ok; }).map(function (x) { return x.id + " " + x.title; }).join("、") + ")" : "") +
      " · BadaClaude の再計算 (Bada): " + (!rep.claude.ok ? "実行できず (" + rep.claude.error + ")" : rep.agree ? "3 者の値が合う" : "値が合わない") +
      " · 未知事前エンジン: 命題 " + rep.prior.claims.filter(function (p) { return p.status === "proved"; }).length + " / " + rep.prior.claims.length + " を証明";
  }
  function auditMd(rep) {
    return ["# 検算の報告 — BadaMostik", "",
      "会議の決定について、エンジニアの公表値を **BadaGPT** が厳密な有理数で検算し、**BadaClaude** が Bada のプログラム (`estimate.bada`) で計算し直して、3 者を突き合わせた。BadaGPT の厳密値は、**未知事前エンジン**が命題として判定し直した。", "",
      "**結果**: " + (rep.ok ? "一致 (不一致なし)" : "不一致あり — 下の表の × を確認すること"), "",
      "## 1. BadaGPT の検算 (厳密な有理数)", "", "| 番号 | 項目 | 結果 | 内容 |", "|:--|:--|:--|:--|"].concat(
      rep.checks.map(function (c) { return "| " + c.id + " | " + c.title + " | " + (c.ok ? "○ 一致" : "× 不一致") + " | " + String(c.detail).replace(/\|/g, "/") + " |"; }),
      ["", "## 2. 3 者の突き合わせ", "", "| 値 | エンジニア (公表値) | BadaGPT (厳密値) | BadaClaude (Bada で再計算) | 結果 |", "|:--|:--|:--|:--|:--|"],
      rep.rows.map(function (r) { return "| " + r.name + " | " + r.engineer + " | " + r.gpt + " | " + r.claude + " | " + (r.ok ? "○" : "×") + " |"; }),
      ["", "公表値と再計算の値は小数 1 桁なので、厳密値との差が 1/20 以下なら「合う」とした。", "",
       "## 3. 未知事前エンジンの判定", "", "BadaGPT の厳密値を「式 = 値」の命題にして、未知事前エンジン " + U.VERSION + " に二進のフレームで渡した。エンジンは送り手の判定を信用せず、自分で式を展開して判定し直す。", "",
       "| 番号 | 項目 | 命題 | 判定 | 手法 | フレーム |", "|:--|:--|:--|:--|:--|:--|"],
      rep.prior.claims.map(function (p) { return "| " + p.id + " | " + p.title + " | `" + p.claim + "` | " + STATUS_JA[p.status] + " | " + p.method + " | " + p.bytes + " バイト |"; }),
      ["", "## 4. 限界", "", "- 確かめたのは、公表された数値が計算式どおりかどうか (つじつま) である。工数の元の値や計算式そのものが妥当かどうかは、確かめていない。",
       "- BadaGPT・BadaClaude・未知事前エンジンは言語モデルではない。どれも決まった計算を実行する。",
       "- 未知事前エンジンが判定したのは、厳密値が式どおりかどうかである。小数 1 桁への丸めは、命題の型に無いので判定していない。", "- 封印は改変に気づくためのもので、秘密を守るものではない (鍵は公開の組みひも [" + BRAID.join(",") + "] から決まる)。", ""]).join("\n");
  }
  function paperSection(rep) {
    var mk = rep.made, made = mk && mk.ok ? "BadaClaude が Bada の生成プログラム (`audit/maker.bada`) を自分の Bada 処理系で実行して作った (" + mk.steps + " ステップ)。画面は " + mk.screens.join("・") + " の " + mk.screens.length + " つ、データの種類 " + mk.entities + "、初版の機能 " + mk.features + " 件。機能そのもの (通知や決済など) は実装せず、その記録と進み具合、日程を管理する。"
      : mk ? "BadaClaude の生成プログラムが使えなかった (" + mk.error + ") ので、Mostik の同梱の雛形を使った。" : "作成元は「" + rep.source + "」。BadaClaude は作っていない。";
    var g9 = rep.checks.filter(function (c) { return c.id === "G9"; })[0];
    var md = ["## 8. 製作・検算・封印 (BadaGPT・BadaClaude・未知事前エンジン)", "", "企画が決まったあと、Mostik (橋) につないだローカルのエンジンが製作と検算を受け持った。", "",
      "- アプリ本体: " + made,
      "- ビルド一式 (Android の APK・Windows の EXE・Ubuntu の AppImage / deb): " + (g9 ? (g9.ok ? "BadaGPT が検査した。" + g9.detail + "。" : "BadaGPT の検査で不一致: " + g9.detail + "。") : "検査していない。") + "実際のパッケージは、この一式を GitHub Actions に通すと出来る。",
      "- BadaGPT (厳密な有理数): 検算 " + (rep.checks.length - rep.failed) + " / " + rep.checks.length + " 項目が一致。" + (rep.failed ? "不一致: " + rep.checks.filter(function (x) { return !x.ok; }).map(function (x) { return x.title; }).join("、") + "。" : ""),
      "- BadaClaude (Bada での再計算): " + (rep.claude.ok ? "実装 " + rep.claude.values.impl + " 人週、合計 " + rep.claude.values.person_weeks + " 人週、期間 " + rep.claude.values.calendar_weeks + " 週間。" : "実行できなかった。"),
      "- 突き合わせ: " + (rep.agree ? "エンジニアの公表値、BadaGPT の厳密値、BadaClaude の値が合う。" : "値が合わないものがある。"),
      "- 未知事前エンジン (命題の判定): BadaGPT の厳密値を命題にした " + rep.prior.claims.length + " 件のうち、" + rep.prior.claims.filter(function (p) { return p.status === "proved"; }).length + " 件を証明。",
      "- 本稿と成果物の各ファイルは、Jones 多項式の鍵 (組みひも [" + BRAID.join(",") + "]) で封印した。封印とファイルのハッシュは `audit/certificate.json` にある。", "",
      "検算の詳細は `audit/audit.md`、再計算のプログラムは `audit/estimate.bada` にある。確かめたのは数値のつじつまであり、見積りそのものの妥当性ではない。", ""].join("\n");
    var tex = ["\\section{製作・検算・封印}", "アプリ本体の作成元は " + String(rep.source).replace(/([#$%&_{}])/g, "\\$1") + " である。Android (APK)・Windows (EXE)・Ubuntu (AppImage / deb) のビルド一式は BadaGPT が検査した。実際のパッケージは、この一式を GitHub Actions に通すと出来る。", "BadaGPT (厳密な有理数) による検算は " + (rep.checks.length - rep.failed) + " / " + rep.checks.length + " 項目が一致した。",
      "BadaClaude が Bada のプログラムで計算し直した値は、公表値と" + (rep.agree ? "合う" : "合わないものがある") + "。未知事前エンジンは、厳密値を命題にした " + rep.prior.claims.length + " 件のうち " + rep.prior.claims.filter(function (p) { return p.status === "proved"; }).length + " 件を証明した。確かめたのは数値のつじつまであり、見積りそのものの妥当性ではない。"].join("\n");
    return { md: md, tex: tex };
  }

  /* ───────────── 成果物 ───────────── */
  // Mostik の成果物に、検算・再計算のプログラム・証明書を加える。appSource と opts.checkScript は Mostik と同じ
  function deliverables(meeting, appSource, opts) {
    var plan0 = K.planOf(meeting); if (!plan0) return null;
    var checkScript = opts && opts.checkScript, made = null;
    if (!appSource) {                                    // 外部の生成 AI のアプリ本体が無ければ、BadaClaude が作る。検査に通らなければ Mostik の雛形
      made = claudeMake(plan0);
      if (made.ok) { var mv = K.verifyApp(made.html, plan0, checkScript); if (mv.ok) appSource = { html: made.html, source: "BadaClaude (Bada の生成プログラム maker.bada " + made.version + ")" }; else made = { ok: false, error: "検査に通らない: " + mv.problems.join(" / ") }; }
    }
    var d = K.deliverables(meeting, appSource); if (!d) return null;
    var files = d.files, rep = crossCheck(meeting, files["index.html"], checkScript, files);
    rep.made = made; rep.source = d.source;
    var sec = paperSection(rep);
    if (made && made.ok) files["audit/maker.bada"] = made.program;
    files["paper/paper.md"] += "\n" + sec.md;
    files["paper/paper.tex"] = files["paper/paper.tex"].replace("\\end{document}", function () { return sec.tex + "\n\\end{document}"; });
    files["audit/audit.md"] = auditMd(rep);
    files["audit/estimate.bada"] = rep.claude.src;
    var paperSeal = sealText(files["paper/paper.md"]), hashes = {};
    Object.keys(files).sort().forEach(function (n) { hashes[n] = E.hex(E.sha256(files[n])); });
    var cert = sealCert({ issuer: "BadaMostik " + VERSION + " (Mostik + BadaGPT + BadaClaude + 未知事前エンジン " + U.VERSION + ")", kit: d.name, agenda: rep.plan.agenda,
      app_made_by: d.source, verdict: rep.ok ? "consistent" : "inconsistent", checks: rep.checks.map(function (c) { return { id: c.id, title: c.title, ok: c.ok }; }),
      recomputed_in_bada: rep.claude.ok ? rep.claude.values : null, three_way_agreement: rep.agree,
      unknown_prior: rep.prior.claims.map(function (p) { return { id: p.id, claim: p.claim, status: p.status }; }),
      paper_seal: paperSeal, paper_seal_checked_by_badaclaude: claudeCheckSeal(files["paper/paper.md"], paperSeal), files: hashes,
      note: "確かめたのは数値のつじつまである。封印は改変に気づくためのもので、秘密を守るものではない。" });
    files["audit/certificate.json"] = JSON.stringify(cert, null, 2) + "\n";
    var z = K.zip(files);
    return { plan: d.plan, name: d.name, source: d.source, files: files, zip: z, sha256: E.hex(E.sha256(z)), audit: rep, certificate: cert };
  }
  // 受け取った成果物 (files) を確かめる: 証明書の封印 (BadaGPT)・論文の封印 (BadaClaude)・各ファイルのハッシュ
  function verifyKit(files) {
    var out = { ok: false, hasCert: false, certSeal: false, paperSeal: false, changed: [], verdict: null, fingerprint: "" }, cert;
    if (!files || !files["audit/certificate.json"]) return out;
    try { cert = JSON.parse(files["audit/certificate.json"]); } catch (e) { return out; }
    if (!cert || typeof cert !== "object" || !cert.files) return out;
    out.hasCert = true; out.verdict = cert.verdict; out.fingerprint = cert.seal ? String(cert.seal.key_fingerprint) : "";
    out.certSeal = E.checkSeal(cert, BRAID);
    out.paperSeal = !!cert.paper_seal && claudeCheckSeal(String(files["paper/paper.md"] || ""), cert.paper_seal);
    Object.keys(cert.files).forEach(function (n) { if (typeof files[n] !== "string" || E.hex(E.sha256(files[n])) !== cert.files[n]) out.changed.push(n); });
    Object.keys(files).forEach(function (n) { if (n !== "audit/certificate.json" && !(n in cert.files)) out.changed.push(n); });
    out.ok = out.certSeal && out.paperSeal && !out.changed.length;
    return out;
  }
  // 画面に出す 1 行
  function kitNote(files) {
    var v = verifyKit(files);
    if (!v.hasCert) return "検算の証明書はありません (BadaMostik 以外で作られた成果物)。";
    if (!v.ok) return "⚠ 証明書と合いません: " + (!v.certSeal ? "証明書の封印が開かない。" : "") + (!v.paperSeal ? "論文の封印が合わない。" : "") + (v.changed.length ? "内容が違うファイル: " + v.changed.join("、") + "。" : "");
    return "検算 (BadaGPT・BadaClaude・未知事前エンジン): " + (v.verdict === "consistent" ? "一致" : "不一致あり — audit/audit.md を確認") + "。封印を確認 (BadaGPT: 証明書 / BadaClaude: 論文、鍵指紋 " + v.fingerprint + ")。";
  }
  // 成果物の保存ボタンに足すもの: [表示名, ファイル名, 中身, 種類]
  function downloads(d) {
    var f = d && d.files || {}, out = [];
    if (f["audit/audit.md"]) out.push(["検算の報告 (Markdown)", d.name + "-audit.md", f["audit/audit.md"], "text/markdown;charset=utf-8"]);
    if (f["audit/estimate.bada"]) out.push(["再計算 (Bada)", d.name + "-estimate.bada", f["audit/estimate.bada"], "text/plain;charset=utf-8"]);
    if (f["audit/maker.bada"]) out.push(["生成プログラム (Bada)", d.name + "-maker.bada", f["audit/maker.bada"], "text/plain;charset=utf-8"]);
    if (f["audit/certificate.json"]) out.push(["証明書 (JSON)", d.name + "-certificate.json", f["audit/certificate.json"], "application/json"]);
    return out;
  }

  /* ───────────── 相談の窓口: BadaGPT ───────────── */
  var gptState = {}, handoff = null;          // handoff: BadaGPT で扱った主張 (Σ の等式)。次に BadaClaude へ引き継ぐ
  function askGpt(text) {
    var r = Chat.reply(String(text), gptState);
    if (r.intent === "induct") handoff = String(text);
    return { intent: r.intent, steps: r.steps, text: r.lines.join("\n") };
  }

  /* ───────────── 相談の窓口: BadaClaude (頭脳 brain.bada) ───────────── */
  var brain = null, brainError = null, claudeFiles = [];
  function brainSource() {
    if (global.BADA_CLAUDE_KB && global.BADA_CLAUDE_BRAIN) return { kb: global.BADA_CLAUDE_KB, src: global.BADA_CLAUDE_BRAIN };
    if (typeof require === "undefined") throw new Error("BadaClaude の知識ベースが同梱されていません");
    var fs = require("fs"), path = require("path"), dir = path.join(__dirname, "..", "..", "bada_claude", "src"), rd = function (f) { return fs.readFileSync(path.join(dir, f), "utf8"); };
    return { kb: JSON.parse(rd("kb.json")), src: rd("brain.bada") + rd("lab.bada") + rd("semantic.bada") };
  }
  // 初めて使うときに起動する (知識ベースの索引づけ)。→ 文書の数
  function bootClaude() {
    if (brain) return brain.docs;
    if (brainError) throw brainError;
    try {
      var s = brainSource(), I = new B.Interp({ host: { kb: s.kb, mode: function () { return "local"; } }, maxSteps: 4e9 });
      Lab.install(I); I.run(s.src);
      var call = function (n, a) { return I.call(I.global.get(n), a || []); };
      brain = { I: I, call: call, docs: call("brain_boot"), version: String(I.global.get("BRAIN_VERSION")) };
      return brain.docs;
    } catch (e) { brainError = e instanceof Error ? e : new Error(String(e)); throw brainError; }
  }
  function askClaude(text) {
    bootClaude();
    var carried = null;
    if (handoff) { carried = handoff; handoff = null; brain.call("respond", [carried]); }      // BadaGPT で扱った主張を、BadaClaude の証明ラボにも入れておく
    var r = brain.call("respond", [String(text)]);
    if (r.files && r.files.length) claudeFiles = r.files.map(function (f) { return { name: String(f.name), text: String(f.text) }; });
    return { intent: r.intent, text: String(r.text), files: (r.files || []).map(function (f) { return String(f.name); }), carried: carried };
  }

  /* ───────────── プラグイン (思念会議の拡張点に載せる) ───────────── */
  var shim = function (ctx) { return { msgs: (ctx && ctx.msgs) || [] }; };
  function auditText(ctx) {
    var rep = crossCheck(shim(ctx));
    if (!rep) return "まだ決定していません。会議が決定すると、見積りと日程を検算できます。";
    return [summary(rep), ""].concat(rep.checks.map(function (c) { return (c.ok ? "○ " : "× ") + c.id + " " + c.title + ": " + c.detail; }), ["", "未知事前エンジンの判定:"],
      rep.prior.claims.map(function (p) { return STATUS_JA[p.status] + " " + p.id + " " + p.title + ": " + p.claim; }), ["", "BadaClaude が実行した Bada のプログラム:", rep.claude.src]).join("\n");
  }
  // 未知事前エンジンの答えを文章にする
  function verdictLines(claim, v, title) {
    var out = [(title ? title + ": " : "") + claim, "  判定: " + (STATUS_JA[v.status] || v.status) + (v.method ? " — " + v.method : "")];
    (v.steps || []).forEach(function (s) { out.push("    " + s); });
    if (v.counterexample) out.push("    反例: " + Object.keys(v.counterexample).map(function (k) { return k + " = " + v.counterexample[k]; }).join(", "));
    if (v.evidence) out.push("    補足の値: " + (typeof v.evidence === "string" ? v.evidence : JSON.stringify(v.evidence)));
    return out;
  }
  function priorText(r) {
    if (r.type === "plugin") return [r.title].concat(r.lines || [], r.note ? ["(" + r.note + ")"] : []).join("\n");
    if (r.type === "verify" || r.type === "imagine") return r.items.map(function (it) { return verdictLines(it.claim, it.verdict, it.title).join("\n"); }).join("\n\n") +
      (r.type === "imagine" ? "\n\n想像した命題には、偽のものを混ぜてあります。判定は検証器が行いました。" : "");
    return "判定できる型に当てはまりません (不明)。sum(k=1..n, 式) = 式 / 整数 | 式 / 式 = 式 / collatz(1..N) のいずれかの形で書いてください。/prior だけを送ると例が出ます。";
  }
  // 想像した命題 (思考) を、二進のフレームで送る。送り手はすべて「証明」と主張し、受け手が判定し直す
  function priorExchange(n) {
    var pair = U.memoryPair(), rows = [];
    pair[1].onexchange = function (ev) { rows.push(ev); };
    U.imagineThoughts("badamostik", n).forEach(function (t) { pair[0].sendThought(t, "proved"); });
    var st = pair[1].stats;
    return ["想像した命題 " + rows.length + " 件を、文章にせず二進のフレームで送りました (送り手の主張はすべて「証明」)。受け手は主張を信用せず、判定し直します。", ""].concat(
      rows.map(function (ev) { return (ev.agree ? "一致　 " : "不一致 ") + STATUS_JA[ev.verdict.status] + "  " + U.describe(ev.thought) + "  (" + ev.bytes + " バイト)"; }),
      ["", "一致 " + st.agreed + " 件・不一致 " + st.disagreed + " 件・受け取った " + st.bytesIn + " バイト。不一致は、送り手の「証明」という主張を受け手が退けたものです。"]).join("\n");
  }
  function plugins() {
    return [
      { id: "gpt", name: "BadaGPT", description: "検証役。/gpt 検算 で決定した見積りを厳密に検算。/gpt リーマン予想を高さ 100 まで調べて、/gpt Σ k^2 = n(n+1)(2n+1)/6 など",
        onCommand: function (args, ctx) {
          var t = String(args || "").trim();
          if (!t) return "BadaGPT につながっています (このアプリの中で動きます。通信しません)。\n  /gpt 検算 — 決定した見積りと日程を、厳密な有理数で検算する\n  /gpt Σ k^2 = n(n+1)(2n+1)/6 — 帰納法で判定する (続けて /claude 論文を作成して と送れます)\n  /gpt ヘルプ — BadaGPT にできることの一覧";
          if (/^(検算|監査|audit)$/i.test(t)) return auditText(ctx);
          var r = askGpt(t);
          return r.steps.join("\n") + "\n\n" + r.text + (r.intent === "induct" ? "\n\n→ この主張を BadaClaude に引き継げます: /claude 論文を作成して ・ /claude rust でコードを生成して" : "");
        } },
      { id: "claude", name: "BadaClaude", description: "相談役。頭脳 brain.bada が、同梱の論文 10 本と方程式から答える。/claude 計算 zeta(2)、/claude ベル状態を作って、/claude file 名前 など",
        onCommand: function (args) {
          var t = String(args || "").trim(), m = t.match(/^file\s+(\S+)$/i);
          if (!t) return "BadaClaude につながっています (このアプリの中で動きます。通信しません)。初めて使うときに知識ベースを読み込みます。\n  /claude ゼータ関数とベータ関数の関係は?\n  /claude 計算 zeta(2)\n  /claude ベル状態を作って\n  /claude 論文を作成して (先に /gpt で Σ の等式を扱っておく)\n  /claude file 名前 — 直前に作ったファイルの中身を表示する";
          if (m) { var f = claudeFiles.filter(function (x) { return x.name === m[1]; })[0]; return f ? f.text : "そのファイルはありません。" + (claudeFiles.length ? "あるのは: " + claudeFiles.map(function (x) { return x.name; }).join("、") : "まだファイルを作っていません。"); }
          var r = askClaude(t);
          return (r.carried ? "(BadaGPT で扱った主張を引き継ぎました: " + r.carried + ")\n\n" : "") + r.text +
            (r.files.length ? "\n\n作ったファイル: " + r.files.join("、") + "\n中身は /claude file " + r.files[0] + " で表示できます。" : "");
        } },
      { id: "prior", name: "未知事前エンジン", description: "判定役。命題を 証明 / 反証 / 不明 に分ける。/prior 6 | n^3 - n、/prior sum(k=1..n, 2k-1) = n^2、/prior 想像、/prior 交信、/prior zeta(2) など",
        onCommand: function (args) {
          var t = String(args || "").trim(), m = t.match(/^(?:交信|exchange)\s*(\d*)$/i);
          if (!t) return "未知事前エンジン " + U.VERSION + " につながっています (このアプリの中で動きます。通信しません)。判定できる命題は 4 つの型です。\n  /prior sum(k=1..n, 2k-1) = n^2 — 多項式の和 (帰納法)\n  /prior 6 | n^3 - n — 整除性 (剰余系の全数検査)\n  /prior (x+1)^2 = x^2 + 2x + 1 — 多項式の恒等式\n  /prior collatz(1..1000) — 有限の範囲のコラッツ\n  /prior 想像 — 命題を想像して判定する\n  /prior 交信 — 想像した命題を二進のフレームで送り、受け手が判定し直す\n  /prior zeta(2) ・ /prior zeros(0..50) ・ /prior grover(8, 77) — プラグイン\nどの型にも当てはまらない命題は「不明」と答えます。";
          if (m) return priorExchange(Math.max(1, Math.min(+m[1] || 6, 12)));
          return priorText(U.respondLocal(t));
        } },
      { id: "mostik", name: "Mostik (橋)", description: "BadaGPT・BadaClaude・未知事前エンジンの接続。決定の発言に検算の結果を注記し、議事録に 1 節を加える。/mostik で状態を表示",
        onCommand: function (args, ctx) {
          var docs; try { docs = brain ? brain.docs : null; } catch (e) { docs = null; }
          var rep = crossCheck(shim(ctx));
          return ["BadaMostik " + VERSION + " — Mostik (橋) につないだエンジン", "  ● BadaGPT — 検証役: 厳密な有理数の検算、証明書の封印 (命令 /gpt)",
            "  ● BadaClaude — 計算と照合の役: Bada での再計算、論文の封印の確認、相談 (命令 /claude)。頭脳は" + (docs ? "起動済み (文書 " + docs + " 件)" : "まだ起動していません (初めての /claude で起動します)"),
            "  ● 未知事前エンジン " + U.VERSION + " — 判定役: 厳密値を命題にして 証明 / 反証 / 不明 を決める、二進のフレームでの交信 (命令 /prior)",
            "", rep ? "この会議の検算: " + summary(rep) : "この会議は、まだ決定していません。"].join("\n");
        },
        onMessage: function (m, ctx) { if (m.kind !== "decide") return null; var rep = crossCheck(shim(ctx)); return rep ? summary(rep) : null; },
        onMinutes: function (ctx) {
          var rep = crossCheck(shim(ctx)); if (!rep) return null;
          return [summary(rep), "", "| 番号 | 項目 | 結果 |", "|:--|:--|:--|"].concat(rep.checks.map(function (c) { return "| " + c.id + " | " + c.title + " | " + (c.ok ? "○ 一致" : "× 不一致") + " |"; })).join("\n");
        } }
    ];
  }

  global.BadaMostikLink = { VERSION: VERSION, BRAID: BRAID, frac: frac, show: show, roundsTo: roundsTo, inputs: inputs, gptAudit: gptAudit, kitCheck: kitCheck, claudeMake: claudeMake, estimateBada: estimateBada, claudeRecompute: claudeRecompute,
    priorClaims: priorClaims, priorJudge: priorJudge, sealText: sealText, sealCert: sealCert, claudeCheckSeal: claudeCheckSeal, crossCheck: crossCheck, summary: summary, auditMd: auditMd, deliverables: deliverables, verifyKit: verifyKit, kitNote: kitNote,
    downloads: downloads, askGpt: askGpt, askClaude: askClaude, bootClaude: bootClaude, plugins: plugins };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BadaMostikLink;
})(typeof window !== "undefined" ? window : globalThis);
