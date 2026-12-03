/* ============================================================================
 * kumitate.js — 「組み立て」アプリ (種類 compose) の実行部。
 *
 * 企画書の「画面」と「部品」の並び (CFG) を受け取って、そのとおりのアプリを動かす。
 * この原文が、生成するアプリ (www/index.html) にそのまま埋め込まれる。
 * 前半の中核は画面に触らない関数だけなので、生成時にも同じ文字列を実行して検査する
 * (= 論文に書く数値の出どころ)。記録の中核 (recAdd ほか) は kikaku.js の KK_REC_CORE。
 * ==========================================================================*/

/* ── 中核 1: 式 ───────────────────────────────────────────────
 * 数・文字列・変数 (日本語の名前可)・+ - * / % ^・比較・&& ||・関数。eval は使わない。 */
var KM_FN = {
  round: function(x, d){ var k = Math.pow(10, d || 0); return Math.round(x * k) / k; },
  floor: Math.floor, ceil: Math.ceil, abs: Math.abs, sqrt: Math.sqrt, min: Math.min, max: Math.max,
  pow: Math.pow, log: Math.log, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan
};
function kmNorm(s){
  return String(s).replace(/[０-９]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/（/g, "(").replace(/）/g, ")").replace(/，/g, ",")
    .replace(/＋/g, "+").replace(/－/g, "-").replace(/＜/g, "<").replace(/＞/g, ">").replace(/＝/g, "=");
}
function kmLex(src){
  var s = kmNorm(src), out = [], i = 0, m;
  var re = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|'([^']*)'|(<=|>=|==|!=|&&|\|\||[-+*\/^%(),<>])|([^\s\d\-+*\/^%(),<>=!&|"'][^\s\-+*\/^%(),<>=!&|"']*))/y;
  while (i < s.length){
    re.lastIndex = i; m = re.exec(s);
    if (!m){ if (/^\s*$/.test(s.slice(i))) break; throw new Error("式を読めません: 「" + s.slice(i, i + 12).trim() + "」のあたり (等しいかどうかは == と書く)"); }
    if (m[1] != null) out.push({ t: "n", v: parseFloat(m[1]) });
    else if (m[2] != null || m[3] != null) out.push({ t: "s", v: m[2] != null ? m[2] : m[3] });
    else if (m[4] != null) out.push({ t: "o", v: m[4] });
    else out.push({ t: "i", v: m[5] });
    i = re.lastIndex;
  }
  return out;
}
function kmParseExpr(src){
  var tk = kmLex(src), p = 0;
  if (!tk.length) throw new Error("式が空です");
  function op(v){ if (tk[p] && tk[p].t === "o" && tk[p].v === v){ p++; return true; } return false; }
  function bin(next, ops){ return function(){ var a = next(), o; for (;;){ o = null; for (var k = 0; k < ops.length; k++) if (op(ops[k])){ o = ops[k]; break; } if (!o) return a; a = ["b", o, a, next()]; } }; }
  function atom(){
    var t = tk[p++];
    if (!t) throw new Error("式が途中で終わっています: " + src);
    if (t.t === "n") return ["n", t.v];
    if (t.t === "s") return ["s", t.v];
    if (t.t === "i"){
      if (!op("(")) return ["v", t.v];
      var args = [];
      if (!op(")")){ do args.push(or()); while (op(",")); if (!op(")")) throw new Error("「)」が足りません: " + src); }
      if (t.v !== "if" && !KM_FN[t.v]) throw new Error("関数「" + t.v + "」はありません (使えるのは if, " + Object.keys(KM_FN).join(", ") + ")");
      if (t.v === "if" && args.length !== 3) throw new Error("if は if(条件, 真のとき, 偽のとき) と書きます");
      return ["c", t.v, args];
    }
    if (t.v === "("){ var e = or(); if (!op(")")) throw new Error("「)」が足りません: " + src); return e; }
    throw new Error("式を読めません: 「" + t.v + "」のあたり");
  }
  function pow(){ var a = atom(); return op("^") ? ["b", "^", a, unary()] : a; }
  function unary(){ return op("-") ? ["u", unary()] : pow(); }
  var mul = bin(unary, ["*", "/", "%"]), add = bin(mul, ["+", "-"]), cmp = bin(add, ["<=", ">=", "==", "!=", "<", ">"]), and = bin(cmp, ["&&"]), or = bin(and, ["||"]);
  var ast = or();
  if (p < tk.length) throw new Error("式を読めません: 「" + tk[p].v + "」のあたり");
  return ast;
}
function kmVars(ast, out){
  out = out || [];
  if (ast[0] === "v"){ if (out.indexOf(ast[1]) < 0) out.push(ast[1]); }
  else if (ast[0] === "c") ast[2].forEach(function(a){ kmVars(a, out); });
  else if (ast[0] === "b"){ kmVars(ast[2], out); kmVars(ast[3], out); }
  else if (ast[0] === "u") kmVars(ast[1], out);
  return out;
}
function kmEval(ast, vars){
  var a, b;
  switch (ast[0]){
    case "n": case "s": return ast[1];
    case "v":
      if (ast[1] === "pi") return Math.PI;
      if (!Object.prototype.hasOwnProperty.call(vars, ast[1])) throw new Error("「" + ast[1] + "」が分かりません");
      a = vars[ast[1]]; if (a === null || (typeof a === "number" && isNaN(a))) throw new Error("未入力"); return a;
    case "u": return -Number(kmEval(ast[1], vars));
    case "c":
      if (ast[1] === "if") return kmEval(ast[2][0], vars) ? kmEval(ast[2][1], vars) : kmEval(ast[2][2], vars);
      return KM_FN[ast[1]].apply(null, ast[2].map(function(x){ return Number(kmEval(x, vars)); }));
    case "b":
      if (ast[1] === "&&") return kmEval(ast[2], vars) && kmEval(ast[3], vars) ? 1 : 0;
      if (ast[1] === "||") return kmEval(ast[2], vars) || kmEval(ast[3], vars) ? 1 : 0;
      a = kmEval(ast[2], vars); b = kmEval(ast[3], vars);
      switch (ast[1]){
        case "+": return typeof a === "string" || typeof b === "string" ? String(a) + String(b) : a + b;
        case "-": return a - b; case "*": return a * b; case "/": return a / b; case "%": return a % b; case "^": return Math.pow(a, b);
        case "<": return a < b ? 1 : 0; case ">": return a > b ? 1 : 0; case "<=": return a <= b ? 1 : 0; case ">=": return a >= b ? 1 : 0;
        case "==": return a == b ? 1 : 0; case "!=": return a != b ? 1 : 0;
      }
  }
  throw new Error("式を計算できません");
}
function kmFmt(v){
  if (v === null || v === undefined) return "—";
  if (typeof v === "number") return isFinite(v) ? String(Math.round(v * 1e6) / 1e6) : "—";
  return String(v);
}
/* 計算の部品: 入力 (文字列のまま) → 出力の並び。計算できない出力は value が null。 */
function kmCalc(part, raw){
  var vars = {};
  part.inputs.forEach(function(i){ var v = raw[i.name]; if (v === undefined || v === null || v === "") v = i.def === undefined ? "" : i.def; vars[i.name] = i.type === "text" ? String(v) : (v === "" || isNaN(Number(v)) ? NaN : Number(v)); });
  return part.outputs.map(function(o){
    var v = null;
    try { v = kmEval(o.ast || (o.ast = kmParseExpr(o.expr)), vars); if (typeof v === "number" && !isFinite(v)) v = null; } catch (e){ v = null; }
    vars[o.name] = v;
    return { name: o.name, unit: o.unit || "", value: v };
  });
}

