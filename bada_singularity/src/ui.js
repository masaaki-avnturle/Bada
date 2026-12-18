/*
 * Bada Singularity — ui.js (画面。エンジンの関数を呼ぶだけ)
 */
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function seedOf(id) { var v = parseInt($(id).value, 10); return isFinite(v) ? v >>> 0 : 1; }
var UI = { settle: null, lastKernel: null };

function showTab(name) {
  var btns = $("nav").querySelectorAll("button"), i;
  for (i = 0; i < btns.length; i++) btns[i].className = btns[i].getAttribute("data-tab") === name ? "on" : "";
  ["chat", "home", "ide", "apps", "crypto", "evo", "higan", "scope"].forEach(function (t) { $("tab-" + t).className = t === name ? "on" : ""; });
}
function openInIde(src, run) { $("src").value = src; showTab("ide"); if (run) runIde(); }

/* ── Bada XP ∞ (チャット) ── */
var CHAT = { session: { seed: 1 }, history: [], programs: [], busy: false };
var CHAT_CHIPS = ["ヘルプ", "ベル状態を作って。そして説明して", "グローバーで 11 を探索", "「量子の鍵で封をする」を暗号化", "盗聴を検出して",
                  "Mimir", "総決算", "自己改良", "12 の階乗", "三葉結び目の Jones", "あの世を見せて"];
