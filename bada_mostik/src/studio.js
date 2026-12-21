/*
 * studio.js — PenroseStudio (bada_ruby の Bada::Penrose::Studio) の、論文・ソースコード・自動解答を、JavaScript に移したもの
 *
 * 元: bada_ruby/lib/bada/penrose/{paper,codegen,studio}.rb (書き換えていない)
 *   paper:      図式と計算結果から、論文 (Markdown + LaTeX) を作る。雛形は、原本の paper.rb から取り出して、式の部分だけを埋める
 *   code:       図式を組み立て直して計算する、Ruby のプログラムを作る (bada_ruby が要る)
 *   standalone: bada_ruby なしで動く、総和だけの Ruby の関数を作る。雛形は、原本の codegen.rb から取り出す
 *   ask:        図式についての質問に、決まった形で答える (何を計算する図式か・主な理論の背景)
 * どれも、Ruby の原本の出力と、1 文字ずつ同じになることを、テストで確かめる。
 * 論文は、図式と数値を雛形に埋めたもので、新しい定理や証明を含まない。「理論的分解」は、言葉の重なりと不変量の近さで並べたもの。
 */
(function (global) {
  "use strict";
  var P = global.BadaMostikPenrose || require("./penrose.js"), Y = global.BadaMostikYamaguchi || require("./yamaguchi.js");
  // Ruby の inspect と同じ書き方 (asFloat = true なら、整数も 19.0 のように書く)
  function rfloat(x) { if (!isFinite(x)) return x > 0 ? "Infinity" : x < 0 ? "-Infinity" : "NaN"; var a = Math.abs(x); if (a !== 0 && (a < 1e-4 || a >= 1e16)) { var e = x.toExponential().split("e"), m = e[0].indexOf(".") < 0 ? e[0] + ".0" : e[0], n = Number(e[1]); return m + "e" + (n < 0 ? "-" : "+") + (Math.abs(n) < 10 ? "0" : "") + Math.abs(n); } return Number.isInteger(x) ? x + ".0" : String(x); }
  function inspect(v, asFloat) { return Array.isArray(v) ? "[" + v.map(function (x) { return inspect(x, asFloat); }).join(", ") + "]" : typeof v === "string" ? JSON.stringify(v) : v == null ? "nil" : typeof v === "number" ? (asFloat || !Number.isInteger(v) ? rfloat(v) : String(v)) : String(v); }
  // C の %.6g
  function g6(x) { if (x === 0) return "0"; var e = Math.floor(Math.log10(Math.abs(x))), s = x.toPrecision(6); e = Number(Number(s).toExponential().split("e")[1]); if (e < -4 || e >= 6) { var p = Number(s).toExponential(5).split("e"), n = Number(p[1]); return p[0].replace(/\.?0+$/, "") + "e" + (n < 0 ? "-" : "+") + (Math.abs(n) < 10 ? "0" : "") + Math.abs(n); } return String(Number(s)); }
  // Ruby の <<~TAG … TAG を、字下げを除いて取り出し、文字の部分と #{式} に分ける
  function heredoc(src, tag) {
    var m = src.match(new RegExp("<<~" + tag + "\\n([\\s\\S]*?)\\n[ \\t]*" + tag + "\\n")); if (!m) return [];
    var lines = m[1].split("\n"), ind = Math.min.apply(null, lines.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^ */)[0].length; })), body = lines.map(function (l) { return l.slice(Math.min(ind, l.match(/^ */)[0].length)); }).join("\n") + "\n", parts = [], lit = "", i = 0;
    while (i < body.length) {
      if (body[i] === "\\" && i + 1 < body.length) { lit += body[i + 1]; i += 2; }
      else if (body[i] === "#" && body[i + 1] === "{") { var depth = 1, j = i + 2; while (j < body.length && depth) { if (body[j] === "{") depth++; else if (body[j] === "}") depth--; j++; } parts.push({ lit: lit }); lit = ""; parts.push({ expr: body.slice(i + 2, j - 1).trim() }); i = j; }
      else { lit += body[i]; i++; }
    }
    parts.push({ lit: lit }); return parts;
  }
  function fill(parts, value) { return parts.map(function (p) { if (p.lit != null) return p.lit; var v = value(p.expr); if (v == null) throw new Error("雛形の式を埋められません: " + p.expr); return v; }).join(""); }
  function answerValue(e) { return e.scalar != null ? g6(e.scalar) + " (スカラー)" : e.result != null ? inspect(e.result, true) : "（記号式のみ：成分値を与えると自動で数値解を計算）"; }
  function latex(s) { return s.replace(/→/g, "\\;\\to\\;").replace(/_\{([^}]*)\}/g, function (_, a) { return "_{" + a.split(/\s+/).filter(Boolean).join("") + "}"; }).replace(/∇/g, "\\nabla ").replace(/∂/g, "\\partial ").replace(/∫/g, "\\int "); }
  /* 論文 (Markdown + LaTeX) */
  function paper(d, opts) {
    opts = opts || {}; var e = P.evaluate(d), topic = opts.question || e.einsum, xi = Y.invariant(topic), pl = Y.place(topic), mil = Y.decompose(topic), title = opts.title || "ペンローズ図式 " + e.einsum.split("→").pop().trim() + " の縮約と理論的分解";
    var result = e.scalar != null ? "スカラー値: \\(" + g6(e.scalar) + "\\)" : e.result != null ? "テンソル成分:\n\n```\n" + inspect(e.result, true) + "\n```" : "（テンソル値が未指定のため記号式のみ。成分を与えると数値解を自動計算します。）\n\n記号式: `" + e.einsum + "`";
    return fill(heredoc(Y.source("paper"), "PAPER"), function (x) {
      return x === "title" ? title : x === "mil[:origin]" ? mil.origin : x === "format('%.4f', xi[:invariant])" ? xi.invariant.toFixed(4) : x === "place[:geometry]" ? pl.geometry : x === "format('%.2f', place[:curvature])" ? pl.curvature.toFixed(2) : x === "mil[:dominant]" ? mil.dominant : x === "ascii" ? P.render(d) : x === "latex" ? latex(e.einsum) : x === "eval[:output].join(', ')" ? e.output.join(", ") : x === "result_str" ? result
        : x.indexOf("mil[:decomposition].first(3)") === 0 ? mil.decomposition.slice(0, 3).map(function (q) { return "- **" + q.name + "**（関連度 " + q.score.toFixed(3) + "）: " + q.theory; }).join("\n") : x === "format('%.4f', place[:perelman_f])" ? pl.perelman_f.toFixed(4) : x.indexOf("place[:ricci_collapsed] ?") === 0 ? (pl.ricci_collapsed ? "有限時間特異点へ収束（幾何化）する" : "安定に発展する") : null;
    });
  }
  /* Ruby のプログラム (bada_ruby の Diagram を組み立て直して計算する) */
  function code(d, drawing) {
    var L = ["# Auto-generated by Bada::Penrose from a drawn diagram."]; if (drawing) L.push("#   " + String(drawing).replace(/\n/g, " / "));
    L.push("#   einsum: " + P.einsumString(d), "require \"bada/penrose/diagram\"", "require \"bada/penrose/evaluator\"", "include Bada::Penrose", "", "diagram = Diagram.build do");
    d.nodes.forEach(function (n, name) { L.push("  tensor " + inspect(name) + ", legs: " + n.legs + (n.value != null ? ", value: " + inspect(n.value) : "")); });
    d.wires.forEach(function (w) { L.push("  contract " + inspect(w.a) + ", " + inspect(w.b)); });
    d.frees.forEach(function (f) { L.push("  free " + inspect(f.slot) + ", " + inspect(f.label)); });
    d.decorators.forEach(function (x) { L.push(x.type === "nabla" ? "  nabla " + inspect(x.target) + ", " + inspect(x.label) : x.type === "partial" ? "  partial " + inspect(x.target) + ", " + inspect(x.label) : x.type === "integral" ? "  integral " + inspect(x.label) : "  " + (x.type === "sym" ? "symmetrize " : "antisymmetrize ") + x.target.map(function (t) { return inspect(t); }).join(", ")); });
    L.push("end", "", "result = Evaluator.evaluate(diagram)", "puts result[:einsum]", "p result[:result]"); return L.join("\n");
  }
  /* bada_ruby なしで動く、総和だけの Ruby の関数 */
  function standalone(d) {
    var r = P.resolve(d), specs = []; d.nodes.forEach(function (n, name) { specs.push("  # " + name + "_{" + r.assignment.get(name).join(" ") + "}" + (n.value != null ? " = " + inspect(n.value) : "")); });
    return fill(heredoc(Y.source("codegen"), "RUBY"), function (x) { return x === "diagram.einsum_string" ? P.einsumString(d) : x === "node_specs.join(\"\\n\")" ? specs.join("\n") : null; });
  }
  /* 自動解答 */
  function ask(d, question) {
    var e = P.evaluate(d), mil = Y.decompose(String(question) + " " + e.einsum);
    return ["── ペンローズ図式 自動解答 (Bada/Ruby) ──", "図式: " + P.einsumString(d), "数値解: " + answerValue(e), "質問: " + question, "", "解答: この図式は " + (e.output.length ? "自由添字 " + e.output.join(",") + " を持つテンソル" : "スカラー") + "を、結ばれた線（縮約）に沿ったアインシュタイン総和として計算する。", "主たる理論的背景は " + mil.dominant + "（ガンマ関数の大域的部分積分多様体を起点）。"].concat(e.notes.map(function (n) { return "注: " + n; })).join("\n");
  }
  /* 絵記号のパレット — 表も、表示の文も、原本 penrose/palette.rb から取り出す */
  function rbStr(x) { return x.replace(/\\(.)/g, "$1"); }
  var PAL = Y.source("palette"), GLYPHS = [];
  PAL.replace(/^ {8}(\w+): \{([\s\S]*?)^ {8}\}/gm, function (_, key, body) {
    function f(n) { var m = body.match(new RegExp(n + ': "((?:[^"\\\\]|\\\\.)*)"')); return m ? rbStr(m[1]) : ""; }
    var gl = []; ((body.match(/glyph: \[([\s\S]*?)\], token:/) || ["", ""])[1]).replace(/"((?:[^"\\]|\\.)*)"/g, function (_, x) { gl.push(rbStr(x)); return ""; });
    GLYPHS.push({ key: key, glyph: gl, token: f("token"), name: f("name"), math: f("math"), meaning: f("meaning") }); return "";
  });
  function palette() {
    var lines = []; (PAL.match(/def render([\s\S]*?)out\.join/) || ["", ""])[1].replace(/out << "((?:[^"\\]|\\.)*)"/g, function (_, x) { lines.push(x); return ""; });
    var eachAt = lines.findIndex(function (x) { return x.indexOf("#{g[:name]}") >= 0; }), out = lines.slice(0, 3);
    if (eachAt < 0) return "";
    GLYPHS.forEach(function (g) {
      out.push(""); out.push("● " + g.name + "   [" + g.key + "]   描画トークン: " + inspect(g.token)); out.push("    " + g.math);
      g.glyph.forEach(function (l) { out.push("      " + l); }); out.push("    → " + g.meaning);
    });
    return out.concat(lines.slice(lines.length - 3).map(rbStr)).join("\n");
  }
  var api = { GLYPHS: GLYPHS, palette: palette, paper: paper, code: code, standalone: standalone, ask: ask, inspect: inspect, g6: g6, heredoc: heredoc };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaMostikStudio = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
