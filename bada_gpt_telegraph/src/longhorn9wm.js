/*
 * longhorn9wm.js — BadaGPT電信の拡張: Longhorn 時代の見た目を、Linux の
 *   ウィンドウ・マネージャ 9wm / w9wm (Plan 9 の rio 風) の操作にアレンジした
 *   デスクトップ環境を、Bada ソースから生成する。
 *
 * 正直な範囲 (重要):
 *   - これは **Microsoft Windows Longhorn ではありません**。Longhorn は Microsoft の
 *     開発コード名 (のちの Windows Vista) で、本システムはそれを複製も生成もしません。
 *     ここで作る **BadaOS Longhorn** は、Longhorn 時代の雰囲気 (Plex 配色・サイドバー) に
 *     着想を得た**独自の概念実装**です。
 *   - ハードウェアを起動する OS ではなく、ブラウザの上で動くデスクトップ環境です。
 *   - 操作は 9wm / w9wm に倣います: 何もない所を押すと**ルートメニュー**、メニューの
 *     「New」から**マウスで矩形を掃く (sweep)** とその大きさの端末ウィンドウができ、
 *     ウィンドウは**細い枠**で、今使っているウィンドウ (current) だけ枠が太くなります。
 *     w9wm の**仮想デスクトップ**も付けます。Longhorn の**サイドバー**を右に置きます。
 *
 *   lh9wmBadaSource(spec)        → badaos-longhorn.bada (BadaInterp で実行できる)
 *   generateLonghorn9wm(spec)    → { html, bada } 自己完結のデスクトップ環境
 *   verifyLonghorn9wm(html,bada) → 構文・オフライン性・Bada の実行を機械検証
 */
"use strict";

function lh9wmBadaSource(spec) {
  spec = spec || {};
  var vdesks = spec.vdesks || 4;
  var L = [];
  L.push("# badaos-longhorn.bada — BadaOS Longhorn: Longhorn 時代の見た目を 9wm / w9wm の操作で");
  L.push("# BadaInterp で実行できます。Microsoft Windows Longhorn ではありません (独自の概念実装)。");
  L.push("");
  L.push('set codename = "longhorn"');
  L.push("set vdesks   = " + vdesks + "        # w9wm の仮想デスクトップ数");
  L.push("");
  L.push("# ── ブート ──");
  L.push("Kern::boot codename");
  L.push("Rio::start                  # Plan 9 の rio / 9wm 風のウィンドウサーバ");
  L.push("Vdesk::count vdesks         # w9wm の仮想デスクトップ");
  L.push("");
  L.push("# ── 9wm のルートメニュー (何もない所を押すと出る) ──");
  L.push('Menu::item "New"            # マウスで矩形を掃いて端末を作る');
  L.push('Menu::item "Reshape"        # ウィンドウを選び、掃いて大きさを変える');
  L.push('Menu::item "Move"           # ウィンドウを選んで動かす');
  L.push('Menu::item "Delete"         # ウィンドウを選んで閉じる');
  L.push('Menu::item "Hide"           # ウィンドウを隠す (サイドバーへ)');
  L.push("");
  L.push("# ── Longhorn の装い ──");
  L.push('Longhorn::theme "plex"      # Longhorn (Plex) の青い配色');
  L.push("Longhorn::sidebar on        # 右の Longhorn サイドバー (時計・仮想デスクトップ・起動)");
  L.push("");
  L.push("# ── 起動時に端末を 1 つ、掃くように作る (9wm: ドラッグで矩形 → ウィンドウ) ──");
  L.push('Sweep::new "9term"');
  L.push('Win::current "9term"');
  L.push("Win::border current         # current だけ枠が太い (9wm)");
  L.push("");
  L.push("Kern::idle");
  L.push('print "BadaOS Longhorn (9wm) — 何もない所を押すとメニュー、New で矩形を掃いてウィンドウ"');
  return L.join("\n");
}

