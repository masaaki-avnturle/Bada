/* ====================================================================
 * Bada GUI GPT "Bifröst" — omega.js
 * --------------------------------------------------------------------
 *   8. 数学核       ガンマ関数 (部分積分の梯子) / ゼータ関数 / シャノン / Jones 多項式
 *   9. Ω-Telepathy  熱エネルギー流体の順モデル → 赤外線カメラ観測の模擬 →
 *                   間接推定による思考入力 (すべてシミュレーション)
 *  10. 位相量子回路 組みひも (位相幾何) → Yang–Baxter ゲートの量子回路
 *
 * 【正直な範囲】ここにあるのは数理モデルとその数値シミュレーションです。
 * 実際の脳・体温・思考は一切計測しておらず、読心も医療用途もできません。
 * 「対象者」はソフトウェア内の模擬被験者で、意図はキー入力 (ドウェル) が与えます。
 * ==================================================================== */
(function (root) {
"use strict";
var B = root.Bifrost, strHash = B.zone.strHash, makeRng = B.makeRng;
function r4(x) { return Math.round(x * 10000) / 10000; }

/* ====================================================================
 * 8. 数学核
 * ==================================================================== */
var LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
          12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function gamma(x) {                               /* Lanczos 近似 (g = 7) */
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  x -= 1;
  var a = LG[0], t = x + 7.5;
  for (var i = 1; i < 9; i++) a += LG[i] / (x + i);
  return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}
/* 大域的部分積分: Γ(s+1) = sΓ(s) を n 回くり返した梯子 Γ(s+n) = s(s+1)…(s+n−1)Γ(s) */
function partsLadder(s, n) {
  var prod = 1, rows = [];
  for (var k = 0; k < n; k++) {
    prod *= s + k;
    var lhs = gamma(s + k + 1), rhs = prod * gamma(s);
    rows.push({ k: k + 1, lhs: lhs, rhs: rhs, relErr: Math.abs(lhs - rhs) / Math.abs(lhs) });
  }
  return rows;
}
function zeta(s) {                                /* s > 1。Euler–Maclaurin で尾を補正 */
  if (!(s > 1)) return NaN;
  var N = 20, sum = 0;
  for (var k = 1; k < N; k++) sum += Math.pow(k, -s);
  return sum + Math.pow(N, 1 - s) / (s - 1) + Math.pow(N, -s) / 2 + s * Math.pow(N, -s - 1) / 12 - s * (s + 1) * (s + 2) * Math.pow(N, -s - 3) / 720;
}
function shannon(p) { var h = 0; for (var i = 0; i < p.length; i++) if (p[i] > 0) h -= p[i] * Math.log2(p[i]); return h; }
/* ゼータ (Zipf) 分布: p_k = k^-s / Σ k^-s。語の出現頻度の統計モデル */
function zipf(N, s) {
  var p = [], z = 0, k;
  for (k = 1; k <= N; k++) { p.push(Math.pow(k, -s)); z += p[k - 1]; }
  for (k = 0; k < N; k++) p[k] /= z;
  return { p: p, entropy: shannon(p), norm: z, zetaLimit: s > 1 ? zeta(s) : Infinity };
}
/* 熱核の Mellin 変換はガンマ関数になる:
 *   ∫0^∞ r^(s-1) exp(-r²/w) dr = ½ w^(s/2) Γ(s/2)
 * したがって表面の放射状プロファイルのモーメント比から、直接は測れない
 * 拡散幅 w = 4κt (熱源の深さ・経過時間に相当) を間接的に推定できる。 */
function mellinWidth(profile, dr) {
  var m1 = 0, m3 = 0;
  for (var i = 0; i < profile.length; i++) { var r = (i + 0.5) * dr; m1 += profile[i] * dr; m3 += r * r * profile[i] * dr; }
  if (!(m1 > 0)) return NaN;
  return (m3 / m1) * gamma(0.5) / gamma(1.5);      /* = 2·M3/M1 */
}

/* ---- Jones 多項式: 組みひも語 → 閉包 → Kauffman ブラケット (厳密な整数係数) ---- */
function pAdd(a, b, k) { for (var e in b) { a[e] = (a[e] || 0) + b[e] * k; if (!a[e]) delete a[e]; } return a; }
function pMul(a, b) { var o = {}; for (var x in a) for (var y in b) { var e = (+x) + (+y); o[e] = (o[e] || 0) + a[x] * b[y]; if (!o[e]) delete o[e]; } return o; }
function reduceWord(word) {                        /* σ σ⁻¹ の自由簡約 */
  var out = [];
  word.forEach(function (g) { if (out.length && out[out.length - 1] === -g) out.pop(); else out.push(g); });
  return out;
}
function jones(word, n) {
  word = reduceWord(word);
  if (word.length > 14) word = word.slice(0, 14);
  n = n || 1 + word.reduce(function (m, g) { return Math.max(m, Math.abs(g)); }, 1);
  var cur = [], next = n, X = [], i;
  for (i = 0; i < n; i++) cur.push(i);
  word.forEach(function (g) {
    var p = Math.abs(g) - 1, a = cur[p], b = cur[p + 1], c = next++, d = next++;
    cur[p] = c; cur[p + 1] = d;
    X.push({ a: a, b: b, c: c, d: d, s: g > 0 ? 1 : -1 });
  });
  var m = X.length, parent = new Array(next), counts = {};
  function find(x) { while (parent[x] >= 0) x = parent[x]; return x; }
  function join(x, y) { var rx = find(x), ry = find(y); if (rx !== ry) parent[rx] = ry; }
  for (var st = 0; st < (1 << m); st++) {
    for (i = 0; i < next; i++) parent[i] = -1;
    for (i = 0; i < n; i++) join(cur[i], i);       /* 閉包 */
    var expo = 0;
    for (i = 0; i < m; i++) {
      var x = X[i], isA = ((st >> i) & 1) === 0;
      expo += isA ? 1 : -1;
      /* 正交点の A 平滑化 = 縦 (a–c, b–d)、負交点では横 (a–b, c–d) */
      if (isA === (x.s > 0)) { join(x.a, x.c); join(x.b, x.d); } else { join(x.a, x.b); join(x.c, x.d); }
    }
    var loops = 0;
    for (i = 0; i < next; i++) if (parent[i] < 0) loops++;
    var key = expo + "|" + loops;
    counts[key] = (counts[key] || 0) + 1;
  }
  var D = { "2": -1, "-2": -1 }, dp = [{ "0": 1 }], bracket = {};
  Object.keys(counts).forEach(function (key) {
    var e = +key.split("|")[0], l = +key.split("|")[1];
    while (dp.length < l) dp.push(pMul(dp[dp.length - 1], D));
    var term = {};
    term[e] = 1;
    pAdd(bracket, pMul(term, dp[l - 1]), counts[key]);
  });
  var w = word.reduce(function (s, g) { return s + (g > 0 ? 1 : -1); }, 0), norm = {};
  norm[-3 * w] = (w % 2) ? -1 : 1;                 /* (−A³)^(−w) */
  var f = pMul(bracket, norm);
  return { word: word, strands: n, writhe: w, crossings: m, poly: f, text: polyText(f) };
}
function polyText(f) {                              /* A = t^(-1/4) で t の多項式として表示 */
  var es = Object.keys(f).map(Number).sort(function (a, b) { return b - a; });
  if (!es.length) return "0";
  return es.map(function (e, i) {
    var c = f[e], q = -e / 4, mag = Math.abs(c);
    var pw = q === 0 ? "" : "t" + (q === 1 ? "" : "^" + (Number.isInteger(q) ? q : Number.isInteger(q * 2) ? "(" + (q * 2) + "/2)" : "(" + (-e) + "/4)"));
    return (c < 0 ? (i ? " − " : "−") : (i ? " + " : "")) + (mag === 1 && pw ? "" : mag) + pw;
  }).join("");
}
B.math = { gamma: gamma, partsLadder: partsLadder, zeta: zeta, shannon: shannon, zipf: zipf, mellinWidth: mellinWidth, jones: jones, reduceWord: reduceWord };

/* ====================================================================
 * 9. Ω-Telepathy (熱流体シミュレーション版)
 *    意図 (かな 1 文字) → 3 つの熱源が固有の軌道で動く順モデル →
 *    拡散 + 灌流による渦 (移流) + 放熱 の熱流体を数値積分 →
 *    赤外線カメラ (ぼけ + NETD 雑音 + 量子化 + 位置ずれ + 放射率) で表面だけを観測 →
 *    観測から意図を間接推定: ①フレーム整合 ②熱源の組みひもの Jones 多項式 ③マルコフ連鎖
 * ==================================================================== */
var G = 24, STEPS = 36, EVERY = 3, C = (G - 1) / 2, NF = STEPS / EVERY;
var KA = B.telepathy.kana.join("").replace(/[゛゜小]/g, "");
var ALPHA = (function () {
  var all = KA + "がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉっゃゅょ", seen = {}, out = [];
  for (var i = 0; i < all.length; i++) if (!seen[all[i]]) { seen[all[i]] = 1; out.push(all[i]); }
  return out;
})();
var MASK = (function () {
  var m = new Uint8Array(G * G);
  for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) { var dx = (x - C) / (G * 0.47), dy = (y - C) / (G * 0.5); m[y * G + x] = dx * dx + dy * dy <= 1 ? 1 : 0; }
  return m;
})();
function symbolModel(ch) {                         /* 言語 → イメージ: 文字ごとの熱源パターン */
  var r = makeRng(strHash("omega:" + ch)), src = [];
  for (var j = 0; j < 3; j++) src.push({ r: 2.4 + 3.2 * j + r() * 0.5, ph: r() * 2 * Math.PI, w: (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 3)) * 0.042, q: 4.2 + 1.6 * r() });
  return src;
}
function bilinear(T, x, y) {
  var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  function at(i, j) { return i < 0 || j < 0 || i >= G || j >= G ? 0 : T[j * G + i]; }
  return at(x0, y0) * (1 - fx) * (1 - fy) + at(x0 + 1, y0) * fx * (1 - fy) + at(x0, y0 + 1) * (1 - fx) * fy + at(x0 + 1, y0 + 1) * fx * fy;
}
var SWIRL = 0.02, KAPPA = 0.12, COOL = 0.22, cs = Math.cos(SWIRL), sn = Math.sin(SWIRL);
function stepField(T, src, t) {
  var N = new Float32Array(G * G), x, y, i;
  for (y = 0; y < G; y++) for (x = 0; x < G; x++) {
    i = y * G + x;
    if (!MASK[i]) continue;
    var lap = (x > 0 ? T[i - 1] : 0) + (x < G - 1 ? T[i + 1] : 0) + (y > 0 ? T[i - G] : 0) + (y < G - 1 ? T[i + G] : 0) - 4 * T[i];
    N[i] = T[i] + KAPPA * lap - COOL * T[i];
  }
  var A = new Float32Array(G * G);                /* 渦による移流 (半ラグランジュ) */
  for (y = 0; y < G; y++) for (x = 0; x < G; x++) {
    i = y * G + x;
    if (!MASK[i]) continue;
    var dx = x - C, dy = y - C;
    A[i] = bilinear(N, C + dx * cs + dy * sn, C - dx * sn + dy * cs);
  }
  var pos = [];
  src.forEach(function (s) {                       /* 熱源の注入 */
    var px = C + s.r * Math.cos(s.ph + s.w * t), py = C + s.r * Math.sin(s.ph + s.w * t), x0 = Math.floor(px), y0 = Math.floor(py), fx = px - x0, fy = py - y0;
    A[y0 * G + x0] += s.q * (1 - fx) * (1 - fy); A[y0 * G + x0 + 1] += s.q * fx * (1 - fy);
    A[(y0 + 1) * G + x0] += s.q * (1 - fx) * fy; A[(y0 + 1) * G + x0 + 1] += s.q * fx * fy;
    pos.push([px, py]);
  });
  return { T: A, pos: pos };
}
/* 3 本の軌跡 → 組みひも語: x 座標の順序が入れ替わるたびに σ_i^{±1} (符号は y の前後) */
function braidOf(tracks) {
  var word = [], order = null;
  tracks.forEach(function (pos) {
    if (!pos) return;
    var rank = [0, 1, 2].sort(function (a, b) { return pos[a][0] - pos[b][0]; });
    if (!order) { order = rank; return; }
    var want = {};
    rank.forEach(function (id, k) { want[id] = k; });
    for (var pass = 0; pass < 3; pass++) for (var i = 0; i < 2; i++) {
      if (want[order[i]] > want[order[i + 1]]) {
        var l = order[i], r = order[i + 1];
        word.push((i + 1) * (pos[l][1] < pos[r][1] ? 1 : -1));
        order[i] = r; order[i + 1] = l;
      }
    }
  });
  return B.math.reduceWord(word);
}
function blur(T) {
  var o = new Float32Array(G * G);
  for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) {
    var s = 0;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var i = x + dx, j = y + dy; if (i >= 0 && j >= 0 && i < G && j < G) s += T[j * G + i]; }
    o[y * G + x] = s / 9;
  }
  return o;
}
var simCache = {};
function simulate(ch) {                            /* 真の熱場 (直接は観測できない側) と、雑音のない理想観測 */
  if (simCache[ch]) return simCache[ch];
  var src = symbolModel(ch), T = new Float32Array(G * G), frames = [], tracks = [], ideal = [];
  for (var t = 0; t < STEPS; t++) {
    var s = stepField(T, src, t);
    T = s.T;
    if ((t + 1) % EVERY === 0) { frames.push(T); ideal.push(blur(T)); tracks.push(s.pos); }
  }
  var word = braidOf(tracks);
  return (simCache[ch] = { ch: ch, sources: src, frames: frames, ideal: ideal, tracks: tracks, braid: word, jones: jones(word, 3) });
}
function gauss(rng) { var u = 1 - rng(), v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
/* 赤外線カメラ (温度計) の模擬: ぼけ → 位置ずれ・回転 → 放射率 (ゲイン) → NETD 雑音 → 量子化 */
function observe(ch, opt) {
  opt = opt || {};
  var rng = opt.rng || B.rng, noise = opt.noise === undefined ? 0.05 : opt.noise, gain = opt.gain === undefined ? 1 : opt.gain, sh = opt.shift || [0, 0];
  var rc = Math.cos(opt.rot || 0), rs = Math.sin(opt.rot || 0);
  return simulate(ch).ideal.map(function (F) {
    var o = new Float32Array(G * G);
    for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) {
      var dx = x - sh[0] - C, dy = y - sh[1] - C;
      var v = gain * bilinear(F, C + dx * rc + dy * rs, C - dx * rs + dy * rc) + noise * gauss(rng);
      o[y * G + x] = Math.round(v / 0.02) * 0.02;
    }
    return o;
  });
}
/* 形態作用素 (数理形態学): 収縮・膨張・オープニングで雑音の点を落とす */
function morph(T, isMax) {
  var o = new Float32Array(G * G);
  for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) {
    var v = T[y * G + x];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var i = x + d[0], j = y + d[1], u = i < 0 || j < 0 || i >= G || j >= G ? (isMax ? -Infinity : 0) : T[j * G + i];
      v = isMax ? Math.max(v, u) : Math.min(v, u);
    });
    o[y * G + x] = v;
  }
  return o;
}
function opening(T) { return morph(morph(T, false), true); }
/* 観測フレームから熱源 3 点を取り出す (重心からの半径の順位で同一視 → 位置ずれに不変) */
function hotspots(F) {
  var S = blur(opening(F)), mass = 0, cx = 0, cy = 0, i, x, y;
  for (i = 0; i < G * G; i++) { var v = Math.max(0, S[i]); mass += v; cx += v * (i % G); cy += v * Math.floor(i / G); }
  if (!(mass > 0)) return null;
  cx /= mass; cy /= mass;
  var peaks = [], used = new Uint8Array(G * G);
  for (var k = 0; k < 3; k++) {
    var best = -1, bv = 0;
    for (i = 0; i < G * G; i++) if (!used[i] && S[i] > bv) { bv = S[i]; best = i; }
    if (best < 0) return null;
    var bx = best % G, by = Math.floor(best / G), sx = 0, sy = 0, sw = 0;
    for (y = by - 1; y <= by + 1; y++) for (x = bx - 1; x <= bx + 1; x++) if (x >= 0 && y >= 0 && x < G && y < G) { var w = Math.max(0, S[y * G + x]); sx += w * x; sy += w * y; sw += w; }
    peaks.push([sx / sw, sy / sw]);
    for (y = 0; y < G; y++) for (x = 0; x < G; x++) if ((x - bx) * (x - bx) + (y - by) * (y - by) <= 6.5) used[y * G + x] = 1;
  }
  peaks.sort(function (a, b) { return Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy); });
  return { peaks: peaks, center: [cx, cy] };
}
function observedJones(frames) {
  /* ピークは時間方向に最近傍で対応づける (組みひも語は軌跡の連続性だけで決まる) */
  var PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], prev = null, tracks = [];
  frames.forEach(function (F) {
    var h = hotspots(F);
    if (!h) { tracks.push(null); return; }
    var pk = h.peaks;
    if (prev) {
      var best = null, bd = Infinity;
      PERM.forEach(function (pm) {
        var d = 0;
        for (var k = 0; k < 3; k++) d += Math.hypot(pk[pm[k]][0] - prev[k][0], pk[pm[k]][1] - prev[k][1]);
        if (d < bd) { bd = d; best = pm; }
      });
      pk = best.map(function (k) { return pk[k]; });
    }
    prev = pk; tracks.push(pk);
  });
  return jones(braidOf(tracks), 3);
}
/* かな 2-gram のマルコフ連鎖 (語彙から学習、加算平滑化) */
var MARKOV = (function () {
  var cnt = {}, tot = {};
  B.telepathy.vocab.forEach(function (v) {
    var w = "^" + v[0];
    for (var i = 0; i + 1 < w.length; i++) { cnt[w[i] + w[i + 1]] = (cnt[w[i] + w[i + 1]] || 0) + 1; tot[w[i]] = (tot[w[i]] || 0) + 1; }
  });
  return function (prev, ch) { return ((cnt[prev + ch] || 0) + 0.2) / ((tot[prev] || 0) + 0.2 * ALPHA.length); };
})();
/* 復号: フレーム整合 (順モデルとの照合 = 分析による合成) × マルコフ連鎖の事前分布。
 * Jones 多項式は復号には混ぜず、独立した「位相検証」チャネルとして使う:
 * 観測した熱源の組みひもの Jones 多項式が、復号した文字のモデルのものと一致するか
 * (zone:// の AEAD タグと同じ役割 — 合わなければ「未検証」と表示する)。 */
