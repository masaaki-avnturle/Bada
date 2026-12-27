# 結 Bada 結 (Musubi) — 結び目代数シミュレータ

**量子プログラミング言語 Bada の `<-` 代入 / `-<` 分岐 / `>-` 合流で、結び目の紐を切り・解き・融合し、多項式・行列・加群・四則演算・微分・積分を紐の上で計算するアプリケーション。**
計算機代数システム Singular が環・イデアル・加群を第一級の値として扱うように、Bada 結 は**紐**を第一級の値として扱います。
さらに [`bada_ruby` の Penrose Studio](../bada_ruby/lib/bada/penrose/) を融合し、**Penrose の絵記号**(箱 = テンソル、線 = 添字、線を結ぶ = 縮約、輪 = 微分、∫ = 積分)で行列の四則・微分・積分を描いて計算でき、結び目そのものをテンソル網として縮約できます。見比べた結果を値として持つ**比較オブジェクト** `<=>` も加わりました。

依存ゼロ・単一 HTML・オフライン動作。[`index.html`](index.html) をダブルクリックするだけで起動します。

## 3 つの矢印

| 演算子 | 意味 | 紐での姿 |
|:--|:--|:--|
| `x <- e` | 代入 / 継承 `class B <- A` | 紐に名前を付ける |
| `a -< b` | **分岐** | 交点で紐を切り 2 通りに繋ぎ替える (`K -< 2`)、リストへ関数を流す、数や多項式を束に切る |
| `a <=> b` | **比較** | 見比べた結果を持つ比較オブジェクト。結び目は不変量で見比べ、`(K <=> L) -< [同じとき, 違うとき]` でレーンを 1 本選ぶ |
| `a >- b` | **合流** | 2 つの結び目の連結和 (`K >- L`)、レーンの畳み込み (`lanes >- skein`)、行列・加群の直和 |

```bada
K <- knot("3_1")                 # 三葉結び目
lanes <- K -< 1                  # 1 番目の交点で切る → [A 平滑化, B 平滑化]
check((K -< 1 >- skein) == bracket(K), "切って合流すると元のブラケット")

G <- K >- knot("4_1")            # 融合 (連結和)
check(jones(G) == jones(K) * jones(knot("4_1")), "V(K # K') = V(K)·V(K')")

U <- untie(braid(3, [1, 1, 2, 1, 2, -1, 2, -2]))   # 解く
check(U == K, "ほどくと三葉結び目")
```

## ✒ Penrose の絵記号

描画の約束は Penrose Studio と同じです。成分は有理数係数の多項式なので、縮約・微分・積分はすべて厳密です。

```bada
A <- matrix([[1, 2], [3, 4]])
B <- matrix([[5, 6], [7, 8]])
d <- penrose("i-[A]-[B]-j")       # 箱を線で結ぶ = 行列の積
draw(d)                           # 絵記号を図として描く
print einsum(d)                   # A_{i k1} B_{k1 j} → R_{i j}
print compute(d)                  # [[19, 22], [43, 50]]

pen("i-[A]-j - 2 [B:i j]")        # 加法・減法・スカラー倍
pen("[A:i i]")                    # 輪 = トレース
pen("[ε:a b][ε:p q][A:a p][A:b q]") / 2      # 行列式を ε の箱で
pen("[ε:a b][ε:p q][A:b q]")                 # 余因子 → 逆行列 (除法)

ring x, y
f <- x^2*y + y^3
pen("(d [f] m)")                  # 微分の輪 → 勾配 [2xy, x² + 3y²]
pen("(d (d [f] m) m)")            # 輪を 2 重にして結ぶ → ラプラシアン 8y
pen("(I [f] x 0 1)")              # ∫₀¹ f dx

K <- knot("4_1")
check(compute(penrose(K)) == bracket(K), "結び目のテンソル網の縮約 = ブラケット")
check(pen("[A] [KA] + [Ai] [KB]") == pen("[K]"), "スケイン関係式を図式の和で")   # KA, KB = K -< 1
```

