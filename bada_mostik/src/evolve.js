/*
 * evolve.js — BadaMostik の自己進化 (提出されたレポートから、技法集の「合う言葉」を覚える)
 *
 * 出来ること: 利用者が提出したレポート (参考文献) を読んで、技法集の技法に結びつく言葉を見つけ、
 *   次からの会議で、その言葉が要望にあれば、その技法を出せるようにする。覚えた言葉は端末に残り、世代として積み重なる。
 * 進め方 (変異 → 評価 → 選択 → 継承):
 *   変異: レポートの文のうち、技法の言葉がある文に、いっしょに出てくる言葉を候補にする (どのアプリにも出る基本の技法は、相手にしない)
 *   評価: その言葉が 2 つ以上の文で技法といっしょに出て、出てくる文の 6 割以上がその技法の文であること
 *   選択: これまでの要望で選ばれていた技法が、その言葉を足しても変わらないこと (変わるなら捨てる)
 *   継承: 残った言葉を保存して、世代を 1 つ進める (/evolve 戻す で 1 世代戻せる)
 * 出来ないこと: プログラム自身を書き換えること、新しい技法やコードを考え出すこと、言語モデルのように学ぶこと。
 *   覚えるのは「言葉と技法の結びつき」だけで、言葉の数え上げで決めている (意味は分かっていない)。
 */
