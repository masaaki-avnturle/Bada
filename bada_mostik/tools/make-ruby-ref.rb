# encoding: utf-8
# BadaMostik のテスト用: bada_ruby の原本 (PenroseStudio・Generator) の出力を、tools/ruby-ref.json に書く
#   ruby -E UTF-8:UTF-8 -I bada_ruby/lib bada_mostik/tools/make-ruby-ref.rb > bada_mostik/tools/ruby-ref.json
require "bada"
require "json"
g=Bada::Generator.new
texts=["長い柱 1 本が、下から、円形の舞台を支えている。","中央に、菱形の四角形が 1 つある。","周期 56 画素のグラフが、5.0 周期ぶん、描かれている。周期グラフの一部が、線がなくなって、消されている。残っている部分が、周期の規則に、合っている。","abc abc x"]
out={gen: texts.map{|t| h=Bada::Entropy.of(t); inv=Bada::Manifold.invariant(t); {t: t, h: h, m: inv[:manifold_integral], n: inv[:extent], xi: inv[:invariant], eq: g.equation(target_h: h)[:equation], th: g.theory(target_h: h)[:theory]}}}
pen=[["i-[A]-[B]-j",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["i-[A]-j",{"A"=>[[1,2],[3,4]]}],["[A]-[B]",{"A"=>[1,2,3],"B"=>[4,5,6]}],["i-[A]-[B]-[C]-j",{"A"=>[[1,2],[3,4]],"B"=>[[0,1],[1,0]],"C"=>[[2,0],[0,2]]}],["i-[A]\n   |\n  [B]-j",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["i-[A]-[B]-j",{}],["i-[A]-[B]-j S{i j}",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["i-[A]-[B]-j A{i j}",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["(D A m) i-[A]-j",{}],["i-[T]-[M]\n   |\n  [V]-j",{"T"=>[[[1,2],[3,4]],[[5,6],[7,8]]],"M"=>[1,-1],"V"=>[[2,0],[1,3]]}]]
out[:pen]=pen.map{|d,v| s=Bada::Penrose::Studio.new; s.draw(d, values: v); e=s.compute; {d: d, v: v, einsum: e[:einsum], output: e[:output], result: e[:result], notes: e[:notes]}}
# 2.24.0: 文章の生成 (乱数)・論文・ソースコード・自動解答・理論の分解・多様体への配置
corpus="長い柱 1 本が、下から、円形の舞台を支えている。中央に、菱形の四角形が 1 つある。\n\n周期グラフの一部が、線がなくなって、消されている。残っている部分が、周期の規則に、合っている。周期の規則は y(x+T) = y(x) である。"
pick=lambda{|r| {text: r[:text], entropy: r[:entropy], temp: r[:temp], target: r[:target], invariant: r[:invariant], corrected: r[:corrected_entropy], error: r[:error]}}
out[:text]=[1,7,42,2026].map{|sd| {seed: sd, r: pick.call(Bada::Generator.new(seed: sd).text)}} + [[3,4.0,12],[99,1.5,30]].map{|sd,h,n| {seed: sd, h: h, n: n, r: pick.call(Bada::Generator.new(seed: sd).text(target_h: h, length: n))}}
out[:corpus]=corpus
out[:ctext]=[1,7,2026].map{|sd| k=Bada::Knowledge.new.ingest(corpus); {seed: sd, median: k.median_entropy, sentences: k.sentences.length, r: pick.call(Bada::Generator.new(knowledge: k, seed: sd).text)}} + [[5,"周",16]].map{|sd,w,n| k=Bada::Knowledge.new.ingest(corpus); {seed: sd, word: w, n: n, r: pick.call(Bada::Generator.new(knowledge: k, seed: sd).text(length: n, seed_word: w))}}
out[:rng]=[0,1,7,42,2026,123456789].map{|sd| r=Random.new(sd); {seed: sd, f: 3.times.map{r.rand}, s: 6.times.map{(0...10).to_a.sample(random: r)}, s3: 4.times.map{(0...3).to_a.sample(random: r)}}}
mtexts=["長い柱 1 本が、下から、円形の舞台を支えている。","ゼータ関数とリーマン予想の素数","Ricci flow on a manifold and entropy","A_{i k1} B_{k1 j} → R_{i j}"]
out[:mil]=mtexts.map{|t| m=Bada::Millennium.decompose_theory(t); {t: t, h: m[:question_entropy], xi: m[:question_invariant], dominant: m[:dominant], dec: m[:decomposition].map{|d| {name: d[:name], score: d[:score], overlap: d[:overlap], theory: d[:theory]}}}}
out[:place]=mtexts.map{|t| q=Bada::Thurston.place_entropy(t); {t: t, geometry: q[:geometry], curvature: q[:curvature], f: q[:perelman_f], w: q[:perelman_w], final: q[:ricci_final], collapsed: q[:ricci_collapsed], hn: q[:entropy_normalized]}}
studio=[["i-[A]-[B]-j",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]},nil],["[A]-[B]",{"A"=>[1,2,3],"B"=>[4,5,6]},"この内積は何か？"],["i-[A]-[B]-j",{},nil],["i-[A]-[B]-j",{"A"=>[[0.053,0],[0,0.629]],"B"=>[[0.691,0],[0,0.213]]},"長い柱 1 本が、下から、円形の舞台を支えている。"],["(D A m) i-[A]-j S{i j}",{"A"=>[[1,2],[3,4]]},"リーマン"],["i-[A]\n   |\n  [B]-j",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]},nil]]
out[:studio]=studio.map{|d,v,q| s=Bada::Penrose::Studio.new; s.draw(d, values: v); {d: d, v: v, q: q, paper: s.paper(question: q), code: s.code, standalone: s.code(standalone: true), ask: s.ask(q || "これは何を計算している？")}}
# 2.26.0: 情報生成エンジン (カタストロフィの分岐) と、絵記号のパレット
out[:cat]=mtexts.map{|t| c=Bada::Catastrophe.decompose(t); {t: t, controls: c[:controls], disc: c[:discriminant], on: c[:on_bifurcation], count: c[:branch_count], branches: c[:branches].map{|b| {index: b[:index], x: b[:x], target_h: b[:target_h], weight: b[:weight]}}}}
out[:info]=mtexts.each_with_index.flat_map{|t,i| [[i+1,nil,16],[2026,corpus,16],[7,corpus,9]].map{|sd,cp,n| k=cp && Bada::Knowledge.new.ingest(cp); e=Bada::InfoEngine.new(knowledge: k, seed: sd); {t: t, seed: sd, corpus: !cp.nil?, n: n, render: e.render(t, branch_length: n), stab: Bada::InfoEngine.new(knowledge: (cp && Bada::Knowledge.new.ingest(cp)), seed: sd).generate(t, branch_length: n)[:catastrophe][:stabilized_target]}}}
out[:palette]=Bada::Penrose::Palette.render
# 2.30.0: Bada 言語で書いた PenroseStudio (bada/lib/engines.bada ほか) を、原本の処理系で実行する
require "stringio"
imp=%(import "lib/core.bada"\nimport "lib/manifold.bada"\nimport "lib/engines.bada"\n)
app=File.read(File.expand_path("../../bada_ruby/bada/app/unknown_engine.bada", __dir__), encoding: "UTF-8")
demo=app[/^def demo_penrose\(\)\n.*?^end$/m]
bprogs=[imp+demo+"\ndemo_penrose()"] + pen.map{|d,_| imp+%(print Core.rule("ペンローズ絵記号 自動計算")\nprint Engines.penrose(#{JSON.generate(d)}))} + mtexts.map{|t| imp+%(let xi = Mani.report(#{JSON.generate(t)})\nprint Core.labeled("量子右作用 (Xi >- Xi)", Mani.quantum(#{JSON.generate(t)}))\nprint xi\nprint Core.max2(3, 7)\nprint Mani.zeta_gauge(#{JSON.generate(t)}) * 2 + 1)} + ["def f(a, b)\n  if a > b\n    return a\n  elsif a == b\n    return 0\n  else\n    return b\n  end\nend\nprint f(3, 7)\nprint f(4, 4)\nprint 1 + 2 * 3\nprint 7 / 2\nprint 7.0 / 2\nprint 0 - 7 / 2\nprint \"a\" + str(1.5)\nlet n = 0\nlet s = 0\nwhile n < 5\n  n = n + 1\n  s = s + n * n\nend\nprint s\nprint 1 < 2 and not (2 < 1)\nprint 0.00001234\nprint 1234567.5\nprint 2.0\nprint Special.gamma(5)\nprint Special.beta(2, 3)\nprint Entropy.of(\"abc abc x\")\nprint nil\nprint len(\"abc\")"]
# 2.31.0: 未知事前エンジン (Prover) と、大脳基底核 (Basal)
qs=mtexts+["ガンマ関数における大域的部分積分多様体の未解決問題を想像して証明する","未解決問題を想像して証明","素数は無限にある","1 + 1 = 2","量子コンピューターの仕組み","Bada"]
out[:prover]=qs.map{|q| e=Bada::Prover::Engine.new; cs=e.imagine(q); {q: q, render: e.render(q), render3: e.render(q, count: 3), papers: cs.map{|c| e.paper(c)}, latex: cs.map(&:latex), kinds: cs.map{|c| c.kind.to_s}}}
out[:basal]=qs.flat_map{|q| [42,1,7].map{|sd| e=Bada::Basal::AprioriEngine.new(seed: sd); r=e.deliberate(q); {q: q, seed: sd, render: e.render(q), render3: e.render(q, count: 3), titles: r[:order].map{|x| x[:conjecture].title}, level: r[:system].circuit.dopamine.level}}}
sal=[[0.2,0.9,0.4],[1.0,1.0,1.0],[0.1,0.2,0.3,0.4,0.5,0.45],[2.0],[0.0,0.0]]
out[:bselect]=sal.map{|s| c=Bada::Basal::CircuitFactory.build(s.length); i=c.select(s); {s: s, i: i, last: c.last.reject{|k,_| k==:selected}, diffuse: c.thermal.diffuse(s)}}
# 2.32.0: BasalGangliaSampler (語を選ぶ方法として、大脳基底核の回路を使う)
lg=[[0.1,5.0,0.2,0.3,0.4],[0.1,5.0,0.2,0.3,0.4,-1.0,0.0],[2.0,1.5,1.0,0.5,0.25,-0.5,-1.5,-2.5,-3.0,3.5,0.75,1.25],[0.3,0.2],[1.0],(0...70).map{|i| Math.sin(i*1.7)*3+i*0.01}]
out[:sampler]=lg.flat_map{|l| [[5,0.8,7],[5,0.8,3],[8,0.8,1],[3,1.5,42],[64,0.8,9]].map{|k,t0,sd| s=Bada::Basal::BasalGangliaSampler.new(k: k, t0: t0, seed: sd); {l: l, k: k, t0: t0, seed: sd, picks: Array.new(40){s.pick(l)}}}}
bprogs << imp+%(print Engines.prove("素数は無限にある", 5)\nprint Engines.deliberate("素数は無限にある", 5)\nprint Prover.count("Bada", 3)\nprint Basal.select(0.2, 0.9, 0.4))
out[:bada]=bprogs.map{|src| io=StringIO.new; Bada::Lang.run(src, out: io); {src: src, out: io.string}}
puts JSON.generate(out)
