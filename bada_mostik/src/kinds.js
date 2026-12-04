/*
 * kinds.js — BadaMostik が作れるアプリの「型」の一覧と、型ごとの検算の仕様
 *
 *   keys     議題にこの言葉があれば、その型を選ぶ (BadaClaude が maker.bada で点を付ける。1 語につき 2 点)
 *   domains  会議が決めた分野がこれなら 1 点 (議題に手がかりが無いとき、分野から選ぶ)
 *   cases    数値の検算: アプリの LOGIC[fn](args) の値を、式 expr の値と比べる。
 *            式は BadaGPT が厳密な有理数で、BadaClaude が Bada で計算し、未知事前エンジンが「式 = 値」を証明する
 *   laws     アプリが使う閉じた式: LOGIC[closed](n) と、足し上げ LOGIC[loop](n) を比べ (n = 0〜40)、
 *            BadaClaude が Bada で足し上げ、未知事前エンジンが claim をすべての n について証明する
 *   behaviors 数値でない動作の確認: LOGIC[fn](args) が expect と同じか
 *   oracles  エンジンとの照合: LOGIC[fn](args) の値を check(値, {E: BadaGPT のエンジン, U: 未知事前エンジン}) に渡す。
 *            エンジンが自分で計算し直した値と合えば true (リーマン予想解析の零点など、分数で書けない値に使う)
 *
 * 型の本体 (画面と計算) は kinds/<id>.js にある。
 */
