# encoding: utf-8
# BadaMostik のテスト用: bada_ruby の原本 (PenroseStudio・Generator) の出力を、tools/ruby-ref.json に書く
#   ruby -I bada_ruby/lib bada_mostik/tools/make-ruby-ref.rb > bada_mostik/tools/ruby-ref.json
require "bada"
require "json"
g=Bada::Generator.new
texts=["長い柱 1 本が、下から、円形の舞台を支えている。","中央に、菱形の四角形が 1 つある。","周期 56 画素のグラフが、5.0 周期ぶん、描かれている。周期グラフの一部が、線がなくなって、消されている。残っている部分が、周期の規則に、合っている。","abc abc x"]
out={gen: texts.map{|t| h=Bada::Entropy.of(t); inv=Bada::Manifold.invariant(t); {t: t, h: h, m: inv[:manifold_integral], n: inv[:extent], xi: inv[:invariant], eq: g.equation(target_h: h)[:equation], th: g.theory(target_h: h)[:theory]}}}
pen=[["i-[A]-[B]-j",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["i-[A]-j",{"A"=>[[1,2],[3,4]]}],["[A]-[B]",{"A"=>[1,2,3],"B"=>[4,5,6]}],["i-[A]-[B]-[C]-j",{"A"=>[[1,2],[3,4]],"B"=>[[0,1],[1,0]],"C"=>[[2,0],[0,2]]}],["i-[A]\n   |\n  [B]-j",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["i-[A]-[B]-j",{}],["i-[A]-[B]-j S{i j}",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["i-[A]-[B]-j A{i j}",{"A"=>[[1,2],[3,4]],"B"=>[[5,6],[7,8]]}],["(D A m) i-[A]-j",{}],["i-[T]-[M]\n   |\n  [V]-j",{"T"=>[[[1,2],[3,4]],[[5,6],[7,8]]],"M"=>[1,-1],"V"=>[[2,0],[1,3]]}]]
out[:pen]=pen.map{|d,v| s=Bada::Penrose::Studio.new; s.draw(d, values: v); e=s.compute; {d: d, v: v, einsum: e[:einsum], output: e[:output], result: e[:result], notes: e[:notes]}}
puts JSON.generate(out)
