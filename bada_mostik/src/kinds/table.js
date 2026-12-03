/* 型: 台帳 — 行の登録、絞り込み、数量と金額の集計、CSV */
/*LOGIC*/
var LOGIC = {
  filter: function (rows, q) { q = String(q || "").trim().toLowerCase(); return rows.filter(function (r) { return !q || (r.name + " " + r.group).toLowerCase().indexOf(q) >= 0; }); },
  totalQty: function (rows) { return rows.reduce(function (s, r) { return s + r.qty; }, 0); },
  totalAmount: function (rows) { return rows.reduce(function (s, r) { return s + r.qty * r.unit; }, 0); },
  cell: function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; },
  toCsv: function (rows) { return ["名前,区分,数量,単価"].concat(rows.map(function (r) { return [r.name, r.group, r.qty, r.unit].map(LOGIC.cell).join(","); })).join("\n"); },
  parseLine: function (line) { var out = [], cur = "", q = false; for (var i = 0; i < line.length; i++) { var c = line[i]; if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out; },
  parseCsv: function (text) { return String(text).split(/\r?\n/).filter(function (l) { return l.trim(); }).slice(1).map(LOGIC.parseLine).filter(function (c) { return c.length >= 4 && c[0]; }).map(function (c) { return { name: c[0], group: c[1], qty: Math.round(+c[2]) || 0, unit: Math.round(+c[3]) || 0 }; }); }
};
/*END LOGIC*/
var tbQuery = "", tbMsg = "";
function mountMain(root) {
  var M = store({ rows: [] });
  var name = h("input", { id: "title", placeholder: "名前", required: true, "aria-label": "名前" }), group = h("input", { placeholder: "区分", "aria-label": "区分" }), qty = h("input", { type: "number", step: 1, placeholder: "数量", required: true, "aria-label": "数量" }), unit = h("input", { type: "number", step: 1, placeholder: "単価 (円)", value: 0, "aria-label": "単価" });
  root.appendChild(h("h2", { text: "行を登録" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.rows.push({ name: name.value.trim(), group: group.value.trim(), qty: Math.round(+qty.value), unit: Math.round(+unit.value) || 0 }); redraw(); } }, name, group, qty, unit, h("button", { class: "primary wide", text: "登録" })));
  var body = h("tbody", { id: "list" }), count = h("p", { class: "note", id: "count" });
  function draw() {
    var shown = LOGIC.filter(M.rows, tbQuery); body.textContent = "";
    shown.forEach(function (r) { body.appendChild(h("tr", {}, h("td", { text: r.name }), h("td", { text: r.group }), h("td", { class: "num", text: r.qty }), h("td", { class: "num", text: r.unit }), h("td", { class: "num", text: r.qty * r.unit }),
      h("td", {}, h("button", { text: "削除", onclick: function () { M.rows.splice(M.rows.indexOf(r), 1); redraw(); } })))); });
    count.textContent = shown.length + " 行 (全 " + M.rows.length + " 行) · 数量の合計 " + LOGIC.totalQty(shown) + " · 金額の合計 " + LOGIC.totalAmount(shown) + " 円";
  }
  root.appendChild(h("h2", { text: "一覧と集計" }));
  root.appendChild(h("input", { class: "wide", type: "search", placeholder: "名前か区分で絞り込み", "aria-label": "絞り込み", value: tbQuery, oninput: function () { tbQuery = this.value; draw(); } }));
  root.appendChild(h("div", { class: "tablewrap" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", { text: "名前" }), h("th", { text: "区分" }), h("th", { class: "num", text: "数量" }), h("th", { class: "num", text: "単価" }), h("th", { class: "num", text: "金額" }), h("th", {}))), body)));
  root.appendChild(count); draw();
  var csv = h("textarea", { id: "csv", class: "wide", spellcheck: "false", "aria-label": "CSV" });
  root.appendChild(h("h2", { text: "CSV" }));
  root.appendChild(h("div", { class: "row" }, h("button", { id: "csvout", text: "CSV に書き出す", onclick: function () { csv.value = LOGIC.toCsv(M.rows); } }),
    h("button", { id: "csvin", text: "CSV から読み込んで追加", onclick: function () { var rows = LOGIC.parseCsv(csv.value); M.rows = M.rows.concat(rows); tbMsg = rows.length + " 行を追加しました。"; redraw(); } }), h("span", { class: "msg", id: "msg", text: tbMsg })));
  root.appendChild(csv);
}
