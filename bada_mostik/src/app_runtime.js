"use strict";
/* 画面の動作 (どの企画でも同じ)。企画ごとの中身は PLAN と、上の HTML に入っている。 */
var KEY = PLAN.key, STATES = ["未着手", "作業中", "完了"];
var state = { records: {}, status: {}, start: "" };
try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && typeof saved === "object") { state.records = saved.records || {}; state.status = saved.status || {}; state.start = saved.start || ""; } } catch (e) { }
function $(id) { return document.getElementById(id); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
function span(text, cls) { var s = document.createElement("span"); s.className = cls; s.textContent = text; return s; }

/* タブ */
var tabs = document.querySelectorAll("nav button");
function show(name) {
  for (var i = 0; i < tabs.length; i++) { var on = tabs[i].getAttribute("data-tab") === name; tabs[i].setAttribute("aria-selected", String(on)); $("tab-" + tabs[i].getAttribute("data-tab")).hidden = !on; }
}
for (var t = 0; t < tabs.length; t++) tabs[t].addEventListener("click", function () { show(this.getAttribute("data-tab")); });

/* 記録: データの種類ごとに一覧を持つ */
function items() { var e = $("entity").value; if (!state.records[e]) state.records[e] = []; return state.records[e]; }
function renderRecords() {
  var q = $("q").value.trim().toLowerCase(), list = $("list"), all = items(), shown = 0; list.textContent = "";
  all.forEach(function (it, i) {
    if (q && (it.title + " " + it.memo + " " + it.feature).toLowerCase().indexOf(q) < 0) return;
    var li = document.createElement("li"); shown++;
    li.appendChild(span(it.title, "t")); li.appendChild(span(it.feature + (it.memo ? " — " + it.memo : ""), "m"));
    var done = document.createElement("button"); done.textContent = it.done ? "済み" : "未了"; done.setAttribute("data-state", it.done ? "2" : "0");
    done.onclick = function () { it.done = !it.done; save(); renderRecords(); }; li.appendChild(done);
    var del = document.createElement("button"); del.textContent = "削除"; del.onclick = function () { all.splice(i, 1); save(); renderRecords(); }; li.appendChild(del);
    list.appendChild(li);
  });
  $("count").textContent = $("entity").value + ": " + shown + " 件 (全 " + all.length + " 件)";
}
$("f").addEventListener("submit", function (e) {
  e.preventDefault();
  items().unshift({ title: $("title").value.trim(), feature: $("feature").value, memo: $("memo").value.trim(), done: false });
  $("title").value = ""; $("memo").value = ""; save(); renderRecords();
});
$("q").addEventListener("input", renderRecords);
$("entity").addEventListener("change", renderRecords);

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
    cells[i].textContent = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
}
$("start").addEventListener("change", function () { state.start = $("start").value; save(); renderPlan(); });

/* 書き出しと読み込み (この端末の中だけ。通信しない) */
$("dump").addEventListener("click", function () { $("io").value = JSON.stringify({ app: PLAN.title, saved: state }, null, 2); $("iomsg").textContent = "下の欄に書き出しました。"; });
$("savefile").addEventListener("click", function () {
  var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: PLAN.title, saved: state }, null, 2)], { type: "application/json" }));
  a.download = KEY.replace(/[^a-z0-9-]/g, "-") + ".json"; document.body.appendChild(a); a.click(); a.remove();
});
$("restore").addEventListener("click", function () {
  try {
    var o = JSON.parse($("io").value), s = o && o.saved;
    if (!s || typeof s !== "object") throw new Error("形が違います");
    state = { records: s.records || {}, status: s.status || {}, start: s.start || "" }; save(); renderAll(); $("iomsg").textContent = "読み込みました。";
  } catch (e) { $("iomsg").textContent = "読み込めませんでした: " + e.message; }
});
$("wipe").addEventListener("click", function () { state = { records: {}, status: {}, start: "" }; save(); renderAll(); $("iomsg").textContent = "この端末の記録を消しました。"; });

function renderAll() { renderRecords(); renderFeatures(); renderPlan(); }
show("records"); renderAll();
