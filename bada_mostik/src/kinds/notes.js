/* 型: メモ — 題名と本文、# で始まるタグ、検索 */
/*LOGIC*/
var LOGIC = {
  tags: function (text) { var out = []; (String(text).match(/#[^\s#]+/g) || []).forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); return out; },
  allTags: function (notes) { var out = []; notes.forEach(function (n) { LOGIC.tags(n.title + " " + n.body).forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); }); return out.sort(); },
  search: function (notes, q, tag) { q = String(q || "").trim().toLowerCase(); return notes.filter(function (n) { var s = n.title + " " + n.body; return (!q || s.toLowerCase().indexOf(q) >= 0) && (!tag || LOGIC.tags(s).indexOf(tag) >= 0); }); }
};
/*END LOGIC*/
var ntQuery = "", ntTag = "", ntEdit = -1;
function mountMain(root) {
  var M = store({ notes: [] }), cur = M.notes[ntEdit];
  var title = h("input", { id: "title", class: "wide", placeholder: "題名", required: true, "aria-label": "題名", value: cur ? cur.title : "" }), body = h("textarea", { class: "wide", rows: 4, placeholder: "本文 (#タグ を書くと分類できます)", "aria-label": "本文" }); body.value = cur ? cur.body : "";
  root.appendChild(h("h2", { text: cur ? "メモを直す" : "メモを書く" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); var n = { title: title.value.trim(), body: body.value.trim(), at: today() }; if (cur) M.notes[ntEdit] = n; else M.notes.unshift(n); ntEdit = -1; redraw(); } }, title, body, h("button", { class: "primary wide", text: cur ? "直す" : "保存" })));
  root.appendChild(h("h2", { text: "メモ" }));
  root.appendChild(h("div", { class: "chips", id: "tags" }, [h("button", { type: "button", class: "chip" + (!ntTag ? " on" : ""), text: "すべて", onclick: function () { ntTag = ""; redraw(); } })].concat(LOGIC.allTags(M.notes).map(function (t) { return h("button", { type: "button", class: "chip" + (t === ntTag ? " on" : ""), text: t, onclick: function () { ntTag = t; redraw(); } }); }))));
  var list = h("ul", { id: "list", style: "margin-top:8px" }), count = h("p", { class: "note", id: "count" });
  function draw() {
    var shown = LOGIC.search(M.notes, ntQuery, ntTag); list.textContent = "";
    shown.forEach(function (n) { list.appendChild(h("li", {}, h("span", { class: "t", text: n.title }), h("span", { class: "m", text: n.body.slice(0, 80) }), h("span", { class: "note", text: n.at }),
      h("button", { text: "直す", onclick: function () { ntEdit = M.notes.indexOf(n); redraw(); } }), h("button", { text: "削除", onclick: function () { M.notes.splice(M.notes.indexOf(n), 1); ntEdit = -1; redraw(); } }))); });
    count.textContent = shown.length + " 件 (全 " + M.notes.length + " 件)";
  }
  root.appendChild(h("input", { class: "wide", type: "search", placeholder: "検索", "aria-label": "検索", value: ntQuery, oninput: function () { ntQuery = this.value; draw(); } }));
  root.appendChild(list); root.appendChild(count); draw();
}
