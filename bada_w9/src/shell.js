/* ============================================================================
 * shell.js — Bada w9 の中で動く bash 互換シェル (部分集合) と仮想ファイル系。
 *
 * タブレットの APK の中では本物の GNU bash は動かせないので、端末 (mlterm 風)
 * の中で動くシェルをここに実装している。対応しているもの:
 *   ・引用 '…' "…" \x   ・変数 $X ${X} $? $HOME ~   ・X=値 / export
 *   ・ワイルドカード * ?   ・コマンド置換 $(…)
 *   ・; && || |   ・リダイレクト > >> <   ・# 注釈   ・履歴と Tab 補完
 *   ・bash FILE / source FILE / ./FILE でスクリプト実行
 * 対応していないもの: if / for / while / 関数 / ジョブ制御 / ヒアドキュメント。
 *
 * DOM に触らない。端末とのやりとりは io だけ:
 *   io.print(text)            出力 (ANSI 色つき)
 *   io.readLine(prompt, opt)  一行読む → Promise<string|null>  (null = Ctrl-D)
 *                             Ctrl-C のときは { interrupt:true } で reject
 *   io.clear()   io.edit(path, text) → Promise   io.open(kind, arg)   io.close()
 * ==========================================================================*/

/* ── 仮想ファイル系 ─────────────────────────────────────────────── */
function w9Vfs(store, seed){
  var files = {}, dirs = { "/": 1 };
  function norm(cwd, p){
    if (p == null || p === "") p = ".";
    if (p === "~" || p.indexOf("~/") === 0) p = "/home/bada" + p.slice(1);
    if (p.charAt(0) !== "/") p = cwd + "/" + p;
    var out = [];
    p.split("/").forEach(function(s){ if (!s || s === ".") return; if (s === "..") out.pop(); else out.push(s); });
    return "/" + out.join("/");
  }
  function parent(p){ var i = p.lastIndexOf("/"); return i <= 0 ? "/" : p.slice(0, i); }
  function base(p){ return p.slice(p.lastIndexOf("/") + 1); }
  function mkdirp(p){ if (p === "/") return; mkdirp(parent(p)); if (files[p] != null) throw new Error(p + ": ファイルがあります"); dirs[p] = 1; }
  function save(){ if (!store) return; try { store.setItem("w9.vfs", JSON.stringify({ files: files, dirs: Object.keys(dirs) })); } catch (e){} }
  var fs = {
    norm: norm, parent: parent, base: base,
    isDir: function(p){ return !!dirs[p]; },
    isFile: function(p){ return files[p] != null; },
    exists: function(p){ return !!dirs[p] || files[p] != null; },
    read: function(p){ if (dirs[p]) throw new Error(p + ": ディレクトリです"); if (files[p] == null) throw new Error(p + ": そのようなファイルやディレクトリはありません"); return files[p]; },
    write: function(p, s){ if (dirs[p]) throw new Error(p + ": ディレクトリです"); if (!dirs[parent(p)]) throw new Error(parent(p) + ": そのようなディレクトリはありません"); files[p] = String(s); save(); },
    mkdir: function(p, deep){ if (fs.exists(p)){ if (deep && dirs[p]) return; throw new Error(p + ": すでにあります"); } if (deep) mkdirp(p); else { if (!dirs[parent(p)]) throw new Error(parent(p) + ": そのようなディレクトリはありません"); dirs[p] = 1; } save(); },
    list: function(p){
      if (!dirs[p]) throw new Error(p + ": ディレクトリではありません");
      var pre = p === "/" ? "/" : p + "/", seen = {};
      Object.keys(files).concat(Object.keys(dirs)).forEach(function(k){ if (k !== p && k.indexOf(pre) === 0 && k.indexOf("/", pre.length) < 0) seen[k.slice(pre.length)] = 1; });
      return Object.keys(seen).sort();
    },
    rm: function(p, deep){
      if (files[p] != null){ delete files[p]; save(); return; }
      if (!dirs[p]) throw new Error(p + ": そのようなファイルやディレクトリはありません");
      if (p === "/") throw new Error("/ は消せません");
      var kids = fs.list(p);
      if (kids.length && !deep) throw new Error(p + ": ディレクトリは空ではありません (rm -r)");
      var pre = p + "/";
      Object.keys(files).forEach(function(k){ if (k.indexOf(pre) === 0) delete files[k]; });
      Object.keys(dirs).forEach(function(k){ if (k === p || k.indexOf(pre) === 0) delete dirs[k]; });
      save();
    },
    reset: function(){ files = {}; dirs = { "/": 1 }; plant(true); save(); }
  };
  function plant(force){
    Object.keys(seed || {}).forEach(function(p){
      if (p.charAt(p.length - 1) === "/"){ mkdirp(p.slice(0, -1)); return; }
      mkdirp(parent(p)); if (force || files[p] == null) files[p] = seed[p];
    });
  }
  var loaded = null;
  if (store){ try { loaded = JSON.parse(store.getItem("w9.vfs") || "null"); } catch (e){ loaded = null; } }
  if (loaded && loaded.files && loaded.dirs){ files = loaded.files; loaded.dirs.forEach(function(d){ dirs[d] = 1; }); }
  /* 種のファイル: 無いものだけ足す (利用者が書き換えたものは上書きしない) */
  plant(false);
  return fs;
}

