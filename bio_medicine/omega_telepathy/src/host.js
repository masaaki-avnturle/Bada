/* host.js — Ω-Telepathy のホスト (ブラウザ側の土台)
 *
 * アプリの中身は Bada で書かれている (id が app-bada の text/bada スクリプト)。
 * ここにあるのは、Bada から直接は触れないブラウザの機能への取り次ぎだけで、
 * アプリが何をするか (語彙・判定・画面の内容) は一切知らない。
 *
 *   出来事 → Bada:   dispatch(名前, 引数, 値, 時刻)
 *   Bada → 画面:     戻り値の JSON = 指示の並び
 *     ["children", id, 部品…]  ["text", id, 文字]  ["prop"|"attr"|"style", id, 名前, 値]  ["class", id, 名前, 0/1]
 *     ["draw", canvas の id, 描画…]  ["timer", 名前, 引数, ミリ秒, くり返し]  ["camera", 名前, "start"|"stop", …]
 *     ["tone", 名前, [高さ, ミリ秒, …], 音量]  ["listen", 名前, "start"|"stop", [高さ…], ミリ秒, 折り返し]  ["channel", 名前, "open"|"send"|"close", …]
 *     ["store", キー, 値]  ["copy", 文字, 名前]  ["download", ファイル名, 文字]  ["scroll", id]  ["reflow", id]  ["prevent"]
 */
