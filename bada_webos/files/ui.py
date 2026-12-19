"""The Bada Files user interface: one self-contained HTML page.

A files browser (sidebar of locations, icon grid) worked like a desktop
database: each file is a record, the found set can be seen through four
layouts (icons / list / table / form), and Find mode takes field criteria.
The page holds no file logic — it asks the server, which asks Bada.
"""

from __future__ import annotations

import json


def login_page(wrong: bool = False) -> str:
    msg = "<p style='color:#c00'>PIN が違います</p>" if wrong else ""
    return ("<!doctype html><meta charset=utf-8><meta name=viewport "
            "content='width=device-width,initial-scale=1'><title>Bada Files"
            "</title><body style='font:16px system-ui;display:grid;"
            "place-items:center;height:90vh'><form action=/login>"
            f"<h2>Bada Files</h2>{msg}<input name=pin type=password "
            "placeholder=PIN autofocus style='font-size:20px;padding:8px'> "
            "<button style='font-size:20px;padding:8px 16px'>開く</button>"
            "</form></body>")


def page(snapshot: dict | None = None) -> str:
    snap = json.dumps(snapshot, ensure_ascii=False).replace("</", "<\\/")
    return _PAGE.replace("/*SNAPSHOT*/null", snap if snapshot else "null")


_PAGE = r"""<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<title>Bada Files</title>
<style>
:root{--bg:#fff;--side:#f2f2f7;--line:#d9d9de;--text:#1c1c1e;--dim:#6e6e73;--acc:#0a6cff;--sel:#dbe9ff;--card:#f7f7fa;--bar:#fafafc;--warn:#b45309}
@media(prefers-color-scheme:dark){:root{--bg:#1c1c1e;--side:#111113;--line:#3a3a3d;--text:#f2f2f7;--dim:#9a9aa0;--acc:#4c9aff;--sel:#1f3a63;--card:#242427;--bar:#202023;--warn:#f0b35a}}
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{font:14px/1.45 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Segoe UI",Roboto,"Noto Sans JP",sans-serif;color:var(--text);background:var(--bg);-webkit-text-size-adjust:100%}
button,input,select,textarea{font:inherit;color:inherit}
#app{display:grid;grid-template-columns:220px 1fr;height:100%}
#side{background:var(--side);border-right:1px solid var(--line);overflow:auto;padding:14px 10px}
#side h1{font-size:22px;margin:4px 8px 12px}
#side h2{font-size:12px;color:var(--dim);margin:16px 8px 4px;font-weight:600}
.loc{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;cursor:pointer;border:0;background:none;width:100%;text-align:left}
.loc:hover{background:rgba(127,127,127,.12)}.loc.on{background:var(--sel)}
.loc .dot{width:18px;height:18px;border-radius:5px;flex:none;display:grid;place-items:center;color:#fff;font-size:11px;font-weight:700}
.loc small{margin-left:auto;color:var(--dim)}
main{display:grid;grid-template-rows:auto auto 1fr auto;min-width:0;min-height:0}
#bar,#rec{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line);background:var(--bar);flex-wrap:wrap}
#rec{font-size:13px;padding:6px 12px}
#crumbs{font-weight:600;font-size:16px;flex:1;min-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#crumbs a{color:var(--acc);cursor:pointer;font-weight:500}
.btn{border:1px solid var(--line);background:var(--bg);border-radius:8px;padding:5px 10px;cursor:pointer;white-space:nowrap}
.btn:hover{border-color:var(--acc)}.btn:disabled{opacity:.4;cursor:default}
.btn.pri{background:var(--acc);border-color:var(--acc);color:#fff}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.seg button{border:0;background:var(--bg);padding:5px 10px;cursor:pointer;border-left:1px solid var(--line)}
.seg button:first-child{border-left:0}.seg button.on{background:var(--acc);color:#fff}
#q{border:1px solid var(--line);border-radius:8px;padding:5px 10px;background:var(--bg);width:170px}
#nav{display:inline-flex;align-items:center;gap:4px}#nav input{width:52px;text-align:center;border:1px solid var(--line);border-radius:6px;background:var(--bg);padding:3px}
#count b{font-variant-numeric:tabular-nums}
.sp{flex:1}
#view{overflow:auto;padding:14px;min-height:0;position:relative}
#view.drop{outline:3px dashed var(--acc);outline-offset:-8px}
#status{border-top:1px solid var(--line);padding:5px 12px;color:var(--dim);font-size:12px;display:flex;gap:14px;flex-wrap:wrap;background:var(--bar)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
.cell{border-radius:10px;padding:10px 6px 8px;text-align:center;cursor:default;position:relative;user-select:none;-webkit-user-select:none}
.cell:hover{background:var(--card)}.cell.sel,.row.sel,tr.sel{background:var(--sel)}
.cell.cut,.row.cut,tr.cut{opacity:.45}.junk .nm{color:var(--dim)}.hid{opacity:.55}.perm{font:11px ui-monospace,Menlo,Consolas,monospace;color:var(--dim)}.fsb{font-size:11px;border:1px solid var(--acc);color:var(--acc);border-radius:6px;padding:0 6px;margin-left:8px;font-weight:500;vertical-align:middle}.chk{display:flex;gap:14px;flex-wrap:wrap;padding:5px 0}
.cell .ic{height:64px;display:grid;place-items:center}.cell .ic img{max-width:72px;max-height:64px;border-radius:6px;box-shadow:0 0 0 1px var(--line)}
.cell .nm{font-size:12.5px;word-break:break-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:6px}
.cell .sub{font-size:11px;color:var(--dim)}
.more{position:absolute;top:4px;right:4px;border:0;background:none;color:var(--dim);cursor:pointer;font-size:16px;border-radius:6px;padding:0 6px;line-height:20px}
.more:hover{background:rgba(127,127,127,.2)}
.os{display:inline-block;font-size:10px;border-radius:5px;padding:0 5px;color:#fff;vertical-align:middle;white-space:nowrap}
.row{display:flex;align-items:center;gap:10px;padding:6px 8px;border-bottom:1px solid var(--line);cursor:default;user-select:none;-webkit-user-select:none}
.row .ic{width:30px;flex:none}.row .ic svg{width:28px;height:28px}.row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row .sub{color:var(--dim);font-size:12px;white-space:nowrap}
.row .more{position:static}
table.t{border-collapse:collapse;width:100%;font-size:13px}
table.t th{position:sticky;top:-14px;background:var(--bar);text-align:left;padding:6px 8px;border:1px solid var(--line);cursor:pointer;white-space:nowrap;user-select:none}
table.t td{padding:5px 8px;border:1px solid var(--line);white-space:nowrap;max-width:320px;overflow:hidden;text-overflow:ellipsis}
table.t td.num{text-align:right;font-variant-numeric:tabular-nums}
.form{max-width:860px;margin:0 auto;display:grid;grid-template-columns:240px 1fr;gap:18px}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}
.prev{display:grid;place-items:center;min-height:200px;overflow:hidden}.prev img{max-width:100%;max-height:260px;border-radius:6px}
.prev pre{margin:0;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-all;max-height:260px;overflow:auto;width:100%;text-align:left}
.fl{display:grid;grid-template-columns:110px 1fr;gap:6px 10px;align-items:start}
.fl label{color:var(--dim);font-size:12px;padding-top:6px;text-align:right}
.fl input,.fl textarea,.fi{width:100%;border:1px solid var(--line);border-radius:6px;padding:5px 8px;background:var(--bg)}
.fl .ro{padding:5px 0}
.amp{display:grid;grid-template-columns:110px 1fr 44px;gap:2px 8px;font-size:12px;align-items:center}
.amp i{display:block;height:8px;border-radius:4px;background:var(--acc)}
.note{color:var(--warn);font-size:12.5px;margin:2px 0}
.form h3{margin:14px 0 6px;font-size:13px;color:var(--dim)}
.pos td,.pos th{font-size:12px;padding:4px 6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;word-break:break-all}
.pos .btn{padding:2px 7px;font-size:12px}.pos th,.pos .perm{white-space:nowrap;word-break:normal}.fl .chk input{width:auto}.pos td:nth-child(2){min-width:120px}.pos td:nth-child(4){white-space:nowrap}.fl .chk label{white-space:nowrap;display:flex;gap:5px;align-items:center;color:var(--text);font-size:14px;padding:0;text-align:left}
.findbox{max-width:640px;margin:0 auto}
.req{margin-bottom:14px}.req h4{margin:0 0 8px;display:flex;align-items:center;gap:10px}
.ops{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.ops button{font-family:ui-monospace,monospace}
.empty{color:var(--dim);text-align:center;padding:60px 10px}
#menu{position:fixed;background:var(--bg);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:5px;min-width:200px;z-index:30;display:none}
#menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 10px;border-radius:6px;cursor:pointer}
#menu button:hover{background:var(--acc);color:#fff}#menu hr{border:0;border-top:1px solid var(--line);margin:4px 0}
#modal{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;place-items:center;z-index:40;padding:12px}
#modal .dlg{background:var(--bg);border-radius:14px;padding:18px;width:min(520px,100%);max-height:90vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4)}
#modal h3{margin:0 0 10px}#modal .acts{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap}
#toast{position:fixed;left:50%;bottom:44px;transform:translateX(-50%);background:#222;color:#fff;padding:9px 16px;border-radius:20px;z-index:50;display:none;max-width:90vw;font-size:13px}
#burger{display:none}
@media(max-width:760px){#app{grid-template-columns:1fr}#side{position:fixed;inset:0 30% 0 0;z-index:20;display:none;box-shadow:0 0 40px rgba(0,0,0,.4)}#side.open{display:block}#burger{display:inline-block}
.form{grid-template-columns:1fr}#q{width:120px}.hide-s{display:none}}
</style></head><body>
<div id="app">
<aside id="side"></aside>
<main>
 <div id="bar">
  <button class="btn" id="burger" title="場所">☰</button>
  <button class="btn" id="back" title="戻る">‹</button>
  <div id="crumbs"></div>
  <span class="seg" id="mode"><button data-m="browse">ブラウズ</button><button data-m="find">検索</button></span>
  <span class="seg" id="layout"><button data-l="icons">アイコン</button><button data-l="list">リスト</button><button data-l="table">表</button><button data-l="form">フォーム</button></span>
  <input id="q" type="search" placeholder="クイック検索">
 </div>
 <div id="rec">
  <span id="nav"><button class="btn" id="prev">◀</button><input id="pos" inputmode="numeric"><button class="btn" id="next">▶</button></span>
  <span id="count"></span>
  <button class="btn" id="showall">すべてを表示</button>
  <select class="btn" id="sort"></select>
  <span class="sp"></span>
  <button class="btn" id="selmode">選択</button>
  <button class="btn" id="paste">ペースト</button>
  <button class="btn" id="ospaste" style="display:none" title="エクスプローラーや Nautilus などでコピー / カットしたファイルを、このフォルダへペースト (Ctrl+V)">OS からペースト</button>
  <button class="btn" id="newfolder">新規フォルダ</button>
  <button class="btn pri" id="add">＋ 追加</button>
  <button class="btn hide-s" id="csv" title="FileMaker が読める形式で対象レコードを書き出す・読み込む">FileMaker 連携</button>
  <button class="btn" id="emptytrash" style="display:none">ゴミ箱を空にする</button>
  <input type="file" id="file" multiple hidden><input type="file" id="imp" accept=".xml,.mer,.csv,.tab,.txt" hidden>
 </div>
 <section id="view"></section>
 <div id="status"></div>
</main></div>
<div id="menu"></div><div id="modal"><div class="dlg"></div></div><div id="toast"></div>
<script>
const SNAP=/*SNAPSHOT*/null;
const $=s=>document.querySelector(s);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const S={scope:'folder:',layout:'icons',mode:'browse',recs:[],total:0,size:0,summary:{kind:[],os:[]},sel:new Set(),cur:0,quick:'',find:[],sort:[],
  rel:'formats',custom:[['kind','=','kind']],clip:JSON.parse(sessionStorage.getItem('badaclip')||'null'),meta:null,selMode:false,hist:[],reqs:null,anchor:-1,info:null};
const KIND={folder:'フォルダ',image:'画像',video:'ビデオ',audio:'オーディオ',pdf:'PDF',document:'書類',spreadsheet:'表計算',presentation:'プレゼン',archive:'アーカイブ',executable:'プログラム',script:'スクリプト',shortcut:'ショートカット',metadata:'メタデータ',code:'コード',text:'テキスト',database:'データベース',font:'フォント',data:'データ'};
const KC={folder:'#3b82f6',image:'#10b981',video:'#8b5cf6',audio:'#ec4899',pdf:'#ef4444',document:'#2563eb',spreadsheet:'#16a34a',presentation:'#f97316',archive:'#a16207',executable:'#475569',script:'#0d9488',shortcut:'#0ea5e9',metadata:'#9ca3af',code:'#6366f1',text:'#64748b',database:'#b45309',font:'#7c3aed',data:'#94a3b8'};
const OSC={windows:'#0078d4',macos:'#555',linux:'#e95420',ios:'#111',android:'#3ddc84',classicmac:'#8e6bbf',badaos:'#c026d3'};
const OSS={windows:'Win',macos:'mac',linux:'Linux',ios:'iOS',android:'Android',classicmac:'Classic',badaos:'Bada'};
const FL={fs:'形式',key:'同一性キー',name:'名前',kind:'種類',type:'タイプ',os:'作成元OS',ext:'拡張子',size:'サイズ',modified:'変更日',folder:'場所',tags:'タグ',memo:'メモ'};
const ACT={copy:'そのまま',eol:'改行コードを変換',shortcut:'ショートカットを変換',script:'スクリプトを書き換え',skip:'送らない（OS固有メタデータ）'};
const HOW={content:'内容（シグネチャ）',extension:'拡張子',text:'テキスト解析',name:'名前',folder:'フォルダ',unknown:'不明（データとして保管）'};
const EOL={crlf:'CRLF (Windows)',lf:'LF (Unix / macOS)',cr:'CR (Classic Mac)',mixed:'混在',none:'—','utf-16':'UTF-16'};
const LOCS=[['folder:','Bada Drive','#3b82f6','▣'],['recents','最近使った項目','#f59e0b','◷'],['shared','共有中','#10b981','⇪'],['all','すべてのレコード','#6366f1','≡'],['trash','最近削除した項目','#ef4444','✕']];

function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',ms)}
function fsize(n){if(n<1024)return n+' B';const u=['KB','MB','GB','TB'];let i=-1;do{n/=1024;i++}while(n>=1024&&i<3);return n.toFixed(n<10?1:0)+' '+u[i]}

async function api(path,body){
  if(SNAP){
    if(body!==undefined){toast('スナップショット表示です。サーバを起動すると操作できます');throw new Error('snapshot')}
    const u=new URL(path,'http://x');const p=u.pathname;
    if(p==='/api/meta')return SNAP.meta;
    if(p==='/api/records'){const r=SNAP.scopes[u.searchParams.get('scope')]||{records:[],total:0,size:0,summary:{kind:[],os:[]}};
      if(u.searchParams.get('q')||(u.searchParams.get('find')||'[]')!=='[]'||(u.searchParams.get('sort')||'[]')!=='[]')toast('検索とソートは Bada が計算します。サーバを起動してください');return r}
    if(p==='/api/info')return SNAP.info[u.searchParams.get('path')];
    if(p==='/api/related'){const k=u.searchParams.get('path')+'|'+u.searchParams.get('rel');if(SNAP.related[k])return SNAP.related[k];toast('カスタムの結合は Bada が計算します。サーバを起動してください');return {records:[],total:0}}
    throw new Error('snapshot')}
  const o=body===undefined?{}:{method:'POST',headers:{'X-Bada-Files':'1','Content-Type':'application/json'},body:JSON.stringify(body)};
  const r=await fetch(path,o);const j=await r.json().catch(()=>({error:'応答を読めません'}));
  if(r.status===401){location.href='/login';throw new Error('pin')}
  if(!r.ok){toast('⚠ '+(j.error||r.status),4000);throw new Error(j.error)}
  return j}

function icon(r){
  const c=KC[r.kind]||KC.data;
  if(r.dir)return `<svg viewBox="0 0 64 56" width="64" height="56"><path d="M4 12a6 6 0 0 1 6-6h14l6 7h24a6 6 0 0 1 6 6v27a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="${c}"/><path d="M4 22h56v24a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#fff" opacity=".28"/></svg>`;
  const e=h((r.ext||'').slice(0,5).toUpperCase());
  return `<svg viewBox="0 0 52 64" width="52" height="64"><path d="M6 4h28l12 12v40a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#fff" stroke="#b8b8c0" stroke-width="1.5"/><path d="M34 4v9a3 3 0 0 0 3 3h9" fill="#e6e6ec" stroke="#b8b8c0" stroke-width="1.5"/><rect x="2" y="36" width="44" height="16" fill="${c}"/><text x="24" y="48" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="system-ui">${e}</text></svg>`}
function thumb(r){
  if(!SNAP&&!r.dir&&r.kind==='image'&&/^(PNG|JPEG|GIF|WebP) /.test(r.type)&&r.size<8e6&&!r.path.startsWith('.Trash'))return `<img loading="lazy" src="/api/raw?path=${enc(r.path)}" alt="">`;
  return icon(r)}
function osb(r){return r.os?`<span class="os" style="background:${OSC[r.os]}" title="${h(r.os_text)}">${OSS[r.os]}</span>`:''}
function cls(r,i){return (r.fsv&&r.fsv.hidden?' hid':'')+(S.sel.has(r.path)?' sel':'')+(S.clip&&S.clip.mode==='cut'&&S.clip.paths.includes(r.path)?' cut':'')+(r.junk?' junk':'')}

async function load(keep){
  const p=`/api/records?scope=${enc(S.scope)}&q=${enc(S.quick)}&find=${enc(JSON.stringify(S.find))}&sort=${enc(JSON.stringify(S.sort))}`;
  let r;try{r=await api(p)}catch(e){return}
  S.recs=r.records;S.total=r.total;S.size=r.size;S.summary=r.summary;
  const have=new Set(S.recs.map(x=>x.path));S.sel=new Set([...S.sel].filter(x=>have.has(x)));
  if(keep){const i=S.recs.findIndex(x=>x.path===keep);if(i>=0)S.cur=i}
  S.cur=Math.max(0,Math.min(S.cur,S.recs.length-1));render()}

function go(scope,push=true){if(push&&scope!==S.scope)S.hist.push(S.scope);S.scope=scope;S.sel.clear();S.cur=0;S.find=[];S.quick='';$('#q').value='';S.mode='browse';if(S.layout==='form')S.layout='icons';$('#side').classList.remove('open');load()}
const folderOf=()=>S.scope.startsWith('folder:')?S.scope.slice(7):null;
const fsOfPath=p=>(S.meta.fss||[]).find(f=>p==='Cloud/'+f.volume||(p||'').startsWith('Cloud/'+f.volume+'/'));
const FSC={ext4:'#e95420',ntfs:'#0078d4',hfsplus:'#555',apfs:'#a259ff',fat32:'#3ddc84'};
const permOf=r=>r.fsv?`<span class="perm">${h(r.fsv.perm)}</span>`:'';

function renderSide(){
  let s='<h1>ファイル</h1><h2>場所</h2>';
  const cf=folderOf()!==null?fsOfPath(folderOf()):null;
  for(const [id,name,c,g] of LOCS)s+=`<button class="loc${(S.scope===id||(id==='folder:'&&folderOf()!==null&&!cf))?' on':''}" data-scope="${id}"><span class="dot" style="background:${c}">${g}</span>${name}</button>`;
  s+='<h2>クラウドフォルダー（ファイルシステム形式）</h2>';
  for(const f of S.meta.fss||[])s+=`<button class="loc${cf&&cf.id===f.id?' on':''}" data-scope="folder:Cloud/${h(f.volume)}"><span class="dot" style="background:${FSC[f.id]}">☁</span>${h(f.label)}</button>`;
  s+='<h2>作成元 OS</h2>';
  for(const o of S.meta.oses)s+=`<button class="loc${S.scope==='os:'+o.id?' on':''}" data-scope="os:${o.id}"><span class="dot" style="background:${OSC[o.id]}">${OSS[o.id][0]}</span>${h(o.label)}</button>`;
  s+=`<h2>このデバイス</h2><div style="padding:2px 8px;color:var(--dim);font-size:12px">${h((S.meta.oses.find(o=>o.id===S.meta.client_os)||{}).label||'')} として識別。<br>ダウンロードはこの OS 用に変換されます。</div>`;
  $('#side').innerHTML=s}

function renderBar(){
  const f=folderOf();let c='';
  if(f!==null){const parts=f?f.split('/'):[];c=`<a data-scope="folder:">Bada Drive</a>`;let acc='';parts.forEach((p,i)=>{acc+=(i?'/':'')+p;c+=' › '+(i===parts.length-1?h(p):`<a data-scope="folder:${h(acc)}">${h(p)}</a>`)})}
  else if(S.scope.startsWith('os:'))c=h(S.meta.oses.find(o=>o.id===S.scope.slice(3)).label)+' で作られたファイル';
  else c=(LOCS.find(l=>l[0]===S.scope)||[])[1]||'';
  const cfs=f!==null?fsOfPath(f):null;if(cfs)c+=`<span class="fsb" title="大文字小文字: ${cfs.case_sensitive?'区別する':'区別しない'} / 名前: ${cfs.norm} / 禁止文字: ${h(cfs.forbidden)}">${h(cfs.label)}</span>`;
  $('#crumbs').innerHTML=c;
  $('#back').disabled=!S.hist.length&&!(f);
  document.querySelectorAll('#mode button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));
  document.querySelectorAll('#layout button').forEach(b=>b.classList.toggle('on',b.dataset.l===S.layout));
  const n=S.recs.length,found=S.find.length||S.quick;
  $('#pos').value=n?S.cur+1:0;$('#prev').disabled=S.cur<=0;$('#next').disabled=S.cur>=n-1;
  $('#count').innerHTML=found?`対象 <b>${n}</b> / 全 ${S.total} レコード`:`<b>${n}</b> レコード`;
  $('#showall').style.display=found?'':'none';
  const w=f!==null&&S.mode==='browse';
  $('#paste').style.display=w&&S.clip?'':'none';$('#paste').textContent=S.clip?`ペースト (${S.clip.paths.length})`:'ペースト';
  $('#ospaste').style.display=w&&S.meta&&S.meta.osclip?'':'none';
  $('#newfolder').style.display=w?'':'none';$('#add').style.display=w?'':'none';
  $('#emptytrash').style.display=S.scope==='trash'?'':'none';
  $('#selmode').classList.toggle('pri',S.selMode);$('#selmode').textContent=S.selMode?`完了 (${S.sel.size})`:'選択';
  const cur=S.sort[0]||['',false];
  $('#sort').innerHTML='<option value="">並び順: 標準</option>'+S.meta.fields.filter(x=>x!=='ext').map(x=>`<option value="${x}:0"${cur[0]===x&&!cur[1]?' selected':''}>${FL[x]} ↑</option><option value="${x}:1"${cur[0]===x&&cur[1]?' selected':''}>${FL[x]} ↓</option>`).join('');
  const ks=S.summary.kind.map(([k,c])=>`${KIND[k]||k} ${c}`).join(' · ');
  $('#status').innerHTML=`<span>${ks||'項目なし'}</span><span>合計 ${fsize(S.size)}</span><span>${S.sel.size?S.sel.size+' 項目を選択中':''}</span>`+(SNAP?'<span>スナップショット（読み取り専用）</span>':'')}

function paintSel(){document.querySelectorAll('#view .item').forEach(el=>el.classList.toggle('sel',S.sel.has(S.recs[+el.dataset.i].path)));renderBar()}
function render(){renderSide();renderBar();const v=$('#view');
  if(S.mode==='find')return renderFind(v);
  if(!S.recs.length){v.innerHTML=`<div class="empty">${S.find.length||S.quick?'条件に合うレコードがありません':folderOf()!==null?'このフォルダは空です。<br>ファイルをここにドロップ、または「＋ 追加」':'項目がありません'}</div>`;return}
  if(S.layout==='icons')v.innerHTML='<div class="grid">'+S.recs.map((r,i)=>`<div class="cell item${cls(r)}" data-i="${i}" title="${h(r.name)}"><button class="more" data-more="${i}">⋯</button><div class="ic">${thumb(r)}</div><div class="nm">${h(r.name)}</div><div class="sub">${r.dir?'':fsize(r.size)} ${osb(r)}</div>${permOf(r)}</div>`).join('')+'</div>';
  else if(S.layout==='list')v.innerHTML=S.recs.map((r,i)=>`<div class="row item${cls(r)}" data-i="${i}"><span class="ic">${icon(r)}</span><span class="nm">${h(r.name)}${r.notes.length?' <span class="note" style="display:inline" title="'+h(r.notes.join(' / '))+'">●</span>':''}</span>${osb(r)}${permOf(r)}<span class="sub hide-s">${h(r.type)}</span><span class="sub">${r.dir?'':fsize(r.size)}</span><span class="sub hide-s">${h(r.modified)}</span><button class="more" data-more="${i}">⋯</button></div>`).join('');
  else if(S.layout==='table'){const F=S.meta.fields,anyfs=S.recs.some(r=>r.fsv);
    v.innerHTML='<table class="t"><thead><tr>'+F.map(f=>{const k=S.sort.findIndex(x=>x[0]===f);return `<th data-sortf="${f}">${FL[f]}${k>=0?(S.sort[k][1]?' ↓':' ↑')+(S.sort.length>1?k+1:''):''}</th>`}).join('')+(anyfs?'<th>属性</th><th>この形式での変更日時</th>':'')+'<th>識別メモ</th></tr></thead><tbody>'+
    S.recs.map((r,i)=>`<tr class="item${cls(r)}" data-i="${i}"><td>${h(r.name)}</td><td>${KIND[r.kind]||r.kind}</td><td>${h(r.type)}</td><td>${h(r.os_text)}</td><td>${h(r.ext)}</td><td class="num">${r.dir?'':fsize(r.size)}</td><td>${h(r.modified)}</td><td>${h(r.folder)}</td><td>${h(r.tags)}</td><td>${h(r.memo)}</td>${anyfs?`<td class="perm">${r.fsv?h(r.fsv.perm):''}</td><td>${r.fsv?h(r.fsv.shown_text):''}</td>`:''}<td class="note">${h(r.notes.concat(r.fsv?r.fsv.notes:[]).join(' / '))}</td></tr>`).join('')+'</tbody></table>'}
  else renderForm(v)}

async function renderForm(v){
  const r=S.recs[S.cur];if(!r){v.innerHTML='';return}
  let info=r;const trash=S.scope==='trash';
  if(!trash){try{info=await api('/api/info?path='+enc(r.path))}catch(e){info=r}}
  if(S.recs[S.cur]!==r||S.layout!=='form'||S.mode!=='browse')return;
  S.info=info;const O=S.meta.oses;
  let pv=icon(r);
  if(!SNAP&&!r.dir&&!trash){if(r.kind==='image'&&/^(PNG|JPEG|GIF|WebP) /.test(r.type))pv=`<img src="/api/raw?path=${enc(r.path)}" alt="">`;else if(r.is_text&&r.size<2e6)pv='<pre id="pvtext">読み込み中…</pre>'}
  const amps=O.map((o,i)=>`<span>${h(o.label)}</span><span><i style="width:${Math.round(r.amps[i]*100)}%"></i></span><span>${r.amps[i].toFixed(2)}</span>`).join('');
  const pos=(info.per_os||[]).map(p=>`<tr><th>${h(p.label)}</th><td>${h(p.name)}<br><span style="color:var(--dim)">${h(p.path)}</span></td><td>${ACT[p.action]}</td><td style="white-space:nowrap">${p.action==='skip'?'':`<button class="btn" data-conv="${p.id}">変換</button> <button class="btn" data-dl="${p.id}">DL</button>`}</td></tr>`).join('');
  const fsp=r.fs?S.meta.fss.find(f=>f.id===r.fs):null,fv=r.fsv,dis=(trash||SNAP)?'disabled':'';
  const fsbox=fsp?`<h3>ファイルシステム: ${h(fsp.label)}</h3><div class="box"><div class="fl">
   <label>${fsp.model==='posix'?'パーミッション':'属性'}</label><div class="ro"><span class="perm" style="font-size:14px;color:var(--text)">${h(fv.perm)}</span>${fsp.model==='posix'&&!r.link?` &nbsp; <input id="f_mode" value="${(r.mode&511).toString(8).padStart(3,'0')}" style="width:64px" maxlength="3" ${dis}>`:''}</div>
   <label>切り替え</label><div class="chk"><label><input type="checkbox" data-attr="readonly" ${fv.readonly?'checked':''} ${dis}> 読み取り専用</label><label><input type="checkbox" data-attr="hidden" ${fv.hidden?'checked':''} ${dis}> 隠し</label>${r.dir?'':`<label><input type="checkbox" data-attr="exec" ${fv.exec?'checked':''} ${dis}> 実行可能</label>`}</div>
   <label>変更日時</label><div class="ro">${h(fv.shown_text)} <span style="color:var(--dim);font-size:12px">（この形式の精度: ${fsp.grain>=1e9?fsp.grain/1e9+' 秒':fsp.grain+' ナノ秒'}）</span></div>
   <label>名前の規則</label><div class="ro">${fsp.case_sensitive?'大文字小文字を区別':'大文字小文字を区別しない'} · Unicode ${h(fv.norm)} · 禁止文字 <code>${h(fsp.forbidden)}</code></div>
   ${r.link?`<label>リンク先</label><div class="ro">${h(r.link)}</div>`:''}${r.orig?`<label>元の名前</label><div class="ro">${h(r.orig)}</div>`:''}
  </div>${fv.notes.map(n=>`<div class="note">● ${h(n)}</div>`).join('')}</div>`:'';
  const pfs=(info.per_fs||[]).map(p=>`<tr><th>${h(p.label)}</th><td>${p.ok?h(p.name):'<span class="note">'+h(p.verdict)+'</span>'}</td><td class="perm">${h(p.perm)}</td><td>${h(p.shown)}</td><td class="note">${h(p.notes.join(' / '))}</td></tr>`).join('');
  v.innerHTML=`<div class="form"><div><div class="box prev">${pv}</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${r.dir?'<button class="btn pri" data-act="open">開く</button>':''}<button class="btn" data-act="cut">カット</button><button class="btn" data-act="copy">コピー</button>${trash?'<button class="btn" data-act="restore">元に戻す</button>':'<button class="btn" data-act="share">共有</button><button class="btn" data-dl="">DL</button><button class="btn" data-act="trash">削除</button>'}${r.fs&&!trash?'<button class="btn" data-act="exportfs" title="この形式のメタデータを保ったアーカイブ">FS形式で書き出し</button>':''}</div></div>
  <div><div class="box"><div class="fl">
   <label>名前</label><input id="f_name" value="${h(r.name)}" ${trash?'disabled':''}>
   <label>種類</label><div class="ro">${KIND[r.kind]||r.kind} — ${h(r.type)}</div>
   <label>識別方法</label><div class="ro">${HOW[r.how]||r.how}</div>
   <label>作成元OS</label><div class="ro">${h(r.os_text)}${r.reasons.length?'<div style="color:var(--dim);font-size:12px">'+h(r.reasons.join(' / '))+'</div>':''}</div>
   <label>改行</label><div class="ro">${EOL[r.eol]||r.eol}</div>
   <label>サイズ</label><div class="ro">${r.dir?'—':fsize(r.size)+' ('+r.size.toLocaleString()+' バイト)'}</div>
   <label>変更日</label><div class="ro">${h(r.modified)}</div>
   <label>場所</label><div class="ro">Bada Drive${r.folder?' › '+h(r.folder.split('/').join(' › ')):''}</div>
   <label>タグ</label><input id="f_tags" value="${h(r.tags)}" placeholder="カンマ区切り" ${trash?'disabled':''}>
   <label>メモ</label><textarea id="f_memo" rows="2" ${trash?'disabled':''}>${h(r.memo)}</textarea>
  </div>${r.notes.length?'<h3>寛容に受け入れた点</h3>'+r.notes.map(n=>`<div class="note">● ${h(n)}</div>`).join(''):''}
  <h3>作成元 OS の重ね合わせ（振幅）</h3><div class="amp">${amps}</div></div>
  ${fsbox}${pfs?`<h3>各ファイルシステム形式での姿（そこへペーストした結果）</h3><div class="box" style="padding:6px 10px;overflow:auto"><table class="pos" style="width:100%;border-collapse:collapse"><tr><th>形式</th><th>名前</th><th>属性</th><th>変更日時</th><th>クラウドが保持するもの</th></tr>${pfs}</table></div>`:''}
  ${trash?'':`<h3>関連レコード（結合）</h3><div class="box"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="color:var(--dim);font-size:12px">リレーションシップ</span><select class="btn" id="relsel">${(S.meta.relationships||[]).map(x=>`<option value="${x.id}"${S.rel===x.id?' selected':''}>${h(x.label)}</option>`).join('')}<option value="custom"${S.rel==='custom'?' selected':''}>カスタム…</option></select></div><div id="releditor"></div><div id="portal" style="overflow:auto;margin-top:8px"></div></div>`}
  ${pos?`<h3>Reviser: 各 OS での姿</h3><div class="box" style="padding:6px 10px;overflow:auto"><table class="pos" style="width:100%;border-collapse:collapse">${pos}</table></div>`:''}</div></div>`;
  if(!trash)loadPortal(r);
  if($('#pvtext'))fetch('/api/raw?path='+enc(r.path)).then(x=>x.text()).then(t=>{const e=$('#pvtext');if(e)e.textContent=t.slice(0,20000)}).catch(()=>{})}

const OPL={'=':'＝ 一致','!=':'≠ 不一致','<':'＜','>':'＞','<=':'≦','>=':'≧','x':'× すべて'};
async function loadPortal(r){
  const ed=$('#releditor'),po=$('#portal');if(!po)return;
  const def=(S.meta.relationships||[]).find(x=>x.id===S.rel);
  if(S.rel==='custom'){const fo=sel=>S.meta.jfields.map(f=>`<option value="${f}"${f===sel?' selected':''}>${FL[f]||f}</option>`).join('');
    ed.innerHTML=S.custom.map((p,i)=>`<div style="display:flex;gap:6px;align-items:center;margin-top:6px;flex-wrap:wrap"><span style="font-size:12px;color:var(--dim)">このレコードの</span><select class="btn" data-jp="${i}" data-jk="0">${fo(p[0])}</select><select class="btn" data-jp="${i}" data-jk="1">${S.meta.join_ops.map(o=>`<option value="${h(o)}"${o===p[1]?' selected':''}>${OPL[o]}</option>`).join('')}</select><span style="font-size:12px;color:var(--dim)">相手の</span><select class="btn" data-jp="${i}" data-jk="2">${fo(p[2])}</select>${S.custom.length>1?`<button class="btn" data-jdel="${i}">−</button>`:''}</div>`).join('')+'<button class="btn" id="jadd" style="margin-top:6px">＋ 照合条件（AND）</button>'}
  else ed.innerHTML=def?`<div style="font-size:12px;color:var(--dim);margin-top:6px">${def.predicates.map(p=>`${FL[p[0]]||p[0]} ${h(OPL[p[1]]||p[1])} ${FL[p[2]]||p[2]}`).join(' かつ ')}</div>`:'';
  let x;try{x=await api('/api/related?path='+enc(r.path)+(S.rel==='custom'?'&custom='+enc(JSON.stringify(S.custom)):'&rel='+enc(S.rel)))}catch(e){po.innerHTML='';return}
  if(S.recs[S.cur]!==r||!$('#portal'))return;
  S.portal=x.records;
  $('#portal').innerHTML=x.records.length?`<table class="pos" style="width:100%;border-collapse:collapse"><tr><th>名前</th><th>場所</th><th>形式・属性</th><th>変更日</th><th>サイズ</th></tr>`+x.records.slice(0,200).map((q,i)=>`<tr data-goto="${i}" style="cursor:pointer"><td>${h(q.name)}</td><td>${h(q.folder||'Bada Drive')}</td><td class="perm">${q.fs?h(q.fs+' '+q.fsv.perm):''}</td><td style="white-space:nowrap">${h(q.modified)}</td><td style="white-space:nowrap">${q.dir?'':fsize(q.size)}</td></tr>`).join('')+`</table><div style="font-size:12px;color:var(--dim);margin-top:6px">関連レコード ${x.records.length} 件 / 全 ${x.total} レコード — 行をクリックで関連レコードへ移動</div>`:'<div style="color:var(--dim);padding:8px 0">関連レコードはありません</div>'}
async function gotoRec(q){S.hist.push(S.scope);S.scope='folder:'+q.folder;S.find=[];S.quick='';$('#q').value='';S.sel=new Set([q.path]);S.layout='form';S.mode='browse';await load(q.path)}
function exportSheet(){if(SNAP)return toast('スナップショットでは書き出せません');
  const qs=`scope=${enc(S.scope)}&q=${enc(S.quick)}&find=${enc(JSON.stringify(S.find))}&sort=${enc(JSON.stringify(S.sort))}`;
  sheet(`<h3>FileMaker との受け渡し</h3><p style="color:var(--dim);margin-top:0">対象レコード ${S.recs.length} 件を、FileMaker Pro が読み込める形式で書き出します。</p>`+
  [['fmpxml','FMPXMLRESULT（XML）','ファイル › レコードのインポート › XML データソース'],['mer','Merge（.mer）','1行目がフィールド名'],['tab','タブ区切り（.tab）','フィールド名の行なし'],['csv','CSV','表計算ソフト向け']].map(([f,n,d])=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span style="flex:1">${n}<br><span style="color:var(--dim);font-size:12px">${d}</span></span><a class="btn" style="text-decoration:none" href="/api/export?format=${f}&${qs}" download>書き出し</a></div>`).join('')+
  `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span style="flex:1">読み込み<br><span style="color:var(--dim);font-size:12px">FileMaker から書き出した XML / .mer / CSV の「tags」「memo」を、path（または folder + name）が一致するファイルに取り込みます</span></span><button class="btn pri" id="impbtn">読み込み…</button></div>`);
  $('#impbtn').onclick=()=>$('#imp').click()}
$('#imp').onchange=async()=>{const f=$('#imp').files[0];$('#imp').value='';if(!f)return;
  const r=await fetch('/api/import',{method:'POST',headers:{'X-Bada-Files':'1'},body:f});const j=await r.json().catch(()=>({error:'応答を読めません'}));
  $('#modal').style.display='none';if(!r.ok)return toast('⚠ '+(j.error||r.status),5000);
  toast(`${j.rows} 行を読み込み、${j.updated} レコードを更新しました`+(j.unmatched_count?`（一致するファイルなし ${j.unmatched_count} 行）`:''),5000);load()};
function renderFind(v){
  if(!S.reqs)S.reqs=[{omit:false,c:{}}];
  const F=S.meta.fields;
  v.innerHTML=`<div class="findbox"><p style="color:var(--dim)">検索モード — フィールドに条件を入れて「検索実行」。1つの検索条件の中は AND、検索条件どうしは OR、「除外」は対象から外します。</p>`+
  S.reqs.map((q,i)=>`<div class="box req"><h4>検索条件 ${i+1}<label style="font-weight:400;font-size:13px"><input type="checkbox" data-omit="${i}" ${q.omit?'checked':''}> 除外</label>${S.reqs.length>1?`<button class="btn" data-delreq="${i}" style="margin-left:auto">削除</button>`:''}</h4><div class="fl">`+
    F.map(f=>`<label>${FL[f]}</label><input class="fi" data-req="${i}" data-f="${f}" value="${h(q.c[f]||'')}" placeholder="${f==='size'?'>1M  /  100...2k':f==='modified'?'>=2026-01':f==='os'?'Windows':''}">`).join('')+`</div></div>`).join('')+
  `<div class="ops">演算子: ${[['==','完全一致'],['=','空欄'],['*','空欄でない'],['>','より大きい'],['<','より小さい'],['>=','以上'],['<=','以下'],['...','範囲']].map(([o,t])=>`<button class="btn" data-op="${h(o)}" title="${t}">${h(o)}</button>`).join('')}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn pri" id="dofind">検索実行</button><button class="btn" id="addreq">新規検索条件</button><button class="btn" id="cancelfind">キャンセル</button>
  <label style="margin-left:auto"><input type="checkbox" id="findall" ${S.scope==='all'?'checked':''}> ドライブ全体を検索</label></div></div>`;
  const first=v.querySelector('.fi');if(first)first.focus()}

function performFind(){
  const reqs=S.reqs.map(q=>({omit:q.omit,criteria:Object.entries(q.c).filter(([f,c])=>c.trim())})).filter(q=>q.criteria.length);
  if(!reqs.length){toast('条件を1つ以上入力してください');return}
  if($('#findall').checked&&S.scope!=='all'){S.hist.push(S.scope);S.scope='all'}
  S.find=reqs;S.mode='browse';S.cur=0;S.sel.clear();if(S.layout==='icons')S.layout='list';load()}

/* ---------- actions ---------- */
function selected(){return S.recs.filter(r=>S.sel.has(r.path))}
function setClip(mode,recs){if(!recs.length)return;S.clip={mode,paths:recs.map(r=>r.path)};sessionStorage.setItem('badaclip',JSON.stringify(S.clip));toast(`${recs.length} 項目を${mode==='cut'?'カット':'コピー'}しました。移動先のフォルダで「ペースト」`);render();osCopy(mode,S.clip.paths)}
// OS のファイルマネージャー (エクスプローラー / Nautilus など) のクリップボードとつなぐ。このコンピューターで動く Bada Files だけ。
const FM=()=>S.meta.host_os==='windows'?'エクスプローラー':S.meta.host_os==='linux'?'Nautilus などのファイルマネージャー':'OS のファイルマネージャー';
async function osCopy(mode,paths){if(SNAP||!S.meta||!S.meta.osclip)return;
  try{const r=await fetch('/api/osclip/copy',{method:'POST',headers:{'Content-Type':'application/json','X-Bada-Files':'1'},body:JSON.stringify({mode,paths})});if(!r.ok)return;const j=await r.json();
    toast(`${j.count} 項目を${j.mode==='cut'?'カット':'コピー'}しました。ここでも${FM()}でもペーストできます`+(mode==='cut'&&j.mode==='copy'?'（この形式の名前は OS がそのまま持てないため、OS 側へはコピーとして渡します）':j.staged?'（OS が持てない名前は変換して渡します）':''),5200)}catch(e){}}
async function osPaste(dest,quiet){if(SNAP||!S.meta||!S.meta.osclip)return false;
  let r;try{r=await api('/api/osclip/paste',{dest})}catch(e){return true}
  if(!r.files){if(!quiet)toast(`${FM()}でファイルをコピーまたはカットしてから、もう一度ペーストしてください`,4200);return false}
  if(r.own){if(S.clip){await paste(dest);return true}if(!quiet)toast('Bada Files の中のファイルです。「ペースト」を使ってください');return false}
  let m=`${FM()}から ${r.pasted.length} 項目を${r.moved?'移動':'コピー'}しました`;const cv=r.converted||{},tf=r.fs&&S.meta.fss.find(f=>f.id===r.fs);
  if(tf)m+=`（${tf.label} 形式に変換`+(cv.renamed?`・名前を変換 ${cv.renamed}`:'')+'）';else if(cv.renamed)m+=`（名前を変換 ${cv.renamed}）`;
  if(r.skipped.length)m+=` ／ ${r.skipped.length} 項目はできませんでした: ${r.skipped[0].path} — ${r.skipped[0].why}`;
  toast(m,r.skipped.length?7000:4200);load();return true}
async function paste(dest){
  if(!S.clip)return;const r=await api('/api/paste',{mode:S.clip.mode,paths:S.clip.paths,dest});
  let m=`${r.pasted.length} 項目をペーストしました`;const cv=r.converted||{},tf=r.fs&&S.meta.fss.find(f=>f.id===r.fs);
  if(tf)m+=`（${tf.label} 形式に変換`+(cv.renamed?`・名前を変換 ${cv.renamed}`:'')+(cv.restored?`・元の名前を復元 ${cv.restored}`:'')+'）';else if(cv.restored)m+=`（元の名前を復元 ${cv.restored}）`;if(r.skipped.length)m+=` / ${r.skipped.length} 項目は不可: ${r.skipped[0].why}`;toast(m,5000);
  if(S.clip.mode==='cut'){S.clip=null;sessionStorage.removeItem('badaclip')}load()}
function open_(r,i){if(r.dir&&S.scope!=='trash')go('folder:'+r.path);else{S.cur=i;S.layout='form';render()}}
function ask(title,value,ok='OK'){return new Promise(res=>{const d=$('#modal .dlg');d.innerHTML=`<h3>${h(title)}</h3><input class="fi" id="askv" value="${h(value)}"><div class="acts"><button class="btn" id="askc">キャンセル</button><button class="btn pri" id="asko">${ok}</button></div>`;
  $('#modal').style.display='grid';const i=$('#askv');i.focus();const dot=value.lastIndexOf('.');i.setSelectionRange(0,dot>0?dot:value.length);
  const done=v=>{$('#modal').style.display='none';res(v)};$('#askc').onclick=()=>done(null);$('#asko').onclick=()=>done(i.value);i.onkeydown=e=>{if(e.key==='Enter')done(i.value);if(e.key==='Escape')done(null)}})}
function sheet(html){$('#modal .dlg').innerHTML=html+'<div class="acts"><button class="btn" id="shc">閉じる</button></div>';$('#modal').style.display='grid';$('#shc').onclick=()=>$('#modal').style.display='none'}
async function rename(r){const n=await ask('名前を変更',r.name,'変更');if(n&&n!==r.name){const x=await api('/api/rename',{path:r.path,name:n});load(x.path)}}
async function trash(recs){if(!recs.length)return;const x=await api('/api/trash',{paths:recs.map(r=>r.path)});toast(`${x.count} 項目を「最近削除した項目」に移動しました`);S.sel.clear();load()}
async function convert(r,os){const x=await api('/api/convert',{path:r.path,os});const L=S.meta.oses.find(o=>o.id===os).label;
  if(!x.changed)toast(x.action==='skip'?'OS 固有のメタデータは変換しません':`すでに ${L} でそのまま使える形式です`);
  else if(x.stats){const s=x.stats;toast(`${L} 用フォルダを作成: ${s.files} ファイル（名前 ${s.renamed}・改行 ${s.eol}・ショートカット ${s.shortcut}・スクリプト ${s.script}、除外 ${s.skipped}）`,6000)}
  else toast(`${L} 用に変換しました（${ACT[x.action]}）→ ${x.path.split('/').pop()}`,4500);load(x.changed?x.path:r.path)}
function download(recs,os){if(SNAP)return toast('スナップショットではダウンロードできません');recs.forEach((r,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=`/api/download?path=${enc(r.path)}&os=${os||''}`;a.download='';document.body.append(a);a.click();a.remove()},i*500))}
function osSheet(r){sheet(`<h3>「${h(r.name)}」をほかの OS 用に</h3><p style="color:var(--dim);margin-top:0">Reviser が名前・改行・ショートカット・スクリプトを相手の OS の流儀に書き換えます。</p>`+
  S.meta.oses.map(o=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span class="os" style="background:${OSC[o.id]}">${OSS[o.id]}</span><span style="flex:1">${h(o.label)}</span><button class="btn" data-sconv="${o.id}">変換コピーを作成</button><button class="btn" data-sdl="${o.id}">ダウンロード</button></div>`).join('')+
  `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span style="flex:1">保管されているまま</span><button class="btn" data-sdl="asis">ダウンロード</button></div>`);
  $('#modal .dlg').onclick=e=>{const c=e.target.dataset.sconv,d=e.target.dataset.sdl;if(c){$('#modal').style.display='none';convert(r,c)}if(d)download([r],d)}}
async function share(r){const x=await api('/api/share',{path:r.path});const url=location.origin+'/s/'+x.token;
  sheet(`<h3>「${h(r.name)}」を共有</h3><p>このリンクを開いた相手には、<b>相手の OS に合わせて変換</b>したファイルが届きます${r.dir?'（フォルダは zip）':''}。</p><input class="fi" id="shurl" readonly value="${h(url)}"><p style="color:var(--dim);font-size:12px">保管されているままで渡すには末尾に <code>?os=asis</code>、特定の OS 用は <code>?os=windows</code> など。</p><div class="acts" style="justify-content:flex-start"><button class="btn pri" id="shcopy">リンクをコピー</button><button class="btn" id="shstop">共有を停止</button></div>`);
  $('#shcopy').onclick=()=>{$('#shurl').select();(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).catch(()=>document.execCommand('copy'));toast('コピーしました')};
  $('#shstop').onclick=async()=>{await api('/api/unshare',{path:r.path});$('#modal').style.display='none';toast('共有を停止しました');load()};load(r.path)}
async function upload(files){const dest=folderOf();if(dest===null){toast('フォルダを開いてから追加してください');return}
  let n=0;for(const f of files){toast(`アップロード中 ${++n}/${files.length}: ${f.name}`,60000);
    const r=await fetch(`/api/upload?path=${enc(dest)}&name=${enc(f.name)}&mtime=${f.lastModified||0}`,{method:'POST',headers:{'X-Bada-Files':'1'},body:f});
    if(!r.ok){const j=await r.json().catch(()=>({}));toast('⚠ '+(j.error||r.status),4000);break}}
  if(n)toast(`${n} 項目を追加しました`);load()}

function menu(i,x,y){const r=S.recs[i];if(!r)return;if(!S.sel.has(r.path)){S.sel.clear();S.sel.add(r.path);S.cur=i;render()}
  const many=S.sel.size>1,t=S.scope==='trash';
  const items=t?[['restore','元に戻す']]:[['open',r.dir?'開く':'フォームで開く'],['info','情報を見る'],0,['cut','カット'],['copy','コピー'],['dup','複製'],0,['rename','名前を変更'],['conv','ほかの OS 用に変換…'],['dl','ダウンロード（このデバイス用）'],['dlraw','ダウンロード（そのまま）'],['share',r.share?'共有リンクを表示':'共有…']].concat(r.fs?[['exportfs','FS形式のアーカイブで書き出し']]:[]).concat([0,['trash','削除']]);
  const m=$('#menu');m.innerHTML=items.map(a=>a?((many&&['open','info','rename','conv','share'].includes(a[0]))?'':`<button data-cmd="${a[0]}">${a[1]}</button>`):'<hr>').join('');
  m.style.display='block';const w=m.offsetWidth,hh=m.offsetHeight;m.style.left=Math.max(4,Math.min(x,innerWidth-w-6))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-hh-6))+'px';m.dataset.i=i}
async function command(cmd,i){const r=S.recs[i],sel=selected().length?selected():[r];if(!r)return;
  if(cmd==='open')open_(r,i);if(cmd==='info'){S.cur=i;S.layout='form';render()}
  if(cmd==='cut')setClip('cut',sel);if(cmd==='copy')setClip('copy',sel);
  if(cmd==='dup'){await api('/api/paste',{mode:'copy',paths:sel.map(x=>x.path),dest:r.folder});load()}
  if(cmd==='rename')rename(r);if(cmd==='conv')osSheet(r);if(cmd==='dl')download(sel,'');if(cmd==='dlraw')download(sel,'asis');
  if(cmd==='share')share(r);if(cmd==='trash')trash(sel);
  if(cmd==='exportfs'){if(SNAP)return toast('スナップショットでは書き出せません');location.href='/api/export-fs?path='+enc(r.path)}
  if(cmd==='restore'){const x=await api('/api/restore',{paths:sel.map(s=>s.name)});toast(`${x.paths.length} 項目を元に戻しました`);load()}}

/* ---------- events ---------- */
const coarse=matchMedia('(pointer:coarse)').matches;
$('#view').addEventListener('click',e=>{
  const mo=e.target.closest('[data-more]');if(mo){const b=mo.getBoundingClientRect();e.stopPropagation();return menu(+mo.dataset.more,b.left,b.bottom)}
  const th=e.target.closest('[data-sortf]');if(th){const f=th.dataset.sortf,k=S.sort.findIndex(x=>x[0]===f);
    if(e.shiftKey){if(k>=0)S.sort[k][1]=!S.sort[k][1];else S.sort.push([f,false])}else S.sort=(k===0&&S.sort.length===1)?[[f,!S.sort[0][1]]]:[[f,false]];return load()}
  const gt=e.target.closest('[data-goto]');if(gt&&S.portal)return gotoRec(S.portal[+gt.dataset.goto]);
  if(e.target.id==='jadd'){S.custom.push(['kind','=','kind']);return loadPortal(S.recs[S.cur])}
  if(e.target.dataset.jdel!==undefined){S.custom.splice(+e.target.dataset.jdel,1);return loadPortal(S.recs[S.cur])}
  const cv=e.target.dataset.conv,dl=e.target.dataset.dl,act=e.target.dataset.act,r0=S.recs[S.cur];
  if(cv)return convert(r0,cv);if(dl!==undefined&&e.target.dataset.dl!==undefined&&e.target.matches('[data-dl]'))return download([r0],dl);
  if(act){S.sel=new Set([r0.path]);return command(act,S.cur)}
  if(e.target.id==='dofind')return performFind();
  if(e.target.id==='addreq'){S.reqs.push({omit:false,c:{}});return render()}
  if(e.target.id==='cancelfind'){S.mode='browse';return render()}
  if(e.target.dataset.delreq){S.reqs.splice(+e.target.dataset.delreq,1);return render()}
  if(e.target.dataset.op){const a=S.lastField;if(a){a.value+=e.target.dataset.op;a.focus();a.dispatchEvent(new Event('input',{bubbles:true}))}return}
  const it=e.target.closest('.item');
  if(!it){if(S.layout!=='form'&&S.mode==='browse'&&S.sel.size){S.sel.clear();paintSel()}return}
  const i=+it.dataset.i,r=S.recs[i];
  if(S.selMode||e.metaKey||e.ctrlKey){S.sel.has(r.path)?S.sel.delete(r.path):S.sel.add(r.path);S.anchor=i}
  else if(e.shiftKey&&S.anchor>=0){S.sel.clear();for(let k=Math.min(i,S.anchor);k<=Math.max(i,S.anchor);k++)S.sel.add(S.recs[k].path)}
  else if(coarse)return open_(r,i);
  else{const now=Date.now();if(S.lastClick&&S.lastClick[0]===i&&now-S.lastClick[1]<450){S.lastClick=null;return open_(r,i)}
    S.lastClick=[i,now];S.sel.clear();S.sel.add(r.path);S.anchor=i}
  S.cur=i;paintSel()});
$('#view').addEventListener('contextmenu',e=>{const it=e.target.closest('.item');if(it){e.preventDefault();menu(+it.dataset.i,e.clientX,e.clientY)}});
$('#view').addEventListener('input',e=>{const t=e.target;if(t.dataset.req!==undefined)S.reqs[+t.dataset.req].c[t.dataset.f]=t.value;if(t.dataset.omit!==undefined)S.reqs[+t.dataset.omit].omit=t.checked});
$('#view').addEventListener('focusin',e=>{if(e.target.classList.contains('fi'))S.lastField=e.target});
$('#view').addEventListener('change',async e=>{const r=S.recs[S.cur];if(!r||S.layout!=='form'||S.mode!=='browse')return;
  if(e.target.id==='f_name'&&e.target.value&&e.target.value!==r.name){const x=await api('/api/rename',{path:r.path,name:e.target.value});load(x.path)}
  if(e.target.id==='relsel'){S.rel=e.target.value;return loadPortal(r)}
  if(e.target.dataset.jp!==undefined){S.custom[+e.target.dataset.jp][+e.target.dataset.jk]=e.target.value;return loadPortal(r)}
  if(e.target.id==='f_mode'||e.target.dataset.attr){const key=e.target.dataset.attr||'mode',value=key==='mode'?e.target.value:e.target.checked;
    try{await api('/api/attr',{path:r.path,key,value})}catch(x){}return load(r.path)}
  if(e.target.id==='f_tags'||e.target.id==='f_memo'){await api('/api/fields',{path:r.path,tags:$('#f_tags').value,memo:$('#f_memo').value});r.tags=$('#f_tags').value;r.memo=$('#f_memo').value;toast('保存しました',1200)}});
$('#view').addEventListener('keydown',e=>{if(S.mode==='find'&&e.key==='Enter'&&e.target.classList.contains('fi'))performFind()});
$('#menu').addEventListener('click',e=>{const c=e.target.dataset.cmd;if(c){const i=+$('#menu').dataset.i;$('#menu').style.display='none';command(c,i)}});
document.addEventListener('click',e=>{if(!e.target.closest('#menu')&&!e.target.closest('[data-more]'))$('#menu').style.display='none'});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')$('#modal').style.display='none'});
$('#side').addEventListener('click',e=>{const b=e.target.closest('[data-scope]');if(b)go(b.dataset.scope)});
$('#crumbs').addEventListener('click',e=>{if(e.target.dataset.scope!==undefined)go(e.target.dataset.scope)});
$('#burger').onclick=()=>$('#side').classList.toggle('open');
$('#back').onclick=()=>{if(S.mode==='find'){S.mode='browse';return render()}if(S.layout==='form'){S.layout='icons';return render()}const f=folderOf();if(S.hist.length)go(S.hist.pop(),false);else if(f)go('folder:'+f.split('/').slice(0,-1).join('/'),false)};
$('#mode').onclick=e=>{const m=e.target.dataset.m;if(!m)return;if(m==='find'){S.reqs=S.find.length?S.find.map(q=>({omit:q.omit,c:Object.fromEntries(q.criteria)})):[{omit:false,c:{}}]}S.mode=m;render()};
$('#layout').onclick=e=>{const l=e.target.dataset.l;if(!l)return;S.layout=l;S.mode='browse';if(l==='form'&&S.sel.size){const i=S.recs.findIndex(r=>S.sel.has(r.path));if(i>=0)S.cur=i}render()};
$('#q').oninput=()=>{clearTimeout(S.qt);S.qt=setTimeout(()=>{S.quick=$('#q').value;S.cur=0;S.mode='browse';load()},250)};
$('#prev').onclick=()=>{if(S.cur>0){S.cur--;stepped()}};$('#next').onclick=()=>{if(S.cur<S.recs.length-1){S.cur++;stepped()}};
$('#pos').onchange=()=>{const n=parseInt($('#pos').value)||1;S.cur=Math.max(0,Math.min(S.recs.length-1,n-1));stepped()};
function stepped(){const r=S.recs[S.cur];if(r&&S.layout!=='form'){S.sel=new Set([r.path]);S.anchor=S.cur}render();const el=document.querySelector(`.item[data-i="${S.cur}"]`);if(el)el.scrollIntoView({block:'nearest'})}
$('#showall').onclick=()=>{S.find=[];S.quick='';$('#q').value='';load()};
$('#sort').onchange=()=>{const v=$('#sort').value;S.sort=v?[[v.split(':')[0],v.endsWith(':1')]]:[];load()};
$('#selmode').onclick=()=>{S.selMode=!S.selMode;if(S.selMode&&S.layout==='form')S.layout='icons';render()};
$('#paste').onclick=()=>paste(folderOf());$('#ospaste').onclick=()=>osPaste(folderOf());
$('#newfolder').onclick=async()=>{const n=await ask('新規フォルダ','名称未設定フォルダ','作成');if(n){const x=await api('/api/mkdir',{path:folderOf(),name:n});load(x.path)}};
$('#add').onclick=()=>$('#file').click();$('#file').onchange=()=>{upload([...$('#file').files]);$('#file').value=''};
$('#csv').onclick=exportSheet;
$('#emptytrash').onclick=async()=>{if(confirm('「最近削除した項目」を完全に消去します。元に戻せません。'))
  {const x=await api('/api/empty-trash',{});toast(`${x.count} 項目を消去しました`);load()}};
const V=$('#view');
V.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();V.classList.add('drop')}});
V.addEventListener('dragleave',()=>V.classList.remove('drop'));
V.addEventListener('drop',e=>{e.preventDefault();V.classList.remove('drop');if(e.dataTransfer.files.length)upload([...e.dataTransfer.files])});
document.addEventListener('paste',e=>{if(e.target.matches('input,textarea,select'))return;const fl=e.clipboardData&&e.clipboardData.files;
  if(fl&&fl.length&&folderOf()!==null&&S.mode==='browse'){e.preventDefault();upload([...fl])}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){$('#menu').style.display='none';$('#modal').style.display='none';if(S.mode==='find'){S.mode='browse';render()}return}
  if(e.target.matches('input,textarea,select'))return;
  const mod=e.metaKey||e.ctrlKey,sel=selected(),k=e.key.toLowerCase();
  if(mod&&k==='x'&&sel.length){e.preventDefault();setClip('cut',sel)}
  else if(mod&&k==='c'&&sel.length){e.preventDefault();setClip('copy',sel)}
  else if(mod&&k==='v'&&folderOf()!==null&&S.meta&&S.meta.osclip){e.preventDefault();osPaste(folderOf(),!!S.clip).then(ok=>{if(!ok&&S.clip)paste(folderOf())})}
  else if(mod&&k==='v'&&S.clip&&folderOf()!==null){e.preventDefault();paste(folderOf())}
  else if(mod&&k==='a'&&S.layout!=='form'){e.preventDefault();S.recs.forEach(r=>S.sel.add(r.path));render()}
  else if(mod&&k==='f'){e.preventDefault();$('#mode [data-m=find]').click()}
  else if((e.key==='Delete'||(mod&&e.key==='Backspace'))&&sel.length&&S.scope!=='trash')trash(sel);
  else if(e.key==='F2'&&sel.length===1)rename(sel[0]);
  else if(e.key==='Enter'&&sel.length===1)open_(sel[0],S.recs.indexOf(sel[0]));
  else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();$('#next').click()}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();$('#prev').click()}});
(async()=>{S.meta=await api('/api/meta');load()})();
</script></body></html>
"""
