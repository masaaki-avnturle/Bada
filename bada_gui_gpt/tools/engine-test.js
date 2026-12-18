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
 *   9. Bada XP      鍵なし中核の結合と、本家との数値の一致
 *  10. Bada XP GPT  量子 Bada (リバイザ・インタプリタ・コンパイラ) / GPT の逆伝播 / シンギュラリティ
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
  ok(B.mostik.systems.length === 22 && B.mostik.systems[20].id === "xp" && B.mostik.systems[21].id === "xpgpt", "システムは 20 種類 + Bada XP + Bada XP GPT");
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

section("10. Bada XP GPT — 量子 Bada・リバイザ・GPT・シンギュラリティ");
{
  const X = B.xpgpt, near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", "examples", f), "utf8");

  /* --- 字句と構文 --- */
  eq(X.lex("x := 1.5 >> y # c\n@reviser <- '=>'").map((t) => t.lx), ["x", ":=", "1.5", ">>", "y", "@reviser", "<-", "=>"], "字句解析 (演算子・コメント・@reviser・文字列)");
  ok(X.prefixStatus(X.lex("r := qubit ( 3"), new X.Grammar()) === "incomplete" && X.prefixStatus(X.lex("r := qubit ( 3 )"), new X.Grammar()) === "complete" &&
     X.prefixStatus(X.lex("r := ) 3"), new X.Grammar()) === "invalid", "接頭辞の判定: 途中 / 完結 / あり得ない");

  /* --- リバイザ: 文法の拡張 --- */
  const before = X.run("bell r");
  ok(!before.ok && before.kind === "runtime", "リバイザの前では bell は語ではない (ただの未定義の名前)");
  const late = X.run("r := qubit(2)\nbell r\n@reviser : grammar { rule \"bell\" stmt [ bell expr ] => { H(_1, 0) ; CNOT(_1, 0, 1) } }");
  ok(!late.ok, "規則は、その @reviser より後ろの入力にだけ効く");
  const g = X.certify(read("ghz.bada"));
  ok(g.same && g.run.ok, "ghz.bada: インタプリタとコンパイル版が同じ出力・同じ台帳の跡");
  eq(g.run.ledger.slice(0, 2).map((f) => f.slice(0, 4)), [["rule", "bell", "stmt", ["bell", "expr"]], ["rule", "ghz", "stmt", ["ghz", "expr"]]], "規則は台帳の事実として刻まれる");
  const p = g.run.ledger[2][2];
  ok(near(p[0], 0.5) && near(p[7], 0.5) && p.slice(1, 7).every((x) => x === 0), "語から作った語 ghz が GHZ 状態を作る");
  eq(g.run.out[1], g.run.out[2].replace("位相ゲートの後もゼロは同じ", "禁止された基底 (確信ゼロ)"), "位相ゲートは確信ゼロを生き返らせない (定理 1)");
  ok(near(g.run.ledger[3][2].reduce((a, b) => a + b, 0), 1, 1e-12) && g.run.ledger[3][2].every((x, i) => near(x, p[i], 1e-12)), "位相ゲートは確率を変えない (定理 2)");
  const shadow = X.run('@reviser : grammar { rule "a" stmt [ flip expr ] => X(_1, 0) }\n@reviser : grammar { rule "b" stmt [ flip expr ] => X(_1, 1) }\nr := qubit(2)\nflip r\nprint(Measure(r))');
  ok(shadow.out[0] === "[0, 1, 0, 0]" && shadow.ledger.filter((f) => f[0] === "rule").length === 2, "後から刻んだ規則が優先される。古い規則も台帳に残る");
  const forms = X.certify('@reviser : grammar {\n rule "sup" expr [ superpose ( expr ) ] => H(qubit(_1))\n rule "m" postfix [ measured ] => Measure(_1)\n rule "j" stmt [ Journal ] => _1 >> nil\n}\nprint(superpose(1) measured)\nJournal "boot"');
  ok(forms.same && forms.run.out[0] === "[0.5, 0.5]" && forms.run.ledger[3][0] === "measure" && forms.run.ledger[4] === "boot", "3 つの拡張点 (expr / postfix / stmt) と、穴を書かない略記");

  /* --- 言語とエンジンの組み込み --- */
  const lang = X.certify("def fib |n| { if n < 2 { return n } return fib(n - 1) + fib(n - 2) }\nxs := []\nfor i in [1, 2, 3, 4, 5, 6] { xs <- fib(i) }\nprint(xs, len(xs))\n" +
    "a := softmax([1, 2, 3, 0])\nq := cognitive_system(a, [[a, [0.1, 0.2, 0.3, 0.4]]], [1.0])\nprint(maxdiff() < 0.000000000001, zeros_of([0.5, 0, 0.5]))\n" +
    "z := [1, 2] >> 5\ni := 0\nwhile (i < 3 && true) { i = i + 1 }\nprint(i, \"x\" + 1, 7 % 4, -2 * 3, z, star ~ 3)\nxs[0] = 9\nprint(xs[0], !false || nil)");
  ok(lang.same && lang.run.ok, "関数・再帰・for・while・配列・台帳への >> がどちらの経路でも同じ");
  eq(lang.run.out, ["[1, 1, 2, 3, 5, 8] 6", "true [1]", "3 x1 3 -6 5 true", "9 true"], "言語の出力");
  eq(lang.run.ledger, [[1, 2]], ">> は左を台帳に刻む");
  const tomo = X.certify(read("tomography.bada"));
  ok(tomo.same && tomo.run.ok && /^回数 += \[\d+, 0, 0, \d+\]$/.test(tomo.run.out[0]), "tomography.bada: Bell 状態から |01> と |10> は一度も出ない");
  const hPre = parseFloat(tomo.run.out[1].split("=")[1]), hPost = parseFloat(tomo.run.out[2].split("=")[1]);
  ok(near(hPre, Math.log(4), 1e-4) && hPost < hPre, "未知事前分布は最大エントロピーから始まり、測定で下がる");
  ok(JSON.stringify(X.run("r := qubit(1)\nH(r)\nxs := []\ni := 0\nwhile i < 12 { r = qubit(1) ; H(r) ; xs <- Sample(r) ; i = i + 1 }\nprint(xs)", { rng: B.makeRng(1) }).out) !==
     JSON.stringify(X.run("r := qubit(1)\nH(r)\nxs := []\ni := 0\nwhile i < 12 { r = qubit(1) ; H(r) ; xs <- Sample(r) ; i = i + 1 }\nprint(xs)", { rng: B.makeRng(2) }).out), "Sample は乱数の種で変わる");
  const up = X.run("print(update([0.5, 0, 0.5], [1, 9, 3]))");
  ok(up.out[0] === "[0.35714, 0, 0.64286]", "update は事前のゼロを 0 のまま保つ (証拠が 9 あっても)");
  for (const [src, kind] of [["x = 1", "runtime"], ["r := qubit(2)\nCNOT(r, 0, 0)", "runtime"], ["r := qubit(11)", "runtime"], ["r := qubit(2)\nX(r, 1, 1)", "runtime"],
    ["while true { }", "fuel"], ["def f |n| { return f(n + 1) }\nf(0)", "fuel"], ["x := (1 +", "syntax"], ["x := 'abc", "lex"]]) {
    const c = X.certify(src);
    ok(c.same && !c.run.ok && c.run.kind === kind, "エラーの種類が両経路で同じ: " + JSON.stringify(src) + " → " + kind + "  got " + c.run.kind + "/" + c.build.kind);
  }
  const bell = X.run("r := qubit(2)\nH(r, 0)\nCNOT(r, 0, 1)\nRz(r, 1, 0.5)\nMeasure(r)", { mode: "build" });
  ok(X.toQasm(bell.rt) === 'OPENQASM 3.0;\ninclude "stdgates.inc";\nqubit[2] r0;\nh r0[0];\ncx r0[0], r0[1];\nrz(0.5) r0[1];\nbit[2] c0;\nc0 = measure r0;', "OpenQASM 3 の出力");
  ok(/EXT @bell#\d+ 1/.test(X.disassemble(g.build.program)) && /^rule @ghz#\d+ \|_1\|:/m.test(X.disassemble(g.build.program)), "コンパイラは規則の表示を 1 回だけ翻訳して呼び出す");
  const deep = X.certify('@reviser : grammar {\n rule "a" stmt [ a expr ] => { X(_1, 0) ; X(_1, 0) }\n rule "b" stmt [ b expr ] => { a _1 ; a _1 }\n rule "c" stmt [ c expr ] => { b _1 ; b _1 }\n}\nr := qubit(1)\nc r\nc r', { gateFuel: 12 });
  ok(deep.same && !deep.run.ok && deep.run.kind === "fuel" && deep.run.usedGates === 13 && deep.build.usedGates === 13, "検証の地平線: 量子命令が上限を超えたら、両経路とも同じ所で止まる");

  /* --- 位相コア --- */
  const a = X.softmax([2, -Infinity, 0.5, -Infinity, 1]), cg = X.cognitive(a, [[a, [0.3, 1.1, -2, 0.7, 3]], [[0.25, 0.25, 0.25, 0.25, 0], [1, 2, 3, 4, 5]]], [1, 0.7]);
  ok(cg.maxdiff < 1e-15 && cg.q[1] === 0 && cg.q[3] === 0 && near(cg.q.reduce((x, y) => x + y, 0), 1, 1e-12), "位相コア: |ψ|² = a (誤差 " + cg.maxdiff.toExponential(1) + ")、確信ゼロは 0 のまま");

  /* --- GPT: 逆伝播を数値微分と照合 --- */
  const gpt = new X.Gpt(["<bos>", "<eos>", "a", "b", "c", "d"], { d: 6, hidden: 8, ctx: 5, rng: B.makeRng(5) });
  const ids = [0, 2, 3, 2, 4], tg = [2, 3, 2, 4, 1];
  gpt.params().forEach((M) => M.g.fill(0));
  gpt.loss(ids, tg, true);
  let worst = 0, checked = 0;
  gpt.params().forEach((M) => {
    for (let i = 0; i < M.w.length; i += Math.max(1, Math.floor(M.w.length / 7))) {
      const w0 = M.w[i], h = 1e-5;
      M.w[i] = w0 + h; const lp = gpt.loss(ids, tg, false);
      M.w[i] = w0 - h; const lm = gpt.loss(ids, tg, false);
      M.w[i] = w0;
      worst = Math.max(worst, Math.abs((lp - lm) / (2 * h) - M.g[i])); checked++;
    }
  });
  ok(worst < 1e-6 && checked > 60, "Transformer の逆伝播が数値微分と一致 (最大のずれ " + worst.toExponential(1) + "、" + checked + " か所)");
  gpt.params().forEach((M) => M.g.fill(0));
  const toy = [["<bos>", "a", "b", "a", "b", "a", "b", "<eos>"], ["<bos>", "c", "d", "c", "d", "<eos>"]];
  const l0 = gpt.evaluate(toy); gpt.train(toy, 300, 0.02); const l1 = gpt.evaluate(toy);
  ok(near(l0, Math.log(6), 0.2) && l1 < l0 / 2, "学習前の損失は ≈ log V (未知の事前分布)、学習で下がる: " + l0.toFixed(2) + " → " + l1.toFixed(2));
  const n0 = gpt.count(), ixNew = gpt.addToken("e");
  ok(ixNew === 6 && gpt.count() === n0 + 6 + 6 + 1 && near(gpt.evaluate(toy), l1, 0.15), "語彙を足しても、学習済みの重みはそのまま");

  /* --- GPT: 文法に縛られた生成 --- */
  const U = new X.Singularity({ seed: 7 });
  ok(near(U.loss0, Math.log(X.baseVocab.length), 0.05), "シンギュラリティの出発点: 損失 ≈ log(語彙)");
  let allParse = true, zeroBroken = 0, masked = 0, maxdiff = 0;
  for (let k = 0; k < 6; k++) {
    const out = U.gpt.generate(U.grammar, { maxLen: 40, rng: B.makeRng(100 + k) });      /* 未学習の GPT でも */
    if (out.complete && X.prefixStatus(X.lex(out.tokens.join(" ")), U.grammar) !== "complete") allParse = false;
    zeroBroken += out.zeroBroken; masked += out.masked; maxdiff = Math.max(maxdiff, out.maxdiff);
  }
  ok(allParse && masked > 500 && zeroBroken === 0 && maxdiff < 1e-12, "未学習でも文法マスクで構文は必ず通る。落とした " + masked + " 個のゼロは位相コアの後も 0");

  /* --- シンギュラリティ --- */
  const rows = U.run(18), S = U.summary();
  ok(rows.every((r, i) => i === 0 || r.amp >= rows[i - 1].amp) && rows.every((r) => r.zeroBroken === 0 && r.maxdiff < 1e-12), "増幅率は減らない。毎世代、確信ゼロは保たれる");
  ok(S.horizonGen !== null && S.horizonGen <= 18 && S.amp > 512n, "暴走係数 1: 増幅率が検証の地平線 (512) を超える — 第 " + S.horizonGen + " 世代、最終 " + S.ampText);
  ok(S.doubling >= 8, "語が語から作られ、増幅率が 2 倍になった世代が 8 以上 (" + S.doubling + ")");
  ok(S.loss < S.loss0 / 2 && S.vocab === X.baseVocab.length + S.rules && S.rules === U.grammar.rules.length, "GPT の損失は半分以下に、語彙は規則の数だけ増える");
  const pre = rows.filter((r) => !r.past), post = rows.filter((r) => r.past);
  ok(pre.some((r) => r.verified > 0) && post.length >= 2 && post[post.length - 1].verified === 0 && post[post.length - 1].horizon > 0, "地平線の先では、GPT の書くプログラムを検証しきれない (検証済 0)");
  eq(U.ledger.filter((f) => f[0] === "singularity").length, 1, "特異点は台帳に 1 度だけ刻まれる");
  const w = U.order[U.order.length - 1], body = U.words[w].body;
  ok(U.words[w].amp === U.amp(body[0]) + U.amp(body[1]) && U.expand(w, 8).length === 8, "語の増幅率 = 構成する 2 つの命令の増幅率の和");
  const early = U.order.find((n) => U.words[n].amp <= 16n && U.words[n].body.some((b) => b.word));
  const ec = X.certify(U.prelude + "r := qubit(3)\n" + early + " r\nprint(norm(r))", { gateFuel: 4096 });
  ok(!!early && ec.same && ec.run.ok && ec.run.usedGates === Number(U.words[early].amp) && near(parseFloat(ec.run.out[0]), 1, 1e-9), "リバイザが刻んだ文法は普通の Bada として再実行でき、展開数は増幅率と一致");
  ok(U.prelude.trim().split("\n").length === S.rules && U.prelude.trim().split("\n").every((l) => /^@reviser : grammar \{ rule "w\d+" stmt \[ w\d+ expr \] => \{ .+ ; .+ \} \}$/.test(l)), "文法は追記のみ (1 世代 1 行)");
  const calm = new X.Singularity({ seed: 7, drive: 0 });
  calm.run(12);
  ok(calm.summary().horizonGen === null && calm.summary().amp < 64n, "暴走係数 0: 12 世代では地平線に届かない (増幅率 " + calm.summary().ampText + ")");
  const twin = new X.Singularity({ seed: 7 }); twin.run(3);
  eq(twin.history.map((r) => r.ampText + ":" + r.word), rows.slice(0, 3).map((r) => r.ampText + ":" + r.word), "同じ種なら同じ歴史 (決定的)");

  /* --- BadaMostik から --- */
  const ctx = { net: new B.zone.Net(B.mostik.peers), rng: B.makeRng(1) };
  const run = B.mostik.ask("r := qubit(2)\nH(r, 0)\nCNOT(r, 0, 1)\nprint(Measure(r))", ctx);
  ok(run.sys === "xpgpt" && run.xpgpt.mode === "run" && /一致 ✓/.test(run.text) && /\[0\.5, 0, 0, 0\.5\]/.test(run.text) && run.gui.type === "table", "chat から Bada のソース → 両経路で実行");
  ok(B.mostik.ask("qubit 2\nH 0\nCNOT 0 1", ctx).sys === "quantum", "従来の量子 Bada 実行系 (行ごとの命令) はそのまま");
  const em = B.mostik.ask("@xpgpt emit r := qubit(1)\nH(r)\nMeasure(r)", ctx);
  ok(em.xpgpt.mode === "emit" && /OPENQASM 3\.0/.test(em.gui.text) && /CALL H 1/.test(em.gui.text), "emit → バイトコードと OpenQASM 3");
  const sg = B.mostik.ask("シンギュラリティ 2", ctx), sg2 = B.mostik.ask("シンギュラリティ リセット 1", ctx);
  ok(sg.sys === "xpgpt" && sg.xpgpt.rows.length === 2 && sg.gui.type === "table" && sg2.xpgpt.summary.gens === 1, "chat から世代を進める / リセット");
  const gen = B.mostik.ask("@xpgpt 生成", ctx);
  ok(gen.xpgpt.mode === "generate" && gen.xpgpt.gen.zeroBroken === 0 && /^r := qubit \( 3 \)/.test(gen.xpgpt.gen.tokens.join(" ")), "chat から GPT に 1 本書かせる");
  ok(B.mostik.ask("@xpgpt 文法", ctx).gui.rows.length === 1 && B.mostik.ask("Bada XP GPT 使い方", ctx).xpgpt.mode === "help", "文法台帳の表示とヘルプ");
  ok(B.mostik.ask("12 の階乗を計算して", ctx).sys === "xp" && B.mostik.ask("Bada XP で要約 a。b。", ctx).sys === "xp", "Bada XP への振り分けは変わらない");
  ok(B.metaphor.interpret("ウロボロスを回して")[0].sys === "xpgpt", "隠喩「ウロボロス」→ Bada XP GPT");
  ok(!/\beval\s*\(|new Function|fetch\s*\(|XMLHttpRequest|localStorage/.test(fs.readFileSync(path.join(__dirname, "..", "src", "xpgpt.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")), "xpgpt.js は eval もネットワークも保存領域も使わない");
}

console.log("\n" + (fail ? "FAILED" : "ALL PASS") + " — " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
