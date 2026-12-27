#!/usr/bin/env node
/* build.js — BadaMostik の自己完結の index.html を作る。  --check: index.html が最新か確認する (CI 用)
 *
 * BadaMostik は、3 つのアプリの src/ をそのまま取り込んで組み立てる (写しは持たない):
 *   bada_meeting/src  — 思念会議と Mostik (画面 ui.html もここのもの)
 *   bada_gpt/src      — BadaGPT の計算エンジンと対話層
 *   bada_claude/src   — BadaClaude の Bada 処理系・頭脳 (brain / lab / semantic)・証明ラボ・知識ベース
 * 未知事前エンジン (vendor/unknown_prior_engine.js) は、別のブランチにある最新版をそのまま置いたもの (vendor/ORIGIN.md)。
 * そこに接続層 bada_mostik/src/link.js を足し、画面には下の PATCHES を当てる。
 * 各 PATCH は「元の画面に、その文字列がちょうど決まった回数ある」ことを確かめてから置き換えるので、
 * bada_meeting の画面が変わって当てられなくなった場合は、黙って壊れずにここで止まる。 */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), repo = path.join(root, "..");
const rdf = (...p) => fs.readFileSync(path.join(repo, ...p), "utf8");
const meet = f => rdf("bada_meeting", "src", f), gpt = f => rdf("bada_gpt", "src", f), claude = f => rdf("bada_claude", "src", f);
const dirTexts = dir => fs.readdirSync(dir).sort().map(f => fs.readFileSync(path.join(dir, f), "utf8"));
const lit = v => JSON.stringify(v).replace(/</g, "\\u003c");      // スクリプトの中に置いても </script> にならない形

// 思念会議が使うもの (bada_meeting/tools/build.js と同じ並び)
const mdir = path.join(repo, "bada_meeting", "src");
const meetingLibs = [rdf("bada_gui_ide", "www", "bada.js"), "var BADA_ZONE_LIB = " + lit(rdf("bada_gui_ide", "browser", "zone-lib.bada")) + ";",
  "var BADA_PLUGINS = " + lit(fs.readdirSync(path.join(mdir, "plugins")).filter(f => f.endsWith(".bada")).sort().map(f => fs.readFileSync(path.join(mdir, "plugins", f), "utf8"))) + ";",
  "var BADA_PREDICT_SEED = " + lit(dirTexts(path.join(mdir, "seed"))) + ";", gpt("engine.js"),
  ...["entropy.js", "agents.js", "meeting.js", "thought.js", "net.js", "telegraph.js", "acoustic.js", "zone.js", "p2p.js", "badaxp.js", "badapredict.js", "plugins.js", "mostik.js", "genai.js"].map(meet)];
