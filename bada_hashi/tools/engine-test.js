/*
 * engine-test.js — Bada 橋 (hashi) のエンジン単体テスト (Node で実行)
 *
 *   node bada_hashi/tools/engine-test.js
 *
 * index.html のインライン <script> を抜き出し、DOM なしで純ロジックを検証します:
 *   1. 量子ゲートと凍結ユニタリ (ユニタリ性・ベル状態)
 *   2. 橋の勾配 — 随伴微分 = パラメータシフト則
 *   3. 橋の訓練 — 較正に使っていない思考を忠実度ほぼ 1 で運ぶ
 *   4. 【不変量】機械は凍結されたまま (検査和不変)。動くのは θ だけ
 *   5. 文字の回線の限界 — 平均忠実度 2/(d+1)
 *   6. 考えかけの思考の引き継ぎ (BV 課題): 橋 ≈ 1、文字 ≈ 当て推量
 *   7. 単語だけで較正した橋は単語を運ぶが思考を運ばない
 *   8. 複製なし — 橋で送ると送り手の状態は残らない
 *   9. 層が足りない橋は架からない
 *  10. 波束フレーム (往復・改竄検出・文字列を含まない)
 *  11. 二機交信の手順 (B は U_A を知らずに橋を訓練する)
 *  12. Bada 橋 インタプリタ (英語表記・日本語表記・エラー・見本と programs/ の一致)
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no inline <script> in index.html"); process.exit(1); }
const sb = { console, Math, Float64Array, Uint8Array, ArrayBuffer, DataView, Object, Array, String, Number, JSON };
vm.createContext(sb);
vm.runInContext(m[1] + `
this.E = { hashiRng, cvBasis, cvCopy, cvInner, cvFid, cvRandom, cvProbs, cmHaar, cmApply, cmApplyDag, cmChecksum,
  gH, gX, gZ, gCNOT, bridgeNew, bridgeApply, bridgeLossGrad, bridgeFidelity, paramShiftGrad, bridgeTrain,
  machineNew, machineLogical, machineSetLogical, machineFrozen, sendText, sendBridge, textFidelity,
  calibStimulus, calibPairs, bvThought, headAll, taskBV, encodeFrame, decodeFrame, packFrames, splitFrames, frameSize,
  K_CALIB, K_THOUGHT, K_TOKEN, hashiInterpret, hashiEnv, SAMPLES };`, sb);
const E = sb.E;

let pass = 0, fail = 0;
function ok(cond, name, detail){
  if (cond){ pass++; console.log("  ✓ " + name + (detail ? "  [" + detail + "]" : "")); }
  else { fail++; console.log("  ✗ " + name + (detail ? "  [" + detail + "]" : "")); }
}
function section(s){ console.log("\n" + s); }
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);

section("1. 量子ゲートと凍結ユニタリ");
{
  const U = E.cmHaar(8, E.hashiRng(3)); let worst = 0;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++){
    const o = E.cvInner(E.cmApply(U, E.cvBasis(8, i)), E.cmApply(U, E.cvBasis(8, j)));
    worst = Math.max(worst, Math.abs(o[0] - (i === j ? 1 : 0)), Math.abs(o[1]));
  }
  ok(worst < 1e-12, "乱ユニタリ U†U = I", "残差 " + worst.toExponential(1));
  const x = E.cvRandom(8, E.hashiRng(4));
  ok(near(E.cvFid(x, E.cmApplyDag(U, E.cmApply(U, x))), 1, 1e-12), "U†(U|x⟩) = |x⟩");
  const v = E.cvBasis(4, 0); E.gH(v, 2, 0); E.gCNOT(v, 2, 0, 1);
  const p = E.cvProbs(v);
  ok(near(p[0], 0.5) && near(p[3], 0.5) && near(p[1], 0) && near(p[2], 0), "H + CNOT でベル状態");
}

section("2. 橋の勾配 — 随伴微分 = パラメータシフト則");
{
  const A = E.machineNew("A", 3, 11), B = E.machineNew("B", 3, 22), br = E.bridgeNew(3, 3, 5);
  const pairs = E.calibPairs(A, B, 6, "thought", 1), g = E.bridgeLossGrad(br, pairs); let worst = 0;
  for (let p = 0; p < br.theta.length; p++) worst = Math.max(worst, Math.abs(g.grad[p] - E.paramShiftGrad(br, pairs, p)));
  ok(worst < 1e-10, "全 " + br.theta.length + " パラメータで一致", "最大差 " + worst.toExponential(1));
  ok(near(g.F, E.bridgeFidelity(br, pairs), 1e-12), "損失値の一致");
}

section("3〜4. 橋の訓練と凍結");
const A = E.machineNew("A", 3, 11), B = E.machineNew("B", 3, 22), br = E.bridgeNew(3, 6, 7);
{
  const sumA = E.cmChecksum(A.U), sumB = E.cmChecksum(B.U), theta0 = Array.from(br.theta);
  const pairs = E.calibPairs(A, B, 24, "thought", 2026), held = E.calibPairs(A, B, 100, "thought", 777);
  const before = E.bridgeFidelity(br, held);
  E.bridgeTrain(br, pairs, 300);
  const after = E.bridgeFidelity(br, held);
  ok(before < 0.5, "訓練前の橋は思考を運べない", "F = " + before.toFixed(3));
  ok(after > 0.99, "訓練後は未知の思考を運ぶ", "F = " + after.toFixed(4));
  ok(E.cmChecksum(A.U) === sumA && E.cmChecksum(B.U) === sumB && E.machineFrozen(A) && E.machineFrozen(B), "U_A・U_B の検査和は不変");
  ok(theta0.some((t, i) => Math.abs(t - br.theta[i]) > 1e-3), "動いたのは橋の θ");
  let robust = 1;
  for (let s = 1; s <= 5; s++){
    const A2 = E.machineNew("A", 3, 100 + s), B2 = E.machineNew("B", 3, 200 + s), b2 = E.bridgeNew(3, 6, s);
    E.bridgeTrain(b2, E.calibPairs(A2, B2, 24, "thought", 2026), 300);
    robust = Math.min(robust, E.bridgeFidelity(b2, E.calibPairs(A2, B2, 60, "thought", 31)));
  }
  ok(robust > 0.98, "別の 5 組の機械でも架かる", "最悪 F = " + robust.toFixed(4));
}

section("5. 文字の回線の限界");
{
  const rnd = E.hashiRng(9); let s = 0; const N = 4000;
  for (let i = 0; i < N; i++) s += E.textFidelity(E.cvRandom(8, rnd));
  ok(near(s / N, 2 / 9, 0.01), "平均忠実度 ≈ 2/(d+1) = 0.2222", (s / N).toFixed(4));
  /* 実際に送って測る */
  const r2 = E.hashiRng(10); let f = 0;
  for (let i = 0; i < 1500; i++){
    const x = E.cvRandom(8, r2); E.machineSetLogical(A, x); E.sendText(A, B, r2);
    f += E.cvFid(x, E.machineLogical(B));
  }
  ok(near(f / 1500, 2 / 9, 0.03), "実送信でも同じ限界", (f / 1500).toFixed(4));
  E.machineSetLogical(A, E.cvBasis(8, 6)); const t = E.sendText(A, B, r2);
  ok(t.token === 6 && near(E.cvFid(E.cvBasis(8, 6), E.machineLogical(B)), 1), "単語 (基底状態) なら文字で完全に伝わる");
}

