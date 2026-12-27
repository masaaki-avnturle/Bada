/* BadaMostik — Bada::NN (bada_ruby/lib/bada/nn) を、同じ手順で書き直したもの
 *
 * 原本は、純 Ruby で書いた、小さなニューラル言語モデル (Bengio 型: 語の埋め込み → 全結合 → tanh → 全結合 → softmax) と、
 * その学習 (誤差逆伝播・Adam / SGD)、語の選び方 (貪欲・温度・top-k・エントロピー目標・「未知エンジン」)、応答の流れ (測る → 検索 → 生成 → 情報生成 → 訂正 → 記録)。
 * ここでは、層・最適化・語彙・学習・語の選び方・生成・応答・保存と読み込み (model.json は、原本と同じ形) を、原本と同じ順番の計算で行う。
 *
 * 原本と同じにしてあること: 乱数 (メルセンヌ・ツイスター)・重みの初め方・学習の順番 (shuffle)・語彙の並び (Ruby の sort_by の、同点の並べ方まで)・和の取り方 (Array#sum の補正つきの和)。
 * 同じにできないこと: exp・log・tanh・累乗の、最後の 1 ビット。JavaScript と Ruby (C のライブラリ) で、入力のおよそ 1 割で違う。学習を重ねると、重みの小さな桁がずれる。
 * これは、大きな言語モデルではない。数百〜数千語の文章を、直前の 2 語から次の語を当てるように覚えるだけの、小さな網。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  function req(g, p) { return global[g] || (typeof require === "function" ? require(p) : null); }
  var Y = req("BadaMostikYamaguchi", "./yamaguchi.js");

  /* ── Ruby の sort_by (キーが全部、整数か小数のとき): 16 個以下は挿入ソート、それより多いと、3 点の中央値のクイックソート (深くなりすぎたらヒープソート)。同点の並びは、これで決まる ── */
  function sortBy(arr, key) {
    var a = arr.map(function (x, i) { return { v: key(x, i), x: x }; }), n = a.length;
    function less(p, q) { return p < q; }
    function insertion(b, e) {
      if (e - b < 2) return;
      for (var index = b + 1; index < e; index++) {
        var tmp = a[index], j = index, k = index;
        if (less(tmp.v, a[b].v)) { while (b < j) { a[j] = a[--k]; j = k; } }
        else { while (less(tmp.v, a[--k].v)) { a[j] = a[k]; j = k; } }
        a[j] = tmp;
      }
    }
    function heapDown(b, offset, len) {
      var c, tmp = a[b + offset];
      while ((c = (offset << 1) + 1) <= len) { if (c < len && less(a[b + c].v, a[b + c + 1].v)) c++; if (!less(tmp.v, a[b + c].v)) break; a[b + offset] = a[b + c]; offset = c; }
      a[b + offset] = tmp;
    }
    function heapsort(b, e) { var m = e - b, o, t; if (m < 2) return; for (o = m >> 1; o > 0;) heapDown(b, --o, m - 1); for (o = m - 1; o > 0;) { t = a[b]; a[b] = a[b + o]; a[b + o] = t; heapDown(b, 0, --o); } }
    function quick(b, e, d) {
      if (e - b <= 16) { insertion(b, e); return; }
      if (d === 0) { heapsort(b, e); return; }
      var p = a[b].v, q = a[b + ((e - b) >> 1)].v, r = a[e - 1].v, x = less(p, q) ? (less(q, r) ? q : less(r, p) ? p : r) : (less(r, q) ? q : less(p, r) ? p : r), i = b, j = e - 1, t;
      do { while (less(a[i].v, x)) i++; while (less(x, a[j].v)) j--; if (i <= j) { t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; } } while (i <= j);
      j++;
      if (e - j > 1) quick(j, e, d - 1);
      if (i - b > 1) quick(b, i, d - 1);
    }
    var sorted = true; for (var s = 1; s < n; s++) if (a[s - 1].v > a[s].v) { sorted = false; break; }
    if (!sorted) quick(0, n, (31 - Math.clz32(n)) << 1);
    return a.map(function (p) { return p.x; });
  }
  // Ruby の Array#sum (小数): 補正つきの和 (Kahan–Babuska)
  function ksum(a) { var f = 0, c = 0; for (var i = 0; i < a.length; i++) { var x = a[i], t = f + x; if (Math.abs(f) >= Math.abs(x)) c += (f - t) + x; else c += (x - t) + f; f = t; } return f + c; }
  /* Ruby の format("%.Nf") と同じ丸め方。Ruby (missing/dtoa.c) は、15 桁までなら小数の計算で桁を出し、残りが 0.5 から誤差の幅の中にあるときは「ちょうど半分」とみなして、偶数の側へ丸める。
   * そのため、2.675 → "2.68"、8.345 → "8.34" のように、正確な値で丸めた結果と違うことがある。それ以外は、正確な値で丸める (ちょうど半分は、偶数へ) */
  var TENS = [1, 1e1, 1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12, 1e13, 1e14, 1e15, 1e16, 1e17, 1e18, 1e19, 1e20, 1e21, 1e22], BIGTENS = [1e16, 1e32, 1e64, 1e128, 1e256], FBUF = new DataView(new ArrayBuffer(8));
  function fxExact(v, d) { var s = v.toFixed(d), full = Math.abs(v).toFixed(Math.min(100, d + 70)), tail = full.slice(full.indexOf(".") + 1 + d); if (/^50*$/.test(tail)) { var last = Number(s.charAt(s.length - 1)); if (last % 2 === 1) s = s.slice(0, -1) + (last - 1); } return s; }
  function fx(v, nd) {
    if (v !== v) return "NaN"; if (v === Infinity) return "Inf"; if (v === -Infinity) return "-Inf";
    var neg = v < 0 || Object.is(v, -0), a = Math.abs(v), zero = (neg ? "-" : "") + "0" + (nd > 0 ? "." + "0".repeat(nd) : "");
    if (a === 0) return zero; if (a >= 1e21) return String(v);
    FBUF.setFloat64(0, a); var hi = FBUF.getUint32(0), be = (hi >>> 20) & 0x7ff; if (be === 0) return fxExact(v, nd);
    FBUF.setUint32(0, (hi & 0xfffff) | 0x3ff00000); var d2 = FBUF.getFloat64(0), bi = be - 1023, ds = (d2 - 1.5) * 0.289529654602168 + 0.1760912590558 + bi * 0.301029995663981, k = Math.trunc(ds), kCheck = true;
    if (ds < 0 && ds !== k) k--;
    if (k >= 0 && k <= 22) { if (a < TENS[k]) k--; kCheck = false; }
    var ilim = nd + k + 1, ilim1 = ilim - 1; if (ilim < 0 || ilim > 15) return fxExact(v, nd);
    var d = a, ieps = 2, i = 0, j;
    if (k > 0) { var t = TENS[k & 15]; for (j = k >> 4; j; j >>= 1, i++) if (j & 1) { ieps++; t *= BIGTENS[i]; } d /= t; }
    else if (k < 0) { var j1 = -k; d *= TENS[j1 & 15]; for (j = j1 >> 4; j; j >>= 1, i++) if (j & 1) { ieps++; d *= BIGTENS[i]; } }
    if (kCheck && d < 1 && ilim > 0) { if (ilim1 <= 0) return fxExact(v, nd); ilim = ilim1; k--; d *= 10; ieps++; }
    var eps = (ieps * d + 7) / 4503599627370496, digits = [], up = false;
    if (ilim === 0) { d -= 5; if (d > eps) { digits = [1]; k++; } else if (d < -eps) return zero; else return fxExact(v, nd); }
    else {
      eps *= TENS[ilim - 1];
      for (i = 1; ; i++, d *= 10) { var L = Math.trunc(d); d -= L; if (d === 0) ilim = i; digits.push(L); if (i === ilim) { if (d > 0.5 + eps) up = true; else if (d < 0.5 - eps) up = false; else up = (digits[digits.length - 1] & 1) === 1; break; } }
      if (up) { var q = digits.length - 1; while (q >= 0 && digits[q] === 9) q--; if (q < 0) { k++; digits = [1]; } else { digits[q]++; digits.length = q + 1; } }
    }
    // digits の先頭が 10^k の桁
    var str = digits.join(""), intPart, frac;
    if (k >= 0) { while (str.length < k + 1) str += "0"; intPart = str.slice(0, k + 1); frac = str.slice(k + 1); } else { intPart = "0"; frac = "0".repeat(-k - 1) + str; }
    while (frac.length < nd) frac += "0";
    return (neg ? "-" : "") + intPart + (nd > 0 ? "." + frac.slice(0, nd) : "");
  }
  function strip(s) { return String(s).replace(/^[\0 \t\n\v\f\r]+|[\0 \t\n\v\f\r]+$/g, ""); }

  /* ── Linalg ── */
  function matvec(w, x) { var out = new Array(w.length); for (var o = 0; o < w.length; o++) { var row = w[o], s = 0, n = row.length; for (var i = 0; i < n; i++) s += row[i] * x[i]; out[o] = s; } return out; }
  function matvecT(w, g) { var inn = w[0].length, out = new Array(inn).fill(0); for (var o = 0; o < w.length; o++) { var row = w[o], go = g[o]; for (var j = 0; j < inn; j++) out[j] += row[j] * go; } return out; }
  function zerosLike(m) { return Array.isArray(m[0]) ? m.map(function (r) { return new Array(r.length).fill(0); }) : new Array(m.length).fill(0); }
  function randnMatrix(rows, cols, rng) { var limit = Math.sqrt(6.0 / (rows + cols)), m = []; for (var i = 0; i < rows; i++) { var r = []; for (var j = 0; j < cols; j++) r.push((rng.rand() * 2 - 1) * limit); m.push(r); } return m; }
  function softmax(logits) { var m = -Infinity, i; for (i = 0; i < logits.length; i++) if (logits[i] > m) m = logits[i]; var exps = new Array(logits.length); for (i = 0; i < logits.length; i++) exps[i] = Math.exp(logits[i] - m); var sum = ksum(exps); for (i = 0; i < exps.length; i++) exps[i] = exps[i] / sum; return exps; }

  /* ── 層 ── */
  function Param(data) { this.data = data; this.grad = zerosLike(data); }
  Param.prototype.zeroGrad = function () { var g = this.grad; if (Array.isArray(g[0])) for (var i = 0; i < g.length; i++) g[i].fill(0); else g.fill(0); };
  function EmbeddingConcat(vocab, dim, context, rng) { this.kind = "EmbeddingConcat"; this.dim = dim; this.context = context; this.embedding = new Param(randnMatrix(vocab, dim, rng)); }
  EmbeddingConcat.prototype.forward = function (ids) { this.ids = ids; var out = new Array(this.context * this.dim), dim = this.dim; for (var c = 0; c < ids.length; c++) { var row = this.embedding.data[ids[c]], base = c * dim; for (var d = 0; d < dim; d++) out[base + d] = row[d]; } return out; };
  EmbeddingConcat.prototype.backward = function (go) { var dim = this.dim; for (var c = 0; c < this.ids.length; c++) { var g = this.embedding.grad[this.ids[c]], base = c * dim; for (var d = 0; d < dim; d++) g[d] += go[base + d]; } return null; };
  EmbeddingConcat.prototype.params = function () { return [this.embedding]; };
  function Linear(inDim, outDim, rng) { this.kind = "Linear"; this.w = new Param(randnMatrix(outDim, inDim, rng)); this.b = new Param(new Array(outDim).fill(0)); }
  Linear.prototype.forward = function (x) { this.x = x; var y = matvec(this.w.data, x), b = this.b.data; for (var i = 0; i < y.length; i++) y[i] += b[i]; return y; };
  Linear.prototype.backward = function (go) { var wg = this.w.grad, x = this.x, bg = this.b.grad; for (var o = 0; o < go.length; o++) { var goo = go[o], wgo = wg[o]; for (var j = 0; j < x.length; j++) wgo[j] += goo * x[j]; } for (var i = 0; i < go.length; i++) bg[i] += go[i]; return matvecT(this.w.data, go); };
  Linear.prototype.params = function () { return [this.w, this.b]; };
  function Tanh() { this.kind = "Tanh"; }
  Tanh.prototype.forward = function (x) { var out = new Array(x.length); for (var i = 0; i < x.length; i++) out[i] = Math.tanh(x[i]); this.out = out; return out; };
  Tanh.prototype.backward = function (go) { var out = this.out, g = new Array(out.length); for (var i = 0; i < out.length; i++) g[i] = go[i] * (1.0 - out[i] * out[i]); return g; };
  Tanh.prototype.params = function () { return []; };
  function ReLU() { this.kind = "ReLU"; }
  ReLU.prototype.forward = function (x) { this.x = x; return x.map(function (v) { return v > 0 ? v : 0; }); };
  ReLU.prototype.backward = function (go) { return this.x.map(function (v, i) { return v > 0 ? go[i] : 0; }); };
  ReLU.prototype.params = function () { return []; };
  function buildLayer(kind, spec, rng) {
    if (kind === "embedding") return new EmbeddingConcat(spec.vocab, spec.dim, spec.context, rng);
    if (kind === "linear" || kind === "dense") return new Linear(spec.in, spec.out, rng);
    if (kind === "tanh") return new Tanh(); if (kind === "relu") return new ReLU();
    throw new Error("unknown layer kind: " + kind);
  }
  function Sequential(layers, meta) { this.layers = layers || []; this.meta = meta || {}; }
  Sequential.prototype.forward = function (input) { var acc = input; for (var i = 0; i < this.layers.length; i++) acc = this.layers[i].forward(acc); return acc; };
  Sequential.prototype.backward = function (grad) { for (var i = this.layers.length - 1; i >= 0; i--) { grad = this.layers[i].backward(grad); if (grad == null) break; } return grad; };
  Sequential.prototype.params = function () { var ps = []; this.layers.forEach(function (l) { ps = ps.concat(l.params()); }); return ps; };
  Sequential.prototype.zeroGrad = function () { this.params().forEach(function (p) { p.zeroGrad(); }); };
  // 原本と同じく、重みは写しではなく、いまの配列そのものを渡す
  Sequential.prototype.toMemento = function () { return { meta: this.meta, weights: this.params().map(function (p) { return p.data; }) }; };
  Sequential.prototype.loadMemento = function (m) { var ps = this.params(); if (!m || !Array.isArray(m.weights) || m.weights.length !== ps.length) throw new Error("モデルの形が合いません (重みの組が " + ps.length + " 個要ります)"); m.weights.forEach(function (w, i) { var d = ps[i].data, two = Array.isArray(d[0]); if (!Array.isArray(w) || w.length !== d.length || (two && (!Array.isArray(w[0]) || w[0].length !== d[0].length))) throw new Error("モデルの形が合いません (" + (i + 1) + " 番目の重みの大きさ)"); ps[i].data = w; ps[i].grad = zerosLike(w); }); return this; };
  function CrossEntropySoftmax() {}
  CrossEntropySoftmax.prototype.forward = function (logits, target) { this.probs = softmax(logits); this.target = target; var p = this.probs[target]; return -Math.log(p < 1e-12 ? 1e-12 : p); };
  CrossEntropySoftmax.prototype.backward = function () { var g = this.probs.slice(); g[this.target] -= 1.0; return g; };
  /* 既定の形: 埋め込み → 全結合 (hidden) → tanh → 全結合 (語彙) */
  function mlpLm(o) {
    var vocab = o.vocab, dim = o.dim == null ? 16 : o.dim, context = o.context == null ? 2 : o.context, hidden = o.hidden == null ? 32 : o.hidden, rng = new Y.Random(o.seed == null ? 42 : o.seed);
    var layers = [buildLayer("embedding", { vocab: vocab, dim: dim, context: context }, rng), buildLayer("dense", { in: dim * context, out: hidden }, rng), buildLayer(o.activation || "tanh", {}, rng), buildLayer("dense", { in: hidden, out: vocab }, rng)];
    return new Sequential(layers, { vocab: vocab, dim: dim, context: context, hidden: hidden });
  }

  /* ── 最適化 ── */
  function SGD(o) { o = o || {}; this.lr = o.lr == null ? 0.1 : o.lr; this.momentum = o.momentum == null ? 0 : o.momentum; this.clip = o.clip == null ? 5.0 : o.clip; this.vel = new Map(); }
  SGD.prototype.step = function (params) {
    var self = this, lr = this.lr, mo = this.momentum, cl = this.clip;
    function one(d, g, v) { for (var j = 0; j < d.length; j++) { var x = g[j]; x = x > cl ? cl : x < -cl ? -cl : x; v[j] = mo * v[j] - lr * x; d[j] += v[j]; } }
    params.forEach(function (p) { var v = self.vel.get(p); if (!v) { v = zerosLike(p.grad); self.vel.set(p, v); } if (Array.isArray(p.data[0])) for (var i = 0; i < p.data.length; i++) one(p.data[i], p.grad[i], v[i]); else one(p.data, p.grad, v); });
  };
  function Adam(o) { o = o || {}; this.lr = o.lr == null ? 0.01 : o.lr; this.b1 = o.b1 == null ? 0.9 : o.b1; this.b2 = o.b2 == null ? 0.999 : o.b2; this.eps = o.eps == null ? 1e-8 : o.eps; this.m = new Map(); this.v = new Map(); this.t = 0; }
  Adam.prototype.step = function (params) {
    this.t += 1; var self = this, b1 = this.b1, b2 = this.b2, lr = this.lr, eps = this.eps, bc1 = 1 - Math.pow(b1, this.t), bc2 = 1 - Math.pow(b2, this.t);
    function one(d, g, m, v) { for (var j = 0; j < d.length; j++) { var x = g[j]; m[j] = b1 * m[j] + (1 - b1) * x; v[j] = b2 * v[j] + (1 - b2) * x * x; d[j] += -lr * (m[j] / bc1) / (Math.sqrt(v[j] / bc2) + eps); } }
    params.forEach(function (p) {
      var m = self.m.get(p), v = self.v.get(p); if (!m) { m = zerosLike(p.grad); self.m.set(p, m); } if (!v) { v = zerosLike(p.grad); self.v.set(p, v); }
      if (Array.isArray(p.data[0])) for (var i = 0; i < p.data.length; i++) one(p.data[i], p.grad[i], m[i], v[i]); else one(p.data, p.grad, m, v);
    });
  };

  /* ── 語彙と、学習の見本 ── */
  function Vocab(tokens, maxSize) {
    var freq = new Map(); tokens.forEach(function (t) { freq.set(t, (freq.get(t) || 0) + 1); });
    var top = sortBy(Array.from(freq.entries()), function (e) { return -e[1]; }).slice(0, maxSize == null ? 300 : maxSize).map(function (e) { return e[0]; });
    this.idToToken = ["<bos>", "<unk>"].concat(top); this.index();
  }
  Vocab.prototype.index = function () { var m = new Map(); this.idToToken.forEach(function (t, i) { m.set(t, i); }); this.tokenToId = m; };
  Vocab.prototype.size = function () { return this.idToToken.length; };
  Vocab.prototype.id = function (t) { var i = this.tokenToId.get(t); return i == null ? this.tokenToId.get("<unk>") : i; };
  Vocab.prototype.token = function (i) { var t = this.idToToken[i]; return t == null ? "<unk>" : t; };
  Vocab.prototype.bosId = function () { return this.tokenToId.get("<bos>"); };
  Vocab.prototype.encode = function (tokens) { var self = this; return tokens.map(function (t) { return self.id(t); }); };
  Vocab.fromList = function (list) { if (!Array.isArray(list) || list.indexOf("<bos>") < 0 || list.indexOf("<unk>") < 0) throw new Error("語彙の形が合いません (<bos> と <unk> が要ります)"); var v = Object.create(Vocab.prototype); v.idToToken = list.map(String); v.index(); return v; };
  function CorpusAdapter(tokens, context, maxVocab) { this.context = context; this.vocab = new Vocab(tokens, maxVocab); this.idStream = this.vocab.encode(tokens); }
  CorpusAdapter.prototype.sampleArray = function () { var c = this.context, bos = this.vocab.bosId(), padded = new Array(c).fill(bos).concat(this.idStream), out = []; for (var i = c; i < padded.length; i++) out.push([padded.slice(i - c, i), padded[i]]); return out; };

  /* ── 学習 ── */
  function shuffle(arr, rng) { var i = arr.length; while (i) { var j = rng.index(i--), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function Trainer(model, o) { o = o || {}; this.model = model; this.opt = o.optimizer || new SGD({ lr: 0.1, momentum: 0.9 }); this.loss = new CrossEntropySoftmax(); this.rng = new Y.Random(o.seed == null ? 0 : o.seed); this.observers = []; }
  Trainer.prototype.subscribe = function (fn) { this.observers.push(fn); return this; };
  Trainer.prototype.step = function (ctx, target) { this.model.zeroGrad(); var logits = this.model.forward(ctx), loss = this.loss.forward(logits, target); this.model.backward(this.loss.backward()); this.opt.step(this.model.params()); return loss; };
  Trainer.prototype.epoch = function (samples) { var order = [], total = 0; for (var i = 0; i < samples.length; i++) order.push(i); shuffle(order, this.rng); for (var k = 0; k < order.length; k++) { var s = samples[order[k]]; total += this.step(s[0], s[1]); } return total / samples.length; };
  Trainer.prototype.train = function (samples, epochs) { var self = this; for (var e = 0; e < (epochs == null ? 5 : epochs); e++) { var avg = this.epoch(samples); this.observers.forEach(function (fn) { fn(e + 1, avg, self.model); }); } return this.model; };
  function lossLine(epoch, avg) { var e = String(epoch); while (e.length < 3) e = " " + e; return "epoch " + e + "  loss=" + fx(avg, 4) + "  ppl=" + fx(Math.exp(avg), 2); }

  /* ── 誤りの訂正 (error_correction.rb と同じ計算の順番) ── */
  function median(arr) { if (!arr.length) return 0; var s = arr.slice().sort(function (a, b) { return a - b; }), mid = s.length >> 1; return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2.0; }
  function correct(samples) {
    if (!samples || !samples.length) return { value: 0, residual: 0, samples: 0 };
    var med = median(samples), acc = 0, weight = 0;
    samples.forEach(function (s) { var spread = Math.max(median(samples.map(function (x) { return Math.abs(x - med); })), 1e-9), v = Math.min(Math.max(Math.abs(Math.abs(s - med) / (spread * 6.0)), 0), 0.999999), w = 1.0 / (1.0 / Math.sqrt(1.0 - v * v)); acc += s * w; weight += w; });
    var est = weight === 0 ? med : acc / weight;
    return { value: est, residual: Math.sqrt(ksum(samples.map(function (s) { return (s - est) * (s - est); })) / samples.length), samples: samples.length };
  }
  function certify(text, tol) {
    tol = tol == null ? 1e-6 : tol; var base = Y.invariant(text).invariant, views = [];
    for (var k = 0; k < 8; k++) { var th = 2 * Math.PI * k / 8.0; views.push(Math.hypot(Math.cos(th) * base, Math.sin(th) * base)); }
    var c = correct(views); return { invariant: base, certified: c.value, conserved: Math.abs(c.value - base) <= Math.abs(base) * tol + tol, residual: c.residual };
  }

  /* ── 語の選び方 ── */
  function distEntropy(probs) { var h = 0; for (var i = 0; i < probs.length; i++) if (probs[i] > 1e-12) h -= probs[i] * Math.log2(probs[i]); return h; }
  function sampleFrom(rng, probs) { var r = rng.rand(), acc = 0; for (var i = 0; i < probs.length; i++) { acc += probs[i]; if (r <= acc) return i; } return probs.length - 1; }
  function scaled(logits, temp) { var out = new Array(logits.length); for (var i = 0; i < logits.length; i++) out[i] = logits[i] / temp; return out; }
  function topIndices(values, k) { var idx = []; for (var i = 0; i < values.length; i++) idx.push(i); return sortBy(idx, function (i) { return -values[i]; }).slice(0, k); }
  function GreedySampler() {}
  GreedySampler.prototype.pick = function (logits) { var best = 0; for (var i = 1; i < logits.length; i++) if (logits[i] > logits[best]) best = i; return best; };
  function TemperatureSampler(o) { o = o || {}; this.temp = o.temp == null ? 1.0 : o.temp; this.rng = new Y.Random(o.seed == null ? 42 : o.seed); }
  TemperatureSampler.prototype.pick = function (logits) { return sampleFrom(this.rng, softmax(scaled(logits, this.temp))); };
  function TopKSampler(o) { o = o || {}; this.k = o.k == null ? 8 : o.k; this.temp = o.temp == null ? 1.0 : o.temp; this.rng = new Y.Random(o.seed == null ? 42 : o.seed); }
  TopKSampler.prototype.pick = function (logits) { var sc = scaled(logits, this.temp), idx = topIndices(sc, this.k); return idx[sampleFrom(this.rng, softmax(idx.map(function (i) { return sc[i]; })))]; };
  // 出力の分布のエントロピーが、目標に合う温度を、二分法で探してから選ぶ
  function EntropyTargetSampler(o) { o = o || {}; this.target = o.targetH == null ? 3.0 : o.targetH; this.rng = new Y.Random(o.seed == null ? 42 : o.seed); }
  EntropyTargetSampler.prototype.temperatureFor = function (logits, targetH) { var lo = 1e-2, hi = 50.0; for (var i = 0; i < 20; i++) { var mid = Math.sqrt(lo * hi), h = distEntropy(softmax(scaled(logits, mid))); if (h < targetH) lo = mid; else hi = mid; } return Math.sqrt(lo * hi); };
  EntropyTargetSampler.prototype.pick = function (logits, ctx) { var target = ctx && ctx.targetH != null ? ctx.targetH : this.target, temp = this.temperatureFor(logits, target); this.lastTemp = temp; return sampleFrom(this.rng, softmax(scaled(logits, temp))); };
  /* 「未知エンジン」: ほかの選び方を包む。作った文のエントロピーで目標を訂正し、上位 12 語について、その語を足したときの不変量 Ξ が、質問の Ξ に近いほど点を足す */
  function UnknownEngineSampler(base, o) { o = o || {}; this.base = base; this.vocab = o.vocab; this.xiTarget = o.xiTarget == null ? null : o.xiTarget; this.gain = o.gain == null ? 0.6 : o.gain; }
  UnknownEngineSampler.prototype.pick = function (logits, ctx) {
    ctx = ctx || {}; var generated = ctx.generated || [], text = generated.join(" "), baseTarget = ctx.targetH != null ? ctx.targetH : 3.0, curH = Y.shannon(generated);
    var eff = correct([baseTarget, curH, (baseTarget + curH) / 2.0]).value, mod = logits;
    if (this.xiTarget != null && text !== "") { mod = logits.slice(); var top = topIndices(logits, 12); for (var q = 0; q < top.length; q++) { var i = top[q], xi = Y.invariant(text + " " + this.vocab.token(i)).invariant; mod[i] += this.gain * (-Math.abs(xi - this.xiTarget)); } }
    return this.base.pick(mod, { generated: generated, targetH: eff });
  };

  /* ── 生成 ── */
  function NeuralGenerator(model, vocab, context) { this.model = model; this.vocab = vocab; this.context = context; }
  NeuralGenerator.prototype.generate = function (o) {
    o = o || {}; var vocab = this.vocab, c = this.context, sampler = o.sampler || new GreedySampler(), prompt = o.prompt, toks = prompt == null ? [] : Array.isArray(prompt) ? prompt : Y.tokenize(prompt), ids = [vocab.bosId()].concat(vocab.encode(toks)), generated = [];
    for (var n = 0; n < (o.length == null ? 24 : o.length); n++) {
      var ctx = ids.slice(-c); if (ctx.length < c) ctx = new Array(c - ctx.length).fill(vocab.bosId()).concat(ctx);
      var next = sampler.pick(this.model.forward(ctx), { generated: generated, targetH: o.targetH }); generated.push(vocab.token(next)); ids.push(next);
    }
    return { tokens: generated, text: generated.join(" "), entropy: Y.shannon(generated) };
  };

  /* ── 知識と検索 (knowledge.rb・qa_engine.rb) ── */
  function Knowledge() { this.sentences = []; this.texts = []; }
  Knowledge.prototype.ingest = function (text, source) {
    var self = this; text = String(text == null ? "" : text); this.texts.push(text);
    text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split(/\n[ \t\n\v\f\r]*\n/).map(strip).filter(Boolean).forEach(function (p, pi) {
      p.split(/(?<=。|\.|\?|!|！)[ \t\n\v\f\r]*/).map(strip).filter(Boolean).forEach(function (s) { var tokens = Y.tokenize(s); if (!tokens.length) return; self.sentences.push({ id: self.sentences.length, para: pi, text: s, tokens: tokens, entropy: Y.shannon(tokens), invariant: Y.invariant(tokens.join(" ")).invariant, source: source || "report" }); });
    });
    return this;
  };
  Knowledge.prototype.tokens = function () { var out = []; this.sentences.forEach(function (s) { for (var i = 0; i < s.tokens.length; i++) out.push(s.tokens[i]); }); return out; };
  Knowledge.prototype.corpus = function () { return this.texts.join("\n\n"); };
  function countOf(text, k) { if (!k) return 0; var n = 0, at = 0; for (;;) { at = text.indexOf(k, at); if (at < 0) return n; n++; at += k.length; } }
  Knowledge.prototype.findByKeywords = function (keywords, top) { var kws = keywords.map(function (k) { return k.toLowerCase(); }), scored = []; this.sentences.forEach(function (s) { var txt = s.text.toLowerCase(), score = 0; kws.forEach(function (k) { score += countOf(txt, k); }); if (score > 0) scored.push([score, s]); }); return sortBy(scored, function (p) { return -p[0]; }).slice(0, top == null ? 5 : top).map(function (p) { return p[1]; }); };
  Knowledge.prototype.closestEntropy = function (target, top) { return sortBy(this.sentences, function (s) { return Math.abs(s.entropy - target); }).slice(0, top == null ? 5 : top); };
  Knowledge.prototype.closestInvariant = function (target, top) { return sortBy(this.sentences, function (s) { return Math.abs(s.invariant - target); }).slice(0, top == null ? 5 : top); };
  Knowledge.prototype.lowestEntropy = function (top) { return sortBy(this.sentences, function (s) { return s.entropy; }).slice(0, top == null ? 5 : top); };
  Knowledge.prototype.highestEntropy = function (top) { return sortBy(this.sentences, function (s) { return -s.entropy; }).slice(0, top == null ? 5 : top); };
  Knowledge.prototype.medianEntropy = function () { if (!this.sentences.length) return 0; var hs = this.sentences.map(function (s) { return s.entropy; }).sort(function (a, b) { return a - b; }); return hs[hs.length >> 1]; };
  function trimText(text, n) { var t = Array.from(String(text).replace(/\n/g, " ")); n = n || 300; return t.length > n ? t.slice(0, n).join("") + "…" : t.join(""); }
  function qaAnswer(kb, question) {
    var q = String(question), ql = q.toLowerCase(), m, target;
    function list(title, sents) { return [title + ":"].concat(sents.slice(0, 5).map(function (s) { return "- " + trimText(s.text); })).join("\n"); }
    function ent(title, sents) { return [title + " 例:"].concat(sents.map(function (s) { return "- H=" + fx(s.entropy, 3) + ": " + trimText(s.text); })).join("\n"); }
    function inv(title, sents) { return [title + ":"].concat(sents.map(function (s) { return "- Ξ=" + fx(s.invariant, 3) + " (H=" + fx(s.entropy, 2) + "): " + trimText(s.text); })).join("\n"); }
    if (q.indexOf("何ができる") >= 0 || ql.indexOf("what can be done") >= 0) { var cs = kb.findByKeywords(["method", "approach", "propose", "show", "result", "結果", "方法", "手法", "示す", "propose", "result"]); return cs.length ? list("このレポートから可能なこと（根拠付き）", cs) : "明確な methods/results の記述は見つかりませんでした。"; }
    if (q.indexOf("低エントロピー") >= 0 || ql.indexOf("low-entropy") >= 0) return ent("低エントロピー文（要約的/繰り返しが多い）", kb.lowestEntropy());
    if (q.indexOf("中程度") >= 0 || ql.indexOf("medium-entropy") >= 0) return ent("中程度エントロピー文（説明的）", kb.closestEntropy(kb.medianEntropy()));
    if (q.indexOf("高エントロピー") >= 0 || ql.indexOf("high-entropy") >= 0) return ent("高エントロピー文（式・新情報多）", kb.highestEntropy());
    if ((m = q.match(/(?:Xi|Ξ|invariant|不変量)[ \t\n\v\f\r]*=[ \t\n\v\f\r]*([0-9]*\.?[0-9]+)/i))) { target = parseFloat(m[1]); return inv("指定不変量 Ξ=" + fx(target, 3) + " に近い文", kb.closestInvariant(target)); }
    if ((m = q.match(/H[ \t\n\v\f\r]*=[ \t\n\v\f\r]*([0-9]*\.?[0-9]+)/))) { target = parseFloat(m[1]); return ent("指定エントロピー H=" + fx(target, 3) + " に近い文", kb.closestEntropy(target)); }
    var cands = kb.findByKeywords(Y.tokenize(q), 5);
    return cands.length ? list("関連する記述", cands) : "該当する記述が見つかりませんでした。質問のキーワードを変えてください。";
  }

  /* ── 応答 (chat.rb の NeuralOmegaChat と、pipeline.rb の流れ) ── */
  function Chat(o) { o = o || {}; this.dim = o.dim == null ? 16 : o.dim; this.context = o.context == null ? 2 : o.context; this.hidden = o.hidden == null ? 32 : o.hidden; this.maxVocab = o.maxVocab == null ? 300 : o.maxVocab; this.seed = o.seed == null ? 42 : o.seed; this.knowledge = new Knowledge(); this.akashic = []; this.model = null; this.vocab = null; this.history = []; }
  Chat.prototype.learn = function (text, source) { this.knowledge.ingest(text, source || "input"); return this; };
  /* 学習の準備 → { samples, vocab, params }。train は、これを全部の世代ぶん回す。画面を止めないように、1 世代ずつ回すときは、prepare のあと epoch を呼ぶ */
  Chat.prototype.prepare = function (o) {
    o = o || {}; var tokens = this.knowledge.tokens(); if (!tokens.length) throw new Error("覚える文章がありません");
    this.adapter = new CorpusAdapter(tokens, this.context, this.maxVocab); this.vocab = this.adapter.vocab;
    this.model = mlpLm({ vocab: this.vocab.size(), dim: this.dim, context: this.context, hidden: this.hidden, seed: this.seed });
    var samples = this.adapter.sampleArray(); if (o.maxSamples != null) samples = samples.slice(0, o.maxSamples);
    var lr = o.lr == null ? 0.01 : o.lr, opt = o.optimizer === "sgd" ? new SGD({ lr: lr, momentum: o.momentum == null ? 0.9 : o.momentum }) : new Adam({ lr: lr });
    this.trainer = new Trainer(this.model, { optimizer: opt, seed: this.seed }); this.samples = samples; this.history = []; this.bestLoss = Infinity;
    return { samples: samples.length, vocab: this.vocab.size(), tokens: tokens.length, params: this.model.params().reduce(function (n, p) { return n + (Array.isArray(p.data[0]) ? p.data.length * p.data[0].length : p.data.length); }, 0) };
  };
  Chat.prototype.epoch = function () { var avg = this.trainer.epoch(this.samples); this.history.push(avg); if (avg < this.bestLoss) this.bestLoss = avg; return avg; };
  Chat.prototype.train = function (o) { o = o || {}; var info = this.prepare(o), n = o.epochs == null ? 8 : o.epochs; for (var e = 0; e < n; e++) { var avg = this.epoch(); if (o.onEpoch) o.onEpoch(e + 1, avg); } info.history = this.history.slice(); info.log = this.history.map(function (a, i) { return lossLine(i + 1, a); }); return info; };
  Chat.prototype.trained = function () { return !!this.model; };
  Chat.prototype.reply = function (question, o) {
    if (!this.trained()) throw new Error("call train! first");
    o = o || {}; question = String(question); var ctx = { question: question, length: o.length == null ? 24 : o.length }, stats = Y.invariant(question);
    ctx.questionEntropy = stats.entropy; ctx.questionInvariant = stats.invariant; ctx.targetH = stats.entropy; ctx.xiTarget = stats.invariant;                // 1. 測る
    ctx.retrieval = qaAnswer(this.knowledge, question);                                                                                                           // 2. 検索
    var base = new EntropyTargetSampler({ targetH: ctx.targetH, seed: this.seed }), engine = new UnknownEngineSampler(base, { vocab: this.vocab, xiTarget: ctx.xiTarget });
    ctx.generated = new NeuralGenerator(this.model, this.vocab, this.context).generate({ prompt: question, length: ctx.length, sampler: engine, targetH: ctx.targetH }); // 3. 生成
    ctx.info = Y.info(question, { seed: this.seed, corpus: this.knowledge.corpus() || null, length: 14 });                                                          // 3b. 情報生成
    var cert = certify(question); ctx.certifiedInvariant = cert.certified; ctx.invariantConserved = cert.conserved;                                                 // 4. 訂正
    this.akashic.push({ key: "Ω::q#" + this.akashic.length, text: "Q: " + question }); this.akashic.push({ key: "Ω::a#" + this.akashic.length, text: "A: " + ctx.generated.text }); ctx.akashicSize = this.akashic.length; // 5. 記録
    return ctx;
  };
  Chat.prototype.renderInfo = function (info) {
    var p = info.placement, c = info.catastrophe, m = info.millennium, lines = [];
    lines.push("【サーストン・ペレルマン多様体】幾何=" + p.geometry + " (曲率" + fx(p.curvature, 2) + ") · Perelman F=" + fx(p.perelman_f, 4) + " · Ricci" + (p.ricci_collapsed ? "=有限時間特異点" : "→" + fx(p.ricci_final, 3)));
    lines.push("【カタストロフィ分岐（情報分解の分岐点）】判別式=" + fx(c.discriminant, 4) + (c.on_bifurcation ? " (分岐点上!)" : "") + " · 分岐数=" + c.branch_count);
    info.branches.forEach(function (b) { lines.push("  分岐#" + b.index + " (x=" + fx(b.equilibrium_x, 2) + ",目標H=" + fx(b.target_entropy, 2) + "): " + b.text); });
    lines.push("【ミレニアム7問への理論分解】起点: " + m.origin + " / 主分解先: " + m.dominant); m.decomposition.slice(0, 3).forEach(function (d) { lines.push("  - " + d.theory); });
    return lines.join("\n");
  };
  Chat.prototype.ask = function (question, o) {
    var r = this.reply(question, o), out = ["── Neural OmegaChat (Bada/Ruby 未知エンジン) ──"];
    out.push("質問 H_q=" + fx(r.questionEntropy, 4) + " · Ξ_q=" + fx(r.questionInvariant, 4) + " · 可積分修正後 Ξ=" + fx(r.certifiedInvariant, 4) + " (保存=" + r.invariantConserved + ")"); out.push("");
    if (typeof r.retrieval === "string" && r.retrieval !== "") { out.push("【検索（エントロピー・不変量近傍）】"); out.push(r.retrieval); out.push(""); }
    out.push("【ニューラル言語生成 (H≈" + fx(r.generated.entropy, 2) + " / 目標" + fx(r.targetH, 2) + ")】"); out.push(r.generated.text);
    if (r.info) { out.push(""); out.push(this.renderInfo(r.info)); }
    return out.join("\n");
  };
  /* 保存と読み込み: 原本の model.json と同じ形の、ただの入れ物 */
  Chat.prototype.save = function () { if (!this.trained()) throw new Error("call train! first"); return { vocab: { id_to_token: this.vocab.idToToken }, config: { dim: this.dim, context: this.context, hidden: this.hidden }, model: this.model.toMemento() }; };
  Chat.load = function (data, o) {
    if (!data || !data.config || !data.vocab || !data.model) throw new Error("モデルの形が合いません (vocab・config・model が要ります)");
    var cfg = data.config, chat = new Chat({ dim: cfg.dim, context: cfg.context, hidden: cfg.hidden, seed: (o || {}).seed });
    chat.vocab = Vocab.fromList(data.vocab.id_to_token); chat.model = mlpLm({ vocab: chat.vocab.size(), dim: cfg.dim, context: cfg.context, hidden: cfg.hidden }); chat.model.loadMemento(data.model); return chat;
  };

  /* ── OmegaChat (chat.rb): 網を使わない応答。質問を測る → 検索 → 理論・方程式・文の生成 (エントロピーで選ぶ) → 情報生成 → 記録 ── */
  function OmegaChat(o) { o = o || {}; this.seed = o.seed == null ? 1 : o.seed; this.knowledge = new Knowledge(); this.db = []; if (o.corpus) this.knowledge.ingest(o.corpus, "input"); this.state = null; }
  OmegaChat.prototype.reply = function (question) {
    question = String(question); var stats = Y.invariant(question), hq = stats.entropy, cert = certify(question), targetH = correct([hq, hq * 1.02, hq * 0.98]).value, corpus = this.knowledge.corpus() || null;
    if (!this.state) { this.state = Y.maker({ seed: this.seed, corpus: corpus }); this.infoState = Y.maker({ seed: this.seed, corpus: corpus }); }
    var retrieved = this.knowledge.sentences.length ? qaAnswer(this.knowledge, question) : [], text = Y.text({ state: this.state, target: targetH }), eq = Y.equation(targetH), theory = Y.theory(targetH, 3);
    this.db.push({ key: "Ω::q#" + this.db.length, text: "Q: " + question }); this.db.push({ key: "Ω::a#" + this.db.length, text: "A: " + theory.theory });
    return { question: question, questionEntropy: hq, questionInvariant: stats.invariant, certifiedInvariant: cert.certified, invariantConserved: cert.conserved, targetEntropy: targetH, retrieval: retrieved, generatedText: text, equation: eq, theory: theory };
  };
  OmegaChat.prototype.ask = function (question, o) {
    var r = this.reply(question), out = ["── OmegaChat (Bada/Ruby 分派) ──"];
    out.push("質問エントロピー H_q = " + fx(r.questionEntropy, 4) + "  ·  多様体不変量 Ξ_q = " + fx(r.questionInvariant, 4));
    out.push("可積分エラー修正後 Ξ = " + fx(r.certifiedInvariant, 4) + "  (保存=" + r.invariantConserved + ")  ·  目標エントロピー = " + fx(r.targetEntropy, 4)); out.push("");
    if (typeof r.retrieval === "string" && r.retrieval !== "") { out.push("【レポート/Web検索（エントロピー・不変量近傍）】"); out.push(r.retrieval); out.push(""); }
    out.push("【理論生成】"); out.push(r.theory.theory); out.push(""); out.push("【方程式生成】"); out.push(r.equation.equation); out.push("");
    out.push("【言語生成 (H≈" + fx(r.generatedText.entropy, 2) + " / 目標" + fx(r.targetEntropy, 2) + ")】"); out.push(r.generatedText.text);
    if (!o || o.info !== false) { out.push(""); out.push(Y.infoRender(question, { state: this.infoState })); }
    return out.join("\n");
  };

  var LIMITS = [
    "これは、大きな言語モデルではありません。渡した文章を、直前の 2 語から次の語を当てるように覚えるだけの、小さな網です (既定で、重みは 1 万数千個)。意味を理解して答えることは、できません。",
    "原本 (Ruby) と同じ手順で計算しますが、exp・log・tanh・累乗の最後の 1 ビットが、JavaScript と Ruby で違うことがあります。そのため、重みの小さな桁はずれます。短い学習では、表示する損失と、作る文は、原本と同じになることを確かめていますが、長い学習でいつも同じになる保証はありません。",
    "「未知エンジン」は、作っている文のエントロピーと不変量 Ξ を見て、語の点数を少し変える仕組みです。未知のことを知る仕組みではありません。",
    "学習は、この端末の中だけで行います。覚えた重みは、アプリを閉じると消えます (/yamaguchi 神経保存 で書き出せます)。"
  ];
  var api = { sortBy: sortBy, ksum: ksum, fx: fx, matvec: matvec, matvecT: matvecT, softmax: softmax, randnMatrix: randnMatrix, Param: Param, EmbeddingConcat: EmbeddingConcat, Linear: Linear, Tanh: Tanh, ReLU: ReLU, buildLayer: buildLayer, Sequential: Sequential, CrossEntropySoftmax: CrossEntropySoftmax, mlpLm: mlpLm, SGD: SGD, Adam: Adam, Vocab: Vocab, CorpusAdapter: CorpusAdapter, shuffle: shuffle, Trainer: Trainer, lossLine: lossLine, median: median, correct: correct, certify: certify, distEntropy: distEntropy, GreedySampler: GreedySampler, TemperatureSampler: TemperatureSampler, TopKSampler: TopKSampler, EntropyTargetSampler: EntropyTargetSampler, UnknownEngineSampler: UnknownEngineSampler, NeuralGenerator: NeuralGenerator, Knowledge: Knowledge, qaAnswer: qaAnswer, Chat: Chat, OmegaChat: OmegaChat, LIMITS: LIMITS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikNN = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
