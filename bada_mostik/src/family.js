/*
 * family.js — Bada の GPT 関係のアプリを、BadaMostik に結合する
 *
 * BadaMostik には、BadaGPT・BadaClaude・未知事前エンジンが入っている (link.js)。ここでは、残りの 3 つを結合する。
 *
 *   BadaGPT道場          (bada_gpt_dojo/index.html の中のスクリプトを、そのまま使う)
 *       トークン化・自己注意・次トークン予測・意図解析・アプリ錬成・量子 Bada の、6 段階の応答の開示
 *   ζ-Entropy BadaGPT    (vendor/zeta_engine.js・vendor/zeta_responder.js。ブランチ claude/gamma-function-agi-design の
 *                         bio_medicine/omega_badagpt/www/engine.js・respond.js を、そのまま置いたもの)
 *       資料の文を ζ-Zipf の重みで検索して答えを組み立てる質問応答と、ゼータ分布のエントロピーを温度にした文の生成
 *   Omega-Gamma Agent    (ブランチ claude/gamma-function-agi-download の omega_gamma_agent_pkg。Python を JavaScript に移した)
 *       ガンマ関数の漸化 Γ(s+1) = s·Γ(s) を注意の重みに使う、検索とテンプレートの応答
 *
 * どれも言語モデルではない (元のアプリの説明にも、そう書いてある)。元のソースは書き換えず、関数の中に閉じ込めて動かす
 * (画面の部品や保存領域には、その場かぎりの代わりを渡す)。使うときに初めて組み立てる。
 */
