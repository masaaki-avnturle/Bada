// corp.js — Ω-Bifröst の「取締役会」版（全役職）の照合用の基準
//
// 数値の中核（提案の機能・見積り・期限の差し戻し・日程）は、元の bada_meeting の
// 会議エンジン（agents.js・meeting.js・mostik.js）から取り、その周りに役職の発言
// （経理の予算・セキュリティ審査・補佐の取りまとめ・各役の承認・会長の決定・製作）を
// 重ねて、bridge.bada の bf_summary と同じ要約を作る。
const path = require("path");
const MEET = path.join(__dirname, "..", "..", "..", "..", "bada_meeting", "src");
const M = require(path.join(MEET, "meeting.js"));
const Mo = require(path.join(MEET, "mostik.js"));

const RATE = 40, APPROVERS = ["kacho", "bucho", "riji", "jomu", "senmu", "president"];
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
const f1 = x => Number(x).toFixed(1), names = fs => fs.map(f => f.name).join("、");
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
  rows.push(["hosa", "brief", ""]);
  APPROVERS.forEach(r => rows.push([r, "approve", ""]));
  rows.push(["chairman", "decide", ""]); rows.push(["president", "order", ""]); rows.push(["engineer", "deliver", ""]);
  return rows;
}
// 中核（提案・見積り・差し戻し・日程）だけを取り出す（元の bada_meeting と照らすため）
function coreSummary(agenda) {
  return summary(agenda).filter(r => ["propose", "estimate", "concern", "revise", "schedule"].indexOf(r[1]) >= 0).map(r => [r[1], r[2]]);
}
module.exports = { summary, coreSummary, RATE, APPROVERS, core };
