/* 型: 予約 — 日時の重なる予約を受け付けない。空き枠の表示 */
/*LOGIC*/
var LOGIC = {
  toMin: function (hhmm) { var p = String(hhmm).split(":"); return (+p[0]) * 60 + (+p[1]); },
  hhmm: function (min) { return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0"); },
  slotCount: function (open, close, len) { return Math.floor((close - open) / len); },
  slots: function (open, close, len) { var out = []; for (var t = open; t + len <= close; t += len) out.push(t); return out; },
  overlaps: function (a, b) { return a.date === b.date && a.start < b.start + b.len && b.start < a.start + a.len; },
  firstConflict: function (list, x) { for (var i = 0; i < list.length; i++) if (LOGIC.overlaps(list[i], x)) return i; return -1; },
  // n 件の予約どうしを総当たりで確かめるときの組の数 (閉じた式と、数え上げ)
  pairCount: function (n) { return n * (n - 1) / 2; },
  pairLoop: function (n) { var s = 0; for (var k = 1; k <= n; k++) s += k - 1; return s; }
};
/*END LOGIC*/
var bkMsg = "", bkDate = "";
function mountMain(root) {
  var M = store({ bookings: [] }), OPEN = 9 * 60, CLOSE = 18 * 60; bkDate = bkDate || today();
  var date = h("input", { type: "date", "aria-label": "日付", value: bkDate, onchange: function () { bkDate = date.value; bkMsg = ""; redraw(); } });
  var time = h("input", { type: "time", "aria-label": "開始", value: "10:00", step: 900 }), len = h("select", { "aria-label": "長さ" }, [30, 60, 90, 120].map(function (m) { return h("option", { value: m, text: m + " 分" }); }));
  var name = h("input", { id: "title", class: "wide", placeholder: "予約の名前", required: true, "aria-label": "予約の名前" });
  root.appendChild(h("h2", { text: "予約を受け付ける" }));
  root.appendChild(h("form", { onsubmit: function (e) {
    e.preventDefault(); var x = { date: date.value, start: LOGIC.toMin(time.value), len: +len.value, name: name.value.trim() }, c = LOGIC.firstConflict(M.bookings, x);
    if (c >= 0) bkMsg = "その時間は「" + M.bookings[c].name + "」の予約と重なるので、受け付けません。"; else { M.bookings.push(x); bkMsg = "受け付けました。"; }
    bkDate = x.date; redraw();
  } }, date, time, len, name, h("button", { class: "primary wide", text: "予約する" })));
  root.appendChild(h("p", { class: "msg", id: "msg", text: bkMsg }));
  var day = M.bookings.filter(function (b) { return b.date === bkDate; }).sort(function (a, b) { return a.start - b.start; });
  root.appendChild(h("h2", { text: bkDate + " の空き枠 (9:00〜18:00・30 分ごと)" }));
  root.appendChild(h("div", { class: "chips", id: "slots" }, LOGIC.slots(OPEN, CLOSE, 30).map(function (s) {
    var taken = LOGIC.firstConflict(day, { date: bkDate, start: s, len: 30 }) >= 0; return h("span", { class: "chip" + (taken ? " taken" : ""), text: LOGIC.hhmm(s) + (taken ? " 済" : "") });
  })));
  root.appendChild(h("h2", { text: "予約の一覧" }));
  var all = M.bookings.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.start - b.start; });
  root.appendChild(h("ul", { id: "list" }, all.map(function (b) {
    return h("li", {}, h("span", { class: "t", text: b.name }), h("span", { class: "m", text: b.date + " " + LOGIC.hhmm(b.start) + "〜" + LOGIC.hhmm(b.start + b.len) }),
      h("button", { text: "取り消し", onclick: function () { M.bookings.splice(M.bookings.indexOf(b), 1); bkMsg = ""; redraw(); } }));
  })));
  root.appendChild(h("p", { class: "note", id: "count", text: "予約 " + all.length + " 件。重なりは、予約どうしを総当たりで確かめます (" + all.length + " 件なら最大 " + LOGIC.pairCount(all.length) + " 組)。" }));
}
