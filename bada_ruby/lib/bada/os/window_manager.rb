# frozen_string_literal: true

module Bada
  module OS
    # w9wm — the Bada 9W window manager.
    #
    # A client-side windowing environment (shipped as static CSS/JS so it runs
    # fully offline inside the Android APK's WebView, as well as in the live
    # browser console). It takes the server-rendered control-panel cards and
    # turns them into a desktop of draggable / resizable windows driven by
    # Windows-11-style operation techniques — a centred taskbar and Start menu,
    # per-window min / max / close chrome, drag-to-edge snapping with a live
    # preview, a snap-layouts fly-out, Snap Assist, Meta/Alt-arrow keyboard
    # snapping, minimise-to-taskbar, focus & z-order, and virtual desktops with
    # a 9wm-heritage right-click root menu.
    #
    #   <head> … #{WindowManager.css} </head>
    #   <body> … #{WindowManager.js}  </body>
    module WindowManager
      module_function

      NAME     = "w9wm"
      DESKTOPS = 4

      def css = "<style id=\"w9wm-css\">#{CSS}</style>"
      def js  = "<script id=\"w9wm-js\">#{JS}</script>"

      CSS = <<~'CSS'
        :root{
          --w9-accent:#4a80d0; --w9-accent2:#40b8c0; --w9-gold:#c8a44a;
          --w9-bar:rgba(16,24,44,.72); --w9-win:rgba(15,22,39,.92);
          --w9-line:rgba(120,150,210,.28); --w9-ink:#dce6ff; --w9-dim:#8ea0c8;
          --w9-task:46px; --w9-radius:9px;
        }
        body.w9wm-on{margin:0;overflow:hidden;height:100vh}
        /* the original document flow is lifted into windows; hide leftovers */
        body.w9wm-on>header,body.w9wm-on>footer,body.w9wm-on>.grid,
        body.w9wm-on>.notice,body.w9wm-on>.output{display:none!important}

        #w9wm{position:fixed;inset:0;z-index:1;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;color:var(--w9-ink)}
        #w9wm-wall{position:absolute;inset:0;overflow:hidden;
          background:
            radial-gradient(1200px 700px at 78% -10%,rgba(74,128,208,.22),transparent 60%),
            radial-gradient(900px 600px at 8% 108%,rgba(64,184,192,.18),transparent 60%),
            linear-gradient(135deg,#060a16 0%,#0a1226 55%,#0c1430 100%)}
        #w9wm-wall::before{content:"";position:absolute;inset:0;opacity:.5;
          background-image:linear-gradient(rgba(120,150,210,.05) 1px,transparent 1px),
            linear-gradient(90deg,rgba(120,150,210,.05) 1px,transparent 1px);
          background-size:38px 38px}
        #w9wm-wall .w9-mark{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);
          text-align:center;color:rgba(190,210,255,.14);user-select:none;pointer-events:none}
        #w9wm-wall .w9-mark b{display:block;font-size:92px;letter-spacing:4px;font-weight:700}
        #w9wm-wall .w9-mark span{font-size:14px;letter-spacing:7px;text-transform:uppercase}

        #w9wm-windows{position:absolute;left:0;right:0;top:0;bottom:var(--w9-task)}
        .w9win{position:absolute;min-width:220px;min-height:120px;display:flex;flex-direction:column;
          background:var(--w9-win);border:1px solid var(--w9-line);border-radius:var(--w9-radius);
          box-shadow:0 18px 50px rgba(0,0,0,.5),0 2px 0 rgba(255,255,255,.03) inset;
          backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);
          overflow:hidden;transition:box-shadow .12s}
        .w9win.w9-active{border-color:rgba(120,160,230,.55);box-shadow:0 24px 64px rgba(0,0,0,.6),0 0 0 1px rgba(90,140,230,.25)}
        .w9win.w9-snapping{transition:left .12s,top .12s,width .12s,height .12s}
        .w9bar{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 11px;cursor:default;
          background:linear-gradient(180deg,rgba(28,40,70,.6),rgba(18,27,50,.35));
          border-bottom:1px solid var(--w9-line);user-select:none;touch-action:none}
        .w9bar .w9ico{font-size:14px}
        .w9bar .w9title{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .w9bar .w9sub{color:var(--w9-dim);font-size:11px;white-space:nowrap;overflow:hidden;
          text-overflow:ellipsis;flex:1;min-width:0}
        .w9btns{margin-left:auto;display:flex;gap:2px}
        .w9btns button{all:unset;width:30px;height:24px;display:grid;place-items:center;border-radius:6px;
          color:var(--w9-ink);cursor:pointer;font-size:12px;line-height:1}
        .w9btns button:hover{background:rgba(120,150,210,.18)}
        .w9btns .w9close:hover{background:#c0392b;color:#fff}
        .w9max-wrap{position:relative}
        .w9body{flex:1;overflow:auto;padding:12px 14px}
        .w9body>.card,.w9body>.output,.w9body>header{background:none!important;border:none!important;
          border-radius:0!important;padding:0!important;margin:0!important}
        .w9body>.card>h2,.w9body>.output>h2{display:none}
        .w9body header h1{font-size:17px}
        .w9rz{position:absolute;z-index:3}
        .w9rz.n{top:-3px;left:8px;right:8px;height:7px;cursor:ns-resize}
        .w9rz.s{bottom:-3px;left:8px;right:8px;height:7px;cursor:ns-resize}
        .w9rz.e{right:-3px;top:8px;bottom:8px;width:7px;cursor:ew-resize}
        .w9rz.w{left:-3px;top:8px;bottom:8px;width:7px;cursor:ew-resize}
        .w9rz.ne{top:-3px;right:-3px;width:12px;height:12px;cursor:nesw-resize}
        .w9rz.nw{top:-3px;left:-3px;width:12px;height:12px;cursor:nwse-resize}
        .w9rz.se{bottom:-3px;right:-3px;width:12px;height:12px;cursor:nwse-resize}
        .w9rz.sw{bottom:-3px;left:-3px;width:12px;height:12px;cursor:nesw-resize}

        /* snap preview + snap-assist */
        #w9wm-snaphint{position:absolute;display:none;z-index:9999;pointer-events:none;border-radius:10px;
          background:rgba(74,128,208,.22);border:2px solid rgba(120,170,240,.75);
          box-shadow:0 0 0 2000px rgba(0,0,0,0.001)}
        #w9wm-assist{position:absolute;display:none;z-index:40;flex-direction:column;gap:8px;
          padding:12px;border-radius:12px;background:rgba(12,19,36,.86);border:1px solid var(--w9-line);
          backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);max-width:60%}
        #w9wm-assist .w9a-t{color:var(--w9-dim);font-size:11px;letter-spacing:.5px;text-transform:uppercase}
        #w9wm-assist button{all:unset;cursor:pointer;padding:10px 12px;border-radius:8px;
          border:1px solid var(--w9-line);background:rgba(28,40,70,.5)}
        #w9wm-assist button:hover{background:var(--w9-accent);color:#fff}

        /* snap-layouts fly-out (hover the maximise button) */
        #w9wm-layouts{position:absolute;display:none;z-index:10000;padding:10px;border-radius:12px;
          background:rgba(12,19,36,.95);border:1px solid var(--w9-line);
          box-shadow:0 18px 50px rgba(0,0,0,.6);backdrop-filter:blur(16px)}
        #w9wm-layouts .w9l-row{display:flex;gap:8px;margin-bottom:8px}
        #w9wm-layouts .w9l-row:last-child{margin-bottom:0}
        #w9wm-layouts .w9l{width:62px;height:42px;border:1px solid var(--w9-line);border-radius:6px;
          display:grid;gap:3px;padding:3px;cursor:pointer;background:rgba(10,16,30,.6)}
        #w9wm-layouts .w9l:hover{border-color:var(--w9-accent)}
        #w9wm-layouts .w9l i{background:rgba(120,160,230,.35);border-radius:3px}
        #w9wm-layouts .w9l:hover i{background:var(--w9-accent)}

        /* taskbar */
        #w9wm-taskbar{position:absolute;left:0;right:0;bottom:0;height:var(--w9-task);
          display:flex;align-items:center;justify-content:center;gap:6px;
          background:var(--w9-bar);border-top:1px solid var(--w9-line);
          backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%);z-index:30}
        .w9tb-cluster{display:flex;align-items:center;gap:4px}
        .w9tb{all:unset;height:34px;min-width:34px;padding:0 8px;border-radius:8px;display:flex;
          align-items:center;gap:7px;cursor:pointer;color:var(--w9-ink);position:relative}
        .w9tb:hover{background:rgba(120,150,210,.16)}
        .w9tb.w9-start{font-weight:700}
        .w9tb .w9tb-ico{font-size:16px}
        .w9tb .w9tb-lbl{font-size:12px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .w9tb.w9-run::after{content:"";position:absolute;left:50%;bottom:2px;transform:translateX(-50%);
          width:6px;height:3px;border-radius:2px;background:var(--w9-dim)}
        .w9tb.w9-focus{background:rgba(120,160,230,.22)}
        .w9tb.w9-focus::after{width:16px;background:var(--w9-accent2)}
        #w9wm-tray{position:absolute;right:8px;top:0;height:var(--w9-task);display:flex;align-items:center;gap:6px}
        #w9wm-tray .w9-desks{display:flex;gap:3px;padding:4px 6px;border-radius:8px;cursor:pointer}
        #w9wm-tray .w9-desks:hover{background:rgba(120,150,210,.16)}
        #w9wm-tray .w9-desks i{width:9px;height:9px;border-radius:50%;border:1px solid var(--w9-dim)}
        #w9wm-tray .w9-desks i.on{background:var(--w9-accent2);border-color:var(--w9-accent2)}
        #w9wm-clock{text-align:right;line-height:1.15;cursor:default;padding:4px 8px;border-radius:8px}
        #w9wm-clock:hover{background:rgba(120,150,210,.16)}
        #w9wm-clock b{display:block;font-size:13px}#w9wm-clock span{font-size:11px;color:var(--w9-dim)}

        /* start menu */
        #w9wm-start{position:absolute;left:50%;transform:translateX(-50%) translateY(14px);
          bottom:calc(var(--w9-task) + 10px);width:min(560px,92vw);max-height:70vh;overflow:auto;
          display:none;opacity:0;transition:opacity .14s,transform .14s;z-index:50;padding:18px;
          border-radius:16px;background:rgba(12,19,36,.93);border:1px solid var(--w9-line);
          box-shadow:0 30px 80px rgba(0,0,0,.6);backdrop-filter:blur(26px) saturate(160%);
          -webkit-backdrop-filter:blur(26px) saturate(160%)}
        #w9wm-start.w9-open{display:block;opacity:1;transform:translateX(-50%) translateY(0)}
        #w9wm-start .w9s-search{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--w9-line);
          background:rgba(6,10,20,.8);color:var(--w9-ink);font:inherit;margin-bottom:14px}
        #w9wm-start .w9s-h{color:var(--w9-dim);font-size:11px;letter-spacing:.6px;text-transform:uppercase;margin:4px 2px 10px}
        #w9wm-start .w9s-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
        #w9wm-start .w9s-app{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:7px;
          padding:12px 6px;border-radius:12px;text-align:center;border:1px solid transparent}
        #w9wm-start .w9s-app:hover{background:rgba(120,150,210,.16);border-color:var(--w9-line)}
        #w9wm-start .w9s-app .i{font-size:26px}
        #w9wm-start .w9s-app .t{font-size:11px;line-height:1.25;max-width:84px}
        #w9wm-start .w9s-foot{display:flex;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid var(--w9-line);flex-wrap:wrap}
        #w9wm-start .w9s-foot button{all:unset;cursor:pointer;padding:8px 12px;border-radius:9px;
          border:1px solid var(--w9-line);background:rgba(28,40,70,.5);font-size:12px}
        #w9wm-start .w9s-foot button:hover{background:var(--w9-accent);color:#fff}

        /* root (9wm) context menu + about dialog */
        #w9wm-rootmenu{position:absolute;display:none;z-index:60;min-width:188px;padding:6px;border-radius:12px;
          background:rgba(12,19,36,.96);border:1px solid var(--w9-line);box-shadow:0 20px 56px rgba(0,0,0,.6);
          backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
        #w9wm-rootmenu button{all:unset;display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;
          padding:8px 12px;border-radius:8px;cursor:pointer;font-size:13px}
        #w9wm-rootmenu button:hover{background:var(--w9-accent);color:#fff}
        #w9wm-rootmenu .w9m-sep{height:1px;margin:5px 8px;background:var(--w9-line)}
        #w9wm-rootmenu .w9m-sub{color:var(--w9-dim);font-size:11px;padding:4px 12px 2px}
        .w9-dialog{position:absolute;inset:0;z-index:70;display:none;place-items:center;background:rgba(2,5,12,.5)}
        .w9-dialog.w9-open{display:grid}
        .w9-dialog .w9-card{width:min(440px,92vw);padding:22px;border-radius:16px;background:rgba(12,19,36,.97);
          border:1px solid var(--w9-line);box-shadow:0 30px 80px rgba(0,0,0,.6);text-align:center}
        .w9-dialog .w9-card b{font-size:20px}.w9-dialog .w9-card p{color:var(--w9-dim);margin:10px 0 16px}
        .w9-dialog .w9-card button{all:unset;cursor:pointer;padding:9px 18px;border-radius:9px;background:var(--w9-accent);color:#fff}

        /* toast */
        #w9wm-toasts{position:absolute;right:14px;bottom:calc(var(--w9-task) + 14px);z-index:65;
          display:flex;flex-direction:column;gap:8px;align-items:flex-end}
        .w9toast{padding:11px 15px;border-radius:11px;background:rgba(18,28,52,.95);border:1px solid var(--w9-line);
          box-shadow:0 14px 40px rgba(0,0,0,.5);max-width:360px;animation:w9in .18s ease-out}
        @keyframes w9in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

        /* tablet / phone mode */
        body.w9-tablet #w9wm-windows{bottom:var(--w9-task)}
        body.w9-tablet .w9rz{display:none}
        body.w9-tablet .w9bar{cursor:default}
      CSS

      JS = <<~'JS'
        (function(){
          'use strict';
          if (window.__w9wm_booted) return; window.__w9wm_booted = true;

          var TASK_H = 46, MARGIN = 8, MINW = 220, MINH = 120, SNAP = 18;
          var LS = 'w9wm:v2', N = 4;
          var store = load();
          var wins = {};                 // id -> win record
          var order = [];                // id creation order
          var zTop = store.zTop || 20;
          var activeDesktop = clampDesk(store.activeDesktop || 0);
          var activeId = null;
          var tablet = window.innerWidth < 760;
          var drag = null, rez = null, layoutTimer = null, saveTimer = null;

          var dom = {};

          start();

          function start(){
            document.body.classList.add('w9wm-on');
            if (tablet) document.body.classList.add('w9-tablet');
            buildChrome();
            adopt();
            buildTaskbar();
            applyDesktopVisibility();
            bindGlobal();
            tickClock(); setInterval(tickClock, 15000);
            flashNotice();
            autoOpenOutput();
            refocus();
          }

          // ---- persistence -------------------------------------------------
          function load(){ try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch(e){ return {}; } }
          function save(){
            if (saveTimer) clearTimeout(saveTimer);
            saveTimer = setTimeout(function(){
              var w = {};
              for (var id in wins){ var k = wins[id];
                w[id] = {g:k.geo, st:k.st, pg:k.prevGeo, snap:k.snap, d:k.desktop}; }
              try { localStorage.setItem(LS, JSON.stringify(
                {win:w, zTop:zTop, activeDesktop:activeDesktop, active:activeId})); } catch(e){}
            }, 120);
          }
          function clampDesk(d){ d = d|0; return d<0?0:(d>=N?N-1:d); }

          // ---- chrome ------------------------------------------------------
          function el(tag, cls, html){ var e=document.createElement(tag); if(cls)e.className=cls;
            if(html!=null)e.innerHTML=html; return e; }

          function buildChrome(){
            var root = el('div'); root.id='w9wm';
            var wall = el('div'); wall.id='w9wm-wall';
            wall.appendChild(el('div','w9-mark','<b>9W</b><span>w9wm desktop</span>'));
            dom.winLayer = el('div'); dom.winLayer.id='w9wm-windows';
            dom.hint = el('div'); dom.hint.id='w9wm-snaphint';
            dom.assist = el('div'); dom.assist.id='w9wm-assist';
            dom.layouts = el('div'); dom.layouts.id='w9wm-layouts';
            dom.taskbar = el('div'); dom.taskbar.id='w9wm-taskbar';
            dom.start = el('div'); dom.start.id='w9wm-start';
            dom.rootmenu = el('div'); dom.rootmenu.id='w9wm-rootmenu';
            dom.toasts = el('div'); dom.toasts.id='w9wm-toasts';
            dom.dialog = el('div','w9-dialog');
            dom.dialog.appendChild(el('div','w9-card',
              '<b>w9wm</b><p>Bada 9W window manager — a 9wm-lineage virtual-screen WM '+
              'with Windows\u00a011 operation techniques.<br>Right-click the desktop for the root menu.</p>'+
              '<button class="w9-ok">OK</button>'));
            root.appendChild(wall); root.appendChild(dom.winLayer); root.appendChild(dom.hint);
            root.appendChild(dom.assist); root.appendChild(dom.layouts); root.appendChild(dom.taskbar);
            root.appendChild(dom.start); root.appendChild(dom.rootmenu); root.appendChild(dom.toasts);
            root.appendChild(dom.dialog);
            document.body.appendChild(root);
            dom.dialog.querySelector('.w9-ok').onclick = function(){ dom.dialog.classList.remove('w9-open'); };
          }

          // ---- adopt server-rendered content into windows ------------------
          function adopt(){
            var panels = [];
            var header = document.querySelector('body>header');
            if (header) panels.push({src:header, icon:'\uD83D\uDEF0', title:'Bada 9W — System', sub:'', solo:true});
            document.querySelectorAll('body>.grid>.card, body>.card').forEach(function(card){
              panels.push(describe(card));
            });
            var output = document.querySelector('body>.output');
            if (output) panels.push({src:output, icon:'\uD83D\uDCC3', title:titleOf(output)||'Output', sub:'', isOutput:true});

            var i = 0;
            panels.forEach(function(p){ makeWindow(p, i++); });
          }

          function titleOf(node){ var h=node.querySelector('h2'); if(!h) return ''; var c=h.cloneNode(true);
            var s=c.querySelector('small'); if(s)s.remove(); return c.textContent.trim(); }

          function describe(card){
            var h = card.querySelector('h2');
            var sub = '', icon = '\u25A3', title = 'Window';
            if (h){ var sm=h.querySelector('small'); if(sm) sub=sm.textContent.trim();
              var c=h.cloneNode(true); var s2=c.querySelector('small'); if(s2)s2.remove();
              title=c.textContent.trim(); }
            var cp = Array.from(title)[0] || '';
            if (cp && /[^\w\s.\-/+:]/u.test(cp)){ icon=cp; title=title.slice(cp.length).trim(); }
            return {src:card, icon:icon, title:title||'Window', sub:sub};
          }

          function slug(t){ return 'w9-'+t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }

          function makeWindow(p, idx){
            var id = slug(p.title); if (wins[id]) id = id+'-'+idx;
            var win = el('div','w9win'); win.dataset.id = id;
            var bar = el('div','w9bar');
            bar.appendChild(el('span','w9ico', p.icon));
            var t = el('span','w9title'); t.textContent = p.title; bar.appendChild(t);
            if (p.sub){ var sb=el('span','w9sub'); sb.textContent='· '+p.sub; bar.appendChild(sb); }
            var btns = el('div','w9btns');
            var bMin = el('button','w9min','\u2013'); bMin.title='Minimise';
            var maxWrap = el('span','w9max-wrap');
            var bMax = el('button','w9max','\u25A1'); bMax.title='Maximise · hover for snap layouts';
            maxWrap.appendChild(bMax);
            var bClose = el('button','w9close','\u2715'); bClose.title='Close';
            btns.appendChild(bMin); btns.appendChild(maxWrap); btns.appendChild(bClose);
            bar.appendChild(btns);
            var body = el('div','w9body'); body.appendChild(p.src);
            win.appendChild(bar); win.appendChild(body);
            ['n','s','e','w','ne','nw','se','sw'].forEach(function(d){
              var h=el('i','w9rz '+d); h.dataset.dir=d; win.appendChild(h); });
            dom.winLayer.appendChild(win);

            var rec = { id:id, el:win, body:body, bar:bar, title:p.title, icon:p.icon,
              st:'normal', snap:null, prevGeo:null, desktop:activeDesktop, taskBtn:null, isOutput:!!p.isOutput };
            wins[id] = rec; order.push(id);

            // restore or place
            var saved = store.win && store.win[id];
            if (saved){ rec.desktop=clampDesk(saved.d); rec.prevGeo=saved.pg||null; rec.snap=saved.snap||null;
              rec.geo = saved.g || defaultGeo(idx);
              setGeo(rec, rec.geo);
              if (saved.st==='max') maximize(rec,true);
              else if (saved.st==='snap' && rec.snap) applySnap(rec, rec.snap, true);
              else if (saved.st==='min') minimize(rec,true);
              else rec.st='normal';
            } else {
              rec.geo = defaultGeo(idx); setGeo(rec, rec.geo);
              if (tablet) maximize(rec,true);
              if (p.solo && !tablet){ rec.geo = {x:MARGIN,y:MARGIN,w:360,h:168}; setGeo(rec,rec.geo); }
            }

            // wiring
            bar.addEventListener('pointerdown', function(ev){ onBarDown(ev, rec); });
            bar.addEventListener('dblclick', function(ev){ if(ev.target.closest('.w9btns'))return; toggleMax(rec); });
            win.addEventListener('pointerdown', function(){ focus(rec); }, true);
            bMin.onclick = function(ev){ ev.stopPropagation(); minimize(rec); };
            bMax.onclick = function(ev){ ev.stopPropagation(); toggleMax(rec); };
            bClose.onclick = function(ev){ ev.stopPropagation(); closeWin(rec); };
            maxWrap.addEventListener('pointerenter', function(){ if(tablet)return;
              layoutTimer=setTimeout(function(){ showLayouts(rec, bMax); }, 320); });
            maxWrap.addEventListener('pointerleave', function(){ clearTimeout(layoutTimer);
              hideLayoutsSoon(); });
            win.querySelectorAll('.w9rz').forEach(function(h){
              h.addEventListener('pointerdown', function(ev){ onRzDown(ev, rec, h.dataset.dir); }); });

            focus(rec);
          }

          function defaultGeo(i){
            var W = workW(), H = workH();
            if (tablet) return {x:0,y:0,w:W,h:H};
            var ox=(i%4)*34+MARGIN, oy=(i%4)*34+MARGIN;
            var w=Math.min(520, Math.max(360, W*0.42)), h=Math.min(430, Math.max(260, H*0.5));
            if (ox+w>W-MARGIN) ox=Math.max(MARGIN,(W-w)/2);
            if (oy+h>H-MARGIN) oy=Math.max(MARGIN,(H-h)/2);
            return {x:ox,y:oy,w:w,h:h};
          }

          function workW(){ return dom.winLayer.clientWidth; }
          function workH(){ return dom.winLayer.clientHeight; }

          function setGeo(rec, g){
            rec.geo = g;
            rec.el.style.left=g.x+'px'; rec.el.style.top=g.y+'px';
            rec.el.style.width=g.w+'px'; rec.el.style.height=g.h+'px';
          }

          // ---- focus / z-order --------------------------------------------
          function focus(rec){
            if (rec.st==='min') return;
            activeId = rec.id; rec.el.style.zIndex = (++zTop);
            for (var id in wins){ wins[id].el.classList.toggle('w9-active', id===rec.id);
              if (wins[id].taskBtn) wins[id].taskBtn.classList.toggle('w9-focus', id===rec.id && wins[id].st!=='min'); }
            save();
          }
          function refocus(){ var id=store.active; if(id&&wins[id]&&wins[id].desktop===activeDesktop&&wins[id].st!=='min') focus(wins[id]); }

          // ---- move --------------------------------------------------------
          function onBarDown(ev, rec){
            if (ev.button!==0 || ev.target.closest('.w9btns') || tablet) return;
            focus(rec);
            if (rec.st==='max' || rec.st==='snap'){
              // detach to floating under cursor (Win11 behaviour)
              var g = rec.prevGeo || defaultGeo(0);
              var relX = Math.min(Math.max(ev.clientX - rec.el.getBoundingClientRect().left, 20), g.w-40);
              rec.st='normal'; rec.snap=null; rec.el.classList.remove('w9-snapping');
              setGeo(rec, {x:ev.clientX-relX, y:ev.clientY-10, w:g.w, h:g.h});
            }
            var r = rec.el.getBoundingClientRect(); var lr = dom.winLayer.getBoundingClientRect();
            drag = { rec:rec, dx:ev.clientX-r.left, dy:ev.clientY-r.top, lr:lr, zone:null };
            try { rec.bar.setPointerCapture(ev.pointerId); } catch(e){}
            ev.preventDefault();
          }
          function onMove(ev){
            if (drag){
              var g=drag.rec.geo, lr=drag.lr;
              var x=ev.clientX-lr.left-drag.dx, y=ev.clientY-lr.top-drag.dy;
              x=Math.max(-g.w+60, Math.min(x, workW()-60)); y=Math.max(0, Math.min(y, workH()-30));
              setGeo(drag.rec, {x:x,y:y,w:g.w,h:g.h});
              drag.zone = zoneFor(ev.clientX-lr.left, ev.clientY-lr.top);
              showHint(drag.zone);
            } else if (rez){
              doResize(ev);
            }
          }
          function onUp(ev){
            if (drag){
              hideHint();
              if (drag.zone){ drag.rec.prevGeo = clone(drag.rec.geo); applySnap(drag.rec, drag.zone); }
              else { drag.rec.st='normal'; }
              save(); drag=null;
            }
            if (rez){ rez.rec.st='normal'; rez.rec.snap=null; save(); rez=null; }
          }

          function zoneFor(px,py){
            var W=workW(),H=workH();
            if (py<=SNAP) return 'MAX';
            if (px<=SNAP) return py<H*0.33?'TL':(py>H*0.66?'BL':'L');
            if (px>=W-SNAP) return py<H*0.33?'TR':(py>H*0.66?'BR':'R');
            if (py>=H-SNAP) return 'B';
            return null;
          }

          function rectFor(code){
            var W=workW(),H=workH(),hw=Math.round(W/2),hh=Math.round(H/2);
            switch(code){
              case 'MAX': return {x:0,y:0,w:W,h:H};
              case 'L':   return {x:0,y:0,w:hw,h:H};
              case 'R':   return {x:hw,y:0,w:W-hw,h:H};
              case 'T':   return {x:0,y:0,w:W,h:hh};
              case 'B':   return {x:0,y:hh,w:W,h:H-hh};
              case 'TL':  return {x:0,y:0,w:hw,h:hh};
              case 'TR':  return {x:hw,y:0,w:W-hw,h:hh};
              case 'BL':  return {x:0,y:hh,w:hw,h:H-hh};
              case 'BR':  return {x:hw,y:hh,w:W-hw,h:H-hh};
            }
            return {x:0,y:0,w:W,h:H};
          }

          function showHint(code){
            if (!code){ hideHint(); return; }
            var r=rectFor(code), lr=dom.winLayer;
            dom.hint.style.display='block';
            dom.hint.style.left=(lr.offsetLeft+r.x+3)+'px';
            dom.hint.style.top=(lr.offsetTop+r.y+3)+'px';
            dom.hint.style.width=(r.w-6)+'px'; dom.hint.style.height=(r.h-6)+'px';
          }
          function hideHint(){ dom.hint.style.display='none'; }

          // ---- snap / max / min -------------------------------------------
          function applySnap(rec, code, silent){
            if (!rec.prevGeo && rec.st==='normal') rec.prevGeo = clone(rec.geo);
            rec.el.classList.add('w9-snapping');
            if (code==='MAX'){ maximize(rec, silent); return; }
            rec.st='snap'; rec.snap=code; setGeo(rec, rectFor(code));
            setTimeout(function(){ rec.el.classList.remove('w9-snapping'); }, 160);
            if (!silent) save();
            if (!silent && (code==='L'||code==='R')) snapAssist(rec, code==='L'?'R':'L');
          }
          function maximize(rec, silent){
            if (!rec.prevGeo) rec.prevGeo = clone(rec.geo);
            rec.st='max'; rec.snap=null; rec.el.classList.add('w9-snapping');
            setGeo(rec, rectFor('MAX'));
            setTimeout(function(){ rec.el.classList.remove('w9-snapping'); }, 160);
            if (!silent) save();
          }
          function restore(rec){
            rec.el.classList.add('w9-snapping');
            rec.st='normal'; rec.snap=null; setGeo(rec, rec.prevGeo || defaultGeo(0));
            setTimeout(function(){ rec.el.classList.remove('w9-snapping'); }, 160); save();
          }
          function toggleMax(rec){ if(tablet)return; if(rec.st==='max') restore(rec); else maximize(rec); hideLayouts(); }
          function minimize(rec, silent){
            rec.st='min'; rec.el.style.display='none';
            if (rec.taskBtn) rec.taskBtn.classList.remove('w9-focus');
            if (!silent){ save(); var n=topVisible(); if(n) focus(n); }
          }
          function unmin(rec){ rec.el.style.display='flex';
            rec.st = rec.snap?'snap':(sameRect(rec.geo,rectFor('MAX'))?'max':'normal'); focus(rec); save(); }
          function topVisible(){ var best=null,bz=-1; for(var id in wins){ var k=wins[id];
            if(k.st!=='min'&&k.desktop===activeDesktop){ var z=+k.el.style.zIndex||0; if(z>bz){bz=z;best=k;} } } return best; }

          function closeWin(rec){
            rec.el.remove(); if(rec.taskBtn) rec.taskBtn.remove();
            delete wins[rec.id]; store.closed = store.closed || {};
            save(); var n=topVisible(); if(n) focus(n);
          }

          // ---- resize ------------------------------------------------------
          function onRzDown(ev, rec, dir){
            if (tablet) return; ev.stopPropagation(); focus(rec);
            if (rec.st!=='normal'){ rec.st='normal'; rec.snap=null; rec.el.classList.remove('w9-snapping'); }
            var lr=dom.winLayer.getBoundingClientRect();
            rez={rec:rec,dir:dir,lr:lr,sx:ev.clientX,sy:ev.clientY,g:clone(rec.geo)};
            try{ ev.target.setPointerCapture(ev.pointerId); }catch(e){} ev.preventDefault();
          }
          function doResize(ev){
            var d=rez.dir,g=clone(rez.g),dx=ev.clientX-rez.sx,dy=ev.clientY-rez.sy;
            if(d.indexOf('e')>=0) g.w=Math.max(MINW,rez.g.w+dx);
            if(d.indexOf('s')>=0) g.h=Math.max(MINH,rez.g.h+dy);
            if(d.indexOf('w')>=0){ var nw=Math.max(MINW,rez.g.w-dx); g.x=rez.g.x+(rez.g.w-nw); g.w=nw; }
            if(d.indexOf('n')>=0){ var nh=Math.max(MINH,rez.g.h-dy); g.y=Math.max(0,rez.g.y+(rez.g.h-nh)); g.h=nh; }
            setGeo(rez.rec, g);
          }

          // ---- snap-layouts fly-out ---------------------------------------
          function showLayouts(rec, btn){
            var defs=[['L','R'],['TL','TR'],['BL','BR']];
            dom.layouts.innerHTML='';
            var mk=function(code){ var cell=el('div','w9l'); var r=rectFor(code);
              var W=workW(),H=workH();
              cell.style.gridTemplateColumns = (r.w>=W-2?'1fr':(r.x>0?'1fr 1fr':'1fr 1fr'));
              // represent with a single highlighted tile in a 2x2 grid
              cell.style.gridTemplateColumns='1fr 1fr'; cell.style.gridTemplateRows='1fr 1fr';
              for(var q=0;q<4;q++){ var i2=el('i'); i2.style.visibility=inCode(code,q)?'visible':'hidden'; cell.appendChild(i2); }
              cell.title=code; cell.onclick=function(){ rec.prevGeo=rec.prevGeo||clone(rec.geo); applySnap(rec,code); hideLayouts(); };
              return cell; };
            var rows=[['MAX'],['L','R'],['TL','TR','BL','BR']];
            rows.forEach(function(codes){ var row=el('div','w9l-row');
              codes.forEach(function(c){ row.appendChild(mk(c)); }); dom.layouts.appendChild(row); });
            var br=btn.getBoundingClientRect();
            dom.layouts.style.display='block';
            var lw=dom.layouts.offsetWidth;
            dom.layouts.style.left=Math.max(6, br.right-lw)+'px';
            dom.layouts.style.top=(br.bottom+6)+'px';
            dom.layouts.onpointerenter=function(){ clearTimeout(dom._lh); };
            dom.layouts.onpointerleave=hideLayoutsSoon;
          }
          function inCode(code,q){ // q: 0 TL,1 TR,2 BL,3 BR
            var map={MAX:[1,1,1,1],L:[1,0,1,0],R:[0,1,0,1],T:[1,1,0,0],B:[0,0,1,1],
              TL:[1,0,0,0],TR:[0,1,0,0],BL:[0,0,1,0],BR:[0,0,0,1]};
            return (map[code]||[])[q];
          }
          function hideLayouts(){ dom.layouts.style.display='none'; }
          function hideLayoutsSoon(){ dom._lh=setTimeout(hideLayouts,260); }

          // ---- snap assist -------------------------------------------------
          function snapAssist(filled, side){
            var cands=[]; for(var id in wins){ var k=wins[id];
              if(k!==filled && k.st!=='min' && k.desktop===activeDesktop) cands.push(k); }
            if(!cands.length){ dom.assist.style.display='none'; return; }
            dom.assist.innerHTML=''; dom.assist.appendChild(el('div','w9a-t','Snap another window'));
            cands.slice(0,6).forEach(function(k){ var b=el('button',null, k.icon+'  '+k.title);
              b.onclick=function(){ k.prevGeo=k.prevGeo||clone(k.geo); applySnap(k, side);
                dom.assist.style.display='none'; }; dom.assist.appendChild(b); });
            var r=rectFor(side), lr=dom.winLayer;
            dom.assist.style.display='flex';
            dom.assist.style.left=(lr.offsetLeft+r.x+(r.w-dom.assist.offsetWidth)/2)+'px';
            dom.assist.style.top=(lr.offsetTop+Math.max(20,(r.h-dom.assist.offsetHeight)/2))+'px';
            dom._at=setTimeout(function(){ dom.assist.style.display='none'; }, 6000);
          }

          // ---- taskbar -----------------------------------------------------
          function buildTaskbar(){
            var cluster = el('div','w9tb-cluster');
            var startBtn = el('button','w9tb w9-start',
              '<span class="w9tb-ico">\u229E</span><span class="w9tb-lbl">Start</span>');
            startBtn.onclick=function(ev){ ev.stopPropagation(); toggleStart(); };
            cluster.appendChild(startBtn);
            order.forEach(function(id){ var rec=wins[id]; if(!rec) return;
              var b=el('button','w9tb','<span class="w9tb-ico">'+rec.icon+'</span>');
              b.title=rec.title; b.dataset.for=id;
              b.onclick=function(){ taskClick(rec); };
              rec.taskBtn=b; cluster.appendChild(b); });
            dom.taskbar.appendChild(cluster);

            var tray=el('div'); tray.id='w9wm-tray';
            var desks=el('div','w9-desks'); desks.title='Virtual desktops — click to switch';
            for(var i=0;i<N;i++){ var dot=el('i'); if(i===activeDesktop)dot.className='on'; desks.appendChild(dot); }
            desks.onclick=function(){ switchDesktop((activeDesktop+1)%N); };
            dom.desks=desks; tray.appendChild(desks);
            dom.clock=el('div'); dom.clock.id='w9wm-clock'; tray.appendChild(dom.clock);
            dom.taskbar.appendChild(tray);
            refreshTaskRun();
          }
          function taskClick(rec){
            if(rec.desktop!==activeDesktop){ switchDesktop(rec.desktop); }
            if(rec.st==='min'){ unmin(rec); }
            else if(activeId===rec.id){ minimize(rec); }
            else { focus(rec); }
          }
          function refreshTaskRun(){
            for(var id in wins){ var k=wins[id]; if(!k.taskBtn)continue;
              k.taskBtn.classList.toggle('w9-run', k.desktop===activeDesktop);
              k.taskBtn.style.display = k.desktop===activeDesktop ? '' : 'none';
              k.taskBtn.classList.toggle('w9-focus', id===activeId && k.st!=='min'); }
          }

          // ---- virtual desktops -------------------------------------------
          function switchDesktop(d){
            activeDesktop=clampDesk(d);
            if(dom.desks){ var dots=dom.desks.children; for(var i=0;i<dots.length;i++)
              dots[i].className = i===activeDesktop?'on':''; }
            applyDesktopVisibility(); refreshTaskRun(); save();
            var n=topVisible(); if(n) focus(n); else activeId=null;
          }
          function applyDesktopVisibility(){
            for(var id in wins){ var k=wins[id];
              k.el.style.display = (k.desktop===activeDesktop && k.st!=='min') ? 'flex' : 'none'; }
          }
          function moveToDesktop(rec, d){ rec.desktop=clampDesk(d); applyDesktopVisibility(); refreshTaskRun(); save(); }

          // ---- start menu --------------------------------------------------
          function toggleStart(){ if(dom.start.classList.contains('w9-open')) closeStart(); else openStart(); }
          function openStart(){
            closeMenus();
            dom.start.innerHTML='';
            var search=el('input','w9s-search'); search.placeholder='Search windows & actions…';
            dom.start.appendChild(search);
            var h=el('div','w9s-h','Pinned'); dom.start.appendChild(h);
            var grid=el('div','w9s-grid'); dom.start.appendChild(grid);
            var render=function(q){ grid.innerHTML=''; q=(q||'').toLowerCase();
              order.forEach(function(id){ var rec=wins[id]; if(!rec)return;
                if(q && rec.title.toLowerCase().indexOf(q)<0) return;
                var b=el('button','w9s-app','<span class="i">'+rec.icon+'</span><span class="t">'+escapeHtml(rec.title)+'</span>');
                b.onclick=function(){ if(rec.desktop!==activeDesktop) switchDesktop(rec.desktop);
                  if(rec.st==='min') unmin(rec); else focus(rec); closeStart(); };
                grid.appendChild(b); }); };
            render('');
            search.addEventListener('input', function(){ render(search.value); });
            var foot=el('div','w9s-foot');
            [['Tile',tileAll],['Cascade',cascadeAll],['Show desktop',showDesktop],
             ['Next desktop',function(){switchDesktop((activeDesktop+1)%N);}],
             ['About w9wm',function(){ dom.dialog.classList.add('w9-open'); }]].forEach(function(p){
              var b=el('button',null,p[0]); b.onclick=function(){ p[1](); if(p[0]!=='About w9wm')closeStart(); };
              foot.appendChild(b); });
            dom.start.appendChild(foot);
            dom.start.classList.add('w9-open'); setTimeout(function(){ search.focus(); },30);
          }
          function closeStart(){ dom.start.classList.remove('w9-open'); }

          // ---- root (9wm) menu --------------------------------------------
          function openRoot(x,y){
            closeMenus();
            dom.rootmenu.innerHTML='';
            var item=function(label,fn){ var b=el('button',null,label); b.onclick=function(){ closeMenus(); fn(); };
              dom.rootmenu.appendChild(b); };
            item('\u25A4  Tile windows', tileAll);
            item('\u25A5  Cascade windows', cascadeAll);
            item('\u25A1  Show desktop', showDesktop);
            dom.rootmenu.appendChild(el('div','w9m-sep'));
            dom.rootmenu.appendChild(el('div','w9m-sub','Virtual desktops'));
            for(var i=0;i<N;i++){ (function(d){ item((d===activeDesktop?'\u25C9':'\u25CB')+'  Desktop '+(d+1),
              function(){ switchDesktop(d); }); })(i); }
            if(activeId && wins[activeId]){ dom.rootmenu.appendChild(el('div','w9m-sep'));
              dom.rootmenu.appendChild(el('div','w9m-sub','Active: '+wins[activeId].title));
              for(var j=0;j<N;j++){ (function(d){ if(d===wins[activeId].desktop)return;
                item('\u2192  Move to desktop '+(d+1), function(){ moveToDesktop(wins[activeId],d); }); })(j); } }
            dom.rootmenu.appendChild(el('div','w9m-sep'));
            item('\u2139  About w9wm', function(){ dom.dialog.classList.add('w9-open'); });
            dom.rootmenu.style.display='block';
            var mw=dom.rootmenu.offsetWidth, mh=dom.rootmenu.offsetHeight;
            dom.rootmenu.style.left=Math.min(x, window.innerWidth-mw-6)+'px';
            dom.rootmenu.style.top=Math.min(y, window.innerHeight-mh-6)+'px';
          }
          function closeMenus(){ dom.rootmenu.style.display='none'; hideLayouts(); }

          // ---- window arrangement -----------------------------------------
          function visibleWins(){ return order.map(function(id){return wins[id];})
            .filter(function(k){ return k && k.desktop===activeDesktop && k.st!=='min'; }); }
          function tileAll(){ var v=visibleWins(); if(!v.length)return;
            var n=v.length, cols=Math.ceil(Math.sqrt(n)), rows=Math.ceil(n/cols);
            var W=workW(),H=workH(),cw=Math.floor(W/cols),ch=Math.floor(H/rows);
            v.forEach(function(k,i){ var c=i%cols,r=Math.floor(i/cols);
              k.st='normal';k.snap=null;k.prevGeo=null;k.el.classList.add('w9-snapping');
              setGeo(k,{x:c*cw,y:r*ch,w:cw,h:ch});
              setTimeout(function(){k.el.classList.remove('w9-snapping');},160); }); save(); }
          function cascadeAll(){ var v=visibleWins(); var W=workW(),H=workH();
            var w=Math.min(540,W*0.6),h=Math.min(440,H*0.7);
            v.forEach(function(k,i){ k.st='normal';k.snap=null;k.el.classList.add('w9-snapping');
              setGeo(k,{x:MARGIN+i*32,y:MARGIN+i*32,w:w,h:h}); focus(k);
              setTimeout(function(){k.el.classList.remove('w9-snapping');},160); }); save(); }
          function showDesktop(){ var v=visibleWins(); var allMin=v.every(function(k){return false;});
            v.forEach(function(k){ minimize(k,true); }); refreshTaskRun(); activeId=null;
            for(var id in wins) wins[id].el.classList.remove('w9-active'); save(); }

          // ---- keyboard ----------------------------------------------------
          function bindGlobal(){
            document.addEventListener('pointermove', onMove);
            document.addEventListener('pointerup', onUp);
            document.addEventListener('pointercancel', onUp);
            window.addEventListener('resize', onWinResize);
            document.addEventListener('pointerdown', function(ev){
              if(!ev.target.closest('#w9wm-start') && !ev.target.closest('.w9-start')) closeStart();
              if(!ev.target.closest('#w9wm-rootmenu')) dom.rootmenu.style.display='none';
            }, true);
            dom.winLayer.addEventListener('contextmenu', function(ev){
              if(ev.target.closest('.w9win')) return;
              ev.preventDefault(); openRoot(ev.clientX, ev.clientY); });
            document.querySelector('#w9wm-wall').addEventListener('contextmenu', function(ev){
              ev.preventDefault(); openRoot(ev.clientX, ev.clientY); });
            document.addEventListener('keydown', onKey);
          }
          function onKey(ev){
            var mod = ev.metaKey || ev.altKey;
            if(ev.key==='Escape'){ closeStart(); closeMenus(); return; }
            if(!mod) return;
            var rec = activeId && wins[activeId]; if(!rec && ev.key!=='d' && ev.key!=='Tab') return;
            var k=ev.key;
            if(k==='ArrowLeft'){ ev.preventDefault(); rec.prevGeo=rec.prevGeo||clone(rec.geo); applySnap(rec,'L'); }
            else if(k==='ArrowRight'){ ev.preventDefault(); rec.prevGeo=rec.prevGeo||clone(rec.geo); applySnap(rec,'R'); }
            else if(k==='ArrowUp'){ ev.preventDefault(); maximize(rec); }
            else if(k==='ArrowDown'){ ev.preventDefault(); if(rec.st==='max'||rec.st==='snap') restore(rec); else minimize(rec); }
            else if(k==='d'||k==='D'){ ev.preventDefault(); showDesktop(); }
            else if(k==='Tab'){ ev.preventDefault(); cycle(); }
            else if(k>='1'&&k<='4'){ ev.preventDefault(); switchDesktop(+k-1); }
          }
          function cycle(){ var v=visibleWins(); if(v.length<2)return;
            var idx=0; for(var i=0;i<v.length;i++) if(v[i].id===activeId) idx=i;
            focus(v[(idx+1)%v.length]); }

          function onWinResize(){
            var nowTab = window.innerWidth<760;
            // keep snapped/max windows fitted
            for(var id in wins){ var k=wins[id];
              if(k.st==='max') setGeo(k,rectFor('MAX'));
              else if(k.st==='snap'&&k.snap) setGeo(k,rectFor(k.snap)); }
          }

          // ---- misc --------------------------------------------------------
          function tickClock(){ if(!dom.clock)return; var d=new Date();
            var hh=('0'+d.getHours()).slice(-2), mm=('0'+d.getMinutes()).slice(-2);
            var ds=d.toLocaleDateString(undefined,{month:'short',day:'numeric'});
            dom.clock.innerHTML='<b>'+hh+':'+mm+'</b><span>'+ds+'</span>'; }
          function flashNotice(){ var n=document.querySelector('body>.notice'); if(!n)return;
            toast(n.textContent.trim()); }
          function toast(msg){ var t=el('div','w9toast'); t.textContent=msg; dom.toasts.appendChild(t);
            setTimeout(function(){ t.style.opacity='0'; t.style.transition='opacity .4s';
              setTimeout(function(){ t.remove(); },420); }, 4200); }
          function autoOpenOutput(){ for(var id in wins){ if(wins[id].isOutput){ focus(wins[id]); break; } } }

          function clone(o){ return {x:o.x,y:o.y,w:o.w,h:o.h}; }
          function sameRect(a,b){ return a&&b&&Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2&&Math.abs(a.w-b.w)<2&&Math.abs(a.h-b.h)<2; }
          function escapeHtml(s){ return String(s).replace(/[&<>"]/g,function(c){
            return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

          window.w9wm = { tile:tileAll, cascade:cascadeAll, showDesktop:showDesktop,
            desktop:switchDesktop, reset:function(){ try{localStorage.removeItem(LS);}catch(e){} location.reload(); } };
        })();
      JS
    end
  end
end
