/* ════════════════════════════════════════════════════════════════════
 * ZAPP ランタイム — zone:// アプリを動かす部分。
 * 工房のプレビューと、書き出した単体アプリの両方がこの同じコードで動く。
 *
 *   1. mostik ホスト: Bada の拡張機構 (@reviser : extension mostik) の受け口。
 *      Bada 橋エンジンの関数を、Bada プログラムから呼べる命令にする。
 *   2. アプリ: 一本の生きた Bada セッション。起動時に zone-lib / mostik-lib /
 *      mostik-zone を読み、リングを立て、ページを暗号化して公開する。
 *      画面遷移もプログラム実行も、すべてこのセッションへの eval。
 *   3. 検査: プロジェクトを新しいセッションで通しで確かめる。
 *   4. 書き出し: ランタイムとプロジェクトを一枚の HTML にする。
 *   5. 画面 (mount): アドレスバーつきの小さな zone ブラウザ。
 * 1〜4 は DOM に触れない (tools/studio-test.js が Node で検証する)。
 * ════════════════════════════════════════════════════════════════════ */

/* ── 1. mostik ホスト ───────────────────────────────────────────── */
function packetOf(frame){
  const u = new Uint16Array(encodeFrame(frame)); let s = "";
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return s;
}
function frameOf(pkt){
  if (typeof pkt !== "string" || pkt.length < 8) throw new Error("波束ではありません");
  const u = new Uint16Array(pkt.length);
  for (let i = 0; i < pkt.length; i++) u[i] = pkt.charCodeAt(i);
  const f = decodeFrame(u.buffer);
  if (!f.ok) throw new Error("波束が壊れています (" + f.why + ")");
  return f;
}
function mostikHost(seed){
  const S = { machines: [], bridges: [], rnd: hashiRng(seed || 20261203), calls: 0 };
  function M(id){ const m = S.machines[id]; if (!m) throw new Error("機械がありません: " + id); return m; }
  function W(id){ const w = S.bridges[id]; if (!w) throw new Error("橋がありません: " + id); return w; }
  const fns = {
    mostik_machine: function(n, sd){ S.machines.push(machineNew("M" + S.machines.length, n, sd)); return S.machines.length - 1; },
    mostik_bridge: function(n, layers){
      if (!(n >= 1 && n <= 3)) throw new Error("量子ビット数は 1〜3");
      if (!(layers >= 1 && layers <= 16)) throw new Error("層は 1〜16");
      const b = bridgeNew(n, layers, 7); b.pairs = []; S.bridges.push(b); return S.bridges.length - 1;
    },
    mostik_calib: function(m, pub, i, total){
      const mc = M(m);
      return packetOf({ kind: K_CALIB, n: mc.n, seq: i, total: total, v: cmApply(mc.U, calibStimulus(mc.n, pub, i, "thought")) });
    },
    mostik_learn: function(w, m, pub, pkt){
      const br = W(w), mc = M(m), f = frameOf(pkt);
      if (f.kind !== K_CALIB || f.n !== br.n || mc.n !== br.n) throw new Error("較正波束が合いません");
      br.pairs.push({ a: f.v, b: cmApply(mc.U, calibStimulus(mc.n, pub, f.seq, "thought")) });
      return br.pairs.length;
    },
    mostik_train: function(w, steps){
      const br = W(w);
      if (!br.pairs.length) throw new Error("較正の対がありません");
      if (!(steps >= 1 && steps <= 2000)) throw new Error("歩数は 1〜2000");
      return bridgeTrain(br, br.pairs, steps);
    },
    mostik_secret: function(m, bits){
      const mc = M(m), s = String(bits);
      if (!new RegExp("^[01]{" + mc.n + "}$").test(s)) throw new Error("秘密は 0/1 の " + mc.n + " 桁で");
      machineSetLogical(mc, bvThought(mc.n, parseInt(s, 2))); return s;
    },
    mostik_gate: function(m, name, q){
      const mc = M(m), fn = { H: gH, X: gX, Y: gY, Z: gZ }[String(name).toUpperCase()];
      if (!fn) throw new Error("未知のゲート: " + name);
      if (!(q >= 0 && q < mc.n)) throw new Error("量子ビット番号が範囲外");
      machineGate(mc, function(l, n){ fn(l, n, q); }); return true;
    },
    mostik_cnot: function(m, c, t){
      const mc = M(m);
      if (!(c >= 0 && c < mc.n && t >= 0 && t < mc.n) || c === t) throw new Error("CNOT の番号が不正");
      machineGate(mc, function(l, n){ gCNOT(l, n, c, t); }); return true;
    },
    mostik_emit: function(m){
      const mc = M(m), pkt = packetOf({ kind: K_THOUGHT, n: mc.n, v: mc.h });
      mc.h = cmApply(mc.U, cvBasis(mc.d, 0)); return pkt;
    },
    mostik_receive: function(w, m, pkt){
      const br = W(w), mc = M(m), f = frameOf(pkt);
      if (f.kind !== K_THOUGHT || f.n !== br.n || mc.n !== br.n) throw new Error("思考波束が合いません");
      mc.h = cvNormalize(bridgeApply(br, f.v)); return true;
    },
    mostik_say: function(m){ return machineReadout(M(m), S.rnd); },
    mostik_hear: function(m, k){
      const mc = M(m); if (!(k >= 0 && k < mc.d)) throw new Error("単語番号が範囲外");
      mc.h = cmApply(mc.U, cvBasis(mc.d, k)); return true;
    },
    mostik_head: function(m){ machineGate(M(m), headAll); return true; },
    mostik_measure: function(m){ const mc = M(m); return bitsOf(machineReadout(mc, S.rnd), mc.n); },
    mostik_probs: function(m){ return Array.from(cvProbs(machineLogical(M(m)))); },
    mostik_frozen: function(m){ return machineFrozen(M(m)); },
    mostik_sum: function(m){ return cmChecksum(M(m).U); },
    mostik_test: function(w, a, b, count){
      const br = W(w), A = M(a), B = M(b), N = Math.max(1, Math.min(1000, count | 0)); let f = 0;
      for (let i = 0; i < N; i++){ const x = cvRandom(A.d, S.rnd); f += cvFid(cmApply(B.U, x), bridgeApply(br, cmApply(A.U, x))); }
      br.tested = f / N; return br.tested;
    },
    mostik_word: function(k){ return WORDS[k] || ("#" + k); }
  };
  return {
    state: S, names: Object.keys(fns),
    ffi: function(lang, name, code, params, argv){
      if (lang !== "mostik") return { ok: false, error: lang + " 拡張はこの環境では実行できません" };
      if (!fns[name]) return { ok: false, error: "未知の命令 " + name };
      try { S.calls++; const r = fns[name].apply(null, argv.map(function(a){ return JSON.parse(a); })); return { ok: true, stdout: r === undefined ? "" : JSON.stringify(r) }; }
      catch (e){ return { ok: false, error: e.message }; }
    }
  };
}

