/*
 * engine-test.js — Bada GUI GPT "Bifröst" のエンジン単体テスト (Node で実行)
 *
 *   node bada_gui_gpt/tools/engine-test.js
 *
 * index.html のインライン <script> を抜き出し、DOM 無しの vm で実行して検証します:
 *   1. zone://      鍵・封緘・DHT・改ざん拒否 (409)・chat の往復とレプリカ受理
 *   2. FileMaker    木構造 / 表 / ショートカット / パス / アーカイブ / inflate / 文字コード
 *   3. BadaMostik   20 システム + Bada XP のルーティングと各実行系 (量子・A*・証明器 など)
 *   4. 隠喩 / 音声の合い言葉 / かな予測
 *   5. 数学核       Γ・ζ・Mellin 推定・Jones 多項式 (既知の結び目)
 *   6. Ω-Telepathy  熱流体シミュレーションでの復号と位相検証
 *   7. 位相量子回路 Yang–Baxter 方程式・ユニタリ性・組みひも回路
 *   8. Asgard       全 Bada アプリの一覧 (apps.json) の整合
 *  10. クラウド     5 形式のボリューム間のコピー / カット & ペースト (Bada ライブラリをページ内で実行)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const zlib = require("zlib");

const src = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const m = src.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no inline <script> in index.html"); process.exit(1); }
const sandbox = { console, Math, TextEncoder, TextDecoder, Uint8Array, Float32Array, DataView, BigInt };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(m[1], sandbox, { filename: "index.html<script>" });
const B = sandbox.Bifrost;

let pass = 0, fail = 0;
function ok(cond, name) { if (cond) pass++; else { fail++; console.error("  ✗ " + name); } }
function norm(v) {                                  /* キー順に依らない比較 */
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === "object") { const o = {}; Object.keys(v).sort().forEach((k) => { o[k] = norm(v[k]); }); return o; }
  return v;
}
function eq(a, b, name) { ok(JSON.stringify(norm(a)) === JSON.stringify(norm(b)), name + "  got " + JSON.stringify(a)); }
function section(t) { console.log("── " + t); }
const td = new TextDecoder();
const txt = (b) => td.decode(b);

section("1. zone:// プロトコル");
{
  const z = B.zone;
  eq(z.parse("zone://url.or.jp/a/b"), { host: "url.or.jp", path: "/a/b", labels: ["url", "or", "jp"] }, "zone URL の解析");
  ok(z.parse("https://x/") === null, "zone 以外は拒否");
  const hosts = ["url.or.jp", "bada.or.jp", "chat.or.jp", "file.or.jp"], keys = hosts.map(z.key);
  ok(new Set(keys).size === hosts.length, "ゾーンごとに異なる Jones 鍵");
  const s = z.seal("虹の橋 🌈", z.key("url.or.jp"), 99);
  ok(z.open(s, z.key("url.or.jp")) === "虹の橋 🌈", "封緘 → 開封");
  ok(z.open(s, z.key("bada.or.jp")) === null, "別の結び目では開かない");
  const net = new z.Net(B.mostik.peers), chat = new B.Chat(net, "a");
  const sent = chat.send("広場", "あなた", "こんにちは");
  const r = chat.read(sent.url);
  ok(r.wire.status === 200 && r.msg.text === "こんにちは" && r.wire.qkd, "chat の往復 (200, QKD ok)");
  ok(r.wire.route[r.wire.route.length - 1] === r.wire.owner, "DHT 経路は保持ノードで終わる");
  ok(net.get("zone://ghost.or.jp/nowhere").status === 404, "存在しないゾーンは 404");
  ok(net.publish("http://x/", "y").status === 400, "zone 以外は 400");
  const net2 = new z.Net(B.mostik.peers), chat2 = new B.Chat(net2, "b");
  ok(chat2.accept(net.exportRecord(sent.url)) === "広場" && chat2.history("広場")[0].msg.text === "こんにちは", "他ピアがレプリカを受理して開封");
  net.tamper(sent.url);
  ok(chat.read(sent.url).wire.status === 409, "改ざんは 409 で拒否");
  const env = net.seal("url.or.jp", "封筒");
  ok(net.open(env).text === "封筒", "ZoneShield 封緘/開封");
  env.ct[0] ^= 1;
  ok(net.open(env).status === 409, "ZoneShield 改ざん検知");
  ok(net.scan().selfTest === true && net.scan().bad === 1, "スキャン: 自己テスト合格・改ざん 1 件を検出");
}

