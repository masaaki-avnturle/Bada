// テスト用の PDF・Word を作る: node mkfix.js <出力の場所>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), cp = require("child_process");
const RP = require("./reports.js"), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const css = "<!doctype html><meta charset=utf-8><style>body{font-family:'WenQuanYi Zen Hei',sans-serif;font-size:11pt;line-height:1.7}h1{font-size:16pt}h2{font-size:13pt}td,th{border:1px solid #888;padding:2pt 14pt}table{border-collapse:collapse}</style>";
const html = t => css + t.split("\n").map(l => /^# /.test(l) ? "<h1>" + l.slice(2) + "</h1>" : /^## /.test(l) ? "<h2>" + l.slice(3) + "</h2>" : l.trim() ? "<p>" + l + "</p>" : "").join("\n");
const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC";
const table = css + "<h1>体重の変化と運動量の関係についての報告</h1><h2>1. 方法</h2><p>被験者 20 名について、8 週間にわたって次の値を毎日測った。</p>" +
  "<table><tr><th>日付</th><th>体重</th><th>歩数</th><th>メモ</th></tr><tr><td>4/1</td><td>62.4</td><td>8200</td><td>晴れ</td></tr><tr><td>4/2</td><td>62.1</td><td>10400</td><td>くもり</td></tr></table>" +
  "<p>体格の指標には BMI を用いた。</p><p>BMI = w ÷ h^2</p><h2>2. 結果</h2><svg width=300 height=120><polyline points='10,100 80,70 150,80 220,40 290,20' fill=none stroke=black stroke-width=2 /><rect x=10 y=10 width=20 height=20 fill=gray /></svg><p>図 1: 体重の推移のグラフ (8 週間)</p><img src='" + png + "' width=60 height=60><p>図 2: 歩数と体重の散布図</p><p>歩数が多い週ほど、体重の減りが大きかった。</p><h2>3. まとめ</h2><p>日々の値を自分で残して見返すことが、続けるための助けになる。</p>";
(async () => {
  const b = await chromium.launch();
  const mk = async (name, h) => { const p = await b.newPage(); await p.setContent(h); await p.pdf({ path: path.join(out, name), format: "A4" }); await p.close(); };
  await mk("chromium-speech.pdf", html(RP.speech)); await mk("chromium-table.pdf", table);
  await mk("chromium-english.pdf", css + "<h1>A report on voice input for older adults</h1><p>Typing on a small screen is hard for many older adults. We interviewed 40 people aged 65 or over.</p><p>We therefore propose to develop a speech recognition app that listens to spoken words and shows them on the screen. It runs on Android.</p>");
  await b.close();
  for (const [k, h, ext] of [["lo-custom", html(RP.custom.replace(/^レポート: /, "# ")), "pdf"], ["lo-table", table, "pdf"], ["word-table", table, "docx:MS Word 2007 XML"]]) { const f = path.join(out, k + ".html"); fs.writeFileSync(f, h); cp.execFileSync("soffice", ["--headless", "--convert-to", ext, "--outdir", out, f], { stdio: "ignore", timeout: 180000 }); fs.unlinkSync(f); }
  console.log(fs.readdirSync(out).map(f => f + " " + fs.statSync(path.join(out, f)).size).join("\n"));
})();
