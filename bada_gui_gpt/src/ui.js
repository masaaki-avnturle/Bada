/* ====================================================================
 * Bada GUI GPT "Bifröst" — ui.js  (画面。ブラウザーでのみ動く)
 * ==================================================================== */
(function () {
"use strict";
if (typeof document === "undefined" || !document.getElementById || !document.getElementById("nav")) return;
var B = Bifrost, fm = B.fm, O = B.omega;
function $(id) { return document.getElementById(id); }
function h(tag, attrs, kids) {
  var e = document.createElement(tag), k;
  if (attrs) for (k in attrs) {
    if (k === "text") e.textContent = attrs[k];
    else if (k === "on") for (var ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
    else if (k === "style") e.style.cssText = attrs[k];
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
  }
  (kids || []).forEach(function (c) { e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
  return e;
}
function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
var toastT = 0;
function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2600); }
function table(header, rows) {
  return h("div", { class: "tbl" }, [h("table", null, [
    h("thead", null, [h("tr", null, header.map(function (c) { return h("th", { text: c }); }))]),
    h("tbody", null, rows.map(function (r) { return h("tr", null, r.map(function (c) { return h("td", { text: String(c) }); })); }))])]);
}
function bars(items, max, unit) {
  var mx = max || Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1e-9]));
  var el = h("div", { class: "bars" });
  items.forEach(function (it) {
    el.appendChild(h("span", { text: it.label }));
    el.appendChild(h("span", { class: "track" }, [h("span", { class: "fill", style: "display:block;width:" + Math.max(0, Math.min(100, 100 * it.value / mx)) + "%" })]));
    el.appendChild(h("span", { class: "mono", text: it.value + (unit || "") }));
  });
  return el;
}

/* ---------- 状態と永続化 ---------- */
var KEY = "bifrost-v1", TAB = Math.random().toString(36).slice(2, 7);
var net = new B.zone.Net(B.mostik.peers), chat = new B.Chat(net, TAB), ctx = { net: net, rng: B.rng };
var room = "広場", selected = null, readCache = {};
function save() {
  try {
    var stores = {};
    net.peers.forEach(function (p) { stores[p.name] = p.store; });
    localStorage.setItem(KEY, JSON.stringify({ stores: stores, rooms: chat.rooms, ledger: net.ledger.slice(-400), versions: ctx.versions || 0 }));
  } catch (e) { /* 容量超過や file:// の制限は無視 (メモリ上では動く) */ }
}
function load() {
  try {
    var d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!d) return;
    net.peers.forEach(function (p) { if (d.stores && d.stores[p.name]) p.store = d.stores[p.name]; });
    chat.rooms = d.rooms || {}; net.ledger = d.ledger || []; ctx.versions = d.versions || 0;
  } catch (e) { /* 壊れた保存は捨てる */ }
}
var bc = null;
try { bc = new BroadcastChannel("bifrost-zone"); bc.onmessage = function (ev) { var r = chat.accept(ev.data && ev.data.rec); if (r) { save(); renderRooms(); if (r === room) renderMsgs(); } }; } catch (e) { bc = null; }
function relay(url) { if (bc) { try { bc.postMessage({ rec: net.exportRecord(url) }); } catch (e) { /* ignore */ } } }

/* ---------- タブ ---------- */
function show(v) {
  Array.prototype.forEach.call(document.querySelectorAll(".view"), function (s) { s.classList.toggle("on", s.id === "v-" + v); });
  Array.prototype.forEach.call($("nav").children, function (b) { b.setAttribute("aria-selected", b.dataset.v === v ? "true" : "false"); });
  if (v === "ledger") renderLedger();
  if (v === "os") osConnect();
  if (v === "omega") omegaMath();
  if (v === "cloud") renderCloud();
}
$("nav").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(b.dataset.v); });
function chips() {
  $("c-peers").textContent = "ピア " + net.peers.length;
  $("c-ledger").textContent = "台帳 " + net.ledger.length + " 件";
  $("c-qkd").textContent = "QKD " + (net.qkd().ok ? "正常" : "異常");
}

