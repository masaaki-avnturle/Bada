# Bada 言語 (Bada::Lang) と OmegaChat の、原本 (Ruby) での結果を書き出す。
#   env -u ANTHROPIC_API_KEY -u OPENAI_API_KEY ruby -E UTF-8:UTF-8 -I bada_ruby/lib bada_mostik/tools/make-lang-ref.rb > bada_mostik/tools/lang-ref.json
# 種を決めない Random.new は、種 42 にする (原本は、実行のたびに違う乱数)。
require "json"; require "stringio"; require "tmpdir"; require "bada"
class Random; class << self; alias_method :__new, :new; def new(*a) = a.empty? ? __new(42) : __new(*a); end; end
ROOT = File.expand_path("../../bada_ruby", __dir__)
TWO_PI = 6.283185307179586; LN2 = 0.6931471805599453
# 四則演算だけの (粗いが、どの処理系でも同じ値になる) 関数。処理系そのものが原本と同じかを、関数の最後の 1 ビットの違いと切り離して確かめるために使う
module Det
  module_function
  def sin(x) = (x = x.to_f; r = x - (x / TWO_PI).floor * TWO_PI; t = r; s = r; (1..30).each { |n| t = -t * r * r / ((2 * n) * (2 * n + 1)); s += t }; s)
  def cos(x) = (x = x.to_f; r = x - (x / TWO_PI).floor * TWO_PI; t = 1.0; s = 1.0; (1..30).each { |n| t = -t * r * r / ((2 * n - 1) * (2 * n)); s += t }; s)
  def exp(x) = (y = x.to_f / 1024.0; t = 1.0; s = 1.0; (1..20).each { |n| t = t * y / n; s += t }; 10.times { s = s * s }; s)
  def log(x) = (m = x.to_f; e = 0; (m /= 2.0; e += 1) while m > 2.0; (m *= 2.0; e -= 1) while m < 1.0; z = (m - 1.0) / (m + 1.0); t = z; s = z; (1..60).each { |n| t = t * z * z; s += t / (2 * n + 1) }; 2.0 * s + e * LN2)
  def atan(z) = (z = z.to_f; return -atan(-z) if z < 0; return TWO_PI / 4.0 - atan(1.0 / z) if z > 1.0; 3.times { z = z / (1.0 + Math.sqrt(1.0 + z * z)) }; t = z; s = z; (1..30).each { |n| t = -t * z * z; s += t / (2 * n + 1) }; 8.0 * s)
  def atan2(y, x) = (y = y.to_f; x = x.to_f; return (y > 0 ? TWO_PI / 4.0 : (y < 0 ? -TWO_PI / 4.0 : 0.0)) if x == 0; a = atan(y / x); x > 0 ? a : (y >= 0 ? a + TWO_PI / 2.0 : a - TWO_PI / 2.0))
end
def run_app(f, det: false)
  Dir.mktmpdir do |d|
    Dir.chdir(d) do
      io = StringIO.new; err = nil
      begin
        it = Bada::Lang.interpreter(base_dir: File.dirname(f), out: io)
        if det
          %w[sin cos exp log atan].each { |n| it.register_native(n) { |x| Det.send(n, x) } }
          it.register_native("tan") { |x| Det.sin(x) / Det.cos(x) }
          it.register_native("log2") { |x| Det.log(x) / LN2 }
          it.register_native("atan2") { |y, x| Det.atan2(y, x) }
          it.register_native("acos") { |x| x = x.to_f.clamp(-1.0, 1.0); Det.atan2(Math.sqrt(1.0 - x * x), x) }
          it.register_native("pow") { |a, b| a.is_a?(Integer) && b.is_a?(Integer) ? a**b : (a.to_f == 0 ? 0.0 : Det.exp(b.to_f * Det.log(a.to_f))) }
        end
        it.run(Bada::Lang::Parser.parse(File.read(f, encoding: "UTF-8")))
      rescue StandardError => e
        err = e.message
      end
      Bada::Lang::LLM.reset!
      { text: io.string.force_encoding("UTF-8"), error: err, files: Dir["*"].sort.to_h { |n| [n, File.read(n, encoding: "UTF-8")] } }
    end
  end
