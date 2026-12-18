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
 *   (役職があれば) 管理職と社員代表 — 部門の審議、役員会 — 経営層の決裁: Claude が、企業の役職を 1 人ずつ務めて判定と意見を述べる (company.js)
 *   4. プランナー — まとめ: 全員のアイデアから、作るものを 1 つの仕様にする (作れない部分も書く)
 *   (3 のあと) 構文の検査 — エンジニアの見本のコード (```js) の構文を、作る前に検査する
 *   (3 のあと) 企画 — 検討と反論: エンジニアの方法の弱い点、別の方法、検査で出た問題の直し方
 *   (3 のあと) 未知事前エンジン — 判定役: 発言の中の命題 (和の公式・整除・多項式の恒等式) を、作る前に 証明 / 反証 / 不明 に分ける
 *   5. エンジニア — 製作: 仕様からアプリ本体を作る。検査 (mostik.js の verifyApp と、隔離した枠での試運転) に通るまで 3 回まで直し、
 *      それでも通らなければ中心の働きだけの縮小版を作る。それも駄目なら、同梱のエンジンが作るアプリになる (アプリは必ず出来る)
 *
 * 呼び出し方: このアプリは単一の HTML で、ビルド工程も依存パッケージも持たないので、SDK ではなく fetch で
 * Claude の Messages API (https://api.anthropic.com/v1/messages) を直接呼ぶ (bada_meeting の genai.js と同じ)。
 * 長い出力 (アプリ本体) は、途中で接続が切れないようにストリーミングで受け取る。
 * 送り先は api.anthropic.com だけ。送る内容: 要望、会議で決まった企画、参考文献の抜粋 (あれば)。キーは保存しない。
 */
(function (global) {
  "use strict";
  var DEFAULT_MODEL = "claude-opus-5-5", API = "https://api.anthropic.com/v1/messages", REF_MAX = 60000, REPAIRS = 3;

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
      // 混雑や一時的な障害 (429・5xx) は、間を置いて 2 回までやり直す
      var res, j, wait = o.wait || function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      for (var n = 0; ; n++) { res = await fetchFn(API, { method: "POST", headers: headers, body: JSON.stringify(body) }); if (res.ok || n >= 2 || !(res.status === 429 || res.status >= 500)) break; await wait(n ? 8000 : 2000); }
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
      ask: "企画のアイデアを具現化する方法を書いてください。アイデアごとに、(a) データの持ち方、(b) 計算や処理の方法 (式や手順を具体的に)、(c) 画面と操作、(d) むずかしい点と、その避け方。要になる処理には、ソースコードのテクニックとして、短い JavaScript の見本 (```js で囲む。1 つ 25 行以内。それだけで構文が通る形) を付けてください。見本は、作る前に構文を機械的に検査します。同梱の技法集からの候補があれば、使えるものは使い、足りないところを自分の方法で補ってください。ブラウザーの中だけで使える機能 (Canvas、Web Audio、localStorage、ファイルの読み込みなど) で作れる形にしてください。実現できないアイデアは、できないと言ってください。\n最後に、計算に使う式のうち、次のどれかの形で書けるものを、「命題: 」で始まる行として 1 行ずつ書いてください (会議の判定役の未知事前エンジンが、作る前に、証明か反証かを厳密に判定します。この形で書けない式は、書かなくて構いません)。\n  命題: sum(k=1..n, 2k-1) = n^2      (和の公式。一変数の多項式)\n  命題: 6 | n^3 - n                  (整数 n で常に割り切れる)\n  命題: (x+1)^2 = x^2 + 2x + 1       (一変数の多項式の恒等式)" },
    { id: "review", role: "kikaku", name: "企画", label: "検討と反論",
      system: "あなたは企画の担当です。エンジニアが示した方法を、利用者の要望の側から検討する役です。",
      ask: "エンジニアの方法と見本のコードを検討してください。(a) 要望に対して足りない点・ずれている点、(b) もっと簡単に、または確実に出来る別の方法 (あれば、理由つきで)、(c) 判定や構文の検査で問題が出た箇所の直し方、(d) それでも採るべき案。賛成だけで終わらせず、弱い点を具体的に指摘してください。" },
    { id: "spec", role: "planner", name: "プランナー", label: "まとめ (作るもの)",
      system: "あなたはプランナーです。全員のアイデアを 1 つの仕様にまとめる役です。",
      ask: "ここまでの全員の発言から、作るアプリの仕様を 1 つにまとめてください。未知事前エンジンが反証した式は使わず、正しい式に直してください。企画の検討で出た指摘と、部門の審議・経営層の決裁で付いた条件 (あれば) を取り入れ、差し戻された点は直して、採る技法 (ソースコードのテクニック) を名前で挙げてください。次の見出しで書いてください。\n■ アプリの名前\n■ 画面と操作 (箇条書き)\n■ 働き (計算や処理を、エンジニアの方法のとおりに)\n■ データ (保存するもの)\n■ 要望のうち、作らないもの・作れないもの (理由つき。無ければ「なし」)" }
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
  // 発言の中の JavaScript の見本 (```js … ```) を取り出す
  function codeBlocks(text) { var out = [], m, re = /```(?:js|javascript)[^\n]*\n([\s\S]*?)```/gi; while ((m = re.exec(String(text || "")))) if (m[1].trim()) out.push(m[1]); return out.slice(0, 20); }
  // 発言の中の、役職ごとの判定 (【役職】承認 / 条件付き承認 / 差し戻し) を取り出す
  function stampsOf(text) { var out = [], m, re = /【([^】\n]{1,40})】\s*(条件付き承認|承認|差し戻し)/g; while ((m = re.exec(String(text || "")))) out.push({ role: m[1].trim(), stamp: m[2] }); return out; }
  function extractHtml(text) { var t = String(text || ""), a = t.search(/<!doctype html>/i), b = t.toLowerCase().lastIndexOf("</html>"); return a >= 0 && b > a ? t.slice(a, b + 7) + "\n" : ""; }

  /* 会議をして、アプリを作る。
   *   o.provider {key, model}  o.request 利用者の要望  o.plan 会議で決まった企画  o.refs [{name, text}]
   *   o.say(名前, 見出し, 本文) 発言を画面に出す  o.verify(html) → {ok, problems}  o.fetch
   * → {ok, app: {html, source} | null, turns: [{id, role, name, label, text}], report: [..], model, error} */
  async function run(o) {
    var p = o.provider || {}, model = p.model || DEFAULT_MODEL, say = o.say || function () { }, out = { ok: false, app: null, turns: [], report: [], code: { blocks: 0, bad: 0 }, company: {}, claims: [], reduced: false, model: model, error: "" };
    if (!p.key) { out.error = "Claude の API キーがありません"; return out; }
    var base = "【利用者の要望】\n" + String(o.request || "").trim() + "\n\n" + planBlock(o.plan) + refBlock(o.refs) + (o.company && o.company.block ? "\n\n【役職ごとの事前の判定 (同梱の規則を、企画の数値に当てはめたもの)】\n" + o.company.block : "") + (o.hits ? "\n\n【参考文献のうち、要望の言葉に関連する箇所 (同梱の検索で抜き出したもの)】\n" + o.hits : "") + (o.tech ? "\n\n【同梱の技法集からの候補 (見本は実行して確かめてある。使うかどうかは、会議で決める)】\n" + o.tech : "");
    var talk = function () { return out.turns.length ? "\n\n【ここまでの発言】\n" + out.turns.map(function (t) { return "■ " + t.name + " (" + t.label + ")\n" + t.text; }).join("\n\n") : ""; };
    var steps = STEPS.slice();
    if (o.company && o.company.cast) {                       // 企業の役職: 管理職と社員代表の審議 → 役員会の決裁 を、まとめの前に入れる
      var cast = o.company.cast, list = function (rs) { return rs.map(function (r) { return "・" + r.name + " (視点: " + r.view + ")"; }).join("\n"); };
      var form = "役職ごとに、次の形で 1 つずつ書いてください (役職の名前は、上の一覧のとおりに。全員ぶん)。\n【役職の名前】承認 / 条件付き承認 / 差し戻し のどれか — その役職の視点からの意見 (1〜2 文。条件や差し戻しには、何を直せばよいかを具体的に)\n同梱の規則による事前の判定が渡されていれば、その数値を踏まえてください (判定を写すのではなく、その役職なら何を気にするかを書く)。";
      steps.splice(steps.length - 1, 0,
        { id: "dept", role: "dept", name: "管理職と社員代表", label: "部門の審議", cast: cast.dept,
          system: "あなたは、会社の管理職と、各職種の社員代表、専門の部門の担当を、1 人ずつ順に務めます。それぞれの役職の立場と責任から、この企画とエンジニアの方法を審議します。",
          ask: "次の役職を、順に務めてください。\n" + list(cast.dept) + "\n\n" + form },
        { id: "board", role: "board", name: "役員会", label: "経営層の決裁", cast: cast.board,
          system: "あなたは、会社の経営層 (役員会) の全員を、1 人ずつ順に務めます。部門の審議を受けて、経営の立場から、この企画を進めてよいかを決裁します。",
          ask: "次の役職を、順に務めてください。最後の社長は、全員の判定を受けて決裁します (差し戻しが 1 つでもあれば、直すことを条件にする)。\n" + list(cast.board) + "\n\n" + form });
    }
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i], a = await ask(p, COMMON + s.system, base + talk() + "\n\n【あなたへの依頼】\n" + s.ask, { fetch: o.fetch, wait: o.wait, maxTokens: 6000, effort: "medium" });
      if (!a.ok) { out.error = s.name + " (" + s.label + ") の発言を得られませんでした: " + a.error; out.report.push("× " + s.name + ": " + a.error); return out; }
      var turn = { id: s.id, role: s.role, name: s.name, label: s.label, text: a.text.trim() + (a.truncated ? "\n(発言が長く、途中で切れました)" : "") };
      out.turns.push(turn); out.report.push("○ " + s.name + " — " + s.label); say(s.name + " (Claude)", s.label, turn.text);
      if (s.cast) {                                          // 役職ごとの判定を数える (書かれなかった役職も記録する)
        var got = stampsOf(turn.text), miss = s.cast.filter(function (r) { return !got.some(function (g) { return g.role === r.name; }); }).map(function (r) { return r.name; });
        var n = function (k) { return got.filter(function (g) { return g.stamp === k; }).length; };
        out.company[s.id] = { stamps: got, missing: miss };
        out.report.push("○ " + s.name + " — 判定: 承認 " + n("承認") + "・条件付き承認 " + n("条件付き承認") + "・差し戻し " + n("差し戻し") + (miss.length ? "・意見が無かった役職 " + miss.length + " (" + miss.join("、") + ")" : ""));
      }
      if (s.id === "craft" && o.checkCode) {                 // 見本のコードの構文を、作る前に検査する
        var blocks = codeBlocks(turn.text), bad = blocks.map(function (b, k) { var e = o.checkCode(b); return e ? "見本 " + (k + 1) + ": " + e : ""; }).filter(Boolean);
        out.code = { blocks: blocks.length, bad: bad.length };
        if (blocks.length) {
          var ct = "エンジニアの見本のコード " + blocks.length + " 個の構文を検査しました: " + (bad.length ? bad.length + " 個に構文エラーがあります。\n- " + bad.join("\n- ") + "\nこの見本は、直してから使ってください。" : "すべて構文が通りました。") + "\n(構文だけの検査です。見本が正しく働くかは、確かめていません。)";
          out.turns.push({ id: "syntax", role: "check", name: "構文の検査", label: "見本のコード (作る前)", text: ct }); out.report.push((bad.length ? "× " : "○ ") + "構文の検査 — 見本のコード " + blocks.length + " 個" + (bad.length ? "のうち " + bad.length + " 個に構文エラー" : "") ); say("構文の検査", "見本のコード (作る前)", ct);
        }
      }
      if (s.id === "craft" && o.judge) {                     // 判定役: 企画とエンジニアが書いた命題を、作る前に判定する
        var js = o.judge(out.turns.map(function (t) { return t.text; }).join("\n")) || [], JA = { proved: "証明", disproved: "反証", unknown: "不明" };
        var jt = js.length ? js.map(function (c) { return "- " + (JA[c.status] || c.status) + ": " + c.claim + (c.by && c.by !== "未知事前エンジン" ? " [" + c.by + "]" : "") + (c.method ? " — " + c.method : "") + (c.corrected ? " (正しくは " + c.corrected + ")" : c.counter ? " (反例 " + c.counter + ")" : ""); }).join("\n") +
          (js.some(function (c) { return c.status === "disproved"; }) ? "\n反証した式は、仕様に入れないでください。" : "")
          : "判定できる形 (和の公式・整除・一変数の多項式の恒等式) の命題は、発言にありませんでした。式の正しさは、判定していません。";
        out.claims = js; out.turns.push({ id: "judge", role: "prior", name: "未知事前エンジン", label: "式の判定 (作る前)", text: jt });
        out.report.push("○ 未知事前エンジン — 式の判定: 証明 " + js.filter(function (c) { return c.status === "proved"; }).length + "・反証 " + js.filter(function (c) { return c.status === "disproved"; }).length + "・不明 " + js.filter(function (c) { return c.status === "unknown"; }).length);
        say("未知事前エンジン", "式の判定 (作る前)", jt);
      }
    }
    // 製作: 全員の発言とまとめた仕様から、エンジニア役がアプリ本体を作る。
    // 検査 (形の検査 + 試運転) に通るまで、見つかった問題を伝えて直す (REPAIRS 回まで)。それでも通らなければ、中心の働きだけの縮小版を作る
    var opts = { fetch: o.fetch, wait: o.wait, maxTokens: 64000, effort: "high", stream: true };
    var check = async function (r) {
      if (!r.ok) return { html: "", fatal: true, problems: [r.error] };
      var h = extractHtml(r.text); if (!h) return { html: "", cut: r.truncated, problems: ["HTML 文書が見つからない" + (r.truncated ? " (応答が長すぎて途中で切れた)" : "")] };
      var v = o.verify ? await o.verify(h) : { ok: true, problems: [] }; return { html: h, ok: v.ok, problems: v.problems || [] };
    };
    var attempt = async function (label, ask0, repairs) {
      var c = await check(await ask(p, BUILD_SYSTEM, ask0, opts));
      out.report.push((c.ok ? "○ " : "× ") + "エンジニア — " + label + ": " + (c.ok ? "検査に合格" : c.problems.join(" / ")));
      for (var k = 1; !c.ok && !c.fatal && c.html && k <= repairs; k++) {
        say("エンジニア (Claude)", "手直し " + k, "検査で見つかった点を直しています: " + c.problems.join(" / "));
        c = await check(await ask(p, BUILD_SYSTEM, ask0 + "\n\n【前回のアプリ本体】\n" + c.html + "\n\n【検査で見つかった問題】\n- " + c.problems.join("\n- ") + "\n\nこの問題をすべて直した、完全な HTML 文書を返してください。", opts));
        out.report.push((c.ok ? "○ " : "× ") + "エンジニア — " + label + "の手直し " + k + ": " + (c.ok ? "検査に合格" : c.problems.join(" / ")));
      }
      return c;
    };
    var buildAsk = base + talk() + "\n\n【あなたへの依頼】\nプランナーがまとめた仕様のとおりに、アプリ本体を作ってください。全員のアイデアのうち、仕様に入ったものを、実際に動く形で実装してください。";
    say("エンジニア (Claude)", "製作", "全員のアイデアをもとに、アプリ本体を作っています…");
    var c = await attempt("製作", buildAsk, REPAIRS), reduced = false;
    if (!c.ok && !c.fatal) {                                 // 縮小版: 中心の働きだけを、短く確実に
      reduced = true; say("エンジニア (Claude)", "縮小版", "仕様のとおりのアプリは検査に通りませんでした (" + c.problems.join(" / ") + ")。中心の働きだけの縮小版を作ります。");
      c = await attempt("縮小版", buildAsk + "\n\n【縮小版の依頼】\n仕様のとおりのアプリは、検査に通りませんでした (" + c.problems.join(" / ") + ")。" +
        "仕様のうち、要望の中心になる働きを 1〜2 個だけ選び、それだけを確実に動く形で、短く (全体で 1,500 行以内) 作ってください。省いた働きは、アプリの中に「この版では省いたもの」として書いてください。", 1);
    }
    if (!c.ok) { out.error = "Claude のエンジニア役が作ったアプリは、検査に通りませんでした: " + c.problems.join(" / "); say("エンジニア (Claude)", "製作", out.error + " 同梱のエンジン (BadaClaude) が作るアプリに切り替えます。"); return out; }
    out.ok = true; out.reduced = reduced; out.app = { html: c.html, source: "Claude (" + model + ") — 会議でプランナー・企画・エンジニアの役を務めてアイデアを出し合い、エンジニア役が作ったもの" + (reduced ? " (中心の働きだけの縮小版)" : "") };
    say("エンジニア (Claude)", "製作", "アプリ本体が出来ました (" + c.html.length + " 文字" + (reduced ? "。中心の働きだけの縮小版" : "") + ")。検査 (完結した文書か・外部の資源や通信を使っていないか・機能の名前があるか・スクリプトの構文・試運転) に通りました。");
    return out;
  }
  /* 試運転: 作ったアプリを、隔離した枠 (sandbox の iframe。親のページにも保存領域にも触れない) で実際に開き、
   * 読み込みから少しの間に実行時エラーが出ないか、画面に何か表示されるかを見る。ブラウザーの外 (Node) では、何もせずに通す。
   * → Promise<{ok, problems, skipped}> */
  function trialRun(html, ms) {
    return new Promise(function (resolve) {
      if (typeof document === "undefined" || !document.body) return resolve({ ok: true, problems: [], skipped: true });
      var id = "t" + Date.now() + Math.random().toString(36).slice(2), errs = [], fr = document.createElement("iframe"), fin = false, timer;
      // 枠の中に先に入れる小さな見張り: エラーを親に知らせる。隔離した枠では localStorage が使えないので、その場かぎりの代わりを置く
      var probe = "<script>(function(){var I='" + id + "';function s(m){m.badaTrial=I;try{parent.postMessage(m,'*')}catch(e){}}" +
        "['localStorage','sessionStorage'].forEach(function(n){try{window[n].length}catch(e){var M={};try{Object.defineProperty(window,n,{configurable:true,value:{getItem:function(k){return Object.prototype.hasOwnProperty.call(M,k)?M[k]:null},setItem:function(k,v){M[k]=String(v)},removeItem:function(k){delete M[k]},clear:function(){M={}},key:function(i){return Object.keys(M)[i]||null},get length(){return Object.keys(M).length}}})}catch(e2){}}});" +
        "window.addEventListener('error',function(e){s({error:String(e.message||'error')+(e.lineno?' ('+e.lineno+' 行目あたり)':'')})});" +
        "window.addEventListener('unhandledrejection',function(e){s({error:'Promise: '+String(e.reason&&e.reason.message||e.reason)})});" +
        "window.addEventListener('load',function(){setTimeout(function(){var b=document.body;s({done:1,text:b?(b.innerText||'').trim().length:0,controls:document.querySelectorAll('button,input,select,textarea,canvas,svg,a').length})}," + (ms || 700) + ")})})();<\/script>";
      var t = String(html), m = /<!doctype html[^>]*>/i.exec(t), at = m ? m.index + m[0].length : 0;
      function end(extra) {
        if (fin) return; fin = true; clearTimeout(timer); window.removeEventListener("message", on); if (fr.parentNode) fr.parentNode.removeChild(fr);
        var pr = errs.slice(0, 5).map(function (e) { return "試運転で実行時エラー: " + e; }).concat(extra || []); resolve({ ok: !pr.length, problems: pr });
      }
      function on(e) {
        var d = e.data; if (!d || d.badaTrial !== id || e.source !== fr.contentWindow) return;
        if (d.error) { if (errs.indexOf(d.error) < 0) errs.push(d.error); }
        else if (d.done) end(!d.text && !d.controls ? ["試運転で、画面に何も表示されない"] : []);
      }
      window.addEventListener("message", on);
      timer = setTimeout(function () { end(errs.length ? [] : ["試運転が終わらない (読み込みの途中で止まっている)"]); }, (ms || 700) + 6000);
      fr.setAttribute("sandbox", "allow-scripts"); fr.setAttribute("aria-hidden", "true"); fr.id = "trialframe";
      fr.style.cssText = "position:fixed;left:-9999px;top:0;width:420px;height:720px;border:0;visibility:hidden";
      fr.srcdoc = t.slice(0, at) + probe + t.slice(at); document.body.appendChild(fr);
    });
  }
  // 会議の記録 (成果物に同梱する)
  function minutes(c, request) {
    return "# Claude との会議の記録\n\nモデル: " + c.model + "\n\n要望: " + String(request || "").trim() + "\n\n" + c.turns.map(function (t) { return "## " + t.name + " — " + t.label + "\n\n" + t.text; }).join("\n\n") +
      "\n\n## 製作の経過\n\n" + c.report.map(function (r) { return "- " + r; }).join("\n") + "\n\n" + (c.ok ? "アプリ本体は、この会議のエンジニア役 (Claude) が作りました。" : "アプリ本体は、同梱のエンジン (BadaClaude) が作りました (" + c.error + ")。") + "\n";
  }

  var api = { run: run, ask: ask, trialRun: trialRun, codeBlocks: codeBlocks, stampsOf: stampsOf, REPAIRS: REPAIRS, sseReader: sseReader, extractHtml: extractHtml, minutes: minutes, STEPS: STEPS, DEFAULT_MODEL: DEFAULT_MODEL, REF_MAX: REF_MAX };
  global.BadaMostikCouncil = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
