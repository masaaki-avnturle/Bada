/* 型: 家計簿 — 収入と支出、月ごとの残高、分類ごとの集計、積立の見通し */
/*LOGIC*/
var LOGIC = {
  // 収入は正、支出は負の整数 (円)
  balance: function (amounts) { return amounts.reduce(function (s, x) { return s + x; }, 0); },
  byCategory: function (entries) { var m = {}; entries.forEach(function (e) { if (e.amount < 0) m[e.cat] = (m[e.cat] || 0) - e.amount; }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); },
  inMonth: function (entries, ym) { return entries.filter(function (e) { return !ym || e.date.slice(0, 7) === ym; }); },
  // 最初の月に a 円、毎月 d 円ずつ増やして n か月積み立てた合計 (閉じた式と、足し上げ)
  savings: function (a, d, n) { return n * a + d * n * (n - 1) / 2; },
  savingsLoop: function (a, d, n) { var s = 0; for (var k = 1; k <= n; k++) s += a + d * (k - 1); return s; },
  // 検算用: a = 10000、d = 500 のとき
  savingsStd: function (n) { return LOGIC.savings(10000, 500, n); },
  savingsStdLoop: function (n) { return LOGIC.savingsLoop(10000, 500, n); }
};
/*END LOGIC*/
var lgMonth = "", lgPlan = [10000, 500, 12];
function mountMain(root) {
  var M = store({ entries: [] });
  var date = h("input", { type: "date", "aria-label": "日付", value: today(), required: true }), kind = h("select", { "aria-label": "収入か支出か" }, h("option", { value: "-1", text: "支出" }), h("option", { value: "1", text: "収入" }));
  var cat = h("input", { placeholder: "分類 (食費など)", required: true, "aria-label": "分類" }), amount = h("input", { id: "title", type: "number", min: 1, step: 1, placeholder: "金額 (円)", required: true, "aria-label": "金額" }), memo = h("input", { class: "wide", placeholder: "メモ", "aria-label": "メモ" });
  root.appendChild(h("h2", { text: "収入・支出を記録" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.entries.push({ date: date.value, cat: cat.value.trim(), amount: (+kind.value) * Math.round(+amount.value), memo: memo.value.trim() }); M.entries.sort(function (a, b) { return a.date < b.date ? 1 : -1; }); redraw(); } }, date, kind, cat, amount, memo, h("button", { class: "primary wide", text: "記録" })));
  var month = h("input", { type: "month", "aria-label": "月", value: lgMonth, onchange: function () { lgMonth = month.value; redraw(); } }), es = LOGIC.inMonth(M.entries, lgMonth), amts = es.map(function (e) { return e.amount; });
  var inc = LOGIC.balance(amts.filter(function (x) { return x > 0; })), out = -LOGIC.balance(amts.filter(function (x) { return x < 0; }));
  root.appendChild(h("h2", { text: "残高" }));
  root.appendChild(h("div", { class: "row" }, month, h("span", { class: "big", id: "balance", text: LOGIC.balance(amts) + " 円" }), h("span", { class: "note", id: "count", text: (lgMonth || "全期間") + " · 収入 " + inc + " 円 − 支出 " + out + " 円 · " + es.length + " 件" })));
  var cats = LOGIC.byCategory(es), top = cats.length ? cats[0][1] : 1;
  root.appendChild(h("ul", { id: "cats" }, cats.map(function (c) { return h("li", {}, h("span", { class: "t", text: c[0] }), h("span", { class: "m" }, h("div", { class: "meter", style: "width:" + Math.round(c[1] / top * 100) + "%" })), h("span", { text: c[1] + " 円" })); })));
  root.appendChild(h("h2", { text: "明細" }));
  root.appendChild(h("ul", { id: "list" }, es.map(function (e) { return h("li", {}, h("span", { class: "t", text: (e.amount > 0 ? "+" : "") + e.amount + " 円" }), h("span", { class: "m", text: e.date + " · " + e.cat + (e.memo ? " — " + e.memo : "") }), h("button", { text: "削除", onclick: function () { M.entries.splice(M.entries.indexOf(e), 1); redraw(); } })); })));
  var mk = function (i, label) { var x = h("input", { type: "number", min: 0, step: 1, value: lgPlan[i], "aria-label": label, onchange: function () { lgPlan[i] = Math.max(0, Math.round(+x.value) || 0); redraw(); } }); return h("label", { class: "note" }, label + " ", x); };
  root.appendChild(h("h2", { text: "積立の見通し" }));
  root.appendChild(h("div", { class: "grid2" }, mk(0, "最初の月 (円)"), mk(1, "毎月の増額 (円)"), mk(2, "月数")));
  root.appendChild(h("p", { id: "savings", text: lgPlan[2] + " か月の合計は " + LOGIC.savings(lgPlan[0], lgPlan[1], lgPlan[2]) + " 円です (利息は考えません)。" }));
}
