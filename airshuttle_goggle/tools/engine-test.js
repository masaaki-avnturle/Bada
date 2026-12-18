/*
 * engine-test.js — エアシャトル・ゴーグル (AirShuttle Goggle) のエンジン単体テスト
 *
 *   node airshuttle_goggle/tools/engine-test.js
 *
 * index.html のインライン <script> を抜き出し、DOM をスタブして純ロジックを検証します:
 *   1. 肌色判定 (YCbCr クロマ帯) と RGB→YCbCr 変換
 *   2. ハンド・セグメンテーション (動きエネルギーによる背景除去)
 *   3. 連結成分ラベリング / ブロブ→手 (位置・充填率・鏡像) / ポーズ判定
 *   4. One Euro Filter (収束・追従・dt=0 の安全性)
 *   5. シャトル則 (不感帯・べき乗カーブ・デテント吸着・高さによる精度スケール)
 *   6. スワイプ / フリック検出 (移動量・ピーク速度・方向一貫率) と跳躍量
 *   7. トランスポート状態機械 (HOLD / SHUTTLE / FLICK / LOST) と時刻更新・再生駆動方式
 *   8. 表示ヘルパ (タイムコード / フィルムストリップ / かき分け変位 / ゾーン)
 *   9. なめらか再生エンジン — スルーレート制限 / フレームキャッシュ (キー・最寄り探索・
 *      スライディングウィンドウ・先読み順) / シーク計画 / 中割りブレンド / 再生方式 /
 *      モーションブラー / レターボックス / 被覆率 / 動画ファイル判定
 *  10. 前後左右 (2 軸) — 粗送り則 / 軸の優越 (ヒステリシス) / 上下フリック
 *  11. 番組録画 — 対応形式の選択 / 録画名 / 予約時刻 / 追っかけ再生
 *  12. 目的の場面 — コマの署名 / カット検出 / 類似場面順 / 場面ウォール
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const htmlPath = path.join(__dirname, "..", "index.html");
const src = fs.readFileSync(htmlPath, "utf8");
const m = src.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no inline <script> in index.html"); process.exit(1); }

function stubEl(){
  return new Proxy({ style: {}, classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
                     value: "", textContent: "", innerHTML: "", className: "",
                     width: 900, height: 300, readyState: 0, paused: true, currentTime: 0, duration: 0 }, {
    get(t, p){
      if (p in t) return t[p];
      if (p === "querySelectorAll") return function(){ return []; };
      if (p === "getBoundingClientRect") return function(){ return { left: 0, top: 0, width: 900, height: 300 }; };
      if (p === "addEventListener" || p === "removeEventListener") return function(){};
      return function(){ return stubEl(); };
    },
    set(t, p, v){ t[p] = v; return true; }
  });
}
const sandbox = {
  console, Math, Proxy, String, Number, Object, Array, JSON, Date, Infinity,
  parseFloat, parseInt, isNaN, isFinite, encodeURIComponent,
  performance: { now(){ return 0; } },
  setTimeout(fn){ return 0; }, setInterval(){ return 0; }, clearInterval(){},
  requestAnimationFrame(){ return 0; },
  document: {
    getElementById(){ return stubEl(); }, createElement(){ return stubEl(); },
    querySelectorAll(){ return []; }, addEventListener(){}, removeEventListener(){},
    documentElement: stubEl(), fullscreenElement: null
  },
  navigator: {}, window: { addEventListener(){}, devicePixelRatio: 1 }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(m[1], sandbox, { filename: "index.html<script>" });

let pass = 0, fail = 0;
function ok(cond, label){
  if (cond) { pass++; console.log("  ✓ " + label); }
  else      { fail++; console.error("  ✗ " + label); }
}
function near(a, b, eps, label){ ok(Math.abs(a - b) <= (eps || 1e-9), label + " (" + a + " ≈ " + b + ")"); }
const S = sandbox;

/* 肌色 (r,g,b) の矩形を描いた RGBA バッファを作る */
function makeFrame(w, h, bg, rect, fg){
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    const i = (y * w + x) * 4;
    const inR = rect && x >= rect.x0 && x <= rect.x1 && y >= rect.y0 && y <= rect.y1;
    const c = inR ? fg : bg;
    px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
  }
  return px;
}
const SKIN = [222, 171, 140], SKIN2 = [214, 163, 133], WALL = [150, 150, 150];

console.log("1. 肌色判定 (YCbCr クロマ帯)");
{
  const c = S.rgbToYCbCr(222, 171, 140);
  near(c.y, 0.299 * 222 + 0.587 * 171 + 0.114 * 140, 1e-9, "Y = BT.601 の重み付き和");
  ok(c.cb > 77 && c.cb < 133 && c.cr > 133 && c.cr < 177, "肌色は Cb/Cr が肌色帯に入る");
  ok(S.isSkinPixel(222, 171, 140) === true, "典型的な肌色 → 肌");
  ok(S.isSkinPixel(150, 150, 150) === false, "無彩色のグレー壁 → 非肌 (彩度条件)");
  ok(S.isSkinPixel(40, 180, 60) === false, "緑 → 非肌 (Cr が下限未満)");
  ok(S.isSkinPixel(40, 60, 200) === false, "青 → 非肌");
  ok(S.isSkinPixel(12, 9, 8) === false, "暗部 → 非肌 (Y 下限)");
  ok(S.isSkinPixel(252, 250, 248) === false, "白飛び → 非肌");
}

console.log("2. ハンド・セグメンテーション (動きによる背景除去)");
{
  const w = 16, h = 12, rect = { x0: 4, y0: 3, x1: 9, y1: 8 };
  const cur = makeFrame(w, h, WALL, rect, SKIN);
  const noMotion = S.segmentHand(cur, null, w, h, { motionThreshold: 0 });
  let count = 0; for (let i = 0; i < noMotion.length; i++) count += noMotion[i];
  ok(count === 36, "動き条件なし: 肌色矩形 6×6 = 36 画素を抽出");
  const still = S.segmentHand(cur, cur, w, h, { motionThreshold: 14 });
  let c2 = 0; for (let i = 0; i < still.length; i++) c2 += still[i];
  ok(c2 === 0, "静止した肌色 (背景の肌色壁) は動き条件で全棄却");
  const prev = makeFrame(w, h, WALL, rect, [110, 70, 55]);
  const moved = S.segmentHand(cur, prev, w, h, { motionThreshold: 14 });
  let c3 = 0; for (let i = 0; i < moved.length; i++) c3 += moved[i];
  ok(c3 === 36, "直前フレームと変化した肌色は手として残る");
  near(S.frameMotion(cur, cur), 0, 1e-9, "同一フレームの動きエネルギー = 0");
  ok(S.frameMotion(cur, prev) > 0, "異なるフレームの動きエネルギー > 0");
  ok(S.frameMotion(cur, null) === 255, "直前フレーム無し → 最大値 (初回は動き扱い)");
}

