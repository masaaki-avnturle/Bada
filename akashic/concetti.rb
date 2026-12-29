#!/usr/bin/env ruby
# frozen_string_literal: true
# ============================================================
# concetti.rb -- アカシックレコードの「概念どうしの結び付き」を、Bada 版 Penrose Studio で計算する
#   動かし方: ruby concetti.rb <genera_bada.py の json> > concetti.json
#
#   F_{c n} = 1 (方程式 n が概念 c を持つ)、0 (持たない)。概念は 16、方程式は 2111。
#   図式  i-[F]-[G]-j   ⇒  F_{i n} G_{n j} → C_{i j}     (G は F の転置。n について総和)
#     C_{i j} = 概念 i と概念 j を両方持つ方程式の数。C_{i i} = 概念 i を持つ方程式の数
#   図式  [u]-[F]-[v]   ⇒  u_i F_{i n} v_n (スカラー)     u = v = 全部 1 のベクトル。概念の印の総数 (検算に使う)
#   C から:
#     近さ J_{i j} = C_{i j} / (C_{i i} + C_{j j} − C_{i j})   (2 つの概念の、重なりの割合)
#     章の並び = いちばん方程式の多い概念から始めて、まだ並べていない概念のうち、今の概念にいちばん近いものへ進む
#     検索では、言葉に当たった方程式の概念 c から、近い概念 (J の大きい 3 つ) を「関連する章」として出す
#   Penrose Studio は、図式の添字を総和で縮約する。出る数字は、ふつうの行列の積と同じ値 (終わりに Ruby の式で計算し直して比べる)。
# ============================================================
$LOAD_PATH.unshift(File.expand_path("../bada_ruby/lib", __dir__))
require "bada/penrose"
require "json"

d = JSON.parse(File.read(ARGV[0]))
voci = d["voci"]
chiavi = d["concetti"].map { |c| c["k"] }.reject { |k| k == "altro" }
f = chiavi.map { |k| voci.map { |v| v["concetti"].include?(k) ? 1.0 : 0.0 } }
g = f.transpose

studio = Bada::Penrose::Studio.new
studio.draw("i-[F]-[G]-j", values: { "F" => f, "G" => g })
e = studio.compute
c = e[:result]
studio.draw("[u]-[F]-[v]", values: { "u" => Array.new(chiavi.size, 1.0), "F" => f, "v" => Array.new(voci.size, 1.0) })
totale = studio.compute[:scalar]

k = chiavi.size
rif = Array.new(k) { |i| Array.new(k) { |j| (0...voci.size).sum { |n| f[i][n] * f[j][n] } } }      # 検算
raise "検算が合わない" unless c == rif && totale == f.flatten.sum

jac = Array.new(k) { |i| Array.new(k) { |j| u = c[i][i] + c[j][j] - c[i][j]; u.zero? ? 0.0 : c[i][j] / u } }
ordine = [(0...k).max_by { |i| c[i][i] }]
ordine << ((0...k).to_a - ordine).max_by { |j| jac[ordine.last][j] } while ordine.size < k
vicini = (0...k).map { |i| ((0...k).to_a - [i]).max_by(3) { |j| jac[i][j] }.map { |j| chiavi[j] } }

puts JSON.generate(
  programma: "concetti.rb (Bada::Penrose::Studio)", einsum: e[:einsum], chiavi: chiavi, c: c, totale: totale, jaccard: jac,
  ordine: ordine.map { |i| chiavi[i] } + ["altro"], vicini: chiavi.zip(vicini).to_h
)
