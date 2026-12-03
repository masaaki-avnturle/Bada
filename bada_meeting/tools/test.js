/*
 * test.js — Bada 思念会議の単体テスト (Node だけで動く)
 *   node bada_meeting/tools/test.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const En = require("../src/entropy.js"), Ag = require("../src/agents.js"), M = require("../src/meeting.js"), T = require("../src/thought.js"), N = require("../src/net.js");
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra !== undefined ? "  → " + String(extra).slice(0, 300) : "")); } };
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-9);

console.log("エントロピー方程式群");
ok(near(En.density(Math.E), Math.E) && En.density(1) === 0, "(E1) x log x");
ok(near(En.entropy(En.bag("alpha beta gamma delta")), Math.log(4)), "(E1) 一様な 4 語は log 4");
ok(near(En.divergence(En.bag("alpha beta"), En.bag("alpha beta")), 0) && near(En.divergence(En.bag("alpha beta"), En.bag("gamma delta")), Math.LN2), "ずれは 0 から log 2");
ok(En.gate(Math.log(1.7632228343518968) + 1e-9, 0).pass && !En.gate(Math.log(1.7632228343518968) - 1e-6, 0).pass, "(E2) D = 0 のしきい値は x log x = 1 の根");
ok(En.gate(2, 0.2).margin > En.gate(2, 0.6).margin, "(E2) ずれが大きいほど門は厳しい");
let z = 0, half = 0; for (let r = 1; r < 200000; r++) { z += En.kernel(r); if (r === 100000) half = z; }
ok(z - half < 1e-7 && z > 0.69 && z < 0.70 && En.kernel(1) > En.kernel(2), "(E3) 核の総和は収束する (約 0.693)", z);
ok(En.flow([0.5, 0.5, 0.5]) === 0 && En.flow([0.1, 0.6, 0.1]) > En.flow([0.3, 0.35, 0.3]), "(E4) 話題が飛ぶほど流れ F が大きい");
ok(En.tokens("予約アプリを3か月で作りたい").includes("予約") && En.tokens("アプリケーションエンジニア").includes("アプリケーションエンジニア"), "字句化");

console.log("役割の能力");
ok(Ag.domainOf("予約アプリ").name === "予約・日程" && Ag.domainOf("チャット").name === "メッセージング" && Ag.domainOf("何か便利なもの").name === "一般", "分野の判定");
ok(Ag.deadlineOf("3か月で") === 13 && Ag.deadlineOf("10週間") === 10 && Ag.deadlineOf("１２週間") === 12 && Ag.deadlineOf("すぐに") === null, "期限の読み取り");
ok(Ag.platformsOf("AndroidとWindows").join() === "Android,Windows" && Ag.platformsOf("勤怠管理").join() === "Web", "対応環境の判定");
const f1 = [{ name: "a", weeks: 2 }, { name: "b", weeks: 3 }], e1 = Ag.estimate(f1, ["Web"], 2), e2 = Ag.estimate(f1, ["Android", "iOS"], 2);
ok(e1.impl === 5 && near(e1.person_weeks, 8) && near(e1.calendar_weeks, 4) && near(e2.impl, 6.8, 0.05), "見積りの計算 (工程の上乗せ・環境数の上乗せ)", JSON.stringify(e1));
ok(Ag.directive("期限を8週間にしましょう").deadline_weeks === 8 && Ag.directive("8週間かかりました") === null, "人の発言の指示を読む");

console.log("会議");
const kinds = mt => mt.msgs.map(m => m.kind).join(" ");
const a = M.runLocal("スマホ向けの予約アプリを3か月で作りたい");
ok(kinds(a) === "agenda propose estimate concern revise estimate schedule agree agree decide", "期限を超える → 範囲を絞って決定", kinds(a));
const pa = a.msgs.filter(m => m.kind === "revise")[0].data, sa = a.msgs.find(m => m.kind === "schedule").data;
ok(pa.later.length === 1 && pa.later[0].name === "口コミ" && pa.features.every(f => f.priority <= pa.later[0].priority), "優先度の低い機能から次期へ回す");
ok(sa.total_weeks <= 13 && near(sa.milestones[sa.milestones.length - 1].end_week, sa.total_weeks), "日程は期限に収まり、工程の合計と一致する", JSON.stringify(sa.milestones));
const b = M.runLocal("社内の勤怠管理をWebで");
ok(kinds(b) === "agenda propose estimate schedule agree agree decide" && b.msgs.find(m => m.kind === "schedule").data.deadline_weeks === null, "期限の指定が無ければ見積りを期限にする", kinds(b));
const c = M.runLocal("AndroidとWindows向けチャットアプリを4週間で"), sc = c.msgs.find(m => m.kind === "schedule").data, rc = c.msgs.find(m => m.kind === "revise");
ok(c.decided() && rc.data.features.every(f => f.priority === 1) && /これ以上削れません/.test(rc.text) && sc.total_weeks <= rc.data.deadline_weeks, "最重要の機能は削らず、期限の延長を提案する", rc.text);
ok(["学習アプリ", "健康記録アプリを2か月で", "パズルゲームを6週間で", "EC サイトを Web で 5 か月", "何か便利なものを作りたい"].every(t => M.runLocal(t).decided()), "どの分野でも決定に至る");
const off = new M.Meeting();
off.add({ seq: 0, role: "host", kind: "agenda", text: "スマホ向けの予約アプリを3か月で作りたい" });
ok(!off.add({ seq: 1, kind: "comment", text: "今日の昼ごはんは何にしますか" }).measure.pass && off.add({ seq: 2, kind: "comment", text: "予約の取り消しは前日までにしたい" }).measure.pass, "門 (E2): 議題から外れた発言は通らず、議題に沿う発言は通る");
ok(off.add({ seq: 2, kind: "comment", text: "重複" }) === null && off.stats().off_topic === 1, "同じ番号の発言は 2 度入らない");
ok(off.next("kikaku").kind === "propose", "人の発言が挟まっても役割は議題に応じる");
const md = a.minutes();
ok(/## 1\. 企画/.test(md) && /## 3\. 日程/.test(md) && /決定済み/.test(md) && /次期に回す機能: 口コミ/.test(md) && /担当者による確認が必要/.test(md), "議事録と計画書");

console.log("入力 (電鍵・候補・ポインタ)");
const lex = T.lexicon(a.msgs), p0 = T.predict("", lex, 8), p1 = T.predict("見", lex, 5);
ok(p0.length === 8 && p0.every(x => T.PHRASES.includes(x.text)) && near(p0.reduce((s, x) => s + x.p, 0), 1), "入力が空のときは定型句。確率の合計は 1");
ok(p1.length > 0 && p1.every(x => x.text.startsWith("見") && "見" + x.insert === x.text), "頭の文字から続きを予測する", JSON.stringify(p1));
ok(T.predict("1 行目\n予約と", lex, 5).some(x => x.text === "予約と取り消し"), "複数行でも、最後の行の末尾から候補を出す");
ok(p0.every((x, i) => i === 0 || x.p <= p0[i - 1].p), "候補は確率の高い順");
const uniq = t => new Set(Object.values(t)).size === Object.keys(t).length;
ok(uniq(T.KANA) && uniq(T.LATIN), "モールス符号表に重複がない (和文 " + Object.keys(T.KANA).length + " 字 / 欧文 " + Object.keys(T.LATIN).length + " 字)");
ok(T.LATIN.S === "..." && T.LATIN.O === "---" && T.KANA["い"] === ".-" && T.KANA["ん"] === ".-.-." && T.decodeSymbol("--.--", "kana") === "あ" && T.decodeSymbol("......", "kana") === null, "符号表の値");
ok(T.append("か", "゛") === "が" && T.append("は", "゜") === "ぱ" && T.append("ん", "゛") === "ん" && T.append("", "゛") === "" && T.append("a", "b") === "ab", "濁点・半濁点は直前のかなに付く");
ok(T.toMorse("しゅっぱつ", "kana") === T.toMorse("しゆつはつ", "kana").replace(/-\.\.\. \.--\.$/, "-... ..--. .--."), "小書きの字は大きい字の符号で送る");
ok(T.toMorse("が", "kana") === ".-.. .." && T.toMorse("sos", "latin") === "... --- ...", "文字 → 符号");
// 電鍵: 長短と間合いだけで打つ
function keyIn(text, mode, unit) {
  const k = new T.Keyer(unit, mode); let t = 0, out = "";
  const emit = evs => evs.forEach(e => { if (e.char) out = T.append(out, e.char); });
  for (const line of text.split("\n")) {
    if (out || line !== text.split("\n")[0]) out += "\n";
    for (const sym of T.toMorse(line, mode).split(" ")) {
      if (sym === "/") { t += 7 * unit; emit(k.tick(t)); continue; }
      for (const c of sym) { emit(k.down(t)); t += c === "." ? 0.8 * unit : 3.2 * unit; emit(k.up(t)); t += 0.9 * unit; }
      t += 3 * unit; emit(k.tick(t));
    }
    t += 10 * unit; emit(k.tick(t));
  }
  return out;
}
ok(keyIn("よやくあぷりをつくりたいです。", "kana", 100) === "よやくあぷりをつくりたいです。", "電鍵: 和文を長短だけで入力できる");
ok(keyIn("きげんは\n12しゅうかん", "kana", 150) === "きげんは\n12しゆうかん", "電鍵: 複数行 (改行は Enter)。小書きの字は大きい字になる", JSON.stringify(keyIn("きげんは\n12しゅうかん", "kana", 150)));
ok(keyIn("sos help 73", "latin", 100).trim() === "sos help 73", "電鍵: 欧文は語の間に空白が入る", JSON.stringify(keyIn("sos help 73", "latin", 100)));
const kk = new T.Keyer(100, "kana"); kk.down(0); kk.up(50); kk.down(140); kk.up(190); kk.down(280); kk.up(330); kk.down(420); kk.up(470); kk.down(560); kk.up(610); kk.down(700); kk.up(750);
ok(kk.tick(1100)[0].unknown === "......" && kk.idle(1200), "表にない符号は文字にせず知らせる");
const km = new T.Keyer(100, "kana"); km.down(0); km.up(50); km.tick(400); km.setMode("latin");
ok(km.tick(5000).length === 0 && km.idle(5000), "和文 / 欧文を切り替えた直後に余分な空白が入らない");

ok(T.dwellMs(p0[0], 8, 800) < T.dwellMs(p0[7], 8, 800) && T.dwellMs(p0[0], 8, 800) >= 280 && T.dwellMs(p0[7], 8, 800) <= 1280 && T.dwellMs(p1[0], 1, 800) === 280, "ポインタの滞留: 確からしい候補ほど短い (基準の 0.35〜1.6 倍)");
ok(T.GRID.length === 11 && T.GRID.join("").includes("↵") && T.GRID.join("").includes("゛"), "かな盤に改行と濁点がある");

console.log("音響電信 (Bada Telegraph の FSK モデム)");
const Tg = require("../src/telegraph.js"), Ac = require("../src/acoustic.js");
ok(Tg.F_SPACE === 1000 && Tg.F_MARK === 1600 && Tg.BAUD === 100, "Bada Telegraph と同じ 1000 / 1600 Hz・100 baud");
const fb = Tg.frameBytes([1, 2, 3]);
ok(fb[0] === 0x7E && fb[1] === 3 && fb[5] === ((0x7E + 3 + 1 + 2 + 3) & 0xFF), "フレーム = SOF 0x7E + 長さ + 本体 + チェックサム");
let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 - 0.5; };
function channel(texts, sr, gain, noise, chunk) {
  const sig = []; const sil = n => { for (let i = 0; i < n; i++) sig.push(0); };
  sil(Math.round(sr * 0.31));
  texts.forEach(t => { Tg.modulate(new TextEncoder().encode(t), sr).forEach(v => sig.push(v * gain)); sil(Math.round(sr * 0.27)); });
  const x = Float32Array.from(sig, v => v + noise * 2 * rnd()), got = [], d = new Tg.Demodulator(sr, p => got.push(new TextDecoder().decode(p)));
  for (let i = 0; i < x.length; i += chunk) d.feed(x.subarray(i, i + chunk));
  return got;
}
const texts = ["hello", "議題: 予約アプリ\n2 行目\n3 行目", "x".repeat(255)];
ok(JSON.stringify(channel(texts, 44100, 0.9, 0, 4096)) === JSON.stringify(texts), "変調 → 復調 (複数行・255 バイトを含む)");
ok(JSON.stringify(channel(texts, 48000, 0.5, 0.05, 4096)) === JSON.stringify(texts), "48 kHz・音量半分・雑音あり");
ok(JSON.stringify(channel(texts, 44100, 0.6, 0.3, 1024)) === JSON.stringify(texts), "雑音が信号の半分の振幅でも復調できる");
ok(channel(texts, 44100, 0.5, 0.6, 4096).length === 0, "雑音が信号を上回ると復調しない (誤った文章も出さない)");
let falseFrames = 0; const dn = new Tg.Demodulator(44100, () => falseFrames++);
dn.feed(Float32Array.from({ length: 44100 * 10 }, () => 0.5 * rnd())); dn.feed(new Float32Array(44100 * 3));
ok(falseFrames === 0, "雑音と無音だけではフレームを検出しない");
const pk = Tg.encodeMessage({ seq: 3, role: "planner", kind: "concern", text: "x" }, true, Ac.hash4("x"))[0], dp = Tg.decodePacket(pk);
ok(pk.length === 15 && dp.type === 1 && dp.seq === 3 && dp.role === "planner" && dp.kind === "concern" && dp.body.length === 4, "役割の発言は 15 バイトのパケット (本文は送らずハッシュだけ)");
ok(Tg.seconds(pk.length) < 2.1, "役割の発言 1 つの送信は約 2 秒", Tg.seconds(pk.length));
const bad = pk.slice(); bad[4] ^= 1;
ok(Tg.decodePacket(bad) === null && Tg.decodePacket(Uint8Array.from([1, 2, 3])) === null, "CRC-16 が合わないパケットは捨てる");
const long = "長い発言です。\n".repeat(60), lp = Tg.encodeMessage({ seq: 1, role: "guest", kind: "comment", text: long }, false, null), asm = new Tg.Assembler();
let joined = null; lp.forEach(q => { joined = asm.add(Tg.decodePacket(q)) || joined; });
ok(lp.length > 1 && lp.every(q => q.length <= 255) && joined === long, "長い複数行の文章は部分に分けて送り、組み立て直す (" + lp.length + " 部分)");
// 3 端末を、実際のモデム (変調 → 雑音 → 復調) でつないだ模擬の音響空間。drops 番目の送信は誰にも届かない
function acousticMeeting(agenda, drops, noise) {
  const sr = 16000, pend = [], air = []; let clock = 0, n = 0;
  const timers = { set: (f, ms) => { const h = { f, at: clock + ms }; pend.push(h); return h; }, clear: h => { const i = pend.indexOf(h); if (i >= 0) pend.splice(i, 1); } };
  const nodes = ["kikaku", "engineer", "planner"].map(role => {
    const nd = { role, mt: new M.Meeting() };
    nd.demod = new Tg.Demodulator(sr, f => nd.link.receive(f));
    nd.link = new Ac.AcousticLink({ meeting: () => nd.mt, timers, onMessage: m => { if (nd.mt.add(m)) nd.dirty = true; }, io: { transmit: p => air.push({ from: nd, p }) } });
    return nd;
  });
  nodes[0].link.send({ role: "host", kind: "agenda", text: agenda });
  for (let guard = 0; guard < 800; guard++) {
    if (air.length) {
      const { from, p } = air.shift(); if (drops.includes(n++)) continue;
      p.forEach(q => { const s = Tg.modulate(q, sr), x = Float32Array.from({ length: s.length + sr / 2 }, (_, i) => (i < s.length ? s[i] * 0.5 : 0) + noise * 2 * rnd()); nodes.forEach(o => { if (o !== from) o.demod.feed(x); }); });
      continue;
    }
    let acted = false;
    for (const nd of nodes) if (nd.dirty) { nd.dirty = false; const d = nd.mt.next(nd.role); if (d) { nd.link.send(Object.assign({ role: nd.role }, d)); acted = true; break; } }
    if (acted) continue;
    if (!pend.length) break;
    pend.sort((x, y) => x.at - y.at); const h = pend.shift(); clock = h.at; h.f();
  }
  return { same: new Set(nodes.map(nd => JSON.stringify(nd.mt.msgs.map(m => [m.seq, m.role, m.kind, m.text])))).size === 1, decided: nodes.every(nd => nd.mt.decided()), n, agenda: nodes[2].mt.msgs[0] && nodes[2].mt.msgs[0].text };
}
const multi = "スマホ向けの予約アプリを\n3か月で作りたい\n(複数行の議題)";
let r = acousticMeeting(multi, [], 0.05);
ok(r.same && r.decided && r.agenda === multi && r.n === 10, "音だけで 3 端末が会議し、議事録が一致する (送信 10 回)", JSON.stringify(r));
r = acousticMeeting(multi, [0], 0.1);
ok(r.same && r.decided, "最初の議題が届かなくても、要求と送り直しで追いつく", JSON.stringify(r));
r = acousticMeeting(multi, [0, 1, 2, 5, 9], 0.1);
ok(r.same && r.decided, "送信が 5 回失われても決定に至る", JSON.stringify(r));
r = acousticMeeting(multi, [3, 4, 7, 8, 12, 13], 0.15);
ok(r.same && r.decided, "別の箇所で 6 回失われても決定に至る", JSON.stringify(r));

console.log("パケット");
const raw = N.pack({ t: "msg", m: { text: "こんにちは" } });
ok(N.unpack(raw).m.text === "こんにちは", "パケットの往復");
let broken = false; try { N.unpack(raw.replace("こんにちは", "こんばんは")); } catch (e) { broken = true; }
ok(broken, "書き換えられたパケットを SHA-256 で検出する");

console.log("zone:// ウルトラネットワーク (元の zone-lib.bada との照合)");
const Zn = require("../src/zone.js"), P2 = require("../src/p2p.js");
const Bada = require("../../bada_gui_ide/www/bada.js"), zoneLib = fs.readFileSync(path.join(__dirname, "..", "..", "bada_gui_ide", "browser", "zone-lib.bada"), "utf8");
const zc = Zn.selfCheck(Bada, zoneLib);
ok(zc.ok, "移植した計算が、元の zone-lib.bada を Bada 処理系で実行した結果と一致 (ID・鍵・担当・経路・封印)", JSON.stringify(zc.checks || zc.error));
ok(zc.jones.trefoil === 919492 && zc.jones.figure8 === 400638, "Jones 鍵は元のコードで求める: 三葉 919492 / 8 の字 400638", JSON.stringify(zc.jones));
ok(Zn.peerId("tokyo.zone.jp") === Zn.zoneId("peer:tokyo.zone.jp") && Zn.ringDist(10, 4090) === 16 && Zn.ringDist(100, 300) === 200, "リング上の位置と距離");
ok(JSON.stringify(Zn.parse("zone://url.or.jp/labs/quantum")) === JSON.stringify({ host: "url.or.jp", path: "/labs/quantum", labels: ["url", "or", "jp"] }) && Zn.parse("https://x") === null, "zone:// の URL を読む");
const g1 = Zn.seal("複数行\nの本文", zc.jones.trefoil, 9), g2 = JSON.parse(JSON.stringify(g1)); g2[0][0] = (g2[0][0] + 1) % 65536;
ok(Zn.open(g1, zc.jones.trefoil) === "複数行\nの本文" && Zn.open(g2, zc.jones.trefoil) === null && Zn.open(g1, zc.jones.figure8) === null, "封印: 開ける / 書き換えは拒否 / 結び目が違えば拒否");
const ring8 = ["tokyo", "osaka", "nagoya", "sapporo", "fukuoka", "naha", "sendai", "kobe"].map(n => ({ name: n, id: Zn.peerId(n) }));
const hops = ring8.map(p => { const r = Zn.route(ring8, p.name, 3575); return r[r.length - 1] === Zn.nearest(ring8, 3575).name ? r.length - 1 : 99; });
ok(Math.max(...hops) <= 4, "貪欲な転送は、どこから始めても鍵に最も近い端末に着く (8 台で最大 " + Math.max(...hops) + " ホップ)", hops.join());
ok(Zn.neighbors(ring8, "tokyo").length === 3 && Zn.neighbors([ring8[0], ring8[1]], "tokyo").join() === "osaka", "隣接は 次・前・2 つ先");

console.log("P2P 網 (模擬の 8 台)");
function World(room) {
  const q = [], nodes = {}; let seed = 42; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const W = { nodes, auto: 0, links: [],
    add(name, role, key) {
      const nd = { name, role, mt: new M.Meeting() };
      nd.p = new P2.Node({ name, room: room || "kaigi", key: key || zc.jones.trefoil, random: rnd, minutes: () => nd.mt.msgs.map(m => { const c = Object.assign({}, m); delete c.measure; return c; }),
        onMeeting: m => { if (nd.mt.add(m)) nd.dirty = true; },
        validate: d => { if (d.kind === "agenda" || d.kind === "comment") return true; const x = nd.mt.next(d.role); return !!x && x.kind === d.kind && x.text === d.text; },
        onNeedLink: peer => nd.p.signal(peer, { type: "offer" }),
        onSignal: (from, b) => { if (b.type === "offer") nd.p.signal(from, { type: "answer" }); else { W.auto++; W.connect(name, from); } } });
      return nodes[name] = nd;
    },
    connect(a, b) {
      if (!nodes[a] || !nodes[b]) return; const ca = { open: true }, cb = { open: true };
      ca.send = t => q.push(() => ca.open && nodes[b] && nodes[b].p.receive(cb, t)); cb.send = t => q.push(() => cb.open && nodes[a] && nodes[a].p.receive(ca, t));
      W.links.push([a, b, ca, cb]); nodes[a].p.attach(ca); nodes[b].p.attach(cb);
    },
    remove(name) {                                        // 予告なしに消える (リンクが切れるだけ)
      W.links.filter(l => l[0] === name || l[1] === name).forEach(l => { l[2].open = l[3].open = false; const other = l[0] === name ? l[1] : l[0], ch = l[0] === name ? l[3] : l[2]; q.push(() => nodes[other] && nodes[other].p.closed(ch)); });
      W.links = W.links.filter(l => l[0] !== name && l[1] !== name); delete nodes[name];
    },
    pump(agents) {
      for (let g = 0; g < 300000; g++) {
        if (q.length) { q.shift()(); continue; }
        if (agents) { let acted = false; for (const nd of Object.values(nodes)) if (nd.dirty) { nd.dirty = false; if (nd.role && !nd.mt.decided()) { const d = nd.mt.next(nd.role); if (d) { nd.p.send(Object.assign({ role: nd.role }, d)); acted = true; break; } } } if (acted) continue; }
        break;
      }
    },
    same: () => new Set(Object.values(nodes).map(nd => JSON.stringify(nd.mt.msgs.map(m => [m.seq, m.role, m.kind, m.text])))).size === 1,
    all: f => Object.values(nodes).every(f)
  };
  return W;
}
const W = World(), n8 = ring8.map(p => p.name);
n8.forEach(n => W.add(n, { tokyo: "kikaku", naha: "engineer", fukuoka: "planner" }[n]));
for (let i = 0; i + 1 < n8.length; i++) W.connect(n8[i], n8[i + 1]);      // 手でつなぐのは一列 (7 本) だけ
W.pump(false);
ok(W.all(nd => Object.keys(nd.p.members).length === 8), "うわさで全 8 台を知る");
ok(W.auto > 0 && W.all(nd => Zn.neighbors(ring8, nd.name).every(x => nd.p.links[x])), "リング上の隣接 (次・前・2 つ先) へのリンクが、網を通した合図で自動的に張られる (" + W.auto + " 本)");
ok(new Set(Object.values(W.nodes).map(nd => nd.p.owner())).size === 1 && W.nodes.tokyo.p.owner() === Zn.nearest(ring8, Zn.zoneId("zone://kaigi.zone.jp/meeting")).name, "全台が同じ担当を選ぶ (部屋の鍵に最も近い端末: " + W.nodes.tokyo.p.owner() + ")");
W.nodes.sapporo.p.send({ role: "host", kind: "agenda", text: "スマホ向けの予約アプリを\n3か月で作りたい" }); W.pump(true);
ok(W.same() && W.all(nd => nd.mt.decided()) && W.nodes.osaka.mt.msgs.length === 10, "主催者なしで会議が決定に至り、8 台の議事録が一致する");
ok(W.all(nd => nd.p.rejects === 0), "同じ結び目どうしでは、封印を開けない電文は無い");
// 同じ役割が 2 台いても、発言は 1 回だけ採られる
const W2 = World(); ["a", "b", "c", "d"].forEach((n, i) => W2.add(n, ["kikaku", "kikaku", "engineer", "planner"][i])); W2.connect("a", "b"); W2.connect("b", "c"); W2.connect("c", "d"); W2.pump(false);
W2.nodes.a.p.send({ role: "host", kind: "agenda", text: "社内の勤怠管理をWebで" }); W2.pump(true);
ok(W2.same() && W2.all(nd => nd.mt.decided()) && W2.nodes.a.mt.msgs.filter(m => m.kind === "propose").length === 1, "同じ役割の端末が 2 台あっても、担当は続きとして正しい発言を 1 回だけ採る");
// 担当が予告なしに消える → 次に近い端末が引き継ぐ
const gone = W.nodes.tokyo.p.owner(); W.remove(gone); W.pump(false);
const rest8 = n8.filter(n => n !== gone);
ok(W.all(nd => Object.keys(nd.p.members).length === 7) && new Set(rest8.map(n => W.nodes[n].p.owner())).size === 1 && W.nodes[rest8[0]].p.owner() !== gone, "担当 (" + gone + ") が消えると、残りの全台が次に近い端末 (" + W.nodes[rest8[0]].p.owner() + ") を担当にする");
W.nodes[rest8[3]].p.send({ role: "host", kind: "agenda", text: "学習アプリを Web で" }); W.pump(true);
ok(W.same() && W.all(nd => nd.mt.decided()), "引き継いだ後も会議が成り立つ");
// 遅れて加わった端末は議事録を受け取る
W.add("late"); W.connect("late", rest8[0]); W.pump(false);
ok(W.nodes.late.mt.decided() && W.same(), "遅れて加わった端末にも議事録が届く");
// zone:// レコード
const zurl = "zone://kaigi.zone.jp/minutes", holder = W.nodes[rest8[1]].p.put(zurl, "議事録\n2 行目"); W.pump(false);
let got = null; W.nodes[rest8[5]].p.get(zurl, (st, t, pth) => { got = [st, t, pth]; }); W.pump(false);
ok(got && got[0] === 200 && got[1] === "議事録\n2 行目" && holder === Zn.nearest(W.nodes[rest8[1]].p.memberList(), Zn.zoneId(zurl)).name && !!W.nodes[holder].p.store[zurl], "PUT は URL の鍵に最も近い端末 (" + holder + ") が預かり、別の端末から GET できる", JSON.stringify(got));
W.nodes[rest8[2]].p.get("zone://kaigi.zone.jp/none", (st, t) => { got = [st, t]; }); W.pump(false);
ok(got[0] === 404, "無いレコードは 404 zone-not-found");
W.nodes[holder].p.store[zurl] = Zn.seal(JSON.stringify({ text: "偽物" }), zc.jones.figure8, 5);
W.nodes[rest8[5]].p.get(zurl, (st, t) => { got = [st, t]; }); W.pump(false);
ok(got[0] === 409, "別の結び目で封印されたレコードは 409 zone-guard-reject");
// 結び目 (鍵) が違う端末は網に入れない
const X = W.add("intruder", null, zc.jones.figure8); W.connect("intruder", rest8[0]); W.pump(false);
ok(Object.keys(X.p.members).length === 1 && X.mt.msgs.length === 0 && !W.nodes[rest8[0]].p.members.intruder && X.p.rejects > 0, "結び目が違う端末は、つないでも一覧に入らず、議事録も届かない");
delete W.nodes.intruder;
// 近づける隣が無いときは広げて届ける (一列だけの網で、端から端へ)
const W3 = World(); ["p1", "p2", "p3", "p4", "p5"].forEach(n => W3.add(n)); Object.values(W3.nodes).forEach(nd => { nd.p.onNeedLink = () => {}; });
for (let i = 1; i < 5; i++) W3.connect("p" + i, "p" + (i + 1)); W3.pump(false);
let sig = null; W3.nodes.p5.p.onSignal = (from, body) => { sig = [from, body.x]; }; W3.nodes.p1.p.signal("p5", { x: 7 }); W3.pump(false);
ok(sig && sig[0] === "p1" && sig[1] === 7 && W3.nodes.p5.p.lastRoute[0] === "p1" && W3.nodes.p5.p.lastRoute.length >= 3, "直結していない端末へも、中継して届く (経路 " + (W3.nodes.p5.p.lastRoute || []).join(" → ") + ")");
// 抜けるときは網に知らせる
W3.nodes.p3.p.leave(); W3.pump(false);
ok(!W3.nodes.p1.p.members.p3 && !W3.nodes.p5.p.members.p3, "leave() で抜けると、全台の一覧から外れる");

console.log("Bada XP (元の bada_ruby/mobile/www/index.html との照合)");
const XP = require("../src/badaxp.js"), Pl = require("../src/plugins.js");
const xpHtml = fs.readFileSync(path.join(__dirname, "..", "..", "bada_ruby", "mobile", "www", "index.html"), "utf8");
const xpSrc = xpHtml.slice(xpHtml.indexOf("const LANCZOS_G"), xpHtml.indexOf("function capabilities("));
const xpBox = {}; vm.createContext(xpBox);
vm.runInContext(xpSrc.slice(0, xpSrc.indexOf("function classifyReq(")) + xpSrc.slice(xpSrc.indexOf("function splitSentences(")) + "\nthis.O = { xi, shannon, tokenize, localReply, localEquation, summarize, keywords, gamma, beta };", xpBox);
const samples = ["リーマン予想とは", "スマホ向けの予約アプリを\n3か月で作りたい", "Hello world 123", "企画です。分野は「予約・日程」と見ました。対象は予約を受ける事業者。機能は優先度順に考えています。期限は 13 週間です。"];
ok(samples.every(t => near(XP.xi(t), xpBox.O.xi(t), 1e-12) && near(XP.shannon(XP.tokenize(t)), xpBox.O.shannon(xpBox.O.tokenize(t)), 1e-12)), "不変量 Ξ とエントロピー H が元のコードと一致");
ok(samples.every(t => XP.localReply(t) === xpBox.O.localReply(t) && XP.localEquation(t) === xpBox.O.localEquation(t)), "理論文と式の選び方が元のコードと一致");
ok(samples.every(t => XP.summarize(t, 2) === xpBox.O.summarize(t, 2) && JSON.stringify(XP.keywords(t, 5)) === JSON.stringify(xpBox.O.keywords(t, 5))) && near(XP.gamma(5), 24, 1e-9) && near(XP.beta(2, 3), 1 / 12, 1e-12), "抜粋・頻出語・Γ・β が元のコードと一致");

console.log("プラグイン (拡張機能)");
const plugDir = path.join(__dirname, "..", "src", "plugins"), bundledSrc = fs.readdirSync(plugDir).filter(f => f.endsWith(".bada")).sort().map(f => fs.readFileSync(path.join(plugDir, f), "utf8"));
let changes = 0; const host = new Pl.Host(Bada, { onChange: () => changes++ });
host.addNative(XP.plugin);
ok(bundledSrc.length === 2 && bundledSrc.every(src => host.addBada(src, true).ok), "同梱の Bada プラグイン (risk / tally) が入る");
const pm = M.runLocal("スマホ向けの予約アプリを\n3か月で作りたい"), plain = pm.msgs.map(m => { const c = Object.assign({}, m); delete c.measure; return c; }), pctx = { msgs: plain };
const notesAt = k => host.notes(plain[k], { msgs: plain.slice(0, k + 1) });
ok(notesAt(0).length === 0 && notesAt(1).some(n => n.id === "xp" && /^Ξ = 0\.\d{4} · H = /.test(n.text)), "フック on_message: Bada XP が発言に Ξ の注記を付ける (議題には付けない)");
const concern = plain.findIndex(m => m.kind === "concern");
ok(notesAt(concern).some(n => n.id === "risk" && /これまで 1 件/.test(n.text)) && !notesAt(1).some(n => n.id === "risk"), "Bada プラグイン risk: リスクに触れた発言だけに注記し、MINUTES から件数を数える", JSON.stringify(notesAt(concern)));
ok(/リスクに触れた発言: 3 件/.test(host.command("/risk", pctx).text) && /- planner: /.test(host.command("/risk", pctx).text), "フック on_command: /risk が一覧を返す", host.command("/risk", pctx).text);
ok(/- kikaku: 3 回、\d+ 文字/.test(host.command("/tally", pctx).text) && /- engineer: 3 回/.test(host.command("/tally", pctx).text), "/tally が役割ごとの発言数を数える", host.command("/tally", pctx).text);
ok(host.command("/xp リーマン予想とは", pctx).text.indexOf(XP.localReply("リーマン予想とは")) === 0 && /使い方/.test(host.command("/xp", pctx).text), "/xp が Bada XP の理論文を返す");
ok(/● \/xp/.test(host.command("/plugins", pctx).text) && /\/nope というプラグインはありません/.test(host.command("/nope", pctx).text) && host.command("ふつうの発言", pctx) === null, "/plugins は一覧。知らない命令は断る。命令でない発言は通す");
const sect = host.minutes(pctx);
ok(/## プラグイン: Bada XP/.test(sect) && /## プラグイン: リスク見張り\n\n- リスク・超過・遅れに触れた発言: 3 件 \/ 全 10 件/.test(sect) && /## プラグイン: 発言の集計/.test(sect), "フック on_minutes: 議事録に各プラグインの節が加わる");
// 利用者が追加する
const hello = '# plugin: hello\n# name: あいさつ\n# description: 見本\n@reviser : extension bada {\n    fun on_command |args| """\n        return "こんにちは、" + args + " さん。議事録は " + len(MINUTES) + " 件。"\n    """\n}\n';
const added = host.addBada(hello, false);
ok(added.ok && added.plugin.name === "あいさつ" && added.plugin.hooks.join() === "on_command" && host.command("/hello 山口", pctx).text === "こんにちは、山口 さん。議事録は 10 件。", "プラグインを追加して、すぐ命令として使える", host.command("/hello 山口", pctx).text);
ok(host.command('/hello "引用" と\n改行 \\ 記号', pctx).text.indexOf('こんにちは、"引用" と\n改行 \\ 記号 さん') === 0, "引数の引用符・改行・記号はそのまま渡る (コードとして解釈されない)");
host.setEnabled("hello", false);
ok(/止めてあります/.test(host.command("/hello x", pctx).text) && !host.active().some(p => p.id === "hello"), "切にしたプラグインは動かない");
const restored = new Pl.Host(Bada); restored.addNative(XP.plugin); bundledSrc.forEach(src => restored.addBada(src, true)); restored.load(host.save());
ok(restored.find("hello") && !restored.find("hello").enabled && restored.find("risk").enabled, "追加したプラグインと入 / 切は保存して復元できる");
ok(host.remove("hello") && !host.find("hello") && !host.remove("xp") && !host.remove("risk"), "追加したものは削除できる。組み込みと同梱は削除できない");
// 入れられないもの
const tryAdd = src => host.addBada(src, false);
ok(!tryAdd("# name: x\n@reviser : extension bada { fun on_command |a| \"\"\" return 1 \"\"\" }").ok && !tryAdd("# plugin: xp\n@reviser : extension bada { fun on_command |a| \"\"\" return 1 \"\"\" }").ok && !tryAdd("# plugin: plugins\n@reviser : extension bada { fun on_command |a| \"\"\" return 1 \"\"\" }").ok, "見出しの無いもの・組み込みと同じ名前は入れない");
ok(!tryAdd("# plugin: nohook\n@reviser : extension bada { fun other |a| \"\"\" return 1 \"\"\" }").ok && !tryAdd("# plugin: cplug\n@reviser : extension c { fun on_command |a| \"\"\" return 1; \"\"\" }").ok && !tryAdd("# plugin: big\n" + "#".repeat(21000)).ok, "フックの無いもの・bada 以外の拡張・大きすぎるものは入れない");
// 暴走するプラグインは止まる
ok(tryAdd('# plugin: spin\n@reviser : extension bada {\n fun on_message |r, k, t, s| """\n while (true) { x := 1 }\n """\n}').ok, "無限ループを含むプラグインも入れることはできる (呼ぶまで分からない)");
const t0 = Date.now(), n1 = host.notes(plain[1], pctx), n2 = host.notes(plain[2], pctx), n3 = host.notes(plain[3], pctx);
ok(/エラー: .*budget/.test(n1.find(n => n.id === "spin").text) && /止めました/.test(n3.find(n => n.id === "spin").text) && !host.find("spin").enabled && Date.now() - t0 < 20000, "無限ループは実行ステップの上限で打ち切り、3 回続いたら自動で止める (" + (Date.now() - t0) + " ms)");
ok(n1.some(n => n.id === "xp") && host.notes(plain[4], pctx).every(n => n.id !== "spin"), "ほかのプラグインは影響を受けない");
ok(changes > 0, "変更は onChange で通知される (保存用)");

console.log("Bada Predict (Bada Precog の Predictor の移植)");
const BP = require("../src/badapredict.js"), seedDir = path.join(__dirname, "..", "src", "seed"), seedTexts = fs.readdirSync(seedDir).sort().map(f => fs.readFileSync(path.join(seedDir, f), "utf8"));
const prd = new BP.Predictor(8); seedTexts.forEach(t => prd.train(t));
ok(prd.complete("man")[0].word === "manifold" && prd.complete("多様")[0].word === "多様体", "補完: man → manifold、多様 → 多様体 (元の説明どおり)");
ok(prd.complete("MAN")[0].word === "manifold" && prd.complete("").length === 0 && prd.complete("zzz").length === 0, "英字は大文字小文字を区別しない。該当なしは空");
const nx = prd.predictNext(["ゼータ"]);
ok(nx[0].word === "関数" && nx[0].kind === "bigram" && near(nx.reduce((a, c) => a + c.probability, 0), 1, 1e-9), "次の語: ゼータ → 関数 (2-gram)。確率の合計は 1");
ok(prd.predictNext(["リーマン", "ゼータ"])[0].kind === "trigram" && prd.predictNext(["存在しない語"])[0].kind === "unigram", "3-gram を優先し、証拠が無ければ頻出語に戻る");
const tiny = new BP.Predictor(4); tiny.train("a b a b a c");
const tn = tiny.predictNext(["a"]);
ok(tn[0].word === "b" && near(tn[0].probability, 3 / 5) && near(tn[1].probability, 2 / 5), "確率は softmax(log(回数 + 1)) = (回数 + 1) の比", JSON.stringify(tn));
ok(prd.suggest("the man")[0].word === "manifold" && prd.suggest("ゼータ ")[0].word === "関数", "suggest: 語の途中なら補完、区切りのあとなら次の語");
const before = prd.predictNext(["予約"]).map(c => c.word).join(); prd.observe("予約 取り消し"); prd.observe("予約 取り消し");
ok(prd.predictNext(["予約"])[0].word === "取り消し" && before.indexOf("取り消し") < 0, "observe: 打った語をその場で学ぶ");
ok(BP.segment("スマホ向けの予約アプリを3か月で作りたい。OK?") === "スマホ 向 けの 予約 アプリ を 3 か 月 で 作 りたい OK", "字種の変わり目で区切る (粗い区切り)", BP.segment("スマホ向けの予約アプリを3か月で作りたい。OK?"));
const predict = BP.makePlugin(seedTexts), host2 = new Pl.Host(Bada); host2.addNative(predict);
plain.forEach(m => host2.notes(m, pctx)); const learned = predict.predictor.totalTokens; plain.forEach(m => host2.notes(m, pctx));
ok(learned > 369 && predict.predictor.totalTokens === learned && host2.notes(plain[1], pctx).length === 0, "プラグイン: 発言を 1 度だけ学び、注記は付けない");
const sg = host2.suggest("期限は13週間です。\n予約と", pctx);
ok(sg.length > 0 && sg[0].from === "Bada Predict" && sg[0].insert === "取" && sg[0].p > 0.3, "フック on_suggest: 会議で出た語の続きを入力候補に出す (最後の行から)", JSON.stringify(sg.slice(0, 2)));
ok(host2.suggest("the man", pctx)[0].insert === "ifold" && host2.suggest("", pctx).length === 0 && host2.suggest("こんにちは。", pctx).length === 0, "補完は残りの文字だけを足す。手掛かりが無ければ候補を出さない");
ok(/「予約」の続き \(補完\):\n- 予約\S+ +\d+\.\d%/.test(host2.command("/predict 予約", pctx).text) && /語彙 \d+ 語/.test(host2.command("/predict", pctx).text), "/predict が候補と確率を表示する", host2.command("/predict 予約", pctx).text);
const sugBada = '# plugin: quick\n# name: 定型\n@reviser : extension bada {\n    fun on_suggest |left| """\n        if (contains(left, "期限")) { return "を延ばしましょう\\nを守りましょう" }\n        return ""\n    """\n}\n';
ok(host2.addBada(sugBada, false).ok && host2.suggest("期限", pctx).filter(c => c.from === "定型").map(c => c.insert).join("|") === "を延ばしましょう|を守りましょう" && !host2.suggest("予算", pctx).some(c => c.from === "定型"), "Bada プラグインも on_suggest で入力候補を足せる (1 行に 1 候補)");
host2.setEnabled("predict", false);
ok(!host2.suggest("the man", pctx).some(c => c.from === "Bada Predict"), "切にすると候補を出さない");

console.log("Mostik: 思念波 (文字を使わない交信)");
const Mo = require("../src/mostik.js"), GA = require("../src/genai.js");
ok(Mo.DOMAIN_WORDS.every((w, i) => Ag.domainOf(w + "のアプリを作る").name === Mo.DOMAIN_NAMES[i]), "分野の合い言葉は、その分野だけに当たる");
const canon = Mo.canonicalAgenda("スマホ向けの予約アプリを\n3か月で作りたい");
ok(canon === "予約のアプリを、Android・iOS 向けに、13 週間で作る" && Mo.canonicalAgenda(canon) === canon && JSON.stringify(Mo.agendaSpec(canon)) === '{"domain":2,"platforms":3,"deadline10":130}', "議題 ⇄ 数値 (分野・対応環境・期限)。数値から作った文章は、もう一度数値にしても変わらない", canon);
ok(["社内の勤怠管理をWebで", "パズルゲームを Linux で 6.5 週間", "何か便利なもの", "AndroidとWindows向けチャットアプリを4週間で"].every(t => { const c = Mo.canonicalAgenda(t); return Mo.canonicalAgenda(c) === c && M.runLocal(c).decided(); }), "どの議題も数値にでき、その文章で会議が成り立つ");
ok(JSON.stringify(Mo.intentOf("賛成です")) === "[0,0]" && JSON.stringify(Mo.intentOf("期限を 12.5 週間にしましょう")) === "[8,125]" && Mo.intentText(8, 125) === "期限を 12.5 週間にしましょう" && Mo.intentOf("今日は暑いですね") === null, "人の意思は一覧の番号と数値にする。一覧に無い文章は数値にできない");
// 文章を一切送らずに、会議から納品までを別の端末で再現する
const tx = new M.Meeting(), rx = new M.Meeting(); tx.build = rx.build = true; let tseq = 0; const wireLog = [];
const beam = m => { m.seq = tseq++; const w = Mo.pack(m); wireLog.push(JSON.stringify(w)); tx.add(m); const r = Mo.unpack(Object.assign({ seq: m.seq }, w), rx); if (r) rx.add(r); return !!r; };
let beamed = beam({ role: "host", kind: "agenda", text: canon });
for (let g = 0; g < 40 && !tx.done(); g++) for (const role of M.ORDER) { const d = tx.next(role); if (d) { beamed = beam(Object.assign({ role }, d)) && beamed; break; } }
beamed = beam({ role: "guest", kind: "comment", text: "賛成です" }) && beam({ role: "guest", kind: "comment", text: "期限を 12.5 週間にしましょう" }) && beamed;
const flat = mt => JSON.stringify(mt.msgs.map(m => [m.seq, m.role, m.kind, m.text]));
ok(beamed && flat(tx) === flat(rx) && tx.msgs.map(m => m.kind).join(" ") === "agenda propose estimate concern revise estimate schedule agree agree decide order deliver comment comment", "数値だけで、議題 → … → 決定 → 製作の指示 → 納品 を別の端末で再現できる");
const wireAll = wireLog.join("");
ok(!/[぀-ヿ一-鿿]/.test(wireAll) && wireLog.every(w => /^\{"w":"[A-Za-z0-9+\/=]+"\}$/.test(w)) && wireAll.length < 500, "電文に日本語の文字は 1 つも無い (14 発言で計 " + wireAll.length + " バイト。文章なら " + tx.msgs.reduce((a, m) => a + m.text.length, 0) + " 文字)");
ok(Mo.pack({ role: "guest", kind: "comment", text: "今日は暑いですね" }) === null, "一覧に無い自由な文章は、思念波では送れない");
const lone = new M.Meeting(); lone.build = true;
ok(Mo.unpack(Mo.pack(Object.assign({ seq: 1 }, tx.msgs[1])), lone) === null, "議事録が揃っていない端末は、役割の発言を再現できない (取り込まない)");
const forged = Mo.pack(Object.assign({}, tx.msgs[1])), fb2 = Mo.unb64(forged.w); fb2[10] ^= 1;
const rx2 = new M.Meeting(); rx2.add(Mo.unpack(Object.assign({ seq: 0 }, Mo.pack(tx.msgs[0])), rx2));
ok(Mo.unpack({ w: Mo.b64(fb2) }, rx2) === null && Mo.unpack({ w: "!!" }, rx2) === null && Mo.unpack(Mo.pack(Object.assign({}, tx.msgs[1])), rx2).text === tx.msgs[1].text, "書き換えられた電文・壊れた電文は取り込まない");
// P2P 網の上で: 思念波の端末と、文章の端末が混ざっても会議が成り立つ
const Wt = World(), sentFrames = [];
["a", "b", "c", "d"].forEach((n, i) => { const nd = Wt.add(n, [null, "kikaku", "engineer", "planner"][i]); nd.mt.build = true; nd.p.wire = { on: () => n !== "d", pack: Mo.pack, unpack: o => Mo.unpack(o, nd.mt) }; nd.p.validate = d => { if (d.kind === "agenda" || d.kind === "comment") return true; const x = nd.mt.next(d.role, true); return !!x && x.kind === d.kind && x.text === d.text; };
  const seal = nd.p._seal.bind(nd.p); nd.p._seal = o => { if (n !== "d" && !o.hello) sentFrames.push(JSON.stringify(o)); return seal(o); }; });
Wt.connect("a", "b"); Wt.connect("b", "c"); Wt.connect("c", "d"); Wt.pump(false);
Wt.nodes.a.p.send({ role: "host", kind: "agenda", text: canon });
for (let g = 0; g < 200000; g++) { Wt.pump(false); let acted = false; for (const nd of Object.values(Wt.nodes)) if (nd.dirty) { nd.dirty = false; if (nd.role && !nd.mt.done()) { const d = nd.mt.next(nd.role); if (d) { nd.p.send(Object.assign({ role: nd.role }, d)); acted = true; break; } } } if (!acted) break; }
ok(Wt.same() && Wt.all(nd => nd.mt.delivered()) && Wt.nodes.a.mt.msgs.length === 12, "P2P 網で、思念波の 3 台と文章の 1 台が混ざっても、納品まで進んで議事録が一致する", Wt.nodes.a.mt.msgs.map(m => m.kind).join(">"));
ok(sentFrames.length > 10 && !/[぀-ヿ一-鿿]/.test(sentFrames.join("")), "思念波の端末が送った会議の電文に、日本語の文字は無い (" + sentFrames.length + " 個)");
let refused = false; try { Wt.nodes.b.p.send({ role: "guest", kind: "comment", text: "自由な文章です" }); } catch (e) { refused = /思念波/.test(e.message); }
const beforeN = Wt.nodes.a.mt.msgs.length; Wt.nodes.b.p.send({ role: "guest", kind: "comment", text: "賛成です" }); Wt.pump(false);
ok(refused && Wt.same() && Wt.nodes.d.mt.msgs.length === beforeN + 1 && Wt.nodes.d.mt.msgs[beforeN].text === "賛成です", "思念波の端末は自由な文章を送れず、一覧の意思は全台に届く");
const lateT = Wt.add("late"); lateT.mt.build = true; lateT.p.wire = { on: () => true, pack: Mo.pack, unpack: o => Mo.unpack(o, lateT.mt) }; Wt.connect("late", "a"); Wt.pump(false);
ok(Wt.same() && lateT.mt.delivered(), "遅れて加わった端末は、数値の列から議事録を順に再現する");

console.log("Mostik: 製作 (プランナー → エンジニア)");
ok(M.runLocal("社内の勤怠管理をWebで").msgs.length === 7 && tx.msgs[10].role === "planner" && tx.msgs[10].kind === "order" && /APK/.test(tx.msgs[10].text) && /EXE/.test(tx.msgs[10].text) && /AppImage/.test(tx.msgs[10].text) && /論文/.test(tx.msgs[10].text) && tx.msgs[11].role === "engineer", "決定のあと、プランナーが製作を指示し、エンジニアが納品する (build を入れたときだけ)");
const dl1 = Mo.deliverables(tx), dl2 = Mo.deliverables(rx);
ok(dl1 && Object.keys(dl1.files).sort().join() === ".github/workflows/build.yml,.gitignore,README.md,app/cordova/config.xml,app/electron/main.js,app/electron/package.json,app/electron/preload.js,index.html,paper/paper.md,paper/paper.tex", "成果物: アプリ本体・ビルド一式・論文");
ok(dl1.sha256 === dl2.sha256 && dl1.sha256.length === 64 && Mo.deliverables(new M.Meeting()) === null, "同じ議事録からは、どの端末でも同じ ZIP ができる。決定前には作らない");
const tmpz = fs.mkdtempSync(path.join(require("os").tmpdir(), "kit-")), zpath = path.join(tmpz, "kit.zip"); fs.writeFileSync(zpath, dl1.zip);
const { spawnSync } = require("child_process"), hasUnzip = spawnSync("sh", ["-c", "command -v unzip"]).status === 0;
if (hasUnzip) {
  ok(spawnSync("unzip", ["-tq", zpath]).status === 0, "ZIP は unzip の検査を通る");
  spawnSync("unzip", ["-qo", zpath, "-d", path.join(tmpz, "out")]);
  ok(Object.keys(dl1.files).every(f => fs.readFileSync(path.join(tmpz, "out", f), "utf8") === dl1.files[f]), "展開した中身が元と一致する (日本語を含む)");
} else console.log("  - skip unzip の検査 (unzip なし)");
ok(Mo.crc32(new TextEncoder().encode("123456789")) === 0xCBF43926, "CRC-32 の検査値");
const wf = dl1.files[".github/workflows/build.yml"], pj = JSON.parse(dl1.files["app/electron/package.json"]);
ok(/cordova@12\.0\.0/.test(wf) && /android@12\.0\.1/.test(wf) && /gradle-7\.6\.4/.test(wf) && /npm run dist\b/.test(wf) && /npm run dist:linux/.test(wf) && /\*\.apk/.test(wf) && /\*\.exe/.test(wf) && /\*\.AppImage/.test(wf) && /\*\.deb/.test(wf), "ビルドの手順は、このリポジトリで実績のあるものと同じ (Cordova 12 / Electron)");
ok(/^https:\/\//.test(pj.homepage) && pj.author.email && pj.build.win.target.join() === "nsis,portable" && pj.build.linux.target.join() === "AppImage,deb" && pj.name === "bada-booking" && /<widget id="io\.github\.badameeting\.badabooking"/.test(dl1.files["app/cordova/config.xml"]), "Electron と Cordova の設定");
const syntax = src => { try { new vm.Script(src); return null; } catch (e) { return e.message; } };
ok(syntax(dl1.files["app/electron/main.js"]) === null && Mo.verifyApp(dl1.files["index.html"], dl1.plan, syntax).ok, "生成したアプリ本体と main.js は検査を通る");
ok(dl1.plan.features.every(f => dl1.files["index.html"].includes(f.name)) && /雛形/.test(dl1.files["index.html"]) && /まだ実装されていません/.test(dl1.files["index.html"]), "アプリ本体は決定した機能を一覧にし、雛形であることを画面に明記する");
ok(/^# 予約・日程アプリの企画・設計・日程/.test(dl1.files["paper/paper.md"]) && /## 7\. 限界/.test(dl1.files["paper/paper.md"]) && /\\begin\{document\}/.test(dl1.files["paper/paper.tex"]) && /\\end\{document\}/.test(dl1.files["paper/paper.tex"]) && /実測にもとづく評価ではない/.test(dl1.files["paper/paper.md"]), "論文 (Markdown と LaTeX)。限界を明記する");
const vbad = Mo.verifyApp('<!doctype html><html><body>' + dl1.plan.features.map(f => f.name).join(" ") + "x".repeat(300) + '<script src="https://cdn.example/x.js"></script><script>fetch("/a"); (</script></body></html>', dl1.plan, syntax);
ok(!vbad.ok && vbad.problems.some(x => /外部の資源や通信/.test(x)) && vbad.problems.some(x => /構文エラー/.test(x)) && Mo.verifyApp("<p>断片</p>", dl1.plan, syntax).problems.some(x => /完結した HTML/.test(x)), "検査: 外部の資源・通信、構文エラー、断片を見つける", JSON.stringify(vbad.problems));
fs.rmSync(tmpz, { recursive: true, force: true });

console.log("生成 AI (外部の API。通信は模擬)");
const goodHtml = tag => '<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>' + tag + '</title></head><body><h1>' + tag + '</h1><ul>' + dl1.plan.features.map(f => "<li>" + f.name + "</li>").join("") + '</ul><p>' + (tag === "A" ? "予約 " : "天気 ").repeat(60) + '</p><script>var x = 1;</script></body></html>';
const calls = [];
const fakeFetch = answers => async (u, init) => {
  const body = JSON.parse(init.body); calls.push({ u, headers: init.headers, body });
  const a = answers(u, body); if (a.status) return { ok: false, status: a.status, json: async () => ({ error: { message: a.message } }) };
  return { ok: true, status: 200, json: async () => u.includes("anthropic") ? { stop_reason: a.stop || "end_turn", content: [{ type: "thinking", thinking: "" }, { type: "text", text: a.text }] } : { choices: [{ message: { content: a.text }, finish_reason: "stop" }] } };
};
(async () => {
  const P1 = { kind: "anthropic", label: "Claude", key: "k1", model: "claude-opus-5-5" }, P2 = { kind: "openai", label: "B", key: "k2", baseUrl: "https://b.example/v1/", model: "model-b" }, P3 = { kind: "openai", label: "C", key: "k3", baseUrl: "https://c.example/v1", model: "model-c" };
  let r = await GA.ask(P1, "sys", "hello", fakeFetch(() => ({ text: "こんにちは" })));
  const c0 = calls[0];
  ok(r.ok && r.text === "こんにちは" && c0.u === "https://api.anthropic.com/v1/messages" && c0.headers["x-api-key"] === "k1" && c0.headers["anthropic-version"] === "2026-10-21" && c0.body.model === "claude-opus-5-5" && c0.body.max_tokens === 16000 && c0.body.system === "sys" && c0.body.messages[0].role === "user", "Claude: Messages API の形で依頼し、text ブロックだけを読む");
  ok(c0.body.fallbacks === "default" && c0.headers["anthropic-beta"] === "server-side-fallback-2026-07-01" && c0.body.output_config.effort === "high" && !("temperature" in c0.body) && !("thinking" in c0.body), "Claude: 断られたときの代替を有効にし、effort を明示する (temperature は送らない)");
  calls.length = 0; await GA.ask({ kind: "anthropic", key: "k", model: "claude-haiku-4-5" }, "s", "p", fakeFetch(() => ({ text: "x" })));
  ok(!("fallbacks" in calls[0].body) && !("output_config" in calls[0].body) && !("anthropic-beta" in calls[0].headers), "その指定に対応しないモデルには、fallbacks と effort を付けない");
  ok(!(await GA.ask(P1, "s", "p", fakeFetch(() => ({ text: "", stop: "refusal" })))).ok && /401/.test((await GA.ask(P1, "s", "p", fakeFetch(() => ({ status: 401, message: "invalid x-api-key" })))).error) && /通信できません/.test((await GA.ask(P1, "s", "p", async () => { throw new Error("offline"); })).error), "Claude: 拒否・エラー・通信失敗を、例外でなく結果として返す");
  calls.length = 0; r = await GA.ask(P2, "sys", "hello", fakeFetch(() => ({ text: "hi" })));
  ok(r.ok && r.text === "hi" && calls[0].u === "https://b.example/v1/chat/completions" && calls[0].headers.authorization === "Bearer k2" && calls[0].body.model === "model-b" && calls[0].body.messages.map(m => m.role).join() === "system,user", "OpenAI 互換: chat/completions の形で依頼する");
  ok(!(await GA.ask({ kind: "openai", key: "k" }, "s", "p", fakeFetch(() => ({ text: "x" })))).ok && GA.usable([P1, { kind: "openai", key: "k" }, { kind: "anthropic", key: "" }, P2]).length === 2, "接続先やキーが足りない設定は使わない");
  ok(GA.extractHtml("説明です。\n```html\n<!DOCTYPE html><html><body>x</body></html>\n```\n以上。") === "<!DOCTYPE html><html><body>x</body></html>\n" && GA.extractHtml("HTML はありません") === "", "応答から HTML 文書だけを取り出す");
  // 3 つの AI: 1 つは検査に落ち、2 つが通る → Claude がまとめる
  calls.length = 0;
  let b = await GA.buildApp([P1, P2, P3], dl1.plan, { checkScript: syntax, fetch: fakeFetch((u, body) => {
    if (u.includes("anthropic")) return { text: /候補 1/.test(body.messages[0].content) ? goodHtml("MERGED") : goodHtml("A") };
    return u.includes("b.example") ? { text: goodHtml("B") } : { text: '<!doctype html><html><body><script src="https://cdn.example/x.js"></script></body></html>' }; }) });
  ok(b.app && /<title>MERGED<\/title>/.test(b.app.html) && /2 個の候補を Claude がまとめたもの/.test(b.app.source) && calls.length === 4 && b.report.length === 4 && b.report.filter(x => x.ok).length === 3 && /不合格/.test(b.report[2].note), "3 つの AI に同時に依頼 → 検査 → 合格した 2 つの長所を Claude がまとめる", JSON.stringify(b.report));
  const mergeCall = calls[3].body.messages[0].content;
  ok(/候補 1 \(/.test(mergeCall) && /候補 2 \(/.test(mergeCall) && /<title>A<\/title>/.test(mergeCall) && /<title>B<\/title>/.test(mergeCall) && !/cdn\.example/.test(mergeCall), "まとめの依頼には、検査に通った候補だけを渡す");
  // まとめが検査に落ちたら、企画とのずれが小さい候補を採る
  b = await GA.buildApp([P1, P2], dl1.plan, { checkScript: syntax, fetch: fakeFetch((u, body) => u.includes("anthropic") ? { text: /候補 1/.test(body.messages[0].content) ? "<p>壊れた</p>" : goodHtml("A") } : { text: goodHtml("B") }) });
  ok(b.app && /<title>A<\/title>/.test(b.app.html) && /企画とのずれが最も小さいもの/.test(b.app.source) && /不採用/.test(b.report[2].note), "まとめが検査に落ちたら、合格した候補のうち企画とのずれ D が最も小さいものを採る", b.app && b.app.source);
  b = await GA.buildApp([P2, P3], dl1.plan, { checkScript: syntax, fetch: fakeFetch(u => ({ text: goodHtml(u.includes("b.example") ? "B" : "A") })) });
  ok(b.app && /<title>A<\/title>/.test(b.app.html) && b.report.length === 2, "Claude が無ければ、まとめずに選ぶ");
  b = await GA.buildApp([P1, P2], dl1.plan, { checkScript: syntax, fetch: fakeFetch(u => u.includes("anthropic") ? { status: 529, message: "overloaded" } : { text: "すみません、作れません" }) });
  ok(b.app === null && b.report.every(x => !x.ok) && (await GA.buildApp([], dl1.plan, {})).app === null, "どれも使えなければ null (同梱の雛形に戻る)");
  const withAI = Mo.deliverables(tx, { html: goodHtml("AI"), source: "生成 AI: テスト" });
  ok(/<title>AI<\/title>/.test(withAI.files["index.html"]) && /アプリ本体の作成元\*\*: 生成 AI: テスト/.test(withAI.files["paper/paper.md"]) && withAI.sha256 !== dl1.sha256, "生成 AI のアプリ本体を成果物に組み込み、論文に作成元を記す");
  ok(/外部の資源/.test(GA.SYSTEM) && dl1.plan.features.every(f => GA.appPrompt(dl1.plan).includes(f.name)), "依頼文には、自己完結の条件と決定した機能が入る");
  finish();
})();

function finish() {
console.log("配布 HTML");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
ok(!/(src|href)\s*=\s*["']https?:/.test(html) && !/stun:/.test(html), "外部の資源も STUN サーバーも参照しない");
ok(/pointerenter/.test(html) && /id="ptrmode"/.test(html) && /rows="6"/.test(html), "ポインタ (滞留) 入力があり、発言欄は複数行");
const multiMt = M.runLocal("スマホ向けの予約アプリを\n3か月で作りたい");
ok(multiMt.decided() && /\*\*議題\*\*: スマホ向けの予約アプリを \/ 3か月で作りたい/.test(multiMt.minutes()), "複数行の議題でも会議が成り立ち、議事録に収まる");
const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => m[1]);
const sb = { console, TextEncoder, TextDecoder }; sb.window = sb; vm.createContext(sb);
try { vm.runInContext(scripts[0], sb); ok(["BadaEntropy", "BadaAgents", "BadaMeeting", "BadaThought", "BadaNet", "BadaTelegraph", "BadaAcoustic", "BadaZone", "BadaP2P", "BadaLang", "BADA_ZONE_LIB", "BadaXP", "BadaPlugins", "BADA_PLUGINS", "BadaPredict", "BADA_PREDICT_SEED", "BadaMostik", "BadaGenAI"].every(k => sb[k]), "埋め込んだライブラリが読み込める"); }
catch (e) { ok(false, "埋め込んだライブラリが読み込める", e.message); }
try { new vm.Script(scripts[1]); ok(true, "画面のスクリプトの構文"); } catch (e) { ok(false, "画面のスクリプトの構文", e.message); }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
}