console.log("3. 連結成分ラベリングとブロブ→手");
{
  const w = 10, h = 10;
  const mask = new Uint8Array(w * h);
  for (let y = 1; y <= 4; y++) for (let x = 1; x <= 4; x++) mask[y * w + x] = 1;   // 4×4 = 16
  for (let y = 7; y <= 8; y++) for (let x = 7; x <= 8; x++) mask[y * w + x] = 1;   // 2×2 = 4
  const blobs = S.labelBlobs(mask, w, h, 1);
  ok(blobs.length === 2, "2 つの連結成分を検出");
  ok(blobs[0].area === 16 && blobs[1].area === 4, "面積降順 (16 → 4)");
  near(blobs[0].cx, 2.5, 1e-9, "最大ブロブの重心 x");
  near(blobs[0].cy, 2.5, 1e-9, "最大ブロブの重心 y");
  ok(S.labelBlobs(mask, w, h, 8).length === 1, "minArea で小ブロブ (ノイズ) を除去");

  const hand = S.handFromBlob(blobs[0], w, h, true);
  near(hand.x, 1 - 0.3, 1e-9, "鏡像 ON: x は左右反転 (カメラは鏡像のため)");
  near(hand.y, 0.3, 1e-9, "y は反転しない");
  near(S.handFromBlob(blobs[0], w, h, false).x, 0.3, 1e-9, "鏡像 OFF: そのまま");
  near(hand.fill, 1.0, 1e-9, "矩形ブロブの充填率 = 1");
  near(hand.size, Math.sqrt(16 / 100), 1e-9, "size = √(面積比)");
  ok(S.handFromBlob(null, w, h, true) === null, "ブロブ無し → null");

  ok(S.classifyPose({ present: true, fill: 0.9 }) === "grab", "充填率 0.9 → 握り (HOLD)");
  ok(S.classifyPose({ present: true, fill: 0.45 }) === "open", "充填率 0.45 → 開いた手");
  ok(S.classifyPose({ present: true, fill: 0.65 }) === "half", "中間 → half");
  ok(S.classifyPose(null) === "none", "手なし → none");
}

console.log("4. One Euro Filter");
{
  const f = S.oneEuroFilter({ minCutoff: 1.0, beta: 0.35 });
  ok(f.filter(0.5, 1 / 60) === 0.5, "初回はそのまま通す");
  let v = 0.5;
  for (let i = 0; i < 200; i++) v = f.filter(0.5, 1 / 60);
  near(v, 0.5, 1e-6, "定常入力に収束");
  const g = S.oneEuroFilter({ minCutoff: 1.0, beta: 0.35 });
  g.filter(0.2, 1 / 60);
  const step = g.filter(0.8, 1 / 60);
  ok(step > 0.2 && step < 0.8, "ステップ入力は行き過ぎずに追従 (平滑化)");
  ok(isFinite(g.filter(0.8, 0)), "dt = 0 でも NaN/Infinity にならない");
  let slow = 0.5, fastV = 0.5;
  const a = S.oneEuroFilter({ beta: 0 }), b = S.oneEuroFilter({ beta: 1.0 });
  a.filter(0, 1 / 60); b.filter(0, 1 / 60);
  for (let i = 1; i <= 5; i++){ slow = a.filter(i * 0.1, 1 / 60); fastV = b.filter(i * 0.1, 1 / 60); }
  ok(fastV > slow, "β が大きいほど素早い動きに追従する (適応カットオフ)");
  a.reset(); ok(a.value() === null, "reset で内部状態が消える");
}

console.log("5. シャトル則 (かき分け → 速度)");
{
  ok(S.shuttleRate(0, {}) === 0, "中立点 → 停止");
  ok(S.shuttleRate(0.05, {}) === 0, "不感帯の内側 → 停止 (誤爆防止)");
  ok(S.shuttleRate(0.45, {}) === 16, "右端まで押し切ると ×16 (最大)");
  ok(S.shuttleRate(-0.45, {}) === -16, "左端まで押し切ると ×-16 (巻き戻し最大)");
  ok(S.shuttleRate(0.9, {}) === 16, "span を超えても上限で飽和");
  const mid = S.shuttleRate(0.30, { detent: false });
  ok(mid > 0 && mid < 16, "中間変位は中間速度");
  ok(S.shuttleRate(0.30, {}) === S.snapRate(mid, 16), "デテント ON で最寄りの目盛に吸着");
  ok(S.shuttleDetents().indexOf(1) >= 0 && S.shuttleDetents()[0] === 0, "デテントは 0 と ×1 を含む");
  ok(S.snapRate(3.4, 16) === 4 && S.snapRate(1.2, 16) === 1, "最寄りデテントへ吸着");
  ok(S.snapRate(30, 16) === 16, "上限 max を超えるデテントは選ばれない");
  const a1 = S.shuttleRate(0.20, { detent: false, gamma: 1 });
  const a2 = S.shuttleRate(0.20, { detent: false, gamma: 3 });
  ok(a2 < a1, "γ が大きいほど中央付近は繊細 (低速)");
  near(S.precisionScale(0), 1.0, 1e-9, "手を上げる (y=0) → 最大速度");
  near(S.precisionScale(1), 0.15, 1e-9, "手を下げる (y=1) → 微調整 (15%)");
  ok(S.precisionScale(0.5) > S.precisionScale(0.9), "高さに対して単調");
}