section("2. Bada FileMaker");
{
  const fm = B.fm;
  const obj = { name: "Bada", ver: 3, ok: true, nested: { a: 1, b: "x y", list: [1, 2, "three"] }, items: [{ id: 1, t: "a" }, { id: 2, t: "b: c" }], empty: "", s: "007" };
  for (const f of ["yaml", "toml", "plist"]) eq(JSON.parse(txt(fm.convert(fm.convert(JSON.stringify(obj), "json", f), f, "json"))), obj, "JSON ⇄ " + f);
  const flat = { name: "Bada", ver: 3, win: { w: 800, title: "a b" }, deep: { x: { y: 1 } }, arr: ["p", "q"] };
  for (const f of ["ini", "properties", "reg"]) eq(JSON.parse(txt(fm.convert(fm.convert(JSON.stringify(flat), "json", f), f, "json"))), flat, "JSON ⇄ " + f);
  const reg = fm.convert(JSON.stringify(flat), "json", "reg");
  ok(reg[0] === 0xFF && reg[1] === 0xFE && fm.decode(reg).startsWith("Windows Registry Editor Version 5.00\r\n"), ".reg は UTF-16LE + BOM");
  ok(fm.decode(reg).includes('"ver"=dword:00000003'), ".reg の dword");
  const csv = 'name,qty,note\r\n"Yama, M",3,"say ""hi"""\r\nline,4,"a\nb"\r\n';
  for (const f of ["md-table", "html-table", "json"]) ok(txt(fm.convert(fm.convert(csv, "csv", f), f, "csv")) === csv, "CSV ⇄ " + f);
  ok(txt(fm.convert(csv, "csv", "tsv")).startsWith("name\tqty\tnote\nYama, M\t3\t"), "CSV → TSV");
  eq(JSON.parse(txt(fm.convert("servers:\n  - name: a\n    ports: [80, 443]\n  - name: b\nopts:\n- x\n- \"y: z\"\n", "yaml", "json"))),
     { servers: [{ name: "a", ports: [80, 443] }, { name: "b" }], opts: ["x", "y: z"] }, "YAML の読み込み");
  const url = "[InternetShortcut]\r\nURL=https://example.org/a\r\n";
  ok(txt(fm.convert(url, "url", "desktop")).includes("Type=Link\nName=example.org\nURL=https://example.org/a"), "Windows .url → Linux .desktop");
  ok(txt(fm.convert(fm.convert(url, "url", "webloc"), "webloc", "url")) === url, ".url ⇄ macOS .webloc");
  ok(txt(fm.convert("C:\\Users\\山口\\My Docs\\a.txt", "path-win", "path-posix")) === "/mnt/c/Users/山口/My Docs/a.txt\n", "Windows パス → POSIX");
  ok(txt(fm.convert("/mnt/d/x/y", "path-posix", "path-win")) === "D:\\x\\y\r\n", "POSIX → Windows パス");
  ok(txt(fm.convert("C:\\a b\\c.txt", "path-win", "path-url")) === "file:///C:/a%20b/c.txt\n", "Windows パス → file:// URL");
  const files = { kind: "archive", files: [{ name: "a/hello.txt", bytes: fm.u8("hello\n") }, { name: "日本語.txt", bytes: fm.u8("海".repeat(500)) }] };
  const zip = fm.byId.zip.emit(files), back = fm.byId.zip.parse(fm.convert(fm.convert(zip, "zip", "tar"), "tar", "zip"));
  eq(back.files.map((f) => [f.name, f.bytes.length]), [["a/hello.txt", 6], ["日本語.txt", 1500]], "zip → tar → zip");
  ok(txt(back.files[0].bytes) === "hello\n", "アーカイブの中身が一致");
  const big = Buffer.from("Bada GUI GPT ".repeat(3000) + "0123456789abcdef".repeat(300));
  for (const level of [0, 1, 9]) ok(Buffer.compare(Buffer.from(fm.inflateRaw(zlib.deflateRawSync(big, { level }))), big) === 0, "inflate (level " + level + ")");
  ok(fm.crc32(fm.u8("123456789")) === 0xCBF43926, "CRC-32");
  ok(fm.decode(fm.convert("a\nb\n", "txt-lf", "txt-utf16le")) === "a\r\nb\r\n", "LF → CRLF UTF-16LE");
  ok(txt(fm.convert("a\r\nb\r\n", "txt-crlf", "txt-cr")) === "a\rb\r", "CRLF → CR");
  ok(txt(fm.convert(fm.convert("海\n", "txt-lf", "base64"), "base64", "txt-lf")) === "海\n", "Base64 往復");
  eq([fm.detect("x.yml"), fm.detect("", csv), fm.detect("", zip), fm.detect("", '{"a":1}'), fm.detect("", "C:\\x")], ["yaml", "csv", "zip", "json", "path-win"], "形式の自動判定");
  ok(!fm.canConvert("yaml", "zip") && fm.canConvert("zip", "json") && fm.canConvert("png", "bmp") && !fm.canConvert("png", "csv") && fm.canConvert("png", "base64"), "変換可能性の判定");
  let threw = false;
  try { fm.convert("x", "txt-lf", "zip"); } catch (e) { threw = true; }
  ok(threw, "変換できない組は例外");
  const bmp = fm.bmpEncode(new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255]), 2, 1);
  ok(bmp[0] === 66 && bmp[1] === 77 && bmp.length === 54 + 8 && bmp[54] === 0 && bmp[56] === 255, "BMP エンコーダ");
  ok(fm.formats.length >= 30, "形式数 " + fm.formats.length);
}