function decode(frames, opt) {
  opt = opt || {};
  var use = opt.use || { frame: true, markov: true }, sigma = Math.max(0.03, opt.noise === undefined ? 0.05 : opt.noise);
  var prev = opt.prev || "^", scores = [];
  ALPHA.forEach(function (ch) {
    var sim = simulate(ch), lp = 0;
    if (use.frame !== false) {
      var d2 = 0;
      for (var f = 0; f < NF; f++) { var a = frames[f], b = sim.ideal[f]; for (var i = 0; i < G * G; i++) { var d = a[i] - b[i]; d2 += d * d; } }
      lp -= d2 / (2 * sigma * sigma);
    }
    if (use.markov) lp += Math.log(MARKOV(prev, ch));
    scores.push({ ch: ch, lp: lp });
  });
  var mx = Math.max.apply(null, scores.map(function (s) { return s.lp; })), z = 0;
  scores.forEach(function (s) { s.p = Math.exp(s.lp - mx); z += s.p; });
  scores.forEach(function (s) { s.p /= z; });
  scores.sort(function (a, b) { return b.p - a.p; });
  var oj = observedJones(frames);
  return { best: scores[0].ch, post: scores.slice(0, 5).map(function (s) { return { ch: s.ch, p: r4(s.p) }; }),
           entropy: r4(shannon(scores.map(function (s) { return s.p; }))), jones: oj, verified: oj.text === simulate(scores[0].ch).jones.text };
}
function transmit(text, opt) {                     /* 意図の列 → 観測 → 復号 */
  opt = opt || {};
  var out = [], prev = "^", rng = opt.rng || B.rng;
  Array.prototype.forEach.call(String(text), function (ch) {
    if (ALPHA.indexOf(ch) < 0) { out.push({ intent: ch, decoded: ch, skipped: true }); prev = "^"; return; }
    var frames = observe(ch, { rng: rng, noise: opt.noise, gain: opt.gain, shift: opt.shift, rot: opt.rot });
    var d = decode(frames, { noise: opt.noise, prev: prev, use: opt.use });
    out.push({ intent: ch, decoded: d.best, post: d.post, entropy: d.entropy, jones: d.jones, verified: d.verified, frames: frames });
    prev = d.best;
  });
  return { decoded: out.map(function (o) { return o.decoded; }).join(""), symbols: out };
}
/* シミュレーション内での復号精度の計測 (現実の人間での精度ではない) */
function bench(opt) {
  opt = opt || {};
  var rng = makeRng(opt.seed || 7), trials = opt.trials || 60, words = B.telepathy.vocab.map(function (v) { return v[0]; });
  var hitF = 0, hitM = 0, ver = 0, topo = 0, n = 0;
  for (var t = 0; t < trials; t++) {
    var w = words[Math.floor(rng() * words.length)], prev = "^";
    for (var k = 0; k < w.length; k++) {
      var ch = w[k], sh = opt.shift ? [(rng() * 2 - 1) * opt.shift, (rng() * 2 - 1) * opt.shift] : [0, 0], gain = opt.gain ? 1 + (rng() * 2 - 1) * opt.gain : 1;
      var frames = observe(ch, { rng: rng, noise: opt.noise, shift: sh, gain: gain, rot: opt.rot ? (rng() * 2 - 1) * opt.rot : 0 });
      var dm = decode(frames, { noise: opt.noise, prev: prev, use: { frame: true, markov: true } });
      if (decode(frames, { noise: opt.noise, prev: prev, use: { frame: true } }).best === ch) hitF++;
      if (dm.best === ch) hitM++;
      if (dm.verified) ver++;
      if (dm.jones.text === simulate(ch).jones.text) topo++;
      prev = ch; n++;
    }
  }
  return { symbols: n, classes: ALPHA.length, frame: r4(hitF / n), markov: r4(hitM / n), verified: r4(ver / n), topology: r4(topo / n) };
}
/* 表面温度の放射状プロファイル (最も熱い点のまわり) → Mellin モーメントで拡散幅を間接推定 */
function depthEstimate(F) {
  var h = hotspots(F);
  if (!h) return null;
  var p = h.peaks[0], prof = [0, 0, 0, 0, 0], cnt = [0, 0, 0, 0, 0];
  for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) { var k = Math.floor(Math.hypot(x - p[0], y - p[1])); if (k < 5) { prof[k] += Math.max(0, F[y * G + x]); cnt[k]++; } }
  for (var i = 0; i < 5; i++) prof[i] = cnt[i] ? prof[i] / cnt[i] : 0;
  return { width: r4(mellinWidth(prof, 1)), peak: [r4(p[0]), r4(p[1])] };
}
B.omega = { G: G, frames: NF, alphabet: ALPHA, mask: MASK, model: symbolModel, simulate: simulate, observe: observe, hotspots: hotspots, opening: opening,
            observedJones: observedJones, decode: decode, transmit: transmit, bench: bench, depthEstimate: depthEstimate, markov: MARKOV, braidOf: braidOf };

