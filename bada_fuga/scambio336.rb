#!/usr/bin/env ruby
# frozen_string_literal: true
# ============================================================
# scambio336.rb -- Requiem BADA CCCXXXVI の 3 本目「Zeus 195 · la dea 437」の数字を、Bada 版 Penrose Studio で出す
#
# 依頼: 「195Hzをゼウスに、437Hzを女神でお願いします。楽器は、195Hzで、お願いします。」
#
# 動かし方: ruby scambio336.rb > scambio336.json
#   出た JSON を、make_voice336.py (SPECCHIO=scambio336.json) が読む。同じ数字を Python で計算し直して比べる。
#
# 1・2 本目とは、2 人の高さが入れ替わる:
#   女神様 = 4A = 437.00 Hz の格子の声 (E4・G4・A4・C5・D5。中心は A4)
#   ゼウス = 楽器と同じ G3 = 195.00 Hz の格子の声 (中心は G3 = 195.00 Hz)
#   楽器   = G3 = 195.00 Hz の格子 (4A は 437.76 Hz)。イ短調 (11 本目の形)
#
# ゼウスの節は、lirica の版の声 (437 Hz の格子の E4・G4・A4・C5・D5・E5) を読んで、音を 1 つずつ置き換える。
#   置き換えは、イ短調の 5 音 (A・C・D・E・G) の並びの上で、1 段下げて、1 オクターヴ下げる:  A4 → G3 (195 Hz)
#     E4 → D3、G4 → E3、A4 → G3、C5 → A3、D5 → C4、E5 → D4
#   そのまま 437 → 195 の比で下げると、C5 は B♭3 になって、楽器の調 (イ短調) の外に出る。それで、音階の段で下げた (私の判断)
#
# Penrose Studio の図式:
#   n-[P]-[h]        P_{n k} h_{k} → R_{n}      P = 置き換えの行列 (声の音 n → ゼウスの音 k。1 行に 1 が 1 つ)、h = ゼウスの音の Hz
#   n-[P]-[Q]-m      P_{n k} Q_{k m}            Q = P の転置。答えが単位行列なら、置き換えは 1 対 1 (音を重ねても、落としてもいない)
#   n-[D]-[u]        D_{n k} u_{k}              D = diag(格子の比)、u = 女神様の音の Hz。楽器の格子の同じ名前の音 (うなりの相手)
# 出る数字は、ふつうの行列の計算と同じ値。音は作らない。
# ============================================================
$LOAD_PATH.unshift(File.expand_path("../bada_ruby/lib", __dir__))
require "bada/penrose"
require "json"

G3 = 195.0
LA = 437.0
NOMI = %w[C C# D D# E F F# G G# A A# B].freeze
VOCE = [64, 67, 69, 72, 74, 76].freeze        # lirica の声の音 (4A = 437 Hz の格子)
ZEUS = [50, 52, 55, 57, 60, 62].freeze        # ゼウスの音: D3 E3 G3 A3 C4 D4 (G3 = 195 Hz の格子)
def nome(m) = "#{NOMI[m % 12]}#{m / 12 - 1}"
def log2(x) = Math.log(x) / Math.log(2)
def cents(f, g) = 1200 * log2(f / g)

studio = Bada::Penrose::Studio.new
n = VOCE.size
hz_voce = VOCE.map { |m| LA * 2**((m - 69) / 12.0) }
h = ZEUS.map { |m| G3 * 2**((m - 55) / 12.0) }
p_mat = Array.new(n) { |i| Array.new(n) { |k| i == k ? 1.0 : 0.0 } }     # 並びの順に 1 対 1 (低い音から、同じ順)
q_mat = p_mat.transpose

studio.draw("n-[P]-[h]", values: { "P" => p_mat, "h" => h })
e1 = studio.compute
hz_zeus = e1[:result]
studio.draw("n-[P]-[Q]-m", values: { "P" => p_mat, "Q" => q_mat })
uno = studio.compute[:result]

rapporto = G3 * 2**(14 / 12.0) / LA                                     # 楽器の格子 ÷ 女神様の格子
d_mat = Array.new(n) { |i| Array.new(n) { |k| i == k ? rapporto : 0.0 } }
studio.draw("n-[D]-[u]", values: { "D" => d_mat, "u" => hz_voce })
hz_strum = studio.compute[:result]

ident = Array.new(n) { |i| Array.new(n) { |k| i == k ? 1.0 : 0.0 } }
err = (0...n).map { |i| (hz_zeus[i] - h[i]).abs + (hz_strum[i] - hz_voce[i] * rapporto).abs }.max
raise "検算が合わない" if err > 1e-9 || uno != ident

note = (0...n).map do |i|
  { voce_midi: VOCE[i], voce_nome: nome(VOCE[i]), hz_voce: hz_voce[i], zeus_midi: ZEUS[i], zeus_nome: nome(ZEUS[i]), hz_zeus: hz_zeus[i],
    hz_strumento: hz_strum[i], battito_hz: hz_strum[i] - hz_voce[i], battito_s: 1.0 / (hz_strum[i] - hz_voce[i]) }
end
puts JSON.pretty_generate(
  programma: "scambio336.rb (Bada::Penrose::Studio)", modo: "scambio",
  asse_hz: G3, la_voce_hz: LA, zeus_centro_hz: hz_zeus[2], dea_centro_hz: LA,
  einsum: { zeus: e1[:einsum], uno_a_uno: "P_{n k} Q_{k m}", strumento: "D_{n k} u_{k}" },
  griglia_la4_hz: G3 * 2**(14 / 12.0), cents_relativi: cents(G3 * 2**(14 / 12.0), LA), rapporto_griglie: rapporto,
  errore_max_hz: err, note: note
)