/* ── 2. アプリ ──────────────────────────────────────────────────── */
function zappManifest(project){
  const raw = project.files["app.json"];
  if (raw == null) throw new Error("app.json がありません");
  let m; try { m = JSON.parse(raw); } catch (e){ throw new Error("app.json を読めません: " + e.message); }
  if (!m.host || !/^[a-z0-9.-]+$/.test(m.host)) throw new Error("app.json: host が不正です (例 myapp.or.jp)");
  if (!m.pages || typeof m.pages !== "object" || !Object.keys(m.pages).length) throw new Error("app.json: pages がありません");
  m.home = m.home || "/";
  if (!m.pages[m.home]) throw new Error("app.json: home " + m.home + " が pages にありません");
  m.name = m.name || m.host;
  if (m.boot != null && project.files[m.boot] == null) throw new Error("app.json: boot のファイルがありません: " + m.boot);
  if (m.extensions != null && !Array.isArray(m.extensions)) throw new Error("app.json: extensions は配列で");
  return m;
}
function zappUrl(m, path){ return "zone://" + m.host + path; }
function zappResolve(m, current, href){
  if (href.indexOf("zone://") === 0) return href;
  if (href.charAt(0) === "/") return zappUrl(m, href);
  return current.replace(/[^/]*$/, "") + href;
}
/* ゾーンページの記法 → ブロック列
 *   # 見出し / ## 小見出し / -> 行き先 | ラベル / 段落
 *   !input 変数 | ラベル | 既定値      入力欄 (プログラムから変数として読める)
 *   !run   ファイル | ラベル            プログラムを実行するボタン */
function zappBlocks(body){
  const out = [];
  String(body).split("\n").forEach(function(raw){
    const ln = raw.trim(); let m;
    if (!ln) return;
    if (ln.indexOf("## ") === 0) out.push({ t: "h2", text: ln.slice(3) });
    else if (ln.indexOf("# ") === 0) out.push({ t: "h1", text: ln.slice(2) });
    else if ((m = ln.match(/^->\s*(\S+)\s*(?:\|\s*(.*))?$/))) out.push({ t: "link", href: m[1], text: m[2] || m[1] });
    else if ((m = ln.match(/^!run\s+(\S+)\s*(?:\|\s*(.*))?$/))) out.push({ t: "run", file: m[1], text: m[2] || m[1] });
    else if ((m = ln.match(/^!input\s+([A-Za-z_]\w*)\s*(?:\|\s*([^|]*))?(?:\|\s*(.*))?$/))) out.push({ t: "input", name: m[1], text: (m[2] || m[1]).trim(), value: (m[3] || "").trim() });
    else out.push({ t: "p", text: ln });
  });
  return out;
}
function zappParseServe(output){
  const meta = { status: 0, body: "" }, body = []; let inBody = false;
  String(output).split("\n").forEach(function(ln){
    if (ln === "@@BODY_BEGIN"){ inBody = true; return; }
    if (ln === "@@BODY_END"){ inBody = false; return; }
    if (inBody){ body.push(ln); return; }
    if (ln.indexOf("@@") !== 0) return;
    const sp = ln.indexOf(" "), k = (sp < 0 ? ln.slice(2) : ln.slice(2, sp)).toLowerCase(), v = sp < 0 ? "" : ln.slice(sp + 1);
    meta[k] = k === "status" ? parseInt(v, 10) : v;
  });
  meta.body = body.join("\n");
  return meta;
}
/* 拡張からの画面指示 "@@UI␟命令␟引数…" を読む */
const ZAPP_UI = { window: 4, line: 2, clear: 1, page: 2, move: 3, close: 1, toast: 1, shell: 1, app: 4, launch: 1, wm: 1 };
const ZAPP_WMS = ["w9wm", "bar"];
const ZAPP_KINDS = ["page", "run", "terminal"];
function zappUiParse(line){
  const a = line.split("\u001f"), cmd = a[1];
  if (!(cmd in ZAPP_UI)) return { error: "未知の画面指示: " + cmd };
  if (a.length - 2 !== ZAPP_UI[cmd]) return { error: "画面指示 " + cmd + " の引数は " + ZAPP_UI[cmd] + " 個" };
  if (cmd === "app" && ZAPP_KINDS.indexOf(a[4]) < 0) return { error: "アプリの種類は page / run / terminal: " + a[4] };
  if (cmd === "wm" && ZAPP_WMS.indexOf(a[2]) < 0) return { error: "ウィンドウマネージャは w9wm / bar: " + a[2] };
  return { cmd: cmd, args: a.slice(2) };
}
function zappExtensions(project, m){
  return (m.extensions || []).map(function(f){
    if (!/\.ext\.bada$/.test(f)) throw new Error("拡張のファイル名は .ext.bada で終わること: " + f);
    if (project.files[f] == null) throw new Error("拡張のファイルがありません: " + f);
    return f;
  });
}
function zappCreate(project, opts){
  opts = opts || {};
  const app = { project: project, manifest: null, host: null, session: null, booted: false, bootError: null, bootUi: [], bootOutput: "" };
  function ev(src){
    const r = app.session.eval(src), errs = (r.errors || []).slice(), keep = [], ui = [];
    String(r.output).split("\n").forEach(function(l){
      if (l.indexOf("@@UI\u001f") === 0){ const c = zappUiParse(l); if (c.error) errs.push(c.error); else ui.push(c); return; }
      if (l.indexOf("[extension]") === 0) errs.push(l);
      keep.push(l);
    });
    return { ok: r.ok && !errs.length, output: keep.join("\n"), errors: errs, ui: ui };
  }
  app.boot = function(){
    app.booted = false; app.bootError = null;
    try {
      app.manifest = zappManifest(project);
      app.host = mostikHost(opts.seed);
      app.session = BadaLang.createSession({ ffi: app.host.ffi, maxSteps: 4e9 });
      let r = ev(ZAPP_LIBS.zone + "\n" + ZAPP_LIBS.mostik + "\n" + ZAPP_LIBS.mostikZone + "\nNET := zone_boot()\n");
      if (!r.ok) throw new Error("ライブラリを読めません: " + r.errors.join(" / "));
      zappExtensions(project, app.manifest).forEach(function(f){
        const x = ev(project.files[f]);
        if (!x.ok) throw new Error("拡張 " + f + " を読めません: " + x.errors.join(" / "));
      });
      let src = "";
      Object.keys(app.manifest.pages).forEach(function(path){
        const file = app.manifest.pages[path];
        if (project.files[file] == null) throw new Error("ページのファイルがありません: " + file);
        src += "zone_publish(NET, " + JSON.stringify(zappUrl(app.manifest, path)) + ", " + JSON.stringify(project.files[file]) + ")\n";
      });
      r = ev(src);
      if (!r.ok) throw new Error("ページを公開できません: " + r.errors.join(" / "));
      app.bootUi = []; app.bootOutput = "";
      if (app.manifest.boot){
        const b = ev(project.files[app.manifest.boot]);
        if (!b.ok) throw new Error("起動プログラム " + app.manifest.boot + " が失敗: " + b.errors.join(" / "));
        app.bootUi = b.ui; app.bootOutput = b.output;
      }
      app.booted = true;
    } catch (e){ app.bootError = e.message; }
    return app.booted;
  };
  app.eval = function(src){ return app.booted ? ev(src) : { ok: false, output: "", errors: [app.bootError || "未起動"], ui: [] }; };
  app.home = function(){ return zappUrl(app.manifest, app.manifest.home); };
  app.navigate = function(url){
    if (!app.booted) return { status: 0, body: "# 起動できません\n" + (app.bootError || ""), url: url };
    const r = ev("zone_serve(NET, " + JSON.stringify(url) + ")"), meta = zappParseServe(r.output);
    meta.url = url; return meta;
  };
  /* プログラムを同じセッションで実行する。入力欄の値は Bada の変数になる */
  app.run = function(file, inputs){
    if (!app.booted) return { ok: false, output: "", errors: [app.bootError || "未起動"], ui: [] };
    const code = project.files[file];
    if (code == null) return { ok: false, output: "", errors: ["ファイルがありません: " + file], ui: [] };
    if (/\.hashi$/.test(file)){
      const h = hashiInterpret(code, { seed: opts.seed || 20261203 });
      return { ok: !h.error, output: h.out.join("\n"), errors: h.error ? [h.error] : [], ui: [] };
    }
    let pre = "";
    Object.keys(inputs || {}).forEach(function(k){ if (/^[A-Za-z_]\w*$/.test(k)) pre += k + " := " + JSON.stringify(String(inputs[k])) + "\n"; });
    if (pre){ const p = ev(pre); if (!p.ok) return p; }
    return ev(code);
  };
  app.inspect = function(){
    const S = app.host ? app.host.state : { machines: [], bridges: [], calls: 0 };
    return {
      calls: S.calls,
      machines: S.machines.map(function(m, i){ return { id: i, n: m.n, seed: m.seed, sum: cmChecksum(m.U), frozen: machineFrozen(m) }; }),
      bridges: S.bridges.map(function(b, i){ return { id: i, n: b.n, layers: b.layers, params: b.theta.length, steps: b.t, pairs: b.pairs.length,
        fidelity: b.history.length ? b.history[b.history.length - 1] : null, tested: b.tested == null ? null : b.tested, history: b.history.slice() }; })
    };
  };
  return app;
}