/* ---------- GUI 部品 (BadaGPT の応答を画面部品として描く) ---------- */
function renderGui(g) {
  if (!g) return null;
  var box = h("div", { class: "gui" });
  if (g.type === "table") box.appendChild(table(g.header, g.rows));
  else if (g.type === "bars") box.appendChild(bars(g.items, g.max, g.unit));
  else if (g.type === "code") box.appendChild(h("pre", { class: "code", text: g.text }));
  else if (g.type === "kv") { var kv = h("div", { class: "kv" }); g.pairs.forEach(function (p) { kv.appendChild(h("span", { text: p[0] })); kv.appendChild(h("b", { text: String(p[1]) })); }); box.appendChild(kv); }
  else if (g.type === "matrix") {
    var t = h("table", { class: "mx" });
    t.appendChild(h("tr", null, [h("th")].concat(g.labels.map(function (l) { return h("th", { text: l }); }))));
    g.m.forEach(function (row, i) {
      t.appendChild(h("tr", null, [h("th", { text: g.labels[i] })].concat(row.map(function (v) {
        return h("td", { text: v.toFixed(2), style: "background:color-mix(in srgb, var(--accent) " + Math.round(v * 100) + "%, transparent)" });
      }))));
    });
    box.appendChild(h("div", { class: "tbl" }, [t]));
  } else if (g.type === "grid") {
    var walls = {}, path = {};
    g.walls.forEach(function (k) { walls[k] = 1; });
    g.path.forEach(function (p) { path[p[0] + "," + p[1]] = 1; });
    var gr = h("div", { class: "grid", style: "grid-template-columns:repeat(" + g.w + ",18px)", role: "img", "aria-label": "経路図" });
    for (var y = 0; y < g.h; y++) for (var x = 0; x < g.w; x++) {
      var k = x + "," + y;
      gr.appendChild(h("i", { class: !x && !y ? "s" : x === g.w - 1 && y === g.h - 1 ? "g" : walls[k] ? "w" : path[k] ? "p" : "" }));
    }
    box.appendChild(gr);
  } else if (g.type === "form") {
    var inner = h("div", { class: "in" }), out = h("span", { class: "muted" });
    g.widgets.forEach(function (w) {
      if (w.type === "label") inner.appendChild(h("span", { text: w.caption }));
      else if (w.type === "edit") inner.appendChild(h("input", { placeholder: w.caption, "aria-label": w.caption }));
      else if (w.type === "memo") inner.appendChild(h("textarea", { rows: 2, placeholder: w.caption, "aria-label": w.caption }));
      else if (w.type === "checkbox") inner.appendChild(h("label", null, [h("input", { type: "checkbox" }), " " + w.caption]));
      else if (w.type === "list") inner.appendChild(h("select", { size: 3, "aria-label": w.caption }, ["項目 1", "項目 2", "項目 3"].map(function (o) { return h("option", { text: o }); })));
      else inner.appendChild(h("button", { text: w.caption, on: { click: function () {
        var vals = Array.prototype.map.call(inner.querySelectorAll("input:not([type=checkbox]),textarea"), function (i) { return i.value; }).filter(Boolean);
        out.textContent = w.name + "Click → " + (vals.length ? "「" + vals.join("、") + "」" : "(入力なし)");
      } } }));
    });
    inner.appendChild(out);
    box.appendChild(h("div", { class: "win" }, [h("div", { class: "bar", text: g.title }), inner]));
    box.appendChild(h("details", null, [h("summary", { text: "Unit1.dfm" }), h("pre", { class: "code", text: g.dfm })]));
  } else if (g.type === "notes") {
    var ns = h("div", { class: "notes", role: "img", "aria-label": "旋律" });
    g.notes.forEach(function (n) { ns.appendChild(h("i", { style: "height:" + (10 + (n.midi - 58) * 3) + "px;width:" + (n.dur * 18) + "px", title: n.name })); });
    box.appendChild(ns);
    box.appendChild(h("div", { class: "row" }, [h("button", { text: "▶ 再生", on: { click: function () { play(g.notes); } } }), h("span", { class: "mono muted", text: g.notes.map(function (n) { return n.name; }).join(" ") })]));
  } else if (g.type === "holo") {
    var ho = h("div", { class: "holo", role: "img", "aria-label": g.word + " の空中像" });
    g.layers.slice().reverse().forEach(function (l) { ho.appendChild(h("span", { text: g.word, style: "opacity:" + l.alpha + ";transform:translate(" + l.dx * 2 + "px," + l.depth * 0.6 + "px) rotateX(18deg)" })); });
    box.appendChild(ho);
  } else if (g.type === "apps") {
    g.ids.forEach(function (id) { var a = B.apps.filter(function (x) { return x.id === id; })[0]; if (a) box.appendChild(h("div", { class: "row", style: "margin-bottom:6px" }, [h("span", { text: a.icon + " " + a.name + " — " + a.desc }), h("button", { class: "primary", text: "開く", on: { click: function () { openApp(a.id); } } })])); });
  } else if (g.type === "file") {
    box.appendChild(h("div", { class: "row" }, [h("span", { text: "📎 " + g.name + " (" + g.size + " バイト)" }), h("button", { text: "保存", on: { click: function () { download(g.name, fm.b64dec(g.b64)); } } })]));
  }
  return box;
}
function play(notes) {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { toast("このブラウザーは音声合成に未対応です"); return; }
  var ac = new AC(), t = ac.currentTime + 0.05;
  notes.forEach(function (n) {
    var o = ac.createOscillator(), g = ac.createGain(), d = n.dur * 0.6;
    o.type = "triangle"; o.frequency.value = n.freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    t += d;
  });
}
function download(name, bytes) {
  var a = h("a", { href: URL.createObjectURL(new Blob([bytes])), download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
}

/* ---------- Bada chat ---------- */
function read(url) { return readCache[url] || (readCache[url] = chat.read(url)); }
function renderRooms() {
  var el = clear($("rooms"));
  ["広場"].concat(Object.keys(chat.rooms).filter(function (r) { return r !== "広場"; })).forEach(function (r) {
    el.appendChild(h("button", { text: "# " + r, "aria-current": r === room ? "true" : "false", on: { click: function () { room = r; selected = null; renderRooms(); renderMsgs(); } } }));
  });
}
function renderMsgs() {
  var el = clear($("msgs")), urls = chat.room(room);
  if (!urls.length) el.appendChild(h("p", { class: "muted", text: "まだメッセージがありません。下の欄から話しかけるか、🧩 BadaMostik の「試す」を押してください。" }));
  urls.forEach(function (url) {
    var r = read(url), w = r.wire, m = r.msg, me = m && m.from === "あなた";
    var box = h("div", { class: "msg" + (me ? " me" : "") + (url === selected ? " sel" : ""), tabindex: 0, on: { click: function () { selected = url; renderMsgs(); }, keydown: function (e) { if (e.key === "Enter") { selected = url; renderMsgs(); } } } });
    if (w.status !== 200) {
      box.appendChild(h("div", { class: "who bad", text: w.status + (w.status === 409 ? " zone-guard-reject" : w.status === 404 ? " zone-not-found" : "") }));
      box.appendChild(h("div", { class: "body muted", text: w.status === 409 ? "AEAD タグが一致しません。改ざんされたか、結び目 (鍵) が違います。平文は表示しません。" : "このレコードは読めません。" }));
    } else {
      var sys = m.sys && B.mostik.byId[m.sys];
      box.appendChild(h("div", { class: "who", text: (sys ? sys.icon + " " : "") + m.from }));
      box.appendChild(h("div", { class: "body", text: m.text }));
      if (m.extra) box.appendChild(h("div", { class: "muted mono", text: m.extra }));
      var g = renderGui(m.gui);
      if (g) box.appendChild(g);
      if (m.trace) box.appendChild(h("details", null, [h("summary", { text: "パイプラインを開示" }), h("ol", null, m.trace.map(function (s) { return h("li", { text: s[0] + " — " + s[1] }); }))]));
      box.appendChild(h("div", { class: "foot" }, [h("span", { class: "good", text: "🔒 AEAD 検証済" }), h("span", { class: "mono", text: "tag " + w.tag }), h("span", { text: "保持ノード " + w.owner })]));
    }
    el.appendChild(box);
  });
  el.scrollTop = el.scrollHeight;
  renderWire(); chips();
}
function renderWire() {
  var el = clear($("wire"));
  if (!selected) { el.appendChild(h("p", { class: "muted", text: "メッセージを選ぶと、その封緘レコードの経路と鍵が表示されます。" })); return; }
  var w = read(selected).wire, dl = h("dl");
  [["URL", w.url], ["状態", w.status], ["DHT 鍵", w.key], ["経路", (w.route || []).join(" → ")], ["保持ノード", w.owner], ["QKD", w.qkd ? "Bell 対 OK (|01⟩,|10⟩ = 0)" : "異常"],
   ["Jones 鍵", w.jk], ["salt", w.salt], ["AEAD タグ", w.tag], ["暗号文", w.cipherHead ? "[" + w.cipherHead.join(", ") + ", …] " + w.bytes + " 単位" : "—"]].forEach(function (p) {
    dl.appendChild(h("dt", { text: p[0] })); dl.appendChild(h("dd", { text: p[1] === undefined ? "—" : String(p[1]) }));
  });
  el.appendChild(dl);
}
function post(from, text, extra) {
  var s = chat.send(room, from, text, extra);
  if (s.put.status !== 200) { toast("送信できませんでした (" + s.put.status + ")"); return null; }
  relay(s.url);
  return s.url;
}
function say(text) {
  text = String(text).trim();
  if (!text) return;
  post("あなた", text);
  var out = B.mostik.ask(text, ctx), sys = B.mostik.byId[out.sys];
  selected = post(sys.name, out.text, { sys: out.sys, gui: out.gui, trace: out.trace, extra: out.extra });
  save(); renderRooms(); renderMsgs();
}
function submit() { var v = $("say").value; $("say").value = ""; say(v); }
$("send").addEventListener("click", submit);
$("say").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) submit(); });
$("room-new").addEventListener("click", function () {
  var n = (window.prompt("部屋の名前") || "").trim().replace(/[\/\s]+/g, "-").slice(0, 24);
  if (!n) return;
  chat.room(n); room = n; selected = null; save(); renderRooms(); renderMsgs();
});
$("tamper").addEventListener("click", function () {
  if (!selected) { toast("先にメッセージを選んでください"); return; }
  net.tamper(selected); delete readCache[selected]; save(); renderMsgs();
  toast("暗号文を 1 単位だけ書き換えました → 409 で拒否されます");
});
$("brain").addEventListener("click", function () { show("omega"); });