section("3. BadaMostik — 20 システム + Bada XP");
{
  const net = new B.zone.Net(B.mostik.peers), ctx = { net, rng: B.makeRng(1) };
  ok(B.mostik.systems.length === 21 && B.mostik.systems[20].id === "xp", "システムは 20 種類 + Bada XP");
  ok(B.mostik.systems.every((s) => s.metaphor.vehicle.length && s.metaphor.tenor && s.metaphor.ground), "全システムに隠喩がある");
  for (const s of B.mostik.systems) {
    const o = B.mostik.ask(s.example, ctx);
    ok(o.sys === s.id && o.text.length > 0 && o.trace.length === 6, "ルーティング: " + s.id + " ← 「" + s.example + "」 (→ " + o.sys + ")");
  }
  const bell = B.quantumRun("qubit 2\nH 0\nCNOT 0 1");
  ok(bell.ok && Math.abs(bell.amp[0].p - 0.5) < 1e-12 && bell.amp[1].p === 0 && bell.amp[2].p === 0 && Math.abs(bell.amp[3].p - 0.5) < 1e-12, "ベル状態 (禁制状態は厳密に 0)");
  ok(B.quantumRun("H 0").ok === false && B.quantumRun("qubit 2\nFOO 1").ok === false, "量子 Bada のエラー報告");
  const A = B.selfAttention(B.tokenize("海は量子の波である"));
  ok(A.every((r) => Math.abs(r.reduce((a, b) => a + b, 0) - 1) < 1e-12), "self-attention の行和 = 1");
  const p = B.astar(5, 5, { "1,0": 1, "1,1": 1, "1,2": 1, "1,3": 1 }, [0, 0], [4, 0]);
  ok(p.path && p.path.length - 1 === 12, "A* は壁を回り込む最短路 (12 手)");
  ok(B.astar(3, 1, { "1,0": 1 }, [0, 0], [2, 0]).path === null, "A* 到達不能");
  eq(B.prover.check("sum k^2 = n(n+1)(2n+1)/6").verdict, "proved", "証明器: Σk² の公式");
  eq(B.prover.check("(n+1)^2 = n^2 + 2n + 1").verdict, "proved", "証明器: 展開の恒等式");
  const ref = B.prover.check("sum k = n^2");
  ok(ref.verdict === "refuted" && ref.n === 2, "証明器: 偽の命題は反例 n=2");
  eq(B.prover.check("n^2 % 4 = (n % 2)").verdict, "open", "証明器: 多項式の外は未解決と答える");
  ok(B.mostik.ask("遊び θ=0.99π", ctx).clamped === true, "遊びの角度は 0.85π に制限");
  ok(B.mostik.ask("「うみ」を思考入力して", ctx).decoded === "うみ", "chat から Ω-Telepathy");
  ok(B.mostik.ask("三葉結び目を量子回路にして", ctx).jones === "t + t^3 − t^4" && B.mostik.ask("組みひも 1 -2 1 -2 の Jones", ctx).jones === "t^-2 − t^-1 + 1 − t + t^2", "chat から位相量子回路");
  ok(B.mostik.ask("C:\\Users\\bada\\memo.txt を変換して", ctx).gui.pairs[1][1] === "/mnt/c/Users/bada/memo.txt", "chat から FileMaker (パス)");
  ok(/^- a: 1/.test(B.mostik.ask("yaml に: a,b\n1,2", ctx).gui.text), "chat から FileMaker (CSV → YAML)");
  const door = B.mostik.ask("Mimir を開いて", ctx);
  ok(door.sys === "asgard" && door.gui.ids[0] === "mimir", "「〜を開いて」は Asgard ランチャーへ");
  ok(B.mostik.ask("泉を覗いて", ctx).sys === "mimir", "開く以外の Mimir への依頼は Mimir へ");
  const envText = B.mostik.ask("「秘密」を封緘して", ctx).gui.text;
  ok(/開封しました: 「秘密」/.test(B.mostik.ask("開封 " + envText, ctx).text), "chat からの封緘 → 開封");
}