/* ── 3. 検査 ────────────────────────────────────────────────────── */
function zappCheck(project, opts){
  const res = []; function add(name, ok, detail){ res.push({ name: name, ok: !!ok, detail: detail || "" }); }
  let m;
  try { m = zappManifest(project); add("app.json", true, m.name + " @ zone://" + m.host + "/"); }
  catch (e){ add("app.json", false, e.message); return res; }
  const app = zappCreate(project, opts);
  if (!app.boot()){ add("起動 (リング構築とページの暗号化公開)", false, app.bootError); return res; }
  add("起動 (リング構築とページの暗号化公開)", true, Object.keys(m.pages).length + " ページ" + ((m.extensions || []).length ? "、拡張 " + m.extensions.join(" ") : ""));
  const runs = [];
  if (m.boot){
    add("起動プログラム " + m.boot, true, "画面指示 " + app.bootUi.length + " 件");
    app.bootUi.forEach(function(c){
      if (c.cmd !== "app") return;
      const kind = c.args[2], target = c.args[3];
      if (kind === "page"){ const st = app.navigate(target).status; add("アプリ「" + c.args[1] + "」→ " + target, st === 200, "状態 " + st); }
      else if (kind === "run"){
        if (project.files[target] == null){ add("アプリ「" + c.args[1] + "」→ " + target, false, "ファイルがありません"); return; }
        const out = app.run(target, {});
        add("アプリ「" + c.args[1] + "」→ " + target, out.ok, out.ok ? "画面指示 " + out.ui.length + " 件" : out.errors.join(" / "));
      }
      else { const out = app.eval("print(1 + 1)"); add("アプリ「" + c.args[1] + "」(端末)", out.ok && out.output.trim() === "2", "print(1 + 1) → " + out.output.trim()); }
    });
  }
  Object.keys(m.pages).forEach(function(path){
    const url = zappUrl(m, path), meta = app.navigate(url);
    add("取得 " + url, meta.status === 200, meta.status === 200 ? meta.node + " から 200、AEAD タグ " + meta.tag : "状態 " + meta.status);
    zappBlocks(project.files[m.pages[path]] || "").forEach(function(b){
      if (b.t === "link"){
        const to = zappResolve(m, url, b.href);
        if (to.indexOf("zone://" + m.host + "/") === 0){
          const p = to.slice(("zone://" + m.host).length);
          add("リンク " + path + " → " + p, !!m.pages[p], m.pages[p] ? "" : "行き先のページがありません");
        }
      } else if (b.t === "run"){
        add("参照 " + path + " → " + b.file, project.files[b.file] != null, project.files[b.file] != null ? "" : "ファイルがありません");
        if (project.files[b.file] != null) runs.push({ file: b.file, path: path });
      }
    });
  });
  /* ページに置かれたプログラムを、書かれた順に、入力欄の既定値で実行する */
  runs.forEach(function(r){
    const inputs = {};
    zappBlocks(project.files[m.pages[r.path]]).forEach(function(b){ if (b.t === "input") inputs[b.name] = b.value; });
    const out = app.run(r.file, inputs);
    add("実行 " + r.file, out.ok, out.ok ? (out.output.split("\n").filter(Boolean).pop() || "") + (out.ui.length ? " [画面指示 " + out.ui.length + " 件]" : "") : out.errors.join(" / "));
  });
  /* 改ざん検出: 保管中のホームページを 1 単位だけ書き換えると 409 になること */
  const home = app.home(), t = app.session.eval("mz_tamper(NET, " + JSON.stringify(home) + ")"), after = app.navigate(home);
  add("改ざん検出 (ホームを 1 単位書き換え → 409)", t.ok && after.status === 409, "状態 " + after.status);
  const ins = app.inspect();
  if (ins.machines.length) add("機械の凍結 (" + ins.machines.length + " 台)", ins.machines.every(function(x){ return x.frozen; }), ins.machines.map(function(x){ return x.sum.slice(0, 8); }).join(" "));
  ins.bridges.forEach(function(b){
    if (b.steps > 0) add("橋 #" + b.id + " の忠実度", b.fidelity > 0.95, "F = " + b.fidelity.toFixed(4) + " (" + b.layers + " 層, " + b.steps + " 歩)");
  });
  return res;
}

