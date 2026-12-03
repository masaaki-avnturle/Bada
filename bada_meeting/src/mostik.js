/*
 * mostik.js — Mostik (橋): 文字を使わない交信と、プランナーからエンジニアへの製作の橋渡し
 *
 * 1. 思念波 (文字を使わない交信)
 *    コンピュータどうしが文章を送り合うのをやめ、数値だけを送る。受け取った側が、自分の中で文章に戻す。
 *      ・議題     = [分野の番号, 対応環境のビット列, 期限 (0.1 週単位)]
 *      ・役割の発言 = [役割, 種類, 通し番号, 発言文の SHA-256 の先頭 4 バイト]  (受け取った側が同じ発言を自分で作って照合する)
 *      ・人の意思  = [意思の番号, 数値]  (賛成・反対・期限を n 週間に、など決まった一覧から選ぶ)
 *    電文の形は Bada Telegraph の会議パケットと同じ (telegraph.js)。
 *    これは「思うだけで伝わる」ことの模擬であり、脳波や思考を読み取るものではない。送っているのは数値の列で、
 *    一覧に無い自由な文章は送れない。
 *
 * 2. 製作 (プランナー → エンジニア)
 *    会議が決定したあと、プランナーが製作を指示し、エンジニアが次を作って納品する。
 *      ・アプリ本体 (自己完結の HTML。決定した機能を一覧にした記録アプリの雛形)
 *      ・ビルド一式: Android (APK)・Windows 10 / 11 (EXE)・Ubuntu (AppImage / deb) を GitHub Actions で作るための設定
 *      ・論文 (Markdown と LaTeX)
 *    APK や EXE そのものは、このアプリの中ではコンパイルできない。ビルド一式を GitHub のリポジトリに置き、
 *    Actions を実行すると作られる (このリポジトリのアプリと同じ手順)。
 */