section("6. 考えかけの思考の引き継ぎ (BV 課題)");
{
  const rnd = E.hashiRng(42);
  const none = E.taskBV(A, B, br, 600, rnd, "none"), text = E.taskBV(A, B, br, 600, rnd, "text"), bridge = E.taskBV(A, B, br, 600, rnd, "bridge");
  ok(bridge > 0.97, "橋: B が秘密をほぼ確実に読み出す", bridge.toFixed(3));
  ok(Math.abs(text - 0.125) < 0.06, "文字: 当て推量 1/8 に落ちる", text.toFixed(3));
  ok(Math.abs(none - 0.125) < 0.06, "交信なし: 当て推量", none.toFixed(3));
  for (let s = 0; s < 8; s++){
    const p = E.cvProbs(E.headAll(E.bvThought(3, s), 3));
    if (!near(p[s], 1, 1e-12)){ ok(false, "BV の理想回路"); break; }
    if (s === 7) ok(true, "理想回路は全 s を確率 1 で復元");
  }
}

section("7. 単語だけで較正した橋");
{
  const bw = E.bridgeNew(3, 6, 7), words = E.calibPairs(A, B, 8, "word", 0);
  E.bridgeTrain(bw, words, 300);
  const fw = E.bridgeFidelity(bw, words), ft = E.bridgeFidelity(bw, E.calibPairs(A, B, 100, "thought", 777));
  ok(fw > 0.99, "単語は運べる", "F = " + fw.toFixed(4));
  ok(ft < 0.6, "思考は運べない (相対位相が未定)", "F = " + ft.toFixed(4));
}