/* ---------- 音声認識 ---------- */
var rec = null;
function command(cmd) {
  if (cmd.indexOf("tab:") === 0) show(cmd.slice(4));
  else if (cmd === "send") submit();
  else if (cmd === "telepathy") show("omega");
}
$("mic").addEventListener("click", function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $("say-hint").textContent = "このブラウザーは音声認識 (Web Speech API) に未対応です。合い言葉は入力欄に打っても働きます: " + B.voice.passphrases.map(function (p) { return "「" + p.phrase + "」"; }).join(" "); return; }
  if (rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = "ja-JP"; rec.interimResults = false;
  $("mic").textContent = "⏺"; $("say-hint").textContent = "聞いています… 合い言葉: " + B.voice.passphrases.map(function (p) { return "「" + p.phrase + "」"; }).join(" ");
  rec.onresult = function (ev) {
    var t = ev.results[0][0].transcript, m = B.voice.match(t);
    if (m.cmd === "dictate") { $("say").value = ($("say").value + " " + m.text).trim(); $("say-hint").textContent = "口述: 「" + m.text + "」"; }
    else { $("say-hint").textContent = "合い言葉「" + m.phrase + "」→ " + m.label; command(m.cmd); }
  };
  rec.onerror = function (ev) { $("say-hint").textContent = "音声認識を開始できませんでした (" + ev.error + ")。マイクの許可と接続を確認してください。"; };
  rec.onend = function () { rec = null; $("mic").textContent = "🎙"; };
  try { rec.start(); } catch (e) { rec = null; $("mic").textContent = "🎙"; }
});

/* ---------- BadaMostik ---------- */
(function () {
  var el = $("cards");
  B.mostik.systems.forEach(function (s, i) {
    el.appendChild(h("div", { class: "card" }, [
      h("div", { class: "t", text: (i + 1) + ". " + s.icon + " " + s.name }),
      h("div", { class: "muted mono", text: s.dir + "/" }),
      h("div", { text: "「" + s.metaphor.vehicle[0] + "」は " + s.metaphor.tenor }),
      h("div", { class: "ex", text: "例: " + s.example }),
      h("button", { text: "試す", on: { click: function () { show("chat"); say(s.example); } } })]));
  });
})();