end
out = { apps: {}, det: {} }
Dir[File.join(ROOT, "bada/app/*.bada")].sort.each { |f| out[:apps][File.basename(f, ".bada")] = run_app(f) }
%w[consciousness native_engine].each { |n| out[:det][n] = run_app(File.join(ROOT, "bada/app/#{n}.bada"), det: true) }
# 小さなプログラム: 文法と、値の細かい決まり
SNIPPETS = [
  'print 7 / 2', 'print 0 - 7 / 2', 'print 7.0 / 2', 'print 1 / 3.0', 'print 10 / 4 * 4', 'print 2 * 3.5', 'print 1e3', 'print 1.5e-7', 'print 123456789.5', 'print 0.1 + 0.2', 'print 100000.0 * 10', 'print 1234567.25', 'print 0.0001234', 'print 0.00001234',
  'print 3 == 3.0', 'print [1, 2] == [1, 2.0]', 'print "a" < "b"', 'print not nil', 'print 1 and 2', 'print nil or 3', 'print false and 1', 'print nil or false',
  'print "x" + 1.50', 'print 1 + "x"', 'print "a" + [1, 2.5, "s", nil, true]', 'print [1, 2] + [3]', 'print "ab" * 3',
  'print [1..5]', 'print [3..1]', 'let a = [10, 20, 30, 40]' + "\n" + 'print a[1]' + "\n" + 'print a[0 - 1]' + "\n" + 'print a[1..2]' + "\n" + 'print a[9]', 'print "こんにちは"[1..2]', 'print "abc"[1]', 'print len("こんにちは") + len([1, 2]) + len({a: 1}) + len(5)',
  'has h = {a: 1, "b c": 2.5, 3: "x"}' + "\n" + 'print h' + "\n" + 'print h["a"]' + "\n" + 'print keys(h)' + "\n" + 'print values(h)' + "\n" + 'print h["zz"]',
  'loop x in [1, 2, 3] -> print x * x', 'let s = 0' + "\n" + 'loop x in [1..10]' + "\n" + '  s = s + x' + "\n" + 'end' + "\n" + 'print s', 'loop kv in {a: 1, b: 2} -> print kv', 'loop x in 5 -> print x',
  'def f(a, b)' + "\n" + '  return a - b' + "\n" + 'end' + "\n" + 'print f(1)' , 'def f(a)' + "\n" + '  a * 2' + "\n" + 'end' + "\n" + 'print f(4)', 'let g = def(x) return x + 1 end' + "\n" + 'print g(1)',
  'let c = 0' + "\n" + 'def inc()' + "\n" + '  c = c + 1' + "\n" + 'end' + "\n" + 'inc()' + "\n" + 'inc()' + "\n" + 'print c', 'def mk(n)' + "\n" + '  return def(x) return x + n end' + "\n" + 'end' + "\n" + 'let a3 = mk(3)' + "\n" + 'print a3(4)',
  'let d <- 5' + "\n" + 'print d', 'let d = 1 <- 5' + "\n" + 'print d' + "\n" + 'print lanes(d)', 'print [1, 2, 3] -< 2', 'print 4 -< [7, 8]', 'print [1, 2, 3] -< def(x) return x * 10 end', 'print [1, 2] -< [sqrt, def(x) return 0 - x end]', 'print [1, 2, 3, 4] >- def(a, b) return a + b end', 'print [5, 6] >- nil', 'print ([] -< 3) >- def(a, b) return a + b end', 'print [1, 2] -< "z"', 'print directive(3) -< 2 -< def(x) return x + 0.5 end',
  'print round(2.5)', 'print round(0 - 2.5)', 'print round(3.14159, 2)', 'print round(2.675, 2)', 'print round(1.005, 2)', 'print round(7, 2)', 'print round(1234.5678, 0 - 2)', 'print floor(0 - 1.5)', 'print ceil(1.2)', 'print int(3.99)', 'print int("42abc")', 'print mod(0 - 7, 3)', 'print mod(7.5, 2)', 'print pow(2, 10)', 'print pow(2, 0.5)', 'print pow(2.0, 3)', 'print abs(0 - 3)', 'print abs(0 - 3.5)',
  'print sqrt(16)', 'print exp(0)', 'print pi()', 'print euler()', 'print acos(2)', 'print atan2(1, 1)', 'print range(4)', 'print fill(3, "a")', 'let a = [1]' + "\n" + 'push(a, 2)' + "\n" + 'set_at(a, 0, 9)' + "\n" + 'print a', 'print at("abc", 1)', 'print contains("hello", "ell")', 'print upcase("abc")', 'p([1, 2.0])',
  'print str(1.0) + str(2.5) + str(nil) + str(true) + str([1.0, "a"]) + str({k: 1.5})', 'print 1.0', 'print 0 - 0.0', 'print 1e20', 'print 1e15', 'print 999999999999999.0', 'print 1.0 / 0', 'print 0 - 1.0 / 0',
  'library A' + "\n" + '  def one()' + "\n" + '    return 1' + "\n" + '  end' + "\n" + '  def two()' + "\n" + '    return one() + 1' + "\n" + '  end' + "\n" + 'end' + "\n" + 'print A.two()' + "\n" + 'let f = A.two' + "\n" + 'print f()' + "\n" + 'print [1, 2] -< A.two',
  'library Entropy' + "\n" + '  def twice(t)' + "\n" + '    return Entropy.of(t) * 2' + "\n" + '  end' + "\n" + 'end' + "\n" + 'print Entropy.twice("abcd")', 'print Manifold.xi("ゼータ関数") + Manifold.entropy("aabb") + Manifold.perelman("abc abc def")', 'print Special.gamma(5) + Special.beta(2, 3)', 'print Special.zeta_gauge(2, 3, 5)',
  'print left_act(2, 3)', 'print right_act(1, 0.5)', 'print manifold_integral(1, 2)', 'print left_act("ab", "cd")',
  'print Chat.codename() + " " + Chat.version() + " " + Chat.model() + " " + Chat.backend()' + "\n" + 'print Chat.downgrade()' + "\n" + 'print Chat.downgrade(9)' + "\n" + 'print Chat.upgrade(2)' + "\n" + 'print Chat.use("haiku 4.5")' + "\n" + 'print Chat.use("nope")' + "\n" + 'print Chat.use("claude-opus-4-8")' + "\n" + 'print Chat.history()' + "\n" + 'print Chat.reset()' + "\n" + 'print Chat.versions()' + "\n" + 'print Chat.live()',
  'print Chat.line("意識とは何か")' + "\n" + 'print Chat.equation("意識とは何か")' + "\n" + 'print Chat.ask("ゼータ")' + "\n" + 'print Chat.llm("ゼータ")' + "\n" + 'print Chat.generate("ゼータ")' + "\n" + 'print Chat.generate("ゼータ")', 'print Info.render("意識とは何か")', 'print Prover.count("素数", 3)', 'print Basal.select(0.1, 0.9, 0.3)',
  'if 1 > 2' + "\n" + '  print "a"' + "\n" + 'elsif 2 > 1' + "\n" + '  print "b"' + "\n" + 'else' + "\n" + '  print "c"' + "\n" + 'end', 'let i = 0' + "\n" + 'while i < 3' + "\n" + '  i = i + 1' + "\n" + 'end' + "\n" + 'print i', 'print 1' + "\n" + 'return' + "\n" + 'print 2', 'print "a\tb\\n\"q\""', 'print "multi' + "\n" + 'line"', 'let int n = 5' + "\n" + 'arr xs <- [1]' + "\n" + 'print n + len(xs)', 'print -3 + 5', 'print 2 - -3', 'print 1 + 2 * 3 - 4 / 2', 'print 1 < 2 == true', 'print [1, 2, 3] -< def(x) return x end >- def(a, b) return a * b end + 1',
  # エラーになるもの (エラーかどうかだけを比べる)
  'print 1 / 0', 'print nope', 'nope(1)', 'print 1 + nil', 'arr a = 5', 'has h = [1]', 'print "a" < 1', 'print (', 'print 1 ~ 2', 'print Manifold.nope(1)', 'print 5[0]', 'import "std/nope.bada"', 'print [1, 2] >- 3', 'let f = 5' + "\n" + 'f(1)'
].freeze
out[:snippets] = SNIPPETS.map do |src|
  io = StringIO.new; err = nil
  begin; Bada::Lang.run(src, out: io); rescue StandardError, SystemStackError => e; err = e.message; end
  Bada::Lang::LLM.reset!
  { src: src, text: io.string.force_encoding("UTF-8"), error: err }
