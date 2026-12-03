/*
 * studio-test.js — Bada 橋工房のテスト (Node で実行)
 *
 *   node bada_zone_studio/tools/studio-test.js
 *
 *   1. index.html は src/ から組み立て直したものと一致する
 *   2. 雛形 5 本がすべて検査に合格する
 *   3. 結合: 波束を zone:// で運んで橋を訓練し、思考が届く
 *   4. 結合: 改ざんされた波束は 409 で止まり、橋に届かない
 *   5. 拡張: 読み込み・文法規則・画面指示・自作拡張
 *   6. デスクトップ: 起動プログラム・アプリ登録・w9wm
 *   7. 誤りの検出 (構成・拡張・画面指示)
 *   8. 書き出し: 単体アプリは同じランタイムで動く / デスクトップ一式
 *   9. 工房: 拡張の入れ外しと読み込み順
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const B = require("./build.js"), ROOT = path.join(__dirname, "..");
let pass = 0, fail = 0;
function ok(c, name, detail){ if (c){ pass++; console.log("  ✓ " + name + (detail ? "  [" + detail + "]" : "")); } else { fail++; console.log("  ✗ " + name + (detail ? "  [" + detail + "]" : "")); } }
function section(s){ console.log("\n" + s); }
function sandbox(){ const sb = { console, Math, Float64Array, Uint8Array, Uint16Array, ArrayBuffer, DataView, Object, Array, String, Number, JSON, RegExp, Error, Date, parseInt, parseFloat, isNaN }; vm.createContext(sb); return sb; }

section("1. 組み立て");
const built = B.build(), disk = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
ok(built === disk, "index.html は最新", disk.length + " 文字");
const scripts = disk.match(/<script[^>]*>[\s\S]*?<\/script>/g) || [];
ok(scripts.length === 2 && /id="zapp-runtime"/.test(scripts[0]), "スクリプトは ランタイム + 工房 の 2 本");

const sb = sandbox();
vm.runInContext(B.runtimeSource() + "\nthis.ZAPP = ZAPP;", sb);
const ZAPP = sb.ZAPP, EXTS = B.extensions(), T = B.templates(EXTS);
const proj = (k) => ({ name: T[k].name, files: Object.assign({}, T[k].files) });

section("2. 雛形");
Object.keys(T).forEach((k) => {
  const res = ZAPP.check(proj(k)), bad = res.filter((r) => !r.ok);
  ok(bad.length === 0, k + " (" + T[k].name + ")", res.length + " 項目" + (bad.length ? "、不合格: " + bad.map((r) => r.name + " " + r.detail).join(" / ") : ""));
});

section("3. 結合: 波束を zone:// で運ぶ");
{
  const app = ZAPP.create(proj("mostik-link")); ok(app.boot(), "起動", app.bootError || "");
  const b = app.run("build_bridge.bada", {});
  ok(b.ok && /橋が架かりました/.test(b.output), "橋を架ける", b.output.trim());
  const ins = app.inspect();
  ok(ins.bridges[0].pairs === 24 && ins.bridges[0].fidelity > 0.99 && ins.bridges[0].tested > 0.99, "較正 24 対、未知の思考でも F > 0.99", "F = " + ins.bridges[0].tested.toFixed(4));
  ok(ins.machines.length === 2 && ins.machines.every((m) => m.frozen), "両機は凍結のまま");
  let hit = 0; const secrets = ["000", "001", "010", "011", "100", "101", "110", "111"];
  secrets.forEach((s) => { const r = app.run("send_bridge.bada", { secret: s }); if (r.ok && r.output.indexOf("B の読み出し " + s) >= 0 && /一致/.test(r.output)) hit++; });
  ok(hit === 8, "橋: 8 通りの秘密がすべて届く", hit + "/8");
  let thit = 0; for (let i = 0; i < 40; i++){ const r = app.run("send_text.bada", { secret: secrets[i % 8] }); if (/^一致/m.test(r.output)) thit++; }
  ok(thit < 16, "文字: 当て推量にとどまる", thit + "/40");
  const w = app.eval('r := mz_fetch(NET, BASE + "/calib/3")\nprint(r[0], len(r[1]))');
  ok(/^200 72$/.test(w.output.trim()), "較正波束は zone レコードとして取得できる (72 単位)", w.output.trim());
  const bad = app.run("send_bridge.bada", { secret: "12" });
  ok(!bad.ok && /秘密は 0\/1/.test(bad.errors.join()), "不正な秘密は拡張の誤りとして報告", bad.errors[0]);
}

section("4. 結合: 改ざん");
{
  const app = ZAPP.create(proj("mostik-link")); app.boot();
  const a = app.run("attack.bada", {});
  ok(a.ok && /zone 状態 409/.test(a.output), "改ざんされた波束は 409", a.output.trim());
  ok(app.inspect().bridges[0].steps === 0 && app.inspect().bridges[0].pairs === 5, "橋は訓練されない (手前の 5 対で停止)");
  const c = app.eval('mostik_learn(W2, B2, 2026, "これは波束ではない")');
  ok(!c.ok && /波束/.test(c.errors.join()), "波束でない文字列は橋が受け付けない", c.errors[0]);
}

section("5. 拡張");
{
  const app = ZAPP.create(proj("windows")); ok(app.boot(), "3 つの拡張を読み込んで起動", app.bootError || "");
  const o = app.run("open.bada", { title: "題" }), cmds = o.ui.map((u) => u.cmd).join(" ");
  ok(o.ok && cmds === "window clear line line window line line toast", "関数と追加された文 (WINDOW / SAY / NOTIFY) が画面指示になる", cmds);
  ok(o.ui[0].args.join("|") === "note|題|360|230" && o.ui[4].args.join("|") === "bell|ベル対|340|220", "引数が正しく届く");
  ok(o.output.indexOf("@@UI") < 0, "画面指示は出力に混ざらない");
  const t1 = app.run("tick.bada", {}), t2 = app.run("tick.bada", {});
  ok(t1.ui[2].args[1] === "押された回数: 1" && t2.ui[2].args[1] === "押された回数: 2", "自作拡張 clock.ext.bada の状態がセッションに残る");
  const g = app.eval('WINDOW "x" "y"\nprint(len(tuplespace))');
  ok(g.ok && g.ui.length === 1, "文法規則は後から eval したプログラムにも効く");
  Object.keys(EXTS).forEach((f) => { ["zone-os", "windows", "mostik-link"].forEach((k) => { if (T[k].files[f] != null && T[k].files[f] !== EXTS[f]) ok(false, "雛形 " + k + " の " + f + " が標準拡張と違う"); }); });
  ok(true, "雛形に入る標準拡張は extensions/ と同一");
}

section("6. デスクトップ");
{
  const app = ZAPP.create(proj("zone-os")); ok(app.boot(), "起動プログラム boot.bada で起動", app.bootError || "");
  const ui = app.bootUi, apps = ui.filter((u) => u.cmd === "app");
  ok(ui[0].cmd === "shell" && ui[0].args[0] === "Zone OS", "デスクトップを立ち上げる");
  ok(ui.some((u) => u.cmd === "wm" && u.args[0] === "w9wm"), "ウィンドウマネージャは w9wm");
  ok(apps.length === 6 && apps.map((a) => a.args[2]).sort().join() === "page,page,page,run,run,terminal", "アプリ 6 本を登録 (page 3 / run 2 / terminal 1)");
  ok(ui.some((u) => u.cmd === "launch" && u.args[0] === "welcome"), "起動時に「ようこそ」を開く");
  const f = app.run("files.bada", {});
  ok(f.ok && f.ui.some((u) => u.cmd === "line" && /zone:\/\/os\.or\.jp\/about/.test(u.args[1])) && /計 3 レコード/.test(f.ui[f.ui.length - 1].args[1]), "ファイル: リングの保管庫を一覧", f.ui[f.ui.length - 1].args[1]);
  const t = app.eval("x := 6 * 7\nprint(x)"), t2 = app.eval("print(x + 1)");
  ok(t.output.trim() === "42" && t2.output.trim() === "43", "端末: 同じセッションで続けて実行できる");
}

section("7. 誤りの検出");
{
  const bad = (edit) => { const p = proj("zone-os"); edit(p); const a = ZAPP.create(p); a.boot(); return a.bootError || ""; };
  ok(/home/.test(bad((p) => { p.files["app.json"] = p.files["app.json"].replace('"home": "/"', '"home": "/nope"'); })), "home が pages に無い");
  ok(/ページのファイルがありません/.test(bad((p) => { delete p.files["about.zone"]; })), "ページのファイルが無い");
  ok(/拡張のファイルがありません/.test(bad((p) => { delete p.files["desktop.ext.bada"]; })), "拡張のファイルが無い");
  ok(/\.ext\.bada で終わる/.test(bad((p) => { p.files["app.json"] = p.files["app.json"].replace('"desktop.ext.bada"', '"boot.bada"'); })), "拡張でないファイルを extensions に書いた");
  ok(/ウィンドウマネージャは/.test(bad((p) => { p.files["boot.bada"] = p.files["boot.bada"].replace('"w9wm"', '"twm"'); })), "未知のウィンドウマネージャ");
  ok(/アプリの種類/.test(bad((p) => { p.files["boot.bada"] += '\nAPP "z" "Z" "exe" "x"\n'; })), "未知のアプリ種類");
  ok(/app\.json を読めません/.test(bad((p) => { p.files["app.json"] = "{"; })), "app.json が壊れている");
  ok(ZAPP.uiParse("@@UI\u001fwindow\u001fa").error && ZAPP.uiParse("@@UI\u001fboom\u001fa").error, "画面指示の引数不足・未知の命令");
  const p = proj("hello"); p.files["home.zone"] += "\n-> /missing | 無い\n!run none.bada | 無い\n";
  const res = ZAPP.check(p).filter((r) => !r.ok).map((r) => r.name);
  ok(res.length === 2 && /リンク/.test(res[0]) && /参照/.test(res[1]), "検査が切れたリンクと無いプログラムを見つける", res.join(" / "));
}

section("8. 書き出し");
{
  const p = proj("zone-os"), html = ZAPP.exportHtml(p, B.runtimeSource());
  const ss = html.match(/<script[^>]*>([\s\S]*?)<\/script>/g) || [];
  ok(ss.length === 2 && /<title>Zone OS<\/title>/.test(html), "単体アプリ: スクリプト 2 本、題名はアプリ名", Math.round(html.length / 1024) + " KB");
  const rt = html.match(/<script id="zapp-runtime">([\s\S]*?)<\/script>/)[1], call = html.match(/<script>ZAPP\.mount\(document\.getElementById\("app"\), ([\s\S]*)\);<\/script>/)[1];
  const sb2 = sandbox(); vm.runInContext(rt + "\nthis.ZAPP = ZAPP;", sb2);
  const emb = JSON.parse(call), res = sb2.ZAPP.check(emb);
  ok(Object.keys(emb.files).length === Object.keys(p.files).length && res.every((r) => r.ok), "書き出したランタイムと埋め込みプロジェクトだけで検査に合格", res.length + " 項目");
  const evil = proj("hello"); evil.files["home.zone"] += "\n</script><script>alert(1)</script>\n";
  ok((ZAPP.exportHtml(evil, "") .match(/<\/script>/g) || []).length === 2, "ページに </script> と書いても書き出しは壊れない");
  const kit = ZAPP.desktopKit(p), pkg = JSON.parse(kit["package.json"]);
  ok(pkg.scripts.dist === "electron-builder --win --x64" && pkg.build.win.target.join() === "nsis,portable" && /www/.test(kit["main.js"]) && /npm run dist/.test(kit["README.txt"]), "Windows / Ubuntu 用の Electron 一式");
  new vm.Script(kit["main.js"]); ok(true, "main.js は構文として正しい");
}

section("9. 工房");
{
  const sb3 = sandbox(), src = fs.readFileSync(path.join(ROOT, "src", "studio.js"), "utf8");
  vm.runInContext("const STUDIO_EXTS = " + JSON.stringify(EXTS) + ";\n" + src + "\nthis.S = { studioSetExtension, studioClone };", sb3);
  const p = sb3.S.studioClone(T.hello);
  let list = sb3.S.studioSetExtension(p, "desktop.ext.bada", true); list = sb3.S.studioSetExtension(p, "mine.ext.bada", true); list = sb3.S.studioSetExtension(p, "window.ext.bada", true);
  ok(list.join() === "window.ext.bada,desktop.ext.bada,mine.ext.bada", "拡張は依存の順に並ぶ (window → desktop → 自作)", list.join(" → "));
  ok(p.files["window.ext.bada"] === EXTS["window.ext.bada"] && p.files["desktop.ext.bada"] === EXTS["desktop.ext.bada"], "標準拡張のファイルがプロジェクトに入る");
  p.files["mine.ext.bada"] = 'def mine() { return window_open("m", "自作", 200, 120) }\n';
  p.files["home.zone"] += "\n!run m.bada | 自作\n"; p.files["m.bada"] = "mine()\n";
  const res = ZAPP.check(p);
  ok(res.every((r) => r.ok), "拡張を足した hello が検査に合格", res.length + " 項目");
  ok(sb3.S.studioSetExtension(p, "desktop.ext.bada", false).join() === "window.ext.bada,mine.ext.bada", "拡張を外せる");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