/* ---------- FileMaker ---------- */
var fmIn = null, fmOut = null, fmName = "";
(function () {
  var from = $("fm-from"), list = [];
  from.appendChild(h("option", { value: "", text: "自動判定" }));
  fm.formats.forEach(function (f) {
    from.appendChild(h("option", { value: f.id, text: f.name + " — " + f.os }));
    list.push([f.name, f.os, "." + f.ext, { text: "テキスト", bytes: "バイト列", table: "表", tree: "木構造", link: "ショートカット", path: "パス", archive: "アーカイブ", image: "画像" }[f.kind], fm.targets(f.id).length + " 形式へ"]);
  });
  $("fm-list").appendChild(table(["形式", "主な OS", "拡張子", "中間モデル", "変換先"], list));
})();
function fmFrom() { return $("fm-from").value || fm.detect(fmName, fmBytes()); }
function fmBytes() { return fmIn || fm.u8($("fm-in").value); }
function fmTargets() {
  var id = fmFrom(), to = clear($("fm-to")), f = fm.byId[id];
  $("fm-src").textContent = $("fm-from").value ? "" : "判定: " + f.name;
  fm.targets(id).forEach(function (t) { to.appendChild(h("option", { value: t, text: fm.byId[t].name + " — " + fm.byId[t].os })); });
}
function fmLoad(file) {
  var r = new FileReader();
  r.onload = function () {
    fmIn = new Uint8Array(r.result); fmName = file.name; $("fm-from").value = "";
    var id = fm.detect(fmName, fmIn);
    $("fm-in").value = fm.byId[id].bin ? "(バイナリ " + fmIn.length + " バイト: " + file.name + ")" : fm.decode(fmIn);
    fmTargets();
  };
  r.readAsArrayBuffer(file);
}
$("file").addEventListener("change", function (e) { if (e.target.files[0]) fmLoad(e.target.files[0]); });
$("fm-in").addEventListener("input", function () { fmIn = null; fmName = ""; fmTargets(); });
$("fm-from").addEventListener("change", fmTargets);
["dragover", "dragleave", "drop"].forEach(function (ev) {
  $("drop").addEventListener(ev, function (e) {
    e.preventDefault(); $("drop").classList.toggle("over", ev === "dragover");
    if (ev === "drop" && e.dataTransfer.files[0]) fmLoad(e.dataTransfer.files[0]);
  });
});
function fmDone(bytes, to) {
  var f = fm.byId[to];
  fmOut = { bytes: bytes, name: (fmName ? fmName.replace(/\.[^.]*$/, "") : "bifrost") + "." + f.ext, fmt: f };
  $("fm-out").value = f.bin ? "(バイナリ " + bytes.length + " バイト — ダウンロードして使ってください)" : fm.decode(bytes);
  $("fm-msg").textContent = fm.byId[fmFrom()].name + " → " + f.name + " : " + bytes.length + " バイト"; $("fm-msg").className = "good";
  $("fm-dl").disabled = false; $("fm-zone").disabled = false; $("fm-os").disabled = false;
}
function fmFail(e) { fmOut = null; $("fm-out").value = ""; $("fm-msg").textContent = e.message || String(e); $("fm-msg").className = "bad"; $("fm-dl").disabled = true; $("fm-zone").disabled = true; $("fm-os").disabled = true; }
function fmImage(bytes, from, to) {             /* 画像: デコードはブラウザー、BMP / ICO は自前のエンコーダ */
  return createImageBitmap(new Blob([bytes], { type: fm.byId[from].mime })).then(function (bmp) {
    var c = document.createElement("canvas"), w = bmp.width, hh = bmp.height;
    if (to === "ico" && (w > 256 || hh > 256)) { var s = 256 / Math.max(w, hh); w = Math.round(w * s); hh = Math.round(hh * s); }
    c.width = w; c.height = hh;
    var g = c.getContext("2d");
    if (to === "jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, hh); }
    g.drawImage(bmp, 0, 0, w, hh);
    if (to === "bmp") return fm.bmpEncode(g.getImageData(0, 0, w, hh).data, w, hh);
    return new Promise(function (ok, ng) {
      c.toBlob(function (blob) {
        if (!blob) { ng(new Error("このブラウザーは " + fm.byId[to].name + " への書き出しに未対応です")); return; }
        blob.arrayBuffer().then(function (ab) { var out = new Uint8Array(ab); ok(to === "ico" ? fm.icoFromPng(out, w, hh) : out); });
      }, to === "ico" ? "image/png" : fm.byId[to].mime, 0.92);
    });
  });
}
$("fm-go").addEventListener("click", function () {
  var from = fmFrom(), to = $("fm-to").value, bytes = fmBytes();
  if (!bytes.length) { fmFail(new Error("入力が空です")); return; }
  try {
    if (fm.byId[from].browser && fm.byId[to].browser) fmImage(bytes, from, to).then(function (o) { fmDone(o, to); }, function (e) { fmFail(new Error("画像を読み込めません: " + (e.message || e))); });
    else fmDone(fm.convert(bytes, from, to), to);
  } catch (e) { fmFail(e); }
});
$("fm-dl").addEventListener("click", function () { if (fmOut) download(fmOut.name, fmOut.bytes); });
$("fm-zone").addEventListener("click", function () {
  if (!fmOut) return;
  if (fmOut.bytes.length > 200000) { toast("chat で送れるのは 200 KB までです"); return; }
  selected = post("あなた", "ファイルを送ります: " + fmOut.name + " (" + fmOut.fmt.name + ")", { gui: { type: "file", name: fmOut.name, size: fmOut.bytes.length, b64: fm.b64enc(fmOut.bytes) } });
  save(); show("chat"); renderMsgs();
});

/* ---------- Ω-Telepathy ---------- */
var omText = "", omAnim = 0, omLast = null;
function heat(v) {                                /* 0..1 → 熱画像の擬似カラー */
  v = Math.max(0, Math.min(1, v));
  var stops = [[0, 0, 4], [60, 10, 110], [190, 40, 80], [250, 140, 20], [255, 230, 90], [255, 255, 255]], p = v * 5, i = Math.min(4, Math.floor(p)), f = p - i;
  return "rgb(" + [0, 1, 2].map(function (k) { return Math.round(stops[i][k] + (stops[i + 1][k] - stops[i][k]) * f); }).join(",") + ")";
}
function drawIR(F, spots) {
  var c = $("ir"), g = c.getContext("2d"), n = O.G, s = c.width / n;
  g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { g.fillStyle = O.mask[y * n + x] ? heat(F[y * n + x] / 3.2) : "#05070c"; g.fillRect(x * s, y * s, s, s); }
  if (spots) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; spots.peaks.forEach(function (p) { g.beginPath(); g.arc((p[0] + 0.5) * s, (p[1] + 0.5) * s, 7, 0, 6.3); g.stroke(); }); }
}
function omegaRender() {
  $("om-text").textContent = omText || "…";
  var pred = B.telepathy.predict(omText), cands = clear($("om-cands"));
  Array.prototype.forEach.call(document.querySelectorAll("#kb .key"), function (k) { k.classList.toggle("pred", pred.next.indexOf(k.dataset.ch) >= 0); });
  if (!omText) cands.appendChild(h("span", { class: "muted", text: "かなを 1〜2 字入れると候補が出ます" }));
  else if (!pred.candidates.length) cands.appendChild(h("button", { text: "「" + omText + "」をそのまま chat へ", on: { click: function () { toChat(omText); } } }));
  pred.candidates.slice(0, 5).forEach(function (c) { cands.appendChild(h("button", { text: c.kana + " → " + c.command, on: { click: function () { toChat(c.command); } } })); });
}
function toChat(cmd) { omText = ""; omegaRender(); show("chat"); $("say").value = cmd; $("say").focus(); }
function omegaIntend(ch) {
  var noise = +$("om-noise").value, sh = +$("om-shift").value;
  var res = O.transmit(ch, { noise: noise, shift: [sh, -sh * 0.6] }).symbols[0], frames = res.frames, f = 0;
  omText += res.decoded; omLast = res;
  clearInterval(omAnim);
  omAnim = setInterval(function () {
    drawIR(frames[f], O.hotspots(frames[f]));
    $("ir-cap").textContent = "フレーム " + (f + 1) + "/" + frames.length + " ・ 表面 ΔT (0〜3.2 K) ・ ○ = 抽出した熱源";
    if (++f >= frames.length) clearInterval(omAnim);
  }, 110);
  var post = clear($("om-post"));
  post.appendChild(bars(res.post.map(function (p) { return { label: p.ch, value: p.p }; }), 1));
  var d = O.depthEstimate(frames[frames.length - 1]), kv = clear($("om-kv"));
  [["意図 → 復号", res.intent + " → " + res.decoded + (res.intent === res.decoded ? " ✓" : " ✗")], ["事後分布のエントロピー", res.entropy + " bit"],
   ["観測した組みひも", res.jones.word.length ? res.jones.word.map(function (g) { return "σ" + Math.abs(g) + (g < 0 ? "⁻¹" : ""); }).join(" ") : "(自明)"],
   ["Jones 多項式", res.jones.text], ["位相検証", res.verified ? "✓ モデルと一致" : "— 未検証 (熱源の追跡が不確か)"],
   ["拡散幅 4κt (Mellin/Γ 推定)", d ? String(d.width) : "—"]].forEach(function (p) { kv.appendChild(h("span", { text: p[0] })); kv.appendChild(h("b", { text: p[1] })); });
  omegaRender();
}
(function () {
  var kb = $("kb");
  B.telepathy.kana.forEach(function (colChars) {
    var col = h("div", { class: "col" });
    Array.prototype.forEach.call(colChars, function (ch) {
      var mod = "゛゜小".indexOf(ch) >= 0, timer = 0;
      var key = h("button", { class: "key", "data-ch": ch, "aria-label": mod ? { "゛": "濁点", "゜": "半濁点", "小": "小書き" }[ch] : ch }, [ch, h("b")]);
      function fire() {
        clearTimeout(timer); key.classList.remove("dwell");
        if (mod) { if (omText) { omText = omText.slice(0, -1); omegaIntend(B.telepathy.mod(omLast ? omLast.intent : "", ch) || ""); } }
        else omegaIntend(ch);
      }
      key.addEventListener("click", fire);
      key.addEventListener("mouseenter", function () {
        key.style.setProperty("--dwell", (key.classList.contains("pred") ? 450 : 750) + "ms");
        key.classList.add("dwell"); timer = setTimeout(fire, key.classList.contains("pred") ? 450 : 750);
      });
      key.addEventListener("mouseleave", function () { clearTimeout(timer); key.classList.remove("dwell"); });
      col.appendChild(key);
    });
    kb.appendChild(col);
  });
  function sliders() { $("om-noise-v").textContent = (+$("om-noise").value).toFixed(2) + " K"; $("om-shift-v").textContent = (+$("om-shift").value).toFixed(1) + " px"; }
  $("om-noise").addEventListener("input", sliders); $("om-shift").addEventListener("input", sliders); sliders();
  $("om-bs").addEventListener("click", function () { omText = omText.slice(0, -1); omegaRender(); });
  $("om-clr").addEventListener("click", function () { omText = ""; omegaRender(); });
  $("om-bench").addEventListener("click", function () {
    $("om-bench-msg").textContent = "計測中…";
    setTimeout(function () {
      var rows = [0.05, 2, 8, 16].map(function (nz) { var b = O.bench({ noise: nz, trials: 24 }); return [nz + " K", (b.frame * 100).toFixed(1) + " %", (b.markov * 100).toFixed(1) + " %", (b.verified * 100).toFixed(1) + " %", b.symbols]; });
      clear($("om-bench-out")).appendChild(table(["カメラ雑音", "フレーム整合のみ", "+ マルコフ連鎖", "Jones 位相検証の一致", "文字数"], rows));
      $("om-bench-msg").textContent = O.alphabet.length + " 文字種の識別。実機の赤外線カメラの NETD は 0.05 K 前後です。";
    }, 30);
  });
  drawIR(new Float32Array(O.G * O.G)); omegaRender();
})();
var mathDone = false;
function omegaMath() {
  if (mathDone) return;
  mathDone = true;
  var M = B.math, lad = M.partsLadder(0.5, 4), z = M.zipf(B.telepathy.vocab.length, 1.1), el = $("om-math");
  el.appendChild(h("p", { class: "muted", style: "margin:0 0 8px", text: "部分積分 Γ(s+1) = sΓ(s) をくり返した梯子 (大域的部分積分) の数値確認。熱核の Mellin 変換 ∫r^(s−1)e^(−r²/w)dr = ½w^(s/2)Γ(s/2) が、表面のモーメントから内部の拡散幅を推定する式になります。" }));
  el.appendChild(table(["n", "Γ(½+n)", "½(½+1)…Γ(½)", "相対誤差"], lad.map(function (r) { return [r.k, r.lhs.toFixed(8), r.rhs.toFixed(8), r.relErr.toExponential(1)]; })));
  var kv = h("div", { class: "kv", style: "margin-top:10px" });
  [["ζ(2)", M.zeta(2).toFixed(10) + " (π²/6 = " + (Math.PI * Math.PI / 6).toFixed(10) + ")"], ["語彙 " + z.p.length + " 語のゼータ (Zipf) 分布 s=1.1", "H = " + z.entropy.toFixed(3) + " bit"],
   ["一様分布なら", Math.log2(z.p.length).toFixed(3) + " bit"]].forEach(function (p) { kv.appendChild(h("span", { text: p[0] })); kv.appendChild(h("b", { text: p[1] })); });
  el.appendChild(kv);
}

