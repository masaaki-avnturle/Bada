(function () {
  "use strict";
  var K = BadaPenroseKnot, $ = function (id) { return document.getElementById(id); }, NS = "http://www.w3.org/2000/svg";
  function drawBraid(braid) {
    var L = K.layout(braid), box = $("kdiagram"), svg = document.createElementNS(NS, "svg"), n = L.strands, x0 = 30, dx = 44, y0 = 30, dy = 44, rows = Math.max(1, L.rows.length), yb = y0 + rows * dy, right = x0 + (n - 1) * dx;
    function el(name, attrs) { var e = document.createElementNS(NS, name); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); svg.appendChild(e); return e; }
    function X(i) { return x0 + i * dx; }
    svg.setAttribute("viewBox", "0 0 " + L.width + " " + (yb + 30)); svg.setAttribute("width", L.width); svg.setAttribute("height", yb + 30);
    // 閉じる線 (点線)
    for (var i = 0; i < n; i++) { var xr = right + 24 + (n - 1 - i) * 14; el("path", { d: "M" + X(i) + " " + y0 + " C" + X(i) + " " + (y0 - 26 - (n - 1 - i) * 2) + " " + xr + " " + (y0 - 26 - (n - 1 - i) * 2) + " " + xr + " " + y0 + " L" + xr + " " + yb + " C" + xr + " " + (yb + 26 + (n - 1 - i) * 2) + " " + X(i) + " " + (yb + 26 + (n - 1 - i) * 2) + " " + X(i) + " " + yb, "class": "free", "stroke-dasharray": "4 4" }); }
    for (var r = 0; r < rows; r++) {
      var row = L.rows[r], ya = y0 + r * dy, yz = ya + dy;
      for (var s = 0; s < n; s++) { if (row && (s === row.left || s === row.left + 1)) continue; el("line", { x1: X(s), y1: ya, x2: X(s), y2: yz, "class": "wire" }); }
      if (!row) continue;
      var a = X(row.left), b = X(row.left + 1), ym = (ya + yz) / 2, down = "M" + a + " " + ya + " C" + a + " " + ym + " " + b + " " + ym + " " + b + " " + yz, up = "M" + b + " " + ya + " C" + b + " " + ym + " " + a + " " + ym + " " + a + " " + yz;
      el("path", { d: row.sign > 0 ? up : down, "class": "wire" });
      el("path", { d: row.sign > 0 ? down : up, style: "stroke:#151a24;stroke-width:9;fill:none" });
      el("path", { d: row.sign > 0 ? down : up, "class": "wire" });
    }
    box.textContent = ""; box.appendChild(svg); box.setAttribute("aria-label", "組みひもの図: ひも " + n + " 本、交点 " + L.rows.length + " 個");
  }
  function num(v) { return Math.abs(v) < 1e-12 ? "0" : Number(v.toPrecision(10)).toString(); }
  var current = [];
  function go() {
    var pb = K.parseBraid($("braid").value);
    if (pb.error) { $("kout").textContent = pb.error; $("kout").className = "err"; $("tout").textContent = ""; $("cmp").textContent = ""; $("kinfo").textContent = ""; return; }
    var t0 = Date.now(), c = K.combine(pb.braid, $("aval").value), j = c.jones; current = pb.braid; drawBraid(pb.braid); $("kout").className = "";
    if (!c.ok) { $("kout").textContent = "計算できません: " + c.error; $("kout").className = "err"; return; }
    $("kout").textContent = ["組みひも: [" + j.braid.join(", ") + "]", "ひも " + j.strands + " 本 · 交点 " + j.braid.length + " 個 · ねじれ数 w = " + j.writhe + " · 閉じると、輪 " + j.components + " 個" + (j.components > 1 ? " (絡み目)" : " (結び目)"), "",
      "Kauffman の括弧式  ⟨L⟩ = " + j.bracketText, "Jones 多項式      V(t) = " + j.jonesText, "", "原本の jones_show の出力: " + j.show].concat(j.half ? ["  ↑ 輪が偶数個なので、指数は半整数です。原本の jones_show は、指数を整数に切り捨てています。上の V(t) が、切り捨てない形です。"] : []).join("\n");
    var t = c.tensor;
    if (!t.ok) { $("tout").textContent = t.error; $("cmp").textContent = "② が計算できないので、比べられません (① の結果は、そのまま使えます)。"; }
    else {
      $("tout").textContent = ["箱 " + t.boxes + " 個 · 線 " + t.wires + " 本 (全部、縮約する)", "  X = 正の交点 (足 4 本) · Y = 負の交点 (足 4 本) · U = 閉じる線に置く箱 (足 2 本)", "", "添字の式: " + t.einsum, "", "A = " + t.A + " を入れて、PenroseStudio の縮約で計算した数: " + num(t.value)].join("\n");
      $("cmp").textContent = ["① の ⟨L⟩ に A = " + t.A + " を入れた値: " + num(c.bracketAt), "輪 1 つぶんの値 d = −A² − A⁻² = " + num(t.loop), "⟨L⟩ × d = " + num(c.expected), "② の縮約の値 = " + num(t.value), "", c.match ? "✓ 一致しました (差 " + c.diff.toExponential(1) + ")" : "✗ 一致しません (差 " + c.diff.toExponential(2) + ")"].join("\n");
      $("cmp").className = c.match ? "" : "err";
    }
    $("kinfo").textContent = "Bada の手順 " + j.steps + " 回 · " + (Date.now() - t0) + " ミリ秒"; $("kprog").value = j.program;
  }
  K.KNOTS.forEach(function (k, i) { var o = document.createElement("option"); o.value = i; o.textContent = k.name + "  [" + k.braid.join(" ") + "]"; $("kpreset").appendChild(o); });
  $("kpreset").onchange = function () { $("braid").value = K.KNOTS[Number(this.value)].braid.join(" "); go(); };
  $("kgo").onclick = go; $("braid").onkeydown = function (e) { if (e.key === "Enter") go(); };
  function runProg() { var t0 = Date.now(), r = K.run($("kprog").value); $("kprogout").textContent = r.ok ? r.out.join("\n") : "実行できません: " + r.error; $("kprogout").className = r.ok ? "" : "err"; $("kruninfo").textContent = r.ok ? r.out.length + " 回の print · " + r.steps + " 手順 · " + (Date.now() - t0) + " ミリ秒" : ""; }
  $("krun").onclick = runProg; $("kreset").onclick = function () { $("kprog").value = K.program(current); runProg(); };
  $("braid").value = K.KNOTS[0].braid.join(" "); go();
})();
