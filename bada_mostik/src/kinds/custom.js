/* 型: 組み立て — 説明文から読み取った項目と機能 (PLAN.spec) で画面を組み立てる。
 * 項目の型: text 文字 / memo 長い文 / number 数 / money お金 (円) / date 日付 / time 時刻 / choice 分類 / check チェック
 * 数は 100 倍した整数で持つ (小数 2 桁まで)。お金は円の整数。 */
/*LOGIC*/
var LOGIC = {
  sum: function (list) { return list.reduce(function (s, x) { return s + x; }, 0); },
  // 平均を分数 [合計, 件数] で返す
  meanRatio: function (list) { return [LOGIC.sum(list), list.length]; },
  min: function (list) { return Math.min.apply(null, list); }, max: function (list) { return Math.max.apply(null, list); },
  // 済みの割合を分数 [分子, 分母] で返す (百分率)
  percentRatio: function (done, total) { return [done * 100, total]; },
  dayNum: function (ymd) { var p = String(ymd).split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); },
  // 今日 (通し番号) から、その日までの日数。過ぎていれば負
  daysUntil: function (todayNum, targetNum) { return targetNum - todayNum; },
  monthOf: function (ymd) { return String(ymd).slice(0, 7); },
  // 行を key の値でまとめる → [[値, 件数, num の合計]…] (件数の多い順、同じなら値の順)
  groupBy: function (rows, key, num) {
    var m = {}, order = [];
    rows.forEach(function (r) { var k = String(r[key] == null || r[key] === "" ? "(なし)" : r[key]); if (!m[k]) { m[k] = [k, 0, 0]; order.push(k); } m[k][1]++; if (num) m[k][2] += +r[num] || 0; });
    return order.map(function (k) { return m[k]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); });
  },
  filter: function (rows, q) { q = String(q || "").trim().toLowerCase(); return rows.filter(function (r) { return !q || Object.keys(r).map(function (k) { return r[k]; }).join(" ").toLowerCase().indexOf(q) >= 0; }); },
  sortDesc: function (rows, key) { return rows.slice().sort(function (a, b) { return (+b[key] || 0) - (+a[key] || 0); }); },
  sortAsc: function (rows, key) { return rows.slice().sort(function (a, b) { return String(a[key]) < String(b[key]) ? -1 : String(a[key]) > String(b[key]) ? 1 : 0; }); },
  // 抽選: 種から 0〜n−1 の番号を決める
  pick: function (seed, n) { return (seed % 2147483646 + 1) * 48271 % 2147483647 % n; },
  // タイマー: 分と秒を秒に、秒を「分:秒」に
  seconds: function (min, sec) { return min * 60 + sec; },
  clock: function (total) { return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0"); }
};
/*END LOGIC*/
var cuQuery = "", cuPicked = "", cuTimer = null;
function cuShow(f, v) {
  if (v == null || v === "") return "";
  if (f.type === "number") return String(v / 100);
  if (f.type === "money") return v + " 円";
  if (f.type === "check") return v ? "✓" : "—";
  return String(v);
}
function mountMain(root) {
  var S = PLAN.spec, F = S.fields, has = function (id) { return S.features.indexOf(id) >= 0; }, wid = function (id) { return S.widgets.indexOf(id) >= 0; };
  var M = store({ rows: [], count: 0, timerMin: 25, left: 0, running: false }), rows = M.rows, now = LOGIC.dayNum(today());
  var of = function (t) { return F.filter(function (f) { return f.type === t; }); }, nums = F.filter(function (f) { return f.type === "number" || f.type === "money"; });
  var titleF = of("text")[0] || F[0], dateF = of("date")[0], checkF = of("check")[0], groupF = F.filter(function (f) { return f.name === S.group_by; })[0] || of("choice")[0] || (has("group") ? titleF : null);

  /* 部品: タイマー・数取り・抽選 */
  if (wid("timer")) {
    var face = h("span", { class: "big", id: "clock", text: LOGIC.clock(M.left) }), mins = h("input", { type: "number", min: 1, max: 600, value: M.timerMin, "aria-label": "分", onchange: function () { M.timerMin = Math.max(1, Math.round(+mins.value) || 1); save(); } });
    var stop = function () { if (cuTimer) clearInterval(cuTimer); cuTimer = null; M.running = false; };
    var tick = function () { if (M.left > 0) M.left--; if ($("clock")) $("clock").textContent = LOGIC.clock(M.left); if (M.left <= 0) { stop(); if ($("timermsg")) $("timermsg").textContent = "時間になりました。"; } save(); };
    if (M.running && !cuTimer) cuTimer = setInterval(tick, 1000);
    root.appendChild(h("h2", { text: "タイマー" }));
    root.appendChild(h("div", { class: "row" }, mins, h("span", { class: "note", text: "分" }), face,
      h("button", { class: "primary", id: "tstart", text: "始める", onclick: function () { stop(); if (M.left <= 0) M.left = LOGIC.seconds(M.timerMin, 0); M.running = true; cuTimer = setInterval(tick, 1000); redraw(); } }),
      h("button", { id: "tstop", text: "止める", onclick: function () { stop(); redraw(); } }), h("button", { id: "treset", text: "戻す", onclick: function () { stop(); M.left = 0; redraw(); } })));
    root.appendChild(h("p", { class: "msg", id: "timermsg", text: M.running ? "計っています。" : "" }));
  }
  if (wid("counter")) {
    root.appendChild(h("h2", { text: "数取り" }));
    root.appendChild(h("div", { class: "row" }, h("button", { id: "minus", text: "− 1", onclick: function () { M.count = Math.max(0, M.count - 1); redraw(); } }), h("span", { class: "big", id: "counter", text: M.count }),
      h("button", { class: "primary", id: "plus", text: "+ 1", onclick: function () { M.count++; redraw(); } }), h("button", { id: "czero", text: "0 に戻す", onclick: function () { M.count = 0; redraw(); } })));
  }
  if (!F.length) return;

  /* 入力 */
  var inputs = {};
  var form = h("form", { onsubmit: function (e) {
    e.preventDefault(); var r = {};
    F.forEach(function (f) { var el = inputs[f.name]; r[f.name] = f.type === "check" ? el.checked : f.type === "number" ? Math.round(+el.value * 100) : f.type === "money" ? Math.round(+el.value) : el.value.trim(); });
    rows.unshift(r); cuPicked = ""; redraw();
  } });
  F.forEach(function (f, i) {
    var el, common = { "aria-label": f.name, placeholder: f.name };
    if (i === 0) common.id = "title";
    if (f.type === "memo") { common.class = "wide"; common.rows = 2; el = h("textarea", common); }
    else if (f.type === "check") { el = h("input", { type: "checkbox", "aria-label": f.name }); inputs[f.name] = el; form.appendChild(h("label", { class: "note" }, el, " " + f.name)); return; }
    else if (f.type === "choice") { common.list = "dl-" + i; el = h("input", common); form.appendChild(h("datalist", { id: "dl-" + i }, LOGIC.groupBy(rows, f.name).map(function (g) { return h("option", { value: g[0] }); }))); }
    else { common.type = f.type === "number" || f.type === "money" ? "number" : f.type === "date" ? "date" : f.type === "time" ? "time" : "text"; if (common.type === "number") common.step = f.type === "money" ? "1" : "0.01"; if (f.type === "date") common.value = today(); if (f === titleF || f.type === "number" || f.type === "money" || f.type === "date") common.required = true; el = h("input", common); }
    inputs[f.name] = el; form.appendChild(el);
  });
  form.appendChild(h("button", { class: "primary wide", text: "追加" }));
  root.appendChild(h("h2", { text: "記録を追加" })); root.appendChild(form);

  /* 抽選 */
  if (wid("random")) {
    root.appendChild(h("h2", { text: "抽選" }));
    root.appendChild(h("div", { class: "row" }, h("button", { class: "primary", id: "pick", text: "1 つ選ぶ", disabled: !rows.length, onclick: function () { cuPicked = cuShow(titleF, rows[LOGIC.pick(Date.now() % 1000000007, rows.length)][titleF.name]); redraw(); } }), h("span", { class: "big", id: "picked", text: cuPicked })));
  }

  /* 一覧: 並べ方は、ランキング → 数の大きい順、期限 → 日付の早い順、ほかは新しい順 */
  var list = h("ul", { id: "list" }), count = h("p", { class: "note", id: "count" });
  function draw() {
    var shown = LOGIC.filter(rows, cuQuery);
    if (has("rank") && nums[0]) shown = LOGIC.sortDesc(shown, nums[0].name); else if (has("countdown") && dateF) shown = LOGIC.sortAsc(shown, dateF.name);
    list.textContent = "";
    shown.forEach(function (r, i) {
      var rest = F.filter(function (f) { return f !== titleF && f !== checkF && r[f.name] !== "" && r[f.name] != null; }).map(function (f) { return f.name + " " + cuShow(f, r[f.name]); }).join(" · ");
      if (has("countdown") && dateF && r[dateF.name]) { var dd = LOGIC.daysUntil(now, LOGIC.dayNum(r[dateF.name])); rest += " · " + (dd > 0 ? "あと " + dd + " 日" : dd === 0 ? "今日" : -dd + " 日前"); }
      list.appendChild(h("li", {}, has("rank") && nums[0] ? h("span", { class: "chip", text: (i + 1) + " 位" }) : null, h("span", { class: "t", text: cuShow(titleF, r[titleF.name]) }), h("span", { class: "m", text: rest }),
        checkF ? h("button", { text: r[checkF.name] ? "済み" : "未了", "data-state": r[checkF.name] ? "2" : "0", onclick: function () { r[checkF.name] = !r[checkF.name]; redraw(); } }) : null,
        h("button", { text: "削除", onclick: function () { rows.splice(rows.indexOf(r), 1); redraw(); } })));
    });
    count.textContent = shown.length + " 件 (全 " + rows.length + " 件)";
  }
  root.appendChild(h("h2", { text: "記録" }));
  root.appendChild(h("input", { class: "wide", type: "search", placeholder: "検索", "aria-label": "検索", value: cuQuery, oninput: function () { cuQuery = this.value; draw(); } }));
  root.appendChild(list); root.appendChild(count); draw();

  /* 集計 */
  var stats = [];
  if (checkF && rows.length) { var dn = rows.filter(function (r) { return r[checkF.name]; }).length, pr = LOGIC.percentRatio(dn, rows.length); stats.push(h("li", { id: "done" }, h("span", { class: "t", text: checkF.name }), h("span", { class: "m", text: dn + " / " + rows.length + " 件 (" + Math.round(pr[0] / pr[1]) + "%)" }))); }
  nums.forEach(function (f) {
    var vs = rows.map(function (r) { return r[f.name]; }).filter(function (v) { return typeof v === "number" && isFinite(v); }); if (!vs.length) return;
    var unit = f.type === "money" ? 1 : 100, mr = LOGIC.meanRatio(vs), parts = [];
    if (has("sum")) parts.push("合計 " + LOGIC.sum(vs) / unit); if (has("avg")) parts.push("平均 " + Math.round(mr[0] / mr[1] / unit * 100) / 100); if (has("minmax")) parts.push("最小 " + LOGIC.min(vs) / unit + " · 最大 " + LOGIC.max(vs) / unit);
    stats.push(h("li", { "data-stat": f.name }, h("span", { class: "t", text: f.name }), h("span", { class: "m", text: parts.join(" · ") + (f.type === "money" ? " 円" : "") })));
  });
  if (stats.length) { root.appendChild(h("h2", { text: "集計" })); root.appendChild(h("ul", { id: "stats" }, stats)); }
  var table = function (id, title, groups, unit) {
    root.appendChild(h("h2", { text: title }));
    root.appendChild(h("ul", { id: id }, groups.map(function (g) { return h("li", {}, h("span", { class: "t", text: g[0] }), h("span", { class: "m", text: g[1] + " 件" + (nums[0] ? " · " + nums[0].name + "の合計 " + g[2] / unit + " · 平均 " + Math.round(g[2] / g[1] / unit * 100) / 100 : "") })); })));
  };
  var u0 = nums[0] && nums[0].type === "number" ? 100 : 1;
  if (has("group") && groupF && rows.length) table("groups", groupF.name + "ごと", LOGIC.groupBy(rows, groupF.name, nums[0] && nums[0].name), u0);
  if (has("month") && dateF && rows.length) table("months", "月ごと", LOGIC.groupBy(rows.map(function (r) { var c = { m: LOGIC.monthOf(r[dateF.name]) }; if (nums[0]) c.v = r[nums[0].name]; return c; }), "m", nums[0] && "v").sort(function (a, b) { return a[0] < b[0] ? 1 : -1; }), u0);
  if (has("chart") && dateF && nums[0]) {
    var pts = LOGIC.sortAsc(rows.filter(function (r) { return r[dateF.name] && typeof r[nums[0].name] === "number"; }), dateF.name), vs2 = pts.map(function (r) { return r[nums[0].name]; });
    root.appendChild(h("h2", { text: nums[0].name + "のグラフ (" + dateF.name + "の順)" }));
    if (vs2.length >= 2) {
      var lo = LOGIC.min(vs2), span = LOGIC.max(vs2) - lo || 1, W = 600, H = 160, ns = "http:" + "//www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), line = document.createElementNS(ns, "polyline");
      svg.setAttribute("class", "chart"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("id", "chart");
      line.setAttribute("points", vs2.map(function (v, i) { return (10 + i * (W - 20) / (vs2.length - 1)).toFixed(1) + "," + (H - 15 - (v - lo) * (H - 30) / span).toFixed(1); }).join(" "));
      line.setAttribute("fill", "none"); line.setAttribute("stroke", "#7ab0ff"); line.setAttribute("stroke-width", "2"); svg.appendChild(line); root.appendChild(svg);
    } else root.appendChild(h("p", { class: "note", text: "2 件以上の記録があると、グラフが出ます。" }));
  }
}
