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
  { re: /読書|本|蔵書|書籍/, name: "読書記録", slug: "dokusho", fields: "題名:string, 著者:string, 評価:number, 読了:bool, 感想:text" },
  { re: /実験|観測|測定|計測/, name: "実験ノート", slug: "jikken", fields: "日付:date, 条件:string, 測定値:number, 所見:text" },
  { re: /顧客|名簿|連絡先|住所録|会員/, name: "名簿", slug: "meibo", fields: "名前:string, 連絡先:string, メモ:text" },
  { re: /在庫|備品|部品/, name: "在庫表", slug: "zaiko", fields: "品名:string, 数量:number, 置き場所:string" },
  { re: /日記|日誌|記録|メモ|ノート/, name: "記録帳", slug: "kiroku", fields: "日付:date, 題:string, 本文:text" }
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
function kkParse(text){
  var t = String(text || "").trim(), notes = { read: [], assumed: [] }, plan = { version: "1.0.0", author: "", users: "", source: t };
  if (!t) throw new Error("企画文が空です");
  plan.kind = /橋|mostik|モスティク|交信|量子|qubit|ベル状態|もつれ/i.test(t) && !/管理|記録する|リスト|帳/.test(t) ? "bridge" : "record";
  notes.read.push(plan.kind === "bridge" ? "機械どうしの交信・量子の話 → 種類は bridge (BadaMostik の橋を動かすアプリ)" : "ものを記録して見返す話 → 種類は record (記録を管理するアプリ)");
  var q = t.match(/[「『]([^」』]{1,30})[」』]/), nm = t.match(/(?:名前|名称|アプリ名)\s*[:：は]\s*([^\s、。,]{1,30})/), preset = null;
  for (var i = 0; i < KK_PRESETS.length && !preset; i++) if (KK_PRESETS[i].re.test(t)) preset = KK_PRESETS[i];
  if (nm){ plan.name = nm[1]; notes.read.push("名前は「" + plan.name + "」と書かれている"); }
  else if (q){ plan.name = q[1]; notes.read.push("かぎ括弧の中「" + plan.name + "」を名前と読んだ"); }
  else { plan.name = plan.kind === "bridge" ? "橋の実験" : preset ? preset.name : "記録帳"; notes.assumed.push("名前が書かれていないので「" + plan.name + "」とした"); }
  if (plan.kind === "record"){
    var fm = t.match(/(?:項目|フィールド|列)\s*[:：は]\s*([^。\n]+)/), typed = t.match(/[^\s、,。:：]+[:：](?:string|text|number|date|bool|boolean|int|float)/gi);
    if (fm){ plan.fields = kkFields(fm[1]); notes.read.push("項目は " + kkFieldSpec(plan.fields)); }
    else if (typed){ plan.fields = kkFields(typed.join(",")); notes.read.push("型つきの語を項目と読んだ: " + kkFieldSpec(plan.fields)); }
    else { plan.fields = kkFields(preset ? preset.fields : "題:string, 本文:text"); notes.assumed.push("項目が書かれていないので " + kkFieldSpec(plan.fields) + " とした"); }
    if (!plan.fields.length){ plan.fields = kkFields("題:string, 本文:text"); notes.assumed.push("項目を読み取れなかったので 題・本文 とした"); }
  } else {
    plan.program = KK_BRIDGE_PROGRAM; notes.assumed.push("橋のプログラムが書かれていないので、3 量子ビット・6 層・較正 24 個・300 歩の標準の実験とした");
  }
  var um = t.match(/([^\s、。]{1,20})(?:向け|のため|が使う)/);
  if (um){ plan.users = um[1]; notes.read.push("利用者は「" + plan.users + "」"); } else notes.assumed.push("利用者が書かれていないので空欄にした");
  plan.purpose = t.replace(/\s+/g, " ").slice(0, 200);
  notes.assumed.push("作者名は空欄 (論文の著者になるので plan.md の 作者: に書く)");
  var ascii = kkSlug(plan.name);
  plan.slug = /^app-/.test(ascii) ? (plan.kind === "bridge" ? "hashi" : preset ? preset.slug : ascii) : ascii;
  plan.notes = notes;
  return plan;
}

