/*
 * agent.js — エージェント (検査官): 会議と成果物を、例外なく点検する参加者
 *
 * 性格: 冷たく、形式ばっていて、秩序 (数値のつじつま・規則) からの外れを 1 つも見逃さない、という口調の人物。
 *   BadaMostik のための独自の人物で、映画などの登場人物の名前や台詞は使っていない。
 * していること: すでに出ている検算・稟議・製作の結果を集めて、「異常」「逸脱」「未確認」に分けて並べる。
 *   利用者のリポジトリ (Bada・tuplenetwork) の目録のうち、要望と言葉が重なるものを「参照」として添える (link.js が探して渡す)。
 * していないこと: 自分で考えること。これは決まった規則で文を組み立てるもので、人工知能 (まして超人工知能) ではない。
 *   自分を増やすこと・端末の外に働きかけること・利用者の操作を妨げることは、しない (その機能が無い)。
 */
(function (global) {
  "use strict";
  var KEY = "badamostik:agent:off", NAME = "エージェント (検査官)", ERR = "異常", DEV = "逸脱", UNK = "未確認", REF = "参照";
  function store() { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; } }
  var off = false; try { var s0 = store(); off = !!s0 && s0.getItem(KEY) === "1"; } catch (e) { off = false; }
  function enabled() { return !off; }
  function setEnabled(on) { off = !on; try { var s = store(); if (s) s.setItem(KEY, off ? "1" : "0"); } catch (e) { } return !off; }
  /* 点検する。ctx = { final, checks: [{id, title, ok, detail}], stamps: [{name, stamp, remark, custom}], kind: {name, cannot, fallback}, council: {used, ok, reduced}, revision: [..], evolution: {generation, used} }
   * → { findings: [{level, where, text}], counts: {err, dev, unk}, verdict } */
  function inspect(ctx) {
    var f = [], put = function (level, where, text) { f.push({ level: level, where: where, text: String(text) }); };
    (ctx.checks || []).forEach(function (c) { if (!c.ok) put(ERR, "検算 " + c.id, c.title + " が合わない: " + c.detail); });
    (ctx.stamps || []).forEach(function (s) {
      if (/^社長/.test(s.name)) return;
      if (s.stamp === "差し戻し") put(ERR, s.name, s.remark); else if (s.stamp === "条件付き承認") put(DEV, s.name, s.remark);
      else if (s.stamp === "保留" && ctx.final) put(UNK, s.name, "判定の規則が無いので、だれも判定していない");
    });
    if (ctx.kind) {
      if (ctx.kind.fallback) put(DEV, "アプリの型", "要望が、作れる型に合わなかった。出来たのは「" + ctx.kind.name + "」で、要望そのものではない");
      (ctx.kind.cannot || []).forEach(function (w) { put(DEV, "作れなかったもの", "「" + w + "」は、アプリに入っていない"); });
    }
    if (ctx.council && ctx.council.used) {
      if (ctx.final && !ctx.council.ok) put(DEV, "Claude との会議", "Claude が作ったアプリは検査に通らず、使われなかった");
      if (ctx.council.reduced) put(DEV, "Claude との会議", "出来たアプリは、中心の働きだけの縮小版である");
      put(UNK, "外への送信", "要望・企画・参考文献の抜粋が、api.anthropic.com に送られた。送ってよい内容だったかは、確かめていない");
    }
    if (ctx.revision && ctx.revision.length) put(UNK, "改訂", "改訂案 " + ctx.revision.length + " 件を採用した。人を実際に手配できるかは、確かめていない");
    if (ctx.evolution && ctx.evolution.used && ctx.evolution.used.length) put(UNK, "自己進化", "レポートから覚えた言葉 (" + ctx.evolution.used.map(function (u) { return u.words.join("・"); }).join("、") + ") で技法を選んだ。言葉の数え上げで覚えたもので、意味が合っているかは、確かめていない");
    if (ctx.final) { put(UNK, "実機", "出来たアプリを、実際の端末 (Android・Windows・Ubuntu) で動かす確認は、していない"); if ((ctx.stamps || []).some(function (s) { return s.stamp === "条件付き承認" && !/^社長/.test(s.name); })) put(UNK, "条件への対応", "条件への対応が済んだかどうかは、だれも確かめていない"); }
    (ctx.related || []).forEach(function (x) { put(REF, x.repo + "/" + x.path, x.title + (x.words && x.words.length ? " (要望と重なる言葉: " + x.words.join("・") + ")" : "")); });
    var n = function (l) { return f.filter(function (x) { return x.level === l; }).length; }, counts = { err: n(ERR), dev: n(DEV), unk: n(UNK), ref: n(REF) };
    return { findings: f, counts: counts, final: !!ctx.final, verdict: counts.err ? "不適合" : counts.dev ? "監視を続ける" : ctx.final ? "適合" : "保留" };
  }
  var LINES = { "不適合": "この案件は、規則に合っていません。直るまで、先へ進めることは認められません。", "監視を続ける": "規則からの外れがあります。致命的ではありません。ですが、私は見逃しません。",
    "適合": "異常も逸脱も、見つかりませんでした。珍しいことです。この状態を保ってください。", "保留": "いまのところ、外れは見つかりません。出来上がってから、もう一度点検します。" };
  // 会議に出す発言
  function turn(r) {
    var by = function (l) { return r.findings.filter(function (x) { return x.level === l; }); }, sec = function (l, head) { var xs = by(l); return xs.length ? "\n" + head + "\n" + xs.map(function (x, i) { return "  " + (i + 1) + ". [" + x.where + "] " + x.text; }).join("\n") : ""; };
    return { role: "agent", name: NAME, label: r.final ? "最終の点検" : "事前の点検",
      text: "点検の結果を伝えます。異常 " + r.counts.err + " 件、逸脱 " + r.counts.dev + " 件、未確認 " + r.counts.unk + " 件。判定は「" + r.verdict + "」です。\n" + LINES[r.verdict] +
        sec(ERR, "■ 異常 (検算に合わないもの・差し戻し)") + sec(DEV, "■ 逸脱 (条件が付いたもの・要望どおりでないもの)") + sec(UNK, "■ 未確認 (だれも確かめていないもの)") + sec(REF, "■ 参照 (あなたのリポジトリ Bada・tuplenetwork の目録のうち、要望と言葉が重なるもの。判定には数えません)") +
        "\n(この発言は、すでに出ている検算と稟議の結果を、決まった規則で並べたものです。人工知能が考えたものではありません。" + (r.final ? "" : "止めるには /agent 止める。") + ")" };
  }
  // 成果物に入れる記録
  function md(r, request) {
    return "# エージェント (検査官) の点検\n\n要望: " + String(request || "").trim() + "\n\n**判定: " + r.verdict + "** — 異常 " + r.counts.err + " 件・逸脱 " + r.counts.dev + " 件・未確認 " + r.counts.unk + " 件\n\n" +
      "エージェント (検査官) は、冷たく形式ばった口調で、規則からの外れを例外なく並べる、会議の参加者です。BadaMostik のための独自の人物です。すでに出ている検算・稟議・製作の結果を、決まった規則で「異常」「逸脱」「未確認」に分けています。**人工知能 (まして超人工知能) ではなく、自分で考えてはいません。** 自分を増やすこと・端末の外に働きかけること・利用者の操作を妨げることは、しません。\n\n" +
      (r.findings.length ? "| 区分 | 場所 | 内容 |\n|---|---|---|\n" + r.findings.map(function (x) { return "| " + x.level + " | " + x.where + " | " + x.text.replace(/\|/g, "／").replace(/\n/g, " ") + " |"; }).join("\n") + "\n" : "外れは、見つかりませんでした。\n") +
      "\n> " + LINES[r.verdict] + "\n";
  }
  var api = { NAME: NAME, ERR: ERR, DEV: DEV, UNK: UNK, REF: REF, inspect: inspect, turn: turn, md: md, enabled: enabled, setEnabled: setEnabled };
  global.BadaMostikAgent = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
