/*
 * ubuntugnome.js — BadaGPT電信の拡張: BadaOS の「Ubuntu (GNOME) 風」スタイル。
 *   mlterm (多言語端末) と、Ubuntu の標準アプリ一式に着想を得たアプリ群を載せた
 *   デスクトップ環境を、Bada ソースから生成する。
 *
 * 正直な範囲 (重要):
 *   - これは **本物の Ubuntu / GNOME / mlterm ではありません**。Ubuntu は Canonical、
 *     GNOME は GNOME プロジェクト、mlterm は оригинал の作者のものです。本システムは
 *     それらを複製も同梱もしません。ここで作る各アプリは、見た目と機能に**着想を得た
 *     独自の実装**で、名前のあとに (風) を付けて区別します。
 *   - ハードウェアを起動する OS ではなく、ブラウザの上で動くデスクトップ環境です。
 *   - システムモニタの CPU/メモリ、音量・明るさ、ウェブ閲覧などは**モデル (ふり)** で、
 *     実機の値を読んだり本物のサイトを開いたりはしません。データは端末内のみ。
 *
 *   ubuntuBadaSource(spec)     → badaos-ubuntu.bada (BadaInterp で実行できる)
 *   generateUbuntu(spec)       → { html, bada } 自己完結のデスクトップ環境
 *   verifyUbuntu(html, bada)   → 構文・オフライン性・Bada の実行を機械検証
 */
"use strict";

/* Ubuntu 標準アプリに着想した一式 (id, アイコン, 表示名, dock に出すか) */
var UB_APPS = [
  ["files", "🗂", "ファイル (Files 風)", true],
  ["mlterm", "🌐", "mlterm (多言語端末 風)", true],
  ["terminal", "⌨", "端末 (Terminal 風)", true],
  ["editor", "📝", "テキストエディタ (gedit 風)", true],
  ["calc", "🧮", "電卓 (Calculator 風)", true],
  ["image", "🖼", "画像ビューア (eog 風)", true],
  ["monitor", "📊", "システムモニタ 風", true],
  ["software", "🛍", "ソフトウェア (Software 風)", true],
  ["settings", "⚙", "設定 (Settings 風)", true],
  ["web", "🌏", "ウェブ (Web 風)", false],
  ["clocks", "🕐", "時計 (Clocks 風)", false],
  ["calendar", "📅", "カレンダー 風", false],
  ["about", "ⓘ", "BadaOS について", false]
];

function ubuntuBadaSource(spec) {
  spec = spec || {};
  var L = [];
  L.push("# badaos-ubuntu.bada — BadaOS (Ubuntu / GNOME 風): mlterm と Ubuntu 標準アプリ一式");
  L.push("# BadaInterp で実行できます。本物の Ubuntu / GNOME / mlterm ではありません (独自の概念実装)。");
  L.push("");
  L.push('set session = "ubuntu"');
  L.push("set apps    = " + UB_APPS.length);
  L.push("");
  L.push("# ── GNOME セッションの起動 ──");
  L.push("Gdm::login session          # ディスプレイマネージャ (ふり)");
  L.push("Shell::start                # GNOME Shell 風: トップバー + 左 dock + アクティビティ");
  L.push("Mutter::compositor on       # ウィンドウ合成 (ふり)");
  L.push("");
  L.push("# ── dock にアプリを並べる (Ubuntu のランチャー) ──");
  UB_APPS.filter(function (a) { return a[3]; }).forEach(function (a, i) {
    L.push("set app_" + i + " = " + (i + 1));
    L.push('app_' + i + ' <- "' + a[0] + '"');
    L.push("Dock::add app_" + i);
  });
  L.push("");
  L.push("# ── mlterm (多言語端末) を開く ──");
  L.push('Mlterm::open "utf-8"        # エンコーディング (mlterm は多言語対応が特徴)');
  L.push('Win::current "mlterm"');
  L.push("");
  L.push("Shell::idle");
  L.push('print "BadaOS (Ubuntu 風) — 左の dock かアクティビティからアプリを開けます。"');
  return L.join("\n");
}