function store(k, v) {
  try {
    if (v === undefined) return window.localStorage.getItem(k) || "";
    if (v === null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v);
  } catch (e) { /* 保存できない環境では毎回入力してもらう */ }
  return "";
}
function chatAdd(cls, html) {
  var d = document.createElement("div");
  d.className = "msg " + cls; d.innerHTML = html;
  $("g-log").appendChild(d);
  if (d.scrollIntoView) d.scrollIntoView({ block: "nearest" });
  return d;
}
function progHtml(program, result) {
  var i = CHAT.programs.push(program) - 1;
  return '<details><summary>量子 Bada(' + program.split("\n").filter(Boolean).length + ' 行)</summary><pre>' + esc(program) + '</pre></details>' +
    (result ? (result.out.length ? '<pre>' + esc(result.out.join("\n")) + '</pre>' : "") + '<div class="' + (result.ok ? "ok" : "bad") + '">' + esc(resultSummary(result)) + '</div>' : "") +
    '<div class="row"><button class="btn small" data-chatprog="' + i + '">✎ IDE で開く(回路図と確率分布)</button></div>';
}
var SUPEREGO_LABEL = { verified: "✓ 検算済み", ran: "○ 実行のみ", computed: "○ 計算", unverified: "△ 未検証", failed: "✗ 失敗", honest: "✓ 正直な範囲" };
function chatRenderLocal(r) {
  return r.steps.map(function (st) {
    var h = '<div class="route">' + esc(st.route) + '</div>';
    if (st.stages) h += '<details><summary>思考の段階(' + st.stages.length + ')</summary>' + st.stages.map(function (x) {
      return '<div class="stage"><b>' + esc(x.name) + '</b><span>' + esc(x.detail) + '</span></div>'; }).join("") + '</details>';
    if (st.program && st.result) h += progHtml(st.program, st.result);
    else {
      h += '<div class="txt">' + esc(st.text) + '</div>';
      if (st.code) h += '<pre>' + esc(st.code) + '</pre>';
      if (st.program) h += progHtml(st.program, null);
    }
    if (st.action === "higan") h += '<div class="row"><button class="btn small" data-higan="1">🌸 彼岸タブで開く</button></div>';
    if (st.superego) h += '<div class="ego">超自我: ' + esc(SUPEREGO_LABEL[st.superego.level]) + ' — ' + esc(st.superego.note) + '</div>';
    return h;
  }).join("");
}
function chatRenderLlm(r) {
  var parts = r.text.split(/```(?:bada|Bada)?[ \t]*\n[\s\S]*?```/), h = '<div class="route">' + esc(r.model || "LLM") +
    (r.repairs ? " — 実行結果を差し戻して " + r.repairs + " 回書き直し" : "") + '</div>';
  parts.forEach(function (t, i) {
    if (t.trim()) h += '<div class="txt">' + esc(t.trim()) + '</div>';
    if (r.runs[i]) h += progHtml(r.runs[i].program, r.runs[i].result);
  });
  if (r.runs.length) h += '<div class="' + (r.verified ? "ok" : "bad") + '">' + (r.verified ? "✓ モデルが書いた量子 Bada をこのアプリで実行し、すべて通りました" : "✗ 書き直しても通らないブロックが残っています") + '</div>';
  if (r.truncated) h += '<div class="bad">出力が上限で打ち切られました。</div>';
  return h;
}
function chatSend(text) {
  text = String(text === undefined ? $("g-in").value : text).trim();
  if (!text || CHAT.busy) return;
  $("g-in").value = "";
  chatAdd("user", esc(text));
  var model = $("g-model").value, key = store("bada_singularity_key");
  if (model === "local" || !key) {
    if (model !== "local") chatAdd("bot", '<div class="bad">API キーが未登録なので、ローカル分派で答えます(⚙ LLM 接続 で登録できます)。</div>');
    chatAdd("bot", chatRenderLocal(sgChat(text, CHAT.session)));
    return;
  }
  CHAT.busy = true; $("g-status").textContent = model + " が考えています…";
  var wait = chatAdd("bot", '<span class="muted">…</span>');
  llmTurn(CHAT.history, text, { model: model, key: key, effort: "high" }, window.fetch.bind(window), CHAT.session.seed).then(function (r) {
    wait.innerHTML = r.ok ? chatRenderLlm(r) : '<div class="bad">' + esc(r.error) + '</div>';
    if (r.ok && r.runs.length) CHAT.session.lastProgram = r.runs[r.runs.length - 1].program;
  }).catch(function (e) {
    wait.innerHTML = '<div class="bad">' + esc(String(e && e.message || e)) + '</div>';
  }).then(function () { CHAT.busy = false; $("g-status").textContent = ""; });
}
function chatBoot() {
  $("g-model").innerHTML = GPT_MODELS.map(function (m) { return '<option value="' + m.id + '">' + esc(m.label) + '</option>'; }).join("");
  var saved = store("bada_singularity_model");
  if (saved && GPT_MODELS.some(function (m) { return m.id === saved; })) $("g-model").value = saved;
  $("g-model").addEventListener("change", function () {
    store("bada_singularity_model", $("g-model").value);
    if ($("g-model").value !== "local" && !store("bada_singularity_key")) $("g-settings").style.display = "";
  });
  $("g-cfg").addEventListener("click", function () { $("g-settings").style.display = $("g-settings").style.display === "none" ? "" : "none"; });
  $("g-save").addEventListener("click", function () {
    var k = $("g-key").value.trim();
    if (k) { store("bada_singularity_key", k); $("g-key").value = ""; $("g-status").textContent = "キーをこの端末に保存しました"; $("g-settings").style.display = "none"; }
  });
  $("g-clear").addEventListener("click", function () { store("bada_singularity_key", null); $("g-key").value = ""; $("g-status").textContent = "キーを消しました"; });
  $("g-new").addEventListener("click", function () { CHAT.session = { seed: 1 }; CHAT.history = []; $("g-log").innerHTML = ""; chatHello(); });
  $("g-chips").innerHTML = CHAT_CHIPS.map(function (c) { return '<button class="chipbtn" data-chip="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
  $("g-chips").addEventListener("click", function (e) { var c = e.target.getAttribute && e.target.getAttribute("data-chip"); if (c) chatSend(c); });
  $("g-send").addEventListener("click", function () { chatSend(); });
  $("g-in").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); chatSend(); } });
  $("g-log").addEventListener("click", function (e) {
    var i = e.target.getAttribute && e.target.getAttribute("data-chatprog");
    if (i !== null && i !== undefined && CHAT.programs[i]) openInIde(CHAT.programs[i], true);
    if (e.target.getAttribute && e.target.getAttribute("data-higan")) { showTab("higan"); runHigan(); }
  });
  chatHello();
}
function chatHello() {
  chatAdd("bot", '<div class="txt">Bada XP ∞ です。量子 Bada を書いて実行し、検算した結果だけを答えます。' +
    '量子暗号、' + SG_APPS.length + ' 本のアプリの量子核、自己改良ループ、Bada XP の計算・要約・不変量 Ξ も使えます。下の例を押すか、「ヘルプ」と送ってください。</div>');
}

