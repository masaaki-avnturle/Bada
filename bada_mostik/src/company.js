/*
 * company.js — 企業の役職ごとの審議と決裁 (稟議)
 *
 * 会議で決まった企画を、企業の役職の順に回して、役職ごとの視点で審議する。
 *   社員代表 (プランナー・エンジニア・プログラマー・デザイナー・品質保証・営業・サポート)
 *   → 専門の部門 (法務・経理・人事・広報・情報セキュリティ)
 *   → 管理職 (主任 → 係長 → 課長 → 次長 → 部長 → 本部長)
 *   → 経営層 (執行役員 → 取締役 → 常務 → 専務 → 副社長 → 社外取締役 → 監査役 → 会長 → 社長の決裁)
 *
 * ここでの審議は、人や言語モデルの判断ではない。役職ごとに決めてある規則を、企画の数値・検算の結果・出来たアプリに
 * 当てはめて、承認 / 条件付き承認 / 差し戻し / 保留 を出す (根拠の数値を付ける)。社長の決裁は、全員の判定から決まる。
 * Claude と会議するときは、この結果を Claude に渡し、Claude が管理職・社員代表と役員会の役を務めて、意見を述べる (council.js)。
 * 役職は足せる (add)。規則を持たない役職は「保留」になり、Claude との会議でだけ意見を述べる。
 */