console.log("6. スワイプ / フリック検出");
{
  const sweep = [];
  for (let i = 0; i <= 10; i++) sweep.push({ t: 1000 + i * 20, x: 0.2 + i * 0.06 });  // 200ms で +0.6
  const sw = S.detectSwipe(sweep, {});
  ok(!!sw && sw.dir === 1, "右への素早い払い → 早送り方向のスワイプ");
  near(sw.travel, 0.6, 1e-9, "移動量 = 0.6");
  ok(sw.speed > 2.9 && sw.speed < 3.1, "ピーク速度 ≈ 3.0 /s");
  const back = sweep.map(s => ({ t: s.t, x: 1 - s.x }));
  ok(S.detectSwipe(back, {}).dir === -1, "左への払い → 巻き戻し方向");
  const slow = [];
  for (let i = 0; i <= 10; i++) slow.push({ t: 1000 + i * 100, x: 0.4 + i * 0.01 });
  ok(S.detectSwipe(slow, {}) === null, "ゆっくりした移動はスワイプではない");
  const shaky = [];
  for (let i = 0; i <= 10; i++) shaky.push({ t: 1000 + i * 20, x: 0.5 + (i % 2 ? 0.25 : -0.25) });
  ok(S.detectSwipe(shaky, {}) === null, "往復する震えは方向一貫率で棄却");
  ok(S.detectSwipe([{ t: 0, x: 0 }], {}) === null, "サンプル不足 → null");

  near(S.flickJumpSeconds(0, {}), 2, 1e-9, "速度 0 → 下限 2 秒");
  ok(S.flickJumpSeconds(3, {}) > S.flickJumpSeconds(1.5, {}), "速いほど大きく跳ぶ");
  ok(S.flickJumpSeconds(1000, {}) === 120, "上限 120 秒でクランプ");
  ok(S.flickJumpSeconds(3, { flickGain: 12 }) > S.flickJumpSeconds(3, { flickGain: 6 }), "感度設定が効く");
}

console.log("7. トランスポート状態機械");
{
  const base = { time: 50, rate: 0, hold: false };
  const cfg = { duration: 100 };
  const lost = S.nextTransport(base, { present: false }, 0.1, cfg);
  ok(lost.event === "lost" && lost.rate === 0 && lost.time === 50, "手を見失ったら安全側で停止");
  const hold = S.nextTransport(base, { present: true, x: 0.9, y: 0.2, pose: "grab" }, 0.1, cfg);
  ok(hold.event === "hold" && hold.hold === true && hold.rate === 0, "握り → HOLD (位置に関係なく停止)");
  const neutral = S.nextTransport(base, { present: true, x: 0.5, y: 0.5, pose: "open" }, 0.1, cfg);
  ok(neutral.event === "neutral" && neutral.rate === 0, "中立位置 → NEUTRAL");
  const ff = S.nextTransport(base, { present: true, x: 0.95, y: 0.5, pose: "open" }, 0.1, cfg);
  ok(ff.event === "shuttle" && ff.rate === 16,
     "右へいっぱいかき分け → ×16 早送り (2 軸では手の高さに左右されない)");
  near(ff.time, 50 + 16 * 0.1, 1e-9, "時刻が rate·Δt だけ進む");
  const rew = S.nextTransport(base, { present: true, x: 0.05, y: 0.5, pose: "open" }, 0.1, cfg);
  ok(rew.rate === -16 && rew.time < 50, "左へかき分け → 巻き戻し");
  const fine = S.nextTransport(base, { present: true, x: 0.95, y: 1, pose: "open" }, 0.1,
                               { duration: 100, twoAxis: false });
  ok(fine.rate === 2, "1 軸モードなら同じ変位でも手を下げれば微速 (×16·0.15 → デテント ×2)");
  const flick = S.nextTransport(base, { present: true, x: 0.5, y: 0.5, pose: "open",
                                        swipe: { dir: 1, speed: 3 } }, 0.1, cfg);
  ok(flick.event === "flick" && flick.jump > 0 && flick.time > 50, "フリックで前方へ跳躍");
  const clampEnd = S.nextTransport({ time: 99, rate: 0, hold: false },
                                   { present: true, x: 0.95, y: 0.5, pose: "open" }, 1, cfg);
  ok(clampEnd.time === 100, "終端でクランプ (duration を超えない)");
  ok(S.nextTransport({ time: 1, rate: 0 }, { present: true, x: 0.05, y: 0.5, pose: "open" }, 1, cfg).time === 0,
     "先頭でクランプ (負の時刻にならない)");

  near(S.advanceTime(10, -4, 0.5, 100, false), 8, 1e-9, "advanceTime: 巻き戻し");
  ok(S.advanceTime(99, 4, 1, 100, true) === 3, "loop: 終端を超えたら先頭へ回り込む");
  ok(S.advanceTime(1, -4, 1, 100, true) === 97, "loop: 先頭を割ったら末尾へ");
  ok(S.advanceTime(5, -100, 1, 0, false) === 0, "duration 不明でも負にならない");

  ok(S.effectiveRate({ rate: 0, hold: false }, true) === 1, "中立 + 再生中 → ×1 で流れる");
  ok(S.effectiveRate({ rate: 0, hold: false }, false) === 0, "中立 + 停止中 → 止まったまま");
  ok(S.effectiveRate({ rate: -8, hold: false }, true) === -8, "シャトル中は基本再生より優先");
  ok(S.effectiveRate({ rate: 8, hold: true }, true) === 0, "HOLD は何よりも優先して停止");

  ok(S.videoDriveMode(0).mode === "paused", "速度 0 → 一時停止");
  const nat = S.videoDriveMode(2);
  ok(nat.mode === "native" && nat.playbackRate === 2, "×2 は playbackRate で再生");
  ok(S.videoDriveMode(8).mode === "manual", "×8 は手動シーク (playbackRate は不安定)");
  ok(S.videoDriveMode(-2).mode === "manual", "巻き戻しは必ず手動シーク (負の playbackRate は不可)");
  ok(S.videoDriveMode(6, { nativeMax: 8 }).mode === "native", "nativeMax 設定を尊重");
}

