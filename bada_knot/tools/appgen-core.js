/* appgen-core.js — Penrose 絵記号版の仕様から「式の計算アプリ」を自動で作る。
 *
 * 入力は tools/penrose-paper.js と同じ仕様 (論文 1 本ぶんの JSON)。各式の絵記号 lhs / rhs を読み、
 *   - 箱 (テンソル) を変数表の 1 行にして、仮の値を自動で入れる
 *   - 左辺が箱 1 つの最初の式は「定義」 (箱 <- 右辺)、ほかは「検算」 (左辺 <=> 右辺) にする
 *   - 全体を 1 本の Bada プログラムに書き出す
 * 生成されるアプリは Bada 結 のエンジンを同梱した 1 枚の HTML で、計算は書き出した Bada プログラムを
 * そのままエンジンに実行させて行う (アプリの画面は、その結果を式ごとに並べるだけ)。
 *
 * このファイルは node (penrose-appgen.js) と、ブラウザ (アプリ作成画面・生成されたアプリ) の両方で動く。
 */
(function(root){
"use strict";
const RING = ["x", "y", "z"];
const esc = s => String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const hash = s => { let h = 2166136261; for (const c of String(s)){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const bstr = s => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';

/* 絵記号の構文木を 1 行の絵記号に戻す */
function unparse(nd){
  switch (nd.t){
    case "num": return nd.v.toString();
    case "box": return "[" + nd.name + (nd.legs ? ":" + nd.legs.join(" ") : "") + "]";
    case "group": return "(" + unparse(nd.e) + ")";
    case "prod": return nd.items.map(unparse).join(" ");
    case "d": return "(" + (nd.cov ? "D" : "d") + " " + unparse(nd.body) + " " + nd.label + ")";
    case "I": return "(I " + unparse(nd.body) + " " + nd.v + (nd.bounds.length ? " " + nd.bounds.join(" ") : "") + ")";
    case "ones": return "(I " + nd.label + ")";
    case "sym": return (nd.anti ? "A" : "S") + "{" + nd.labels.join(" ") + "}";
    case "sum": return nd.terms.map((tm, i) => (tm.sign < 0 ? "- " : i ? "+ " : "") + unparse(tm.term)).join(" ");
  }
  throw new Error("未知の節 " + nd.t);
}
function numericName(name){
  let m = /^(-?\d+)(?:\/(\d+))?$/.exec(name); if (m) return name;
  m = /^(-?)(\d+)\.(\d+)$/.exec(name); if (m) return m[1] + m[2] + m[3] + "/1" + "0".repeat(m[3].length);
  return null;
}
function nested(rank, d, f){ let k = 0; const go = r => r === 0 ? f(k++) : "[" + Array.from({ length: d }, () => go(r - 1)).join(", ") + "]"; return go(rank); }
function defaultValue(name, rank, d, poly){
  const num = numericName(name), h = hash(name + "/" + rank), ring = RING.slice(0, d);
  if (num !== null) return rank === 0 ? num : nested(rank, d, () => num);
  const int = k => String(1 + (((h >>> (k % 5 * 3)) ^ (k * 7)) >>> 0) % 5);
  const pol = k => ring.map((v, i) => { const c = 1 + ((h >>> (i * 4 + k)) + k) % 3; return (c === 1 ? "" : c + "*") + v; }).join(" + ");
  if (rank === 0) return poly ? pol(0) + " + " + int(1) : int(0);
  return nested(rank, d, poly ? pol : int);
}

/* 1 つの辺を読み、使う箱と、積分変数を環の変数に置き換えた絵記号を返す */
function readSide(E, src, st){
  if (/\n/.test(src)) throw new Error("2 次元の絵は自動代入の対象外です");
  const ast = E.penParse(src), uses = [], seen = new Map();
  const use = (name, rank, poly) => {
    const prev = seen.get(name); if (prev !== undefined && prev !== rank) throw new Error("箱 [" + name + "] が " + prev + " 階と " + rank + " 階の両方で使われています");
    seen.set(name, rank); const u = uses.find(x => x.name === name); if (u) u.poly = u.poly || poly; else uses.push({ name, rank, poly });
  };
  const walk = (nd, calc) => {
    switch (nd.t){
      case "box": { const rank = nd.legs ? nd.legs.length : 0; if (["ε", "E", "eps"].indexOf(nd.name) >= 0 && rank === st.d) return; use(nd.name, rank, calc); return; }
      case "group": return walk(nd.e, calc);
      case "prod": return nd.items.forEach(it => walk(it, calc));
      case "sum": return nd.terms.forEach(tm => walk(tm.term, calc));
      case "d": return walk(nd.body, true);
      case "I": {
        if (!st.ivars.has(nd.v)) st.ivars.set(nd.v, RING[st.ivars.size % st.d]);
        st.renamed.push([nd.v, st.ivars.get(nd.v)]); nd.v = st.ivars.get(nd.v);
        nd.bounds.forEach(b => { const nm = b.replace(/^-/, ""); if (!/^\d+(\/\d+)?$/.test(nm)) use(nm, 0, false); });
        return walk(nd.body, true);
      }
    }
  };
  walk(ast, false);
  return { src: unparse(ast), uses, labels: E.penSketch(src).labels };
}

/* 仕様 → 計画 (変数表・式ごとの扱い) */
function plan(E, spec, d){
  d = d === 3 ? 3 : 2;
  const vars = [], byKey = new Map(), cells = [], usedAsInput = new Set();
  const varOf = (u, n) => {
    const key = u.name + "/" + u.rank; let v = byKey.get(key);
    if (!v){ v = { id: "v" + (vars.length + 1), name: u.name, rank: u.rank, poly: false, defBy: 0, first: n, expr: null }; vars.push(v); byKey.set(key, v); }
    v.poly = v.poly || u.poly; return v;
  };
  let n = 0;
  (spec.sections || []).forEach((sec, si) => (sec.equations || []).forEach(eq => {
    n++; const cell = { n, section: si, eq, mode: "value", err: null, sides: {}, notes: [] }; cells.push(cell);
    try {
      const st = { d, ivars: new Map(), renamed: [] };
      const L = readSide(E, eq.lhs, st), R = eq.rhs ? readSide(E, eq.rhs, st) : null;
      Array.from(new Map(st.renamed)).forEach(pr => { if (pr[0] !== pr[1]) cell.notes.push("積分変数 " + pr[0] + " を環の変数 " + pr[1] + " として計算"); });
      const rel = eq.rel || "=", lhsAst = E.penParse(eq.lhs);
      const single = lhsAst.t === "prod" && lhsAst.items.length === 1 && lhsAst.items[0].t === "box" ? lhsAst.items[0] : null;
      const same = R && L.labels.slice().sort().join(" ") === R.labels.slice().sort().join(" ");
      if (R && !same) cell.notes.push("左辺の自由な線 (" + (L.labels.join(" ") || "なし") + ") と右辺 (" + (R.labels.join(" ") || "なし") + ") が違います");
      let target = null;
      if (R && single && same && ["=", ":=", "≡", "<-"].indexOf(rel) >= 0 && numericName(single.name) === null && new Set(single.legs || []).size === (single.legs || []).length){
        const key = single.name + "/" + (single.legs ? single.legs.length : 0), prev = byKey.get(key);
        if (!(prev && (prev.defBy || usedAsInput.has(key))) && !R.uses.some(u => u.name === single.name)) target = single;
      }
      const side = (S, order) => {
        const vs = S.uses.map(u => varOf(u, n)); let src = S.src;
        const pairs = vs.map(v => "[" + bstr(v.name) + ", " + v.id + "]");
        if (order && order.length >= 2){ src = "[∅:" + order.join(" ") + "] " + (/^- /.test(src) ? "" : "+ ") + src; pairs.push("[" + bstr("∅") + ", " + nested(order.length, d, () => "0") + "]"); }
        return { src, vars: vs.map(v => v.id), call: "compute(studio(" + bstr(src) + ", [" + pairs.join(", ") + "]))" };
      };
      if (target){
        cell.mode = "def"; cell.sides.rhs = side(R, target.legs || []);
        R.uses.forEach(u => usedAsInput.add(u.name + "/" + u.rank));
        const v = varOf({ name: target.name, rank: target.legs ? target.legs.length : 0, poly: false }, n); v.defBy = n; cell.target = v.id;
      } else {
        const order = same && L.labels.length >= 2 ? L.labels.slice().sort() : null;
        cell.sides.lhs = side(L, order); L.uses.forEach(u => usedAsInput.add(u.name + "/" + u.rank));
        if (R){ cell.mode = "check"; cell.sides.rhs = side(R, order); R.uses.forEach(u => usedAsInput.add(u.name + "/" + u.rank)); }
      }
    } catch (e){ cell.mode = "skip"; cell.err = e && e.message ? e.message : String(e); }
  }));
  vars.forEach(v => { if (!v.defBy) v.expr = defaultValue(v.name, v.rank, d, v.poly); });
  return { d, ring: RING.slice(0, d), vars, cells };
}

/* 計画 → Bada プログラム。values は { v1: "式", … } (変数表で書き換えた値) */
function cellLines(c){
  if (c.mode === "def") return ["R" + c.n + " <- " + c.sides.rhs.call, c.target + " <- R" + c.n];
  if (c.mode === "check") return ["L" + c.n + " <- " + c.sides.lhs.call, "R" + c.n + " <- " + c.sides.rhs.call, "C" + c.n + " <- L" + c.n + " <=> R" + c.n];
  if (c.mode === "value") return ["L" + c.n + " <- " + c.sides.lhs.call];
  return [];
}
const one = s => String(s).replace(/\s+/g, " ");
function program(spec, P, values){
  values = values || {}; const out = [];
  out.push("# " + one(spec.title), "# 自動生成: Bada 結 アプリ作成 (Penrose 絵記号版の仕様から)", "# 箱の値は仮に入れたものです。書き換えて実行できます。", "", "ring " + P.ring.join(", "), "", "# ── 箱 (入力) ──");
  P.vars.filter(v => !v.defBy).forEach(v => out.push(v.id + " <- " + (values[v.id] !== undefined ? values[v.id] : v.expr) + "    # [" + one(v.name) + "]" + (v.rank ? " " + v.rank + " 階" : "")));
  P.cells.forEach(c => {
    out.push("", "# ── 式 " + c.n + (c.eq.page ? " (p." + c.eq.page + ")" : "") + ": " + one(c.eq.original) + " ──");
    if (c.mode === "skip"){ out.push("# (自動代入できません: " + one(c.err) + ")"); return; }
    c.notes.forEach(t => out.push("# " + t));
    cellLines(c).forEach(l => out.push(l));
    if (c.mode === "def") out.push("print " + bstr("式 " + c.n + "  [" + P.vars.find(v => v.id === c.target).name + "] <- ") + "\nprint R" + c.n);
    else if (c.mode === "check") out.push("print " + bstr("式 " + c.n + "  ") + "\nprint C" + c.n);
    else out.push("print " + bstr("式 " + c.n + "  ") + "\nprint L" + c.n);
  });
  return out.join("\n") + "\n";
}

/* 計画を実行する。式ごとに区切って走らせ、1 つの式の失敗がほかを止めないようにする */
function run(E, P, values){
  values = values || {}; const I = new E.Interp(), res = { vars: {}, cells: {} };
  const exec = src => { const k = I.out ? I.out.length : 0, r = I.run(src), o = r || I.out || [], bad = o.slice(k).find(x => x.t === "err"); return bad ? bad.s.replace(/^行 \d+: /, "") : null; };
  const get = name => { const sc = I.globals.find(name); return sc ? sc.v.get(name) : undefined; };
  const str = v => v === undefined || v === null ? "" : E.show(v, I);
  exec("ring " + P.ring.join(", "));
  P.vars.forEach(v => { if (v.defBy) return; const err = exec(v.id + " <- " + (values[v.id] !== undefined ? values[v.id] : v.expr)); res.vars[v.id] = err ? { err } : { text: str(get(v.id)) }; });
  P.cells.forEach(c => {
    const r = res.cells[c.n] = { mode: c.mode };
    if (c.mode === "skip"){ r.err = c.err; return; }
    const bad = [].concat(c.sides.lhs ? c.sides.lhs.vars : [], c.sides.rhs ? c.sides.rhs.vars : []).map(id => P.vars.find(v => v.id === id)).find(v => res.vars[v.id] && res.vars[v.id].err);
    if (bad){ r.err = "箱 [" + bad.name + "] の値がありません" + (bad.defBy ? " (式 " + bad.defBy + " が計算できていません)" : ""); if (c.mode === "def") res.vars[c.target] = { err: r.err }; return; }
    for (const line of cellLines(c)){ const err = exec(line); if (err){ r.err = err; break; } }
    if (c.mode === "def"){ if (r.err) res.vars[c.target] = { err: r.err }; else { r.rhs = str(get("R" + c.n)); res.vars[c.target] = { text: r.rhs }; } return; }
    if (r.err) return;
    r.lhs = str(get("L" + c.n));
    if (c.mode === "check"){ r.rhs = str(get("R" + c.n)); const C = get("C" + c.n); r.same = !!(C && C.same); r.ord = C && typeof C.ord === "number" ? C.ord : null; }
  });
  return res;
}
/* 関係記号ごとの判定。ord は左辺と右辺の大小 (-1, 0, 1)。数どうしでなければ null */
function verdict(rel, r){
  rel = rel || "=";
  if (["=", ":=", "≡", "<-"].indexOf(rel) >= 0) return r.same ? ["ok", "入れた値で両辺が一致"] : ["ng", "いまの値では両辺が一致しません (箱の値を変えて確かめられます)"];
  if (rel === "≠") return r.same ? ["ng", "入れた値では両辺が一致します"] : ["ok", "入れた値で両辺は異なります"];
  const t = { "≥": o => o >= 0, "≤": o => o <= 0, "<": o => o < 0, ">": o => o > 0 }[rel];
  if (t) return r.ord === null ? ["na", "数どうしではないので大小は比べません"] : t(r.ord) ? ["ok", "入れた値で " + rel + " が成り立ちます"] : ["ng", "入れた値では " + rel + " が成り立ちません"];
  return ["na", "関係 " + rel + " は自動では判定しません (両辺の値だけを示します)"];
}
function stats(E, spec, d){
  const P = plan(E, spec, d), R = run(E, P), s = { total: P.cells.length, def: 0, check: 0, value: 0, failed: 0, vars: P.vars.filter(v => !v.defBy).length, errors: [] };
  P.cells.forEach(c => { const r = R.cells[c.n]; if (r.err){ s.failed++; s.errors.push("式 " + c.n + ": " + r.err); } else s[c.mode]++; });
  return s;
}
function checkSpec(E, spec){
  const errs = [];
  if (!spec || typeof spec !== "object") return ["仕様が JSON のオブジェクトではありません"];
  if (typeof spec.title !== "string" || !spec.title) errs.push("title がありません");
  if (!Array.isArray(spec.sections)) errs.push("sections がありません");
  (spec.sections || []).forEach((sec, si) => (sec.equations || []).forEach((eq, ei) => {
    const at = "sections[" + si + "].equations[" + ei + "]";
    if (typeof eq.original !== "string") errs.push(at + ".original がありません");
    ["lhs", "rhs"].forEach(k => { if (k === "lhs" && typeof eq.lhs !== "string"){ errs.push(at + ".lhs がありません"); return; } if (typeof eq[k] === "string" && eq[k]){ try { E.penSketch(eq[k]); } catch (e){ errs.push(at + "." + k + ": " + e.message); } } });
  }));
  return errs;
}

/* ───────── 生成されるアプリの画面 ───────── */
const APP_CSS = `
:root{ --bg:#0b0e14; --ink:#0d1120; --card:#121829; --line:#26304a; --fg:#dbe4ff; --dim:#8b97b8; --acc:#c8a44a; --acc2:#2dd4bf; --ok:#4ade80; --ng:#f59e0b; --bad:#f87171; }
*{ box-sizing:border-box; } body{ margin:0; background:var(--bg); color:var(--fg); font:15px/1.7 "Noto Sans JP","Hiragino Sans","Yu Gothic UI","IPAGothic",sans-serif; }
main{ max-width:980px; margin:0 auto; padding:22px 18px 70px; } h1{ font-size:23px; line-height:1.35; margin:6px 0 4px; }
h2{ font-size:17px; color:var(--acc); margin:30px 0 8px; border-bottom:1px solid var(--line); padding-bottom:4px; }
a{ color:var(--acc2); } .dim{ color:var(--dim); font-size:13px; } .badge{ display:inline-block; border:1px solid var(--acc); color:var(--acc); border-radius:999px; padding:1px 12px; font-size:12px; }
.card{ background:var(--card); border:1px solid var(--line); border-radius:12px; padding:13px 15px; margin:12px 0; }
.orig{ font-family:"DejaVu Serif","Noto Serif JP",serif; font-size:16px; background:var(--ink); border-left:3px solid var(--acc); border-radius:6px; padding:7px 12px; white-space:pre-wrap; overflow-wrap:anywhere; }
.row{ display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin:10px 0 4px; } .rel{ font-size:24px; color:var(--acc); padding:0 4px; }
.dg{ background:var(--ink); border:1px solid var(--line); border-radius:10px; padding:6px; max-width:100%; overflow:auto; } .dg svg{ display:block; max-width:100%; height:auto; }
.mono, pre, textarea, input{ font-family:"DejaVu Sans Mono","Cascadia Mono",Consolas,monospace; }
.res{ background:var(--ink); border:1px solid var(--line); border-radius:8px; padding:8px 11px; margin-top:8px; font-size:13px; } .res pre{ margin:2px 0; white-space:pre-wrap; overflow-wrap:anywhere; color:var(--acc2); font-size:13px; }
.tag{ display:inline-block; border-radius:6px; padding:0 8px; font-size:12px; margin-right:8px; border:1px solid var(--line); color:var(--dim); }
.tag.def{ color:var(--acc); border-color:var(--acc); } .ok{ color:var(--ok); } .ng{ color:var(--ng); } .na{ color:var(--dim); }
table{ border-collapse:collapse; width:100%; font-size:13px; } td,th{ border:1px solid var(--line); padding:4px 8px; text-align:left; vertical-align:top; } th{ color:var(--dim); font-weight:normal; }
input[type=text]{ width:100%; background:var(--ink); color:var(--fg); border:1px solid var(--line); border-radius:6px; padding:4px 7px; font-size:13px; } input.bad{ border-color:var(--bad); } .bad{ color:var(--bad); }
textarea{ width:100%; min-height:260px; background:var(--ink); color:var(--fg); border:1px solid var(--line); border-radius:8px; padding:9px; font-size:12.5px; line-height:1.5; }
button, select{ background:#1b2440; color:var(--fg); border:1px solid var(--line); border-radius:8px; padding:6px 13px; font-size:13px; cursor:pointer; } button:hover{ border-color:var(--acc); }
.bar{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:8px 0; } .sum{ font-size:13px; }
details summary{ cursor:pointer; color:var(--acc); }`;

function mount(E, spec, doc, opts){
  opts = opts || {};
  const $ = id => doc.getElementById(id), el = $("app");
  let d = opts.d === 3 ? 3 : 2, P = plan(E, spec, d), values = {};
  const sketch = src => { try { return E.penSketch(src).svg; } catch (e){ return '<span class="ng">' + esc(e.message) + "</span>"; } };
  function frame(){
    const h = [], nDef = P.cells.filter(c => c.mode === "def").length;
    h.push('<p><span class="badge">自動生成アプリ</span> <span class="dim">Bada 結 アプリ作成 ・ Penrose 絵記号版の仕様から</span></p>');
    h.push("<h1>" + esc(spec.title) + "</h1>");
    h.push('<p class="dim">' + esc(spec.author || "") + (spec.source ? " ・ 原論文: " + esc(spec.source) : "") + " ・ 式 " + P.cells.length + " 個</p>");
    if (spec.summary) h.push('<div class="card"><b>要旨</b><br>' + esc(spec.summary) + "</div>");
    h.push('<div class="card sum"><b>このアプリについて</b><br>論文の式を絵記号から読み取り、箱 (テンソル) に値を入れて両辺を厳密に計算します。左辺が箱 1 つの最初の式は<b>定義</b>として右辺から計算し (' + nDef + " 個)、その値を後の式で使います。ほかの式は両辺を比べる<b>検算</b>です。<br>箱の値は自動で入れた<b>仮の値</b>です。検算の結果は「その値を入れたとき両辺が合うか」であって、論文の主張の正しさを判定するものではありません。</div>");
    h.push('<h2>箱の値 (入力)</h2><div class="bar"><label class="dim">次元 <select id="dim"><option value="2">2</option><option value="3">3</option></select></label><button id="go">計算する</button><button id="reset">値を初期値に戻す</button><span id="status" class="dim"></span></div>');
    h.push('<div class="dim">値は Bada の式で書きます。数 <span class="mono">3</span>、<span class="mono">1/2</span>、多項式 <span class="mono">' + P.ring.map((v, i) => (i + 1) + "*" + v).join(" + ") + '</span>、行列 <span class="mono">[[1, 2], [3, 4]]</span>。輪 (微分) と ∫ は環の変数 ' + P.ring.join(", ") + " で計算します。</div>");
    h.push('<table><thead><tr><th style="width:26%">箱</th><th style="width:7%">階数</th><th>値</th><th style="width:16%">初出</th></tr></thead><tbody>');
    P.vars.forEach(v => h.push("<tr><td class=\"mono\">[" + esc(v.name) + "]</td><td>" + v.rank + "</td><td>" + (v.defBy ? '<span class="tag def">式 ' + v.defBy + ' で定義</span><span class="mono" id="val-' + v.id + '"></span>' : '<input type="text" id="in-' + v.id + '" value="' + esc(values[v.id] !== undefined ? values[v.id] : v.expr) + '"><div class="bad" id="err-' + v.id + '"></div>') + "</td><td class=\"dim\">式 " + v.first + "</td></tr>"));
    h.push("</tbody></table>");
    let sec = -1;
    P.cells.forEach(c => {
      if (c.section !== sec){ sec = c.section; const S = spec.sections[sec]; h.push("<h2>" + esc(S.heading) + "</h2>" + (S.text ? "<p>" + esc(S.text) + "</p>" : "")); }
      const eq = c.eq;
      h.push('<div class="card"><div class="dim"><span class="tag' + (c.mode === "def" ? " def" : "") + '">' + ({ def: "定義", check: "検算", value: "値", skip: "対象外" })[c.mode] + "</span>式 " + c.n + (eq.page ? " ・ 原論文 p." + esc(eq.page) : "") + "</div>");
      h.push('<div class="orig">' + esc(eq.original) + "</div>");
      h.push('<div class="row"><div class="dg">' + sketch(eq.lhs) + "</div>" + (eq.rhs ? '<div class="rel">' + esc(eq.rel || "=") + '</div><div class="dg">' + sketch(eq.rhs) + "</div>" : "") + "</div>");
      if (eq.reading) h.push('<div class="dim">' + esc(eq.reading) + "</div>");
      h.push('<div class="res" id="res-' + c.n + '"></div></div>');
    });
    h.push('<h2>Bada プログラム</h2><p class="dim">このアプリの計算は、下の Bada プログラムを Bada 結 のエンジンで実行したものです。書き換えて実行できます (Bada 結 のコンソールに貼っても動きます)。</p>');
    h.push('<textarea id="prog" spellcheck="false"></textarea><div class="bar"><button id="runprog">このプログラムを実行</button><button id="saveprog">.bada を保存</button></div><pre class="res" id="progout" style="white-space:pre-wrap"></pre>');
    el.innerHTML = h.join("\n"); $("dim").value = String(d);
    $("go").onclick = compute; $("reset").onclick = () => { values = {}; frame(); };
    $("dim").onchange = () => { d = +$("dim").value; values = {}; P = plan(E, spec, d); frame(); };
    P.vars.forEach(v => { const i = $("in-" + v.id); if (i) i.onchange = compute; });
    $("runprog").onclick = () => { const out = E.runBada($("prog").value) || []; $("progout").textContent = out.filter(o => o.t !== "svg").map(o => (o.t === "err" ? "エラー: " : "") + o.s).join("\n"); };
    $("saveprog").onclick = () => { const a = doc.createElement("a"); a.href = URL.createObjectURL(new Blob([$("prog").value], { type: "text/plain" })); a.download = (opts.name || "paper") + ".bada"; a.click(); };
    compute();
  }
  function compute(){
    P.vars.forEach(v => { const i = $("in-" + v.id); if (i) values[v.id] = i.value.trim() || v.expr; });
    const R = run(E, P, values); let ok = 0, ng = 0, fail = 0;
    P.vars.forEach(v => { const r = R.vars[v.id] || {}; if (v.defBy){ $("val-" + v.id).textContent = r.err ? "(計算できていません)" : r.text.replace(/\n/g, " ; "); } else { $("err-" + v.id).textContent = r.err || ""; $("in-" + v.id).className = r.err ? "bad" : ""; } });
    P.cells.forEach(c => {
      const r = R.cells[c.n], box = $("res-" + c.n), h = [];
      if (r.err){ fail++; h.push('<span class="bad">計算できません: ' + esc(r.err) + "</span>"); }
      else if (c.mode === "def"){ h.push('<span class="lab dim">[' + esc(P.vars.find(v => v.id === c.target).name) + "] ← 右辺</span><pre>" + esc(r.rhs) + "</pre>"); }
      else if (c.mode === "value"){ h.push('<span class="lab dim">値</span><pre>' + esc(r.lhs) + "</pre>"); }
      else { const v = verdict(c.eq.rel, r); if (v[0] === "ok") ok++; else if (v[0] === "ng") ng++; h.push('<span class="lab dim">左辺</span><pre>' + esc(r.lhs) + '</pre><span class="lab dim">右辺</span><pre>' + esc(r.rhs) + '</pre><span class="' + v[0] + '">' + ({ ok: "✓ ", ng: "≠ ", na: "― " })[v[0]] + esc(v[1]) + "</span>"); }
      c.notes.forEach(t => h.push('<div class="dim">' + esc(t) + "</div>"));
      box.innerHTML = h.join("");
    });
    $("status").textContent = "定義 " + P.cells.filter(c => c.mode === "def").length + " ・ 検算 一致 " + ok + " / 不一致 " + ng + (fail ? " ・ 計算できない式 " + fail : "");
    $("prog").value = program(spec, P, values);
  }
  frame();
  return { plan: () => P, compute };
}

/* エンジン・この核・仕様を 1 枚の HTML にまとめる */
const json = o => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
function buildApp(engineSrc, coreSrc, spec, name){
  if (/<\/script/i.test(engineSrc) || /<\/script/i.test(coreSrc)) throw new Error("埋め込むスクリプトに script の閉じタグが含まれています");
  return '<!DOCTYPE html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(spec.title) + " — 自動生成アプリ</title><style>" + APP_CSS + '</style></head><body><main id="app"></main>\n'
    + "<script>window.BADA_EMBED = true;<\/script>\n<script id=\"engine-src\">" + engineSrc + "<\/script>\n<script id=\"core-src\">" + coreSrc + "<\/script>\n"
    + '<script type="application/json" id="penrose-spec">' + json(spec) + "<\/script>\n"
    + "<script>AppGen.mount(BadaKnot, JSON.parse(document.getElementById('penrose-spec').textContent), document, { name: " + json(name || "paper") + " });<\/script>\n</body></html>\n";
}
/* index.html のエンジン部分を取り出し、単体起動 (boot) を止めた形にする */
function engineFrom(html){
  const m = html.match(/<script>([\s\S]*)<\/script>/); if (!m) throw new Error("エンジンの <script> が見つかりません");
  const tail = 'if (typeof document !== "undefined"){', k = m[1].lastIndexOf(tail); if (k < 0) throw new Error("エンジンの起動部分が見つかりません");
  return m[1].slice(0, k) + 'if (typeof document !== "undefined" && !window.BADA_EMBED){' + m[1].slice(k + tail.length);
}

const AppGen = { plan, program, run, verdict, stats, checkSpec, mount, buildApp, engineFrom, unparse, defaultValue, APP_CSS, json, esc };
root.AppGen = AppGen;
if (typeof module !== "undefined" && module.exports) module.exports = AppGen;
})(typeof globalThis !== "undefined" ? globalThis : this);
