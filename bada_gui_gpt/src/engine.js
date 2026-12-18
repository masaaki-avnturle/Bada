/* ====================================================================
 * Bada GUI GPT — codename "Bifröst" (ビフレスト / 虹の橋)   engine.js
 * --------------------------------------------------------------------
 * DOM に依存しない純ロジック。index.html に埋め込まれ、Node からも
 * (tools/engine-test.js) そのまま検証できます。
 *
 *   1. zone://      ウルトラネットワークの zone プロトコル
 *                   (bada_gui_ide/examples/zone.bada の JS 移植)
 *   2. Chat         zone:// の上を流れる Bada chat
 *   3. FileMaker    OS 間ファイル形式の相互変換 (Bada filemaker)
 *   4. Mostik       20 種類の BadaGPT 関係システムのハブ (BadaMostik)
 *   5. Metaphor     これまでのアプリの隠喩関係
 *   6. Voice        音声認識の合い言葉照合 (レーベンシュタイン)
 *   7. Telepathy    Ω-Telepathy 思考入力 (ドウェル代理入力のシミュレータ)
 * ==================================================================== */
(function (root) {
"use strict";
var B = { CODENAME: "Bifröst", CODENAME_JA: "ビフレスト (虹の橋)", VERSION: "1.0.0" };

/* ---------- 共通ユーティリティ ---------- */
function makeRng(seed) {            /* mulberry32: 決定論的な擬似乱数 */
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
B.makeRng = makeRng;
B.rng = makeRng(20261206);
function f5(x) { return Number(x).toFixed(5); }
function r4(x) { return Math.round(x * 10000) / 10000; }

/* ====================================================================
 * 1. zone:// プロトコル  (zone.bada の忠実な移植)
 *    L1 naming / L2 P2P リング DHT / L3 Jones 鍵 AEAD + Bell 対 QKD
 *    ※ 教育用の暗号です (LCG 鍵ストリーム)。実運用の機密保護には使えません。
 * ==================================================================== */
var RING = 4096;
function strHash(s) {
  var h = 7;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 999983;
  return h;
}
function zoneId(s) { return strHash(s) % RING; }
function zoneParse(url) {
  if (typeof url !== "string" || url.indexOf("zone://") !== 0) return null;
  var rest = url.slice(7), cut = rest.indexOf("/");
  var host = cut < 0 ? rest : rest.slice(0, cut);
  if (!host) return null;
  return { host: host, path: cut < 0 ? "/" : rest.slice(cut), labels: host.split(".") };
}

/* Kauffman ブラケットの状態和 <D>(A) = Σ A^(a-b) d^(loops-1),  d = -A² - A⁻² */
function kauffman(cross, A) {
  var n = cross.length;
  if (n === 0) return 1;
  var maxlbl = 0, i, k;
  for (i = 0; i < n; i++) for (k = 1; k <= 4; k++) if (cross[i][k] > maxlbl) maxlbl = cross[i][k];
  var U = maxlbl + 1, states = Math.pow(2, n);
  var d = -(A * A) - 1 / (A * A), sum = 0;
  var parent = new Array(U);
  function find(x) { while (parent[x] >= 0) x = parent[x]; return x; }
  function join(a, b) { var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }
  for (var st = 0; st < states; st++) {
    for (i = 0; i < U; i++) parent[i] = -1;
    var a = 0, b = 0;
    for (i = 0; i < n; i++) {
      var c = cross[i];
      if (((st >> i) & 1) === 0) { join(c[1], c[2]); join(c[3], c[4]); a++; }
      else { join(c[2], c[3]); join(c[4], c[1]); b++; }
    }
    var loops = 0;
    for (i = 0; i < U; i++) if (parent[i] < 0) loops++;
    sum += Math.pow(A, a - b) * Math.pow(d, loops - 1);
  }
  return sum;
}
function jonesKey(diagram) {
  var As = [0.8, 1.0, 1.2, 1.5, 2.0], acc = "jones|";
  for (var i = 0; i < As.length; i++) acc += f5(kauffman(diagram, As[i])) + "|";
  return strHash(acc);
}
/* ゾーンの身元となる結び目図 (= 秘密)。url.or.jp / bada.or.jp は zone.bada と同じ。
   それ以外のホストは、ホスト名から交点数とねじれ (A/B の入れ替え) を決める。 */
function zoneDiagram(host) {
  var n, mask = 0, h = strHash("knot:" + host);
  if (host === "url.or.jp") n = 3;
  else if (host === "bada.or.jp") n = 4;
  else { n = 5 + (h % 4); mask = Math.floor(h / 4) % Math.pow(2, n); }
  var out = [];
  for (var i = 0; i < n; i++) {
    var e = [2 * i + 1, 2 * i + 2, i === n - 1 ? 1 : 2 * i + 3, i === n - 1 ? 2 : 2 * i + 4];
    if ((mask >> i) & 1) e = [e[1], e[2], e[3], e[0]];
    out.push([i, e[0], e[1], e[2], e[3], 1]);
  }
  return out;
}
var keyCache = {};
/* url.or.jp / bada.or.jp は zone.bada と同じ鍵。新しいゾーンは、結び目として同値な図が
   同じ鍵にならないよう、Jones 標本にホスト名ラベルを混ぜてからハッシュする。 */
function zoneKey(host) {
  if (keyCache[host]) return keyCache[host];
  var k = jonesKey(zoneDiagram(host));
  if (host !== "url.or.jp" && host !== "bada.or.jp") k = strHash("jones|" + k + "|" + host);
  return (keyCache[host] = k);
}

function lcg(s) { return (s * 48271) % 2147483647; }
function keySeed(key, salt) {
  var s = (key + salt * 2654435761) % 2147483647;
  return s <= 0 ? s + 2147483646 : s;
}
function zoneEncrypt(plain, key, salt) {
  var s = keySeed(key, salt), out = [];
  for (var i = 0; i < plain.length; i++) { s = lcg(s); out.push((plain.charCodeAt(i) + (s % 65536)) % 65536); }
  return out;
}
function zoneDecrypt(ct, key, salt) {
  var s = keySeed(key, salt), out = [];
  for (var i = 0; i < ct.length; i++) { s = lcg(s); out.push(String.fromCharCode((ct[i] - (s % 65536) + 65536) % 65536)); }
  return out.join("");
}
function zoneTag(ct, key, salt) {
  var h = (key % 999983) + salt + 1;
  for (var i = 0; i < ct.length; i++) h = (h * 31 + ct[i] + 7) % 2147483647;
  return h;
}
function zoneSeal(plain, key, salt) { var ct = zoneEncrypt(plain, key, salt); return { ct: ct, salt: salt, tag: zoneTag(ct, key, salt) }; }
function zoneOpen(sealed, key) {
  if (!sealed || !Array.isArray(sealed.ct) || zoneTag(sealed.ct, key, sealed.salt) !== sealed.tag) return null;
  return zoneDecrypt(sealed.ct, key, sealed.salt);
}
function ringDist(a, b) { var d = Math.abs(a - b); return Math.min(d, RING - d); }

function Net(names, rng) {
  this.rng = rng || B.rng;
  this.ledger = [];
  this.peers = names.map(function (n) { return { name: n, id: zoneId("peer:" + n), store: {}, idx: 0 }; });
  this.peers.sort(function (a, b) { return a.id - b.id; });
  this.peers.forEach(function (p, i) { p.idx = i; });
}
Net.prototype.fact = function (f) { this.ledger.push(f); return f; };
Net.prototype.nearest = function (key) {
  var best = this.peers[0], bd = ringDist(best.id, key);
  for (var i = 1; i < this.peers.length; i++) {
    var d = ringDist(this.peers[i].id, key);
    if (d < bd) { best = this.peers[i]; bd = d; }
  }
  return best;
};
Net.prototype.route = function (key) {
  var net = this.peers, n = net.length, cur = net[0], route = [cur.name];
  for (var hop = 0; hop < 16; hop++) {
    var nb = [net[(cur.idx + 1) % n], net[(cur.idx + n - 1) % n], net[(cur.idx + 2) % n]], best = cur;
    for (var j = 0; j < 3; j++) if (ringDist(nb[j].id, key) < ringDist(best.id, key)) best = nb[j];
    if (best === cur) break;
    cur = best; route.push(cur.name);
  }
  return route;
};
/* Bell 対 QKD: H + CNOT + Measure。禁制状態 |01>,|10> の振幅が厳密に 0 であることが盗聴なしの証拠 */
Net.prototype.qkd = function () {
  var q = quantumRun("qubit 2\nH 0\nCNOT 0 1", this.rng);
  var ok = q.ok && q.amp[1].re === 0 && q.amp[1].im === 0 && q.amp[2].re === 0 && q.amp[2].im === 0;
  return { ok: ok, salt: (this.ledger.length * 131 + 17) % 4096 };
};
Net.prototype.publish = function (url, content) {
  var p = zoneParse(url);
  if (!p) return { status: 400, error: "not a zone:// URL" };
  var key = zoneId(url), owner = this.nearest(key), sess = this.qkd();
  if (!sess.ok) return { status: 503, error: "qkd channel compromised" };
  var sealed = zoneSeal(String(content), zoneKey(p.host), sess.salt);
  owner.store[url] = sealed;
  this.fact(["zone-record", url, owner.name, key, sealed.tag]);
  return { status: 200, url: url, owner: owner.name, key: key, salt: sealed.salt, tag: sealed.tag, bytes: sealed.ct.length };
};
Net.prototype.get = function (url) {
  var p = zoneParse(url);
  if (!p) return { status: 400, error: "not a zone:// URL" };
  var key = zoneId(url), owner = this.nearest(key), sess = this.qkd();
  var res = { status: 200, url: url, host: p.host, path: p.path, key: key, route: this.route(key), owner: owner.name, qkd: sess.ok };
  if (!sess.ok) { res.status = 503; return res; }
  var rec = owner.store[url];
  if (!rec) { res.status = 404; return res; }
  this.fact(["zone-fetch", url, owner.name]);
  res.jk = zoneKey(p.host); res.salt = rec.salt; res.tag = rec.tag;
  res.cipherHead = rec.ct.slice(0, 6); res.bytes = rec.ct.length;
  var body = zoneOpen(rec, res.jk);
  if (body === null) { res.status = 409; this.fact(["zone-guard-reject", url, owner.name]); return res; }
  res.body = body;
  return res;
};
Net.prototype.tamper = function (url) {          /* 改ざんの実演: 暗号文 1 ユニット反転 */
  var rec = this.nearest(zoneId(url)).store[url];
  if (!rec || !rec.ct.length) return false;
  rec.ct[0] = (rec.ct[0] + 1) % 65536;
  return true;
};
Net.prototype.exportRecord = function (url) {
  var rec = this.nearest(zoneId(url)).store[url];
  return rec ? { url: url, ct: rec.ct.slice(), salt: rec.salt, tag: rec.tag } : null;
};
Net.prototype.importRecord = function (r) {
  if (!r || !zoneParse(r.url) || !Array.isArray(r.ct)) return false;
  this.nearest(zoneId(r.url)).store[r.url] = { ct: r.ct.slice(), salt: r.salt, tag: r.tag };
  this.fact(["zone-replica", r.url, this.nearest(zoneId(r.url)).name]);
  return true;
};
Net.prototype.urls = function () {
  var out = [];
  this.peers.forEach(function (p) { Object.keys(p.store).forEach(function (u) { out.push(u); }); });
  return out;
};
/* ZoneShield: 封緘 / 開封 / スキャン */
Net.prototype.seal = function (host, text) {
  var s = zoneSeal(String(text), zoneKey(host), this.qkd().salt);
  return { zone: host, salt: s.salt, tag: s.tag, ct: s.ct };
};
Net.prototype.open = function (env) {
  if (!env || typeof env.zone !== "string") return { ok: false, status: 400 };
  var t = zoneOpen(env, zoneKey(env.zone));
  return t === null ? { ok: false, status: 409 } : { ok: true, status: 200, text: t };
};
Net.prototype.scan = function () {
  var self = this, rows = [], bad = 0;
  this.urls().forEach(function (u) {
    var p = zoneParse(u), rec = self.nearest(zoneId(u)).store[u];
    var ok = !!rec && zoneOpen(rec, zoneKey(p.host)) !== null;
    if (!ok) bad++;
    rows.push([u, ok ? "200 verified" : "409 reject"]);
  });
  var probe = this.seal("url.or.jp", "zone-shield-self-test");
  probe.ct[0] = (probe.ct[0] + 1) % 65536;
  return { rows: rows, bad: bad, selfTest: this.open(probe).status === 409 };
};
B.zone = { RING: RING, strHash: strHash, zoneId: zoneId, parse: zoneParse, kauffman: kauffman, jonesKey: jonesKey,
           diagram: zoneDiagram, key: zoneKey, seal: zoneSeal, open: zoneOpen, ringDist: ringDist, Net: Net };

/* ====================================================================
 * 2. Bada chat — メッセージは 1 通ずつ zone://chat.or.jp/<部屋>/m/<id> に
 *    封緘して publish し、読むたびに DHT 解決 → QKD → AEAD 検証を通す。
 * ==================================================================== */
var CHAT_HOST = "chat.or.jp";
function Chat(net, tabId) { this.net = net; this.tab = tabId || "t0"; this.rooms = {}; this.seq = 0; }
Chat.prototype.room = function (name) { return this.rooms[name] || (this.rooms[name] = []); };
Chat.prototype.send = function (room, from, text, extra) {
  var url = "zone://" + CHAT_HOST + "/" + encodeURIComponent(room) + "/m/" + this.tab + "-" + (this.seq++);
  var payload = { from: from, text: text };
  if (extra) for (var k in extra) payload[k] = extra[k];
  var put = this.net.publish(url, JSON.stringify(payload));
  if (put.status === 200) this.room(room).push(url);
  return { url: url, put: put };
};
Chat.prototype.read = function (url) {
  var wire = this.net.get(url), msg = null;
  if (wire.status === 200) { try { msg = JSON.parse(wire.body); } catch (e) { wire.status = 422; } }
  return { url: url, wire: wire, msg: msg };
};
Chat.prototype.history = function (room) { var self = this; return this.room(room).map(function (u) { return self.read(u); }); };
Chat.prototype.accept = function (rec) {       /* 他タブ (ピア) から届いた封緘レコードを受理 */
  var p = rec && zoneParse(rec.url);
  if (!p || p.host !== CHAT_HOST) return null;
  var m = /^\/([^/]+)\/m\/[^/]+$/.exec(p.path);
  if (!m || !this.net.importRecord(rec)) return null;
  var room = decodeURIComponent(m[1]), list = this.room(room);
  if (list.indexOf(rec.url) < 0) list.push(rec.url);
  return room;
};
B.Chat = Chat;

/* ====================================================================
 * 3. Bada FileMaker — OS 間ファイル形式の相互変換
 *    すべての形式は bytes → model → bytes。model の種類 (kind):
 *    text / bytes / table / tree / link / path / archive / image
 * ==================================================================== */
var fm = (function () {
  var enc = new TextEncoder();
  function u8(x) { return x instanceof Uint8Array ? x : typeof x === "string" ? enc.encode(x) : new Uint8Array(x); }
  function concat(parts) {
    var n = 0, i; for (i = 0; i < parts.length; i++) n += parts[i].length;
    var out = new Uint8Array(n), o = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], o); o += parts[i].length; }
    return out;
  }
  function utf16dec(b, le) {
    var s = [];
    for (var i = 0; i + 1 < b.length; i += 2) s.push(String.fromCharCode(le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1]));
    return s.join("");
  }
  function utf16enc(str, le, bom) {
    var out = new Uint8Array(str.length * 2 + (bom ? 2 : 0)), o = 0;
    function put(c) { if (le) { out[o++] = c & 255; out[o++] = c >> 8; } else { out[o++] = c >> 8; out[o++] = c & 255; } }
    if (bom) put(0xFEFF);
    for (var i = 0; i < str.length; i++) put(str.charCodeAt(i));
    return out;
  }
  function decodeAuto(bytes) {               /* BOM を見て UTF-8 / UTF-16 を判定 */
    var b = u8(bytes);
    if (b.length >= 3 && b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) return new TextDecoder("utf-8").decode(b.subarray(3));
    if (b.length >= 2 && b[0] === 0xFF && b[1] === 0xFE) return utf16dec(b.subarray(2), true);
    if (b.length >= 2 && b[0] === 0xFE && b[1] === 0xFF) return utf16dec(b.subarray(2), false);
    return new TextDecoder("utf-8").decode(b);
  }
  function lines(bytes) { return decodeAuto(bytes).replace(/\r\n?/g, "\n"); }
  function scalar(s) {                       /* 文字列 → 型推論 (真偽値・数値のみ) */
    if (s === "true") return true;
    if (s === "false") return false;
    if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(s) && s.length < 16) return Number(s);
    return s;
  }
  function str(v) { return v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function unesc(s) {
    return String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
      .replace(/&#(\d+);/g, function (_, d) { return String.fromCodePoint(+d); }).replace(/&amp;/g, "&");
  }
  function isObj(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }

  /* ---- 木構造のフラット化 (a.b.0 = v) ---- */
  function flatten(v, prefix, out) {
    out = out || [];
    if (v !== null && typeof v === "object") {
      var keys = Object.keys(v);
      if (!keys.length && prefix) out.push([prefix, Array.isArray(v) ? "[]" : "{}"]);
      keys.forEach(function (k) { flatten(v[k], prefix ? prefix + "." + k : k, out); });
    } else out.push([prefix || "value", v]);
    return out;
  }
  function arrayify(v) {
    if (!isObj(v)) return v;
    var keys = Object.keys(v);
    keys.forEach(function (k) { v[k] = arrayify(v[k]); });
    if (keys.length && keys.every(function (k, i) { return k === String(i); })) return keys.map(function (k) { return v[k]; });
    return v;
  }
  function unflatten(pairs) {
    var rootObj = {};
    pairs.forEach(function (p) {
      var parts = p[0].split("."), cur = rootObj;
      for (var i = 0; i < parts.length - 1; i++) { if (!isObj(cur[parts[i]])) cur[parts[i]] = {}; cur = cur[parts[i]]; }
      cur[parts[parts.length - 1]] = p[1] === "[]" ? [] : p[1] === "{}" ? {} : p[1];
    });
    return arrayify(rootObj);
  }

  /* ---- CSV / TSV ---- */
  function csvParse(text, delim) {
    var rows = [], row = [], cur = "", q = false, i = 0, any = false;
    while (i < text.length) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"' && delim === ",") { q = true; any = true; }
      else if (c === delim) { row.push(cur); cur = ""; any = true; }
      else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; any = false; }
      else { cur += c; any = true; }
      i++;
    }
    if (any || cur !== "" || row.length) { row.push(cur); rows.push(row); }
    if (!rows.length) return { kind: "table", header: [], rows: [] };
    return { kind: "table", header: rows[0], rows: rows.slice(1) };
  }
  function csvEmit(t, delim, eol) {
    function cell(v) {
      v = str(v);
      if (delim === "\t") return v.replace(/[\t\n]/g, " ");
      return /[",\n\r]/.test(v) || /^\s|\s$/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }
    return [t.header].concat(t.rows).map(function (r) { return r.map(cell).join(delim); }).join(eol) + eol;
  }
  /* ---- Markdown / HTML の表 ---- */
  function mdEmit(t) {
    function cell(v) { return str(v).replace(/\|/g, "\\|").replace(/\n/g, "<br>"); }
    var out = ["| " + t.header.map(cell).join(" | ") + " |", "| " + t.header.map(function () { return "---"; }).join(" | ") + " |"];
    t.rows.forEach(function (r) { out.push("| " + r.map(cell).join(" | ") + " |"); });
    return out.join("\n") + "\n";
  }
  function mdParse(text) {
    var rows = text.split("\n").filter(function (l) { return /^\s*\|/.test(l); }).map(function (l) {
      var s = l.trim().replace(/^\|/, "").replace(/\|$/, ""), cells = [], cur = "";
      for (var i = 0; i < s.length; i++) {
        if (s[i] === "\\" && s[i + 1] === "|") { cur += "|"; i++; }
        else if (s[i] === "|") { cells.push(cur.trim()); cur = ""; }
        else cur += s[i];
      }
      cells.push(cur.trim());
      return cells.map(function (c) { return c.replace(/<br>/g, "\n"); });
    }).filter(function (r) { return !r.every(function (c) { return /^:?-{3,}:?$/.test(c); }); });
    if (!rows.length) throw new Error("Markdown の表が見つかりません");
    return { kind: "table", header: rows[0], rows: rows.slice(1) };
  }
  function htmlEmit(t) {
    var out = ["<table>", "<thead><tr>" + t.header.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead>", "<tbody>"];
    t.rows.forEach(function (r) { out.push("<tr>" + r.map(function (c) { return "<td>" + esc(str(c)) + "</td>"; }).join("") + "</tr>"); });
    out.push("</tbody>", "</table>");
    return out.join("\n") + "\n";
  }
  function htmlParse(text) {
    var rows = [], m, re = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    while ((m = re.exec(text))) {
      var cells = [], c, cre = /<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi;
      while ((c = cre.exec(m[1]))) cells.push(unesc(c[1].replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")).trim());
      if (cells.length) rows.push(cells);
    }
    if (!rows.length) throw new Error("HTML の <table> が見つかりません");
    return { kind: "table", header: rows[0], rows: rows.slice(1) };
  }

  /* ---- YAML (部分集合: マップ / リスト / スカラー) ---- */
  function yStr(s) {
    if (s === "" || /^[\s\-?:,\[\]{}#&*!|>'"%@`]|\s$|: |:$| #|[\n\r\t]/.test(s) || scalar(s) !== s || /^(null|~|yes|no|on|off)$/i.test(s)) return JSON.stringify(s);
    return s;
  }
  function yScalar(v) { return v === null ? "null" : typeof v === "string" ? yStr(v) : String(v); }
  function yamlEmit(v, ind) {
    var pad = new Array(ind + 1).join(" "), out = [];
    if (Array.isArray(v)) {
      if (!v.length) return [pad + "[]"];
      v.forEach(function (it) {
        if (it !== null && typeof it === "object" && Object.keys(it).length) {
          var sub = yamlEmit(it, ind + 2);
          sub[0] = pad + "- " + sub[0].slice(ind + 2);
          out = out.concat(sub);
        } else out.push(pad + "- " + (Array.isArray(it) ? "[]" : isObj(it) ? "{}" : yScalar(it)));
      });
    } else if (isObj(v)) {
      var keys = Object.keys(v);
      if (!keys.length) return [pad + "{}"];
      keys.forEach(function (k) {
        var x = v[k];
        if (x !== null && typeof x === "object" && Object.keys(x).length) { out.push(pad + yStr(k) + ":"); out = out.concat(yamlEmit(x, ind + 2)); }
        else out.push(pad + yStr(k) + ": " + (Array.isArray(x) ? "[]" : isObj(x) ? "{}" : yScalar(x)));
      });
    } else out.push(pad + yScalar(v));
    return out;
  }
  function yamlParse(text) {
    var L = [];
    text.split("\n").forEach(function (l) {
      if (!l.trim() || /^\s*#/.test(l) || /^---\s*$/.test(l)) return;
      if (/^\s*\t/.test(l)) throw new Error("YAML: インデントにタブは使えません");
      L.push({ ind: l.length - l.replace(/^ +/, "").length, s: l.trim() });
    });
    var i = 0;
    function val(s) {
      if (s[0] === '"') return JSON.parse(s);
      if (s[0] === "'") return s.slice(1, -1).replace(/''/g, "'");
      if (s === "null" || s === "~") return null;
      if (s === "[]") return [];
      if (s === "{}") return {};
      if (s[0] === "[" && s[s.length - 1] === "]") return s.slice(1, -1).split(",").map(function (x) { return val(x.trim()); });
      return scalar(s);
    }
    function splitKey(s) {                   /* "key: rest" → [key, rest] / null */
      var k, rest;
      if (s[0] === '"') {
        var m = /^"(?:[^"\\]|\\.)*"/.exec(s);
        if (!m || s[m[0].length] !== ":") return null;
        k = JSON.parse(m[0]); rest = s.slice(m[0].length + 1);
      } else {
        var p = s.indexOf(": ");
        if (p < 0) { if (s[s.length - 1] !== ":") return null; p = s.length - 1; }
        k = s.slice(0, p); rest = s.slice(p + 1);
      }
      if (rest && rest[0] !== " ") return null;
      return [k, rest.trim()];
    }
    function isItem(s) { return s === "-" || s.indexOf("- ") === 0; }
    function block(ind) {
      var out, kv;
      if (isItem(L[i].s)) {
        out = [];
        while (i < L.length && L[i].ind === ind && isItem(L[i].s)) {
          var rest = L[i].s.slice(1).trim();
          if (rest === "") { i++; out.push(i < L.length && L[i].ind > ind ? block(L[i].ind) : null); }
          else if (rest[0] !== "[" && rest[0] !== "{" && splitKey(rest)) { L[i] = { ind: ind + 2, s: rest }; out.push(block(ind + 2)); }
          else { out.push(val(rest)); i++; }
        }
        return out;
      }
      out = {};
      while (i < L.length && L[i].ind === ind && !isItem(L[i].s)) {
        kv = splitKey(L[i].s);
        if (!kv) { if (!Object.keys(out).length) { i++; return val(L[i - 1].s); } throw new Error("YAML: 解釈できない行 「" + L[i].s + "」"); }
        i++;
        if (kv[1] !== "") out[kv[0]] = val(kv[1]);
        else if (i < L.length && L[i].ind > ind) out[kv[0]] = block(L[i].ind);
        else if (i < L.length && L[i].ind === ind && isItem(L[i].s)) out[kv[0]] = block(ind);
        else out[kv[0]] = null;
      }
      return out;
    }
    if (!L.length) return null;
    var v = block(L[0].ind);
    if (i < L.length) throw new Error("YAML: インデントが不正です 「" + L[i].s + "」");
    return v;
  }

  /* ---- TOML (部分集合) ---- */
  function tKey(k) { return /^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k); }
  function tVal(v) { return typeof v === "string" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(tVal).join(", ") + "]" : String(v); }
  function tomlEmit(v) {
    if (!isObj(v)) v = { value: v };
    var out = [];
    function isTableArr(x) { return Array.isArray(x) && x.length > 0 && x.every(isObj); }
    function table(obj, path) {
      var keys = Object.keys(obj);
      keys.forEach(function (k) {
        var x = obj[k];
        if (x === null || isObj(x) || isTableArr(x)) return;
        if (Array.isArray(x) && x.some(function (e) { return e === null || typeof e === "object"; })) x = JSON.stringify(x);
        out.push(tKey(k) + " = " + tVal(x));
      });
      keys.forEach(function (k) {
        var x = obj[k], p = path.concat([tKey(k)]).join(".");
        if (isObj(x)) { out.push("", "[" + p + "]"); table(x, path.concat([tKey(k)])); }
        else if (isTableArr(x)) x.forEach(function (e) { out.push("", "[[" + p + "]]"); table(e, path.concat([tKey(k)])); });
      });
    }
    table(v, []);
    return out.join("\n").replace(/^\n/, "") + "\n";
  }
  function tPath(s) {
    var parts = [], re = /\s*("(?:[^"\\]|\\.)*"|[^.\s]+)\s*(\.|$)/y, m;
    re.lastIndex = 0;
    while (re.lastIndex < s.length && (m = re.exec(s))) parts.push(m[1][0] === '"' ? JSON.parse(m[1]) : m[1]);
    if (!parts.length) throw new Error("TOML: キーが不正です 「" + s + "」");
    return parts;
  }
  function tomlParse(text) {
    var rootObj = {}, cur = rootObj;
    function walk(path, lastIsArr) {
      var o = rootObj;
      path.forEach(function (k, idx) {
        var last = idx === path.length - 1;
        if (last && lastIsArr) { if (!Array.isArray(o[k])) o[k] = []; o[k].push({}); o = o[k][o[k].length - 1]; }
        else { if (o[k] === undefined) o[k] = {}; o = Array.isArray(o[k]) ? o[k][o[k].length - 1] : o[k]; }
      });
      return o;
    }
    text.split("\n").forEach(function (raw) {
      var l = raw.trim(), m;
      if (!l || l[0] === "#") return;
      if ((m = /^\[\[(.+)\]\]$/.exec(l))) { cur = walk(tPath(m[1]), true); return; }
      if ((m = /^\[(.+)\]$/.exec(l))) { cur = walk(tPath(m[1]), false); return; }
      m = /^("(?:[^"\\]|\\.)*"|[A-Za-z0-9_.-]+)\s*=\s*(.*)$/.exec(l);
      if (!m) throw new Error("TOML: 解釈できない行 「" + l + "」");
      var path = tPath(m[1]), v = m[2].trim(), o = cur;
      if (v[0] !== '"' && v[0] !== "[") v = v.replace(/\s+#.*$/, "");
      for (var i = 0; i < path.length - 1; i++) { if (!isObj(o[path[i]])) o[path[i]] = {}; o = o[path[i]]; }
      var val;
      try { val = JSON.parse(v); } catch (e) { val = v[0] === "'" ? v.slice(1, -1) : scalar(v); }
      o[path[path.length - 1]] = val;
    });
    return rootObj;
  }

  /* ---- INI / .properties ---- */
  function iniEmit(v) {
    if (!isObj(v)) v = { value: v };
    var out = [];
    Object.keys(v).forEach(function (k) { if (v[k] === null || typeof v[k] !== "object") out.push(k + "=" + str(v[k])); });
    Object.keys(v).forEach(function (k) {
      if (v[k] === null || typeof v[k] !== "object") return;
      if (out.length) out.push("");
      out.push("[" + k + "]");
      flatten(v[k], "").forEach(function (p) { out.push(p[0] + "=" + str(p[1])); });
    });
    return out.join("\n") + "\n";
  }
  function iniParse(text) {
    var pairs = [], sec = "";
    text.split("\n").forEach(function (raw) {
      var l = raw.trim(), m;
      if (!l || l[0] === ";" || l[0] === "#") return;
      if ((m = /^\[(.+)\]$/.exec(l))) { sec = m[1].trim(); return; }
      var p = l.indexOf("=");
      if (p < 0) throw new Error("INI: 解釈できない行 「" + l + "」");
      var val = l.slice(p + 1).trim();
      if (/^".*"$/.test(val)) val = val.slice(1, -1);
      pairs.push([(sec ? sec + "." : "") + l.slice(0, p).trim(), scalar(val)]);
    });
    return unflatten(pairs);
  }
  function propsEmit(v) { return flatten(v, "").map(function (p) { return p[0] + "=" + str(p[1]).replace(/\n/g, "\\n"); }).join("\n") + "\n"; }
  function propsParse(text) {
    var pairs = [];
    text.split("\n").forEach(function (raw) {
      var l = raw.trim();
      if (!l || l[0] === "#" || l[0] === "!") return;
      var m = /^([^=:]+?)\s*[=:]\s*(.*)$/.exec(l);
      if (!m) throw new Error("properties: 解釈できない行 「" + l + "」");
      pairs.push([m[1], scalar(m[2].replace(/\\n/g, "\n"))]);
    });
    return unflatten(pairs);
  }

  /* ---- macOS plist (XML) ---- */
  function plistNode(v, ind) {
    var pad = new Array(ind + 1).join("\t");
    if (Array.isArray(v)) return v.length ? pad + "<array>\n" + v.map(function (x) { return plistNode(x, ind + 1); }).join("") + pad + "</array>\n" : pad + "<array/>\n";
    if (isObj(v)) {
      var keys = Object.keys(v);
      if (!keys.length) return pad + "<dict/>\n";
      return pad + "<dict>\n" + keys.map(function (k) { return pad + "\t<key>" + esc(k) + "</key>\n" + plistNode(v[k], ind + 1); }).join("") + pad + "</dict>\n";
    }
    if (typeof v === "boolean") return pad + (v ? "<true/>" : "<false/>") + "\n";
    if (typeof v === "number") return pad + (Number.isInteger(v) ? "<integer>" + v + "</integer>" : "<real>" + v + "</real>") + "\n";
    return pad + "<string>" + esc(str(v)) + "</string>\n";
  }
  function plistEmit(v) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n' +
      plistNode(v, 0) + "</plist>\n";
  }
  function plistParse(text) {
    var body = /<plist[^>]*>([\s\S]*)<\/plist>/.exec(text);
    if (!body) throw new Error("plist: <plist> 要素がありません (バイナリ plist は未対応)");
    var toks = [], re = /<(\/?)([A-Za-z]+)[^>]*?(\/?)>|([^<]+)/g, m;
    while ((m = re.exec(body[1]))) {
      if (m[4] !== undefined) { if (m[4].trim() || (toks.length && toks[toks.length - 1].open)) toks.push({ text: m[4] }); }
      else toks.push({ tag: m[2], open: !m[1] && !m[3], close: !!m[1], self: !!m[3] });
    }
    var i = 0;
    function textOf(tag) {
      var s = "";
      while (i < toks.length && !(toks[i].close && toks[i].tag === tag)) { s += toks[i].text || ""; i++; }
      i++;
      return unesc(s);
    }
    function node() {
      while (i < toks.length && toks[i].text !== undefined) i++;
      var t = toks[i++];
      if (!t || t.close) throw new Error("plist: 構造が不正です");
      if (t.tag === "true") return true;
      if (t.tag === "false") return false;
      if (t.self) return t.tag === "dict" ? {} : t.tag === "array" ? [] : "";
      if (t.tag === "dict") {
        var o = {};
        for (;;) {
          while (i < toks.length && toks[i].text !== undefined) i++;
          if (toks[i].close) { i++; return o; }
          if (toks[i].tag !== "key") throw new Error("plist: <key> が必要です");
          i++;
          var k = textOf("key");
          o[k] = node();
        }
      }
      if (t.tag === "array") {
        var a = [];
        for (;;) {
          while (i < toks.length && toks[i].text !== undefined) i++;
          if (toks[i].close) { i++; return a; }
          a.push(node());
        }
      }
      var s = textOf(t.tag);
      return t.tag === "integer" || t.tag === "real" ? Number(s) : s;
    }
    return node();
  }

  /* ---- Windows .reg (UTF-16LE + BOM) ---- */
  var REG_ROOT = "HKEY_CURRENT_USER\\Software\\Bada";
  function regEmit(v) {
    if (!isObj(v)) v = { value: v };
    var out = ["Windows Registry Editor Version 5.00"];
    function key(obj, path) {
      out.push("", "[" + path + "]");
      var subs = [];
      Object.keys(obj).forEach(function (k) {
        var x = obj[k];
        if (x !== null && typeof x === "object") { subs.push(k); return; }
        var name = '"' + k.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
        if (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 0xFFFFFFFF) out.push(name + "=dword:" + ("0000000" + x.toString(16)).slice(-8));
        else out.push(name + '="' + str(x).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"');
      });
      subs.forEach(function (k) { key(obj[k], path + "\\" + k); });
    }
    key(v, REG_ROOT);
    return utf16enc(out.join("\r\n") + "\r\n", true, true);
  }
  function regParse(text) {
    var pairs = [], base = null, sec = "";
    text.split("\n").forEach(function (raw) {
      var l = raw.trim(), m;
      if (!l || l[0] === ";" || /^Windows Registry Editor|^REGEDIT4/.test(l)) return;
      if ((m = /^\[(.+)\]$/.exec(l))) {
        if (base === null) base = m[1];
        sec = m[1].indexOf(base) === 0 ? m[1].slice(base.length).replace(/^\\/, "").split("\\").join(".") : m[1].split("\\").join(".");
        return;
      }
      m = /^(@|"(?:[^"\\]|\\.)*")=(.*)$/.exec(l);
      if (!m) return;
      var name = m[1] === "@" ? "@" : m[1].slice(1, -1).replace(/\\(.)/g, "$1"), v = m[2], val;
      if (/^dword:/i.test(v)) val = parseInt(v.slice(6), 16);
      else if (v[0] === '"') val = scalar(v.slice(1, v.lastIndexOf('"')).replace(/\\(.)/g, "$1"));
      else val = v;
      pairs.push([(sec ? sec + "." : "") + name, typeof val === "number" && !/^dword:/i.test(v) ? val : val]);
    });
    return unflatten(pairs);
  }

  /* ---- インターネットショートカット: Windows .url / macOS .webloc / Linux .desktop ---- */
  function findUrl(v) {
    if (typeof v === "string") return /^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : null;
    if (v && typeof v === "object") {
      var keys = Object.keys(v), i, r;
      for (i = 0; i < keys.length; i++) if (/^url$/i.test(keys[i]) && typeof v[keys[i]] === "string") return v[keys[i]];
      for (i = 0; i < keys.length; i++) if ((r = findUrl(v[keys[i]]))) return r;
    }
    return null;
  }
  function iniGet(text, key) { var m = new RegExp("^\\s*" + key + "\\s*=\\s*(.*)$", "mi").exec(text); return m ? m[1].trim() : null; }
  function linkOf(url, name) {
    if (!url) throw new Error("ショートカットに URL がありません");
    return { kind: "link", url: url, name: name || url.replace(/^[a-z]+:\/\//i, "").replace(/\/.*$/, "") };
  }

  /* ---- パス: Windows / POSIX (WSL 流 /mnt/c) / file:// URL ---- */
  function pathParseLine(l, how) {
    var m;
    if (how === "win") {
      if ((m = /^([A-Za-z]):[\\/]?(.*)$/.exec(l))) return { drive: m[1].toUpperCase(), parts: m[2].split(/[\\/]+/).filter(Boolean), abs: true };
      if ((m = /^\\\\([^\\]+)\\?(.*)$/.exec(l))) return { host: m[1], parts: m[2].split(/\\+/).filter(Boolean), abs: true };
      return { parts: l.split(/[\\/]+/).filter(Boolean), abs: /^[\\/]/.test(l) };
    }
    if (how === "url") {
      if (!(m = /^file:\/\/([^/]*)\/?(.*)$/i.exec(l))) throw new Error("file:// URL ではありません: " + l);
      var parts = m[2].split("/").filter(Boolean).map(decodeURIComponent);
      if (m[1] && m[1] !== "localhost") return { host: m[1], parts: parts, abs: true };
      if (parts.length && /^[A-Za-z]:$/.test(parts[0])) return { drive: parts[0][0].toUpperCase(), parts: parts.slice(1), abs: true };
      return { parts: parts, abs: true };
    }
    if ((m = /^\/mnt\/([a-z])(\/.*)?$/.exec(l))) return { drive: m[1].toUpperCase(), parts: (m[2] || "").split("/").filter(Boolean), abs: true };
    if ((m = /^\/\/([^/]+)\/?(.*)$/.exec(l))) return { host: m[1], parts: m[2].split("/").filter(Boolean), abs: true };
    return { parts: l.split("/").filter(Boolean), abs: l[0] === "/" };
  }
  function pathEmitLine(p, how) {
    if (how === "win") return p.drive ? p.drive + ":\\" + p.parts.join("\\") : p.host ? "\\\\" + p.host + "\\" + p.parts.join("\\") : (p.abs ? "\\" : "") + p.parts.join("\\");
    if (how === "url") {
      var q = p.parts.map(encodeURIComponent).join("/");
      return p.drive ? "file:///" + p.drive + ":/" + q : p.host ? "file://" + p.host + "/" + q : "file:///" + q;
    }
    return p.drive ? "/mnt/" + p.drive.toLowerCase() + (p.parts.length ? "/" + p.parts.join("/") : "") : p.host ? "//" + p.host + "/" + p.parts.join("/") : (p.abs ? "/" : "") + p.parts.join("/");
  }
  function pathFmt(id, name, os, how) {
    return { id: id, name: name, os: os, ext: "txt", kind: "path",
      parse: function (b) { return { kind: "path", items: lines(b).split("\n").filter(function (l) { return l.trim(); }).map(function (l) { return pathParseLine(l.trim(), how); }) }; },
      emit: function (m) { return u8(m.items.map(function (p) { return pathEmitLine(p, how); }).join(how === "win" ? "\r\n" : "\n") + (how === "win" ? "\r\n" : "\n")); } };
  }

  /* ---- バイト列: Base64 / 16 進 ---- */
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function b64enc(b) {
    var out = [], i;
    for (i = 0; i < b.length; i += 3) {
      var n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
      out.push(B64[n >> 18], B64[(n >> 12) & 63], i + 1 < b.length ? B64[(n >> 6) & 63] : "=", i + 2 < b.length ? B64[n & 63] : "=");
    }
    return out.join("");
  }
  function b64dec(s) {
    s = s.replace(/[^A-Za-z0-9+/]/g, "");
    var out = new Uint8Array(Math.floor(s.length * 3 / 4)), o = 0;
    for (var i = 0; i < s.length; i += 4) {
      var n = (B64.indexOf(s[i]) << 18) | (B64.indexOf(s[i + 1]) << 12) | ((B64.indexOf(s[i + 2]) & 63) << 6) | (B64.indexOf(s[i + 3]) & 63);
      out[o++] = n >> 16;
      if (i + 2 < s.length) out[o++] = (n >> 8) & 255;
      if (i + 3 < s.length) out[o++] = n & 255;
    }
    return out.subarray(0, o);
  }

  /* ---- アーカイブ: tar (ustar) / zip (書き出しは無圧縮、読み込みは deflate 対応) ---- */
  var crcT = null;
  function crc32(b) {
    if (!crcT) { crcT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) crc = crcT[(crc ^ b[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function inflateRaw(src) {                 /* RFC 1951 */
    var pos = 0, bitbuf = 0, bitcnt = 0, out = [];
    function bits(n) {
      var v = 0;
      for (var i = 0; i < n; i++) {
        if (!bitcnt) { if (pos >= src.length) throw new Error("zip: 圧縮データが途中で終わっています"); bitbuf = src[pos++]; bitcnt = 8; }
        v |= (bitbuf & 1) << i; bitbuf >>= 1; bitcnt--;
      }
      return v;
    }
    function build(lengths) {
      var count = [], offs = [], symbol = [], i;
      for (i = 0; i < 16; i++) count[i] = 0;
      for (i = 0; i < lengths.length; i++) count[lengths[i]]++;
      count[0] = 0; offs[1] = 0;
      for (i = 1; i < 15; i++) offs[i + 1] = offs[i] + count[i];
      for (i = 0; i < lengths.length; i++) if (lengths[i]) symbol[offs[lengths[i]]++] = i;
      return { count: count, symbol: symbol };
    }
    function decode(h) {
      var code = 0, first = 0, index = 0;
      for (var len = 1; len <= 15; len++) {
        code |= bits(1);
        var c = h.count[len];
        if (code - c < first) return h.symbol[index + (code - first)];
        index += c; first += c; first <<= 1; code <<= 1;
      }
      throw new Error("zip: ハフマン符号が不正です");
    }
    var LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],
        LE = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
        DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],
        DE = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    function codes(lh, dh) {
      for (;;) {
        var sym = decode(lh);
        if (sym < 256) out.push(sym);
        else if (sym === 256) return;
        else {
          sym -= 257;
          if (sym >= 29) throw new Error("zip: 長さ符号が不正です");
          var len = LB[sym] + bits(LE[sym]), ds = decode(dh), dist = DB[ds] + bits(DE[ds]);
          if (dist > out.length) throw new Error("zip: 距離が範囲外です");
          for (var i = 0, s = out.length - dist; i < len; i++) out.push(out[s + i]);
        }
      }
    }
    var last, i;
    do {
      last = bits(1);
      var type = bits(2);
      if (type === 0) {
        bitbuf = 0; bitcnt = 0;
        var len = src[pos] | (src[pos + 1] << 8); pos += 4;
        for (i = 0; i < len; i++) out.push(src[pos++]);
      } else if (type === 1) {
        var l = [];
        for (i = 0; i < 144; i++) l[i] = 8;
        for (; i < 256; i++) l[i] = 9;
        for (; i < 280; i++) l[i] = 7;
        for (; i < 288; i++) l[i] = 8;
        var dl = [];
        for (i = 0; i < 30; i++) dl[i] = 5;
        codes(build(l), build(dl));
      } else if (type === 2) {
        var hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
        var order = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15], cl = [];
        for (i = 0; i < 19; i++) cl[i] = 0;
        for (i = 0; i < hclen; i++) cl[order[i]] = bits(3);
        var ch = build(cl), lens = [];
        while (lens.length < hlit + hdist) {
          var sym = decode(ch), rep, prev = 0;
          if (sym < 16) { lens.push(sym); continue; }
          if (sym === 16) { if (!lens.length) throw new Error("zip: 符号長が不正です"); prev = lens[lens.length - 1]; rep = 3 + bits(2); }
          else if (sym === 17) rep = 3 + bits(3);
          else rep = 11 + bits(7);
          while (rep--) lens.push(prev);
        }
        codes(build(lens.slice(0, hlit)), build(lens.slice(hlit, hlit + hdist)));
      } else throw new Error("zip: ブロック種別が不正です");
    } while (!last);
    return new Uint8Array(out);
  }
  function zipParse(b) {
    b = u8(b);
    var dv = new DataView(b.buffer, b.byteOffset, b.byteLength), e = b.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("zip: 終端レコードが見つかりません");
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), files = [], td = new TextDecoder("utf-8");
    for (var i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("zip: セントラルディレクトリが不正です");
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true),
          xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      var name = td.decode(b.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (/\/$/.test(name)) continue;
      var ds = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), raw = b.subarray(ds, ds + csize);
      if (method === 0) files.push({ name: name, bytes: raw.slice() });
      else if (method === 8) files.push({ name: name, bytes: inflateRaw(raw) });
      else throw new Error("zip: 未対応の圧縮方式 " + method + " (" + name + ")");
    }
    return { kind: "archive", files: files };
  }
  function zipEmit(m) {
    var parts = [], central = [], off = 0;
    m.files.forEach(function (f) {
      var name = u8(f.name), data = u8(f.bytes), crc = crc32(data);
      function head(sig, extra) {
        var h = new Uint8Array(extra ? 46 : 30), dv = new DataView(h.buffer), o = 4;
        dv.setUint32(0, sig, true);
        if (extra) { dv.setUint16(o, 20, true); o += 2; }
        dv.setUint16(o, 20, true); dv.setUint16(o + 2, 0x0800, true); dv.setUint16(o + 4, 0, true);
        dv.setUint16(o + 6, 0, true); dv.setUint16(o + 8, 0x0021, true);
        dv.setUint32(o + 10, crc, true); dv.setUint32(o + 14, data.length, true); dv.setUint32(o + 18, data.length, true);
        dv.setUint16(o + 22, name.length, true);
        if (extra) dv.setUint32(42, off, true);
        return h;
      }
      parts.push(head(0x04034b50, false), name, data);
      central.push(head(0x02014b50, true), name);
      off += 30 + name.length + data.length;
    });
    var cd = concat(central), end = new Uint8Array(22), dv = new DataView(end.buffer);
    dv.setUint32(0, 0x06054b50, true); dv.setUint16(8, m.files.length, true); dv.setUint16(10, m.files.length, true);
    dv.setUint32(12, cd.length, true); dv.setUint32(16, off, true);
    return concat(parts.concat([cd, end]));
  }
  function tarParse(b) {
    b = u8(b);
    var files = [], p = 0, td = new TextDecoder("utf-8");
    function field(o, n) { var e = o; while (e < o + n && b[e]) e++; return td.decode(b.subarray(o, e)); }
    while (p + 512 <= b.length && b[p]) {
      var name = field(p, 100), size = parseInt(field(p + 124, 12).trim() || "0", 8), type = b[p + 156], prefix = field(p + 345, 155);
      if (isNaN(size)) throw new Error("tar: ヘッダが不正です");
      if (type === 0 || type === 48) files.push({ name: (prefix ? prefix + "/" : "") + name, bytes: b.slice(p + 512, p + 512 + size) });
      p += 512 + Math.ceil(size / 512) * 512;
    }
    if (!files.length && b.length) throw new Error("tar: ファイルが見つかりません");
    return { kind: "archive", files: files };
  }
  function tarEmit(m) {
    var parts = [];
    m.files.forEach(function (f) {
      var h = new Uint8Array(512), name = u8(f.name), prefix = null, data = u8(f.bytes);
      if (name.length > 100) {
        var cut = f.name.lastIndexOf("/", f.name.length - 2);
        while (cut > 0 && u8(f.name.slice(cut + 1)).length > 100) cut = f.name.lastIndexOf("/", cut - 1);
        if (cut <= 0 || u8(f.name.slice(0, cut)).length > 155 || u8(f.name.slice(cut + 1)).length > 100) throw new Error("tar: ファイル名が長すぎます: " + f.name);
        prefix = u8(f.name.slice(0, cut)); name = u8(f.name.slice(cut + 1));
      }
      function put(o, s) { h.set(u8(s), o); }
      h.set(name, 0); put(100, "0000644\0"); put(108, "0000000\0"); put(116, "0000000\0");
      put(124, ("00000000000" + data.length.toString(8)).slice(-11) + "\0"); put(136, "00000000000\0");
      put(148, "        "); h[156] = 48; put(257, "ustar\0" + "00");
      if (prefix) h.set(prefix, 345);
      var sum = 0;
      for (var i = 0; i < 512; i++) sum += h[i];
      put(148, ("000000" + sum.toString(8)).slice(-6) + "\0 ");
      parts.push(h, data, new Uint8Array((512 - data.length % 512) % 512));
    });
    parts.push(new Uint8Array(1024));
    return concat(parts);
  }

  /* ---- 画像エンコーダ (デコードはブラウザーの canvas が担当) ---- */
  function bmpEncode(rgba, w, h) {            /* 24bit BMP (Windows) */
    var rowLen = Math.ceil(w * 3 / 4) * 4, size = 54 + rowLen * h, out = new Uint8Array(size), dv = new DataView(out.buffer);
    out[0] = 66; out[1] = 77; dv.setUint32(2, size, true); dv.setUint32(10, 54, true); dv.setUint32(14, 40, true);
    dv.setInt32(18, w, true); dv.setInt32(22, h, true); dv.setUint16(26, 1, true); dv.setUint16(28, 24, true);
    dv.setUint32(34, rowLen * h, true); dv.setInt32(38, 2835, true); dv.setInt32(42, 2835, true);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var s = ((h - 1 - y) * w + x) * 4, o = 54 + y * rowLen + x * 3, a = rgba[s + 3] / 255;
      out[o] = Math.round(rgba[s + 2] * a + 255 * (1 - a)); out[o + 1] = Math.round(rgba[s + 1] * a + 255 * (1 - a)); out[o + 2] = Math.round(rgba[s] * a + 255 * (1 - a));
    }
    return out;
  }
  function icoFromPng(png, w, h) {            /* PNG 埋め込み ICO (Windows アイコン) */
    var out = new Uint8Array(22 + png.length), dv = new DataView(out.buffer);
    dv.setUint16(2, 1, true); dv.setUint16(4, 1, true);
    out[6] = w >= 256 ? 0 : w; out[7] = h >= 256 ? 0 : h;
    dv.setUint16(10, 1, true); dv.setUint16(12, 32, true); dv.setUint32(14, png.length, true); dv.setUint32(18, 22, true);
    out.set(png, 22);
    return out;
  }

  /* ---- 形式の登録 ---- */
  function textFmt(id, name, os, eol, how) {
    return { id: id, name: name, os: os, ext: "txt", kind: "text",
      parse: function (b) { return { kind: "text", text: lines(b) }; },
      emit: function (m) {
        var t = m.text.replace(/\n/g, eol);
        if (how === "bom") return concat([new Uint8Array([0xEF, 0xBB, 0xBF]), u8(t)]);
        if (how === "16le") return utf16enc(t, true, true);
        if (how === "16be") return utf16enc(t, false, true);
        return u8(t);
      } };
  }
  function tableFmt(id, name, os, ext, parse, emit) {
    return { id: id, name: name, os: os, ext: ext, kind: "table", parse: function (b) { return parse(lines(b)); }, emit: function (m) { return u8(emit(m)); } };
  }
  function treeFmt(id, name, os, ext, parse, emit) {
    return { id: id, name: name, os: os, ext: ext, kind: "tree", parse: function (b) { return { kind: "tree", value: parse(lines(b)) }; }, emit: function (m) { return u8(emit(m.value)); } };
  }
  function imgFmt(id, name, os, ext, mime) { return { id: id, name: name, os: os, ext: ext, kind: "image", mime: mime, bin: true, browser: true }; }
  var F = [
    textFmt("txt-lf", "テキスト LF (UTF-8)", "Linux / macOS / Android", "\n"),
    textFmt("txt-crlf", "テキスト CRLF (UTF-8)", "Windows", "\r\n"),
    textFmt("txt-cr", "テキスト CR (UTF-8)", "Classic Mac OS", "\r"),
    textFmt("txt-bom", "テキスト CRLF (UTF-8 BOM 付き)", "Windows (メモ帳)", "\r\n", "bom"),
    textFmt("txt-utf16le", "テキスト CRLF (UTF-16LE)", "Windows (Unicode)", "\r\n", "16le"),
    textFmt("txt-utf16be", "テキスト LF (UTF-16BE)", "macOS / Java", "\n", "16be"),
    { id: "base64", name: "Base64", os: "共通", ext: "b64", kind: "bytes",
      parse: function (b) { return { kind: "bytes", bytes: b64dec(decodeAuto(b)) }; }, emit: function (m) { return u8(b64enc(m.bytes) + "\n"); } },
    { id: "hex", name: "16 進ダンプ", os: "共通", ext: "hex", kind: "bytes",
      parse: function (b) { var s = decodeAuto(b).replace(/[^0-9a-fA-F]/g, ""), o = new Uint8Array(s.length >> 1); for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16); return { kind: "bytes", bytes: o }; },
      emit: function (m) { var o = []; for (var i = 0; i < m.bytes.length; i++) o.push((m.bytes[i] < 16 ? "0" : "") + m.bytes[i].toString(16) + ((i + 1) % 16 ? " " : "\n")); return u8(o.join("").trim() + "\n"); } },
    tableFmt("csv", "CSV (RFC 4180)", "共通 / Excel", "csv", function (t) { return csvParse(t, ","); }, function (m) { return csvEmit(m, ",", "\r\n"); }),
    tableFmt("tsv", "TSV (タブ区切り)", "共通 / Unix", "tsv", function (t) { return csvParse(t, "\t"); }, function (m) { return csvEmit(m, "\t", "\n"); }),
    tableFmt("md-table", "Markdown 表", "共通", "md", mdParse, mdEmit),
    tableFmt("html-table", "HTML 表", "共通 / Web", "html", htmlParse, htmlEmit),
    treeFmt("json", "JSON", "共通", "json", function (t) { return JSON.parse(t); }, function (v) { return JSON.stringify(v, null, 2) + "\n"; }),
    treeFmt("yaml", "YAML", "Linux / クラウド", "yaml", yamlParse, function (v) { return yamlEmit(v, 0).join("\n") + "\n"; }),
    treeFmt("toml", "TOML", "共通 (Rust / Python)", "toml", tomlParse, tomlEmit),
    treeFmt("ini", "INI", "Windows", "ini", iniParse, iniEmit),
    treeFmt("properties", ".properties / .env", "Java / Android / Unix", "properties", propsParse, propsEmit),
    treeFmt("plist", "プロパティリスト (XML plist)", "macOS / iOS", "plist", plistParse, plistEmit),
    { id: "reg", name: "レジストリ (.reg)", os: "Windows", ext: "reg", kind: "tree",
      parse: function (b) { return { kind: "tree", value: regParse(lines(b)) }; }, emit: function (m) { return regEmit(m.value); } },
    { id: "url", name: "インターネットショートカット (.url)", os: "Windows", ext: "url", kind: "link",
      parse: function (b) { var t = lines(b); return linkOf(iniGet(t, "URL"), null); },
      emit: function (m) { return u8("[InternetShortcut]\r\nURL=" + m.url + "\r\n"); } },
    { id: "webloc", name: "Web ロケーション (.webloc)", os: "macOS", ext: "webloc", kind: "link",
      parse: function (b) { return linkOf(findUrl(plistParse(lines(b))), null); },
      emit: function (m) { return u8(plistEmit({ URL: m.url })); } },
    { id: "desktop", name: "デスクトップエントリ (.desktop)", os: "Linux", ext: "desktop", kind: "link",
      parse: function (b) { var t = lines(b); return linkOf(iniGet(t, "URL"), iniGet(t, "Name")); },
      emit: function (m) { return u8("[Desktop Entry]\nVersion=1.0\nType=Link\nName=" + m.name + "\nURL=" + m.url + "\n"); } },
    pathFmt("path-win", "Windows パス", "Windows", "win"),
    pathFmt("path-posix", "POSIX パス (/mnt/c 流)", "Linux / macOS / WSL", "posix"),
    pathFmt("path-url", "file:// URL", "共通", "url"),
    { id: "zip", name: "ZIP アーカイブ", os: "Windows / 共通", ext: "zip", kind: "archive", bin: true, parse: zipParse, emit: zipEmit },
    { id: "tar", name: "tar アーカイブ (ustar)", os: "Linux / macOS / Unix", ext: "tar", kind: "archive", bin: true, parse: tarParse, emit: tarEmit },
    imgFmt("png", "PNG 画像", "共通", "png", "image/png"),
    imgFmt("jpeg", "JPEG 画像", "共通", "jpg", "image/jpeg"),
    imgFmt("webp", "WebP 画像", "Android / Web", "webp", "image/webp"),
    imgFmt("bmp", "BMP 画像 (24bit)", "Windows", "bmp", "image/bmp"),
    imgFmt("ico", "アイコン (.ico)", "Windows", "ico", "image/x-icon")
  ];
  var byId = {};
  F.forEach(function (f) { byId[f.id] = f; });

  /* ---- model 間の橋渡し ---- */
  function tableToTree(t) {
    return t.rows.map(function (r) { var o = {}; t.header.forEach(function (h, i) { o[h] = scalar(r[i] === undefined ? "" : r[i]); }); return o; });
  }
  function treeToTable(v) {
    if (Array.isArray(v) && v.length && v.every(isObj)) {
      var header = [];
      v.forEach(function (o) { Object.keys(o).forEach(function (k) { if (header.indexOf(k) < 0) header.push(k); }); });
      return { kind: "table", header: header, rows: v.map(function (o) { return header.map(function (h) { return str(o[h]); }); }) };
    }
    return { kind: "table", header: ["key", "value"], rows: flatten(v, "").map(function (p) { return [p[0], str(p[1])]; }) };
  }
  function coerce(m, kind) {
    if (m.kind === kind) return m;
    var via = m.kind + ">" + kind;
    switch (via) {
      case "table>tree": return { kind: "tree", value: tableToTree(m) };
      case "tree>table": return treeToTable(m.value);
      case "link>tree": return { kind: "tree", value: { name: m.name, url: m.url } };
      case "link>table": return { kind: "table", header: ["name", "url"], rows: [[m.name, m.url]] };
      case "tree>link": return linkOf(findUrl(m.value), isObj(m.value) && typeof m.value.name === "string" ? m.value.name : null);
      case "table>link": return coerce(coerce(m, "tree"), "link");
      case "text>link": return linkOf(findUrl(m.text.trim()), null);
      case "link>text": return { kind: "text", text: m.url + "\n" };
      case "tree>text": return { kind: "text", text: JSON.stringify(m.value, null, 2) + "\n" };
      case "table>text": return { kind: "text", text: csvEmit(m, ",", "\n") };
      case "path>text": return { kind: "text", text: m.items.map(function (p) { return pathEmitLine(p, "posix"); }).join("\n") + "\n" };
      case "path>tree": return { kind: "tree", value: m.items.map(function (p) { return { windows: pathEmitLine(p, "win"), posix: pathEmitLine(p, "posix"), url: pathEmitLine(p, "url") }; }) };
      case "path>table": return coerce(coerce(m, "tree"), "table");
      case "archive>tree": return { kind: "tree", value: m.files.map(function (f) { return { name: f.name, size: f.bytes.length, crc32: ("0000000" + crc32(f.bytes).toString(16)).slice(-8) }; }) };
      case "archive>table": return coerce(coerce(m, "tree"), "table");
      case "text>bytes": return { kind: "bytes", bytes: u8(m.text) };
      case "bytes>text": return { kind: "text", text: decodeAuto(m.bytes).replace(/\r\n?/g, "\n") };
    }
    throw new Error("変換できません: " + m.kind + " → " + kind);
  }
  var BRIDGE = { text: ["text", "bytes", "link"], bytes: ["bytes", "text"], table: ["table", "tree", "text", "link"], tree: ["tree", "table", "text", "link"],
                 link: ["link", "tree", "table", "text"], path: ["path", "text", "tree", "table"], archive: ["archive", "tree", "table"], image: ["image"] };
  function canConvert(a, b) {
    if (!byId[a] || !byId[b]) return false;
    if (byId[b].kind === "bytes" || (byId[a].kind === "bytes" && !byId[b].browser)) return byId[a].kind !== "image" || byId[b].kind === "bytes";
    return BRIDGE[byId[a].kind].indexOf(byId[b].kind) >= 0;
  }
  function targets(a) { return F.filter(function (f) { return f.id !== a && canConvert(a, f.id); }).map(function (f) { return f.id; }); }
  function convert(input, from, to) {
    var a = byId[from], b = byId[to];
    if (!a || !b) throw new Error("未知の形式です: " + (a ? to : from));
    if (!canConvert(from, to)) throw new Error("変換できません: " + a.name + " → " + b.name);
    var bytes = u8(input);
    if (b.kind === "bytes") return b.emit({ kind: "bytes", bytes: bytes });       /* 何でも Base64 / 16 進にできる */
    if (a.browser || b.browser) throw new Error("画像の変換はブラウザー上 (canvas) で行います");
    if (a.kind === "bytes") { var raw = a.parse(bytes).bytes; return b.kind === "text" ? b.emit(coerce({ kind: "bytes", bytes: raw }, "text")) : b.emit(b.parse(raw)); }
    return b.emit(coerce(a.parse(bytes), b.kind));
  }
  var EXT = { txt: "txt-lf", text: "txt-lf", csv: "csv", tsv: "tsv", tab: "tsv", md: "md-table", html: "html-table", htm: "html-table", json: "json", yaml: "yaml", yml: "yaml",
              toml: "toml", ini: "ini", cfg: "ini", properties: "properties", env: "properties", plist: "plist", reg: "reg", url: "url", webloc: "webloc", desktop: "desktop",
              zip: "zip", tar: "tar", png: "png", jpg: "jpeg", jpeg: "jpeg", webp: "webp", bmp: "bmp", ico: "ico", b64: "base64", hex: "hex" };
  function detect(name, bytes) {
    var b = u8(bytes || []), ext = (/\.([A-Za-z0-9]+)$/.exec(name || "") || [])[1];
    if (b.length > 3 && b[0] === 0x50 && b[1] === 0x4B) return "zip";
    if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return "png";
    if (b.length > 3 && b[0] === 0xFF && b[1] === 0xD8) return "jpeg";
    if (b.length > 1 && b[0] === 0x42 && b[1] === 0x4D && ext === "bmp") return "bmp";
    if (b.length > 262 && b[257] === 0x75 && b[258] === 0x73 && b[259] === 0x74 && b[260] === 0x61 && b[261] === 0x72) return "tar";
    if (ext && EXT[ext.toLowerCase()]) {
      var id = EXT[ext.toLowerCase()];
      if (id === "txt-lf") { var t = decodeAuto(b); return /\r\n/.test(t) ? "txt-crlf" : /\r/.test(t) ? "txt-cr" : "txt-lf"; }
      return id;
    }
    var s = decodeAuto(b).trim();
    if (/^Windows Registry Editor/.test(s)) return "reg";
    if (/^\[InternetShortcut\]/i.test(s)) return "url";
    if (/^\[Desktop Entry\]/i.test(s)) return "desktop";
    if (/<plist[\s>]/.test(s)) return /<key>URL<\/key>/.test(s) ? "webloc" : "plist";
    if (/^[\[{]/.test(s)) { try { JSON.parse(s); return "json"; } catch (e) { /* fallthrough */ } }
    if (/^[A-Za-z]:\\|^\\\\/.test(s)) return "path-win";
    if (/^file:\/\//i.test(s)) return "path-url";
    if (/<table[\s>]/i.test(s)) return "html-table";
    if (/^\s*\|.*\|\s*$/m.test(s)) return "md-table";
    if (/\t/.test(s.split("\n")[0])) return "tsv";
    if (/,/.test(s.split("\n")[0]) && s.split("\n").length > 1) return "csv";
    return /\r\n/.test(decodeAuto(b)) ? "txt-crlf" : "txt-lf";
  }
  return { formats: F, byId: byId, convert: convert, canConvert: canConvert, targets: targets, detect: detect, decode: decodeAuto,
           u8: u8, b64enc: b64enc, b64dec: b64dec, crc32: crc32, inflateRaw: inflateRaw, bmpEncode: bmpEncode, icoFromPng: icoFromPng };
})();
B.fm = fm;

/* ====================================================================
 * 4. BadaMostik — 20 種類の BadaGPT 関係システム (1〜16: 既存アプリ由来 / 17〜20: Bifröst で追加)
 * ==================================================================== */
function gptTokenize(text) {
  return String(text).match(/[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[一-鿿々]+|[ぁ-ゖー]+|[ァ-ヺー]+|[^\s]/g) || [];
}
B.tokenize = gptTokenize;

/* ---- 量子 Bada 実行系 (状態ベクトル) ---- */
function quantumRun(src, rng) {
  rng = rng || B.rng;
  var n = 0, re = null, im = null, log = [], measured = null, S = Math.SQRT1_2;
  function fail(msg) { return { ok: false, error: msg, log: log }; }
  function gate1(q, m) {                     /* m = [a,b,c,d] 複素 2x2 (各 [re,im]) */
    var bit = 1 << (n - 1 - q);
    for (var i = 0; i < re.length; i++) if (!(i & bit)) {
      var j = i | bit, ar = re[i], ai = im[i], br = re[j], bi = im[j];
      re[i] = m[0][0] * ar - m[0][1] * ai + m[1][0] * br - m[1][1] * bi; im[i] = m[0][0] * ai + m[0][1] * ar + m[1][0] * bi + m[1][1] * br;
      re[j] = m[2][0] * ar - m[2][1] * ai + m[3][0] * br - m[3][1] * bi; im[j] = m[2][0] * ai + m[2][1] * ar + m[3][0] * bi + m[3][1] * br;
    }
  }
  var G = { H: [[S, 0], [S, 0], [S, 0], [-S, 0]], X: [[0, 0], [1, 0], [1, 0], [0, 0]], Z: [[1, 0], [0, 0], [0, 0], [-1, 0]],
            S: [[1, 0], [0, 0], [0, 0], [0, 1]], T: [[1, 0], [0, 0], [0, 0], [S, S]] };
  var stmts = String(src).split(/[\n;]/);
  for (var k = 0; k < stmts.length; k++) {
    var t = stmts[k].replace(/#.*$/, "").replace(/[(),]/g, " ").trim().split(/\s+/);
    if (!t[0]) continue;
    var op = t[0].toUpperCase(), a = parseInt(t[1], 10), b = parseInt(t[2], 10);
    if (op === "QUBIT") {
      if (!(a >= 1 && a <= 10)) return fail("qubit の数は 1〜10 です");
      n = a; re = new Array(1 << n).fill(0); im = new Array(1 << n).fill(0); re[0] = 1;
      log.push("qubit " + n + " → |" + new Array(n + 1).join("0") + "⟩");
    } else if (!n) return fail("最初に qubit n を宣言してください");
    else if (G[op]) {
      if (!(a >= 0 && a < n)) return fail(op + ": 量子ビット " + t[1] + " は範囲外です");
      gate1(a, G[op]); log.push(op + " " + a);
    } else if (op === "CNOT") {
      if (!(a >= 0 && a < n && b >= 0 && b < n) || a === b) return fail("CNOT: 量子ビットの指定が不正です");
      var cb = 1 << (n - 1 - a), tb = 1 << (n - 1 - b);
      for (var i = 0; i < re.length; i++) if ((i & cb) && !(i & tb)) {
        var j = i | tb, x = re[i], y = im[i];
        re[i] = re[j]; im[i] = im[j]; re[j] = x; im[j] = y;
      }
      log.push("CNOT " + a + " " + b);
    } else if (op === "MEASURE") {
      var r = rng(), acc = 0, pick = re.length - 1;
      for (var s = 0; s < re.length; s++) { acc += re[s] * re[s] + im[s] * im[s]; if (r < acc) { pick = s; break; } }
      for (s = 0; s < re.length; s++) { re[s] = s === pick ? 1 : 0; im[s] = 0; }
      measured = ("0000000000" + pick.toString(2)).slice(-n);
      log.push("measure → |" + measured + "⟩");
    } else if (op === "STATE") log.push("state");
    else return fail("未知の命令: " + t[0]);
  }
  if (!n) return fail("qubit n を宣言してください");
  var amp = [];
  for (var q = 0; q < re.length; q++) amp.push({ ket: ("0000000000" + q.toString(2)).slice(-n), re: re[q], im: im[q], p: re[q] * re[q] + im[q] * im[q] });
  return { ok: true, n: n, amp: amp, measured: measured, log: log };
}
B.quantumRun = quantumRun;

/* ---- 自己注意 (self-attention): softmax(E·Eᵀ/√d) ---- */
function selfAttention(tokens, d) {
  d = d || 8;
  var E = tokens.map(function (t, pos) { var v = []; for (var j = 0; j < d; j++) v.push(Math.sin(strHash(t + "#" + j)) + 0.1 * Math.sin(pos / Math.pow(100, j / d))); return v; });
  return tokens.map(function (_, i) {
    var row = tokens.map(function (_, j) { var s = 0; for (var k = 0; k < d; k++) s += E[i][k] * E[j][k]; return s / Math.sqrt(d); });
    var mx = Math.max.apply(null, row), ex = row.map(function (x) { return Math.exp(x - mx); }), z = ex.reduce(function (a, b) { return a + b; }, 0);
    return ex.map(function (x) { return x / z; });
  });
}
B.selfAttention = selfAttention;

/* ---- A* 経路計画 ---- */
function astar(w, h, walls, start, goal) {
  function key(p) { return p[0] + "," + p[1]; }
  var open = [{ p: start, g: 0, f: 0 }], came = {}, g = {}, expanded = 0;
  g[key(start)] = 0;
  while (open.length) {
    open.sort(function (a, b) { return a.f - b.f || b.g - a.g; });
    var cur = open.shift();
    expanded++;
    if (cur.p[0] === goal[0] && cur.p[1] === goal[1]) {
      var path = [cur.p], k = key(cur.p);
      while (came[k]) { path.unshift(came[k]); k = key(came[k]); }
      return { path: path, expanded: expanded };
    }
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var q = [cur.p[0] + d[0], cur.p[1] + d[1]], qk = key(q);
      if (q[0] < 0 || q[1] < 0 || q[0] >= w || q[1] >= h || walls[qk]) return;
      var ng = cur.g + 1;
      if (g[qk] === undefined || ng < g[qk]) { g[qk] = ng; came[qk] = cur.p; open.push({ p: q, g: ng, f: ng + Math.abs(goal[0] - q[0]) + Math.abs(goal[1] - q[1]) }); }
    });
  }
  return { path: null, expanded: expanded };
}
B.astar = astar;

/* ---- 未知事前エンジン: 有理数の厳密計算による多項式恒等式の判定 ---- */
var prover = (function () {
  function gcd(a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function Q(n, d) { if (d === 0n) throw new Error("0 で割りました"); if (d < 0n) { n = -n; d = -d; } var g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; }
  function parse(src) {
    var toks = src.match(/\d+|[a-z]|[-+*/^%()]/gi) || [], i = 0;
    function atomStart(t) { return t !== undefined && (/^\d+$/.test(t) || /^[a-z]$/i.test(t) || t === "("); }
    function atom() {
      var t = toks[i++];
      if (t === undefined) throw new Error("式が途中で終わっています");
      if (t === "(") { var e = expr(); if (toks[i++] !== ")") throw new Error("閉じ括弧がありません"); return e; }
      if (t === "-") return { op: "neg", a: atom() };
      if (/^\d+$/.test(t)) return { num: BigInt(t) };
      if (/^[a-z]$/i.test(t)) return { v: t.toLowerCase() };
      throw new Error("解釈できない記号: " + t);
    }
    function pow() { var a = atom(); if (toks[i] === "^") { i++; return { op: "^", a: a, b: pow() }; } return a; }
    function term() {
      var a = pow();
      for (;;) {
        if (toks[i] === "*" || toks[i] === "/" || toks[i] === "%") { var o = toks[i++]; a = { op: o, a: a, b: pow() }; }
        else if (atomStart(toks[i])) a = { op: "*", a: a, b: pow() };           /* n(n+1) のような暗黙の積 */
        else return a;
      }
    }
    function expr() { var a = term(); while (toks[i] === "+" || toks[i] === "-") { var o = toks[i++]; a = { op: o, a: a, b: term() }; } return a; }
    var e = expr();
    if (i < toks.length) throw new Error("解釈できない記号: " + toks[i]);
    return e;
  }
  function ev(e, env) {
    if (e.num !== undefined) return Q(e.num, 1n);
    if (e.v) { if (env[e.v] === undefined) throw new Error("未知の変数 " + e.v); return Q(BigInt(env[e.v]), 1n); }
    var a = ev(e.a, env);
    if (e.op === "neg") return Q(-a.n, a.d);
    var b = ev(e.b, env);
    switch (e.op) {
      case "+": return Q(a.n * b.d + b.n * a.d, a.d * b.d);
      case "-": return Q(a.n * b.d - b.n * a.d, a.d * b.d);
      case "*": return Q(a.n * b.n, a.d * b.d);
      case "/": return Q(a.n * b.d, a.d * b.n);
      case "%": if (a.d !== 1n || b.d !== 1n || b.n === 0n) throw new Error("% は整数のみ"); return Q(((a.n % b.n) + b.n) % b.n, 1n);
      case "^": if (b.d !== 1n || b.n < 0n || b.n > 24n) throw new Error("指数は 0〜24 の整数のみ"); return Q(a.n ** b.n, a.d ** b.n);
    }
    throw new Error("未知の演算");
  }
  function deg(e) {                          /* 構文上の次数の上界 (多項式でなければ Infinity) */
    if (e.num !== undefined) return 0;
    if (e.v) return 1;
    if (e.op === "neg") return deg(e.a);
    var a = deg(e.a), b = deg(e.b);
    if (e.op === "+" || e.op === "-") return Math.max(a, b);
    if (e.op === "*") return a + b;
    if (e.op === "/") return b === 0 ? a : Infinity;
    if (e.op === "^") return b === 0 && e.b.num !== undefined ? a * Number(e.b.num) : Infinity;
    return Infinity;
  }
  function clean(s) { return s.replace(/[×·]/g, "*").replace(/[÷]/g, "/").replace(/[^0-9a-z+\-*/^%() ]/gi, " ").trim(); }
  function check(claim) {
    var m = /(sum|Σ|∑|和)?([^=]*)=+([^=]+)$/i.exec(claim);
    if (!m) return { verdict: "invalid", note: "「sum k = n(n+1)/2」や「(n+1)^2 = n^2+2n+1」の形で入力してください" };
    var isSum = !!m[1], L, R;
    try { L = parse(clean(m[2])); R = parse(clean(m[3])); }
    catch (e) { return { verdict: "invalid", note: e.message }; }
    var d = isSum ? Math.max(deg(L) + 1, deg(R)) : Math.max(deg(L), deg(R));
    var N = isFinite(d) ? Math.max(d + 2, 40) : 200, n, k;
    try {
      for (n = 0; n <= N; n++) {
        var l;
        if (isSum) { l = Q(0n, 1n); for (k = 1; k <= n; k++) { var t = ev(L, { k: k, n: n }); l = Q(l.n * t.d + t.n * l.d, l.d * t.d); } }
        else l = ev(L, { n: n, k: n });
        var r = ev(R, { n: n, k: n });
        if (l.n !== r.n || l.d !== r.d) return { verdict: "refuted", n: n, lhs: l.n + (l.d === 1n ? "" : "/" + l.d), rhs: r.n + (r.d === 1n ? "" : "/" + r.d), checked: n + 1, sum: isSum };
      }
    } catch (e) { return { verdict: "invalid", note: e.message + " (n=" + n + ")" }; }
    if (isFinite(d)) return { verdict: "proved", degree: d, checked: N + 1, sum: isSum };
    return { verdict: "open", checked: N + 1, sum: isSum };
  }
  return { check: check, parse: parse };
})();
B.prover = prover;

/* ---- システムの定義 (1〜16) ---- */
var APPS = /*APPS*/[];                              /* apps.json (tools/build.js が埋め込む) */
B.apps = APPS;
var NOTE = ["F", "G", "A♭", "B♭", "C", "D♭", "E♭"];
function num(text, re, dflt) { var m = re.exec(text); return m ? parseFloat(m[1]) : dflt; }
var STATIONS = [
  ["NHKラジオ第1", "AM", "594 kHz"], ["NHKラジオ第2", "AM", "693 kHz"], ["AFN Tokyo", "AM", "810 kHz"], ["TBSラジオ", "AM", "954 kHz / FM 90.5 MHz"],
  ["文化放送", "AM", "1134 kHz / FM 91.6 MHz"], ["ニッポン放送", "AM", "1242 kHz / FM 93.0 MHz"], ["ラジオ日本", "AM", "1422 kHz"],
  ["TOKYO FM", "FM", "80.0 MHz"], ["J-WAVE", "FM", "81.3 MHz"], ["NHK-FM", "FM", "82.5 MHz"], ["InterFM", "FM", "89.7 MHz"],
  ["NHK総合", "TV", "リモコン 1"], ["NHK Eテレ", "TV", "リモコン 2"], ["日本テレビ", "TV", "リモコン 4"], ["テレビ朝日", "TV", "リモコン 5"],
  ["TBSテレビ", "TV", "リモコン 6"], ["テレビ東京", "TV", "リモコン 7"], ["フジテレビ", "TV", "リモコン 8"], ["TOKYO MX", "TV", "リモコン 9"]
];
var SCAFFOLDS = [[/ブログ|記事|blog/i, "Post", "title:string body:text"], [/顧客|会員|customer/i, "Customer", "name:string email:string"],
  [/商品|在庫|product/i, "Product", "name:string price:integer"], [/タスク|todo|やること/i, "Task", "title:string done:boolean"]];
var WIDGETS = [[/ラベル|label/i, "label", "Label"], [/入力|テキスト欄|edit|名前/i, "edit", "Edit"], [/メモ|複数行|memo/i, "memo", "Memo"],
  [/チェック|check/i, "checkbox", "CheckBox"], [/リスト|一覧|list/i, "list", "ListBox"], [/ボタン|button/i, "button", "Button"]];

var SYSTEMS = [
  { id: "kernel", icon: "🫀", name: "BadaGPT カーネル", dir: "bada_vm_pro", kw: ["update", "upgrade", "更新", "ステータス", "カーネル", "ヘルプ", "help", "使い方"],
    metaphor: { vehicle: ["心臓", "鼓動"], tenor: "OS カーネル", ground: "止まれば全体が止まり、全身 (全システム) に更新を送り出す" },
    example: "システムを update して",
    run: function (text, ctx) {
      var up = /update|upgrade|更新/i.test(text);
      if (up) { ctx.versions = (ctx.versions || 0) + 1; ctx.net.fact(["kernel-update", "rev" + ctx.versions]); }
      return { text: up ? SYSTEMS.length + " システムを rev" + ctx.versions + " へ更新し、台帳に kernel-update を刻みました。" : "Bada GUI GPT「" + B.CODENAME + "」稼働中。BadaMostik に " + SYSTEMS.length + " システムが接続されています。話しかける・🎙 音声・🧠 思考入力のどれでも呼び出せます。",
        gui: { type: "table", header: ["", "システム", "由来", "呼び出し例"], rows: SYSTEMS.map(function (s) { return [s.icon, s.name, s.dir, s.example]; }) } };
    } },
  { id: "dojo", icon: "⛩", name: "BadaGPT 道場", dir: "bada_gpt_dojo", kw: ["道場", "パイプライン", "開示", "トークン", "tokenize", "技"],
    metaphor: { vehicle: ["道場", "稽古", "印可"], tenor: "応答パイプラインの開示", ground: "技は隠さず型として見せ、繰り返して身につける" },
    example: "パイプラインを開示して",
    run: function (text) {
      var toks = gptTokenize(text), sc = routeScores(text).slice(0, 5);
      return { text: "この依頼を " + toks.length + " トークンに刻み、意図スコアを計算しました。六段階: トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答。",
        gui: { type: "bars", unit: "点", items: sc.map(function (s) { return { label: s.sys.icon + " " + s.sys.name, value: s.score }; }) }, extra: "トークン: " + toks.join(" ｜ ") };
    } },
  { id: "asobi", icon: "🜂", name: "Bada 遊", dir: "bada_asobi", kw: ["遊", "あそび", "θ", "theta", "違反", "play"],
    metaphor: { vehicle: ["円環", "遊び", "ハンドルの遊び"], tenor: "規則から外れる部分回転 θ", ground: "遊びが零の機械は焼き付き、円環の内側でだけ規則は停止する" },
    example: "遊び θ=0.5π",
    run: function (text) {
      var pi = /([\d.]+)\s*π/.exec(text), th = pi ? parseFloat(pi[1]) * Math.PI : num(text, /(?:θ|theta)\s*=?\s*([\d.]+)/i, 0.5 * Math.PI);
      var max = 0.85 * Math.PI, clamped = th > max;
      if (clamped) th = max;
      var pv = Math.pow(Math.sin(th / 2), 2);
      return { text: "|Φ(θ)⟩ = cos(θ/2)|順⟩ − i·sin(θ/2)|違⟩、θ = " + r4(th / Math.PI) + "π。" + (clamped ? "θ は上限 0.85π に制限しました (考えは行為に到達しません)。" : "θ=0 は遵守、θ=π は行為、そのあいだが「考え」であり「遊び」です。"),
        gui: { type: "bars", unit: "", max: 1, items: [{ label: "|順⟩ 遵守", value: r4(1 - pv) }, { label: "|違⟩ 違反の振幅²", value: r4(pv) }] }, theta: th, clamped: clamped };
    } },
  { id: "quantos", icon: "🌊", name: "Bada QuantOS", dir: "bada_quantos", kw: ["quantos", "スケジュール", "スケジューラ", "プロセス", "重ね合わせ"],
    metaphor: { vehicle: ["海", "波", "潮"], tenor: "重ね合わせスケジューラ", ground: "Bada (바다) は海。波は観測されるまでひとつに決まらない" },
    example: "量子の海でスケジュールして",
    run: function (text, ctx) {
      var sc = routeScores(text), z = 0;
      sc.forEach(function (s) { s.w = s.score + 1; z += s.w; });
      var r = (ctx.rng || B.rng)(), acc = 0, pick = sc[sc.length - 1];
      for (var i = 0; i < sc.length; i++) { acc += sc[i].w / z; if (r < acc) { pick = sc[i]; break; } }
      return { text: SYSTEMS.length + " プロセスを振幅 √p の重ね合わせに置き、観測しました → " + pick.sys.icon + " " + pick.sys.name + " が実行権を得ます。",
        gui: { type: "bars", unit: "", max: 1, items: sc.slice(0, 6).map(function (s) { return { label: s.sys.icon + " " + s.sys.name, value: r4(s.w / z) }; }) }, picked: pick.sys.id };
    } },
  { id: "quantum", icon: "⚛", name: "量子 Bada 実行系", dir: "bada_gui_ide", kw: ["qubit", "量子ビット", "ベル", "bell", "ghz", "cnot", "もつれ", "測定", "measure"],
    metaphor: { vehicle: ["糸", "絆", "双子"], tenor: "量子もつれ (Bell 状態)", ground: "離れていても片方を見れば他方が決まる" },
    example: "ベル状態を作って",
    run: function (text, ctx) {
      var prog = /qubit\s*\(?\s*\d/i.test(text) ? text.slice(text.search(/qubit/i)) : /ghz/i.test(text) ? "qubit 3\nH 0\nCNOT 0 1\nCNOT 1 2" : "qubit 2\nH 0\nCNOT 0 1";
      var q = quantumRun(prog, ctx.rng);
      if (!q.ok) return { text: "量子 Bada エラー: " + q.error, gui: { type: "code", text: prog } };
      return { text: "実行しました: " + q.log.join(" → ") + (q.measured ? "。" : "。禁制状態の振幅は厳密に 0 のままです。"),
        gui: { type: "bars", unit: "", max: 1, items: q.amp.filter(function (a) { return q.amp.length <= 8 || a.p > 1e-12; }).map(function (a) { return { label: "|" + a.ket + "⟩", value: r4(a.p) }; }) }, quantum: q };
    } },
  { id: "rails", icon: "🛤", name: "Bada on Rails", dir: "bada_vm_pro", kw: ["rails", "scaffold", "crud", "アプリを作", "ブログ", "モデル"],
    metaphor: { vehicle: ["線路", "レール", "列車"], tenor: "scaffold による CRUD 生成", ground: "敷かれた線路の上なら、考えずに目的地へ着く" },
    example: "ブログのアプリを scaffold して",
    run: function (text) {
      var m = /scaffold\s+([A-Z]\w*)((?:\s+\w+:\w+)+)/.exec(text), name, fields;
      if (m) { name = m[1]; fields = m[2].trim(); }
      else { var hit = SCAFFOLDS.filter(function (s) { return s[0].test(text); })[0]; name = hit ? hit[1] : "Item"; fields = hit ? hit[2] : "name:string"; }
      var fs = fields.split(/\s+/).map(function (f) { return f.split(":"); }), low = name.toLowerCase(), pl = low + "s";
      var code = "$ bada rails scaffold " + name + " " + fields + "\n\n# db/migrate/create_" + pl + ".bada\ncreate_table :" + pl + " {\n" +
        fs.map(function (f) { return "    " + f[1] + " :" + f[0]; }).join("\n") + "\n}\n\n# app/models/" + low + ".bada\nclass " + name + " < BadaRecord {\n" +
        fs.map(function (f) { return "    validates :" + f[0] + ", presence: true"; }).join("\n") + "\n}\n\n# app/controllers/" + pl + "_controller.bada\nclass " + name + "sController {\n" +
        ["index", "show", "new", "create", "edit", "update", "destroy"].map(function (a) { return "    def " + a + "() { render(\"" + pl + "/" + a + "\") }"; }).join("\n") +
        "\n}\n\n# config/routes.bada\nresources :" + pl + "\n";
      return { text: name + " の scaffold を生成しました (" + fs.length + " フィールド、CRUD 7 アクション)。", gui: { type: "code", text: code }, resource: name, fields: fs };
    } },
  { id: "transformer", icon: "👁", name: "トランスフォーマー・スタジオ", dir: "bada_vm_pro", kw: ["attention", "自己注意", "注意", "トランスフォーマー", "transformer", "アテンション"],
    metaphor: { vehicle: ["まなざし", "視線"], tenor: "self-attention", ground: "どの言葉がどの言葉を見つめているかが意味を決める" },
    example: "自己注意を見せて: 海は量子の波である",
    run: function (text) {
      var body = text.indexOf(":") >= 0 || text.indexOf("：") >= 0 ? text.split(/[:：]/).slice(1).join(":") : text;
      var toks = gptTokenize(body).slice(0, 9);
      if (toks.length < 2) toks = gptTokenize("海は量子の波である");
      var A = selfAttention(toks);
      return { text: toks.length + " トークンの self-attention softmax(E·Eᵀ/√d) を順伝播しました。各行の合計は 1 です。", gui: { type: "matrix", labels: toks, m: A.map(function (r) { return r.map(r4); }) }, attention: A };
    } },
  { id: "zoneshield", icon: "🛡", name: "ZoneShield", dir: "bada_gui_ide", kw: ["封緘", "開封", "暗号", "スキャン", "scan", "zone", "ゾーン", "復号", "セキュリティ"],
    metaphor: { vehicle: ["結び目", "盾", "封筒"], tenor: "Jones 多項式鍵 AEAD", ground: "ほどき方を知る者だけが開けられ、切れば必ず跡が残る" },
    example: "「虹の橋で会おう」を封緘して",
    run: function (text, ctx) {
      var net = ctx.net, host = (/zone:\/\/([^/\s]+)/.exec(text) || [])[1] || "url.or.jp", j = text.indexOf("{");
      if (/開封|復号|open/i.test(text) && j >= 0) {
        var env;
        try { env = JSON.parse(text.slice(j, text.lastIndexOf("}") + 1)); } catch (e) { return { text: "封筒 JSON を解釈できません。" }; }
        var o = net.open(env);
        return { text: o.ok ? "AEAD タグ検証 OK。開封しました: 「" + o.text + "」" : o.status + " zone-guard-reject — 改ざん、または結び目 (鍵) が違います。平文は出しません。", opened: o };
      }
      if (/スキャン|scan/i.test(text)) {
        var s = net.scan();
        return { text: "公開中の " + s.rows.length + " レコードを Jones-AEAD で再検証: 不正 " + s.bad + " 件。改ざん検知の自己テスト (1 ユニット反転 → 409): " + (s.selfTest ? "合格" : "不合格") + "。",
          gui: { type: "table", header: ["zone URL", "検証"], rows: s.rows.slice(-12) }, scan: s };
      }
      var q = /「([^」]+)」/.exec(text), plain = q ? q[1] : text.replace(/を?封緘(して|する)?|暗号化?(して)?/g, "").trim() || "Bifröst";
      var envl = net.seal(host, plain);
      return { text: "zone://" + host + " の結び目鍵 (Jones 鍵 " + zoneKey(host) + ") で封緘しました。封筒 JSON を「開封」と一緒に貼ると検証して開けます。", gui: { type: "code", text: JSON.stringify(envl) }, envelope: envl };
    } },
  { id: "al", icon: "⚔", name: "Laevateinn「アル」", dir: "laevateinn", kw: ["経路", "ルート", "道順", "a*", "走行", "アル", "ナビ"],
    metaphor: { vehicle: ["剣", "レーヴァテイン"], tenor: "A* 経路計画", ground: "迷いを一太刀で切り開き、最短の道だけを残す" },
    example: "経路を計画して",
    run: function (text) {
      var w = 14, h = 8, res, walls, tries = 0, rng = makeRng(strHash(text));
      do {
        walls = {};
        for (var i = 0; i < 26 - tries * 4; i++) { var x = Math.floor(rng() * w), y = Math.floor(rng() * h); if ((x || y) && !(x === w - 1 && y === h - 1)) walls[x + "," + y] = 1; }
        res = astar(w, h, walls, [0, 0], [w - 1, h - 1]);
      } while (!res.path && ++tries < 6);
      return { text: res.path ? "A* で経路を確定しました: " + (res.path.length - 1) + " 手、展開ノード " + res.expanded + "。" : "経路が見つかりませんでした。",
        gui: { type: "grid", w: w, h: h, walls: Object.keys(walls), path: res.path || [] }, route: res };
    } },
  { id: "mimir", icon: "🕶", name: "Mimir", dir: "mimir", kw: ["光路差", "相対論", "ローレンツ", "ドップラー", "光行差", "ar", "γ"],
    metaphor: { vehicle: ["泉", "知恵の泉", "片目"], tenor: "相対論的光路差の反射", ground: "片目を差し出して覗いた泉が、見えないものを映す" },
    example: "光路差を計算して 0.6c n=1.5 d=500 30度",
    run: function (text) {
      var be = Math.min(0.999, num(text, /(0?\.\d+)\s*c/i, 0.6)), n = num(text, /n\s*=\s*([\d.]+)/, 1.5), d = num(text, /d\s*=\s*([\d.]+)/, 500), th = num(text, /(\d+(?:\.\d+)?)\s*(?:°|度)/, 30) * Math.PI / 180;
      var g = 1 / Math.sqrt(1 - be * be), dop = Math.sqrt((1 + be) / (1 - be)), ab = Math.acos((Math.cos(th) + be) / (1 + be * Math.cos(th))), tt = Math.asin(Math.sin(th) / n), delta = 2 * n * d * Math.cos(tt);
      return { text: "β=" + be + " の系で、薄膜 (n=" + n + ", d=" + d + " nm, 入射 " + r4(th * 180 / Math.PI) + "°) の光路差 Δ = 2nd·cosθt を計算しました。",
        gui: { type: "kv", pairs: [["ローレンツ因子 γ", r4(g)], ["相対論的ドップラー (接近)", r4(dop)], ["光行差後の角度", r4(ab * 180 / Math.PI) + "°"], ["屈折角 θt", r4(tt * 180 / Math.PI) + "°"], ["光路差 Δ", r4(delta) + " nm"], ["干渉輝度 cos²(πΔ/λ), λ=550 nm", r4(Math.pow(Math.cos(Math.PI * delta / 550), 2))]] },
        gamma: g, delta: delta };
    } },
  { id: "clearcast", icon: "🔑", name: "クリアキャスト東京", dir: "clearcast_tokyo", kw: ["ラジオ", "テレビ", "放送", "周波数", "チャンネル", "局"],
    metaphor: { vehicle: ["鍵", "澄んだ空"], tenor: "雑音のない受信", ground: "合う鍵を差せば、雑音の扉の向こうの声だけが届く" },
    example: "東京のラジオ局一覧",
    run: function (text) {
      var rows = STATIONS.filter(function (s) { return text.indexOf(s[0]) >= 0; });
      if (!rows.length) rows = STATIONS.filter(function (s) { return /テレビ/.test(text) ? s[1] === "TV" : /ラジオ/.test(text) ? s[1] !== "TV" : true; });
      return { text: "東京の放送局 " + rows.length + " 件の選局表です (受信そのものは行いません)。", gui: { type: "table", header: ["局", "種別", "周波数 / リモコン"], rows: rows } };
    } },
  { id: "soundfilm", icon: "🎬", name: "Bada SoundFilm", dir: "mp3_to_video", kw: ["映像", "動画", "フィルム", "絵コンテ", "mp3", "映画"],
    metaphor: { vehicle: ["フィルム", "銀幕"], tenor: "音から映像への変換", ground: "音は時間の帯であり、帯はコマに切れば絵になる" },
    example: "この文章を映像にして: 海が鳴る。虹が架かる。橋を渡る。",
    run: function (text) {
      var body = text.indexOf(":") >= 0 || text.indexOf("：") >= 0 ? text.split(/[:：]/).slice(1).join(":") : text;
      var t = 0, rows = body.split(/[。.!?！？\n]+/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s, i) {
        var dur = Math.max(2, Math.round(s.length * 0.25 * 10) / 10), row = [String(i + 1), s, r4(t) + " s", dur + " s", String(Math.round(dur * 30))];
        t += dur; return row;
      });
      return { text: rows.length + " シーン、合計 " + r4(t) + " 秒 (30 fps) の絵コンテを組みました。", gui: { type: "table", header: ["#", "シーン", "開始", "長さ", "コマ数"], rows: rows }, total: t };
    } },
  { id: "requiem", icon: "🕯", name: "Requiem", dir: "requiem", kw: ["レクイエム", "requiem", "鎮魂", "フーガ", "奏で", "旋律", "音楽"],
    metaphor: { vehicle: ["祈り", "灯", "涙"], tenor: "ヘ短調の旋律", ground: "失われたものに形を与え、終止で静けさに還す" },
    example: "レクイエムを奏でて",
    run: function (text) {
      var rng = makeRng(strHash(text)), deg = 0, notes = [];
      for (var i = 0; i < 11; i++) {
        var oct = Math.floor(deg / 7), midi = 65 + [0, 2, 3, 5, 7, 8, 10][((deg % 7) + 7) % 7] + 12 * oct;
        notes.push({ name: NOTE[((deg % 7) + 7) % 7], midi: midi, freq: r4(440 * Math.pow(2, (midi - 69) / 12)), dur: rng() < 0.3 ? 1 : 0.5 });
        deg = Math.max(-3, Math.min(8, deg + [-2, -1, -1, 1, 1, 2][Math.floor(rng() * 6)]));
      }
      notes.push({ name: "F", midi: 65, freq: r4(440 * Math.pow(2, -4 / 12)), dur: 2 });
      return { text: "ヘ短調の動機を 12 音で書きました。主音 F で終止します。▶ で再生できます。", gui: { type: "notes", notes: notes }, notes: notes };
    } },
  { id: "hologram", icon: "🪞", name: "Hologram Display", dir: "bada_webos/hologram", kw: ["ホログラム", "hologram", "空中像", "浮か", "映して", "投影"],
    metaphor: { vehicle: ["鏡", "蜃気楼", "幻"], tenor: "空中に浮く像", ground: "そこに無いものが、視差だけで在るように見える" },
    example: "ホログラムに BADA を映して",
    run: function (text) {
      var q = /「([^」]+)」/.exec(text) || /([A-Za-z0-9]{2,})/.exec(text.replace(/hologram/i, "")), word = q ? q[1] : "BADA", ang = 20 * Math.PI / 180;
      var layers = [0, 12, 24].map(function (d, i) { return { depth: d, dx: r4(d * Math.tan(ang)), alpha: [1, 0.55, 0.28][i] }; });
      return { text: "「" + word + "」を奥行き 0 / 12 / 24 mm の 3 層に置き、視角 20° の視差 Δx = d·tanθ で浮かせました (画面上の表現です)。", gui: { type: "holo", word: word, layers: layers }, layers: layers };
    } },
  { id: "forge", icon: "🔨", name: "Bada GUI IDE / C++Builder", dir: "cpp_builder", kw: ["フォーム", "form", "ボタン", "gui", "画面", "ウィンドウ", "入力欄", "部品"],
    metaphor: { vehicle: ["鍛冶", "錬成", "窓"], tenor: "言葉からの GUI 生成", ground: "熱い言葉を叩いて、手で触れられる形に鍛える" },
    example: "ボタンと入力欄のある「挨拶」フォームを作って",
    run: function (text) {
      var title = (/「([^」]+)」/.exec(text) || [])[1] || "Form1", cnt = {}, ws = [];
      WIDGETS.forEach(function (w) { if (w[0].test(text)) { cnt[w[2]] = (cnt[w[2]] || 0) + 1; ws.push({ type: w[1], name: w[2] + cnt[w[2]], caption: w[2] + cnt[w[2]] }); } });
      if (!ws.length) ws = [{ type: "label", name: "Label1", caption: "Label1" }, { type: "edit", name: "Edit1", caption: "Edit1" }, { type: "button", name: "Button1", caption: "Button1" }];
      var dfm = "object Form1: TForm1\n  Caption = '" + title + "'\n" + ws.map(function (w, i) { return "  object " + w.name + ": T" + w.name.replace(/\d+$/, "") + "\n    Left = 16\n    Top = " + (16 + i * 40) + "\n    Caption = '" + w.caption + "'\n  end"; }).join("\n") + "\nend\n";
      return { text: "「" + title + "」フォームを錬成しました (部品 " + ws.length + " 個)。下の窓は実際に操作できます。", gui: { type: "form", title: title, widgets: ws, dfm: dfm }, widgets: ws };
    } },
  { id: "prover", icon: "🔮", name: "未知事前エンジン", dir: "bada_ruby", kw: ["証明", "反証", "命題", "prove", "恒等式", "sum", "Σ"],
    metaphor: { vehicle: ["予言", "天秤"], tenor: "健全な証明 / 反証 / 未解決の判定", ground: "言い当てるのでなく、量れるものだけを量って告げる" },
    example: "sum k^2 = n(n+1)(2n+1)/6 を証明して",
    run: function (text) {
      var claim = /=/.test(text) ? text.replace(/を?(証明|反証|判定|検証)(して|する|せよ)?.*$/, "") : "sum k = n(n+1)/2", r = prover.check(claim);
      var msg = r.verdict === "proved" ? "証明: 両辺は次数 ≤ " + r.degree + " の多項式で、n = 0…" + (r.checked - 1) + " の " + r.checked + " 点 (> 次数+1) で厳密に一致。多項式恒等式として成立します。"
        : r.verdict === "refuted" ? "反証: n = " + r.n + " で 左辺 " + r.lhs + " ≠ 右辺 " + r.rhs + "。"
        : r.verdict === "open" ? "未解決: 多項式の範囲外のため証明はできません。n ≤ " + (r.checked - 1) + " では一致 (経験的証拠のみ)。"
        : "判定不能: " + r.note;
      return { text: "命題「" + claim.trim() + "」 — " + msg, proof: r };
    } }
];
/* 17〜20: この Bifröst で加わった 4 システム (実体は omega.js / FileMaker / apps.json) */
SYSTEMS.push(
  { id: "telepathy", icon: "🧠", name: "Ω-Telepathy", dir: "bada_gui_gpt", kw: ["思考入力", "テレパシー", "telepathy", "赤外線", "熱流体", "体温"],
    metaphor: { vehicle: ["ぬくもり", "熱"], tenor: "熱流体シミュレーションによる間接推定", ground: "触れずに、表に出たぬくもりの形から内側を推し量る" },
    example: "「けいろ」を思考入力して",
    run: function (text, ctx) {
      var word = (/「([^」]+)」/.exec(text) || [])[1] || "うみ", t = B.omega.transmit(word, { noise: 0.05, rng: ctx.rng });
      var hit = t.symbols.filter(function (s) { return s.intent === s.decoded; }).length;
      return { text: "模擬被験者の意図「" + word + "」を熱流体で符号化し、模擬赤外線カメラ (NETD 0.05 K) の観測から「" + t.decoded + "」と復号しました (" + hit + "/" + t.symbols.length + " 文字一致)。シミュレーションであり、実際の思考は読みません。",
        gui: { type: "table", header: ["意図", "復号", "事後確率", "Jones 多項式 (観測)", "位相検証"], rows: t.symbols.filter(function (s) { return !s.skipped; }).map(function (s) { return [s.intent, s.decoded, s.post[0].p, s.jones.text, s.verified ? "✓" : "未検証"]; }) }, decoded: t.decoded };
    } },
  { id: "topo", icon: "🪢", name: "位相量子回路", dir: "bada_gui_gpt", kw: ["組みひも", "結び目の回路", "jones", "ジョーンズ", "三葉", "8の字", "8 の字", "yang", "braid"],
    metaphor: { vehicle: ["編み物", "三つ編み"], tenor: "組みひもを量子ゲートとして実行", ground: "糸の上下の順だけが意味を持ち、ほどけない模様が計算になる" },
    example: "三葉結び目を量子回路にして",
    run: function (text) {
      var nums = (text.match(/-?\d+/g) || []).map(Number).filter(function (g) { return g !== 0 && Math.abs(g) <= 4; });
      var k = /8\s*の字|figure/i.test(text) ? B.topo.knots[3] : /ホップ|hopf/i.test(text) ? B.topo.knots[1] : /ボロミアン|borrom/i.test(text) ? B.topo.knots[4] : B.topo.knots[2];
      var word = nums.length >= 2 ? nums.slice(0, 14) : k.word, n = nums.length >= 2 ? 0 : k.n, j = B.math.jones(word, n), c = B.topo.braidCircuit(word, n);
      return { text: (nums.length >= 2 ? "組みひも" : k.name) + " [" + j.word.join(" ") + "] の Jones 多項式は V(t) = " + j.text + "。同じ組みひもを Yang–Baxter ゲート R の回路 (" + c.n + " 量子ビット) として実行しました。",
        gui: { type: "bars", unit: "", max: 1, items: c.probs.filter(function (p) { return p.p > 0; }).map(function (p) { return { label: "|" + p.ket + "⟩", value: p.p }; }) }, jones: j.text };
    } },
  { id: "filemaker", icon: "📁", name: "Bada FileMaker", dir: "bada_gui_gpt", kw: ["変換", "convert", "ファイル形式", "パスを", "csv", "yaml", "plist", "toml"],
    metaphor: { vehicle: ["通訳", "翻訳"], tenor: "OS 間ファイル形式の相互変換", ground: "同じ中身を、相手の国の言葉に移し替える" },
    example: "C:\\Users\\bada\\memo.txt を変換して",
    run: function (text) {
      var m = /([A-Za-z]:\\[^\s「」]+|\\\\[^\s「」]+|file:\/\/[^\s「」]+|\/(?:mnt|home|usr|etc|opt)\/[^\s「」]+)/.exec(text), td = new TextDecoder();
      if (m) {
        var from = /^file:/i.test(m[1]) ? "path-url" : m[1][0] === "/" ? "path-posix" : "path-win";
        return { text: "パス「" + m[1] + "」を 3 つの OS 表記に変換しました。",
          gui: { type: "kv", pairs: [["Windows", td.decode(fm.convert(m[1], from, "path-win")).trim()], ["Linux / macOS / WSL", td.decode(fm.convert(m[1], from, "path-posix")).trim()], ["file:// URL", td.decode(fm.convert(m[1], from, "path-url")).trim()]] } };
      }
      var to = (/(yaml|toml|plist|json|ini|csv|tsv)\s*(?:に|へ|形式)/i.exec(text) || [])[1], body = text.indexOf(":") >= 0 || text.indexOf("：") >= 0 ? text.split(/[:：]/).slice(1).join(":").trim() : "";
      if (to && body) {
        to = to.toLowerCase();
        var src = fm.detect("", body);
        try { return { text: fm.byId[src].name + " → " + fm.byId[to].name + " に変換しました。", gui: { type: "code", text: fm.decode(fm.convert(body, src, to)) } }; }
        catch (e) { return { text: "変換できませんでした: " + e.message }; }
      }
      return { text: fm.formats.length + " 形式を相互変換できます。ファイルそのものは 📁 FileMaker の画面にドロップしてください。chat では「C:\\… を変換して」や「yaml に: a,b⏎1,2」のように使えます。",
        gui: { type: "table", header: ["形式", "主な OS"], rows: fm.formats.map(function (f) { return [f.name, f.os]; }) } };
    } },
  { id: "asgard", icon: "🏛", name: "Asgard ランチャー", dir: "badaos-iso", kw: ["アプリ一覧", "ランチャー", "launch", "asgard"],
    metaphor: { vehicle: ["門", "広間"], tenor: "全 Bada アプリの起動", ground: "橋を渡った先の広間に、すべての館の扉が並ぶ" },
    example: "Mimir を開いて",
    run: function (text) {
      var low = text.toLowerCase(), hits = APPS.filter(function (a) { return low.indexOf(a.name.toLowerCase().replace(/「.*$/, "")) >= 0 || low.indexOf(a.id.replace(/_/g, " ")) >= 0 || low.indexOf(a.id) >= 0; });
      if (!hits.length) return { text: "Asgard には " + APPS.length + " 本の Bada アプリが並んでいます。「Mimir を開いて」のように名前で呼べます。", gui: { type: "table", header: ["", "アプリ", "分類"], rows: APPS.map(function (a) { return [a.icon, a.name, a.group]; }) } };
      return { text: hits.map(function (a) { return a.icon + " " + a.name; }).join("、") + " の扉です。", gui: { type: "apps", ids: hits.slice(0, 4).map(function (a) { return a.id; }) }, apps: hits };
    } }
);
var SYS_BY_ID = {};
SYSTEMS.forEach(function (s) { SYS_BY_ID[s.id] = s; });

function routeScores(text) {
  var low = String(text).toLowerCase();
  return SYSTEMS.map(function (s, i) {
    var score = 0;
    if (low.indexOf("@" + s.id) >= 0 || low.indexOf(s.name.toLowerCase()) >= 0) score += 20;
    s.kw.forEach(function (k) { if (low.indexOf(k.toLowerCase()) >= 0) score += 5; });
    s.metaphor.vehicle.forEach(function (v) { if (low.indexOf(v) >= 0) score += 2; });      /* 隠喩は弱い手がかり */
    if (s.boost) score += s.boost(String(text));                                           /* システムが自分で判断する手がかり (ソースコードの形など) */
    if (s.id === "asgard" && /を\s*(?:開いて|開く|開け|起動)|launch/i.test(low)) score += 30;              /* 「〜を開いて」はアプリ名より優先 */
    return { sys: s, score: score, i: i };
  }).sort(function (a, b) { return b.score - a.score || a.i - b.i; });
}
/* BadaGPT パイプライン: トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答 */
function ask(text, ctx) {
  ctx = ctx || {};
  if (!ctx.net) ctx.net = new Net(PEERS);
  var toks = gptTokenize(text), sc = routeScores(text), hit = sc[0].score > 0, best = hit ? sc[0].sys : (SYS_BY_ID.xp || SYS_BY_ID.kernel);   /* 当たりなし → Bada XP の鍵なしエンジン */
  ctx.fallback = !hit;
  var veh = metaphorInterpret(text).filter(function (m) { return m.sys === best.id; });
  var trace = [["トークン化", toks.length + " トークン"], ["意図解析", best.name + " (スコア " + sc[0].score + ")" + (veh.length ? " — 隠喩「" + veh[0].vehicle + "」経由" : "")],
               ["計画", best.dir + " の実行系を呼び出す"]];
  var out;
  try { out = best.run(text, ctx); }
  catch (e) { out = { text: "実行時エラー: " + e.message }; }
  trace.push(["生成", out.gui ? "GUI 部品 " + out.gui.type : "テキスト"]);
  var ok = typeof out.text === "string" && out.text.length > 0;
  trace.push(["検証", ok ? "応答あり・形式 OK" : "応答が空 → 既定文に修正"]);
  if (!ok) out.text = "応答を生成できませんでした。";
  trace.push(["応答", "zone://chat.or.jp へ封緘して送信"]);
  out.sys = best.id; out.trace = trace;
  return out;
}
var PEERS = ["あなた", "bifrost"].concat(SYSTEMS.map(function (s) { return s.id; }));
B.mostik = { systems: SYSTEMS, byId: SYS_BY_ID, scores: routeScores, ask: ask, peers: PEERS };

/* ====================================================================
 * 5. 隠喩 — これまでのアプリの「A は B である」
 * ==================================================================== */
function metaphorInterpret(text) {
  var out = [];
  SYSTEMS.forEach(function (s) {
    s.metaphor.vehicle.forEach(function (v) {
      if (String(text).indexOf(v) >= 0) out.push({ vehicle: v, sys: s.id, name: s.name, tenor: s.metaphor.tenor, ground: s.metaphor.ground });
    });
  });
  return out.sort(function (a, b) { return b.vehicle.length - a.vehicle.length; });
}
function metaphorCompose(a, b) {
  var A = SYS_BY_ID[a], C = SYS_BY_ID[b];
  if (!A || !C) return null;
  return { text: "「" + A.name + "」は" + C.metaphor.vehicle[0] + "である。", reading: A.metaphor.tenor + " を、" + C.name + " の喩え「" + C.metaphor.vehicle[0] + "」で読む — " + C.metaphor.ground + "。",
           from: A.metaphor.vehicle[0], to: C.metaphor.vehicle[0] };
}
B.metaphor = { interpret: metaphorInterpret, compose: metaphorCompose,
  self: { vehicle: "虹の橋", tenor: "Bada GUI GPT (全システムの結合)", ground: "離れた世界 (チャット・ファイル・20 システムと Bada XP と Bada XP GPT・声・思考) を一本の橋で結ぶ" } };

/* ====================================================================
 * 6. 音声認識 — 合い言葉の照合 (認識そのものはブラウザーの Web Speech API)
 * ==================================================================== */
function levenshtein(a, b) {
  var prev = [], i, j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    var cur = [i];
    for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function kata2hira(s) { return String(s).replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
function vnorm(s) { return kata2hira(s).replace(/[\s、。,.!?！？「」]/g, "").toLowerCase(); }
var PASSPHRASES = [
  { phrase: "ひらけバダ", alt: ["開けバダ", "ひらけばだ"], cmd: "tab:chat", label: "チャットを開く" },
  { phrase: "ファイルメーカー", alt: ["ファイル変換"], cmd: "tab:fm", label: "FileMaker を開く" },
  { phrase: "モスティック", alt: ["システム一覧"], cmd: "tab:mostik", label: "BadaMostik を開く" },
  { phrase: "隠喩", alt: ["いんゆ", "メタファー"], cmd: "tab:metaphor", label: "隠喩を開く" },
  { phrase: "台帳", alt: ["だいちょう", "アカシック"], cmd: "tab:ledger", label: "台帳を開く" },
  { phrase: "送信", alt: ["そうしん", "おくって"], cmd: "send", label: "入力を送信" },
  { phrase: "テレパシー", alt: ["思考入力"], cmd: "telepathy", label: "Ω-Telepathy を開閉" }
];
function voiceMatch(transcript) {
  var t = vnorm(transcript), best = null;
  PASSPHRASES.forEach(function (p) {
    [p.phrase].concat(p.alt).forEach(function (ph) {
      var n = vnorm(ph), d = levenshtein(t, n) / Math.max(t.length, n.length, 1);
      if (!best || d < best.dist) best = { cmd: p.cmd, phrase: p.phrase, label: p.label, dist: d };
    });
  });
  return best && best.dist <= 0.34 ? best : { cmd: "dictate", text: String(transcript).trim(), dist: best ? best.dist : 1 };
}
B.voice = { match: voiceMatch, passphrases: PASSPHRASES, levenshtein: levenshtein };

/* ====================================================================
 * 7. Ω-Telepathy — 思考入力シミュレータ
 *    脳信号は読みません。ドウェル (注視 / ホバー) を「意図」の代理入力とし、
 *    語彙から次の文字を予測して入力を加速します。
 * ==================================================================== */
var KANA = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "やゆよわを", "らりるれろ", "んー゛゜小"];
var DAKU = "かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ", HANDAKU = "はぱひぴふぷへぺほぽ", SMALL = "あぁいぃうぅえぇおぉつっやゃゆゅよょ";
function kanaMod(prefix, mod) {
  if (!prefix) return prefix;
  var ch = prefix[prefix.length - 1], tbl = mod === "゛" ? DAKU : mod === "゜" ? HANDAKU : SMALL, out = ch;
  for (var i = 0; i < tbl.length; i += 2) { if (tbl[i] === ch) out = tbl[i + 1]; else if (tbl[i + 1] === ch) out = tbl[i]; }
  if (mod === "゛" && out === ch) { for (i = 0; i < HANDAKU.length; i += 2) if (HANDAKU[i + 1] === ch) out = DAKU[DAKU.indexOf(HANDAKU[i]) + 1]; }
  return prefix.slice(0, -1) + out;
}
var VOCAB = [["みーみる", "Mimir を開いて"], ["くみひも", "三葉結び目を量子回路にして"], ["べる", "ベル状態を作って"], ["けいろ", "経路を計画して"], ["ふうかん", "「虹の橋で会おう」を封緘して"], ["すきゃん", "セキュリティスキャン"],
  ["あそび", "遊び θ=0.5π"], ["ちゅうい", "自己注意を見せて: 海は量子の波である"], ["れーる", "ブログのアプリを scaffold して"], ["どうじょう", "パイプラインを開示して"],
  ["ひかり", "光路差を計算して 0.6c"], ["らじお", "東京のラジオ局一覧"], ["えいが", "この文章を映像にして: 海が鳴る。虹が架かる。橋を渡る。"],
  ["れくいえむ", "レクイエムを奏でて"], ["ほろぐらむ", "ホログラムに BADA を映して"], ["ふぉーむ", "ボタンと入力欄のあるフォームを作って"],
  ["しょうめい", "sum k = n(n+1)/2 を証明して"], ["こうしん", "システムを update して"], ["うみ", "量子の海でスケジュールして"], ["つるぎ", "剣で道を切り開いて"]];
function telepathyPredict(prefix) {
  var cands = VOCAB.filter(function (v) { return v[0].indexOf(prefix) === 0; }), next = {};
  cands.forEach(function (v) { if (v[0].length > prefix.length) next[v[0][prefix.length]] = 1; });
  return { candidates: cands.map(function (v) { return { kana: v[0], command: v[1] }; }), next: Object.keys(next),
           confidence: prefix && cands.length ? r4(1 / cands.length) : 0 };
}
function thoughtEncode(word) {                 /* 語 → 決定論的なスパイク列 (脳波ではありません) */
  return Array.prototype.map.call(String(word), function (ch) {
    var c = ch.charCodeAt(0), row = [];
    for (var b = 15; b >= 0; b--) row.push((c >> b) & 1);
    return row;
  });
}
function thoughtDecode(raster) { return raster.map(function (row) { return String.fromCharCode(row.reduce(function (a, b) { return (a << 1) | b; }, 0)); }).join(""); }
B.telepathy = { kana: KANA, mod: kanaMod, vocab: VOCAB, predict: telepathyPredict, encode: thoughtEncode, decode: thoughtDecode };

root.Bifrost = B;
})(typeof globalThis !== "undefined" ? globalThis : this);
