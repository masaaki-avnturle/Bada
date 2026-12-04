/* 型: 資料 — 参考文献 (PDF・Word・ソースコード・文書) から取り出した文章を、アプリの中に入れて使う。
 * 言葉で探す、よく出てくる言葉を数える、しおりを付ける、文献にあった式に数を入れて計算する、自分の資料を足す。
 * 文章の中身を理解するわけではない (言葉が含まれるかどうかを調べるだけ)。資料は PLAN.library にある。 */
/*LOGIC*/
var LOGIC = {
  // 文章を段落に分ける。長い段落は、文の終わり (。．.!?) で max 文字までに切る
  split: function (text, max) {
    max = max || 400; var out = [];
    String(text || "").split(/\r?\n+/).forEach(function (p) {
      p = p.replace(/[ \t]+/g, " ").trim();
      while (p.length > max) { var cut = -1, re = /[。．！？!?]|\. /g, m; while ((m = re.exec(p)) && m.index < max) if (m.index >= max / 4) cut = m.index + 1; if (cut < 0) cut = max; out.push(p.slice(0, cut).trim()); p = p.slice(cut).trim(); }
      if (p) out.push(p);
    });
    return out;
  },
  words: function (q) { return String(q || "").toLowerCase().split(/[\s　]+/).filter(Boolean); },
  // 探す言葉 (空白で区切った言葉のすべて) を含む段落の番号
  find: function (passages, q) {
    var ws = LOGIC.words(q), out = []; if (!ws.length) return out;
    passages.forEach(function (p, i) { var t = String(p).toLowerCase(); if (ws.every(function (w) { return t.indexOf(w) >= 0; })) out.push(i); });
    return out;
  },
  // 言葉が出てくる回数 (すべての段落の合計)
  count: function (passages, word) {
    var w = String(word || "").toLowerCase(), n = 0; if (!w) return 0;
    passages.forEach(function (p) { var t = String(p).toLowerCase(), i = t.indexOf(w); while (i >= 0) { n++; i = t.indexOf(w, i + w.length); } });
    return n;
  },
  // よく出てくる言葉: カタカナ 3 文字以上、漢字 2〜8 文字、英語 4 文字以上 → [[言葉, 回数]…] (回数の多い順、同じなら言葉の順)
  terms: function (text, n) {
    var stop = { "this": 1, that: 1, "with": 1, from: 1, which: 1, have: 1, were: 1, been: 1, their: 1, there: 1, these: 1, those: 1, will: 1, would: 1, could: 1, should: 1, than: 1, then: 1, they: 1, them: 1, when: 1, where: 1, what: 1, into: 1, such: 1, also: 1, each: 1, more: 1, most: 1, some: 1, only: 1, over: 1, about: 1, between: 1, other: 1, using: 1, used: 1, does: 1, here: 1, page: 1, line: 1 };
    var m = {}, order = [];
    (String(text || "").match(/[ァ-ヺー]{3,}|[一-鿿々]{2,8}|[A-Za-z][A-Za-z-]{3,}/g) || []).forEach(function (w) { if (/^[A-Za-z]/.test(w)) { w = w.toLowerCase(); if (stop[w]) return; } if (!(w in m)) { m[w] = 0; order.push(w); } m[w]++; });
    return order.map(function (w) { return [w, m[w]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); }).slice(0, n || 20);
  },
  // 段落の中の、探す言葉のまわり (前後 width 文字)
  around: function (p, q, width) {
    var t = String(p), ws = LOGIC.words(q), i = ws.length ? t.toLowerCase().indexOf(ws[0]) : -1; width = width || 60;
    if (i < 0 || t.length <= 2 * width) return t.slice(0, 2 * width) + (t.length > 2 * width ? "…" : "");
    var s = Math.max(0, i - width), e = Math.min(t.length, i + ws[0].length + width);
    return (s > 0 ? "…" : "") + t.slice(s, e) + (e < t.length ? "…" : "");
  },
  // 式の読み方をそろえる (× ÷ − · を * / - * に)
  tidy: function (expr) { return String(expr).replace(/\s+/g, "").replace(/[×·⋅∗]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/π/g, "pi"); },
  FUNCS: { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log, ln: Math.log, abs: Math.abs },
  // 式に出てくる変数の名前 (関数と pi を除く、出てきた順)
  vars: function (expr) {
    var out = []; (LOGIC.tidy(expr).match(/[A-Za-z_Ͱ-Ͽ][A-Za-z0-9_Ͱ-Ͽ]*/g) || []).forEach(function (v) { if (!LOGIC.FUNCS[v] && v !== "pi" && out.indexOf(v) < 0) out.push(v); });
    return out;
  },
  // 式 (数、変数、+ - * / ^、かっこ、sqrt などの関数) に、変数の値 vals を入れて計算する
  value: function (expr, vals) {
    var s = LOGIC.tidy(expr), i = 0; vals = vals || {};
    function atom() {
      var m, v;
      if (s[i] === "(") { i++; v = sum(); if (s[i] !== ")") throw new Error("かっこが閉じていません"); i++; return v; }
      if (s[i] === "-") { i++; return -power(); }
      if (s[i] === "+") { i++; return power(); }
      if ((m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)))) { i += m[0].length; return +m[0]; }
      if ((m = /^[A-Za-z_Ͱ-Ͽ][A-Za-z0-9_Ͱ-Ͽ]*/.exec(s.slice(i)))) {
        i += m[0].length;
        if (LOGIC.FUNCS[m[0]] && s[i] === "(") { i++; v = sum(); if (s[i] !== ")") throw new Error("かっこが閉じていません"); i++; return LOGIC.FUNCS[m[0]](v); }
        if (m[0] === "pi") return Math.PI;
        if (!(m[0] in vals) || vals[m[0]] === "" || isNaN(+vals[m[0]])) throw new Error(m[0] + " の値がありません");
        return +vals[m[0]];
      }
      throw new Error(i < s.length ? "読めない文字: " + s[i] : "式が途中で終わっています");
    }
    function power() { var v = atom(); if (s[i] === "^") { i++; v = Math.pow(v, s[i] === "-" ? (i++, -power()) : power()); } return v; }
    function prod() { var v = power(); while (s[i] === "*" || s[i] === "/") { var op = s[i++], w = power(); v = op === "*" ? v * w : v / w; } return v; }
    function sum() { var v = prod(); while (s[i] === "+" || s[i] === "-") { var op = s[i++], w = prod(); v = op === "+" ? v + w : v - w; } return v; }
    if (!s) throw new Error("式がありません");
    var r = sum(); if (i < s.length) throw new Error("読めない文字: " + s[i]);
    if (!isFinite(r)) throw new Error("計算できません (0 で割るなど)");
    return Math.round(r * 1e9) / 1e9 + 0;
  },
  // 「左辺 = 右辺」の右辺が計算できる形なら、右辺を返す。そうでなければ ""
  rhs: function (formula) {
    var t = String(formula), k = t.indexOf("="); if (k < 0 || t.indexOf("=", k + 1) >= 0) return "";
    var r = t.slice(k + 1).trim(), vs = LOGIC.vars(r), vals = {}; if (!r || vs.length > 6) return "";
    vs.forEach(function (v, j) { vals[v] = j + 2; });
    try { LOGIC.value(r, vals); return r; } catch (e) { return ""; }
  }
};
/*END LOGIC*/
var lbQuery = "", lbOpen = {}, lbVals = {};
function mountMain(root) {
  var Lb = PLAN.library || { refs: [], focus: [], terms: [] }, refs = Lb.refs || [], M = store({ marks: [], own: [] });
  var all = [], names = refs.map(function (r) { return r.name; }).concat("自分で足した資料");
  refs.forEach(function (r, ri) { (r.passages || []).forEach(function (p, pi) { all.push({ ref: ri, n: pi + 1, t: p }); }); });
  M.own.forEach(function (p, pi) { all.push({ ref: refs.length, n: pi + 1, t: p }); });
  var texts = all.map(function (x) { return x.t; });
  var chip = function (word, n) { return h("button", { type: "button", class: "chip" + (word === lbQuery ? " on" : ""), "data-word": word, text: word + " (" + n + ")", onclick: function () { lbQuery = word; redraw(); } }); };

  root.appendChild(h("h2", { id: "libhead", text: "資料 — 参考文献 " + refs.length + " 件・" + all.length + " 段落" }));
  if (!all.length) root.appendChild(h("p", { class: "note warn", id: "libempty", text: "資料がまだありません。下の「自分の資料を足す」に文章を貼ると、探したり数えたりできます。" }));
  if (refs.length) root.appendChild(h("ul", { id: "librefs" }, refs.map(function (r, i) { return h("li", {}, h("span", { class: "t", text: "[" + (i + 1) + "] " + r.name }), h("span", { class: "m", text: r.kind + "・" + r.chars + " 文字" + (r.title ? "・" + r.title : "") + (r.cut ? "・長いので先頭の " + r.kept + " 文字までを入れました" : "") })); })));
  root.appendChild(h("p", { class: "note", text: "言葉が含まれるかどうかで探します。文章の意味を理解して答えるものではありません。" }));

  if ((Lb.focus || []).length) {
    root.appendChild(h("h2", { text: "要望にあった言葉" }));
    root.appendChild(h("div", { class: "chips", id: "libfocus" }, Lb.focus.map(function (w) { return chip(w, LOGIC.count(texts, w)); })));
  }
  var terms = M.own.length ? LOGIC.terms(texts.join("\n"), 24) : (Lb.terms || []);
  if (terms.length) {
    root.appendChild(h("h2", { text: "よく出てくる言葉" }));
    root.appendChild(h("div", { class: "chips", id: "libterms" }, terms.map(function (t) { return chip(t[0], t[1]); })));
  }

  /* 探す */
  var list = h("ul", { id: "libhits", style: "margin-top:8px" }), cnt = h("p", { class: "note", id: "libcount" });
  var marked = function (x) { return M.marks.some(function (k) { return k.ref === names[x.ref] && k.n === x.n; }); };
  var row = function (x, q) {
    var key = x.ref + ":" + x.n, open = !!lbOpen[key];
    return h("li", {}, h("span", { class: "t", text: "[" + (x.ref + 1) + "] " + names[x.ref] + " 段落 " + x.n }), h("span", { class: "m", text: open ? x.t : LOGIC.around(x.t, q, 70) }),
      h("button", { type: "button", text: open ? "たたむ" : "全文", onclick: function () { lbOpen[key] = !open; redraw(); } }),
      h("button", { type: "button", class: "libmark", text: marked(x) ? "しおりを外す" : "しおり", onclick: function () { if (marked(x)) M.marks = M.marks.filter(function (k) { return !(k.ref === names[x.ref] && k.n === x.n); }); else M.marks.push({ ref: names[x.ref], n: x.n, t: x.t.slice(0, 200), at: today() }); store({}).marks = M.marks; redraw(); } }));
  };
  function draw() {
    list.textContent = ""; var hit = LOGIC.find(texts, lbQuery);
    hit.slice(0, 50).forEach(function (i) { list.appendChild(row(all[i], lbQuery)); });
    cnt.textContent = !lbQuery.trim() ? "言葉を入れると、その言葉を含む段落を出します (空白で区切ると、すべてを含む段落)。" : hit.length + " 段落に見つかりました (言葉の回数: " + LOGIC.words(lbQuery).map(function (w) { return w + " " + LOGIC.count(texts, w) + " 回"; }).join("、") + ")" + (hit.length > 50 ? "。先頭の 50 段落を出しています。" : "");
  }
  root.appendChild(h("h2", { text: "資料を探す" }));
  root.appendChild(h("input", { class: "wide", id: "libq", type: "search", placeholder: "探す言葉", "aria-label": "探す言葉", value: lbQuery, oninput: function () { lbQuery = this.value; draw(); } }));
  root.appendChild(list); root.appendChild(cnt); draw();

  /* しおり */
  root.appendChild(h("h2", { text: "しおり (" + M.marks.length + " 件)" }));
  root.appendChild(h("ul", { id: "libmarks" }, M.marks.length ? M.marks.map(function (k, i) { return h("li", {}, h("span", { class: "t", text: k.ref + " 段落 " + k.n }), h("span", { class: "m", text: k.t }), h("span", { class: "note", text: k.at }), h("button", { type: "button", text: "外す", onclick: function () { M.marks.splice(i, 1); redraw(); } })); }) : h("li", { text: "なし (探した段落の「しおり」を押すと、ここに残ります)" })));

  /* 文献にあった式 */
  var formulas = []; refs.forEach(function (r, ri) { (r.formulas || []).forEach(function (f) { formulas.push({ ref: ri, f: f }); }); });
  if (formulas.length) {
    root.appendChild(h("h2", { text: "文献にあった式 (" + formulas.length + " 個)" }));
    root.appendChild(h("p", { class: "note", text: "右辺が、数と変数と + − × ÷ ^ だけで書かれた式は、変数に数を入れて計算できます。そのほかの式は、表示するだけです。" }));
    root.appendChild(h("ul", { id: "libformulas" }, formulas.map(function (x, fi) {
      var r = LOGIC.rhs(x.f), li = h("li", {}, h("span", { class: "t", text: x.f }), h("span", { class: "note", text: "[" + (x.ref + 1) + "]" }));
      if (r) {
        var out = h("span", { class: "big libout", text: "—" }), vs = LOGIC.vars(r), vals = lbVals[fi] = lbVals[fi] || {};
        var calc = function () { try { out.textContent = "= " + LOGIC.value(r, vals); } catch (e) { out.textContent = "— (" + e.message + ")"; } };
        li.appendChild(h("div", { class: "row" }, vs.map(function (v) { return h("label", { class: "note" }, v + " ", h("input", { type: "number", step: "any", class: "libvar", "data-var": v, "aria-label": v, value: vals[v] == null ? "" : vals[v], oninput: function () { vals[v] = this.value; calc(); } })); }), out));
        calc();
      }
      return li;
    })));
  }
  /* 図と表の見出し */
  var figs = [], tabs = []; refs.forEach(function (r, ri) { (r.figures || []).forEach(function (f) { figs.push("[" + (ri + 1) + "] " + f); }); (r.tables || []).forEach(function (t) { tabs.push("[" + (ri + 1) + "] " + t.join("、")); }); });
  if (figs.length || tabs.length) {
    root.appendChild(h("h2", { text: "図と表の見出し" }));
    root.appendChild(h("ul", { id: "libfigs" }, figs.map(function (f) { return h("li", { text: "図: " + f }); }).concat(tabs.map(function (t) { return h("li", { text: "表の見出し: " + t }); }))));
    root.appendChild(h("p", { class: "note", text: "図や画像そのものは、アプリに入っていません (見出しの言葉だけです)。" }));
  }

  /* 自分の資料を足す */
  var own = h("textarea", { class: "wide", id: "libown", rows: 4, placeholder: "文章を貼る", "aria-label": "足す文章" });
  root.appendChild(h("h2", { text: "自分の資料を足す (" + M.own.length + " 段落)" }));
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); var ps = LOGIC.split(own.value, 400); if (!ps.length) return; M.own = M.own.concat(ps).slice(0, 2000); store({}).own = M.own; redraw(); } }, own,
    h("div", { class: "row" }, h("button", { class: "primary", id: "libadd", text: "足す" }), h("button", { type: "button", id: "libclear", text: "足した資料を消す", onclick: function () { M.own = []; store({}).own = M.own; redraw(); } }))));
}
