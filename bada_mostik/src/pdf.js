/*
 * pdf.js — PDF の文書から、文字を取り出す (BadaMostik のレポート・論文の読み込み用)
 *
 * 外部のライブラリは使わない。この端末の中だけで読む (文書はどこにも送らない)。
 *   1. 文書の中の部品 (オブジェクト) を集める。圧縮 (Flate / ASCII85 / ASCIIHex) を解く。まとめて入った部品 (ObjStm) も開く
 *   2. ページを順にたどり、ページごとの書体と、書体ごとの「文字の番号 → 文字」の表 (ToUnicode) を読む
 *   3. ページの描画の命令 (Tj / TJ など) から文字を取り出し、位置から行に分け、行をつないで段落にする
 * 取り出せないもの: 画像として入っている文字 (スキャンした文書)、暗号で保護された文書、文字の表を持たない書体の文字、
 *   図や数式の配置。段組みや表は、読む順が入れ替わることがある。
 */
(function (global) {
  "use strict";

  /* ───────────── 圧縮を解く (Deflate) ───────────── */
  function inflate(src, pos) {
    var out = new Uint8Array(Math.max(1024, (src.length - pos) * 4)), n = 0, bit = 0, buf = 0;
    function need(k) { if (n + k > out.length) { var b = new Uint8Array(Math.max(out.length * 2, n + k)); b.set(out); out = b; } }
    function bits(k) { while (bit < k) { if (pos >= src.length) throw new Error("圧縮されたデータが途中で終わっている"); buf |= src[pos++] << bit; bit += 8; } var v = buf & ((1 << k) - 1); buf >>>= k; bit -= k; return v; }
    function build(lens) {
      var count = new Uint16Array(16), symbol = new Uint16Array(lens.length), offs = new Uint16Array(16), i;
      for (i = 0; i < lens.length; i++) count[lens[i]]++; count[0] = 0;
      for (i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
      for (i = 0; i < lens.length; i++) if (lens[i]) symbol[offs[lens[i]]++] = i;
      return { count: count, symbol: symbol };
    }
    function decode(h) {
      var code = 0, first = 0, index = 0, len, c;
      for (len = 1; len <= 15; len++) { code |= bits(1); c = h.count[len]; if (code - c < first) return h.symbol[index + (code - first)]; index += c; first += c; first <<= 1; code <<= 1; }
      throw new Error("圧縮されたデータが壊れている");
    }
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    var ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], last, type, i;
    do {
      last = bits(1); type = bits(2);
      if (type === 0) {
        bit = 0; buf = 0; var len = src[pos] | src[pos + 1] << 8; pos += 4;
        if (pos + len > src.length) throw new Error("圧縮されたデータが途中で終わっている");
        need(len); out.set(src.subarray(pos, pos + len), n); n += len; pos += len;
      } else if (type === 1 || type === 2) {
        var lh, dh, lens;
        if (type === 1) { lens = new Uint8Array(288); for (i = 0; i < 288; i++) lens[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8; lh = build(lens); lens = new Uint8Array(30); lens.fill(5); dh = build(lens); }
        else {
          var nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Uint8Array(19), all = new Uint8Array(nl + nd), k = 0;
          for (i = 0; i < nc; i++) cl[ORDER[i]] = bits(3);
          var ch = build(cl);
          while (k < nl + nd) {
            var s = decode(ch), rep, v = 0;
            if (s < 16) { all[k++] = s; continue; }
            if (s === 16) { if (!k) throw new Error("圧縮されたデータが壊れている"); v = all[k - 1]; rep = 3 + bits(2); } else if (s === 17) rep = 3 + bits(3); else rep = 11 + bits(7);
            if (k + rep > nl + nd) throw new Error("圧縮されたデータが壊れている");
            while (rep--) all[k++] = v;
          }
          lh = build(all.subarray(0, nl)); dh = build(all.subarray(nl));
        }
        for (;;) {
          var sym = decode(lh);
          if (sym < 256) { need(1); out[n++] = sym; continue; }
          if (sym === 256) break;
          sym -= 257; if (sym >= 29) throw new Error("圧縮されたデータが壊れている");
          var L = LB[sym] + bits(LE[sym]), ds = decode(dh); if (ds >= 30) throw new Error("圧縮されたデータが壊れている");
          var D = DB[ds] + bits(DE[ds]); if (D > n) throw new Error("圧縮されたデータが壊れている");
          need(L); for (i = 0; i < L; i++, n++) out[n] = out[n - D];
        }
      } else throw new Error("圧縮されたデータが壊れている");
    } while (!last);
    return out.subarray(0, n);
  }
  function ascii85(b) {
    var out = [], t = [], i, c;
    for (i = 0; i < b.length; i++) {
      c = b[i];
      if (c === 126) break;                                            // ~>
      if (c === 122 && !t.length) { out.push(0, 0, 0, 0); continue; }  // z
      if (c < 33 || c > 117) continue;
      t.push(c - 33);
      if (t.length === 5) { var v = (((t[0] * 85 + t[1]) * 85 + t[2]) * 85 + t[3]) * 85 + t[4]; out.push(v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255); t = []; }
    }
    if (t.length > 1) { var m = t.length; while (t.length < 5) t.push(84); var w = (((t[0] * 85 + t[1]) * 85 + t[2]) * 85 + t[3]) * 85 + t[4], r = [w >>> 24 & 255, w >>> 16 & 255, w >>> 8 & 255, w & 255]; for (i = 0; i < m - 1; i++) out.push(r[i]); }
    return Uint8Array.from(out);
  }
  function asciiHex(b) { var s = "", i; for (i = 0; i < b.length && b[i] !== 62; i++) if (b[i] > 32) s += String.fromCharCode(b[i]); if (s.length % 2) s += "0"; var out = new Uint8Array(s.length / 2); for (i = 0; i < out.length; i++) out[i] = parseInt(s.substr(2 * i, 2), 16); return out; }

  var latin = function (b) { var s = "", i, C = 8192; for (i = 0; i < b.length; i += C) s += String.fromCharCode.apply(null, b.subarray(i, Math.min(b.length, i + C))); return s; };

  /* ───────────── 部品を集める ───────────── */
  function Doc(bytes) {
    this.B = bytes; this.S = latin(bytes); this.objs = {}; this.cache = {};
    var S = this.S, re = /(\d+)[ \t\r\n]+\d+[ \t\r\n]+obj\b/g, m;
    while ((m = re.exec(S))) {
      var num = +m[1], start = m.index + m[0].length, e = S.indexOf("endobj", start), st = S.indexOf("stream", start), o = { dict: "", s: -1, e: -1 };
      if (e < 0) e = S.length;
      if (st >= 0 && st < e && /^stream\r?\n/.test(S.substr(st, 8)) && />>\s*$/.test(S.slice(start, st))) {
        o.dict = S.slice(start, st); o.s = st + (S.charAt(st + 6) === "\r" ? 8 : 7);
        var lm = o.dict.match(/\/Length\s+(\d+)(?!\s+\d+\s+R)/), end = lm ? o.s + +lm[1] : -1;
        if (end < 0 || end > S.length || !/^\s*endstream/.test(S.substr(end, 20))) end = S.indexOf("endstream", o.s);
        if (end < 0) end = S.length;
        o.e = end; re.lastIndex = end;
      } else o.dict = S.slice(start, e);
      this.objs[num] = o;
    }
    // まとめて入った部品 (ObjStm) を開く
    var self = this;
    Object.keys(this.objs).forEach(function (k) {
      var ob = self.objs[k]; if (ob.s < 0 || !/\/Type\s*\/ObjStm/.test(ob.dict)) return;
      var d; try { d = latin(self.stream(+k)); } catch (err) { return; }
      var N = +(ob.dict.match(/\/N\s+(\d+)/) || [0, 0])[1], F = +(ob.dict.match(/\/First\s+(\d+)/) || [0, 0])[1], head = d.slice(0, F).trim().split(/\s+/).map(Number), i;
      for (i = 0; i < N; i++) { var nn = head[2 * i], off = head[2 * i + 1], nx = i + 1 < N ? head[2 * i + 3] : d.length - F; if (!(nn in self.objs) || self.objs[nn].s < 0 && !self.objs[nn].dict.trim()) self.objs[nn] = { dict: d.slice(F + off, F + nx), s: -1, e: -1 }; }
    });
  }
  // 部品 num のデータ (圧縮を解いたもの)
  Doc.prototype.stream = function (num) {
    if (this.cache[num]) return this.cache[num];
    var o = this.objs[num]; if (!o || o.s < 0) return new Uint8Array(0);
    var data = this.B.subarray(o.s, o.e), fm = o.dict.match(/\/Filter\s*(\[[^\]]*\]|\/[A-Za-z0-9]+)/), filters = fm ? fm[1].match(/\/[A-Za-z0-9]+/g) || [] : [], i;
    for (i = 0; i < filters.length; i++) {
      var f = filters[i];
      if (f === "/FlateDecode" || f === "/Fl") data = inflate(data, 2);
      else if (f === "/ASCII85Decode" || f === "/A85") data = ascii85(data);
      else if (f === "/ASCIIHexDecode" || f === "/AHx") data = asciiHex(data);
      else throw new Error("読めない圧縮の方式 " + f);
    }
    return (this.cache[num] = data);
  };
  // 辞書の文字列 text の /key の値を、辞書の文字列で返す (参照ならたどる)。無ければ ""
  Doc.prototype.sub = function (text, key) {
    var m = new RegExp("/" + key + "(?![A-Za-z0-9])\\s*").exec(text); if (!m) return "";
    var rest = text.slice(m.index + m[0].length), r = /^(\d+)\s+\d+\s+R/.exec(rest);
    if (r) return this.objs[+r[1]] ? this.objs[+r[1]].dict : "";
    if (rest.slice(0, 2) === "<<") { var depth = 0, i; for (i = 0; i < rest.length - 1; i++) { var two = rest.substr(i, 2); if (two === "<<") { depth++; i++; } else if (two === ">>") { depth--; i++; if (!depth) return rest.slice(0, i + 1); } } }
    if (rest.charAt(0) === "[") { var j = rest.indexOf("]"); return j < 0 ? "" : rest.slice(0, j + 1); }
    return "";
  };
  var refs = function (text) { var out = [], re = /(\d+)\s+\d+\s+R/g, m; while ((m = re.exec(text))) out.push(+m[1]); return out; };
  Doc.prototype.pages = function () {
    var self = this, out = [], seen = {}, root = null;
    Object.keys(this.objs).forEach(function (k) { if (/\/Type\s*\/Catalog/.test(self.objs[k].dict)) root = self.objs[k].dict; });
    var walk = function (num, depth) {
      var o = self.objs[num]; if (!o || seen[num] || depth > 40) return; seen[num] = true;
      if (/\/Type\s*\/Pages\b/.test(o.dict) || /\/Kids\b/.test(o.dict)) refs(self.kids(o.dict)).forEach(function (n) { walk(n, depth + 1); });
      else if (/\/Type\s*\/Page\b/.test(o.dict) || /\/Contents\b/.test(o.dict)) out.push(num);
    };
    if (root) { var pr = /\/Pages\s+(\d+)\s+\d+\s+R/.exec(root); if (pr) walk(+pr[1], 0); }
    if (!out.length) Object.keys(this.objs).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) { if (/\/Type\s*\/Page(?![a-zA-Z])/.test(self.objs[k].dict)) out.push(k); });
    return out;
  };
  Doc.prototype.kids = function (dict) { var m = /\/Kids\s*/.exec(dict); if (!m) return ""; var rest = dict.slice(m.index + m[0].length); if (rest.charAt(0) === "[") return rest.slice(0, rest.indexOf("]") + 1); var r = /^(\d+)\s+\d+\s+R/.exec(rest); return r && this.objs[+r[1]] ? this.objs[+r[1]].dict : ""; };
  // ページの資源 (親から受け継ぐことがある)
  Doc.prototype.inherited = function (num, key) {
    var d = this.objs[num].dict, i;
    for (i = 0; i < 12; i++) { var v = this.sub(d, key); if (v) return v; var p = /\/Parent\s+(\d+)\s+\d+\s+R/.exec(d); if (!p || !this.objs[+p[1]]) return ""; d = this.objs[+p[1]].dict; }
    return "";
  };

  /* ───────────── 書体: 文字の番号 → 文字 ───────────── */
  var hexStr = function (h) { var s = "", i; for (i = 0; i + 3 < h.length; i += 4) s += String.fromCharCode(parseInt(h.substr(i, 4), 16)); return s; };
  function parseCMap(t) {
    var map = {}, width = 1, m, re, cs = /begincodespacerange\s*<([0-9A-Fa-f]+)>/.exec(t);
    if (cs) width = Math.max(1, cs[1].length >> 1);
    re = /beginbfchar([\s\S]*?)endbfchar/g;
    while ((m = re.exec(t))) { var p = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g, q; while ((q = p.exec(m[1]))) { map[parseInt(q[1], 16)] = hexStr(q[2]); if (!cs) width = Math.max(width, q[1].length >> 1); } }
    re = /beginbfrange([\s\S]*?)endbfrange/g;
    while ((m = re.exec(t))) {
      var p2 = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]*)>|\[([^\]]*)\])/g, r;
      while ((r = p2.exec(m[1]))) {
        var a = parseInt(r[1], 16), b = Math.min(parseInt(r[2], 16), a + 65535), i; if (!cs) width = Math.max(width, r[1].length >> 1);
        if (r[4] !== undefined) { var list = r[4].match(/<([0-9A-Fa-f]*)>/g) || []; for (i = 0; a + i <= b && i < list.length; i++) map[a + i] = hexStr(list[i].slice(1, -1)); }
        else { var base = hexStr(r[3]), head = base.slice(0, -1), lastc = base.charCodeAt(base.length - 1); for (i = 0; a + i <= b; i++) map[a + i] = head + String.fromCharCode(lastc + i); }
      }
    }
    return { map: map, width: width };
  }
  /* Adobe-Japan1 の文字の番号 (CID) → 文字。対応表を持たない日本語の書体 (LaTeX の dvipdfmx など) で使う。
   * 番号は JIS X 0208 の区点の順に並んでいるので、[番号の始まり, 終わり, 区点の通し番号] の組で持ち、文字にはブラウザーの EUC-JP の変換を使う */
  var AJ_J = [634,664,1,667,669,34,674,692,41,694,740,61,741,748,119,749,755,135,756,770,153,771,778,175,780,789,203,790,815,220,816,841,252,842,924,282,925,1010,376,1011,1034,470,1035,1058,502,1059,1091,564,1092,1124,612,1125,4089,1410,4090,7477,4418,7555,7584,1128,7601,7607,1175,7608,7623,1191,8005,8007,8645,8092,8101,8634,8359,8421,8272,8423,8435,8336,8437,8473,8350,8474,8480,8388,8482,8488,8396,8490,8541,8404,8543,8547,8457,8549,8570,8463,8572,8578,8486,8584,8586,8498,8591,8598,8505,8600,8611,8514,8613,8621,8527,8623,8632,8537,8637,8685,8551,8687,8698,8601,8703,8714,8617], AJ_A = [2,60,33,66,92,97,232,243,33,245,290,46,296,322,97], AJ_K = [327,389,65377], ajCache = {}, eucDec = null;
  function kuten(idx) {
    try { eucDec = eucDec || new TextDecoder("euc-jp"); var t = eucDec.decode(Uint8Array.from([0xa1 + Math.floor(idx / 94), 0xa1 + idx % 94])); return t.length === 1 && t !== "�" ? t : ""; } catch (e) { return ""; }
  }
  function aj1(cid) {
    if (ajCache[cid] !== undefined) return ajCache[cid];
    var r = "", i;
    if (cid === 1) r = " "; else if (cid === 633) r = "　";
    for (i = 0; !r && i < AJ_A.length; i += 3) if (cid >= AJ_A[i] && cid <= AJ_A[i + 1]) r = String.fromCharCode(AJ_A[i + 2] + cid - AJ_A[i]);
    for (i = 0; !r && i < AJ_K.length; i += 3) if (cid >= AJ_K[i] && cid <= AJ_K[i + 1]) r = String.fromCharCode(AJ_K[i + 2] + cid - AJ_K[i]);
    for (i = 0; !r && i < AJ_J.length; i += 3) {
      // 組と組のすき間は、前後のずれが同じなら、同じ並びの続きとして読む
      var end = AJ_J[i + 1], nx = AJ_J[i + 3]; if (nx !== undefined && nx - AJ_J[i + 5] === AJ_J[i] - AJ_J[i + 2]) end = nx - 1;
      if (cid >= AJ_J[i] && cid <= end) { r = kuten(AJ_J[i + 2] + cid - AJ_J[i]); break; }
    }
    return (ajCache[cid] = r);
  }
  /* 文字の名前 → 文字 (対応表の代わりに、名前の一覧 /Differences を持つ書体で使う) */
  var GLYPH = {}, ACC = { acute: "́", grave: "̀", circumflex: "̂", dieresis: "̈", tilde: "̃", cedilla: "̧", caron: "̌", ring: "̊", macron: "̄", breve: "̆" };
  ("space: ,exclam:!,quotedbl:\",numbersign:#,dollar:$,percent:%,ampersand:&,quotesingle:',quoteright:’,quoteleft:‘,parenleft:(,parenright:),asterisk:*,plus:+,comma:COMMA,hyphen:-,minus:−,period:.,slash:/,zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,colon:COLON,semicolon:;,less:<,equal:=,greater:>,question:?,at:@,bracketleft:[,backslash:\\,bracketright:],asciicircum:^,underscore:_,grave:`,braceleft:{,bar:|,braceright:},asciitilde:~," +
   "quotedblleft:“,quotedblright:”,endash:–,emdash:—,bullet:•,ellipsis:…,dagger:†,daggerdbl:‡,section:§,paragraph:¶,copyright:©,registered:®,trademark:™,degree:°,plusminus:±,multiply:×,divide:÷,periodcentered:·,fi:fi,fl:fl,ff:ff,ffi:ffi,ffl:ffl,germandbls:ß,ae:æ,oe:œ,oslash:ø,AE:Æ,OE:Œ,Oslash:Ø,dotlessi:ı,exclamdown:¡,questiondown:¿,guillemotleft:«,guillemotright:»,nbspace: ,sterling:£,yen:¥,cent:¢,Euro:€,mu:μ,onehalf:½,onequarter:¼,threequarters:¾,onesuperior:¹,twosuperior:²,threesuperior:³," +
   "alpha:α,beta:β,gamma:γ,delta:δ,epsilon:ε,zeta:ζ,eta:η,theta:θ,iota:ι,kappa:κ,lambda:λ,nu:ν,xi:ξ,omicron:ο,pi:π,rho:ρ,sigma:σ,tau:τ,upsilon:υ,phi:φ,chi:χ,psi:ψ,omega:ω,Alpha:Α,Beta:Β,Gamma:Γ,Delta:Δ,Epsilon:Ε,Zeta:Ζ,Eta:Η,Theta:Θ,Iota:Ι,Kappa:Κ,Lambda:Λ,Mu:Μ,Nu:Ν,Xi:Ξ,Omicron:Ο,Pi:Π,Rho:Ρ,Sigma:Σ,Tau:Τ,Upsilon:Υ,Phi:Φ,Chi:Χ,Psi:Ψ,Omega:Ω,theta1:ϑ,phi1:ϕ,omega1:ϖ,sigma1:ς," +
   "lessequal:≤,greaterequal:≥,notequal:≠,approxequal:≈,similar:∼,congruent:≅,equivalence:≡,infinity:∞,partialdiff:∂,summation:∑,product:∏,integral:∫,radical:√,element:∈,notelement:∉,suchthat:∋,arrowright:→,arrowleft:←,arrowup:↑,arrowdown:↓,arrowboth:↔,arrowdblright:⇒,arrowdblleft:⇐,arrowdblboth:⇔,logicaland:∧,logicalor:∨,logicalnot:¬,intersection:∩,union:∪,propersubset:⊂,propersuperset:⊃,reflexsubset:⊆,reflexsuperset:⊇,gradient:∇,nabla:∇,emptyset:∅,universal:∀,existential:∃,angle:∠,perpendicular:⊥,therefore:∴,proportional:∝,asteriskmath:∗,minute:′,second:″,circleplus:⊕,circlemultiply:⊗,dotmath:⋅,fraction:⁄,angleleft:⟨,angleright:⟩,lozenge:◊,aleph:ℵ")
    .split(",").forEach(function (kv) { var k = kv.indexOf(":"); GLYPH[kv.slice(0, k)] = kv.slice(k + 1).replace("COMMA", ",").replace("COLON", ":"); });
  function glyphName(nm) {
    var n = nm.split(".")[0], m;
    if (GLYPH[n] !== undefined) return GLYPH[n];
    if (/^[A-Za-z]$/.test(n)) return n;
    if ((m = /^uni([0-9A-Fa-f]{4})+$/.test(n) && n.slice(3))) { var s = "", i; for (i = 0; i + 3 < m.length; i += 4) s += String.fromCharCode(parseInt(m.substr(i, 4), 16)); return s; }
    if ((m = /^u([0-9A-Fa-f]{4,6})$/.exec(n))) { try { return String.fromCodePoint(parseInt(m[1], 16)); } catch (e) { return undefined; } }
    if ((m = /^aj(\d+)$/.exec(n))) return aj1(+m[1]) || undefined;
    if ((m = /^([A-Za-z])(acute|grave|circumflex|dieresis|tilde|cedilla|caron|ring|macron|breve)$/.exec(n))) return (m[1] + ACC[m[2]]).normalize("NFC");
    return undefined;
  }
  /* TeX の書体 (Computer Modern) で、対応表が無いときの文字の並び */
  var seq = function (from, chars) { var o = {}, a = Array.from(chars), i; for (i = 0; i < a.length; i++) o[from + i] = a[i]; return o; };
  var TEX_TEXT = Object.assign(seq(0, "ΓΔΘΛΞΠΣΥΦΨΩ"), { 11: "ff", 12: "fi", 13: "fl", 14: "ffi", 15: "ffl", 16: "ı", 25: "ß", 26: "æ", 27: "œ", 28: "ø", 29: "Æ", 30: "Œ", 31: "Ø", 34: "”", 39: "’", 60: "¡", 62: "¿", 92: "“", 96: "‘", 123: "–", 124: "—" });
  var TEX_MATH = Object.assign(seq(0, "ΓΔΘΛΞΠΣΥΦΨΩαβγδϵζηθικλμνξπρστυφχψωεϑϖϱςϕ"), { 58: ".", 59: ",", 60: "<", 61: "/", 62: ">", 64: "∂" });
  var TEX_SYM = { 0: "−", 1: "·", 2: "×", 3: "∗", 4: "÷", 6: "±", 8: "⊕", 10: "⊗", 15: "•", 17: "≡", 18: "⊆", 19: "⊇", 20: "≤", 21: "≥", 24: "∼", 25: "≈", 26: "⊂", 27: "⊃", 28: "≪", 29: "≫", 32: "←", 33: "→", 34: "↑", 35: "↓", 36: "↔", 40: "⇐", 41: "⇒", 44: "⇔", 47: "∝", 48: "′", 49: "∞", 50: "∈", 51: "∋", 56: "∀", 57: "∃", 58: "¬", 59: "∅", 91: "∪", 92: "∩", 94: "∧", 95: "∨", 102: "{", 103: "}", 104: "⟨", 105: "⟩", 106: "|", 107: "∥", 110: "\\", 112: "√", 114: "∇", 115: "∫" };
  var TEX_EX = { 80: "∑", 88: "∑", 81: "∏", 89: "∏", 82: "∫", 90: "∫", 112: "√", 113: "√", 114: "√", 115: "√" };
  var WIN = { 0x80: "€", 0x85: "…", 0x91: "‘", 0x92: "’", 0x93: "“", 0x94: "”", 0x95: "•", 0x96: "–", 0x97: "—", 0x99: "™" };
  var NONE = { kind: "none", width: 2, map: null };
  Doc.prototype.font = function (num) {
    this.fonts = this.fonts || {}; if (this.fonts[num]) return this.fonts[num];
    var o = this.objs[num]; if (!o) return (this.fonts[num] = NONE);
    var d = o.dict, tu = /\/ToUnicode\s+(\d+)\s+\d+\s+R/.exec(d), f = null, type0 = /\/Subtype\s*\/Type0/.test(d);
    if (tu) { try { var c = parseCMap(latin(this.stream(+tu[1]))); if (Object.keys(c.map).length) f = { kind: "map", width: type0 ? Math.max(2, c.width) : 1, map: c.map }; } catch (e) { f = null; } }
    if (type0) {
      // 子の書体 (DescendantFonts) の文字の集まりの名前 (Ordering)
      var desc = this.sub(d, "DescendantFonts"), dn = refs(desc)[0], dd = desc + (dn !== undefined && this.objs[dn] ? this.objs[dn].dict : ""), japan = /\/Ordering\s*\(Japan1\)/.test(dd), enc = (/\/Encoding\s*\/([A-Za-z0-9-]+)/.exec(d) || ["", ""])[1], sub = null;
      if (/^Uni[A-Za-z0-9]+-(UCS2|UTF16)/.test(enc)) sub = { kind: "utf16", width: 2 };
      else if (/RKSJ/.test(enc)) sub = { kind: "sjis", width: 0 };
      else if (/^EUC-/.test(enc)) sub = { kind: "euc", width: 0 };
      else if (/^(H|V|78-H|78-V|Add-H|Add-V|Ext-H|Ext-V)$/.test(enc)) sub = { kind: "jis", width: 2 };
      else if (/^Identity/.test(enc) && japan) sub = { kind: "aj1", width: 2 };
      if (f && sub && sub.kind === "aj1") f.aj1 = true;                       // 対応表に無い番号は、Adobe-Japan1 として読む
      f = f || (sub ? Object.assign({ map: null }, sub) : NONE);
    } else {
      // 1 バイトの書体: 文字の名前の一覧 (/Differences) と、TeX の書体の並び
      var table = {}, base = (/\/BaseFont\s*\/(?:[A-Z]{6}\+)?([A-Za-z0-9-]+)/.exec(d) || ["", ""])[1], em = this.sub(d, "Encoding"), df = /\/Differences\s*\[([\s\S]*?)\]/.exec(em), code = 0, tk, re = /(\d+)|\/([^\s\/\[\]<>()]+)/g;
      if (!tu) {
        if (/^(CMMI|CMMIB)\d/.test(base)) table = Object.assign({}, TEX_MATH); else if (/^(CMSY|CMBSY)\d/.test(base)) table = Object.assign({}, TEX_SYM); else if (/^CMEX\d/.test(base)) table = Object.assign({}, TEX_EX);
        else if (/^(CMR|CMBX|CMTI|CMSL|CMSS|CMCSC|CMB|CMBXTI|CMSSBX|CMSSI|CMDUNH|CMFF|CMU)\d/.test(base)) table = Object.assign({}, TEX_TEXT);
      }
      if (df) while ((tk = re.exec(df[1]))) { if (tk[1] !== undefined) code = +tk[1]; else { var u = glyphName(tk[2]); if (u !== undefined) table[code] = u; else if (!(code in table) && (code < 32 || code > 126)) table[code] = null; code++; } }
      if (f) { f.simple = table; } else f = { kind: "simple", width: 1, map: table, type3: /\/Subtype\s*\/Type3/.test(d) && !df };
    }
    return (this.fonts[num] = f);
  };
  function decodeWith(f, bytes, st) {
    var s = "", i, c, u;
    if (!f || f.kind === "latin") { for (i = 0; i < bytes.length; i++) { c = bytes[i]; s += c === 9 || c === 10 || c === 13 ? " " : c >= 32 ? String.fromCharCode(c) : ""; } return s; }
    if (f.kind === "simple") {
      for (i = 0; i < bytes.length; i++) { c = bytes[i]; u = f.map[c]; if (u === null) st.lost++; else if (u !== undefined) s += u; else if (f.type3) st.lost++; else if (c >= 32 && c < 127) s += String.fromCharCode(c); else if (WIN[c]) s += WIN[c]; else if (c >= 160) s += String.fromCharCode(c); else if (c === 9 || c === 10 || c === 13) s += " "; }
      return s;
    }
    if (f.kind === "utf16") { for (i = 0; i + 1 < bytes.length; i += 2) s += String.fromCharCode(bytes[i] << 8 | bytes[i + 1]); return s; }
    if (f.kind === "sjis" || f.kind === "euc") { try { return new TextDecoder(f.kind === "sjis" ? "shift_jis" : "euc-jp").decode(Uint8Array.from(bytes)); } catch (e) { st.lost += bytes.length >> 1; return ""; } }
    if (f.kind === "jis") { for (i = 0; i + 1 < bytes.length; i += 2) { u = bytes[i] >= 0x21 && bytes[i] <= 0x7e && bytes[i + 1] >= 0x21 && bytes[i + 1] <= 0x7e ? kuten((bytes[i] - 0x21) * 94 + bytes[i + 1] - 0x21) : ""; if (u) s += u; else st.lost++; } return s; }
    if (f.kind === "aj1") { for (i = 0; i + 1 < bytes.length; i += 2) { u = aj1(bytes[i] << 8 | bytes[i + 1]); if (u) s += u; else st.lost++; } return s; }
    if (f.kind === "none") { st.lost += bytes.length >> 1; return ""; }
    for (i = 0; i + f.width <= bytes.length; i += f.width) {
      c = 0; for (var k = 0; k < f.width; k++) c = c << 8 | bytes[i + k]; u = f.map[c];
      if (u === undefined && f.aj1) u = aj1(c) || undefined;
      if (u === undefined && f.simple) { u = f.simple[c]; if (u === null || u === undefined) u = c >= 32 && c < 127 ? String.fromCharCode(c) : undefined; }
      if (u === undefined) st.lost++; else s += u;
    }
    return s;
  }

  /* ───────────── ページの命令から文字を取り出す ───────────── */
  var mul = function (a, b) { return [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]]; };
  Doc.prototype.pageText = function (num, st) {
    var self = this, res = this.inherited(num, "Resources"), names = function (dict) { var out = {}, m, re = /\/([^\s\/<>\[\]()]+)\s+(\d+)\s+\d+\s+R/g; while ((m = re.exec(dict))) out[m[1]] = +m[2]; return out; }, fonts0 = names(this.sub(res, "Font")), xobjs0 = names(this.sub(res, "XObject"));
    var cm = /\/Contents\s*/.exec(this.objs[num].dict), ids = [];
    if (cm) { var rest = this.objs[num].dict.slice(cm.index + cm[0].length); if (rest.charAt(0) === "[") ids = refs(rest.slice(0, rest.indexOf("]") + 1)); else { var r1 = /^(\d+)\s+\d+\s+R/.exec(rest); if (r1) { var t = this.objs[+r1[1]]; ids = t && t.s < 0 && /^\s*\[/.test(t.dict) ? refs(t.dict) : [+r1[1]]; } } }
    var src = ids.map(function (id) { try { return latin(self.stream(id)); } catch (e) { st.skipped++; return ""; } }).join("\n");
    var lines = [], cur = "", lastY = null, font = null, ctm = [1, 0, 0, 1, 0, 0], stack = [], tlm = [1, 0, 0, 1, 0, 0], moved = false, lineEm = 0, forms = 0, active = {}, prevY = 0, shifted = false, lead = 12, lastLen = 0, lastX = 0, lastW = 0, size = 10, wide = false;
    var flush = function () { if (cur.trim()) lines.push(cur.replace(/[ \n\r]+/g, " ").replace(/ ?\t[ \t]*/g, "\t").trim()); cur = ""; lastW = 0; };
    // 同じ行で、前の文字の終わりから大きく離れていれば、表の列の区切り (タブ) とみなす
    var place = function () { var t = mul(tlm, ctm), y = t[5], x = t[4], em = size * Math.abs(tlm[3] || 1) * Math.abs(ctm[3] || 1); // 上付き・下付きの小さな上下 (文字の高さの半分より小さい) は、同じ行のまま
      if (lastY === null || Math.abs(y - lastY) > Math.max(2, 0.45 * Math.max(em, lineEm))) { flush(); lastY = y; lineEm = em; shifted = false; } else { shifted = Math.abs(y - prevY) > 0.5; if (cur && lastW && x - (lastX + lastW) > Math.max(1.5 * em, 0.25 * lastW) && !/\t$/.test(cur)) cur += "\t"; if (em > lineEm) lineEm = em; } prevY = y; lastX = x; lastW = 0; moved = true; };
    var show = function (bytes) { var s = decodeWith(font, bytes, st); if (!s) return; if (moved && !shifted && cur && lastLen > 1 && /[A-Za-z0-9,.;:)]$/.test(cur) && /^[A-Za-z0-9(]/.test(s)) cur += " "; moved = false; lastLen = s.length; cur += s; var em = size * Math.abs(tlm[3] || 1) * Math.abs(ctm[3] || 1), k, w = 0; for (k = 0; k < s.length; k++) w += s.charCodeAt(k) > 0x2e7f ? 1 : 0.55; lastW += w * em; };
    var num1 = function (k) { var v = ops[ops.length - k]; return typeof v === "number" ? v : 0; };
    var ops = [], run = function (src, fonts, xobjs, depth) { var i = 0, n = src.length; ops = [];
    while (i < n) {
      var c = src.charAt(i);
      if (c === " " || c === "\n" || c === "\r" || c === "\t" || c === "\f" || c === "\0") { i++; continue; }
      if (c === "%") { while (i < n && src.charAt(i) !== "\n" && src.charAt(i) !== "\r") i++; continue; }
      if (c === "(") {
        var depth = 1, b = []; i++;
        while (i < n && depth) {
          var ch = src.charCodeAt(i++);
          if (ch === 92) { var e = src.charAt(i++), o3; if (e === "n") b.push(10); else if (e === "r") b.push(13); else if (e === "t") b.push(9); else if (e === "b") b.push(8); else if (e === "f") b.push(12); else if (/[0-7]/.test(e)) { o3 = e; while (o3.length < 3 && /[0-7]/.test(src.charAt(i))) o3 += src.charAt(i++); b.push(parseInt(o3, 8) & 255); } else if (e === "\r") { if (src.charAt(i) === "\n") i++; } else if (e !== "\n") b.push(e.charCodeAt(0)); }
          else if (ch === 40) { depth++; b.push(ch); } else if (ch === 41) { depth--; if (depth) b.push(ch); } else b.push(ch);
        }
        ops.push({ str: b }); continue;
      }
      if (c === "<" && src.charAt(i + 1) !== "<") { var j = src.indexOf(">", i); if (j < 0) break; var hx = src.slice(i + 1, j).replace(/[^0-9A-Fa-f]/g, ""), hb = []; if (hx.length % 2) hx += "0"; for (var q = 0; q < hx.length; q += 2) hb.push(parseInt(hx.substr(q, 2), 16)); ops.push({ str: hb }); i = j + 1; continue; }
      if (c === "<" || c === ">") { i += 2; continue; }
      if (c === "[") { ops.push("["); i++; continue; }
      if (c === "]") { var arr = [], x; while (ops.length && (x = ops.pop()) !== "[") arr.unshift(x); ops.push({ arr: arr }); i++; continue; }
      if (c === "/") { var s0 = i + 1; i++; while (i < n && !/[\s\/<>\[\]()%]/.test(src.charAt(i))) i++; ops.push({ name: src.slice(s0, i) }); continue; }
      var s1 = i; while (i < n && !/[\s\/<>\[\]()%]/.test(src.charAt(i))) i++;
      if (i === s1) { i++; continue; }
      var tok = src.slice(s1, i);
      if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(tok)) { ops.push(+tok); continue; }
      switch (tok) {
        case "q": stack.push(ctm); break;
        case "Q": if (stack.length) ctm = stack.pop(); break;
        case "cm": ctm = mul([num1(6), num1(5), num1(4), num1(3), num1(2), num1(1)], ctm); break;
        case "BT": tlm = [1, 0, 0, 1, 0, 0]; break;
        case "Tf": size = Math.abs(num1(1)) || 10; var nm = ops[ops.length - 2]; font = nm && nm.name !== undefined && fonts[nm.name] !== undefined ? self.font(fonts[nm.name]) : NONE; break;
        case "TL": lead = num1(1); break;
        case "Td": case "TD": if (tok === "TD") lead = -num1(1); tlm = mul([1, 0, 0, 1, num1(2), num1(1)], tlm); place(); break;
        case "Tm": tlm = [num1(6), num1(5), num1(4), num1(3), num1(2), num1(1)]; place(); break;
        case "T*": tlm = mul([1, 0, 0, 1, 0, -(lead || 12)], tlm); place(); break;
        case "Tj": var a1 = ops[ops.length - 1]; if (a1 && a1.str) show(a1.str); break;
        case "'": case "\"": tlm = mul([1, 0, 0, 1, 0, -(lead || 12)], tlm); place(); var a2 = ops[ops.length - 1]; if (a2 && a2.str) show(a2.str); break;
        case "TJ": var a3 = ops[ops.length - 1]; if (a3 && a3.arr) a3.arr.forEach(function (el) { if (el && el.str) show(el.str); else if (typeof el === "number" && el < -200 && cur && !/\s$/.test(cur) && font && font.width === 1) cur += " "; }); break;
        case "S": case "s": case "f": case "F": case "f*": case "B": case "B*": case "b": case "b*": st.shapes++; break;
        // 部品 (Form XObject) の中の文字も読む: 論文に貼り込まれた図や、ページの下地など
        case "Do": var xn = ops[ops.length - 1], xid = xn && xn.name !== undefined ? xobjs[xn.name] : undefined, xo = xid !== undefined ? self.objs[xid] : null;
          if (xo && depth < 8 && forms < 4000 && !active[xid] && /\/Subtype\s*\/Form\b/.test(xo.dict)) {
            forms++; var xs = ""; try { xs = latin(self.stream(xid)); } catch (e2) { st.skipped++; }
            var mm = /\/Matrix\s*\[([^\]]*)\]/.exec(xo.dict), mv = mm ? mm[1].trim().split(/\s+/).map(Number) : null, xr = self.sub(xo.dict, "Resources"), keep = [ctm, font, size, tlm, stack];
            if (mv && mv.length === 6 && mv.every(isFinite)) ctm = mul(mv, ctm);
            stack = []; active[xid] = true; if (xs) run(xs, xr ? names(self.sub(xr, "Font")) : fonts, xr ? names(self.sub(xr, "XObject")) : xobjs, depth + 1);
            active[xid] = false; ctm = keep[0]; font = keep[1]; size = keep[2]; tlm = keep[3]; stack = keep[4];
          } break;
        case "BI": st.images++; var ei = src.indexOf("EI", i); i = ei < 0 ? n : ei + 2; break;
      }
      ops = [];
    } };
    run(src, fonts0, xobjs0, 0);
    flush();
    return lines;
  };
  // 行をつないで段落にする: 幅いっぱいの行は次の行につなぐ。短い行 (見出しや段落の終わり) は、そこで切る
  function joinLines(lines) {
    var wid = function (s) { var w = 0, i; for (i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0x2e7f ? 2 : 1; return w; };
    var ws = lines.map(wid).sort(function (a, b) { return a - b; }), full = ws.length ? ws[Math.floor(ws.length * 0.9)] : 0, out = [], cur = "";
    lines.forEach(function (l) {
      if (cur && /\t/.test(l)) { out.push(cur); cur = ""; }
      if (cur) cur += /[A-Za-z0-9,.;:)]$/.test(cur) && /^[A-Za-z0-9(]/.test(l) ? " " + l : cur.slice(-1) === "-" && /^[a-z]/.test(l) ? (cur = cur.slice(0, -1), l) : l; else cur = l;
      if (wid(l) < 0.8 * full || lines.length < 4 || /\t/.test(l)) { out.push(cur); cur = ""; }
    });
    if (cur) out.push(cur);
    return out;
  }
  // PDF のバイト列 → {ok, text, pages, chars, lost, error}
  function text(bytes) {
    var out = { ok: false, text: "", pages: 0, chars: 0, lost: 0, skipped: 0, images: 0, shapes: 0, error: "" };
    try {
      if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
      var head = latin(bytes.subarray(0, 1024));
      if (head.indexOf("%PDF-") < 0) { out.error = "PDF の文書ではありません。"; return out; }
      var doc = new Doc(bytes);
      if (/\/Encrypt\s+\d+\s+\d+\s+R|\/Encrypt\s*<</.test(doc.S.slice(Math.max(0, doc.S.length - 4096))) || Object.keys(doc.objs).some(function (k) { return /\/Type\s*\/XRef/.test(doc.objs[k].dict) && /\/Encrypt\b/.test(doc.objs[k].dict); })) { out.error = "暗号やパスワードで保護された PDF は、読み込めません。"; return out; }
      var pages = doc.pages(), parts = [];
      Object.keys(doc.objs).forEach(function (k) { if (/\/Subtype\s*\/Image\b/.test(doc.objs[k].dict)) out.images++; });
      out.pages = pages.length;
      pages.forEach(function (p) { var ls; try { ls = doc.pageText(p, out); } catch (e) { out.skipped++; ls = []; } if (ls.length) parts.push(joinLines(ls).join("\n")); });
      out.text = parts.join("\n").replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim(); out.tabs = (out.text.match(/\t/g) || []).length; out.chars = out.text.length;
      if (!out.pages) out.error = "PDF のページを見つけられませんでした (壊れているか、対応していない形式です)。";
      else if (out.chars < 20) out.error = out.lost > 20 ? "この PDF の書体は、文字の対応表を持っていないため、文字を取り出せません。" : "この PDF から文字を取り出せませんでした。スキャンした画像の PDF かもしれません。";
      else out.ok = true;
    } catch (e) { out.error = "PDF を読めませんでした: " + (e && e.message || e); }
    return out;
  }

  // Word の文書 (.docx = ZIP に入った XML) → {ok, text, images, error}
  function docx(bytes) {
    var out = { ok: false, text: "", chars: 0, images: 0, formulas: 0, error: "" };
    try {
      if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
      var u16 = function (p) { return bytes[p] | bytes[p + 1] << 8; }, u32 = function (p) { return (bytes[p] | bytes[p + 1] << 8 | bytes[p + 2] << 16 | bytes[p + 3] << 24) >>> 0; }, e = bytes.length - 22, xml = null;
      while (e >= 0 && u32(e) !== 0x06054b50) e--;
      if (e < 0) { out.error = "Word の文書 (.docx) ではありません。"; return out; }
      var n = u16(e + 10), p = u32(e + 16), i;
      for (i = 0; i < n && u32(p) === 0x02014b50; i++) {
        var method = u16(p + 10), csize = u32(p + 20), nl = u16(p + 28), xl = u16(p + 30), cl = u16(p + 32), lo = u32(p + 42), name = latin(bytes.subarray(p + 46, p + 46 + nl));
        if (/^word\/media\//.test(name)) out.images++;
        if (name === "word/document.xml") { var ds = lo + 30 + u16(lo + 26) + u16(lo + 28), raw = bytes.subarray(ds, ds + csize); xml = method === 8 ? inflate(raw, 0) : method === 0 ? raw : null; }
        p += 46 + nl + xl + cl;
      }
      if (!xml) { out.error = "Word の文書の本文を見つけられませんでした (古い .doc の形式は読めません)。"; return out; }
      var t = new TextDecoder("utf-8").decode(xml); out.formulas = (t.match(/<m:oMath[ >]/g) || []).length;
      out.text = t.replace(/<w:tc>[\s\S]*?<\/w:tc>/g, function (c) { return c.replace(/<\/w:p>|<w:br\/>/g, " ").replace(/<[^>]+>/g, "").trim() + " | "; }).replace(/<w:tab\/>/g, " ").replace(/<\/w:p>|<w:br\/>|<\/w:tr>/g, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/[ \t]+\n/g, "\n").trim();
      out.chars = out.text.length; if (out.chars < 20) out.error = "この Word の文書から文字を取り出せませんでした。"; else out.ok = true;
    } catch (err) { out.error = "Word の文書を読めませんでした: " + (err && err.message || err); }
    return out;
  }

  var api = { docx: docx, text: text, inflate: inflate, ascii85: ascii85, parseCMap: parseCMap, joinLines: joinLines };
  global.BadaMostikPdf = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : this);
