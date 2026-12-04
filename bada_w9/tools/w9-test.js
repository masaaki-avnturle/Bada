#!/usr/bin/env node
/* Bada w9 の検査: bash 互換シェル、仮想ファイル系、bada-mostik / bada-gpt / bada。
 *   node bada_w9/tools/w9-test.js
 * 画面 (w9wm / 端末) は tools/ui-test.js がブラウザで検査する。 */
"use strict";
const vm = require("vm"), path = require("path"), fs = require("fs");
const { parts, build, hashiEngine, rtSource } = require("./build.js");
const K = require("../src/kikaku.js");
const { w9Vfs, w9Shell, w9Parse } = require("../src/shell.js");
const { w9Programs } = require("../src/programs.js");

const p = parts(), sb = {};
vm.createContext(sb); vm.runInContext(p.bada, sb); vm.runInContext(p.engines, sb);
const { W9Ai } = require("../src/ai.js");
/* 外部の AI は呼ばない。fetch を差し替えて、送ったものを記録し、決まった返事を返す */
const net = { calls: [], reply: null };
const engines = { hashi: sb.W9_HASHI, hashiSrc: hashiEngine(), rtSrc: rtSource(), gpt: sb.W9_GPT, bada: sb.BadaLang, kk: K, ai: W9Ai, fetch: async (url, o) => { net.calls.push({ url, o }); return net.reply(url, o); } };
const strip = (s) => s.replace(/\u001b\[[0-9;]*m/g, "");

function world(store){
  const w = { out: "", feed: [], opened: [], edits: [], saved: [] };
  w.io = {
    print: (s) => { w.out += s; }, clear: () => { w.out = ""; },
    readLine: (prompt) => { w.out += prompt; if (!w.feed.length) return Promise.resolve(null); const l = w.feed.shift(); if (l === "^C") return Promise.reject({ interrupt: true }); w.out += l + "\n"; return Promise.resolve(l); },
    open: (kind, arg) => { w.opened.push([kind, arg]); },
    download: (name, bytes, type) => { w.saved.push([name, bytes, type]); return true; },
    edit: (name, text, save) => { w.edits.push([name, text]); save(text + "# 編集した\n"); return Promise.resolve(); }
  };
  w.fs = w9Vfs(store || null, sb.W9_SEED);
  w.sh = w9Shell(w.io, w.fs, w9Programs(engines));
  w.run = async (line) => { w.out = ""; const st = await w.sh.run(line); return { st, out: strip(w.out) }; };
  return w;
}
let pass = 0, fail = 0;
function ok(name, cond, detail){ if (cond){ pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (detail !== undefined ? "\n      " + String(typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 500) : "")); } }

