/* 型: リーマン予想解析 — 臨界線上の Z(t) を計算して零点を求め、個数を理論値や偏角の原理と比べる。
 * 確かめるのは、決めた高さまでの有限の範囲を、倍精度の数値計算で、である。リーマン予想の証明ではない。
 *   Z(t) = e^{iθ(t)} ζ(1/2 + it) は実数で、その零点が ζ の臨界線上の零点。
 *   ζ は 2 つの方法で計算する: オイラー・マクローリンの式 (どの s でも使える。手間は t に比例) と、
 *   リーマン・ジーゲルの式 (臨界線の上だけ。手間は √t に比例)。 */
/*LOGIC*/
var LOGIC = {
  // ベルヌーイ数 B2, B4 … B12 (分数 [分子, 分母])
  BERN: [[1, 6], [-1, 30], [1, 42], [-1, 30], [5, 66], [-691, 2730]],
  bern: function (k) { return LOGIC.BERN[k - 1]; },
  // リーマン・ジーゲルの θ(t) (漸近展開。t ≥ 5 で使う)
  theta: function (t) { return t / 2 * Math.log(t / (2 * Math.PI)) - t / 2 - Math.PI / 8 + 1 / (48 * t) + 7 / (5760 * t * t * t) + 31 / (80640 * Math.pow(t, 5)); },
  // ζ(σ + it) を [実部, 虚部] で返す (オイラー・マクローリンの式。s = 1 を除く)
  zeta: function (sig, t) {
    var N = Math.ceil(Math.abs(t)) + 12, re = 0, im = 0, n, r, a, ln = Math.log(N);
    for (n = 1; n < N; n++) { r = Math.pow(n, -sig); a = t * Math.log(n); re += r * Math.cos(a); im -= r * Math.sin(a); }
    var pr = Math.pow(N, -sig), pc = pr * Math.cos(t * ln), ps = -pr * Math.sin(t * ln);       // N^(−s)
    var d = (sig - 1) * (sig - 1) + t * t, qr = (pc * (sig - 1) + ps * t) / d * N, qi = (ps * (sig - 1) - pc * t) / d * N;   // N^(1−s) / (s − 1)
    re += qr + pc / 2; im += qi + ps / 2;
    // Σ B2k / (2k)! · s (s+1) … (s+2k−2) · N^(−s−2k+1)
    var tr = pc / N, ti = ps / N, fr = sig, fi = t, fact = 2, k, j, x, y;
    for (k = 1; k <= 6; k++) {
      var b = LOGIC.BERN[k - 1][0] / LOGIC.BERN[k - 1][1] / fact;
      re += b * (fr * tr - fi * ti); im += b * (fr * ti + fi * tr);
      for (j = 2 * k - 1; j <= 2 * k; j++) { x = fr * (sig + j) - fi * t; y = fr * t + fi * (sig + j); fr = x; fi = y; }
      fact *= (2 * k + 1) * (2 * k + 2); tr /= N * N; ti /= N * N;
    }
    return [re, im];
  },
  // Z(t) をオイラー・マクローリンの式から
  zEM: function (t) { var z = LOGIC.zeta(0.5, t), th = LOGIC.theta(t); return Math.cos(th) * z[0] - Math.sin(th) * z[1]; },
  // リーマン・ジーゲルの式の補正項のもと Ψ(u) = −cos(2πu² − 5π/8) / cos(2πu) (u = p − 1/2) の、べき級数の係数。
  psi: null,
  // 係数は、複素平面の円 |u| = 1 の上の値から求める (コーシーの積分。割り算の級数より丸めに強い)
  psiSeries: function () {
    if (LOGIC.psi) return LOGIC.psi;
    var M = 128, K = 44, q = [], k, j, ccos = function (x, y) { return [Math.cos(x) * Math.cosh(y), -Math.sin(x) * Math.sinh(y)]; }, vals = [];
    for (j = 0; j < M; j++) {
      var ph = 2 * Math.PI * (j + 0.5) / M, x = Math.cos(ph), y = Math.sin(ph), n = ccos(2 * Math.PI * (x * x - y * y) - 5 * Math.PI / 8, 4 * Math.PI * x * y), d = ccos(2 * Math.PI * x, 2 * Math.PI * y), dd = d[0] * d[0] + d[1] * d[1];
      vals.push([-(n[0] * d[0] + n[1] * d[1]) / dd, -(n[1] * d[0] - n[0] * d[1]) / dd, ph]);
    }
    for (k = 0; k <= K; k++) { var v = 0; for (j = 0; j < M; j++) v += vals[j][0] * Math.cos(k * vals[j][2]) + vals[j][1] * Math.sin(k * vals[j][2]); q.push(k % 2 ? 0 : v / M); }
    return (LOGIC.psi = q);
  },
  // Ψ の d 階の導関数
  psiD: function (u, d) { var q = LOGIC.psiSeries(), v = 0, k, j, c; for (k = q.length - 1; k >= d; k--) { c = q[k]; for (j = 0; j < d; j++) c *= k - j; v = v * u + c; } return v; },
  // Z(t) をリーマン・ジーゲルの式から (補正は 3 項)
  zRS: function (t) {
    var a = t / (2 * Math.PI), ra = Math.sqrt(a), N = Math.floor(ra), u = ra - N - 0.5, th = LOGIC.theta(t), s = 0, n, P2 = Math.PI * Math.PI;
    for (n = 1; n <= N; n++) s += Math.cos(th - t * Math.log(n)) / Math.sqrt(n);
    var c0 = LOGIC.psiD(u, 0), c1 = -LOGIC.psiD(u, 3) / (96 * P2), c2 = LOGIC.psiD(u, 2) / (64 * P2) + LOGIC.psiD(u, 6) / (18432 * P2 * P2);
    return 2 * s + (N % 2 ? 1 : -1) * Math.pow(a, -0.25) * (c0 + c1 / ra + c2 / a);
  },
  // 低いところは正確なオイラー・マクローリン、高いところは速いリーマン・ジーゲル
  Z: function (t) { return t < 200 ? LOGIC.zEM(t) : LOGIC.zRS(t); },
  // 高さ T までの零点の個数の主要項 θ(T)/π + 1 (実際の個数との差が S(T))
  mainCount: function (T) { return T < 5 ? 0 : LOGIC.theta(T) / Math.PI + 1; },
  // a < t < b の零点 (Z の符号の変化を二分法で詰める)。刻みは、零点の平均の間隔の 1/8 より細かくする
  zeros: function (a, b, fine) {
    var out = [], t = Math.max(a, 1), p = LOGIC.Z(t), step, u, q, lo, hi, fl, mid, fm, i;
    while (t < b) {
      step = Math.min(0.25, 2 * Math.PI / Math.log(Math.max(t, 10) / (2 * Math.PI)) / 8) / (fine || 1);
      u = Math.min(t + step, b); q = LOGIC.Z(u);
      if (p === 0 || p * q < 0) {
        lo = t; hi = u; fl = p;
        for (i = 0; i < 48 && hi - lo > 1e-11; i++) { mid = (lo + hi) / 2; fm = LOGIC.Z(mid); if (fl * fm <= 0) hi = mid; else { lo = mid; fl = fm; } }
        out.push((lo + hi) / 2);
      }
      t = u; p = q;
    }
    return out;
  },
  zetaRounded: function (sig, t, digits) { return LOGIC.zeta(sig, t).map(function (v) { return LOGIC.round(v, digits) + 0; }); },
  round: function (x, digits) { var m = Math.pow(10, digits); return Math.round(x * m) / m; },
  zerosRounded: function (a, b, digits) { return LOGIC.zeros(a, b).map(function (z) { return LOGIC.round(z, digits); }); },
  count: function (a, b) { return LOGIC.zeros(a, b).length; },
  // 偏角の原理: 長方形 −1 ≤ σ ≤ 2、a ≤ t ≤ b の中にある ζ の零点の個数 (臨界線の外にあるものも数える)。[個数, 整数からのずれ]
  stripCount: function (a, b) {
    var path = [[2, a, 2, b], [2, b, -1, b], [-1, b, -1, a], [-1, a, 2, a]], total = 0;
    path.forEach(function (sg) {
      var len = Math.abs(sg[2] - sg[0]) + Math.abs(sg[3] - sg[1]), x = 0, h = 0.02, z = LOGIC.zeta(sg[0], sg[1]), ar = Math.atan2(z[1], z[0]);
      while (x < len) {
        var nx = Math.min(len, x + h), f = nx / len, w = LOGIC.zeta(sg[0] + (sg[2] - sg[0]) * f, sg[1] + (sg[3] - sg[1]) * f), an = Math.atan2(w[1], w[0]), d = an - ar;
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        if (Math.abs(d) > 0.4 && h > 1e-7) { h /= 2; continue; }
        total += d; x = nx; ar = an; h = Math.min(h * 1.5, 0.05);
      }
    });
    var n = total / (2 * Math.PI);
    return [Math.round(n), LOGIC.round(Math.abs(n - Math.round(n)), 6)];
  },
  // グラム点 g_n: θ(g_n) = nπ (ニュートン法)
  gram: function (n) { var t = Math.max(18, 2 * Math.PI * Math.exp(1 + 0.3 * Math.log(1 + n))), i; for (i = 0; i < 60; i++) t -= (LOGIC.theta(t) - n * Math.PI) / (0.5 * Math.log(t / (2 * Math.PI))); return t; },
  // 零点の間隔: [最小, 平均, 最大]
  gaps: function (zs) { var mn = Infinity, mx = 0, i, g; for (i = 1; i < zs.length; i++) { g = zs[i] - zs[i - 1]; if (g < mn) mn = g; if (g > mx) mx = g; } return zs.length < 2 ? [0, 0, 0] : [mn, (zs[zs.length - 1] - zs[0]) / (zs.length - 1), mx]; }
};
/*END LOGIC*/
var rhRes = null, rhPt = null, rhStrip = null;
function mountMain(root) {
  var M = store({ a: 0, b: 100, t: 14.134725 }), num = function (id, label, v, max) { return h("input", { id: id, type: "number", step: "any", min: 0, max: max, value: v, "aria-label": label, required: true }); };
  var a = num("from", "下限", M.a, 9990), b = num("title", "上限", M.b, 10000);
  root.appendChild(h("h2", { text: "零点を探す — 臨界線 Re s = 1/2 の上、下限 < t < 上限 (10000 まで)" }));
  root.appendChild(h("form", { onsubmit: function (e) {
    e.preventDefault(); M.a = Math.max(0, +a.value || 0); M.b = Math.min(10000, Math.max(M.a + 1, +b.value || 0)); rhStrip = null;
    var zs = LOGIC.zeros(M.a, M.b), want = LOGIC.mainCount(M.b) - LOGIC.mainCount(M.a), fine = 1;
    // 見つけた数が主要項より 1.5 以上少なければ、近い零点を見落としたかもしれないので、刻みを細かくして探し直す
    while (want - zs.length > 1.5 && fine < 16) { fine *= 4; zs = LOGIC.zeros(M.a, M.b, fine); }
    rhRes = { a: M.a, b: M.b, zs: zs, want: want, fine: fine }; redraw();
  } }, a, b, h("button", { class: "primary wide", text: "探す" })));
  if (rhRes) {
    var zs = rhRes.zs, g = LOGIC.gaps(zs), diff = zs.length - rhRes.want, mid = (rhRes.a + rhRes.b) / 2;
    root.appendChild(h("p", { class: "msg", id: "count", text: "零点 " + zs.length + " 個 (" + rhRes.a + " < t < " + rhRes.b + ")。個数の主要項 θ(T)/π + 1 の差は " + rhRes.want.toFixed(2) + "、見つけた数との差 (S(T) の差) は " + diff.toFixed(2) + (Math.abs(diff) < 1.5 ? " — つじつまが合う" : " — 合わない (見落としがあるかもしれない)") + "。" }));
    if (zs.length > 1) root.appendChild(h("p", { class: "note", id: "gaps", text: "間隔: 最小 " + g[0].toFixed(4) + " · 平均 " + g[1].toFixed(4) + " · 最大 " + g[2].toFixed(4) + "。理論の平均 2π / ln(t/2π) は、範囲のまん中で " + (2 * Math.PI / Math.log(Math.max(mid, 10) / (2 * Math.PI))).toFixed(4) + "。" }));
    // Z(t) のグラフ (範囲の最初の 60 まで)
    var W = 600, H = 180, hi = Math.min(rhRes.b, rhRes.a + 60), lo = Math.max(rhRes.a, 1), n = 480, pts = [], top = 0, i, v;
    for (i = 0; i <= n; i++) { v = LOGIC.Z(lo + (hi - lo) * i / n); pts.push(v); if (Math.abs(v) > top) top = Math.abs(v); }
    var ns = "http:" + "//www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), mk = function (tag, at) { var e = document.createElementNS(ns, tag); for (var k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
    svg.setAttribute("class", "chart"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("id", "chart");
    mk("line", { x1: 0, x2: W, y1: H / 2, y2: H / 2, stroke: "#5a6478", "stroke-width": 1 });
    mk("polyline", { fill: "none", stroke: "#7ab0ff", "stroke-width": 1.5, points: pts.map(function (y, j) { return (j * W / n).toFixed(1) + "," + (H / 2 - y / (top || 1) * (H / 2 - 8)).toFixed(1); }).join(" ") });
    zs.filter(function (z) { return z <= hi; }).forEach(function (z) { mk("circle", { cx: ((z - lo) / (hi - lo) * W).toFixed(1), cy: H / 2, r: 3, fill: "#ffb86b" }); });
    root.appendChild(h("h2", { text: "Z(t) のグラフ (" + lo + " ≤ t ≤ " + hi + "。丸が零点)" })); root.appendChild(svg);
    root.appendChild(h("h2", { text: "零点の一覧" + (zs.length > 200 ? " (最初の 200 個)" : "") }));
    root.appendChild(h("ol", { id: "list", class: "cols" }, zs.slice(0, 200).map(function (z) { return h("li", { text: "t = " + z.toFixed(z < 200 ? 8 : 5) }); })));
    // 偏角の原理: 臨界線の外も含めて数える
    root.appendChild(h("h2", { text: "臨界線の外に零点が無いか (偏角の原理)" }));
    root.appendChild(h("div", { class: "row" }, h("button", { id: "strip", text: "帯の中の零点を数える", disabled: rhRes.b > 500, onclick: function () { var lo2 = Math.max(rhRes.a, 1); rhStrip = { v: LOGIC.stripCount(lo2, rhRes.b), a: lo2 }; redraw(); } }),
      h("span", { class: "note", text: rhRes.b > 500 ? "上限が 500 以下のときに使えます (手間が上限の 2 乗に比例するため)。" : "長方形 −1 ≤ Re s ≤ 2 を一周して、ζ の偏角の変化を数えます。" })));
    if (rhStrip) { var on = zs.filter(function (z) { return z > rhStrip.a; }).length; root.appendChild(h("p", { class: "msg", id: "stripmsg", text: "帯の中の零点 " + rhStrip.v[0] + " 個 (整数からのずれ " + rhStrip.v[1] + ")、臨界線の上の零点 " + on + " 個。" + (rhStrip.v[0] === on ? "同じ数なので、この範囲の零点はすべて臨界線の上にあり、重なっていない (数値計算の範囲で)。" : "数が合わない。境目に零点が近いか、見落としがある。") })); }
  }
  /* 1 点の値 */
  var t1 = num("point", "t", M.t, 10000);
  root.appendChild(h("h2", { text: "1 点での値 — 2 つの計算法を比べる" }));
  root.appendChild(h("div", { class: "row" }, t1, h("button", { id: "eval", text: "計算", onclick: function () { M.t = Math.min(10000, Math.max(5, +t1.value || 5)); var z = LOGIC.zeta(0.5, M.t); rhPt = { t: M.t, em: LOGIC.zEM(M.t), rs: LOGIC.zRS(M.t), abs: Math.sqrt(z[0] * z[0] + z[1] * z[1]) }; redraw(); } })));
  if (rhPt) root.appendChild(h("p", { class: "msg", id: "pointmsg", text: "t = " + rhPt.t + ": Z(t) = " + rhPt.em.toFixed(8) + " (オイラー・マクローリン)、" + rhPt.rs.toFixed(8) + " (リーマン・ジーゲル)。差 " + Math.abs(rhPt.em - rhPt.rs).toExponential(1) + "。|ζ(1/2 + it)| = " + rhPt.abs.toFixed(8) }));
  root.appendChild(h("p", { class: "note", text: "倍精度の数値計算で、決めた範囲を確かめるものです。丸めの誤差の厳密な評価はしていません。リーマン予想 (すべての非自明な零点が臨界線の上にある) の証明でも反証でもありません。" }));
}
