#!/usr/bin/env ruby
# frozen_string_literal: true
# ============================================================
# specchio336.rb -- Requiem BADA CCCXXXVI「Zeus e la dea」の数字を、Bada 版 Penrose Studio で出す
#
# 依頼: 「Bada版Penrose Studioを使って、tablet209を、195Hzで、437Hzの真逆の性質を、Libera meの音源に、
#         … Libera meの音源をゼウスの声で、私の声を195Hzの女神様に、… Penrose Studioを計算に使って」
#
# 動かし方: ruby specchio336.rb > specchio336.json      (bada_ruby/lib の Bada::Penrose::Studio を使う)
#   出た JSON を、make_voice336.py (ゼウスの声) と compose_tablet336.py (曲) が読む。両方とも、同じ数字を Python で計算し直して比べる。
#
# 読み (私の判断): 「437 Hz の真逆」 = 195 Hz を軸にして、437 Hz を鏡に映した高さ。
#   音の高さは、比で並ぶ (1 オクターヴ上は 2 倍)。それで、座標は Hz ではなく log2 に取る:
#     a = log2(195)         … 軸 (女神様の G)
#     x = log2(f / 195)     … 軸から見た高さ (オクターヴの数)
#   音 1 つを、ベクトル v = (a, x) に書く。鏡は、符号 (+, −) の対角のテンソル E = diag(1, −1):
#     v' = E v = (a, −x)    →  f' = 2^(a − x) = 195^2 / f
#   437 Hz は 87.01 Hz に映る (195 は、437 と 87.01 の真ん中 = 相乗平均)。
#   E は、相対性理論の計量 (時間 +、空間 −) と同じ形の対角。ここでは、鏡の符号として使うだけで、物理の計算はしていない。
#   v E v = a^2 − x^2 は、鏡に映しても変わらない (軸からの遠さが同じ)。
#
# Penrose Studio がしていること: 絵記号の図式を読んで、線で結ばれた添字をアインシュタインの総和で縮約する。
#   出る数字は、ふつうの行列の計算と同じ値 (この台本の終わりで、Ruby の式で計算し直して比べる)。音は作らない。
# ============================================================
$LOAD_PATH.unshift(File.expand_path("../bada_ruby/lib", __dir__))
require "bada/penrose"
require "json"

ASSE = 195.0            # 軸: 楽器の調律の G3、女神様の声の中心
LA_VOCE = 437.0         # Libera me (lirica の版) の声の格子: 4A
NOMI = %w[C C# D D# E F F# G G# A A# B].freeze
VOCE = [64, 67, 69, 72, 74, 76].freeze     # lirica の声の音: E4 G4 A4 C5 D5 E5 (4A = 437 Hz の格子の番号)

def nome(m) = "#{NOMI[m % 12]}#{m / 12 - 1}"
def log2(x) = Math.log(x) / Math.log(2)
def cents(f, g) = 1200 * log2(f / g)

studio = Bada::Penrose::Studio.new
a = log2(ASSE)
specchio = [[1.0, 0.0], [0.0, -1.0]]       # E = diag(1, −1)

# ---- 1. 声の 6 つの音を、1 つの図式で鏡に映す:  n-[V]-[E]-i  ⇒  V_{n k} E_{k i} → R_{n i} -------------
hz_voce = VOCE.map { |m| LA_VOCE * 2**((m - 69) / 12.0) }
v = hz_voce.map { |f| [a, log2(f / ASSE)] }
studio.draw("n-[V]-[E]-i", values: { "V" => v, "E" => specchio })
e1 = studio.compute
r = e1[:result]
hz_zeus = r.map { |row| 2**(row[0] + row[1]) }

# ---- 2. 変わらない量:  [v]-[E]-[v]  ⇒  v_k E_{k l} v_l (スカラー)。映す前と後で同じ ---------------------
inv = VOCE.each_index.map do |i|
  studio.draw("[v]-[E]-[w]", values: { "v" => v[i], "E" => specchio, "w" => v[i] })
  prima = studio.compute[:scalar]
  studio.draw("[v]-[E]-[w]", values: { "v" => r[i], "E" => specchio, "w" => r[i] })
  [prima, studio.compute[:scalar]]
end

# ---- 3. 2 回映すと元に戻る:  i-[E]-[F]-j  ⇒  E E = 1 ---------------------------------------------------
studio.draw("i-[E]-[F]-j", values: { "E" => specchio, "F" => specchio })
due_volte = studio.compute[:result]

# ---- 4. 映した音を、楽器の格子 (G3 = 195.00 Hz) から見る (相対: 互いから見た差) -------------------------
note = VOCE.each_index.map do |i|
  fz = hz_zeus[i]
  semi = (12 * log2(fz / ASSE)).round                 # G3 から数えた半音
  fg = ASSE * 2**(semi / 12.0)                        # 楽器の格子の、いちばん近い音
  midi = 55 + semi
  { voce_midi: VOCE[i], voce_nome: nome(VOCE[i]), hz_voce: hz_voce[i], hz_zeus: fz, zeus_nome: nome(midi), zeus_midi: midi,
    hz_griglia: fg, cents: cents(fz, fg), battito_hz: (fz - fg).abs, battito_s: 1.0 / (fz - fg).abs,
    invariante_prima: inv[i][0], invariante_dopo: inv[i][1] }
end

# ---- 検算: Penrose Studio の縮約と、Ruby の式 (195^2 / f) -----------------------------------------------
err = VOCE.each_index.map { |i| (hz_zeus[i] - ASSE * ASSE / hz_voce[i]).abs }.max
err_inv = inv.map { |p, d| (p - d).abs }.max
raise "検算が合わない #{err}" if err > 1e-9 || err_inv > 1e-9 || due_volte != [[1.0, 0.0], [0.0, 1.0]]

la = note.find { |n| n[:voce_midi] == 69 }
out = {
  programma: "specchio336.rb (Bada::Penrose::Studio)",
  asse_hz: ASSE, la_voce_hz: LA_VOCE,
  einsum: { specchio: e1[:einsum], invariante: "v_{k} E_{k l} v_{l}", due_volte: "E_{i k} E_{k j}" },
  zeus_centro_hz: la[:hz_zeus],                                    # 437 Hz の鏡
  rapporto: LA_VOCE / ASSE,                                        # 437 : 195 = 195 : 87.01
  intervallo_cents: cents(LA_VOCE, ASSE),                          # 軸から 437 Hz まで (上へ)。ゼウスは同じだけ下
  griglia_la4_hz: ASSE * 2**(14 / 12.0),                           # 楽器の格子の 4A
  cents_relativi: cents(ASSE * 2**(14 / 12.0), LA_VOCE),           # 声の格子から見た楽器の格子 (relativa335.bada と同じ 3.01)
  due_volte: due_volte, errore_max_hz: err, errore_invariante: err_inv,
  note: note
}
puts JSON.pretty_generate(out)