/* ── 4. 書き出し ────────────────────────────────────────────────── */
function zappEsc(s){ return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function zappExport(project, runtimeSource){
  const m = zappManifest(project);
  const data = JSON.stringify({ name: project.name || m.name, files: project.files }).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, function(c){ return c.charCodeAt(0) === 0x2028 ? "\\u2028" : "\\u2029"; });
  return "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"utf-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + zappEsc(m.name) + "</title>\n" +
    "<style>" + ZAPP_CSS + "\nbody{margin:0;background:#0b0e14;color:#e6e9ef;font-family:system-ui,-apple-system,\"Hiragino Sans\",\"Noto Sans JP\",sans-serif}" +
    "#app{max-width:860px;margin:0 auto;padding:12px}</style>\n</head>\n<body>\n<div id=\"app\"></div>\n" +
    "<script id=\"zapp-runtime\">" + runtimeSource + "<\/script>\n" +
    "<script>ZAPP.mount(document.getElementById(\"app\"), " + data + ");<\/script>\n</body>\n</html>\n";
}

/* Windows / Ubuntu 用の Electron 一式 (書き出した index.html を www/ に置いてビルドする) */
function zappDesktopKit(project){
  const m = zappManifest(project), id = m.host.replace(/[^a-z0-9]/g, ""), prod = (m.name || "ZoneApp").replace(/[^A-Za-z0-9]/g, "") || "ZoneApp";
  const pkg = { name: "zone-app-" + id, productName: prod, version: "1.0.0", description: m.name + " — zone:// app built with Bada 橋工房", author: "zone app", homepage: "https://example.com/" + (id || "zone-app"), license: "MIT", main: "main.js",
    scripts: { start: "electron .", dist: "electron-builder --win --x64", "dist:linux": "electron-builder --linux --x64" },
    devDependencies: { electron: "^31.0.0", "electron-builder": "^24.13.3" },
    build: { appId: "zone.app." + id, productName: prod, publish: null, files: ["main.js", "package.json"], extraResources: [{ from: "www", to: "www" }],
      directories: { output: "dist" }, win: { target: ["nsis", "portable"] }, linux: { target: ["AppImage", "deb"], category: "Utility", maintainer: "zone app" } } };
  const main = [
    "/* " + m.name + " — zone:// アプリの Electron ラッパー。www/index.html を読み込むだけ */",
    "const { app, BrowserWindow } = require(\"electron\");", "const path = require(\"path\");",
    "function createWindow(){", "  const win = new BrowserWindow({ width: 980, height: 820, backgroundColor: \"#0b0e14\", title: " + JSON.stringify(m.name) + ",",
    "    webPreferences: { contextIsolation: true, nodeIntegration: false } });", "  win.setMenuBarVisibility(false);",
    "  win.webContents.setWindowOpenHandler(function(){ return { action: \"deny\" }; });",
    "  win.loadFile(app.isPackaged ? path.join(process.resourcesPath, \"www\", \"index.html\") : path.join(__dirname, \"www\", \"index.html\"));", "}",
    "app.whenReady().then(createWindow);", "app.on(\"window-all-closed\", function(){ if (process.platform !== \"darwin\") app.quit(); });", ""].join("\n");
  const readme = [m.name + " — Windows / Ubuntu アプリのビルド手順", "",
    "1. このフォルダに package.json と main.js を置く", "2. 書き出した単体アプリを www/index.html として置く",
    "3. npm install", "4. Windows の EXE:  npm run dist        (Windows 上で実行。dist/ にインストーラとポータブル版)",
    "   Ubuntu:          npm run dist:linux  (AppImage / deb)", "", "Node.js 20 以降が必要です。試しに動かすだけなら npm start。", ""].join("\n");
  return { "package.json": JSON.stringify(pkg, null, 2) + "\n", "main.js": main, "README.txt": readme };
}