console.log("8. 表示ヘルパ (タイムコード / フィルムストリップ / かき分け)");
{
  ok(S.formatTimecode(0, 30) === "00:00:00:00", "0 秒");
  ok(S.formatTimecode(3661.5, 30) === "01:01:01:15", "1h01m01s+15フレーム");
  ok(S.formatTimecode(1.999, 30) === "00:00:01:29", "フレーム番号は fps-1 でクランプ");
  ok(S.formatTimecode(-2, 30).charAt(0) === "-", "負の時刻は符号付き");
  ok(S.rateLabel(0, true) === "⏸ HOLD" && S.rateLabel(0, false) === "⏸ STOP", "停止表示");
  ok(S.rateLabel(-2, false).indexOf("⏪") === 0 && S.rateLabel(4, false).indexOf("⏩") === 0, "方向記号");
  ok(S.rateClass(-2, false) === "rose" && S.rateClass(2, false) === "green" &&
     S.rateClass(0, true) === "amber", "色クラス");

  const times = S.filmstripTimes(100, 4);
  ok(times.length === 4, "フィルムストリップ 4 コマ");
  near(times[0], 12.5, 1e-9, "各コマは区間中央の時刻");
  ok(S.filmstripTimes(0, 10).length === 0, "尺不明ならコマ無し");
  ok(S.stripCellIndex(55, 100, 10) === 5, "現在時刻 → コマ番号");
  ok(S.stripCellIndex(100, 100, 10) === 9, "終端は最終コマにクランプ");
  ok(S.stripCellIndex(5, 0, 10) === 0, "尺 0 は 0 番");

  near(S.partOffset(0.5, 0.5, 1, 0.18), 0, 1e-12, "手の真下のコマは動かない (押し退けの中心)");
  const right = S.partOffset(0.6, 0.5, 1, 0.18), left = S.partOffset(0.4, 0.5, 1, 0.18);
  ok(right > 0 && left < 0, "手の右のコマは右へ、左のコマは左へ “かき分け” られる");
  near(right, -left, 1e-12, "かき分けは左右対称");
  ok(Math.abs(S.partOffset(0.9, 0.5, 1, 0.18)) < Math.abs(right), "遠いコマほど影響が小さい (ガウス窓)");

  ok(S.zoneLabel(0.5, {}) === "NEUTRAL" && S.zoneLabel(0.1, {}) === "REW" && S.zoneLabel(0.9, {}) === "FF",
     "HUD ゾーン表示");

  const s0 = S.demoSceneState(0, 150), s1 = S.demoSceneState(75, 150);
  ok(s1.sun.x > s0.sun.x, "デモ映像: 時刻に対して太陽が移動 (巻き戻し可能な純関数)");
  ok(S.demoSceneState(10, 150).tick === 300, "デモ映像のフレーム番号 = t·30");
  ok(S.clamp(5, 0, 1) === 1 && S.clamp(-5, 0, 1) === 0, "clamp");
}