/* ---------- 位相量子回路 ---------- */
function braidSvg(word, n, circuit) {
  var W = 46, H = 30, w = Math.max(1, word.length) * W + 50, hh = n * H + 14, NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", w); svg.setAttribute("height", hh); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", circuit ? "量子回路" : "組みひも図");
  function el(tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; }
  function yy(i) { return 16 + i * H; }
  var i, k;
  for (i = 0; i < n; i++) { el("text", { x: 2, y: yy(i) + 4 }).textContent = circuit ? "q" + i : String(i + 1); }
  if (circuit) {
    for (i = 0; i < n; i++) el("line", { x1: 24, y1: yy(i), x2: w - 6, y2: yy(i), stroke: "var(--muted)", "stroke-width": 1.5 });
    word.forEach(function (g, c) {
      var p = Math.abs(g) - 1, x = 34 + c * W;
      el("rect", { x: x, y: yy(p) - 10, width: 30, height: H + 20, rx: 5, fill: "var(--panel2)", stroke: g > 0 ? "var(--accent)" : "var(--warn)", "stroke-width": 1.5 });
      el("text", { x: x + (g > 0 ? 11 : 7), y: yy(p) + H / 2 + 4 }).textContent = g > 0 ? "R" : "R†";
    });
    return svg;
  }
  for (k = 0; k <= word.length; k++) {
    var g = word[k], x0 = 26 + k * W, x1 = x0 + W, p = g ? Math.abs(g) - 1 : -9;
    for (i = 0; i < n; i++) if (i !== p && i !== p + 1) el("line", { x1: x0, y1: yy(i), x2: k === word.length ? x0 + 14 : x1, y2: yy(i), stroke: "var(--accent)", "stroke-width": 2.5 });
    if (!g) continue;
    var a = "M" + x0 + "," + yy(p) + " C" + (x0 + W / 2) + "," + yy(p) + " " + (x0 + W / 2) + "," + yy(p + 1) + " " + x1 + "," + yy(p + 1);
    var b = "M" + x0 + "," + yy(p + 1) + " C" + (x0 + W / 2) + "," + yy(p + 1) + " " + (x0 + W / 2) + "," + yy(p) + " " + x1 + "," + yy(p);
    var under = g > 0 ? b : a, over = g > 0 ? a : b;
    el("path", { d: under, fill: "none", stroke: "var(--accent)", "stroke-width": 2.5 });
    el("path", { d: over, fill: "none", stroke: "var(--panel)", "stroke-width": 8 });
    el("path", { d: over, fill: "none", stroke: "var(--accent)", "stroke-width": 2.5 });
  }
  return svg;
}
function topoRun(word, n, label) {
  var j = B.math.jones(word, n), c = B.topo.braidCircuit(word, n);
  clear($("tp-braid")).appendChild(braidSvg(j.word, c.n, false));
  clear($("tp-circ")).appendChild(braidSvg(j.word, c.n, true));
  var kv = clear($("tp-kv"));
  [["対象", label], ["組みひも語", j.word.length ? j.word.map(function (g) { return "σ" + Math.abs(g) + (g < 0 ? "⁻¹" : ""); }).join(" ") : "(自明)"], ["交点数 / ねじれ数", j.crossings + " / " + j.writhe],
   ["Jones 多項式 V(t)", j.text], ["Yang–Baxter 方程式の誤差", B.topo.yangBaxterError().toExponential(1)], ["R のユニタリ性の誤差", B.topo.unitaryError().toExponential(1)],
   ["出力分布のエントロピー", c.entropy + " bit"]].forEach(function (p) { kv.appendChild(h("span", { text: p[0] })); kv.appendChild(h("b", { text: String(p[1]) })); });
  clear($("tp-probs")).appendChild(bars(c.probs.filter(function (p) { return p.p > 0; }).map(function (p) { return { label: "|" + p.ket + "⟩  (振幅 " + p.amp + ")", value: p.p }; }), 1));
}
(function () {
  var sel = $("tp-knot");
  B.topo.knots.forEach(function (k, i) { sel.appendChild(h("option", { value: i, text: k.name })); });
  sel.value = 2;
  sel.addEventListener("change", function () { var k = B.topo.knots[+sel.value]; $("tp-word").value = k.word.join(" "); $("tp-think").value = ""; topoRun(k.word, k.n, k.name); });
  $("tp-run").addEventListener("click", function () {
    var th = $("tp-think").value.trim();
    if (th) { var t = B.topo.think(th); $("tp-word").value = t.word.join(" "); topoRun(t.word, 3, "思考「" + th + "」の熱源の組みひも"); return; }
    var word = ($("tp-word").value.match(/-?\d+/g) || []).map(Number).filter(function (g) { return g !== 0 && Math.abs(g) <= 5; }).slice(0, 14);
    topoRun(word, 0, "入力した組みひも");
  });
  var k = B.topo.knots[2];
  $("tp-word").value = k.word.join(" "); topoRun(k.word, k.n, k.name);
})();

