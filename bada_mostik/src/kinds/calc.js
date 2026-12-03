/* 型: 電卓 — 分数のまま正確に計算する (小数に丸めない) */
/*LOGIC*/
var LOGIC = {
  gcd: function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; },
  norm: function (n, d) { if (d === 0) throw new Error("0 では割れません"); if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw new Error("数が大きすぎます"); var g = LOGIC.gcd(n, d) * (d < 0 ? -1 : 1); return [n / g, d / g]; },
  // 式 (整数、+ − × ÷、かっこ) を計算して、約分した分数 [分子, 分母] を返す
  calc: function (text) {
    var s = String(text).replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-"), i = 0;
    function atom() {
      if (s[i] === "(") { i++; var v = expr(); if (s[i] !== ")") throw new Error("かっこが閉じていません"); i++; return v; }
      if (s[i] === "-") { i++; var a = atom(); return [-a[0], a[1]]; }
      var st = i; while (i < s.length && s[i] >= "0" && s[i] <= "9") i++;
      if (st === i) throw new Error(i < s.length ? "読めない文字: " + s[i] : "式が途中で終わっています");
      return LOGIC.norm(+s.slice(st, i), 1);
    }
    function term() { var v = atom(); while (s[i] === "*" || s[i] === "/") { var op = s[i++], w = atom(); v = op === "*" ? LOGIC.norm(v[0] * w[0], v[1] * w[1]) : LOGIC.norm(v[0] * w[1], v[1] * w[0]); } return v; }
    function expr() { var v = term(); while (s[i] === "+" || s[i] === "-") { var op = s[i++], w = term(); v = LOGIC.norm(op === "+" ? v[0] * w[1] + w[0] * v[1] : v[0] * w[1] - w[0] * v[1], v[1] * w[1]); } return v; }
    if (!s) throw new Error("式がありません");
    var r = expr(); if (i < s.length) throw new Error("読めない文字: " + s[i]); return r;
  },
  show: function (r) { return r[1] === 1 ? String(r[0]) : r[0] + "/" + r[1]; }
};
/*END LOGIC*/
var clMsg = "";
function mountMain(root) {
  var M = store({ history: [] }), input = h("input", { id: "title", class: "wide", placeholder: "例: 1/3 + 1/6   (2/3) * (9/4) - 5/6", required: true, "aria-label": "式", autocomplete: "off" });
  root.appendChild(h("h2", { text: "分数のまま計算する" }));
  root.appendChild(h("form", { onsubmit: function (e) {
    e.preventDefault();
    try { var r = LOGIC.calc(input.value); M.history.unshift({ expr: input.value.trim(), value: LOGIC.show(r), approx: r[1] === 1 ? "" : String(Math.round(r[0] / r[1] * 1e6) / 1e6) }); M.history = M.history.slice(0, 50); clMsg = ""; }
    catch (err) { clMsg = "計算できません: " + err.message; }
    redraw();
  } }, input, h("button", { class: "primary wide", text: "計算" })));
  root.appendChild(h("p", { class: "msg", id: "msg", text: clMsg }));
  var top = M.history[0];
  if (top) root.appendChild(h("div", { class: "card" }, h("p", { class: "note", text: top.expr + " =" }), h("p", { class: "big", id: "result", text: top.value }), top.approx ? h("p", { class: "note", text: "小数ではおよそ " + top.approx }) : null));
  root.appendChild(h("h2", { text: "履歴" }));
  root.appendChild(h("ul", { id: "list" }, M.history.map(function (x) { return h("li", {}, h("span", { class: "t", text: x.value }), h("span", { class: "m", text: x.expr }), h("button", { text: "削除", onclick: function () { M.history.splice(M.history.indexOf(x), 1); redraw(); } })); })));
  root.appendChild(h("p", { class: "note", id: "count", text: "履歴 " + M.history.length + " 件。使えるのは整数、+ − × ÷ (* と / でもよい)、かっこです。答えは約分した分数で出ます。" }));
}
