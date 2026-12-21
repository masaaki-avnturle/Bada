/*
 * vision.js — 画像を、形と関係の言葉に直す (図の読み取り)
 *
 * 画素を数えて、決まった規則で形を決める。物の名前を当てる画像認識 (学習したモデル) ではない。
 *   1. 明るさで、地と線に分ける (大津の方法。少ないほうを線とみなす)
 *   2. 周期グラフかどうかを見る: 列ごとの線の高さ y(x) のずらして重ねたときの重なりから周期 T を出し、
 *      消された区間 (線がない・塗りつぶされている) と、周期の規則 y(x+T) = y(x) に合わない区間を探す
 *   3. グラフでなければ、輪郭の中を埋めて、つながった塊ごとに、行と列の幅の並びを、
 *      長方形・楕円・菱形・三角形の型と比べる。上が広く下が細長い塊は「舞台と、それを支える柱」に分ける
 *   4. 形と関係を、主語・修飾・目的語・述語に並べて、文にする
 * 2.25.0 で足した分析 (r.entropy・r.findings):
 *   画像のエントロピー: 明るさ (256 段階)・地と線・行ごとの線の量・列ごとの線の量の、シャノンのエントロピー
 *   舞台と柱: 「柱は、舞台の中心の真下で支える」という規則からのずれを測り、舞台の幅の内側なら「違反だが、見逃す」と書く。見逃したものは、必ず数える
 *   四角形: 測った数 (幅・高さ・対角線・面積) を、2 つずつ、＋−×÷ の全部の組み合わせで計算し、値の散らばりのエントロピーを出す。面積の式でも検算する。九九の表 (1〜9) も同じに測る
 *   周期グラフ: 1 周期ごとに切って、区間ごとのエントロピーを並べる (切ると、区間の並びに模様ができる)。しきい値より小さくて見逃した外れも数える
 * 分かるのは形と位置だけ。なぜ消されたか、何を表す図かは、画像からは分からない。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  var MAX_SIDE = 480;
  function dims(img) { return { w: img.w || img.width, h: img.h || img.height }; }
  function gray(img) {
    if (img.g) return img.g;
    var d = dims(img), n = d.w * d.h, g = new Uint8Array(n), p = img.data;
    for (var i = 0; i < n; i++) { var a = p[4 * i + 3] / 255; g[i] = Math.round((0.299 * p[4 * i] + 0.587 * p[4 * i + 1] + 0.114 * p[4 * i + 2]) * a + 255 * (1 - a)); }
    return g;
  }
  function otsu(g) {
    var hist = new Float64Array(256), n = g.length, i, sum = 0; for (i = 0; i < n; i++) hist[g[i]]++; for (i = 0; i < 256; i++) sum += i * hist[i];
    var wB = 0, sB = 0, best = -1, t = 0;
    for (i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; var wF = n - wB; if (!wF) break; sB += i * hist[i]; var mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; t = i; } }
    return t;
  }
  // → { mask (1 = 線), share (線の割合), contrast (地と線の明るさの差) }
  function binarize(img) {
    var g = gray(img), n = g.length, t = otsu(g), dark = 0, sd = 0, sl = 0, i;
    for (i = 0; i < n; i++) { if (g[i] <= t) { dark++; sd += g[i]; } else sl += g[i]; }
    var m = new Uint8Array(n); if (!dark || dark === n) return { mask: m, share: 0, contrast: 0 };
    var inkDark = dark <= n - dark; for (i = 0; i < n; i++) m[i] = (g[i] <= t) === inkDark ? 1 : 0;
    return { mask: m, share: (inkDark ? dark : n - dark) / n, contrast: sl / (n - dark) - sd / dark };
  }
  function bits(counts) { var n = 0, h = 0, i; for (i = 0; i < counts.length; i++) n += counts[i]; if (!n) return 0; for (i = 0; i < counts.length; i++) if (counts[i]) { var p = counts[i] / n; h -= p * Math.log2(p); } return h; }
  function bitsOf(keys) { var m = {}; keys.forEach(function (k) { m[k] = (m[k] || 0) + 1; }); return bits(Object.keys(m).map(function (k) { return m[k]; })); }
  // 画像のエントロピー (ビット): 明るさ・地と線・行ごとの線の量・列ごとの線の量
  function imageEntropy(g, mask, w, h) {
    var hist = new Float64Array(256), rows = new Float64Array(h), cols = new Float64Array(w), ink = 0, i;
    for (i = 0; i < g.length; i++) { hist[g[i]]++; if (mask[i]) { ink++; rows[(i / w) | 0]++; cols[i % w]++; } }
    return { gray: bits(hist), ink: bits([ink, g.length - ink]), rows: bits(rows), cols: bits(cols), rowsMax: Math.log2(h), colsMax: Math.log2(w) };
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  var OPS = [["＋", function (a, b) { return a + b; }], ["−", function (a, b) { return a - b; }], ["×", function (a, b) { return a * b; }], ["÷", function (a, b) { return b === 0 ? null : a / b; }]], KUKU = null;
  // 九九の表 (1〜9 × 1〜9) を、四則演算のそれぞれで作り、値の種類とエントロピーを測る (÷ は、約分した分数で数える)
  function kuku() {
    if (KUKU) return KUKU;
    KUKU = OPS.map(function (op, k) { var keys = []; for (var a = 1; a <= 9; a++) for (var b = 1; b <= 9; b++) keys.push(k === 3 ? (a / gcd(a, b)) + "/" + (b / gcd(a, b)) : String(op[1](a, b))); var d = {}; keys.forEach(function (x) { d[x] = 1; }); return { op: op[0], cells: 81, distinct: Object.keys(d).length, entropy: bitsOf(keys) }; });
    return KUKU;
  }
  // 測った数を、2 つずつ (順序つき)、四則演算の全部で組み合わせる → { patterns, perOp: [{op, distinct, entropy}], entropy, list }
  function arith(nums) {
    var list = [], per = OPS.map(function (op) { return { op: op[0], keys: [] }; });
    nums.forEach(function (a, i) { nums.forEach(function (b, j) { if (i === j) return; OPS.forEach(function (op, k) { var v = op[1](a.v, b.v); if (v == null) return; var key = String(Number(v.toPrecision(4))); per[k].keys.push(key); list.push({ expr: a.name + " " + op[0] + " " + b.name, value: Number(v.toPrecision(6)), key: key }); }); }); });
    return { patterns: list.length, perOp: per.map(function (p) { var d = {}; p.keys.forEach(function (x) { d[x] = 1; }); return { op: p.op, distinct: Object.keys(d).length, entropy: bitsOf(p.keys) }; }), entropy: bitsOf(list.map(function (x) { return x.key; })), list: list };
  }
  function median(a) { if (!a.length) return 0; var b = Array.prototype.slice.call(a).sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
  function runsOf(flag, n, minLen, gap) {
    var out = [], s = -1, last = -1;
    for (var i = 0; i <= n; i++) { var f = i < n && flag(i); if (f) { if (s < 0) s = i; else if (i - last > gap + 1) { if (last - s + 1 >= minLen) out.push([s, last]); s = i; } last = i; } }
    if (s >= 0 && last - s + 1 >= minLen) out.push([s, last]);
    return out;
  }

  /* 周期グラフ → null か { T, periods, amp, from, to, erased: [{from, to, kind, restorable}], violations: [{from, to}], axes, r } (from・to は画像の x) */
  function graph(mask, w, h) {
    var x0 = w, x1 = -1, y0 = h, y1 = -1, x, y, i;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (mask[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    var W = x1 - x0 + 1, H = y1 - y0 + 1; if (x1 < 0 || W < 48 || H < 8) return null;
    var rowCnt = new Int32Array(H), colCnt = new Int32Array(W);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (mask[(y + y0) * w + x + x0]) { rowCnt[y]++; colCnt[x]++; }
    var rows = [], axisX = false, axisY = false; for (y = 0; y < H; y++) { if (rowCnt[y] >= 0.7 * W) axisX = true; else rows.push(y); }      // 軸 (長いまっすぐな線) の行は、飛ばして見る
    function axisCol(k) { var a = k, b = k; while (a > 0 && colCnt[a - 1] >= 0.7 * H) a--; while (b < W - 1 && colCnt[b + 1] >= 0.7 * H) b++; return b - a + 1 <= Math.max(3, 0.02 * W); }      // 細い縦線だけを軸とみなす (太いものは塗りつぶし)
    var st = new Int8Array(W), yc = new Float64Array(W), len = new Int32Array(W), lens = [];
    for (x = 0; x < W; x++) {
      if (colCnt[x] >= 0.7 * H && axisCol(x)) { st[x] = 3; axisY = true; continue; }
      var nr = 0, a = -1, b = -1, on = false;
      for (i = 0; i < rows.length; i++) { var v = mask[(rows[i] + y0) * w + x + x0]; if (v && !on) { nr++; if (nr === 1) a = i; on = true; } if (v && nr === 1) b = i; if (!v) on = false; }
      if (!nr) st[x] = 0; else if (nr > 1) st[x] = 2; else { st[x] = 1; yc[x] = (rows[a] + rows[b]) / 2; len[x] = b - a + 1; lens.push(len[x]); }
    }
    if (!lens.length) return null;
    var med = median(lens), L = Math.max(4 * med + 4, 8); if (lens.slice().sort(function (p, q) { return p - q; })[lens.length >> 2] > Math.max(6, 0.1 * H)) return null;      // 線の太さ (傾きの小さい列での長さ) が、細いこと
    var n1 = 0, mean = 0, lo = Infinity, hi = -Infinity, first = -1, last = -1;
    for (x = 0; x < W; x++) { if (st[x] === 1 && len[x] > L) st[x] = 2; if (st[x] === 1) { n1++; mean += yc[x]; if (yc[x] < lo) lo = yc[x]; if (yc[x] > hi) hi = yc[x]; if (first < 0) first = x; last = x; } }
    if (n1 < 0.5 * W) return null;
    // 外れた区間に引きずられないよう、平均ではなく中央値で測る: 中心 = 中央値、広がり = 中央値からの隔たりの中央値 (MAD)
    var ys = []; for (x = 0; x < W; x++) if (st[x] === 1) ys.push(yc[x]); mean = median(ys);
    var mad = median(ys.map(function (v) { return Math.abs(v - mean); })), amp = mad * Math.SQRT2; if (amp < 4) return null;
    var yv = new Float64Array(W); for (x = 0; x < W; x++) yv[x] = yc[x] - mean;
    var maxLag = Math.floor(W / 2), r = new Float64Array(maxLag + 2), need = Math.max(12, 0.2 * W), rmax = 0;
    for (var lag = 5; lag <= maxLag; lag++) { var ds = []; for (x = 0; x + lag < W; x++) if (st[x] === 1 && st[x + lag] === 1) ds.push(Math.abs(yv[x] - yv[x + lag])); r[lag] = ds.length >= need ? 1 - median(ds) / mad : 0; }      // ずらして重ねたときの、高さの違いの中央値 (1 = ぴったり重なる)
    var dip = false, T = 0; for (lag = 6; lag < maxLag; lag++) if (r[lag] > rmax) rmax = r[lag];
    if (rmax < 0.6) return null;
    for (lag = 6; lag < maxLag && !T; lag++) { if (r[lag] < 0.3) dip = true; if (dip && r[lag] >= Math.max(0.6, 0.85 * rmax) && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) T = lag; }
    if (!T || (last - first + 1) / T < 2) return null;
    function expect(x) { var vs = []; [-2, -1, 1, 2].forEach(function (k) { var j = x + k * T; if (j >= 0 && j < W && st[j] === 1) vs.push(yv[j]); }); return vs.length ? { v: median(vs), n: vs.length } : null; }
    var viol = new Uint8Array(W); for (x = 0; x < W; x++) if (st[x] === 1) { var e = expect(x); if (e && e.n >= 2 && Math.abs(yv[x] - e.v) > Math.max(3, 0.3 * amp)) viol[x] = 1; }
    var erased = runsOf(function (k) { return k >= first && k <= last && (st[k] === 0 || st[k] === 2); }, W, Math.max(5, Math.round(0.15 * T)), 1).map(function (iv) {
      var blot = 0, rest = 0; for (var k = iv[0]; k <= iv[1]; k++) { if (st[k] === 2) blot++; if (expect(k)) rest++; }
      return { from: iv[0] + x0, to: iv[1] + x0, kind: blot * 2 > iv[1] - iv[0] + 1 ? "塗りつぶし" : "空白", columns: iv[1] - iv[0] + 1, restorable: rest };
    });
    var violations = runsOf(function (k) { return viol[k] === 1; }, W, Math.max(4, Math.round(0.08 * T)), Math.round(0.15 * T)).map(function (iv) { return { from: iv[0] + x0, to: iv[1] + x0, columns: iv[1] - iv[0] + 1 }; });
    // 1 周期ごとに切る: 区間ごとに、線のある列の割合と、高さ (8 段階) のエントロピーを測り、「周 (規則どおり)・外 (規則に合わない)・欠 (一部が無い)・空 (ほとんど無い)」に分ける
    var pattern = [], thr = Math.max(3, 0.3 * amp), overlooked = 0, minV = Math.max(4, Math.round(0.08 * T));
    for (x = 0; x < W; x++) if (st[x] === 1 && !viol[x]) { var ex = expect(x); if (ex && ex.n >= 2 && Math.abs(yv[x] - ex.v) > Math.max(1.5, 0.1 * amp)) overlooked++; }
    for (var s0 = first; s0 <= last; s0 += T) {
      var s1 = Math.min(last, s0 + T - 1), lv = new Float64Array(8), nv = 0, nb = 0; if (s1 - s0 + 1 < T / 2) break;
      for (x = s0; x <= s1; x++) { if (st[x] === 3) continue; if (st[x] === 1) { nv++; if (viol[x]) nb++; lv[Math.max(0, Math.min(7, Math.floor((yv[x] / (amp * 1.2) + 1) * 4)))]++; } }
      var cov = nv / (s1 - s0 + 1);
      pattern.push({ from: s0 + x0, to: s1 + x0, coverage: cov, entropy: bits(lv), cls: cov < 0.2 ? "空" : cov < 0.85 ? "欠" : nb >= minV ? "外" : "周" });
    }
    return { pattern: pattern, patternEntropy: bitsOf(pattern.map(function (p) { return p.cls; })), overlooked: overlooked, T: T, periods: (last - first + 1) / T, amp: amp, rT: r[T], from: first + x0, to: last + x0, erased: erased, violations: violations, axes: { x: axisX, y: axisY }, r: rmax };
  }

  // 輪郭の中を埋める → { mask, hole (埋めた画素に 1) }
  function fillHoles(mask, w, h) {
    var n = w * h, seen = new Uint8Array(n), stack = [], i, x, y;
    function push(p) { if (!mask[p] && !seen[p]) { seen[p] = 1; stack.push(p); } }
    for (x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) { var p = stack.pop(); x = p % w; y = (p - x) / w; if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (y > 0) push(p - w); if (y < h - 1) push(p + w); }
    var out = new Uint8Array(n), hole = new Uint8Array(n); for (i = 0; i < n; i++) { if (mask[i]) out[i] = 1; else if (!seen[i]) { out[i] = 1; hole[i] = 1; } }
    return { mask: out, hole: hole };
  }
  // つながった塊 (8 方向) → { lab, comps: [{id, x0, y0, x1, y1, area, holes}] } (大きい順)
  function components(mask, hole, w, h) {
    var lab = new Int32Array(w * h), comps = [], minA = Math.max(16, Math.round(0.0005 * w * h)), id = 0;
    for (var s = 0; s < w * h; s++) {
      if (!mask[s] || lab[s]) continue; id++; var c = { id: id, x0: w, y0: h, x1: -1, y1: -1, area: 0, holes: 0 }, stack = [s]; lab[s] = id;
      while (stack.length) {
        var p = stack.pop(), x = p % w, y = (p - x) / w; c.area++; if (hole[p]) c.holes++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var nx = x + dx, ny = y + dy; if ((dx || dy) && nx >= 0 && nx < w && ny >= 0 && ny < h) { var q = ny * w + nx; if (mask[q] && !lab[q]) { lab[q] = id; stack.push(q); } } }
      }
      if (c.area >= minA) comps.push(c);
    }
    comps.sort(function (a, b) { return b.area - a.area; });
    return { lab: lab, comps: comps.slice(0, 12), dropped: Math.max(0, comps.length - 12) };
  }
  // 塊の一部 (行 ya〜yb) の、行と列ごとの画素の数
  function part(lab, w, c, ya, yb) {
    var x0 = c.x1, x1 = c.x0, y0 = yb, y1 = ya, x, y, area = 0;
    for (y = ya; y <= yb; y++) for (x = c.x0; x <= c.x1; x++) if (lab[y * w + x] === c.id) { area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!area) return null;
    var W = x1 - x0 + 1, H = y1 - y0 + 1, rows = new Int32Array(H), cols = new Int32Array(W);
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) if (lab[y * w + x] === c.id) { rows[y - y0]++; cols[x - x0]++; }
    return { x0: x0, y0: y0, x1: x1, y1: y1, W: W, H: H, area: area, rows: rows, cols: cols };
  }
  var TPL = { rect: function () { return 1; }, ell: function (t) { return 2 * Math.sqrt(t * (1 - t)); }, dia: function (t) { return 1 - Math.abs(2 * t - 1); }, up: function (t) { return t; }, down: function (t) { return 1 - t; } };
  function err(cnt, full, f) { var s = 0; for (var i = 0; i < cnt.length; i++) s += Math.abs(cnt[i] / full - f((i + 0.5) / cnt.length)); return s / cnt.length; }
  // 行と列の幅の並びを、型と比べる → { shape, name, error, basis }
  function shapeOf(p) {
    var asp = p.H / p.W, fill = p.area / (p.W * p.H);
    if (Math.min(p.W, p.H) <= 3 || fill < 0.2) return { shape: "線", name: asp >= 3 ? "縦の線" : asp <= 1 / 3 ? "横の線" : "斜めの線か曲線", error: null, basis: "外枠に対して、画素が " + Math.round(fill * 100) + "% しかない" };
    var cand = [["長方形", "rect", "rect"], ["楕円", "ell", "ell"], ["菱形", "dia", "dia"], ["三角形", "up", "dia"], ["逆さの三角形", "down", "dia"]].map(function (c) { return { shape: c[0], e: err(p.rows, p.W, TPL[c[1]]) + err(p.cols, p.H, TPL[c[2]]) }; }).sort(function (a, b) { return a.e - b.e; }), best = cand[0];
    if (best.e > 0.24) return { shape: "不定形", name: "決まった型に合わない形", error: best.e, basis: "いちばん近い型 (" + best.shape + ") とのずれが " + Math.round(best.e * 50) + "% ある" };
    var name = best.shape, near = asp > 0.9 && asp < 1.1;
    if (best.shape === "長方形") name = asp >= 3 ? "柱 (縦に細長い長方形)" : asp <= 1 / 3 ? "横に細長い長方形" : near ? "正方形" : "長方形";
    if (best.shape === "楕円") name = near ? "円" : asp < 1 ? "横に長い楕円" : "縦に長い楕円";
    if (best.shape === "菱形") name = "菱形の四角形";
    var why = { "長方形": "どの行も、どの列も、幅が同じ", "楕円": "行の幅が、上下の端で 0、中央で最大の、円弧の並び", "菱形": "行の幅が、上の頂点から中央まで直線で増え、中央から下の頂点まで直線で減る (列も同じ)。角が、上下左右に 4 つある", "三角形": "行の幅が、上の頂点から底まで直線で増える", "逆さの三角形": "行の幅が、上の辺から下の頂点まで直線で減る" }[best.shape];
    return { shape: best.shape, name: name, error: best.e, basis: why + " (型とのずれ " + Math.round(best.e * 50) + "%)" };
  }
  function posOf(b, w, h) { var cx = (b.x0 + b.x1 + 1) / 2 / w, cy = (b.y0 + b.y1 + 1) / 2 / h, v = cy < 1 / 3 ? "上" : cy > 2 / 3 ? "下" : "", u = cx < 1 / 3 ? "左" : cx > 2 / 3 ? "右" : ""; return u + v || "中央"; }
  function obj(p, c, w, h) { var s = shapeOf(p); return { shape: s.shape, name: s.name, basis: s.basis, error: s.error, box: { x: p.x0, y: p.y0, w: p.W, h: p.H }, area: p.area, share: p.area / (w * h), hollow: c.holes > 0.3 * c.area, pos: posOf(p, w, h) }; }

  /* 形の読み取り → { objects, relations: [{subject, predicate, object, pillars}] } */
  function shapes(mask, w, h) {
    var f = fillHoles(mask, w, h), cc = components(f.mask, f.hole, w, h), objects = [], relations = [];
    cc.comps.forEach(function (c) {
      var whole = part(cc.lab, w, c, c.y0, c.y1), maxc = 0, i; for (i = 0; i < whole.H; i++) if (whole.rows[i] > maxc) maxc = whole.rows[i];
      var hp = 0; for (i = whole.H - 1; i >= 0 && whole.rows[i] <= 0.35 * maxc; i--) hp++;
      var ht = whole.H - hp;
      if (ht >= 3 && hp >= 0.8 * ht && hp >= 8) {      // 上が広く、下が細長い: 上のものと、それを支える柱に分ける
        var top = part(cc.lab, w, c, c.y0, c.y0 + ht - 1), leg = part(cc.lab, w, c, c.y0 + ht, c.y1), my = leg.y0 + (leg.H >> 1), n = 0, on = false, wsum = 0, xa = -1, xb = -1;
        for (var x = leg.x0; x <= leg.x1; x++) { var v = cc.lab[my * w + x] === c.id; if (v) { wsum++; if (xa < 0) xa = x; xb = x; } if (v && !on) n++; on = v; }
        if (top && leg.x0 >= top.x0 && leg.x1 <= top.x1) {
          var a = obj(top, c, w, h), pw = wsum / n, long = leg.H >= 3 * pw;
          var b = { shape: "柱", name: (long ? "長い" : "") + "柱", basis: "幅 " + Math.round(pw) + "・高さ " + leg.H + " の縦の棒" + (n > 1 ? " " + n + " 本" : ""), error: null, box: { x: xa, y: leg.y0, w: xb - xa + 1, h: leg.H }, area: leg.area, share: leg.area / (w * h), hollow: false, pos: posOf(leg, w, h), count: n, long: long };
          if (a.shape === "楕円" && top.W >= top.H) { a.stage = true; a.name = "円形の舞台"; a.basis += "。横に長い楕円は、円を斜めから見た形"; }
          objects.push(a, b); relations.push({ subject: objects.length - 1, predicate: "支える", object: objects.length - 2 }); return;      // (規則からのずれは、あとで測る)
        }
      }
      objects.push(obj(whole, c, w, h));
    });
    // 離れて描かれた柱: 縦に細長いものの真上に、それより広いものがある
    objects.forEach(function (b, j) {
      if (relations.some(function (r) { return r.subject === j; }) || !(b.box.h >= 3 * b.box.w) || (b.shape !== "長方形" && b.shape !== "線")) return;
      objects.forEach(function (a, i) {
        var cx = b.box.x + b.box.w / 2, gap = b.box.y - (a.box.y + a.box.h);
        if (i !== j && a.box.w >= 2 * b.box.w && cx >= a.box.x && cx <= a.box.x + a.box.w && gap >= -3 && gap <= 0.15 * b.box.h + 3 && !relations.some(function (r) { return r.subject === j; })) {
          b.shape = "柱"; b.name = "長い柱"; b.count = 1; b.long = true; if (a.shape === "楕円" && a.box.w >= a.box.h) { a.stage = true; a.name = "円形の舞台"; }
          relations.push({ subject: j, predicate: "支える", object: i });
        }
      });
    });
    // 支える規則: 柱 (何本かあれば、その全体) の中心が、上のものの中心の真下にあること。ずれが柱の幅の半分までなら規則どおり、それを超えても、上のものの幅の内側なら「違反だが、見逃す」
    relations.forEach(function (r) {
      var p = objects[r.subject].box, o = objects[r.object].box, off = (p.x + p.w / 2) - (o.x + o.w / 2);
      r.offset = off; r.offsetShare = Math.abs(off) / (o.w / 2); r.verdict = Math.abs(off) <= Math.max(2, p.w / 2) ? "規則どおり" : "見逃す";
    });
    return { objects: objects, relations: relations, dropped: cc.dropped };
  }

  /* 文にする: 主語・修飾・目的語・述語を分けて持つ */
  function sentence(parts) {
    var t = (parts.adverb ? parts.adverb + "、" : "") + (parts.smod ? parts.smod : "") + parts.subject + "が、" + (parts.object ? (parts.pmod ? parts.pmod + "、" : "") + (parts.omod || "") + parts.object + "を" : (parts.pmod ? parts.pmod + "、" : "")) + parts.predicate + "。";
    return { text: t, parts: parts };
  }
  function analyze(img) {
    var d = dims(img), w = d.w, h = d.h, out = { ok: false, kind: "empty", w: w, h: h, objects: [], relations: [], graph: null, sentences: [], words: [], note: "", entropy: null, findings: [] };
    if (!(w > 0 && h > 0) || w * h > 4e6) { out.note = "画像の大きさを読めません。"; return out; }
    var b = binarize(img); out.ink = b.share; out.entropy = imageEntropy(gray(img), b.mask, w, h);
    var E = out.entropy, f2 = function (v) { return v.toFixed(2); };
    out.findings.push("画像のエントロピー: 明るさ " + f2(E.gray) + " ビット (256 段階。最大 8)・地と線 " + f2(E.ink) + " ビット (最大 1)・行ごとの線の量 " + f2(E.rows) + " ビット (最大 " + f2(E.rowsMax) + ")・列ごとの線の量 " + f2(E.cols) + " ビット (最大 " + f2(E.colsMax) + ")");
    if (!b.share || b.contrast < 24) { out.note = "何も描かれていません (地と線の明るさの差がありません)。"; return out; }
    if (b.share > 0.45) { out.kind = "photo"; out.note = "図として読めません。線と地に分けられない画像です (写真や、濃淡の多い絵)。この部品が読めるのは、単純な図形と、線で描いたグラフだけです。"; return out; }
    var g = graph(b.mask, w, h);
    if (g) {
      out.ok = true; out.kind = "graph"; out.graph = g; out.words = ["周期", "グラフ", "波", "関数"];
      var basis = "列ごとの線の高さ y(x) を、" + g.T + " 画素ずらして重ねると、いちばんよく重なる (重なりの度合い " + g.rT.toFixed(2) + "。1 がぴったり)";
      out.sentences.push(sentence({ subject: "グラフ", smod: "周期 " + g.T + " 画素の", predicate: "描かれている", pmod: (g.periods).toFixed(1) + " 周期ぶん", basis: basis, rule: "周期の規則: y(x + T) = y(x)" }));
      g.erased.forEach(function (e) { out.sentences.push(sentence({ subject: "一部", smod: "周期グラフの", predicate: "消されている", pmod: e.kind === "塗りつぶし" ? "塗りつぶされて" : "線がなくなって", basis: "x = " + e.from + "〜" + e.to + " の " + e.columns + " 列 (" + (e.columns / g.T).toFixed(1) + " 周期ぶん) に、" + (e.kind === "塗りつぶし" ? "1 本の線として読めない画素がある" : "線の画素がない"), rule: "消された " + e.columns + " 列のうち " + e.restorable + " 列は、周期の規則から描き直せる (1 周期離れた列に線が残っている)" })); });
      g.violations.forEach(function (v) { out.sentences.push(sentence({ subject: "一部", smod: "周期グラフの", predicate: "違反している", pmod: "周期の規則に", basis: "x = " + v.from + "〜" + v.to + " の " + v.columns + " 列で、線の高さが、1〜2 周期離れた列の高さと、振幅の 30% を超えて違う", rule: "周期の規則: y(x + T) = y(x)" })); });
      if (!g.violations.length) out.sentences.push(sentence({ subject: "部分", smod: g.erased.length ? "残っている" : "すべての", predicate: "合っている", pmod: "周期の規則に", basis: "線のある列を、1〜2 周期離れた列と比べて、振幅の 30% を超える違いがない", rule: "周期の規則: y(x + T) = y(x)" }));
      out.words.push("エントロピー");
      out.findings.push("周期グラフを 1 周期ごとに切ったときの、エントロピーの模様: " + g.pattern.map(function (p) { return p.cls; }).join(" ") + "   (区間ごとの高さのエントロピー: " + g.pattern.map(function (p) { return p.entropy.toFixed(2); }).join("・") + " ビット。周 = 規則どおり、外 = 規則に合わない、欠 = 一部が無い、空 = ほとんど無い)",
        "  区間の並びのエントロピー: " + g.patternEntropy.toFixed(2) + " ビット" + (g.patternEntropy > 0 ? " (切られていない周期グラフなら、どの区間も同じなので 0。切ったことで、模様ができている)" : " (どの区間も同じ。模様は無い)"),
        "  見逃したもの: しきい値 (振幅の 30%) より小さいが、振幅の 10% を超えて規則から外れている列が " + g.overlooked + " 列" + (g.overlooked ? " (違反とは数えなかったが、ここに書く)" : ""));
      if (g.erased.length) { out.words.push("消去", "規則"); out.note = "消された理由 (だれが、どの規則に違反したとして消したか) は、画像からは分かりません。分かるのは、消された場所と、残りが周期の規則に合うかどうかだけです。"; }
      if (g.violations.length) out.words.push("違反", "規則");
      return out;
    }
    var s = shapes(b.mask, w, h); out.objects = s.objects; out.relations = s.relations;
    if (!s.objects.length) { out.note = "形として読める大きさの塊がありません。"; return out; }
    out.ok = true; out.kind = "shapes";
    var used = {};
    s.relations.forEach(function (r) {
      var p = s.objects[r.subject], o = s.objects[r.object]; used[r.subject] = used[r.object] = true;
      out.sentences.push(sentence({ subject: "柱", smod: (p.long ? "長い" : "") + "", count: p.count, predicate: "支えている", pmod: "下から", object: o.stage ? "舞台" : o.shape, omod: o.stage ? "円形の" : "", basis: "上: " + o.basis + " (幅 " + o.box.w + "・高さ " + o.box.h + ")。下: " + p.basis + "。柱は、上のものの幅の内側にある", rule: "上にある広いものと、その真下の細長いものは、「支える」の関係にする" }));
      out.sentences[out.sentences.length - 1].text = (p.long ? "長い" : "") + "柱 " + p.count + " 本が、下から、" + (o.stage ? "円形の舞台" : o.name) + "を支えている。";
      out.words.push(o.stage ? "舞台" : o.shape, "円", "柱", "支柱");
      out.findings.push("支える規則 (柱は、上のものの中心の真下にある): 柱の中心は、" + (o.stage ? "舞台" : "上のもの") + "の中心から " + Math.abs(Math.round(r.offset)) + " 画素 (" + (o.stage ? "舞台" : "上のもの") + "の半分の幅の " + Math.round(r.offsetShare * 100) + "%) " + (r.offset > 0 ? "右に" : r.offset < 0 ? "左に" : "") + "ずれている → " + (r.verdict === "規則どおり" ? "規則どおり (ずれは、柱の幅の半分まで)" : "規則違反だが、見逃す (柱は、まだ" + (o.stage ? "舞台" : "上のもの") + "の幅の内側にある。見逃したことは、ここに書いておく)"));
    });
    s.objects.forEach(function (o, i) {
      if (used[i]) return;
      var noun = o.shape === "菱形" ? "四角形" : o.name, mod = o.shape === "菱形" ? "菱形の" : "";
      out.sentences.push(sentence({ adverb: o.pos + "に", subject: noun, smod: (o.hollow ? "輪郭だけの、" : "") + mod, predicate: "ある", pmod: "1 つ", basis: o.basis + " (幅 " + o.box.w + "・高さ " + o.box.h + "・画像の " + (o.share * 100).toFixed(1) + "%)", rule: "行と列の幅の並びが、いちばん近い型の名前で呼ぶ" }));
      out.sentences[out.sentences.length - 1].text = o.pos + "に、" + (o.hollow ? "輪郭だけの、" : "") + mod + noun + "が 1 つある。";
      out.words.push(o.shape); if (o.shape === "菱形") out.words.push("四角形", "ひし形"); if (o.shape === "楕円") out.words.push("円");
      var area = { "菱形": ["幅 × 高さ ÷ 2", o.box.w * o.box.h / 2], "長方形": ["幅 × 高さ", o.box.w * o.box.h], "三角形": ["幅 × 高さ ÷ 2", o.box.w * o.box.h / 2], "逆さの三角形": ["幅 × 高さ ÷ 2", o.box.w * o.box.h / 2], "楕円": ["π × 幅 × 高さ ÷ 4", Math.PI * o.box.w * o.box.h / 4] }[o.shape];
      if (area) {
        var ar = arith([{ name: "幅", v: o.box.w }, { name: "高さ", v: o.box.h }, { name: "対角線", v: Math.round(Math.sqrt(o.box.w * o.box.w + o.box.h * o.box.h)) }, { name: "面積", v: o.area }]); o.arith = { patterns: ar.patterns, perOp: ar.perOp, entropy: ar.entropy }; o.areaCheck = { formula: area[0], value: area[1], measured: o.area, diff: Math.abs(area[1] - o.area) / o.area };
        out.findings.push(noun + "の、四則演算の全部の組み合わせ: 測った数 4 つ (幅 " + o.box.w + "・高さ " + o.box.h + "・対角線 " + Math.round(Math.sqrt(o.box.w * o.box.w + o.box.h * o.box.h)) + "・面積 " + o.area + " 画素) を、2 つずつ、＋−×÷ で " + ar.patterns + " 通り計算した。値の散らばりのエントロピー: " + ar.perOp.map(function (p) { return p.op + " " + p.entropy.toFixed(2); }).join("・") + " ビット (全体 " + ar.entropy.toFixed(2) + " ビット)",
          "  面積の検算: " + area[0] + " = " + Math.round(area[1]) + " 画素。数えた面積 " + o.area + " 画素との差は " + (o.areaCheck.diff * 100).toFixed(1) + "% (" + (o.areaCheck.diff < 0.05 ? o.shape + "の面積の式に合う" : "式に合わない") + ")");
      }
    });
    if (out.findings.length > 1) { var kk = kuku(); out.findings.push("  九九の表 (1〜9 どうしの 81 マス) の、値の種類とエントロピー: " + kk.map(function (k) { return k.op + " " + k.distinct + " 種類・" + k.entropy.toFixed(2) + " ビット"; }).join("、") + " (最大 " + Math.log2(81).toFixed(2) + " ビット)"); }
    out.words.push("エントロピー"); out.words = out.words.filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (s.dropped) out.note = "小さい塊 " + s.dropped + " 個は、省きました。";
    return out;
  }
  function text(r) {
    if (!r.ok) return r.note;
    var L = [r.kind === "graph" ? "読み取り: 周期グラフ (" + r.w + "×" + r.h + " 画素・周期 " + r.graph.T + " 画素・振幅およそ " + r.graph.amp.toFixed(1) + " 画素・" + r.graph.periods.toFixed(1) + " 周期" + (r.graph.axes.x || r.graph.axes.y ? "・軸あり" : "") + ")" : "読み取り: 図形 " + r.objects.length + " 個 (" + r.w + "×" + r.h + " 画素)"];
    r.sentences.forEach(function (s, i) {
      var p = s.parts; L.push("", (i + 1) + ". " + s.text);
      L.push("   言葉の仕組み: 主語「" + p.subject + "」" + (p.smod ? " ← 修飾「" + p.smod.replace(/、$/, "") + "」" : "") + (p.count ? " ← 数「" + p.count + " 本」" : "") + (p.object ? "／目的語「" + p.object + "」" + (p.omod ? " ← 修飾「" + p.omod + "」" : "") : "") + "／述語「" + p.predicate + "」" + (p.pmod ? " ← 修飾「" + p.pmod + "」" : "") + (p.adverb ? " ← 場所「" + p.adverb + "」" : ""));
      L.push("   画像の根拠: " + p.basis); L.push("   当てはめた規則: " + p.rule);
    });
    if (r.findings && r.findings.length) L = L.concat(["", "分析 (エントロピー・規則からのずれ・四則演算):"], r.findings.map(function (f) { return (f.charAt(0) === " " ? "  " : "  ● ") + f.replace(/^ +/, ""); }));
    if (r.note) L.push("", "(" + r.note + ")");
    return L.join("\n");
  }

  /* 見本の絵 (画素を直接置く。地は白、線は黒) */
  function canvas(w, h) { var g = new Uint8Array(w * h); g.fill(255); return { w: w, h: h, g: g }; }
  function rect(c, x0, y0, x1, y1, v) { for (var y = Math.max(0, y0); y <= Math.min(c.h - 1, y1); y++) for (var x = Math.max(0, x0); x <= Math.min(c.w - 1, x1); x++) c.g[y * c.w + x] = v || 0; }
  function ellipse(c, cx, cy, rx, ry, outline) { for (var y = 0; y < c.h; y++) for (var x = 0; x < c.w; x++) { var d = (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry); if (d <= 1 && (!outline || ((x - cx) * (x - cx) / ((rx - outline) * (rx - outline)) + (y - cy) * (y - cy) / ((ry - outline) * (ry - outline))) > 1)) c.g[y * c.w + x] = 0; } }
  function diamond(c, cx, cy, rx, ry, outline) { for (var y = 0; y < c.h; y++) for (var x = 0; x < c.w; x++) { var d = Math.abs(x - cx) / rx + Math.abs(y - cy) / ry; if (d <= 1 && (!outline || d > 1 - outline / Math.min(rx, ry))) c.g[y * c.w + x] = 0; } }
  function curve(c, f, x0, x1, skip) { for (var x = x0; x < x1; x++) { if (skip && skip(x)) continue; var a = Math.round(f(x)), b = skip && skip(x + 1) ? a : Math.round(f(x + 1)); rect(c, x, Math.min(a, b) - 1, x, Math.max(a, b) + 1); } }
  var SAMPLES = {
    "舞台": { title: "円形の舞台が、下の長い柱で支えられている絵", draw: function (c) { ellipse(c, 160, 50, 110, 26); rect(c, 152, 50, 168, 225); } },
    "ずれた舞台": { title: "円形の舞台を、中心からずれた柱が支えている絵", draw: function (c) { ellipse(c, 160, 50, 110, 26); rect(c, 215, 50, 231, 225); } },
    "菱形": { title: "菱形の四角形の絵", draw: function (c) { diamond(c, 160, 120, 70, 100); } },
    "菱形の輪郭": { title: "菱形の四角形の絵 (輪郭だけ)", draw: function (c) { diamond(c, 160, 120, 70, 100, 5); } },
    "周期": { title: "周期グラフの絵 (軸つき)", draw: function (c) { wave(c); } },
    "消去": { title: "周期グラフの一部が、消されている絵", draw: function (c) { wave(c, function (x) { return x >= 150 && x <= 215; }); } },
    "塗りつぶし": { title: "周期グラフの一部が、塗りつぶされている絵", draw: function (c) { wave(c); rect(c, 150, 40, 215, 200); } },
    "違反": { title: "周期グラフの一部が、周期の規則に合っていない絵", draw: function (c) { wave(c, null, function (x) { return x >= 150 && x <= 200 ? 45 : null; }); } }
  };
  function wave(c, skip, alt) { rect(c, 20, 120, 300, 120); rect(c, 20, 20, 20, 220); curve(c, function (x) { var a = alt && alt(x); return a != null ? a : 120 - 60 * Math.sin(2 * Math.PI * (x - 20) / 56); }, 21, 300, skip); }
  function sample(name) { var s = SAMPLES[name]; if (!s) return null; var c = canvas(320, 240); s.draw(c); c.title = s.title; return c; }

  var api = { kuku: kuku, arith: arith, imageEntropy: imageEntropy, MAX_SIDE: MAX_SIDE, analyze: analyze, text: text, sample: sample, samples: function () { return Object.keys(SAMPLES); }, binarize: binarize, graph: graph, shapes: shapes, canvas: canvas, draw: { rect: rect, ellipse: ellipse, diamond: diamond, curve: curve } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikVision = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
