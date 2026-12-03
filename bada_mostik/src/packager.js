/*
 * packager.js — アプリ本体 (単一の HTML) から、入れて使えるパッケージをアプリの中で作る
 *
 *   BadaMostikPackager.build(html) → { id, title, android_id, files: [{ kind, name, type, bytes, note }] }
 *
 *   APK (Android)  土台の classes.dex (WebView だけの画面: shell/android) に、AndroidManifest.xml (名前と ID) と
 *                  assets/index.html を足して ZIP にし、APK 署名方式 v2 で署名する
 *   EXE (Windows)  土台の実行ファイル (shell/windows/stub.exe) の後ろに HTML を付ける。起動すると既定のブラウザで開く
 *   deb (Ubuntu)   HTML とメニューの項目 (.desktop) を入れた Debian パッケージ。起動すると既定のブラウザで開く
 *
 * コンパイラは使わない。土台 (classes.dex と stub.exe) は前もって作ってあり、ここでは並べて署名するだけである。
 * 乱数も時刻も使わないので、同じ HTML からは、どの端末でも同じバイト列になる。
 *
 * できないこと:
 * - APK の署名の鍵は公開のもの (shell/android/signer.json)。Android のデバッグ用の鍵と同じ扱いで、作者の証明にはならない。
 *   Play ストアには出せない。入れるときに「提供元不明のアプリ」の許可が要る。
 * - EXE はコード署名が無いので、Windows の SmartScreen が警告を出す。独自のウィンドウは持たず、ブラウザで開く。
 * - deb も独自のウィンドウは持たず、ブラウザで開く。AppImage は作れない。
 *   独自のウィンドウを持つ EXE・AppImage が要るときは、ビルド一式を GitHub Actions に通す。
 */