console.log("9. なめらか再生エンジン (フレームキャッシュ駆動パイプライン)");
{
  // --- スルーレート制限 (加速度) ---
  ok(S.slewRate(0, 16, 0.1, 22) === 2.2, "加速度 22×/s で 0.1 秒なら +2.2 までしか動かない");
  ok(S.slewRate(2, 2.1, 1, 22) === 2.1, "差が 1 ステップ未満なら目標へ到達 (行き過ぎない)");
  ok(S.slewRate(16, 0, 0.1, 22) === 13.8, "減速も同じ加速度で滑らかに");
  ok(S.slewRate(5, -5, 0.1, 22) === 2.8, "符号をまたぐ減速 (早送り→巻き戻し) も連続");
  ok(S.slewRate(3, 9, 0, 22) === 9, "dt=0 は目標そのまま (0 除算なし)");
  let r = 0;
  for (let i = 0; i < 100; i++) r = S.slewRate(r, -8, 1 / 60, 22);
  near(r, -8, 1e-9, "十分な時間で目標速度に収束");

  // --- フレームキー ---
  ok(S.frameKey(0, 15) === 0 && S.frameKey(1, 15) === 15, "時刻 → キー");
  ok(S.frameKey(1.03, 15) === 15, "最寄りキーに丸める");
  near(S.keyTime(30, 15), 2, 1e-9, "キー → 時刻");

  // --- 最寄りキャッシュ探索 ---
  const have = [10, 11, 12, 20];
  const has = function(k){ return have.indexOf(k) >= 0; };
  ok(S.nearestCachedKey(has, 11, 5) === 11, "完全一致を最優先");
  ok(S.nearestCachedKey(has, 13, 5) === 12, "無ければ最寄りを返す");
  ok(S.nearestCachedKey(has, 16, 3) === null, "maxDist を超えたら null (諦めてシークへ)");
  ok(S.nearestCachedKey(has, 16, 4) === 12 || S.nearestCachedKey(has, 16, 4) === 20, "距離同点はどちらか一方");
  ok(S.nearestCachedKey(function(){ return false; }, 5, 10) === null, "空キャッシュ → null");

  // --- スライディングウィンドウと破棄 ---
  const win = S.cacheWindow(100, 30);
  ok(win.lo === 70 && win.hi === 130, "再生ヘッドの前後 ±radius が保持範囲");
  const ev = S.keysToEvict([60, 70, 100, 130, 131], 70, 130);
  ok(ev.length === 2 && ev.indexOf(60) >= 0 && ev.indexOf(131) >= 0, "窓の外だけ破棄 (境界は保持)");
  ok(S.cacheBudget(30, 15) === 901, "保持上限 = 2·radius·fps + 1 枚");

  // --- 先読み順 ---
  const got = [100, 101, 102];
  const has2 = function(k){ return got.indexOf(k) >= 0; };
  const fwd = S.prefetchTargets(101, has2, 10, 1, 3);
  ok(fwd[0] === 103, "前進中は進行方向の欠けコマを最優先");
  ok(fwd.indexOf(100) < 0 && fwd.indexOf(102) < 0, "既に持っているコマは要求しない");
  const back = S.prefetchTargets(101, has2, 10, -1, 1);
  ok(back[0] === 99, "巻き戻し中は後方を優先 (これが滑らかさの肝)");
  ok(S.prefetchTargets(101, function(){ return true; }, 10, 1, 4).length === 0, "全部あれば要求ゼロ");
  ok(S.prefetchTargets(101, has2, 10, 1, 2).length === 2, "limit を超えない");

  // --- シーク計画 (同時 1 本 / 微小シーク抑制) ---
  ok(S.seekPlan(10, 20, false, { duration: 60 }).time === 20, "必要ならシークを発行");
  ok(S.seekPlan(10, 20, true, { duration: 60 }) === null, "直前のシーク完了待ちなら発行しない (キュー詰まり防止)");
  ok(S.seekPlan(10, 10.01, false, { duration: 60 }) === null, "微小シークは無駄なので発行しない");
  ok(S.seekPlan(10, 999, false, { duration: 60 }).time === 60, "尺でクランプ");
  ok(S.seekPlan(10, -5, false, { duration: 60 }).time === 0, "先頭でクランプ");

  // --- 中割りブレンド ---
  near(S.blendAlpha(1.0, 1.0, 1.1), 0, 1e-9, "コマ A 上では A のみ");
  near(S.blendAlpha(1.05, 1.0, 1.1), 0.5, 1e-9, "中間なら 50% ブレンド");
  near(S.blendAlpha(1.05, 1.1, 1.0), 0.5, 1e-9, "巻き戻し方向 (B < A) でも対称に効く");
  ok(S.blendAlpha(5, 1, 1) === 0, "同一時刻 → 0 (0 除算なし)");

  // --- 再生方式 ---
  ok(S.playbackPlan(0).mode === "hold", "停止 → HOLD (キャッシュの静止画)");
  ok(S.playbackPlan(1).mode === "native" && S.playbackPlan(1).playbackRate === 1, "等速 → デコーダの通常再生");
  ok(S.playbackPlan(4).mode === "native", "×4 までは通常再生 (最も滑らか)");
  ok(S.playbackPlan(8).mode === "cache", "×8 はフレームキャッシュ描画");
  ok(S.playbackPlan(-1).mode === "cache", "巻き戻しは必ずキャッシュ描画 (シーク駆動のカクつきを回避)");

  // --- モーションブラー ---
  ok(S.blurAlpha(1) === 0, "等速ではブラーなし");
  ok(S.blurAlpha(16) > S.blurAlpha(4) && S.blurAlpha(4) > 0, "速いほど強く残像を残す");
  ok(S.blurAlpha(100) <= 0.55 + 1e-9, "上限でクランプ (残像が焼き付かない)");
  ok(S.blurAlpha(-16) === S.blurAlpha(16), "巻き戻しでも同じ強さ");

  // --- レターボックス ---
  const rc = S.containRect(1920, 1080, 800, 800);
  near(rc.w, 800, 1e-9, "横長映像は幅いっぱい");
  near(rc.h, 450, 1e-9, "アスペクト比を保つ");
  near(rc.y, 175, 1e-9, "上下中央に配置");
  const rc2 = S.containRect(1080, 1920, 800, 800);
  near(rc2.h, 800, 1e-9, "縦長映像 (スマホ撮影) は高さいっぱい");
  ok(S.containRect(0, 0, 100, 50).w === 100, "サイズ不明なら全面");

  // --- キャッシュ被覆率 (ストリップ下の緑バー) ---
  const keys = [];
  for (let i = 0; i <= 150; i++) keys.push(i);          // 0〜10 秒 @15fps
  const cov = S.coverageSpans(keys, 15, 60, 6);          // 60 秒を 6 分割 = 10 秒ずつ
  near(cov[0], 1, 1e-9, "取得済みの区間は被覆率 1");
  ok(cov[2] === 0 && cov[5] === 0, "未取得の区間は 0");
  ok(S.coverageSpans(keys, 15, 0, 6).length === 0, "尺不明なら空");

  // --- 先読みスキャンの区間選択 ---
  const cachedSet = [];
  for (let k = 100; k <= 140; k++) cachedSet.push(k);        // 100..140 だけ取得済み
  const hasC = function(k){ return cachedSet.indexOf(k) >= 0; };
  const below = S.gapBelow(120, 60, hasC);
  ok(below.end === 99 && below.start === 60, "再生ヘッド直下の欠け区間をまとめて特定");
  ok(S.gapBelow(120, 100, hasC) === null, "下が埋まっていれば null");
  const seg = S.scanSegment(120, 60, 200, hasC);
  ok(seg.start === 60 && seg.end === 99, "巻き戻し方向 (下) の区間を優先して流す");
  const seg2 = S.scanSegment(120, 100, 200, hasC);
  ok(seg2.start === 141 && seg2.end === 200, "下が埋まっていれば上方向の区間");
  ok(S.scanSegment(120, 100, 140, hasC) === null, "窓が埋まっていれば null (スキャン完了)");
  ok(S.firstMissingKey(100, 140, hasC) === null && S.firstMissingKey(95, 140, hasC) === 95,
     "窓内の最初の欠けキー");
  const w = S.windowKeysFor(50, 20, 15, 60);
  ok(w.lo === 450 && w.hi === 900, "保持窓は尺でクランプ (t=50±20 → 30..60 秒)");
  ok(S.windowKeysFor(2, 20, 15, 60).lo === 0, "先頭付近では 0 で止まる");
  near(S.windowCoverage(100, 140, hasC), 1, 1e-9, "全部あれば充足率 1");
  near(S.windowCoverage(90, 140, hasC), 41 / 51, 1e-9, "欠けがあれば比率で返る");

  // --- 先読み速度の適応制御 ---
  ok(S.adaptScanRate(4, 0.4) < 4, "取りこぼしが多ければ減速 (穴あき再走査を避ける)");
  ok(S.adaptScanRate(4, 0.0) > 4, "取りこぼしが無ければ加速");
  ok(S.adaptScanRate(4, 0.08) === 4, "適正域では据え置き (ハンチング防止)");
  ok(S.adaptScanRate(1, 0.9, { min: 1 }) === 1, "下限でクランプ");
  ok(S.adaptScanRate(8, 0, { max: 8 }) === 8, "上限でクランプ");

  // --- スクラブ・ラダー (全編の粗いキャッシュ) ---
  near(S.ladderSpacing(60, 600, 0.5), 0.5, 1e-9, "短い動画は最小間隔 0.5 秒");
  near(S.ladderSpacing(1200, 600, 0.5), 2, 1e-9, "20 分なら 2 秒間隔 (枚数上限を守る)");
  near(S.ladderSpacing(0, 600, 0.5), 0.5, 1e-9, "尺不明でも既定間隔");
  ok(S.ladderSpacing(7200, 600, 0.5) * 600 === 7200, "長尺でも総枚数は上限ちょうど");
  near(S.ladderFpsFor(1200, 600, 0.5), 0.5, 1e-9, "ラダー fps = 1/間隔");

  const fine = [150];                                  // 10 秒だけ細キャッシュ (15fps)
  const lad = [20];                                    // 10 秒付近のラダー (0.5s 間隔 → key 20)
  const hasF = function(k){ return fine.indexOf(k) >= 0; };
  const hasL = function(k){ return lad.indexOf(k) >= 0; };
  const p1 = S.pickFrameSource(10, hasF, 15, hasL, 2);
  ok(p1.tier === "fine" && p1.key === 150, "細キャッシュがあればそれを使う (最高画質・中割り可)");
  ok(S.pickFrameSource(10.4, hasF, 15, hasL, 2).tier === "fine",
     "±0.8 秒までは細キャッシュの最寄りコマで足りる");
  const p2 = S.pickFrameSource(11.0, hasF, 15, hasL, 2);
  ok(p2 && p2.tier === "ladder" && p2.key === 20,
     "細キャッシュの射程を外れたらラダーから描く (高速スクラブ時)");
  ok(S.pickFrameSource(40, hasF, 15, hasL, 2) === null, "どちらも無ければ null (デコーダ任せ)");

  // --- 受け入れるファイル ---
  ok(S.isVideoFile("movie.mp4", "video/mp4") === true, "MIME が動画なら受け入れ");
  ok(S.isVideoFile("clip.MOV", "") === true, "MIME 空でも拡張子で判定 (Android 対策)");
  ok(S.isVideoFile("scene.webm") === true && S.isVideoFile("a.mkv") === true, "webm / mkv も受け入れ");
  ok(S.isVideoFile("photo.png", "image/png") === false, "画像は拒否");
  ok(S.isVideoFile("", "") === false, "名前も型も無ければ拒否");
}