/* ====================================================================
 * 10. 位相量子回路 — 組みひも (位相幾何) を量子回路として実行する
 *     σ_i ↦ Bell 基底行列 R (Kauffman–Lomonaco)。R はユニタリで
 *     Yang–Baxter 方程式 (R⊗I)(I⊗R)(R⊗I) = (I⊗R)(R⊗I)(I⊗R) を満たす
 *     = 組みひも関係 σ1σ2σ1 = σ2σ1σ2 の表現。
 *     「思考中枢」は比喩であり、神経科学上の主張ではありません。
 * ==================================================================== */
var S2 = Math.SQRT1_2;
var R = [[S2, 0, 0, S2], [0, S2, -S2, 0], [0, S2, S2, 0], [-S2, 0, 0, S2]];
var RT = R[0].map(function (_, j) { return R.map(function (row) { return row[j]; }); });     /* R⁻¹ = Rᵀ */
function applyR(state, n, q, M) {                  /* 量子ビット q, q+1 (q=0 が最上位) に 4x4 実行列を作用 */
  var out = state.slice(), s1 = n - 2 - q, mask = 3 << s1;
  for (var base = 0; base < state.length; base++) {
    if (base & mask) continue;
    var v = [0, 1, 2, 3].map(function (k) { return state[base | (k << s1)]; });
    for (var r = 0; r < 4; r++) out[base | (r << s1)] = M[r][0] * v[0] + M[r][1] * v[1] + M[r][2] * v[2] + M[r][3] * v[3];
  }
  return out;
}
function braidCircuit(word, n) {
  word = B.math.reduceWord(word);
  n = n || 1 + word.reduce(function (m, g) { return Math.max(m, Math.abs(g)); }, 1);
  var state = new Array(1 << n).fill(0);
  state[0] = 1;
  var gates = word.map(function (g) { state = applyR(state, n, Math.abs(g) - 1, g > 0 ? R : RT); return { q: Math.abs(g) - 1, inv: g < 0 }; });
  var probs = state.map(function (a, i) { return { ket: ("00000000" + i.toString(2)).slice(-n), amp: r4(a), p: r4(a * a) }; });
  return { n: n, word: word, gates: gates, state: state, probs: probs, entropy: r4(shannon(state.map(function (a) { return a * a; }))) };
}
function yangBaxterError() {                       /* 3 量子ビット上で両辺の最大差 */
  var err = 0;
  for (var k = 0; k < 8; k++) {
    var e = new Array(8).fill(0);
    e[k] = 1;
    var l = applyR(applyR(applyR(e, 3, 0, R), 3, 1, R), 3, 0, R), r = applyR(applyR(applyR(e, 3, 1, R), 3, 0, R), 3, 1, R);
    for (var i = 0; i < 8; i++) err = Math.max(err, Math.abs(l[i] - r[i]));
  }
  return err;
}
function unitaryError() {
  var err = 0;
  for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += R[i][k] * RT[k][j]; err = Math.max(err, Math.abs(s - (i === j ? 1 : 0))); }
  return err;
}
/* 思考 (かなの列) → 各文字の熱源の組みひも → 連結 → Jones 多項式と量子回路 */
function think(text) {
  var word = [];
  Array.prototype.forEach.call(String(text), function (ch) { if (ALPHA.indexOf(ch) >= 0) word = word.concat(simulate(ch).braid); });
  word = B.math.reduceWord(word).slice(0, 14);
  return { text: text, word: word, jones: jones(word, 3), circuit: braidCircuit(word, 3) };
}
var KNOTS = [{ name: "自明な結び目 (unknot)", word: [1], n: 2 }, { name: "Hopf 絡み目", word: [1, 1], n: 2 }, { name: "三葉結び目 (trefoil)", word: [1, 1, 1], n: 2 },
             { name: "8 の字結び目 (figure-eight)", word: [1, -2, 1, -2], n: 3 }, { name: "ボロミアン環", word: [1, -2, 1, -2, 1, -2], n: 3 }];
B.topo = { R: R, braidCircuit: braidCircuit, yangBaxterError: yangBaxterError, unitaryError: unitaryError, think: think, knots: KNOTS };

})(typeof globalThis !== "undefined" ? globalThis : this);
