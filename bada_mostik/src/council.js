/*
 * council.js — Claude (利用者の API キー) と会議して、要望のアプリを作る
 *
 * 同梱のエンジン (BadaGPT・BadaClaude・未知事前エンジン) は言語モデルではないので、型に無い要望は作れない。
 * Claude の API キーが設定されていれば、会議の 3 つの役を Claude が順に務めて、要望を分析し、アイデアを出し合い、
 * 最後にエンジニア役がアプリ本体 (自己完結の HTML) を作る。
 *
 *   1. プランナー — 要望を聞く: 何を求めているか、言葉になっていない狙い (機知)、決めておくこと
 *   2. 企画       — 可能性のアイデア: 仕組みの案をいくつか出し、端末の中だけで出来る形にする
 *   3. エンジニア — 具現化するテクニック: 案ごとに、データの持ち方・計算の方法・画面の作り方
 *   4. プランナー — まとめ: 全員のアイデアから、作るものを 1 つの仕様にする (作れない部分も書く)
 *   5. エンジニア — 製作: 仕様からアプリ本体を作る。機械的な検査 (mostik.js の verifyApp) に通らなければ、1 回だけ直す
 *
 * 呼び出し方: このアプリは単一の HTML で、ビルド工程も依存パッケージも持たないので、SDK ではなく fetch で
 * Claude の Messages API (https://api.anthropic.com/v1/messages) を直接呼ぶ (bada_meeting の genai.js と同じ)。
 * 長い出力 (アプリ本体) は、途中で接続が切れないようにストリーミングで受け取る。
 * 送り先は api.anthropic.com だけ。送る内容: 要望、会議で決まった企画、参考文献の抜粋 (あれば)。キーは保存しない。
 */