// =========================================================================
// 10. 前後左右 (2 軸) トランスポート
// =========================================================================
console.log("10. 前後左右 — 上下のかき分けによる粗送り");
{
  const cd = S.coarseDetents();
  ok(cd[0] === 0 && cd[cd.length - 1] === 300, "粗送りのデテントは 0 から 300 秒/秒 まで");
  ok(S.snapCoarse(58, 300) === 60, "58 秒/秒 は 1 分/秒 に吸着");
  ok(S.snapCoarse(400, 120) === 120, "上限を越えるデテントは選ばれない");

  // 上向きを + とした縦変位 → 粗送り速度
  ok(S.coarseRate(0.05, {}) === 0, "不感帯の中では粗送りしない");
  ok(S.coarseRate(0.34, { detent: false }) > 290, "最大まで上げれば上限速度 (約 5 分/秒)");
  ok(S.coarseRate(-0.34, { detent: false }) < -290, "下げれば同じ速さで戻る");
  ok(S.coarseRate(0.2, { detent: false }) < S.coarseRate(0.3, { detent: false }),
     "変位が大きいほど速い (単調増加)");
  ok(S.coarseRate(0.34, { coarseMax: 60, detent: false }) <= 60, "上限を cfg で絞れる");
  ok(cd.indexOf(Math.abs(S.coarseRate(0.25, {}))) >= 0, "既定ではデテントに吸着する");

  // 軸の優越 (ヒステリシス付きラッチ)
  ok(S.axisDominance(0.01, 0.01, {}, "none") === "none", "どちらも不感帯なら none");
  ok(S.axisDominance(0.30, 0.01, {}, "none") === "x", "左右だけ超えていれば x");
  ok(S.axisDominance(0.01, 0.30, {}, "none") === "y", "上下だけ超えていれば y");
  ok(S.axisDominance(0.20, 0.22, {}, "x") === "x",
     "x で操作中は、わずかに y が勝ったくらいでは乗り換えない (ラッチ)");
  ok(S.axisDominance(0.20, 0.40, {}, "x") === "y", "明らかに y が勝てば乗り換える");
  ok(S.axisDominance(0.40, 0.20, {}, "y") === "x", "逆向きも同様");
  ok(S.axisDominance(0.20, 0.30, {}, "none") === "y", "ラッチが無ければ大きい方の軸");

  ok(S.coarseJumpSeconds(0) === 30, "上下フリックの最小跳躍は 30 秒");
  ok(S.coarseJumpSeconds(99) === 900, "最大は 15 分で頭打ち");
  ok(S.coarseJumpSeconds(2) > S.coarseJumpSeconds(1), "速く払うほど遠くへ飛ぶ");

  ok(S.axisLabel("y", 0, -0.2).indexOf("SKIP") >= 0, "上は SKIP (先へ)");
  ok(S.axisLabel("y", 0, 0.2).indexOf("BACK") >= 0, "下は BACK (前へ)");
  ok(S.axisLabel("x", -0.2, 0).indexOf("REW") >= 0, "左は REW");
  ok(S.axisLabel("none", 0, 0) === "NEUTRAL", "中立は NEUTRAL");

  // 縦の払い検出
  const vsw = [];
  for (let i = 0; i < 8; i++) vsw.push({ t: i * 25, x: 0.5, y: 0.75 - i * 0.045 });
  const swy = S.detectSwipe(vsw, { axis: "y", minTravel: 0.17 });
  ok(swy && swy.axis === "y" && swy.dir === -1, "上への払いを y 軸の払いとして検出 (dir = -1)");
  ok(S.detectSwipe(vsw, {}) === null, "同じ軌跡を x 軸で見れば何も起きない (軸が分離されている)");

  // トランスポート: 上げた手 = 粗送り
  const up = S.nextTransport({ time: 100, rate: 0, hold: false, axis: "none" },
                             { present: true, x: 0.5, y: 0.12, pose: "open" }, 0.1,
                             { duration: 1000, detent: false });
  ok(up.axis === "y" && up.coarse === true && up.rate > 0, "手を上げると粗送り (先へ)");
  const dn = S.nextTransport({ time: 500, rate: 0, hold: false, axis: "none" },
                             { present: true, x: 0.5, y: 0.9, pose: "open" }, 0.1,
                             { duration: 1000, detent: false });
  ok(dn.coarse === true && dn.rate < 0, "手を下げると粗戻し");
  ok(Math.abs(dn.rate) > 16, "粗送りは精密シャトルの上限よりずっと速い");
  const lr = S.nextTransport({ time: 100, rate: 0, hold: false, axis: "none" },
                             { present: true, x: 0.95, y: 0.5, pose: "open" }, 0.1,
                             { duration: 1000, detent: false });
  ok(lr.axis === "x" && !lr.coarse && lr.rate > 0 && lr.rate <= 16, "左右はこれまで通りの精密シャトル");
  const held = S.nextTransport({ time: 100, rate: 0, hold: false, axis: "none" },
                               { present: true, x: 0.5, y: 0.12, pose: "grab" }, 0.1, { duration: 1000 });
  ok(held.hold === true && held.rate === 0, "握れば上げていても止まる");

  // 上下フリック = 章飛ばし
  const fy = S.nextTransport({ time: 500, rate: 0, hold: false, axis: "none" },
    { present: true, x: 0.5, y: 0.5, pose: "open", swipe: { axis: "y", dir: -1, speed: 2, travel: -0.3 } },
    0.1, { duration: 2000 });
  ok(fy.event === "flick" && fy.coarse === true && fy.jump > 30, "上への払いは分単位の章飛ばし (先へ)");
  const fy2 = S.nextTransport({ time: 500, rate: 0, hold: false, axis: "none" },
    { present: true, x: 0.5, y: 0.5, pose: "open", swipe: { axis: "y", dir: 1, speed: 2, travel: 0.3 } },
    0.1, { duration: 2000 });
  ok(fy2.jump < -30, "下への払いは戻る向き");
  const fx = S.nextTransport({ time: 500, rate: 0, hold: false, axis: "none" },
    { present: true, x: 0.5, y: 0.5, pose: "open", swipe: { axis: "x", dir: 1, speed: 2, travel: 0.3 } },
    0.1, { duration: 2000 });
  ok(fx.event === "flick" && !fx.coarse && fx.jump > 0 && fx.jump < 130,
     "左右の払いはこれまで通り秒単位のフリック");

  // 1 軸モード (従来動作) は残してある
  const one = S.nextTransport({ time: 0, rate: 0, hold: false, axis: "none" },
                              { present: true, x: 0.5, y: 0.12, pose: "open" }, 0.1,
                              { duration: 1000, twoAxis: false });
  ok(one.rate === 0 && !one.coarse, "1 軸モードでは手を上げても時刻は動かない");
  const oneHi = S.nextTransport({ time: 0, rate: 0, hold: false, axis: "none" },
                                { present: true, x: 0.95, y: 0.05, pose: "open" }, 0.1,
                                { duration: 1000, twoAxis: false, detent: false });
  const oneLo = S.nextTransport({ time: 0, rate: 0, hold: false, axis: "none" },
                                { present: true, x: 0.95, y: 0.95, pose: "open" }, 0.1,
                                { duration: 1000, twoAxis: false, detent: false });
  ok(oneHi.rate > oneLo.rate, "1 軸モードでは手の高さが速度の精度スケール (従来通り)");

  ok(S.rateLabel(120, false, true).indexOf("分/秒") >= 0, "粗送りは 分/秒 で読む");
  ok(S.rateLabel(-120, false, true).indexOf("−") >= 0, "粗戻しは負符号付き");
  ok(S.rateLabel(8, false, false) === "⏩ ×8.0", "精密シャトルはこれまで通り ×表記");
}

