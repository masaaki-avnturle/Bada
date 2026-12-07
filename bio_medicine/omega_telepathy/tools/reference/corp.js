// corp.js — Ω-Bifröst の「取締役会」版（全役職・多数決）の照合用の基準
//
// 数値の中核（提案の機能・見積り・期限の差し戻し・日程）は、元の bada_meeting の
// 会議エンジン（agents.js・meeting.js・mostik.js）から取り、その周りに役職の発言
// （経理の予算・セキュリティ審査・各役の意見・事務の開票・会長の決定・製作）を重ねる。
// 役ごとに職務の立場から議案 A/B/C に割れて討議し、多数決で決める。会長は投票せず、
// 同数のときだけ A→B→C の順で裁定する。bridge.bada の bf_summary と同じ要約を作る。
const path = require("path");
const MEET = path.join(__dirname, "..", "..", "..", "..", "bada_meeting", "src");
const M = require(path.join(MEET, "meeting.js"));
const Mo = require(path.join(MEET, "mostik.js"));
const A = require(path.join(MEET, "agents.js"));

const RATE = 40;
// 投票する12役（会長は投票せず裁定のみ）。この順で意見を述べる。
const VOTERS = ["planner", "engineer", "keiri", "security", "kacho", "jimu", "hosa", "bucho", "riji", "jomu", "senmu", "president"];
const ORDER = ["kikaku", "engineer", "planner"];
// 元のエンジンで議事録（提案・見積り・差し戻し・日程）を作る
function core(canonical) {
  const mt = new M.Meeting(); mt.build = true; let seq = 0;
  mt.add({ seq: seq++, role: "host", kind: "agenda", text: canonical });
  for (let i = 0; i < 60 && !mt.decided(); i++) {
    let spoke = false;
    for (const role of ORDER) { const d = mt.next(role); if (d) { mt.add(Object.assign({ seq: seq++, role }, d)); spoke = true; break; } }
    if (!spoke) break;
  }
  return mt.msgs;
}
const f1 = x => Number(x).toFixed(1), f0 = x => Number(x).toFixed(0), names = fs => fs.map(f => f.name).join("、");
const r1 = x => Math.round(x * 10) / 10;
function secFlag(nm, tech) {
  if (nm.indexOf("決済") >= 0) return "決済";
  if (tech.indexOf("認証") >= 0) return "認証";
  if (tech.indexOf("認可") >= 0) return "認可";
  if (nm.indexOf("センサー") >= 0) return "センサー";
  if (nm.indexOf("共有") >= 0) return "共有";
  return "";
}
function secFlags(features) {
  const out = []; features.forEach(f => { const x = secFlag(f.name, f.tech); if (x && out.indexOf(x) < 0) out.push(x); }); return out;
}
// 計画の数値 [期間(週), 機能数, 概算費用(万円), 審査区分の数]
function metrics(finalPlan, finalEst) {
  return [finalEst.data.estimate.calendar_weeks, finalPlan.data.features.length,
          finalEst.data.estimate.person_weeks * RATE, secFlags(finalPlan.data.features).length];
}
// 各役が支持する議案（A/B/C）を職務の立場から決める
function vote(role, m) {
  const cal = m[0], featcount = m[1], cost = m[2], flags = m[3];
  if (role === "planner") return "A";
  if (role === "engineer") return cal >= 10 ? "C" : "A";
  if (role === "keiri") return "B";
  if (role === "security") return flags >= 1 ? "C" : "A";
  if (role === "kacho") return featcount >= 6 ? "B" : "A";
  if (role === "jimu") return "A";
  if (role === "hosa") return "A";
  if (role === "bucho") return cost >= 600 ? "B" : "A";
  if (role === "riji") return "C";
  if (role === "jomu") return "B";
  if (role === "senmu") return cost >= 600 ? "B" : "A";
  if (role === "president") return flags >= 2 ? "C" : "A";
  return "A";
}
function winnerOf(counts) {
  const mx = Math.max(counts[0], counts[1], counts[2]);
  if (counts[0] === mx) return "A";
  if (counts[1] === mx) return "B";
  return "C";
}
function isTie(counts) {
  const mx = Math.max(counts[0], counts[1], counts[2]);
  let n = 0; counts.forEach(c => { if (c === mx) n++; });
  return n > 1 ? 1 : 0;
}
// 可決された議案に沿って最終的な機能・期間・費用を計算する
function motionPlan(finalPlan, winner) {
  const plat = finalPlan.data.platforms, team = 2;
  let feats = finalPlan.data.features.slice(), later = finalPlan.data.later.slice();
  if (winner === "B") {
    let idx = -1;
    for (let j = 0; j < feats.length; j++) {
      if (feats[j].priority > 1) { if (idx < 0) idx = j; else if (feats[j].priority >= feats[idx].priority) idx = j; }
    }
    if (idx >= 0) { const f = feats[idx]; feats = feats.filter((_, j) => j !== idx); later = [f].concat(later); }
  }
  const e = A.estimate(feats, plat, team);
  let cal = e.calendar_weeks, pw = e.person_weeks;
  if (winner === "C") { cal = r1(cal * 1.25); pw = r1(pw * 1.25); }
  return { features: feats, later: later, weeks: cal, cost: pw * RATE, winner: winner };
}
// bridge.bada の bf_summary と同じ [[役割, 種類, 主な数値], …]
function summary(agenda) {
  const spec = Mo.agendaSpec(agenda), canonical = Mo.agendaText(spec), ms = core(canonical);
  const propose = ms.find(m => m.kind === "propose"), concern = ms.find(m => m.kind === "concern"), revise = ms.find(m => m.kind === "revise");
  const estimates = ms.filter(m => m.kind === "estimate"), schedule = ms.find(m => m.kind === "schedule");
  const finalPlan = revise || propose, finalEst = estimates[estimates.length - 1];
  const featExtra = m => names(m.data.features) + " / 次期:" + names(m.data.later);
  const estExtra = m => [f1(m.data.estimate.impl), f1(m.data.estimate.person_weeks), f1(m.data.estimate.calendar_weeks), m.data.estimate.team].join("|");
  const rows = [["host", "agenda", ""], ["planner", "propose", featExtra(propose)], ["engineer", "estimate", estExtra(estimates[0])]];
  if (concern) { rows.push(["kacho", "concern", f1(concern.data.over_weeks) + "|" + concern.data.team]); rows.push(["planner", "revise", featExtra(revise)]); rows.push(["engineer", "estimate", estExtra(estimates[1])]); }
  const pw = finalEst.data.estimate.person_weeks, cost = pw * RATE;
  rows.push(["keiri", "budget", f1(cost) + "|" + RATE]);
  rows.push(["security", "security", secFlags(finalPlan.data.features).join(",")]);
  const ew = schedule.data.milestones.map(x => f1(x.end_week)).join(",");
  rows.push(["jimu", "schedule", [f1(schedule.data.total_weeks), schedule.data.team, ew, schedule.data.risks.length].join("|")]);
  // ── 討議（意見）と多数決 ──
  const m = metrics(finalPlan, finalEst);
  const counts = [0, 0, 0];
  VOTERS.forEach(r => { const v = vote(r, m); counts[v === "A" ? 0 : v === "B" ? 1 : 2]++; rows.push([r, "opinion", v]); });
  const w = winnerOf(counts), tie = isTie(counts);
  rows.push(["jimu", "tally", [counts[0], counts[1], counts[2], w, tie].join("|")]);
  const mp = motionPlan(finalPlan, w);
  rows.push(["chairman", "decide", [w, names(mp.features), f1(mp.weeks), f0(mp.cost)].join("|")]);
  rows.push(["president", "order", ""]); rows.push(["engineer", "deliver", ""]);
  return rows;
}
// 中核（提案・見積り・差し戻し・日程）だけを取り出す（元の bada_meeting と照らすため）
function coreSummary(agenda) {
  return summary(agenda).filter(r => ["propose", "estimate", "concern", "revise", "schedule"].indexOf(r[1]) >= 0).map(r => [r[1], r[2]]);
}