function UBRT(CFG) {
  "use strict";
  var D = document, R = D.getElementById("os");
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function store(k, d) { try { var v = localStorage.getItem("badaosub:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("badaosub:" + k, JSON.stringify(v)); } catch (e) { /* 保存不可 */ } }

  var desk = el("div", "ub-desk"), layer = el("div", "ub-layer"), dock = el("div", "ub-dock"), topbar = el("div", "ub-top"), overview = el("div", "ub-over"); overview.hidden = true;
  var zTop = 10, wins = {}, seq = 0, current = null;

  /* ── ウィンドウ・マネージャ (GNOME / Mutter 風) ── */
  function setCurrent(w) { current = w; zTop++; if (w) w.root.style.zIndex = zTop; Object.keys(wins).forEach(function (k) { wins[k].root.classList.toggle("cur", wins[k] === w); }); refreshDock(); }
  function makeWindow(opt) {
    var id = opt.id || ("w" + (++seq));
    if (wins[id] && !opt.force) { wins[id].root.hidden = false; setCurrent(wins[id]); return wins[id]; }
    var root = el("div", "ub-win"), head = el("div", "ub-head"), body = el("div", "ub-body"), grip = el("div", "ub-grip");
    head.innerHTML = '<span class="ub-wt">' + esc((opt.icon ? opt.icon + " " : "") + (opt.title || id)) + '</span><span class="ub-ctl"><button class="ub-min" title="最小化">–</button><button class="ub-max" title="最大化">▢</button><button class="ub-cl" title="閉じる">✕</button></span>';
    root.appendChild(head); root.appendChild(body); root.appendChild(grip);
    var n = Object.keys(wins).length;
    root.style.left = (120 + (n % 5) * 30) + "px"; root.style.top = (54 + (n % 5) * 28) + "px";
    root.style.width = (opt.w || 500) + "px"; root.style.height = (opt.h || 340) + "px";
    layer.appendChild(root);
    var w = { id: id, root: root, body: body, title: opt.title || id, icon: opt.icon || "▦", app: opt.app, max: false, rect: null };
    wins[id] = w;
    root.addEventListener("pointerdown", function () { setCurrent(w); });
    var dr = null;
    head.addEventListener("pointerdown", function (e) { if (e.target.tagName === "BUTTON") return; setCurrent(w); dr = { x: e.clientX - root.offsetLeft, y: e.clientY - root.offsetTop }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", function (e) { if (!dr) return; var dk = desk.getBoundingClientRect(); root.style.left = Math.max(0, Math.min(dk.width - 80, e.clientX - dk.left - dr.x)) + "px"; root.style.top = Math.max(28, Math.min(dk.height - 60, e.clientY - dk.top - dr.y)) + "px"; });
    head.addEventListener("pointerup", function () { dr = null; });
    var rz = null;
    grip.addEventListener("pointerdown", function (e) { e.stopPropagation(); setCurrent(w); rz = { x: e.clientX, y: e.clientY, w: root.offsetWidth, h: root.offsetHeight }; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener("pointermove", function (e) { if (!rz) return; root.style.width = Math.max(220, rz.w + e.clientX - rz.x) + "px"; root.style.height = Math.max(140, rz.h + e.clientY - rz.y) + "px"; });
    grip.addEventListener("pointerup", function () { rz = null; });
    head.querySelector(".ub-cl").onclick = function () { root.remove(); delete wins[id]; if (current === w) current = null; refreshDock(); };
    head.querySelector(".ub-min").onclick = function () { root.hidden = true; refreshDock(); };
    head.querySelector(".ub-max").onclick = function () {
      if (w.max) { root.style.left = w.rect.l; root.style.top = w.rect.t; root.style.width = w.rect.w; root.style.height = w.rect.h; w.max = false; }
      else { w.rect = { l: root.style.left, t: root.style.top, w: root.style.width, h: root.style.height }; root.style.left = "0px"; root.style.top = "28px"; root.style.width = "100%"; root.style.height = "calc(100% - 28px)"; w.max = true; }
    };
    if (opt.render) opt.render(body, w);
    setCurrent(w);
    return w;
  }

  /* 埋め込み Bada インタプリタ (端末用) */
  function runBada(src, hooks, out) {
    var env = {};
    function ev(s) { s = String(s).trim(); var m = s.match(/^"(.*)"$/); if (m) return m[1]; if (/^[-+]?\d+(?:\.\d+)?$/.test(s)) return parseFloat(s); if (Object.prototype.hasOwnProperty.call(env, s)) return env[s]; return s; }
    String(src).split("\n").forEach(function (raw) {
      var l = raw.replace(/#.*$/, "").trim(); if (!l) return; var m;
      if ((m = l.match(/^set\s+(\w+)\s*=\s*(.+)$/))) { env[m[1]] = ev(m[2]); return; }
      if ((m = l.match(/^print\s+(.+)$/))) { out(String(ev(m[1]))); return; }
      if ((m = l.match(/^([A-Za-z]\w*)::(\w+)(?:\s+(.+))?$/))) { var a = m[3] != null ? ev(m[3]) : null; out(m[1] + "::" + m[2] + (m[3] != null ? " " + m[3] : "")); if (hooks && hooks.cmd) hooks.cmd(m[1], m[2], a); return; }
      out("? " + l);
    });
  }
  function bootHooks(w) { return { cmd: function (ns, cmd, arg) { if (ns === "Mlterm" && cmd === "open") APPS.mlterm(); else if (ns === "Dock" && cmd === "add") { /* dock は構築済み */ } else if (ns === "Win" && cmd === "current") { /* 直近を current に */ } } }; }

  function termApp(id, title, icon, enc) {
    return makeWindow({ id: id, title: title, icon: icon, app: id, w: 560, h: 360, render: function (b) {
      b.innerHTML = '<div class="ub-term"><pre class="ub-out"></pre><div class="ub-trow">' + (enc ? '<select class="ub-enc"><option>UTF-8</option><option>EUC-JP</option><option>Shift_JIS</option><option>Big5</option><option>KOI8-R</option></select>' : '') + '<span class="ub-ps">badaos@ubuntu:~$</span><input spellcheck="false" placeholder="print &quot;こんにちは&quot; / boot / help"></div></div>';
      var out = b.querySelector(".ub-out"); function w(s) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; }
      if (enc) { w("mlterm 風 — 多言語端末。エンコーディングを選べます (表示上の擬似)。"); b.querySelector(".ub-enc").onchange = function () { w("[encoding → " + this.value + "] 多言語テキスト: 日本語 / 中文 / 한국어 / Ελληνικά / Русский"); }; }
      else { w("端末 (Terminal 風)。'boot' で badaos-ubuntu.bada を実行します。"); }
      b.querySelector("input").addEventListener("keydown", function (e) { if (e.key !== "Enter") return; var v = this.value.trim(); this.value = ""; if (!v) return; w((enc ? "mlterm; " : "$ ") + v); if (v === "boot") { runBada(CFG.bada, bootHooks(), w); return; } if (v === "help") { w("print \"…\" / set x = n / boot / clear / ls / date"); return; } if (v === "clear") { out.textContent = ""; return; } if (v === "ls") { w(Object.keys(store("files", {})).join("  ") || "(空)"); return; } if (v === "date") { w(new Date().toString()); return; } runBada(v, bootHooks(), w); });
    } });
  }

  function sanitizeCalc(s) { return /^[0-9+\-*/().%\s]*$/.test(s); }
  var APPS = {
    mlterm: function () { return termApp("mlterm", "mlterm (多言語端末 風)", "🌐", true); },
    terminal: function () { return termApp("terminal", "端末 (Terminal 風)", "⌨", false); },
    files: function () { return makeWindow({ id: "files", title: "ファイル (Files 風)", icon: "🗂", app: "files", render: function (b) {
      function render() { var fs = store("files", {}); var ns = Object.keys(fs); b.querySelector(".ub-flist").innerHTML = ns.length ? ns.map(function (n) { return '<div class="ub-file"><span>📄 ' + esc(n) + '</span><span><button data-o="' + esc(n) + '">開く</button><button data-d="' + esc(n) + '">削除</button></span></div>'; }).join("") : '<p class="ub-mut">ファイルはありません。</p>';
        b.querySelectorAll("[data-o]").forEach(function (x) { x.onclick = function () { APPS.editor(x.getAttribute("data-o")); }; });
        b.querySelectorAll("[data-d]").forEach(function (x) { x.onclick = function () { var fs = store("files", {}); delete fs[x.getAttribute("data-d")]; save("files", fs); render(); }; }); }
      b.innerHTML = '<div class="ub-path">🏠 ホーム</div><div class="ub-row"><input class="ub-new" placeholder="新しいファイル名.txt"><button class="ub-pri" data-mk>作成</button></div><div class="ub-flist"></div>';
      b.querySelector("[data-mk]").onclick = function () { var n = b.querySelector(".ub-new").value.trim(); if (!n) return; var fs = store("files", {}); if (!fs[n]) fs[n] = ""; save("files", fs); b.querySelector(".ub-new").value = ""; render(); APPS.editor(n); };
      render();
    } }); },
    editor: function (file) { var id = "editor:" + (file || "new"); return makeWindow({ id: id, title: "テキストエディタ — " + (file || "無題"), icon: "📝", app: "editor", render: function (b) {
      var fs = store("files", {}); b.innerHTML = '<textarea class="ub-pad" spellcheck="false"></textarea><div class="ub-row"><button class="ub-pri" data-save>保存</button><span class="ub-mut" data-st></span></div>';
      var ta = b.querySelector(".ub-pad"); ta.value = file ? (fs[file] || "") : "";
      b.querySelector("[data-save]").onclick = function () { var nm = file || ("文書-" + Date.now() + ".txt"); var fs = store("files", {}); fs[nm] = ta.value; save("files", fs); b.querySelector("[data-st]").textContent = "保存しました: " + nm; };
    } }); },
    calc: function () { return makeWindow({ id: "calc", title: "電卓 (Calculator 風)", icon: "🧮", app: "calc", w: 300, h: 380, render: function (b) {
      b.innerHTML = '<input class="ub-disp" readonly value="0"><div class="ub-keys"></div>';
      var disp = b.querySelector(".ub-disp"), keys = ["C", "(", ")", "/", "7", "8", "9", "*", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "%", "="];
      b.querySelector(".ub-keys").innerHTML = keys.map(function (k) { return '<button data-k="' + k + '"' + (k === "=" ? ' class="ub-eq"' : "") + ">" + k + "</button>"; }).join("");
      b.querySelectorAll("[data-k]").forEach(function (btn) { btn.onclick = function () { var k = btn.getAttribute("data-k");
        if (k === "C") { disp.value = "0"; return; }
        if (k === "=") { try { if (!sanitizeCalc(disp.value)) throw 0; var r = Function('"use strict";return (' + disp.value.replace(/%/g, "/100") + ")")(); disp.value = (Math.round(r * 1e10) / 1e10); } catch (e) { disp.value = "エラー"; } return; }
        disp.value = (disp.value === "0" || disp.value === "エラー") ? k : disp.value + k; }; });
    } }); },
    image: function () { return makeWindow({ id: "image", title: "画像ビューア (eog 風)", icon: "🖼", app: "image", w: 480, h: 420, render: function (b) {
      var i = 0, imgs = [0, 1, 2, 3].map(function (s) { return svgArt(s); });
      b.innerHTML = '<div class="ub-imgwrap"></div><div class="ub-row ub-c"><button data-p>◀</button><span class="ub-mut" data-c></span><button data-n>▶</button><button data-dl>⤓ 保存</button></div>';
      function show() { b.querySelector(".ub-imgwrap").innerHTML = imgs[i]; b.querySelector("[data-c]").textContent = (i + 1) + " / " + imgs.length + " · BadaOS が生成した SVG"; }
      b.querySelector("[data-p]").onclick = function () { i = (i + imgs.length - 1) % imgs.length; show(); };
      b.querySelector("[data-n]").onclick = function () { i = (i + 1) % imgs.length; show(); };
      b.querySelector("[data-dl]").onclick = function () { var a = D.createElement("a"); a.href = URL.createObjectURL(new Blob([imgs[i]], { type: "image/svg+xml" })); a.download = "badaos-art-" + (i + 1) + ".svg"; a.click(); };
      show();
    } }); },
    monitor: function () { return makeWindow({ id: "monitor", title: "システムモニタ 風", icon: "📊", app: "monitor", w: 480, h: 380, render: function (b) {
      b.innerHTML = '<p class="ub-mut">※ CPU / メモリはモデル (ふり) で、実機の値ではありません。</p><div class="ub-meters"></div><h4 style="margin:8px 0 4px">プロセス</h4><div class="ub-proc"></div>';
      var procs = [["gnome-shell 風", 7], ["mutter 風", 4], ["mlterm 風", 2], ["tracker 風", 3], ["badagpt", 5], ["systemd 風", 1]];
      b.querySelector(".ub-proc").innerHTML = procs.map(function (p) { return '<div class="ub-prow"><span>' + esc(p[0]) + '</span><span class="ub-mono">' + p[1] + '% · ' + (20 + p[1] * 7) + ' MB</span></div>'; }).join("");
      var meters = b.querySelector(".ub-meters"); var cpu = 18, mem = 42;
      function draw() { cpu = Math.max(4, Math.min(96, cpu + (Math.random() * 20 - 10))); mem = Math.max(20, Math.min(88, mem + (Math.random() * 6 - 3)));
        meters.innerHTML = [["CPU (4 コア・モデル)", cpu], ["メモリ (8 GB・モデル)", mem]].map(function (m) { return '<div class="ub-meter"><span>' + m[0] + '</span><div class="ub-bar"><div style="width:' + m[1].toFixed(0) + '%"></div></div><span class="ub-mono">' + m[1].toFixed(0) + '%</span></div>'; }).join(""); }
      draw(); var t = setInterval(function () { if (!D.body.contains(b)) { clearInterval(t); return; } draw(); }, 1200);
    } }); },
    software: function () { return makeWindow({ id: "software", title: "ソフトウェア (Software 風)", icon: "🛍", app: "software", w: 520, h: 420, render: function (b) {
      b.innerHTML = '<p class="ub-mut">BadaOS に入っているアプリ (Ubuntu 標準アプリに着想した独自実装)。クリックで開きます。</p><div class="ub-store"></div>';
      b.querySelector(".ub-store").innerHTML = CFG.apps.map(function (a) { return '<div class="ub-sitem" data-app="' + a[0] + '"><span class="ub-sic">' + a[1] + '</span><span class="ub-sname">' + esc(a[2]) + '</span><button class="ub-pri">開く</button></div>'; }).join("");
      b.querySelectorAll("[data-app]").forEach(function (x) { x.querySelector("button").onclick = function () { APPS[x.getAttribute("data-app")](); }; });
    } }); },
    settings: function () { return makeWindow({ id: "settings", title: "設定 (Settings 風)", icon: "⚙", app: "settings", w: 420, h: 340, render: function (b) {
      b.innerHTML = '<label class="ub-set">外観 <select data-th><option value="dark">ダーク</option><option value="light">ライト</option></select></label>' +
        '<label class="ub-set">アクセント <input type="color" data-ac></label>' +
        '<label class="ub-set">dock の位置 <select data-dk><option value="left">左</option><option value="bottom">下</option></select></label>' +
        '<label class="ub-set">壁紙 <select data-wp><option value="aubergine">オーベルジン</option><option value="warm">ウォーム</option><option value="focal">フォーカル</option></select></label>' +
        '<p class="ub-mut">設定は端末内に保存されます。音量・明るさはモデルです。</p>';
      var th = b.querySelector("[data-th]"); th.value = D.body.getAttribute("data-theme") || "dark"; th.onchange = function () { D.body.setAttribute("data-theme", th.value); save("theme", th.value); };
      var ac = b.querySelector("[data-ac]"); ac.value = store("accent", CFG.accent); ac.oninput = function () { D.documentElement.style.setProperty("--acc", ac.value); save("accent", ac.value); };
      var dk = b.querySelector("[data-dk]"); dk.value = store("dockpos", "left"); dk.onchange = function () { setDockPos(dk.value); save("dockpos", dk.value); };
      var wp = b.querySelector("[data-wp]"); wp.value = store("wall", "aubergine"); wp.onchange = function () { desk.setAttribute("data-wall", wp.value); save("wall", wp.value); };
    } }); },
    web: function () { return makeWindow({ id: "web", title: "ウェブ (Web 風)", icon: "🌏", app: "web", w: 540, h: 400, render: function (b) {
      b.innerHTML = '<div class="ub-row"><input class="ub-url" value="badaos://start" spellcheck="false"><button class="ub-pri" data-go>移動</button></div><div class="ub-page"></div>';
      function page() { b.querySelector(".ub-page").innerHTML = '<h3 style="color:var(--acc)">BadaOS スタートページ</h3><p class="ub-mut">※ これは本物のウェブブラウザではありません。外部のサイトは開けません (オフライン・概念実装)。</p><ul><li>左の dock かアクティビティ (左上) からアプリを開けます。</li><li>mlterm は多言語端末、端末は Bada を実行できます。</li><li>ファイル → テキストエディタでメモを保存できます。</li></ul><p class="ub-mut">本物の Ubuntu / GNOME / Firefox ではありません。</p>'; }
      b.querySelector("[data-go]").onclick = function () { var u = b.querySelector(".ub-url").value; b.querySelector(".ub-page").innerHTML = /^badaos:\/\/start/.test(u) ? "" : '<p class="ub-mut">「' + esc(u) + '」は開けません。本物のウェブ閲覧はできません (概念実装)。</p>'; if (/^badaos:\/\/start/.test(u)) page(); };
      page();
    } }); },
    clocks: function () { return makeWindow({ id: "clocks", title: "時計 (Clocks 風)", icon: "🕐", app: "clocks", w: 380, h: 300, render: function (b) {
      b.innerHTML = '<div class="ub-clockbig"></div><div class="ub-world"></div>';
      var zones = [["東京", 9], ["ロンドン", 0], ["ニューヨーク", -5], ["パリ", 1]];
      function draw() { var now = new Date(); b.querySelector(".ub-clockbig").textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
        var utc = now.getTime() + now.getTimezoneOffset() * 60000;
        b.querySelector(".ub-world").innerHTML = zones.map(function (z) { var d = new Date(utc + z[1] * 3600000); return '<div class="ub-prow"><span>' + z[0] + ' (概算)</span><span class="ub-mono">' + pad(d.getHours()) + ":" + pad(d.getMinutes()) + "</span></div>"; }).join(""); }
      draw(); var t = setInterval(function () { if (!D.body.contains(b)) { clearInterval(t); return; } draw(); }, 1000);
    } }); },
    calendar: function () { return makeWindow({ id: "calendar", title: "カレンダー 風", icon: "📅", app: "calendar", w: 360, h: 340, render: function (b) {
      var now = new Date(), y = now.getFullYear(), mo = now.getMonth(), first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
      var cells = ["日", "月", "火", "水", "木", "金", "土"].map(function (d) { return '<div class="ub-cah">' + d + "</div>"; });
      for (var i = 0; i < first; i++) cells.push('<div></div>');
      for (var dnum = 1; dnum <= days; dnum++) cells.push('<div class="ub-caday' + (dnum === now.getDate() ? " ub-today" : "") + '">' + dnum + "</div>");
      b.innerHTML = '<div class="ub-camh">' + y + ' 年 ' + (mo + 1) + ' 月</div><div class="ub-cagrid">' + cells.join("") + '</div>';
    } }); },
    about: function () { return makeWindow({ id: "about", title: "BadaOS について", icon: "ⓘ", app: "about", w: 500, h: 360, render: function (b) {
      b.innerHTML = '<h3 style="margin-top:0;color:var(--acc)">BadaOS — Ubuntu (GNOME) 風</h3>' +
        '<p>Bada 生成のデスクトップ環境に、<b>mlterm (多言語端末)</b> と、Ubuntu の標準アプリに着想したアプリ一式 (ファイル・テキストエディタ・電卓・画像ビューア・システムモニタ・ソフトウェア・設定・ウェブ・時計・カレンダー) を載せたものです。</p>' +
        '<p class="ub-mut"><b>正直な範囲:</b> これは <b>本物の Ubuntu / GNOME / mlterm ではありません</b> (Ubuntu は Canonical、GNOME は GNOME プロジェクト、mlterm は原作者のもの)。各アプリは見た目と機能に着想した<b>独自の実装</b>です。ハードウェアを起動する OS でもなく、ブラウザ上の概念実装です。システムモニタの CPU/メモリ・音量・明るさは<b>モデル (ふり)</b>で、ウェブは本物のサイトを開けません。データは端末内のみ。</p>';
    } }); }
  };

  /* SVG アート (画像ビューア用・決定的) */
  function svgArt(s) {
    function rng(n) { var x = Math.sin((s + 1) * (n + 1) * 12.9898) * 43758.5453; return x - Math.floor(x); }
    var cols = ["#e95420", "#772953", "#2c7", "#38c", "#f4a", "#fb3"], shapes = "";
    for (var i = 0; i < 7; i++) { var cx = 40 + rng(i) * 320, cy = 40 + rng(i + 10) * 260, r = 20 + rng(i + 20) * 70; shapes += '<circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="' + r.toFixed(0) + '" fill="' + cols[i % cols.length] + '" opacity="0.65"/>'; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340" width="100%" style="border-radius:8px;background:#201a26">' + shapes + '</svg>';
  }

  /* ── dock (左のランチャー) ── */
  function refreshDock() {
    Array.prototype.forEach.call(dock.querySelectorAll("[data-app]"), function (b) { var id = b.getAttribute("data-app"); var open = !!wins[id] || Object.keys(wins).some(function (k) { return wins[k].app === id; }); b.classList.toggle("run", open); b.classList.toggle("cur", current && (current.id === id || current.app === id)); });
  }
  CFG.apps.filter(function (a) { return a[3]; }).forEach(function (a) { var btn = el("button", "ub-dapp", a[1]); btn.title = a[2]; btn.setAttribute("data-app", a[0]); btn.onclick = function () { APPS[a[0]](); }; dock.appendChild(btn); });
  var grid = el("button", "ub-dapp ub-grid", "▦"); grid.title = "アプリ一覧 (アクティビティ)"; grid.onclick = function () { toggleOverview(); }; dock.appendChild(grid);
  function setDockPos(p) { desk.setAttribute("data-dock", p); }
  setDockPos(store("dockpos", "left"));

  /* ── アクティビティ (概要) ── */
  overview.innerHTML = '<div class="ub-ograd"></div><div class="ub-ogrid"></div>';
  overview.querySelector(".ub-ogrid").innerHTML = CFG.apps.map(function (a) { return '<button class="ub-oapp" data-app="' + a[0] + '"><span class="ub-oic">' + a[1] + '</span><span>' + esc(a[2]) + '</span></button>'; }).join("");
  overview.querySelectorAll("[data-app]").forEach(function (x) { x.onclick = function () { toggleOverview(false); APPS[x.getAttribute("data-app")](); }; });
  overview.addEventListener("click", function (e) { if (e.target === overview || e.target.className === "ub-ograd") toggleOverview(false); });
  function toggleOverview(on) { overview.hidden = (on === undefined) ? !overview.hidden : !on; }

  /* ── トップバー (GNOME 風) ── */
  var act = el("button", "ub-act", "アクティビティ"); act.onclick = function () { toggleOverview(); };
  var clockTop = el("button", "ub-tclock"); var sysBtn = el("button", "ub-sys", "🔊 🔆 ⏻");
  var sysMenu = el("div", "ub-sysmenu"); sysMenu.hidden = true;
  sysMenu.innerHTML = '<div class="ub-smrow">🔊 音量 <input type="range" min="0" max="100" value="60" data-vol></div><div class="ub-smrow">🔆 明るさ <input type="range" min="10" max="100" value="80" data-bri></div><div class="ub-mut" style="padding:4px 8px">※ モデル (ふり) です</div><button data-s="settings">⚙ 設定</button><button data-s="about">ⓘ BadaOS について</button>';
  sysMenu.querySelectorAll("[data-s]").forEach(function (x) { x.onclick = function () { sysMenu.hidden = true; APPS[x.getAttribute("data-s")](); }; });
  sysBtn.onclick = function (e) { e.stopPropagation(); sysMenu.hidden = !sysMenu.hidden; };
  D.addEventListener("click", function () { sysMenu.hidden = true; });
  function tickTop() { var t = new Date(); clockTop.textContent = ["日", "月", "火", "水", "木", "金", "土"][t.getDay()] + " " + pad(t.getHours()) + ":" + pad(t.getMinutes()); } tickTop(); setInterval(tickTop, 1000 * 15);
  clockTop.onclick = function () { APPS.calendar(); };
  topbar.appendChild(act); topbar.appendChild(clockTop); var sysWrap = el("div", "ub-syswrap"); sysWrap.appendChild(sysBtn); sysWrap.appendChild(sysMenu); topbar.appendChild(sysWrap);

  var wall = el("div", "ub-wall"); desk.appendChild(wall); desk.appendChild(layer); desk.appendChild(overview);
  desk.setAttribute("data-wall", store("wall", "aubergine"));
  R.appendChild(topbar); R.appendChild(desk); R.appendChild(dock);
  var ac0 = store("accent", CFG.accent); if (ac0) D.documentElement.style.setProperty("--acc", ac0);
  var th0 = store("theme", "dark"); D.body.setAttribute("data-theme", th0);

  /* ── ブート → badaos-ubuntu.bada を実行し、mlterm を開く ── */
  var boot = el("div", "ub-boot", '<div class="ub-blogo">◉</div><div class="ub-bname">BadaOS</div><div class="ub-bsub">Ubuntu (GNOME) 風 · mlterm + アプリ一式 · Bada</div><div class="ub-bdots"><i></i><i></i><i></i><i></i><i></i></div><div class="ub-bnote">本物の Ubuntu / GNOME / mlterm ではありません · 概念実装</div>');
  R.appendChild(boot);
  setTimeout(function () {
    boot.classList.add("gone");
    var t = APPS.mlterm(); var out = t.body.querySelector(".ub-out");
    function w(s) { if (out) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; } }
    w("— GNOME セッション開始 —"); runBada(CFG.bada, bootHooks(), w);
    setTimeout(function () { boot.remove(); }, 600);
  }, 1300);
}

var UB_CSS = [
  "*{box-sizing:border-box}html,body,#os{height:100%;margin:0}",
  "body{font:14px/1.5 -apple-system,'Ubuntu','Segoe UI','Hiragino Kaku Gothic ProN','Noto Sans JP',system-ui,sans-serif;overflow:hidden;--acc:#e95420}",
  "body[data-theme=dark]{--fg:#f2eef4;--mut:#b7a9c0;--win:#2b2230;--head:#3a2f42;--line:#4a3d53;--inp:rgba(0,0,0,.3)}",
  "body[data-theme=light]{--fg:#23101f;--mut:#6a5a66;--win:#faf7fb;--head:#efe7f0;--line:#d9cfdd;--inp:#fff}",
  "#os{position:relative;color:var(--fg);display:flex;flex-direction:column;background:#1a141e}",
  ".ub-top{height:28px;flex:0 0 28px;display:flex;align-items:center;gap:10px;padding:0 10px;background:#111;color:#fff;font-size:12.5px;z-index:500;position:relative}",
  ".ub-top button{background:none;border:none;color:#fff;font:inherit;cursor:pointer;padding:4px 8px;border-radius:6px}.ub-top button:hover{background:rgba(255,255,255,.14)}",
  ".ub-act{font-weight:600}.ub-tclock{margin:0 auto}.ub-syswrap{position:relative}",
  ".ub-sysmenu{position:absolute;right:0;top:26px;width:230px;background:#2b2230;border:1px solid #4a3d53;border-radius:10px;padding:8px;box-shadow:0 14px 40px rgba(0,0,0,.5)}",
  ".ub-sysmenu .ub-smrow{display:flex;align-items:center;gap:8px;padding:6px 8px;font-size:12.5px;color:var(--fg)}.ub-sysmenu input[type=range]{flex:1}.ub-sysmenu button{display:block;width:100%;text-align:left;color:var(--fg)}.ub-sysmenu button:hover{background:rgba(233,84,32,.18)}",
  ".ub-desk{position:relative;flex:1;overflow:hidden}",
  ".ub-desk[data-wall=aubergine]{background:radial-gradient(900px 500px at 70% 20%,#5e2750,#2c1a2e 55%,#17101a)}",
  ".ub-desk[data-wall=warm]{background:radial-gradient(900px 520px at 30% 10%,#e95420,#7a2a1e 50%,#241010)}",
  ".ub-desk[data-wall=focal]{background:linear-gradient(160deg,#2a1c3a,#101018)}",
  ".ub-wall{position:absolute;inset:0;pointer-events:none;background:radial-gradient(600px 240px at 80% 112%,rgba(233,84,32,.22),transparent)}",
  ".ub-layer{position:absolute;inset:0}",
  /* dock (左) */
  ".ub-dock{position:absolute;z-index:400;display:flex;gap:8px;padding:8px;background:rgba(20,12,22,.72);backdrop-filter:blur(6px)}",
  ".ub-desk[data-dock=left]~.ub-dock{left:6px;top:50%;transform:translateY(-50%);flex-direction:column;border-radius:14px}",
  ".ub-desk[data-dock=bottom]~.ub-dock{left:50%;bottom:6px;transform:translateX(-50%);flex-direction:row;border-radius:14px}",
  ".ub-dapp{position:relative;width:44px;height:44px;border:none;border-radius:11px;background:rgba(255,255,255,.08);color:#fff;font-size:22px;cursor:pointer;display:flex;align-items:center;justify-content:center}",
  ".ub-dapp:hover{background:rgba(255,255,255,.2)}.ub-dapp.run::before{content:'';position:absolute;left:-5px;top:50%;transform:translateY(-50%);width:4px;height:16px;border-radius:3px;background:var(--acc)}.ub-desk[data-dock=bottom]~.ub-dock .ub-dapp.run::before{left:50%;top:auto;bottom:-5px;transform:translateX(-50%);width:16px;height:4px}",
  ".ub-dapp.cur{background:rgba(233,84,32,.35)}.ub-grid{background:var(--acc)}",
  /* ウィンドウ */
  ".ub-win{position:absolute;min-width:220px;min-height:140px;background:var(--win);border:1px solid var(--line);border-radius:12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 14px 44px rgba(0,0,0,.5)}",
  ".ub-win.cur{box-shadow:0 20px 60px rgba(0,0,0,.65);border-color:#6a5570}",
  ".ub-head{display:flex;align-items:center;justify-content:space-between;padding:6px 8px 6px 12px;background:var(--head);cursor:move;touch-action:none;user-select:none;border-bottom:1px solid var(--line)}",
  ".ub-wt{font-size:12.5px;font-weight:600}.ub-ctl button{width:24px;height:22px;margin-left:4px;border:none;border-radius:50%;background:rgba(255,255,255,.1);color:var(--fg);cursor:pointer;font-size:12px;line-height:1}.ub-ctl .ub-cl:hover{background:var(--acc);color:#fff}",
  ".ub-body{flex:1;overflow:auto;padding:10px;background:var(--win)}",
  ".ub-grip{position:absolute;right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,var(--line) 50%)}",
  ".ub-mut{color:var(--mut);font-size:12.5px}.ub-mono{font-family:ui-monospace,Menlo,Consolas,monospace}.ub-row{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}.ub-c{justify-content:center}",
  ".ub-pri{background:var(--acc);color:#fff;border:none;border-radius:7px;padding:7px 12px;cursor:pointer}.ub-body button{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:7px;padding:6px 10px;cursor:pointer;font:inherit}.ub-body button.ub-pri{background:var(--acc);border:none;color:#fff}",
  ".ub-body input,.ub-body select,.ub-body textarea{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:7px;padding:7px 9px;font:inherit}",
  /* 端末 */
  ".ub-term{display:flex;flex-direction:column;height:100%}.ub-out{flex:1;margin:0;overflow:auto;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;white-space:pre-wrap;background:#1b121f;border-radius:7px;padding:8px;color:#f0e8f4}",
  ".ub-trow{display:flex;gap:6px;align-items:center;margin-top:6px}.ub-ps{font-family:ui-monospace,monospace;color:#e95420;font-size:12px}.ub-trow input{flex:1;font-family:ui-monospace,monospace}.ub-enc{flex:0 0 auto}",
  ".ub-path{font-size:12px;color:var(--mut);margin-bottom:6px}.ub-file{display:flex;justify-content:space-between;align-items:center;padding:7px 9px;border:1px solid var(--line);border-radius:8px;margin:5px 0}.ub-file button{margin-left:5px;padding:4px 8px}",
  ".ub-pad{width:100%;height:calc(100% - 44px);resize:none;font:inherit}",
  ".ub-disp{width:100%;text-align:right;font-size:26px;padding:10px;font-variant-numeric:tabular-nums}.ub-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:8px}.ub-keys button{padding:14px 0;font-size:17px}.ub-keys .ub-eq{background:var(--acc);color:#fff;border:none;grid-column:span 1}",
  ".ub-imgwrap{text-align:center}.ub-meters{display:flex;flex-direction:column;gap:8px}.ub-meter{display:grid;grid-template-columns:150px 1fr 44px;gap:8px;align-items:center;font-size:12.5px}.ub-bar{height:12px;background:var(--inp);border:1px solid var(--line);border-radius:7px;overflow:hidden}.ub-bar>div{height:100%;background:var(--acc);transition:width .9s}",
  ".ub-proc .ub-prow,.ub-world .ub-prow{display:flex;justify-content:space-between;padding:5px 2px;border-bottom:1px solid var(--line);font-size:12.5px}",
  ".ub-store{display:flex;flex-direction:column;gap:7px}.ub-sitem{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid var(--line);border-radius:10px}.ub-sic{font-size:24px}.ub-sname{flex:1;font-size:13px}",
  ".ub-set{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:9px 0}",
  ".ub-url{flex:1;font-family:ui-monospace,monospace}.ub-page{margin-top:8px}.ub-page ul{padding-left:18px}.ub-page li{margin:3px 0;color:var(--mut)}",
  ".ub-clockbig{font-size:46px;font-weight:300;text-align:center;font-variant-numeric:tabular-nums;margin:10px 0}",
  ".ub-camh{text-align:center;font-weight:600;margin-bottom:6px}.ub-cagrid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.ub-cah{font-size:11px;color:var(--mut);padding:3px 0}.ub-caday{padding:6px 0;border-radius:7px;font-size:13px}.ub-today{background:var(--acc);color:#fff}",
  /* アクティビティ (概要) */
  ".ub-over{position:absolute;inset:0;z-index:450;background:rgba(15,10,18,.86);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:30px}",
  ".ub-over[hidden]{display:none}.ub-sysmenu[hidden]{display:none}.ub-boot[hidden]{display:none}",
  ".ub-ogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:16px;max-width:760px;width:100%}",
  ".ub-oapp{display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:none;color:#fff;cursor:pointer;padding:10px;border-radius:12px;font-size:12px}.ub-oapp:hover{background:rgba(255,255,255,.12)}.ub-oic{font-size:40px}",
  /* ブート */
  ".ub-boot{position:absolute;inset:0;z-index:9999;background:#2c0a1e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;transition:opacity .5s}.ub-boot.gone{opacity:0;pointer-events:none}",
  ".ub-blogo{font-size:64px;color:#e95420}.ub-bname{font-size:30px;font-weight:300;letter-spacing:.3em}.ub-bsub{color:#c7a9bd;font-size:13px}.ub-bnote{color:#8a6a7c;font-size:11px;margin-top:6px}",
  ".ub-bdots{display:flex;gap:8px;margin-top:6px}.ub-bdots i{width:9px;height:9px;border-radius:50%;background:#e95420;opacity:.4;animation:ubp 1.1s infinite}.ub-bdots i:nth-child(2){animation-delay:.15s}.ub-bdots i:nth-child(3){animation-delay:.3s}.ub-bdots i:nth-child(4){animation-delay:.45s}.ub-bdots i:nth-child(5){animation-delay:.6s}",
  "@keyframes ubp{0%,100%{opacity:.3}50%{opacity:1}}",
  "@media(max-width:720px){.ub-dapp{width:38px;height:38px;font-size:18px}.ub-win{min-width:180px}}"
].join("\n");

function generateUbuntu(spec) {
  spec = spec || {};
  var accent = (spec.theme && spec.theme.accent) || "#e95420";
  var bada = ubuntuBadaSource(spec);
  var CFG = { accent: accent, bada: bada, apps: UB_APPS };
  var js = '"use strict";\n(' + UBRT.toString() + ')(' + scriptJSON(CFG) + ');';
  var html = "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"UTF-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n" +
    "<meta name=\"generator\" content=\"BadaGPT Telegraph — BadaOS Ubuntu (GNOME) + mlterm\">\n" +
    "<title>BadaOS — Ubuntu (GNOME) 風 · mlterm + アプリ一式 (Bada)</title>\n<style>\n" + UB_CSS + "\n</style>\n</head>\n" +
    "<body data-theme=\"dark\">\n<div id=\"os\"></div>\n<script>\n" + js + "\n<\/script>\n</body>\n</html>\n";
  return { html: html, bada: bada, slug: "badaos-ubuntu", title: "BadaOS Ubuntu (GNOME) 風", apps: UB_APPS };
}

function verifyUbuntu(html, bada) {
  var checks = [];
  function add(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  add("HTML 文書の骨格", /^<!DOCTYPE html>/i.test(html.trim()) && /<\/html>\s*$/i.test(html.trim()), "DOCTYPE と </html>");
  var scripts = extractScripts(html), syntaxErr = "";
  scripts.forEach(function (s) { try { new Function(s); } catch (e) { syntaxErr = syntaxErr || e.message; } }); // eslint-disable-line no-new-func
  add("JavaScript 構文", scripts.length > 0 && !syntaxErr, syntaxErr || scripts.length + " 個のスクリプト");
  var ext = html.match(/\b(?:src|href)\s*=\s*["']https?:\/\/[^"']+/gi) || [];
  add("オフライン動作 (外部読み込みなし)", ext.length === 0, ext.length ? ext[0] : "外部 URL 0 件");
  add("GNOME 風シェル (トップバー・dock・アクティビティ)", /ub-top/.test(html) && /ub-dock/.test(html) && /ub-over/.test(html), "topbar / dock / overview");
  add("mlterm (多言語端末)", /mlterm/.test(html) && /多言語端末/.test(html) && /Mlterm::open/.test(bada), "mlterm + encodings");
  var ids = ["files", "editor", "calc", "image", "monitor", "software", "settings", "web", "clocks", "calendar"];
  var missing = ids.filter(function (i) { return html.indexOf('"' + i + '"') < 0; });
  add("Ubuntu 標準アプリ一式", !missing.length, missing.length ? "不足: " + missing.join(",") : ids.length + " アプリ + mlterm/端末");
  var ran = false, cmds = [], err = "";
  try { var bi = new BadaInterp(function (ns, cmd) { cmds.push(ns + "::" + cmd); }); bi.run(bada); ran = true; } catch (e) { err = e.message; }
  add("Bada ソースが BadaInterp で実行できる", ran, err || cmds.length + " コマンド");
  add("GNOME セッションの命令", cmds.indexOf("Gdm::login") >= 0 && cmds.indexOf("Shell::start") >= 0 && cmds.indexOf("Mlterm::open") >= 0, "Gdm::login / Shell::start / Mlterm::open");
  add("製品向けサイズ", html.length < 2000000, Math.round(utf8(html).length / 1024) + " KB");
  return { ok: checks.every(function (c) { return c.ok; }), checks: checks };
}