/* ── 回路図 (SVG) ── */
function circuitSvg(res) {
  var n = res.n, tr = res.trace.slice(0, 80), cw = 46, rh = 34, left = 64, W = left + tr.length * cw + 20, Hh = n * rh + 14, s = [];
  if (!n) return '<span class="muted">量子ビットなし(古典処理のみ)</span>';
  s.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + Hh + '" role="img" aria-label="量子回路図">');
  for (var q = 0; q < n; q++) {
    var y = 7 + q * rh + rh / 2;
    s.push('<text x="4" y="' + (y + 4) + '" fill="#9c9c9c" font-size="12">' + esc(res.names[q]) + '</text>');
    s.push('<line x1="' + (left - 8) + '" y1="' + y + '" x2="' + (W - 6) + '" y2="' + y + '" stroke="#474747"/>');
  }
  tr.forEach(function (g, i) {
    var x = left + i * cw + cw / 2, all = g.c.concat(g.q), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    function Y(q) { return 7 + q * rh + rh / 2; }
    var wide = { MARK: 1, DIFF: 1, QFT: 1, IQFT: 1 }[g.g] || (g.g === "M" && g.q.length > 1);
    if (wide) {
      s.push('<rect x="' + (x - 17) + '" y="' + (Y(lo) - 13) + '" width="34" height="' + (Y(hi) - Y(lo) + 26) + '" rx="4" fill="#191919" stroke="#9887ef"/>');
      s.push('<text x="' + x + '" y="' + ((Y(lo) + Y(hi)) / 2 + 4) + '" fill="#efefef" font-size="10" text-anchor="middle">' +
             (g.g === "MARK" ? "O" + g.p : g.g === "DIFF" ? "D" : g.g) + '</text>');
      return;
    }
    if (hi > lo) s.push('<line x1="' + x + '" y1="' + Y(lo) + '" x2="' + x + '" y2="' + Y(hi) + '" stroke="#9c9c9c"/>');
    g.c.forEach(function (c) { s.push('<circle cx="' + x + '" cy="' + Y(c) + '" r="4" fill="#efefef"/>'); });
    g.q.forEach(function (t) {
      var lab = g.g;
      if (g.g === "CNOT" || g.g === "CX" || g.g === "CCX" || g.g === "TOFFOLI") lab = "⊕";
      else if (g.g === "CSWAP" || g.g === "SWAP") lab = "×";
      else if (g.g.charAt(0) === "C" && g.c.length) lab = g.g.slice(1);
      else if (g.g === "BRAID") lab = "σ"; else if (g.g === "BRAIDI") lab = "σ⁻";
      var col = g.g === "M" ? "#fbb315" : "#338ced";
      s.push('<rect x="' + (x - 15) + '" y="' + (Y(t) - 12) + '" width="30" height="24" rx="4" fill="#191919" stroke="' + col + '"/>');
      s.push('<text x="' + x + '" y="' + (Y(t) + 4) + '" fill="#efefef" font-size="' + (lab.length > 2 ? 9 : 12) + '" text-anchor="middle">' + esc(lab) + '</text>');
    });
  });
  s.push('</svg>');
  return s.join("") + (res.trace.length > 80 ? '<div class="muted">先頭 80 ゲートを表示(全 ' + res.trace.length + ')</div>' : "");
}
function probsHtml(res) {
  if (!res.n) return '<span class="muted">—</span>';
  var p = qsProbs(res.state), rows = [], i;
  for (i = 0; i < p.length; i++) if (p[i] > 1e-9) rows.push([i, p[i]]);
  rows.sort(function (a, b) { return b[1] - a[1] || a[0] - b[0]; });
  var more = rows.length - 16; rows = rows.slice(0, 16);
  return '<div class="pb">' + rows.map(function (r) {
    return '<span>|' + qsBits(r[0], res.n) + '⟩</span><i title="P = ' + r[1].toFixed(6) + '" style="width:' + (r[1] * 100).toFixed(2) + '%"></i><span>' + r[1].toFixed(4) + '</span>';
  }).join("") + '</div>' + (more > 0 ? '<div class="muted">ほか ' + more + ' 状態</div>' : "");
}
function runIde() {
  var res = badaRun($("src").value, { seed: seedOf("ide-seed") });
  $("out").innerHTML = res.out.map(function (l) { return l.charAt(0) === "✗" ? '<span class="bad">' + esc(l) + '</span>' : esc(l); }).join("\n") +
    (res.ok ? '\n<span class="ok">✓ 完了 — ' + res.n + ' 量子ビット / ' + res.gates + ' ゲート / assert ' + res.asserts + ' 件</span>' : "");
  $("circ").innerHTML = circuitSvg(res);
  $("probs").innerHTML = probsHtml(res);
  return res;
}