/* ── 5. 画面 ────────────────────────────────────────────────────── */
const ZAPP_CSS = [
  ".zapp{--zl:#263042;--zd:#8b95a8;--zg:#c8a44a;font-size:15px;line-height:1.65;position:relative;min-height:420px}",
  ".zapp-bar{display:flex;gap:6px;align-items:center}",
  ".zapp-bar button{background:#171d2b;color:#e6e9ef;border:1px solid var(--zl);border-radius:6px;padding:5px 9px;font:inherit;cursor:pointer}",
  ".zapp-bar button:disabled{opacity:.4;cursor:default}",
  ".zapp-bar input{flex:1;min-width:0;background:#080a0f;color:#e6e9ef;border:1px solid var(--zl);border-radius:6px;padding:6px 9px;font:13px ui-monospace,Menlo,Consolas,monospace}",
  ".zapp-sec{font:11.5px ui-monospace,Menlo,Consolas,monospace;color:var(--zd);padding:6px 2px;border-bottom:1px solid var(--zl);overflow-wrap:anywhere}",
  ".zapp-sec b{color:#6fd08c;font-weight:600}.zapp-sec b.bad{color:#e2685f}",
  ".zapp-page{padding:6px 2px 14px}",
  ".zapp-page h1{font-size:1.35rem;margin:.7em 0 .3em}.zapp-page h2{font-size:1.02rem;margin:1.1em 0 .2em;color:var(--zg)}",
  ".zapp-page p{margin:.4em 0}",
  ".zapp-page a{display:block;color:#5aa2f0;text-decoration:none;padding:3px 0;cursor:pointer}.zapp-page a:hover{text-decoration:underline}",
  ".zapp-page label{display:block;font-size:.85em;color:var(--zd);margin:.7em 0 .2em}",
  ".zapp-page input{background:#171d2b;color:#e6e9ef;border:1px solid var(--zl);border-radius:6px;padding:6px 9px;font:14px ui-monospace,Menlo,Consolas,monospace;max-width:100%}",
  ".zapp-page button.run{margin:.7em 0 .2em;background:var(--zg);color:#14110a;border:0;border-radius:6px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer}",
  ".zapp-page pre{background:#080a0f;border:1px solid var(--zl);border-radius:8px;padding:9px;margin:.4em 0;font:12.5px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}",
  ".zapp-page pre.err{border-color:#e2685f;color:#f0a59f}",
  ".zapp-win{position:absolute;background:#121723;border:1px solid #3a4558;border-radius:9px;box-shadow:0 10px 30px rgba(0,0,0,.55);display:flex;flex-direction:column;max-width:calc(100% - 8px);overflow:hidden}",
  ".zapp-win.top{border-color:var(--zg)}",
  ".zapp-win-t{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;background:#1b2231;cursor:move;user-select:none;touch-action:none;font-size:.86em}",
  ".zapp-win-t span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".zapp-win-t button{background:none;border:0;color:var(--zd);font-size:1.1em;line-height:1;cursor:pointer;padding:2px 6px;border-radius:4px}.zapp-win-t button:hover{background:#2a3446;color:#fff}.zapp-win-t button.x:hover{background:#e2685f}",
  ".zapp-win-b{padding:4px 12px 10px;overflow:auto;flex:1;font-size:.93em}",
  ".zapp-win-b .ln{margin:.25em 0;overflow-wrap:anywhere}",
  ".zapp-win.min{display:none}.zapp-win.max{left:0!important;top:0!important;width:100%!important;height:calc(100% - 44px)!important;max-width:100%;border-radius:0}",
  ".zapp-term-o{font:12.5px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}.zapp-term-o .in{color:var(--zg)}.zapp-term-o .er{color:#f0a59f}",
  ".zapp-term-i{display:flex;gap:6px;align-items:center;font:12.5px ui-monospace,Menlo,Consolas,monospace;color:var(--zg);margin-top:4px}.zapp-term-i input{flex:1;min-width:0;font-size:12.5px;padding:4px 7px}",
  ".zapp-desk,.zapp-task,.zapp-menu{display:none}",
  ".zapp.shell{min-height:600px;background:linear-gradient(160deg,#0f1a2e,#101421 55%,#1b1626);border-radius:10px;overflow:hidden}",
  ".zapp.shell>.zapp-bar,.zapp.shell>.zapp-sec,.zapp.shell>.zapp-page{display:none}",
  ".zapp.shell .zapp-desk{display:grid;grid-template-columns:repeat(auto-fill,88px);gap:10px;padding:16px 14px 60px;align-content:start}",
  ".zapp-desk button{background:none;border:1px solid transparent;border-radius:8px;color:#e6e9ef;font:inherit;font-size:.8em;padding:8px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;overflow-wrap:anywhere}",
  ".zapp-desk button:hover{background:rgba(255,255,255,.07);border-color:var(--zl)}",
  ".zapp-desk i{width:40px;height:40px;border-radius:10px;background:#1b2231;border:1px solid #3a4558;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;font-size:1.15rem;color:var(--zg)}",
  ".zapp.shell .zapp-task{display:flex;position:absolute;left:0;right:0;bottom:0;height:44px;background:#0c1019;border-top:1px solid var(--zl);align-items:center;gap:6px;padding:0 8px;z-index:100000}",
  ".zapp-task button{background:#171d2b;color:#e6e9ef;border:1px solid var(--zl);border-radius:6px;padding:5px 10px;font:inherit;font-size:.82em;cursor:pointer;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".zapp-task button.start{background:var(--zg);color:#14110a;border-color:var(--zg);font-weight:700}.zapp-task button.on{border-color:var(--zg)}",
  ".zapp-task .ws{display:flex;gap:6px;flex:1;min-width:0;overflow:hidden}.zapp-task .ck{font:12px ui-monospace,Menlo,Consolas,monospace;color:var(--zd)}",
  ".zapp-menu.open{display:block;position:absolute;left:8px;bottom:50px;width:230px;max-width:calc(100% - 16px);background:#121723;border:1px solid #3a4558;border-radius:10px;padding:6px;z-index:100001;box-shadow:0 10px 30px rgba(0,0,0,.6)}",
  ".zapp-menu button{display:block;width:100%;text-align:left;background:none;border:0;color:#e6e9ef;font:inherit;font-size:.9em;padding:8px 10px;border-radius:6px;cursor:pointer}.zapp-menu button:hover{background:#1b2231}",
  ".zapp-menu hr{border:0;border-top:1px solid var(--zl);margin:4px 0}",
  ".zapp-wmb,.zapp-hint{display:none}",
  ".zapp.w9 .zapp-win-t,.zapp.w9 .zapp-task{display:none}",
  ".zapp.w9 .zapp-win{border:2px solid #5a6474;border-radius:0;box-shadow:none}.zapp.w9 .zapp-win.top{border:4px solid var(--zg)}",
  ".zapp.w9 .zapp-win-b{padding-top:8px}",
  ".zapp.w9 .zapp-wmb{display:block;position:absolute;right:8px;top:8px;z-index:100000;background:#171d2b;color:#e6e9ef;border:1px solid var(--zl);border-radius:6px;padding:4px 10px;font:inherit;cursor:pointer}",
  ".zapp.pick,.zapp.pick *{cursor:crosshair!important}",
  ".zapp.pick .zapp-hint{display:block;position:absolute;left:50%;transform:translateX(-50%);top:8px;z-index:100003;background:var(--zg);color:#14110a;font-size:.82em;font-weight:600;padding:4px 12px;border-radius:999px;white-space:nowrap}",
  ".zapp-sweep{position:absolute;border:2px dashed var(--zg);z-index:200000;pointer-events:none}",
  ".zapp-menu.at{bottom:auto;width:190px}.zapp-menu .cur{color:var(--zg)}",
  ".zapp-toast{position:absolute;right:8px;bottom:54px;z-index:100002;background:var(--zg);color:#14110a;padding:8px 14px;border-radius:8px;font-size:.9em;font-weight:600;max-width:80%;box-shadow:0 6px 18px rgba(0,0,0,.5)}"
].join("\n");
function zappMount(el, project, hooks){
  hooks = hooks || {};
  const app = zappCreate(project), hist = [], wins = {}; let pos = -1, zTop = 10, spawn = 0;
  el.innerHTML = '<div class="zapp"><div class="zapp-bar"><button data-a="back" title="戻る">←</button><button data-a="fwd" title="進む">→</button>' +
    '<button data-a="reload" title="再読み込み">⟳</button><input spellcheck="false" aria-label="zone アドレス"><button data-a="go">開く</button>' +
    '<button data-a="reboot" title="セッションを作り直す">再起動</button></div><div class="zapp-sec"></div><div class="zapp-page"></div>' +
    '<div class="zapp-desk"></div><div class="zapp-menu"></div><div class="zapp-task"><button class="start"></button><div class="ws"></div><span class="ck"></span></div><button class="zapp-wmb" title="w9wm メニュー (背景の右クリックでも開く)">≡</button><div class="zapp-hint"></div></div>';
  const apps = {}, desk = el.querySelector(".zapp-desk"), menu = el.querySelector(".zapp-menu"), task = el.querySelector(".zapp-task");
  const q = function(s){ return el.querySelector(s); }, root = q(".zapp"), addr = q(".zapp-bar input"), sec = q(".zapp-sec"), page = q(".zapp-page");

  /* ── ウィンドウ管理 (window 拡張などの画面指示を受ける) ── */
  function raise(w){ Object.keys(wins).forEach(function(k){ wins[k].el.classList.remove("top"); }); w.hidden = false; w.screen = screen; w.el.classList.remove("min"); w.el.style.zIndex = ++zTop; w.el.classList.add("top"); refreshTask(); }
  function refreshTask(){
    const ws = task.querySelector(".ws"), d = new Date(); ws.innerHTML = "";
    Object.keys(wins).forEach(function(id){
      const w = wins[id], b = document.createElement("button"); b.textContent = w.title.textContent;
      if (w.el.classList.contains("top") && !w.el.classList.contains("min")) b.className = "on";
      b.addEventListener("click", function(){
        if (b.className === "on"){ w.el.classList.add("min"); w.el.classList.remove("top"); refreshTask(); } else raise(w);
      });
      ws.appendChild(b);
    });
    task.querySelector(".ck").textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  /* ── w9wm 方式のウィンドウ管理 ──
   * 題名の帯もタスクバーも無い。いま使っている窓だけが太い枠になる。
   * 背景を右クリック (または中クリック、≡) するとメニューが出る:
   *   New      範囲をドラッグして、そこに端末を開く
   *   Reshape  窓を選び、新しい範囲をドラッグする
   *   Move     窓をつかんで動かす
   *   Delete   選んだ窓を閉じる
   *   Hide     選んだ窓を隠す (隠した窓はメニューに並び、選ぶと戻る)
   * 仮想画面 一〜四 を切り替えられる。 */
  let wm = "w9wm", pending = null, screen = 0, termN = 0;
  const SCREENS = ["一", "二", "三", "四"], hint = el.querySelector(".zapp-hint");
  function setWm(name){ wm = name; root.classList.toggle("w9", name === "w9wm"); vis(); }
  root.classList.add("w9");
  function vis(){
    if (wm === "w9wm") Object.keys(wins).forEach(function(id){ const w = wins[id]; w.el.classList.toggle("min", !!w.hidden || w.screen !== screen); });
    refreshTask();
  }
  function pt(e){ const r = root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function setPending(p){ pending = p; root.classList.toggle("pick", !!p); hint.textContent = p ? p.hint : ""; }
  function place(w, r){
    const big = r.w >= 40 && r.h >= 40;
    w.el.style.left = Math.max(0, r.x) + "px"; w.el.style.top = Math.max(0, r.y) + "px";
    if (big){ w.el.style.width = Math.max(140, r.w) + "px"; w.el.style.height = Math.max(90, r.h) + "px"; }
  }
  function track(e, onMove, onEnd){
    root.setPointerCapture(e.pointerId);
    function mv(ev){ onMove(pt(ev)); }
    function up(ev){ root.removeEventListener("pointermove", mv); root.removeEventListener("pointerup", up); root.removeEventListener("pointercancel", up); onEnd(pt(ev)); }
    root.addEventListener("pointermove", mv); root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up);
  }
  function sweep(e, done){
    const a = pt(e), box = document.createElement("div"); box.className = "zapp-sweep"; root.appendChild(box);
    function rect(b){ return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) }; }
    function draw(b){ const r = rect(b); box.style.left = r.x + "px"; box.style.top = r.y + "px"; box.style.width = r.w + "px"; box.style.height = r.h + "px"; }
    draw(a); track(e, draw, function(b){ box.remove(); done(rect(b)); });
  }
  function dragWin(w, e){
    const a = pt(e), ox = w.el.offsetLeft, oy = w.el.offsetTop; raise(w);
    track(e, function(b){ w.el.style.left = Math.max(0, ox + b.x - a.x) + "px"; w.el.style.top = Math.max(0, oy + b.y - a.y) + "px"; }, function(){});
  }
  function wmMenu(at){
    menu.innerHTML = "";
    function item(text, fn, cls){ const b = document.createElement("button"); b.textContent = text; if (cls) b.className = cls; b.addEventListener("click", function(){ menu.classList.remove("open"); fn(); }); menu.appendChild(b); }
    function rule(){ menu.appendChild(document.createElement("hr")); }
    item("New", function(){ setPending({ op: "new", hint: "New: 端末を開く範囲をドラッグ" }); });
    item("Reshape", function(){ setPending({ op: "reshape", hint: "Reshape: 形を変える窓をクリック" }); });
    item("Move", function(){ setPending({ op: "move", hint: "Move: 窓をつかんで動かす" }); });
    item("Delete", function(){ setPending({ op: "delete", hint: "Delete: 閉じる窓をクリック" }); });
    item("Hide", function(){ setPending({ op: "hide", hint: "Hide: 隠す窓をクリック" }); });
    const hidden = Object.keys(wins).filter(function(id){ return wins[id].hidden; });
    if (hidden.length) rule();
    hidden.forEach(function(id){ item(wins[id].title.textContent, function(){ raise(wins[id]); }); });
    if (Object.keys(apps).length) rule();
    Object.keys(apps).forEach(function(id){ item(apps[id].title, function(){ launch(id); }); });
    rule();
    SCREENS.forEach(function(nm, i){ item("画面 " + nm + (i === screen ? " ●" : ""), function(){ screen = i; vis(); }, i === screen ? "cur" : ""); });
    rule(); item("再起動", start);
    menu.classList.add("open", "at");
    menu.style.left = Math.max(4, Math.min(root.clientWidth - 198, at.x)) + "px"; menu.style.top = Math.max(4, at.y) + "px";
  }
  root.addEventListener("pointerdown", function(e){
    if (menu.contains(e.target)) return;
    if (menu.classList.contains("open") && !e.target.closest(".start,.zapp-wmb")) menu.classList.remove("open");
    if (!pending) return;
    e.preventDefault(); e.stopPropagation();
    if (e.button !== 0){ setPending(null); return; }
    const box = e.target.closest(".zapp-win"), id = box && Object.keys(wins).filter(function(k){ return wins[k].el === box; })[0], op = pending.op;
    if (op === "new"){ setPending(null); sweep(e, function(r){ const tid = "term:" + (++termN); terminal(tid, "端末 " + termN); place(wins[tid], r); }); }
    else if (op === "sweep"){ const w = pending.win; setPending(null); sweep(e, function(r){ place(w, r); raise(w); }); }
    else if (!id) setPending(null);
    else if (op === "delete"){ setPending(null); winClose(id); }
    else if (op === "hide"){ setPending(null); wins[id].hidden = true; wins[id].el.classList.remove("top"); vis(); }
    else if (op === "reshape") setPending({ op: "sweep", win: wins[id], hint: "Reshape: 新しい範囲をドラッグ" });
    else if (op === "move"){ setPending(null); dragWin(wins[id], e); }
  }, true);
  root.addEventListener("contextmenu", function(e){
    if (wm !== "w9wm" || e.target.closest(".zapp-win")) return;
    e.preventDefault(); wmMenu(pt(e));
  });
  root.addEventListener("auxclick", function(e){ if (wm === "w9wm" && e.button === 1 && !e.target.closest(".zapp-win")){ e.preventDefault(); wmMenu(pt(e)); } });
  el.querySelector(".zapp-wmb").addEventListener("click", function(){
    if (menu.classList.contains("open")) menu.classList.remove("open"); else wmMenu({ x: root.clientWidth - 200, y: 44 });
  });

  /* ── デスクトップ (desktop 拡張) ── */
  function shellStart(name){
    root.classList.add("shell"); task.querySelector(".start").textContent = name; refreshShell();
  }
  function refreshShell(){
    desk.innerHTML = ""; menu.innerHTML = "";
    Object.keys(apps).forEach(function(id){
      const a = apps[id], ic = document.createElement("button"), mi = document.createElement("button"), g = document.createElement("i"), t = document.createElement("span");
      g.textContent = a.title.charAt(0); t.textContent = a.title; ic.appendChild(g); ic.appendChild(t); mi.textContent = a.title;
      ic.addEventListener("click", function(){ launch(id); });
      mi.addEventListener("click", function(){ menu.classList.remove("open"); launch(id); });
      desk.appendChild(ic); menu.appendChild(mi);
    });
    const hr = document.createElement("hr"), rb = document.createElement("button"); rb.textContent = "再起動";
    rb.addEventListener("click", function(){ menu.classList.remove("open"); start(); });
    menu.appendChild(hr); menu.appendChild(rb); refreshTask();
  }
  function launch(id){
    const a = apps[id]; if (!a) return;
    if (a.kind === "page"){ const w = winOpen("app:" + id, a.title, 440, 340); (function go(url){ render(w.body, url, go); })(a.target); }
    else if (a.kind === "terminal") terminal("app:" + id, a.title);
    else {
      const r = app.run(a.target, {}); applyUi(r.ui);
      if (!r.ok || r.output.trim()){
        const w = winOpen("out:" + id, a.title, 380, 220); w.body.innerHTML = "";
        const p = document.createElement("pre"); p.className = r.ok ? "" : "err"; p.textContent = (r.output + "\n" + r.errors.join("\n")).trim(); w.body.appendChild(p);
      }
      if (hooks.onRun) hooks.onRun(a.target, r, app);
    }
  }
  /* 端末: 打った Bada を、アプリと同じセッションでそのまま実行する */
  function terminal(id, title){
    const fresh = !wins[id], w = winOpen(id, title, 460, 300); if (!fresh) return;
    const o = document.createElement("div"), row = document.createElement("div"), inp = document.createElement("input");
    o.className = "zapp-term-o"; row.className = "zapp-term-i"; row.textContent = "bada>"; inp.spellcheck = false; inp.setAttribute("aria-label", "Bada の入力");
    row.appendChild(inp); w.body.appendChild(o); w.body.appendChild(row);
    function put(text, cls){ const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = text; o.appendChild(d); }
    put("Bada 端末。アプリと同じセッションにつながっています。例: print(len(tuplespace))");
    inp.addEventListener("keydown", function(e){
      if (e.key !== "Enter" || !inp.value.trim()) return;
      const src = inp.value; inp.value = ""; put("bada> " + src, "in");
      const r = app.eval(src);
      if (r.output.trim()) put(r.output.trim());
      if (r.errors.length) put(r.errors.join("\n"), "er");
      applyUi(r.ui); raise(w); w.body.scrollTop = w.body.scrollHeight; inp.focus();
      if (hooks.onRun) hooks.onRun("(端末)", r, app);
    });
  }
  function winOpen(id, title, wd, ht){
    let w = wins[id];
    if (!w){
      const box = document.createElement("div"), bar = document.createElement("div"), tt = document.createElement("span"), mx = document.createElement("button"), x = document.createElement("button"), body = document.createElement("div");
      box.className = "zapp-win"; bar.className = "zapp-win-t"; body.className = "zapp-win-b zapp-page"; x.textContent = "×"; x.title = "閉じる"; x.className = "x"; mx.textContent = "□"; mx.title = "最大化 / 元に戻す";
      mx.addEventListener("click", function(){ box.classList.toggle("max"); });
      bar.appendChild(tt); bar.appendChild(mx); bar.appendChild(x); box.appendChild(bar); box.appendChild(body); root.appendChild(box);
      w = wins[id] = { el: box, title: tt, body: body };
      box.style.left = (16 + (spawn % 5) * 26) + "px"; box.style.top = ((root.classList.contains("shell") ? 124 : 96) + (spawn % 5) * 26) + "px"; spawn++;
      x.addEventListener("click", function(){ winClose(id); });
      box.addEventListener("pointerdown", function(){ raise(w); });
      bar.addEventListener("pointerdown", function(e){
        if (e.target === x || e.target === mx || box.classList.contains("max")) return;
        const sx = e.clientX, sy = e.clientY, ox = box.offsetLeft, oy = box.offsetTop; bar.setPointerCapture(e.pointerId);
        function mv(ev){
          box.style.left = Math.max(0, Math.min(root.clientWidth - 60, ox + ev.clientX - sx)) + "px";
          box.style.top = Math.max(0, oy + ev.clientY - sy) + "px";
        }
        function up(){ bar.removeEventListener("pointermove", mv); bar.removeEventListener("pointerup", up); bar.removeEventListener("pointercancel", up); }
        bar.addEventListener("pointermove", mv); bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
      });
    }
    w.title.textContent = title;
    w.el.style.width = Math.max(160, Math.min(900, +wd || 340)) + "px"; w.el.style.height = Math.max(90, Math.min(700, +ht || 220)) + "px";
    raise(w); return w;
  }
  function winClose(id){ if (wins[id]){ wins[id].el.remove(); delete wins[id]; refreshTask(); } }
  function applyUi(list){
    (list || []).forEach(function(c){
      const a = c.args, w = wins[a[0]];
      if (c.cmd === "window") winOpen(a[0], a[1], a[2], a[3]);
      else if (c.cmd === "shell") shellStart(a[0]);
      else if (c.cmd === "wm") setWm(a[0]);
      else if (c.cmd === "app"){ apps[a[0]] = { title: a[1], kind: a[2], target: a[3] }; if (root.classList.contains("shell")) refreshShell(); }
      else if (c.cmd === "launch") launch(a[0]);
      else if (c.cmd === "toast"){
        const t = document.createElement("div"); t.className = "zapp-toast"; t.textContent = a[0]; root.appendChild(t);
        setTimeout(function(){ t.remove(); }, 3200);
      }
      else if (!w) return;
      else if (c.cmd === "line"){ const d = document.createElement("div"); d.className = "ln"; d.textContent = a[1]; w.body.appendChild(d); w.body.scrollTop = w.body.scrollHeight; }
      else if (c.cmd === "clear") w.body.innerHTML = "";
      else if (c.cmd === "page") (function go(url){ render(w.body, url, go); })(a[1]);
      else if (c.cmd === "move"){ w.el.style.left = Math.max(0, +a[1] || 0) + "px"; w.el.style.top = Math.max(0, +a[2] || 0) + "px"; }
      else if (c.cmd === "close") winClose(a[0]);
    });
    if (hooks.onWindows) hooks.onWindows(Object.keys(wins));
  }

  /* 一枚のページを取得して container に描く。主画面もウィンドウも同じ */
  function render(container, url, go){
    const meta = app.navigate(url), inputs = {};
    container.innerHTML = "";
    zappBlocks(meta.body).forEach(function(b){
      let n;
      if (b.t === "h1" || b.t === "h2" || b.t === "p"){ n = document.createElement(b.t); n.textContent = b.text; }
      else if (b.t === "link"){
        n = document.createElement("a"); n.textContent = "→ " + b.text;
        n.addEventListener("click", function(){ go(zappResolve(app.manifest, url, b.href)); });
      }
      else if (b.t === "input"){
        n = document.createElement("div"); const lab = document.createElement("label"), inp = document.createElement("input");
        lab.textContent = b.text; inp.value = b.value; inputs[b.name] = b.value;
        inp.addEventListener("input", function(){ inputs[b.name] = inp.value; });
        n.appendChild(lab); n.appendChild(inp);
      }
      else if (b.t === "run"){
        n = document.createElement("div"); const bt = document.createElement("button"), out = document.createElement("pre");
        bt.className = "run"; bt.textContent = b.text; out.style.display = "none";
        bt.addEventListener("click", function(){
          bt.disabled = true; out.style.display = ""; out.className = ""; out.textContent = "実行中…";
          setTimeout(function(){
            const r = app.run(b.file, inputs), text = (r.output + (r.errors.length ? "\n" + r.errors.join("\n") : "")).trim();
            out.className = r.ok ? "" : "err";
            out.textContent = text || (r.ui.length ? "(ウィンドウに出力)" : "(出力なし)");
            bt.disabled = false; applyUi(r.ui); if (hooks.onRun) hooks.onRun(b.file, r, app);
          }, 20);
        });
        n.appendChild(bt); n.appendChild(out);
      }
      container.appendChild(n);
    });
    return meta;
  }
  function show(url, push){
    const meta = render(page, url, function(to){ show(to, true); });
    if (push){ hist.length = pos + 1; hist.push(url); pos = hist.length - 1; }
    addr.value = url;
    q('[data-a="back"]').disabled = pos <= 0; q('[data-a="fwd"]').disabled = pos >= hist.length - 1;
    sec.innerHTML = meta.status === 200
      ? "<b>200 zone-delivered</b> · ノード " + zappEsc(meta.node) + " · 経路 " + zappEsc(meta.route) + " · Jones 鍵 " + zappEsc(meta.joneskey) + " · AEAD タグ " + zappEsc(meta.tag)
      : '<b class="bad">' + (meta.status || "起動失敗") + "</b>" + (meta.node ? " · ノード " + zappEsc(meta.node) : "");
    if (hooks.onNavigate) hooks.onNavigate(meta, app);
  }
  function start(){
    hist.length = 0; pos = -1; Object.keys(wins).forEach(winClose); Object.keys(apps).forEach(function(k){ delete apps[k]; });
    root.classList.remove("shell"); menu.classList.remove("open"); setPending(null); screen = 0; termN = 0; setWm("w9wm");
    if (app.boot()){ show(app.home(), true); applyUi(app.bootUi); }
    else { sec.innerHTML = '<b class="bad">起動失敗</b>'; page.innerHTML = ""; const p = document.createElement("pre"); p.className = "err"; p.textContent = app.bootError; page.appendChild(p); if (hooks.onNavigate) hooks.onNavigate({ status: 0 }, app); }
  }
  q(".zapp-bar").addEventListener("click", function(e){
    const a = e.target.getAttribute && e.target.getAttribute("data-a");
    if (a === "back" && pos > 0){ pos--; show(hist[pos], false); }
    else if (a === "fwd" && pos < hist.length - 1){ pos++; show(hist[pos], false); }
    else if (a === "reload" && pos >= 0) show(hist[pos], false);
    else if (a === "go") show(addr.value.trim(), true);
    else if (a === "reboot") start();
  });
  task.querySelector(".start").addEventListener("click", function(){
    if (menu.classList.contains("at")){ menu.classList.remove("open", "at"); menu.style.left = ""; menu.style.top = ""; refreshShell(); }
    menu.classList.toggle("open");
  });
  setInterval(function(){ if (root.isConnected && root.classList.contains("shell")) refreshTask(); }, 30000);
  addr.addEventListener("keydown", function(e){ if (e.key === "Enter") show(addr.value.trim(), true); });
  start();
  app.show = function(url){ show(url, true); };
  app.applyUi = applyUi;
  return app;
}
const ZAPP = { create: zappCreate, check: zappCheck, blocks: zappBlocks, manifest: zappManifest, exportHtml: zappExport, desktopKit: zappDesktopKit, mount: zappMount,
               host: mostikHost, libs: ZAPP_LIBS, css: ZAPP_CSS, url: zappUrl, resolve: zappResolve, uiParse: zappUiParse };
if (typeof window !== "undefined") window.ZAPP = ZAPP;
