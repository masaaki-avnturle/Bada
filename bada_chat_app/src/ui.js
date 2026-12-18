/* ui.js — the app shell: a tiny "browser" around the Bada chat program.
 *
 * The chat program answers requests with whole HTML pages, exactly as it does
 * behind the Ruby server. There is no server here, so the shell plays the web
 * browser's part itself: it turns every link click and form submit into a
 * request, hands it to the Bada handler, and shows the page that comes back.
 * History (the tuple ledger) and saved files live in IndexedDB on the device.
 */
(function () {
  "use strict";
  var chat = null, db = null, current = "/";

  /* ───────────── storage (IndexedDB; memory is the working copy) ───────────── */
  function openDb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open("bada-chat", 1);
      req.onupgradeneeded = function () {
        req.result.createObjectStore("ledger", { keyPath: "seq" });
        req.result.createObjectStore("blobs");
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function readAll(store, withKeys) {
    return new Promise(function (resolve, reject) {
      var s = db.transaction(store).objectStore(store);
      var values = s.getAll(), keys = withKeys ? s.getAllKeys() : null;
      s.transaction.oncomplete = function () { resolve(withKeys ? keys.result.map(function (k, i) { return [k, values.result[i]]; }) : values.result); };
      s.transaction.onerror = function () { reject(s.transaction.error); };
    });
  }
  function save(store, value, key) {
    if (!db) return;
    var tx = db.transaction(store, "readwrite");
    if (key === undefined) tx.objectStore(store).put(value); else tx.objectStore(store).put(value, key);
    tx.onerror = function () { banner("端末への保存に失敗しました: " + tx.error); };
  }

  /* ───────────── rendering ───────────── */
  function banner(text) {
    var el = document.getElementById("shell-banner");
    el.textContent = text;
    el.hidden = !text;
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function show(res, anchor) {
    var html = res.body;
    if (!/^text\/html/.test(res.type)) {
      html = "<body><main style='max-width:920px;margin:0 auto;padding:20px;font:15px/1.6 system-ui,sans-serif'><pre style='white-space:pre-wrap'>" +
             esc(res.body) + "</pre><p><a href='/'>← チャットへ戻る</a></p></main></body>";
    }
    var doc = new DOMParser().parseFromString(html, "text/html");
    // the pages are script-free by construction; make sure of it before they enter the document
    doc.querySelectorAll("script,iframe,object,embed,link,meta,base").forEach(function (n) { n.remove(); });
    doc.querySelectorAll("*").forEach(function (n) {
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        if (/^on/i.test(a.name) || (/^(href|src|action)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name);
      });
    });
    document.title = doc.title || "Bada chat";
    document.getElementById("page-style").textContent = Array.prototype.map.call(doc.querySelectorAll("style"), function (s) { return s.textContent; }).join("\n");
    doc.querySelectorAll("style").forEach(function (n) { n.remove(); });
    var page = document.getElementById("page");
    page.innerHTML = doc.body.innerHTML;
    var target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }

  function download(res) {
    var blob = new Blob([res.blob], { type: res.type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = res.download || "download";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  /* ───────────── navigation ───────────── */
  function split(url) {
    var i = url.indexOf("#");
    return i < 0 ? [url, ""] : [url.slice(0, i), url.slice(i + 1)];
  }
  // GET: goes through the address (location.hash), so Back / Forward work
  function go(url) {
    var next = "#!" + url;
    if (location.hash === next) load(url); else location.hash = next;
  }
  function load(url) {
    var parts = split(url), res;
    try { res = chat.request({ method: "GET", url: parts[0] }); }
    catch (e) { return show({ type: "text/plain", body: "エラー: " + e.message }); }
    if (res.status === 303 && res.location) return go(res.location);
    if (res.blob) return download(res);
    current = parts[0];
    show(res, parts[1]);
  }
  function submit(method, url, form, files) {
    var res;
    try { res = chat.request({ method: method, url: url, form: form, files: files }); }
    catch (e) { return show({ type: "text/plain", body: "エラー: " + e.message }); }
    if (res.status === 303 && res.location) return go(res.location);
    show(res);
  }

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a");
    if (!a || !document.getElementById("page").contains(a)) return;
    var href = a.getAttribute("href") || "";
    ev.preventDefault();
    if (href.charAt(0) === "/") go(href);
  });

  document.addEventListener("submit", function (ev) {
    var formEl = ev.target;
    if (!document.getElementById("page").contains(formEl)) return;
    ev.preventDefault();
    var action = formEl.getAttribute("action") || current;
    var method = (formEl.getAttribute("method") || "get").toUpperCase();
    var form = {}, pending = [];
    new FormData(formEl).forEach(function (value, name) {
      if (typeof value === "string") { form[name] = value; return; }
      if (!value.name && !value.size) return;
      pending.push(value.arrayBuffer().then(function (buf) {
        return { field: name, filename: value.name, type: value.type, data: new Uint8Array(buf) };
      }));
    });
    if (method === "GET") {
      var qs = Object.keys(form).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(form[k]); }).join("&");
      return go(action.split("?")[0] + (qs ? "?" + qs : ""));
    }
    Promise.all(pending).then(function (files) { submit(method, action, form, files); });
  });

  window.addEventListener("hashchange", function () {
    if (location.hash.indexOf("#!") === 0) load(location.hash.slice(2));
  });

  document.getElementById("shell-export").addEventListener("click", function () {
    download({ blob: new TextEncoder().encode(chat.ledgerJsonl()), type: "application/x-ndjson", download: "ledger.jsonl" });
  });

  /* ───────────── boot ───────────── */
  function start(records, blobs) {
    chat = BadaChatHost.create({
      sources: BADA_SOURCES,
      ledger: records,
      blobs: blobs,
      onAppend: function (rec) { save("ledger", rec); },
      onBlob: function (sha, bytes) { save("blobs", bytes, sha); }
    });
    load(location.hash.indexOf("#!") === 0 ? location.hash.slice(2) : "/");
  }

  openDb().then(function (d) {
    db = d;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    return Promise.all([readAll("ledger"), readAll("blobs", true)]);
  }).then(function (data) {
    data[0].sort(function (a, b) { return a.seq - b.seq; });
    start(data[0], new Map(data[1]));
  }).catch(function (e) {
    // no IndexedDB (private mode, blocked storage): run in memory and say so
    db = null;
    try { start([], new Map()); banner("この端末の保存領域が使えないため、履歴はアプリを閉じると消えます。（" + e + "）"); }
    catch (e2) { show({ type: "text/plain", body: "起動できませんでした: " + e2.message }); }
  });
})();