(function (global) {
  "use strict";
  var DEFAULT_MODEL = "claude-opus-5-5", API = "https://api.anthropic.com/v1/messages", REF_MAX = 60000;

  // ストリーミングの応答 (SSE) を読む。feed(文字) を何度か呼び、done() で {text, stop, error} を得る
  function sseReader() {
    var buf = "", out = { text: "", stop: "", error: "" };
    function line(l) {
      if (l.slice(0, 5) !== "data:") return;
      var j; try { j = JSON.parse(l.slice(5).trim()); } catch (e) { return; }
      if (j.type === "content_block_delta" && j.delta && j.delta.type === "text_delta") out.text += j.delta.text;
      else if (j.type === "message_delta" && j.delta && j.delta.stop_reason) out.stop = j.delta.stop_reason;
      else if (j.type === "error") out.error = j.error && j.error.message ? j.error.message : "ストリームの途中でエラーになりました";
    }
    return { feed: function (chunk) { buf += chunk; var i; while ((i = buf.indexOf("\n")) >= 0) { line(buf.slice(0, i).replace(/\r$/, "")); buf = buf.slice(i + 1); } },
             done: function () { if (buf) line(buf); buf = ""; return out; } };
  }

  // Claude に 1 回たずねる → {ok: true, text, truncated} / {ok: false, error}
  async function ask(p, system, prompt, o) {
    o = o || {}; var fetchFn = o.fetch || global.fetch;
    try {
      var model = p.model || DEFAULT_MODEL, headers = { "content-type": "application/json", "x-api-key": p.key, "anthropic-version": "2026-10-21", "anthropic-dangerous-direct-browser-access": "true" };
      var body = { model: model, max_tokens: o.maxTokens || 8000, system: system, messages: [{ role: "user", content: prompt }] };
      // 考える深さ: 会議の発言は medium、製作は high。対応する世代のモデルだけに付ける
      if (/^claude-(opus-5|sonnet-5|fable-5|mythos-5|haiku-5-5|opus-4-[678]|sonnet-4-6)/.test(model)) body.output_config = { effort: o.effort || "medium" };
      // 安全上の理由で断られたとき、サーバー側で代わりのモデルに回す
      if (/^claude-(opus-5|sonnet-5-5|fable-5-[12])/.test(model)) { headers["anthropic-beta"] = "server-side-fallback-2026-07-01"; body.fallbacks = "default"; }
      if (o.stream) body.stream = true;
      var res = await fetchFn(API, { method: "POST", headers: headers, body: JSON.stringify(body) }), j;
      if (!res.ok) { j = await res.json().catch(function () { return null; }); return { ok: false, error: "Claude API " + res.status + (j && j.error && j.error.message ? ": " + j.error.message : "") }; }
      if (o.stream) {
        var rd = sseReader(), r;
        if (res.body && res.body.getReader) { var reader = res.body.getReader(), dec = new TextDecoder(); for (;;) { var part = await reader.read(); if (part.done) break; rd.feed(dec.decode(part.value, { stream: true })); } }
        else rd.feed(await res.text());
        r = rd.done();
        if (r.error) return { ok: false, error: "Claude API: " + r.error };
        if (r.stop === "refusal") return { ok: false, error: "Claude が依頼を断りました" };
        return r.text ? { ok: true, text: r.text, truncated: r.stop === "max_tokens" } : { ok: false, error: "Claude の応答に本文がありません" };
      }
      j = await res.json().catch(function () { return null; });
      if (!j || j.stop_reason === "refusal") return { ok: false, error: "Claude が依頼を断りました" };
      var text = (j.content || []).filter(function (b) { return b.type === "text"; }).map(function (b) { return b.text; }).join("");
      return text ? { ok: true, text: text, truncated: j.stop_reason === "max_tokens" } : { ok: false, error: "Claude の応答に本文がありません" };
    } catch (e) { return { ok: false, error: "通信できませんでした: " + (e && e.message ? e.message : e) }; }
  }

  var COMMON = "あなたは、アプリケーションソフトを作る会議の参加者です。会議には、プランナー・企画・エンジニアの 3 つの役があり、あなたはそのうちの 1 つを務めます。" +
    "作るのは、1 つの自己完結の HTML アプリです (外部の資源を読み込まず、通信もしない。データは端末の中の localStorage に置く)。" +
    "この制約で出来ないこと (天気や地図などの外部のデータ、ほかの端末との通信、サーバー、決済など) は、出来ないとはっきり言い、端末の中だけで出来る代わりの形を考えてください。" +
    "日本語で、短く具体的に書いてください。前置きや挨拶は要りません。";
  var STEPS = [
    { id: "listen", role: "planner", name: "プランナー", label: "要望を聞く",
      system: "あなたはプランナーです。利用者の要望を聞き取る役です。",
      ask: "利用者の要望を読んで、次の 3 つを書いてください。\n1. 求めていること (要望の言葉を言いかえずに、何が出来れば満足かを 3〜5 点)\n2. 言葉になっていない狙い (この要望の面白さや、利用者が本当に欲しがっている働き)\n3. 決めておくこと (あいまいな点を、あなたの判断で決めて、その理由を 1 行ずつ)" },
    { id: "ideas", role: "kikaku", name: "企画", label: "可能性のアイデア",
      system: "あなたは企画の担当です。プランナーが聞き取った要望から、実現の可能性のあるアイデアと、その仕組みを提案する役です。",
      ask: "要望を満たす仕組みのアイデアを 3〜5 個、提案してください。アイデアごとに、(a) 何が出来るか、(b) どういう仕組みで動くか、(c) 端末の中だけで出来るか、を書いてください。参考文献があれば、その内容 (式・手順・データの項目) をどう使うかも書いてください。最後に、いちばん勧める組み合わせを 1 つ挙げてください。" },
    { id: "craft", role: "engineer", name: "エンジニア", label: "具現化するテクニック",
      system: "あなたはエンジニアです。企画のアイデアを、実際に動くものにする技術を示す役です。",
      ask: "企画のアイデアを具現化する方法を書いてください。アイデアごとに、(a) データの持ち方、(b) 計算や処理の方法 (式や手順を具体的に)、(c) 画面と操作、(d) むずかしい点と、その避け方。ブラウザーの中だけで使える機能 (Canvas、Web Audio、localStorage、ファイルの読み込みなど) で作れる形にしてください。実現できないアイデアは、できないと言ってください。" },
    { id: "spec", role: "planner", name: "プランナー", label: "まとめ (作るもの)",
      system: "あなたはプランナーです。全員のアイデアを 1 つの仕様にまとめる役です。",
      ask: "ここまでの全員の発言から、作るアプリの仕様を 1 つにまとめてください。次の見出しで書いてください。\n■ アプリの名前\n■ 画面と操作 (箇条書き)\n■ 働き (計算や処理を、エンジニアの方法のとおりに)\n■ データ (保存するもの)\n■ 要望のうち、作らないもの・作れないもの (理由つき。無ければ「なし」)" }
  ];
  var BUILD_SYSTEM = "あなたはエンジニアです。会議でまとまった仕様から、自己完結の HTML アプリを 1 つ作ります。" +
    "条件: (1) <!doctype html> で始まり </html> で終わる 1 つの HTML 文書だけを返す。説明文やコードの囲み (```) は書かない。 (2) 外部の資源 (CDN・画像・フォント・スクリプト) を読み込まず、通信もしない。" +
    "(3) CSS と JavaScript は文書の中に書く。 (4) 画面の言葉は日本語。 (5) 「初版の機能」の名前を、そのままの文字列で画面のどこかに表示する。 (6) データは localStorage に保存してよい。" +
    "(7) スマートフォンの幅でも使える。 (8) 仕様の「働き」を、見本や飾りではなく、実際に動く形で実装する。 (9) 仕様の「作らないもの・作れないもの」は、アプリの中に、そのとおりに書く。";

  // 参考文献の抜粋 (合わせて REF_MAX 文字まで。文献ごとに等分して、先頭から)
  function refBlock(refs) {
    refs = (refs || []).filter(function (r) { return r && r.text; }); if (!refs.length) return "";
    var share = Math.floor(REF_MAX / refs.length);
    return "\n\n【参考文献】\n" + refs.map(function (r, i) { var t = String(r.text); return "[" + (i + 1) + "] " + r.name + (t.length > share ? " (全 " + t.length + " 文字のうち、先頭の " + share + " 文字)" : "") + "\n" + t.slice(0, share); }).join("\n\n");
  }
  function planBlock(plan) {
    return "【会議で決まった企画 (同梱のエンジンの見積り)】\n- 対象: " + plan.target + "\n- 対応環境: " + plan.platforms.join("・") + "\n- 初版の機能 (この名前を画面に表示する): " + plan.features.map(function (f) { return f.name; }).join("、") +
      "\n- 次期に回す機能: " + (plan.later.map(function (f) { return f.name; }).join("、") || "なし") + "\n- 日程: " + plan.total_weeks + " 週間・" + plan.team + " 人";
  }
  function extractHtml(text) { var t = String(text || ""), a = t.search(/<!doctype html>/i), b = t.toLowerCase().lastIndexOf("</html>"); return a >= 0 && b > a ? t.slice(a, b + 7) + "\n" : ""; }

  /* 会議をして、アプリを作る。
   *   o.provider {key, model}  o.request 利用者の要望  o.plan 会議で決まった企画  o.refs [{name, text}]
   *   o.say(名前, 見出し, 本文) 発言を画面に出す  o.verify(html) → {ok, problems}  o.fetch
   * → {ok, app: {html, source} | null, turns: [{id, role, name, label, text}], report: [..], model, error} */
  async function run(o) {
    var p = o.provider || {}, model = p.model || DEFAULT_MODEL, say = o.say || function () { }, out = { ok: false, app: null, turns: [], report: [], model: model, error: "" };
    if (!p.key) { out.error = "Claude の API キーがありません"; return out; }
    var base = "【利用者の要望】\n" + String(o.request || "").trim() + "\n\n" + planBlock(o.plan) + refBlock(o.refs);
    var talk = function () { return out.turns.length ? "\n\n【ここまでの発言】\n" + out.turns.map(function (t) { return "■ " + t.name + " (" + t.label + ")\n" + t.text; }).join("\n\n") : ""; };
    for (var i = 0; i < STEPS.length; i++) {
      var s = STEPS[i], a = await ask(p, COMMON + s.system, base + talk() + "\n\n【あなたへの依頼】\n" + s.ask, { fetch: o.fetch, maxTokens: 6000, effort: "medium" });
      if (!a.ok) { out.error = s.name + " (" + s.label + ") の発言を得られませんでした: " + a.error; out.report.push("× " + s.name + ": " + a.error); return out; }
      var turn = { id: s.id, role: s.role, name: s.name, label: s.label, text: a.text.trim() + (a.truncated ? "\n(発言が長く、途中で切れました)" : "") };
      out.turns.push(turn); out.report.push("○ " + s.name + " — " + s.label); say(s.name + " (Claude)", s.label, turn.text);
    }
    // 製作: 全員の発言とまとめた仕様から、エンジニア役がアプリ本体を作る
    var buildAsk = base + talk() + "\n\n【あなたへの依頼】\nプランナーがまとめた仕様のとおりに、アプリ本体を作ってください。全員のアイデアのうち、仕様に入ったものを、実際に動く形で実装してください。";
    say("エンジニア (Claude)", "製作", "全員のアイデアをもとに、アプリ本体を作っています…");
    var b = await ask(p, BUILD_SYSTEM, buildAsk, { fetch: o.fetch, maxTokens: 64000, effort: "high", stream: true });
    var html = b.ok ? extractHtml(b.text) : "", v = html ? (o.verify ? o.verify(html) : { ok: true, problems: [] }) : { ok: false, problems: [b.ok ? "HTML 文書が見つからない" + (b.truncated ? " (応答が途中で切れた)" : "") : b.error] };
    out.report.push((v.ok ? "○ " : "× ") + "エンジニア — 製作: " + (v.ok ? "検査に合格" : v.problems.join(" / ")));
    if (!v.ok && b.ok && html) {                             // 検査で見つかった点を伝えて、1 回だけ直してもらう
      say("エンジニア (Claude)", "手直し", "検査で見つかった点を直しています: " + v.problems.join(" / "));
      var f = await ask(p, BUILD_SYSTEM, buildAsk + "\n\n【前回のアプリ本体】\n" + html + "\n\n【機械的な検査で見つかった問題】\n- " + v.problems.join("\n- ") + "\n\nこの問題をすべて直した、完全な HTML 文書を返してください。", { fetch: o.fetch, maxTokens: 64000, effort: "high", stream: true });
      var h2 = f.ok ? extractHtml(f.text) : "", v2 = h2 ? o.verify(h2) : { ok: false, problems: [f.ok ? "HTML 文書が見つからない" : f.error] };
      out.report.push((v2.ok ? "○ " : "× ") + "エンジニア — 手直し: " + (v2.ok ? "検査に合格" : v2.problems.join(" / ")));
      if (v2.ok) { html = h2; v = v2; }
    }
    if (!v.ok) { out.error = "Claude のエンジニア役が作ったアプリは、検査に通りませんでした: " + v.problems.join(" / "); say("エンジニア (Claude)", "製作", out.error + " 同梱のエンジン (BadaClaude) が作るアプリに切り替えます。"); return out; }
    out.ok = true; out.app = { html: html, source: "Claude (" + model + ") — 会議でプランナー・企画・エンジニアの役を務めてアイデアを出し合い、エンジニア役が作ったもの" };
    say("エンジニア (Claude)", "製作", "アプリ本体が出来ました (" + html.length + " 文字)。機械的な検査 (完結した文書か・外部の資源や通信を使っていないか・機能の名前があるか・スクリプトの構文) に通りました。");
    return out;
  }
  // 会議の記録 (成果物に同梱する)
  function minutes(c, request) {
    return "# Claude との会議の記録\n\nモデル: " + c.model + "\n\n要望: " + String(request || "").trim() + "\n\n" + c.turns.map(function (t) { return "## " + t.name + " — " + t.label + "\n\n" + t.text; }).join("\n\n") +
      "\n\n## 製作の経過\n\n" + c.report.map(function (r) { return "- " + r; }).join("\n") + "\n\n" + (c.ok ? "アプリ本体は、この会議のエンジニア役 (Claude) が作りました。" : "アプリ本体は、同梱のエンジン (BadaClaude) が作りました (" + c.error + ")。") + "\n";
  }

  var api = { run: run, ask: ask, sseReader: sseReader, extractHtml: extractHtml, minutes: minutes, STEPS: STEPS, DEFAULT_MODEL: DEFAULT_MODEL, REF_MAX: REF_MAX };
  global.BadaMostikCouncil = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
