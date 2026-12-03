/*
 * genai.js — 外部の生成 AI (利用者の API キーで呼ぶ) と、複数の AI の答えの取りまとめ
 *
 * エンジニア役がアプリ本体を作るときに使う (任意)。キーが 1 つも無ければ、同梱の雛形だけで動く。
 *   1. 設定した AI すべてに、同じ依頼 (決定した企画から、自己完結の HTML アプリを作る) を同時に出す
 *   2. 返ってきた HTML を機械的に検査する (完結した文書か・外部の資源や通信を使っていないか・
 *      決定した機能の名前があるか・スクリプトの構文) — mostik.js の verifyApp
 *   3. 検査を通った候補が 2 つ以上あり、Claude が設定されていれば、各候補の長所を 1 つにまとめさせて、もう一度検査する
 *   4. まとめが検査を通らなければ、通った候補のうち企画とのずれ D (エントロピー) が最も小さいものを採る。
 *      どれも通らなければ同梱の雛形を使う
 *
 * 対応する呼び出し方:
 *   ・anthropic — Claude の Messages API (https://api.anthropic.com/v1/messages)
 *   ・openai    — 「OpenAI 互換」の chat/completions 形式。接続先の URL とモデル名は利用者が入力する
 *     (特定の会社やモデル名を、このアプリは決め打ちしない)
 * このアプリは単一の HTML で、ビルド工程も依存パッケージも持たないため、SDK ではなく fetch で直接呼ぶ。
 * キーは利用者のもので、送り先は設定した接続先だけ。議題と決定した企画の内容が、その接続先に送られる。
 */
