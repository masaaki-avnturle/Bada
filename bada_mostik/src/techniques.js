/*
 * techniques.js — ソースコードの技法集 (API キーが無くても、会議で技法のアイデアを出す)
 *
 * 同梱のエンジンは言語モデルではないので、要望を読んで新しい技法を考え出すことは出来ない。
 * その代わりに、アプリ作りでよく使う技法を、短い JavaScript の見本つきで持っておき、
 * 要望の言葉に合うものを選んで、会議で「企画 (技法集)」「エンジニア (技法集)」として出す。
 * 見本は、出す前にその場で実行して、付いている検算 (check) が成り立つことを確かめる。
 * Claude と会議するときは、選んだ技法を候補として Claude に渡す (使うかどうかは Claude が決める)。
 */
(function (global) {
  "use strict";
  var R = String.raw;
  var LIST = [
    { id: "store", name: "保存と読み込み", keys: ["保存", "記録", "覚え", "残す", "データ", "履歴"], base: true,
      idea: "入力した内容を端末に残して、次に開いたときに続きから使える",
      how: "配列を JSON にして localStorage に置く。壊れた中身や容量の超過でも落ちないように、読み書きを try で包む",
      code: R`function loadItems(store, key) { try { var v = JSON.parse(store.getItem(key) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function saveItems(store, key, items) { try { store.setItem(key, JSON.stringify(items)); return true; } catch (e) { return false; } }`,
      check: R`(function () { var m = {}, s = { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = v; } }; saveItems(s, "a", [1, 2]); m.b = "{こわれ"; return loadItems(s, "a").length === 2 && loadItems(s, "none").length === 0 && loadItems(s, "b").length === 0; })()` },
    { id: "escape", name: "文字の無害化", keys: ["表示", "一覧", "メモ", "入力"], base: true,
      idea: "利用者が入力した文字を、画面をこわさずにそのまま表示できる",
      how: "HTML に差し込む前に、& < > \" ' を文字参照に置き換える (または textContent を使う)",
      code: R`function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }`,
      check: R`esc('<b a="1">&') === '&lt;b a=&quot;1&quot;&gt;&amp;'` },
    { id: "search", name: "絞り込み検索", keys: ["探", "検索", "絞", "見つけ", "調べ"],
      idea: "ひらがな・カタカナ・全角半角の違いを気にせず、言葉で項目を絞り込める",
      how: "NFKC で全角半角をそろえ、カタカナをひらがなに直してから、空白で区切った言葉がすべて含まれる項目を残す",
      code: R`function norm(s) { return String(s).normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); }
function filterItems(items, query, fields) { var ws = norm(query).split(/\s+/).filter(Boolean); return items.filter(function (it) { var t = norm(fields.map(function (f) { return it[f]; }).join(" ")); return ws.every(function (w) { return t.indexOf(w) >= 0; }); }); }`,
      check: R`filterItems([{ n: "リンゴ ジュース" }, { n: "みかん" }], "りんご ｼﾞｭｰｽ", ["n"]).length === 1 && filterItems([{ n: "a" }], "", ["n"]).length === 1` },
    { id: "sort", name: "並べ替え", keys: ["並べ", "順", "ランキング", "順位", "ソート"],
      idea: "数や名前で、昇順・降順に並べ替えられる",
      how: "元の配列をこわさないように写しを作り、数は引き算、文字は日本語の照合 (localeCompare) で比べる",
      code: R`function sortBy(items, key, desc) { return items.slice().sort(function (a, b) { var x = a[key], y = b[key], c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "ja"); return desc ? -c : c; }); }`,
      check: R`sortBy([{ v: 3 }, { v: 1 }, { v: 2 }], "v").map(function (x) { return x.v; }).join() === "1,2,3" && sortBy([{ v: 3 }, { v: 10 }], "v", true)[0].v === 10` },
    { id: "stats", name: "集計 (合計・平均・中央値)", keys: ["集計", "平均", "合計", "統計", "分析", "成績", "点数"],
      idea: "記録した数の合計・平均・中央値・最小・最大が、すぐ分かる",
      how: "写しを昇順に並べ、合計は畳み込み、中央値は個数の偶奇で分ける。0 個のときを先に分ける",
      code: R`function stats(xs) { var n = xs.length; if (!n) return { n: 0, sum: 0, mean: 0, median: 0, min: 0, max: 0 }; var s = xs.slice().sort(function (a, b) { return a - b; }), sum = s.reduce(function (a, b) { return a + b; }, 0); return { n: n, sum: sum, mean: sum / n, median: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, min: s[0], max: s[n - 1] }; }`,
      check: R`(function () { var r = stats([4, 1, 3, 2]); return r.sum === 10 && r.mean === 2.5 && r.median === 2.5 && r.min === 1 && r.max === 4 && stats([7, 1, 5]).median === 5 && stats([]).n === 0; })()` },
    { id: "chart", name: "グラフの目盛り", keys: ["グラフ", "推移", "可視化", "チャート", "折れ線", "棒"],
      idea: "数の変化を、きりのよい目盛りのグラフ (Canvas) で見られる",
      how: "最小と最大から、1・2・5 × 10 の何乗かの刻みを選び、値を画面の高さに写す式を作る。あとは Canvas の lineTo や fillRect で描く",
      code: R`function niceScale(min, max, ticks) { if (max === min) max = min + 1; var raw = (max - min) / Math.max(1, ticks), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; return { lo: Math.floor(min / step) * step, hi: Math.ceil(max / step) * step, step: step }; }
function toY(v, sc, height, pad) { return height - pad - (v - sc.lo) / (sc.hi - sc.lo) * (height - 2 * pad); }`,
      check: R`(function () { var s = niceScale(3, 97, 5); return s.lo === 0 && s.hi === 100 && s.step === 20 && toY(0, s, 200, 20) === 180 && toY(100, s, 200, 20) === 20 && niceScale(5, 5, 4).hi > 5; })()` },
    { id: "timer", name: "ずれないタイマー", keys: ["タイマー", "カウント", "残り時間", "ストップウォッチ", "制限時間", "ポモドーロ"],
      idea: "残り時間を、画面が止まったり遅れたりしても正しく数えられる",
      how: "1 秒ごとに 1 を引くのではなく、始めた時刻を覚えておき、いまの時刻との差から残りを出す",
      code: R`function makeTimer(totalMs, now) { var start = now(); return { left: function () { return Math.max(0, totalMs - (now() - start)); }, done: function () { return now() - start >= totalMs; } }; }
function mmss(ms) { var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }`,
      check: R`(function () { var t = 0, tm = makeTimer(90000, function () { return t; }); t = 30500; var a = tm.left() === 59500 && mmss(tm.left()) === "1:00" && !tm.done(); t = 90000; return a && tm.done() && mmss(0) === "0:00" && mmss(61000) === "1:01"; })()` },
    { id: "calendar", name: "月のカレンダー", keys: ["カレンダー", "予定", "日付", "曜日", "スケジュール", "日記"],
      idea: "月ごとのカレンダーに、予定や記録を並べられる",
      how: "その月の 1 日の曜日と日数から、7 列の行を作る (前後の空きは 0)。月の日数は、翌月の 0 日で求める",
      code: R`function monthGrid(year, month) { var first = new Date(year, month - 1, 1).getDay(), days = new Date(year, month, 0).getDate(), cells = [], rows = []; for (var i = 0; i < first; i++) cells.push(0); for (var d = 1; d <= days; d++) cells.push(d); while (cells.length % 7) cells.push(0); for (var r = 0; r < cells.length; r += 7) rows.push(cells.slice(r, r + 7)); return rows; }`,
      check: R`(function () { var g = monthGrid(2024, 2); return g[0].join() === "0,0,0,0,1,2,3" && g.length === 5 && g[4][4] === 29 && monthGrid(2023, 2)[4][2] === 28; })()` },
    { id: "days", name: "日数の計算", keys: ["日数", "締め切り", "期限", "誕生日", "記念日", "あと何日", "年齢"],
      idea: "締め切りや記念日まで、あと何日かを出せる",
      how: "年月日を UTC の時刻に直して差を取る (その土地の時刻で計算すると、夏時間などで 1 日ずれることがある)",
      code: R`function daysBetween(a, b) { var p = function (s) { var m = String(s).split("-"); return Date.UTC(+m[0], +m[1] - 1, +m[2]); }; return Math.round((p(b) - p(a)) / 86400000); }
function nextBirthday(birth, today) { var y = +today.split("-")[0], b = birth.split("-"), d = y + "-" + b[1] + "-" + b[2]; if (daysBetween(today, d) < 0) d = (y + 1) + "-" + b[1] + "-" + b[2]; return daysBetween(today, d); }`,
      check: R`daysBetween("2024-02-28", "2024-03-01") === 2 && daysBetween("2023-02-28", "2023-03-01") === 1 && nextBirthday("1990-01-05", "2024-12-30") === 6 && nextBirthday("1990-12-31", "2024-12-30") === 1` },
    { id: "csvout", name: "CSV の書き出し", keys: ["書き出", "CSV", "エクスポート", "表計算", "出力"],
      idea: "記録を、表計算ソフトで開ける CSV にして取り出せる",
      how: "カンマ・引用符・改行を含む欄だけを引用符で包み、中の引用符は 2 つ重ねる。行は CR LF でつなぐ",
      code: R`function toCsv(rows) { return rows.map(function (r) { return r.map(function (c) { var s = String(c == null ? "" : c); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(","); }).join("\r\n"); }`,
      check: R`toCsv([["a", "b,c"], ['x"y', 1, null]]) === 'a,"b,c"\r\n"x""y",1,'` },
    { id: "csvin", name: "CSV の読み込み", keys: ["読み込", "インポート", "取り込", "CSV"],
      idea: "ほかのソフトで作った表 (CSV) を取り込める",
      how: "1 文字ずつ読み、引用符の中かどうかを覚えておく。引用符の中のカンマと改行は欄の中身として扱う",
      code: R`function parseCsv(text) { var rows = [], row = [], cell = "", q = false; for (var i = 0; i < text.length; i++) { var c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; } else cell += c; } if (cell || row.length) { row.push(cell); rows.push(row); } return rows; }`,
      check: R`JSON.stringify(parseCsv('a,"b,c"\r\n"x""y",1\n')) === '[["a","b,c"],["x\\"y","1"]]' && parseCsv("p,q").length === 1` },
    { id: "backup", name: "控えの書き出しと読み戻し", keys: ["バックアップ", "控え", "引き継", "移行", "機種変更", "復元"],
      idea: "データをファイルに控えて、別の端末に引き継げる",
      how: "アプリの名前と版を付けた JSON にする。読み戻すときは、名前と版を確かめてから使う (ちがうファイルで上書きしない)",
      code: R`function exportJson(data) { return JSON.stringify({ app: "backup", version: 1, saved: data }, null, 2); }
function importJson(text) { try { var j = JSON.parse(text); return j && j.app === "backup" && j.version === 1 ? { ok: true, data: j.saved } : { ok: false, error: "このアプリの控えではありません" }; } catch (e) { return { ok: false, error: "読めないファイルです" }; } }`,
      check: R`importJson(exportJson([1, 2])).data.length === 2 && !importJson("{}").ok && !importJson("x").ok` },
    { id: "shuffle", name: "かたよらない並べ替え (抽選)", keys: ["クイズ", "ランダム", "抽選", "シャッフル", "くじ", "出題", "サイコロ", "占い"],
      idea: "問題やくじを、毎回ちがう順に、かたよりなく出せる",
      how: "うしろから順に、それより前の 1 つと入れ替える (フィッシャー・イェーツ)。種を決めれば、同じ並びを再現できる",
      code: R`function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(items, rand) { var a = items.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }`,
      check: R`(function () { var src = [1, 2, 3, 4, 5, 6, 7, 8], a = shuffle(src, rng(7)), b = shuffle(src, rng(7)), c = shuffle(src, rng(8)); return a.join() === b.join() && a.join() !== c.join() && a.slice().sort().join() === "1,2,3,4,5,6,7,8" && src.join() === "1,2,3,4,5,6,7,8"; })()` },
    { id: "leitner", name: "間をあけた復習", keys: ["暗記", "単語", "復習", "覚える", "学習", "勉強", "試験"],
      idea: "覚えたものは間をあけて、まちがえたものはすぐに、もう一度出せる",
      how: "カードに箱の番号を持たせる。正解で次の箱へ、まちがいで最初の箱へ。箱ごとに、次に出すまでの日数を決めておく",
      code: R`var BOX_DAYS = [1, 2, 4, 8, 16];
function review(card, correct, today) { var box = correct ? Math.min(card.box + 1, BOX_DAYS.length - 1) : 0; return { box: box, due: today + BOX_DAYS[box] }; }
function dueCards(cards, today) { return cards.filter(function (c) { return c.due <= today; }); }`,
      check: R`(function () { var c = review({ box: 1, due: 0 }, true, 10), d = review(c, false, 12); return c.box === 2 && c.due === 14 && d.box === 0 && d.due === 13 && dueCards([c, d], 13).length === 1 && review({ box: 4 }, true, 0).box === 4; })()` },
    { id: "loop", name: "一定の刻みで進める", keys: ["ゲーム", "アニメ", "シミュレーション", "動き", "動く", "物理", "落ち"],
      idea: "端末の速さがちがっても、同じ速さで動くゲームやシミュレーションになる",
      how: "requestAnimationFrame で受け取る時刻の差をためて、決まった刻みの回数だけ状態を進める。長く止まったあとは、ためる量に上限を付ける",
      code: R`function makeLoop(step, update) { var acc = 0, last = null; return function (now) { if (last === null) last = now; acc += Math.min(250, now - last); last = now; var n = 0; while (acc >= step) { update(step / 1000); acc -= step; n++; } return n; }; }`,
      check: R`(function () { var x = 0, tick = makeLoop(10, function (dt) { x += 100 * dt; }); tick(0); var n = tick(35); return n === 3 && Math.abs(x - 3) < 1e-9 && tick(5000) === 25; })()` },
    { id: "hit", name: "当たり判定", keys: ["ゲーム", "当た", "衝突", "ぶつか", "よける", "シューティング"],
      idea: "ものどうしが重なったか (当たったか) を判定できる",
      how: "四角は、横と縦のそれぞれで区間が重なるかを見る。円は、中心の距離の 2 乗と、半径の和の 2 乗を比べる (平方根は要らない)",
      code: R`function hitRect(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
function hitCircle(a, b) { var dx = a.x - b.x, dy = a.y - b.y, r = a.r + b.r; return dx * dx + dy * dy <= r * r; }`,
      check: R`hitRect({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 5, h: 5 }) && !hitRect({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 5, h: 5 }) && hitCircle({ x: 0, y: 0, r: 3 }, { x: 5, y: 0, r: 2 }) && !hitCircle({ x: 0, y: 0, r: 3 }, { x: 6, y: 0, r: 2 })` },
    { id: "rotate", name: "回転と奥行き", keys: ["回転", "回す", "星", "角度", "立体", "3D", "地図", "方位", "天体"],
      idea: "点を回したり、奥行きを付けて画面に写したりできる",
      how: "回転は cos と sin の 2 行の式。奥行きは、視点からの距離で割って縮める (遠いものほど小さい)",
      code: R`function rotate(p, deg) { var t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; }
function project(p, dist, scale) { var k = scale / (dist + p.z); return { x: p.x * k, y: p.y * k }; }`,
      check: R`(function () { var r = rotate({ x: 1, y: 0 }, 90), q = project({ x: 2, y: 4, z: 1 }, 1, 10); return Math.abs(r.x) < 1e-12 && Math.abs(r.y - 1) < 1e-12 && q.x === 10 && q.y === 20; })()` },
    { id: "audio", name: "音を鳴らす", keys: ["音", "楽器", "メロディ", "鳴ら", "ピアノ", "作曲", "リズム", "メトロノーム"],
      idea: "音の高さを決めて、ファイル無しで音を鳴らせる",
      how: "音の番号 (ラ = 69) から周波数を 2 の 12 乗根の式で出し、Web Audio の発振器を短く鳴らして、音量をなめらかに下げる",
      code: R`function noteHz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
function beep(ctx, hz, sec) { var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.value = hz; g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + sec); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + sec); }`,
      check: R`noteHz(69) === 440 && Math.abs(noteHz(60) - 261.6256) < 0.001 && Math.abs(noteHz(81) - 880) < 1e-9 && typeof beep === "function"` },
    { id: "undo", name: "元に戻す・やり直す", keys: ["元に戻", "取り消", "やり直", "編集", "お絵かき", "描", "エディタ"],
      idea: "操作をまちがえても、元に戻せて、やり直せる",
      how: "状態の写しを積んでいく。戻すときは「先」の山へ移し、新しい操作をしたら「先」の山を空にする",
      code: R`function makeHistory(first) { var past = [first], future = []; return { now: function () { return past[past.length - 1]; }, push: function (s) { past.push(s); future = []; }, undo: function () { if (past.length > 1) future.push(past.pop()); return past[past.length - 1]; }, redo: function () { if (future.length) past.push(future.pop()); return past[past.length - 1]; } }; }`,
      check: R`(function () { var h = makeHistory("a"); h.push("b"); h.push("c"); var ok = h.undo() === "b" && h.undo() === "a" && h.undo() === "a" && h.redo() === "b"; h.push("x"); return ok && h.redo() === "x" && h.now() === "x"; })()` },
    { id: "money", name: "お金の計算", keys: ["お金", "家計", "割り勘", "円", "予算", "支出", "収入", "貯金", "会計"],
      idea: "金額を、1 円もずれずに分けたり、3 桁ごとに区切って表示したりできる",
      how: "金額は整数の円で持つ (小数で持たない)。割り勘の余りは、先頭の人から 1 円ずつ配る",
      code: R`function splitBill(total, people) { var base = Math.floor(total / people), rest = total - base * people, out = []; for (var i = 0; i < people; i++) out.push(base + (i < rest ? 1 : 0)); return out; }
function yen(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " 円"; }`,
      check: R`splitBill(1000, 3).join() === "334,333,333" && splitBill(1000, 3).reduce(function (a, b) { return a + b; }) === 1000 && yen(1234567) === "1,234,567 円" && yen(999) === "999 円"` },
    { id: "similar", name: "似た言葉の候補", keys: ["候補", "辞書", "あいまい", "似た", "打ちまちがい", "予測", "サジェスト"],
      idea: "打ちまちがえても、似た言葉を候補に出せる",
      how: "言葉を 2 文字ずつの組に分け、共通する組の割合 (ダイス係数) で似ている度合いを出す",
      code: R`function grams(s) { var t = " " + String(s).toLowerCase() + " ", g = []; for (var i = 0; i < t.length - 1; i++) g.push(t.slice(i, i + 2)); return g; }
function similar(a, b) { var x = grams(a), y = grams(b), total = x.length + y.length, n = 0; x.forEach(function (g) { var i = y.indexOf(g); if (i >= 0) { n++; y.splice(i, 1); } }); return 2 * n / total; }
function suggest(word, list, max) { return list.map(function (w) { return { w: w, s: similar(word, w) }; }).filter(function (r) { return r.s > 0.3; }).sort(function (a, b) { return b.s - a.s; }).slice(0, max || 3).map(function (r) { return r.w; }); }`,
      check: R`similar("abc", "abc") === 1 && similar("abc", "xyz") === 0 && suggest("aple", ["grape", "apple", "melon"])[0] === "apple" && suggest("zzz", ["apple"]).length === 0` },
    { id: "flow", name: "手順を 1 つずつ進める", keys: ["手順", "段階", "ステップ", "ウィザード", "診断", "アンケート", "質問", "チェックリスト"],
      idea: "長い入力や診断を、1 画面に 1 つずつ、進む・戻るで進められる",
      how: "いま何番目かだけを状態に持ち、進む・戻るは範囲の中に収める。進み具合は (番目 + 1) ÷ 全体",
      code: R`function makeFlow(steps) { var i = 0; return { step: function () { return steps[i]; }, next: function () { if (i < steps.length - 1) i++; return steps[i]; }, back: function () { if (i > 0) i--; return steps[i]; }, progress: function () { return (i + 1) / steps.length; }, last: function () { return i === steps.length - 1; } }; }`,
      check: R`(function () { var f = makeFlow(["a", "b", "c"]); return f.back() === "a" && f.next() === "b" && f.progress() === 2 / 3 && f.next() === "c" && f.next() === "c" && f.last(); })()` },
    { id: "board", name: "マス目の盤", keys: ["盤", "マス", "パズル", "オセロ", "将棋", "五目", "並べ", "ボードゲーム", "迷路"],
      idea: "マス目の盤に石やコマを置いて、並んだ数を数えられる",
      how: "盤を 1 本の配列で持ち、(x, y) を y × 幅 + x に直す。盤の外は undefined にして、並びの数は 1 方向に同じ値が続く間だけ進む",
      code: R`function makeBoard(w, h, fill) { var c = []; for (var i = 0; i < w * h; i++) c.push(fill); return { w: w, h: h, cells: c }; }
function at(b, x, y) { return x < 0 || y < 0 || x >= b.w || y >= b.h ? undefined : b.cells[y * b.w + x]; }
function lineOf(b, x, y, dx, dy) { var v = at(b, x, y), n = 0; if (v == null) return 0; while (at(b, x + n * dx, y + n * dy) === v) n++; return n; }`,
      check: R`(function () { var b = makeBoard(3, 3, null); b.cells[0] = b.cells[4] = b.cells[8] = "o"; return lineOf(b, 0, 0, 1, 1) === 3 && lineOf(b, 0, 0, 1, 0) === 1 && at(b, 3, 0) === undefined && lineOf(b, 1, 0, 1, 0) === 0; })()` },
    { id: "convert", name: "単位の換算", keys: ["換算", "単位", "変換", "インチ", "メートル", "レシピ", "分量"],
      idea: "単位をえらんで、数を換算できる",
      how: "どの単位も、基準の単位の何倍かを表に持つ。換算は「基準に直してから、目的の単位で割る」の 1 つの式で済む",
      code: R`var UNITS = { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, ft: 0.3048 };
function convert(v, from, to) { return v * UNITS[from] / UNITS[to]; }`,
      check: R`convert(1, "km", "m") === 1000 && Math.abs(convert(1, "ft", "inch") - 12) < 1e-9 && convert(25.4, "mm", "inch") - 1 < 1e-9` }
  ];

  // 見本を実行して、検算が成り立つかを確かめる → true / false
  function verify(t) { try { return new Function(t.code + "\nreturn (" + t.check + ");")() === true; } catch (e) { return false; } }
  // 要望の言葉に合う技法を選ぶ (合う言葉の多い順に max 個まで)。どのアプリにも要る基本の技法 (base) を、あとに足す
  // 提出されたレポートから覚えた言葉 (evolve.js が入れる)。{技法の id: [言葉]}
  var LEARNED = {};
  function setLearned(m) { LEARNED = m && typeof m === "object" ? m : {}; }
  function match(text, max) {
    var s = String(text || ""), hit = LIST.map(function (t, i) { var ks = t.keys.concat(LEARNED[t.id] || []).filter(function (k) { return s.indexOf(k) >= 0; }); return { t: t, i: i, n: ks.length, words: ks }; }).filter(function (r) { return r.n > 0; })
      .sort(function (a, b) { return b.n - a.n || a.i - b.i; }).slice(0, max || 5);
    var out = hit.map(function (r) { return { t: r.t, words: r.words }; });
    LIST.forEach(function (t) { if (t.base && !out.some(function (r) { return r.t === t; })) out.push({ t: t, words: [] }); });
    return out.map(function (r) { return { id: r.t.id, name: r.t.name, idea: r.t.idea, how: r.t.how, code: r.t.code, words: r.words, learned: r.words.filter(function (w) { return r.t.keys.indexOf(w) < 0; }), basic: !r.words.length, checked: verify(r.t) }; });
  }
  /* 要望から、会議に出す発言と、成果物に入れる文書を作る
   * → { matches, found (要望の言葉に合った個数), turns: [{role, name, label, text}], block (Claude に渡す候補), md } */
  function discuss(request) {
    var ms = match(request, 5), found = ms.filter(function (m) { return !m.basic; }).length, ok = ms.filter(function (m) { return m.checked; });
    var head = found ? "要望の言葉に合う技法が、技法集に " + found + " 個ありました。" : "要望の言葉に合う技法は、技法集にありませんでした。どのアプリにも要る基本の技法だけを挙げます。";
    var ideas = head + "\n" + ms.map(function (m, i) { return (i + 1) + ". " + m.name + " — " + m.idea + (m.words.length ? " (要望の言葉: " + m.words.join("・") + (m.learned.length ? "。このうち「" + m.learned.join("」「") + "」は、提出されたレポートから覚えた言葉" : "") + ")" : " (基本)"); }).join("\n") +
      "\n(これは、言語モデルの発言ではありません。同梱の技法集 " + LIST.length + " 個から、言葉の一致で選んだものです。)";
    var craft = ms.map(function (m, i) { return (i + 1) + ". " + m.name + "\n仕組み: " + m.how + "\n見本 (" + (m.checked ? "いま実行して、検算に合格" : "検算に合格しなかったので、使わないでください") + "):\n" + m.code; }).join("\n\n");
    var block = ok.map(function (m) { return "● " + m.name + " — " + m.how + "\n" + m.code; }).join("\n\n");
    var md = "# ソースコードの技法 (同梱の技法集から)\n\n要望: " + String(request || "").trim() + "\n\n" + head + " 見本は、会議のときにその場で実行して、付いている検算が成り立つことを確かめたものです。" +
      "同梱のエンジンは言語モデルではないので、要望を読んで新しい技法を考え出したのではなく、技法集 " + LIST.length + " 個から、要望の言葉に合うものを選んでいます。\n\n" +
      ms.map(function (m) { return "## " + m.name + (m.basic ? " (基本)" : "") + "\n\n- 出来ること: " + m.idea + "\n- 仕組み: " + m.how + (m.words.length ? "\n- 選んだ理由: 要望に「" + m.words.join("」「") + "」がある" + (m.learned.length ? " (このうち「" + m.learned.join("」「") + "」は、提出されたレポートから覚えた言葉。自己進化の記録は council/evolution.md)" : "") : "\n- 選んだ理由: どのアプリにも要る") + "\n- 検算: " + (m.checked ? "合格" : "不合格") + "\n\n```js\n" + m.code + "\n```"; }).join("\n\n") + "\n";
    return { matches: ms, found: found, block: block, md: md,
      turns: [{ role: "kikaku", name: "企画 (技法集)", label: "可能性のアイデア", text: ideas }, { role: "engineer", name: "エンジニア (技法集)", label: "ソースコードのテクニック", text: craft }] };
  }

  var api = { LIST: LIST, setLearned: setLearned, match: match, verify: verify, discuss: discuss };
  global.BadaMostikTechniques = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