section("4. 隠喩・音声・かな予測");
{
  ok(B.mostik.ask("剣で道を切り開いて", {}).sys === "al", "隠喩「剣」→ Laevateinn");
  ok(B.mostik.ask("泉を覗いて", {}).sys === "mimir", "隠喩「泉」→ Mimir");
  ok(B.metaphor.interpret("結び目で封じて")[0].sys === "zoneshield", "隠喩の読み解き");
  ok(/海である/.test(B.metaphor.compose("al", "quantos").text), "隠喩の合成");
  ok(B.voice.match("ひらけばだ").cmd === "tab:chat" && B.voice.match("ファイルメーカ").cmd === "tab:fm", "合い言葉 (表記ゆれ・1 字欠け)");
  ok(B.voice.match("今日はいい天気").cmd === "dictate", "合い言葉でなければ口述");
  ok(B.voice.levenshtein("kitten", "sitting") === 3, "レーベンシュタイン距離");
  const pr = B.telepathy.predict("け");
  ok(pr.candidates[0].kana === "けいろ" && pr.next[0] === "い", "かな予測");
  ok(B.telepathy.mod("か", "゛") === "が" && B.telepathy.mod("は", "゜") === "ぱ" && B.telepathy.mod("つ", "小") === "っ", "濁点・半濁点・小書き");
  ok(B.telepathy.decode(B.telepathy.encode("虹の橋")) === "虹の橋", "思考コーデックの往復");
}