(function (global) {
  "use strict";
  var SRC = global.BADA_FAMILY_SRC || null, cache = {};
  function source(name) {
    if (SRC && SRC[name]) return SRC[name];
    var fs = require("fs"), path = require("path");               // Node (テスト) では、ファイルから読む
    if (name === "quantos") { var k = fs.readFileSync(path.join(__dirname, "..", "..", "bada_quantos", "index.html"), "utf8").match(/\nfunction qkInterpret\(src\)\{[\s\S]*?\n\}\n/); return k ? k[0] : ""; }
    if (name === "dojo") { var m = fs.readFileSync(path.join(__dirname, "..", "..", "bada_gpt_dojo", "index.html"), "utf8").match(/<script>([\s\S]*)<\/script>/); return m ? m[1] : ""; }
    return fs.readFileSync(path.join(__dirname, "..", "vendor", name === "zeta" ? "zeta_engine.js" : "zeta_responder.js"), "utf8");
  }
  // 画面の部品の代わり: 何を呼ばれても、何もせずに自分に似たものを返す
  function stubEl() {
    return new Proxy({ style: {}, classList: { add: function () { }, remove: function () { }, toggle: function () { }, contains: function () { return false; } }, value: "", textContent: "", innerHTML: "" }, {
      get: function (t, p) {
        if (p in t) return t[p];
        if (p === "querySelectorAll" || p === "children") return p === "children" ? [] : function () { return []; };
        if (p === "addEventListener" || p === "removeEventListener" || p === "focus") return function () { };
        if (p === "getAttribute") return function () { return "0"; };
        if (typeof p === "symbol") return undefined;
        return function () { return stubEl(); };
      },
      set: function (t, p, v) { t[p] = v; return true; }
    });
  }
  function dojo() {
    if (cache.dojo) return cache.dojo;
    var mem = {}, doc = { getElementById: function () { return stubEl(); }, createElement: function () { return stubEl(); }, querySelectorAll: function () { return []; }, querySelector: function () { return stubEl(); }, addEventListener: function () { }, removeEventListener: function () { }, body: stubEl() };
    var store = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; } };
    var names = ["gptTokenize", "tfTrain", "transformerPredict", "intentDetect", "gptPipeline", "appForge", "railsScaffold", "badaInterpret"];
    var f = new Function("document", "window", "localStorage", "setTimeout", "setInterval", "clearInterval", "alert", "navigator", "location",
      source("dojo") + "\nreturn {" + names.map(function (n) { return n + ": typeof " + n + " === 'function' ? " + n + " : null"; }).join(", ") + "};");
    cache.dojo = f(doc, { addEventListener: function () { }, removeEventListener: function () { }, document: doc, localStorage: store }, store, function (fn) { try { fn(); } catch (e) { } return 0; }, function () { return 0; }, function () { }, function () { }, { userAgent: "", clipboard: null }, { hash: "", search: "", href: "" });
    return cache.dojo;
  }
  // Bada QuantOS の擬似量子カーネル (qkInterpret)。元のソースから、その関数だけを書き換えずに取り出して動かす
  function quantos(program) { if (!cache.quantos) cache.quantos = new Function(source("quantos") + "\nreturn qkInterpret;")(); return cache.quantos(String(program || "")); }
  function zeta() { return cache.zeta || (cache.zeta = new Function(source("zeta") + "\nreturn Bada;")()); }
  function responder() { return cache.responder || (cache.responder = new Function("module", source("responder") + "\nreturn Responder;")(undefined)); }

  /* ── Omega-Gamma Agent (Python から移したもの) ──
   * 知識片ごとに、質問と重なる反応語の数 n から s = 0.5 + n で始め、漸化 Γ(s+1) = s·Γ(s) を steps 回かける
   * (重みの対数に log s を足して、s を 1 進める)。重みの対数を温度 2 の softmax にかけたものが、注意の分布になる */
  function overlap(question, keys) {
    var q = String(question || "").toLowerCase(), n = 0;
    (keys || []).forEach(function (k) {
      var kl = String(k).toLowerCase();
      if (/^[\x00-\x7f]+$/.test(kl)) { if (new RegExp("(^|[^a-z0-9])" + kl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z0-9])").test(q)) n++; }
      else if (q.indexOf(kl) >= 0) n++;
    });
    return n;
  }
  function gammaRank(question, kb, steps) {
    steps = steps == null ? 3 : steps;
    var st = (kb || []).map(function (k, i) { var n = overlap(question, k.keys); return { i: i, item: k, overlap: n, s: 0.5 + n, lw: 0 }; });
    for (var t = 0; t < steps; t++) st.forEach(function (x) { var s = x.s > 1e-9 ? x.s : 1e-9; x.lw += Math.log(Math.abs(s)); x.s = s + 1; });
    var logits = st.map(function (x) { return x.lw / 2; }), m = Math.max.apply(null, logits.concat([-Infinity])), ex = logits.map(function (l) { return Math.exp(l - m); }), z = ex.reduce(function (a, b) { return a + b; }, 0);
    return st.map(function (x, i) { return { item: x.item, overlap: x.overlap, p: z ? ex[i] / z : 0, i: x.i }; }).sort(function (a, b) { return b.p - a.p || a.i - b.i; });
  }
  var GAMMA_KB = [
    { keys: ["gamma", "ガンマ", "関数", "部分積分", "多様体", "manifold"], text: "ガンマ関数 Γ(s)=∫_0^∞ t^{s-1}e^{-t}dt に部分積分を施すと大域的漸化 Γ(s+1)=s·Γ(s) が得られます。本エージェントはこの漸化を注意の重み更新に使います。" },
    { keys: ["bada", "言語", "language", "omega"], text: "Bada は本リポジトリの作用素環プログラミング言語です。このエージェントは、その思想を骨組みにしたものです。" },
    { keys: ["agi", "chatgpt", "ai", "知能", "思考"], text: "これは AGI でも ChatGPT でもありません。ローカルで動く決定論的な検索＋テンプレート応答エンジンで、ガンマ漸化を注意重みに用いる研究用の骨組みです。" },
    { keys: ["hello", "hi", "こんにちは", "はじめまして", "help", "使い方"], text: "こんにちは。質問を入力すると、知識片の中から、ガンマ多様体上の注意の重みが最大のものを根拠に応答します。" }
  ];
  // 質問に答える。kb を足すと (たとえば技法集)、元の 4 つの知識片と合わせて順位を付ける
  function gammaAsk(question, extra) {
    var kb = GAMMA_KB.concat(extra || []), r = gammaRank(question, kb, 3), best = r[0];
    return { ranked: r, answer: best && best.overlap > 0 ? best.item.text : "", found: !!(best && best.overlap > 0) };
  }

  var MEMBERS = [
    { id: "mostik", name: "Mostik (橋)", from: "bada_meeting", role: "会議の決定を、アプリ本体・ビルド一式・論文にする" },
    { id: "gpt", name: "BadaGPT", from: "bada_gpt", role: "検算役。見積りと式を、厳密な有理数で計算し直す" },
    { id: "claude", name: "BadaClaude", from: "bada_claude", role: "製作役。Bada のプログラムを実行して、アプリを組み立てる" },
    { id: "prior", name: "未知事前エンジン", from: "bada_mostik/vendor/unknown_prior_engine.js", role: "判定役 (予知プラグイン)。命題を 証明 / 反証 / 不明 に分ける" },
    { id: "dojo", name: "BadaGPT道場", from: "bada_gpt_dojo", role: "応答の 6 段階 (トークン化 → 意図 → 計画 → 生成 → 検証 → 応答) の開示、アプリ錬成、量子 Bada" },
    { id: "zeta", name: "ζ-Entropy BadaGPT", from: "bio_medicine/omega_badagpt (別ブランチ)", role: "参考文献の文を ζ-Zipf の重みで検索して、質問に答える。Claude との会議に、要望に関連する箇所を渡す" },
    { id: "gamma", name: "Omega-Gamma Agent", from: "omega_gamma_agent_pkg (別ブランチ。Python から移した)", role: "ガンマ関数の漸化を注意の重みにして、技法集と知識片に順位を付ける" },
    { id: "quantos", name: "Bada QuantOS の擬似量子カーネル", from: "bada_quantos", role: "量子ビット 8 個までの状態を、H・X・Z・CNOT で模擬する。BadaMostik の擬似量子の模擬の、突き合わせの相手" },
    { id: "tech", name: "技法集", from: "bada_mostik/src/techniques.js", role: "ソースコードの技法 (見本と検算つき) を、要望の言葉で選ぶ" },
    { id: "council", name: "Claude との会議", from: "bada_mostik/src/council.js", role: "利用者の API キーで Claude を呼び、3 つの役で議論して、アプリを作る (言語モデルはこれだけ)" }
  ];
  var NOTE = "(言語モデルではありません。このアプリの中で動き、通信しません。)";
  function pct(p) { return (p * 100).toFixed(1) + "%"; }

  /* 会議のプラグイン (/dojo・/zeta・/gamma・/family)
   *   ctx.refs() → [{name, text}] 保存してある参考文献   ctx.tech → 技法集 (LIST) */
  function plugins(ctx) {
    ctx = ctx || {};
    var refs = function () { try { return (ctx.refs ? ctx.refs() : []) || []; } catch (e) { return []; } };
    return [
      { id: "dojo", name: "BadaGPT道場", description: "応答の 6 段階を開示する。/dojo ベル状態を作って、/dojo 錬成 Book title:string を管理するアプリ、/dojo 予測 qubit q0 q1 H、/dojo 量子 (改行は ; で)",
        onCommand: function (args) {
          var t = String(args || "").trim(), D = dojo(), m;
          if (!t) return "BadaGPT道場につながっています。" + NOTE + "\n  /dojo <文> — トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答 の 6 段階を開示\n  /dojo 錬成 <要望> — アプリ錬成 (5 手)\n  /dojo 予測 <文> — 次トークン予測と自己注意\n  /dojo 量子 qubit q0 q1; H q0; CNOT q0 q1; state — 量子 Bada を実行";
          if ((m = t.match(/^(?:錬成|forge)\s+([\s\S]+)$/i))) { var f = D.appForge(m[1]); return "アプリ錬成: " + f.kind + (f.name ? " (" + f.name + ")" : "") + "\n" + (f.steps || []).join("\n") + (f.code ? "\n\n" + f.code : ""); }
          if ((m = t.match(/^(?:予測|predict)\s+([\s\S]+)$/i))) { D.tfTrain("qubit q0 q1\nH q0\nCNOT q0 q1\nmeasure\n" + m[1]); var p = D.transformerPredict(m[1], 5); return "次トークン予測 (文脈: " + m[1] + ")\n" + p.preds.map(function (x) { return "  " + x.w + "  " + pct(x.p); }).join("\n") + "\n自己注意の行の合計: " + p.attn.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0).toFixed(3); }).join(" "); }
          if ((m = t.match(/^(?:量子|bada|quantum)\s+([\s\S]+)$/i))) return D.badaInterpret(m[1].replace(/\s*;\s*/g, "\n"));
          var r = D.gptPipeline(t);
          return r.stages.map(function (s, i) { return (i + 1) + ". " + s.name + (s.detail != null ? "\n   " + String(s.detail).replace(/\n/g, "\n   ") : ""); }).join("\n") + "\n\n応答:\n" + r.reply;
        } },
      { id: "zeta", name: "ζ-Entropy BadaGPT", description: "保存してある参考文献を読んで、質問に答える (ζ-Zipf 検索)。/zeta 散布図の読み方、/zeta 要約して、/zeta 数式、/zeta 続きを予知",
        onCommand: function (args) {
          var t = String(args || "").trim(), fs = refs().map(function (r) { return { name: r.name, kind: r.kind || "text", text: r.text }; });
          if (!t) return "ζ-Entropy BadaGPT につながっています。" + NOTE + " 参考文献 " + fs.length + " 件を読みます" + (fs.length ? " (" + fs.map(function (f) { return f.name; }).join("、") + ")" : " (参考文献を追加すると、その内容から答えます)") + "。\n  /zeta <質問> — 関連する文を抜き出して答える\n  /zeta 要約して・/zeta 数式・/zeta レビュー・/zeta 続きを予知";
          var local = null; try { local = zeta().generate(fs.map(function (f) { return f.text; }).join("\n").slice(0, 200000), t, { maxTokens: 60 }); } catch (e) { local = null; }
          return responder().answer(t, fs, local && local.telemetry ? local : null) + "\n\n" + NOTE + " 答えは、資料の文の抜き出しです。「予知」は、資料の語の並びから作った文で、未来の予知ではありません。";
        } },
      { id: "gamma", name: "Omega-Gamma Agent", description: "ガンマ関数の漸化 Γ(s+1)=s·Γ(s) を注意の重みにして、技法集と知識片に順位を付ける。/gamma 家計のグラフを作りたい、/gamma これは AGI なの？",
        onCommand: function (args) {
          var t = String(args || "").trim(), extra = ctx.tech ? ctx.tech.LIST.map(function (x) { return { keys: x.keys, text: "技法「" + x.name + "」: " + x.idea + "。仕組み: " + x.how }; }) : [];
          if (!t) return "Omega-Gamma Agent につながっています。これは AGI ではありません。" + NOTE + " 知識片 " + (GAMMA_KB.length + extra.length) + " 個 (元の 4 個と、技法集 " + extra.length + " 個) に、ガンマ漸化の注意の重みで順位を付けます。\n  /gamma <質問>";
          var r = gammaAsk(t, extra);
          return "注意の分布 (s = 0.5 + 重なった反応語の数 から、漸化を 3 回。温度 2 の softmax):\n" + r.ranked.slice(0, 5).map(function (x) { return "  " + pct(x.p) + "  (重なり " + x.overlap + ") " + x.item.text.slice(0, 44) + "…"; }).join("\n") +
            "\n\n" + (r.found ? "答え: " + r.answer : "その質問に重なる反応語を持つ知識片が、ありませんでした (重みは一様です)。") + "\n\n" + NOTE + " これは AGI ではありません。";
        } },
      { id: "family", name: "Bada の GPT 一家", description: "BadaMostik に結合してあるエンジンの一覧。/family",
        onCommand: function () {
          return ["BadaMostik に結合してあるもの (" + MEMBERS.length + " 個):", ""].concat(MEMBERS.map(function (m) { return "  ● " + m.name + " — " + m.role + "\n      元: " + m.from; }),
            ["", "言語モデルは「Claude との会議」(利用者の API キー) だけです。ほかは、このアプリの中で動く決定論的なプログラムで、通信しません。", "「Bada AGI」という名前のアプリは、リポジトリに見つかりませんでした。名前に AGI を含むのは Omega-Gamma Agent (ブランチ claude/gamma-function-agi-*) で、その説明にも「AGI ではありません」とあります。"]).join("\n");
        } }
    ];
  }
  // 参考文献のうち、要望に関連する文 (ζ-Zipf 検索)。Claude との会議に渡す → [{s, src}]
  function relevant(request, refs, topK) {
    var fs = (refs || []).filter(function (r) { return r && r.text; }).map(function (r) { return { name: r.name, text: String(r.text).slice(0, 400000) }; });
    if (!fs.length) return [];
    var r = responder().retrieve(fs, request, topK || 12);
    return r.keys.length ? r.hits.filter(function (h) { return h.sc > 0; }).map(function (h) { return { s: h.s, src: h.src }; }) : [];
  }

  var api = { MEMBERS: MEMBERS, quantos: quantos, dojo: dojo, zeta: zeta, responder: responder, gammaRank: gammaRank, gammaAsk: gammaAsk, overlap: overlap, plugins: plugins, relevant: relevant };
  global.BadaMostikFamily = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
