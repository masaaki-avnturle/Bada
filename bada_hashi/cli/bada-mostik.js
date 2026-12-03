#!/usr/bin/env node
/* ============================================================================
 * bada-mostik — Bada 橋 (BadaMostik) の端末版。mlterm / bash からそのまま使う。
 *
 *   bada-mostik                 対話 (一行ずつ Bada 橋 方言を実行)
 *   bada-mostik FILE.bada       プログラムを実行
 *   bada-mostik --demo [名前]   見本を実行 (既定 mostik)
 *   bada-mostik --list          見本の一覧
 *   bada-mostik --help
 *
 * エンジンは ../index.html (アプリ本体) の中のものをそのまま読み込む。
 * 写しを持たないので、画面版と端末版は必ず同じ結果になる。
 * Ubuntu 22.04 の nodejs (12 系) でも動くよう、新しい構文は使っていない。
 * ==========================================================================*/
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), readline = require("readline");
var childProcess = require("child_process");

function loadEngine(){
  var htmlPath = process.env.BADA_MOSTIK_HTML || path.join(__dirname, "..", "index.html");
  var html;
  try { html = fs.readFileSync(htmlPath, "utf8"); }
  catch (e){ throw new Error("アプリ本体が見つかりません: " + htmlPath); }
  var m = html.match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error("アプリ本体にエンジンがありません: " + htmlPath);
  var a = m[1].indexOf("/* ── 1. 乱数"), b = m[1].indexOf("/* ── 6. 画面");
  if (a < 0 || b < 0) throw new Error("エンジンの節の目印が見つかりません");
  var sb = { Math: Math, Float64Array: Float64Array, Uint8Array: Uint8Array, ArrayBuffer: ArrayBuffer, DataView: DataView,
             Object: Object, Array: Array, String: String, Number: Number, JSON: JSON, RegExp: RegExp, Error: Error, parseInt: parseInt, parseFloat: parseFloat };
  vm.createContext(sb);
  vm.runInContext('"use strict";\n' + m[1].slice(a, b) +
    "\nthis.E = { hashiInterpret: hashiInterpret, hashiEnv: hashiEnv, SAMPLES: SAMPLES, machineLogical: machineLogical, cvProbs: cvProbs, bitsOf: bitsOf, wordOf: wordOf, machineFrozen: machineFrozen };", sb);
  return sb.E;
}

var TTY = process.stdout.isTTY;
function paint(code, s){ return TTY ? "\u001b[" + code + "m" + s + "\u001b[0m" : s; }
var gold = function(s){ return paint("33", s); }, dim = function(s){ return paint("2", s); }, red = function(s){ return paint("31", s); }, green = function(s){ return paint("32", s); };

var HELP = [
  "Bada 橋 (BadaMostik) — 文字を介さない機械間交信",
  "",
  "使い方:",
  "  bada-mostik                 対話",
  "  bada-mostik FILE.bada       プログラムを実行",
  "  bada-mostik --demo [名前]   見本を実行 (既定 mostik)",
  "  bada-mostik --list          見本の一覧",
  "",
  "対話の中で使える命令:",
  "  :help            この説明          :list            見本の一覧",
  "  :demo 名前       見本を実行        :cat 名前        見本を表示",
  "  :run FILE        ファイルを実行    :vim FILE        vim で編集",
  "  :show            機械と橋の様子    :reset           最初からやり直す",
  "  :quit            終了",
  "",
  "Bada 橋 方言 (日本語表記も可):",
  "  machine A qubits 3 seed 11      bridge A -> B layers 6",
  "  calibrate 24 thought            train 300",
  "  secret A 101                    send A -> B via bridge   (または text)",
  "  B: head                         B: measure",
  "  fidelity 200                    task bv 400              frozen",
  ""
].join("\n");

function bar(p, width){ var n = Math.round(p * width), s = ""; for (var i = 0; i < width; i++) s += i < n ? "█" : "·"; return s; }
function spark(hist, cols){
  var ticks = "▁▂▃▄▅▆▇█", s = "";
  for (var c = 0; c < cols; c++){
    var v = hist[Math.min(hist.length - 1, Math.floor(c * hist.length / cols))];
    s += ticks.charAt(Math.max(0, Math.min(7, Math.floor(v * 7.999))));
  }
  return s;
}
function show(E, env){
  var out = [], names = Object.keys(env.machines);
  if (!names.length) return ["(まだ機械がありません。例: machine A qubits 3 seed 11)"];
  names.forEach(function(name){
    var m = env.machines[name], p = E.cvProbs(E.machineLogical(m));
    out.push(gold("機械 " + name) + "  " + m.n + " 量子ビット  種 " + m.seed + "  U 検査和 " + m.sum0 + (E.machineFrozen(m) ? green("  凍結 ✓") : red("  変化 ✗")));
    for (var k = 0; k < p.length; k++) out.push("  " + E.bitsOf(k, m.n) + " " + E.wordOf(k, m.n) + " " + bar(p[k], 24) + " " + p[k].toFixed(3));
  });
  if (env.bridge){
    var b = env.bridge;
    out.push(gold("橋 " + env.from + " → " + env.to) + "  " + b.layers + " 層  θ " + b.theta.length + " 個  " + b.t + " 歩");
    if (b.history.length) out.push("  忠実度 " + spark(b.history, 40) + " " + b.history[b.history.length - 1].toFixed(4));
    else out.push("  (未訓練)");
  }
  return out;
}

