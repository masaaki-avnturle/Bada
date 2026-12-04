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
    "  " + v.cmd + " kaigi [資料…] [要望…]   参考文献の棚 (bunken) の資料を読んで会議し、それを手がかりに要望のアプリを作る (投稿の窓: toukou)",
    "  " + v.cmd + " aikaigi 要望…      外部の AI が プランナー・企画・予見・エンジニア の役で会議し、エンジニアがアプリを書き、動かして検査し、誤りを直す (要 apikey。送信 6〜8 回)",
    "  " + v.cmd + " ai 要望…           外部の AI (Claude API) に、要望と棚の参考文献を送って、アプリを自由に書いてもらう (要 apikey。送信と利用料あり)",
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
    var plan = K.kkReadPlan(ctx.fs.read(dir + "/plan.md")), short = dir.replace(/^\/home\/bada/, "~"), r;
    if (plan.kind === "ai"){ /* 外部の AI が書いたアプリ: 本体はそのまま、ビルド一式と論文だけを作り直す */
      if (!ctx.fs.isFile(dir + "/www/index.html")){ ctx.err(v.cmd + ": " + short + "/www/index.html がありません (AI が書いた本体)。" + v.cmd + " ai 要望 でやり直してください"); return 1; }
      r = K.kkAiMake(plan, K.kkAiSeal(ctx.fs.read(dir + "/www/index.html")), v);
    } else {
      /* 資料の部品のために、企画の shiryo/ にある参考文献の写しを読む (番号の順) */
      if (ctx.fs.isDir(dir + "/shiryo")) plan.docs = ctx.fs.list(dir + "/shiryo").filter(function(f){ return /^\d+-/.test(f) && ctx.fs.isFile(dir + "/shiryo/" + f); }).sort(function(a, b){ return parseInt(a, 10) - parseInt(b, 10); }).map(function(f, i){ return { title: ((plan.refs || [])[i] || f.replace(/^\d+-/, "")).split(" — ")[0].replace(/ \([^()]*\)$/, ""), text: ctx.fs.read(dir + "/shiryo/" + f) }; });
      r = K.kkMake(plan, v, kkEnv());
    }
    r.steps.forEach(function(st){ ctx.out(dim(st[0] + "  " + String(st[1]).replace(/\n/g, "\n    ")) + "\n"); });
    var n = kkWrite(ctx, dir, r.files, paperOnly ? /^paper\./ : null);
    ctx.out(gold(plan.name) + " — " + n + " ファイルを " + short + " に書きました\n");
    if (!paperOnly) ctx.out("  アプリ        open " + short + "/www/index.html\n  ビルド一式    cordova/config.xml (APK)  electron/ (EXE・AppImage・deb)  .github/workflows/build.yml\n");
    ctx.out("  論文          open " + short + "/paper.html     (paper.md / paper.tex もあります)\n");
    if (!paperOnly) ctx.out("  一式を保存    zip " + short + "\n" + dim("  APK・EXE・Ubuntu アプリの実体は、この一式を GitHub に置くと Actions が作ります (" + short + "/README.md)。") + "\n");
    if (!paperOnly) kkUnbuilt(r.unbuilt, ctx, "  ");
    if (!paperOnly && plan.kind === "ai") ctx.out("\x1b[33m  外部の AI が書いたアプリです。動作が要望どおりかは確かめていません。開いて試してください。\x1b[0m\n");
    if (!paperOnly && plan.kind === "compose") ctx.out(dim("  画面や部品を変えるには:  vim " + short + "/plan.md  →  " + v.cmd + " make " + short + "   (部品の一覧は " + v.cmd + " make --parts)") + "\n");
    if (!plan.author) ctx.out(dim("  論文の著者が空欄です。plan.md の 作者: に書いて " + v.cmd + " paper " + short + " で作り直せます。") + "\n");
    return r.facts.passed === r.facts.checks.length ? 0 : 1;
  }
  /* 会議: 保存された参考文献 (レポート・論文・PDF・ソースコード) を読み、要望と突き合わせて企画を立て、そのまま全部作る。
   * 資料は参考文献の棚 (~/bunken) に保存され、要望の欄には入らない。 */
  function kkKaigi(v, rest, ctx){
    var lib = w9Bunken(ctx.fs), i = 0, added = [];
    for (; i < rest.length && ctx.fs.isFile(ctx.path(rest[i])); i++){
      var nm = ctx.fs.base(ctx.path(rest[i])), tx = ctx.fs.read(ctx.path(rest[i]));
      if (/\.pdf$/i.test(nm)){ ctx.err(v.cmd + " kaigi: PDF は投稿の窓で選んでください (toukou)。窓が PDF から文字を取り出して、参考文献の棚に保存します"); return 2; }
      if (/\.(docx?|xlsx?|pptx?|odt|zip|png|jpe?g)$/i.test(nm)){ ctx.err(v.cmd + " kaigi: " + rest[i] + " は読めません。PDF・文章 (.md .txt .tex .html)・ソースコードを投稿してください"); return 2; }
      if (!tx.trim()){ ctx.err(v.cmd + " kaigi: " + rest[i] + " は空です"); return 1; }
      added.push(lib.add({ name: nm, text: tx }));
    }
    var metas = added.length ? added : lib.list().filter(function(x){ return x.use; });
    if (!metas.length){ ctx.err("使い方: " + v.cmd + " kaigi [資料のファイル…] [要望…]\n  参考文献の棚 (bunken) に保存した資料を読んで会議し、それを手がかりに要望のアプリを作る。\n  資料は 投稿の窓 (toukou) か bunken add ファイル で保存する。PDF は投稿の窓で。要望を書かなければ、資料にあるものから組む。"); return 2; }
    var reps = metas.map(function(x){ return { name: x.name, text: lib.read(x), kind: x.kind, title: x.title, pages: x.pages, note: x.note, date: x.date }; });
    var req = rest.slice(i).join(" "), r = K.kkKaigi(reps, req, v, kkEnv()), plan = r.plan, dir = "/home/bada/kikaku/" + plan.slug, short = dir.replace(/^\/home\/bada/, "~");
    if (ctx.fs.exists(dir + "/plan.md")){ ctx.err(v.cmd + ": すでに企画書があります: " + dir + "/plan.md  (作り直すなら rm -r " + dir + ")"); return 1; }
    ctx.out(gold(v.name + " の会議") + "  — 参考文献 " + metas.length + " 件" + (added.length ? " (棚に保存しました)" : " (棚から)") + "\n");
    plan.refs.forEach(function(x, n){ ctx.out(dim("    [" + (n + 1) + "] " + x) + "\n"); });
    r.talk.forEach(function(t){ ctx.out("  \x1b[36m" + t[0] + "\x1b[0m  " + t[1] + "\n"); });
    r.decisions.forEach(function(d){ ctx.out(dim("    " + (d.state === "採用" ? "✓" : d.state === "見送り" ? "−" : "・") + " " + d.part + " [" + d.state + "] " + d.why) + "\n"); });
    ctx.fs.mkdir(dir + "/shiryo", true); ctx.fs.write(dir + "/plan.md", K.kkPlanMd(plan, v)); ctx.fs.write(dir + "/kaigi.md", r.minutes);
    metas.forEach(function(x, n){ ctx.fs.write(dir + "/shiryo/" + (n + 1) + "-" + x.file.replace(/^\d+-/, ""), lib.read(x)); });
    ctx.out("  会議録 " + short + "/kaigi.md   企画書 " + short + "/plan.md   参考文献の写し " + short + "/shiryo/\n");
    kkUnbuilt(plan.unbuilt, ctx, "  ");
    return kkBuild(v, dir, ctx, false);
  }
  /* ai: 外部の AI (Claude API) に、要望と参考文献を送って、アプリを書いてもらう。
   * ここだけは端末の外へ送る。利用者が自分の API キーを入れて、この命令を実行したときに限る。 */
  async function kkAi(v, rest, ctx, meet){
    var A = eng.ai, sub = meet ? "aikaigi" : "ai"; if (!A){ ctx.err(v.cmd + " " + sub + ": この環境には組み込まれていません"); return 2; }
    var key = A.key.get(), req = rest.join(" ").trim(), lib = w9Bunken(ctx.fs), metas = lib.list().filter(function(x){ return x.use; });
    if (!key){ ctx.err(v.cmd + " ai: API キーがありません。自分の Anthropic API キーを  apikey set sk-ant-…  で入れるか、投稿の窓 (toukou) の欄に入れてください。\n  キーを入れて ai を実行すると、要望と参考文献の文字が api.anthropic.com に送られ、利用料がかかります。入れなければ、何も送りません (kaigi / make は端末の中だけで作ります)。"); return 2; }
    if (!req && !metas.length){ ctx.err("使い方: " + v.cmd + " " + sub + " 要望…\n" + (meet ? "  外部の AI (Claude) が プランナー・企画・予見・エンジニア の役で順に会議し、全員の案からエンジニアがアプリを書き、動かして検査し、誤りを直す (送信 6〜8 回)。\n" : "") + "  要望と、参考文献の棚 (bunken) の印の付いた資料を、外部の AI (Claude) に送って、アプリを書いてもらう。"); return 2; }
    var refs = metas.map(function(x){ return { name: x.name, kind: x.kind, title: x.title, text: lib.read(x) }; }), model = A.model.get(), said = [], calls = [], tin = 0, tout = 0;
    ctx.out(gold(v.name + " → 外部の AI" + (meet ? " の会議" : "")) + "  送信先 api.anthropic.com   モデル " + model + "\n");
    if (meet){
      ctx.out("  出席: " + A.ROLES.map(function(x){ return x.name; }).join("・") + " (どれも外部の AI が演じる役。予見は推測で、予知ではありません)。\n  送信は 6 〜 8 回です (四人の発言・アプリの生成・検査、誤りがあれば直しを 2 回まで)。そのぶんの利用料がかかります。\n");
      for (var ri = 0; ri < A.ROLES.length; ri++){
        var mp = A.meetPrompt(ri, req, refs, said), mr;
        try { mr = await A.call({ key: key, model: model, system: mp.system, user: mp.user, maxTokens: mp.maxTokens, fetch: eng.fetch }); }
        catch (e){ ctx.err(v.cmd + " aikaigi: " + mp.name + "の発言で止まりました — " + (e && e.message ? e.message : e)); return 1; }
        if (mr.stop === "refusal" || !mr.text.trim()){ ctx.err(v.cmd + " aikaigi: " + mp.name + "が発言しませんでした" + (mr.stop === "refusal" ? " (AI がこの要望を断りました)" : "") + "。会議をやめます。"); return 1; }
        said.push({ name: mp.name, text: mr.text.trim() + (mr.stop === "max_tokens" ? "\n(発言が長さの上限で切れた)" : "") }); calls.push({ name: mp.name, input: mr.usage.input, output: mr.usage.output, chars: mp.chars }); tin += mr.usage.input; tout += mr.usage.output;
        ctx.out("  \x1b[36m" + mp.name + "\x1b[0m\n" + mr.text.trim().split("\n").map(function(l){ return "    " + l; }).join("\n") + "\n");
      }
      ctx.out("  \x1b[36mエンジニア\x1b[0m  全員の案をもとに、アプリを書きます。\n");
    }
    var pr = A.prompt(req, refs, said);
    ctx.out("  送るもの: 要望 " + req.length + " 文字" + (metas.length ? "、参考文献 " + metas.length + " 件 (" + metas.map(function(x){ return x.title; }).join("、") + ")" : "、参考文献なし") + " — 合わせて " + pr.chars + " 文字" + (pr.cut ? " (長いので " + pr.cut + " 件を途中で切った)" : "") + "\n");
    ctx.out(dim("  API キーは送信の認証にだけ使い、ファイルには書きません。利用料は、キーの持ち主にかかります。書き上がるまで数十秒〜数分かかります。") + "\n");
    var r, last = 0;
    try { r = await A.call({ key: key, model: model, system: pr.system, user: pr.user, fetch: eng.fetch, onText: function(n){ if (n - last >= 4000){ last = n; ctx.out(dim("  … " + n + " 文字") + "\n"); } } }); }
    catch (e){ ctx.err(v.cmd + " " + sub + ": " + (e && e.message ? e.message : e)); return 1; }
    calls.push({ name: meet ? "エンジニア (生成)" : "生成", input: r.usage.input, output: r.usage.output, chars: pr.chars }); tin += r.usage.input; tout += r.usage.output; r.usage = { input: tin, output: tout };
    var got = A.parse(r.text);
    if (r.stop === "refusal"){ ctx.err(v.cmd + " ai: AI がこの要望を断りました。" + (r.text ? "\n  " + r.text.slice(0, 300) : "")); return 1; }
    if (!got.html){ ctx.err(v.cmd + " ai: 返事の中にアプリ (HTML) がありませんでした。返事の先頭:\n  " + r.text.slice(0, 300).replace(/\n/g, "\n  ")); return 1; }
    /* 会議のあと: 実際に読み込んで誤りを拾い、検査の役に読ませ、見つかった所をエンジニアに直させる (2 回まで) */
    var fixlog = [], remain = [];
    if (meet){
      for (var round = 0; round <= 2; round++){
        var sealed0 = K.kkAiSeal(got.html), fx0 = K.kkAiFacts(sealed0), probs = fx0.checks.filter(function(c){ return !c.ok; }).map(function(c){ return "形の検査: " + c.name + (c.detail ? " — " + c.detail : ""); }), ran = null, rv = null, how = [];
        if (r.stop === "max_tokens") probs.push("返事が長さの上限で切れ、HTML が途中で終わっている。同じ機能を、より短く書き直す");
        if (eng.tryRun){ try { ran = await eng.tryRun(sealed0); } catch (e){ ran = null; } }
        if (ran){ ran.errors.forEach(function(x){ probs.push("動かしたときの誤り: " + x); }); if (ran.timeout) probs.push("読み込みが 5 秒たっても終わらない"); else if (ran.empty) probs.push("読み込んでも、画面に何も出ない"); how.push("読み込んで動かした (誤り " + ran.errors.length + " 件)"); }
        else how.push("この環境では動かして確かめられない (形の検査だけ)");
        if (round === 0){
          var vp = A.reviewPrompt(req, said, got.html), vr = null;
          try { vr = await A.call({ key: key, model: model, system: vp.system, user: vp.user, maxTokens: vp.maxTokens, fetch: eng.fetch }); } catch (e){ how.push("検査の役は答えなかった (" + (e && e.message ? e.message : e) + ")"); }
          if (vr){ calls.push({ name: "検査", input: vr.usage.input, output: vr.usage.output, chars: vp.chars }); tin += vr.usage.input; tout += vr.usage.output; rv = A.parseReview(vr.text); rv.items.forEach(function(x){ probs.push("検査の指摘: " + x); }); how.push(rv.known ? "検査の役が読んだ (" + (rv.ok ? "合格" : "直す " + rv.items.length + " 件") + ")" : "検査の役の返事から判定を読み取れなかった"); }
        }
        fixlog.push({ round: round, how: how, probs: probs.slice(), unknown: rv ? rv.unknown : "" }); remain = probs;
        ctx.out("  \x1b[36m検査\x1b[0m  " + (round ? "直し " + round + " 回目のあと: " : "") + how.join("、") + (probs.length ? "\n" + probs.map(function(x){ return dim("    ✗ " + x); }).join("\n") : " — 見つかった誤りはありません") + "\n");
        if (!probs.length || round === 2) break;
        ctx.out("  \x1b[36mエンジニア\x1b[0m  見つかった " + probs.length + " 件を直します (" + (round + 1) + " 回目)。\n");
        var rp = A.repairPrompt(pr, got.html, probs), r2 = null;
        try { r2 = await A.call({ key: key, model: model, system: rp.system, user: rp.user, fetch: eng.fetch }); } catch (e){ fixlog.push({ round: round + 1, how: ["直しの送信で止まった (" + (e && e.message ? e.message : e) + ")。直す前のアプリを残す"], probs: probs.slice(), unknown: "" }); ctx.out(dim("    直しの送信で止まりました。直す前のアプリを残します。") + "\n"); break; }
        calls.push({ name: "エンジニア (直し " + (round + 1) + ")", input: r2.usage.input, output: r2.usage.output, chars: rp.chars }); tin += r2.usage.input; tout += r2.usage.output;
        var g2 = A.parse(r2.text);
        if (r2.stop === "refusal" || !g2.html){ fixlog.push({ round: round + 1, how: ["直しの返事にアプリが無かった。直す前のアプリを残す"], probs: probs.slice(), unknown: "" }); ctx.out(dim("    直しの返事にアプリがありませんでした。直す前のアプリを残します。") + "\n"); break; }
        got = { name: got.name || g2.name, slug: got.slug || g2.slug, notes: g2.notes.length ? g2.notes : got.notes, html: g2.html }; r.stop = r2.stop;
      }
      if (remain.length) got.notes = got.notes.concat(remain.map(function(x){ return "直しきれずに残った所 (Bada w9 の検査から): " + x; }));
      r.usage = { input: tin, output: tout };
    }
    var name = got.name || (req ? req.replace(/[。、\s].*$/, "").slice(0, 30) : metas[0].title) || "アプリ", slug = got.slug || K.kkSlug(name), dir = "/home/bada/kikaku/" + slug, n = 2;
    while (ctx.fs.exists(dir + "/plan.md")){ dir = "/home/bada/kikaku/" + slug + "-" + n; n++; } if (n > 2) slug = slug + "-" + (n - 1);
    var today = new Date().toISOString().slice(0, 10), plan = { name: name, kind: "ai", purpose: req.replace(/\s+/g, " ").slice(0, 200), source: req, users: "", author: "", version: "1.0.0", slug: slug, homepage: "", unbuilt: [],
      refs: metas.map(function(x){ return x.title + (x.title !== x.name ? " (" + x.name + ")" : "") + " — " + (x.kind === "pdf" ? "PDF" + (x.pages ? " " + x.pages + " ページ" : "") : x.kind === "code" ? "ソースコード" : "文書") + "、" + x.chars + " 文字、" + x.date + " 投稿" + (x.note ? "、" + x.note : ""); }),
      ai: { model: r.model, notes: got.notes, input: r.usage.input, output: r.usage.output, meet: meet ? A.ROLES.map(function(x){ return x.name; }).join("・") : "" } };
    var html = K.kkAiSeal(got.html), made = K.kkAiMake(plan, html, v), short = dir.replace(/^\/home\/bada/, "~");
    if (r.stop === "max_tokens") ctx.out("\x1b[33m  返事が長さの上限で切れました。アプリが途中までの可能性があります。\x1b[0m\n");
    ctx.fs.mkdir(dir + "/shiryo", true); ctx.fs.write(dir + "/plan.md", K.kkPlanMd(plan, v));
    ctx.fs.write(dir + "/ai.md", ["# AI の記録: " + name, "", "- モデル: " + r.model, "- 日付: " + today, "- 使用量: 入力 " + r.usage.input + " トークン、出力 " + r.usage.output + " トークン", "- 終わり方: " + (r.stop || "不明"), "- 送ったもの: 要望 " + req.length + " 文字、参考文献 " + metas.length + " 件" + (pr.cut ? " (" + pr.cut + " 件を途中で切った)" : "") + "。送信 " + calls.length + " 回: " + calls.map(function(c){ return c.name + " " + c.chars + " 文字 (入力 " + c.input + "・出力 " + c.output + " トークン)"; }).join("、"), "", "## AI の覚え書き (内容は確かめていない)", ""].concat(got.notes.length ? got.notes.map(function(x){ return "- " + x; }) : ["(覚え書きは無かった)"]).concat([""]).join("\n"));
    if (meet) ctx.fs.write(dir + "/kaigi.md", ["# 会議録: " + name, "", "- 議題 (要望): " + (req || "(要望は書かれていない)"), "- 出席: " + A.ROLES.map(function(x){ return x.name; }).join("・") + "。どれも外部の AI (" + r.model + ") が演じた役で、人ではない。", "- 日付: " + today, "- 発言は AI が書いたままで、内容は確かめていない。予見の発言は推測であって、予知ではない。このあと、エンジニアの役が全員の案をもとにアプリを書いた。", ""].concat(said.map(function(x, i){ return "## " + (i + 1) + ". " + x.name + "\n\n" + x.text + "\n"; })).concat(["## " + (said.length + 1) + ". 検査と直し", ""]).concat(fixlog.map(function(f){ return "- " + (f.round ? "直し " + f.round + " 回目のあと" : "書き上がった直後") + ": " + f.how.join("、") + (f.probs.length ? "\n" + f.probs.map(function(x){ return "  - ✗ " + x; }).join("\n") : "。見つかった誤りは無い") + (f.unknown ? "\n  - 未確認 (検査の役): " + f.unknown : ""); })).concat(["", remain.length ? "**直しきれずに残った所が " + remain.length + " 件ある。** アプリは残った状態のまま保存した。" : "見つかった誤りは、すべて直したか、初めから無かった。ただし、確かめたのは読み込んだときの誤りと、検査の役がコードを読んで分かる範囲だけで、ボタンを押して操作した結果は確かめていない。", ""]).join("\n"));
    metas.forEach(function(x, i){ ctx.fs.write(dir + "/shiryo/" + (i + 1) + "-" + x.file.replace(/^\d+-/, ""), lib.read(x)); });
    made.steps.forEach(function(st){ ctx.out(dim(st[0] + "  " + String(st[1]).replace(/\n/g, "\n    ")) + "\n"); });
    if (got.notes.length){ ctx.out("  AI の覚え書き:\n"); got.notes.slice(0, 12).forEach(function(x){ ctx.out(dim("    - " + x) + "\n"); }); }
    var cnt = kkWrite(ctx, dir, made.files, null);
    if (meet) ctx.out("  会議録        " + short + "/kaigi.md\n");
    if (meet && remain.length) ctx.out("\x1b[33m  直しきれずに残った所が " + remain.length + " 件あります (会議録の「検査と直し」)。\x1b[0m\n");
    ctx.out(gold(name) + " — " + (cnt + (meet ? 3 : 2)) + " ファイルを " + short + " に書きました  (使用量: 入力 " + r.usage.input + "・出力 " + r.usage.output + " トークン)\n");
    ctx.out("  アプリ        open " + short + "/www/index.html\n  論文          open " + short + "/paper.html\n  一式を保存    zip " + short + "\n");
    ctx.out("\x1b[33m  外部の AI が書いたアプリです。形だけを検査しました (" + made.facts.passed + " / " + made.facts.checks.length + ")。動作が要望どおりかは確かめていません。開いて試してください。\x1b[0m\n");
    return made.facts.passed === made.facts.checks.length ? 0 : 1;
  }
  /* 企画の命令なら終了コードを返す。そうでなければ null。 */
  function kikaku(v, a, ctx){
    if (a[0] === "kaigi" || a[0] === "会議") return K ? kkKaigi(v, a.slice(1), ctx) : 2;
    if (a[0] === "ai") return K ? kkAi(v, a.slice(1), ctx, false) : 2;
    if (a[0] === "aikaigi" || a[0] === "ai-kaigi") return K ? kkAi(v, a.slice(1), ctx, true) : 2;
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
  /* 外部の AI を使うための API キー (自分の Anthropic のキー)。入れなければ、何も外へ送らない */
  P.apikey = function(a, ctx){
    var A = eng.ai; if (!A){ ctx.err("apikey: この環境には組み込まれていません"); return 2; }
    if (a[0] === "set" && a[1]){ A.key.set(a[1], a[2] === "--keep"); ctx.out("API キーを入れました: " + A.key.mask() + (a[2] === "--keep" ? "  (この端末に覚えました。消すには apikey clear)" : "  (この窓を閉じるまで。覚えさせるなら apikey set キー --keep)") + "\n" + dim("端末の履歴にキーが残ります。気になるときは、投稿の窓 (toukou) の欄から入れてください。") + "\n"); return 0; }
    if (a[0] === "clear"){ A.key.set("", false); ctx.out("API キーを消しました。外へは何も送りません。\n"); return 0; }
    if (a[0] === "model"){ A.model.set(a[1] || ""); ctx.out("モデル: " + A.model.get() + "\n"); return 0; }
    if (a.length){ ctx.err("使い方: apikey                 いまの状態\n        apikey set キー [--keep]  入れる (--keep でこの端末に覚える)\n        apikey clear           消す\n        apikey model [名前]     使うモデル (空で既定に戻す)"); return 2; }
    ctx.out("API キー: " + A.key.mask() + (A.key.kept() ? "  (この端末に覚えている)" : "") + "\nモデル: " + A.model.get() + "\n" + dim("キーを入れて  bada-claude ai 要望  を実行したときだけ、要望と参考文献が api.anthropic.com に送られます。") + "\n"); return 0;
  };
  /* 参考文献の棚 */
  P.bunken = P.refs = function(a, ctx){
    var lib = w9Bunken(ctx.fs), l, n;
    if (a[0] === "add"){
      if (a.length < 2){ ctx.err("使い方: bunken add ファイル…   (PDF は投稿の窓 toukou で)"); return 2; }
      for (n = 1; n < a.length; n++){
        var f = ctx.path(a[n]); if (!ctx.fs.isFile(f)){ ctx.err("bunken: " + a[n] + ": そのようなファイルはありません"); return 1; }
        if (/\.(pdf|docx?|xlsx?|pptx?|odt|zip|png|jpe?g)$/i.test(f)){ ctx.err("bunken: " + a[n] + " は端末からは保存できません (PDF は投稿の窓 toukou で選ぶ)"); return 2; }
        var m = lib.add({ name: ctx.fs.base(f), text: ctx.fs.read(f) }); ctx.out("保存しました: [" + m.id + "] " + m.title + "  (" + m.kind + "、" + m.chars + " 文字)\n");
      }
      return 0;
    }
    if (a[0] === "rm" || a[0] === "on" || a[0] === "off" || a[0] === "show"){
      var hit = lib.list().filter(function(x){ return String(x.id) === a[1]; })[0];
      if (!hit){ ctx.err("bunken: 番号 " + (a[1] || "") + " の参考文献はありません"); return 1; }
      if (a[0] === "rm"){ lib.remove(hit.id); ctx.out("消しました: [" + hit.id + "] " + hit.title + "\n"); }
      else if (a[0] === "show") ctx.out(lib.read(hit) + "\n");
      else { lib.setUse(hit.id, a[0] === "on"); ctx.out("[" + hit.id + "] " + hit.title + " を会議で" + (a[0] === "on" ? "使う" : "使わない") + "ようにしました\n"); }
      return 0;
    }
    if (a.length){ ctx.err("使い方: bunken            一覧\n        bunken add ファイル…  保存する\n        bunken show 番号 / rm 番号 / on 番号 / off 番号"); return 2; }
    l = lib.list();
    if (!l.length){ ctx.out("参考文献の棚は空です。投稿の窓 (toukou) で PDF・レポート・ソースコードを選ぶか、bunken add ファイル で保存します。\n"); return 0; }
    ctx.out(gold("参考文献の棚") + "  ~/bunken  (会議 bada-gpt kaigi 要望 は、印 ✓ の付いたものを読む)\n");
    l.forEach(function(x){ ctx.out("  " + (x.use ? "✓" : "−") + " [" + x.id + "] " + x.title + "  " + dim(x.name + "、" + (x.kind === "pdf" ? "PDF " + (x.pages || 0) + " ページ" : x.kind === "code" ? "ソースコード" : "文書") + "、" + x.chars + " 文字、" + x.date + (x.note ? "、" + x.note : "")) + "\n"); });
    return 0;
  };
  P.toukou = P.post = function(a, ctx){
    if (!ctx.io.open){ ctx.err("toukou: ここでは窓を開けません"); return 1; }
    ctx.io.open("post"); ctx.out("投稿の窓を開きました。PDF・レポート・ソースコードを選ぶと参考文献の棚に保存されます。要望を書いて (空でもよい)「会議して作る」を押します。\n"); return 0;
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

/* ── 参考文献の棚 (~/bunken): 投稿された PDF・レポート・ソースコードを保存する ──
 * 端末の中のファイルとして残り、会議が読む。PDF は取り出した文字を保存する (PDF そのものは保存しない)。 */
function w9RefKind(name){ return /\.pdf$/i.test(name) ? "pdf" : /\.(?:js|mjs|ts|jsx|tsx|py|c|h|cc|cpp|hpp|java|rb|go|rs|php|sh|bada|kt|swift|cs|sql|lua|pl|r|scala|dart)$/i.test(name) ? "code" : "doc"; }
function w9Bunken(fs){
  var DIR = "/home/bada/bunken", IDX = DIR + "/index.json";
  function load(){ try { var l = JSON.parse(fs.read(IDX)); return Array.isArray(l) ? l.filter(function(x){ return x && fs.isFile(DIR + "/" + x.file); }) : []; } catch (e){ return []; } }
  function save(l){ fs.mkdir(DIR, true); fs.write(IDX, JSON.stringify(l, null, 1)); }
  return {
    dir: DIR, list: load,
    read: function(m){ return fs.read(DIR + "/" + m.file); },
    add: function(o){
      var l = load(), kind = o.kind || w9RefKind(o.name), text = String(o.text || ""), same = l.filter(function(x){ return x.name === o.name && fs.read(DIR + "/" + x.file) === text; })[0];
      if (same){ same.use = true; save(l); return same; }
      var id = l.reduce(function(a, x){ return Math.max(a, x.id); }, 0) + 1, first = (text.split("\n").filter(function(x){ return x.trim(); })[0] || "").replace(/^#+\s*/, "").trim();
      var title = String(o.title || (kind === "code" ? o.name : first) || o.name).replace(/[「」『』\n]/g, "").slice(0, 30) || o.name;
      var m = { id: id, name: o.name, file: id + "-" + o.name.replace(/[^\w.\-]/g, "_") + (kind === "pdf" ? ".txt" : ""), kind: kind, title: title, chars: text.replace(/\s/g, "").length, pages: o.pages || 0, note: o.note || "", date: new Date().toISOString().slice(0, 10), use: true };
      fs.mkdir(DIR, true); fs.write(DIR + "/" + m.file, text); l.push(m); save(l); return m;
    },
    remove: function(id){ var l = load(), m = l.filter(function(x){ return x.id === id; })[0]; if (!m) return; try { fs.rm(DIR + "/" + m.file); } catch (e){ fs.write(DIR + "/" + m.file, ""); } save(l.filter(function(x){ return x.id !== id; })); },
    setUse: function(id, on){ var l = load(); l.forEach(function(x){ if (x.id === id) x.use = !!on; }); save(l); }
  };
}
