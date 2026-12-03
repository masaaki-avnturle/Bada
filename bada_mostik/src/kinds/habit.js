/* 型: 習慣 — 毎日のチェック、連続日数、連続のポイント */
/*LOGIC*/
var LOGIC = {
  dayNum: function (ymd) { var p = String(ymd).split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); },
  ymd: function (n) { var d = new Date(n * 86400000); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); },
  // 今日 (まだなら昨日) までの連続日数
  streak: function (days, todayNum) { var n = 0, d = days.indexOf(todayNum) >= 0 ? todayNum : todayNum - 1; while (days.indexOf(d) >= 0) { n++; d--; } return n; },
  // 連続 k 日目に k ポイント。n 日続けたときの合計 (閉じた式と、足し上げ)
  points: function (n) { return n * (n + 1) / 2; },
  pointsLoop: function (n) { var s = 0; for (var k = 1; k <= n; k++) s += k; return s; }
};
/*END LOGIC*/
function mountMain(root) {
  var M = store({ habits: [] }), now = LOGIC.dayNum(today()), name = h("input", { id: "title", class: "wide", placeholder: "続けたいこと", required: true, "aria-label": "続けたいこと" });
  root.appendChild(h("h2", { text: "習慣を追加" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.habits.push({ name: name.value.trim(), days: [] }); redraw(); } }, name, h("button", { class: "primary wide", text: "追加" })));
  root.appendChild(h("h2", { text: "今日 " + today() }));
  root.appendChild(h("ul", { id: "list" }, M.habits.map(function (hb) {
    var done = hb.days.indexOf(now) >= 0, st = LOGIC.streak(hb.days, now), dots = [];
    for (var d = now - 13; d <= now; d++) dots.push(h("span", { class: "chip" + (hb.days.indexOf(d) >= 0 ? " on" : ""), title: LOGIC.ymd(d), text: LOGIC.ymd(d).slice(8) }));
    return h("li", {}, h("span", { class: "t", text: hb.name }), h("span", { class: "m", text: "連続 " + st + " 日 · " + LOGIC.points(st) + " ポイント · 全部で " + hb.days.length + " 日" }),
      h("button", { text: done ? "今日は済み" : "今日やった", "data-state": done ? "2" : "0", onclick: function () { if (done) hb.days.splice(hb.days.indexOf(now), 1); else hb.days.push(now); redraw(); } }),
      h("button", { text: "削除", onclick: function () { M.habits.splice(M.habits.indexOf(hb), 1); redraw(); } }), h("div", { class: "chips wide" }, dots));
  })));
  root.appendChild(h("p", { class: "note", id: "count", text: "習慣 " + M.habits.length + " 件。連続 k 日目に k ポイントが付き、n 日続けると合計 n(n+1)/2 ポイントです。下の数字は直近 14 日の日付です。" }));
}
