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
  var BadaLang = req("BadaMostikBadaLang", "./badalang.js"), Prover = req("BadaMostikProver", "./prover.js"), NN = req("BadaMostikNN", "./nn.js"), Lang = req("BadaMostikLang", "./lang.js");
  var Galois = req("BadaMostikGalois", "./galois.js"), Telepathy = req("BadaMostikTelepathy", "./telepathy.js"), Telegraph = req("BadaTelegraph", "../../bada_meeting/src/telegraph.js");
  var Kinds = req("BadaMostikKinds", "./kinds.js"), Pk = req("BadaMostikPackager", "./packager.js"), Pdf = req("BadaMostikPdf", "./pdf.js"), Council = req("BadaMostikCouncil", "./council.js"), Tech = req("BadaMostikTechniques", "./techniques.js"), Evolve = req("BadaMostikEvolve", "./evolve.js"), Agent = req("BadaMostikAgent", "./agent.js"), Quantum = req("BadaMostikQuantum", "./quantum.js"), Vision = req("BadaMostikVision", "./vision.js"), Penrose = req("BadaMostikPenrose", "./penrose.js"), Yamaguchi = req("BadaMostikYamaguchi", "./yamaguchi.js"), Studio = req("BadaMostikStudio", "./studio.js"), Family = req("BadaMostikFamily", "./family.js"), Company = req("BadaMostikCompany", "./company.js");
  var VERSION = "2.34.0", BRAID = [1, 1, 1];
  var claudeNN = { texts: [], chat: null };   // /claude 拡張: BadaClaude の答えを、Bada::NN が覚える (アプリを閉じるまで)
  var langFiles = {};   // /yamaguchi アプリ・言語 の write_file の行き先 (ディスクには書かない。アプリを閉じるまで)
  var nnChat = null;   // /yamaguchi 神経学習 で覚えた網 (アプリを閉じるまで)
  // 利用者の 2 つのリポジトリ (Bada・tuplenetwork) の目録。場所・表題・説明の 1 行だけ (tools/make-catalog.js が作る)
  var CATALOG = global.BADA_REPO_CATALOG || (typeof require === "function" && typeof module !== "undefined" && module.exports ? require("../vendor/repo_catalog.json") : { items: [], made_from: {} });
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
  /* アプリの説明文を、擬似量子のプログラム src/describe.bada で作る。
   * プログラムは、Bada QuantOS の擬似量子カーネル (bada_quantos の qkInterpret。変更なし) で実行する。
   * カーネルは文字を扱えないので、カーネルが決めるのは、基底の順番 (= 文の順番) と、文に入る数。文そのものは、プログラムの「#文」の行にある
   * → { ok, text, sentences: [{ket, text, values}], program (let を足したもの), source, output, check: {visited, distinct, closed, superposed, amplitude}, error } */
  function describeSource() {
    if (global.BADA_MOSTIK_DESCRIBE) return global.BADA_MOSTIK_DESCRIBE;
    if (typeof require === "undefined") throw new Error("説明文のプログラムが同梱されていません");
    return require("fs").readFileSync(require("path").join(__dirname, "describe.bada"), "utf8");
  }
  function appDescription(vars) {
    var src = describeSource(), table = {}, v = VERSION.split(".").map(Number), nb = CATALOG.items.filter(function (x) { return x.repo === "Bada"; }).length;
    src.replace(/^#文 (\|[01]+⟩) (.+)$/gm, function (_, ket, s) { table[ket] = s; return ""; });
    var given = { v1: v[0], v2: v[1], v3: v[2], plugins: plugins().length, kinds: Kinds.LIST.length, roles: Company.roles().length, bada: nb, tuple: CATALOG.items.length - nb, samples: Vision.samples().length, glyphs: Studio.GLYPHS.length, equations: Yamaguchi.EQUATIONS.length, theories: Yamaguchi.THEORIES.length, problems: Yamaguchi.PROBLEMS.length, geometries: Yamaguchi.GEOMETRIES.length, kernel_qubits: 8, grover_qubits: Quantum.MAX_QUBITS };
    Object.keys(vars || {}).forEach(function (k) { given[k] = vars[k]; });
    var program = Object.keys(given).map(function (k) { return "let " + k + " = " + Number(given[k]); }).join("\n") + "\n" + src, output = Family.quantos(program), lines = String(output).split("\n");
    var res = { ok: false, text: "", sentences: [], program: program, source: src, output: output, values: given, check: { visited: 0, distinct: 0, closed: false, superposed: 0, amplitude: null } }, pend = [], seen = {}, i = 0;
    var bad = lines.filter(function (l) { return /^!! /.test(l); })[0]; if (bad) { res.error = bad.slice(3); return res; }
    while (i < lines.length) {
      var mp = lines[i].match(/^print → (.+)$/), kets = [];
      if (mp) { pend.push(mp[1]); i++; continue; }
      while (i < lines.length && /^  \|[01]+⟩ /.test(lines[i])) { kets.push(lines[i].trim().split(" ")); i++; }
      if (!kets.length) { i++; continue; }
      if (kets.length > 1) { res.check.superposed = kets.length; res.check.amplitude = kets.every(function (k) { return k[1] === kets[0][1]; }) ? kets[0][1] : null; continue; }
      var ket = kets[0][0];
      if (seen[ket]) { res.check.closed = ket === res.sentences[0].ket && res.sentences.length === Object.keys(table).length; continue; }
      seen[ket] = true; if (table[ket] == null) { res.error = "基底 " + ket + " に、文が割り当てられていません"; return res; }
      var vals = pend, k2 = 0, need = (table[ket].match(/\{\}/g) || []).length; pend = [];
      if (need !== vals.length) { res.error = "基底 " + ket + " の文は、数が " + need + " 個要りますが、print は " + vals.length + " 個でした"; return res; }
      res.sentences.push({ ket: ket, text: table[ket].replace(/\{\}/g, function () { return vals[k2++]; }), values: vals });
    }
    res.check.visited = res.sentences.length; res.check.distinct = Object.keys(seen).length;
    res.text = res.sentences.map(function (s) { return s.text; }).join("\n");
    res.ok = res.check.visited === Object.keys(table).length && res.check.closed && res.check.superposed === Object.keys(table).length && res.check.amplitude != null;
    return res;
  }
  /* Bada Telepathy の合奏版: 文 → (Bada 言語の分岐のプログラム → 擬似量子カーネル) → 4 つのパートの数 → (Bada Telegraph の方式で、4 パート同時に送る → 取り出す) → 文
   * → { ok, text, code (Telepathy.encode の結果), air (Telepathy.transmit の結果), heard (Telepathy.receive の結果), back (戻した文), error } */
  function telepathySend(text) {
    var code = Telepathy.encode(text, Family.quantos), r = { ok: false, text: String(text), code: code };
    if (!code.ok) { r.error = code.error || "カーネルの答えが、文字コードと合いません"; return r; }
    r.air = Telepathy.transmit(code.parts, Telegraph); r.heard = Telepathy.receive(r.air.signal, Telegraph);
    if (!r.heard.ok) { r.error = "受け取れませんでした: " + r.heard.errors.filter(Boolean)[0]; return r; }
    var d = Telepathy.decode(r.heard.parts[0].map(function (_, i) { return [0, 1, 2, 3].map(function (p) { return r.heard.parts[p][i]; }).join(""); }).join(" "));
    r.decode = d; r.back = d.text; r.ok = d.ok && d.text === r.text; if (!r.ok) r.error = d.error || "戻した文が、元の文と違います"; return r;
  }
  var TELEPATHY_NOTE = "(思考や脳波を読むものではありません。文字コードを 2 ビットずつに分けて、4 つのパートに並べ直したもので、暗号でも圧縮でもありません。数の列があれば、誰でも元の文に戻せます。同時に送る信号は、このアプリの中で計算して、その場で取り出しています。スピーカーで鳴らしたり、マイクで聞いたりは、していません。4 つを重ねた和音は、元の Bada Telegraph の受信機では読めません (読めるのは、第 1 パートだけを送ったとき)。「オーケストラ版」「4 クオート」という名前の仕組みは、あなたのリポジトリには見つからなかったので、この形に決めました。)";
  function telepathyText(text, mode) {
    if (mode === "decode") { var d = Telepathy.decode(text); return d.ok ? ["戻した文: " + d.text, "  (" + d.bytes.length + " バイト。4 つのパートの数から、Bada 言語のプログラム note(a, b, c, d) で、バイトの値に戻しました。)"].concat(Telepathy.score(d)).join("\n") : "戻せません: " + d.error; }
    var r = telepathySend(text), c = r.code, a = r.air;
    if (mode === "program") return c.program ? c.program + "\n// (このあと、say で出た命令を、Bada QuantOS の擬似量子カーネルが実行します。)" : "プログラムを作れません: " + c.error;
    if (!c.ok) return "符号化できません: " + r.error;
    var f = Telepathy.FREQ.map(function (q, p) { return "第 " + (p + 1) + " パート " + q.space + " / " + q.mark + " Hz"; }).join("、");
    return ["文: " + r.text + "   (UTF-8 で " + c.bytes.length + " バイト)", "",
      "1. 符号化 (Bada Telepathy 合奏版): Bada 言語のプログラムが、分岐 -< … >- を " + c.branches + " 回たどり、そのうち " + c.taken + " 回で X ゲートを出した。擬似量子カーネルが、8 量子ビットの基底を " + c.kets.length + " 個答えた → 文字コードと" + (c.ok ? "合っている" : "合っていない"),
      "   4 つのパート (1 パート = 量子ビット 2 個 = 0〜3 の数):"].concat(Telepathy.score(c).map(function (l) { return " " + l; }), [
      "   思念波 (数の列): " + c.wave, "",
      "2. 同時に送る (Bada Telegraph の方式。100 ボー): " + f,
      "   4 つのパートを足し合わせた和音 " + a.slots + " 区間 (1 区間 10 ms)。和音の並び (16 進。はじめの 48 区間): " + a.chords.slice(0, 48) + (a.slots > 48 ? "…" : ""),
      "   かかる時間: 同時に送ると " + a.seconds.toFixed(2) + " 秒。文をそのまま 1 本で送ると " + a.serialSeconds.toFixed(2) + " 秒 → " + (a.seconds < a.serialSeconds ? "同時のほうが " + (a.serialSeconds / a.seconds).toFixed(2) + " 倍速い" : "この長さでは、同時にしても速くならない (パートごとに、数の個数 2 バイトが付くため)"),
      "   取り出す: 周波数ごとの強さで、4 つのパートを別々に読んだ → " + (r.heard && r.heard.ok ? "4 つとも、和の検査に通った" : "失敗 (" + r.error + ")"), "",
      "3. 戻した文: " + (r.back != null ? r.back : "(戻せない)") + " → " + (r.ok ? "元の文と同じ" : "元の文と違う"), "",
      "(/telepathy プログラム <文> で、分岐のプログラムを、/telepathy 復号 <数の列> で、数から文に戻すところを見られます。)", TELEPATHY_NOTE]).join("\n");
  }
  /* Bada 版の PenroseStudio: bada_ruby の、Bada 言語で書いたライブラリ (bada/lib/engines.bada・core.bada・manifold.bada) と、アプリ本体 (bada/app/unknown_engine.bada) を、
   * 原本のまま読んで、BadaMostik の Bada 言語の処理系 (badalang.js) で実行する。ネイティブの部品は、JavaScript に移したものをつなぐ:
   *   Penrose.compute → penrose.js   Manifold・Entropy・Special → yamaguchi.js   Info.render → yamaguchi.js の情報生成エンジン (種は決めておく。原本は、毎回違う乱数)
   *   Prover (命題を想像して証明)・Basal (大脳基底核の回路。種は、原本と同じ 42) → prover.js
   * → { ok, out: [行], program, imported, libraries, steps, unported: [呼ばれた、移していない部品], error } */
  var BADA_FILES = { "lib/core.bada": "bada_core", "lib/manifold.bada": "bada_manifold", "lib/engines.bada": "bada_engines", "app/unknown_engine.bada": "bada_app" };
  function badaSource(path) { return BADA_FILES[path] ? Yamaguchi.source(BADA_FILES[path]) : null; }
  function badaRun(program, opts) {
    opts = opts || {}; var unported = [], seed = opts.seed == null ? 1 : opts.seed, r = { ok: false, out: [], program: String(program), unported: unported };
    function xlx(x) { return x <= 0 ? 0 : x * Math.log(x); }
    function missing(name) { return function () { if (unported.indexOf(name) < 0) unported.push(name); return "(BadaMostik には、まだ移していない部品です: " + name + ")"; }; }
    var modules = {
      Penrose: { compute: function (d) { return Penrose.evaluate(Penrose.parse(String(d), {})).einsum; } },
      Manifold: { xi: function (t) { return Yamaguchi.invariant(String(t)).invariant; }, entropy: function (t) { return Yamaguchi.entropy(String(t)); }, perelman: function (t) { return Yamaguchi.invariant(String(t)).manifold_integral; } },
      Entropy: { of: function (t) { return Yamaguchi.entropy(String(t)); } },
      Special: { gamma: function (x) { return Yamaguchi.gamma(x); }, beta: function (p, q) { return Yamaguchi.beta(p, q); }, zeta_gauge: function (p, q, x) { var lx = Math.log(x); return Math.abs(lx) < 1e-15 ? Infinity : Yamaguchi.beta(p, q) / lx; } },
      Info: { render: function (q) { return Yamaguchi.infoRender(String(q), { seed: seed }); } },
      Prover: { render: function (q, n) { return Prover.render(String(q), n == null ? 5 : Math.trunc(n)); }, count: function (q, n) { return Prover.imagine(String(q), n == null ? 5 : Math.trunc(n)).length; } },
      Basal: { deliberate: function (q, n) { return Prover.deliberateRender(String(q), { seed: 42, count: n == null ? 5 : Math.trunc(n) }); }, select: function () { return Prover.select([].slice.call(arguments)); } }
    };
    try { var x = BadaLang.run(r.program, { load: badaSource, modules: modules, natives: { right_act: function (a, b) { return Math.exp(-xlx(Math.abs(Number(b)) + 1e-6)); } }, maxSteps: opts.maxSteps }); r.out = x.out; r.imported = x.imported; r.libraries = x.libraries; r.steps = x.steps; r.ok = true; }
    catch (e) { r.error = e.message; }
    return r;
  }
  // 原本のアプリ本体から、def 名() … end を、そのまま取り出す
  function badaDef(name) { var m = Yamaguchi.source("bada_app").match(new RegExp("^def " + name + "\\([^)]*\\)\\n[\\s\\S]*?^end$", "m")); return m ? m[0] : ""; }
  var BADA_IMPORTS = 'import "lib/core.bada"\nimport "lib/manifold.bada"\nimport "lib/engines.bada"\n';
  function badaPenroseText(arg) {
    var t = String(arg || "").trim(), NOTE = "(bada_ruby の、Bada 言語で書いた PenroseStudio — bada/lib/engines.bada の Engines.penrose と、bada/app/unknown_engine.bada — を、原本のまま読んで、BadaMostik の中の Bada 言語の処理系で実行しました。処理系は、この 4 つのファイルで使う文法だけの、小さなものです。Bada 版が出すのは、添字の式までです (原本もそうです)。数値の計算・論文・プログラムは、/penrose <絵記号> A=… や /penrose 論文 … を使います。)";
    if (/^(ソース|source)$/.test(t)) return ["# ---- bada/lib/engines.bada (原本のまま) ----", Yamaguchi.source("bada_engines").trim(), "", "# ---- bada/app/unknown_engine.bada の demo_penrose (原本のまま) ----", badaDef("demo_penrose")].join("\n");
    var ma = t.match(/^(?:アプリ|app)(?:\s+種=(\d+))?(?:\s+([\s\S]+))?$/), prog, r;
    if (ma) {
      prog = ma[2] ? BADA_IMPORTS + badaDef("analyze") + "\n" + badaDef("demo_penrose") + "\nanalyze(" + JSON.stringify(ma[2]) + ")\nprint \"\"\ndemo_penrose()" : Yamaguchi.source("bada_app");
      r = badaRun(prog, { seed: ma[1] ? Number(ma[1]) : 1 }); if (!r.ok) return "実行できません: " + r.error;
      return r.out.concat(["", "(Bada 言語のアプリ本体 bada/app/unknown_engine.bada を、原本のまま実行しました。情報生成エンジンは、種 " + (ma[1] || 1) + " で動かしています (原本は、実行のたびに違う乱数を使います)。" + (r.unported.length ? "次の部品は、BadaMostik に移していないので、その部分は出ていません: " + r.unported.join("、") + "。" : "") + ")", NOTE]).join("\n");
    }
    prog = t ? BADA_IMPORTS + "print Core.rule(\"ペンローズ絵記号 自動計算\")\nprint Engines.penrose(" + JSON.stringify(t.replace(/;/g, "\n")) + ")" : BADA_IMPORTS + badaDef("demo_penrose") + "\ndemo_penrose()";
    r = badaRun(prog); if (!r.ok) return "実行できません: " + r.error;
    return r.out.concat(["", "実行した Bada のプログラム:"], prog.split("\n").map(function (l) { return "  " + l; }), [NOTE]).join("\n");
  }
  var GALOIS_SAMPLE = "説明文の作成機能を、擬似量子コンピューターの言語 Bada で作り、未来を予測する超人工知能にしてください。";
  // 要求の文と、アプリの説明文で、賛否の分かれる言葉を分析する → BadaMostikGalois.analyze の結果
  function galoisAnalyze(request, description) { return Galois.analyze(request, description == null ? appDescription().text : description); }
  function appDescriptionText(mode) {
    var d = appDescription();
    if (/^(プログラム|program|source)$/.test(mode || "")) return d.source + "\n# (BadaMostik が、この上に足す行: " + Object.keys(d.values).map(function (k) { return "let " + k + " = " + d.values[k]; }).join("; ") + ")";
    if (d.error) return "説明文を作れません: " + d.error;
    return ["BadaMostik の説明文 (擬似量子のプログラム describe.bada を、Bada QuantOS の擬似量子カーネルで実行して、並べたもの):", ""].concat(d.sentences.map(function (s) { return (/^(基底|ket)$/.test(mode || "") ? s.ket + " " : "") + s.text; }), ["",
      "点検: 基底 " + d.check.visited + " 個を、1 回ずつ通った。" + (d.check.closed ? "最後に、はじめの基底に戻った。" : "はじめの基底に戻らなかった。") + "H を 4 回かけると、基底 " + d.check.superposed + " 個が、" + (d.check.amplitude != null ? "同じ振幅 " + d.check.amplitude : "違う振幅") + " で並んだ。→ " + (d.ok ? "合っている" : "合っていない"),
      "(/quantum 説明 基底 で、文ごとの基底を、/quantum 説明 プログラム で、プログラムを見られます。)",
      "(カーネルの言語は、文字を扱えません。カーネルが決めているのは、文を並べる順番と、文の中の数だけです。文そのものは、プログラムに書いてある、決まった文です。考えて書いた説明ではなく、超人工知能でもありません。普通の計算機の上の模擬で、本物の量子コンピューターの速さは出ません。)"]).join("\n");
  }
  var makerCache = null;
  function makerSource() {
    if (makerCache) return makerCache;
    if (global.BADA_MOSTIK_MAKER) return (makerCache = global.BADA_MOSTIK_MAKER);
    if (typeof require === "undefined") throw new Error("生成プログラムが同梱されていません");
    var fs = require("fs"), path = require("path"), rd = function (f) { return fs.readFileSync(path.join(__dirname, f), "utf8"); };
    var kinds = {}; Kinds.LIST.map(function (k) { return k.id; }).concat("custom").forEach(function (id) { kinds[id] = rd("kinds/" + id + ".js"); });
    return (makerCache = { bada: rd("reader.bada") + "\n" + rd("maker.bada"), js: rd("app_runtime.js"), css: rd("app_runtime.css"), kinds: kinds });
  }
  // 学習の型の見本の問題: 未知事前エンジンが命題を想像し (真偽を混ぜる)、検証器が判定したもの
  var deckCache = null;
  function sampleDeck() {
    if (deckCache) return deckCache;
    var out = [];
    U.imagine("badamostik-deck", 12).forEach(function (it) {
      var v = U.verify(it.claim);
      if (v.status === "proved") out.push({ front: "正しい? " + it.claim, back: "○ 正しい (" + v.method + ")" });
      else if (v.status === "disproved") out.push({ front: "正しい? " + it.claim, back: "× 誤り" + (v.counterexample ? " (反例: " + v.counterexample + ")" : "") });
    });
    return (deckCache = out);
  }
  function makerInterp() {
    var src = makerSource(), I = new B.Interp({ host: {}, maxSteps: 5e6, seed: 7 }), trim = function (t) { return t.replace(/\s+$/, ""); }, kjs = {};
    Object.keys(src.kinds).forEach(function (k) { kjs[k] = trim(src.kinds[k]); });
    I.global.def("APP_CSS", trim(src.css)); I.global.def("APP_JS", trim(src.js)); I.global.def("KIND_JS", kjs); I.global.def("DECK", sampleDeck());
    I.global.def("KINDS", Kinds.LIST.map(function (k) { return { id: k.id, name: k.name, keys: k.keys, domains: k.domains, does: k.does, lacks: k.lacks }; }));
    I.run(src.bada);
    return I;
  }
  // 議題と分野から、アプリの型を選ぶ (maker.bada の choose_kind を BadaClaude の処理系で実行) → {id, name, score, hits, scores} か null
  function kindOf(r) {
    var k = { id: String(r.id), name: String(r.name), score: r.score, hits: [].concat(r.hits || []), scores: String(r.scores), does: String(r.does), lacks: String(r.lacks) };
    if (k.id === "custom") { k.spec = JSON.parse(JSON.stringify(r.spec)); k.fields = String(r.fields); k.parts = String(r.parts); }
    if (k.id === "suite") { k.suite = JSON.parse(JSON.stringify(r.parts)).map(function (p) { return { id: String(p.id), name: String(p.name), hits: [].concat(p.hits || []) }; }); if (r.spec) k.spec = JSON.parse(JSON.stringify(r.spec)); }
    k.cannot = JSON.parse(JSON.stringify(r.cannot || [])); k.fallback = r.fallback === true;
    return k;
  }
  /* 思念波の会議: 要望の文章は送らず、「どの型を作るか」という意味の番号だけを送る。受けた端末が、番号から同じ議題の文を作る */
  var KIND_WORD = function (k) { return k.keys[0]; };
  // 要望の文 → 型の番号の並び (言葉から型を選べたときだけ。読み取った項目からの組み立てや、分野からの選択は [] )
  function thoughtKinds(text) {
    var k = chooseKind({ agenda: String(text), domain: "" }); if (!k || k.fallback) return [];
    var ids = k.id === "suite" ? k.suite.map(function (x) { return x.id; }) : k.hits && k.hits.length ? [k.id] : [];
    var idx = ids.map(function (id) { return Kinds.LIST.map(function (x) { return x.id; }).indexOf(id); });
    return idx.every(function (i) { return i >= 0 && Kinds.LIST[i].keys.length; }) ? idx : [];
  }
  function validKinds(a) { return Array.isArray(a) && a.length >= 1 && a.length <= 4 && a.every(function (i) { return Number.isInteger(i) && i >= 0 && i < Kinds.LIST.length && Kinds.LIST[i].keys.length; }); }
  // 型の番号の並びと、分野から作った文 (「予約のアプリを、Android 向けに…」) → 全端末で同じになる議題の文
  function kindsAgenda(idx, base) {
    var rest = String(base), i = rest.indexOf("のアプリを");
    return idx.map(function (n) { return KIND_WORD(Kinds.LIST[n]); }).join("と") + (i >= 0 ? rest.slice(i) : "のアプリを作る");
  }
  // 送る側: 要望の文を、思念波で伝わる形の文に直す。型を読み取れなければ、分野の文 (base) のまま
  function thoughtAgenda(text, base) {
    var idx = thoughtKinds(text); if (!idx.length) return { text: base, kinds: [], names: [] };
    var t = kindsAgenda(idx, base);
    if (thoughtKinds(t).join() !== idx.join() || K.agendaText(K.agendaSpec(t)).slice(K.agendaText(K.agendaSpec(t)).indexOf("のアプリを")) !== t.slice(t.indexOf("のアプリを"))) return { text: base, kinds: [], names: [] };
    return { text: t, kinds: idx, names: idx.map(function (n) { return Kinds.LIST[n].name; }) };
  }
  function wirePack(m) {
    var w = K.pack(m); if (!w || m.kind !== "agenda") return w;
    var idx = thoughtKinds(m.text); if (idx.length && kindsAgenda(idx, K.agendaText(K.agendaSpec(m.text))) === m.text) w.k = idx;
    return w;
  }
  function wireUnpack(obj, meeting) {
    var m = K.unpack(obj, meeting);
    if (m && m.kind === "agenda" && validKinds(obj.k)) m.text = kindsAgenda(obj.k, m.text);
    return m;
  }
  /* レポート・論文の投稿: 文章を読んで、作るアプリの手がかりを探し、会議の議題にする。
   * 言語モデルではない。文の意味は分からず、型の手がかりの言葉と、項目を並べた文を探すだけである */
  var REPORTS = {};
  function cleanReport(t) {
    return String(t).replace(/\r/g, "").replace(/^\s*%.*$/gm, "").replace(/\\(?:documentclass|usepackage|bibliographystyle|bibliography|label|ref|cite|input|include|includegraphics)(?:\[[^\]]*\])?\{[^}]*\}/g, " ").replace(/\\(?:title|section|subsection|subsubsection|paragraph|textbf|emph|textit|caption|author)\*?\{([^}]*)\}/g, "\n$1\n")
      .replace(/\\(?:begin|end)\{[^}]*\}/g, "\n").replace(/\\[a-zA-Z]+\*?(?:\[[^\]]*\])?/g, " ").replace(/<[^>]+>/g, " ").replace(/^\s*#{1,6}\s*/gm, "").replace(/^\s*[-*+]\s+/gm, "").replace(/[{}$*`|>]/g, " ");
  }
  var HEAD_RE = /^\s*(レポート|論文|報告書?|report|paper|プログラム|ソース|コード|program|source|code)\s*(?:[(（]([^)）\n]{0,60})[)）])?\s*[:：]/i;
  function isReport(text) { var t = String(text); return t.charAt(0) !== "/" && (HEAD_RE.test(t) || t.trim().length >= 200); }
  // 英語の手がかり (英語の論文と、プログラムの名前・コメント用)。語の先頭で照合する
  var EN = { speech: ["speech", "voice", "recogni", "dictat", "microphone", "transcri"], riemann: ["riemann", "zeta", "critical line"], mostik: ["mostik", "telepath", "acoustic modem", "without text"],
    booking: ["booking", "reserv", "appointment", "schedul", "calendar"], shop: ["shop", "cart", "checkout", "e-commerce", "ecommerce"], learn: ["quiz", "flashcard", "vocab", "lesson"],
    health: ["weight", "health", "sleep", "bmi", "workout", "calorie"], ledger: ["expense", "budget", "ledger", "income", "bookkeep"], todo: ["todo", "to-do", "task", "kanban"], habit: ["habit", "streak"],
    game: ["game", "puzzle"], board: ["chat", "messag", "forum", "bulletin"], calc: ["calculator", "fraction", "arithmetic"], notes: ["notebook", "memo", "diary", "journal"], table: ["inventory", "stock", "customer", "attendance"] };
  var EN_RE = {}; Object.keys(EN).forEach(function (k) { EN_RE[k] = new RegExp("(^|[^a-z])(" + EN[k].join("|") + ")", "i"); });
  var CODE_EXT = { py: "Python", js: "JavaScript", mjs: "JavaScript", ts: "TypeScript", jsx: "JavaScript", tsx: "TypeScript", java: "Java", kt: "Kotlin", c: "C", h: "C", cpp: "C++", cc: "C++", hpp: "C++", cs: "C#", go: "Go", rs: "Rust", rb: "Ruby", php: "PHP", swift: "Swift", m: "Objective-C", scala: "Scala",
    sh: "シェル", bash: "シェル", ps1: "PowerShell", pl: "Perl", lua: "Lua", r: "R", sql: "SQL", dart: "Dart", bada: "Bada", hs: "Haskell", ml: "OCaml", ex: "Elixir", clj: "Clojure", lisp: "Lisp", f90: "Fortran", pas: "Pascal", vb: "Visual Basic", bas: "BASIC", asm: "アセンブリ", vue: "Vue", svelte: "Svelte", css: "CSS", xml: "XML", yaml: "YAML", yml: "YAML", toml: "TOML", ini: "INI", ipynb: "Jupyter" };
  var TEXT_EXT = /^(txt|md|markdown|tex|htm|html|csv|tsv|json|rst|log|org|bib)$/;
  // 読み込んだファイル (名前とバイト列) → 発言の欄に入れる文章と、記録に出す知らせ
  var TEXT_MAX = 1000000;   // 1 つの文書から使う文字数の上限 (長い論文でも、ふつうは収まる)
  function loadReportFile(name, bytes) {
    var ext = (String(name).match(/\.([A-Za-z0-9]+)$/) || ["", ""])[1].toLowerCase(), nm = "「" + name + "」";
    if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
    var isPdf = bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
    if (ext === "pdf" || isPdf) {
      var r = Pdf.text(bytes); if (!r.ok) return { ok: false, text: "", note: nm + "を読み込めませんでした: " + r.error };
      return { ok: true, text: "レポート: 〔PDF: " + r.pages + " ページ・画像 " + r.images + " 枚・図形 " + r.shapes + " 個〕\n" + r.text.slice(0, TEXT_MAX),
        note: nm + "(PDF) から文字を取り出して、発言の欄に入れました (" + r.pages + " ページ・" + r.chars + " 文字・画像 " + r.images + " 枚・線や面の図形 " + r.shapes + " 個)。" + (r.lost ? "文字の対応表に無い文字が " + r.lost + " 個あり、取り出せませんでした。" : "") + (r.skipped ? "読めなかった部分が " + r.skipped + " か所あります。" : "") + (r.text.length > TEXT_MAX ? "長いので、先頭の " + TEXT_MAX + " 文字までを使います。" : "") + "「発言する」を押すと、議題を読み取って会議を始めます。画像の中身 (何が描かれているか) は読み取れません。段組みや表は、読む順が入れ替わることがあります。" };
    }
    if (ext === "docx") {
      var w = Pdf.docx(bytes); if (!w.ok) return { ok: false, text: "", note: nm + "を読み込めませんでした: " + w.error };
      return { ok: true, text: "レポート: 〔Word: 画像 " + w.images + " 枚・数式 " + w.formulas + " 個〕\n" + w.text.slice(0, TEXT_MAX), note: nm + "(Word) から文字を取り出して、発言の欄に入れました (" + w.chars + " 文字・画像 " + w.images + " 枚・数式 " + w.formulas + " 個)。「発言する」を押すと、議題を読み取って会議を始めます。" };
    }
    if (/^(doc|xls|xlsx|ppt|pptx|odt|rtf|zip|png|jpe?g|gif|webp|bmp|mp3|mp4|wav|exe|apk)$/.test(ext)) return { ok: false, text: "", note: nm + "は読み込めません。読み込めるのは、PDF・Word (.docx)・文字のファイル (.txt .md .tex .html など)・プログラムのソースファイルです。" + (/^(png|jpe?g|gif|webp|bmp)$/.test(ext) ? "画像の中身は読み取れません。" : "") };
    var t; try { t = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch (e) { try { t = new TextDecoder("shift_jis").decode(bytes); } catch (e2) { t = new TextDecoder("utf-8").decode(bytes); } }
    if (/\u0000/.test(t.slice(0, 4000))) return { ok: false, text: "", note: nm + "は、文字のファイルではないので読み込めません。" };
    if (ext === "ipynb") { try { t = JSON.parse(t).cells.map(function (c) { return [].concat(c.source).join(""); }).join("\n"); } catch (e3) { } }
    var lang = CODE_EXT[ext], code = !!lang && !TEXT_EXT.test(ext);
    return { ok: true, text: (code ? "プログラム (" + lang + "・" + name + "): \n" : HEAD_RE.test(t) ? "" : "レポート: ") + t.slice(0, TEXT_MAX), note: nm + (code ? "(" + lang + " のプログラム) " : "") + "を発言の欄に読み込みました (" + t.length + " 文字)。「発言する」を押すと、" + (code ? "名前・コメント・文字列にある言葉から" : "レポートから") + "議題を読み取って会議を始めます。" };
  }
  // 数式・図・グラフ・表を探す (もとの文章 src から)
  function reportExtras(src) {
    var x = { formulas: [], figures: [], tables: [], images: 0, shapes: 0, graph: false }, m, re, seen = {}, s2 = src;
    var meta = /〔(?:PDF|Word): ([^〕]*)〕/.exec(src); if (meta) { x.images = +(/画像 (\d+)/.exec(meta[1]) || [0, 0])[1]; x.shapes = +(/図形 (\d+)/.exec(meta[1]) || [0, 0])[1]; x.wordMath = +(/数式 (\d+)/.exec(meta[1]) || [0, 0])[1]; }
    var addF = function (f) { f = String(f).replace(/\s+/g, " ").trim(); if (f.length >= 3 && f.length <= 200 && !seen[f]) { seen[f] = 1; x.formulas.push(f); } };
    [/\$\$([\s\S]{2,300}?)\$\$/g, /\\\[([\s\S]{2,300}?)\\\]/g, /\\begin\{(?:equation|align|eqnarray|gather|multline|displaymath|math)\*?\}([\s\S]{2,500}?)\\end\{(?:equation|align|eqnarray|gather|multline|displaymath|math)\*?\}/g].forEach(function (r) { s2 = s2.replace(r, function (a, f) { addF(f); return " "; }); });
    [/\$([^$\n]{2,100})\$/g, /\\\(([^\n]{2,100}?)\\\)/g].forEach(function (r) { s2 = s2.replace(r, function (a, f) { if (/[=<>^_\\+\-*\/]/.test(f)) addF(f); return " "; }); });
    cleanReport(s2).split("\n").forEach(function (l) { l = l.trim(); if (l.length <= 80 && /[=＝≒≈≤≥]/.test(l) && /[+\-×÷*\/^√∑∫∏]|\d\s*[=＝]|[=＝]\s*\d/.test(l) && !/[。、]$/.test(l) && !/^\s*(var|let|const|if|for|while|return|import|def|class)\b/.test(l) && !/[;{}]\s*$/.test(l)) addF(l); });
    (s2.match(/[^\n。]{0,30}[∑∫∏√∞≠∂∇][^\n。]{0,30}/g) || []).slice(0, 20).forEach(addF);
    re = /(図|Fig\.|Figure|Fig|グラフ|チャート)\s*([0-9０-９]+)\s*[.:：]?\s*([^\n。]{0,50})/gi; var fseen = {}, s3 = src.replace(/!\[[^\]]*\]\([^)]*\)|<img\b[^>]*>|\\includegraphics(?:\[[^\]]*\])?\{[^}]*\}/gi, " ");
    while ((m = re.exec(s3))) { var key = m[1].toLowerCase().replace(/^fig.*/, "図") + m[2]; if (!fseen[key] || m[3].trim().length > fseen[key].length) fseen[key] = (m[1] + " " + m[2] + " " + m[3].trim()).trim(); }
    x.figures = Object.keys(fseen).map(function (k) { return fseen[k]; });
    re = /!\[([^\]]*)\]\([^)]*\)|<img\b[^>]*?(?:alt="([^"]*)")?[^>]*>|\\includegraphics(?:\[[^\]]*\])?\{([^}]*)\}|\\begin\{(?:tikzpicture|figure)\*?\}/gi; var nimg = 0;
    while ((m = re.exec(src))) { nimg++; var cap = (m[1] || m[2] || "").trim(); if (cap && x.figures.length < 12) x.figures.push(cap); }
    x.nfigures = Math.max(x.figures.length, nimg, x.images);
    // 表: Markdown (| A | B | の次に |---|)、LaTeX (tabular の最初の行)、HTML (<th>)、Word (A | B |)
    var okCols = function (c) { c = c.map(function (v) { return v.replace(/\\(?:textbf|hline|toprule|midrule)\b|[{}*`]/g, "").trim(); }).filter(Boolean); return c.length >= 2 && c.length <= 8 && c.every(function (v) { return v.length <= 12 && !/^[\d.,%\-]+$/.test(v); }) ? c : null; };
    var lines = src.split("\n"), i, c;
    for (i = 0; i + 1 < lines.length; i++) if (/\|/.test(lines[i]) && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1]) && (c = okCols(lines[i].replace(/^\s*\||\|\s*$/g, "").split("|")))) x.tables.push(c);
    re = /\\begin\{tabular[x*]?\}(?:\{[^}]*\})+\s*(?:\\(?:hline|toprule)\s*)*([^\\\n]*(?:\\textbf\{[^}]*\}[^\\\n]*)*)\\\\/g; while ((m = re.exec(src))) if ((c = okCols(m[1].split("&")))) x.tables.push(c);
    re = /<tr[^>]*>((?:\s*<th[^>]*>[\s\S]*?<\/th>)+)\s*<\/tr>/gi; while ((m = re.exec(src))) if ((c = okCols(m[1].split(/<\/th>/i).map(function (v) { return v.replace(/<[^>]+>/g, ""); })))) x.tables.push(c);
    if (!x.tables.length && meta) for (i = 0; i < lines.length; i++) if ((lines[i].match(/ \| /g) || []).length >= 1 && /\|\s*$/.test(lines[i]) && (c = okCols(lines[i].split("|")))) { x.tables.push(c); break; }
    // PDF: 同じ行に離れて並んだ言葉 (タブで区切って取り出したもの) が、次の行と同じ数だけあれば、表の見出しとみなす
    if (!x.tables.length && meta) for (i = 0; i + 1 < lines.length; i++) if (/\t/.test(lines[i]) && lines[i].split("\t").length === lines[i + 1].split("\t").length && (c = okCols(lines[i].split("\t")))) { x.tables.push(c); break; }
    x.graph = /グラフ|チャート|推移|折れ線|棒グラフ|散布図|ヒストグラム|\b(plot|graph|chart|histogram)s?\b/i.test(x.figures.join(" ")) || /グラフ|折れ線|散布図|ヒストグラム/.test(src);
    return x;
  }
  function extrasLine(x) {
    var p = [];
    if (x.formulas.length || x.wordMath) p.push("数式 " + Math.max(x.formulas.length, x.wordMath || 0) + " 個" + (x.formulas.length ? " (例: " + x.formulas.slice(0, 2).map(function (f) { return f.length > 40 ? f.slice(0, 40) + "…" : f; }).join(" / ") + ")" : ""));
    if (x.nfigures) p.push("図・画像 " + x.nfigures + " 個" + (x.figures.length ? " (" + x.figures.slice(0, 2).map(function (f) { return "「" + (f.length > 30 ? f.slice(0, 30) + "…" : f) + "」"; }).join("") + ")" : ""));
    if (x.shapes) p.push("線や面の図形 " + x.shapes + " 個");
    if (x.tables.length) p.push("表 " + x.tables.length + " 個 (見出し: " + x.tables[0].join("、") + ")");
    return p.join("・");
  }
  var WANT_A = /アプリ|ソフト|ツール|システム|プログラム/, WANT_B = /作|開発|実装|提案|構築|設計|必要|欲し|ほし|求め|目指|目的|実現/;
  var FIELD_RE = /項目[:：は]|入力項目|記録するのは|を(記録|入力|登録|管理|保存|追加|メモ)/;
  function readReport(raw) {
    var hm = HEAD_RE.exec(String(raw)), code = !!hm && /プログラム|ソース|コード|program|source|code/i.test(hm[1]), src = String(raw).replace(HEAD_RE, ""), extras = reportExtras(src);
    src = src.replace(/〔(?:PDF|Word): [^〕]*〕\n?/, "");
    var tm = src.match(/\\title\{([^}]*)\}/), text = cleanReport(src.replace(/\\zeta\b/g, "ζ"));
    if (code) text = text.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_.]/g, " ");
    var lines = text.split("\n").map(function (l) { return l.trim(); }).filter(Boolean), title = code ? (hm[2] || "プログラム") : (tm ? tm[1] : lines[0] || "").split(/[。．]/)[0].trim().slice(0, 60);
    var sents = text.split(/[。．\n!?！？]+/).map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(function (x) { return x.length >= 4; });
    var wants = code ? [] : sents.filter(function (x) { return WANT_A.test(x) && WANT_B.test(x) || /\b(app|application|software|tool|system|program)s?\b/i.test(x) && /\b(develop|build|propos|implement|creat|design|need|aim)/i.test(x); });
    var out = { ok: false, title: title, chars: src.trim().length, sentences: sents.length, wants: wants.length, hints: [], spec: null, extras: extras, code: code, agenda: "", kind: null, cannot: [], how: "", sha256: E.hex(E.sha256(src)), text: src.slice(0, TEXT_MAX) };
    var tally = function (list) {
      return Kinds.LIST.filter(function (k) { return k.keys.length; }).map(function (k) {
        var hit = function (x) { return k.keys.some(function (w) { return x.indexOf(w) >= 0; }) || !!EN_RE[k.id] && EN_RE[k.id].test(x); }, q = list.filter(hit), first = list.findIndex(hit);
        return { id: k.id, name: k.name, word: k.keys[0], count: q.length + (hit(title) ? 3 : 0), first: first < 0 ? 1e9 : first, quotes: q.slice(0, 2).map(function (x) { return x.length > 70 ? x.slice(0, 70) + "…" : x; }) };
      }).filter(function (h) { return h.count > 0; });
    };
    var pick = wants.length ? tally(wants) : [], fromWants = pick.length > 0, top;
    var whole = !fromWants;
    if (!fromWants) { pick = tally(sents); top = Math.max.apply(null, pick.map(function (h) { return h.count; }).concat(0)); pick = pick.filter(function (h) { return h.count >= Math.max(2, 0.4 * top); }); }
    else { top = Math.max.apply(null, pick.map(function (h) { return h.count; })); pick = pick.filter(function (h) { return h.count >= 0.34 * top; }); }
    pick.sort(function (a, b) { return b.count - a.count || a.first - b.first; }); pick = pick.slice(0, fromWants ? 4 : 3).sort(function (a, b) { return a.first - b.first; });
    // 項目を並べた文 (「A、B、C を記録する」「項目: A、B」) があれば、説明のとおりに組み立てる候補にする
    var cands = sents.filter(function (x) { return FIELD_RE.test(x) && /[、,・]/.test(x); }).slice(0, 6), i, lead = (wants[0] || title || "記録アプリ").replace(/^(そこで|また|さらに|そのため|よって|したがって|本稿では|本報告では|本論文では|私たちは|我々は)[、,]?\s*/, "").slice(0, 40);
    for (i = 0; i < cands.length && !out.spec; i++) {
      var nx = sents[sents.indexOf(cands[i]) + 1] || "", ag = lead.split(/の?アプリ|ツール/)[0].split("を")[0].slice(0, 14) + "アプリ。" + cands[i] + (nx.length <= 60 && /合計|平均|グラフ|月ごと|月別|期限|ランキング|順位|最大|最小|タイマー|抽選/.test(nx) ? "。" + nx : ""), kc = chooseKind({ agenda: ag, domain: "" });
      if (kc && kc.id === "custom") out.spec = { agenda: ag + (extras.graph && !/グラフ/.test(ag) ? "。グラフも見たい" : ""), sentence: cands[i], kind: kc };
    }
    // 表の見出しがあれば、それを項目にする
    if (!out.spec && extras.tables.length && !code) {
      var tg = lead.split(/の?アプリ|ツール/)[0].split(/を|と|について|に関する|における|の関係/)[0].slice(0, 14) + "アプリ。項目: " + extras.tables[0].join("、") + (extras.graph ? "。グラフも見たい" : ""), kt = chooseKind({ agenda: tg, domain: "" });
      if (kt && kt.id === "custom") out.spec = { agenda: tg, sentence: "表の見出し: " + extras.tables[0].join("、"), kind: kt, table: true };
    }
    if (whole && out.spec) pick = [];                    // 項目を並べた文や表があれば、全体に散らばった言葉よりも優先する
    var byFormula = !pick.length && !out.spec && extras.formulas.length > 0;
    if (byFormula) pick = [{ id: "calc", name: "電卓", word: "電卓", count: extras.formulas.length, first: 0, quotes: extras.formulas.slice(0, 2) }];
    if (pick.length) {
      var base = K.agendaText(K.agendaSpec(text.slice(0, 6000))), j = base.indexOf("のアプリを");
      out.hints = pick; out.agenda = pick.map(function (h) { return h.word; }).join("と") + (j >= 0 ? base.slice(j) : "のアプリを作る");
      out.how = byFormula ? "数式から (ほかの手がかりが無いので、式を計算する電卓にする)" : fromWants ? "アプリを作る・提案すると書かれた文 (" + wants.length + " 文) にある言葉から" : code ? "プログラムの名前・コメント・文字列に繰り返し出てくる言葉から" : "レポート全体で繰り返し出てくる言葉から";
    } else if (out.spec) { out.agenda = out.spec.agenda; out.how = out.spec.table ? "表の見出しから" : "項目を並べた文から"; }
    if (out.agenda) { out.kind = chooseKind({ agenda: out.agenda, domain: "" }); out.ok = !!out.kind && !out.kind.fallback; }
    try { var I = makerInterp(); out.cannot = JSON.parse(JSON.stringify(I.call(I.global.get("cannot_of"), [text.slice(0, 20000)]))); } catch (e) { out.cannot = []; }
    return out;
  }
  function reportNote(r) {
    var L = [(r.code ? "プログラムを読みました: 「" : "レポートを読みました: 「") + r.title + "」 (" + r.chars + " 文字・" + r.sentences + (r.code ? " 行)" : " 文)")], ex = extrasLine(r.extras);
    if (ex) L.push("数式・図・表: " + ex + (r.extras.graph && r.spec ? "。グラフがあるので、グラフの機能を付けます" : "") + "。図や画像の中身 (何が描かれているか) は読み取れません。");
    if (r.fromRefs) L.shift();
    if (!r.ok) return L.concat(["⚠ このレポートから、作るアプリの手がかりを読み取れませんでした。会議は始めません。"], r.cannot.length ? ["  レポートに出てくるが、作れないもの: " + r.cannot.map(function (c) { return "「" + c.word + "」(" + c.why + ")"; }).join("、")] : [], [ "  読み取れるのは、型の手がかりの言葉 (/mostik 型 で一覧) と、項目を並べた文 (「A、B、C を記録する」「項目: A、B」) です。",
      "  レポートに「〜のアプリを作る」「〜を記録する」のような文を足すか、作りたいアプリを短い文で議題にしてください。"]).join("\n");
    if (r.hints.length) { L.push("手がかり (" + r.how + "):"); r.hints.forEach(function (h) { L.push("  ● " + h.name + " — " + h.count + " 点" + (h.quotes.length ? "。例: 「" + h.quotes.join("」「") + "」" : "")); }); }
    else L.push("手がかり (" + r.how + "): " + (r.spec.table ? r.spec.sentence : "「" + r.spec.sentence + "」"));
    if (r.hints.length && r.spec) L.push("  (項目を並べた文もありました: 「" + r.spec.sentence + "」。説明のとおりに組み立てたいときは、この文を議題にしてください)");
    L.push("読み取った議題: 「" + r.agenda + "」", "→ 作るアプリ: " + kindLabel(r.kind));
    if (r.cannot.length) L.push("レポートに出てくるが、作れないもの: " + r.cannot.map(function (c) { return "「" + c.word + "」(" + c.why + ")"; }).join("、"));
    L.push("この議題で会議を始めます。読み取りは言葉を探すだけで、レポートの内容を理解しているわけではありません。違っていたら、作りたいアプリを短い文で議題にしてください。");
    return L.join("\n");
  }
  // 画面から: 投稿された文がレポートなら、読み取って覚えておく → {ok, agenda, note}。レポートでなければ null
  function reportOf(text) {
    if (!isReport(text)) return null;
    var r = readReport(text); if (r.ok) REPORTS[r.agenda] = r;
    return { ok: r.ok, agenda: r.agenda, note: reportNote(r), report: r };
  }
  /* 参考文献: 投稿されたファイル (PDF・Word・ソースコード・文書) は、発言の欄には入れずに、ここに保存する。
   * 会議を始めるときに手がかりとして使い、成果物の論文に「参考文献」として載せ、本文を同梱する */
  var REFS = [], REF_KEY = "badamostik:references", REF_MAX = 20, forced = null, refBox = null, refSay = null;
  var okRef = function (r) { return r && typeof r.name === "string" && typeof r.text === "string" && typeof r.sha256 === "string"; };
  function refsSave() { try { if (typeof localStorage === "undefined") return true; localStorage.setItem(REF_KEY, JSON.stringify(REFS)); return true; } catch (e) { return false; } }
  function refsLoad() { try { if (typeof localStorage !== "undefined") { var a = JSON.parse(localStorage.getItem(REF_KEY) || "[]"); if (Array.isArray(a)) REFS = a.filter(okRef).slice(0, REF_MAX); } } catch (e) { } return REFS; }
  function refList() { return REFS.map(function (r) { return { name: r.name, kind: r.kind, chars: r.chars, title: r.title, hints: r.hints.slice(), sha256: r.sha256 }; }); }
  function refClear() { REFS = []; refsSave(); refsRender(); }
  function refRemove(i) { REFS.splice(i, 1); refsSave(); refsRender(); }
  // ファイル (名前とバイト列) を参考文献に加える → {ok, note}
  function refAdd(name, bytes) {
    var f = loadReportFile(name, bytes); if (!f.ok) return { ok: false, note: f.note };
    var r = readReport(f.text), pm = /^プログラム \(([^・)]+)/.exec(f.text), kind = /^レポート: 〔PDF/.test(f.text) ? "PDF" : /^レポート: 〔Word/.test(f.text) ? "Word" : pm ? pm[1] + " のプログラム" : "文書";
    var ref = { name: String(name), kind: kind, text: f.text, chars: r.chars, sha256: r.sha256, title: r.title, hints: r.ok ? (r.hints.length ? r.hints.map(function (h) { return h.name; }) : ["項目: " + r.kind.spec.fields.map(function (x) { return x.name; }).join("、")]) : [], extras: extrasLine(r.extras) };
    REFS = REFS.filter(function (x) { return x.name !== ref.name; }); if (REFS.length >= REF_MAX) return { ok: false, note: "参考文献は " + REF_MAX + " 件までです。使わないものを削除してください。" };
    REFS.push(ref); var saved = refsSave(); refsRender();
    var ev = evolveNow();                                  // 自己進化: 提出されたレポートから、技法に結びつく言葉を覚える
    return { ok: true, ref: ref, evolved: ev, note: "「" + name + "」(" + kind + "・" + r.chars + " 文字) を、参考文献に保存しました。発言の欄には入れません。" + (ref.extras ? "\n  数式・図・表: " + ref.extras : "") +
      "\n  読み取った手がかり: " + (ref.hints.length ? ref.hints.join("、") : "なし (参考文献として論文に載せるだけになります)") +
      "\n作りたいアプリを発言の欄に書いて「発言する」を押すと、参考文献を添えて会議を始めます。何も書かずに「参考文献から議題を作って会議を始める」を押すと、参考文献から議題を読み取ります。" + (saved ? "" : "\n(この端末の保存の場所に入りきらないため、画面を開き直すと消えます)") + (ev.changed ? "\n" + Evolve.line(ev) : "") };
  }
  // 自己進化を 1 回行う (いまある参考文献をもとに)
  function evolveNow() { return Evolve.run(REFS.map(function (r) { return { name: r.name, text: bare(r.text) }; })); }
  function evolveUsed(tech) { return tech ? tech.matches.filter(function (m) { return m.learned && m.learned.length; }).map(function (m) { return { name: m.name, words: m.learned }; }) : []; }
  // 参考文献から議題を読み取る (手がかりのあるものを合わせる) → {ok, agenda, note, report}
  function refsReport() {
    var reps = REFS.map(function (x) { return readReport(x.text); }), good = reps.filter(function (r) { return r.ok; }), names = REFS.map(function (x) { return "「" + x.name + "」"; }).join("");
    if (!REFS.length) return { ok: false, agenda: "", note: "参考文献がありません。「📎 参考文献を追加」でファイルを選んでください。", label: "参考文献" };
    if (!good.length) return { ok: true, agenda: LIB_AGENDA, label: "参考文献", note: "参考文献 " + REFS.length + " 件 " + names + " から、作るアプリの型の手がかりは読み取れませんでした。参考文献の文章を使う「資料」のアプリを作ります (言葉で探す・回数を数える・文献の式に数を入れて計算する)。" };
    var r = good[0], byKind = good.filter(function (g) { return g.hints.length; });
    if (byKind.length >= 2) {
      var seen = {}, hints = []; byKind.forEach(function (g) { g.hints.forEach(function (h) { if (!seen[h.id] && hints.length < 4) { seen[h.id] = 1; hints.push(h); } }); });
      var base = byKind[0].agenda, j = base.indexOf("のアプリを"), ag = hints.map(function (h) { return h.word; }).join("と") + (j >= 0 ? base.slice(j) : "のアプリを作る"), kd = chooseKind({ agenda: ag, domain: "" });
      if (kd && !kd.fallback) r = Object.assign({}, byKind[0], { hints: hints, agenda: ag, kind: kd, how: "参考文献 " + byKind.length + " 件の手がかりを合わせて", cannot: [].concat.apply([], byKind.map(function (g) { return g.cannot; })).filter(function (c, i, a) { return a.findIndex(function (d) { return d.word === c.word; }) === i; }) });
    }
    r = Object.assign({}, r, { fromRefs: true, title: REFS.length === 1 ? r.title : "参考文献 " + REFS.length + " 件" });
    return { ok: true, agenda: r.agenda, report: r, label: "参考文献", note: "参考文献 " + REFS.length + " 件 " + names + " から、議題を読み取りました。\n" + reportNote(r) };
  }
  // 画面の「発言する」から: 貼り付けたレポート、または保存してある参考文献を、議題に生かす → null (そのまま) か {ok, agenda, note, label}
  function agendaFrom(text, kind) {
    var rp = reportOf(text); if (rp) { rp.label = "レポート"; return rp; }
    if (kind !== "agenda" || !REFS.length) return null;
    var names = REFS.map(function (x) { return "「" + x.name + "」"; }).join(""), k = chooseKind({ agenda: String(text), domain: "" });
    if (k && !k.fallback) return { ok: true, agenda: text, label: "参考文献", note: "参考文献 " + REFS.length + " 件 " + names + " を添えて、会議を始めます (議題は、書かれた要望のままです)。参考文献の文章は、アプリの「資料」の画面に入れて、言葉で探したり、式に数を入れて計算したりできるようにします。成果物の論文にも載せて同梱します。" };
    // 要望から型を読み取れない: 参考文献に、一覧の型の手がかりがあれば、その議題にする。無ければ、要望のまま「資料」のアプリにする
    var rr = refsReport(), cn = cannotOfText(text), cnote = cn.length ? "\n要望のうち、作れないもの: " + cn.map(function (x) { return "「" + x.word + "」(" + x.why + ")"; }).join("、") + "。" : "";
    if (rr.ok && rr.report && rr.report.kind && rr.report.kind.id !== "custom") { REPORTS[rr.agenda] = rr.report; REQUESTS[rr.agenda] = String(text); return { ok: true, agenda: rr.agenda, label: "参考文献", note: "書かれた要望からは、作るアプリを読み取れなかったので、参考文献から議題を読み取りました。要望にあった言葉は、「資料」の画面で探す言葉として並べます。" + cnote + "\n" + rr.note }; }
    return { ok: true, agenda: text, label: "参考文献", note: "書かれた要望からは、作るアプリの型を読み取れませんでした。参考文献 " + REFS.length + " 件 " + names + " の文章を使う「資料」のアプリを作ります (言葉で探す・回数を数える・文献の式に数を入れて計算する)。要望にあった言葉は、資料を探す言葉として並べます。要望に書かれた働きそのものは、入りません。" + cnote };
  }
  var REQUESTS = {}, LIB_AGENDA = "参考文献を探す資料集のアプリを作る";
  function cannotOfText(t) { try { var I = makerInterp(); return JSON.parse(JSON.stringify(I.call(I.global.get("cannot_of"), [String(t).slice(0, 20000)]))); } catch (e) { return []; } }
  // 「資料」の型 (kinds/library.js) の計算の部分を、ここでも使う (段落に分ける・言葉を数える)
  var LIB = null;
  function libLogic() { if (!LIB) { var m = /\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//.exec(makerSource().kinds.library); LIB = new Function(m[1] + "\nreturn LOGIC;")(); } return LIB; }
  var LIB_MAX = 300000, GENERIC = /^(アプリ|アプリケーション|ソフト|ソフトウェア|開発|作成|機能|要望|参考文献|文献|資料|資料集|論文|項目|便利|道具|週間|か月|ヶ月|向け|作り|作る|app|apps|application|make|want|with)$/i;
  // 参考文献と要望から、アプリに入れる資料を作る → {refs: [{name, kind, chars, title, passages, formulas, tables, figures, cut, kept}], focus, terms} か null
  function libraryOf(refs, agenda) {
    if (!refs || !refs.length) return null;
    var G = libLogic(), share = Math.floor(LIB_MAX / refs.length), all = [];
    var out = refs.map(function (r) {
      var body = String(r.text).replace(/^(レポート: 〔[^\n]*〕|プログラム \([^\n]*\): ?|レポート: |論文: )\n?/, ""), ps = G.split(body, 400), keep = [], n = 0, rep = readReport(r.text), ex = rep.extras || {};
      for (var i = 0; i < ps.length && n + ps[i].length <= share; i++) { keep.push(ps[i]); n += ps[i].length; }
      all = all.concat(keep);
      return { name: r.name, kind: r.kind, chars: r.chars, title: String(r.title || "").slice(0, 80), passages: keep, formulas: (ex.formulas || []).slice(0, 40), tables: (ex.tables || []).slice(0, 10), figures: (ex.figures || []).slice(0, 30), cut: keep.length < ps.length, kept: n };
    });
    var focus = G.terms(String(agenda || ""), 40).map(function (t) { return t[0]; }).filter(function (w) { return !GENERIC.test(w); }).slice(0, 8);
    return { refs: out, focus: focus, terms: G.terms(all.join("\n"), 24) };
  }
  // Claude との会議 (council.js) に渡すもの: 利用者が書いた要望と、参考文献の本文
  function requestOf(meeting) { var t = meeting && meeting.msgs && meeting.msgs[0] ? String(meeting.msgs[0].text) : ""; return REQUESTS[t] || t; }
  // 参考文献のうち、要望に関連する文 (ζ-Entropy BadaGPT の検索)。Claude との会議に渡す文章にする
  function bare(t) { return String(t || "").replace(/^レポート: /, ""); }       // 読み込みのときに付けた見出しを外す
  function refHits(meeting) {
    var hs; try { hs = Family.relevant(requestOf(meeting), refTexts().map(function (r) { return { name: r.name, text: bare(r.text) }; }), 12); } catch (e) { hs = []; }
    return hs.length ? hs.map(function (h) { return "- " + h.s + " (" + h.src + ")"; }).join("\n") : "";
  }
  function refTexts() { return REFS.map(function (r) { return { name: r.name, text: r.text }; }); }
  // 会議の発言から命題の行を取り出して、未知事前エンジンで判定する → [{claim, status, method, corrected, counter}]
  function judgeClaims(text) {
    return U.extractClaims(text).slice(0, 20).map(function (c) {
      var v; try { v = U.verify(c); } catch (e) { v = { status: "unknown", method: String(e && e.message || e) }; }
      var ce = v.counterexample, k = ce ? Object.keys(ce).filter(function (x) { return x !== "lhs" && x !== "rhs"; })[0] : "";
      return { claim: c, status: v.status, method: v.status === "unknown" ? (v.steps && v.steps[0]) || v.method || "" : v.method || "", corrected: v.corrected || "", counter: ce && k ? k + " = " + ce[k] + " で 左辺 " + ce.lhs + "・右辺 " + ce.rhs : "" };
    });
  }
  /* 予知プラグイン: 会議の判定役を差し込む口。作る前に、発言の中の式を判定する。
   * プラグイン = { id, name, description, judge(発言の文章) → [{claim, status: "proved" | "disproved" | "unknown", method, corrected, counter}] }
   * 未知事前エンジンは、最初から入っている 1 つ目のプラグイン。同じ id を足すと入れ替わる。プラグインが落ちても、会議は止めない */
  var FORESIGHT = [{ id: "prior", name: "未知事前エンジン", description: "和の公式・整除・一変数の多項式の恒等式を、厳密な有理数の計算で 証明 / 反証 / 不明 に分ける (反証した和の公式には、正しい式を付ける)", judge: judgeClaims }];
  function foresightAdd(p) {
    if (!p || !/^[a-z][a-z0-9_-]{0,30}$/.test(String(p.id || "")) || typeof p.judge !== "function") return { ok: false, error: "プラグインには、id (英小文字で始まる 31 文字まで) と judge(文章) が要ります" };
    var q = { id: p.id, name: String(p.name || p.id), description: String(p.description || ""), judge: p.judge };
    FORESIGHT = FORESIGHT.filter(function (x) { return x.id !== q.id; }).concat([q]); return { ok: true, id: q.id, count: FORESIGHT.length };
  }
  function foresightRemove(id) { var n = FORESIGHT.length; FORESIGHT = FORESIGHT.filter(function (x) { return x.id !== id; }); return n !== FORESIGHT.length; }
  function foresightList() { return FORESIGHT.map(function (x) { return { id: x.id, name: x.name, description: x.description }; }); }
  // すべての予知プラグインに発言を渡して、判定を集める (どのプラグインの判定かを by に書く)
  function foresee(text) {
    var out = [];
    FORESIGHT.forEach(function (p) {
      var rs; try { rs = p.judge(String(text || "")); } catch (e) { rs = [{ claim: "(プラグイン " + p.name + " が動きませんでした)", status: "unknown", method: String(e && e.message || e) }]; }
      (Array.isArray(rs) ? rs : []).slice(0, 20).forEach(function (r) {
        if (!r || !r.claim) return; var st = r.status === "proved" || r.status === "disproved" ? r.status : "unknown";
        out.push({ claim: String(r.claim).slice(0, 300), status: st, method: String(r.method || "").slice(0, 300), corrected: String(r.corrected || "").slice(0, 300), counter: String(r.counter || "").slice(0, 300), by: p.name });
      });
    });
    return out;
  }
  /* リポジトリの目録を探す。目録の表題と説明から言葉 (漢字 2 字以上・カタカナ 3 字以上・英数字 3 字以上) を取り出し、
   * 結合してある Omega-Gamma Agent の順位付け (重なる言葉の数 → ガンマ関数の漸化 → softmax) で並べる → [{repo, path, title, text, words, weight}] */
  var CAT_KB = null, CAT_STOP = ["アプリ", "アプリケーション", "システム", "ツール", "について", "the", "and", "for", "with", "from", "pdf", "README"];
  function catKb() {
    if (!CAT_KB) CAT_KB = (CATALOG.items || []).map(function (x) {
      var raw = (x.title + " " + x.text + " " + x.path).match(/[ァ-ヶー]{3,}|[一-龥々]{2,}|[A-Za-z][A-Za-z0-9]{2,}/g) || [], more = [];
      raw.forEach(function (w) { if (/^[一-龥々]{3,}$/.test(w)) for (var n = 2; n <= 4 && n < w.length; n++) for (var i = 0; i + n <= w.length; i++) more.push(w.slice(i, i + n)); });      // 長い漢字の語は、2〜4 字の部分でも探せるようにする
      var ws = raw.concat(more).filter(function (w, i, a) { return a.indexOf(w) === i && CAT_STOP.indexOf(w) < 0; });
      return { keys: ws, text: x.title, item: x };
    });
    return CAT_KB;
  }
  function repoSearch(query, k) {
    var q = String(query || ""); if (!q.trim()) return [];
    var seen = {}, uniq = [];
    Family.gammaRank(q, catKb(), 3).filter(function (r) { return r.overlap > 0; }).forEach(function (r) { var t = r.item.item.title; if (seen[t]) { seen[t].also++; return; } seen[t] = r; r.also = 0; uniq.push(r); });      // 同じ表題 (同じ論文が複数のフォルダーにある) は、1 つにまとめる
    return uniq.slice(0, k || 5).map(function (r) {
      var ql = q.toLowerCase(), hit = r.item.keys.filter(function (w) { return ql.indexOf(w.toLowerCase()) >= 0; }), ws = hit.filter(function (w, i) { var wl = w.toLowerCase(); return !hit.some(function (v, j) { var vl = v.toLowerCase(); return j !== i && vl !== wl && vl.indexOf(wl) >= 0; }) && hit.map(function (v) { return v.toLowerCase(); }).indexOf(wl) === i; });      // 見せるのは、いちばん長い言葉だけ
      return { repo: r.item.item.repo, path: r.item.item.path, title: r.item.item.title, text: r.item.item.text, words: ws, weight: r.weight, also: r.also };
    });
  }
  /* 擬似量子の探索: 目録の項目に番号を付け、要望と言葉が重なる項目に印を付けて、グローバーの探索を模擬する。
   * 印を付けるのは普通の言葉の照合で、模擬は普通の計算機の上の計算 (速くはならない)。模擬で得た確率は、理論の値と突き合わせる
   * → { n, N, entries, M, iterations, p, theory, agree, uniform, each, gain, top: [{repo, path, title, words, p}], kernel: {ok, checked} } */
  var KERNEL = null;
  // Bada QuantOS の擬似量子カーネルとの突き合わせ: 2 量子ビットのグローバー (印 4 通り) と、H を並べた重ね合わせ (1〜8 量子ビット) → {ok, checked, detail}
  function kernelCheck() {
    if (KERNEL) return KERNEL;
    var bad = [], n = 0, close = function (a, b) { for (var i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 6e-4) return false; return true; };      // カーネルは、小数 3 桁で表示する
    try {
      for (var t = 0; t < 4; t++) { var out = Family.quantos(Quantum.grover2Program(t)), ka = Quantum.parseKernel(out, 2), g = Quantum.grover(2, [t]); n++; if (/!!/.test(out) || Math.abs(Math.abs(ka[t]) - 1) > 6e-4 || Math.abs(g.p - 1) > 1e-9) bad.push("2 量子ビットのグローバー (印 " + t + ")"); }
      for (var q = 1; q <= 8; q++) { var names = []; for (var i = 0; i < q; i++) names.push("q" + i); var o2 = Family.quantos(["qubit " + names.join(" ")].concat(names.map(function (x) { return "H " + x; }), ["state"]).join("\n")), mine = Quantum.make(q); for (var j = 0; j < q; j++) Quantum.H(mine, j); n++; if (!close(Quantum.parseKernel(o2, q), mine.a)) bad.push("重ね合わせ (" + q + " 量子ビット)"); }
    } catch (e) { bad.push("カーネルが動かなかった: " + (e && e.message ? e.message : e)); }
    return (KERNEL = { ok: !bad.length, checked: n, detail: bad.join("、") });
  }
  function quantumSearch(query, k) {
    var kb = catKb(), q = String(query || ""), marked = []; kb.forEach(function (x, i) { if (q.trim() && Family.overlap(q, x.keys) > 0) marked.push(i); });
    var n = Math.max(1, Math.ceil(Math.log2(Math.max(2, kb.length)))), g = Quantum.grover(n, marked), top = repoSearch(q, k || 5);
    return { n: n, N: g.N, entries: kb.length, M: g.M, iterations: g.iterations, p: g.p, theory: g.theory, agree: g.agree, uniform: g.uniform, each: g.each, gain: g.uniform ? g.p / g.uniform : 0, gates: g.gates,
      top: top.map(function (h) { return { repo: h.repo, path: h.path, title: h.title, words: h.words, also: h.also, p: g.each }; }), kernel: kernelCheck() };
  }
  function pc(x) { return (x * 100).toFixed(x < 0.1 ? 2 : 1) + "%"; }
  function quantumText(query) {
    var r = quantumSearch(query, 5);
    if (!r.M) return "擬似量子の探索: 目録 " + r.entries + " 件に、「" + String(query).trim() + "」と言葉が重なるものはありません (印が無いので、探索はしません)。";
    return ["擬似量子の探索 (グローバーの算法の模擬): 「" + String(query).trim() + "」",
      "  量子ビット " + r.n + " 個 (番号 " + r.N + " 通り)・目録 " + r.entries + " 件・印の付いた項目 " + r.M + " 件・反復 " + r.iterations + " 回・ゲート " + r.gates + " 個",
      "  印の付いた項目が出る確率: " + pc(r.uniform) + " (反復の前) → " + pc(r.p) + " (反復のあと。" + (r.gain >= 1.005 ? r.gain.toFixed(1) + " 倍" : "変わらない") + ")",
      "  検算: 理論の値 sin²((2k+1)θ) = " + pc(r.theory) + " と、" + (r.agree ? "一致" : "不一致") + "。Bada QuantOS の擬似量子カーネルとの突き合わせ " + r.kernel.checked + " 件: " + (r.kernel.ok ? "すべて一致" : "不一致 (" + r.kernel.detail + ")")]
      .concat(r.top.map(function (h, i) { return "  " + (i + 1) + ". " + h.repo + "/" + h.path + " — " + h.title + (h.also ? " (同じ表題が、ほかに " + h.also + " か所)" : "") + " [重なる言葉: " + h.words.join("・") + "・1 件あたり " + pc(h.p) + "]"; }),
        ["(普通の計算機の上の模擬です。印を付けるのは普通の言葉の照合で、目録 " + r.entries + " 件を全部見ています。本物の量子コンピューターの速さは出ません。並べる順は、Omega-Gamma Agent の順位付けです。)"]).join("\n");
  }
  /* 画像の読み取り: 見本の名前か、画素 ({w, h, data} か {w, h, g}) を、形と関係の言葉に直す。目録で言葉が重なるものも添える */
  function visionRead(src) { var img = typeof src === "string" ? Vision.sample(src) : src; return img ? Vision.analyze(img) : null; }
  function visionText(src, label) {
    var r = visionRead(src); if (!r) return "「" + src + "」という見本はありません。見本: " + Vision.samples().join("・");
    var head = typeof src === "string" ? "見本「" + src + "」(" + Vision.sample(src).title + ")" : "画像" + (label ? "「" + label + "」" : ""), L = [head + " を読み取りました。", Vision.text(r)];
    if (r.ok) {
      var hs = repoSearch(r.words.join(" "), 3);
      if (hs.length) L.push("", "目録 (Bada・tuplenetwork " + CATALOG.items.length + " 件) で、読み取った言葉 (" + r.words.join("・") + ") と重なるもの:", hs.map(function (h, i) { return "  " + (i + 1) + ". " + h.repo + "/" + h.path + " — " + h.title + " [重なる言葉: " + h.words.join("・") + "]"; }).join("\n"));
      L.push("", describeText(r));
      L.push("", "(画素を数えて、決まった規則で形を決めています。物の名前を当てる画像認識ではありません。画像は、この端末の中だけで調べ、どこにも送らず、保存もしません。)");
    }
    return L.join("\n");
  }
  /* 説明文の解析: 画像から読み取った文を、PenroseStudio の図式 (名詞 = 箱、述語 = 線) にして自動計算し、Yamaguchi Generator でエントロピーと不変量を出して式を選ぶ
   * → { text, diagrams: [{drawing, legend, link, values, einsum, result}], yamaguchi: {...} } */
  function describe(r) {
    if (!r || !r.ok) return null;
    var f3 = function (v) { return Math.round(v * 1000) / 1000; }, dg = function (a, b) { return [[f3(a), 0], [0, f3(b)]]; }, box = function (o) { return dg(o.box.w / r.w, o.box.h / r.h); }, ds = [], used = {};
    function add(drawing, legend, link, values, basis) { var e = Penrose.compute(drawing, values), rnd = function (v) { return Array.isArray(v) ? v.map(rnd) : Math.round(v * 1e6) / 1e6; }; e.result = e.result == null ? null : rnd(e.result); ds.push({ drawing: drawing, legend: legend, link: link, values: values, basis: basis, einsum: e.einsum, result: e.result, notes: e.notes }); }
    if (r.kind === "graph") {
      var g = r.graph, G = dg(g.T / r.w, g.amp / r.h), gb = "A = diag(周期 ÷ 画像の幅, 振幅 ÷ 画像の高さ)";
      g.erased.forEach(function (e) { add("i-[A]-[B]-j", { A: "周期グラフ", B: "消された一部" }, "一部が消されている", { A: G, B: dg(e.columns / r.w, e.columns ? e.restorable / e.columns : 0) }, gb + "、B = diag(消された列 ÷ 画像の幅, 描き直せる列 ÷ 消された列)"); });
      g.violations.forEach(function (v) { add("i-[A]-[B]-j", { A: "周期グラフ", B: "規則に違反している一部" }, "一部が違反している", { A: G, B: dg(v.columns / r.w, 1) }, gb + "、B = diag(違反している列 ÷ 画像の幅, 1)"); });
      if (!ds.length) add("i-[A]-j", { A: "周期グラフ" }, "", { A: G }, gb);
    } else {
      r.relations.forEach(function (rel) { var p = r.objects[rel.subject], o = r.objects[rel.object]; used[rel.subject] = used[rel.object] = true; add("i-[A]-[B]-j", { A: p.name, B: o.name }, "支えている", { A: box(p), B: box(o) }, "A・B = diag(外枠の幅 ÷ 画像の幅, 外枠の高さ ÷ 画像の高さ)"); });
      r.objects.forEach(function (o, i) { if (!used[i]) add("i-[A]-j", { A: (o.hollow ? "輪郭だけの、" : "") + o.name }, "", { A: box(o) }, "A = diag(外枠の幅 ÷ 画像の幅, 外枠の高さ ÷ 画像の高さ)"); });
    }
    var text = r.sentences.map(function (s) { return s.text; }).join("");
    var ya = Yamaguchi.analyze(text), mil = Yamaguchi.decompose(text), pl = Yamaguchi.place(text);
    return { text: text, diagrams: ds, yamaguchi: ya, generated: Yamaguchi.text({ corpus: text, seed: ya.tokens }), seed: ya.tokens, theory: { dominant: mil.dominant, score: mil.decomposition[0].score, overlap: mil.decomposition[0].overlap, geometry: pl.geometry, curvature: pl.curvature, perelman_f: pl.perelman_f } };
  }
  function yamaguchiLines(y) {
    return ["  Yamaguchi Generator: 文のエントロピー H = " + y.entropy.toFixed(3) + " ビット (単位 " + y.tokens + " 個)、多様体の積分 M = " + y.manifold_integral.toFixed(4) + "、不変量 Ξ = β(H+1, M+1) / log(N+1) = " + y.invariant.toFixed(4),
      "    選ばれた式 (エントロピー " + y.equation_entropy.toFixed(3) + "。H にいちばん近い雛形): " + y.equation, "    選ばれた理論の文: " + y.theory];
  }
  function describeText(r) {
    var d = describe(r); if (!d) return "";
    var L = ["説明文の解析 (PenroseStudio と Yamaguchi Generator。bada_ruby の原本を、JavaScript に移したもの):"];
    d.diagrams.forEach(function (x, i) {
      L.push("  図式 " + (i + 1) + ": " + x.drawing + "   (" + Object.keys(x.legend).map(function (k) { return k + " = " + x.legend[k]; }).join("、") + (x.link ? "。箱を結ぶ線 = 「" + x.link + "」" : "") + ")");
      L.push("    添字の式: " + x.einsum, "    箱の値: " + Object.keys(x.values).map(function (k) { return k + " = " + JSON.stringify(x.values[k]); }).join("、") + "   (" + x.basis + ")", "    自動計算 (線に沿った総和): R = " + JSON.stringify(x.result));
    });
    L = L.concat(yamaguchiLines(d.yamaguchi), ["    生成した文 (説明文の 2 字のつながりから。種 " + d.seed + "・温度 " + d.generated.temp + "・エントロピー " + d.generated.entropy.toFixed(3) + "): " + d.generated.text,
      "    理論の分解と配置: いちばん関連度が高いのは " + d.theory.dominant + " (関連度 " + d.theory.score.toFixed(3) + "・重なる言葉 " + d.theory.overlap + " 個)。サーストン・ペレルマン多様体では " + d.theory.geometry + " (曲率 " + d.theory.curvature.toFixed(2) + ") に置かれる"]);
    return L.concat(["  (論文・ソースコード・自動解答は、/penrose 論文 … などで作れます。生成した文は、説明文の字を、つながりの回数に従って並べ直したもので、意味のある文になるとは限りません。)", "  (図式は、文の名詞を箱に、述語を線に置き換えたものです。箱の値は、画像で測った割合で、計算は、その行列の積です。選ばれる式は、文の文字の散らばり方で決まり、画像の意味を表す式ではありません。)"]).join("\n");
  }
  /* 開示: BadaMostik が、何を持ち、何を保存し、何を外に送り、何をしていないかを、すべて並べる */
  function disclosure(fixed) {
    var nb = CATALOG.items.filter(function (x) { return x.repo === "Bada"; }).length, nt = CATALOG.items.length - nb, ev = Evolve.status(), kc = kernelCheck();
    return ["# 開示 (BadaMostik " + VERSION + " が、持っているもの・していること・していないこと)", "",
      "## これは何か", "", "- 会議の決定から、アプリ本体・ビルド一式・論文・検算の記録を作るアプリです。", "- **超人工知能でも、シンギュラリティーでもありません。** 同梱のエンジンは、どれも言語モデルではなく、決まった規則と計算で動きます。", "- 言語モデルを使うのは、利用者が自分の API キーを入れて「Claude との会議」を選んだときだけです。", "",
      "## 持っているもの", "", "- 結合してあるアプリとエンジン " + Family.MEMBERS.length + " 個: " + Family.MEMBERS.map(function (m) { return m.name; }).join("、"), "- ソースコードの技法 " + Tech.LIST.length + " 個 (見本と検算つき)", "- 企業の役職 " + Company.roles().length + " (規則つき)",
      "- あなたの 2 つのリポジトリの目録 " + CATALOG.items.length + " 件 (Bada " + nb + " 件・tuplenetwork " + nt + " 件)。**場所・表題・説明の 1 行だけで、論文やソースの本文は持っていません。**", "- 画像の読み取り (図形: 長方形・楕円・菱形・三角形・柱と、それに支えられた舞台。線のグラフ: 周期・消された区間・周期の規則に合わない区間) と、その分析 (画像のエントロピー、規則からのずれと見逃したものの記録、四則演算の全部の組み合わせ、切った区間のエントロピーの模様)。見本の絵 " + Vision.samples().length + " 枚", "- Bada 版の PenroseStudio (bada_ruby の、Bada 言語で書いたライブラリとアプリ本体を、原本のまま読んで実行する。処理系は、使う文法だけの小さなもの)", "- 未知事前エンジン Prover と、大脳基底核の回路 Basal (型どおりの命題を作り、多項式の和の帰納法と、剰余系の全数検査で判定する。本物の未解決問題を解くものではない。回路は、数個の式の模型で、本物の脳の再現ではない。BasalGangliaSampler は、この回路で語を選ぶ。語生成の点数は、文章の続き方を数えて作る)", "- BadaClaude 拡張 (/claude 拡張。BadaClaude の答えを、Bada::NN が覚えて、文を作る。本物の超人工知能ではない。そういうものを作る方法は、だれにも分かっていない)", "- 小さなニューラルネットワーク Bada::NN (bada_ruby の原本と同じ手順。直前の 2 語から次の語を当てる網を、渡された文章で、この端末の中で学習する。重みは 1 万数千個ほどで、大きな言語モデルではない。意味を理解して答えることはできない。exp や tanh の最後の 1 ビットが Ruby と違うため、学習が長いと、原本とずれる)", "- Bada 言語の全部の文法の処理系と、原本のアプリ " + Lang.APPS.length + " 本・OmegaChat (/yamaguchi アプリ・言語・方言・版・対話。bada_ruby の原本 Bada::Lang・Bada::OmegaChat を移したもの。" + Lang.LIMITS[0] + " " + Lang.LIMITS[1] + " " + Lang.LIMITS[3] + ")", "- Bada Telepathy 合奏版 (文を、Bada 言語の分岐と擬似量子カーネルで、4 つのパートの数に直し、Bada Telegraph の方式で同時に送って、取り出す。アプリの中だけで、音は鳴らさない)", "- 賛否の分析 (要求の文と説明文で、肯定と否定に分かれる言葉を数え、エントロピーの方程式と、解の入れ替えで調べる。文の意味は読まない)", "- アプリの説明文を作る、擬似量子のプログラム describe.bada (文 16 個を、4 量子ビットの基底に割り当て、X ゲートでたどった順に並べる。文そのものは、決まった文)", "- PenroseStudio の図式の計算 (箱と線の絵記号 → アインシュタインの総和)・論文・ソースコード・自動解答・絵記号のパレットと、情報生成エンジン (カスプの分岐ごとの文)・文章の生成 (Ruby と同じ乱数)・理論の分解・多様体への配置、Yamaguchi Generator (エントロピー H・不変量 Ξ・式と理論の雛形 " + (Yamaguchi.EQUATIONS.length + Yamaguchi.THEORIES.length) + " 個からの選択)。どちらも bada_ruby の原本を移したもの", "- 擬似量子の模擬 (状態ベクトル。量子ビット " + Quantum.MAX_QUBITS + " 個まで) と、Bada QuantOS の擬似量子カーネル (8 個まで)。突き合わせ " + kc.checked + " 件: " + (kc.ok ? "すべて一致" : "不一致 (" + kc.detail + ")"), "",
      "## この端末に保存しているもの (ブラウザーの保存領域)", "", "- 参考文献 (提出されたレポートの文章)" + (fixed ? "" : ": いま " + REFS.length + " 件"), "- 自己進化で覚えた言葉と、これまでの要望 (40 件まで)" + (fixed ? "" : ": いま第 " + ev.gen + " 世代・" + ev.words + " 個、要望 " + ev.history + " 件"), "- 足した役職、エージェントを止めたかどうか", "- BadaMeeting の会議の記録と設定", "",
      "## 外に送るもの", "", "- **ふだんは、何も送りません。**", "- 「Claude との会議」を選んだときだけ、要望・企画・参考文献の抜粋が api.anthropic.com に送られます (API キーは保存しません)。", "- 生成 AI (F10) を設定したときは、その設定先に、企画が送られます。", "",
      "## していないこと", "", "- 自分を増やすこと、端末の外に働きかけること、利用者の操作を妨げること", "- プログラム自身を書き換えること (自己進化で変わるのは、言葉と技法の結びつきの表だけ)", "- 未来を予知すること、未解決の問題を解くこと", "- 本物の量子コンピューターの計算 (模擬は普通の計算機の上の計算で、速くはなりません)", "- 写真の理解や、物の名前を当てる画像認識 (読めるのは、単純な図形と、線のグラフの、形と位置だけ)", "- 調べた画像の保存や送信", "",
      "## 確かめていないこと", "", "- 出来たアプリを、実際の端末 (Android・Windows・Ubuntu) で動かすこと", "- 稟議の条件への対応が済んだかどうか、改訂で増やした人を手配できるかどうか", "- 目録の「参照」の内容が、要望に合っているかどうか (言葉の重なりで選んでいる)", "- 「Claude との会議」が、実物の API で最後まで動くこと (模擬の応答でのテストだけ)", ""].join("\n");
  }
  /* 企業の役職ごとの審議 (稟議)。company.js の規則に渡す材料を集める */
  function techSummary(t) { return t ? { found: t.found, names: t.matches.map(function (m) { return m.name; }), checked: t.matches.every(function (m) { return m.checked; }) } : null; }
  // 分数を、小数 1 桁の数に丸める (四捨五入)
  function round1(a) { return Number((a.n * 20n + a.d) / (2n * a.d)) / 10; }
  /* 企画の数値を変えた改訂案を作り、見積りと日程を計算し直す。change = {team} | {split: 機能の名前} → 企画 (元の企画は変えない)。作れなければ null */
  function amendPlan(plan, change) {
    try {
      var p = JSON.parse(JSON.stringify(plan));
      if (change.team) { if (!(change.team > p.team) || change.team > 12) return null; p.team = change.team; }
      if (change.split) {
        var i = -1; p.features.forEach(function (f, k) { if (f.name === change.split) i = k; }); if (i < 0) return null;
        var f = p.features[i], a = Math.round(f.weeks * 5) / 10, b = Math.round((f.weeks - a) * 10) / 10; if (!(a > 0 && b > 0)) return null;
        p.features.splice(i, 1, Object.assign({}, f, { name: f.name + " (前半)", weeks: a }), Object.assign({}, f, { name: f.name + " (後半)", weeks: b }));
      }
      var ex = gptAudit(p, null).exact; if (!ex) return null;
      p.estimate = Object.assign({}, p.estimate, { impl: round1(ex.impl), person_weeks: round1(ex.person_weeks), team: p.team, calendar_weeks: round1(ex.calendar_weeks), phases: PHASES.map(function (ph, k) { return [ph[0], round1(ex.phases[k])]; }) });
      p.total_weeks = p.estimate.calendar_weeks;
      var end = 0, old = plan.milestones || [];
      p.milestones = PHASES.map(function (ph, k) { var w = round1(ex.phases[k]); end = Math.round((end + w) * 10) / 10; return Object.assign({}, old[k] || {}, { phase: ph[0], weeks: w, end_week: k === PHASES.length - 1 ? p.total_weeks : Math.min(end, p.total_weeks) }); });
      return p;
    } catch (e) { return null; }
  }
  /* 条件と差し戻しへの対応。数値で解けるものは、改訂案を試算して、同じ規則で再審議する (成果物は変えない)
   * → [{id, role, stamp, issue, owner, action, confirm, whatif: {title, change, before, after, result, note, resolved, plan} | null}] */
  function companyActions(rv, ctx) {
    var items = Company.followups(rv, ctx), RANK = {}; RANK[Company.OK] = 0; RANK[Company.HOLD] = 1; RANK[Company.COND] = 2; RANK[Company.BACK] = 3;
    var sumOf = function (p) { return p.team + " 人・合計 " + p.estimate.person_weeks + " 人週・" + p.total_weeks + " 週間"; };
    items.forEach(function (x) {
      var ch = x.change, p2 = null, what = ""; delete x.change; if (!ch) return;
      if (ch.deadline != null) { for (var t = ctx.plan.team + 1; t <= 12 && !p2; t++) { var q = amendPlan(ctx.plan, { team: t }); if (q && q.total_weeks <= ch.deadline) p2 = q; } if (p2) what = "人数を " + ctx.plan.team + " 人から " + p2.team + " 人にする (期限 " + ch.deadline + " 週間に間に合う、いちばん少ない人数)"; }
      else if (ch.team) { p2 = amendPlan(ctx.plan, { team: ch.team }); what = "人数を " + ctx.plan.team + " 人から " + ch.team + " 人にする"; }
      else if (ch.split) { p2 = amendPlan(ctx.plan, { split: ch.split }); what = "「" + ch.split + "」を、前半と後半の 2 つの機能に分ける"; }
      if (!p2) return;
      var au = gptAudit(p2, ctx.deadline == null ? null : ctx.deadline).checks; if (au.some(function (c) { return !c.ok; })) return;      // 計算し直した見積りが検算に合わなければ、出さない
      var ids = au.map(function (c) { return c.id; }), checks = (ctx.checks || []).filter(function (c) { return ids.indexOf(c.id) < 0; }).concat(au);
      var rv2 = Company.review(Object.assign({}, ctx, { plan: p2, checks: checks })), now = rv2.stamps.filter(function (s) { return s.id === x.id; })[0];
      var worse = rv2.stamps.filter(function (s) { var o = rv.stamps.filter(function (y) { return y.id === s.id; })[0]; return s.id !== "president" && o && RANK[s.stamp] > RANK[o.stamp]; });
      var resolved = !!now && now.stamp === Company.OK;
      x.whatif = { kind: ch.split ? "split" : "team", worse: worse.length, title: resolved ? "この案で、指摘は解ける" : "この案では、指摘は解けない", change: what, before: sumOf(ctx.plan), after: sumOf(p2), resolved: resolved, plan: p2,
        result: (now ? x.role + " は「" + x.stamp + "」→「" + now.stamp + "」" : "") + "。全体は、条件付き承認 " + rv.counts.cond + " → " + rv2.counts.cond + " 件・差し戻し " + rv.counts.back + " → " + rv2.counts.back + " 件" + (worse.length ? "。代わりに、判定が悪くなる役職: " + worse.map(function (s) { return s.name + " (" + s.stamp + ": " + s.remark + ")"; }).join(" / ") : "。判定が悪くなる役職は無い"),
        note: ch.split ? "機能の名前が変わるので、採るときはアプリも作り直す (出来ているアプリは、元の名前のまま)" : "この見積りの式では、合計の人週は人数で変わらず、期間は人数に反比例して縮む。人を増やしたときの引き継ぎや相談の手間は、式に入っていない" };
    });
    return items;
  }
  // 製作の前: 企画の数値と見積りの検算だけで審議する (アプリを見る役職は「保留」になる) → {review, turns, block, cast}
  function companyTalk(meeting, council) {
    var inp = inputs(meeting); if (!inp) return null;
    var ctx = { plan: inp.plan, deadline: inp.deadline, checks: gptAudit(inp.plan, inp.deadline).checks, refs: REFS.length, tech: techSummary(Tech.discuss(requestOf(meeting))), council: council ? { used: true } : null };
    var rv = Company.review(ctx), acts = companyActions(rv, ctx), at = Company.actionsTurn(acts);
    var ag = Agent.enabled() ? Agent.inspect({ final: false, checks: ctx.checks, stamps: rv.stamps, council: ctx.council, related: repoSearch(requestOf(meeting), 3) }) : null;      // エージェント (検査官) の事前の点検
    return { review: rv, actions: acts, agent: ag, turns: Company.turns(rv).concat(at ? [at] : [], ag ? [Agent.turn(ag)] : []), block: Company.block(rv) + (at ? "\n\n【条件と差し戻しへの対応の案】\n" + at.text : ""), cast: Company.cast() };
  }
  // 製作のあと: 検算の結果と、出来たアプリで決裁する
  function companyFinal(meeting, rep, files, made, appSource, cn, tech, refs) {
    var kind = made && made.ok ? { name: made.kind.name, cannot: (made.kind.cannot || []).map(function (x) { return x.word || x; }), fallback: !!made.kind.fallback }
      : made ? { name: "Mostik の雛形", cannot: [], fallback: true } : { name: cn && cn.ok ? "Claude との会議で作ったもの" : "生成 AI が作ったもの", cannot: [], fallback: false };
    var ctx = { plan: rep.plan, deadline: rep.deadline, checks: rep.checks, audit: { ok: rep.ok, agree: rep.agree, prior: rep.prior.ok, failed: rep.failed },
      logic: rep.logic ? { ok: rep.logic.ok, cases: rep.logic.cases.length, laws: rep.logic.laws.length, behaviors: rep.logic.behaviors.length } : null,
      kind: kind, html: files["index.html"], files: Object.keys(files), refs: refs.length, tech: techSummary(tech), packages: (rep.packages || []).length,
      council: cn ? { used: true, ok: cn.ok === true, reduced: cn.reduced === true, model: cn.model, codeBad: cn.code ? cn.code.bad : 0 } : null };
    var rv = Company.review(ctx); rv.actions = companyActions(rv, ctx); return rv;
  }
  function companySection(rv) {
    return "\n## 役職ごとの審議と決裁 (稟議)\n\n企画と出来たアプリを、企業の役職 " + rv.stamps.length + " の順 (社員代表 → 専門の部門 → 管理職 → 経営層) に回した。役職ごとに決めてある規則を、企画の数値・検算の結果・出来たアプリに当てはめて、承認 / 条件付き承認 / 差し戻し を出したものである (人や言語モデルの判断ではない)。" +
      "結果は、承認 " + rv.counts.ok + " 件・条件付き承認 " + rv.counts.cond + " 件・差し戻し " + rv.counts.back + " 件・保留 " + rv.counts.hold + " 件で、社長の決裁は「" + rv.decision + "」である。全文は `council/ringi.md` にある。" +
      (rv.actions && rv.actions.length ? "条件付き承認と差し戻し " + rv.actions.length + " 件には、それぞれ対応 (担当・すること・確かめ方) を付けて、`council/actions.md` に対応表としてまとめた" + (rv.actions.some(function (x) { return x.whatif; }) ? "。企画の数値を変えると解ける指摘 " + rv.actions.filter(function (x) { return x.whatif; }).length + " 件は、改訂案の見積りを計算し直し、同じ規則で再審議した結果も載せた (試算であり、成果物は変えていない)" : "") + "。対応が済んだかどうかは、確かめていない。" : "") + "\n\n" +
      rv.stamps.filter(function (s) { return s.stamp !== Company.OK; }).map(function (s) { return "- **" + s.name + "** (" + s.stamp + "): " + s.remark; }).join("\n") + "\n";
  }
  // 会議に出す技法 (同梱の技法集から、要望の言葉に合うもの) → {matches, found, turns, block, md}
  function techTalk(meeting) { return Tech.discuss(requestOf(meeting)); }
  function techSection(t) {
    return "\n## ソースコードの技法\n\n会議では、同梱の技法集 (" + Tech.LIST.length + " 個。短い JavaScript の見本つき) から、要望の言葉に合う技法を選んで出した" + (t.found ? " (合ったもの " + t.found + " 個と、基本の技法)" : " (要望の言葉に合うものは無く、基本の技法だけ)") +
      "。見本は、会議のときにその場で実行して、付いている検算が成り立つことを確かめた。これは言葉の一致で選んだもので、言語モデルが要望を読んで考え出したものではない。全文は `council/techniques.md` にある。\n\n" +
      t.matches.map(function (m) { return "- **" + m.name + "**: " + m.how + " (検算: " + (m.checked ? "合格" : "不合格") + ")"; }).join("\n") + "\n";
  }
  function councilSection(c) {
    return "\n## Claude との会議\n\n利用者の API キーで Claude (" + c.model + ") を呼び、会議の 3 つの役 (プランナー・企画・エンジニア) を順に務めさせた。要望を聞き取り (プランナー)、仕組みのアイデアを出し (企画)、具現化の方法をソースコードの見本つきで示し (エンジニア)、その方法を検討して反論し (企画)、1 つの仕様にまとめた (プランナー)。" + (c.code && c.code.blocks ? "エンジニアの見本のコード " + c.code.blocks + " 個は、作る前に構文を検査した (構文エラー " + c.code.bad + " 個)。" : "") +
      (c.ok ? "アプリ本体は、この仕様から、エンジニア役の Claude が作った" + (c.reduced ? " (仕様のとおりのものは検査に通らなかったので、中心の働きだけの縮小版である)" : "") + "。検査 (完結した文書か・外部の資源や通信を使っていないか・機能の名前があるか・スクリプトの構文・隔離した枠での試運転) に通ったものである。" : "エンジニア役の Claude が作ったアプリ本体は使えなかったので (" + c.error + ")、アプリ本体は同梱のエンジン (BadaClaude) が作った。") +
      (c.claims && c.claims.length ? "会議の判定役 (予知プラグイン: " + c.claims.map(function (x) { return x.by || "未知事前エンジン"; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join("・") + ") は、発言の中の命題 " + c.claims.length + " 件を、作る前に判定した (証明 " + c.claims.filter(function (x) { return x.status === "proved"; }).length + "・反証 " + c.claims.filter(function (x) { return x.status === "disproved"; }).length + "・不明 " + c.claims.filter(function (x) { return x.status === "unknown"; }).length + ")。" : "") + "発言の全文は `council/discussion.md` にある。Claude は言語モデルであり、発言とアプリの中身の正しさは、検算の対象ではない (検算したのは、企画の数値と、ビルド一式である)。\n\n" +
      c.turns.map(function (t) { return "- **" + t.name + " — " + t.label + "**: " + t.text.replace(/\s+/g, " ").slice(0, 160) + (t.text.length > 160 ? "…" : ""); }).join("\n") + "\n";
  }
  function takeForced() { var f = forced; forced = null; return f; }
  // 画面: 参考文献の一覧 (box の中に作る)。say は記録に 1 行足す関数
  function refsUI(box, say) { refBox = box; refSay = say; refsLoad(); refsRender(); }
  function refsRender() {
    if (typeof document === "undefined" || !refBox) return;
    var el = function (tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; };
    while (refBox.firstChild) refBox.removeChild(refBox.firstChild);
    refBox.hidden = !REFS.length; if (!REFS.length) return;
    var h = el("h2", "参考文献 (" + REFS.length + " 件) — 発言の欄には入れずに保存し、会議と論文で使います"); h.id = "refshead"; refBox.appendChild(h);
    var ul = el("ul"); ul.id = "reflist"; ul.setAttribute("style", "margin:4px 0;padding-left:18px");
    REFS.forEach(function (r, i) {
      var li = el("li"), t = el("span", "📎 " + r.name + " — " + r.kind + "・" + r.chars + " 文字" + (r.hints.length ? "・手がかり: " + r.hints.join("、") : "・手がかりなし")), b = el("button", "削除");
      b.className = "ctl refdel"; b.setAttribute("style", "margin-left:8px"); b.onclick = function () { var nm = r.name; refRemove(i); if (refSay) refSay("「" + nm + "」を、参考文献から削除しました。"); };
      li.appendChild(t); li.appendChild(b); ul.appendChild(li);
    });
    refBox.appendChild(ul);
    var row = el("div"); row.className = "row";
    var go = el("button", "参考文献から議題を作って会議を始める"); go.className = "act"; go.id = "refsgo";
    go.onclick = function () { var rr = refsReport(); if (!rr.ok) { if (refSay) refSay(rr.note); return; } REPORTS[rr.agenda] = rr.report; forced = rr; var a = document.getElementById("agenda"); if (a) a.click(); };
    var clr = el("button", "すべて削除"); clr.className = "ctl"; clr.id = "refsclear"; clr.onclick = function () { refClear(); if (refSay) refSay("参考文献を、すべて削除しました。"); };
    row.appendChild(go); row.appendChild(clr); refBox.appendChild(row);
  }
  function referencesSection(refs) {
    return "\n## 参考文献\n\n会議に添えられた文献 (本文は `references/` に同梱。読み取ったのは、手がかりの言葉・項目・数式や図や表の数で、内容を理解したものではない)。\n\n" +
      refs.map(function (r, i) { return "[" + (i + 1) + "] " + r.name + " — " + r.kind + "、" + r.chars + " 文字" + (r.title && r.title !== r.name ? "、「" + r.title + "」" : "") + (r.hints.length ? "、手がかり: " + r.hints.join("・") : "") + (r.extras ? "、" + r.extras : "") + "、SHA-256 `" + r.sha256 + "`"; }).join("\n\n") + "\n";
  }
  var refFile = function (r, i) { return "references/" + (i + 1 < 10 ? "0" : "") + (i + 1) + "-" + r.name.replace(/[^A-Za-z0-9._-]/g, "_") + ".txt"; };
  function reportSection(r) {
    var ex = extrasLine(r.extras), hints = r.hints.length ? r.hints.map(function (h) { return "- " + h.name + " (" + h.count + " 点)" + (h.quotes.length ? ": 「" + h.quotes.join("」「") + "」" : ""); }).join("\n") : "- " + (r.spec.table ? r.spec.sentence : "項目を並べた文: 「" + r.spec.sentence + "」");
    return "\n## もとにしたレポート\n\nこの企画は、投稿されたレポート「" + r.title + "」(" + (r.fromRefs ? "本文は `references/`" : r.chars + " 文字、SHA-256 `" + r.sha256 + "`、本文は `report/report.txt`") + ") から読み取った議題で、会議を開いて決めた。\n\n読み取った手がかり (" + r.how + "):\n\n" + hints + (ex ? "\n\nレポートにあった数式・図・表: " + ex + "。図や画像の中身は読み取っていない。" : "") +
      "\n\n読み取った議題: 「" + r.agenda + "」\n\n読み取りは、型の手がかりの言葉と、項目を並べた文を探すだけで、レポートの内容を理解したものではない。" + (r.cannot.length ? "レポートに出てくるが作れないもの: " + r.cannot.map(function (c) { return "「" + c.word + "」(" + c.why + ")"; }).join("、") + "。" : "") + "\n";
  }
  function chooseKind(plan) {
    try { var I = makerInterp(); return kindOf(I.call(I.global.get("choose_kind"), [JSON.parse(JSON.stringify(plan))])); }
    catch (e) { return null; }
  }
  // 説明文を読み取る (reader.bada の read_spec を BadaClaude の処理系で実行) → {name, fields, features, widgets, unread, explicit} か null
  function readSpec(text) {
    try { var I = makerInterp(); return JSON.parse(JSON.stringify(I.call(I.global.get("read_spec"), [String(text)]))); }
    catch (e) { return null; }
  }
  var TYPE_JA = { text: "文字", memo: "長い文", number: "数", money: "お金", date: "日付", time: "時刻", choice: "分類", check: "チェック" };
  var PART_JA = { sum: "合計", avg: "平均", minmax: "最小と最大", chart: "グラフ", month: "月ごとの集計", group: "分類ごとの集計", countdown: "残りの日数", rank: "順位", done: "済みの割合", random: "抽選", timer: "タイマー", counter: "数取り" };
  function specText(s) {
    var parts = s.features.concat(s.widgets).map(function (p) { return PART_JA[p]; });
    return ["  名前: " + s.name, "  項目: " + (s.fields.length ? s.fields.map(function (f) { return f.name + " (" + TYPE_JA[f.type] + ")"; }).join("、") : "(読み取れず)"),
      "  集計と部品: " + (parts.length ? parts.join("・") : "(なし)"), "  読み取れなかった文: " + (s.unread.length ? "「" + s.unread.join("」「") + "」" : "なし")].join("\n");
  }
  function kindLabel(k) { return (k.id === "custom" ? "「" + k.name + "」(一覧に無いので組み立てる)" : k.id === "suite" ? k.suite.map(function (p) { return p.name; }).join(" と ") + " (" + k.suite.length + " つを 1 つのアプリにまとめる)" : k.name) + cannotText(k); }
  // 作れなかった部分と、要望を読み取れなかったことを、短い文にする
  function cannotText(k) {
    var c = k && k.cannot || [];
    return (c.length ? " ⚠ 作れない部分: " + c.map(function (x) { return "「" + x.word + "」(" + x.why + ")"; }).join("、") : "") + (k && k.fallback ? " ⚠ 要望から作るものを読み取れなかったので、汎用の型にした" : "");
  }
  function kindReason(k) {
    if (k.id === "suite") return "議題に " + k.suite.length + " つの要望 (" + k.suite.map(function (p) { return p.name + ":「" + p.hits.join("」「") + "」"; }).join("、") + ") があるので、1 つのアプリにまとめた";
    if (k.id === "custom") return "議題の説明から読み取った" + (k.fields ? "項目「" + k.fields + "」" : "") + (k.fields && k.parts ? "と" : "") + (k.parts ? "部品「" + k.parts + "」" : "") + "から組み立て" + (k.spec && k.spec.unread.length ? "。読み取れなかった文: 「" + k.spec.unread.join("」「") + "」" : "");
    return k.hits && k.hits.length ? "議題の「" + k.hits.join("」「") + "」から" : k.score > 0 ? "会議が決めた分野から" : "議題に手がかりが無いので、どの企画にも使える型"; }
  // 企画からアプリ本体を作る: 生成プログラム maker.bada を、BadaClaude の Bada 処理系で実行する
  function claudeMake(plan) {
    try {
      var src = makerSource(), I = makerInterp(), pl = JSON.parse(JSON.stringify(plan));
      if (!pl.library || !Array.isArray(pl.library.refs)) pl.library = { refs: [], focus: [], terms: [] };
      var r = I.call(I.global.get("make_app"), [pl, K.kitFiles(plan, "")["app/electron/package.json"].match(/"name": "([^"]+)"/)[1] + ":state"]);
      if (!r || typeof r.html !== "string") throw new Error("結果の形が違います");
      var kind = kindOf(r.kind);
      return { ok: true, html: r.html, kind: kind, version: String(r.version), screens: r.screens, entities: r.entities, features: r.features, later: r.later, steps: I.steps, program: src.bada };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }

  /* ───────────── 作ったアプリを見せる ───────────── */
  // アプリ本体 (HTML) から、何を作ったかを読む (受け取った成果物でも同じように読める)
  function madeInfo(html) {
    var t = String(html || ""), title = (t.match(/<title>([^<]*)<\/title>/) || [])[1] || "アプリ", plan = null;
    try { plan = JSON.parse(t.match(/\nvar PLAN = (.*);\n/)[1]); } catch (e) { }
    var rep = plan && plan.report || {}, parts = plan && plan.parts ? plan.parts.map(function (p) { return p.name; }) : plan ? [plan.kind_name] : [];
    return { title: title.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"), kind: plan ? plan.kind : "", parts: parts, cannot: rep.cannot || [], fallback: rep.fallback === true, ours: !!plan, refs: rep.refs || 0, library: !!(plan && plan.library), fromRefs: rep.from_refs === true };
  }
  // 成果物の欄の先頭に「作ったアプリ」の箱を出す: 何を作ったか、作れなかったもの、その場で開くボタン。say は記録に 1 行足す関数
  function present(d, box, say, again) {
    if (typeof document === "undefined" || !box) return null;
    var old = document.getElementById("madebox"); if (old) old.remove();
    if (!d || !d.files || !d.files["index.html"]) return null;
    var html = d.files["index.html"], info = madeInfo(html), el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    var wrap = el("div"); wrap.id = "madebox"; wrap.setAttribute("style", "border:2px solid #7ab0ff;border-radius:10px;padding:10px;margin:0 0 10px");
    var head = el("div", "", (info.fallback ? "⚠ 要望どおりには作れませんでした: " : "✅ アプリが出来ました: ") + info.title); head.id = "madetitle"; head.setAttribute("style", "font-weight:700;font-size:15px"); wrap.appendChild(head);
    var lines = [];
    if (info.parts.length > 1) lines.push("要望の " + info.parts.length + " つを 1 つにまとめました: " + info.parts.join("、") + " (アプリの上のボタンで切り替えます)");
    if (info.fallback) lines.push("要望から、作るアプリを読み取れませんでした。汎用の「" + info.parts.join("") + "」の型になっています。作れる型は /mostik 型、説明の読み取りは /mostik 読む <説明> で確かめられます。どんな要望でも作るには、生成 AI (F10) の設定が要ります。");
    if (d.council) lines.push(d.council.ok ? "Claude (" + d.council.model + ") が、プランナー・企画・エンジニアの役で要望を分析し、アイデアを出し合って、エンジニア役がこのアプリを作りました。発言の全文は、成果物の council/discussion.md にあります。" : "Claude との会議はしましたが、Claude が作ったアプリは使えませんでした (" + d.council.error + ")。同梱のエンジン (BadaClaude) が作ったアプリです。");
    if (d.company) lines.push("役職ごとの審議 (" + d.company.roles + " の役職): 社長の決裁は「" + d.company.decision + "」。承認 " + d.company.counts.ok + " 件" + (d.company.conditions.length ? "・条件付き " + d.company.conditions.length + " 件 (" + d.company.conditions.join("、") + ")" : "") + (d.company.returned.length ? "・差し戻し " + d.company.returned.length + " 件 (" + d.company.returned.join("、") + ")" : "") + "。稟議書は、成果物の council/ringi.md にあります。" + (d.company.actions.length ? "条件と差し戻し " + d.company.actions.length + " 件への対応 (担当・すること・確かめ方" + (d.company.actions.some(function (x) { return x.whatif; }) ? "・改訂案の試算" : "") + ") は council/actions.md にあります (済んだかどうかは、ご自分で確かめてください)。" : ""));
    if (d.revision) lines.push("稟議の指摘を受けて、改訂案 " + d.revision.length + " 件を採用して作り直しました (" + d.revision.map(function (r) { return r.role + ": " + r.change + " → " + r.after; }).join(" / ") + ")。記録は council/revision.md にあります。会議の発言の文面は、改訂の前のままです。");
    if (d.agent) lines.push("エージェント (検査官) の点検: 判定は「" + d.agent.verdict + "」(異常 " + d.agent.counts.err + " 件・逸脱 " + d.agent.counts.dev + " 件・未確認 " + d.agent.counts.unk + " 件)。記録は council/agent.md にあります。");
    if (d.evolution && d.evolution.used.length) lines.push("自己進化 (第 " + d.evolution.generation + " 世代): 提出されたレポートから覚えた言葉で、技法を選びました (" + d.evolution.used.map(function (u) { return u.name + ": " + u.words.join("・"); }).join(" / ") + ")。記録は council/evolution.md にあります。");
    if (info.refs && info.library) lines.push("参考文献 " + info.refs + " 件の文章を、アプリの「資料」の画面に入れました (言葉で探す・回数を数える・文献の式に数を入れて計算する)。");
    if (info.fromRefs) lines.push("要望の言葉からは、アプリの型を読み取れませんでした。参考文献の中身を使う「資料」のアプリにしてあります。要望に書かれた働きそのものは、入っていません。");
    if (info.cannot.length) lines.push("作れなかった部分: " + info.cannot.map(function (x) { return "「" + x.word + "」(" + x.why + ")"; }).join("、"));
    lines.forEach(function (t, i) { var p = el("div", "note", t); p.id = "madeline" + i; if (/作れ|読み取れ/.test(t) && !/まとめました/.test(t)) p.setAttribute("style", "color:#ffb86b"); wrap.appendChild(p); });
    var row = el("div", "row"); row.setAttribute("style", "margin-top:8px");
    var openBtn = el("button", "ctl", "▶ アプリを開く"); openBtn.id = "madeopen"; openBtn.setAttribute("style", "font-weight:700;border-color:#7ab0ff");
    openBtn.onclick = function () { openApp(html, info.title); };
    var tabBtn = el("button", "ctl", "新しいタブで開く"); tabBtn.id = "madetab";
    tabBtn.onclick = function () { try { var w = window.open(URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })), "_blank"); if (!w) openApp(html, info.title); } catch (e) { openApp(html, info.title); } };
    row.appendChild(openBtn); row.appendChild(tabBtn); wrap.appendChild(row);
    if (again && d.company) d.company.actions.filter(function (x) { return x.whatif && x.whatif.adoptable; }).forEach(function (x, i) {
      var b = el("button", "ctl", "改訂案を採用して作り直す: " + x.role + " — " + x.whatif.change + " (" + x.whatif.after + ")"); b.id = "adopt" + i; b.setAttribute("data-role", x.id); b.setAttribute("style", "display:block;margin-top:6px;text-align:left;white-space:normal");
      b.onclick = function () { b.disabled = true; var d2 = adopt([x.id]); if (d2) again(d2); };
      wrap.appendChild(b);
    });
    if (d.files["council/summary.html"]) { var sumBtn = el("button", "ctl", "📋 会議のまとめを開く"); sumBtn.id = "madesummary"; sumBtn.onclick = function () { openApp(d.files["council/summary.html"], "会議のまとめ"); }; row.appendChild(sumBtn); }
    wrap.appendChild(el("div", "note", "下の 📦 のボタンで、このアプリの APK (Android)・EXE (Windows)・deb (Ubuntu) を保存できます。"));
    box.insertBefore(wrap, box.firstChild);
    try { wrap.scrollIntoView({ block: "nearest" }); } catch (e) { }
    if (say) say((info.fallback ? "要望どおりには作れませんでした。" : "アプリが出来ました: 「" + info.title + "」。") + (lines.length ? " " + lines.join(" ") : "") + " 右の「成果物」の ▶ アプリを開く で、いま動かせます。📦 のボタンで APK・EXE・deb を保存できます。");
    return info;
  }
  // 作ったアプリを、この画面の上に重ねて開く (マイクも使えるようにする)
  function openApp(html, title) {
    var dlg = document.getElementById("appview");
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.id = "appview"; dlg.setAttribute("style", "width:min(980px,calc(100vw - 16px));max-width:none;height:calc(100vh - 16px);max-height:none;padding:8px;display:none;flex-direction:column;gap:6px");
      var bar = document.createElement("div"); bar.setAttribute("style", "display:flex;gap:8px;align-items:center");
      var name = document.createElement("b"); name.id = "appviewtitle"; name.setAttribute("style", "flex:1");
      var close = document.createElement("button"); close.className = "ctl"; close.id = "appviewclose"; close.textContent = "閉じる";
      close.onclick = function () { dlg.querySelector("iframe").removeAttribute("srcdoc"); dlg.style.display = "none"; dlg.close(); };
      bar.appendChild(name); bar.appendChild(close); dlg.appendChild(bar);
      var fr = document.createElement("iframe"); fr.id = "appframe"; fr.setAttribute("allow", "microphone"); fr.setAttribute("style", "flex:1;width:100%;border:1px solid #2a3142;border-radius:8px;background:#0e1117"); dlg.appendChild(fr);
      dlg.addEventListener("close", function () { dlg.style.display = "none"; fr.removeAttribute("srcdoc"); });
      document.body.appendChild(dlg);
    }
    document.getElementById("appviewtitle").textContent = title; dlg.querySelector("iframe").srcdoc = html; dlg.style.display = "flex";
    if (!dlg.open) dlg.showModal();
  }

  /* ───────────── アプリの計算の検算 (4 者: アプリ・BadaGPT・BadaClaude・未知事前エンジン) ───────────── */
  // 整数と + − * / とかっこの式を、厳密な有理数で計算する (BadaGPT の分数)
  function evalExact(text) {
    var s = String(text).replace(/\s+/g, ""), i = 0;
    function atom() {
      if (s[i] === "(") { i++; var v = expr(); if (s[i] !== ")") throw new Error("かっこが閉じていない"); i++; return v; }
      if (s[i] === "-") { i++; return sub(F(0n, 1n), atom()); }
      var st = i; while (i < s.length && s[i] >= "0" && s[i] <= "9") i++;
      if (st === i) throw new Error("式が読めない: " + text);
      return F(BigInt(s.slice(st, i)), 1n);
    }
    function term() { var v = atom(); while (s[i] === "*" || s[i] === "/") { var op = s[i++], w = atom(); v = op === "*" ? mul(v, w) : div(v, w); } return v; }
    function expr() { var v = term(); while (s[i] === "+" || s[i] === "-") { var op = s[i++], w = term(); v = op === "+" ? add(v, w) : sub(v, w); } return v; }
    var r = expr(); if (i < s.length) throw new Error("式が読めない: " + text); return r;
  }
  var LAW_N = 12;
  // BadaClaude が実行する検算のプログラム: 式の値と、閉じた式のもとになる足し上げ (n = 1〜12)
  function logicBada(spec) {
    var out = ["# logic.bada — アプリ (" + spec.name + " の型) の計算の検算", "# BadaMostik が型の仕様から作り、BadaClaude の Bada 処理系 (bada_claude/src/engine.js) で実行したもの。", "", "values := []"];
    spec.cases.forEach(function (c) { out.push("values <- (" + c.expr + ")      # " + c.title); });
    out.push("laws := []");
    spec.laws.forEach(function (l, i) {
      out.push("", "# " + l.title + ": " + l.claim, "fn law_" + (i + 1) + "(n) {", "  s := 0", "  for k in range(1, n + 1) { s = s + (" + l.term + ") }", "  return s", "}", "laws <- map(range(1, " + (LAW_N + 1) + "), law_" + (i + 1) + ")");
    });
    out.push("", "print(json({values: values, laws: laws}))", "");
    return out.join("\n");
  }
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  // アプリ本体から LOGIC を取り出して動かし、型の仕様と比べる。LOGIC の印が無いアプリ (外部の生成 AI など) は null
  // いくつかの型をまとめたアプリ: 型ごとの LOGIC を順に取り出して、それぞれの仕様で検算し、結果をつなぐ
  function logicSuite(html, plan) {
    var blocks = String(html).match(/\/\*LOGIC\*\/[\s\S]*?\/\*END LOGIC\*\//g) || [], parts = plan.parts || [];
    if (!parts.length || blocks.length !== parts.length) return null;
    var rep = { kind: "suite", name: plan.kind_name, ok: true, cases: [], laws: [], behaviors: [], bada: "", error: null, parts: [] }, badas = [];
    parts.forEach(function (p, i) {
      var one = logicOne(p.kind === "custom" ? Kinds.customSpec(plan.spec, p.name) : Kinds.byId(p.kind), blocks[i]);
      if (!one) { rep.ok = false; rep.error = (rep.error ? rep.error + " / " : "") + "「" + p.name + "」の検算の仕様が無い"; return; }
      var tag = function (r, pre) { var c = {}; for (var k in r) c[k] = r[k]; c.title = "【" + p.name + "】" + r.title; if (r.id) c.id = pre + (i + 1) + "-" + r.id.slice(1); return c; };
      rep.cases = rep.cases.concat(one.cases.map(function (r) { return tag(r, "C"); })); rep.laws = rep.laws.concat(one.laws.map(function (r) { return tag(r, "L"); })); rep.behaviors = rep.behaviors.concat(one.behaviors.map(function (r) { return tag(r, ""); }));
      if (one.error) rep.error = (rep.error ? rep.error + " / " : "") + "【" + p.name + "】" + one.error;
      rep.ok = rep.ok && one.ok; rep.parts.push({ kind: p.kind, name: p.name, ok: one.ok }); badas.push("# ════ " + p.name + " ════ (型ごとに、別々に実行する)\n" + one.bada);
    });
    rep.bada = badas.join("\n# ---- ここで区切る ----\n");
    return rep;
  }
  function logicCheck(html, kindId) {
    var spec = Kinds.byId(kindId), m = String(html || "").match(/\/\*LOGIC\*\/[\s\S]*?\/\*END LOGIC\*\//), pl = null;
    if (kindId === "custom" || kindId === "suite") { try { pl = JSON.parse(String(html).match(/\nvar PLAN = (.*);\n/)[1]); } catch (e) { return null; } }
    if (kindId === "suite") return logicSuite(html, pl);
    // 組み立てたアプリは、アプリ本体に書かれた項目と機能 (PLAN.spec) から検算の仕様を作る
    if (kindId === "custom") spec = Kinds.customSpec(pl.spec, pl.kind_name);
    return m ? logicOne(spec, m[0]) : null;
  }
  function logicOne(spec, block) {
    var m = String(block || "").match(/\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//);
    if (!spec || !m) return null;
    var rep = { kind: spec.id, name: spec.name, ok: false, cases: [], laws: [], behaviors: [], bada: logicBada(spec), error: null }, L, bv = null;
    try { L = new Function(m[1] + "\nreturn LOGIC;")(); } catch (e) { rep.error = "LOGIC を読めない: " + e.message; return rep; }
    try { var I = new B.Interp({ host: {}, maxSteps: 2e6, seed: 7 }); I.run(rep.bada); bv = JSON.parse(I.out[I.out.length - 1]); } catch (e) { rep.error = "Bada の検算を実行できない: " + e.message; }
    var claims = [];
    spec.cases.forEach(function (c, i) {
      var row = { id: "C" + (i + 1), title: c.title, expr: c.expr, app: "—", exact: "—", bada: bv ? bv.values[i] : "—", app_ok: false, bada_ok: false, status: "unknown", method: "", ok: false };
      try {
        var exact = evalExact(c.expr), v = L[c.fn].apply(L, JSON.parse(JSON.stringify(c.args))), pair = Array.isArray(v) ? v : [v, 1];
        if (!Number.isSafeInteger(pair[0]) || !Number.isSafeInteger(pair[1]) || pair[1] === 0) throw new Error("アプリの値が整数の組でない");
        var av = F(BigInt(pair[0]), BigInt(pair[1])), x = Number(exact.n) / Number(exact.d);
        row.app = fStr(av); row.exact = fStr(exact); row.app_ok = cmp(av, exact) === 0;
        row.bada_ok = !!bv && typeof bv.values[i] === "number" && Math.abs(bv.values[i] - x) <= 1e-9 * Math.max(1, Math.abs(x));
        claims.push({ id: row.id, title: c.title, claim: c.expr + " = " + fStr(exact), row: row });
      } catch (e) { row.app = "実行できない: " + e.message; }
      rep.cases.push(row);
    });
    spec.laws.forEach(function (l, i) {
      var row = { id: "L" + (i + 1), title: l.title, claim: l.claim, app_ok: false, bada_ok: false, status: "unknown", method: "", ok: false };
      try {
        row.app_ok = true; for (var n = 0; n <= 40; n++) if (L[l.closed](n) !== L[l.loop](n)) row.app_ok = false;
        row.bada_ok = !!bv && Array.isArray(bv.laws[i]) && bv.laws[i].length === LAW_N && bv.laws[i].every(function (x, j) { return x === L[l.closed](j + 1); });
      } catch (e) { row.app_ok = false; }
      claims.push({ id: row.id, title: l.title, claim: l.claim, row: row }); rep.laws.push(row);
    });
    if (claims.length) priorJudge(claims.map(function (c) { return { id: c.id, title: c.title, claim: c.claim }; })).claims.forEach(function (p, i) { var r = claims[i].row; r.status = p.status; r.method = p.method; r.ok = r.app_ok && r.bada_ok && p.status === "proved" && p.agree; });
    spec.behaviors.forEach(function (b) {
      var ok = false; try { ok = same(L[b.fn].apply(L, JSON.parse(JSON.stringify(b.args))), b.expect); } catch (e) { }
      rep.behaviors.push({ title: b.title, ok: ok });
    });
    // エンジンとの照合 (分数で書けない値): アプリの値を、BadaGPT と未知事前エンジンが自分で計算し直した値と比べる
    (spec.oracles || []).forEach(function (o) {
      var ok = false; try { ok = o.check(L[o.fn].apply(L, JSON.parse(JSON.stringify(o.args))), { E: E, U: U }) === true; } catch (e) { }
      rep.behaviors.push({ title: o.title, ok: ok });
    });
    rep.ok = !rep.error && rep.cases.concat(rep.laws, rep.behaviors).every(function (r) { return r.ok; });
    return rep;
  }
  function logicLine(lg) {
    var good = function (a) { return a.filter(function (r) { return r.ok; }).length + " / " + a.length; };
    return "「" + lg.name + "」の型: " + (lg.error ? lg.error + "。" : "") + "数値の検算 " + good(lg.cases) + " 件 (アプリ・BadaGPT の厳密値・BadaClaude の Bada・未知事前エンジンの証明が合う)、閉じた式 " + good(lg.laws) + " 件 (すべての n について証明)、動作の確認 " + good(lg.behaviors) + " 件";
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
  function crossCheck(meeting, html, checkScript, files, kindId) {
    var inp = inputs(meeting); if (!inp) return null;
    var plan = inp.plan, g = gptAudit(plan, inp.deadline, html, checkScript);
    if (files) { var kc = kitCheck(files); g.checks.push({ id: "G9", title: "ビルド一式", ok: kc.ok, detail: kc.detail }); }
    var logic = kindId ? logicCheck(html, kindId) : null;
    if (logic) g.checks.push({ id: "G10", title: "アプリの計算", ok: logic.ok, detail: logicLine(logic) });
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
    return { plan: plan, deadline: inp.deadline, checks: g.checks, logic: logic, claude: c, rows: rows, agree: agree, prior: prior, failed: failed.length, ok: !failed.length && agree && prior.ok };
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
      ["", "## 4. アプリの計算 (" + (rep.logic ? rep.logic.name + " の型" : "検算なし") + ")", ""],
      !rep.logic ? ["アプリ本体に計算の印 (LOGIC) が無いので、アプリの計算は検算していない。", ""] : [
        "アプリ本体から計算の部分 (`LOGIC`) を取り出して実際に動かし、4 者を比べた: アプリの値、BadaGPT の厳密値 (有理数)、BadaClaude が Bada (`logic.bada`) で計算した値、未知事前エンジンの判定。", "",
        "| 番号 | 内容 | 式・命題 | アプリ | BadaGPT | BadaClaude | 未知事前エンジン | 結果 |", "|:--|:--|:--|:--|:--|:--|:--|:--|"].concat(
        rep.logic.cases.map(function (r) { return "| " + r.id + " | " + r.title + " | `" + r.expr + "` | " + r.app + " | " + r.exact + " | " + r.bada + " | " + STATUS_JA[r.status] + " | " + (r.ok ? "○" : "×") + " |"; }),
        rep.logic.laws.map(function (r) { return "| " + r.id + " | " + r.title + " | `" + r.claim + "` | " + (r.app_ok ? "閉じた式と足し上げが n = 0〜40 で同じ" : "合わない") + " | — | " + (r.bada_ok ? "足し上げ (n = 1〜" + LAW_N + ") が同じ" : "合わない") + " | " + STATUS_JA[r.status] + " (" + r.method + ") | " + (r.ok ? "○" : "×") + " |"; }),
        ["", "動作の確認 (数値でないもの): " + (rep.logic.behaviors.length ? rep.logic.behaviors.map(function (b) { return (b.ok ? "○ " : "× ") + b.title; }).join(" / ") : "なし"), "",
         "未知事前エンジンが証明したのは式と命題であり、アプリのプログラムそのものではない。プログラムは、上の例と n = 0〜40 の範囲で、式と同じ値を返すことを確かめた。", ""]),
      ["## 5. 限界", "", "- 確かめたのは、公表された数値が計算式どおりかどうか (つじつま) である。工数の元の値や計算式そのものが妥当かどうかは、確かめていない。",
       "- BadaGPT・BadaClaude・未知事前エンジンは言語モデルではない。どれも決まった計算を実行する。",
       "- 未知事前エンジンが判定したのは、厳密値が式どおりかどうかである。小数 1 桁への丸めは、命題の型に無いので判定していない。", "- 封印は改変に気づくためのもので、秘密を守るものではない (鍵は公開の組みひも [" + BRAID.join(",") + "] から決まる)。", ""]).join("\n");
  }
  function paperSection(rep) {
    var mk = rep.made, ks = mk && mk.ok ? mk.kind : null, made = mk && mk.ok ? "BadaClaude が Bada の生成プログラム (`audit/maker.bada`) を自分の Bada 処理系で実行して作った (" + mk.steps + " ステップ)。" + (mk.kind.id === "custom" ? "一覧の型ではなく、機能の説明から読み取った部品で組み立てた「" + mk.kind.name + "」(" + kindReason(mk.kind) + "。一覧の型の点数: " + mk.kind.scores + ")。読み取りは決まった言い回しと言葉を探すだけで、文の意味を理解したのではない。" : (mk.kind.id === "suite" ? "いくつかの型を 1 つにまとめたアプリ「" : "アプリの型は「") + mk.kind.name + "」(" + kindReason(mk.kind) + "。点数: " + mk.kind.scores + ")。") + "画面は " + mk.screens.join("・") + " の " + mk.screens.length + " つ。できること: " + ks.does + "。実装していないもの: " + ks.lacks + "。" + (mk.kind.cannot.length ? "要望のうち作れなかったもの: " + mk.kind.cannot.map(function (x) { return "「" + x.word + "」(" + x.why + ")"; }).join("、") + "。" : "") + (mk.kind.fallback ? "要望から作るアプリを読み取れなかったので、汎用の型にした (要望どおりのアプリではない)。" : "")
      : mk ? "BadaClaude の生成プログラムが使えなかった (" + mk.error + ") ので、Mostik の同梱の雛形を使った。" : "作成元は「" + rep.source + "」。BadaClaude は作っていない。";
    var g9 = rep.checks.filter(function (c) { return c.id === "G9"; })[0];
    var md = ["## 8. 製作・検算・封印 (BadaGPT・BadaClaude・未知事前エンジン)", "", "企画が決まったあと、Mostik (橋) につないだローカルのエンジンが製作と検算を受け持った。", "",
      "- アプリ本体: " + made,
      "- ビルド一式 (Android の APK・Windows の EXE・Ubuntu の AppImage / deb): " + (g9 ? (g9.ok ? "BadaGPT が検査した。" + g9.detail + "。" : "BadaGPT の検査で不一致: " + g9.detail + "。") : "検査していない。") + "実際のパッケージは、この一式を GitHub Actions に通すと出来る。",
      "- パッケージ: " + (rep.packages && rep.packages.length ? "アプリの中で、" + rep.packages.map(function (p) { return "`" + p.file + "` (" + p.bytes + " バイト)"; }).join("、") + " を作った。APK は公開の鍵で署名したもの、EXE と deb は既定のブラウザで開くものである。SHA-256 は証明書にある。" : "作れなかった。"),
      "- アプリの計算: " + (rep.logic ? logicLine(rep.logic) + "。" : "検算していない (アプリ本体に計算の印が無い)。"),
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

  // Android のアプリ (Cordova) の中では cordova.js を読み込む (保存にファイルのプラグインを使うため)。ブラウザと Electron では何もしない
  if (typeof document !== "undefined" && typeof location !== "undefined" && document.readyState === "loading" && /^file:\/\/\/android_asset\/|^https:\/\/localhost\//.test(location.href))
    document.write('<scr' + 'ipt src="cordova.js"></scr' + 'ipt>');

  /* ───────────── パッケージ (アプリの中で作る APK・EXE・deb) ───────────── */
  // アプリ本体から、入れて使えるパッケージを作る (src/packager.js)。受け取った成果物でも、同じ HTML からは同じものが出来る。作れなければ null
  var pkCache = { html: null, value: null };
  function packages(files) {
    var html = files && files["index.html"]; if (typeof html !== "string") return null;
    if (pkCache.html === html) return pkCache.value;
    var v = null; try { v = Pk.build(html); } catch (e) { v = null; }
    pkCache = { html: html, value: v };
    return v;
  }
  function packageList(pk) { return pk ? pk.files.map(function (f) { return { file: f.name, kind: f.kind, bytes: f.bytes.length, sha256: E.hex(E.sha256(f.bytes)), note: f.note }; }) : []; }
  // 保存する。ブラウザと Electron ではふつうの保存。Android のアプリ (Cordova) では、ファイルのプラグインで端末に書き込む。done(伝えること) を呼ぶ
  function save(name, data, type, done) {
    done = done || function () { };
    var blob = new Blob([data], { type: type }), c = global.cordova, viaLink = function () {
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      done(c ? "この Android のアプリでは、保存できないことがあります。ブラウザ版 (index.html) を使ってください。" : "");
    };
    if (!c || !c.file || typeof global.resolveLocalFileSystemURL !== "function") return viaLink();
    var dirs = [c.file.externalRootDirectory ? c.file.externalRootDirectory + "Download/" : null, c.file.externalDataDirectory, c.file.dataDirectory].filter(Boolean), i = 0;
    (function next() {
      if (i >= dirs.length) return viaLink();
      var dir = dirs[i++];
      global.resolveLocalFileSystemURL(dir, function (de) {
        de.getFile(name, { create: true, exclusive: false }, function (fe) {
          fe.createWriter(function (w) { w.onwriteend = function () { done("保存しました: " + decodeURI(dir.replace(/^file:\/\//, "")) + name); }; w.onerror = next; w.write(blob); }, next);
        }, next);
      }, next);
    })();
  }

  /* ───────────── 成果物 ───────────── */
  // Mostik の成果物に、検算・再計算のプログラム・証明書を加える。appSource と opts.checkScript は Mostik と同じ
  function deliverables0(meeting, appSource, opts) {
    var plan0 = K.planOf(meeting); if (!plan0) return null;
    var checkScript = opts && opts.checkScript, made = null, external = !!appSource, revision = opts && opts.revision && opts.revision.length ? opts.revision : null;
    if (!appSource) {                                    // 外部の生成 AI のアプリ本体が無ければ、BadaClaude が作る。検査に通らなければ Mostik の雛形
      var lib = libraryOf(REFS, REQUESTS[meeting.msgs[0].text] || plan0.agenda);
      made = claudeMake(lib ? Object.assign({}, plan0, { library: lib }) : plan0);
      if (made.ok) { var mv = K.verifyApp(made.html, plan0, checkScript); if (mv.ok) appSource = { html: made.html, source: "BadaClaude (Bada の生成プログラム maker.bada " + made.version + ")" }; else made = { ok: false, error: "検査に通らない: " + mv.problems.join(" / ") }; }
    }
    var d = K.deliverables(meeting, appSource); if (!d) return null;
    var files = d.files, rep = crossCheck(meeting, files["index.html"], checkScript, files, made && made.ok ? made.kind.id : null);
    rep.made = made; rep.source = d.source;
    var pk = packages(files); rep.packages = packageList(pk);
    var sec = paperSection(rep);
    if (made && made.ok) files["audit/maker.bada"] = made.program;
    files["paper/paper.md"] += "\n" + sec.md;
    files["paper/paper.tex"] = files["paper/paper.tex"].replace("\\end{document}", function () { return sec.tex + "\n\\end{document}"; });
    files["audit/audit.md"] = auditMd(rep);
    files["audit/estimate.bada"] = rep.claude.src;
    if (rep.logic) files["audit/logic.bada"] = rep.logic.bada;
    var rp = REPORTS[meeting.msgs[0].text] || null;
    if (rp) { files["paper/paper.md"] += reportSection(rp); if (!rp.fromRefs) files["report/report.txt"] = rp.text; }
    var refs = REFS.slice();
    if (refs.length) { files["paper/paper.md"] += referencesSection(refs); refs.forEach(function (r, i) { files[refFile(r, i)] = r.text; }); }
    var cn = opts && opts.council && opts.council.turns && opts.council.turns.length ? opts.council : null;
    var tech = opts && opts.tech === false ? null : Tech.discuss(requestOf(meeting));          // ソースコードの技法 (同梱の技法集から)
    if (tech) { files["council/techniques.md"] = tech.md; files["paper/paper.md"] += techSection(tech); }
    Evolve.remember(requestOf(meeting));
    var evo = tech && Evolve.status().gen > 0 ? { generation: Evolve.status().gen, words: Evolve.status().words, used: evolveUsed(tech) } : null;      // 自己進化 (世代が進んでいるときだけ記録する)
    if (evo) { files["council/evolution.md"] = Evolve.md(evo.used); files["paper/paper.md"] += "\n## 自己進化\n\nBadaMostik は、提出されたレポート (参考文献) から、技法集の技法に結びつく言葉を覚える。この成果物を作ったときは第 " + evo.generation + " 世代で、覚えた言葉は " + evo.words + " 個であった。" + (evo.used.length ? "この会議では、覚えた言葉によって選ばれた技法がある (" + evo.used.map(function (u) { return u.name + ": " + u.words.join("・"); }).join(" / ") + ")。" : "この会議では、覚えた言葉は使われなかった。") + "覚えるのは言葉と技法の結びつきだけで、レポートの文を数えて決めている。プログラム自身を書き換えるものでも、言語モデルの学習でもない。記録は `council/evolution.md` にある。\n"; }
    var comp = opts && opts.company === false ? null : companyFinal(meeting, rep, files, made, appSource, cn, tech, refs);      // 役職ごとの審議と決裁
    if (comp) comp.actions.forEach(function (x) { if (x.whatif) x.whatif.adoptable = x.whatif.resolved && !(x.whatif.kind === "split" && external); });
    if (revision) { files["council/revision.md"] = revisionMd(revision, requestOf(meeting), rep, comp, external); files["paper/paper.md"] += revisionSection(revision, rep); }
    if (comp) { files["council/ringi.md"] = Company.ringi(comp, requestOf(meeting), rep.plan); files["council/actions.md"] = Company.actionsMd(comp.actions, requestOf(meeting), rep.plan); files["paper/paper.md"] += companySection(comp); }
    var ag = comp && Agent.enabled() && !(opts && opts.agent === false) ? Agent.inspect({ final: true, checks: rep.checks, stamps: comp.stamps, kind: made && made.ok ? { name: made.kind.name, cannot: (made.kind.cannot || []).map(function (x) { return x.word || x; }), fallback: !!made.kind.fallback } : made ? { name: "Mostik の雛形", cannot: [], fallback: true } : null,
      council: cn ? { used: true, ok: cn.ok === true, reduced: cn.reduced === true } : null, revision: revision, evolution: evo, related: repoSearch(requestOf(meeting), 3) }) : null;      // エージェント (検査官) の最終の点検
    if (ag) { var qs = quantumSearch(requestOf(meeting), 3); files["council/disclosure.md"] = disclosure(true) + "\n## この会議での擬似量子の探索\n\n```\n" + quantumText(requestOf(meeting)) + "\n```\n"; ag.quantum = { n: qs.n, N: qs.N, entries: qs.entries, marked: qs.M, iterations: qs.iterations, p: qs.p, theory: qs.theory, agree: qs.agree, kernel: qs.kernel }; }
    if (ag) { files["council/agent.md"] = Agent.md(ag, requestOf(meeting)); files["paper/paper.md"] += "\n## エージェント (検査官) の点検\n\n検算・稟議・製作の結果を、決まった規則で「異常」「逸脱」「未確認」に分けて並べた。異常 " + ag.counts.err + " 件・逸脱 " + ag.counts.dev + " 件・未確認 " + ag.counts.unk + " 件で、判定は「" + ag.verdict + "」である。これは冷たい口調の参加者として書いたもので、人工知能が考えたものではない。記録は `council/agent.md` にある。\n"; }
    if (cn) { files["council/discussion.md"] = Council.minutes(cn, requestOf(meeting)); files["paper/paper.md"] += councilSection(cn); }
    if (!(opts && opts.summary === false)) files["council/summary.html"] = summaryHtml({ request: requestOf(meeting), rep: rep, name: d.name, source: d.source, title: madeInfo(files["index.html"]).title, comp: comp, agent: ag, evo: evo, tech: tech, revision: revision, council: cn, files: Object.keys(files).sort() });      // 会議のまとめ (1 ページ)
    var paperSeal = sealText(files["paper/paper.md"]), hashes = {};
    Object.keys(files).sort().forEach(function (n) { hashes[n] = E.hex(E.sha256(files[n])); });
    var cert = sealCert({ issuer: "BadaMostik " + VERSION + " (Mostik + BadaGPT + BadaClaude + 未知事前エンジン " + U.VERSION + ")", kit: d.name, agenda: rep.plan.agenda,
      app_made_by: d.source, app_kind: made && made.ok ? { id: made.kind.id, name: made.kind.name, chosen_by: kindReason(made.kind), scores: made.kind.scores, spec: made.kind.spec || null, parts: made.kind.suite || null, cannot: made.kind.cannot, fallback: made.kind.fallback } : null,
      app_logic: rep.logic ? { ok: rep.logic.ok, cases: rep.logic.cases.map(function (r) { return { id: r.id, claim: r.expr + " = " + r.exact, app: r.app, status: r.status, ok: r.ok }; }),
        laws: rep.logic.laws.map(function (r) { return { id: r.id, claim: r.claim, status: r.status, ok: r.ok }; }), behaviors: rep.logic.behaviors } : null,
      references: refs.length ? refs.map(function (r, i) { return { name: r.name, kind: r.kind, chars: r.chars, sha256: r.sha256, hints: r.hints, file: refFile(r, i) }; }) : null,
      report: rp ? { title: rp.title, chars: rp.chars, sha256: rp.sha256, how: rp.how, hints: rp.hints.map(function (h) { return { id: h.id, name: h.name, count: h.count, quotes: h.quotes }; }), agenda: rp.agenda } : null,
      revision: revision ? { adopted: revision.map(function (r) { return { role: r.role, change: r.change, before: r.before, after: r.after }; }), note: "稟議の指摘を受けて、企画の数値を改訂した。会議の発言の文面は、改訂の前のままである。", file: "council/revision.md" } : null,
      company: comp ? { decision: comp.decision, counts: comp.counts, stamps: comp.stamps.map(function (s) { return { id: s.id, role: s.name, stamp: s.stamp }; }), file: "council/ringi.md",
        followups: comp.actions.map(function (x) { return { role: x.role, stamp: x.stamp, owner: x.owner, action: x.action, done: null, trial: x.whatif ? { change: x.whatif.change, before: x.whatif.before, after: x.whatif.after, resolved: x.whatif.resolved } : null }; }), followups_file: "council/actions.md" } : null,
      agent: ag ? { verdict: ag.verdict, counts: ag.counts, findings: ag.findings, quantum_search: ag.quantum, disclosure: "council/disclosure.md", note: "検算と稟議の結果を、決まった規則で並べたもの。人工知能の判断ではない。", file: "council/agent.md" } : null,
      evolution: evo ? { generation: evo.generation, learned_words: evo.words, used_here: evo.used, note: "提出されたレポートから、技法に結びつく言葉を覚えたもの。プログラムの書き換えや、言語モデルの学習ではない。", file: "council/evolution.md" } : null,
      engines: Family.MEMBERS.map(function (m) { return { id: m.id, name: m.name, from: m.from }; }),
      techniques: tech ? tech.matches.map(function (m) { return { id: m.id, name: m.name, matched: m.words, checked: m.checked }; }) : null,
      council: cn ? { model: cn.model, app_made_by_council: cn.ok === true, turns: cn.turns.map(function (t) { return { role: t.role, label: t.label, chars: t.text.length }; }), log: cn.report, claims: (cn.claims || []).map(function (x) { return { claim: x.claim, status: x.status, by: x.by || "" }; }), reduced: cn.reduced === true, code_samples: cn.code || null, file: "council/discussion.md" } : null,
      verdict: rep.ok ? "consistent" : "inconsistent", checks: rep.checks.map(function (c) { return { id: c.id, title: c.title, ok: c.ok }; }),
      recomputed_in_bada: rep.claude.ok ? rep.claude.values : null, three_way_agreement: rep.agree,
      unknown_prior: rep.prior.claims.map(function (p) { return { id: p.id, claim: p.claim, status: p.status }; }),
      packages: rep.packages, paper_seal: paperSeal, paper_seal_checked_by_badaclaude: claudeCheckSeal(files["paper/paper.md"], paperSeal), files: hashes,
      note: "確かめたのは数値のつじつまである。封印は改変に気づくためのもので、秘密を守るものではない。" });
    files["audit/certificate.json"] = JSON.stringify(cert, null, 2) + "\n";
    var z = K.zip(files);
    return { plan: d.plan, name: d.name, source: d.source, files: files, packages: pk, zip: z, sha256: E.hex(E.sha256(z)), audit: rep, certificate: cert, council: cn ? { model: cn.model, ok: cn.ok === true, turns: cn.turns.length, error: cn.error || "" } : null, revision: revision, evolution: evo, agent: ag ? { verdict: ag.verdict, counts: ag.counts, findings: ag.findings, turn: Agent.turn(ag) } : null,
      company: comp ? { decision: comp.decision, counts: comp.counts, roles: comp.stamps.length, conditions: comp.conditions.map(function (s) { return s.name; }), returned: comp.returned.map(function (s) { return s.name; }), actions: comp.actions, turns: Company.turns(comp).concat(Company.actionsTurn(comp.actions) ? [Company.actionsTurn(comp.actions)] : []) } : null };
  }
  /* 会議のまとめ: 検算・稟議・対応・点検・技法・自己進化を、1 ページの HTML にする (外部の資源もスクリプトも使わない。開けば読める) */
  function hx(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function summaryHtml(x) {
    var rep = x.rep, p = rep.plan, comp = x.comp, ag = x.agent, COL = { "承認": "ok", "条件付き承認": "warn", "差し戻し": "bad", "保留": "mut", "適合": "ok", "監視を続ける": "warn", "不適合": "bad", "異常": "bad", "逸脱": "warn", "未確認": "mut", "参照": "mut" };
    var tag = function (t) { return '<span class="tag ' + (COL[t] || "mut") + '">' + hx(t) + "</span>"; };
    var table = function (head, rows) { return rows.length ? '<div class="scroll"><table><thead><tr>' + head.map(function (h) { return "<th>" + hx(h) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" : '<p class="mut">ありません。</p>'; };
    var sec = function (id, title, body) { return '<section id="' + id + '"><h2>' + hx(title) + "</h2>" + body + "</section>"; };
    var cards = [["検算", rep.ok ? "すべて一致" : "不一致 " + rep.failed + " 件", rep.ok ? "ok" : "bad"]];
    if (comp) cards.push(["社長の決裁", comp.decision, COL[comp.decision]]);
    if (ag) cards.push(["検査官の判定", ag.verdict, COL[ag.verdict]]);
    cards.push(["期間", p.total_weeks + " 週間・" + p.team + " 人", "mut"]);
    var acts = comp ? comp.actions : [], out = [];
    out.push(sec("app", "作ったもの", "<p><b>" + hx(x.title) + "</b> (" + hx(x.source) + ")</p><p>要望: " + hx(x.request) + "</p><p>初版の機能: " + hx(p.features.map(function (f) { return f.name; }).join("、")) + (p.later.length ? "<br>次期に回した機能: " + hx(p.later.map(function (f) { return f.name; }).join("、")) : "") + "<br>対応環境: " + hx(p.platforms.join("・")) + "・合計 " + hx(p.estimate.person_weeks) + " 人週</p>" +
      (x.council ? "<p>Claude (" + hx(x.council.model) + ") と会議をした。" + (x.council.ok ? "アプリ本体は、その会議で作ったものである。" : "Claude が作ったアプリ本体は使えなかった。") + "</p>" : "")));
    if (x.revision) out.push(sec("revision", "採用した改訂案", table(["指摘した役職", "変えたこと", "改訂の前", "改訂のあと"], x.revision.map(function (r) { return [hx(r.role), hx(r.change), hx(r.before), hx(r.after)]; })) + '<p class="mut">会議の発言の文面は、改訂の前のままです。人を実際に手配できるかは、確かめていません。</p>'));
    if (acts.length) out.push(sec("actions", "することの一覧 (条件と差し戻しへの対応)", table(["済", "役職", "判定", "指摘", "担当", "すること", "確かめ方"], acts.map(function (a) { return ['<input type="checkbox" aria-label="' + hx(a.role) + ' の対応が済んだ">', hx(a.role), tag(a.stamp), hx(a.issue), hx(a.owner), hx(a.action) + (a.whatif ? '<br><span class="mut">試算: ' + hx(a.whatif.change) + " → " + hx(a.whatif.after) + "。" + hx(a.whatif.result) + "</span>" : ""), hx(a.confirm)]; })) +
      '<p class="mut">済の印は、このページを閉じると消えます (保存しません)。BadaMostik は、対応が済んだかどうかを確かめていません。</p>'));
    if (ag) out.push(sec("agent", "エージェント (検査官) の点検", "<p>判定: " + tag(ag.verdict) + " — 異常 " + ag.counts.err + " 件・逸脱 " + ag.counts.dev + " 件・未確認 " + ag.counts.unk + " 件</p>" + table(["区分", "場所", "内容"], ag.findings.map(function (f) { return [tag(f.level), hx(f.where), hx(f.text)]; })) + '<p class="mut">検算と稟議の結果を、決まった規則で並べたものです。人工知能が考えたものではありません。</p>'));
    if (comp) out.push(sec("ringi", "役職ごとの審議 (稟議)", "<p>承認 " + comp.counts.ok + " 件・条件付き承認 " + comp.counts.cond + " 件・差し戻し " + comp.counts.back + " 件・保留 " + comp.counts.hold + " 件</p>" + table(["役職", "視点", "判定", "根拠"], comp.stamps.map(function (st) { return [hx(st.name), hx(st.view), tag(st.stamp), hx(st.remark)]; })) + '<p class="mut">役職ごとの規則を、企画の数値と検算の結果に当てはめたものです。人や言語モデルの判断ではありません。</p>'));
    out.push(sec("audit", "検算", table(["番号", "項目", "結果", "内容"], rep.checks.map(function (c) { return [hx(c.id), hx(c.title), tag(c.ok ? "承認" : "差し戻し").replace(/>[^<]+</, ">" + (c.ok ? "一致" : "不一致") + "<"), hx(c.detail)]; }))));
    if (x.tech) out.push(sec("tech", "ソースコードの技法", table(["技法", "選んだ理由", "検算"], x.tech.matches.map(function (m) { return [hx(m.name), m.words.length ? "要望に「" + hx(m.words.join("」「")) + "」がある" + (m.learned && m.learned.length ? " (覚えた言葉: " + hx(m.learned.join("・")) + ")" : "") : "どのアプリにも要る (基本)", m.checked ? "合格" : "不合格"]; }))));
    if (x.evo) out.push(sec("evolution", "自己進化", "<p>第 " + x.evo.generation + " 世代・覚えた言葉 " + x.evo.words + " 個。" + (x.evo.used.length ? "この会議では、覚えた言葉で技法を選んだ: " + hx(x.evo.used.map(function (u) { return u.name + " (" + u.words.join("・") + ")"; }).join("、")) : "この会議では、覚えた言葉は使われなかった。") + '</p><p class="mut">覚えるのは、言葉と技法の結びつきだけです。</p>'));
    out.push(sec("files", "成果物のファイル", "<p>" + x.files.length + " 個 (このページを除く)。証明書 <code>audit/certificate.json</code> に、それぞれのハッシュがあります。</p><ul class=\"files\">" + x.files.map(function (n) { return "<li><code>" + hx(n) + "</code></li>"; }).join("") + "</ul>"));
    return '<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>会議のまとめ — ' + hx(x.title) + "</title>\n<style>\n" +
      ":root { --bg:#0f1218; --panel:#171c27; --line:#2a3348; --fg:#e8ebf2; --mut:#93a0b8; --ok:#6fd49a; --warn:#ffb86b; --bad:#ff7b7b; }\n@media (prefers-color-scheme: light) { :root { --bg:#f6f7fa; --panel:#fff; --line:#d5dae6; --fg:#1a2030; --mut:#5b6780; --ok:#1c7f4a; --warn:#9a5b00; --bad:#b3261e; } }\n" +
      "* { box-sizing: border-box; } body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.7 system-ui, sans-serif; } main { max-width: 980px; margin: 0 auto; padding: 16px; }\n" +
      "h1 { font-size: 20px; margin: 4px 0 12px; } h2 { font-size: 16px; margin: 28px 0 8px; border-bottom: 1px solid var(--line); padding-bottom: 4px; } p { margin: 6px 0; } .mut { color: var(--mut); font-size: 13px; }\n" +
      ".cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; } .card { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; } .card b { display: block; font-size: 17px; } .card.ok b { color: var(--ok); } .card.warn b { color: var(--warn); } .card.bad b { color: var(--bad); }\n" +
      "nav { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 12px 0; font-size: 13px; } a { color: inherit; }\n" +
      ".scroll { overflow-x: auto; } table { border-collapse: collapse; width: 100%; font-size: 13px; } th, td { border: 1px solid var(--line); padding: 5px 8px; text-align: left; vertical-align: top; } th { background: var(--panel); white-space: nowrap; }\n" +
      ".tag { display: inline-block; border: 1px solid currentColor; border-radius: 999px; padding: 0 8px; font-size: 12px; white-space: nowrap; } .tag.ok { color: var(--ok); } .tag.warn { color: var(--warn); } .tag.bad { color: var(--bad); } .tag.mut { color: var(--mut); }\n" +
      ".files { columns: 2 260px; padding-left: 18px; font-size: 13px; } code { font-size: 12px; }\n</style>\n</head>\n<body>\n<main>\n<h1>会議のまとめ — " + hx(x.title) + "</h1>\n" +
      '<div class="cards">' + cards.map(function (c) { return '<div class="card ' + c[2] + '"><span class="mut">' + hx(c[0]) + "</span><b>" + hx(c[1]) + "</b></div>"; }).join("") + "</div>\n" +
      "<nav>" + out.map(function (h) { var m = /<section id="([^"]+)"><h2>([^<]+)</.exec(h); return '<a href="#' + m[1] + '">' + m[2] + "</a>"; }).join("") + "</nav>\n" + out.join("\n") +
      '\n<p class="mut">BadaMostik ' + VERSION + " が、成果物「" + hx(x.name) + "」といっしょに作ったページです。このページは、ほかのファイルの内容を並べ直したもので、新しい判断は加えていません。</p>\n</main>\n</body>\n</html>\n";
  }
  /* 改訂案の採用。会議の決定 (企画・見積り・日程) の数値を、改訂案のものに置き換えた会議を作る (元の会議は変えない。発言の文面はそのまま) */
  function amendMeeting(meeting, plan2) {
    var msgs = JSON.parse(JSON.stringify(meeting.msgs)), last = function (kinds) { for (var i = msgs.length - 1; i >= 0; i--) if (kinds.indexOf(msgs[i].kind) >= 0) return msgs[i]; return null; };
    var p = last(["propose", "revise"]), e = last(["estimate"]), sc = last(["schedule"]); if (!p || !e || !sc) return null;
    p.data.features = plan2.features; e.data.estimate = plan2.estimate; e.data.team = plan2.team; sc.data.milestones = plan2.milestones; sc.data.total_weeks = plan2.total_weeks;
    var m = Object.create(meeting); m.msgs = msgs; if (typeof m.decided !== "function") m.decided = function () { return decided(msgs); };
    return m;
  }
  function revisionMd(rev, request, rep, comp, external) {
    return "# 改訂の記録 (稟議の指摘を受けて採用した改訂案)\n\n件名: " + rep.plan.agenda + "\n\n要望: " + String(request || "").trim() + "\n\n" +
      "稟議で付いた指摘のうち、利用者が採用を選んだ改訂案 " + rev.length + " 件を、企画に反映しました。**この成果物の企画・見積り・日程・検算・稟議は、改訂のあとの数値で作り直したものです。** 会議の発言の文面 (議事録) は、改訂の前のままです。改訂案は、役職ごとの規則と見積りの式から計算したもので、人や言語モデルの判断ではありません。\n\n" +
      "| 順 | 指摘した役職 | 変えたこと | 改訂の前 | 改訂のあと |\n|---|---|---|---|---|\n" + rev.map(function (r, i) { return "| " + (i + 1) + " | " + r.role + " | " + r.change + " | " + r.before + " | " + r.after + " |"; }).join("\n") + "\n\n" +
      "改訂のあとの検算: " + (rep.ok ? "すべて合った" : "合わない項目がある (" + rep.failed + " 件)") + " (`audit/audit.md`)。" + (comp ? "改訂のあとの稟議: 社長の決裁は「" + comp.decision + "」(承認 " + comp.counts.ok + "・条件付き承認 " + comp.counts.cond + "・差し戻し " + comp.counts.back + "・保留 " + comp.counts.hold + ")。" : "") + "\n\n" +
      "注意: 人数を増やす改訂では、見積りの式の上で、期間が人数に反比例して縮みます。引き継ぎや相談の手間は、式に入っていません。実際に人を手配できるかは、確かめていません。\n" +
      (external ? "\nアプリ本体は、外 (生成 AI や Claude との会議) で作られたものなので、作り直していません。アプリの中に日程や人数が書かれている場合は、改訂の前のままです。\n" : "\nアプリ本体は、同梱のエンジンが、改訂のあとの企画から作り直しました。\n");
  }
  function revisionSection(rev, rep) {
    return "\n## 稟議の指摘を受けた改訂\n\n稟議で付いた指摘のうち、利用者が採用を選んだ改訂案 " + rev.length + " 件を企画に反映し、見積り・日程・検算・稟議を作り直した (" + rev.map(function (r) { return r.role + ": " + r.change; }).join(" / ") + ")。この論文の数値は、改訂のあとのものである。改訂案は規則と見積りの式から計算したもので、実際に人を手配できるかは確かめていない。記録は `council/revision.md` にある。\n";
  }
  /* 成果物を作る。opts.adopt = "all" | [役職の id か名前] を渡すと、その役職の指摘に対する改訂案 (解けるもの) を採用して、作り直す
   * ("all" は、ほかの役職の判定を悪くしない案だけを採る。機能を分ける案は、外から渡されたアプリ本体があるときは採らない) */
  var LAST = null;
  function deliverables(meeting, appSource, opts) {
    var d = deliverables0(meeting, appSource, opts), want = opts && opts.adopt, log = [], m = meeting;
    LAST = { meeting: meeting, appSource: appSource, opts: opts || {} };
    if (!d || !want || !d.company) return d;
    for (var k = 0; k < 6; k++) {
      var x = d.company.actions.filter(function (a) { return a.whatif && a.whatif.adoptable && (want === "all" ? !a.whatif.worse : want.indexOf(a.id) >= 0 || want.indexOf(a.role) >= 0); })[0];
      if (!x) break;
      var m2 = amendMeeting(m, x.whatif.plan); if (!m2) break;
      var d2 = deliverables0(m2, appSource, Object.assign({}, opts, { revision: log.concat([{ id: x.id, role: x.role, change: x.whatif.change, before: x.whatif.before, after: x.whatif.after }]) }));
      if (!d2 || !d2.audit.ok) break;                     // 作り直した成果物が検算に合わなければ、採らない
      m = m2; d = d2; log = d2.revision;
    }
    return d;
  }
  // いま出来ている成果物に、改訂案を採用して作り直す (前に採用したものは残る) → 成果物。作っていなければ null
  function adopt(ids) {
    if (!LAST) return null;
    var prev = LAST.opts.adopt, want = ids === "all" || prev === "all" ? "all" : (Array.isArray(prev) ? prev : []).concat(ids || []);
    return deliverables(LAST.meeting, LAST.appSource, Object.assign({}, LAST.opts, { adopt: want }));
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
    var f = d && d.files || {}, out = [], pk = f["audit/certificate.json"] ? (d.packages || packages(f)) : null;
    if (pk) pk.files.forEach(function (p) { out.push(["📦 " + p.label, p.name, p.bytes, p.type]); });
    if (f["audit/audit.md"]) out.push(["検算の報告 (Markdown)", d.name + "-audit.md", f["audit/audit.md"], "text/markdown;charset=utf-8"]);
    if (f["audit/estimate.bada"]) out.push(["再計算 (Bada)", d.name + "-estimate.bada", f["audit/estimate.bada"], "text/plain;charset=utf-8"]);
    if (f["audit/logic.bada"]) out.push(["アプリの検算 (Bada)", d.name + "-logic.bada", f["audit/logic.bada"], "text/plain;charset=utf-8"]);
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
          if (!t) return "BadaClaude につながっています (このアプリの中で動きます。通信しません)。初めて使うときに知識ベースを読み込みます。\n  /claude ゼータ関数とベータ関数の関係は?\n  /claude 計算 zeta(2)\n  /claude ベル状態を作って\n  /claude 論文を作成して (先に /gpt で Σ の等式を扱っておく)\n  /claude file 名前 — 直前に作ったファイルの中身を表示する\n  /claude 拡張 <質問> — BadaClaude の答えを、小さなニューラルネットワーク (Bada::NN) に覚えさせ、その網が作った文も並べる (/claude 超人工知能 で、できることと、できないことの説明)";
          var CNOTE = "(これは、本物の超人工知能ではありません。本物の超人工知能を作る方法は、だれにも分かっておらず、このアプリにも入っていません。BadaClaude の頭脳は、同梱の文書から答えを探す仕組みで、Bada::NN は、その答えの語の並びを覚えるだけの、小さな網です。考えたり、未知のことを知ったりは、していません。)";
          if (/^(?:超人工知能|超知能|asi)$/i.test(t)) return ["BadaClaude 拡張 — できることと、できないこと", "", "できること:", "  ● BadaClaude の頭脳 (brain.bada) が、同梱の文書から、質問に近い記述を探して答える。", "  ● その答えを、小さなニューラルネットワーク Bada::NN (重み 1 万数千個ほど) が覚え、覚えた語を並べて文を作る (/claude 拡張 <質問>)。", "  ● 質問を重ねるほど、覚える文章が増える (アプリを閉じるまで)。", "", "できないこと:", "  ● 本物の超人工知能になること。人より賢く考える仕組みは、ここにはありません。", "  ● 文書に無いことを、正しく答えること。未来を予測すること。未解決の問題を解くこと。", "  ● 意味を理解すること。Bada::NN が作る文は、語の並びをまねたもので、読めないことが多いです。", "", CNOTE].join("\n");
          var mx = t.match(/^(?:拡張|extend)\s+([\s\S]+)$/i);
          if (mx) { var xr = askClaude(mx[1]); claudeNN.texts.push(xr.text); if (claudeNN.texts.length > 40) claudeNN.texts.shift();
            var xc = new NN.Chat({ seed: 42 }), xi; claudeNN.texts.forEach(function (x) { xc.learn(x, "BadaClaude"); });
            try { xi = xc.train({ epochs: 8, maxSamples: 4000 }); } catch (xe) { return xr.text + "\n\n(Bada::NN は、この答えからは学習できませんでした: " + xe.message + ")\n" + CNOTE; }
            claudeNN.chat = xc; var xg = xc.reply(mx[1], { length: 24 });
            return ["【BadaClaude の答え】", xr.text, "", "【Bada::NN が、BadaClaude の答え " + claudeNN.texts.length + " 個を覚えて作った文】", xg.generated.text, "", "学習: 単位 " + xi.tokens + " 個 · 語彙 " + xi.vocab + " 種類 · 見本 " + xi.samples + " 個 × 8 世代 · 損失 " + NN.fx(xi.history[0], 4) + " → " + NN.fx(xi.history[xi.history.length - 1], 4) + " · 質問の H = " + NN.fx(xg.questionEntropy, 4) + "、作った文の H = " + NN.fx(xg.generated.entropy, 2), CNOTE].join("\n"); }
          if (m) { var f = claudeFiles.filter(function (x) { return x.name === m[1]; })[0]; return f ? f.text : "そのファイルはありません。" + (claudeFiles.length ? "あるのは: " + claudeFiles.map(function (x) { return x.name; }).join("、") : "まだファイルを作っていません。"); }
          var r = askClaude(t);
          return (r.carried ? "(BadaGPT で扱った主張を引き継ぎました: " + r.carried + ")\n\n" : "") + r.text +
            (r.files.length ? "\n\n作ったファイル: " + r.files.join("、") + "\n中身は /claude file " + r.files[0] + " で表示できます。" : "");
        } },
      { id: "prior", name: "未知事前エンジン", description: "判定役。命題を 証明 / 反証 / 不明 に分ける。/prior 6 | n^3 - n、/prior sum(k=1..n, 2k-1) = n^2、/prior 想像、/prior 交信、/prior zeta(2) など",
        onCommand: function (args) {
          var t = String(args || "").trim(), m = t.match(/^(?:交信|exchange)\s*(\d*)$/i);
          if (!t) return "未知事前エンジン " + U.VERSION + " につながっています (このアプリの中で動きます。通信しません)。判定できる命題は 4 つの型です。\n  /prior sum(k=1..n, 2k-1) = n^2 — 多項式の和 (帰納法)\n  /prior 6 | n^3 - n — 整除性 (剰余系の全数検査)\n  /prior (x+1)^2 = x^2 + 2x + 1 — 多項式の恒等式\n  /prior collatz(1..1000) — 有限の範囲のコラッツ\n  /prior 想像 — 命題を想像して判定する\n  /prior 交信 — 想像した命題を二進のフレームで送り、受け手が判定し直す\n  /prior zeta(2) ・ /prior zeros(0..50) ・ /prior grover(8, 77) — プラグイン\nどの型にも当てはまらない命題は「不明」と答えます。";
          if (/^(プラグイン|plugins?)$/i.test(t)) return ["会議の判定役 (予知プラグイン): " + FORESIGHT.length + " 個。Claude との会議で、作る前に、発言の中の式を判定します。", ""].concat(FORESIGHT.map(function (x) { return "  ● " + x.name + " (" + x.id + ") — " + x.description; }), ["", "足すには: BadaMostikLink.foresightAdd({ id, name, description, judge(文章) → [{claim, status, method}] })"]).join("\n");
          if (m) return priorExchange(Math.max(1, Math.min(+m[1] || 6, 12)));
          return priorText(U.respondLocal(t));
        } },
      { id: "mostik", name: "Mostik (橋)", description: "BadaGPT・BadaClaude・未知事前エンジンの接続。決定の発言に検算の結果を注記し、議事録に 1 節を加える。/mostik で状態を表示",
        onCommand: function (args, ctx) {
          var docs; try { docs = brain ? brain.docs : null; } catch (e) { docs = null; }
          if (/^(型|かた|kinds?)$/i.test(String(args || "").trim())) return ["BadaClaude が作れるアプリの型 (" + Kinds.LIST.length + " 種類)。議題に手がかりの言葉があると、その型になります。", ""].concat(Kinds.LIST.map(function (k) {
            return "  ● " + k.name + " — " + k.does + "。\n      手がかり: " + (k.keys.length ? k.keys.join("・") : "(ほかの型に当てはまらないとき)") + " / 検算: 数値 " + k.cases.length + " 件・閉じた式 " + k.laws.length + " 件・動作 " + (k.behaviors.length + (k.oracles || []).length) + " 件";
          }), ["", "一覧に無いアプリ: 議題に機能の説明を書くと (例: 「読書記録アプリ。本の題名、著者、読んだ日、評価、感想を記録して、月ごとの冊数と平均を見たい」)、読み取った項目と部品から組み立てます。",
            "  項目の型: 文字・長い文・数・お金・日付・時刻・分類・チェック / 集計と部品: 合計・平均・最小と最大・グラフ・月ごと・分類ごと・残りの日数・順位・済みの割合・抽選・タイマー・数取り",
            "  読み取りを試すには /mostik 読む <説明>", "", "思念波 (文字を送らない) の会議では、議題の文章は送らず、型の番号 (4 つまで) と分野の番号を送ります。項目の説明 (組み立て) は伝わりません。"]).join("\n");
          var rr = String(args || "").trim().match(/^(?:レポート|論文|report|paper)\s*([\s\S]*)$/i);
          if (rr) return rr[1].trim() ? reportNote(readReport(rr[1])).replace("この議題で会議を始めます。", "(試し読みです。会議は始めません。発言の欄にレポートを貼って「発言する」を押すと、会議が始まります)") :
            "参考文献: 「📎 参考文献を追加」で PDF・Word・ソースコード・文書のファイルを選ぶと、参考文献として保存します (発言の欄には入れません)。作りたいアプリを発言の欄に書いて「発言する」を押すと、参考文献を添えて会議を始めます。「参考文献から議題を作って会議を始める」を押すと、参考文献から議題を読み取ります。\nレポートや論文から作る: 発言の欄にレポートや論文の本文を貼り付けて「発言する」を押しても、作るアプリの手がかりを読み取って議題にし、会議から製作まで進めます。\n  200 文字以上の文章か、先頭に「レポート:」「論文:」と書いた文章を、レポートとして読みます。\n  試し読み: /mostik レポート <本文>";
          var rd = String(args || "").trim().match(/^(?:読む|よむ|read)\s*([\s\S]*)$/i);
          if (rd) {
            if (!rd[1].trim()) return "/mostik 読む <アプリの説明> — 説明文から、どんな項目と機能を読み取るかを表示します (会議を始める前に試せます)。\n  例: /mostik 読む 読書記録アプリ。本の題名、著者、読んだ日、評価、感想を記録して、月ごとの冊数と平均を見たい";
            var sp = readSpec(rd[1]), kd0 = chooseKind({ agenda: rd[1], domain: "" });
            if (!sp || !kd0) return "説明を読み取れませんでした。";
            return ["BadaClaude が Bada のプログラム (reader.bada) で読み取った結果:", specText(sp), "",
              kd0.id === "custom" ? "→ この説明を議題にすると、一覧に無いアプリとして、上の項目と部品から組み立てます。" : kd0.score > 0 ? "→ この説明を議題にすると、一覧の「" + kd0.name + "」の型になります (" + kindReason(kd0) + ")。説明のとおりに組み立てたいときは、「項目: A、B、C」の形で書くか、項目を 3 つ以上並べてください。" : "→ 項目も部品も読み取れないので、会議が決めた分野の型 (どれでもなければ「記録」) になります。",
              "", "読み取りは、決まった言い回し (「A、B、C を記録」「項目: A、B」) と言葉 (合計・平均・グラフ・月ごと・期限・ランキング・抽選・タイマー・カウンター など) を探すだけです。文の意味は分かりません。"].join("\n");
          }
          var rep = crossCheck(shim(ctx)), kd = rep ? chooseKind(rep.plan) : null;
          return ["BadaMostik " + VERSION + " — Mostik (橋) につないだエンジン", "  ● BadaGPT — 検証役: 見積りとアプリの計算の厳密な検算、ビルド一式の検査、証明書の封印 (命令 /gpt)",
            "  ● BadaClaude — 製作と照合の役: アプリの型を選んで本体を作る、Bada での再計算、論文の封印の確認、相談 (命令 /claude)。頭脳は" + (docs ? "起動済み (文書 " + docs + " 件)" : "まだ起動していません (初めての /claude で起動します)"),
            "  ● 未知事前エンジン " + U.VERSION + " — 判定役: 見積りの厳密値とアプリの式を命題にして 証明 / 反証 / 不明 を決める、学習の型の見本の問題を想像する、二進のフレームでの交信 (命令 /prior)",
            "", rep ? "この会議の検算: " + summary(rep) : "この会議は、まだ決定していません。", kd ? "この会議で作るアプリ: " + kindLabel(kd) + " (" + kindReason(kd) + ")" : "", "型の一覧は /mostik 型 · 説明文の読み取りを試すには /mostik 読む <説明>"].join("\n");
        },
        onMessage: function (m, ctx) { if (m.kind !== "decide") return null; var rep = crossCheck(shim(ctx)), kd = rep ? chooseKind(rep.plan) : null; return rep ? summary(rep) + (kd ? " · 作るアプリ: " + kindLabel(kd) + " (" + kindReason(kd) + ")" : "") : null; },
        onMinutes: function (ctx) {
          var rep = crossCheck(shim(ctx)); if (!rep) return null;
          return [summary(rep), "", "| 番号 | 項目 | 結果 |", "|:--|:--|:--|"].concat(rep.checks.map(function (c) { return "| " + c.id + " | " + c.title + " | " + (c.ok ? "○ 一致" : "× 不一致") + " |"; })).join("\n");
        } }
    ].concat([{ id: "vision", name: "画像の読み取り", description: "図を、形と関係の言葉に直す。/vision 舞台　/vision 菱形　/vision 消去 (見本の絵)。自分の画像は「🖼 画像を調べる」から",
        onCommand: function (args) {
          var t = String(args || "").trim();
          if (/^(九九|kuku)$/.test(t)) return ["九九の表 (1〜9 どうしの 81 マス) を、四則演算のそれぞれで作ったときの、値の種類とエントロピー:"].concat(Vision.kuku().map(function (k) { return "  " + k.op + ": " + k.distinct + " 種類・" + k.entropy.toFixed(3) + " ビット"; }), ["(81 マスがすべて違う値なら " + Math.log2(81).toFixed(3) + " ビット。÷ は、約分した分数で数えています。同じ値が多い演算ほど、エントロピーが低くなります。)"]).join("\n");
          if (t) return visionText(t);
          return ["画像の読み取り: 図を、形と関係の言葉に直し、文の仕組み (主語・修飾・目的語・述語) と、画像の根拠を並べます。", "  見本の絵: " + Vision.samples().map(function (n) { return "/vision " + n; }).join("　"), "  自分の画像: 入力欄の下の「🖼 画像を調べる」から選びます (この端末の中だけで調べ、送らず、保存もしません)。", "",
            "読めるもの:", "  ● 図形: 長方形・正方形・円・楕円・菱形・三角形・線。上が広く、下が細長いものは「舞台と、それを支える柱」に分けます。", "  ● 線のグラフ: 周期、消された区間 (線がない・塗りつぶされている)、周期の規則 y(x+T) = y(x) に合わない区間。消された区間が、規則から描き直せるかどうか。", "",
            "分析 (読み取った文のあとに出します):", "  ● 画像のエントロピー (明るさ・地と線・行と列の線の量)", "  ● 舞台と柱: 「柱は、舞台の中心の真下で支える」という規則からのずれ。舞台の幅の内側なら「違反だが、見逃す」とし、見逃したことを必ず書きます。", "  ● 四角形: 測った数を、2 つずつ、＋−×÷ の全部の組み合わせで計算したときのエントロピーと、面積の式での検算。九九の表のエントロピー (/vision 九九)。", "  ● 周期グラフ: 1 周期ごとに切った区間の、エントロピーの模様。しきい値より小さくて見逃した外れの数。", "",
            "読めないもの: 写真、濃淡の多い絵、文字、傾いた菱形、枠で囲んだ図、重なった図形。なぜ消されたか、何を表す図かも、画像からは分かりません。", "(画素を数えて、決まった規則で決めています。人工知能の画像認識ではありません。)"].join("\n");
        } }, { id: "penrose", name: "PenroseStudio (図式の計算)", description: "箱と線の絵記号を、テンソルの縮約として自動計算する。/penrose i-[A]-[B]-j A=[[1,2],[3,4]] B=[[5,6],[7,8]]",
        onCommand: function (args) {
          var t = String(args || "").trim();
          var mb = t.match(/^(?:bada|Bada|バダ)(?:\s+([\s\S]+))?$/); if (mb) return badaPenroseText(mb[1]);
          if (/^(パレット|palette)$/.test(t)) return Studio.palette() + "\n(bada_ruby の原本 Bada::Penrose::Palette の表と表示です。この " + Studio.GLYPHS.length + " 個は、絵記号の説明です。BadaMostik の計算で使えるのは、箱・線・縮約・(D)∇・(d)∂・(I)∫・S{}・A{} です。カップ U・キャップ N・= の線は、原本の計算にも入っていないので、説明だけです。)";
          var sub = t.match(/^(論文|paper|コード|code|独立|standalone|解答|ask)\s+([\s\S]+)$/); if (sub) t = sub[2];
          if (!t) return ["PenroseStudio: ペンローズの図式記法 (箱と線の絵記号) を、アインシュタインの総和として自動計算します (bada_ruby の Bada::Penrose を、JavaScript に移したもの)。", "  箱 [X] がテンソル (名前は 1 文字)、'-' の線で結ぶと縮約、線の端の文字が自由添字です。", "  例: /penrose i-[A]-[B]-j A=[[1,2],[3,4]] B=[[5,6],[7,8]]   (行列の積 → [[19,22],[43,50]])", "  例: /penrose [A]-[B] A=[1,2,3] B=[4,5,6]   (内積 → 32)", "  値を書かなければ、添字の式だけを出します。飾り: (D A m) ∇、(d A m) ∂、(I m) ∫、S{i j} 対称化、A{i j} 反対称化", "  /penrose 論文 <絵記号と値>: 図式と計算結果から、論文 (Markdown + LaTeX) を作ります。", "  /penrose コード <絵記号と値>: 図式を組み立て直して計算する、Ruby のプログラムを作ります (独立 で、bada_ruby なしで動く関数)。", "  /penrose 解答 <絵記号と値>: 何を計算する図式かを、決まった形で答えます。", "  /penrose パレット: 絵記号 " + Studio.GLYPHS.length + " 個の一覧 (絵・書き方・意味) を出します。", "  /penrose bada [絵記号]: Bada 言語で書いた PenroseStudio (bada_ruby の engines.bada) を、原本のまま実行します (ソース で原本、アプリ [質問] でアプリ本体)。", "(論文は、図式と数値を雛形に埋めたものです。新しい定理や証明は含みません。)"].join("\n");
          var vals = {}, bad = null, drawing = t.replace(/(?:^|\s)(\S)=(\S+)/g, function (_, k, v) { try { vals[k] = JSON.parse(v); } catch (e) { bad = k; } return ""; }).replace(/;/g, "\n").replace(/\s+$/, "");
          if (bad) return "箱 " + bad + " の値を読めません。A=[[1,2],[3,4]] のように、空白を入れずに書いてください。";
          try { var d = Penrose.parse(drawing, vals), e = Penrose.evaluate(d); if (!d.nodes.size) return "箱 [X] が見つかりません。例: /penrose i-[A]-[B]-j";
            if (sub) return /^(論文|paper)$/.test(sub[1]) ? Studio.paper(d) + "\n(図式と数値を、bada_ruby の原本の雛形に埋めたものです。新しい定理や証明は含みません。「理論的分解」は、言葉の重なりと不変量の近さで並べたものです。)" : /^(コード|code)$/.test(sub[1]) ? Studio.code(d, drawing) + "\n\n# (bada_ruby を読み込んで実行する Ruby のプログラムです: ruby -I bada_ruby/lib <このファイル>)" : /^(独立|standalone)$/.test(sub[1]) ? Studio.standalone(d) : Studio.ask(d, "この図式は何を計算しているか？");
            return [Penrose.render(d), "添字の式: " + e.einsum, "結果: " + (e.result == null ? "(記号式だけ。箱の値を A=[[1,2],[3,4]] のように書くと、数値を計算します)" : JSON.stringify(e.result))].concat(e.notes.map(function (n) { return "注: " + n; })).join("\n"); }
          catch (err) { return "計算できません: " + err.message; }
        } }, { id: "yamaguchi", name: "Yamaguchi Generator (エントロピーで選ぶ生成器)", description: "文のエントロピー H と不変量 Ξ を出し、H に近い式と理論の文を選ぶ。/yamaguchi <文>　/yamaguchi 舞台 (見本の絵の説明文)",
        onCommand: function (args) {
          var t = String(args || "").trim();
          if (!t) return ["Yamaguchi Generator: 文のシャノンのエントロピー H、大域的部分積分多様体の積分 M、不変量 Ξ = β(H+1, M+1) / log(N+1) を計算し、原本の雛形 (式 " + Yamaguchi.EQUATIONS.length + " 個・理論の文 " + Yamaguchi.THEORIES.length + " 個) から、エントロピーが H にいちばん近いものを選びます (bada_ruby の Bada::Generator を、JavaScript に移したもの)。", "  /yamaguchi <文>: その文を解析します。", "  /yamaguchi " + Vision.samples().join("|") + ": 見本の絵を読み取り、その説明文を、PenroseStudio の図式と合わせて解析します。", "  /yamaguchi 証明 [数=N] <質問>: 質問から、命題を 5 つ想像して、証明・反証・未解決に判定します (証明論文 [K] <質問> で、命題 K の論文)。", "  /yamaguchi 基底核 [種=N] <質問>: 大脳基底核の回路の模型が、命題に取り組む順序を選び、結果で学習します。", "  /yamaguchi 語選び [種=N] [k=K] [回=N] <点数の並び>: 大脳基底核の回路で、点数 (ロジット) から語を選びます (BasalGangliaSampler)。語生成 [種=N] <文章> で、文章の続き方を数えて、この回路で文を作ります。", "  /yamaguchi 神経学習 [種=N] [世代=N] [見本=N] [最適化=adam|sgd] <文章>: 小さなニューラルネットワーク (Bada::NN) に、文章を覚えさせます。神経 [長さ=N] <質問> で応答、神経保存・神経読込 <中身> で、モデルの書き出しと読み込み。", "  /yamaguchi 対話 [種=N] <質問> [|| <文章>]: 原本の OmegaChat (bada ask) と同じ手順で、検索・理論・式・文をまとめて出します。", "  /yamaguchi アプリ [名]: Bada 言語で書かれた原本のアプリ " + Lang.APPS.length + " 本を、そのまま実行します (言語 <ソース> で自分のソース、方言 で言語の分岐、版 で版の台帳、ファイル [名] で作られたファイル)。", "  /yamaguchi 生成 [種=N] [文]: 文の 2 つ続きの単位から、エントロピーが目標に近い文を作ります (文が無ければ、枠組みの語彙から)。", "  /yamaguchi 分解 <文>: ミレニアム問題 7 つへの関連度と、サーストン・ペレルマン多様体への配置を出します。", "  /yamaguchi 論文 <見本>: 見本の絵の説明文と図式から、論文を作ります。", "  /yamaguchi 情報 [種=N] <質問> [|| <知識にする文章>]: 情報生成エンジン。質問を多様体に置き、カスプの分岐ごとに文を作り、ミレニアム問題 7 つへ分解します。", "(選ばれる式は、文の文字の散らばり方で決まります。文の意味を理解して式を導いているのではありません。)"].join("\n");
          var mg = t.match(/^(?:生成|text)(?:\s+種=(\d+))?(?:\s+([\s\S]+))?$/);
          if (mg) { var g = Yamaguchi.text({ seed: mg[1] ? Number(mg[1]) : 1, corpus: mg[2] || null }); return ["生成した文: " + g.text, "  種 " + (mg[1] || 1) + "・温度 " + g.temp + " (7 通りのうち、目標にいちばん近いもの)・エントロピー " + g.entropy.toFixed(3) + " (目標 " + g.target.toFixed(3) + "・差 " + g.error.toFixed(3) + ")・不変量 Ξ = " + g.invariant.toFixed(4) + "・訂正したエントロピー " + g.corrected.toFixed(3), "  材料: " + (g.corpus ? "渡された文の、2 つ続きの単位 (日本語は 1 字ずつ)" : "枠組みの語彙 " + Yamaguchi.POOL.length + " 個 (文が無いか、短すぎるため)"), "(乱数は、Ruby の Random と同じ並びです。同じ種と同じ文なら、bada_ruby の原本と同じ文になります。単位を、つながりの回数に従って並べたもので、意味のある文になるとは限りません。)"].join("\n"); }
          var PNOTE = "(bada_ruby の原本 Bada::Prover・Bada::Basal と同じ計算で、同じ質問 (と同じ種) なら、同じ出力になります。命題は、質問の文字の統計 (Ξ と H) から種を決めて作る、型どおりの 5 種類です。質問の意味を読んで作るのではなく、本物の未解決問題を解くものでもありません。「証明完了」は、多項式の和の帰納法と、剰余系の全数検査だけです。「未解決」は、限られた範囲を調べた証拠で、証明ではありません。)";
          var mpp = t.match(/^(?:証明論文|proof-paper)(?:\s+(\d+))?\s+([\s\S]+)$/);
          if (mpp) { var pcs = Prover.imagine(mpp[2]), pk = Math.min(pcs.length, Math.max(1, Number(mpp[1] || 1))); return [Prover.paper(pcs[pk - 1]), "(命題 " + pk + " / " + pcs.length + " の論文です。)", PNOTE].join("\n"); }
          var mpr = t.match(/^(?:証明|prove)(?:\s+数=(\d+))?\s+([\s\S]+)$/);
          if (mpr) return [Prover.render(mpr[2], mpr[1] ? Math.min(5, Number(mpr[1])) : 5), "", PNOTE].join("\n");
          var mbg = t.match(/^(?:基底核|basal)(?:\s+種=(\d+))?\s+([\s\S]+)$/);
          if (mbg) { var bsd = mbg[1] ? Number(mbg[1]) : 42, bd = Prover.deliberate(mbg[2], { seed: bsd });
            return [Prover.deliberateRender(mbg[2], { seed: bsd }), "", "顕著さ (回路への入力): " + bd.saliences.map(function (v) { return v.toFixed(3); }).join(" · "), "選んだ順 (命題の番号) と、そのときの温度: " + bd.order.map(function (e) { return "#" + (e.index + 1) + " (T=" + e.temperature.toFixed(3) + ")"; }).join(" → "), "学習後の重み Go: " + bd.circuit.weights().go.map(function (v) { return v.toFixed(3); }).join(" · ") + " / NoGo: " + bd.circuit.weights().nogo.map(function (v) { return v.toFixed(3); }).join(" · "),
              "(種 " + bsd + "。回路は、皮質 → 線条体 D1・D2 と視床下核 → 淡蒼球 → 視床 を、数個の式で表した小さな模型で、本物の脳の再現ではありません。順序は、温度つきの乱数で選ぶので、種を変えると変わります。)", PNOTE].join("\n"); }
          var SNOTE = "(bada_ruby の原本 Bada::Basal::BasalGangliaSampler と同じ計算で、同じ点数・同じ種なら、同じ語を選びます。上位 k 個を回路のチャンネルにして、温度つきの乱数で 1 つを選び、選ぶたびに温度が下がります。回路は、数個の式の模型で、本物の脳の再現ではありません。同じ点数の語が並んだときの順は、原本と違うことがあります。)";
          var msp = t.match(/^(?:語選び|sampler)((?:\s+(?:種|k|回)=\d+)*)\s+([\s\S]+)$/);
          if (msp) { var so = {}; msp[1].replace(/(種|k|回)=(\d+)/g, function (_, a, v) { so[a] = Number(v); return ""; }); var lg = (msp[2].match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g) || []).map(Number);
            if (lg.length < 1) return "点数 (数の並び) を書いてください。例: /yamaguchi 語選び 0.1 5.0 0.2 0.3 0.4";
            var sm = new Prover.Sampler({ k: so.k, seed: so["種"] == null ? 1 : so["種"] }), times = Math.min(200, Math.max(1, so["回"] || 20)), picks = [], tally = lg.map(function () { return 0; }); for (var si = 0; si < times; si++) { var pk2 = sm.pick(lg); picks.push(pk2); tally[pk2]++; }
            return ["点数 (ロジット): " + lg.join(" "), "選んだ番号 (0 から数える。" + times + " 回): " + picks.join(" "), "回数: " + tally.map(function (c, i) { return i + "番=" + c; }).filter(function (_, i) { return tally[i]; }).join(" · "), "最後の温度: " + sm.last.temperature.toFixed(3) + " (最初は " + (0.8 / Math.log(1 + Math.E)).toFixed(3) + ")", SNOTE].join("\n"); }
          var msg = t.match(/^(?:語生成|sampler-text)((?:\s+(?:種|k|長さ)=\d+)*)\s+([\s\S]+)$/);
          if (msg) { var go = {}; msg[1].replace(/(種|k|長さ)=(\d+)/g, function (_, a, v) { go[a] = Number(v); return ""; }); var st = Prover.samplerText(msg[2], { seed: go["種"] == null ? 1 : go["種"], k: go.k, length: Math.min(200, go["長さ"] || 16) });
            if (st.error) return st.error;
            return [st.text, "", "H = " + st.entropy.toFixed(3) + " ビット · 語の種類 " + st.vocab + " · もとの文章にある続き方を選んだ回数 " + st.steps.filter(function (x) { return x.seen; }).length + " / " + st.steps.length, "選んだ語の順位 (1 が、いちばん点数の高い語): " + st.steps.map(function (x) { return x.rank; }).join(" "),
              "(点数は、渡された文章の「2 つ続きの単位」を数えて作りました。原本のニューラルネットワーク (Bada::NN) ではなく、数えるだけの模型です。意味のある文になるとは限りません。ニューラルネットワークで作るときは、/yamaguchi 神経学習 <文章> のあと、/yamaguchi 神経 <質問>。)", SNOTE].join("\n"); }
          var NNOTE = "(bada_ruby の原本 Bada::NN と同じ手順の、小さなニューラルネットワークです (直前の 2 語から、次の語を当てる)。渡した文章の語の並びを覚えるだけで、意味を理解して答えることは、できません。原本と、乱数・重みの初め方・学習の順番は同じですが、exp や tanh の最後の 1 ビットが JavaScript と Ruby で違うため、学習が長いと、重みと作る文は、原本とずれます。)";
          var mnl = t.match(/^(?:神経学習|nn-train)((?:\s+(?:種|世代|見本|語彙)=\d+|\s+最適化=(?:adam|sgd))*)\s+([\s\S]+)$/);
          if (mnl) { var no = {}; mnl[1].replace(/(種|世代|見本|語彙|最適化)=(\S+)/g, function (_, a, v) { no[a] = a === "最適化" ? v : Number(v); return ""; });
            var nc = new NN.Chat({ seed: no["種"] == null ? 42 : no["種"], maxVocab: Math.min(1000, Math.max(2, no["語彙"] || 300)) }).learn(mnl[2]), ne = Math.min(50, Math.max(1, no["世代"] || 8)), nm = Math.min(8000, Math.max(1, no["見本"] || 4000)), nt0 = Date.now(), ni;
            try { ni = nc.train({ epochs: ne, lr: no["最適化"] === "sgd" ? 0.05 : 0.01, optimizer: no["最適化"] === "sgd" ? "sgd" : "adam", maxSamples: nm }); } catch (ne1) { return "学習できません: " + ne1.message + " (文章に、英数字か、かな・漢字が要ります)"; }
            nnChat = nc; var ng = new NN.NeuralGenerator(nc.model, nc.vocab, nc.context).generate({ length: 16 });
            return ["Bada::NN — 学習しました (" + ((Date.now() - nt0) / 1000).toFixed(1) + " 秒)", "文 " + nc.knowledge.sentences.length + " 個 · 単位 " + ni.tokens + " 個 · 語彙 " + ni.vocab + " 種類 (<bos>・<unk> を含む) · 見本 " + ni.samples + " 個 × " + ne + " 世代 · 重み " + ni.params + " 個 (埋め込み 16 次元 × 2 語 → 32 → 語彙)", "最適化: " + (no["最適化"] === "sgd" ? "SGD (運動量 0.9)" : "Adam") + " · 種 " + nc.seed].concat(ni.log, ["", "いちばん確からしい語を続けた文 (貪欲): " + ng.text, "", "続けて、/yamaguchi 神経 <質問> で応答、/yamaguchi 神経保存 で書き出しができます。", NNOTE]).join("\n"); }
          if (/^(?:神経保存|nn-save)$/.test(t)) { if (!nnChat) return "まだ学習していません。/yamaguchi 神経学習 <文章> を先に実行してください。"; var nj = JSON.stringify(nnChat.save()); if (typeof document !== "undefined" && typeof Blob !== "undefined") save("bada-nn-model.json", nj, "application/json"); return "モデルを書き出しました: bada-nn-model.json (" + Math.round(nj.length / 1024) + " KB。語彙 " + nnChat.vocab.size() + " 種類)。原本の bada train が作る model.json と同じ形です。/yamaguchi 神経読込 <中身> で読み込めます。"; }
          var mnr = t.match(/^(?:神経読込|nn-load)\s+([\s\S]+)$/);
          if (mnr) { try { nnChat = NN.Chat.load(JSON.parse(mnr[1])); } catch (ne2) { return "読み込めません: " + ne2.message; } return "モデルを読み込みました (語彙 " + nnChat.vocab.size() + " 種類 · 埋め込み " + nnChat.dim + " 次元 · 文脈 " + nnChat.context + " 語 · 中間 " + nnChat.hidden + ")。/yamaguchi 神経 <質問> で応答します。(覚えた文章は入っていないので、検索は「見つかりません」になり、分岐の文は、枠組みの語彙から作ります。)"; }
          var mna = t.match(/^(?:神経|nn)((?:\s+長さ=\d+)?)\s+([\s\S]+)$/);
          if (mna) { if (!nnChat) return "まだ学習していません。/yamaguchi 神経学習 <文章> を先に実行してください (例: /yamaguchi 神経学習 柱は、舞台を支える。舞台は、影を受ける。影は、時間を示す。)"; var nl = (mna[1].match(/\d+/) || [24])[0]; return [nnChat.ask(mna[2], { length: Math.min(200, Math.max(1, Number(nl))) }), "", "(Ω::DATABASE に " + nnChat.akashic.length + " 件記録。アプリを閉じると消えます。)", NNOTE].join("\n"); }
          var LNOTE = "(bada_ruby の原本 Bada::Lang の処理系 (字句・構文・実行・組み込み・方言) を、JavaScript に移したものです。" + Lang.LIMITS[2] + ")";
          var mo = t.match(/^(?:対話|omega|ask)(?:\s+種=(\d+))?\s+([\s\S]+)$/);
          if (mo) { var oq = mo[2].split(/\s*\|\|\s*/), oc = new NN.OmegaChat({ seed: mo[1] ? Number(mo[1]) : 1, corpus: oq[1] || null });
            return [oc.ask(oq[0]), "", "(bada_ruby の原本 Bada::OmegaChat (bada ask) と同じ手順です: 質問の文字の散らばり方を測り、" + (oq[1] ? "渡された文章から近い文を拾い、" : "") + "雛形から理論・式を選び、単位を並べて文を作ります。質問の意味を理解して答えているのでは、ありません。種 " + oc.seed + " (原本は、実行のたびに違う乱数)。知識にする文章は、質問のあとに || で区切って渡せます。)"].join("\n"); }
          if (/^(?:アプリ|apps?)$/.test(t)) return ["Bada 言語のアプリ (bada_ruby/bada/app/ の原本を、そのまま実行します):"].concat(Lang.APPS.map(function (a) { return "  /yamaguchi アプリ " + a.id + " — " + a.title; })).concat(["", "(/yamaguchi 言語 <ソース> で、自分で書いた Bada 言語を実行。/yamaguchi 方言 で、言語の分岐の実演。/yamaguchi 版 で、版の台帳。)", LNOTE]).join("\n");
          var mapp = t.match(/^(?:アプリ|apps?)(?:\s+種=(\d+))?\s+(\S+)$/);
          if (mapp) { var ar = Lang.runApp(mapp[2], { seed: mapp[1] ? Number(mapp[1]) : 1 }); if (!ar.app) return ar.error + "\n使えるのは: " + Lang.APPS.map(function (a) { return a.id; }).join("・");
            var afk = Object.keys(ar.files); afk.forEach(function (k) { langFiles[k] = ar.files[k]; });
            return ["── " + ar.app.file + " — " + ar.app.title + " ──", ar.text.replace(/\n$/, "")].concat(ar.ok ? [] : ["", "(ここで止まりました: " + ar.error + ")"]).concat(afk.length ? ["", "作られたファイル " + afk.length + " 個 (ディスクには書いていません): " + afk.join("・"), "  /yamaguchi ファイル <名> で、中身を見られます。"] : [])
              .concat(ar.foreignUsed.length ? ["", "(外部の言語の関数は、JavaScript の代役で計算しました: " + ar.foreignUsed.join("・") + ")"] : []).concat(["", "(手順 " + ar.steps + " 回。" + (/consciousness/.test(ar.app.file) ? "このアプリは、sin・cos を繰り返す計算で、JavaScript と Ruby の、関数の最後の 1 ビットの違いが広がるため、数字が原本と違います (四則演算だけの sin・cos に差し替えると、原本と同じ出力になることを確かめています)。" : "") + ")", LNOTE]).concat(/llm|multigpt/.test(ar.app.file) ? ["(" + Lang.LIMITS[1] + ")"] : []).concat(/conscious|genai|evolve/.test(ar.app.file) ? ["(" + Lang.LIMITS[3] + ")"] : []).join("\n"); }
          var mfile = t.match(/^(?:ファイル|file)(?:\s+(\S+))?$/);
          if (mfile) { var fk = Object.keys(langFiles); if (!mfile[1]) return fk.length ? "作られたファイル: " + fk.join("・") + "\n  /yamaguchi ファイル <名> で、中身を見られます。" : "まだ、ファイルは作られていません (/yamaguchi アプリ genai などで作られます)。"; return Object.prototype.hasOwnProperty.call(langFiles, mfile[1]) ? "── " + mfile[1] + " ──\n" + langFiles[mfile[1]] : "そのファイルはありません。あるのは: " + (fk.join("・") || "(なし)"); }
          if (/^(?:方言|dialects?)$/.test(t)) return Lang.dialectsDemo({}).concat(["", "(原本の bada dialects と同じ実演です。予約語を言い換えた言語 (bada-ja) を分け、その子 (bada-ja-π・bada-ja-sci) を作ります。Ξ は、言語の定義の文字列の、散らばり方の数です。" + Lang.LIMITS[0] + ")"]).join("\n");
          if (/^(?:版|versions?)$/.test(t)) return Lang.versionsTable().concat(["", "(原本の bada llm versions と同じ表です。" + Lang.LIMITS[1] + ")"]).join("\n");
          var mlang = t.match(/^(?:言語|lang)(?:\s+種=(\d+))?\s+([\s\S]+)$/);
          if (mlang) { var lr = Lang.run(mlang[2], { seed: mlang[1] ? Number(mlang[1]) : 1, files: langFiles, maxSteps: 5e6 }); Object.keys(lr.files).forEach(function (k) { langFiles[k] = lr.files[k]; });
            return [lr.text.replace(/\n$/, "") || "(print した行は、ありません)"].concat(lr.ok ? [] : ["", "(エラー: " + lr.error + ")"]).concat(lr.foreignUsed.length ? ["", "(外部の言語の関数は、JavaScript の代役で計算しました: " + lr.foreignUsed.join("・") + ")"] : []).concat(["", "(手順 " + lr.steps + " 回。)", LNOTE]).join("\n"); }
          var mi = t.match(/^(?:情報|info)(?:\s+種=(\d+))?\s+([\s\S]+)$/);
          if (mi) { var qa = mi[2].split(/\s*\|\|\s*/), io = { seed: mi[1] ? Number(mi[1]) : 1, corpus: qa[1] || null }, ir = Yamaguchi.info(qa[0], io);
            return [Yamaguchi.infoRender(qa[0], io), "", "(種 " + io.seed + "。分岐の文の材料: " + (ir.corpus ? "渡された文章の、2 つ続きの単位" : "枠組みの語彙 " + Yamaguchi.POOL.length + " 個") + "。安定化した目標 H = " + (ir.catastrophe.stabilized_target == null ? "なし" : ir.catastrophe.stabilized_target.toFixed(3)) + "。)", "(bada_ruby の原本 Bada::InfoEngine と同じ計算で、同じ種・同じ質問なら、同じ出力になります。質問の答えを探したり、考えたりは、していません。質問の文字の散らばり方から、3 次方程式 x³ + a x + b = 0 の解 (分岐) を求め、その数だけ、単位を並べた文を作っています。分岐の文は、意味のある文になるとは限りません。関連度は、その問題を解いた、という意味ではありません。)"].join("\n"); }
          var md = t.match(/^(?:分解|decompose)\s+([\s\S]+)$/);
          if (md) { var dc = Yamaguchi.decompose(md[1]), pl = Yamaguchi.place(md[1]); return ["文: " + md[1], "理論の分解 (ミレニアム問題 7 つへの関連度。言葉の重なり + 不変量の近さ × 0.8 + ガンマの結合 × 0.4):"].concat(dc.decomposition.map(function (q, i) { return "  " + (i + 1) + ". " + q.name + " — 関連度 " + q.score.toFixed(3) + " (重なる言葉 " + q.overlap + " 個)"; }), ["サーストン・ペレルマン多様体への配置: " + pl.geometry + " (曲率 " + pl.curvature.toFixed(2) + ")、F = " + pl.perelman_f.toFixed(4) + "、リッチ流は" + (pl.ricci_collapsed ? "有限の時間でつぶれる" : "安定に進む"), "(関連度は、言葉の重なりと数値の近さです。その問題を解いた、という意味ではありません。)"]).join("\n"); }
          var mp = t.match(/^(?:論文|paper)\s+(\S+)$/);
          if (mp && Vision.sample(mp[1])) { var rr = visionRead(mp[1]), dd = describe(rr); return Studio.paper(Penrose.parse(dd.diagrams[0].drawing, dd.diagrams[0].values), { question: dd.text }) + "\n(見本「" + mp[1] + "」の説明文と、その図式から作りました。図式と数値を、原本の雛形に埋めたものです。新しい定理や証明は含みません。)"; }
          if (Vision.sample(t)) { var r = visionRead(t); return ["見本「" + t + "」の説明文: " + r.sentences.map(function (s) { return s.text; }).join(""), describeText(r)].join("\n"); }
          return ["文: " + t].concat(yamaguchiLines(Yamaguchi.analyze(t)), ["  (選ばれる式は、文の文字の散らばり方で決まります。文の意味を表す式ではありません。)"]).join("\n");
        } }, { id: "telepathy", name: "Bada Telepathy 合奏版 (文を 4 パートの数に)", description: "文を、Bada 言語の分岐 (-< >-) と擬似量子カーネルで、4 つのパートの数に直し、Bada Telegraph の方式で同時に送る。/telepathy <文>　/telepathy 見本",
        onCommand: function (args) {
          var t = String(args || "").trim(), m = t.match(/^(プログラム|program|復号|decode)\s+([\s\S]+)$/);
          if (!t) return ["Bada Telepathy 合奏版: 文を、数の列 (思念波) に直して、4 つのパートで同時に送ります。", "  1 バイト (8 ビット) を、2 ビットの数 (クオート。0〜3) 4 つに分け、4 つのパートが 1 つずつ受け持ちます (1 パート = 量子ビット 2 個)。", "  符号化は、Bada 言語の方言 (-< 条件 { … } >- { … } の分岐) で書いたプログラムが、擬似量子カーネルの命令を出して行います。", "  送るときは、Bada Telegraph の音響電信の方式で、パートごとに別の周波数を使い、4 つを足し合わせた和音にします。", "  /telepathy <文>: 符号化 → 同時に送る → 取り出す → 文に戻す、までを行います (" + Telepathy.MAX_BYTES + " バイトまで)。", "  /telepathy 見本: 見本の文で試します。", "  /telepathy プログラム <文>: 分岐のプログラムを出します。", "  /telepathy 復号 <数の列>: 0〜3 の数の列を、文に戻します。", TELEPATHY_NOTE].join("\n");
          if (m) return telepathyText(m[2], /^(プログラム|program)$/.test(m[1]) ? "program" : "decode");
          return telepathyText(/^(見本|sample)$/.test(t) ? "賛成です。次の議題に進みましょう。" : t);
        } }, { id: "galois", name: "賛否の分析 (エントロピーの方程式)", description: "要求の文と、アプリの説明文で、賛否の分かれる言葉を探し、エントロピーの方程式と、解の入れ替えで調べる。/galois <要求の文>　/galois 見本",
        onCommand: function (args) {
          var t = String(args || "").trim(), NOTE = "(賛否は、文の中で、その言葉のあとに、否定の言葉 (ません・ない など) があるかどうかで決めています。文の意味は読んでいません。「意味が通る理由」は、この数え方で言えることだけです。数値を入れた方程式の解は有理数なので、有理数の上のガロワ群としては自明で、ここで使っているのは、2 つの解の入れ替えだけです。「エントロピー方程式のガロワ理論」という名前の理論は、あなたのリポジトリには見つからなかったので、この形に決めました。)";
          if (!t) return ["賛否の分析: 要求の文と、このアプリの説明文 (/quantum 説明 の 16 文) を比べて、同じ言葉が、片方では肯定、もう片方では否定で使われているところを探します。", "  言葉ごとに、賛の割合 x から、エントロピー H(x) と、方程式 t² − t + x(1−x) = 0 (解は x と 1−x)、判別式 D を出し、賛 ↔ 否 の入れ替えで、変わる量と変わらない量を確かめます。", "  /galois <要求の文>: その文を、説明文と比べます。", "  /galois 見本: 見本の要求の文で、試します。", "  /galois <要求の文> || <比べる文>: 説明文の代わりに、好きな文と比べます。", NOTE].join("\n");
          var parts = (/^(見本|sample)$/.test(t) ? GALOIS_SAMPLE : t).split(/\s*\|\|\s*/), desc = parts[1] || appDescription().text;
          return ["要求の文: " + parts[0], "比べる文: " + (parts[1] ? parts[1] : "このアプリの説明文 (describe.bada の 16 文)"), "", Galois.text(Galois.analyze(parts[0], desc)), "", NOTE].join("\n");
        } }, { id: "quantum", name: "擬似量子", description: "Bada QuantOS の擬似量子カーネルでプログラムを動かす。/quantum qubit q0 q1; H q0; CNOT q0 q1; state　/quantum 探す <言葉>",
        onCommand: function (args) {
          var t = String(args || "").trim(), ms = t.match(/^(?:探す|search)\s+([\s\S]+)$/);
          if (ms) return quantumText(ms[1]);
          var mdsc = t.match(/^(?:説明|describe)(?:\s+(\S+))?$/); if (mdsc) return appDescriptionText(mdsc[1]);
          if (!t) { var kc = kernelCheck(); return ["擬似量子: Bada QuantOS の擬似量子カーネル (量子ビット 8 個まで。H・X・Z・CNOT・state・measure) を、そのまま動かします。", "  例: /quantum qubit q0 q1; H q0; CNOT q0 q1; state   (ベル状態)", "  /quantum 探す <言葉>: 目録 " + CATALOG.items.length + " 件の上で、グローバーの探索を模擬します (BadaMostik の模擬。量子ビット " + Quantum.MAX_QUBITS + " 個まで)。", "  2 つの模擬の突き合わせ " + kc.checked + " 件: " + (kc.ok ? "すべて一致" : "不一致 (" + kc.detail + ")"), "  /quantum 説明: このアプリの説明文を、擬似量子のプログラム (describe.bada) で作ります (説明 基底・説明 プログラム で、中身を見られます)。", "(普通の計算機の上の模擬です。本物の量子コンピューターの速さは出ません。)"].join("\n"); }
          return Family.quantos(t.replace(/\s*;\s*/g, "\n")) + "\n(Bada QuantOS の擬似量子カーネルの出力です。普通の計算機の上の模擬です。)";
        } }, { id: "agent", name: "エージェント (検査官)", description: "会議と成果物を、冷たい口調で例外なく点検する参加者。/agent で説明、/agent 止める、/agent 呼ぶ",
        onCommand: function (args) {
          var t = String(args || "").trim();
          if (/^(止める|off)$/.test(t)) { Agent.setEnabled(false); return "承知しました。私は席を外します。点検の記録 (council/agent.md) も、成果物に入らなくなります。戻すときは /agent 呼ぶ。"; }
          var mq = t.match(/^(?:調べる|search)\s+([\s\S]+)$/);
          if (mq) { var hs = repoSearch(mq[1], 6); return hs.length ? ["目録を調べました。「" + mq[1].trim() + "」と言葉が重なるものは、" + hs.length + " 件です。"].concat(hs.map(function (h, i) { return "  " + (i + 1) + ". " + h.repo + "/" + h.path + " — " + h.title + (h.text ? " (" + h.text.slice(0, 60) + ")" : "") + (h.also ? " (同じ表題が、ほかに " + h.also + " か所)" : "") + " [重なる言葉: " + h.words.join("・") + "]"; }), ["(目録は、Bada " + CATALOG.items.filter(function (x) { return x.repo === "Bada"; }).length + " 件・tuplenetwork " + CATALOG.items.filter(function (x) { return x.repo === "tuplenetwork"; }).length + " 件の、場所・表題・説明の 1 行だけです。本文は読んでいません。順位は、結合してある Omega-Gamma Agent の計算です。)"]).join("\n") : "目録に、「" + mq[1].trim() + "」と言葉が重なるものは、ありません。"; }
          var mz = t.match(/^(?:量子|quantum)\s+([\s\S]+)$/);
          if (mz) return quantumText(mz[1]);
          if (/^(開示|disclosure)$/.test(t)) return disclosure();
          if (/^(呼ぶ|on)$/.test(t)) { Agent.setEnabled(true); return "戻りました。次の会議から、点検を再開します。外れは、1 つも見逃しません。"; }
          return ["エージェント (検査官): " + (Agent.enabled() ? "会議に出ています" : "席を外しています (/agent 呼ぶ で戻る)"), "",
            "私は、会議と成果物を点検します。製作の前に 1 回、出来上がったあとに 1 回。検算に合わないものと差し戻しは「異常」、条件が付いたものと要望どおりでないものは「逸脱」、だれも確かめていないものは「未確認」として、すべて並べます。", "",
            "正直に申し上げます。私は人工知能ではありません。超人工知能でも、シンギュラリティーでもありません。すでに出ている検算と稟議の結果を、決まった規則で並べているだけです。口調は、そういう人物として書かれたものです (BadaMostik のための独自の人物で、映画の登場人物の名前や台詞は使っていません)。",
            "自分を増やすこと・端末の外に働きかけること・あなたの操作を妨げることは、しません。その機能がありません。", "",
            "あなたの 2 つのリポジトリ (Bada・tuplenetwork) の目録 " + CATALOG.items.length + " 件を持っています (場所・表題・説明の 1 行だけ。本文は持っていません)。要望と言葉が重なるものを、点検のときに「参照」として添えます。", "", "/agent 調べる <言葉> (目録を探す)　/agent 量子 <言葉> (擬似量子の探索の模擬)　/agent 開示 (持っているもの・していないことを、すべて並べる)　/agent 止める　/agent 呼ぶ"].join("\n");
        } }, { id: "evolve", name: "自己進化", description: "提出されたレポートから、技法に結びつく言葉を覚える。/evolve で世代と覚えた言葉、/evolve 実行、/evolve 戻す、/evolve 消す",
        onCommand: function (args) {
          var t = String(args || "").trim(), names = {}; Tech.LIST.forEach(function (x) { names[x.id] = x.name; });
          if (/^(実行|run)$/.test(t)) { if (!REFS.length) return "参考文献がありません。📎 参考文献 でレポートを入れると、自動で進化します。"; var r = evolveNow(); return r.changed ? Evolve.line(r) : "新しく覚える言葉は、ありませんでした (世代は第 " + r.gen + " 世代のまま)。" + (r.rejected.length ? "\n捨てた候補: " + r.rejected.slice(0, 6).map(function (x) { return "「" + x.word + "」(" + x.why + ")"; }).join("、") : ""); }
          if (/^(戻す|undo)$/.test(t)) { var u = Evolve.undo(); return u ? "第 " + u.gen + " 世代を取り消しました (忘れた言葉: " + u.added.map(function (a) { return a.word; }).join("、") + ")。いまは第 " + Evolve.status().gen + " 世代です。" : "戻せる世代がありません。"; }
          if (/^(消す|reset)$/.test(t)) { Evolve.reset(); return "覚えた言葉と世代の記録を、すべて消しました (第 0 世代)。"; }
          var st = Evolve.status();
          return ["自己進化: 第 " + st.gen + " 世代・覚えた言葉 " + st.words + " 個・覚えている要望 " + st.history + " 件", ""].concat(Object.keys(st.learned).map(function (id) { return "  ● " + names[id] + " ← " + st.learned[id].join("、"); }),
            st.log.slice(-5).map(function (g) { return "  第 " + g.gen + " 世代 (" + g.from.join("、") + "): " + g.added.map(function (a) { return a.word + " → " + a.name; }).join("、"); }),
            ["", "レポート (参考文献) を入れるたびに、技法の言葉といっしょに出てくる言葉を候補にして、これまでの要望の結果を変えないものだけを覚えます。", "覚えるのは言葉と技法の結びつきだけです。プログラム自身を書き換えたり、新しい技法を考え出したりはしません (言語モデルの学習でもありません)。", "/evolve 実行 (いまの参考文献でもう一度)　/evolve 戻す (1 世代取り消す)　/evolve 消す (すべて忘れる)"]).join("\n");
        } }, { id: "company", name: "役職 (稟議)", description: "企業の役職ごとの審議と決裁。/company で役職の一覧、/company 追加 顧問 経営層 長い目で見た助言、/company 削除 顧問",
        onCommand: function (args) {
          var t = String(args || "").trim(), m, TN = { "社員代表": "staff", "専門の部門": "office", "専門": "office", "管理職": "manager", "経営層": "board", "役員": "board" };
          if ((m = t.match(/^(?:追加|add)\s+(\S+)(?:\s+(社員代表|専門の部門|専門|管理職|経営層|役員))?(?:\s+([\s\S]+))?$/))) { var r = Company.add({ name: m[1], tier: TN[m[2]] || "manager", view: m[3] || "" }); return r.ok ? "役職「" + r.role.name + "」を足しました (" + Company.TIERS.filter(function (x) { return x.id === r.role.tier; })[0].name + "。視点: " + r.role.view + ")。この役職には判定の規則が無いので、稟議では「保留」になり、Claude との会議でだけ意見を述べます。" : r.error; }
          if ((m = t.match(/^(?:削除|remove)\s+(\S+)$/))) return Company.remove(m[1]) ? "役職「" + m[1] + "」を外しました。" : "「" + m[1] + "」という、足した役職はありません (最初からある役職は外せません)。";
          var rs = Company.roles();
          return ["企業の役職 " + rs.length + " (稟議を回す順)。要望を送ると、製作の前に審議し、製作のあとに決裁します。", ""].concat(Company.TIERS.map(function (tr) { return "■ " + tr.name + "\n" + rs.filter(function (r) { return r.tier === tr.id; }).map(function (r) { return "  ● " + r.name + (r.custom ? " (足した役職)" : "") + " — " + r.view; }).join("\n"); }),
            ["", "判定は、役職ごとの規則を、企画の数値と検算の結果に当てはめたものです (人や言語モデルの判断ではありません)。", "足す: /company 追加 <名前> [社員代表|専門|管理職|経営層] [視点]　外す: /company 削除 <名前>"]).join("\n");
        } }]).concat(Family.plugins({ refs: function () { return REFS.map(function (r) { return { name: r.name, kind: r.kind, text: bare(r.text) }; }); }, tech: Tech }));
  }

  global.BadaMostikLink = { lang: Lang, claudeNN: function () { return claudeNN; }, nn: NN, nnChat: function () { return nnChat; }, prover: Prover, badalang: BadaLang, badaRun: badaRun, badaPenroseText: badaPenroseText, telepathy: Telepathy, telepathySend: telepathySend, telepathyText: telepathyText, galois: Galois, galoisAnalyze: galoisAnalyze, appDescription: appDescription, appDescriptionText: appDescriptionText, VERSION: VERSION, BRAID: BRAID, frac: frac, show: show, roundsTo: roundsTo, inputs: inputs, gptAudit: gptAudit, kitCheck: kitCheck, packages: packages, save: save, claudeMake: claudeMake, chooseKind: chooseKind, readSpec: readSpec, specText: specText, kindLabel: kindLabel, cannotText: cannotText, madeInfo: madeInfo, present: present, refAdd: refAdd, refList: refList, refRemove: refRemove, refClear: refClear, refsReport: refsReport, refsUI: refsUI, requestOf: requestOf, agent: Agent, vision: Vision, penrose: Penrose, yamaguchi: Yamaguchi, studio: Studio, describe: describe, describeText: describeText, visionRead: visionRead, visionText: visionText, quantum: Quantum, quantumSearch: quantumSearch, quantumText: quantumText, kernelCheck: kernelCheck, disclosure: disclosure, repoSearch: repoSearch, catalog: CATALOG, evolve: Evolve, evolveNow: evolveNow, companyTalk: companyTalk, companyActions: companyActions, amendPlan: amendPlan, amendMeeting: amendMeeting, adopt: adopt, company: Company, refHits: refHits, family: Family.MEMBERS, techTalk: techTalk, judgeClaims: judgeClaims, foresee: foresee, foresightAdd: foresightAdd, foresightRemove: foresightRemove, foresightList: foresightList, refTexts: refTexts, agendaFrom: agendaFrom, takeForced: takeForced, isReport: isReport, loadReportFile: loadReportFile, reportExtras: reportExtras, readReport: readReport, reportNote: reportNote, reportOf: reportOf, thoughtKinds: thoughtKinds, thoughtAgenda: thoughtAgenda, wirePack: wirePack, wireUnpack: wireUnpack, kindReason: kindReason, logicCheck: logicCheck, evalExact: evalExact, sampleDeck: sampleDeck, estimateBada: estimateBada, claudeRecompute: claudeRecompute,
    priorClaims: priorClaims, priorJudge: priorJudge, sealText: sealText, sealCert: sealCert, claudeCheckSeal: claudeCheckSeal, crossCheck: crossCheck, summary: summary, auditMd: auditMd, deliverables: deliverables, verifyKit: verifyKit, kitNote: kitNote,
    downloads: downloads, askGpt: askGpt, askClaude: askClaude, bootClaude: bootClaude, plugins: plugins };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BadaMostikLink;
})(typeof window !== "undefined" ? window : globalThis);
