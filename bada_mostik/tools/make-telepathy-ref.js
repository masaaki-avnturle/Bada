// BadaMostik のテスト用: Bada Telepathy 合奏版の、符号化と復号のプログラムを、原本の Bada 処理系 (bada_silent_vim。Python) で実行して、tools/telepathy-ref.json に書く
//   node bada_mostik/tools/make-telepathy-ref.js
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const T = require("../src/telepathy.js"), F = require("../src/family.js"), vim = path.join(__dirname, "..", "..", "bada_silent_vim");
const py = "import sys, io\nsys.path.insert(0, sys.argv[1])\nfrom contextlib import redirect_stdout\nfrom bada import run_source\nbuf = io.StringIO()\nwith redirect_stdout(buf):\n    run_source(sys.stdin.read())\nsys.stdout.write(buf.getvalue())\n";
const orig = src => execFileSync("python3", ["-B", "-c", py, vim], { input: src, encoding: "utf8" }).split("\n").filter(Boolean);
const texts = ["賛成です", "OK", "次の議題に進みましょう。", "Bada 2.28", "長い柱 1 本が、下から、円形の舞台を支えている。"];
fs.writeFileSync(path.join(__dirname, "telepathy-ref.json"), JSON.stringify(texts.map(text => { const c = T.encode(text, F.quantos), d = T.decode(c.wave); return { text, program: c.program, say: orig(c.program), dprogram: d.program, dsay: orig(d.program) }; })));
