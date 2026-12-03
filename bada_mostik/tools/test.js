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
const ok = (c, name, extra) => { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra !== undefined ? "  → " + String(extra).slice(0, 400) : "")); } };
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
ok(d.audit.ok && d.audit.checks.length === 9 && /\| G8 \| アプリ本体 \| ○ 一致/.test(d.files["audit/audit.md"]) && /\| G9 \| ビルド一式 \| ○ 一致/.test(d.files["audit/audit.md"]), "検算の報告は 9 項目");

console.log("製作 (企画が決まったあと): BadaClaude のアプリ本体と、BadaGPT のビルド一式の検査");
{
  const plan = reps[0].plan, mk = L.claudeMake(plan), html = d.files["index.html"];
  ok(mk.ok && mk.html === html && html !== base.files["index.html"] && /^BadaClaude \(Bada の生成プログラム/.test(d.source) && d.files["audit/maker.bada"] === fs.readFileSync(path.join(__dirname, "..", "src", "maker.bada"), "utf8"), "アプリ本体は BadaClaude が maker.bada を実行して作ったもの", mk.error || d.source);
  ok(L.claudeMake(plan).html === mk.html && mk.steps > 100, "同じ企画からは同じアプリ本体 (" + mk.steps + " ステップ)");
  ok(K.verifyApp(html, plan, checkScript).ok && !/fetch\(|XMLHttpRequest|WebSocket|https?:\/\//.test(html), "アプリ本体は Mostik の検査に通り、通信も外部の資源も無い");
  ok(plan.features.every(f => html.includes(f.name)) && plan.milestones.every(m => html.includes(m.phase)) && plan.entities.every(e => html.includes("<option>" + e + "</option>")) && ["tab-records", "tab-features", "tab-plan", "tab-export"].every(t => html.includes("id='" + t + "'")), "企画の機能・工程・データの種類と、4 つの画面が入っている");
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
ok(L.downloads(d).length === 4 && L.downloads(base).length === 0, "保存ボタンに足すもの 4 つ (Mostik だけの成果物には無い)");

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
ok(P.map(p => p.id).join() === "gpt,claude,prior,mostik" && P.every(p => p.name && p.description && p.onCommand), "4 つのプラグイン: /gpt /claude /prior /mostik");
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
ok(/<title>BadaMostik<\/title>/.test(html) && /<h1>BadaMostik<\/h1>/.test(html) && !/badameeting:plugins/.test(html) && /BadaMostikLink\.deliverables\(meeting, app, \{ checkScript: checkScript \}\)/.test(html) && /id="linkinfo"/.test(html), "画面への差分が入っている");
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

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
