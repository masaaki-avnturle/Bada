/*
 * ubuntu9wm.js — BadaGPT電信の拡張: Ubuntu のアプリ一式 (mlterm + 標準アプリ) を、
 *   Linux のウィンドウ・マネージャ w9wm (9wm + 仮想デスクトップのボタンバー) で動かす
 *   デスクトップ環境を、Bada ソースから生成する。
 *
 * 正直な範囲 (重要):
 *   - 本物の w9wm / Ubuntu / GNOME / mlterm ではありません。w9wm は 9wm 由来の軽量 WM、
 *     Ubuntu は Canonical、mlterm は原作者のもの。ここで作るのは、それらの操作感とアプリに
 *     着想した独自の実装です。
 *   - ハードウェアを起動する OS ではなく、ブラウザの上で動くデスクトップ環境です。
 *   - w9wm の操作: 何もない所を押すと**ルートメニュー** (9wm の New/Reshape/Move/Delete/Hide
 *     に加えて、mlterm と各アプリの起動項目)。「New」でマウスを**掃く (sweep)** とその矩形の
 *     大きさの mlterm ができます。ウィンドウは細い枠で、**current だけ枠が太い**。上の
 *     **ボタンバー**で仮想デスクトップ (w9wm の特徴) を切り替えます。
 *   - CPU/メモリ・音量・ウェブ閲覧などはモデル (ふり)。データは端末内のみ。
 *
 *   ubuntu9wmBadaSource(spec)   → badaos-ubuntu-w9wm.bada (BadaInterp で実行できる)
 *   generateUbuntu9wm(spec)     → { html, bada }
 *   verifyUbuntu9wm(html, bada) → 構文・オフライン性・Bada の実行を機械検証
 */
"use strict";

/* w9wm のルートメニューに出すアプリ (id, アイコン, 表示名) — Ubuntu 標準アプリに着想 */
var U9_APPS = [
  ["mlterm", "🌐", "mlterm (多言語端末 風)"],
  ["terminal", "⌨", "端末 (Terminal 風)"],
  ["files", "🗂", "ファイル (Files 風)"],
  ["editor", "📝", "テキストエディタ (gedit 風)"],
  ["calc", "🧮", "電卓 (Calculator 風)"],
  ["image", "🖼", "画像ビューア (eog 風)"],
  ["monitor", "📊", "システムモニタ 風"],
  ["software", "🛍", "ソフトウェア (Software 風)"],
  ["settings", "⚙", "設定 (Settings 風)"],
  ["web", "🌏", "ウェブ (Web 風)"],
  ["clocks", "🕐", "時計 (Clocks 風)"],
  ["calendar", "📅", "カレンダー 風"],
  ["about", "ⓘ", "BadaOS について"]
];

function ubuntu9wmBadaSource(spec) {
  spec = spec || {};
  var vdesks = spec.vdesks || 4;
  var L = [];
  L.push("# badaos-ubuntu-w9wm.bada — Ubuntu のアプリ一式を w9wm (9wm + 仮想デスクトップ) で");
  L.push("# BadaInterp で実行できます。本物の w9wm / Ubuntu / mlterm ではありません (独自の概念実装)。");
  L.push("");
  L.push('set wm      = "w9wm"');
  L.push("set vdesks  = " + vdesks + "        # w9wm の仮想デスクトップ (ボタンバー)");
  L.push("");
  L.push("# ── ブート ──");
  L.push("Kern::boot wm");
  L.push("Rio::start                  # 9wm / rio 風のウィンドウサーバ");
  L.push("W9wm::buttons vdesks        # w9wm の仮想デスクトップ・ボタンバー");
  L.push("");
  L.push("# ── 9wm のルートメニュー + アプリの起動項目 ──");
  L.push('Menu::item "New"            # マウスで矩形を掃いて mlterm を作る');
  L.push('Menu::item "Reshape"');
  L.push('Menu::item "Move"');
  L.push('Menu::item "Delete"');
  L.push('Menu::item "Hide"');
  U9_APPS.forEach(function (a, i) {
    L.push("set app_" + i + " = " + (i + 1));
    L.push('app_' + i + ' <- "' + a[0] + '"');
    L.push("Menu::app app_" + i);
  });
  L.push("");
  L.push("# ── mlterm (多言語端末) を開く。シェルと vim を使えるようにする ──");
  L.push('Mlterm::open "utf-8"');
  L.push('Shell::available "tcsh zsh bash"   # mlterm で選べるシェル');
  L.push("Edit::vim on                       # シェルから vim <file> で起動");
  L.push('Win::current "mlterm"');
  L.push("Win::border current         # 純 w9wm: current だけ実線の太い枠、他は細い灰色");
  L.push("");
  L.push("Kern::idle");
  L.push('print "BadaOS Ubuntu × w9wm — 何もない所を押すとメニュー、New で掃いて mlterm、アプリも同じメニューから。"');
  return L.join("\n");
}

