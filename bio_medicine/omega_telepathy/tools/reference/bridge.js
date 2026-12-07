// bridge.js — Ω-Bifröst（Ω 思念橋）の照合用の基準
//
// bada_meeting の会議エンジン（agents.js・meeting.js）と思念波（mostik.js）を
// そのまま読み込み、純 Bada に移した bridge.bada の結果（bf_summary / bf_agenda_spec /
// bf_agenda_text）と突き合わせるための「答え合わせ」を作る。
//
// 会議は、思念波と同じく「数値から組み立て直した議題（正規の文）」の上で進める。
const path = require("path");
const MEET = path.join(__dirname, "..", "..", "..", "..", "bada_meeting", "src");
const M = require(path.join(MEET, "meeting.js"));
const Mo = require(path.join(MEET, "mostik.js"));

const ORDER = ["kikaku", "engineer", "planner"];
// 議題の文（正規の文） → 納品まで進めた議事録
function run(canonical, limit) {
  const mt = new M.Meeting();
  mt.build = true;
  let seq = 0;
  mt.add({ seq: seq++, role: "host", kind: "agenda", text: canonical });
  for (let i = 0; i < (limit || 60) && !mt.done(); i++) {
    let spoke = false;
    for (const role of ORDER) {
      const d = mt.next(role);
      if (d) { mt.add(Object.assign({ seq: seq++, role }, d)); spoke = true; break; }
    }
    if (!spoke) break;
  }
  return mt;
}
const f1 = x => Number(x).toFixed(1);
const names = fs => fs.map(f => f.name).join("、");
// bf_summary と同じ要約 [[役割, 種類, 主な数値], …]
function summary(agenda) {
  const spec = Mo.agendaSpec(agenda), canonical = Mo.agendaText(spec), mt = run(canonical);
  return mt.msgs.map(m => {
    let extra = "";
    if (m.kind === "propose" || m.kind === "revise") extra = names(m.data.features) + " / 次期:" + names(m.data.later);
    else if (m.kind === "estimate") { const e = m.data.estimate; extra = [f1(e.impl), f1(e.person_weeks), f1(e.calendar_weeks), e.team].join("|"); }
    else if (m.kind === "concern") extra = f1(m.data.over_weeks) + "|" + m.data.team;
    else if (m.kind === "schedule") extra = [f1(m.data.total_weeks), m.data.team, m.data.milestones.map(x => f1(x.end_week)).join(","), m.data.risks.length].join("|");
    return [m.role, m.kind, extra];
  });
}
// 思念波の議題の数値（分野・対応環境ビット・期限*10）
function spec(agenda) { const s = Mo.agendaSpec(agenda); return [s.domain, s.platforms, s.deadline10]; }
function text(sp) { return Mo.agendaText({ domain: sp[0], platforms: sp[1], deadline10: sp[2] }); }

module.exports = { summary, spec, text, run };