(function (global) {
  "use strict";
  var Tech = global.BadaMostikTechniques || (typeof require === "function" ? require("./techniques.js") : null);
  var KEY = "badamostik:evolve", MAX_PER = 12, MAX_HIST = 40, MAX_LOG = 30, MIN_SEEN = 2, MIN_SHARE = 0.6;
  var STOP = ["こと", "もの", "場合", "利用", "使用", "方法", "結果", "本稿", "報告", "調査", "提案", "以上", "今後", "必要", "可能", "開発", "機能", "アプリ", "アプリケーション", "ソフト", "ソフトウェア", "システム", "レポート", "研究", "論文", "検討", "実現", "対応", "一方", "今回", "問題", "目的", "概要", "説明", "内容", "自分", "本人", "利用者", "作成", "完成", "予定", "現在", "以下", "上記", "それぞれ", "ユーザー", "ツール", "サービス", "プログラム", "ページ", "画面", "入力", "表示", "操作", "文字", "言葉", "部分", "全体", "一部", "同時", "最初", "最後", "the", "and", "for", "with", "that", "this", "from", "are", "was", "document", "begin", "end", "section", "title", "article", "equation", "frac", "documentclass"];
  function fresh() { return { gen: 0, learned: {}, history: [], log: [] }; }
  var state = fresh();
  function store() { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; } }
  function save() { try { var s = store(); if (s) s.setItem(KEY, JSON.stringify(state)); return !!s; } catch (e) { return false; } }
  function load() {
    try {
      var s = store(), v = s ? JSON.parse(s.getItem(KEY) || "null") : null; if (!v || typeof v !== "object") return;
      var ids = Tech.LIST.map(function (t) { return t.id; }), st = fresh();
      st.gen = Math.max(0, Math.min(9999, v.gen | 0));
      Object.keys(v.learned || {}).forEach(function (id) { if (ids.indexOf(id) >= 0 && Array.isArray(v.learned[id])) st.learned[id] = v.learned[id].filter(function (w) { return typeof w === "string" && w.length >= 2 && w.length <= 16; }).slice(0, MAX_PER); });
      st.history = (Array.isArray(v.history) ? v.history : []).filter(function (x) { return typeof x === "string"; }).slice(-MAX_HIST);
      st.log = (Array.isArray(v.log) ? v.log : []).filter(function (x) { return x && Array.isArray(x.added); }).slice(-MAX_LOG);
      state = st;
    } catch (e) { state = fresh(); }
  }
  function apply() { Tech.setLearned(state.learned); }
  function sentences(text) { return String(text || "").split(/[。．\n!?！？]+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length >= 4; }); }
  function terms(s) { var m = s.match(/[ァ-ヶー]{3,12}|[一-龥々]{2,6}|[A-Za-z][A-Za-z0-9]{2,15}/g) || [], seen = {}; return m.filter(function (w) { if (seen[w]) return false; seen[w] = 1; return true; }); }
  function keysOf(t, learned) { return t.keys.concat(learned[t.id] || []); }
  function topOf(req) { var m = Tech.match(req, 1)[0]; return m && !m.basic ? m.id : ""; }
  function foundCount(reqs) { return reqs.filter(function (r) { return !!topOf(r); }).length; }
  // 変異と評価: レポートから、(技法, 言葉) の候補を作る → [{tech, word, seen, total}] と、捨てた理由
  function candidates(reports, learned) {
    var total = {}, co = {}, all = [];
    Tech.LIST.forEach(function (t) { all = all.concat(keysOf(t, learned)); });
    reports.forEach(function (r) {
      sentences(r.text).forEach(function (s) {
        var ws = terms(s); if (!ws.length) return;
        var hit = Tech.LIST.filter(function (t) { return !t.base && keysOf(t, learned).some(function (k) { return s.indexOf(k) >= 0; }); });
        ws.forEach(function (w) { total[w] = (total[w] || 0) + 1; hit.forEach(function (t) { (co[w] = co[w] || {})[t.id] = (co[w][t.id] || 0) + 1; }); });
      });
    });
    var out = [], rejected = [];
    Object.keys(co).forEach(function (w) {
      if (STOP.indexOf(w) >= 0 || STOP.indexOf(w.toLowerCase()) >= 0 || /^\d/.test(w)) return;
      if (all.some(function (k) { return k.indexOf(w) >= 0 || w.indexOf(k) >= 0; })) return;      // もう知っている言葉 (や、その一部) は、候補にしない
      var ids = Object.keys(co[w]).sort(function (a, b) { return co[w][b] - co[w][a] || (a < b ? -1 : 1); }), best = ids[0], n = co[w][best];
      if (n < MIN_SEEN) return;
      if (ids.length > 1 && co[w][ids[1]] === n) { rejected.push({ word: w, why: "2 つの技法に同じだけ出てくるので、どちらの言葉か決められない" }); return; }
      if (n / total[w] < MIN_SHARE) { rejected.push({ word: w, why: "その技法と関係のない文にも多く出てくる (" + n + " / " + total[w] + " 文)" }); return; }
      out.push({ tech: best, word: w, seen: n, total: total[w] });
    });
    out.sort(function (a, b) { return b.seen - a.seen || b.word.length - a.word.length || (a.word < b.word ? -1 : 1); });
    return { list: out, rejected: rejected };
  }
  /* 進化を 1 回行う。reports = [{name, text}] → {changed, gen, added: [{tech, name, word, seen, from}], rejected: [{word, why}], fitness: {requests, before, after}} */
  function run(reports) {
    reports = (reports || []).filter(function (r) { return r && r.text; });
    var c = candidates(reports, state.learned), hist = state.history.slice(), tops = hist.map(topOf), before = foundCount(hist), added = [], rejected = c.rejected;
    var names = reports.map(function (r) { return String(r.name || ""); });
    c.list.forEach(function (x) {
      var cur = state.learned[x.tech] || [];
      if (cur.length >= MAX_PER) { rejected.push({ word: x.word, why: "この技法には、もう " + MAX_PER + " 個の言葉を覚えている" }); return; }
      state.learned[x.tech] = cur.concat([x.word]); apply();
      var moved = hist.filter(function (r, i) { return tops[i] && topOf(r) !== tops[i]; });           // 選択: これまでの要望の結果を変えないこと
      if (moved.length) { state.learned[x.tech] = cur; if (!cur.length) delete state.learned[x.tech]; apply(); rejected.push({ word: x.word, why: "これまでの要望「" + moved[0].slice(0, 20) + "」で選ばれる技法が、変わってしまう" }); return; }
      var t = Tech.LIST.filter(function (y) { return y.id === x.tech; })[0];
      added.push({ tech: x.tech, name: t.name, word: x.word, seen: x.seen, total: x.total });
    });
    apply();
    var after = foundCount(hist), fit = { requests: hist.length, before: before, after: after };
    if (added.length) { state.gen++; state.log.push({ gen: state.gen, from: names.slice(0, 8), added: added, fitness: fit }); state.log = state.log.slice(-MAX_LOG); save(); }
    return { changed: added.length > 0, gen: state.gen, added: added, rejected: rejected.slice(0, 20), fitness: fit };
  }
  // 要望を覚えておく (選択のときに、結果が変わらないかを確かめるため)
  function remember(request) { var r = String(request || "").trim().slice(0, 300); if (!r || state.history.indexOf(r) >= 0) return; state.history.push(r); state.history = state.history.slice(-MAX_HIST); save(); }
  // 1 世代戻す → 戻した世代の記録。戻すものが無ければ null
  function undo() {
    var last = state.log[state.log.length - 1]; if (!last || last.gen !== state.gen) return null;
    last.added.forEach(function (a) { var ws = (state.learned[a.tech] || []).filter(function (w) { return w !== a.word; }); if (ws.length) state.learned[a.tech] = ws; else delete state.learned[a.tech]; });
    state.log.pop(); state.gen--; apply(); save(); return last;
  }
  function reset() { state = fresh(); apply(); save(); }
  function count() { return Object.keys(state.learned).reduce(function (n, id) { return n + state.learned[id].length; }, 0); }
  function status() { return { gen: state.gen, words: count(), learned: JSON.parse(JSON.stringify(state.learned)), history: state.history.length, log: JSON.parse(JSON.stringify(state.log)) }; }
  function line(r) { return r.changed ? "自己進化: 第 " + r.gen + " 世代になりました。レポートから覚えた言葉 " + r.added.length + " 個: " + r.added.map(function (a) { return "「" + a.word + "」→ " + a.name; }).join("、") + "。次からの会議で、要望にこの言葉があれば、その技法を出します (/evolve で確認、/evolve 戻す で取り消し)。" : ""; }
  // 成果物に入れる記録。used = この会議で、覚えた言葉によって選ばれたもの [{name, words}]
  function md(used) {
    var names = {}; Tech.LIST.forEach(function (t) { names[t.id] = t.name; });
    return "# 自己進化の記録\n\nBadaMostik は、提出されたレポート (参考文献) から、技法集の技法に結びつく言葉を覚えます。いまは **第 " + state.gen + " 世代** で、覚えた言葉は " + count() + " 個です。\n\n" +
      "覚えるのは「言葉と技法の結びつき」だけです。レポートの文を数えて決めていて (技法の言葉と 2 つ以上の文でいっしょに出て、出てくる文の 6 割以上がその技法の文であること。これまでの要望の結果を変えないこと)、意味を理解しているのではありません。プログラム自身を書き換えたり、新しい技法やコードを考え出したりはしません。言語モデルの学習でもありません。\n\n" +
      (used && used.length ? "## この会議で、覚えた言葉が使われたもの\n\n" + used.map(function (u) { return "- " + u.name + ": 「" + u.words.join("」「") + "」"; }).join("\n") + "\n\n" : "## この会議で、覚えた言葉が使われたもの\n\nありません (要望に、覚えた言葉がありませんでした)。\n\n") +
      "## 覚えている言葉\n\n| 技法 | 覚えた言葉 |\n|---|---|\n" + Object.keys(state.learned).map(function (id) { return "| " + names[id] + " | " + state.learned[id].join("、") + " |"; }).join("\n") + "\n\n" +
      "## 世代の記録\n\n| 世代 | もとにしたレポート | 覚えた言葉 (いっしょに出た文の数) | これまでの要望で技法が見つかる件数 |\n|---|---|---|---|\n" +
      state.log.map(function (g) { return "| " + g.gen + " | " + g.from.join("、").replace(/\|/g, "／") + " | " + g.added.map(function (a) { return a.word + " → " + a.name + " (" + a.seen + "/" + a.total + ")"; }).join("、") + " | " + g.fitness.before + " → " + g.fitness.after + " / " + g.fitness.requests + " 件 |"; }).join("\n") + "\n";
  }
  load(); apply();
  var api = { run: run, remember: remember, undo: undo, reset: reset, status: status, line: line, md: md, candidates: candidates, KEY: KEY };
  global.BadaMostikEvolve = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
