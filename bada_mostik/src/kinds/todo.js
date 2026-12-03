/* 型: タスク — やること・作業中・完了の 3 列 */
/*LOGIC*/
var LOGIC = {
  COLS: ["やること", "作業中", "完了"],
  move: function (col, dir) { return Math.max(0, Math.min(2, col + dir)); },
  counts: function (tasks) { var c = [0, 0, 0]; tasks.forEach(function (t) { c[t.col]++; }); return c; },
  // 進み具合を分数 [分子, 分母] で返す: 完了は 1、作業中は 1/2 と数える
  progressRatio: function (todo, doing, done) { return [2 * done + doing, 2 * (todo + doing + done)]; }
};
/*END LOGIC*/
function mountMain(root) {
  var M = store({ tasks: [] }), title = h("input", { id: "title", class: "wide", placeholder: "やること", required: true, "aria-label": "やること" });
  var due = h("input", { type: "date", "aria-label": "期限" });
  root.appendChild(h("h2", { text: "タスクを追加" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.tasks.push({ title: title.value.trim(), due: due.value, col: 0 }); redraw(); } }, title, due, h("button", { class: "primary", text: "追加" })));
  var c = LOGIC.counts(M.tasks), pr = LOGIC.progressRatio(c[0], c[1], c[2]), pct = pr[1] ? Math.round(pr[0] * 100 / pr[1]) : 0;
  root.appendChild(h("h2", { text: "進み具合" }));
  root.appendChild(h("div", { class: "bar" }, h("div", { style: "width:" + pct + "%" })));
  root.appendChild(h("p", { class: "note", id: "count", text: "進み具合 " + pct + "% · やること " + c[0] + " · 作業中 " + c[1] + " · 完了 " + c[2] + " (作業中は半分と数える)" }));
  root.appendChild(h("div", { class: "cols", id: "list" }, LOGIC.COLS.map(function (name, col) {
    return h("div", { class: "card", "data-col": col }, h("h2", { text: name + " (" + c[col] + ")", style: "margin-top:0" }), h("ul", {}, M.tasks.filter(function (t) { return t.col === col; }).map(function (t) {
      return h("li", {}, h("span", { class: "t", text: t.title }), t.due ? h("span", { class: "m", text: "期限 " + t.due + (col < 2 && t.due < today() ? " (過ぎています)" : "") }) : null,
        col > 0 ? h("button", { text: "←", "aria-label": "戻す", onclick: function () { t.col = LOGIC.move(t.col, -1); redraw(); } }) : null,
        col < 2 ? h("button", { text: "→", "aria-label": "進める", onclick: function () { t.col = LOGIC.move(t.col, 1); redraw(); } }) : null,
        h("button", { text: "削除", onclick: function () { M.tasks.splice(M.tasks.indexOf(t), 1); redraw(); } }));
    })));
  })));
}