/* ── 全アプリ ── */
function renderApps() {
  var g = $("a-group").value, q = $("a-q").value.trim().toLowerCase(), shown = 0, html = [];
  SG_APPS.forEach(function (app) {
    var algo = SG_ALGOS[app.algo].name;
    if (g && app.group !== g) return;
    if (q && (app.name + app.id + app.desc + algo + app.metaphor).toLowerCase().indexOf(q) < 0) return;
    shown++;
    var st = UI.settle ? UI.settle[app.id] : null;
    html.push('<div class="panel app"><h3><span class="dot ' + (st ? (st.ok ? "ok" : "bad") : "") + '" title="' + (st ? (st.ok ? "検算 OK" : "検算 失敗") : "未実行") + '"></span>' +
      app.icon + " " + esc(app.name) + '</h3><div class="meta">' + esc(app.group) + " · <code>" + esc(app.path) + '</code></div>' +
      '<div>' + esc(app.desc) + '</div><div class="row"><span class="chip">量子核: ' + esc(algo) + '</span></div>' +
      '<div class="mp">' + esc(app.metaphor) + '</div><div class="row">' +
      '<button class="btn small" data-run="' + app.id + '">▶ 量子核を実行</button>' +
      '<a class="btn" href="../' + encodeURI(app.path) + '" target="_blank" rel="noopener">↗ 開く</a></div></div>');
  });
  $("a-list").innerHTML = html.join("");
  $("a-count").textContent = shown + " / " + SG_APPS.length + " 本";
}