| 絵記号 | 意味 |
|:--|:--|
| `[A]` / `[A:i j]` | テンソルの箱。名前は Bada の変数 (行列・リスト・多項式・結び目) |
| `i-[A]-[B]-j` / `[A:i k][B:k j]` | 線で結ぶ、または同じ添字名を 2 回書くと縮約 |
| `図式 + 図式` / `図式 - 2 図式` | 加法・減法・スカラー倍 |
| `[ε:a b c]` | 完全反対称テンソル。行列式・余因子・外積 |
| `(d X m)` / `(D X m)` | 微分の輪。`ring` の座標で偏微分し、添字 `m` の線が 1 本増える |
| `(I X x a b)` / `(I X x)` / `(I m)` | 積分。定積分・不定積分・添字の総和 |
| `S{i j}` / `A{i j}` | 対称化・反対称化の棒 |
| `[K]` / `penrose(K)` | 結び目。交点 = 4 本足の箱 `R = A·‖ + A⁻¹·≍`、閉じる線 = `μ` を挟んだ輪 |

## 🎨 Penrose Studio (Ruby 版の移植)

`bada_ruby/lib/bada/penrose/` の Studio 一式 ── Canvas・Diagram・Evaluator・PaperGenerator・CodeGenerator と、それが使う Entropy・Special・Manifold・Thurston・Millennium ── を Bada 結 に移植しました。**描く → 自動計算 → 自動解答 → 論文 → ソースコード** の流れがそのまま動きます。

```bada
s <- studio("i-[A]-[B]-j", [["A", [[1, 2], [3, 4]]], ["B", [[5, 6], [7, 8]]]])
print render(s)                  # [A]─[B] / 添字: A:i,k1  B:k1,j / 出力: i, j
print compute(s)                 # [[19, 22], [43, 50]]
print ask(s, "この図式は何を計算しているか？")     # 自動解答
print paper(s, "行列積の理論")                     # 論文 (Markdown + LaTeX)
print code(s)                    # Bada のソースコード
print code(s, "loops")           # penrose を使わない for の入れ子
print code(s, "ruby")            # Ruby 版でそのまま動く Diagram.build
print report(s)                  # 一式

v <- studio("i-[A]
   |
  [B]-j", [["A", [[1, 2], [3, 4]]], ["B", [[5, 6], [7, 8]]]])     # 箱の真下の縦線 | で上下を縮約 → A·Bᵀ

d <- diagram()                   # Diagram.build の移植 (足の番号は 1 始まり)
tensor(d, "T", 2, [[1, 2], [3, 4]])
free(d, ["T", 1], "i")
free(d, ["T", 2], "j")
symmetrize(d, "i", "j")
print compute(d)                 # [[1, 5/2], [5/2, 4]]
```

| Ruby 版 | Bada 結 |
|:--|:--|
| `Studio#draw(drawing, values:)` | `studio(絵, [["A", 値], …])` / `penrose(絵)` (値は Bada の変数からも取る) |
| `Canvas.parse` (横線 `-`・縦線 `\|`・飾り) / `Canvas.render` | 同じ読み方 / `render(d)` |
| `Diagram.build { tensor; contract; free; nabla; partial; integral; symmetrize; antisymmetrize }` | `diagram()`, `tensor(d, …)`, `contract(d, …)`, `free(d, …)`, `nabla`, `partial`, `integral`, `symmetrize`, `antisymmetrize` |
| `Evaluator.evaluate` / `derivative_1d` | `compute(d)` / `derivative1d(標本, h)` |
| `Studio#ask` / `#paper` / `#code` / `#report` | `ask(d, 質問)` / `paper(d, 質問, 題)` / `code(d, 種類)` / `report(d, 質問)` |
| `Palette.render` | `glyphs()` (文字) / `palette()` (図) |
| `Entropy`・`Manifold`・`Thurston`・`Millennium` | `entropy(文)`, `xi(文)`, `thurston(文)`, `millennium(文)` |

Ruby 版との違い: 成分は浮動小数ではなく厳密な有理数・多項式 / `∂` `∇` の輪は「構造として保持」ではなく実際に微分する / 同じ名前の箱を 2 つ置ける / 生成コードは Ruby に加えて Bada も出す。

## 📄 論文を絵記号で作り替える

