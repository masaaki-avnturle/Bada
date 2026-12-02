/*
 * quantumos.js — BadaGPT電信の拡張: Bada (量子プログラミング言語) で「量子OS」の
 *               ソースコードを生成し、製品向けの自己完結デスクトップ環境を錬成する。
 *
 * 正直な範囲 (重要):
 *   - これは **Microsoft Windows ではありません**。Windows / Windows 14 は Microsoft の
 *     製品で、本システムはそれを複製も生成もしません。ここで作るのは **BadaOS 14** という
 *     独自の名前の、実際にブラウザで動く「デスクトップ環境 (ウィンドウ・システム)」です。
 *     画面上の「ウィンドウ」(ドラッグできる枠) がそのまま "windows" の意味です。
 *   - ハードウェアを起動する OS カーネルではありません。CPU・ドライバ・ブートローダは
 *     持たず、ブラウザの上で動く**概念実装 (シミュレーション)** です。だから「製品向け」とは、
 *     既存のパイプラインが作る Windows / Linux / Android / web の**配布物に同梱して**
 *     インストールして使える、という意味です。
 *   - 量子スケジューラは、準備完了プロセスを重ね合わせに置いて測定で 1 つを選ぶ、という
 *     **モデル (可視化)** です。今日の PC は古典計算機なので、実際の実行は古典的に行います。
 *
 * 生成物:
 *   - osBadaSource(spec)     → badaos14.bada (BadaInterp で実行できる量子OSのソース)
 *   - generateQuantumOS(spec)→ { html, bada } 自己完結のデスクトップ環境 HTML
 *   - verifyQuantumOS(html,bada) → 構文・オフライン性・Bada の実行を機械検証
 */
"use strict";

/* 既定の常駐プロセス (量子スケジューラの対象) */
var OS_PROCESSES = ["winmgr", "desktop", "terminal", "qsched", "files", "clock"];

/* ───────────── Bada 言語で書いた量子OSのソース ───────────── */
function osBadaSource(spec) {
  spec = spec || {};
  var version = spec.version || 14;
  var qubits = 3; /* 2^3 = 8 スケジューラ・スロット */
  var procs = (spec.processes && spec.processes.length) ? spec.processes : OS_PROCESSES;
  var L = [];
  L.push("# badaos" + version + ".bada — BadaOS " + version + ": 量子スケジュール式デスクトップ環境 (Bada)");
  L.push("# BadaInterp で実行できます。これは概念実装であり、ハードウェアを起動する OS ではありません。");
  L.push("# Microsoft Windows ではありません (独自の BadaOS)。画面の「ウィンドウ」がそのまま windows です。");
  L.push("");
  L.push("set version   = " + version);
  L.push("set qubits    = " + qubits + "        # 2^" + qubits + " = " + (1 << qubits) + " スケジューラ・スロット (重ね合わせ)");
  L.push("set tick      = 0");
  L.push("");
  L.push("# ── ブート ──");
  L.push("Kern::boot version");
  L.push("Kern::seed qubits");
  L.push('print "BadaOS ' + version + ' — quantum-scheduled desktop (concept, Bada)"');
  L.push("");
  L.push("# ── 追記のみのプロセス台帳 (TupleSpace: 事実は積み上がるだけ) ──");
  procs.forEach(function (p, i) {
    L.push("set proc_" + i + " = " + (i + 1));
    L.push('proc_' + i + ' <- "' + p + '"');
    L.push("Proc::spawn proc_" + i);
    L.push("Omega::push proc_" + i + " as process");
  });
  L.push("");
  L.push("# ── 量子スケジューラ: 準備完了プロセスを重ね合わせ、測定で 1 つに収束して dispatch ──");
  L.push("Qsched::reset qubits");
  L.push("Qsched::hadamard qubits     # 等重ね合わせ (全プロセスが同じ確率)");
  L.push("Qsched::entangle            # 優先度をベル状態風に結合 (零は保存する位相)");
  L.push("Qsched::measure             # 収束 → 走らせるプロセスを 1 つ選ぶ");
  L.push("Kern::dispatch");
  L.push("");
  L.push("# ── ウィンドウ・マネージャ (画面上の windows を開く) ──");
  L.push('Win::open "terminal"');
  L.push('Win::open "qsched"');
  L.push('Win::open "files"');
  L.push('Win::focus "terminal"');
  L.push("Win::tile");
  L.push("");
  L.push("Kern::idle");
  L.push('print "ready."');
  return L.join("\n");
}