(function (global) {
  "use strict";
  var OK = "承認", COND = "条件付き承認", BACK = "差し戻し", HOLD = "保留";
  var TIERS = [{ id: "staff", name: "社員代表" }, { id: "office", name: "専門の部門" }, { id: "manager", name: "管理職" }, { id: "board", name: "経営層" }];
  function A(t) { return { stamp: OK, remark: t }; }
  function C(t) { return { stamp: COND, remark: t }; }
  function R(t) { return { stamp: BACK, remark: t }; }
  function H(t) { return { stamp: HOLD, remark: t }; }
  var LATER = "アプリが出来て、検算が済んでから判定する";
  function chk(c, id) { var x = (c.checks || []).filter(function (k) { return k.id === id; })[0]; return x || null; }
  // 検算の項目 ids がすべて合っていれば承認、合わなければ差し戻し (項目がまだ無ければ保留)
  function byChecks(c, ids, okText) {
    var xs = ids.map(function (id) { return chk(c, id); });
    if (xs.some(function (x) { return !x; })) return H(LATER);
    var bad = xs.filter(function (x) { return !x.ok; });
    return bad.length ? R("検算が合わない: " + bad.map(function (x) { return x.title + " (" + x.detail + ")"; }).join(" / ")) : A(okText || xs.map(function (x) { return x.title + ": " + x.detail; }).join(" / "));
  }
  function sumWeeks(fs) { return Math.round(fs.reduce(function (s, f) { return s + (+f.weeks || 0); }, 0) * 10) / 10; }
  function names(fs) { return fs.map(function (f) { return f.name; }).join("、"); }
  function phase(p, name) { return (p.milestones || []).filter(function (m) { return m.phase === name; })[0] || null; }

  var ROLES = [
    // ── 社員代表 ──
    { id: "planner", name: "プランナー代表", tier: "staff", view: "要望と企画が合っているか (起案)",
      check: function (c) {
        if (!c.kind) return H(LATER);
        if (c.kind.fallback) return C("要望が、作れる型に合わなかった。" + (c.kind.name || "汎用") + "のアプリになったので、要望のうち入っていない部分を利用者に伝える");
        return c.kind.cannot && c.kind.cannot.length ? C("要望のうち作れないもの: " + c.kind.cannot.join("、") + "。アプリと記録に書いてある") : A("要望から「" + c.kind.name + "」のアプリになった。初版の機能: " + names(c.plan.features));
      } },
    { id: "engineer", name: "エンジニア代表", tier: "staff", view: "実際に作れるか、出来たアプリが検査に通るか",
      check: function (c) { return byChecks(c, ["G8"]); } },
    { id: "programmer", name: "プログラマー代表", tier: "staff", view: "ソースコードの技法と、見本のコードの確かさ",
      check: function (c) {
        if (!c.tech) return H("技法集を使っていない");
        if (!c.tech.checked) return R("技法集の見本に、検算に合格しないものがある");
        if (c.council && c.council.codeBad) return C("Claude のエンジニア役の見本のコード " + c.council.codeBad + " 個に構文エラーがあった。直してから使う");
        return c.tech.found ? A("要望に合う技法 " + c.tech.found + " 個 (" + c.tech.names.join("、") + ")。見本は実行して検算に合格") : C("要望の言葉に合う技法が、技法集に無い。基本の技法 (" + c.tech.names.join("、") + ") だけで作ることになる");
      } },
    { id: "designer", name: "デザイナー代表", tier: "staff", view: "画面がスマートフォンの幅でも使えるか",
      check: function (c) {
        if (c.html == null) return H(LATER);
        return /<meta[^>]+name\s*=\s*["']?viewport/i.test(c.html) ? A("画面の幅に合わせる指定 (viewport) がある。対応環境: " + c.plan.platforms.join("・")) : C("画面の幅に合わせる指定 (viewport) が無い。スマートフォンで小さく表示されるおそれがある");
      } },
    { id: "qa", name: "品質保証代表", tier: "staff", view: "試験の量と、アプリの式の検算",
      check: function (c) {
        if (c.logic === undefined) return H(LATER);
        var n = c.logic ? c.logic.cases + c.logic.laws + c.logic.behaviors : 0, t = phase(c.plan, "試験");
        if (c.logic && !c.logic.ok) return R("アプリの式や動作の検算に、合わないものがある");
        if (!n) return C("このアプリには、検算できる式や動作の事例が無い。開いて動かして確かめる");
        return A("アプリの式と動作を " + n + " 件検算して、すべて合った" + (t ? "。試験の期間は " + t.weeks + " 週間" : ""));
      } },
    { id: "sales", name: "営業代表", tier: "staff", view: "だれに届けるか、成果を何で測るか",
      check: function (c) { return c.plan.target && c.plan.kpi ? A("対象: " + c.plan.target + " / 指標: " + c.plan.kpi) : C("対象の利用者か、成果の指標が決まっていない"); } },
    { id: "support", name: "サポート代表", tier: "staff", view: "利用者への説明がそろっているか",
      check: function (c) {
        if (!c.files) return H(LATER);
        return c.files.indexOf("README.md") >= 0 ? A("使い方の説明 (README.md) が成果物にある" + (c.kind && c.kind.cannot && c.kind.cannot.length ? "。作れないものも書いてある" : "")) : C("使い方の説明 (README.md) が成果物に無い");
      } },
    // ── 専門の部門 ──
    { id: "legal", name: "法務", tier: "office", view: "ほかの人の権利と、外部のサービスの利用",
      check: function (c) {
        var g = chk(c, "G8"); if (!g) return H(LATER);
        if (!g.ok && /外部の資源や通信/.test(g.detail)) return R("アプリが外部の資源や通信を使っている: " + g.detail);
        return c.refs ? C("参考文献 " + c.refs + " 件の全文が、成果物に入る。成果物をほかの人に配るときは、文献の権利を確かめる") : A("アプリは外部の資源を読み込まず、通信もしない。参考文献は使っていない");
      } },
    { id: "accounting", name: "経理", tier: "office", view: "工数の計算が合っているか",
      check: function (c) { return byChecks(c, ["G1", "G2"]); } },
    { id: "hr", name: "人事", tier: "office", view: "人数と、無理のない体制か",
      check: function (c) {
        var p = c.plan; if (p.team <= 1) return C("担当が 1 人で、代わりがいない。休みや病気のときに日程が止まる");
        return A("体制は " + p.team + " 人。合計 " + p.estimate.person_weeks + " 人週を " + p.total_weeks + " 週間で進める");
      } },
    { id: "pr", name: "広報", tier: "office", view: "外に出す名前と説明",
      check: function (c) {
        if (c.html == null) return H(LATER);
        var m = /<title>([^<]*)<\/title>/i.exec(c.html), t = m ? m[1].trim() : "";
        return t ? A("アプリの名前は「" + t + "」。説明の文書 (論文) が成果物にある") : C("アプリに名前 (title) が付いていない");
      } },
    { id: "security", name: "情報セキュリティ", tier: "office", view: "データがどこに置かれ、どこに送られるか",
      check: function (c) {
        if (c.council && c.council.used) return C("Claude との会議で、要望・企画・参考文献の抜粋が api.anthropic.com に送られる。アプリ自体は通信しない。API キーは保存していない");
        return A("会議も製作も、この端末の中だけで行った (どこにも送っていない)。アプリのデータは端末の中に置く");
      } },
    // ── 管理職 ──
    { id: "chief", name: "主任", tier: "manager", view: "現場で最初に作るものがはっきりしているか",
      check: function (c) { var f = c.plan.features.filter(function (x) { return x.priority === 1; }); return f.length ? A("最初に作るもの (最重要): " + names(f)) : C("最重要の機能が決まっていない。どれから作るかを決める"); } },
    { id: "subsection", name: "係長", tier: "manager", view: "作業の割り当てにかたよりが無いか",
      check: function (c) {
        var fs = c.plan.features, sum = sumWeeks(fs), big = fs.slice().sort(function (a, b) { return b.weeks - a.weeks; })[0];
        if (!big || !sum) return C("機能ごとの工数が無い");
        var share = Math.round(big.weeks / sum * 100);
        return share > 50 ? C("「" + big.name + "」だけで工数の " + share + "% を占める (" + big.weeks + " / " + sum + " 人週)。小さく分けて割り当てる") : A("機能 " + fs.length + " 件、合わせて " + sum + " 人週。いちばん大きい「" + big.name + "」が " + share + "%");
      } },
    { id: "section", name: "課長", tier: "manager", view: "工程の順と、日程の積み上げ",
      check: function (c) { return byChecks(c, ["G4", "G5"]); } },
    { id: "deputy", name: "次長", tier: "manager", view: "試験に十分な期間を取っているか",
      check: function (c) {
        var t = phase(c.plan, "試験"), all = c.plan.total_weeks; if (!t || !all) return C("試験の工程が日程に無い");
        var share = Math.round(t.weeks / all * 100);
        return share < 10 ? C("試験の期間が全体の " + share + "% (" + t.weeks + " / " + all + " 週間) しかない。10% 以上にする") : A("試験の期間は " + t.weeks + " 週間で、全体 " + all + " 週間の " + share + "%");
      } },
    { id: "department", name: "部長", tier: "manager", view: "部の人員で、初版の範囲を作りきれるか",
      check: function (c) {
        var p = c.plan, per = Math.round(p.features.length / p.team * 10) / 10;
        return per > 4 ? C("1 人あたりの機能が " + per + " 件 (" + p.features.length + " 件 ÷ " + p.team + " 人)。4 件を超えるので、次期に回すか人を増やす") : A("1 人あたりの機能は " + per + " 件 (" + p.features.length + " 件 ÷ " + p.team + " 人)。次期に回す機能 " + p.later.length + " 件");
      } },
    { id: "division", name: "本部長", tier: "manager", view: "部門をまたぐ対応環境と、配布の形",
      check: function (c) {
        if (c.packages == null) return H(LATER);
        var p = c.plan;
        if (p.platforms.length >= 3 && p.team <= 2) return C("対応環境 " + p.platforms.length + " つ (" + p.platforms.join("・") + ") を " + p.team + " 人で受け持つ。環境ごとの確認の担当を決める");
        return A("対応環境: " + p.platforms.join("・") + "。配布用のビルド一式 (APK・EXE・deb) が " + c.packages + " 種類そろっている");
      } },
    // ── 経営層 ──
    { id: "cto", name: "執行役員 (技術担当)", tier: "board", view: "技術の選び方と、言語モデルの使い方",
      check: function (c) {
        if (!c.kind && !(c.council && c.council.used)) return H(LATER);
        if (c.council && c.council.used) return c.council.ok ? (c.council.reduced ? C("Claude (" + c.council.model + ") が作ったアプリは、中心の働きだけの縮小版になった。省いた働きを次期の計画に入れる") : A("アプリ本体は Claude (" + c.council.model + ") が会議を経て作り、検査と試運転に通った"))
          : C("Claude が作ったアプリは検査に通らず、同梱のエンジンのアプリになった。要望の一部しか入っていない");
        return A("アプリ本体は同梱のエンジン (BadaClaude) が作った。言語モデルは使っていない" + (c.kind ? " (型: " + c.kind.name + ")" : ""));
      } },
    { id: "cfo", name: "執行役員 (財務担当)", tier: "board", view: "かかる工数と費用",
      check: function (c) {
        var e = c.plan.estimate, t = "合計 " + e.person_weeks + " 人週 (実装 " + e.impl + " 人週)";
        return c.council && c.council.used ? C(t + "。このほかに、Claude の API の利用料がかかった (利用者のキー)") : A(t + "。外部のサービスの費用は無い");
      } },
    { id: "director", name: "取締役", tier: "board", view: "初版の範囲と、次期に回すもの",
      check: function (c) { return byChecks(c, ["G7"]); } },
    { id: "managing", name: "常務取締役", tier: "board", view: "日常の執行: 期限を守れるか",
      check: function (c) {
        var g = chk(c, "G6"); if (!g) return H(LATER);
        if (!g.ok) return R("期限を守れない: " + g.detail);
        return c.deadline == null ? C("期限の指定が無い。見積りの " + c.plan.total_weeks + " 週間を、期限として記録する") : A(g.detail);
      } },
    { id: "senior", name: "専務取締役", tier: "board", view: "経営の実務: 見積りと期間の計算が正しいか",
      check: function (c) { return byChecks(c, ["G1", "G2", "G3"], null); } },
    { id: "vice", name: "副社長", tier: "board", view: "事業としての見通し: リスクと手当て",
      check: function (c) {
        var rs = c.plan.risks || []; if (!rs.length) return C("リスクと、その手当てが挙がっていない");
        return A("リスク " + rs.length + " 件に手当てがある: " + rs.map(function (r) { return r[0] + " → " + r[1]; }).join(" / "));
      } },
    { id: "outside", name: "社外取締役", tier: "board", view: "外から見て、説明がつくか",
      check: function (c) {
        if (!c.audit) return H(LATER);
        var no = [];
        if (c.kind && c.kind.fallback) no.push("要望が型に合わず、汎用のアプリになった");
        if (c.council && c.council.used && !c.council.ok) no.push("Claude のアプリを使えなかった");
        return no.length ? C("利用者に、次のことを説明する: " + no.join("、")) : A("何を作り、何を作らなかったかが、論文と証明書に書いてある");
      } },
    { id: "auditor", name: "監査役", tier: "board", view: "検算と封印が成り立っているか",
      check: function (c) {
        if (!c.audit) return H(LATER);
        if (!c.audit.ok) return R("検算が成り立っていない (合わない項目 " + c.audit.failed + " 件" + (c.audit.agree ? "" : "・BadaClaude の計算し直しが公表値と合わない") + (c.audit.prior ? "" : "・未知事前エンジンの判定が証明にならない") + ")");
        return A("BadaGPT の検算 " + (c.checks || []).length + " 項目がすべて合い、BadaClaude の計算し直しも、未知事前エンジンの判定も合った。成果物は封印してある");
      } },
    { id: "chairman", name: "会長", tier: "board", view: "何のために作るのか (価値)",
      check: function (c) { return c.plan.value ? A("届ける価値: " + c.plan.value) : C("何のために作るのか (価値) が、企画に書かれていない"); } },
    { id: "president", name: "社長 (代表取締役)", tier: "board", view: "全員の判定を受けた、最終の決裁", final: true }
  ];
  var CUSTOM = [];
  var KEY = "badamostik:company:roles";
  function store() { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; } }
  (function load() { try { var s = store(), v = s ? JSON.parse(s.getItem(KEY) || "[]") : []; if (Array.isArray(v)) CUSTOM = v.filter(function (r) { return r && r.name; }).slice(0, 30).map(function (r) { return { id: String(r.id), name: String(r.name).slice(0, 30), tier: tierOf(r.tier), view: String(r.view || "").slice(0, 120), custom: true }; }); } catch (e) { CUSTOM = []; } })();
  function save() { try { var s = store(); if (s) s.setItem(KEY, JSON.stringify(CUSTOM.map(function (r) { return { id: r.id, name: r.name, tier: r.tier, view: r.view }; }))); } catch (e) { } }
  function tierOf(t) { return TIERS.some(function (x) { return x.id === t; }) ? t : "manager"; }
  // 役職の一覧 (稟議を回す順)。足した役職は、同じ層の最後 (社長の前) に入る
  function roles() {
    var out = [];
    TIERS.forEach(function (t) {
      var base = ROLES.filter(function (r) { return r.tier === t.id && !r.final; }), extra = CUSTOM.filter(function (r) { return r.tier === t.id; });
      out = out.concat(base, extra);
    });
    return out.concat(ROLES.filter(function (r) { return r.final; }));
  }
  /* 役職を足す。{name, tier: "staff" | "office" | "manager" | "board", view: 視点} → {ok, id}
   * 足した役職には規則が無いので、判定は「保留」になる (Claude との会議では、その視点で意見を述べる) */
  function add(r) {
    var name = String(r && r.name || "").trim().slice(0, 30); if (!name) return { ok: false, error: "役職の名前が要ります" };
    if (roles().some(function (x) { return x.name === name; })) return { ok: false, error: "「" + name + "」は、もうあります" };
    if (CUSTOM.length >= 30) return { ok: false, error: "足せる役職は 30 個までです" };
    var role = { id: "x" + (CUSTOM.length + 1) + "-" + Date.now().toString(36), name: name, tier: tierOf(r.tier), view: String(r.view || "").trim().slice(0, 120) || "この役職の立場から", custom: true };
    CUSTOM.push(role); save(); return { ok: true, id: role.id, role: role };
  }
  function remove(name) { var n = CUSTOM.length; CUSTOM = CUSTOM.filter(function (r) { return r.name !== name && r.id !== name; }); if (n !== CUSTOM.length) save(); return n !== CUSTOM.length; }
  function clearCustom() { CUSTOM = []; save(); }

  /* 稟議を回す。ctx = { plan, deadline, checks, audit, logic, kind, html, files, refs, tech, council, packages }
   * (アプリが出来る前は、audit・kind・html・files・packages が無い。その役職は「保留」になる)
   * → { stamps: [{id, name, tier, view, stamp, remark, custom}], decision, counts, conditions, returned, phase } */
  function review(ctx) {
    var stamps = [], final = !!ctx.audit;
    roles().forEach(function (r) {
      if (r.final) return;
      var v; try { v = r.check ? r.check(ctx) : H("この役職には、判定の規則が無い (Claude との会議で意見を述べる)"); } catch (e) { v = H("判定できなかった: " + (e && e.message ? e.message : e)); }
      stamps.push({ id: r.id, name: r.name, tier: r.tier, view: r.view, stamp: v.stamp, remark: v.remark, custom: !!r.custom });
    });
    var count = function (s) { return stamps.filter(function (x) { return x.stamp === s; }).length; };
    var counts = { ok: count(OK), cond: count(COND), back: count(BACK), hold: count(HOLD) };
    var conditions = stamps.filter(function (x) { return x.stamp === COND; }), returned = stamps.filter(function (x) { return x.stamp === BACK; });
    var decision = returned.length ? BACK : conditions.length ? COND : final ? OK : HOLD;
    var pres = ROLES.filter(function (r) { return r.final; })[0];
    var remark = returned.length ? "差し戻し " + returned.length + " 件 (" + returned.map(function (x) { return x.name; }).join("、") + ")。直してから、もう一度回す"
      : conditions.length ? "承認 " + counts.ok + " 件・条件付き " + conditions.length + " 件 (" + conditions.map(function (x) { return x.name; }).join("、") + ")。条件を守ることを前提に、進めてよい"
      : final ? (counts.hold ? "承認 " + counts.ok + " 件。保留 " + counts.hold + " 件は、判定の規則が無い役職。進めてよい" : "全員 (" + counts.ok + " 件) が承認した。進めてよい") : "承認 " + counts.ok + " 件。保留 " + counts.hold + " 件は、アプリが出来てから判定する";
    if (!final && !returned.length && counts.hold) remark += conditions.length ? " (保留 " + counts.hold + " 件は、アプリが出来てから判定する)" : "";
    stamps.push({ id: pres.id, name: pres.name, tier: pres.tier, view: pres.view, stamp: decision, remark: remark, custom: false });
    return { stamps: stamps, decision: decision, counts: counts, conditions: conditions, returned: returned, phase: final ? "決裁" : "事前の審議" };
  }
  function line(s) { return "【" + s.name + "】" + s.stamp + " — " + s.remark; }
  // 会議に出す発言 (層ごとに 1 つ) → [{role, name, label, text}]
  function turns(rv) {
    return TIERS.map(function (t) {
      var xs = rv.stamps.filter(function (s) { return s.tier === t.id; });
      return { role: "company", name: t.name + " (稟議)", label: rv.phase, text: xs.map(line).join("\n") + (t.id === "board" ? "\n(役職ごとの規則を、企画の数値と検算の結果に当てはめた判定です。人や言語モデルの判断ではありません。)" : "") };
    }).filter(function (t) { return t.text; });
  }
  // Claude に渡す文章
  function block(rv) { return rv.stamps.map(line).join("\n"); }
  // 成果物に入れる稟議書
  function ringi(rv, request, plan) {
    return "# 稟議書\n\n件名: " + plan.agenda + "\n\n要望: " + String(request || "").trim() + "\n\n" +
      "**決裁: " + rv.decision + "** — " + rv.stamps[rv.stamps.length - 1].remark + "\n\n" +
      "承認 " + rv.counts.ok + " 件・条件付き承認 " + rv.counts.cond + " 件・差し戻し " + rv.counts.back + " 件・保留 " + rv.counts.hold + " 件 (社長を除く " + (rv.stamps.length - 1) + " の役職)\n\n" +
      "この稟議は、役職ごとに決めてある規則を、企画の数値・検算の結果・出来たアプリに当てはめたものです。人が判を押したのではなく、言語モデルの判断でもありません。実際の会社の決裁の代わりにはなりません。\n\n" +
      TIERS.map(function (t) {
        var xs = rv.stamps.filter(function (s) { return s.tier === t.id; });
        return "## " + t.name + "\n\n| 役職 | 視点 | 判定 | 根拠 |\n|---|---|---|---|\n" + xs.map(function (s) { return "| " + s.name + (s.custom ? " (足した役職)" : "") + " | " + s.view + " | " + s.stamp + " | " + String(s.remark).replace(/\|/g, "／").replace(/\n/g, " ") + " |"; }).join("\n");
      }).join("\n\n") + "\n" +
      (rv.conditions.length ? "\n## 条件\n\n" + rv.conditions.map(function (s) { return "- " + s.name + ": " + s.remark; }).join("\n") + "\n" : "") +
      (rv.returned.length ? "\n## 差し戻しの理由\n\n" + rv.returned.map(function (s) { return "- " + s.name + ": " + s.remark; }).join("\n") + "\n" : "");
  }
  /* 条件と差し戻しへの対応。役職ごとに「だれが・何をする・どう確かめる」を決めてある。
   * change があるものは、企画の数値を変えて試算できる (試算は link.js が行う): {team: 人数} / {split: 機能の名前} / {deadline: 週} */
  var REDO = "直した議題で、会議をやり直す";
  var ACTIONS = {
    planner: function (s, c) { return ["プランナー", "アプリに入っていない要望を、利用者に伝える。要望を、作れる型の言葉 (/mostik で一覧) に書き直すか、小さく分けて、もう一度会議にかける", "成果物の README.md と、証明書の app_kind (cannot・fallback) に書いてあること"]; },
    engineer: function () { return ["エンジニア", "検査に通らなかった点を直して、アプリを作り直す", "検算 G8 (アプリ本体) が合うこと"]; },
    programmer: function (s, c) {
      if (s.stamp === BACK) return ["プログラマー", "技法集の見本のうち、検算に合格しないものを直す", "council/techniques.md の検算が、すべて「合格」になること"];
      if (c.council && c.council.codeBad) return ["エンジニア", "構文エラーのあった見本は、そのまま使わない (アプリ本体は、別に構文と試運転を検査してある)", "council/discussion.md の「構文の検査」"];
      return ["プログラマー", "Claude との会議 (API キー) を使うと、エンジニア役が要望に合わせた技法を出す。使わないなら、基本の技法だけで作ったことを利用者に伝える", "council/techniques.md"];
    },
    designer: function () { return ["デザイナー", "index.html の head に、画面の幅に合わせる指定 (viewport) を足す", "スマートフォンの幅で開いて、文字が小さくならないこと"]; },
    qa: function (s) { return s.stamp === BACK ? ["品質保証", "合わなかった式や動作を直して、アプリを作り直す", "audit/logic.bada の検算が、すべて合うこと"] : ["品質保証", "アプリを開いて、初版の機能を 1 つずつ動かして確かめる (自動では検算できない)", "確かめた結果を、利用者が記録する"]; },
    sales: function () { return ["営業", "対象の利用者と、成果の指標を、議題に書く。" + REDO, "企画に、対象と指標が入ること"]; },
    support: function () { return ["サポート", "使い方の説明 (README.md) を成果物に足す", "成果物に README.md があること"]; },
    legal: function (s) { return s.stamp === BACK ? ["エンジニア", "アプリから、外部の資源の読み込みと通信を取り除く", "検算 G8 (アプリ本体) が合うこと"] : ["法務", "成果物をほかの人に配る前に、参考文献ごとに、配ってよいかを確かめる。配れない文献は、参考文献から外して作り直す", "証明書の references (文献の名前とハッシュ) と、成果物の中の文献のファイル"]; },
    hr: function (s, c) { return ["人事", "担当を 2 人以上にする", "企画の体制が 2 人以上になること", { team: 2 }]; },
    pr: function () { return ["広報", "アプリに名前 (title) を付ける", "index.html の title"]; },
    security: function () { return ["情報セキュリティ", "送った内容 (要望・企画・参考文献の抜粋) が、外に出してよいものかを、利用者が確かめる。出したくないときは、Claude との会議を使わずに作る (その場合は、どこにも送らない)", "council/discussion.md (送った発言の記録)"]; },
    chief: function () { return ["主任", "最重要の機能を 1 つ決めて、議題に書く。" + REDO, "企画に、最重要の機能があること"]; },
    subsection: function (s, c) { var big = c.plan.features.slice().sort(function (a, b) { return b.weeks - a.weeks; })[0]; return ["係長", "いちばん大きい機能を、2 つに分けて割り当てる", "1 つの機能が、工数の 50% を超えないこと", big ? { split: big.name } : null]; },
    deputy: function () { return ["次長", "試験の期間を、全体の 10% 以上にする", "日程の「試験」の週数"]; },
    department: function (s, c) { return ["部長", "人を増やすか、機能を次期に回して、1 人あたり 4 件以下にする", "機能の数 ÷ 人数 が 4 以下になること", { team: Math.ceil(c.plan.features.length / 4) }]; },
    division: function (s, c) { return ["本部長", "対応環境ごとに、確かめる担当を決める (人を 3 人にする案を、下で試算する)", "環境ごとの担当が決まっていること", { team: 3 }]; },
    cto: function (s, c) { return c.council && c.council.ok ? ["執行役員 (技術担当)", "縮小版で省いた働きを、次期の計画に入れる", "council/discussion.md の仕様と、出来たアプリを見比べる"] : ["執行役員 (技術担当)", "要望を小さく分けて、もう一度 Claude との会議にかける。入らなかった要望を、利用者に伝える", "証明書の council (app_made_by_council)"]; },
    cfo: function () { return ["執行役員 (財務担当)", "Claude の API の利用料を、Anthropic の管理画面で確かめる (BadaMostik からは、金額が分からない)", "管理画面の利用の記録"]; },
    managing: function (s, c) { return s.stamp === BACK ? ["常務取締役", "期限に間に合うように、人を増やすか、機能を次期に回す", "検算 G6 (期限) が合うこと", { deadline: c.deadline }] : ["常務取締役", "期限を議題に書く (例: 「10 週間で」)。書かないときは、見積りの週数を期限として扱う", "証明書の検算 G6 (期限)"]; },
    vice: function () { return ["副社長", "リスクと、その手当てを挙げる", "企画にリスクが入ること"]; },
    outside: function () { return ["社外取締役", "作らなかったもの・使えなかったものを、利用者に説明する", "論文と証明書に、そのことが書いてあること"]; },
    auditor: function () { return ["監査役", "合わなかった検算の項目を直して、成果物を作り直す", "audit/audit.md が、すべて「一致」になること"]; },
    chairman: function () { return ["会長", "何のために作るのか (価値) を、議題に書く。" + REDO, "企画に、価値が入ること"]; }
  };
  // 稟議の結果 rv と、そのときの材料 ctx → [{id, role, stamp, issue, owner, action, confirm, change}] (社長と「保留」は入らない)
  function followups(rv, ctx) {
    return rv.stamps.filter(function (s) { return s.id !== "president" && (s.stamp === COND || s.stamp === BACK); }).map(function (s) {
      var a; try { a = ACTIONS[s.id] ? ACTIONS[s.id](s, ctx) : null; } catch (e) { a = null; }
      if (!a) a = s.stamp === BACK ? [s.name, "検算の合わない数値を直す。" + REDO, "検算が、すべて合うこと"] : [s.name, "条件を満たす: " + s.remark, "条件を満たしたことを、利用者が確かめる"];
      return { id: s.id, role: s.name, stamp: s.stamp, issue: s.remark, owner: a[0], action: a[1], confirm: a[2], change: a[3] || null, whatif: null };
    });
  }
  function cell(t) { return String(t).replace(/\|/g, "／").replace(/\n/g, " "); }
  // 成果物に入れる対応表
  function actionsMd(items, request, plan) {
    var tried = items.filter(function (x) { return x.whatif; });
    return "# 対応表 (稟議の条件と差し戻しへの対応)\n\n件名: " + plan.agenda + "\n\n要望: " + String(request || "").trim() + "\n\n" +
      (items.length ? "稟議 (`council/ringi.md`) で付いた、条件付き承認と差し戻し " + items.length + " 件への対応です。" : "稟議 (`council/ringi.md`) では、条件付き承認も差し戻しも付きませんでした。対応することはありません。") +
      "対応は、役職ごとに前もって決めてある文面です (人や言語モデルが考えたものではありません)。**済んだかどうかは、利用者が確かめて、下の欄に印を付けてください。** BadaMostik は、対応が済んだかどうかを確かめていません。\n" +
      (items.length ? "\n| 済 | 役職 | 判定 | 指摘 | 担当 | すること | 確かめ方 |\n|---|---|---|---|---|---|---|\n" + items.map(function (x) { return "| ☐ | " + x.role + " | " + x.stamp + " | " + cell(x.issue) + " | " + x.owner + " | " + cell(x.action) + " | " + cell(x.confirm) + " |"; }).join("\n") + "\n" : "") +
      (tried.length ? "\n## 改訂案の試算と再審議\n\n企画の数値を変えると解ける指摘について、変えた企画で見積りを計算し直し (検算 G1〜G7 が合うことを確かめた)、同じ規則でもう一度稟議を回した結果です。**試算であって、この成果物の企画・見積り・アプリは変えていません。** 採るときは、成果物の欄の「改訂案を採用して作り直す」のボタンを押すと、改訂のあとの数値で成果物を作り直します (記録は `council/revision.md` に入ります)。\n\n" +
        tried.map(function (x) { var w = x.whatif; return "### " + x.role + ": " + w.title + "\n\n- 変えること: " + w.change + "\n- 見積り: " + w.before + " → " + w.after + "\n- 再審議: " + w.result + "\n" + (w.note ? "- 注意: " + w.note + "\n" : ""); }).join("\n") : "");
  }
  // 会議に出す発言
  function actionsTurn(items) {
    if (!items.length) return null;
    return { role: "company", name: "対応表 (稟議)", label: "条件と差し戻しへの対応", text: items.map(function (x) { return "【" + x.role + "】" + x.stamp + " → 担当: " + x.owner + " / " + x.action + (x.whatif ? "\n　試算: " + x.whatif.change + " → " + x.whatif.after + "。再審議: " + x.whatif.result : ""); }).join("\n") + "\n(対応は、役職ごとに決めてある文面です。済んだかどうかは、利用者が確かめてください。試算は、成果物を変えていません。採るときは、成果物の欄の「改訂案を採用して作り直す」を押します。)" };
  }
  // Claude との会議で、Claude が務める役職の名前 (層ごと)
  function cast() {
    var rs = roles(), pick = function (ids) { return rs.filter(function (r) { return ids.indexOf(r.tier) >= 0; }).map(function (r) { return { name: r.name, view: r.view }; }); };
    return { dept: pick(["staff", "office", "manager"]).filter(function (r) { return ["プランナー代表", "エンジニア代表"].indexOf(r.name) < 0; }), board: pick(["board"]) };
  }

  var api = { ROLES: ROLES, TIERS: TIERS, OK: OK, COND: COND, BACK: BACK, HOLD: HOLD, roles: roles, add: add, remove: remove, clearCustom: clearCustom, review: review, turns: turns, block: block, ringi: ringi, cast: cast, followups: followups, actionsMd: actionsMd, actionsTurn: actionsTurn };
  global.BadaMostikCompany = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
