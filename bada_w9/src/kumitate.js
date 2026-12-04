/* ============================================================================
 * kumitate.js — 「組み立て」アプリ (種類 compose) の実行部。
 *
 * 企画書の「画面」と「部品」の並び (CFG) を受け取って、そのとおりのアプリを動かす。
 * この原文が、生成するアプリ (www/index.html) にそのまま埋め込まれる。
 * 前半の中核は画面に触らない関数だけなので、生成時にも同じ文字列を実行して検査する
 * (= 論文に書く数値の出どころ)。記録の中核 (recAdd ほか) は kikaku.js の KK_REC_CORE。
 * ==========================================================================*/

/* ── 中核 1: 式 ───────────────────────────────────────────────
 * 数・文字列・変数 (日本語の名前可)・+ - * / % ^・比較・&& ||・関数。eval は使わない。 */
var KM_FN = {
  round: function(x, d){ var k = Math.pow(10, d || 0); return Math.round(x * k) / k; },
  floor: Math.floor, ceil: Math.ceil, abs: Math.abs, sqrt: Math.sqrt, min: Math.min, max: Math.max,
  pow: Math.pow, log: Math.log, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan
};
function kmNorm(s){
  return String(s).replace(/[０-９]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/（/g, "(").replace(/）/g, ")").replace(/，/g, ",")
    .replace(/＋/g, "+").replace(/－/g, "-").replace(/＜/g, "<").replace(/＞/g, ">").replace(/＝/g, "=");
}
function kmLex(src){
  var s = kmNorm(src), out = [], i = 0, m;
  var re = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|'([^']*)'|(<=|>=|==|!=|&&|\|\||[-+*\/^%(),<>])|([^\s\d\-+*\/^%(),<>=!&|"'][^\s\-+*\/^%(),<>=!&|"']*))/y;
  while (i < s.length){
    re.lastIndex = i; m = re.exec(s);
    if (!m){ if (/^\s*$/.test(s.slice(i))) break; throw new Error("式を読めません: 「" + s.slice(i, i + 12).trim() + "」のあたり (等しいかどうかは == と書く)"); }
    if (m[1] != null) out.push({ t: "n", v: parseFloat(m[1]) });
    else if (m[2] != null || m[3] != null) out.push({ t: "s", v: m[2] != null ? m[2] : m[3] });
    else if (m[4] != null) out.push({ t: "o", v: m[4] });
    else out.push({ t: "i", v: m[5] });
    i = re.lastIndex;
  }
  return out;
}
function kmParseExpr(src){
  var tk = kmLex(src), p = 0;
  if (!tk.length) throw new Error("式が空です");
  function op(v){ if (tk[p] && tk[p].t === "o" && tk[p].v === v){ p++; return true; } return false; }
  function bin(next, ops){ return function(){ var a = next(), o; for (;;){ o = null; for (var k = 0; k < ops.length; k++) if (op(ops[k])){ o = ops[k]; break; } if (!o) return a; a = ["b", o, a, next()]; } }; }
  function atom(){
    var t = tk[p++];
    if (!t) throw new Error("式が途中で終わっています: " + src);
    if (t.t === "n") return ["n", t.v];
    if (t.t === "s") return ["s", t.v];
    if (t.t === "i"){
      if (!op("(")) return ["v", t.v];
      var args = [];
      if (!op(")")){ do args.push(or()); while (op(",")); if (!op(")")) throw new Error("「)」が足りません: " + src); }
      if (t.v !== "if" && !KM_FN[t.v]) throw new Error("関数「" + t.v + "」はありません (使えるのは if, " + Object.keys(KM_FN).join(", ") + ")");
      if (t.v === "if" && args.length !== 3) throw new Error("if は if(条件, 真のとき, 偽のとき) と書きます");
      return ["c", t.v, args];
    }
    if (t.v === "("){ var e = or(); if (!op(")")) throw new Error("「)」が足りません: " + src); return e; }
    throw new Error("式を読めません: 「" + t.v + "」のあたり");
  }
  function pow(){ var a = atom(); return op("^") ? ["b", "^", a, unary()] : a; }
  function unary(){ return op("-") ? ["u", unary()] : pow(); }
  var mul = bin(unary, ["*", "/", "%"]), add = bin(mul, ["+", "-"]), cmp = bin(add, ["<=", ">=", "==", "!=", "<", ">"]), and = bin(cmp, ["&&"]), or = bin(and, ["||"]);
  var ast = or();
  if (p < tk.length) throw new Error("式を読めません: 「" + tk[p].v + "」のあたり");
  return ast;
}
function kmVars(ast, out){
  out = out || [];
  if (ast[0] === "v"){ if (out.indexOf(ast[1]) < 0) out.push(ast[1]); }
  else if (ast[0] === "c") ast[2].forEach(function(a){ kmVars(a, out); });
  else if (ast[0] === "b"){ kmVars(ast[2], out); kmVars(ast[3], out); }
  else if (ast[0] === "u") kmVars(ast[1], out);
  return out;
}
function kmEval(ast, vars){
  var a, b;
  switch (ast[0]){
    case "n": case "s": return ast[1];
    case "v":
      if (ast[1] === "pi") return Math.PI;
      if (!Object.prototype.hasOwnProperty.call(vars, ast[1])) throw new Error("「" + ast[1] + "」が分かりません");
      a = vars[ast[1]]; if (a === null || (typeof a === "number" && isNaN(a))) throw new Error("未入力"); return a;
    case "u": return -Number(kmEval(ast[1], vars));
    case "c":
      if (ast[1] === "if") return kmEval(ast[2][0], vars) ? kmEval(ast[2][1], vars) : kmEval(ast[2][2], vars);
      return KM_FN[ast[1]].apply(null, ast[2].map(function(x){ return Number(kmEval(x, vars)); }));
    case "b":
      if (ast[1] === "&&") return kmEval(ast[2], vars) && kmEval(ast[3], vars) ? 1 : 0;
      if (ast[1] === "||") return kmEval(ast[2], vars) || kmEval(ast[3], vars) ? 1 : 0;
      a = kmEval(ast[2], vars); b = kmEval(ast[3], vars);
      switch (ast[1]){
        case "+": return typeof a === "string" || typeof b === "string" ? String(a) + String(b) : a + b;
        case "-": return a - b; case "*": return a * b; case "/": return a / b; case "%": return a % b; case "^": return Math.pow(a, b);
        case "<": return a < b ? 1 : 0; case ">": return a > b ? 1 : 0; case "<=": return a <= b ? 1 : 0; case ">=": return a >= b ? 1 : 0;
        case "==": return a == b ? 1 : 0; case "!=": return a != b ? 1 : 0;
      }
  }
  throw new Error("式を計算できません");
}
function kmFmt(v){
  if (v === null || v === undefined) return "—";
  if (typeof v === "number") return isFinite(v) ? String(Math.round(v * 1e6) / 1e6) : "—";
  return String(v);
}
/* 計算の部品: 入力 (文字列のまま) → 出力の並び。計算できない出力は value が null。 */
function kmCalc(part, raw){
  var vars = {};
  part.inputs.forEach(function(i){ var v = raw[i.name]; if (v === undefined || v === null || v === "") v = i.def === undefined ? "" : i.def; vars[i.name] = i.type === "text" ? String(v) : (v === "" || isNaN(Number(v)) ? NaN : Number(v)); });
  return part.outputs.map(function(o){
    var v = null;
    try { v = kmEval(o.ast || (o.ast = kmParseExpr(o.expr)), vars); if (typeof v === "number" && !isFinite(v)) v = null; } catch (e){ v = null; }
    vars[o.name] = v;
    return { name: o.name, unit: o.unit || "", value: v };
  });
}

