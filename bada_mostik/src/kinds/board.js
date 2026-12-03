/* 型: 掲示板 — 部屋ごとの書き込みと検索。この端末の中だけ (ほかの端末には届かない) */
/*LOGIC*/
var LOGIC = {
  search: function (msgs, q) { q = String(q || "").trim().toLowerCase(); return msgs.filter(function (m) { return !q || (m.who + " " + m.text).toLowerCase().indexOf(q) >= 0; }); },
  members: function (msgs) { var seen = []; msgs.forEach(function (m) { if (seen.indexOf(m.who) < 0) seen.push(m.who); }); return seen; },
  // n 人のあいだの 1 対 1 の組の数 (閉じた式と、数え上げ)
  pairs: function (n) { return n * (n - 1) / 2; },
  pairsLoop: function (n) { var s = 0; for (var k = 1; k <= n; k++) s += k - 1; return s; }
};
/*END LOGIC*/
var bdRoom = "", bdQuery = "";
function mountMain(root) {
  var M = store({ rooms: { "全体": [] }, me: "" }), names = Object.keys(M.rooms); if (!M.rooms[bdRoom]) bdRoom = names[0];
  var msgs = M.rooms[bdRoom], room = h("input", { placeholder: "新しい部屋の名前", "aria-label": "新しい部屋の名前" });
  root.appendChild(h("h2", { text: "部屋" }));
  root.appendChild(h("div", { class: "chips", id: "rooms" }, names.map(function (n) { return h("button", { type: "button", class: "chip" + (n === bdRoom ? " on" : ""), text: n + " (" + M.rooms[n].length + ")", onclick: function () { bdRoom = n; redraw(); } }); })));
  root.appendChild(h("div", { class: "row" }, room, h("button", { id: "addroom", text: "部屋を作る", onclick: function () { var n = room.value.trim(); if (n && !M.rooms[n]) { M.rooms[n] = []; bdRoom = n; redraw(); } } })));
  var who = h("input", { placeholder: "名前", required: true, "aria-label": "名前", value: M.me }), text = h("input", { id: "title", class: "wide", placeholder: "書き込み", required: true, "aria-label": "書き込み" });
  root.appendChild(h("h2", { text: "「" + bdRoom + "」に書き込む" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.me = who.value.trim(); var d = new Date(); msgs.push({ who: M.me, text: text.value.trim(), at: today() + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) }); redraw(); } }, who, h("button", { class: "primary", text: "書き込む" }), text));
  var list = h("ul", { id: "list" }), count = h("p", { class: "note", id: "count" });
  function draw() {
    var shown = LOGIC.search(msgs, bdQuery), n = LOGIC.members(msgs).length; list.textContent = "";
    shown.forEach(function (m) { list.appendChild(h("li", {}, h("span", { class: "t", text: m.who }), h("span", { class: "m", text: m.text }), h("span", { class: "note", text: m.at }), h("button", { text: "削除", onclick: function () { msgs.splice(msgs.indexOf(m), 1); redraw(); } }))); });
    count.textContent = shown.length + " 件 (全 " + msgs.length + " 件) · 書いた人 " + n + " 人 (1 対 1 の組は " + LOGIC.pairs(n) + " 通り)。書き込みはこの端末の中だけにあり、ほかの端末には届きません。";
  }
  root.appendChild(h("input", { class: "wide", type: "search", placeholder: "検索", "aria-label": "検索", value: bdQuery, oninput: function () { bdQuery = this.value; draw(); } }));
  root.appendChild(list); root.appendChild(count); draw();
}
