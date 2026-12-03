#!/usr/bin/env node
/* Bada w9 の検査: bash 互換シェル、仮想ファイル系、bada-mostik / bada-gpt / bada。
 *   node bada_w9/tools/w9-test.js
 * 画面 (w9wm / 端末) は tools/ui-test.js がブラウザで検査する。 */
"use strict";
const vm = require("vm"), path = require("path");
const { parts, build } = require("./build.js");
const { w9Vfs, w9Shell, w9Parse } = require("../src/shell.js");
const { w9Programs } = require("../src/programs.js");

const p = parts(), sb = {};
vm.createContext(sb); vm.runInContext(p.bada, sb); vm.runInContext(p.engines, sb);
const engines = { hashi: sb.W9_HASHI, gpt: sb.W9_GPT, bada: sb.BadaLang };
const strip = (s) => s.replace(/\u001b\[[0-9;]*m/g, "");

function world(store){
  const w = { out: "", feed: [], opened: [], edits: [] };
  w.io = {
    print: (s) => { w.out += s; }, clear: () => { w.out = ""; },
    readLine: (prompt) => { w.out += prompt; if (!w.feed.length) return Promise.resolve(null); const l = w.feed.shift(); if (l === "^C") return Promise.reject({ interrupt: true }); w.out += l + "\n"; return Promise.resolve(l); },
    open: (kind, arg) => { w.opened.push([kind, arg]); },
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

  console.log("── 組み立て");
  const html = build();
  ok("index.html は最新", require("fs").readFileSync(path.join(__dirname, "..", "index.html"), "utf8") === html);
  ok("外部への参照が無い (単一ファイル・オフライン)", !/<script[^>]+src=|<link[^>]+href=|@import/i.test(html.replace(/var W9_STUDIO = [^\n]*\n/, "")));

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
