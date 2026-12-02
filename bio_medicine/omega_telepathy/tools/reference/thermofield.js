// 検査用の照合元: 2 次元の熱の場 (赤外線カメラの模擬) の進化と解析。アプリには入らない。
// 純 Bada 版 (src/bada/thermofield.bada) の結果をこれと比べる。
"use strict";
const Thermal = require("./thermal.js");
const G = 10, CELLS = 100;
const POS = [[2, 2], [7, 2], [2, 7], [7, 7]]; // 選択肢の場所 (熱の湧き出る中心)
const ALPHA = 0.18, COOL = 0.02, T0 = 34, AMP = 0.9, BETA = 1.0;
const idx = (x, y) => y * G + x;
// 三葉結び目の Jones 多項式 V(t) = t + t^3 - t^4 の、t = e^(-beta) での絶対値 (大域的な重み)
function jonesThermal(beta) { const t = Math.exp(-beta); return Math.abs(t + t * t * t - t * t * t * t); }
// 選択肢 m を意図したときの、熱源の時間変化 (箱形 ⊛ ガンマ核 × 振幅 × Jones の重み)
function sourceCourse(sched, m, dt) {
  const n = sched.length, h = Thermal.kernel(dt, 3, 1.5), src = new Array(n).fill(0);
  if (m < 0) return src;
  const box = sched.map(s => s === m ? 1 : 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < h.length && i + j < n; j++) src[i + j] += box[i] * h[j];
  const w = AMP * jonesThermal(BETA);
  return src.map(v => v * w);
}
// 熱の場を 1 ステップ進める (拡散 + 冷却、そのあと意図した場所に湧き出し)
function step(T, srcVal, m) {
  const Tn = new Array(CELLS);
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const i = idx(x, y);
    const lap = (x > 0 ? T[idx(x - 1, y)] : T[i]) + (x < G - 1 ? T[idx(x + 1, y)] : T[i]) + (y > 0 ? T[idx(x, y - 1)] : T[i]) + (y < G - 1 ? T[idx(x, y + 1)] : T[i]) - 4 * T[i];
    Tn[i] = T[i] + ALPHA * lap - COOL * (T[i] - T0);
  }
  if (m >= 0 && srcVal !== 0) {
    const cx = POS[m][0], cy = POS[m][1];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy; if (x < 0 || x >= G || y < 0 || y >= G) continue;
      Tn[idx(x, y)] += srcVal * Math.exp(-(dx * dx + dy * dy) / 2);
    }
  }
  return Tn;
}
function roiMean(T, k) {
  const cx = POS[k][0], cy = POS[k][1]; let sum = 0, c = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, y = cy + dy; if (x < 0 || x >= G || y < 0 || y >= G) continue; sum += T[idx(x, y)]; c++; }
  return sum / c;
}
// シミュレート: 各ステップの、各選択肢の場所の平均温度 (ROI) を返す。最後の場も返す
function simulate(sched, nOpt, intend, opt) {
  opt = opt || {}; const dt = opt.dt || 0.25, noise = opt.noise === undefined ? 0.05 : opt.noise;
  const src = sourceCourse(sched, intend, dt), n = sched.length;
  let T = new Array(CELLS).fill(T0), seed = (opt.seed || 1) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gaussR = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const roi = Array.from({ length: nOpt }, () => []), prev = new Array(nOpt).fill(0);
  let hot = new Array(CELLS).fill(T0);
  for (let t = 0; t < n; t++) {
    T = step(T, src[t], intend);
    for (let i = 0; i < CELLS; i++) if (T[i] > hot[i]) hot[i] = T[i];
    for (let k = 0; k < nOpt; k++) { prev[k] = 0.6 * prev[k] + 0.8 * noise * gaussR(); roi[k].push(roiMean(T, k) + prev[k]); }
  }
  return { roi, field: T, hot };
}
// 3 変数 (応答・基線・ずれ) の最小二乗、応答の係数の t 値
function solve3(A, b) {
  const M = A.map((r, i) => r.concat([b[i]])), n = 3;
  for (let i = 0; i < n; i++) {
    let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
    const t = M[i]; M[i] = M[p]; M[p] = t;
    for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; }
  }
  const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x;
}
function tstat(signal, box, dt) {
  const h = Thermal.kernel(dt, 3, 1.5), n = signal.length, r = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = 0; j < h.length && i + j < n; j++) r[i + j] += box[i] * h[j];
  const X = []; for (let i = 0; i < n; i++) X.push([r[i], 1, i / n - 0.5]);
  const XtX = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], Xty = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { Xty[a] += X[i][a] * signal[i]; for (let bb = 0; bb < 3; bb++) XtX[a][bb] += X[i][a] * X[i][bb]; }
  const beta = solve3(XtX, Xty); let rss = 0; for (let i = 0; i < n; i++) { let f = 0; for (let a = 0; a < 3; a++) f += X[i][a] * beta[a]; rss += (signal[i] - f) ** 2; }
  const s2 = rss / (n - 3), col = solve3(XtX, [1, 0, 0]);
  return beta[0] / Math.sqrt(Math.max(1e-18, s2 * col[0]));
}
const THR = 5, MARGIN = 2.0;
function analyze(roi, sched, nOpt, opt) {
  opt = opt || {}; const dt = opt.dt || 0.25, t = [];
  for (let k = 0; k < nOpt; k++) t.push(tstat(roi[k], sched.map(s => s === k ? 1 : 0), dt));
  const order = t.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const thr = opt.threshold || THR, margin = opt.margin || MARGIN;
  const ok = order[0][0] >= thr && (nOpt < 2 || order[0][0] - order[1][0] >= margin);
  return { t, chosen: ok ? order[0][1] : -1, best: order[0][1], second: nOpt > 1 ? order[1][1] : -1 };
}
module.exports = { G, CELLS, POS, ALPHA, COOL, T0, AMP, BETA, jonesThermal, sourceCourse, step, roiMean, simulate, tstat, analyze, THR, MARGIN };
