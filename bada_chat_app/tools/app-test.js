/* app-test.js — the Bada chat program on the JavaScript host, without a browser.
 * Runs the same .bada sources as the Ruby server and checks that the two hosts
 * agree bit for bit where it matters (ledger hashes, zone:// keys and ciphertext). */
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const Host = require("../src/chat-host.js");
const Lang = require("../src/bada-lang.js");

const BADA = path.join(__dirname, "..", "..", "bada_ruby", "bada");
const sources = {};
for (const f of ["app/chat.bada", "std/chat.bada", "std/zone.bada"]) sources[f] = fs.readFileSync(path.join(BADA, f), "utf8");

const EXPECT = { firstHash: "d226b9b97da1fb780d3bbb9afb28fc21f674579025acfffe8eb823954354e9a6" };
let passed = 0;
function test(name, fn) { fn(); passed++; console.log("  ok  " + name); }
function boot(extra) {
  const saved = [], blobs = new Map();
  const chat = Host.create(Object.assign({ sources, onAppend: (r) => saved.push(r), blobs, now: () => "2026-01-02 03:04:05" }, extra || {}));
  const get = (url) => chat.request({ method: "GET", url });
  const post = (url, form, files) => chat.request({ method: "POST", url, form, files });
  return { chat, saved, blobs, get, post };
}