/* ---------- 隠喩 ---------- */
(function () {
  var rows = [["🌈 Bada GUI GPT (Bifröst)", B.metaphor.self.vehicle, B.metaphor.self.tenor, B.metaphor.self.ground]];
  B.mostik.systems.forEach(function (s) {
    rows.push([s.icon + " " + s.name, s.metaphor.vehicle.join("・"), s.metaphor.tenor, s.metaphor.ground]);
    ["mt-a", "mt-b"].forEach(function (id) { $(id).appendChild(h("option", { value: s.id, text: s.name })); });
  });
  $("mt-b").value = "quantos";
  $("mt-table").appendChild(table(["アプリ", "喩えるもの", "喩えられるもの", "根拠"], rows));
  function go() {
    var t = $("mt-in").value.trim(), out = clear($("mt-out")), ms = B.metaphor.interpret(t);
    if (!t) return;
    if (!ms.length) { out.appendChild(h("p", { class: "muted", text: "この文には、登録された喩えが見つかりませんでした。下の表の「喩えるもの」の言葉を使ってみてください。" })); return; }
    ms.forEach(function (m) { out.appendChild(h("p", { style: "margin:0 0 6px", text: "「" + m.vehicle + "」→ " + m.name + " — " + m.tenor + "。" + m.ground + "。" })); });
    out.appendChild(h("button", { text: "この文を chat で実行", on: { click: function () { show("chat"); say(t); } } }));
  }
  $("mt-go").addEventListener("click", go);
  $("mt-in").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) go(); });
  $("mt-mix").addEventListener("click", function () {
    var c = B.metaphor.compose($("mt-a").value, $("mt-b").value), out = clear($("mt-mixed"));
    out.appendChild(h("p", { style: "margin:0;font-size:16px", text: c.text })); out.appendChild(h("p", { class: "muted", style: "margin:4px 0 0", text: c.reading }));
  });
})();

