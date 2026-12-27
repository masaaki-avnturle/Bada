/* Bada Penrose Studio — 計算のつなぎ (画面は ui.html)
 *
 * bada_ruby の、Bada 言語で書いた PenroseStudio (bada/lib/engines.bada・core.bada・manifold.bada と bada/app/unknown_engine.bada) を、
 * 原本のまま読んで、Bada 言語の処理系 (bada_mostik/src/badalang.js) で実行する。
 * ネイティブの部品は、JavaScript に移したものをつなぐ (どれも、bada_mostik/src のもの。写しは持たず、ビルドのときに取り込む):
 *   Penrose → penrose.js   Manifold・Entropy・Special・Info → yamaguchi.js   Prover・Basal → prover.js
 * 通信・保存はしない。
 */
(function (global) {
  "use strict";
  function req(g, p) { return global[g] || (typeof require === "function" ? require(p) : null); }
  var M = "../../bada_mostik/src/", Penrose = req("BadaMostikPenrose", M + "penrose.js"), Y = req("BadaMostikYamaguchi", M + "yamaguchi.js"), Studio = req("BadaMostikStudio", M + "studio.js"), BadaLang = req("BadaMostikBadaLang", M + "badalang.js"), Prover = req("BadaMostikProver", M + "prover.js");
  var VERSION = "1.0.0";
  var FILES = { "lib/core.bada": "bada_core", "lib/manifold.bada": "bada_manifold", "lib/engines.bada": "bada_engines", "app/unknown_engine.bada": "bada_app" };
  function source(path) { return FILES[path] ? Y.source(FILES[path]) : null; }
  var IMPORTS = 'import "lib/core.bada"\nimport "lib/manifold.bada"\nimport "lib/engines.bada"\n';
  // 原本のアプリ本体から、def 名(…) … end を、そのまま取り出す
  function def(name) { var m = Y.source("bada_app").match(new RegExp("^def " + name + "\\([^)]*\\)\\n[\\s\\S]*?^end$", "m")); return m ? m[0] : ""; }
  /* Bada のプログラムを実行する → { ok, out: [行], imported, libraries, steps, error }。opts: { seed (情報生成エンジンの種。既定 1), maxSteps } */
  function run(program, opts) {
    opts = opts || {}; var seed = opts.seed == null ? 1 : opts.seed, r = { ok: false, out: [], program: String(program) };
    function xlx(x) { return x <= 0 ? 0 : x * Math.log(x); }
    function int(n) { return n == null ? 5 : Math.trunc(n); }
    var modules = {
      Penrose: { compute: function (d) { return Penrose.evaluate(Penrose.parse(String(d), {})).einsum; } },
      Manifold: { xi: function (t) { return Y.invariant(String(t)).invariant; }, entropy: function (t) { return Y.entropy(String(t)); }, perelman: function (t) { return Y.invariant(String(t)).manifold_integral; } },
      Entropy: { of: function (t) { return Y.entropy(String(t)); } },
      Special: { gamma: function (x) { return Y.gamma(x); }, beta: function (p, q) { return Y.beta(p, q); }, zeta_gauge: function (p, q, x) { var lx = Math.log(x); return Math.abs(lx) < 1e-15 ? Infinity : Y.beta(p, q) / lx; } },
      Info: { render: function (q) { return Y.infoRender(String(q), { seed: seed }); } },
      Prover: { render: function (q, n) { return Prover.render(String(q), int(n)); }, count: function (q, n) { return Prover.imagine(String(q), int(n)).length; } },
      Basal: { deliberate: function (q, n) { return Prover.deliberateRender(String(q), { seed: 42, count: int(n) }); }, select: function () { return Prover.select([].slice.call(arguments)); } }
    };
    try { var x = BadaLang.run(r.program, { load: source, modules: modules, natives: { right_act: function (a, b) { return Math.exp(-xlx(Math.abs(Number(b)) + 1e-6)); } }, maxSteps: opts.maxSteps || 500000 }); r.out = x.out; r.imported = x.imported; r.libraries = x.libraries; r.steps = x.steps; r.ok = true; }
    catch (e) { r.error = e.message; }
    return r;
  }
  // 絵記号を Engines.penrose に渡す、Bada のプログラム
  function penroseProgram(drawing) { return IMPORTS + 'print Core.rule("ペンローズ絵記号 自動計算")\nprint Engines.penrose(' + JSON.stringify(String(drawing)) + ")"; }
  function demoProgram() { return IMPORTS + def("demo_penrose") + "\ndemo_penrose()"; }
  // アプリ本体 (未知事前エンジン)。質問が無ければ、原本をそのまま
  function appProgram(question) { return question ? IMPORTS + def("analyze") + "\n" + def("demo_penrose") + "\nanalyze(" + JSON.stringify(String(question)) + ')\nprint ""\ndemo_penrose()' : Y.source("bada_app"); }
  /* 箱の値を読む。1 行に 1 つ、A=[[1,2],[3,4]] の形 → { values, error } */
  function parseValues(text) {
    var values = {}, error = null;
    String(text || "").split(/\n|\s+(?=\S=)/).forEach(function (line) { line = line.trim(); if (!line || error) return; var m = line.match(/^(\S)\s*=\s*([\s\S]+)$/); if (!m) { error = "「" + line + "」を読めません。A=[[1,2],[3,4]] のように書いてください。"; return; } try { values[m[1]] = JSON.parse(m[2]); } catch (e) { error = "箱 " + m[1] + " の値を読めません。数の並びを [ ] で囲んで書いてください。"; } });
    return { values: values, error: error };
  }
  /* 絵記号と値から、図式を作って計算する → { ok, diagram, einsum, output, result, notes, render, error } */
  function compute(drawing, valuesText) {
    var pv = parseValues(valuesText); if (pv.error) return { ok: false, error: pv.error };
    try { var d = Penrose.parse(String(drawing).replace(/\s+$/, ""), pv.values); if (!d.nodes.size) return { ok: false, error: "箱 [X] が見つかりません。例: i-[A]-[B]-j" }; var e = Penrose.evaluate(d); return { ok: true, diagram: d, einsum: e.einsum, output: e.output, result: e.result, notes: e.notes, render: Penrose.render(d), drawing: String(drawing).replace(/\s+$/, "") }; }
    catch (err) { return { ok: false, error: "計算できません: " + err.message }; }
  }
  function computeText(drawing, valuesText) { var c = compute(drawing, valuesText); if (!c.ok) return c.error; return [c.render, "添字の式: " + c.einsum, "結果: " + (c.result == null ? "(記号式だけ。箱の値を書くと、数値を計算します)" : JSON.stringify(c.result))].concat(c.notes.map(function (n) { return "注: " + n; })).join("\n"); }
  // 論文・Ruby のプログラム・単独で動く Ruby の関数・自動解答
  function document(kind, drawing, valuesText, question) {
    var c = compute(drawing, valuesText); if (!c.ok) return c.error;
    try { return kind === "paper" ? Studio.paper(c.diagram, { question: question || null }) : kind === "code" ? Studio.code(c.diagram, c.drawing) : kind === "standalone" ? Studio.standalone(c.diagram) : Studio.ask(c.diagram, question || "これは何を計算している？"); }
    catch (err) { return "作れません: " + err.message; }
  }
  /* 図式を、画面に描くための配置 → { boxes: [{ name, x, y }], wires: [{ a, b, label }], frees: [{ box, label, side }] } */
  function layout(d) {
    var names = Array.from(d.nodes.keys()), boxes = names.map(function (n, i) { return { name: n, x: 90 + i * 110, y: 70, legs: d.nodes.get(n).legs }; }), at = {}; boxes.forEach(function (b) { at[b.name] = b; });
    var count = {}, wires = d.wires.map(function (w, k) { return { a: w.a[0], b: w.b[0], label: "k" + (k + 1) }; }), frees = d.frees.map(function (f) { var n = f.slot[0]; count[n] = (count[n] || 0) + 1; return { box: n, label: f.label, k: count[n] - 1 }; });
    return { boxes: boxes, wires: wires, frees: frees, width: 180 + Math.max(0, names.length - 1) * 110, height: 140 };
  }
  var EXAMPLES = [
    { name: "行列の積", drawing: "i-[A]-[B]-j", values: "A=[[1,2],[3,4]]\nB=[[5,6],[7,8]]" },
    { name: "内積", drawing: "[A]-[B]", values: "A=[1,2,3]\nB=[4,5,6]" },
    { name: "3 つの行列の積", drawing: "i-[A]-[B]-[C]-j", values: "A=[[1,2],[3,4]]\nB=[[0,1],[1,0]]\nC=[[2,0],[0,2]]" },
    { name: "縦の線でつなぐ", drawing: "i-[A]\n   |\n  [B]-j", values: "A=[[1,2],[3,4]]\nB=[[5,6],[7,8]]" },
    { name: "記号式だけ (値なし)", drawing: "i-[A]-[B]-j", values: "" }
  ];
  var LIMITS = [
    "Bada 版 (Engines.penrose) が出すのは、添字の式までです。原本がそうなっています。数値・論文・プログラムは、同じ図式を、JavaScript に移した PenroseStudio で計算しています。",
    "Bada 言語の処理系は、原本の 4 つのファイルで使う文法だけの、小さなものです。指令オブジェクト (<- -< >- の方言)・配列と辞書・loop・外部の言語の import は使えません。",
    "論文は、図式と数値を、原本の雛形に埋めたものです。新しい定理や証明は含みません。",
    "アプリ本体の「証明」は、質問の文字の統計から作る、型どおりの命題です。本物の未解決問題を解くものではありません。「大脳基底核」は、数個の式の模型で、本物の脳の再現ではありません。",
    "情報生成エンジンは、種を決めて動かします。原本は、実行のたびに違う乱数を使うので、その部分の文は、原本と同じにはなりません。",
    "このアプリは、通信をしません。入力した内容は、どこにも送られず、保存もされません。"
  ];
  var api = { VERSION: VERSION, FILES: FILES, source: source, IMPORTS: IMPORTS, def: def, run: run, penroseProgram: penroseProgram, demoProgram: demoProgram, appProgram: appProgram, parseValues: parseValues, compute: compute, computeText: computeText, document: document, layout: layout, palette: function () { return Studio.palette(); }, GLYPHS: Studio.GLYPHS, EXAMPLES: EXAMPLES, LIMITS: LIMITS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else global.BadaPenroseStudio = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