/* ── 字句解析 ───────────────────────────────────────────────────
 * 行 → トークン列。語は [{t:文字列, q:"" | "'" | '"'}] の部品の並び。
 * 演算子は {op:"|"} など。$(…) は部品 {sub:"…", q:…} として残す。 */
function w9Lex(line){
  var toks = [], i = 0, n = line.length, word = null;
  function part(t, q){ if (!word) word = []; var l = word[word.length - 1]; if (l && l.q === q && l.sub == null) l.t += t; else word.push({ t: t, q: q }); }
  function flush(){ if (word){ toks.push({ word: word }); word = null; } }
  function subst(q){
    var depth = 1, j = i + 2;
    for (; j < n && depth; j++){ if (line.charAt(j) === "(") depth++; else if (line.charAt(j) === ")") depth--; }
    if (depth) throw new Error("$( が閉じていません");
    if (!word) word = []; word.push({ sub: line.slice(i + 2, j - 1), q: q, t: "" }); i = j;
  }
  while (i < n){
    var c = line.charAt(i);
    if (c === " " || c === "\t"){ flush(); i++; continue; }
    if (c === "\n"){ flush(); toks.push({ op: ";" }); i++; continue; }
    if (c === "#" && !word){ while (i < n && line.charAt(i) !== "\n") i++; continue; }
    if (c === "'"){ var e = line.indexOf("'", i + 1); if (e < 0) throw new Error("' が閉じていません"); part(line.slice(i + 1, e), "'"); i = e + 1; continue; }
    if (c === '"'){
      i++; part("", '"');
      while (i < n && line.charAt(i) !== '"'){
        if (line.charAt(i) === "\\" && i + 1 < n && '"\\$`'.indexOf(line.charAt(i + 1)) >= 0){ part(line.charAt(i + 1), "'"); i += 2; continue; }
        if (line.charAt(i) === "$" && line.charAt(i + 1) === "("){ subst('"'); continue; }
        part(line.charAt(i), '"'); i++;
      }
      if (i >= n) throw new Error('" が閉じていません');
      i++; continue;
    }
    if (c === "\\"){ if (i + 1 < n){ part(line.charAt(i + 1), "'"); i += 2; } else i++; continue; }
    if (c === "$" && line.charAt(i + 1) === "("){ subst(""); continue; }
    if (c === "&" && line.charAt(i + 1) === "&"){ flush(); toks.push({ op: "&&" }); i += 2; continue; }
    if (c === "|" && line.charAt(i + 1) === "|"){ flush(); toks.push({ op: "||" }); i += 2; continue; }
    if (c === ">" && line.charAt(i + 1) === ">"){ flush(); toks.push({ op: ">>" }); i += 2; continue; }
    if (c === "|" || c === ";" || c === ">" || c === "<" || c === "&"){ flush(); toks.push({ op: c === "&" ? ";" : c }); i++; continue; }
    part(c, ""); i++;
  }
  flush();
  return toks;
}
/* トークン列 → [{pipe:[{words, redir:[{op,word}]}], join:";"|"&&"|"||"}] */
function w9Parse(line){
  var toks = w9Lex(line), list = [], pipe = [], cmd = { words: [], redir: [] };
  function endCmd(){ if (cmd.words.length || cmd.redir.length) pipe.push(cmd); cmd = { words: [], redir: [] }; }
  function endPipe(join){ endCmd(); if (pipe.length) list.push({ pipe: pipe, join: join }); else if (join !== ";") throw new Error("構文エラー: " + join + " の前にコマンドがありません"); pipe = []; }
  for (var i = 0; i < toks.length; i++){
    var t = toks[i];
    if (t.word){ cmd.words.push(t.word); continue; }
    if (t.op === "|"){ if (!cmd.words.length) throw new Error("構文エラー: | の前にコマンドがありません"); endCmd(); continue; }
    if (t.op === ">" || t.op === ">>" || t.op === "<"){
      var nx = toks[++i]; if (!nx || !nx.word) throw new Error("構文エラー: " + t.op + " の後にファイル名がありません");
      cmd.redir.push({ op: t.op, word: nx.word }); continue;
    }
    endPipe(t.op);
  }
  endPipe(";");
  return list;
}

