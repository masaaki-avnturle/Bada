"use strict";
/* 画面の枠 (どの型のアプリでも同じ): 保存、タブ、機能の進み具合、日程、書き出し。
 * 最初のタブの中身は、上の「型」の部品 mountMain(root) が描く。計算は LOGIC にある。 */
var KEY = PLAN.key, STATES = ["未着手", "作業中", "完了"];
var state = { main: {}, status: {}, start: "" };
function adopt(s) { state = { main: s && typeof s.main === "object" && s.main ? s.main : {}, status: s && s.status || {}, start: s && s.start || "" }; }
try { adopt(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { }
function $(id) { return document.getElementById(id); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
/* 要素を作る: h("button", {text: "追加", onclick: f}, 子…) */
function h(tag, a) {
  var e = document.createElement(tag), k, i; a = a || {};
  for (i = 2; i < arguments.length; i++) (Array.isArray(arguments[i]) ? arguments[i] : [arguments[i]]).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === "object" ? c : document.createTextNode(String(c))); });
  for (k in a) { if (k === "text") e.textContent = a[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), a[k]); else if (k === "value") e.value = a[k]; else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k] === true ? "" : a[k]); }
  return e;
}
/* 型の部品が使う保存場所。無い項目は def で埋める */
/* いくつかの型をまとめたアプリ (PARTS がある) では、型ごとに保存場所を分け、選んだ型の画面だけを描く */
var MANY = typeof PARTS !== "undefined" && PARTS.length > 0, curPart = 0;
function store(def) {
  var bag = state.main;
  if (MANY) { if (!bag["p" + curPart] || typeof bag["p" + curPart] !== "object") bag["p" + curPart] = {}; bag = bag["p" + curPart]; }
  for (var k in def) if (!(k in bag)) bag[k] = def[k];
  return bag;
}
function pad2(n) { return String(n).padStart(2, "0"); }
function today() { var d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function redraw() { save(); var r = $("main"); r.textContent = ""; (MANY ? PARTS[curPart].mount : mountMain)(r); }

/* タブ */
var tabs = document.querySelectorAll("nav button");
function show(name) {
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i].getAttribute("data-tab") === name, part = tabs[i].getAttribute("data-part");
    tabs[i].setAttribute("aria-selected", String(on && (part === null || +part === curPart)));
    $("tab-" + tabs[i].getAttribute("data-tab")).hidden = !on;
  }
}
for (var t = 0; t < tabs.length; t++) tabs[t].addEventListener("click", function () {
  var part = this.getAttribute("data-part");
  if (part !== null && +part !== curPart) { if (PARTS[curPart].leave) PARTS[curPart].leave(); curPart = +part; redraw(); }   // 型を切り替える (マイクなどは止める)
  show(this.getAttribute("data-tab"));
});

/* 機能: 進み具合を 未着手 → 作業中 → 完了 と切り替える。進捗は工数で重みを付ける */
function renderFeatures() {
  var done = 0, total = 0, btns = document.querySelectorAll("#features button");
  for (var i = 0; i < btns.length; i++) {
    var f = PLAN.features[+btns[i].getAttribute("data-i")], s = state.status[f.name] || 0;
    btns[i].textContent = STATES[s]; btns[i].setAttribute("data-state", String(s));
    total += f.weeks; done += s === 2 ? f.weeks : s === 1 ? f.weeks / 2 : 0;
  }
  var pct = total ? Math.round(done / total * 100) : 0;
  $("bar").style.width = pct + "%"; $("progress").textContent = "進み具合 " + pct + "% (工数で重み付け。作業中は半分と数える)";
}
document.querySelectorAll("#features button").forEach(function (b) {
  b.addEventListener("click", function () { var f = PLAN.features[+b.getAttribute("data-i")]; state.status[f.name] = ((state.status[f.name] || 0) + 1) % 3; save(); renderFeatures(); });
});

/* 日程: 開始日を入れると、各工程の終わりの日付を出す */
function renderPlan() {
  var cells = document.querySelectorAll("#milestones td.date"), start = state.start ? new Date(state.start + "T00:00:00") : null;
  $("start").value = state.start;
  for (var i = 0; i < cells.length; i++) {
    if (!start || isNaN(start.getTime())) { cells[i].textContent = "—"; continue; }
    var d = new Date(start.getTime() + Math.round(PLAN.milestones[i].end_week * 7) * 86400000);
    cells[i].textContent = d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
}
$("start").addEventListener("change", function () { state.start = $("start").value; save(); renderPlan(); });

/* 書き出しと読み込み (この端末の中だけ。通信しない) */
$("dump").addEventListener("click", function () { $("io").value = JSON.stringify({ app: PLAN.title, kind: PLAN.kind, saved: state }, null, 2); $("iomsg").textContent = "下の欄に書き出しました。"; });
$("savefile").addEventListener("click", function () {
  // BadaMostik が作った APK の中では、ほかのアプリに渡す (共有)。それ以外ではファイルに保存する
  if (window.BadaShell && BadaShell.share) { BadaShell.share(PLAN.title, JSON.stringify({ app: PLAN.title, kind: PLAN.kind, saved: state }, null, 2)); return; }
  var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: PLAN.title, kind: PLAN.kind, saved: state }, null, 2)], { type: "application/json" }));
  a.download = KEY.replace(/[^a-z0-9-]/g, "-") + ".json"; document.body.appendChild(a); a.click(); a.remove();
});
$("restore").addEventListener("click", function () {
  try {
    var o = JSON.parse($("io").value), s = o && o.saved;
    if (!s || typeof s !== "object") throw new Error("形が違います");
    adopt(s); renderAll(); $("iomsg").textContent = "読み込みました。";
  } catch (e) { $("iomsg").textContent = "読み込めませんでした: " + e.message; }
});
$("wipe").addEventListener("click", function () { adopt(null); renderAll(); $("iomsg").textContent = "この端末の記録を消しました。"; });

function renderAll() { redraw(); renderFeatures(); renderPlan(); }
show("main"); renderAll();
