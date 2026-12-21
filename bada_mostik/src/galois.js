/* BadaMostik — 賛否の分かれる言葉の分析 (エントロピーの方程式と、その解の入れ替え)
 *
 * 要求の文と、説明文を比べて、同じ言葉が、片方では肯定 (賛)、もう片方では否定 (否) で使われているところを探す。
 * 1 つの言葉について、賛の回数 p、否の回数 q、n = p + q、賛の割合 x = p / n とする。
 *   エントロピー      H(x) = −x log2 x − (1−x) log2 (1−x)
 *   エントロピーの方程式  H(t) = h の解は、t = x と t = 1−x の 2 つ。これは、2 次方程式 t² − t + e = 0 (e = x(1−x) = pq/n²) の解と同じ
 *   判別式           D = 1 − 4e = ((p−q)/n)²
 *   入れ替え σ        賛 ↔ 否 (x ↔ 1−x)。H・e・D は σ で変わらない。変わるのは、差 (p−q)/n の符号だけ
 * ガロワ理論の言葉では: e を文字として見た式 t² − t + e の群は、σ と恒等の 2 つ。σ で変わらない量 (H・e・D) が「下の体」で、
 * どちらの解か (賛か否か) を決めるのは、√D の符号 1 つ (1 ビット)。
 *
 * 正直な範囲: 賛否は、文の中の否定の言葉 (ません・ない など) があるかどうかで決める。文の意味は読まない。
 *            数値を入れた方程式の解は有理数なので、有理数の上のガロワ群としては、自明になる。ここで使うのは、解の入れ替え (2 次の場合) だけ。
 * 通信・保存・DOM は使わない。
 */
