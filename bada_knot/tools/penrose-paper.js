#!/usr/bin/env node
/* penrose-paper.js — 論文の式を Penrose の絵記号で描き直した「絵記号版」を作る。
 *
 *   node penrose-paper.js check spec/a.json [spec/b.json …]   仕様を検査 (絵記号が読めるか)
 *   node penrose-paper.js build <仕様の置き場> <出力先> [--pdf]  HTML (と PDF) と目次を生成
 *
 * 絵はすべて ../index.html のエンジン (BadaKnot.penSketch) が描く。
 * 仕様 (JSON): { source, title, author, summary, sections: [ { heading, text,
 *   equations: [ { original, lhs, rel, rhs, reading, page } ] } ] }
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const sandbox = { console, Math, BigInt, JSON };
vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1], sandbox);
const E = sandbox.BadaKnot;
const ein = s => String(s).replace(/ → R \(スカラー\)$/, "");
const esc = s => String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function checkSpec(spec, file){
  const errs = [], need = (c, m) => { if (!c) errs.push(m); };
  need(typeof spec.source === "string" && spec.source, "source がありません");
  need(typeof spec.title === "string" && spec.title, "title がありません");
  need(typeof spec.summary === "string" && spec.summary, "summary がありません");
  need(Array.isArray(spec.sections) && spec.sections.length, "sections がありません");
  let n = 0;
  (spec.sections || []).forEach((sec, si) => {
    need(typeof sec.heading === "string" && sec.heading, "sections[" + si + "].heading がありません");
    (sec.equations || []).forEach((eq, ei) => {
      const at = "sections[" + si + "].equations[" + ei + "]"; n++;
      need(typeof eq.original === "string" && eq.original, at + ".original がありません");
      need(typeof eq.lhs === "string" && eq.lhs, at + ".lhs がありません");
      ["lhs", "rhs"].forEach(k => { if (typeof eq[k] === "string" && eq[k]){ try { eq["_" + k] = E.penSketch(eq[k]); } catch (e){ errs.push(at + "." + k + " 「" + eq[k] + "」: " + e.message); } } });
    });
  });
  need(n > 0 || spec.noEquations === true, "式が 1 つもありません (原論文に式が無いなら noEquations: true)");
  return errs.map(e => file + ": " + e);
}
const CSS = `
:root{ --bg:#0b0e14; --ink:#0d1120; --card:#121829; --line:#26304a; --fg:#dbe4ff; --dim:#8b97b8; --acc:#c8a44a; --acc2:#2dd4bf; }
*{ box-sizing:border-box; } html{ -webkit-print-color-adjust:exact; print-color-adjust:exact; }
body{ margin:0; background:var(--bg); color:var(--fg); font:15px/1.75 "Noto Sans JP","Hiragino Sans","IPAGothic","WenQuanYi Zen Hei",sans-serif; }
main{ max-width:920px; margin:0 auto; padding:28px 22px 60px; }
h1{ font-size:25px; line-height:1.35; margin:6px 0 4px; } h2{ font-size:18px; color:var(--acc); margin:34px 0 8px; border-bottom:1px solid var(--line); padding-bottom:4px; }
a{ color:var(--acc2); } .dim{ color:var(--dim); font-size:13px; } .badge{ display:inline-block; border:1px solid var(--acc); color:var(--acc); border-radius:999px; padding:1px 12px; font-size:12px; }
.card{ background:var(--card); border:1px solid var(--line); border-radius:12px; padding:14px 16px; margin:12px 0; break-inside:avoid; }
.orig{ font-family:"DejaVu Serif","Noto Serif JP",serif; font-size:16px; background:var(--ink); border-left:3px solid var(--acc); border-radius:6px; padding:8px 12px; white-space:pre-wrap; overflow-wrap:anywhere; }
.row{ display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin:10px 0 4px; } .rel{ font-size:26px; color:var(--acc); padding:0 4px; }
.dg{ background:var(--ink); border:1px solid var(--line); border-radius:10px; padding:6px; max-width:100%; overflow:auto; } .dg svg{ display:block; max-width:100%; height:auto; }
.ein{ font-family:"DejaVu Sans Mono",monospace; font-size:12.5px; color:var(--acc2); overflow-wrap:anywhere; } .lab{ color:var(--dim); font-size:12px; margin-right:6px; }
table{ border-collapse:collapse; font-size:13px; } td,th{ border:1px solid var(--line); padding:3px 10px; text-align:left; }
ul.idx{ list-style:none; padding:0; } ul.idx li{ margin:8px 0; padding:10px 14px; background:var(--card); border:1px solid var(--line); border-radius:10px; }
@page{ size:A4; margin:12mm; }`;
const specJson = spec => JSON.stringify(spec, (k, v) => k[0] === "_" ? undefined : v).replace(/</g, "\\u003c");
function page(title, body, spec){ if (spec) body += '\n<script type="application/json" id="penrose-spec">' + specJson(spec) + '</' + 'script>';
  return '<!DOCTYPE html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + '</title><style>' + CSS + '</style></head><body><main>\n' + body + '\n</main></body></html>\n'; }
function renderPaper(spec, name, repoUrl){
  const out = [], src = repoUrl + "/blob/main/" + spec.source.split("/").map(encodeURIComponent).join("/");
  let n = 0, text = spec.title + " " + spec.summary;
  out.push('<p><span class="badge">Penrose 絵記号版</span> <span class="dim">Bada 結 Penrose Studio による作り替え</span></p>');
  out.push('<h1>' + esc(spec.title) + '</h1>');
  out.push('<p class="dim">' + esc(spec.author || "Masaaki Yamaguchi") + ' ・ 原論文: <a href="' + esc(src) + '">' + esc(spec.source) + '</a>' + (spec.pages ? ' (' + spec.pages + ' ページ)' : '') + '</p>');
  out.push('<div class="card"><b>要旨</b><br>' + esc(spec.summary) + '</div>');
  out.push('<div class="card dim"><b>絵記号の読み方</b> ── 箱 = テンソル (量)。箱から下に出る線 = 添字。2 つの線を弧で結ぶ = その添字で縮約 (総和)。紫の輪 ∂ / ∇ = 微分 (輪から出る紫の線が微分の添字)。∫ = 積分。桃色の太い棒 = 対称化、波線の棒 = 反対称化。線の出ない箱はスカラー。</div>');
  spec.sections.forEach(sec => {
    out.push('<h2>' + esc(sec.heading) + '</h2>');
    if (sec.text){ out.push('<p>' + esc(sec.text) + '</p>'); text += " " + sec.text; }
    (sec.equations || []).forEach(eq => {
      n++; text += " " + eq.original;
      const side = k => eq["_" + k] ? '<div class="dg">' + eq["_" + k].svg + '</div>' : '';
      out.push('<div class="card"><div class="dim">式 ' + n + (eq.page ? ' ・ 原論文 p.' + esc(eq.page) : '') + '</div><div class="orig">' + esc(eq.original) + '</div>' +
        '<div class="row">' + side("lhs") + (eq._rhs ? '<div class="rel">' + esc(eq.rel || "=") + '</div>' + side("rhs") : '') + '</div>' +
        '<div class="ein"><span class="lab">添字の式</span>' + esc(ein(eq._lhs.einsum)) + (eq._rhs ? '<br><span class="lab">　　　　</span>' + esc(eq.rel || "=") + ' ' + esc(ein(eq._rhs.einsum)) : '') + '</div>' +
        (eq.reading ? '<p style="margin:8px 0 0"><span class="lab">読み方</span>' + esc(eq.reading) + '</p>' : '') + '</div>');
    });
  });
  const T = E.Theory, inv = T.invariant(text), pl = T.placeEntropy(text), mil = T.decompose(text);
  out.push('<h2>付録: Penrose Studio による配置</h2><div class="card"><p class="dim" style="margin-top:0">Studio の理論モジュール (Ruby 版と同じ式) を、この絵記号版の本文に当てた値です。文の Shannon エントロピーとキーワードの一致から付けた点数で、式の数学的内容から導いた結論ではありません。</p><table>' +
    '<tr><th>Shannon エントロピー H</th><td>' + inv.entropy.toFixed(4) + ' bit</td></tr><tr><th>多様体不変量 Ξ = β(H+1, M+1) / log(N+1)</th><td>' + inv.invariant.toFixed(4) + '</td></tr>' +
    '<tr><th>Thurston–Perelman の幾何</th><td>' + esc(pl.geometry) + ' (曲率 ' + pl.curvature.toFixed(2) + ', Perelman F = ' + pl.perelmanF.toFixed(4) + ')</td></tr>' +
    '<tr><th>ミレニアム 7 問への分解 (上位 3)</th><td>' + mil.decomposition.slice(0, 3).map(d => esc(d.name) + ' ' + d.score.toFixed(3)).join(' ／ ') + '</td></tr></table></div>');
  out.push('<p class="dim">' + (n ? 'この版は原論文から主要な式 ' + n + ' 個を選び、Penrose の図式記法に描き直した要約版です。' : 'この原論文には式が無いため、要旨だけを載せています。') + '原論文の全文・全式の再現ではありません。添字を持たない量 (関数・定数・作用素の記号) は線の出ない箱として描いています。図と添字の式は Bada 結 (<code>bada_knot/index.html</code>) のエンジンが仕様 <code>spec/' + esc(name) + '.json</code> から生成しました。</p>');
  return { html: page(spec.title + " — Penrose 絵記号版", out.join("\n"), spec), count: n };
}
async function main(){
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "check"){
    let bad = 0;
    args.forEach(f => { let spec; try { spec = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e){ console.log(f + ": JSON として読めません: " + e.message); bad++; return; } const errs = checkSpec(spec, f); errs.forEach(e => console.log(e)); bad += errs.length; if (!errs.length) console.log(f + ": OK (" + spec.sections.reduce((a, s) => a + (s.equations || []).length, 0) + " 式)"); });
    process.exit(bad ? 1 : 0);
  }
  if (cmd === "build"){
    const pdf = args.indexOf("--pdf") >= 0, [specDir, outDir] = args.filter(a => a !== "--pdf");
    const repoUrl = "https://github.com/masaaki-avnturle/tuplenetwork", items = [];
    fs.mkdirSync(outDir, { recursive: true });
    fs.readdirSync(specDir).filter(f => f.endsWith(".json") && f[0] !== "_").sort().forEach(f => {
      const name = f.replace(/\.json$/, ""), spec = JSON.parse(fs.readFileSync(path.join(specDir, f), "utf8")), errs = checkSpec(spec, f);
      if (errs.length){ errs.forEach(e => console.log(e)); process.exitCode = 1; return; }
      const r = renderPaper(spec, name, repoUrl); fs.writeFileSync(path.join(outDir, name + ".html"), r.html); items.push({ name, spec, count: r.count });
    });
    const groups = new Map(); items.forEach(it => { const g = it.spec.source.split("/")[0]; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(it); });
    const body = ['<p><span class="badge">Penrose 絵記号版</span></p><h1>tuplenetwork 論文集 — Penrose の絵記号による作り替え</h1>',
      '<p class="dim">' + items.length + ' 本・式 ' + items.reduce((a, b) => a + b.count, 0) + ' 個。原論文: <a href="' + repoUrl + '">masaaki-avnturle/tuplenetwork</a>。各論文の主要な式を Bada 結 Penrose Studio の絵記号 (箱・線・輪・∫・棒) に描き直した要約版です。</p>',
      '<div class="card">' + E.paletteSVG() + '</div>'];
    groups.forEach((its, g) => { body.push('<h2>' + esc(g) + '/</h2><ul class="idx">'); its.forEach(it => body.push('<li><a href="' + encodeURIComponent(it.name) + '.html"><b>' + esc(it.spec.title) + '</b></a>' + (pdf ? ' ・ <a href="' + encodeURIComponent(it.name) + '.pdf">PDF</a>' : '') + '<br><span class="dim">' + esc(it.spec.source) + ' ・ 式 ' + it.count + ' 個</span><br><span class="dim">' + esc(it.spec.summary.slice(0, 140)) + (it.spec.summary.length > 140 ? '…' : '') + '</span></li>')); body.push('</ul>'); });
    fs.writeFileSync(path.join(outDir, "index.html"), page("tuplenetwork 論文集 — Penrose 絵記号版", body.join("\n")));
    console.log(items.length + " 本を生成: " + outDir);
    if (pdf){
      const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage();
      for (const it of items){ await p.goto("file://" + path.resolve(outDir, it.name + ".html")); await p.pdf({ path: path.join(outDir, it.name + ".pdf"), format: "A4", printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" } }); }
      await b.close(); console.log("PDF " + items.length + " 本");
    }
    return;
  }
  console.log("使い方: penrose-paper.js check <spec.json…> | build <specDir> <outDir> [--pdf]"); process.exit(2);
}
main();