function LH9RT(CFG) {
  "use strict";
  var D = document, R = D.getElementById("os");
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function store(k, d) { try { var v = localStorage.getItem("badaoslh:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("badaoslh:" + k, JSON.stringify(v)); } catch (e) { /* 保存不可 */ } }

  var desk = el("div", "lh-desk"), side = el("div", "lh-side"), rubber = el("div", "lh-rubber"); rubber.hidden = true;
  var zTop = 10, wins = {}, seq = 0, current = null, vdesk = 0, mode = "idle";
  var statusEl = el("div", "lh-status");

  function setStatus(s) { statusEl.textContent = s || ""; }
  function setCurrent(w) {
    current = w; zTop++; if (w) w.root.style.zIndex = zTop;
    Object.keys(wins).forEach(function (k) { wins[k].root.classList.toggle("cur", wins[k] === w); });
  }
  function showVdesk() {
    Object.keys(wins).forEach(function (k) { var w = wins[k]; w.root.style.display = (!w.hidden && w.vdesk === vdesk) ? "" : "none"; });
    Array.prototype.forEach.call(side.querySelectorAll("[data-vd]"), function (b) { b.classList.toggle("on", +b.getAttribute("data-vd") === vdesk); });
  }
  function makeWindow(opt) {
    var id = opt.id || ("w" + (++seq));
    if (wins[id] && !opt.force) { wins[id].hidden = false; wins[id].vdesk = vdesk; showVdesk(); setCurrent(wins[id]); return wins[id]; }
    var root = el("div", "lh-win"), head = el("div", "lh-head"), body = el("div", "lh-body"), grip = el("div", "lh-grip");
    head.innerHTML = '<span class="lh-wt">' + esc((opt.icon ? opt.icon + " " : "") + (opt.title || id)) + '</span><span class="lh-x">✕</span>';
    root.appendChild(head); root.appendChild(body); root.appendChild(grip);
    var r = opt.rect || { x: 60 + (seq % 5) * 26, y: 40 + (seq % 5) * 24, w: 420, h: 280 };
    root.style.left = r.x + "px"; root.style.top = r.y + "px"; root.style.width = Math.max(180, r.w) + "px"; root.style.height = Math.max(120, r.h) + "px";
    desk.appendChild(root);
    var w = { id: id, root: root, body: body, vdesk: vdesk, hidden: false, title: opt.title || id };
    wins[id] = w;
    root.addEventListener("pointerdown", function () { setCurrent(w); });
    /* 移動 (タイトル) */
    var dr = null;
    head.addEventListener("pointerdown", function (e) { if (e.target.className === "lh-x") return; setCurrent(w); dr = { x: e.clientX - root.offsetLeft, y: e.clientY - root.offsetTop }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", function (e) { if (!dr) return; var dk = desk.getBoundingClientRect(); root.style.left = Math.max(0, Math.min(dk.width - 60, e.clientX - dk.left - dr.x)) + "px"; root.style.top = Math.max(0, Math.min(dk.height - 40, e.clientY - dk.top - dr.y)) + "px"; });
    head.addEventListener("pointerup", function () { dr = null; });
    head.querySelector(".lh-x").onclick = function () { closeWin(id); };
    /* リサイズ (右下グリップ) */
    var rz = null;
    grip.addEventListener("pointerdown", function (e) { e.stopPropagation(); setCurrent(w); rz = { x: e.clientX, y: e.clientY, w: root.offsetWidth, h: root.offsetHeight }; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener("pointermove", function (e) { if (!rz) return; root.style.width = Math.max(180, rz.w + e.clientX - rz.x) + "px"; root.style.height = Math.max(120, rz.h + e.clientY - rz.y) + "px"; });
    grip.addEventListener("pointerup", function () { rz = null; });
    if (opt.render) opt.render(body, w);
    setCurrent(w); showVdesk();
    return w;
  }
  function closeWin(id) { var w = wins[id]; if (!w) return; w.root.remove(); delete wins[id]; if (current === w) current = null; refreshHidden(); }
  function hideWin(w) { w.hidden = true; w.root.style.display = "none"; refreshHidden(); }

  /* 埋め込み Bada インタプリタ (ブートのソースを実行してウィンドウを駆動) */
  function runBada(src, hooks, out) {
    var env = {};
    function ev(s) { s = String(s).trim(); var m = s.match(/^"(.*)"$/); if (m) return m[1]; if (/^[-+]?\d+(?:\.\d+)?$/.test(s)) return parseFloat(s); if (Object.prototype.hasOwnProperty.call(env, s)) return env[s]; return s; }
    String(src).split("\n").forEach(function (raw) {
      var l = raw.replace(/#.*$/, "").trim(); if (!l) return; var m;
      if ((m = l.match(/^set\s+(\w+)\s*=\s*(.+)$/))) { env[m[1]] = ev(m[2]); return; }
      if ((m = l.match(/^print\s+(.+)$/))) { out(String(ev(m[1]))); return; }
      if ((m = l.match(/^([A-Za-z]\w*)::(\w+)(?:\s+(.+))?$/))) { var arg = m[3] != null ? ev(m[3]) : null; out(m[1] + "::" + m[2] + (m[3] != null ? " " + m[3] : "")); if (hooks.cmd) hooks.cmd(m[1], m[2], arg); return; }
      out("? " + l);
    });
  }

  var termN = 0;
  function openTerm(rect) {
    termN++;
    return makeWindow({ id: "9term-" + termN, title: "9term", icon: "▚", rect: rect, render: function (b) {
      b.innerHTML = '<div class="lh-term"><pre class="lh-out"></pre><div class="lh-trow"><span>bada;</span><input spellcheck="false" placeholder="print &quot;hi&quot; / boot / Sweep::new &quot;9term&quot;"></div></div>';
      var out = b.querySelector(".lh-out"); function w(s) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; }
      var hooks = termHooks(w);
      w("9term — BadaOS Longhorn。'boot' で badaos-longhorn.bada を実行します。");
      b.querySelector("input").addEventListener("keydown", function (e) { if (e.key !== "Enter") return; var v = this.value.trim(); this.value = ""; if (!v) return; w("bada; " + v); if (v === "boot") { runBada(CFG.bada, hooks, w); return; } if (v === "clear") { out.textContent = ""; return; } runBada(v, hooks, w); });
    } });
  }
  function termHooks(w) {
    return { cmd: function (ns, cmd, arg) {
      if (ns === "Sweep" && cmd === "new") openTerm(null);
      else if (ns === "Win" && cmd === "current") { var k = Object.keys(wins)[Object.keys(wins).length - 1]; if (wins[k]) setCurrent(wins[k]); }
      else if (ns === "Vdesk" && cmd === "count") { /* サイドバーに反映済み */ }
      else if (ns === "Longhorn" && cmd === "sidebar") side.classList.toggle("off", String(arg) === "off");
    } };
  }

  var APPS = {
    "9term": function () { openTerm(null); },
    notes: function () { makeWindow({ id: "notes", title: "ノート", icon: "▤", render: function (b) {
      b.innerHTML = '<textarea class="lh-pad" spellcheck="false"></textarea><div class="lh-trow2"><button class="lh-btn" data-save>保存</button></div>';
      var ta = b.querySelector(".lh-pad"); ta.value = store("note", ""); b.querySelector("[data-save]").onclick = function () { save("note", ta.value); setStatus("保存しました"); };
    } }); },
    about: function () { makeWindow({ id: "about", title: "BadaOS Longhorn について", icon: "ⓘ", rect: { x: 120, y: 90, w: 460, h: 300 }, render: function (b) {
      b.innerHTML = '<h3 style="margin-top:0;color:#bfe0ff">BadaOS Longhorn — 9wm 風</h3>' +
        '<p>Longhorn 時代の見た目 (Plex 配色・サイドバー) を、Linux のウィンドウ・マネージャ <b>9wm / w9wm</b> (Plan 9 の rio 風) の操作にアレンジした、Bada 生成のデスクトップ環境です。</p>' +
        '<p class="lh-mut"><b>操作 (9wm):</b> 何もない所を押すと<b>ルートメニュー</b>。「New」でマウスを<b>掃く (sweep)</b> と、その矩形の大きさの端末ができます。ウィンドウは細い枠で、<b>今使っているもの (current)</b> だけ枠が太くなります。右のサイドバーの数字で<b>仮想デスクトップ</b>を切り替えます (w9wm)。</p>' +
        '<p class="lh-mut"><b>正直な範囲:</b> これは <b>Microsoft Windows Longhorn ではありません</b> (Longhorn は Microsoft の開発コード名)。ハードウェアを起動する OS でもなく、ブラウザ上の概念実装です。データは端末内のみ。</p>';
    } }); }
  };

  /* ── 9wm ルートメニュー ── */
  var menu = el("div", "lh-menu"); menu.hidden = true;
  var MENU = [["new", "New"], ["reshape", "Reshape"], ["move", "Move"], ["delete", "Delete"], ["hide", "Hide"]];
  menu.innerHTML = '<div class="lh-mh">9wm</div>' + MENU.map(function (m) { return '<button data-m="' + m[0] + '">' + m[1] + "</button>"; }).join("");
  menu.querySelectorAll("[data-m]").forEach(function (btn) { btn.onclick = function (e) { e.stopPropagation(); closeMenu(); startMode(btn.getAttribute("data-m")); }; });
  function menuCloser(e) { if (menu.contains(e.target)) return; closeMenu(); }
  function closeMenu() { menu.hidden = true; D.removeEventListener("pointerdown", menuCloser, true); }
  function openMenu(x, y) { var dk = desk.getBoundingClientRect(); menu.style.left = Math.min(x - dk.left, dk.width - 130) + "px"; menu.style.top = Math.min(y - dk.top, dk.height - 186) + "px"; menu.hidden = false; setTimeout(function () { D.addEventListener("pointerdown", menuCloser, true); }, 0); }
  function startMode(m) {
    if (m === "new") { mode = "sweepNew"; setStatus("New: デスクトップをドラッグして端末の矩形を掃いてください"); desk.classList.add("sweep"); }
    else if (m === "reshape") { mode = "reshapePick"; setStatus("Reshape: 大きさを変えるウィンドウをクリック"); }
    else if (m === "move") { mode = "movePick"; setStatus("Move: 動かすウィンドウをクリック (そのままマウスで移動、もう一度クリックで確定)"); }
    else if (m === "delete") { mode = "deletePick"; setStatus("Delete: 閉じるウィンドウをクリック"); }
    else if (m === "hide") { mode = "hidePick"; setStatus("Hide: 隠すウィンドウをクリック"); }
  }
  function resetMode() { mode = "idle"; desk.classList.remove("sweep"); setStatus(""); }

  /* ウィンドウのピック (reshape/move/delete/hide) — キャプチャ段階で捕まえる */
  desk.addEventListener("pointerdown", function (e) {
    var winEl = e.target.closest ? e.target.closest(".lh-win") : null;
    if (mode.indexOf("Pick") > 0 && winEl) {
      var w = wins[Object.keys(wins).filter(function (k) { return wins[k].root === winEl; })[0]];
      e.preventDefault(); e.stopPropagation();
      if (mode === "deletePick") { closeWin(w.id); resetMode(); }
      else if (mode === "hidePick") { hideWin(w); resetMode(); }
      else if (mode === "reshapePick") { reshapeTarget = w; mode = "sweepReshape"; desk.classList.add("sweep"); setStatus("Reshape: 新しい大きさの矩形を掃いてください"); }
      else if (mode === "movePick") { moveTarget = w; mode = "moving"; setStatus("Move: マウスで移動、クリックで確定"); }
      return;
    }
  }, true);
  var reshapeTarget = null, moveTarget = null;
  desk.addEventListener("pointermove", function (e) { if (mode === "moving" && moveTarget) { var dk = desk.getBoundingClientRect(); moveTarget.root.style.left = Math.max(0, e.clientX - dk.left - moveTarget.root.offsetWidth / 2) + "px"; moveTarget.root.style.top = Math.max(0, e.clientY - dk.top - 12) + "px"; } });
  desk.addEventListener("click", function () { if (mode === "moving") { moveTarget = null; resetMode(); } });

  /* ルートの押下: メニュー or 掃き (sweep) ── */
  var sw = null;
  desk.addEventListener("pointerdown", function (e) {
    if (e.target !== desk && !(e.target.className && String(e.target.className).indexOf("lh-wall") >= 0)) { return; }
    if (mode === "sweepNew" || mode === "sweepReshape") {
      var dk = desk.getBoundingClientRect(); sw = { x0: e.clientX - dk.left, y0: e.clientY - dk.top, dk: dk };
      rubber.hidden = false; rubber.style.left = sw.x0 + "px"; rubber.style.top = sw.y0 + "px"; rubber.style.width = "0px"; rubber.style.height = "0px";
      desk.setPointerCapture(e.pointerId);
    } else if (mode === "idle" && e.button === 0 && menu.hidden) { openMenu(e.clientX, e.clientY); }
    else if (mode.indexOf("Pick") > 0) { resetMode(); }
  });
  desk.addEventListener("pointermove", function (e) { if (!sw) return; var x = e.clientX - sw.dk.left, y = e.clientY - sw.dk.top; rubber.style.left = Math.min(sw.x0, x) + "px"; rubber.style.top = Math.min(sw.y0, y) + "px"; rubber.style.width = Math.abs(x - sw.x0) + "px"; rubber.style.height = Math.abs(y - sw.y0) + "px"; });
  desk.addEventListener("pointerup", function (e) {
    if (!sw) return; var x = e.clientX - sw.dk.left, y = e.clientY - sw.dk.top;
    var rect = { x: Math.min(sw.x0, x), y: Math.min(sw.y0, y), w: Math.abs(x - sw.x0), h: Math.abs(y - sw.y0) }; sw = null; rubber.hidden = true;
    if (rect.w < 40 || rect.h < 30) { rect.w = 420; rect.h = 280; }
    if (mode === "sweepReshape" && reshapeTarget) { reshapeTarget.root.style.left = rect.x + "px"; reshapeTarget.root.style.top = rect.y + "px"; reshapeTarget.root.style.width = rect.w + "px"; reshapeTarget.root.style.height = rect.h + "px"; reshapeTarget = null; }
    else { openTerm(rect); }
    resetMode();
  });

  /* ── Longhorn サイドバー ── */
  function refreshHidden() {
    var hid = Object.keys(wins).filter(function (k) { return wins[k].hidden; });
    var box = side.querySelector(".lh-hidden"); if (!box) return;
    box.innerHTML = hid.length ? '<div class="lh-tile-h">隠れているウィンドウ</div>' + hid.map(function (k) { return '<button data-un="' + k + '">' + esc(wins[k].title) + "</button>"; }).join("") : "";
    box.querySelectorAll("[data-un]").forEach(function (x) { x.onclick = function () { var w = wins[x.getAttribute("data-un")]; w.hidden = false; w.vdesk = vdesk; showVdesk(); setCurrent(w); refreshHidden(); }; });
  }
  var clockTile = el("div", "lh-tile lh-clock");
  function tick() { var t = new Date(); clockTile.innerHTML = '<div class="lh-time">' + pad(t.getHours()) + ":" + pad(t.getMinutes()) + '</div><div class="lh-date">' + (t.getMonth() + 1) + "/" + t.getDate() + "</div>"; } tick(); setInterval(tick, 1000 * 20); setInterval(tick, 1000);
  var vdeskTile = el("div", "lh-tile lh-vdesk", '<div class="lh-tile-h">仮想デスクトップ (w9wm)</div><div class="lh-vbtns">' + Array.apply(null, Array(CFG.vdesks || 4)).map(function (_, i) { return '<button data-vd="' + i + '">' + (i + 1) + "</button>"; }).join("") + "</div>");
  vdeskTile.querySelectorAll("[data-vd]").forEach(function (b) { b.onclick = function () { vdesk = +b.getAttribute("data-vd"); showVdesk(); setStatus("仮想デスクトップ " + (vdesk + 1)); }; });
  var launchTile = el("div", "lh-tile", '<div class="lh-tile-h">起動</div><div class="lh-launch"><button data-app="9term">▚ 9term</button><button data-app="notes">▤ ノート</button><button data-app="about">ⓘ このOS</button></div>');
  launchTile.querySelectorAll("[data-app]").forEach(function (b) { b.onclick = function () { APPS[b.getAttribute("data-app")](); }; });
  var hintTile = el("div", "lh-tile lh-hint", '<div class="lh-tile-h">9wm の操作</div><div class="lh-mut">デスクトップを押す → メニュー。<br>New → ドラッグで矩形を掃く → 端末。<br>current だけ枠が太い。</div>');
  var hiddenBox = el("div", "lh-hidden");
  var brand = el("div", "lh-brand", "BadaOS <b>Longhorn</b><span>9wm 風 · Bada</span>");
  side.appendChild(brand); side.appendChild(clockTile); side.appendChild(vdeskTile); side.appendChild(launchTile); side.appendChild(hintTile); side.appendChild(hiddenBox);

  var wall = el("div", "lh-wall"); desk.appendChild(wall);
  desk.appendChild(rubber); desk.appendChild(menu);
  R.appendChild(desk); R.appendChild(side); R.appendChild(statusEl);

  /* ── ブート: badaos-longhorn.bada を実行し、最初の端末を掃いて作る ── */
  var boot = el("div", "lh-boot", '<div class="lh-blogo">◳</div><div class="lh-bname">BadaOS Longhorn</div><div class="lh-bsub">9wm 風 · Plan 9 rio の操作 · Bada</div><div class="lh-bnote">Microsoft Windows Longhorn ではありません · 概念実装</div>');
  R.appendChild(boot);
  setTimeout(function () {
    boot.classList.add("gone");
    var first = openTerm({ x: 70, y: 56, w: 460, h: 300 }); var out = first.body.querySelector(".lh-out");
    function w(s) { if (out) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; } }
    w("— boot —"); runBada(CFG.bada, termHooks(w), w);
    setTimeout(function () { boot.remove(); }, 600);
  }, 1200);
}

var LH9_CSS = [
  "*{box-sizing:border-box}html,body,#os{height:100%;margin:0}",
  "body{font:14px/1.5 -apple-system,'Segoe UI','Hiragino Kaku Gothic ProN','Yu Gothic UI','Noto Sans JP',system-ui,sans-serif;overflow:hidden;color:#eaf3ff}",
  "#os{position:relative;background:#06101f;display:flex}",
  /* Longhorn (Plex) 風の壁紙 */
  ".lh-desk{position:relative;flex:1;overflow:hidden;background:radial-gradient(1100px 620px at 30% -10%,#2f6fb0,#143a63 45%,#0a2037 75%,#071628);touch-action:none}",
  ".lh-desk.sweep{cursor:crosshair}",
  ".lh-wall{position:absolute;inset:0;pointer-events:none;background:radial-gradient(760px 300px at 72% 118%,rgba(120,200,255,.28),transparent),linear-gradient(0deg,rgba(0,0,0,.25),transparent 40%)}",
  ".lh-wall::after{content:'';position:absolute;left:-10%;right:-10%;bottom:-8%;height:46%;border-radius:50%/100% 100% 0 0;background:linear-gradient(0deg,rgba(90,170,235,.35),transparent);filter:blur(2px)}",
  /* ウィンドウ (9wm: 細い枠・current だけ太い) */
  ".lh-win{position:absolute;min-width:180px;min-height:120px;background:#0e1f33;border:1px solid #3a5f86;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.45)}",
  ".lh-win.cur{border:3px solid #7fc0ff;box-shadow:0 14px 40px rgba(0,0,0,.6),0 0 0 1px rgba(127,192,255,.3)}",
  ".lh-head{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;cursor:move;touch-action:none;user-select:none;background:linear-gradient(180deg,#2d6bb0,#1b4a82);border-bottom:1px solid #16304f}",
  ".lh-win.cur .lh-head{background:linear-gradient(180deg,#3f86d8,#245c9a)}",
  ".lh-wt{font-size:12.5px;font-weight:600;text-shadow:0 1px 1px rgba(0,0,0,.4)}.lh-x{cursor:pointer;padding:0 5px;border-radius:4px;font-size:12px}.lh-x:hover{background:#ff5a5a}",
  ".lh-body{flex:1;overflow:auto;padding:10px;background:linear-gradient(180deg,#0e1f33,#0b1829)}",
  ".lh-grip{position:absolute;right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,#4f7cae 50%)}",
  ".lh-mut{color:#9fc0e4;font-size:12.5px}",
  /* 端末 */
  ".lh-term{display:flex;flex-direction:column;height:100%}.lh-out{flex:1;margin:0;overflow:auto;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;white-space:pre-wrap;background:#071423;border:1px solid #1c3853;border-radius:4px;padding:8px;color:#cfe6ff}",
  ".lh-trow{display:flex;gap:6px;align-items:center;margin-top:6px}.lh-trow span{font-family:ui-monospace,monospace;color:#7fc0ff}.lh-trow input{flex:1;background:#071423;color:#eaf3ff;border:1px solid #1c3853;border-radius:4px;padding:6px 8px;font-family:ui-monospace,monospace}",
  ".lh-trow2{margin-top:6px}.lh-pad{width:100%;height:calc(100% - 42px);background:#071423;color:#eaf3ff;border:1px solid #1c3853;border-radius:4px;padding:8px;font:inherit;resize:none}",
  ".lh-btn{background:#1b4a82;color:#fff;border:1px solid #2d6bb0;border-radius:5px;padding:6px 12px;cursor:pointer}",
  /* ルートメニュー (9wm 風: 素朴) */
  ".lh-menu{position:absolute;z-index:9000;min-width:118px;background:#0b1d31;border:1px solid #7fc0ff;box-shadow:0 10px 24px rgba(0,0,0,.5)}",
  ".lh-menu .lh-mh{font-size:10px;color:#6f93b8;padding:4px 10px;border-bottom:1px solid #1c3853}",
  ".lh-menu button{display:block;width:100%;text-align:left;background:none;border:none;color:#eaf3ff;padding:7px 12px;cursor:pointer;font:13px/1 inherit}.lh-menu button:hover{background:#2d6bb0}",
  ".lh-rubber{position:absolute;z-index:8000;border:1.5px dashed #bfe0ff;background:rgba(127,192,255,.14);pointer-events:none}",
  /* Longhorn サイドバー */
  ".lh-side{width:210px;flex:0 0 210px;background:linear-gradient(180deg,rgba(10,26,46,.96),rgba(6,16,31,.96));border-left:1px solid #1c3853;padding:10px;display:flex;flex-direction:column;gap:10px;overflow:auto}",
  ".lh-side.off{display:none}",
  ".lh-brand{font-size:15px;color:#cfe6ff;padding:4px 2px}.lh-brand b{color:#7fc0ff}.lh-brand span{display:block;font-size:10px;color:#6f93b8}",
  ".lh-tile{background:linear-gradient(180deg,rgba(45,107,176,.22),rgba(10,26,46,.3));border:1px solid #1c3853;border-radius:8px;padding:9px}",
  ".lh-tile-h{font-size:10.5px;color:#8fb4da;margin-bottom:6px;letter-spacing:.04em}",
  ".lh-clock{text-align:center}.lh-time{font-size:30px;font-weight:300;font-variant-numeric:tabular-nums;color:#eaf3ff}.lh-date{font-size:12px;color:#9fc0e4}",
  ".lh-vbtns,.lh-launch{display:flex;flex-wrap:wrap;gap:6px}.lh-vbtns button{width:34px;height:30px}.lh-tile button{background:#12304f;color:#dCEBff;border:1px solid #2d6bb0;border-radius:6px;padding:6px 9px;cursor:pointer;font:12px inherit}.lh-tile button:hover,.lh-tile button.on{background:#2d6bb0}.lh-launch button{flex:1;text-align:left}",
  ".lh-hidden button{display:block;width:100%;text-align:left;margin-top:5px}",
  ".lh-hint .lh-mut{font-size:11.5px;line-height:1.6}",
  ".lh-status{position:absolute;left:0;bottom:0;background:rgba(6,16,31,.9);color:#bfe0ff;font-size:12px;padding:4px 10px;border-top:1px solid #1c3853;border-right:1px solid #1c3853;border-radius:0 8px 0 0;max-width:70%;pointer-events:none}.lh-status:empty{display:none}",
  /* ブート */
  ".lh-boot{position:absolute;inset:0;z-index:9999;background:radial-gradient(900px 500px at 50% 35%,#1b4a82,#06101f);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:opacity .5s}.lh-boot.gone{opacity:0;pointer-events:none}",
  ".lh-blogo{font-size:66px;color:#7fc0ff}.lh-bname{font-size:26px;font-weight:300;letter-spacing:.14em}.lh-bsub{color:#9fc0e4;font-size:13px}.lh-bnote{color:#6f93b8;font-size:11px;margin-top:4px}",
  "@media(max-width:720px){.lh-side{width:150px;flex-basis:150px}.lh-time{font-size:22px}}"
].join("\n");

function generateLonghorn9wm(spec) {
  spec = spec || {};
  var vdesks = spec.vdesks || 4;
  var bada = lh9wmBadaSource(spec);
  var CFG = { vdesks: vdesks, bada: bada };
  var js = '"use strict";\n(' + LH9RT.toString() + ')(' + scriptJSON(CFG) + ');';
  var html = "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"UTF-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n" +
    "<meta name=\"generator\" content=\"BadaGPT Telegraph — BadaOS Longhorn (9wm)\">\n" +
    "<title>BadaOS Longhorn — 9wm 風デスクトップ (Bada)</title>\n<style>\n" + LH9_CSS + "\n</style>\n</head>\n" +
    "<body>\n<div id=\"os\"></div>\n<script>\n" + js + "\n<\/script>\n</body>\n</html>\n";
  return { html: html, bada: bada, slug: "badaos-longhorn-9wm", title: "BadaOS Longhorn (9wm)" };
}

function verifyLonghorn9wm(html, bada) {
  var checks = [];
  function add(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  add("HTML 文書の骨格", /^<!DOCTYPE html>/i.test(html.trim()) && /<\/html>\s*$/i.test(html.trim()), "DOCTYPE と </html>");
  var scripts = extractScripts(html), syntaxErr = "";
  scripts.forEach(function (s) { try { new Function(s); } catch (e) { syntaxErr = syntaxErr || e.message; } }); // eslint-disable-line no-new-func
  add("JavaScript 構文", scripts.length > 0 && !syntaxErr, syntaxErr || scripts.length + " 個のスクリプト");
  var ext = html.match(/\b(?:src|href)\s*=\s*["']https?:\/\/[^"']+/gi) || [];
  add("オフライン動作 (外部読み込みなし)", ext.length === 0, ext.length ? ext[0] : "外部 URL 0 件");
  add("9wm の操作 (ルートメニュー・掃いて作成・current)", /lh-menu/.test(html) && /sweepNew/.test(html) && /\.cur\b/.test(html) && /lh-rubber/.test(html), "root menu / sweep / current window");
  add("w9wm の仮想デスクトップ", /data-vd=/.test(html) && /showVdesk/.test(html), "virtual desktops");
  add("Longhorn のサイドバーと配色", /lh-side/.test(html) && /Longhorn/.test(html) && /plex/.test(bada), "sidebar / Plex");
  var ran = false, cmds = [], err = "";
  try { var bi = new BadaInterp(function (ns, cmd) { cmds.push(ns + "::" + cmd); }); bi.run(bada); ran = true; } catch (e) { err = e.message; }
  add("Bada ソースが BadaInterp で実行できる", ran, err || cmds.length + " コマンド");
  add("9wm / Longhorn の命令", cmds.indexOf("Rio::start") >= 0 && cmds.indexOf("Sweep::new") >= 0 && cmds.indexOf("Longhorn::sidebar") >= 0, "Rio::start / Sweep::new / Longhorn::sidebar");
  add("製品向けサイズ", html.length < 2000000, Math.round(utf8(html).length / 1024) + " KB");
  return { ok: checks.every(function (c) { return c.ok; }), checks: checks };
}