section("8. 複製なし");
{
  const x = E.cvRandom(8, E.hashiRng(77)); E.machineSetLogical(A, x);
  E.sendBridge(A, B, br);
  ok(E.cvFid(x, E.machineLogical(B)) > 0.99, "B に届いている");
  ok(near(E.cvFid(E.cvBasis(8, 0), E.machineLogical(A)), 1, 1e-9), "A 側は |000⟩ に戻っている");
}

section("9. 層が足りない橋は架からない");
{
  const b1 = E.bridgeNew(3, 1, 7), pairs = E.calibPairs(A, B, 24, "thought", 2026);
  E.bridgeTrain(b1, pairs, 300);
  const f = E.bridgeFidelity(b1, E.calibPairs(A, B, 100, "thought", 777));
  ok(f < 0.9, "1 層では表現力不足", "F = " + f.toFixed(3));
}

section("10. 波束フレーム");
{
  const v = E.cvRandom(8, E.hashiRng(5));
  const buf = E.encodeFrame({ kind: E.K_THOUGHT, n: 3, seq: 4, total: 9, v: v }), f = E.decodeFrame(buf);
  let same = f.ok && f.kind === E.K_THOUGHT && f.seq === 4 && f.total === 9;
  for (let k = 0; k < 8 && same; k++) same = f.v.re[k] === v.re[k] && f.v.im[k] === v.im[k];
  ok(same, "符号化 → 復号でビット単位に一致", buf.byteLength + " バイト");
  const bad = buf.slice(0); new Uint8Array(bad)[40] ^= 1;
  ok(!E.decodeFrame(bad).ok, "1 ビットの改竄を検査和で検出");
  const tok = E.encodeFrame({ kind: E.K_TOKEN, n: 3, seq: 5 });
  ok(tok.byteLength === 16 && E.decodeFrame(tok).seq === 5, "文字フレームは 16 バイト");
  const fs2 = E.splitFrames(E.packFrames([buf, tok, buf]));
  ok(fs2.length === 3 && fs2[1].kind === E.K_TOKEN, "連結した波束ファイルを分割");
  let threw = false; try { E.splitFrames(bad); } catch (e){ threw = true; }
  ok(threw, "壊れた波束ファイルは拒否");
}

