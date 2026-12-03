/* 型: 思念波交信 — 文章 (文字の並び) を送らずに、コンピューターどうしで意味をやり取りする。
 * 方式: 意味の一覧 (48 個) と数字を、端末どうしが同じ順で持つ。意味の 1 つ 1 つに、固有の周波数を割り当てる。
 *   送る側: 選んだ意味の並び → 周波数の並び → 音の波 (スピーカー)
 *   受ける側: マイクの音 → スペクトル (FFT) → いちばん強い周波数の並び → 意味の並び → 自分の中で言葉に戻して表示
 * 送っているのは音の波だけで、文字の符号 (文字コード) も、命令の列 (機械語) も送らない。通信網も使わない。
 * 一覧に無い自由な文章は送れない。脳波や思考を読み取るものではない。 */
/*LOGIC*/
var LOGIC = {
  RATE: 8000, N: 512, HOP: 256, TONE: 1280, GAP: 320, START: 62, END: 63, SAME: 58, MAX: 8,
  WORDS: ["はい", "いいえ", "賛成", "反対", "了解", "待って", "お願い", "ありがとう", "質問", "急ぎ", "問題なし", "問題あり",
    "始める", "止める", "終わった", "送る", "受け取った", "確認する", "作る", "直す", "試す", "決める", "集まる", "休む",
    "計画", "設計", "製作", "試験", "納品", "日程", "費用", "品質", "アプリ", "データ", "機械", "人",
    "今", "今日", "明日", "あとで", "分", "時間", "日", "週", "個", "回", "円", "％"],
  GROUPS: ["意思", "動き", "もの", "時と数"],
  // 意味の番号 → 周波数の番号 (512 個の区間の中で何回振動するか)。となりの意味とは 3 つ離す
  bin: function (sym) { return 32 + 3 * sym; },
  // 周波数 (Hz) を [分子, 分母] で返す
  hz: function (sym) { return [LOGIC.bin(sym) * LOGIC.RATE, LOGIC.N]; },
  // 確かめの数: 位置の重みを付けた和を 58 で割った余り
  check: function (syms) { var s = 0, i; for (i = 0; i < syms.length; i++) s += (i + 1) * syms[i]; return s % 58; },
  // 波の長さ (音の個数): 始まり + 意味 n 個 + 確かめ + 終わり、前後に 0.1 秒ずつの無音
  samples: function (n) { return (n + 3) * (LOGIC.TONE + LOGIC.GAP) + 1600; },
  // 意味の並び → 送る周波数の並び (始まり・意味…・確かめの数・終わり)。同じ周波数が続くところは「同上」に替える
  frame: function (syms) {
    var seq = syms.concat([LOGIC.check(syms)]), out = [LOGIC.START], i;
    for (i = 0; i < seq.length; i++) out.push(i && seq[i] === seq[i - 1] && out[out.length - 1] !== LOGIC.SAME ? LOGIC.SAME : seq[i]);
    return out.concat([LOGIC.END]);
  },
  // 受けた周波数の並び (始まりと終わりを除く) → 意味の並び。確かめの数が合わなければ null
  unframe: function (seq) {
    var s = [], i;
    for (i = 0; i < seq.length; i++) { if (seq[i] === LOGIC.SAME) { if (!i) return null; s.push(s[i - 1]); } else if (seq[i] >= 0 && seq[i] < 58) s.push(seq[i]); else return null; }
    var c = s.pop();
    return s.length >= 1 && s.length <= LOGIC.MAX && LOGIC.check(s) === c ? s : null;
  },
  // 周波数の並び → 音の波 (−1〜1 の数の列)
  wave: function (seq) {
    var out = [], i, k, ramp = 80;
    for (i = 0; i < 800; i++) out.push(0);
    seq.forEach(function (sym) {
      var w = 2 * Math.PI * LOGIC.bin(sym) / LOGIC.N;
      for (k = 0; k < LOGIC.TONE; k++) out.push(0.5 * Math.min(1, k / ramp, (LOGIC.TONE - k) / ramp) * Math.sin(w * k));
      for (k = 0; k < LOGIC.GAP; k++) out.push(0);
    });
    for (i = 0; i < 800; i++) out.push(0);
    return out;
  },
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
  // 512 個の音の中で、いちばん強い意味の周波数。はっきりしなければ −1
  tone: function (x) {
    var N = LOGIC.N, re = new Array(N), im = new Array(N), k, s, best = -1, top = 0, second = 0;
    for (k = 0; k < N; k++) { re[k] = x[k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / N)); im[k] = 0; }
    LOGIC.fft(re, im);
    for (s = 0; s < 64; s++) {
      var e = 0, b = LOGIC.bin(s);
      for (k = b - 1; k <= b + 1; k++) e += re[k] * re[k] + im[k] * im[k];
      if (e > top) { second = top; top = e; best = s; } else if (e > second) second = e;
    }
    LOGIC.level = top;
    return top > 0.05 && top >= 6 * second ? best : -1;
  },
  level: 0,
  // 音の流れを受けて、届いた思念を取り出す。push(音) は [{ok, syms}] を返す (確かめの数が合わないものは ok が false)
  receiver: function () {
    var rest = [], cur = -1, run = 0, last = -1, on = false, buf = [];
    return { hearing: function () { return on; }, push: function (x) {
      var done = [];
      rest = rest.concat(x);
      while (rest.length >= LOGIC.N) {
        var t = LOGIC.tone(rest); rest.splice(0, LOGIC.HOP);
        if (t === cur) run++; else { cur = t; run = 1; }
        if (t < 0 || run !== 2 || t === last) continue;
        last = t;
        if (t === LOGIC.START) { on = true; buf = []; }
        else if (t === LOGIC.END) { if (on) { var s = LOGIC.unframe(buf); done.push({ ok: !!s, syms: s || [] }); } on = false; last = -1; }
        else if (on) { buf.push(t); if (buf.length > LOGIC.MAX + 1) { on = false; done.push({ ok: false, syms: [] }); } }
      }
      return done;
    } };
  },
  // 取り込んだ音を 8000 Hz にする (平均してから間引く)
  resampler: function (from) {
    var step = from / LOGIC.RATE, pos = 0, acc = 0, cnt = 0;
    return function (x) { var out = [], i; for (i = 0; i < x.length; i++) { acc += x[i]; cnt++; pos += 1; if (pos >= step) { out.push(acc / cnt); acc = 0; cnt = 0; pos -= step; } } return out; };
  },
  // 意味の並び → 受けた側が自分の中で作る言葉 (数字の並びは 1 つの数にする)
  text: function (syms) {
    var out = [], num = "";
    syms.forEach(function (s) { if (s >= 48 && s < 58) num += String(s - 48); else { if (num) { out.push(num); num = ""; } out.push(LOGIC.WORDS[s]); } });
    if (num) out.push(num);
    return out.join(" ");
  },
  // 数 → 数字の意味の並び
  digits: function (n) { return String(Math.max(0, Math.floor(n))).split("").map(function (c) { return 48 + +c; }); },
  // 波にして、雑音を足し、小分けにして受ける → 受け取った意味の並び (受け取れなければ [-1])。検算用
  relay: function (syms, noise, tamper) {
    var x = LOGIC.wave(LOGIC.frame(syms)), r = LOGIC.receiver(), got = [], s = 7, i;
    if (tamper) { var w = 2 * Math.PI * LOGIC.bin(tamper) / LOGIC.N, o = 800 + LOGIC.TONE + LOGIC.GAP; for (i = 0; i < LOGIC.TONE; i++) x[o + i] = 0.5 * Math.sin(w * i); }
    for (i = 0; i < x.length; i++) { s = s * 48271 % 2147483647; x[i] = 0.3 * x[i] + (noise || 0) * (s / 2147483647 - 0.5); }
    for (i = 0; i < x.length; i += 700) got = got.concat(r.push(x.slice(i, i + 700)));
    return got.length === 1 && got[0].ok ? got[0].syms : [-1];
  }
};
/*END LOGIC*/
var mkAudio = null, mkMsg = "", mkMute = 0, mkOut = null;
function mkStop() { if (mkAudio) { try { mkAudio.node.disconnect(); mkAudio.src.disconnect(); mkAudio.st.getTracks().forEach(function (t) { t.stop(); }); mkAudio.ctx.close(); } catch (e) { } } mkAudio = null; }
function mkLog(M, dir, syms) { M.log.unshift({ d: dir, s: syms, t: new Date().toTimeString().slice(0, 8) }); if (M.log.length > 50) M.log.length = 50; }
// マイクを開いて、届いた思念を記録する
function mkListen(M) {
  mkMsg = "マイクを開いています…";
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mkMsg = "この環境では、マイクを使えません。"; return redraw(); }
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
    var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), src = ctx.createMediaStreamSource(st), node = ctx.createScriptProcessor(2048, 1, 1), rs = LOGIC.resampler(ctx.sampleRate), rc = LOGIC.receiver();
    node.onaudioprocess = function (e) {
      var got = rc.push(rs(Array.prototype.slice.call(e.inputBuffer.getChannelData(0)))), m = $("meter");
      if (m) m.style.width = Math.min(100, Math.round(Math.sqrt(LOGIC.level) * 4)) + "%";
      if ($("mkmsg")) $("mkmsg").textContent = rc.hearing() ? "思念波を受けています…" : mkMsg;
      if (Date.now() < mkMute) return;
      got.forEach(function (g) { if (g.ok) { mkLog(M, "受", g.syms); mkMsg = "受け取りました: " + LOGIC.text(g.syms); } else mkMsg = "波が乱れていて、受け取れませんでした (確かめの数が合いません)。もう一度送ってもらってください。"; redraw(); });
    };
    src.connect(node); node.connect(ctx.destination); mkAudio = { ctx: ctx, st: st, src: src, node: node }; mkMsg = "待ち受けています。ほかの端末で「波にして送る」を押してください。"; redraw();
  }).catch(function (err) { mkMsg = "マイクを使えません: " + (err && err.name || err) + "。マイクの許可を確かめてください。"; redraw(); });
  redraw();
}
// 波をスピーカーから出す
function mkPlay(x) {
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  try {
    mkOut = mkOut || new AC(); if (mkOut.resume) mkOut.resume();
    var up = Math.max(1, Math.round(mkOut.sampleRate / LOGIC.RATE)), buf = mkOut.createBuffer(1, x.length * up, LOGIC.RATE * up), ch = buf.getChannelData(0), i, k;
    for (i = 0; i < x.length; i++) for (k = 0; k < up; k++) ch[i * up + k] = x[i] + ((x[i + 1] || 0) - x[i]) * k / up;
    var s = mkOut.createBufferSource(); s.buffer = buf; s.connect(mkOut.destination); s.start(); return true;
  } catch (e) { return false; }
}
function leaveMain() { mkStop(); mkMsg = ""; }
function mountMain(root) {
  var M = store({ pick: [], log: [] }), full = M.pick.length >= LOGIC.MAX;
  var add = function (syms) { syms.forEach(function (s) { if (M.pick.length < LOGIC.MAX) M.pick.push(s); }); redraw(); };
  /* 組む */
  root.appendChild(h("h2", { text: "思念を組む — 意味を順に選ぶ (" + LOGIC.MAX + " 個まで。文字は打たない)" }));
  LOGIC.GROUPS.forEach(function (g, gi) {
    root.appendChild(h("div", { class: "row" }, h("span", { class: "m", text: g }), LOGIC.WORDS.slice(gi * 12, gi * 12 + 12).map(function (w, i) {
      return h("button", { "data-sym": gi * 12 + i, text: w, disabled: full, onclick: function () { add([gi * 12 + i]); } });
    })));
  });
  var num = h("input", { id: "num", type: "number", min: 0, max: 99999999, placeholder: "数", "aria-label": "数" });
  root.appendChild(h("form", { onsubmit: function (e) { e.preventDefault(); if (num.value !== "") add(LOGIC.digits(+num.value)); } }, num, h("button", { id: "addnum", text: "数を足す", disabled: full })));
  root.appendChild(h("p", { class: "big", id: "thought", text: M.pick.length ? LOGIC.text(M.pick) : "(まだ選んでいません)" }));
  if (M.pick.length) root.appendChild(h("p", { class: "note", id: "freqs", text: "波にすると: " + LOGIC.frame(M.pick).map(function (s) { return Math.round(LOGIC.bin(s) * LOGIC.RATE / LOGIC.N) + " Hz"; }).join(" → ") + " (始まり・意味・確かめの数・終わり。" + (LOGIC.samples(M.pick.length) / LOGIC.RATE).toFixed(1) + " 秒)" }));
  root.appendChild(h("div", { class: "row" },
    h("button", { class: "primary", id: "send", text: "波にして送る (音)", disabled: !M.pick.length, onclick: function () {
      var x = LOGIC.wave(LOGIC.frame(M.pick)); mkMute = Date.now() + x.length / 8 + 600;
      if (mkPlay(x)) { mkLog(M, "送", M.pick.slice()); mkMsg = "送りました: " + LOGIC.text(M.pick); M.pick = []; } else mkMsg = "この環境では、音を出せません。";
      redraw();
    } }),
    h("button", { id: "loop", text: "音を出さずに、この端末で受けてみる", disabled: !M.pick.length, onclick: function () {
      var got = LOGIC.relay(M.pick, 0.02);
      if (got[0] >= 0) { mkLog(M, "試", got); mkMsg = "波にしてから受け直しました: " + LOGIC.text(got); } else mkMsg = "受け直せませんでした。";
      redraw();
    } }),
    h("button", { id: "back", text: "1 つ戻す", disabled: !M.pick.length, onclick: function () { M.pick.pop(); redraw(); } }),
    h("button", { id: "clear", text: "消す", disabled: !M.pick.length, onclick: function () { M.pick = []; redraw(); } })));

  /* 受ける */
  root.appendChild(h("h2", { text: "受ける — ほかの端末が出した波を、マイクで受ける" }));
  root.appendChild(h("div", { class: "row" }, h("button", { class: "primary", id: "listen", text: mkAudio ? "待ち受けを止める" : "待ち受ける", onclick: function () { if (mkAudio) { mkStop(); mkMsg = ""; redraw(); } else mkListen(M); } })));
  root.appendChild(h("div", { class: "bar" }, h("div", { id: "meter" })));
  root.appendChild(h("p", { class: "msg", id: "mkmsg", text: mkMsg }));
  root.appendChild(h("ul", { id: "list" }, M.log.map(function (r) {
    return h("li", {}, h("span", { class: "m", text: r.d + " " + r.t }), h("span", { class: "t", text: LOGIC.text(r.s) }), h("button", { text: "同じものを組む", onclick: function () { M.pick = r.s.slice(0, LOGIC.MAX); redraw(); } }));
  })));
  root.appendChild(h("div", { class: "row" }, h("button", { id: "clearlog", text: "記録を消す", disabled: !M.log.length, onclick: function () { M.log = []; redraw(); } })));
  root.appendChild(h("p", { class: "note", id: "count", text: "やり取り " + M.log.length + " 件。2 台の端末でこのアプリを開き、片方で「待ち受ける」、もう片方で「波にして送る」を押すと、音の波で意味が伝わります (近くに置き、音量を上げてください)。送るのは音の波だけで、文字も、通信網も使いません。意味ごとに周波数が決まっていて (500〜3300 Hz)、受けた側が自分の中で言葉に戻します。一覧に無い自由な文章は送れません。考えや脳波を読み取るものではありません。" }));
}
