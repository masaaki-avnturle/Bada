#!/usr/bin/env node
/* test.js — Bada Penrose Studio の単体テスト。bada_ruby の原本の出力 (bada_mostik/tools/ruby-ref.json) と比べる */
"use strict";
const fs = require("fs"), path = require("path");
const A = require("../src/app.js"), ref = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "bada_mostik", "tools", "ruby-ref.json"), "utf8"));
const rb = path.join(__dirname, "..", "..", "bada_ruby", "bada");
let pass = 0, fail = 0;
function ok(c, name, detail) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (detail ? "\n      " + detail : "")); } }
const vals = v => Object.keys(v).map(k => k + "=" + JSON.stringify(v[k])).join("\n");

console.log("Bada 言語で書いた PenroseStudio (原本の .bada を、そのまま実行する)");
{
  const bad = ref.bada.filter(b => { const r = A.run(b.src); return !r.ok || r.out.join("\n") + "\n" !== b.out; });
  ok(ref.bada.length === 17 && bad.length === 0, "Bada 言語のプログラム 17 本の出力が、原本の Ruby の処理系と 1 文字ずつ同じ", bad.map(b => b.src.slice(-50)).join(" | "));
  ok(Object.keys(A.FILES).every(f => A.source(f) === fs.readFileSync(path.join(rb, f), "utf8")) && A.source("lib/none.bada") === null && /return Penrose\.compute\(drawing\)/.test(A.source("lib/engines.bada")), "入っている .bada の 4 つのファイルは、bada_ruby の原本と同じ (書き換えていない)");
  const d = A.run(A.demoProgram()), p = A.run(A.penroseProgram("[A]-[B]")), v = A.run(A.penroseProgram("i-[A]\n   |\n  [B]-j"));
  ok(d.ok && d.out.join("\n") + "\n" === ref.bada[0].out && p.out[1] === "A_{k1} B_{k1} → R_{}" && v.out[1] === "A_{i k1} B_{j k1} → R_{i j}" && d.libraries.join() === "Core,Mani,Engines", "見本のプログラム (demo_penrose) と、絵記号を渡すプログラムが動く (改行のある絵記号も)");
  const app = A.run(A.appProgram()), q = "ゼータ関数とリーマン予想の素数", app2 = A.run(A.appProgram(q), { seed: 7 }), pr = ref.prover.filter(r => r.q === q)[0], ba = ref.basal.filter(r => r.q === q && r.seed === 42)[0], t = app2.out.join("\n");
  ok(app.ok && app.out[0] === "================ Bada 未知事前エンジン ================" && app.out.indexOf("H (シャノン) = 4.96982") > 0 && app.out.indexOf("A_{i k1} B_{k1 j} → R_{i j}") > 0 && app2.ok && t.indexOf(pr.render) > 0 && t.indexOf(ba.render) > 0 && t.indexOf("質問: " + q) > 0,
    "アプリ本体 (unknown_engine.bada) が、原本のまま動く。質問を変えたときの、証明と大脳基底核の部分は、原本の出力と同じ");
  const e = [A.run("print x"), A.run('import "ruby:Math as M"'), A.run("while true\nend", { maxSteps: 500 }), A.run('print "a" + 1'), A.run("def f()\n  return 1")];
  ok(e.every(r => !r.ok && r.error) && /未定義の名前 x/.test(e[0].error) && /外部の言語/.test(e[1].error) && /手順が多すぎます/.test(e[2].error) && /end が足りません/.test(e[4].error), "誤りのあるプログラムは、理由を言って止まる (終わらない繰り返しも止まる)");
}
console.log("図式の計算・論文・プログラム");
{
  const badS = ref.studio.filter(s => A.document("paper", s.d, vals(s.v), s.q) !== s.paper || A.document("code", s.d, vals(s.v)) !== s.code || A.document("standalone", s.d, vals(s.v)) !== s.standalone || A.document("ask", s.d, vals(s.v), s.q) !== s.ask);
  const badP = ref.pen.filter(s => { const c = A.compute(s.d, vals(s.v)); return !c.ok || c.einsum !== s.einsum || JSON.stringify(c.result) !== JSON.stringify(s.result); });
  ok(ref.studio.length === 6 && badS.length === 0 && ref.pen.length === 10 && badP.length === 0 && A.palette() === ref.palette, "図式 10 通りの計算と、論文・Ruby のプログラム・単独の Ruby・自動解答 (6 通り)・絵記号の一覧が、原本と同じ", badS.length + " / " + badP.length);
  const c = A.compute("i-[A]-[B]-j", "A=[[1,2],[3,4]]\nB=[[5,6],[7,8]]"), L = A.layout(c.diagram), t = A.computeText("i-[A]-[B]-j", "A=[[1,2],[3,4]]\nB=[[5,6],[7,8]]");
  ok(c.ok && JSON.stringify(c.result) === "[[19,22],[43,50]]" && /結果: \[\[19,22\],\[43,50\]\]/.test(t) && L.boxes.map(b => b.name).join() === "A,B" && L.wires.length === 1 && L.wires[0].label === "k1" && L.frees.map(f => f.label).join() === "i,j" && /記号式だけ/.test(A.computeText("i-[A]-[B]-j", "")),
    "行列の積 [[1,2],[3,4]]·[[5,6],[7,8]] = [[19,22],[43,50]]。図の配置は、箱 2 つ・縮約の線 1 本・自由添字 i, j");
  const pv = A.parseValues("A=[1,2]  B=[3,4]\nC = [[1]]");
  ok(JSON.stringify(pv.values) === '{"A":[1,2],"B":[3,4],"C":[[1]]}' && !pv.error && /読めません/.test(A.parseValues("A=[1,").error) && /読めません/.test(A.parseValues("なにか").error) && !A.compute("abc", "").ok && /箱 \[X\] が見つかりません/.test(A.compute("abc", "").error) && /読めません/.test(A.document("paper", "i-[A]-j", "A=[")) && A.EXAMPLES.every(x => A.compute(x.drawing, x.values).ok),
    "箱の値の読み取り (1 行に 1 つ、または空白で区切る)。読めない値・箱の無い絵は、理由を言う。見本は 5 つとも計算できる");
}
console.log("配布するページ");
{
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), ui = fs.readFileSync(path.join(__dirname, "..", "src", "ui.html"), "utf8"), app = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  const ver = [fs.readFileSync(path.join(__dirname, "..", "app", "cordova", "config.xml"), "utf8").match(/version="([\d.]+)"/)[1], JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "electron", "package.json"), "utf8")).version];
  ok(html.indexOf("BadaPenroseStudio") > 0 && html.indexOf("library Engines") > 0 && !/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(ui + app) && !/fetch\(|XMLHttpRequest|WebSocket|localStorage|eval\(|new Function/.test(ui + app) && /default-src 'none'/.test(html) && !/src=|href=/.test(ui) && ver.every(v => v === A.VERSION) && A.LIMITS.length === 6 && /添字の式までです/.test(A.LIMITS[0]) && /通信をしません/.test(A.LIMITS[5]),
    "index.html は 1 つのファイルで完結し、外部を読まない (通信・保存・eval を使わない。CSP で通信を止めてある)。版の番号が 3 か所で同じ。限界の説明が入っている", ver.join());
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