section("5. 数学核");
{
  const M = B.math;
  ok(Math.abs(M.gamma(5) - 24) < 1e-10 && Math.abs(M.gamma(0.5) ** 2 - Math.PI) < 1e-12, "Γ(5) = 24, Γ(½)² = π");
  ok(M.partsLadder(0.37, 6).every((r) => r.relErr < 1e-12), "部分積分の梯子 Γ(s+n) = s(s+1)…Γ(s)");
  ok(Math.abs(M.zeta(2) - Math.PI ** 2 / 6) < 1e-9 && Math.abs(M.zeta(4) - Math.PI ** 4 / 90) < 1e-9, "ζ(2), ζ(4)");
  ok(Math.abs(M.shannon([0.5, 0.25, 0.25]) - 1.5) < 1e-12, "シャノンエントロピー");
  const z = M.zipf(18, 1.1);
  ok(Math.abs(z.p.reduce((a, b) => a + b, 0) - 1) < 1e-12 && z.entropy < Math.log2(18), "ゼータ (Zipf) 分布");
  const prof = [];
  for (let i = 0; i < 400; i++) { const r = (i + 0.5) * 0.05; prof.push(Math.exp(-r * r / 7.3)); }
  ok(Math.abs(M.mellinWidth(prof, 0.05) - 7.3) < 1e-6, "Mellin/Γ による拡散幅の推定");
  eq(M.jones([1], 2).text, "1", "Jones: 自明な結び目");
  eq(M.jones([1, 1, 1], 2).text, "t + t^3 − t^4", "Jones: 三葉結び目");
  eq(M.jones([1, -2, 1, -2], 3).text, "t^-2 − t^-1 + 1 − t + t^2", "Jones: 8 の字結び目");
  eq(M.jones([1, 1], 2).text, "−t^(1/2) − t^(5/2)", "Jones: Hopf 絡み目");
  eq(M.jones([1, 2, 1], 3).text, M.jones([2, 1, 2], 3).text, "Jones は組みひも関係で不変");
  eq(M.jones([1, -1, 2, -2], 3).text, M.jones([], 3).text, "Jones は σσ⁻¹ で不変");
}

section("6. Ω-Telepathy (熱流体シミュレーション)");
{
  const O = B.omega;
  ok(O.alphabet.length === 81, "識別する文字種 " + O.alphabet.length);
  const s = O.simulate("け");
  ok(s.frames.length === 12 && s.sources.length === 3, "順モデル: 12 フレーム・熱源 3 個");
  ok(s.frames[11].every((v, i) => O.mask[i] || v === 0) && s.frames[11].some((v) => v > 0.5), "熱は頭部マスクの内側にだけ分布");
  const t = O.transmit("けいろ", { noise: 0.05, rng: B.makeRng(3) });
  ok(t.decoded === "けいろ", "NETD 0.05 K で「けいろ」を復号 (→ " + t.decoded + ")");
  ok(t.symbols.every((x) => x.entropy < 0.01), "事後分布はほぼ確定");
  const b = O.bench({ noise: 0.05, trials: 12, seed: 5 });
  ok(b.frame === 1 && b.markov === 1, "シミュレーション内精度 (NETD 0.05 K): " + b.frame + " / " + b.markov);
  const hard = O.bench({ noise: 10, trials: 30, seed: 5 });
  ok(hard.markov > hard.frame, "強い雑音下ではマルコフ連鎖が効く (" + hard.frame + " → " + hard.markov + ")");
  let agree = 0;
  for (const ch of O.alphabet) if (O.observedJones(O.simulate(ch).ideal).text === O.simulate(ch).jones.text) agree++;
  ok(agree / O.alphabet.length > 0.7, "雑音なしの観測から Jones 多項式を再現 (" + agree + "/" + O.alphabet.length + ")");
  ok(O.depthEstimate(s.ideal[11]).width > 0, "表面プロファイルからの拡散幅推定");
}

