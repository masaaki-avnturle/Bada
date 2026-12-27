/*
 * test.js — BadaMostik の単体テスト (Node だけで動く)
 *   node bada_mostik/tools/test.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const repo = path.join(__dirname, "..", "..");
const M = require("../../bada_meeting/src/meeting.js"), Ag = require("../../bada_meeting/src/agents.js"), K = require("../../bada_meeting/src/mostik.js"), Plug = require("../../bada_meeting/src/plugins.js");
const E = require("../../bada_gpt/src/engine.js"), Lab = require("../../bada_claude/src/lab.js"), L = require("../src/link.js");
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra !== undefined ? "  → " + String(extra).slice(0, 900) : "")); } };
const checkScript = src => { try { new vm.Script(src); return null; } catch (e) { return e.message; } };
// 1 台で会議を最後 (納品) まで進める
function hold(agenda) {
  const mt = new M.Meeting(); mt.build = true; let seq = 0;
  mt.add({ seq: seq++, role: "host", kind: "agenda", text: agenda });
  for (let g = 0; g < 60 && !mt.done(); g++) for (const role of M.ORDER) { const d = mt.next(role); if (d) { mt.add(Object.assign({ seq: seq++, role }, d)); break; } }
  return mt;
}
const clone = mt => ({ msgs: JSON.parse(JSON.stringify(mt.msgs)) });
const lastOf = (mt, kinds) => mt.msgs.filter(m => kinds.includes(m.kind)).pop();
const failedIds = rep => rep.checks.filter(c => !c.ok).map(c => c.id).join(",");

console.log("BadaGPT: 厳密な有理数");
ok(E.poly.fStr(L.frac("13.5")) === "27/2" && E.poly.fStr(L.frac(0.35)) === "7/20" && E.poly.fStr(L.frac(12)) === "12", "小数を分数に読む");
let threw = false; try { L.frac("1e-7"); } catch (e) { threw = true; }
ok(threw, "読めない表記は例外にする");
ok(L.show(E.poly.F(297n, 20n)) === "297/20 (= 14.85)" && L.show(E.poly.F(891n, 800n)) === "891/800 (≈ 1.1137)" && L.show(E.poly.F(6n, 2n)) === "3", "分数の表示 (割り切れるかどうかを区別)");
ok(L.roundsTo(12.3, E.poly.F(1225n, 100n)) && L.roundsTo(12.2, E.poly.F(1225n, 100n)) && !L.roundsTo(12.4, E.poly.F(1225n, 100n)), "丸めの判定: 差が 1/20 以下 (境目はどちらも認める)");

console.log("検算 (会議の決定)");
const AGENDAS = ["スマホ向けの予約アプリを\n3か月で作りたい", "チャットのアプリを作りたい", "Windows と Linux とスマホ向けの通販アプリを 6 週間で", "学習アプリを Web で 10 週間", "業務管理のアプリを Android で 4 週間"];
const meetings = AGENDAS.map(hold);
ok(meetings.every(mt => mt.delivered()), "どの議題も納品まで進む");
const reps = meetings.map(mt => L.crossCheck(mt));
ok(reps.every(r => r && r.ok && r.checks.length === 7 && r.rows.length === 8), "どの会議も、検算 7 項目と突き合わせ 8 行がすべて合う", reps.map(r => r && failedIds(r)).join(" | "));
ok(reps[1].deadline === null && /期限の指定なし/.test(reps[1].checks[5].detail) && reps[0].deadline === 13, "期限の有無を読み取る");
ok(reps[2].plan.later.length > 0, "範囲を絞った会議 (次期に回した機能がある) も合う");
ok(L.crossCheck({ msgs: meetings[0].msgs.filter(m => m.kind !== "decide" && m.kind !== "order" && m.kind !== "deliver") }) === null && L.crossCheck({ msgs: [] }) === null, "決定していない会議は検算しない");
ok(/8 \/ 8/.test(L.summary(L.crossCheck(meetings[0], K.appHtml(reps[0].plan), checkScript))), "アプリ本体を渡すと 8 項目になる");

console.log("検算が不一致を見つける");
const tamper = (fn) => { const c = clone(meetings[0]); fn(c); return L.crossCheck(c); };
let r = tamper(c => { lastOf(c, ["estimate"]).data.estimate.person_weeks += 1; });
ok(!r.ok && failedIds(r) === "G2", "合計の工数を書き換えると G2 が不一致", failedIds(r));
r = tamper(c => { lastOf(c, ["estimate"]).data.estimate.impl -= 0.2; });
ok(!r.ok && failedIds(r) === "G1" && !r.rows[0].ok, "実装工数を書き換えると G1 と突き合わせが不一致", failedIds(r));
r = tamper(c => { lastOf(c, ["schedule"]).data.milestones[2].weeks += 0.5; });
ok(!r.ok && failedIds(r) === "G4", "工程の期間を書き換えると G4 が不一致", failedIds(r));
r = tamper(c => { lastOf(c, ["schedule"]).data.milestones[1].end_week = 0.5; });
ok(!r.ok && failedIds(r) === "G5", "日程の積み上げを崩すと G5 が不一致", failedIds(r));
r = tamper(c => { lastOf(c, ["schedule"]).data.deadline_weeks = 10; });
ok(!r.ok && failedIds(r) === "G6", "期限を超えていると G6 が不一致", failedIds(r));
r = tamper(c => { const p = lastOf(c, ["propose", "revise"]).data; p.later.push(p.features[0]); });
ok(!r.ok && failedIds(r) === "G7", "最重要の機能が次期にあると G7 が不一致", failedIds(r));
r = tamper(c => { lastOf(c, ["propose", "revise"]).data.features.pop(); });
ok(!r.ok && /G1/.test(failedIds(r)), "機能を減らしたのに見積りがそのままだと不一致", failedIds(r));
r = tamper(c => { lastOf(c, ["propose", "revise"]).data.features[0].weeks = "abc"; });
ok(!r.ok && /G0/.test(failedIds(r)) && r.rows.length === 0, "数として読めない値は、落ちずに不一致として報告", failedIds(r));

console.log("BadaClaude: Bada での再計算");
const c0 = L.claudeRecompute(reps[0].plan), e0 = reps[0].plan.estimate;
ok(c0.ok && c0.values.impl === e0.impl && c0.values.person_weeks === e0.person_weeks && c0.values.calendar_weeks === e0.calendar_weeks, "Bada の結果がエンジニアの見積りと同じ", JSON.stringify(c0.values));
ok(/^weeks := \[2, 2\.5, 1, 2\.5, 3\]/m.test(c0.src) && /fn r1\(x\)/.test(c0.src), "プログラムは企画の値から作る");
let seed = 12345, bad = 0; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
for (let i = 0; i < 150; i++) {
  const features = Array.from({ length: 1 + rnd(6) }, (_, k) => ({ name: "f" + k, priority: 1 + rnd(3), weeks: (1 + rnd(12)) / 2 })), platforms = ["Android", "iOS", "Windows", "Linux", "Web"].slice(0, 1 + rnd(5)), team = 1 + rnd(4);
  const est = Ag.estimate(features, platforms, team), plan = { features, later: [], platforms, estimate: est, team, total_weeks: est.calendar_weeks, milestones: est.phases.map(p => ({ phase: p[0], weeks: p[1], end_week: 0 })) };
  const g = L.gptAudit(plan, null), c = L.claudeRecompute(plan);
  const vals = [[est.impl, c.values.impl, g.exact.impl], [est.person_weeks, c.values.person_weeks, g.exact.person_weeks], [est.calendar_weeks, c.values.calendar_weeks, g.exact.calendar_weeks]].concat(est.phases.map((p, k) => [p[1], c.values.phases[k], g.exact.phases[k]]));
  if (!c.ok || !vals.every(v => L.roundsTo(v[0], v[2]) && L.roundsTo(v[1], v[2])) || g.checks.slice(0, 4).some(x => !x.ok)) bad++;
}
ok(bad === 0, "無作為の企画 150 件で、公表値・厳密値・Bada の値が合う", bad);

console.log("未知事前エンジン: 命題の判定");
const U = require("../vendor/unknown_prior_engine.js");
ok(U.VERSION === "1.2.0" && require("child_process").execSync("git hash-object " + JSON.stringify(path.join(__dirname, "..", "vendor", "unknown_prior_engine.js"))).toString().trim() === "bfcc641cd19ccbf45e81864f833ec1ee74f46e1b", "取り込んだエンジンは 1.2.0 で、元のファイルと 1 バイトも違わない");
ok(reps.every(r => r.prior.ok && r.prior.claims.length === 3 && r.prior.claims.every(p => p.status === "proved" && p.agree && p.bytes > 0)), "どの会議も、厳密値を命題にした 3 件 (P1〜P3) が証明される");
ok(reps[0].prior.claims[0].claim === "(2 + 5/2 + 1 + 5/2 + 3) * (1 + 7/20 * 1) = 297/20" && reps[0].prior.claims[2].claim === "594/25 / 2 = 297/25" && /未知事前エンジン: 命題 3 \/ 3 を証明/.test(L.summary(reps[0])), "命題は企画の値と BadaGPT の厳密値から作る");
let pj = L.priorJudge([{ id: "X", title: "t", claim: "297/20 * 8/5 = 23" }, { id: "Y", title: "t", claim: "2.5 = 5/2" }, { id: "Z", title: "t", claim: "1/2 + 1/3 = 5/6" }]);
ok(!pj.ok && pj.claims.map(c => c.status).join() === "disproved,unknown,proved" && !pj.claims[0].agree && pj.claims[2].agree, "厳密値が違えば反証、読めない命題は不明 (送り手の「証明」という主張は信用しない)", JSON.stringify(pj.claims.map(c => c.status)));
ok(!L.priorJudge([]).ok, "命題が 1 つも無ければ、合格にしない");
bad = 0;
for (let i = 0; i < 150; i++) {
  const features = Array.from({ length: 1 + rnd(6) }, (_, k) => ({ name: "f" + k, priority: 1, weeks: (1 + rnd(12)) / 2 })), platforms = ["Android", "iOS", "Windows", "Linux", "Web"].slice(0, 1 + rnd(5)), team = 1 + rnd(4);
  const est = Ag.estimate(features, platforms, team), plan = { features, later: [], platforms, estimate: est, team, total_weeks: est.calendar_weeks, milestones: [] }, g = L.gptAudit(plan, null);
  if (!L.priorJudge(L.priorClaims(plan, g.exact)).ok) bad++;
  const wrong = Object.assign({}, g.exact, { impl: E.poly.F(g.exact.impl.n + 1n, g.exact.impl.d) }), wj = L.priorJudge(L.priorClaims(plan, wrong));
  if (wj.ok || wj.claims[0].status !== "disproved") bad++;
}
ok(bad === 0, "無作為の企画 150 件: BadaGPT の厳密値は証明され、わざと 1 だけずらした値は反証される", bad);

console.log("成果物");
const d = L.deliverables(meetings[0], null, { checkScript }), base = K.deliverables(meetings[0]);
ok(d && Object.keys(base.files).every(n => n in d.files) && ["audit/audit.md", "audit/estimate.bada", "audit/certificate.json"].every(n => n in d.files), "Mostik の成果物に audit/ の 3 つが加わる");
ok(d.files[".github/workflows/build.yml"] === base.files[".github/workflows/build.yml"] && d.files["app/cordova/config.xml"] === base.files["app/cordova/config.xml"] && d.files["app/electron/package.json"] === base.files["app/electron/package.json"], "ビルドの設定は Mostik のまま");
ok(/## 8\. 製作・検算・封印/.test(d.files["paper/paper.md"]) && /\\section\{製作・検算・封印\}[\s\S]*\\end\{document\}\s*$/.test(d.files["paper/paper.tex"]), "論文に 1 節が加わる (LaTeX は文書の終わりの前)");
ok(d.audit.ok && d.audit.checks.length === 10 && /\| G10 \| アプリの計算 \| ○ 一致/.test(d.files["audit/audit.md"]) && /\| G8 \| アプリ本体 \| ○ 一致/.test(d.files["audit/audit.md"]) && /\| G9 \| ビルド一式 \| ○ 一致/.test(d.files["audit/audit.md"]), "検算の報告は 10 項目");

console.log("製作 (企画が決まったあと): BadaClaude のアプリ本体と、BadaGPT のビルド一式の検査");
{
  const plan = reps[0].plan, mk = L.claudeMake(plan), html = d.files["index.html"];
  ok(mk.ok && mk.html === html && html !== base.files["index.html"] && /^BadaClaude \(Bada の生成プログラム/.test(d.source) && d.files["audit/maker.bada"] === fs.readFileSync(path.join(__dirname, "..", "src", "reader.bada"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "..", "src", "maker.bada"), "utf8"), "アプリ本体は BadaClaude が maker.bada を実行して作ったもの", mk.error || d.source);
  ok(L.claudeMake(plan).html === mk.html && mk.steps > 100, "同じ企画からは同じアプリ本体 (" + mk.steps + " ステップ)");
  ok(K.verifyApp(html, plan, checkScript).ok && !/fetch\(|XMLHttpRequest|WebSocket|https?:\/\//.test(html), "アプリ本体は Mostik の検査に通り、通信も外部の資源も無い");
  ok(plan.features.every(f => html.includes(f.name)) && plan.milestones.every(m => html.includes(m.phase)) && ["tab-main", "tab-features", "tab-plan", "tab-export"].every(t => html.includes("id='" + t + "'")), "企画の機能・工程と、4 つの画面が入っている");
  const pm = html.match(/var PLAN = (\{.*\});/), data = pm && JSON.parse(pm[1]);
  ok(data && data.features.length === plan.features.length && data.milestones.length === plan.milestones.length && data.total_weeks === plan.total_weeks && data.team === plan.team, "アプリが読むデータ PLAN は企画と同じ");
  const made = meetings.map(m => L.deliverables(m, null, { checkScript }));
  ok(made.every(x => x && x.audit.ok && /^BadaClaude/.test(x.source) && L.verifyKit(x.files).ok) && new Set(made.map(x => x.files["index.html"])).size === meetings.length, "どの議題でも BadaClaude が別々のアプリ本体を作り、検算と封印が合う", made.map(x => x && x.source).join(" | "));
  const evil = JSON.parse(JSON.stringify(plan)); evil.domain = "</script><img src=x onerror=alert(1)>"; evil.features[0].name = "<b>&\"'";
  const em = L.claudeMake(evil);
  ok(em.ok && em.html.split("</script>").length === 2 && !em.html.includes("<img src=x") && em.html.includes("&lt;b&gt;&amp;&quot;&#39;") && checkScript(em.html.match(/<script>([\s\S]*)<\/script>/)[1]) === null, "企画の文字列は HTML とスクリプトの両方でエスケープされる", em.error);
  const cert2 = JSON.parse(d.files["audit/certificate.json"]);
  ok(/^BadaClaude/.test(cert2.app_made_by) && "audit/maker.bada" in cert2.files && /BadaClaude が Bada の生成プログラム/.test(d.files["paper/paper.md"]) && /BadaGPT が検査した/.test(d.files["paper/paper.md"]) && /GitHub Actions に通すと出来る/.test(d.files["paper/paper.md"]), "証明書と論文に、誰が何を作ったかが入る");
  const ext = L.deliverables(meetings[0], { html: K.appHtml(plan), source: "外部の生成 AI" }, { checkScript });
  ok(ext.source === "外部の生成 AI" && !("audit/maker.bada" in ext.files) && ext.files["index.html"] === K.appHtml(plan) && /BadaClaude は作っていない/.test(ext.files["paper/paper.md"]), "外部の生成 AI のアプリ本体があれば、そちらを使う");
  const kc = L.kitCheck(d.files);
  ok(kc.ok && /AppImage \/ deb/.test(kc.detail), "BadaGPT のビルド一式の検査 (G9) が通る", kc.detail);
  const breakKit = (name, fn) => { const f = Object.assign({}, d.files); if (fn) f[name] = fn(f[name]); else delete f[name]; return L.kitCheck(f); };
  const broken = [breakKit("app/cordova/config.xml"), breakKit("app/cordova/config.xml", s => s.replace(/<widget id="[^"]+"/, '<widget id="io.example.other"')), breakKit("app/electron/package.json", s => s.replace('"AppImage"', '"snap"')),
    breakKit("app/electron/package.json", s => s.replace('"nsis"', '"msi"')), breakKit(".github/workflows/build.yml", s => s.replace("  windows-exe:", "  windows:")), breakKit("app/electron/package.json", () => "{")];
  ok(broken.every(b => !b.ok), "ビルド一式の欠けや食い違い (ファイルが無い・ID が違う・出力の形式が違う・ジョブが無い) に気づく", broken.map(b => b.ok).join());
}
const cert = JSON.parse(d.files["audit/certificate.json"]);
ok(cert.verdict === "consistent" && cert.three_way_agreement === true && cert.paper_seal_checked_by_badaclaude === true && cert.unknown_prior.length === 3 && cert.unknown_prior.every(p => p.status === "proved") && /未知事前エンジン 1\.2\.0/.test(cert.issuer), "証明書: 一致・3 者の合意・論文の封印の確認・未知事前エンジンの判定");
ok(/## 3\. 未知事前エンジンの判定[\s\S]*\| P3 \| 期間 \| `594\/25 \/ 2 = 297\/25` \| ∎ 証明 \|/.test(d.files["audit/audit.md"]) && /未知事前エンジン \(命題の判定\)[^\n]*3 件のうち、3 件を証明/.test(d.files["paper/paper.md"]), "検算の報告と論文に、未知事前エンジンの判定が入る");
ok(E.checkSeal(cert) && E.checkSeal(cert, [1, 1, 1]) && !E.checkSeal(cert, [1, -2, 1, -2]), "証明書の封印は BadaGPT の checkSeal で開く (鍵が違えば開かない)");
ok(Lab.checkSealText(d.files["paper/paper.md"], cert.paper_seal) && !Lab.checkSealText(d.files["paper/paper.md"] + " ", cert.paper_seal), "論文の封印は BadaClaude の証明ラボで確かめられる");
ok(Object.keys(cert.files).length === Object.keys(d.files).length - 1 && cert.files["index.html"] === E.hex(E.sha256(d.files["index.html"])), "証明書に各ファイルの SHA-256 がある");
const d2 = L.deliverables(hold(AGENDAS[0]), null, { checkScript });
ok(d2.sha256 === d.sha256 && d.sha256 === E.hex(E.sha256(d.zip)), "同じ会議なら、どの端末でも同じ ZIP になる (封印に乱数を使わない)");
ok(E.hex(E.sha256(K.zip(d.files))) === d.sha256, "受け取った側がファイルから作り直した ZIP も同じ");
const v = L.verifyKit(d.files);
ok(v.ok && v.certSeal && v.paperSeal && !v.changed.length && /一致。封印を確認/.test(L.kitNote(d.files)), "成果物の確認: 封印とハッシュが合う");
ok(L.downloads(d).length === 8 && L.downloads(d).slice(0, 3).every(x => /^📦 /.test(x[0]) && x[2] instanceof Uint8Array) && L.downloads(base).length === 0, "保存ボタンに足すもの 8 つ (うち 3 つはパッケージ) (Mostik だけの成果物には無い)");

console.log("いろいろな型のアプリ: 型の選び方と、アプリの計算の検算 (4 者)");
{
  const Kinds = require("../src/kinds.js"), U = (function (self, module) { return require("../vendor/unknown_prior_engine.js"); })();
  const hold = text => { const mt = new M.Meeting(); mt.build = true; let seq = 0; mt.add({ seq: seq++, role: "host", kind: "agenda", text }); for (let g = 0; g < 60 && !mt.done(); g++) for (const role of M.ORDER) { const x = mt.next(role); if (x) { mt.add(Object.assign({ seq: seq++, role }, x)); break; } } return mt; };
  const want = [["スマホ向けの予約アプリを 3か月で作りたい", "booking"], ["ネットショップを作りたい", "shop"], ["英単語の学習アプリ", "learn"], ["体重の記録アプリ", "health"], ["家計簿アプリを 2か月で作りたい", "ledger"], ["タスク管理アプリを作りたい", "todo"],
    ["習慣トラッカー", "habit"], ["パズルゲーム", "game"], ["社内のチャット", "board"], ["分数の電卓", "calc"], ["日記とメモのアプリ", "notes"], ["在庫管理", "table"], ["便利な道具", "records"], ["音声認識アプリを作りたい", "speech"], ["リーマン予想解析アプリ", "riemann"], ["思念波で交信するアプリ", "mostik"], ["資料集のアプリ", "library"]];
  const made = want.map(([a]) => L.deliverables(hold(a), null, { checkScript }));
  ok(Kinds.LIST.length === 17 && new Set(want.map(w => w[1])).size === 17 && made.every((x, i) => x.audit.made.ok && x.audit.made.kind.id === want[i][1]), "17 の議題から 17 種類の型が選ばれる", made.map(x => x.audit.made.ok ? x.audit.made.kind.id : x.audit.made.error).join());
  ok(made.every(x => x.audit.ok && x.audit.logic && x.audit.logic.ok && x.audit.checks.length === 10 && L.verifyKit(x.files).ok), "どの型でも、検算 10 項目・アプリの計算・封印が合う", made.map(x => x.audit.checks.filter(c => !c.ok).map(c => c.id).join("+")).join());
  ok(made.every(x => K.verifyApp(x.files["index.html"], x.plan, checkScript).ok && x.files["index.html"].length < 40000 && x.files["index.html"].split("</script>").length === 2), "どの型のアプリ本体も Mostik の検査に通る (1 つ 40 KB 未満)");
  ok(made.every((x, i) => { const k = Kinds.byId(want[i][1]), h = x.files["index.html"]; return h.includes("data-tab='main'>" + k.name + "<") && h.includes('"kind":"' + k.id + '"') && h.includes(k.does); }), "アプリに型の名前と、できること・無いものが書いてある");
  const lg = made.map(x => x.audit.logic), nc = lg.reduce((s, x) => s + x.cases.length, 0), nl = lg.reduce((s, x) => s + x.laws.length, 0), nb = lg.reduce((s, x) => s + x.behaviors.length, 0);
  ok(nc >= 14 && nl >= 6 && nb >= 21 && lg.every(x => x.cases.every(r => r.app_ok && r.bada_ok && r.status === "proved") && x.laws.every(r => r.app_ok && r.bada_ok && r.status === "proved")), "数値 " + nc + " 件・閉じた式 " + nl + " 件・動作 " + nb + " 件: アプリ・BadaGPT・BadaClaude・未知事前エンジンが合う");
  ok(made[1].audit.logic.cases[1].exact === "2673/25" && made[1].audit.logic.cases[1].app === "2673/25" && made[9].audit.logic.cases[2].exact === "42/5", "整数にならない値も分数のまま合う (99 円の税込み 8% = 2673/25、7 / (1/2 + 1/3) = 42/5)");
  ok(E.poly.fStr(L.evalExact("(2/3) * (9/4) - 5/6")) === "2/3" && E.poly.fStr(L.evalExact("-3 - -1/2")) === "-5/2" && (() => { try { L.evalExact("1 + x"); return false; } catch (e) { return true; } })(), "式の厳密な計算 (BadaGPT の分数)");
  const cert3 = JSON.parse(made[2].files["audit/certificate.json"]);
  ok(cert3.app_kind.id === "learn" && /学習/.test(cert3.app_kind.chosen_by) && cert3.app_logic.ok && cert3.app_logic.laws[0].claim === "sum(k=1..n, 2k-1) = n^2" && cert3.app_logic.laws[0].status === "proved" && "audit/logic.bada" in cert3.files, "証明書に、型・選んだ理由・アプリの計算の判定が入る");
  ok(/## 4\. アプリの計算 \(学習 の型\)/.test(made[2].files["audit/audit.md"]) && /\| L1 \|[^\n]*∎ 証明/.test(made[2].files["audit/audit.md"]) && /アプリの型は「学習」\(議題の「学習」「単語」から/.test(made[2].files["paper/paper.md"]), "検算の報告と論文に、型とアプリの計算が入る");
  { const I = new (require("../../bada_claude/src/engine.js").Interp)({ host: {}, maxSteps: 2e6 }); I.run(made[4].files["audit/logic.bada"]); const o = JSON.parse(I.out[I.out.length - 1]);
    ok(o.values[0] === 153520 && o.laws[0][11] === 153000, "logic.bada は BadaClaude の処理系でそのまま動く (家計簿: 残高 153520、積立 12 か月 153000)"); }
  // 思念波の会議では議題が分野の番号になるので、型は分野から決まる
  const viaDomain = [["スマホ向けの予約アプリ", "booking"], ["英単語の学習アプリ", "learn"], ["パズルゲーム", "game"], ["家計簿アプリ", "records"]].map(([a, id]) => [L.chooseKind(K.planOf(hold(K.canonicalAgenda(a)))), id]);
  ok(viaDomain.every(([k, id]) => k && k.id === id) && /分野から/.test(L.kindReason(viaDomain[3][0])), "議題が分野だけになっても (思念波)、分野から型が決まる。分野に無い型は「記録」になる", viaDomain.map(([k]) => k && k.id).join());
  // アプリの計算を書き換えると G10 が気づく
  const tamper = (i, from, to) => { const h = made[i].files["index.html"]; if (!h.includes(from)) return null; return L.logicCheck(h.replace(from, to), want[i][1]); };
  const t1 = tamper(2, "daysToMaster: function (n) { return n * n; }", "daysToMaster: function (n) { return n * n + 1; }"), t2 = tamper(1, "[LOGIC.subtotal(lines) * (100 + taxPct), 100]", "[LOGIC.subtotal(lines) * (101 + taxPct), 100]"),
    t3 = tamper(0, "a.start < b.start + b.len", "a.start <= b.start + b.len"), t4 = tamper(9, "v[0] * w[1] + w[0] * v[1]", "v[0] * w[1] + w[0]"), t5 = tamper(4, "return n * a + d * n * (n - 1) / 2;", "return n * a + d * n * n / 2;");
  ok(t1 && !t1.ok && !t1.laws[0].app_ok && t1.laws[0].status === "proved", "学習: 閉じた式を n² + 1 に書き換えると、足し上げと合わない (命題そのものは証明されたまま)");
  ok(t2 && !t2.ok && !t2.cases[0].app_ok && t3 && !t3.ok && t3.behaviors.some(b => !b.ok) && t4 && !t4.ok && t5 && !t5.ok && !t5.laws[0].app_ok, "販売の税・予約の重なり・電卓の足し算・家計簿の積立を書き換えると、それぞれ気づく");
  const broken = L.logicCheck(made[0].files["index.html"].replace("/*LOGIC*/", "/*LOGIC*/ }"), "booking");
  ok(broken && !broken.ok && /LOGIC を読めない/.test(broken.error) && L.logicCheck(K.appHtml(reps[0].plan), "booking") === null, "LOGIC が壊れていれば不一致、印の無いアプリ (雛形や外部の生成 AI) は検算の対象外");
  const wrongLaw = L.priorJudge([{ id: "X", title: "誤った式", claim: "sum(k=1..n, 2k-1) = n^2 + 1" }]);
  ok(!wrongLaw.ok && wrongLaw.claims[0].status === "disproved", "未知事前エンジンは、誤った閉じた式を反証する");
  const deck = L.sampleDeck();
  ok(deck.length >= 8 && deck.some(c => /^○/.test(c.back)) && deck.some(c => /^×/.test(c.back)) && deck.every(c => { const v = U.verify(c.front.replace("正しい? ", "")); return /^○/.test(c.back) ? v.status === "proved" : v.status === "disproved"; }) && made[2].files["index.html"].includes(JSON.stringify(deck[0].front).slice(1, -1).replace(/</g, "\\u003c")),
    "学習の型の見本: 未知事前エンジンが想像した " + deck.length + " 問。○ は証明、× は反証されたもの (真偽が混ざる)");
  ok(!made[0].files["index.html"].includes("正しい? "), "見本の問題は、学習の型のアプリにだけ入る");
  const mp = L.plugins().filter(p => p.id === "mostik")[0], kindsText = mp.onCommand("型", { meeting: hold("予約アプリ") });
  ok(Kinds.LIST.every(k => kindsText.includes("● " + k.name + " — ")) && /17 種類/.test(kindsText), "/mostik 型: 17 種類の型と手がかりの言葉が出る");

  console.log("リーマン予想解析の型");
  {
    const rz = made[14], h = rz.files["index.html"], RL = new Function(h.match(/\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//)[1] + "\nreturn LOGIC;")(), lgz = rz.audit.logic;
    const known = [14.134725142, 21.022039639, 25.010857580, 30.424876126, 32.935061588, 37.586178159, 40.918719012, 43.327073281, 48.005150881, 49.773832478];
    const z50 = RL.zeros(0, 50);
    ok(z50.length === 10 && z50.every((z, i) => Math.abs(z - known[i]) < 1e-8), "高さ 50 までの零点 10 個が、知られている値と 10^-8 以内で合う", z50.join());
    ok([14.5, 20, 77.7, 150, 199].every(t => Math.abs(RL.zEM(t) - E.hardyZ(t)) < 1e-8) && [250, 1000, 5000, 9999].every(t => Math.abs(RL.zRS(t) - E.hardyZ(t)) < 2e-6 && Math.abs(RL.zRS(t) - RL.zEM(t)) < 2e-6), "Z(t): オイラー・マクローリンの式は BadaGPT と 10^-8、リーマン・ジーゲルの式は 2×10^-6 以内で合う");
    ok(RL.count(0, 100) === 29 && RL.count(0, 1000) === 649 && RL.zeros(0, 5000).length === 4520, "零点の個数: 高さ 100 まで 29、1000 まで 649、5000 まで 4520 (知られている個数と同じ)");
    const z7 = RL.zeros(7000, 7010), z7f = RL.zeros(7000, 7010, 4);
    ok(z7f.length === z7.length + 2 && z7f.some((z, i) => i && z - z7f[i - 1] < 0.04), "近い 2 つの零点 (t ≈ 7005、間隔 0.04 未満) は粗い刻みでは見落とすが、刻みを細かくすると見つかる", z7.length + " → " + z7f.length);
    ok(JSON.stringify(RL.stripCount(1, 100)) === "[29,0]" && RL.count(1, 100) === 29, "偏角の原理: 1 < t < 100 の帯の中の零点 29 個 = 臨界線の上の零点 29 個");
    ok(Math.abs(RL.zeta(2, 0)[0] - Math.PI * Math.PI / 6) < 1e-12 && Math.abs(RL.zeta(-1, 0)[0] + 1 / 12) < 1e-12 && Math.abs(RL.zeta(0, 0)[0] + 0.5) < 1e-12 && Math.hypot.apply(null, RL.zeta(0.5, known[0])) < 1e-8 && Math.abs(RL.gram(126) - 282.4547208) < 1e-6, "ζ(2)・ζ(−1)・ζ(0)・最初の零点での値・グラム点");
    ok(lgz.ok && lgz.cases.length === 3 && lgz.cases[1].exact === "-1/30" && lgz.cases.every(r => r.app_ok && r.bada_ok && r.status === "proved") && lgz.behaviors.length === 9 && lgz.behaviors.filter(b => /BadaGPT と照合|未知事前エンジン/.test(b.title)).length === 4, "検算: ベルヌーイ数は 4 者で、零点と Z(t) は BadaGPT・未知事前エンジンが計算し直した値と照合する");
    const zt = (from, to) => h.includes(from) ? L.logicCheck(h.replace(from, to), "riemann") : null;
    const z1 = zt("- t / 2 - Math.PI / 8 + 1 / (48 * t)", "- t / 2 - Math.PI / 7 + 1 / (48 * t)"), z2 = zt("[-1, 30]", "[-1, 31]"), z3 = zt("re += qr + pc / 2;", "re += qr + pc / 3;");
    ok(z1 && !z1.ok && z1.behaviors.some(b => !b.ok && /BadaGPT と照合: リーマン・ジーゲル/.test(b.title)) && z2 && !z2.ok && !z2.cases[1].app_ok && z3 && !z3.ok && z3.behaviors.some(b => !b.ok && /未知事前エンジンと照合/.test(b.title)), "θ(t) の式・ベルヌーイ数・ζ の式を書き換えると、それぞれ気づく (BadaGPT と未知事前エンジンの照合が見つける)");
    ok(/リーマン予想解析アプリ/.test(h) && /証明でも反証でもありません/.test(h) && /有限の範囲の数値計算/.test(h) && /リーマン予想解析/.test(rz.files["paper/paper.md"]), "アプリと論文に、確かめる範囲と限界 (証明ではない) が書いてある");
  }
  console.log("音声認識の型");
  {
    const sp8 = made[13], h = sp8.files["index.html"], SL = new Function(h.match(/\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//)[1] + "\nreturn LOGIC;")(), lgs = sp8.audit.logic;
    const tone = Array.from({ length: 256 }, (_, i) => Math.sin(2 * Math.PI * 20 * i / 256)), re = tone.slice(), im = tone.map(() => 0); SL.fft(re, im);
    const pw = re.map((r, i) => r * r + im[i] * im[i]), tot = pw.reduce((x, y) => x + y, 0), en = tone.reduce((x, y) => x + y * y, 0);
    ok(Math.abs(tot / 256 - en) < 1e-9 && Math.abs(pw[20] - 128 * 128) < 1e-6 && SL.frames(8256) === 101 && SL.frames(200) === 0, "FFT: エネルギーが保たれ (パーセバルの等式)、山が正しい位置に出る。区間の数");
    const A = SL.features(SL.synth([[750, 1200, 220], [300, 2300, 220]], 120, 7)), A2 = SL.features(SL.synth([[750, 1200, 260], [300, 2300, 190]], 132, 9)), Bq = SL.features(SL.synth([[300, 2300, 200], [450, 900, 240]], 120, 7));
    ok(A.length > 30 && A[0].length === 24 && A.every(v => v.every(Number.isInteger)) && SL.dtw(A, A) === 0 && SL.dtw(A, A2) < SL.dtw(A, Bq) / 2 && SL.dtw(A, Bq) === SL.dtw(Bq, A) && SL.dtw(A, A.concat(A, A)) === Infinity, "特徴 (MFCC 12 個と変化 12 個) と DTW: 同じ言葉は近く、違う言葉は 2 倍より遠い。長さが違いすぎれば比べない");
    const words = [{ label: "a", f: A }, { label: "b", f: Bq }], noise = SL.features(Array.from({ length: 4000 }, (_, i) => 0.1 * Math.sin(i * i * 0.001)));
    ok(SL.classify(A2, words).label === "a" && SL.classify(A2, words).sure && !SL.classify(noise, words).sure && !SL.classify(A2, [words[0]], 0.5).sure && SL.classify(A2, []).label === "", "聞き分け: 近い言葉を選ぶ。どれとも遠い音や、上限より遠いものは「分からない」にする");
    const seg = SL.segmenter(), rs = SL.resampler(48000), sig = []; for (let i = 0; i < 48000 * 3; i++) { const t = i / 48000; sig.push((t > 0.8 && t < 1.3) || (t > 2.0 && t < 2.4) ? 0.2 * Math.sin(2 * Math.PI * 440 * t) : 0.0004 * Math.sin(i)); }
    const utts = []; for (let i = 0; i < sig.length; i += 2048) seg.push(rs(sig.slice(i, i + 2048))).forEach(u => utts.push(u.length / 8000));
    ok(utts.length === 2 && Math.abs(utts[0] - 0.75) < 0.15 && Math.abs(utts[1] - 0.65) < 0.15, "切り出し: 48000 Hz の 3 秒の音から、声のある 2 か所を取り出す", utts.join());
    ok(JSON.stringify(SL.selfTest()) === '["a","b","c","b","a"]' && lgs.ok && lgs.cases.length === 3 && lgs.cases.every(r => r.app_ok && r.bada_ok && r.status === "proved") && lgs.behaviors.length === 4, "検算: 区間の数と DTW の費用は 4 者で、聞き分けは合成音で通しで確かめる");
    const st = (from, to) => h.includes(from) ? L.logicCheck(h.replace(from, to), "speech") : null;
    const s1 = st("prev[j - 1] + 2 * d", "prev[j - 1] + 3 * d"), s2 = st("xr = re[b] * cr - im[b] * ci", "xr = re[b] * cr + im[b] * ci"), s3 = st("Math.floor((n - LOGIC.WIN) / LOGIC.HOP) + 1", "Math.floor((n - LOGIC.WIN) / LOGIC.HOP)");
    ok(s1 && !s1.ok && !s1.cases[2].app_ok && s2 && !s2.ok && s2.behaviors.some(b => !b.ok) && s3 && !s3.ok && !s3.cases[0].app_ok, "DTW の重み・FFT・区間の数を書き換えると、それぞれ気づく");
    ok(/音声認識アプリ/.test(h) && /音はこの端末の中で処理し/.test(h) && /ブラウザーの提供元のサーバーに送って/.test(h) && /登録していない言葉/.test(h) && !/https?:\/\/(?!www\.w3\.org)/.test(h), "アプリに、方式と限界 (登録した言葉だけ。書き取りはブラウザーの機能で、通信することがある) が書いてある");
    const Pk = require("../src/packager.js"), has = (apk, t) => { const u = Buffer.from(t, "utf16le"); return Buffer.from(apk).includes(u); };
    const apkS = sp8.packages.files[0].bytes, apkR = made[14].packages.files[0].bytes;
    ok(sp8.packages.id === "bada-speech" && has(apkS, "android.permission.RECORD_AUDIO") && has(apkS, "uses-permission") && !has(apkR, "RECORD_AUDIO") && !has(apkR, "uses-permission") && !has(made[0].packages.files[0].bytes, "uses-permission") && Pk.identify(h).perms.length === 1, "APK: マイクの権限を持つのは音声認識の型だけ。ほかの型は権限を何も持たない");
  }
  console.log("思念波交信の型 (mostik): 文章を送らずに、音の波で意味をやり取りするアプリ");
  {
    const pk = a => L.chooseKind({ agenda: a, domain: "一般" });
    const asks = ["ロシアのエンジニアが作ったテキストを介さずにコンピューター同士で交信できるmostikというアプリを作ってください", "思念波でやり取りできるアプリ", "文字を使わずに端末どうしで意味を送るアプリ", "Mostik を作って", "テレパシーのように交信するツール"];
    ok(asks.every(a => { const k = pk(a); return k.id === "mostik" && !k.fallback && k.cannot.length === 0; }), "説明から思念波交信の型が選ばれる (「テキストを介さずにコンピューター同士で交信できる mostik」など 5 つの言い方)", asks.map(a => pk(a).id).join());
    const md = L.deliverables(hold(asks[0]), null, { checkScript }), mh = md.files["index.html"], lg = md.audit.logic;
    const ML = new Function(mh.match(/\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//)[1] + "\nreturn LOGIC;")();
    ok(md.audit.ok && md.audit.checks.length === 10 && L.verifyKit(md.files).ok && K.verifyApp(mh, md.plan, checkScript).ok && /<title>思念波交信アプリ<\/title>/.test(mh) && lg.ok && lg.kind === "mostik" && lg.cases.length === 3 && lg.behaviors.length === 6 && lg.cases.every(r => r.app_ok && r.bada_ok && r.status === "proved"),
      "作られたアプリ: 検算 10 項目・封印・Mostik の検査が合う。計算の検算は数値 3 件 (4 者が一致)・動作 6 件", md.audit.checks.filter(c => !c.ok).map(c => c.id).join());
    const t1 = L.logicCheck(mh.replace("return 32 + 3 * sym;", "return 32 + 2 * sym;"), "mostik"), t2 = L.logicCheck(mh.replace("s += (i + 1) * syms[i];", "s += syms[i];"), "mostik"), t3 = L.logicCheck(mh.replace("top >= 6 * second ? best : -1", "top >= 6 * second ? best ^ 1 : -1"), "mostik");
    ok(!t1.ok && !t1.cases[0].app_ok && !t2.ok && !t2.cases[1].app_ok && !t3.ok && t3.cases.every(c => c.app_ok) && !t3.behaviors[3].ok, "周波数の割り当て・確かめの数・受信を書き換えると、検算で気づく");
    let bad = 0, seed = 11, n = 0;
    for (let t = 0; t < 200; t++) { const a = []; for (let i = 0; i < 1 + t % 8; i++) { seed = seed * 48271 % 2147483647; a.push(seed % 58); } n++; if (ML.relay(a, 0.1).join() !== a.join()) bad++; }
    const all = []; for (let i = 0; i < 58; i += 8) all.push(ML.relay(Array.from({ length: Math.min(8, 58 - i) }, (_, k) => i + k), 0.05).join());
    ok(bad === 0 && all.join() === Array.from({ length: 58 }, (_, i) => i).join(), "無作為の思念 200 件と、58 個の意味のすべてが、雑音を足した波から正しく届く", bad + " / " + n);
    const wv = ML.wave(ML.frame([2, 28, 49, 51, 43])), big = wv.map(v => v * 0.3 + 0.9 * Math.sin(v * 77)), rc = ML.receiver(), junk = rc.push(big);
    ok(wv.length === ML.samples(5) && wv.every(v => typeof v === "number" && Math.abs(v) <= 0.5) && ML.WORDS.length === 48 && new Set(ML.WORDS).size === 48 && ML.text(ML.digits(2026)) === "2026" && ML.unframe([]) === null && ML.unframe([58, 3]) === null && junk.every(g => !g.ok) && ML.relay([5], 0.02, 60)[0] === -1,
      "波は数の列だけで出来ていて、文字を含まない。壊れた波・乱れた波は受け取らない");
    const has = (apk, t) => Buffer.from(apk).includes(Buffer.from(t, "utf16le"));
    ok(md.packages.id === "bada-mostik" && has(md.packages.files[0].bytes, "android.permission.RECORD_AUDIO") && /思念波交信/.test(md.files["paper/paper.md"]), "パッケージ: マイクを使うので、APK はマイクの権限を持つ");
    const st = L.deliverables(hold("思念波の交信と音声認識ができるアプリ"), null, { checkScript });
    ok(st.audit.ok && st.audit.made.kind.id === "suite" && st.audit.made.kind.suite.map(x => x.id).join() === "mostik,speech" && st.audit.logic.ok, "ほかの型とまとめられる (思念波交信・音声認識)", st.audit.made.kind.id);
  }
  console.log("思念波の会議: 要望の文章は送らず、作るアプリの型を番号にして送る");
  {
    const base = t => K.agendaText(K.agendaSpec(t)), ask = "音声認識アプリとリーマン予想解析アプリを Android 向けに 13 週間で作ってください";
    const th = L.thoughtAgenda(ask, base(ask)), w = L.wirePack({ seq: 0, role: "host", kind: "agenda", text: th.text }), rx = L.wireUnpack(JSON.parse(JSON.stringify(w)), new M.Meeting());
    ok(th.kinds.join() === "0,1" && th.text === "音声認識とリーマンのアプリを、Android 向けに、13 週間で作る" && w.k.join() === "0,1" && !/[^\x00-\x7f]/.test(JSON.stringify(w)) && rx.text === th.text && L.chooseKind({ agenda: rx.text, domain: "一般" }).suite.map(x => x.id).join() === "speech,riemann",
      "2 つの要望が、型の番号 [0, 1] として伝わり、受けた端末が同じ議題を作って、同じアプリ (音声認識・リーマン予想解析) になる。電文に文字は無い", JSON.stringify([th, w, rx && rx.text]));
    const each = Kinds.LIST.filter(k => k.keys.length).map((k, i) => { const nm = k.id === "library" ? "資料集" : k.name, t = L.thoughtAgenda(nm + "のアプリを作りたい", base(nm + "のアプリを作りたい")), m = L.wireUnpack(L.wirePack({ seq: 0, role: "host", kind: "agenda", text: t.text }), new M.Meeting()); return t.kinds.join() === String(i) && m.text === t.text && L.chooseKind({ agenda: m.text, domain: "一般" }).id === k.id; });
    ok(each.length === 16 && each.every(Boolean), "言葉で選べる 16 種類の型のどれも、番号で伝わって同じ型になる", each.join());
    const d1 = L.thoughtAgenda("映画の感想アプリで、題名、評価、感想を記録したい", base("映画の感想アプリ")), d2 = L.thoughtAgenda("便利な道具", base("便利な道具")), plain = L.wirePack({ seq: 0, role: "host", kind: "agenda", text: base("便利な道具") });
    ok(d1.kinds.length === 0 && d1.text === base("映画の感想アプリ") && d2.kinds.length === 0 && plain.k === undefined && L.wireUnpack(plain, new M.Meeting()).text === base("便利な道具") && L.wireUnpack(Object.assign({}, w, { k: [99] }), new M.Meeting()).text === base(th.text) && L.wirePack({ role: "guest", kind: "comment", text: "今日は暑いですね" }) === null,
      "項目の説明 (組み立て) や、型を読み取れない要望は、これまでどおり分野の番号で伝わる。おかしな番号は使わない");
    const mt = hold(th.text), dd = L.deliverables(mt, null, { checkScript });
    ok(dd.audit.ok && dd.audit.made.kind.id === "suite" && dd.audit.logic.ok, "思念波で伝わった議題から、要望どおりのアプリが出来る");
  }
  console.log("レポート・論文の投稿: 読み取った手がかりを議題にして、会議から製作まで");
  {
    const RP = require("./reports.js"), r1 = L.reportOf(RP.speech), r2 = L.reportOf(RP.two), r3 = L.reportOf(RP.custom), r4 = L.reportOf(RP.none), r5 = L.reportOf(RP.weather);
    ok(r1.ok && r1.agenda === "音声認識のアプリを、Android 向けに、13 週間で作る" && r1.report.title === "高齢者の見守りにおける音声入力の活用に関する報告" && r1.report.hints.map(h => h.id).join() === "speech" && /提案する/.test(r1.report.hints[0].quotes[0]) && /→ 作るアプリ: 音声認識/.test(r1.note) && /この議題で会議を始めます/.test(r1.note),
      "報告書 (Markdown): 「〜のアプリを開発することを提案する」の文から、音声認識・Android・3 か月を読み取って議題にする", r1.agenda);
    ok(r2.ok && r2.report.hints.map(h => h.id).join() === "riemann,speech" && r2.report.kind.id === "suite" && r2.report.title === "素数の分布と零点の数値的検証、および結果の音声による読み上げ入力" && !/\\section|documentclass/.test(r2.note), "論文 (LaTeX): 2 つの要望 (零点の解析ツール・音声認識) を読み取って、1 つのアプリにまとめる議題にする", r2.agenda);
    ok(r3.ok && r3.report.kind.id === "custom" && r3.report.kind.spec.fields.map(f => f.name).join() === "題名,著者,読んだ日,評価,感想" && r3.report.kind.spec.name === "読書の記録" && r3.report.kind.spec.features.includes("month") && r3.report.hints.length === 0 && /項目を並べた文から/.test(r3.note), "レポート: 項目を並べた文 (題名、著者、読んだ日、評価、感想を記録する) から、説明のとおりに組み立てる議題にする", r3.agenda);
    ok(!r4.ok && r4.agenda === "" && /手がかりを読み取れませんでした。会議は始めません/.test(r4.note) && !r5.ok && /作れないもの: 「天気」/.test(r5.note) && /「地図」/.test(r5.note), "手がかりの無い文章や、作れないもの (天気・地図) だけのレポートでは、会議を始めず、理由を知らせる");
    ok(L.reportOf("スマホ向けの予約アプリを\n3か月で作りたい") === null && L.reportOf("/mostik 型") === null && L.isReport(RP.none) && L.isReport("論文: 予約アプリ"), "短い議題や命令は、レポートとして読まない (200 文字以上か、先頭に「レポート:」「論文:」がある文章を読む)");
    const d1 = L.deliverables(hold(r2.agenda), null, { checkScript }), c1 = JSON.parse(d1.files["audit/certificate.json"]), pm = d1.files["paper/paper.md"];
    ok(d1.audit.ok && d1.audit.made.kind.id === "suite" && d1.audit.logic.ok && L.verifyKit(d1.files).ok && c1.report.title === r2.report.title && c1.report.sha256 === r2.report.sha256 && c1.report.hints.length === 2 && /## もとにしたレポート/.test(pm) && pm.includes(r2.report.sha256) && d1.files["report/report.txt"] === RP.two && c1.files["report/report.txt"].length === 64,
      "レポートから始めた会議の成果物: 要望どおりのアプリが出来て、論文と証明書に、もとにしたレポートと手がかりが載る (本文も同梱。封印が合う)");
    const d0 = L.deliverables(hold("タスク管理アプリを作りたい"), null, { checkScript }), t = Object.assign({}, d1.files, { "report/report.txt": RP.two + "x" });
    ok(JSON.parse(d0.files["audit/certificate.json"]).report === null && !d0.files["report/report.txt"] && !/もとにしたレポート/.test(d0.files["paper/paper.md"]) && !L.verifyKit(t).ok && L.verifyKit(t).changed.join() === "report/report.txt", "レポートを使わない会議の成果物は変わらない。同梱したレポートを書き換えると、封印の確認で気づく");
    const cmd = L.plugins().find(p => p.id === "mostik"), help = cmd.onCommand("レポート", {}), tryit = cmd.onCommand("レポート " + RP.speech, {});
    ok(/発言の欄にレポートや論文の本文を貼り付けて/.test(help) && /読み取った議題: 「音声認識のアプリを/.test(tryit) && /試し読みです。会議は始めません/.test(tryit), "/mostik レポート: 使い方と、試し読み");
  }
  console.log("PDF・Word・プログラムのファイルを読み込む。数式・図・グラフ・表も手がかりにする");
  {
    const RP = require("./reports.js"), Pdf = require("../src/pdf.js"), zlib = require("zlib"), fx = n => new Uint8Array(fs.readFileSync(path.join(__dirname, "fixtures", n))), enc = t => new TextEncoder().encode(t);
    const load = n => { const f = L.loadReportFile(n, fx(n)); return { f, r: f.ok ? L.reportOf(f.text) : null }; };
    let seed = 3; const rnd = Array.from({ length: 70000 }, () => (seed = seed * 48271 % 2147483647) % 7 === 0 ? seed & 255 : 65 + seed % 5), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const srcs = [Uint8Array.from(rnd), enc(RP.speech.repeat(40)), new Uint8Array(0), Uint8Array.from({ length: 3000 }, (_, i) => i * 7 & 255)];
    ok(srcs.every(u => [0, 1, 6, 9].every(level => same(Pdf.inflate(new Uint8Array(zlib.deflateSync(Buffer.from(u), { level })), 2), u))) && same(Pdf.ascii85(enc("87cURD]i,\"Ebo80~>")), enc("Hello World!")), "圧縮を解く (Deflate: 無圧縮・固定・動的の 3 方式、ASCII85) が、zlib で圧縮したものを元に戻す");
    const a = load("chromium-speech.pdf"), norm = t => t.replace(/[#\s]/g, "");
    ok(a.f.ok && norm(a.f.text.split("〕")[1]) === norm(RP.speech) && /\(PDF\) から文字を取り出して/.test(a.f.note) && a.r.ok && a.r.agenda === "音声認識のアプリを、Android 向けに、13 週間で作る" && a.r.report.title === "高齢者の見守りにおける音声入力の活用に関する報告",
      "PDF (Chromium で作ったもの): 取り出した文字が、もとの報告書と 1 文字も違わない。音声認識・Android・13 週間の議題になる", a.f.note);
    const b = load("lo-custom.pdf"), c = load("rl-cid.pdf"), e = load("chromium-english.pdf"), x = load("rl-enc.pdf");
    ok(b.r.ok && b.r.report.kind.id === "custom" && b.r.report.kind.spec.fields.map(f => f.name).join() === "題名,著者,読んだ日,評価,感想" && c.r.ok && c.r.agenda === "音声認識のアプリを、Android 向けに、13 週間で作る" && /Voice input reduces the burden \(see Table 1\)\./.test(c.f.text),
      "PDF (LibreOffice で作ったもの・reportlab の日本語の CID 書体): 項目を並べた文や提案の文を読み取る", [b.r && b.r.agenda, c.r && c.r.agenda].join(" | "));
    ok(e.r.ok && e.r.agenda === "音声認識のアプリを、Android 向けに作る" && /propose to develop a speech recognition app/.test(e.f.text), "英語の PDF: 「propose to develop a speech recognition app」から音声認識の議題になる", e.r && e.r.agenda);
    ok(!x.f.ok && /暗号やパスワードで保護された PDF/.test(x.f.note) && !L.loadReportFile("a.pdf", enc("%PDF-1.4\n%%EOF")).ok && !Pdf.text(enc("hello")).ok && !Pdf.text(fx("chromium-speech.pdf").subarray(0, 9000)).ok && !L.loadReportFile("photo.png", enc("x")).ok && !L.loadReportFile("old.doc", enc("x")).ok,
      "暗号で保護された PDF・中身の無い PDF・途中で切れた PDF・画像・古い Word (.doc) は、読み込めないと知らせる (落ちない)");
    const t = load("chromium-table.pdf"), w = load("word-table.docx"), ex = t.r.report.extras, sp = t.r.report.kind.spec;
    ok(t.r.ok && t.r.report.kind.id === "custom" && sp.fields.map(f => f.name + ":" + f.type).join() === "名前:text,日付:date,体重:number,歩数:number,メモ:memo" && sp.features.includes("chart") && ex.tables[0].join() === "日付,体重,歩数,メモ" && ex.graph && ex.formulas.join() === "BMI = w ÷ h^2" && ex.figures.length === 2 && ex.images === 1 && ex.shapes > 5 && /表の見出しから/.test(t.r.note) && /グラフがあるので、グラフの機能を付けます/.test(t.r.note) && /図や画像の中身 \(何が描かれているか\) は読み取れません/.test(t.r.note),
      "表・グラフ・数式・画像のある PDF: 表の見出し (日付・体重・歩数・メモ) を項目にし、グラフがあるのでグラフの機能を付ける。数式 1 個・図 2 個・画像 1 枚・図形を数える", t.r.agenda + " " + JSON.stringify(ex).slice(0, 200));
    ok(w.f.ok && /\(Word\) から文字を取り出して/.test(w.f.note) && w.r.ok && w.r.agenda === t.r.agenda && w.r.report.extras.images === 1, "Word (.docx) の同じ報告書からも、同じ議題になる", w.r && w.r.agenda);
    const m = L.reportOf(L.loadReportFile("report.md", enc(RP.table)).text), f = L.reportOf(L.loadReportFile("paper.tex", enc(RP.formula)).text), fo = L.reportOf("レポート: 面積について\n円の面積は次の式で求める。\nS = 3.14 × r^2\nまた三角形は T = a × h ÷ 2 である。");
    ok(m.ok && m.report.kind.id === "custom" && m.report.extras.tables[0].join() === "日付,体重,歩数,メモ" && m.report.extras.formulas.join() === "BMI = \\frac{w}{h^2}" && m.report.extras.figures.join("/") === "図 1 体重の推移のグラフ (8 週間)/歩数と体重の散布図" && f.ok && f.report.kind.id === "calc" && f.report.extras.formulas.length === 2 && f.report.title === "分数の和について" && fo.ok && fo.report.kind.id === "calc" && /数式から/.test(fo.note),
      "Markdown の表・図・数式、LaTeX の数式を読み取る。数式しか手がかりが無ければ、式を計算する電卓にする", [m.agenda, f.agenda, fo.agenda, JSON.stringify(fo.report.extras.formulas)].join(" | "));
    const py = L.loadReportFile("todo.py", enc(RP.code)), pr = L.reportOf(py.text), js = L.reportOf(L.loadReportFile("reserve.js", enc(RP.codeJa)).text), sj = L.loadReportFile("memo.txt", Uint8Array.from([0x97, 0x5c, 0x96, 0xf1, 0x83, 0x41, 0x83, 0x76, 0x83, 0x8a]));
    ok(/\(Python のプログラム\)/.test(py.note) && pr.ok && pr.report.code && pr.report.kind.id === "todo" && /プログラムを読みました: 「Python・todo.py」/.test(pr.note) && /名前・コメント・文字列に繰り返し出てくる言葉から/.test(pr.note) && js.ok && js.report.kind.id === "booking" && sj.ok && /予約アプリ/.test(sj.text),
      "プログラムのファイル: Python の名前 (TaskList・add_task) からタスク、JavaScript のコメント (予約) から予約の議題になる。Shift_JIS の文字のファイルも読める", [pr.agenda, js.agenda, sj.text].join(" | "));
    const d = L.deliverables(hold(t.r.agenda), null, { checkScript }), pm = d.files["paper/paper.md"];
    ok(d.audit.ok && d.audit.made.kind.id === "custom" && L.verifyKit(d.files).ok && /レポートにあった数式・図・表: 数式 1 個/.test(pm) && /表 1 個 \(見出し: 日付、体重、歩数、メモ\)/.test(pm) && /表の見出し: 日付、体重、歩数、メモ/.test(pm), "PDF から始めた会議の成果物: 表の項目のアプリが出来て、論文に、読み取った数式・図・表が載る");
  }
  console.log("参考文献: 投稿したファイルは発言の欄に入れずに保存し、会議と論文で使う");
  {
    const RP = require("./reports.js"), fx = n => new Uint8Array(fs.readFileSync(path.join(__dirname, "fixtures", n))), enc = t => new TextEncoder().encode(t);
    L.refClear();
    const a1 = L.refAdd("chromium-speech.pdf", fx("chromium-speech.pdf")), l1 = L.refList();
    ok(a1.ok && /を、参考文献に保存しました。発言の欄には入れません/.test(a1.note) && /読み取った手がかり: 音声認識/.test(a1.note) && l1.length === 1 && l1[0].kind === "PDF" && l1[0].hints.join() === "音声認識" && l1[0].sha256.length === 64 && L.agendaFrom("こんにちは", "comment") === null,
      "PDF を参考文献に加える: 種類・文字数・手がかりを覚える (会議の途中の発言には関わらない)", a1.note);
    const g1 = L.refsReport(), own = L.agendaFrom("タスク管理アプリを作りたい", "agenda"), vague = L.agendaFrom("便利な道具", "agenda");
    ok(g1.ok && g1.agenda === "音声認識のアプリを、Android 向けに、13 週間で作る" && g1.report.fromRefs && own.ok && own.agenda === "タスク管理アプリを作りたい" && /参考文献 1 件 「chromium-speech.pdf」 を添えて/.test(own.note) && vague.ok && vague.agenda === g1.agenda && /書かれた要望からは、作るアプリを読み取れなかったので、参考文献から議題を読み取りました/.test(vague.note),
      "要望を書けば、議題は書いたまま (参考文献は添えるだけ)。要望から読み取れないときと、何も書かないときは、参考文献から議題を読み取る", [g1.agenda, own.agenda, vague.agenda].join(" | "));
    const d1 = L.deliverables(hold(own.agenda), null, { checkScript }), c1 = JSON.parse(d1.files["audit/certificate.json"]), pm = d1.files["paper/paper.md"], rf = "references/01-chromium-speech.pdf.txt";
    ok(d1.audit.ok && d1.audit.made.kind.id === "suite" && d1.audit.made.kind.suite.map(x => x.id).join() === "todo,library" && L.verifyKit(d1.files).ok && /## 参考文献/.test(pm) && /\[1\] chromium-speech.pdf — PDF、347 文字/.test(pm) && pm.includes(l1[0].sha256) && /高齢者にとって/.test(d1.files[rf]) && c1.references.length === 1 && c1.references[0].file === rf && c1.report === null && !d1.files["report/report.txt"] && !L.verifyKit(Object.assign({}, d1.files, { [rf]: "x" })).ok,
      "成果物: 要望どおりのアプリ (タスク) に、参考文献の「資料」の画面が付く。論文に「参考文献」の節が加わり、本文が references/ に同梱される (封印の対象)", Object.keys(d1.files).filter(n => /^ref|^report/.test(n)).join());
    const a2 = L.refAdd("todo.py", enc(RP.code)), a3 = L.refAdd("街道.txt", enc(RP.none)), g2 = L.refsReport(), via = L.agendaFrom("便利な道具", "agenda"), d2 = L.deliverables(hold(via.agenda), null, { checkScript }), p2 = d2.files["paper/paper.md"];
    ok(a2.ok && /Python のプログラム/.test(a2.note) && a3.ok && /読み取った手がかり: なし/.test(a3.note) && L.refList().length === 3 && g2.ok && g2.report.hints.map(h => h.id).join() === "speech,todo" && g2.report.kind.id === "suite" && /参考文献 2 件の手がかりを合わせて/.test(g2.note) && d2.audit.ok && d2.audit.made.kind.id === "suite" && /## もとにしたレポート/.test(p2) && /本文は `references\/`/.test(p2) && /\[2\] todo.py — Python のプログラム/.test(p2) && /\[3\] 街道.txt — 文書/.test(p2) && !d2.files["report/report.txt"] && Object.keys(d2.files).filter(n => /^references\//.test(n)).length === 3 && L.verifyKit(d2.files).ok,
      "PDF とソースコードの 2 つの参考文献の手がかりを合わせて、1 つのアプリ (音声認識・タスク) にする。手がかりの無い文献も、参考文献として載る", g2.agenda);
    L.refAdd("todo.py", enc(RP.code)); L.refRemove(0);
    const bad = L.refAdd("rl-enc.pdf", fx("rl-enc.pdf")), left = L.refList().map(r => r.name).join();
    L.refClear(); L.refAdd("街道.txt", enc(RP.none)); const g3 = L.refsReport(), keep = L.agendaFrom("便利な道具", "agenda"); L.refClear();
    const g4 = L.refsReport(), d0 = L.deliverables(hold("タスク管理アプリを作りたい"), null, { checkScript });
    ok(!bad.ok && /暗号やパスワード/.test(bad.note) && left === "街道.txt,todo.py" && g3.ok && g3.agenda === "参考文献を探す資料集のアプリを作る" && L.chooseKind({ agenda: g3.agenda, domain: "" }).id === "library" && /「資料」のアプリを作ります/.test(g3.note) && keep.agenda === "便利な道具" && /「資料」のアプリを作ります/.test(keep.note) && /要望に書かれた働きそのものは、入りません/.test(keep.note) && !g4.ok && L.refList().length === 0 && L.agendaFrom("便利な道具", "agenda") === null && JSON.parse(d0.files["audit/certificate.json"]).references === null && !/## 参考文献/.test(d0.files["paper/paper.md"]),
      "同じ名前は置き換え、削除できる。読めないファイルは加えない。手がかりが無ければ、参考文献の文章を使う「資料」のアプリにする。参考文献が無ければ、これまでと同じ", left);
  }
  console.log("参考文献があれば、要望に合わせて、その文章を使うアプリを作る (資料の型)");
  {
    const planOf = d => JSON.parse(d.files["index.html"].match(/\nvar PLAN = (.*);\n/)[1]), make = ag => { const a = L.agendaFrom(ag, "agenda"), d = L.deliverables(hold(a.agenda), null, { checkScript }); return { a, d, p: planOf(d), k: d.audit.made.kind, html: d.files["index.html"] }; };
    const G = new Function(fs.readFileSync(path.join(__dirname, "..", "src", "kinds", "library.js"), "utf8").match(/\/\*LOGIC\*\/([\s\S]*?)\/\*END LOGIC\*\//)[1] + "\nreturn LOGIC;")();
    L.refClear(); const big = new Uint8Array(fs.readFileSync(path.join(repo, "bada_claude", "sources", "contact_blueprint.pdf"))), ra = L.refAdd("contact.pdf", big);
    const v = make("宇宙船の設計を調べる道具がほしい"), lib = v.p.library, ps = lib.refs[0].passages, src = L.loadReportFile("contact.pdf", big).text;
    ok(ra.ok && v.a.agenda === "宇宙船の設計を調べる道具がほしい" && /「資料」のアプリを作ります/.test(v.a.note) && v.d.audit.ok && v.k.id === "library" && !v.k.fallback && v.p.title === "宇宙船・設計の資料アプリ" && v.p.report.from_refs === true && v.p.report.refs === 1 && /id='refsonly'/.test(v.html) && !/id='fallback'/.test(v.html) && L.verifyKit(v.d.files).ok && v.d.audit.logic.ok,
      "型を読み取れない要望 + 参考文献 (37 ページの PDF) → 汎用の「記録」ではなく、文献の文章を使う「資料」のアプリになる。題名は要望の言葉から付け、要望どおりでないことをアプリに書く", v.p.title + " " + v.k.id + " " + v.a.note.slice(0, 60));
    ok(ps.length > 2000 && !lib.refs[0].cut && lib.focus.join() === "宇宙船,設計" && lib.terms.length === 24 && lib.refs[0].formulas.length === 40 && G.count(ps, "設計") === (src.match(/設計/g) || []).length && G.find(ps, "ジンバル ポッド").length > 0 && ps.some(t => /異次元への輸送機/.test(t)),
      "アプリに、文献の文章 (2000 段落あまり)・よく出てくる言葉・式が入る。要望の言葉 (宇宙船・設計) が探す言葉になり、言葉の回数は文献の本文と同じ", ps.length + " 段落・" + lib.focus.join() + "・" + G.count(ps, "設計") + " 回");
    const w = make("ジンバル環とポッドの天気を見たい"), mi = L.madeInfo(w.html);
    ok(w.k.id === "library" && w.p.report.cannot.length === 1 && w.p.report.cannot[0].word === "天気" && /要望のうち、作れないもの: 「天気」/.test(w.a.note) && /id='cannot'/.test(w.html) && mi.fromRefs && mi.library && mi.refs === 1 && mi.cannot[0].word === "天気" && w.p.library.focus.join() === "ジンバル,ポッド,天気",
      "参考文献があっても、作れないもの (天気 = 外部のデータが要る) は、作れないと知らせる", w.a.note.slice(-60));
    const t = make("タスク管理アプリを作りたい"), c = make("読書記録アプリ。項目: 題名、著者、評価"), cc = JSON.parse(c.d.files["audit/certificate.json"]);
    ok(t.k.id === "suite" && t.k.suite.map(x => x.id).join() === "todo,library" && t.p.title === "タスク・資料アプリ" && t.p.parts.map(x => x.name).join() === "タスク,資料" && t.p.library.focus.join() === "タスク,管理" && /id='fromrefs'/.test(t.html) && !t.p.report.from_refs && t.d.audit.ok && t.d.audit.logic.ok && t.d.audit.logic.parts.length === 2 && L.verifyKit(t.d.files).ok,
      "型を読み取れる要望 + 参考文献 → 要望どおりのアプリ (タスク) に「資料」の画面を足して、1 つにまとめる。両方の検算が合う", t.p.title);
    ok(c.k.id === "suite" && c.k.suite.map(x => x.id).join() === "custom,library" && c.p.spec.fields.map(f => f.name).join() === "題名,著者,評価" && c.k.spec.fields.length === 3 && cc.app_kind.spec.fields.length === 3 && c.d.audit.ok && c.d.audit.logic.ok && c.d.audit.logic.behaviors.some(b => /【読書記録】記録を検索する/.test(b.title)) && c.d.audit.logic.cases.some(r => /【資料】言葉の回数/.test(r.title)) && L.verifyKit(c.d.files).ok,
      "項目を並べた要望 (組み立て) + 参考文献 → 説明のとおりに組み立てたアプリに「資料」の画面を足す。組み立てた部分と資料の部分の検算が、どちらも合う", c.p.title);
    L.refClear(); const long = "レポート: 長い資料\n" + "これは長い資料の文で、段落が続いていく。\n".repeat(20000); ["a.txt", "b.txt", "c.txt"].forEach(n => L.refAdd(n, new TextEncoder().encode(long)));
    const m = make("長い資料を調べたい"), kept = m.p.library.refs.map(r => r.kept);
    ok(m.k.id === "library" && kept.length === 3 && kept.every(n => n > 90000 && n <= 100000) && m.p.library.refs.every(r => r.cut) && m.html.length < 500000 && m.d.audit.ok,
      "長い参考文献は、アプリに入れる文章を合わせて 30 万文字までにする (文献ごとに等分し、入れた文字数を示す)", kept.join());
    L.refClear(); const n0 = (() => { const d = L.deliverables(hold("資料集のアプリ"), null, { checkScript }); return { p: planOf(d), k: d.audit.made.kind, ok: d.audit.ok }; })();
    const plain = L.deliverables(hold("タスク管理アプリを作りたい"), null, { checkScript });
    ok(n0.k.id === "library" && n0.p.library.refs.length === 0 && n0.ok && plain.audit.made.kind.id === "todo" && !planOf(plain).library, "参考文献が無いとき: 「資料集」の要望なら、自分で文章を足して使う資料のアプリ。ほかの要望は、これまでと同じ (資料は付かない)");
    ok(G.value("3.14 × r^2", { r: 2 }) === 12.56 && G.value("sqrt(a^2 + b^2)", { a: 3, b: 4 }) === 5 && G.value("2^-1 + (1 - 3) * -2", {}) === 4.5 && G.rhs("x = y = 2") === "" && G.rhs("E = ∫ f(x) dx") === "" && G.rhs("S = a × h ÷ 2") === "a × h ÷ 2" && (() => { try { G.value("1/0", {}); return false; } catch (e) { return /計算できません/.test(e.message); } })() && (() => { try { G.value("a+1", {}); return false; } catch (e) { return /a の値がありません/.test(e.message); } })(),
      "文献の式: 数・変数・+ − × ÷ ^・かっこ・sqrt の式は、数を入れて計算する。積分や等号が 2 つある式は、計算の対象にしない。0 で割る、値が無い、は知らせる");
  }
  var councilTests = async () => {
    console.log("Claude との会議 (利用者の API キー): 要望を分析し、アイデアを出し合い、エンジニア役がアプリを作る (通信は偽物で確かめる)");
    const C = require("../src/council.js"), mt = hold("星の動きを眺めるプラネタリウムがほしい"), plan = K.planOf(mt), feats = plan.features.map(f => f.name);
    const appHtml = extra => "<!doctype html>\n<html lang=\"ja\"><head><meta charset=\"utf-8\"><title>星空アプリ</title></head><body><h1>星空アプリ</h1><ul>" + feats.map(f => "<li>" + f + "</li>").join("") + "</ul><canvas id=\"sky\"></canvas>" + (extra || "") + "<script>var stars = [];for (var i = 0; i < 50; i++) stars.push({ x: i * 7 % 300, y: i * 13 % 200 });document.title = 'star ' + stars.length;</script></body></html>";
    const sse = (text, stop) => { const ev = [{ type: "message_start", message: {} }].concat(text.match(/[\s\S]{1,90}/g).map(t => ({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: t } })), [{ type: "message_delta", delta: { stop_reason: stop || "end_turn" } }, { type: "message_stop" }]); return ev.map(e => "event: " + e.type + "\ndata: " + JSON.stringify(e) + "\n\n").join(""); };
    // 偽の接続先: 送られた依頼を覚えて、役ごとの決まった返事を返す
    const fake = builds => { const calls = []; const f = async (url, init) => { const b = JSON.parse(init.body); calls.push({ url, headers: init.headers, body: b });
      if (b.stream) { const txt = sse(builds[Math.min(calls.filter(c => c.body.stream).length - 1, builds.length - 1)]), enc = new TextEncoder().encode(txt); let i = 0; return { ok: true, status: 200, body: { getReader: () => ({ read: async () => i < enc.length ? { done: false, value: enc.subarray(i, i += 37) } : { done: true } }) } }; }
      const who = /エンジニアが示した方法を/.test(b.system) ? "検討: 回転の式は良い。時刻の刻みが粗いので 1 分にする。" : /あなたは企画の担当/.test(b.system) ? "企画の案: 星図を Canvas に描く。" : /あなたはエンジニアです。企画の/.test(b.system) ? "技術: 赤経と赤緯を、時刻で回転させて平面に写す。\n命題: sum(k=1..n, 2k-1) = n^2\n命題: sum(k=1..n, k) = n^2\n- 命題: BMI = w / h^2" : /1 つの仕様にまとめる/.test(b.system) ? "■ アプリの名前\n星空アプリ\n■ 作らないもの・作れないもの\n現在地の取得 (通信が要る)" : "聞き取り: 星の動きを眺めたい。";
      return { ok: true, status: 200, json: async () => ({ stop_reason: "end_turn", content: [{ type: "thinking", thinking: "" }, { type: "text", text: who }] }) }; }; f.calls = calls; return f; };
    const said = [], f1 = fake(["```html\n" + appHtml() + "```\n以上です。"]), verify = h => K.verifyApp(h, plan, checkScript);
    const r1 = await C.run({ provider: { key: "sk-ant-test", model: "" }, plan, request: "星の動きを眺めるプラネタリウムがほしい", refs: [{ name: "star.pdf", text: "恒星時 θ = 100.46 + 0.985647 × d" }], say: (w, l, t) => said.push(w + "|" + l), verify, fetch: f1 });
    const c = f1.calls, b0 = c[0].body, b4 = c[5].body;
    ok(r1.ok && r1.turns.map(t => t.role + ":" + t.id).join() === "planner:listen,kikaku:ideas,engineer:craft,kikaku:review,planner:spec" && c.length === 6 && r1.app.html === appHtml() + "\n" && /Claude \(claude-opus-5-5\)/.test(r1.app.source) && said.join() === "プランナー (Claude)|要望を聞く,企画 (Claude)|可能性のアイデア,エンジニア (Claude)|具現化するテクニック,企画 (Claude)|検討と反論,プランナー (Claude)|まとめ (作るもの),エンジニア (Claude)|製作,エンジニア (Claude)|製作",
      "Claude が、プランナー (要望を聞く) → 企画 (アイデア) → エンジニア (テクニック) → プランナー (まとめ) の順に発言し、エンジニア役がアプリ本体を作る (呼び出しは 6 回)", r1.error + " " + said.join());
    ok(c.every(x => x.url === "https://api.anthropic.com/v1/messages" && x.headers["x-api-key"] === "sk-ant-test" && x.headers["anthropic-version"] === "2026-10-21" && x.headers["anthropic-beta"] === "server-side-fallback-2026-07-01" && x.body.model === "claude-opus-5-5" && x.body.fallbacks === "default" && !("thinking" in x.body) && !("temperature" in x.body)) && b0.output_config.effort === "medium" && !b0.stream && b4.output_config.effort === "high" && b4.stream === true && b4.max_tokens === 64000,
      "呼び出しの形: Messages API、既定のモデル claude-opus-5-5、断られたときの代替 (fallbacks)、発言は effort medium、製作は effort high・ストリーミング・64000 トークン。thinking や temperature は送らない", JSON.stringify(b4).slice(0, 200));
    const u2 = c[2].body.messages[0].content, u4 = b4.messages[0].content;
    ok(/【利用者の要望】\n星の動きを眺めるプラネタリウムがほしい/.test(u2) && /\[1\] star\.pdf\n恒星時 θ = 100\.46/.test(u2) && feats.every(n => u2.includes(n)) && /■ プランナー \(要望を聞く\)\n聞き取り/.test(u2) && /■ 企画 \(可能性のアイデア\)\n企画の案/.test(u2) && !/■ エンジニア/.test(u2) && /■ エンジニア \(具現化するテクニック\)\n技術: 赤経/.test(u4) && /■ プランナー \(まとめ \(作るもの\)\)/.test(u4) && /自己完結の HTML アプリ/.test(b4.system),
      "どの役にも、要望・企画・参考文献の抜粋と、それまでの全員の発言が渡る (エンジニアの製作には、5 つの発言すべて)");
    const f2 = fake([appHtml("<script src=\"https://cdn.example/x.js\"></script>"), appHtml()]), r2 = await C.run({ provider: { key: "k", model: "claude-sonnet-5-5" }, plan, request: "星", refs: [], verify, fetch: f2 });
    const f3 = fake([appHtml("<script>var = ;</script>")]), r3 = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, fetch: f3 });
    ok(r2.ok && f2.calls.length === 7 && /外部の資源や通信を使っている/.test(f2.calls[6].body.messages[0].content) && /【前回のアプリ本体】/.test(f2.calls[6].body.messages[0].content) && r2.app.html === appHtml() + "\n" && f2.calls[0].body.model === "claude-sonnet-5-5" && r2.report.some(x => /× エンジニア — 製作/.test(x)) && r2.report.some(x => /○ エンジニア — 製作の手直し 1: 検査に合格/.test(x)) && !r3.ok && r3.app === null && r3.turns.length === 5 && f3.calls.length === 11 && /【縮小版の依頼】/.test(f3.calls[9].body.messages[0].content) && !/【縮小版の依頼】/.test(f3.calls[8].body.messages[0].content) && /検査に通りませんでした: スクリプトの構文エラー/.test(r3.error),
      "作ったアプリが検査に通らなければ、見つかった問題を伝えて直させる (3 回まで)。それでも通らなければ縮小版を作らせ (手直し 1 回)、それも通らなければ使わない (呼び出しは 11 回で止まる)", r2.report.join(" / ") + " | " + r3.error);
    // 判定役 (未知事前エンジン)・縮小版・試運転の問題の手直し・混雑のやり直し
    const fj = fake([appHtml()]), sj = [], rj = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, judge: L.foresee, say: (w, l, t) => sj.push(w + "|" + l + "|" + t), fetch: fj });
    const jt = rj.turns.filter(t => t.id === "judge")[0], specAsk = fj.calls[4].body.messages[0].content;
    ok(rj.ok && rj.turns.map(t => t.id).join() === "listen,ideas,craft,judge,review,spec" && rj.claims.map(x => x.status).join() === "proved,disproved,unknown" && /- 証明: sum\(k=1\.\.n, 2k-1\) = n\^2 — 閉形式の差分と数学的帰納法/.test(jt.text) && /- 反証: sum\(k=1\.\.n, k\) = n\^2 .*正しくは 1\/2 n\^2 \+ 1\/2 n/.test(jt.text) && /- 不明: BMI = w \/ h\^2/.test(jt.text) && /反証した式は、仕様に入れないでください/.test(jt.text) &&
      /■ 未知事前エンジン \(式の判定 \(作る前\)\)\n- 証明/.test(specAsk) && /反証した式は使わず/.test(specAsk) && /命題: 6 \| n\^3 - n/.test(fj.calls[2].body.messages[0].content) && sj.some(x => /^未知事前エンジン\|式の判定/.test(x)) && rj.report.some(x => /未知事前エンジン — 式の判定: 証明 1・反証 1・不明 1/.test(x)) && fj.calls.length === 6 && r1.turns.length === 5,
      "未知事前エンジンが判定役として会議に入る: エンジニアが書いた命題を、作る前に 証明 / 反証 (正しい式つき) / 不明 に分け、その結果がプランナーのまとめに渡る (Claude の呼び出しは増えない)", jt && jt.text);
    const add = L.foresightAdd({ id: "arith", name: "四則の検算", description: "数だけの等式を計算で確かめる", judge: t => (t.match(/命題: [0-9+*\- ]+ = [0-9]+/g) || []).map(x => { const [l, r] = x.slice(4).split("="); const v = Function("return " + l)(); return { claim: x.slice(4), status: v === +r ? "proved" : "disproved", method: "計算", corrected: v === +r ? "" : String(v) }; }) });
    L.foresightAdd({ id: "broken", name: "こわれた道具", judge: () => { throw new Error("落ちた"); } });
    const fs2 = L.foresee("命題: 6 | n^3 - n\n命題: 2 + 2 = 5\n命題: 3 * 4 = 12"), ls = L.foresightList().map(x => x.id).join(), bad0 = L.foresightAdd({ id: "X", judge: 1 });
    const fp = fake([appHtml()]), rp = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, judge: L.foresee, fetch: fp }), pt = rp.turns.filter(t => t.id === "judge")[0].text;
    const pl = L.plugins().filter(x => x.id === "prior")[0].onCommand("プラグイン"); L.foresightRemove("arith"); L.foresightRemove("broken");
    ok(add.ok && add.count === 2 && ls === "prior,arith,broken" && !bad0.ok && fs2.map(x => x.by + ":" + x.status).join() === "未知事前エンジン:proved,未知事前エンジン:disproved,未知事前エンジン:proved,四則の検算:disproved,四則の検算:proved,こわれた道具:unknown" && fs2[3].corrected === "4" && /落ちた/.test(fs2[5].method) && rp.ok && /こわれた道具 が動きませんでした/.test(pt) && /- 証明: sum/.test(pt) &&
      /会議の判定役 \(予知プラグイン\): 3 個/.test(pl) && /● 四則の検算 \(arith\) — 数だけの等式を計算で確かめる/.test(pl) && L.foresightList().length === 1 && L.foresee("命題: 2 + 2 = 5").length === 1,
      "予知プラグイン: 未知事前エンジンは会議の判定役のプラグインで、ほかの判定の道具を足せる・外せる (どの道具の判定かが付く)。道具が落ちても会議は止まらない。/prior プラグイン で一覧", fs2.map(x => x.by + ":" + x.status).join() + " | " + ls);
    const fred = fake([appHtml("<script>var = ;</script>"), appHtml("<script>var = ;</script>"), appHtml("<script>var = ;</script>"), appHtml("<script>var = ;</script>"), appHtml()]), rred = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, fetch: fred });
    const fcut = fake([appHtml().slice(0, 200), appHtml()]), rcut = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, fetch: fcut });
    ok(rred.ok && rred.reduced && fred.calls.length === 10 && /中心の働きだけの縮小版/.test(rred.app.source) && rred.report.some(x => /○ エンジニア — 縮小版: 検査に合格/.test(x)) && rcut.ok && rcut.reduced && fcut.calls.length === 7 && /HTML 文書が見つからない/.test(fcut.calls[6].body.messages[0].content) && !r2.reduced,
      "手直しを 3 回しても通らない・HTML が途中で切れている、のときは、中心の働きだけの縮小版を作らせて、それが検査に通れば使う", rred.report.join(" / ") + " | " + rcut.report.join(" / "));
    let nv = 0; const fv = fake([appHtml(), appHtml("<!-- 直した -->")]), rv = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], fetch: fv, verify: async h => (nv++ ? { ok: true, problems: [] } : { ok: false, problems: ["試運転で実行時エラー: x is not defined (3 行目あたり)"] }) });
    let nb = 0; const waits = [], f5 = fake([appHtml()]), busy = async (u, i) => (nb++ < 2 ? { ok: false, status: 529, json: async () => ({ error: { message: "Overloaded" } }) } : f5(u, i)), rb = await C.run({ provider: { key: "k" }, plan, request: "星", verify, fetch: busy, wait: async ms => { waits.push(ms); } });
    const rb2 = await C.run({ provider: { key: "k" }, plan, request: "星", verify, fetch: async () => ({ ok: false, status: 529, json: async () => ({ error: { message: "Overloaded" } }) }), wait: async ms => { waits.push(ms); } }), trial = await C.trialRun(appHtml());
    ok(rv.ok && fv.calls.length === 7 && /試運転で実行時エラー: x is not defined/.test(fv.calls[6].body.messages[0].content) && /直した/.test(rv.app.html) && rb.ok && waits.slice(0, 2).join() === "2000,8000" && f5.calls.length === 6 && !rb2.ok && /Claude API 529: Overloaded/.test(rb2.error) && waits.length === 4 && trial.ok && trial.skipped && C.REPAIRS === 3,
      "検査は待てる (試運転の結果を待って、実行時エラーを手直しに渡す)。混雑 (429・5xx) は間を置いて 2 回までやり直し、それでも駄目なら理由を返す。ブラウザーの外では試運転を飛ばす", rv.report.join(" / ") + " | " + rb2.error + " | " + waits.join());
    // ソースコードの技法 (同梱の技法集) と、見本のコードの構文の検査、検討と反論
    const T = require("../src/techniques.js"), td = T.discuss("家計の支出を記録してグラフで推移を見たい"), tn = T.discuss("ほげほげ");
    ok(T.LIST.length === 24 && T.LIST.every(t => T.verify(t)) && new Set(T.LIST.map(t => t.id)).size === 24 && !T.verify({ code: "function f() { return 1; }", check: "f() === 2" }) && !T.verify({ code: "function (", check: "true" }),
      "技法集 24 個: どの見本も、実行して検算が成り立つ (まちがった見本・構文エラーの見本は、不合格になる)", T.LIST.filter(t => !T.verify(t)).map(t => t.id).join());
    ok(td.matches.map(m => m.id).join() === "chart,money,store,escape" && td.found === 3 && td.matches.every(m => m.checked) && td.turns.map(t => t.name + "|" + t.label).join() === "企画 (技法集)|可能性のアイデア,エンジニア (技法集)|ソースコードのテクニック" && /グラフの目盛り — .*\(要望の言葉: グラフ・推移\)/.test(td.turns[0].text) && /言語モデルの発言ではありません/.test(td.turns[0].text) &&
      /function niceScale\(/.test(td.turns[1].text) && /いま実行して、検算に合格/.test(td.turns[1].text) && /```js\nfunction splitBill/.test(td.md) && tn.found === 0 && tn.matches.map(m => m.id).join() === "store,escape" && /合う技法は、技法集にありませんでした/.test(tn.turns[0].text),
      "要望の言葉に合う技法を選び、企画 (アイデア) とエンジニア (仕組みと見本のコード) の発言にする。言語モデルの発言でないことを書く。合うものが無ければ、基本の技法だけ", td.matches.map(m => m.id).join() + " / " + tn.matches.map(m => m.id).join());
    const fk = fake([appHtml()]), fk0 = fk, fcode = async (u, i) => { const b = JSON.parse(i.body); if (!b.stream && /企画のアイデアを、実際に動くものにする/.test(b.system)) { fk0.calls.push({ url: u, headers: i.headers, body: b }); return { ok: true, status: 200, json: async () => ({ stop_reason: "end_turn", content: [{ type: "text", text: "技術: 角度を回す。\n```js\nfunction turn(a) { return (a + 15) % 360; }\n```\nもう 1 つ。\n```javascript\nfunction broken( { return 1; }\n```\n```text\nこれはコードではない\n```" }] }) }; } return fk0(u, i); };
    const sk = [], rk = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, tech: td.block, checkCode: checkScript, say: (w, l, t) => sk.push(w + "|" + l), fetch: fcode }), syn = rk.turns.filter(t => t.id === "syntax")[0], rvAsk = fk.calls[3].body.messages[0].content;
    ok(rk.ok && rk.turns.map(t => t.id).join() === "listen,ideas,craft,syntax,review,spec" && rk.code.blocks === 2 && rk.code.bad === 1 && /見本のコード 2 個の構文を検査しました: 1 個に構文エラー/.test(syn.text) && /- 見本 2: /.test(syn.text) && /構文だけの検査です/.test(syn.text) && /■ 構文の検査 \(見本のコード \(作る前\)\)/.test(rvAsk) && /弱い点を具体的に指摘/.test(rvAsk) &&
      /【同梱の技法集からの候補/.test(fk.calls[0].body.messages[0].content) && /function niceScale\(/.test(fk.calls[2].body.messages[0].content) && /短い JavaScript の見本 \(```js で囲む/.test(fk.calls[2].body.messages[0].content) && sk.includes("構文の検査|見本のコード (作る前)") && sk.includes("企画 (Claude)|検討と反論") && C.codeBlocks("```js\na\n```\n```js\n\n```").length === 1 && r1.code.blocks === 0,
      "Claude のエンジニア役は、ソースコードの見本つきで方法を示す。見本は作る前に構文を検査し、その結果を受けて、企画が検討と反論をする。同梱の技法集の候補が、どの役にも渡る", syn && syn.text);
    L.refClear(); const mk2 = hold("家計の支出を記録してグラフで推移を見たい"), dk = L.deliverables(mk2, null, { checkScript }), ck = JSON.parse(dk.files["audit/certificate.json"]), dn = L.deliverables(mk2, null, { checkScript, tech: false });
    ok(/^# ソースコードの技法/.test(dk.files["council/techniques.md"]) && /## ソースコードの技法\n\n会議では、同梱の技法集 \(24 個/.test(dk.files["paper/paper.md"]) && ck.techniques.map(t => t.id + ":" + t.checked).join() === "chart:true,money:true,store:true,escape:true" && dk.audit.ok && L.verifyKit(dk.files).ok && !dn.files["council/techniques.md"] && dn.files["index.html"] === dk.files["index.html"] && L.techTalk(mk2).found === 3,
      "成果物 (API キーが無くても): 選んだ技法と見本のコード (council/techniques.md)、論文の節、証明書の記録が加わる。封印が合う。アプリ本体は変わらない", Object.keys(dk.files).filter(n => /council/.test(n)).join());
    // GPT 関係のアプリの結合: BadaGPT道場・ζ-Entropy BadaGPT・Omega-Gamma Agent
    const F = require("../src/family.js"); L.refClear();
    const cmd = (id, a) => L.plugins().filter(x => x.id === id)[0].onCommand(a), dj = cmd("dojo", "ベル状態を作って"), dfo = cmd("dojo", "錬成 Book title:string author:string を管理するアプリを作って"), dp = cmd("dojo", "予測 qubit q0 q1 H"), dq = cmd("dojo", "量子 qubit q0 q1; H q0; CNOT q0 q1; state");
    ok(/1\. ① トークン化[\s\S]*2\. ② 意図解析\n   intent = bell[\s\S]*5\. ⑤ 検証[\s\S]*\|00⟩ 0\.707\n  \|11⟩ 0\.707/.test(dj) && /アプリ錬成: scaffold \(Book\)\n① 要件抽出[\s\S]*⑤ 検証[\s\S]*model Book \{\n  field title : string\n  field author : string/.test(dfo) && /  q0  \d+\.\d%/.test(dp) && /自己注意の行の合計: 1\.000 1\.000 1\.000 1\.000/.test(dp) && /\|00⟩ 0\.707\n  \|11⟩ 0\.707/.test(dq) &&
      typeof F.dojo().gptTokenize === "function" && F.dojo().gptTokenize("CNOT q0 q1 measure").length === 4 && F.dojo() === F.dojo() && typeof document === "undefined",
      "BadaGPT道場を結合: /dojo で、応答の 6 段階の開示・アプリ錬成・次トークン予測 (自己注意の行の合計は 1)・量子 Bada が動く (元のスクリプトを書き換えず、画面なしで)", dp);
    const z0 = cmd("zeta", "散布図とは何か"); L.refAdd("stat.txt", new TextEncoder().encode("散布図は、二つの量の関係を点で表す図である。相関係数は −1 から 1 の値を取る。回帰直線は最小二乗法で求める。\ny = a x + b\n家計簿の話はここには無い。"));
    const z1 = cmd("zeta", "散布図とは何か"), z2 = cmd("zeta", "数式"), z3 = cmd("zeta", ""), Z = F.zeta(), mz = hold("散布図のことを調べる道具がほしい"), hits = L.refHits(mz);
    ok(/資料が投稿されていないため/.test(z0) && /\*\*読み込んだ資料:\*\* `stat\.txt`/.test(z1) && /- 散布図は、二つの量の関係を点で表す図である。 — \*\(stat\.txt\)\*/.test(z1) && !/家計簿/.test(z1.split("## ζ-Entropy")[0]) && /ζ\(s\) = [\d.]+, H\(s\) = [\d.]+ nat/.test(z1) && /`y = a x \+ b` \*\(stat\.txt\)\*/.test(z2) && /参考文献 1 件を読みます \(stat\.txt\)/.test(z3) && /未来の予知ではありません/.test(z1) &&
      Math.abs(Z.zeta(2) - Math.PI * Math.PI / 6) < 0.02 && Math.abs(Z.gamma(5) - 24) < 1e-9 && hits === "- 散布図は、二つの量の関係を点で表す図である。 (stat.txt)" && L.refHits(hold("タスク管理アプリを作りたい")) === "",
      "ζ-Entropy BadaGPT を結合: /zeta で、保存した参考文献から関連する文を抜き出して答える (数式の行も)。Claude との会議に渡す「要望に関連する箇所」も、この検索で選ぶ", z1.slice(0, 200) + " | " + hits);
    const fh = fake([appHtml()]), rh = await C.run({ provider: { key: "k" }, plan, request: "星", refs: L.refTexts(), verify, hits, fetch: fh }); L.refClear();
    const g1 = cmd("gamma", "家計のグラフを作りたい"), g2 = cmd("gamma", "これはAGIなの？"), g3 = cmd("gamma", "ほげほげ"), gr = F.gammaRank("gamma manifold", [{ keys: ["gamma", "manifold"], text: "a" }, { keys: ["bada"], text: "b" }, { keys: ["gamma"], text: "c" }]);
    // Python の元の式: s0 = 0.5 + 重なり、3 回 log s を足す、温度 2 の softmax
    const lw = n => Math.log(0.5 + n) + Math.log(1.5 + n) + Math.log(2.5 + n), ex = [2, 0, 1].map(n => Math.exp(lw(n) / 2)), zs = ex[0] + ex[1] + ex[2];
    ok(/【参考文献のうち、要望の言葉に関連する箇所[^\n]*\n- 散布図は、二つの量の関係を点で表す図である。 \(stat\.txt\)/.test(fh.calls[0].body.messages[0].content) && rh.ok && gr.map(x => x.item.text).join("") === "acb" && gr.every((x, i) => Math.abs(x.p - [ex[0], ex[2], ex[1]][i] / zs) < 1e-12) && Math.abs(gr.reduce((a, x) => a + x.p, 0) - 1) < 1e-12 &&
      /\(重なり 1\) 技法「グラフの目盛り」/.test(g1) && /\(重なり 1\) 技法「お金の計算」/.test(g1) && /答え: 技法「グラフの目盛り」/.test(g1) && /答え: これは AGI でも ChatGPT でもありません/.test(g2) && /重みは一様です/.test(g3) && /これは AGI ではありません/.test(g1) && F.overlap("これはAGIなの", ["agi"]) === 1 && F.overlap("magic", ["agi"]) === 0,
      "Omega-Gamma Agent を結合 (Python から移した): ガンマ漸化 Γ(s+1) = s·Γ(s) の注意の重みが、元の式のとおりになる。/gamma で、技法集と知識片に順位を付けて答える。AGI ではないと答える", g1.slice(0, 260));
    const fam = cmd("family", ""), dfm = L.deliverables(hold("タスク管理アプリを作りたい"), null, { checkScript }), cfm = JSON.parse(dfm.files["audit/certificate.json"]);
    ok(/結合してあるもの \(10 個\)/.test(fam) && ["BadaGPT", "BadaClaude", "未知事前エンジン", "BadaGPT道場", "ζ-Entropy BadaGPT", "Omega-Gamma Agent", "Bada QuantOS の擬似量子カーネル", "技法集", "Claude との会議"].every(n => fam.includes("● " + n + " — ")) && /言語モデルは「Claude との会議」\(利用者の API キー\) だけです/.test(fam) && /「Bada AGI」という名前のアプリは、リポジトリに見つかりませんでした/.test(fam) &&
      cfm.engines.map(e => e.id).join() === "mostik,gpt,claude,prior,dojo,zeta,gamma,quantos,tech,council" && dfm.audit.ok && L.verifyKit(dfm.files).ok && L.family.length === 10,
      "/family で、結合してあるエンジンの一覧が出る (言語モデルは Claude との会議だけ、と書く)。証明書にも一覧が入り、封印が合う");
    // 企業の役職ごとの審議と決裁 (稟議)
    const Co = L.company; Co.clearCustom(); L.refClear();
    const mc = hold("家計の支出を記録してグラフで推移を見たい"), preRv = L.companyTalk(mc), stampOf = id => preRv.review.stamps.filter(x => x.id === id)[0], roleNames = Co.roles().map(r => r.name);
    ok(roleNames.length === 28 && ["プランナー代表", "エンジニア代表", "プログラマー代表", "主任", "係長", "課長", "次長", "部長", "本部長", "取締役", "常務取締役", "専務取締役", "副社長", "社外取締役", "監査役", "会長", "社長 (代表取締役)"].every(n => roleNames.includes(n)) && roleNames[0] === "プランナー代表" && roleNames[27] === "社長 (代表取締役)" && roleNames.indexOf("部長") < roleNames.indexOf("専務取締役") &&
      Co.TIERS.map(t => t.name + Co.roles().filter(r => r.tier === t.id).length).join() === "社員代表7,専門の部門5,管理職6,経営層10" && Co.roles().every(r => r.view),
      "企業の役職 28: 社員代表 7 (プランナー・エンジニア・プログラマーの代表など)・専門の部門 5・管理職 6 (主任〜本部長)・経営層 10 (執行役員〜専務・副社長・監査役・会長・社長)。稟議は下から上へ回る", roleNames.join());
    ok(preRv.review.phase === "事前の審議" && stampOf("senior").stamp === "承認" && /期間: 合計 ÷ 2 人 = 36\/5 \(= 7\.2\) 週間/.test(stampOf("senior").remark) && stampOf("department").stamp === "承認" && /1 人あたりの機能は 3 件 \(6 件 ÷ 2 人\)/.test(stampOf("department").remark) && stampOf("deputy").remark === "試験の期間は 1.1 週間で、全体 7.2 週間の 15%" && stampOf("managing").stamp === "条件付き承認" && stampOf("auditor").stamp === "保留" && stampOf("engineer").stamp === "保留" &&
      preRv.review.decision === "条件付き承認" && preRv.review.counts.back === 0 && preRv.review.counts.hold === 11 && preRv.turns.map(t => t.name + "|" + t.label).join() === "社員代表 (稟議)|事前の審議,専門の部門 (稟議)|事前の審議,管理職 (稟議)|事前の審議,経営層 (稟議)|事前の審議,対応表 (稟議)|条件と差し戻しへの対応,エージェント (検査官)|事前の点検" && /【専務取締役】承認 — 実装工数/.test(preRv.turns[3].text) && /人や言語モデルの判断ではありません/.test(preRv.turns[3].text) && /【部長】承認/.test(preRv.block),
      "製作の前の審議: 役職ごとの規則を企画の数値に当てはめる (専務は見積りと期間の検算、部長は 1 人あたりの機能、次長は試験の割合、常務は期限)。アプリを見る役職は「保留」。層ごとに 1 つの発言になる", preRv.review.decision + " " + JSON.stringify(preRv.review.counts));
    const dComp = L.deliverables(mc, null, { checkScript }), ringiMd = dComp.files["council/ringi.md"], certComp = JSON.parse(dComp.files["audit/certificate.json"]), dno = L.deliverables(mc, null, { checkScript, company: false });
    ok(dComp.company.decision === "条件付き承認" && dComp.company.counts.ok === 26 && dComp.company.counts.cond === 1 && dComp.company.counts.hold === 0 && dComp.company.conditions.join() === "常務取締役" && /^# 稟議書\n\n件名: 家計の支出/.test(ringiMd) && /\*\*決裁: 条件付き承認\*\*/.test(ringiMd) && /\| 監査役 \| 検算と封印が成り立っているか \| 承認 \| BadaGPT の検算 10 項目がすべて合い/.test(ringiMd) && /\| エンジニア代表 \|[^\n]*\| 承認 \|/.test(ringiMd) && /実際の会社の決裁の代わりにはなりません/.test(ringiMd) &&
      /## 役職ごとの審議と決裁 \(稟議\)/.test(dComp.files["paper/paper.md"]) && certComp.company.decision === "条件付き承認" && certComp.company.stamps.length === 28 && certComp.company.stamps[27].role === "社長 (代表取締役)" && dComp.audit.ok && L.verifyKit(dComp.files).ok && !dno.files["council/ringi.md"] && !dno.company && dno.files["index.html"] === dComp.files["index.html"],
      "製作のあとの決裁: 検算の結果と出来たアプリで、全員が判定する (保留が無くなる)。稟議書 (council/ringi.md)・論文の節・証明書の記録が加わり、封印が合う", dComp.company.decision + " " + JSON.stringify(dComp.company.counts));
    const ctx0 = { plan: Object.assign({}, preRv.review && L.inputs(mc).plan), deadline: null, checks: dComp.audit.checks, audit: { ok: true, agree: true, prior: true, failed: 0 }, logic: { ok: true, cases: 1, laws: 1, behaviors: 1 }, kind: { name: "家計簿", cannot: [], fallback: false }, html: dComp.files["index.html"], files: Object.keys(dComp.files), refs: 0, tech: { found: 1, names: ["a"], checked: true }, packages: 4, council: null };
    const rvw = over => Co.review(Object.assign({}, ctx0, over)), stampIn = (r, id) => r.stamps.filter(x => x.id === id)[0].stamp, planWith = o => Object.assign({}, ctx0.plan, o);
    const rBad = rvw({ audit: { ok: false, agree: false, prior: true, failed: 2 }, checks: dComp.audit.checks.map(c => c.id === "G2" ? Object.assign({}, c, { ok: false }) : c) }), rOne = rvw({ plan: planWith({ team: 1 }) }), rRef = rvw({ refs: 2 }), rCl = rvw({ council: { used: true, ok: true, reduced: true, model: "m", codeBad: 1 } }), rFb = rvw({ kind: { name: "記録", cannot: [], fallback: true } });
    const rTest = rvw({ plan: planWith({ milestones: ctx0.plan.milestones.map(m => m.phase === "試験" ? Object.assign({}, m, { weeks: 0.5 }) : m) }) }), rBig = rvw({ plan: planWith({ features: ctx0.plan.features.map((f, i) => i ? Object.assign({}, f, { weeks: 0.2 }) : f) }) });
    ok(rBad.decision === "差し戻し" && stampIn(rBad, "auditor") === "差し戻し" && stampIn(rBad, "senior") === "差し戻し" && stampIn(rBad, "accounting") === "差し戻し" && rBad.returned.length === 3 && /差し戻し 3 件 \(経理、専務取締役、監査役\)/.test(rBad.stamps[27].remark) && stampIn(rOne, "hr") === "条件付き承認" && stampIn(rOne, "department") === "条件付き承認" && stampIn(rRef, "legal") === "条件付き承認" && stampIn(rCl, "security") === "条件付き承認" && stampIn(rCl, "cto") === "条件付き承認" && stampIn(rCl, "cfo") === "条件付き承認" && stampIn(rCl, "programmer") === "条件付き承認" &&
      stampIn(rFb, "planner") === "条件付き承認" && stampIn(rFb, "outside") === "条件付き承認" && stampIn(rTest, "deputy") === "条件付き承認" && stampIn(rBig, "subsection") === "条件付き承認" && rvw({ deadline: 8 }).decision === "承認" && /全員 \(27 件\) が承認した/.test(rvw({ deadline: 8 }).stamps[27].remark),
      "規則は数値で変わる: 検算が合わなければ監査役・専務・経理が差し戻し、社長の決裁も差し戻し。1 人の体制 (人事・部長)、参考文献 (法務)、Claude の利用 (情報セキュリティ・執行役員)、汎用のアプリ (プランナー・社外取締役)、短い試験 (次長)、かたよった工数 (係長) は条件付き。期限があり問題が無ければ、全員が承認", [rBad.decision, rBad.returned.map(x => x.name).join("/"), rOne.conditions.map(x => x.name).join("/"), rRef.conditions.map(x => x.name).join("/"), rCl.conditions.map(x => x.name).join("/"), rFb.conditions.map(x => x.name).join("/"), rTest.conditions.map(x => x.name).join("/"), rBig.conditions.map(x => x.name).join("/"), rvw({ deadline: 8 }).decision].join(" | "));
    const cmdc = a => L.plugins().filter(x => x.id === "company")[0].onCommand(a), ad = cmdc("追加 顧問 経営層 長い目で見た助言"), ad2 = cmdc("追加 顧問"), ad3 = cmdc("追加 安全衛生委員"), roleList = cmdc(""), rvx = L.companyTalk(mc), roleCast = Co.cast();
    ok(/役職「顧問」を足しました \(経営層。視点: 長い目で見た助言\)/.test(ad) && /もうあります/.test(ad2) && /足しました \(管理職/.test(ad3) && /企業の役職 30/.test(roleList) && /■ 経営層[\s\S]*● 顧問 \(足した役職\) — 長い目で見た助言[\s\S]*● 社長 \(代表取締役\)/.test(roleList) && rvx.review.stamps.filter(x => x.name === "顧問")[0].stamp === "保留" && rvx.review.stamps[29].name === "社長 (代表取締役)" &&
      roleCast.board.map(r => r.name).includes("顧問") && roleCast.dept.map(r => r.name).includes("安全衛生委員") && !roleCast.dept.map(r => r.name).includes("エンジニア代表") && /外しました/.test(cmdc("削除 顧問")) && /最初からある役職は外せません/.test(cmdc("削除 部長")) && (Co.clearCustom(), Co.roles().length === 28),
      "/company で役職の一覧。役職は足せる・外せる (足した役職は規則が無いので保留になり、Claude との会議で意見を述べる)。最初からある役職は外せない", ad + " | " + ad3);
    const fco = async (u, i) => { const b = JSON.parse(i.body); const t = /管理職と、各職種の社員代表/.test(b.system) ? "【プログラマー代表】承認 — 見本は良い。\n【部長】条件付き承認 — 試験を 1 週間ふやす。\n【課長】差し戻し — 工程の順を直す。" : /経営層 \(役員会\)/.test(b.system) ? "【専務取締役】承認 — 見積りは合っている。\n【社長 (代表取締役)】条件付き承認 — 部長の条件を守ること。" : null;
      if (t && !b.stream) { fco.calls.push({ body: b }); return { ok: true, status: 200, json: async () => ({ stop_reason: "end_turn", content: [{ type: "text", text: t }] }) }; } const r0 = await fco.base(u, i); fco.calls.push(fco.base.calls[fco.base.calls.length - 1]); return r0; }; fco.calls = []; fco.base = fake([appHtml()]);
    const sco = [], rco = await C.run({ provider: { key: "k" }, plan, request: "星", refs: [], verify, company: { block: preRv.block, cast: Co.cast() }, say: (w, l) => sco.push(w + "|" + l), fetch: fco }), aDept = fco.calls[4].body.messages[0].content, aBoard = fco.calls[5].body.messages[0].content, aSpec = fco.calls[6].body.messages[0].content;
    ok(rco.ok && fco.calls.length === 8 && rco.turns.map(t => t.id).join() === "listen,ideas,craft,review,dept,board,spec" && /・プログラマー代表 \(視点: ソースコードの技法と、見本のコードの確かさ\)\n[\s\S]*・本部長/.test(aDept) && !/・専務取締役/.test(aDept.split("【あなたへの依頼】")[1]) && /・専務取締役 \(視点: 経営の実務[\s\S]*・社長 \(代表取締役\)/.test(aBoard.split("【あなたへの依頼】")[1]) && /■ 管理職と社員代表 \(部門の審議\)\n【プログラマー代表】承認/.test(aBoard) &&
      /【役職ごとの事前の判定[^\n]*\n【プランナー代表】保留/.test(fco.calls[0].body.messages[0].content) && /■ 役員会 \(経営層の決裁\)/.test(aSpec) && /部門の審議・経営層の決裁で付いた条件/.test(aSpec) && rco.company.dept.stamps.map(x => x.stamp).join() === "承認,条件付き承認,差し戻し" && rco.company.dept.missing.length === 13 && rco.company.board.missing.length === 8 && rco.report.some(x => /管理職と社員代表 — 判定: 承認 1・条件付き承認 1・差し戻し 1・意見が無かった役職 13/.test(x)) &&
      sco.includes("管理職と社員代表 (Claude)|部門の審議") && sco.includes("役員会 (Claude)|経営層の決裁") && C.stampsOf("【部長】 条件付き承認 — x\n【a】承認").map(x => x.stamp).join() === "条件付き承認,承認" && !r1.company.dept,
      "Claude との会議: Claude が管理職・社員代表と役員会を 1 人ずつ務め、役職ごとの判定と意見を述べる。規則による事前の判定が渡り、付いた条件がまとめに渡る。判定を数え、意見が無かった役職も記録する (呼び出しは 8 回)", rco.report.join(" / "));
    const bad = async (status, msg) => ({ ok: false, status, json: async () => ({ error: { message: msg } }) }), r4 = await C.run({ provider: { key: "bad" }, plan, request: "星", verify, fetch: () => bad(401, "invalid x-api-key") }), r5 = await C.run({ provider: {}, plan, request: "星", verify });
    const r6 = await C.run({ provider: { key: "k" }, plan, request: "星", verify, fetch: async () => ({ ok: true, status: 200, json: async () => ({ stop_reason: "refusal", content: [] }) }) }), r7 = await C.run({ provider: { key: "k" }, plan, request: "星", verify, fetch: async () => { throw new Error("offline"); } });
    const rd = C.sseReader(); rd.feed("event: x\ndata: {\"type\":\"content_block_delta\",\"delta\":{\"type\":\"text_del"); rd.feed("ta\",\"text\":\"あ\"}}\n\ndata: {\"type\":\"content_block_delta\",\"delta\":{\"type\":\"thinking_delta\",\"thinking\":\"x\"}}\ndata: {\"type\":\"error\",\"error\":{\"message\":\"overloaded\"}}"); const rr = rd.done();
    ok(!r4.ok && r4.turns.length === 0 && /Claude API 401: invalid x-api-key/.test(r4.error) && /API キーがありません/.test(r5.error) && /Claude が依頼を断りました/.test(r6.error) && /通信できませんでした: offline/.test(r7.error) && rr.text === "あ" && rr.error === "overloaded",
      "キーが違う・キーが無い・断られた・通信できない、は理由を返す (落ちない)。ストリームは、途中で切れた行もつないで読み、エラーの知らせを拾う", [r4.error, r5.error, r6.error, r7.error].join(" | "));
    L.refClear(); const d = L.deliverables(mt, r1.app, { checkScript, council: r1 }), cert = JSON.parse(d.files["audit/certificate.json"]), disc = d.files["council/discussion.md"], pm = d.files["paper/paper.md"];
    ok(d.files["index.html"] === appHtml() + "\n" && /Claude \(claude-opus-5-5\)/.test(d.source) && d.audit.ok && L.verifyKit(d.files).ok && /## 企画 — 可能性のアイデア\n\n企画の案: 星図を Canvas に描く。/.test(disc) && /要望: 星の動きを眺めるプラネタリウムがほしい/.test(disc) && /## Claude との会議/.test(pm) && /発言とアプリの中身の正しさは、検算の対象ではない/.test(pm) && cert.council.model === "claude-opus-5-5" && cert.council.app_made_by_council === true && cert.council.turns.length === 5 && d.council.ok && !L.verifyKit(Object.assign({}, d.files, { "council/discussion.md": disc + "x" })).ok,
      "成果物: Claude のエンジニア役が作ったアプリが本体になり、ビルド一式の検査と封印が合う。会議の発言の全文 (council/discussion.md) と論文の節、証明書の記録が加わる (封印の対象)", d.source);
    const d3 = L.deliverables(mt, null, { checkScript, council: r3 }), d0 = L.deliverables(mt, null, { checkScript });
    ok(d3.audit.made.ok && d3.files["index.html"] === d0.files["index.html"] && d3.council && !d3.council.ok && JSON.parse(d3.files["audit/certificate.json"]).council.app_made_by_council === false && /アプリ本体は同梱のエンジン \(BadaClaude\) が作った/.test(d3.files["paper/paper.md"]) && /同梱のエンジン \(BadaClaude\) が作りました/.test(d3.files["council/discussion.md"]) && d0.council === null && !d0.files["council/discussion.md"] && JSON.parse(d0.files["audit/certificate.json"]).council === null,
      "Claude が作ったアプリを使えなかったとき: 同梱のエンジンのアプリになり、そのことを記録に書く。Claude を使わないときは、これまでと同じ");
  };
  console.log("実際の長い論文の PDF: 書体の種類・図の部品・上付き・ページ数");
  {
    const Pdf = require("../src/pdf.js"), raw = t => Uint8Array.from(Buffer.from(t, "latin1"));
    const mk = objs => raw("%PDF-1.4\n" + objs.map((b, i) => (i + 1) + " 0 obj\n" + b + "\nendobj\n").join("") + "trailer\n<< /Root 1 0 R >>\n%%EOF\n");
    const st = (t, head) => "<< " + (head || "") + "/Length " + t.length + " >>\nstream\n" + t + "\nendstream";
    const doc = (fonts, content, extra, xo) => mk(["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << " + fonts + " >> " + (xo || "") + " >> /Contents 4 0 R >>", st(content)].concat(extra || []));
    const helv = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    const cmap = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap 1 begincodespacerange <0000> <ffff> endcodespacerange 1 beginbfrange <00> <02> [<91cf> <5b50> <8ad6>] endbfrange endcmap end end";
    const a = Pdf.text(doc("/F1 5 0 R", "BT /F1 12 Tf 72 700 Td (\\000\\001\\002) Tj ET", ["<< /Type /Font /Subtype /Type3 /FirstChar 0 /LastChar 2 /Encoding << /Type /Encoding /Differences [ 0 /aj3855 /aj2244 /aj4743 ] >> /ToUnicode 6 0 R >>", st(cmap)]));
    ok(a.text === "量子論" && a.lost === 0, "Type3 の書体 (matplotlib など): 対応表の符号の幅が 2 バイトと書かれていても、1 バイトの書体として読む", JSON.stringify(a.text));
    const b = Pdf.text(doc("/F1 5 0 R /F2 6 0 R", "BT /F1 12 Tf 72 700 Td (\\001\\002\\003\\004 A) Tj 0 -14 Td /F2 12 Tf (\\000\\001\\021\\062) Tj ET", ["<< /Type /Font /Subtype /Type1 /BaseFont /Custom /Encoding << /Differences [ 1 /uni91CF /alpha /summation /u1F600 ] >> >>", "<< /Type /Font /Subtype /Type1 /BaseFont /ABCDEF+CMSY10 >>"]));
    ok(b.text === "量α∑😀 A\n−·≡∈" && b.lost === 0, "対応表 (ToUnicode) の無い書体: 文字の名前 (/Differences の uni91CF・alpha・summation) と、TeX の記号の書体 (CMSY) の並びから読む", JSON.stringify(b.text));
    const c = Pdf.text(doc("/F1 5 0 R", "BT /F1 12 Tf 72 700 Td <034B034D04650001036D> Tj ET", ["<< /Type /Font /Subtype /Type0 /BaseFont /Mincho /Encoding /Identity-H /DescendantFonts [6 0 R] >>", "<< /Type /Font /Subtype /CIDFontType0 /CIDSystemInfo << /Registry (Adobe) /Ordering (Japan1) /Supplement 6 >> >>"]));
    ok(c.text === "あい亜 つ" && c.lost === 0, "対応表の無い日本語の書体 (Adobe-Japan1 の番号): 番号から文字にする", JSON.stringify(c.text));
    const form = "<< /Type /XObject /Subtype /Form /BBox [0 0 595 842] /Matrix [1 0 0 1 0 0] /Resources << /Font << /G1 5 0 R >> /XObject << /Fm2 7 0 R /Fm1 6 0 R >> >> ";
    const d = Pdf.text(doc("/F1 5 0 R", "BT /F1 12 Tf 72 760 Td (Body text) Tj ET q 1 0 0 1 0 -100 cm /Fm1 Do Q BT /F1 12 Tf 72 500 Td (After) Tj ET", [helv, st("BT /G1 9 Tf 80 700 Td (Figure label) Tj ET q /Fm2 Do Q /Fm1 Do", form.slice(3)), st("BT /G1 9 Tf 80 650 Td (Nested label) Tj ET", "/Type /XObject /Subtype /Form /BBox [0 0 1 1] ")], "/XObject << /Fm1 6 0 R >>"));
    ok(d.ok && d.text.replace(/\s+/g, " ") === "Body text Figure label Nested label After", "図の部品 (Form XObject) の中の文字も読む。部品の中の部品も読み、自分自身を呼ぶ部品でも止まる", JSON.stringify(d.text));
    const e = Pdf.text(doc("/F1 5 0 R", "BT /F1 10 Tf 72 700 Td (E = mc) Tj 33 3.6 Td /F1 7 Tf (2) Tj 5 -3.6 Td /F1 10 Tf ( + x) Tj 14 -1.5 Td /F1 7 Tf (i) Tj -52 -10.5 Td /F1 10 Tf (Next line) Tj ET", [helv]));
    ok(e.text === "E = mc2 + xi\nNext line", "上付き・下付きの文字は、同じ行に続ける (行を分けない)", JSON.stringify(e.text));
    // 300 ページの長い文書 (約 80 万文字)
    const N = 300, objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [" + Array.from({ length: N }, (_, i) => (4 + 2 * i) + " 0 R").join(" ") + "] /Count " + N + " >>", helv];
    for (let pg = 1; pg <= N; pg++) {
      let t = "BT /F1 10 Tf 72 780 Td 12 TL (" + (pg === 1 ? "A long study of speech. We propose to develop a speech recognition app for Android." : "Page " + pg + " continues the discussion.") + ") Tj ";
      for (let ln = 1; ln <= 38; ln++) t += "T* (Line " + ln + " of page " + pg + " holds ordinary words that fill the width of a page.) Tj ";
      if (pg === N) t += "T* (LAST-PAGE-MARKER) Tj "; objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents " + (5 + 2 * (pg - 1)) + " 0 R >>", st(t + "ET"));
    }
    const big = mk(objs), t0 = Date.now(), f = L.loadReportFile("long.pdf", big), ms = Date.now() - t0, r = L.reportOf(f.text);
    ok(f.ok && /300 ページ/.test(f.note) && f.text.length > 800000 && /LAST-PAGE-MARKER/.test(f.text) && !/先頭の/.test(f.note) && ms < 20000 && r.ok && r.report.kind.id === "speech", "300 ページ (80 万文字あまり) の PDF: 最後のページまで読み、議題 (音声認識) を読み取る", f.text.length + " 文字・" + ms + " ms・" + (r.agenda || r.note));
    const over = L.loadReportFile("huge.txt", new TextEncoder().encode("レポート: 予約のアプリを作りたい。\n" + "あいうえお。".repeat(180000)));
    ok(over.ok && over.text.length <= 1000000 + 20, "100 万文字を超える文書は、先頭の 100 万文字までを使う", String(over.text.length));
  }
  console.log("要望どおりに作る: いくつかのアプリをまとめる、作れないものを知らせる");
  {
    const pk = (a, dom) => L.chooseKind({ agenda: a, domain: dom || "一般" });
    const two = pk("音声認識アプリとリーマン予想解析アプリを作ってください"), rev = pk("リーマン予想の解析と、音声認識ができるアプリ"), three = pk("タスク管理と習慣トラッカーと電卓");
    ok(two.id === "suite" && two.suite.map(x => x.id).join() === "speech,riemann" && two.name === "音声認識・リーマン予想解析" && rev.suite.map(x => x.id).join() === "riemann,speech" && three.suite.map(x => x.id).join() === "todo,habit,calc", "議題を「と」「、」で区切って、要望ごとの型を、書かれた順にまとめる", [two, rev, three].map(k => k.suite && k.suite.map(x => x.id).join()).join(" / "));
    ok(want.every(([a, id]) => pk(a, "").id === id || id === "records") && pk("日記とメモのアプリ").id === "notes" && pk("毎日の体重を記録するアプリ").id === "health" && pk("名前と日時を登録する予約アプリ").id === "booking", "要望が 1 つなら、これまでどおり 1 つの型 (同じ型が 2 回出ても、まとめない)");
    ok(pk("話した言葉を文字にするアプリ").id === "speech" && pk("しゃべった内容をテキストにしたい").id === "speech" && pk("RH の検証ツール").id === "riemann" && pk("小遣いの管理").id === "ledger" && pk("フラッシュカードで復習").id === "learn", "言い回しを広げた (話した・しゃべった → 音声認識、RH → リーマン予想解析 など)");
    const wx = pk("天気予報アプリ"), pay = pk("予約と決済ができるアプリ"), plain = pk("スマホ向けの予約アプリを 3か月で作りたい");
    ok(wx.id === "records" && wx.fallback && wx.cannot.length === 1 && wx.cannot[0].word === "天気" && /外部のデータや通信/.test(wx.cannot[0].why) && pay.id === "booking" && !pay.fallback && pay.cannot.map(c => c.word).join() === "決済" && !plain.fallback && plain.cannot.length === 0 && /⚠ 作れない部分: 「決済」/.test(L.kindLabel(pay)) && /汎用の型にした/.test(L.cannotText(wx)) && L.cannotText(plain) === "",
      "作れない言葉 (天気・決済 など) は理由つきで cannot に入り、何も読み取れなければ fallback になる", JSON.stringify([wx.cannot, pay.cannot]));
    const sd = L.deliverables(hold("音声認識アプリとリーマン予想解析アプリを作ってください"), null, { checkScript }), sh = sd.files["index.html"], slg = sd.audit.logic, plan = JSON.parse(sh.match(/\nvar PLAN = (.*);\n/)[1]);
    ok(sd.audit.ok && sd.audit.checks.length === 10 && L.verifyKit(sd.files).ok && K.verifyApp(sh, sd.plan, checkScript).ok && sh.split("</script>").length === 2 && sh.length < 60000 && plan.kind === "suite" && plan.parts.map(x => x.kind).join() === "speech,riemann" && (sh.match(/\/\*LOGIC\*\//g) || []).length === 2 && /<title>音声認識・リーマン予想解析アプリ<\/title>/.test(sh),
      "2 つをまとめたアプリ: 検算 10 項目・封印・Mostik の検査が合う。型ごとに関数で包んで 1 つの HTML にする", sd.audit.checks.filter(c => !c.ok).map(c => c.id).join());
    ok(slg.ok && slg.kind === "suite" && slg.cases.length === 6 && slg.behaviors.length === 13 && slg.parts.every(x => x.ok) && slg.cases.every(r => r.app_ok && r.bada_ok && r.status === "proved") && /^【音声認識】/.test(slg.cases[0].title) && /^【リーマン予想解析】/.test(slg.cases[3].title) && slg.cases[3].id === "C2-1" && /════ リーマン予想解析 ════/.test(sd.files["audit/logic.bada"]),
      "アプリの計算の検算は、型ごとの仕様をすべて通す (数値 6 件・動作 13 件。BadaGPT・未知事前エンジンとの零点の照合を含む)");
    const st1 = L.logicCheck(sh.replace("[-1, 30]", "[-1, 31]"), "suite"), st2 = L.logicCheck(sh.replace("prev[j - 1] + 2 * d", "prev[j - 1] + 3 * d"), "suite"), st3 = L.logicCheck(sh.replace("/*LOGIC*/", "/*LOGIX*/"), "suite");
    ok(!st1.ok && st1.parts[0].ok && !st1.parts[1].ok && !st2.ok && !st2.parts[0].ok && st2.parts[1].ok && st3 === null, "まとめたアプリでも、どちらの型の計算を書き換えても、その型で気づく");
    const scert = JSON.parse(sd.files["audit/certificate.json"]), has = (apk, t) => Buffer.from(apk).includes(Buffer.from(t, "utf16le"));
    ok(scert.app_kind.id === "suite" && scert.app_kind.parts.map(x => x.id).join() === "speech,riemann" && /2 つの要望/.test(scert.app_kind.chosen_by) && /^bada-suite[0-9a-f]{8}$/.test(sd.packages.id) && has(sd.packages.files[0].bytes, "android.permission.RECORD_AUDIO") && /いくつかの型を 1 つにまとめたアプリ「音声認識・リーマン予想解析」/.test(sd.files["paper/paper.md"]), "証明書・論文・パッケージ: まとめたことが書かれ、音声認識を含むので APK はマイクの権限を持つ");
    const wd = L.deliverables(hold("天気予報アプリ"), null, { checkScript }), wh = wd.files["index.html"], mi = L.madeInfo(wh), mi2 = L.madeInfo(sh), wcert = JSON.parse(wd.files["audit/certificate.json"]);
    ok(wd.audit.ok && /id='fallback'>要望から、作るアプリを読み取れませんでした/.test(wh) && /id='cannot'>要望のうち、作れなかったもの: 「天気」\(外部のデータや通信が要る\)/.test(wh) && mi.fallback && mi.cannot[0].word === "天気" && mi.title === "一般アプリ" && wcert.app_kind.fallback === true && wcert.app_kind.cannot.length === 1 && /要望から作るアプリを読み取れなかった/.test(wd.files["paper/paper.md"]) && /作れなかったもの: 「天気」/.test(wd.files["paper/paper.md"]),
      "作れない要望は、アプリ・証明書・論文に「作れなかった」と書く (作ったふりをしない)");
    ok(mi2.title === "音声認識・リーマン予想解析アプリ" && mi2.parts.join() === "音声認識,リーマン予想解析" && !mi2.fallback && mi2.cannot.length === 0 && L.madeInfo(made[0].files["index.html"]).parts.join() === "予約" && L.madeInfo("<title>x</title>").ours === false && L.present(sd, null) === null, "作ったアプリの説明は、アプリ本体から読む (受け取った成果物でも同じ)");
  }
  console.log("一覧に無いアプリ: 機能の説明から読み取って組み立てる");
  const book = "読書記録アプリを作りたい。本の題名、著者、読んだ日、評価(1〜5)、感想を記録して、月ごとの冊数と平均の評価を見たい";
  const sp = L.readSpec(book), sig = x => x.fields.map(f => f.name + ":" + f.type).join(" ") + " | " + x.features.concat(x.widgets).sort().join(",");
  ok(sp.name === "読書記録" && sig(sp) === "本の題名:text 著者:text 読んだ日:date 評価:number 感想:memo | avg,month,sum" && sp.unread.length === 0 && sp.given === 5, "説明文から、名前・項目と型・集計を読み取る (BadaClaude が reader.bada を実行)", sig(sp));
  const reads = [["筋トレ記録アプリ。項目: 種目、回数、重さ(kg)、日付。種目ごとの合計とグラフがほしい", "種目:text 回数:number 重さ:number 日付:date | avg,chart,group,sum"], ["ポモドーロタイマーのアプリ", " | timer"], ["飲み会の幹事を抽選で決めるアプリ", "名前:text | random"],
    ["試験までのカウントダウン。試験の名前と期限を登録して、あと何日か表示する", "試験の名前:text 期限:date | countdown"], ["ワインの記録。銘柄と産地と値段と評価をメモして、高い順に並べたい", "銘柄:text 産地:text 値段:money 評価:number | avg,rank,sum"],
    ["来客の人数を数えるカウンターアプリ", " | counter"], ["買い物リスト。品名、個数、買ったかどうかを入力する", "品名:text 個数:number 買ったかどうか:check | avg,done,sum"], ["映画の感想アプリで題名・ジャンル・観た日・点数・ひとことを残す。ジャンルごとの平均を出す", "題名:text ジャンル:choice 観た日:date 点数:number ひとこと:text | avg,group,sum"]];
  ok(reads.every(([t, w]) => sig(L.readSpec(t)) === w), "いろいろな言い回し (「A、B を記録」「項目: A、B」「A と B を登録」「A・B を残す」) と部品 (タイマー・抽選・数取り)", reads.map(([t]) => sig(L.readSpec(t))).join(" / "));
  const lost = L.readSpec("宇宙の果てまで行けるアプリ。重力を制御する");
  ok(lost.fields.length === 0 && lost.widgets.length === 0 && lost.unread.join() === "重力を制御する", "読み取れない説明は、読み取れなかった文として返す (作ったふりをしない)", JSON.stringify(lost));
  const cwant = [book].concat(reads.slice(0, 7).map(r => r[0])), cm = cwant.map(a => L.deliverables(hold(a), null, { checkScript }));
  ok(cm.every(x => x.audit.made.ok && x.audit.made.kind.id === "custom"), "一覧に無い 8 つの説明は、どれも組み立てになる", cm.map(x => x.audit.made.ok ? x.audit.made.kind.id : x.audit.made.error).join());
  ok(cm.every(x => x.audit.ok && x.audit.logic && x.audit.logic.ok && x.audit.checks.length === 10 && L.verifyKit(x.files).ok && K.verifyApp(x.files["index.html"], x.plan, checkScript).ok && x.files["index.html"].length < 40000), "組み立てたアプリも、検算 10 項目・アプリの計算・封印・Mostik の検査が合う", cm.map(x => x.audit.checks.filter(c => !c.ok).map(c => c.id).join("+")).join());
  const h0 = cm[0].files["index.html"], plan0 = JSON.parse(h0.match(/\nvar PLAN = (.*);\n/)[1]);
  ok(/<title>読書記録アプリ<\/title>/.test(h0) && plan0.kind === "custom" && plan0.spec.fields.length === 5 && plan0.spec.fields[2].type === "date" && h0.includes("読み取った項目: 本の題名 (文字)、著者 (文字)、読んだ日 (日付)、評価 (数)、感想 (長い文)") && h0.includes("一覧の型ではありません"), "アプリに、読み取った項目と、組み立てたものであることが書いてある");
  const lg0 = cm[0].audit.logic, lgT = cm[2].audit.logic, lgR = cm[3].audit.logic;
  ok(lg0.cases.length === 3 && lg0.cases[1].exact === "27/2" && lg0.cases.every(r => r.app_ok && r.bada_ok && r.status === "proved") && lg0.behaviors.length >= 5 && lgT.cases[0].exact === "1530" && lgR.behaviors.some(b => /抽選/.test(b.title)), "検算の仕様は、読み取った項目と部品から決まる (読書: 合計・平均 27/2・日数、タイマー: 1530 秒、抽選)");
  const ct = (i, from, to) => { const h = cm[i].files["index.html"]; return h.includes(from) ? L.logicCheck(h.replace(from, to), "custom") : null; };
  const c1 = ct(0, "return [LOGIC.sum(list), list.length];", "return [LOGIC.sum(list), list.length + 1];"), c2 = ct(2, "return min * 60 + sec;", "return min * 100 + sec;"), c3 = ct(3, "* 48271 %", "* 48272 %"), c4 = ct(4, "return targetNum - todayNum;", "return todayNum - targetNum;"), c5 = ct(5, "(+b[key] || 0) - (+a[key] || 0)", "(+a[key] || 0) - (+b[key] || 0)");
  ok(c1 && !c1.ok && !c1.cases[1].app_ok && c2 && !c2.ok && c3 && !c3.ok && c4 && !c4.ok && c5 && !c5.ok, "平均・タイマー・抽選・残りの日数・並べ替えを書き換えると、それぞれ気づく");
  const certC = JSON.parse(cm[0].files["audit/certificate.json"]);
  ok(certC.app_kind.id === "custom" && certC.app_kind.name === "読書記録" && certC.app_kind.spec.fields.length === 5 && /読み取った項目「本の題名 \(文字\)/.test(certC.app_kind.chosen_by) && /機能の説明から読み取った部品で組み立てた「読書記録」/.test(cm[0].files["paper/paper.md"]) && /文の意味を理解したのではない/.test(cm[0].files["paper/paper.md"]), "証明書と論文に、読み取った内容と、読み取りの限界が入る");
  const ids = cm.map(x => x.packages.id);
  ok(new Set(ids).size === 8 && ids.every(i => /^bada-custom[0-9a-f]{8}$/.test(i)) && cm.every(x => /^io\.github\.badamostik\.custom[0-9a-f]{8}$/.test(x.packages.android_id) && x.packages.files.length === 3) && L.deliverables(hold(book), null, { checkScript }).packages.id === ids[0], "組み立てたアプリのパッケージは、名前ごとに別の ID (同じ説明なら同じ ID)", ids.join());
  // 一覧の型との住み分け
  const pick = a => L.chooseKind(K.planOf(hold(a)));
  ok(pick("猫の体重管理アプリ。体重と日付を記録してグラフで見たい").id === "health" && pick("家計簿アプリを 2か月で作りたい").id === "ledger" && pick("家計簿アプリ。項目: 店、金額、日付").id === "custom" && pick("宇宙の果てまで行けるアプリ。重力を制御する").id === "records" && pick(K.canonicalAgenda(book)).id !== "custom",
    "一覧の言葉があり項目が 2 つ以下なら一覧の型、「項目:」と書くか 3 つ以上並べれば組み立て、読み取れなければ分野の型 (思念波では説明が伝わらない)");
  const rt = mp.onCommand("読む " + book, {}), rt2 = mp.onCommand("読む 予約アプリ", {}), rt3 = mp.onCommand("読む", {});
  ok(/項目: 本の題名 \(文字\)、著者 \(文字\)/.test(rt) && /集計と部品: 平均・月ごとの集計・合計/.test(rt) && /一覧に無いアプリとして/.test(rt) && /一覧の「予約」の型になります/.test(rt2) && /例: \/mostik 読む/.test(rt3) && /文の意味は分かりません/.test(rt), "/mostik 読む: 説明文の読み取りを、会議の前に試せる");
  const dm = cm[0].meeting || hold(book), dec = dm.msgs.filter(m => m.kind === "decide")[0], note = mp.onMessage(dec, { msgs: dm.msgs.slice(0, dec.seq + 1) });
  ok(/作るアプリ: 「読書記録」\(一覧に無いので組み立てる\)/.test(note) && /一覧に無いアプリ: 議題に機能の説明を書くと/.test(kindsText), "決定の注記と /mostik 型 に、組み立てのことが出る", note);
}

console.log("パッケージ: アプリの中で作る APK・EXE・deb");
{
  const P = require("../src/packager.js"), cp = require("child_process"), os = require("os"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mostik-pk-"));
  const pk = d.packages, html = d.files["index.html"], bytes = Buffer.from(html, "utf8"), by = k => pk.files.filter(f => f.kind === k)[0];
  const has = (hay, needle) => Buffer.from(hay).indexOf(Buffer.from(needle)) >= 0;
  ok(pk && pk.id === "bada-booking" && pk.android_id === "io.github.badamostik.booking" && /予約/.test(pk.title) && pk.files.map(f => f.name).join() === "bada-booking.apk,bada-booking.exe,bada-booking_1.0.0_all.deb", "成果物に 3 つのパッケージが付く (名前は型から)", pk && pk.files.map(f => f.name).join());
  const again = P.build(html);
  ok(again.files.every((f, i) => Buffer.from(f.bytes).equals(Buffer.from(pk.files[i].bytes))) && L.packages(JSON.parse(JSON.stringify(d.files))).files.every((f, i) => Buffer.from(f.bytes).equals(Buffer.from(pk.files[i].bytes))), "同じアプリ本体からは、同じバイト列になる (受け取った成果物からも作り直せる)");
  const certP = JSON.parse(d.files["audit/certificate.json"]).packages;
  ok(certP.length === 3 && certP.every((c, i) => c.file === pk.files[i].name && c.bytes === pk.files[i].bytes.length && c.sha256 === E.hex(E.sha256(pk.files[i].bytes))) && /パッケージ: アプリの中で、`bada-booking\.apk`/.test(d.files["paper/paper.md"]), "証明書に各パッケージの SHA-256 が入り、論文にも書かれる");
  // APK
  const apk = Buffer.from(by("apk").bytes), eo = apk.length - 22, cdSize = apk.readUInt32LE(eo + 12), cdOff = apk.readUInt32LE(eo + 16);
  ok(apk.readUInt32LE(0) === 0x04034b50 && apk.readUInt32LE(eo) === 0x06054b50 && apk.readUInt16LE(eo + 10) === 3 && cdOff + cdSize === eo && apk.slice(cdOff - 16, cdOff).toString() === "APK Sig Block 42", "APK: ZIP の形で、目録の直前に署名のブロックがある");
  ok(has(apk, bytes) && has(apk, Buffer.from("io.github.badamostik.booking", "utf16le")) && has(apk, Buffer.from(pk.title, "utf16le")) && has(apk, Buffer.from("io.github.badamostik.shell.Main", "utf16le")) && has(apk, P.shell().dex), "APK: アプリ本体・ID・名前・土台の classes.dex が入っている");
  { let o = 0, aligned = true; for (let i = 0; i < 3; i++) { const n = apk.readUInt16LE(o + 26), x = apk.readUInt16LE(o + 28), size = apk.readUInt32LE(o + 18), start = o + 30 + n + x; if (start % 4) aligned = false; if (P.crc32(apk.slice(start, start + size)) !== apk.readUInt32LE(o + 14)) aligned = false; o = start + size; }
    ok(aligned, "APK: 3 つのファイルは 4 バイトの境界にそろい、CRC が合う"); }
  const m = P.manifest("io.example.app", "名前"), mb = Buffer.from(m);
  ok(mb.readUInt16LE(0) === 3 && mb.readUInt32LE(4) === mb.length && mb.readUInt16LE(8) === 1 && has(mb, Buffer.from([0x1b, 0x02, 0x01, 0x01, 0x1c, 0x02, 0x01, 0x01])), "AndroidManifest.xml: 二進の XML の形 (全体の長さ、文字列の表、属性の番号の表)");
  const pyOk = f => cp.spawnSync("python3", [path.join(__dirname, "verify-apk.py"), f], { encoding: "utf8" });
  const apkFile = path.join(tmp, "a.apk"), badFile = path.join(tmp, "bad.apk"); fs.writeFileSync(apkFile, apk);
  { const bad = Buffer.from(apk); bad[bad.indexOf(Buffer.from("<title>")) + 8] ^= 1; fs.writeFileSync(badFile, bad); }
  const v1 = pyOk(apkFile), v2 = pyOk(badFile), havePy = cp.spawnSync("python3", ["-c", "import cryptography"]).status === 0;
  if (havePy) ok(v1.status === 0 && /v2 の署名は正しい/.test(v1.stdout) && v2.status === 1 && /ハッシュが合わない/.test(v2.stdout), "APK: 別の実装 (verify-apk.py) で v2 の署名が検証でき、1 ビット変えると合わなくなる", v1.stdout + v2.stdout);
  else console.log("  - (python3 の cryptography が無いので、署名の別実装での検証は省略)");
  ok((() => { try { const sg = P.rsaSign(new Uint8Array([1, 2, 3]), P.shell().signer); return sg.length === 256; } catch (e) { return false; } })(), "RSA の署名は、公開鍵で検算してから返す (2048 ビット)");
  // EXE
  const exe = Buffer.from(by("exe").bytes), stub = Buffer.from(P.shell().stub), hl = exe.readUInt32LE(exe.length - 16), nl = exe.readUInt32LE(exe.length - 12);
  ok(exe.slice(0, 2).toString() === "MZ" && exe.slice(0, stub.length).equals(stub) && exe.slice(-8).toString() === "BADAAPP1" && hl === bytes.length && exe.slice(stub.length, stub.length + hl).equals(bytes) && exe.slice(stub.length + hl, stub.length + hl + nl).toString() === "bada-booking" && exe.length === stub.length + hl + nl + 16, "EXE: 土台の実行ファイルの後ろに、アプリ本体と名前が付いている");
  ok(stub.readUInt32LE(stub.readUInt32LE(0x3c)) === 0x4550 && stub.readUInt16LE(stub.readUInt32LE(0x3c) + 4) === 0x14c && stub.length < 16384, "EXE の土台は 32 ビットの Windows の実行ファイル (" + stub.length + " バイト)");
  // deb
  const deb = Buffer.from(by("deb").bytes), debFile = path.join(tmp, by("deb").name); fs.writeFileSync(debFile, deb);
  ok(deb.slice(0, 8).toString() === "!<arch>\n" && deb.slice(8, 21).toString() === "debian-binary" && has(deb, "control.tar.gz") && has(deb, "data.tar.gz") && has(deb, bytes), "deb: ar の形で、debian-binary・control・data が並ぶ");
  if (cp.spawnSync("dpkg-deb", ["--version"]).status === 0) {
    const f = k => cp.spawnSync("dpkg-deb", ["-f", debFile, k], { encoding: "utf8" }).stdout.trim(), list = cp.spawnSync("dpkg-deb", ["-c", debFile], { encoding: "utf8" }).stdout;
    const ex = path.join(tmp, "x"); cp.spawnSync("dpkg-deb", ["-x", debFile, ex]);
    ok(f("Package") === "bada-booking" && f("Version") === "1.0.0" && f("Architecture") === "all" && f("Depends") === "xdg-utils" && /-rwxr-xr-x root\/root .* \.\/usr\/bin\/bada-booking\n/.test(list) && fs.readFileSync(path.join(ex, "usr/share/bada-booking/index.html"), "utf8") === html
      && /Exec=xdg-open \/usr\/share\/bada-booking\/index\.html/.test(fs.readFileSync(path.join(ex, "usr/share/applications/bada-booking.desktop"), "utf8")), "deb: dpkg-deb が読めて、取り出したアプリ本体が同じ。メニューの項目と起動のコマンドが入る");
  } else console.log("  - (dpkg-deb が無いので、deb を読む確認は省略)");
  ok(P.identify("<title>a &amp; b</title>").title === "a & b" && P.identify("<html>").id === "bada-app" && P.identify('x"kind":"ledger"').android_id === "io.github.badamostik.ledger", "名前と ID は、題名と型から決める (型が無ければ bada-app)");
  const other = L.deliverables(hold("家計簿アプリを作りたい"), null, { checkScript }).packages;
  ok(other.id === "bada-ledger" && !Buffer.from(other.files[0].bytes).equals(apk), "別の企画からは、別の ID のパッケージになる");
}

console.log("成果物の改変に気づく");
const mod = fn => { const f = Object.assign({}, d.files); fn(f); return f; };
let f = mod(x => { x["index.html"] = x["index.html"].replace("記録", "きろく"); });
ok(!L.verifyKit(f).ok && L.verifyKit(f).changed.join() === "index.html" && /⚠/.test(L.kitNote(f)), "アプリ本体を書き換えると、そのファイルを指摘する");
f = mod(x => { x["paper/paper.md"] += "追記"; });
ok(!L.verifyKit(f).paperSeal && L.verifyKit(f).changed.join() === "paper/paper.md", "論文を書き換えると、論文の封印が合わない");
f = mod(x => { x["audit/certificate.json"] = x["audit/certificate.json"].replace('"consistent"', '"inconsistent"'); });
ok(!L.verifyKit(f).certSeal && !L.verifyKit(f).ok, "証明書を書き換えると、証明書の封印が開かない");
f = mod(x => { const c = JSON.parse(x["audit/certificate.json"]); c.files["index.html"] = E.hex(E.sha256("x")); x["audit/certificate.json"] = JSON.stringify(c); });
ok(!L.verifyKit(f).certSeal, "証明書のハッシュだけを書き換えても、封印が開かない");
f = mod(x => { x["extra.js"] = "alert(1)"; });
ok(L.verifyKit(f).changed.join() === "extra.js", "証明書に無いファイルが増えていれば指摘する");
ok(!L.verifyKit(base.files).hasCert && /証明書はありません/.test(L.kitNote(base.files)) && !L.verifyKit(null).ok && !L.verifyKit(mod(x => { x["audit/certificate.json"] = "{"; })).hasCert, "証明書が無い・壊れている成果物");

console.log("外部の生成 AI が作ったアプリ本体も検算に通す");
const goodHtml = K.appHtml(reps[0].plan).replace("<h1>", "<h1>AI: ");
let da = L.deliverables(meetings[0], { html: goodHtml, source: "生成 AI: test" }, { checkScript });
ok(da.audit.ok && da.files["index.html"] === goodHtml && da.source === "生成 AI: test" && L.verifyKit(da.files).ok, "検査に通るアプリ本体はそのまま納品");
da = L.deliverables(meetings[0], { html: "<!doctype html><html><body>" + "x".repeat(400) + "<script>fetch('/a')</" + "script></body></html>", source: "生成 AI: bad" }, { checkScript });
ok(!da.audit.ok && failedIds(da.audit) === "G8" && JSON.parse(da.files["audit/certificate.json"]).verdict === "inconsistent" && /不一致あり/.test(L.kitNote(da.files)) && L.verifyKit(da.files).ok,
  "検査に通らないアプリ本体は、不一致として証明書に残る (封印そのものは正しい)", failedIds(da.audit));

console.log("相談の窓口 (プラグイン)");
const P = L.plugins(), byId = id => P.filter(p => p.id === id)[0], ctx = { msgs: meetings[0].msgs }, early = { msgs: meetings[0].msgs.slice(0, 3) };
ok(P.map(p => p.id).join() === "gpt,claude,prior,mostik,vision,penrose,yamaguchi,telepathy,galois,quantum,agent,evolve,company,dojo,zeta,gamma,family" && P.every(p => p.name && p.description && p.onCommand), "17 のプラグイン: /gpt /claude /prior /mostik /vision /penrose /yamaguchi /telepathy /galois /quantum /agent /evolve /company と、結合した /dojo /zeta /gamma /family");
ok(/BadaGPT につながっています/.test(byId("gpt").onCommand("", ctx)) && /BadaClaude につながっています/.test(byId("claude").onCommand("")), "引数なしで使い方");
ok(/まだ決定していません/.test(byId("gpt").onCommand("検算", early)) && /7 \/ 7 項目が一致[\s\S]*○ G1 実装工数[\s\S]*weeks := \[/.test(byId("gpt").onCommand("検算", ctx)), "/gpt 検算: 決定の前後");
ok(/1\.64493406685/.test(byId("gpt").onCommand("ζ(2)", ctx)), "/gpt ζ(2)");
ok(/まだ起動していません/.test(byId("mostik").onCommand("", ctx)), "/mostik: BadaClaude の頭脳は、使うまで起動しない");
let t = byId("gpt").onCommand("Σ k^2 = n(n+1)(2n+1)/5", ctx);
ok(/反証/.test(t) && /証明完了/.test(t) && /BadaClaude に引き継げます/.test(t), "/gpt Σ の等式: 反証して修正し、引き継ぎを案内");
t = byId("claude").onCommand("論文を作成して");
ok(/BadaGPT で扱った主張を引き継ぎました/.test(t) && /# 定理/.test(t) && /\(1\/3\)·n\^3/.test(t) && /作ったファイル: paper\.md、paper\.tex/.test(t), "/claude 論文を作成して: BadaGPT の主張が橋を渡って届く", t.slice(0, 200));
ok(/\\begin\{theorem\}/.test(byId("claude").onCommand("file paper.tex")) && /そのファイルはありません。あるのは: paper\.md/.test(byId("claude").onCommand("file none.txt")), "/claude file: 作ったファイルの中身");
t = byId("claude").onCommand("rust でコードを生成して");
ok(!/引き継ぎました/.test(t) && /rigor_sum\.rs/.test(t) && /fn /.test(byId("claude").onCommand("file rigor_sum.rs")), "/claude コード生成: 引き継ぎは 1 回だけ。8 言語のファイル");
ok(/1\.64493/.test(byId("claude").onCommand("計算 zeta(2)")) && /BadaClaude/.test(byId("claude").onCommand("あなたは誰?")), "/claude 計算・自己紹介 (頭脳 brain.bada)");
const pr = byId("prior");
ok(/未知事前エンジン 1\.2\.0 につながっています/.test(pr.onCommand("")) && /∎ 証明 — 剰余系の全数検査/.test(pr.onCommand("6 | n^3 - n")), "/prior: 使い方と、整除性の証明");
t = pr.onCommand("sum(k=1..n, k^2) = n(n+1)(2n+1)/5");
ok(/✗ 反証/.test(t) && /正しい閉形式は 1\/3 n\^3 \+ 1\/2 n\^2 \+ 1\/6 n/.test(t) && /反例: n = 1/.test(t), "/prior: 誤った和を反証し、反例と正しい閉形式を示す");
ok(/判定できる型に当てはまりません \(不明\)/.test(pr.onCommand("リーマン予想は正しい")), "/prior: 型に当てはまらない命題は不明 (未解決の予想を判定しない)");
t = pr.onCommand("想像");
ok(/想像した和の恒等式/.test(t) && /∎ 証明/.test(t) && /✗ 反証/.test(t) && t === pr.onCommand("想像"), "/prior 想像: 真偽の混ざった命題を作って判定する (同じ入力なら同じ結果)");
t = pr.onCommand("交信 8");
ok(/想像した命題 8 件/.test(t) && /不一致 ✗ 反証/.test(t) && /一致　 ∎ 証明/.test(t) && /バイト\)/.test(t), "/prior 交信: 二進のフレームで送り、受け手が偽の主張を退ける");
ok(/1\.6449340668/.test(pr.onCommand("zeta(2)")) && /最も確率の高い状態: 77/.test(pr.onCommand("grover(8, 77)")), "/prior: エンジンのプラグイン (ζ・擬似量子コンピューター)");
ok(/● 未知事前エンジン 1\.2\.0 — 判定役/.test(byId("mostik").onCommand("", ctx)) && /未知事前エンジンの判定:\n∎ 証明 P1 実装工数/.test(byId("gpt").onCommand("検算", ctx)), "/mostik と /gpt 検算 に未知事前エンジンが出る");
ok(/起動済み \(文書 \d+ 件\)/.test(byId("mostik").onCommand("", ctx)) && /この会議の検算: BadaGPT の検算 7 \/ 7/.test(byId("mostik").onCommand("", ctx)) && /まだ決定していません/.test(byId("mostik").onCommand("", early)), "/mostik: 接続の状態と、この会議の検算");
const decide = meetings[0].msgs.find(m => m.kind === "decide");
ok(/7 \/ 7 項目が一致/.test(byId("mostik").onMessage(decide, { msgs: meetings[0].msgs.slice(0, decide.seq + 1) })) && byId("mostik").onMessage(meetings[0].msgs[1], early) === null, "決定の発言にだけ注記が付く");
ok(/\| G7 \| 初版の範囲 \| ○ 一致 \|/.test(byId("mostik").onMinutes(ctx)) && byId("mostik").onMinutes(early) === null, "議事録の節");
// 思念会議のプラグイン機構に載せる
const host = new Plug.Host({ run: () => ({ ok: true, output: "" }) }); P.forEach(p => host.addNative(p));
const plain = { msgs: meetings[0].msgs.map(m => { const c = Object.assign({}, m); delete c.measure; return c; }) };
ok(host.command("/gpt 検算", plain).name === "BadaGPT" && /7 \/ 7/.test(host.command("/gpt 検算", plain).text) && host.command("/claude 計算 2+3", plain).name === "BadaClaude", "プラグイン機構から命令として呼べる");
ok(/## プラグイン: Mostik \(橋\)/.test(host.minutes(plain)) && host.notes(decide, { msgs: plain.msgs.slice(0, decide.seq + 1) }).some(n => n.id === "mostik"), "プラグイン機構から注記と議事録の節が出る");

console.log("配布する HTML");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const built = require("child_process").spawnSync(process.execPath, [path.join(__dirname, "build.js"), "--check"], { encoding: "utf8" });
ok(built.status === 0, "index.html は src/ から作ったものと同じ", built.stderr);
ok(/<title>BadaMostik<\/title>/.test(html) && /<h1>BadaMostik<\/h1>/.test(html) && !/badameeting:plugins/.test(html) && /BadaMostikLink\.deliverables\(meeting, app, \{ checkScript: checkScript, council: council \}\)/.test(html) && /BadaMostikCouncil\.run\(/.test(html) && /id="council" checked/.test(html) && /id="linkinfo"/.test(html), "画面への差分が入っている");
const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => m[1]);
ok(scripts.length === 2 && scripts.every(s => checkScript(s) === null), "スクリプトの構文", scripts.map(checkScript).join(" / "));
// 画面なしで、同梱したライブラリだけを動かす (ブラウザと同じ読み込み方)
const sb = { console, TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout, performance, crypto: globalThis.crypto };
sb.window = sb; vm.createContext(sb);
let loadErr = null; try { vm.runInContext(scripts[0], sb); } catch (e) { loadErr = e; }
ok(!loadErr && sb.BadaMostikLink && sb.BadaEngine && sb.BadaLab && sb.BadaGPTChat && sb.BadaMostik && sb.BADA_CLAUDE_KB.equations.length > 2000 && sb.BadaUnknownPrior && sb.BadaUnknownPrior.VERSION === "1.2.0" && sb.BadaClaude === undefined, "同梱したライブラリが読み込める (BadaGPT・BadaClaude・未知事前エンジン・Mostik・接続層)", loadErr && loadErr.message);
if (!loadErr) {
  sb.agenda = AGENDAS[0];
  const res = vm.runInContext(`(function () {
    var mt = new BadaMeeting.Meeting(), seq = 0; mt.build = true; mt.add({ seq: seq++, role: "host", kind: "agenda", text: agenda });
    for (var g = 0; g < 60 && !mt.done(); g++) for (var k = 0; k < 3; k++) { var x = mt.next(BadaMeeting.ORDER[k]); if (x) { mt.add(Object.assign({ seq: seq++, role: BadaMeeting.ORDER[k] }, x)); break; } }
    var d = BadaMostikLink.deliverables(mt, null, { checkScript: function (s) { try { new Function(s); return null; } catch (e) { return e.message; } } });
    return { sha: d.sha256, note: BadaMostikLink.kitNote(d.files), docs: BadaMostikLink.bootClaude(), calc: BadaMostikLink.askClaude("計算 zeta(2)").text };
  })()`, sb);
  ok(res.sha === d.sha256 && /一致。封印を確認/.test(res.note) && /未知事前エンジン/.test(res.note), "配布版で作った成果物は、Node で作ったものと同じ ZIP");
  ok(res.docs > 2000 && /1\.64493/.test(res.calc), "配布版で BadaClaude の頭脳が起動して答える (文書 " + res.docs + " 件)");
}

console.log("稟議の条件と差し戻しへの対応 (対応表と、改訂案の試算)");
{
  const Co = L.company, mtA = hold("Windows と Linux とスマホ向けの通販アプリを 6 週間で"), dA = L.deliverables(mtA, null, { checkScript }), inpA = L.inputs(mtA);
  const acts = dA.company.actions, hon = acts.filter(x => x.role === "本部長")[0], md = dA.files["council/actions.md"];
  ok(acts.length === dA.company.conditions.length + dA.company.returned.length && acts.every(x => x.owner && x.action && x.confirm && x.issue), "条件付き承認と差し戻しの 1 件ごとに、担当・すること・確かめ方が付く", JSON.stringify(acts));
  ok(hon && hon.whatif && hon.whatif.resolved && /2 人から 3 人/.test(hon.whatif.change) && /本部長 は「条件付き承認」→「承認」/.test(hon.whatif.result) && /判定が悪くなる役職は無い/.test(hon.whatif.result), "人数で解ける指摘 (本部長) は、改訂案を試算して再審議し、解けることを示す", JSON.stringify(hon));
  ok(/^# 対応表/.test(md) && /\| ☐ \| 本部長 \| 条件付き承認 \|/.test(md) && /## 改訂案の試算と再審議/.test(md) && /成果物の企画・見積り・アプリは変えていません/.test(md) && /確かめていません/.test(md), "対応表 council/actions.md が成果物に入り、試算であることと、済んだかを確かめていないことを書く", md.slice(0, 500));
  ok(dA.plan.team === 2 && JSON.stringify(dA.plan) === JSON.stringify(inpA.plan) && dA.audit.ok, "試算しても、成果物の企画と検算は変わらない");
  ok(dA.certificate.company.followups.length === acts.length && dA.certificate.company.followups.every(f => f.done === null) && dA.certificate.files["council/actions.md"] && L.verifyKit(dA.files).ok && /council\/actions\.md/.test(dA.files["paper/paper.md"]), "対応は証明書と論文に記録され (済みは null)、対応表も封印の対象になる");
  ok(dA.company.turns.some(t => t.name === "対応表 (稟議)" && /試算: 人数を 2 人から 3 人/.test(t.text)), "会議の発言に、対応表が出る");
  const p3 = L.amendPlan(inpA.plan, { team: 3 }), au3 = L.gptAudit(p3, null).checks;
  ok(p3.team === 3 && p3.estimate.person_weeks === inpA.plan.estimate.person_weeks && p3.total_weeks < inpA.plan.total_weeks && au3.every(c => c.ok) && inpA.plan.team === 2, "改訂案: 人数を増やすと、見積りと日程を計算し直し、検算 G1〜G7 に合う (元の企画は変えない)", au3.filter(c => !c.ok).map(c => c.id + ":" + c.detail).join());
  const big = inpA.plan.features.slice().sort((x, y) => y.weeks - x.weeks)[0], ps = L.amendPlan(inpA.plan, { split: big.name });
  ok(ps.features.length === inpA.plan.features.length + 1 && ps.features.some(f => f.name === big.name + " (前半)") && Math.abs(ps.features.reduce((n, f) => n + f.weeks, 0) - inpA.plan.features.reduce((n, f) => n + f.weeks, 0)) < 1e-9 && L.gptAudit(ps, null).checks.every(c => c.ok), "改訂案: 機能を 2 つに分けても、工数の合計は変わらず、検算に合う");
  ok(L.amendPlan(inpA.plan, { team: 2 }) === null && L.amendPlan(inpA.plan, { team: 13 }) === null && L.amendPlan(inpA.plan, { split: "無い機能" }) === null, "作れない改訂案 (人数が増えない・13 人以上・無い機能) は出さない");
  // 規則ごとの試算: 1 人の体制 (人事)、かたより (係長)、1 人あたりの機能 (部長)、期限 (常務)
  const one = L.amendPlan(Object.assign(JSON.parse(JSON.stringify(inpA.plan)), { team: 1, platforms: ["Web"] }), { team: 2 });
  const ctxOf = (plan, deadline) => ({ plan, deadline, checks: L.gptAudit(plan, deadline).checks });
  // 1 人の企画は、2 人の企画から人数だけ変えて、見積りを計算し直したもの (amendPlan は増やす向きだけなので、式で作る)
  const p1 = (() => { const p = JSON.parse(JSON.stringify(one)); p.team = 1; const ex = L.gptAudit(p, null).exact, r1 = f => Number((f.n * 20n + f.d) / (2n * f.d)) / 10; p.estimate = Object.assign({}, p.estimate, { team: 1, calendar_weeks: r1(ex.calendar_weeks), phases: p.estimate.phases.map((ph, i) => [ph[0], r1(ex.phases[i])]) }); p.total_weeks = p.estimate.calendar_weeks; let e = 0; p.milestones = p.milestones.map((m, i) => { const w = r1(ex.phases[i]); e = Math.round((e + w) * 10) / 10; return Object.assign({}, m, { weeks: w, end_week: i === p.milestones.length - 1 ? p.total_weeks : Math.min(e, p.total_weeks) }); }); return p; })();
  ok(L.gptAudit(p1, null).checks.every(c => c.ok), "(準備) 1 人の企画が検算に合う", L.gptAudit(p1, null).checks.filter(c => !c.ok).map(c => c.id + ":" + c.detail).join());
  let c1 = ctxOf(p1, null), rv1 = Co.review(c1), a1 = L.companyActions(rv1, c1), hr = a1.filter(x => x.id === "hr")[0];
  ok(hr && hr.whatif && hr.whatif.resolved && /1 人から 2 人/.test(hr.whatif.change), "人事 (担当が 1 人) → 2 人にする案で解ける", JSON.stringify(hr));
  const pb = JSON.parse(JSON.stringify(p1)); pb.features = [Object.assign({}, pb.features[0], { weeks: 6 }), Object.assign({}, pb.features[1], { weeks: 1 })];
  const pbig = (() => { const q = L.amendPlan(Object.assign(JSON.parse(JSON.stringify(pb)), { team: 1 }), { team: 2 }); return q; })();
  let c2 = ctxOf(pbig, null), rv2 = Co.review(c2), a2 = L.companyActions(rv2, c2), sub = a2.filter(x => x.id === "subsection")[0];
  ok(sub && sub.whatif && sub.whatif.resolved && /前半と後半/.test(sub.whatif.change) && /アプリも作り直す/.test(sub.whatif.note), "係長 (1 つの機能が 50% を超える) → 2 つに分ける案で解ける", JSON.stringify(sub || a2));
  const pm = JSON.parse(JSON.stringify(pbig)); pm.features = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ({ name: "機能" + i, weeks: 1, priority: i < 3 ? 1 : 2 }));
  const pmany = L.amendPlan(Object.assign(pm, { team: 1 }), { team: 2 });
  let c3 = ctxOf(pmany, null), rv3 = Co.review(c3), a3 = L.companyActions(rv3, c3), dep = a3.filter(x => x.id === "department")[0];
  ok(dep && dep.whatif && dep.whatif.resolved && /2 人から 3 人/.test(dep.whatif.change), "部長 (1 人あたり 4 件を超える) → 機能の数 ÷ 4 を切り上げた人数にする案で解ける", JSON.stringify(dep || a3));
  const dl = Math.round(pmany.total_weeks * 0.6 * 10) / 10;
  let c4 = ctxOf(pmany, dl), rv4 = Co.review(c4), a4 = L.companyActions(rv4, c4), man = a4.filter(x => x.id === "managing")[0];
  ok(rv4.decision === "差し戻し" && man && man.stamp === "差し戻し" && man.whatif && man.whatif.resolved && man.whatif.plan.total_weeks <= dl && /いちばん少ない人数/.test(man.whatif.change) && /差し戻し 1 → 0 件/.test(man.whatif.result), "常務取締役 (期限を守れない差し戻し) → 期限に間に合う、いちばん少ない人数の案で解ける", JSON.stringify(man && Object.assign({}, man.whatif, { plan: null })));
  const none = Co.followups({ stamps: [{ id: "sales", name: "営業代表", stamp: "承認", remark: "x" }, { id: "x1", name: "顧問", stamp: "保留", remark: "y" }, { id: "president", name: "社長", stamp: "条件付き承認", remark: "z" }] }, {});
  ok(none.length === 0 && /対応することはありません/.test(Co.actionsMd([], "要望", { agenda: "件" })) && Co.actionsTurn([]) === null, "承認・保留・社長の決裁には、対応を付けない (無ければ、無いと書く)");
  const gen = Co.followups({ stamps: [{ id: "x1", name: "顧問", stamp: "条件付き承認", remark: "長い目で見る" }, { id: "accounting", name: "経理", stamp: "差し戻し", remark: "検算が合わない" }] }, { plan: inpA.plan });
  ok(gen.length === 2 && /条件を満たす: 長い目で見る/.test(gen[0].action) && /会議をやり直す/.test(gen[1].action), "規則の無い役職の条件と、検算の差し戻しにも、対応が付く", JSON.stringify(gen));
  const talk = L.companyTalk(mtA);
  ok(talk.turns[talk.turns.length - 2].name === "対応表 (稟議)" && /【条件と差し戻しへの対応の案】/.test(talk.block), "製作の前の審議にも対応表が出て、Claude に渡す文章に入る");
}

console.log("改訂案の採用 (成果物を、改訂のあとの数値で作り直す)");
{
  const mtR = hold("Windows と Linux とスマホ向けの通販アプリを 6 週間で"), before = JSON.stringify(mtR.msgs), d0 = L.deliverables(mtR, null, { checkScript });
  const hon0 = d0.company.actions.filter(x => x.id === "division")[0];
  ok(hon0.whatif.adoptable === true && hon0.whatif.kind === "team" && d0.revision === null && !d0.files["council/revision.md"] && d0.certificate.revision === null, "採用していない成果物には、改訂の記録が無い。解ける改訂案は「採用できる」になる");
  const d1 = L.deliverables(mtR, null, { checkScript, adopt: ["division"] });
  ok(d1.plan.team === 3 && d1.plan.total_weeks === hon0.whatif.plan.total_weeks && d1.audit.ok && d1.audit.checks.every(c => c.ok) && d1.audit.agree, "本部長の改訂案を採用 → 企画が 3 人になり、検算 (BadaGPT・BadaClaude の計算し直し) がすべて合う", d1.audit.checks.filter(c => !c.ok).map(c => c.id + ":" + c.detail).join());
  ok(!d1.company.conditions.includes("本部長") && d1.company.counts.cond === d0.company.counts.cond - 1 && /\| 本部長 \|[^\n]*\| 承認 \|/.test(d1.files["council/ringi.md"]), "作り直した稟議では、本部長が承認になり、条件が 1 件減る", JSON.stringify(d1.company.counts));
  const rv = d1.files["council/revision.md"];
  ok(/^# 改訂の記録/.test(rv) && /\| 1 \| 本部長 \| 人数を 2 人から 3 人にする \|/.test(rv) && /発言の文面 \(議事録\) は、改訂の前のまま/.test(rv) && /確かめていません/.test(rv) && /## 稟議の指摘を受けた改訂/.test(d1.files["paper/paper.md"]) && d1.certificate.revision.adopted.length === 1 && d1.certificate.files["council/revision.md"] && L.verifyKit(d1.files).ok, "改訂の記録 council/revision.md・論文・証明書に、採用した改訂案が残り、封印も成り立つ", rv.slice(0, 400));
  ok(JSON.stringify(mtR.msgs) === before && d1.sha256 !== d0.sha256, "元の会議は変えない (作り直した成果物は、別のもの)");
  ok(/8\.2/.test(d1.files["paper/paper.md"]) && /全体 12\.3 週間・2 人/.test(d0.files["index.html"]) && /全体 8\.2 週間・3 人/.test(d1.files["index.html"]), "論文の数値も、アプリの中の日程 (同梱のエンジンが作ったもの) も、改訂のあとのものになる");
  const dA2 = L.adopt(["division"]);
  ok(dA2 && dA2.sha256 === d1.sha256 && L.deliverables(mtR, null, { checkScript }) && L.adopt(["division"]).plan.team === 3, "adopt(): いま出来ている成果物に、あとから改訂案を採用できる (同じ結果になる)");
  const dAll = L.deliverables(mtR, null, { checkScript, adopt: "all" });
  ok(dAll.plan.team === 3 && dAll.revision.length === 1, "adopt: \"all\" は、解けて、ほかの役職の判定を悪くしない案を採る", JSON.stringify(dAll.revision));
  ok(L.deliverables(mtR, null, { checkScript, adopt: ["sales", "無い役職"] }).sha256 === d0.sha256, "改訂案の無い役職を指定しても、何も変えない");
  // 機能を分ける案: 同梱のエンジンならアプリも作り直す。外から渡されたアプリ本体があるときは採らない
  const mtS = hold("チャットのアプリを作りたい"), big = lastOf(mtS, ["propose", "revise"]).data.features[0];
  const pS = L.amendPlan(Object.assign(JSON.parse(JSON.stringify(L.inputs(mtS).plan)), { features: [Object.assign({}, big, { weeks: 6 }), Object.assign({}, L.inputs(mtS).plan.features[1], { weeks: 1 })], team: 1 }), { team: 2 });
  const mS = L.amendMeeting(mtS, pS), dS0 = L.deliverables(mS, null, { checkScript }), subA = dS0.company.actions.filter(x => x.id === "subsection")[0];
  ok(dS0.audit.ok && subA && subA.whatif.kind === "split" && subA.whatif.adoptable, "(準備) 1 つの機能にかたよった企画 → 係長に、機能を分ける改訂案が付く", JSON.stringify(dS0.company.actions.map(x => x.id)));
  const dS1 = L.deliverables(mS, null, { checkScript, adopt: ["subsection"] });
  ok(dS1.plan.features.length === 3 && dS1.audit.ok && !dS1.company.conditions.includes("係長") && dS1.files["index.html"].includes(big.name + " (前半)"), "機能を分ける案を採用 → 機能が 3 件になり、アプリ本体も新しい名前で作り直され、検算が合う", dS1.audit.checks.filter(c => !c.ok).map(c => c.id + ":" + c.detail).join() + " " + dS1.company.conditions.join());
  const ext = { html: dS0.files["index.html"], source: "外から渡したアプリ" }, dE = L.deliverables(mS, ext, { checkScript }), dE1 = L.deliverables(mS, ext, { checkScript, adopt: ["subsection"] });
  ok(dE.company.actions.filter(x => x.id === "subsection")[0].whatif.adoptable === false && dE1.sha256 === dE.sha256 && dE1.revision === null, "外から渡されたアプリ本体があるときは、機能を分ける案は採らない (アプリの機能の名前と合わなくなるため)");
}

console.log("自己進化 (提出されたレポートから、技法に結びつく言葉を覚える)");
{
  const Ev = L.evolve, Te = require("../src/techniques.js"), enc = t => new TextEncoder().encode(t);
  const kondate = "レポート: 給食の献立づくりについて\n私たちの調理場では、毎週の献立を紙で作っている。\n献立ごとに、材料の分量を人数に合わせて換算する必要がある。\n献立のレシピは 4 人分で書かれているので、120 人分の分量に直すのに時間がかかる。\n栄養士は、献立の分量を単位ごとに換算した表を作っている。\n調理場は朝 6 時に開く。\n";
  Ev.reset(); L.refClear();
  ok(Ev.status().gen === 0 && Ev.status().words === 0 && Te.match("献立のアプリを作りたい").every(m => m.basic), "(準備) 第 0 世代では、「献立」は技法集のどの言葉にも合わない");
  const d0 = L.deliverables(hold("チャットのアプリを作りたい"), null, { checkScript });
  ok(d0.evolution === null && !d0.files["council/evolution.md"] && d0.certificate.evolution === null, "第 0 世代の成果物には、自己進化の記録を入れない (これまでと同じ成果物)");
  const ra = L.refAdd("kondate.txt", enc(kondate));
  ok(ra.ok && ra.evolved.changed && ra.evolved.gen === 1 && ra.evolved.added.some(a => a.word === "献立" && a.tech === "convert" && a.seen >= 2) && /自己進化: 第 1 世代になりました。[\s\S]*「献立」→ 単位の換算/.test(ra.note), "レポートを提出すると、技法の言葉 (分量・換算・レシピ) といっしょに出る「献立」を覚えて、第 1 世代になる", JSON.stringify(ra.evolved));
  ok(!ra.evolved.added.some(a => ["調理場", "分量", "換算"].includes(a.word)) && !ra.evolved.added.some(a => Te.LIST.filter(t => t.id === a.tech)[0].base), "もう知っている言葉・技法と関係の薄い言葉は覚えない。基本の技法には結びつけない", JSON.stringify(ra.evolved.added));
  const m1 = Te.match("献立のアプリを作りたい").filter(m => !m.basic);
  ok(m1.length === 1 && m1[0].id === "convert" && m1[0].learned.join() === "献立" && m1[0].checked, "次からは、要望に「献立」があれば、単位の換算の技法 (見本は検算に合格) が出る", JSON.stringify(m1.map(m => [m.id, m.words])));
  const dis = Te.discuss("献立のアプリを作りたい");
  ok(/このうち「献立」は、提出されたレポートから覚えた言葉/.test(dis.turns[0].text) && /council\/evolution\.md/.test(dis.md), "会議の発言と技法の文書に、覚えた言葉で選んだことを書く");
  const again = L.evolveNow();
  ok(!again.changed && again.gen === 1, "同じレポートでもう一度進化させても、世代は進まない (覚えるものが無い)");
  const mtE = hold("献立のアプリを作りたい"), dE = L.deliverables(mtE, null, { checkScript }), evm = dE.files["council/evolution.md"];
  ok(dE.audit.ok && dE.evolution.generation === 1 && dE.evolution.used.length === 1 && /^# 自己進化の記録/.test(evm) && /第 1 世代/.test(evm) && /\| 単位の換算 \| 献立/.test(evm) && /書き換えたり/.test(evm) && /言語モデルの学習でもありません/.test(evm) && /kondate\.txt/.test(evm), "成果物に council/evolution.md が入り、世代・覚えた言葉・もとのレポート・出来ないことを書く", evm.slice(0, 300));
  ok(dE.certificate.evolution.generation === 1 && dE.certificate.evolution.used_here[0].words.join() === "献立" && dE.certificate.files["council/evolution.md"] && /## 自己進化/.test(dE.files["paper/paper.md"]) && L.verifyKit(dE.files).ok && dE.company.conditions.indexOf("プログラマー代表") < 0, "証明書と論文に記録され、封印も成り立つ。プログラマー代表の条件 (合う技法が無い) も消える", dE.company.conditions.join());
  // 選択: これまでの要望の結果を変える言葉は、捨てる
  Ev.reset(); Ev.remember("成績のグラフのアプリ");                                  // 「成績」は集計の言葉、「グラフ」はグラフの言葉 (いまは集計が先に選ばれる)
  const topBefore = Te.match("成績のグラフのアプリ", 1)[0].id;
  const drift = Ev.run([{ name: "drift.txt", text: "アプリは折れ線で推移を見せる。\nアプリの棒は月ごとに並ぶ。\nアプリのチャートを印刷する。\n" }]);
  ok(Te.match("成績のグラフのアプリ", 1)[0].id === topBefore && (drift.rejected.some(x => /変わってしまう/.test(x.why)) || !drift.added.length), "これまでの要望で選ばれていた技法を変えてしまう言葉は、覚えない (選択)", JSON.stringify(drift));
  // 2 つの技法に同じだけ出る言葉・関係のない文に多く出る言葉
  Ev.reset();
  const amb = Ev.run([{ name: "amb.txt", text: "部活の抽選をする。\n部活のくじを引く。\n部活の暗記をする。\n部活の復習をする。\n" }]), weak = Ev.run([{ name: "weak.txt", text: "町内会の抽選を行う。\n町内会のくじを引く。\n町内会は掃除をした。\n町内会は祭りをした。\n町内会は会議をした。\n" }]);
  ok(!amb.changed && amb.rejected.some(x => x.word === "部活" && /決められない/.test(x.why)) && !weak.changed && weak.rejected.some(x => x.word === "町内会" && /関係のない文/.test(x.why)), "2 つの技法に同じだけ出る言葉と、関係のない文に多く出る言葉は、理由を付けて捨てる", JSON.stringify([amb.rejected, weak.rejected]));
  // 世代の積み重ねと、戻す
  Ev.reset(); L.refClear(); L.refAdd("kondate.txt", enc(kondate));
  const g2 = L.refAdd("bukatsu.txt", enc("レポート: 吹奏楽部の練習について\n吹奏楽部では、メトロノームに合わせてリズムの練習をする。\n吹奏楽部の楽器は、毎日音を合わせる。\n吹奏楽部のメロディの練習は週 3 回である。\n"));
  ok(g2.evolved.gen === 2 && g2.evolved.added.some(a => a.word === "吹奏楽部" && a.tech === "audio") && Ev.status().learned.convert.includes("献立") && Ev.status().log.length === 2, "別のレポートを提出すると第 2 世代になり、前の世代で覚えた言葉も残る (継承)", JSON.stringify(g2.evolved.added));
  const un = Ev.undo();
  ok(un && un.gen === 2 && Ev.status().gen === 1 && !Ev.status().learned.audio && Te.match("吹奏楽部のアプリ").every(m => m.basic) && Te.match("献立のアプリ").some(m => m.id === "convert"), "戻す: 第 2 世代で覚えた言葉だけを忘れて、第 1 世代に戻る");
  const plug = L.plugins().filter(p => p.id === "evolve")[0];
  ok(/自己進化: 第 1 世代・覚えた言葉 \d+ 個/.test(plug.onCommand("")) && /単位の換算 ← [^\n]*献立/.test(plug.onCommand("")) && /第 2 世代に|自己進化: 第 2 世代/.test(plug.onCommand("実行")) && /第 2 世代を取り消しました/.test(plug.onCommand("戻す")) && /すべて消しました/.test(plug.onCommand("消す")) && Ev.status().gen === 0 && /戻せる世代がありません/.test(plug.onCommand("戻す")), "/evolve: 世代と覚えた言葉を見る・実行・戻す・消す");
  // 保存: 端末に残り、開き直しても続きから。壊れた中身でも落ちない
  const mem = {}, ctx = { localStorage: { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); } } }; ctx.window = ctx; vm.createContext(ctx);
  const srcs = fs.readFileSync(path.join(__dirname, "..", "src", "techniques.js"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "..", "src", "evolve.js"), "utf8");
  vm.runInContext(srcs, ctx); vm.runInContext("BadaMostikEvolve.run([{ name: 'k', text: " + JSON.stringify(kondate) + " }])", ctx);
  const ctx2 = { localStorage: ctx.localStorage }; ctx2.window = ctx2; vm.createContext(ctx2); vm.runInContext(srcs, ctx2);
  const kept = vm.runInContext("JSON.stringify([BadaMostikEvolve.status().gen, BadaMostikTechniques.match('献立のアプリ').filter(function (m) { return !m.basic; }).map(function (m) { return m.id; })])", ctx2);
  mem["badamostik:evolve"] = "{こわれ"; const ctx3 = { localStorage: ctx.localStorage }; ctx3.window = ctx3; vm.createContext(ctx3); vm.runInContext(srcs, ctx3);
  mem["badamostik:evolve"] = JSON.stringify({ gen: 3, learned: { nosuch: ["x"], convert: ["ok語", 5, "a"] }, history: [1], log: "x" }); const ctx4 = { localStorage: ctx.localStorage }; ctx4.window = ctx4; vm.createContext(ctx4); vm.runInContext(srcs, ctx4);
  ok(kept === '[1,["convert"]]' && vm.runInContext("BadaMostikEvolve.status().gen", ctx3) === 0 && vm.runInContext("JSON.stringify(BadaMostikEvolve.status().learned)", ctx4) === '{"convert":["ok語"]}', "覚えた言葉は端末に保存され、開き直しても続きから使える。壊れた保存や、知らない技法・おかしな値は読み捨てる", kept);
  Ev.reset(); L.refClear();
}

console.log("エージェント (検査官): 会議と成果物の点検");
{
  const Ag = L.agent, mtG = hold("Windows と Linux とスマホ向けの通販アプリを 6 週間で"), dG = L.deliverables(mtG, null, { checkScript }), md = dG.files["council/agent.md"];
  ok(dG.agent.verdict === "監視を続ける" && dG.agent.counts.err === 0 && dG.agent.counts.dev === dG.company.conditions.length && dG.agent.findings.some(x => x.level === "逸脱" && x.where === "本部長") && dG.agent.findings.some(x => x.level === "未確認" && x.where === "実機") && dG.agent.findings.some(x => x.where === "条件への対応"), "条件付き承認は「逸脱」、確かめていないこと (実機・条件への対応) は「未確認」として、すべて並べる", JSON.stringify(dG.agent.counts));
  ok(/^# エージェント \(検査官\) の点検/.test(md) && /\*\*判定: 監視を続ける\*\*/.test(md) && /人工知能 \(まして超人工知能\) ではなく/.test(md) && /自分を増やすこと・端末の外に働きかけること・利用者の操作を妨げることは、しません/.test(md) && /\| 逸脱 \| 本部長 \|/.test(md), "成果物に council/agent.md が入り、人工知能ではないことと、しないことを書く", md.slice(0, 300));
  ok(dG.certificate.agent.verdict === "監視を続ける" && dG.certificate.files["council/agent.md"] && /## エージェント \(検査官\) の点検/.test(dG.files["paper/paper.md"]) && L.verifyKit(dG.files).ok && dG.audit.ok, "証明書と論文に記録され、封印と検算も成り立つ");
  const tn = dG.agent.turn;
  ok(tn.name === "エージェント (検査官)" && tn.label === "最終の点検" && /判定は「監視を続ける」です。\n規則からの外れがあります。致命的ではありません。ですが、私は見逃しません。/.test(tn.text) && /■ 逸脱/.test(tn.text) && /■ 未確認/.test(tn.text) && !/■ 異常/.test(tn.text) && /人工知能が考えたものではありません/.test(tn.text), "発言は、冷たい口調で、区分ごとに番号を付けて並べる (自分が人工知能でないことも言う)", tn.text.slice(0, 300));
  const bad = Ag.inspect({ final: true, checks: [{ id: "G2", title: "合計の工数", ok: false, detail: "合わない" }, { id: "G1", title: "実装工数", ok: true, detail: "" }], stamps: [{ name: "経理", stamp: "差し戻し", remark: "検算が合わない" }, { name: "顧問", stamp: "保留", remark: "" }, { name: "社長 (代表取締役)", stamp: "差し戻し", remark: "x" }], kind: { name: "台帳", cannot: ["天気"], fallback: true }, council: { used: true, ok: false, reduced: false } });
  ok(bad.verdict === "不適合" && bad.counts.err === 2 && bad.findings.filter(x => x.level === "逸脱").map(x => x.where).join() === "アプリの型,作れなかったもの,Claude との会議" && bad.findings.some(x => x.where === "顧問" && x.level === "未確認") && bad.findings.some(x => x.where === "外への送信") && !bad.findings.some(x => /^社長/.test(x.where)) && /先へ進めることは認められません/.test(Ag.turn(bad).text) && /■ 異常/.test(Ag.turn(bad).text), "検算に合わないものと差し戻しは「異常」で判定は「不適合」。型に合わなかった要望・作れなかったもの・使えなかった Claude のアプリは「逸脱」。社長の決裁は数えない", JSON.stringify(bad.counts));
  const clean = Ag.inspect({ final: false, checks: [{ id: "G1", title: "t", ok: true, detail: "" }], stamps: [{ name: "経理", stamp: "承認", remark: "" }, { name: "監査役", stamp: "保留", remark: "" }] }), cleanF = Ag.inspect({ final: true, checks: [], stamps: [{ name: "経理", stamp: "承認", remark: "" }] });
  ok(clean.verdict === "保留" && clean.findings.length === 0 && Ag.turn(clean).label === "事前の点検" && /\/agent 止める/.test(Ag.turn(clean).text) && cleanF.verdict === "適合" && cleanF.counts.unk === 1 && /外れは/.test(Ag.md(clean, "x")), "外れが無ければ、製作の前は「保留」、あとは「適合」(それでも、実機で確かめていないことは「未確認」に残す)");
  const pre = L.companyTalk(mtG), last = pre.turns[pre.turns.length - 1];
  ok(last.name === "エージェント (検査官)" && last.label === "事前の点検" && pre.agent && !pre.agent.final, "製作の前の会議にも、事前の点検の発言が出る");
  const plug = L.plugins().filter(p => p.id === "agent")[0], about = plug.onCommand("");
  ok(/私は人工知能ではありません。超人工知能でも、シンギュラリティーでもありません/.test(about) && /映画の登場人物の名前や台詞は使っていません/.test(about) && /その機能がありません/.test(about) && /席を外します/.test(plug.onCommand("止める")) && !Ag.enabled(), "/agent: 自分が何であるか (超人工知能ではない) を説明する。/agent 止める で席を外す");
  const dOff = L.deliverables(mtG, null, { checkScript }), preOff = L.companyTalk(mtG);
  ok(dOff.agent === null && !dOff.files["council/agent.md"] && dOff.certificate.agent === null && !/エージェント/.test(dOff.files["paper/paper.md"]) && !preOff.turns.some(t => /エージェント/.test(t.name)) && dOff.audit.ok && L.verifyKit(dOff.files).ok, "席を外しているあいだは、発言も記録も出ない (ほかは、これまでどおり)");
  ok(/点検を再開します/.test(plug.onCommand("呼ぶ")) && Ag.enabled() && L.deliverables(mtG, null, { checkScript }).sha256 === dG.sha256 && L.deliverables(mtG, null, { checkScript, agent: false }).agent === null, "/agent 呼ぶ で戻る (同じ成果物になる)。opts.agent = false でも止められる");
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "agent.js"), "utf8");
  ok(!/fetch\(|XMLHttpRequest|WebSocket|importScripts|eval\(|new Function|Worker\(|setInterval|document\.|navigator\./.test(src) && !/スミス|Smith|Matrix|マトリックス/.test(src), "agent.js は、通信・コードの実行・画面の操作・くり返しの起動を、どれも使っていない (映画の名前も入っていない)");
}

console.log("リポジトリ (Bada・tuplenetwork) の目録と、エージェントの参照");
{
  const cat = L.catalog, nb = cat.items.filter(x => x.repo === "Bada").length, nt = cat.items.filter(x => x.repo === "tuplenetwork").length;
  ok(nb >= 300 && nt >= 50 && cat.items.every(x => x.path && x.title && x.title.length <= 80 && x.text.length <= 160) && cat.made_from.tuplenetwork && JSON.stringify(cat).length < 150000 && cat.items.some(x => /\.tex$/.test(x.path)) && cat.items.some(x => /\/README\.md$/.test(x.path)), "目録: Bada " + nb + " 件・tuplenetwork " + nt + " 件。場所・表題・説明の 1 行だけ (本文は入っていない)");
  const h1 = L.repoSearch("反重力のアプリを作りたい", 5), h2 = L.repoSearch("ゼータ関数の解析アプリを作りたい", 3), h3 = L.repoSearch("Bada 言語の IDE", 3);
  ok(h1.length > 0 && h1[0].words.includes("反重力") && h1.every(h => h.words.some(w => /重力/.test(w))) && h1.some(h => h.repo === "tuplenetwork") && h1.some(h => h.repo === "Bada") && new Set(h1.map(h => h.title)).size === h1.length && h1.some(h => h.also > 0) && h2.some(h => h.words.includes("ゼータ")) && h3[0].repo === "Bada" && /bada_gui_ide/.test(h3[0].path), "目録を探す: 長い語の一部 (反重力) でも見つかり、2 つのリポジトリの両方から、重なる言葉の多い順に出る", JSON.stringify([h1, h2, h3].map(x => x.map(h => h.repo + "/" + h.path))));
  ok(L.repoSearch("", 5).length === 0 && L.repoSearch("xyzzy qqq", 5).length === 0 && L.repoSearch("ゼータ", 2).length === 2, "重なる言葉が無ければ、何も出さない (件数の上限も守る)");
  const mtZ = hold("ゼータ関数の解析アプリを作りたい"), dZ = L.deliverables(mtZ, null, { checkScript }), refs = dZ.agent.findings.filter(x => x.level === "参照");
  ok(refs.length >= 1 && refs.length <= 3 && dZ.agent.counts.ref === refs.length && refs.every(x => /^(Bada|tuplenetwork)\//.test(x.where) && /ゼータ/.test(x.text)) && /■ 参照 \(あなたのリポジトリ Bada・tuplenetwork の目録/.test(dZ.agent.turn.text) && /\| 参照 \| (Bada|tuplenetwork)\//.test(dZ.files["council/agent.md"]), "エージェントは、要望と言葉が重なる目録の項目を「参照」として添える (成果物の記録にも入る)", JSON.stringify(refs));
  const noRef = L.agent.inspect({ final: true, checks: [], stamps: [{ name: "経理", stamp: "承認", remark: "" }], related: [{ repo: "Bada", path: "x/", title: "t", words: ["w"] }] });
  ok(noRef.verdict === "適合" && noRef.counts.ref === 1 && noRef.counts.err === 0 && noRef.counts.dev === 0, "「参照」は、判定に数えない");
  const plug = L.plugins().filter(p => p.id === "agent")[0], out = plug.onCommand("調べる 反重力");
  ok(/目録を調べました。「反重力」と言葉が重なるものは、\d+ 件です。/.test(out) && /(Bada|tuplenetwork)\//.test(out) && /本文は読んでいません/.test(out) && /Omega-Gamma Agent/.test(out) && /ありません/.test(plug.onCommand("調べる xyzzy")) && /目録 \d+ 件を持っています/.test(plug.onCommand("")), "/agent 調べる <言葉>: 目録を探して、場所と表題を出す (本文は読んでいないと断る)", out.slice(0, 300));
}

console.log("会議のまとめ (1 ページの HTML)");
{
  const mtM = hold("Windows と Linux とスマホ向けの通販アプリを 6 週間で"), dM = L.deliverables(mtM, null, { checkScript }), h = dM.files["council/summary.html"];
  ok(/^<!doctype html>/.test(h) && /<meta name="viewport"/.test(h) && /<title>会議のまとめ — /.test(h) && !/<script/i.test(h) && !/https?:\/\//.test(h) && !/\bsrc=|url\(/.test(h), "成果物に council/summary.html が入る。外部の資源もスクリプトも使わない、完結したページ");
  ok(["app", "actions", "agent", "ringi", "audit", "tech", "files"].every(id => h.includes('<section id="' + id + '">') && h.includes('<a href="#' + id + '">')) && !h.includes('id="revision"') && !h.includes('id="evolution"'), "作ったもの・することの一覧・検査官の点検・稟議・検算・技法・ファイルの節と、目次がある (改訂や自己進化は、あるときだけ)");
  ok(/<div class="card ok"><span class="mut">検算<\/span><b>すべて一致<\/b>/.test(h) && /<div class="card warn"><span class="mut">社長の決裁<\/span><b>条件付き承認<\/b>/.test(h) && /<span class="mut">検査官の判定<\/span><b>監視を続ける<\/b>/.test(h) && (h.match(/<input type="checkbox"/g) || []).length === dM.company.actions.length && /BadaMostik は、対応が済んだかどうかを確かめていません/.test(h) && /新しい判断は加えていません/.test(h), "上に、検算・社長の決裁・検査官の判定を並べる。対応には済の欄があり、確かめていないことを書く");
  ok((h.match(/<tr>/g) || []).length > 28 + 10 && /<td>本部長<\/td>/.test(h) && /class="tag warn">条件付き承認</.test(h) && />一致</.test(h), "稟議の 28 役職と、検算の項目が、表に出る");
  ok(dM.certificate.files["council/summary.html"] && L.verifyKit(dM.files).ok && dM.audit.ok, "まとめのページも封印の対象になり、検算と封印が成り立つ");
  const evil = '<img src=x onerror=alert(1)>"&\'', hs = h.replace(/<style>[\s\S]*<\/style>/, "");
  const dX = L.deliverables(hold("メモ <b>太字</b> & \"引用\" のアプリを作りたい"), null, { checkScript }), hX = dX.files["council/summary.html"];
  ok(!/<b>太字<\/b>/.test(hX) && /&lt;b&gt;太字&lt;\/b&gt; &amp; &quot;引用&quot;/.test(hX), "要望に入っている記号は、文字として出す (HTML として働かせない)", (hX.match(/要望: [^<]{0,80}/) || [""])[0]);
  const dR = L.deliverables(mtM, null, { checkScript, adopt: ["division"] });
  ok(dR.files["council/summary.html"].includes('<section id="revision">') && /人数を 2 人から 3 人にする/.test(dR.files["council/summary.html"]) && /8\.2 週間・3 人/.test(dR.files["council/summary.html"]), "改訂案を採用したときは、まとめに「採用した改訂案」が出て、数値は改訂のあとのものになる");
  ok(L.deliverables(mtM, null, { checkScript, summary: false }).files["council/summary.html"] === undefined, "opts.summary = false で、まとめを作らないこともできる");
}

console.log("擬似量子の模擬 (状態ベクトル) と、グローバーの探索");
{
  const Q = L.quantum, near = (x, y, e) => Math.abs(x - y) < (e || 1e-9);
  const b = Q.make(2); Q.H(b, 0); Q.CNOT(b, 0, 1);
  ok(near(b.a[0], Math.SQRT1_2) && near(b.a[3], Math.SQRT1_2) && near(b.a[1], 0) && near(b.a[2], 0) && near(Q.norm(b), 1), "ベル状態: H と CNOT で (|00⟩ + |11⟩)/√2 になる");
  const z = Q.make(3); Q.X(z, 2); Q.H(z, 2); Q.Z(z, 2); Q.H(z, 2);
  ok(near(z.a[0], 1) && near(Q.norm(z), 1), "X・H・Z・H を掛けると |000⟩ に戻る (HZH = X)");
  let allOk = true, detail = [];
  for (const [n, marked] of [[2, [3]], [3, [5]], [4, [2, 9]], [6, [0]], [9, [7, 100, 311]], [10, [1023]], [12, [17]]]) { const g = Q.grover(n, marked); if (!(g.agree && near(g.norm, 1, 1e-9) && g.p > 0.9 && g.p > g.uniform)) allOk = false; detail.push(n + ":" + g.iterations + ":" + g.p.toFixed(4)); }
  ok(allOk && Q.grover(2, [1]).iterations === 1 && near(Q.grover(2, [1]).p, 1) && Q.grover(10, [5]).iterations === 25, "グローバーの探索: 量子ビット 2〜12 個で、模擬の確率が理論の値 sin²((2k+1)θ) と一致し、印の項目が 9 割以上で出る (N = 4 は 1 回で確実、N = 1024 は 25 回)", detail.join(" "));
  const none = Q.grover(5, []), half = Q.grover(3, [0, 1, 2, 3, 4, 5]), dup = Q.grover(4, [3, 3, 99, -1]);
  ok(none.M === 0 && none.iterations === 0 && none.p === 0 && half.iterations === 0 && near(half.p, 0.75) && dup.M === 1, "印が無ければ探索しない。印が多すぎて反復すると確率が下がるときは、反復しない。重なった番号や範囲の外の番号は数えない");
  let threw = 0; try { Q.make(15); } catch (e) { threw++; } try { Q.make(0); } catch (e) { threw++; } try { Q.CNOT(Q.make(2), 1, 1); } catch (e) { threw++; }
  ok(threw === 3, "量子ビットは 1〜14 個。範囲の外や、制御と標的が同じ CNOT は、例外にする");
  // Bada QuantOS の擬似量子カーネルとの突き合わせ
  const Fam = require("../src/family.js"), bell = Fam.quantos("qubit q0 q1\nH q0\nCNOT q0 q1\nstate");
  ok(/\|00⟩ 0\.707/.test(bell) && /\|11⟩ 0\.707/.test(bell) && !/\|01⟩/.test(bell) && /!! /.test(Fam.quantos("H q0")), "結合した Bada QuantOS の擬似量子カーネルが動く (ベル状態。宣言の無い量子ビットはエラー)", bell);
  let g2 = true; for (let t = 0; t < 4; t++) { const ka = Q.parseKernel(Fam.quantos(Q.grover2Program(t)), 2); if (!(near(Math.abs(ka[t]), 1, 1e-3) && [0, 1, 2, 3].every(i => i === t || near(ka[i], 0, 1e-3)))) g2 = false; }
  const kc = L.kernelCheck();
  ok(g2 && kc.ok && kc.checked === 12 && !kc.detail, "2 量子ビットのグローバーは、H・X・Z・CNOT だけのプログラムにして、Bada QuantOS のカーネルでも動かす (印 4 通りとも、印の番号が確実に出る)。重ね合わせ (1〜8 量子ビット) も、2 つの模擬で一致する", JSON.stringify(kc));
  // 目録の上での探索
  const qs = L.quantumSearch("反重力のアプリを作りたい", 5), txt = L.quantumText("反重力のアプリを作りたい");
  ok(qs.entries === L.catalog.items.length && qs.N >= qs.entries && qs.N < 2 * qs.entries && qs.M > 0 && qs.agree && qs.p > 0.9 && qs.p > qs.uniform * 5 && qs.iterations >= 1 && qs.top.length > 0 && qs.top[0].words.includes("反重力") && near(qs.top[0].p * qs.M, qs.p), "目録の探索: 言葉が重なる項目に印を付けて模擬すると、印の項目が出る確率が上がり、理論の値と一致する", JSON.stringify({ n: qs.n, M: qs.M, k: qs.iterations, p: qs.p, u: qs.uniform }));
  ok(/グローバーの算法の模擬/.test(txt) && /理論の値 sin²\(\(2k\+1\)θ\) = [\d.]+% と、一致/.test(txt) && /突き合わせ 12 件: すべて一致/.test(txt) && /本物の量子コンピューターの速さは出ません/.test(txt) && /目録 \d+ 件を全部見ています/.test(txt) && /印が無いので、探索はしません/.test(L.quantumText("xyzzy")), "探索の説明に、検算の結果と、模擬であること (速くはならない・印を付けるのは普通の照合) を書く", txt.slice(0, 300));
  const pq = L.plugins().filter(p => p.id === "quantum")[0], pa = L.plugins().filter(p => p.id === "agent")[0];
  ok(/\|11⟩ 0\.707/.test(pq.onCommand("qubit q0 q1; H q0; CNOT q0 q1; state")) && /グローバーの算法の模擬/.test(pq.onCommand("探す ゼータ")) && /突き合わせ 12 件: すべて一致/.test(pq.onCommand("")) && /グローバーの算法の模擬/.test(pa.onCommand("量子 ゼータ")), "/quantum <プログラム> でカーネルを動かし、/quantum 探す・/agent 量子 で目録を探索する");
  // 開示
  const dis = pa.onCommand("開示");
  ok(/^# 開示/.test(dis) && /超人工知能でも、シンギュラリティーでもありません/.test(dis) && /本文は持っていません/.test(dis) && /ふだんは、何も送りません/.test(dis) && /## していないこと/.test(dis) && /## 確かめていないこと/.test(dis) && /結合してあるアプリとエンジン 10 個/.test(dis) && /いま \d+ 件/.test(dis), "/agent 開示: 持っているもの・保存しているもの・外に送るもの・していないこと・確かめていないことを、すべて並べる", dis.slice(0, 200));
  const mtQ = hold("ゼータ関数の解析アプリを作りたい"), dQ = L.deliverables(mtQ, null, { checkScript }), dQ2 = L.deliverables(mtQ, null, { checkScript }), df = dQ.files["council/disclosure.md"];
  ok(/^# 開示/.test(df) && !/いま \d+ 件/.test(df) && /## この会議での擬似量子の探索/.test(df) && /グローバーの算法の模擬/.test(df) && dQ.certificate.agent.quantum_search.agree && dQ.certificate.agent.quantum_search.kernel.ok && dQ.certificate.files["council/disclosure.md"] && dQ.sha256 === dQ2.sha256 && L.verifyKit(dQ.files).ok && dQ.audit.ok, "成果物に council/disclosure.md (開示と、この会議での探索の結果) が入り、証明書にも記録される。同じ会議なら、同じ成果物になる");
  console.log("画像の読み取り (図形・周期グラフ → 言葉)");
  {
    const V = L.vision, D = V.draw, rd = n => V.analyze(V.sample(n)), txt = r => r.sentences.map(s => s.text).join(""), mk = f => { const c = V.canvas(320, 240); f(c); return V.analyze(c); };
    const st = rd("舞台"), sp = st.sentences[0].parts;
    ok(st.ok && st.kind === "shapes" && st.objects.length === 2 && txt(st) === "長い柱 1 本が、下から、円形の舞台を支えている。" && sp.subject === "柱" && sp.object === "舞台" && sp.omod === "円形の" && sp.predicate === "支えている" && sp.count === 1 && st.relations[0].predicate === "支える" && st.objects[0].stage && st.objects[1].long,
      "円形の舞台が、下の長い柱で支えられている絵: 1 つの塊を、楕円と柱に分けて、「支える」の関係にする (主語・目的語・述語を分けて持つ)", txt(st));
    const two = mk(c => { D.ellipse(c, 160, 40, 120, 22); D.rect(c, 80, 70, 92, 230); D.rect(c, 228, 70, 240, 230); }), one = mk(c => { D.ellipse(c, 160, 40, 120, 22); D.rect(c, 155, 66, 165, 230); }), legs = mk(c => { D.ellipse(c, 160, 40, 120, 22); D.rect(c, 80, 40, 92, 230); D.rect(c, 228, 40, 240, 230); });
    ok(two.relations.length === 2 && /円形の舞台を支えている/.test(txt(two)) && one.relations.length === 1 && txt(one) === "長い柱 1 本が、下から、円形の舞台を支えている。" && txt(legs) === "長い柱 2 本が、下から、円形の舞台を支えている。", "柱が離れて描かれていても、2 本でも、舞台を支える関係として読む", txt(two) + " | " + txt(one) + " | " + txt(legs));
    const dia = rd("菱形"), dio = rd("菱形の輪郭");
    ok(txt(dia) === "中央に、菱形の四角形が 1 つある。" && dia.objects[0].error < 0.05 && !dia.objects[0].hollow && txt(dio) === "中央に、輪郭だけの、菱形の四角形が 1 つある。" && dio.objects[0].hollow && /角が、上下左右に 4 つ/.test(dia.objects[0].basis) && dia.words.includes("四角形"), "菱形の四角形: 塗ってあっても、輪郭だけでも読む (行と列の幅が、直線で増えて減る)", txt(dia) + txt(dio));
    const names = [c => D.ellipse(c, 80, 60, 40, 40), c => D.ellipse(c, 160, 120, 90, 40), c => D.rect(c, 100, 60, 200, 160), c => D.rect(c, 60, 100, 260, 150), c => D.diamond(c, 250, 180, 40, 40), c => { for (let y = 0; y < 100; y++) D.rect(c, 160 - (y >> 1), 60 + y, 160 + (y >> 1), 60 + y); }, c => { for (let y = 0; y < 100; y++) D.rect(c, 160 - ((99 - y) >> 1), 60 + y, 160 + ((99 - y) >> 1), 60 + y); }].map(f => { const r = mk(f); return r.objects[0].name + "@" + r.objects[0].pos; }).join();
    ok(names === "円@左上,横に長い楕円@中央,正方形@中央,横に細長い長方形@中央,菱形の四角形@右下,三角形@中央,逆さの三角形@中央", "円・楕円・正方形・長方形・菱形・三角形を区別し、場所 (左上・中央・右下) を言う", names);
    const per = rd("周期"), w40 = mk(c => D.curve(c, x => 120 - 30 * Math.sin(2 * Math.PI * x / 40), 10, 310)), line = mk(c => D.curve(c, x => 30 + x / 2, 10, 310));
    ok(per.kind === "graph" && per.graph.T === 56 && Math.abs(per.graph.periods - 5) < 0.1 && Math.abs(per.graph.amp - 60) < 3 && !per.graph.erased.length && !per.graph.violations.length && per.graph.axes.x && per.graph.axes.y && /すべての部分が、周期の規則に、合っている/.test(txt(per)) && w40.graph.T === 40 && !w40.graph.axes.x && line.kind === "shapes",
      "周期グラフ: 軸を除いて周期を読む (56 画素・40 画素)。まっすぐな線は、グラフとみなさない", JSON.stringify(per.graph) + " " + (w40.graph && w40.graph.T) + " " + line.kind);
    const er = rd("消去"), e0 = er.graph.erased[0];
    ok(er.graph.T === 56 && er.graph.erased.length === 1 && e0.from === 150 && e0.to === 215 && e0.kind === "空白" && e0.restorable === 66 && !er.graph.violations.length && /周期グラフの一部が、線がなくなって、消されている。/.test(txt(er)) && /残っている部分が、周期の規則に、合っている/.test(txt(er)) && /消された理由.*画像からは分かりません/.test(er.note),
      "周期グラフが消されている絵: 消された区間 (x = 150〜215) を見つけ、残りが周期の規則に合うこと、消された列を規則から描き直せることを言う。消された理由は分からないと書く", JSON.stringify(er.graph.erased));
    const bl = rd("塗りつぶし"), vi = rd("違反"), v0 = vi.graph.violations[0];
    ok(bl.graph.erased.length === 1 && bl.graph.erased[0].kind === "塗りつぶし" && bl.graph.erased[0].from === 150 && bl.graph.erased[0].to === 215 && /塗りつぶされて、消されている/.test(txt(bl)) && vi.graph.T === 56 && vi.graph.violations.length === 1 && v0.from >= 148 && v0.to <= 202 && v0.columns > 40 && !vi.graph.erased.length && /周期の規則に、違反している/.test(txt(vi)) && !/合っている/.test(txt(vi)),
      "塗りつぶして消した区間と、周期の規則 y(x+T) = y(x) に合わない区間を、区別して見つける (外れた区間があっても、周期は 56 画素と読む)", JSON.stringify(bl.graph.erased) + JSON.stringify(vi.graph.violations));
    const s = V.sample("消去"), inv = { w: s.w, h: s.h, g: s.g.map(v => 255 - v) }, rgba = { width: s.w, height: s.h, data: new Uint8ClampedArray(s.w * s.h * 4) };
    for (let i = 0; i < s.g.length; i++) { rgba.data[4 * i] = s.g[i] ? 255 : 200; rgba.data[4 * i + 1] = s.g[i] ? 255 : 0; rgba.data[4 * i + 2] = s.g[i] ? 0 : 0; rgba.data[4 * i + 3] = 255; }
    ok(JSON.stringify(V.analyze(inv).graph) === JSON.stringify(er.graph) && JSON.stringify(V.analyze(rgba).graph) === JSON.stringify(er.graph), "黒地に白い線でも、色つき (黄色の地に赤い線・RGBA) でも、同じ読み取りになる");
    let seed = 7; const noise = { w: 120, h: 90, g: new Uint8Array(120 * 90).map(() => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 23) }, blank = V.analyze(V.canvas(64, 64)), ph = V.analyze(noise);
    ok(!blank.ok && /何も描かれていません/.test(blank.note) && !ph.ok && ph.kind === "photo" && /図として読めません/.test(ph.note) && /図として読めません/.test(V.text(ph)), "白紙と、線と地に分けられない画像 (写真のようなもの) は、読めないと言う", ph.note);
    const vt = L.visionText("消去"), vs = L.visionText("舞台"), pv = L.plugins().filter(p => p.id === "vision")[0], src = fs.readFileSync(path.join(__dirname, "..", "src", "vision.js"), "utf8");
    ok(/^見本「消去」/.test(vt) && /言葉の仕組み: 主語「一部」 ← 修飾「周期グラフの」／述語「消されている」/.test(vt) && /画像の根拠: x = 150〜215 の 66 列/.test(vt) && /目録 \(Bada・tuplenetwork \d+ 件\) で、読み取った言葉/.test(vt) && /物の名前を当てる画像認識ではありません/.test(vt) && /どこにも送らず、保存もしません/.test(vt) && /言葉の仕組み: 主語「柱」 ← 修飾「長い」 ← 数「1 本」／目的語「舞台」 ← 修飾「円形の」／述語「支えている」/.test(vs),
      "読み取りの文に、言葉の仕組み (主語・修飾・目的語・述語)・画像の根拠・目録で重なるもの・正直な範囲を添える", vt.slice(0, 500));
    ok(/\/vision 舞台/.test(pv.onCommand("")) && /読めないもの: 写真/.test(pv.onCommand("")) && /人工知能の画像認識ではありません/.test(pv.onCommand("")) && /菱形の四角形が 1 つある/.test(pv.onCommand("菱形")) && /という見本はありません/.test(pv.onCommand("ない絵")) && /画像の読み取り \(図形/.test(L.disclosure()) && /写真の理解や、物の名前を当てる画像認識/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|eval\(|new Function/.test(src),
      "/vision: 使い方・見本・読めないものを言う。開示にも載る。vision.js は、通信・保存・DOM・eval を使わない");
  }
  console.log("PenroseStudio と Yamaguchi Generator (bada_ruby の原本を移したもの)");
  {
    const P = L.penrose, Y = L.yamaguchi, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8")), same = (a, b) => JSON.stringify(a, (k, v) => typeof v === "number" ? +v.toFixed(9) : v) === JSON.stringify(b, (k, v) => typeof v === "number" ? +v.toFixed(9) : v);
    const badP = ref.pen.filter(p => { const e = P.compute(p.d, p.v); return !(e.einsum === p.einsum && same(e.result, p.result) && same(e.output, p.output) && same(e.notes, p.notes)); });
    ok(ref.pen.length === 10 && badP.length === 0 && same(P.compute("i-[A]-[B]-j", { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] }).result, [[19, 22], [43, 50]]), "PenroseStudio: 絵記号 10 通り (横の線・縦の線・3 階のテンソル・対称化・反対称化・∇・値なし) で、添字の式と計算結果が、Ruby の原本の出力と一致する", JSON.stringify(badP).slice(0, 400));
    const badG = ref.gen.filter(g => { const a = Y.analyze(g.t); return !(Math.abs(a.entropy - g.h) < 1e-12 && Math.abs(a.manifold_integral - g.m) < 1e-12 && a.tokens === g.n && Math.abs(a.invariant - g.xi) < 1e-12 && a.equation === g.eq && a.theory === g.th); });
    ok(ref.gen.length === 4 && badG.length === 0 && Y.EQUATIONS.length === 8 && Y.THEORIES.length === 5 && Math.abs(Y.gamma(5) - 24) < 1e-9 && Math.abs(Y.beta(2, 3) - 1 / 12) < 1e-12 && Y.entropy("") === 0, "Yamaguchi Generator: 文 4 つで、エントロピー H・多様体の積分 M・不変量 Ξ・選ばれる式と理論の文が、Ruby の原本の出力と一致する (雛形 13 個は、原本の generator.rb から取り出す)", JSON.stringify(badG).slice(0, 400));
    let msg = ""; try { P.compute("i-[A]-[B]-j", { A: [1, 2], B: [[1, 2], [3, 4]] }); } catch (e) { msg = e.message; } let msg2 = ""; try { P.compute("[A]-[B]", { A: [1, 2, 3], B: [1, 2] }); } catch (e) { msg2 = e.message; }
    ok(/value rank 1 != legs 2/.test(msg) && /dimension mismatch on index k1: 3 vs 2/.test(msg2), "階数や次元が合わない図式は、原本と同じ文で例外にする", msg + " | " + msg2);
    const dS = L.describe(L.visionRead("舞台")), dD = L.describe(L.visionRead("菱形")), dE = L.describe(L.visionRead("消去")), dV = L.describe(L.visionRead("違反")), dP = L.describe(L.visionRead("周期"));
    ok(dS.diagrams.length === 1 && dS.diagrams[0].drawing === "i-[A]-[B]-j" && dS.diagrams[0].legend.A === "長い柱" && dS.diagrams[0].legend.B === "円形の舞台" && dS.diagrams[0].link === "支えている" && dS.diagrams[0].einsum === "A_{i k1} B_{k1 j} → R_{i j}" && same(dS.diagrams[0].values.A, [[0.053, 0], [0, 0.629]]) && same(dS.diagrams[0].result, [[+(0.053 * 0.691).toFixed(6), 0], [0, +(0.629 * 0.213).toFixed(6)]]) && dS.text === "長い柱 1 本が、下から、円形の舞台を支えている。" && Math.abs(dS.yamaguchi.entropy - ref.gen[0].h) < 1e-12 && Math.abs(dS.yamaguchi.invariant - ref.gen[0].xi) < 1e-12,
      "舞台と柱の説明文: 名詞を箱に、述語「支えている」を線にした図式 i-[A]-[B]-j を計算し、文のエントロピーと不変量を出す (箱の値は、画像で測った外枠の割合)", JSON.stringify(dS.diagrams[0]));
    ok(dD.diagrams[0].drawing === "i-[A]-j" && dD.diagrams[0].legend.A === "菱形の四角形" && same(dD.diagrams[0].result, dD.diagrams[0].values.A) && dE.diagrams.length === 1 && dE.diagrams[0].legend.B === "消された一部" && dE.diagrams[0].values.B[1][1] === 1 && dV.diagrams[0].legend.B === "規則に違反している一部" && dP.diagrams[0].drawing === "i-[A]-j" && same(dP.diagrams[0].values.A[0][0], 0.175) && L.describe({ ok: false }) === null,
      "菱形・周期グラフ・消された区間・違反している区間の説明文も、図式にする (グラフの箱の値は、周期と振幅の割合)", JSON.stringify(dE.diagrams[0]));
    const vt2 = L.visionText("舞台"), pp = L.plugins().filter(p => p.id === "penrose")[0], py = L.plugins().filter(p => p.id === "yamaguchi")[0];
    ok(/説明文の解析 \(PenroseStudio と Yamaguchi Generator/.test(vt2) && /図式 1: i-\[A\]-\[B\]-j   \(A = 長い柱、B = 円形の舞台。箱を結ぶ線 = 「支えている」\)/.test(vt2) && /自動計算 \(線に沿った総和\): R = \[\[0\.036623,0\],\[0,0\.133977\]\]/.test(vt2) && /不変量 Ξ = β\(H\+1, M\+1\) \/ log\(N\+1\) = 0\.0548/.test(vt2) && /画像の意味を表す式ではありません/.test(vt2), "画像の読み取りの文に、説明文の解析 (図式・自動計算・エントロピー・選ばれた式) と、正直な範囲を添える", vt2.slice(-900));
    ok(/結果: \[\[19,22\],\[43,50\]\]/.test(pp.onCommand("i-[A]-[B]-j A=[[1,2],[3,4]] B=[[5,6],[7,8]]")) && /結果: 32/.test(pp.onCommand("[A]-[B] A=[1,2,3] B=[4,5,6]")) && /記号式だけ/.test(pp.onCommand("i-[A]-[B]-j")) && /計算できません: node A: value rank 1 != legs 2/.test(pp.onCommand("i-[A]-[B]-j A=[1,2] B=[[1,2],[3,4]]")) && /箱 \[X\] が見つかりません/.test(pp.onCommand("abc")) && /箱 A の値を読めません/.test(pp.onCommand("i-[A]-j A=[[1,2")) && /論文は、図式と数値を雛形に埋めたものです/.test(pp.onCommand("")) && /A_\{i k1\} B_\{j k1\}/.test(pp.onCommand("i-[A]; | ;[B]-j".replace("; | ;", ";   |;  "))),
      "/penrose: 絵記号と箱の値から計算する。値が無ければ式だけ。合わない図式は、理由を言う", pp.onCommand("i-[A];   |;  [B]-j"));
    ok(/H = 3\.585 ビット \(単位 12 個\)/.test(py.onCommand("ゼータ関数の零点を調べる")) && /文の意味を表す式ではありません/.test(py.onCommand("ゼータ関数の零点を調べる")) && /見本「消去」の説明文: 周期 56 画素のグラフが/.test(py.onCommand("消去")) && /B = 消された一部/.test(py.onCommand("消去")) && /\/yamaguchi 生成 \[種=N\] \[文\]/.test(py.onCommand("")) && /PenroseStudio の図式の計算/.test(L.disclosure()) && [P, Y].every(m => !/fetch|XMLHttpRequest|localStorage|document\./.test(fs.readFileSync(path.join(__dirname, "..", "src", m === P ? "penrose.js" : "yamaguchi.js"), "utf8"))),
      "/yamaguchi: 文か、見本の絵の説明文を解析する。開示にも載る。どちらの部品も、通信・保存・DOM を使わない");
  }
  console.log("PenroseStudio の論文・ソースコード・自動解答と、Yamaguchi Generator の文章の生成 (原本と同じ出力)");
  {
    const P = L.penrose, Y = L.yamaguchi, St = L.studio, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8")), nz = (a, b) => Math.abs(a - b) < 1e-10;
    const badR = ref.rng.filter(r => { const g = new Y.Random(r.seed); return JSON.stringify([[0, 1, 2].map(() => g.rand()), [...Array(6)].map(() => g.index(10)), [...Array(4)].map(() => g.index(3))]) !== JSON.stringify([r.f, r.s, r.s3]); });
    ok(ref.rng.length === 6 && badR.length === 0 && new Y.Random(1).rand() === 0.417022004702574 && new Y.Random(5).sample([]) === null && new Y.Random(5).index(1) === 0, "乱数: 種 6 通りで、実数と、配列から選ぶ番号が、Ruby の Random と同じ並びになる (メルセンヌ・ツイスター)", JSON.stringify(badR).slice(0, 300));
    const eq = (a, r) => a.text === r.text && nz(a.entropy, r.entropy) && a.temp === r.temp && nz(a.target, r.target) && nz(a.invariant, r.invariant) && nz(a.corrected, r.corrected) && nz(a.error, r.error);
    const badT = ref.text.filter(t => !eq(Y.text({ seed: t.seed, target: t.h, length: t.n }), t.r)), badC = ref.ctext.filter(t => !eq(Y.text({ seed: t.seed, corpus: ref.corpus, length: t.n, seedWord: t.word }), t.r));
    ok(ref.text.length === 6 && badT.length === 0 && !Y.text({ seed: 1 }).corpus && Y.POOL.length === 33 && Y.text({ seed: 1 }).text.split(" ").length === 24, "文章の生成 (文なし): 種・目標・長さ 6 通りで、生成した文・エントロピー・温度・不変量・訂正した値が、Ruby の原本と一致する", JSON.stringify(badT).slice(0, 300));
    ok(ref.ctext.length === 4 && badC.length === 0 && Y.text({ seed: 1, corpus: ref.corpus }).corpus && Y.knowledge(ref.corpus).sentences.length === ref.ctext[0].sentences && nz(Y.knowledge(ref.corpus).median, ref.ctext[0].median) && Y.text({ seed: 3, corpus: "あ" }).corpus === false, "文章の生成 (文あり): 文を段落と文に分け、2 つ続きの単位の表から、種 4 通りで、原本と同じ文を作る (文が短すぎれば、語彙から作る)", JSON.stringify(badC).slice(0, 300));
    const badM = ref.mil.filter(m => { const d = Y.decompose(m.t); return !(d.dominant === m.dominant && nz(d.question_invariant, m.xi) && nz(d.question_entropy, m.h) && d.decomposition.length === 7 && d.decomposition.every((x, i) => x.name === m.dec[i].name && nz(x.score, m.dec[i].score) && x.overlap === m.dec[i].overlap && x.theory === m.dec[i].theory)); });
    const badPl = ref.place.filter(p => { const q = Y.place(p.t); return !(q.geometry === p.geometry && q.curvature === p.curvature && nz(q.perelman_f, p.f) && nz(q.perelman_w, p.w) && nz(q.ricci_final, p.final) && q.ricci_collapsed === p.collapsed && nz(q.entropy_normalized, p.hn)); });
    ok(ref.mil.length === 4 && badM.length === 0 && Y.PROBLEMS.length === 7 && Y.decompose("ゼータ関数とリーマン予想の素数").dominant === "Riemann Hypothesis" && ref.place.length === 4 && badPl.length === 0 && Y.GEOMETRIES.length === 8 && nz(Y.correct([1, 2, 3, 100]).value, Y.correct([100, 3, 2, 1]).value) && Y.correct([]).samples === 0,
      "理論の分解 (ミレニアム問題 7 つ) と、サーストン・ペレルマン多様体への配置 (幾何 8 つ) が、文 4 つで、原本と一致する (表は、原本から取り出す)", JSON.stringify(badM).slice(0, 200) + JSON.stringify(badPl).slice(0, 200));
    const badS = []; ref.studio.forEach((s, k) => { const d = P.parse(s.d, s.v); [["paper", St.paper(d, { question: s.q })], ["code", St.code(d, s.d)], ["standalone", St.standalone(d)], ["ask", St.ask(d, s.q || "これは何を計算している？")]].forEach(([n, v]) => { if (v !== s[n]) badS.push(n + k); }); });
    ok(ref.studio.length === 6 && badS.length === 0, "PenroseStudio: 図式 6 通りで、論文・Ruby のプログラム・独立版の関数・自動解答の 24 個が、原本の出力と 1 文字ずつ同じになる (論文と独立版の雛形は、原本から取り出す)", badS.join());
    ok(St.inspect([[19, 22.5], ["A", 0]]) === '[[19, 22.5], ["A", 0]]' && St.inspect([1, 0.00001, 1e16], true) === "[1.0, 1.0e-05, 1.0e+16]" && [32, 1e-7, 123456789, 0.5, 1234.5678, 1e6].map(St.g6).join(" ") === "32 1e-07 1.23457e+08 0.5 1234.57 1e+06" && St.heredoc("x = <<~T\n    a \\\\(b\\\\) #{c[:d]}\n      e\n  T\n", "T").map(p => p.lit != null ? p.lit : "<" + p.expr + ">").join("") === "a \\(b\\) <c[:d]>\n  e\n",
      "Ruby の書き方 (inspect・%.6g・字下げを除く here 文書) を、同じ規則で再現する");
    const pp = L.plugins().filter(p => p.id === "penrose")[0], py = L.plugins().filter(p => p.id === "yamaguchi")[0], mm = "i-[A]-[B]-j A=[[1,2],[3,4]] B=[[5,6],[7,8]]";
    ok(pp.onCommand("論文 " + mm).indexOf(ref.studio[0].paper) === 0 && /新しい定理や証明は含みません/.test(pp.onCommand("論文 " + mm)) && pp.onCommand("コード " + mm).indexOf(ref.studio[0].code) === 0 && pp.onCommand("独立 " + mm) === ref.studio[0].standalone && /数値解: \[\[19\.0, 22\.0\], \[43\.0, 50\.0\]\]/.test(pp.onCommand("解答 " + mm)) && /\/penrose 論文/.test(pp.onCommand("")) && /箱 \[X\] が見つかりません/.test(pp.onCommand("論文 abc")),
      "/penrose 論文・コード・独立・解答: 絵記号と値から、原本と同じ論文とプログラムを出す (論文には、正直な範囲を添える)");
    const g1 = py.onCommand("生成"), g7 = py.onCommand("生成 種=7 " + ref.corpus.replace(/\n+/g, "")), dz = py.onCommand("分解 ゼータ関数とリーマン予想の素数"), pv = py.onCommand("論文 舞台"), vt3 = L.visionText("舞台");
    ok(g1.indexOf("生成した文: " + ref.text[0].r.text) === 0 && /材料: 枠組みの語彙 33 個/.test(g1) && /材料: 渡された文の、2 つ続きの単位/.test(g7) && /意味のある文になるとは限りません/.test(g7) && /1\. Riemann Hypothesis — 関連度 4\.267 \(重なる言葉 3 個\)/.test(dz) && /その問題を解いた、という意味ではありません/.test(dz) && /^# ペンローズ図式 R_\{i j\} の縮約と理論的分解/.test(pv) && /\[\[0\.036622999999999996, 0\.0\], \[0\.0, 0\.13397699999999998\]\]/.test(pv) && /新しい定理や証明は含みません/.test(pv),
      "/yamaguchi 生成・分解・論文: 文を作り、理論の分解を出し、見本の絵の説明文から論文を作る (どれも、正直な範囲を添える)", g7.slice(0, 300));
    ok(/生成した文 \(説明文の 2 字のつながりから。種 20・温度 [\d.]+・エントロピー [\d.]+\): /.test(vt3) && /理論の分解と配置: いちばん関連度が高いのは .+ \(関連度 [\d.]+・重なる言葉 0 個\)。サーストン・ペレルマン多様体では S\^2×E/.test(vt3) && L.describe(L.visionRead("舞台")).generated.text === L.describe(L.visionRead("舞台")).generated.text && /論文・ソースコード・自動解答・絵記号のパレットと、情報生成エンジン \(カスプの分岐ごとの文\)・文章の生成/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|eval\(|new Function|Math\.random/.test(fs.readFileSync(path.join(__dirname, "..", "src", "studio.js"), "utf8") + fs.readFileSync(path.join(__dirname, "..", "src", "yamaguchi.js"), "utf8").replace(/require\("fs"\)[^;]*;/g, "")),
      "画像の読み取りの文に、生成した文と、理論の分解・配置を添える (種が決まっているので、毎回同じ)。開示にも載る。通信・保存・DOM・Math.random を使わない");
  }
  console.log("情報生成エンジン (カタストロフィの分岐) と、絵記号のパレット (原本と同じ出力)");
  {
    const Y = L.yamaguchi, St = L.studio, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8")), nz = (a, b) => Math.abs(a - b) < 1e-10;
    const badC = ref.cat.filter(c => { const j = Y.catastrophe(c.t); return !(j.branch_count === c.count && j.on_bifurcation === c.on && nz(j.discriminant, c.disc) && nz(j.controls[0], c.controls[0]) && nz(j.controls[1], c.controls[1]) && j.branches.every((x, i) => x.index === c.branches[i].index && nz(x.x, c.branches[i].x) && nz(x.target_h, c.branches[i].target_h) && nz(x.weight, c.branches[i].weight))); });
    ok(ref.cat.length === 4 && badC.length === 0 && Y.cusp(-3, 0).branch_count === 3 && Y.cusp(-3, 0).stable_branches.length === 2 && nz(Y.cusp(-3, 0).branches[1].x, 0) && Y.cusp(1, 0).branch_count === 1 && Y.cusp(-3, 2).on_bifurcation && nz(Y.cusp(-3, 2).discriminant, 0),
      "カタストロフィの分岐: 文 4 つで、制御 (a, b)・判別式・安定な枝の位置・重み・目標のエントロピーが、原本と同じ。x³ − 3x = 0 は 3 つの解 (安定は 2 つ)、a > 0 は 1 つ、4a³ + 27b² = 0 は分岐点の上", badC.map(c => c.t).join());
    const badI = ref.info.filter(r => Y.infoRender(r.t, { seed: r.seed, corpus: r.corpus ? ref.corpus : null, length: r.n }) !== r.render || !nz(Y.info(r.t, { seed: r.seed, corpus: r.corpus ? ref.corpus : null, length: r.n }).catastrophe.stabilized_target, r.stab));
    const i1 = Y.info("ゼータ関数とリーマン予想の素数", { seed: 3 }), g1 = Y.text({ seed: 3, target: i1.branches[0].target_entropy, length: 16 });
    ok(ref.info.length === 12 && badI.length === 0 && i1.branches.length === 2 && i1.branches[0].text === g1.text && i1.branches[1].text !== Y.text({ seed: 3, target: i1.branches[1].target_entropy, length: 16 }).text && Y.infoRender("ゼータ", { seed: 5 }) === Y.infoRender("ゼータ", { seed: 5 }),
      "情報生成エンジン: 質問 4 つ × (種と知識の組み合わせ 3 通り) の 12 個で、表示が原本と 1 文字ずつ同じ。安定化した目標も同じ。乱数は、分岐をまたいで続く (2 つ目の分岐は、作り直した乱数の文と違う)", badI.map(r => r.t + r.seed).join());
    ok(St.palette() === ref.palette && St.GLYPHS.length === 13 && St.GLYPHS.map(g => g.key).join() === "tensor,wire,contraction,metric,cup,cap,delta,epsilon,nabla,partial,integral,symmetrize,antisymmetrize" && St.GLYPHS.every(g => g.glyph.length && g.token && g.name && g.math && g.meaning),
      "絵記号のパレット: 13 個の表と表示が、原本と 1 文字ずつ同じ (原本のファイルから取り出す)");
    const pp = L.plugins().filter(p => p.id === "penrose")[0], py = L.plugins().filter(p => p.id === "yamaguchi")[0], q = ref.info[0], oi = py.onCommand("情報 種=" + q.seed + " " + q.t), oc = py.onCommand("情報 種=2026 " + ref.info[1].t + " || " + ref.corpus);
    ok(oi.indexOf(q.render) === 0 && /質問の答えを探したり、考えたりは、していません/.test(oi) && /枠組みの語彙/.test(oi) && oc.indexOf(ref.info[1].render) === 0 && /渡された文章の、2 つ続きの単位/.test(oc) && pp.onCommand("パレット").indexOf(ref.palette) === 0 && /説明だけです/.test(pp.onCommand("パレット")) && /\/penrose パレット/.test(pp.onCommand("")) && /\/yamaguchi 情報 \[種=N\]/.test(py.onCommand("")) && /情報生成エンジン/.test(L.disclosure()) && L.VERSION === "2.34.0",
      "/yamaguchi 情報 と /penrose パレット: 原本と同じ出力に、正直な範囲を添える。知識の文章は || のあとに書く。開示にも載る", oi.slice(-200));
  }
  console.log("アプリの説明文を作る、擬似量子のプログラム (describe.bada)");
  {
    const d = L.appDescription(), src = fs.readFileSync(path.join(__dirname, "..", "src", "describe.bada"), "utf8"), q = L.plugins().filter(p => p.id === "quantum")[0], body = src.split("\n").filter(l => l.trim() && !/^#/.test(l));
    const gray = [...Array(16)].map((_, i) => "|" + (i ^ (i >> 1)).toString(2).padStart(4, "0") + "⟩");
    ok(d.ok && !d.error && d.sentences.length === 16 && d.sentences.map(s => s.ket).join() === gray.join() && d.check.visited === 16 && d.check.distinct === 16 && d.check.closed && d.check.superposed === 16 && d.check.amplitude === "0.250" && body.every(l => /^(qubit( q\d)+|[XH] q\d|state|print .+|let \w+ = .+)$/.test(l)) && body.filter(l => /^X /.test(l)).length === 16 && !/measure/.test(body.join("\n")) && !/^!! /m.test(d.output),
      "describe.bada: 擬似量子カーネルの言語 (qubit・X・H・state・let・print) だけで書いてある。実行すると、16 個の基底を、グレイ符号の順に 1 回ずつ通り、はじめに戻る。H を 4 回かけると、16 個が同じ振幅 0.250 で並ぶ。測定は使わない", JSON.stringify(d.check) + " " + (d.error || ""));
    const s = k => d.sentences.filter(x => x.ket === k)[0].text, nb = L.catalog.items.filter(x => x.repo === "Bada").length, na = L.catalog.items.length;
    ok(s("|0000⟩").indexOf("BadaMostik " + L.VERSION + " は、") === 0 && s("|0001⟩").indexOf("会議には、" + L.plugins().length + " 個の部品") === 0 && s("|0011⟩").indexOf("作れるアプリの型は 17 種類") === 0 && s("|0110⟩").indexOf("目録 " + na + " 件 (Bada " + nb + " 件・tuplenetwork " + (na - nb) + " 件)") > 0 && /パレットは 13 個/.test(s("|0101⟩")) && /式 8 個・理論の文 5 個/.test(s("|0100⟩")) && /ミレニアム問題 7 つと、8 つの幾何/.test(s("|1100⟩")) && /基底 16 個を、X ゲート 15 回/.test(s("|1111⟩")) && /超人工知能ではありません/.test(s("|1000⟩")) && !/\{\}/.test(d.text),
      "説明文の中の数は、カーネルが print で出した、実際の値 (版・部品の数・目録の件数・加算と乗算の結果)。穴 {} は残らない", d.text.slice(0, 200));
    const d2 = L.appDescription({ plugins: 99, bada: 1, tuple: 2 }), cmd = q.onCommand("説明"), ck = q.onCommand("説明 基底"), cp = q.onCommand("説明 プログラム");
    ok(/会議には、99 個の部品/.test(d2.text) && /目録 3 件 \(Bada 1 件・tuplenetwork 2 件\)/.test(d2.text) && L.appDescription().text === d.text && cmd.indexOf(d.sentences[0].text) > 0 && !/\|0000⟩ BadaMostik/.test(cmd) && /\|0000⟩ BadaMostik/.test(ck) && /→ 合っている/.test(cmd) && /カーネルが決めているのは、文を並べる順番と、文の中の数だけです/.test(cmd) && /超人工知能でもありません/.test(cmd) && cp.indexOf(src) === 0 && /let plugins = 17/.test(cp) && /\/quantum 説明/.test(q.onCommand("")) && /describe\.bada/.test(L.disclosure()),
      "数を変えて渡すと、文の数が変わる (足し算もカーネルがする)。同じ値なら、毎回同じ文。/quantum 説明・説明 基底・説明 プログラム で出せて、正直な範囲を添える。開示にも載る", cmd.slice(-300));
  }
  console.log("Bada 版の PenroseStudio (bada_ruby の .bada を、原本のまま実行する)");
  {
    const B = L.badalang, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8")), rb = path.join(__dirname, "..", "..", "bada_ruby", "bada"), eng = fs.readFileSync(path.join(rb, "lib", "engines.bada"), "utf8"), app = fs.readFileSync(path.join(rb, "app", "unknown_engine.bada"), "utf8");
    const badB = ref.bada.filter(b => { const r = L.badaRun(b.src); return !r.ok || r.out.join("\n") + "\n" !== b.out; });
    ok(ref.bada.length === 17 && badB.length === 0 && /return Penrose\.compute\(drawing\)/.test(eng) && /Engines\.penrose\("i-\[A\]-\[B\]-j"\)/.test(app),
      "Bada 言語のプログラム 17 本 (Engines.prove・Engines.deliberate を呼ぶ 1 本・原本の demo_penrose・絵記号 10 通り・多様体の量 4 通り・文法の確認 1 本) の出力が、原本の Ruby の処理系と 1 文字ずつ同じ", badB.map(b => b.src.slice(-60)).join(" | "));
    const d = L.badaRun('import "lib/core.bada"\nimport "lib/manifold.bada"\nimport "lib/engines.bada"\nprint Engines.penrose("i-[A]-[B]-j")');
    ok(d.ok && d.out.join() === "A_{i k1} B_{k1 j} → R_{i j}" && d.out[0] === L.penrose.evaluate(L.penrose.parse("i-[A]-[B]-j", {})).einsum && d.imported.join() === "lib/core.bada,lib/manifold.bada,lib/engines.bada" && d.libraries.join() === "Core,Mani,Engines" && d.unported.length === 0 && B.run("print 7 / 2\nprint 7.0 / 2\nprint 2.0").out.join() === "3,3.5,2" && B.stringify(new B.Fl(0.00001234)) === "1.234e-05",
      "Engines.penrose は、原本の engines.bada の関数が、BadaMostik の Penrose の計算を呼ぶ (import は 3 つ、ライブラリは Core・Mani・Engines)。整数と実数を区別する (7 / 2 = 3、7.0 / 2 = 3.5)");
    const e1 = L.badaRun("print x"), e2 = L.badaRun('import "ruby:Math as M"'), e3 = L.badaRun("while true\nend", { maxSteps: 1000 }), e4 = L.badaRun('print "a" + 1'), e5 = L.badaRun('import "lib/none.bada"'), e6 = L.badaRun("def f()\n  return 1"), e7 = L.badaRun("print Nope.f(1)");
    ok(!e1.ok && /未定義の名前 x/.test(e1.error) && !e2.ok && /外部の言語の import/.test(e2.error) && !e3.ok && /手順が多すぎます/.test(e3.error) && !e4.ok && /str\(…\) を使います/.test(e4.error) && !e5.ok && /見つかりません/.test(e5.error) && !e6.ok && /end が足りません/.test(e6.error) && !e7.ok && /未定義の部品 Nope/.test(e7.error),
      "誤りは、理由を言って止まる: 未定義の名前・外部の言語の import・終わらない繰り返し・数と文字列の足し算・無いファイル・end の不足・無い部品");
    const pp = L.plugins().filter(p => p.id === "penrose")[0], o0 = pp.onCommand("bada"), o1 = pp.onCommand("bada [A]-[B]"), o2 = pp.onCommand("bada i-[A];   |;  [B]-j"), os = pp.onCommand("bada ソース"), oa = pp.onCommand("bada アプリ"), oq = pp.onCommand("bada アプリ 種=7 ゼータ関数とリーマン予想の素数");
    ok(o0.indexOf(ref.bada[0].out.trim()) === 0 && /def demo_penrose\(\)/.test(o0) && o1.split("\n")[1] === "A_{k1} B_{k1} → R_{}" && o2.split("\n")[1] === "A_{i k1} B_{j k1} → R_{i j}" && os.indexOf(eng.trim()) > 0 && /def demo_penrose\(\)/.test(os) && /原本のまま読んで/.test(o0) && /添字の式までです/.test(o0)
      && oa.indexOf("================ Bada 未知事前エンジン ================") === 0 && /H \(シャノン\) = 4\.96982/.test(oa) && /量子右作用 \(Xi >- Xi\) = 1\.14475/.test(oa) && !/移していない/.test(oa) && oa.indexOf(L.prover.render("ガンマ関数における大域的部分積分多様体の未解決問題を想像して証明する", 5)) > 0 && oa.indexOf(L.prover.deliberateRender("ガンマ関数における大域的部分積分多様体の未解決問題を想像して証明する", { seed: 42 })) > 0 && /A_\{i k1\} B_\{k1 j\} → R_\{i j\}/.test(oa) && oq.indexOf(L.yamaguchi.infoRender("ゼータ関数とリーマン予想の素数", { seed: 7 })) > 0 && /\/penrose bada \[絵記号\]/.test(pp.onCommand("")) && /Bada 版の PenroseStudio/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|eval\(|new Function|Math\.random/.test(fs.readFileSync(path.join(__dirname, "..", "src", "badalang.js"), "utf8")),
      "/penrose bada: 原本の demo_penrose・好きな絵記号・原本のソース・アプリ本体 (多様体の量・証明・大脳基底核の部分は、原本と同じ) を出す。開示にも載る。処理系は、通信・保存・DOM・eval・乱数を使わない", oa.slice(-300));
  }
  console.log("未知事前エンジン Prover と、大脳基底核 Basal (bada_ruby の原本と比べる)");
  {
    const P = L.prover, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8"));
    const badP = ref.prover.filter(r => { const cs = P.imagine(r.q); return P.render(r.q) !== r.render || P.render(r.q, 3) !== r.render3 || cs.some((c, i) => P.paper(c) !== r.papers[i] || c.latex !== r.latex[i] || c.kind !== r.kinds[i]); });
    ok(ref.prover.length === 10 && badP.length === 0, "質問 10 通りで、命題の想像・判定の出力 (5 つ・3 つ)・命題ごとの論文 50 本・LaTeX が、原本と 1 文字ずつ同じ", badP.map(r => r.q).join(" | "));
    const badB = ref.basal.filter(r => { const d = P.deliberate(r.q, { seed: r.seed }); return P.deliberateRender(r.q, { seed: r.seed }) !== r.render || P.deliberateRender(r.q, { seed: r.seed, count: 3 }) !== r.render3 || d.circuit.level !== r.level || d.order.map(x => x.conjecture.title).join() !== r.titles.join(); });
    const badS = ref.bselect.filter(r => { const c = new P.Circuit(r.s.length, { gate: "argmax" }), i = c.select(r.s); return JSON.stringify([i, c.last.thalamus, c.last.gpi, c.last.gpe, c.last.d1, c.last.d2, c.last.stn, c.last.cortex, c.diffuse(r.s)]) !== JSON.stringify([r.i, r.last.thalamus, r.last.gpi, r.last.gpe, r.last.d1, r.last.d2, r.last.stn, r.last.cortex, r.diffuse]) || P.select(r.s) !== r.i; });
    ok(ref.basal.length === 30 && badB.length === 0 && ref.bselect.length === 5 && badS.length === 0 && new Set(ref.basal.map(r => r.titles.join())).size > 3,
      "大脳基底核: 質問 10 通り × 種 3 通りで、選んだ順・出力・ドーパミンの水準が、原本と同じ。回路の中の値 (皮質・D1・D2・視床下核・淡蒼球・視床) も、5 通りの入力で、原本と同じ", badB.length + " / " + badS.length);
    const f = P.poly.make([2, 3, 1]), cf = P.closedForm(f), sum = n => { let s = 0; for (let k = 1; k <= n; k++) s += k * k + 3 * k + 2; return s; };
    const t1 = P.proveIdentity(f, cf.c), t2 = P.proveIdentity(f, P.poly.add(cf.c, P.poly.make([1]))), d1 = P.proveDivisibility(P.poly.make([0, -1, 0, 1]), 6), d2 = P.proveDivisibility(P.poly.make([0, -1, 0, 1]), 4), d3 = P.proveDivisibility(P.poly.make([P.Q(1, 2), 1]), 3), e1 = P.empirical([1, 2, 3], "x", x => x < 3), e2 = P.empirical([1, 2, 3], "x", x => x < 9);
    ok(cf.verified && P.poly.text(cf.c) === "1/3n^3 + 2n^2 + 11/3n" && [1, 2, 7, 30].every(n => { const v = P.poly.value(cf.c, n); return v.d === 1 && v.n === sum(n); }) && t1.status === "proved" && t2.status === "disproved" && t2.counterexample.n === 1 && d1.status === "proved" && d2.status === "disproved" && d2.counterexample.n === 2 && d2.counterexample.value === 6 && d3.status === "open" && e1.status === "disproved" && e1.counterexample.x === 3 && e2.status === "open" && e2.evidence.checked === 3,
      "判定は正しい: Σ(k²+3k+2) = n³/3 + 2n² + 11n/3 (分数で正確に。n = 1, 2, 7, 30 で、足し算と同じ)。違う右辺は反例つきで反証。6 | n³−n は証明、4 | n³−n は反例 n = 2。調べただけのものは、反例が無くても「未解決」で、証明と言わない");
    const dd = P.deliberate("素数は無限にある"), ids = dd.order.map(e => e.index).sort().join(), c2 = new P.Circuit(3, { gate: "boltzmann", seed: 5 }), w0 = c2.weights().go.join(); const i2 = c2.select([0.2, 0.9, 0.4]); c2.reward(1); const w1 = c2.weights();
    ok(ids === "0,1,2,3,4" && dd.order.length === 5 && dd.order.every(e => e.reward === (e.proof.status === "proved" ? 1 : e.proof.status === "disproved" ? 0.5 : -0.2)) && P.deliberateRender("素数は無限にある", { seed: 3 }) === P.deliberateRender("素数は無限にある", { seed: 3 }) && w0 === "1,1,1" && w1.go[i2] > 1 && w1.nogo[i2] < 1 && Math.abs(c2.last.p.reduce((a, b) => a + b, 0) - 1) < 1e-12 && P.select([0.2, 0.9, 0.4]) === 1 && P.imagine("Bada", 3).length === 3 && P.imagine("Bada", 0).length === 0,
      "回路は、5 つの命題を 1 回ずつ選ぶ。同じ種なら同じ順。報酬を受けると、選んだ命題の Go の重みが増え、NoGo の重みが減る。選ぶ確率の合計は 1");
    const yp = L.plugins().filter(p => p.id === "yamaguchi")[0], o1 = yp.onCommand("証明 素数は無限にある"), o2 = yp.onCommand("証明 数=2 素数は無限にある"), o3 = yp.onCommand("基底核 素数は無限にある"), o4 = yp.onCommand("基底核 種=7 素数は無限にある"), o5 = yp.onCommand("証明論文 3 素数は無限にある"), src = fs.readFileSync(path.join(__dirname, "..", "src", "prover.js"), "utf8");
    ok(o1.indexOf(P.render("素数は無限にある")) === 0 && /本物の未解決問題を解くものでもありません/.test(o1) && /証明ではありません/.test(o1) && o2.indexOf(P.render("素数は無限にある", 2)) === 0 && !/命題3/.test(o2) && o3.indexOf(P.deliberateRender("素数は無限にある", { seed: 42 })) === 0 && /顕著さ/.test(o3) && /本物の脳の再現ではありません/.test(o3) && o4.indexOf(P.deliberateRender("素数は無限にある", { seed: 7 })) === 0 && o5.indexOf("# 定理 (Theorem): 想像した整除性（フェルマーの小定理型）") === 0 && /命題 3 \/ 5 の論文/.test(o5)
      && /\/yamaguchi 証明 \[数=N\]/.test(yp.onCommand("")) && /\/yamaguchi 基底核/.test(yp.onCommand("")) && /未知事前エンジン Prover と、大脳基底核の回路 Basal/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|eval\(|new Function|Math\.random/.test(src),
      "/yamaguchi 証明・証明論文・基底核 が動き、限界 (型どおりの命題・本物の未解決問題は解かない・脳の再現ではない) を言う。開示にも載る。通信・保存・DOM・eval・Math.random を使わない", o5.slice(0, 200));
  }
  console.log("BasalGangliaSampler (大脳基底核の回路で、語を選ぶ)");
  {
    const P = L.prover, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "ruby-ref.json"), "utf8"));
    const bad = ref.sampler.filter(r => { const s = new P.Sampler({ k: r.k, t0: r.t0, seed: r.seed }); return r.picks.map(() => s.pick(r.l)).join() !== r.picks.join(); });
    ok(ref.sampler.length === 30 && bad.length === 0 && ref.sampler.some(r => r.l.length === 70 && r.k === 64), "点数の並び 6 通り × 設定 5 通り (k = 3, 5, 8, 64。種 5 つ) で、40 回ずつ選んだ語が、原本と全部同じ (70 個の点数・64 チャンネルも)", bad.map(r => r.l.length + "/" + r.k + "/" + r.seed).join(" "));
    const s = new P.Sampler({ k: 5, seed: 3 }), lg = [0.1, 5.0, 0.2, 0.3, 0.4, -1.0, 0.0], picks = Array.from({ length: 40 }, () => s.pick(lg)), tally = {}; picks.forEach(i => { tally[i] = (tally[i] || 0) + 1; });
    const t1 = new P.Sampler({ k: 5, seed: 3 }); t1.pick(lg); const T1 = t1.last.temperature; for (let i = 0; i < 30; i++) t1.pick(lg); let threw = ""; try { t1.pick([1, 2]); } catch (e) { threw = e.message; }
    ok(Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0] === "1" && picks.every(i => i >= 0 && i < 5 && lg[i] >= 0.1) && t1.last.temperature < T1 && Math.abs(T1 - 0.8 / Math.log(1 + Math.E)) < 1e-12 && Math.abs(t1.last.p.reduce((a, b) => a + b, 0) - 1) < 1e-12 && /チャンネル/.test(threw) && new P.Sampler({}).pick([1]) === 0,
      "いちばん点数の高い語を、いちばん多く選ぶ。選ぶのは上位 k 個の中だけ。選ぶたびに温度が下がる。点数の数を途中で減らすと、理由を言って止まる");
    const corpus = "長い柱 1 本が、下から、円形の舞台を支えている。中央に、菱形の四角形が 1 つある。", g1 = P.samplerText(corpus, { seed: 7 }), g2 = P.samplerText(corpus, { seed: 7 }), g3 = P.samplerText(corpus, { seed: 8, length: 30 }), vocab = new Set(L.yamaguchi.tokenize(corpus));
    ok(g1.text === g2.text && g1.tokens.length === 16 && g3.tokens.length === 30 && g1.text !== g3.text.slice(0, g1.text.length) && g1.tokens.every(t => vocab.has(t)) && g1.vocab === vocab.size && g1.steps.every(x => x.rank >= 1 && x.rank <= 8) && P.samplerText("あ", {}).error && Math.abs(g1.entropy - L.yamaguchi.shannon(g1.tokens)) < 1e-12,
      "文章の続き方を数えて作った点数から、回路で文を作る: 同じ種なら同じ文。語は、もとの文章のものだけ。語が 1 種類なら、理由を言う");
    const yp = L.plugins().filter(p => p.id === "yamaguchi")[0], o1 = yp.onCommand("語選び 種=7 k=5 回=40 0.1 5.0 0.2 0.3 0.4"), o2 = yp.onCommand("語生成 種=7 " + corpus), r7 = ref.sampler.filter(r => r.l.length === 5 && r.k === 5 && r.seed === 7)[0];
    ok(o1.indexOf("回): " + r7.picks.join(" ")) > 0 && /本物の脳の再現ではありません/.test(o1) && o2.indexOf(g1.text) === 0 && /数えるだけの模型です/.test(o2) && /神経学習/.test(o2) && /点数 \(数の並び\) を書いてください/.test(yp.onCommand("語選び あ")) && /\/yamaguchi 語選び/.test(yp.onCommand("")) && /BasalGangliaSampler は、この回路で語を選ぶ/.test(L.disclosure()),
      "/yamaguchi 語選び が、原本と同じ番号を出す。/yamaguchi 語生成 が動き、数えるだけの模型であることと、ニューラルネットワークの使い方を言う。開示にも載る", o1.slice(0, 300));
  }
  console.log("Bada::NN (小さなニューラルネットワーク。原本の Ruby と比べる)");
  {
    const NN = L.nn, Y = L.yamaguchi, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "nn-ref.json"), "utf8")), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const md = (a, b) => { let d = 0; const f = (x, y) => Array.isArray(x) ? x.forEach((v, i) => f(v, y[i])) : (d = Math.max(d, Math.abs(x - y))); f(a, b); return d; };
    const badSort = ref.sort.filter(([k, o]) => !eq(NN.sortBy(k.map((_, i) => i), i => k[i]), o)), badFmt = ref.fmt.filter(f => NN.fx(f[0], 4) !== f[1] || NN.fx(f[0], 2) !== f[2] || NN.fx(f[0], 3) !== f[3]);
    ok(ref.sort.length === 162 && badSort.length === 0 && ref.shuffle.every(s => eq(NN.shuffle([...Array(s.n).keys()], new Y.Random(s.seed)), s.order)) && ref.fmt.length === 24 && badFmt.length === 0 && NN.fx(2.675, 2) === "2.68" && NN.fx(8.345, 2) === "8.34" && NN.fx(0.03125, 4) === "0.0312" && NN.fx(Infinity, 2) === "Inf",
      "Ruby と同じ並べ方・丸め方: sort_by の同点の順 (162 通り。700 個の並びも)・shuffle の順・format(\"%.2f\") の丸め (2.675 → 2.68、8.345 → 8.34 のような、Ruby 独特のものも)", badSort.length + " / " + JSON.stringify(badFmt.slice(0, 3)));
    const sm = ref.small, m = NN.mlpLm({ vocab: 7, dim: 3, context: 2, hidden: 4, seed: 9 }), loss = new NN.CrossEntropySoftmax(), init = eq(m.params().map(p => p.data), sm.init), l1 = loss.forward(m.forward([1, 4]), 3); m.zeroGrad(); m.backward(loss.backward());
    const ets = new NN.EntropyTargetSampler({ targetH: 1.5, seed: 4 }), lg = [0.3, -1.2, 2.5, 0.0, 1.1, -0.4, 0.9], temps = [0.5, 1.0, 1.5, 2.0, 2.5].map(h => ets.temperatureFor(lg, h));
    ok(init && l1 === sm.loss && md(m.params().map(p => p.grad), sm.grads) < 1e-15 && md(temps, sm.temps) < 1e-12 && temps.every((t, i) => i === 0 || t > temps[i - 1]) && eq(sm.picks.map(() => ets.pick(lg)), sm.picks)
      && sm.correct.every(c => { const x = NN.correct(c[0]); return x.value === c[1] && Math.abs(x.residual - c[2]) < 1e-15; }) && sm.certify.every(c => { const x = NN.certify(c[0]); return Math.abs(x.certified - c[1]) < 1e-15 && x.conserved === c[2]; }),
      "重みの初めの値と損失が、原本と 1 ビットも違わない。勾配は 1e-15 まで同じ。エントロピー目標の温度 (目標が高いほど、温度が高い) と、選んだ 30 語、誤りの訂正と不変量の認証も同じ");
    // 数値微分で、誤差逆伝播を確かめる (原本の test_linear_gradient_check と同じ考え)
    const gm = NN.mlpLm({ vocab: 6, dim: 3, context: 2, hidden: 5, seed: 1 }), gl = new NN.CrossEntropySoftmax(), f0 = () => gl.forward(gm.forward([2, 5]), 4); f0(); gm.zeroGrad(); gm.backward(gl.backward()); let gerr = 0, gn = 0;
    gm.params().forEach(p => { const two = Array.isArray(p.data[0]), rows = two ? p.data : [p.data], grows = two ? p.grad : [p.grad]; rows.forEach((row, i) => row.forEach((v, j) => { if ((i * 7 + j) % 3) return; row[j] = v + 1e-5; const a = f0(); row[j] = v - 1e-5; const b = f0(); row[j] = v; gerr = Math.max(gerr, Math.abs((a - b) / 2e-5 - grows[i][j])); gn++; })); });
    const pat = [], pv = [1, 2, 3, 4]; for (let i = 0; i < 40; i++) pat.push([[pv[i % 4], pv[(i + 1) % 4]], pv[(i + 2) % 4]]);
    const om = NN.mlpLm({ vocab: 6, dim: 4, context: 2, hidden: 8, seed: 3 }), ot = new NN.Trainer(om, { optimizer: new NN.Adam({ lr: 0.05 }), seed: 1 }), first = ot.epoch(pat); let last = first; for (let i = 0; i < 15; i++) last = ot.epoch(pat);
    const sg = NN.mlpLm({ vocab: 6, dim: 4, context: 2, hidden: 8, seed: 3, activation: "relu" }), st = new NN.Trainer(sg, { seed: 1 }), s1 = st.epoch(pat); let s2 = s1; for (let i = 0; i < 15; i++) s2 = st.epoch(pat);
    ok(gerr < 1e-6 && gn >= 30 && last < first * 0.1 && last < 0.05 && new NN.GreedySampler().pick(om.forward([1, 2])) === 3 && new NN.GreedySampler().pick(om.forward([4, 1])) === 2 && s2 < s1 && Math.abs(NN.softmax([1, 2, 3, 4]).reduce((a, b) => a + b, 0) - 1) < 1e-12 && eq(NN.matvec([[1, 2], [3, 4]], [1, 1]), [3, 7]) && eq(NN.matvecT([[1, 2], [3, 4]], [1, 1]), [4, 6]),
      "誤差逆伝播が、数値微分と合う (重み " + gn + " 個で確かめた)。繰り返しの並び 1 2 3 4 を覚えて、次の語を当てる (Adam)。SGD と ReLU でも、損失が下がる", gerr + " " + first + " " + last + " " + s1 + " " + s2);
    const mixText = fs.readFileSync(path.join(__dirname, "..", "..", "bada_ruby", "corpus", "beta_global_manifold.txt"), "utf8").slice(0, 1500), rows = ref.chat.map(c => {
      const chat = new NN.Chat({ seed: c.seed }).learn(c.text == null ? mixText : c.text), info = chat.train({ epochs: c.epochs, lr: c.lr, optimizer: c.optimizer }), g = o => new NN.NeuralGenerator(chat.model, chat.vocab, 2).generate(Object.assign({ prompt: c.asks[0][0], length: 12 }, o)).text;
      return { c, chat, vocab: eq(chat.vocab.idToToken, c.vocab), samples: info.samples === c.samples, log: eq(info.log, c.log), wd: md(chat.model.params()[2].data, c.w2), ld: md(chat.model.forward([0, 0]), c.logits), greedy: g({}) === c.greedy, topk: g({ sampler: new NN.TopKSampler({ k: 5, temp: 0.9, seed: 5 }) }) === c.topk, temp: g({ sampler: new NN.TemperatureSampler({ temp: 0.7, seed: 5 }) }) === c.temp, asks: c.asks.map(([q, a]) => chat.ask(q, { length: 16 }) === a), ak: chat.akashic.length === c.akashic };
    });
    ok(rows.length === 4 && rows.every(r => r.vocab && r.samples && r.log) && rows.some(r => r.c.vocab.length > 100) && rows.some(r => r.c.optimizer === "sgd"), "文章 3 種類 (日本語・英語・原本の資料の初め 1,500 字) × 設定 4 通りで、語彙の並びと、世代ごとの損失の表示が、原本と同じ", rows.map(r => [r.vocab, r.samples, r.log].join()).join(" "));
    ok(rows.every(r => r.greedy && r.topk && r.temp && r.ak && r.asks.every(Boolean)) && rows.reduce((n, r) => n + r.asks.length, 0) === 11 && rows.every(r => r.wd < 1e-9 && r.ld < 1e-8),
      "同じ 4 通りで、学習のあとの文 (貪欲・top-k・温度) と、質問 11 個への応答の全文 (検索・生成・分岐・理論の分解) が、原本と 1 文字ずつ同じ。重みのずれは 1e-9 より小さい", rows.map(r => [r.greedy, r.topk, r.temp, r.asks.join("/"), r.wd.toExponential(1)].join()).join(" "));
    // 原本が保存した model.json の形を読み込む。書き出して読み込み直す
    const c0 = ref.chat[0], ld = NN.Chat.load(JSON.parse(JSON.stringify(c0.memento)), { seed: c0.seed }).learn(c0.text), back = NN.Chat.load(JSON.parse(JSON.stringify(rows[0].chat.save())));
    let e1 = "", e2 = "", e3 = ""; try { NN.Chat.load({}); } catch (e) { e1 = e.message; } try { const bad = JSON.parse(JSON.stringify(c0.memento)); bad.model.weights[1].pop(); NN.Chat.load(bad); } catch (e) { e2 = e.message; } try { new NN.Chat().ask("a"); } catch (e) { e3 = e.message; }
    ok(eq(ld.vocab.idToToken, c0.vocab) && md(ld.model.forward([0, 0]), c0.logits) < 1e-12 && c0.asks.every(([q, a]) => ld.ask(q, { length: 16 }) === a) && eq(back.model.forward([3, 4]), rows[0].chat.model.forward([3, 4])) && eq(Object.keys(rows[0].chat.save()), ["vocab", "config", "model"]) && /vocab・config・model/.test(e1) && /大きさ/.test(e2) && /train/.test(e3),
      "原本 (Ruby) が学習して保存した model.json の形を読み込むと、質問 4 個への応答が、原本と同じ。書き出して読み込み直すと、同じ出力。形の合わないモデルは、理由を言って断る", e1 + " | " + e2);
    const kb = new NN.Knowledge().ingest("The method shows a result.　全角の空白。\r\n\r\nSecond paragraph! Third? 終わり。"), ue = new NN.UnknownEngineSampler(new NN.GreedySampler(), { vocab: rows[0].chat.vocab, xiTarget: 0.05 });
    ok(eq(kb.sentences.map(s => s.text), ["The method shows a result.", "　全角の空白。", "Second paragraph!", "Third?", "終わり。"]) && eq(kb.sentences.map(s => s.para), [0, 0, 1, 1, 1]) && /関連する記述/.test(NN.qaAnswer(kb, "method")) && /見つかりませんでした/.test(NN.qaAnswer(kb, "zzz")) && /低エントロピー文/.test(NN.qaAnswer(kb, "低エントロピー")) && /H=2\.000 に近い文/.test(NN.qaAnswer(kb, "H=2"))
      && ue.pick([0, 5, 1], {}) === 1 && typeof ue.pick(rows[0].chat.model.forward([0, 0]), { generated: ["柱", "は"], targetH: 2 }) === "number" && NN.LIMITS.length === 4 && /大きな言語モデルではありません/.test(NN.LIMITS[0]) && /最後の 1 ビット/.test(NN.LIMITS[1]) && /未知のことを知る仕組みではありません/.test(NN.LIMITS[2]),
      "文章を段落と文に分けて覚え (原本と同じく、全角の空白は削らない)、質問の種類 (言葉・エントロピー・不変量) で検索する。「未知エンジン」は、ほかの選び方を包んで動く。限界の説明が入っている");
    const yp = L.plugins().filter(p => p.id === "yamaguchi")[0], n0 = L.nnChat() ? "" : yp.onCommand("神経 柱"), o1 = yp.onCommand("神経学習 種=42 " + c0.text), o2 = yp.onCommand("神経 長さ=16 " + c0.asks[0][0]), o3 = yp.onCommand("神経保存"), o4 = yp.onCommand("神経読込 " + JSON.stringify(L.nnChat().save())), o5 = yp.onCommand("神経 長さ=16 " + c0.asks[0][0]), src = fs.readFileSync(path.join(__dirname, "..", "src", "nn.js"), "utf8");
    ok((n0 === "" || /まだ学習していません/.test(n0)) && c0.log.every(l => o1.indexOf(l) > 0) && /語彙 45 種類/.test(o1) && /意味を理解して答えることは、できません/.test(o1) && o2.indexOf(c0.asks[0][1]) === 0 && /Ω::DATABASE に 2 件記録/.test(o2) && /bada-nn-model\.json/.test(o3) && /モデルを読み込みました \(語彙 45 種類/.test(o4) && o5.indexOf(c0.asks[0][1].split("\n")[0]) === 0 && /該当する記述が見つかりませんでした/.test(o5)
      && /読み込めません/.test(yp.onCommand("神経読込 {")) && /学習できません/.test(yp.onCommand("神経学習 ！！")) && /\/yamaguchi 神経学習/.test(yp.onCommand("")) && /小さなニューラルネットワーク Bada::NN/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|eval\(|new Function|Math\.random/.test(src),
      "/yamaguchi 神経学習 が、原本と同じ損失の表示を出す。神経 <質問> の応答が、原本と同じ。神経保存・神経読込 が動く。限界を言い、開示にも載る。通信・保存・DOM・eval・Math.random を使わない", o1.slice(0, 300));
  }
  console.log("BadaClaude 拡張 (BadaClaude の答えを、Bada::NN が覚える)");
  {
    const cp = L.plugins().filter(p => p.id === "claude")[0], q = "ゼータ関数とベータ関数の関係は?", plain = L.askClaude(q).text, x1 = cp.onCommand("拡張 " + q), n1 = L.claudeNN().texts.length, x1b = (() => { const c = new L.nn.Chat({ seed: 42 }); L.claudeNN().texts.forEach(t => c.learn(t)); c.train({ epochs: 8, maxSamples: 4000 }); return c.reply(q, { length: 24 }).generated.text; })(), x2 = cp.onCommand("拡張 エントロピーとは"), asi = cp.onCommand("超人工知能");
    const gen = x1.split("【Bada::NN が、BadaClaude の答え 1 個を覚えて作った文】\n")[1].split("\n")[0], vocab = new Set(L.yamaguchi.tokenize(plain).concat(["<unk>", "<bos>"]));
    ok(x1.indexOf("【BadaClaude の答え】\n" + plain) === 0 && gen === x1b && gen.split(" ").length === 24 && gen.split(" ").every(t => vocab.has(t)) && /損失 \d+\.\d{4} → \d+\.\d{4}/.test(x1) && n1 === 1 && L.claudeNN().texts.length === 2 && /答え 2 個を覚えて/.test(x2)
      && [x1, x2, asi].every(o => /これは、本物の超人工知能ではありません。本物の超人工知能を作る方法は、だれにも分かっておらず/.test(o)) && /できないこと:/.test(asi) && /未来を予測すること/.test(asi) && /\/claude 拡張 <質問>/.test(cp.onCommand("")) && /BadaClaude 拡張 \(\/claude 拡張。[^"]*本物の超人工知能ではない/.test(L.disclosure()),
      "/claude 拡張 <質問>: BadaClaude の答えを、そのまま出し、Bada::NN がその答えを覚えて、覚えた語だけで文を作る (同じ手順なら同じ文)。質問を重ねると、覚える答えが増える。どの出力も、本物の超人工知能ではないことを言う。開示にも載る", x1.slice(-500));
  }
  console.log("Bada 言語の全部の文法 (Bada::Lang) と OmegaChat (原本の Ruby と比べる)");
  {
    const G = L.lang, NN = L.nn, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "lang-ref.json"), "utf8")), key = a => a.file.replace(/^app\/|\.bada$/g, "");
    const badS = ref.snippets.filter(s => { const r = G.run(s.src, { seed: 42 }); return !(r.text === s.text && !!r.error === !!s.error); });
    ok(ref.snippets.length === 132 && badS.length === 0 && ref.snippets.filter(s => s.error).length === 16,
      "小さなプログラム 132 個 (整数と実数の割り算・%.6g の表示・配列・範囲・辞書・loop・無名関数・閉包・指令オブジェクト <- -< >-・library・丸め・組み込み・版の台帳・エラー 16 個) の出力が、原本と同じ", badS.map(s => s.src).slice(0, 3).join(" / "));
    const runs = Object.fromEntries(G.APPS.map(a => [key(a), G.runApp(a.id, { seed: 42 })])), sorted = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])), same = k => runs[k].ok && runs[k].text === ref.apps[k].text && sorted(runs[k].files) === sorted(ref.apps[k].files);
    const exact = ["directive", "syntax", "genai_fpga", "self_evolve", "llm_versions", "multigpt", "native_engine", "unknown_engine", "directive_foreign"], badA = exact.filter(k => !same(k));
    ok(G.APPS.length === 11 && Object.keys(ref.apps).length === 11 && badA.length === 0 && Object.keys(ref.apps.genai_fpga.files).length === 8 && Object.keys(ref.apps.self_evolve.files).length === 10 && ref.apps.multigpt.text.split("\n").length > 160,
      "原本のアプリ 9 本 (directive・syntax・genai_fpga・self_evolve・llm_versions・multigpt・native_engine・unknown_engine・directive_foreign) は、出力の全部の行と、作られるファイル (Verilog と Bada のソース 19 個) が、原本と同じ", badA.join());
    // 四則演算だけの関数に差し替えると、sin・cos を繰り返すアプリも、原本と同じになる (処理系そのものは同じ)
    const TWO_PI = 6.283185307179586, LN2 = 0.6931471805599453, F = v => new G.Fl(v), n = x => x instanceof G.Fl ? x.v : x;
    const D = { sin(x) { const r = x - Math.floor(x / TWO_PI) * TWO_PI; let t = r, s = r; for (let k = 1; k <= 30; k++) { t = -t * r * r / ((2 * k) * (2 * k + 1)); s += t; } return s; },
      cos(x) { const r = x - Math.floor(x / TWO_PI) * TWO_PI; let t = 1, s = 1; for (let k = 1; k <= 30; k++) { t = -t * r * r / ((2 * k - 1) * (2 * k)); s += t; } return s; },
      exp(x) { const y = x / 1024; let t = 1, s = 1; for (let k = 1; k <= 20; k++) { t = t * y / k; s += t; } for (let i = 0; i < 10; i++) s = s * s; return s; },
      log(x) { let m = x, e = 0; while (m > 2) { m /= 2; e++; } while (m < 1) { m *= 2; e--; } const z = (m - 1) / (m + 1); let t = z, s = z; for (let k = 1; k <= 60; k++) { t = t * z * z; s += t / (2 * k + 1); } return 2 * s + e * LN2; },
      atan(z) { if (z < 0) return -D.atan(-z); if (z > 1) return TWO_PI / 4 - D.atan(1 / z); for (let i = 0; i < 3; i++) z = z / (1 + Math.sqrt(1 + z * z)); let t = z, s = z; for (let k = 1; k <= 30; k++) { t = -t * z * z; s += t / (2 * k + 1); } return 8 * s; },
      atan2(y, x) { if (x === 0) return y > 0 ? TWO_PI / 4 : y < 0 ? -TWO_PI / 4 : 0; const a = D.atan(y / x); return x > 0 ? a : y >= 0 ? a + TWO_PI / 2 : a - TWO_PI / 2; } };
    const natives = { tan: x => F(D.sin(n(x)) / D.cos(n(x))), log2: x => F(D.log(n(x)) / LN2), atan2: (y, x) => F(D.atan2(n(y), n(x))), acos: x => { x = Math.max(-1, Math.min(1, n(x))); return F(D.atan2(Math.sqrt(1 - x * x), x)); }, pow: (a, b) => typeof a === "number" && typeof b === "number" ? Math.pow(a, b) : F(n(a) === 0 ? 0 : D.exp(n(b) * D.log(n(a)))) };
    for (const k of ["sin", "cos", "exp", "log", "atan"]) natives[k] = x => F(D[k](n(x)));
    const dc = G.runApp("consciousness", { seed: 42, natives }), dn = G.runApp("native", { seed: 42, natives }), rc = runs.consciousness, cl = rc.text.split("\n"), rl = ref.apps.consciousness.text.split("\n");
    ok(dc.ok && dc.text === ref.det.consciousness.text && sorted(dc.files) === sorted(ref.det.consciousness.files) && dn.text === ref.det.native_engine.text && rc.ok && cl.length === rl.length && cl[0] === rl[0] && cl[1] === rl[1] && /^意識モーメント数   = \d+/.test(cl[2]) && Object.keys(rc.files).join() === "microtubule_array.v" && rc.files["microtubule_array.v"] === ref.apps.consciousness.files["microtubule_array.v"],
      "consciousness.bada: sin・cos などを、四則演算だけの式に差し替えると、出力もファイルも原本と同じ (処理系は同じ)。差し替えないと、関数の最後の 1 ビットの違いが広がって、数字は違うが、行数・初めの 2 行・作られる Verilog は同じ", cl[2] + " / " + rl[2]);
    const rf = runs.foreign, fl = ref.apps.foreign.text.split("\n");
    ok(!rf.ok && /Ruby\.eval は、BadaMostik では使えません/.test(rf.error) && rf.out.length === 4 && rf.text === fl.slice(0, 4).join("\n") + "\n" && rf.foreignUsed.join() === "ruby:Math.sqrt,ruby:Math.hypot,ruby:JSON.generate" && runs.directive_foreign.foreignUsed.join() === "ruby:Math.sqrt,python:math.factorial,c:m.tgamma,python:math.sqrt"
      && /使えません/.test(G.run('import "python:os as OS"\nprint OS.getcwd()').error) && /使えません/.test(G.run('print C.call("c", "getenv", "string", ["string"], ["HOME"])').error) && G.run('print C.call("c", "strlen", "int", ["string"], ["hello"]) + C.call("c", "abs", "int", ["int"], [0 - 7])').text === "12\n" && G.run('print Python.call("math", "isclose", [100, 101], [["rel_tol", 0.02]])').text === "true\n",
      "外部の言語: foreign.bada は、初めの 4 行 (JavaScript の代役で計算できる行) は原本と同じで、Ruby.eval の行で、理由を言って止まる。代役の無いライブラリ・関数 (os・getenv) は、エラーになる。使った代役を報告する", rf.error);
    const dd = G.dialectsDemo({}).join("\n") + "\n", base = new G.Dialect("bada"), ja = G.fork("bada-ja", base, d => { d.rename("def", "関数"); d.rename("end", "終"); d.rename("print", "表示"); d.rename("return", "返す"); d.builtin("二乗", x => x * x); }), pi = G.fork("bada-ja-π", ja, d => { d.builtin("円周率", () => new G.Fl(Math.PI)); d.note("adds 円周率 (pi)"); }), sci = G.fork("bada-ja-sci", ja, d => { d.ruby("Math", "M"); d.python("statistics", "Stat"); d.c("m", "LibM"); });
    ok(dd === ref.dialects.text && sci.signature() === ref.dialects.signature && JSON.stringify(pi.diffFromParent()) === JSON.stringify(ref.dialects.diff) && ja.surfaceFor("def") === ref.dialects.surface && base.descendants().map(d => d.name).join() === ref.dialects.descendants.join() && JSON.stringify(G.versionsTable()) === JSON.stringify(ref.versions)
      && G.run("表示 円周率() + 二乗(3)", { dialect: pi }).text === "12.1416\n" && /undefined variable 'def'|parse error/.test(G.run("def f()\nend", { dialect: ja }).error) && G.run("print 1").ok,
      "方言 (Dialect・Reviser): 予約語の言い換え・組み込みの追加・系譜・署名・Ξ が、原本と同じ。bin/bada dialects と同じ実演が、同じ出力になる。版の台帳の表も同じ", dd.slice(0, 200));
    const badO = ref.omega.filter(c => { const ch = new NN.OmegaChat({ seed: c.seed, corpus: c.text }); return !(c.asks.every(([q, a]) => ch.ask(q) === a) && ch.db.length === c.size); });
    ok(ref.omega.length === 3 && badO.length === 0 && ref.omega[0].asks.length === 3 && /【レポート\/Web検索/.test(ref.omega[0].asks[0][1]) && !/【レポート/.test(ref.omega[2].asks[0][1]),
      "OmegaChat (bada ask): 3 通り (日本語の知識・英語の知識・知識なし) で、続けて聞いた 7 つの質問の応答が、全部、原本と同じ。記録の件数も同じ", badO.map(c => c.seed).join());
    const safe = G.run("while true\nend", { maxSteps: 5000 }), deep = G.run("def f(x)\n  return f(x + 1)\nend\nf(0)"), src = fs.readFileSync(path.join(__dirname, "..", "src", "lang.js"), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
    ok(!safe.ok && /手順が多すぎます/.test(safe.error) && !deep.ok && /深すぎます|多すぎます/.test(deep.error) && G.run('write_file("a.txt", "x")\nprint read_file("a.txt")\nprint read_file("b.txt")').text === "x\nnil\n" && G.source("../../etc/passwd") === null && G.source("app/nope.bada") === null
      && !/fetch\(|XMLHttpRequest|WebSocket|localStorage|indexedDB|document\.|\beval\(|new Function|Math\.random|writeFile/.test(src) && G.LIMITS.length === 6,
      "安全: 終わらない繰り返し・再帰は、止めて理由を言う。write_file は、結果の中にだけ書く。原本の置き場の外は読めない。通信・保存・DOM・eval・Math.random・ディスクへの書き込みを使わない", safe.error);
    const yp = L.plugins().filter(p => p.id === "yamaguchi")[0], oa = yp.onCommand("アプリ"), og = yp.onCommand("アプリ 種=42 genai"), of = yp.onCommand("ファイル candidate_1.v"), ol = yp.onCommand("言語 print [1..5] -< def(x) return x * x end >- def(a, b) return a + b end"), oe = yp.onCommand("言語 print 1 / 0"), oo = yp.onCommand("対話 種=42 柱は何を支えるか || " + ref.omega[0].text), oc = yp.onCommand("アプリ consciousness"), om = yp.onCommand("アプリ llm"), ox = yp.onCommand("アプリ foreign");
    ok(G.APPS.every(a => oa.indexOf("/yamaguchi アプリ " + a.id + " — ") > 0) && og.indexOf(ref.apps.genai_fpga.text.replace(/\n$/, "")) > 0 && /作られたファイル 8 個 \(ディスクには書いていません\)/.test(og) && of === "── candidate_1.v ──\n" + ref.apps.genai_fpga.files["candidate_1.v"] && ol.indexOf("55\n") === 0 && /エラー: Bada: divided by 0/.test(oe) && oo.indexOf(ref.omega[0].asks[0][1]) === 0 && /意味を理解して答えているのでは、ありません/.test(oo)
      && /最後の 1 ビットの違い/.test(oc) && /合成・検証・実機での動作は、していません/.test(oc) && /外の AI は呼ばれません/.test(om) && /ここで止まりました: Bada: Ruby\.eval/.test(ox) && /代役で計算しました: ruby:Math\.sqrt/.test(ox) && yp.onCommand("方言").indexOf(ref.dialects.text.trim()) === 0 && yp.onCommand("版").indexOf(ref.versions.join("\n")) === 0 && /そのアプリはありません/.test(yp.onCommand("アプリ nope")) && /そのファイルはありません/.test(yp.onCommand("ファイル nope")) && /\/yamaguchi アプリ \[名\]/.test(yp.onCommand("")) && /\/yamaguchi 対話/.test(yp.onCommand("")) && /Bada 言語の全部の文法の処理系/.test(L.disclosure()) && /外部の言語 \(Ruby・Python・C\) は、呼んでいません/.test(L.disclosure()),
      "/yamaguchi アプリ・ファイル・言語・方言・版・対話 が動き、原本と同じ出力を出す。限界 (外部の言語は呼ばない・外の AI は呼ばない・回路は文字列だけ・意味は理解していない) を言い、開示にも載る", og.slice(0, 200));
  }
  console.log("上書きインストールのための、デジタル署名と版の番号");
  {
    const wf = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "badamostik-app-build.yml"), "utf8"), sh = fs.readFileSync(path.join(__dirname, "sign-apk.sh"), "utf8"), cfg = fs.readFileSync(path.join(__dirname, "..", "app", "cordova", "config.xml"), "utf8"), pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "electron", "package.json"), "utf8"));
    const v = L.VERSION.split(".").map(Number), code = v[0] * 10000 + v[1] * 100 + v[2];
    ok(/secrets\.BADAMOSTIK_KEYSTORE_B64/.test(wf) && /secrets\.BADAMOSTIK_KEYSTORE_PASSWORD/.test(wf) && /tools\/sign-apk\.sh "\$APK" out\/bada-mostik\.apk/.test(wf) && /上書きインストールできません/.test(wf) && /apksigner" sign --ks "\$KS"/.test(sh) && /--ks-pass env:KEYSTORE_PASSWORD/.test(sh) && /verify --print-certs/.test(sh) && !/storepass|ks-pass pass:/.test(sh) && !/BEGIN (RSA |EC )?PRIVATE KEY/.test(wf + sh) && fs.readdirSync(path.join(__dirname, "..")).concat(fs.readdirSync(__dirname)).every(f => !/\.(jks|p12|keystore|pem)$/.test(f)),
      "ビルドの手順: Secrets に鍵があれば、その鍵で APK に署名し直す。無ければ、上書きできないと警告する。パスワードは環境変数で渡し、鍵の入れ物はリポジトリに置かない");
    ok(cfg.indexOf('version="' + L.VERSION + '"') > 0 && pkg.version === L.VERSION && cfg.indexOf('id="io.github.masaaki_avnturle.badamostik"') > 0 && pkg.build.appId === "io.github.masaaki_avnturle.badamostik" && v[1] < 100 && v[2] < 100 && code > 22900 && !/android-versionCode/.test(cfg) && /APP_ID=io\.github\.masaaki_avnturle\.badamostik\.signed/.test(wf) && /APP_ID=io\.github\.masaaki_avnturle\.badamostik" >>/.test(wf) && /cordova create cordova-build "\$APP_ID"/.test(wf) && /grep -q "<widget id=\\"\$APP_ID\\""/.test(wf),
      "版の番号: Android・Windows・Linux とも、アプリの識別子は同じまま、版は " + L.VERSION + " (Android の内部の番号は " + code + "。前の版より大きい)。署名した版は、これまでの版と署名のつながりが無いので、別の識別子 (…badamostik.signed) にして、並べて入れられる");
  }
  console.log("Bada Telepathy 合奏版 (分岐のプログラム・4 つのパート・同時に送る)");
  {
    const T = L.telepathy, Tg = require(path.join(__dirname, "..", "..", "bada_meeting", "src", "telegraph.js")), Fq = require(path.join(__dirname, "..", "src", "family.js")).quantos, ref = JSON.parse(fs.readFileSync(path.join(__dirname, "telepathy-ref.json"), "utf8"));
    const badP = ref.filter(s => { const c = T.encode(s.text, Fq), d = T.decode(c.wave); return !(c.ok && c.program === s.program && JSON.stringify(c.commands) === JSON.stringify(s.say) && d.program === s.dprogram && JSON.stringify(T.run(d.program)) === JSON.stringify(s.dsay) && d.text === s.text); });
    ok(ref.length === 5 && badP.length === 0 && /-< b >= w \{/.test(ref[0].program) && /\} >- \{/.test(ref[0].program) && /-< a <-> 0 \{/.test(ref[0].dprogram),
      "分岐のプログラム (-< … >-): 文 5 つで、符号化と復号のプログラムの出力が、原本の Bada 処理系 (bada_silent_vim) の出力と同じ。戻した文も、元の文と同じ", badP.map(s => s.text).join());
    const c = T.encode("賛成です", Fq), bytes = [...Buffer.from("賛成です", "utf8")];
    ok(c.ok && c.bytes.join() === bytes.join() && c.kets.every((k, i) => parseInt(k, 2) === bytes[i]) && c.branches === 96 && c.taken === bytes.reduce((s, b) => s + b.toString(2).replace(/0/g, "").length, 0) && c.parts.length === 4 && c.parts.every(p => p.length === 12 && p.every(q => q >= 0 && q <= 3)) && bytes.every((b, i) => c.parts[0][i] * 64 + c.parts[1][i] * 16 + c.parts[2][i] * 4 + c.parts[3][i] === b) && c.wave.split(" ")[0] === "3220" && !T.encode("", Fq).ok && /長すぎます/.test(T.encode("あ".repeat(201), Fq).error) && /4 の倍数/.test(T.decode("3203 20").error) && /0〜3/.test(T.decode("1234").error) && /UTF-8/.test(T.decode("3333").error),
      "符号化: 1 バイトを 2 ビットの数 4 つに分け、4 つのパートが受け持つ。擬似量子カーネルの答えた基底が、文字コードと同じ。分岐は 1 バイトに 8 回で、X を出した回数 = 立っているビットの数。空の文・長すぎる文・数の列の誤りは、理由を言う", c.wave);
    const long = "会議で企画を決めて、その企画からアプリを作る、アプリケーションソフトです。", cl = T.encode(long, Fq), x = T.transmit(cl.parts, Tg), h = T.receive(x.signal, Tg), one = T.transmit(cl.parts, Tg, 0), tgSig = Tg.modulate(x.payloads[0], T.SR);
    let maxd = 0; for (let i = 0; i < tgSig.length; i++) maxd = Math.max(maxd, Math.abs(tgSig[i] - one.signal[i]));
    const got = []; const dm = new Tg.Demodulator(T.SR, f => got.push(Array.from(f))); dm.feed(one.signal); dm.feed(new Float32Array(4000));
    ok(h.ok && JSON.stringify(h.parts) === JSON.stringify(cl.parts) && x.slots === 12 + 8 + (x.payloads[0].length + 3) * 10 && x.chords.length === x.slots && /^f{12}0/.test(x.chords) && x.seconds === 3.5 && Math.abs(x.serialSeconds - 11.6) < 1e-9 && T.FREQ.map(f => f.space + "/" + f.mark).join() === "1000/1600,2200/2800,3400/4000,4600/5200" && T.FREQ[0].space === Tg.F_SPACE && T.FREQ[0].mark === Tg.F_MARK && tgSig.length === one.signal.length && maxd === 0 && got.length === 1 && JSON.stringify(got[0]) === JSON.stringify(x.payloads[0]) && JSON.stringify(T.quartsOf(T.payloadOf([3, 1, 2, 0, 1]))) === "[3,1,2,0,1]",
      "同時に送る: 4 つのパートを足し合わせた信号から、周波数ごとに、4 つとも取り出せる。111 バイトの文で、同時なら 3.5 秒・1 本なら 11.6 秒。第 1 パートだけの信号は、Bada Telegraph の modulate と同じで、元の受信機で読める", JSON.stringify(h.errors) + " " + maxd + " " + got.length);
    let sd = 12345; const noisy = x.signal.map(v => { sd = (sd * 1103515245 + 12345) % 2147483648; return v + (sd / 2147483648 - 0.5) * 0.6; }), cut = x.signal.slice(); for (let i = 30000; i < 34000; i++) cut[i] = 0;
    const flip = x.signal.slice(), spb = T.SR / Tg.BAUD; for (let i = 0; i < spb; i++) flip[40 * spb + i] += Math.sin(2 * Math.PI * (x.bits[2][40] ? 3400 : 4000) * i / T.SR) * 0.9;
    const hf = T.receive(flip, Tg);
    ok(T.receive(noisy, Tg).ok && JSON.stringify(T.receive(noisy, Tg).parts) === JSON.stringify(cl.parts) && !T.receive(cut, Tg).ok && T.receive(cut, Tg).errors.every(Boolean) && !hf.ok && hf.errors[2] && !hf.errors[3],
      "雑音 (振幅 ±0.3) を足しても、4 つとも取り出せる。信号が途切れると、どのパートも誤りを言う。1 区間だけ第 3 パートの音を逆にすると、第 3 パートが検査で落ちる", JSON.stringify(hf.errors));
    const s = L.telepathySend(long), pt = L.plugins().filter(p => p.id === "telepathy")[0], o = pt.onCommand("見本"), sh = pt.onCommand("OK");
    ok(s.ok && s.back === long && /分岐 -< … >- を 408 回たどり/.test(o) && /4 つとも、和の検査に通った/.test(o) && /3\. 戻した文: 賛成です。次の議題に進みましょう。 → 元の文と同じ/.test(o) && /同時のほうが [\d.]+ 倍速い/.test(o) && /この長さでは、同時にしても速くならない/.test(sh) && /思考や脳波を読むものではありません/.test(o) && /元の Bada Telegraph の受信機では読めません/.test(o) && pt.onCommand("プログラム OK").indexOf(T.encodeProgram("OK")) === 0 && /戻した文: 賛成です/.test(pt.onCommand("復号 " + T.encode("賛成です", Fq).wave)) && /戻せません/.test(pt.onCommand("復号 12")) && /\/telepathy 復号/.test(pt.onCommand("")) && /Bada Telepathy 合奏版/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|Math\.random|AudioContext/.test(fs.readFileSync(path.join(__dirname, "..", "src", "telepathy.js"), "utf8")),
      "/telepathy: 符号化 → 同時に送る → 取り出す → 文に戻す、までを出す。短い文は、速くならないと言う。プログラム・復号も出せる。正直な範囲を添える。開示にも載る。通信・保存・DOM・乱数・音声を使わない", o.slice(0, 400));
  }
  console.log("賛否の分析 (エントロピーの方程式と、解の入れ替え)");
  {
    const G = L.galois, near = (a, b) => Math.abs(a - b) < 1e-12, e31 = G.equation(3, 1), e22 = G.equation(2, 2), e30 = G.equation(3, 0);
    ok(e31.xText === "3/4" && e31.eText === "3/16" && e31.DText === "1/4" && e31.marginText === "1/2" && near(e31.D, e31.margin * e31.margin) && e31.roots.join() === "3/4,1/4" && e31.group === 2 && near(e31.entropy, 0.8112781244591328) && e31.invariant && near(G.equation(1, 3).entropy, e31.entropy) && near(G.equation(1, 3).e, e31.e) && near(G.equation(1, 3).margin, -e31.margin) && e22.DText === "0" && e22.group === 1 && near(e22.entropy, 1) && e30.DText === "1" && e30.entropy === 0 && e30.roots.join() === "1,0" && [0.75, 0.25].every(t => near(t * t - t + e31.e, 0)),
      "方程式: 賛 3・否 1 なら x = 3/4、t² − t + 3/16 = 0 の解は 3/4 と 1/4、D = 1/4 = (差 1/2)²。賛と否を入れ替えても H・e・D は同じで、差の符号だけ変わる。半分ずつなら D = 0 で解が重なる。片方だけなら H = 0");
    const a = L.galoisAnalyze("未来を予測する超人工知能を作ってください。通信はしない。"), w = k => a.words.filter(x => x.word === k)[0];
    ok(a.words.map(x => x.word).join() === "未来,予測,超人工知能,通信" && a.split.length === 4 && a.bits === 4 && a.readings === 16 && w("超人工知能").request.賛 === 1 && w("超人工知能").description.否 === 1 && w("超人工知能").across && w("通信").request.否 === 1 && w("通信").description.賛 === 1 && near(a.entropy, 4) && G.polarity("超人工知能ではありません", 0, 5) === "否" && G.polarity("一覧に無いものは、説明文から読み取る", 10, 3) === "賛",
      "要求の文とアプリの説明文: 「未来」「予測」「超人工知能」は、要求では肯定、説明文では否定。「通信」は逆。4 個が分かれるので、読み方は 16 通り、決めるのに 4 ビット。否定は、言葉のあとにあるときだけ数える", JSON.stringify(a.words.map(x => [x.word, x.split])));
    const b = L.galoisAnalyze("画像の読み取りを作ってください"), c = G.analyze("猫が好き", "犬は走らない"), d = G.analyze("計算はできない。計算をする。", "計算をする。");
    ok(b.split.length === 0 && b.words.length > 0 && /賛否の分かれる言葉は、ありません/.test(G.text(b)) && c.words.length === 0 && /共通の言葉が無い/.test(G.text(c)) && d.split.length === 1 && !d.split[0].across && d.split[0].eq.xText === "2/3" && /文ごとに読み分ける必要がある/.test(G.text(d)) && /解は 2 つで、σ が入れ替える/.test(G.text(d)),
      "分かれる言葉が無い文・共通の言葉が無い文は、そう言う。同じ側に賛と否の両方があるときは、説明文が決めている、とは言わない");
    const pg = L.plugins().filter(p => p.id === "galois")[0], o = pg.onCommand("見本"), o2 = pg.onCommand("超人工知能を作る || 超人工知能は作れない");
    ok(/言葉「超人工知能」: 要求の文では 賛 1・否 0、説明文では 賛 0・否 1 → 賛の割合 x = 1\/2/.test(o) && /t² − t \+ 1\/4 = 0/.test(o) && /その 1 ビットを、説明文が、否定の言葉で、はっきり書いている/.test(o) && /文の意味は読んでいません/.test(o) && /あなたのリポジトリには見つからなかった/.test(o) && /比べる文: 超人工知能は作れない/.test(o2) && /賛否が分かれる/.test(o2) && /\/galois 見本/.test(pg.onCommand("")) && /賛否の分析/.test(L.disclosure()) && !/fetch|XMLHttpRequest|localStorage|document\.|Math\.random/.test(fs.readFileSync(path.join(__dirname, "..", "src", "galois.js"), "utf8")),
      "/galois: 見本・要求の文・「||」で比べる文を渡せる。正直な範囲を添える。開示にも載る。通信・保存・DOM・乱数を使わない", o.slice(0, 300));
  }
  console.log("画像の分析 (エントロピー・見逃した違反・四則演算の全パターン・切った区間の模様)");
  {
    const V = L.vision, rd = n => V.analyze(V.sample(n)), near = (a, b, e) => Math.abs(a - b) < (e || 1e-9), kk = V.kuku();
    ok(kk.map(k => k.op + k.distinct).join() === "＋17,−17,×36,÷55" && near(kk[0].entropy, kk[1].entropy) && kk[2].entropy > kk[0].entropy && kk[3].entropy > kk[2].entropy && kk[3].entropy < Math.log2(81) && near(kk[0].entropy, -[1, 2, 3, 4, 5, 6, 7, 8, 9, 8, 7, 6, 5, 4, 3, 2, 1].reduce((s, c) => s + c / 81 * Math.log2(c / 81), 0)),
      "九九の表 (81 マス) を四則演算のそれぞれで作る: 値は ＋ 17・− 17・× 36・÷ 55 種類。エントロピーは ＋ = − < × < ÷ (＋ は、手で数えた分布の値と一致)", JSON.stringify(kk));
    const ar = V.arith([{ name: "a", v: 2 }, { name: "b", v: 3 }, { name: "c", v: 0 }]);
    ok(ar.patterns === 22 && ar.list.some(x => x.expr === "a ÷ b" && near(x.value, 0.666667, 1e-6)) && !ar.list.some(x => x.expr === "a ÷ c") && ar.perOp.map(p => p.op + p.distinct).join() === "＋3,−6,×2,÷3" && near(V.arith([{ name: "a", v: 5 }, { name: "b", v: 5 }]).entropy, 2),
      "四則演算の全部の組み合わせ: 数 3 つを 2 つずつ (順序つき) で 24 通り、0 で割る 2 通りを除いて 22 通り。値の種類とエントロピーを出す", JSON.stringify(ar.perOp));
    const dia = rd("菱形"), o = dia.objects[0], sq = V.analyze((c => { V.draw.rect(c, 100, 60, 199, 159); return c; })(V.canvas(320, 240))), el = V.analyze((c => { V.draw.ellipse(c, 160, 120, 90, 40); return c; })(V.canvas(320, 240)));
    ok(o.arith.patterns === 48 && o.areaCheck.formula === "幅 × 高さ ÷ 2" && o.areaCheck.diff < 0.02 && /四角形の、四則演算の全部の組み合わせ: 測った数 4 つ .* で 48 通り計算した/.test(V.text(dia)) && /面積の検算: 幅 × 高さ ÷ 2 = 14171 画素。.*菱形の面積の式に合う/.test(V.text(dia)) && sq.objects[0].areaCheck.diff === 0 && sq.objects[0].areaCheck.formula === "幅 × 高さ" && el.objects[0].areaCheck.diff < 0.02 && /九九の表/.test(V.text(dia)),
      "四角形: 幅・高さ・対角線・面積を 48 通りに組み合わせ、面積の式 (菱形は 幅 × 高さ ÷ 2、長方形は 幅 × 高さ、楕円は π × 幅 × 高さ ÷ 4) で検算する", JSON.stringify(o.areaCheck));
    const E = dia.entropy, blank = V.analyze(V.canvas(64, 64)), half = V.analyze((c => { V.draw.rect(c, 0, 0, 31, 63); return c; })(V.canvas(64, 64)));
    ok(E.gray > 0 && near(E.gray, E.ink) && E.ink < 1 && E.rows < E.rowsMax && near(E.rowsMax, Math.log2(240)) && blank.entropy.gray === 0 && near(half.entropy.gray, 1) && near(half.entropy.ink, 1) && near(half.entropy.rows, 6) && near(half.entropy.cols, 5) && /画像のエントロピー: 明るさ [\d.]+ ビット/.test(V.text(dia)),
      "画像のエントロピー: 白と黒だけの絵では、明るさと、地と線のエントロピーが同じ。半分を塗った 64×64 の絵は、明るさ 1 ビット・行 6 ビット・列 5 ビット", JSON.stringify(half.entropy));
    const st = rd("舞台"), sh = rd("ずれた舞台");
    ok(st.relations[0].verdict === "規則どおり" && st.relations[0].offset === 0 && sh.relations[0].verdict === "見逃す" && near(sh.relations[0].offset, 63) && near(sh.relations[0].offsetShare, 63 / 110.5, 0.01) && sh.sentences[0].text === "長い柱 1 本が、下から、円形の舞台を支えている。" && /規則どおり \(ずれは、柱の幅の半分まで\)/.test(V.text(st)) && /63 画素 \(舞台の半分の幅の 57%\) 右にずれている → 規則違反だが、見逃す .*見逃したことは、ここに書いておく/.test(V.text(sh)),
      "舞台と柱: 柱が舞台の中心からずれていても、舞台の幅の内側なら「支えている」と読み、規則違反を見逃したことを、ずれの量といっしょに書く", sh.findings.join(" | "));
    const pe = rd("周期"), er = rd("消去"), vi = rd("違反"), bl = rd("塗りつぶし"), cls = r => r.graph.pattern.map(p => p.cls).join("");
    ok(cls(pe) === "周周周周周" && pe.graph.patternEntropy === 0 && cls(er) === "周周欠欠周" && cls(bl) === "周周欠欠周" && cls(vi) === "周周外外周" && near(er.graph.patternEntropy, -(0.6 * Math.log2(0.6) + 0.4 * Math.log2(0.4))) && er.graph.pattern[2].entropy < pe.graph.pattern[2].entropy && pe.graph.pattern.every(p => p.coverage > 0.95) && er.graph.pattern[2].from === 133 && er.graph.pattern[2].to === 188,
      "周期グラフを 1 周期ごとに切る: 切られていなければ、区間の並びのエントロピーは 0。消す・塗りつぶす・規則から外すと、模様 (周周欠欠周 など) ができて 0.97 ビットになる", cls(er) + " " + er.graph.patternEntropy);
    ok(pe.graph.overlooked === 0 && er.graph.overlooked === 0 && vi.graph.overlooked === 3 && /見逃したもの: .* 3 列 \(違反とは数えなかったが、ここに書く\)/.test(V.text(vi)) && /切ったことで、模様ができている/.test(V.text(er)) && /どの区間も同じ。模様は無い/.test(V.text(pe)) && er.words.includes("エントロピー"),
      "周期グラフ: しきい値より小さくて違反に数えなかった外れも、列の数を書く (見逃したものを、隠さない)", String(vi.graph.overlooked));
    const pv = L.plugins().filter(p => p.id === "vision")[0];
    ok(/× : 36 種類・5\.0\d\d ビット|×: 36 種類・5\.0\d\d ビット/.test(pv.onCommand("九九")) && /見逃したことを必ず書きます/.test(pv.onCommand("")) && /\/vision ずれた舞台/.test(pv.onCommand("")) && /分析 \(エントロピー・規則からのずれ・四則演算\):/.test(L.visionText("菱形")) && /見逃したものの記録/.test(L.disclosure()) && V.samples().length === 8,
      "/vision 九九 と、使い方・開示に、分析の内容が載る");
  }
}

councilTests().then(() => { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }, e => { console.error(e); process.exit(1); });