(function () {
  "use strict";
  var PREFIX = "omega_telepathy:", session = null, timers = {}, cams = {}, prevented = false;
  var $ = function (id) { return document.getElementById(id); };

  /* JavaScript の値 → Bada のリテラル */
  function lit(v) {
    if (typeof v === "number") return isFinite(v) ? (v < 0 ? "(0-" + (-v) + ")" : String(v)) : "0";
    if (Array.isArray(v) || (v && v.BYTES_PER_ELEMENT)) return "[" + Array.prototype.map.call(v, lit).join(",") + "]";
    return '"' + String(v == null ? "" : v).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
  }
  function fail(msg) {
    console.error("[Bada] " + msg);
    var box = $("bada-error"); if (box) { box.style.display = ""; box.textContent = "Bada の実行で問題が起きました: " + msg; }
  }
  /* 出来事を Bada に渡し、返ってきた指示を実行する。戻り値 = ["prevent"] があったか */
  var running = false, waiting = [];
  function send(name, arg, value) {
    if (!session) return false;
    /* 指示を実行している最中に起きた出来事は、実行が終わってから順に渡す (指示の順序を乱さない) */
    if (running) { waiting.push([name, arg, value]); return false; }
    var r = session.eval("dispatch(" + lit(name) + "," + lit(arg) + "," + lit(value) + "," + Date.now() + ")");
    if (!r.ok) { fail(r.errors.join(" / ")); return false; }
    var cmds; try { cmds = JSON.parse(r.value); } catch (e) { fail("指示を読めません: " + String(r.value).slice(0, 200)); return false; }
    prevented = false; running = true;
    for (var i = 0; i < cmds.length; i++) { try { run(cmds[i]); } catch (e) { fail(cmds[i][0] + ": " + e.message); } }
    running = false;
    var result = prevented;
    while (waiting.length) { var w = waiting.shift(); send(w[0], w[1], w[2]); }
    return result;
  }

  /* 部品 ( [タグ, [属性, 値, …], [子, …]] または文字列 ) → DOM */
  var EVENTS = { click: 1, input: 1, change: 1, pointerenter: 1, pointerleave: 1 }, FLAGS = { checked: 1, selected: 1, open: 1, disabled: 1 };
  function build(t) {
    if (!Array.isArray(t)) return document.createTextNode(String(t));
    var e = document.createElement(t[0]), a = t[1] || [], kids = t[2] || [], i;
    for (i = 0; i + 1 < a.length; i += 2) attach(e, String(a[i]), a[i + 1]);
    for (i = 0; i < kids.length; i++) e.appendChild(build(kids[i]));
    return e;
  }
  function attach(e, k, v) {
    if (k.slice(0, 3) === "on:" && EVENTS[k.slice(3)]) {
      var cut = String(v).indexOf("|"), name = cut < 0 ? String(v) : String(v).slice(0, cut), arg = cut < 0 ? "" : String(v).slice(cut + 1);
      e.addEventListener(k.slice(3), function () { send(name, arg, e.type === "checkbox" ? (e.checked ? "1" : "0") : (e.value == null ? "" : String(e.value))); });
    } else if (FLAGS[k]) { if (v && v !== "0") { e.setAttribute(k, ""); e[k] = true; } }
    else e.setAttribute(k, String(v));
  }

  function draw(cv, ops) {
    var x = cv.getContext("2d"), W = cv.width, H = cv.height;
    ops.forEach(function (o) {
      if (o[0] === "clear") { x.fillStyle = o[1]; x.fillRect(0, 0, W, H); }
      else if (o[0] === "rect") { x.fillStyle = o[1]; x.fillRect(o[2], o[3], o[4], o[5]); }
      else if (o[0] === "path") { var p = o[3]; x.strokeStyle = o[1]; x.lineWidth = o[2]; x.beginPath(); for (var i = 0; i + 1 < p.length; i += 2) { if (i) x.lineTo(p[i], p[i + 1]); else x.moveTo(p[i], p[i + 1]); } x.stroke(); }
      else if (o[0] === "label") { x.fillStyle = o[1]; x.font = o[2]; x.fillText(o[3], o[4], o[5]); }
      else if (o[0] === "gray") {            /* 明るさの配列 (w×h) を拡大して描く */
        var w = o[1], h = o[2], px = o[3], id = x.createImageData(w, h), tmp = document.createElement("canvas");
        for (var k = 0; k < w * h; k++) { id.data[k * 4] = id.data[k * 4 + 1] = id.data[k * 4 + 2] = px[k]; id.data[k * 4 + 3] = 255; }
        tmp.width = w; tmp.height = h; tmp.getContext("2d").putImageData(id, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(tmp, o[4], o[5], o[6], o[7]);
      }
    });
  }

  function stopTimer(name) { if (timers[name]) { (timers[name].repeat ? clearInterval : clearTimeout)(timers[name].id); delete timers[name]; } }
  function stopCamera(name) {
    var c = cams[name]; if (!c) return; delete cams[name]; clearInterval(c.timer);
    if (c.stream) c.stream.getTracks().forEach(function (t) { t.stop(); });
    if (c.video) c.video.remove();
  }
  /* カメラ: 映像の中央を 32×32 にして、重み付きの明るさ (0〜255) の配列を一定間隔で Bada に渡す */
  function startCamera(name, ms, mode, size, wr, wg, wb) {
    stopCamera(name);
    var c = cams[name] = { timer: 0, stream: null, video: null };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { delete cams[name]; send(name, "error", "この環境ではカメラを使えません"); return; }
    navigator.mediaDevices.getUserMedia({ video: true }).then(function (stream) {
      if (cams[name] !== c) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      var v = document.createElement("video"); v.playsInline = true; v.muted = true; v.style.display = "none"; document.body.appendChild(v);
      c.stream = stream; c.video = v; v.srcObject = stream;
      return v.play().then(function () {
        if (cams[name] !== c) return;
        var cv = document.createElement("canvas"); cv.width = 32; cv.height = 32; var x = cv.getContext("2d", { willReadFrequently: true });
        send(name, "ready", "");
        c.timer = setInterval(function () {
          if (!v.videoWidth) return;
          var side = mode === "frac" ? Math.min(v.videoWidth, v.videoHeight) * size : size;
          x.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, 32, 32);
          var d = x.getImageData(0, 0, 32, 32).data, px = new Array(1024);
          for (var i = 0; i < 1024; i++) px[i] = Math.round(wr * d[i * 4] + wg * d[i * 4 + 1] + wb * d[i * 4 + 2]);
          send(name, "frame", px);
        }, ms);
      });
    }).catch(function (e) { stopCamera(name); send(name, "error", e && e.message ? e.message : String(e)); });
  }

  /* 音: 決まった高さの音を順に出す / 決まった高さの強さ (dB) を一定間隔で Bada に渡す。意味づけは Bada がする */
  var audio = null, tones = {}, ears = {}, wires = {};
  function audioCtx() {
    if (!audio) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error("この環境では音を扱えません"); audio = { ctx: new AC() }; audio.loop = audio.ctx.createGain(); }
    if (audio.ctx.state === "suspended") audio.ctx.resume();
    return audio;
  }
  function stopTone(name) { var t = tones[name]; if (!t) return; delete tones[name]; try { t.osc.onended = null; t.osc.stop(); } catch (e) {} }
  function playTones(name, seq, gain) {
    stopTone(name); if (!seq || !seq.length) return;
    var a; try { a = audioCtx(); } catch (e) { send(name, "error", e.message); return; }
    var osc = a.ctx.createOscillator(), g = a.ctx.createGain(), t = a.ctx.currentTime + 0.05;
    g.gain.setValueAtTime(0, a.ctx.currentTime); g.gain.setValueAtTime(gain, t);
    for (var i = 0; i + 1 < seq.length; i += 2) { osc.frequency.setValueAtTime(seq[i], t); t += seq[i + 1] / 1000; }
    g.gain.setValueAtTime(0, t);
    osc.connect(g); g.connect(a.ctx.destination); g.connect(a.loop);
    tones[name] = { osc: osc };
    osc.onended = function () { if (tones[name] && tones[name].osc === osc) { delete tones[name]; send(name, "done", ""); } };
    osc.start(); osc.stop(t + 0.05);
  }
  function stopListen(name) {
    var e = ears[name]; if (!e) return; delete ears[name]; clearInterval(e.timer);
    if (e.stream) e.stream.getTracks().forEach(function (t) { t.stop(); });
    try { if (e.src) e.src.disconnect(e.an); } catch (err) {}
  }
  function startListen(name, freqs, ms, loop) {
    stopListen(name);
    var a; try { a = audioCtx(); } catch (err) { send(name, "error", err.message); return; }
    var e = ears[name] = { timer: 0, stream: null, src: null, an: a.ctx.createAnalyser() };
    e.an.fftSize = 2048; e.an.smoothingTimeConstant = 0;
    var begin = function () {
      var buf = new Float32Array(e.an.frequencyBinCount), hz = a.ctx.sampleRate / e.an.fftSize;
      send(name, "ready", "");
      e.timer = setInterval(function () {
        e.an.getFloatFrequencyData(buf);
        var out = freqs.map(function (f) { var b = Math.round(f / hz), m = Math.max(buf[b - 1], buf[b], buf[b + 1]); return isFinite(m) ? Math.round(m) : -200; });
        send(name, "levels", out);
      }, ms);
    };
    if (loop) { e.src = a.loop; a.loop.connect(e.an); begin(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { stopListen(name); send(name, "error", "この環境ではマイクを使えません"); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      if (ears[name] !== e) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      e.stream = stream; e.src = a.ctx.createMediaStreamSource(stream); e.src.connect(e.an); begin();
    }).catch(function (err) { stopListen(name); send(name, "error", err && err.message ? err.message : String(err)); });
  }
  /* 同じ端末の中の線: 数の配列だけを、同じアプリの別の窓に渡す */
  function closeWire(name) { if (wires[name]) { try { wires[name].close(); } catch (e) {} delete wires[name]; } }
  function openWire(name, label) {
    closeWire(name);
    if (typeof BroadcastChannel === "undefined") { send(name, "error", "BroadcastChannel がありません"); return; }
    var ch = wires[name] = new BroadcastChannel(label);
    ch.onmessage = function (ev) { if (wires[name] === ch && Array.isArray(ev.data) && ev.data.every(function (x) { return typeof x === "number"; })) send(name, "data", ev.data); };
  }

  function run(c) {
    var e;
    switch (c[0]) {
      case "children": e = $(c[1]); if (e) { e.textContent = ""; c[2].forEach(function (t) { e.appendChild(build(t)); }); } break;
      case "text": e = $(c[1]); if (e) e.textContent = c[2]; break;
      case "prop": e = $(c[1]); if (e) e[c[2]] = c[3]; break;
      case "attr": e = $(c[1]); if (e) e.setAttribute(c[2], c[3]); break;
      case "style": e = $(c[1]); if (e) e.style[c[2]] = c[3]; break;
      case "class": e = $(c[1]); if (e) e.classList.toggle(c[2], !!c[3]); break;
      case "scroll": e = $(c[1]); if (e) e.scrollTop = e.scrollHeight; break;
      case "reflow": e = $(c[1]); if (e) void e.offsetHeight; break;
      case "draw": e = $(c[1]); if (e) draw(e, c[2]); break;
      case "prevent": prevented = true; break;
      case "timer": (function (name, arg, ms, repeat) {
        stopTimer(name); if (ms < 0) return;
        var fire = function () { if (!repeat) delete timers[name]; send(name, arg, ""); };
        timers[name] = { repeat: !!repeat, id: repeat ? setInterval(fire, ms) : setTimeout(fire, ms) };
      })(c[1], c[2], c[3], c[4]); break;
      case "camera": if (c[2] === "start") startCamera(c[1], c[3], c[4], c[5], c[6], c[7], c[8]); else stopCamera(c[1]); break;
      case "tone": playTones(c[1], c[2], c[3]); break;
      case "listen": if (c[2] === "start") startListen(c[1], c[3], c[4], c[5]); else stopListen(c[1]); break;
      case "channel": if (c[2] === "open") openWire(c[1], c[3]); else if (c[2] === "send") { if (wires[c[1]]) wires[c[1]].postMessage(c[3]); } else closeWire(c[1]); break;
      case "store": try { localStorage.setItem(PREFIX + c[1], c[2]); } catch (err) {} break;
      case "copy": (function (text, name) {
        try { navigator.clipboard.writeText(text).then(function () { send(name, "ok", ""); }, function () { send(name, "ng", ""); }); } catch (err) { send(name, "ng", ""); }
      })(c[1], c[2]); break;
      case "download": (function (file, text) {
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = file; document.body.appendChild(a); a.click(); a.remove();
      })(c[1], c[2]); break;
      default: fail("知らない指示: " + c[0]);
    }
  }

  function start() {
    var src = $("app-bada").textContent;
    session = BadaLang.createSession({ maxSteps: 1e300 });
    var r = session.eval(src);
    if (!r.ok) { session = null; fail(r.errors.slice(0, 5).join(" / ")); return; }
    var stored = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(PREFIX) === 0) stored.push([k.slice(PREFIX.length), localStorage.getItem(k)]); } } catch (e) {}
    send("host.init", stored, "");
    /* 物理キーボード: どう扱うかは Bada が決める */
    document.addEventListener("keydown", function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return;
      if (send("core.keydown", ev.key, ev.target && ev.target.tagName ? ev.target.tagName : "")) ev.preventDefault();
    });
  }
  /* 検査や調べものの窓口: Bada の式を評価する (例: OmegaBada.eval("MSG[0]").value) */
  window.OmegaBada = { eval: function (src) { return session ? session.eval(src) : null; }, version: function () { return BadaLang.VERSION; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
