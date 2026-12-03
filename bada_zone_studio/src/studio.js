/* ════════════════════════════════════════════════════════════════════
 * Bada 橋工房 — 開発環境の画面。
 * プロジェクト { name, files } を編集し、ZAPP ランタイムで動かす。
 * ════════════════════════════════════════════════════════════════════ */
const EXT_NOTES = {
  "window.ext.bada": "ウィンドウを開く・書く・動かす・閉じる",
  "desktop.ext.bada": "デスクトップ (OS の殻)・アプリ登録・w9wm",
  "notify.ext.bada": "画面の隅の知らせ"
};
const EXT_ORDER = ["window.ext.bada", "notify.ext.bada", "desktop.ext.bada"];
const STORE_KEY = "bada-zone-studio-project";

function studioClone(tpl){ return { name: tpl.name, files: JSON.parse(JSON.stringify(tpl.files)) }; }
/* app.json の extensions を書き換える (整形は保つ) */
function studioSetExtension(project, file, on){
  const m = JSON.parse(project.files["app.json"]); let list = (m.extensions || []).filter(function(x){ return x !== file; });
  if (on){
    list.push(file);
    /* 標準拡張は依存の順に並べ、自作の拡張はその後ろ */
    list.sort(function(a, b){ const ia = EXT_ORDER.indexOf(a), ib = EXT_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    if (project.files[file] == null && STUDIO_EXTS[file] != null) project.files[file] = STUDIO_EXTS[file];
  }
  m.extensions = list; project.files["app.json"] = JSON.stringify(m, null, 2) + "\n";
  return list;
}

function studioBoot(){
  const $ = function(id){ return document.getElementById(id); };
  const st = document.createElement("style"); st.textContent = ZAPP.css; document.head.appendChild(st);
  let project, current = "app.json", app = null, timer = null;

  function status(s){ $("status").textContent = s; }
  function persist(){ try { localStorage.setItem(STORE_KEY, JSON.stringify(project)); status("保存済み (この端末)"); } catch (e){ status("自動保存はできません"); } }
  function manifestSafe(){ try { return JSON.parse(project.files["app.json"]); } catch (e){ return {}; } }

  function drawFiles(){
    const box = $("files"); box.innerHTML = "";
    Object.keys(project.files).sort(function(a, b){ return (a === "app.json" ? -1 : b === "app.json" ? 1 : a.localeCompare(b)); }).forEach(function(f){
      const b = document.createElement("button"), s = document.createElement("span"); b.className = "f" + (f === current ? " on" : ""); s.textContent = f; b.appendChild(s);
      if (f !== "app.json"){
        const x = document.createElement("i"); x.textContent = "×"; x.title = "削除";
        x.addEventListener("click", function(e){ e.stopPropagation(); delete project.files[f]; if (current === f) current = "app.json"; changed(true); select(current); });
        b.appendChild(x);
      }
      b.addEventListener("click", function(){ select(f); });
      box.appendChild(b);
    });
    const ex = $("exts"), on = manifestSafe().extensions || []; ex.innerHTML = "";
    const names = Object.keys(STUDIO_EXTS).sort(function(a, b){ return EXT_ORDER.indexOf(a) - EXT_ORDER.indexOf(b); })
      .concat(Object.keys(project.files).filter(function(f){ return /\.ext\.bada$/.test(f) && STUDIO_EXTS[f] == null; }));
    names.forEach(function(f){
      const row = document.createElement("label"), cb = document.createElement("input"), t = document.createElement("span");
      row.className = "ext"; cb.type = "checkbox"; cb.checked = on.indexOf(f) >= 0;
      t.innerHTML = "<b></b><small></small>"; t.firstChild.textContent = f; t.lastChild.textContent = EXT_NOTES[f] || "このプロジェクトの拡張";
      cb.addEventListener("change", function(){
        try { studioSetExtension(project, f, cb.checked); } catch (e){ status("app.json を直してください"); cb.checked = !cb.checked; return; }
        if (current === "app.json") $("editor").value = project.files["app.json"];
        changed(true);
      });
      row.appendChild(cb); row.appendChild(t); ex.appendChild(row);
    });
  }
  function select(f){
    current = f; $("edName").textContent = f; $("editor").value = project.files[f];
    $("btRun").style.display = /\.(bada|hashi)$/.test(f) && !/\.ext\.bada$/.test(f) ? "" : "none";
    drawFiles();
  }
  function remount(){
    app = ZAPP.mount($("preview"), project, { onRun: function(file, r){ showOutput(file, r); drawBridge(); }, onNavigate: function(){ drawBridge(); } });
  }
  function changed(now){
    persist(); drawFiles(); clearTimeout(timer);
    if (now) remount(); else timer = setTimeout(remount, 900);
  }
  function tab(name){
    document.querySelectorAll("#tabs button").forEach(function(b){ b.classList.toggle("on", b.dataset.p === name); });
    document.querySelectorAll(".pane").forEach(function(p){ p.classList.toggle("on", p.id === "p-" + name); });
    if (name === "bridge") drawBridge();
  }
  function showOutput(file, r){
    $("output").textContent = "── " + file + (r.ok ? "" : "  (失敗)") + " ──\n" + (r.output || "") + (r.errors.length ? "\n" + r.errors.join("\n") : "") +
      (r.ui.length ? "\n\n[画面指示 " + r.ui.length + " 件: " + r.ui.map(function(u){ return u.cmd; }).join(" ") + "]" : "");
  }
  function drawBridge(){
    const box = $("bridge"); if (!app || !app.booted){ box.innerHTML = '<p class="note">アプリが起動していません。</p>'; return; }
    const ins = app.inspect();
    if (!ins.machines.length && !ins.bridges.length){ box.innerHTML = '<p class="note">このセッションにはまだ機械も橋もありません。mostik_machine / mostik_bridge を使うプログラムを実行すると、ここに現れます。</p>'; return; }
    let h = "<table><tr><th>機械</th><th>量子ビット</th><th>種</th><th>凍結ユニタリの検査和</th><th>凍結</th></tr>";
    ins.machines.forEach(function(m){ h += "<tr><td>#" + m.id + "</td><td>" + m.n + "</td><td>" + m.seed + "</td><td>" + m.sum + "</td><td class=\"" + (m.frozen ? "okc" : "badc") + "\">" + (m.frozen ? "不変" : "変化") + "</td></tr>"; });
    h += "</table><table style=\"margin-top:10px\"><tr><th>橋</th><th>層</th><th>θ</th><th>較正の対</th><th>歩</th><th>F (較正)</th><th>F (未知)</th></tr>";
    ins.bridges.forEach(function(b){ h += "<tr><td>#" + b.id + "</td><td>" + b.layers + "</td><td>" + b.params + "</td><td>" + b.pairs + "</td><td>" + b.steps + "</td><td>" + (b.fidelity == null ? "—" : b.fidelity.toFixed(4)) + "</td><td>" + (b.tested == null ? "—" : b.tested.toFixed(4)) + "</td></tr>"; });
    h += "</table>"; box.innerHTML = h;
    ins.bridges.forEach(function(b){
      if (!b.history.length) return;
      const cv = document.createElement("canvas"); box.appendChild(cv);
      const r = window.devicePixelRatio || 1, w = cv.clientWidth, ht = cv.clientHeight; if (!w) return;
      cv.width = w * r; cv.height = ht * r; const g = cv.getContext("2d"); g.setTransform(r, 0, 0, r, 0, 0);
      g.fillStyle = "#8b95a8"; g.font = "10px ui-monospace,monospace"; g.fillText("橋 #" + b.id + " の訓練 (忠実度 0 → 1)", 6, 12);
      g.strokeStyle = "#c8a44a"; g.lineWidth = 2; g.beginPath();
      b.history.forEach(function(f, i){ const x = 6 + (w - 12) * i / Math.max(1, b.history.length - 1), y = 18 + (1 - f) * (ht - 26); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.stroke();
    });
  }
  function download(name, text, type){
    const url = URL.createObjectURL(new Blob([text], { type: type || "text/plain" })), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
  }
  function load(p){ project = p; current = "app.json"; select(current); changed(true); tab("preview"); }

  /* 操作 */
  Object.keys(STUDIO_TEMPLATES).forEach(function(k){ const o = document.createElement("option"); o.value = k; o.textContent = "雛形: " + STUDIO_TEMPLATES[k].name; $("selTpl").appendChild(o); });
  $("btNew").addEventListener("click", function(){ load(studioClone(STUDIO_TEMPLATES[$("selTpl").value])); });
  $("editor").addEventListener("input", function(){ project.files[current] = $("editor").value; changed(false); });
  $("editor").addEventListener("keydown", function(e){
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); $("btRun").click(); }
    else if (e.key === "Tab"){ e.preventDefault(); const t = e.target, a = t.selectionStart; t.setRangeText("    ", a, t.selectionEnd, "end"); t.dispatchEvent(new Event("input")); }
  });
  $("btApply").addEventListener("click", function(){ clearTimeout(timer); remount(); tab("preview"); });
  $("btRun").addEventListener("click", function(){
    if ($("btRun").style.display === "none") return;
    clearTimeout(timer); if (!app || app.project !== project || !app.booted) remount();
    const r = app.run(current, {}); app.applyUi(r.ui); showOutput(current, r); drawBridge(); tab(r.ui.length && r.ok ? "preview" : "output");
  });
  $("btAdd").addEventListener("click", function(){
    const f = $("inNew").value.trim();
    if (!/^[A-Za-z0-9_.-]+\.(bada|zone|hashi|json)$/.test(f)){ status("名前は 英数字._- と拡張子 .bada / .zone / .hashi"); return; }
    if (project.files[f] != null){ status("同じ名前のファイルがあります"); return; }
    project.files[f] = /\.zone$/.test(f) ? "# 新しいページ\n" : /\.ext\.bada$/.test(f) ? "# " + f + " -- 拡張\n# 関数を定義し、必要なら @reviser : grammar で文を足す\n\ndef hello_ext() {\n    return ui_emit([\"toast\", \"" + f + " が動きました\"])\n}\n" : "# " + f + "\nprint(\"hello\")\n";
    $("inNew").value = ""; changed(true); select(f);
  });
  $("inNew").addEventListener("keydown", function(e){ if (e.key === "Enter") $("btAdd").click(); });
  document.querySelectorAll("#tabs button").forEach(function(b){ b.addEventListener("click", function(){ tab(b.dataset.p); }); });
  $("btCheck").addEventListener("click", function(){
    $("checks").innerHTML = ""; $("checkSum").textContent = "検査中…";
    setTimeout(function(){
      const res = ZAPP.check(project), bad = res.filter(function(r){ return !r.ok; }).length;
      res.forEach(function(r){
        const d = document.createElement("div"); d.className = "chk"; d.innerHTML = "<b></b><span></span><small></small>";
        d.children[0].textContent = r.ok ? "✓" : "✗"; d.children[0].className = r.ok ? "okc" : "badc"; d.children[1].textContent = r.name; d.children[2].textContent = r.detail;
        $("checks").appendChild(d);
      });
      $("checkSum").textContent = res.length + " 項目中 " + (res.length - bad) + " 合格" + (bad ? "、" + bad + " 不合格" : "");
    }, 30);
  });
  $("btExport").addEventListener("click", function(){
    try {
      const html = ZAPP.exportHtml(project, $("zapp-runtime").textContent), name = ZAPP.manifest(project).host.replace(/\./g, "-") + ".html";
      download(name, html, "text/html"); $("buildMsg").textContent = name + " を書き出しました (" + Math.round(html.length / 1024) + " KB)。";
    } catch (e){ $("buildMsg").textContent = "書き出せません: " + e.message; }
  });
  $("btKit").addEventListener("click", function(){
    try { const kit = ZAPP.desktopKit(project); Object.keys(kit).forEach(function(f, i){ setTimeout(function(){ download(f, kit[f]); }, i * 400); }); $("buildMsg").textContent = "package.json・main.js・README.txt を書き出しました。README.txt の手順でビルドします。"; }
    catch (e){ $("buildMsg").textContent = "書き出せません: " + e.message; }
  });
  $("btSave").addEventListener("click", function(){ download((manifestSafe().host || "project").replace(/\./g, "-") + ".badaapp", JSON.stringify(project, null, 2), "application/json"); });
  $("btOpen").addEventListener("click", function(){ $("inOpen").click(); });
  $("inOpen").addEventListener("change", function(e){
    const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
    rd.onload = function(){
      try {
        const p = JSON.parse(rd.result);
        if (!p || typeof p.files !== "object" || typeof p.files["app.json"] !== "string") throw new Error("プロジェクトの形式ではありません");
        Object.keys(p.files).forEach(function(k){ if (typeof p.files[k] !== "string") throw new Error("ファイル " + k + " が文字列ではありません"); });
        load({ name: String(p.name || ""), files: p.files });
      } catch (err){ status("読み込めません: " + err.message); }
    };
    rd.readAsText(f); e.target.value = "";
  });

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (e){ saved = null; }
  load(saved && saved.files && typeof saved.files["app.json"] === "string" ? saved : studioClone(STUDIO_TEMPLATES["zone-os"]));
}
if (typeof document !== "undefined"){
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", studioBoot); else studioBoot();
}