(function (global) {
  "use strict";
  var TRI = { claim: "sum(k=1..n, k) = n(n+1)/2", term: "k" }, PAIR = { claim: "sum(k=1..n, k-1) = n(n-1)/2", term: "k - 1" };
  var COS5 = []; for (var ci = 0; ci < 64; ci++) COS5.push(Math.round(1000 * Math.cos(2 * Math.PI * 5 * ci / 64)));
  // 1, 2, 3, 4, 0, 0, 0, 0 の離散フーリエ変換を、定義どおりの足し算で求めたもの (アプリの FFT と比べる)
  var DFT_IN = [1, 2, 3, 4, 0, 0, 0, 0], DFT_OUT = [[], []];
  for (var dk = 0; dk < 8; dk++) { var dr = 0, di = 0; for (var dn = 0; dn < 8; dn++) { dr += DFT_IN[dn] * Math.cos(2 * Math.PI * dk * dn / 8); di -= DFT_IN[dn] * Math.sin(2 * Math.PI * dk * dn / 8); } DFT_OUT[0].push(Math.round(dr * 1e6) / 1e6 + 0); DFT_OUT[1].push(Math.round(di * 1e6) / 1e6 + 0); }
  var LIST = [
    { id: "speech", name: "音声認識", keys: ["音声認識", "音声入力", "音声", "声で", "声を", "聞き取", "書き起こし", "文字起こし", "ボイス", "話した", "話す", "しゃべ", "喋", "発話", "ディクテーション", "口述", "録音"], domains: [],
      does: "自分の声で登録した言葉を、マイクの音から聞き分けて並べる (音は端末の中だけで処理する)。ブラウザーに音声認識の機能があれば、文章の書き取りも借りられる",
      lacks: "登録していない言葉や文章の認識 (ブラウザーの機能を借りる場合を除く)、登録した人と違う声への対応、騒がしい場所での聞き分け",
      cases: [{ title: "8256 個の音 (約 1 秒) を 256 個ずつ、80 個ずらして区切った区間の数", fn: "frames", args: [8256], expr: "(8256 - 256) / 80 + 1" },
              { title: "時間の伸び縮みを許した距離 (0, 2, 3 と 0, 1, 3, 3)", fn: "dtwRaw", args: [[[0], [2], [3]], [[0], [1], [3], [3]]], expr: "2*0 + 2*1 + 2*0 + 0" },
              { title: "1 区間どうしの距離は、ななめに進むので 2 倍 (3 と 1)", fn: "dtwRaw", args: [[[3]], [[1]]], expr: "2 * (3 - 1)" }],
      laws: [],
      behaviors: [{ title: "FFT の値が、定義どおりに足した離散フーリエ変換と同じ (1, 2, 3, 4, 0, 0, 0, 0)", fn: "fftRounded", args: [DFT_IN], expect: DFT_OUT },
                  { title: "スペクトル (FFT): 64 個の中に 5 回振動する波の山は 5 番目", fn: "peakBin", args: [COS5], expect: 5 },
                  { title: "同じ列どうしの距離は 0", fn: "dtw", args: [[[100, 0], [0, 100], [50, 50]], [[100, 0], [0, 100], [50, 50]]], expect: 0 },
                  { title: "合成した 3 つの言葉を登録し、高さと速さを変えた 5 つの音を、切り出しから聞き分ける", fn: "selfTest", args: [], expect: ["a", "b", "c", "b", "a"] }] },
    { id: "riemann", name: "リーマン予想解析", keys: ["リーマン", "ゼータ", "零点", "ζ", "Riemann", "riemann", "RH", "臨界線", "素数"], domains: [],
      does: "ζ 関数の臨界線上の零点を高さ 10000 まで求めて、個数を理論の主要項と比べる。偏角の原理で、臨界線の外に零点が無いことを確かめる (高さ 500 まで)。Z(t) のグラフ、零点の間隔、2 つの計算法の比較",
      lacks: "リーマン予想の証明や反証 (確かめるのは、有限の範囲の数値計算)、丸めの誤差の厳密な評価、高さ 10000 より上",
      cases: [{ title: "ベルヌーイ数 B2 (ζ の計算に使う)", fn: "bern", args: [1], expr: "-(1 - 3/2) / 3" },
              { title: "ベルヌーイ数 B4", fn: "bern", args: [2], expr: "-(1 - 5/2 + 10/6) / 5" },
              { title: "ベルヌーイ数 B6", fn: "bern", args: [3], expr: "-(1 - 7/2 + 21/6 - 35/30) / 7" }],
      laws: [],
      behaviors: [{ title: "高さ 50 までの零点 10 個 (知られている値と小数 5 桁まで同じ)", fn: "zerosRounded", args: [0, 50, 5], expect: [14.13473, 21.02204, 25.01086, 30.42488, 32.93506, 37.58618, 40.91872, 43.32707, 48.00515, 49.77383] },
                  { title: "高さ 100 までの零点は 29 個", fn: "count", args: [0, 100], expect: 29 },
                  { title: "偏角の原理: 1 < t < 60 の帯の中の零点は 13 個 (臨界線の上の数と同じ)", fn: "stripCount", args: [1, 60], expect: [13, 0] },
                  { title: "ζ(2) = π²/6 = 1.644934067", fn: "zetaRounded", args: [2, 0, 9], expect: [1.644934067, 0] },
                  { title: "ζ(−1) = −1/12", fn: "zetaRounded", args: [-1, 0, 9], expect: [-0.083333333, 0] }],
      oracles: [{ title: "BadaGPT と照合: 高さ 100 までの零点 29 個が 10^-6 以内で合い、BadaGPT の偏角の原理の個数とも同じ", fn: "zeros", args: [0, 100],
                  check: function (v, env) { var rh = env.E.verifyRH(100, 40); return rh.status === "verified" && rh.zeros_in_strip_argument_principle === v.length && rh.first_zeros.length === v.length && v.every(function (z, i) { return Math.abs(z - rh.first_zeros[i]) < 1e-6; }); } },
                { title: "BadaGPT と照合: リーマン・ジーゲルの式の Z(1000) が、BadaGPT の Z(1000) と 10^-6 以内で合う", fn: "zRS", args: [1000], check: function (v, env) { return Math.abs(v - env.E.hardyZ(1000)) < 1e-6; } },
                { title: "未知事前エンジンと照合: 高さ 100 までの零点を、エンジンが独立に計算し直して認める", fn: "zeros", args: [0, 100], check: function (v, env) { return env.U.decide({ kind: "zeros", a: 0, b: 100, zeros: v }).status === "proved"; } },
                { title: "未知事前エンジンは、零点を 1 つ 0.001 ずらすと認めない", fn: "zeros", args: [0, 100], check: function (v, env) { var w = v.slice(); w[3] += 0.001; return env.U.decide({ kind: "zeros", a: 0, b: 100, zeros: w }).status === "disproved"; } }] },
    { id: "mostik", name: "思念波交信", keys: ["思念波", "思念", "mostik", "Mostik", "MOSTIK", "モスティック", "モスチク", "мостик", "テレパシー", "交信", "テキストを介さ", "テキストを使わ", "テキストなし", "文字を介さ", "文字を使わ", "文字を送ら", "文章を送ら", "コンピューター同士", "コンピュータ同士", "コンピューターどうし", "コンピュータどうし", "端末どうし", "端末同士", "音で通信", "音で送", "音響通信", "波で送", "波でやり取り"], domains: [],
      does: "文章を送らずに、コンピューターどうしで意味をやり取りする。48 個の意味と数を選ぶと、意味ごとに決まった周波数の音の波にしてスピーカーから送り、ほかの端末がマイクで受けて、自分の中で言葉に戻す (通信網は使わない)",
      lacks: "一覧に無い自由な文章を送ること、離れた場所どうしの交信 (音の届く範囲だけ)、騒がしい場所での受信、考えや脳波の読み取り",
      cases: [{ title: "意味の 10 番の周波数 (Hz): 512 個の区間で 32 + 3×10 回振動する波を、毎秒 8000 個で出す", fn: "hz", args: [10], expr: "(32 + 3 * 10) * 8000 / 512" },
              { title: "確かめの数 (意味 3, 20 の並び): 位置の重みを付けた和", fn: "check", args: [[3, 20]], expr: "1 * 3 + 2 * 20" },
              { title: "意味 4 個の波の長さ (音の個数): 始まり・確かめ・終わりを足した 7 つの音と、前後の無音", fn: "samples", args: [4], expr: "(4 + 3) * (1280 + 320) + 1600" }],
      laws: [],
      behaviors: [{ title: "意味の並び → 周波数の並び: 始まり (62)・意味・確かめの数・終わり (63)。同じ意味が続くところは「同上」(58) に替える", fn: "frame", args: [[3, 3, 3, 20]], expect: [62, 3, 58, 3, 20, 40, 63] },
                  { title: "周波数の並びを意味の並びに戻す", fn: "unframe", args: [[3, 58, 3, 20, 40]], expect: [3, 3, 3, 20] },
                  { title: "確かめの数が合わない並びは、受け取らない", fn: "unframe", args: [[3, 58, 3, 20, 41]], expect: null },
                  { title: "「賛成 納品 13 週」を音の波にし、雑音を足して小分けに受ける → 同じ意味の並びが届く", fn: "relay", args: [[2, 28, 49, 51, 43], 0.05], expect: [2, 28, 49, 51, 43] },
                  { title: "途中の音を別の周波数に書き換えた波は、受け取らない", fn: "relay", args: [[2, 28, 49], 0.02, 40], expect: [-1] },
                  { title: "受けた側が、意味の並びから言葉を作る (数字の並びは 1 つの数)", fn: "text", args: [[2, 28, 49, 51, 43]], expect: "賛成 納品 13 週" }] },
    { id: "booking", name: "予約", keys: ["予約", "スケジュール", "カレンダー", "シフト", "来店", "受付", "日程調整", "アポ"], domains: ["予約・日程"],
      does: "日時の重なる予約を受け付けず、その日の空き枠を表示する", lacks: "ほかの端末との共有、リマインド通知、決済",
      cases: [{ title: "9:00〜18:00 を 30 分で区切った枠の数", fn: "slotCount", args: [540, 1080, 30], expr: "(18*60 - 9*60) / 30" }],
      laws: [{ title: "n 件の予約を総当たりで確かめる組の数", claim: PAIR.claim, term: PAIR.term, closed: "pairCount", loop: "pairLoop" }],
      behaviors: [{ title: "10:00 から 60 分と 10:30 から 30 分は重なる", fn: "overlaps", args: [{ date: "2027-01-04", start: 600, len: 60 }, { date: "2027-01-04", start: 630, len: 30 }], expect: true },
                  { title: "10:00 から 60 分と 11:00 から 30 分は重ならない", fn: "overlaps", args: [{ date: "2027-01-04", start: 600, len: 60 }, { date: "2027-01-04", start: 660, len: 30 }], expect: false },
                  { title: "順番を入れ替えても同じ (11:00 から 30 分と 10:00 から 60 分は重ならない)", fn: "overlaps", args: [{ date: "2027-01-04", start: 660, len: 30 }, { date: "2027-01-04", start: 600, len: 60 }], expect: false },
                  { title: "日付が違えば重ならない", fn: "overlaps", args: [{ date: "2027-01-04", start: 600, len: 60 }, { date: "2027-01-05", start: 600, len: 60 }], expect: false }] },
    { id: "shop", name: "販売", keys: ["ショップ", "通販", "販売", "注文", "カート", "店舗", "レジ", "売上", "お店", "商品"], domains: ["販売・注文"],
      does: "商品を登録し、カートの税込みの合計を出し、注文で在庫を引いて履歴に残す", lacks: "決済、会員登録、ほかの端末からの注文",
      cases: [{ title: "120 円 × 3 と 250 円 × 2 の税込み (10%)", fn: "totalRatio", args: [[{ price: 120, qty: 3 }, { price: 250, qty: 2 }], 10], expr: "(120*3 + 250*2) * (100 + 10) / 100" },
              { title: "99 円 × 1 の税込み (8%)。切り捨て前の値", fn: "totalRatio", args: [[{ price: 99, qty: 1 }], 8], expr: "99 * (100 + 8) / 100" }],
      laws: [],
      behaviors: [{ title: "99 円の税 8% は 7 円 (1 円未満は切り捨て)、合計 106 円", fn: "total", args: [[{ price: 99, qty: 1 }], 8], expect: { subtotal: 99, tax: 7, total: 106 } },
                  { title: "在庫 2 に対して 3 は注文できない", fn: "canOrder", args: [2, 3], expect: false }] },
    { id: "learn", name: "学習", keys: ["学習", "勉強", "クイズ", "単語", "暗記", "教材", "英語", "講座", "復習", "問題集", "テスト対策", "フラッシュカード"], domains: ["学習"],
      does: "カードを出題して採点し、正解するほど間隔をあけて復習に出す", lacks: "教材の配信、ランキング、リマインド通知",
      cases: [{ title: "8 問中 6 問正解の正答率 (%)", fn: "percentRatio", args: [6, 8], expr: "6 * 100 / 8" }],
      laws: [{ title: "復習の間隔 1, 3, 5 … 日を n 回たどった日数", claim: "sum(k=1..n, 2k-1) = n^2", term: "2*k - 1", closed: "daysToMaster", loop: "daysLoop" }],
      behaviors: [{ title: "箱 3 のカードは 5 日後", fn: "interval", args: [3], expect: 5 }, { title: "間違えると箱 1 に戻る", fn: "next", args: [4, false], expect: 1 }] },
    { id: "health", name: "健康の記録", keys: ["健康", "体重", "運動", "歩数", "睡眠", "体調", "血圧", "食事", "ヘルス"], domains: ["健康記録"],
      does: "日々の数値を記録して、グラフと平均・最小・最大を出す", lacks: "端末のセンサーとの連携、家族との共有、診断",
      cases: [{ title: "62, 64, 63, 61 の平均", fn: "meanRatio", args: [[62, 64, 63, 61]], expr: "(62 + 64 + 63 + 61) / 4" }],
      laws: [{ title: "毎日 1 ずつ増やしたときの n 日間の累計", claim: TRI.claim, term: TRI.term, closed: "rampTotal", loop: "rampLoop" }],
      behaviors: [{ title: "最大", fn: "max", args: [[62, 64, 63, 61]], expect: 64 }] },
    { id: "ledger", name: "家計簿", keys: ["家計簿", "会計", "お金", "収支", "支出", "貯金", "経費", "予算", "こづかい", "小遣い", "出費", "節約"], domains: [],
      does: "収入と支出を記録して、月ごとの残高と分類ごとの支出、積立の見通しを出す", lacks: "銀行やカードとの連携、複数人での共有",
      cases: [{ title: "収入 250000 円から 80000・12500・3980 円を引いた残高", fn: "balance", args: [[250000, -80000, -12500, -3980]], expr: "250000 - 80000 - 12500 - 3980" }],
      laws: [{ title: "最初 10000 円、毎月 500 円ずつ増やす積立の n か月の合計", claim: "sum(k=1..n, 500k + 9500) = 250n^2 + 9750n", term: "500*k + 9500", closed: "savingsStd", loop: "savingsStdLoop" }],
      behaviors: [{ title: "分類ごとの支出を多い順に並べる", fn: "byCategory", args: [[{ cat: "食費", amount: -3000 }, { cat: "給料", amount: 200000 }, { cat: "家賃", amount: -70000 }, { cat: "食費", amount: -1200 }]], expect: [["家賃", 70000], ["食費", 4200]] }] },
    { id: "todo", name: "タスク", keys: ["タスク", "ToDo", "TODO", "todo", "Todo", "やること", "進捗", "かんばん", "カンバン", "プロジェクト", "作業管理"], domains: [],
      does: "タスクを やること・作業中・完了 の 3 列で動かし、進み具合を出す", lacks: "担当者の割り当て、ほかの端末との共有、通知",
      cases: [{ title: "やること 1・作業中 1・完了 3 の進み具合", fn: "progressRatio", args: [1, 1, 3], expr: "(2*3 + 1) / (2 * (1 + 1 + 3))" }],
      laws: [],
      behaviors: [{ title: "完了より先には進まない", fn: "move", args: [2, 1], expect: 2 }, { title: "列ごとの件数", fn: "counts", args: [[{ col: 0 }, { col: 2 }, { col: 2 }]], expect: [1, 0, 2] }] },
    { id: "habit", name: "習慣", keys: ["習慣", "トラッカー", "日課", "継続", "毎日"], domains: [],
      does: "毎日のチェックを記録して、連続日数とポイントを出す", lacks: "リマインド通知、ほかの人との共有",
      cases: [{ title: "7 日続けたときのポイント", fn: "points", args: [7], expr: "7 * (7 + 1) / 2" }],
      laws: [{ title: "連続 k 日目に k ポイントのとき、n 日の合計", claim: TRI.claim, term: TRI.term, closed: "points", loop: "pointsLoop" }],
      behaviors: [{ title: "今日まで 4 日連続", fn: "streak", args: [[100, 97, 98, 99], 100], expect: 4 }, { title: "今日がまだでも、昨日までの連続を数える", fn: "streak", args: [[98, 99], 100], expect: 2 },
                  { title: "日付と通し番号の行き来", fn: "ymd", args: [20822], expect: "2027-01-04" }] },
    { id: "game", name: "ゲーム", keys: ["ゲーム", "パズル", "遊", "スコア"], domains: ["ゲーム"],
      does: "「合計あて」で遊べる: マスの数を選んで、目標の合計をちょうど作る", lacks: "ステージの追加、ランキング、対戦、効果音",
      cases: [{ title: "毎回 3 マスで 4 回続けて解いたときの得点", fn: "runScore", args: [3, 4], expr: "10*3*4 + 4*(4 + 1)/2" }],
      laws: [{ title: "連続 n 回目までの連続ボーナスの合計", claim: TRI.claim, term: TRI.term, closed: "bonus", loop: "bonusLoop" }],
      behaviors: [{ title: "選んだマスの合計", fn: "sumOf", args: [[5, 1, 9, 3], [0, 2]], expect: 14 }, { title: "1 回の得点: 3 マス・連続 4 回目", fn: "roundScore", args: [3, 4], expect: 34 }] },
    { id: "board", name: "掲示板", keys: ["チャット", "メッセージ", "掲示板", "会話", "コミュニティ", "SNS", "sns"], domains: ["メッセージング"],
      does: "部屋ごとに書き込みを残して、検索する (この端末の中だけ)", lacks: "ほかの端末への送信、通知、ファイルの共有",
      cases: [{ title: "6 人のあいだの 1 対 1 の組の数", fn: "pairs", args: [6], expr: "6 * (6 - 1) / 2" }],
      laws: [{ title: "n 人のあいだの 1 対 1 の組の数", claim: PAIR.claim, term: PAIR.term, closed: "pairs", loop: "pairsLoop" }],
      behaviors: [{ title: "書いた人を重複なく数える", fn: "members", args: [[{ who: "A", text: "x" }, { who: "B", text: "y" }, { who: "A", text: "z" }]], expect: ["A", "B"] }] },
    { id: "calc", name: "電卓", keys: ["電卓", "計算機", "計算", "分数", "換算", "四則"], domains: [],
      does: "分数のまま正確に計算する (小数に丸めない)", lacks: "関数、変数、単位の換算",
      cases: [{ title: "1/3 + 1/6", fn: "calc", args: ["1/3 + 1/6"], expr: "1/3 + 1/6" }, { title: "(2/3) * (9/4) - 5/6", fn: "calc", args: ["(2/3) * (9/4) - 5/6"], expr: "(2/3) * (9/4) - 5/6" },
              { title: "7 / (1/2 + 1/3)", fn: "calc", args: ["7 / (1/2 + 1/3)"], expr: "7 / (1/2 + 1/3)" }, { title: "3 - 10/4", fn: "calc", args: ["3 - 10/4"], expr: "3 - 10/4" }],
      laws: [],
      behaviors: [{ title: "答えを約分して表示する", fn: "show", args: [[-5, 2]], expect: "-5/2" }] },
    { id: "notes", name: "メモ", keys: ["メモ", "ノート", "日記", "備忘", "覚え書き", "ジャーナル"], domains: [],
      does: "メモを書いて、# のタグと検索で探す", lacks: "ほかの端末との同期、画像の添付",
      cases: [], laws: [],
      behaviors: [{ title: "# のタグを重複なく取り出す", fn: "tags", args: ["買い物 #家 と #仕事 と #家"], expect: ["#家", "#仕事"] },
                  { title: "タグで絞り込む", fn: "search", args: [[{ title: "a", body: "#家" }, { title: "b", body: "#仕事" }], "", "#家"], expect: [{ title: "a", body: "#家" }] }] },
    { id: "table", name: "台帳", keys: ["在庫", "顧客", "台帳", "名簿", "日報", "勤怠", "備品"], domains: ["業務管理"],
      does: "行を登録して絞り込み、数量と金額を集計し、CSV で書き出し・読み込みをする", lacks: "権限と承認の流れ、複数人での同時編集、通知",
      cases: [{ title: "数量 × 単価の合計 (12 × 300、40 × 25、7 × 1200)", fn: "totalAmount", args: [[{ qty: 12, unit: 300 }, { qty: 40, unit: 25 }, { qty: 7, unit: 1200 }]], expr: "12*300 + 40*25 + 7*1200" }],
      laws: [],
      behaviors: [{ title: "カンマや引用符のある値を CSV にして、元に戻せる", fn: "parseCsv", args: ["名前,区分,数量,単価\n\"ねじ, M3\",\"部品 \"\"A\"\"\",12,300"], expect: [{ name: "ねじ, M3", group: "部品 \"A\"", qty: 12, unit: 300 }] },
                  { title: "CSV の 1 行", fn: "toCsv", args: [[{ name: "ねじ, M3", group: "部品", qty: 12, unit: 300 }]], expect: "名前,区分,数量,単価\n\"ねじ, M3\",部品,12,300" }] },
    { id: "library", name: "資料", keys: ["資料集", "文献検索", "参考文献", "資料を探", "論文を読"], domains: [],
      does: "参考文献から取り出した文章を言葉で探し、言葉の回数を数え、しおりを付け、文献にあった式に数を入れて計算する。自分の資料も足せる",
      lacks: "文章の意味の理解や要約、図や画像の表示、分数や積分を含む式の計算",
      cases: [{ title: "言葉の回数 (2 つの段落に 1 回と 2 回)", fn: "count", args: [["量子の扉", "量子と量子"], "量子"], expr: "1 + 2" },
              { title: "式に数を入れる (a × b ÷ 2 に a = 6、b = 5)", fn: "value", args: ["a × b ÷ 2", { a: 6, b: 5 }], expr: "6*5/2" },
              { title: "べき乗 (2 × r^2 + 1 に r = 3)", fn: "value", args: ["2*r^2+1", { r: 3 }], expr: "2*3*3 + 1" }],
      laws: [],
      behaviors: [{ title: "空白で区切った言葉のすべてを含む段落を探す", fn: "find", args: [["赤い花が咲く", "青い鳥", "赤い鳥が飛ぶ"], "赤い 鳥"], expect: [2] },
                  { title: "よく出てくる言葉を、回数の多い順に並べる", fn: "terms", args: ["データ処理 データ処理 speech model speech データ", 2], expect: [["データ", 3], ["speech", 2]] },
                  { title: "文章を段落に分ける", fn: "split", args: ["一行目\n\n二行目  です"], expect: ["一行目", "二行目 です"] },
                  { title: "式の変数を取り出す (関数と pi を除く)", fn: "vars", args: ["m*c^2 + sqrt(x) - pi"], expect: ["m", "c", "x"] },
                  { title: "計算できる式の右辺を取り出す。等号が 2 つある式は扱わない", fn: "rhs", args: ["S = 3.14 × r^2"], expect: "3.14 × r^2" }] },
    { id: "records", name: "記録", keys: [], domains: ["一般"],
      does: "データの種類ごとに記録を追加・検索し、済みの印を付ける", lacks: "企画に書かれた機能そのもの (通知やアカウントなど)",
      cases: [], laws: [],
      behaviors: [{ title: "名前・メモ・機能で検索する", fn: "filter", args: [[{ title: "田中", memo: "", feature: "通知" }, { title: "佐藤", memo: "午後", feature: "設定" }], "午後"], expect: [{ title: "佐藤", memo: "午後", feature: "設定" }] }] }
  ];
  // 組み立てたアプリ (kinds/custom.js) の検算の仕様を、読み取った項目と機能から作る
  function customSpec(spec, name) {
    var F = (spec && spec.fields) || [], feats = (spec && spec.features) || [], wids = (spec && spec.widgets) || [], of = function (t) { return F.filter(function (f) { return f.type === t; }); };
    var nums = F.filter(function (f) { return f.type === "number" || f.type === "money"; }), text = of("text")[0] || F[0], group = of("choice")[0] || text, cases = [], behaviors = [], row = function (pairs) { var r = {}; pairs.forEach(function (p) { if (p[0]) r[p[0].name] = p[1]; }); return r; };
    if (nums.length) {
      cases.push({ title: "「" + nums[0].name + "」の合計 (12、7、30、5)", fn: "sum", args: [[12, 7, 30, 5]], expr: "12 + 7 + 30 + 5" });
      cases.push({ title: "「" + nums[0].name + "」の平均 (12、7、30、5)", fn: "meanRatio", args: [[12, 7, 30, 5]], expr: "(12 + 7 + 30 + 5) / 4" });
      behaviors.push({ title: "最小", fn: "min", args: [[12, 7, 30, 5]], expect: 5 }, { title: "最大", fn: "max", args: [[12, 7, 30, 5]], expect: 30 });
      if (feats.indexOf("rank") >= 0) { var a = row([[text, "あ"], [nums[0], 300]]), b = row([[text, "い"], [nums[0], 1200]]), c = row([[text, "う"], [nums[0], 700]]); behaviors.push({ title: "「" + nums[0].name + "」の大きい順に並べる", fn: "sortDesc", args: [[a, b, c], nums[0].name], expect: [b, c, a] }); }
    }
    if (of("check").length) cases.push({ title: "済みの割合 (4 件のうち 3 件、百分率)", fn: "percentRatio", args: [3, 4], expr: "3*100/4" });
    if (of("date").length) {
      var d = of("date")[0];
      behaviors.push({ title: "日付を通し番号にする (2026-03-01)", fn: "dayNum", args: ["2026-03-01"], expect: 20513 }, { title: "月を取り出す", fn: "monthOf", args: ["2026-03-01"], expect: "2026-03" });
      cases.push({ title: "残りの日数 (1 月 1 日から 3 月 1 日まで)", fn: "daysUntil", args: [20454, 20513], expr: "20513 - 20454" });
      if (feats.indexOf("countdown") >= 0) { var e1 = row([[text, "あ"], [d, "2026-05-01"]]), e2 = row([[text, "い"], [d, "2026-03-01"]]); behaviors.push({ title: "「" + d.name + "」の早い順に並べる", fn: "sortAsc", args: [[e1, e2], d.name], expect: [e2, e1] }); }
    }
    if (F.length) {
      var r1 = row([[text, "田中"], [nums[0], 3]]), r2 = row([[text, "佐藤"], [nums[0], 5]]);
      behaviors.push({ title: "記録を検索する", fn: "filter", args: [[r1, r2], "佐藤"], expect: [r2] });
      if (group) { var g1 = row([[group, "A"], [nums[0], 3]]), g2 = row([[group, "B"], [nums[0], 5]]), g3 = row([[group, "A"], [nums[0], 4]]); behaviors.push({ title: "「" + group.name + "」ごとにまとめる (件数と合計)", fn: "groupBy", args: [[g1, g2, g3], group.name, nums[0] && nums[0] !== group ? nums[0].name : null], expect: [["A", 2, nums[0] && nums[0] !== group ? 7 : 0], ["B", 1, nums[0] && nums[0] !== group ? 5 : 0]] }); }
    }
    if (wids.indexOf("timer") >= 0) { cases.push({ title: "タイマー: 25 分 30 秒を秒にする", fn: "seconds", args: [25, 30], expr: "25*60 + 30" }); behaviors.push({ title: "秒を「分:秒」にする", fn: "clock", args: [1530], expect: "25:30" }, { title: "1 桁の秒は 0 を付ける", fn: "clock", args: [65], expect: "1:05" }); }
    if (wids.indexOf("random") >= 0) behaviors.push({ title: "抽選: 種 0・5 件 → 1 番", fn: "pick", args: [0, 5], expect: 1 }, { title: "抽選: 種 123456・7 件", fn: "pick", args: [123456, 7], expect: PICK_123456_7 });
    return { id: "custom", name: name || "組み立て", keys: [], domains: [], does: "", lacks: "", cases: cases, laws: [], behaviors: behaviors };
  }
  // (123456 + 1) × 48271 を 2147483647 で割った余りを、さらに 7 で割った余り。任意の桁の整数で計算する
  var PICK_123456_7 = Number(BigInt(123457) * BigInt(48271) % BigInt(2147483647) % BigInt(7));
  var api = { LIST: LIST, customSpec: customSpec, byId: function (id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; } };
  global.BadaMostikKinds = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