test("sha256 matches the standard test vectors", () => {
  assert.strictEqual(Host.sha256(new Uint8Array(0)), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.strictEqual(Host.sha256(new TextEncoder().encode("abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.strictEqual(Host.sha256(new TextEncoder().encode("a".repeat(1000))), "41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3");
});

test("language: tuples are immutable, line continuation, hashes, closures", () => {
  const out = [];
  const it = new Lang.Interpreter({ out: (l) => out.push(l) });
  it.registerNative("str", Lang.display);
  it.registerNative("tuple", (...x) => Lang.Tuple.of(x));
  it.run('let t <- tuple("post", 1, 2.5)\nprint str(t)\nlet x <- 1 +\n 2\nprint x\nhas h <- {a: 1}\nprint h["a"]\n' +
         'def twice(f, v)\n return f(f(v))\nend\nprint twice(def(n) return n * 3 end, 2)\nprint [1..3] -< def(n) return n * n end >- def(a, b) return a + b end');
  assert.deepStrictEqual(out, ["(post, 1, 2.5)", "3", "1", "18", "14"]);
  assert.ok(Object.isFrozen(Lang.Tuple.of([1, [2]])[1]));
});

test("post / push / regex rewrite keep every version; the ledger hash equals the Ruby host's", () => {
  const a = boot();
  assert.strictEqual(a.post("/post", { author: "正明", body: "foo bar foo <script>" }).status, 303);
  assert.strictEqual(a.chat.request({ method: "POST", url: "/push?author=cli", text: "pushed text" }).status, 201);
  assert.strictEqual(a.post("/comment/1/revise", { pattern: "fo(o)", repl: "BA\\1", g: "g" }).location, "/comment/1");
  const page = a.get("/").body;
  assert.ok(page.includes("BAo bar BAo &lt;script&gt;") && !page.includes("<script>"));
  assert.ok(a.get("/comment/1").body.includes("foo bar foo"));
  assert.ok(a.get("/history").body.includes("ハッシュ連鎖は正常"));
  assert.deepStrictEqual(a.saved.map((r) => r.t[0]), ["post", "push", "revise"]);
  // sha256("0"*64 + "\n" + JSON) — the value the Ruby host computes for the same tuple
  assert.strictEqual(a.saved[0].hash, EXPECT.firstHash);
  assert.strictEqual(a.post("/comment/1/revise", { pattern: "zzz", repl: "x" }).status, 400);
  assert.strictEqual(a.post("/comment/1/revise", { pattern: "(", repl: "x" }).status, 400);
  assert.strictEqual(a.saved.length, 3);
});

test("delete hides, history keeps, restore brings back; the ledger reloads", () => {
  const a = boot();
  a.post("/post", { body: "消されるコメント" });
  assert.strictEqual(a.post("/comment/1", { _method: "DELETE" }).status, 303);
  assert.ok(!a.get("/").body.includes("消されるコメント"));
  assert.ok(a.get("/history").body.includes("消されるコメント"));
  const b = boot({ ledger: a.saved });
  b.post("/comment/1/restore", {});
  assert.ok(b.get("/").body.includes("消されるコメント"));
  a.saved[0].t[2] = "rewritten";
  assert.throws(() => boot({ ledger: a.saved }), /ハッシュ連鎖/);
});

test("upload: source code is stored once, viewable, searchable, revisable as a new version", () => {
  const a = boot();
  const src = new TextEncoder().encode("def hello\n  puts \"<b>hi</b>\"\nend\n");
  const r = a.post("/upload", { author: "t" }, [{ field: "file", filename: "hello.rb", type: "text/plain", data: src }]);
  assert.strictEqual(r.location, "/file/1");
  const page = a.get("/file/1").body;
  assert.ok(page.includes("Ruby") && page.includes("&lt;b&gt;hi&lt;/b&gt;"));
  assert.deepStrictEqual(Array.from(a.get("/raw/1").blob), Array.from(src));
  assert.ok(a.get("/search?q=pu.s").body.includes("hello.rb"));
  assert.strictEqual(a.post("/file/1/revise", { pattern: "hello", repl: "greet", g: "g" }).location, "/file/2");
  assert.strictEqual(new TextDecoder().decode(a.get("/raw/2").blob), "def greet\n  puts \"<b>hi</b>\"\nend\n");
  assert.strictEqual(a.blobs.size, 2);
  a.post("/post", { body: "hello とは #1", ask: "1" });
  assert.ok(a.get("/").body.includes("関連する記述"));
});

test("zone://: keys and ciphertext are bit-exact with the reference runtime", () => {
  const a = boot();
  const out = [];
  a.chat.interp.out = (l) => out.push(l);
  a.chat.interp.run('print Zone.jones_key("trefoil")\nprint Zone.jones_key("figure8")\nprint Zone.zone_id("zone://url.or.jp/")\n' +
    'let g <- Zone.seal("zone-shield-selftest あ", Zone.jones_key("trefoil"), 7)\nprint str(g[0][[0..4]]) + " " + g[2]\n' +
    'print Zone.open(g, Zone.jones_key("trefoil"))\nprint str(Zone.open(g, Zone.jones_key("figure8")))');
  assert.deepStrictEqual(out, ["919492", "400638", "1546", "[24483, 33352, 22922, 50532, 63248] 606016556", "zone-shield-selftest あ", "nil"]);
});

test("zone://: the app's own zone is served sealed, and tampering is refused", () => {
  const a = boot();
  a.post("/post", { body: "zone で読めるコメント zone://chat.or.jp/history" });
  const z = a.get("/zone?url=" + encodeURIComponent("zone://chat.or.jp/")).body;
  assert.ok(z.includes("zone で読めるコメント") && z.includes("919492"));
  assert.ok(a.get("/zone?url=" + encodeURIComponent("zone://chat.or.jp/") + "&tamper=1").body.includes("409 zone-guard-reject"));
  assert.ok(a.get("/zone?url=" + encodeURIComponent("zone://ghost.or.jp/")).body.includes("404 zone-not-found"));
  const wire = JSON.parse(a.get("/zone/wire?url=" + encodeURIComponent("zone://chat.or.jp/")).body);
  assert.ok(Array.isArray(wire.ct) && !JSON.stringify(wire).includes("読める"));
  assert.ok(a.get("/").body.includes("<a href='/zone?url=zone://chat.or.jp/history'>"));
});

console.log(passed + " tests passed");
