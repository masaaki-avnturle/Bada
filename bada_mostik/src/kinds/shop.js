/* 型: 販売 — 商品・カート・税込みの合計・在庫の引き当て・注文の履歴 */
/*LOGIC*/
var LOGIC = {
  subtotal: function (lines) { return lines.reduce(function (s, l) { return s + l.price * l.qty; }, 0); },
  // 税込みの合計を分数 [分子, 分母] で返す (切り捨て前の正確な値)
  totalRatio: function (lines, taxPct) { return [LOGIC.subtotal(lines) * (100 + taxPct), 100]; },
  // 支払う金額: 税は 1 円未満を切り捨てる
  total: function (lines, taxPct) { var sub = LOGIC.subtotal(lines), tax = Math.floor(sub * taxPct / 100); return { subtotal: sub, tax: tax, total: sub + tax }; },
  canOrder: function (stock, qty) { return qty >= 1 && qty <= stock; }
};
/*END LOGIC*/
var shMsg = "";
function mountMain(root) {
  var M = store({ products: [], cart: [], orders: [], tax: 10 });
  var name = h("input", { id: "title", placeholder: "商品の名前", required: true, "aria-label": "商品の名前" }), price = h("input", { type: "number", min: 0, step: 1, placeholder: "値段 (円)", required: true, "aria-label": "値段" }), stock = h("input", { type: "number", min: 0, step: 1, placeholder: "在庫", required: true, "aria-label": "在庫" });
  root.appendChild(h("h2", { text: "商品を登録" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); M.products.push({ name: name.value.trim(), price: Math.round(+price.value), stock: Math.round(+stock.value) }); shMsg = ""; redraw(); } }, name, price, stock, h("button", { class: "primary", text: "登録" })));
  root.appendChild(h("h2", { text: "商品" }));
  root.appendChild(h("ul", { id: "list" }, M.products.map(function (p) {
    var inCart = M.cart.filter(function (c) { return c.name === p.name; })[0];
    return h("li", {}, h("span", { class: "t", text: p.name }), h("span", { class: "m", text: p.price + " 円 · 在庫 " + p.stock }),
      h("button", { text: "カートへ", disabled: !LOGIC.canOrder(p.stock, (inCart ? inCart.qty : 0) + 1), onclick: function () { if (inCart) inCart.qty++; else M.cart.push({ name: p.name, price: p.price, qty: 1 }); shMsg = ""; redraw(); } }),
      h("button", { text: "削除", onclick: function () { M.products.splice(M.products.indexOf(p), 1); M.cart = M.cart.filter(function (c) { return c.name !== p.name; }); redraw(); } }));
  })));
  var t = LOGIC.total(M.cart, M.tax);
  var tax = h("select", { "aria-label": "税率", onchange: function () { M.tax = +tax.value; redraw(); } }, [10, 8, 0].map(function (r) { return h("option", { value: r, text: "税 " + r + "%" }); })); tax.value = M.tax;
  root.appendChild(h("h2", { text: "カート" }));
  root.appendChild(h("ul", { id: "cart" }, M.cart.map(function (c) { return h("li", {}, h("span", { class: "t", text: c.name }), h("span", { class: "m", text: c.price + " 円 × " + c.qty }), h("button", { text: "減らす", onclick: function () { if (--c.qty <= 0) M.cart.splice(M.cart.indexOf(c), 1); redraw(); } })); })));
  root.appendChild(h("div", { class: "row" }, tax, h("span", { id: "total", class: "big", text: t.total + " 円" }), h("span", { class: "note", text: "小計 " + t.subtotal + " 円 + 税 " + t.tax + " 円 (1 円未満は切り捨て)" }),
    h("button", { class: "primary", id: "order", text: "注文する", disabled: !M.cart.length, onclick: function () {
      M.cart.forEach(function (c) { var p = M.products.filter(function (x) { return x.name === c.name; })[0]; if (p) p.stock -= c.qty; });
      M.orders.unshift({ date: today(), lines: M.cart, tax: M.tax, total: t.total }); M.cart = []; shMsg = "注文を記録し、在庫を引きました。"; redraw();
    } })));
  root.appendChild(h("p", { class: "msg", id: "msg", text: shMsg }));
  root.appendChild(h("h2", { text: "注文の履歴" }));
  root.appendChild(h("ul", { id: "orders" }, M.orders.map(function (o) { return h("li", {}, h("span", { class: "t", text: o.total + " 円" }), h("span", { class: "m", text: o.date + " · " + o.lines.map(function (l) { return l.name + " × " + l.qty; }).join("、") })); })));
  root.appendChild(h("p", { class: "note", id: "count", text: "注文 " + M.orders.length + " 件 · 売上の合計 " + M.orders.reduce(function (s, o) { return s + o.total; }, 0) + " 円。支払いの処理はしません (記録だけです)。" }));
}