/* ───────────── デスクトップ環境のランタイム (生成 HTML に埋め込む) ───────────── */
function OSRT(CFG) {
  "use strict";
  var D = document, R = D.getElementById("os");
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function store(k, d) { try { var v = localStorage.getItem("badaos:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("badaos:" + k, JSON.stringify(v)); } catch (e) { /* 保存不可 */ } }

  /* ── ウィンドウ・マネージャ ── */
  var zTop = 20, wins = {};
  var desk = el("div", "desk"), bar = el("div", "taskbar"), tasks = el("div", "tasks");
  function focusWin(w) { zTop++; w.root.style.zIndex = zTop; Object.keys(wins).forEach(function (k) { wins[k].root.classList.toggle("active", wins[k] === w); if (wins[k].tab) wins[k].tab.classList.toggle("on", wins[k] === w); }); }
  function closeWin(id) { var w = wins[id]; if (!w) return; w.root.remove(); if (w.tab) w.tab.remove(); delete wins[id]; }
  function openWindow(opt) {
    if (wins[opt.id]) { var ex = wins[opt.id]; ex.root.hidden = false; focusWin(ex); return ex; }
    var root = el("div", "win"), head = el("div", "winbar"), body = el("div", "winbody");
    head.innerHTML = '<span class="wt">' + esc(opt.icon ? opt.icon + " " : "") + esc(opt.title) + '</span><span class="wbtns"><button class="wmin">—</button><button class="wmax">▢</button><button class="wcl">✕</button></span>';
    root.appendChild(head); root.appendChild(body); root.style.width = (opt.w || 460) + "px"; root.style.height = (opt.h || 320) + "px";
    var n = Object.keys(wins).length; root.style.left = (40 + n * 28) + "px"; root.style.top = (36 + n * 26) + "px";
    desk.appendChild(root);
    var w = { id: opt.id, root: root, body: body, max: false, rect: null };
    wins[opt.id] = w;
    var tab = el("button", "task", esc((opt.icon || "▦") + " " + opt.title)); tab.onclick = function () { root.hidden = false; focusWin(w); }; tasks.appendChild(tab); w.tab = tab;
    /* ドラッグ */
    var drag = null;
    head.addEventListener("pointerdown", function (e) { if (e.target.tagName === "BUTTON") return; focusWin(w); drag = { x: e.clientX - root.offsetLeft, y: e.clientY - root.offsetTop }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", function (e) { if (!drag) return; root.style.left = Math.max(0, Math.min(R.clientWidth - 80, e.clientX - drag.x)) + "px"; root.style.top = Math.max(0, Math.min(R.clientHeight - 80, e.clientY - drag.y)) + "px"; });
    head.addEventListener("pointerup", function () { drag = null; });
    root.addEventListener("pointerdown", function () { focusWin(w); });
    head.querySelector(".wcl").onclick = function () { closeWin(opt.id); };
    head.querySelector(".wmin").onclick = function () { root.hidden = true; };
    head.querySelector(".wmax").onclick = function () {
      if (w.max) { root.style.left = w.rect.l; root.style.top = w.rect.t; root.style.width = w.rect.w; root.style.height = w.rect.h; w.max = false; }
      else { w.rect = { l: root.style.left, t: root.style.top, w: root.style.width, h: root.style.height }; root.style.left = "0px"; root.style.top = "0px"; root.style.width = "100%"; root.style.height = "100%"; w.max = true; }
    };
    if (opt.render) opt.render(body, w);
    focusWin(w);
    return w;
  }
  function tile() {
    var ks = Object.keys(wins).filter(function (k) { return !wins[k].root.hidden; }), n = ks.length; if (!n) return;
    var cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), cw = R.clientWidth / cols, ch = (R.clientHeight - 44) / rows;
    ks.forEach(function (k, i) { var w = wins[k], c = i % cols, r = Math.floor(i / cols); w.root.style.left = (c * cw) + "px"; w.root.style.top = (r * ch) + "px"; w.root.style.width = (cw - 8) + "px"; w.root.style.height = (ch - 8) + "px"; });
  }

  /* ── アプリ ── */
  function openApp(name) {
    name = String(name).toLowerCase();
    if (APPS[name]) return APPS[name]();
    return openWindow({ id: name, title: name, icon: "▦", render: function (b) { b.innerHTML = '<p class="muted">アプリ「' + esc(name) + '」は見つかりません。</p>'; } });
  }

  /* 埋め込み Bada インタプリタ (量子OSのソースを実行し、ウィンドウを駆動する) */
  function runBada(src, hooks, out) {
    var env = {};
    function ev(s) { s = String(s).trim(); var m = s.match(/^"(.*)"$/); if (m) return m[1]; if (/^[-+]?\d+(?:\.\d+)?$/.test(s)) return parseFloat(s); if (Object.prototype.hasOwnProperty.call(env, s)) return env[s]; return s; }
    String(src).split("\n").forEach(function (raw) {
      var l = raw.replace(/#.*$/, "").trim(); if (!l) return; var m;
      if ((m = l.match(/^set\s+(\w+)\s*=\s*(.+)$/))) { env[m[1]] = ev(m[2]); return; }
      if ((m = l.match(/^(\w+)\s*<-\s*(.+)$/))) { env[m[1]] = ev(m[2]); return; }
      if ((m = l.match(/^(\w+)\s*(?:-<|>-)\s*(.+)$/))) { return; }
      if ((m = l.match(/^print\s+(.+)$/))) { out(String(ev(m[1]))); return; }
      if ((m = l.match(/^Omega::push\s+(\w+)(?:\s+as\s+(\w+))?$/))) { out("Ω::push " + (m[2] || "node")); if (hooks.push) hooks.push(m[2] || "node", env[m[1]]); return; }
      if ((m = l.match(/^([A-Za-z]\w*)::(\w+)(?:\s+(.+))?$/))) { var arg = m[3] != null ? ev(m[3]) : null; out(m[1] + "::" + m[2] + (m[3] != null ? " " + m[3] : "")); if (hooks.cmd) hooks.cmd(m[1], m[2], arg); return; }
      out("? " + l);
    });
  }

  var ledger = store("ledger", []); /* 追記のみのプロセス台帳 */
  var APPS = {
    terminal: function () {
      return openWindow({ id: "terminal", title: "ターミナル (Bada)", icon: "🖥", w: 560, h: 380, render: function (b) {
        b.innerHTML = '<div class="term"><pre class="tout" id="tout"></pre><div class="trow"><span>bada&gt;</span><input id="tin" spellcheck="false" placeholder="print \"hello\"  /  boot  /  help"></div><div class="trow2"><button id="tboot">⚡ boot (badaos' + CFG.version + '.bada)</button><button id="tsrc">📄 ソースを表示</button><button id="tclr">消去</button></div></div>';
        var out = b.querySelector("#tout");
        function w(s) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; }
        var hooks = { cmd: function (ns, cmd, arg) {
          if (ns === "Win" && cmd === "open") openApp(arg);
          else if (ns === "Win" && cmd === "focus") { var k = String(arg); if (wins[k]) focusWin(wins[k]); }
          else if (ns === "Win" && cmd === "tile") tile();
          else if (ns === "Qsched" && cmd === "measure") { var pick = scheduleOnce(); w("  → dispatch: " + pick); }
        }, push: function (as, val) { ledger.push({ as: as, val: val, at: Date.now() }); save("ledger", ledger.slice(-200)); } };
        w("BadaOS " + CFG.version + " — ターミナル。'boot' で " + "badaos" + CFG.version + ".bada を実行します。");
        b.querySelector("#tin").addEventListener("keydown", function (e) { if (e.key !== "Enter") return; var v = this.value.trim(); this.value = ""; if (!v) return; w("bada> " + v);
          if (v === "boot") { runBada(CFG.bada, hooks, w); return; }
          if (v === "help") { w("コマンド: print \"...\" / set x = n / Win::open \"files\" / Qsched::measure / boot / clear"); return; }
          if (v === "clear") { out.textContent = ""; return; }
          runBada(v, hooks, w);
        });
        b.querySelector("#tboot").onclick = function () { w("— boot —"); runBada(CFG.bada, hooks, w); };
        b.querySelector("#tsrc").onclick = function () { APPS.source(); };
        b.querySelector("#tclr").onclick = function () { out.textContent = ""; };
      } });
    },
    source: function () {
      return openWindow({ id: "source", title: "badaos" + CFG.version + ".bada", icon: "📄", w: 560, h: 420, render: function (b) {
        b.innerHTML = '<pre class="code"></pre><div class="trow2"><button id="dlbada">⤓ badaos' + CFG.version + '.bada を保存</button></div>';
        b.querySelector(".code").textContent = CFG.bada;
        b.querySelector("#dlbada").onclick = function () { var a = D.createElement("a"); a.href = URL.createObjectURL(new Blob([CFG.bada], { type: "text/plain" })); a.download = "badaos" + CFG.version + ".bada"; a.click(); };
      } });
    },
    qsched: function () {
      return openWindow({ id: "qsched", title: "量子スケジューラ", icon: "⚛", w: 480, h: 400, render: function (b) {
        b.innerHTML = '<p class="muted">準備完了プロセスを重ね合わせに置き、測定で走らせる 1 つに収束させるモデルです (実際の実行は古典的)。</p><div class="row2"><button id="qh">H (等重ね合わせ)</button><button id="qe">entangle (優先度)</button><button class="pri" id="qm">measure → dispatch</button></div><div id="qbars"></div><div class="muted" id="qpick"></div>';
        var procs = CFG.processes || ["winmgr", "desktop", "terminal", "qsched", "files", "clock"];
        var amp = procs.map(function () { return 0; }); amp[0] = 1; var entangled = false;
        function probs() { var s = amp.reduce(function (a, x) { return a + x * x; }, 0) || 1; return amp.map(function (x) { return x * x / s; }); }
        function draw(sel) { var p = probs(); b.querySelector("#qbars").innerHTML = procs.map(function (nm, i) { return '<div class="qrow' + (sel === i ? " sel" : "") + '"><span>' + esc(nm) + '</span><div class="qbar"><div style="width:' + (p[i] * 100).toFixed(1) + '%"></div></div><span class="mono">' + (p[i] * 100).toFixed(1) + '%</span></div>'; }).join(""); }
        b.querySelector("#qh").onclick = function () { amp = procs.map(function () { return 1; }); entangled = false; b.querySelector("#qpick").textContent = "等重ね合わせ H|0…⟩"; draw(); };
        b.querySelector("#qe").onclick = function () { entangled = true; amp = procs.map(function (nm, i) { return (procs.length - i); }); b.querySelector("#qpick").textContent = "優先度で結合 (上ほど高優先)"; draw(); };
        b.querySelector("#qm").onclick = function () { var p = probs(), r = Math.random(), k = 0; while (k < p.length - 1 && r > p[k]) { r -= p[k]; k++; } amp = procs.map(function (_, i) { return i === k ? 1 : 0; }); draw(k); b.querySelector("#qpick").textContent = "測定で収束 → dispatch: " + procs[k]; };
        draw();
      } });
    },
    files: function () {
      return openWindow({ id: "files", title: "ファイル", icon: "🗂", w: 440, h: 340, render: function (b) {
        function render() { var fs = store("files", {}); var names = Object.keys(fs); b.querySelector("#flist").innerHTML = names.length ? names.map(function (n) { return '<div class="fitem"><span>📄 ' + esc(n) + '</span><span><button data-o="' + esc(n) + '">開く</button><button data-d="' + esc(n) + '">削除</button></span></div>'; }).join("") : '<p class="muted">ファイルはありません。</p>';
          b.querySelectorAll("[data-o]").forEach(function (x) { x.onclick = function () { APPS.notepad(x.getAttribute("data-o")); }; });
          b.querySelectorAll("[data-d]").forEach(function (x) { x.onclick = function () { var fs = store("files", {}); delete fs[x.getAttribute("data-d")]; save("files", fs); render(); }; }); }
        b.innerHTML = '<div class="row2"><input id="fnew" placeholder="新しいファイル名.txt"><button id="fmk">作成</button></div><div id="flist"></div>';
        b.querySelector("#fmk").onclick = function () { var n = b.querySelector("#fnew").value.trim(); if (!n) return; var fs = store("files", {}); if (!fs[n]) fs[n] = ""; save("files", fs); b.querySelector("#fnew").value = ""; render(); APPS.notepad(n); };
        render();
      } });
    },
    notepad: function (file) {
      var id = "notepad:" + (file || "new");
      return openWindow({ id: id, title: "メモ帳 — " + (file || "無題"), icon: "📝", w: 420, h: 300, render: function (b) {
        var fs = store("files", {}); b.innerHTML = '<textarea class="pad" spellcheck="false"></textarea><div class="trow2"><button class="pri" id="psave">保存</button></div>';
        var ta = b.querySelector(".pad"); ta.value = file ? (fs[file] || "") : "";
        b.querySelector("#psave").onclick = function () { var nm = file || ("メモ-" + Date.now() + ".txt"); var fs = store("files", {}); fs[nm] = ta.value; save("files", fs); toast("保存しました: " + nm); };
      } });
    },
    settings: function () {
      return openWindow({ id: "settings", title: "設定", icon: "⚙", w: 380, h: 300, render: function (b) {
        b.innerHTML = '<label class="srow">テーマ <select id="sth"><option value="dark">ダーク</option><option value="light">ライト</option></select></label>' +
          '<label class="srow">アクセント <input type="color" id="sac"></label>' +
          '<label class="srow">壁紙 <select id="swp"><option value="aurora">オーロラ</option><option value="deep">ディープ</option><option value="grid">グリッド</option></select></label>' +
          '<p class="muted">設定はこの端末内に保存されます。</p>';
        var th = b.querySelector("#sth"); th.value = D.body.getAttribute("data-theme") || "dark"; th.onchange = function () { D.body.setAttribute("data-theme", th.value); save("theme", th.value); };
        var ac = b.querySelector("#sac"); ac.value = store("accent", CFG.accent); ac.oninput = function () { D.documentElement.style.setProperty("--acc", ac.value); save("accent", ac.value); };
        var wp = b.querySelector("#swp"); wp.value = store("wall", "aurora"); wp.onchange = function () { desk.setAttribute("data-wall", wp.value); save("wall", wp.value); };
      } });
    },
    about: function () {
      return openWindow({ id: "about", title: "BadaOS について", icon: "ℹ", w: 480, h: 360, render: function (b) {
        b.innerHTML = '<h3 style="margin-top:0;color:var(--acc)">BadaOS ' + CFG.version + '</h3>' +
          '<p>Bada (量子プログラミング言語) のソースから、BadaGPT電信が生成した<b>量子スケジュール式デスクトップ環境</b>です。</p>' +
          '<p class="muted"><b>正直な範囲:</b> これは <b>Microsoft Windows ではありません</b>。ハードウェアを起動する OS カーネルでもありません。ブラウザの上で動く<b>概念実装 (シミュレーション)</b> で、画面上のドラッグできる「ウィンドウ」がそのまま windows の意味です。量子スケジューラは、準備完了プロセスを重ね合わせて測定で 1 つに収束させる<b>モデル</b>で、実際の実行は古典的に行います。データは端末内に保存され、ネットワーク通信はありません。</p>' +
          '<p class="muted">ソース: <code>badaos' + CFG.version + '.bada</code> (ターミナルの「ソースを表示」から保存できます)。</p>';
      } });
    }
  };

  /* 量子スケジューラを 1 回動かし、走らせるプロセス名を返す (優先度 ∝ 1/順位) */
  function scheduleOnce() {
    var procs = CFG.processes || ["winmgr", "desktop", "terminal", "qsched", "files", "clock"];
    var wts = procs.map(function (_, i) { return procs.length - i; }), s = wts.reduce(function (a, x) { return a + x; }, 0);
    var r = Math.random() * s, k = 0; while (k < procs.length - 1 && r > wts[k]) { r -= wts[k]; k++; } return procs[k];
  }

  /* ── トースト ── */
  var toastEl = el("div", "toast"); function toast(s) { toastEl.textContent = s; toastEl.classList.add("show"); setTimeout(function () { toastEl.classList.remove("show"); }, 1800); }

  /* ── デスクトップ・アイコン ── */
  var icons = [["terminal", "🖥", "ターミナル"], ["qsched", "⚛", "量子スケジューラ"], ["files", "🗂", "ファイル"], ["notepad", "📝", "メモ帳"], ["settings", "⚙", "設定"], ["about", "ℹ", "BadaOS について"]];
  var iconWrap = el("div", "icons");
  icons.forEach(function (ic) { var d = el("div", "dicon", '<div class="ig">' + ic[1] + '</div><div class="il">' + esc(ic[2]) + '</div>'); d.ondblclick = function () { openApp(ic[0]); }; d.onclick = function () { d.classList.add("sel"); setTimeout(function () { d.classList.remove("sel"); }, 1200); }; iconWrap.appendChild(d); });
  desk.appendChild(iconWrap);
  desk.setAttribute("data-wall", store("wall", "aurora"));

  /* ── スタートメニュー + タスクバー ── */
  var start = el("button", "start", "⬡ BadaOS");
  var menu = el("div", "startmenu"); menu.hidden = true;
  menu.innerHTML = '<div class="mh">BadaOS ' + CFG.version + '</div>' + icons.map(function (ic) { return '<button data-app="' + ic[0] + '">' + ic[1] + " " + esc(ic[2]) + "</button>"; }).join("") + '<div class="mf"><button data-app="about">ℹ バージョン情報</button></div>';
  menu.querySelectorAll("[data-app]").forEach(function (x) { x.onclick = function () { menu.hidden = true; openApp(x.getAttribute("data-app")); }; });
  start.onclick = function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; };
  D.addEventListener("click", function () { menu.hidden = true; });
  var clock = el("div", "clock"); function tickClock() { var t = new Date(); clock.textContent = pad(t.getHours()) + ":" + pad(t.getMinutes()) + ":" + pad(t.getSeconds()); } tickClock(); setInterval(tickClock, 1000);
  bar.appendChild(start); bar.appendChild(tasks); bar.appendChild(clock);

  R.appendChild(desk); R.appendChild(bar); R.appendChild(menu); R.appendChild(toastEl);
  var ac0 = store("accent", CFG.accent); if (ac0) D.documentElement.style.setProperty("--acc", ac0);
  var th0 = store("theme", CFG.theme); if (th0) D.body.setAttribute("data-theme", th0);

  /* ── ブート → 自動で量子OSを起動 (badaosNN.bada を実行してウィンドウを開く) ── */
  var boot = el("div", "boot", '<div class="blogo">⬡</div><div class="bname">BadaOS ' + CFG.version + '</div><div class="bsub">quantum-scheduled desktop · Bada</div><div class="bprog"><div></div></div><div class="bnote">Microsoft Windows ではありません · 概念実装</div>');
  R.appendChild(boot);
  setTimeout(function () { boot.querySelector(".bprog>div").style.width = "100%"; }, 60);
  setTimeout(function () {
    boot.classList.add("gone");
    /* ブート・スクリプト (badaos.bada) を実行して最初のウィンドウを開く */
    var tw = APPS.terminal(); var out = tw.body.querySelector("#tout");
    function w(s) { if (out) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; } }
    var hooks = { cmd: function (ns, cmd, arg) { if (ns === "Win" && cmd === "open") openApp(arg); else if (ns === "Win" && cmd === "focus") { if (wins[String(arg)]) focusWin(wins[String(arg)]); } else if (ns === "Win" && cmd === "tile") tile(); else if (ns === "Qsched" && cmd === "measure") w("  → dispatch: " + scheduleOnce()); }, push: function (as, val) { ledger.push({ as: as, val: val, at: Date.now() }); save("ledger", ledger.slice(-200)); } };
    w("— boot —"); runBada(CFG.bada, hooks, w);
    setTimeout(function () { boot.remove(); }, 600);
  }, 1300);
}

/* ───────────── デスクトップ環境の CSS ───────────── */
var OS_CSS = [
  ":root{--acc:__ACC__}",
  "*{box-sizing:border-box}html,body,#os{height:100%;margin:0}",
  "body{font:14px/1.5 -apple-system,'Hiragino Kaku Gothic ProN','Yu Gothic UI','Noto Sans JP',system-ui,sans-serif;overflow:hidden}",
  "body[data-theme=dark]{--fg:#e8f0ff;--mut:#93a4c4;--win:#121a2e;--bar:#0a0f1c;--line:rgba(150,190,255,.18);--inp:rgba(0,0,0,.3)}",
  "body[data-theme=light]{--fg:#1b2333;--mut:#5a6782;--win:#ffffff;--bar:#e7edf7;--line:#d5dcea;--inp:#f2f5fb}",
  "#os{position:relative;color:var(--fg);background:#05070d}",
  ".desk{position:absolute;inset:0 0 44px 0;overflow:hidden}",
  ".desk[data-wall=aurora]{background:radial-gradient(1200px 600px at 20% 0%,rgba(79,140,255,.33),transparent),radial-gradient(900px 500px at 90% 100%,rgba(167,123,255,.28),transparent),linear-gradient(160deg,#0a1226,#070a16)}",
  ".desk[data-wall=deep]{background:linear-gradient(160deg,#081024,#02040a)}",
  ".desk[data-wall=grid]{background:linear-gradient(#0a1020,#0a1020),repeating-linear-gradient(0deg,transparent 0 38px,rgba(143,208,255,.06) 38px 39px),repeating-linear-gradient(90deg,transparent 0 38px,rgba(143,208,255,.06) 38px 39px)}",
  ".icons{position:absolute;top:14px;left:14px;display:flex;flex-direction:column;gap:14px}",
  ".dicon{width:84px;text-align:center;cursor:pointer;border-radius:10px;padding:8px 4px;user-select:none}.dicon.sel{background:rgba(143,208,255,.22)}.dicon:hover{background:rgba(143,208,255,.1)}",
  ".dicon .ig{font-size:30px}.dicon .il{font-size:11px;color:#dce7ff;margin-top:2px;text-shadow:0 1px 3px #000}",
  ".win{position:absolute;min-width:240px;min-height:140px;background:var(--win);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,.5);display:flex;flex-direction:column;overflow:hidden}",
  ".win.active{border-color:var(--acc);box-shadow:0 22px 60px rgba(0,0,0,.6)}",
  ".winbar{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:linear-gradient(180deg,rgba(143,208,255,.14),transparent);cursor:move;touch-action:none;user-select:none}",
  ".wt{font-size:12.5px;font-weight:600}.wbtns button{width:22px;height:20px;margin-left:3px;border:1px solid var(--line);background:var(--inp);color:var(--fg);border-radius:6px;cursor:pointer;font-size:11px;line-height:1}",
  ".wbtns .wcl:hover{background:#ff5a5a;color:#fff;border-color:#ff5a5a}",
  ".winbody{flex:1;overflow:auto;padding:10px}",
  ".taskbar{position:absolute;left:0;right:0;bottom:0;height:44px;display:flex;align-items:center;gap:8px;padding:0 8px;background:var(--bar);border-top:1px solid var(--line)}",
  ".start{background:var(--acc);color:#061018;border:none;border-radius:9px;padding:8px 12px;font-weight:700;cursor:pointer}",
  ".tasks{flex:1;display:flex;gap:6px;overflow-x:auto}.task{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;white-space:nowrap;font-size:12px}.task.on{border-color:var(--acc)}",
  ".clock{font-variant-numeric:tabular-nums;color:var(--fg);font-size:13px;padding:0 8px}",
  ".startmenu{position:absolute;left:8px;bottom:50px;width:240px;background:var(--win);border:1px solid var(--line);border-radius:12px;padding:8px;box-shadow:0 18px 50px rgba(0,0,0,.5);z-index:999}",
  ".startmenu .mh{font-size:12px;color:var(--mut);padding:4px 8px}.startmenu button{display:block;width:100%;text-align:left;background:none;border:none;color:var(--fg);border-radius:8px;padding:8px 10px;cursor:pointer;font:inherit}.startmenu button:hover{background:rgba(143,208,255,.14)}.startmenu .mf{border-top:1px solid var(--line);margin-top:6px;padding-top:6px}",
  ".muted{color:var(--mut)}.mono{font-family:ui-monospace,Menlo,Consolas,monospace}code{background:var(--inp);padding:1px 5px;border-radius:5px}",
  ".row2{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.row2 input,.srow input,.srow select{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:7px 9px;font:inherit}",
  "button.pri{background:var(--acc);color:#061018;border:none;border-radius:8px;padding:7px 11px;cursor:pointer;font-weight:600}",
  ".win button{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:7px 10px;cursor:pointer;font:inherit}.win button.pri{background:var(--acc);color:#061018;border:none}",
  ".term{display:flex;flex-direction:column;height:100%}.tout{flex:1;margin:0;overflow:auto;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;white-space:pre-wrap;background:var(--inp);border-radius:8px;padding:8px}",
  ".trow{display:flex;gap:6px;align-items:center;margin-top:6px}.trow span{font-family:ui-monospace,monospace;color:var(--acc)}.trow input{flex:1;background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:7px 9px;font-family:ui-monospace,monospace}",
  ".trow2{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}",
  ".code{margin:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11.5px;white-space:pre-wrap;background:var(--inp);border-radius:8px;padding:10px;overflow:auto}",
  ".qrow{display:grid;grid-template-columns:90px 1fr 54px;gap:8px;align-items:center;margin:5px 0;font-size:12.5px}.qrow.sel{color:var(--acc);font-weight:700}.qbar{height:12px;background:var(--inp);border:1px solid var(--line);border-radius:7px;overflow:hidden}.qbar>div{height:100%;background:var(--acc);transition:width .3s}",
  ".fitem{display:flex;justify-content:space-between;align-items:center;padding:7px 9px;border:1px solid var(--line);border-radius:9px;margin:5px 0}.fitem button{margin-left:5px;padding:4px 8px}",
  ".pad{width:100%;height:calc(100% - 44px);background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit;resize:none}",
  ".srow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0}",
  ".boot{position:absolute;inset:0;background:radial-gradient(900px 500px at 50% 35%,#13203e,#05070d);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;z-index:9999;transition:opacity .5s}.boot.gone{opacity:0;pointer-events:none}",
  ".blogo{font-size:72px;color:var(--acc)}.bname{font-size:26px;font-weight:700;letter-spacing:.06em}.bsub{color:#93a4c4;font-size:13px}.bnote{color:#6b7a99;font-size:11px;margin-top:4px}",
  ".bprog{width:220px;height:5px;background:rgba(255,255,255,.12);border-radius:4px;overflow:hidden;margin-top:8px}.bprog>div{height:100%;width:6%;background:var(--acc);transition:width 1.1s ease}",
  ".toast{position:absolute;left:50%;bottom:58px;transform:translateX(-50%) translateY(90px);background:var(--acc);color:#061018;padding:8px 16px;border-radius:20px;transition:.25s;z-index:9998}.toast.show{transform:translateX(-50%)}"
].join("\n");

/* ───────────── 生成: 自己完結のデスクトップ環境 HTML ───────────── */
function generateQuantumOS(spec) {
  spec = spec || {};
  var version = spec.version || 14;
  var accent = (spec.theme && spec.theme.accent) || "#4f8cff";
  var theme = (spec.theme && spec.theme.mode) || "dark";
  var title = "BadaOS " + version;
  var procs = (spec.processes && spec.processes.length) ? spec.processes : OS_PROCESSES;
  var bada = osBadaSource(spec);
  var CFG = { version: version, accent: accent, theme: theme, title: title, bada: bada, processes: procs };
  var css = OS_CSS.replace(/__ACC__/g, accent);
  var js = '"use strict";\n(' + OSRT.toString() + ')(' + scriptJSON(CFG) + ');';
  var html = "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"UTF-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n" +
    "<meta name=\"generator\" content=\"BadaGPT Telegraph — BadaOS " + version + "\">\n" +
    "<title>" + escapeHtml(title) + " — 量子スケジュール式デスクトップ (Bada)</title>\n<style>\n" + css + "\n</style>\n</head>\n" +
    "<body data-theme=\"" + theme + "\">\n<div id=\"os\"></div>\n" +
    "<script>\n" + js + "\n<\/script>\n</body>\n</html>\n";
  return { html: html, bada: bada, slug: "badaos-" + version, title: title, version: version, processes: procs };
}

/* ───────────── 検証: 構文・オフライン性・Bada の実行 ───────────── */
function verifyQuantumOS(html, bada) {
  var checks = [];
  function add(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  add("HTML 文書の骨格", /^<!DOCTYPE html>/i.test(html.trim()) && /<\/html>\s*$/i.test(html.trim()), "DOCTYPE と </html>");
  var scripts = extractScripts(html), syntaxErr = "";
  scripts.forEach(function (s) { try { new Function(s); } catch (e) { syntaxErr = syntaxErr || e.message; } }); // eslint-disable-line no-new-func
  add("JavaScript 構文", scripts.length > 0 && !syntaxErr, syntaxErr || scripts.length + " 個のスクリプト");
  var ext = html.match(/\b(?:src|href)\s*=\s*["']https?:\/\/[^"']+/gi) || [];
  add("オフライン動作 (外部読み込みなし)", ext.length === 0, ext.length ? ext[0] : "外部 URL 0 件");
  add("ウィンドウ・マネージャの実装", /openWindow/.test(html) && /taskbar/.test(html) && /startmenu/.test(html), "ウィンドウ・タスクバー・スタートメニュー");
  /* Bada ソースを BadaInterp で実際に実行する */
  var ran = false, cmds = [], err = "";
  try { var bi = new BadaInterp(function (ns, cmd) { cmds.push(ns + "::" + cmd); }); bi.run(bada); ran = true; } catch (e) { err = e.message; }
  add("Bada ソースが BadaInterp で実行できる", ran, err || cmds.length + " コマンド (" + cmds.slice(0, 4).join(", ") + " …)");
  add("量子スケジューラ命令", cmds.indexOf("Qsched::measure") >= 0 && cmds.indexOf("Kern::dispatch") >= 0, "Qsched::measure → Kern::dispatch");
  add("ウィンドウを開く命令", cmds.filter(function (c) { return c.indexOf("Win::open") === 0; }).length >= 1, cmds.filter(function (c) { return c.indexOf("Win::") === 0; }).join(" "));
  add("製品向けサイズ", html.length < 2000000, Math.round(utf8(html).length / 1024) + " KB");
  return { ok: checks.every(function (c) { return c.ok; }), checks: checks };
}
