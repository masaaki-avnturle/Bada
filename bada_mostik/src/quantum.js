/*
 * quantum.js — 擬似量子コンピューターの模擬 (状態ベクトル) と、グローバーの探索
 *
 * 普通の計算機の上で、量子ビット n 個の状態 (2^n 個の実数の振幅) をそのまま持って、ゲートを 1 つずつ掛ける。
 * 模擬なので、本物の量子コンピューターの速さは出ない (2^n 個の数を全部書き換えるので、むしろ遅い)。
 * グローバーの探索: 印の付いた番号の振幅を、反復 (印の符号を反転 → 平均のまわりで反転) で大きくする。
 *   印を付ける (オラクル) のは、普通の言葉の照合で先に済ませたもの。探索そのものを速くしているのではない。
 * 検算: 模擬で得た確率を、理論の値 sin²((2k+1)θ), θ = asin√(M/N) と比べる。
 */
(function (global) {
  "use strict";
  var MAX_QUBITS = 14;
  function make(n) { if (!(n >= 1 && n <= MAX_QUBITS)) throw new Error("量子ビットは 1 〜 " + MAX_QUBITS + " 個"); var s = new Float64Array(1 << n); s[0] = 1; return { n: n, a: s, gates: 0 }; }
  function bit(q, t) { return 1 << (q.n - 1 - t); }                      // 量子ビット 0 が、いちばん上の桁 (Bada QuantOS と同じ並べ方)
  function H(q, t) { var m = bit(q, t), a = q.a, r = Math.SQRT1_2; for (var k = 0; k < a.length; k++) if (!(k & m)) { var x = a[k], y = a[k | m]; a[k] = r * (x + y); a[k | m] = r * (x - y); } q.gates++; }
  function X(q, t) { var m = bit(q, t), a = q.a; for (var k = 0; k < a.length; k++) if (!(k & m)) { var x = a[k]; a[k] = a[k | m]; a[k | m] = x; } q.gates++; }
  function Z(q, t) { var m = bit(q, t), a = q.a; for (var k = 0; k < a.length; k++) if (k & m) a[k] = -a[k]; q.gates++; }
  function CNOT(q, c, t) { if (c === t) throw new Error("CNOT の制御と標的が同じです"); var mc = bit(q, c), mt = bit(q, t), a = q.a; for (var k = 0; k < a.length; k++) if ((k & mc) && !(k & mt)) { var x = a[k]; a[k] = a[k | mt]; a[k | mt] = x; } q.gates++; }
  function phaseFlip(q, marked) { for (var i = 0; i < marked.length; i++) q.a[marked[i]] = -q.a[marked[i]]; q.gates++; }       // オラクル: 印の付いた番号の符号を反転
  function flipAllButZero(q) { for (var k = 1; k < q.a.length; k++) q.a[k] = -q.a[k]; q.gates++; }                          // |0…0⟩ 以外の符号を反転 (多重制御 Z に当たる)
  function probs(q) { return Array.prototype.map.call(q.a, function (x) { return x * x; }); }
  function norm(q) { var s = 0; for (var k = 0; k < q.a.length; k++) s += q.a[k] * q.a[k]; return s; }
  /* グローバーの探索。n 個の量子ビット (N = 2^n) のうち、marked (番号の配列) に印がある
   * → { n, N, M, iterations, p (印のどれかが出る確率), theory, agree, uniform (= M/N), each (印 1 つあたりの確率), norm, gates } */
  function grover(n, marked) {
    var N = 1 << n, ms = (marked || []).filter(function (k, i, a) { return k >= 0 && k < N && a.indexOf(k) === i; }), M = ms.length, q = make(n), t;
    for (t = 0; t < n; t++) H(q, t);
    var theta = M ? Math.asin(Math.sqrt(M / N)) : 0, k = M && M < N ? Math.max(0, Math.round(Math.PI / (4 * theta) - 0.5)) : 0;
    if (M && Math.pow(Math.sin((2 * k + 1) * theta), 2) < M / N) k = 0;                  // 反復で確率が下がるなら、しない (印が半分以上のとき)
    for (var it = 0; it < k; it++) { phaseFlip(q, ms); for (t = 0; t < n; t++) H(q, t); flipAllButZero(q); for (t = 0; t < n; t++) H(q, t); }
    var ps = probs(q), p = ms.reduce(function (s, i) { return s + ps[i]; }, 0), theory = M ? Math.pow(Math.sin((2 * k + 1) * theta), 2) : 0;
    return { n: n, N: N, M: M, iterations: k, p: p, theory: theory, agree: Math.abs(p - theory) < 1e-9, uniform: M / N, each: M ? p / M : 0, norm: norm(q), gates: q.gates, probs: ps };
  }
  // Bada QuantOS の擬似量子カーネルが出す状態の文 (「  |01⟩ 0.500」の行) を、振幅の配列に読む
  function parseKernel(text, n) { var a = new Float64Array(1 << n); String(text).split("\n").forEach(function (l) { var m = /^\s*\|([01]+)⟩\s+(-?\d+(?:\.\d+)?)/.exec(l); if (m && m[1].length === n) a[parseInt(m[1], 2)] = parseFloat(m[2]); }); return a; }
  // 2 量子ビットのグローバー (印は 0〜3 の 1 つ) を、H・X・Z・CNOT だけで書いたプログラム (Bada QuantOS のカーネルで、そのまま動く)
  function grover2Program(target) {
    var b0 = (target >> 1) & 1, b1 = target & 1, L = ["qubit q0 q1", "H q0", "H q1"], cz = ["H q1", "CNOT q0 q1", "H q1"];
    if (!b0) L.push("X q0"); if (!b1) L.push("X q1"); L = L.concat(cz); if (!b0) L.push("X q0"); if (!b1) L.push("X q1");      // オラクル: |target⟩ の符号を反転
    L = L.concat(["H q0", "H q1", "X q0", "X q1"], cz, ["X q0", "X q1", "H q0", "H q1", "state"]);                              // 平均のまわりで反転
    return L.join("\n");
  }
  var api = { MAX_QUBITS: MAX_QUBITS, make: make, H: H, X: X, Z: Z, CNOT: CNOT, phaseFlip: phaseFlip, flipAllButZero: flipAllButZero, probs: probs, norm: norm, grover: grover, parseKernel: parseKernel, grover2Program: grover2Program };
  global.BadaMostikQuantum = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
