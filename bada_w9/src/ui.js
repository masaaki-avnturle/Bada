/* ============================================================================
 * ui.js — Bada w9 の画面。
 *
 *   w9Wm    画面全体を占める w9wm 方式のウィンドウマネージャ (指でも使える)
 *   w9Term  mlterm 風の端末。中で bash 互換シェル (shell.js) が動く
 *   w9Boot  起動: 端末を開き、bash を走らせる
 *
 * w9wm 方式: 窓に題名の帯は無く、タスクバーも無い。使っている窓だけが太枠。
 * 操作は背景のメニューから ── New / Reshape / Move / Delete / Hide、隠した窓、
 * 仮想画面 一〜四。メニューは 右クリック / 背景の長押し / 右下の ≡ で開く
 * (≡ は、窓が画面を覆って背景に触れないときのためのタブレット向けの入口)。
 * ==========================================================================*/

/* ── ANSI 色つき文字列 → DOM ───────────────────────────────── */
function w9Ansi(parent, text, st){
  var re = /\u001b\[([0-9;]*)m/g, last = 0, m;
  function put(s){
    if (!s) return;
    if (!st.cls){ parent.appendChild(document.createTextNode(s)); return; }
    var sp = document.createElement("span"); sp.className = st.cls; sp.textContent = s; parent.appendChild(sp);
  }
  while ((m = re.exec(text))){
    put(text.slice(last, m.index)); last = re.lastIndex;
    (m[1] || "0").split(";").forEach(function(c){
      var n = parseInt(c || "0", 10);
      if (n === 0) st.cls = "";
      else if (n === 1 || n === 2 || (n >= 30 && n <= 37)) st.cls = (st.cls.replace(new RegExp(n < 30 ? "\\ba" + n + "\\b" : "\\ba3\\d\\b", "g"), "") + " a" + n).trim();
    });
  }
  put(text.slice(last));
}

/* ── 端末 (mlterm 風) ─────────────────────────────────────── */
function w9Term(){
  var el = document.createElement("div"); el.className = "t";
  el.innerHTML =
    '<div class="t-scr"><div class="t-out"></div><form class="t-line"><span class="t-pr"></span>' +
    '<input class="t-in" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="端末の入力"></form></div>' +
    '<div class="t-keys"><button type="button" data-k="Tab">Tab</button><button type="button" data-k="Up">↑</button><button type="button" data-k="Down">↓</button>' +
    '<button type="button" data-k="C">Ctrl-C</button><button type="button" data-k="D">Ctrl-D</button><button type="button" data-k="L">Ctrl-L</button></div>' +
    '<div class="t-ed"><textarea class="t-ta" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="編集"></textarea>' +
    '<form class="t-st"><span class="t-name"></span><input class="t-cmd" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder=":w  :q  :wq  :q!" aria-label="vim の命令">' +
    '<button type="button" data-c=":w">:w</button><button type="button" data-c=":wq">:wq</button><button type="button" data-c=":q!">:q!</button><span class="t-msg"></span></form></div>';
  var scr = el.querySelector(".t-scr"), out = el.querySelector(".t-out"), form = el.querySelector(".t-line"), pr = el.querySelector(".t-pr"), inp = el.querySelector(".t-in");
  var ed = el.querySelector(".t-ed"), ta = el.querySelector(".t-ta"), cmd = el.querySelector(".t-cmd"), stForm = el.querySelector(".t-st"), msg = el.querySelector(".t-msg"), nameEl = el.querySelector(".t-name");
  var ansi = { cls: "" }, pending = null, hidx = 0, draft = "", editing = null;
  form.style.visibility = "hidden";
  function bottom(){ scr.scrollTop = scr.scrollHeight; }
  function print(text){
    w9Ansi(out, String(text), ansi);
    while (out.childNodes.length > 4000) out.removeChild(out.firstChild);
    bottom();
  }
  function settle(fn, val, echo){
    var p = pending; if (!p) return;
    pending = null; form.style.visibility = "hidden";
    if (echo !== false){ var st = { cls: "" }; w9Ansi(out, p.prompt, st); out.appendChild(document.createTextNode(inp.value + (echo || "") + "\n")); }
    inp.value = ""; bottom();
    p[fn](val);
  }
  var io = {
    print: print,
    clear: function(){ out.textContent = ""; ansi.cls = ""; },
    readLine: function(prompt, opt){
      return new Promise(function(ok, ng){
        pending = { ok: ok, ng: ng, prompt: prompt || "", opt: opt || {} };
        hidx = (pending.opt.history || []).length; draft = "";
        pr.textContent = ""; w9Ansi(pr, pending.prompt, { cls: "" });
        form.style.visibility = ""; bottom();
        if (term.active) focus();
      });
    },
    edit: function(name, text, save){
      return new Promise(function(done){
        editing = { save: save, clean: text, done: done };
        nameEl.textContent = "\"" + name + "\""; msg.textContent = "-- 挿入 --  Esc で命令行へ"; ta.value = text; cmd.value = "";
        el.classList.add("editing"); ta.focus(); ta.setSelectionRange(0, 0); ta.scrollTop = 0;
      });
    }
  };
  function focus(){ if (editing) ta.focus({ preventScroll: true }); else inp.focus({ preventScroll: true }); }
  function key(k){
    if (!pending) return;
    var h = pending.opt.history || [];
    if (k === "Up"){ if (hidx > 0){ if (hidx === h.length) draft = inp.value; inp.value = h[--hidx]; } }
    else if (k === "Down"){ if (hidx < h.length){ hidx++; inp.value = hidx === h.length ? draft : h[hidx]; } }
    else if (k === "Tab"){
      if (!pending.opt.complete) return;
      var r = pending.opt.complete(inp.value);
      if (r.list.length){ var st = { cls: "" }; w9Ansi(out, pending.prompt, st); out.appendChild(document.createTextNode(inp.value + "\n" + r.list.join("  ") + "\n")); bottom(); }
      inp.value = r.line;
    }
    else if (k === "C") settle("ng", { interrupt: true }, "");
    else if (k === "D"){ if (inp.value === "") settle("ok", null, false); }
    else if (k === "L") io.clear();
  }
  form.addEventListener("submit", function(e){ e.preventDefault(); if (pending) settle("ok", inp.value); });
  inp.addEventListener("keydown", function(e){
    if (e.isComposing || e.keyCode === 229) return;
    var k = e.key === "ArrowUp" ? "Up" : e.key === "ArrowDown" ? "Down" : e.key === "Tab" ? "Tab" : e.ctrlKey && /^[cdl]$/i.test(e.key) ? e.key.toUpperCase() : null;
    if (k){ e.preventDefault(); key(k); }
  });
  el.querySelector(".t-keys").addEventListener("click", function(e){ var b = e.target.closest("button"); if (b){ key(b.getAttribute("data-k")); focus(); } });
  /* 画面のどこを触っても入力へ (文字を選んでいるときは邪魔しない) */
  scr.addEventListener("click", function(){ var s = window.getSelection && window.getSelection(); if (!s || s.isCollapsed) focus(); });

  /* vim: 本文は textarea、命令は下の行 (:w :q :wq :x :q!) */
  function edCmd(c){
    c = c.trim().replace(/^:/, "");
    if (!editing || !c) return;
    function write(){ try { editing.save(ta.value); editing.clean = ta.value; msg.textContent = "書き込みました (" + ta.value.split("\n").length + " 行)"; return true; } catch (e){ msg.textContent = "書けません: " + e.message; return false; } }
    function quit(){ var d = editing.done; editing = null; el.classList.remove("editing"); d(); focus(); }
    if (c === "w") write();
    else if (c === "wq" || c === "x"){ if (write()) quit(); }
    else if (c === "q"){ if (ta.value !== editing.clean) msg.textContent = "保存していません (:w で保存、:q! で破棄)"; else quit(); }
    else if (c === "q!") quit();
    else msg.textContent = "使える命令: :w  :q  :wq  :x  :q!";
    cmd.value = "";
  }
  stForm.addEventListener("submit", function(e){ e.preventDefault(); edCmd(cmd.value); });
  stForm.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) edCmd(b.getAttribute("data-c")); });
  ta.addEventListener("keydown", function(e){
    if (e.key === "Escape"){ e.preventDefault(); cmd.value = ":"; cmd.focus(); }
    else if (e.key === "Tab" && !e.isComposing){ e.preventDefault(); var s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); }
  });
  cmd.addEventListener("keydown", function(e){ if (e.key === "Escape"){ e.preventDefault(); cmd.value = ""; ta.focus(); } });

  var term = { el: el, io: io, focus: focus, active: false, type: function(s){ inp.value = s; } };
  return term;
}