(function (global) {
  "use strict";
  var req = function (g, f) { return global[g] || (typeof require !== "undefined" ? require(f) : null); };
  var En = req("BadaEntropy", "./entropy.js"), K = req("BadaMostik", "./mostik.js");
  var CLAUDE_DEFAULT = "claude-opus-5-5";

  // 1 つの AI に依頼する。→ {ok: true, text} / {ok: false, error}
  async function ask(p, system, prompt, fetchFn) {
    fetchFn = fetchFn || global.fetch;
    try {
      var res, j;
      if (p.kind === "anthropic") {
        var model = p.model || CLAUDE_DEFAULT, headers = { "content-type": "application/json", "x-api-key": p.key, "anthropic-version": "2026-10-21", "anthropic-dangerous-direct-browser-access": "true" };
        var body = { model: model, max_tokens: 16000, system: system, messages: [{ role: "user", content: prompt }] };
        if (/^claude-(opus-5|sonnet-5|fable-5|haiku-5-5|opus-4-[678]|sonnet-4-6)/.test(model)) body.output_config = { effort: "high" };
        if (/^claude-(opus-5|sonnet-5-5|fable-5-[12])/.test(model)) {      // 安全上の理由で断られたとき、サーバー側で代わりのモデルに回す
          headers["anthropic-beta"] = "server-side-fallback-2026-07-01"; body.fallbacks = "default";
        }
        res = await fetchFn("https://api.anthropic.com/v1/messages", { method: "POST", headers: headers, body: JSON.stringify(body) });
        j = await res.json().catch(function () { return null; });
        if (!res.ok) return { ok: false, error: "Claude API " + res.status + (j && j.error && j.error.message ? ": " + j.error.message : "") };
        if (!j || j.stop_reason === "refusal") return { ok: false, error: "Claude が依頼を断りました" };
        var text = (j.content || []).filter(function (b) { return b.type === "text"; }).map(function (b) { return b.text; }).join("");
        return text ? { ok: true, text: text, truncated: j.stop_reason === "max_tokens" } : { ok: false, error: "Claude の応答に本文がありません" };
      }
      if (p.kind === "openai") {
        if (!p.baseUrl || !p.model) return { ok: false, error: "接続先の URL とモデル名を入力してください" };
        res = await fetchFn(String(p.baseUrl).replace(/\/+$/, "") + "/chat/completions", { method: "POST",
          headers: { "content-type": "application/json", authorization: "Bearer " + p.key },
          body: JSON.stringify({ model: p.model, messages: [{ role: "system", content: system }, { role: "user", content: prompt }] }) });
        j = await res.json().catch(function () { return null; });
        if (!res.ok) return { ok: false, error: "API " + res.status + (j && j.error && j.error.message ? ": " + j.error.message : "") };
        var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        return typeof c === "string" && c ? { ok: true, text: c, truncated: j.choices[0].finish_reason === "length" } : { ok: false, error: "応答に本文がありません" };
      }
      return { ok: false, error: "知らない種類の接続先です: " + p.kind };
    } catch (e) { return { ok: false, error: "通信できませんでした: " + (e && e.message ? e.message : e) }; }
  }
  var usable = function (list) { return (list || []).filter(function (p) { return p && p.key && (p.kind === "anthropic" || (p.kind === "openai" && p.baseUrl && p.model)); }); };

  // 応答から HTML 文書を取り出す (```html … ``` で囲まれていても、前後に説明があってもよい)
  function extractHtml(text) {
    var t = String(text || ""), a = t.search(/<!doctype html>/i), b = t.toLowerCase().lastIndexOf("</html>");
    return a >= 0 && b > a ? t.slice(a, b + 7) + "\n" : "";
  }
  var SYSTEM = "あなたはアプリケーションエンジニアです。会議で決まった企画から、自己完結の HTML アプリを 1 つ作ります。" +
    "条件: (1) <!doctype html> で始まり </html> で終わる 1 つの HTML 文書だけを返す。説明文は書かない。 (2) 外部の資源 (CDN・画像・フォント・スクリプト) を読み込まず、通信もしない。" +
    "(3) CSS と JavaScript は文書の中に書く。 (4) 画面の言葉は日本語。 (5) 「初版の機能」の名前を、そのままの文字列で画面に表示する。 (6) データは localStorage に保存してよい。" +
    "(7) スマートフォンの幅でも使えるようにする。";
  function appPrompt(plan) {
    return ["企画", "- 分野: " + plan.domain, "- 対象: " + plan.target, "- 提供する価値: " + plan.value, "- 対応環境: " + plan.platforms.join("・"),
      "- 初版の機能 (優先度順): " + plan.features.map(function (f) { return f.name; }).join("、"), "- 次期に回す機能 (初版では作らない): " + (plan.later.map(function (f) { return f.name; }).join("、") || "なし"),
      "- 主なデータ: " + plan.entities.join("、"), "", "初版の機能を、実際に操作できる形で実装してください。サーバーが要る機能は、端末の中だけで動く形に置き換えてください。"].join("\n");
  }

  // 複数の AI にアプリ本体を作らせ、検査して 1 つを選ぶ。→ {app: {html, source} | null, report: [...]}
  async function buildApp(providers, plan, opts) {
    opts = opts || {};
    var list = usable(providers), report = [], context = En.bag(plan.agenda + " " + plan.features.map(function (f) { return f.name; }).join(" ") + " " + plan.value);
    if (!list.length) return { app: null, report: report };
    var answers = await Promise.all(list.map(function (p) { return ask(p, SYSTEM, appPrompt(plan), opts.fetch); }));
    var passed = [];
    answers.forEach(function (a, i) {
      var label = list[i].label || list[i].model || list[i].kind, row = { label: label, ok: false, note: "" };
      if (!a.ok) row.note = a.error;
      else {
        var html = extractHtml(a.text), v = html ? K.verifyApp(html, plan, opts.checkScript) : { ok: false, problems: ["HTML 文書が見つからない" + (a.truncated ? " (応答が途中で切れた)" : "")] };
        if (v.ok) { row.ok = true; row.D = En.measure(html.replace(/<[^>]+>/g, " "), context).D; row.note = "検査に合格 (企画とのずれ D = " + row.D.toFixed(3) + ")"; passed.push({ html: html, label: label, D: row.D }); }
        else row.note = "検査で不合格: " + v.problems.join(" / ");
      }
      report.push(row);
    });
    if (!passed.length) return { app: null, report: report };
    passed.sort(function (a, b) { return a.D - b.D; });
    var claude = list.filter(function (p) { return p.kind === "anthropic"; })[0];
    if (passed.length >= 2 && claude) {                    // 複数の候補の長所を 1 つにまとめる
      var merge = await ask(claude, SYSTEM + " いくつかの候補が与えられます。各候補の良い点 (操作のしやすさ、機能の網羅、見やすさ、堅牢さ) を取り入れて、1 つのアプリにまとめてください。",
        appPrompt(plan) + "\n\n" + passed.map(function (c, i) { return "候補 " + (i + 1) + " (" + c.label + "):\n" + c.html; }).join("\n\n"), opts.fetch);
      var mh = merge.ok ? extractHtml(merge.text) : "", mv = mh ? K.verifyApp(mh, plan, opts.checkScript) : { ok: false, problems: [merge.ok ? "HTML 文書が見つからない" : merge.error] };
      report.push({ label: "まとめ (" + (claude.label || "Claude") + ")", ok: mv.ok, note: mv.ok ? "検査に合格。これを採用" : "不採用: " + mv.problems.join(" / ") });
      if (mv.ok) return { app: { html: mh, source: "生成 AI " + passed.length + " 個の候補を " + (claude.label || "Claude") + " がまとめたもの (" + passed.map(function (c) { return c.label; }).join("、") + ")" }, report: report };
    }
    return { app: { html: passed[0].html, source: "生成 AI: " + passed[0].label + (passed.length > 1 ? " (検査に通った " + passed.length + " 個のうち、企画とのずれが最も小さいもの)" : "") }, report: report };
  }

  global.BadaGenAI = { ask: ask, usable: usable, extractHtml: extractHtml, buildApp: buildApp, appPrompt: appPrompt, SYSTEM: SYSTEM, CLAUDE_DEFAULT: CLAUDE_DEFAULT };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BadaGenAI;
})(typeof window !== "undefined" ? window : globalThis);