(function (global) {
  "use strict";
  var NEG = /ません|ない|無い|なし|ぬ(?=[。、]|$)|不可能|できず/, RUN = /[一-鿿々]+|[゠-ヿー]+|[A-Za-z][A-Za-z0-9]*/g;
  function sentences(text) { return String(text).split(/[。\n！？!?]+/).map(function (s) { return s.trim(); }).filter(Boolean); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(a, b) { var g = gcd(a, b); a /= g; b /= g; return b === 1 ? String(a) : a + "/" + b; }
  function H(x) { return x <= 0 || x >= 1 ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x); }
  // 文の中で、その言葉のあとに、否定の言葉があれば「否」。無ければ「賛」
  function polarity(sentence, at, len) { return NEG.test(sentence.slice(at + len)) ? "否" : "賛"; }
  // 要求の文の言葉 (漢字・片仮名・英字の続き) のうち、説明文にも出てくる、いちばん長い部分 (2 字以上)
  function shared(request, description) {
    var out = [], seen = {};
    (String(request).match(RUN) || []).forEach(function (run) {
      var i = 0;
      while (i < run.length) {
        var best = 0; for (var L = run.length - i; L >= 2; L--) if (description.indexOf(run.substr(i, L)) >= 0) { best = L; break; }
        if (best) { var w = run.substr(i, best); if (!seen[w]) { seen[w] = true; out.push(w); } i += best; } else i++;
      }
    });
    return out;
  }
  function count(text, word) {
    var c = { 賛: 0, 否: 0, where: [] };
    sentences(text).forEach(function (s) { var at = s.indexOf(word); while (at >= 0) { var p = polarity(s, at, word.length); c[p]++; c.where.push({ sentence: s, polarity: p }); at = s.indexOf(word, at + word.length); } });
    return c;
  }
  // 1 つの言葉の方程式 → { p, q, n, x, e, D, margin, entropy, roots, group, invariant (σ で H・e・D が変わらないことを確かめた結果) }
  function equation(p, q) {
    var n = p + q, x = n ? p / n : 0, e = n ? (p * q) / (n * n) : 0, D = 1 - 4 * e, xs = 1 - x, es = xs * (1 - xs);
    return { p: p, q: q, n: n, x: x, xText: frac(p, n || 1), e: e, eText: frac(p * q, n * n || 1), D: D, DText: frac((p - q) * (p - q), n * n || 1), margin: n ? (p - q) / n : 0, marginText: frac(p - q, n || 1), entropy: H(x),
      roots: [frac(Math.max(p, q), n || 1), frac(Math.min(p, q), n || 1)], group: p === q ? 1 : 2, invariant: Math.abs(H(x) - H(xs)) < 1e-12 && Math.abs(e - es) < 1e-12 && Math.abs(D - (1 - 4 * es)) < 1e-12 && Math.abs((xs - (1 - xs)) + (x - (1 - x))) < 1e-12 };
  }
  /* 要求の文と説明文を分析する → { words: [{word, request:{賛,否}, description:{賛,否}, split, eq}], split: [...], bits, readings, entropy } */
  function analyze(request, description) {
    request = String(request || ""); description = String(description || "");
    var words = shared(request, description).map(function (w) {
      var r = count(request, w), d = count(description, w), p = r.賛 + d.賛, q = r.否 + d.否;
      return { word: w, request: r, description: d, split: p > 0 && q > 0, across: (r.賛 > 0 && d.否 > 0 && !r.否 && !d.賛) || (r.否 > 0 && d.賛 > 0 && !r.賛 && !d.否), eq: equation(p, q) };
    });
    var split = words.filter(function (w) { return w.split; });
    return { request: request, description: description, words: words, split: split, bits: split.length, readings: Math.pow(2, split.length), entropy: split.reduce(function (s, w) { return s + w.eq.entropy; }, 0) };
  }
  function text(a) {
    var L = ["要求の文と、説明文に、共通の言葉 " + a.words.length + " 個: " + (a.words.map(function (w) { return w.word + (w.split ? " (賛否が分かれる)" : ""); }).join("、") || "なし")];
    if (!a.words.length) return L.concat(["共通の言葉が無いので、分析できません。"]).join("\n");
    if (!a.split.length) L.push("賛否の分かれる言葉は、ありません (どの言葉も、肯定だけ、または否定だけで使われています)。方程式は、どれも t² − t = 0 (解は 1 と 0、H = 0) です。");
    a.split.forEach(function (w) {
      var q = w.eq;
      L.push("", "言葉「" + w.word + "」: 要求の文では 賛 " + w.request.賛 + "・否 " + w.request.否 + "、説明文では 賛 " + w.description.賛 + "・否 " + w.description.否 + " → 賛の割合 x = " + q.xText);
      w.request.where.concat(w.description.where).forEach(function (o, i) { L.push("  " + (i < w.request.where.length ? "要求" : "説明") + " [" + o.polarity + "] " + o.sentence); });
      L.push("  エントロピー H(x) = " + q.entropy.toFixed(4) + " ビット。方程式 H(t) = " + q.entropy.toFixed(4) + " の解は、t² − t + " + q.eText + " = 0 の解と同じで、t = " + (q.group === 1 ? q.roots[0] + " (重なった解)" : q.roots.join(" と ")));
      L.push("  判別式 D = 1 − 4·" + q.eText + " = " + q.DText + "。賛と否の差 (p−q)/n = " + q.marginText + " (= ±√D)");
      L.push("  入れ替え σ (賛 ↔ 否): H・e・D は変わらない (計算で確かめた: " + (q.invariant ? "合っている" : "合っていない") + ")。変わるのは、差の符号だけ。" + (q.group === 1 ? "D = 0 なので、2 つの解は重なり、σ で動くものが無い (賛否が、ちょうど半分ずつ)。" : "解は 2 つで、σ が入れ替える (群の元は 2 つ)。"));
      L.push("  意味が通る理由 (この計算で言えること): 言葉そのものと、H・e・D は、賛と否のどちらで読んでも同じ。違うのは、符号 1 つ (1 ビット) だけ。" + (w.across ? "その 1 ビットを、説明文が、" + (w.description.否 ? "否定" : "肯定") + "の言葉で、はっきり書いている。だから、要求と向きが逆でも、何の話かは通じ、どちら向きかも決まる。" : "同じ側の文の中に、賛と否の両方があるので、文ごとに読み分ける必要がある。"));
    });
    if (a.split.length) L.push("", "全体: 賛否の分かれる言葉 " + a.bits + " 個 → 読み方は 2^" + a.bits + " = " + a.readings + " 通り (群は、入れ替え " + a.bits + " 個の組み合わせ)。1 つに決めるのに要るのは " + a.bits + " ビット。エントロピーの合計 " + a.entropy.toFixed(4) + " ビット。");
    return L.join("\n");
  }
  var api = { NEG: NEG, sentences: sentences, polarity: polarity, shared: shared, count: count, equation: equation, analyze: analyze, text: text, H: H, frac: frac };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikGalois = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