/* ── 企画 ⇄ plan.md ── */
function kkPlanMd(plan, voice){
  var l = ["# 企画書: " + plan.name, "", "名前: " + plan.name, "種類: " + plan.kind, "目的: " + plan.purpose, "利用者: " + (plan.users || ""), "作者: " + (plan.author || ""), "版: " + plan.version, "英名: " + plan.slug, "ホームページ: " + (plan.homepage || "")];
  if (plan.kind === "record") l.push("項目: " + kkFieldSpec(plan.fields));
  l.push("", "<!-- 上の「名前: 値」の行を書き換えてから make すると、その内容でアプリと論文が作られる。",
    "     種類は record (記録を管理する) か bridge (BadaMostik の橋を動かす)。",
    "     英名はパッケージの名前とファイル名に使う (半角の英小文字・数字・-)。",
    "     ホームページは Ubuntu の deb に書き込まれる URL (空なら仮の https://example.com/英名 が入る)。",
    "     項目は 「ラベル:型」 を , で並べる。型は string / text / number / date / bool。 -->", "");
  if (plan.kind === "bridge") l.push("## 橋のプログラム", "", "```bada", plan.program.replace(/\n+$/, ""), "```", "");
  l.push("## 企画の原文", "", plan.source || plan.purpose, "");
  if (plan.notes){
    l.push("## 立案の記録 (" + voice.name + ")", "");
    plan.notes.read.forEach(function(s){ l.push("- 読み取った: " + s); });
    plan.notes.assumed.forEach(function(s){ l.push("- 置いた前提: " + s); });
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
  if (plan.kind !== "record" && plan.kind !== "bridge") throw new Error("種類は record か bridge です: " + plan.kind);
  plan.purpose = get("目的"); plan.users = get("利用者"); plan.author = get("作者");
  var v = get("版"); if (/^\d+\.\d+\.\d+$/.test(v)) plan.version = v;
  if (plan.kind === "record"){ plan.fields = kkFields(get("項目")); if (!plan.fields.length) throw new Error("plan.md の 項目: が空です (例  項目: 題:string, 本文:text)"); }
  else { m = md.match(/```bada\n([\s\S]*?)```/); plan.program = m ? m[1] : KK_BRIDGE_PROGRAM; }
  m = md.match(/\n## 企画の原文\n+([\s\S]*?)(?=\n## |$)/); plan.source = m ? m[1].trim() : plan.purpose;
  var hp = get("ホームページ"); plan.homepage = /^https?:\/\/[^\s"<>]+$/.test(hp) ? hp : "";
  var en = get("英名").toLowerCase();
  plan.slug = /^[a-z][a-z0-9-]{0,31}$/.test(en) ? en : kkSlug(plan.name);
  return plan;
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
function kkPage(plan, body, script){
  return "<!doctype html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + kkEsc(plan.name) + "</title>\n<style>" + KK_CSS + "</style>\n</head>\n<body>\n<main>\n<h1>" + kkEsc(plan.name) + "</h1>\n" +
    (plan.purpose ? "<p class=\"lead\">" + kkEsc(plan.purpose) + "</p>\n" : "") + body + "\n<footer>" + kkEsc(plan.name) + " " + kkEsc(plan.version) + (plan.author ? " ・ " + kkEsc(plan.author) : "") + " ・ このアプリは端末の中だけで動き、通信しません</footer>\n</main>\n<script>\n" + script + "\n</" + "script>\n</body>\n</html>\n";
}
function kkCfg(plan){ return { slug: plan.slug, name: plan.name, fields: plan.fields || [], program: plan.program || "" }; }
function kkApp(plan, env){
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
function kkFacts(plan, html, env){
  var f = { bytes: html.length, lines: html.split("\n").length, checks: [], rows: [], log: "" };
  function check(name, ok, detail){ f.checks.push({ name: name, ok: !!ok, detail: detail || "" }); }
  var sc = html.match(/<script>\n([\s\S]*)\n<\/script>/);
  var syn = true; try { new Function(sc[1]); } catch (e){ syn = false; }
  check("アプリのスクリプトが構文として正しい", syn);
  check("外部のファイルを読み込まない (一枚で完結)", !/<script[^>]+src=|<link[^>]+href=|https?:\/\//i.test(html));
  if (plan.kind === "record"){
    var core = new Function(KK_REC_CORE + "\nreturn { add: recAdd, remove: recRemove, toggle: recToggle, filter: recFilter, sum: recSum, csv: recCsv };")(), cfg = kkCfg(plan), list = [], n = 25;
    function sample(i){ var r = {}; cfg.fields.forEach(function(x){ r[x.key] = x.type === "number" ? i * 10 : x.type === "bool" ? i % 2 === 0 : x.type === "date" ? "2026-01-" + String(1 + i % 28).padStart(2, "0") : x.label + " " + i + (i === 7 ? " \"引用\",改行\nあり" : ""); }); return r; }
    for (var i = 1; i <= n; i++) list = core.add(cfg, list, sample(i));
    check("追加: " + n + " 件を足すと " + n + " 件になる", list.length === n, list.length + " 件");
    var ids = {}; list.forEach(function(x){ ids[x.id] = 1; });
    check("番号 (id) が重ならない", Object.keys(ids).length === n);
    check("空の入力は足されない", core.add(cfg, list, {}).length === n);
    var txt = cfg.fields.filter(function(x){ return x.type === "string" || x.type === "text"; })[0];
    if (txt){ var hit = core.filter(cfg, list, txt.label + " 12"); check("検索: 「" + txt.label + " 12」で 1 件に絞れる", hit.length === 1, hit.length + " 件"); }
    var num = cfg.fields.filter(function(x){ return x.type === "number"; })[0];
    if (num){ var want = 10 * n * (n + 1) / 2; check("合計: " + num.label + " の合計が " + want, core.sum(list, num.key) === want, String(core.sum(list, num.key))); }
    var bo = cfg.fields.filter(function(x){ return x.type === "bool"; })[0];
    if (bo){ var before = list[0][bo.key], tg = core.toggle(list, list[0].id, bo.key); check("切り替え: " + bo.label + " を反転でき、元の表は変わらない", tg[0][bo.key] === !before && list[0][bo.key] === before); }
    var csv = core.csv(cfg, list), recs = csv.replace(/"(?:[^"]|"")*"/g, "Q").split("\n").filter(function(x){ return x; });
    check("CSV: 見出し 1 行 + " + n + " 行 (引用符・改行を含む値も 1 件として書ける)", recs.length === n + 1, recs.length + " 行");
    var rm = core.remove(list, list[3].id); check("削除: 1 件消すと " + (n - 1) + " 件", rm.length === n - 1 && list.length === n);
    f.rows = [["項目の数", String(cfg.fields.length)], ["検査に使った記録", n + " 件"], ["CSV の大きさ", csv.length + " 文字"]];
  } else {
    var H = env.hashi, t0 = Date.now(), r = H.hashiInterpret(plan.program, { env: H.hashiEnv(20261203) });
    f.ms = Date.now() - t0; f.log = r.out.join("\n");
    check("橋のプログラムが誤りなく最後まで動く", !r.error, r.error ? r.out[r.out.length - 1] : r.out.length + " 行の出力");
    var fl = f.log.split("\n"), m, sec = "";
    fl.forEach(function(line){
      if (!/^\s/.test(line)) sec = line.split(/[\s:(]/)[0];
      if ((m = line.match(/^train \d+:.*F = ([0-9.]+)/))) f.rows.push(["較正データ上の忠実度 (訓練後)", m[1]]);
      if (sec === "fidelity"){
        if ((m = line.match(/^\s+橋\s+([0-9.]+)/))) f.rows.push(["未知の思考の平均忠実度: 橋", m[1]]);
        if ((m = line.match(/^\s+文字\s+([0-9.]+)/))) f.rows.push(["未知の思考の平均忠実度: 文字の回線", m[1]]);
        if ((m = line.match(/2\/\(d\+1\) = ([0-9.]+)/))) f.rows.push(["文字の回線の理論上の上限 2/(d+1)", m[1]]);
      }
      if (sec === "task" && (m = line.match(/交信なし\s*([0-9.]+)\s+文字\s*([0-9.]+)\s+橋\s*([0-9.]+)\s+\(当て推量\s*([0-9.]+)\)/))){
        f.rows.push(["引き継ぎ課題の正答率: 交信なし", m[1]], ["引き継ぎ課題の正答率: 文字の回線", m[2]], ["引き継ぎ課題の正答率: 橋", m[3]], ["引き継ぎ課題の正答率: 当て推量", m[4]]);
        check("橋は引き継ぎ課題を解く (正答率 > 0.95)", parseFloat(m[3]) > 0.95, m[3]);
      }
    });
    var fz = fl.filter(function(x){ return /^frozen [A-Za-z0-9_]+:/.test(x); });
    if (fz.length) check("訓練の前後で機械の検査和が変わっていない (凍結)", fz.every(function(x){ return /不変 ✓/.test(x); }), fz.length + " 台");
    f.rows.push(["計算にかかった時間", f.ms + " ms"]);
  }
  f.passed = f.checks.filter(function(c){ return c.ok; }).length;
  return f;
}

/* ── APK / EXE / Ubuntu のビルド一式 ── */
function kkKit(plan){
  var id = plan.slug.replace(/[^a-z0-9]/g, ""), prod = "Kikaku" + id.charAt(0).toUpperCase() + id.slice(1), files = {};
  if (!/^[a-z]/.test(id)) id = "app" + id;
  var desc = (plan.name + " — " + (plan.purpose || "")).slice(0, 180);
  files["cordova/config.xml"] = "<?xml version='1.0' encoding='utf-8'?>\n<widget id=\"io.github.kikaku." + id + "\" version=\"" + plan.version + "\" xmlns=\"http://www.w3.org/ns/widgets\">\n  <name>" + prod + "</name>\n  <description>" + kkEsc(desc) + "</description>\n  <content src=\"index.html\" />\n  <preference name=\"android-minSdkVersion\" value=\"24\" />\n  <preference name=\"Orientation\" value=\"default\" />\n  <platform name=\"android\">\n    <preference name=\"AndroidXEnabled\" value=\"true\" />\n  </platform>\n</widget>\n";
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
function kkPaperBlocks(plan, facts, voice){
  var B = [], rec = plan.kind === "record", today = new Date().toISOString().slice(0, 10);
  function h(t){ B.push({ h: t }); } function p(t){ B.push({ p: t }); } function ul(a){ B.push({ ul: a }); } function table(head, rows){ B.push({ table: { head: head, rows: rows } }); } function code(t){ B.push({ code: t }); }
  var title = rec ? plan.name + ": 端末内で完結する記録管理アプリケーションの設計と実装" : plan.name + ": 凍結した二台の機械の間で、文字を介さずに状態を渡す橋の実装と測定";
  var allOk = facts.passed === facts.checks.length;
  var abs = rec
    ? "「" + plan.name + "」は、" + plan.fields.map(function(f){ return f.label; }).join("・") + " の " + plan.fields.length + " 項目からなる記録を、端末の中だけで追加・検索・集計・書き出しできるアプリケーションである。本稿は企画から設計、実装、検査までを記す。アプリ本体は外部に依存しない一枚の HTML (" + facts.bytes + " 文字) で、同じ本体から Android の APK、Windows の EXE、Ubuntu の AppImage・deb を作る構成を示す。中核の処理は画面から切り離した純粋な関数として書き、" + facts.checks.length + " 項目の検査のうち " + facts.passed + " 項目に合格した。"
    : "二台の機械がそれぞれ固有の凍結した変換を持つとき、一方の内部状態を他方が解釈できる状態へ写す小さな「橋」だけを訓練すれば、文字に直さずに考えかけの状態を渡せる。本稿はこの考え方を量子レジスタの上で定式化したプログラムをアプリケーションとしてまとめ、その場で実行して得た数値を報告する。" + (facts.rows.length ? "主な結果は表 1 のとおりである。" : "") + "検査は " + facts.checks.length + " 項目のうち " + facts.passed + " 項目に合格した。";
  var meta = { title: title, author: plan.author || "(著者名を plan.md の「作者:」に書いてください)", date: today, abstract: abs };
  h("1. はじめに");
  p(rec ? "企画の原文は次のとおりである: " + (plan.source || plan.purpose) + (plan.users ? " 想定する利用者は " + plan.users + " である。" : "") + " ── 記録を付ける道具は多いが、通信を前提とするものは、圏外では使えず、記録が端末の外に出る。本アプリは通信を一切行わず、記録を端末の中にだけ置く。"
        : "企画の原文は次のとおりである: " + (plan.source || plan.purpose) + " ── 機械どうしが言葉でやりとりすると、内部状態はいったん観測されて単語になり、重ね合わせの情報が失われる。橋はこの観測を挟まない。この考え方は Mostik が公表した「モデル同士を文字を介さずに交信させる」という方針に着想を得ているが、同社の方式の詳細は公開されておらず、本稿の実装はそれとは独立のものである。");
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
  p("本稿は企画書 (plan.md) から " + voice.name + " が自動で組み立てた草稿である。" + voice.name + " は Bada w9 の中で動く決まった手順のプログラムで、文中の数値と検査結果は生成時に実際に計算したものだが、背景の記述や考察は雛形に基づく。投稿や提出の前に、著者が内容を確かめ、先行研究の調査と参考文献を加える必要がある (本稿は参考文献を挙げていない)。生成日 " + today + "。");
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
  var steps = [], html = kkApp(plan, env), facts = kkFacts(plan, html, env), kit = kkKit(plan), doc = kkPaperBlocks(plan, facts, voice), files = {};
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
  var rec = plan.kind === "record";
  if (voice.id === "gpt"){
    steps.push(["① トークン化", (env && env.tokens ? env.tokens(plan.source || plan.purpose).length : (plan.source || plan.purpose).length) + (env && env.tokens ? " トークン" : " 文字") + "の企画を読む"]);
    steps.push(["② 意図解析", rec ? "記録を管理するアプリ (record)" : "BadaMostik の橋を動かすアプリ (bridge)"]);
    steps.push(["③ 計画", rec ? "項目 " + kkFieldSpec(plan.fields) + " → 入力欄・一覧・検索・合計・CSV" : "橋のプログラム " + plan.program.split("\n").filter(function(x){ return x.trim() && x.charAt(0) !== "#"; }).length + " 行 → 編集欄・実行・出力"]);
    steps.push(["④ 生成", "アプリ " + html.length + " 文字、ビルド一式 " + Object.keys(kit).length + " ファイル、論文 3 形式"]);
    steps.push(["⑤ 検証", facts.passed + " / " + facts.checks.length + " 項目に合格"]);
    steps.push(["⑥ 応答", "下に置き場所と次の手順"]);
  } else {
    steps.push(["① 読む", "「" + plan.name + "」— " + (rec ? plan.fields.length + " 項目の記録を付けるアプリ" : "二台の機械の間に橋を架ける実験のアプリ")]);
    steps.push(["② 前提と不明点", (plan.author ? "作者は " + plan.author : "作者が空欄 → 論文の著者欄に但し書きを入れる") + "。" + (plan.users ? "利用者は " + plan.users : "利用者は未記入") + "。実機での確認はここではできない"]);
    steps.push(["③ 構成", "アプリ → ビルド一式 → 検査 → 論文 (前提と範囲・限界の節を立てる)"]);
    steps.push(["④ 草稿", "アプリ " + html.length + " 文字、ビルド一式 " + Object.keys(kit).length + " ファイル、論文 3 形式"]);
    steps.push(["⑤ 自己点検", facts.checks.map(function(c){ return (c.ok ? "✓ " : "✗ ") + c.name; }).join("\n")]);
    steps.push(["⑥ 改稿と報告", facts.passed === facts.checks.length ? "不合格なし。論文には測った数値だけを書き、参考文献は捏造せず空にした" : "不合格あり。論文の検査の表にそのまま載せた"]);
  }
  return { files: files, steps: steps, facts: facts };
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
if (typeof module !== "undefined") module.exports = { kkParse: kkParse, kkPlanMd: kkPlanMd, kkReadPlan: kkReadPlan, kkApp: kkApp, kkFacts: kkFacts, kkKit: kkKit, kkMake: kkMake, kkZip: kkZip, kkSlug: kkSlug, kkFields: kkFields, KK_VOICES: KK_VOICES };