section("7. 位相量子回路");
{
  const T = B.topo;
  ok(T.yangBaxterError() < 1e-12, "Yang–Baxter 方程式 (組みひも関係)");
  ok(T.unitaryError() < 1e-12, "R はユニタリ");
  const c = T.braidCircuit([1, -2, 1, -2], 3);
  ok(Math.abs(c.state.reduce((a, v) => a + v * v, 0) - 1) < 1e-12, "状態のノルムは 1");
  ok(T.braidCircuit([1, -1], 2).probs[0].p === 1, "σσ⁻¹ は恒等");
  const bell = T.braidCircuit([1], 2);
  ok(Math.abs(bell.probs[0].p - 0.5) < 1e-9 && Math.abs(bell.probs[3].p - 0.5) < 1e-9, "σ₁|00⟩ は Bell 状態");
  const th = T.think("うみ");
  ok(th.circuit.n === 3 && typeof th.jones.text === "string", "思考 → 組みひも → 回路");
}

section("8. Asgard — アプリ一覧");
{
  const listed = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "apps.json"), "utf8"));
  ok(B.apps.length === listed.length && B.apps.length >= 40, "apps.json が埋め込まれている (" + B.apps.length + " 本)");
  ok(new Set(B.apps.map((a) => a.id)).size === B.apps.length, "アプリ ID は一意");
  const root = path.join(__dirname, "..", "..");
  ok(B.apps.every((a) => fs.existsSync(path.join(root, a.path))), "全アプリの入口 HTML がリポジトリに存在");
  ok(B.apps.every((a) => !a.path.includes("..") && !a.path.startsWith("/") && a.name && a.group && a.icon), "パスは相対・項目が揃っている");
}