// ── 株主総会（出資の是非を議決権で決める）──
const SHAREHOLDERS = ["chairman", "president", "senmu", "jomu", "riji", "bucho", "kacho", "hosa", "jimu", "keiri", "engineer", "planner", "security"];
function share(role) {
  const t = { chairman: 25, president: 20, senmu: 10, jomu: 8, riji: 7, bucho: 6, kacho: 4, hosa: 3, jimu: 2, keiri: 5, engineer: 4, planner: 3, security: 3 };
  return t[role] || 0;
}
function roiRate(dom, nplat) {
  let base = 0.3;
  if (dom.indexOf("販売") >= 0) base = 0.8;
  if (dom.indexOf("予約") >= 0) base = 0.6;
  if (dom.indexOf("ゲーム") >= 0) base = 0.5;
  if (dom.indexOf("学習") >= 0) base = 0.45;
  if (dom.indexOf("健康") >= 0) base = 0.4;
  if (dom.indexOf("業務") >= 0) base = 0.4;
  return base + 0.05 * (nplat - 1);
}
function investThreshold(role) {
  if (["chairman", "president", "riji", "planner"].indexOf(role) >= 0) return 3.0;
  if (["keiri", "jomu", "kacho"].indexOf(role) >= 0) return 1.8;
  return 2.2;
}
// m = [cost, paybackYears, flags, dom, nplat]
function investVote(role, m) {
  const payback = m[1], flags = m[2];
  if (role === "security") {
    if (flags >= 2) return 0;
    return payback <= 2.2 - 0.4 * flags ? 1 : 0;
  }
  return payback <= investThreshold(role) - 0.3 * flags ? 1 : 0;
}
// bridge.bada の bf_summary(bf_run_agm(agenda)) と同じ要約
function agmSummary(agenda) {
  const rows = summary(agenda), di = rows.findIndex(r => r[1] === "decide"), base = rows.slice(0, di + 1);
  const spec = Mo.agendaSpec(agenda), ms = core(Mo.agendaText(spec));
  const propose = ms.find(m => m.kind === "propose"), revise = ms.find(m => m.kind === "revise");
  const estimates = ms.filter(m => m.kind === "estimate");
  const finalPlan = revise || propose, finalEst = estimates[estimates.length - 1];
  const m = metrics(finalPlan, finalEst), counts = [0, 0, 0];
  VOTERS.forEach(r => { const v = vote(r, m); counts[v === "A" ? 0 : v === "B" ? 1 : 2]++; });
  const mp = motionPlan(finalPlan, winnerOf(counts));
  const dom = finalPlan.data.domain, nplat = finalPlan.data.platforms.length, flags = secFlags(mp.features).length;
  const payback = 1 / roiRate(dom, nplat), im = [mp.cost, payback, flags, dom, nplat];
  base.push(["chairman", "share_open", [f0(mp.cost), f1(payback), flags].join("|")]);
  let sumfor = 0, sumag = 0;
  SHAREHOLDERS.forEach(r => { const v = investVote(r, im), sh = share(r); if (v) sumfor += sh; else sumag += sh; base.push([r, "invest", v + "|" + sh]); });
  const passed = sumfor > 50 ? 1 : 0;
  base.push(["chairman", "resolution", [passed, sumfor, sumag].join("|")]);
  if (passed) { base.push(["president", "order", ""]); base.push(["engineer", "deliver", ""]); }
  else base.push(["president", "halt", ""]);
  return base;
}
module.exports = { summary, coreSummary, agmSummary, RATE, VOTERS, SHAREHOLDERS, core, metrics, vote, winnerOf, isTie, motionPlan, share, roiRate, investVote };