(async function(){
  const w = world();
  let r;
  console.log("── シェル: 基本");
  r = await w.run("echo hello world"); ok("echo", r.out === "hello world\n" && r.st === 0, r);
  r = await w.run("pwd"); ok("pwd は /home/bada", r.out === "/home/bada\n", r);
  r = await w.run("ls"); ok("ls に bada/ と README.txt", /README\.txt/.test(r.out) && /bada\//.test(r.out), r);
  r = await w.run("ls bada/*.bada | wc -l"); ok("ワイルドカード + パイプ (4 個)", r.out.trim() === "4", r);
  r = await w.run("cd bada && pwd; cd ~; pwd"); ok("cd / && / ;", r.out === "/home/bada/bada\n/home/bada\n", r);
  r = await w.run("cd nai"); ok("無いディレクトリは失敗", r.st === 1 && /ありません/.test(r.out), r);
  r = await w.run("false || echo A; true && echo B; false && echo C; echo $?"); ok("|| && と $?", r.out === "A\nB\n1\n", r);
  r = await w.run("X=3; echo \"$X ${X}0\" '$X' ~"); ok("変数と引用", r.out === "3 30 $X /home/bada\n", r);
  r = await w.run("export NAME=橋; echo こんにちは $NAME"); ok("export と日本語", r.out === "こんにちは 橋\n", r);
  r = await w.run("echo a > /tmp/x; echo b >> /tmp/x; cat /tmp/x; wc -l < /tmp/x"); ok("> >> <", r.out === "a\nb\n2\n", r);
  r = await w.run("echo $(echo in) \"$(seq 3 | tail -n 1)\""); ok("コマンド置換", r.out === "in 3\n", r);
  r = await w.run("seq 5 | sort -rn | head -n 2"); ok("seq | sort | head", r.out === "5\n4\n", r);
  r = await w.run("printf '%s=%d\\n' n 7"); ok("printf", r.out === "n=7\n", r);
  r = await w.run("grep -c machine bada/mostik.bada"); ok("grep -c", r.out.trim() === "2", r);
  r = await w.run("grep -n nai bada/mostik.bada"); ok("grep 該当なしは 1", r.st === 1 && r.out === "", r);
  r = await w.run("mkdir -p a/b/c && touch a/b/c/f && ls a/b/c && cp -r a z && ls z/b/c && rm -r a z && ls"); ok("mkdir -p / cp -r / rm -r", /^f\nf\n/.test(r.out) && !/\ba\//.test(r.out), r);
  r = await w.run("echo x > f1; mv f1 f2; cat f2; rm f2; cat f2"); ok("mv / rm", /^x\n/.test(r.out) && r.st === 1, r);
  r = await w.run("nazo"); ok("無いコマンドは 127", r.st === 127, r);
  r = await w.run("echo 'a"); ok("閉じていない引用は構文エラー (2)", r.st === 2 && /閉じて/.test(r.out), r);
  r = await w.run("| cat"); ok("| の前が無いと構文エラー", r.st === 2, r);
  r = await w.run("echo a # 注釈"); ok("注釈", r.out === "a\n", r);
  r = await w.run("which echo bada-mostik"); ok("which", /組み込み/.test(r.out) && /bada-mostik/.test(r.out), r);
  r = await w.run("help"); ok("help に bada-mostik と w9wm の操作", /bada-mostik/.test(r.out) && /New/.test(r.out), r);
  r = await w.run("bash --version"); ok("bash --version は実装を正直に言う", /GNU bash そのものではありません/.test(r.out), r);
  ok("構文木: a | b && c", (function(){ const l = w9Parse("a | b && c"); return l.length === 2 && l[0].pipe.length === 2 && l[0].join === "&&"; })());
  ok("補完: コマンド", w.sh.complete("bada-mo").line === "bada-mostik ");
  ok("補完: ファイル", w.sh.complete("cat bada/mos").line === "cat bada/mostik.bada ");
  ok("補完: 候補が複数", w.sh.complete("bada").list.length >= 3);

  console.log("── スクリプト");
  r = await w.run("bash bada/demo.sh"); ok("bash demo.sh が最後まで動く", r.st === 0 && /成功/.test(r.out) && /橋 1\.000/.test(r.out), r.out.slice(-400));
  r = await w.run("printf 'echo one\\necho two\\n' > s.sh; ./s.sh; source s.sh | wc -l; bash -c 'echo three'"); ok("./FILE / source / bash -c", r.out === "one\ntwo\n2\nthree\n", r);

  console.log("── bada-mostik");
  r = await w.run("bada-mostik --list"); ok("--list", ["mostik", "word_only", "entangle", "nihongo"].every((k) => r.out.indexOf(k) >= 0), r);
  r = await w.run("bada-mostik --demo mostik"); ok("--demo mostik", r.st === 0 && !/エラー:/.test(r.out), r.out.slice(-300));
  const m = r.out.match(/文字 ([0-9.]+)\s+橋 ([0-9.]+)/); ok("橋 > 0.95 > 文字", m && parseFloat(m[2]) > 0.95 && parseFloat(m[1]) < 0.5, r.out.slice(-200));
  r = await w.run("bada-mostik bada/nihongo.bada"); ok("ファイル実行 (日本語表記)", r.st === 0 && !/エラー:/.test(r.out), r.out.slice(-200));
  r = await w.run("bada-mostik nai.bada"); ok("無いファイルは 2", r.st === 2, r);
  r = await w.run("bada-mostik --demo mostik | grep -c measure"); ok("パイプの上流で使える", parseInt(r.out, 10) >= 2, r);
  r = await w.run("echo hello | bada-mostik"); ok("流し込み: 解釈できない行は 1", r.st === 1 && /エラー:/.test(r.out), r);
  w.feed = ["machine A qubits 2 seed 3", "machine B qubits 2 seed 4", "bridge A -> B layers 4", "calibrate 16 thought", "train 250", "secret A 10", "send A -> B via bridge", "B: head", ":show", "B: measure", ":vim bada/t.bada", ":quit"];
  r = await w.run("bada-mostik"); ok("対話: 橋で渡した思考を B が読む", r.st === 0 && /B: measure → 10/.test(r.out), r.out.slice(-500));
  ok("対話: :show が機械と橋を描く", /機械 A/.test(r.out) && /忠実度/.test(r.out) && /凍結 ✓/.test(r.out));
  ok("対話: :vim がエディタを開く", w.edits.length === 1 && w.edits[0][0] === "bada/t.bada" && w.fs.isFile("/home/bada/bada/t.bada"));
  w.feed = ["machine A qubits 2 seed 3", "^C"];
  r = await w.run("bada-mostik"); ok("Ctrl-C で中断 (130)", r.st === 130 && /\^C/.test(r.out), r);

  console.log("── bada-gpt / bada");
  r = await w.run("bada-gpt ベル状態を作って"); ok("bada-gpt 一問: 手順を開示して答える", /① トークン化/.test(r.out) && /CNOT q0 q1/.test(r.out), r.out.slice(0, 300));
  r = await w.run("bada-gpt -q ベル状態を作って"); ok("bada-gpt -q は手順を出さない", !/① トークン化/.test(r.out) && /CNOT/.test(r.out), r.out.slice(0, 200));
  w.feed = ["ベル状態を作って", ":quit"];
  r = await w.run("bada-gpt"); ok("bada-gpt 対話", /gpt> /.test(r.out) && /CNOT/.test(r.out), r.out.slice(0, 200));
  r = await w.run("bada bada/lang/hello.bada"); ok("bada FILE", r.st === 0 && /Bada online\./.test(r.out), r.out.slice(0, 300));
  r = await w.run("bada -e 'print(1 + 2)'"); ok("bada -e", r.out.trim() === "3", r);
  r = await w.run("echo 'print(\"パイプ\")' | bada"); ok("bada へ流し込み", /パイプ/.test(r.out), r);
  r = await w.run("bada -e 'print('"); ok("bada の誤りは 1", r.st === 1, r);

  console.log("── 企画 → アプリ + APK/EXE/Ubuntu のビルド一式 + 論文");
  r = await w.run("bada-gpt plan 読書記録を付けるアプリ。学生向け。");
  ok("bada-gpt plan が企画書を作る", r.st === 0 && w.fs.isFile("/home/bada/kikaku/dokusho/plan.md") && /置いた前提/.test(r.out), r.out);
  r = await w.run("cat kikaku/dokusho/plan.md"); ok("plan.md に 名前・種類・項目・英名", /名前: 読書記録/.test(r.out) && /種類: record/.test(r.out) && /項目: 題名:string/.test(r.out) && /英名: dokusho/.test(r.out), r.out.slice(0, 300));
  r = await w.run("bada-gpt plan 読書記録を付けるアプリ"); ok("同じ企画書は上書きしない", r.st === 1 && /すでに/.test(r.out), r);
  /* 利用者が plan.md を直す (作者と項目) */
  w.fs.write("/home/bada/kikaku/dokusho/plan.md", w.fs.read("/home/bada/kikaku/dokusho/plan.md").replace(/^作者:.*$/m, "作者: 山田 太郎").replace(/^項目:.*$/m, "項目: 題名:string, 頁数:number, 読了:bool"));
  r = await w.run("bada-gpt make kikaku/dokusho");
  ok("bada-gpt make が通る (検査すべて合格)", r.st === 0 && /① トークン化/.test(r.out) && /⑤ 検証/.test(r.out), r.out);
  const D = "/home/bada/kikaku/dokusho/";
  ok("一式が揃う (アプリ・APK 設定・Electron・workflow・論文 3 形式・README)", ["www/index.html", "cordova/config.xml", "electron/package.json", "electron/main.js", ".github/workflows/build.yml", "paper.md", "paper.tex", "paper.html", "README.md", "plan.md"].every((f) => w.fs.isFile(D + f)));
  const app = w.fs.read(D + "www/index.html");
  ok("直した項目がアプリに入る", /頁数/.test(app) && !/著者/.test(app));
  ok("アプリは一枚で完結し、スクリプトは構文として正しい", !/src=|https?:\/\//.test(app) && (function(){ try { new vm.Script(app.match(/<script>\n([\s\S]*)\n<\/script>/)[1]); return true; } catch (e){ return e.message; } })() === true);
  /* アプリを偽の DOM なしで動かす代わりに、中核の関数を取り出して使う */
  ok("アプリの中核 (追加・検索・合計・CSV) が動く", (function(){ const c = {}; vm.createContext(c); vm.runInContext(app.match(/(function recBlank[\s\S]*?)\nvar KEY/)[1] + "\nvar cfg = " + app.match(/var CFG = (.*);/)[1] + "; var l = recAdd(cfg, [], { f1: 'A', f2: '120', f3: true }); l = recAdd(cfg, l, { f1: 'B', f2: '80' }); this.r = [l.length, recSum(l, 'f2'), recFilter(cfg, l, 'b').length, recCsv(cfg, l).split('\\n').length];", c); return c.r.join(","); })() === "2,200,1,4");
  const pkg = JSON.parse(w.fs.read(D + "electron/package.json"));
  ok("Electron: EXE (nsis + portable) と AppImage・deb を作る設定", pkg.build.win.target.join() === "nsis,portable" && pkg.build.linux.target.join() === "AppImage,deb" && pkg.build.extraResources[0].from === "../www" && pkg.author === "山田 太郎" && /^https?:\/\//.test(pkg.homepage) && !!pkg.build.linux.maintainer, pkg);
  ok("Cordova: config.xml に id・版・content", /id="io\.github\.kikaku\.dokusho"/.test(w.fs.read(D + "cordova/config.xml")) && /<content src="index.html"/.test(w.fs.read(D + "cordova/config.xml")));
  const wf = w.fs.read(D + ".github/workflows/build.yml");
  ok("workflow: APK・EXE・Ubuntu の三つのジョブ", /android-apk:/.test(wf) && /windows-exe:/.test(wf) && /ubuntu-app:/.test(wf) && /cordova build android/.test(wf) && /npm run dist:linux/.test(wf));
  const paper = w.fs.read(D + "paper.md");
  ok("論文: 題・著者・概要・検査の表", /^# 読書記録:/.test(paper) && /山田 太郎/.test(paper) && /## 概要/.test(paper) && /\| 検査 \| 結果 \| 補足 \|/.test(paper), paper.slice(0, 200));
  ok("論文: 自動生成の草稿であることと、参考文献が無いことを明記", /自動で組み立てた草稿/.test(paper) && /参考文献を挙げていない/.test(paper));
  ok("論文: 検査の件数は実際に走らせた数と一致", (function(){ const m = paper.match(/(\d+) 項目のうち (\d+) 項目に合格/); return m && Number(m[1]) === (paper.match(/\| 合格 \|/g) || []).length + (paper.match(/\| 不合格 \|/g) || []).length && m[1] === m[2]; })());
  const tex = w.fs.read(D + "paper.tex");
  ok("論文 (LaTeX): 始まりと終わりが揃い、特殊文字が逃がしてある", /\\documentclass\[a4paper\]\{ltjsarticle\}/.test(tex) && /\\end\{document\}/.test(tex) && (tex.match(/\\begin\{/g) || []).length === (tex.match(/\\end\{/g) || []).length && !/[^\\]_/.test(tex.replace(/\\begin\{verbatim\}[\s\S]*?\\end\{verbatim\}/g, "")), tex.slice(0, 200));
  ok("論文 (HTML): 印刷できる一枚", /<h1>読書記録:/.test(w.fs.read(D + "paper.html")) && /@media print/.test(w.fs.read(D + "paper.html")));
  r = await w.run("bada-claude make 「橋の実験」Mostik 型の橋で機械どうしが文字なしで交信する");
  ok("bada-claude make (bridge) が通る", r.st === 0 && /② 前提と不明点/.test(r.out) && /⑤ 自己点検/.test(r.out) && w.fs.isFile("/home/bada/kikaku/hashi/www/index.html"), r.out);
  const bp = w.fs.read("/home/bada/kikaku/hashi/paper.md");
  ok("橋の論文: その場で測った数値が表にあり、前提と限界の節がある", /引き継ぎ課題の正答率: 橋 \| (0\.9\d+|1\.000)/.test(bp) && /未知の思考の平均忠実度: 文字の回線 \| 0\.2\d+/.test(bp) && /## 2\. 前提と範囲/.test(bp) && /限界/.test(bp), bp.slice(0, 200));
  ok("橋の論文: 数値は実行の記録と一致", (function(){ const m = bp.match(/引き継ぎ課題の正答率: 橋 \| ([0-9.]+)/); return m && bp.indexOf("橋 " + m[1] + "   (当て推量") > 0; })());
  ok("交信のアプリ: エンジンを内に持ち、説明から作ったプログラムが実際に動く", (function(){ const a = w.fs.read("/home/bada/kikaku/hashi/www/index.html"), c = {}; vm.createContext(c); vm.runInContext(a.match(/<script>\n([\s\S]*)\n<\/script>/)[1].replace(/\nkmStart\(CFG, HASHI\);$/, "") + "\nthis.p = CFG.screens[0].parts[0]; this.r = HASHI.hashiInterpret(this.p.program, { env: HASHI.hashiEnv(20261203) });", c); return c.p.type === "link" && !c.r.error && /橋 0\.9|橋 1\.0/.test(c.r.out.join("\n")); })());
  ok("種類 bridge の企画書 (以前の形) もそのまま作れる", (function(){ const pl = K.kkReadPlan("# 企画書: 旧\n名前: 旧\n種類: bridge\n英名: kyu\n"), m = K.kkMake(pl, K.KK_VOICES.gpt, { hashi: sb.W9_HASHI, hashiSrc: hashiEngine(), rtSrc: rtSource() }); return m.facts.passed === m.facts.checks.length && /id="run"/.test(m.files["www/index.html"]); })());
  r = await w.run("bada-claude 家計簿を付けたい"); ok("bada-claude: 企画の読みと前提を返す", /① 読む/.test(r.out) && /家計簿/.test(r.out) && /金額/.test(r.out) && /bada-claude make/.test(r.out), r.out);
  r = await w.run("bada-claude --help"); ok("bada-claude は Claude そのものではないと明記", /Anthropic の Claude そのものではなく/.test(r.out));
  r = await w.run("bada-gpt paper kikaku/dokusho"); ok("paper だけ作り直せる", r.st === 0 && /3 ファイル/.test(r.out), r.out);
  r = await w.run("bada-gpt make nai"); ok("企画書の無い所では、企画文として扱って作る", r.st === 0 && w.fs.list("/home/bada/kikaku").length === 3 && /記録帳/.test(r.out), r.out);
  r = await w.run("cd /tmp && bada-gpt paper; cd ~"); ok("plan.md が無いと paper は 2", r.st === 2 || /plan\.md のある/.test(r.out), r);
  w.fs.write("/home/bada/kikaku/dokusho/plan.md", "# 企画書: x\n名前: x\n種類: nazo\n"); r = await w.run("bada-gpt make kikaku/dokusho"); ok("種類が不正なら誤りを言う", r.st === 1 && /record か bridge/.test(r.out), r);
  r = await w.run("zip kikaku/hashi");
  ok("zip が一式を一つにまとめる", r.st === 0 && w.saved.length === 1 && w.saved[0][0] === "hashi.zip", r);
  ok("zip は unzip で検査に通り、日本語を含む中身が元と一致", (function(){ const fsx = require("fs"), os = require("os"), cp = require("child_process"), d = fsx.mkdtempSync(path.join(os.tmpdir(), "w9zip-")), z = path.join(d, "a.zip"); fsx.writeFileSync(z, Buffer.from(w.saved[0][1])); const t = cp.spawnSync("unzip", ["-tq", z], { encoding: "utf8" }); if (t.error) return "unzip が無い"; if (t.status !== 0) return t.stdout + t.stderr; cp.spawnSync("unzip", ["-q", z, "-d", d]); return fsx.readFileSync(path.join(d, "paper.md"), "utf8") === w.fs.read("/home/bada/kikaku/hashi/paper.md") && fsx.existsSync(path.join(d, ".github", "workflows", "build.yml")); })() === true);
  w.opened = []; r = await w.run("open kikaku/hashi/paper.html; open kikaku/hashi; open README.txt");
  ok("open: 論文・アプリ・文章を窓で開く", w.opened.length === 3 && w.opened.every((o) => o[0] === "view") && /<h1>/.test(w.opened[0][1].html) && /HASHI/.test(w.opened[1][1].html) && /<pre/.test(w.opened[2][1].html), w.opened.map((o) => o[1].title));
  w.opened = [];

  console.log("── 窓を開くプログラム");
  r = await w.run("mlterm -e bada-mostik --demo"); ok("mlterm -e", w.opened.length === 1 && w.opened[0][0] === "mlterm" && w.opened[0][1] === "bada-mostik --demo", w.opened);
  r = await w.run("studio"); ok("studio", w.opened.length === 2 && w.opened[1][0] === "studio");
  w.edits = []; r = await w.run("vim memo.txt && cat memo.txt"); ok("vim で作って保存", w.edits.length === 1 && /編集した/.test(r.out), r);
  r = await w.run("echo x | vim memo.txt"); ok("vim はパイプの中では使えない", r.st === 1, r);

  console.log("── ファイルの保存");
  const mem = {}, store = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = v; } };
  const a = world(store); await a.run("echo 残る > keep.txt; rm README.txt; echo 書き換え > bada/mostik.bada");
  const b = world(store); r = await b.run("cat keep.txt; cat bada/mostik.bada; ls");
  ok("作ったファイルが次の起動に残る", /^残る\n書き換え\n/.test(r.out), r);
  ok("消した種ファイルは戻るが、書き換えたものは上書きしない", /README\.txt/.test(r.out));
  const c = world({ getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); } }); r = await c.run("echo ok > q && cat q");
  ok("保存先が使えなくても動く", r.out === "ok\n", r);

  console.log("── 企画 → 要望どおりのアプリ (画面と部品の組み立て)");
  const env = { hashi: sb.W9_HASHI, hashiSrc: hashiEngine(), rtSrc: rtSource() }, V = K.KK_VOICES.gpt;
  const mk = (text) => { const p0 = K.kkParse(text), md = K.kkPlanMd(p0, V), plan = K.kkReadPlan(md); return { p0, md, plan, r: K.kkMake(plan, V, env) }; };
  const types = (plan) => plan.screens.map((s) => s.parts.map((x) => x.type).join("+")).join(" ");
  let c1 = mk("体重を記録してグラフとカレンダーで見たい。BMIも計算したい。3分のタイマーも。ログインと通知もほしい");
  ok("要望の五つが、そのまま五つの画面になる", c1.plan.kind === "compose" && types(c1.plan) === "record chart cal calc timer" && c1.plan.slug === "karada", types(c1.plan));
  ok("作れない要望は黙って落とさず、企画書・手順・README に書く", c1.plan.unbuilt.length === 2 && /## 作れなかった要望/.test(c1.md) && /ログイン/.test(c1.r.files["README.md"]) && c1.r.steps.some((x) => /作れなかった要望 2 件/.test(x[1])), c1.plan.unbuilt);
  ok("検査は実際に動かした結果 (BMI 170cm・65kg → 22.5、普通体重)", c1.r.facts.passed === c1.r.facts.checks.length && c1.r.facts.rows.some((x) => /BMI \(/.test(x[0]) && x[1] === "22.5") && c1.r.facts.rows.some((x) => x[1] === "普通体重"), c1.r.facts.rows);
  ok("アプリは一枚で、実行部と画面の定義を内に持つ", /kmStart\(CFG, HASHI\)/.test(c1.r.files["www/index.html"]) && /"type":"chart"/.test(c1.r.files["www/index.html"]) && !/https?:\/\//.test(c1.r.files["www/index.html"]));
  ok("論文に画面と部品の表・作れなかった要望が載る", /\| 画面 \| 部品 \| 役割 \|/.test(c1.r.files["paper.md"]) && /作れなかった/.test(c1.r.files["paper.md"]) && /カレンダー/.test(c1.r.files["paper.md"]), c1.r.files["paper.md"].slice(0, 300));
  let c2 = mk("「漢字ドリル」小学生向けのクイズ。山の読みは? | やま | かわ | うみ ; 川の読みは? | かわ | やま ; 割り勘の計算とおみくじとチェックリスト: 筆箱, ノート も付ける");
  ok("クイズの問題・チェックリストの項目を企画文から読む (余計な記録帳は付けない)", types(c2.plan) === "calc check quiz lot" && c2.plan.name === "漢字ドリル" && c2.plan.users === "小学生" && c2.r.facts.cfg.screens[2].parts[0].items.length === 2 && c2.r.facts.cfg.screens[1].parts[0].items.join() === "筆箱,ノート", [types(c2.plan), c2.plan.users, JSON.stringify(c2.r.facts.cfg.screens[1])]);
  let c3 = mk("式: 面積 = 縦 * 横 ; 周 = 2 * (縦 + 横)。カウンター: 来客, 電話。ストップウォッチとメモ帳と単語帳とサイコロ");
  ok("式を書くと、出てくる名前が入力欄になる", types(c3.plan) === "calc stopwatch counter memo card lot" && c3.r.facts.cfg.screens[0].parts[0].inputs.map((x) => x.name).join() === "縦,横" && c3.r.facts.passed === c3.r.facts.checks.length, types(c3.plan));
  ok("家計簿 + 月ごとの集計とグラフ", (function(){ const c = mk("家計簿。月ごとに集計してグラフでも見たい"); return types(c.plan) === "record agg chart" && c.plan.screens[1].parts[0].arg === "金額 を 月 ごと" && c.r.facts.passed === c.r.facts.checks.length; })());
  ok("ポモドーロ → 25 分と 5 分のタイマー", (function(){ const c = mk("ポモドーロのタイマー"); return c.plan.slug === "timer" && c.r.facts.cfg.screens[0].parts[0].secs.join() === "1500,300"; })());
  ok("記録だけの企画は record のまま、橋の企画は交信アプリになる", K.kkParse("読書記録を付けるアプリ").kind === "record" && types(K.kkParse("「橋の実験」機械どうしが文字なしで交信する")) === "link text" && K.kkParse("日本の首都のクイズ").kind === "compose");
  /* 仕組みを説明すると、Mostik 型の交信アプリになる */
  let c4 = mk("「モスティク」テキストを介さずにコンピューター同士で交信するアプリ。機械 Alice と機械 Bob はそれぞれ2量子ビットで種は 5 と 9。橋は4層。較正は16個の刺激で、200歩訓練する。考え 10 を Alice から Bob へ橋で渡す。");
  const prog4 = c4.plan.screens[0].parts[0].program;
  ok("仕組みの説明を橋のプログラムに直す (名前・量子ビット・種・層・較正・歩数・考え)", types(c4.plan) === "link text" && ["machine Alice qubits 2 seed 5", "machine Bob qubits 2 seed 9", "bridge Alice -> Bob layers 4", "calibrate 16 thought", "train 200", "secret Alice 10", "send Alice -> Bob via bridge", "Bob: measure"].every((l) => prog4.split("\n").indexOf(l) >= 0) && c4.plan.unbuilt.length === 0, prog4);
  ok("読み取った数と、置いた前提を分けて記録する", c4.p0.notes.read.filter((x) => /量子ビット|種は|層|較正|歩|考えは|名前は Alice/.test(x)).length === 7 && (function(){ const d = K.kkParse("mostik のように文字を介さず機械どうしが話すアプリ"); return d.notes.assumed.filter((x) => /量子ビット数|機械の名前|機械の種|層|較正|歩数|考え/.test(x)).length === 7 && /machine A qubits 3 seed 11/.test(d.screens[0].parts[0].program); })(), c4.p0.notes);
  ok("交信の検査: 橋が課題を解き、機械は凍結のまま、二台の端末をまたいでも考えが届く", c4.r.facts.passed === c4.r.facts.checks.length && c4.r.facts.checks.some((x) => /二台の端末/.test(x.name) && /^(19|20) \/ 20$/.test(x.detail)) && c4.r.facts.rows.some((x) => /波束の大きさ/.test(x[0]) && x[1] === "80 バイト"), c4.r.facts.checks);
  ok("交信の論文: 方法・プログラム・測った数値・独立の実装である旨", /W\(θ\)/.test(c4.r.files["paper.md"]) && /machine Alice qubits 2 seed 5/.test(c4.r.files["paper.md"]) && /端末をまたいだ受け渡しの正答 \| (19|20) \/ 20/.test(c4.r.files["paper.md"]) && /独立のものである/.test(c4.r.files["paper.md"]));
  let c5 = mk("「モスティク」テキストを介さずにコンピューター同士で思念波で交信するアプリ。機械 Alice と機械 Bob は3量子ビット。伝言「明日の朝、橋で会おう」を5回ずつ送る");
  ok("思念波: 伝言と繰り返しの回数を説明から読む", c5.plan.screens[0].parts[0].arg === "繰り返し 5" && c5.plan.screens[0].parts[0].sub[0] === "文章: 明日の朝、橋で会おう" && c5.r.facts.cfg.screens[0].parts[0].reps === 5, c5.plan.screens[0].parts[0]);
  ok("思念波: 文章が波形だけで別の端末に届き、波形に文字列は無く、文字の回線では届かない", c5.r.facts.passed === c5.r.facts.checks.length && ["隠れ状態が戻る", "文章「明日の朝、橋で会おう」がそのまま届く", "文章の文字列は入っていない", "同じ文章は届かない"].every((k) => c5.r.facts.checks.some((x) => x.name.indexOf(k) >= 0 && x.ok)) && c5.r.facts.rows.some((x) => x[1] === "80 × 5 = 400 波"), c5.r.facts.checks.filter((x) => /思念波|文字の回線/.test(x.name)));
  ok("空中の思念波: 生成時に模擬の通り道 (遅れ・反響・こもり・雑音・時計のずれ) で文章が届くことを確かめる", ["隠れ状態が戻る (忠実度 > 0.95)", "マイクの音から読むと、文章「明日の朝、橋で会おう」がそのまま届く", "雑音だけの音は、思念波として読まない"].every((k) => c5.r.facts.checks.some((x) => /空中/.test(x.name) && x.name.indexOf(k) >= 0 && x.ok)) && /RECORD_AUDIO/.test(c5.r.files["cordova/config.xml"]) && /cordova-plugin-android-permissions/.test(c5.r.files["cordova/config.xml"]), c5.r.facts.checks.filter((x) => /空中/.test(x.name)));
  ok("空中の思念波の中核: 48000 → 44100 Hz の別の機器、遅れ、反響、時計のずれ (±900 ppm まで。窓が 5 ms 滑っても追う)、雑音を通して隠れ状態が戻り、途中で切れた音は切れたと分かる", (function(){ const c = { TextEncoder, TextDecoder }; vm.createContext(c); vm.runInContext(rtSource().split("/* ── 画面 ──")[0] + "\nthis.k = { enc: kmAirEncode, dec: kmAirDecode };", c);
    let sd = 5; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, g = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
    const fid = (a, b) => { let x = 0, y = 0; for (let k = 0; k < a.re.length; k++){ x += a.re[k] * b.re[k] + a.im[k] * b.im[k]; y += a.re[k] * b.im[k] - a.im[k] * b.re[k]; } return x * x + y * y; };
    const chan = (w, rs, rr, o) => { const ratio = rs / rr * (1 + o.ppm * 1e-6), lead = Math.round(o.delay * rr), n = Math.floor(w.length / ratio), out = new Float32Array(lead + n + Math.round(0.5 * rr)); for (let i = 0; i < n; i++){ const x = i * ratio, j = Math.floor(x), f = x - j; out[lead + i] = (w[j] || 0) * (1 - f) + (w[j + 1] || 0) * f; } const e = Math.round(o.echoT * rr); for (let i = out.length - 1; i >= e; i--) out[i] += o.echo * out[i - e]; let y = 0; for (let i = 0; i < out.length; i++){ y += o.lp * (out[i] - y); out[i] = o.gain * y + o.noise * g(); } return out; };
    return [[48000, 48000, 8, { ppm: 900, delay: 0.3, echo: 0.2, echoT: 0.005, lp: 0.5, gain: 0.3, noise: 0.003 }], [48000, 48000, 8, { ppm: -900, delay: 0.3, echo: 0.2, echoT: 0.005, lp: 0.5, gain: 0.3, noise: 0.003 }], [48000, 44100, 8, { ppm: 120, delay: 1.234, echo: 0.35, echoT: 0.007, lp: 0.25, gain: 0.2, noise: 0.004 }], [44100, 48000, 8, { ppm: -150, delay: 0.8, echo: 0.5, echoT: 0.011, lp: 0.15, gain: 0.08, noise: 0.004 }], [48000, 16000, 4, { ppm: 60, delay: 0.5, echo: 0.3, echoT: 0.004, lp: 0.5, gain: 0.3, noise: 0.01 }]].every(([rs, rr, d, o]) => {
      const st = []; for (let i = 0; i < 120; i++){ const re = new Float64Array(d), im = new Float64Array(d); let n = 0; for (let k = 0; k < d; k++){ re[k] = g(); im[k] = g(); n += re[k] * re[k] + im[k] * im[k]; } n = Math.sqrt(n); for (let k = 0; k < d; k++){ re[k] /= n; im[k] /= n; } st.push({ re, im }); }
      const w = c.k.enc(st, rs), res = c.k.dec(chan(w, rs, rr, o), rr, d); let pk = 0; for (const x of w) pk = Math.max(pk, Math.abs(x));
      return pk < 0.95 && res.complete === true && c.k.dec(chan(w.subarray(0, w.length >> 1), rs, rr, o), rr, d).complete === false && res.states.length === 120 && res.states.every((v, i) => fid(v, st[i]) > 0.95); }) && (function(){ try { c.k.dec(new Float32Array(48000), 48000, 8); return false; } catch (e){ return /始まりの合図/.test(e.message); } })(); })());
  ok("思念波の中核: 波形 ⇄ 隠れ状態、文章 ⇄ かけら、WAV の読み書き", (function(){ const c = {}; vm.createContext(c); c.TextEncoder = TextEncoder; c.TextDecoder = TextDecoder; vm.runInContext(rtSource().split("/* ── 画面 ──")[0] + "\nthis.k = { enc: kmWaveEncode, dec: kmWaveDecode, tc: kmTextChunks, ct: kmChunksText, wav: kmWav, rd: kmWavRead, N: KM_WAVE_N };", c);
    const st = [{ re: Float64Array.from([0.5, 0, -0.5, 0]), im: Float64Array.from([0, 0.5, 0, -0.5]) }, { re: Float64Array.from([1, 0, 0, 0]), im: new Float64Array(4) }], w = c.k.enc(st), back = c.k.dec(c.k.rd(c.k.wav(w)), 4);
    const close = back.every((v, i) => Array.from(v.re).every((x, k) => Math.abs(x - st[i].re[k]) < 1e-3) && Array.from(v.im).every((x, k) => Math.abs(x - st[i].im[k]) < 1e-3));
    let bad = ""; try { c.k.rd(new ArrayBuffer(60)); } catch (e){ bad = e.message; }
    return w.length === 2 * c.k.N && Math.max.apply(null, Array.from(w).map(Math.abs)) <= 1 && close && c.k.ct(c.k.tc("橋 hashi 🌉", 3)) === "橋 hashi 🌉" && c.k.tc("a", 3).join() === "011,000,010" && /WAV\) ではありません/.test(bad); })());
  ok("範囲の外の数は直して、そう書く", (function(){ const d = K.kkParse("量子の橋。9量子ビット、40層"); return /qubits 3 /.test(d.screens[0].parts[0].program) && /layers 16/.test(d.screens[0].parts[0].program) && d.notes.assumed.filter((x) => /なので/.test(x)).length === 2; })());
  /* 会議: 投稿されたレポート・論文を手がかりにして、要望のアプリを作る */
  {
    const rep = fs.readFileSync(path.join(__dirname, "fixtures", "report-karada.md"), "utf8"), tex = fs.readFileSync(path.join(__dirname, "fixtures", "report-hashi.tex"), "utf8");
    const meet = (req, reps) => { const k = K.kkKaigi(reps || [{ name: "karada.md", text: rep }], req, V, env), md = K.kkPlanMd(k.plan, V), plan = K.kkReadPlan(md); plan.docs = k.plan.docs; return { k, md, plan, r: K.kkMake(plan, V, env) }; };
    const R = K.kgRead(rep, "karada.md", K.kmCore(env));
    ok("会議: 資料から手がかりを拾う (式 3・表の項目・定義 3・問いと答え 1・手順 4・時間・要点)", R.formulas.map((f) => f.name + "=" + f.expr).join(";") === "BMI=体重 / (身長/100)^2;標準体重=22 * (身長/100)^2;肥満度=(体重 - 標準体重) / 標準体重 * 100" && R.fields === "日付:date, 体重:number, 歩数:number, メモ:string" && R.rows === 2 && R.defs.length === 3 && R.defs[0].term === "体格指数" && R.qa.length === 1 && R.qa[0].a === "22" && R.steps.join() === "準備体操をする,20分歩く,水を飲む,5分休む" && R.times.join() === "5分" && R.points.length === 1 && !R.mech, R);
    let a = meet("BMIを計算して、体重を記録してグラフで見たい。ログインも");
    ok("会議: 要望にあるものだけ、資料の手がかりで作る (式と表の項目を採用、ほかは見送り)", a.plan.kind === "compose" && a.plan.screens.map((x) => x.parts.map((p) => p.type + ":" + p.arg).join()).join(" / ") === "record:日付:date, 体重:number, 歩数:number, メモ:string / chart:体重 を 日 ごと / calc:BMI = 体重 / (身長/100)^2" && a.k.decisions.filter((d) => d.state === "採用").map((d) => d.part).join() === "計算,記録" && a.k.decisions.filter((d) => d.state === "見送り").length === 6 && a.plan.unbuilt.join() === "ログイン・利用者の認証" && a.r.facts.passed === a.r.facts.checks.length, [a.md, a.k.decisions]);
    ok("会議: 会議録に 読み上げ・突き合わせ・検査・決定 と、採用の理由が残り、論文にも資料のことを書く", ["## 1. 資料の読み上げ", "## 2. 要望との突き合わせ", "## 3. 検査", "## 4. 決定", "| 計算 | 採用 |", "| クイズ | 見送り |", "人でも AI でもない", "資料の内容が正しいかどうかは確かめていない"].every((x) => a.k.minutes.indexOf(x) >= 0) && /^資料: 「体格と運動の記録に関するレポート」$/m.test(a.md) && /投稿された資料「体格と運動の記録に関するレポート」を会議/.test(a.r.files["paper.md"]) && /資料から: 式 BMI/.test(a.md), a.k.minutes);
    a = meet("");
    ok("会議: 要望を書かなければ、資料にあるものから組む (記録・タイマー・計算・クイズ・カード・チェックリスト・資料・要点)", a.plan.name === "体格と運動の記録に関するレポート" && a.plan.screens.map((x) => x.parts.map((p) => p.type).join()).join() === "record,timer,calc,quiz,card,check,doc,text" && a.plan.screens[2].parts[0].arg.split(" ; ").length === 3 && a.plan.screens[3].parts[0].sub.length === 4 && /^「BMI が 22 になる体重」に当たる言葉は\? \| 標準体重 \| /.test(a.plan.screens[3].parts[0].sub[2]) && a.plan.unbuilt.length === 0 && a.r.facts.passed === a.r.facts.checks.length, a.md);
    a = meet("クイズ: 1+1は? | 2 | 3。単語帳も");
    ok("会議: 要望に中身が書かれていれば、そちらを優先する", a.plan.screens[0].parts[0].type === "quiz" && a.plan.screens[0].parts[0].sub.join() === "1+1は? | 2 | 3" && a.k.decisions.filter((d) => d.part === "クイズ")[0].state === "見送り", [a.md, a.k.decisions]);
    a = meet("歩数を数えるカウンターがほしい");
    ok("会議: 資料に手がかりが無い要望は、標準のまま作り、採用 0 件と言う", a.plan.screens.map((x) => x.parts.map((p) => p.type).join()).join() === "counter" && a.k.plan.meeting.adopted === 0 && /資料から採用できた手がかりは無かった/.test(a.k.minutes), a.k.minutes);
    a = meet("テキストを介さずにコンピューター同士で交信するアプリ", [{ name: "hashi.tex", text: tex }]);
    const prog = a.plan.screens[0].parts[0].program || "";
    ok("会議: LaTeX の論文に書かれた仕組み (2 量子ビット・種 5 と 9・4 層・較正 16・200 歩) で交信アプリを作る", a.plan.screens[0].parts[0].type === "link" && /machine Alice qubits 2 seed 5/.test(prog) && /machine Bob qubits 2 seed 9/.test(prog) && /layers 4/.test(prog) && /200/.test(prog) && !a.k.plan.notes.assumed.some((x) => /量子ビット数が書かれていない|橋の層の数が書かれていない/.test(x)) && a.r.facts.passed === a.r.facts.checks.length, [prog, a.k.plan.notes]);
    a = meet("計算アプリ", [{ name: "x.md", text: "# 雑記\n今日は晴れだった。a = b + である。n = 3 とする。x <= y + 1 のとき。" }]);
    ok("会議: 式として読めないもの・定数・比較は拾わず、手がかりが無いと言う", a.k.reports[0].formulas.length === 0 && /\| 計算 \| 標準 \|/.test(a.k.minutes) && a.plan.screens[0].parts[0].type === "dentaku", [a.k.reports[0].formulas, a.md]);
    w.fs.mkdir("/home/bada/toukou", true); w.fs.write("/home/bada/toukou/r.md", rep);
    r = await w.run("bada-gpt kaigi toukou/r.md 'BMIを計算して体重を記録したい'");
    ok("bada-gpt kaigi: 会議の発言を出し、会議録・企画書・資料の写し・アプリ・論文を書く", r.st === 0 && /司会/.test(r.out) && /✓ 計算 \[採用\]/.test(r.out) && ["plan.md", "kaigi.md", "shiryo/1-r.md", "www/index.html", "paper.md"].every((f) => w.fs.isFile("/home/bada/kikaku/karada/" + f)) && /BMI = 体重/.test(w.fs.read("/home/bada/kikaku/karada/plan.md")), r.out);
    await w.run("rm -r kikaku/karada");
    /* 参考文献の棚: 投稿した PDF・ソースコードは保存され、参考文献になり、要望の欄には入らない */
    const { w9PdfText } = require("../src/pdf.js");
    const pdf = await w9PdfText(fs.readFileSync(path.join(__dirname, "fixtures", "report-karada.pdf"))), pdf2 = await w9PdfText(fs.readFileSync(path.join(__dirname, "fixtures", "report-speed.pdf")));
    ok("PDF から文字を取り出す (LibreOffice の PDF: 字の対応表・行の位置・折り返しのつなぎ・題)", pdf.pages === 1 && pdf.title === "体格と運動の記録に関するレポート" && pdf.lost === 0 && pdf.text.indexOf("BMI = 体重 / (身長/100)^2 で求める。") >= 0 && pdf.text.indexOf("標準体重とは、BMI が 22 になる体重のことである。肥満度とは") >= 0 && /折り返された行は、読み取りのときに一つの文としてつながなければならない。/.test(pdf.text) && /\n1\.準備体操をする\n2\.20分歩く\n/.test(pdf.text), pdf);
    ok("PDF から文字を取り出す (別の作り方の PDF: ASCII85 + Flate、CID フォント、2 ページ)", pdf2.pages === 2 && pdf2.text.indexOf("速さ = 道のり / 時間") >= 0 && pdf2.text.indexOf("energy = mass * speed^2 / 2") >= 0 && pdf2.text.indexOf("area = width * height") >= 0, pdf2);
    let perr = ""; try { await w9PdfText(Buffer.from("これは PDF ではない")); } catch (e){ perr = e.message; }
    let perr2 = ""; try { await w9PdfText(Buffer.from("%PDF-1.4\n1 0 obj\n<< /Encrypt 5 0 R >>\nendobj\n")); } catch (e){ perr2 = e.message; }
    ok("PDF でないもの・暗号のかかった PDF は断る", /PDF ではありません/.test(perr) && /暗号/.test(perr2), [perr, perr2]);
    const code = fs.readFileSync(path.join(__dirname, "fixtures", "ryokin.js"), "utf8"), RC = K.kgRead(code, "ryokin.js", K.kmCore(env));
    ok("ソースコードから式を拾う (代入・return・アロー関数。文字列や自分自身を使う代入は拾わない)", RC.formulas.map((f) => f.name + " = " + f.expr).join(" ; ") === "sub = price * count ; total = sub * 1.1 ; perHead = ceil(total / people)" && RC.funcs.join() === "total,perHead", RC);
    let b = meet("", [{ name: "report-karada.pdf", kind: "pdf", pages: pdf.pages, title: pdf.title, text: pdf.text, date: "2026-12-04" }, { name: "ryokin.js", text: code, date: "2026-12-04" }]);
    ok("会議: PDF とソースコードは参考文献になり、目的・企画の原文 (要望の欄) には何も入らない", b.plan.purpose === "" && b.plan.source === "" && /^目的: $/m.test(b.md) && /## 企画の原文\n\s*\n## 立案の記録/.test(b.md) && b.plan.refs.length === 2 && /^体格と運動の記録に関するレポート \(report-karada\.pdf\) — PDF 1 ページ、\d+ 文字、2026-12-04 投稿$/.test(b.plan.refs[0]) && /^ryokin\.js — ソースコード \d+ 行/.test(b.plan.refs[1]) && b.plan.name === "体格と運動の記録に関するレポート", [b.md.slice(0, 400), b.plan.refs]);
    ok("会議: PDF の式・定義・手順と、ソースコードの式から部品を組み、論文の参考文献に 2 件だけ載せる", b.plan.screens.map((x) => x.parts.map((p) => p.type).join()).join() === "timer,calc,quiz,card,check,doc,text" && /BMI = 体重 \/ \(身長\/100\)\^2/.test(b.plan.screens[1].parts[0].arg) && /perHead = ceil\(total \/ people\)/.test(b.plan.screens[1].parts[0].arg) && /## 参考文献\n\n- \[1\] 体格と運動の記録に関するレポート \(report-karada\.pdf\)[^\n]*\n- \[2\] ryokin\.js/.test(b.r.files["paper.md"]) && /これ以外の文献は挙げていない/.test(b.r.files["paper.md"]) && /参考文献から組み立てた/.test(b.r.files["paper.md"]) && b.r.facts.passed === b.r.facts.checks.length, [b.md, b.r.files["paper.md"].slice(-600)]);
    b = meet("割り勘の計算アプリ", [{ name: "ryokin.js", text: code }]);
    ok("会議: 要望の欄には要望の文だけが入る (ソースコードの式は部品になり、中身は要望に混ざらない)", b.plan.purpose === "割り勘の計算アプリ" && b.plan.source === "割り勘の計算アプリ" && b.plan.screens[0].parts[0].type === "calc" && /sub = price \* count/.test(b.plan.screens[0].parts[0].arg) && b.md.split("## 企画の原文")[1].split("## ")[0].trim() === "割り勘の計算アプリ", b.md);
    await w.run("rm -r bunken");
    r = await w.run("bada-gpt kaigi"); const r2 = await w.run("touch a.pdf b.docx; bada-claude kaigi a.pdf クイズ"), r3 = await w.run("bada-claude kaigi b.docx クイズ");
    ok("bada-gpt kaigi: 棚が空・端末からの PDF・読めない形式のときは、そう言う", r.st === 2 && /使い方/.test(r.out) && r2.st === 2 && /投稿の窓/.test(r2.out) && r3.st === 2 && /読めません/.test(r3.out), [r, r2, r3]);
    w.fs.write("/home/bada/ryokin.js", code);
    r = await w.run("bunken add toukou/r.md ryokin.js && bunken"); 
    ok("bunken: 資料を棚に保存して一覧する (同じものは二重に保存しない)", r.st === 0 && /✓ \[1\] 体格と運動の記録に関するレポート/.test(r.out) && /✓ \[2\] ryokin\.js/.test(r.out) && w.fs.isFile("/home/bada/bunken/1-r.md") && w.fs.isFile("/home/bada/bunken/index.json") && !/\[3\]/.test((await w.run("bunken add ryokin.js; bunken")).out), r.out);
    r = await w.run("bunken off 1; bada-gpt kaigi '1人あたりの金額を計算したい'");
    ok("bada-gpt kaigi 要望: 棚の印の付いた資料だけを読み、参考文献を plan.md と論文に書く", r.st === 0 && /参考文献 1 件 \(棚から\)/.test(r.out) && /\[1\] ryokin\.js — ソースコード/.test(r.out) && /✓ 計算 \[採用\]/.test(r.out) && /^目的: 1人あたりの金額を計算したい$/m.test(w.fs.read("/home/bada/kikaku/keisan/plan.md")) && /## 参考文献\n[\s\S]*- \[1\] ryokin\.js/.test(w.fs.read("/home/bada/kikaku/keisan/plan.md")) && /## 参考文献/.test(w.fs.read("/home/bada/kikaku/keisan/paper.md")) && w.fs.isFile("/home/bada/kikaku/keisan/shiryo/1-ryokin.js"), r.out);
    r = await w.run("bunken rm 2 && bunken on 1 && bunken && bunken rm 9");
    ok("bunken: 消す・印を付ける・無い番号は断る", r.st === 1 && /消しました: \[2\] ryokin\.js/.test(r.out) && !/\[2\]/.test(r.out.split("参考文献の棚")[1] || "") && /番号 9 の参考文献はありません/.test(r.out) && !w.fs.isFile("/home/bada/bunken/2-ryokin.js"), r.out);
    await w.run("rm -r kikaku/keisan bunken");
  }
  /* PDF の表と、資料を引く部品 */
  {
    const { w9PdfText } = require("../src/pdf.js"), zp = await w9PdfText(new Uint8Array(fs.readFileSync(path.join(__dirname, "fixtures", "report-zaiko.pdf"))));
    ok("PDF: 升目の置き場所がそろった行を、表として読む (見出し 4 列 + 3 行)。ふつうの文は表にしない", /\| 品名 \| 個数 \| 単価 \| 仕入れ日 \|\n\| --- \| --- \| --- \| --- \|\n\| りんご \| 12 \| 150 \| 2026-11-01 \|\n\| みかん \| 30 \| 60 \| 2026-11-03 \|\n\| バナナ \| 8 \| 210 \| 2026-11-05 \|/.test(zp.text) && /^店の在庫を週に一度数えた。結果を次の表に示す。$/m.test(zp.text) && /^棚卸しは月曜の朝に行う。/m.test(zp.text), zp.text);
    const reps = [{ name: "report-zaiko.pdf", text: zp.text, kind: "pdf", pages: zp.pages, title: "在庫の調べ" }];
    let k = K.kkKaigi(reps, "在庫を記録して、資料を言葉で探したい", V, env), plan = K.kkReadPlan(K.kkPlanMd(k.plan, V));
    const shape = plan.screens.map((x) => x.title + "=" + x.parts.map((p) => p.type + ":" + p.arg).join()).join(" / ");
    ok("会議: PDF の表の見出しが記録の項目になり、「探したい」で資料の部品が入る", /record:品名:string, 個数:number, 単価:number, 仕入れ日:date/.test(shape) && /資料を引く=doc:/.test(shape) && k.decisions.some((d) => d.part === "資料 (全文を言葉で探す)" && d.state === "採用") && /^- 資料$/m.test(K.kkPlanMd(k.plan, V)), [shape, k.decisions]);
    let threw = ""; try { K.kkMake(plan, V, env); } catch (e) { threw = e.message; }
    plan.docs = k.plan.docs; const r = K.kkMake(plan, V, env), C = K.kmCore(env), cfgDoc = K.kmResolve(plan, env).screens.map((x) => x.parts.filter((p) => p.type === "doc")[0]).filter(Boolean)[0];
    const f1 = C.docFind(cfgDoc.docs, "みかん", 100), f2 = C.docFind(cfgDoc.docs, "2026-11 バナナ", 100), f3 = C.docFind(cfgDoc.docs, "ぶどう", 100);
    ok("資料の部品: 参考文献の文字をアプリの中に持ち、言葉を含む行を探す (写しが無ければ作らずに知らせる)", /参考文献の写しがありません/.test(threw) && r.files["www/index.html"].indexOf("棚卸しは月曜の朝に行う") > 0 && f1.total === 1 && /みかん \| 30 \| 60/.test(f1.hits[0].text) && f2.total === 1 && /バナナ/.test(f2.hits[0].text) && f3.total === 0 && r.facts.passed === r.facts.checks.length && r.facts.checks.filter((c) => /資料/.test(c.name)).length >= 2 && !r.facts.untested.some((x) => /資料/.test(x)), [threw, f1, f2, r.facts.checks.filter((c) => !c.ok)]);
    k = K.kkKaigi(reps, "在庫の合計を計算したい", V, env);
    ok("会議: 要望に「探す」などが無ければ、資料の部品は入れずに見送りと書く", !k.plan.screens.some((x) => x.parts.some((p) => p.type === "doc")) && k.decisions.some((d) => d.part === "資料 (全文を言葉で探す)" && d.state === "見送り"), k.decisions);
    w.fs.write("/home/bada/z.md", "# 在庫のメモ\n\n| 品名 | 個数 |\n| --- | --- |\n| りんご | 12 |\n\n棚卸しは月曜の朝に行う。\n");
    const r2 = await w.run("bunken add z.md && bada-gpt kaigi 在庫を記録して資料を検索したい && bada-gpt make kikaku/zaiko");
    ok("bada-gpt kaigi → make: 企画の shiryo/ の写しから、資料の部品を作り直せる", r2.st === 0 && w.fs.read("/home/bada/kikaku/zaiko/www/index.html").indexOf("棚卸しは月曜の朝に行う") > 0 && /^- 資料$/m.test(w.fs.read("/home/bada/kikaku/zaiko/plan.md")), r2.out.slice(-600));
    await w.run("rm -r kikaku/zaiko bunken z.md");
  }
  /* 外部の AI (Claude API) に書いてもらう — API は模擬 */
  {
    const reply = fs.readFileSync(path.join(__dirname, "fixtures", "ai-reply.txt"), "utf8"), sse = (text, stop) => new Response(["event: message_start", "data: " + JSON.stringify({ type: "message_start", message: { model: "claude-opus-5-5", usage: { input_tokens: 321 } } }), ""].concat(text.match(/[\s\S]{1,700}/g).map((c) => "data: " + JSON.stringify({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: c } }))).concat(["data: " + JSON.stringify({ type: "message_delta", delta: { stop_reason: stop || "end_turn" }, usage: { output_tokens: 654 } }), ""]).join("\n"), { status: 200 });
    net.reply = () => sse(reply); W9Ai.key.set("", false);
    r = await w.run("bada-claude ai 来客を数えるアプリ");
    ok("ai: API キーを入れていなければ、何も送らずに断る", r.st === 2 && /API キーがありません/.test(r.out) && net.calls.length === 0, r.out);
    w.fs.write("/home/bada/t.md", "# 体格のメモ\n標準体重 = 22 × (身長/100)^2\n"); await w.run("apikey set sk-ant-test-0000000000KEY1 && bunken add t.md");
    r = await w.run("bada-claude ai '来客を数えるアプリ。みんなで共有したい'");
    const sent = net.calls[0] ? JSON.parse(net.calls[0].o.body) : {}, d = "/home/bada/kikaku/raikyaku/";
    ok("ai: 要望と棚の参考文献を、決めた形で api.anthropic.com に送る (ストリーミング、キーはヘッダだけ)", net.calls.length === 1 && net.calls[0].url === "https://api.anthropic.com/v1/messages" && net.calls[0].o.headers["x-api-key"] === "sk-ant-test-0000000000KEY1" && net.calls[0].o.headers["anthropic-version"] === "2026-10-21" && sent.model === "claude-opus-5-5" && sent.stream === true && sent.max_tokens === 64000 && !("temperature" in sent) && /<request>\n来客を数えるアプリ。みんなで共有したい\n<\/request>/.test(sent.messages[0].content) && /<reference index="1" name="t.md"[\s\S]*標準体重 = 22 × \(身長\/100\)\^2/.test(sent.messages[0].content) && /一枚で完結/.test(sent.system) && net.calls[0].o.body.indexOf("sk-ant") < 0, [net.calls.length, sent]);
    const html = w.fs.isFile(d + "www/index.html") ? w.fs.read(d + "www/index.html") : "", pl = w.fs.isFile(d + "plan.md") ? w.fs.read(d + "plan.md") : "";
    ok("ai: 返ってきた HTML をアプリ本体にし、通信を止める CSP を差し込み、一式 (ビルド・論文・企画書・記録・資料の写し) を書く", r.st === 0 && /来客カウンター/.test(html) && html.indexOf(K.KK_AI_CSP) >= 0 && /<meta name="generator" content="bada-w9-ai">/.test(html) && ["cordova/config.xml", "electron/package.json", ".github/workflows/build.yml", "paper.md", "paper.tex", "paper.html", "README.md", "ai.md", "shiryo/1-t.md"].every((f) => w.fs.isFile(d + f)) && /^種類: ai$/m.test(pl) && /^モデル: claude-opus-5-5$/m.test(pl) && /^目的: 来客を数えるアプリ。みんなで共有したい$/m.test(pl) && /## 参考文献\n\n- \[1\] 体格のメモ \(t\.md\)/.test(pl) && /共有の機能は作れなかった/.test(pl), [r.out, pl]);
    const paper = w.fs.isFile(d + "paper.md") ? w.fs.read(d + "paper.md") : "", all = w.fs.list(d.slice(0, -1)).map((f) => w.fs.isFile(d + f) ? w.fs.read(d + f) : "").join("") + html + paper;
    ok("ai: 論文と端末に、外部の AI が書いたこと・形しか検査していないことを書き、API キーはどのファイルにも残さない", /外部の AI モデル claude-opus-5-5 が書いた/.test(paper) && /動作が要望どおりかどうかは確かめていない/.test(paper) && /入力 321 トークン、出力 654 トークン/.test(paper) && /## 参考文献/.test(paper) && /動作が要望どおりかは確かめていません/.test(r.out) && /形だけを検査しました \(4 \/ 4\)/.test(r.out) && all.indexOf("sk-ant") < 0 && Object.keys(JSON.parse(JSON.stringify(w.fs.list("/home/bada")))).length > 0 && !/sk-ant-test/.test(w.fs.read("/home/bada/bunken/index.json")), [r.out, paper.slice(0, 600)]);
    w.fs.write(d + "www/index.html", html.replace("＋1", "＋１")); const before = net.calls.length; r = await w.run("bada-claude make kikaku/raikyaku");
    ok("ai で作ったものの make: AI は呼ばず、手で直した本体のままビルド一式と論文を作り直す", r.st === 0 && net.calls.length === before && /＋１/.test(w.fs.read(d + "www/index.html")) && w.fs.read(d + "www/index.html").split(K.KK_AI_CSP).length === 2, r.out);
    const fx = K.kkAiFacts(K.kkAiSeal("<html><head><script src=\"https://cdn.example.com/x.js\"></script></head><body><script>var a = ;</script></body></html>"));
    ok("ai の形の検査: 外部のスクリプトの読み込みと、文法の誤りを不合格にする", fx.checks[1].ok === false && /cdn\.example\.com/.test(fx.checks[1].detail) && fx.checks[2].ok === false && fx.checks[3].ok === true, fx.checks);
    net.reply = () => new Response(JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }), { status: 401 }); r = await w.run("bada-gpt ai 電卓");
    net.reply = () => sse("すみません、HTML は書けません。"); const r2 = await w.run("bada-gpt ai 電卓");
    net.reply = () => sse(reply, "max_tokens"); const r3 = await w.run("bada-gpt ai 来客");
    ok("ai: キーの誤り・HTML の無い返事・長さで切れた返事を、そのとおりに知らせる", r.st === 1 && /API キーが正しくありません \[HTTP 401 authentication_error\]/.test(r.out) && r2.st === 1 && /アプリ \(HTML\) がありませんでした/.test(r2.out) && /返事が長さの上限で切れました/.test(r3.out) && w.fs.isFile("/home/bada/kikaku/raikyaku-2/www/index.html"), [r.out, r2.out, r3.out]);
    /* AI の会議: プランナー → 企画 → 予見 → エンジニア → 生成 → 動かして検査 → 直し */
    {
      const lines = { "プランナー": "【要望の核心】来客の数をその場で数えたい。\n【言外の望み】片手で押せること (推測)。", "企画": "【案】1. 大きな＋1ボタン (易) 2. 日ごとの合計 (中) 3. 店どうしの共有 (難)\n【組み合わせ】1 と 2。", "予見": "【つまずく所】押し間違いで数が増えすぎる (見込み 高)。\n【先に打つ手】一つ戻すボタンを入れる。", "エンジニア": "【採る案・見送る案】1 と 2 を採る。3 は通信が要るので見送る。一つ戻すボタンも採る。\n【技法】数は localStorage に日付ごとに持つ。", "検査": "判定: 合格\n未確認: 押したあとの保存" };
      const who = (o) => { const b = JSON.parse(o.body), sy = b.system; return /あなたはプランナーです/.test(sy) ? "プランナー" : /あなたは企画の担当です/.test(sy) ? "企画" : /あなたは予見の担当です/.test(sy) ? "予見" : /あなたはエンジニアです/.test(sy) ? "エンジニア" : /あなたは検査の担当です/.test(sy) ? "検査" : /<problems>/.test(b.messages[0].content) ? "直し" : "生成"; };
      const start = net.calls.length; net.reply = (u, o) => { const k = who(o); return sse(lines[k] || reply); };
      r = await w.run("bada-claude aikaigi '来客を数えるアプリ。みんなで共有したい'");
      const cs = net.calls.slice(start), bodies = cs.map((c) => JSON.parse(c.o.body)), d2 = "/home/bada/kikaku/raikyaku-3/", km = w.fs.isFile(d2 + "kaigi.md") ? w.fs.read(d2 + "kaigi.md") : "", pm = w.fs.isFile(d2 + "paper.md") ? w.fs.read(d2 + "paper.md") : "";
      ok("aikaigi: プランナー → 企画 → 予見 → エンジニア → 生成 → 検査 の順に送り、あとの人には前の人の発言を渡す (誤りが無ければ 6 回)", cs.map((c) => who(c.o)).join() === "プランナー,企画,予見,エンジニア,生成,検査" && bodies[0].max_tokens === 4000 && bodies[4].max_tokens === 64000 && !/<meeting>/.test(bodies[0].messages[0].content) && /<statement speaker="プランナー">\n【要望の核心】/.test(bodies[1].messages[0].content) && !/speaker="企画"/.test(bodies[1].messages[0].content) && /speaker="企画">\n【案】/.test(bodies[2].messages[0].content) && /speaker="予見">\n【つまずく所】/.test(bodies[3].messages[0].content) && /speaker="エンジニア">\n【採る案・見送る案】/.test(bodies[4].messages[0].content) && /会議 \(<meeting>\) を経て作る/.test(bodies[4].system) && /<app>\n<!doctype html>[\s\S]*来客カウンター/.test(bodies[5].messages[0].content) && !/<references>/.test(bodies[5].messages[0].content) && bodies.slice(0, 5).every((b) => /<request>\n来客を数えるアプリ。みんなで共有したい\n<\/request>/.test(b.messages[0].content) && /標準体重 = 22/.test(b.messages[0].content)), [cs.length, cs.map((c) => who(c.o))]);
      ok("aikaigi: 発言と検査の経過を端末と会議録に残し、論文と企画書に、役は AI で予見は予知でないことを書く (使用量は合計)", r.st === 0 && /プランナー[\s\S]*【要望の核心】[\s\S]*【組み合わせ】[\s\S]*【先に打つ手】[\s\S]*【技法】[\s\S]*全員の案をもとに、アプリを書きます[\s\S]*検査[\s\S]*この環境では動かして確かめられない[\s\S]*検査の役が読んだ \(合格\) — 見つかった誤りはありません/.test(r.out) && /## 3\. 予見\n\n【つまずく所】/.test(km) && /## 5\. 検査と直し\n\n- 書き上がった直後: [^\n]*見つかった誤りは無い\n  - 未確認 \(検査の役\): 押したあとの保存/.test(km) && /ボタンを押して操作した結果は確かめていない/.test(km) && /予見の発言は推測であって、予知ではない/.test(km) && /^会議: プランナー・企画・予見・エンジニア$/m.test(w.fs.read(d2 + "plan.md")) && /予見は推測であって予知ではない/.test(pm) && /入力 1926 トークン、出力 3924 トークン/.test(pm) && km.indexOf("sk-ant") < 0, [r.out.slice(-900), km.slice(-700), pm.match(/入力 \d+ トークン、出力 \d+ トークン/)]);
      /* 動かすと誤りが出て、検査の役も指摘する → エンジニアが直す → もう一度動かして、誤りが消える */
      const broken = reply.replace("draw();\n</script>", "draw(); nai();\n</script>"), runs = [];
      engines.tryRun = async (html) => { runs.push(html); return /nai\(\)/.test(html) ? { errors: ["nai is not defined (9 行目)"], empty: false, timeout: false } : { errors: [], empty: false, timeout: false }; };
      const s2 = net.calls.length; net.reply = (u, o) => { const k = who(o); return sse(k === "生成" ? broken : k === "検査" ? "判定: 直す\n- 一つ戻すボタンが無い。＋1 の横に −1 を足す\n未確認: 保存" : lines[k] || reply.replace("- 共有の機能は作れなかった (通信が要るため)", "- nai() の呼び出しを消し、−1 を足した")); };
      r = await w.run("bada-claude aikaigi 来客を数えるアプリ");
      const c2 = net.calls.slice(s2), fixBody = JSON.parse(c2[6] ? c2[6].o.body : "{\"messages\":[{\"content\":\"\"}]}").messages[0].content, d3 = "/home/bada/kikaku/raikyaku-4/", km3 = w.fs.isFile(d3 + "kaigi.md") ? w.fs.read(d3 + "kaigi.md") : "";
      ok("aikaigi: 動かして出た誤りと検査の指摘をエンジニアに返して直させ、直ったアプリを保存する (送信 7 回)", r.st === 0 && c2.map((c) => who(c.o)).join() === "プランナー,企画,予見,エンジニア,生成,検査,直し" && runs.length === 2 && runs[0].indexOf(K.KK_AI_CSP) > 0 && /<current_app>[\s\S]*nai\(\);[\s\S]*<\/current_app>/.test(fixBody) && /- 動かしたときの誤り: nai is not defined \(9 行目\)\n- 検査の指摘: 一つ戻すボタンが無い/.test(fixBody) && /機能を減らして誤りを消すことはしない/.test(fixBody) && !/nai\(\)/.test(w.fs.read(d3 + "www/index.html")) && /✗ 動かしたときの誤り: nai is not defined[\s\S]*見つかった 2 件を直します \(1 回目\)[\s\S]*直し 1 回目のあと: 読み込んで動かした \(誤り 0 件\) — 見つかった誤りはありません/.test(r.out) && /- 直し 1 回目のあと: 読み込んで動かした \(誤り 0 件\)。見つかった誤りは無い/.test(km3) && /nai\(\) の呼び出しを消し/.test(w.fs.read(d3 + "plan.md")), [c2.map((c) => who(c.o)), r.out.slice(-1200)]);
      /* 直しても直らないとき: 2 回でやめ、残った所を正直に書く */
      const s3 = net.calls.length; net.reply = (u, o) => { const k = who(o); return sse(k === "検査" ? lines[k] : lines[k] || broken); };
      r = await w.run("bada-claude aikaigi 来客を数えるアプリ"); const c3 = net.calls.slice(s3), d4 = "/home/bada/kikaku/raikyaku-5/";
      ok("aikaigi: 直しは 2 回まで。直らなければ、残った所を端末・会議録・企画書に書いて保存する (送信 8 回)", c3.map((c) => who(c.o)).join() === "プランナー,企画,予見,エンジニア,生成,検査,直し,直し" && /直しきれずに残った所が 1 件あります/.test(r.out) && /\*\*直しきれずに残った所が 1 件ある。\*\*/.test(w.fs.read(d4 + "kaigi.md")) && /直しきれずに残った所 \(Bada w9 の検査から\): 動かしたときの誤り: nai is not defined/.test(w.fs.read(d4 + "plan.md")) && /nai\(\)/.test(w.fs.read(d4 + "www/index.html")), [c3.map((c) => who(c.o)), r.out.slice(-700)]);
      delete engines.tryRun;
      const n0 = net.calls.length; net.reply = (u, o) => who(o) === "企画" ? new Response(JSON.stringify({ type: "error", error: { type: "rate_limit_error", message: "slow down" } }), { status: 429 }) : sse(lines[who(o)] || reply);
      r = await w.run("bada-claude aikaigi 来客を数える"); const r4 = await w.run("bada-claude make kikaku/raikyaku-3");
      ok("aikaigi: 途中の役で止まったら、誰のところで止まったかを言い、アプリは作らない。make は会議の記述を保つ", r.st === 1 && /企画の発言で止まりました — 回数か利用額の上限に達しました/.test(r.out) && net.calls.length === n0 + 2 && !w.fs.exists("/home/bada/kikaku/raikyaku-6") && r4.st === 0 && /の役を順に演じて会議をした/.test(w.fs.read(d2 + "paper.md")), [r.out, net.calls.length - n0]);
      await w.run("rm -r kikaku/raikyaku-3 kikaku/raikyaku-4 kikaku/raikyaku-5");
    }
    r = await w.run("apikey; apikey clear; apikey; bada-claude ai 電卓; bada-claude aikaigi 電卓");
    ok("apikey: 状態は伏せ字で見せ、消したあとは送らない", /API キー: sk-ant-…KEY1 \(26 文字\)/.test(r.out) && /API キー: \(未設定\)/.test(r.out) && r.st === 2 && !/0000000000/.test(r.out), r.out);
    await w.run("rm -r kikaku/raikyaku kikaku/raikyaku-2 bunken t.md");
  }
  /* 企画書を書き換えて、画面と部品を足す */
  r = await w.run("bada-claude make BMIを計算するアプリ"); ok("bada-claude make (compose)", r.st === 0 && w.fs.isFile("/home/bada/kikaku/bmi/www/index.html") && /画面や部品を変えるには/.test(r.out), r.out);
  const bmiPlan = w.fs.read("/home/bada/kikaku/bmi/plan.md");
  w.fs.write("/home/bada/kikaku/bmi/plan.md", bmiPlan.replace("## 企画の原文", "## 画面: 歩いた日\n\n- 記録: 日付:date, 歩数:number\n- 集計: 歩数 を 月 ごと\n- 説明: 歩いた日に書く。\n\n## 画面: 道具\n\n- サイコロ: 12\n- 橋\n\n## 企画の原文"));
  r = await w.run("bada-claude make kikaku/bmi");
  ok("plan.md に画面と部品の行を足すと、そのとおりに作り直す", r.st === 0 && (function(){ const h = w.fs.read("/home/bada/kikaku/bmi/www/index.html"), cfg = JSON.parse(h.match(/var CFG = (.*);\n/)[1]); return cfg.screens.map((s) => s.title + ":" + s.parts.map((x) => x.type).join("+")).join(" ") === "BMI:calc 歩いた日:record+agg+text 道具:lot+bridge" && cfg.screens[2].parts[0].items.length === 12 && /hashiInterpret/.test(h); })(), r.out);
  const bad = async (from, to) => { w.fs.write("/home/bada/kikaku/bmi/plan.md", bmiPlan.replace(from, to)); return w.run("bada-claude make kikaku/bmi"); };
  r = await bad("## 企画の原文", "## 画面: x\n\n- 魔法: 何でも\n\n## 企画の原文"); ok("無い部品は、使える部品を挙げて断る", r.st === 1 && /部品「魔法」はありません/.test(r.out) && /チェックリスト/.test(r.out), r);
  r = await bad("round(体重 / (身長/100)^2, 1) ;", "round(体重 / (身長/100)^2, 1 ;"); ok("式の誤りは場所を言って断る", r.st === 1 && /BMI の式/.test(r.out), r);
  r = await bad("round(体重 / (身長/100)^2, 1) ;", "round(体重 / 胴回り, 1) ;"); ok("入力に無い名前を式で使うと断る", r.st === 1 && /「胴回り」は、入力にも前の出力にもありません/.test(r.out), r);
  r = await bad("## 企画の原文", "## 画面: x\n\n- グラフ: 金額 を 月 ごと\n\n## 企画の原文"); ok("合う記録の無いグラフは理由を言って断る", r.st === 1 && /合う記録がありません/.test(r.out), r);
  r = await w.run("bada-gpt make --parts"); ok("make --parts が部品の一覧を出す", r.st === 0 && /- 計算: /.test(r.out) && /作れないもの/.test(r.out), r.out);
  /* 式の中核 */
  const C = (function(){ const c = {}; vm.createContext(c); vm.runInContext(rtSource().split("/* ── 画面 ──")[0] + "\nthis.ev = function(s, v){ return kmEval(kmParseExpr(s), v || {}); }; this.fmt = kmFmt; this.dur = kmDur; this.group = kmGroup;", c); return c; })();
  const thrown = (f) => { try { f(); return ""; } catch (e){ return e.message; } };
  ok("式: 優先順位・べき乗・単項マイナス・全角", C.ev("1 + 2 * 3") === 7 && C.ev("2 ^ 3 ^ 2") === 512 && C.ev("-2 ^ 2") === -4 && C.ev("（１０ ＋ ２）× ３ ÷ ４") === 9 && C.ev("10 % 4") === 2);
  ok("式: 比較・if・文字列・関数", C.ev('if(点 >= 60 && 点 <= 100, "合格", "不合格")', { 点: 60 }) === "合格" && C.ev("round(10 / 3, 2)") === 3.33 && C.ev('"計 " + 3') === "計 3" && C.ev("max(1, 5, 3) + sqrt(16)") === 9);
  ok("式: 知らない名前・関数・JavaScript は実行しない", /分かりません/.test(thrown(() => C.ev("constructor"))) && /関数「alert」はありません/.test(thrown(() => C.ev("alert(1)"))) && /式を読めません/.test(thrown(() => C.ev("a = 1", { a: 1 }))) && /式を読めません/.test(thrown(() => C.ev("1; 2"))));
  ok("時間の読み取りと集計", C.dur("1時間5分") === 3900 && C.dur("90秒") === 90 && C.dur("25") === 1500 && JSON.stringify(C.group([{ d: "2026-01-03", v: 2 }, { d: "2026-02-01", v: 5 }, { d: "2026-01-20", v: 1 }], "v", { key: "d", unit: "month" }).map((g) => [g.k, g.v, g.n])) === '[["2026-01",3,2],["2026-02",5,1]]');

  console.log("── 組み立て");
  const html = build();
  ok("index.html は最新", require("fs").readFileSync(path.join(__dirname, "..", "index.html"), "utf8") === html);
  ok("外部への参照が無い (単一ファイル・オフライン)", !/<script[^>]+src=|<link[^>]+href=|@import/i.test(html.replace(/var W9_STUDIO = [^\n]*\n/, "")));

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