/* ── シェル本体 ─────────────────────────────────────────────── */
function w9Shell(io, fs, programs){
  var sh = {
    io: io, fs: fs, cwd: "/home/bada", status: 0, history: [], exited: false,
    env: { HOME: "/home/bada", USER: "bada", SHELL: "/bin/bash", TERM: "mlterm", LANG: "ja_JP.UTF-8", EDITOR: "vim", PATH: "/usr/local/bin:/usr/bin:/bin", PS1: "\\u@w9:\\w\\$ " }
  };
  var C = {};
  sh.commands = C;
  function path(p){ return fs.norm(sh.cwd, p); }
  sh.path = path;
  function tilde(p){ return p === sh.env.HOME ? "~" : p.indexOf(sh.env.HOME + "/") === 0 ? "~" + p.slice(sh.env.HOME.length) : p; }
  sh.prompt = function(){ return "\u001b[32mbada@w9\u001b[0m:\u001b[34m" + tilde(sh.cwd) + "\u001b[0m$ "; };

  function vars(s){
    return s.replace(/\$(\?|[A-Za-z_][A-Za-z0-9_]*|\{[A-Za-z_][A-Za-z0-9_]*\})/g, function(_, k){
      if (k === "?") return String(sh.status);
      if (k.charAt(0) === "{") k = k.slice(1, -1);
      return sh.env[k] == null ? "" : sh.env[k];
    });
  }
  function globRe(s){ return new RegExp("^" + s.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]") + "$"); }
  function glob(pat){
    var abs = pat.charAt(0) === "/", segs = pat.split("/").filter(function(x){ return x; }), found = [abs ? "/" : sh.cwd];
    var shown = abs ? ["/"] : [""];
    for (var i = 0; i < segs.length; i++){
      var nf = [], ns = [];
      for (var j = 0; j < found.length; j++){
        var d = found[j], pre = shown[j];
        if (!/[*?]/.test(segs[i])){
          var p = fs.norm(d, segs[i]);
          if (fs.exists(p) || segs[i] === ".." || segs[i] === "."){ nf.push(p); ns.push(pre + segs[i] + (i < segs.length - 1 ? "/" : "")); }
          continue;
        }
        if (!fs.isDir(d)) continue;
        var re = globRe(segs[i]);
        fs.list(d).forEach(function(name){
          if (name.charAt(0) === "." && segs[i].charAt(0) !== ".") return;
          if (re.test(name)){ nf.push(fs.norm(d, name)); ns.push(pre + name + (i < segs.length - 1 ? "/" : "")); }
        });
      }
      found = nf; shown = ns;
    }
    return shown.sort();
  }
  /* 語 (部品の並び) → 文字列の配列 (ワイルドカードで増えることがある) */
  async function expand(word){
    var s = "", wild = false, pat = "";
    for (var i = 0; i < word.length; i++){
      var p = word[i], t;
      if (p.sub != null){ t = (await capture(p.sub)).replace(/\n+$/, ""); if (p.q === "") t = t.replace(/\s+/g, " "); }
      else if (p.q === "'") t = p.t;
      else { t = vars(p.t); if (p.q === "" && i === 0 && (t === "~" || t.indexOf("~/") === 0)) t = sh.env.HOME + t.slice(1); }
      s += t;
      if (p.q === "" && p.sub == null && /[*?]/.test(t)){ wild = true; pat += t; } else pat += t.replace(/[*?]/g, "\u0000");
    }
    if (wild && pat.indexOf("\u0000") < 0){ var g = glob(pat); if (g.length) return g; }
    return [s];
  }
  async function expandAll(words){ var out = []; for (var i = 0; i < words.length; i++) out = out.concat(await expand(words[i])); return out; }

  /* 一つのコマンドを動かす。out は文字列を受け取る関数。 */
  async function runCmd(argv, stdin, out, tty){
    var m;
    while (argv.length && (m = argv[0].match(/^([A-Za-z_][A-Za-z0-9_]*)=([\s\S]*)$/))){ sh.env[m[1]] = m[2]; argv = argv.slice(1); }
    if (!argv.length) return 0;
    var name = argv[0], args = argv.slice(1);
    var ctx = { sh: sh, fs: fs, io: io, stdin: stdin, tty: tty, out: out, err: function(s){ io.print("\u001b[31m" + s + "\u001b[0m\n"); },
                readLine: function(p, o){ return io.readLine(p, o); }, path: path, run: sh.run, capture: capture };
    var fn = C[name] || (programs && programs[name]);
    if (!fn && name.indexOf("/") >= 0){
      var f = path(name);
      if (fs.isFile(f)) return await script(fs.read(f), out);
      ctx.err("bash: " + name + ": そのようなファイルやディレクトリはありません"); return 127;
    }
    if (!fn){ ctx.err("bash: " + name + ": コマンドが見つかりません  (help で一覧)"); return 127; }
    try { var r = await fn(args, ctx); return typeof r === "number" ? r : 0; }
    catch (e){ if (e && e.interrupt) throw e; ctx.err(name + ": " + (e && e.message ? e.message : e)); return 1; }
  }
  async function runPipe(pipe, sink){
    var data = null, status = 0;
    for (var i = 0; i < pipe.length; i++){
      var cmd = pipe[i], argv = await expandAll(cmd.words), last = i === pipe.length - 1, buf = "", target = null, append = false, stdin = data;
      for (var r = 0; r < cmd.redir.length; r++){
        var f = path((await expand(cmd.redir[r].word))[0]);
        if (cmd.redir[r].op === "<") stdin = fs.read(f); else { target = f; append = cmd.redir[r].op === ">>"; }
      }
      var live = last && !target && !sink;
      var out = live ? function(s){ io.print(s); } : function(s){ buf += s; };
      try { status = await runCmd(argv, stdin, out, live && stdin == null); }
      catch (e){ if (e && e.interrupt) throw e; io.print("\u001b[31m" + (e.message || e) + "\u001b[0m\n"); status = 1; }
      if (target){ try { fs.write(target, append && fs.isFile(target) ? fs.read(target) + buf : buf); } catch (e2){ io.print("\u001b[31mbash: " + e2.message + "\u001b[0m\n"); status = 1; } buf = ""; }
      if (last && sink && !target) sink(buf);
      data = buf;
      if (sh.exited) break;
    }
    return status;
  }
  async function runList(line, sink){
    var list = w9Parse(line), skip = false;
    for (var i = 0; i < list.length; i++){
      if (!skip) sh.status = await runPipe(list[i].pipe, sink);
      if (sh.exited) break;
      skip = list[i].join === "&&" ? sh.status !== 0 : list[i].join === "||" ? sh.status === 0 : false;
      if (skip && list[i].join === ";") skip = false;
    }
    return sh.status;
  }
  async function capture(line){ var buf = ""; await runList(line, function(s){ buf += s; }); return buf; }
  async function script(src, out){
    /* 行末の \ は次の行へ続く */
    var lines = src.replace(/\\\n/g, " ").split("\n");
    for (var i = 0; i < lines.length && !sh.exited; i++){
      if (i === 0 && /^#!/.test(lines[i])) continue;
      if (out) await runList(lines[i], out); else await runList(lines[i]);
    }
    return sh.status;
  }
  /* 一行を実行する。構文エラーは表示して状態 2。Ctrl-C は 130。 */
  sh.run = async function(line){
    try { return await runList(line); }
    catch (e){
      if (e && e.interrupt){ io.print("^C\n"); sh.status = 130; return 130; }
      io.print("\u001b[31mbash: " + (e && e.message ? e.message : e) + "\u001b[0m\n"); sh.status = 2; return 2;
    }
  };
  sh.script = script;
  sh.capture = capture;
  /* Tab 補完: 行 → { line, list }。候補が一つなら line が伸びる。 */
  sh.complete = function(line){
    var m = line.match(/(\S*)$/), w = m[1], head = line.slice(0, line.length - w.length), first = !/\S/.test(head) || /[|;&]\s*$/.test(head), cands;
    if (first && w.indexOf("/") < 0) cands = Object.keys(C).concat(Object.keys(programs || {})).filter(function(k){ return k.indexOf(w) === 0; }).sort().map(function(k){ return k + " "; });
    else {
      var cut = w.lastIndexOf("/"), dir = cut < 0 ? "" : w.slice(0, cut + 1), stem = w.slice(cut + 1), d = path(dir || ".");
      cands = fs.isDir(d) ? fs.list(d).filter(function(k){ return k.indexOf(stem) === 0 && (stem.charAt(0) === "." || k.charAt(0) !== "."); }).map(function(k){ return dir + k + (fs.isDir(fs.norm(d, k)) ? "/" : " "); }) : [];
    }
    if (!cands.length) return { line: line, list: [] };
    var common = cands[0];
    cands.forEach(function(c){ while (c.indexOf(common) !== 0) common = common.slice(0, -1); });
    return { line: head + (cands.length === 1 ? cands[0] : common.length > w.length ? common : w), list: cands.length > 1 ? cands.map(function(c){ return c.trim(); }) : [] };
  };
  /* 対話ループ。exit か Ctrl-D で終わる。 */
  sh.loop = async function(){
    while (!sh.exited){
      var line;
      try { line = await io.readLine(sh.prompt(), { history: sh.history, complete: sh.complete }); }
      catch (e){ if (e && e.interrupt){ io.print("^C\n"); continue; } throw e; }
      if (line == null){ io.print("exit\n"); break; }
      if (!line.trim()) continue;
      if (sh.history[sh.history.length - 1] !== line) sh.history.push(line);
      await sh.run(line);
    }
    sh.exited = true;
  };

  /* ── 組み込みコマンド ─────────────────────────────────────── */
  function flags(args, known){
    var f = {}, rest = [], i = 0;
    for (; i < args.length; i++){
      var a = args[i];
      if (a === "--"){ i++; break; }
      if (a.charAt(0) !== "-" || a.length < 2 || /^-\d+$/.test(a)) break;
      for (var k = 1; k < a.length; k++){ if (known.indexOf(a.charAt(k)) < 0) throw new Error("不明なオプション -" + a.charAt(k)); f[a.charAt(k)] = true; }
    }
    return { f: f, rest: rest.concat(args.slice(i)) };
  }
  function lines(s){ if (s === "") return []; var l = s.split("\n"); if (l[l.length - 1] === "") l.pop(); return l; }
  function input(args, c){ if (args.length) return args.map(function(a){ return fs.read(path(a)); }).join(""); return c.stdin == null ? "" : c.stdin; }
  function num(args, c, dflt){
    var n = dflt, rest = [];
    for (var i = 0; i < args.length; i++){
      if (args[i] === "-n"){ n = parseInt(args[++i], 10); } else if (/^-\d+$/.test(args[i])) n = parseInt(args[i].slice(1), 10); else rest.push(args[i]);
    }
    if (!(n >= 0)) throw new Error("行数が正しくありません");
    return { n: n, text: input(rest, c) };
  }

  C.echo = function(a, c){ var nl = true; if (a[0] === "-n"){ nl = false; a = a.slice(1); } c.out(a.join(" ") + (nl ? "\n" : "")); };
  C.printf = function(a, c){
    if (!a.length) throw new Error("書式がありません");
    var i = 1, s = a[0].replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/%([sd%])/g, function(_, k){ if (k === "%") return "%"; var v = a[i++]; return k === "d" ? String(parseInt(v || "0", 10) || 0) : (v == null ? "" : v); });
    c.out(s);
  };
  C.pwd = function(a, c){ c.out(sh.cwd + "\n"); };
  C.cd = function(a){ var p = path(a[0] || "~"); if (!fs.isDir(p)) throw new Error((a[0] || "~") + ": そのようなディレクトリはありません"); sh.cwd = p; };
  C.ls = function(a, c){
    var o = flags(a, "la1"), targets = o.rest.length ? o.rest : ["."], many = targets.length > 1, status = 0;
    targets.forEach(function(t, idx){
      var p = path(t);
      if (!fs.exists(p)){ c.err("ls: " + t + ": そのようなファイルやディレクトリはありません"); status = 2; return; }
      var names = fs.isDir(p) ? fs.list(p).filter(function(n){ return o.f.a || n.charAt(0) !== "."; }) : [t];
      if (many && fs.isDir(p)) c.out((idx ? "\n" : "") + t + ":\n");
      if (o.f.l){
        names.forEach(function(n){ var q = fs.isDir(p) ? fs.norm(p, n) : p, d = fs.isDir(q); c.out((d ? "drwxr-xr-x" : "-rw-r--r--") + " bada " + String(d ? fs.list(q).length : fs.read(q).length).padStart(6) + " " + (d ? "\u001b[34m" + n + "\u001b[0m/" : n) + "\n"); });
      } else if (names.length){
        c.out(names.map(function(n){ var q = fs.isDir(p) ? fs.norm(p, n) : p; return fs.isDir(q) ? "\u001b[34m" + n + "\u001b[0m/" : n; }).join(c.tty && !o.f["1"] ? "  " : "\n") + "\n");
      }
    });
    return status;
  };
  C.cat = function(a, c){ c.out(input(a, c)); };
  C.tee = function(a, c){ var s = c.stdin || ""; a.forEach(function(f){ fs.write(path(f), s); }); c.out(s); };
  C.head = function(a, c){ var o = num(a, c, 10), l = lines(o.text).slice(0, o.n); if (l.length) c.out(l.join("\n") + "\n"); };
  C.tail = function(a, c){ var o = num(a, c, 10), l = lines(o.text); l = o.n ? l.slice(-o.n) : []; if (l.length) c.out(l.join("\n") + "\n"); };
  C.wc = function(a, c){
    var o = flags(a, "lwc"), s = input(o.rest, c), v = [];
    var L = (s.match(/\n/g) || []).length, W = (s.match(/\S+/g) || []).length;
    if (o.f.l) v.push(L); if (o.f.w) v.push(W); if (o.f.c) v.push(s.length);
    if (!v.length) v = [L, W, s.length];
    c.out(v.join(" ") + "\n");
  };
  C.grep = function(a, c){
    var o = flags(a, "ivnc"); if (!o.rest.length) throw new Error("使い方: grep [-ivnc] 模様 [ファイル…]");
    var re; try { re = new RegExp(o.rest[0], o.f.i ? "i" : ""); } catch (e){ throw new Error("模様が正しくありません: " + o.rest[0]); }
    var hit = 0, l = lines(input(o.rest.slice(1), c)), outL = [];
    l.forEach(function(s, i){ if (re.test(s) !== !!o.f.v){ hit++; outL.push((o.f.n ? (i + 1) + ":" : "") + s); } });
    if (o.f.c) c.out(hit + "\n"); else if (outL.length) c.out(outL.join("\n") + "\n");
    return hit ? 0 : 1;
  };
  C.sort = function(a, c){ var o = flags(a, "rnu"), l = lines(input(o.rest, c)); l.sort(o.f.n ? function(x, y){ return (parseFloat(x) || 0) - (parseFloat(y) || 0); } : undefined); if (o.f.r) l.reverse(); if (o.f.u) l = l.filter(function(x, i){ return !i || x !== l[i - 1]; }); if (l.length) c.out(l.join("\n") + "\n"); };
  C.uniq = function(a, c){ var l = lines(input(a, c)).filter(function(x, i, all){ return !i || x !== all[i - 1]; }); if (l.length) c.out(l.join("\n") + "\n"); };
  C.seq = function(a, c){ var lo = a.length > 1 ? parseInt(a[0], 10) : 1, hi = parseInt(a[a.length - 1], 10), s = ""; if (isNaN(lo) || isNaN(hi)) throw new Error("使い方: seq [始め] 終わり"); if (hi - lo > 100000) throw new Error("多すぎます"); for (var i = lo; i <= hi; i++) s += i + "\n"; c.out(s); };
  C.mkdir = function(a){ var o = flags(a, "p"); if (!o.rest.length) throw new Error("使い方: mkdir [-p] 名前…"); o.rest.forEach(function(d){ fs.mkdir(path(d), !!o.f.p); }); };
  C.touch = function(a){ a.forEach(function(f){ var p = path(f); if (!fs.exists(p)) fs.write(p, ""); }); };
  C.rm = function(a){ var o = flags(a, "rRf"); if (!o.rest.length) throw new Error("使い方: rm [-rf] 名前…"); o.rest.forEach(function(f){ var p = path(f); if (!fs.exists(p) && o.f.f) return; fs.rm(p, !!(o.f.r || o.f.R)); }); };
  C.rmdir = function(a){ a.forEach(function(f){ var p = path(f); if (!fs.isDir(p)) throw new Error(f + ": ディレクトリではありません"); fs.rm(p, false); }); };
  function copyTree(src, dst){ if (fs.isDir(src)){ fs.mkdir(dst, true); fs.list(src).forEach(function(n){ copyTree(fs.norm(src, n), fs.norm(dst, n)); }); } else fs.write(dst, fs.read(src)); }
  function cpmv(a, move){
    var o = flags(a, "rR"); if (o.rest.length < 2) throw new Error("使い方: " + (move ? "mv" : "cp [-r]") + " 元… 先");
    var dst = path(o.rest[o.rest.length - 1]), srcs = o.rest.slice(0, -1);
    if (srcs.length > 1 && !fs.isDir(dst)) throw new Error("複数を写す先はディレクトリでなければなりません");
    srcs.forEach(function(s){
      var sp = path(s); if (!fs.exists(sp)) throw new Error(s + ": そのようなファイルやディレクトリはありません");
      if (fs.isDir(sp) && !move && !(o.f.r || o.f.R)) throw new Error(s + ": ディレクトリです (cp -r)");
      var dp = fs.isDir(dst) ? fs.norm(dst, fs.base(sp)) : dst;
      if (dp === sp || dp.indexOf(sp + "/") === 0) throw new Error(s + ": 自分自身の中へは写せません");
      copyTree(sp, dp); if (move) fs.rm(sp, true);
    });
  }
  C.cp = function(a){ cpmv(a, false); };
  C.mv = function(a){ cpmv(a, true); };
  C.export = function(a, c){ if (!a.length) return C.env(a, c); a.forEach(function(x){ var m = x.match(/^([A-Za-z_][A-Za-z0-9_]*)=([\s\S]*)$/); if (m) sh.env[m[1]] = m[2]; }); };
  C.unset = function(a){ a.forEach(function(k){ delete sh.env[k]; }); };
  C.env = function(a, c){ c.out(Object.keys(sh.env).sort().map(function(k){ return k + "=" + sh.env[k]; }).join("\n") + "\n"); };
  C.history = function(a, c){ c.out(sh.history.map(function(h, i){ return String(i + 1).padStart(4) + "  " + h; }).join("\n") + (sh.history.length ? "\n" : "")); };
  C.clear = function(){ io.clear(); };
  C["true"] = function(){ return 0; };
  C["false"] = function(){ return 1; };
  C.date = function(a, c){ c.out(new Date().toString() + "\n"); };
  C.whoami = function(a, c){ c.out("bada\n"); };
  C.hostname = function(a, c){ c.out("w9\n"); };
  C.uname = function(a, c){ c.out(a[0] === "-a" ? "BadaW9 w9 1.0 bash 互換シェル (JavaScript) mlterm 風端末 w9wm 方式\n" : "BadaW9\n"); };
  C.sleep = function(a){ var s = Math.min(parseFloat(a[0]) || 0, 30); return new Promise(function(ok){ setTimeout(function(){ ok(0); }, s * 1000); }); };
  C.which = C.type = function(a, c){ var st = 0; a.forEach(function(k){ if (C[k]) c.out(k + " はシェルの組み込みです\n"); else if (programs && programs[k]) c.out("/usr/local/bin/" + k + "\n"); else { c.err(k + ": 見つかりません"); st = 1; } }); return st; };
  C.exit = function(){ sh.exited = true; };
  C.source = C["."] = async function(a, c){ if (!a.length) throw new Error("使い方: source ファイル"); await script(fs.read(path(a[0])), c.tty ? null : c.out); return sh.status; };
  C.bash = C.sh = async function(a, c){
    if (a[0] === "--version"){ c.out("Bada w9 の bash 互換シェル 1.0 (JavaScript 実装。GNU bash そのものではありません)\n"); return 0; }
    if (a[0] === "-c"){ if (a[1] == null) throw new Error("-c: 引数が必要です"); if (c.tty) await runList(a[1]); else await runList(a[1], c.out); return sh.status; }
    if (a.length){ await script(fs.read(path(a[0])), c.tty ? null : c.out); return sh.status; }
    if (c.stdin != null){ await script(c.stdin, c.tty ? null : c.out); return sh.status; }
    c.out("(すでに bash の中です。bash FILE でスクリプトを実行、bash -c '…' で一行を実行)\n");
  };
  C.help = C.man = function(a, c){
    c.out([
      "\u001b[33mBada w9 — bash 互換シェル (部分集合)\u001b[0m",
      "",
      "Bada のプログラム:",
      "  bada-mostik [FILE|--demo 名前|--list]   文字を介さない機械間交信 (Bada 橋)",
      "  bada-gpt [質問]                         BadaGPT と話す (技の内部を開示)",
      "  bada-gpt make 企画文…                   企画 → アプリ + APK・EXE・Ubuntu のビルド一式 + 論文",
      "  bada-claude make 企画文…                同じことを BadaClaude が行う (前提と限界を書き出す)",
      "  open FILE    zip DIR                    作ったものを窓で見る / 一式を zip で保存",
      "  bada [FILE | -e 'コード']               量子プログラミング言語 Bada",
      "  toukou                                  PDF・レポート・ソースコードを投稿する窓 (参考文献の棚に保存 → 会議 → アプリ)",
      "  apikey [set キー [--keep] | clear | model 名前]   外部の AI (Claude) を使うための自分の API キー。入れなければ何も外へ送らない",
      "  bunken [add ファイル | show N | rm N | on N | off N]   参考文献の棚。会議は bada-gpt kaigi 要望",
      "  studio                                  Bada 橋工房 (アプリを作るアプリ) を窓で開く",
      "  vim FILE                                エディタ          mlterm [-e コマンド]  端末を開く",
      "",
      "ファイル:  ls cat cd pwd mkdir rmdir rm cp mv touch tee",
      "文字列:    echo printf grep sort uniq wc head tail seq",
      "シェル:    export unset env history clear which type source bash sleep date uname exit",
      "",
      "書き方:    a | b    a && b    a || b    a ; b    > >> <    $X ${X} $? $(…)    * ?    'そのまま' \"$X を展開\"",
      "キー:      ↑↓ 履歴   Tab 補完   Ctrl-C 中断   Ctrl-D 終了   Ctrl-L 画面を消す",
      "無いもの:  if / for / while / 関数 / ジョブ制御",
      "窓の操作:  背景を長押し (または右クリック / 右下の ≡) → New / Reshape / Move / Delete / Hide",
      ""
    ].join("\n"));
  };
  return sh;
}
if (typeof module !== "undefined") module.exports = { w9Vfs: w9Vfs, w9Lex: w9Lex, w9Parse: w9Parse, w9Shell: w9Shell };