/* ── 量子暗号 ── */
function cryptoProgram() {
  var proto = $("c-proto").value, eve = $("c-eve").checked, msg = $("c-msg").value.replace(/["\n]/g, ""), bits = utf8Enc(msg).length * 8;
  var n = proto === "bb84" ? Math.max(512, bits * 5) : Math.max(2400, bits * 6);
  var braid = $("c-braid").value.trim().split(/[\s,]+/).filter(function (x) { return /^-?[1-9]$/.test(x); }).slice(0, 12);
  return (braid.length ? "jones " + braid.join(" ") + "\n" : "") + proto + " " + n + (eve ? " eve" : "") + '\nencrypt "' + msg + '"\ndecrypt\n';
}
function tile(k, v, d, cls) { return '<div class="panel tile"><div class="k">' + k + '</div><div class="v ' + (cls || "") + '">' + v + '</div><div class="d">' + d + '</div></div>'; }
function runCrypto() {
  var prog = cryptoProgram(), res = badaRun(prog, { seed: (seedOf("seed") + Date.now()) >>> 0 }), r = res.crypto.last;
  $("c-prog").textContent = prog;
  $("c-out").innerHTML = res.out.map(function (l) { return l.charAt(0) === "✗" ? '<span class="bad">' + esc(l) + '</span>' : esc(l); }).join("\n");
  if (!r) { $("c-tiles").innerHTML = ""; return; }
  var t = [];
  if (r.protocol === "BB84") t.push(tile("QBER", (r.qber * 100).toFixed(1) + "%", "許容 " + (SG_QBER_LIMIT * 100) + "% まで(標本 " + r.sample + " ビット)", r.secure ? "ok" : "bad"));
  else t.push(tile("CHSH S", r.chsh.toFixed(3), "古典上限 2 / 量子上限 2.828", r.secure ? "ok" : "bad"));
  t.push(tile("鍵", r.secure ? r.keyA.length + " ビット" : "破棄", r.secure ? "使い捨て(ワンタイムパッド)" : "✗ 盗聴を検出したため送信しない", r.secure ? "" : "bad"));
  t.push(tile("判定", r.secure ? "✓ 安全" : "✗ 盗聴", r.eve ? "Eve あり" : "Eve なし", r.secure ? "ok" : "bad"));
  $("c-tiles").innerHTML = t.join("");
  if (r.log) {
    var B = ["+", "×"];
    $("c-table").innerHTML = '<table><tr><th>#</th><th>Alice ビット</th><th>Alice 基底</th>' + (r.eve ? '<th>Eve 基底</th><th>Eve 測定</th>' : "") +
      '<th>Bob 基底</th><th>Bob 測定</th><th>ふるい</th></tr>' + r.log.slice(0, 16).map(function (x, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + x.a + '</td><td>' + B[x.ab] + '</td>' + (r.eve ? '<td>' + B[x.eb] + '</td><td>' + x.e + '</td>' : "") +
          '<td>' + B[x.bb] + '</td><td>' + x.b + '</td><td>' + (x.keep ? (x.a === x.b ? "残す" : '<span class="bad">残す(誤り)</span>') : '<span class="muted">捨てる</span>') + '</td></tr>';
      }).join("") + '</table>';
  } else $("c-table").innerHTML = '<span class="muted">E91 は Bell 対の相関から S を推定します(ラウンド表なし)。</span>';
}

/* ── 自己改良 ── */
function evoBars(rows, budget) {
  return rows.map(function (r) {
    function bar(x, col, nm) {
      var lab = x.solved ? x.evals + " 回" : "✗ 未解決(予算切れ)";
      return '<div class="bar" title="' + esc(r.name) + " — " + nm + ": " + lab + '"><b><i style="background:' + col + ";width:" + (x.evals / budget * 100).toFixed(2) + '%"></i></b><span>' + lab + '</span></div>';
    }
    return '<div class="name">' + esc(r.name) + (r.learned ? ' <span class="chip">+マクロ</span>' : "") + '</div><div class="pair">' +
      bar(r.base, "var(--s1)", "素手") + bar(r.lib, "var(--s2)", "学習後") + '</div>';
  }).join("");
}
function runEvo() {
  var budget = Math.min(20000, Math.max(200, parseInt($("e-budget").value, 10) || 4000));
  var T = singularityTrials(seedOf("e-seed"), 5, budget), g = T.runs[0];
  g.trials = T;
  $("e-tiles").innerHTML =
    tile("未学習課題の短縮倍率(5 種の合算)", "×" + T.speedup.toFixed(1), "種ごとには ×" + T.min.toFixed(1) + " 〜 ×" + T.max.toFixed(1) + "。探索回数 " + T.transferBase + " → " + T.transferLib) +
    tile("未学習課題の解決数(5 種の合算)", T.solvedLib + " / " + T.tasks, "素手では " + T.solvedBase + " / " + T.tasks) +
    tile("学習課題の探索回数(この種)", g.trainLib, "素手では " + g.trainBase) +
    tile("獲得マクロ(この種)", g.library.length + " 個", "自分の解を自分の手に加えた数");
  $("e-chart").innerHTML = '<div class="group">学習課題(解くたびにマクロを獲得)</div>' + evoBars(g.train, budget) +
    '<div class="group">未学習課題(ライブラリ固定)</div>' + evoBars(g.transfer, budget);
  $("e-lib").innerHTML = '<table><tr><th>由来</th><th class="num">量子ビット</th><th class="num">ゲート</th><th>内容</th></tr>' + g.library.map(function (m) {
    return '<tr><td>' + esc(m.name) + '</td><td class="num">' + m.k + '</td><td class="num">' + m.size + '</td><td><code>' + esc(m.key) + '</code></td></tr>';
  }).join("") + '</table>';
  var all = g.train.concat(g.transfer).filter(function (r) { return r.program; });
  UI.evoPrograms = all;
  $("e-progs").innerHTML = all.map(function (r, i) {
    return '<div class="row"><span class="grow">' + esc(r.name) + ' <span class="muted">(' + r.lib.gates.length + ' ゲート)</span></span><button class="btn small" data-prog="' + i + '">✎ IDE で実行</button></div>';
  }).join("");
  return g;
}

/* ── 彼岸 ── */
function runHigan() {
  var hv = higanView($("h-src").value, seedOf("h-seed"));
  if (!hv.result.ok) { $("h-river").innerHTML = '<span class="bad">✗ ' + esc(hv.result.error) + '</span>'; $("h-list").innerHTML = ""; return; }
  var a = hv.shigan * 100, b = hv.higan * 100;
  $("h-river").innerHTML = '<div class="legend"><span><i class="sw" style="background:var(--s1)"></i>此岸(この履歴が実現する確率)' + hv.shigan.toFixed(4) +
    '</span><span><i class="sw" style="background:var(--s2)"></i>彼岸(実現しなかった側)' + hv.higan.toFixed(4) + '</span></div>' +
    '<div class="river" role="img" aria-label="此岸 ' + a.toFixed(1) + '%、彼岸 ' + b.toFixed(1) + '%"><i class="a" title="此岸 ' + a.toFixed(2) + '%" style="width:' + a.toFixed(2) + '%"></i>' +
    (b > 0.005 ? '<i class="b" title="彼岸 ' + b.toFixed(2) + '%" style="width:' + b.toFixed(2) + '%"></i>' : "") + '</div>' +
    '<p class="muted">' + (hv.branches.length ? "測定 " + hv.branches.length + " 回。この履歴を特定する情報量は " + hv.bits.toFixed(2) + " ビットです。" : "測定がないので、枝は分かれていません。") + '</p>';
  $("h-list").innerHTML = hv.branches.length ? '<table><tr><th>#</th><th>測定</th><th>此岸(実現)</th><th class="num">確率</th><th>彼岸(実現しなかった枝)</th></tr>' +
    hv.branches.map(function (x, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.out) + '</td><td class="num">' + x.p.toFixed(4) + '</td><td>' +
        (x.others.length ? x.others.map(function (o) { return esc(o[0]) + " (" + o[1].toFixed(4) + ")"; }).join("、") + (x.more ? " ほか " + x.more + " 枝" : "") : '<span class="muted">なし — 結果は決まっていた</span>') + '</td></tr>';
    }).join("") + '</table>' : '<span class="muted">—</span>';
}

/* ── 特異点 (総決算) ── */
function logLine(s) { $("log").textContent += s + "\n"; $("log").scrollTop = 1e9; }
function runSettle(seed) {
  var s = sgSettleAll(seed);
  UI.settle = {};
  s.rows.forEach(function (r) { UI.settle[r.id] = r; });
  $("t-apps").textContent = s.ok + " / " + s.total;
  $("t-apps").className = "v " + (s.ok === s.total ? "ok" : "bad");
  $("t-apps-d").textContent = "量子核 " + Object.keys(s.byAlgo).length + " 種・延べ " + s.gates + " ゲート";
  $("t-asserts").textContent = s.asserts;
  $("t-asserts-d").textContent = "全件 " + (s.ok === s.total ? "成立" : "のうち失敗あり");
  logLine("【1】全アプリ総決算: " + s.ok + " / " + s.total + " 本の量子核が検算を通過(assert " + s.asserts + " 件、延べ " + s.qubits + " 量子ビット)");
  s.rows.filter(function (r) { return !r.ok; }).forEach(function (r) { logLine("   ✗ " + r.id + ": " + r.error); });
  renderApps();
  return s;
}
function runCryptoCheck(seed) {
  var a = bb84Run(1024, false, sgRng(seed + 11)), b = bb84Run(1024, true, sgRng(seed + 12));
  var c = e91Run(2400, false, sgRng(seed + 13)), d = e91Run(2400, true, sgRng(seed + 14));
  var pass = a.secure && !b.secure && c.secure && !d.secure;
  $("t-crypto").textContent = pass ? "✓ 4 / 4" : "✗";
  $("t-crypto").className = "v " + (pass ? "ok" : "bad");
  $("t-crypto-d").textContent = "QBER " + (a.qber * 100).toFixed(1) + "% → 盗聴時 " + (b.qber * 100).toFixed(1) + "% / S " + c.chsh.toFixed(2) + " → " + d.chsh.toFixed(2);
  logLine("【2】量子暗号: BB84 QBER " + (a.qber * 100).toFixed(1) + "%(鍵 " + a.keyA.length + " ビット)、盗聴時 " + (b.qber * 100).toFixed(1) + "% → " + (b.secure ? "見逃し" : "検出"));
  logLine("          E91 S = " + c.chsh.toFixed(3) + "(鍵 " + c.keyA.length + " ビット)、盗聴時 S = " + d.chsh.toFixed(3) + " → " + (d.secure ? "見逃し" : "検出"));
  return pass;
}
function runAll() {
  var seed = seedOf("seed");
  $("log").textContent = "";
  $("all-status").textContent = "実行中…";
  setTimeout(function () {
    var t0 = Date.now();
    runSettle(seed); runCryptoCheck(seed);
    $("e-seed").value = seed;
    var g = runEvo();
    var T = g.trials;
    $("t-speed").textContent = "×" + T.speedup.toFixed(1);
    $("t-speed-d").textContent = "5 種の合算(×" + T.min.toFixed(1) + "〜×" + T.max.toFixed(1) + ")。解決 " + T.solvedBase + " → " + T.solvedLib + " / " + T.tasks;
    logLine("【3】自己改良(種 " + seed + "〜" + (seed + 4) + " の合算): 未学習課題の探索回数 " + T.transferBase + " → " + T.transferLib + "(×" + T.speedup.toFixed(1) + "、種ごとには ×" + T.min.toFixed(1) + "〜×" + T.max.toFixed(1) + ")、解決 " + T.solvedBase + " → " + T.solvedLib + " / " + T.tasks);
    logLine("完了(" + (Date.now() - t0) + " ms、種 " + seed + ")。同じ種なら同じ結果になります。");
    $("all-status").textContent = "完了";
  }, 20);
}
function runKernel() {
  var k = kernelCompose($("k-in").value, seedOf("seed"));
  UI.lastKernel = k;
  var html = k.stages.map(function (s) { return '<div class="stage"><b>' + esc(s.name) + '</b><span>' + esc(s.detail) + '</span></div>'; }).join("");
  if (k.action === "unknown") html += '<div class="stage"><b>ヒント</b><span>' + esc(k.hint) + '</span></div>';
  if (k.result) html += '<pre>' + esc(k.result.out.join("\n")) + '</pre>';
  $("k-stages").innerHTML = html;
  $("k-open").style.display = k.program ? "" : "none";
  if (k.action === "settle") runAll();
  if (k.action === "singularity") { showTab("evo"); runEvo(); }
}

function boot() {
  $("nav").addEventListener("click", function (e) { var t = e.target.getAttribute && e.target.getAttribute("data-tab"); if (t) showTab(t); });
  chatBoot();
  $("ex").innerHTML = SG_EXAMPLES.map(function (x, i) { return '<option value="' + i + '">' + esc(x[0]) + '</option>'; }).join("");
  $("ex").addEventListener("change", function () { $("src").value = SG_EXAMPLES[$("ex").value][1]; });
  $("src").value = SG_EXAMPLES[0][1];
  $("run").addEventListener("click", runIde);
  $("src").addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runIde(); });
  var groups = [];
  SG_APPS.forEach(function (a) { if (groups.indexOf(a.group) < 0) groups.push(a.group); });
  $("a-group").innerHTML = '<option value="">すべての分類</option>' + groups.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join("");
  $("a-group").addEventListener("change", renderApps);
  $("a-q").addEventListener("input", renderApps);
  $("a-list").addEventListener("click", function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-run");
    if (id) openInIde(sgCoreProgram(sgFindApp(id)), true);
  });
  renderApps();
  $("c-run").addEventListener("click", runCrypto);
  ["c-proto", "c-eve", "c-msg", "c-braid"].forEach(function (id) { $(id).addEventListener("input", function () { $("c-prog").textContent = cryptoProgram(); }); });
  $("c-prog").textContent = cryptoProgram();
  $("e-run").addEventListener("click", runEvo);
  $("e-progs").addEventListener("click", function (e) {
    var i = e.target.getAttribute && e.target.getAttribute("data-prog");
    if (i !== null && i !== undefined && UI.evoPrograms[i]) openInIde(UI.evoPrograms[i].program, true);
  });
  $("h-src").value = HIGAN_PROGRAM;
  $("h-run").addEventListener("click", runHigan);
  $("h-next").addEventListener("click", function () { $("h-seed").value = seedOf("h-seed") + 1; runHigan(); });
  $("b-all").addEventListener("click", runAll);
  $("k-go").addEventListener("click", runKernel);
  $("k-in").addEventListener("keydown", function (e) { if (e.key === "Enter") runKernel(); });
  $("k-open").addEventListener("click", function () { if (UI.lastKernel && UI.lastKernel.program) openInIde(UI.lastKernel.program, true); });
}
if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
}
