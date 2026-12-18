/*
 * Bada Singularity — engine.js
 *
 * 量子プログラミング言語 Bada と擬似量子シミュレータの総決算。DOM に触れない純ロジック。
 *   1. 複素状態ベクトル・シミュレータ (最大 12 量子ビット)
 *   2. 量子 Bada 言語 (字句解析 → 構文解析 → 実行。def / for / if / assert つき)
 *   3. 量子暗号 (BB84 / E91 + CHSH / ワンタイムパッド / Jones 封緘)
 *   4. 全アプリの「量子核」— リポジトリ内の各アプリを量子 Bada プログラムで表し、assert で検算
 *   5. 特異点エンジン — 回路合成器が自分の解をマクロとして取り込み、次の探索を速くする (有界)
 *   6. 生成 AI カーネル — 日本語の依頼 → 量子 Bada → 実行と検算
 */
"use strict";

var SG_VERSION = "1.0.0";
var SG_MAX_QUBITS = 12;
var SG_QBER_LIMIT = 0.11;     /* BB84: これを超えたら鍵を破棄 */
var SG_CHSH_LIMIT = 2.2;      /* E91: 標本 S がこれ以下なら鍵を破棄 (古典上限 2 に統計の余裕を加えた値) */

/* ───────── 乱数とハッシュ (決定論的。暗号学的強度はない) ───────── */
function sgRng(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function sgHash(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function sgHex(n) { return ("00000000" + (n >>> 0).toString(16)).slice(-8); }

/* ───────── 1. 状態ベクトル・シミュレータ ───────── */
/* 量子ビット 0 が表示上の最左 (最上位ビット)。|q0 q1 … q(n-1)⟩ */
function qsNew(n) {
  var N = 1 << n, s = { n: n, re: new Float64Array(N), im: new Float64Array(N) };
  s.re[0] = 1;
  return s;
}
function qsClone(s) { return { n: s.n, re: new Float64Array(s.re), im: new Float64Array(s.im) }; }
function qsMask(s, q) { return 1 << (s.n - 1 - q); }
function qsGrow(s) {                 /* |ψ⟩ → |ψ⟩⊗|0⟩ */
  var t = { n: s.n + 1, re: new Float64Array(2 << s.n), im: new Float64Array(2 << s.n) };
  for (var i = 0; i < (1 << s.n); i++) { t.re[i << 1] = s.re[i]; t.im[i << 1] = s.im[i]; }
  return t;
}
function qsZero(s) { s.re.fill(0); s.im.fill(0); s.re[0] = 1; }

/* m = [ar,ai, br,bi, cr,ci, dr,di] は行列 [[a,b],[c,d]]。ctrlMask の全ビットが 1 のときだけ作用 */
function qsApply1(s, q, m, ctrlMask) {
  var N = 1 << s.n, bit = qsMask(s, q), cm = ctrlMask | 0, re = s.re, im = s.im;
  for (var i = 0; i < N; i++) {
    if (i & bit) continue;
    if ((i & cm) !== cm) continue;
    var j = i | bit, xr = re[i], xi = im[i], yr = re[j], yi = im[j];
    re[i] = m[0] * xr - m[1] * xi + m[2] * yr - m[3] * yi;
    im[i] = m[0] * xi + m[1] * xr + m[2] * yi + m[3] * yr;
    re[j] = m[4] * xr - m[5] * xi + m[6] * yr - m[7] * yi;
    im[j] = m[4] * xi + m[5] * xr + m[6] * yi + m[7] * yr;
  }
}
function qsSwap(s, a, b, ctrlMask) {
  var N = 1 << s.n, ma = qsMask(s, a), mb = qsMask(s, b), cm = ctrlMask | 0, t;
  for (var i = 0; i < N; i++) {
    if (!(i & ma) || (i & mb)) continue;
    if ((i & cm) !== cm) continue;
    var j = i ^ ma ^ mb;
    t = s.re[i]; s.re[i] = s.re[j]; s.re[j] = t;
    t = s.im[i]; s.im[i] = s.im[j]; s.im[j] = t;
  }
}
/* 実 4×4 行列 U (行優先 16 要素) を量子ビット a,b に作用。基底の順は |ab⟩ = 00,01,10,11 */
function qsApply2Real(s, a, b, U) {
  var N = 1 << s.n, ma = qsMask(s, a), mb = qsMask(s, b);
  var idx = [0, 0, 0, 0], vr = [0, 0, 0, 0], vi = [0, 0, 0, 0];
  for (var i = 0; i < N; i++) {
    if (i & (ma | mb)) continue;
    idx[0] = i; idx[1] = i | mb; idx[2] = i | ma; idx[3] = i | ma | mb;
    for (var k = 0; k < 4; k++) { vr[k] = s.re[idx[k]]; vi[k] = s.im[idx[k]]; }
    for (var r = 0; r < 4; r++) {
      var xr = 0, xi = 0;
      for (var c = 0; c < 4; c++) { xr += U[r * 4 + c] * vr[c]; xi += U[r * 4 + c] * vi[c]; }
      s.re[idx[r]] = xr; s.im[idx[r]] = xi;
    }
  }
}
var SG_R2 = Math.SQRT1_2;
/* Kauffman–Lomonaco の Bell 基底 R 行列。Yang–Baxter 方程式の解で、かつエンタングルする */
var SG_BRAID = [SG_R2, 0, 0, SG_R2, 0, SG_R2, -SG_R2, 0, 0, SG_R2, SG_R2, 0, -SG_R2, 0, 0, SG_R2];
var SG_BRAID_INV = [SG_R2, 0, 0, -SG_R2, 0, SG_R2, SG_R2, 0, 0, -SG_R2, SG_R2, 0, SG_R2, 0, 0, SG_R2];

function gateMatrix(name, th) {
  var c, s2;
  switch (name) {
    case "H": return [SG_R2, 0, SG_R2, 0, SG_R2, 0, -SG_R2, 0];
    case "X": return [0, 0, 1, 0, 1, 0, 0, 0];
    case "Y": return [0, 0, 0, -1, 0, 1, 0, 0];
    case "Z": return [1, 0, 0, 0, 0, 0, -1, 0];
    case "S": return [1, 0, 0, 0, 0, 0, 0, 1];
    case "SDG": return [1, 0, 0, 0, 0, 0, 0, -1];
    case "T": return [1, 0, 0, 0, 0, 0, SG_R2, SG_R2];
    case "TDG": return [1, 0, 0, 0, 0, 0, SG_R2, -SG_R2];
    case "P": return [1, 0, 0, 0, 0, 0, Math.cos(th), Math.sin(th)];
    case "RX": c = Math.cos(th / 2); s2 = Math.sin(th / 2); return [c, 0, 0, -s2, 0, -s2, c, 0];
    case "RY": c = Math.cos(th / 2); s2 = Math.sin(th / 2); return [c, 0, -s2, 0, s2, 0, c, 0];
    case "RZ": c = Math.cos(th / 2); s2 = Math.sin(th / 2); return [c, -s2, 0, 0, 0, 0, c, s2];
  }
  return null;
}
function qsProbs(s) {
  var N = 1 << s.n, p = new Float64Array(N);
  for (var i = 0; i < N; i++) p[i] = s.re[i] * s.re[i] + s.im[i] * s.im[i];
  return p;
}
function qsProb1(s, q) {
  var N = 1 << s.n, bit = qsMask(s, q), p = 0;
  for (var i = 0; i < N; i++) if (i & bit) p += s.re[i] * s.re[i] + s.im[i] * s.im[i];
  return p;
}
function qsMeasureQubit(s, q, rng) {
  var p1 = qsProb1(s, q), out = rng() < p1 ? 1 : 0, bit = qsMask(s, q), N = 1 << s.n;
  var norm = Math.sqrt(out ? p1 : 1 - p1) || 1;
  for (var i = 0; i < N; i++) {
    if (((i & bit) ? 1 : 0) !== out) { s.re[i] = 0; s.im[i] = 0; }
    else { s.re[i] /= norm; s.im[i] /= norm; }
  }
  return out;
}
function qsMeasureAll(s, rng) {
  var N = 1 << s.n, r = rng(), acc = 0, pick = N - 1, last = 0;
  for (var i = 0; i < N; i++) {
    var p = s.re[i] * s.re[i] + s.im[i] * s.im[i];
    if (p > 0) last = i;
    acc += p;
    if (r < acc) { pick = i; break; }
  }
  if (i === N) pick = last;
  s.re.fill(0); s.im.fill(0); s.re[pick] = 1;
  return pick;
}
function qsExpectZ(s, q) { return 1 - 2 * qsProb1(s, q); }
function qsExpectZZ(s, a, b) {
  var N = 1 << s.n, ma = qsMask(s, a), mb = qsMask(s, b), e = 0;
  for (var i = 0; i < N; i++) {
    var p = s.re[i] * s.re[i] + s.im[i] * s.im[i];
    e += (((i & ma) ? 1 : 0) ^ ((i & mb) ? 1 : 0)) ? -p : p;
  }
  return e;
}
function qsFidelity(a, b) {
  if (a.n !== b.n) return 0;
  var N = 1 << a.n, xr = 0, xi = 0;
  for (var i = 0; i < N; i++) {
    xr += a.re[i] * b.re[i] + a.im[i] * b.im[i];
    xi += a.re[i] * b.im[i] - a.im[i] * b.re[i];
  }
  return xr * xr + xi * xi;
}
function qsEntropy(s) {
  var p = qsProbs(s), h = 0;
  for (var i = 0; i < p.length; i++) if (p[i] > 1e-15) h -= p[i] * Math.log(p[i]) / Math.LN2;
  return h;
}
/* 量子ビット q の縮約密度行列のフォン・ノイマン エントロピー (もつれ量) */
function qsQubitEntropy(s, q) {
  var N = 1 << s.n, bit = qsMask(s, q), r00 = 0, r11 = 0, xr = 0, xi = 0;
  for (var i = 0; i < N; i++) {
    if (i & bit) continue;
    var j = i | bit;
    r00 += s.re[i] * s.re[i] + s.im[i] * s.im[i];
    r11 += s.re[j] * s.re[j] + s.im[j] * s.im[j];
    xr += s.re[i] * s.re[j] + s.im[i] * s.im[j];
    xi += s.im[i] * s.re[j] - s.re[i] * s.im[j];
  }
  var d = Math.sqrt((r00 - r11) * (r00 - r11) + 4 * (xr * xr + xi * xi));
  var l1 = (1 + d) / 2, l2 = (1 - d) / 2, h = 0;
  if (l1 > 1e-15) h -= l1 * Math.log(l1) / Math.LN2;
  if (l2 > 1e-15) h -= l2 * Math.log(l2) / Math.LN2;
  return h;
}
function qsMark(s, k) { s.re[k] = -s.re[k]; s.im[k] = -s.im[k]; }
function qsDiffuse(s) {              /* 2|s⟩⟨s| − I */
  var N = 1 << s.n, mr = 0, mi = 0, i;
  for (i = 0; i < N; i++) { mr += s.re[i]; mi += s.im[i]; }
  mr /= N; mi /= N;
  for (i = 0; i < N; i++) { s.re[i] = 2 * mr - s.re[i]; s.im[i] = 2 * mi - s.im[i]; }
}
function qsQFT(s, qs, inverse) {
  var m = qs.length, j, k, sign = inverse ? -1 : 1;
  if (!inverse) {
    for (j = 0; j < m; j++) {
      qsApply1(s, qs[j], gateMatrix("H"));
      for (k = j + 1; k < m; k++) qsApply1(s, qs[j], gateMatrix("P", Math.PI / (1 << (k - j))), qsMask(s, qs[k]));
    }
    for (j = 0; j < (m >> 1); j++) qsSwap(s, qs[j], qs[m - 1 - j]);
  } else {
    for (j = 0; j < (m >> 1); j++) qsSwap(s, qs[j], qs[m - 1 - j]);
    for (j = m - 1; j >= 0; j--) {
      for (k = m - 1; k > j; k--) qsApply1(s, qs[j], gateMatrix("P", sign * Math.PI / (1 << (k - j))), qsMask(s, qs[k]));
      qsApply1(s, qs[j], gateMatrix("H"));
    }
  }
}
function qsBits(i, n) { var b = i.toString(2); while (b.length < n) b = "0" + b; return b; }

/* ───────── 3. 量子暗号 ───────── */
function utf8Enc(str) {
  var out = [], i, c;
  for (i = 0; i < str.length; i++) {
    c = str.codePointAt(i);
    if (c > 0xFFFF) i++;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}
function utf8Dec(b) {
  var s = "", i = 0, c;
  while (i < b.length) {
    c = b[i++];
    if (c >= 0xF0) c = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    else if (c >= 0xE0) c = ((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    else if (c >= 0xC0) c = ((c & 31) << 6) | (b[i++] & 63);
    s += String.fromCodePoint(c);
  }
  return s;
}
function bytesHex(b) { return b.map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }

/* BB84: 1 ラウンドごとに 1 量子ビットを実際にシミュレートする。eve = intercept-resend 攻撃 */
function bb84Run(rounds, eve, rng) {
  var H = gateMatrix("H"), X = gateMatrix("X"), log = [], siftA = [], siftB = [];
  for (var i = 0; i < rounds; i++) {
    var a = rng() < 0.5 ? 1 : 0, ab = rng() < 0.5 ? 1 : 0, s = qsNew(1), eb = -1, e = -1;
    if (a) qsApply1(s, 0, X);
    if (ab) qsApply1(s, 0, H);
    if (eve) {
      eb = rng() < 0.5 ? 1 : 0;
      if (eb) qsApply1(s, 0, H);
      e = qsMeasureQubit(s, 0, rng);
      if (eb) qsApply1(s, 0, H);          /* 測った基底のまま再送 */
    }
    var bb = rng() < 0.5 ? 1 : 0;
    if (bb) qsApply1(s, 0, H);
    var b = qsMeasureQubit(s, 0, rng), keep = ab === bb;
    if (keep) { siftA.push(a); siftB.push(b); }
    if (log.length < 32) log.push({ a: a, ab: ab, eb: eb, e: e, bb: bb, b: b, keep: keep });
  }
  /* ふるい鍵の偶数番目を公開して QBER を測り、奇数番目を鍵にする */
  var err = 0, sample = 0, keyA = [], keyB = [];
  for (var k = 0; k < siftA.length; k++) {
    if (k % 2 === 0) { sample++; if (siftA[k] !== siftB[k]) err++; }
    else { keyA.push(siftA[k]); keyB.push(siftB[k]); }
  }
  var qber = sample ? err / sample : 1, secure = sample > 0 && qber <= SG_QBER_LIMIT;
  if (!secure) { keyA = []; keyB = []; }
  return { protocol: "BB84", rounds: rounds, eve: !!eve, sifted: siftA.length, sample: sample, qber: qber,
           secure: secure, keyA: keyA, keyB: keyB, log: log };
}
/* E91: Bell 対を配り、CHSH の S で盗聴を検定する。eve = 両粒子を Z 基底で測ってから渡す */
function e91Run(pairs, eve, rng) {
  var H = gateMatrix("H"), X = gateMatrix("X");
  var angA = [0, Math.PI / 4, Math.PI / 2], angB = [Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4];
  var sum = {}, cnt = {}, keyA = [], keyB = [], mism = 0;
  for (var i = 0; i < pairs; i++) {
    var s = qsNew(2);
    qsApply1(s, 0, H); qsApply1(s, 1, X, qsMask(s, 0));
    if (eve) { qsMeasureQubit(s, 0, rng); qsMeasureQubit(s, 1, rng); }
    var ai = Math.floor(rng() * 3), bi = Math.floor(rng() * 3);
    qsApply1(s, 0, gateMatrix("RY", -angA[ai]));
    qsApply1(s, 1, gateMatrix("RY", -angB[bi]));
    var ra = qsMeasureQubit(s, 0, rng), rb = qsMeasureQubit(s, 1, rng);
    if ((ai === 1 && bi === 0) || (ai === 2 && bi === 1)) {      /* 同じ角度 → 鍵 */
      keyA.push(ra); keyB.push(rb); if (ra !== rb) mism++;
    } else if (ai !== 1 && bi !== 1) {                           /* CHSH の 4 組 */
      var key = ai + "," + bi;
      sum[key] = (sum[key] || 0) + (ra === rb ? 1 : -1); cnt[key] = (cnt[key] || 0) + 1;
    }
  }
  function E(k) { return cnt[k] ? sum[k] / cnt[k] : 0; }
  var S = E("0,0") - E("0,2") + E("2,0") + E("2,2");
  var secure = S > SG_CHSH_LIMIT && keyA.length > 0;
  var keyErr = keyA.length ? mism / keyA.length : 1;
  if (!secure) { keyA = []; keyB = []; }
  return { protocol: "E91", rounds: pairs, eve: !!eve, chsh: S, secure: secure, keyError: keyErr,
           keyA: keyA, keyB: keyB, sifted: keyA.length };
}
/* ワンタイムパッド: 鍵ビットは平文ビットと同数を消費し、使い回さない */
function otpXor(bytes, keyBits, offset) {
  if (keyBits.length - offset < bytes.length * 8) return null;
  var out = [];
  for (var i = 0; i < bytes.length; i++) {
    var k = 0;
    for (var j = 0; j < 8; j++) k = (k << 1) | keyBits[offset + i * 8 + j];
    out.push(bytes[i] ^ k);
  }
  return out;
}

/* Jones 多項式 (組みひも閉包の Kauffman ブラケット状態和) */
function polyAddTerm(p, e, c) { var v = (p[e] || 0) + c; if (v === 0) delete p[e]; else p[e] = v; }
function polyMul(a, b) {
  var out = {};
  Object.keys(a).forEach(function (ea) {
    Object.keys(b).forEach(function (eb) { polyAddTerm(out, Number(ea) + Number(eb), a[ea] * b[eb]); });
  });
  return out;
}
function kauffmanBracket(word) {
  var c = word.length, strands = 2, l;
  if (c > 12) throw new Error("交差は 12 個まで");
  for (l = 0; l < c; l++) strands = Math.max(strands, Math.abs(word[l]) + 1);
  if (c === 0) return { poly: { 0: 1 }, strands: 1, writhe: 0 };
  var d = { 2: -1 }; d[-2] = -1;
  var dpow = [{ 0: 1 }];
  for (l = 1; l <= c + strands; l++) dpow.push(polyMul(dpow[l - 1], d));
  var total = {}, n = c * strands, uf = new Int32Array(n), writhe = 0;
  function find(x) { while (uf[x] !== x) { uf[x] = uf[uf[x]]; x = uf[x]; } return x; }
  function uni(x, y) { x = find(x); y = find(y); if (x !== y) uf[x] = y; }
  for (l = 0; l < c; l++) writhe += word[l] > 0 ? 1 : -1;     /* σᵢ は正の交差 (右手三葉結び目 σ₁³ → −t⁴+t³+t) */
  for (var mask = 0; mask < (1 << c); mask++) {
    var a = 0, x;
    for (x = 0; x < n; x++) uf[x] = x;
    for (l = 0; l < c; l++) {
      var g = word[l], i = Math.abs(g) - 1, top = l * strands, bot = ((l + 1) % c) * strands;
      for (x = 0; x < strands; x++) if (x !== i && x !== i + 1) uni(top + x, bot + x);
      var isA = (mask >> l) & 1, vertical = (g > 0) ? !!isA : !isA;
      if (vertical) { uni(top + i, bot + i); uni(top + i + 1, bot + i + 1); }
      else { uni(top + i, top + i + 1); uni(bot + i, bot + i + 1); }
      a += isA ? 1 : -1;
    }
    var loops = 0;
    for (x = 0; x < n; x++) if (find(x) === x) loops++;
    var term = dpow[loops - 1];
    Object.keys(term).forEach(function (e) { polyAddTerm(total, Number(e) + a, term[e]); });
  }
  return { poly: total, strands: strands, writhe: writhe };
}
/* V(t) を {t の指数×4 : 係数} で返す (t = A⁻⁴、V = (−A³)^(−w)⟨K⟩) */
function jonesPoly(word) {
  var kb = kauffmanBracket(word), w = kb.writhe, sign = (Math.abs(w) % 2) ? -1 : 1, out = {};
  Object.keys(kb.poly).forEach(function (e) { polyAddTerm(out, -(Number(e) - 3 * w), sign * kb.poly[e]); });
  return { quarter: out, writhe: w, strands: kb.strands, text: jonesText(out) };
}
function jonesText(q) {
  var keys = Object.keys(q).map(Number).sort(function (x, y) { return y - x; });
  if (!keys.length) return "0";
  return keys.map(function (e, i) {
    var c = q[e], abs = Math.abs(c), ex = e / 4, body;
    var exs = Number.isInteger(ex) ? String(ex) : (Number.isInteger(ex * 2) ? (ex * 2) + "/2" : e + "/4");
    if (e === 0) body = String(abs);
    else body = (abs === 1 ? "" : abs) + (exs === "1" ? "t" : "t^" + (exs.indexOf("/") >= 0 || ex < 0 ? "(" + exs + ")" : exs));
    return (i === 0 ? (c < 0 ? "-" : "") : (c < 0 ? " - " : " + ")) + body;
  }).join("");
}

/* ───────── 2. 量子 Bada 言語 ───────── */
function BadaError(msg, line) { this.bada = true; this.msg = msg; this.line = line || 0; }

var BADA_ALIAS = {
  "量子ビット": "qubit", "レジスタ": "qreg", "測定": "measure", "状態": "state", "確率": "probs", "表示": "print",
  "繰り返し": "repeat", "もし": "if", "でなければ": "else", "定義": "def", "検証": "assert", "初期化": "reset",
  "暗号化": "encrypt", "復号": "decrypt", "アプリ": "app", "鍵配送": "bb84", "盗聴": "eve"
};
/* 名前 → [量子ビット数, パラメータ数] */
var BADA_GATES = {
  H: [1, 0], X: [1, 0], Y: [1, 0], Z: [1, 0], S: [1, 0], SDG: [1, 0], T: [1, 0], TDG: [1, 0],
  RX: [1, 1], RY: [1, 1], RZ: [1, 1], P: [1, 1],
  CNOT: [2, 0], CX: [2, 0], CY: [2, 0], CZ: [2, 0], CH: [2, 0], CP: [2, 1], CRY: [2, 1],
  SWAP: [2, 0], CCX: [3, 0], TOFFOLI: [3, 0], CSWAP: [3, 0], BRAID: [2, 0], BRAIDI: [2, 0]
};

function badaTokenize(src) {
  var toks = [], i = 0, line = 1, n = src.length, m, c;
  var two = ["..", "==", "!=", "<=", ">=", "&&", "||"];
  while (i < n) {
    c = src[i];
    if (c === "\n") { toks.push({ t: "nl", line: line }); line++; i++; continue; }
    if (c === ";") { toks.push({ t: "nl", line: line }); i++; continue; }
    if (c === " " || c === "\t" || c === "\r" || c === "\u3000") { i++; continue; }
    if (c === "#" || (c === "/" && src[i + 1] === "/")) { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === '"') {
      var j = i + 1, str = "";
      while (j < n && src[j] !== '"' && src[j] !== "\n") { str += src[j]; j++; }
      if (src[j] !== '"') throw new BadaError("文字列が閉じていません", line);
      toks.push({ t: "str", v: str, line: line }); i = j + 1; continue;
    }
    m = /^\d+(\.\d+)?/.exec(src.slice(i, i + 40));
    if (m) { toks.push({ t: "num", v: parseFloat(m[0]), line: line }); i += m[0].length; continue; }
    if (two.indexOf(src.slice(i, i + 2)) >= 0) { toks.push({ t: "op", v: src.slice(i, i + 2), line: line }); i += 2; continue; }
    if ("+-*/%^()[]{},=<>!".indexOf(c) >= 0) { toks.push({ t: "op", v: c, line: line }); i++; continue; }
    m = /^[A-Za-z_\u00C0-\u2FFF\u3001-\uFFFF][A-Za-z0-9_\u00C0-\u2FFF\u3001-\uFFFF]*/.exec(src.slice(i, i + 80));
    if (m) {
      var id = m[0];
      toks.push({ t: "id", v: Object.prototype.hasOwnProperty.call(BADA_ALIAS, id) ? BADA_ALIAS[id] : id, line: line });
      i += id.length; continue;
    }
    throw new BadaError("読めない文字 '" + c + "'", line);
  }
  toks.push({ t: "nl", line: line }); toks.push({ t: "eof", line: line });
  return toks;
}

function badaParse(src) {
  var T = badaTokenize(src), pos = 0;
  function peek(k) { return T[pos + (k || 0)]; }
  function next() { return T[pos++]; }
  function isOp(v, k) { var t = peek(k); return t.t === "op" && t.v === v; }
  function isId(v) { var t = peek(); return t.t === "id" && (v === undefined || t.v === v); }
  function expectOp(v) { if (!isOp(v)) throw new BadaError("'" + v + "' が必要です", peek().line); next(); }
  function expectId() { if (peek().t !== "id") throw new BadaError("名前が必要です", peek().line); return next().v; }
  function skipNl() { while (peek().t === "nl") next(); }

  function qref() {
    var t = next(), idx = null;
    if (t.t !== "id") throw new BadaError("量子ビット名が必要です", t.line);
    if (isOp("[")) { next(); idx = expr(); expectOp("]"); }
    return { name: t.v, idx: idx, line: t.line };
  }
  function qrefs() { var out = []; while (peek().t === "id") out.push(qref()); return out; }

  function primary() {
    var t = next();
    if (t.t === "num") return { k: "num", v: t.v };
    if (t.t === "str") return { k: "str", v: t.v };
    if (t.t === "op" && t.v === "(") { var e = expr(); expectOp(")"); return e; }
    if (t.t === "id") {
      if (t.v === "measure") return { k: "meas", q: peek().t === "id" ? qref() : null, line: t.line };
      if (isOp("(")) {
        next();
        var args = [], qfn = { prob: 1, ez: 1, zz: 1, ent: 1 }[t.v], sfn = t.v === "fid";
        while (!isOp(")")) {
          if (qfn) args.push(qref());
          else if (sfn) args.push({ k: "str", v: expectId() });
          else args.push(expr());
          if (isOp(",")) next();
        }
        next();
        return { k: "call", name: t.v, args: args, line: t.line };
      }
      return { k: "var", name: t.v, line: t.line };
    }
    throw new BadaError("式が必要です", t.line);
  }
  function power() { var l = primary(); if (isOp("^")) { next(); return { k: "bin", op: "^", l: l, r: unary() }; } return l; }
  function unary() {
    if (isOp("-")) { next(); return { k: "neg", e: unary() }; }
    if (isOp("!")) { next(); return { k: "not", e: unary() }; }
    return power();
  }
  function binLevel(ops, sub) {
    return function () {
      var l = sub();
      while (peek().t === "op" && ops.indexOf(peek().v) >= 0) { var op = next().v; l = { k: "bin", op: op, l: l, r: sub() }; }
      return l;
    };
  }
  var mul = binLevel(["*", "/", "%"], unary);
  var add = binLevel(["+", "-"], mul);
  var cmp = binLevel(["==", "!=", "<", ">", "<=", ">="], add);
  var and = binLevel(["&&"], cmp);
  var expr = binLevel(["||"], and);

  function block() {
    skipNl(); expectOp("{");
    var body = statements(true);
    expectOp("}");
    return body;
  }
  function statements(inBlock) {
    var out = [];
    for (;;) {
      skipNl();
      if (peek().t === "eof") { if (inBlock) throw new BadaError("'}' が足りません", peek().line); break; }
      if (isOp("}")) { if (!inBlock) throw new BadaError("余分な '}'", peek().line); break; }
      out.push(statement());
      if (!(peek().t === "nl" || peek().t === "eof" || isOp("}"))) throw new BadaError("文の終わりが必要です", peek().line);
    }
    return out;
  }
  function argAtoms() {
    var args = [];
    function atom(paren) {
      if (peek().t === "id" && peek().v !== "measure" && !isOp("(", 1)) {
        var save = pos, q = qref();
        if (!paren || isOp(",") || isOp(")")) return { k: "name", name: q.name, idx: q.idx, line: q.line };
        pos = save;
      }
      return paren ? expr() : unary();
    }
    if (isOp("(")) {
      next();
      while (!isOp(")")) { args.push(atom(true)); if (isOp(",")) next(); }
      next();
    } else {
      while (!(peek().t === "nl" || peek().t === "eof" || isOp("}"))) { args.push(atom(false)); if (isOp(",")) next(); }
    }
    return args;
  }
  function statement() {
    var t = peek(), line = t.line, name, e, st;
    if (t.t !== "id") throw new BadaError("文が必要です", line);
    if (isOp("=", 1)) { name = next().v; next(); return { k: "assign", name: name, e: expr(), decl: false, line: line }; }
    next();
    switch (t.v) {
      case "qubit": st = { k: "qubit", names: [], line: line }; while (peek().t === "id") st.names.push(next().v);
        if (!st.names.length) throw new BadaError("qubit には名前が必要です", line); return st;
      case "qreg": name = expectId(); return { k: "qreg", name: name, size: expr(), line: line };
      case "let": name = expectId(); expectOp("="); return { k: "assign", name: name, e: expr(), decl: true, line: line };
      case "print": st = { k: "print", items: [], line: line };
        while (!(peek().t === "nl" || peek().t === "eof" || isOp("}"))) { st.items.push(expr()); if (isOp(",")) next(); }
        return st;
      case "repeat": e = expr(); return { k: "repeat", n: e, body: block(), line: line };
      case "while": e = expr(); return { k: "while", c: e, body: block(), line: line };
      case "for": name = expectId();
        if (!isId("in")) throw new BadaError("for には in が必要です", line); next();
        e = add(); expectOp("..");
        st = { k: "for", name: name, from: e, to: add(), line: line }; st.body = block(); return st;
      case "if": e = expr(); st = { k: "if", c: e, then: block(), els: null, line: line };
        var save = pos; skipNl();
        if (isId("else")) { next(); st.els = isId("if") ? [statement()] : block(); } else pos = save;
        return st;
      case "def": name = expectId(); st = { k: "def", name: name, params: [], line: line };
        if (isOp("(")) { next(); while (!isOp(")")) { st.params.push(expectId()); if (isOp(",")) next(); } next(); }
        st.body = block(); return st;
      case "measure": return { k: "measure", qs: qrefs(), line: line };
      case "assert": e = expr(); st = { k: "assert", e: e, msg: null, line: line };
        if (isOp(",")) { next(); st.msg = expr(); } return st;
      case "state": case "probs": case "reset": case "diffuse": case "decrypt": return { k: t.v, line: line };
      case "mark": return { k: "mark", e: expr(), line: line };
      case "qft": case "iqft": return { k: "qft", inv: t.v === "iqft", qs: qrefs(), line: line };
      case "snapshot": return { k: "snapshot", name: expectId(), line: line };
      case "app": return { k: "app", id: expectId(), line: line };
      case "bb84": case "e91": e = unary(); st = { k: "qkd", proto: t.v, n: e, eve: false, line: line };
        if (isId("eve")) { next(); st.eve = true; } return st;
      case "encrypt": return { k: "encrypt", e: expr(), line: line };
      case "jones": st = { k: "jones", word: [], line: line };
        while (peek().t === "num" || isOp("-")) {
          var neg = false; if (isOp("-")) { next(); neg = true; }
          if (peek().t !== "num") throw new BadaError("jones には整数の組みひも語が必要です", line);
          st.word.push((neg ? -1 : 1) * next().v);
        }
        return st;
    }
    if (Object.prototype.hasOwnProperty.call(BADA_GATES, t.v)) {
      st = { k: "gate", g: t.v, params: [], line: line };
      if (isOp("(")) { next(); while (!isOp(")")) { st.params.push(expr()); if (isOp(",")) next(); } next(); }
      st.qs = qrefs(); return st;
    }
    return { k: "call", name: t.v, args: argAtoms(), line: line };
  }
  return statements(false);
}

function fmtNum(x) {
  if (typeof x === "string") return x;
  if (Number.isInteger(x)) return String(x);
  var s = x.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
  return s === "-0" ? "0" : s;
}
function formatState(s, limit) {
  var N = 1 << s.n, lines = [], shown = 0;
  for (var i = 0; i < N; i++) {
    var p = s.re[i] * s.re[i] + s.im[i] * s.im[i];
    if (p < 1e-12) continue;
    if (shown++ >= (limit || 32)) { lines.push("  … (残りは省略)"); break; }
    lines.push("  |" + qsBits(i, s.n) + "⟩  " + (s.re[i] >= 0 ? " " : "") + s.re[i].toFixed(4) +
               (s.im[i] >= 0 ? "+" : "-") + Math.abs(s.im[i]).toFixed(4) + "i   p=" + p.toFixed(4));
  }
  return lines;
}

function badaRun(src, opts) {
  opts = opts || {};
  var ctx = {
    state: qsNew(0), names: {}, order: [], out: [], trace: [], steps: 0, asserts: 0,
    maxSteps: opts.maxSteps || 200000, rng: sgRng(opts.seed === undefined ? 20261218 : opts.seed),
    seed: opts.seed === undefined ? 20261218 : opts.seed,
    snaps: {}, defs: {}, depth: opts.depth || 0, measured: null, branches: [],
    crypto: { keyA: [], keyB: [], used: 0, secure: false, cipher: null, seal: null, jones: null, last: null },
    global: { vars: {}, q: {}, parent: null }
  };
  var res = { ok: true, error: null };
  try { execBlock(ctx, badaParse(src), ctx.global); }
  catch (e) {
    if (!e || !e.bada) throw e;
    res.ok = false; res.error = (e.line ? "行 " + e.line + ": " : "") + e.msg;
    ctx.out.push("✗ " + res.error);
  }
  res.out = ctx.out; res.n = ctx.state.n; res.names = ctx.order; res.state = ctx.state; res.trace = ctx.trace;
  res.vars = ctx.global.vars; res.asserts = ctx.asserts; res.gates = ctx.trace.filter(function (g) { return g.g !== "M"; }).length;
  res.measured = ctx.measured; res.crypto = ctx.crypto; res.branches = ctx.branches;
  return res;
}
function badaFail(msg, line) { throw new BadaError(msg, line); }
function lookupVar(frame, name) {
  for (var f = frame; f; f = f.parent) if (Object.prototype.hasOwnProperty.call(f.vars, name)) return f;
  return null;
}
function resolveQ(ctx, frame, q, soft) {
  var nm = q.name;
  if (q.idx !== null && q.idx !== undefined) nm += String(Math.round(evalExpr(ctx, frame, q.idx)));
  for (var f = frame; f; f = f.parent) if (Object.prototype.hasOwnProperty.call(f.q, nm)) return f.q[nm];
  if (Object.prototype.hasOwnProperty.call(ctx.names, nm)) return ctx.names[nm];
  if (soft) return -1;
  badaFail("未宣言の量子ビット '" + nm + "'", q.line);
}
var BADA_CONST = { pi: Math.PI, e: Math.E, "true": 1, "false": 0 };
function evalExpr(ctx, frame, e) {
  var a, b, s = ctx.state;
  switch (e.k) {
    case "num": case "str": return e.v;
    case "neg": return -evalExpr(ctx, frame, e.e);
    case "not": return evalExpr(ctx, frame, e.e) ? 0 : 1;
    case "var":
      a = lookupVar(frame, e.name);
      if (a) return a.vars[e.name];
      if (Object.prototype.hasOwnProperty.call(BADA_CONST, e.name)) return BADA_CONST[e.name];
      badaFail("未定義の変数 '" + e.name + "'", e.line); break;
    case "meas":
      if (!s.n) badaFail("量子ビットがありません", e.line);
      b = e.q ? measQ(ctx, resolveQ(ctx, frame, e.q)) : measAll(ctx);
      return b;
    case "bin":
      a = evalExpr(ctx, frame, e.l);
      if (e.op === "&&") return a ? (evalExpr(ctx, frame, e.r) ? 1 : 0) : 0;
      if (e.op === "||") return a ? 1 : (evalExpr(ctx, frame, e.r) ? 1 : 0);
      b = evalExpr(ctx, frame, e.r);
      switch (e.op) {
        case "+": return a + b; case "-": return a - b; case "*": return a * b;
        case "/": return a / b; case "%": return a % b; case "^": return Math.pow(a, b);
        case "==": return a === b ? 1 : 0; case "!=": return a !== b ? 1 : 0;
        case "<": return a < b ? 1 : 0; case ">": return a > b ? 1 : 0;
        case "<=": return a <= b ? 1 : 0; case ">=": return a >= b ? 1 : 0;
      }
      break;
    case "call":
      switch (e.name) {
        case "prob": return qsProb1(s, resolveQ(ctx, frame, e.args[0]));
        case "ez": return qsExpectZ(s, resolveQ(ctx, frame, e.args[0]));
        case "ent": return qsQubitEntropy(s, resolveQ(ctx, frame, e.args[0]));
        case "zz": return qsExpectZZ(s, resolveQ(ctx, frame, e.args[0]), resolveQ(ctx, frame, e.args[1]));
        case "fid":
          if (!ctx.snaps[e.args[0].v]) badaFail("snapshot '" + e.args[0].v + "' がありません", e.line);
          return qsFidelity(ctx.snaps[e.args[0].v], s);
      }
      var v = e.args.map(function (x) { return evalExpr(ctx, frame, x); });
      switch (e.name) {
        case "sqrt": return Math.sqrt(v[0]); case "sin": return Math.sin(v[0]); case "cos": return Math.cos(v[0]);
        case "abs": return Math.abs(v[0]); case "floor": return Math.floor(v[0]); case "round": return Math.round(v[0]);
        case "min": return Math.min(v[0], v[1]); case "max": return Math.max(v[0], v[1]);
        case "near": return Math.abs(v[0] - v[1]) < 1e-9 ? 1 : 0;
        case "rand": return ctx.rng(); case "randbit": return ctx.rng() < 0.5 ? 1 : 0;
        case "entropy": return qsEntropy(s); case "nq": return s.n;
        case "amp2":
          a = Math.round(v[0]);
          if (a < 0 || a >= (1 << s.n)) badaFail("amp2 の添字が範囲外です", e.line);
          return s.re[a] * s.re[a] + s.im[a] * s.im[a];
      }
      badaFail("未定義の関数 '" + e.name + "'", e.line);
  }
  badaFail("評価できない式", e.line);
}
/* 測定。実現した結果 (此岸) と、実現しなかった枝 (彼岸) の確率を ctx.branches に控える */
function measQ(ctx, qi) {
  var p1 = qsProb1(ctx.state, qi), b = qsMeasureQubit(ctx.state, qi, ctx.rng);
  ctx.measured = b; ctx.trace.push({ g: "M", q: [qi], c: [] });
  ctx.branches.push({ name: ctx.order[qi], out: String(b), p: b ? p1 : 1 - p1, others: [[String(1 - b), b ? 1 - p1 : p1]].filter(function (x) { return x[1] > 1e-12; }) });
  return b;
}
function measAll(ctx) {
  var s = ctx.state, probs = qsProbs(s), v = qsMeasureAll(s, ctx.rng), others = [], i;
  ctx.measured = v; ctx.trace.push({ g: "M", q: ctx.order.map(function (_, k) { return k; }), c: [] });
  for (i = 0; i < probs.length; i++) if (i !== v && probs[i] > 1e-12) others.push(["|" + qsBits(i, s.n) + "⟩", probs[i]]);
  others.sort(function (x, y) { return y[1] - x[1]; });
  ctx.branches.push({ name: "全量子ビット", out: "|" + qsBits(v, s.n) + "⟩", p: probs[v], others: others.slice(0, 8), more: Math.max(0, others.length - 8) });
  return v;
}
function addQubit(ctx, name, line) {
  if (Object.prototype.hasOwnProperty.call(ctx.names, name)) badaFail("量子ビット '" + name + "' は宣言済みです", line);
  if (ctx.state.n >= SG_MAX_QUBITS) badaFail("量子ビットは " + SG_MAX_QUBITS + " 個までです", line);
  ctx.state = qsGrow(ctx.state);
  ctx.names[name] = ctx.order.length; ctx.order.push(name);
}
function applyGate(ctx, g, qs, params, line) {
  var s = ctx.state, i, j;
  for (i = 0; i < qs.length; i++) for (j = i + 1; j < qs.length; j++)
    if (qs[i] === qs[j]) badaFail(g + ": 同じ量子ビットを 2 回指定しています", line);
  var th = params[0];
  switch (g) {
    case "CNOT": case "CX": qsApply1(s, qs[1], gateMatrix("X"), qsMask(s, qs[0])); break;
    case "CY": qsApply1(s, qs[1], gateMatrix("Y"), qsMask(s, qs[0])); break;
    case "CZ": qsApply1(s, qs[1], gateMatrix("Z"), qsMask(s, qs[0])); break;
    case "CH": qsApply1(s, qs[1], gateMatrix("H"), qsMask(s, qs[0])); break;
    case "CP": qsApply1(s, qs[1], gateMatrix("P", th), qsMask(s, qs[0])); break;
    case "CRY": qsApply1(s, qs[1], gateMatrix("RY", th), qsMask(s, qs[0])); break;
    case "CCX": case "TOFFOLI": qsApply1(s, qs[2], gateMatrix("X"), qsMask(s, qs[0]) | qsMask(s, qs[1])); break;
    case "SWAP": qsSwap(s, qs[0], qs[1]); break;
    case "CSWAP": qsSwap(s, qs[1], qs[2], qsMask(s, qs[0])); break;
    case "BRAID": qsApply2Real(s, qs[0], qs[1], SG_BRAID); break;
    case "BRAIDI": qsApply2Real(s, qs[0], qs[1], SG_BRAID_INV); break;
    default: qsApply1(s, qs[0], gateMatrix(g, th));
  }
  var nq = BADA_GATES[g][0], ctrl = (g === "SWAP" || g === "BRAID" || g === "BRAIDI") ? 0 : nq - (g === "CSWAP" ? 2 : 1);
  ctx.trace.push({ g: g, c: qs.slice(0, ctrl), q: qs.slice(ctrl), p: params.length ? th : null });
}
function execBlock(ctx, body, frame) { for (var i = 0; i < body.length; i++) execStmt(ctx, body[i], frame); }
function execStmt(ctx, st, frame) {
  if (++ctx.steps > ctx.maxSteps) badaFail("実行ステップが上限 (" + ctx.maxSteps + ") を超えました", st.line);
  var s, i, v, f, qs, r;
  switch (st.k) {
    case "qubit": st.names.forEach(function (nm) { addQubit(ctx, nm, st.line); }); return;
    case "qreg":
      v = Math.round(evalExpr(ctx, frame, st.size));
      if (!(v >= 1)) badaFail("qreg の大きさは 1 以上", st.line);
      for (i = 0; i < v; i++) addQubit(ctx, st.name + i, st.line);
      return;
    case "assign":
      v = evalExpr(ctx, frame, st.e);
      f = st.decl ? frame : (lookupVar(frame, st.name) || frame);
      f.vars[st.name] = v; return;
    case "print": ctx.out.push(st.items.map(function (e) { return fmtNum(evalExpr(ctx, frame, e)); }).join(" ")); return;
    case "repeat":
      v = Math.round(evalExpr(ctx, frame, st.n));
      for (i = 0; i < v; i++) {
        if (++ctx.steps > ctx.maxSteps) badaFail("実行ステップが上限 (" + ctx.maxSteps + ") を超えました", st.line);
        execBlock(ctx, st.body, frame);
      }
      return;
    case "while":
      while (evalExpr(ctx, frame, st.c)) {
        if (++ctx.steps > ctx.maxSteps) badaFail("実行ステップが上限 (" + ctx.maxSteps + ") を超えました", st.line);
        execBlock(ctx, st.body, frame);
      }
      return;
    case "for":
      v = Math.round(evalExpr(ctx, frame, st.from)); r = Math.round(evalExpr(ctx, frame, st.to));
      for (i = v; i < r; i++) { frame.vars[st.name] = i; execBlock(ctx, st.body, frame); }
      return;
    case "if":
      if (evalExpr(ctx, frame, st.c)) execBlock(ctx, st.then, frame);
      else if (st.els) execBlock(ctx, st.els, frame);
      return;
    case "def": ctx.defs[st.name] = st; return;
    case "gate":
      qs = st.qs.map(function (q) { return resolveQ(ctx, frame, q); });
      if (qs.length !== BADA_GATES[st.g][0]) badaFail(st.g + " は量子ビット " + BADA_GATES[st.g][0] + " 個を取ります", st.line);
      if (st.params.length !== BADA_GATES[st.g][1]) badaFail(st.g + " はパラメータ " + BADA_GATES[st.g][1] + " 個を取ります", st.line);
      applyGate(ctx, st.g, qs, st.params.map(function (e) { return evalExpr(ctx, frame, e); }), st.line);
      return;
    case "measure":
      s = ctx.state;
      if (!s.n) badaFail("量子ビットがありません", st.line);
      if (!st.qs.length) {
        v = measAll(ctx);
        ctx.out.push("測定: |" + qsBits(v, s.n) + "⟩ = " + v);
      } else st.qs.forEach(function (q) {
        var qi = resolveQ(ctx, frame, q), b = measQ(ctx, qi);
        ctx.out.push("測定: " + ctx.order[qi] + " = " + b);
      });
      return;
    case "assert":
      if (!evalExpr(ctx, frame, st.e)) badaFail("assert 失敗" + (st.msg ? ": " + fmtNum(evalExpr(ctx, frame, st.msg)) : ""), st.line);
      ctx.asserts++; return;
    case "state": ctx.out.push("状態 (" + ctx.order.join(" ") + "):"); formatState(ctx.state).forEach(function (l) { ctx.out.push(l); }); return;
    case "probs":
      v = qsProbs(ctx.state);
      for (i = 0; i < v.length; i++) if (v[i] > 1e-12) ctx.out.push("  P(|" + qsBits(i, ctx.state.n) + "⟩) = " + v[i].toFixed(4));
      return;
    case "reset": qsZero(ctx.state); return;
    case "diffuse": qsDiffuse(ctx.state); ctx.trace.push({ g: "DIFF", c: [], q: ctx.order.map(function (_, k) { return k; }) }); return;
    case "mark":
      v = Math.round(evalExpr(ctx, frame, st.e));
      if (v < 0 || v >= (1 << ctx.state.n)) badaFail("mark の添字が範囲外です", st.line);
      qsMark(ctx.state, v); ctx.trace.push({ g: "MARK", c: [], q: ctx.order.map(function (_, k) { return k; }), p: v }); return;
    case "qft":
      qs = st.qs.length ? st.qs.map(function (q) { return resolveQ(ctx, frame, q); }) : ctx.order.map(function (_, k) { return k; });
      qsQFT(ctx.state, qs, st.inv); ctx.trace.push({ g: st.inv ? "IQFT" : "QFT", c: [], q: qs }); return;
    case "snapshot": ctx.snaps[st.name] = qsClone(ctx.state); return;
    case "call": return execCall(ctx, st, frame);
    case "app": return execApp(ctx, st);
    case "qkd": return execQkd(ctx, st, frame);
    case "encrypt": return execEncrypt(ctx, st, frame);
    case "decrypt": return execDecrypt(ctx, st);
    case "jones":
      try { r = jonesPoly(st.word); } catch (e) { badaFail(e.message, st.line); }
      ctx.crypto.jones = r.text;
      ctx.global.vars.crossings = st.word.length; ctx.global.vars.writhe = r.writhe;
      ctx.out.push("Jones 多項式 V(t) = " + r.text + "   (交差 " + st.word.length + "、ねじれ数 " + r.writhe + ")");
      return;
  }
  badaFail("実行できない文", st.line);
}
function execCall(ctx, st, frame) {
  var d = ctx.defs[st.name];
  if (!d) badaFail("未定義の命令 '" + st.name + "'", st.line);
  if (d.params.length !== st.args.length) badaFail(st.name + " は引数 " + d.params.length + " 個を取ります", st.line);
  if (ctx.depth > 64) badaFail("呼び出しが深すぎます", st.line);
  var fr = { vars: {}, q: {}, parent: ctx.global };
  st.args.forEach(function (a, i) {
    if (a.k === "name") {
      var qi = resolveQ(ctx, frame, a, true);
      if (qi >= 0) { fr.q[d.params[i]] = qi; return; }
      if (a.idx !== null && a.idx !== undefined) badaFail("未宣言の量子ビット '" + a.name + "[…]'", a.line);
      fr.vars[d.params[i]] = evalExpr(ctx, frame, { k: "var", name: a.name, line: a.line });
    } else fr.vars[d.params[i]] = evalExpr(ctx, frame, a);
  });
  ctx.depth++;
  execBlock(ctx, d.body, fr);
  ctx.depth--;
}
function execApp(ctx, st) {
  var app = sgFindApp(st.id);
  if (!app) badaFail("アプリ '" + st.id + "' は総決算の台帳にありません", st.line);
  if (ctx.depth > 2) badaFail("app の入れ子が深すぎます", st.line);
  var r = badaRun(sgCoreProgram(app), { seed: (ctx.seed ^ sgHash(app.id)) >>> 0, depth: ctx.depth + 3 });
  ctx.out.push("▸ " + app.icon + " " + app.name + " の量子核 [" + SG_ALGOS[app.algo].name + "]");
  r.out.forEach(function (l) { ctx.out.push("    " + l); });
  ctx.out.push("    → " + (r.ok ? "検算 " + r.asserts + " 件 OK" : "失敗"));
  ctx.global.vars.app_ok = r.ok ? 1 : 0;
  if (!r.ok) badaFail("アプリ '" + st.id + "' の量子核が検算に失敗しました", st.line);
}
function execQkd(ctx, st, frame) {
  var n = Math.round(evalExpr(ctx, frame, st.n)), c = ctx.crypto, g = ctx.global.vars, r;
  if (!(n >= 8 && n <= 200000)) badaFail(st.proto + " の回数は 8〜200000", st.line);
  r = st.proto === "bb84" ? bb84Run(n, st.eve, ctx.rng) : e91Run(n, st.eve, ctx.rng);
  c.keyA = r.keyA; c.keyB = r.keyB; c.used = 0; c.secure = r.secure; c.last = r;
  g.secure = r.secure ? 1 : 0; g.keylen = r.keyA.length;
  if (st.proto === "bb84") {
    g.qber = r.qber;
    ctx.out.push("BB84: " + n + " 量子ビット送信 → ふるい鍵 " + r.sifted + " ビット、QBER = " + (r.qber * 100).toFixed(2) + "% " +
      (r.secure ? "→ 鍵 " + r.keyA.length + " ビットを確立" : "→ 盗聴を検出。鍵を破棄"));
  } else {
    g.chsh = r.chsh;
    ctx.out.push("E91: Bell 対 " + n + " 組 → CHSH S = " + r.chsh.toFixed(3) + " (古典上限 2、量子上限 2√2≈2.828) " +
      (r.secure ? "→ 鍵 " + r.keyA.length + " ビットを確立" : "→ もつれが壊れている。鍵を破棄"));
  }
}
function execEncrypt(ctx, st, frame) {
  var c = ctx.crypto, text = fmtNum(evalExpr(ctx, frame, st.e)), bytes = utf8Enc(text);
  if (!c.secure) badaFail("安全な鍵がありません (先に bb84 / e91 を成功させてください)", st.line);
  var ct = otpXor(bytes, c.keyA, c.used);
  if (!ct) badaFail("鍵が足りません: 必要 " + bytes.length * 8 + " ビット、残り " + (c.keyA.length - c.used) + " ビット", st.line);
  c.cipher = { bytes: ct, offset: c.used, plain: text };
  c.used += bytes.length * 8;
  c.seal = c.jones ? sgHex(sgHash(c.jones + "|" + bytesHex(ct))) : null;
  ctx.global.vars.keyleft = c.keyA.length - c.used;
  ctx.out.push("暗号文 (OTP): " + bytesHex(ct) + (c.seal ? "   Jones 封緘: " + c.seal : ""));
}
function execDecrypt(ctx, st) {
  var c = ctx.crypto;
  if (!c.cipher) badaFail("復号する暗号文がありません", st.line);
  if (c.jones && c.seal !== sgHex(sgHash(c.jones + "|" + bytesHex(c.cipher.bytes)))) badaFail("Jones 封緘が一致しません", st.line);
  var text = utf8Dec(otpXor(c.cipher.bytes, c.keyB, c.cipher.offset));    /* Bob は自分の鍵で復号する */
  ctx.global.vars.roundtrip = text === c.cipher.plain ? 1 : 0;
  ctx.out.push("復号: " + text);
}

/* ───────── 4. 全アプリの量子核 ───────── */
function bitsOf(v, n) { var out = []; for (var i = 0; i < n; i++) out.push((v >> (n - 1 - i)) & 1); return out; }
var SG_ALGOS = {
  bell: { name: "Bell 対", gen: function () {
    return "qubit a b\nH a\nCNOT a b\nassert near(amp2(0), 0.5)\nassert near(amp2(3), 0.5)\nassert near(zz(a, b), 1)\nassert near(ent(a), 1)"; } },
  ghz: { name: "GHZ 状態", gen: function (h) {
    var n = 3 + h % 3;
    return "qreg q " + n + "\nH q[0]\nfor i in 1.." + n + " { CNOT q[0] q[i] }\nassert near(amp2(0), 0.5)\nassert near(amp2(2^" + n + " - 1), 0.5)\nassert near(ent(q[0]), 1)"; } },
  grover: { name: "Grover 探索", gen: function (h) {
    var n = 2 + h % 3, N = 1 << n, k = (h >>> 3) % N, R = Math.floor(Math.PI / 4 * Math.sqrt(N));
    return "qreg q " + n + "\nfor i in 0.." + n + " { H q[i] }\nrepeat " + R + " {\n  mark " + k + "\n  diffuse\n}\nprint \"P(|" + k + "⟩) =\", amp2(" + k + ")\nassert amp2(" + k + ") > 0.9"; } },
  qft: { name: "量子フーリエ変換", gen: function (h) {
    var n = 3 + h % 2, k = (h >>> 2) % (1 << n), b = bitsOf(k, n), pre = "";
    b.forEach(function (x, i) { if (x) pre += "X q[" + i + "]\n"; });
    return "qreg q " + n + "\n" + pre + "qft\nassert near(entropy(), " + n + ")\niqft\nassert near(amp2(" + k + "), 1)"; } },
  teleport: { name: "量子テレポーテーション", gen: function (h) {
    var th = (0.3 + (h % 25) / 10).toFixed(1);
    return "qubit msg a b\nRY(" + th + ") msg\nH a\nCNOT a b\nCNOT msg a\nH msg\nlet m1 = measure msg\nlet m2 = measure a\nif m2 == 1 { X b }\nif m1 == 1 { Z b }\nassert near(prob(b), sin(" + th + " / 2)^2)"; } },
  superdense: { name: "超高密度符号", gen: function (h) {
    var b1 = h & 1, b2 = (h >> 1) & 1;
    return "qubit a b\nH a\nCNOT a b\n" + (b1 ? "Z a\n" : "") + (b2 ? "X a\n" : "") + "CNOT a b\nH a\nlet r = measure\nprint \"2 ビット =\", r\nassert r == " + (b1 * 2 + b2); } },
  bv: { name: "Bernstein–Vazirani", gen: function (h) {
    var n = 3 + h % 2, s = 1 + (h >>> 2) % ((1 << n) - 1), b = bitsOf(s, n), orc = "";
    b.forEach(function (x, i) { if (x) orc += "CNOT q[" + i + "] anc\n"; });
    return "qreg q " + n + "\nqubit anc\nX anc\nH anc\nfor i in 0.." + n + " { H q[i] }\n" + orc + "for i in 0.." + n + " { H q[i] }\nH anc\nX anc\nlet r = measure\nprint \"隠れた文字列 =\", r / 2\nassert r == " + (s * 2); } },
  qpe: { name: "量子位相推定", gen: function (h) {
    var k = 1 + h % 7;
    return "qreg c 3\nqubit e\nX e\nfor i in 0..3 { H c[i] }\nlet phi = 2 * pi * " + k + " / 8\nCP(phi * 4) c[0] e\nCP(phi * 2) c[1] e\nCP(phi) c[2] e\niqft c[0] c[1] c[2]\nlet r = measure\nprint \"位相 =\", (r - 1) / 2, \"/ 8\"\nassert r == " + (k * 2 + 1); } },
  bitflip: { name: "ビット反転誤り訂正", gen: function (h) {
    var th = (0.4 + (h % 20) / 10).toFixed(1), e = (h >>> 5) % 3;
    return "qreg d 3\nqreg s 2\nRY(" + th + ") d[0]\nCNOT d[0] d[1]\nCNOT d[0] d[2]\nX d[" + e + "]   # 雑音: 1 ビット反転\n" +
      "CNOT d[0] s[0]\nCNOT d[1] s[0]\nCNOT d[1] s[1]\nCNOT d[2] s[1]\nlet s0 = measure s[0]\nlet s1 = measure s[1]\n" +
      "if s0 == 1 && s1 == 0 { X d[0] }\nif s0 == 1 && s1 == 1 { X d[1] }\nif s0 == 0 && s1 == 1 { X d[2] }\n" +
      "CNOT d[0] d[2]\nCNOT d[0] d[1]\nassert near(prob(d[0]), sin(" + th + " / 2)^2)\nassert near(prob(d[1]), 0)\nassert near(prob(d[2]), 0)"; } },
  braid: { name: "Yang–Baxter 組みひも", gen: function (h) {
    var a = (0.5 + (h % 17) / 10).toFixed(1), b = (0.9 + (h >>> 4) % 13 / 10).toFixed(1);
    return "qreg q 3\ndef prep() {\n  reset\n  RY(" + a + ") q[0]\n  RX(" + b + ") q[1]\n  RY(2.3) q[2]\n}\nprep()\nBRAID q[0] q[1]\nBRAID q[1] q[2]\nBRAID q[0] q[1]\nsnapshot left\n" +
      "prep()\nBRAID q[1] q[2]\nBRAID q[0] q[1]\nBRAID q[1] q[2]\nassert near(fid(left), 1)   # σ₁σ₂σ₁ = σ₂σ₁σ₂"; } },
  walk: { name: "量子ウォーク", gen: function (h) {
    var t = 2 + h % 3;
    return "qubit coin\nqreg p 2\nrepeat " + t + " {\n  H coin\n  CCX coin p[1] p[0]\n  CNOT coin p[1]\n}\nprint \"位置の広がり H =\", entropy()\nassert entropy() > 1\nassert near(prob(p[0]) + (1 - prob(p[0])), 1)"; } },
  vqe: { name: "変分最適化 (VQE 型)", gen: function () {
    return "qubit q\nlet best = 1\nlet arg = 0\nfor i in 0..17 {\n  reset\n  RY(i * pi / 16) q\n  let e = ez(q)\n  if e < best {\n    best = e\n    arg = i\n  }\n}\nprint \"最小エネルギー\", best, \"at θ = π·\", arg, \"/16\"\nassert near(best, -1)\nassert arg == 16"; } },
  swaptest: { name: "SWAP テスト", gen: function (h) {
    var t1 = (0.2 + (h % 15) / 10).toFixed(1), t2 = (0.6 + (h >>> 4) % 19 / 10).toFixed(1);
    return "qubit anc a b\nRY(" + t1 + ") a\nRY(" + t2 + ") b\nH anc\nCSWAP anc a b\nH anc\nprint \"類似度 |⟨a|b⟩|² =\", 1 - 2 * prob(anc)\nassert near(1 - prob(anc), (1 + cos((" + t1 + " - " + t2 + ") / 2)^2) / 2)"; } },
  interf: { name: "干渉計 (Mach–Zehnder)", gen: function (h) {
    var phi = (0.3 + (h % 28) / 10).toFixed(1);
    return "qubit q\nH q\nP(" + phi + ") q   # 光路差\nH q\nprint \"暗縞の確率 =\", prob(q)\nassert near(prob(q), sin(" + phi + " / 2)^2)"; } },
  chsh: { name: "CHSH (Bell 不等式)", gen: function () {
    return "qubit a b\ndef pair(ta, tb) {\n  reset\n  H a\n  CNOT a b\n  RY(-ta) a\n  RY(-tb) b\n}\npair(0, pi / 4)\nlet e1 = zz(a, b)\npair(0, 3 * pi / 4)\nlet e2 = zz(a, b)\npair(pi / 2, pi / 4)\nlet e3 = zz(a, b)\npair(pi / 2, 3 * pi / 4)\nlet e4 = zz(a, b)\nlet S = e1 - e2 + e3 + e4\nprint \"S =\", S\nassert near(S, 2 * sqrt(2))"; } },
  bb84: { name: "BB84 量子鍵配送 + OTP", gen: function (h, app) {
    return "bb84 " + (640 + (h % 4) * 64) + "\nassert secure\nassert near(qber, 0)\nencrypt \"" + app.id + "\"\ndecrypt\nassert roundtrip\nbb84 1024 eve\nassert secure == 0   # 盗聴は QBER で露見する"; } },
  e91: { name: "E91 量子鍵配送", gen: function (h, app) {
    return "e91 2400\nassert chsh > 2\nassert secure\nencrypt \"" + app.id.slice(0, 8) + "\"\ndecrypt\nassert roundtrip\ne91 1200 eve\nassert secure == 0"; } },
  jones: { name: "Jones 封緘 + BB84", gen: function (h) {
    var words = ["1 1 1", "1 1", "1 -2 1 -2", "1 1 1 1 1"], w = words[h % words.length];
    return "jones " + w + "\nassert crossings == " + w.split(" ").length + "\nbb84 512\nassert secure\nencrypt \"Jones\"\ndecrypt\nassert roundtrip"; } },
  qrng: { name: "量子乱数", gen: function (h) {
    var n = 3 + h % 3;
    return "qreg q " + n + "\nfor i in 0.." + n + " { H q[i] }\nassert near(entropy(), " + n + ")\nlet r = measure\nprint \"乱数 =\", r\nassert r >= 0 && r < 2^" + n; } }
};

/* [id, icon, 名前, 分類, リポジトリ相対パス, 説明, 量子核, 隠喩] */
var SG_APP_ROWS = [
  ["bada_gui_gpt", "🌈", "Bada GUI GPT (Bifröst)", "集大成", "bada_gui_gpt/index.html", "zone:// chat・FileMaker・BadaMostik を結合したハブ", "ghz", "全アプリを 1 本の虹に束ねる = 全量子ビットを 1 つの GHZ に束ねる"],
  ["bada_vm_pro", "🜁", "Bada VM Pro", "集大成", "bada_vm_pro/index.html", "ブラウザー型シェル・BadaGPT カーネル・Bada on Rails", "bell", "量子 Bada REPL の最初の一行 — ベル状態"],
  ["bada_quantos", "⚛", "Bada QuantOS", "集大成", "bada_quantos/index.html", "擬似量子オペレーティングシステム", "bb84", "通信と保管に BB84 + ワンタイムパッドを採用した OS"],
  ["bada_asobi", "🜂", "Bada 遊", "集大成", "bada_asobi/index.html", "量子「遊び」処理系と違反思考変異アルゴリズム", "interf", "遊び = 規則の固有状態から外れた振幅 sin²(θ/2)"],
  ["bada_gpt_dojo", "⛩", "BadaGPT 道場", "集大成", "bada_gpt_dojo/index.html", "ChatGPT の技を伝授する稽古アプリ", "teleport", "技の伝授 = 状態を写さずに渡すテレポーテーション"],
  ["zone_browser", "🌐", "ZoneBrowser", "ネットワークと暗号", "bada_gui_ide/dist/zone-browser.html", "zone:// 専用ブラウザ + ZoneShield", "e91", "Bell 対 QKD で封緘する zone:// の回線"],
  ["bada_zone", "🔗", "zone.bada ランナー", "ネットワークと暗号", "bada_gui_ide/dist/bada-zone.html", "zone:// スキームの Bada ソースを実行", "superdense", "1 量子ビットで 2 ビットを運ぶ回線"],
  ["jcrypto", "🔐", "Quantum Crypto · Jones", "ネットワークと暗号", "bada_webos/examples/jcrypto.html", "Jones 多項式で解く量子暗号", "jones", "組みひもの不変量を封緘に使う"],
  ["qcache", "💽", "Quantum Cache Disk", "ネットワークと暗号", "bada_webos/examples/qcache.html", "ハードディスクを量子キャッシュとして再解釈", "bitflip", "保管中のビット反転を符号で訂正する"],
  ["clearcast_tokyo", "🔑", "クリアキャスト東京", "ネットワークと暗号", "clearcast_tokyo/index.html", "東京のテレビ・ラジオ", "qft", "放送波の周波数成分 = フーリエ変換"],
  ["laevateinn", "⚔", "Laevateinn「アル」", "AI アシスタント", "laevateinn/index.html", "自動走行アシスタント AI", "walk", "経路探索 = グラフ上の量子ウォーク"],
  ["mimir", "🕶", "Mimir", "AI アシスタント", "mimir/index.html", "AR グラス・コンシェルジュ (光路差反射)", "interf", "光路差 Δ が干渉輝度を決める"],
  ["soundfilm", "🎬", "Bada SoundFilm", "AI アシスタント", "mp3_to_video/index.html", "MP3 → 動画 変換スタジオ", "qft", "スペクトラム = フーリエ変換"],
  ["bada_xp", "💬", "Bada XP", "AI アシスタント", "bada_ruby/mobile/www/index.html", "Bada の ChatGPT 分派", "grover", "計測→検索→生成の「検索」を振幅増幅で"],
  ["cpp_builder", "🏗", "Bada C++Builder", "開発", "cpp_builder/index.html", "RAD IDE (フォームデザイナ + 実行系)", "bv", "部品に隠れた設定を 1 回の問い合わせで読む"],
  ["bada_gui_ide", "🖱", "Bada GUI IDE", "開発", "bada_gui_ide/www/index.html", "コンパイラ & インタープリタ (量子サブ言語つき)", "bell", "qubit / H / CNOT / Measure の原点"],
  ["qevolve", "🧬", "Self-Evolving Quantum Algorithm", "開発", "bada_webos/examples/qevolve.html", "自己進化する量子アルゴリズムの原型", "vqe", "古典ループが量子回路の角度を改良する"],
  ["freeform", "🪟", "Bada Freeform", "ホログラムと方程式映像", "bada_webos/examples/freeform.html", "マルチウィンドウ デスクトップ", "braid", "窓の重なり = 組みひも σ₁σ₂…"],
  ["hologram", "📽", "Hologram Display", "ホログラムと方程式映像", "bada_webos/examples/hologram.html", "方程式群の映像をホログラム表示", "interf", "ホログラム = 参照光との干渉"],
  ["hologram_floatup", "🫧", "Hologram float-up", "ホログラムと方程式映像", "bada_webos/examples/hologram_floatup.html", "Jones レリーフの浮上表示", "braid", "Jones レリーフ = 組みひもの像"],
  ["hologram_pyramid", "🔺", "Hologram pyramid", "ホログラムと方程式映像", "bada_webos/examples/hologram_pyramid.html", "ピラミッド型ホログラム", "ghz", "4 面が同じ像を共有する"],
  ["hologlass", "🪟", "透過ホログラフィー", "ホログラムと方程式映像", "bada_webos/examples/hologlass.html", "透過ディスプレイ + 日本語 HHKB", "interf", "透過光と像の重ね合わせ"],
  ["holokbd", "⌨", "Holographic HHKB", "ホログラムと方程式映像", "bada_webos/examples/holokbd.html", "ホログラフィック キーボード", "superdense", "1 打鍵に 2 ビットを載せる"],
  ["holomirror", "🪞", "Mirror App", "ホログラムと方程式映像", "bada_webos/examples/holomirror.html", "タブレットとスマホの間の空中像", "swaptest", "鏡像と実像の一致度を測る"],
  ["holovision", "🥽", "Spatial Hologram", "ホログラムと方程式映像", "bada_webos/examples/holovision.html", "空間パススルー表示", "teleport", "像を空間の別の点へ渡す"],
  ["eqvideo", "🎞", "方程式群 3D アニメーション辞典", "ホログラムと方程式映像", "bada_webos/examples/eqvideo.html", "方程式群の 3D アニメーション", "qpe", "方程式の位相を読み出す"],
  ["kaleido", "❄", "方程式群 万華鏡", "ホログラムと方程式映像", "bada_webos/examples/kaleido.html", "万華鏡ギャラリー", "ghz", "鏡映対称に並ぶ像"],
  ["slideshow", "🖼", "方程式群 スライドショー", "ホログラムと方程式映像", "bada_webos/examples/slideshow.html", "フラッシュ遷移のスライドショー", "qrng", "次の 1 枚を量子乱数で選ぶ"],
  ["topdown", "🗺", "方程式群 2D トップダウン", "ホログラムと方程式映像", "bada_webos/examples/topdown.html", "領域の 2D 映像", "walk", "領域を歩いて塗る"],
  ["transport", "🚄", "方程式群 トランスポート", "ホログラムと方程式映像", "bada_webos/examples/transport.html", "3D アニメーション辞典 (輸送)", "teleport", "輸送 = 状態の受け渡し"],
  ["omega_telepathy", "🧠", "Ω-Telepathy (初代)", "Ω シリーズ", "bio_medicine/omega_telepathy/www/index.html", "概念 BCI「思考タイピング」シミュレータ", "teleport", "思考入力の隠喩としての状態転送 (シミュレーション)"],
  ["omega_thermal_trace", "🌡", "Ω-Thermal Trace", "Ω シリーズ", "bio_medicine/omega_thermal_trace/www/index.html", "熱の軌跡のシミュレータ", "walk", "熱の拡散 = ウォーク"],
  ["omega_tomograph", "🩻", "Ω-Tomograph", "Ω シリーズ", "bio_medicine/omega_tomograph/index.html", "Γ 大域的部分積分多様体トモグラフ", "qft", "断層再構成 = フーリエ変換"],
  ["omega_biofeedback", "💓", "Ω-Biofeedback Oracle", "Ω シリーズ", "bio_medicine/omega_biofeedback/www/index.html", "バイオフィードバックの演出", "qpe", "周期 (位相) を推定する"],
  ["omega_apriori_cpu", "🧮", "Ω-Apriori Core", "Ω シリーズ", "bio_medicine/omega_apriori_cpu/index.html", "未知事前エンジン CPU", "bv", "1 回の問い合わせで隠れた構造を得る"],
  ["omega_apriori_injector", "💉", "Ω-Apriori Injector Studio", "Ω シリーズ", "bio_medicine/omega_apriori_injector/index.html", "付加 AI のインジェクタ", "superdense", "既存の対に情報を注入する"],
  ["omega_attach_station", "🛰", "Ω-Attach Station", "Ω シリーズ", "bio_medicine/omega_attach_station/index.html", "アタッチ ステーション", "bell", "ホストと付加 AI の対"],
  ["omega_codegen", "🧾", "Ω-Apriori CodeGen Studio", "Ω シリーズ", "bio_medicine/omega_codegen/index.html", "コード生成スタジオ", "grover", "候補コードの中から当たりを増幅"],
  ["omega_function_foundry", "⚒", "Ω-Function Foundry", "Ω シリーズ", "bio_medicine/omega_function_foundry/index.html", "関数の鋳造所", "vqe", "関数の形を反復で鍛える"],
  ["omega_host_app", "📝", "Ω-Host App", "Ω シリーズ", "bio_medicine/omega_host_app/index.html", "メモ帳 + 付加 AI", "bitflip", "メモを誤りから守る"],
  ["omega_patternforge", "🧩", "Ω-PatternForge", "Ω シリーズ", "bio_medicine/omega_patternforge/index.html", "デザインパターンの鍛造", "swaptest", "パターンの一致度を測る"],
  ["omega_self_evolve", "♾", "Ω-SelfEvolve", "Ω シリーズ", "bio_medicine/omega_self_evolve/index.html", "自己進化ソース + 一意 ID", "vqe", "自分のパラメータを改良するループ"],
  ["omega_telomere_forge", "🧫", "Ω-Telomere Forge", "Ω シリーズ", "bio_medicine/omega_telomere_forge/index.html", "テロメアのシミュレーション", "bitflip", "複製誤りの訂正"],
  ["bada_c", "🇨", "Bada C 実装", "言語処理系", "bada_c", "cons リスト中核のインタプリタ + ネイティブコンパイラ", "bell", "cons 対 = 2 量子ビットの対"],
  ["bada_ruby", "💎", "Bada Ruby 実装", "言語処理系", "bada_ruby", "数学核・言語生成・未知事前エンジン・Bada 言語", "qpe", "ゼータ/ガンマの位相を読む"],
  ["bada_silent_vim", "🤫", "Bada Silent Vim", "言語処理系", "bada_silent_vim", "silent talk と Vim の Bada ツール群", "superdense", "無音のまま多くを伝える"],
  ["bada_webos", "🕸", "Bada WebOS", "言語処理系", "bada_webos", "badalang とホログラム/方程式映像の基盤", "ghz", "全 examples が共有する基盤"],
  ["badaos_iso", "💿", "Bada VM Pro OS (ISO)", "言語処理系", "badaos-iso", "起動可能 ISO・w9wm・Asgard", "bitflip", "ブート媒体の冗長化"],
  ["badasearch", "🔎", "BadaSearch", "言語処理系", "badasearch", "リポジトリ全文検索エンジン", "grover", "未整列の探索を振幅増幅で"],
  ["android", "🤖", "Android アプリ", "言語処理系", "android", "Android 向けビルド一式", "qrng", "端末ごとの乱数種"],
  ["office", "📎", "Office アドイン", "言語処理系", "office", "Office 作業ウィンドウ + Vim 操作", "bv", "文書に隠れた書式を読む"],
  ["jones_quantum_crypto", "🪢", "jones_quantum_crypto", "量子暗号", "jones_quantum_crypto", "量子署名の解析 → Jones 多項式暗号の起動", "jones", "鍵 = 組みひもの Jones 不変量"],
  ["omega_jones_crypto_pkg", "🧷", "omega_jones_crypto_pkg", "量子暗号", "omega_jones_crypto_pkg", "Jones 暗号の C パッケージ", "braid", "Yang–Baxter 関係が不変量を支える"],
  ["access_signature", "✍", "access_signature", "量子暗号", "access_signature", "Ed25519 署名によるアクセス門番", "chsh", "正当性の検定 = Bell 不等式の検定"],
  ["silent", "🔇", "silent talk", "量子暗号", "silent", "無音テキストの合い言葉コマンド", "bb84", "合い言葉を盗聴されずに共有する"],
  ["requiem", "🕯", "Requiem", "音楽", "requiem", "録音から生成したレクイエム", "qft", "調性推定とフェーズボコーダ = スペクトル"],
  ["bwv_bada", "🎼", "BWV BADA", "音楽", "BWV BADA", "楽曲の映像集", "qpe", "フーガの周期を読む"],
  ["kauffman_omega", "➰", "Kauffman_omega", "Ω 理論と解析", "Kauffman_omega", "Kauffman 不変量の解析・理論生成", "braid", "Kauffman ブラケットの舞台"],
  ["create_theory", "📐", "create_theory", "Ω 理論と解析", "create_theory", "理論生成 (TeX / SymPy 出力)", "vqe", "仮説のパラメータを反復で詰める"],
  ["analyze", "📚", "analyze", "Ω 理論と解析", "analyze", "報告書 PDF の集積", "grover", "文献から 1 件を探す"],
  ["noema_system", "👁", "noema_system", "Ω 理論と解析", "noema_system", "ノエマ (読取・写真・問い合わせ) の C プログラム", "swaptest", "読み取った像と記憶の照合"],
  ["sokudoku", "📖", "sokudoku", "Ω 理論と解析", "sokudoku", "速読トレーナー", "qrng", "提示語の無作為化"],
  ["omega_language", "🗣", "omega_language", "Ω パッケージ", "omega_language", "Ω 言語の字句解析と資料", "bv", "文法の隠れた規則を読む"],
  ["system_lang", "⚙", "system_lang", "Ω パッケージ", "system_lang", "システム言語の試料とレポート", "bell", "問いと答えの対"],
  ["omega_entropy_pkg", "🎲", "omega_entropy_pkg", "Ω パッケージ", "omega_entropy_pkg", "エントロピー解析パッケージ", "qrng", "最大エントロピーの源"],
  ["omega_causal_pkg", "🧭", "omega_causal_pkg", "Ω パッケージ", "omega_causal_pkg", "因果推論パッケージ", "chsh", "相関と因果を分ける検定"],
  ["omega_finance_pkg", "💹", "omega_finance_pkg", "Ω パッケージ", "omega_finance_pkg", "金融データ パッケージ", "walk", "価格のランダムウォーク"],
  ["omega_finpred_pkg", "📈", "omega_finpred_pkg", "Ω パッケージ", "omega_finpred_pkg", "金融予測パッケージ", "qpe", "周期成分の推定"],
  ["omega_brain_asr_pkg", "🎙", "omega_brain_asr_pkg", "Ω パッケージ", "omega_brain_asr_pkg", "音声認識パッケージ", "qft", "音声のスペクトル"],
  ["omega_langnet_pkg", "🕸", "omega_langnet_pkg", "Ω パッケージ", "omega_langnet_pkg", "言語ネットワーク パッケージ", "ghz", "語の網を 1 状態に"],
  ["omega_libmrg_full_pkg", "🧵", "omega_libmrg_full_pkg", "Ω パッケージ", "omega_libmrg_full_pkg", "BNF からのライブラリ併合", "swaptest", "2 つの文法の重なり"],
  ["omega_qa_package", "❓", "omega_qa_package", "Ω パッケージ", "omega_qa_package", "QA パッケージ", "grover", "答えの探索"],
  ["omegaeval", "🧪", "omegaeval", "Ω スクリプト", "omegaeval", ".omega の評価器", "bell", "式と値の対"],
  ["omegaobject_pkg", "📦", "omegaobject_pkg", "Ω スクリプト", "omegaobject_pkg", "Ω オブジェクト系", "ghz", "オブジェクト網の共有状態"],
  ["omegaoriginal", "🌱", "omegaoriginal", "Ω スクリプト", "omegaoriginal", "Ω の原型実装", "qrng", "原初のゆらぎ"],
  ["omegastreem", "🌊", "omegastreem", "Ω スクリプト", "omegastreem", "Ω ストリーム処理", "walk", "流れに沿うウォーク"],
  ["omega_analyze", "🔬", "omegaAnalyze", "Ω スクリプト", "omegaAnalyze", "omegascript の解析器", "bv", "スクリプトの構造を読む"],
  ["us", "🧬", "us (omegaextreed)", "Ω スクリプト", "us", "Ω 拡張の実装", "superdense", "拡張で運べる量を増やす"],
  ["src", "📜", "src (omegascript 群)", "Ω スクリプト", "src", ".om スクリプトと資料", "teleport", "スクリプト間の受け渡し"],
  ["chatgpt_toy", "🧸", "toy_chatgpt_pkg", "Ω スクリプト", "chatGPT", "小さな ChatGPT 風パッケージ", "vqe", "学習 = 損失の最小化"],
  ["bio_medicine", "🧪", "bio_medicine (C)", "Ω スクリプト", "bio_medicine", "生体・医療系の C プログラム (シミュレーション)", "bitflip", "誤りの検出と訂正"],
  ["backfor", "🔮", "backfor / ver (predict)", "Ω スクリプト", "backfor", "予測プログラム", "qpe", "周期からの予測"],
  ["loupe", "🔍", "Loupe", "道具", "Loupe", "Loupe インタプリタ", "interf", "拡大 = 位相差を強度に変える"],
  ["emacskey_keymap51", "⌨", "emacskey_keymap51", "道具", "emacskey_keymap51", "Emacs キーマップ", "superdense", "1 打鍵に多くの意味"],
  ["neovim", "📝", "omega-vim / vim-neo", "道具", "neovim", "Vim 系の Ω 拡張", "bell", "モードと操作の対"],
  ["preview", "🖼", "preview / preview_pdf", "道具", "preview", "ホバー プレビュー", "swaptest", "原本と縮小像の一致"],
  ["virt_machine", "🖥", "virt_machine", "道具", "virt_machine", "仮想マシンのパッケージ生成", "ghz", "ゲストとホストの同期"]
];
var SG_APPS = SG_APP_ROWS.map(function (r) {
  return { id: r[0], icon: r[1], name: r[2], group: r[3], path: r[4], desc: r[5], algo: r[6], metaphor: r[7] };
});
function sgFindApp(id) { for (var i = 0; i < SG_APPS.length; i++) if (SG_APPS[i].id === id) return SG_APPS[i]; return null; }
function sgCoreProgram(app) {
  return "# " + app.icon + " " + app.name + " — 量子核: " + SG_ALGOS[app.algo].name + "\n# 隠喩: " + app.metaphor + "\n" +
    SG_ALGOS[app.algo].gen(sgHash(app.id), app) + "\n";
}
/* 総決算: 全アプリの量子核を実行し、assert で検算する */
function sgSettleAll(seed) {
  var rows = [], ok = 0, asserts = 0, gates = 0, qubits = 0, byAlgo = {};
  SG_APPS.forEach(function (app) {
    var r = badaRun(sgCoreProgram(app), { seed: ((seed || 1) ^ sgHash(app.id)) >>> 0 });
    rows.push({ id: app.id, ok: r.ok, error: r.error, asserts: r.asserts, gates: r.gates, qubits: r.n, algo: app.algo });
    if (r.ok) ok++;
    asserts += r.asserts; gates += r.gates; qubits += r.n;
    byAlgo[app.algo] = (byAlgo[app.algo] || 0) + 1;
  });
  return { rows: rows, total: SG_APPS.length, ok: ok, asserts: asserts, gates: gates, qubits: qubits, byAlgo: byAlgo };
}

/* ───────── 5. 特異点エンジン (自己改良する回路合成) ───────── */
var SG_PRIM1 = ["H", "X", "Z", "S"], SG_PRIM2 = ["CNOT", "CZ"];
function seqApply(n, gates) {
  var s = qsNew(n);
  for (var i = 0; i < gates.length; i++) {
    var g = gates[i];
    if (g.g === "CNOT") qsApply1(s, g.q[1], gateMatrix("X"), qsMask(s, g.q[0]));
    else if (g.g === "CZ") qsApply1(s, g.q[1], gateMatrix("Z"), qsMask(s, g.q[0]));
    else qsApply1(s, g.q[0], gateMatrix(g.g));
  }
  return s;
}
function G(g) { return { g: g, q: Array.prototype.slice.call(arguments, 1) }; }
function ghzGates(n, off) { var o = off || 0, out = [G("H", o)]; for (var i = 1; i < n; i++) out.push(G("CNOT", o, o + i)); return out; }
function allH(n) { var out = []; for (var i = 0; i < n; i++) out.push(G("H", i)); return out; }
function clusterGates(n) { var out = allH(n); for (var i = 0; i + 1 < n; i++) out.push(G("CZ", i, i + 1)); return out; }
var SG_TASKS = [
  { id: "plus", name: "|+⟩", n: 1, ref: [G("H", 0)] },
  { id: "bell", name: "Bell 対", n: 2, ref: ghzGates(2) },
  { id: "ghz3", name: "GHZ₃", n: 3, ref: ghzGates(3) },
  { id: "uni3", name: "一様重ね合わせ₃", n: 3, ref: allH(3) },
  { id: "ghz3m", name: "GHZ₃ (負符号)", n: 3, ref: ghzGates(3).concat([G("Z", 0)]) },
  { id: "ghz4", name: "GHZ₄", n: 4, ref: ghzGates(4) },
  { id: "bell2", name: "Bell 対 ×2", n: 4, ref: ghzGates(2).concat(ghzGates(2, 2)) },
  { id: "clu3", name: "クラスター₃", n: 3, ref: clusterGates(3) },
  { id: "ghz5", name: "GHZ₅", n: 5, ref: ghzGates(5) }
];
var SG_HELDOUT = [
  { id: "ghz6", name: "GHZ₆", n: 6, ref: ghzGates(6) },
  { id: "bell3", name: "Bell 対 ×3", n: 6, ref: ghzGates(2).concat(ghzGates(2, 2), ghzGates(2, 4)) },
  { id: "ghz4p", name: "GHZ₄ ⊗ |+⟩", n: 5, ref: ghzGates(4).concat([G("H", 4)]) },
  { id: "clu4", name: "クラスター₄", n: 4, ref: clusterGates(4) },
  { id: "uni5", name: "一様重ね合わせ₅", n: 5, ref: allH(5) }
];
function seqFlatten(moves) { var out = []; moves.forEach(function (m) { m.forEach(function (g) { out.push(g); }); }); return out; }
/* 隣り合う同じ自己逆ゲートを消す */
function seqSimplify(gates) {
  var out = gates.slice(), changed = true;
  while (changed) {
    changed = false;
    for (var i = 0; i + 1 < out.length; i++) {
      var a = out[i], b = out[i + 1];
      if (a.g === b.g && a.g !== "S" && a.q.join() === b.q.join()) { out.splice(i, 2); changed = true; break; }
    }
  }
  return out;
}
/* 1 ゲートずつ外してみて、目標への忠実度が保たれるなら外す (解の刈り込み) */
function seqPrune(n, gates, target) {
  var out = seqSimplify(gates), changed = true;
  while (changed) {
    changed = false;
    for (var i = out.length - 1; i >= 0; i--) {
      var cand = out.slice(0, i).concat(out.slice(i + 1));
      if (qsFidelity(target, seqApply(n, cand)) > 1 - 1e-9) { out = cand; changed = true; }
    }
  }
  return out;
}
function seqKey(gates) { return gates.map(function (g) { return g.g + g.q.join("."); }).join(" "); }
function macroFrom(gates) {
  var map = {}, k = 0;
  var rel = gates.map(function (g) {
    return { g: g.g, q: g.q.map(function (q) { if (!(q in map)) map[q] = k++; return map[q]; }) };
  });
  return { k: k, gates: rel, key: seqKey(rel) };
}
function randomMove(n, lib, rng) {
  if (lib.length && rng() < 0.5) {
    var usable = lib.filter(function (m) { return m.k <= n; });
    if (usable.length) {
      var m = usable[Math.floor(rng() * usable.length)], pool = [], map = [], i;
      for (i = 0; i < n; i++) pool.push(i);
      for (i = 0; i < m.k; i++) map.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
      return m.gates.map(function (g) { return { g: g.g, q: g.q.map(function (q) { return map[q]; }) }; });
    }
  }
  if (n >= 2 && rng() < 0.45) {
    var a = Math.floor(rng() * n), b = Math.floor(rng() * (n - 1));
    if (b >= a) b++;
    return [{ g: SG_PRIM2[Math.floor(rng() * 2)], q: [a, b] }];
  }
  return [{ g: SG_PRIM1[Math.floor(rng() * 4)], q: [Math.floor(rng() * n)] }];
}
/* 忠実度を登る確率的探索。中立な変異は受理する (台地を漂う)。手 = 素ゲート 1 個 または マクロ 1 個 */
function synthSearch(task, lib, rng, budget) {
  var target = seqApply(task.n, task.ref), cur = [], curF = qsFidelity(target, seqApply(task.n, [])), maxMoves = 10;
  if (curF > 1 - 1e-9) return { solved: true, evals: 0, gates: [] };
  for (var ev = 1; ev <= budget; ev++) {
    var cand = cur.slice(), r = rng();
    if (cand.length === 0 || (r < 0.5 && cand.length < maxMoves)) cand.splice(Math.floor(rng() * (cand.length + 1)), 0, randomMove(task.n, lib, rng));
    else if (r < 0.75) cand.splice(Math.floor(rng() * cand.length), 1);
    else cand[Math.floor(rng() * cand.length)] = randomMove(task.n, lib, rng);
    var flat = seqFlatten(cand), f = qsFidelity(target, seqApply(task.n, flat));
    if (f >= curF - 1e-12) { cur = cand; curF = f; }
    if (f > 1 - 1e-9) return { solved: true, evals: ev, gates: seqPrune(task.n, flat, target) };
  }
  return { solved: false, evals: budget, gates: seqSimplify(seqFlatten(cur)), best: curF };
}
function seqToBada(n, gates, title) {
  var lines = ["# 特異点エンジンが合成した回路" + (title ? ": " + title : ""), "qreg q " + n];
  gates.forEach(function (g) { lines.push(g.g + " " + g.q.map(function (q) { return "q[" + q + "]"; }).join(" ")); });
  lines.push("state");
  return lines.join("\n") + "\n";
}
/*
 * 自己改良ループ。
 *   素手   : 素ゲートだけで各課題を解く (対照)
 *   学習   : 課題を順に解き、解をマクロとして自分の手に加えながら進む
 *   転移   : 学習に使っていない課題を、学習後のライブラリで解く
 */
function singularityRun(opts) {
  opts = opts || {};
  var seed = opts.seed === undefined ? 7 : opts.seed, budget = opts.budget || 4000, lib = [], keys = {};
  function solve(task, library, tag) { return synthSearch(task, library, sgRng((seed ^ sgHash(tag + task.id)) >>> 0), budget); }
  function row(task, base, withLib, learned) {
    return { id: task.id, name: task.name, n: task.n, base: base, lib: withLib, learned: learned,
             program: withLib.solved ? seqToBada(task.n, withLib.gates, task.name) : null };
  }
  var train = SG_TASKS.map(function (task) {
    var base = solve(task, [], "base:"), w = solve(task, lib, "lib:"), learned = false;
    if (w.solved && w.gates.length >= 2) {
      var m = macroFrom(w.gates);
      if (!keys[m.key] && lib.length < 16) { keys[m.key] = 1; m.name = task.name; lib.push(m); learned = true; }
    }
    return row(task, base, w, learned);
  });
  var frozen = lib.slice();
  var transfer = SG_HELDOUT.map(function (task) { return row(task, solve(task, [], "base:"), solve(task, frozen, "lib:"), false); });
  function tot(rows, k) { return rows.reduce(function (a, r) { return a + r[k].evals; }, 0); }
  function solved(rows, k) { return rows.filter(function (r) { return r[k].solved; }).length; }
  return {
    seed: seed, budget: budget, train: train, transfer: transfer,
    library: lib.map(function (m) { return { name: m.name, k: m.k, key: m.key, size: m.gates.length }; }),
    trainBase: tot(train, "base"), trainLib: tot(train, "lib"),
    transferBase: tot(transfer, "base"), transferLib: tot(transfer, "lib"),
    transferSolvedBase: solved(transfer, "base"), transferSolvedLib: solved(transfer, "lib"),
    speedup: tot(transfer, "base") / Math.max(1, tot(transfer, "lib"))
  };
}

/* 種による振れが大きいので、複数の種で合算した値も出す (都合のよい種を選ばないため) */
function singularityTrials(seed, trials, budget) {
  var runs = [], base = 0, lib = 0, sb = 0, sl = 0, n = 0;
  for (var i = 0; i < (trials || 5); i++) {
    var g = singularityRun({ seed: (seed + i) >>> 0, budget: budget });
    runs.push(g); base += g.transferBase; lib += g.transferLib;
    sb += g.transferSolvedBase; sl += g.transferSolvedLib; n += g.transfer.length;
  }
  var sp = runs.map(function (g) { return g.speedup; }).sort(function (x, y) { return x - y; });
  return { runs: runs, trials: runs.length, speedup: base / Math.max(1, lib), min: sp[0], max: sp[sp.length - 1],
           transferBase: base, transferLib: lib, solvedBase: sb, solvedLib: sl, tasks: n };
}

/* ───────── 6. 生成 AI カーネル (規則ベース。依頼 → 量子 Bada → 実行と検算) ───────── */
var SG_INTENTS = [
  { re: /総決算|全アプリ|ぜんぶ|すべて|all apps/i, label: "全アプリ総決算", make: function () { return null; } },
  { re: /盗聴|eve|イブ/i, label: "盗聴つき BB84", make: function () { return "bb84 1024 eve\nprint \"QBER =\", qber\nassert secure == 0\n"; } },
  { re: /e91|エカート|ekert/i, label: "E91 量子鍵配送", make: function () { return "e91 2400\nprint \"S =\", chsh\nassert secure\n"; } },
  { re: /暗号|鍵|bb84|秘密|encrypt/i, label: "BB84 + ワンタイムパッド", make: function (t) {
    var m = /[「"]([^」"]+)[」"]/.exec(t), msg = (m ? m[1] : "Bada Singularity").replace(/"/g, "");
    return "bb84 " + Math.max(512, utf8Enc(msg).length * 40) + "\nassert secure\nencrypt \"" + msg + "\"\ndecrypt\nassert roundtrip\n"; } },
  { re: /jones|ジョーンズ|結び目|組みひも|組紐|三葉/i, label: "Jones 多項式", make: function () { return "jones 1 1 1\nassert crossings == 3\n"; } },
  { re: /chsh|ベルの不等式|不等式/i, label: "CHSH", algo: "chsh" },
  { re: /ghz/i, label: "GHZ 状態", make: function (t, n) {
    n = Math.min(Math.max(n || 3, 2), 10);
    return "qreg q " + n + "\nH q[0]\nfor i in 1.." + n + " { CNOT q[0] q[i] }\nassert near(amp2(0), 0.5)\nstate\n"; } },
  { re: /ベル|bell|もつれ|エンタングル/i, label: "Bell 対", algo: "bell" },
  { re: /グローバー|grover|探索|検索|さがし|探し/i, label: "Grover 探索", make: function (t, k) {
    k = Math.max(0, k || 5); var n = 2; while ((1 << n) <= k) n++; n = Math.min(Math.max(n, 3), 8);
    k = k % (1 << n); var R = Math.floor(Math.PI / 4 * Math.sqrt(1 << n));
    return "qreg q " + n + "\nfor i in 0.." + n + " { H q[i] }\nrepeat " + R + " {\n  mark " + k + "\n  diffuse\n}\nprint \"P(|" + k + "⟩) =\", amp2(" + k + ")\nassert amp2(" + k + ") > 0.9\nmeasure\n"; } },
  { re: /テレポ|teleport|転送/i, label: "量子テレポーテーション", algo: "teleport" },
  { re: /フーリエ|qft|周波数|スペクトル/i, label: "量子フーリエ変換", algo: "qft" },
  { re: /位相推定|qpe|位相/i, label: "量子位相推定", algo: "qpe" },
  { re: /誤り|訂正|エラー/i, label: "誤り訂正", algo: "bitflip" },
  { re: /乱数|サイコロ|ランダム/i, label: "量子乱数", algo: "qrng" },
  { re: /ウォーク|散歩|walk/i, label: "量子ウォーク", algo: "walk" },
  { re: /干渉|光路/i, label: "干渉計", algo: "interf" }
];
function kernelCompose(text, seed) {
  var stages = [], raw = String(text || "").trim();
  var tokens = raw.split(/[\s、。,.!?！？]+/).filter(Boolean);
  stages.push({ name: "① 字句化", detail: tokens.length + " 語: " + tokens.slice(0, 8).join(" / ") });
  var num = /\d+/.exec(raw), n = num ? parseInt(num[0], 10) : 0, app = null, intent = null, i;
  for (i = 0; i < SG_APPS.length && !app; i++)
    if (raw.toLowerCase().indexOf(SG_APPS[i].name.toLowerCase()) >= 0 || raw.indexOf(SG_APPS[i].id) >= 0) app = SG_APPS[i];
  for (i = 0; i < SG_INTENTS.length && !intent; i++) if (SG_INTENTS[i].re.test(raw)) intent = SG_INTENTS[i];
  if (/シンギュラリティ|特異点|自己進化|自己改良|進化/i.test(raw) && !app) {
    stages.push({ name: "② 意図", detail: "特異点エンジン (自己改良ループ)" });
    return { stages: stages, action: "singularity", program: null, result: null };
  }
  var program, label;
  if (app && !(intent && intent.label === "全アプリ総決算")) { program = sgCoreProgram(app); label = app.name + " の量子核"; }
  else if (intent && intent.label === "全アプリ総決算") {
    stages.push({ name: "② 意図", detail: "全アプリ総決算" });
    return { stages: stages, action: "settle", program: null, result: null };
  }
  else if (intent) {
    label = intent.label;
    program = intent.algo ? "# " + SG_ALGOS[intent.algo].name + "\n" + SG_ALGOS[intent.algo].gen(sgHash(raw), { id: "kernel" }) + "\n" : intent.make(raw, n);
  } else {
    stages.push({ name: "② 意図", detail: "該当なし" });
    return { stages: stages, action: "unknown", program: null, result: null,
             hint: "例: 「ベル状態」「グローバーで 5 を探索」「「こんにちは」を暗号化」「盗聴を検出」「Mimir」「総決算」「特異点」" };
  }
  stages.push({ name: "② 意図", detail: label });
  stages.push({ name: "③ 生成", detail: "量子 Bada " + program.split("\n").filter(Boolean).length + " 行" });
  var result = badaRun(program, { seed: seed });
  stages.push({ name: "④ 実行", detail: result.n + " 量子ビット、" + result.gates + " ゲート" });
  stages.push({ name: "⑤ 検算", detail: result.ok ? "assert " + result.asserts + " 件 OK" : "失敗: " + result.error });
  return { stages: stages, action: "run", program: program, result: result, label: label };
}

var SG_EXAMPLES = [
  ["ベル状態", "qubit q0 q1\nH q0\nCNOT q0 q1     # (|00⟩+|11⟩)/√2\nstate\nmeasure\n"],
  ["Grover 探索 (4 量子ビットで 11 を探す)", "qreg q 4\nfor i in 0..4 { H q[i] }\nrepeat 3 {\n  mark 11\n  diffuse\n}\nprint \"P(|1011⟩) =\", amp2(11)\nassert amp2(11) > 0.9\nmeasure\n"],
  ["量子テレポーテーション", SG_ALGOS.teleport.gen(12) + "\nprint \"届いた |1⟩ の確率 =\", prob(b)\n"],
  ["BB84 + ワンタイムパッド", "bb84 1024\nassert secure\nencrypt \"量子の鍵で封をする\"\ndecrypt\nassert roundtrip\nprint \"残り鍵\", keyleft, \"ビット\"\n"],
  ["盗聴の検出 (BB84 / E91)", "bb84 1024 eve\nprint \"QBER =\", qber\nassert secure == 0\ne91 2400 eve\nprint \"S =\", chsh\nassert secure == 0\n"],
  ["Jones 封緘つき暗号", "jones 1 1 1          # 三葉結び目\nbb84 512\nencrypt \"trefoil\"\ndecrypt\n"],
  ["CHSH (Bell 不等式の破れ)", SG_ALGOS.chsh.gen() + "\n"],
  ["定義と日本語表記", "量子ビット あ い う\n定義 もつれ(x, y) {\n  H x\n  CNOT x y\n}\nもつれ(あ, い)\nCNOT い う\n状態\n検証 near(amp2(7), 0.5)\n"],
  ["アプリの量子核を呼ぶ", "app bada_quantos\napp mimir\napp badasearch\n"]
];