/* ── 中核 2: 集計・暦・時間・出題 ── */
function kmGroup(list, valKey, by){
  var map = {}, keys = [];
  list.forEach(function(x){
    var raw = x[by.key], k = typeof raw === "boolean" ? (raw ? "はい" : "いいえ") : String(raw == null ? "" : raw);
    if (by.unit === "month") k = k.slice(0, 7); else if (by.unit === "year") k = k.slice(0, 4); else if (by.unit === "day") k = k.slice(0, 10);
    if (k === "") k = "(なし)";
    if (!map[k]){ map[k] = { k: k, sum: 0, n: 0 }; keys.push(k); }
    map[k].n++; if (valKey && typeof x[valKey] === "number") map[k].sum += x[valKey];
  });
  keys.sort();
  return keys.map(function(k){ var g = map[k]; g.v = valKey ? Math.round(g.sum * 1e6) / 1e6 : g.n; return g; });
}
function kmMonth(y, m){ return { lead: new Date(y, m - 1, 1).getDay(), days: new Date(y, m, 0).getDate() }; }
function kmYmd(y, m, d){ return y + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d; }
function kmDur(s){
  s = kmNorm(s).trim(); var m, t = 0, hit = false, re = /(\d+(?:\.\d+)?)\s*(時間|h|分|m|秒|s)?/gi;
  while ((m = re.exec(s))){ hit = true; var u = (m[2] || "分").toLowerCase(); t += parseFloat(m[1]) * (u === "時間" || u === "h" ? 3600 : u === "秒" || u === "s" ? 1 : 60); }
  return hit ? Math.round(t) : 0;
}
function kmClock(sec){ sec = Math.max(0, Math.round(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; function z(n){ return (n < 10 ? "0" : "") + n; } return (h ? h + ":" : "") + z(m) + ":" + z(s); }
function kmRng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function kmShuffle(arr, rnd){ var a = arr.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function kmQuizOk(q, given){ return String(given).trim().toLowerCase() === String(q.a).trim().toLowerCase(); }

/* ── 中核 3: 交信 (橋のプログラムを「準備」と「送る」に分ける) ──
 * 準備 = 最初の secret (秘密) の行より前。機械を作り、橋を架け、較正し、訓練するところまで。 */
function kmLinkSplit(program){
  var lines = String(program).split("\n"), cut = lines.length;
  for (var i = 0; i < lines.length; i++) if (/^\s*(secret|秘密)\s/i.test(lines[i])){ cut = i; break; }
  return { setup: lines.slice(0, cut).join("\n"), rest: lines.slice(cut).join("\n") };
}
/* 波束 (数値だけのバイト列) を受け取り側の機械に入れる。合わなければ理由を返す。 */
function kmLinkLoad(H, env, buf){
  var f = H.decodeFrame(buf, 0), A = env.machines[env.from];
  if (!f.ok) return "波束を読めません (" + f.why + ")";
  if (f.kind !== H.K_THOUGHT || !f.v) return "これは思考の波束ではありません";
  if (f.n !== A.n) return "量子ビット数が違います (波束 " + f.n + "、この機械 " + A.n + ")";
  A.h = f.v; return "";
}

/* ── 画面 ───────────────────────────────────────────────────── */
function kmStart(CFG, HASHI){
  var KEY = "kikaku." + CFG.slug, S = {}, draws = [], st = document.getElementById("st");
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}"); if (!S || typeof S !== "object" || Array.isArray(S)) S = {}; } catch (e){ S = {}; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); st.textContent = ""; } catch (e){ st.textContent = "この環境では保存できません (閉じると消えます)"; } }
  function el(t, a, kids){ var e = document.createElement(t); for (var k in (a || {})){ if (k === "text") e.textContent = a[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); } (kids || []).forEach(function(c){ e.appendChild(c); }); return e; }
  function btn(text, fn, cls){ return el("button", { type: "button", class: cls || "", text: text, onclick: fn }); }
  function redraw(){ draws.forEach(function(f){ f(); }); }
  function recOf(id){ var p = null; CFG.screens.forEach(function(sc){ sc.parts.forEach(function(x){ if (x.id === id) p = x; }); }); return p; }
  function listOf(id){ return Array.isArray(S[id]) ? S[id] : []; }
  var rnd = kmRng((Date.now() ^ 0x9e3779b9) >>> 0);

  var MOUNT = {
    text: function(p, card){ String(p.text).split(/\\n|\n/).forEach(function(line){ card.appendChild(el("p", { text: line })); }); },

    record: function(p, card){
      var inputs = {}, form = el("form"), note = el("span", { class: "note", role: "status" });
      p.fields.forEach(function(f){
        var i = f.type === "text" ? el("textarea", { rows: 2 }) : el("input", { type: f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "bool" ? "checkbox" : "text", step: "any" });
        inputs[f.key] = i;
        form.appendChild(el("label", { class: f.type === "bool" ? "ck" : "" }, f.type === "bool" ? [i, el("span", { text: f.label })] : [el("span", { text: f.label }), i]));
      });
      form.appendChild(el("div", { class: "bar" }, [el("button", { type: "submit", text: "追加" }), note]));
      form.addEventListener("submit", function(e){
        e.preventDefault(); var raw = {}, list = listOf(p.id), n = list.length;
        p.fields.forEach(function(f){ raw[f.key] = f.type === "bool" ? inputs[f.key].checked : inputs[f.key].value; });
        list = recAdd(p, list, raw); if (list.length === n){ note.textContent = "何か一つは書いてください"; return; }
        note.textContent = ""; S[p.id] = list; p.fields.forEach(function(f){ if (f.type === "bool") inputs[f.key].checked = false; else if (f.type !== "date") inputs[f.key].value = ""; }); save(); redraw();
      });
      var q = el("input", { type: "search", placeholder: "探す", "aria-label": "探す", oninput: function(){ draw(); } }), cnt = el("div", { class: "cnt" }), head = el("tr"), body = el("tbody"), empty = el("div", { class: "empty", text: "まだ何もありません。上の欄に書いて「追加」を押してください。" });
      p.fields.forEach(function(f){ head.appendChild(el("th", { text: f.label })); }); head.appendChild(el("th", { text: "" }));
      var csv = btn("CSV に書き出す", function(){ var a = el("a", { href: URL.createObjectURL(new Blob(["﻿" + recCsv(p, listOf(p.id))], { type: "text/csv" })), download: CFG.slug + ".csv" }); document.body.appendChild(a); a.click(); a.remove(); }, "sub");
      card.appendChild(form);
      card.appendChild(el("div", { class: "bar" }, [q, csv])); card.appendChild(cnt);
      card.appendChild(el("div", { class: "tw" }, [el("table", {}, [el("thead", {}, [head]), body])])); card.appendChild(empty);
      function draw(){
        var list = listOf(p.id), shown = recFilter(p, list, q.value); body.textContent = "";
        shown.forEach(function(x){
          var tr = el("tr");
          p.fields.forEach(function(f){
            var td = el("td");
            if (f.type === "bool"){ var c = el("input", { type: "checkbox", "aria-label": f.label, onchange: function(){ S[p.id] = recToggle(listOf(p.id), x.id, f.key); save(); redraw(); } }); c.checked = !!x[f.key]; td.appendChild(c); } else td.textContent = String(x[f.key]);
            if (f.type === "number") td.className = "num"; tr.appendChild(td);
          });
          tr.appendChild(el("td", {}, [btn("消す", function(){ S[p.id] = recRemove(listOf(p.id), x.id); save(); redraw(); }, "del")])); body.appendChild(tr);
        });
        var sums = p.fields.filter(function(f){ return f.type === "number"; }).map(function(f){ return f.label + " の合計 " + kmFmt(recSum(shown, f.key)); });
        cnt.textContent = shown.length + " 件" + (q.value ? " (全 " + list.length + " 件)" : "") + (sums.length ? " ・ " + sums.join(" ・ ") : "");
        empty.style.display = list.length ? "none" : "block";
      }
      return draw;
    },

    agg: function(p, card){
      var body = el("tbody"), empty = el("div", { class: "empty", text: "記録を足すと、ここに集計が出ます。" });
      card.appendChild(el("div", { class: "tw" }, [el("table", {}, [el("thead", {}, [el("tr", {}, [el("th", { text: p.byLabel }), el("th", { text: p.valLabel, class: "num" }), el("th", { text: "件数", class: "num" })])]), body])])); card.appendChild(empty);
      return function(){
        var g = kmGroup(listOf(p.src), p.val, p.by), tot = 0, n = 0; body.textContent = "";
        g.forEach(function(r){ tot += r.v; n += r.n; body.appendChild(el("tr", {}, [el("td", { text: r.k }), el("td", { text: kmFmt(r.v), class: "num" }), el("td", { text: String(r.n), class: "num" })])); });
        if (g.length) body.appendChild(el("tr", { class: "total" }, [el("td", { text: "合計" }), el("td", { text: kmFmt(tot), class: "num" }), el("td", { text: String(n), class: "num" })]));
        empty.style.display = g.length ? "none" : "block";
      };
    },

    chart: function(p, card){
      var box = el("div", { class: "chart", role: "img" }), empty = el("div", { class: "empty", text: "記録を足すと、ここにグラフが出ます。" });
      card.appendChild(el("div", { class: "cnt", text: p.byLabel + " ごとの " + p.valLabel })); card.appendChild(box); card.appendChild(empty);
      return function(){
        var g = kmGroup(listOf(p.src), p.val, p.by), max = 0; box.textContent = "";
        g.forEach(function(r){ max = Math.max(max, Math.abs(r.v)); });
        g.forEach(function(r){ var bar = el("div", { class: "bar-fill" }); bar.style.width = (max ? Math.max(1, Math.abs(r.v) / max * 100) : 0) + "%"; if (r.v < 0) bar.className += " neg"; box.appendChild(el("div", { class: "row" }, [el("span", { class: "k", text: r.k }), el("span", { class: "track" }, [bar]), el("span", { class: "v", text: kmFmt(r.v) })])); });
        box.setAttribute("aria-label", g.map(function(r){ return r.k + " " + kmFmt(r.v); }).join("、"));
        empty.style.display = g.length ? "none" : "block";
      };
    },

    cal: function(p, card){
      var now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1, title = el("strong", { class: "ym" }), grid = el("div", { class: "cal" }), day = el("div", { class: "day-list" }), sel = "";
      card.appendChild(el("div", { class: "bar" }, [btn("‹ 前の月", function(){ m--; if (m < 1){ m = 12; y--; } draw(); }, "sub"), title, btn("次の月 ›", function(){ m++; if (m > 12){ m = 1; y++; } draw(); }, "sub")]));
      card.appendChild(grid); card.appendChild(day);
      function draw(){
        var mo = kmMonth(y, m), src = recOf(p.src), list = listOf(p.src), by = {}, today = kmYmd(now.getFullYear(), now.getMonth() + 1, now.getDate());
        list.forEach(function(x){ var k = String(x[p.key] || "").slice(0, 10); (by[k] = by[k] || []).push(x); });
        title.textContent = y + " 年 " + m + " 月"; grid.textContent = "";
        ["日", "月", "火", "水", "木", "金", "土"].forEach(function(w){ grid.appendChild(el("div", { class: "wd", text: w })); });
        for (var i = 0; i < mo.lead; i++) grid.appendChild(el("div", { class: "pad" }));
        for (var d = 1; d <= mo.days; d++) (function(d){
          var k = kmYmd(y, m, d), n = (by[k] || []).length;
          grid.appendChild(el("button", { type: "button", class: "d" + (n ? " has" : "") + (k === today ? " today" : "") + (k === sel ? " sel" : ""), "aria-label": m + " 月 " + d + " 日 " + n + " 件", onclick: function(){ sel = k; draw(); } }, [el("span", { text: String(d) }), el("small", { text: n ? n + " 件" : "" })]));
        })(d);
        day.textContent = "";
        if (sel){
          day.appendChild(el("div", { class: "cnt", text: sel + " ・ " + (by[sel] || []).length + " 件" }));
          (by[sel] || []).forEach(function(x){ day.appendChild(el("div", { class: "item", text: src.fields.filter(function(f){ return f.key !== p.key && x[f.key] !== "" && x[f.key] !== false; }).map(function(f){ return f.type === "bool" ? f.label : f.label + " " + x[f.key]; }).join(" ・ ") || "(記入なし)" })); });
        }
      }
      return draw;
    },

    calc: function(p, card){
      var raw = S[p.id] && typeof S[p.id] === "object" ? S[p.id] : {}, outs = el("div", { class: "outs", "aria-live": "polite" });
      p.inputs.forEach(function(i){
        var inp = el("input", { type: i.type === "text" ? "text" : "number", step: "any", inputmode: i.type === "text" ? "text" : "decimal", oninput: function(){ raw[i.name] = inp.value; S[p.id] = raw; save(); draw(); } });
        inp.value = raw[i.name] !== undefined ? raw[i.name] : (i.def !== undefined ? i.def : "");
        card.appendChild(el("label", {}, [el("span", { text: i.name + (i.unit ? " (" + i.unit + ")" : "") }), inp]));
      });
      card.appendChild(outs);
      function draw(){ outs.textContent = ""; kmCalc(p, raw).forEach(function(o){ outs.appendChild(el("div", { class: "out" }, [el("span", { class: "k", text: o.name }), el("strong", { text: kmFmt(o.value) }), el("span", { class: "u", text: o.value === null ? "" : o.unit })])); }); }
      draw();
    },

    dentaku: function(p, card){
      var inp = el("input", { type: "text", placeholder: "例  (1200 + 800) * 1.1", "aria-label": "式", autocapitalize: "off", spellcheck: "false" }), res = el("div", { class: "big", "aria-live": "polite", text: "—" }), hist = el("div", { class: "hist" });
      function go(){
        if (!inp.value.trim()) return;
        try { var v = kmEval(kmParseExpr(inp.value), {}); res.textContent = kmFmt(v); var h = Array.isArray(S[p.id]) ? S[p.id] : []; h.unshift(inp.value.trim() + " = " + kmFmt(v)); S[p.id] = h.slice(0, 20); save(); draw(); }
        catch (e){ res.textContent = e.message; }
      }
      inp.addEventListener("keydown", function(e){ if (e.key === "Enter"){ e.preventDefault(); go(); } });
      card.appendChild(el("div", { class: "bar" }, [inp, btn("=", go)])); card.appendChild(res); card.appendChild(hist);
      function draw(){ hist.textContent = ""; (Array.isArray(S[p.id]) ? S[p.id] : []).forEach(function(h){ hist.appendChild(el("div", { class: "item", text: h })); }); }
      return draw;
    },

    timer: function(p, card){
      var total = p.secs[0], left = total, end = 0, tick = null, disp = el("div", { class: "big clock", role: "timer", text: kmClock(left) }), msg = el("div", { class: "note", role: "status" });
      function stop(){ if (tick){ clearInterval(tick); tick = null; } }
      function show(){ disp.textContent = kmClock(left); disp.className = "big clock" + (left === 0 ? " done" : ""); }
      function set(s){ stop(); total = left = s; msg.textContent = ""; show(); }
      function start(){
        if (tick || left <= 0) return; end = Date.now() + left * 1000; msg.textContent = "";
        tick = setInterval(function(){ left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); show(); if (left === 0){ stop(); msg.textContent = "時間です"; try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e){} } }, 200);
      }
      if (p.secs.length > 1) card.appendChild(el("div", { class: "bar" }, p.secs.map(function(s){ return btn(kmClock(s), function(){ set(s); }, "sub"); })));
      card.appendChild(disp);
      card.appendChild(el("div", { class: "bar" }, [btn("始める", start), btn("止める", function(){ stop(); }, "sub"), btn("戻す", function(){ set(total); }, "sub"), msg]));
    },

    stopwatch: function(p, card){
      var acc = 0, t0 = 0, tick = null, disp = el("div", { class: "big clock", role: "timer", text: "00:00.0" }), laps = el("div", { class: "hist" });
      function now(){ return acc + (tick ? Date.now() - t0 : 0); }
      function fmt(ms){ return kmClock(Math.floor(ms / 1000)) + "." + Math.floor(ms % 1000 / 100); }
      function show(){ disp.textContent = fmt(now()); }
      card.appendChild(disp);
      card.appendChild(el("div", { class: "bar" }, [
        btn("始める", function(){ if (tick) return; t0 = Date.now(); tick = setInterval(show, 100); }),
        btn("止める", function(){ if (!tick) return; acc = now(); clearInterval(tick); tick = null; show(); }, "sub"),
        btn("ラップ", function(){ laps.insertBefore(el("div", { class: "item", text: (laps.children.length + 1) + ".  " + fmt(now()) }), laps.firstChild); }, "sub"),
        btn("戻す", function(){ if (tick){ clearInterval(tick); tick = null; } acc = 0; laps.textContent = ""; show(); }, "sub")]));
      card.appendChild(laps);
    },

    counter: function(p, card){
      var box = el("div");
      card.appendChild(box); card.appendChild(el("div", { class: "bar" }, [btn("すべて 0 に戻す", function(){ S[p.id] = {}; save(); draw(); }, "sub")]));
      function draw(){
        var c = S[p.id] && typeof S[p.id] === "object" ? S[p.id] : {}; box.textContent = "";
        p.items.forEach(function(name){
          function add(d){ return function(){ c[name] = Math.max(0, (c[name] || 0) + d); S[p.id] = c; save(); draw(); }; }
          var minus = btn("−", add(-1), "sub"), plus = btn("＋", add(1)); minus.setAttribute("aria-label", name + " を 1 減らす"); plus.setAttribute("aria-label", name + " を 1 増やす");
          box.appendChild(el("div", { class: "count" }, [el("span", { class: "k", text: name }), minus, el("strong", { text: String(c[name] || 0) }), plus]));
        });
      }
      return draw;
    },

    check: function(p, card){
      var box = el("div"), cnt = el("span", { class: "cnt" });
      card.appendChild(box); card.appendChild(el("div", { class: "bar" }, [btn("すべて外す", function(){ S[p.id] = {}; save(); draw(); }, "sub"), cnt]));
      function draw(){
        var c = S[p.id] && typeof S[p.id] === "object" ? S[p.id] : {}, n = 0; box.textContent = "";
        p.items.forEach(function(name){ var i = el("input", { type: "checkbox", onchange: function(){ c[name] = i.checked; S[p.id] = c; save(); draw(); } }); i.checked = !!c[name]; if (i.checked) n++; box.appendChild(el("label", { class: "ck" + (i.checked ? " on" : "") }, [i, el("span", { text: name })])); });
        cnt.textContent = n + " / " + p.items.length + (n === p.items.length ? "  すべて済み" : "");
      }
      return draw;
    },

    memo: function(p, card){
      var ta = el("textarea", { rows: 10, "aria-label": p.title || "メモ", placeholder: "ここに書くと、そのまま保存されます。", oninput: function(){ S[p.id] = ta.value; save(); } });
      ta.value = typeof S[p.id] === "string" ? S[p.id] : ""; card.appendChild(ta);
    },

    quiz: function(p, card){
      var box = el("div", { "aria-live": "polite" }), order = [], at = 0, right = 0;
      card.appendChild(box);
      function begin(){ order = kmShuffle(p.items.map(function(_, i){ return i; }), rnd); at = 0; right = 0; ask(); }
      function ask(){
        box.textContent = "";
        if (at >= order.length){
          box.appendChild(el("div", { class: "big", text: right + " / " + order.length + " 問 正解" }));
          var best = Math.max(right, (S[p.id] && S[p.id].best) || 0); S[p.id] = { best: best, n: order.length }; save();
          box.appendChild(el("div", { class: "cnt", text: "これまでの最高 " + best + " 問" })); box.appendChild(el("div", { class: "bar" }, [btn("もう一度", begin)])); return;
        }
        var q = p.items[order[at]], fb = el("div", { class: "note", role: "status" }), next = btn(at + 1 < order.length ? "次へ" : "結果を見る", function(){ at++; ask(); }); next.hidden = true;
        function judge(given, node){ var ok = kmQuizOk(q, given); if (ok) right++; fb.textContent = ok ? "正解" : "ちがいます。正解は「" + q.a + "」"; fb.className = "note " + (ok ? "good" : "bad"); if (node) node.className += ok ? " good" : " bad"; next.hidden = false; next.focus(); }
        box.appendChild(el("div", { class: "cnt", text: "第 " + (at + 1) + " 問 / " + order.length + " 問" })); box.appendChild(el("p", { class: "q", text: q.q }));
        if (q.wrong && q.wrong.length){
          var bs = kmShuffle([q.a].concat(q.wrong), rnd).map(function(c){ var b = btn(c, function(){ bs.forEach(function(x){ x.disabled = true; }); judge(c, b); }, "sub choice"); return b; });
          box.appendChild(el("div", { class: "choices" }, bs));
        } else {
          var inp = el("input", { type: "text", "aria-label": "答え" }), go = btn("答える", function(){ if (go.disabled) return; go.disabled = inp.disabled = true; judge(inp.value); });
          inp.addEventListener("keydown", function(e){ if (e.key === "Enter"){ e.preventDefault(); go.click(); } });
          box.appendChild(el("div", { class: "bar" }, [inp, go]));
        }
        box.appendChild(fb); box.appendChild(el("div", { class: "bar" }, [next]));
      }
      begin();
    },

    card: function(p, card){
      var order = p.items.map(function(_, i){ return i; }), at = 0, back = false, face = el("button", { type: "button", class: "flash", "aria-live": "polite", onclick: function(){ back = !back; draw(); } }), cnt = el("span", { class: "cnt" });
      card.appendChild(face);
      card.appendChild(el("div", { class: "bar" }, [btn("‹ 前", function(){ at = (at + order.length - 1) % order.length; back = false; draw(); }, "sub"), btn("次 ›", function(){ at = (at + 1) % order.length; back = false; draw(); }), btn("混ぜる", function(){ order = kmShuffle(order, rnd); at = 0; back = false; draw(); }, "sub"), cnt]));
      function draw(){ var c = p.items[order[at]]; face.textContent = back ? c.a : c.q; face.className = "flash" + (back ? " back" : ""); cnt.textContent = (at + 1) + " / " + order.length + (back ? "  (裏)" : "  (表 — 押すと裏)"); }
      draw();
    },

    lot: function(p, card){
      var res = el("div", { class: "big", "aria-live": "polite", text: "—" }), hist = el("div", { class: "hist" });
      card.appendChild(res);
      card.appendChild(el("div", { class: "bar" }, [btn(p.label || "引く", function(){ var v = p.items[Math.floor(rnd() * p.items.length)]; res.textContent = v; hist.insertBefore(el("div", { class: "item", text: (hist.children.length + 1) + ".  " + v }), hist.firstChild); }), btn("履歴を消す", function(){ hist.textContent = ""; res.textContent = "—"; }, "sub")]));
      card.appendChild(hist);
    },

    link: function(p, card){
      var sp = kmLinkSplit(p.program), env = null, held = "", tally = { bridge: [0, 0], text: [0, 0] }, chan = null;
      var note = el("div", { class: "note", role: "status", text: "「橋を架けて訓練する」を押すと、二台の機械を作り、橋だけを訓練します。" });
      var fid = el("div", { class: "chart" }), boxA = el("div", { class: "chart" }), boxB = el("div", { class: "chart" }), capA = el("div", { class: "cnt" }), capB = el("div", { class: "cnt" });
      var bits = el("input", { type: "text", inputmode: "numeric", "aria-label": "考え (0 と 1 の並び)", autocapitalize: "off" }), res = el("div", { class: "big", "aria-live": "polite", text: "—" }), score = el("div", { class: "cnt" });
      var log = el("pre", { class: "linklog", "aria-label": "実行の記録" }), file = el("input", { type: "file", hidden: "hidden", "aria-label": "波束のファイル" });
      var ta = el("textarea", { class: "prog", spellcheck: "false", autocapitalize: "off", "aria-label": "橋のプログラム (準備)" }); ta.value = sp.setup;
      function say(t, bad){ note.textContent = t; note.className = "note" + (bad ? " bad" : ""); }
      function run(src){ var r = HASHI.hashiInterpret(src, { env: env }); log.textContent += r.out.join("\n") + "\n"; log.scrollTop = log.scrollHeight; if (r.error) say("誤りがあります: " + r.error, true); return r; }
      function bars(box, m){
        box.textContent = ""; var pr = HASHI.cvProbs(HASHI.machineLogical(m));
        for (var k = 0; k < pr.length; k++){ var b = el("div", { class: "bar-fill" }); b.style.width = Math.round(pr[k] * 100) + "%"; box.appendChild(el("div", { class: "row" }, [el("span", { class: "k", text: HASHI.bitsOf(k, m.n) }), el("span", { class: "track" }, [b]), el("span", { class: "v", text: pr[k].toFixed(2) })])); }
      }
      function row(label, v, cls){ var b = el("div", { class: "bar-fill" + (cls || "") }); b.style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + "%"; return el("div", { class: "row" }, [el("span", { class: "k", text: label }), el("span", { class: "track" }, [b]), el("span", { class: "v", text: v.toFixed(3) })]); }
      function draw(){
        var on = !!env; acts.forEach(function(b){ b.disabled = !on; });
        if (!on) return;
        var A = env.machines[env.from], B = env.machines[env.to];
        capA.textContent = "機械 " + env.from + " — いま観測したら出る確率" + (held ? " (考えを持っている)" : ""); capB.textContent = "機械 " + env.to + " — いま観測したら出る確率";
        bars(boxA, A); bars(boxB, B);
        score.textContent = "当たった回数  橋 " + tally.bridge[0] + " / " + tally.bridge[1] + "   文字 " + tally.text[0] + " / " + tally.text[1];
      }
      function setup(){
        say("計算中… (橋を訓練しています)"); log.textContent = "";
        setTimeout(function(){
          var e = HASHI.hashiEnv(20261203); env = e; var t0 = Date.now(), r = run(ta.value);
          if (r.error || !e.bridge || !e.from){ env = null; if (!r.error) say("準備のプログラムに machine・bridge・calibrate・train が要ります", true); draw(); return; }
          if (!e.lastFidelity) run("fidelity 200");
          fid.textContent = ""; fid.appendChild(row("橋", e.lastFidelity.bridge)); fid.appendChild(row("文字の回線", e.lastFidelity.text, " neg")); fid.appendChild(row("文字の上限", e.lastFidelity.bound, " neg"));
          held = ""; tally = { bridge: [0, 0], text: [0, 0] }; res.textContent = "—";
          if (!bits.value) bits.value = p.secret && p.secret.length === e.machines[e.from].n ? p.secret : new Array(e.machines[e.from].n + 1).join("1");
          say("橋ができました (" + (Date.now() - t0) + " ms)。機械の中身は変えず、動いたのは橋だけです。考えを刻んで送ってみてください。"); draw();
          try { if (!chan && typeof BroadcastChannel !== "undefined"){ chan = new BroadcastChannel("kikaku." + CFG.slug + ".wave"); chan.onmessage = function(ev){ if (env && ev.data instanceof ArrayBuffer) take(ev.data, "別の窓から"); }; } } catch (x){ chan = null; }
        }, 30);
      }
      function take(buf, from){ var why = kmLinkLoad(HASHI, env, buf); if (why){ say(why, true); return; } held = "?"; res.textContent = "—"; log.textContent += "受信: " + from + " 波束 " + buf.byteLength + " バイト (数値のみ) を機械 " + env.from + " の隠れ状態に入れた\n"; say(from + "波束を受け取りました (" + buf.byteLength + " バイト)。中身は観測するまで分かりません。「橋で送る」で " + env.to + " に渡して読みます。"); draw(); }
      function carve(){ var n = env.machines[env.from].n; if (!new RegExp("^[01]{" + n + "}$").test(bits.value.trim())){ say("考えは 0 と 1 を " + n + " 個 並べてください (例 " + new Array(n + 1).join("1").replace(/1$/, "0") + ")", true); return false; } var r = run("secret " + env.from + " " + bits.value.trim()); if (r.error) return false; held = bits.value.trim(); res.textContent = "—"; say("機械 " + env.from + " が考え " + held + " を位相に刻みました。観測すると壊れる「考えかけ」です (確率はどれも同じに見えます)。"); draw(); return true; }
      function send(via){
        if (!ready()) return;
        var want = held, r = run("send " + env.from + " -> " + env.to + " via " + via + "\n" + env.to + ": head\n" + env.to + ": measure"); if (r.error) return;
        var got = env.lastMeasure.bits; held = ""; res.textContent = got;
        if (want === "?") say((via === "bridge" ? "橋" : "文字") + "で渡し、機械 " + env.to + " が読みました: " + got + " (送り手の端末の考えと比べてください)");
        else { tally[via][1]++; if (got === want) tally[via][0]++; say((via === "bridge" ? "橋で渡しました (観測せずに)。" : "文字で渡しました (観測して単語にしてから)。") + "機械 " + env.to + " が読んだのは " + got + (got === want ? " — 考え " + want + " と同じ ✓" : " — 考え " + want + " とちがう ✗"), got !== want); }
        draw();
      }
      function ready(){ return held === "?" || (held && held === bits.value.trim()) || carve(); }
      function wave(){ if (!ready()) return null; return HASHI.encodeFrame({ kind: HASHI.K_THOUGHT, n: env.machines[env.from].n, seq: 0, total: 1, v: env.machines[env.from].h }); }
      file.addEventListener("change", function(){ var f = file.files && file.files[0]; if (!f) return; var fr = new FileReader(); fr.onload = function(){ take(fr.result, "ファイルから"); file.value = ""; }; fr.readAsArrayBuffer(f); });
      var acts = [
        btn("考えを刻む", function(){ carve(); }, "sub"), btn("橋で送る", function(){ send("bridge"); }), btn("文字で送る", function(){ send("text"); }, "sub"),
        btn("波束を書き出す", function(){ var b = wave(); if (!b) return; var a = el("a", { href: URL.createObjectURL(new Blob([b], { type: "application/octet-stream" })), download: CFG.slug + ".badawave" }); document.body.appendChild(a); a.click(); a.remove(); say("考え" + (held === "?" ? "" : " " + held) + " の波束 " + b.byteLength + " バイトを書き出しました (数値だけ。文字は入っていません)。別の端末の同じアプリで「波束を読み込む」。"); }, "sub"),
        btn("波束を読み込む", function(){ file.click(); }, "sub"),
        btn("別の窓へ送る", function(){ if (!chan){ say("この環境では窓どうしの回線が使えません。「波束を書き出す」を使ってください。", true); return; } var b = wave(); if (!b) return; chan.postMessage(b); say("同じアプリを開いている別の窓へ、波束 " + b.byteLength + " バイトを送りました。"); }, "sub")];
      card.appendChild(el("div", { class: "bar" }, [btn("橋を架けて訓練する", setup), note]));
      card.appendChild(el("div", { class: "cnt", text: "忠実度 (較正に使っていない思考での平均。1 に近いほど、そのまま届く)" })); card.appendChild(fid);
      card.appendChild(el("label", {}, [el("span", { text: "考え (0 と 1 の並び)" }), bits]));
      card.appendChild(el("div", { class: "bar" }, acts.slice(0, 3))); card.appendChild(el("div", { class: "cnt", text: "受け手が読んだ結果" })); card.appendChild(res); card.appendChild(score);
      card.appendChild(el("div", { class: "bar" }, acts.slice(3).concat([file])));
      card.appendChild(capA); card.appendChild(boxA); card.appendChild(capB); card.appendChild(boxB);
      card.appendChild(el("details", {}, [el("summary", { text: "準備のプログラムと実行の記録" }), ta, log]));
      draw();
    },

    bridge: function(p, card){
      var ta = el("textarea", { class: "prog", spellcheck: "false", autocapitalize: "off", "aria-label": "橋のプログラム" }), out = el("pre", { "aria-live": "polite", text: "「実行」を押すと、二台の機械の間に橋を架け、思考を文字なしで渡します。" }), note = el("span", { class: "note" });
      ta.value = p.program;
      card.appendChild(ta);
      card.appendChild(el("div", { class: "bar" }, [btn("実行", function(){ out.textContent = "計算中…"; setTimeout(function(){ var t0 = Date.now(), r = HASHI.hashiInterpret(ta.value, { env: HASHI.hashiEnv(20261203) }); out.textContent = r.out.join("\n"); note.textContent = (r.error ? "誤りがあります" : "完了") + " (" + (Date.now() - t0) + " ms)"; }, 30); }), btn("元に戻す", function(){ ta.value = p.program; }, "sub"), note]));
      card.appendChild(out);
    }
  };

  var root = document.getElementById("app"), nav = el("nav", { class: "tabs" }), panes = [];
  CFG.screens.forEach(function(sc, si){
    var pane = el("section", { class: "pane", "aria-label": sc.title });
    sc.parts.forEach(function(p){
      var card = el("div", { class: "card part-" + p.type });
      if (p.title && !(sc.parts.length === 1 && p.title === sc.title && CFG.screens.length > 1)) card.appendChild(el("h2", { text: p.title }));
      var d = MOUNT[p.type](p, card); if (d) draws.push(d);
      pane.appendChild(card);
    });
    panes.push(pane); nav.appendChild(btn(sc.title, function(){ show(si); }, "tab"));
  });
  if (panes.length > 1) root.appendChild(nav);
  panes.forEach(function(p){ root.appendChild(p); });
  function show(i){ panes.forEach(function(p, j){ p.hidden = j !== i; nav.children[j].setAttribute("aria-pressed", j === i ? "true" : "false"); }); if (S._tab !== i){ S._tab = i; save(); } redraw(); }
  show(Math.min(typeof S._tab === "number" ? S._tab : 0, panes.length - 1));
}