(function (global) {
  "use strict";
  var req = function (g, f) { return global[g] || (typeof require !== "undefined" ? require(f) : null); };
  var Tg = req("BadaTelegraph", "./telegraph.js"), Ag = req("BadaAgents", "./agents.js"), E = req("BadaGPTEngine", "../../bada_gpt/src/engine.js");
  var hash4 = function (text) { return E.sha256(text).slice(0, 4); };

  /* ───────────── 思念波: 議題 ───────────── */
  // 分野ごとの合い言葉 (agents.js の分野判定が、その分野だけに当たる語)
  var DOMAIN_WORDS = ["チャット", "通販", "予約", "学習", "健康", "業務", "ゲーム", "道具"];
  var DOMAIN_NAMES = ["メッセージング", "販売・注文", "予約・日程", "学習", "健康記録", "業務管理", "ゲーム", "一般"];
  var PLATFORMS = ["Android", "iOS", "Windows", "Linux", "Web"];
  // 文章の議題 → 数値 (分野・対応環境・期限)
  function agendaSpec(text) {
    var d = DOMAIN_NAMES.indexOf(Ag.domainOf(text).name), pf = Ag.platformsOf(text), dl = Ag.deadlineOf(text), bits = 0;
    PLATFORMS.forEach(function (p, i) { if (pf.indexOf(p) >= 0) bits |= 1 << i; });
    return { domain: d < 0 ? 7 : d, platforms: bits, deadline10: dl === null ? 0 : Math.max(1, Math.min(65535, Math.round(dl * 10))) };
  }
  // 数値 → 文章 (全端末で同じ文章になる)
  function agendaText(spec) {
    var pf = PLATFORMS.filter(function (p, i) { return spec.platforms & (1 << i); });
    return DOMAIN_WORDS[spec.domain] + "のアプリを、" + pf.join("・") + " 向けに" + (spec.deadline10 ? "、" + spec.deadline10 / 10 + " 週間で" : "") + "作る";
  }
  function canonicalAgenda(text) { return agendaText(agendaSpec(text)); }

  /* ───────────── 思念波: 人の意思 ───────────── */
  var INTENTS = [
    { text: "賛成です" }, { text: "反対です" }, { text: "もう少し詳しくお願いします" }, { text: "範囲を絞りましょう" },
    { text: "リスクを確認しましょう" }, { text: "了解しました" }, { text: "確認します" }, { text: "ありがとうございます" },
    { text: "期限を {n} 週間にしましょう", value: true }
  ];
  function intentText(code, value) { var it = INTENTS[code]; return it ? it.text.replace("{n}", String(value / 10)) : null; }
  // 文章 → [意思の番号, 数値]。一覧に無ければ null
  function intentOf(text) {
    var t = String(text).trim(), i;
    for (i = 0; i < INTENTS.length; i++) if (!INTENTS[i].value && INTENTS[i].text === t) return [i, 0];
    var d = Ag.directive(t);
    return d ? [8, Math.max(1, Math.min(65535, Math.round(d.deadline_weeks * 10)))] : null;
  }

  /* ───────────── 思念波: 符号化と復号 ───────────── */
  var b64 = function (bytes) { var s = ""; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s); };
  var unb64 = function (str) { var s = atob(str), out = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
  var u16 = function (v) { return [v >> 8 & 255, v & 255]; };
  // 発言 m → 文字を含まない電文 {w: base64}。送れないもの (一覧に無い自由な文章) は null
  function pack(m) {
    var body;
    if (m.kind === "agenda") { var s = agendaSpec(m.text); body = [0xA0, s.domain, s.platforms].concat(u16(s.deadline10)); }
    else if (m.kind === "comment") { var it = intentOf(m.text); if (!it) return null; body = [0xA1, it[0]].concat(u16(it[1])); }
    else body = Array.from(hash4(m.text));
    return { w: b64(Tg.encodeMessage({ seq: m.seq || 0, role: m.role, kind: m.kind, text: "" }, true, body)[0]) };
  }
  // 電文 → 発言。役割の発言は、自分の議事録から同じ発言を作ってハッシュを照合する。合わなければ null
  function unpack(obj, meeting) {
    var p; try { p = Tg.decodePacket(unb64(obj.w)); } catch (e) { return null; }
    if (!p) return null;
    var b = p.body, m = { role: p.role, kind: p.kind, data: {} };
    if (obj.seq !== undefined) m.seq = obj.seq;
    if (p.kind === "agenda") {
      if (b.length !== 5 || b[0] !== 0xA0 || b[1] >= DOMAIN_WORDS.length) return null;
      m.text = agendaText({ domain: b[1], platforms: b[2], deadline10: b[3] << 8 | b[4] }); return m;
    }
    if (p.kind === "comment") {
      if (b.length !== 4 || b[0] !== 0xA1) return null;
      m.text = intentText(b[1], b[2] << 8 | b[3]); return m.text ? m : null;
    }
    var d = meeting.next(p.role, true);
    if (!d || d.kind !== p.kind || b.length !== 4 || !Array.from(hash4(d.text)).every(function (x, i) { return x === b[i]; })) return null;
    return Object.assign(m, d);
  }

  /* ───────────── 成果物: ZIP (無圧縮) ───────────── */
  var CRC = (function () { var t = [], n, k, c; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
  function crc32(bytes) { var c = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  // files = {パス: 文字列}。日時は固定 (同じ内容なら同じ ZIP になる)
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    var put = function (arr, v, n) { for (var i = 0; i < n; i++) arr.push(v >>> (8 * i) & 255); };
    Object.keys(files).sort().forEach(function (name) {
      var nb = enc.encode(name), data = enc.encode(files[name]), crc = crc32(data), h = [], c = [];
      put(h, 0x04034b50, 4); put(h, 20, 2); put(h, 0x0800, 2); put(h, 0, 2); put(h, 0, 2); put(h, 0x21, 2); put(h, crc, 4); put(h, data.length, 4); put(h, data.length, 4); put(h, nb.length, 2); put(h, 0, 2);
      put(c, 0x02014b50, 4); put(c, 20, 2); put(c, 20, 2); put(c, 0x0800, 2); put(c, 0, 2); put(c, 0, 2); put(c, 0x21, 2); put(c, crc, 4); put(c, data.length, 4); put(c, data.length, 4);
      put(c, nb.length, 2); put(c, 0, 2); put(c, 0, 2); put(c, 0, 2); put(c, 0, 2); put(c, 0, 4); put(c, offset, 4);
      parts.push(Uint8Array.from(h), nb, data); central.push(Uint8Array.from(c), nb);
      offset += h.length + nb.length + data.length;
    });
    var csize = central.reduce(function (s, x) { return s + x.length; }, 0), end = [];
    put(end, 0x06054b50, 4); put(end, 0, 2); put(end, 0, 2); put(end, central.length / 2, 2); put(end, central.length / 2, 2); put(end, csize, 4); put(end, offset, 4); put(end, 0, 2);
    var all = parts.concat(central, [Uint8Array.from(end)]), out = new Uint8Array(all.reduce(function (s, x) { return s + x.length; }, 0)), o = 0;
    all.forEach(function (x) { out.set(x, o); o += x.length; });
    return out;
  }

  /* ───────────── 成果物: アプリ本体 (雛形) ───────────── */
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function planOf(meeting) {
    var find = function (kinds) { for (var i = meeting.msgs.length - 1; i >= 0; i--) if (kinds.indexOf(meeting.msgs[i].kind) >= 0) return meeting.msgs[i]; return null; };
    var p = find(["propose", "revise"]), e = find(["estimate"]), s = find(["schedule"]);
    if (!p || !e || !s || !meeting.decided()) return null;
    return { agenda: meeting.msgs[0].text, domain: p.data.domain, target: p.data.target, value: p.data.value, kpi: p.data.kpi, platforms: p.data.platforms,
             features: p.data.features, later: p.data.later, stack: e.data.stack, entities: e.data.entities, estimate: e.data.estimate, team: e.data.team,
             milestones: s.data.milestones, total_weeks: s.data.total_weeks, risks: s.data.risks };
  }
  function slug(plan) { return "bada-" + ["messaging", "shop", "booking", "learning", "health", "office", "game", "tool"][Math.max(0, DOMAIN_NAMES.indexOf(plan.domain))]; }
  function appHtml(plan) {
    var title = plan.domain + "アプリ", data = JSON.stringify({ features: plan.features.map(function (f) { return f.name; }), later: plan.later.map(function (f) { return f.name; }), entity: plan.entities[0] || "Item" }).replace(/</g, "\\u003c");
    return ["<!doctype html>", '<html lang="ja">', "<head>", '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', "<title>" + esc(title) + "</title>", "<style>",
      "  :root { --bg:#0f1218; --panel:#171c27; --line:#2a3348; --fg:#e8ebf2; --mut:#93a0b8; --acc:#7ab0ff; }",
      "  * { box-sizing: border-box; } body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.6 system-ui, sans-serif; }",
      "  main { max-width: 760px; margin: 0 auto; padding: 16px; } h1 { font-size: 20px; margin: 8px 0; } h2 { font-size: 15px; color: var(--mut); margin: 20px 0 8px; }",
      "  input, select, button, textarea { font: inherit; color: var(--fg); background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; }",
      "  form { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } form > * { min-width: 0; width: 100%; } form .wide { grid-column: 1 / -1; } button.primary { background: var(--acc); color: #071224; border: 0; font-weight: 600; }",
      "  ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; } li { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }",
      "  li .t { font-weight: 600; } li .m { color: var(--mut); font-size: 13px; flex: 1 1 200px; } .note { color: var(--mut); font-size: 12px; }",
      "</style>", "</head>", "<body>", "<main>", "<h1>" + esc(title) + "</h1>",
      '<p class="note">' + esc(plan.value) + "。会議の決定から作った雛形です: 記録の追加・検索・状態の変更・保存 (この端末の中) ができます。下の一覧にある機能そのものは、まだ実装されていません。</p>",
      "<h2>記録を追加</h2>", '<form id="f">', '<input id="title" placeholder="名前" required aria-label="名前">', '<select id="feature" aria-label="関係する機能"></select>',
      '<textarea id="memo" class="wide" rows="2" placeholder="メモ" aria-label="メモ"></textarea>', '<button class="primary wide">追加</button>', "</form>",
      "<h2>記録</h2>", '<input id="q" type="search" placeholder="検索" aria-label="検索" style="width:100%;margin-bottom:8px">', '<ul id="list"></ul>', '<p class="note" id="count"></p>',
      "<h2>初版の機能 (会議の決定)</h2>", '<ul id="features"></ul>', "<h2>次期に回した機能</h2>", '<ul id="later"></ul>', "</main>", "<script>", '"use strict";',
      "var PLAN = " + data + ', KEY = "' + slug(plan) + ':records", items = [];',
      "try { items = JSON.parse(localStorage.getItem(KEY) || \"[]\"); } catch (e) { items = []; }",
      "function $(id) { return document.getElementById(id); }",
      "function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { } }",
      "function row(text, cls) { var s = document.createElement(\"span\"); s.className = cls; s.textContent = text; return s; }",
      "function render() {",
      "  var q = $(\"q\").value.trim().toLowerCase(), list = $(\"list\"), shown = 0; list.textContent = \"\";",
      "  items.forEach(function (it, i) {",
      "    if (q && (it.title + \" \" + it.memo + \" \" + it.feature).toLowerCase().indexOf(q) < 0) return;",
      "    var li = document.createElement(\"li\"); shown++;",
      "    li.appendChild(row(it.title, \"t\")); li.appendChild(row(it.feature + (it.memo ? \" — \" + it.memo : \"\"), \"m\"));",
      "    var done = document.createElement(\"button\"); done.textContent = it.done ? \"済み\" : \"未了\"; done.onclick = function () { it.done = !it.done; save(); render(); }; li.appendChild(done);",
      "    var del = document.createElement(\"button\"); del.textContent = \"削除\"; del.onclick = function () { items.splice(i, 1); save(); render(); }; li.appendChild(del);",
      "    list.appendChild(li);",
      "  });",
      "  $(\"count\").textContent = shown + \" 件 (全 \" + items.length + \" 件)\";",
      "}",
      "function fill(id, names) { names.forEach(function (n) { var li = document.createElement(\"li\"); li.textContent = n; $(id).appendChild(li); }); if (!names.length) { var li = document.createElement(\"li\"); li.textContent = \"なし\"; $(id).appendChild(li); } }",
      "PLAN.features.forEach(function (n) { var o = document.createElement(\"option\"); o.textContent = n; $(\"feature\").appendChild(o); });",
      "fill(\"features\", PLAN.features); fill(\"later\", PLAN.later);",
      "$(\"f\").addEventListener(\"submit\", function (e) { e.preventDefault(); items.unshift({ title: $(\"title\").value.trim(), feature: $(\"feature\").value, memo: $(\"memo\").value.trim(), done: false }); $(\"title\").value = \"\"; $(\"memo\").value = \"\"; save(); render(); });",
      "$(\"q\").addEventListener(\"input\", render); render();", "</" + "script>", "</body>", "</html>", ""].join("\n");
  }
  // 生成 AI などが作った HTML が、アプリ本体として使えるかの検査。{ok, problems[]}
  function verifyApp(html, plan, checkScript) {
    var problems = [], t = String(html || "");
    if (t.length < 300 || t.length > 400000) problems.push("大きさが範囲外 (" + t.length + " 文字)");
    if (!/<!doctype html>/i.test(t) || !/<\/html>\s*$/i.test(t)) problems.push("完結した HTML 文書ではない");
    if (/(src|href)\s*=\s*["']?\s*(https?:)?\/\//i.test(t) || /@import|\bimport\s*\(|\bfetch\s*\(|XMLHttpRequest|WebSocket/i.test(t)) problems.push("外部の資源や通信を使っている (自己完結でない)");
    var missing = plan.features.filter(function (f) { return t.indexOf(f.name) < 0; });
    if (missing.length) problems.push("決定した機能の名前が無い: " + missing.map(function (f) { return f.name; }).join("、"));
    var scripts = t.match(/<script[^>]*>([\s\S]*?)<\/script>/gi) || [];
    if (!scripts.length) problems.push("スクリプトが無い");
    if (checkScript) scripts.forEach(function (s) { var err = checkScript(s.replace(/^<script[^>]*>/i, "").replace(/<\/script>$/i, "")); if (err) problems.push("スクリプトの構文エラー: " + err); });
    return { ok: !problems.length, problems: problems };
  }

  /* ───────────── 成果物: ビルド一式 ───────────── */
  function kitFiles(plan, html) {
    var id = slug(plan), name = id.replace(/(^|-)([a-z])/g, function (m, a, b) { return b.toUpperCase(); }), pkg = "io.github.badameeting." + id.replace(/-/g, "");
    var workflow = ["name: Build " + name + " (Android APK + Windows EXE + Ubuntu)", "", "on:", "  workflow_dispatch:", "  push:", "    branches: ['**']", "", "permissions:", "  contents: read", "", "jobs:",
      "  android-apk:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: actions/setup-java@v4", "        with:", "          distribution: temurin", "          java-version: '17'",
      "      - uses: actions/setup-node@v4", "        with:", "          node-version: 20", "      - name: Set up Android SDK", "        uses: android-actions/setup-android@v3", "        with:", "          packages: ''",
      "      - name: Install Android SDK packages (+ accept licenses)", "        run: |", "          yes | sdkmanager --licenses > /dev/null 2>&1 || true", '          sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.2"',
      "      - name: Pin Gradle 7.6.4 (cordova-android 12 requires Gradle 7.x)", "        run: |", '          curl -sSL https://services.gradle.org/distributions/gradle-7.6.4-bin.zip -o "$HOME/gradle.zip"', '          unzip -q "$HOME/gradle.zip" -d "$HOME/gradle-dist"',
      '          echo "$HOME/gradle-dist/gradle-7.6.4/bin" >> "$GITHUB_PATH"', '          echo "CORDOVA_ANDROID_GRADLE_DISTRIBUTION_URL=https://services.gradle.org/distributions/gradle-7.6.4-bin.zip" >> "$GITHUB_ENV"',
      "      - name: Build debug APK (Cordova, pinned versions)", "        run: |", "          set -e", "          npm install -g cordova@12.0.0", "          cordova create cordova-build " + pkg + " " + name, "          rm -rf cordova-build/www && mkdir cordova-build/www",
      "          cp index.html cordova-build/www/index.html", "          cp app/cordova/config.xml cordova-build/config.xml", "          cd cordova-build", "          cordova platform add android@12.0.1", "          cordova build android",
      "      - uses: actions/upload-artifact@v4", "        with:", "          name: " + id + "-android", "          path: cordova-build/platforms/android/app/build/outputs/apk/debug/*.apk", "",
      "  windows-exe:", "    runs-on: windows-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: actions/setup-node@v4", "        with:", "          node-version: 20",
      "      - name: Prepare www", "        shell: bash", "        run: mkdir -p app/www && cp index.html app/www/index.html", "      - name: Build Windows EXE (Electron)", "        working-directory: app/electron", "        run: |", "          npm install", "          npm run dist",
      "      - uses: actions/upload-artifact@v4", "        with:", "          name: " + id + "-windows", "          path: app/electron/dist/*.exe", "",
      "  linux-app:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: actions/setup-node@v4", "        with:", "          node-version: 20",
      "      - name: Prepare www", "        run: mkdir -p app/www && cp index.html app/www/index.html", "      - name: Build Ubuntu AppImage + deb (Electron)", "        working-directory: app/electron", "        run: |", "          npm install", "          npm run dist:linux",
      "      - uses: actions/upload-artifact@v4", "        with:", "          name: " + id + "-linux", "          path: |", "            app/electron/dist/*.AppImage", "            app/electron/dist/*.deb", ""].join("\n");
    var config = ["<?xml version='1.0' encoding='utf-8'?>", '<widget id="' + pkg + '" version="1.0.0" xmlns="http://www.w3.org/ns/widgets">', "  <name>" + name + "</name>", "  <description>" + esc(plan.domain + "アプリ — " + plan.value) + "</description>",
      '  <content src="index.html" />', '  <preference name="android-minSdkVersion" value="24" />', '  <preference name="BackgroundColor" value="0xff0f1218" />', "</widget>", ""].join("\n");
    var pkgJson = JSON.stringify({ name: id, productName: name, version: "1.0.0", description: plan.domain + " app generated by a Bada Meeting", author: { name: "Bada Meeting", email: "noreply@example.com" }, license: "MIT", homepage: "https://github.com/", main: "main.js",
      scripts: { start: "electron .", dist: "electron-builder --win --x64", "dist:linux": "electron-builder --linux --x64" }, devDependencies: { electron: "^31.0.0", "electron-builder": "^24.13.3" },
      build: { appId: pkg, productName: name, publish: null, files: ["main.js", "preload.js", "package.json"], extraResources: [{ from: "../www", to: "www" }], directories: { output: "dist" },
        win: { target: ["nsis", "portable"], artifactName: name + "-${version}-${arch}.${ext}" }, nsis: { oneClick: false, allowToChangeInstallationDirectory: true }, portable: { artifactName: name + "-${version}-portable.${ext}" },
        linux: { target: ["AppImage", "deb"], category: "Utility", artifactName: name + "-${version}-${arch}.${ext}", maintainer: "bada-meeting" } } }, null, 2) + "\n";
    var main = ['const { app, BrowserWindow } = require("electron");', 'const path = require("path");', "", "function indexPath() {", '  return app.isPackaged ? path.join(process.resourcesPath, "www", "index.html") : path.join(__dirname, "..", "www", "index.html");', "}", "",
      "function createWindow() {", "  const win = new BrowserWindow({", '    width: 900, height: 760, backgroundColor: "#0f1218", title: "' + name + '",', '    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, "preload.js") }', "  });",
      "  win.setMenuBarVisibility(false);", '  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));', '  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("file://")) e.preventDefault(); });', "  win.loadFile(indexPath());", "}", "",
      "app.whenReady().then(createWindow);", 'app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });', ""].join("\n");
    var readme = ["# " + name, "", plan.domain + "アプリ。Bada 思念会議の決定から作られたビルド一式です。", "", "## 作り方", "", "1. このフォルダの中身を GitHub のリポジトリに置く", "2. Actions タブで **Build " + name + "** を実行する (push でも走る)",
      "3. 実行結果の Artifacts から受け取る: `" + id + "-android` (APK) / `" + id + "-windows` (EXE) / `" + id + "-linux` (AppImage・deb)", "", "ブラウザで試すだけなら `index.html` を開きます。", "",
      "APK はデバッグ署名、EXE はコード署名なしです。配る前に、`app/electron/package.json` の `homepage` と `author` を自分のものに書き換えてください。", ""].join("\n");
    return { "index.html": html, "app/cordova/config.xml": config, "app/electron/package.json": pkgJson, "app/electron/main.js": main, "app/electron/preload.js": "/* 何も公開しない (contextIsolation の境界を保つための空のファイル) */\n",
             ".github/workflows/build.yml": workflow, ".gitignore": "app/www/\napp/electron/node_modules/\napp/electron/dist/\n", "README.md": readme };
  }

  /* ───────────── 成果物: 論文 ───────────── */
  function paper(plan, meeting, source) {
    var st = meeting.stats(), tex = function (s) { return String(s).replace(/([#$%&_{}])/g, "\\$1").replace(/→/g, "$\\to$"); };
    var title = plan.domain + "アプリの企画・設計・日程 — コンピュータ間の会議による決定の報告";
    var md = ["# " + title, "", "**作成**: Bada 思念会議 (企画・プランナー・アプリケーションエンジニアの 3 役) · **アプリ本体の作成元**: " + source, "",
      "## 要旨", "", "3 つの役割を持つコンピュータが、議題「" + plan.agenda.replace(/\n/g, " / ") + "」について会議を行い、初版の範囲・見積り・日程を決定した。本稿はその決定と根拠、会議の計測値、成果物を記録する。" +
      "見積りと日程は分野ごとの知識表と決まった計算式によるもので、実測にもとづく評価ではない。", "",
      "## 1. 企画", "", "- 分野: " + plan.domain, "- 対象: " + plan.target, "- 提供する価値: " + plan.value, "- 成功の指標: " + plan.kpi, "- 対応環境: " + plan.platforms.join("・"), "",
      "| 初版の機能 | 優先度 | 実装工数 (人週) |", "|:--|:--|:--|"].concat(plan.features.map(function (f) { return "| " + f.name + " | " + f.priority + " | " + f.weeks + " |"; }),
      ["", plan.later.length ? "次期に回した機能: " + plan.later.map(function (f) { return f.name; }).join("、") + "。" : "次期に回した機能は無い。", "",
       "## 2. 設計", "", "- クライアント: " + plan.stack.client, "- サーバー: " + plan.stack.server, "- 保存: " + plan.stack.db, "- 主なデータ: " + plan.entities.join("、"), "",
       "## 3. 見積りと日程", "", "実装 " + plan.estimate.impl + " 人週に、要件定義 15%・設計 15%・試験 25%・公開準備 5% を加えて合計 " + plan.estimate.person_weeks + " 人週。" + plan.team + " 人で " + plan.total_weeks + " 週間。", "",
       "| 工程 | 期間 (週) | 終了 (第 n 週) |", "|:--|:--|:--|"], plan.milestones.map(function (m) { return "| " + m.phase + " | " + m.weeks + " | " + m.end_week + " |"; }),
      ["", "## 4. リスクと対策", ""], plan.risks.map(function (r) { return "- " + r[0] + " → " + r[1]; }),
      ["", "## 5. 会議の計測", "", "発言 " + st.count + " 件。全体の情報量 H = " + st.H.toFixed(3) + " nat、議題とのずれの平均 D = " + st.mean_D.toFixed(3) + "、流れ F = " + st.flow.toFixed(4) + "、門を通らなかった発言 " + st.off_topic + " 件。", "",
       "## 6. 成果物", "", "- アプリ本体 (自己完結の HTML)", "- Android (APK)・Windows 10 / 11 (EXE)・Ubuntu (AppImage / deb) のビルド一式 (GitHub Actions で作る)", "- 本稿 (Markdown と LaTeX)", "",
       "## 7. 限界", "", "- アプリ本体は雛形であり、上の機能そのものの実装は含まない場合がある。", "- 見積りと日程は目安で、担当者による確認が必要である。", "- 会議の計測は語の分布の統計であり、発言の内容の正しさを評価するものではない。", ""]).join("\n");
    var texDoc = ["\\documentclass[11pt]{article}", "% 日本語の本文は LuaLaTeX + luatexja でコンパイルしてください", "\\usepackage{luatexja}", "\\usepackage{booktabs}", "\\title{" + tex(title) + "}", "\\author{Bada 思念会議}", "\\date{}", "\\begin{document}", "\\maketitle",
      "\\begin{abstract}", "3 つの役割を持つコンピュータが会議を行い、" + tex(plan.domain) + "アプリの初版の範囲・見積り・日程を決定した。見積りと日程は知識表と計算式によるもので、実測にもとづく評価ではない。", "\\end{abstract}",
      "\\section{企画}", "対象: " + tex(plan.target) + "。提供する価値: " + tex(plan.value) + "。成功の指標: " + tex(plan.kpi) + "。対応環境: " + tex(plan.platforms.join("・")) + "。",
      "\\begin{tabular}{lrr}", "\\toprule", "初版の機能 & 優先度 & 実装工数 (人週) \\\\", "\\midrule"].concat(plan.features.map(function (f) { return tex(f.name) + " & " + f.priority + " & " + f.weeks + " \\\\"; }),
      ["\\bottomrule", "\\end{tabular}", "\\section{設計}", tex(plan.stack.client) + "。サーバーは " + tex(plan.stack.server) + "、保存は" + tex(plan.stack.db) + "。",
       "\\section{見積りと日程}", "合計 " + plan.estimate.person_weeks + " 人週、" + plan.team + " 人で " + plan.total_weeks + " 週間。", "\\begin{tabular}{lrr}", "\\toprule", "工程 & 期間 (週) & 終了 (第 $n$ 週) \\\\", "\\midrule"],
      plan.milestones.map(function (m) { return tex(m.phase) + " & " + m.weeks + " & " + m.end_week + " \\\\"; }),
      ["\\bottomrule", "\\end{tabular}", "\\section{リスクと対策}", "\\begin{itemize}"], plan.risks.map(function (r) { return "\\item " + tex(r[0] + " → " + r[1]); }),
      ["\\end{itemize}", "\\section{会議の計測}", "発言 " + st.count + " 件、$H = " + st.H.toFixed(3) + "$ nat、$D = " + st.mean_D.toFixed(3) + "$、$F = " + st.flow.toFixed(4) + "$。",
       "\\section{限界}", "アプリ本体は雛形であり、見積りと日程は目安である。会議の計測は語の分布の統計であって、内容の正しさの評価ではない。", "\\end{document}", ""]).join("\n");
    return { md: md, tex: texDoc };
  }

  // 納品物をまとめる。appSource = {html, source} を渡すと、生成 AI が作ったアプリ本体を使う (検査は呼ぶ側で済ませる)
  function deliverables(meeting, appSource) {
    var plan = planOf(meeting); if (!plan) return null;
    var html = appSource ? appSource.html : appHtml(plan), source = appSource ? appSource.source : "同梱の雛形 (決まった規則で生成)";
    var p = paper(plan, meeting, source), files = kitFiles(plan, html);
    files["paper/paper.md"] = p.md; files["paper/paper.tex"] = p.tex;
    var z = zip(files);
    return { plan: plan, name: slug(plan), source: source, files: files, zip: z, sha256: E.hex(E.sha256(z)) };
  }

  global.BadaMostik = { DOMAIN_WORDS: DOMAIN_WORDS, DOMAIN_NAMES: DOMAIN_NAMES, PLATFORMS: PLATFORMS, INTENTS: INTENTS, agendaSpec: agendaSpec, agendaText: agendaText, canonicalAgenda: canonicalAgenda,
    intentOf: intentOf, intentText: intentText, pack: pack, unpack: unpack, b64: b64, unb64: unb64, crc32: crc32, zip: zip, planOf: planOf, appHtml: appHtml, verifyApp: verifyApp, kitFiles: kitFiles, paper: paper, deliverables: deliverables };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BadaMostik;
})(typeof window !== "undefined" ? window : globalThis);