function U9RT(CFG) {
  "use strict";
  var D = document, R = D.getElementById("os");
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function store(k, d) { try { var v = localStorage.getItem("badaosu9:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("badaosu9:" + k, JSON.stringify(v)); } catch (e) { /* 保存不可 */ } }

  var bar = el("div", "u9-bar"), desk = el("div", "u9-desk"), rubber = el("div", "u9-rubber"); rubber.hidden = true;
  var statusEl = el("div", "u9-status");
  var zTop = 10, wins = {}, seq = 0, current = null, vdesk = 0, mode = "idle";
  function setStatus(s) { statusEl.textContent = s || ""; }
  function setCurrent(w) { current = w; zTop++; if (w) w.root.style.zIndex = zTop; Object.keys(wins).forEach(function (k) { wins[k].root.classList.toggle("cur", wins[k] === w); }); }
  function showVdesk() {
    Object.keys(wins).forEach(function (k) { var w = wins[k]; w.root.style.display = (!w.hidden && w.vdesk === vdesk) ? "" : "none"; });
    Array.prototype.forEach.call(bar.querySelectorAll("[data-vd]"), function (b) { b.classList.toggle("on", +b.getAttribute("data-vd") === vdesk); });
  }
  function makeWindow(opt) {
    var id = opt.id || ("w" + (++seq));
    if (wins[id] && !opt.force) { wins[id].hidden = false; wins[id].vdesk = vdesk; showVdesk(); setCurrent(wins[id]); return wins[id]; }
    var root = el("div", "u9-win"), head = el("div", "u9-head"), body = el("div", "u9-body"), grip = el("div", "u9-grip");
    head.innerHTML = '<span class="u9-handle" title="移動 (タグをドラッグ) · 閉じるはメニューの Delete)"></span><span class="u9-wt">' + esc((opt.icon ? opt.icon + " " : "") + (opt.title || id)) + '</span>';
    root.appendChild(head); root.appendChild(body); root.appendChild(grip);
    var r = opt.rect || { x: 70 + (seq % 5) * 28, y: 30 + (seq % 5) * 26, w: opt.w || 460, h: opt.h || 300 };
    root.style.left = r.x + "px"; root.style.top = r.y + "px"; root.style.width = Math.max(200, r.w) + "px"; root.style.height = Math.max(140, r.h) + "px";
    desk.appendChild(root);
    var w = { id: id, root: root, body: body, vdesk: vdesk, hidden: false, title: opt.title || id };
    wins[id] = w;
    root.addEventListener("pointerdown", function () { setCurrent(w); });
    var dr = null;
    head.addEventListener("pointerdown", function (e) { setCurrent(w); dr = { x: e.clientX - root.offsetLeft, y: e.clientY - root.offsetTop }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", function (e) { if (!dr) return; var dk = desk.getBoundingClientRect(); root.style.left = Math.max(0, Math.min(dk.width - 60, e.clientX - dk.left - dr.x)) + "px"; root.style.top = Math.max(0, Math.min(dk.height - 40, e.clientY - dk.top - dr.y)) + "px"; });
    head.addEventListener("pointerup", function () { dr = null; });
    var rz = null;
    grip.addEventListener("pointerdown", function (e) { e.stopPropagation(); setCurrent(w); rz = { x: e.clientX, y: e.clientY, w: root.offsetWidth, h: root.offsetHeight }; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener("pointermove", function (e) { if (!rz) return; root.style.width = Math.max(200, rz.w + e.clientX - rz.x) + "px"; root.style.height = Math.max(140, rz.h + e.clientY - rz.y) + "px"; });
    grip.addEventListener("pointerup", function () { rz = null; });
    /* 9wm: 閉じるボタンは無し。Delete/Hide はルートメニューから。ダブルクリックで Hide (退避) */
    head.addEventListener("dblclick", function () { hideWin(w); });
    if (opt.render) opt.render(body, w);
    setCurrent(w); showVdesk();
    return w;
  }
  function closeWin(id) { var w = wins[id]; if (!w) return; w.root.remove(); delete wins[id]; if (current === w) current = null; }
  function hideWin(w) { w.hidden = true; w.root.style.display = "none"; }

  function runBada(src, hooks, out) {
    var env = {};
    function ev(s) { s = String(s).trim(); var m = s.match(/^"(.*)"$/); if (m) return m[1]; if (/^[-+]?\d+(?:\.\d+)?$/.test(s)) return parseFloat(s); if (Object.prototype.hasOwnProperty.call(env, s)) return env[s]; return s; }
    String(src).split("\n").forEach(function (raw) {
      var l = raw.replace(/#.*$/, "").trim(); if (!l) return; var m;
      if ((m = l.match(/^set\s+(\w+)\s*=\s*(.+)$/))) { env[m[1]] = ev(m[2]); return; }
      if ((m = l.match(/^(\w+)\s*<-\s*(.+)$/))) { env[m[1]] = ev(m[2]); return; }
      if ((m = l.match(/^print\s+(.+)$/))) { out(String(ev(m[1]))); return; }
      if ((m = l.match(/^([A-Za-z]\w*)::(\w+)(?:\s+(.+))?$/))) { var a = m[3] != null ? ev(m[3]) : null; out(m[1] + "::" + m[2] + (m[3] != null ? " " + m[3] : "")); if (hooks && hooks.cmd) hooks.cmd(m[1], m[2], a); return; }
      out("? " + l);
    });
  }
  function bootHooks(w) { return { cmd: function (ns, cmd, arg) { if (ns === "Mlterm" && cmd === "open") { if (!Object.keys(wins).some(function (k) { return k.indexOf("mlterm") === 0; })) newMlterm(null); } else if (ns === "Win" && cmd === "current") { var ks = Object.keys(wins); if (wins[ks[ks.length - 1]]) setCurrent(wins[ks[ks.length - 1]]); } } }; }

  /* シェル (tcsh / zsh / bash) の見た目と「コマンドが無いとき」の言い方 */
  var SHELLS = {
    bash: { prompt: "badaos@ubuntu:~$ ", ver: "GNU bash 風 5.x", notfound: function (c) { return "bash: " + c + ": command not found"; } },
    zsh: { prompt: "badaos@ubuntu ~ % ", ver: "zsh 風 5.x", notfound: function (c) { return "zsh: command not found: " + c; } },
    tcsh: { prompt: "[badaos@ubuntu ~]> ", ver: "tcsh 風 6.x", notfound: function (c) { return c + ": Command not found."; } }
  };
  function termApp(id, title, icon, enc, rect) {
    return makeWindow({ id: id, title: title, icon: icon, rect: rect, w: 580, h: 400, render: function (b) {
      b.innerHTML = '<div class="u9-term">' +
        '<div class="u9-tbar">' + (enc ? 'enc <select class="u9-enc"><option>UTF-8</option><option>EUC-JP</option><option>Shift_JIS</option><option>Big5</option><option>KOI8-R</option></select> · ' : '') +
        'shell <select class="u9-sh"><option value="bash">bash</option><option value="zsh">zsh</option><option value="tcsh">tcsh</option></select> · <span class="u9-mut">vim &lt;file&gt; で vim 起動</span></div>' +
        '<pre class="u9-out" tabindex="0"></pre>' +
        '<div class="u9-trow"><span class="u9-ps"></span><input spellcheck="false" placeholder="ls / vim memo.txt / echo hi &gt; a.txt / bash|zsh|tcsh / boot"></div>' +
        '<div class="u9-vim" hidden><div class="u9-vtop"></div><pre class="u9-vbuf" tabindex="0"></pre><div class="u9-vstat"></div></div>';
      var out = b.querySelector(".u9-out"), inp = b.querySelector("input"), ps = b.querySelector(".u9-ps"), shSel = b.querySelector(".u9-sh");
      var shell = store("shell", "bash"); if (!SHELLS[shell]) shell = "bash";
      function w(s) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; }
      function setShell(s) { if (!SHELLS[s]) return; shell = s; save("shell", s); ps.textContent = SHELLS[s].prompt; shSel.value = s; }
      function fsget() { return store("files", {}); } function fsput(f) { save("files", f); }
      if (enc) b.querySelector(".u9-enc").onchange = function () { w("[encoding → " + this.value + "] 多言語テキスト: 日本語 / 中文 / 한국어 / Ελληνικά / Русский"); };
      shSel.onchange = function () { setShell(this.value); w("exec " + this.value + "   (" + SHELLS[this.value].ver + ")"); };
      setShell(shell);
      w((enc ? "mlterm 風 — 多言語端末。" : "端末 — ") + "シェルは tcsh / zsh / bash を選べます。'vim <file>' で vim が起動します ('boot' で OS の Bada を実行)。");

      /* ── シェルのコマンド実行 ── */
      function exec(line) {
        w(SHELLS[shell].prompt + line);
        var t = line.trim(); if (!t) return;
        if (t === "bash" || t === "zsh" || t === "tcsh" || /^exec\s+(bash|zsh|tcsh)$/.test(t) || /^chsh.*\b(bash|zsh|tcsh)$/.test(t)) { var sh = t.match(/(bash|zsh|tcsh)/)[1]; setShell(sh); w("→ " + SHELLS[sh].ver); return; }
        var p = t.split(/\s+/), cmd = p[0], args = p.slice(1), fs = fsget();
        if (cmd === "vim" || cmd === "vi" || cmd === "nvim" || cmd === "view") { openVim(args[0] || "無題.txt"); return; }
        if (cmd === "help") { w("組み込み: ls, cat, vim/vi <file>, touch, rm, echo [> file], pwd, cd, whoami, uname, which, env, date, clear, bash/zsh/tcsh, boot, print \"…\""); return; }
        if (cmd === "clear") { out.textContent = ""; return; }
        if (cmd === "ls") { var names = Object.keys(fs); if (args.indexOf("-l") >= 0) w(names.length ? names.map(function (n) { return "-rw-r--r-- 1 badaos badaos " + String((fs[n] || "").length).padStart(5) + " " + n; }).join("\n") : "合計 0"); else w(names.join("  ") || ""); return; }
        if (cmd === "cat") { if (!args[0]) { w("cat: ファイル名がありません"); return; } if (fs[args[0]] == null) { w("cat: " + args[0] + ": そのようなファイルはありません"); return; } w(fs[args[0]]); return; }
        if (cmd === "touch") { if (args[0]) { if (fs[args[0]] == null) fs[args[0]] = ""; fsput(fs); } return; }
        if (cmd === "rm") { args.forEach(function (a) { if (a[0] !== "-") delete fs[a]; }); fsput(fs); return; }
        if (cmd === "pwd") { w("/home/badaos"); return; }
        if (cmd === "cd") { w("(ホームはフラットです: " + (args[0] || "~") + ")"); return; }
        if (cmd === "whoami") { w("badaos"); return; }
        if (cmd === "uname") { w(args.indexOf("-a") >= 0 ? "BadaOS badaos 14-w9wm #1 concept x86_64 (ブラウザ上のモデル)" : "BadaOS"); return; }
        if (cmd === "which") { w(args[0] ? (["ls", "cat", "vim", "vi", "echo", "bash", "zsh", "tcsh"].indexOf(args[0]) >= 0 ? "/usr/bin/" + args[0] + " (模擬)" : args[0] + ": 見つかりません") : ""); return; }
        if (cmd === "env") { w("SHELL=" + shell + "\nUSER=badaos\nHOME=/home/badaos\nTERM=mlterm\nLANG=ja_JP.UTF-8"); return; }
        if (cmd === "date") { w(new Date().toString()); return; }
        if (cmd === "echo") {
          var rest = t.slice(4).trim(), redir = rest.match(/^(.*?)\s*>\s*(\S+)\s*$/);
          var text = (redir ? redir[1] : rest).replace(/\$SHELL|\$0/g, shell).replace(/\$USER/g, "badaos").replace(/\$HOME/g, "/home/badaos").replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
          if (redir) { fs[redir[2]] = text; fsput(fs); } else w(text); return;
        }
        if (cmd === "boot") { runBada(CFG.bada, bootHooks(), w); return; }
        if (/^(print|set)\b/.test(t) || /^[A-Za-z]\w*::/.test(t)) { runBada(t, bootHooks(), w); return; }
        w(SHELLS[shell].notfound(cmd));
      }
      inp.addEventListener("keydown", function (e) { if (e.key !== "Enter") return; var v = inp.value; inp.value = ""; if (v.trim()) exec(v); });
      out.addEventListener("click", function () { inp.focus(); });

      /* ── vim (モード付きエディタ) ── */
      var vwrap = b.querySelector(".u9-vim"), vtop = b.querySelector(".u9-vtop"), vbuf = b.querySelector(".u9-vbuf"), vstat = b.querySelector(".u9-vstat"), trow = b.querySelector(".u9-trow"), tbar = b.querySelector(".u9-tbar");
      var V = { file: null, lines: [""], r: 0, c: 0, mode: "normal", cmd: "", dirty: false, pend: "" };
      function openVim(file) {
        var fs = fsget(); V.file = file; V.lines = (fs[file] != null ? String(fs[file]) : "").split("\n"); if (!V.lines.length) V.lines = [""];
        V.r = 0; V.c = 0; V.mode = "normal"; V.cmd = ""; V.dirty = false; V.pend = "";
        out.parentNode && (tbar.style.display = "none"); out.style.display = "none"; trow.style.display = "none"; vwrap.hidden = false;
        vtop.textContent = 'vim 風 — i 入力 / Esc ノーマル / :w 保存 / :q 終了 / :wq 保存終了 / hjkl 移動  — "' + file + '"';
        renderVim(); vbuf.focus();
      }
      function closeVim(msg) { vwrap.hidden = true; tbar.style.display = ""; out.style.display = ""; trow.style.display = ""; if (msg) w(msg); inp.focus(); }
      function clamp() { if (V.r < 0) V.r = 0; if (V.r > V.lines.length - 1) V.r = V.lines.length - 1; var ln = V.lines[V.r] || ""; var max = V.mode === "insert" ? ln.length : Math.max(0, ln.length - (ln.length ? 1 : 0)); if (V.c < 0) V.c = 0; if (V.c > ln.length) V.c = ln.length; if (V.mode !== "insert" && V.c > max) V.c = max; }
      function renderVim() {
        clamp();
        var html = V.lines.map(function (ln, i) {
          var cells = ln.length ? ln.split("") : [""];
          if (i === V.r) { var cc = Math.min(V.c, ln.length); var before = esc(ln.slice(0, cc)); var at = cc < ln.length ? esc(ln[cc]) : "&nbsp;"; var after = esc(ln.slice(cc + 1)); return '<span class="u9-vln">' + String(i + 1).padStart(3) + "</span> " + before + '<span class="u9-vcur">' + at + "</span>" + after; }
          return '<span class="u9-vln">' + String(i + 1).padStart(3) + "</span> " + esc(ln);
        }).join("\n");
        vbuf.innerHTML = html || "&nbsp;";
        vstat.textContent = V.mode === "command" ? V.cmd : (V.mode === "insert" ? "-- 挿入 (INSERT) --" : ('"' + V.file + '" ' + (V.dirty ? "[+] " : "") + V.lines.length + " 行  " + (V.r + 1) + "," + (V.c + 1)));
      }
      function saveVim() { var fs = fsget(); fs[V.file] = V.lines.join("\n"); fsput(fs); V.dirty = false; }
      vbuf.addEventListener("keydown", function (e) {
        if (V.mode === "command") {
          if (e.key === "Enter") { var c = V.cmd.slice(1); V.mode = "normal"; V.cmd = "";
            if (c === "w") { saveVim(); renderVim(); vstat.textContent = '"' + V.file + '" 書き込みました'; }
            else if (c === "q") { if (V.dirty) { renderVim(); vstat.textContent = "E37: 変更が保存されていません (:q! で破棄)"; } else closeVim('"' + V.file + '" を閉じました'); }
            else if (c === "wq" || c === "x") { saveVim(); closeVim('"' + V.file + '" を保存して閉じました'); }
            else if (c === "q!") { closeVim('"' + V.file + '" を破棄しました'); }
            else { renderVim(); vstat.textContent = "E492: エディタのコマンドではありません: " + c; }
          } else if (e.key === "Escape") { V.mode = "normal"; V.cmd = ""; renderVim(); }
          else if (e.key === "Backspace") { V.cmd = V.cmd.slice(0, -1); if (!V.cmd) V.mode = "normal"; renderVim(); }
          else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { V.cmd += e.key; renderVim(); }
          e.preventDefault(); return;
        }
        if (V.mode === "insert") {
          if (e.key === "Escape") { V.mode = "normal"; V.c = Math.max(0, V.c - 1); renderVim(); }
          else if (e.key === "Enter") { var ln = V.lines[V.r]; V.lines.splice(V.r, 1, ln.slice(0, V.c), ln.slice(V.c)); V.r++; V.c = 0; V.dirty = true; renderVim(); }
          else if (e.key === "Backspace") { if (V.c > 0) { var l = V.lines[V.r]; V.lines[V.r] = l.slice(0, V.c - 1) + l.slice(V.c); V.c--; V.dirty = true; } else if (V.r > 0) { V.c = V.lines[V.r - 1].length; V.lines[V.r - 1] += V.lines[V.r]; V.lines.splice(V.r, 1); V.r--; V.dirty = true; } renderVim(); }
          else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { var li = V.lines[V.r]; V.lines[V.r] = li.slice(0, V.c) + e.key + li.slice(V.c); V.c++; V.dirty = true; renderVim(); }
          else if (e.key === "ArrowLeft") { V.c--; renderVim(); } else if (e.key === "ArrowRight") { V.c++; renderVim(); } else if (e.key === "ArrowUp") { V.r--; renderVim(); } else if (e.key === "ArrowDown") { V.r++; renderVim(); }
          e.preventDefault(); return;
        }
        /* normal */
        var k = e.key, p = V.pend; V.pend = "";
        if (k === "i") V.mode = "insert";
        else if (k === "a") { V.c++; V.mode = "insert"; }
        else if (k === "A") { V.c = V.lines[V.r].length; V.mode = "insert"; }
        else if (k === "I") { V.c = 0; V.mode = "insert"; }
        else if (k === "o") { V.lines.splice(V.r + 1, 0, ""); V.r++; V.c = 0; V.mode = "insert"; V.dirty = true; }
        else if (k === "O") { V.lines.splice(V.r, 0, ""); V.c = 0; V.mode = "insert"; V.dirty = true; }
        else if (k === "h" || k === "ArrowLeft") V.c--;
        else if (k === "l" || k === "ArrowRight") V.c++;
        else if (k === "j" || k === "ArrowDown") V.r++;
        else if (k === "k" || k === "ArrowUp") V.r--;
        else if (k === "0") V.c = 0;
        else if (k === "$") V.c = V.lines[V.r].length;
        else if (k === "G") { V.r = V.lines.length - 1; V.c = 0; }
        else if (k === "g") { if (p === "g") { V.r = 0; V.c = 0; } else V.pend = "g"; }
        else if (k === "x") { var ln2 = V.lines[V.r]; if (ln2.length) { V.lines[V.r] = ln2.slice(0, V.c) + ln2.slice(V.c + 1); V.dirty = true; } }
        else if (k === "d") { if (p === "d") { V.lines.splice(V.r, 1); if (!V.lines.length) V.lines = [""]; if (V.r >= V.lines.length) V.r = V.lines.length - 1; V.c = 0; V.dirty = true; } else V.pend = "d"; }
        else if (k === ":") { V.mode = "command"; V.cmd = ":"; }
        else if (k === "Escape") { /* noop */ }
        else { return; /* 未対応キーは既定動作を止めない */ }
        e.preventDefault(); renderVim();
      });
    } });
  }
  function sanitizeCalc(s) { return /^[0-9+\-*/().%\s]*$/.test(s); }
  function svgArt(s) {
    function rng(n) { var x = Math.sin((s + 1) * (n + 1) * 12.9898) * 43758.5453; return x - Math.floor(x); }
    var cols = ["#e95420", "#772953", "#2c7", "#38c", "#f4a", "#fb3"], shapes = "";
    for (var i = 0; i < 7; i++) { var cx = 40 + rng(i) * 320, cy = 40 + rng(i + 10) * 260, rad = 20 + rng(i + 20) * 70; shapes += '<circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="' + rad.toFixed(0) + '" fill="' + cols[i % cols.length] + '" opacity="0.65"/>'; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340" width="100%" style="border-radius:6px;background:#1a1420">' + shapes + '</svg>';
  }

  var APPS = {
    mlterm: function (rect) { return termApp("mlterm", "mlterm (多言語端末 風)", "🌐", true, rect); },
    terminal: function () { return termApp("terminal", "端末 (Terminal 風)", "⌨", false, null); },
    files: function () { return makeWindow({ id: "files", title: "ファイル (Files 風)", icon: "🗂", render: function (b) {
      function render() { var fs = store("files", {}); var ns = Object.keys(fs); b.querySelector(".u9-flist").innerHTML = ns.length ? ns.map(function (n) { return '<div class="u9-file"><span>📄 ' + esc(n) + '</span><span><button data-o="' + esc(n) + '">開く</button><button data-d="' + esc(n) + '">削除</button></span></div>'; }).join("") : '<p class="u9-mut">ファイルはありません。</p>';
        b.querySelectorAll("[data-o]").forEach(function (x) { x.onclick = function () { APPS.editor(x.getAttribute("data-o")); }; });
        b.querySelectorAll("[data-d]").forEach(function (x) { x.onclick = function () { var fs = store("files", {}); delete fs[x.getAttribute("data-d")]; save("files", fs); render(); }; }); }
      b.innerHTML = '<div class="u9-row"><input class="u9-new" placeholder="新しいファイル名.txt"><button class="u9-pri" data-mk>作成</button></div><div class="u9-flist"></div>';
      b.querySelector("[data-mk]").onclick = function () { var n = b.querySelector(".u9-new").value.trim(); if (!n) return; var fs = store("files", {}); if (!fs[n]) fs[n] = ""; save("files", fs); b.querySelector(".u9-new").value = ""; render(); APPS.editor(n); };
      render();
    } }); },
    editor: function (file) { var id = "editor:" + (file || "new"); return makeWindow({ id: id, title: "テキストエディタ — " + (file || "無題"), icon: "📝", render: function (b) {
      var fs = store("files", {}); b.innerHTML = '<textarea class="u9-pad" spellcheck="false"></textarea><div class="u9-row"><button class="u9-pri" data-save>保存</button><span class="u9-mut" data-st></span></div>';
      var ta = b.querySelector(".u9-pad"); ta.value = file ? (fs[file] || "") : "";
      b.querySelector("[data-save]").onclick = function () { var nm = file || ("文書-" + Date.now() + ".txt"); var fs = store("files", {}); fs[nm] = ta.value; save("files", fs); b.querySelector("[data-st]").textContent = "保存しました: " + nm; };
    } }); },
    calc: function () { return makeWindow({ id: "calc", title: "電卓 (Calculator 風)", icon: "🧮", w: 290, h: 370, render: function (b) {
      b.innerHTML = '<input class="u9-disp" readonly value="0"><div class="u9-keys"></div>';
      var disp = b.querySelector(".u9-disp"), keys = ["C", "(", ")", "/", "7", "8", "9", "*", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "%", "="];
      b.querySelector(".u9-keys").innerHTML = keys.map(function (k) { return '<button data-k="' + k + '"' + (k === "=" ? ' class="u9-eq"' : "") + ">" + k + "</button>"; }).join("");
      b.querySelectorAll("[data-k]").forEach(function (btn) { btn.onclick = function () { var k = btn.getAttribute("data-k");
        if (k === "C") { disp.value = "0"; return; }
        if (k === "=") { try { if (!sanitizeCalc(disp.value)) throw 0; var r = Function('"use strict";return (' + disp.value.replace(/%/g, "/100") + ")")(); disp.value = (Math.round(r * 1e10) / 1e10); } catch (e) { disp.value = "エラー"; } return; }
        disp.value = (disp.value === "0" || disp.value === "エラー") ? k : disp.value + k; }; });
    } }); },
    image: function () { return makeWindow({ id: "image", title: "画像ビューア (eog 風)", icon: "🖼", w: 470, h: 410, render: function (b) {
      var i = 0, imgs = [0, 1, 2, 3].map(function (s) { return svgArt(s); });
      b.innerHTML = '<div class="u9-imgwrap"></div><div class="u9-row u9-c"><button data-p>◀</button><span class="u9-mut" data-c></span><button data-n>▶</button></div>';
      function show() { b.querySelector(".u9-imgwrap").innerHTML = imgs[i]; b.querySelector("[data-c]").textContent = (i + 1) + " / " + imgs.length + " · 生成 SVG"; }
      b.querySelector("[data-p]").onclick = function () { i = (i + imgs.length - 1) % imgs.length; show(); };
      b.querySelector("[data-n]").onclick = function () { i = (i + 1) % imgs.length; show(); };
      show();
    } }); },
    monitor: function () { return makeWindow({ id: "monitor", title: "システムモニタ 風", icon: "📊", w: 470, h: 370, render: function (b) {
      b.innerHTML = '<p class="u9-mut">※ CPU / メモリはモデル (ふり) で、実機の値ではありません。</p><div class="u9-meters"></div><h4 style="margin:8px 0 4px">プロセス</h4><div class="u9-proc"></div>';
      var procs = [["w9wm 風", 2], ["rio 風", 3], ["mlterm 風", 2], ["tracker 風", 3], ["badagpt", 5], ["systemd 風", 1]];
      b.querySelector(".u9-proc").innerHTML = procs.map(function (p) { return '<div class="u9-prow"><span>' + esc(p[0]) + '</span><span class="u9-mono">' + p[1] + '% · ' + (20 + p[1] * 7) + ' MB</span></div>'; }).join("");
      var meters = b.querySelector(".u9-meters"); var cpu = 16, mem = 40;
      function draw() { cpu = Math.max(4, Math.min(96, cpu + (Math.random() * 20 - 10))); mem = Math.max(20, Math.min(88, mem + (Math.random() * 6 - 3)));
        meters.innerHTML = [["CPU (4 コア・モデル)", cpu], ["メモリ (8 GB・モデル)", mem]].map(function (m) { return '<div class="u9-meter"><span>' + m[0] + '</span><div class="u9-mbar"><div style="width:' + m[1].toFixed(0) + '%"></div></div><span class="u9-mono">' + m[1].toFixed(0) + '%</span></div>'; }).join(""); }
      draw(); var t = setInterval(function () { if (!D.body.contains(b)) { clearInterval(t); return; } draw(); }, 1200);
    } }); },
    software: function () { return makeWindow({ id: "software", title: "ソフトウェア (Software 風)", icon: "🛍", w: 500, h: 400, render: function (b) {
      b.innerHTML = '<p class="u9-mut">BadaOS に入っているアプリ (Ubuntu 標準アプリに着想した独自実装)。クリックで開きます。</p><div class="u9-store"></div>';
      b.querySelector(".u9-store").innerHTML = CFG.apps.map(function (a) { return '<div class="u9-sitem" data-app="' + a[0] + '"><span class="u9-sic">' + a[1] + '</span><span class="u9-sname">' + esc(a[2]) + '</span><button class="u9-pri">開く</button></div>'; }).join("");
      b.querySelectorAll("[data-app]").forEach(function (x) { x.querySelector("button").onclick = function () { APPS[x.getAttribute("data-app")](); }; });
    } }); },
    settings: function () { return makeWindow({ id: "settings", title: "設定 (Settings 風)", icon: "⚙", w: 400, h: 300, render: function (b) {
      b.innerHTML = '<label class="u9-set">外観 <select data-th><option value="dark">ダーク</option><option value="light">ライト</option></select></label>' +
        '<label class="u9-set">アクセント <input type="color" data-ac></label>' +
        '<label class="u9-set">壁紙 <select data-wp><option value="aubergine">オーベルジン</option><option value="warm">ウォーム</option><option value="plain">プレーン</option></select></label>' +
        '<p class="u9-mut">設定は端末内に保存されます。音量・明るさはモデルです。</p>';
      var th = b.querySelector("[data-th]"); th.value = D.body.getAttribute("data-theme") || "dark"; th.onchange = function () { D.body.setAttribute("data-theme", th.value); save("theme", th.value); };
      var ac = b.querySelector("[data-ac]"); ac.value = store("accent", CFG.accent); ac.oninput = function () { D.documentElement.style.setProperty("--acc", ac.value); save("accent", ac.value); };
      var wp = b.querySelector("[data-wp]"); wp.value = store("wall", "aubergine"); wp.onchange = function () { desk.setAttribute("data-wall", wp.value); save("wall", wp.value); };
    } }); },
    web: function () { return makeWindow({ id: "web", title: "ウェブ (Web 風)", icon: "🌏", w: 520, h: 380, render: function (b) {
      b.innerHTML = '<div class="u9-row"><input class="u9-url" value="badaos://start" spellcheck="false"><button class="u9-pri" data-go>移動</button></div><div class="u9-page"></div>';
      function page() { b.querySelector(".u9-page").innerHTML = '<h3 style="color:var(--acc)">BadaOS スタートページ</h3><p class="u9-mut">※ これは本物のウェブブラウザではありません。外部のサイトは開けません (オフライン・概念実装)。</p><ul><li>何もない所を押すとルートメニュー。アプリもそこから開けます。</li><li>mlterm は多言語端末、Bada を実行できます。</li></ul><p class="u9-mut">本物の Ubuntu / GNOME / Firefox ではありません。</p>'; }
      b.querySelector("[data-go]").onclick = function () { var u = b.querySelector(".u9-url").value; if (/^badaos:\/\/start/.test(u)) page(); else b.querySelector(".u9-page").innerHTML = '<p class="u9-mut">「' + esc(u) + '」は開けません。本物のウェブ閲覧はできません (概念実装)。</p>'; };
      page();
    } }); },
    clocks: function () { return makeWindow({ id: "clocks", title: "時計 (Clocks 風)", icon: "🕐", w: 360, h: 290, render: function (b) {
      b.innerHTML = '<div class="u9-clockbig"></div><div class="u9-world"></div>';
      var zones = [["東京", 9], ["ロンドン", 0], ["ニューヨーク", -5], ["パリ", 1]];
      function draw() { var now = new Date(); b.querySelector(".u9-clockbig").textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
        var utc = now.getTime() + now.getTimezoneOffset() * 60000;
        b.querySelector(".u9-world").innerHTML = zones.map(function (z) { var d = new Date(utc + z[1] * 3600000); return '<div class="u9-prow"><span>' + z[0] + ' (概算)</span><span class="u9-mono">' + pad(d.getHours()) + ":" + pad(d.getMinutes()) + "</span></div>"; }).join(""); }
      draw(); var t = setInterval(function () { if (!D.body.contains(b)) { clearInterval(t); return; } draw(); }, 1000);
    } }); },
    calendar: function () { return makeWindow({ id: "calendar", title: "カレンダー 風", icon: "📅", w: 350, h: 330, render: function (b) {
      var now = new Date(), y = now.getFullYear(), mo = now.getMonth(), first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
      var cells = ["日", "月", "火", "水", "木", "金", "土"].map(function (d) { return '<div class="u9-cah">' + d + "</div>"; });
      for (var i = 0; i < first; i++) cells.push("<div></div>");
      for (var dn = 1; dn <= days; dn++) cells.push('<div class="u9-caday' + (dn === now.getDate() ? " u9-today" : "") + '">' + dn + "</div>");
      b.innerHTML = '<div class="u9-camh">' + y + ' 年 ' + (mo + 1) + ' 月</div><div class="u9-cagrid">' + cells.join("") + '</div>';
    } }); },
    about: function () { return makeWindow({ id: "about", title: "BadaOS について", icon: "ⓘ", w: 500, h: 340, render: function (b) {
      b.innerHTML = '<h3 style="margin-top:0;color:var(--acc)">BadaOS Ubuntu × w9wm</h3>' +
        '<p>Ubuntu のアプリに着想した一式 (mlterm・ファイル・テキストエディタ・電卓・画像ビューア・システムモニタ・ソフトウェア・設定・ウェブ・時計・カレンダー) を、Linux のウィンドウ・マネージャ <b>w9wm</b> (9wm + 仮想デスクトップ) の操作で動かします。</p>' +
        '<p class="u9-mut"><b>純 w9wm の操作:</b> 何もない所を押すと<b>ルートメニュー</b> (9wm の New/Reshape/Move/Delete/Hide + アプリの起動)。「New」でマウスを<b>掃く</b> と mlterm ができます。ウィンドウに閉じるボタンは無く (飾りのない細い枠)、<b>current だけ実線の太い枠</b>。閉じるは<b>メニューの Delete</b>、退避は <b>Hide</b> かタグのダブルクリック。移動は左上のタグ、上のボタンバーで<b>仮想デスクトップ</b>。</p>' +
        '<p class="u9-mut"><b>mlterm:</b> シェルは <b>tcsh / zsh / bash</b> を選べ (プロンプトと「command not found」の言い方が変わります)、<code>vim &lt;file&gt;</code> で<b>モード付きの vim</b> (i 挿入 / Esc ノーマル / :w 保存 / :q 終了 / hjkl 移動) が起動します。ファイルはファイル・アプリと共有します。</p>' +
        '<p class="u9-mut"><b>正直な範囲:</b> 本物の w9wm / Ubuntu / GNOME / mlterm / tcsh / zsh / bash / vim ではありません。着想した独自実装で、CPU/メモリ・ウェブ閲覧などはモデル (ふり) です。ハードウェアを起動する OS でもなく、ブラウザ上の概念実装です。</p>';
    } }); }
  };

  /* New (掃いて作る) は毎回あたらしい mlterm を作る (9wm: New は常に新しい端末) */
  var termSeq = 0;
  function newMlterm(rect) { return termApp("mlterm-" + (++termSeq), "mlterm (多言語端末 風)", "🌐", true, rect); }

  /* ── w9wm ルートメニュー (9wm 項目 + アプリ) ── */
  var menu = el("div", "u9-menu"); menu.hidden = true;
  var WM_ITEMS = [["new", "New"], ["reshape", "Reshape"], ["move", "Move"], ["delete", "Delete"], ["hide", "Hide"]];
  menu.innerHTML = '<div class="u9-mh">w9wm</div>' + WM_ITEMS.map(function (m) { return '<button data-m="' + m[0] + '">' + m[1] + "</button>"; }).join("") +
    '<div class="u9-msep">アプリ</div>' + CFG.apps.map(function (a) { return '<button data-app="' + a[0] + '">' + a[1] + " " + esc(a[2]) + "</button>"; }).join("");
  menu.querySelectorAll("[data-m]").forEach(function (btn) { btn.onclick = function (e) { e.stopPropagation(); closeMenu(); startMode(btn.getAttribute("data-m")); }; });
  menu.querySelectorAll("[data-app]").forEach(function (btn) { btn.onclick = function (e) { e.stopPropagation(); closeMenu(); APPS[btn.getAttribute("data-app")](); }; });
  function menuCloser(e) { if (menu.contains(e.target)) return; closeMenu(); }
  function closeMenu() { menu.hidden = true; D.removeEventListener("pointerdown", menuCloser, true); }
  function openMenu(x, y) { var dk = desk.getBoundingClientRect(); menu.style.left = Math.min(x - dk.left, dk.width - 220) + "px"; menu.style.top = Math.min(y - dk.top, Math.max(4, dk.height - 420)) + "px"; menu.hidden = false; setTimeout(function () { D.addEventListener("pointerdown", menuCloser, true); }, 0); }
  function startMode(m) {
    if (m === "new") { mode = "sweepNew"; setStatus("New: デスクトップをドラッグして mlterm の矩形を掃いてください"); desk.classList.add("sweep"); }
    else if (m === "reshape") { mode = "reshapePick"; setStatus("Reshape: 大きさを変えるウィンドウをクリック"); }
    else if (m === "move") { mode = "movePick"; setStatus("Move: 動かすウィンドウをクリック (マウスで移動、クリックで確定)"); }
    else if (m === "delete") { mode = "deletePick"; setStatus("Delete: 閉じるウィンドウをクリック"); }
    else if (m === "hide") { mode = "hidePick"; setStatus("Hide: 隠すウィンドウをクリック"); }
  }
  function resetMode() { mode = "idle"; desk.classList.remove("sweep"); setStatus(""); }

  var reshapeTarget = null, moveTarget = null;
  desk.addEventListener("pointerdown", function (e) {
    var winEl = e.target.closest ? e.target.closest(".u9-win") : null;
    if (mode.indexOf("Pick") > 0 && winEl) {
      var w = wins[Object.keys(wins).filter(function (k) { return wins[k].root === winEl; })[0]];
      e.preventDefault(); e.stopPropagation();
      if (mode === "deletePick") { closeWin(w.id); resetMode(); }
      else if (mode === "hidePick") { hideWin(w); resetMode(); }
      else if (mode === "reshapePick") { reshapeTarget = w; mode = "sweepReshape"; desk.classList.add("sweep"); setStatus("Reshape: 新しい大きさの矩形を掃いてください"); }
      else if (mode === "movePick") { moveTarget = w; mode = "moving"; setStatus("Move: マウスで移動、クリックで確定"); }
    }
  }, true);
  desk.addEventListener("pointermove", function (e) { if (mode === "moving" && moveTarget) { var dk = desk.getBoundingClientRect(); moveTarget.root.style.left = Math.max(0, e.clientX - dk.left - moveTarget.root.offsetWidth / 2) + "px"; moveTarget.root.style.top = Math.max(0, e.clientY - dk.top - 12) + "px"; } });
  desk.addEventListener("click", function () { if (mode === "moving") { moveTarget = null; resetMode(); } });

  var sw = null;
  desk.addEventListener("pointerdown", function (e) {
    if (e.target !== desk && !(e.target.className && String(e.target.className).indexOf("u9-wall") >= 0)) return;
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
    if (rect.w < 40 || rect.h < 30) { rect.w = 460; rect.h = 300; }
    if (mode === "sweepReshape" && reshapeTarget) { reshapeTarget.root.style.left = rect.x + "px"; reshapeTarget.root.style.top = rect.y + "px"; reshapeTarget.root.style.width = rect.w + "px"; reshapeTarget.root.style.height = rect.h + "px"; reshapeTarget = null; }
    else { newMlterm(rect); }
    resetMode();
  });

  /* ── w9wm ボタンバー (上: 仮想デスクトップ + メニューヒント + 時計) ── */
  var menuBtn = el("button", "u9-menubtn", "☰ メニュー"); menuBtn.onclick = function (e) { e.stopPropagation(); if (menu.hidden) { var dk = desk.getBoundingClientRect(); openMenu(dk.left + 8, dk.top + 8); } else closeMenu(); };
  var vdWrap = el("span", "u9-vds"); for (var i = 0; i < (CFG.vdesks || 4); i++) { var vb = el("button", "u9-vd", String(i + 1)); vb.setAttribute("data-vd", i); vb.onclick = (function (n) { return function () { vdesk = n; showVdesk(); setStatus("仮想デスクトップ " + (n + 1)); }; })(i); vdWrap.appendChild(vb); }
  var clk = el("span", "u9-clk"); function tickBar() { var t = new Date(); clk.textContent = ["日", "月", "火", "水", "木", "金", "土"][t.getDay()] + " " + pad(t.getHours()) + ":" + pad(t.getMinutes()); } tickBar(); setInterval(tickBar, 1000 * 15);
  bar.appendChild(el("span", "u9-brand", "BadaOS <b>w9wm</b>")); bar.appendChild(menuBtn); bar.appendChild(el("span", "u9-vl", "仮想:")); bar.appendChild(vdWrap); bar.appendChild(clk);

  var wall = el("div", "u9-wall"); desk.appendChild(wall); desk.appendChild(rubber); desk.appendChild(menu);
  desk.setAttribute("data-wall", store("wall", "aubergine"));
  R.appendChild(bar); R.appendChild(desk); R.appendChild(statusEl);
  var ac0 = store("accent", CFG.accent); if (ac0) D.documentElement.style.setProperty("--acc", ac0);
  D.body.setAttribute("data-theme", store("theme", "dark"));

  var boot = el("div", "u9-boot", '<div class="u9-blogo">▚</div><div class="u9-bname">BadaOS · Ubuntu × w9wm</div><div class="u9-bsub">mlterm + アプリ一式 · 9wm + 仮想デスクトップ · Bada</div><div class="u9-bnote">本物の w9wm / Ubuntu / mlterm ではありません · 概念実装</div>');
  R.appendChild(boot);
  setTimeout(function () {
    boot.classList.add("gone");
    var first = newMlterm({ x: 80, y: 40, w: 520, h: 320 }); var out = first.body.querySelector(".u9-out");
    function w(s) { if (out) { out.textContent += s + "\n"; out.scrollTop = out.scrollHeight; } }
    w("— boot —"); runBada(CFG.bada, bootHooks(), w);
    setTimeout(function () { boot.remove(); }, 600);
  }, 1200);
}

var U9_CSS = [
  "*{box-sizing:border-box}html,body,#os{height:100%;margin:0}",
  "body{font:14px/1.5 -apple-system,'Ubuntu','Segoe UI','Hiragino Kaku Gothic ProN','Noto Sans JP',system-ui,sans-serif;overflow:hidden;--acc:#e95420}",
  "body[data-theme=dark]{--fg:#f2eef4;--mut:#b7a9c0;--win:#241b2a;--head:#3a2f42;--line:#4a3d53;--inp:rgba(0,0,0,.32)}",
  "body[data-theme=light]{--fg:#23101f;--mut:#6a5a66;--win:#faf7fb;--head:#efe7f0;--line:#d9cfdd;--inp:#fff}",
  "#os{position:relative;color:var(--fg);display:flex;flex-direction:column;background:#140f18}",
  /* w9wm ボタンバー */
  ".u9-bar{height:30px;flex:0 0 30px;display:flex;align-items:center;gap:8px;padding:0 8px;background:#0c0810;border-bottom:1px solid #3a2f42;font-size:12.5px;z-index:500}",
  ".u9-brand{color:#cbb8d6}.u9-brand b{color:var(--acc)}.u9-menubtn{background:var(--acc);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font:inherit}",
  ".u9-vl{color:#8a7c94;margin-left:6px}.u9-vds{display:flex;gap:4px}.u9-vd{width:26px;height:22px;background:#2a2033;color:#e7dcee;border:1px solid #4a3d53;border-radius:5px;cursor:pointer;font:12px inherit}.u9-vd.on{background:var(--acc);color:#fff;border-color:var(--acc)}",
  ".u9-clk{margin-left:auto;color:#cbb8d6;font-variant-numeric:tabular-nums}",
  ".u9-desk{position:relative;flex:1;overflow:hidden;touch-action:none}",
  ".u9-desk[data-wall=aubergine]{background:radial-gradient(900px 480px at 70% 10%,#5e2750,#2c1a2e 55%,#140f18)}",
  ".u9-desk[data-wall=warm]{background:radial-gradient(900px 500px at 30% 8%,#e95420,#7a2a1e 50%,#1a0e0a)}",
  ".u9-desk[data-wall=plain]{background:#1a1420}",
  ".u9-desk.sweep{cursor:crosshair}.u9-wall{position:absolute;inset:0;pointer-events:none;background:radial-gradient(560px 220px at 80% 112%,rgba(233,84,32,.18),transparent)}",
  /* ウィンドウ (9wm: 細い枠・current だけ太い) */
  /* 純 w9wm: 細い枠・飾りなし。current だけ実線で太い枠、他は細い灰色。タイトルバーに閉じるボタンは無い */
  ".u9-win{position:absolute;min-width:200px;min-height:140px;background:var(--win);border:1px solid #6b5a73;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.4)}",
  ".u9-win.cur{border:2px solid var(--fg);box-shadow:0 12px 36px rgba(0,0,0,.6)}",
  ".u9-head{display:flex;align-items:center;gap:7px;padding:2px 7px;height:20px;background:#1b1420;cursor:move;touch-action:none;user-select:none;border-bottom:1px solid #3a2f42;font-size:11.5px}",
  ".u9-win.cur .u9-head{background:#2a2033}",
  ".u9-handle{display:inline-block;width:10px;height:10px;border:1px solid #6b5a73;flex:0 0 auto}.u9-win.cur .u9-handle{background:var(--fg);border-color:var(--fg)}",
  ".u9-wt{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".u9-body{flex:1;overflow:auto;padding:10px;background:var(--win)}",
  ".u9-grip{position:absolute;right:0;bottom:0;width:15px;height:15px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,var(--line) 50%)}",
  ".u9-mut{color:var(--mut);font-size:12.5px}.u9-mono{font-family:ui-monospace,Menlo,Consolas,monospace}.u9-row{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}.u9-c{justify-content:center}",
  ".u9-pri{background:var(--acc);color:#fff;border:none;border-radius:7px;padding:7px 12px;cursor:pointer}.u9-body button{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:7px;padding:6px 10px;cursor:pointer;font:inherit}.u9-body button.u9-pri{background:var(--acc);border:none;color:#fff}",
  ".u9-body input,.u9-body select,.u9-body textarea{background:var(--inp);color:var(--fg);border:1px solid var(--line);border-radius:7px;padding:7px 9px;font:inherit}",
  ".u9-term{display:flex;flex-direction:column;height:100%}.u9-out{flex:1;margin:0;overflow:auto;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;white-space:pre-wrap;background:#160f1c;border-radius:6px;padding:8px;color:#f0e8f4}",
  ".u9-trow{display:flex;gap:6px;align-items:center;margin-top:6px}.u9-ps{font-family:ui-monospace,monospace;color:var(--acc);font-size:12px;white-space:pre}.u9-trow input{flex:1;font-family:ui-monospace,monospace}.u9-enc,.u9-sh{flex:0 0 auto}",
  ".u9-tbar{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--mut);margin-bottom:4px;flex-wrap:wrap}.u9-tbar select{padding:2px 4px;font-size:11px}",
  ".u9-vim{display:flex;flex-direction:column;height:100%}.u9-vtop{font-size:11px;color:var(--mut);margin-bottom:4px}",
  ".u9-vbuf{flex:1;margin:0;overflow:auto;outline:none;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.45;white-space:pre-wrap;background:#0f0a14;border:1px solid #3a2f42;border-radius:4px;padding:6px 8px;color:#e9e0ef}",
  ".u9-vln{color:#6b5a73;user-select:none}.u9-vcur{background:var(--acc);color:#fff;border-radius:1px}",
  ".u9-vstat{font-family:ui-monospace,monospace;font-size:12px;color:#f4c9b9;background:#1b1420;padding:3px 8px;margin-top:4px;border-radius:3px;min-height:20px}",
  ".u9-file{display:flex;justify-content:space-between;align-items:center;padding:7px 9px;border:1px solid var(--line);border-radius:8px;margin:5px 0}.u9-file button{margin-left:5px;padding:4px 8px}",
  ".u9-pad{width:100%;height:calc(100% - 44px);resize:none;font:inherit}",
  ".u9-disp{width:100%;text-align:right;font-size:25px;padding:9px;font-variant-numeric:tabular-nums}.u9-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}.u9-keys button{padding:13px 0;font-size:16px}.u9-keys .u9-eq{background:var(--acc);color:#fff;border:none}",
  ".u9-imgwrap{text-align:center}.u9-meters{display:flex;flex-direction:column;gap:8px}.u9-meter{display:grid;grid-template-columns:150px 1fr 44px;gap:8px;align-items:center;font-size:12.5px}.u9-mbar{height:12px;background:var(--inp);border:1px solid var(--line);border-radius:7px;overflow:hidden}.u9-mbar>div{height:100%;background:var(--acc);transition:width .9s}",
  ".u9-proc .u9-prow,.u9-world .u9-prow{display:flex;justify-content:space-between;padding:5px 2px;border-bottom:1px solid var(--line);font-size:12.5px}",
  ".u9-store{display:flex;flex-direction:column;gap:7px}.u9-sitem{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid var(--line);border-radius:10px}.u9-sic{font-size:23px}.u9-sname{flex:1;font-size:13px}",
  ".u9-set{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:9px 0}.u9-url{flex:1;font-family:ui-monospace,monospace}.u9-page{margin-top:8px}.u9-page ul{padding-left:18px}.u9-page li{margin:3px 0;color:var(--mut)}",
  ".u9-clockbig{font-size:44px;font-weight:300;text-align:center;font-variant-numeric:tabular-nums;margin:10px 0}",
  ".u9-camh{text-align:center;font-weight:600;margin-bottom:6px}.u9-cagrid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.u9-cah{font-size:11px;color:var(--mut);padding:3px 0}.u9-caday{padding:6px 0;border-radius:7px;font-size:13px}.u9-today{background:var(--acc);color:#fff}",
  /* ルートメニュー (9wm 風) */
  ".u9-menu{position:absolute;z-index:9000;min-width:210px;max-height:88%;overflow:auto;background:#160f1c;border:1px solid var(--acc);box-shadow:0 12px 30px rgba(0,0,0,.6)}",
  ".u9-menu .u9-mh{font-size:10px;color:#8a7c94;padding:4px 10px;border-bottom:1px solid var(--line)}.u9-menu .u9-msep{font-size:10px;color:#8a7c94;padding:6px 10px 2px;border-top:1px solid var(--line);margin-top:4px}",
  ".u9-menu button{display:block;width:100%;text-align:left;background:none;border:none;color:var(--fg);padding:7px 12px;cursor:pointer;font:13px/1 inherit}.u9-menu button:hover{background:var(--acc);color:#fff}",
  ".u9-rubber{position:absolute;z-index:8000;border:1.5px dashed #f4c9b9;background:rgba(233,84,32,.14);pointer-events:none}",
  ".u9-status{position:absolute;left:0;bottom:0;background:rgba(12,8,16,.92);color:#f4c9b9;font-size:12px;padding:4px 10px;border-top:1px solid var(--line);border-right:1px solid var(--line);border-radius:0 8px 0 0;max-width:72%;pointer-events:none}.u9-status:empty{display:none}",
  ".u9-boot{position:absolute;inset:0;z-index:9999;background:#22101c;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:opacity .5s}.u9-boot.gone{opacity:0;pointer-events:none}.u9-boot[hidden]{display:none}",
  ".u9-blogo{font-size:58px;color:var(--acc)}.u9-bname{font-size:24px;font-weight:300;letter-spacing:.08em}.u9-bsub{color:#c7a9bd;font-size:13px}.u9-bnote{color:#8a6a7c;font-size:11px;margin-top:6px}",
  "@media(max-width:720px){.u9-win{min-width:180px}.u9-clk{display:none}}"
].join("\n");

function generateUbuntu9wm(spec) {
  spec = spec || {};
  var accent = (spec.theme && spec.theme.accent) || "#e95420";
  var vdesks = spec.vdesks || 4;
  var bada = ubuntu9wmBadaSource(spec);
  var CFG = { accent: accent, vdesks: vdesks, bada: bada, apps: U9_APPS };
  var js = '"use strict";\n(' + U9RT.toString() + ')(' + scriptJSON(CFG) + ');';
  var html = "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"UTF-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n" +
    "<meta name=\"generator\" content=\"BadaGPT Telegraph — BadaOS Ubuntu x w9wm\">\n" +
    "<title>BadaOS — Ubuntu のアプリ一式を w9wm で (Bada)</title>\n<style>\n" + U9_CSS + "\n</style>\n</head>\n" +
    "<body data-theme=\"dark\">\n<div id=\"os\"></div>\n<script>\n" + js + "\n<\/script>\n</body>\n</html>\n";
  return { html: html, bada: bada, slug: "badaos-ubuntu-w9wm", title: "BadaOS Ubuntu × w9wm" };
}

function verifyUbuntu9wm(html, bada) {
  var checks = [];
  function add(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  add("HTML 文書の骨格", /^<!DOCTYPE html>/i.test(html.trim()) && /<\/html>\s*$/i.test(html.trim()), "DOCTYPE と </html>");
  var scripts = extractScripts(html), syntaxErr = "";
  scripts.forEach(function (s) { try { new Function(s); } catch (e) { syntaxErr = syntaxErr || e.message; } }); // eslint-disable-line no-new-func
  add("JavaScript 構文", scripts.length > 0 && !syntaxErr, syntaxErr || scripts.length + " 個のスクリプト");
  var ext = html.match(/\b(?:src|href)\s*=\s*["']https?:\/\/[^"']+/gi) || [];
  add("オフライン動作 (外部読み込みなし)", ext.length === 0, ext.length ? ext[0] : "外部 URL 0 件");
  add("w9wm の操作 (ルートメニュー・掃いて作成・current・ボタンバー)", /u9-menu/.test(html) && /sweepNew/.test(html) && /u9-rubber/.test(html) && /\.cur\b/.test(html) && /data-vd/.test(html) && /u9-vds/.test(html), "root menu / sweep / current / virtual-desktop bar");
  add("mlterm (多言語端末)", /mlterm/.test(html) && /多言語端末/.test(html) && /Mlterm::open/.test(bada), "mlterm + encodings");
  add("mlterm のシェル (tcsh / zsh / bash)", /SHELLS/.test(html) && /tcsh/.test(html) && /zsh/.test(html) && /bash/.test(html) && /Shell::available/.test(bada), "tcsh / zsh / bash + command-not-found");
  add("vim がシェルから起動できる", /function openVim/.test(html) && /u9-vim/.test(html) && /-- 挿入 \(INSERT\) --/.test(html) && /Edit::vim/.test(bada), "vim <file>: i/Esc/:w/:q/hjkl");
  add("純 w9wm: 閉じるボタンなし・current だけ実線枠", html.indexOf("u9-x") < 0 && /u9-handle/.test(html) && /\.u9-win\.cur\{border:2px solid/.test(html), "タイトルバーに ✕ なし、Delete はメニュー");
  var ids = ["files", "editor", "calc", "image", "monitor", "software", "settings", "web", "clocks", "calendar"];
  var missing = ids.filter(function (i) { return html.indexOf('"' + i + '"') < 0; });
  add("Ubuntu 標準アプリ一式 (メニューから起動)", !missing.length, missing.length ? "不足: " + missing.join(",") : ids.length + " アプリ + mlterm/端末");
  var ran = false, cmds = [], err = "";
  try { var bi = new BadaInterp(function (ns, cmd) { cmds.push(ns + "::" + cmd); }); bi.run(bada); ran = true; } catch (e) { err = e.message; }
  add("Bada ソースが BadaInterp で実行できる", ran, err || cmds.length + " コマンド");
  add("w9wm / アプリの命令", cmds.indexOf("Rio::start") >= 0 && cmds.indexOf("W9wm::buttons") >= 0 && cmds.indexOf("Mlterm::open") >= 0 && cmds.filter(function (c) { return c.indexOf("Menu::app") === 0; }).length >= 6, "Rio::start / W9wm::buttons / Mlterm::open / Menu::app");
  add("製品向けサイズ", html.length < 2000000, Math.round(utf8(html).length / 1024) + " KB");
  return { ok: checks.every(function (c) { return c.ok; }), checks: checks };
}
