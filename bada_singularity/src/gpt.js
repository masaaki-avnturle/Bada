/*
 * Bada Singularity — gpt.js
 *
 * Bada XP ∞ — Bada XP (ChatGPT 分派) を土台にした GPT 層。
 *   ローカル分派 : 依頼を分解 → 計算 / 量子 Bada 生成 / 量子暗号 / アプリの量子核 / 特異点 / Bada XP の道具へ振り分け、
 *                  生成したプログラムは必ず実行して assert で検算する。直前の文脈 (説明して / もう一度) を持つ。
 *   LLM 接続     : 利用者が自分の API キーを登録したときだけ。モデルが量子 Bada を書き、このアプリが実行・検算し、
 *                  失敗したら出力を差し戻して書き直させる (最大 2 回)。
 */
var GPT_MODELS = [
  { id: "local", label: "ローカル分派(鍵不要・端末内だけで動く)" },
  { id: "claude-opus-5-5", label: "Claude Opus 5.5(LLM 接続の既定)" },
  { id: "claude-fable-5-2", label: "Claude Fable 5.2(最上位)" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5(最速)" }
];
var GPT_API_URL = "https://api.anthropic.com/v1/messages";
var GPT_MAX_REPAIRS = 2;

/* ── 量子 Bada かどうか / コードブロックの抽出 ── */
var BADA_HEADS = ["qubit", "qreg", "let", "print", "repeat", "for", "while", "if", "def", "measure", "assert", "state", "probs", "reset",
  "mark", "diffuse", "qft", "iqft", "snapshot", "app", "bb84", "e91", "encrypt", "decrypt", "jones"];
function looksLikeBada(text) {
  var toks;
  try { toks = badaTokenize(text); } catch (e) { return false; }
  var first = null;
  for (var i = 0; i < toks.length && !first; i++) if (toks[i].t !== "nl") first = toks[i];
  if (!first || first.t !== "id") return false;
  if (BADA_HEADS.indexOf(first.v) < 0 && !Object.prototype.hasOwnProperty.call(BADA_GATES, first.v)) return false;
  try { badaParse(text); } catch (e) { return false; }
  /* 1 行だけのときは「H を説明して」のような日本語文と区別がつかないので、実際に通るものだけを量子 Bada とみなす */
  if (text.trim().indexOf("\n") < 0) return badaRun(text, { seed: 1, maxSteps: 20000 }).ok;
  return true;
}
function extractBadaBlocks(text) {
  var out = [], re = /```(?:bada|Bada)?[ \t]*\n([\s\S]*?)```/g, m;
  while ((m = re.exec(text))) if (m[1].trim()) out.push(m[1].replace(/\s+$/, "") + "\n");
  return out;
}

/* ── プログラムを 1 行ずつ日本語で説明する ── */
var GATE_DOC = {
  H: "アダマール: 重ね合わせを作る", X: "ビット反転 (NOT)", Y: "パウリ Y", Z: "位相反転", S: "位相 π/2", SDG: "位相 −π/2", T: "位相 π/4", TDG: "位相 −π/4",
  RX: "X 軸まわりに回転", RY: "Y 軸まわりに回転", RZ: "Z 軸まわりに回転", P: "|1⟩ に位相を掛ける",
  CNOT: "制御 NOT: 1 個目が |1⟩ のとき 2 個目を反転 (もつれを作る)", CX: "制御 NOT", CY: "制御 Y", CZ: "制御 Z: 両方 |1⟩ のとき符号反転",
  CH: "制御アダマール", CP: "制御位相", CRY: "制御 Y 回転", SWAP: "2 量子ビットを入れ替える", CCX: "トフォリ: 2 個の制御が共に |1⟩ のとき反転",
  TOFFOLI: "トフォリ", CSWAP: "制御 SWAP (フレドキン)", BRAID: "組みひも生成子 σ (Yang–Baxter 方程式の解)", BRAIDI: "組みひも生成子の逆 σ⁻¹"
};
function explainBada(src) {
  var ast, lines = [];
  try { ast = badaParse(src); } catch (e) { return "構文エラーのため説明できません: " + (e.msg || e); }
  function q(r) { return r.name + (r.idx ? "[…]" : ""); }
  function walk(body, ind) {
    body.forEach(function (st) {
      var t;
      switch (st.k) {
        case "qubit": t = "量子ビット " + st.names.join("、") + " を |0⟩ で用意する"; break;
        case "qreg": t = "レジスタ " + st.name + " を用意する (" + st.name + "[0] から順に |0⟩)"; break;
        case "gate": t = st.g + " " + st.qs.map(q).join(" ") + " — " + GATE_DOC[st.g]; break;
        case "assign": t = (st.decl ? "変数 " : "") + st.name + " に値を入れる" + (st.e.k === "meas" ? " (量子ビットを測定した結果。測定で状態は収縮する)" : ""); break;
        case "print": t = "値を表示する"; break;
        case "repeat": t = "次のブロックを繰り返す"; break;
        case "while": t = "条件が成り立つあいだ繰り返す"; break;
        case "for": t = st.name + " を動かしながら繰り返す (終端は含まない)"; break;
        case "if": t = "条件が成り立つときだけ実行する (古典制御)"; break;
        case "def": t = "命令 " + st.name + "(" + st.params.join(", ") + ") を定義する"; break;
        case "call": t = "定義した命令 " + st.name + " を呼ぶ"; break;
        case "measure": t = (st.qs.length ? st.qs.map(q).join("、") : "全量子ビット") + " を測定する (確率的に 0/1 に収縮)"; break;
        case "assert": t = "検算: この条件が成り立たなければ実行を失敗にする"; break;
        case "state": t = "状態ベクトル (振幅と確率) を表示する"; break;
        case "probs": t = "確率分布を表示する"; break;
        case "reset": t = "全量子ビットを |0…0⟩ に戻す"; break;
        case "mark": t = "Grover のオラクル: 指定した基底状態の符号だけを反転する"; break;
        case "diffuse": t = "Grover の拡散: 平均のまわりで振幅を反転し、印をつけた状態を増幅する"; break;
        case "qft": t = st.inv ? "逆量子フーリエ変換" : "量子フーリエ変換"; break;
        case "snapshot": t = "今の状態を " + st.name + " として控える (あとで fid() で比べる)"; break;
        case "app": t = "アプリ " + st.id + " の量子核を実行して検算する"; break;
        case "qkd": t = (st.proto === "bb84" ? "BB84 量子鍵配送" : "E91 量子鍵配送 (Bell 対 + CHSH 検定)") + (st.eve ? "。Eve が盗聴する" : "") + "。安全なら鍵を確立する"; break;
        case "encrypt": t = "確立した鍵でワンタイムパッド暗号化する (鍵は使い捨て)"; break;
        case "decrypt": t = "Bob 側の鍵で復号する"; break;
        case "jones": t = "組みひも語の閉包の Jones 多項式を計算し、封緘に使う"; break;
        default: t = st.k;
      }
      lines.push(ind + "行 " + st.line + ": " + t);
      if (st.body) walk(st.body, ind + "  ");
      if (st.then) walk(st.then, ind + "  ");
      if (st.els) walk(st.els, ind + "  ");
    });
  }
  walk(ast, "");
  return lines.join("\n");
}

/* ── 彼岸: 測定で実現しなかった枝 ──
 * シミュレータの中では、測定のたびに 1 つの結果だけが残り (此岸)、ほかの枝は消える (彼岸)。
 * ここで見せるのはその確率であって、死後の世界ではない。 */
var HIGAN_PROGRAM = "# 此岸と彼岸 — 測定のたびに、実現する枝と実現しない枝に分かれる\nqreg q 3\nH q[0]\nCNOT q[0] q[1]     # q0 と q1 はもつれる\nRY(pi / 3) q[2]\nlet a = measure q[0]\nlet b = measure q[1]   # q0 と同じ結果になる (彼岸に枝は残らない)\nlet c = measure q[2]\n";
function higanView(src, seed) {
  var r = badaRun(src, { seed: seed }), w = 1;
  r.branches.forEach(function (b) { w *= b.p; });
  return { result: r, branches: r.branches, shigan: w, higan: 1 - w, bits: w > 0 ? -Math.log(w) / Math.LN2 : Infinity };
}
var AFTERLIFE_RE = /あの世|彼岸|死後|来世|天国|地獄|霊界|冥界|冥土|黄泉|幽霊|霊が|霊を|afterlife|after\s*life/i;
var HIGAN_HONEST = "あの世を実際に見ることは、このアプリにも、どんなソフトウェアにもできません。超自我(検証層)は、できないことを「できる」とは言わせません。\n" +
  "亡くなった方を想っての依頼でしたら、ここに映るのはその方ではありません。\n\n" +
  "代わりに、このシミュレータの中で本当に計算できる「彼岸」を見せます。量子ビットを測定すると 1 つの結果だけが残り(此岸)、" +
  "ほかの枝は消えます。その実現しなかった枝と確率を、測定ごとに並べます。";

/* ── 超自我: 答えがどこまで確かめられているかを判定して札を付ける ── */
function sgSuperego(step) {
  if (step.action === "higan") return { level: "honest", note: "できないことは「できない」と答え、計算できる範囲だけを示した" };
  if (step.result) {
    if (!step.result.ok) return { level: "failed", note: "実行に失敗した。結果として報告しない" };
    if (step.result.asserts > 0) return { level: "verified", note: "実行し、assert " + step.result.asserts + " 件で検算した" };
    return { level: "ran", note: "実行した。検算 (assert) は含まれていない" };
  }
  if (step.action === "settle" || step.action === "singularity") return { level: "verified", note: "この場で実行して測った数字" };
  if (/計算機/.test(step.route)) return { level: "computed", note: "決定的な計算" };
  if (/説明/.test(step.route)) return { level: "computed", note: "構文からの機械的な説明" };
  if (/\[(prove)\]/.test(step.route)) return { level: "computed", note: "問いを種に選んだ命題の判定。問いそのものの証明ではない" };
  return { level: "unverified", note: "文の統計量や定型からの応答。内容の理解や事実確認ではない" };
}

/* ── ローカル分派: 依頼を分解して振り分ける ── */
function resultSummary(r) {
  return r.ok ? "✓ 実行 OK — " + r.n + " 量子ビット / " + r.gates + " ゲート / 検算 (assert) " + r.asserts + " 件成立" : "✗ " + r.error;
}
function chatSplit(raw) {
  if (/^(要約|まとめ|キーワード|文字数|単語数|トークン数|カウント|エントロピー|不変量|summar|keyword|count|entropy)/i.test(raw)) return [raw];
  var held = [], masked = raw.replace(/[「"][^」"]*[」"]/g, function (m) { held.push(m); return "\u0001" + (held.length - 1) + "\u0001"; });
  return masked.split(/(?:。|\n|そして|それから|その後|そのあと)+/).map(function (s) {
    return s.replace(/\u0001(\d+)\u0001/g, function (_, i) { return held[Number(i)]; }).replace(/^[、,\s]+|[、,\s]+$/g, "");
  }).filter(Boolean);
}
function chatStep(seg, session) {
  var seed = session.seed, r, k;
  if (looksLikeBada(seg)) {
    r = badaRun(seg, { seed: seed });
    return { route: "量子 Bada を実行", program: seg, result: r, text: r.out.join("\n") + "\n" + resultSummary(r) };
  }
  if (/説明|解説|どういう意味|explain/i.test(seg) && session.lastProgram)
    return { route: "直前のプログラムを説明", program: session.lastProgram, text: explainBada(session.lastProgram) };
  if (/もう一度|もういちど|再実行|やり直|again|retry/i.test(seg) && session.lastProgram) {
    session.seed = seed = (seed + 1) >>> 0;
    r = badaRun(session.lastProgram, { seed: seed });
    return { route: "種を変えて再実行 (種 " + seed + ")", program: session.lastProgram, result: r, text: r.out.join("\n") + "\n" + resultSummary(r) };
  }
  if (AFTERLIFE_RE.test(seg)) {
    var hv = higanView(HIGAN_PROGRAM, seed);
    return { route: "超自我 → 彼岸 (測定で実現しなかった枝)", action: "higan", program: HIGAN_PROGRAM, higan: hv,
             text: HIGAN_HONEST + "\n\n" + higanText(hv) };
  }
  var ex = XP.asMath(seg);
  if (ex !== null) {
    try {
      var v = XP.mathEval(ex);
      if (isFinite(v)) return { route: "Bada XP 計算機", text: seg + "\n= " + XP.fmtNum(v) };
    } catch (e) { /* 式でなければ次へ */ }
  }
  k = kernelCompose(seg, seed);
  if (k.action === "run")
    return { route: "量子 Bada を生成 → 実行 → 検算 [" + k.label + "]", stages: k.stages, program: k.program, result: k.result,
             text: k.result.out.join("\n") + "\n" + resultSummary(k.result) };
  if (k.action === "settle") {
    var s = sgSettleAll(seed);
    return { route: "全アプリ総決算", action: "settle",
             text: s.ok + " / " + s.total + " 本のアプリの量子核が検算を通過しました(assert " + s.asserts + " 件、量子核 " + Object.keys(s.byAlgo).length + " 種、延べ " + s.gates + " ゲート)。" +
                   s.rows.filter(function (x) { return !x.ok; }).map(function (x) { return "\n✗ " + x.id + ": " + x.error; }).join("") };
  }
  if (k.action === "singularity") {
    var T = singularityTrials(seed, 5);
    return { route: "特異点エンジン (自己改良ループ)", action: "singularity",
             text: "回路合成器が自分の解をマクロとして取り込みました。未学習課題の探索回数は 5 種の合算で " + T.transferBase + " → " + T.transferLib +
                   "(×" + T.speedup.toFixed(1) + "、種ごとには ×" + T.min.toFixed(1) + "〜×" + T.max.toFixed(1) + ")、解決数は " + T.solvedBase + " → " + T.solvedLib + " / " + T.tasks +
                   "。改良は獲得したマクロの範囲で飽和します(有界)。" };
  }
  var a = XP.answer(seg);
  return { route: "Bada XP [" + a.mode + "]", text: a.text, code: a.code || null };
}
function higanText(hv) {
  if (!hv.result.ok) return "✗ " + hv.result.error;
  if (!hv.branches.length) return "このプログラムには測定がないので、枝は分かれていません(此岸の重み 1)。";
  return hv.branches.map(function (b, i) {
    return (i + 1) + ". " + b.name + " を測定 → 此岸: " + b.out + "(確率 " + b.p.toFixed(4) + ")/ 彼岸: " +
      (b.others.length ? b.others.map(function (o) { return o[0] + "(" + o[1].toFixed(4) + ")"; }).join("、") + (b.more ? " ほか " + b.more + " 枝" : "") : "なし(結果は決まっていた)");
  }).join("\n") + "\nこの履歴が実現する確率(此岸の重み)= " + hv.shigan.toFixed(4) + "、実現しなかった側(彼岸の重み)= " + hv.higan.toFixed(4);
}
function sgChat(text, session) {
  session = session || {};
  if (session.seed === undefined) session.seed = 1;
  var raw = String(text || "").trim(), blocks = extractBadaBlocks(raw);
  var segs = blocks.length ? blocks : (looksLikeBada(raw) ? [raw] : chatSplit(raw));
  if (!segs.length) segs = ["ヘルプ"];
  var steps = segs.slice(0, 8).map(function (seg) {
    var st = chatStep(seg, session);
    st.segment = seg;
    st.superego = sgSuperego(st);
    if (st.program) session.lastProgram = st.program;
    return st;
  });
  var body = steps.map(function (st, i) {
    return (steps.length > 1 ? "【" + (i + 1) + "/" + steps.length + "】" + st.route + "\n" : "") + st.text;
  }).join("\n\n");
  return { steps: steps, text: body, mode: "local" };
}

/* ── LLM 接続 (任意。利用者自身の API キーで api.anthropic.com へ直接送る) ── */
function llmSystemPrompt() {
  return [
    "あなたは Bada XP ∞ — Bada Singularity アプリの中で動く助手です。利用者の言語で、簡潔に答えてください。",
    "このアプリには量子プログラミング言語「量子 Bada」の処理系と状態ベクトル・シミュレータ(最大 12 量子ビット)があります。",
    "量子計算・量子暗号の依頼には、```bada で始まるコードブロックに量子 Bada を書いてください。アプリがそれを実行し、結果を利用者に表示します。実行に失敗したときは出力があなたに差し戻されるので、直した全文を書き直してください。",
    "あなたは超自我として振る舞います: 確かめられないことを事実として述べない。できないこと(死後の世界を見る、心を読む、未来を当てる等)を「できる」と言わない。シミュレーションはシミュレーションと呼ぶ。",
    "主張は assert 文で検算できる形にしてください(例: assert near(amp2(3), 0.5))。実行していない結果を、実行したかのように書かないでください。",
    "",
    "# 量子 Bada の文法",
    "- 行単位。`;` でも区切れる。`#` 以降はコメント。量子ビット 0 が表示上の最左ビット。",
    "- 宣言: `qubit a b` / `qreg q 4` (q[0]…q[3]。添字は式でよい)",
    "- ゲート: H X Y Z S SDG T TDG / RX(θ) RY(θ) RZ(θ) P(θ) / CNOT CX CY CZ CH CP(θ) CRY(θ) SWAP / CCX CSWAP / BRAID BRAIDI",
    "  書き方は `RY(pi / 4) q[0]`、`CNOT a b` (制御が先)。",
    "- 全体操作: `mark k` (基底 k の符号反転)、`diffuse` (Grover 拡散)、`qft [量子ビット…]`、`iqft […]`、`reset`、`snapshot 名前`",
    "- 古典: `let x = 式`、`x = 式`、`print 式, \"文字列\"`、`for i in 0..n { }` (n は含まない)、`repeat n { }`、`while 式 { }`、`if 式 { } else { }`、`def f(a, b) { }` と `f(a, b)`",
    "- 測定: `measure` (全部)、`measure q`、式の中の `measure q` (0/1)、`let r = measure` (全体を整数で)",
    "- 関数: prob(q) ez(q) zz(a, b) ent(q) entropy() amp2(k) fid(名前) near(x, y) sqrt sin cos abs floor round min max rand() randbit() nq()、定数 pi e",
    "- 演算子: + - * / % ^ == != < > <= >= && || !",
    "- 量子暗号: `bb84 n [eve]` (変数 secure, qber, keylen)、`e91 n [eve]` (secure, chsh, keylen)、`encrypt \"文\"` (keyleft)、`decrypt` (roundtrip)、`jones 1 1 1` (crossings, writhe)",
    "  鍵は 1 文字あたり 8〜32 ビットを消費する。bb84 の鍵長はおよそ n/4、e91 はおよそ 2n/9。",
    "- `app <id>` でリポジトリ内アプリの量子核を実行できる (例: app bada_quantos)。",
    "- return 文、配列、文字列演算はありません。def は値を返しません。"
  ].join("\n");
}
function llmBuildRequest(history, cfg) {
  var haiku = /haiku/.test(cfg.model);
  var headers = {
    "content-type": "application/json",
    "x-api-key": cfg.key,
    "anthropic-version": "2026-10-21",
    "anthropic-dangerous-direct-browser-access": "true"
  };
  var body = {
    model: cfg.model,
    max_tokens: 16000,
    system: llmSystemPrompt(),
    thinking: { type: "adaptive" },
    output_config: { effort: cfg.effort || "high" },
    messages: history
  };
  if (!haiku) {                                   /* 拒否時は API 側で別モデルに引き継ぐ (Haiku には無い) */
    headers["anthropic-beta"] = "server-side-fallback-2026-07-01";
    body.fallbacks = "default";
  }
  return { url: GPT_API_URL, headers: headers, body: body };
}
function llmParseResponse(json) {
  var content = (json && json.content) || [], text = content.filter(function (b) { return b.type === "text"; }).map(function (b) { return b.text; }).join("");
  return { text: text, content: content, stop: json && json.stop_reason, model: json && json.model,
           refusal: !!json && json.stop_reason === "refusal", truncated: !!json && json.stop_reason === "max_tokens",
           usage: (json && json.usage) || null };
}
function llmErrorText(status, json) {
  var msg = json && json.error && json.error.message ? json.error.message : "";
  if (status === 401) return "API キーが受け付けられませんでした (401)。⚙ でキーを確かめてください。";
  if (status === 403) return "このキーではそのモデルを使えません (403)。" + msg;
  if (status === 404) return "モデルが見つかりません (404)。" + msg;
  if (status === 429) return "レート制限に達しました (429)。少し待ってから送り直してください。";
  if (status === 529 || status >= 500) return "API 側が混み合っています (" + status + ")。少し待ってから送り直してください。";
  return "API エラー (" + status + ")。" + msg;
}
function llmRunBlocks(text, seed) {
  return extractBadaBlocks(text).map(function (src, i) { return { program: src, result: badaRun(src, { seed: (seed + i) >>> 0 }) }; });
}
function llmFeedback(runs) {
  return "アプリが量子 Bada を実行しました。失敗したブロックがあります。原因を直し、直した全文を ```bada ブロックで書き直してください。\n\n" +
    runs.map(function (r, i) {
      return "ブロック " + (i + 1) + ": " + (r.result.ok ? "成功" : "失敗") + "\n" + r.result.out.slice(-12).join("\n");
    }).join("\n\n");
}
/*
 * 1 回の発話を処理する。history は API に送る messages 配列で、この関数が追記する。
 * fetchFn は fetch 互換。モデルが書いた量子 Bada は必ずここで実行し、失敗は差し戻す。
 */
async function llmTurn(history, userText, cfg, fetchFn, seed) {
  history.push({ role: "user", content: userText });
  var rounds = [], last = null;
  for (var attempt = 0; attempt <= GPT_MAX_REPAIRS; attempt++) {
    var req = llmBuildRequest(history, cfg), res, json = null;
    try {
      res = await fetchFn(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(req.body) });
    } catch (e) {
      history.pop();
      return { ok: false, error: "API に接続できませんでした(ネットワーク、または接続先の許可を確認してください)。", rounds: rounds };
    }
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) {
      if (!rounds.length) history.pop();
      return { ok: false, error: llmErrorText(res.status, json), rounds: rounds };
    }
    last = llmParseResponse(json);
    if (last.refusal) {
      if (!rounds.length) history.pop();
      return { ok: false, error: "モデルがこの依頼への回答を控えました (refusal)。", rounds: rounds };
    }
    history.push({ role: "assistant", content: last.content });      /* thinking ブロックも含め、返ってきたまま戻す */
    var runs = llmRunBlocks(last.text, seed);
    rounds.push({ text: last.text, runs: runs, model: last.model, truncated: last.truncated });
    var failed = runs.some(function (r) { return !r.result.ok; });
    if (!failed || attempt === GPT_MAX_REPAIRS) break;
    history.push({ role: "user", content: llmFeedback(runs) });
  }
  var final = rounds[rounds.length - 1];
  return { ok: true, mode: "llm", text: final.text, runs: final.runs, rounds: rounds, model: final.model, repairs: rounds.length - 1,
           verified: final.runs.length > 0 && final.runs.every(function (r) { return r.result.ok; }), truncated: final.truncated };
}