section("9. Bada XP — 鍵なし中核の結合");
{
  const X = B.xp, ctx = { net: new B.zone.Net(B.mostik.peers), rng: B.makeRng(1) };
  ok(X.mathEval("2+3*4") === 14 && X.mathEval("(3^4-1)/5") === 16 && Math.abs(X.mathEval("Γ(7)") - 720) < 1e-9 && Math.abs(X.mathEval("5!") - 120) < 1e-9, "計算機 (優先順位・べき・Γ・階乗)");
  ok(Math.abs(X.mathEval("beta(2,3)") - 1 / 12) < 1e-12 && X.mathEval("log2(8)") === 3 && Math.abs(X.mathEval("√(2)") - Math.SQRT2) < 1e-15, "計算機 (β・log2・√)");
  let threw = 0;
  for (const bad of ["2+", "foo(1)", "constructor(1)", "alert(1)", "1 2"]) { try { X.mathEval(bad); } catch (e) { threw++; } }
  ok(threw === 5, "計算機は未知の名前・壊れた式を拒否する (eval ではない)");
  const fact = B.mostik.ask("12 の階乗を計算して", ctx);
  ok(fact.sys === "xp" && fact.xp.mode === "calc" && /479001600$/.test(fact.text), "chat から計算: 12! = 479001600");
  ok(Math.abs(X.shannon(X.tokenize("a b a b")) - 1) < 1e-12 && X.shannon([]) === 0, "シャノン H (a b a b → 1 bit)");
  const pl = X.place("海は量子の波である");
  ok(Math.abs(pl.xi - pl.beta / Math.log(pl.N + 1)) < 1e-12 && pl.N === 9, "不変量 Ξ = β(H+1, M+1) / log(N+1)");
  const long = "ガンマ関数は階乗を拡張する。ガンマ関数の部分積分はベータ関数を生む。今日は晴れ。ベータ関数はガンマ関数の比である。猫が寝ている。";
  const sum = B.mostik.ask("要約 " + long, ctx);
  ok(sum.sys === "xp" && sum.xp.mode === "summary" && sum.xp.summary.split("。").filter(Boolean).length === 3 && !/猫/.test(sum.xp.summary), "要約は頻度の高い 3 文を元の順で残す");
  const kw = B.mostik.ask("キーワード gamma beta gamma zeta gamma beta", ctx);
  ok(kw.xp.keywords[0][0] === "gamma" && kw.xp.keywords[0][1] === 3 && kw.gui.type === "bars", "キーワード抽出");
  ok(B.mostik.ask("文字数 こんにちは世界", ctx).xp.counts.chars === 7, "文字数");
  ok(B.mostik.ask("エントロピー こんにちは世界", ctx).xp.mode === "entropy", "エントロピー / Ξ の実計算");
  const p41 = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => X.proveAbout("q" + i));
  ok(p41.every((p) => ["proved", "disproved", "open"].includes(p.verdict)) && p41.some((p) => /41/.test(p.claim) ? /n=41/.test(p.detail) && p.verdict === "disproved" : true), "未知事前エンジン: 判定は proved / disproved / open のみ");
  ok(X.answer("同じ問い").text === X.answer("同じ問い").text, "未知事前エンジンは決定的");
  const fb = B.mostik.ask("今日はいい天気ですね", ctx);
  ok(fb.sys === "xp" && /鍵なしエンジンが受けました/.test(fb.text), "どのシステムにも当たらない問いは Bada XP が受ける");
  ok(B.mostik.ask("ヘルプ", ctx).sys === "kernel", "「ヘルプ」は従来どおりカーネル");
  ok(B.mostik.ask("Bada XP を開いて", ctx).sys === "asgard" && B.mostik.ask("Bada XP を開いて", ctx).gui.ids[0] === "bada_xp", "「Bada XP を開いて」は本体の扉を出す");
  ok(B.mostik.ask("@xp 使い方", ctx).gui.ids[0] === "bada_xp", "ヘルプから Bada XP 本体へ");
  ok(B.metaphor.interpret("そろばんをはじいて")[0].sys === "xp" && B.mostik.ask("そろばんをはじいて", ctx).sys === "xp", "隠喩「そろばん」→ Bada XP");
  ok(!/bada_xp_key|api\.anthropic|api\.openai/.test(m[1]), "API キーにも LLM の接続先にも触れない");

  /* 本家 bada_ruby/mobile/www/index.html の関数と数値が一致するか (移植の忠実さ) */
  const orig = fs.readFileSync(path.join(__dirname, "..", "..", "bada_ruby", "mobile", "www", "index.html"), "utf8");
  const a = orig.indexOf("const LANCZOS_G"), b = orig.indexOf("// ===== version ladder");
  const O = vm.runInNewContext("(function(){ var attachments=[];" + orig.slice(a, b) + "; return { xi, mathEval, summarize, keywords, proveAbout, basalSelect, localEquation, qnpuVerilog }; })()");
  const samples = ["海は量子の波である", "Hello world hello", "ガンマ関数における大域的部分積分多様体", "a", "証明して: 素数は無限にある"];
  ok(samples.every((t) => Math.abs(O.xi(t) - X.xi(t)) < 1e-12), "本家と一致: Ξ");
  ok(["2+3*4", "Γ(7)/5!", "sqrt(2)^2", "beta(2,3)", "-2^2", "hypot(3,4)%3"].every((e) => Math.abs(O.mathEval(e) - X.mathEval(e)) < 1e-12), "本家と一致: 計算機");
  ok(O.summarize(long, 3) === X.summarize(long, 3) && JSON.stringify(O.keywords(long)) === JSON.stringify(X.keywords(long)), "本家と一致: 要約・キーワード");
  ok(samples.every((t) => O.basalSelect(t) === X.basalSelect(t) && O.proveAbout(t).claim === X.proveAbout(t).claim && O.proveAbout(t).verdict === X.proveAbout(t).verdict && O.localEquation(t) === X.equation(t)), "本家と一致: 基底核選択・命題・方程式");
}