// BadaGPT の対話層と BadaClaude。engine.js は最上位に関数を並べる書き方なので、ほかと名前がぶつからないよう関数で包む
const linkLibs = [gpt("chat.js"), "window.BadaEngine = (function () {\n" + claude("engine.js") + "\nreturn BadaEngine;\n})();", claude("lab.js"),
  "var BADA_CLAUDE_KB = " + lit(JSON.parse(claude("kb.json"))) + ";", "var BADA_CLAUDE_BRAIN = " + lit(claude("brain.bada") + claude("lab.bada") + claude("semantic.bada")) + ";",
  // 未知事前エンジンは window.BadaClaude という名前で自分を登録する書き方なので、関数で包んで BadaUnknownPrior という名前で受け取る
  "window.BadaUnknownPrior = (function (self, module) {\n" + fs.readFileSync(path.join(root, "vendor", "unknown_prior_engine.js"), "utf8") + "\nreturn self.BadaClaude;\n})({}, undefined);",
  // BadaClaude が実行する生成プログラムと、作るアプリの決まった部分 (見た目と動作)
  "var BADA_MOSTIK_DESCRIBE = " + lit(fs.readFileSync(path.join(root, "src", "describe.bada"), "utf8")) + ";",
  "var BADA_MOSTIK_MAKER = " + lit({ bada: fs.readFileSync(path.join(root, "src", "reader.bada"), "utf8") + "\n" + fs.readFileSync(path.join(root, "src", "maker.bada"), "utf8"), js: fs.readFileSync(path.join(root, "src", "app_runtime.js"), "utf8"), css: fs.readFileSync(path.join(root, "src", "app_runtime.css"), "utf8"),
    kinds: Object.fromEntries(fs.readdirSync(path.join(root, "src", "kinds")).filter(f => f.endsWith(".js")).sort().map(f => [f.slice(0, -3), fs.readFileSync(path.join(root, "src", "kinds", f), "utf8")])) }) + ";",
  fs.readFileSync(path.join(root, "src", "kinds.js"), "utf8"),
  // アプリの中で APK・EXE・deb を作るための土台 (前もって作ってある classes.dex と stub.exe、公開の署名の鍵) と、組み立ての部品
  "var BADA_MOSTIK_SHELL = " + lit({ dex: fs.readFileSync(path.join(root, "shell", "android", "classes.dex")).toString("base64"), stub: fs.readFileSync(path.join(root, "shell", "windows", "stub.exe")).toString("base64"),
    signer: JSON.parse(fs.readFileSync(path.join(root, "shell", "android", "signer.json"), "utf8")) }) + ";",
  fs.readFileSync(path.join(root, "src", "packager.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "pdf.js"), "utf8"),
  // GPT 関係のアプリの結合: 元のソースを、文字列のまま持つ (family.js が、使うときに関数の中で組み立てる)
  "var BADA_FAMILY_SRC = " + lit({ dojo: (fs.readFileSync(path.join(root, "..", "bada_gpt_dojo", "index.html"), "utf8").match(/<script>([\s\S]*)<\/script>/) || ["", ""])[1],
    quantos: (fs.readFileSync(path.join(root, "..", "bada_quantos", "index.html"), "utf8").match(/\nfunction qkInterpret\(src\)\{[\s\S]*?\n\}\n/) || [""])[0],
    zeta: fs.readFileSync(path.join(root, "vendor", "zeta_engine.js"), "utf8"), responder: fs.readFileSync(path.join(root, "vendor", "zeta_responder.js"), "utf8") }) + ";",
  "var BADA_REPO_CATALOG = " + lit(JSON.parse(fs.readFileSync(path.join(root, "vendor", "repo_catalog.json"), "utf8"))) + ";",
  fs.readFileSync(path.join(root, "src", "techniques.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "evolve.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "agent.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "quantum.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "vision.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "penrose.js"), "utf8"),
  // Yamaguchi Generator の雛形は、bada_ruby の原本から、そのまま取り出す
  "var BADA_YAMAGUCHI_SRC = " + lit(Object.fromEntries([["generator", "generator.rb"], ["millennium", "millennium.rb"], ["thurston", "thurston.rb"], ["paper", "penrose/paper.rb"], ["codegen", "penrose/codegen.rb"], ["palette", "penrose/palette.rb"], ["info", "info_engine.rb"], ["catastrophe", "catastrophe.rb"], ["bada_core", "../../bada/lib/core.bada"], ["bada_manifold", "../../bada/lib/manifold.bada"], ["bada_engines", "../../bada/lib/engines.bada"], ["bada_app", "../../bada/app/unknown_engine.bada"]].map(([k, f]) => [k, fs.readFileSync(path.join(root, "..", "bada_ruby", "lib", "bada", f), "utf8")]))) + ";",
  fs.readFileSync(path.join(root, "src", "yamaguchi.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "studio.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "badalang.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "prover.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "nn.js"), "utf8"),
  // Bada 言語のアプリとライブラリ (bada_ruby/bada/ の app・std・lib) は、原本から、そのまま取り出す
  "var BADA_LANG_SRC = " + lit(Object.fromEntries(["app", "std", "lib"].flatMap(d => fs.readdirSync(path.join(root, "..", "bada_ruby", "bada", d)).filter(f => f.endsWith(".bada")).sort().map(f => [d + "/" + f, fs.readFileSync(path.join(root, "..", "bada_ruby", "bada", d, f), "utf8")])))) + ";",
  fs.readFileSync(path.join(root, "src", "lang.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "galois.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "telepathy.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "family.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "company.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "council.js"), "utf8"),
  fs.readFileSync(path.join(root, "src", "link.js"), "utf8")];
const libs = meetingLibs.concat(linkLibs).join("\n");
if (/<\/script/i.test(libs)) throw new Error("libs must not contain </script");

// 画面への差分: [元の文字列, 置き換え, 回数]
const PATCHES = [
  // レポート・論文の投稿: 読み取った議題で会議を始める
  ['var text = $("compose").value.replace(/\\s+$/, ""); if (!text.trim()) return;',
   'var fc = BadaMostikLink.takeForced(), text = (fc ? fc.agenda : $("compose").value).replace(/\\s+$/, ""); if (!text.trim()) return;\n    var rp = fc || BadaMostikLink.agendaFrom(text, kind); if (rp) { note("Mostik (橋)", rp.label || "レポート", rp.note); if (!rp.ok) return; text = rp.agenda; kind = "agenda"; }', 1],
  ['<button class="ctl" id="agenda">新しい議題として送る <kbd>Ctrl+Shift+Enter</kbd></button>',
   '<button class="ctl" id="agenda">新しい議題として送る <kbd>Ctrl+Shift+Enter</kbd></button>\n      <label class="ctl" id="reportpick" style="cursor:pointer">📎 参考文献を追加 (PDF・Word・ソースコード・文書)<input type="file" id="reportfile" multiple style="display:none"></label>\n      <label class="ctl" id="imagepick" style="cursor:pointer">🖼 画像を調べる (図形・グラフ)<input type="file" id="imagefile" accept="image/*" multiple style="display:none"></label>\n    </div>\n    <div id="refs" hidden></div>\n    <div class="row" hidden>', 1],
  ['$("agenda").onclick = function () { say("agenda"); };',
   '$("agenda").onclick = function () { say("agenda"); };\n  BadaMostikLink.refsUI($("refs"), function (t) { note("Mostik (橋)", "参考文献", t); });\n  $("reportfile").onchange = function () { var list = Array.prototype.slice.call(this.files || []); this.value = "";\n    (function next() { var f = list.shift(); if (!f) return; if (f.size > 30e6) { note("Mostik (橋)", "参考文献", "「" + f.name + "」は大きすぎます (30 MB まで)。"); return next(); }\n      var fr = new FileReader(); fr.onload = function () { note("Mostik (橋)", "参考文献", BadaMostikLink.refAdd(f.name, new Uint8Array(fr.result)).note); next(); }; fr.onerror = next; fr.readAsArrayBuffer(f); })(); };\n  $("imagefile").onchange = function () { var list = Array.prototype.slice.call(this.files || []); this.value = "";\n    (function next() { var f = list.shift(); if (!f) return; var u = URL.createObjectURL(f), im = new Image();\n      im.onload = function () { var m = BadaMostikLink.vision.MAX_SIDE, k = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));\n        var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);\n        var t; try { t = BadaMostikLink.visionText(cx.getImageData(0, 0, cv.width, cv.height), f.name); } catch (e) { t = "「" + f.name + "」を読み取れませんでした: " + e.message; } note("Mostik (橋)", "画像", t); next(); };\n      im.onerror = function () { URL.revokeObjectURL(u); note("Mostik (橋)", "画像", "「" + f.name + "」は、画像として開けませんでした。"); next(); }; im.src = u; })(); };', 1],
  ["pack: BadaMostik.pack, unpack: function (obj) { return BadaMostik.unpack(obj, meeting); }", "pack: BadaMostikLink.wirePack, unpack: function (obj) { return BadaMostikLink.wireUnpack(obj, meeting); }", 1],
  ["var sp = BadaMostik.agendaSpec(draft.text); draft.text = BadaMostik.agendaText(sp);", "var sp = BadaMostik.agendaSpec(draft.text), th = BadaMostikLink.thoughtAgenda(draft.text, BadaMostik.agendaText(sp)); draft.text = th.text; sp = BadaMostik.agendaSpec(draft.text); if (th.kinds.length) note(\"Mostik (橋)\", \"思念波\", \"要望の文章は送らず、作るアプリの型を番号にして送ります: \" + th.kinds.map(function (n, i) { return n + \" (\" + th.names[i] + \")\"; }).join(\"・\"));", 1],
  ["<title>Bada 思念会議</title>", "<title>BadaMostik</title>", 1],
  ["<h1>Bada 思念会議</h1>", "<h1>BadaMostik</h1>", 1],
  ["badameeting:plugins", "badamostik:plugins", 2],
  // BadaGPT・BadaClaude・未知事前エンジン・橋を、思念会議のプラグイン (命令 /gpt /claude /prior /mostik、注記、議事録の節) として載せる
  ["plugins.addNative(BadaPredict.makePlugin(BADA_PREDICT_SEED));",
   "plugins.addNative(BadaPredict.makePlugin(BADA_PREDICT_SEED));\n  BadaMostikLink.plugins().forEach(function (p) { plugins.addNative(p); });", 1],
  // 製作: Mostik の成果物を、BadaGPT の検算と BadaClaude の再計算・封印の確認に通す
  ["setDelivery(BadaMostik.deliverables(meeting, app));", "setDelivery(BadaMostikLink.deliverables(meeting, app, { checkScript: checkScript, council: council }));", 1],
  // Claude の API キーがあれば、製作の前に、Claude が 3 つの役で要望を分析してアイデアを出し合い、エンジニア役がアプリ本体を作る
  ["var plan = BadaMostik.planOf(meeting), app = null, list = BadaGenAI.usable(providers());\n      if (list.length) {",
   "var plan = BadaMostik.planOf(meeting), app = null, list = BadaGenAI.usable(providers()), council = null, cl = list.filter(function (x) { return x.kind === \"anthropic\"; })[0];\n" +
   "      var tech = BadaMostikLink.techTalk(meeting); tech.turns.forEach(function (t) { note(t.name, t.label, t.text); });\n" +
   "      var comp = BadaMostikLink.companyTalk(meeting, cl && $(\"council\").checked); if (comp) comp.turns.forEach(function (t) { note(t.name, t.label, t.text); });\n" +
   "      if (cl && $(\"council\").checked) {\n" +
   "        $(\"status\").textContent = \"Claude と会議しています (要望を聞く → アイデア → 具現化 → 検討 → 部門の審議 → 経営層の決裁 → まとめ → 製作)…\";\n" +
   "        note(\"Mostik (橋)\", \"Claude との会議\", \"Claude (\" + (cl.model || BadaMostikCouncil.DEFAULT_MODEL) + \") が、プランナー・企画・エンジニアの役を順に務めて、要望を分析し、アイデアを出し合います。未知事前エンジンが、発言の中の式を作る前に判定します。最後にエンジニア役がアプリ本体を作り、検査と試運転に通るまで直します。要望・企画・参考文献の抜粋を api.anthropic.com に送ります。数分かかることがあります。\");\n" +
   "        council = await BadaMostikCouncil.run({ provider: cl, plan: plan, request: BadaMostikLink.requestOf(meeting), refs: BadaMostikLink.refTexts(), say: function (who, label, text) { note(who, label, text); }, judge: BadaMostikLink.foresee, tech: tech.block, hits: BadaMostikLink.refHits(meeting), company: comp ? { block: comp.block, cast: comp.cast } : null, checkCode: checkScript, verify: async function (html) { var v = BadaMostik.verifyApp(html, plan, checkScript); if (!v.ok) return v; var t = await BadaMostikCouncil.trialRun(html); return t.ok ? v : { ok: false, problems: t.problems }; } });\n" +
   "        app = council.app; $(\"aireport\").textContent = council.report.join(\"\\n\") + (app ? \"\" : \"\\n→ \" + council.error);\n" +
   "        if (!council.turns.length) note(\"Mostik (橋)\", \"Claude との会議\", \"Claude と会議できませんでした: \" + council.error + \" 同梱のエンジンで続けます。\");\n" +
   "      }\n      if (!app && list.length && !(council && council.turns.length)) {", 1],
  ["placeholder=\"sk-ant-…\" aria-label=\"Claude の API キー\"></label>\n  </div>",
   "placeholder=\"sk-ant-…\" aria-label=\"Claude の API キー\"></label>\n  </div>\n" +
   "  <div class=\"row\"><label class=\"note\"><input type=\"checkbox\" id=\"council\" checked> <b>Claude と会議する</b> — キーがあれば、Claude がプランナー (要望を聞く)・企画 (可能性のアイデア)・エンジニア (具現化するテクニック) の役で発言し、全員のアイデアから、エンジニア役がアプリ本体を作ります。要望・企画・参考文献の抜粋 (6 万文字まで) が api.anthropic.com に送られ、未知事前エンジンが発言の中の式を判定し、作ったアプリは検査と試運転に通るまで直します。Claude の API の利用料がかかります (1 回の会議で 8 回、手直しがあれば最大 13 回の呼び出し)。</label></div>", 1],

  // 成果物の表示: 封印とハッシュを確かめた結果 (受け取った成果物でも同じ) と、保存ボタン
  // 保存: パッケージ (バイト列) も保存できるように、接続層の save を通す。Android のアプリでは端末に書き込み、場所を表示する
  ['var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove();',
   'BadaMostikLink.save(name, data, type, function (msg) { if (msg) $("delivinfo").textContent = msg; });', 1],
  ["ビルド一式を GitHub のリポジトリに置いて Actions を実行すると、APK・EXE・AppImage / deb ができます。",
   "下の 📦 のボタンで、Android の APK・Windows の EXE・Ubuntu の deb をそのまま保存できます (このアプリの中で作ったもの。EXE と deb は既定のブラウザで開きます)。独自のウィンドウを持つ EXE・AppImage は、ビルド一式を GitHub Actions に通すと出来ます。", 1],
  ['ZIP の SHA-256: " + d.sha256.slice(0, 16) + "…";', 'ZIP の SHA-256: " + d.sha256.slice(0, 16) + "… " + BadaMostikLink.kitNote(d.files);', 1],
  ['["論文 (LaTeX)", d.name + "-paper.tex", d.files["paper/paper.tex"], "text/plain;charset=utf-8"]].forEach(',
   '["論文 (LaTeX)", d.name + "-paper.tex", d.files["paper/paper.tex"], "text/plain;charset=utf-8"]].concat(BadaMostikLink.downloads(d)).forEach(', 1],
  // 納品のたびに、成果物の欄の先頭に「作ったアプリ」の箱 (何が出来たか、作れなかったもの、その場で開くボタン) を出し、記録にも 1 行足す
  ['delivery = d; $("deliv").hidden = false; var box = $("delivbtns"); box.textContent = "";',
   'var fresh = !!d && (!delivery || delivery.sha256 !== d.sha256); delivery = d; $("deliv").hidden = false; var box = $("delivbtns"); box.textContent = "";\n    BadaMostikLink.present(d, $("deliv"), fresh ? function (t) { note("Mostik (橋)", "納品", t); } : null, function (d2) { setDelivery(d2); try { node.put(delivUrl(), JSON.stringify({ name: d2.name, source: d2.source, files: d2.files })); } catch (e) { } });', 1],
  ["議題を書いて Ctrl+Enter を押すと、企画・プランナー・アプリケーションエンジニアが会議を始めます。",
   "議題を書いて Ctrl+Enter を押すと、企画・プランナー・アプリケーションエンジニアが会議を始めます。決定すると、BadaClaude がアプリ本体を作り、BadaGPT・BadaClaude・未知事前エンジンが見積りを検算します。相談は /gpt・/claude・/prior、接続の状態は /mostik です。", 1],
  ['<dialog id="ai">\n  <b>生成 AI (外部の API キー) — エンジニアがアプリ本体を作るときに使う</b>',
   '<dialog id="ai">\n  <b>つないである AI (このアプリの中で動く。キーも通信も要らない)</b>\n' +
   '  <p class="note" id="linkinfo"><b>BadaGPT</b> — 検証役: 見積りと日程を厳密な有理数で検算し、APK・EXE・Ubuntu 向けのビルド一式を検査して、証明書を封印します (命令 <kbd>/gpt</kbd>)。<br>' +
   '<b>BadaClaude</b> — 製作と照合の役: 企画が決まると、Bada の生成プログラムでアプリ本体を作ります。見積りも Bada で計算し直し、論文の封印を確かめます (命令 <kbd>/claude</kbd>)。<br>' +
   '<b>未知事前エンジン</b> — 判定役: BadaGPT の厳密値を命題にして、証明・反証・不明を決めます (命令 <kbd>/prior</kbd>)。<br>' +
   'どれも言語モデルではないので、自由にコードは書けません。BadaClaude が作るアプリ本体は、決まった生成プログラムの出力です。実際の APK・EXE・AppImage / deb は、ビルド一式を GitHub Actions に通すと出来ます。下の外部の生成 AI を設定すると、アプリ本体はそちらが作ります。</p>\n' +
   '  <b>生成 AI (外部の API キー) — エンジニアがアプリ本体を作るときに使う</b>', 1],
  ["window.BadaMeetingApp = {", "window.BadaMostikApp = window.BadaMeetingApp = {", 1]
];
let ui = meet("ui.html");
for (const [from, to, count] of PATCHES) {
  const n = ui.split(from).length - 1;
  if (n !== count) throw new Error(`画面への差分を当てられません (${n} 回 / 期待 ${count} 回): ${from.slice(0, 60)}`);
  ui = ui.split(from).join(to);
}
const html = ui.replace("/*__LIBS__*/", () => libs);
const out = path.join(root, "index.html");
if (process.argv.includes("--check")) {
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html) { console.error("index.html が古い: node bada_mostik/tools/build.js を実行してください"); process.exit(1); }
  console.log("index.html は最新");
} else { fs.writeFileSync(out, html); console.log("wrote index.html (" + (html.length / 1024).toFixed(0) + " KB)"); }
