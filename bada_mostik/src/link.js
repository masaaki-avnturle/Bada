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
 *
 * 流れ (製作):  エンジニアの成果物 → BadaGPT の検算 → BadaClaude の再計算 → 3 者の突き合わせ
 *               → 論文に 1 節を追加 → 論文の封印 (BadaClaude が確認) → 証明書の封印 (BadaGPT が確認) → ZIP
 *
 * できないこと: どちらのエンジンも言語モデルではない。企画からアプリ本体を書くことはできないので、
 * アプリ本体は Mostik の同梱の雛形 (または外部の生成 AI) のままである。ここで足すのは検算・照合・封印と、相談の窓口。
 * 検算が確かめるのは、公表された数値どうしのつじつま (計算式どおりか) であって、見積りそのものの妥当性ではない。
 */
(function (global) {
  "use strict";
  var req = function (g, f) { return global[g] || (typeof require !== "undefined" ? require(f) : null); };
  var E = req("BadaGPTEngine", "../../bada_gpt/src/engine.js"), Chat = req("BadaGPTChat", "../../bada_gpt/src/chat.js");
  var B = req("BadaEngine", "../../bada_claude/src/engine.js"), Lab = req("BadaLab", "../../bada_claude/src/lab.js");
  var K = req("BadaMostik", "../../bada_meeting/src/mostik.js");
  var VERSION = "1.0.0", BRAID = [1, 1, 1];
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
  function crossCheck(meeting, html, checkScript) {
    var inp = inputs(meeting); if (!inp) return null;
    var plan = inp.plan, g = gptAudit(plan, inp.deadline, html, checkScript), c = claudeRecompute(plan), est = plan.estimate, rows = [];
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
    return { plan: plan, deadline: inp.deadline, checks: g.checks, claude: c, rows: rows, agree: agree, failed: failed.length, ok: !failed.length && agree };
  }
  function summary(rep) {
    var n = rep.checks.length;
    return "BadaGPT の検算 " + (n - rep.failed) + " / " + n + " 項目が一致" + (rep.failed ? " (不一致: " + rep.checks.filter(function (x) { return !x.ok; }).map(function (x) { return x.id + " " + x.title; }).join("、") + ")" : "") +
      " · BadaClaude の再計算 (Bada): " + (!rep.claude.ok ? "実行できず (" + rep.claude.error + ")" : rep.agree ? "3 者の値が合う" : "値が合わない");
  }
  function auditMd(rep) {
    return ["# 検算の報告 — BadaMostik", "",
      "会議の決定について、エンジニアの公表値を **BadaGPT** が厳密な有理数で検算し、**BadaClaude** が Bada のプログラム (`estimate.bada`) で計算し直して、3 者を突き合わせた。", "",
      "**結果**: " + (rep.ok ? "一致 (不一致なし)" : "不一致あり — 下の表の × を確認すること"), "",
      "## 1. BadaGPT の検算 (厳密な有理数)", "", "| 番号 | 項目 | 結果 | 内容 |", "|:--|:--|:--|:--|"].concat(
      rep.checks.map(function (c) { return "| " + c.id + " | " + c.title + " | " + (c.ok ? "○ 一致" : "× 不一致") + " | " + String(c.detail).replace(/\|/g, "/") + " |"; }),
      ["", "## 2. 3 者の突き合わせ", "", "| 値 | エンジニア (公表値) | BadaGPT (厳密値) | BadaClaude (Bada で再計算) | 結果 |", "|:--|:--|:--|:--|:--|"],
      rep.rows.map(function (r) { return "| " + r.name + " | " + r.engineer + " | " + r.gpt + " | " + r.claude + " | " + (r.ok ? "○" : "×") + " |"; }),
      ["", "公表値と再計算の値は小数 1 桁なので、厳密値との差が 1/20 以下なら「合う」とした。", "",
       "## 3. 限界", "", "- 確かめたのは、公表された数値が計算式どおりかどうか (つじつま) である。工数の元の値や計算式そのものが妥当かどうかは、確かめていない。",
       "- BadaGPT と BadaClaude は言語モデルではない。どちらも決まった計算を実行する。", "- 封印は改変に気づくためのもので、秘密を守るものではない (鍵は公開の組みひも [" + BRAID.join(",") + "] から決まる)。", ""]).join("\n");
  }
  function paperSection(rep) {
    var md = ["## 8. 検算と封印 (BadaGPT・BadaClaude)", "", "Mostik (橋) につないだ 2 つのローカルのエンジンで、決定した数値を確かめた。", "",
      "- BadaGPT (厳密な有理数): 検算 " + (rep.checks.length - rep.failed) + " / " + rep.checks.length + " 項目が一致。" + (rep.failed ? "不一致: " + rep.checks.filter(function (x) { return !x.ok; }).map(function (x) { return x.title; }).join("、") + "。" : ""),
      "- BadaClaude (Bada での再計算): " + (rep.claude.ok ? "実装 " + rep.claude.values.impl + " 人週、合計 " + rep.claude.values.person_weeks + " 人週、期間 " + rep.claude.values.calendar_weeks + " 週間。" : "実行できなかった。"),
      "- 突き合わせ: " + (rep.agree ? "エンジニアの公表値、BadaGPT の厳密値、BadaClaude の値が合う。" : "値が合わないものがある。"),
      "- 本稿と成果物の各ファイルは、Jones 多項式の鍵 (組みひも [" + BRAID.join(",") + "]) で封印した。封印とファイルのハッシュは `audit/certificate.json` にある。", "",
      "検算の詳細は `audit/audit.md`、再計算のプログラムは `audit/estimate.bada` にある。確かめたのは数値のつじつまであり、見積りそのものの妥当性ではない。", ""].join("\n");
    var tex = ["\\section{検算と封印}", "BadaGPT (厳密な有理数) による検算は " + (rep.checks.length - rep.failed) + " / " + rep.checks.length + " 項目が一致した。",
      "BadaClaude が Bada のプログラムで計算し直した値は、公表値と" + (rep.agree ? "合う" : "合わないものがある") + "。確かめたのは数値のつじつまであり、見積りそのものの妥当性ではない。"].join("\n");
    return { md: md, tex: tex };
  }

  /* ───────────── 成果物 ───────────── */
  // Mostik の成果物に、検算・再計算のプログラム・証明書を加える。appSource と opts.checkScript は Mostik と同じ
  function deliverables(meeting, appSource, opts) {
    var d = K.deliverables(meeting, appSource); if (!d) return null;
    var files = d.files, rep = crossCheck(meeting, files["index.html"], opts && opts.checkScript), sec = paperSection(rep);
    files["paper/paper.md"] += "\n" + sec.md;
    files["paper/paper.tex"] = files["paper/paper.tex"].replace("\\end{document}", function () { return sec.tex + "\n\\end{document}"; });
    files["audit/audit.md"] = auditMd(rep);
    files["audit/estimate.bada"] = rep.claude.src;
    var paperSeal = sealText(files["paper/paper.md"]), hashes = {};
    Object.keys(files).sort().forEach(function (n) { hashes[n] = E.hex(E.sha256(files[n])); });
    var cert = sealCert({ issuer: "BadaMostik " + VERSION + " (Mostik + BadaGPT + BadaClaude)", kit: d.name, agenda: rep.plan.agenda,
      verdict: rep.ok ? "consistent" : "inconsistent", checks: rep.checks.map(function (c) { return { id: c.id, title: c.title, ok: c.ok }; }),
      recomputed_in_bada: rep.claude.ok ? rep.claude.values : null, three_way_agreement: rep.agree,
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
    return "検算 (BadaGPT・BadaClaude): " + (v.verdict === "consistent" ? "一致" : "不一致あり — audit/audit.md を確認") + "。封印を確認 (BadaGPT: 証明書 / BadaClaude: 論文、鍵指紋 " + v.fingerprint + ")。";
  }
  // 成果物の保存ボタンに足すもの: [表示名, ファイル名, 中身, 種類]
  function downloads(d) {
    var f = d && d.files || {}, out = [];
    if (f["audit/audit.md"]) out.push(["検算の報告 (Markdown)", d.name + "-audit.md", f["audit/audit.md"], "text/markdown;charset=utf-8"]);
    if (f["audit/estimate.bada"]) out.push(["再計算 (Bada)", d.name + "-estimate.bada", f["audit/estimate.bada"], "text/plain;charset=utf-8"]);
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
    return [summary(rep), ""].concat(rep.checks.map(function (c) { return (c.ok ? "○ " : "× ") + c.id + " " + c.title + ": " + c.detail; }), ["", "BadaClaude が実行した Bada のプログラム:", rep.claude.src]).join("\n");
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
      { id: "mostik", name: "Mostik (橋)", description: "BadaGPT と BadaClaude の接続。決定の発言に検算の結果を注記し、議事録に 1 節を加える。/mostik で状態を表示",
        onCommand: function (args, ctx) {
          var docs; try { docs = brain ? brain.docs : null; } catch (e) { docs = null; }
          var rep = crossCheck(shim(ctx));
          return ["BadaMostik " + VERSION + " — Mostik (橋) につないだエンジン", "  ● BadaGPT — 検証役: 厳密な有理数の検算、証明書の封印 (命令 /gpt)",
            "  ● BadaClaude — 計算と照合の役: Bada での再計算、論文の封印の確認、相談 (命令 /claude)。頭脳は" + (docs ? "起動済み (文書 " + docs + " 件)" : "まだ起動していません (初めての /claude で起動します)"),
            "", rep ? "この会議の検算: " + summary(rep) : "この会議は、まだ決定していません。"].join("\n");
        },
        onMessage: function (m, ctx) { if (m.kind !== "decide") return null; var rep = crossCheck(shim(ctx)); return rep ? summary(rep) : null; },
        onMinutes: function (ctx) {
          var rep = crossCheck(shim(ctx)); if (!rep) return null;
          return [summary(rep), "", "| 番号 | 項目 | 結果 |", "|:--|:--|:--|"].concat(rep.checks.map(function (c) { return "| " + c.id + " | " + c.title + " | " + (c.ok ? "○ 一致" : "× 不一致") + " |"; })).join("\n");
        } }
    ];
  }

  global.BadaMostikLink = { VERSION: VERSION, BRAID: BRAID, frac: frac, show: show, roundsTo: roundsTo, inputs: inputs, gptAudit: gptAudit, estimateBada: estimateBada, claudeRecompute: claudeRecompute,
    sealText: sealText, sealCert: sealCert, claudeCheckSeal: claudeCheckSeal, crossCheck: crossCheck, summary: summary, auditMd: auditMd, deliverables: deliverables, verifyKit: verifyKit, kitNote: kitNote,
    downloads: downloads, askGpt: askGpt, askClaude: askClaude, bootClaude: bootClaude, plugins: plugins };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BadaMostikLink;
})(typeof window !== "undefined" ? window : globalThis);