// =========================================================================
// 11. 番組録画 (インターネットテレビのタイムシフト)
// =========================================================================
console.log("11. 番組録画");
{
  const all = () => true;
  ok(/webm/.test(S.pickRecorderMime(all)), "選べるなら WebM を優先 (録りかけでも追っかけ再生できる)");
  ok(S.pickRecorderMime((m) => m.indexOf("mp4") >= 0).indexOf("mp4") >= 0,
     "mp4 しかない環境では mp4 を選ぶ");
  ok(S.pickRecorderMime(() => false) === "", "何も対応していなければ空 (既定に任せる)");
  ok(S.pickRecorderMime(null) === "", "判定関数が無ければ空");
  ok(S.pickRecorderMime(() => { throw new Error("x"); }) === "", "isTypeSupported が例外を投げても落ちない");
  ok(S.mimeExt("video/webm;codecs=vp9") === "webm" && S.mimeExt("video/mp4") === "mp4" &&
     S.mimeExt("") === "webm", "拡張子の割り当て");

  const d = new Date(2026, 11, 18, 21, 30, 0);   // 2026-12-18 21:30
  ok(S.recordingName(d, "ニュース 9", "video/webm") === "TV_20261218-2130_ニュース_9.webm",
     "録画名は 日時 + 番組名 (空白は _ に)");
  ok(S.recordingName(d, 'a/b:c*?"<>|', "video/mp4") === "TV_20261218-2130_a_b_c.mp4",
     "ファイル名に使えない文字は落とす");
  ok(S.recordingName(d, "", "video/webm") === "TV_20261218-2130.webm", "番組名無しでも成立する");

  ok(S.parseClock("21:05").h === 21 && S.parseClock("21:05").m === 5, "HH:MM を読む");
  ok(S.parseClock("9:00").h === 9, "1 桁の時も読む");
  ok(S.parseClock("24:00") === null && S.parseClock("12:60") === null &&
     S.parseClock("yyy") === null && S.parseClock("") === null, "不正な時刻は null");

  const base = new Date(2026, 11, 18, 20, 0, 0);
  const t1 = S.nextOccurrence(base, 21, 0);
  ok(new Date(t1).getHours() === 21 && new Date(t1).getDate() === 18, "まだ来ていない時刻は今日");
  const t2 = S.nextOccurrence(base, 19, 0);
  ok(new Date(t2).getDate() === 19, "過ぎた時刻は翌日に回る");

  ok(S.recorderPhase(100, 0, 0) === "idle", "予約が無ければ idle");
  ok(S.recorderPhase(100, 200, 400) === "waiting", "開始前は waiting");
  ok(S.recorderPhase(300, 200, 400) === "recording", "期間中は recording");
  ok(S.recorderPhase(400, 200, 400) === "done", "終了時刻ちょうどで done (指定分数を超えて録らない)");

  ok(S.formatBytes(0) === "0 B" && S.formatBytes(2048) === "2.0 KB" &&
     S.formatBytes(5 * 1024 * 1024) === "5.0 MB", "容量表記");
  ok(S.formatSpan(3661) === "01:01:01" && S.formatSpan(-5) === "00:00:00", "経過時間表記");

  ok(S.canCaptureScreen({ mediaDevices: { getDisplayMedia(){} } }) === true, "getDisplayMedia があれば画面録画可");
  ok(S.canCaptureScreen({ mediaDevices: {} }) === false && S.canCaptureScreen(null) === false,
     "無ければ不可 (Android など → URL 録画に切り替える)");

  const dc = S.desktopCaptureConstraints("window:7", { fps: 30 });
  ok(dc.video.mandatory.chromeMediaSourceId === "window:7" &&
     dc.video.mandatory.chromeMediaSource === "desktop" && dc.video.mandatory.maxFrameRate === 30,
     "Electron の desktopCapturer 制約を組む");
  ok(S.desktopCaptureConstraints("screen:0", { audio: false }).audio === false,
     "音声ループバックの無い OS 向けに映像のみにできる");

  ok(S.chaseBlobParts(["a", "b"], "video/webm").length === 2, "WebM は先頭から連結して追っかけ再生できる");
  ok(S.chaseBlobParts(["a"], "video/mp4") === null, "mp4 は録りかけを再生できない (moov が末尾)");
  ok(S.chaseBlobParts([], "video/webm") === null, "まだ何も録っていなければ null");
  ok(S.recorderBitrate("low") < S.recorderBitrate("mid") &&
     S.recorderBitrate("mid") < S.recorderBitrate("high") &&
     S.recorderBitrate("???") === S.recorderBitrate("mid"), "画質のビットレート");
}