section("11. 二機交信の手順 (波束だけをやり取り)");
{
  /* A 側: 自分の U_A だけを使い、較正波束と思考波束を作る */
  const mA = E.machineNew("A", 3, 11), wire = [];
  for (let i = 0; i < 24; i++) wire.push(E.encodeFrame({ kind: E.K_CALIB, n: 3, seq: i, total: 24, v: E.cmApply(mA.U, E.calibStimulus(3, 2026, i, "thought")) }));
  E.machineSetLogical(mA, E.bvThought(3, 6));
  wire.push(E.encodeFrame({ kind: E.K_THOUGHT, n: 3, v: mA.h }));
  /* B 側: 波束と自分の U_B と公開の較正種だけを使う */
  const mB = E.machineNew("B", 3, 22), frames = E.splitFrames(E.packFrames(wire)), pairs = [];
  frames.filter(f => f.kind === E.K_CALIB).forEach(f => pairs.push({ a: f.v, b: E.cmApply(mB.U, E.calibStimulus(3, 2026, f.seq, "thought")) }));
  const bb = E.bridgeNew(3, 6, 7); E.bridgeTrain(bb, pairs.slice(0, 18), 300);
  const val = E.bridgeFidelity(bb, pairs.slice(18));
  ok(val > 0.98, "B は検証用の波束でも高忠実度", "F = " + val.toFixed(4));
  mB.h = E.bridgeApply(bb, frames[24].v);
  const p = E.cvProbs(E.headAll(E.machineLogical(mB), 3));
  ok(p[6] > 0.97, "B が秘密 110 を読み出す", "P(110) = " + p[6].toFixed(4));
}

section("12. Bada 橋 インタプリタ");
{
  const r = E.hashiInterpret(E.SAMPLES.mostik, { seed: 20261203 });
  ok(!r.error, "mostik.bada が完走");
  ok(r.env.lastFidelity.bridge > 0.99 && near(r.env.lastFidelity.text, 2 / 9, 0.03), "fidelity: 橋 > 0.99、文字 ≈ 0.222");
  ok(r.env.lastTask.bridge > 0.97 && r.env.lastTask.text < 0.25, "task bv: 橋 ≫ 文字");
  ok(r.env.lastMeasure.bits === "101", "橋で送った秘密 101 を B が読み出す");
  ok(r.out.filter(l => /不変 ✓/.test(l)).length === 2, "frozen が両機の不変を報告");
  const w = E.hashiInterpret(E.SAMPLES.word_only, { seed: 1 });
  ok(!w.error && w.env.lastMeasure.bits === "101" && w.env.lastFidelity.bridge < 0.6, "word_only.bada: 単語は届き、思考は届かない");
  const g = E.hashiInterpret(E.SAMPLES.entangle, { seed: 1 });
  const pl = E.cvProbs(E.machineLogical(g.env.machines.B));
  ok(!g.error && pl[0] + pl[7] > 0.98 && Math.abs(pl[0] - pl[7]) < 0.05, "entangle.bada: GHZ 状態が B に届く");
  const j = E.hashiInterpret(E.SAMPLES.nihongo, { seed: 1 });
  ok(!j.error && j.env.lastMeasure.bits === "10" && j.env.lastTask.bridge > 0.97, "nihongo.bada: 日本語表記で同じ結果");
  ok(/未定義の機械/.test(E.hashiInterpret("send A -> B via text").error || ""), "未定義の機械はエラー");
  ok(/bridge 宣言/.test(E.hashiInterpret("machine A qubits 2 seed 1\ntrain 10").error || ""), "橋なしの train はエラー");
  ok(/解釈できない行/.test(E.hashiInterpret("hello").error || ""), "未知の行はエラー");
  ok(/1〜3/.test(E.hashiInterpret("machine A qubits 9 seed 1").error || ""), "量子ビット数の上限");
  const a = E.hashiInterpret(E.SAMPLES.mostik, { seed: 5 }).out.join("\n"), b = E.hashiInterpret(E.SAMPLES.mostik, { seed: 5 }).out.join("\n");
  ok(a === b, "同じ種なら同じ出力 (決定的)");
  let match = true;
  for (const k of Object.keys(E.SAMPLES)){
    const p = path.join(__dirname, "..", "programs", k + ".bada");
    if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== E.SAMPLES[k]) match = false;
  }
  ok(match, "programs/*.bada は内蔵の見本と一致");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
