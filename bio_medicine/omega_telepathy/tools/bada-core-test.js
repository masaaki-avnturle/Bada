// bada-core-test.js — 純 Bada で書いたアプリの中核を、画面なしで検査する
//   node tools/bada-core-test.js
// Bada のコード (src/bada/*.bada) を Bada の処理系で動かし、1.3.0 の JavaScript 実装 (tools/reference/) の結果と比べる。
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = path.join(__dirname, ".."), rd = p => fs.readFileSync(path.join(root, p), "utf8");
const B = require("../src/bada.js"), E = require("./reference/engine.js"), S = require("./reference/silent.js"), T = require("./reference/thermal.js"), TF = require("./reference/thermofield.js"), BR = require("./reference/bridge.js"), CR = require("./reference/corp.js");
const { MODULES } = require("./build.js");
let pass = 0, fail = 0; const ok = (c, n, x) => { c ? pass++ : fail++; console.log((c ? "✓ " : "✗ ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x))); };
const neg = a => JSON.stringify(a).replace(/-/g, "0-");
const src = MODULES.map(m => rd("src/bada/" + m + ".bada")).join("\n");

// ---- 作り ----
ok(rd("src/bada.js") === rd("../../bada_gui_ide/www/bada.js"), "Bada の処理系は bada_gui_ide のものと 1 文字も違わない (アプリ用に手を入れていない)");
const html = rd("www/index.html");
ok(html.includes(src) && html.includes(rd("src/host.js")), "www/index.html は src/ から組み立てた最新のもの");
const scripts = [...html.matchAll(/<script([^>]*)>/g)].map(m => m[1].trim());
ok(scripts.length === 3 && scripts.join("|") === 'id="bada-runtime"|type="text/bada" id="app-bada"|id="bada-host"', "スクリプトは 処理系・Bada のアプリ・ホスト の 3 つだけ", scripts);
const host = rd("src/host.js");
ok(!/VOCAB|viseme|LEXICON|kernel|gamma|fnv|infer|yes|water|hello/i.test(host.replace(/\/\*[\s\S]*?\*\//g, "")), "ホストにアプリの中身 (語彙・辞書・判定) が入っていない");
// 未定義の名前が無いか (Bada は未定義の名前を文字列として扱うので、打ち間違いが黙って通ってしまう)
const toks = B.tokenize(src), defined = new Set(["Omega"]);
(rd("src/bada.js").match(/nat\("(\w+)"/g) || []).forEach(m => defined.add(m.slice(5, -1)));
toks.forEach((t, i) => {
  if (t.type !== "IDENT") return;
  const nx = toks[i + 1], pv = toks[i - 1];
  if (nx && nx.lexeme === ":=") defined.add(t.lexeme);
  if (pv && pv.type === "DEF") { defined.add(t.lexeme); for (let j = i + 2; toks[j] && toks[j].type !== "RPAREN"; j++) if (toks[j].type === "IDENT") defined.add(toks[j].lexeme); }
});
const unknown = [...new Set(toks.filter(t => t.type === "IDENT" && !defined.has(t.lexeme)).map(t => t.lexeme + "@" + t.line))];
ok(unknown.length === 0, "Bada のコードに未定義の名前が無い", unknown.slice(0, 10));

const s = B.createSession({ maxSteps: 1e300 }), r0 = s.eval(src);
ok(r0.ok, "Bada のコード全体が構文エラーなしで読み込める", r0.errors.slice(0, 3));
const q = x => { const r = s.eval(x); if (!r.ok) throw new Error(r.errors.join(" / ")); return r.value; }, J = x => JSON.parse(q("json(" + x + ")"));

// ---- 土台 ----
ok(J('["a\\"b\\n\\\\", 1.5, [nil, 0-2], "日本語", chr(7)]').join("|") === ['a"b\n\\', 1.5, [null, -2], "日本語", "\u0007"].join("|"), "json: 文字列の逃がし・入れ子・nil");
ok(q('fixed(0-0.2249,2)+"|"+fixed(3,1)+"|"+fixed(0.05,3)+"|"+fixed(99.96,1)') === "-0.22|3.0|0.050|100.0", "fixed: 小数の整形");
ok([0, 0.3, 1, 2.5, 4, 100, -7.3].every(x => q("abs(cos(" + neg(x) + ") - (" + neg(Math.cos(x).toFixed(15)).replace(/"/g, "") + ")) < 0.000000000001") === "true"), "cos がテイラー級数で合う (誤差 1e-12 未満)");
ok(q('"" + to_num("34.6") + "|" + to_num("-1") + "|" + json(to_num("x")) + "|" + floor(0-1.5) + "|" + ceil(1.2)') === "34.6|-1|null|-2|2", "to_num / floor / ceil");

// ---- 未知事前エンジン ----
let bad = 0; for (let x = 0; x < 64; x++) if (+q("infer(" + x + ")") !== E.infer(x)) bad++;
ok(bad === 0, "infer: 64 通りの入力すべてが元の実装と一致");
ok(["hello", "the", "Ωあ", "telepathy", "", "A long sentence, with punctuation!"].every(w => +q('fnv("' + w + '")') === E.fnv(w)), "fnv: 32 ビットのハッシュが一致 (実数の計算で桁あふれなし)");
ok(["t", "th", "W", "he", "s", "zz", "the"].every(p => JSON.stringify(J('predict_words("' + p + '")').map(o => o[0])) === JSON.stringify(E.predictWords(p).map(o => o.w)) &&
  JSON.stringify(J('predict_letters("' + p + '")')) === JSON.stringify(Object.keys(E.predictLetters(p)))), "語と文字の予測が一致 (順位も)");
ok(["yes", "go", "omega", "Ωmega", "water"].every(w => q('join(spike_train("' + w + '"),"")') === E.spikeTrain(w).map(r => r.join("")).join("")), "スパイク列が一致");
ok(["yes", "go", "think", "zzz"].every(w => { const a = J('decode_word("' + w + '")'), b = E.decode(w); return a[0] === b.best && Math.abs(a[1] - b.score) < 1e-5; }), "符号化 → 復号 の結果が一致");
ok(+q('predict_entropy(predict_words("th"))') > 0 && +q('predict_entropy(predict_words("the"))') === 0, "予測の迷いは Bada の softmax / entropy で求める");

// ---- Ω-Silent Talk ----
ok(S.VISEMES.every(v => { const img = S.draw(v), f = S.features(img), g = 'lip_features(vis_draw("' + v + '",32,32),32,32,110)';
  return q('json(vis_draw("' + v + '",32,32))') === JSON.stringify(Array.from(img.px)) && JSON.stringify(J(g)) === JSON.stringify([f.aperture, f.spread, f.energy]) && q("classify_viseme(" + g + ")") === v && +q("dominant_band(" + g + ")") === S.band(f); }),
  "口の形 6 つ: 合成した画像・特徴・分類・帯が元の実装と一致");
ok(q("classify_viseme(lip_features(" + JSON.stringify(new Array(1024).fill(255)) + ",32,32,110))") === "C", "暗い部分が無ければ「閉じ」");
const lex = J("LEXICON"), all = Object.assign({}, S.LEX.commands, S.LEX.text, S.LEX.words);
ok(lex.length === Object.keys(all).length && lex.every(e => all[e[0]] === e[2]) && new Set(lex.map(e => e[0])).size === lex.length, "辞書 " + lex.length + " 語が元の辞書と同じ・並びに重なりが無い");
ok(lex.every(e => { const t = J('decode_frames(synth_frames("' + e[0] + '",2),110)'), u = S.decodeFrames(S.synth(e[0], 2)); return t.length === 1 && t[0][0] === e[0] && t[0][2] === e[2] && t[0][3] === u[0].band; }), "辞書の全語が、合成した画像の列から復号できる (帯も一致)");
const none = J('decode_frames(synth_frames("AEI",3),110)'); ok(none.length === 1 && none[0][1] === "none", "辞書に無い並びは語にしない");
// 元の Python 実装とも照合する
try {
  const py = "import sys,json\nsys.path.insert(0," + JSON.stringify(path.join(root, "../../bada_silent_vim")) + ")\nfrom silenttalk.synth import draw_viseme\nfrom silenttalk.lipfeatures import lip_features,classify_viseme\nout={}\nfor v in 'CAIUOE':\n    f=lip_features(draw_viseme(v));out[v]=[[f.aperture,f.spread,f.energy],classify_viseme(f)]\nprint(json.dumps(out))";
  const r = JSON.parse(cp.execFileSync("python3", ["-c", py], { encoding: "utf8" }));
  ok(S.VISEMES.every(v => JSON.stringify(J('lip_features(vis_draw("' + v + '",32,32),32,32,110)')) === JSON.stringify(r[v][0]) && r[v][1] === v), "Python の silenttalk とも特徴・分類が一致");
} catch (e) { ok(false, "Python との照合を実行できない", String(e.message).slice(0, 200)); }

// ---- 熱ブロック分析器 ----
ok(Math.abs(+q("gamma_fn(3) * 1000000") - 2e6) < 1e-3 && Math.abs(+q("gamma_fn(0.25) * 1000000") - T.gamma(0.25) * 1e6) < 1e-3, "ガンマ関数 Γ(3) = 2、Γ(0.25) も一致");
const sched = T.schedule(4, 3, 6, 3, 0.25); ok(q("json(th_schedule(4,3,6,3,0.25))") === JSON.stringify(sched), "提示の予定が一致");
s.eval("SC := th_schedule(4,3,6,3,0.25)");
let same = 0, right = 0, n = 0, falsePos = 0;
for (let k = 0; k < 12; k++) {
  const intend = k % 5 - 1, seed = 101 + k * 37, sig = T.simulate(sched, 4, intend, { dt: 0.25, noise: 0.05, seed }), a = T.analyze(sig, sched, 4, { dt: 0.25 });
  s.eval("SIG := th_simulate(SC,4," + (intend < 0 ? "0-1" : intend) + ",0.25,0.05," + seed + ")\nREF := " + neg(sig));
  const md = +q("md := 0\ni := 0\nwhile (i < len(SIG)) { md := max2(md, abs(SIG[i]-REF[i])); i := i + 1 }\nmd * 1000000000");
  const out = J("th_analyze(SIG,SC,4,0.25)"); n++;
  if (md < 1e-3 && out[0] === a.chosen && out[3] === a.tau && out[2].every((t, i) => Math.abs(t - a.t[i]) < 1e-3)) same++;
  if (out[0] === intend) right++; else if (intend < 0) falsePos++;
}
ok(same === n, "合成した温度と判定 (t 値・遅れ τ・選ばれた番号) が元の実装と一致: " + same + "/" + n);
ok(right === n && falsePos === 0, "意図した選択肢を当て、何もしないときは判定しない: " + right + "/" + n);
s.eval("SIG := th_simulate(SC,4,2,0.25,0.3,5)");
const noisy = J("th_analyze(SIG,SC,4,0.25)"), nref = T.analyze(T.simulate(sched, 4, 2, { dt: 0.25, noise: 0.3, seed: 5 }), sched, 4, { dt: 0.25 });
ok(noisy[0] === nref.chosen && noisy[4] === nref.reason, "雑音が大きいときの判定と理由も一致", [noisy[0], noisy[4]]);
ok(q('th_sentence("water") + "|" + th_sentence("tea")') === "I WOULD LIKE SOME WATER.|I WANT TO SAY: TEA.", "選んだ語から文を作る");

// ---- 量子キャッシュ・ディスク (元の bada_webos の qcache.bada と照合) ----
try {
  const ref = JSON.parse(cp.execFileSync("python3", [path.join(__dirname, "reference", "qcache_ref.py")], { encoding: "utf8" }).trim().split("\n").pop());
  const arr = x => JSON.parse(x), close = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-5);
  ok(close(J("disk_state([0, 3, 255, 16, 7, 1, 0, 128], 8)"), arr(ref[0])), "disk_state: ビット列 → 振幅 が元のアプリと一致");
  ok(close(J("grover(4, 5)"), arr(ref[1])) && close(J("grover(3, 6)"), arr(ref[2])), "grover: 振幅の増幅が元のアプリと一致");
  ok(Math.abs(+q("jones_thermal(0.5)") - +ref[3]) < 1e-4 && Math.abs(+q("jones_thermal(1)") - +ref[4]) < 1e-4 && +q("uncertainty_bound(2, 1)") === +ref[5] && +q("gamma_ibp(5)") === +ref[6], "Jones の熱の重み・不確定性の下限・ガンマの部分積分が一致");
  ok(q('revise_op("READ") + " " + revise_op("WRITE") + " " + revise_op("FETCH") + " " + revise_op("EVICT") + " " + revise_op("SEARCH")') === ref[7], "リバイザの書き換え表が一致 (" + ref[7] + ")");
} catch (e) { ok(false, "元の qcache.bada との照合を実行できない", String(e.message).slice(0, 300)); }
const before = +q("len(Omega)"), fetch = J("qd_fetch()"), addr = J("qd_address(11)");
ok(fetch.length === 16 && fetch.every(p => Math.abs(p - 1 / 16) < 1e-6), "FETCH: Bada の qubit と H で、16 状態が等確率になる");
ok(addr.every((p, i) => Math.abs(p - (i === 11 ? 1 : 0)) < 1e-9) && q("qd_ket(11)") === "|1011⟩", "番地: Bada の X (NOT) で |1011⟩ = 11 番だけが確率 1 になる");
ok(+q("len(Omega)") === before + 2, "レジスタの測定は、Bada の台帳に 1 件ずつ追記される");
const g = J("grover(4, 9)"); ok(Math.abs(g.reduce((a, v) => a + v * v, 0) - 1) < 1e-5 && g[9] * g[9] > 0.95, "増幅しても確率の和は 1 のまま、印のブロックは 95% を超える", g[9] * g[9]);
ok(+q("qd_sample([0.1, 0.2, 0.7], 0.05)") === 0 && +q("qd_sample([0.1, 0.2, 0.7], 0.25)") === 1 && +q("qd_sample([0.1, 0.2, 0.7], 0.999)") === 2, "測定: 確率に従って 1 つ選ぶ");
ok(+q('qd_mark(["hello", "", "Water"], "wa")') === 2 && +q('qd_mark(["hello", ""], "x")') === -1 && +q('qd_mark(["hello"], "")') === -1, "SEARCH の印: 接頭辞で始まる最初のブロック");

// ---- 記憶媒体の上の量子回路 (逆リバイザ) ----
const circs = ["H0 C01", "H0 C01 C12 C23", "H0 T0 H0", "H0 H1 H2 H3", "H0 S0 H0 X1 C10 Z2 H2 T2 H2 C23 H3", "X3 H3 Z3 H3 C31", "H2 S2 S2 H2", "H1 T1 T1 T1 T1 H1 C13 X0 C02"];
const diffs = circs.map(c => +q('CC := circ_decode("' + c + '")\ndk_run(CC)\nprobs_maxdiff(dk_probs(), native_probs(CC)) * 1000000'));
ok(diffs.every(d => d < 100), "8 つの回路: ブロックの読み書きだけで実行した結果が、Bada の量子レジスタと一致 (確率の差 0.01% 未満)", diffs);
ok(circs.every(c => q('circ_encode(circ_decode("' + c + '"))') === c) && q('circ_encode(circ_decode("H9 Q1 C00 X2 junk C12"))') === "X2 C12", "回路の保存の形 (H0 C01 …) を読み書きでき、不正なゲートは捨てる");
q('dk_run(circ_decode("H0 C01"))'); const bell = J("dk_probs()");
ok(Math.abs(bell[0] - 0.5) < 1e-4 && Math.abs(bell[3] - 0.5) < 1e-4 && bell[1] + bell[2] < 1e-9, "ベル対: |0000⟩ と |0011⟩ が半々 (もつれ)");
q('dk_run(circ_decode("H0 T0 H0"))'); const itf = J("dk_probs()");
ok(Math.abs(itf[0] - Math.cos(Math.PI / 8) ** 2) < 1e-4 && Math.abs(itf[1] - Math.sin(Math.PI / 8) ** 2) < 1e-4, "位相の干渉 H·T·H: cos²(π/8) = 85.4% と 14.6% (虚部も正しく扱えている)", itf.slice(0, 2));
const io = (g) => { const b = J("QD_IO"); q(g); const a = J("QD_IO"); return [a[0] - b[0], a[1] - b[1]].join("/"); };
ok(io('dk_gate("H", 1, 0)') === "16/16" && io('dk_gate("X", 2, 0)') === "16/16" && io('dk_gate("Z", 0, 0)') === "8/8" && io('dk_gate("T", 3, 0)') === "8/8" && io('dk_gate("CNOT", 0, 2)') === "8/8" && io("dk_oracle(5)") === "1/1" && io("dk_diffuse()") === "16/16" && io("dk_reset()") === "0/16",
  "ゲートごとの読み書きの回数 (H・X 16/16、Z・S・T 8/8、CNOT 8/8、印付け 1/1)");
q('dk_run(circ_decode("H0 H1 H2 H3"))\nk := 0\nwhile (k < 3) { dk_oracle(9)\n dk_diffuse()\n k := k + 1 }'); const gd = J("dk_probs()"), gr = J("grover(4, 9)");
ok(gd.every((v, i) => Math.abs(v - gr[i] * gr[i]) < 1e-3) && gd[9] > 0.95, "グローバー: ブロックの読み書きで行った増幅が、元の grover と一致", gd[9]);
ok(J("QD_DISK[0]").every(v => Number.isInteger(v) && Math.abs(v) <= 32767) && Math.abs(+q("dk_norm() * 100000") - 1e5) < 50 && q("hex4(0-1) + hex4(32767) + hex4(8192)") === "ffff7fff2000", "振幅は符号つき 16 ビットの整数で持ち、確率の和のずれは 0.05% 未満");

// ---- 思念リンク (文字を送らずに、数で交信する枠組み) ----
ok(JSON.stringify(J("lk_parse(lk_frame(2, [0, 255, 7]))")) === "[2,[0,255,7]]" && q("json(lk_parse([1, 2, 99]))") === "null" && q("json(lk_parse([1, 300, 45]))") === "null" && q("json(lk_parse([7]))") === "null", "枠: 照合の値が合えば中身を返し、合わなければ捨てる");
const sym = J("lk_symbols(lk_frame(1, [2, 2, 34, 0, 0, 255, 255]))");
ok(sym[0] === 17 && sym[sym.length - 1] === 17 && sym.every((v, i) => i === 0 || v !== sym[i - 1]) && sym.slice(1, -1).every(v => v >= 0 && v <= 16), "音の並び: 始まりと終わりに印があり、隣り合う音は必ず違う高さ (同じ値が続いても)", sym);
// 音の強さの測定を模して復号する。1 つの音を n 回測り、切り替わりでは 2 つの音が混ざり、雑音の高さも鳴っているとする
s.eval(`def sim_rx(rx, symbols, per) {
    got := []
    i := 0
    while (i < len(symbols)) {
        k := 0
        while (k < per) {
            lv := []
            j := 0
            while (j < 18) {
                v := 0 - 95 + (i * 7 + k * 3 + j * 5) % 9
                if (j == symbols[i]) { v := 0 - 32 }
                if (k == 0 && i > 0 && j == symbols[i - 1]) { v := 0 - 34 }
                lv <- v
                j := j + 1
            }
            o := lk_rx_levels(rx, lv)
            if (o != nil) { got <- o }
            k := k + 1
        }
        i := i + 1
    }
    return got
}`);
const frames = ["lk_frame(1, [3, 3, 0, 0, 15])", "lk_frame(2, lk_pack_state([32767, 0-32767, 0-1, 0, 5, 0-5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]))", "lk_frame(3, lk_pack_circuit(circ_decode(\"H0 C01 T3 C32 Z2\")))"];
ok(frames.every(f => [3, 4, 6].every(per => { const r = J("[" + f + ", sim_rx(lk_rx_new(), lk_symbols(" + f + "), " + per + ")]"); return r[1].length === 1 && JSON.stringify(r[0]) === JSON.stringify(r[1][0]); })), "音の強さの列から枠を復号できる (測る回数が 3・4・6 回のどれでも、音の切り替わりが混ざっていても)");
const two = J("sim_rx(lk_rx_new(), [17, 0, 1, 0, 2, 0, 3, 17, 0, 1, 0, 5, 0, 6, 17], 4)");
ok(two.length === 2 && JSON.stringify(two) === "[[1,2,3],[1,5,6]]", "間を空けずに続けて送られた 2 つの枠も、両方受けられる", two);
ok(q("json(sim_rx(lk_rx_new(), [0, 1, 0, 2, 17, 0, 1, 0, 2, 0, 3, 17], 4))") === "[[1,2,3]]", "枠の途中から聞き始めても、次の始まりの印から正しく受ける");
ok(q("json(lk_pick([0-90, 0-91, 0-89]))") === "-1" && q("json(lk_pick([0-40, 0-45, 0-90]))") === "-1" && q("json(lk_pick([0-90, 0-40, 0-90]))") === "1", "静かなとき・2 つの音が同じくらいのときは、音として受け取らない");
ok(q('circ_encode(lk_unpack_circuit(lk_pack_circuit(circ_decode("H0 C01 T3 C32 Z2 X1 S2"))))') === "H0 C01 T3 C32 Z2 X1 S2" && q("json(lk_unpack_state([1, 2, 3]))") === "null", "量子状態 (64 バイト) と配線 (1 ゲート 1 バイト) の詰め方が往復で一致");
ok(JSON.stringify(J('lk_line_to_addrs("Hello  thank you xyz water", ["hello", "help", "water", "", "thank you"])')) === '[[0,4,2],["xyz"]]', "行 → 番地の並び (2 語の句は 1 つの番地、辞書に無い語は別に返す)");

// ---- 2 次元の熱の場による思考入力 (赤外線カメラの模擬。元の thermofield.js と照合) ----
ok(Math.abs(+q("tf_jones() * 100000") - TF.jonesThermal(1) * 1e5) < 1 && +q("tf_gamma_norm()") === 6, "ガンマ核の正規化 Γ(3) = 2·1 = 6 と、三葉結び目の Jones の熱の重みが一致");
s.eval("TSC := th_schedule(4,3,6,3,0.25)");
let tfSame = 0, tfRight = 0, tfN = 0, tfFP = 0, worstT = 0;
for (let k = 0; k < 12; k++) {
  const intend = k % 5 - 1, seed = 101 + k * 37, noise = 0.08;
  const ref = TF.simulate(sched, 4, intend, { dt: 0.25, noise, seed }), a = TF.analyze(ref.roi, sched, 4, {});
  s.eval("ROI := tf_simulate(TSC,4," + (intend < 0 ? "0-1" : intend) + ",0.25," + noise + "," + seed + ")");
  const md = +q("md := 0\nr0 := " + neg(ref.roi) + "\nk := 0\nwhile (k < len(ROI)) { i := 0\n while (i < len(ROI[k])) { md := max2(md, abs(ROI[k][i]-r0[k][i])); i := i+1 }\n k := k+1 }\nmd * 1000000000");
  const out = J("tf_analyze(ROI,TSC,4,0.25)"); tfN++;
  out[1].forEach((t, i) => worstT = Math.max(worstT, Math.abs(t - a.t[i])));
  if (md < 1e-3 && out[0] === a.chosen) tfSame++;
  if (out[0] === intend) tfRight++; else if (intend < 0 && out[0] >= 0) tfFP++;
}
ok(tfSame === tfN && worstT < 1e-3, "熱の場の進化 (拡散) と t 値が元の実装と一致: " + tfSame + "/" + tfN + " (t 差 " + worstT.toExponential(1) + ")");
ok(tfRight === tfN && tfFP === 0, "拡散でぼやけても、意図した場所を当て、何もしないときは判定しない: " + tfRight + "/" + tfN);
// 熱の場の構造: 意図した場所の中心が、いちばん温まる
s.eval("RF := tf_simulate_field(TSC,4,2,0.25,0.02,9)\nHOT := RF[1]");
const hotRef = TF.simulate(sched, 4, 2, { dt: 0.25, noise: 0.02, seed: 9 }).hot;
const hot = J("HOT"), c2 = TF.POS[2][1] * 10 + TF.POS[2][0], c1 = TF.POS[1][1] * 10 + TF.POS[1][0];
ok(hot.length === 100 && hot.every((v, i) => Math.abs(v - hotRef[i]) < 1e-3), "各マスの最高温の場が、元の実装と一致 (差 < 0.001℃)");
ok(hot[c2] > 35 && hot[c2] > hot[c1] + 0.8 && Math.abs(hot[c1] - 34) < 0.1, "意図した場所 (左下) は温まり (最高温 > 35℃)、反対側 (右上) は基準温度のまま (熱が局在する)", [hot[c2].toFixed(3), hot[c1].toFixed(3)]);
ok(J("tf_simulate_field(TSC,4,0-1,0.25,0,1)")[1].every(v => Math.abs(v - 34) < 1e-9), "何も意図しなければ、場は基準温度 (34℃) のまま");
// 単一選択肢や強い雑音
s.eval("ROI := tf_simulate(TSC,4,3,0.25,0.3,5)");
const tnoisy = J("tf_analyze(ROI,TSC,4,0.25)"), nref2 = TF.analyze(TF.simulate(sched, 4, 3, { dt: 0.25, noise: 0.3, seed: 5 }).roi, sched, 4, {});
ok(tnoisy[0] === nref2.chosen && tnoisy[1].every((t, i) => Math.abs(t - nref2.t[i]) < 1e-3), "熱の場: 雑音が大きいときの判定も一致", [tnoisy[0], nref2.chosen]);

// ---- アプリ (画面なしで出来事を流す) ----
const ev = (h, a, v) => JSON.parse(q("dispatch(" + JSON.stringify(h) + "," + JSON.stringify(a) + "," + JSON.stringify(v) + ",1700000000000)"));
const init = JSON.parse(q('dispatch("host.init",[],"",1700000000000)'));
ok(init[0][0] === "children" && init[0][1] === "root" && init[0][2].length === 5, "host.init で画面の部品 (5 枚: 本体・プラグイン置き場・末尾 3 枚) を返す");
const led0 = +q("len(Omega)");
"HI".split("").forEach(c => ev("core.keydown", c, "BODY")); ev("core.keydown", "Enter", "BODY"); ev("core.key", "0", "");
ok(q("MSG[0]") === "HI\nA" && +q("len(Omega)") === led0 + 1, "キーの出来事で複数行を書け、確定した語が台帳に 1 件入る", q("MSG[0]"));
ok(ev("core.keydown", "Enter", "BUTTON").length === 0 && ev("core.keydown", "x", "INPUT").length === 0, "ボタンの上の Enter・入力欄の中の文字は、入力として扱わない");
"OEC".split("").forEach(v => ev("silent.vis", v, ""));
ok(q("MSG[0]") === "HI\nAHELLO" && +q("len(Omega)") === led0 + 2, "Silent Talk の出来事 (お→え→閉じ) で hello が入り、台帳に書かれる", q("MSG[0]"));
ev("core.plugin", "silent", "0"); "OEC".split("").forEach(v => ev("silent.vis", v, ""));
ok(q("MSG[0]") === "HI\nAHELLO", "切ったプラグインには出来事が届かない");
ev("core.clear", "", ""); "he".split("").forEach(c => ev("core.keydown", c, "BODY")); ev("qdisk.search", "", ""); ev("qdisk.read", "", "");
ok(/^(HELLO|HELP|WATER|YES|NO|PLEASE|THANK YOU|STOP) $|^HE$/.test(q("MSG[0]")), "量子キャッシュ・ディスク: SEARCH → READ で、測定されたブロックの語が入力欄に入る (空のブロックなら何も足さない)", q("MSG[0]"));
ev("link.mode", "", "wire"); const con = ev("link.connect", "", ""); const tx = ev("link.sendaddr", "", "");
const sent = tx.find(c => c[0] === "channel" && c[2] === "send");
ok(con.some(c => c[0] === "channel" && c[2] === "open") && sent && sent[3].length === 3 && sent[3][0] === 1 && sent[3].every(Number.isInteger), "思念リンク: 送る指示の中身は数の配列だけ (種類・番地・照合)", sent && sent[3]);
// ---- Ω-Bifröst (Ω 思念橋): Mostik の会議を純 Bada に移植したものと、元のエンジンの照合 ----
const BAGENDAS = ["スマホ向けの予約アプリを 3 か月で作りたい", "健康記録のアプリを Android と iOS で 8 週間で", "ゲームを作りたい",
  "業務管理のPCアプリを10週間で", "チャットアプリ", "通販サイトを Web とスマホで ９週間で", "学習アプリを 60 日で",
  "予約の受付を作りたい", "社内の日報を Windows と Ubuntu で 5 週間で", "何かの道具を作りたい"];
const coreOf = rows => rows.filter(r => ["propose", "estimate", "concern", "revise", "schedule"].indexOf(r[1]) >= 0).map(r => [r[1], r[2]]);
let bSpec = 0, bText = 0, bSum = 0, bCore = 0;
for (const a of BAGENDAS) {
  const lit = '"' + a + '"';
  if (JSON.stringify(J("bf_agenda_spec(" + lit + ")")) === JSON.stringify(BR.spec(a))) bSpec++;
  if (q("bf_agenda_text(bf_agenda_spec(" + lit + "))") === BR.text(BR.spec(a))) bText++;
  const bada = J("bf_summary(bf_run(bf_agenda_text(bf_agenda_spec(" + lit + "))))");
  if (JSON.stringify(bada) === JSON.stringify(CR.summary(a))) bSum++;
  if (JSON.stringify(coreOf(bada)) === JSON.stringify(coreOf(BR.summary(a)))) bCore++;
}
ok(bSpec === BAGENDAS.length, "思念波: 議題の文 → 数値 [分野・対応環境・期限] が元の mostik.js と一致: " + bSpec + "/" + BAGENDAS.length);
ok(bText === BAGENDAS.length, "思念波: 数値 → 正規の議題の文が元の mostik.js と一致 (どの端末でも同じ文): " + bText + "/" + BAGENDAS.length);
ok(bSum === BAGENDAS.length, "取締役会: 全役職の発言 (提案→見積り→予算→審査→日程→意見×12→開票→多数決の決定→製作→納品) が基準実装と一致: " + bSum + "/" + BAGENDAS.length);
ok(bCore === BAGENDAS.length, "会議の数値の中核 (機能・見積り・差し戻し・日程) は、元の bada_meeting の会議エンジンと一致: " + bCore + "/" + BAGENDAS.length);
// 株主総会モード: 全役職が議決権で出資の是非を決める。基準実装 (corp.js) と 1 件ずつ照合
let bAgm = 0, nPass = 0, nFail = 0;
for (const a of BAGENDAS) {
  const lit = '"' + a + '"';
  const bada = J("bf_summary(bf_run_agm(bf_agenda_text(bf_agenda_spec(" + lit + "))))");
  if (JSON.stringify(bada) === JSON.stringify(CR.agmSummary(a))) bAgm++;
  const res = bada.find(r => r[1] === "resolution"), last = bada[bada.length - 1];
  const passed = res && res[2].split("|")[0] === "1";
  if (passed) { nPass++; if (last[1] !== "deliver") bAgm = -999; } else { nFail++; if (last[1] !== "halt") bAgm = -999; }
}
ok(bAgm === BAGENDAS.length, "株主総会: 開会→議決権で出資の賛否×13→開票→過半数で可決/否決→(可決なら製作・納品/否決なら見送り) が基準実装と一致: " + bAgm + "/" + BAGENDAS.length);
ok(nPass > 0 && nFail > 0, "株主総会: 可決も否決も実際に起きる (可決 " + nPass + " 件・否決 " + nFail + " 件。否決では製作に進まない)");
// 画面の株主総会モード: 否決の議題では納品せず、成果物の保存ができない
ev("bridge.mode", "", "agm");
ev("bridge.in", "", "チャットアプリを作りたい"); ev("bridge.run", "", "");
const agmHalt = +q("bf_decided(BF_MSGS[0])") === 1 && +q("bf_delivered(BF_MSGS[0])") === 0 && q('json(bf_dget(bf_last_data(BF_MSGS[0],["resolution"]),"passed"))') === "0";
ok(agmHalt, "画面(株主総会): 出資が否決される議題では、決定はするが納品せず製作を見送る");
ev("bridge.in", "", "通販サイトを Web とスマホで 9 週間で"); ev("bridge.run", "", "");
ok(+q("bf_delivered(BF_MSGS[0])") === 1 && q('json(bf_dget(bf_last_data(BF_MSGS[0],["resolution"]),"passed"))') === "1", "画面(株主総会): 出資が可決される議題では、納品まで進む");
ev("bridge.mode", "", "board");
// 数値だけでの往復 (思念リンクの種類 4): バイト列にして戻しても、同じ会議が組み立つ
const bspec = J('bf_agenda_spec("予約アプリを 3 か月で")'), rt = J('lk_parse(lk_frame(4, bf_spec_bytes(bf_agenda_spec("予約アプリを 3 か月で"))))');
ok(rt[0] === 4 && JSON.stringify(J("bf_spec_from_bytes(" + JSON.stringify(rt[1]) + ")")) === JSON.stringify(bspec), "思念リンクの枠 (種類 4) は 4 バイトの数値で、往復しても議題の数値が変わらない", rt[1]);
ok(JSON.stringify(J('bf_summary(bf_run(bf_agenda_text(bf_spec_from_bytes([' + J('bf_spec_bytes(bf_agenda_spec("予約アプリを 3 か月で"))').join(",") + ']))))')) === JSON.stringify(CR.summary("予約アプリを 3 か月で")), "受け取った数値から組み立て直した議題でも、送り手と同じ会議になる");
// アプリとしての動き: 議題を入れて会議を開き、成果物 (アプリ本体・ビルド手順・論文) を書き出す
ev("bridge.in", "", "予約アプリを 3 か月で"); ev("bridge.run", "", "");
ok(+q("bf_decided(BF_MSGS[0])") === 1 && +q("bf_delivered(BF_MSGS[0])") === 1, "画面から: 議題を入れて会議を開くと、決定して製作・納品まで進む");
const dapp = ev("bridge.dlapp", "", ""), dkit = ev("bridge.dlkit", "", ""), dpap = ev("bridge.dlpaper", "", "");
const dl = c => c.find(x => x[0] === "download");
ok(dl(dapp) && /<!doctype html>/i.test(dl(dapp)[2]) && dl(dapp)[2].includes("予約と取り消し") && !/<\/script>/i.test(JSON.stringify(src)), "成果物: アプリ本体 (自己完結の HTML・決定した機能を含む) を書き出す");
ok(dl(dkit) && dl(dkit)[2].includes("workflow_dispatch") && dl(dkit)[2].includes("electron-builder") && dl(dpap) && dl(dpap)[2].includes("## 要旨"), "成果物: ビルド手順 (GitHub Actions) と論文 (Markdown) を書き出す");
// 橋としての受信: 相手から数値で届いた議題で、同じ会議がこの端末でも開く
ev("core.plugin", "bridge", "0"); ev("core.plugin", "bridge", "1");
q('bf_recv_spec(bf_agenda_spec("ゲームを 8 週間で"))');
ok(q("BF_IN[0]").includes("ゲーム") && +q("bf_decided(BF_MSGS[0])") === 1, "思念リンクで数値の議題を受けると、こちらでも同じ議題から会議が開く");

console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
