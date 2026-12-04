/* ============================================================================
 * kikaku.js — 企画 → 製品。BadaGPT と BadaClaude が共通で使う中核。
 *
 *   企画文 ─ kkParse ─→ 企画 (plan) ─ kkPlanMd ─→ plan.md  (vim で直せる)
 *   plan.md ─ kkReadPlan ─→ 企画 ─ kkMake ─→ ファイル一式:
 *       www/index.html                 アプリ本体 (一枚の HTML、オフライン)
 *       cordova/config.xml             Android APK (Cordova)
 *       electron/package.json, main.js Windows EXE / Ubuntu AppImage・deb (Electron)
 *       .github/workflows/build.yml    上の三つを GitHub Actions で実際に作る
 *       paper.md / paper.tex / paper.html   論文
 *       README.md
 *   kkZip で一つの zip にまとめられる。
 *
 * ここで作るのは「ビルド一式」まで。APK や EXE の実体はコンパイルが要るので、
 * 一式を GitHub に置いて Actions で (または手元の Node.js で) 作る。
 * 論文に書く数値は、その場でアプリの中核を実際に動かして測ったものだけ。
 * DOM に触らない (Node でも動く)。
 * ==========================================================================*/

/* ── 小道具 ── */
function kkHash(s){ var h = 2166136261; for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function kkSlug(name){
  var a = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return (a && /^[a-z]/.test(a) ? a : "app-" + kkHash(String(name)).toString(36)).slice(0, 32);
}
function kkEsc(s){ return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function kkJs(v){ return JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, function(c){ return c.charCodeAt(0) === 0x2028 ? "\\u2028" : "\\u2029"; }); }
var KK_TYPES = { string: "文字", text: "長い文章", number: "数", date: "日付", bool: "はい/いいえ" };
var KK_PRESETS = [
  { re: /todo|やること|タスク|課題/i, name: "やることリスト", slug: "todo", fields: "やること:string, 期限:date, 済み:bool" },
  { re: /家計|支出|出費|お金|会計/, name: "家計簿", slug: "kakeibo", fields: "日付:date, 品目:string, 金額:number, メモ:text" },
  { re: /読書|蔵書|書籍|本棚|本の(?:記録|管理|感想)|読んだ本/, name: "読書記録", slug: "dokusho", fields: "題名:string, 著者:string, 評価:number, 読了:bool, 感想:text" },
  { re: /実験|観測|測定|計測/, name: "実験ノート", slug: "jikken", fields: "日付:date, 条件:string, 測定値:number, 所見:text" },
  { re: /顧客|名簿|連絡先|住所録|会員/, name: "名簿", slug: "meibo", fields: "名前:string, 連絡先:string, メモ:text" },
  { re: /在庫|備品|部品/, name: "在庫表", slug: "zaiko", fields: "品名:string, 数量:number, 置き場所:string" },
  { re: /体重|健康|血圧|体温/, name: "体の記録", slug: "karada", fields: "日付:date, 体重:number, メモ:text" },
  { re: /運動|筋トレ|トレーニング|ランニング/, name: "運動の記録", slug: "undo", fields: "日付:date, 種目:string, 回数:number" },
  { re: /勉強|学習|自習/, name: "学習の記録", slug: "gakushu", fields: "日付:date, 科目:string, 時間:number, メモ:text" },
  { re: /予定|スケジュール/, name: "予定表", slug: "yotei", fields: "日付:date, 予定:string, 済み:bool" },
  { re: /食事|献立|カロリー/, name: "食事の記録", slug: "shokuji", fields: "日付:date, 食事:string, カロリー:number" },
  { re: /売上|売り上げ|販売/, name: "売上表", slug: "uriage", fields: "日付:date, 品目:string, 金額:number" },
  { re: /日記|日誌|記録/, name: "記録帳", slug: "kiroku", fields: "日付:date, 題:string, 本文:text" }
];
var KK_BRIDGE_PROGRAM = "# 橋を架け、考えかけの思考を文字なしで渡す\nmachine A qubits 3 seed 11\nmachine B qubits 3 seed 22\nbridge A -> B layers 6\ncalibrate 24 thought\ntrain 300\nfrozen\nfidelity 200\nsecret A 101\nsend A -> B via bridge\nB: head\nB: measure\ntask bv 300\n";

function kkFields(spec){
  var out = [], seen = {};
  String(spec || "").split(/[,、\n]/).forEach(function(raw){
    var s = raw.trim(); if (!s) return;
    var m = s.match(/^(.+?)\s*[:：]\s*([A-Za-z]+)$/), label = (m ? m[1] : s).trim(), type = m ? m[2].toLowerCase() : "string";
    if (type === "int" || type === "integer" || type === "float") type = "number";
    if (type === "boolean") type = "bool";
    if (!KK_TYPES[type]) type = "string";
    if (!label || seen[label]) return; seen[label] = 1;
    out.push({ key: "f" + (out.length + 1), label: label.slice(0, 24), type: type });
  });
  return out.slice(0, 12);
}
function kkFieldSpec(fields){ return fields.map(function(f){ return f.label + ":" + f.type; }).join(", "); }

/* ── 企画文 → 企画 ───────────────────────────────────────────
 * 返す plan.notes に「読み取ったこと」と「こちらで置いた前提」を残す。 */
function kkParse(text, opt){
  var t = String(text || "").trim(), notes = { read: [], assumed: [], unbuilt: [] }, plan = { version: "1.0.0", author: "", users: "", source: t };
  if (!t) throw new Error("企画文が空です");
  var q = t.match(/[「『]([^」』]{1,30})[」』]/), nm = t.match(/(?:名前|名称|アプリ名)\s*[:：は]\s*([^\s、。,]{1,30})/), preset = null;
  for (var i = 0; i < KK_PRESETS.length && !preset; i++) if (KK_PRESETS[i].re.test(t)) preset = KK_PRESETS[i];
  var got = kmFromRequest(t + (opt && opt.add || ""), preset, notes, t), types;
  if (opt && opt.meet) opt.meet(got, notes);
  types = got.map(function(x){ return x.part.type; });
  if (!got.length){
    got = [{ screen: "記録", part: { type: "record", title: "", arg: "題:string, 本文:text", sub: [] } }]; types = ["record"];
    notes.assumed.push("要望から作れる部品を読み取れなかったので、題・本文 を付ける記録帳にした。ほしい画面は plan.md に「## 画面: 題」と「- 部品: …」で書ける (部品の一覧は make --parts)");
  }
  plan.kind = types.length === 1 && types[0] === "record" ? "record" : types.length === 1 && types[0] === "bridge" ? "bridge" : "compose";
  var first = got[0].part, hasRec = types.indexOf("record") >= 0;
  notes.read.unshift(plan.kind === "bridge" ? "機械どうしの交信・量子の話 → 種類は bridge (BadaMostik の橋を動かすアプリ)" : plan.kind === "record" ? "ものを記録して見返す話 → 種類は record (記録を管理するアプリ)"
    : "要望から " + types.length + " 個の部品を読み取った (" + types.map(function(k){ return KM_PARTS[k][0]; }).join("・") + ") → 種類は compose (画面と部品を組み立てるアプリ)");
  var dflt = plan.kind === "bridge" || first.type === "link" ? "橋の実験" : hasRec && preset ? preset.name : hasRec ? "記録帳" : first.title || got[0].screen;
  if (nm){ plan.name = nm[1]; notes.read.push("名前は「" + plan.name + "」と書かれている"); }
  else if (q){ plan.name = q[1]; notes.read.push("かぎ括弧の中「" + plan.name + "」を名前と読んだ"); }
  else { plan.name = dflt; notes.assumed.push("名前が書かれていないので「" + plan.name + "」とした"); }
  if (plan.kind === "record") plan.fields = kkFields(first.arg);
  else if (plan.kind === "bridge") plan.program = KK_BRIDGE_PROGRAM;
  else {
    plan.screens = [];
    got.forEach(function(x){ var sc = plan.screens.filter(function(y){ return y.title === x.screen; })[0]; if (!sc){ sc = { title: x.screen, parts: [] }; plan.screens.push(sc); } sc.parts.push(x.part); });
  }
  var um = t.match(/([^\s、。「」『』:：|]{1,20})(?:向け|のため|が使う)/);
  if (um){ plan.users = um[1]; notes.read.push("利用者は「" + plan.users + "」"); } else notes.assumed.push("利用者が書かれていないので空欄にした");
  plan.purpose = t.replace(/\s+/g, " ").slice(0, 200);
  notes.assumed.push("作者名は空欄 (論文の著者になるので plan.md の 作者: に書く)");
  var ascii = kkSlug(plan.name);
  plan.slug = /^app-/.test(ascii) ? (plan.kind === "bridge" ? "hashi" : hasRec && preset ? preset.slug : got.calcSlug || KM_SLUG[first.type] || ascii) : ascii;
  plan.unbuilt = notes.unbuilt.filter(function(x, i, a){ return a.indexOf(x) === i; });
  plan.notes = notes;
  return plan;
}

/* ── 企画 ⇄ plan.md ── */
function kkPlanMd(plan, voice){
  var l = ["# 企画書: " + plan.name, "", "名前: " + plan.name, "種類: " + plan.kind, "目的: " + plan.purpose, "利用者: " + (plan.users || ""), "作者: " + (plan.author || ""), "版: " + plan.version, "英名: " + plan.slug, "ホームページ: " + (plan.homepage || "")];
  if (plan.report) l.push("資料: " + plan.report);
  if (plan.kind === "ai"){
    l.push("モデル: " + ((plan.ai || {}).model || "")); if ((plan.ai || {}).meet) l.push("会議: " + plan.ai.meet);
    l.push("", "<!-- 種類 ai は、外部の AI (Claude API) が書いたアプリ。本体は www/index.html で、この企画書からは作り直さない。", "     make はビルド一式と論文だけを作り直す。要望を変えて AI に書き直させるには、フォルダを消して ai の命令をやり直す。 -->", "");
    if (plan.ai && plan.ai.notes && plan.ai.notes.length){ l.push("## AI の覚え書き", ""); plan.ai.notes.forEach(function(x){ l.push("- " + x); }); l.push(""); }
    if (plan.refs && plan.refs.length){ l.push("## 参考文献", ""); plan.refs.forEach(function(x, i){ l.push("- [" + (i + 1) + "] " + x); }); l.push(""); }
    l.push("## 企画の原文", "", plan.source || "", ""); return l.join("\n");
  }
  if (plan.kind === "record") l.push("項目: " + kkFieldSpec(plan.fields));
  l.push("", "<!-- 上の「名前: 値」の行を書き換えてから make すると、その内容でアプリと論文が作られる。",
    "     種類は compose (画面と部品を組み立てる)、record (記録を管理する)、bridge (BadaMostik の橋を動かす)。",
    "     compose では下の「## 画面: 題」が画面 (タブ) になり、その下の「- 部品: 引数」が上から順に並ぶ。",
    "     画面も部品も、行を足す・消す・書き換えるだけで変えられる。使える部品:",
    Object.keys(KM_PARTS).map(function(k){ return "       - " + KM_PARTS[k][0] + (KM_PARTS[k][2] ? ": " + KM_PARTS[k][2] : "") + "    … " + KM_PARTS[k][1]; }).join("\n"),
    "       - サイコロ: 6    … 1 から 6 の中から一つ出す",
    "     計算の式には + - * / % ^ ( ) 比較 (< > <= >= == !=) && || と if(条件, 真, 偽) round floor ceil abs sqrt min max が使える。",
    "     英名はパッケージの名前とファイル名に使う (半角の英小文字・数字・-)。",
    "     ホームページは Ubuntu の deb に書き込まれる URL (空なら仮の https://example.com/英名 が入る)。",
    "     項目は 「ラベル:型」 を , で並べる。型は string / text / number / date / bool。 -->", "");
  if (plan.kind === "bridge") l.push("## 橋のプログラム", "", "```bada", plan.program.replace(/\n+$/, ""), "```", "");
  if (plan.kind === "compose") l = l.concat(kmSpecMd(plan.screens));
  if (plan.unbuilt && plan.unbuilt.length){ l.push("## 作れなかった要望", "", "次のものは、このアプリの部品では作れないので入っていない (一台の端末の中で、通信せずに動くものだけを作る)。", ""); plan.unbuilt.forEach(function(u){ l.push("- " + u); }); l.push(""); }
  if (plan.refs && plan.refs.length){ l.push("## 参考文献", "", "投稿されて保存された資料。会議の手がかりにしたもので、論文の参考文献の節にも載る (著者・年などの書誌は書き足す)。", ""); plan.refs.forEach(function(x, i){ l.push("- [" + (i + 1) + "] " + x); }); l.push(""); }
  l.push("## 企画の原文", "", plan.source || plan.purpose, "");
  if (plan.notes){
    l.push("## 立案の記録 (" + voice.name + ")", "");
    plan.notes.read.forEach(function(s){ l.push("- 読み取った: " + s); });
    plan.notes.assumed.forEach(function(s){ l.push("- 置いた前提: " + s); });
    (plan.notes.unbuilt || []).forEach(function(s){ l.push("- 作れなかった: " + s); });
    l.push("");
  }
  return l.join("\n");
}
function kkReadPlan(md){
  var plan = { version: "1.0.0", author: "", users: "", purpose: "" }, head = md.split(/\n## /)[0], m;
  function get(k){ var r = head.match(new RegExp("^" + k + "\\s*[:：][ \\t]*(.*)$", "m")); return r ? r[1].trim() : ""; }
  plan.name = get("名前") || ((md.match(/^# 企画書[:：]\s*(.+)$/m) || [])[1] || "").trim();
  if (!plan.name) throw new Error("plan.md に 名前: がありません");
  plan.kind = get("種類").split(/\s/)[0] || "record";
  if (plan.kind !== "record" && plan.kind !== "bridge" && plan.kind !== "compose" && plan.kind !== "ai") throw new Error("種類は compose か record か bridge です: " + plan.kind);
  plan.purpose = get("目的"); plan.users = get("利用者"); plan.author = get("作者");
  var v = get("版"); if (/^\d+\.\d+\.\d+$/.test(v)) plan.version = v;
  if (plan.kind === "record"){ plan.fields = kkFields(get("項目")); if (!plan.fields.length) throw new Error("plan.md の 項目: が空です (例  項目: 題:string, 本文:text)"); }
  else if (plan.kind === "ai"){ m = md.match(/\n## AI の覚え書き\n([\s\S]*?)(?=\n## |$)/); plan.ai = { model: get("モデル"), meet: get("会議") || "", notes: m ? m[1].split("\n").filter(function(x){ return /^- /.test(x); }).map(function(x){ return x.slice(2).trim(); }) : [] }; }
  else if (plan.kind === "compose"){ plan.screens = kmSpecParse(md); if (!plan.screens.length) throw new Error("plan.md に「## 画面: 題」がありません (その下に「- 部品: 引数」を並べる)"); }
  else { m = md.match(/```bada\n([\s\S]*?)```/); plan.program = m ? m[1] : KK_BRIDGE_PROGRAM; }
  m = md.match(/\n## 作れなかった要望\n([\s\S]*?)(?=\n## |$)/); plan.unbuilt = m ? m[1].split("\n").filter(function(x){ return /^- /.test(x); }).map(function(x){ return x.slice(2).trim(); }) : [];
  m = md.match(/\n## 企画の原文\n([\s\S]*?)(?=\n## |$)/); plan.source = m ? m[1].trim() : plan.purpose;
  plan.report = get("資料");
  m = md.match(/\n## 参考文献\n([\s\S]*?)(?=\n## |$)/); plan.refs = m ? m[1].split("\n").filter(function(x){ return /^- /.test(x); }).map(function(x){ return x.slice(2).replace(/^\[\d+\]\s*/, "").trim(); }) : [];
  var hp = get("ホームページ"); plan.homepage = /^https?:\/\/[^\s"<>]+$/.test(hp) ? hp : "";
  var en = get("英名").toLowerCase();
  plan.slug = /^[a-z][a-z0-9-]{0,31}$/.test(en) ? en : kkSlug(plan.name);
  return plan;
}

/* ── 組み立て (compose): 企画書の「画面」と「部品」 ─────────────────
 * 企画書の中では部品は「- 名前「題」: 引数」の一行 (と、字下げした続きの行)。
 * kmResolve がそれを実行部 (kumitate.js) の受け取る形に直し、誤りはここで言う。 */
var KM_PARTS = {
  record: ["記録", "項目を決めて記録を付ける (追加・削除・検索・合計・CSV)", "日付:date, 品目, 金額:number"],
  agg: ["集計", "記録を まとめて表にする", "金額 を 月 ごと"],
  chart: ["グラフ", "記録を 棒グラフにする", "金額 を 月 ごと"],
  cal: ["カレンダー", "記録を 月の暦に並べる", "日付"],
  calc: ["計算", "入力欄と式から答えを出す", "身長(cm), 体重(kg) => BMI = round(体重 / (身長/100)^2, 1)"],
  dentaku: ["電卓", "式を打って計算する", ""],
  timer: ["タイマー", "時間を決めて数え下ろす", "3分, 5分"],
  stopwatch: ["ストップウォッチ", "時間を計る (ラップ付き)", ""],
  counter: ["カウンター", "＋ − で数える", "腕立て, 腹筋"],
  check: ["チェックリスト", "決まった項目に印を付ける", "歯みがき, 水やり"],
  memo: ["メモ", "自由に書いて残す", ""],
  quiz: ["クイズ", "問題を出して採点する", "問い | 正解 | 誤答 | 誤答 ; …"],
  card: ["カード", "表と裏をめくって覚える", "表 | 裏 ; …"],
  lot: ["抽選", "並べた中から一つ引く", "大吉, 中吉, 小吉"],
  text: ["説明", "文章を載せる", "文章"],
  doc: ["資料", "参考文献の文字を中に持ち、言葉で探して読む (番号を書かなければ全部)", "1, 2"],
  link: ["交信", "二台の機械に橋を架け、考えを文字にせず渡す (波束で別の端末・別の窓とも)", ""],
  bridge: ["橋", "BadaMostik の橋のプログラムを動かす", ""]
};
var KM_ALIAS = { "単語帳": "card", "くじ": "lot", "おみくじ": "lot", "サイコロ": "dice", "record": "record" };
Object.keys(KM_PARTS).forEach(function(k){ KM_ALIAS[KM_PARTS[k][0]] = k; });
var KM_SLUG = { record: "kiroku", agg: "shukei", chart: "graph", cal: "calendar", calc: "keisan", dentaku: "dentaku", timer: "timer", stopwatch: "stopwatch", counter: "counter", check: "checklist", memo: "memo", doc: "shiryo", quiz: "quiz", card: "card", lot: "kuji", text: "setsumei", link: "hashi", bridge: "hashi" };
var KM_CALC = [
  { re: /BMI|肥満度/i, title: "BMI", slug: "bmi", arg: "身長(cm), 体重(kg) => BMI = round(体重 / (身長/100)^2, 1) ; 判定 = if(BMI < 18.5, \"低体重\", if(BMI < 25, \"普通体重\", \"肥満\")) ; 適正体重(kg) = round(22 * (身長/100)^2, 1)" },
  { re: /割り勘|割勘|わりかん/, title: "割り勘", slug: "warikan", arg: "合計(円), 人数(人) => 一人あたり(円) = ceil(合計 / 人数) ; 集めすぎ(円) = 一人あたり * 人数 - 合計" },
  { re: /消費税|税込|税抜/, title: "消費税", slug: "zei", arg: "税抜(円), 税率(%)=10 => 消費税(円) = floor(税抜 * 税率 / 100) ; 税込(円) = 税抜 + 消費税" },
  { re: /ローン|返済|金利|利息/, title: "返済", slug: "hensai", arg: "借入(円), 年利(%), 年数(年) => 月々(円) = if(年利 == 0, round(借入 / (年数 * 12)), round(借入 * (年利 / 1200) / (1 - (1 + 年利 / 1200) ^ (0 - 年数 * 12)))) ; 総額(円) = 月々 * 年数 * 12 ; 利息(円) = 総額 - 借入" },
  { re: /時給|給料|バイト代|アルバイト/, title: "給料", slug: "kyuryo", arg: "時給(円), 時間(時間), 日数(日) => 合計(円) = 時給 * 時間 * 日数" },
  { re: /摂氏|華氏|温度換算/, title: "温度換算", slug: "ondo", arg: "摂氏(℃) => 華氏(℉) = round(摂氏 * 9 / 5 + 32, 1) ; 絶対温度(K) = round(摂氏 + 273.15, 2)" }
];
/* 作れないもの。要望に出てきたら、黙って落とさずに「作れなかった要望」として残す。 */
var KM_UNBUILT = [
  [/ログイン|会員登録|認証|パスワード|アカウント/, "ログイン・利用者の認証"],
  [/サーバ|クラウド|同期|共有|オンライン|ネット|通信|チャット|SNS|メール|送信|投稿|ランキング/i, "通信を使う機能 (サーバ・同期・共有・送信)"],
  [/カメラ|写真|撮影|バーコード|QR|画像/i, "カメラ・写真・画像の読み取り"],
  [/GPS|位置情報|地図|マップ|ナビ/i, "位置情報・地図"],
  [/通知|アラーム|リマインド|目覚まし/, "通知 (アプリを閉じている間に知らせること)"],
  [/決済|課金|購入|支払い機能|クレジット/, "決済・課金"],
  [/(?:^|[^A-Za-z])AI(?![A-Za-z])|人工知能|機械学習|音声認識|画像認識|翻訳|自動生成/, "AI による認識・生成・翻訳"],
  [/ゲーム|3D|アニメーション|動画|音楽|再生|音声/, "ゲーム・動画・音声"],
  [/Bluetooth|センサ|NFC|歩数/i, "センサ・周辺機器"]
];
var KM_HASHI_API = "{ hashiInterpret: hashiInterpret, hashiEnv: hashiEnv, machineLogical: machineLogical, cvProbs: cvProbs, cvFid: cvFid, bitsOf: bitsOf, encodeFrame: encodeFrame, decodeFrame: decodeFrame, K_THOUGHT: K_THOUGHT }";
/* 仕組みの説明 → 橋のプログラム。数や名前が書かれていればそれを使い、無ければ標準の値を置いて、そう記録する。 */
function kmMostik(t, notes){
  var m, n = 3, a = "A", b = "B", s1 = 11, s2 = 22, layers = 6, cal = 24, mode = "thought", steps = 300, rate = "", sec, txt = kmNorm2(t);
  function clamp(v, lo, hi, what){ var w = Math.min(hi, Math.max(lo, v)); if (w !== v) notes.assumed.push(what + " は " + lo + "〜" + hi + " なので " + v + " を " + w + " にした"); return w; }
  if ((m = txt.match(/(\d+)\s*(?:量子ビット|キュービット|qubits?)/i))){ n = clamp(+m[1], 1, 3, "量子ビット数"); notes.read.push("機械は " + n + " 量子ビット"); } else notes.assumed.push("量子ビット数が書かれていないので 3 にした");
  if ((m = txt.match(/(?:機械|コンピュータ[ーｰ]?|計算機|モデル)\s*([A-Za-z]\w{0,11})\s*(?:と|、|,|から|→|->)\s*(?:機械|コンピュータ[ーｰ]?|計算機|モデル)?\s*([A-Za-z]\w{0,11})/)) && m[1] !== m[2]){ a = m[1]; b = m[2]; notes.read.push("二台の機械の名前は " + a + " と " + b + " (" + a + " から " + b + " へ渡す)"); } else notes.assumed.push("機械の名前が書かれていないので A と B にした");
  if ((m = txt.match(/種\s*(?:は|が|を|[:：=])?\s*(\d+)\s*(?:と|、|,)\s*(\d+)/))){ s1 = +m[1]; s2 = +m[2]; notes.read.push("機械の種は " + s1 + " と " + s2); } else notes.assumed.push("機械の種 (固有の変換を決める数) が書かれていないので 11 と 22 にした");
  if ((m = txt.match(/(\d+)\s*層/))){ layers = clamp(+m[1], 1, 16, "橋の層"); notes.read.push("橋は " + layers + " 層"); } else notes.assumed.push("橋の層の数が書かれていないので 6 にした");
  if ((m = txt.match(/較正\D{0,12}?(\d+)|(\d+)\s*個の(?:刺激|較正|見本)/))){ cal = clamp(+(m[1] || m[2]), 1, 256, "較正の数"); notes.read.push("較正の刺激は " + cal + " 個"); } else notes.assumed.push("較正の刺激の数が書かれていないので 24 個にした");
  if (/単語だけ|単語のみ|単語で較正|基底状態だけ/.test(txt)){ mode = "word"; notes.read.push("較正は単語 (基底状態) だけで行う"); }
  if ((m = txt.match(/(\d+)\s*(?:歩|ステップ|回\s*(?:の)?\s*(?:訓練|学習))|(?:訓練|学習)\D{0,8}?(\d+)/))){ steps = clamp(+(m[1] || m[2]), 1, 2000, "訓練の歩数"); notes.read.push("橋の訓練は " + steps + " 歩"); } else notes.assumed.push("訓練の歩数が書かれていないので 300 歩にした");
  if ((m = txt.match(/(?:学習率|率)\s*(?:は|[:：=])?\s*(0?\.\d+)/))){ rate = m[1]; notes.read.push("学習率は " + rate); }
  sec = ("101").slice(0, n); if (n === 2) sec = "10";
  if ((m = txt.match(/(?:秘密|思考|考え|メッセージ)\D{0,12}?([01]{1,3})(?![0-9])/)) && m[1].length === n){ sec = m[1]; notes.read.push("最初に渡す考えは " + sec); } else notes.assumed.push("最初に渡す考えが書かれていないので " + sec + " にした (アプリの中で打ち替えられる)");
  var prog = ["# 説明から読み取った仕組み。行を書き換えて作り直せる。", "machine " + a + " qubits " + n + " seed " + s1, "machine " + b + " qubits " + n + " seed " + s2, "bridge " + a + " -> " + b + " layers " + layers,
    "calibrate " + cal + " " + mode, "train " + steps + (rate ? " rate " + rate : ""), "frozen", "fidelity 200", "secret " + a + " " + sec, "send " + a + " -> " + b + " via bridge", b + ": head", b + ": measure", "task bv 300", ""].join("\n");
  var how = ["機械 " + a + " と機械 " + b + " は、種 " + s1 + "・" + s2 + " から決まる別々の固有の変換を持つ " + n + " 量子ビットの機械。同じ考えでも、中での表し方 (隠れ状態) は二台で違う。",
    "橋は " + layers + " 層の小さな回路。同じ刺激 " + cal + " 個 (" + (mode === "word" ? "単語" : "重ね合わせの思考") + ") を両方に与え、隠れ状態の対だけを見て " + steps + " 歩 訓練する。二台の機械の中身は変えない (凍結)。",
    "「考えを刻む」と、" + a + " が 0 と 1 の並びを位相に刻む。まだ観測していない「考えかけ」で、観測すると壊れる。",
    "「橋で送る」と、" + a + " の隠れ状態は観測されずに " + b + " の隠れ状態へ写り、" + b + " が仕上げをして読む。「文字で送る」は、" + a + " が観測して単語にしてから渡すので、重ね合わせが失われる。当たった回数で比べられる。",
    "「波束を書き出す」は、隠れ状態を数値だけのバイト列 (文字を含まない) にする。別の端末の同じアプリで読み込むと、端末をまたいで考えを渡せる。「別の窓へ送る」は同じ端末の別の窓へ直接渡す。",
    "「思念波で送る」は文章を渡す。文章を文字のまま渡さず、0/1 の符号のままでも渡さない。文章を " + n + " ビットずつの考えのかけらに分け、かけらごとに " + a + " が位相に刻み、そのときの隠れ状態 (複素振幅 " + (1 << n) + " 個) を " + (1 << n) + " 本の搬送波の振幅と位相に載せた連続の波形にする。" + b + " の側は波形を周波数ごとに分けて隠れ状態に戻し、橋に通して読む。波形は音として聞け、WAV のファイルで別の端末へ渡せる。",
    "「スピーカーで流す」と「マイクで聞く」は、同じ隠れ状態を空中で渡す。受け手の端末が先に「マイクで聞く」を押し、送り手の端末が「スピーカーで流す」を押す。空中では始まりの時刻も、部屋や機器の癖も分からないので、先頭に始まりの合図 (1000 Hz から 2500 Hz へ滑る音) と中身の分かっている基準の波 2 個を置き、どの波にも目印の音 (1250 Hz と 2250 Hz) を添える。隠れ状態は 1375 Hz から 2031 Hz の " + (1 << n) + " 本の音の強さと位相に載り、波 1 個は 0.048 秒。静かな場所で、音量を大きめに、端末どうしを近づけて使う。うるさい場所や離れすぎたときは読み違える。",
    "思念波という名前は波形で考えを渡すことからの呼び名で、脳波や念力のことではない。機械は古典計算機の上の厳密な模擬で、実機の量子計算機や大きな言語モデルではない。"];
  return { program: prog, how: how };
}
function kmNorm2(s){ return String(s).replace(/[０-９Ａ-Ｚａ-ｚ]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }); }
function kmList(s){ return String(s || "").split(/[,、]/).map(function(x){ return x.trim(); }).filter(function(x){ return x; }); }
function kmPartLine(p){ return "- " + KM_PARTS[p.type][0] + (p.title ? "「" + p.title + "」" : "") + (p.arg ? ": " + p.arg : ""); }
function kmSpecMd(screens){
  var l = [];
  screens.forEach(function(sc){
    l.push("## 画面: " + sc.title, "");
    sc.parts.forEach(function(p){
      l.push(kmPartLine(p)); (p.sub || []).forEach(function(s){ l.push("  - " + s); });
      if (p.type === "bridge" || p.type === "link") l.push("", "```bada", (p.program || KK_BRIDGE_PROGRAM).replace(/\n+$/, ""), "```");
    });
    l.push("");
  });
  return l;
}
function kmSpecParse(md){
  var screens = [], cur = null, last = null, fence = null;
  String(md).split("\n").forEach(function(line){
    var m;
    if (fence !== null){ if (/^```/.test(line)){ if (last && (last.type === "bridge" || last.type === "link")) last.program = fence.join("\n") + "\n"; fence = null; } else fence.push(line); return; }
    if ((m = line.match(/^##\s*画面\s*[:：]\s*(.+?)\s*$/))){ cur = { title: m[1].slice(0, 20), parts: [] }; screens.push(cur); last = null; return; }
    if (/^##\s/.test(line)){ cur = null; last = null; return; }
    if (!cur) return;
    if (/^```bada/.test(line)){ fence = []; return; }
    if ((m = line.match(/^\s{2,}[-*]\s*(.+?)\s*$/)) && last){ last.sub.push(m[1]); return; }
    if ((m = line.match(/^[-*]\s*([^\s:：「]+)\s*(?:「([^」]*)」)?\s*(?:[:：]\s*(.*?))?\s*$/))){
      var type = KM_ALIAS[m[1]];
      if (!type) throw new Error("部品「" + m[1] + "」はありません。使えるのは: " + Object.keys(KM_PARTS).map(function(k){ return KM_PARTS[k][0]; }).join(" ") + " サイコロ");
      last = { type: type, title: m[2] || "", arg: m[3] || "", sub: [] };
      if (type === "dice"){ var n = Math.min(100, Math.max(2, parseInt(last.arg, 10) || 6)), a = []; for (var i = 1; i <= n; i++) a.push(i); last = { type: "lot", title: last.title || "サイコロ", arg: a.join(", "), sub: [] }; }
      cur.parts.push(last);
    }
  });
  return screens;
}
/* 実行部の中核 (画面に触らない前半) をその場で実行して関数を取り出す */
function kmCore(env){
  if (!env || !env.rtSrc) throw new Error("組み立てのアプリには実行部 (kumitate.js) が要ります");
  var src = env.rtSrc.split("/* ── 画面 ──")[0];
  return new Function(KK_REC_CORE + "\n" + src + "\nreturn { add: recAdd, remove: recRemove, toggle: recToggle, filter: recFilter, sum: recSum, csv: recCsv, parse: kmParseExpr, vars: kmVars, ev: kmEval, fmt: kmFmt, calc: kmCalc, group: kmGroup, month: kmMonth, ymd: kmYmd, dur: kmDur, clock: kmClock, docFind: kmDocFind, linkSplit: kmLinkSplit, linkLoad: kmLinkLoad, waveEncode: kmWaveEncode, waveDecode: kmWaveDecode, textChunks: kmTextChunks, chunksText: kmChunksText, wav: kmWav, wavRead: kmWavRead, thoughts: kmThoughts, receive: kmReceive, WAVE_N: KM_WAVE_N, WAVE_RATE: KM_WAVE_RATE, airEncode: kmAirEncode, airDecode: kmAirDecode, rng: kmRng, shuffle: kmShuffle, quizOk: kmQuizOk, fns: KM_FN };")();
}
function kmCalcSpec(arg, sub, C, where){
  var all = [arg].concat(sub || []).join(" ; "), cut = all.indexOf("=>"), ins = cut >= 0 ? all.slice(0, cut) : "", outs = cut >= 0 ? all.slice(cut + 2) : all, inputs = [], outputs = [], known = {};
  kmList(ins).forEach(function(s){
    var m = s.match(/^(.+?)(?:\((.*?)\))?(?:\s*=\s*([^:：]+?))?(?:\s*[:：]\s*(number|text|数|文字))?$/);
    if (!m || known[m[1].trim()]) return;
    var i = { name: m[1].trim(), unit: (m[2] || "").trim(), type: m[4] === "text" || m[4] === "文字" ? "text" : "number" };
    if (m[3] !== undefined) i.def = m[3].trim();
    known[i.name] = 1; inputs.push(i);
  });
  outs.split(/[;；]/).forEach(function(s){
    s = s.trim(); if (!s) return;
    var m = s.match(/^([^=()]+?)(?:\(([^()]*)\))?\s*=\s*(.+)$/);
    if (!m) throw new Error(where + ": 出力は「名前 = 式」と書きます: " + s);
    var name = m[1].trim(), ast;
    try { ast = C.parse(m[3]); } catch (e){ throw new Error(where + ": " + name + " の式 — " + e.message); }
    C.vars(ast).forEach(function(v){
      if (known[v] || v === "pi") return;
      if (cut >= 0) throw new Error(where + ": " + name + " の式の「" + v + "」は、入力にも前の出力にもありません");
      known[v] = 1; inputs.push({ name: v, unit: "", type: "number" });
    });
    if (known[name]) throw new Error(where + ": 「" + name + "」が二度出てきます");
    known[name] = 1; outputs.push({ name: name, unit: (m[2] || "").trim(), expr: m[3].trim() });
  });
  if (!outputs.length) throw new Error(where + ": 式がありません (例  計算: 縦, 横 => 面積 = 縦 * 横)");
  if (!inputs.length) throw new Error(where + ": 入力がありません (例  計算: 縦, 横 => 面積 = 縦 * 横)");
  return { inputs: inputs, outputs: outputs };
}
function kmResolve(plan, env){
  var C = kmCore(env), recs = [], screens;
  if (!plan.screens || !plan.screens.length) throw new Error("plan.md に「## 画面: 題」がありません");
  if (plan.screens.length > 12) throw new Error("画面は 12 枚までです");
  screens = plan.screens.map(function(sc, si){
    if (!sc.parts.length) throw new Error("画面「" + sc.title + "」に部品がありません (例  - メモ)");
    if (sc.parts.length > 8) throw new Error("画面「" + sc.title + "」: 部品は一つの画面に 8 個までです");
    return { title: sc.title, parts: sc.parts.map(function(p, pi){
      var q = { type: p.type, id: "s" + si + "p" + pi, title: p.title || (sc.parts.length > 1 && p.type !== "text" ? KM_PARTS[p.type][0] : "") };
      if (p.type === "record"){ q.fields = kkFields([p.arg].concat(p.sub || []).join(",")); if (!q.fields.length) throw new Error("画面「" + sc.title + "」の 記録: 項目がありません (例  - 記録: 日付:date, 品目, 金額:number)"); recs.push(q); }
      return q;
    }) };
  });
  function field(r, label){ return r.fields.filter(function(f){ return f.label === label; })[0]; }
  function labels(){ return recs.map(function(r){ return r.fields.map(function(f){ return f.label; }).join("・"); }).join(" / ") || "(記録の部品がありません)"; }
  plan.screens.forEach(function(sc, si){ sc.parts.forEach(function(p, pi){
    var q = screens[si].parts[pi], name = KM_PARTS[p.type][0], where = "画面「" + sc.title + "」の " + name, items = kmList(p.arg).concat(p.sub || []), m, r, f;
    if (p.type === "agg" || p.type === "chart"){
      m = p.arg.match(/^(.+?)\s*を\s*(.+?)\s*(?:ごと|別)?\s*$/);
      if (!m) throw new Error(where + ": 「数の項目 を 分け方 ごと」と書きます (例  " + name + ": 金額 を 月 ごと ／ 件数 を 品目 ごと)");
      var unit = { "日": "day", "月": "month", "年": "year" }[m[2]], count = m[1] === "件数";
      r = recs.filter(function(x){ return (count || (field(x, m[1]) && field(x, m[1]).type === "number")) && (unit ? x.fields.some(function(y){ return y.type === "date"; }) : field(x, m[2])); })[0];
      if (!r) throw new Error(where + ": 「" + m[1] + " を " + m[2] + " ごと」に合う記録がありません。" + (count ? "" : "「" + m[1] + "」は型が number の項目、") + "「" + m[2] + "」は " + (unit ? "date の項目のある記録" : "項目の名前") + " が要ります。いまの項目: " + labels());
      f = unit ? r.fields.filter(function(y){ return y.type === "date"; })[0] : field(r, m[2]);
      q.src = r.id; q.val = count ? null : field(r, m[1]).key; q.valLabel = m[1]; q.by = { key: f.key, unit: unit || "value" }; q.byLabel = m[2];
    } else if (p.type === "cal"){
      r = recs.filter(function(x){ return x.fields.some(function(y){ return y.type === "date" && (!p.arg || y.label === p.arg); }); })[0];
      if (!r) throw new Error(where + ": 型が date の項目" + (p.arg ? "「" + p.arg + "」" : "") + " のある記録がありません。いまの項目: " + labels());
      q.src = r.id; q.key = r.fields.filter(function(y){ return y.type === "date" && (!p.arg || y.label === p.arg); })[0].key;
    } else if (p.type === "calc"){ r = kmCalcSpec(p.arg, p.sub, C, where); q.inputs = r.inputs; q.outputs = r.outputs; }
    else if (p.type === "timer"){ q.secs = kmList(p.arg).concat(p.sub || []).map(C.dur).filter(function(s){ return s > 0 && s <= 359999; }).slice(0, 6); if (!q.secs.length) q.secs = [180]; }
    else if (p.type === "counter"){ q.items = items.slice(0, 12); if (!q.items.length) q.items = ["回数"]; }
    else if (p.type === "check"){ q.items = items.slice(0, 40); if (!q.items.length) throw new Error(where + ": 項目がありません (例  - チェックリスト: 歯みがき, 水やり)"); }
    else if (p.type === "lot"){ q.items = items.slice(0, 100); if (q.items.length < 2) throw new Error(where + ": 二つ以上 並べてください (例  - 抽選: 大吉, 中吉, 小吉)"); q.label = q.title === "サイコロ" ? "振る" : "引く"; }
    else if (p.type === "quiz" || p.type === "card"){
      q.items = p.arg.split(/[;；]/).concat(p.sub || []).map(function(s){ return s.split(/[|｜]/).map(function(x){ return x.trim(); }); }).filter(function(a){ return a.join("") !== ""; }).map(function(a){
        if (!a[0] || !a[1]) throw new Error(where + ": 「" + (p.type === "quiz" ? "問い | 正解 | 誤答 | 誤答" : "表 | 裏") + "」と書きます: " + a.join(" | "));
        return { q: a[0], a: a[1], wrong: a.slice(2).filter(function(x){ return x && x !== a[1]; }) };
      }).slice(0, 200);
      if (!q.items.length) throw new Error(where + ": 中身がありません (例  - " + name + ": " + KM_PARTS[p.type][2] + ")");
    } else if (p.type === "text"){ q.text = [p.arg].concat(p.sub || []).filter(function(x){ return x; }).join("\n"); if (!q.text) throw new Error(where + ": 文章がありません"); }
    else if (p.type === "doc"){
      var have = plan.docs || [], nums = (p.arg.match(/\d+/g) || []).map(Number).filter(function(n, i, a){ return n >= 1 && n <= have.length && a.indexOf(n) === i; }), left = 300000;
      if (!have.length) throw new Error(where + ": 参考文献の写しがありません (企画の shiryo/ に資料を置くか、参考文献を投稿して会議で作る)");
      if (/\d/.test(p.arg) && !nums.length) throw new Error(where + ": その番号の参考文献はありません (1 〜 " + have.length + ")");
      if (!nums.length) nums = have.map(function(_, i){ return i + 1; });
      q.nums = nums; q.cut = false; q.docs = nums.map(function(n){ var d = have[n - 1], tx = String(d.text).replace(/\r/g, ""); if (tx.length > left){ tx = tx.slice(0, left); q.cut = true; } left -= tx.length; return { title: d.title, text: tx }; });
    }
    else if (p.type === "link"){
      if (!env.hashiSrc) throw new Error("交信の部品には Bada 橋エンジンが要ります");
      q.program = p.program || KK_BRIDGE_PROGRAM;
      var su = q.program.split(/\n\s*(?:secret|秘密)\s/i)[0];
      ["machine|機械", "bridge|橋", "calibrate|較正", "train|訓練"].forEach(function(k){ if (!new RegExp("^\\s*(?:" + k + ")\\s", "im").test(su)) throw new Error(where + ": プログラムの準備 (最初の secret より前) に " + k.split("|")[0] + " の行が要ります"); });
      m = q.program.match(/^\s*(?:secret|秘密)\s+\w+\s+([01]+)/im); q.secret = m ? m[1] : "";
      m = p.arg.match(/(\d+)/); q.reps = m ? Math.min(9, Math.max(1, +m[1])) : 3; if (q.reps % 2 === 0) q.reps++;
      q.message = ""; (p.sub || []).forEach(function(x){ var mm = x.match(/^文章\s*[:：]\s*(.+)$/); if (mm) q.message = mm[1].slice(0, 120); });
    }
    else if (p.type === "bridge"){ if (!env.hashiSrc) throw new Error("橋の部品には Bada 橋エンジンが要ります"); q.program = p.program || KK_BRIDGE_PROGRAM; }
  }); });
  return { slug: plan.slug, name: plan.name, screens: screens };
}
/* 企画文 → 部品の並び。読み取れた根拠と、置いた前提を notes に残す。 */
function kmFromRequest(t, preset, notes, plain){
  var out = [], m, fields = null, calcSlug = "";
  function tail(x){ return x.trim().replace(/\s*(?:も|を|が)?\s*(?:付ける|つける|付けて|入れる|入れて|ほしい|欲しい|ください)+$/, "").trim(); }
  function add(type, screen, arg, title, sub){ out.push({ screen: screen, part: { type: type, title: title || "", arg: arg || "", sub: sub || [] } }); }
  function has(type){ return out.some(function(x){ return x.part.type === type; }); }
  var fm = t.match(/(?:項目|フィールド|列)\s*[:：は]\s*([^。\n]+)/), typed = t.match(/[^\s、,。:：]+[:：](?:string|text|number|date|bool|boolean|int|float)/gi);
  var wantChart = /グラフ|チャート|推移|可視化|見える化/.test(t), wantAgg = /集計|月ごと|月別|日ごと|日別|年ごと|年別|内訳/.test(t), wantCal = /カレンダー|予定表|スケジュール|暦/.test(t);
  var isBridge = /橋|mostik|モスティク|交信|量子|qubit|ベル状態|もつれ|(?:テキスト|文字|言葉)(?:を介さ|を使わ|なし|無し)|(?:機械|コンピュータ[ーｰ]?|計算機|モデル)(?:どうし|同士)/i.test(t) && !/管理|記録する|リスト|帳/.test(t);
  if (isBridge) preset = null;
  if (fm || typed || wantChart || wantAgg || wantCal || (!isBridge && (preset || /記録|管理|帳|リスト|日記|一覧|登録/.test(t.replace(/チェックリスト|持ち物リスト|単語帳|メモ帳|会員登録/g, ""))))){
    if (fm){ fields = kkFields(fm[1]); notes.read.push("項目は " + kkFieldSpec(fields)); }
    else if (typed){ fields = kkFields(typed.join(",")); notes.read.push("型つきの語を項目と読んだ: " + kkFieldSpec(fields)); }
    else { fields = kkFields(preset ? preset.fields : wantChart || wantAgg || wantCal ? "日付:date, 題:string, 数:number" : "題:string, 本文:text"); notes.assumed.push("項目が書かれていないので " + kkFieldSpec(fields) + " とした"); }
    if (!fields.length){ fields = kkFields("題:string, 本文:text"); notes.assumed.push("項目を読み取れなかったので 題・本文 とした"); }
    add("record", preset ? preset.name : "記録", kkFieldSpec(fields));
    var num = fields.filter(function(f){ return f.type === "number"; })[0], date = fields.filter(function(f){ return f.type === "date"; })[0], str = fields.filter(function(f){ return f.type === "string"; })[0];
    var byField = fields.filter(function(f){ return t.indexOf(f.label + "ごと") >= 0 || t.indexOf(f.label + "別") >= 0; })[0];
    var by = byField ? byField.label : date ? (/年ごと|年別/.test(t) ? "年" : /日ごと|日別|毎日|体重|推移/.test(t) && !/月ごと|月別/.test(t) ? "日" : "月") : str ? str.label : null;
    var spec = by ? (num ? num.label : "件数") + " を " + by + " ごと" : null;
    if (wantAgg){ if (spec){ add("agg", "集計", spec); notes.read.push("集計がほしい → 「" + spec + "」の表"); } else notes.unbuilt.push("集計 (分ける項目が無い。plan.md に「- 集計: 件数 を 項目名 ごと」と書けば作れる)"); }
    if (wantChart){ if (spec){ add("chart", "グラフ", spec); notes.read.push("グラフがほしい → 「" + spec + "」の棒グラフ"); } else notes.unbuilt.push("グラフ (分ける項目が無い)"); }
    if (wantCal){ if (date){ add("cal", "カレンダー", date.label); notes.read.push("カレンダーがほしい → 「" + date.label + "」で月の暦に並べる"); } else notes.unbuilt.push("カレンダー (型が date の項目が無い)"); }
  }
  if ((m = t.match(/計算\s*[:：]\s*([^。\n]*=>[^。\n]+)/))){ add("calc", "計算", m[1].trim()); notes.read.push("計算の入力と式が書かれている"); }
  else if ((m = t.match(/(?:計算式|式)\s*[:：]\s*([^。\n]+)/))){ add("calc", "計算", m[1].trim()); notes.read.push("式が書かれている → 式に出てくる名前を入力欄にする"); }
  else {
    KM_CALC.forEach(function(c){ if (c.re.test(t)){ add("calc", c.title, c.arg, c.title); calcSlug = calcSlug || c.slug; notes.read.push(c.title + " の計算がほしい → 入力欄と式を用意した (式は plan.md で直せる)"); } });
    if (!has("calc") && /計算|電卓|換算/.test(t)){ add("dentaku", "電卓"); notes.assumed.push("何を計算するかの式が書かれていないので、式を打って計算する電卓にした (決まった計算にするなら plan.md に「- 計算: 入力 => 名前 = 式」)"); }
  }
  if (/タイマー|ポモドーロ|カウントダウン|砂時計/.test(t)){
    var ds = /ポモドーロ/.test(t) ? ["25分", "5分"] : (t.match(/\d+\s*(?:時間|分|秒)/g) || []).map(function(x){ return x.replace(/\s+/g, ""); });
    if (!ds.length){ ds = ["3分"]; notes.assumed.push("タイマーの時間が書かれていないので 3 分にした"); } else notes.read.push("タイマーの時間は " + ds.join("・"));
    add("timer", "タイマー", ds.join(", "));
  }
  if (/ストップウォッチ|ラップ|タイムを計/.test(t)) add("stopwatch", "ストップウォッチ");
  if (/カウンター|数える|カウント(?!ダウン)/.test(t)){ m = t.match(/カウンター\s*[:：]\s*([^。\n]+)/); if (!m) notes.assumed.push("数えるものの名前が書かれていないので「回数」とした"); add("counter", "カウンター", m ? tail(m[1]) : "回数"); }
  if (/チェックリスト|持ち物|点検表/.test(t)){ m = t.match(/(?:チェックリスト|持ち物|点検表)\s*[:：]\s*([^。\n]+)/); if (!m) notes.assumed.push("チェックする項目が書かれていないので見本の 3 項目を入れた (plan.md で直す)"); add("check", "チェックリスト", m ? tail(m[1]) : "一つ目, 二つ目, 三つ目"); }
  if (/メモ帳|メモ欄|自由に書|下書き/.test(t)) add("memo", "メモ");
  var qa = t.split(/[;；\n。]/).filter(function(s){ return /[|｜]/.test(s); }).map(function(s){ return s.replace(/^.*?(?:クイズ|問題|単語帳|カード)\s*[:：]\s*/, "").trim(); });
  if (/クイズ|問題集|小テスト|検定|ドリル/.test(t)){
    if (qa.length) notes.read.push("問題が " + qa.length + " 問 書かれている"); else notes.assumed.push("問題が書かれていないので見本の 3 問を入れた (plan.md の クイズ の下の行を書き換える)");
    add("quiz", "クイズ", "", "", qa.length ? qa : ["1 + 1 は? | 2 | 3 | 11", "一週間は何日? | 7 | 5 | 10", "一時間は何分? | 60 | 100 | 30"]);
  } else if (/単語帳|暗記|フラッシュカード|単語カード/.test(t)){
    if (qa.length) notes.read.push("カードが " + qa.length + " 枚 書かれている"); else notes.assumed.push("カードの中身が書かれていないので見本の 3 枚を入れた (plan.md の カード の下の行を書き換える)");
    add("card", "カード", "", "", qa.length ? qa : ["apple | りんご", "book | 本", "water | 水"]);
  }
  if (/サイコロ/.test(t)){ var a = []; for (var i = 1; i <= 6; i++) a.push(i); add("lot", "サイコロ", a.join(", "), "サイコロ"); }
  if (/抽選|くじ|ルーレット|ランダム/.test(t)){
    m = t.match(/(?:抽選|くじ|おみくじ|ルーレット)\s*[:：]\s*([^。\n]+)/);
    if (!m && !/おみくじ/.test(t)) notes.assumed.push("引く中身が書かれていないので「当たり・はずれ」とした");
    add("lot", /おみくじ/.test(t) ? "おみくじ" : "抽選", m ? tail(m[1]) : /おみくじ/.test(t) ? "大吉, 中吉, 小吉, 吉, 末吉, 凶" : "当たり, はずれ");
  }
  if (isBridge){
    var mk = kmMostik(t, notes);
    var rp = t.match(/(\d+)\s*回ずつ/), sm = t.match(/(?:文章|メッセージ|言葉|伝言)\s*(?:は|を|として|[:：])?\s*[「『]([^」』]{1,120})[」』]/), reps = rp ? Math.min(9, Math.max(1, +rp[1])) : 3;
    if (reps % 2 === 0) reps++;
    if (rp) notes.read.push("思念波は考えのかけらを " + reps + " 回ずつ送る"); else notes.assumed.push("思念波で同じかけらを送る回数が書かれていないので 3 回ずつ (多いものを採る) にした");
    if (sm) notes.read.push("最初に渡す文章は「" + sm[1] + "」"); else notes.assumed.push("最初に渡す文章が書かれていないので「こんにちは」にした (アプリの中で打ち替えられる)");
    out.push({ screen: "交信", part: { type: "link", title: "", arg: "繰り返し " + reps, sub: ["文章: " + (sm ? sm[1] : "こんにちは")], program: mk.program } });
    add("text", "仕組み", "", "", mk.how);
  }
  var tu = isBridge ? (plain || t).replace(/通信|送信|共有/g, "") : (plain || t); /* 作れない要望は、要望の文だけから読む (会議が足した資料の語では読まない) */
  KM_UNBUILT.forEach(function(u){ if (u[0].test(tu)) notes.unbuilt.push(u[1]); });
  if (isBridge && /ネット|インターネット|サーバ|オンライン|遠隔|離れた/.test(t)) notes.assumed.push("端末どうしをネットワークでつなぐ回線は作れない。端末をまたぐ受け渡しは、波束のファイルを書き出して読み込む形にした");
  out.calcSlug = calcSlug;
  return out;
}

/* ── アプリ本体 (record) ─────────────────────────────────────
 * 中核 KK_REC_CORE は画面を持たない純粋な関数。アプリに埋め込むのと同じ文字列を
 * 生成時にも実行して検査する (= 論文に書く数値の出どころ)。 */
var KK_REC_CORE = [
  "function recBlank(cfg){ var r = {}; cfg.fields.forEach(function(f){ r[f.key] = f.type === 'bool' ? false : ''; }); return r; }",
  "function recClean(cfg, raw){ var r = {}; cfg.fields.forEach(function(f){ var v = raw[f.key]; r[f.key] = f.type === 'bool' ? !!v : f.type === 'number' ? (v === '' || v == null || isNaN(Number(v)) ? '' : Number(v)) : String(v == null ? '' : v); }); return r; }",
  "function recValid(cfg, r){ return cfg.fields.some(function(f){ return f.type !== 'bool' && r[f.key] !== ''; }); }",
  "function recAdd(cfg, list, raw){ var r = recClean(cfg, raw); if (!recValid(cfg, r)) return list; r.id = (list.reduce(function(m, x){ return Math.max(m, x.id || 0); }, 0)) + 1; return list.concat([r]); }",
  "function recRemove(list, id){ return list.filter(function(x){ return x.id !== id; }); }",
  "function recToggle(list, id, key){ return list.map(function(x){ if (x.id !== id) return x; var y = {}; for (var k in x) y[k] = x[k]; y[key] = !y[key]; return y; }); }",
  "function recFilter(cfg, list, q){ q = String(q || '').toLowerCase(); if (!q) return list; return list.filter(function(x){ return cfg.fields.some(function(f){ return String(x[f.key]).toLowerCase().indexOf(q) >= 0; }); }); }",
  "function recSum(list, key){ return list.reduce(function(s, x){ return s + (typeof x[key] === 'number' ? x[key] : 0); }, 0); }",
  "function recCsv(cfg, list){ function c(v){ v = typeof v === 'boolean' ? (v ? '1' : '0') : String(v); return /[\",\\n]/.test(v) ? '\"' + v.replace(/\"/g, '\"\"') + '\"' : v; } return [cfg.fields.map(function(f){ return c(f.label); }).join(',')].concat(list.map(function(x){ return cfg.fields.map(function(f){ return c(x[f.key]); }).join(','); })).join('\\n') + '\\n'; }"
].join("\n");
var KK_REC_UI = [
  "var KEY = 'kikaku.' + CFG.slug, list = [];",
  "try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(list)) list = []; } catch (e){ list = []; }",
  "function save(){ try { localStorage.setItem(KEY, JSON.stringify(list)); document.getElementById('st').textContent = ''; } catch (e){ document.getElementById('st').textContent = 'この環境では保存できません (閉じると消えます)'; } }",
  "function el(t, a, kids){ var e = document.createElement(t); for (var k in (a || {})){ if (k === 'text') e.textContent = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); } (kids || []).forEach(function(c){ e.appendChild(c); }); return e; }",
  "var form = document.getElementById('f'), inputs = {};",
  "CFG.fields.forEach(function(f){",
  "  var i = f.type === 'text' ? el('textarea', { rows: 2 }) : el('input', { type: f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'bool' ? 'checkbox' : 'text', step: 'any' });",
  "  i.id = 'i_' + f.key; inputs[f.key] = i; form.insertBefore(el('label', { class: f.type === 'bool' ? 'ck' : '' }, f.type === 'bool' ? [i, el('span', { text: f.label })] : [el('span', { text: f.label }), i]), form.lastElementChild);",
  "});",
  "form.addEventListener('submit', function(e){ e.preventDefault(); var raw = {}; CFG.fields.forEach(function(f){ raw[f.key] = f.type === 'bool' ? inputs[f.key].checked : inputs[f.key].value; });",
  "  var n = list.length; list = recAdd(CFG, list, raw); if (list.length === n){ document.getElementById('st').textContent = '何か一つは書いてください'; return; }",
  "  CFG.fields.forEach(function(f){ if (f.type === 'bool') inputs[f.key].checked = false; else inputs[f.key].value = ''; }); save(); draw(); inputs[CFG.fields[0].key].focus(); });",
  "function draw(){",
  "  var q = document.getElementById('q').value, shown = recFilter(CFG, list, q), body = document.getElementById('rows'); body.textContent = '';",
  "  shown.forEach(function(x){ var tr = el('tr'); CFG.fields.forEach(function(f){ var td = el('td', { 'data-l': f.label });",
  "    if (f.type === 'bool'){ var c = el('input', { type: 'checkbox', 'aria-label': f.label, onchange: function(){ list = recToggle(list, x.id, f.key); save(); draw(); } }); c.checked = !!x[f.key]; td.appendChild(c); } else td.textContent = String(x[f.key]);",
  "    if (f.type === 'number') td.className = 'num'; tr.appendChild(td); });",
  "    tr.appendChild(el('td', {}, [el('button', { type: 'button', class: 'del', text: '消す', 'aria-label': '消す', onclick: function(){ list = recRemove(list, x.id); save(); draw(); } })])); body.appendChild(tr); });",
  "  var sums = CFG.fields.filter(function(f){ return f.type === 'number'; }).map(function(f){ return f.label + ' の合計 ' + recSum(shown, f.key); });",
  "  document.getElementById('cnt').textContent = shown.length + ' 件' + (q ? ' (全 ' + list.length + ' 件)' : '') + (sums.length ? ' ・ ' + sums.join(' ・ ') : '');",
  "  document.getElementById('empty').style.display = list.length ? 'none' : 'block';",
  "}",
  "document.getElementById('q').addEventListener('input', draw);",
  "document.getElementById('csv').addEventListener('click', function(){ var a = el('a', { href: URL.createObjectURL(new Blob(['\\ufeff' + recCsv(CFG, list)], { type: 'text/csv' })), download: CFG.slug + '.csv' }); document.body.appendChild(a); a.click(); a.remove(); });",
  "var hr = document.getElementById('head'); CFG.fields.forEach(function(f){ hr.appendChild(el('th', { text: f.label })); }); hr.appendChild(el('th', { text: '' }));",
  "draw();"
].join("\n");
var KK_CSS = "*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Hiragino Sans','Noto Sans JP','Yu Gothic',sans-serif;background:#f6f5f1;color:#1c1b19;line-height:1.6}" +
  "main{max-width:860px;margin:0 auto;padding:16px}h1{font-size:1.4rem;margin:.2em 0}p.lead{color:#5b5952;margin:.2em 0 1em}" +
  ".doc-hit{margin:6px 0;padding:6px 8px;border-left:3px solid #c8a24a;background:rgba(200,162,74,.1);overflow-wrap:anywhere}pre.doc-text{white-space:pre-wrap;overflow-wrap:anywhere;max-height:60vh;overflow:auto;font:inherit;font-size:.92rem}input[type=search]{font:inherit;padding:8px;border:1px solid #9a9689;border-radius:6px;width:100%;box-sizing:border-box}" +
  "form,.card{background:#fff;border:1px solid #d9d6cc;border-radius:8px;padding:12px;margin-bottom:14px}" +
  "label{display:block;margin-bottom:8px}label>span{display:block;font-size:.85rem;color:#5b5952}label.ck{display:flex;gap:8px;align-items:center}label.ck>span{font-size:1rem;color:inherit}" +
  "input[type=text],input[type=number],input[type=date],input[type=search],textarea{width:100%;font:inherit;padding:8px;border:1px solid #b9b5a8;border-radius:6px;background:#fff;color:inherit}" +
  "input[type=checkbox]{width:20px;height:20px}button{font:inherit;padding:8px 16px;border-radius:6px;border:1px solid #1f5f4a;background:#1f5f4a;color:#fff;cursor:pointer;min-height:40px}" +
  "button.sub{background:#fff;color:#1f5f4a}button.del{background:#fff;color:#a23b2a;border-color:#d9b3ab;padding:4px 10px;min-height:32px}" +
  ":focus-visible{outline:3px solid #e0a52e;outline-offset:1px}.bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.bar input{flex:1;min-width:160px}" +
  ".tw{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e6e3da;vertical-align:top;overflow-wrap:anywhere}th{font-size:.85rem;color:#5b5952}td.num{text-align:right;font-variant-numeric:tabular-nums}" +
  "#cnt,#st{font-size:.9rem;color:#5b5952}#st{color:#a23b2a}#empty{color:#5b5952;padding:12px 0}pre{background:#14161c;color:#e6e9ef;padding:12px;border-radius:8px;overflow-x:auto;white-space:pre-wrap;overflow-wrap:anywhere;min-height:6em}" +
  "textarea.prog{font-family:ui-monospace,Menlo,Consolas,monospace;min-height:16em;white-space:pre}footer{color:#77746b;font-size:.8rem;margin-top:18px}" +
  "@media (prefers-color-scheme:dark){body{background:#17181c;color:#ecebe6}form,.card{background:#202227;border-color:#3a3d45}input[type=text],input[type=number],input[type=date],input[type=search],textarea{background:#17181c;border-color:#4a4d57}button.sub,button.del{background:#202227}button.sub{color:#7fd0b3}th,td{border-color:#33363d}p.lead,label>span,th,#cnt,#empty{color:#a9a69c}}";
var KM_CSS = "h2{font-size:1.05rem;margin:0 0 .5em}.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tabs button{background:#fff;color:#1f5f4a}.tabs button[aria-pressed=true]{background:#1f5f4a;color:#fff}" +
  ".card form{border:0;padding:0;margin:0 0 10px;background:none}.cnt,.note,.wnote{font-size:.9rem;color:#5b5952}.note.bad,.wnote.bad,.clock.done{color:#a23b2a}.note.good{color:#1f5f4a}.empty{color:#5b5952;padding:12px 0}tr.total td{font-weight:700;border-top:2px solid #b9b5a8}th.num{text-align:right}" +
  ".big{font-size:2.4rem;font-weight:700;text-align:center;padding:.4em 0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.hist .item,.day-list .item{padding:4px 0;border-bottom:1px solid #e6e3da;overflow-wrap:anywhere}" +
  ".outs{margin-top:8px}.out{display:flex;gap:8px;align-items:baseline;padding:6px 0;border-top:1px solid #e6e3da}.out .k{flex:1;color:#5b5952}.out strong{font-size:1.4rem;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}" +
  ".chart .row{display:grid;grid-template-columns:minmax(4em,9em) 1fr minmax(3em,auto);gap:8px;align-items:center;padding:3px 0}.chart .k{overflow-wrap:anywhere;font-size:.9rem}.chart .track{background:#e6e3da;border-radius:4px;height:18px;overflow:hidden}.chart .bar-fill{display:block;height:100%;background:#1f5f4a}.chart .bar-fill.neg{background:#a23b2a}.chart .v{text-align:right;font-variant-numeric:tabular-nums}" +
  ".cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.cal .wd{text-align:center;font-size:.8rem;color:#5b5952}.cal .d{background:#fff;color:inherit;border-color:#d9d6cc;padding:4px 2px;min-height:52px;display:flex;flex-direction:column;align-items:center}.cal .d small{font-size:.7rem;color:#1f5f4a;min-height:1em}.cal .d.has{border-color:#1f5f4a}.cal .d.today{font-weight:700;text-decoration:underline}.cal .d.sel{background:#dcebe5}.ym{flex:1;text-align:center}" +
  ".count{display:flex;gap:10px;align-items:center;padding:6px 0}.count .k{flex:1}.count strong{font-size:1.6rem;min-width:2.5em;text-align:center;font-variant-numeric:tabular-nums}label.ck.on>span{text-decoration:line-through;color:#77746b}" +
  ".q{font-size:1.15rem}.choices{display:grid;gap:8px;margin-bottom:8px}.choice{text-align:left}.choice.good{background:#1f5f4a;color:#fff}.choice.bad{background:#a23b2a;color:#fff;border-color:#a23b2a}button:disabled{opacity:.75;cursor:default}" +
  ".got{font-size:1.5rem;font-weight:700;padding:.3em 0;overflow-wrap:anywhere;min-height:1.6em}canvas.wave{display:block;width:100%;height:auto;background:#fff;border:1px solid #d9d6cc;border-radius:6px;margin:8px 0}" +
  ".linklog{max-height:14em;overflow:auto;font-size:.8rem}details{margin-top:10px}summary{cursor:pointer;color:#5b5952;padding:6px 0}.part-link .chart{margin-bottom:10px}" +
  ".flash{display:block;width:100%;min-height:8em;font-size:1.6rem;background:#fff;color:inherit;border-color:#b9b5a8;margin-bottom:8px;overflow-wrap:anywhere}.flash.back{background:#dcebe5}[hidden]{display:none!important}" +
  "@media (prefers-color-scheme:dark){.tabs button,.cal .d,.flash{background:#202227;color:#ecebe6;border-color:#4a4d57}.tabs button[aria-pressed=true]{background:#7fd0b3;color:#17181c}.cnt,.note,.empty,.out .k,.cal .wd{color:#a9a69c}.chart .track{background:#33363d}.chart .bar-fill{background:#7fd0b3}.cal .d.sel,.flash.back{background:#2c4a40}.cal .d small,.note.good{color:#7fd0b3}.hist .item,.day-list .item,.out{border-color:#33363d}}";
function kkPage(plan, body, script){
  return "<!doctype html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + kkEsc(plan.name) + "</title>\n<style>" + KK_CSS + (plan.kind === "compose" ? KM_CSS : "") + "</style>\n</head>\n<body>\n<main>\n<h1>" + kkEsc(plan.name) + "</h1>\n" +
    (plan.purpose ? "<p class=\"lead\">" + kkEsc(plan.purpose) + "</p>\n" : "") + body + "\n<footer>" + kkEsc(plan.name) + " " + kkEsc(plan.version) + (plan.author ? " ・ " + kkEsc(plan.author) : "") + " ・ このアプリは端末の中だけで動き、通信しません</footer>\n</main>\n<script>\n" + script + "\n</" + "script>\n</body>\n</html>\n";
}
function kkCfg(plan){ return { slug: plan.slug, name: plan.name, fields: plan.fields || [], program: plan.program || "" }; }
function kkApp(plan, env){
  if (plan.kind === "compose"){
    var cfg = kmResolve(plan, env), br = cfg.screens.some(function(sc){ return sc.parts.some(function(x){ return x.type === "bridge" || x.type === "link"; }); });
    return kkPage(plan, "<div id=\"app\"></div>\n<div id=\"st\" role=\"status\"></div>",
      "\"use strict\";\nvar CFG = " + kkJs(cfg) + ";\n" + (br ? "var HASHI = (function(){\n" + env.hashiSrc + "\nreturn " + KM_HASHI_API + ";\n})();\n" : "var HASHI = null;\n") + KK_REC_CORE + "\n" + env.rtSrc + "\nkmStart(CFG, HASHI);");
  }
  if (plan.kind === "bridge"){
    if (!env || !env.hashiSrc) throw new Error("bridge のアプリには Bada 橋エンジンが要ります");
    return kkPage(plan,
      "<div class=\"card\"><label><span>橋のプログラム (Bada 橋 方言)</span><textarea id=\"p\" class=\"prog\" spellcheck=\"false\" autocapitalize=\"off\"></textarea></label><div class=\"bar\"><button id=\"run\" type=\"button\">実行</button><button id=\"reset\" type=\"button\" class=\"sub\">元に戻す</button><span id=\"st\"></span></div></div>\n<pre id=\"out\" aria-live=\"polite\">「実行」を押すと、二台の機械の間に橋を架け、思考を文字なしで渡します。</pre>",
      "\"use strict\";\nvar CFG = " + kkJs(kkCfg(plan)) + ";\nvar HASHI = (function(){\n" + env.hashiSrc + "\nreturn { hashiInterpret: hashiInterpret, hashiEnv: hashiEnv };\n})();\n" +
      "var p = document.getElementById('p'), out = document.getElementById('out'); p.value = CFG.program;\n" +
      "document.getElementById('reset').addEventListener('click', function(){ p.value = CFG.program; });\n" +
      "document.getElementById('run').addEventListener('click', function(){ out.textContent = '計算中…'; setTimeout(function(){ var t0 = Date.now(), r = HASHI.hashiInterpret(p.value, { env: HASHI.hashiEnv(20261203) }); out.textContent = r.out.join('\\n'); document.getElementById('st').textContent = (r.error ? '誤りがあります' : '完了') + ' (' + (Date.now() - t0) + ' ms)'; }, 30); });");
  }
  return kkPage(plan,
    "<form id=\"f\"><div class=\"bar\"><button type=\"submit\">追加</button><span id=\"st\" role=\"status\"></span></div></form>\n<div class=\"card\"><div class=\"bar\"><input id=\"q\" type=\"search\" placeholder=\"探す\" aria-label=\"探す\"><button id=\"csv\" type=\"button\" class=\"sub\">CSV に書き出す</button></div><div id=\"cnt\"></div><div class=\"tw\"><table><thead><tr id=\"head\"></tr></thead><tbody id=\"rows\"></tbody></table></div><div id=\"empty\">まだ何もありません。上の欄に書いて「追加」を押してください。</div></div>",
    "\"use strict\";\nvar CFG = " + kkJs(kkCfg(plan)) + ";\n" + KK_REC_CORE + "\n" + KK_REC_UI);
}

/* ── 検査 = 論文に書く事実。実際に動かして測る。 ── */
function kkBridgeFacts(program, env, f, check, tag){
    var H = env.hashi, t0 = Date.now(), r = H.hashiInterpret(program, { env: H.hashiEnv(20261203) });
    f.ms = Date.now() - t0; f.log = r.out.join("\n");
    check(tag + "橋のプログラムが誤りなく最後まで動く", !r.error, r.error ? r.out[r.out.length - 1] : r.out.length + " 行の出力");
    var fl = f.log.split("\n"), m, sec = "";
    fl.forEach(function(line){
      if (!/^\s/.test(line)) sec = line.split(/[\s:(]/)[0];
      if ((m = line.match(/^train \d+:.*F = ([0-9.]+)/))) f.rows.push([tag + "較正データ上の忠実度 (訓練後)", m[1]]);
      if (sec === "fidelity"){
        if ((m = line.match(/^\s+橋\s+([0-9.]+)/))) f.rows.push([tag + "未知の思考の平均忠実度: 橋", m[1]]);
        if ((m = line.match(/^\s+文字\s+([0-9.]+)/))) f.rows.push([tag + "未知の思考の平均忠実度: 文字の回線", m[1]]);
        if ((m = line.match(/2\/\(d\+1\) = ([0-9.]+)/))) f.rows.push([tag + "文字の回線の理論上の上限 2/(d+1)", m[1]]);
      }
      if (sec === "task" && (m = line.match(/交信なし\s*([0-9.]+)\s+文字\s*([0-9.]+)\s+橋\s*([0-9.]+)\s+\(当て推量\s*([0-9.]+)\)/))){
        f.rows.push([tag + "引き継ぎ課題の正答率: 交信なし", m[1]], ["引き継ぎ課題の正答率: 文字の回線", m[2]], ["引き継ぎ課題の正答率: 橋", m[3]], ["引き継ぎ課題の正答率: 当て推量", m[4]]);
        check(tag + "橋は引き継ぎ課題を解く (正答率 > 0.95)", parseFloat(m[3]) > 0.95, m[3]);
      }
    });
    var fz = fl.filter(function(x){ return /^frozen [A-Za-z0-9_]+:/.test(x); });
    if (fz.length) check(tag + "訓練の前後で機械の検査和が変わっていない (凍結)", fz.every(function(x){ return /不変 ✓/.test(x); }), fz.length + " 台");
    f.rows.push([tag + "計算にかかった時間", f.ms + " ms"]);
}
function kkRecFacts(cfg, check, tag){
    var core = new Function(KK_REC_CORE + "\nreturn { add: recAdd, remove: recRemove, toggle: recToggle, filter: recFilter, sum: recSum, csv: recCsv };")(), list = [], n = 25;
    function sample(i){ var r = {}; cfg.fields.forEach(function(x){ r[x.key] = x.type === "number" ? i * 10 : x.type === "bool" ? i % 2 === 0 : x.type === "date" ? "2026-01-" + String(1 + i % 28).padStart(2, "0") : x.label + " " + i + (i === 7 ? " \"引用\",改行\nあり" : ""); }); return r; }
    for (var i = 1; i <= n; i++) list = core.add(cfg, list, sample(i));
    check(tag + "追加: " + n + " 件を足すと " + n + " 件になる", list.length === n, list.length + " 件");
    var ids = {}; list.forEach(function(x){ ids[x.id] = 1; });
    check(tag + "番号 (id) が重ならない", Object.keys(ids).length === n);
    check(tag + "空の入力は足されない", core.add(cfg, list, {}).length === n);
    var txt = cfg.fields.filter(function(x){ return x.type === "string" || x.type === "text"; })[0];
    if (txt){ var hit = core.filter(cfg, list, txt.label + " 12"); check(tag + "検索: 「" + txt.label + " 12」で 1 件に絞れる", hit.length === 1, hit.length + " 件"); }
    var num = cfg.fields.filter(function(x){ return x.type === "number"; })[0];
    if (num){ var want = 10 * n * (n + 1) / 2; check(tag + "合計: " + num.label + " の合計が " + want, core.sum(list, num.key) === want, String(core.sum(list, num.key))); }
    var bo = cfg.fields.filter(function(x){ return x.type === "bool"; })[0];
    if (bo){ var before = list[0][bo.key], tg = core.toggle(list, list[0].id, bo.key); check(tag + "切り替え: " + bo.label + " を反転でき、元の表は変わらない", tg[0][bo.key] === !before && list[0][bo.key] === before); }
    var csv = core.csv(cfg, list), recs = csv.replace(/"(?:[^"]|"")*"/g, "Q").split("\n").filter(function(x){ return x; });
    check(tag + "CSV: 見出し 1 行 + " + n + " 行 (引用符・改行を含む値も 1 件として書ける)", recs.length === n + 1, recs.length + " 行");
    var rm = core.remove(list, list[3].id); check(tag + "削除: 1 件消すと " + (n - 1) + " 件", rm.length === n - 1 && list.length === n);
    return { list: list, rows: [[tag + "項目の数", String(cfg.fields.length)], [tag + "検査に使った記録", n + " 件"], [tag + "CSV の大きさ", csv.length + " 文字"]] };
}
/* 組み立てのアプリ: 部品ごとに、中核の関数を実際に動かして確かめる */
function kmSample(i){ var n = i.name + " " + i.unit; return i.def !== undefined ? i.def : i.type === "text" ? "あ" : /cm|身長/.test(n) ? 170 : /kg|体重/.test(n) ? 65 : /人/.test(n) ? 3 : /%|率|利/.test(n) ? 10 : /年/.test(n) ? 5 : /円|金|額|合計|税抜|借入/.test(n) ? 12000 : /時間|日|回/.test(n) ? 4 : 12; }
function kmFacts(plan, env, f, check){
  var C = kmCore(env), cfg = kmResolve(plan, env), lists = {}, n = 0, kinds = {};
  f.cfg = cfg; f.untested = [];
  cfg.screens.forEach(function(sc){ sc.parts.forEach(function(p){ n++; kinds[p.type] = 1; if (p.type === "record") lists[p.id] = kkRecFacts(p, check, "記録「" + sc.title + "」— ", f).list; }); });
  cfg.screens.forEach(function(sc){ sc.parts.forEach(function(p){
    var tag = KM_PARTS[p.type][0] + "「" + (p.title || sc.title) + "」— ", list, g, tot;
    if (p.type === "record") f.rows.push([tag + "項目", p.fields.map(function(x){ return x.label + ":" + x.type; }).join(", ")]);
    else if (p.type === "agg" || p.type === "chart"){
      list = lists[p.src]; g = C.group(list, p.val, p.by); tot = g.reduce(function(a, r){ return a + r.v; }, 0);
      var want = p.val ? C.sum(list, p.val) : list.length;
      check(tag + p.valLabel + " を " + p.byLabel + " ごとに分けても、足すと全体 (" + want + ") に戻る", Math.abs(tot - want) < 1e-6 && g.reduce(function(a, r){ return a + r.n; }, 0) === list.length, g.length + " 組・計 " + C.fmt(tot));
    } else if (p.type === "cal"){
      var mo = C.month(2026, 1), cnt = 0; for (var d = 1; d <= mo.days; d++) cnt += lists[p.src].filter(function(x){ return x[p.key] === C.ymd(2026, 1, d); }).length;
      check(tag + "暦: 2024 年 2 月は 29 日・2026 年 2 月は 28 日・2026 年 1 月 1 日は木曜", C.month(2024, 2).days === 29 && C.month(2026, 2).days === 28 && mo.lead === 4);
      check(tag + "検査用の 25 件が 2026 年 1 月の各日に漏れなく載る", cnt === lists[p.src].length, cnt + " 件");
    } else if (p.type === "calc"){
      var raw = {}; p.inputs.forEach(function(i){ raw[i.name] = String(kmSample(i)); });
      var outs = C.calc(p, raw), blank = C.calc(p, {}), given = p.inputs.map(function(i){ return i.name + "=" + raw[i.name]; }).join(", ");
      check(tag + "式がすべて計算できる (入力例 " + given + ")", outs.every(function(o){ return o.value !== null; }), outs.map(function(o){ return o.name + " = " + C.fmt(o.value) + (o.unit ? " " + o.unit : ""); }).join(" ／ "));
      if (p.inputs.some(function(i){ return i.def === undefined && i.type !== "text"; })) check(tag + "入力が空のあいだは答えを出さない (誤った値を見せない)", blank.some(function(o){ return o.value === null; }));
      outs.forEach(function(o){ f.rows.push([tag + o.name + " (" + given + ")", C.fmt(o.value) + (o.unit ? " " + o.unit : "")]); });
    } else if (p.type === "dentaku") check(tag + "式の計算: (1200 + 800) * 1.1 = 2200、2 ^ 10 = 1024、割り算の優先", C.fmt(C.ev(C.parse("(1200 + 800) * 1.1"), {})) === "2200" && C.ev(C.parse("2 ^ 10"), {}) === 1024 && C.ev(C.parse("1 + 6 / 3"), {}) === 3);
    else if (p.type === "timer") check(tag + "時間の読み取り: " + p.secs.map(function(x){ return C.clock(x); }).join("・"), p.secs.every(function(x){ return x > 0; }) && C.dur("1分30秒") === 90 && C.clock(3725) === "1:02:05", p.secs.join("・") + " 秒");
    else if (p.type === "quiz"){
      check(tag + p.items.length + " 問: どの問いも正解が正解と判定され、誤答は正解と判定されない", p.items.every(function(q){ return C.quizOk(q, " " + q.a + " ") && q.wrong.every(function(w){ return !C.quizOk(q, w); }); }));
      var all = p.items.map(function(_, i){ return i; }), sh = C.shuffle(all, C.rng(7)).slice().sort(function(a, b){ return a - b; });
      check(tag + "出題の順を混ぜても問題が欠けない・重ならない", sh.join() === all.join());
      f.rows.push([tag + "問題の数 (選択式 / 記述式)", p.items.filter(function(q){ return q.wrong.length; }).length + " / " + p.items.filter(function(q){ return !q.wrong.length; }).length]);
    } else if (p.type === "card"){
      var ids = p.items.map(function(_, i){ return i; }); check(tag + p.items.length + " 枚: 混ぜても欠けない・重ならない", C.shuffle(ids, C.rng(3)).slice().sort(function(a, b){ return a - b; }).join() === ids.join());
    } else if (p.type === "lot"){
      var r = C.rng(11), seen = {}, okAll = true; for (var k = 0; k < 2000; k++){ var v = p.items[Math.floor(r() * p.items.length)]; if (p.items.indexOf(v) < 0) okAll = false; seen[v] = 1; }
      check(tag + "2000 回 引いて、並べた " + p.items.length + " 個のどれもが出る (外のものは出ない)", okAll && Object.keys(seen).length === p.items.filter(function(x, i, a){ return a.indexOf(x) === i; }).length);
    } else if (p.type === "bridge") kkBridgeFacts(p.program, env, f, check, tag);
    else if (p.type === "link"){
      kkBridgeFacts(p.program, env, f, check, tag);
      /* 二台の端末: 送り手の端末が考えを波束にし、受け手の端末 (別の環境) が読み込んで橋で渡して読む */
      var HH = new Function(env.hashiSrc + "\nreturn " + KM_HASHI_API + ";")(), su = C.linkSplit(p.program).setup, e1 = HH.hashiEnv(20261203), e2 = HH.hashiEnv(20261203);
      HH.hashiInterpret(su, { env: e1 }); HH.hashiInterpret(su, { env: e2 });
      if (e1.bridge && e2.bridge){
        var nq = e1.machines[e1.from].n, dd = 1 << nq, hit = 0, tot = 0, bytes = 0, rt = true, bad = "";
        for (var rep2 = 0; rep2 < 5; rep2++) for (var sv = 0; sv < dd; sv++){
          var bitsS = HH.bitsOf(sv, nq); HH.hashiInterpret("secret " + e1.from + " " + bitsS, { env: e1 });
          var buf = HH.encodeFrame({ kind: HH.K_THOUGHT, n: nq, seq: 0, total: 1, v: e1.machines[e1.from].h }); bytes = buf.byteLength;
          var back = HH.decodeFrame(buf, 0); if (!back.ok || Math.abs(HH.cvFid(back.v, e1.machines[e1.from].h) - 1) > 1e-12) rt = false;
          bad = C.linkLoad(HH, e2, buf); HH.hashiInterpret("send " + e2.from + " -> " + e2.to + " via bridge\n" + e2.to + ": head\n" + e2.to + ": measure", { env: e2 });
          tot++; if (!bad && e2.lastMeasure.bits === bitsS) hit++;
        }
        var broken = new Uint8Array(HH.encodeFrame({ kind: HH.K_THOUGHT, n: nq, seq: 0, total: 1, v: e1.machines[e1.from].h })); broken[20] ^= 255;
        check(tag + "波束: 書き出して読み戻すと状態が一致し、壊れた波束は検査和で弾かれる", rt && !HH.decodeFrame(broken.buffer, 0).ok, bytes + " バイト");
        check(tag + "二台の端末: 送り手の波束を受け手が読み込み、橋で渡して読むと考えが届く (全 " + dd + " 通り × 5 回、正答率 > 0.9)", hit / tot > 0.9, hit + " / " + tot);
        f.rows.push([tag + "波束の大きさ (" + nq + " 量子ビットの思考 1 個)", bytes + " バイト"], [tag + "端末をまたいだ受け渡しの正答", hit + " / " + tot]);
        /* 思念波: 送り手の端末が文章を波形 (WAV) にし、受け手の端末が波形から読む */
        var sent = p.message || "こんにちは", chs = C.textChunks(sent, nq), sts = C.thoughts(HH, e1, chs, p.reps), wavBuf = C.wav(C.waveEncode(sts)), back2 = C.waveDecode(C.wavRead(wavBuf), dd), worst = 1;
        back2.forEach(function(v, i){ worst = Math.min(worst, HH.cvFid(v, sts[i])); });
        var heard = C.chunksText(C.receive(HH, e2, back2, p.reps, "bridge")), viaText = C.chunksText(C.receive(HH, e2, back2, p.reps, "text")), raw = new Uint8Array(wavBuf), needle = new TextEncoder().encode(sent), found = false;
        for (var o1 = 44; o1 + needle.length <= raw.length && !found; o1++){ found = true; for (var o2 = 0; o2 < needle.length; o2++) if (raw[o1 + o2] !== needle[o2]){ found = false; break; } }
        check(tag + "思念波: 波形 (16 ビットの WAV) にしても隠れ状態が戻る (忠実度 > 0.9999)", back2.length === sts.length && worst > 0.9999, "最小 " + worst.toFixed(6));
        check(tag + "思念波: 別の端末が波形から読むと、文章「" + sent + "」がそのまま届く", heard === sent, "読み「" + heard + "」");
        check(tag + "思念波: 波形の中に文章の文字列は入っていない", !found);
        check(tag + "文字の回線 (観測して単語にする) では同じ文章は届かない", viaText !== sent, "読み「" + viaText.slice(0, 24).replace(/[^\u0020-\u007e\u3000-\u30ff\u4e00-\u9fff]/g, "?") + "」");
        f.rows.push([tag + "思念波: 文章「" + sent + "」のかけら × 繰り返し", chs.length + " × " + p.reps + " = " + sts.length + " 波"], [tag + "思念波の長さ", (sts.length * C.WAVE_N / C.WAVE_RATE).toFixed(2) + " 秒 (" + wavBuf.byteLength + " バイトの WAV)"], [tag + "思念波: 波形から戻した隠れ状態の忠実度 (最小)", worst.toFixed(6)]);
        /* 空中: スピーカーの音がマイクに入るまでを模擬する (遅れ・反響・こもり・雑音・二台の時計のずれ) */
        var rs = 16000, rr = 14700, airW = C.airEncode(sts, rs), ratio = rs / rr * (1 + 120e-6), lead = Math.round(0.4 * rr), an = Math.floor(airW.length / ratio), rec = new Float32Array(lead + an + rr / 2 | 0), rnd = C.rng(7), eco = Math.round(0.007 * rr), lp = 0, ai;
        for (ai = 0; ai < an; ai++){ var ax = ai * ratio, aj = Math.floor(ax), af = ax - aj; rec[lead + ai] = (airW[aj] || 0) * (1 - af) + (airW[aj + 1] || 0) * af; }
        for (ai = rec.length - 1; ai >= eco; ai--) rec[ai] += 0.35 * rec[ai - eco];
        for (ai = 0; ai < rec.length; ai++){ lp += 0.6 * (rec[ai] - lp); rec[ai] = 0.2 * lp + 0.004 * (rnd() + rnd() + rnd() - 1.5); }
        var airR = C.airDecode(rec, rr, dd), airWorst = 1, airHeard = ""; airR.states.forEach(function(v, i){ if (sts[i]) airWorst = Math.min(airWorst, HH.cvFid(v, sts[i])); });
        if (airR.states.length === sts.length) airHeard = C.chunksText(C.receive(HH, e2, airR.states, p.reps, "bridge"));
        var silent = false; try { C.airDecode(new Float32Array(rr * 2).map(function(){ return 0.01 * (rnd() - 0.5); }), rr, dd); } catch (eAir){ silent = true; }
        var cutR = C.airDecode(rec.subarray(0, Math.round(rec.length * 0.6)), rr, dd);
        check(tag + "空中: 途中で切れた音は、終わりの合図が無いので、切れたと分かる", airR.complete === true && cutR.complete === false, "全体 " + airR.states.length + " 波・途中まで " + cutR.states.length + " 波");
        check(tag + "空中 (模擬): 遅れ・反響・こもり・雑音・時計のずれ (120 ppm) を通しても隠れ状態が戻る (忠実度 > 0.95)", airR.states.length === sts.length && airWorst > 0.95, airR.states.length + " 波、最小 " + airWorst.toFixed(4));
        check(tag + "空中 (模擬): 別の端末がマイクの音から読むと、文章「" + sent + "」がそのまま届く", airHeard === sent, "読み「" + airHeard.slice(0, 24) + "」");
        check(tag + "空中: 合図の無い雑音だけの音は、思念波として読まない", silent);
        f.rows.push([tag + "空中の思念波の長さ", (airW.length / rs).toFixed(1) + " 秒 (波 1 個 0.048 秒)"], [tag + "空中 (模擬) で戻した隠れ状態の忠実度 (最小)", airWorst.toFixed(4)]);
      }
    } else if (p.type === "doc"){
      var dq = cfg.screens.map(function(s2){ return s2.parts.filter(function(x){ return x.id === p.id; })[0]; }).filter(Boolean)[0], dl = "", dch = 0;
      dq.docs.forEach(function(d){ dch += d.text.length; d.text.split("\n").forEach(function(l){ if (!dl && l.trim().length >= 4) dl = l.trim(); }); });
      var dw = dl.slice(0, 4), dh = C.docFind(dq.docs, dw, 100), dn = C.docFind(dq.docs, "\u0001無い言葉\u0001", 100), du = C.docFind(dq.docs, dw.toUpperCase() + "  " + dw.toLowerCase(), 5);
      check(tag + "資料にある言葉「" + dw + "」を探すと、その行が見つかる", !dl || (dh.total >= 1 && dh.hits[0].text.indexOf(dw) >= 0), dh.total + " 行");
      check(tag + "資料に無い言葉は見つからず、大文字と小文字を区別せず、空白で区切った言葉をどれも含む行を探す", dn.total === 0 && (!dl || du.total === dh.total));
      f.rows.push([tag + "中に持つ資料", dq.docs.length + " 件、" + dch + " 文字" + (dq.cut ? " (30 万文字で切った)" : "")]);
    } else f.untested.push(KM_PARTS[p.type][0] + "「" + (p.title || sc.title) + "」");
  }); });
  f.rows.unshift(["画面の数", String(cfg.screens.length)], ["部品の数", n + " (" + Object.keys(kinds).map(function(k){ return KM_PARTS[k][0]; }).join("・") + ")"]);
}
function kkFacts(plan, html, env){
  var f = { bytes: html.length, lines: html.split("\n").length, checks: [], rows: [], log: "" };
  function check(name, ok, detail){ f.checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  var sc = html.match(/<script>\n([\s\S]*)\n<\/script>/);
  var syn = true; try { new Function(sc[1]); } catch (e){ syn = false; }
  check("アプリのスクリプトが構文として正しい", syn);
  check("外部のファイルを読み込まない (一枚で完結)", !/<script[^>]+src=|<link[^>]+href=|https?:\/\//i.test(html));
  if (plan.kind === "compose") kmFacts(plan, env, f, check);
  else if (plan.kind === "record"){
    f.rows = kkRecFacts(kkCfg(plan), check, "").rows;
  } else {
    kkBridgeFacts(plan.program, env, f, check, "");
  }
  f.passed = f.checks.filter(function(c){ return c.ok; }).length;
  return f;
}

/* ── APK / EXE / Ubuntu のビルド一式 ── */
function kkKit(plan){
  var id = plan.slug.replace(/[^a-z0-9]/g, ""), prod = "Kikaku" + id.charAt(0).toUpperCase() + id.slice(1), files = {};
  if (!/^[a-z]/.test(id)) id = "app" + id;
  var desc = (plan.name + " — " + (plan.purpose || "")).slice(0, 180);
  var air = plan.kind === "compose" && (plan.screens || []).some(function(s){ return (s.parts || []).some(function(p){ return p.type === "link"; }); }); /* 交信はマイクを使う */
  files["cordova/config.xml"] = "<?xml version='1.0' encoding='utf-8'?>\n<widget id=\"io.github.kikaku." + id + "\" version=\"" + plan.version + "\" xmlns=\"http://www.w3.org/ns/widgets\"" + (air ? " xmlns:android=\"http://schemas.android.com/apk/res/android\"" : "") + ">\n  <name>" + prod + "</name>\n  <description>" + kkEsc(desc) + "</description>\n  <content src=\"index.html\" />\n  <preference name=\"android-minSdkVersion\" value=\"24\" />\n  <preference name=\"Orientation\" value=\"default\" />\n" + (air ? "  <plugin name=\"cordova-plugin-android-permissions\" spec=\"1.1.5\" />\n" : "") + "  <platform name=\"android\">\n" + (air ? "    <config-file target=\"AndroidManifest.xml\" parent=\"/*\">\n      <uses-permission android:name=\"android.permission.RECORD_AUDIO\" />\n      <uses-permission android:name=\"android.permission.MODIFY_AUDIO_SETTINGS\" />\n    </config-file>\n" : "") + "    <preference name=\"AndroidXEnabled\" value=\"true\" />\n  </platform>\n</widget>\n";
  files["electron/package.json"] = JSON.stringify({ name: "kikaku-" + plan.slug, productName: prod, version: plan.version, description: desc, author: plan.author || "unknown", homepage: plan.homepage || "https://example.com/" + plan.slug, license: "MIT", main: "main.js",
    scripts: { start: "electron .", dist: "electron-builder --win --x64", "dist:linux": "electron-builder --linux --x64" },
    devDependencies: { electron: "^31.0.0", "electron-builder": "^24.13.3" },
    build: { appId: "io.github.kikaku." + id, productName: prod, publish: null, files: ["main.js", "package.json"], extraResources: [{ from: "../www", to: "www" }], directories: { output: "dist" },
      win: { target: ["nsis", "portable"], artifactName: prod + "-${version}-${arch}.${ext}" }, nsis: { oneClick: false, allowToChangeInstallationDirectory: true }, portable: { artifactName: prod + "-${version}-portable.${ext}" },
      linux: { target: ["AppImage", "deb"], category: "Utility", artifactName: prod + "-${version}-${arch}.${ext}", maintainer: plan.author || "unknown" } } }, null, 2) + "\n";
  files["electron/main.js"] = "/* " + plan.name.replace(/\*\//g, "") + " — Electron ラッパー。www/index.html を読み込むだけ (通信しない) */\nconst { app, BrowserWindow } = require(\"electron\");\nconst path = require(\"path\");\nfunction createWindow(){\n  const win = new BrowserWindow({ width: 980, height: 820, title: " + JSON.stringify(plan.name) + ", webPreferences: { contextIsolation: true, nodeIntegration: false } });\n  win.setMenuBarVisibility(false);\n  win.webContents.setWindowOpenHandler(function(){ return { action: \"deny\" }; });\n  win.loadFile(app.isPackaged ? path.join(process.resourcesPath, \"www\", \"index.html\") : path.join(__dirname, \"..\", \"www\", \"index.html\"));\n}\napp.whenReady().then(createWindow);\napp.on(\"window-all-closed\", function(){ if (process.platform !== \"darwin\") app.quit(); });\n";
  files[".github/workflows/build.yml"] = [
    "name: Build " + prod + " (Android APK + Windows EXE + Ubuntu)", "",
    "# main への push・v* タグ・手動実行でビルドする。成果物は Actions のアーティファクトに、", "# v* タグのときは GitHub Release にも付く。", "",
    "on:", "  workflow_dispatch:", "  push:", "    branches: [main]", "    tags: ['v*']", "", "permissions:", "  contents: write", "", "jobs:",
    "  android-apk:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: actions/setup-java@v4", "        with: { distribution: temurin, java-version: '17' }",
    "      - uses: actions/setup-node@v4", "        with: { node-version: 20 }", "      - uses: android-actions/setup-android@v3", "        with: { packages: '' }",
    "      - name: Android SDK packages", "        run: |", "          yes | sdkmanager --licenses > /dev/null 2>&1 || true", "          sdkmanager \"platform-tools\" \"platforms;android-33\" \"build-tools;33.0.2\"",
    "      - name: Pin Gradle 7.6.4 (cordova-android 12 needs Gradle 7.x)", "        run: |", "          curl -sSL https://services.gradle.org/distributions/gradle-7.6.4-bin.zip -o \"$HOME/gradle.zip\"", "          unzip -q \"$HOME/gradle.zip\" -d \"$HOME/gradle-dist\"", "          echo \"$HOME/gradle-dist/gradle-7.6.4/bin\" >> \"$GITHUB_PATH\"", "          echo \"CORDOVA_ANDROID_GRADLE_DISTRIBUTION_URL=https://services.gradle.org/distributions/gradle-7.6.4-bin.zip\" >> \"$GITHUB_ENV\"",
    "      - name: Build debug APK (Cordova)", "        run: |", "          npm install -g cordova@12.0.0", "          cordova create cordova-build io.github.kikaku." + id + " " + prod, "          cp cordova/config.xml cordova-build/config.xml", "          rm -rf cordova-build/www && cp -r www cordova-build/www",
    "          cd cordova-build", "          cordova platform add android@12.0.1", "          cordova build android --debug", "          mkdir -p ../out && cp platforms/android/app/build/outputs/apk/debug/*.apk ../out/" + plan.slug + "-debug.apk",
    "      - uses: actions/upload-artifact@v4", "        with: { name: android-apk, path: out/*.apk }",
    "      - if: startsWith(github.ref, 'refs/tags/')", "        uses: softprops/action-gh-release@v2", "        with: { files: out/*.apk }",
    "  windows-exe:", "    runs-on: windows-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: actions/setup-node@v4", "        with: { node-version: 20 }",
    "      - name: Build EXE (Electron)", "        working-directory: electron", "        run: |", "          npm install", "          npm run dist",
    "      - uses: actions/upload-artifact@v4", "        with: { name: windows-exe, path: electron/dist/*.exe }",
    "      - if: startsWith(github.ref, 'refs/tags/')", "        uses: softprops/action-gh-release@v2", "        with: { files: electron/dist/*.exe }",
    "  ubuntu-app:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: actions/setup-node@v4", "        with: { node-version: 20 }",
    "      - name: Build AppImage + deb (Electron)", "        working-directory: electron", "        run: |", "          npm install", "          npm run dist:linux",
    "      - uses: actions/upload-artifact@v4", "        with:", "          name: ubuntu-app", "          path: |", "            electron/dist/*.AppImage", "            electron/dist/*.deb",
    "      - if: startsWith(github.ref, 'refs/tags/')", "        uses: softprops/action-gh-release@v2", "        with:", "          files: |", "            electron/dist/*.AppImage", "            electron/dist/*.deb", ""].join("\n");
  return files;
}

/* ── 論文: ブロックの並び → md / tex / html ── */
function kmPaperBlocks(plan, facts, voice){
  var B = [], today = new Date().toISOString().slice(0, 10), cfg = facts.cfg, allOk = facts.passed === facts.checks.length, un = plan.unbuilt || [], n = 2;
  function h(t){ B.push({ h: t }); } function p(t){ B.push({ p: t }); } function ul(a){ B.push({ ul: a }); } function table(head, rows){ B.push({ table: { head: head, rows: rows } }); } function code(t){ B.push({ code: t }); }
  var parts = []; cfg.screens.forEach(function(sc){ sc.parts.forEach(function(x){ parts.push([sc.title, KM_PARTS[x.type][0] + (x.title ? "「" + x.title + "」" : ""), KM_PARTS[x.type][1]]); }); });
  var kinds = parts.map(function(x){ return x[1].replace(/「.*/, ""); }).filter(function(x, i, a){ return a.indexOf(x) === i; });
  var meta = { title: plan.name + ": 企画書の記述から画面と部品を組み立てる、端末内で完結するアプリケーションの設計と実装", author: plan.author || "(著者名を plan.md の「作者:」に書いてください)", date: today,
    abstract: "「" + plan.name + "」は、" + cfg.screens.length + " 枚の画面と " + parts.length + " 個の部品 (" + kinds.join("・") + ") からなるアプリケーションである。画面と部品は企画書に一行ずつ書かれており、アプリはその記述のとおりに組み立てられる。本稿は企画から設計、実装、検査までを記す。アプリ本体は外部に依存しない一枚の HTML (" + facts.bytes + " 文字) で、同じ本体から Android の APK、Windows の EXE、Ubuntu の AppImage・deb を作る構成を示す。画面に触らない中核の関数を生成時に実行し、" + facts.checks.length + " 項目の検査のうち " + facts.passed + " 項目に合格した。" + (un.length ? "企画にあった要望のうち " + un.length + " 件は作れず、本文に明記した。" : "") };
  h("1. はじめに");
  p("企画の原文は次のとおりである: " + (plan.source || plan.purpose || "(要望の文は書かれていない。参考文献から組み立てた)") + (plan.users ? " 想定する利用者は " + plan.users + " である。" : "") + " ── 本アプリは通信を一切行わず、入力した内容を端末の中にだけ置く。");
  if (voice.id === "claude"){
    h("2. 前提と範囲"); n = 3;
    p("本稿が扱う範囲と、扱わないことを先に述べる。");
    ul(["扱う: 一台の端末の中で動く、表 1 の画面と部品。", "扱わない: 複数の端末の間の同期、利用者の認証、通信を使う機能。" + (un.length ? "企画にあった次の要望は作っていない: " + un.join("、") + "。" : ""), "検査は中核の関数に対するもので、画面の操作を通した確認と、利用者による評価は行っていない。"]);
  }
  h(n + ". 設計"); n++;
  p("アプリは画面 (タブ) の並びで、各画面に部品が上から並ぶ。表 1 に構成を示す。企画書ではこれが「## 画面: 題」と「- 部品: 引数」の行として書かれており、行を書き換えて作り直すと構成が変わる。");
  table(["画面", "部品", "役割"], parts);
  p("企画書の該当部分は次のとおりである。");
  code(kmSpecMd(plan.screens).join("\n").replace(/\n+$/, ""));
  var links = []; cfg.screens.forEach(function(sc){ sc.parts.forEach(function(x){ if (x.type === "link" || x.type === "bridge") links.push(x); }); });
  if (links.length){
    p("交信の部分は次の考え方による。機械は n 量子ビットのレジスタと、種から決まる固有のユニタリ U を持つ。意味 |x⟩ は機械の中で隠れ状態 U|x⟩ として存在する。文字の回線は、送り手が状態を観測して単語にし、受け手がその単語を埋め込み直すものである。橋は Rz・Ry・Rz と CNOT の層からなるパラメータ付きの回路 W(θ) で、同じ刺激に対する両機の隠れ状態の対だけを見て、忠実度が上がるように θ を調整する。二台の U には触れない。端末をまたぐときは、隠れ状態の振幅を数値だけのバイト列 (波束) にして渡す。文章を渡すときは、文章を n ビットずつのかけらに分け、かけらごとに送り手が位相に刻んだ隠れ状態 (複素振幅 d = 2^n 個) を、d 本の搬送波の振幅と位相に載せた連続の波形 (本稿では思念波と呼ぶ。1 かけら 128 標本、8000 Hz) にして渡す。受け手は波形を搬送波ごとに分けて (離散フーリエ変換) 隠れ状態を取り戻し、橋に通して読む。回線を流れるのは波形だけで、文章の文字も、その符号の 0/1 の列も流れない。同じかけらを奇数回送って多いものを採る。スピーカーとマイクで空中を渡すときは、同じ隠れ状態を 1375 Hz から 2031 Hz の d 本の音に載せ (波 1 個は前置き 16 ms と本体 32 ms)、先頭に始まりの合図 (1000 Hz から 2500 Hz へ滑る音) と既知の基準の波 2 個を、最後に終わりの合図の波 1 個を置く。受け手は合図との相関で始まりを見つけ、基準の波から通り道 (スピーカー・部屋・マイク) の周波数ごとの癖を測り、どの波にも添えた 2 本の目印の音から二台の時計のずれを波ごとに直す。生成時の検査はこの通り道の模擬 (遅れ・反響・こもり・雑音・時計のずれ) で行っており、本物の空気を通した検査ではない。「思念波」は波形で渡すことからの呼び名であり、脳波などの生体の信号とは関係がない。この考え方は Mostik が公表した「モデル同士を文字を介さずに交信させる」という方針に着想を得ているが、同社の方式の詳細は公開されておらず、本稿の実装はそれとは独立のものである。機械は古典計算機の上の厳密な模擬であり、実機の量子計算機や大規模な言語モデルではない。実行したプログラムは次のとおりである。");
    code(links[0].program.replace(/\n+$/, ""));
  }
  p("記録・式の計算・集計・暦・出題などの処理は、画面から切り離した関数 (中核) として書いた。式は構文木に直してから計算し、文字列をそのまま実行すること (eval) はしない。入力した内容は端末の保存領域 (localStorage) に置く。保存できない環境でも動き、その旨を表示する。");
  h(n + ". 実装"); n++;
  p("アプリ本体は一枚の HTML で、" + facts.bytes + " 文字、" + facts.lines + " 行である。スタイルとスクリプトを内に持ち、外部のファイルを読み込まない。この一枚を三つの形に包む。");
  table(["配布の形", "包み方", "作るもの"], [["Android", "Cordova (cordova/config.xml)", "APK"], ["Windows 10/11", "Electron (electron/)", "インストーラ EXE・ポータブル EXE"], ["Ubuntu", "Electron (electron/)", "AppImage・deb"]]);
  p("ビルドは同梱の .github/workflows/build.yml が GitHub Actions の上で行う。本稿の執筆時点で確かめたのはビルド一式の生成までであり、各パッケージを実機に入れて動かす確認は含まない。");
  h(n + ". 検査"); n++;
  p("中核の関数に対して次の検査をその場で実行した。" + facts.checks.length + " 項目のうち " + facts.passed + " 項目に合格した" + (allOk ? "。" : " (不合格の項目がある。下の表を参照)。"));
  table(["検査", "結果", "補足"], facts.checks.map(function(c){ return [c.name, c.ok ? "合格" : "不合格", c.detail]; }));
  if (facts.rows.length) table(["量", "値"], facts.rows);
  if (facts.log){ p("橋のプログラムの実行の記録 (抜粋) を次に示す。"); code(facts.log.split("\n").slice(0, 40).join("\n")); }
  if (facts.untested.length) p("次の部品は画面の操作だけからなり、中核の関数を持たないため、上の検査の対象に入っていない: " + facts.untested.join("、") + "。");
  h(n + ". " + (voice.id === "claude" ? "限界" : "考察")); n++;
  ul(["入力した内容は一台の端末の保存領域にあり、端末やアプリのデータを消すと失われる。", "検査は中核の関数の正しさを見るもので、実機での画面の操作、多数の記録での速さ、利用者での使いやすさは測っていない。", "部品は決まった種類 (" + Object.keys(KM_PARTS).map(function(k){ return KM_PARTS[k][0]; }).join("・") + ") に限られ、その組み合わせで表せないものは作れない。"]
    .concat(un.length ? ["企画にあった次の要望は作れなかった: " + un.join("、") + "。"] : []));
  h(n + ". おわりに");
  p("企画の文章から画面と部品を読み取り、端末内で完結するアプリと、三つの配布の形のビルド一式を作った。次の課題は、実機での確認と、利用者に使ってもらっての評価である。");
  h("付記");
  p((plan.report ? "本アプリの企画は、投稿された資料" + plan.report + "を会議 (Bada w9 の中の決まった手順による読み取りと、要望との突き合わせ) にかけて立てた。採用した手がかりと見送ったものは会議録 (kaigi.md) に記した。資料の内容の正しさは本稿では確かめていない。" : "") + "本稿は企画書 (plan.md) から " + voice.name + " が自動で組み立てた草稿である。" + voice.name + " は Bada w9 の中で動く決まった手順のプログラムで、文中の数値と検査結果は生成時に実際に計算したものだが、背景の記述や考察は雛形に基づく。投稿や提出の前に、著者が内容を確かめ、先行研究の調査と参考文献を加える必要がある (本稿は参考文献を挙げていない)。生成日 " + today + "。");
  return { meta: meta, blocks: B };
}
function kkPaperBlocks(plan, facts, voice){
  if (plan.kind === "compose") return kmPaperBlocks(plan, facts, voice);
  var B = [], rec = plan.kind === "record", today = new Date().toISOString().slice(0, 10);
  function h(t){ B.push({ h: t }); } function p(t){ B.push({ p: t }); } function ul(a){ B.push({ ul: a }); } function table(head, rows){ B.push({ table: { head: head, rows: rows } }); } function code(t){ B.push({ code: t }); }
  var title = rec ? plan.name + ": 端末内で完結する記録管理アプリケーションの設計と実装" : plan.name + ": 凍結した二台の機械の間で、文字を介さずに状態を渡す橋の実装と測定";
  var allOk = facts.passed === facts.checks.length;
  var abs = rec
    ? "「" + plan.name + "」は、" + plan.fields.map(function(f){ return f.label; }).join("・") + " の " + plan.fields.length + " 項目からなる記録を、端末の中だけで追加・検索・集計・書き出しできるアプリケーションである。本稿は企画から設計、実装、検査までを記す。アプリ本体は外部に依存しない一枚の HTML (" + facts.bytes + " 文字) で、同じ本体から Android の APK、Windows の EXE、Ubuntu の AppImage・deb を作る構成を示す。中核の処理は画面から切り離した純粋な関数として書き、" + facts.checks.length + " 項目の検査のうち " + facts.passed + " 項目に合格した。"
    : "二台の機械がそれぞれ固有の凍結した変換を持つとき、一方の内部状態を他方が解釈できる状態へ写す小さな「橋」だけを訓練すれば、文字に直さずに考えかけの状態を渡せる。本稿はこの考え方を量子レジスタの上で定式化したプログラムをアプリケーションとしてまとめ、その場で実行して得た数値を報告する。" + (facts.rows.length ? "主な結果は表 1 のとおりである。" : "") + "検査は " + facts.checks.length + " 項目のうち " + facts.passed + " 項目に合格した。";
  var meta = { title: title, author: plan.author || "(著者名を plan.md の「作者:」に書いてください)", date: today, abstract: abs };
  h("1. はじめに");
  p(rec ? "企画の原文は次のとおりである: " + (plan.source || plan.purpose || "(要望の文は書かれていない。参考文献から組み立てた)") + (plan.users ? " 想定する利用者は " + plan.users + " である。" : "") + " ── 記録を付ける道具は多いが、通信を前提とするものは、圏外では使えず、記録が端末の外に出る。本アプリは通信を一切行わず、記録を端末の中にだけ置く。"
        : "企画の原文は次のとおりである: " + (plan.source || plan.purpose || "(要望の文は書かれていない。参考文献から組み立てた)") + " ── 機械どうしが言葉でやりとりすると、内部状態はいったん観測されて単語になり、重ね合わせの情報が失われる。橋はこの観測を挟まない。この考え方は Mostik が公表した「モデル同士を文字を介さずに交信させる」という方針に着想を得ているが、同社の方式の詳細は公開されておらず、本稿の実装はそれとは独立のものである。");
  if (voice.id === "claude"){
    h("2. 前提と範囲");
    p("本稿が扱う範囲と、扱わないことを先に述べる。");
    ul(rec ? ["扱う: 一台の端末の中での記録の追加・削除・検索・数値の合計・CSV への書き出し。", "扱わない: 複数の端末の間の同期、利用者の認証、記録の暗号化。", "検査は中核の関数に対するもので、利用者による評価 (使いやすさの調査) は行っていない。"]
           : ["扱う: 小さな量子レジスタ (数量子ビット) を古典計算機の上で厳密に模擬した実験。", "扱わない: 実機の量子計算機、雑音、大規模な言語モデルへの適用。本稿の数値からそれらについて結論することはできない。", "数値は乱数の種を固定した一回の実行によるもので、種を変えた反復による誤差の見積もりは行っていない。"]);
  }
  var n = voice.id === "claude" ? 3 : 2;
  h(n + ". " + (rec ? "設計" : "方法")); n++;
  if (rec){
    p("一件の記録は表 1 の項目からなる。型は入力欄の種類と、値の整え方 (数は数値に、はい/いいえは真偽に) を決める。");
    table(["項目", "型", "入力欄"], plan.fields.map(function(f){ return [f.label, f.type, KK_TYPES[f.type]]; }));
    p("中核は「一覧を受け取り、新しい一覧を返す」関数の集まりで、元の一覧を書き換えない。追加 (recAdd)、削除 (recRemove)、切り替え (recToggle)、検索 (recFilter)、合計 (recSum)、CSV (recCsv) の六つである。画面はこの関数を呼び、結果を表に描き、端末の保存領域 (localStorage) に書く。保存できない環境でも動き、その旨を表示する。");
  } else {
    p("機械は n 量子ビットのレジスタと、種から決まる固有のユニタリ U を持つ。意味 |x⟩ は機械の中で隠れ状態 U|x⟩ として存在する。文字の回線は、送り手が状態を観測して単語にし、受け手がその単語を埋め込み直すものである。橋は Rz・Ry・Rz と CNOT の層からなるパラメータ付きの回路 W(θ) で、同じ刺激に対する両機の隠れ状態の対だけを見て、忠実度が上がるように θ を調整する。二台の U には触れない。実行したプログラムは次のとおりである。");
    code(plan.program.replace(/\n+$/, ""));
  }
  h(n + ". 実装"); n++;
  p("アプリ本体は一枚の HTML で、" + facts.bytes + " 文字、" + facts.lines + " 行である。スタイルとスクリプトを内に持ち、外部のファイルを読み込まない。この一枚を三つの形に包む。");
  table(["配布の形", "包み方", "作るもの"], [["Android", "Cordova (cordova/config.xml)", "APK"], ["Windows 10/11", "Electron (electron/)", "インストーラ EXE・ポータブル EXE"], ["Ubuntu", "Electron (electron/)", "AppImage・deb"]]);
  p("ビルドは同梱の .github/workflows/build.yml が GitHub Actions の上で行う。本稿の執筆時点で確かめたのはビルド一式の生成までであり、各パッケージを実機に入れて動かす確認は含まない。");
  h(n + ". " + (rec ? "検査" : "結果")); n++;
  if (!rec && facts.rows.length){ p("プログラムをその場で実行して得た数値を表 1 に示す。"); table(["量", "値"], facts.rows); }
  p((rec ? "中核の関数に対して次の検査をその場で実行した。" : "あわせて次の検査を行った。") + " " + facts.checks.length + " 項目のうち " + facts.passed + " 項目に合格した" + (allOk ? "。" : " (不合格の項目がある。下の表を参照)。"));
  table(["検査", "結果", "補足"], facts.checks.map(function(c){ return [c.name, c.ok ? "合格" : "不合格", c.detail]; }));
  if (rec && facts.rows.length) table(["量", "値"], facts.rows);
  if (!rec && facts.log){ p("実行の記録 (抜粋) を次に示す。"); code(facts.log.split("\n").slice(0, 40).join("\n")); }
  h(n + ". " + (voice.id === "claude" ? "限界" : "考察")); n++;
  ul(rec ? ["記録は一台の端末の保存領域にあり、端末やアプリのデータを消すと失われる。控えは CSV への書き出しで取る。", "検査は中核の関数の正しさを見るもので、多数の記録 (数万件) での速さや、実際の利用者での使いやすさは測っていない。", "項目の型は五種類に限られ、項目どうしの関係 (例: 合計の自動計算の式) は表せない。"]
         : ["結果は数量子ビットの厳密な模擬によるもので、規模を大きくしたときに同じ忠実度が得られるかは分からない。", "乱数の種を固定した一回の実行であり、ばらつきは評価していない。", "文字の回線の忠実度が低いのは観測が重ね合わせを壊すためで、これは本稿の設定での比較である。言語モデルどうしの交信一般についての主張ではない。"]);
  h(n + ". おわりに"); n++;
  p(rec ? "企画の一文から、端末内で完結する記録管理アプリと、三つの配布の形のビルド一式を作った。次の課題は、実機での確認と、利用者に使ってもらっての評価である。" : "凍結した二台の機械の間で、橋だけを訓練して状態を渡す実験をアプリとしてまとめ、数値を報告した。次の課題は、種を変えた反復による誤差の見積もりと、量子ビット数を増やしたときの振る舞いの測定である。");
  h("付記");
  p((plan.report ? "本アプリの企画は、投稿された資料" + plan.report + "を会議 (Bada w9 の中の決まった手順による読み取りと、要望との突き合わせ) にかけて立てた。採用した手がかりと見送ったものは会議録 (kaigi.md) に記した。資料の内容の正しさは本稿では確かめていない。" : "") + "本稿は企画書 (plan.md) から " + voice.name + " が自動で組み立てた草稿である。" + voice.name + " は Bada w9 の中で動く決まった手順のプログラムで、文中の数値と検査結果は生成時に実際に計算したものだが、背景の記述や考察は雛形に基づく。投稿や提出の前に、著者が内容を確かめ、先行研究の調査と参考文献を加える必要がある (本稿は参考文献を挙げていない)。生成日 " + today + "。");
  return { meta: meta, blocks: B };
}
function kkPaperMd(d){
  var o = ["# " + d.meta.title, "", d.meta.author + " ・ " + d.meta.date, "", "## 概要", "", d.meta.abstract, ""];
  function cell(s){ return String(s).replace(/\|/g, "\\|").replace(/\n/g, " "); }
  d.blocks.forEach(function(b){
    if (b.h) o.push("## " + b.h, ""); else if (b.p) o.push(b.p, ""); else if (b.ul){ b.ul.forEach(function(x){ o.push("- " + x); }); o.push(""); }
    else if (b.code) o.push("```", b.code, "```", "");
    else if (b.table){ o.push("| " + b.table.head.map(cell).join(" | ") + " |", "|" + b.table.head.map(function(){ return " --- "; }).join("|") + "|"); b.table.rows.forEach(function(r){ o.push("| " + r.map(cell).join(" | ") + " |"); }); o.push(""); }
  });
  return o.join("\n");
}
function kkTex(s){ return String(s).replace(/\\/g, "\\textbackslash{}").replace(/([&%$#_{}])/g, "\\$1").replace(/~/g, "\\textasciitilde{}").replace(/\^/g, "\\textasciicircum{}").replace(/\\textbackslash\\\{\\\}/g, "\\textbackslash{}").replace(/⟩/g, "$\\rangle$").replace(/θ/g, "$\\theta$").replace(/</g, "$<$").replace(/>/g, "$>$").replace(/\|/g, "$|$"); }
function kkPaperTex(d){
  var o = ["% LuaLaTeX で組む:  lualatex paper.tex", "\\documentclass[a4paper]{ltjsarticle}", "\\usepackage{booktabs,array}", "\\title{" + kkTex(d.meta.title) + "}", "\\author{" + kkTex(d.meta.author) + "}", "\\date{" + d.meta.date + "}", "\\begin{document}", "\\maketitle", "\\begin{abstract}", kkTex(d.meta.abstract), "\\end{abstract}", ""];
  d.blocks.forEach(function(b){
    if (b.h) o.push(/^\d+\. /.test(b.h) ? "\\section{" + kkTex(b.h.replace(/^\d+\. /, "")) + "}" : "\\section*{" + kkTex(b.h) + "}");
    else if (b.p) o.push(kkTex(b.p), "");
    else if (b.ul){ o.push("\\begin{itemize}"); b.ul.forEach(function(x){ o.push("  \\item " + kkTex(x)); }); o.push("\\end{itemize}", ""); }
    else if (b.code) o.push("\\begin{verbatim}", b.code.replace(/\\end\{verbatim\}/g, ""), "\\end{verbatim}", "");
    else if (b.table){ var w = (0.92 / b.table.head.length).toFixed(3); o.push("\\begin{center}", "\\begin{tabular}{" + b.table.head.map(function(){ return "p{" + w + "\\linewidth}"; }).join("") + "}", "\\toprule", b.table.head.map(kkTex).join(" & ") + " \\\\", "\\midrule"); b.table.rows.forEach(function(r){ o.push(r.map(kkTex).join(" & ") + " \\\\"); }); o.push("\\bottomrule", "\\end{tabular}", "\\end{center}", ""); }
  });
  o.push("\\end{document}", "");
  return o.join("\n");
}
function kkPaperHtml(d){
  var o = ["<!doctype html>", "<html lang=\"ja\">", "<head>", "<meta charset=\"utf-8\">", "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">", "<title>" + kkEsc(d.meta.title) + "</title>",
    "<style>body{font-family:'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif;line-height:1.85;color:#111;background:#fff;margin:0}main{max-width:44em;margin:0 auto;padding:24px 18px 60px}h1{font-size:1.45rem;line-height:1.4;text-align:center;margin:1em 0 .4em}.by{text-align:center;color:#444;margin-bottom:1.6em}h2{font-size:1.1rem;margin:1.8em 0 .5em;border-bottom:1px solid #999;padding-bottom:.2em}p{margin:.6em 0;text-align:justify}.abs{background:#f4f4f0;padding:12px 16px;border-left:3px solid #555}.tw{overflow-x:auto}table{border-collapse:collapse;margin:1em auto;font-size:.92rem}th,td{border-top:1px solid #999;border-bottom:1px solid #999;padding:4px 10px;text-align:left;vertical-align:top}th{border-top:2px solid #111}pre{background:#f4f4f0;padding:10px 12px;overflow-x:auto;font-size:.85rem;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.np{font-family:system-ui,sans-serif;font-size:.85rem;color:#555;text-align:center}@media print{.np{display:none}main{max-width:none;padding:0}}</style>", "</head>", "<body>", "<main>",
    "<p class=\"np\">印刷 (PDF に保存) すると、そのまま論文の体裁になります。</p>", "<h1>" + kkEsc(d.meta.title) + "</h1>", "<div class=\"by\">" + kkEsc(d.meta.author) + "<br>" + d.meta.date + "</div>", "<h2>概要</h2>", "<p class=\"abs\">" + kkEsc(d.meta.abstract) + "</p>"];
  d.blocks.forEach(function(b){
    if (b.h) o.push("<h2>" + kkEsc(b.h) + "</h2>"); else if (b.p) o.push("<p>" + kkEsc(b.p) + "</p>");
    else if (b.ul) o.push("<ul>" + b.ul.map(function(x){ return "<li>" + kkEsc(x) + "</li>"; }).join("") + "</ul>");
    else if (b.code) o.push("<pre>" + kkEsc(b.code) + "</pre>");
    else if (b.table) o.push("<div class=\"tw\"><table><thead><tr>" + b.table.head.map(function(x){ return "<th>" + kkEsc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" + b.table.rows.map(function(r){ return "<tr>" + r.map(function(x){ return "<td>" + kkEsc(x) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>");
  });
  o.push("</main>", "</body>", "</html>", "");
  return o.join("\n");
}

/* ── 二人の書き手。手順の見せ方が違う。 ── */
var KK_VOICES = {
  gpt: { id: "gpt", name: "BadaGPT", cmd: "bada-gpt", steps: ["① トークン化", "② 意図解析", "③ 計画", "④ 生成", "⑤ 検証", "⑥ 応答"] },
  claude: { id: "claude", name: "BadaClaude", cmd: "bada-claude", steps: ["① 読む", "② 前提と不明点", "③ 構成", "④ 草稿", "⑤ 自己点検", "⑥ 改稿と報告"] }
};

/* ── 企画 → ファイル一式 ── */
function kkMake(plan, voice, env){
  var steps = [], html = kkApp(plan, env), facts = kkFacts(plan, html, env), kit = kkKit(plan), doc = kkPaperBlocks(plan, facts, voice), files = {}, refs = plan.refs || [];
  if (refs.length){ doc.blocks.push({ h: "参考文献" }); doc.blocks.push({ ul: refs.map(function(x, i){ return "[" + (i + 1) + "] " + x; }) }); doc.blocks.push({ p: "上は利用者が投稿した資料で、本アプリの企画の手がかりにしたものである。著者・発行年などの書誌は自動では分からないので、著者が書き足すこと。これ以外の文献は挙げていない。" }); }
  files["www/index.html"] = html;
  Object.keys(kit).forEach(function(k){ files[k] = kit[k]; });
  files["paper.md"] = kkPaperMd(doc); files["paper.tex"] = kkPaperTex(doc); files["paper.html"] = kkPaperHtml(doc);
  files["README.md"] = ["# " + plan.name, "", plan.purpose || "", "", "企画書 (plan.md) から " + voice.name + " が作った一式です。", "",
    "| ファイル | 中身 |", "| --- | --- |", "| `www/index.html` | アプリ本体。ブラウザで開けばそのまま動く |", "| `cordova/config.xml` | Android の APK を作る設定 (Cordova) |", "| `electron/` | Windows の EXE と Ubuntu の AppImage・deb を作る設定 (Electron) |",
    "| `.github/workflows/build.yml` | 上の三つを GitHub Actions で実際に作る |", "| `paper.md` `paper.tex` `paper.html` | 論文 (Markdown / LuaLaTeX / 印刷用 HTML) |", "| `plan.md` | 企画書。書き換えて作り直せる |", "",
    "## APK・EXE・Ubuntu アプリを作る", "", "この一式が作るのは「ビルドの材料」までです。パッケージの実体は次のどちらかで作ります。", "",
    "**GitHub Actions で作る** — このフォルダの中身をそのまま GitHub のリポジトリの一番上に置いて main に push します。Actions が APK・EXE・AppImage・deb を作り、アーティファクトとして落とせます。`v1.0.0` のようなタグを付けると Release に付きます。", "",
    "**手元で作る** — Node.js 20 以降が要ります。", "", "```", "cd electron && npm install", "npm run dist          # Windows の上で: EXE", "npm run dist:linux    # Ubuntu の上で: AppImage と deb", "```", "",
    "APK は Java 17 と Android SDK が要るので、Actions に任せるのが簡単です。APK はデバッグ署名です (配布用の署名は別に必要)。", "",
    "## 論文", "", "`paper.html` をブラウザで開いて印刷 (PDF に保存) するか、`lualatex paper.tex` で組みます。自動で作った草稿なので、著者が内容を確かめ、参考文献を加えてください。", ""].join("\n");
  var rec = plan.kind === "record", cmp = plan.kind === "compose", un = plan.unbuilt || [], np = 0, shape = "";
  if (cmp){ facts.cfg.screens.forEach(function(sc){ np += sc.parts.length; }); shape = facts.cfg.screens.map(function(sc){ return "［" + sc.title + "］" + sc.parts.map(function(x){ return KM_PARTS[x.type][0]; }).join("・"); }).join(" "); }
  if (un.length) files["README.md"] += ["## 作れなかった要望", "", "企画にあった次のものは、このアプリには入っていません (一台の端末の中で、通信せずに動くものだけを作るため)。", ""].concat(un.map(function(u){ return "- " + u; })).concat([""]).join("\n");
  if (voice.id === "gpt"){
    steps.push(["① トークン化", (env && env.tokens ? env.tokens(plan.source || plan.purpose).length : (plan.source || plan.purpose).length) + (env && env.tokens ? " トークン" : " 文字") + "の企画を読む"]);
    steps.push(["② 意図解析", cmp ? "画面と部品を組み立てるアプリ (compose): 画面 " + facts.cfg.screens.length + " 枚・部品 " + np + " 個" : rec ? "記録を管理するアプリ (record)" : "BadaMostik の橋を動かすアプリ (bridge)"]);
    steps.push(["③ 計画", cmp ? shape : rec ? "項目 " + kkFieldSpec(plan.fields) + " → 入力欄・一覧・検索・合計・CSV" : "橋のプログラム " + plan.program.split("\n").filter(function(x){ return x.trim() && x.charAt(0) !== "#"; }).length + " 行 → 編集欄・実行・出力"]);
    steps.push(["④ 生成", "アプリ " + html.length + " 文字、ビルド一式 " + Object.keys(kit).length + " ファイル、論文 3 形式"]);
    steps.push(["⑤ 検証", facts.passed + " / " + facts.checks.length + " 項目に合格" + (un.length ? "。作れなかった要望 " + un.length + " 件: " + un.join("、") : "")]);
    steps.push(["⑥ 応答", "下に置き場所と次の手順"]);
  } else {
    steps.push(["① 読む", "「" + plan.name + "」— " + (cmp ? "画面 " + facts.cfg.screens.length + " 枚・部品 " + np + " 個を組み立てるアプリ " + shape : rec ? plan.fields.length + " 項目の記録を付けるアプリ" : "二台の機械の間に橋を架ける実験のアプリ")]);
    steps.push(["② 前提と不明点", (plan.author ? "作者は " + plan.author : "作者が空欄 → 論文の著者欄に但し書きを入れる") + "。" + (plan.users ? "利用者は " + plan.users : "利用者は未記入") + "。実機での確認はここではできない" + (un.length ? "。作れない要望が " + un.length + " 件ある: " + un.join("、") : "")]);
    steps.push(["③ 構成", "アプリ → ビルド一式 → 検査 → 論文 (前提と範囲・限界の節を立てる)"]);
    steps.push(["④ 草稿", "アプリ " + html.length + " 文字、ビルド一式 " + Object.keys(kit).length + " ファイル、論文 3 形式"]);
    steps.push(["⑤ 自己点検", facts.checks.map(function(c){ return (c.ok ? "✓ " : "✗ ") + c.name; }).join("\n")]);
    steps.push(["⑥ 改稿と報告", facts.passed === facts.checks.length ? "不合格なし。論文には測った数値だけを書き、参考文献は" + (refs.length ? "投稿された " + refs.length + " 件だけを載せた (捏造しない)" : "捏造せず空にした") : "不合格あり。論文の検査の表にそのまま載せた"]);
  }
  return { files: files, steps: steps, facts: facts, unbuilt: un };
}

/* ── zip (無圧縮) ── */
function kkUtf8(s){
  var o = [], i, c;
  for (i = 0; i < s.length; i++){
    c = s.charCodeAt(i);
    if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length){ c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00); }
    if (c < 0x80) o.push(c); else if (c < 0x800) o.push(0xc0 | c >> 6, 0x80 | c & 63); else if (c < 0x10000) o.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63); else o.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
  }
  return o;
}
var KK_CRC = null;
function kkCrc(bytes){
  if (!KK_CRC){ KK_CRC = []; for (var n = 0; n < 256; n++){ var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; KK_CRC[n] = c >>> 0; } }
  var crc = 0xffffffff; for (var i = 0; i < bytes.length; i++) crc = KK_CRC[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function kkZip(files){
  var out = [], central = [], count = 0;
  function u16(a, v){ a.push(v & 255, v >>> 8 & 255); } function u32(a, v){ a.push(v & 255, v >>> 8 & 255, v >>> 16 & 255, v >>> 24 & 255); }
  Object.keys(files).sort().forEach(function(name){
    var nb = kkUtf8(name), data = kkUtf8(files[name]), crc = kkCrc(data), off = out.length, hd = [];
    u32(hd, 0x04034b50); u16(hd, 20); u16(hd, 0x0800); u16(hd, 0); u16(hd, 0); u16(hd, 0x21); u32(hd, crc); u32(hd, data.length); u32(hd, data.length); u16(hd, nb.length); u16(hd, 0);
    out = out.concat(hd, nb, data);
    var cd = []; u32(cd, 0x02014b50); u16(cd, 20); u16(cd, 20); u16(cd, 0x0800); u16(cd, 0); u16(cd, 0); u16(cd, 0x21); u32(cd, crc); u32(cd, data.length); u32(cd, data.length); u16(cd, nb.length); u16(cd, 0); u16(cd, 0); u16(cd, 0); u16(cd, 0); u32(cd, 0); u32(cd, off);
    central = central.concat(cd, nb); count++;
  });
  var start = out.length, end = [];
  u32(end, 0x06054b50); u16(end, 0); u16(end, 0); u16(end, count); u16(end, count); u32(end, central.length); u32(end, start); u16(end, 0);
  return new Uint8Array(out.concat(central, end));
}
/* ── 種類 ai: 外部の AI (Claude API) が書いたアプリ ─────────────────────
 * アプリ本体は AI が書いた一枚の HTML。ここでは封をし (通信を止める CSP を差し込む)、形だけを検査し、
 * ビルド一式と、何をどう作ったかを正直に書いた論文を付ける。中身が要望どおりかは確かめられない。 */
var KK_AI_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'";
function kkAiSeal(html){
  var meta = "<meta http-equiv=\"Content-Security-Policy\" content=\"" + KK_AI_CSP + "\">\n<meta name=\"generator\" content=\"bada-w9-ai\">\n", s = String(html).replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy[^>]*>\s*/gi, "").replace(/<meta[^>]+name=["']?generator["']?[^>]*>\s*/gi, "");
  if (/<head[^>]*>/i.test(s)) return s.replace(/<head[^>]*>/i, function(h){ return h + "\n" + meta; });
  if (/<html[^>]*>/i.test(s)) return s.replace(/<html[^>]*>/i, function(h){ return h + "\n<head>\n" + meta + "</head>"; });
  return "<!doctype html>\n<html>\n<head>\n<meta charset=\"utf-8\">\n" + meta + "</head>\n" + s + "\n</html>";
}
function kkAiFacts(html){
  var f = { checks: [], rows: [], untested: [], bytes: html.length }, scripts = [], m, re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi, bad = [], ext = [];
  function check(name, ok, detail){ f.checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  while ((m = re.exec(html))){ if (/\bsrc\s*=/.test(m[1])) ext.push((m[1].match(/src\s*=\s*["']?([^"'\s>]+)/) || ["", "?"])[1]); else if (!/type\s*=\s*["']?(?:application\/json|text\/template|text\/plain|module)/i.test(m[1])) scripts.push(m[2]); }
  (html.match(/<(?:link|img|iframe|audio|video|source|embed|object)\b[^>]*(?:href|src|data)\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]+/gi) || []).forEach(function(x){ ext.push((x.match(/\/\/[^"'\s>]+/) || ["?"])[0]); });
  scripts.forEach(function(sc, i){ try { new Function(sc); } catch (e){ bad.push((i + 1) + " 番目: " + e.message); } });
  check("一枚の HTML として形になっている (html・body がある)", /<html[\s>]/i.test(html) && /<body[\s>]/i.test(html) && /<\/html>/i.test(html), html.length + " 文字");
  check("外部のファイルを読み込んでいない (スクリプト・スタイル・画像・フォント)", !ext.length, ext.slice(0, 5).join("、"));
  check("中のスクリプトが文法として読める", scripts.length > 0 && !bad.length, scripts.length ? bad.join(" ／ ") || scripts.length + " 個" : "スクリプトが無い");
  check("通信を止める方針 (CSP) が入っている", html.indexOf(KK_AI_CSP) >= 0);
  f.rows.push(["アプリ本体の大きさ", html.length + " 文字"], ["中のスクリプト", scripts.length + " 個、" + scripts.join("").length + " 文字"], ["通信の命令らしい語 (fetch・XMLHttpRequest・WebSocket) の数", String((scripts.join("\n").match(/\bfetch\s*\(|XMLHttpRequest|WebSocket/g) || []).length) + " (あっても CSP で止まる)"]);
  f.passed = f.checks.filter(function(c){ return c.ok; }).length;
  return f;
}
function kkAiPaper(plan, facts, voice){
  var B = [], today = new Date().toISOString().slice(0, 10), ai = plan.ai || {}, refs = plan.refs || [];
  function h(t){ B.push({ h: t }); } function p(t){ B.push({ p: t }); } function ul(a){ B.push({ ul: a }); } function table(head, rows){ B.push({ table: { head: head, rows: rows } }); }
  var meta = { title: plan.name + ": 要望と参考文献から外部の AI が書いた、端末内で動くアプリケーション", author: plan.author || "(著者名を plan.md の「作者:」に書いてください)", date: today,
    abstract: "「" + plan.name + "」は、利用者の要望" + (refs.length ? "と投稿された参考文献 " + refs.length + " 件" : "") + "を外部の AI モデル (" + (ai.model || "不明") + ") に送り、返ってきた一枚の HTML (" + facts.bytes + " 文字) をアプリ本体としたものである。本体には通信を止める方針 (CSP) を差し込み、同じ本体から Android・Windows・Ubuntu の三つの配布の形を作る。本稿が確かめたのは本体の形 (" + facts.passed + " / " + facts.checks.length + " 項目) だけで、動作が要望どおりかどうかは確かめていない。" };
  h("1. 要望"); p("要望の原文は次のとおりである: " + (plan.source || plan.purpose || "(要望の文は書かれていない。参考文献を活かしたアプリを、と頼んだ)"));
  h("2. 作り方");
  p("アプリ本体は、Bada w9 の中の決まった手順 (" + voice.name + ") が組み立てたものではなく、外部の AI モデル " + (ai.model || "(不明)") + " が書いたものである。Bada w9 は、利用者が自分の API キーで実行したときに限り、要望" + (refs.length ? "と参考文献から取り出した文字" : "") + "を api.anthropic.com に送った" + (ai.input ? " (入力 " + ai.input + " トークン、出力 " + ai.output + " トークン)" : "") + "。返ってきた HTML は書き換えず、通信を止める方針 (CSP) と目印の meta だけを差し込んだ。");
  if (ai.meet) p("書く前に、同じ AI モデルが " + ai.meet + " の役を順に演じて会議をした。プランナーが要望を読み解き、企画が実現できる案と仕組みを出し、予見が使い始めてから起きそうなことを推し量り、エンジニアが採る案と技法を決め、そのうえでエンジニアの役がアプリを書いた。書いたあと、アプリを実際に読み込んで誤りを拾い、検査の役がコードを読み、見つかった所をエンジニアの役に直させた (経過は会議録にある)。発言は会議録 (kaigi.md) に AI が書いたまま残してある。役は人ではなく、予見は推測であって予知ではない。発言の内容は確かめていない。");
  if (ai.notes && ai.notes.length){ p("AI が自分で書いた覚え書きは次のとおりである (内容は確かめていない)。"); ul(ai.notes); }
  h("3. 検査"); p("生成時に行ったのは、本体の形についての次の検査だけである。画面を操作しての確認、要望との突き合わせ、参考文献の内容が正しく使われているかの確認は行っていない。");
  table(["検査", "結果", "詳細"], facts.checks.map(function(c){ return [c.name, c.ok ? "合格" : "不合格", c.detail]; })); table(["量", "値"], facts.rows);
  h("4. 限界");
  ul(["AI が書いたプログラムは、誤りや、要望と違う動きを含むことがある。使う前に、著者が実際に動かして確かめる必要がある。", "同じ要望でも、実行のたびに違うアプリが返る。本稿のアプリは一回の実行の結果である。", "参考文献は文字だけを送った (PDF の図や表の形は送っていない)。長い参考文献は途中で切って送ることがある。", "通信は CSP で止めてあるので、サーバーや他の端末とやりとりする機能は動かない。"]);
  h("5. おわりに"); p("要望" + (refs.length ? "と参考文献" : "") + "から、外部の AI が書いた一枚のアプリと、三つの配布の形のビルド一式を作った。次の課題は、実際に動かしての確認と、要望に合わないところの直し (plan.md の要望を直して作り直すか、www/index.html を手で直す) である。");
  return { meta: meta, blocks: B };
}
function kkAiMake(plan, html, voice){
  var facts = kkAiFacts(html), kit = kkKit(plan), doc = kkAiPaper(plan, facts, voice), files = {}, refs = plan.refs || [], ai = plan.ai || {};
  if (refs.length){ doc.blocks.push({ h: "参考文献" }); doc.blocks.push({ ul: refs.map(function(x, i){ return "[" + (i + 1) + "] " + x; }) }); doc.blocks.push({ p: "上は利用者が投稿した資料で、AI に送ったものである。著者・発行年などの書誌は自動では分からないので、著者が書き足すこと。これ以外の文献は挙げていない。" }); }
  files["www/index.html"] = html; Object.keys(kit).forEach(function(k){ files[k] = kit[k]; });
  files["paper.md"] = kkPaperMd(doc); files["paper.tex"] = kkPaperTex(doc); files["paper.html"] = kkPaperHtml(doc);
  files["README.md"] = ["# " + plan.name, "", plan.purpose || "", "", "要望" + (refs.length ? "と参考文献" : "") + "から、外部の AI (" + (ai.model || "不明") + ") が書いたアプリの一式です。**動作が要望どおりかは確かめていません。使う前に動かして確かめてください。**", "",
    "| ファイル | 中身 |", "| --- | --- |", "| `www/index.html` | アプリ本体 (AI が書いた一枚の HTML。通信を止める CSP つき) |", "| `cordova/config.xml` | Android の APK を作る設定 |", "| `electron/` | Windows の EXE と Ubuntu の AppImage・deb を作る設定 |", "| `.github/workflows/build.yml` | 上の三つを GitHub Actions で作る |", "| `paper.md` `paper.tex` `paper.html` | 論文 (作り方と検査を正直に書いた草稿) |", "| `plan.md` | 企画書 (要望・参考文献・使ったモデル) |", "| `ai.md` | AI の覚え書きと使用量 |", "",
    "`www/index.html` を手で直したあとは、`" + voice.cmd + " make このフォルダ` でビルド一式と論文だけを作り直せます (AI は呼びません)。", ""].join("\n");
  var steps = [["① 要望", (plan.source || "(空)").slice(0, 80)], ["② 外部の AI", (ai.model || "不明") + " が書いた HTML " + html.length + " 文字" + (ai.input ? " (入力 " + ai.input + "・出力 " + ai.output + " トークン)" : "")], ["③ 封", "通信を止める CSP を差し込んだ"],
    ["④ 形の検査", facts.checks.map(function(c){ return (c.ok ? "✓ " : "✗ ") + c.name + (c.detail && !c.ok ? " — " + c.detail : ""); }).join("\n")], ["⑤ 一式", "ビルド一式 " + Object.keys(kit).length + " ファイル、論文 3 形式" + (refs.length ? "、参考文献 " + refs.length + " 件" : "")], ["⑥ 報告", "動作が要望どおりかは確かめていない。開いて試すこと"]];
  return { files: files, steps: steps, facts: facts, unbuilt: [] };
}
/* ── 会議: 投稿されたレポート・論文を手がかりにして企画を立てる ─────────────
 * kgRead が資料から手がかり (式・表の項目・用語の定義・問いと答え・手順・時間・交信の仕組み・要点) を拾い、
 * kkKaigi が要望と突き合わせて、採用・見送り・標準の値を決め、会議録 (kaigi.md) に残す。
 * 出席者 (司会・読み手・設計・検査) はどれも決まった手順で、人でも AI でもない。拾えるのは上の種類の手がかりだけ。 */
function kgPlain(text, name){
  var s = String(text || "").replace(/\r\n?/g, "\n");
  if (/\.html?$/i.test(name || "") || /^\s*<(?:!doctype|html)/i.test(s)){
    s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<h([1-6])[^>]*>/gi, function(_, n){ return "\n" + "######".slice(0, +n) + " "; }).replace(/<li[^>]*>/gi, "\n- ").replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, " | ")
      .replace(/<\/(?:p|div|h[1-6]|tr|li|ul|ol|table)>|<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  } else if (/\.tex$/i.test(name || "") || /\\(?:documentclass|section|begin)\b/.test(s)){
    s = s.replace(/(^|[^\\])%.*$/gm, "$1").replace(/\\title\{([^}]*)\}/, "# $1").replace(/\\(?:sub)*section\*?\{([^}]*)\}/g, "\n## $1\n").replace(/\\item\s*/g, "- ").replace(/\\(?:begin|end)\{[^}]*\}(?:\[[^\]]*\])?/g, "")
      .replace(/\\(?:times|cdot)/g, "*").replace(/\\div/g, "/").replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)").replace(/\\(?:textbf|emph|textit|mathrm|text)\{([^{}]*)\}/g, "$1")
      .replace(/\\\\/g, "\n").replace(/\\[a-zA-Z]+\*?(?:\[[^\]]*\])?(?:\{[^{}]*\})?/g, "").replace(/[${}]/g, "");
  }
  return s;
}
var KG_CODE = /\.(?:js|mjs|ts|jsx|tsx|py|c|h|cc|cpp|hpp|java|rb|go|rs|php|sh|bada|kt|swift|cs|sql|lua|pl|r|scala|dart)$/i;
/* ソースコード: 代入・return・アロー関数の右辺が式として読めるものを、式の手がかりにする */
function kgReadCode(text, name, C){
  var lines = String(text || "").replace(/\r\n?/g, "\n").split("\n"), R = { name: name, code: true, title: name, chars: text.replace(/\s/g, "").length, lineCount: lines.length, heads: [], formulas: [], funcs: [], fields: null, rows: 0, defs: [], qa: [], steps: [], times: [], mech: "", points: [], words: [] }, fn = null, m;
  function take(nm, rhs, src){
    rhs = rhs.replace(/(?:\/\/|#).*$/, "").replace(/;\s*$/, "").replace(/\*\*/g, "^").replace(/\b[Mm]ath\./g, "").trim();
    if (!nm || !rhs || /["'`\[\]{}]|=>|\.[A-Za-z_]|\b(?:new|await|function|lambda)\b/.test(rhs) || R.formulas.some(function(f){ return f.name === nm; })) return;
    var ast; try { ast = C.parse(rhs); } catch (e){ return; }
    var vs = C.vars(ast); if (!vs.length || vs.indexOf(nm) >= 0 || !/[-+*\/^%(]/.test(rhs)) return;
    R.formulas.push({ name: nm, unit: "", expr: rhs, vars: vs, src: src.trim().slice(0, 80) });
  }
  lines.forEach(function(l){
    if ((m = l.match(/(?:function|def|fn|func|fun)\s+([A-Za-z_]\w*)\s*\(/))){ fn = m[1]; if (R.funcs.indexOf(fn) < 0) R.funcs.push(fn); var one = l.match(/return\s+(.+?);?\s*\}?\s*$/); if (one){ take(fn, one[1], l); fn = null; } return; }
    if ((m = l.match(/(?:const|let|var)\s+([A-Za-z_]\w*)\s*=\s*(?:\([^)]*\)|[A-Za-z_]\w*)\s*=>\s*([^{].*)$/))){ if (R.funcs.indexOf(m[1]) < 0) R.funcs.push(m[1]); take(m[1], m[2], l); return; }
    if (fn && (m = l.match(/^\s*return\s+(.+?);?\s*$/))){ take(fn, m[1], l); fn = null; return; }
    if ((m = l.match(/^\s*(?:(?:const|let|var|double|float|int|long|auto|final|val|static|public|private)\s+)*([A-Za-z_]\w*)\s*(?::\s*\w+\s*)?=(?!=)\s*(.+)$/))) take(m[1], m[2], l);
  });
  return R;
}
function kgRead(text, name, C){
  if (KG_CODE.test(name || "") && C) return kgReadCode(text, name, C);
  var s = kgPlain(text, name), lines = s.split("\n"), m, i;
  var R = { name: name || "レポート", chars: s.replace(/\s/g, "").length, heads: [], formulas: [], fields: null, rows: 0, defs: [], qa: [], steps: [], times: [], mech: "", points: [], words: [] };
  var tl = lines.filter(function(l){ return /^#\s+\S/.test(l); })[0];
  R.title = (tl ? tl.replace(/^#\s+/, "") : (lines.filter(function(l){ return l.trim(); })[0] || R.name)).replace(/^#+\s*/, "").replace(/[「」『』]/g, "").trim().slice(0, 30) || R.name;
  var sents = [], head = "", inCode = false, run = [];
  function flush(){ if (run.length >= 2 && R.steps.length < 20) run.forEach(function(x){ if (R.steps.length < 20 && R.steps.indexOf(x) < 0) R.steps.push(x); }); run = []; }
  function item(x){ return x.replace(/[。.]$/, "").replace(/[,、]/g, " ").trim().slice(0, 40); }
  for (i = 0; i < lines.length; i++){
    var l = lines[i], t = l.trim();
    if (/^```/.test(t)){ inCode = !inCode; flush(); continue; }
    if ((m = t.match(/^#{1,6}\s+(.+)$/))){ head = m[1].trim(); R.heads.push(head); flush(); continue; }
    /* 式: 「名前 = 式」。右辺が式として読めて、変数を 1 つ以上含むものだけ */
    var fl = kmNorm2(t).replace(/＝/g, "=").replace(/[×✕]/g, "*").replace(/÷/g, "/").replace(/（/g, "(").replace(/）/g, ")").replace(/−/g, "-").replace(/²/g, "^2").replace(/³/g, "^3").replace(/`/g, "");
    var fre = /([^\s=、。:：;；,()「」*\/+\-^<>!|]{1,20})\s*(?:\(([^()=]{1,10})\))?\s*=(?!=)\s*([^。;；=]+)/g;
    while (C && !/^\s*\|/.test(t) && (m = fre.exec(fl))){
      var nm = m[1], rhs = m[3].trim(), ast = null;
      if (/^[\d.]+$/.test(nm) || /[<>!]$/.test(fl.slice(0, m.index + m[0].indexOf("=")))) continue;
      for (var k = 0; k < 8 && rhs; k++){
        try { ast = C.parse(rhs); if (!C.vars(ast).some(function(v){ return /^(?:である|です|とする|となる|になる|のとき|ただし|ここで|として|および|また|で|と|の|は|が|を|に|から|まで|より|なので|だから)$/.test(v); })) break; ast = null; } catch (e){ ast = null; }
        var cut = rhs.replace(/[ぁ-ん、,.\s]+$/, ""); if (cut === rhs){ var sp = rhs.lastIndexOf(" "); cut = sp > 0 ? rhs.slice(0, sp) : ""; } rhs = cut.trim();
      }
      if (!ast || !C.vars(ast).length || !/[-+*\/^%(]/.test(rhs) || C.vars(ast).indexOf(nm) >= 0) continue;
      if (!R.formulas.some(function(f){ return f.name === nm; })) R.formulas.push({ name: nm, unit: (m[2] || "").trim(), expr: rhs, vars: C.vars(ast), src: t.slice(0, 80) });
    }
    if (inCode) continue;
    /* 表: 見出しの行と区切りの行。型は最初のデータの行から決める */
    if (!R.fields && /^\|(.+)\|$/.test(t) && /^\|[\s:|-]+\|$/.test((lines[i + 1] || "").trim())){
      var hs = t.slice(1, -1).split("|").map(function(x){ return x.trim().replace(/[:：,、]/g, ""); }), d = ((lines[i + 2] || "").trim().match(/^\|(.+)\|$/) || ["", ""])[1].split("|").map(function(x){ return x.trim(); });
      if (hs.length >= 2 && hs.length <= 8 && hs.every(function(x){ return x; })){
        R.fields = hs.map(function(hd, j){ var c = d[j] || ""; return hd + ":" + (/^\d{4}[-\/年]\d{1,2}[-\/月]\d{1,2}/.test(c) || /日付|年月日/.test(hd) ? "date" : /^-?\d[\d,]*(?:\.\d+)?\s*[^\d\s]{0,3}$/.test(c) ? "number" : "string"); }).join(", ");
        for (var j2 = i + 2; j2 < lines.length && /^\s*\|.+\|\s*$/.test(lines[j2]); j2++) R.rows++;
        R.fieldsSrc = t.slice(0, 80);
      }
    }
    if (/^\|/.test(t)){ flush(); continue; }
    if (!R.fields && (m = t.match(/^(?:[-*・]\s*)?(?:項目|記録する項目|記録項目)\s*[:：]\s*(.+)$/))){ var fs0 = kkFields(m[1].replace(/。$/, "")); if (fs0.length >= 2){ R.fields = kkFieldSpec(fs0); R.fieldsSrc = t.slice(0, 80); } }
    /* 問いと答え */
    if ((m = t.match(/^(?:Q|問|問い|問題)\s*\d*\s*[:：.．]\s*(.+?)\s*(?:(?:A|答|答え|解答)\s*[:：]\s*(.+))?$/i))){
      var ans = m[2], nx = (lines[i + 1] || "").trim().match(/^(?:A|答|答え|解答)\s*\d*\s*[:：.．]\s*(.+)$/i);
      if (!ans && nx){ ans = nx[1]; i++; }
      if (ans && R.qa.length < 30) R.qa.push({ q: m[1].replace(/[|｜;；。]/g, " ").trim(), a: ans.replace(/[|｜;；。]/g, " ").trim() });
      flush(); continue;
    }
    /* 手順: 番号つきの行が続くところ、または「手順・準備・持ち物…」の見出しの下の箇条書き */
    var refs = /参考|文献|reference|謝辞|目次/i.test(head);
    if (!refs && (m = t.match(/^(?:\d+[.)．]|[①-⑳]|\(\d+\))\s*(.+)$/))){ run.push(item(m[1])); }
    else if (!refs && /手順|方法|準備|持ち物|チェック|確認|点検|やること|段取り/.test(head) && (m = t.match(/^[-*・]\s*(.+)$/))){ run.push(item(m[1])); }
    else if (t) flush();
    t.replace(/^(?:[-*・]|\d+[.)．]|[①-⑳]|\(\d+\))\s*/, "").split("。").forEach(function(x){ x = x.trim(); if (x) sents.push(x); });
  }
  flush();
  sents.forEach(function(x){
    /* 用語の定義: 「X とは Y である」 */
    var dm = x.match(/^「?([^「」、。]{1,20}?)」?\s*とは[、,\s]*(.{2,80})$/);
    if (dm && R.defs.length < 30){ var y = dm[2].replace(/(?:である|です|をいう|を指す|をさす|だ)$/, "").replace(/のこと$/, "").replace(/[|｜;；]/g, " ").trim(); if (y && !R.defs.some(function(q){ return q.term === dm[1].trim(); })) R.defs.push({ term: dm[1].replace(/[|｜;；]/g, " ").trim(), mean: y }); }
    /* 時間: 待つ・休む・計る などの文に出てくるもの */
    if (/待|休|計|間隔|タイマー|加熱|ゆで|茹|煮|焼|蒸|置|浸|冷や|練習|集中|続け|ごとに|毎に|おき/.test(x)) (kmNorm2(x).match(/\d+\s*(?:時間|分|秒)/g) || []).forEach(function(tm){ tm = tm.replace(/\s+/g, ""); if (R.times.indexOf(tm) < 0 && R.times.length < 4) R.times.push(tm); });
  });
  /* 交信の仕組み: 機械・量子ビット・橋・較正/訓練 のうち 2 種類以上が出てくる資料だけ */
  var mk = sents.filter(function(x){ return /量子ビット|キュービット|qubit|較正|訓練|橋[はをがの]|\d\s*層|種\s*(?:は|が|を|[:：=])?\s*\d|(?:機械|コンピュータ[ーｰ]?|計算機|モデル)\s*[A-Za-z]/i.test(x); }), mj = mk.join("。");
  if ([/量子ビット|キュービット|qubit/i, /橋/, /較正|訓練/, /機械|コンピュータ|計算機|モデル/].filter(function(re){ return re.test(mj); }).length >= 2) R.mech = mj;
  /* 要点 */
  R.points = sents.filter(function(x){ return x.length >= 12 && x.length <= 120 && /結論|結果|重要|ポイント|要するに|分かった|わかった|示し|明らかに|有効|べきである|提案/.test(x); }).slice(0, 5);
  if (!R.points.length) R.points = sents.filter(function(x){ return x.length >= 12 && x.length <= 120; }).slice(0, 3);
  var cnt = {}; (sents.join(" ").match(/[ァ-ヴー]{3,}|[一-龠]{2,6}/g) || []).forEach(function(w){ cnt[w] = (cnt[w] || 0) + 1; });
  R.words = Object.keys(cnt).filter(function(w){ return cnt[w] >= 2; }).sort(function(a, b){ return cnt[b] - cnt[a] || (a < b ? -1 : 1); }).slice(0, 8);
  return R;
}
/* 式を、使う順に並べて一つの計算の引数にする。読めないものは落として理由を残す */
function kgCalcArg(fs, C, dropped){
  var list = fs.slice(), out = [], names = {}, guard = 0;
  list.forEach(function(f){ names[f.name] = 1; });
  while (list.length && guard++ < 200){
    var idx = -1;
    for (var i = 0; i < list.length && idx < 0; i++) if (!list[i].vars.some(function(v){ return names[v] && !out.some(function(o){ return o.name === v; }); })) idx = i;
    if (idx < 0){ list.forEach(function(f){ dropped.push(f.name + " (式どうしが輪になっている)"); }); break; }
    out.push(list.splice(idx, 1)[0]);
  }
  function arg(a){ return a.map(function(f){ return f.name + (f.unit ? "(" + f.unit + ")" : "") + " = " + f.expr; }).join(" ; "); }
  while (out.length){ try { kmCalcSpec(arg(out), [], C, "計算"); break; } catch (e){ var bad = out.pop(); dropped.push(bad.name + " (" + e.message.replace(/^計算: /, "") + ")"); } }
  return { arg: arg(out), used: out };
}
function kkKaigi(reports, request, voice, env){
  var C = kmCore(env), Rs = reports.map(function(r){ var x = kgRead(r.text, r.name, C); if (r.title) x.title = String(r.title).replace(/[「」『』]/g, "").slice(0, 30); x.kind = r.kind || (x.code ? "code" : "doc"); x.pages = r.pages || 0; x.note = r.note || ""; x.date = r.date || ""; return x; }), req = String(request || "").trim(), R = Rs[0];
  if (!Rs.length) throw new Error("会議の資料 (レポート・論文) がありません");
  Rs.slice(1).forEach(function(x){
    x.formulas.forEach(function(f){ if (!R.formulas.some(function(g){ return g.name === f.name; })) R.formulas.push(f); });
    if (R.code){ R.code = false; R.points = []; }
    ["defs", "qa", "steps", "times", "points", "heads", "words"].forEach(function(k){ R[k] = R[k].concat(x[k]); });
    if (!R.fields && x.fields){ R.fields = x.fields; R.rows = x.rows; R.fieldsSrc = x.fieldsSrc; }
    if (x.mech) R.mech = R.mech ? R.mech + "。" + x.mech : x.mech;
  });
  R.times = R.times.filter(function(x, i, a){ return a.indexOf(x) === i; }).slice(0, 4); R.points = R.points.slice(0, 6);
  var titles = Rs.map(function(x){ return "「" + x.title + "」"; }).join("・");
  var docs = Rs.map(function(x, i){ return { title: x.title, text: String(reports[i].text || "") }; }); if (!docs.some(function(d){ return d.text.trim(); })) docs = [];
  var W = { calc: /計算|式|求め|換算|電卓|算出/, record: /記録|管理|一覧|登録|項目|日記|データ/, quiz: /クイズ|問題|テスト|ドリル|検定/, card: /単語帳|暗記|カード|覚え/, check: /チェックリスト|手順|持ち物|点検|段取り|やること/, timer: /タイマー|カウントダウン|時間を計|砂時計/,
    link: /橋|mostik|モスティク|交信|(?:テキスト|文字|言葉)(?:を介さ|を使わ)|(?:機械|コンピュータ[ーｰ]?|計算機|モデル)(?:どうし|同士)/i, text: /要点|まとめ|解説|説明|要約/, doc: /調べ|探[しすせそ]|検索|引[きくけ]|辞書|索引|全文|読み返|(?:資料|文献|論文|レポート|PDF)を(?:読|見|開)/i };
  var X = { calc: /(?:式|計算)\s*[:：]/, record: /項目\s*[:：]|[:：](?:string|text|number|date|bool)/i, quiz: /[|｜]/, card: /[|｜]/, check: /(?:チェックリスト|持ち物|点検表)\s*[:：]/, timer: /\d+\s*(?:時間|分|秒)/, link: /量子ビット|qubit|\d\s*層|種\s*(?:は|が|[:：=])?\s*\d/i, text: /(?!)/, doc: /(?!)/ };
  var L = { calc: "計算", record: "記録", quiz: "クイズ", card: "カード", check: "チェックリスト", timer: "タイマー", link: "交信", text: "説明 (資料の要点)", doc: "資料 (全文を言葉で探す)" };
  var want = {}, any = false; Object.keys(W).forEach(function(k){ want[k] = W[k].test(req); if (want[k]) any = true; });
  var all = !any && (!req || kkParse(req).notes.assumed.some(function(x){ return /作れる部品を読み取れなかった/.test(x); })), D = [], dropped = [], add = ""; /* 要望が部品を一つも名指ししていないときだけ、資料にあるものから組む */
  var quizItems = R.qa.map(function(x){ return x.q + " | " + x.a; }).concat(R.defs.length >= 3 ? R.defs.map(function(d, i){ var o = R.defs.filter(function(_, j){ return j !== i; }); return "「" + d.mean + "」に当たる言葉は? | " + d.term + " | " + o[i % o.length].term + " | " + o[(i + 1) % o.length].term; }) : R.defs.map(function(d){ return "「" + d.mean + "」に当たる言葉は? | " + d.term; }));
  var cardItems = R.defs.map(function(d){ return d.term + " | " + d.mean; }).concat(R.qa.map(function(x){ return x.q + " | " + x.a; }));
  var calc = R.formulas.length ? kgCalcArg(R.formulas.filter(function(f){ return all || !R.formulas.some(function(g){ return req.indexOf(g.name) >= 0; }) || req.indexOf(f.name) >= 0 || R.formulas.some(function(g){ return req.indexOf(g.name) >= 0 && g.vars.indexOf(f.name) >= 0; }); }), C, dropped) : { arg: "", used: [] };
  var H = { calc: calc.used.length ? calc.used.length + " 本の式 (" + calc.used.map(function(f){ return f.name; }).join("・") + ")" : "", record: R.fields ? "表の見出しから項目 " + R.fields : "", quiz: quizItems.length ? quizItems.length + " 問 (問いと答え " + R.qa.length + "・用語の定義 " + R.defs.length + ")" : "",
    card: cardItems.length ? cardItems.length + " 枚 (用語と意味)" : "", check: R.steps.length ? R.steps.length + " 個の手順" : "", timer: R.times.length ? "時間 " + R.times.join("・") : "", link: R.mech ? "交信の仕組みの記述" : "", text: R.points.length ? "要点 " + R.points.length + " 文" : "", doc: docs.length ? docs.length + " 件の全文 (" + docs.reduce(function(a, d){ return a + d.text.length; }, 0) + " 文字)" : "" };
  var use = {};
  Object.keys(L).forEach(function(k){
    var w = all || want[k];
    if (k === "quiz" && all && !(R.qa.length || R.defs.length >= 3)) w = false;
    if (H[k] && w && !X[k].test(req)){ use[k] = true; D.push({ k: k, state: "採用", why: (all ? "要望が部品を名指ししていないので、資料にあるものを入れる" : "要望にあり、資料に手がかりがある") + " → " + H[k] }); }
    else if (H[k] && w) D.push({ k: k, state: "見送り", why: "要望に中身が書かれているので、そちらを優先する (資料には " + H[k] + " があった)" });
    else if (H[k]) D.push({ k: k, state: "見送り", why: "資料に " + H[k] + " があるが、要望に無いので入れない (入れるなら要望に「" + L[k].replace(/ .*/, "") + "」と書く)" });
    else if (want[k]) D.push({ k: k, state: "標準", why: "要望にあるが、資料に手がかりが無いので、いつもの標準の値を置く" });
  });
  if (req && use.record) add += "。項目: " + R.fields + "。";
  if (req && use.timer) add += "。タイマー " + R.times.join(" ") + "。";
  var lead = Rs.filter(function(x){ return !x.code; })[0] || Rs[0];
  var base = req || "資料「" + lead.title.replace(KG_CODE, "") + "」をもとにしたアプリ";
  function meet(got, notes){
    function drop(types, assumed, read){ var at = -1; for (var i = got.length - 1; i >= 0; i--) if (types.indexOf(got[i].part.type) >= 0){ got.splice(i, 1); at = i; } if (assumed) notes.assumed = notes.assumed.filter(function(x){ return !assumed.test(x); }); if (read) notes.read = notes.read.filter(function(x){ return !read.test(x); }); return at; }
    function put(at, x){ if (at >= 0) got.splice(at, 0, x); else got.push(x); }
    function part(type, screen, arg, sub, title){ return { screen: screen, part: { type: type, title: title || "", arg: arg || "", sub: sub || [] } }; }
    /* 要望が無いときは、参考文献にあるものだけで組む (題の言葉から部品を思い付かない) */
    if (!req){ got.length = 0; notes.read.length = 0; notes.assumed.length = 0; notes.unbuilt.length = 0; if (use.record) got.push(part("record", "記録", R.fields)); if (use.timer) got.push(part("timer", "タイマー", R.times.join(", "))); }
    if (use.calc){ put(drop(["calc", "dentaku"], /何を計算するか/, /の計算がほしい/), part("calc", "計算", calc.arg)); notes.read.push("資料から: 式 " + calc.used.map(function(f){ return f.name + " = " + f.expr; }).join(" ; ")); }
    if (use.quiz){ put(drop(["quiz"], /問題が書かれていない/), part("quiz", "クイズ", "", quizItems)); notes.read.push("資料から: クイズ " + quizItems.length + " 問"); }
    if (use.card){ put(drop(["card"], /カードの中身が書かれていない/), part("card", "カード", "", cardItems)); notes.read.push("資料から: カード " + cardItems.length + " 枚"); }
    if (use.check){ put(drop(["check"], /チェックする項目が書かれていない/), part("check", "チェックリスト", R.steps.join(", "))); notes.read.push("資料から: 手順 " + R.steps.length + " 個をチェックリストにした"); }
    if (use.record) notes.read.push("資料から: 表の見出しを記録の項目にした");
    if (use.timer) notes.read.push("資料から: タイマーの時間 " + R.times.join("・"));
    if (use.link){
      var old = { read: [], assumed: [], unbuilt: [] }, nw = { read: [], assumed: [], unbuilt: [] }; kmMostik(req, old); var mk = kmMostik(R.mech + "。" + req, nw), lk = got.filter(function(x){ return x.part.type === "link"; })[0];
      if (lk){ lk.part.program = mk.program; notes.read = notes.read.filter(function(x){ return old.read.indexOf(x) < 0; }); notes.assumed = notes.assumed.filter(function(x){ return old.assumed.indexOf(x) < 0; }); got.forEach(function(x){ if (x.part.type === "text" && x.screen === "仕組み") x.part.sub = mk.how; }); }
      else { got.push({ screen: "交信", part: { type: "link", title: "", arg: "繰り返し 3", sub: ["文章: こんにちは"], program: mk.program } }); got.push(part("text", "仕組み", "", mk.how)); }
      nw.read.forEach(function(x){ notes.read.push("資料から: " + x); }); nw.assumed.forEach(function(x){ notes.assumed.push(x); });
    }
    if (use.doc){ got.push(part("doc", "資料を引く", "")); notes.read.push("資料から: 参考文献 " + docs.length + " 件の文字をアプリの中に持ち、言葉で探して読めるようにした"); }
    if (use.text){ got.push(part("text", "資料", "", ["資料" + titles + "の要点 (資料の文をそのまま抜き出したもの。正しさはこのアプリでは確かめていない)"].concat(R.points.map(function(x){ return "・" + x + "。"; })))); notes.read.push("資料から: 要点 " + R.points.length + " 文を載せた"); }
  }
  var plan = kkParse(base, { add: add, meet: meet });
  plan.report = titles; plan.docs = docs;
  /* 投稿された資料は参考文献にする。要望の欄 (目的・企画の原文) には、要望に書かれた文だけを入れ、資料の中身や題は入れない */
  plan.source = req; plan.purpose = req.replace(/\s+/g, " ").slice(0, 200);
  plan.notes.read = plan.notes.read.filter(function(x){ return !/^かぎ括弧の中/.test(x) || req; });
  if (!req) plan.notes.assumed.push("要望が書かれていないので、名前は参考文献の題から取り、目的は空欄にした");
  plan.refs = Rs.map(function(x){ return x.title + (x.title !== x.name ? " (" + x.name + ")" : "") + " — " + (x.kind === "pdf" ? "PDF" + (x.pages ? " " + x.pages + " ページ" : "") : x.kind === "code" ? "ソースコード " + (x.lineCount || 0) + " 行" : "文書") + "、" + x.chars + " 文字" + (x.date ? "、" + x.date + " 投稿" : "") + (x.note ? "、" + x.note : ""); });
  /* 会議録 */
  var adopted = D.filter(function(d){ return d.state === "採用"; }), skipped = D.filter(function(d){ return d.state === "見送り"; }), std = D.filter(function(d){ return d.state === "標準"; });
  var talk = [], md = ["# 会議録: " + plan.name, "", "- 議題 (要望): " + (req || "(要望は書かれていない。資料にあるものからアプリを組む)"), "- 参考文献 (投稿され、保存された資料): " + Rs.map(function(x){ return "「" + x.title + "」(" + x.name + "、" + (x.kind === "pdf" ? "PDF、" : x.kind === "code" ? "ソースコード " + x.lineCount + " 行、" : "") + x.chars + " 文字" + (x.code ? "、関数 " + x.funcs.length + " 個" : "、見出し " + x.heads.length + " 個") + ")"; }).join("、"),
    "- 出席: 司会 (" + voice.name + ")・読み手・設計・検査。どれも Bada w9 の中の決まった手順で、人でも AI でもない。", "- 拾える手がかり: 式 (名前 = 式)・表の見出し・用語の定義 (X とは Y)・問いと答え・手順・時間・交信の仕組み・要点。ソースコードからは、代入・return・アロー関数の右辺が式として読めるものだけ。PDF は文字の並びを読む (表は、升目の置き場所がそろっているときだけ表として読める。図は読めない)。資料の全文は「資料」の部品でアプリの中に持てる。これ以外の内容は読み取れない。", ""];
  function say(who, s){ talk.push([who, s]); md.push("**" + who + "**: " + s, ""); }
  md.push("## 1. 資料の読み上げ", "");
  say("司会", (req ? "議題は「" + req + "」。" : "要望は書かれていない。参考文献にあるものからアプリを組む。") + "参考文献 " + titles + " を読み上げてください。");
  say("読み手", "資料は " + Rs.map(function(x){ return x.chars + " 文字"; }).join("・") + "。" + (R.heads.length ? "見出しは " + R.heads.slice(0, 8).join("／") + (R.heads.length > 8 ? " ほか" : "") + "。" : "見出しは無い。") + (R.words.length ? "よく出る語は " + R.words.join("・") + "。" : ""));
  var found = Object.keys(L).filter(function(k){ return H[k]; });
  say("読み手", found.length ? "アプリの手がかりを " + found.length + " 種類見つけた: " + found.map(function(k){ return L[k] + " ← " + H[k]; }).join("、") + "。" : "この資料からは、アプリの部品に直せる手がかり (式・表・定義・手順など) を見つけられなかった。");
  if (R.formulas.length){ md.push("| 式 | 資料の行 |", "| --- | --- |"); R.formulas.forEach(function(f){ md.push("| `" + f.name + " = " + f.expr + "` | " + f.src.replace(/\|/g, "｜") + " |"); }); md.push(""); }
  if (R.fields) md.push("- 表: `" + R.fields + "` (データ " + R.rows + " 行。資料の行: " + (R.fieldsSrc || "").replace(/\|/g, "｜") + ")", "");
  if (R.defs.length){ md.push("用語の定義:", ""); R.defs.forEach(function(d){ md.push("- " + d.term + " — " + d.mean); }); md.push(""); }
  if (R.qa.length){ md.push("問いと答え:", ""); R.qa.forEach(function(x){ md.push("- " + x.q + " → " + x.a); }); md.push(""); }
  if (R.steps.length){ md.push("手順:", ""); R.steps.forEach(function(x, i){ md.push((i + 1) + ". " + x); }); md.push(""); }
  if (R.mech) md.push("交信の仕組みの記述: " + R.mech.slice(0, 300), "");
  md.push("## 2. 要望との突き合わせ", "");
  say("設計", all ? "要望は部品を名指ししていない。資料にある手がかりをそのまま部品にする。" : "要望が求めているのは " + Object.keys(want).filter(function(k){ return want[k]; }).map(function(k){ return L[k]; }).join("・") + "。資料の手がかりと一つずつ突き合わせる。");
  md.push("| 部品 | 決定 | 理由 |", "| --- | --- | --- |"); D.forEach(function(d){ md.push("| " + L[d.k] + " | " + d.state + " | " + d.why.replace(/\|/g, "｜") + " |"); }); md.push("");
  say("設計", "採用 " + adopted.length + " 件" + (adopted.length ? " (" + adopted.map(function(d){ return L[d.k]; }).join("・") + ")" : "") + "、見送り " + skipped.length + " 件、標準の値 " + std.length + " 件。");
  md.push("## 3. 検査", "");
  say("検査", (use.calc ? "式は一つずつ式として読み、入力と出力がつながることを確かめた。" : "") + (dropped.length ? "落とした式: " + dropped.join("、") + "。" : use.calc ? "落とした式は無い。" : "") + (plan.unbuilt.length ? "作れない要望が " + plan.unbuilt.length + " 件ある: " + plan.unbuilt.join("、") + "。" : "作れない要望は無い。") + "資料の内容が正しいかどうかは確かめていない。作ったアプリの検査は make が行う。");
  md.push("## 4. 決定", "");
  var shape = plan.kind === "compose" ? plan.screens.map(function(sc){ return "［" + sc.title + "］" + sc.parts.map(function(x){ return KM_PARTS[x.type][0]; }).join("・"); }).join(" ") : plan.kind === "record" ? "［記録］" + kkFieldSpec(plan.fields) : "［橋］";
  say("司会", "「" + plan.name + "」を " + shape + " で作る。" + (adopted.length ? "" : "資料から採用できた手がかりは無かったので、要望だけから作る。") + "直すところがあれば plan.md を書き換えて make し直す。");
  plan.notes.read.forEach(function(s){ md.push("- 読み取った: " + s); }); plan.notes.assumed.forEach(function(s){ md.push("- 置いた前提: " + s); }); md.push("");
  plan.meeting = { adopted: adopted.length, skipped: skipped.length, std: std.length, found: found.length };
  return { plan: plan, minutes: md.join("\n"), talk: talk, decisions: D.map(function(d){ return { part: L[d.k], state: d.state, why: d.why }; }), reports: Rs };
}
if (typeof module !== "undefined") module.exports = { kkAiSeal: kkAiSeal, kkAiFacts: kkAiFacts, kkAiMake: kkAiMake, KK_AI_CSP: KK_AI_CSP, kkKaigi: kkKaigi, kgRead: kgRead, kmCore: kmCore, kkParse: kkParse, kkPlanMd: kkPlanMd, kkReadPlan: kkReadPlan, kkApp: kkApp, kkFacts: kkFacts, kkKit: kkKit, kkMake: kkMake, kkZip: kkZip, kkSlug: kkSlug, kkFields: kkFields, KK_VOICES: KK_VOICES, KM_PARTS: KM_PARTS, kmResolve: kmResolve, kmSpecParse: kmSpecParse };
