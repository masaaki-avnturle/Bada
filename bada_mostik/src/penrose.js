/*
 * penrose.js — PenroseStudio (bada_ruby の Bada::Penrose) の、図式の読み取りと自動計算を、JavaScript に移したもの
 *
 * 元: bada_ruby/lib/bada/penrose/{canvas,diagram,tensor,evaluator}.rb (書き換えていない。同じ手順を、同じ順で行う)
 *   絵記号: テンソルは箱 [X] (名前は 1 文字)。箱と箱を '-' (横) か '|' (縦) で結ぶと縮約。線の端の文字は、自由添字。
 *   飾り: (D X m) ∇、(d X m) ∂、(I m) ∫、S{i j} 対称化、A{i j} 反対称化
 *   例: i-[A]-[B]-j  ⇒  A_{i k1} B_{k1 j} → R_{i j} (行列の積)
 * 計算は、結ばれた線に沿ったアインシュタインの総和。Ruby の原本の出力と、テストで突き合わせる。
 * 移していないもの: 論文の生成 (paper.rb)、ソースコードの生成 (codegen.rb)、自動解答 (studio.rb の ask)。
 */
(function (global) {
  "use strict";
  var LABEL = /[A-Za-z0-9μνρσ]/;
  function tokenize(line, row) {
    var ch = Array.from(line), toks = [], i = 0;
    while (i < ch.length) {
      if (ch[i] === "[" && i + 2 < ch.length && ch[i + 2] === "]") { toks.push({ type: "box", name: ch[i + 1], left: i, right: i + 2, row: row, col: i + 1 }); i += 3; }
      else if (LABEL.test(ch[i])) { var j = i; while (j < ch.length && LABEL.test(ch[j])) j++; toks.push({ type: "label", name: ch.slice(i, j).join(""), left: i, right: j - 1, row: row, col: i }); i = j; }
      else i++;
    }
    return toks;
  }
  function decorators(text, d) {
    return text.replace(/\(D\s+(\w)\s+(\w+)\)/g, function (_, a, b) { d.decorators.push({ type: "nabla", target: a, label: b }); return ""; })
      .replace(/\(d\s+(\w)\s+(\w+)\)/g, function (_, a, b) { d.decorators.push({ type: "partial", target: a, label: b }); return ""; })
      .replace(/\(I\s+(\w+)\)/g, function (_, a) { d.decorators.push({ type: "integral", target: null, label: a }); return ""; })
      .replace(/S\{([^}]*)\}/g, function (_, a) { d.decorators.push({ type: "sym", target: a.split(/[\s,]+/).filter(Boolean), label: null }); return ""; })
      .replace(/A\{([^}]*)\}/g, function (_, a) { d.decorators.push({ type: "antisym", target: a.split(/[\s,]+/).filter(Boolean), label: null }); return ""; });
  }
  // 絵記号 → 図式 { nodes: Map(name → {name, legs, value}), wires, frees, decorators }
  function parse(drawing, values) {
    var d = { nodes: new Map(), wires: [], frees: [], decorators: [] }, lines = decorators(String(drawing), d).split("\n"), boxes = [], conns = [];
    lines.forEach(function (line, r) {
      var toks = tokenize(line, r), ch = Array.from(line);
      toks.forEach(function (t) { if (t.type === "box") boxes.push(t); });
      for (var k = 0; k + 1 < toks.length; k++) {
        var a = toks[k], b = toks[k + 1], gap = ch.slice(a.right + 1, b.left);
        if (!gap.length || !gap.every(function (c) { return c === "-"; })) continue;
        conns.push(a.type === "box" && b.type === "box" ? ["cc", a, b] : a.type === "box" ? ["cf", a, b.name] : b.type === "box" ? ["cf", b, a.name] : null);
      }
    });
    conns = conns.filter(Boolean);
    boxes.forEach(function (top) {      // 縦の線: 箱の真下に '|' が続き、その下に箱がある
      var r = top.row + 1, seen = false; while (r < lines.length && Array.from(lines[r])[top.col] === "|") { seen = true; r++; }
      if (!seen) return; var bottom = boxes.filter(function (b) { return b.row === r && b.col === top.col; })[0]; if (bottom) conns.push(["cc", top, bottom]);
    });
    var legs = new Map(), inc = function (n) { legs.set(n, (legs.get(n) || 0) + 1); };
    conns.forEach(function (c) { inc(c[1].name); if (c[0] === "cc") inc(c[2].name); });
    legs.forEach(function (n, name) { d.nodes.set(name, { name: name, legs: n, value: values && values[name] != null ? values[name] : null }); });
    var next = new Map(), take = function (n) { var k = next.get(n) || 0; next.set(n, k + 1); return k; };
    conns.forEach(function (c) { if (c[0] === "cc") { var la = take(c[1].name), lb = take(c[2].name); d.wires.push({ a: [c[1].name, la], b: [c[2].name, lb] }); } else d.frees.push({ slot: [c[1].name, take(c[1].name)], label: c[2] }); });
    return d;
  }
  // 添字の割り当て: 縮約した線は k1, k2, …、自由な足は、線の端の文字 (無ければ f1, f2, …)
  function resolve(d) {
    var assign = new Map(), output = [], auto = 0; d.nodes.forEach(function (n, name) { assign.set(name, new Array(n.legs).fill(null)); });
    function set(slot, name) { if (!assign.has(slot[0])) throw new Error("unknown node " + slot[0]); assign.get(slot[0])[slot[1]] = name; }
    d.wires.forEach(function (w, i) { set(w.a, "k" + (i + 1)); set(w.b, "k" + (i + 1)); });
    d.frees.forEach(function (f) { set(f.slot, f.label); output.push(f.label); });
    assign.forEach(function (legs) { legs.forEach(function (v, k) { if (v == null) { auto++; legs[k] = "f" + auto; output.push(legs[k]); } }); });
    var integral = d.decorators.filter(function (x) { return x.type === "integral"; }).map(function (x) { return x.label; });
    return { assignment: assign, output: output.filter(function (x) { return integral.indexOf(x) < 0; }), integral: integral };
  }
  function decoLabel(x) { return x.type === "nabla" ? "∇_" + x.label : x.type === "partial" ? "∂_" + x.label : x.type === "integral" ? "∫·d" + x.label : (x.type === "sym" ? "Sym(" : "Asym(") + x.target.join(",") + ")"; }
  function einsumString(d) {
    var r = resolve(d), parts = []; d.nodes.forEach(function (_, name) { parts.push(name + "_{" + r.assignment.get(name).join(" ") + "}"); });
    return d.decorators.map(decoLabel).concat(parts).join(" ") + " → R_{" + r.output.join(" ") + "}";
  }
  function shapeOf(v) { var s = []; while (Array.isArray(v)) { s.push(v.length); v = v[0]; } return s; }
  function flat(v, out) { if (Array.isArray(v)) v.forEach(function (x) { flat(x, out); }); else out.push(Number(v)); return out; }
  function strides(shape) { var s = new Array(shape.length).fill(1); for (var k = shape.length - 2; k >= 0; k--) s[k] = s[k + 1] * shape[k + 1]; return s; }
  function nested(shape, data) { if (!shape.length) return data[0]; var st = strides(shape); return (function build(dim, base) { var out = []; for (var i = 0; i < shape[dim]; i++) out.push(dim === shape.length - 1 ? data[base + i * st[dim]] : build(dim + 1, base + i * st[dim])); return out; })(0, 0); }
  // アインシュタインの総和: output に無い添字を、すべて足し合わせる
  function einsum(tensors, output) {
    var dims = new Map();
    tensors.forEach(function (t) { t.names.forEach(function (n, k) { if (dims.has(n) && dims.get(n) !== t.shape[k]) throw new Error("dimension mismatch on index " + n + ": " + dims.get(n) + " vs " + t.shape[k]); dims.set(n, t.shape[k]); }); });
    var names = Array.from(dims.keys()), outShape = output.map(function (n) { if (!dims.has(n)) throw new Error("free index " + n + " not found"); return dims.get(n); }), ost = strides(outShape), total = names.reduce(function (p, n) { return p * dims.get(n); }, 1);
    if (total > 2e5) throw new Error("添字の組み合わせが多すぎます (" + total + " 通り。20 万通りまで)");
    var result = new Array(outShape.reduce(function (p, n) { return p * n; }, 1)).fill(0), cur = {}, pos = names.map(function (n) { return dims.get(n); });
    tensors.forEach(function (t) { t.st = strides(t.shape); });
    for (var c = 0; c < total; c++) {
      var rem = c; for (var k = names.length - 1; k >= 0; k--) { cur[names[k]] = rem % pos[k]; rem = Math.floor(rem / pos[k]); }
      var prod = 1; for (var ti = 0; ti < tensors.length && prod !== 0; ti++) { var t = tensors[ti], off = 0; for (var q = 0; q < t.names.length; q++) off += cur[t.names[q]] * t.st[q]; prod *= t.data[off]; }
      if (prod === 0) continue; var oo = 0; output.forEach(function (n, k2) { oo += cur[n] * ost[k2]; }); result[oo] += prod;
    }
    return { names: output, shape: outShape, data: result };
  }
  function evaluate(d) {
    var r = resolve(d), notes = [], types = d.decorators.map(function (x) { return x.type; }), tensors = [], ok = true;
    if (types.indexOf("nabla") >= 0 || types.indexOf("partial") >= 0) notes.push("∇/∂ は構造的に保持（成分値が無いため数値評価は記号のまま）。");
    d.nodes.forEach(function (node, name) {
      if (!ok) return; if (node.value == null) { ok = false; return; }
      var idx = r.assignment.get(name), shape = shapeOf(node.value); if (shape.length !== idx.length) throw new Error("node " + name + ": value rank " + shape.length + " != legs " + idx.length);
      tensors.push({ names: idx, shape: shape, data: flat(node.value, []) });
    });
    var res = null;
    if (ok && tensors.length) {
      res = einsum(tensors, r.output);
      d.decorators.forEach(function (x) {
        if (x.type !== "sym" && x.type !== "antisym") return;
        var ps = x.target.map(function (l) { return r.output.indexOf(l); }).filter(function (p) { return p >= 0; });
        if (ps.length !== 2) { notes.push(x.type + " は2つの出力添字にのみ対応（" + x.target.join(",") + "）。"); return; }
        var st = strides(res.shape), out = res.data.slice(), sign = x.type === "sym" ? 1 : -1;
        for (var i = 0; i < out.length; i++) { var a = Math.floor(i / st[ps[0]]) % res.shape[ps[0]], b = Math.floor(i / st[ps[1]]) % res.shape[ps[1]], j = i + (b - a) * st[ps[0]] + (a - b) * st[ps[1]]; out[i] = 0.5 * (res.data[i] + sign * res.data[j]); }
        res = { names: res.names, shape: res.shape, data: out };
      });
    } else if (!(tensors.length === 0 && ok)) notes.push("数値評価はテンソル値が未指定のためスキップ（記号式のみ）。");
    return { einsum: einsumString(d), output: r.output, result: res ? nested(res.shape, res.data) : null, scalar: res && !res.shape.length ? res.data[0] : null, notes: notes };
  }
  function render(d) { var r = resolve(d), names = Array.from(d.nodes.keys()), deco = d.decorators.map(decoLabel), line = names.map(function (n) { return "[" + n + "]"; }).join("─"); return [(deco.length ? deco.join(" ") + "  " : "") + line, "  添字: " + names.map(function (n) { return n + ":" + r.assignment.get(n).join(","); }).join("  "), "  出力 (自由添字): " + r.output.join(", ")].join("\n"); }
  function compute(drawing, values) { return evaluate(parse(drawing, values)); }
  var api = { parse: parse, resolve: resolve, einsumString: einsumString, evaluate: evaluate, compute: compute, render: render, einsum: einsum };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikPenrose = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
