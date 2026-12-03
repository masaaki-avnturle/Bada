#!/usr/bin/env node
/* 端末版 BadaMostik (cli/bada-mostik.js) の検査。  node tools/cli-test.js */
"use strict";
var cp = require("child_process"), path = require("path"), fs = require("fs"), os = require("os");
var CLI = path.join(__dirname, "..", "cli", "bada-mostik.js");
var pass = 0, fail = 0;
function run(args, input){
  var r = cp.spawnSync(process.execPath, [CLI].concat(args), { input: input || "", encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
function ok(name, cond, detail){
  if (cond){ pass++; console.log("  ok  " + name); }
  else { fail++; console.log("  NG  " + name + (detail ? "\n      " + String(detail).slice(0, 400) : "")); }
}

var r = run(["--help"]);
ok("--help", r.code === 0 && /bada-mostik FILE\.bada/.test(r.out), r.out + r.err);

r = run(["--list"]);
ok("--list は 4 つの見本を出す", r.code === 0 && ["mostik", "word_only", "entangle", "nihongo"].every(function(k){ return r.out.indexOf(k) >= 0; }), r.out + r.err);

r = run(["--demo", "mostik"]);
ok("--demo mostik が通る", r.code === 0 && /橋/.test(r.out) && !/エラー:/.test(r.out), r.out.slice(-400) + r.err);
var m = r.out.match(/橋 ([0-9.]+)\s+\(当て推量/);
ok("橋は BV 課題を解く (> 0.95)", m && parseFloat(m[1]) > 0.95, r.out.slice(-300));
var t = r.out.match(/文字 ([0-9.]+)\s+橋/);
ok("文字の通信路は当て推量なみ (< 0.5)", t && parseFloat(t[1]) < 0.5, r.out.slice(-300));

r = run(["--demo", "nai"]);
ok("無い見本は終了コード 2", r.code === 2, r.out + r.err);

r = run(["--nazo"]);
ok("未知のオプションは終了コード 2", r.code === 2, r.out + r.err);

/* ファイル実行: 同梱の見本プログラムは全部通る */
var dir = path.join(__dirname, "..", "programs");
fs.readdirSync(dir).filter(function(f){ return /\.bada$/.test(f); }).forEach(function(f){
  var q = run([path.join(dir, f)]);
  ok("programs/" + f, q.code === 0 && !/エラー:/.test(q.out), q.out.slice(-300) + q.err);
});

r = run([path.join(os.tmpdir(), "bada-mostik-nai-" + process.pid + ".bada")]);
ok("無いファイルは終了コード 2", r.code === 2, r.out + r.err);

/* 対話 (パイプ入力): 状態が行をまたいで保たれる */
r = run([], [
  "machine A qubits 2 seed 3", "machine B qubits 2 seed 4", "bridge A -> B layers 4",
  "calibrate 16 thought", "train 250", "secret A 10", "send A -> B via bridge", "B: head",
  ":show", "B: measure", ":quit"].join("\n") + "\n");
ok("対話: 橋で渡した思考を B が読み出す", r.code === 0 && /B: measure → 10/.test(r.out), r.out.slice(-400) + r.err);
ok("対話: :show が機械と橋を描く", /機械 A/.test(r.out) && /機械 B/.test(r.out) && /忠実度/.test(r.out) && /凍結/.test(r.out), r.out.slice(-600));

r = run([], ":list\n:cat nihongo\n:reset\n:show\n");
ok("対話: :list / :cat / :reset", r.code === 0 && /word_only/.test(r.out) && /まだ機械がありません/.test(r.out), r.out + r.err);

r = run([], "hello\n");
ok("対話: 解釈できない行は終了コード 1", r.code === 1 && /エラー:/.test(r.out), r.out + r.err);

r = run([], ":nazo\n");
ok("対話: 未知の命令は終了コード 1", r.code === 1, r.out + r.err);

/* 画面版と同じエンジンか: アプリ本体を差し替えると読み込みに失敗する */
var bad = cp.spawnSync(process.execPath, [CLI, "--list"], { encoding: "utf8", env: Object.assign({}, process.env, { BADA_MOSTIK_HTML: path.join(os.tmpdir(), "nai-" + process.pid + ".html") }) });
ok("アプリ本体が無ければ終了コード 2", bad.status === 2 && /見つかりません/.test(bad.stderr), bad.stdout + bad.stderr);

console.log("\n" + pass + " 件 合格 / " + fail + " 件 失敗");
process.exit(fail ? 1 : 0);
