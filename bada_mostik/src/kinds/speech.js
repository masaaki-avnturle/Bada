/* 型: 音声認識 — マイクの音から言葉を聞き分ける。端末の中だけで動く (音はどこにも送らない)。
 * 方式: 登録した言葉との照合 (話す人が自分の声で言葉を登録し、聞いた音がどれに近いかを決める)。
 *   音 → 8000 Hz → 32 ミリ秒の区間ごとにスペクトル (FFT) → メル尺度の 20 帯域 → 対数 → 余弦変換 → 12 個の特徴 (MFCC)
 *   → 登録した言葉の特徴の列と、時間の伸び縮みを許して比べる (DTW) → いちばん近い言葉
 * 文章の書き取り (登録していない言葉の認識) は、この方式では出来ない。 */
/*LOGIC*/
var LOGIC = {
  RATE: 8000, WIN: 256, HOP: 80, NMEL: 20, NCEP: 12,
  // 区間の数
  frames: function (n) { return n < LOGIC.WIN ? 0 : Math.floor((n - LOGIC.WIN) / LOGIC.HOP) + 1; },
  // 高速フーリエ変換 (長さは 2 のべき。re と im を書き換える)
  fft: function (re, im) {
    var n = re.length, i, j = 0, k, len, t;
    for (i = 1; i < n; i++) { k = n >> 1; while (j & k) { j ^= k; k >>= 1; } j ^= k; if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (k = 0; k < len / 2; k++) {
          var a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  },
  // 実数の列の変換を、小数 6 桁に丸めて [実部の列, 虚部の列] で返す。検算用
  fftRounded: function (x) { var re = x.slice(), im = x.map(function () { return 0; }), r = function (v) { return Math.round(v * 1e6) / 1e6 + 0; }; LOGIC.fft(re, im); return [re.map(r), im.map(r)]; },
  // スペクトルの山の位置 (何番目の周波数か)。検算用
  peakBin: function (x) { var re = x.slice(), im = x.map(function () { return 0; }), best = 0, i; LOGIC.fft(re, im); for (i = 1; i <= x.length / 2; i++) if (re[i] * re[i] + im[i] * im[i] > re[best] * re[best] + im[best] * im[best]) best = i; return best; },
  mel: function (hz) { return 2595 * Math.log(1 + hz / 700) / Math.LN10; },
  bank: null,
  // メル尺度の三角の帯域 (100〜3800 Hz)
  filters: function () {
    if (LOGIC.bank) return LOGIC.bank;
    var lo = LOGIC.mel(100), hi = LOGIC.mel(3800), pts = [], i, k, out = [];
    for (i = 0; i < LOGIC.NMEL + 2; i++) pts.push(700 * (Math.pow(10, (lo + (hi - lo) * i / (LOGIC.NMEL + 1)) / 2595) - 1) * LOGIC.WIN / LOGIC.RATE);
    for (i = 0; i < LOGIC.NMEL; i++) { var f = []; for (k = 0; k <= LOGIC.WIN / 2; k++) { var w = k < pts[i + 1] ? (k - pts[i]) / (pts[i + 1] - pts[i]) : (pts[i + 2] - k) / (pts[i + 2] - pts[i + 1]); if (w > 0) f.push([k, w]); } out.push(f); }
    return (LOGIC.bank = out);
  },
  // 音 (8000 Hz) → 特徴の列。1 区間は 12 個の MFCC と、その時間の変化 12 個 (100 倍した整数)。発話の全体の平均を引く (マイクのくせを消す)
  features: function (x) {
    var nf = LOGIC.frames(x.length), W = LOGIC.WIN, fb = LOGIC.filters(), out = [], i, k, c, m;
    for (i = 0; i < nf; i++) {
      var re = new Array(W), im = new Array(W), o = i * LOGIC.HOP, e = [];
      for (k = 0; k < W; k++) { re[k] = (x[o + k] - (o + k ? 0.97 * x[o + k - 1] : 0)) * (0.54 - 0.46 * Math.cos(2 * Math.PI * k / (W - 1))); im[k] = 0; }
      LOGIC.fft(re, im);
      for (m = 0; m < LOGIC.NMEL; m++) { var s = 0; fb[m].forEach(function (p) { s += p[1] * (re[p[0]] * re[p[0]] + im[p[0]] * im[p[0]]); }); e.push(Math.log(s + 1e-10)); }
      var v = [];
      for (c = 1; c <= LOGIC.NCEP; c++) { var d = 0; for (m = 0; m < LOGIC.NMEL; m++) d += e[m] * Math.cos(Math.PI * c * (m + 0.5) / LOGIC.NMEL); v.push(d); }
      out.push(v);
    }
    for (c = 0; c < LOGIC.NCEP; c++) { var mean = 0; for (i = 0; i < nf; i++) mean += out[i][c]; mean /= nf || 1; for (i = 0; i < nf; i++) out[i][c] -= mean; }
    return out.map(function (v, i) { var p = out[Math.max(0, i - 2)], q = out[Math.min(nf - 1, i + 2)]; return v.map(function (y) { return Math.round(y * 100); }).concat(v.map(function (y, c) { return Math.round((q[c] - p[c]) * 50); })); });
  },
  // 2 つの区間の特徴の距離
  dist: function (a, b) { var s = 0, i; for (i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return Math.sqrt(s); },
  // 時間の伸び縮みを許した距離の合計 (DTW)。進み方は 横・縦 (重み 1) と ななめ (重み 2)。幅を限る
  dtwRaw: function (A, B) {
    var n = A.length, m = B.length, band = Math.max(8, Math.ceil(0.35 * Math.max(n, m))), prev = [], cur, i, j, INF = Infinity;
    if (!n || !m) return INF;
    for (j = 0; j <= m; j++) prev.push(INF); prev[0] = 0;
    for (i = 1; i <= n; i++) {
      cur = []; for (j = 0; j <= m; j++) cur.push(INF);
      var c = Math.round(i * m / n), lo = Math.max(1, c - band), hi = Math.min(m, c + band);
      for (j = lo; j <= hi; j++) { var d = LOGIC.dist(A[i - 1], B[j - 1]); cur[j] = Math.min(prev[j] + d, cur[j - 1] + d, prev[j - 1] + 2 * d); }
      prev = cur;
    }
    return prev[m];
  },
  // 長さで割った距離。長さが 2 倍より違えば、比べない
  dtw: function (A, B) { var n = A.length, m = B.length; return !n || !m || n > 2 * m || m > 2 * n ? Infinity : LOGIC.dtwRaw(A, B) / (n + m) / 100; },
  // 登録した言葉 [{label, f}] の中から、いちばん近いものを選ぶ。遠すぎるか、2 番目の言葉との差が小さければ、分からない (label は "")
  classify: function (f, words, limit) {
    var best = { label: "", d: Infinity, second: Infinity }, per = {};
    words.forEach(function (w) { var d = LOGIC.dtw(f, w.f); if (!(per[w.label] <= d)) per[w.label] = d; });
    Object.keys(per).forEach(function (k) { if (per[k] < best.d) { best.second = best.d; best.d = per[k]; best.label = k; } else if (per[k] < best.second) best.second = per[k]; });
    best.sure = best.d <= (limit || 11) && best.second >= best.d * 1.08;
    return best;
  },
  // 取り込んだ音を 8000 Hz にする (状態を持つ。平均してから間引く)
  resampler: function (from) {
    var step = from / LOGIC.RATE, pos = 0, acc = 0, cnt = 0;
    return function (x) { var out = [], i; for (i = 0; i < x.length; i++) { acc += x[i]; cnt++; pos += 1; if (pos >= step) { out.push(acc / cnt); acc = 0; cnt = 0; pos -= step; } } return out; };
  },
  // 音の流れから、声のある部分を切り出す (音の大きさで、始まりと終わりを決める)。push(音) は、言い終わった発話の一覧を返す
  segmenter: function () {
    var buf = [], pre = [], noise = 0, seen = 0, on = false, hot = 0, cold = 0, rest = [];
    return { level: 0, speaking: function () { return on; }, push: function (x) {
      var done = [], i, H = LOGIC.HOP; rest = rest.concat(x);
      while (rest.length >= H) {
        var fr = rest.splice(0, H), e = 0; for (i = 0; i < H; i++) e += fr[i] * fr[i]; e /= H; this.level = e;
        if (seen < 15) { noise = (noise * seen + e) / (seen + 1); seen++; }
        var thr = Math.max(noise * 6, 2e-6), loud = e > thr;
        if (!on) {
          pre.push(fr); if (pre.length > 12) pre.shift();
          if (loud) hot++; else { hot = 0; noise = 0.95 * noise + 0.05 * e; }
          if (hot >= 4) { on = true; buf = [].concat.apply([], pre); pre = []; cold = 0; hot = 0; }
        } else {
          buf = buf.concat(fr); cold = loud ? 0 : cold + 1;
          if (cold >= 35 || buf.length >= 3 * LOGIC.RATE) { var utt = buf.slice(0, buf.length - Math.max(0, cold - 10) * H); if (utt.length >= 0.2 * LOGIC.RATE) done.push(utt); on = false; buf = []; }
        }
      }
      return done;
    } };
  },
  // 検算用の合成音: 母音のような音 (基本の高さ f0 と、2 つの共鳴 f1・f2) を並べたもの。parts = [[f1, f2, 長さ(ミリ秒)]…]
  synth: function (parts, f0, seed) {
    var out = [], ph = 0, s = seed || 1, t = 0;
    parts.forEach(function (p) {
      var n = Math.round(p[2] * LOGIC.RATE / 1000), i;
      for (i = 0; i < n; i++, t++) {
        var env = Math.min(1, i / 160, (n - i) / 160), v = 0, hmn;
        ph += f0 / LOGIC.RATE;
        for (hmn = 1; hmn * f0 < 3600; hmn++) { var f = hmn * f0, g = 1 / (1 + Math.pow((f - p[0]) / 90, 2)) + 0.7 / (1 + Math.pow((f - p[1]) / 120, 2)); v += g * Math.sin(2 * Math.PI * hmn * ph); }
        s = s * 48271 % 2147483647; out.push(0.2 * env * v + 0.002 * (s / 2147483647 - 0.5));
      }
    });
    return out;
  },
  // 検算: 合成音の 3 つの言葉を登録し、高さと速さを変えた音を聞き分ける → 聞き取った名前の並び
  selfTest: function () {
    var W = { a: [[750, 1200, 220], [300, 2300, 220]], b: [[300, 2300, 200], [450, 900, 240]], c: [[500, 1500, 180], [750, 1200, 120], [320, 800, 200]] }, words = [], out = [];
    // マイクからの音と同じ道筋を通す: 無音にはさんで、声のある部分を切り出す
    var hear = function (parts, f0, seed) {
      var x = LOGIC.synth(parts, f0, seed), rs = LOGIC.resampler(8000), seg = LOGIC.segmenter(), pad = [], got = [], i;
      for (i = 0; i < 4800; i++) pad.push(0.0005 * Math.sin(i * 1.7));
      x = pad.concat(x, pad);
      for (i = 0; i < x.length; i += 512) got = got.concat(seg.push(rs(x.slice(i, i + 512))));
      return got.length === 1 ? LOGIC.features(got[0]) : [];
    };
    Object.keys(W).forEach(function (k) { words.push({ label: k, f: hear(W[k], 120, 7) }); });
    [["a", 135, 1.2], ["b", 110, 0.85], ["c", 128, 1.15], ["b", 140, 1.25], ["a", 105, 0.8]].forEach(function (q, i) {
      var r = LOGIC.classify(hear(W[q[0]].map(function (p) { return [p[0], p[1], p[2] * q[2]]; }), q[1], 11 + i), words);
      out.push(r.sure ? r.label : "?");
    });
    return out;
  }
};
/*END LOGIC*/
var spAudio = null, spMode = "", spMsg = "", spHeard = null, spDict = null;
function spStop() { if (spAudio) { try { spAudio.node.disconnect(); spAudio.src.disconnect(); spAudio.st.getTracks().forEach(function (t) { t.stop(); }); spAudio.ctx.close(); } catch (e) { } } spAudio = null; spMode = ""; }
// マイクを開いて、発話のたびに onUtt(特徴の列) を呼ぶ
function spStart(mode, onUtt) {
  spStop(); spMode = mode; spMsg = "マイクを開いています…";
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { spMode = ""; spMsg = "この環境では、マイクを使えません。"; return redraw(); }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
    var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), src = ctx.createMediaStreamSource(st), node = ctx.createScriptProcessor(2048, 1, 1), rs = LOGIC.resampler(ctx.sampleRate), seg = LOGIC.segmenter();
    node.onaudioprocess = function (e) {
      var done = seg.push(rs(e.inputBuffer.getChannelData(0))), m = $("meter"); if (m) m.style.width = Math.min(100, Math.round(Math.sqrt(seg.level) * 600)) + "%";
      if ($("spmsg")) $("spmsg").textContent = seg.speaking() ? "聞いています…" : spMsg;
      done.forEach(function (u) { if (spMode === mode) onUtt(LOGIC.features(u)); });
    };
    src.connect(node); node.connect(ctx.destination); spAudio = { ctx: ctx, st: st, src: src, node: node }; spMsg = "話してください。"; if ($("spmsg")) $("spmsg").textContent = spMsg;
  }).catch(function (err) { spMode = ""; spMsg = "マイクを使えません: " + (err && err.name || err) + "。マイクの許可を確かめてください。"; redraw(); });
  redraw();
}
// ほかの画面に切り替えるとき (いくつかの型をまとめたアプリ) は、マイクを止める
function leaveMain() { spStop(); spMsg = ""; if (spDict) { try { spDict.stop(); } catch (e) { } spDict = null; } }
function mountMain(root) {
  var M = store({ words: [], text: "", limit: 11 }), labels = M.words.map(function (w) { return w.label; }).filter(function (l, i, a) { return a.indexOf(l) === i; });
  /* 聞く */
  root.appendChild(h("h2", { text: "聞き分ける — 登録した " + labels.length + " 個の言葉から" }));
  root.appendChild(h("div", { class: "row" },
    h("button", { class: "primary", id: "listen", text: spMode === "listen" ? "止める" : "聞きはじめる", disabled: labels.length < 2 && spMode !== "listen", onclick: function () {
      if (spMode === "listen") { spStop(); spMsg = ""; return redraw(); }
      spStart("listen", function (f) { var r = LOGIC.classify(f, M.words, M.limit); spHeard = r; if (r.sure) M.text += (M.text ? " " : "") + r.label; redraw(); });
    } }), h("span", { class: "big", id: "heard", text: spHeard ? (spHeard.sure ? spHeard.label : "?") : "" })));
  root.appendChild(h("div", { class: "bar" }, h("div", { id: "meter" })));
  root.appendChild(h("p", { class: "msg", id: "spmsg", text: spMsg || (labels.length < 2 ? "下で、言葉を 2 つ以上登録してください。" : "") }));
  if (spHeard) root.appendChild(h("p", { class: "note", id: "score", text: (spHeard.sure ? "「" + spHeard.label + "」と聞き取りました。" : "聞き取れませんでした" + (spHeard.label ? " (いちばん近いのは「" + spHeard.label + "」)" : "") + "。") + " 距離 " + (isFinite(spHeard.d) ? spHeard.d.toFixed(2) : "—") + " · 次に近い言葉 " + (isFinite(spHeard.second) ? spHeard.second.toFixed(2) : "—") + " (距離が " + M.limit + " 以下で、次との差があれば採用)" }));
  var ta = h("textarea", { id: "text", class: "wide", rows: 3, "aria-label": "聞き取った言葉", placeholder: "聞き取った言葉が、ここに並びます", value: M.text, onchange: function () { M.text = ta.value; save(); } });
  root.appendChild(ta);
  root.appendChild(h("div", { class: "row" }, h("button", { id: "clear", text: "消す", onclick: function () { M.text = ""; spHeard = null; redraw(); } }),
    h("label", { class: "note" }, "厳しさ (距離の上限) ", h("input", { type: "number", min: 3, max: 20, step: 0.5, value: M.limit, "aria-label": "距離の上限", onchange: function () { M.limit = Math.min(20, Math.max(3, +this.value || 11)); redraw(); } }))));

  /* 言葉の登録 */
  var name = h("input", { id: "title", placeholder: "言葉 (例: はい)", "aria-label": "言葉", required: true });
  root.appendChild(h("h2", { text: "言葉を登録 — 名前を入れて、その言葉を 1 回話す (同じ言葉を 2〜3 回登録すると、聞き分けやすくなる)" }));
  root.appendChild(h("form", { onsubmit: function (e) {
    e.preventDefault(); var label = name.value.trim(); if (!label) return;
    if (spMode === "learn") { spStop(); spMsg = ""; return redraw(); }
    spStart("learn", function (f) { M.words.push({ label: label, f: f }); spStop(); spMsg = "「" + label + "」を登録しました (" + f.length + " 区間)。"; redraw(); });
    spMsg = "「" + label + "」と話してください。";
  } }, name, h("button", { class: "primary", id: "learn", text: spMode === "learn" ? "やめる" : "録音して登録" })));
  root.appendChild(h("ul", { id: "list" }, labels.map(function (l) {
    var n = M.words.filter(function (w) { return w.label === l; }).length;
    return h("li", {}, h("span", { class: "t", text: l }), h("span", { class: "m", text: "登録 " + n + " 回" }), h("button", { text: "削除", onclick: function () { M.words = M.words.filter(function (w) { return w.label !== l; }); redraw(); } }));
  })));
  root.appendChild(h("p", { class: "note", id: "count", text: "言葉 " + labels.length + " 個 · 登録 " + M.words.length + " 回。登録した人の声で、静かな場所で、1 語ずつ区切って話すと聞き分けられます。ほかの人の声や、登録していない言葉、続けて話した文は聞き分けられません。音はこの端末の中で処理し、保存するのは特徴の数値だけです。" }));

  /* ブラウザーの書き取り */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  root.appendChild(h("h2", { text: "文章の書き取り — ブラウザーの音声認識を借りる" }));
  if (!SR) root.appendChild(h("p", { class: "note", id: "dictnote", text: "このブラウザー (またはアプリの画面) には、音声認識の機能がありません。Chrome や Edge、Safari で開くと使えます。" }));
  else {
    root.appendChild(h("div", { class: "row" }, h("button", { id: "dict", text: spDict ? "書き取りを止める" : "書き取りを始める", onclick: function () {
      if (spDict) { try { spDict.stop(); } catch (e) { } spDict = null; return redraw(); }
      spStop(); var r = new SR(); r.lang = "ja-JP"; r.continuous = true; r.interimResults = false;
      r.onresult = function (ev) { for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) M.text += (M.text ? " " : "") + ev.results[i][0].transcript.trim(); redraw(); };
      r.onerror = function (ev) { spDict = null; spMsg = "書き取りを使えません: " + ev.error; redraw(); }; r.onend = function () { if (spDict === r) { spDict = null; redraw(); } };
      try { r.start(); spDict = r; spMsg = "書き取っています。"; } catch (e) { spMsg = "書き取りを始められません。"; } redraw();
    } })));
    root.appendChild(h("p", { class: "note", id: "dictnote", text: "登録していない言葉や文章を書き取ります。これはブラウザーの機能で、このアプリが作ったものではありません。ブラウザーによっては、声をブラウザーの提供元のサーバーに送って認識します (通信が要ります)。上の「聞き分ける」は、通信しません。" }));
  }
}
