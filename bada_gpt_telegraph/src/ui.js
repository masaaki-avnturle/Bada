/*
 * ui.js — BadaGPT電信 の画面 (DOM)。engine/comprehend/generate/paper の純ロジックを配線する。
 *
 * 「電信して錬成」で badagpt.bada を Bada インタプリタが実行し、
 * Tele:: (電信) と GPT:: (BadaGPT) の各命令が順に画面の各段を駆動する。
 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var isCordova = !!window.cordova;
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem("bgt:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("bgt:" + k, JSON.stringify(v)); } catch (e) { /* 保存不可 */ } }
  };
  $("ver").textContent = BGT_VERSION;

  /* ───────── 例文 ───────── */
  var EXAMPLES = [
    ["📚 読書記録", "読んだ本を管理したい。項目はタイトル、著者、読了日、評価、感想。評価順に並べ替えたい。青いダークなデザインで、スマホとWindowsで使いたい。"],
    ["💴 家計簿", "毎月の家計簿をつけたい。支出と収入を記録してグラフで見たい。緑色で明るいデザインにして、CSVで書き出せるように。"],
    ["🍅 勉強セット", "勉強用にポモドーロタイマーと単語帳クイズ、それとToDoリストが欲しい。音で知らせて。Linuxでも使いたい。"],
    ["⚛ 量子と電信", "量子もつれのベル状態を試せる回路と、モールスで電信を打てる画面を一つのアプリに。紫のデザインで。"],
    ["🎨 子供向け", "子供と遊べるお絵かきとサイコロのアプリを作って。ピンク色で。"]
  ];
  EXAMPLES.forEach(function (ex) {
    var b = document.createElement("span"); b.className = "chip"; b.textContent = ex[0];
    b.onclick = function () { $("thought").value = ex[1]; };
    $("examples").appendChild(b);
  });
  $("thought").value = LS.get("draft", "");
  $("thought").oninput = function () { LS.set("draft", this.value); };
  $("author").value = LS.get("author", "");
  $("author").oninput = function () { LS.set("author", this.value); };

  /* ───────── 音声入力 (対応環境のみ) ───────── */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    $("voiceBtn").classList.remove("hidden");
    $("voiceBtn").onclick = function () {
      var r = new SR(); r.lang = "ja-JP"; r.interimResults = false;
      r.onresult = function (e) { var t = e.results[0][0].transcript; $("thought").value += ($("thought").value ? "\n" : "") + t; LS.set("draft", $("thought").value); };
      r.onerror = function (e) { $("modemStat").textContent = "音声入力を使えません: " + e.error; };
      r.start(); $("modemStat").textContent = "🎙 話してください…";
    };
  }

  /* ───────── Android の実行時権限 ───────── */
  function androidPerm(name) {
    return new Promise(function (resolve) {
      var P = isCordova && window.cordova.plugins && window.cordova.plugins.permissions;
      if (!P) return resolve(true);
      P.requestPermission(P[name], function (s) { resolve(!!(s && s.hasPermission)); }, function () { resolve(false); });
    });
  }

  /* ───────── FSK 音響電信: スマホ ⇄ アプリで依頼文を送受信 ───────── */
  var AC = null;
  function ctx() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; }
  var spec2 = $("spectrum"), sx = spec2.getContext("2d");
  function drawWave(d) {
    var W = spec2.clientWidth, H = 60, dpr = window.devicePixelRatio || 1;
    if (spec2.width !== W * dpr) { spec2.width = W * dpr; spec2.height = H * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    sx.clearRect(0, 0, W, H); sx.strokeStyle = "rgba(123,224,192,.85)"; sx.beginPath();
    var step = Math.max(1, Math.floor(d.length / W));
    for (var x = 0; x < W; x++) { var y = H / 2 - (d[x * step] || 0) * H * 0.45; if (x) sx.lineTo(x, y); else sx.moveTo(x, y); }
    sx.stroke();
  }
  $("sendFskBtn").onclick = function () {
    var text = $("thought").value.trim();
    if (!text) { $("modemStat").textContent = "依頼文が空です。"; return; }
    var c = ctx(), s = fskModulate(text, c.sampleRate), buf = c.createBuffer(1, s.length, c.sampleRate);
    buf.getChannelData(0).set(s);
    var src = c.createBufferSource(); src.buffer = buf; src.connect(c.destination); src.start();
    $("spectrum").classList.remove("hidden");
    var i = 0, chunk = Math.round(c.sampleRate * 0.05);
    var iv = setInterval(function () { if (i + chunk >= s.length) { clearInterval(iv); return; } drawWave(s.subarray(i, i + chunk)); i += chunk; }, 50);
    $("modemStat").textContent = "🔊 電信中… " + (s.length / c.sampleRate).toFixed(1) + " 秒 (FSK 1000/1600 Hz · 100 baud)。相手の BadaGPT電信で「受信」してください。電話のスピーカー越しでも届きます。";
    src.onended = function () { $("modemStat").textContent = "送信完了。"; };
  };
  var mic = null, proc = null, msrc = null, rec = [], live = 0;
  function merged() { var n = 0; rec.forEach(function (a) { n += a.length; }); var o = new Float32Array(n), k = 0; rec.forEach(function (a) { o.set(a, k); k += a.length; }); return o; }
  function gotText(t) { $("thought").value = t; LS.set("draft", t); $("modemStat").innerHTML = "✓ 電信を受信しました (" + t.length + " 文字)。「電信して錬成」で錬成できます。"; }
  $("listenBtn").onclick = function () {
    androidPerm("RECORD_AUDIO").then(function () {
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    }).then(function (stream) {
      var c = ctx(); mic = stream; msrc = c.createMediaStreamSource(stream); proc = c.createScriptProcessor(4096, 1, 1); rec = []; live = 0;
      proc.onaudioprocess = function (e) {
        var d = e.inputBuffer.getChannelData(0); rec.push(new Float32Array(d)); drawWave(d);
        if (++live % 12 === 0) {
          var all = merged(), tail = all.length > c.sampleRate * 30 ? all.subarray(all.length - c.sampleRate * 30) : all;
          var t = fskDemodulate(tail, c.sampleRate); if (t) gotText(t);
        }
      };
      msrc.connect(proc); proc.connect(c.destination);
      $("spectrum").classList.remove("hidden"); $("listenBtn").classList.add("hidden"); $("stopBtn").classList.remove("hidden");
      $("modemStat").textContent = "🎙 受信中… スマホの BadaGPT電信で「この依頼を電信で送る」を押してください。";
    }).catch(function (e) { $("modemStat").innerHTML = "<span class=err>マイクを開始できません: " + escapeHtml(e.message || e) + "</span>"; });
  };
  $("stopBtn").onclick = function () {
    try { proc.disconnect(); msrc.disconnect(); mic.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* 既に停止 */ }
    $("listenBtn").classList.remove("hidden"); $("stopBtn").classList.add("hidden");
    var t = fskDemodulate(merged(), (AC && AC.sampleRate) || 44100);
    if (t) gotText(t); else $("modemStat").textContent = "復号できませんでした (音量・距離・雑音を確認して再試行してください)。";
  };

  /* ───────── 電信アニメーション ───────── */
  var cv = $("stage"), cx = cv.getContext("2d"), anim = { t: 0, prog: -1, n: 5, done: false };
  function draw() {
    var dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = 190;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    anim.t += 0.03; var t = anim.t;
    cx.clearRect(0, 0, W, H);
    var sx0 = 50, rx = W - 50, my = H * 0.48, mx = W / 2;
    cx.save(); cx.translate(mx, my); cx.lineWidth = 1.5;
    for (var k = 0; k < anim.n; k++) {
      var a0 = k / anim.n * Math.PI * 2, a1 = (k + 2) / anim.n * Math.PI * 2, hue = 200 + (k * 40) % 140;
      cx.strokeStyle = "hsla(" + hue + ",85%,68%,.85)"; cx.beginPath();
      for (var u = 0; u <= 1.0001; u += 0.05) {
        var a = a0 + (a1 - a0) * u, rr = 34 * (1 + 0.18 * Math.sin(u * Math.PI * 2 + t * 2 + k));
        var px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.62; if (u === 0) cx.moveTo(px, py); else cx.lineTo(px, py);
      }
      cx.stroke();
    }
    cx.restore();
    cx.strokeStyle = "rgba(120,200,255,.5)"; cx.lineWidth = 1.1;
    for (var s = -1; s <= 1; s += 2) {
      cx.beginPath();
      for (var x = sx0; x < mx - 40; x += 4) { var ph = (x - sx0) / 40; cx.lineTo(x, my + s * 9 * Math.sin(ph * 2 - t * 4)); }
      cx.stroke();
    }
    cx.strokeStyle = "rgba(123,224,192,.85)"; cx.lineWidth = 1.4; cx.beginPath();
    for (var x2 = mx + 40; x2 < rx; x2 += 2) cx.lineTo(x2, my + 13 * Math.sin((x2 - mx) * 0.2 - t * 6));
    cx.stroke();
    if (anim.prog >= 0) {
      var p = Math.min(1, anim.prog), qx = sx0 + (rx - sx0) * p, qy = my - 30 * Math.sin(p * Math.PI);
      cx.save(); cx.shadowColor = "rgba(255,220,140,.9)"; cx.shadowBlur = 14; cx.fillStyle = "rgba(255,230,160,.95)";
      cx.beginPath(); cx.arc(qx, qy, 5.5, 0, 7); cx.fill(); cx.restore();
    }
    function node(x, live) { cx.save(); cx.shadowColor = "rgba(143,208,255,.7)"; cx.shadowBlur = 14; cx.fillStyle = live ? "rgba(92,208,138,.95)" : "rgba(143,208,255,.85)"; cx.beginPath(); cx.arc(x, my, 9, 0, 7); cx.fill(); cx.restore(); }
    node(sx0, false); node(rx, anim.done);
    cx.fillStyle = "rgba(168,190,228,.75)"; cx.font = "10px system-ui"; cx.textAlign = "center";
    cx.fillText("思考入力", sx0, my + 28); cx.fillText("Jones 量子チャンネル", mx, my + 56); cx.fillText("BadaGPT", rx, my + 28);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  /* ───────── パイプライン ───────── */
  var STEP_NAMES = [["encode", "符号化"], ["knot", "結び目"], ["teleport", "量子転送"], ["graviton", "搬送波"], ["send", "配信"],
    ["comprehend", "全体把握"], ["plan", "設計"], ["generate", "生成"], ["verify", "検証"], ["paper", "論文"]];
  function renderSteps(state) {
    $("steps").innerHTML = STEP_NAMES.map(function (s) { return '<span class="' + (state[s[0]] || "") + '">' + s[1] + "</span>"; }).join("");
  }
  renderSteps({});
  var bada = null;
  function blog(line) {
    if (line) bada.out.push(line);
    $("bconsole").textContent = "BADA ▸ " + bada.out.slice(-40).join("\n");
    $("bconsole").scrollTop = $("bconsole").scrollHeight;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var cur = null; /* { spec, gen, ver, paper, metrics, engine, runtime } */

  function renderSpec(spec) {
    var fk = Object.keys(spec.features);
    var h = '<div class="cov"><div style="width:' + Math.round(spec.coverage * 100) + '%"></div></div>' +
      '<div class="muted">節の網羅率 <b style="color:#eaf4ff">' + Math.round(spec.coverage * 100) + "%</b> (" +
      spec.clauses.filter(function (c) { return c.hits.length; }).length + " / " + spec.clauses.length + " 節)</div>" +
      '<dl class="spec" style="margin-top:10px">' +
      "<dt>題名</dt><dd>" + escapeHtml(spec.title) + "</dd>" +
      "<dt>目的</dt><dd>" + escapeHtml(spec.purpose || "—") + "</dd>" +
      "<dt>モジュール</dt><dd>" + spec.modules.map(function (m) { return '<span class="pill" title="' + escapeHtml(m.reason) + '">' + m.icon + " " + escapeHtml(m.id === "records" ? spec.entity + "の管理" : m.label) + "</span>"; }).join("") + "</dd>" +
      (spec.fields.length && spec.modules.some(function (m) { return m.id === "records"; }) ?
        "<dt>データ項目</dt><dd>" + spec.fields.map(function (f) { return '<span class="pill">' + escapeHtml(f.name) + " : " + (TYPE_JA[f.type] || f.type) + "</span>"; }).join("") + "</dd>" : "") +
      "<dt>機能</dt><dd>" + (fk.length ? fk.map(function (k) { return '<span class="pill' + (spec.features[k].assumed ? " as" : "") + '" title="' + escapeHtml(spec.features[k].reason) + '">' + escapeHtml(spec.features[k].label) + "</span>"; }).join("") : "—") + "</dd>" +
      '<dt>見た目</dt><dd><span class="pill" style="border-color:' + spec.theme.accent + ";color:" + spec.theme.accent + '">● ' + (spec.theme.accentName || "標準") + "</span>" +
      '<span class="pill">' + (spec.theme.mode === "light" ? "ライト" : "ダーク") + "</span></dd>" +
      "<dt>対象</dt><dd>" + spec.platforms.map(function (p) { return '<span class="pill">' + PLATFORM_JA[p] + "</span>"; }).join("") + "</dd>" +
      "</dl>" +
      "<table><tr><th>#</th><th>節 (原文)</th><th>対応付け</th></tr>" +
      spec.clauses.map(function (c, i) {
        return "<tr><td>" + (i + 1) + "</td><td>" + escapeHtml(c.text) + '</td><td class="' + (c.hits.length ? "ok" : "ng") + '">' + escapeHtml(c.hits.length ? c.hits.join(" / ") : "未解釈 (要望メモとして保持)") + "</td></tr>";
      }).join("") + "</table>" +
      (spec.assumptions.length ? '<div class="muted" style="margin-top:8px">仮定: ' + spec.assumptions.map(escapeHtml).join("<br>") + "</div>" : "");
    $("specView").innerHTML = h;
  }

  /* 生成アプリをサンドボックスで実行し、実行時エラーを拾う */
  var probeWait = null;
  window.addEventListener("message", function (e) {
    if (!e.data || !e.data.bgt || !probeWait) return;
    if (e.data.bgt === "err") probeWait.errors.push(e.data.msg);
    if (e.data.bgt === "ok") { var w = probeWait; probeWait = null; w.resolve(w.errors); }
  });
  function runPreview(html) {
    var probe = "<script>addEventListener('error',function(e){parent.postMessage({bgt:'err',msg:String(e.message)},'*')});" +
      "addEventListener('load',function(){setTimeout(function(){parent.postMessage({bgt:'ok'},'*')},500)});<\/script>";
    var withProbe = html.replace(/<head>/i, "<head>" + probe);
    return new Promise(function (resolve) {
      probeWait = { errors: [], resolve: resolve };
      $("preview").srcdoc = withProbe;
      setTimeout(function () { if (probeWait) { var w = probeWait; probeWait = null; w.resolve(w.errors.length ? w.errors : null); } }, 4000);
    });
  }

  function claudeGenerate(spec) {
    var key = LS.get("apiKey", ""), model = LS.get("model", "claude-opus-5-5");
    var req = claudeRequest({ apiKey: key, model: model, spec: spec, effort: "high" });
    var st = sseNew();
    return fetch(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(req.body) }).then(function (res) {
      if (!res.ok) return res.text().then(function (t) { throw new Error("HTTP " + res.status + ": " + t.slice(0, 200)); });
      var reader = res.body.getReader(), dec = new TextDecoder();
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return st;
          sseFeed(st, dec.decode(r.value, { stream: true }));
          $("genInfo").textContent = "Claude 生成中… " + st.text.length + " 文字";
          return pump();
        });
      }
      return pump();
    }).then(function (s) {
      if (s.error) throw new Error(s.error);
      if (s.stop === "refusal") throw new Error("Claude が依頼を辞退しました" + (s.stopDetails && s.stopDetails.category ? " (" + s.stopDetails.category + ")" : ""));
      if (s.stop === "max_tokens") throw new Error("出力が上限で途切れました");
      var html = extractHtml(s.text);
      if (!html) throw new Error("HTML 文書が返りませんでした");
      return { html: html, engine: model };
    });
  }

  async function go(specOverride) {
    /* specOverride: 会話台帳の投影 (ledger.js)。ボタンから呼ばれたときはクリックイベントが入るので、仕様の形のときだけ使う */
    var override = specOverride && Array.isArray(specOverride.modules) ? specOverride : null;
    var text = $("thought").value.trim();
    if (!text) { $("specView").innerHTML = '<span class="err">依頼文 (思考入力) を書いてください。</span>'; return; }
    $("goBtn").disabled = true; $("goBtn").textContent = "電信中…";
    var state = {}; renderSteps(state);
    var M = telegraphMetrics(text), queue = [];
    anim.n = M.n; anim.prog = -1; anim.done = false;
    bada = new BadaInterp(function (ns, cmd) { queue.push(cmd); });
    var prog = BADAGPT_PROGRAM.replace(/^set entropy .*$/m, "set entropy = " + M.H.toFixed(4)).replace(/^set crossings .*$/m, "set crossings = " + M.n);
    try { bada.run(prog); } catch (e) { bada.out.push("! " + e.message); }
    /* 実行トレースは命令が画面を駆動するのに合わせて 1 行ずつ表示する */
    var trace = bada.out.slice(), tr = 0;
    while (tr < trace.length && !/^(Tele|GPT)::/.test(trace[tr])) tr++;
    bada.out = trace.slice(0, tr); blog();
    try {
      for (var qi = 0; qi < queue.length; qi++) {
        var cmd = queue[qi];
        state[cmd] = "run"; renderSteps(state); blog(trace[tr++]);
        if (cmd === "encode") { $("m-h").textContent = M.H.toFixed(3) + " bit"; $("m-xi").textContent = M.xi.toFixed(4); $("m-morse").textContent = M.morse; await sleep(220); }
        else if (cmd === "knot") { $("m-n").textContent = M.n + " / " + M.v2.toFixed(3); $("m-k").textContent = M.bracket; await sleep(220); }
        else if (cmd === "teleport") { $("m-fid").textContent = (M.fidelity * 100).toFixed(2) + "%"; await sleep(220); }
        else if (cmd === "graviton") { $("m-car").textContent = (M.carrierHz / 1e9).toFixed(3) + " GHz"; await sleep(160); }
        else if (cmd === "send") { for (var p = 0; p <= 1; p += 0.05) { anim.prog = p; await sleep(30); } anim.done = true; }
        else if (cmd === "comprehend") { cur = { metrics: M, spec: override || comprehend(text) }; renderSpec(cur.spec); await sleep(150); }
        else if (cmd === "plan") { blog("  → " + cur.spec.modules.map(function (m) { return m.id; }).join(" + ") + (cur.spec.fields.length ? " · fields " + cur.spec.fields.length : "")); await sleep(150); }
        else if (cmd === "generate") {
          $("genCard").classList.remove("hidden");
          var local = generateApp(cur.spec);
          cur.gen = local; cur.engine = "BadaGPT電信 内蔵エンジン (オフライン・規則ベース)";
          if (LS.get("apiKey", "")) {
            $("genInfo").textContent = "Claude に接続中…";
            try {
              var c = await claudeGenerate(cur.spec), cv2 = verifyApp(c.html, null);
              if (cv2.ok) { cur.gen = { html: c.html, slug: local.slug, file: local.file, modules: local.modules, bytes: utf8(c.html).length, lines: c.html.split("\n").length }; cur.engine = c.engine; }
              else blog("  ! Claude の出力が検証に不合格のため内蔵エンジンの結果を使います");
            } catch (e) { blog("  ! Claude: " + e.message + " — 内蔵エンジンの結果を使います"); }
          }
          $("genInfo").textContent = cur.engine + " · " + Math.round(cur.gen.bytes / 1024) + " KB · " + cur.gen.lines + " 行";
        }
        else if (cmd === "verify") {
          cur.ver = verifyApp(cur.gen.html, cur.spec);
          var errs = await runPreview(cur.gen.html);
          cur.runtime = errs === null ? { ok: true, detail: "読み込み完了の応答待ちがタイムアウト (エラーなし)" } : { ok: !errs.length, detail: errs.length ? errs[0] : "エラー 0 件" };
          $("checks").innerHTML = cur.ver.checks.concat([{ name: "実行時エラー (プレビュー)", ok: cur.runtime.ok, detail: cur.runtime.detail }]).map(function (c) {
            return '<li class="' + (c.ok ? "ok" : "ng") + '">' + escapeHtml(c.name) + ' <span class="muted">— ' + escapeHtml(c.detail) + "</span></li>";
          }).join("");
          if (!cur.ver.ok || !cur.runtime.ok) { state[cmd] = "fail"; renderSteps(state); continue; }
        }
        else if (cmd === "paper") {
          cur.paper = writePaper(cur.spec, cur.gen, cur.ver, { author: $("author").value.trim(), metrics: M, engine: cur.engine, runtime: cur.runtime, silent: lastSilent });
          cur.pdf = null;
          $("paperView").innerHTML = mdToHtml(cur.paper); $("paperCard").classList.remove("hidden");
        }
        state[cmd] = "done"; renderSteps(state);
      }
      renderCode();
      renderBuildCard();
      blog("✓ 錬成完了: " + cur.spec.title);
      var hist = LS.get("history", []);
      hist.unshift({ t: Date.now(), title: cur.spec.title, input: text, coverage: cur.spec.coverage });
      LS.set("history", hist.slice(0, 30)); renderHist();
    } catch (e) {
      blog("! " + (e && e.message || e));
    }
    $("goBtn").disabled = false; $("goBtn").textContent = "⚡ 電信して錬成 (Bada 実行)";
  }
  $("goBtn").onclick = go;

  $("vPhone").onclick = function () { $("preview").classList.add("phone"); this.classList.add("on"); $("vWide").classList.remove("on"); };
  $("vWide").onclick = function () { $("preview").classList.remove("phone"); this.classList.add("on"); $("vPhone").classList.remove("on"); };

  /* ───────── 保存 ───────── */
  function saveBytes(name, bytes, mime) {
    if (isCordova && window.resolveLocalFileSystemURL && window.cordova.file) {
      var dir = window.cordova.file.externalDataDirectory || window.cordova.file.dataDirectory;
      return new Promise(function (resolve, reject) {
        window.resolveLocalFileSystemURL(dir, function (d) {
          d.getFile(name, { create: true }, function (fe) {
            fe.createWriter(function (w) {
              w.onwriteend = function () { resolve("保存しました: " + fe.nativeURL.replace(/^file:\/\//, "")); };
              w.onerror = reject; w.write(new Blob([bytes], { type: mime }));
            }, reject);
          }, reject);
        }, reject);
      });
    }
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return Promise.resolve("保存しました: " + name);
  }
  function report(p) {
    p.then(function (m) { $("outState").textContent = m; },
      function (e) { $("outState").innerHTML = "<span class=err>保存に失敗: " + escapeHtml(e && (e.message || e.code) || String(e)) + "</span>"; });
  }
  $("dlHtml").onclick = function () { if (cur && cur.gen) report(saveBytes(cur.gen.file + ".html", utf8(cur.gen.html), "text/html")); };
  $("dlMd").onclick = function () { if (cur && cur.paper) report(saveBytes(cur.gen.file + "-paper.md", utf8(cur.paper), "text/markdown")); };
  $("dlZip").onclick = function () {
    if (!cur || !cur.gen) return;
    report(saveBytes(cur.gen.file + "-project.zip", zipBuild(projectFiles(cur.spec, cur.gen.html, cur.paper)), "application/zip"));
  };
  $("dlPdf").onclick = function () {
    if (!cur || !cur.paper) return;
    if (!cur.pdf) cur.pdf = pdfFromJpegs(renderPages(cur.paper), cur.gen.slug);
    report(saveBytes(cur.gen.file + "-paper.pdf", cur.pdf, "application/pdf"));
  };

  /* ═══ ⑥ ソースコード化 ═══ */
  $("codeLang").innerHTML = CODE_LANGS.map(function (l) { return '<option value="' + l.id + '">' + l.label + "</option>"; }).join("");
  var codeGen = null;
  function renderCode() {
    if (!cur || !cur.spec) return;
    $("codeCard").classList.remove("hidden");
    codeGen = generateSource(cur.spec, $("codeLang").value);
    $("codeView").textContent = codeGen.files[0].data;
    $("codeNote").textContent = codeGen.note;
  }
  $("codeLang").onchange = renderCode;
  $("dlCode").onclick = function () {
    if (!cur || !cur.spec) return;
    if (!codeGen) renderCode();
    report(saveBytes(cur.gen.file + "." + codeGen.ext, utf8(codeGen.files[0].data), "text/plain"));
  };
  $("dlCodeZip").onclick = function () {
    if (!cur || !cur.spec) return;
    report(saveBytes(cur.gen.file + "-source.zip", zipBuild(sourceProject(cur.spec)), "application/zip"));
  };

  /* ═══ ⑦ 自動コンパイル (GitHub へプッシュ → Actions がビルド → 進行を見守る) ═══ */
  window.BGT_POLL_MS = window.BGT_POLL_MS || 15000;
  $("ghToken").value = LS.get("ghToken", ""); $("ghRepo").value = LS.get("ghRepo", ""); $("ghRemember").checked = !!LS.get("ghToken", "");
  function buildLog(m) { var el = $("buildLog"); el.textContent += (el.textContent === "待機中…" ? "" : "\n") + m; if (el.textContent.indexOf("待機中…") === 0) el.textContent = m; el.scrollTop = el.scrollHeight; }
  function renderBuildCard() {
    if (!cur || !cur.spec) return;
    $("buildCard").classList.remove("hidden");
    var srcs = CODE_LANGS.map(function (l) { return generateSource(cur.spec, l.id); });
    $("buildPre").innerHTML = precompileChecks(cur.spec, cur.gen.html, srcs).map(function (c) {
      return '<li class="' + (c.ok ? "ok" : "ng") + '">' + escHtml(c.name) + (c.note ? ' <span class="muted">— ' + escHtml(c.note) + "</span>" : "") + "</li>";
    }).join("");
  }
  function jobsHtml(jobs) {
    return jobs.map(function (j) { var cls = j.status !== "completed" ? "run" : j.conclusion === "success" ? "done" : "fail"; return '<span class="' + cls + '">' + escHtml(j.name) + "</span>"; }).join("");
  }
  var buildPolling = null;
  $("buildBtn").onclick = async function () {
    if (!cur || !cur.gen) return;
    var token = $("ghToken").value.trim(), repo = $("ghRepo").value.trim();
    LS.set("ghRepo", repo); LS.set("ghToken", $("ghRemember").checked ? token : "");
    if (!token || !/^[\w.-]+\/[\w.-]+$/.test(repo)) { $("buildOut").innerHTML = '<span class="err">GitHub トークンと owner/name 形式のリポジトリを入れてください。</span>'; return; }
    $("buildBtn").disabled = true; $("buildLog").textContent = "待機中…"; $("buildJobs").innerHTML = ""; $("buildOut").textContent = "";
    clearInterval(buildPolling);
    try {
      var kit = buildKit(cur.spec, cur.gen.html, cur.paper || "");
      buildLog("一式を組み立て: " + kit.files.length + " ファイル (apps/" + kit.slug + "/ + " + kit.workflowPath + ")");
      var pushed = await githubPush({ fetch: fetch.bind(window), token: token, repo: repo, branch: "main", files: kit.files, createIfMissing: $("ghCreate").checked, private: $("ghPrivate").checked,
        message: "BadaGPT電信: " + cur.spec.title + " を生成 (思考入力 → 文章 → ソースコード → 自動コンパイル)", log: buildLog });
      buildLog("✓ プッシュしました: " + pushed.sha.slice(0, 7));
      $("buildOut").innerHTML = '<a href="' + pushed.commitUrl + '" target="_blank" rel="noopener">コミット</a> ・ <a href="' + pushed.actionsUrl + '" target="_blank" rel="noopener">Actions で進行を見る</a>';
      var started = Date.now(), run = null;
      buildLog("Actions の起動を待っています…");
      buildPolling = setInterval(async function () {
        try {
          if (!run || run.status !== "completed") run = await findRun({ fetch: fetch.bind(window), token: token, repo: repo, sha: pushed.sha, workflowPath: kit.workflowPath });
          if (!run) { if (Date.now() - started > 3 * 60000) { clearInterval(buildPolling); buildLog("! ワークフローが起動しませんでした。リポジトリの Actions が有効か、トークンに Workflows 権限があるか確認してください。"); $("buildBtn").disabled = false; } return; }
          var jobs = await runJobs({ fetch: fetch.bind(window), token: token, repo: repo, runId: run.id });
          $("buildJobs").innerHTML = jobsHtml(jobs);
          if (run.status !== "completed") { buildLog("ビルド中… (" + jobs.filter(function (j) { return j.status === "completed"; }).length + "/" + jobs.length + " ジョブ完了) " + Math.round((Date.now() - started) / 1000) + " 秒"); if (Date.now() - started > 25 * 60000) { clearInterval(buildPolling); buildLog("! 25 分を超えました。Actions のページで続きを確認してください。"); $("buildBtn").disabled = false; } return; }
          clearInterval(buildPolling);
          var arts = await runArtifacts({ fetch: fetch.bind(window), token: token, repo: repo, runId: run.id });
          var rel = await releaseAssets({ fetch: fetch.bind(window), token: token, repo: repo, tag: kit.releaseTag });
          if (run.conclusion === "success") {
            buildLog("✓ コンパイル完了 (" + Math.round((Date.now() - started) / 1000) + " 秒)。アーティファクト " + arts.length + " 件・Release 資産 " + rel.length + " 件");
            $("buildOut").innerHTML = "<b>完成しました。</b><br>" +
              (rel.length ? "📦 <b>直リンク (ログイン不要・Release " + escHtml(kit.releaseTag) + ")</b>: " + rel.map(function (a) { return '<a href="' + a.url + '" target="_blank" rel="noopener">' + escHtml(a.name) + "</a> (" + Math.round(a.size / 1e6) + " MB)"; }).join(" ・ ") + "<br>" : "") +
              '⚙️ <a href="' + run.url + '" target="_blank" rel="noopener">Actions の実行ページ</a> の Artifacts: ' + arts.map(function (a) { return escHtml(a.name) + " (" + Math.round(a.size / 1e6) + " MB)"; }).join(" ・ ");
          } else {
            buildLog("✗ ビルドが失敗しました (" + run.conclusion + ")。");
            $("buildOut").innerHTML = '<span class="err">失敗したジョブ: ' + escHtml(jobs.filter(function (j) { return j.conclusion && j.conclusion !== "success"; }).map(function (j) { return j.name; }).join(", ") || "不明") + '</span> ・ <a href="' + run.url + '" target="_blank" rel="noopener">ログを見る</a>';
          }
          $("buildBtn").disabled = false;
        } catch (e) { clearInterval(buildPolling); buildLog("! " + (e.message || e)); $("buildBtn").disabled = false; }
      }, window.BGT_POLL_MS);
    } catch (e) {
      buildLog("! " + (e.message || e));
      $("buildOut").innerHTML = '<span class="err">' + escHtml(e.message || String(e)) + "</span>" + (/(401|403|404)/.test(e.message || "") ? "<br>トークンの権限 (Contents / Workflows の書き込み、Actions の読み取り) と対象リポジトリを確認してください。" : "");
      $("buildBtn").disabled = false;
    }
  };
  /* Cordova: 外部リンクは端末のブラウザで開く */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[target=_blank]");
    if (a && isCordova && window.cordova.InAppBrowser) { e.preventDefault(); window.cordova.InAppBrowser.open(a.href, "_system"); }
  });

  /* 論文を A4 画像ページに描く (日本語は端末のフォントで描画) */
  function renderPages(md) {
    var W = 1190, H = 1684, Mg = 100, pages = [], c, x, y;
    var FONT = "'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP','Noto Serif CJK JP',serif";
    var GOTH = "'Hiragino Kaku Gothic ProN','Yu Gothic','Noto Sans JP','Noto Sans CJK JP',sans-serif";
    var st = {
      h1: { f: "bold 40px " + GOTH, lh: 58, before: 10 }, h2: { f: "bold 32px " + GOTH, lh: 48, before: 22 },
      h3: { f: "bold 27px " + GOTH, lh: 40, before: 14 }, p: { f: "24px " + FONT, lh: 40, before: 8 },
      li: { f: "24px " + FONT, lh: 38, before: 2, indent: 34 }, quote: { f: "23px " + FONT, lh: 36, before: 2, indent: 24 },
      code: { f: "20px monospace", lh: 30, before: 8, indent: 16 }, table: { f: "20px " + GOTH, lh: 32, before: 8 }, hr: { f: "20px sans-serif", lh: 24, before: 8 }
    };
    function newPage() { c = document.createElement("canvas"); c.width = W; c.height = H; x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.fillStyle = "#111"; x.textBaseline = "top"; y = Mg; pages.push(c); }
    function wrap(text, maxW) {
      var out = [];
      String(text).split("\n").forEach(function (para) {
        var line = "";
        for (var i = 0; i < para.length; i++) {
          var ch = para[i];
          if (x.measureText(line + ch).width > maxW && line) {
            var sp = line.lastIndexOf(" ");
            if (/[A-Za-z0-9]/.test(ch) && sp > 0 && line.length - sp < 20) { out.push(line.slice(0, sp)); line = line.slice(sp + 1); } else { out.push(line); line = ""; }
          }
          line += ch;
        }
        out.push(line);
      });
      return out;
    }
    newPage();
    mdBlocks(md).forEach(function (b) {
      var s = st[b.type] || st.p, ind = s.indent || 0;
      x.font = s.f; y += s.before;
      if (b.type === "hr") { if (y + s.lh > H - Mg) newPage(); x.fillRect(Mg, y + 10, W - 2 * Mg, 1); y += s.lh; return; }
      if (b.type === "table") {
        /* 「#」列は細く、残りを等分 */
        var cols = b.rows[0] ? b.rows[0].length : 1, narrow = b.rows[0] && b.rows[0][0] === "#" ? 56 : 0;
        var cw = (W - 2 * Mg - narrow) / (cols - (narrow ? 1 : 0));
        var colX = function (ci) { return Mg + (narrow && ci > 0 ? narrow + (ci - 1) * cw : ci * cw); };
        var colW = function (ci) { return narrow && ci === 0 ? narrow : cw; };
        b.rows.forEach(function (r, ri) {
          x.font = (ri === 0 ? "bold " : "") + s.f;
          var cellLines = r.map(function (cell, ci) { return wrap(stripInline(cell), colW(ci) - 14); });
          var hgt = Math.max.apply(null, cellLines.map(function (l) { return l.length; })) * s.lh + 8;
          if (y + hgt > H - Mg) { newPage(); x.font = (ri === 0 ? "bold " : "") + s.f; }
          if (ri === 0) { x.fillStyle = "#eef1f6"; x.fillRect(Mg, y, W - 2 * Mg, hgt); x.fillStyle = "#111"; }
          cellLines.forEach(function (ls, ci) { ls.forEach(function (ln, li) { x.fillText(ln, colX(ci) + 6, y + 4 + li * s.lh); }); });
          y += hgt; x.fillStyle = "#ccd"; x.fillRect(Mg, y, W - 2 * Mg, 1); x.fillStyle = "#111";
        });
        return;
      }
      var text = b.type === "code" ? b.text : stripInline(b.text);
      wrap(text, W - 2 * Mg - ind - 16).forEach(function (ln, i) {
        if (y + s.lh > H - Mg) { newPage(); x.font = s.f; }
        if (b.type === "code") { x.fillStyle = "#f1f3f7"; x.fillRect(Mg + ind - 10, y - 4, W - 2 * Mg - ind + 10, s.lh); x.fillStyle = "#111"; }
        if (b.type === "quote") { x.fillStyle = "#9ab"; x.fillRect(Mg, y - 2, 4, s.lh); x.fillStyle = "#345"; }
        if (b.type === "li" && i === 0) x.fillText("・", Mg + 4, y);
        x.fillText(ln, Mg + ind, y); x.fillStyle = "#111"; y += s.lh;
      });
    });
    pages.forEach(function (pc, i) { var px = pc.getContext("2d"); px.font = "18px sans-serif"; px.fillStyle = "#888"; px.textAlign = "center"; px.fillText((i + 1) + " / " + pages.length, W / 2, H - 60); });
    return pages.map(function (pc) { return { w: W, h: H, jpeg: base64ToBytes(pc.toDataURL("image/jpeg", 0.9).split(",")[1]) }; });
  }

  /* ───────── 履歴 ───────── */
  function renderHist() {
    var h = LS.get("history", []);
    $("hist").innerHTML = h.length ? "" : '<div class="muted">まだありません。</div>';
    h.forEach(function (it) {
      var d = document.createElement("div");
      d.innerHTML = "<span>📨</span><b>" + escapeHtml(it.title) + "</b><i>" + Math.round(it.coverage * 100) + "% · " + new Date(it.t).toLocaleString("ja-JP") + "</i>";
      d.onclick = function () { $("thought").value = it.input; LS.set("draft", it.input); window.scrollTo(0, 0); };
      $("hist").appendChild(d);
    });
  }
  renderHist();

  /* ───────── 設定 ───────── */
  $("model").innerHTML = CLAUDE_MODELS.map(function (m) { return '<option value="' + m.id + '">' + m.label + "</option>"; }).join("");
  $("model").value = LS.get("model", "claude-opus-5-5");
  function keyState() { $("keyState").textContent = LS.get("apiKey", "") ? "キー保存済み — Claude で生成します" : "キーなし — 内蔵エンジンで生成します"; }
  $("saveKey").onclick = function () { LS.set("apiKey", $("apiKey").value.trim()); LS.set("model", $("model").value); $("apiKey").value = ""; keyState(); };
  $("clearKey").onclick = function () { LS.set("apiKey", ""); keyState(); };
  keyState();

  /* ═════════════ 💬 BadaGPT チャット (ChatGPT 版) ═════════════ */
  function qsa2(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function chatAdd(who, text, src) {
    var d = document.createElement("div"); d.className = "cmsg " + who;
    d.innerHTML = (src ? '<span class="src">' + escHtml(src) + "</span>" : "") + escHtml(text);
    $("chat-log").appendChild(d); $("chat-log").scrollTop = $("chat-log").scrollHeight; return d;
  }
  /* 会話台帳 (ledger.js): 追記のみ。localStorage に保存し、その投影が「いまの仕様」になる */
  var conv = new Ledger(LS.get("ledger", []) || []);
  function ledgerSave() { LS.set("ledger", conv.toJSON()); }
  function ledgerRender(proj) {
    $("ledger-sum").textContent = "事実 " + conv.size() + " 件 · 発話 " + conv.turns() + " 回" + (proj ? " · いまの仕様「" + proj.title + "」" : "");
    var rows = [];
    if (proj) {
      var fx = Object.keys(proj.features).filter(function (k) { return !proj.features[k].assumed; });
      rows.push({ label: "いまの仕様", value: proj.title, meant: proj.modules.map(function (m) { return m.icon + " " + (m.id === "records" ? proj.entity + "の管理" : m.label); }).join("・") + (fx.length ? " / 機能 " + fx.map(function (k) { return proj.features[k].label; }).join("・") : "") + (proj.fields.length && proj.modules.some(function (m) { return m.id === "records"; }) ? " / 項目 " + proj.fields.map(function (f) { return f.name; }).join("・") : "") + " / " + proj.platforms.join("・") });
      rows.push({ label: "除外 (台帳に残る)", value: String(proj.ledger.excluded.length), meant: proj.ledger.excluded.map(function (e) { return e.label; }).join("・") || "なし" });
      var pe = proj.ledger.priorEntropy;
      rows.push({ label: "未知事前の H", value: pe[pe.length - 1].toFixed(2) + " bit", meant: "モジュールへの信念: 一様 " + pe[0].toFixed(2) + " bit から証拠で尖る → " + pe.slice(1).map(function (x) { return x.toFixed(2); }).join(" → ") });
    }
    $("ledger-spec").innerHTML = rows.length ? rows.map(function (r) { return '<div class="rrow"><i>' + escHtml(r.label) + '</i><b>' + escHtml(r.value) + '</b><span>' + escHtml(r.meant) + "</span></div>"; }).join("") : '<div class="muted">まだ発話がありません (「やり直し」の後は、その地平から先が投影されます)。</div>';
    $("ledger-facts").innerHTML = conv.read().slice(-40).map(function (f) {
      var s = "#" + f.t + " " + f.kind;
      if (f.kind === "say") s += " [" + f.src + "] " + f.text;
      else if (f.kind === "spec") { var fe = f.features.filter(function (x) { return !x.assumed; }); s += " +" + f.modules.map(function (m) { return m.id; }).join(",") + (fe.length ? " feat " + fe.map(function (x) { return x.id; }).join(",") : "") + (f.platforms.length ? " plat " + f.platforms.join(",") : "") + (f.fields.length ? " fields " + f.fields.length : ""); }
      else if (f.kind === "exclude") s += " −" + f.target + ":" + f.id + " (「" + f.by + "」)";
      else if (f.kind === "field") s += " " + (f.op === "add" ? "+" : "−") + "項目 " + f.name;
      else if (f.kind === "forge") s += " 「" + f.title + "」 " + Math.round(f.coverage * 100) + "% " + (f.ok ? "合格" : "要確認");
      return "<div>" + escHtml(s) + "</div>";
    }).join("") || '<div class="muted">(空)</div>';
  }
  $("ledger-new").onclick = function () {
    if (conv.size()) { var arc = LS.get("ledgerArchive", []) || []; arc.push({ at: Date.now(), facts: conv.toJSON() }); while (arc.length > 5) arc.shift(); LS.set("ledgerArchive", arc); }
    conv = new Ledger([]); ledgerSave(); ledgerRender(null); chatAdd("bot", "新しい会話を始めました (前の台帳は保管しました)。");
  };
  var chatBusy = false;
  async function chatHandle(text, src) {
    if (chatBusy) return;
    chatAdd("me", text, src || "文字");
    /* OS 生成の要望 (Windows / Longhorn / 9wm / BadaOS / 量子OS) は BadaOS カードへ (honest banner つき) */
    if (/(windows|ウィンドウズ|longhorn|ロングホーン|9wm|w9wm|ubuntu|ウブントゥ|gnome|グノーム|mlterm|badaos|bada\s*os|量子\s*os|オペレーティング|デスクトップ環境)/i.test(text) && /(作|つく|生成|ほし|欲し|build|make|create|起動|アレンジ|入れて|追加|で$|ください|して)/i.test(text)) {
      var wantsW9 = /(9wm|w9wm)/i.test(text), isLonghorn = /(longhorn|ロングホーン)/i.test(text);
      var isUB = /(ubuntu|ウブントゥ|gnome|グノーム|mlterm)/i.test(text);
      /* Ubuntu + w9wm、または単独の w9wm/9wm (Longhorn 指定なし) → Ubuntu のアプリ一式を w9wm で */
      if ((isUB && wantsW9) || (wantsW9 && !isLonghorn)) {
        chatAdd("bot", "本物の w9wm / Ubuntu / mlterm ではありません (w9wm は 9wm 由来の WM、Ubuntu は Canonical、mlterm は原作者のもの)。それらに着想した独自の BadaOS Ubuntu × w9wm を生成して ⑪ で起動します。mlterm と Ubuntu 標準アプリ一式を、9wm の操作 (何もない所を押してメニュー、New で掃いて端末、current だけ枠が太い) と w9wm の仮想デスクトップで動かします。CPU/メモリやウェブ閲覧はモデル (ふり) です。");
        var rw = genBadaOS({ style: "ubuntu-w9wm", scroll: true });
        chatAdd("bot", "BadaOS Ubuntu × w9wm を生成しました。検証 " + (rw.ver.ok ? "合格" : "要確認") + " / Bada " + rw.bada.split("\n").length + " 行 / " + Math.round(utf8(rw.html).length / 1024) + " KB。⑪ のプレビューで動きます: 何もない所 (または上の「☰ メニュー」) でルートメニュー、「New」でマウスを掃くと mlterm、アプリも同じメニューから。上のボタンバーで仮想デスクトップを切り替えます。");
        return;
      }
      if (isUB) {
        chatAdd("bot", "本物の Ubuntu / GNOME / mlterm ではありません (Ubuntu は Canonical、GNOME は GNOME プロジェクト、mlterm は原作者のもの)。それらに着想した独自の BadaOS Ubuntu (GNOME 風) を生成して ⑪ で起動します。mlterm (多言語端末) と、Ubuntu 標準アプリに着想したアプリ一式 (ファイル・テキストエディタ・電卓・画像ビューア・システムモニタ・ソフトウェア・設定・ウェブ・時計・カレンダー) が入ります。CPU/メモリやウェブ閲覧はモデル (ふり) です。");
        var ru = genBadaOS({ style: "ubuntu", scroll: true });
        chatAdd("bot", "BadaOS Ubuntu (GNOME 風) を生成しました。検証 " + (ru.ver.ok ? "合格" : "要確認") + " / Bada " + ru.bada.split("\n").length + " 行 / " + Math.round(utf8(ru.html).length / 1024) + " KB。⑪ のプレビューで動きます: 左上「アクティビティ」でアプリ一覧、左の dock から mlterm や各アプリを開けます。");
        return;
      }
      var isLH = isLonghorn;
      if (isLH) {
        chatAdd("bot", "これは Microsoft Windows Longhorn ではありません (Longhorn は Microsoft の開発コード名)。Longhorn 時代の見た目 (Plex 配色・サイドバー) を、Linux のウィンドウ・マネージャ 9wm / w9wm の操作にアレンジした、独自の BadaOS Longhorn を生成して ⑪ で起動します。ハードウェアを起動する OS ではなく、ブラウザで動く概念実装です。");
        var rl = genBadaOS({ style: "longhorn", scroll: true });
        chatAdd("bot", "BadaOS Longhorn (9wm 風) を生成しました。検証 " + (rl.ver.ok ? "合格" : "要確認") + " / Bada " + rl.bada.split("\n").length + " 行 / " + Math.round(utf8(rl.html).length / 1024) + " KB。⑪ のプレビューで動きます: 何もない所を押すとルートメニュー、「New」でマウスを掃くと矩形の大きさの端末ができ、current のウィンドウだけ枠が太くなります。右のサイドバーで仮想デスクトップ (w9wm) を切り替えられます。");
        return;
      }
      var mv = text.match(/(?:windows|badaos|os)\s*(\d{1,2})/i); var ver = mv ? +mv[1] : 14;
      chatAdd("bot", "これは Microsoft Windows ではありません。独自の BadaOS " + ver + " (Bada で書いた量子スケジュール式デスクトップ環境) を生成して、下の ⑪ で起動します。ハードウェアを起動する OS ではなく、ブラウザで動く概念実装です。");
      var r = genBadaOS({ style: "modern", version: ver, scroll: true });
      chatAdd("bot", "BadaOS " + ver + " を生成しました。検証 " + (r.ver.ok ? "合格" : "要確認") + " / Bada ソース " + r.bada.split("\n").length + " 行 / " + Math.round(utf8(r.html).length / 1024) + " KB。⑪ のプレビューで動きます。「🖥 新しいタブで起動」で全画面、「⤓」でソースと HTML を保存できます。");
      return;
    }
    var route = chatRoute(text, conv.turns() > 0);
    if (route.intent === "forge" || route.intent === "refine") {
      chatBusy = true; var thinking = chatAdd("bot", route.intent === "refine" ? "台帳に積んで、仕様を研ぎ澄まします…" : "承知しました。全体を把握して錬成します…");
      var said = ledgerSay(conv, text, src || "文字"); ledgerSave();
      var proj = projectSpec(conv);
      $("thought").value = proj.input; LS.set("draft", proj.input);
      try {
        await go(proj);
        conv.append({ kind: "forge", turn: said.turn, title: cur.spec.title, modules: cur.spec.modules.map(function (m) { return m.id; }), coverage: cur.spec.coverage, ok: !!(cur.ver && cur.ver.ok) }); ledgerSave();
        thinking.textContent = chatReplyLocal({ intent: route.intent === "refine" ? "refined" : "forged", change: describeTurn(said, cur.spec) }, { spec: cur && cur.spec, ver: cur && cur.ver, ledger: conv });
      } catch (e) { thinking.textContent = "錬成でエラー: " + (e.message || e); }
      ledgerRender(projectSpec(conv));
      chatBusy = false; return;
    }
    if (route.intent === "reset") { conv.append({ kind: "reset" }); ledgerSave(); ledgerRender(null); tpClear(); $("thought").value = ""; }
    if (route.intent === "chat" && LS.get("apiKey", "")) {
      var thinking2 = chatAdd("bot", "…");
      try {
        var req = claudeRequest({ apiKey: LS.get("apiKey", ""), model: LS.get("model", "claude-opus-5-5"), spec: comprehend(text), effort: "low" });
        req.body.system = "You are BadaGPT, a friendly assistant inside the BadaGPT Telegraph app. Reply briefly in Japanese. If the user wants an app, tell them to say 作って.";
        req.body.messages = [{ role: "user", content: text }]; req.body.max_tokens = 1024;
        var res = await fetch(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(req.body) });
        if (!res.ok) throw new Error("HTTP " + res.status);
        var reader = res.body.getReader(), dec = new TextDecoder(), st = sseNew();
        for (;;) { var r = await reader.read(); if (r.done) break; sseFeed(st, dec.decode(r.value, { stream: true })); thinking2.textContent = st.text || "…"; }
        if (!st.text) thinking2.textContent = chatReplyLocal(route);
      } catch (e) { thinking2.textContent = chatReplyLocal(route) + " (Claude: " + (e.message || e) + ")"; }
      return;
    }
    chatAdd("bot", chatReplyLocal(route, { ledger: conv }));
  }
  ledgerRender(projectSpec(conv));
  $("chat-send").onclick = function () { var t = $("chat-in").value.trim(); if (!t) return; $("chat-in").value = ""; chatHandle(t, "文字"); };
  $("chat-in").onkeydown = function (e) { if (e.key === "Enter") $("chat-send").click(); };

  /* ═════════════ ⓪-β Ω-Telephacy (無音の口形 → 語) ═════════════ */
  var tp = { stream: null, timer: null, cal: { base: null, max: null }, lastFeat: null, seq: [], feats: [], restRun: 0, words: [], prevGray: null, lastTokens: [] };
  var tpRoi = $("tp-roi"), tpRx = tpRoi.getContext("2d", { willReadFrequently: true }), tpTh = $("tp-thermal"), tpTx = tpTh.getContext("2d");
  function tpStat(m) { $("tp-stat").textContent = m; }
  function tpAtoms() { return tp.words.filter(function (w) { return w.atom; }).map(function (w) { return w.atom; }); }
  function tpRenderWords() {
    $("tp-words").innerHTML = tp.words.length ? tp.words.map(function (w, i) { return '<span class="schip" data-i="' + i + '" title="' + escHtml(w.visemes) + " · " + escHtml(w.bandName) + '">' + escHtml(w.label || w.visemes) + "</span>"; }).join("") : '<span class="muted">まだ認識していません。</span>';
    $("tp-send").disabled = !tpAtoms().length;
  }
  function tpClear() { tp.words = []; tp.seq = []; tp.feats = []; tpRenderWords(); $("tp-seq").textContent = "—"; }
  /* 語トークンを受け取る (カメラ・辞書 dwell・テスト用フィードの共通の出口) */
  function tpAccept(tok) {
    if (tok.cmd === "forge") { tpSendToChat(); return; }
    if (tok.cmd === "reset") { tpClear(); chatHandle("やり直し", "口形"); return; }
    if (tok.cmd === "undo") { tp.words.pop(); tpRenderWords(); return; }
    if (tok.atom) { tp.words.push(tok); tpRenderWords(); }
    else if (tok.visemes) tpStat("辞書にない口形の列: " + tok.visemes + " (辞書を見て発音してください)");
  }
  function tpSendToChat() {
    /* 主チャネル (内容) = 口形で発音した語。補助チャネル (位相 = 調子) = 画像・体のサイン */
    var main = tp.words.filter(function (w) { return w.atom && w.visemes !== "img"; }).map(function (w) { return w.atom; });
    var imgIds = tp.words.filter(function (w) { return w.atom && w.visemes === "img"; }).map(function (w) { return w.atom; });
    if (!main.length && !imgIds.length) { tpStat("語がまだありません"); return; }
    var mods = []; if (imgIds.length) mods.push({ name: "画像", ids: imgIds }); if (bioAtoms.length) mods.push({ name: "体のサイン", ids: bioAtoms });
    var fz = channelFuse(main, mods), proc = silentProcess(fz.ids, volOpt()); proc.fuse = fz;
    lastSilent = { seq: proc.seq, request: proc.request, document: proc.document, bada: proc.bada, imagery: proc.imagery, tags: proc.tags,
      readout: tp.words.map(function (w) { var th = thermalPath(w.feat ? Math.min(1, w.feat.aperture + w.feat.spread) : 0.5); return { label: "口形 " + w.visemes, value: w.bandName + " / T(2," + th.n + ")", meant: (w.label || "") + " (熱経路 " + th.score.toFixed(2) + " · 微分側 " + th.differentialSide.toFixed(1) + " + 積分側 " + th.integralSide.toFixed(1) + " = x log x " + th.xlogx.toFixed(1) + ")" }; }).concat(fz.readout), features: null, fuse: fz };
    $("silent-out").classList.remove("hidden"); renderReadout(lastSilent.readout);
    $("silent-req").textContent = proc.request; $("silent-doc").innerHTML = mdToHtml(proc.document.markdown); $("silent-bada").textContent = proc.bada; $("silent-imgs").innerHTML = proc.imagery.join("");
    chatHandle(proc.request, "Ω-Telephacy (口形 " + tp.words.length + " 語)");
  }
  /* 1 フレーム (gray w×h) を処理: 口形に分類し、閉じで区切って語にする */
  function tpFrame(gray, w, h, thresh) {
    var raw = lipFeatures(gray, w, h, thresh != null ? thresh : adaptiveThresh(gray));
    tp.lastFeat = raw;
    var f = normalizeFeat(raw, tp.cal), v = classifyViseme(f);
    $("tp-vis").textContent = v; $("tp-feat").textContent = "開き " + f.aperture.toFixed(2) + " · 幅 " + f.spread.toFixed(2) + " · 力 " + f.energy.toFixed(2);
    var th = thermalPath(Math.min(1, f.aperture + f.spread));
    $("tp-band").textContent = BAND_NAMES[dominantBand(f)] + " · T(2," + th.n + ") |V|=" + th.abs.toFixed(2) + " · 微分側 " + th.differentialSide.toFixed(1) + " + 積分側 " + th.integralSide.toFixed(1) + " = x log x " + th.xlogx.toFixed(1) + " · e^{iβH} H=" + th.phase.H.toFixed(2);
    if (v === "C") { tp.restRun++; if (tp.restRun >= 3 && tp.seq.length) { /* 閉じが 3 フレーム (約 0.2 秒) 続いたら語を区切る */ var toks = decodeVisemes(tp.seq.concat(["C"]), tp.feats.concat([f])); tp.seq = []; tp.feats = []; toks.forEach(tpAccept); $("tp-seq").textContent = "—"; } }
    else { tp.restRun = 0; if (!tp.seq.length || tp.seq[tp.seq.length - 1] !== v) { tp.seq.push(v); tp.feats.push(f); } else { tp.feats[tp.feats.length - 1] = f; } $("tp-seq").textContent = tp.seq.join(" → "); }
  }
  function tpDrawThermal(gray, w, h) {
    var img = tpTx.createImageData(w, h);
    for (var i = 0; i < w * h; i++) {
      var motion = tp.prevGray ? Math.abs(gray[i] - tp.prevGray[i]) / 255 : 0, t = Math.min(1, 0.25 * (gray[i] / 255) + 3 * motion), c = cmapThermal(t);
      img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255;
    }
    tpTx.putImageData(img, 0, 0); tp.prevGray = gray;
  }
  $("tp-start").onclick = function () {
    androidPerm("CAMERA").then(function () { return navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } }); }).then(function (stream) {
      tp.stream = stream; var vid = $("tp-video"); vid.srcObject = stream; vid.style.display = ""; vid.play().catch(function () { /* autoplay */ });
      $("tp-start").classList.add("hidden"); $("tp-stop").classList.remove("hidden");
      tpStat("口を枠の中に。較正 (閉じた/開けた) をしてから、口形の列で発音してください。");
      tp.timer = setInterval(function () {
        if (vid.readyState < 2) return;
        /* 口付近 ROI: 映像の中央下寄り (幅 40%・高さ 30%) */
        var vw = vid.videoWidth || 640, vh = vid.videoHeight || 480;
        tpRx.drawImage(vid, vw * 0.3, vh * 0.52, vw * 0.4, vh * 0.3, 0, 0, 64, 48);
        var d = tpRx.getImageData(0, 0, 64, 48).data, gray = new Uint8Array(64 * 48);
        for (var i = 0; i < 64 * 48; i++) gray[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) | 0;
        tpDrawThermal(gray, 64, 48); tpFrame(gray, 64, 48, null);
      }, 66);
    }).catch(function (e) { tpStat("カメラを開始できません: " + (e.message || e)); });
  };
  $("tp-stop").onclick = function () {
    clearInterval(tp.timer); try { tp.stream && tp.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* 既に停止 */ }
    tp.stream = null; $("tp-video").style.display = "none"; $("tp-start").classList.remove("hidden"); $("tp-stop").classList.add("hidden"); tpStat("止めました");
  };
  $("tp-cal-closed").onclick = function () { if (tp.lastFeat) { tp.cal.base = tp.lastFeat; tpStat("較正: 閉じた口を記録 (開き " + tp.lastFeat.aperture.toFixed(2) + ")"); } };
  $("tp-cal-open").onclick = function () { if (tp.lastFeat) { tp.cal.max = tp.lastFeat; tpStat("較正: 開けた口を記録 (開き " + tp.lastFeat.aperture.toFixed(2) + ")"); } };
  /* 辞書 (ホバー滞留 = Ω-Telepathy の dwell でも選べる) */
  (function buildLex() {
    var keys = Object.keys(TELEPHACY_LEXICON);
    $("tp-lex").innerHTML = keys.map(function (k) { var e = TELEPHACY_LEXICON[k]; return '<div class="bciopt" data-k="' + k + '"><b>' + k + "</b> " + escHtml(e.label) + '<span class="hz">' + k.split("").map(function (v) { return VISEME_HINT[v]; }).join(" → ") + '</span><span class="dw"></span></div>'; }).join("");
    var hover = null, hoverT = 0;
    qsa2(".bciopt", $("tp-lex")).forEach(function (el) {
      el.onmouseenter = function () { hover = el; hoverT = performance.now(); };
      el.onmouseleave = function () { if (hover === el) { hover = null; el.querySelector(".dw").style.width = "0"; } };
      el.onclick = function () { var k = el.getAttribute("data-k"), e = TELEPHACY_LEXICON[k]; tpAccept({ visemes: k, atom: e.atom || null, cmd: e.cmd || null, label: e.label, bandName: "—", feat: null }); };
    });
    setInterval(function () {
      if (!hover) return; var p = Math.min(1, (performance.now() - hoverT) / 800); hover.querySelector(".dw").style.width = (p * 100) + "%";
      if (p >= 1) { var el = hover; hover = null; el.querySelector(".dw").style.width = "0"; el.click(); }
    }, 50);
  })();
  $("tp-img").onchange = function () {
    var f = this.files[0]; if (!f) return; var img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = 48; c.height = 48; var x = c.getContext("2d"); x.drawImage(img, 0, 0, 48, 48);
      var r = imageFeatures(x.getImageData(0, 0, 48, 48).data, 48, 48); URL.revokeObjectURL(img.src);
      r.atoms.forEach(function (a) { var e = ATOM_BY_ID[a]; tp.words.push({ visemes: "img", atom: a, label: "画像→" + (e ? e.g : a), bandName: "—", feat: null }); });
      tpRenderWords(); $("tp-imgstat").textContent = "画像: 明るさ " + r.brightness.toFixed(2) + " · 彩度 " + r.saturation.toFixed(2) + " → " + r.atoms.join(", ") + " (内容は読みません)";
    };
    img.src = URL.createObjectURL(f);
  };
  $("tp-send").onclick = tpSendToChat;
  $("tp-clear").onclick = tpClear;
  /* テスト・外部連携用: 合成した口形フレーム列 ({gray,w,h,thresh}) を流し込む */
  window.__telephacyFeed = function (frames) { frames.forEach(function (fr) { tpFrame(fr.gray, fr.w, fr.h, fr.thresh); }); };
  tpRenderWords();

  /* ═════════════ ⓪-α 思考だけで (脳波 BCI) ═════════════ */
  var bci = { src: null, fs: 256, buf: [], mode: "att", stageIdx: 0, sel: {}, scanner: null, timer: null, flickerRaf: null, flickerOn: false, att: NaN, ssvep: NaN, device: null, demoT: 0, demoPlan: null };
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var bcv = $("bci-wave"), bcx = bcv.getContext("2d");
  function bciStat(m) { $("bci-stat").textContent = m; }
  function bciPush(samples) { for (var i = 0; i < samples.length; i++) bci.buf.push(samples[i]); if (bci.buf.length > bci.fs * 4) bci.buf.splice(0, bci.buf.length - bci.fs * 4); }
  function bciDrawWave() {
    var dpr = window.devicePixelRatio || 1, W = bcv.clientWidth, H = 70;
    if (bcv.width !== W * dpr) { bcv.width = W * dpr; bcv.height = H * dpr; bcx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    bcx.clearRect(0, 0, W, H); var tail = bci.buf.slice(-Math.min(bci.buf.length, bci.fs)); if (tail.length < 2) return;
    var mx = 1; tail.forEach(function (v) { mx = Math.max(mx, Math.abs(v)); });
    bcx.strokeStyle = "rgba(185,140,255,.9)"; bcx.lineWidth = 1.2; bcx.beginPath();
    tail.forEach(function (v, i) { var x = i / (tail.length - 1) * W, y = H / 2 - v / mx * (H / 2 - 4); if (i) bcx.lineTo(x, y); else bcx.moveTo(x, y); });
    bcx.stroke();
  }
  function bciStage() { return BCI_STAGES[bci.stageIdx]; }
  function bciRenderOptions() {
    var st = bciStage(); if (!st) { $("bci-stage").textContent = "段階: 完了 — 「錬成」を押すか、脳波で「錬成」が自動で始まります"; $("bci-options").innerHTML = ""; return; }
    $("bci-stage").textContent = "段階 " + (bci.stageIdx + 1) + " / " + BCI_STAGES.length + ": " + st.label;
    $("bci-options").innerHTML = st.options.map(function (id, i) { return '<div class="bciopt" data-id="' + id + '">' + escHtml(bciOptionLabel(id)) + (bci.mode === "ssvep" ? '<span class="hz">' + SSVEP_FREQS[i % SSVEP_FREQS.length] + " Hz</span>" : "") + "</div>"; }).join("");
    bci.scanner = new Scanner(st.options, { stepMs: 3000, thr: +$("bci-thr").value, dwellMs: 1200 });
  }
  function bciRenderPicked() {
    var atoms = bciSelectionsToAtoms(bci.sel);
    $("bci-picked").innerHTML = Object.keys(bci.sel).length ? BCI_STAGES.filter(function (st) { return bci.sel[st.key]; }).map(function (st) { return '<span class="schip">' + escHtml(bciOptionLabel(bci.sel[st.key])) + "</span>"; }).join("") : '<span class="muted">まだ何も選ばれていません。</span>';
    $("bci-send").disabled = !atoms.length;
  }
  function bciSelect(id) {
    var st = bciStage(); if (!st) return;
    bci.sel[st.key] = id; bci.stageIdx++; bciRenderPicked(); bciRenderOptions();
    if (!bciStage()) { bciStat("すべて選びました。錬成します…"); setTimeout(function () { $("bci-send").click(); }, 800); }
  }
  function bciAnalyze(now) {
    var winA = bci.buf.slice(-Math.round(bci.fs * 1.25)), win = bci.buf.slice(-bci.fs * 3);
    var bp = bandPowers(winA, bci.fs); bci.att = attentionIndex(bp);
    $("bci-th").textContent = isFinite(bp.theta) ? bp.theta.toFixed(0) : "—"; $("bci-al").textContent = isFinite(bp.alpha) ? bp.alpha.toFixed(0) : "—"; $("bci-be").textContent = isFinite(bp.beta) ? bp.beta.toFixed(0) : "—";
    var drive = bci.att, st = bciStage();
    if (bci.mode === "ssvep" && st) {
      var d = ssvepDetect(win, bci.fs, SSVEP_FREQS.slice(0, Math.min(st.options.length, SSVEP_FREQS.length))); bci.ssvep = d.freq;
      $("bci-att").textContent = isFinite(d.freq) ? d.freq + " Hz (SNR " + d.snr.toFixed(1) + ")" : "— (SNR " + d.snr.toFixed(1) + ")";
      if (isFinite(d.freq) && bci.scanner) { var idx = SSVEP_FREQS.indexOf(d.freq); if (idx >= 0 && idx < st.options.length) { bci.scanner.i = idx; drive = 1; } else drive = 0; } else drive = 0;
    } else $("bci-att").textContent = isFinite(bci.att) ? (bci.att * 100).toFixed(0) + " / 100" : "—";
    if (!bci.scanner || !st) return;
    var r = bci.scanner.tick(now, drive);
    qsa(".bciopt", $("bci-options")).forEach(function (el) { el.classList.toggle("cur", el.getAttribute("data-id") === r.current); });
    $("bci-prog").style.width = Math.round(r.progress * 100) + "%";
    if (r.selected) bciSelect(r.selected);
  }
  function bciFlicker(ts) {
    if (!bci.flickerOn) return;
    var els = qsa(".bciopt", $("bci-options"));
    els.forEach(function (el, i) { var f = SSVEP_FREQS[i % SSVEP_FREQS.length]; el.classList.toggle("flash", Math.floor(ts * f / 1000 * 2) % 2 === 0); });
    bci.flickerRaf = requestAnimationFrame(bciFlicker);
  }
  function bciStart(label) {
    bci.buf = []; bci.stageIdx = 0; bci.sel = {}; bciRenderPicked(); bciRenderOptions();
    $("bci-stop").classList.remove("hidden"); bciStat(label + " — 選択肢が 3 秒ごとに移ります。選びたいものの間に集中してください (" + (bci.mode === "ssvep" ? "点滅を見つめる" : "集中度がしきい値を超えて 1.2 秒") + ")。");
    clearInterval(bci.timer); bci.timer = setInterval(function () { bciDrawWave(); bciAnalyze(performance.now()); }, 100);
    if (bci.mode === "ssvep") { bci.flickerOn = true; bci.flickerRaf = requestAnimationFrame(bciFlicker); }
  }
  function bciStopAll() {
    clearInterval(bci.timer); bci.timer = null; bci.flickerOn = false; if (bci.flickerRaf) cancelAnimationFrame(bci.flickerRaf);
    try { if (bci.device && bci.device.gatt) bci.device.gatt.disconnect(); } catch (e) { /* 既に切断 */ }
    try { if (bci.reader) { bci.reader.cancel(); } if (bci.port) { bci.port.close(); } } catch (e) { /* 既に閉じた */ }
    bci.device = null; bci.reader = null; bci.port = null; bci.src = null;
    $("bci-stop").classList.add("hidden"); bciStat("切断しました");
  }
  /* デモ: 合成脳波。各段で 2 番目の選択肢の時間に集中が上がる計画 (シミュレーションであることを明示) */
  $("bci-demo").onclick = function () {
    bciStopAll(); bci.src = "demo"; bci.fs = 256; bci.demoT = 0;
    var plan = { domain: "records", object: "book", action: "sort", tone: "cool", scale: "medium", platform: "_all" };
    bci.demoPlan = plan; bciStart("デモ (合成信号)");
    var gen = setInterval(function () {
      if (bci.src !== "demo") { clearInterval(gen); return; }
      var st = bciStage(); var wantIdx = st ? st.options.indexOf(plan[st.key]) : -1;
      var focus = st && bci.scanner && bci.scanner.i === wantIdx && !(performance.now() < bci.scanner.cooldownUntil);
      var tStart = bci.demoT * 0.1; /* 位相をつないで連続した脳波にする (チャンク境界の人工成分を避ける) */
      var chunk = syntheticEEG(bci.fs, 0.1, { t0: tStart, attention: focus ? [[tStart, tStart + 1]] : [], seed: (bci.demoT * 7919) | 0, ssvepHz: (bci.mode === "ssvep" && focus) ? SSVEP_FREQS[wantIdx % SSVEP_FREQS.length] : 0 });
      bci.demoT++; bciPush(chunk);
    }, 100);
  };
  /* Muse (Web Bluetooth) */
  $("bci-muse").onclick = async function () {
    if (!navigator.bluetooth) { bciStat("この環境は Web Bluetooth に対応していません (Windows/Linux 版か Chrome で)"); return; }
    try {
      bciStopAll(); bci.fs = MUSE.FS;
      var dev = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: "Muse" }], optionalServices: [MUSE.SERVICE] });
      bci.device = dev; var server = await dev.gatt.connect(); var svc = await server.getPrimaryService(MUSE.SERVICE);
      var ctrl = await svc.getCharacteristic(MUSE.CONTROL);
      var eeg = await svc.getCharacteristic(MUSE.EEG[0]); /* TP9: 後頭に近く SSVEP が出やすい */
      await eeg.startNotifications();
      eeg.addEventListener("characteristicvaluechanged", function (e) { var d = museDecodeEEG(new Uint8Array(e.target.value.buffer)); bciPush(d.samples); });
      await ctrl.writeValue(museCommand("h")); await ctrl.writeValue(museCommand("p21")); await ctrl.writeValue(museCommand("s")); await ctrl.writeValue(museCommand("d"));
      bci.src = "muse"; bciStart("Muse 接続 (" + dev.name + ")");
    } catch (e) { bciStat("Muse に接続できません: " + (e.message || e)); }
  };
  /* OpenBCI Cyton (Web Serial) */
  $("bci-obci").onclick = async function () {
    if (!navigator.serial) { bciStat("この環境は Web Serial に対応していません (Windows/Linux 版か Chrome で)"); return; }
    try {
      bciStopAll(); bci.fs = OPENBCI.FS;
      var port = await navigator.serial.requestPort(); await port.open({ baudRate: 115200 }); bci.port = port;
      var w = port.writable.getWriter(); await w.write(new Uint8Array([0x62])); w.releaseLock(); /* 'b' = ストリーム開始 */
      bci.src = "openbci"; bciStart("OpenBCI Cyton 接続");
      var reader = port.readable.getReader(); bci.reader = reader; var carry = new Uint8Array(0);
      (async function pump() {
        for (;;) {
          var r = await reader.read(); if (r.done) break;
          var merged = new Uint8Array(carry.length + r.value.length); merged.set(carry); merged.set(r.value, carry.length);
          var frames = openbciDecode(merged); bciPush(frames.map(function (f) { return f.channels[0]; }));
          var used = frames.length * 33; carry = merged.slice(Math.max(0, merged.length - (merged.length - used) % 33 - 33));
        }
      })().catch(function (e) { bciStat("Serial 読み取りが止まりました: " + (e.message || e)); });
    } catch (e) { bciStat("OpenBCI に接続できません: " + (e.message || e)); }
  };
  $("bci-stop").onclick = bciStopAll;
  $("bci-mode-att").onclick = function () { bci.mode = "att"; this.classList.add("on"); $("bci-mode-ssvep").classList.remove("on"); bci.flickerOn = false; bciRenderOptions(); };
  $("bci-mode-ssvep").onclick = function () { bci.mode = "ssvep"; this.classList.add("on"); $("bci-mode-att").classList.remove("on"); bciRenderOptions(); if (bci.timer) { bci.flickerOn = true; bci.flickerRaf = requestAnimationFrame(bciFlicker); } };
  $("bci-thr").oninput = function () { $("bci-thr-v").textContent = (+this.value).toFixed(2); if (bci.scanner) bci.scanner.thr = +this.value; };
  $("bci-reset").onclick = function () { bci.stageIdx = 0; bci.sel = {}; bciRenderPicked(); bciRenderOptions(); };
  $("bci-send").onclick = function () {
    var atoms = bciSelectionsToAtoms(bci.sel); if (!atoms.length) return;
    bciStopAll();
    silentSeq = atoms.slice(); saveSeq(); renderStrip();
    var proc = silentProcess(atoms, volOpt());
    lastSilent = { seq: proc.seq, request: proc.request, document: proc.document, bada: proc.bada, imagery: proc.imagery, tags: proc.tags, readout: [{ label: "入力", value: "脳波 (BCI)", meant: "声・絵・文字なしに、注意を向けて選んだ " + atoms.length + " 個の選択" }], features: null };
    $("silent-out").classList.remove("hidden"); renderReadout(lastSilent.readout);
    $("silent-req").textContent = proc.request; $("silent-doc").innerHTML = mdToHtml(proc.document.markdown); $("silent-bada").textContent = proc.bada; $("silent-imgs").innerHTML = proc.imagery.join("");
    $("silent-doc-sum").textContent = "📖 思いを展開した文章 (" + proc.document.chars.toLocaleString("ja-JP") + " 字)";
    $("thought").value = proc.request; LS.set("draft", proc.request);
    go();
  };
  bciRenderOptions(); bciRenderPicked();

  /* ═════════════ ⓪-γ 位相核 — 文献 (paper/references/) の検証できる数理 (phasecore.js) ═════════════ */
  (function () {
    var pi10 = partialIntegration(10), z100 = zeroCount(100), ph = nsPhase(0.5, 1);
    var demo = channelFuse(["book", "records", "sort"], [{ name: "体のサイン", ids: ["calm"] }, { name: "画像", ids: ["warm", "vivid"] }]);
    var rows = [
      { label: "系 2 (文献 02)", value: pi10.sum.toFixed(4), meant: "∫₁¹⁰ log t dt (積分側) + ∫₁¹⁰ t d(log t) (微分側) = 10 log 10 = " + pi10.xlogx.toFixed(4) + " (残差 " + pi10.residual.toExponential(1) + ")" },
      { label: "N(T) (文献 01 定理 I-10)", value: z100.main.toFixed(2), meant: "x log x − x + 7/8, x = 100/2π → ζ の零点の個数 N(100) = 29 (古典・Riemann–von Mangoldt)" },
      { label: "e^{iβH} (文献 04)", value: "|·| = " + ph.abs.toFixed(0), meant: "素数ゲームの H(1/2) = " + ph.H.toFixed(3) + " · 単位絶対値なので零点を保存する (文献 03 原理 1)" },
      { label: "位相融合 (文献 03 / 14)", value: "|q̂−a| " + demo.maxDev.toExponential(1), meant: "📖 ▤ ⇅ + 体のサイン calm + 画像 warm,vivid → 内容 q̂ = a (零を保存)、調子 " + demo.tone + " を位相から読み出し" }
    ];
    $("pc-checks").innerHTML = rows.map(function (r) { return '<div class="rrow"><i>' + escHtml(r.label) + '</i><b>' + escHtml(r.value) + '</b><span>' + escHtml(r.meant) + "</span></div>"; }).join("");
    var cls = { "証明済": "ok", "古典・検証済": "ok", "古典": "ok", "未検証": "warn", "予想 (未解決)": "warn" };
    $("pc-claims").innerHTML = "<table><tr><th>式</th><th>標識</th><th>文献</th><th>本アプリでの扱い</th></tr>" + FRAMEWORK_CLAIMS.map(function (c) {
      return "<tr><td>" + escHtml(c.label) + '</td><td><span class="st ' + (cls[c.status] || "") + '">' + escHtml(c.status) + "</span></td><td>" + escHtml(c.ref) + "</td><td>" + escHtml(c.note) + "</td></tr>"; }).join("") + "</table>";
    $("pc-refs").innerHTML = REFERENCE_DOCS.map(function (d) { return "<li>" + escHtml(d.title) + ' <span class="muted">(' + escHtml(d.file) + (d.year !== "—" ? " · " + escHtml(d.year) : "") + ")</span></li>"; }).join("");
  })();

  /* ═════════════ ⓪ サイレント・トーク (非言語思考入力) ═════════════ */
  var lastSilent = null;
  var CAT_LABEL = { tone: "感情・質感", domain: "領域", object: "対象", action: "動作", scale: "分量", platform: "環境" };
  var silentSeq = LS.get("silentSeq", []);
  function buildPalette() {
    var cats = {};
    SILENT_ATOMS.forEach(function (a) { (cats[a.cat] = cats[a.cat] || []).push(a); });
    var html = "";
    ["tone", "domain", "object", "action", "scale", "platform"].forEach(function (c) {
      if (!cats[c]) return;
      html += '<div class="spal-grp"><span class="lbl">' + CAT_LABEL[c] + '</span><div class="gl">' +
        cats[c].map(function (a) { return '<div class="sglyph" data-id="' + a.id + '" title="' + a.id + '">' + a.g + "</div>"; }).join("") + "</div></div>";
    });
    $("silent-palette").innerHTML = html;
    $("silent-palette").onclick = function (e) {
      var t = e.target.closest(".sglyph"); if (!t) return;
      silentSeq.push(t.getAttribute("data-id")); saveSeq(); renderStrip();
    };
  }
  function saveSeq() { LS.set("silentSeq", silentSeq); }
  function renderStrip() {
    var el = $("silent-strip");
    if (!silentSeq.length) { el.innerHTML = '<span class="muted">グリフをタップして並べてください。</span>'; return; }
    el.innerHTML = silentSeq.map(function (id, i) { var a = ATOM_BY_ID[id]; return '<span class="schip" data-i="' + i + '" title="タップで削除">' + (a ? a.g : "?") + "</span>"; }).join("");
    el.onclick = function (e) { var t = e.target.closest(".schip"); if (!t) return; silentSeq.splice(+t.getAttribute("data-i"), 1); saveSeq(); renderStrip(); };
  }
  buildPalette(); renderStrip();
  $("silent-undo").onclick = function () { silentSeq.pop(); saveSeq(); renderStrip(); };
  $("silent-clear").onclick = function () { silentSeq = []; saveSeq(); renderStrip(); };

  /* 🫀 体のサイン: 本人の指先 PPG (カメラ) と呼吸 (マイク) → 気分の tone アトムとしてだけ添える */
  var bioAtoms = [], bioReadout = [], bioLast = null, bioStream = null, bioTimer = null, bioProc = null, bioSrc = null;
  var bwave = $("bio-wave"), bwx = bwave.getContext("2d");
  function bioStat(m) { $("bio-stat").textContent = m; }
  function drawBioWave(samples) {
    var dpr = window.devicePixelRatio || 1, W = bwave.clientWidth, H = 72;
    if (bwave.width !== W * dpr) { bwave.width = W * dpr; bwave.height = H * dpr; bwx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    bwx.clearRect(0, 0, W, H); if (samples.length < 2) return;
    var tail = samples.slice(-Math.min(samples.length, 300)), mn = Infinity, mx = -Infinity;
    tail.forEach(function (s) { mn = Math.min(mn, s.v); mx = Math.max(mx, s.v); });
    bwx.strokeStyle = "rgba(92,208,138,.9)"; bwx.lineWidth = 1.2; bwx.beginPath();
    tail.forEach(function (s, i) { var x = i / (tail.length - 1) * W, y = H - 6 - (mx > mn ? (s.v - mn) / (mx - mn) : 0.5) * (H - 12); if (i) bwx.lineTo(x, y); else bwx.moveTo(x, y); });
    bwx.stroke();
  }
  function bioCleanup() {
    clearInterval(bioTimer); bioTimer = null;
    try { bioProc && bioProc.disconnect(); bioSrc && bioSrc.disconnect(); } catch (e) { /* 既に停止 */ }
    try { bioStream && bioStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* 既に停止 */ }
    bioStream = null; $("bio-video").style.display = "none"; $("bio-start").classList.remove("hidden"); $("bio-stop").classList.add("hidden");
  }
  function bioFinish(ppg, mic) {
    bioCleanup();
    var r = ppgAnalyze(ppg), breath = breathAnalyze(mic), calm = calmIndex(r.rmssd, breath);
    bioLast = { bpm: r.bpm, rmssd: r.rmssd, breath: breath, calm: calm };
    $("bio-bpm").textContent = isFinite(r.bpm) ? Math.round(r.bpm) + " bpm" : "—";
    $("bio-rmssd").textContent = isFinite(r.rmssd) ? Math.round(r.rmssd) + " ms" : "—";
    $("bio-breath").textContent = isFinite(breath) ? breath.toFixed(1) + " 回/分" : "—";
    $("bio-calm").textContent = isFinite(calm) ? Math.round(calm) + " / 100" : "—";
    var b = bioToAtoms(bioLast);
    if (!b.readout.length) {
      $("bio-readout").innerHTML = '<div class="muted">脈波を検出できませんでした。指先でレンズを軽く覆い、明るい場所でもう一度お試しください (呼吸はマイクの近くで静かに)。</div>';
      $("bio-apply").disabled = true; bioStat("計測できませんでした"); return;
    }
    $("bio-readout").innerHTML = b.readout.map(function (r2) { return '<div class="rrow"><i>' + escHtml(r2.label) + '</i><b>' + escHtml(r2.value) + '</b><span>' + escHtml(r2.meant) + "</span></div>"; }).join("");
    $("bio-apply").disabled = false; bioStat("計測しました (" + ppg.length + " フレーム)");
  }
  $("bio-start").onclick = function () {
    var ppg = [], mic = [], t0 = performance.now(), DUR = 20000;
    androidPerm("CAMERA").then(function () { return androidPerm("RECORD_AUDIO"); }).then(function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 320 }, height: { ideal: 240 } }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    }).then(function (stream) {
      bioStream = stream;
      var vid = $("bio-video"); vid.srcObject = stream; vid.style.display = ""; vid.play().catch(function () { /* autoplay 制限 */ });
      var vt = stream.getVideoTracks()[0];
      if (vt && vt.applyConstraints) vt.applyConstraints({ advanced: [{ torch: true }] }).catch(function () { /* ライト非対応 */ });
      var c = ctx(); bioSrc = c.createMediaStreamSource(stream); bioProc = c.createScriptProcessor(2048, 1, 1);
      bioProc.onaudioprocess = function (e) { var d = e.inputBuffer.getChannelData(0), sum = 0; for (var i = 0; i < d.length; i++) sum += d[i] * d[i]; mic.push({ t: (performance.now() - t0) / 1000, v: Math.sqrt(sum / d.length) }); };
      bioSrc.connect(bioProc); bioProc.connect(c.destination);
      var sc = document.createElement("canvas"); sc.width = 32; sc.height = 24; var sx2 = sc.getContext("2d", { willReadFrequently: true });
      $("bio-start").classList.add("hidden"); $("bio-stop").classList.remove("hidden");
      bioTimer = setInterval(function () {
        var el = performance.now() - t0;
        try {
          sx2.drawImage(vid, 0, 0, 32, 24); var px = sx2.getImageData(0, 0, 32, 24).data, r = 0;
          for (var i = 0; i < px.length; i += 4) r += px[i];
          ppg.push({ t: el / 1000, v: r / (px.length / 4) });
        } catch (e) { /* フレーム未到着 */ }
        drawBioWave(ppg); bioStat("計測中… " + Math.ceil((DUR - el) / 1000) + " 秒 (指先を動かさないで)");
        if (el >= DUR) bioFinish(ppg, mic);
      }, 33);
      $("bio-stop").onclick = function () { bioCleanup(); bioStat("中止しました"); };
    }).catch(function (e) { bioCleanup(); bioStat("カメラ / マイクを開始できません: " + (e && e.message || e)); });
  };
  $("bio-apply").onclick = function () {
    if (!bioLast) return; var b = bioToAtoms(bioLast); bioAtoms = b.atoms; bioReadout = b.readout;
    $("bio-applied").textContent = "添えました: " + bioAtoms.join(", ") + " (気分のヒントのみ)";
  };
  $("bio-clear").onclick = function () { bioAtoms = []; bioReadout = []; $("bio-applied").textContent = "外しました"; };

  /* 🌫 思いを描く面: イメージした思いを連続した動きで入力。正規化した {x,y,t} を記録する。 */
  var gcv = $("silent-field"), gctx = gcv.getContext("2d"), gstrokes = [], gcur = null, gdrawing = false, gstart = 0;
  function gfit() {
    gcv.width = gcv.clientWidth; gcv.height = 240; redrawField();
  }
  function redrawField() {
    gctx.clearRect(0, 0, gcv.width, gcv.height);
    gctx.lineWidth = 2.5; gctx.lineCap = "round"; gctx.lineJoin = "round";
    gstrokes.forEach(function (st, si) {
      gctx.strokeStyle = "hsla(" + (200 + si * 24) % 360 + ",90%,68%,.9)"; gctx.beginPath();
      st.forEach(function (p, i) { var x = p.x * gcv.width, y = p.y * gcv.height; if (i) gctx.lineTo(x, y); else gctx.moveTo(x, y); });
      gctx.stroke();
    });
  }
  function gpt(e) { var r = gcv.getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)), t: (performance.now() - gstart) }; }
  function fieldStat() {
    var n = gstrokes.reduce(function (a, s) { return a + s.length; }, 0);
    $("silent-field-stat").textContent = gstrokes.length ? ("ひと筆 " + gstrokes.length + " 本・点 " + n + " 個を描きました。") : "まだ何も描かれていません。";
  }
  gcv.onpointerdown = function (e) { if (!gstart) gstart = performance.now(); gdrawing = true; gcur = [gpt(e)]; gstrokes.push(gcur); gcv.setPointerCapture(e.pointerId); };
  gcv.onpointermove = function (e) { if (!gdrawing) return; gcur.push(gpt(e)); redrawField(); };
  gcv.onpointerup = gcv.onpointercancel = function () { gdrawing = false; fieldStat(); };
  $("silent-field-undo").onclick = function () { gstrokes.pop(); redrawField(); fieldStat(); };
  $("silent-field-clear").onclick = function () { gstrokes = []; gstart = 0; redrawField(); fieldStat(); };
  /* リズムをタップ: 点の連なりとして記録 (無言のリズム入力) */
  $("silent-tap").onclick = function () {
    if (!gstart) gstart = performance.now();
    var t = performance.now() - gstart, x = 0.5 + (Math.sin(t / 130) * 0.18), y = 0.5 + (Math.cos(t / 90) * 0.18);
    gstrokes.push([{ x: x, y: y, t: t }, { x: x + 0.01, y: y + 0.01, t: t + 10 }]);
    redrawField(); fieldStat();
  };
  setTimeout(gfit, 0); addEventListener("resize", function () { setTimeout(gfit, 0); });
  function hasGesture() { return gstrokes.reduce(function (a, s) { return a + s.length; }, 0) >= 3; }
  function drawHeat(cv, rows, absMax) {
    var dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight || 90;
    cv.width = W * dpr; cv.height = H * dpr; var x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    if (!rows.length) return;
    var r = rows.length, c = rows[0].length, cw = W / c, ch = H / r;
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) {
      var v = rows[i][j] / (absMax || 1), hue = v >= 0 ? 200 : 20, light = 20 + Math.min(60, Math.abs(v) * 60);
      x.fillStyle = "hsl(" + hue + ",80%," + light + "%)"; x.fillRect(j * cw, i * ch, cw + 0.5, ch + 0.5);
    }
  }
  function volOpt() { var v = +$("silent-vol").value; return v > 0 ? { targetChars: v, images: 3 } : { images: 3 }; }
  function renderReadout(readout) {
    $("silent-readout").innerHTML = (readout && readout.length)
      ? readout.map(function (r) { return '<div class="rrow"><i>' + escHtml(r.label) + '</i><b>' + escHtml(r.value) + '</b><span>' + escHtml(r.meant) + "</span></div>"; }).join("")
      : '<div class="muted">グリフのみから構成しました (動きの読み取りはありません)。</div>';
  }
  function escHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function runSilent() {
    var proc, readout, srcLabel;
    /* 主チャネル (内容): 描いた動き + 無言のグリフ。補助チャネル (位相 = 調子だけ): 体のサイン — 位相融合 (channelFuse) で合成 */
    var auxMods = bioAtoms.length ? [{ name: "体のサイン", ids: bioAtoms }] : [];
    var suppLabel = (silentSeq.length ? "グリフ " + silentSeq.length + " 個" : "") + (bioAtoms.length ? (silentSeq.length ? " + " : "") + "体のサイン (位相)" : "");
    if (hasGesture()) {
      var gp = gestureProcess(gstrokes, volOpt());
      if (silentSeq.length || auxMods.length) {
        var fz = channelFuse(gp.atoms.concat(silentSeq), auxMods);
        proc = silentProcess(fz.ids.concat(gp.seq.filter(function (s) { return s.indexOf("g:") === 0; })), volOpt()); proc.fuse = fz;
      } else proc = gp;
      proc.features = gp.features;
      readout = (gp.readout || []).concat(bioAtoms.length ? bioReadout : []).concat(proc.fuse ? proc.fuse.readout : []);
      srcLabel = "描いた思い" + (suppLabel ? " + " + suppLabel : "");
    } else if (silentSeq.length || auxMods.length) {
      var fz2 = channelFuse(silentSeq, auxMods);
      proc = silentProcess(fz2.ids, volOpt()); proc.fuse = fz2;
      readout = (bioAtoms.length ? bioReadout : []).concat(fz2.readout); srcLabel = suppLabel;
    } else {
      $("silent-outstate").innerHTML = '<span class="err">上の面に思いを描いてください (グリフだけでも可)。</span>'; return;
    }
    lastSilent = { seq: proc.seq, request: proc.request, document: proc.document, bada: proc.bada, imagery: proc.imagery, tags: proc.tags, readout: readout, features: proc.features, fuse: proc.fuse || null };
    $("silent-out").classList.remove("hidden");
    renderReadout(readout);
    var amax = 0; proc.enc.seq.forEach(function (row) { row.forEach(function (v) { amax = Math.max(amax, Math.abs(v)); }); });
    drawHeat($("silent-latent"), proc.enc.seq, amax);
    drawHeat($("silent-att"), proc.enc.attention.length ? proc.enc.attention.slice(0, proc.seq.length) : [[0]], 1);
    $("silent-imgs").innerHTML = proc.imagery.join("");
    $("silent-req").textContent = proc.request;
    $("silent-doc").innerHTML = mdToHtml(proc.document.markdown);
    $("silent-doc-sum").textContent = "📖 思いを展開した文章 (" + proc.document.chars.toLocaleString("ja-JP") + " 字 / 目標 " + proc.document.target.toLocaleString("ja-JP") + " 字)";
    $("silent-bada").textContent = proc.bada;
    $("silent-outstate").textContent = srcLabel + " → latent " + proc.enc.pooled.length + " 次元に変換しました。「錬成」で BadaGPT がアプリを作ります。";
  }
  $("silent-run").onclick = runSilent;
  $("silent-send").onclick = function () {
    if (!lastSilent) runSilent();
    if (!lastSilent) return;
    $("thought").value = lastSilent.request; LS.set("draft", lastSilent.request);
    $("thought").scrollIntoView({ behavior: "smooth", block: "center" });
    go();
  };
  function sfile() { return "silent-" + (lastSilent ? lastSilent.seq.filter(function (s) { return s.indexOf("g:") < 0 && s.indexOf("sketch") < 0 && ATOM_BY_ID[s]; }).slice(0, 4).join("-") || "thought" : "thought"); }
  $("silent-dl-doc").onclick = function () { if (lastSilent) report(saveBytes(sfile() + ".md", utf8(lastSilent.document.markdown), "text/markdown")); };
  $("silent-dl-docpdf").onclick = function () { if (lastSilent) report(saveBytes(sfile() + ".pdf", pdfFromJpegs(renderPages(lastSilent.document.markdown), sfile()), "application/pdf")); };
  $("silent-dl-bada").onclick = function () { if (lastSilent) report(saveBytes("silent.bada", utf8(lastSilent.bada), "text/plain")); };
  $("silent-dl-img").onclick = function () {
    if (!lastSilent) return;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="' + (160 * lastSilent.imagery.length) + '">' +
      lastSilent.imagery.map(function (s, i) { return '<g transform="translate(0,' + (i * 160) + ')">' + s.replace(/<\/?svg[^>]*>/g, "") + "</g>"; }).join("") + "</svg>";
    report(saveBytes(sfile() + "-imagery.svg", utf8(svg), "image/svg+xml"));
  };

  /* ═════════════ ⑪ BadaOS — Bada で量子OSを生成 ═════════════ */
  var lastOS = null;
  function genBadaOS(opts) {
    opts = opts || {};
    var style = opts.style || $("os-style").value || "modern";
    if (opts.style) $("os-style").value = style;
    $("os-ver-wrap").style.display = (style === "modern") ? "" : "none";
    var g, v, title, fileHtml, fileBada;
    if (style === "ubuntu-w9wm") {
      g = generateUbuntu9wm({}); v = verifyUbuntu9wm(g.html, g.bada);
      title = "BadaOS Ubuntu × w9wm"; fileHtml = "BadaOS-Ubuntu-w9wm.html"; fileBada = "badaos-ubuntu-w9wm.bada";
    } else if (style === "ubuntu") {
      g = generateUbuntu({}); v = verifyUbuntu(g.html, g.bada);
      title = "BadaOS Ubuntu (GNOME 風)"; fileHtml = "BadaOS-Ubuntu.html"; fileBada = "badaos-ubuntu.bada";
    } else if (style === "longhorn") {
      g = generateLonghorn9wm({}); v = verifyLonghorn9wm(g.html, g.bada);
      title = "BadaOS Longhorn (9wm 風)"; fileHtml = "BadaOS-Longhorn-9wm.html"; fileBada = "badaos-longhorn.bada";
    } else {
      var ver = Math.max(1, Math.min(99, opts.version || +$("os-ver").value || 14));
      $("os-ver").value = ver;
      g = generateQuantumOS({ version: ver, theme: { mode: LS.get("theme", "dark") === "light" ? "light" : "dark", accent: "#4f8cff" } });
      v = verifyQuantumOS(g.html, g.bada);
      title = "BadaOS " + ver; fileHtml = "BadaOS-" + ver + ".html"; fileBada = "badaos" + ver + ".bada";
    }
    lastOS = { html: g.html, bada: g.bada, title: title, fileHtml: fileHtml, fileBada: fileBada, ver: v };
    $("os-out").classList.remove("hidden");
    $("os-state").innerHTML = escapeHtml(title) + " を Bada ソースから生成しました。検証 <b style=\"color:" + (v.ok ? "#3ccf7a" : "#f3c56b") + "\">" + (v.ok ? "合格" : "要確認") + "</b> · " + Math.round(utf8(g.html).length / 1024) + " KB · Bada " + g.bada.split("\n").length + " 行。" + (style === "longhorn" ? " 何もない所を押すとメニュー、New で矩形を掃いてウィンドウ (9wm)。" : style === "ubuntu" ? " 左の dock かアクティビティ (左上) から mlterm や各アプリを開けます。" : style === "ubuntu-w9wm" ? " 何もない所を押すとルートメニュー (9wm)。New で掃いて mlterm、アプリもメニューから。上のボタンバーで仮想デスクトップ。" : "");
    $("os-checks").innerHTML = v.checks.map(function (c) { return "<tr><td class=\"" + (c.ok ? "ok" : "ng") + "\">" + (c.ok ? "✓" : "✗") + "</td><td>" + escapeHtml(c.name) + "</td><td class=\"muted\">" + escapeHtml(c.detail) + "</td></tr>"; }).join("");
    $("os-dl-html").textContent = "⤓ " + fileHtml + " を保存"; $("os-dl-bada").textContent = "⤓ " + fileBada + " を保存";
    $("os-bada").textContent = g.bada;
    $("os-frame").srcdoc = g.html;
    if (opts.scroll) $("os-out").scrollIntoView({ behavior: "smooth", block: "nearest" });
    return { html: g.html, bada: g.bada, ver: v, title: title };
  }
  $("os-gen").onclick = function () { genBadaOS({}); };
  $("os-style").onchange = function () { $("os-ver-wrap").style.display = (this.value === "modern") ? "" : "none"; };
  $("os-open").onclick = function () {
    if (!lastOS) return;
    var w = window.open("", "_blank");
    if (w) { w.document.open(); w.document.write(lastOS.html); w.document.close(); }
    else report(saveBytes(lastOS.fileHtml, utf8(lastOS.html), "text/html"));
  };
  $("os-dl-html").onclick = function () { if (lastOS) report(saveBytes(lastOS.fileHtml, utf8(lastOS.html), "text/html")); };
  $("os-dl-bada").onclick = function () { if (lastOS) report(saveBytes(lastOS.fileBada, utf8(lastOS.bada), "text/plain")); };
})();
