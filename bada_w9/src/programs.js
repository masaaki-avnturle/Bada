/* ============================================================================
 * programs.js — 端末 (mlterm 風) の bash から起動するプログラム。
 *
 *   bada-mostik   Bada 橋 (BadaMostik)。エンジンは bada_hashi/index.html のもの
 *   bada-gpt      BadaGPT。エンジンは bada_gpt_dojo/index.html のもの
 *   bada-claude   BadaClaude。企画を読み、前提を書き出し、作り、点検する
 *   (どちらも plan / make / paper で 企画 → アプリ + ビルド一式 + 論文。中核は kikaku.js)
 *   open / zip    作ったものを窓で見る・zip で持ち出す
 *   bada          量子プログラミング言語 Bada (bada_gui_ide/www/bada.js)
 *   vim           エディタ (端末の窓の中で開く)
 *   studio        Bada 橋工房を窓で開く     mlterm  端末をもう一枚開く
 *
 * どれも (args, ctx) → 終了コード。ctx.out で書き、ctx.readLine で読む。
 * ctx.stdin が文字列なら (パイプやリダイレクト)、対話せずにそれを読む。
 * ==========================================================================*/
function w9Programs(eng){
  var P = {}, H = eng.hashi, G = eng.gpt, B = eng.bada, K = eng.kk;
  function gold(s){ return "\u001b[33m" + s + "\u001b[0m"; }
  function dim(s){ return "\u001b[2m" + s + "\u001b[0m"; }
  function red(s){ return "\u001b[31m" + s + "\u001b[0m"; }
  function green(s){ return "\u001b[32m" + s + "\u001b[0m"; }
  /* 対話か、流し込みか。feed() は次の一行 (無ければ null) を返す。 */
  function reader(ctx, prompt){
    if (ctx.stdin != null){
      var l = ctx.stdin.split("\n"), i = 0; if (l[l.length - 1] === "") l.pop();
      return { tty: false, next: function(){ return Promise.resolve(i < l.length ? l[i++] : null); } };
    }
    var hist = [];
    return { tty: true, next: function(){ return ctx.readLine(prompt, { history: hist }).then(function(s){ if (s != null && s.trim() && hist[hist.length - 1] !== s) hist.push(s); return s; }); } };
  }

  /* ── bada-mostik ─────────────────────────────────────────── */
  var MOSTIK_HELP = [
    "Bada 橋 (BadaMostik) — 文字を介さない機械間交信",
    "",
    "使い方:",
    "  bada-mostik                 対話",
    "  bada-mostik FILE.bada       プログラムを実行",
    "  bada-mostik --demo [名前]   見本を実行 (既定 mostik)",
    "  bada-mostik --list          見本の一覧",
    "",
    "対話の中で使える命令:",
    "  :help            この説明          :list            見本の一覧",
    "  :demo 名前       見本を実行        :cat 名前        見本を表示",
    "  :run FILE        ファイルを実行    :vim FILE        vim で編集",
    "  :show            機械と橋の様子    :reset           最初からやり直す",
    "  :quit            終了",
    "",
    "Bada 橋 方言 (日本語表記も可):",
    "  machine A qubits 3 seed 11      bridge A -> B layers 6",
    "  calibrate 24 thought            train 300",
    "  secret A 101                    send A -> B via bridge   (または text)",
    "  B: head                         B: measure",
    "  fidelity 200                    task bv 400              frozen",
    ""
  ].join("\n");
  function bar(p, w){ var n = Math.round(p * w), s = ""; for (var i = 0; i < w; i++) s += i < n ? "█" : "·"; return s; }
  function spark(hist, cols){
    var ticks = "▁▂▃▄▅▆▇█", s = "";
    for (var c = 0; c < cols; c++) s += ticks.charAt(Math.max(0, Math.min(7, Math.floor(hist[Math.min(hist.length - 1, Math.floor(c * hist.length / cols))] * 7.999))));
    return s;
  }
  function mostikShow(env){
    var out = [], names = Object.keys(env.machines);
    if (!names.length) return "(まだ機械がありません。例: machine A qubits 3 seed 11)\n";
    names.forEach(function(name){
      var m = env.machines[name], p = H.cvProbs(H.machineLogical(m));
      out.push(gold("機械 " + name) + "  " + m.n + " 量子ビット  種 " + m.seed + "  U 検査和 " + m.sum0 + (H.machineFrozen(m) ? green("  凍結 ✓") : red("  変化 ✗")));
      for (var k = 0; k < p.length; k++) out.push("  " + H.bitsOf(k, m.n) + " " + H.wordOf(k, m.n) + " " + bar(p[k], 20) + " " + p[k].toFixed(3));
    });
    if (env.bridge){
      var b = env.bridge;
      out.push(gold("橋 " + env.from + " → " + env.to) + "  " + b.layers + " 層  θ " + b.theta.length + " 個  " + b.t + " 歩");
      out.push(b.history.length ? "  忠実度 " + spark(b.history, 32) + " " + b.history[b.history.length - 1].toFixed(4) : "  (未訓練)");
    }
    return out.join("\n") + "\n";
  }
  function mostikRun(src, env, ctx){
    var r = H.hashiInterpret(src, { env: env });
    ctx.out(r.out.map(function(l){ return /^エラー:/.test(l) ? red(l) : l; }).join("\n") + (r.out.length ? "\n" : ""));
    return !r.error;
  }
  var SEED = 20261203;
  P["bada-mostik"] = async function(a, ctx){
    if (!H){ ctx.err("bada-mostik: エンジンが組み込まれていません"); return 2; }
    if (a[0] === "--help" || a[0] === "-h"){ ctx.out(MOSTIK_HELP); return 0; }
    function list(){ ctx.out(Object.keys(H.SAMPLES).map(function(k){ return "  " + gold(k) + "  " + H.SAMPLES[k].split("\n")[0].replace(/^#\s*/, ""); }).join("\n") + "\n"); }
    if (a[0] === "--list"){ list(); return 0; }
    if (a[0] === "--demo"){
      var nm = a[1] || "mostik";
      if (!H.SAMPLES[nm]){ ctx.err("見本がありません: " + nm + "  (--list で一覧)"); return 2; }
      return mostikRun(H.SAMPLES[nm], H.hashiEnv(SEED), ctx) ? 0 : 1;
    }
    if (a[0] && a[0].charAt(0) === "-"){ ctx.err("未知のオプション: " + a[0] + "  (--help で説明)"); return 2; }
    if (a[0]){
      var f = ctx.path(a[0]);
      if (!ctx.fs.isFile(f)){ ctx.err("読めません: " + a[0]); return 2; }
      return mostikRun(ctx.fs.read(f), H.hashiEnv(SEED), ctx) ? 0 : 1;
    }
    var env = H.hashiEnv(SEED), rd = reader(ctx, gold("橋> ")), failed = false, m;
    if (rd.tty){ ctx.out(gold("Bada 橋 (BadaMostik)") + " — 文字を介さない機械間交信\n" + dim("一行ずつ実行します。:help で説明、:demo mostik で見本、:quit で終了。") + "\n"); }
    for (;;){
      var line = await rd.next();
      if (line == null) break;
      var s = line.trim();
      if (!s) continue;
      if (s === ":quit" || s === ":q" || s === "exit" || s === "quit") break;
      if (s === ":help" || s === "help"){ ctx.out(MOSTIK_HELP); continue; }
      if (s === ":list"){ list(); continue; }
      if (s === ":show"){ ctx.out(mostikShow(env)); continue; }
      if (s === ":reset"){ env = H.hashiEnv(SEED); ctx.out("最初からやり直します。\n"); continue; }
      if ((m = s.match(/^:(demo|cat)\s*(\S*)$/))){
        var name = m[2] || "mostik";
        if (!H.SAMPLES[name]){ ctx.out(red("見本がありません: " + name) + "\n"); failed = true; continue; }
        if (m[1] === "cat"){ ctx.out(H.SAMPLES[name] + "\n"); continue; }
        env = H.hashiEnv(SEED); if (!mostikRun(H.SAMPLES[name], env, ctx)) failed = true; continue;
      }
      if ((m = s.match(/^:run\s+(.+)$/))){
        var rf = ctx.path(m[1].trim());
        if (!ctx.fs.isFile(rf)){ ctx.out(red("読めません: " + m[1].trim()) + "\n"); failed = true; continue; }
        if (!mostikRun(ctx.fs.read(rf), env, ctx)) failed = true; continue;
      }
      if ((m = s.match(/^:vim\s+(.+)$/))){
        if (!rd.tty){ ctx.out(red(":vim は対話のときだけ使えます") + "\n"); failed = true; continue; }
        await P.vim([m[1].trim()], ctx); ctx.out(dim("実行するには  :run " + m[1].trim()) + "\n"); continue;
      }
      if (s.charAt(0) === ":"){ ctx.out(red("未知の命令: " + s + "  (:help で一覧)") + "\n"); failed = true; continue; }
      if (!mostikRun(s, env, ctx)) failed = true;
    }
    return !rd.tty && failed ? 1 : 0;
  };

  /* ── 企画 → アプリ + APK/EXE/Ubuntu のビルド一式 + 論文 (BadaGPT / BadaClaude 共通) ── */
  var KK_HELP = function(v){ return [
    "企画から製品まで (" + v.name + "):",
    "  " + v.cmd + " plan 企画文…     企画書 ~/kikaku/<英名>/plan.md を作る (vim で直せる)",
    "  " + v.cmd + " make [DIR]       plan.md から アプリ + APK・EXE・Ubuntu のビルド一式 + 論文 を作る",
    "  " + v.cmd + " make 企画文…     企画書を作って、そのまま全部作る",
    "  " + v.cmd + " paper [DIR]      論文だけ作り直す",
    "  " + v.cmd + " kaigi レポート.md [要望…]   レポート・論文を読んで会議し、それを手がかりに要望のアプリを作る (貼り付けて投稿する窓: toukou)",
    "  " + v.cmd + " make --parts     企画書に書ける部品の一覧 (画面と部品は plan.md の行を足す・直すだけで変えられる)",
    "  できたもの:  open DIR/www/index.html (アプリ)   open DIR/paper.html (論文)   zip DIR (一式を保存)",
    "  APK・EXE・AppImage・deb の実体は、一式を GitHub に置くと Actions が作る (DIR/README.md に手順)",
    ""].join("\n"); };
  function kkEnv(){ return { hashi: H, hashiSrc: eng.hashiSrc, rtSrc: eng.rtSrc, tokens: G ? G.gptTokenize : null }; }
  function kkDir(ctx, arg){
    var d = ctx.path(arg || ".");
    return ctx.fs.isDir(d) && ctx.fs.isFile(d + "/plan.md") ? d : null;
  }
  function kkPlan(v, text, ctx){
    var plan = K.kkParse(text), dir = "/home/bada/kikaku/" + plan.slug;
    if (ctx.fs.exists(dir + "/plan.md")){ ctx.err(v.cmd + ": すでに企画書があります: " + dir + "/plan.md  (作り直すなら rm -r " + dir + "、そのまま進めるなら " + v.cmd + " make " + dir + ")"); return null; }
    ctx.fs.mkdir(dir, true); ctx.fs.write(dir + "/plan.md", K.kkPlanMd(plan, v));
    ctx.out(gold(v.name + " の企画書") + "  " + dir + "/plan.md\n");
    ctx.out("  名前 " + plan.name + "   種類 " + plan.kind + (plan.fields ? "   項目 " + plan.fields.map(function(f){ return f.label + ":" + f.type; }).join(", ") : "") + "\n");
    kkShape(plan, ctx, "  ");
    plan.notes.read.forEach(function(s){ ctx.out(dim("  読み取った: " + s) + "\n"); });
    plan.notes.assumed.forEach(function(s){ ctx.out(dim("  置いた前提: " + s) + "\n"); });
    kkUnbuilt(plan.unbuilt, ctx, "  ");
    return dir;
  }
  function kkShape(plan, ctx, ind){ (plan.screens || []).forEach(function(sc){ ctx.out(ind + "画面「" + sc.title + "」 " + sc.parts.map(function(x){ return K.KM_PARTS[x.type][0] + (x.arg ? " (" + (x.arg.length > 40 ? x.arg.slice(0, 40) + "…" : x.arg) + ")" : ""); }).join(" ／ ") + "\n"); }); }
  function kkUnbuilt(un, ctx, ind){ if (un && un.length){ ctx.out(ind + "\x1b[33m作れなかった要望\x1b[0m (アプリには入っていません):\n"); un.forEach(function(u){ ctx.out(ind + "  ✗ " + u + "\n"); }); } }
  function kkPartsHelp(ctx){
    ctx.out(gold("企画書に書ける部品") + "  — plan.md の「## 画面: 題」の下に「- 部品: 引数」を並べる\n");
    Object.keys(K.KM_PARTS).forEach(function(k){ var d = K.KM_PARTS[k]; ctx.out("  - " + d[0] + (d[2] ? ": " + d[2] : "") + "\n" + dim("        " + d[1]) + "\n"); });
    ctx.out("  - サイコロ: 6\n" + dim("        1 から 6 の中から一つ出す") + "\n");
    ctx.out("式に使えるもの:  + - * / % ^ ( )  < > <= >= == !=  && ||  if(条件, 真, 偽)  round floor ceil abs sqrt min max\n");
    ctx.out(dim("作れないもの: 通信 (サーバ・同期・共有)、ログイン、カメラ、位置情報、通知、決済、AI による認識・生成、ゲーム・動画・音声。要望にあれば「作れなかった要望」として知らせます。") + "\n");
    return 0;
  }
  function kkWrite(ctx, dir, files, only){
    var n = 0;
    Object.keys(files).forEach(function(rel){
      if (only && !only.test(rel)) return;
      ctx.fs.mkdir(ctx.fs.parent(dir + "/" + rel), true); ctx.fs.write(dir + "/" + rel, files[rel]); n++;
    });
    return n;
  }
  function kkBuild(v, dir, ctx, paperOnly){
    var plan = K.kkReadPlan(ctx.fs.read(dir + "/plan.md")), r = K.kkMake(plan, v, kkEnv()), short = dir.replace(/^\/home\/bada/, "~");
    r.steps.forEach(function(st){ ctx.out(dim(st[0] + "  " + String(st[1]).replace(/\n/g, "\n    ")) + "\n"); });
    var n = kkWrite(ctx, dir, r.files, paperOnly ? /^paper\./ : null);
    ctx.out(gold(plan.name) + " — " + n + " ファイルを " + short + " に書きました\n");
    if (!paperOnly) ctx.out("  アプリ        open " + short + "/www/index.html\n  ビルド一式    cordova/config.xml (APK)  electron/ (EXE・AppImage・deb)  .github/workflows/build.yml\n");
    ctx.out("  論文          open " + short + "/paper.html     (paper.md / paper.tex もあります)\n");
    if (!paperOnly) ctx.out("  一式を保存    zip " + short + "\n" + dim("  APK・EXE・Ubuntu アプリの実体は、この一式を GitHub に置くと Actions が作ります (" + short + "/README.md)。") + "\n");
    if (!paperOnly) kkUnbuilt(r.unbuilt, ctx, "  ");
    if (!paperOnly && plan.kind === "compose") ctx.out(dim("  画面や部品を変えるには:  vim " + short + "/plan.md  →  " + v.cmd + " make " + short + "   (部品の一覧は " + v.cmd + " make --parts)") + "\n");
    if (!plan.author) ctx.out(dim("  論文の著者が空欄です。plan.md の 作者: に書いて " + v.cmd + " paper " + short + " で作り直せます。") + "\n");
    return r.facts.passed === r.facts.checks.length ? 0 : 1;
  }
  /* 会議: 投稿されたレポート・論文を読み、要望と突き合わせて企画を立て、そのまま全部作る */
  function kkKaigi(v, rest, ctx){
    var reps = [], i = 0;
    for (; i < rest.length && ctx.fs.isFile(ctx.path(rest[i])); i++){
      if (/\.(pdf|docx?|xlsx?|pptx?|odt|zip|png|jpe?g)$/i.test(rest[i])){ ctx.err(v.cmd + " kaigi: " + rest[i] + " は読めません。文章のファイル (.md .txt .tex .html) にして投稿してください (PDF や Word は、中の文章を貼り付ける)"); return 2; }
      reps.push({ name: ctx.fs.base(ctx.path(rest[i])), text: ctx.fs.read(ctx.path(rest[i])) });
    }
    if (!reps.length){ ctx.err("使い方: " + v.cmd + " kaigi レポート.md [レポート2.md …] [要望…]\n  レポート・論文を読んで会議し、それを手がかりに要望のアプリを作る。要望を書かなければ、資料にあるものから組む。\n  レポートを貼り付けて投稿する窓:  toukou"); return 2; }
    if (reps.some(function(r){ return !r.text.trim(); })){ ctx.err(v.cmd + " kaigi: 資料が空です"); return 1; }
    var req = rest.slice(i).join(" "), r = K.kkKaigi(reps, req, v, kkEnv()), plan = r.plan, dir = "/home/bada/kikaku/" + plan.slug, short = dir.replace(/^\/home\/bada/, "~");
    if (ctx.fs.exists(dir + "/plan.md")){ ctx.err(v.cmd + ": すでに企画書があります: " + dir + "/plan.md  (作り直すなら rm -r " + dir + ")"); return 1; }
    ctx.out(gold(v.name + " の会議") + "  — 資料 " + plan.report + "\n");
    r.talk.forEach(function(t){ ctx.out("  \x1b[36m" + t[0] + "\x1b[0m  " + t[1] + "\n"); });
    r.decisions.forEach(function(d){ ctx.out(dim("    " + (d.state === "採用" ? "✓" : d.state === "見送り" ? "−" : "・") + " " + d.part + " [" + d.state + "] " + d.why) + "\n"); });
    ctx.fs.mkdir(dir + "/shiryo", true); ctx.fs.write(dir + "/plan.md", K.kkPlanMd(plan, v)); ctx.fs.write(dir + "/kaigi.md", r.minutes);
    reps.forEach(function(x, n){ ctx.fs.write(dir + "/shiryo/" + (n + 1) + "-" + x.name.replace(/[^\w.\-]/g, "_"), x.text); });
    ctx.out("  会議録 " + short + "/kaigi.md   企画書 " + short + "/plan.md   資料の写し " + short + "/shiryo/\n");
    kkUnbuilt(plan.unbuilt, ctx, "  ");
    return kkBuild(v, dir, ctx, false);
  }
  /* 企画の命令なら終了コードを返す。そうでなければ null。 */
  function kikaku(v, a, ctx){
    if (a[0] === "kaigi" || a[0] === "会議") return K ? kkKaigi(v, a.slice(1), ctx) : 2;
    if (a[0] !== "plan" && a[0] !== "make" && a[0] !== "paper") return null;
    if (!K){ ctx.err(v.cmd + ": 企画の機能が組み込まれていません"); return 2; }
    var rest = a.slice(1), dir;
    if (a[0] === "make" && rest[0] === "--parts") return kkPartsHelp(ctx);
    if (a[0] === "plan"){
      if (!rest.length){ ctx.err("使い方: " + v.cmd + " plan 企画文…"); return 2; }
      dir = kkPlan(v, rest.join(" "), ctx); if (!dir) return 1;
      var sh = dir.replace(/^\/home\/bada/, "~");
      ctx.out("次は:  vim " + sh + "/plan.md  (直す)   →   " + v.cmd + " make " + sh + "\n"); return 0;
    }
    dir = rest.length <= 1 ? kkDir(ctx, rest[0]) : null;
    if (!dir && a[0] === "make" && rest.length && !(rest.length === 1 && ctx.fs.isDir(ctx.path(rest[0])))){ dir = kkPlan(v, rest.join(" "), ctx); if (!dir) return 1; }
    if (!dir){ ctx.err(v.cmd + " " + a[0] + ": plan.md のあるディレクトリを指定してください (先に " + v.cmd + " plan 企画文…)"); return 2; }
    return kkBuild(v, dir, ctx, a[0] === "paper");
  }

  /* ── bada-claude ─────────────────────────────────────────── */
  P["bada-claude"] = async function(a, ctx){
    if (!K){ ctx.err("bada-claude: 企画の機能が組み込まれていません"); return 2; }
    var v = K.KK_VOICES.claude;
    var intro = "BadaClaude — 企画を読み、前提と不明点を書き出し、作り、自分で点検してから渡す\n" + dim("Bada w9 の中で動く決まった手順のプログラムです。Anthropic の Claude そのものではなく、通信もしません。") + "\n\n";
    if (a[0] === "--help" || a[0] === "-h" || a[0] === "help"){ ctx.out(intro + KK_HELP(v) + "例:  bada-claude make 読書記録を付けるアプリ。項目: 題名, 著者, 評価:number, 読了:bool\n"); return 0; }
    var r = kikaku(v, a, ctx); if (r != null) return r;
    function read(text){
      var plan = K.kkParse(text);
      ctx.out(dim("① 読む  ") + "「" + plan.name + "」— " + (plan.kind === "bridge" ? "二台の機械の間に橋を架ける実験のアプリ" : plan.kind === "compose" ? "画面 " + plan.screens.length + " 枚を組み立てるアプリ" : "記録を付けるアプリ (" + plan.fields.map(function(f){ return f.label; }).join("・") + ")") + "\n");
      kkShape(plan, ctx, "   "); kkUnbuilt(plan.unbuilt, ctx, "   ");
      plan.notes.read.forEach(function(s){ ctx.out(dim("   読み取った: " + s) + "\n"); });
      ctx.out(dim("② 前提と不明点") + "\n"); plan.notes.assumed.forEach(function(s){ ctx.out(dim("   " + s) + "\n"); });
      ctx.out("この読みでよければ:  bada-claude make " + text + "\n直してから作るなら:  bada-claude plan " + text + "\n");
    }
    if (a.length){ read(a.join(" ")); return 0; }
    var rd = reader(ctx, gold("claude> "));
    if (rd.tty) ctx.out(gold("BadaClaude") + " — 企画を書いてください。読みを返します。\n" + dim("plan 企画文 / make 企画文 / paper DIR も使えます。:help で説明、:quit で終了。") + "\n");
    for (;;){
      var line = await rd.next(); if (line == null) break;
      var s = line.trim(); if (!s) continue;
      if (s === ":quit" || s === ":q" || s === "exit" || s === "quit") break;
      if (s === ":help" || s === "help"){ ctx.out(intro + KK_HELP(v)); continue; }
      try { var w = s.split(/\s+/), k = kikaku(v, w, ctx); if (k == null) read(s); } catch (e){ ctx.out(red(e.message || String(e)) + "\n"); }
    }
    return 0;
  };

  /* ── bada-gpt ────────────────────────────────────────────── */
  function gptAnswer(text, ctx, quiet){
    var r = G.badaGPTReply(text);
    if (!quiet) r.stages.forEach(function(st){ ctx.out(dim(st.name + "  " + String(st.detail).replace(/\n/g, "\n    ")) + "\n"); });
    ctx.out(r.reply + "\n");
  }
  P["bada-gpt"] = async function(a, ctx){
    if (!G){ ctx.err("bada-gpt: エンジンが組み込まれていません"); return 2; }
    var quiet = false;
    if (a[0] === "--help" || a[0] === "-h"){
      ctx.out("BadaGPT — 応答するたびに自分の手順 (トークン化 → 意図 → 計画 → 生成 → 検証 → 応答) を開示する\n\n使い方:\n  bada-gpt              対話 (:quit で終了、:quiet で手順の表示を切り替え)\n  bada-gpt 質問…        一問だけ答える\n  bada-gpt -q 質問…     手順を表示しない\n  echo 質問 | bada-gpt  流し込み\n\n例:  bada-gpt ベル状態を作って\n\n" + (K ? KK_HELP(K.KK_VOICES.gpt) + "例:  bada-gpt make 家計簿アプリ。項目: 日付:date, 品目, 金額:number\n" : ""));
      return 0;
    }
    var kr = K ? kikaku(K.KK_VOICES.gpt, a, ctx) : null; if (kr != null) return kr;
    if (a[0] === "-q"){ quiet = true; a = a.slice(1); }
    if (a.length){ gptAnswer(a.join(" "), ctx, quiet); return 0; }
    var rd = reader(ctx, gold("gpt> "));
    if (rd.tty) ctx.out(gold("BadaGPT") + " — 技の内部を開示しながら応答します\n" + dim("例: ベル状態を作って / ToDo アプリを作って。:quit で終了、:quiet で手順の表示を切り替え。") + "\n");
    for (;;){
      var line = await rd.next();
      if (line == null) break;
      var s = line.trim();
      if (!s) continue;
      if (s === ":quit" || s === ":q" || s === "exit" || s === "quit") break;
      if (s === ":quiet"){ quiet = !quiet; ctx.out(quiet ? "手順を表示しません。\n" : "手順を表示します。\n"); continue; }
      try { var kk = K ? kikaku(K.KK_VOICES.gpt, s.split(/\s+/), ctx) : null; if (kk != null) continue; } catch (e){ ctx.out(red(e.message || String(e)) + "\n"); continue; }
      gptAnswer(s, ctx, quiet);
    }
    return 0;
  };

  /* ── bada (量子プログラミング言語) ───────────────────────── */
  P.bada = async function(a, ctx){
    if (!B){ ctx.err("bada: 言語コアが組み込まれていません"); return 2; }
    function run(src){
      var r = B.run(src);
      if (r.output) ctx.out(r.output + "\n");
      (r.parseErrors || []).forEach(function(e){ ctx.out(red(String(e)) + "\n"); });
      return r.ok ? 0 : 1;
    }
    if (a[0] === "--help" || a[0] === "-h"){ ctx.out("量子プログラミング言語 Bada\n\n使い方:\n  bada              対話 (:quit で終了)\n  bada FILE.bada    プログラムを実行\n  bada -e 'コード'  一行を実行\n\n例:  bada -e 'print(entropy(unknown_prior(4)))'\n"); return 0; }
    if (a[0] === "-e"){ if (a[1] == null){ ctx.err("bada: -e にはコードが必要です"); return 2; } return run(a[1]); }
    if (a[0]){ var f = ctx.path(a[0]); if (!ctx.fs.isFile(f)){ ctx.err("bada: 読めません: " + a[0]); return 2; } return run(ctx.fs.read(f)); }
    if (ctx.stdin != null) return run(ctx.stdin);
    var ses = B.createSession({}), rd = reader(ctx, gold("bada> "));
    ctx.out(gold("Bada") + " — 量子プログラミング言語\n" + dim("例: a := softmax([2.0, 1.0, 0.0])   print(entropy(a))   :quit で終了。") + "\n");
    for (;;){
      var line = await rd.next();
      if (line == null) break;
      var s = line.trim();
      if (!s) continue;
      if (s === ":quit" || s === ":q" || s === "exit" || s === "quit") break;
      var r = ses.eval(s);
      if (r.output) ctx.out(r.output + "\n");
      if (r.value != null && !r.output) ctx.out(r.value + "\n");
      (r.errors || []).forEach(function(e){ ctx.out(red(String(e)) + "\n"); });
    }
    return 0;
  };

  /* ── vim / mlterm / studio / w9wm ─────────────────────────── */
  P.vim = P.vi = async function(a, ctx){
    if (!ctx.tty || !ctx.io.edit){ ctx.err("vim: 端末の中で使ってください"); return 1; }
    if (!a.length){ ctx.err("使い方: vim ファイル"); return 2; }
    var p = ctx.path(a[0]);
    if (ctx.fs.isDir(p)){ ctx.err("vim: " + a[0] + ": ディレクトリです"); return 1; }
    if (!ctx.fs.isDir(ctx.fs.parent(p))){ ctx.err("vim: " + a[0] + ": そのディレクトリがありません"); return 1; }
    await ctx.io.edit(a[0], ctx.fs.isFile(p) ? ctx.fs.read(p) : "", function(text){ ctx.fs.write(p, text); });
    return 0;
  };
  P.mlterm = P.xterm = function(a, ctx){
    var cmd = null;
    if (a[0] === "-e"){ if (a.length < 2){ ctx.err("mlterm: -e にはコマンドが必要です"); return 2; } cmd = a.slice(1).join(" "); }
    else if (a.length){ ctx.err("使い方: mlterm [-e コマンド…]"); return 2; }
    if (!ctx.io.open){ ctx.err("mlterm: ここでは窓を開けません"); return 1; }
    ctx.io.open("mlterm", cmd); return 0;
  };
  P.toukou = P.post = function(a, ctx){
    if (!ctx.io.open){ ctx.err("toukou: ここでは窓を開けません"); return 1; }
    ctx.io.open("post"); ctx.out("投稿の窓を開きました。レポート・論文を貼り付けて (またはファイルを選んで)、要望を書き、「会議して作る」を押します。\n"); return 0;
  };
  P.studio = P["zone-studio"] = function(a, ctx){
    if (!ctx.io.open){ ctx.err("studio: ここでは窓を開けません"); return 1; }
    ctx.io.open("studio"); ctx.out("Bada 橋工房を窓で開きました。\n"); return 0;
  };
  /* ── open / zip: 作ったものを見る・持ち出す ── */
  P.open = P["xdg-open"] = function(a, ctx){
    if (!a.length){ ctx.err("使い方: open ファイル   (.html は窓で動かし、ほかは文章として見せる)"); return 2; }
    var f = ctx.path(a[0]);
    if (ctx.fs.isDir(f) && ctx.fs.isFile(f + "/www/index.html")) f += "/www/index.html";
    if (!ctx.fs.isFile(f)){ ctx.err("open: " + a[0] + ": そのようなファイルはありません"); return 1; }
    if (!ctx.io.open){ ctx.err("open: ここでは窓を開けません"); return 1; }
    var text = ctx.fs.read(f), html = /\.html?$/i.test(f) ? text : "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>" + ctx.fs.base(f) + "</title><pre style=\"font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:14px\">" + text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</pre>";
    ctx.io.open("view", { title: ctx.fs.base(f), html: html }); return 0;
  };
  P.zip = function(a, ctx){
    if (!K){ ctx.err("zip: 組み込まれていません"); return 2; }
    if (a.length !== 1){ ctx.err("使い方: zip ディレクトリ   (中身を一つの zip にして保存する)"); return 2; }
    var d = ctx.path(a[0]); if (!ctx.fs.isDir(d)){ ctx.err("zip: " + a[0] + ": ディレクトリではありません"); return 1; }
    var files = {}, n = 0;
    (function walk(p, rel){ ctx.fs.list(p).forEach(function(name){ var q = p + "/" + name; if (ctx.fs.isDir(q)) walk(q, rel + name + "/"); else { files[rel + name] = ctx.fs.read(q); n++; } }); })(d, "");
    if (!n){ ctx.err("zip: " + a[0] + ": 空です"); return 1; }
    var bytes = K.kkZip(files), name = (ctx.fs.base(d) || "files") + ".zip";
    if (!ctx.io.download || !ctx.io.download(name, bytes, "application/zip")){ ctx.err("zip: この環境ではファイルを保存できません"); return 1; }
    ctx.out(name + " (" + n + " ファイル、" + bytes.length + " バイト) を保存に回しました。\n" + dim("ブラウザや PC 版では「ダウンロード」に入ります。Android の APK 版では保存されないことがあります (その場合は HTML 版をブラウザで開いて使ってください)。") + "\n");
    return 0;
  };
  P.w9wm = function(a, ctx){
    ctx.out("w9wm 方式のウィンドウマネージャ (この画面そのもの)。\n  背景を長押し / 右クリック / 右下の ≡ でメニュー:\n    New      画面をなぞって大きさを決めると mlterm が開く (タップなら既定の大きさ)\n    Reshape  窓を選び、なぞって大きさを決め直す\n    Move     窓をつかんで動かす\n    Delete   選んだ窓を閉じる\n    Hide     選んだ窓を隠す (隠した窓はメニューに並び、選ぶと戻る)\n  画面 一〜四  仮想画面を切り替える\n");
    return 0;
  };
  return P;
}
if (typeof module !== "undefined") module.exports = { w9Programs: w9Programs };