function runSource(E, src, env){
  var r = E.hashiInterpret(src, { env: env });
  r.out.forEach(function(l){ console.log(/^エラー:/.test(l) ? red(l) : l); });
  return !r.error;
}
function listSamples(E){
  Object.keys(E.SAMPLES).forEach(function(k){ console.log("  " + gold(k) + "  " + E.SAMPLES[k].split("\n")[0].replace(/^#\s*/, "")); });
}

function repl(E){
  var env = E.hashiEnv(20261203), interactive = !!process.stdin.isTTY, failed = false, closed = false;
  if (interactive){
    console.log(gold("Bada 橋 (BadaMostik)") + " — 文字を介さない機械間交信");
    console.log(dim("一行ずつ実行します。:help で説明、:demo mostik で見本、:quit で終了。"));
  }
  var rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: interactive, prompt: interactive ? gold("橋> ") : "" });
  function handle(line){
    var s = line.trim(), m;
    if (!s) return;
    if (s === ":quit" || s === ":q" || s === "exit" || s === "quit"){ closed = true; rl.close(); return; }
    if (s === ":help" || s === "help"){ console.log(HELP); return; }
    if (s === ":list"){ listSamples(E); return; }
    if (s === ":show"){ show(E, env).forEach(function(l){ console.log(l); }); return; }
    if (s === ":reset"){ env = E.hashiEnv(20261203); console.log("最初からやり直します。"); return; }
    if ((m = s.match(/^:(demo|cat)\s*(\S*)$/))){
      var name = m[2] || "mostik";
      if (!E.SAMPLES[name]){ console.log(red("見本がありません: " + name)); failed = true; return; }
      if (m[1] === "cat"){ console.log(E.SAMPLES[name]); return; }
      env = E.hashiEnv(20261203); if (!runSource(E, E.SAMPLES[name], env)) failed = true; return;
    }
    if ((m = s.match(/^:run\s+(.+)$/))){
      var src; try { src = fs.readFileSync(m[1].trim(), "utf8"); } catch (e){ console.log(red("読めません: " + m[1].trim())); failed = true; return; }
      if (!runSource(E, src, env)) failed = true; return;
    }
    if ((m = s.match(/^:vim\s*(.*)$/))){
      if (!interactive){ console.log(red(":vim は対話のときだけ使えます")); failed = true; return; }
      var args = m[1].trim() ? [m[1].trim()] : [];
      rl.pause();
      var ed = childProcess.spawnSync("vim", args, { stdio: "inherit" });
      rl.resume();
      if (ed.error) console.log(red("vim を起動できません: " + ed.error.message));
      else if (args.length) console.log(dim("実行するには  :run " + args[0]));
      return;
    }
    if (s.charAt(0) === ":"){ console.log(red("未知の命令: " + s + "  (:help で一覧)")); failed = true; return; }
    if (!runSource(E, s, env)) failed = true;
  }
  rl.on("line", function(line){
    if (closed) return;
    handle(line);
    if (interactive && !closed) rl.prompt();
  });
  rl.on("close", function(){ process.exit(!interactive && failed ? 1 : 0); });
  if (interactive) rl.prompt();
}

function main(argv){
  if (argv[0] === "--help" || argv[0] === "-h"){ console.log(HELP); return 0; }
  var E = loadEngine();
  if (argv[0] === "--list"){ listSamples(E); return 0; }
  if (argv[0] === "--demo"){
    var name = argv[1] || "mostik";
    if (!E.SAMPLES[name]){ console.error("見本がありません: " + name + "  (--list で一覧)"); return 2; }
    return runSource(E, E.SAMPLES[name], E.hashiEnv(20261203)) ? 0 : 1;
  }
  if (argv[0] && argv[0].charAt(0) === "-"){ console.error("未知のオプション: " + argv[0] + "  (--help で説明)"); return 2; }
  if (argv[0]){
    var src; try { src = fs.readFileSync(argv[0], "utf8"); } catch (e){ console.error("読めません: " + argv[0]); return 2; }
    return runSource(E, src, E.hashiEnv(20261203)) ? 0 : 1;
  }
  repl(E); return -1;
}
try { var code = main(process.argv.slice(2)); if (code >= 0) process.exit(code); }
catch (e){ console.error("bada-mostik: " + e.message); process.exit(2); }
