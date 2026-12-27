#!/usr/bin/env node
/* appgen-test.js — アプリ自動作成 (appgen-core.js) の検査。node bada_knot/tools/appgen-test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const G = require("./appgen-core.js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const sandbox = { console, Math, BigInt, JSON }; vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1], sandbox);
const E = sandbox.BadaKnot;
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log("✘ " + name); } };
const eq = (a, b, name) => ok(a === b, name + "  (実際: " + JSON.stringify(a) + " / 期待: " + JSON.stringify(b) + ")");

const spec = { title: "検査", sections: [{ heading: "一", equations: [
  { original: "C = AB", lhs: "[C:i j]", rel: "=", rhs: "i-[A]-[B]-j" },
  { original: "tr C = tr BA", lhs: "[C:i i]", rel: "=", rhs: "[B:a b] [A:b a]" },
  { original: "F = ∫ f dV", lhs: "[F]", rel: "=", rhs: "(I [f] V 0 1)" },
  { original: "F ≥ 0", lhs: "[F]", rel: "≥", rhs: "[0]" },
  { original: "Cᵀ", lhs: "[C:j i]", rel: "=", rhs: "j-[A]-[B]-i" },
  { original: "∂f", lhs: "(d [f] m)" },
  { original: "bad", lhs: "[R:i j] [R]", rel: "=", rhs: "[1]" },
  { original: "C ∼ A", lhs: "[C:i j]", rel: "∼", rhs: "[A:i j]" } ] }] };
const P = G.plan(E, spec, 2);
eq(P.cells.map(c => c.mode).join(","), "def,check,def,check,check,value,skip,check", "式の扱い (定義・検算・値・対象外)");
eq(P.vars.map(v => v.name + "/" + v.rank + (v.defBy ? "←" + v.defBy : "")).join(" "), "A/2 B/2 C/2←1 f/0 F/0←3 0/0", "変数表");
ok(P.vars.find(v => v.name === "f").poly && !P.vars.find(v => v.name === "A").poly, "∫ の中の箱だけ多項式の初期値");
eq(P.vars.find(v => v.name === "0").expr, "0", "数の名前の箱はその数");
ok(P.cells[2].notes.join().indexOf("積分変数 V を環の変数 x") >= 0, "積分変数を環の変数に読み替え");
const vals = { v1: "[[1, 2], [3, 4]]", v2: "[[0, 1], [1, 0]]", v4: "2*x + y" };
const R = G.run(E, P, vals);
eq(R.vars.v3.text.replace(/\s+/g, " "), "│ 2 1 │ │ 4 3 │", "定義: C = AB");
ok(R.cells[2].same, "検算: tr C = tr BA");
eq(R.cells[3].rhs, "y + 1", "定義: F = ∫₀¹ (2x + y) dx");
eq(G.verdict("≥", R.cells[4])[0], "na", "多項式どうしの大小は比べない");
ok(R.cells[5].same, "検算: 添字の順が違っても同じ並びで比べる");
eq(R.cells[6].lhs, "[2, 1]", "値: ∂f");
ok(/2 階と 0 階/.test(R.cells[7].err), "同じ名前で階数が違う式は対象外");
eq(G.verdict("∼", R.cells[8])[0], "na", "∼ は判定しない");
eq(G.verdict("=", { same: true })[0] + G.verdict("≠", { same: true })[0] + G.verdict("≤", { ord: -1 })[0] + G.verdict("<", { ord: 0 })[0], "okngokng", "関係記号ごとの判定");
const R2 = G.run(E, P, Object.assign({}, vals, { v1: "(((" }));
ok(R2.vars.v1.err && /\[A\]/.test(R2.cells[1].err) && /式 1/.test(R2.cells[2].err) && !R2.cells[3].err, "値の誤りは、それを使う式だけを止める");
eq(G.run(E, G.plan(E, spec, 3)).cells[6].lhs.split(",").length, 3, "次元 3");
const prog = G.program(spec, P, vals), out = E.runBada(prog);
ok(!out.some(o => o.t === "err") && out.some(o => /2  1/.test(o.s)) && out.some(o => o.s === "y + 1"), "書き出した Bada プログラムがそのまま動く");
eq(G.unparse(E.penParse("i-[A]-[B]-j - 1/2 (d [f] m) S{i j} + (I [g] x 0 1) (I k)")), "[A:i k1] [B:k1 j] - 1/2 (d [f] m) S{i j} + (I [g] x 0 1) (I k)", "構文木を絵記号に戻す");
eq(G.checkSpec(E, { title: "t", sections: [{ equations: [{ original: "o", lhs: "[A" }] }] }).length, 1, "仕様の検査");
const app = G.buildApp(G.engineFrom(html), fs.readFileSync(path.join(__dirname, "appgen-core.js"), "utf8"), spec, "t");
ok(app.split("</script>").length === 6 && app.indexOf("!window.BADA_EMBED") > 0 && app.indexOf('id="penrose-spec"') > 0, "アプリの HTML (エンジン・核・仕様を同梱)");

/* 同梱の仕様すべて */
const dir = path.join(__dirname, "..", "papers", "spec"); let total = 0, failed = 0, progErr = 0, n = 0;
fs.readdirSync(dir).filter(f => f.endsWith(".json")).forEach(f => {
  const sp = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); n++;
  [2, 3].forEach(d => { const s = G.stats(E, sp, d); if (d === 2) total += s.total; failed += s.failed; });
  if (E.runBada(G.program(sp, G.plan(E, sp, 2))).some(o => o.t === "err")) progErr++;
});
ok(n >= 44 && total >= 660, "仕様 " + n + " 本・式 " + total + " 個を読む");
ok(failed <= 2, "計算できない式は次元 2・3 を合わせて 2 個まで (実際: " + failed + ")");
eq(progErr, 0, "全論文の Bada プログラムがエラーなく走る");
console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