(function (global) {
  "use strict";
  var E = global.BadaGPTEngine || (typeof require !== "undefined" ? require("../../bada_gpt/src/engine.js") : null);
  var VERSION = "1.0.0", APP_VERSION = "1.0.0", MTIME = 1767225600;                       // 2026-01-01 00:00:00 UTC (どのパッケージにも同じ時刻を入れる)
  var ACTIVITY = "io.github.badamostik.shell.Main", MIN_SDK = 24, TARGET_SDK = 33;

  /* ───────────── バイト列 ───────────── */
  var enc = new TextEncoder();
  function utf8(s) { return enc.encode(String(s)); }
  function cat() { var n = 0, i, o = 0; for (i = 0; i < arguments.length; i++) n += arguments[i].length; var out = new Uint8Array(n); for (i = 0; i < arguments.length; i++) { out.set(arguments[i], o); o += arguments[i].length; } return out; }
  function catAll(list) { return cat.apply(null, list); }
  function u16(v) { return new Uint8Array([v & 255, (v >>> 8) & 255]); }
  function u32(v) { return new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]); }
  function u64(v) { return cat(u32(v >>> 0), u32(Math.floor(v / 4294967296))); }
  function lp(b) { return cat(u32(b.length), b); }                                        // 長さ (4 バイト) を前に付ける
  function unb64(s) { if (typeof atob === "function") { var t = atob(s), o = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); return o; } return new Uint8Array(Buffer.from(s, "base64")); }
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xffffffff; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function sha256(b) { return E.sha256(b); }

  /* ───────────── 土台 (前もって作ってあるもの) ───────────── */
  var shellCache = null;
  function shell() {
    if (shellCache) return shellCache;
    var raw = global.BADA_MOSTIK_SHELL;
    if (!raw) {
      if (typeof require === "undefined") throw new Error("パッケージの土台が同梱されていません");
      var fs = require("fs"), path = require("path"), dir = path.join(__dirname, "..", "shell");
      raw = { dex: fs.readFileSync(path.join(dir, "android", "classes.dex")).toString("base64"), stub: fs.readFileSync(path.join(dir, "windows", "stub.exe")).toString("base64"),
              signer: JSON.parse(fs.readFileSync(path.join(dir, "android", "signer.json"), "utf8")) };
    }
    return (shellCache = { dex: unb64(raw.dex), stub: unb64(raw.stub), signer: raw.signer });
  }

  /* ───────────── アプリの名前と ID ───────────── */
  // HTML の <title> と、BadaClaude が入れた型 ("kind":"…") から決める
  function identify(html) {
    var t = String(html), m = t.match(/<title>([^<]*)<\/title>/i), k = t.match(/"kind":"([a-z]{2,20})"/);
    var title = (m ? m[1] : "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[\x00-\x1f]/g, " ").trim().slice(0, 60) || "Bada App";
    var kind = k ? k[1] : "app";
    // 組み立てたアプリは、名前ごとに別の ID にする (別のアプリを入れても、置き換わらないように)
    if (kind === "custom" || kind === "suite") kind += (crc32(utf8(title)) >>> 0).toString(16).padStart(8, "0");
    // マイクを使うのは音声認識の型 (それを含むアプリ) だけ。ほかの APK は、権限を何も持たない
    return { id: "bada-" + kind, title: title, android_id: "io.github.badamostik." + kind, perms: /"kind":"(speech|mostik)"/.test(t) ? ["android.permission.RECORD_AUDIO"] : [] };
  }

  /* ───────────── Android: AndroidManifest.xml (二進の XML) ───────────── */
  var ANDROID_NS = "http://schemas.android.com/apk/res/android";
  // 属性の名前と、Android が決めている番号 (android.R.attr)
  var ATTR = { versionCode: 0x0101021b, versionName: 0x0101021c, minSdkVersion: 0x0101020c, targetSdkVersion: 0x01010270, label: 0x01010001, name: 0x01010003, exported: 0x01010010, configChanges: 0x0101001f };
  function manifest(pkg, label, perms) {
    var names = Object.keys(ATTR), strings = names.slice(), index = {};
    names.forEach(function (n, i) { index["@" + n] = i; });
    var S = function (s) { var k = "$" + s; if (!(k in index)) { index[k] = strings.length; strings.push(s); } return index[k]; };
    var NONE = 0xffffffff, chunks = [], line = 1;
    var chunk = function (type, headerSize, body) { return cat(u16(type), u16(headerSize), u32(8 + body.length), body); };
    var str = function (name, value, android) { return { name: name, android: android !== false, type: 0x03, data: S(value), raw: S(value) }; };
    var int = function (name, value, type) { return { name: name, android: true, type: type || 0x10, data: value >>> 0, raw: NONE }; };
    var open = function (tag, attrs) {
      attrs = (attrs || []).slice().sort(function (a, b) { return (a.android ? ATTR[a.name] : Infinity) - (b.android ? ATTR[b.name] : Infinity); });   // 番号のある属性を番号順に、無いものは後ろ
      var body = [u32(line++), u32(NONE), u32(NONE), u32(S(tag)), u16(20), u16(20), u16(attrs.length), u16(0), u16(0), u16(0)];
      attrs.forEach(function (a) { body.push(u32(a.android ? S(ANDROID_NS) : NONE), u32(a.android ? index["@" + a.name] : S(a.name)), u32(a.raw), u16(8), new Uint8Array([0, a.type]), u32(a.data)); });
      chunks.push(chunk(0x0102, 16, catAll(body)));
    };
    var close = function (tag) { chunks.push(chunk(0x0103, 16, cat(u32(line++), u32(NONE), u32(NONE), u32(S(tag))))); };
    S("android"); S(ANDROID_NS);
    chunks.push(chunk(0x0100, 16, cat(u32(line), u32(NONE), u32(S("android")), u32(S(ANDROID_NS)))));
    open("manifest", [int("versionCode", 1), str("versionName", APP_VERSION), str("package", pkg, false)]);
    open("uses-sdk", [int("minSdkVersion", MIN_SDK), int("targetSdkVersion", TARGET_SDK)]); close("uses-sdk");
    (perms || []).forEach(function (p) { open("uses-permission", [str("name", p)]); close("uses-permission"); });
    open("application", [str("label", label)]);
    open("activity", [str("label", label), str("name", ACTIVITY), int("exported", 0xffffffff, 0x12), int("configChanges", 0x04a0, 0x11)]);   // 向きや大きさが変わっても作り直さない
    open("intent-filter");
    open("action", [str("name", "android.intent.action.MAIN")]); close("action");
    open("category", [str("name", "android.intent.category.LAUNCHER")]); close("category");
    close("intent-filter"); close("activity"); close("application"); close("manifest");
    chunks.push(chunk(0x0101, 16, cat(u32(line), u32(NONE), u32(S("android")), u32(S(ANDROID_NS)))));
    // 文字列の表 (UTF-16)
    var offs = [], data = [], at = 0;
    strings.forEach(function (s) { var b = [u16(s.length)]; for (var i = 0; i < s.length; i++) b.push(u16(s.charCodeAt(i))); b.push(u16(0)); var x = catAll(b); offs.push(u32(at)); data.push(x); at += x.length; });
    if (at % 4) data.push(new Uint8Array(4 - at % 4));
    var sd = catAll(data), pool = cat(u16(0x0001), u16(28), u32(28 + 4 * strings.length + sd.length), u32(strings.length), u32(0), u32(0), u32(28 + 4 * strings.length), u32(0), catAll(offs), sd);
    var resmap = chunk(0x0180, 8, catAll(names.map(function (n) { return u32(ATTR[n]); })));
    var body = cat(pool, resmap, catAll(chunks));
    return cat(u16(0x0003), u16(8), u32(8 + body.length), body);
  }

  /* ───────────── ZIP (圧縮なし。中身を 4 バイトの境界にそろえる) ───────────── */
  // entries: [{name, data}] → { local: 各ファイル, central: 目録, count }
  function zipParts(entries) {
    var local = [], central = [], off = 0;
    entries.forEach(function (e) {
      var name = utf8(e.name), crc = crc32(e.data), pad = (4 - (off + 30 + name.length) % 4) % 4, extra = new Uint8Array(pad);
      var head = cat(u32(0x04034b50), u16(10), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(e.data.length), u32(e.data.length), u16(name.length), u16(pad), name, extra);
      central.push(cat(u32(0x02014b50), u16(10), u16(10), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(e.data.length), u32(e.data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off), name));
      local.push(head, e.data); off += head.length + e.data.length;
    });
    return { local: catAll(local), central: catAll(central), count: entries.length };
  }
  function eocd(count, cdSize, cdOffset) { return cat(u32(0x06054b50), u16(0), u16(0), u16(count), u16(count), u32(cdSize), u32(cdOffset), u16(0)); }

  /* ───────────── RSA の署名 (PKCS#1 v1.5、SHA-256) ───────────── */
  function big(hex) { return BigInt("0x" + hex); }
  function modpow(b, e, m) { var r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
  function rsaSign(message, key) {
    var n = big(key.n), p = big(key.p), q = big(key.q), k = key.n.length / 2;
    var info = [0x30, 0x31, 0x30, 0x0d, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01, 0x05, 0x00, 0x04, 0x20], h = sha256(message);
    var em = new Uint8Array(k); em[1] = 1; em.fill(0xff, 2, k - info.length - 32 - 1); em.set(info, k - info.length - 32); em.set(h, k - 32);
    var m = 0n; for (var i = 0; i < k; i++) m = (m << 8n) | BigInt(em[i]);
    var m1 = modpow(m % p, big(key.dp), p), m2 = modpow(m % q, big(key.dq), q), hh = (big(key.qinv) * ((m1 - m2) % p + p)) % p, s = m2 + hh * q;   // 中国の剰余定理
    if (modpow(s, 65537n, n) !== m) throw new Error("署名の検算に失敗");
    var out = new Uint8Array(k); for (i = k - 1; i >= 0; i--) { out[i] = Number(s & 255n); s >>= 8n; }
    return out;
  }

  /* ───────────── Android: APK と署名 (APK 署名方式 v2) ───────────── */
  var SIG_ALG = 0x0103;                                                                   // RSASSA-PKCS1-v1_5 と SHA-256
  // 3 つの部分 (各ファイル・目録・終わりの記録) を 1 MB ごとに区切ってハッシュし、それをまとめてハッシュする
  function apkDigest(parts) {
    var digests = [], CH = 1048576;
    parts.forEach(function (p) { for (var o = 0; o < p.length; o += CH) { var c = p.subarray(o, Math.min(p.length, o + CH)); digests.push(sha256(cat(new Uint8Array([0xa5]), u32(c.length), c))); } });
    return sha256(cat(new Uint8Array([0x5a]), u32(digests.length), catAll(digests)));
  }
  function apk(html, pkg, label, perms) {
    var sh = shell(), z = zipParts([{ name: "AndroidManifest.xml", data: manifest(pkg, label, perms) }, { name: "classes.dex", data: sh.dex }, { name: "assets/index.html", data: utf8(html) }]);
    var cdOffset = z.local.length, digest = apkDigest([z.local, z.central, eocd(z.count, z.central.length, cdOffset)]);   // 終わりの記録は、署名を入れる前の位置で計算する
    var signed = cat(lp(lp(cat(u32(SIG_ALG), lp(digest)))), lp(lp(unb64(sh.signer.cert_der_b64))), lp(new Uint8Array(0)));
    var signer = cat(lp(signed), lp(lp(cat(u32(SIG_ALG), lp(rsaSign(signed, sh.signer))))), lp(unb64(sh.signer.spki_der_b64)));
    var value = lp(lp(signer)), pair = cat(u64(4 + value.length), u32(0x7109871a), value), size = pair.length + 8 + 16;
    var block = cat(u64(size), pair, u64(size), utf8("APK Sig Block 42"));
    return cat(z.local, block, z.central, eocd(z.count, z.central.length, cdOffset + block.length));
  }

  /* ───────────── Windows: EXE ───────────── */
  function exe(html, id) {
    var h = utf8(html), n = utf8(id);
    return cat(shell().stub, h, n, u32(h.length), u32(n.length), utf8("BADAAPP1"));
  }

  /* ───────────── Ubuntu: deb ───────────── */
  function octal(v, len) { return utf8(v.toString(8).padStart(len - 1, "0") + "\0"); }
  // files: [{name, data (無ければフォルダ), mode}] → tar
  function tar(files) {
    var out = [];
    files.forEach(function (f) {
      var h = new Uint8Array(512), dir = !f.data, data = f.data || new Uint8Array(0);
      h.set(utf8(f.name)); h.set(octal(f.mode || (dir ? 493 : 420), 8), 100); h.set(octal(0, 8), 108); h.set(octal(0, 8), 116); h.set(octal(data.length, 12), 124); h.set(octal(MTIME, 12), 136);
      h.fill(32, 148, 156); h[156] = dir ? 53 : 48; h.set(utf8("ustar\0" + "00"), 257); h.set(utf8("root"), 265); h.set(utf8("root"), 297);
      var sum = 0; for (var i = 0; i < 512; i++) sum += h[i];
      h.set(utf8(sum.toString(8).padStart(6, "0") + "\0 "), 148);
      out.push(h, data); if (data.length % 512) out.push(new Uint8Array(512 - data.length % 512));
    });
    out.push(new Uint8Array(1024));
    return catAll(out);
  }
  // gzip の形にする (中身は圧縮しない「そのまま」のブロック)
  function gzip(data) {
    var out = [new Uint8Array([0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 0xff])], n = data.length, o = 0;
    do { var len = Math.min(65535, n - o); out.push(new Uint8Array([o + len >= n ? 1 : 0]), u16(len), u16(~len & 0xffff), data.subarray(o, o + len)); o += len; } while (o < n);
    out.push(u32(crc32(data)), u32(n));
    return catAll(out);
  }
  function ar(members) {
    var out = [utf8("!<arch>\n")];
    members.forEach(function (m) { out.push(utf8(m.name.padEnd(16) + String(MTIME).padEnd(12) + "0     0     100644  " + String(m.data.length).padEnd(10) + "`\n"), m.data); if (m.data.length % 2) out.push(utf8("\n")); });
    return catAll(out);
  }
  function deb(html, id, title) {
    var h = utf8(html), share = "./usr/share/" + id + "/", page = "/usr/share/" + id + "/index.html", oneLine = title.replace(/[\r\n]/g, " ");
    var desktop = utf8(["[Desktop Entry]", "Type=Application", "Name=" + oneLine, "Comment=Made by BadaMostik (opens in the web browser)", "Exec=xdg-open " + page, "Terminal=false", "Categories=Utility;", ""].join("\n"));
    var launcher = utf8("#!/bin/sh\n# " + id + " — BadaMostik が作ったアプリを、既定のブラウザで開く\nexec xdg-open " + page + "\n");
    var data = tar([{ name: "./" }, { name: "./usr/" }, { name: "./usr/bin/" }, { name: "./usr/bin/" + id, data: launcher, mode: 493 }, { name: "./usr/share/" }, { name: "./usr/share/applications/" },
      { name: "./usr/share/applications/" + id + ".desktop", data: desktop }, { name: share }, { name: share + "index.html", data: h }]);
    var control = utf8(["Package: " + id, "Version: " + APP_VERSION, "Section: utils", "Priority: optional", "Architecture: all", "Depends: xdg-utils", "Installed-Size: " + Math.ceil((h.length + desktop.length + launcher.length) / 1024),
      "Maintainer: BadaMostik <badamostik@localhost>", "Description: " + oneLine + " (made by BadaMostik)", " A single-page app made from a meeting decision. It opens in the web browser", " and keeps its records in the browser. It does not use the network.", ""].join("\n"));
    return ar([{ name: "debian-binary", data: utf8("2.0\n") }, { name: "control.tar.gz", data: gzip(tar([{ name: "./" }, { name: "./control", data: control }])) }, { name: "data.tar.gz", data: gzip(data) }]);
  }

  /* ───────────── まとめ ───────────── */
  function build(html) {
    var who = identify(html), text = String(html);
    return { id: who.id, title: who.title, android_id: who.android_id, files: [
      { kind: "apk", label: "Android の APK", name: who.id + ".apk", type: "application/vnd.android.package-archive", bytes: apk(text, who.android_id, who.title, who.perms), note: "公開の鍵で署名 (作者の証明にはならない)。入れるときに「提供元不明のアプリ」の許可が要る" },
      { kind: "exe", label: "Windows の EXE", name: who.id + ".exe", type: "application/vnd.microsoft.portable-executable", bytes: exe(text, who.id), note: "コード署名なし (SmartScreen が警告を出す)。起動すると既定のブラウザで開く" },
      { kind: "deb", label: "Ubuntu の deb", name: who.id + "_" + APP_VERSION + "_all.deb", type: "application/vnd.debian.binary-package", bytes: deb(text, who.id, who.title), note: "sudo apt install ./" + who.id + "_" + APP_VERSION + "_all.deb で入る。起動すると既定のブラウザで開く" }] };
  }

  var api = { VERSION: VERSION, build: build, identify: identify, manifest: manifest, apk: apk, exe: exe, deb: deb, apkDigest: apkDigest, rsaSign: rsaSign, crc32: crc32, tar: tar, gzip: gzip, ar: ar, shell: shell };
  global.BadaMostikPackager = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
