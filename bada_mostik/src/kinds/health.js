/* 型: 健康の記録 — 日々の数値、グラフ、平均 */
/*LOGIC*/
var LOGIC = {
  sum: function (list) { return list.reduce(function (s, x) { return s + x; }, 0); },
  // 平均を分数 [合計, 件数] で返す
  meanRatio: function (list) { return [LOGIC.sum(list), list.length]; },
  min: function (list) { return Math.min.apply(null, list); }, max: function (list) { return Math.max.apply(null, list); },
  // 1 日目に 1、2 日目に 2 … と毎日 1 ずつ増やしたときの n 日間の累計 (閉じた式と、足し上げ)
  rampTotal: function (n) { return n * (n + 1) / 2; },
  rampLoop: function (n) { var s = 0; for (var k = 1; k <= n; k++) s += k; return s; }
};
/*END LOGIC*/
var hlN = 30;
function mountMain(root) {
  var M = store({ log: [], unit: "kg" });   // 値は 0.1 単位の整数で持つ
  var date = h("input", { type: "date", "aria-label": "日付", value: today(), required: true }), val = h("input", { id: "title", type: "number", step: "0.1", placeholder: "値", required: true, "aria-label": "値" });
  var unit = h("input", { "aria-label": "単位", placeholder: "単位", value: M.unit, onchange: function () { M.unit = unit.value.trim(); redraw(); } });
  root.appendChild(h("h2", { text: "記録を入力" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.log = M.log.filter(function (r) { return r.date !== date.value; }); M.log.push({ date: date.value, v10: Math.round(+val.value * 10) }); M.log.sort(function (a, b) { return a.date < b.date ? -1 : 1; }); redraw(); } }, date, val, unit, h("button", { class: "primary", text: "記録" })));
  var vs = M.log.map(function (r) { return r.v10; });
  root.appendChild(h("h2", { text: "グラフ" }));
  if (vs.length >= 2) {
    var lo = LOGIC.min(vs), hi = LOGIC.max(vs), span = hi - lo || 1, W = 600, H = 160, ns = "http:" + "//www.w3.org/2000/svg";
    var pts = vs.map(function (v, i) { return (10 + i * (W - 20) / (vs.length - 1)).toFixed(1) + "," + (H - 15 - (v - lo) * (H - 30) / span).toFixed(1); }).join(" ");
    var svg = document.createElementNS(ns, "svg"), line = document.createElementNS(ns, "polyline"); svg.setAttribute("class", "chart"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("id", "chart");
    line.setAttribute("points", pts); line.setAttribute("fill", "none"); line.setAttribute("stroke", "#7ab0ff"); line.setAttribute("stroke-width", "2"); svg.appendChild(line); root.appendChild(svg);
  } else root.appendChild(h("p", { class: "note", text: "2 件以上の記録があると、グラフが出ます。" }));
  var mr = vs.length ? LOGIC.meanRatio(vs) : null;
  root.appendChild(h("p", { class: "note", id: "count", text: "記録 " + vs.length + " 件" + (mr ? " · 平均 " + (mr[0] / mr[1] / 10).toFixed(2) + " · 最小 " + LOGIC.min(vs) / 10 + " · 最大 " + LOGIC.max(vs) / 10 + " " + M.unit : "") + "。診断ではありません。" }));
  root.appendChild(h("ul", { id: "list" }, M.log.slice().reverse().map(function (r) { return h("li", {}, h("span", { class: "t", text: r.v10 / 10 + " " + M.unit }), h("span", { class: "m", text: r.date }), h("button", { text: "削除", onclick: function () { M.log.splice(M.log.indexOf(r), 1); redraw(); } })); })));
  var n = h("input", { type: "number", min: 1, max: 3650, value: hlN, "aria-label": "日数", onchange: function () { hlN = Math.max(1, Math.round(+n.value) || 1); redraw(); } });
  root.appendChild(h("h2", { text: "積み上げの目安" }));
  root.appendChild(h("div", { class: "row" }, n, h("span", { id: "ramp", text: "日間、毎日 1 ずつ増やすと累計 " + LOGIC.rampTotal(hlN) + " (例: 腕立てを 1 回から始めて毎日 1 回増やす)" })));
}