/* ---------- Asgard OS: 全 Bada アプリのシェル + Yggdrasil ブリッジ ---------- */
var BRIDGE = "http://127.0.0.1:7341", token = (/[#&]bridge=([A-Za-z0-9_-]+)/.exec(location.hash) || [])[1] || "", osApps = null;
/* リポジトリ / OS (/opt/bada) では隣のフォルダ、APK・EXE・AppImage では同梱の apps/ を参照する */
var APPBASE = /\/bada_gui_gpt\/index\.html$/.test(location.pathname) ? "../" : "apps/";
var REPO = "https://github.com/masaaki-avnturle/Bada/blob/main/";
var APPMAP = [["テキスト / 設定ファイル (txt, ini, yaml, json, toml)", "gvim・Emacs・Mousepad・Geany"], ["表 (csv, tsv)", "LibreOffice Calc"], ["Markdown / HTML", "Firefox・Chromium・Geany"],
  ["画像 (png, jpeg, webp, bmp, ico)", "GIMP・Inkscape"], ["アーカイブ (zip, tar)", "PCManFM・file-roller"], ["ショートカット (.desktop)", "デスクトップ / PCManFM"], ["音声・動画", "VLC・Audacity (変換は未対応、起動のみ)"]];
var tasks = [], taskOn = null;
function bridge(path, body) {
  return fetch(BRIDGE + path, { method: body ? "POST" : "GET", headers: { "X-Bifrost-Token": token, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
    .then(function (r) { if (!r.ok) throw new Error("bridge " + r.status); return r.json(); });
}
function appById(id) { return B.apps.filter(function (a) { return a.id === id; })[0]; }
function renderTasks() {
  $("os-stage").hidden = !tasks.length;
  var bar = clear($("os-tasks"));
  tasks.forEach(function (t) {
    bar.appendChild(h("button", { role: "tab", "aria-selected": t.id === taskOn ? "true" : "false", text: t.app.icon + " " + t.app.name, on: { click: function () { taskOn = t.id; renderTasks(); } } }));
    t.frame.classList.toggle("on", t.id === taskOn);
  });
  if (tasks.length) bar.appendChild(h("button", { text: "✕ 閉じる", style: "margin-left:auto", on: { click: function () {
    var i = tasks.map(function (t) { return t.id; }).indexOf(taskOn);
    if (i < 0) return;
    tasks[i].frame.remove(); tasks.splice(i, 1); taskOn = tasks.length ? tasks[Math.max(0, i - 1)].id : null; renderTasks();
  } } }));
}
function openApp(id) {                            /* 画面内のタスクとして開く */
  var app = appById(id);
  if (!app) return;
  if (!tasks.some(function (t) { return t.id === id; })) {
    var frame = h("iframe", { src: APPBASE + app.path, title: app.name, allow: "camera; microphone; fullscreen; autoplay; clipboard-write" });
    $("os-frames").appendChild(frame);
    tasks.push({ id: id, app: app, frame: frame });
  }
  taskOn = id; show("os"); renderTasks();
  $("os-stage").scrollIntoView({ block: "start" });
}
function openWindow(id) {                         /* 独立ウィンドウ: OS ではブリッジ経由、それ以外は新しいタブ */
  var app = appById(id);
  if (osApps) bridge("/launch", { id: "bada-" + id }).then(function () { toast(app.name + " を別ウィンドウで起動しました"); }, function () { window.open(APPBASE + app.path, "_blank"); });
  else window.open(APPBASE + app.path, "_blank");
}
function appButtons(app) {
  return h("div", { class: "row" }, [h("button", { class: "primary", text: "開く", on: { click: function () { openApp(app.id); } } }),
    h("button", { text: "別ウィンドウ", on: { click: function () { openWindow(app.id); } } }),
    h("a", { href: REPO + app.path, target: "_blank", rel: "noopener", class: "muted", text: "リポジトリ" })]);
}
function renderBada() {
  var q = $("os-find").value.trim().toLowerCase(), el = clear($("os-bada")), groups = [];
  B.apps.forEach(function (a) {
    if (q && (a.name + " " + a.desc + " " + a.id + " " + a.group).toLowerCase().indexOf(q) < 0) return;
    var g = groups.filter(function (x) { return x.name === a.group; })[0];
    if (!g) groups.push(g = { name: a.group, apps: [] });
    g.apps.push(a);
  });
  if (!groups.length) el.appendChild(h("p", { class: "muted", text: "一致する Bada アプリはありません。" }));
  groups.forEach(function (g) {
    el.appendChild(h("div", { class: "panel" }, [h("h3", { text: g.name + " — " + g.apps.length + " 本" }),
      h("div", { class: "cards", style: "margin-top:10px" }, g.apps.map(function (a) {
        return h("div", { class: "card" }, [h("div", { class: "t", text: a.icon + " " + a.name }), h("div", { class: "ex", text: a.desc }), appButtons(a)]);
      }))]));
  });
}
function osConnect() {
  var st = $("os-state"), el = clear($("os-apps")), kv = clear($("os-status"));
  st.textContent = "接続を確認中…";
  bridge("/apps").then(function (d) {
    var ubuntu = d.apps.filter(function (a) { return a.category !== "Bada"; });
    osApps = d.apps; st.textContent = "Yggdrasil ブリッジに接続 — Bada アプリ " + B.apps.length + " 本 / Ubuntu アプリ " + ubuntu.length + " 個"; $("fm-os").hidden = false;
    var groups = {};
    ubuntu.forEach(function (a) { var c = a.category || "その他"; (groups[c] = groups[c] || []).push(a); });
    Object.keys(groups).sort().forEach(function (c) {
      el.appendChild(h("h3", { text: c, style: "margin:12px 0 6px" }));
      el.appendChild(h("div", { class: "row" }, groups[c].map(function (a) {
        return h("button", { text: a.name, title: a.id, on: { click: function () { bridge("/launch", { id: a.id }).then(function () { toast(a.name + " を起動しました"); }, function () { toast("起動できませんでした"); }); } } });
      })));
    });
    return bridge("/status").then(function (s) {
      [["ホスト", s.hostname], ["カーネル", s.kernel], ["稼働時間", s.uptime], ["メモリ (空き / 全体)", s.mem], ["ディスク / (空き / 全体)", s.disk], ["IP アドレス", s.ip || "未接続"]].forEach(function (p) { kv.appendChild(h("span", { text: p[0] })); kv.appendChild(h("b", { text: String(p[1]) })); });
    });
  }).catch(function () {
    osApps = null; st.textContent = "ブリッジ未接続 — Bada アプリ " + B.apps.length + " 本 (この画面の中で開けます)";
    el.appendChild(h("p", { class: "muted", style: "max-width:80ch;margin:0", text: "Asgard OS (badaos-iso の起動 ISO) の上では、ここにインストール済みの Ubuntu アプリがすべて並び、クリックで起動できます。Windows / Android / 通常のブラウザーではブリッジが無いため、Bada アプリだけが並びます。" }));
  });
}
$("os-retry").addEventListener("click", osConnect);
$("os-find").addEventListener("input", renderBada);
$("os-map").appendChild(table(["FileMaker の形式", "渡す先の Ubuntu アプリ"], APPMAP));
renderBada();
$("fm-os").addEventListener("click", function () {
  if (!fmOut) return;
  bridge("/open", { name: fmOut.name, b64: fm.b64enc(fmOut.bytes) }).then(function (d) { toast("~/Bifrost/" + d.name + " に保存して既定のアプリで開きました"); }, function () { toast("Ubuntu アプリに渡せませんでした (ブリッジ未接続)"); });
});

/* ---------- ☁ クラウドフォルダー ---------- */
var CL = B.cloud, clCur = "ext4", clSel = {}, clClip = null, clReady = false;
function clBytes(node) { var b = new Uint8Array(node.data.length); for (var i = 0; i < b.length; i++) b[i] = node.data.charCodeAt(i) & 255; return b; }
function clLog(lines) { $("cl-log").textContent = lines.join("\n"); }
function clPicked() { return CL.state().vols[clCur].filter(function (n) { return clSel[n.id]; }).map(function (n) { return n.id; }); }
function clNeed() { var ids = clPicked(); if (!ids.length) toast("先にファイルにチェックを付けてください"); return ids; }
function renderCloud() {
  if (!CL.hasBigInt) { clear($("cl-list")).appendChild(h("p", { class: "bad", text: "この端末のブラウザーは BigInt に対応していないため、クラウドフォルダーを動かせません。" })); return; }
  try { if (!clReady) { CL.init(false); clReady = true; } }
  catch (e) { clear($("cl-list")).appendChild(h("p", { class: "bad", text: "Bada ライブラリを読み込めませんでした: " + e.message })); return; }
  var st = CL.state(), prof = CL.profile(clCur), vols = clear($("cl-vols"));
  CL.fsList().forEach(function (fs) {
    var p = CL.profile(fs);
    vols.appendChild(h("button", { role: "tab", "data-fs": fs, class: fs === clCur ? "primary" : null, "aria-selected": fs === clCur ? "true" : "false", text: p.volume + " (" + st.vols[fs].length + ")",
      on: { click: function () { clCur = fs; clSel = {}; renderCloud(); } } }));
  });
  $("cl-title").textContent = prof.label;
  $("cl-prof").textContent = "大小文字: " + (prof.caseSensitive ? "区別する" : "区別しない") + " ／ 使えない文字: " + (prof.forbidden || "なし") + " ／ 名前の正規化: " + prof.norm +
    " ／ 権限: " + (prof.model === "posix" ? "rwx ビット" : "属性 (R / H)") + " ／ リンク: " + (prof.links ? "可" : "不可");
  var pb = $("cl-paste");
  pb.disabled = !clClip;
  pb.textContent = clClip ? "ペースト (" + clClip.ids.length + " 件 / " + CL.profile(clClip.fs).volume + " から)" : "ペースト";
  var nodes = st.vols[clCur].slice().sort(function (a, b) { var x = a.name.toLowerCase(), y = b.name.toLowerCase(); return x < y ? -1 : x > y ? 1 : a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
  var body = h("tbody");
  nodes.forEach(function (n) {
    var vw = CL.view(clCur, n), idn = CL.identify(n);
    var box = h("input", { type: "checkbox", "data-id": n.id, "aria-label": n.name + " を選ぶ", on: { change: function () { clSel[n.id] = box.checked; } } });
    box.checked = !!clSel[n.id];
    body.appendChild(h("tr", { style: vw.hidden ? "opacity:.6" : null }, [
      h("td", null, [box]),
      h("td", { text: (n.dir ? "📁 " : n.link ? "🔗 " : "") + n.name + (n.link ? "  → " + n.link : "") }),
      h("td", { text: n.dir ? "フォルダ" : n.link ? "シンボリックリンク" : idn.type + (idn.osText ? " / " + idn.osText : "") }),
      h("td", { class: "mono", text: vw.perm }),
      h("td", { class: "mono", text: vw.shownText }),
      h("td", { class: "muted", text: vw.notes.join(" ／ ") })]));
  });
  var list = clear($("cl-list"));
  if (nodes.length) list.appendChild(h("table", null, [h("thead", null, [h("tr", null, ["", "名前", "種類 / 作成元", prof.model === "posix" ? "権限" : "属性", "更新日時", "クラウドが保持する情報"].map(function (c) { return h("th", { text: c }); }))]), body]));
  else list.appendChild(h("p", { class: "muted", text: "空です。ほかのボリュームからペーストするか、アップロードしてください。" }));
  $("cl-note").textContent = st.unsaved ? "中身が大きいため、この端末には保存していません (アプリを閉じると初期状態に戻ります)。" : "";
}
$("cl-copy").addEventListener("click", function () { var ids = clNeed(); if (ids.length) { clClip = { mode: "copy", fs: clCur, ids: ids }; renderCloud(); } });
$("cl-cut").addEventListener("click", function () { var ids = clNeed(); if (ids.length) { clClip = { mode: "cut", fs: clCur, ids: ids }; renderCloud(); } });
$("cl-paste").addEventListener("click", function () {
  if (!clClip) return;
  var r = CL.paste(clClip.mode, clClip.fs, clClip.ids, clCur);
  clLog([r.pasted + " 件をペースト (改名 " + r.renamed + " / 復元 " + r.restored + ")"].concat(r.log));
  if (clClip.mode === "cut") clClip = null;
  clSel = {}; renderCloud();
});
$("cl-del").addEventListener("click", function () { var ids = clNeed(); if (!ids.length) return; clLog([CL.remove(clCur, ids) + " 件を削除"]); clSel = {}; if (clClip && clClip.fs === clCur) clClip = null; renderCloud(); });
$("cl-reset").addEventListener("click", function () {
  if (!window.confirm("クラウドフォルダーを初期状態に戻します。入れたファイルは消えます。よろしいですか?")) return;
  CL.init(true); clReady = true; clSel = {}; clClip = null; clLog(["初期状態に戻しました。"]); renderCloud();
});
$("cl-up").addEventListener("click", function () { $("cl-file").click(); });
$("cl-file").addEventListener("change", function () {
  var files = Array.prototype.slice.call($("cl-file").files || []), left = files.length, lines = [];
  files.forEach(function (file) {
    var rd = new FileReader();
    rd.onload = function () {
      var bytes = new Uint8Array(rd.result), s = "";
      for (var q = 0; q < bytes.length; q += 8192) s += String.fromCharCode.apply(null, bytes.subarray(q, q + 8192));
      try { var n = CL.add(clCur, file.name, s, {}); lines.push("アップロード: " + file.name + (n.name !== file.name ? " → " + n.name + " (この形式の規則で改名)" : "")); }
      catch (e) { lines.push("✗ " + e.message); }
      if (--left === 0) { CL.save(); clLog(lines); $("cl-file").value = ""; renderCloud(); }
    };
    rd.onerror = function () { lines.push("✗ " + file.name + ": 読み込めません"); if (--left === 0) { CL.save(); clLog(lines); renderCloud(); } };
    rd.readAsArrayBuffer(file);
  });
});
function clFiles() { return clNeed().map(function (id) { return CL.find(clCur, id); }).filter(function (n) { return n && !n.dir && !n.link; }); }
$("cl-down").addEventListener("click", function () { var fl = clFiles(); fl.forEach(function (n) { download(n.name, clBytes(n)); }); if (!fl.length && clPicked().length) toast("フォルダとリンクはダウンロードできません"); });
$("cl-zone").addEventListener("click", function () {
  var fl = clFiles();
  if (!fl.length) return;
  if (fl.some(function (n) { return n.size > 200000; })) { toast("chat で送れるのは 200 KB までです"); return; }
  fl.forEach(function (n) { selected = post("あなた", "クラウドフォルダー (" + CL.profile(clCur).volume + ") からファイルを送ります: " + n.name, { gui: { type: "file", name: n.name, size: n.size, b64: fm.b64enc(clBytes(n)) } }); });
  save(); show("chat"); renderMsgs();
});

/* ---------- 台帳 ---------- */
function renderLedger() {
  var rows = net.ledger.slice(-200).reverse().map(function (f) { return [f[0], f[1] || "", f.slice(2).join("  ")]; });
  clear($("ledger")).appendChild(rows.length ? table(["事実", "対象", "詳細"], rows) : h("p", { class: "muted", text: "まだ何も刻まれていません。" }));
}
$("lg-clear").addEventListener("click", function () {
  if (!window.confirm("この端末に保存した chat の履歴と台帳を消去します。よろしいですか?")) return;
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  location.reload();
});

/* ---------- 起動 ---------- */
load();
renderRooms(); renderMsgs(); chips(); fmTargets();
var zoneArg = (/[#&]zone=([^&]+)/.exec(location.hash) || [])[1];
if (zoneArg) {                                    /* OS の zone:// スキームハンドラから */
  var zp = B.zone.parse(decodeURIComponent(zoneArg));
  if (zp && zp.host === "chat.or.jp") { room = decodeURIComponent(zp.path.split("/")[1] || "広場") || "広場"; chat.room(room); renderRooms(); renderMsgs(); }
  else if (zp) $("say").value = "zone://" + zp.host + zp.path + " をスキャン";
}
show("chat");
})();