end
# 方言の実演 (bin/bada dialects と同じ)。Ruby・Python・C を使う行は、原本では本物を呼ぶ
io = StringIO.new
ja = Bada::Lang.fork(name: "bada-ja") { rename :def, "関数"; rename :end, "終"; rename :print, "表示"; rename :return, "返す"; builtin("二乗") { |x| x * x } }
ja_pi = Bada::Lang.fork(name: "bada-ja-π", parent: ja) { builtin("円周率") { Math::PI }; note "adds 円周率 (pi)" }
sci = Bada::Lang.fork(name: "bada-ja-sci", parent: ja) { ruby "Math", as: "M"; python "statistics", as: "Stat"; c "m", as: "LibM" }
io.puts "── 言語分岐システム (Reviser / 亜種) ──"
io.puts "[bada-ja で実行]"
Bada::Lang.run("関数 sq(x)\n  返す 二乗(x)\n終\n表示 \"sq(9) = \" + str(sq(9))", dialect: ja, out: io)
io.puts; io.puts "[bada-ja-sci で実行（Ruby/Python/C を最初から内蔵）]"
Bada::Lang.run("表示 \"M.sqrt2=\" + str(M.sqrt(2)) + \" Stat.mean=\" + str(Stat.mean([2,4,6])) + \" LibM.tgamma5=\" + str(LibM.tgamma(5))", dialect: sci, out: io)
io.puts; io.puts "[分岐の系譜]"; io.puts Bada::Lang::Dialect.base.render_tree; io.puts
io.puts "lineage(bada-ja-π): " + ja_pi.lineage.map(&:name).join(" → ")
io.puts "bada-ja-sci の外部ライブラリ: " + sci.foreign.map { |s, t, a| "#{s}:#{t}>#{a}" }.join(", ")
out[:dialects] = { text: io.string.force_encoding("UTF-8"), signature: sci.signature, diff: ja_pi.diff_from_parent, surface: ja.surface_for(:def), descendants: Bada::Lang::Dialect.base.descendants.map(&:name) }
cur = Bada::Lang::LLM.version_id
out[:versions] = ["#{Bada::Lang::LLM.codename} — ChatGPT バージョン台帳（上=高性能 / 下=ローカル）:"] + Bada::Lang::LLM::LADDER.map { |e| format("  %-18s %-14s %s%s", e[:id], e[:label], e[:note], e[:id] == cur ? " ← 現在" : "") }
# OmegaChat (bada ask)
T = { "ja" => "長い柱 1 本が、下から、円形の舞台を支えている。中央に、菱形の四角形が 1 つある。舞台の上で、柱の影が、ゆっくり回る。\n\n柱は、舞台を支える。舞台は、影を受ける。影は、時間を示す。時間は、柱を古くする。",
      "en" => "The method shows a result. The approach we propose is simple. We show that entropy H = 2.5 is stable. A manifold carries the invariant.\n\nThe cat sat on the mat. The dog sat on the log." }
out[:omega] = [["ja", 42, ["柱は何を支えるか", "影と時間", "低エントロピー"]], ["en", 7, ["what does the cat see", "what can be done"]], [nil, 3, ["ゼータ関数とは", "entropy of a manifold"]]].map do |key, seed, qs|
  kn = Bada::Knowledge.new; kn.ingest(T[key], source: "input") if key
  chat = Bada::OmegaChat.new(knowledge: kn, seed: seed)
  { text: key && T[key], seed: seed, asks: qs.map { |q| [q, chat.ask(q)] }, size: chat.db.size }
end
puts JSON.generate(out)