section("10. クラウドフォルダー — Linux / Windows / Mac OS X / Apple / Android 間のコピー & ペースト");
{
  const C = B.cloud;
  ok(m[1].indexOf("def fs_paste_plan") >= 0, "Bada Files のライブラリ (fsys.bada) がページに同梱されている");
  ok(C.call("fs_list", []).join() === "ext4,ntfs,hfsplus,apfs,fat32", "5 形式: ext4 / NTFS / HFS+ / APFS / FAT32");
  ok(C.call("revise_name", ["report:final?.txt", "windows"]) === "report_final_.txt", "revise_name がページ内の Bada インタープリタで動く");
  C.init(true);
  const vol = (f) => C.state().vols[f];
  const names = (f) => vol(f).map((n) => n.name).sort();
  const ids = (f, list) => vol(f).filter((n) => list.indexOf(n.name) >= 0).map((n) => n.id);
  const one = (f, name) => vol(f).filter((n) => n.name === name)[0];
  ok(names("ext4").indexOf("Makefile") >= 0 && names("ext4").indexOf("makefile") >= 0 && names("apfs").indexOf("Photo.HEIC") >= 0, "見本: ext4 は Makefile と makefile を別物として持ち、APFS にも見本がある");
  const h1 = C.paste("copy", "ext4", ids("ext4", ["report:final?.txt", "Makefile", "makefile", "build.sh", "latest"]), "ntfs");
  ok(h1.pasted === 5 && h1.renamed === 2, "Linux → Windows: 5 件ペースト、NTFS の規則で 2 件改名");
  ok(names("ntfs").indexOf("report_final_.txt") >= 0 && names("ntfs").indexOf("makefile 2") >= 0, "NTFS での名前: report_final_.txt / makefile 2");
  ok(C.view("ntfs", one("ntfs", "build.sh")).notes.join().indexOf("実行権限") >= 0, "NTFS が表せない実行権限はクラウドが保持");
  C.paste("copy", "ntfs", ids("ntfs", ["report_final_.txt", "Makefile", "makefile 2", "build.sh", "latest"]), "fat32");
  ok(C.view("fat32", one("fat32", "latest")).notes.join().indexOf("シンボリックリンク") >= 0, "Windows → Android: FAT32 が持てないリンク先はクラウドが保持");
  C.paste("copy", "fat32", ids("fat32", ["report_final_.txt", "Makefile", "makefile 2", "build.sh", "latest"]), "apfs");
  ok(names("apfs").indexOf("report_final?.txt") >= 0, "Android → Apple: APFS は ? を戻せるが : は使えない");
  C.paste("copy", "apfs", ids("apfs", ["deploy.command"]), "hfsplus");
  ok(names("hfsplus").indexOf("deploy.command") >= 0 && C.view("hfsplus", one("hfsplus", "deploy.command")).perm === "-rwxr-xr-x", "Apple → Mac OS X: 権限ごとコピー");
  C.state().vols.ext4 = [];
  const back = C.paste("cut", "apfs", ids("apfs", ["report_final?.txt", "Makefile", "makefile 2", "build.sh", "latest"]), "ext4");
  ok(back.restored === 2 && names("ext4").join() === "Makefile,build.sh,latest,makefile,report:final?.txt", "Linux → Windows → Android → Apple → Linux で名前が元に戻る");
  const sh = one("ext4", "build.sh"), lk = one("ext4", "latest");
  ok(C.view("ext4", sh).perm === "-rwxr-xr-x" && C.view("ext4", lk).perm === "lrwxrwxrwx" && lk.link === "report:final?.txt", "権限とリンク先が一周しても残る");
  ok(sh.mtime === "1780000000123456789" && C.view("ext4", sh).shown === "1780000000123456789", "ナノ秒の更新日時が残る (FAT32 では 2 秒単位に見えていた)");
  ok(names("apfs").indexOf("Makefile") < 0, "カットは元のボリュームから取り除く");
  ok(C.identify(sh).type.length > 0, "種類の識別は Bada の inspect 関数");
  const up = C.add("ntfs", "CON.txt", "x", {});
  ok(up.name !== "CON.txt" && C.remove("ntfs", [up.id]) === 1, "Windows の予約名は改名して受け入れ、削除もできる");
}

console.log("\n" + (fail ? "FAILED" : "ALL PASS") + " — " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