/* ── w9wm 方式のウィンドウマネージャ ─────────────────────── */
function w9Wm(root, opts){
  var desk = root.querySelector(".w9-desk"), menu = root.querySelector(".w9-menu"), ov = root.querySelector(".w9-ov"), hint = root.querySelector(".w9-hint"), rub = root.querySelector(".w9-rub"), mb = root.querySelector(".w9-mb");
  var wins = [], z = 10, screen = 0, top = null, pending = null, seq = 0;
  var SCREENS = ["一", "二", "三", "四"];
  function size(){ return { w: root.clientWidth, h: root.clientHeight }; }
  function shown(w){ return !w.hidden && w.screen === screen; }
  /* 置いた位置 r は覚えたまま、画面 (回転やキーボードで縮む) に収まるように表示する */
  function layout(){
    var s = size();
    wins.forEach(function(w){
      var ww = Math.min(w.r.w, s.w), hh = Math.min(w.r.h, s.h), x = Math.max(0, Math.min(w.r.x, s.w - ww)), y = Math.max(0, Math.min(w.r.y, s.h - hh));
      w.el.style.left = x + "px"; w.el.style.top = y + "px"; w.el.style.width = ww + "px"; w.el.style.height = hh + "px";
      w.el.style.display = shown(w) ? "" : "none";
      w.el.classList.toggle("top", w === top);
    });
    desk.classList.toggle("empty", !wins.some(shown));
  }
  function focus(w){
    if (!w || !shown(w)){ top = null; layout(); return; }
    if (top && top !== w && top.onBlur) top.onBlur();
    top = w; w.el.style.zIndex = ++z; layout();
    if (w.onFocus) w.onFocus();
  }
  function topShown(){ return wins.filter(shown).sort(function(a, b){ return b.el.style.zIndex - a.el.style.zIndex; })[0] || null; }
  function open(o){
    var el = document.createElement("div"); el.className = "w9-win"; el.appendChild(o.body);
    var w = { id: ++seq, el: el, title: o.title || "窓", screen: screen, hidden: false, r: o.rect || defRect(null), onClose: o.onClose, onFocus: o.onFocus, onBlur: o.onBlur };
    el.addEventListener("pointerdown", function(){ if (top !== w) focus(w); }, true);
    root.insertBefore(el, ov); wins.push(w); focus(w);
    return w;
  }
  function close(w){
    var i = wins.indexOf(w); if (i < 0) return;
    wins.splice(i, 1); if (w.el.parentNode) w.el.parentNode.removeChild(w.el);
    if (w.onClose) w.onClose();
    if (top === w){ top = null; focus(topShown()); } else layout();
  }
  function defRect(at){
    var s = size(), ww = Math.min(720, s.w - 16), hh = Math.min(440, s.h - 16), n = wins.filter(shown).length;
    var x = at ? at.x - 40 : 16 + (n * 28) % Math.max(1, s.w - ww - 16), y = at ? at.y - 20 : 16 + (n * 28) % Math.max(1, s.h - hh - 16);
    return { x: Math.max(0, Math.min(x, s.w - ww)), y: Math.max(0, Math.min(y, s.h - hh)), w: ww, h: hh };
  }
  function pt(e){ var r = root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function hit(p){
    return wins.filter(shown).filter(function(w){ var r = w.el.getBoundingClientRect(), o = root.getBoundingClientRect(); return p.x >= r.left - o.left && p.x <= r.right - o.left && p.y >= r.top - o.top && p.y <= r.bottom - o.top; })
      .sort(function(a, b){ return b.el.style.zIndex - a.el.style.zIndex; })[0] || null;
  }

  /* ── メニュー ── */
  function closeMenu(){ menu.classList.remove("open"); }
  function openMenu(at){
    setPending(null);
    menu.textContent = "";
    function item(label, fn, cls){ var b = document.createElement("button"); b.type = "button"; b.textContent = label; if (cls) b.className = cls; b.addEventListener("click", function(){ closeMenu(); fn(); }); menu.appendChild(b); }
    function rule(){ menu.appendChild(document.createElement("hr")); }
    item("New", function(){ setPending({ mode: "sweep", hint: "New — 画面をなぞって大きさを決める (タップなら既定の大きさ)", done: function(r, p){ opts.onNew(r || defRect(p)); } }); });
    item("Reshape", function(){ pick("Reshape — 大きさを変える窓を選ぶ", function(w){ focus(w); setPending({ mode: "sweep", hint: "Reshape — 画面をなぞって新しい大きさを決める", done: function(r){ if (r){ w.r = r; layout(); if (w.onFocus) w.onFocus(); } } }); }); });
    item("Move", function(){ setPending({ mode: "move", hint: "Move — 窓をつかんで動かす" }); });
    item("Delete", function(){ pick("Delete — 閉じる窓を選ぶ", close); });
    item("Hide", function(){ pick("Hide — 隠す窓を選ぶ", function(w){ w.hidden = true; if (top === w) top = null; focus(topShown()); layout(); }); });
    if (opts.onPost) item("投稿 (参考文献→会議→アプリ)", function(){ opts.onPost(); });
    var hid = wins.filter(function(w){ return w.hidden; });
    if (hid.length){ rule(); hid.forEach(function(w){ item(w.title, function(){ w.hidden = false; w.screen = screen; focus(w); }, "hid"); }); }
    rule();
    var row = document.createElement("div"); row.className = "scr";
    SCREENS.forEach(function(name, i){ var b = document.createElement("button"); b.type = "button"; b.textContent = name; b.title = "仮想画面 " + name; if (i === screen) b.className = "on"; b.addEventListener("click", function(){ closeMenu(); screen = i; top = null; focus(topShown()); layout(); }); row.appendChild(b); });
    menu.appendChild(row);
    menu.classList.add("open");
    var s = size(), mw = menu.offsetWidth, mh = menu.offsetHeight;
    menu.style.left = Math.max(4, Math.min(at.x, s.w - mw - 4)) + "px"; menu.style.top = Math.max(4, Math.min(at.y, s.h - mh - 4)) + "px";
  }
  function pick(text, fn){
    var vis = wins.filter(shown);
    if (!vis.length) return;
    setPending({ mode: "pick", hint: text, done: fn });
  }
  function setPending(p){
    pending = p; rub.style.display = "none";
    ov.classList.toggle("on", !!p); hint.textContent = p ? p.hint + "  ·  何も無い所をタップ / Esc で取り消し" : "";
  }

  /* ── 取り込み中 (なぞる / 選ぶ / 動かす) の指の動き ── */
  var drag = null;
  ov.addEventListener("pointerdown", function(e){
    if (!pending) return;
    e.preventDefault(); try { ov.setPointerCapture(e.pointerId); } catch (x){}
    var p = pt(e);
    if (pending.mode === "pick"){ var w = hit(p), fn = pending.done; setPending(null); if (w) fn(w); return; }
    if (pending.mode === "move"){ var m = hit(p); if (!m){ setPending(null); return; } focus(m); var b = m.el.getBoundingClientRect(), o = root.getBoundingClientRect(); m.r.x = b.left - o.left; m.r.y = b.top - o.top; drag = { win: m, dx: p.x - m.r.x, dy: p.y - m.r.y }; return; }
    drag = { from: p, to: p };
  });
  ov.addEventListener("pointermove", function(e){
    if (!drag) return;
    var p = pt(e), s = size();
    if (drag.win){ drag.win.r.x = Math.max(0, Math.min(p.x - drag.dx, s.w - 40)); drag.win.r.y = Math.max(0, Math.min(p.y - drag.dy, s.h - 40)); layout(); return; }
    drag.to = p;
    var x = Math.min(drag.from.x, p.x), y = Math.min(drag.from.y, p.y);
    rub.style.display = "block"; rub.style.left = x + "px"; rub.style.top = y + "px"; rub.style.width = Math.abs(p.x - drag.from.x) + "px"; rub.style.height = Math.abs(p.y - drag.from.y) + "px";
  });
  function up(){
    if (!drag) return;
    var d = drag; drag = null;
    if (d.win){ setPending(null); return; }
    var x = Math.min(d.from.x, d.to.x), y = Math.min(d.from.y, d.to.y), w = Math.abs(d.to.x - d.from.x), h = Math.abs(d.to.y - d.from.y), fn = pending && pending.done;
    setPending(null);
    if (fn) fn(w >= 60 && h >= 60 ? { x: x, y: y, w: Math.max(w, 200), h: Math.max(h, 120) } : null, d.from);
  }
  ov.addEventListener("pointerup", up);
  ov.addEventListener("pointercancel", function(){ drag = null; setPending(null); });

  /* ── メニューを開く三つの入口 ── */
  desk.addEventListener("contextmenu", function(e){ e.preventDefault(); openMenu(pt(e)); });
  var lp = null;
  desk.addEventListener("pointerdown", function(e){
    closeMenu();
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var p = pt(e); lp = { p: p, t: setTimeout(function(){ lp = null; openMenu(p); }, 480) };
  });
  function lpStop(e){ if (!lp) return; if (e && e.type === "pointermove"){ var p = pt(e); if (Math.abs(p.x - lp.p.x) + Math.abs(p.y - lp.p.y) < 12) return; } clearTimeout(lp.t); lp = null; }
  ["pointermove", "pointerup", "pointercancel", "pointerleave"].forEach(function(n){ desk.addEventListener(n, lpStop); });
  mb.addEventListener("click", function(){ if (menu.classList.contains("open")){ closeMenu(); return; } var r = mb.getBoundingClientRect(), o = root.getBoundingClientRect(); openMenu({ x: r.left - o.left - 150, y: r.top - o.top - 320 }); });
  document.addEventListener("pointerdown", function(e){ if (!e.target.closest(".w9-menu") && !e.target.closest(".w9-mb")) closeMenu(); }, true);
  document.addEventListener("keydown", function(e){ if (e.key === "Escape"){ if (pending){ setPending(null); drag = null; } closeMenu(); } });
  /* iframe の窓は中を触っても親に届かないので、フォーカスの移動で前面に出す */
  window.addEventListener("blur", function(){ setTimeout(function(){ var a = document.activeElement; if (a && a.tagName === "IFRAME"){ var w = wins.filter(function(x){ return x.el.contains(a); })[0]; if (w && top !== w) focus(w); } }, 0); });
  window.addEventListener("resize", layout);

  return { open: open, close: close, focus: focus, layout: layout, size: size, wins: function(){ return wins.slice(); }, menu: openMenu, screen: function(){ return screen; }, top: function(){ return top; } };
}

/* ── 起動 ───────────────────────────────────────────────── */
function w9Boot(root, cfg){
  var store = null;
  try { store = window.localStorage; store.getItem("w9.vfs"); } catch (e){ store = null; }
  /* AI が書いたアプリを、見えない砂場の枠で実際に読み込み、起きた誤りを集める (操作はしない) */
  if (!cfg.engines.tryRun) cfg.engines.tryRun = function(html){
    return new Promise(function(done){
      var id = "t" + Math.random().toString(36).slice(2), errs = [], f = document.createElement("iframe"), fin = false, timer;
      var probe = "<script>(function(){var I=\"" + id + "\";function s(m){try{parent.postMessage({w9try:I,m:String(m).slice(0,300)},\"*\")}catch(e){}}window.addEventListener(\"error\",function(e){s(e.message+(e.lineno?\" (\"+e.lineno+\" 行目)\":\"\"))});window.addEventListener(\"unhandledrejection\",function(e){s(\"Promise: \"+(e.reason&&e.reason.message||e.reason))});window.addEventListener(\"load\",function(){setTimeout(function(){var b=document.body;s(\"\\u0000done:\"+(b?b.innerText.trim().length+b.querySelectorAll(\"button,input,select,textarea,canvas,svg,a\").length:0))},500)})})()<\/script>";
      function end(o){ if (fin) return; fin = true; clearTimeout(timer); window.removeEventListener("message", on); if (f.parentNode) f.parentNode.removeChild(f); done(o); }
      function on(e){ var d = e.data; if (!d || d.w9try !== id) return; if (String(d.m).indexOf("\u0000done:") === 0) end({ errors: errs, empty: String(d.m).slice(6) === "0", timeout: false }); else if (errs.length < 8 && errs.indexOf(d.m) < 0) errs.push(d.m); }
      window.addEventListener("message", on); timer = setTimeout(function(){ end({ errors: errs, empty: false, timeout: true }); }, 5000);
      f.setAttribute("sandbox", "allow-scripts"); f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;left:-9999px;top:0;width:360px;height:640px;visibility:hidden";
      f.srcdoc = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function(m){ return m + probe; }) : probe + html; document.body.appendChild(f);
    });
  };
  var fs = w9Vfs(store, cfg.seed), programs = w9Programs(cfg.engines), termN = 0;
  /* キーボードが出ても入力行が隠れないよう、見えている高さに合わせる */
  var vv = window.visualViewport;
  function fit(){ root.style.height = (vv ? vv.height : window.innerHeight) + "px"; window.scrollTo(0, 0); wm.layout(); }
  var wm = w9Wm(root, { onNew: function(r){ openTerm(null, r); }, onPost: function(){ openPost(); } });
  if (vv) vv.addEventListener("resize", fit);
  window.addEventListener("resize", fit);

  function openTerm(cmd, rect, banner){
    var term = w9Term(), n = ++termN, win;
    term.io.open = function(kind, arg){ if (kind === "mlterm") openTerm(arg || null, null); else if (kind === "studio") openStudio(); else if (kind === "view") openView(arg); else if (kind === "post") openPost(); };
    term.io.download = function(name, bytes, type){
      try { var a = document.createElement("a"), url = URL.createObjectURL(new Blob([bytes], { type: type || "application/octet-stream" })); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 60000); return true; }
      catch (e){ return false; }
    };
    var sh = w9Shell(term.io, fs, programs);
    win = wm.open({ title: "mlterm " + n + (cmd ? " — " + cmd : " — bash"), body: term.el, rect: rect || null,
      onFocus: function(){ term.active = true; term.focus(); }, onBlur: function(){ term.active = false; } });
    (async function(){
      if (banner) term.io.print(banner);
      if (cmd){ term.io.print(sh.prompt() + cmd + "\n"); sh.history.push(cmd); await sh.run(cmd); }
      if (!sh.exited) await sh.loop();
      wm.close(win);
    })().catch(function(e){ term.io.print("\u001b[31m端末が止まりました: " + (e && e.message ? e.message : e) + "\u001b[0m\n"); });
    return { term: term, sh: sh, win: win };
  }
  /* 作ったアプリや論文を窓で開く */
  function openView(o){
    var url = URL.createObjectURL(new Blob([o.html], { type: "text/html" })), f = document.createElement("iframe");
    f.className = "w9-frame"; f.title = o.title;
    /* 外部の AI が書いたアプリは、砂場の中で開く (この画面の保存領域や API キーに触れさせない)。そのため、窓の中では保存が効かない */
    if (/<meta name="generator" content="bada-w9-ai">/.test(o.html)){ f.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-downloads"); f.srcdoc = o.html; }
    else { f.allow = "microphone"; f.src = url; } /* 交信の「マイクで聞く」のため */
    /* Android の APK では、窓の中のアプリがマイクの許可を求められるように cordova.js を読んでおく */
    if (!window.cordova && !openView.cdv && /Android/.test(navigator.userAgent) && location.protocol === "https:" && location.hostname === "localhost"){ openView.cdv = 1; var cs = document.createElement("script"); cs.src = "cordova.js"; cs.onerror = function(){}; document.head.appendChild(cs); }
    var s = wm.size(), w = Math.min(760, s.w - 16), h = Math.min(s.h - 70, 760);
    return wm.open({ title: o.title, body: f, rect: { x: Math.max(8, s.w - w - 8), y: 8, w: w, h: h }, onClose: function(){ URL.revokeObjectURL(url); } });
  }
  /* 投稿の窓: PDF・レポート・ソースコードを参考文献の棚に保存し、要望を書いて、会議 → アプリ。
   * 資料は棚 (~/bunken) に保存されるだけで、要望の欄には入らない。 */
  var postWin = null;
  function openPost(){
    if (postWin && wm.wins().indexOf(postWin) >= 0){ postWin.hidden = false; wm.focus(postWin); return; }
    function el(tag, attrs, text){ var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (text) e.textContent = text; return e; }
    var lib = w9Bunken(fs), box = el("div", { "class": "w9-post" }), list = el("div", { "class": "w9-post-list", "aria-label": "参考文献の棚" }), note = el("div", { "class": "w9-post-note" });
    var file = el("input", { type: "file", multiple: "", accept: ".pdf,.md,.txt,.tex,.html,.htm,.js,.mjs,.ts,.jsx,.tsx,.py,.c,.h,.cc,.cpp,.hpp,.java,.rb,.go,.rs,.php,.sh,.bada,.kt,.swift,.cs,.sql,.lua,.pl,.r,.scala,.dart,text/*,application/pdf", "aria-label": "参考文献のファイル" });
    var req = el("input", { type: "text", "aria-label": "要望", placeholder: "要望 (例: BMI を計算して体重を記録したい)。空でもよい (参考文献にあるものから作る)" });
    var who = el("select", { "aria-label": "担当" }), go = el("button", { type: "button" }, "会議して作る");
    var aiBox = el("div", { "class": "w9-post-ai" }), aiOn = el("input", { type: "checkbox", "aria-label": "外部の AI に書いてもらう" }), aiKey = el("input", { type: "password", "aria-label": "Anthropic API キー", placeholder: "自分の Anthropic API キー (sk-ant-…)", autocomplete: "off" }), aiKeep = el("input", { type: "checkbox", "aria-label": "API キーをこの端末に覚える" }), aiMeet = el("input", { type: "checkbox", "aria-label": "会議してから作る" }), aiL3 = el("label", { "class": "w9-post-opt" }); aiMeet.checked = true;
    aiL3.appendChild(aiMeet); aiL3.appendChild(el("span", { "class": "w9-post-s" }, "プランナー・企画・予見・エンジニアで会議してから作り、動かして検査し、誤りを直す (送信と利用料が 6〜8 回ぶん。外すと 1 回で書くだけ)"));
    var aiL1 = el("label", { "class": "w9-post-opt" }), aiL2 = el("label", { "class": "w9-post-opt" }), aiMore = el("div", { "class": "w9-post-aimore" });
    aiL1.appendChild(aiOn); aiL1.appendChild(el("span", { "class": "w9-post-t" }, "外部の AI (Claude) に自由に書いてもらう"));
    aiL2.appendChild(aiKeep); aiL2.appendChild(el("span", { "class": "w9-post-s" }, "キーをこの端末に覚える (付けなければ、この画面を閉じるまで)"));
    aiMore.appendChild(el("div", { "class": "w9-post-s" }, "これを選ぶと、要望と、印を付けた参考文献の文字が api.anthropic.com に送られ、キーの持ち主に利用料がかかります。決まった部品に限らず作れますが、できたアプリが要望どおりに動くかは確かめられません。選ばなければ、何も外へ送らず、端末の中の手順 (会議) で作ります。"));
    aiMore.appendChild(aiL3); aiMore.appendChild(aiKey); aiMore.appendChild(aiL2); aiBox.appendChild(aiL1); aiBox.appendChild(aiMore); aiMore.hidden = true;
    if (cfg.engines.ai){ aiKeep.checked = cfg.engines.ai.key.kept(); if (cfg.engines.ai.key.get()) aiKey.placeholder = "入力済み: " + cfg.engines.ai.key.mask() + " (変えるときだけ入れる)"; }
    aiOn.addEventListener("change", function(){ aiMore.hidden = !aiOn.checked; go.textContent = aiOn.checked ? "外部の AI に送って作る" : "会議して作る"; });
    var paste = el("details", { "class": "w9-post-paste" }), pname = el("input", { type: "text", "aria-label": "貼り付ける資料の名前", placeholder: "名前 (例: memo.md、calc.py)" }), pbody = el("textarea", { "aria-label": "貼り付ける資料の本文", placeholder: "文章やソースコードを貼り付けて「棚に保存」を押す" }), psave = el("button", { type: "button" }, "棚に保存");
    [["bada-gpt", "BadaGPT"], ["bada-claude", "BadaClaude"]].forEach(function(x){ who.appendChild(el("option", { value: x[0] }, x[1])); });
    paste.appendChild(el("summary", {}, "ファイルが無いとき: 貼り付けて保存する")); paste.appendChild(pname); paste.appendChild(pbody); paste.appendChild(psave);
    box.appendChild(el("div", { "class": "w9-post-h" }, "参考文献を投稿 → 会議 → アプリ"));
    box.appendChild(el("div", { "class": "w9-post-s" }, "PDF・レポート・論文・ソースコードを選ぶと、参考文献の棚 (~/bunken) に保存されます。保存した資料は会議の手がかりと論文の参考文献になり、要望の欄には入りません。外へは送りません。"));
    box.appendChild(file); box.appendChild(paste); box.appendChild(el("div", { "class": "w9-post-h2" }, "参考文献の棚 (印を付けたものを会議で読む)")); box.appendChild(list);
    box.appendChild(el("div", { "class": "w9-post-h2" }, "要望")); box.appendChild(req); if (cfg.engines.ai) box.appendChild(aiBox);
    var bar = el("div", { "class": "w9-post-bar" }); bar.appendChild(who); bar.appendChild(go); box.appendChild(bar); box.appendChild(note);
    function draw(){
      var l = lib.list(); list.textContent = "";
      if (!l.length){ list.appendChild(el("div", { "class": "w9-post-s" }, "まだありません。上でファイルを選んでください。")); return; }
      l.forEach(function(m){
        var row = el("label", { "class": "w9-post-row" }), cb = el("input", { type: "checkbox", "aria-label": m.title + " を会議で読む" }), rm = el("button", { type: "button", "aria-label": m.title + " を棚から消す" }, "消す");
        cb.checked = !!m.use; cb.addEventListener("change", function(){ lib.setUse(m.id, cb.checked); });
        rm.addEventListener("click", function(e){ e.preventDefault(); lib.remove(m.id); note.textContent = "「" + m.title + "」を棚から消しました。"; draw(); });
        row.appendChild(cb); row.appendChild(el("span", { "class": "w9-post-t" }, "[" + m.id + "] " + m.title));
        row.appendChild(el("span", { "class": "w9-post-s" }, m.name + " ・ " + (m.kind === "pdf" ? "PDF " + (m.pages || 0) + " ページ" : m.kind === "code" ? "ソースコード" : "文書") + " ・ " + m.chars + " 文字" + (m.note ? " ・ " + m.note : ""))); row.appendChild(rm); list.appendChild(row);
      });
    }
    function keep(o){ var m = lib.add(o); draw(); return m; }
    async function take(f){
      if (/\.(docx?|xlsx?|pptx?|odt|zip|png|jpe?g|gif)$/i.test(f.name)) return f.name + " は読めません (PDF・文章・ソースコードを選ぶ)";
      if (/\.pdf$/i.test(f.name) || f.type === "application/pdf"){
        var r; try { r = await w9PdfText(new Uint8Array(await f.arrayBuffer())); } catch (e){ return f.name + ": " + e.message; }
        var none = !r.text.trim(), title = /^\(?(?:anonymous|untitled)\)?$/i.test(r.title) ? "" : r.title;
        var m = keep({ name: f.name, kind: "pdf", pages: r.pages, title: title || (none ? f.name.replace(/\.pdf$/i, "") : ""), text: r.text, note: none ? "文字を取り出せなかった (画像の PDF か、対応表の無い字)" : r.lost ? "読めない字が " + r.lost + " 個あった" : "" });
        return "「" + m.title + "」(PDF " + r.pages + " ページ) を保存しました" + (none ? "。ただし文字を取り出せなかったので、会議の手がかりにはなりません (参考文献には載ります)" : " — " + m.chars + " 文字");
      }
      var text = await f.text(); if (!text.trim()) return f.name + " は空です";
      if (/\u0000/.test(text.slice(0, 2000))) return f.name + " は文章のファイルではありません";
      var m2 = keep({ name: f.name, text: text }); return "「" + m2.title + "」(" + (m2.kind === "code" ? "ソースコード" : "文書") + ") を保存しました — " + m2.chars + " 文字";
    }
    file.addEventListener("change", async function(){
      var fl = Array.prototype.slice.call(file.files || []), msgs = []; note.textContent = "読み込んでいます…";
      for (var i = 0; i < fl.length; i++){ try { msgs.push(await take(fl[i])); } catch (e){ msgs.push(fl[i].name + ": " + (e && e.message ? e.message : e)); } }
      file.value = ""; note.textContent = msgs.join(" ／ ");
    });
    psave.addEventListener("click", function(){
      if (!pbody.value.trim()){ note.textContent = "貼り付ける本文がありません。"; return; }
      var n = 1, nm = pname.value.trim().replace(/[\/\\]/g, "_"); if (!nm){ while (lib.list().some(function(x){ return x.name === "memo-" + n + ".md"; })) n++; nm = "memo-" + n + ".md"; }
      var m = keep({ name: nm, text: pbody.value }); pbody.value = ""; pname.value = ""; note.textContent = "「" + m.title + "」を棚に保存しました。";
    });
    go.addEventListener("click", function(){
      if (aiOn.checked){
        var A = cfg.engines.ai; if (aiKey.value.trim()) A.key.set(aiKey.value, aiKeep.checked); else if (A.key.get()) A.key.set(A.key.get(), aiKeep.checked);
        if (!A.key.get()){ note.textContent = "API キーを入れてください (入れなければ、外部の AI は使えません)。"; return; }
        if (!req.value.trim() && !lib.list().some(function(x){ return x.use; })){ note.textContent = "要望を書くか、参考文献に印を付けてください。"; return; }
        aiKey.value = ""; aiKey.placeholder = "入力済み: " + A.key.mask() + " (変えるときだけ入れる)";
        note.textContent = "外部の AI に送りました (端末の窓を見てください。数十秒〜数分かかります)。"; openTerm("bada-claude " + (aiMeet.checked ? "aikaigi" : "ai") + (req.value.trim() ? " '" + req.value.trim().replace(/'/g, "’") + "'" : ""), null); return;
      }
      if (!lib.list().some(function(x){ return x.use; })){ note.textContent = "会議で読む参考文献がありません。ファイルを選んで保存し、印を付けてください。"; return; }
      var cmd = who.value + " kaigi" + (req.value.trim() ? " '" + req.value.trim().replace(/'/g, "’") + "'" : "");
      note.textContent = "会議を始めました (端末の窓を見てください)。"; openTerm(cmd, null);
    });
    draw();
    var s = wm.size(), w = Math.min(640, s.w - 16), h = Math.min(s.h - 70, 640);
    postWin = wm.open({ title: "投稿 (参考文献 → 会議 → アプリ)", body: box, rect: { x: 8, y: 8, w: w, h: h }, onClose: function(){ postWin = null; } });
  }
  var studioWin = null;
  function openStudio(){
    if (studioWin && wm.wins().indexOf(studioWin) >= 0){ studioWin.hidden = false; wm.focus(studioWin); return; }
    if (!cfg.studio) return;
    var url = URL.createObjectURL(new Blob([cfg.studio], { type: "text/html" })), f = document.createElement("iframe");
    f.className = "w9-frame"; f.title = "Bada 橋工房"; f.src = url;
    var s = wm.size();
    studioWin = wm.open({ title: "Bada 橋工房", body: f, rect: { x: 8, y: 8, w: s.w - 16, h: s.h - 60 }, onClose: function(){ URL.revokeObjectURL(url); studioWin = null; } });
  }

  fit();
  var s = wm.size(), wide = s.w >= 1000, pad = 12;
  var banner = [
    "\u001b[33m=== Bada w9 — w9wm + mlterm + bash ===\u001b[0m",
    "BadaMostik (文字を介さない交信):  \u001b[32mbada-mostik\u001b[0m      見本: bada-mostik --demo",
    "BadaGPT と話す:                   \u001b[32mbada-gpt\u001b[0m",
    "企画 → アプリ・APK/EXE/Ubuntu・論文: \u001b[32mbada-gpt make 企画文\u001b[0m  /  \u001b[32mbada-claude make 企画文\u001b[0m",
    "橋のプログラムを書く:             vim ~/bada/mostik.bada  →  bada-mostik ~/bada/mostik.bada",
    "量子プログラミング言語 Bada:      bada ~/bada/hello.bada",
    "PDF・論文・ソースを投稿 → 会議 → アプリ: \u001b[32mtoukou\u001b[0m (窓) → 棚 bunken → bada-gpt kaigi 要望",
    "橋工房 (アプリを作るアプリ):      studio",
    "コマンドの一覧:                   help",
    "窓の操作 (w9wm):                  背景を長押し / 右クリック / 右下の ≡",
    "", ""].join("\n");
  var out = {};
  if (wide){
    var half = Math.floor((s.w - pad * 3) / 2), h = Math.min(s.h - pad * 2 - 40, 620);
    out.mostik = openTerm("bada-mostik", { x: pad * 2 + half, y: pad, w: half, h: h });
    out.bash = openTerm(null, { x: pad, y: pad, w: half, h: h }, banner);
  } else {
    out.bash = openTerm(null, { x: 6, y: 6, w: s.w - 12, h: Math.min(s.h - 60, 560) }, banner);
  }
  out.wm = wm; out.fs = fs; out.openTerm = openTerm; out.openStudio = openStudio; out.openPost = openPost; out.engines = cfg.engines;
  return out;
}