/* ── 中核 2: 集計・暦・時間・出題 ── */
function kmGroup(list, valKey, by){
  var map = {}, keys = [];
  list.forEach(function(x){
    var raw = x[by.key], k = typeof raw === "boolean" ? (raw ? "はい" : "いいえ") : String(raw == null ? "" : raw);
    if (by.unit === "month") k = k.slice(0, 7); else if (by.unit === "year") k = k.slice(0, 4); else if (by.unit === "day") k = k.slice(0, 10);
    if (k === "") k = "(なし)";
    if (!map[k]){ map[k] = { k: k, sum: 0, n: 0 }; keys.push(k); }
    map[k].n++; if (valKey && typeof x[valKey] === "number") map[k].sum += x[valKey];
  });
  keys.sort();
  return keys.map(function(k){ var g = map[k]; g.v = valKey ? Math.round(g.sum * 1e6) / 1e6 : g.n; return g; });
}
function kmMonth(y, m){ return { lead: new Date(y, m - 1, 1).getDay(), days: new Date(y, m, 0).getDate() }; }
function kmYmd(y, m, d){ return y + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d; }
function kmDur(s){
  s = kmNorm(s).trim(); var m, t = 0, hit = false, re = /(\d+(?:\.\d+)?)\s*(時間|h|分|m|秒|s)?/gi;
  while ((m = re.exec(s))){ hit = true; var u = (m[2] || "分").toLowerCase(); t += parseFloat(m[1]) * (u === "時間" || u === "h" ? 3600 : u === "秒" || u === "s" ? 1 : 60); }
  return hit ? Math.round(t) : 0;
}
/* 資料の中から、言葉を含む行を探す (空白で区切った言葉を、どれも含む行。大文字と小文字は区別しない) */
function kmDocFind(docs, q, lim){
  q = String(q || "").trim().toLowerCase(); var hits = [], n = 0; if (!q) return { hits: hits, total: 0 };
  var ws = q.split(/\s+/);
  (docs || []).forEach(function(d, di){ String(d.text).split("\n").forEach(function(l, li){ var s = l.toLowerCase(); if (!ws.every(function(w){ return s.indexOf(w) >= 0; })) return; n++; if (hits.length < (lim || 100)) hits.push({ d: di, line: li, text: l.trim() }); }); });
  return { hits: hits, total: n };
}
function kmClock(sec){ sec = Math.max(0, Math.round(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; function z(n){ return (n < 10 ? "0" : "") + n; } return (h ? h + ":" : "") + z(m) + ":" + z(s); }
function kmRng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function kmShuffle(arr, rnd){ var a = arr.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function kmQuizOk(q, given){ return String(given).trim().toLowerCase() === String(q.a).trim().toLowerCase(); }

/* ── 中核 3: 交信 (橋のプログラムを「準備」と「送る」に分ける) ──
 * 準備 = 最初の secret (秘密) の行より前。機械を作り、橋を架け、較正し、訓練するところまで。 */
function kmLinkSplit(program){
  var lines = String(program).split("\n"), cut = lines.length;
  for (var i = 0; i < lines.length; i++) if (/^\s*(secret|秘密)\s/i.test(lines[i])){ cut = i; break; }
  return { setup: lines.slice(0, cut).join("\n"), rest: lines.slice(cut).join("\n") };
}
/* 波束 (数値だけのバイト列) を受け取り側の機械に入れる。合わなければ理由を返す。 */
function kmLinkLoad(H, env, buf){
  var f = H.decodeFrame(buf, 0), A = env.machines[env.from];
  if (!f.ok) return "波束を読めません (" + f.why + ")";
  if (f.kind !== H.K_THOUGHT || !f.v) return "これは思考の波束ではありません";
  if (f.n !== A.n) return "量子ビット数が違います (波束 " + f.n + "、この機械 " + A.n + ")";
  A.h = f.v; return "";
}

/* ── 中核 4: 思念波 ─────────────────────────────────────────────
 * 文章を文字のまま渡さず、符号 (0/1 の列) のままでも渡さない。文章を小さな考えのかけらに分け、
 * かけらごとに送り手の機械が位相に刻む。渡すのは、そのときの隠れ状態 (複素振幅 d 個) を
 * d 本の搬送波の「振幅と位相」に載せた連続の波形だけ。受け手は波形を周波数ごとに分けて
 * 隠れ状態を取り戻し、橋に通して自分の表し方に直し、読む。 */
var KM_WAVE_N = 128, KM_WAVE_RATE = 8000, KM_WAVE_BIN = 4;
function kmWaveEncode(states){
  var N = KM_WAVE_N, out = new Float32Array(states.length * N);
  states.forEach(function(v, i){
    var d = v.re.length, g = 0.9 / Math.sqrt(d);
    for (var t = 0; t < N; t++){ var x = 0; for (var k = 0; k < d; k++){ var w = 2 * Math.PI * (KM_WAVE_BIN + k) * t / N; x += v.re[k] * Math.cos(w) - v.im[k] * Math.sin(w); } out[i * N + t] = g * x; }
  });
  return out;
}
function kmWaveDecode(samples, d){
  var N = KM_WAVE_N, n = Math.floor(samples.length / N), out = [];
  for (var i = 0; i < n; i++){
    var re = new Float64Array(d), im = new Float64Array(d), norm = 0;
    for (var k = 0; k < d; k++){ var a = 0, b = 0; for (var t = 0; t < N; t++){ var w = 2 * Math.PI * (KM_WAVE_BIN + k) * t / N, x = samples[i * N + t]; a += x * Math.cos(w); b -= x * Math.sin(w); } re[k] = a; im[k] = b; norm += a * a + b * b; }
    norm = Math.sqrt(norm) || 1; for (k = 0; k < d; k++){ re[k] /= norm; im[k] /= norm; }
    out.push({ re: re, im: im });
  }
  return out;
}
function kmTextChunks(text, n){
  var by = new TextEncoder().encode(String(text)), bits = "", out = [];
  for (var i = 0; i < by.length; i++) bits += ("0000000" + by[i].toString(2)).slice(-8);
  while (bits.length % n) bits += "0";
  for (i = 0; i < bits.length; i += n) out.push(bits.slice(i, i + n));
  return out;
}
function kmChunksText(chunks){
  var bits = chunks.join(""), by = [];
  for (var i = 0; i + 8 <= bits.length; i += 8) by.push(parseInt(bits.slice(i, i + 8), 2));
  while (by.length && by[by.length - 1] === 0) by.pop();
  return new TextDecoder("utf-8").decode(new Uint8Array(by));
}
function kmWav(samples){
  var n = samples.length, buf = new ArrayBuffer(44 + 2 * n), dv = new DataView(buf);
  function tag(o, t){ for (var i = 0; i < 4; i++) dv.setUint8(o + i, t.charCodeAt(i)); }
  tag(0, "RIFF"); dv.setUint32(4, 36 + 2 * n, true); tag(8, "WAVE"); tag(12, "fmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, KM_WAVE_RATE, true); dv.setUint32(28, KM_WAVE_RATE * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); tag(36, "data"); dv.setUint32(40, 2 * n, true);
  for (var i = 0; i < n; i++) dv.setInt16(44 + 2 * i, Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767))), true);
  return buf;
}
function kmWavRead(buf){
  var dv = new DataView(buf), o = 12;
  function tag(p){ return String.fromCharCode(dv.getUint8(p), dv.getUint8(p + 1), dv.getUint8(p + 2), dv.getUint8(p + 3)); }
  if (buf.byteLength < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("思念波のファイル (WAV) ではありません");
  if (dv.getUint16(22, true) !== 1 || dv.getUint16(34, true) !== 16 || dv.getUint32(24, true) !== KM_WAVE_RATE) throw new Error("このアプリが書き出した思念波ではありません (1 チャンネル・16 ビット・" + KM_WAVE_RATE + " Hz が要ります)");
  while (o + 8 <= buf.byteLength && tag(o) !== "data") o += 8 + dv.getUint32(o + 4, true);
  if (o + 8 > buf.byteLength) throw new Error("思念波のファイルに波形がありません");
  var n = Math.min(dv.getUint32(o + 4, true), buf.byteLength - o - 8) >> 1, out = new Float32Array(n);
  for (var i = 0; i < n; i++) out[i] = dv.getInt16(o + 8 + 2 * i, true) / 32767;
  return out;
}
/* ── 中核 5: 空中の思念波 (スピーカー → 空気 → マイク) ──────────
 * 空中では、いつ始まったか・どれだけ遅れたか・部屋や機器がどの高さの音をどれだけ弱めたかが分からない。
 * そこで (1) 始まりの合図 (低い音から高い音へ滑るチャープ) を先頭に置き、(2) 中身の分かっている基準の波を
 * 2 個送って通り道の癖を測り、(3) どの波にも上下に 1 本ずつ目印の音を添えて、時計のずれを波ごとに直す。
 * 隠れ状態は 8 本 (2^n 本) の搬送波の振幅と位相に載る。波 1 個は前置き 16 ms + 本体 32 ms。 */
var KM_AIR = { tu: 0.032, cp: 0.016, back: 0.004, f0: 31.25, p1: 40, p2: 72, b0: 44, step: 3, lead: 0.15, chirp: 0.2, gap: 0.05, tail: 0.3, c1: 1000, c2: 2500, pilot: 0.12, gain: 0.22,
  ref: [0.3, 2.1, 4.4, 1.2, 5.6, 3.3, 0.9, 4.9] };
function kmAirFreq(k){ return (KM_AIR.b0 + KM_AIR.step * k) * KM_AIR.f0; }
function kmAirChirp(rate){
  var n = Math.round(KM_AIR.chirp * rate), out = new Float32Array(n), T = KM_AIR.chirp;
  for (var i = 0; i < n; i++){ var t = i / rate, e = Math.min(1, Math.min(t, T - t) / 0.01); out[i] = 0.6 * e * Math.sin(2 * Math.PI * (KM_AIR.c1 * t + (KM_AIR.c2 - KM_AIR.c1) * t * t / (2 * T))); }
  return out;
}
function kmAirRefState(d){ var re = new Float64Array(d), im = new Float64Array(d), a = 1 / Math.sqrt(d); for (var k = 0; k < d; k++){ re[k] = a * Math.cos(KM_AIR.ref[k % 8]); im[k] = a * Math.sin(KM_AIR.ref[k % 8]); } return { re: re, im: im }; }
/* 終わりの合図: 中身の決まった波を最後に 1 個置く。受け手はこれが見つからなければ「途中で切れた」と分かる */
function kmAirEndState(d){ var re = new Float64Array(d), im = new Float64Array(d), a = 1 / Math.sqrt(d); for (var k = 0; k < d; k++){ var ph = KM_AIR.ref[(7 - k % 8)] + (k % 2 ? Math.PI : 0); re[k] = a * Math.cos(ph); im[k] = a * Math.sin(ph); } return { re: re, im: im }; }
function kmAirEncode(states, rate){
  var A = KM_AIR, d = states[0].re.length, all = [kmAirRefState(d), kmAirRefState(d)].concat(states, [kmAirEndState(d)]), ns = Math.round((A.cp + A.tu) * rate), n0 = Math.round((A.lead + A.chirp + A.gap) * rate);
  var out = new Float32Array(n0 + all.length * ns + Math.round(A.tail * rate)), ch = kmAirChirp(rate), g = A.gain * Math.sqrt(8 / d);
  out.set(ch, Math.round(A.lead * rate));
  all.forEach(function(v, i){
    var base = n0 + i * ns;
    for (var j = 0; j < ns; j++){
      var t = j / rate - A.cp, x = A.pilot * (Math.cos(2 * Math.PI * A.p1 * A.f0 * t) + Math.cos(2 * Math.PI * A.p2 * A.f0 * t));
      for (var k = 0; k < d; k++){ var w = 2 * Math.PI * kmAirFreq(k) * t; x += g * (v.re[k] * Math.cos(w) - v.im[k] * Math.sin(w)); }
      out[base + j] = x;
    }
  });
  return out;
}
function kmFft(re, im, inv){
  var n = re.length, i, j = 0, k, t;
  for (i = 1; i < n; i++){ var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j){ t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (var len = 2; len <= n; len <<= 1){
    var ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
    for (i = 0; i < n; i += len){ var cr = 1, ci = 0; for (k = 0; k < len / 2; k++){ var a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
/* 始まりの合図を探す。返すのは合図の先頭の時刻 (秒) と、どれだけはっきり見つかったか。 */
function kmAirFind(samples, rate){
  var D = Math.max(1, Math.floor(rate / 8000)), r2 = rate / D, M = Math.floor(samples.length / D), ch = kmAirChirp(rate), L = Math.floor(ch.length / D), N = 1;
  while (N < M + L) N <<= 1;
  var yr = new Float64Array(N), yi = new Float64Array(N), cr = new Float64Array(N), ci = new Float64Array(N), i, j, a;
  for (i = 0; i < M; i++){ a = 0; for (j = 0; j < D; j++) a += samples[i * D + j]; yr[i] = a / D; }
  for (i = 0; i < L; i++){ a = 0; for (j = 0; j < D; j++) a += ch[i * D + j]; cr[i] = a / D; }
  kmFft(yr, yi, false); kmFft(cr, ci, false);
  for (i = 0; i < N; i++){ var pr = yr[i] * cr[i] + yi[i] * ci[i], pi = yi[i] * cr[i] - yr[i] * ci[i]; yr[i] = pr; yi[i] = pi; }
  kmFft(yr, yi, true);
  var best = 0, at = -1, sum = 0, lim = Math.max(1, M - L);
  for (i = 0; i < lim; i++){ a = yr[i] * yr[i]; sum += a; if (a > best){ best = a; at = i; } }
  return { t: at / r2, score: Math.sqrt(best / (sum / lim || 1)) };
}
function kmAirTone(samples, rate, start, f){
  var W = Math.round(KM_AIR.tu * rate), i0 = Math.round(start * rate), re = 0, im = 0, w = 2 * Math.PI * f / rate;
  if (i0 < 0 || i0 + W > samples.length) return null;
  for (var i = 0; i < W; i++){ var x = samples[i0 + i]; re += x * Math.cos(w * i); im -= x * Math.sin(w * i); }
  return [re, im];
}
function kmAirDecode(samples, rate, d){
  var A = KM_AIR, hit = kmAirFind(samples, rate), Ts = A.cp + A.tu, f1 = A.p1 * A.f0, f2 = A.p2 * A.f0, ref = kmAirRefState(d), H = [], P = [[0, 0], [0, 0]], k, n, y;
  if (hit.t < 0 || hit.score < 6) throw new Error("始まりの合図が聞き取れませんでした (音が小さいか、雑音が大きい)。近づけて、音量を上げて、もう一度流してください。");
  function at(n){ return hit.t + A.chirp + A.gap + n * Ts + A.cp - A.back; }
  function div(a, b){ var m = b[0] * b[0] + b[1] * b[1] || 1e-30; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }
  for (k = 0; k < d; k++) H.push([0, 0]);
  for (n = 0; n < 2; n++){
    for (k = 0; k < d; k++){ y = kmAirTone(samples, rate, at(n), kmAirFreq(k)); if (!y) throw new Error("思念波が途中で切れています。最後まで聞いてから止めてください。"); var q = div(y, [ref.re[k], ref.im[k]]); H[k][0] += q[0] / 2; H[k][1] += q[1] / 2; }
    [f1, f2].forEach(function(f, i){ y = kmAirTone(samples, rate, at(n), f); P[i][0] += y[0] / 2; P[i][1] += y[1] / 2; });
  }
  var out = [], qual = 0, last = 0, off = 0;
  for (n = 2; n < 4000; n++){
    var y1 = kmAirTone(samples, rate, at(n) + off, f1), y2 = kmAirTone(samples, rate, at(n) + off, f2); if (!y1 || !y2) break;
    var r1 = div(y1, P[0]), r2 = div(y2, P[1]), m1 = Math.hypot(r1[0], r1[1]), m2 = Math.hypot(r2[0], r2[1]); if ((m1 + m2) / 2 < 0.3) break;
    var ph1 = Math.atan2(r1[1], r1[0]), dph = Math.atan2(r2[1], r2[0]) - ph1; while (dph - last > Math.PI) dph -= 2 * Math.PI; while (dph - last < -Math.PI) dph += 2 * Math.PI; last = dph; /* 時計のずれは波ごとに少しずつしか進まないので、前の波の傾きに続けて読む */
    var re = new Float64Array(d), im = new Float64Array(d), norm = 0;
    for (k = 0; k < d; k++){
      var c = div(kmAirTone(samples, rate, at(n) + off, kmAirFreq(k)), H[k]), ph = -(ph1 + dph * (kmAirFreq(k) - f1) / (f2 - f1)), cs = Math.cos(ph), sn = Math.sin(ph);
      re[k] = c[0] * cs - c[1] * sn; im[k] = c[0] * sn + c[1] * cs; norm += re[k] * re[k] + im[k] * im[k];
    }
    norm = Math.sqrt(norm) || 1; for (k = 0; k < d; k++){ re[k] /= norm; im[k] /= norm; }
    out.push({ re: re, im: im }); qual += Math.min(m1, m2) / Math.max(m1, m2);
    /* 二台の時計がずれると聞き取りの窓が波から少しずつ滑る。目印の音の傾きから滑りを測り、次の波の窓を半分ずつ寄せる */
    var step = -0.5 * dph / (2 * Math.PI * (f2 - f1)); off += step; last = dph + 2 * Math.PI * (f2 - f1) * step;
  }
  if (!out.length) throw new Error("合図のあとに思念波がありません。");
  /* 終わりの合図は最後の波のはず。雑音で余分な波を 1〜2 個読んだときのために、終わりから 3 個まで探す */
  var end = kmAirEndState(d), total = out.length, complete = false, best = 0;
  for (var back = 0; back < 3 && back < out.length && !complete; back++){
    var lastS = out[out.length - 1 - back], er = 0, ei = 0;
    for (k = 0; k < d; k++){ er += end.re[k] * lastS.re[k] + end.im[k] * lastS.im[k]; ei += end.re[k] * lastS.im[k] - end.im[k] * lastS.re[k]; }
    best = Math.max(best, er * er + ei * ei); if (er * er + ei * ei > 0.8){ complete = true; out.length = out.length - 1 - back; }
  }
  return { states: out, start: hit.t, score: hit.score, steady: qual / total, complete: complete, end: best, drift: off };
}

/* Android (Cordova の APK) では、マイクを使う前に端末の許可を求める。ほかの環境では何もしない。 */
function kmAndroidPerm(cb){
  var w = window, done = false; function fin(p){ if (!done){ done = true; cb(p || null); } }
  function get(x){ try { return x.cordova && x.cordova.plugins && x.cordova.plugins.permissions; } catch (e){ return null; } }
  var p = get(w) || get(w.parent); if (p) return fin(p);
  if (!/Android/.test(navigator.userAgent) || location.protocol !== "https:" || location.hostname !== "localhost") return fin(null);
  var s = document.createElement("script"); s.src = "cordova.js"; s.onerror = function(){ fin(null); };
  document.addEventListener("deviceready", function(){ fin(get(w)); }, false); setTimeout(function(){ fin(get(w)); }, 3000); document.head.appendChild(s);
}

/* 送り手: かけらごとに考えを刻み、そのときの隠れ状態を並べる (reps 回ずつ) */
function kmThoughts(H, env, chunks, reps){
  var A = env.machines[env.from], out = [];
  chunks.forEach(function(c){ for (var r = 0; r < reps; r++){ var x = H.hashiInterpret("secret " + env.from + " " + c, { env: env }); if (x.error) throw new Error(x.error); out.push({ re: Float64Array.from(A.h.re), im: Float64Array.from(A.h.im) }); } });
  H.hashiInterpret(env.from + ": reset", { env: env });
  return out;
}
/* 受け手: 隠れ状態を一つずつ受け取り、橋 (または文字) で渡して読む。reps 回のうち多いものを採る。 */
function kmReceive(H, env, states, reps, via){
  var A = env.machines[env.from], out = [], votes = {}, sure = 0;
  states.forEach(function(v, i){
    A.h = { re: Float64Array.from(v.re), im: Float64Array.from(v.im) };
    var x = H.hashiInterpret("send " + env.from + " -> " + env.to + " via " + via + "\n" + env.to + ": head\n" + env.to + ": measure", { env: env }); if (x.error) throw new Error(x.error);
    var b = env.lastMeasure.bits; votes[b] = (votes[b] || 0) + 1;
    if ((i + 1) % reps === 0){ var best = ""; for (var k in votes) if (!best || votes[k] > votes[best]) best = k; out.push(best); if (votes[best] * 2 > reps) sure++; votes = {}; }
  });
  out.agree = out.length ? sure / out.length : 0; /* 繰り返しの過半が同じ読みになったかけらの割合。途切れや雑音で崩れると下がる */
  return out;
}

/* ── 画面 ───────────────────────────────────────────────────── */
function kmStart(CFG, HASHI){
  var KEY = "kikaku." + CFG.slug, S = {}, draws = [], st = document.getElementById("st");
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}"); if (!S || typeof S !== "object" || Array.isArray(S)) S = {}; } catch (e){ S = {}; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); st.textContent = ""; } catch (e){ st.textContent = "この環境では保存できません (閉じると消えます)"; } }
  function el(t, a, kids){ var e = document.createElement(t); for (var k in (a || {})){ if (k === "text") e.textContent = a[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); } (kids || []).forEach(function(c){ e.appendChild(c); }); return e; }
  function btn(text, fn, cls){ return el("button", { type: "button", class: cls || "", text: text, onclick: fn }); }
  function redraw(){ draws.forEach(function(f){ f(); }); }
  function recOf(id){ var p = null; CFG.screens.forEach(function(sc){ sc.parts.forEach(function(x){ if (x.id === id) p = x; }); }); return p; }
  function listOf(id){ return Array.isArray(S[id]) ? S[id] : []; }
  var rnd = kmRng((Date.now() ^ 0x9e3779b9) >>> 0);

  var MOUNT = {
    text: function(p, card){ String(p.text).split(/\\n|\n/).forEach(function(line){ card.appendChild(el("p", { text: line })); }); },

    record: function(p, card){
      var inputs = {}, form = el("form"), note = el("span", { class: "note", role: "status" });
      p.fields.forEach(function(f){
        var i = f.type === "text" ? el("textarea", { rows: 2 }) : el("input", { type: f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "bool" ? "checkbox" : "text", step: "any" });
        inputs[f.key] = i;
        form.appendChild(el("label", { class: f.type === "bool" ? "ck" : "" }, f.type === "bool" ? [i, el("span", { text: f.label })] : [el("span", { text: f.label }), i]));
      });
      form.appendChild(el("div", { class: "bar" }, [el("button", { type: "submit", text: "追加" }), note]));
      form.addEventListener("submit", function(e){
        e.preventDefault(); var raw = {}, list = listOf(p.id), n = list.length;
        p.fields.forEach(function(f){ raw[f.key] = f.type === "bool" ? inputs[f.key].checked : inputs[f.key].value; });
        list = recAdd(p, list, raw); if (list.length === n){ note.textContent = "何か一つは書いてください"; return; }
        note.textContent = ""; S[p.id] = list; p.fields.forEach(function(f){ if (f.type === "bool") inputs[f.key].checked = false; else if (f.type !== "date") inputs[f.key].value = ""; }); save(); redraw();
      });
      var q = el("input", { type: "search", placeholder: "探す", "aria-label": "探す", oninput: function(){ draw(); } }), cnt = el("div", { class: "cnt" }), head = el("tr"), body = el("tbody"), empty = el("div", { class: "empty", text: "まだ何もありません。上の欄に書いて「追加」を押してください。" });
      p.fields.forEach(function(f){ head.appendChild(el("th", { text: f.label })); }); head.appendChild(el("th", { text: "" }));
      var csv = btn("CSV に書き出す", function(){ var a = el("a", { href: URL.createObjectURL(new Blob(["﻿" + recCsv(p, listOf(p.id))], { type: "text/csv" })), download: CFG.slug + ".csv" }); document.body.appendChild(a); a.click(); a.remove(); }, "sub");
      card.appendChild(form);
      card.appendChild(el("div", { class: "bar" }, [q, csv])); card.appendChild(cnt);
      card.appendChild(el("div", { class: "tw" }, [el("table", {}, [el("thead", {}, [head]), body])])); card.appendChild(empty);
      function draw(){
        var list = listOf(p.id), shown = recFilter(p, list, q.value); body.textContent = "";
        shown.forEach(function(x){
          var tr = el("tr");
          p.fields.forEach(function(f){
            var td = el("td");
            if (f.type === "bool"){ var c = el("input", { type: "checkbox", "aria-label": f.label, onchange: function(){ S[p.id] = recToggle(listOf(p.id), x.id, f.key); save(); redraw(); } }); c.checked = !!x[f.key]; td.appendChild(c); } else td.textContent = String(x[f.key]);
            if (f.type === "number") td.className = "num"; tr.appendChild(td);
          });
          tr.appendChild(el("td", {}, [btn("消す", function(){ S[p.id] = recRemove(listOf(p.id), x.id); save(); redraw(); }, "del")])); body.appendChild(tr);
        });
        var sums = p.fields.filter(function(f){ return f.type === "number"; }).map(function(f){ return f.label + " の合計 " + kmFmt(recSum(shown, f.key)); });
        cnt.textContent = shown.length + " 件" + (q.value ? " (全 " + list.length + " 件)" : "") + (sums.length ? " ・ " + sums.join(" ・ ") : "");
        empty.style.display = list.length ? "none" : "block";
      }
      return draw;
    },

    agg: function(p, card){
      var body = el("tbody"), empty = el("div", { class: "empty", text: "記録を足すと、ここに集計が出ます。" });
      card.appendChild(el("div", { class: "tw" }, [el("table", {}, [el("thead", {}, [el("tr", {}, [el("th", { text: p.byLabel }), el("th", { text: p.valLabel, class: "num" }), el("th", { text: "件数", class: "num" })])]), body])])); card.appendChild(empty);
      return function(){
        var g = kmGroup(listOf(p.src), p.val, p.by), tot = 0, n = 0; body.textContent = "";
        g.forEach(function(r){ tot += r.v; n += r.n; body.appendChild(el("tr", {}, [el("td", { text: r.k }), el("td", { text: kmFmt(r.v), class: "num" }), el("td", { text: String(r.n), class: "num" })])); });
        if (g.length) body.appendChild(el("tr", { class: "total" }, [el("td", { text: "合計" }), el("td", { text: kmFmt(tot), class: "num" }), el("td", { text: String(n), class: "num" })]));
        empty.style.display = g.length ? "none" : "block";
      };
    },

    chart: function(p, card){
      var box = el("div", { class: "chart", role: "img" }), empty = el("div", { class: "empty", text: "記録を足すと、ここにグラフが出ます。" });
      card.appendChild(el("div", { class: "cnt", text: p.byLabel + " ごとの " + p.valLabel })); card.appendChild(box); card.appendChild(empty);
      return function(){
        var g = kmGroup(listOf(p.src), p.val, p.by), max = 0; box.textContent = "";
        g.forEach(function(r){ max = Math.max(max, Math.abs(r.v)); });
        g.forEach(function(r){ var bar = el("div", { class: "bar-fill" }); bar.style.width = (max ? Math.max(1, Math.abs(r.v) / max * 100) : 0) + "%"; if (r.v < 0) bar.className += " neg"; box.appendChild(el("div", { class: "row" }, [el("span", { class: "k", text: r.k }), el("span", { class: "track" }, [bar]), el("span", { class: "v", text: kmFmt(r.v) })])); });
        box.setAttribute("aria-label", g.map(function(r){ return r.k + " " + kmFmt(r.v); }).join("、"));
        empty.style.display = g.length ? "none" : "block";
      };
    },

    cal: function(p, card){
      var now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1, title = el("strong", { class: "ym" }), grid = el("div", { class: "cal" }), day = el("div", { class: "day-list" }), sel = "";
      card.appendChild(el("div", { class: "bar" }, [btn("‹ 前の月", function(){ m--; if (m < 1){ m = 12; y--; } draw(); }, "sub"), title, btn("次の月 ›", function(){ m++; if (m > 12){ m = 1; y++; } draw(); }, "sub")]));
      card.appendChild(grid); card.appendChild(day);
      function draw(){
        var mo = kmMonth(y, m), src = recOf(p.src), list = listOf(p.src), by = {}, today = kmYmd(now.getFullYear(), now.getMonth() + 1, now.getDate());
        list.forEach(function(x){ var k = String(x[p.key] || "").slice(0, 10); (by[k] = by[k] || []).push(x); });
        title.textContent = y + " 年 " + m + " 月"; grid.textContent = "";
        ["日", "月", "火", "水", "木", "金", "土"].forEach(function(w){ grid.appendChild(el("div", { class: "wd", text: w })); });
        for (var i = 0; i < mo.lead; i++) grid.appendChild(el("div", { class: "pad" }));
        for (var d = 1; d <= mo.days; d++) (function(d){
          var k = kmYmd(y, m, d), n = (by[k] || []).length;
          grid.appendChild(el("button", { type: "button", class: "d" + (n ? " has" : "") + (k === today ? " today" : "") + (k === sel ? " sel" : ""), "aria-label": m + " 月 " + d + " 日 " + n + " 件", onclick: function(){ sel = k; draw(); } }, [el("span", { text: String(d) }), el("small", { text: n ? n + " 件" : "" })]));
        })(d);
        day.textContent = "";
        if (sel){
          day.appendChild(el("div", { class: "cnt", text: sel + " ・ " + (by[sel] || []).length + " 件" }));
          (by[sel] || []).forEach(function(x){ day.appendChild(el("div", { class: "item", text: src.fields.filter(function(f){ return f.key !== p.key && x[f.key] !== "" && x[f.key] !== false; }).map(function(f){ return f.type === "bool" ? f.label : f.label + " " + x[f.key]; }).join(" ・ ") || "(記入なし)" })); });
        }
      }
      return draw;
    },

    calc: function(p, card){
      var raw = S[p.id] && typeof S[p.id] === "object" ? S[p.id] : {}, outs = el("div", { class: "outs", "aria-live": "polite" });
      p.inputs.forEach(function(i){
        var inp = el("input", { type: i.type === "text" ? "text" : "number", step: "any", inputmode: i.type === "text" ? "text" : "decimal", oninput: function(){ raw[i.name] = inp.value; S[p.id] = raw; save(); draw(); } });
        inp.value = raw[i.name] !== undefined ? raw[i.name] : (i.def !== undefined ? i.def : "");
        card.appendChild(el("label", {}, [el("span", { text: i.name + (i.unit ? " (" + i.unit + ")" : "") }), inp]));
      });
      card.appendChild(outs);
      function draw(){ outs.textContent = ""; kmCalc(p, raw).forEach(function(o){ outs.appendChild(el("div", { class: "out" }, [el("span", { class: "k", text: o.name }), el("strong", { text: kmFmt(o.value) }), el("span", { class: "u", text: o.value === null ? "" : o.unit })])); }); }
      draw();
    },

    dentaku: function(p, card){
      var inp = el("input", { type: "text", placeholder: "例  (1200 + 800) * 1.1", "aria-label": "式", autocapitalize: "off", spellcheck: "false" }), res = el("div", { class: "big", "aria-live": "polite", text: "—" }), hist = el("div", { class: "hist" });
      function go(){
        if (!inp.value.trim()) return;
        try { var v = kmEval(kmParseExpr(inp.value), {}); res.textContent = kmFmt(v); var h = Array.isArray(S[p.id]) ? S[p.id] : []; h.unshift(inp.value.trim() + " = " + kmFmt(v)); S[p.id] = h.slice(0, 20); save(); draw(); }
        catch (e){ res.textContent = e.message; }
      }
      inp.addEventListener("keydown", function(e){ if (e.key === "Enter"){ e.preventDefault(); go(); } });
      card.appendChild(el("div", { class: "bar" }, [inp, btn("=", go)])); card.appendChild(res); card.appendChild(hist);
      function draw(){ hist.textContent = ""; (Array.isArray(S[p.id]) ? S[p.id] : []).forEach(function(h){ hist.appendChild(el("div", { class: "item", text: h })); }); }
      return draw;
    },

    timer: function(p, card){
      var total = p.secs[0], left = total, end = 0, tick = null, disp = el("div", { class: "big clock", role: "timer", text: kmClock(left) }), msg = el("div", { class: "note", role: "status" });
      function stop(){ if (tick){ clearInterval(tick); tick = null; } }
      function show(){ disp.textContent = kmClock(left); disp.className = "big clock" + (left === 0 ? " done" : ""); }
      function set(s){ stop(); total = left = s; msg.textContent = ""; show(); }
      function start(){
        if (tick || left <= 0) return; end = Date.now() + left * 1000; msg.textContent = "";
        tick = setInterval(function(){ left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); show(); if (left === 0){ stop(); msg.textContent = "時間です"; try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e){} } }, 200);
      }
      if (p.secs.length > 1) card.appendChild(el("div", { class: "bar" }, p.secs.map(function(s){ return btn(kmClock(s), function(){ set(s); }, "sub"); })));
      card.appendChild(disp);
      card.appendChild(el("div", { class: "bar" }, [btn("始める", start), btn("止める", function(){ stop(); }, "sub"), btn("戻す", function(){ set(total); }, "sub"), msg]));
    },

    stopwatch: function(p, card){
      var acc = 0, t0 = 0, tick = null, disp = el("div", { class: "big clock", role: "timer", text: "00:00.0" }), laps = el("div", { class: "hist" });
      function now(){ return acc + (tick ? Date.now() - t0 : 0); }
      function fmt(ms){ return kmClock(Math.floor(ms / 1000)) + "." + Math.floor(ms % 1000 / 100); }
      function show(){ disp.textContent = fmt(now()); }
      card.appendChild(disp);
      card.appendChild(el("div", { class: "bar" }, [
        btn("始める", function(){ if (tick) return; t0 = Date.now(); tick = setInterval(show, 100); }),
        btn("止める", function(){ if (!tick) return; acc = now(); clearInterval(tick); tick = null; show(); }, "sub"),
        btn("ラップ", function(){ laps.insertBefore(el("div", { class: "item", text: (laps.children.length + 1) + ".  " + fmt(now()) }), laps.firstChild); }, "sub"),
        btn("戻す", function(){ if (tick){ clearInterval(tick); tick = null; } acc = 0; laps.textContent = ""; show(); }, "sub")]));
      card.appendChild(laps);
    },

    counter: function(p, card){
      var box = el("div");
      card.appendChild(box); card.appendChild(el("div", { class: "bar" }, [btn("すべて 0 に戻す", function(){ S[p.id] = {}; save(); draw(); }, "sub")]));
      function draw(){
        var c = S[p.id] && typeof S[p.id] === "object" ? S[p.id] : {}; box.textContent = "";
        p.items.forEach(function(name){
          function add(d){ return function(){ c[name] = Math.max(0, (c[name] || 0) + d); S[p.id] = c; save(); draw(); }; }
          var minus = btn("−", add(-1), "sub"), plus = btn("＋", add(1)); minus.setAttribute("aria-label", name + " を 1 減らす"); plus.setAttribute("aria-label", name + " を 1 増やす");
          box.appendChild(el("div", { class: "count" }, [el("span", { class: "k", text: name }), minus, el("strong", { text: String(c[name] || 0) }), plus]));
        });
      }
      return draw;
    },

    check: function(p, card){
      var box = el("div"), cnt = el("span", { class: "cnt" });
      card.appendChild(box); card.appendChild(el("div", { class: "bar" }, [btn("すべて外す", function(){ S[p.id] = {}; save(); draw(); }, "sub"), cnt]));
      function draw(){
        var c = S[p.id] && typeof S[p.id] === "object" ? S[p.id] : {}, n = 0; box.textContent = "";
        p.items.forEach(function(name){ var i = el("input", { type: "checkbox", onchange: function(){ c[name] = i.checked; S[p.id] = c; save(); draw(); } }); i.checked = !!c[name]; if (i.checked) n++; box.appendChild(el("label", { class: "ck" + (i.checked ? " on" : "") }, [i, el("span", { text: name })])); });
        cnt.textContent = n + " / " + p.items.length + (n === p.items.length ? "  すべて済み" : "");
      }
      return draw;
    },

    doc: function(p, card){
      var chars = 0; p.docs.forEach(function(d){ chars += d.text.length; });
      var inp = el("input", { type: "search", "aria-label": "資料を探す言葉", placeholder: "探す言葉 (空白で区切ると、どれも含む行)", oninput: function(){ S[p.id] = inp.value; save(); find(); } }), cnt = el("div", { class: "note", role: "status" }), list = el("div", { class: "doc-hits" });
      inp.value = typeof S[p.id] === "string" ? S[p.id] : "";
      function find(){
        list.textContent = ""; var r = kmDocFind(p.docs, inp.value, 100);
        cnt.textContent = inp.value.trim() ? (r.total ? r.total + " 行に見つかりました" + (r.total > r.hits.length ? " (最初の " + r.hits.length + " 行)" : "") : "見つかりません") : "資料 " + p.docs.length + " 件、" + chars + " 文字" + (p.cut ? " (長いので途中まで)" : "") + "。資料から取り出した文字をそのまま載せています。";
        r.hits.forEach(function(h){ list.appendChild(el("p", { class: "doc-hit" }, [el("b", { text: "[" + (p.nums[h.d]) + "] " }), document.createTextNode(h.text)])); });
      }
      card.appendChild(inp); card.appendChild(cnt); card.appendChild(list);
      p.docs.forEach(function(d, i){ card.appendChild(el("details", {}, [el("summary", { text: "[" + p.nums[i] + "] " + d.title + " (" + d.text.length + " 文字)" }), el("pre", { class: "doc-text", text: d.text })])); });
      find();
    },

    memo: function(p, card){
      var ta = el("textarea", { rows: 10, "aria-label": p.title || "メモ", placeholder: "ここに書くと、そのまま保存されます。", oninput: function(){ S[p.id] = ta.value; save(); } });
      ta.value = typeof S[p.id] === "string" ? S[p.id] : ""; card.appendChild(ta);
    },

    quiz: function(p, card){
      var box = el("div", { "aria-live": "polite" }), order = [], at = 0, right = 0;
      card.appendChild(box);
      function begin(){ order = kmShuffle(p.items.map(function(_, i){ return i; }), rnd); at = 0; right = 0; ask(); }
      function ask(){
        box.textContent = "";
        if (at >= order.length){
          box.appendChild(el("div", { class: "big", text: right + " / " + order.length + " 問 正解" }));
          var best = Math.max(right, (S[p.id] && S[p.id].best) || 0); S[p.id] = { best: best, n: order.length }; save();
          box.appendChild(el("div", { class: "cnt", text: "これまでの最高 " + best + " 問" })); box.appendChild(el("div", { class: "bar" }, [btn("もう一度", begin)])); return;
        }
        var q = p.items[order[at]], fb = el("div", { class: "note", role: "status" }), next = btn(at + 1 < order.length ? "次へ" : "結果を見る", function(){ at++; ask(); }); next.hidden = true;
        function judge(given, node){ var ok = kmQuizOk(q, given); if (ok) right++; fb.textContent = ok ? "正解" : "ちがいます。正解は「" + q.a + "」"; fb.className = "note " + (ok ? "good" : "bad"); if (node) node.className += ok ? " good" : " bad"; next.hidden = false; next.focus(); }
        box.appendChild(el("div", { class: "cnt", text: "第 " + (at + 1) + " 問 / " + order.length + " 問" })); box.appendChild(el("p", { class: "q", text: q.q }));
        if (q.wrong && q.wrong.length){
          var bs = kmShuffle([q.a].concat(q.wrong), rnd).map(function(c){ var b = btn(c, function(){ bs.forEach(function(x){ x.disabled = true; }); judge(c, b); }, "sub choice"); return b; });
          box.appendChild(el("div", { class: "choices" }, bs));
        } else {
          var inp = el("input", { type: "text", "aria-label": "答え" }), go = btn("答える", function(){ if (go.disabled) return; go.disabled = inp.disabled = true; judge(inp.value); });
          inp.addEventListener("keydown", function(e){ if (e.key === "Enter"){ e.preventDefault(); go.click(); } });
          box.appendChild(el("div", { class: "bar" }, [inp, go]));
        }
        box.appendChild(fb); box.appendChild(el("div", { class: "bar" }, [next]));
      }
      begin();
    },

    card: function(p, card){
      var order = p.items.map(function(_, i){ return i; }), at = 0, back = false, face = el("button", { type: "button", class: "flash", "aria-live": "polite", onclick: function(){ back = !back; draw(); } }), cnt = el("span", { class: "cnt" });
      card.appendChild(face);
      card.appendChild(el("div", { class: "bar" }, [btn("‹ 前", function(){ at = (at + order.length - 1) % order.length; back = false; draw(); }, "sub"), btn("次 ›", function(){ at = (at + 1) % order.length; back = false; draw(); }), btn("混ぜる", function(){ order = kmShuffle(order, rnd); at = 0; back = false; draw(); }, "sub"), cnt]));
      function draw(){ var c = p.items[order[at]]; face.textContent = back ? c.a : c.q; face.className = "flash" + (back ? " back" : ""); cnt.textContent = (at + 1) + " / " + order.length + (back ? "  (裏)" : "  (表 — 押すと裏)"); }
      draw();
    },

    lot: function(p, card){
      var res = el("div", { class: "big", "aria-live": "polite", text: "—" }), hist = el("div", { class: "hist" });
      card.appendChild(res);
      card.appendChild(el("div", { class: "bar" }, [btn(p.label || "引く", function(){ var v = p.items[Math.floor(rnd() * p.items.length)]; res.textContent = v; hist.insertBefore(el("div", { class: "item", text: (hist.children.length + 1) + ".  " + v }), hist.firstChild); }), btn("履歴を消す", function(){ hist.textContent = ""; res.textContent = "—"; }, "sub")]));
      card.appendChild(hist);
    },

    link: function(p, card){
      var sp = kmLinkSplit(p.program), env = null, held = "", tally = { bridge: [0, 0], text: [0, 0] }, chan = null;
      var note = el("div", { class: "note", role: "status", text: "「橋を架けて訓練する」を押すと、二台の機械を作り、橋だけを訓練します。" });
      var fid = el("div", { class: "chart" }), boxA = el("div", { class: "chart" }), boxB = el("div", { class: "chart" }), capA = el("div", { class: "cnt" }), capB = el("div", { class: "cnt" });
      var bits = el("input", { type: "text", inputmode: "numeric", "aria-label": "考え (0 と 1 の並び)", autocapitalize: "off" }), res = el("div", { class: "big", "aria-live": "polite", text: "—" }), score = el("div", { class: "cnt" });
      var log = el("pre", { class: "linklog", "aria-label": "実行の記録" }), file = el("input", { type: "file", hidden: "hidden", "aria-label": "波束のファイル" });
      var ta = el("textarea", { class: "prog", spellcheck: "false", autocapitalize: "off", "aria-label": "橋のプログラム (準備)" }); ta.value = sp.setup;
      function say(t, bad){ note.textContent = t; note.className = "note" + (bad ? " bad" : ""); }
      function run(src){ var r = HASHI.hashiInterpret(src, { env: env }); log.textContent += r.out.join("\n") + "\n"; log.scrollTop = log.scrollHeight; if (r.error) say("誤りがあります: " + r.error, true); return r; }
      function bars(box, m){
        box.textContent = ""; var pr = HASHI.cvProbs(HASHI.machineLogical(m));
        for (var k = 0; k < pr.length; k++){ var b = el("div", { class: "bar-fill" }); b.style.width = Math.round(pr[k] * 100) + "%"; box.appendChild(el("div", { class: "row" }, [el("span", { class: "k", text: HASHI.bitsOf(k, m.n) }), el("span", { class: "track" }, [b]), el("span", { class: "v", text: pr[k].toFixed(2) })])); }
      }
      function row(label, v, cls){ var b = el("div", { class: "bar-fill" + (cls || "") }); b.style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + "%"; return el("div", { class: "row" }, [el("span", { class: "k", text: label }), el("span", { class: "track" }, [b]), el("span", { class: "v", text: v.toFixed(3) })]); }
      function draw(){
        var on = !!env; acts.forEach(function(b){ b.disabled = !on; });
        if (!on) return;
        var A = env.machines[env.from], B = env.machines[env.to];
        capA.textContent = "機械 " + env.from + " — いま観測したら出る確率" + (held ? " (考えを持っている)" : ""); capB.textContent = "機械 " + env.to + " — いま観測したら出る確率";
        bars(boxA, A); bars(boxB, B);
        score.textContent = "当たった回数  橋 " + tally.bridge[0] + " / " + tally.bridge[1] + "   文字 " + tally.text[0] + " / " + tally.text[1];
      }
      function setup(){
        say("計算中… (橋を訓練しています)"); log.textContent = "";
        setTimeout(function(){
          var e = HASHI.hashiEnv(20261203); env = e; var t0 = Date.now(), r = run(ta.value);
          if (r.error || !e.bridge || !e.from){ env = null; if (!r.error) say("準備のプログラムに machine・bridge・calibrate・train が要ります", true); draw(); return; }
          if (!e.lastFidelity) run("fidelity 200");
          fid.textContent = ""; fid.appendChild(row("橋", e.lastFidelity.bridge)); fid.appendChild(row("文字の回線", e.lastFidelity.text, " neg")); fid.appendChild(row("文字の上限", e.lastFidelity.bound, " neg"));
          held = ""; tally = { bridge: [0, 0], text: [0, 0] }; res.textContent = "—";
          if (!bits.value) bits.value = p.secret && p.secret.length === e.machines[e.from].n ? p.secret : new Array(e.machines[e.from].n + 1).join("1");
          say("橋ができました (" + (Date.now() - t0) + " ms)。機械の中身は変えず、動いたのは橋だけです。考えを刻んで送ってみてください。"); draw();
          try { if (!chan && typeof BroadcastChannel !== "undefined"){ chan = new BroadcastChannel("kikaku." + CFG.slug + ".wave"); chan.onmessage = function(ev){ if (!env) return; if (ev.data instanceof ArrayBuffer) take(ev.data, "別の窓から"); else if (ev.data && ev.data.wave) try { readWave(new Float32Array(ev.data.wave), "別の窓から"); } catch (x){ wsay("誤りがあります: " + x.message, true); } }; } } catch (x){ chan = null; }
        }, 30);
      }
      function take(buf, from){ var why = kmLinkLoad(HASHI, env, buf); if (why){ say(why, true); return; } held = "?"; res.textContent = "—"; log.textContent += "受信: " + from + " 波束 " + buf.byteLength + " バイト (数値のみ) を機械 " + env.from + " の隠れ状態に入れた\n"; say(from + "波束を受け取りました (" + buf.byteLength + " バイト)。中身は観測するまで分かりません。「橋で送る」で " + env.to + " に渡して読みます。"); draw(); }
      function carve(){ var n = env.machines[env.from].n; if (!new RegExp("^[01]{" + n + "}$").test(bits.value.trim())){ say("考えは 0 と 1 を " + n + " 個 並べてください (例 " + new Array(n + 1).join("1").replace(/1$/, "0") + ")", true); return false; } var r = run("secret " + env.from + " " + bits.value.trim()); if (r.error) return false; held = bits.value.trim(); res.textContent = "—"; say("機械 " + env.from + " が考え " + held + " を位相に刻みました。観測すると壊れる「考えかけ」です (確率はどれも同じに見えます)。"); draw(); return true; }
      function send(via){
        if (!ready()) return;
        var want = held, r = run("send " + env.from + " -> " + env.to + " via " + via + "\n" + env.to + ": head\n" + env.to + ": measure"); if (r.error) return;
        var got = env.lastMeasure.bits; held = ""; res.textContent = got;
        if (want === "?") say((via === "bridge" ? "橋" : "文字") + "で渡し、機械 " + env.to + " が読みました: " + got + " (送り手の端末の考えと比べてください)");
        else { tally[via][1]++; if (got === want) tally[via][0]++; say((via === "bridge" ? "橋で渡しました (観測せずに)。" : "文字で渡しました (観測して単語にしてから)。") + "機械 " + env.to + " が読んだのは " + got + (got === want ? " — 考え " + want + " と同じ ✓" : " — 考え " + want + " とちがう ✗"), got !== want); }
        draw();
      }
      function ready(){ return held === "?" || (held && held === bits.value.trim()) || carve(); }
      function wave(){ if (!ready()) return null; return HASHI.encodeFrame({ kind: HASHI.K_THOUGHT, n: env.machines[env.from].n, seq: 0, total: 1, v: env.machines[env.from].h }); }
      file.addEventListener("change", function(){ var f = file.files && file.files[0]; if (!f) return; var fr = new FileReader(); fr.onload = function(){ take(fr.result, "ファイルから"); file.value = ""; }; fr.readAsArrayBuffer(f); });
      var acts = [
        btn("考えを刻む", function(){ carve(); }, "sub"), btn("橋で送る", function(){ send("bridge"); }), btn("文字で送る", function(){ send("text"); }, "sub"),
        btn("波束を書き出す", function(){ var b = wave(); if (!b) return; var a = el("a", { href: URL.createObjectURL(new Blob([b], { type: "application/octet-stream" })), download: CFG.slug + ".badawave" }); document.body.appendChild(a); a.click(); a.remove(); say("考え" + (held === "?" ? "" : " " + held) + " の波束 " + b.byteLength + " バイトを書き出しました (数値だけ。文字は入っていません)。別の端末の同じアプリで「波束を読み込む」。"); }, "sub"),
        btn("波束を読み込む", function(){ file.click(); }, "sub"),
        btn("別の窓へ送る", function(){ if (!chan){ say("この環境では窓どうしの回線が使えません。「波束を書き出す」を使ってください。", true); return; } var b = wave(); if (!b) return; chan.postMessage(b); say("同じアプリを開いている別の窓へ、波束 " + b.byteLength + " バイトを送りました。"); }, "sub")];
      card.appendChild(el("div", { class: "bar" }, [btn("橋を架けて訓練する", setup), note]));
      card.appendChild(el("div", { class: "cnt", text: "忠実度 (較正に使っていない思考での平均。1 に近いほど、そのまま届く)" })); card.appendChild(fid);
      card.appendChild(el("label", {}, [el("span", { text: "考え (0 と 1 の並び)" }), bits]));
      card.appendChild(el("div", { class: "bar" }, acts.slice(0, 3))); card.appendChild(el("div", { class: "cnt", text: "受け手が読んだ結果" })); card.appendChild(res); card.appendChild(score);
      card.appendChild(el("div", { class: "bar" }, acts.slice(3).concat([file])));
      /* 文章を思念波で渡す */
      var msg = el("textarea", { rows: 2, maxlength: "120", "aria-label": "渡す文章" }), got = el("div", { class: "got", "aria-live": "polite", text: "—" }), wnote = el("div", { class: "wnote", role: "status" }), cv = el("canvas", { class: "wave", width: "720", height: "120", role: "img", "aria-label": "思念波の波形" }), wfile = el("input", { type: "file", accept: ".wav,audio/wav", hidden: "hidden", "aria-label": "思念波のファイル" }), lastWave = null;
      msg.value = p.message || "こんにちは";
      function wsay(t, bad){ wnote.textContent = t; wnote.className = "wnote" + (bad ? " bad" : ""); }
      function plot(w){
        var g = cv.getContext && cv.getContext("2d"); if (!g) return; var W = cv.width, Hh = cv.height, n = Math.min(w.length, KM_WAVE_N * 6);
        g.clearRect(0, 0, W, Hh); g.strokeStyle = "#1f5f4a"; g.lineWidth = 1.5; g.beginPath();
        for (var i = 0; i < n; i++){ var x = i / (n - 1) * W, y = Hh / 2 - w[i] * Hh * 0.48; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
      function makeWave(){
        if (!msg.value.trim()){ wsay("渡す文章を書いてください", true); return null; }
        var ch = kmTextChunks(msg.value, env.machines[env.from].n), w = kmWaveEncode(kmThoughts(HASHI, env, ch, p.reps)); held = ""; lastWave = w; plot(w); return w;
      }
      function readStates(st, how){
        var odd = st.length % p.reps; if (odd) st = st.slice(0, st.length - odd);
        if (!st.length){ wsay("思念波の長さが合いません (このアプリは考えのかけらを " + p.reps + " 回ずつ送ります)", true); return false; }
        var chunks = kmReceive(HASHI, env, st, p.reps, "bridge"); got.textContent = kmChunksText(chunks) || "(空)"; draw();
        if (odd || chunks.agree < 0.8){ wsay("音が途中で途切れたか、雑音が大きかったようです (" + (st.length + odd) + " 波、繰り返しがそろったかけら " + Math.round(chunks.agree * 100) + "%)。上の読みは当てになりません。近づけて、もう一度流してください。", true); return false; }
        wsay(how); return true;
      }
      function readWave(w, from){
        var st = kmWaveDecode(w, 1 << env.machines[env.from].n);
        if (st.length % p.reps){ wsay("思念波の長さが合いません (このアプリは考えのかけらを " + p.reps + " 回ずつ送ります)", true); return; }
        lastWave = w; plot(w); readStates(st, from + "思念波 " + st.length + " 波 (" + (w.length / KM_WAVE_RATE).toFixed(1) + " 秒) を受け取り、周波数ごとに分けて隠れ状態に戻し、橋に通して読みました。");
      }
      /* 空中: スピーカーで流す / マイクで聞く */
      var mic = null, micBtn = null;
      function airStates(){ if (!msg.value.trim()){ wsay("渡す文章を書いてください", true); return null; } var st = kmThoughts(HASHI, env, kmTextChunks(msg.value, env.machines[env.from].n), p.reps); held = ""; draw(); return st; }
      function speak(){
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC){ wsay("この環境では音を出せません", true); return; }
        var st = airStates(); if (!st) return; var ac = new AC(), w = kmAirEncode(st, ac.sampleRate), b = ac.createBuffer(1, w.length, ac.sampleRate); b.getChannelData(0).set(w);
        var src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.onended = function(){ try { ac.close(); } catch (x){} wsay("流し終わりました。受け手の端末が読んだ文章を確かめてください。"); }; src.start(); plot(w.subarray(Math.round((KM_AIR.lead + KM_AIR.chirp + KM_AIR.gap) * ac.sampleRate)));
        wsay("思念波をスピーカーで流しています (" + (w.length / ac.sampleRate).toFixed(1) + " 秒、" + st.length + " 波)。受け手の端末は先に「マイクで聞く」を押しておきます。音量は大きめ、端末どうしは近くに。");
      }
      function micStop(decode){
        if (!mic) return; var m = mic; mic = null; micBtn.textContent = "マイクで聞く";
        try { m.proc.disconnect(); m.src.disconnect(); m.stream.getTracks().forEach(function(t){ t.stop(); }); } catch (x){}
        var rate = m.ac.sampleRate, n = 0, all; m.chunks.forEach(function(c){ n += c.length; }); all = new Float32Array(n); n = 0; m.chunks.forEach(function(c){ all.set(c, n); n += c.length; });
        try { m.ac.close(); } catch (x){}
        if (!decode) return;
        wsay("聞いた音 (" + (all.length / rate).toFixed(1) + " 秒) から思念波を取り出しています…");
        setTimeout(guard(function(){ var r = kmAirDecode(all, rate, 1 << env.machines[env.from].n);
          if (!r.complete){ if (r.states.length >= p.reps) readStates(r.states, ""); wsay("思念波が途中で切れました (終わりの合図が聞こえません。" + r.states.length + " 波まで、合図との一致 " + r.end.toFixed(2) + ")。" + (r.states.length >= p.reps ? "上の読みは途中までで、当てになりません。" : "") + "近づけて、もう一度流してください。", true); return; } plot(all.subarray(Math.round((r.start + KM_AIR.chirp + KM_AIR.gap) * rate))); readStates(r.states, "空中から思念波 " + r.states.length + " 波を聞き取り、通り道の癖と時計のずれを直して隠れ状態に戻し、橋に通して読みました。(合図のはっきりさ " + r.score.toFixed(0) + "、安定度 " + r.steady.toFixed(2) + ")"); }), 30);
      }
      function listen(){
        if (mic){ micStop(true); return; }
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ wsay("この環境ではマイクを使えません。「思念波を書き出す」でファイルにして渡してください。", true); return; }
        function open(){
          navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }).then(function(stream){
            var ac = new AC(), src = ac.createMediaStreamSource(stream), proc = ac.createScriptProcessor(8192, 1, 1), w = 2 * Math.PI * KM_AIR.p1 * KM_AIR.f0 / ac.sampleRate, peak = 0, active = 0, quiet = 0;
            mic = { ac: ac, src: src, proc: proc, stream: stream, chunks: [] }; micBtn.textContent = "聞き終わる";
            proc.onaudioprocess = function(e){
              if (!mic) return; var x = e.inputBuffer.getChannelData(0), re = 0, im = 0, len = 0; mic.chunks.forEach(function(c){ len += c.length; });
              mic.chunks.push(new Float32Array(x));
              for (var i = 0; i < x.length; i++){ re += x[i] * Math.cos(w * i); im += x[i] * Math.sin(w * i); }
              var mag = Math.hypot(re, im) / x.length; if (mag > peak) peak = mag;
              if (peak > 0.001 && mag > 0.4 * peak){ active++; quiet = 0; } else if (active >= 2) quiet++;
              if ((active >= 2 && quiet >= 5) || len / ac.sampleRate > 120) micStop(true);
            };
            src.connect(proc); proc.connect(ac.destination);
            wsay("マイクで聞いています。送り手の端末で「スピーカーで流す」を押してください。流し終わると自動で読みます (止めるなら「聞き終わる」)。");
          }, function(e){ wsay("マイクを使えません (" + (e && e.name ? e.name : "許可されていません") + ")。端末の設定でこのアプリのマイクを許可するか、「思念波を書き出す」でファイルにして渡してください。", true); });
        }
        kmAndroidPerm(function(perm){ if (perm) perm.requestPermission(perm.RECORD_AUDIO, function(){ open(); }, function(){ open(); }); else open(); });
      }
      function guard(f){ return function(){ if (!env) return; try { f(); } catch (e){ wsay("誤りがあります: " + e.message, true); } }; }
      wfile.addEventListener("change", function(){ var f = wfile.files && wfile.files[0]; if (!f) return; var fr = new FileReader(); fr.onload = guard(function(){ readWave(kmWavRead(fr.result), "ファイルから"); }); fr.readAsArrayBuffer(f); wfile.value = ""; });
      var wacts = [
        btn("思念波で送る", guard(function(){ var w = makeWave(); if (!w) return; readWave(w, ""); wsay("文章を " + (w.length / KM_WAVE_N / p.reps) + " 個の考えのかけらに分け、" + (w.length / KM_WAVE_N) + " 波の思念波 (" + (w.length / KM_WAVE_RATE).toFixed(1) + " 秒) にして渡しました。文字も 0/1 の符号も渡していません。" + (got.textContent === msg.value ? " 受け手は同じ文章を読みました ✓" : " 受け手の読みが元とちがいます ✗"), got.textContent !== msg.value); })),
        btn("文字の回線で送る (比べる)", guard(function(){ if (!msg.value.trim()) return; var st = kmThoughts(HASHI, env, kmTextChunks(msg.value, env.machines[env.from].n), p.reps); held = ""; got.textContent = kmChunksText(kmReceive(HASHI, env, st, p.reps, "text")) || "(読めない)"; draw(); wsay("かけらごとに観測して単語にしてから渡しました。考えかけが壊れるので、文章は届きません。", true); }), "sub"),
        btn("スピーカーで流す (空中へ)", guard(speak)), (micBtn = btn("マイクで聞く", guard(listen), "sub")),
        btn("思念波を聞く", guard(function(){ var w = lastWave || makeWave(); if (!w) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC){ wsay("この環境では音を出せません", true); return; } var ac = new AC(), b = ac.createBuffer(1, w.length, KM_WAVE_RATE); b.getChannelData(0).set(w); var src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.start(); wsay("思念波を音にして流しています (" + (w.length / KM_WAVE_RATE).toFixed(1) + " 秒)。"); }), "sub"),
        btn("思念波を書き出す", guard(function(){ var w = makeWave(); if (!w) return; var a = el("a", { href: URL.createObjectURL(new Blob([kmWav(w)], { type: "audio/wav" })), download: CFG.slug + "-shinenha.wav" }); document.body.appendChild(a); a.click(); a.remove(); wsay("思念波を波形のファイル (WAV、" + (w.length / KM_WAVE_RATE).toFixed(1) + " 秒) に書き出しました。別の端末の同じアプリで「思念波を読み込む」。"); }), "sub"),
        btn("思念波を読み込む", function(){ if (env) wfile.click(); }, "sub"),
        btn("思念波を別の窓へ", guard(function(){ if (!chan){ wsay("この環境では窓どうしの回線が使えません。「思念波を書き出す」を使ってください。", true); return; } var w = makeWave(); if (!w) return; chan.postMessage({ wave: w.buffer.slice(0) }); wsay("同じアプリを開いている別の窓へ、思念波 " + (w.length / KM_WAVE_N) + " 波を送りました。"); }), "sub")];
      acts = acts.concat(wacts);
      card.appendChild(el("h2", { text: "文章を思念波で渡す" }));
      card.appendChild(el("label", {}, [el("span", { text: "渡す文章 (文字のままでも、0/1 の符号のままでも渡さない)" }), msg]));
      card.appendChild(el("div", { class: "bar" }, wacts.slice(0, 2))); card.appendChild(el("div", { class: "cnt", text: "受け手が読んだ文章" })); card.appendChild(got);
      card.appendChild(cv); card.appendChild(el("div", { class: "cnt", text: "空中で渡す (受け手が先に「マイクで聞く」→ 送り手が「スピーカーで流す」)" })); card.appendChild(el("div", { class: "bar" }, wacts.slice(2, 4)));
      card.appendChild(el("div", { class: "cnt", text: "ファイル・別の窓で渡す" })); card.appendChild(el("div", { class: "bar" }, wacts.slice(4).concat([wfile]))); card.appendChild(wnote);
      card.appendChild(capA); card.appendChild(boxA); card.appendChild(capB); card.appendChild(boxB);
      card.appendChild(el("details", {}, [el("summary", { text: "準備のプログラムと実行の記録" }), ta, log]));
      draw();
    },

    bridge: function(p, card){
      var ta = el("textarea", { class: "prog", spellcheck: "false", autocapitalize: "off", "aria-label": "橋のプログラム" }), out = el("pre", { "aria-live": "polite", text: "「実行」を押すと、二台の機械の間に橋を架け、思考を文字なしで渡します。" }), note = el("span", { class: "note" });
      ta.value = p.program;
      card.appendChild(ta);
      card.appendChild(el("div", { class: "bar" }, [btn("実行", function(){ out.textContent = "計算中…"; setTimeout(function(){ var t0 = Date.now(), r = HASHI.hashiInterpret(ta.value, { env: HASHI.hashiEnv(20261203) }); out.textContent = r.out.join("\n"); note.textContent = (r.error ? "誤りがあります" : "完了") + " (" + (Date.now() - t0) + " ms)"; }, 30); }), btn("元に戻す", function(){ ta.value = p.program; }, "sub"), note]));
      card.appendChild(out);
    }
  };

  var root = document.getElementById("app"), nav = el("nav", { class: "tabs" }), panes = [];
  CFG.screens.forEach(function(sc, si){
    var pane = el("section", { class: "pane", "aria-label": sc.title });
    sc.parts.forEach(function(p){
      var card = el("div", { class: "card part-" + p.type });
      if (p.title && !(sc.parts.length === 1 && p.title === sc.title && CFG.screens.length > 1)) card.appendChild(el("h2", { text: p.title }));
      var d = MOUNT[p.type](p, card); if (d) draws.push(d);
      pane.appendChild(card);
    });
    panes.push(pane); nav.appendChild(btn(sc.title, function(){ show(si); }, "tab"));
  });
  if (panes.length > 1) root.appendChild(nav);
  panes.forEach(function(p){ root.appendChild(p); });
  function show(i){ panes.forEach(function(p, j){ p.hidden = j !== i; nav.children[j].setAttribute("aria-pressed", j === i ? "true" : "false"); }); if (S._tab !== i){ S._tab = i; save(); } redraw(); }
  show(Math.min(typeof S._tab === "number" ? S._tab : 0, panes.length - 1));
}
