/* 型: 記録 — データの種類ごとの一覧。追加・検索・済み・削除 */
/*LOGIC*/
var LOGIC = {
  filter: function (items, q) { q = String(q || "").trim().toLowerCase(); return items.filter(function (it) { return !q || (it.title + " " + it.memo + " " + it.feature).toLowerCase().indexOf(q) >= 0; }); },
  countDone: function (items) { return items.filter(function (it) { return it.done; }).length; }
};
/*END LOGIC*/
var recQuery = "", recEntity = "";
function mountMain(root) {
  var M = store({ records: {} }); recEntity = recEntity || PLAN.entities[0];
  var all = M.records[recEntity] || (M.records[recEntity] = []);
  var ent = h("select", { "aria-label": "データの種類", onchange: function () { recEntity = ent.value; redraw(); } }, PLAN.entities.map(function (e) { return h("option", { text: e }); })); ent.value = recEntity;
  var feat = h("select", { "aria-label": "関係する機能" }, PLAN.features.map(function (f) { return h("option", { text: f.name }); }));
  var title = h("input", { id: "title", class: "wide", placeholder: "名前", required: true, "aria-label": "名前" }), memo = h("textarea", { class: "wide", rows: 2, placeholder: "メモ", "aria-label": "メモ" });
  var list = h("ul", { id: "list" }), count = h("p", { class: "note", id: "count" });
  function draw() {
    list.textContent = ""; var shown = LOGIC.filter(all, recQuery);
    shown.forEach(function (it) {
      list.appendChild(h("li", {}, h("span", { class: "t", text: it.title }), h("span", { class: "m", text: it.feature + (it.memo ? " — " + it.memo : "") }),
        h("button", { text: it.done ? "済み" : "未了", "data-state": it.done ? "2" : "0", onclick: function () { it.done = !it.done; redraw(); } }),
        h("button", { text: "削除", onclick: function () { all.splice(all.indexOf(it), 1); redraw(); } })));
    });
    count.textContent = recEntity + ": " + shown.length + " 件 (全 " + all.length + " 件・済み " + LOGIC.countDone(all) + " 件)";
  }
  root.appendChild(h("h2", { text: "記録を追加" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); all.unshift({ title: title.value.trim(), feature: feat.value, memo: memo.value.trim(), done: false }); redraw(); } }, ent, feat, title, memo, h("button", { class: "primary wide", text: "追加" })));
  root.appendChild(h("h2", { text: "記録" }));
  root.appendChild(h("input", { class: "wide", type: "search", placeholder: "検索", "aria-label": "検索", value: recQuery, oninput: function () { recQuery = this.value; draw(); } }));
  root.appendChild(list); root.appendChild(count); draw();
}
