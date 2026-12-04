/* ============================================================================
 * pdf.js — PDF から文字を取り出す小さな読み取り器 (端末の中だけで動く)。
 *   w9PdfText(bytes) → Promise<{ text, pages, title, lost }>
 * 読めるもの: 文字が埋め込まれた PDF (FlateDecode の本文、ToUnicode の対応表つきの字、UCS2/UTF16・Shift_JIS・EUC の CMap)。
 * 読めないもの: 画像だけの PDF (スキャン)、暗号のかかった PDF、対応表の無い字、表や図の形 (文字の並びだけになる)。
 * ========================================================================== */
async function w9Inflate(u8){
  for (var cut = 0; cut < 3; cut++){
    try { var ds = new DecompressionStream("deflate"), w = ds.writable.getWriter(); w.write(u8.subarray(0, u8.length - cut)).catch(function(){}); w.close().catch(function(){}); return new Uint8Array(await new Response(ds.readable).arrayBuffer()); }
    catch (e){ if (cut === 2) throw e; }
  }
}
async function w9PdfText(bytes){
  var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), s = "", i, m;
  for (i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  if (s.slice(0, 1024).indexOf("%PDF-") < 0) throw new Error("PDF ではありません");
  if (/\/Encrypt\s+\d+\s+\d+\s+R|\/Encrypt\s*<</.test(s)) throw new Error("暗号のかかった PDF は読めません");
  var objs = {}, re = /(\d+)\s+(\d+)\s+obj\b/g;
  function lat(b){ var t = ""; for (var j = 0; j < b.length; j += 8192) t += String.fromCharCode.apply(null, b.subarray(j, j + 8192)); return t; }
  while ((m = re.exec(s))){
    var start = re.lastIndex, e1 = s.indexOf("endobj", start), st = s.indexOf("stream", start); if (e1 < 0) e1 = s.length;
    if (st >= 0 && st < e1 && /^stream\r?\n/.test(s.slice(st, st + 8))){
      var d0 = st + (s.charAt(st + 6) === "\r" ? 8 : 7), dict = s.slice(start, st), lm = dict.match(/\/Length\s+(\d+)(\s+\d+\s+R)?/), end = -1;
      if (lm && !lm[2] && s.slice(d0 + +lm[1], d0 + +lm[1] + 20).replace(/^[\r\n]+/, "").indexOf("endstream") === 0) end = d0 + +lm[1];
      if (end < 0){ end = s.indexOf("endstream", d0); if (end < 0) end = s.length; while (end > d0 && /[\r\n]/.test(s.charAt(end - 1))) end--; }
      objs[m[1]] = { dict: dict, raw: u8.subarray(d0, end) }; re.lastIndex = s.indexOf("endobj", end) + 6 || s.length;
    } else { objs[m[1]] = { dict: s.slice(start, e1) }; re.lastIndex = e1 + 6; }
  }
  function a85(b){
    var out = [], t = [], i, c;
    for (i = 0; i < b.length; i++){ c = b[i]; if (c === 126) break; if (c <= 32) continue; if (c === 122 && !t.length){ out.push(0, 0, 0, 0); continue; } t.push(c - 33);
      if (t.length === 5){ var v = ((((t[0] * 85 + t[1]) * 85 + t[2]) * 85 + t[3]) * 85 + t[4]); out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); t = []; } }
    if (t.length > 1){ var k = t.length; while (t.length < 5) t.push(84); var v2 = ((((t[0] * 85 + t[1]) * 85 + t[2]) * 85 + t[3]) * 85 + t[4]), bb = [(v2 >>> 24) & 255, (v2 >>> 16) & 255, (v2 >>> 8) & 255, v2 & 255]; for (i = 0; i < k - 1; i++) out.push(bb[i]); }
    return new Uint8Array(out);
  }
  function ahex(b){ var h = lat(b).replace(/[^0-9A-Fa-f]/g, ""), out = new Uint8Array(h.length >> 1); for (var i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16); return out; }
  async function data(o){
    if (!o || !o.raw) return null; if (o.data !== undefined) return o.data;
    var f = (o.dict.match(/\/Filter\s*(\[[^\]]*\]|\/\w+)/) || ["", ""])[1];
    try { var cur = o.raw, names = f.match(/\/\w+/g) || [];
      for (var q = 0; q < names.length && cur; q++) cur = names[q] === "/FlateDecode" ? await w9Inflate(cur) : names[q] === "/ASCII85Decode" ? a85(cur) : names[q] === "/ASCIIHexDecode" ? ahex(cur) : null;
      o.data = cur; } catch (e){ o.data = null; }
    return o.data;
  }
  /* オブジェクトストリームの中の辞書を取り出す */
  for (var k in objs) if (/\/Type\s*\/ObjStm/.test(objs[k].dict)){
    var od = await data(objs[k]); if (!od) continue;
    var os = lat(od), first = +(objs[k].dict.match(/\/First\s+(\d+)/) || [0, 0])[1], nums = os.slice(0, first).trim().split(/\s+/).map(Number);
    for (i = 0; i + 1 < nums.length; i += 2) if (!objs[nums[i]]) objs[nums[i]] = { dict: os.slice(first + nums[i + 1], i + 3 < nums.length ? first + nums[i + 3] : os.length) };
  }
  function ref(str, key){ var r = str.match(new RegExp("/" + key + "\\s+(\\d+)\\s+\\d+\\s+R")); return r ? objs[r[1]] : null; }
  /* 辞書の中の /Key << … >> (入れ子に対応) か /Key N 0 R の中身 */
  function sub(str, key){
    var at = str.search(new RegExp("/" + key + "(?![A-Za-z])")); if (at < 0) return "";
    var rest = str.slice(at + key.length + 1), r = rest.match(/^\s*(\d+)\s+\d+\s+R/); if (r) return objs[r[1]] ? objs[r[1]].dict : "";
    var a = rest.indexOf("<<"); if (a < 0 || rest.slice(0, a).trim()) return "";
    for (var depth = 0, j = a; j < rest.length - 1; j++){ var two = rest.substr(j, 2); if (two === "<<"){ depth++; j++; } else if (two === ">>"){ depth--; j++; if (!depth) return rest.slice(a, j + 1); } }
    return "";
  }
  function hexStr(h){ var o = ""; for (var j = 0; j + 3 < h.length + 1 && j + 4 <= h.length; j += 4) o += String.fromCharCode(parseInt(h.substr(j, 4), 16)); return o; }
  function u16(str){ var o = [], j; for (j = 0; j + 1 < str.length; j += 2) o.push((str.charCodeAt(j) << 8) | str.charCodeAt(j + 1)); return String.fromCharCode.apply(null, o); }
  var fonts = {};
  async function font(o){
    if (!o) return { n: 1, map: null }; if (o.font) return o.font;
    var F = { n: 1, map: null, dec: null }, tu = ref(o.dict, "ToUnicode"), enc = (o.dict.match(/\/Encoding\s*\/([\w\-]+)/) || ["", ""])[1];
    if (/\/Subtype\s*\/Type0/.test(o.dict)) F.n = 2;
    if (tu){
      var cm = lat((await data(tu)) || new Uint8Array(0)), mm, map = {}, cs = cm.match(/begincodespacerange\s*<([0-9A-Fa-f]+)>/); if (cs) F.n = cs[1].length / 2;
      var r1 = /beginbfchar([\s\S]*?)endbfchar/g, r2 = /beginbfrange([\s\S]*?)endbfrange/g, pr;
      while ((mm = r1.exec(cm))){ pr = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g; var x; while ((x = pr.exec(mm[1]))) map[parseInt(x[1], 16)] = hexStr(x[2]); }
      while ((mm = r2.exec(cm))){ pr = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]+)>|\[([^\]]*)\])/g; var y;
        while ((y = pr.exec(mm[1]))){ var a = parseInt(y[1], 16), b = parseInt(y[2], 16);
          if (y[3]){ var base = hexStr(y[3]), head = base.slice(0, -1), lastc = base.charCodeAt(base.length - 1); for (var c = a; c <= b && c - a < 65536; c++) map[c] = head + String.fromCharCode(lastc + c - a); }
          else { var arr = y[4].match(/<([0-9A-Fa-f]*)>/g) || []; arr.forEach(function(h, q){ map[a + q] = hexStr(h.slice(1, -1)); }); } } }
      F.map = map;
    } else if (/UCS2|UTF16/i.test(enc)){ F.n = 2; F.dec = "u16"; }
    else if (/RKSJ/i.test(enc)){ F.dec = "shift_jis"; } else if (/EUC/i.test(enc)){ F.dec = "euc-jp"; }
    else if (F.n === 2) F.dec = "none";
    o.font = F; return F;
  }
  var lost = 0;
  function show(str, F){
    if (!F) return str.replace(/[^\x20-\x7e]/g, "");
    if (F.map){ var o = ""; for (var j = 0; j + F.n <= str.length; j += F.n){ var code = 0; for (var q = 0; q < F.n; q++) code = code * 256 + str.charCodeAt(j + q); var ch = F.map[code]; if (ch === undefined) lost++; else o += ch; } return o; }
    if (F.dec === "u16") return u16(str); if (F.dec === "none"){ lost += str.length / 2; return ""; }
    if (F.dec){ try { var b = new Uint8Array(str.length); for (var z = 0; z < str.length; z++) b[z] = str.charCodeAt(z); return new TextDecoder(F.dec).decode(b); } catch (e){ lost += str.length; return ""; } }
    return str.replace(/[^\x20-\x7e]/g, function(c){ return c === "\n" ? "" : c.charCodeAt(0) >= 0xa0 ? c : ""; });
  }
  /* ページを順に: カタログ → Pages → Kids */
  var pages = [], seen = {};
  function walk(o, depth){ if (!o || depth > 40) return; if (/\/Type\s*\/Pages\b/.test(o.dict)){ var kd = (o.dict.match(/\/Kids\s*\[([^\]]*)\]/) || ["", ""])[1], r, kr = /(\d+)\s+\d+\s+R/g; while ((r = kr.exec(kd))) if (!seen[r[1]]){ seen[r[1]] = 1; walk(objs[r[1]], depth + 1); } } else if (/\/Type\s*\/Page\b/.test(o.dict)) pages.push(o); }
  for (k in objs) if (/\/Type\s*\/Catalog\b/.test(objs[k].dict)) walk(ref(objs[k].dict, "Pages"), 0);
  if (!pages.length) for (k in objs) if (/\/Type\s*\/Page\b(?!s)/.test(objs[k].dict)) pages.push(objs[k]);
  var out = [];
  for (var pi = 0; pi < pages.length; pi++){
    var pg = pages[pi], res = "", up = pg, hops = 0;
    while (up && !res && hops++ < 20){ res = sub(up.dict, "Resources"); if (!res) up = ref(up.dict, "Parent"); }
    var fd = sub(res, "Font"), fmap = {}, fr = /\/([^\s\/<>\[\]()]+)\s+(\d+)\s+\d+\s+R/g, x2;
    while ((x2 = fr.exec(fd))) fmap[x2[1]] = await font(objs[x2[2]]);
    var cref = pg.dict.match(/\/Contents\s*(\[[^\]]*\]|\d+\s+\d+\s+R)/), content = "", cr = /(\d+)\s+\d+\s+R/g, c2;
    while (cref && (c2 = cr.exec(cref[1]))){ var cd = await data(objs[c2[1]]); if (cd) content += lat(cd) + "\n"; }
    /* 本文の演算子を順に読む */
    var F = null, line = "", lines = [], lineY = null, tx = 0, ty = 0, stack = [], p = 0, n = content.length, xs = [], lastX = null;
    /* 同じ高さに置かれた文字は同じ行。行の中で置き場所 (x) が変わったところに区切り (タブ) を入れておき、あとで表かどうかを見る */
    var M = [1, 0, 0, 1, 0, 0], MS = [], TL = 0; /* 図形の変換 (cm)。表の升目は、これで置き場所を決めていることがある */
    function pos(){ var X = tx * M[0] + ty * M[2] + M[4], Y = tx * M[1] + ty * M[3] + M[5]; if (lineY !== null && Math.abs(Y - lineY) > 2.5) nl(); lineY = Y; if (lastX === null || Math.abs(X - lastX) > 0.5){ if (line) line += "\t"; xs.push(X); lastX = X; } }
    function nl(){ if (line.trim()) lines.push({ t: line.replace(/[ \t]+$/, ""), xs: xs }); line = ""; xs = []; lastX = null; }
    function str(){ /* ( … ) */ var o = "", depth = 1; p++; while (p < n && depth){ var ch = content.charAt(p++); if (ch === "\\"){ var e = content.charAt(p++); if (/[0-7]/.test(e)){ var oc = e; while (oc.length < 3 && /[0-7]/.test(content.charAt(p))) oc += content.charAt(p++); o += String.fromCharCode(parseInt(oc, 8) & 255); } else if (e === "\r"){ if (content.charAt(p) === "\n") p++; } else if (e !== "\n") o += ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" })[e] || e; } else if (ch === "("){ depth++; o += ch; } else if (ch === ")"){ depth--; if (depth) o += ch; } else o += ch; } return o; }
    function hex(){ var e = content.indexOf(">", p), h = content.slice(p + 1, e).replace(/\s+/g, ""), o = ""; if (h.length % 2) h += "0"; for (var j = 0; j < h.length; j += 2) o += String.fromCharCode(parseInt(h.substr(j, 2), 16)); p = e + 1; return o; }
    while (p < n){
      var ch = content.charAt(p);
      if (/\s/.test(ch)){ p++; continue; }
      if (ch === "%"){ while (p < n && !/[\r\n]/.test(content.charAt(p))) p++; continue; }
      if (ch === "("){ stack.push({ s: str() }); continue; }
      if (ch === "<" && content.charAt(p + 1) !== "<"){ stack.push({ s: hex() }); continue; }
      if (ch === "<" || ch === ">"){ p += 2; continue; }
      if (ch === "["){ stack.push("["); p++; continue; }
      if (ch === "]"){ var arr = [], t; while (stack.length && (t = stack.pop()) !== "[") arr.unshift(t); stack.push({ a: arr }); p++; continue; }
      var tk = content.slice(p).match(/^[^\s\[\]()<>%\/]+|^\/[^\s\[\]()<>%\/]*/)[0]; p += tk.length || 1;
      if (/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(tk)){ stack.push(+tk); continue; }
      if (tk.charAt(0) === "/"){ stack.push({ nm: tk.slice(1) }); continue; }
      var a = stack; stack = [];
      if (tk === "Tf"){ var nmv = a[a.length - 2]; F = nmv && nmv.nm ? fmap[nmv.nm] || null : null; }
      else if (tk === "Tj" || tk === "'" || tk === "\""){ if (tk !== "Tj"){ if (TL) ty -= TL; else { nl(); lineY = null; } } pos(); var sv = a[a.length - 1]; if (sv && sv.s !== undefined) line += show(sv.s, F); }
      else if (tk === "TJ"){ pos(); var av = a[a.length - 1]; if (av && av.a) av.a.forEach(function(it){ if (typeof it === "number"){ if (it < -250 && (!F || F.n === 1) && !/ $/.test(line)) line += " "; } else if (it && it.s !== undefined) line += show(it.s, F); }); }
      else if (tk === "Td" || tk === "TD"){ tx += a[a.length - 2] || 0; ty += a[a.length - 1] || 0; if (tk === "TD") TL = -(a[a.length - 1] || 0); }
      else if (tk === "TL"){ TL = typeof a[a.length - 1] === "number" ? a[a.length - 1] : 0; }
      else if (tk === "BT"){ tx = 0; ty = 0; }
      else if (tk === "q"){ MS.push(M.slice()); }
      else if (tk === "Q"){ if (MS.length) M = MS.pop(); }
      else if (tk === "cm" && a.length >= 6){ var m6 = a.slice(-6); if (m6.every(function(v){ return typeof v === "number"; })) M = [m6[0] * M[0] + m6[1] * M[2], m6[0] * M[1] + m6[1] * M[3], m6[2] * M[0] + m6[3] * M[2], m6[2] * M[1] + m6[3] * M[3], m6[4] * M[0] + m6[5] * M[2] + M[4], m6[4] * M[1] + m6[5] * M[3] + M[5]]; }
      else if (tk === "T*"){ if (TL) ty -= TL; else { nl(); lineY = null; } } /* 行送り。次の文字の高さが変わっていれば、そこで行が変わる */
      else if (tk === "Tm"){ tx = a[a.length - 2] || 0; ty = a[a.length - 1] || 0; }
      else if (tk === "ET"){ /* 行は続くことがある */ }
      else if (tk === "BI"){ var ei = content.indexOf("EI", p); p = ei < 0 ? n : ei + 2; }
    }
    nl();
    /* 表: 同じ数 (2 以上) の区切りを持ち、区切りの置き場所がそろった行が 2 行以上続いたら、表の行として書き直す。それ以外の行の区切りは消す */
    (function(){
      var cells = lines.map(function(l){ var c = l.t.split("\t").map(function(x){ return x.trim(); }); return c.length >= 2 && c.length === l.xs.length && c.every(function(x){ return x; }) ? c : null; }), i = 0, out2 = [];
      function same(a, b){ return cells[a] && cells[b] && cells[a].length === cells[b].length && lines[a].xs.every(function(x, k){ return Math.abs(x - lines[b].xs[k]) < 4; }); }
      while (i < lines.length){
        var j = i; while (j + 1 < lines.length && same(i, j + 1)) j++;
        if (j > i){ for (var k = i; k <= j; k++){ out2.push("| " + cells[k].map(function(x){ return x.replace(/\|/g, "/"); }).join(" | ") + " |"); if (k === i) out2.push("|" + cells[k].map(function(){ return " --- "; }).join("|") + "|"); } i = j + 1; }
        else { out2.push(lines[i].t.replace(/\t/g, "")); i++; }
      }
      lines = out2;
    })();
    /* 行の折り返しをつなぐ: 長い行が句点などで終わっていなければ、次の行と同じ文とみなす */
    var maxw = 0, joined = [], cur = ""; lines.forEach(function(l){ var w = 0; for (var j = 0; j < l.length; j++) w += l.charCodeAt(j) > 255 ? 2 : 1; l = { t: l, w: w }; if (w > maxw) maxw = w; joined.push(l); });
    lines = []; joined.forEach(function(l, j){
      var cont = cur && true; cur += (cur && /[A-Za-z0-9,]$/.test(cur) && /^[A-Za-z0-9]/.test(l.t) ? " " : "") + l.t;
      var nx = joined[j + 1]; if (!(l.w >= maxw * 0.85 && maxw > 30 && !/[。．.!?！？:：|]$/.test(l.t) && nx && !/^(?:[-*・■●◆▶|]|\d+[.)．]|[①-⑳]|\(\d+\)|#|[QA問答]\s*\d*[:：])/.test(nx.t))){ lines.push(cur); cur = ""; }
    });
    if (cur) lines.push(cur);
    out.push(lines.join("\n"));
  }
  var title = "", info = null; for (k in objs) if (/\/Title\s*[(<]/.test(objs[k].dict) && /\/(?:Producer|Creator|CreationDate)/.test(objs[k].dict)) info = objs[k].dict;
  if (info){ var tm = info.match(/\/Title\s*<([0-9A-Fa-f\s]+)>/), tp = info.match(/\/Title\s*\(((?:\\.|[^\\)])*)\)/);
    if (tm){ var hx = tm[1].replace(/\s+/g, ""); title = /^FEFF/i.test(hx) ? hexStr(hx.slice(4)) : hexStr(hx.replace(/(..)/g, "00$1")); }
    else if (tp){ var raw = tp[1].replace(/\\([0-7]{1,3})/g, function(_, o){ return String.fromCharCode(parseInt(o, 8)); }).replace(/\\(.)/g, "$1"); title = raw.charCodeAt(0) === 0xFE && raw.charCodeAt(1) === 0xFF ? u16(raw.slice(2)) : raw; } }
  return { text: out.join("\n\n").replace(/\u0000/g, ""), pages: pages.length, title: title.trim(), lost: Math.round(lost) };
}
if (typeof module !== "undefined") module.exports = { w9PdfText: w9PdfText };