`sketch("…")` は箱に値を入れず、式を**記号のまま**絵にします (`sketch("[R:μ ν] - 1/2 [g:μ ν] [R:α α]")`)。
これを使って、[`tuplenetwork`](https://github.com/masaaki-avnturle/tuplenetwork) の PDF 44 本・式 660 個を Penrose の絵記号で描き直した要約版が [`papers/`](papers/) にあります (目次は [`papers/index.html`](papers/index.html)、生成は `tools/penrose-paper.js`)。

## 🏭 アプリを自動で作る

[`appmaker/index.html`](appmaker/index.html) は、絵記号版の論文から**式の計算アプリ**を自動で作ります。箱を入力欄に、左辺が箱 1 つの式を定義 (`<-`) に、ほかの式を検算 (`<=>`) にして、1 枚の HTML と同じ内容の Bada プログラムを書き出します。44 本・660 式のうち 659 式が計算できます。箱の値は仮の値で、検算は論文の正しさの判定ではありません。詳しくは [`appmaker/README.md`](appmaker/README.md)。

## ⋚ 比較オブジェクト

```bada
c <- knot("3_1") <=> mirror(knot("3_1"))
print c        # 比較〈3_1 ≠ 3_1* | 成分数 ✓, Jones f(A) ✗, Alexander ✓, 行列式 ✓ | 不変量が異なるので別の結び目〉
print (c -< [def(a, b) "区別できない" end, def(a, b) a >- b end])    # 違うときのレーンが走る
print (7 <=> 5) -< [def(a, b) "小" end, def(a, b) "等" end, def(a, b) "大" end]

branch crossings(K) <=> 5
  -< "<" : print "5 交点より小さい"
  -< _   : print "5 交点以上"
end
```

## 🖥 5 つのタブ

- **🪢 工房** ── 結び目表 (0_1 〜 7_7、ホップ・ホワイトヘッド・ボロミアン環など) や組みひも語から図式を作り、**交点をクリックして切る (A / B)・上下を入れ替える・外す**。**解く** (Reidemeister 移動の手順を記録)、**融合**、**成分を切って抜く**、鏡像、スケイン木、Gauss 積分、量子レジスタでの測定、結び目解消数。不変量 (ブラケット・Jones・Alexander・行列式・着色加群・絡み数行列) は操作のたびに再計算されます。表示は「組みひも」と「輪」(3 次元埋め込みを真上から見た図) を切り替えられます。
- **⌨ Bada コンソール** ── Bada 結 方言の実行系。13 本のサンプルつき。
- **✒ Penrose 絵記号** ── 絵記号パレットと、絵記号を描いて計算する作業台。Studio の「自動解答・論文・コード (Bada / 素のループ / Ruby)・レポート一式」ボタンつき。14 個の例 (積・和差・輪・行列式・余因子・勾配・ラプラシアン・回転・積分・結び目の箱・テンソル網 …) つき。工房の「Penrose 図式」ボタンは、いまの結び目をテンソル網として描いて縮約します。
- **➗ 紐算** ── 整数を 2 本の紐のひねり σ₁ᵏ とみなした四則演算を、図と Reidemeister 移動の記録で見る。
- **📖 文法と仕組み** ── 文法・組み込み関数・約束・正直な範囲。

## 📝 Bada 結 方言の文法

```bada
K <- knot("3_1")               # 結び目表から
B <- braid(3, [1, -2, 1, -2])  # 組みひも語。i = σ_i, -i = σ_i⁻¹, "e2" = 切り口
T <- torus(2, 5)   W <- twist(4)

def f(x) return x * x end      # 関数 (最後の式の値が返る)。無名関数は def(x) … end
class Himo <- Base             # クラスと継承
  def init(k) self.k <- k end
  operator -< (i) … end        # 分岐・合流・四則を自分の型に定義できる
  operator >- (o) … end
end
K.jones()                      # x.f(…) は f(x, …) と同じ

branch crossings(K)            # 分岐文: 最初に合致したレーンだけが走る
  -< 0 : print "自明"
  -< def(c) c < 5 end : print "小さい"
  -< _ : print "大きい"
  >- 結果                      # 走ったレーンの値を受け取る (省略可)
end

if … elif … else … end    while … end    for x in list … end
ring x, y, z order lp          # 多項式の変数と単項式順序 (lp / dp / Dp)。A, t, s は宣言済み
```

数は有理数として厳密に計算します。添字は Singular と同じく 1 始まりです。日本語表記 (`結び目` `切る` `解く` `融合` `描く` `表示` `分岐` `終` …) も使えます。

## 🧮 できること

| 分野 | 内容 |
|:--|:--|
| **切る** | `K -< k` / `cut` (A・B 平滑化)、`flip` (交差の入れ替え)、`remove` (向きに沿う平滑化)、`drop` (成分を抜く)、`skein3` |
| **解く** | `untie` (R-I = Markov 安定化の解除、R-II、R-III を幅優先探索)、`steps`、`trivial`、`unknotting` |
| **融合** | `K >- L` (連結和)、`K + L` (分離和)、`K * L` (紐の連結)、`K ^ n`、`mirror`、`inv` |
| **不変量** | Kauffman ブラケット (状態和)、Jones、Alexander、Conway 正規化、行列式、ねじれ数、絡み数、Seifert 種数の上界 |
| **多項式** | ローラン多項式 (係数 ℚ)、`diff` `integ` `subst` `gcd` `divmod`、**グレブナー基底** `std` と `reduce`、`jacob` |
| **行列** | 多項式成分の行列、`det` (Bareiss)、`rank` `inverse` `adj` `trace`、**スミス標準形** `smith`、`burau` `alexmatrix` `colormatrix` |
| **加群** | 有限表示加群 `module(M)` の分類 (ℤʳ ⊕ ℤ/d₁ ⊕ …)、Alexander 加群、着色加群 (二重分岐被覆の H₁)、`>-` で直和 |
| **微分** | 多項式の微分、**Fox 微分** `fox(語, 生成元)` と可換化 `abel` |
| **積分** | 多項式の不定・定積分、**Gauss の絡み目積分** `gauss(K, a, b)` (3 次元埋め込み上の二重線積分) |
| **紐算** | `twist(k)` を数とみなす四則 `sadd` `ssub` `smul` `sdiv`、`n -< m` |
| **擬似量子** | 紐 1 本 = 量子ビット 1 個。Yang–Baxter ゲート `R = A·I + A⁻¹·E` の量子トレース `qbracket(K, A)` |
| **図形** | `draw(K)`、`draw(K, "ring")`、スケイン木 `tree(K, 深さ)`、多項式のグラフ `plot(p, x, a, b)` |

## 🔧 仕組み

- **図式** ── n 本の紐の上の語。`σ_i` は正交点、`σ_i⁻¹` は負交点、`e_i` は切って繋ぎ替えた跡 (Temperley–Lieb の cup–cap)。語の上端と下端を閉じたものを結び目・絡み目とします。
- **ブラケット** ── 正交点を `σ = A·1 + A⁻¹·e` と展開し、全交点を切り尽くした 2ᴺ 個の状態について輪の数を union–find で数えます。`V(t) = (−A³)^{−w}⟨K⟩ |_{A = t^{−1/4}}`。
- **Burau 行列** ── 組みひも群の自由群への作用 `x_i ↦ x_i x_{i+1} x_i⁻¹` を Fox 微分し、`t` へ可換化したもの。`I − ρ(β)` の小行列式が Alexander 多項式、`t = −1` での整数行列のスミス標準形が着色加群です。
- **Gauss 積分** ── 閉じた組みひもを z 軸のまわりに 1 周させ、交点では上を通る紐を +z 側へ逃がした折れ線に対して `(1/4π)∮∮ (r₁−r₂)·(dr₁×dr₂)/|r₁−r₂|³` を中点則で評価します。
- **量子レジスタ** ── `E` は `|01⟩, |10⟩` の上で `[[−A², 1],[1, −A⁻²]]`、`⟨K⟩ = Tr(μ^{⊗n} ρ(β)) / δ`、`μ = diag(−A², −A⁻²)`。

## 🧪 テスト

```sh
node bada_knot/tools/engine-test.js
```

17 節・384 件の検査。とくに以下を毎回確かめます:

- **結び目表** ── 7 交点までの素な結び目 15 個の Alexander 多項式と行列式が文献の値に一致
- **切る** ── 全交点でスケイン関係式 `⟨K⟩ = A⟨K_A⟩ + A⁻¹⟨K_B⟩`、および向き付きスケイン関係式
- **解く** ── 乱数の組みひも 250 本で、解く前後の Jones 多項式と成分数が不変
- **融合** ── `V(K # K') = V(K)·V(K')`、`Δ(K # K') = Δ·Δ`、着色加群が直和
- **微分** ── `V(1) = 1`、`V'(1) = 0`、`V''(1) = −3∇''(1)`
- **積分** ── Gauss 積分が交点から数えた絡み数に一致 (ホップ 1、ソロモン 2、ホワイトヘッド 0、ボロミアン 0)
- **量子** ── Yang–Baxter 方程式の残差 < 1e-9、量子トレース = 状態和の多項式
- **Penrose** ── 絵記号の積・和・差・トレースが行列演算に一致、ε の縮約が行列式と余因子に一致、微分の輪が勾配・ヘッセ行列・ラプラシアン・発散に一致、結び目 10 個でテンソル網の縮約 = 状態和のブラケット
- **Penrose Studio** ── Ruby 版のテスト (`bada_ruby/test/test_penrose.rb`) と同じ例がすべて同じ値になる。不変量 Ξ = 0.0689・配置先 S²×E・Perelman F = 0.0245・ミレニアム分解の点数が Ruby 版の出力と一致。生成した Bada コード・素のループを実際に走らせて、もとの計算と一致することを 7 つの図式で確認
- **比較** ── 鏡像の三葉と、祖母結び・本結びを Jones で区別。8 の字と鏡像は区別できない
- **ボロミアン環** ── 3 本そろうとほどけず、どの 1 本を抜いてもほどける

## ⚖ 正直な範囲

- 量子レジスタは古典計算機上の**状態ベクトルのシミュレーション**です。`R` は一般の `A` ではユニタリではなく (`A = i` などでのみユニタリ)、量子的な高速化を主張するものではありません。
- **解く**は探索の打ち切りがある発見的手続きです。ほどけた場合は移動列が証拠になりますが、ほどけなかったことは「ほどけない」ことの証明ではありません。`unknotting` は与えた図式の交点入れ替えで得られる**上界**です。
- 状態和は 2ᴺ 項を数えるため、ブラケットは 18 交点までに制限しています。
- Jones・Alexander・絡み数・Gauss 積分は向きが要るので、`e` を含まない閉じた組みひもに対してだけ計算します。
- 結び目表の語は記憶に基づく組みひも表示で、Alexander 多項式と行列式で検証しています。鏡像のどちらを載せるかは文献により異なります。
- 微分の輪は平坦な座標での偏微分で、`∇` と書いても接続 (Christoffel 記号) は入りません。結び目のテンソル網は紐 6 本までです。
- Penrose Studio の「自動解答」と「論文」の理論的分解は、Ruby 版と同じ式 (質問文の Shannon エントロピーとキーワードの一致から点数を付ける) をそのまま移したもので、図式の数学的内容から導いた定理ではありません。計算結果・方程式・生成コードの部分は厳密です。
- Ruby 版のうち移植したのは Penrose Studio とそれが依存する理論モジュールです。`bada_ruby` の他の機能 (チャット・証明器・ニューラルネット・言語方言など) は対象外です。`code(d, "ruby")` の出力は、この環境で Ruby 版に読み込ませて同じ値になることを確かめましたが、その照合は自動テストには入っていません (CI に Ruby が要るため)。
- 比較オブジェクトが結び目について言えるのは「不変量が異なるので別物」か「調べた不変量では区別できない」のどちらかで、後者は同じ結び目であることの証明ではありません。
- グレブナー基底は有理数係数の Buchberger 算法で、教育用の規模を想定しています。Singular そのものの互換実装ではありません。

## 📁 構成

```
bada_knot/
├── index.html            ← アプリ本体 (自己完結・これだけで動く)
├── tools/engine-test.js  ← エンジン単体テスト (Node)
└── app/
    ├── cordova/config.xml    ← Android APK 用 Cordova 設定
    └── electron/             ← Windows EXE / Ubuntu AppImage・deb 用
        ├── package.json
        ├── main.js
        └── preload.js
```

ネイティブ アプリは [`knot-app-build.yml`](../.github/workflows/knot-app-build.yml) がビルドします (`knot-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。