// =========================================================================
// 12. 目的の場面を探す (カット検出 / 類似場面 / 場面ウォール)
// =========================================================================
console.log("12. 目的の場面を探す");
{
  // 均一色 / 半分こずの画像を作って署名を検算する
  function solid(w, h, v){
    const px = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++){ px[i*4] = v; px[i*4+1] = v; px[i*4+2] = v; px[i*4+3] = 255; }
    return px;
  }
  function leftRight(w, h, a, b){
    const px = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const o = (y * w + x) * 4, v = x < w / 2 ? a : b;
      px[o] = v; px[o+1] = v; px[o+2] = v; px[o+3] = 255;
    }
    return px;
  }
  const black = S.frameSignature(solid(32, 32, 0), 32, 32, 8);
  const white = S.frameSignature(solid(32, 32, 255), 32, 32, 8);
  ok(black.g.length === 64 && black.hist.length === 16, "署名は 8×8 格子 + 16 ビン");
  ok(black.g.every((v) => v === 0) && white.g.every((v) => v > 250, "均一色は格子も均一"),
     "均一色の署名は格子がすべて同じ");
  ok(Math.abs(black.hist.reduce((a, b) => a + b, 0) - 1) < 1e-6, "ヒストグラムは正規化されている");
  ok(S.frameSignature(null, 0, 0, 8).n === 0, "空入力でも形を保つ");

  const lr = S.frameSignature(leftRight(32, 32, 0, 255), 32, 32, 8);
  ok(lr.g[0] < 10 && lr.g[7] > 245, "左半黒 / 右半白が格子に出る (位置情報を持つ)");
  const rl = S.frameSignature(leftRight(32, 32, 255, 0), 32, 32, 8);
  ok(S.sigDistance(lr, rl) > 0.3,
     "ヒストグラムが同じでも左右が逆なら別の場面と見なす");

  ok(S.sigDistance(black, black) === 0, "同じコマの距離は 0");
  ok(S.sigDistance(black, white) > 0.9, "真っ黒と真っ白はほぼ 1");
  ok(S.sigDistance(black, null) === 1 && S.sigDistance(null, null) === 1, "片方無ければ最大距離");

  ok(S.cutScores([]).length === 0, "署名が無ければ距離列も空");
  const cs = S.cutScores([black, black, white]);
  ok(cs.length === 3 && cs[0] === 0 && cs[1] === 0 && cs[2] > 0.9, "距離列の先頭は 0、変わり目で跨ね上がる");

  // 20 コマ (0.5 秒間隔) のうち t=3.0 と t=7.0 で場面が切り替わる系列
  const times = [], scores = [];
  for (let i = 0; i < 20; i++){ times.push(i * 0.5); scores.push(i === 0 ? 0 : 0.02); }
  scores[6] = 0.5; scores[14] = 0.5;
  const sc = S.detectScenes(scores, times, { duration: 10 });
  ok(sc.length === 3, "切れ目 2 か所 → 3 場面");
  ok(sc[0].from === 0 && sc[1].from === 3 && sc[2].from === 7, "各場面の開始時刻");
  ok(sc[0].to === 3 && sc[2].to === 10, "場面の終わりは次の切れ目 / 末尾は全体長");
  const scores2 = scores.slice(); scores2[7] = 0.5;
  ok(S.detectScenes(scores2, times, { duration: 10, minSceneSec: 2.5 }).length === 3,
     "0.5 秒後の連打は最短場面長で抜かれる (刻みすぎない)");
  ok(S.detectScenes(scores2, times, { duration: 10, minSceneSec: 0.4 }).length === 4,
     "感度を上げれば連打も別場面になる");
  ok(S.detectScenes(scores, times, { duration: 10, absThreshold: 0.6 }).length === 1,
     "しきい値を上げれば 1 場面 (切らない)");
  ok(S.detectScenes([], [], {}).length === 0, "空なら場面なし");

  ok(S.sceneIndexAt(sc, 0) === 0 && S.sceneIndexAt(sc, 4) === 1 && S.sceneIndexAt(sc, 9.9) === 2,
     "時刻から場面番号を引ける");
  ok(S.sceneIndexAt([], 5) === -1, "場面が無ければ -1");

  // 類似場面検索
  const scenes = [{ i: 0, from: 0, sig: black }, { i: 1, from: 5, sig: white },
                  { i: 2, from: 9, sig: lr }];
  const rk = S.rankScenes(scenes, white, 0);
  ok(rk[0].i === 1 && rk[0].dist === 0, "参照と同じ場面が先頭に来る");
  ok(rk.length === 3 && rk[2].i === 0, "遠いものは後ろへ");
  ok(S.rankScenes(scenes, white, 2).length === 2, "上位件数を絞れる");
  ok(scenes[0].dist === undefined, "元の場面配列は壊さない (時刻順と類似順を両方持てる)");
  ok(S.rankScenes([], white, 0).length === 0 && S.rankScenes(scenes, null, 0).length === 0,
     "空入力は空返し");

  // 場面ウォール (4×3)
  ok(S.wallGrid(3).cols === 2 && S.wallGrid(3).rows === 2, "3 場面なら 2×2 で大きく敷く");
  ok(S.wallGrid(5).cols === 3 && S.wallGrid(20).cols === 4 && S.wallGrid(20).rows === 3,
     "場面が多ければ 4×3 (12 枚/ページ)");
  ok(S.wallGrid(1).cols === 1 && S.wallGrid(0).cols === 1, "1 場面以下は 1×1");
  ok(S.wallPick(0.01, 0.01, 4, 3, 12) === 0, "左上は 0 番");
  ok(S.wallPick(0.99, 0.01, 4, 3, 12) === 3, "右上は 3 番");
  ok(S.wallPick(0.01, 0.99, 4, 3, 12) === 8, "左下は 8 番");
  ok(S.wallPick(0.99, 0.99, 4, 3, 12) === 11, "右下は 11 番");
  ok(S.wallPick(0.5, 0.5, 4, 3, 12) === 6, "中央付近");
  ok(S.wallPick(0.99, 0.99, 4, 3, 10) === -1, "コマの無いセルは -1");
  ok(S.wallPick(0.5, 0.5, 4, 3, 0) === -1, "場面が無ければ -1");

  const pr = S.pageRange(0, 12, 30);
  ok(pr.pages === 3 && pr.from === 0 && pr.to === 12, "1 ページ目は 0–12");
  ok(S.pageRange(2, 12, 30).to === 30, "最終ページは端数で止まる");
  ok(S.pageRange(9, 12, 30).page === 2 && S.pageRange(-3, 12, 30).page === 0, "ページは範囲内に丸める");
  ok(S.pageRange(0, 12, 0).pages === 1, "0 件でも 1 ページ扱い");

  ok(S.isImageFile("ref.png", "image/png") === true && S.isImageFile("a.JPG", "") === true &&
     S.isImageFile("movie.mp4", "video/mp4") === false, "参照画像の判定");
}

console.log("");
console.log("結果: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
