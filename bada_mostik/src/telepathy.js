/* BadaMostik — Bada Telepathy の合奏版 (オーケストラ版): 文を、4 つのパートの数の列に直す
 *
 * BadaMeeting (Bada 思念会議) の「思念波」は、文章の代わりに数値だけを送る仕組みで、一覧に無い自由な文章は送れない。
 * ここでは、自由な文を、数の列 (思念波) に直す符号を足す:
 *   文 → UTF-8 のバイト列。1 バイト (8 ビット) = 2 ビットの数 (クオート。0〜3) が 4 つ
 *   4 つのクオートを、4 つのパート (第 1〜第 4 パート) が 1 つずつ受け持つ。1 パート = 量子ビット 2 個 (基底 4 つ)。合わせて 8 個
 * 符号化のプログラムは、Bada 言語の方言 (bada_silent_vim の、命令の方言) で書く:
 *   -< 条件 { … } >- { … }   条件分岐 (-< が分岐、>- が合流)     x <- 式   代入     say 式   1 行出す
 * プログラムは、ビットごとに -< で分岐して、擬似量子カーネルの命令 (X q0 など) を say で出す。
 * その命令を、Bada QuantOS の擬似量子カーネルが実行し、state で答えた基底から、4 つのパートの数を読む。
 *
 * 正直な範囲: 思考や脳波を読むものではない。文字コードを、2 ビットずつに分けて並べ直しただけで、暗号でも圧縮でもない (数の列から、誰でも元の文に戻せる)。
 *            ここの処理系は、このプログラムで使う部分 (def・-<・>-・<-・return・say・呼び出し・比較と四則) だけを実装した小さなもの。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  var MAX_BYTES = 600, PARTS = ["第 1 パート (q0 q1)", "第 2 パート (q2 q3)", "第 3 パート (q4 q5)", "第 4 パート (q6 q7)"];
  function bytesOf(text) { return Array.from(new TextEncoder().encode(String(text))); }
  function textOf(bytes) { return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes)); }
  var HEAD = ["// Bada Telepathy 合奏版 — 文を、擬似量子カーネルの命令に直すプログラム (Bada 言語の、命令の方言)",
    "// -< は分岐、>- は合流。1 バイトを、上の桁から 1 ビットずつ調べ、立っているビットの量子ビットに X をかける。",
    "def bit(b, w, gate) {", "  -< b >= w {", "    say gate", "    return b - w", "  } >- {", "    return b", "  }", "}",
    "def byte(b) {", "  say \"qubit q0 q1 q2 q3 q4 q5 q6 q7\""].concat([128, 64, 32, 16, 8, 4, 2, 1].map(function (w, i) { return "  b <- bit(b, " + w + ", \"X q" + i + "\")"; }), ["  say \"state\"", "}"]);
  // 文 → 符号化のプログラム (Bada 言語)
  function encodeProgram(text) { return HEAD.concat(bytesOf(text).map(function (b) { return "byte(" + b + ")"; })).join("\n"); }
  // 4 つのパートの数の列 → 復号のプログラム (Bada 言語)。say で、バイトの値を出す
  function decodeProgram(parts) {
    var n = parts[0].length, L = ["// Bada Telepathy 合奏版 — 4 つのパートの数から、バイトの値に戻すプログラム", "def note(a, b, c, d) {", "  -< a <-> 0 {", "    say b * 16 + c * 4 + d", "  } >- {", "    say a * 64 + b * 16 + c * 4 + d", "  }", "}"];
    for (var i = 0; i < n; i++) L.push("note(" + [0, 1, 2, 3].map(function (k) { return parts[k][i]; }).join(", ") + ")");
    return L.join("\n");
  }
  /* 小さな処理系 (このプログラムで使う部分だけ) → say で出した行の配列 */
  function run(src, maxSteps) {
    var toks = [], re = /\/\/[^\n]*|\s+|(\d+)|"((?:[^"\\]|\\.)*)"|([A-Za-z_]\w*)|(<->|<-|-<|>-|>=|<=|[-+*/%(){},<>])/y, m, pos = 0; re.lastIndex = 0;
    while (re.lastIndex < src.length) { var from = re.lastIndex; m = re.exec(src); if (!m) throw new Error("読めない文字: " + src.substr(from, 10)); if (m[1] != null) toks.push({ k: "num", v: Number(m[1]) }); else if (m[2] != null) toks.push({ k: "str", v: m[2].replace(/\\(.)/g, "$1") }); else if (m[3] != null) toks.push({ k: "id", v: m[3] }); else if (m[4] != null) toks.push({ k: "op", v: m[4] }); }
    function at(k, v) { var t = toks[pos]; return !!t && t.k === k && (v == null || t.v === v); }
    function eat(k, v) { if (!at(k, v)) throw new Error("ここに " + (v || k) + " が要ります (" + (toks[pos] ? toks[pos].v : "終わり") + ")"); return toks[pos++]; }
    function block() { eat("op", "{"); var s = []; while (!at("op", "}")) s.push(stmt()); eat("op", "}"); return s; }
    function stmt() {
      if (at("id", "def")) { pos++; var name = eat("id").v, ps = []; eat("op", "("); while (!at("op", ")")) { ps.push(eat("id").v); if (at("op", ",")) pos++; } pos++; return { t: "def", name: name, params: ps, body: block() }; }
      if (at("op", "-<")) { pos++; var c = expr(), th = block(), el = null; if (at("op", ">-")) { pos++; el = block(); } return { t: "if", c: c, th: th, el: el }; }
      if (at("id", "return")) { pos++; return { t: "ret", e: expr() }; }
      if (at("id", "say")) { pos++; return { t: "say", e: expr() }; }
      if (at("id") && toks[pos + 1] && toks[pos + 1].k === "op" && toks[pos + 1].v === "<-") { var n = toks[pos].v; pos += 2; return { t: "set", name: n, e: expr() }; }
      return { t: "expr", e: expr() };
    }
    function bin(next, ops) { return function () { var l = next(); while (at("op") && ops.indexOf(toks[pos].v) >= 0) { var o = toks[pos++].v; l = { t: "bin", o: o, l: l, r: next() }; } return l; }; }
    function prim() {
      if (at("num") || at("str")) return { t: "lit", v: toks[pos++].v };
      if (at("op", "(")) { pos++; var e = expr(); eat("op", ")"); return e; }
      var id = eat("id").v; if (!at("op", "(")) return { t: "var", name: id };
      pos++; var args = []; while (!at("op", ")")) { args.push(expr()); if (at("op", ",")) pos++; } pos++; return { t: "call", name: id, args: args };
    }
    var mul = bin(prim, ["*", "/", "%"]), add = bin(mul, ["+", "-"]), expr = bin(add, [">=", "<=", "<->", "<", ">"]);
    var prog = []; while (pos < toks.length) prog.push(stmt());
    var fns = {}, out = [], steps = 0, RET = {};
    function ev(e, env) {
      if (++steps > (maxSteps || 2e6)) throw new Error("手順が多すぎます");
      if (e.t === "lit") return e.v;
      if (e.t === "var") { if (!(e.name in env)) throw new Error("未定義の名前: " + e.name); return env[e.name]; }
      if (e.t === "call") { var f = fns[e.name]; if (!f) throw new Error("未定義の関数: " + e.name); var loc = {}; f.params.forEach(function (p, i) { loc[p] = ev(e.args[i], env); }); try { exec(f.body, loc); } catch (x) { if (x && x.ret === RET) return x.v; throw x; } return null; }
      var a = ev(e.l, env), b = ev(e.r, env);
      switch (e.o) { case "+": return a + b; case "-": return a - b; case "*": return a * b; case "/": return a / b; case "%": return a % b; case ">=": return a >= b; case "<=": return a <= b; case "<": return a < b; case ">": return a > b; default: return a === b; }
    }
    function exec(list, env) {
      list.forEach(function (s) {
        if (s.t === "def") fns[s.name] = s; else if (s.t === "if") { if (ev(s.c, env)) exec(s.th, env); else if (s.el) exec(s.el, env); }
        else if (s.t === "ret") throw { ret: RET, v: ev(s.e, env) }; else if (s.t === "say") out.push(String(ev(s.e, env))); else if (s.t === "set") env[s.name] = ev(s.e, env); else ev(s.e, env);
      });
    }
    exec(prog, {}); return out;
  }
  /* 文を符号化する。kernel は、擬似量子カーネルを実行する関数 (プログラム → 出力の文字列)
   * → { ok, text, bytes, program, commands (カーネルの命令), kets, parts [4 つのパートの数の列], wave (思念波: 数の列), branches (分岐の数), taken (立っていたビットの数), error } */
  function encode(text, kernel) {
    var bytes = bytesOf(text), r = { ok: false, text: String(text), bytes: bytes, parts: [[], [], [], []], kets: [], wave: "" };
    if (!bytes.length) { r.error = "文が空です"; return r; }
    if (bytes.length > MAX_BYTES) { r.error = "文が長すぎます (" + bytes.length + " バイト。上限は " + MAX_BYTES + " バイト)"; return r; }
    r.program = encodeProgram(text);
    try { r.commands = run(r.program); } catch (e) { r.error = "プログラムを実行できません: " + e.message; return r; }
    r.branches = bytes.length * 8; r.taken = r.commands.filter(function (c) { return /^X /.test(c); }).length;
    r.output = String(kernel(r.commands.join("\n")));
    var bad = r.output.split("\n").filter(function (l) { return /^!! /.test(l); })[0]; if (bad) { r.error = "カーネルが止まりました: " + bad.slice(3); return r; }
    r.output.split("\n").forEach(function (l) { var m = l.match(/^  \|([01]{8})⟩ 1\.000$/); if (m) r.kets.push(m[1]); });
    if (r.kets.length !== bytes.length) { r.error = "カーネルの答えが、バイトの数と合いません (" + r.kets.length + " / " + bytes.length + ")"; return r; }
    r.kets.forEach(function (k) { for (var p = 0; p < 4; p++) r.parts[p].push(parseInt(k.substr(p * 2, 2), 2)); });
    r.wave = r.kets.map(function (k, i) { return [0, 1, 2, 3].map(function (p) { return r.parts[p][i]; }).join(""); }).join(" ");
    r.ok = r.kets.every(function (k, i) { return parseInt(k, 2) === bytes[i]; });
    return r;
  }
  /* 思念波 (0〜3 の数を 4 つずつ。空白は無くてもよい) を、文に戻す → { ok, text, bytes, parts, program, error } */
  function decode(wave) {
    var d = String(wave).replace(/\s+/g, ""), r = { ok: false, text: "", bytes: [], parts: [[], [], [], []] };
    if (!d.length || /[^0-3]/.test(d)) { r.error = "思念波は、0〜3 の数だけで書きます"; return r; }
    if (d.length % 4) { r.error = "数の個数が、4 の倍数ではありません (" + d.length + " 個)。1 バイトは、4 つのパートの数 4 つです"; return r; }
    for (var i = 0; i < d.length; i++) r.parts[i % 4].push(Number(d[i]));
    r.program = decodeProgram(r.parts);
    try { r.bytes = run(r.program).map(Number); r.text = textOf(r.bytes); r.ok = true; } catch (e) { r.error = /手順|未定義|要ります|読めない/.test(e.message) ? e.message : "バイトの列が、UTF-8 の文になっていません"; }
    return r;
  }
  /* ───── 同時並行: 4 つのパートを、Bada Telegraph の音響電信で、同時に送る (和音 = 共鳴) ─────
   * Bada Telegraph (bada_meeting/src/telegraph.js。変更なし) の方式: 2 つの周波数の切り替え (FSK)・100 ボー・フレーム = 前置き + 0x7E + 長さ + 本体 + 和の検査
   * ここでは、パートごとに、別の周波数の組を割り当てる (第 1 パートは、Bada Telegraph と同じ 1000 / 1600 Hz)。
   * 4 つの信号を足し合わせると、どの瞬間にも 4 つの音が鳴る和音になる。周波数はどれも 100 Hz の倍数なので、1 ビット (10 ms) の区間で互いに直交し、
   * 受ける側は、周波数ごとの強さ (ゲーツェルの方法) で、4 つのパートを、別々に取り出せる。 */
  var SR = 16000, FREQ = [0, 1, 2, 3].map(function (p) { return { space: 1000 + 1200 * p, mark: 1600 + 1200 * p }; });
  // パートの数の列 → フレームの本体 (数の個数 2 バイト + 4 つずつ詰めたバイト)
  function payloadOf(quarts) { var out = [quarts.length & 255, quarts.length >> 8]; for (var i = 0; i < quarts.length; i += 4) out.push(((quarts[i] || 0) << 6) | ((quarts[i + 1] || 0) << 4) | ((quarts[i + 2] || 0) << 2) | (quarts[i + 3] || 0)); return out; }
  function quartsOf(payload) { var n = payload[0] | (payload[1] << 8), out = []; for (var i = 2; i < payload.length; i++) for (var k = 6; k >= 0; k -= 2) out.push((payload[i] >> k) & 3); return out.slice(0, n); }
  function bitsOf(payload, Tg) { var bits = [], k, i; for (k = 0; k < 12; k++) bits.push(1); Tg.frameBytes(payload).forEach(function (b) { bits.push(0); for (i = 0; i < 8; i++) bits.push((b >> i) & 1); bits.push(1); }); for (k = 0; k < 8; k++) bits.push(1); return bits; }
  function goertzel(s, start, n, f, sr) { var c = 2 * Math.cos(2 * Math.PI * f / sr), s1 = 0, s2 = 0, s0, i; for (i = 0; i < n; i++) { s0 = s[start + i] + c * s1 - s2; s2 = s1; s1 = s0; } return s1 * s1 + s2 * s2 - c * s1 * s2; }
  /* 4 つのパートを、同時に送る信号を作る → { signal (Float32Array), sr, bits (パートごとのビット列), slots, chords (区間ごとの和音。4 パートの mark/space を 16 進 1 桁で), payloads, seconds, serialSeconds } */
  function transmit(parts, Tg, only) {
    var payloads = parts.map(payloadOf), bits = payloads.map(function (p) { return bitsOf(p, Tg); }), slots = bits[0].length, spb = Math.round(SR / Tg.BAUD), signal = new Float32Array(slots * spb), amp = only == null ? 0.9 / 4 : 0.9;
    bits.forEach(function (bs, p) { if (only != null && only !== p) return; var ph = 0, idx = 0; bs.forEach(function (bit) { var dp = 2 * Math.PI * (bit ? FREQ[p].mark : FREQ[p].space) / SR; for (var i = 0; i < spb; i++) { signal[idx++] += Math.sin(ph) * amp; ph += dp; if (ph > 2 * Math.PI) ph -= 2 * Math.PI; } }); });
    var chords = ""; for (var t = 0; t < slots; t++) chords += ((bits[0][t] << 3) | (bits[1][t] << 2) | (bits[2][t] << 1) | bits[3][t]).toString(16);
    var nBytes = parts[0].length, serial = 0; for (var o = 0; o < nBytes; o += Tg.MAX_BODY) serial += Tg.seconds(Math.min(Tg.MAX_BODY, nBytes - o));
    return { signal: signal, sr: SR, bits: bits, slots: slots, chords: chords, payloads: payloads, seconds: Tg.seconds(payloads[0].length), serialSeconds: serial };
  }
  /* 足し合わせた信号から、4 つのパートを取り出す → { ok, parts, errors [パートごとの誤り。無ければ null] } */
  function receive(signal, Tg) {
    var spb = Math.round(SR / Tg.BAUD), slots = Math.floor(signal.length / spb), res = { ok: true, parts: [], errors: [] };
    FREQ.forEach(function (f, p) {
      var bits = [], t, err = null, bytes = [];
      for (t = 0; t < slots; t++) bits.push(goertzel(signal, t * spb, spb, f.mark, SR) > goertzel(signal, t * spb, spb, f.space, SR) ? 1 : 0);
      for (t = 12; t + 10 <= slots && !err; t += 10) {
        if (bits[t] !== 0) break;                                   // 開始ビットが無い = 後ろの詰め物
        if (bits[t + 9] !== 1) { err = "停止ビットが合いません"; break; }
        var b = 0; for (var i = 0; i < 8; i++) b |= bits[t + 1 + i] << i; bytes.push(b);
      }
      if (!err) { if (bytes[0] !== 0x7E) err = "フレームの始まりが見つかりません"; else if (bytes.length !== bytes[1] + 3) err = "長さが合いません"; else { var sum = 0; for (var k = 0; k < bytes.length - 1; k++) sum = (sum + bytes[k]) & 255; if (sum !== bytes[bytes.length - 1]) err = "和の検査が合いません"; } }
      res.errors.push(err); res.parts.push(err ? [] : quartsOf(bytes.slice(2, bytes.length - 1))); if (err) res.ok = false;
    });
    return res;
  }
  function score(r) { return PARTS.map(function (n, p) { return "  " + n + ": " + r.parts[p].join(" "); }); }
  var api = { MAX_BYTES: MAX_BYTES, PARTS: PARTS, bytesOf: bytesOf, textOf: textOf, encodeProgram: encodeProgram, decodeProgram: decodeProgram, run: run, encode: encode, decode: decode, score: score, SR: SR, FREQ: FREQ, payloadOf: payloadOf, quartsOf: quartsOf, transmit: transmit, receive: receive };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikTelepathy = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
