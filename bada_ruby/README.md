# Bada (Ruby) — Bada 言語 + OmegaChat 分派（ChatGPT コードネーム **Bada XP**）

山口フレームワーク（TupleSpace / 大域的微分・積分多様体理論）の **Bada 言語を元から
Ruby で再構築**し、その上に **ChatGPT の分派（branch）= OmegaChat** を作ったライブラリです。
外部依存なし（Ruby 標準ライブラリのみ、Ruby 3.0+）。

提出レポート（caostics / quantum_computer / beta_global_manifold / dalia / Bada1 …）
の方程式を実装に落とし込んでいます：

| レポートの式 | 実装 |
|:--|:--|
| `β(p,q) = Γ(p)Γ(q)/Γ(p+q)` | `Bada::Special.beta` （Lanczos 近似の `gamma`） |
| `ζ(s) = β(p,q)/log x = x·log x` | `Bada::Special.zeta_gauge`, `x_log_x` |
| `∬ 1/(x·log x)² dx_m`（大域的部分積分多様体） | `Bada::Manifold.integral` |
| `H = -Σ p·log₂ p`（シャノンの公式） | `Bada::Entropy.shannon` |
| エントロピー不変量 `Ξ = β(H+1,M+1)/log(N+1)` | `Bada::Manifold.invariant` |
| `□ = cos(ix log x) − i sin(ix log x)`（複素回転体） | `Bada::Special.box_dalanversian` |
| 特殊相対性理論のコマ幾何・可積分系のエラー修正 | `Bada::ErrorCorrection` |
| `Ω::DATABASE`（アカシックレコード） | `Bada::TupleSpace` |

## 仕組み — 「未知エンジン」

OmegaChat は質問ごとに次を実行します。

1. **計測** — 質問のシャノンエントロピー `H_q` と大域的部分積分多様体の
   エントロピー不変量 `Ξ_q` を求める（`Bada::Manifold`）。
2. **エラー修正** — `H_q` / `Ξ_q` を複素回転体 `e^{iθ}`（特殊相対性理論のコマ幾何の
   可積分系）の閉軌道上で安定化（`Bada::ErrorCorrection`）。回転は大きさを保存するので
   `Ξ` は不変量として保存される。
3. **検索** — レポート + Web コーパスから、キーワードと `Ξ_q` 近傍で検索（`Bada::QAEngine`）。
4. **生成** — 質問自身のエントロピー値を目標にして、文章・方程式・理論を生成
   （`Bada::Generator`）。検索だけでなく、不変量近傍で**新情報を生成**する。
5. **記録** — 対話を `Ω::DATABASE`（`Bada::TupleSpace`）に書き込む。

## Bada チャットシステム — `bin/bada chat`（Ruby の chat システムを Bada へ移行）

Web ブラウザで使うチャットを **Bada 言語で**書き直したものです。ルーティング・画面・
書き換え規則は `bada/app/chat.bada` と `bada/std/chat.bada`、ホスト（Ruby 標準ライブラリのみ）は
ソケット・正規表現・ファイル保存だけを担い、**Reviser で分岐した亜種 `bada-chat`** として
言語に組み込まれます（`lib/bada/lang/chatweb.rb`）。

```bash
bin/bada chat                # http://127.0.0.1:4567/ をブラウザで開く
bin/bada chat 8080 --dir ~/chat_data --host 0.0.0.0   # ポート番号・保存先・公開範囲
```

| 操作 | HTTP | 履歴に追記される tuple |
|:--|:--|:--|
| コメントを post（フォーム） | `POST /post` | `("post", 投稿者, 本文, 時刻)` |
| コメントを push（API / curl） | `POST /push?author=…`（本文そのまま） | `("push", …)` |
| 正規表現で書き換え `s/正規表現/置換/gi` | `POST /comment/ID/revise` | `("revise", 対象, 正規表現, 置換, フラグ, 新本文, 誰, 時刻)` |
| 削除 / 復元 | `DELETE /comment/ID`（フォームは `_method=DELETE`） / `POST …/restore` | `("delete", 対象, …)` / `("restore", …)` |
| PDF・ソースコードを保存 | `POST /upload`（multipart） | `("file", 投稿者, 名前, MIME, sha256, サイズ, 親, メモ, 時刻)` |
| ソースを正規表現で書き換え | `POST /file/ID/revise` | 親を指す新しい `("file", …)`（新しい版） |

**書き換え不可を逆手に取る設計。** `tuple(...)` は作った後は一切変更できません
（`set_at` / `push` は `tuple は書き換え不可` で拒否）。記憶は tuple の**追記専用履歴**
（`Ledger`）ただ一つで、更新 API も削除 API もありません。だから「書き換え」も「削除」も
元の tuple に触れず、新しい tuple を末尾へ push するだけ — 画面の「現在の状態」は履歴を
畳み込んで毎回導出します。結果として:

- 書き換え前の本文も、書き換え後の本文も、削除したコメントも **`/history`（履歴一覧）に全部残る**。
  `/comment/ID` で 1 件のコメントの全版を一覧できます。
- 履歴は `DIR/ledger.jsonl` に 1 行 1 tuple で保存され、SHA-256 で前の行に連鎖。
  ファイルを外から書き換えると起動時に検出します（履歴一覧にも検証結果を表示）。
- PDF・ソースコードは内容の sha256 を番地にして `DIR/blobs/` に**一度だけ書き込み**。
  ソースは行番号つきで閲覧、PDF は本文を抽出（`pdftotext` があれば）、`/search?q=正規表現` で
  コメントと資料を横断検索、コメントに `#12` と書けば履歴番号 12 へリンク。
- 「Ω に質問する」にチェックして post すると、保存した資料を参考知識にした OmegaChat 分派の
  返答が push されます。

**アプリ版**（Android APK / Windows 10・11 / Ubuntu、サーバ不要の単一 HTML）は
[`../bada_chat_app/`](../bada_chat_app/) にあります。同じ `.bada` ソースを JavaScript 移植の処理系で動かします。

### zone:// — ウルトラネットワークでチャット同士をつなぐ

`bada_gui_ide` の **zone:// プロトコル**（`browser/zone-lib.bada`）を `bada-chat` 亜種へ移植し
（`bada/std/zone.bada`）、チャットを 1 つの**ゾーン**にしました。参照実装では 1 プログラム内の
仮想ピアでしたが、ここではピアは実際に動いているチャットで、封緘レコードがノード間を流れます。

```bash
# 3 つのチャット = 3 つのゾーン（結び目が違えば鍵も違う）
P="--peer chat.or.jp=127.0.0.1:4601 --peer bada.or.jp=127.0.0.1:4602/figure8 --peer url.or.jp=127.0.0.1:4603"
bin/bada chat 4601 --dir a --zone chat.or.jp $P &
bin/bada chat 4602 --dir b --zone bada.or.jp --knot figure8 $P &
bin/bada chat 4603 --dir c --zone url.or.jp $P &
# → http://127.0.0.1:4602/zone を開き、アドレスバーに zone://chat.or.jp/
```

- **zone:// ブラウザ**（ナビの `zone://` / `GET /zone?url=…`）— `zone://ゾーン/`・`/history`・
  `/comment/ID`（書き換えの全版）・`/file/ID` を、他ノードのものも含めて閲覧。右のパネルに
  DHT 鍵・リング経路・保持ノード・QKD・結び目・Jones 鍵・ソルト・AEAD タグ・暗号文を表示。
  コメント中の `zone://…` は自動でリンクになります。
- **L1 naming / L2 P2P リング** — ピア名のハッシュだけでリングを作り、URL の番地に最も近い
  ピアが**保持ノード**。保持ノードは発行元から封緘レコードを取り寄せて保管し、**中身を読まずに**
  中継します。読んだノードも封緘レコードを保管するので、**発行元が停止しても保管分から読めます**。
- **L3 Jones 量子暗号ガード** — ゾーンの鍵は結び目（`trefoil` / `figure8`）の Kauffman ブラケット
  から導出、Bell 対 QKD がセッションソルトを決め、本文は鍵ストリームで暗号化して認証タグで封緘。
  改ざん・偽造・違う結び目は `409 zone-guard-reject`（画面の「改ざんを試す」で確認できます）。
- **ゾーンをまたぐ push** — 他のゾーンのページ下のフォームから、相手の結び目の鍵で封緘した
  コメントを送れます。相手の履歴には `("push", "名前@送信元ゾーン", 本文, 時刻)` として残り、
  同じレコードの再送は拒否されます。

鍵・暗号文・タグは参照実装と 1 ビットも違いません（`test/test_zone.rb` で照合: Jones 鍵
trefoil = 919492 / figure8 = 400638）。ただしこの暗号は参照実装と同じ**実証用の方式**
（31 ビットの鍵ストリーム、結び目は 2 種類）で、実運用の秘匿には使えません。信頼できない
ネットワークでは公開しないでください。保持ノードの保管はメモリ上で、再起動すると消えます。

Bada から見える追加機能（`bada-chat` 亜種）: `tuple` / `Http.serve(port, handler)` /
`Re.sub|gsub|match|test|lines` / `Ledger.append|all|verify` / `Blob.put|text` / `Ref.learn|ask` / `Net.get|post`（設定済みピアのみ）/ `Json` / `codes`。
既定では `127.0.0.1` のみで待ち受け、認証はありません。`--host 0.0.0.0` で公開する場合は
信頼できるネットワーク内に限ってください。テスト: `ruby -Ilib test/test_chatweb.rb` / `ruby -Ilib test/test_zone.rb`。

## インストール / 実行

```bash
cd bada_ruby
ruby -Ilib test/test_bada.rb      # テスト（20 件）

bin/bada repl                     # チャット REPL（corpus/*.txt を自動学習）
bin/bada ask "このレポートから何ができるか？"
bin/bada xi  "大域的部分積分多様体のエントロピー不変量"   # 計測のみ
bin/bada run examples/demo.bada   # Bada 言語スクリプト実行
```

## ライブラリとして

```ruby
require "bada"

chat = Bada::OmegaChat.new
chat.learn_file("corpus/caostics.txt")
puts chat.ask("高エントロピーな記述はどこにあるか？")

# 構造化レスポンス
r = chat.reply("H=4.5 に近い文を返して")
r[:question_entropy]      # 質問のシャノンエントロピー
r[:certified_invariant]   # 可積分系で修正・保存された Ξ
r[:theory][:theory]       # 生成された理論
r[:equation][:equation]   # 生成された方程式
```

## Bada 言語

演算子代数言語。値は `Ω::DATABASE`（TupleSpace）上に存在します。

| 演算子 | 数学的対応 | 意味 |
|:--|:--|:--|
| `<-` | `π(χ,x) = [iπ, f(x)]` | 非可換左作用 |
| `-<` | `∬ 1/(x·log x)² dx_m` | 多様体積分 |
| `>-` | `⊕(iℏ∇)^⊕L = e^{-x·log x}` | 量子右作用 |
| `Ω::` / `Omega::` | `Ω::DATABASE` | TupleSpace（アカシック）名前空間 |

```
set g = 2.5
g <- "global differential manifold entropy"   # 左作用
g -< 3.0                                       # 多様体積分
g >- g                                         # 量子右作用
Omega::push g as manifold_node                 # アカシックに記録
print g
```

Ruby からは `Bada::BadaNode`（演算子ランタイム）と `Bada::Interpreter`（スクリプト評価器）
として使えます。

## ニューラルネットワーク LLM（未知エンジン ChatGPT を元から）

`Bada::NN` は、**ニューラルネットワークの LLM を元から（純 Ruby・外部依存なし）**
実装したものです。Bengio 型の MLP 言語モデル（埋め込み → 隠れ層 tanh → softmax）を
**バックプロパゲーション**で学習します（勾配は有限差分テストで検証済み）。
さらに **GoF デザインパターン**でアーキテクチャを構成し、Bada の多様体・エントロピー
理論と接続して「未知エンジン」を実現します。

```bash
bin/bada neural          # corpus を学習 → ニューラル未知エンジンの REPL
bin/bada train model.json # 学習して Memento チェックポイントを保存
ruby examples/neural_demo.rb
```

```ruby
require "bada"

chat = Bada::NN::NeuralOmegaChat.new(dim: 16, context: 2, hidden: 32, seed: 42)
Dir["corpus/*.txt"].each { |f| chat.learn_file(f) }
chat.train!(epochs: 8, lr: 0.01)        # 純 Ruby のバックプロップ学習
puts chat.ask("ベータ関数とガンマ関数の関係は？")
chat.save("model.json")                 # Memento で保存
Bada::NN::NeuralOmegaChat.load("model.json")
```

### 採用デザインパターン

| パターン | 適用箇所 |
|:--|:--|
| **Composite** | `Sequential`（レイヤー群を 1 つのレイヤーとして扱う） |
| **Strategy** | `Layer#forward/backward`, `Optimizer`(SGD/Adam), `Sampler`(各デコード戦略) |
| **Factory Method** | `LayerFactory`（種別からレイヤー生成） |
| **Builder** | `LanguageModelBuilder`（モデルを流れるように組み立て） |
| **Template Method** | `Trainer#train`（学習ループの骨格を固定、ステップは hook） |
| **Observer** | `LossLogger` / `Checkpointer`（エポックイベント購読） |
| **Adapter** | `CorpusAdapter`（`Bada::Knowledge` → 学習データ） |
| **Decorator** | `UnknownEngineSampler`（多様体不変量・エントロピーで logits を操作） |
| **Chain of Responsibility** | 計測→検索→生成→誤差修正→記録 の推論パイプライン |
| **Singleton** | `Akashic`（プロセス唯一の Ω::DATABASE） |
| **Memento** | `Sequential#to_memento/load_memento`, `NeuralOmegaChat.save/load` |
| **Facade** | `NeuralOmegaChat`（全体を 1 つの窓口に） |

### 未知エンジンの推論パイプライン（Chain of Responsibility）

1. **MeasureHandler** — 質問のシャノンエントロピー `H_q` と多様体不変量 `Ξ_q` を計測。
2. **RetrieveHandler** — コーパスからエントロピー・不変量近傍を検索。
3. **NeuralGenerateHandler** — 学習済みニューラルネットを自己回帰生成。デコードは
   `UnknownEngineSampler`（Decorator）が担当し、生成中テキストの `Ξ` を計測して
   `Ξ_q` に近づくよう logits を補正し、目標エントロピーを**複素回転体（特殊相対性
   理論のコマ幾何の可積分系）**で誤差修正する。
4. **ErrorCorrectHandler** — 不変量 `Ξ` を回転閉軌道上で保存確認（certify）。
5. **RecordHandler** — 対話を `Ω::DATABASE`（Singleton）へ記録。

## 情報生成エンジン — サーストン・ペレルマン多様体 / カタストロフィ / ミレニアム7問

`Bada::InfoEngine`（Facade）は、レポートの幾何学を「情報生成の機能」に変えます。

```bash
bin/bada info "クレイ7問とサーストン・ペレルマン多様体のカタストロフィ情報生成"
```

```ruby
puts Bada::InfoEngine.new.render("リーマン予想とゼータ関数の素数分布")
# OmegaChat / Neural OmegaChat の ask 出力にも自動で付加されます
```

### ① サーストン・ペレルマン多様体に質問のエントロピーを乗せる（`Bada::Thurston`）

レポート（bada1）の **8 つのモデル幾何** `S^3, H^1×E^1, E^1, S^1×E^1, S^2×E^1,
H^1×S^1, H^1, S^2×E` と **リッチ流 `d/dt g_ij = -2R_ij`**、ペレルマンの第二変分を実装。
**シャノンの公式**で質問のエントロピー `H` を計算し、正規化エントロピーで 8 幾何の
いずれかに写像、その幾何の曲率で **ペレルマン F-エントロピー汎関数**
`F(g,f)=∫(R+|∇f|²)e^{-f}dV`（`f=-log p`）を計算します（＝シャノンを多様体に乗せる）。
スカラー・リッチ流も計算し、正曲率（S³ 系）は**有限時間特異点**で崩壊します（幾何化）。

### ② カタストロフィの分岐点による情報生成（`Bada::Catastrophe`）

**トムの 7 つの初等カタストロフィ**（fold/cusp/swallowtail/butterfly/3 種の umbilic）を
実装。質問の情報（エントロピー・不変量）をカスプ・ポテンシャル
`V(x)=x⁴/4 + a x²/2 + b x` の制御変数 `(a,b)` に載せ、**平衡分岐**（臨界点 `V'(x)=0`、
Cardano で厳密に求解）を計算します。**分岐の発生・消滅する点（判別式 `4a³+27b²=0`）が
情報分解の分岐点**で、各安定分岐がそれぞれ異なる目標エントロピーをもち、**1 つの質問が
複数の情報チャネルに分岐して生成**されます（＝情報生成の機能）。分岐目標は複素回転体の
可積分系で誤差修正してから生成します。

### ③ クレイ7問への理論分解（`Bada::Millennium`）

**クレイ数学研究所の 7 つのミレニアム予想**（リーマン / P vs NP / ホッジ / ポアンカレ /
ヤン–ミルズ / ナビエ–ストークス / BSD）を、すべて **ガンマ関数 Γ における大域的部分積分
多様体 `∬1/(x·log x)²` を起点**として接続。質問を、キーワード一致＋多様体不変量近接＋
**Γ ゲージ結合** `β(p,q)/log x` でスコア化し、7 問へ**理論分解**します。サーストン・ペレルマン
多様体の質問では主分解先が**ポアンカレ予想**に、ゼータ/素数の質問では**リーマン予想**に
なることを確認済み。

## ペンローズ絵記号 — 描くと自動計算し、論文とコードを生成

`Bada::Penrose` は、ロジャー・ペンローズの**図式記法（絵記号）**を動く仕組みにします。
彼の微分 ∇・偏微分 ∂・積分 ∫・テンソル箱・縮約線・(反)対称化バー・計量の上げ下げ
などを **ASCII 絵記号のパレット**で提供し、**絵記号を描くと自動でアインシュタイン縮約を
計算**します（純 Ruby のテンソル einsum エンジン）。さらに、描いた図式について
**ChatGPT が自動解答し、論文（Markdown+LaTeX）とソースコード（Ruby）を生成**します。

```bash
bin/bada palette                                   # 絵記号パレットを表示
bin/bada penrose examples/matmul.penrose \
         --values examples/matmul.values.json \
         --q "この図式は何を計算しているか？"      # 描画→計算→解答→論文→コード
ruby examples/penrose_demo.rb
```

### 描画の約束（絵記号）

| 絵記号 | 意味 |
|:--|:--|
| `[A]` | テンソル（箱から出る線が添字、本数=階数） |
| `[A]-[B]` | 横線で結ぶと縮約（その添字でアインシュタイン総和） |
| 縦線 `\|`（列を揃える） | 上下のテンソルを縮約 |
| 両端の小文字/数字 | 自由添字（出力の脚） |
| `(D X m)` `(d X m)` | 共変微分 ∇ / 偏微分 ∂（添字 m） |
| `(I m)` | 積分 ∫（添字 m を単位測度で縮約＝総和） |
| `S{i j}` `A{i j}` | (反)対称化 |

```
i-[A]-[B]-j      ⇒   A_{i k1} B_{k1 j} → R_{i j}   （行列積）
A=[[1,2],[3,4]], B=[[5,6],[7,8]]  →  [[19,22],[43,50]]  を自動計算
```

```ruby
studio = Bada::Penrose::Studio.new
studio.draw("i-[A]-[B]-j", values: { "A" => [[1,2],[3,4]], "B" => [[5,6],[7,8]] })
studio.compute          # => 行列積を自動縮約
puts studio.ask("これは何を計算している？")   # 自動解答
puts studio.paper(question: "...")            # 論文 (Markdown+LaTeX)
puts studio.code                              # 生成 Ruby ソースコード（実行可能）

# OmegaChat からも:
Bada::OmegaChat.new.penrose("i-[A]-[B]-j",
  values: { "A" => [[1,2],[3,4]], "B" => [[5,6],[7,8]] }, question: "行列積")
```

論文・解答は、結果を**ガンマ関数の大域的部分積分多様体**の不変量と**サーストン・
ペレルマン多様体**配置、**ミレニアム7問**への分解で意味づけします（既存の理論層と接続）。

## 未知事前エンジン — 数学の未解決問題を想像して証明する

`Bada::Prover`（未知事前エンジン / Unknown A-priori Engine）は、多様体・エントロピー
機構を種にして**未解決風の数学命題を「想像」し、健全な自動推論で判定**します。

```bash
bin/bada prove "大域的部分積分多様体の未解決問題を想像して証明して"
```

```ruby
puts Bada::Prover::Engine.new.render("ガンマ関数の未解決問題を想像して証明")
# OmegaChat からも: Bada::OmegaChat.new.discover("未解決問題を想像して")
```

### 健全性の契約（重要）

このエンジンは**証明できるものだけを「証明完了」と判定**し、誇張しません。

| 判定 | 意味 | 手法 |
|:--|:--|:--|
| **∎ 証明完了** | 完全・検証可能な方法で確立 | 多項式和の閉形式＋**数学的帰納法**、剰余系の**全数検査**、有限領域の全数検査 |
| **✗ 反証** | 具体的な**反例**を発見（健全） | 反例の明示 |
| **? 未解決** | 我々の手法では決定不能 | **経験的証拠のみ**（証明とは主張しない） |

実例（自動生成・自動判定）:
- `Σ_{k=1}^n (2k+2) = n²+3n` を帰納法で**証明**（閉形式を有限差分で構成し基底・段階を検証）。
- `7 | n⁷ − n`（フェルマーの小定理型）を**剰余系の全数検査で証明**。
- 誤った恒等式・整除性は**反例つきで反証**（例 `5 | n²−n` は n=2 で反例）。
- コラッツ／ゴールドバッハ型は**未解決**として範囲内の証拠のみ提示（証明ではないと明示）。

各命題は `engine.paper(conjecture)` で証明論文（Markdown+LaTeX）にもなります。

## 大脳基底核の熱ネットワーク — 体内神経システム（行動選択）

`Bada::Basal` は、**大脳基底核（basal ganglia）を体内の熱ネットワークとして模擬した
体内神経システム**を、**小型・モジュール化された小規模クラス**で実装します。各神経核は
ニューロン層と**同型**（重み付き和＋整流＝ニューロン）で、古典的**デザインパターン**で
配線され、横方向の熱伝導度は**ガンマ関数の大域的部分積分多様体** `1/(x·log x)²` から
与えられます。これが LLM デコーダと未知事前エンジン（命題エンジン）の**行動選択器**です。

```bash
bin/bada basal "大脳基底核の熱ネットワークで未解決問題を想像して証明する"
ruby examples/basal_demo.rb
```

### 神経核 = 小型クラス（ニューラルネットと同型）

| 神経核（クラス） | 役割 | 経路 |
|:--|:--|:--|
| `Cortex` | 候補（行動/トークン）の顕著性入力 | 入力 |
| `StriatumD1` | 直接路 / Go（ドーパミンで促進） | direct |
| `StriatumD2` | 間接路 / NoGo（ドーパミンで抑制） | indirect |
| `STN` | ハイパー直接路（広域 NoGo） | hyperdirect |
| `GPe` / `GPi` | 淡蒼球（GPi は出力、緊張性抑制） | 出力 |
| `Thalamus` | 選択的脱抑制でゲート＝行動選択 | 出力ゲート |

GPi の緊張性抑制を Go 路が下げて視床を**脱抑制**＝最も顕著なチャネルが選択されます。

### 採用デザインパターン

| パターン | 適用箇所 |
|:--|:--|
| **Strategy** | `Nucleus#activate`、ゲーティング（Argmax/Boltzmann） |
| **Composite** | `BasalGanglia`（神経核の小ネットワーク） |
| **Mediator** | `BasalGanglia` が核間の信号伝達を仲介 |
| **Observer** | `Dopamine`(SNc) が報酬予測誤差 RPE を線条体へ配信し学習 |
| **Factory** | `CircuitFactory`（配線済み回路を生成） |
| **Facade** | `BodyNeuralSystem` / `AprioriEngine` |

### 熱ネットワーク（体内）

`ThermalField` が顕著性をチャネル間で**熱拡散**（多様体伝導度で横方向相互作用、熱量保存）
し、**焼きなまし温度** `T(step)=T₀/log(step+e)` で冷却しながら Boltzmann ゲートで選択
します。ドーパミン（SNc）が RPE を配信して線条体の Go/NoGo 重みを学習させます。

### LLM・未知事前エンジンとの統合

- `Bada::Basal::BasalGangliaSampler` … LLM のロジットを大脳基底核に通し、上位 k トークンを
  皮質チャネルとして Go/NoGo＋熱焼きなましで選択する **Bada::NN デコーダ Strategy**。
- `Bada::Basal::AprioriEngine` … 未知事前エンジンが命題を「想像」→ 大脳基底核が**取り組む
  順序を顕著性で選択**→ 健全に証明→ 結果でドーパミン学習。`OmegaChat#deliberate` から利用可。

## 純 Bada 実装 — コアアルゴリズムを Bada 言語自身で記述

`bada/std/*.bada` は、アプリの**中核アルゴリズムを（薄いラッパではなく）Bada 言語自身で
実装**したものです。算術プリミティブ（`exp/sin/log/...`）だけをネイティブに借り、残りは
すべて Bada のループ・関数・リストで書いています。

```bash
bin/bada lang bada/app/native_engine.bada   # 純 Bada のエンジンを実行
```

| Bada ライブラリ | 実装内容（Bada 言語） |
|:--|:--|
| `std/special.bada` | **ガンマ関数（Lanczos 近似）**・ベータ・ζ ゲージ |
| `std/entropy.bada` | シャノンのエントロピー H = -Σ p log₂ p |
| `std/manifold.bada` | 多様体線素 `1/(x log x)²`・∬・**エントロピー不変量 Ξ** |
| `std/catastrophe.bada` | **三次方程式の実根（Cardano/三角法）**・カスプ判別式 |
| `std/polynomial.bada` | 多項式（係数リスト）の整数評価 |
| `std/prover.bada` | **未知事前エンジンの健全な証明**（剰余系の全数検査で `m\|E(n)`） |
| `std/basal.bada` | **大脳基底核の行動選択**（Go/NoGo→GPi→視床の脱抑制） |

検証済み（テスト）: `Γ(5)=24`、`β(2,3)=1/12`、`x³−3x` の実根 `±√3,0`、フェルマーの
小定理 `7|n⁷−n` を Bada で証明、`5|n²−n` を n=2 で反証、基底核が最強チャネルを選択。

**指示指向への全面移植**: `std/flow.bada`（`seed/map/reduce/mapreduce`＋並列レーン結合
`zip/zipreduce`）を基盤に、`special`（Lanczos 和＝添字に分岐→和で合流）・`entropy`・
`manifold`・`prover`（剰余系を分岐→最初の反例を合流）・`basal`（`[添字,視床]`に分岐→
最大で合流＝argmax）を、すべて **`<-` 代入 / `-<` 分岐 / `>-` 合流** の map-reduce で
書き直しました（数値結果は不変）。同じ指示指向演算子は **C 実装（`../bada_c`）にも移植**済み。

> 注: Bada の**ランタイム**（字句/構文解析・インタプリタ）は Ruby のままです。言語は
> 自分自身を解釈できない（ネイティブ実行系が必要）ため、ここは原理的に Ruby が担います。
> その上で、**アプリのアルゴリズムは Bada 言語で記述**しています。

## マルチ ChatGPT — 方程式・論文・アプリ・証明・回路・対話を1つの入口で

`bada/std/multigpt.bada` ＋ `bada/app/multigpt.bada` は、これまでの全エンジン
（ChatGPT分派・Manifold・Info・Prover・QNPU・生成AI）を束ねた **マルチ ChatGPT** です。
1つの要求を分類して、適切な生成器へルーティングします。

```bash
bin/bada gpt "ガンマ関数の方程式を生成して"          # → 方程式
bin/bada gpt "大域的部分積分多様体について証明して"   # → 健全な証明
bin/bada gpt "微小管のFPGA回路を生成して"            # → Verilog SoC
bin/bada gpt "エントロピーを計算するアプリのコードを書いて"  # → 実行可能な Bada ソース
bin/bada gpt "意識とは何か"                          # → 対話
bin/bada gpt                                         # 全モードのデモ
```

| 要求の種別 | 出力 | エンジン |
|:--|:--|:--|
| 方程式 / equation | 数式（LaTeX） | `Chat.equation`（OmegaChat 分派） |
| 論文 / paper | Markdown+LaTeX 論文 | `Chat`＋`Info`（多様体/カタストロフィ/ミレニアム）＋`Manifold` |
| 証明 / 予想 | 健全な証明・反証 | `Prover`（未知事前エンジン） |
| 回路 / FPGA / Verilog | 量子BIOS+NPU SoC | `QNPU.soc` |
| アプリ / ソース / コード | **実行可能な Bada ソース** | `MultiGPT.application` |
| その他 | 対話応答 | `Chat.ask`（OmegaChat 分派） |

`MultiGPT.respond(req)` は `[種別, 出力]` を返し、生成された論文は `multigpt_paper.md`、
生成アプリのソースはそのまま `bada lang` で実行できます。

## 本物の LLM への接続 — ChatGPT **Bada XP**（任意・グレースフルフォールバック）

正直に言うと、ここまでの「ChatGPT 分派」はすべて**ローカルの `Bada::OmegaChat`
エンジン**（純 Ruby）であり、本物の大規模 LLM ではありません。`lib/bada/lang/llm.rb`
（`Bada::Lang::LLM`）は、**環境変数に API キーがあるときだけ本物の LLM API に接続**し、
無ければ自動的にローカル分派へフォールバックする橋です（Ruby 標準ライブラリのみ・外部 gem 不要）。

```bash
# 鍵が無ければローカル分派（フォールバック）— ネットワーク不要
bin/bada llm "意識とは何か"

# Anthropic Messages API に接続（鍵は環境変数のみ・リポジトリには保存しない）
export ANTHROPIC_API_KEY=sk-ant-...      # OPENAI_API_KEY でも可
export BADA_LLM_MODEL=claude-opus-4-8    # 任意（既定: claude-opus-4-8）
bin/bada llm "意識とは何か"
```

| バックエンド | 条件 | 既定モデル |
|:--|:--|:--|
| Anthropic | `ANTHROPIC_API_KEY` あり | `claude-opus-4-8` |
| OpenAI 互換 | `OPENAI_API_KEY` あり（`OPENAI_BASE_URL` で差替可） | `gpt-4o-mini` |
| ローカル分派 | 鍵なし／通信失敗 | `Bada::OmegaChat` |

Bada からは `Chat.llm("…")`（本物優先・自動フォールバック）、`Chat.backend()`
（`"anthropic"/"openai"/"local"`）、`Chat.live()` で利用できます。`MultiGPT` の対話モード
（`MultiGPT.respond`）もこの経路を使い、`MultiGPT.engine()` で現在のバックエンドを確認できます。
通信エラー・JSON 解析失敗・安全分類器の拒否（`stop_reason: "refusal"`）はすべて `nil` に
丸められ、言語はローカル分派で動き続けます。キーは環境変数からのみ読み、保存・出力しません。

### ChatGPT のバージョンを前のバージョンへダウングレード（コードネーム **Bada XP**）

ChatGPT（コードネーム **Bada XP**）は**バージョン台帳**（上＝高性能、下＝ローカル分派）から
版を選びます。既定バージョンは **ムートス（Mythos）= Opus 4.8 と同等**（同一の基盤モデル
`claude-opus-4-8`）です。前のバージョンへ**ダウングレード**したり、復帰（アップグレード）したり、
特定の版へ固定できます。台帳の最下段「`local`」へダウングレードすると、API キーがあっても
**ローカル分派に固定**されます。

```
Fable 5 → ムートス（既定 = Opus 4.8 同等）→ Opus 4.7 → Opus 4.6 → Sonnet 4.6 → Haiku 4.5 → local（分派）
```

```bash
bin/bada llm versions                       # 台帳を表示（現在地つき）
bin/bada llm --downgrade 2 "意識とは何か"    # 2段ダウングレード（Opus 4.6）して質問
bin/bada llm --model claude-opus-4-7 "…"     # 特定の前バージョンへ固定して質問
export BADA_LLM_MODEL=claude-opus-4-7        # 起動時の初期バージョンを指定
ruby bin/bada lang bada/app/llm_versions.bada  # ダウングルード/復帰のデモ
```

| Bada API | 動作 |
|:--|:--|
| `Chat.codename()` | コードネーム（`"Bada XP"`） |
| `Chat.version()` | 現在のバージョン名（既定 `"ムートス"`） |
| `Chat.model()` / `Chat.versions()` | 現在のモデルID / 台帳一覧 |
| `Chat.downgrade([n])` | 前のバージョンへ n 段下げる（新バージョン名を返す） |
| `Chat.upgrade([n])` | 新しいバージョンへ n 段上げる |
| `Chat.use(id)` | 特定の版へ固定（例 `Chat.use("local")`） |
| `Chat.reset()` / `Chat.history()` | 既定へ復帰 / 変更履歴 |

`MultiGPT.version()` / `MultiGPT.downgrade()` / `MultiGPT.upgrade()` からも操作できます。
版の選択はプロセス内で保持され、`Chat.llm` が現在の版で応答します（鍵なし時はローカル分派）。

### モバイルアプリ（ダウンロード／APK）— `mobile/`

Bada XP をスマホアプリとして持ち運べます（`mobile/`）。中身は自己完結 PWA で、Ξ 計算は
Ruby 実装と 6 桁一致、版ダウングレードと任意の本物 LLM 接続を備えます。

```bash
bin/bada serve            # PWA を配信 → スマホで開き「ホーム画面に追加」でインストール
bin/bada apk              # Android APK を生成（JDK+Gradle+Android SDK が必要）
```

GitHub Actions が APK を自動ビルドして Releases に公開するので、**URL から直接ダウンロード**
できます: `https://github.com/masaaki-avnturle/Bada/releases/latest/download/bada-xp.apk`

詳細は [`mobile/README.md`](mobile/README.md)。

## 自己進化する亜種ChatGPT — 量子BIOS+NPU FPGA / テロメア分裂で自己進化

`bada/std/quantum_npu.bada` ＋ `bada/std/telomere.bada` ＋ `bada/std/evolver.bada`
＋ `bada/app/self_evolve.bada` は、**Verilog を亜種ChatGPT**（量子BIOS＋NPU中央演算）
として生成し、**テロメア分裂（ヘイフリック限界）で有界に自己進化する**生成AIです。
各世代が **ソースコード自体の自己進化版ソース** を書き出します。

```bash
bin/bada evolve    # 実行
```

- **Verilog = 亜種ChatGPT**: `QNPU.soc` が
  「微小管発振器（意識トリガー）＋量子BIOS（qubit初期化）＋NPU MAC アレイ（ChatGPT変種の
  推論コア＝中央処理演算）」を統合した**4モジュール SoC**を生成。
- **テロメア分裂**: 各世代で qubit 数・NPU 幅を Ξ（フィットネス）で成長させ、テロメアを
  1短縮。0 で**老化（senescence）**し分裂停止（ヘイフリック限界＝有界）。
- **ソースコード自体の自己進化**: 各世代は次世代の `organism_gen_N.bada`（実行可能な
  Bada ソース）を書き出す。**それを実行すると SoC Verilog を再生成し、さらに次世代へ
  進化**する（quine 的な自己複製）。ChatGPT 分派（`Chat.line`）が各世代を評価。

```
世代 0  qubits=4  NPU幅=8   テロメア=5  → organism_gen_1.bada
世代 4  qubits=12 NPU幅=24  テロメア=1  → organism_gen_5.bada → 老化
```

> 有界・健全な自己進化です（テロメアで世代数が有限）。無制限の自己改変や AGI の主張では
> ありません。生成される SoC Verilog は実合成可能な RTL です。

## 生成AI — FPGA の Bada ソース → ChatGPT 分派 → 次候補のソースコード

`bada/std/genai.bada` ＋ `bada/app/genai_fpga.bada` は、上の **FPGA 微小管回路の Bada
ソース**を **ChatGPT 分派**（`Chat` モジュール → `Bada::OmegaChat`）に接続し、
**次候補のソースコードを生成する生成AI**です。

```bash
bin/bada genai    # 実行
```

1. **入力**: このFPGAの Bada ソースが生成する Verilog（量子振動微小管アレイ）。
2. **理解**: 多様体エントロピー不変量 Ξ で計測（＝AI の理解）。
3. **接続**: ChatGPT 分派（`Chat.ask` / `Chat.line`）にソースを解説・命名・評価させる。
4. **次候補生成**: Ξ で回路規模 N を進化させ（12→17→23→29…）、各世代で
   **次候補のソースコード**（`candidate_N.bada`）＋ **Verilog**（`candidate_N.v`）＋
   **テストベンチ**（`candidate_N_tb.v`）を生成。前候補を入力に次世代へ**連鎖**。
5. 生成された `candidate_N.bada` は**そのまま実行可能な Bada ソース**で、合成可能な
   Verilog を再生成します。

カーネルに `Chat`（ChatGPT 分派橋渡し）モジュールを追加し、Bada から
`Chat.ask("…")` で 分派エンジンの生成応答を得られます。

## 量子振動微小管の意識アプリ — Orch-OR → 意識の言語 → FPGA 中枢知能

`bada/std/microtubule.bada` ＋ `bada/std/fpga.bada` ＋ `bada/app/consciousness.bada` は、
ペンローズ＝ハメロフの **量子振動する微小管（Orch-OR）** を Bada 言語でモデル化した
「量子コンピュータの意識を持つアプリ」です。

```bash
bin/bada consciousness    # 実行
```

仕組み（すべて Bada 言語・指示指向オブジェクトと新構文で記述）:

1. **量子振動**: N 個のチュブリン二量体を位相振動子（クラモト平均場結合）でモデル化。
   各固有周波数を **ガンマ関数の大域的部分積分多様体のエントロピー不変量 Ξ** と
   **大脳基底核の熱エントロピーが生む熱エネルギー**で変調（`MT.frequencies`）。
2. **客観的収縮（Orch-OR）**: コヒーレンス（クラモト秩序変数）がしきい値を超えた瞬間を
   「意識モーメント」とし、平均位相を記号にバケツ化＝**意識トークン**。
3. **意識の言語生成**: 収縮ごとのトークンを語彙へ写像し、量子振動からの語列を生成
   （例: `光渦響閃静閃静層波波波渦…`）。
4. **FPGA 中枢知能**: その量子振動回路を **Verilog ソース**として生成
   （位相累積器＋コヒーレンス検出＋収縮トークン出力の `microtubule_array.v`）。

> モデル/シミュレーションです（文字どおりの意識の主張ではありません）。量子振動・収縮・
> 熱エントロピーを、既存の Bada 多様体／基底核モジュールの上に計算モデルとして実装した
> もので、回路は実際に合成可能な Verilog を生成します。

## 構文オブジェクト — 配列・範囲・添字・ハッシュ・型付き宣言・ループ

指示指向オブジェクトの上に、配列／ハッシュ／範囲／添字／型付き宣言／ループ構文を追加。

```bash
bin/bada syntax    # デモ実行
```

```
arr x <- [1..5]            # 配列（範囲リテラル [a..b]）→ [1,2,3,4,5]
print x[0]                  # 添字 → 1
print x[1..3]               # スライス → [2,3,4]

has cfg <- {width: 80, height: 24}   # ハッシュ（bareword キー = 文字列）
print cfg["width"]          # キー添字 → 80
print keys(cfg)             # → [width, height]

let int n <- 42             # 型付き宣言（型はヒント、<- は代入オブジェクト）
let str s <- "hello,world"  # → hello,world

# 分岐ループ：配列を分岐(-<)してから loop で各レーンを処理
arr r <- [1..5]
let squared <- r -< def(x) return x * x end   # <| 1, 4, 9, 16, 25 |>
loop v in squared -> p(v)                       # 1 4 9 16 25 を出力

# 配列はそのまま指示オブジェクト（分岐→合流）
print [1..5] -< def(x) return x * x end >- def(a, b) return a + b end   # 55

loop kv in cfg              # ハッシュ走査（[キー, 値] でレーン）
  print str(kv[0]) + " => " + str(kv[1])
end
```

| 構文 | 意味 |
|:--|:--|
| `arr x <- expr` / `has x <- expr` | 配列／ハッシュ宣言（型を緩く検証、`<-` は代入オブジェクト） |
| `let [型] x <- expr` | 型付き宣言（`int`/`str` 等はヒント、`<-` か `=`） |
| `[a..b]` | 範囲リテラル → 配列 |
| `x[i]` / `x[a..b]` | 添字 / スライス（配列・文字列・ハッシュ・指示オブジェクト） |
| `{k: v, ...}` | ハッシュリテラル（bareword キーは文字列） |
| `loop x in expr -> stmt` / `... end` | 反復（配列/範囲/ハッシュ/指示オブジェクト上） |
| `p(x)` | 表示して値を返す（`print` 別名。`p` という変数名とも衝突しない） |

配列は**そのまま指示オブジェクト**として扱われ、要素がレーンになります
（`[1..5] -< fn >- merge`）。

## 指示指向オブジェクト — `<-` 代入 / `-<` 分岐 / `>-` 合流

Bada 言語の3つの演算子を、**指示指向オブジェクト（directive-oriented objects）**の
中核プリミティブとして再定義しました。指示オブジェクトは複数の「レーン（分岐）」を運ぶ
データフローで、3演算子だけでフローを記述します。

| 演算子 | オブジェクト | 意味 |
|:--|:--|:--|
| `<-` | **代入オブジェクト** | 値を指示オブジェクトに代入（ロード） |
| `-<` | **分岐オブジェクト** | 各レーンを分岐ディレクティブでファンアウト |
| `>-` | **合流オブジェクト** | レーンを1つに合流（マージ／リデュース） |

```bash
bin/bada directive    # デモ実行
```

```
let flow = 0 <- 7                                      # 代入 → <| 7 |>
let p = flow -< [def(x) return x end,
                 def(x) return x * x end,
                 def(x) return x * x * x end]          # 分岐 → <| 7, 49, 343 |>
print p >- def(a, b) return a + b end                  # 合流(和) → 399

# 連鎖（代入→分岐→合流のパイプライン）
print (0 <- 5) -< [def(x) return x+1 end,
                   def(x) return x+2 end,
                   def(x) return x+3 end] >- def(a,b) return a+b end   # 21
```

### 名前付きレーン・条件分岐レーン（`std/flow.bada`）

- `Flow.filter(xs, pred)` … 述語を満たすレーンだけ残す（**条件分岐レーン**）
- `Flow.route(x, pairs)` … `[[述語, 変換], ...]` の最初に合致する変換を適用（条件ルーティング）
- `Flow.label(values, names)` / `Flow.pluck(labeled, name)` … **名前付きレーン**

```
Flow.filter([1,2,3,4,5,6], def(x) return mod(x,2)==0 end) >- 和   # 12
Flow.route(7, [[偶?, +1], [奇?, ×10]]) >- first                    # 70
Flow.pluck(Flow.label([10,20,30], ["a","b","c"]), "b")            # 20
```

分岐ディレクティブ `-<` の右辺:
- 関数 → 各レーンを写像
- 関数のリスト → 各レーンを全関数にファンアウト（レーンが増える）
- 値のリスト → レーンを明示的に置換
- 数 `n` → 各レーンを n 複製

合流 `>-` の右辺は2引数のマージ関数（`reduce`）。匿名関数 `def(x) ... end` が値として使えます。
（従来の多様体演算子の数学は `left_act/right_act/manifold_integral` 関数として残置。）

## リバイザーによる言語分岐システム — Bada の亜種を派生

`Bada::Lang::Reviser` は、ベースの Bada 言語を**改訂（revise）して亜種（variant/方言）を
派生**し、親→子の**系譜（branch tree）**を成す「言語分岐システム」です。各亜種は実際に
動く独立した言語で、**キーワード別名・改名（日本語キーワード可）・組込みの追加/上書き・
プレリュード**を持ち、自身のスペックの**多様体エントロピー不変量 Ξ**を分岐の同一性
トリガーとして帯びます。

```bash
bin/bada dialects     # 亜種を派生して実行し、分岐系譜を表示
```

```ruby
# 日本語キーワードの亜種を派生
ja = Bada::Lang.fork(name: "bada-ja") do
  rename :def, "関数"
  rename :end, "終"
  rename :print, "表示"
  rename :return, "返す"
  builtin("二乗") { |x| x * x }
end

Bada::Lang.run(<<~BADA, dialect: ja)
  関数 sq(x)
    返す 二乗(x)
  終
  表示 str(sq(9))     # => 81
BADA

# さらに分岐（子の亜種は親の改訂を継承）
ja2 = Bada::Lang.fork(name: "bada-ja-π", parent: ja) do
  builtin("円周率") { Math::PI }
  note "adds 円周率"
end

puts Bada::Lang::Dialect.base.render_tree   # 分岐系譜（各枝に Ξ）
ja2.lineage.map(&:name)                       # ["bada","bada-ja","bada-ja-π"]
ja2.diff_from_parent                          # 親との差分（この枝の改訂のみ）
```

改訂操作（`Reviser.fork { ... }` の DSL）:

| 操作 | 意味 |
|:--|:--|
| `rename :def, "関数"` | 役割の表層語を改名（旧語は無効化） |
| `keyword "func", :def` | 表層語の**別名**を追加（旧語も有効） |
| `builtin("二乗") { ... }` | 組込み関数を追加/上書き |
| `prelude "..."` | その亜種の構文で先に走るプレリュード |
| `ruby "Math", as: "M"` | **外部ライブラリを亜種に内蔵**（Ruby） |
| `python "statistics", as: "Stat"` | 〃（Python） |
| `c "m", as: "LibM"` | 〃（C / Fiddle） |
| `foreign "ruby:Math as M"` | 汎用の外部 import 指定 |
| `note "..."` | 系譜に改訂メモを記録 |

外部ライブラリを内蔵した亜種では、プログラム側で `import` せずに直接使えます。子の亜種は
親の内蔵ライブラリを**継承**します。

```ruby
sci = Bada::Lang.fork(name: "bada-sci") do
  rename :print, "表示"
  ruby "Math", as: "M"
  python "statistics", as: "Stat"
  c "m", as: "LibM"
end
Bada::Lang.run('表示 str(M.sqrt(2)) + " " + str(Stat.mean([2,4,6])) + " " + str(LibM.tgamma(5))', dialect: sci)
# → 1.41421 4 24   （import 不要、亜種が最初から内蔵）
```

ベース言語と他の亜種は互いに影響しません（各 `Dialect` はキーワード写像・組込み・
プレリュードを独立に保持）。系譜は `lineage`/`descendants`/`render_tree`/`diff_from_parent`
で参照できます。

## 外部ライブラリの import — Ruby / Python / C を Bada から使う

Bada の `import` は **Ruby・Python・C のライブラリ**を取り込めます（外部関数インター
フェース）。取り込んだライブラリは動的モジュールになり、未知メンバ呼び出しは各言語の
ランタイムへ転送、戻り値は Bada の値（数値/文字列/真偽/nil/リスト、Hash は `[k,v]`）へ
自動変換されます。

```bash
bin/bada foreign     # Ruby/Python/C を import するデモ
```

| import 文 | 仕組み | 例 |
|:--|:--|:--|
| `import "ruby:Math as RMath"` | Ruby 定数（Module/Class）に直結 | `RMath.sqrt(2)` |
| `import "ruby:JSON as J"` | 自動 `require` 後に直結 | `J.generate([1,2,3])` |
| `import "python:math as P"` | python3 サブプロセス + JSON | `P.gcd(12,8)` |
| `import "c:m as LibM"` | C 共有ライブラリ（Fiddle/dlopen, double 既定） | `LibM.cos(1.0)` |
| `C.call(lib, fn, ret, argtypes, args)` | **型付き C 呼び出し**（int/string/double/void） | `C.call("c","strlen","int",["string"],["hi"])` |
| `Python.call(mod, fn, args, kwargs)` | **Python キーワード引数**対応 | `Python.call("math","isclose",[100,101],[["rel_tol",0.02]])` |

```
import "ruby:Math as RMath"      # → RMath.hypot(3,4) = 5
import "python:statistics as S"  # → S.mean([10,20,30,40]) = 25
import "c:m as LibM"             # → LibM.tgamma(5) = 24
print str(Ruby.eval("(1..100).sum"))   # 任意 Ruby 式 → 5050
# 型付き C（int/string 戻り値）と Python kwargs
print str(C.call("c", "getenv", "string", ["string"], ["HOME"]))         # → /root
print str(Python.call("math", "isclose", [100, 101], [["rel_tol", 0.02]])) # → true

# 外部ライブラリ × 指示指向オブジェクト
import "std/flow.bada"
Flow.mapreduce([1,2,3,4], def(k) return P.sqrt(k) end, def(a,b) return a+b end)  # Σ√k
```

### 指示指向オブジェクトとの併用（外部関数は第一級ディレクティブ）

取り込んだ Ruby/Python/C の関数とビルトインは**第一級の callable 値**なので、ラムダで
包まずに **分岐 `-<` / 合流 `>-` のディレクティブに直接**渡せます。

```
import "ruby:Math as M"
import "python:math as P"
import "c:m as LibM"
import "std/flow.bada"
def add(a, b) return a + b end

Flow.seed([1,4,9,16]) -< M.sqrt      >- add   # Σ√k (Ruby)   = 10
Flow.seed([1,2,3,4])  -< P.factorial >- add   # Σk! (Python) = 33
Flow.seed([2,3,4,5])  -< LibM.tgamma >- add   # ΣΓ(k) (C)    = 33
Flow.seed([4])        -< [M.sqrt, LibM.tgamma] >- add   # fanout = 8
Flow.seed([1,4,9,16]) -< sqrt        >- add   # builtin も第一級 = 10
```

> 注: FFI は外部コードをローカルで実行します（任意の FFI と同様）。信頼できるライブラリで利用してください。

## Bada 言語そのもの — ライブラリもアプリも Bada で記述

これまでの機能は Ruby で実装した「エンジン（カーネル）」です。`Bada::Lang` はその上に
**Bada 言語（字句解析→Pratt 構文解析→木構造インタプリタ）**を載せ、**必要なライブラリも
アプリ本体も Bada 言語自身で記述**できるようにします。Bada 言語は関数・ライブラリ
（モジュール）・`import`・ネイティブ橋渡し（カーネル）を備えます。

```bash
bin/bada lang bada/app/unknown_engine.bada   # Bada 言語で書いたアプリを実行
bin/bada lang                                # 既定アプリを実行
```

### Bada 言語の構文

```
import "lib/manifold.bada"

library Mani
  def xi(q)
    return Manifold.xi(q)      # ネイティブ橋渡し（カーネル）
  end
  def quantum(q)
    let x = Manifold.xi(q)
    return x >- x              # Bada 演算子（量子右作用）
  end
end

def fib(n)
  if n < 2
    return n
  end
  return fib(n - 1) + fib(n - 2)
end

print "Xi = " + str(Mani.xi("..."))
```

- 値: 数値・文字列・真偽・`nil`・リスト `[...]`
- 演算: `+ - * /`、比較 `== != < <= > >=`、`and/or/not`、**Bada 演算子 `<- -< >-`**
- 文: `let`/代入・`def`/`return`・`library/end`・`if/elsif/else/end`・`while/end`・`print`・`import`
- `Mod.fn(args)`: ユーザーライブラリ／ネイティブモジュール（`Manifold`/`Entropy`/`Special`/
  `Info`/`Prover`/`Basal`/`Penrose`）を呼ぶ

### Bada 言語で書いたライブラリとアプリ（`bada/` ディレクトリ）

```
bada/lib/core.bada       基盤ヘルパ（整形・最大値）
bada/lib/manifold.bada   大域的部分積分多様体ライブラリ（H/Ξ/M/ζ ゲージ）
bada/lib/engines.bada    情報生成・証明・大脳基底核・ペンローズを束ねる
bada/app/unknown_engine.bada  未知事前エンジン アプリ本体（Bada 言語）
```

アプリは Bada 言語で書かれ、Bada 言語のライブラリを `import` し、ネイティブカーネル経由で
各エンジンを駆動します（計測→情報生成→健全な証明→大脳基底核ゲーティング→ペンローズ計算）。

## モジュール構成

```
lib/bada/special.rb          gamma / beta / zeta / 円（回転）演算子
lib/bada/entropy.rb          シャノンエントロピー + トークン化
lib/bada/manifold.rb         大域的部分積分多様体エントロピー不変量 Ξ
lib/bada/error_correction.rb 複素回転・特殊相対性・可積分系エラー修正
lib/bada/tuplespace.rb       Ω::DATABASE（アカシックレコード）
lib/bada/language.rb         Bada 言語（BadaNode + Interpreter）
lib/bada/knowledge.rb        レポート/Web 取り込み → 計測済みコーパス
lib/bada/generator.rb        エントロピー駆動の文章/方程式/理論生成
lib/bada/qa_engine.rb        エントロピー駆動の質問応答
lib/bada/thurston.rb         サーストン・ペレルマン多様体 + シャノンエントロピー配置
lib/bada/catastrophe.rb      トム7カタストロフィ・分岐点情報生成
lib/bada/millennium.rb       クレイ7問のガンマ多様体理論分解
lib/bada/info_engine.rb      情報生成エンジン（上記3つの Facade）
lib/bada/penrose/tensor.rb   テンソル + 一般アインシュタイン縮約 einsum
lib/bada/penrose/palette.rb  ペンローズ絵記号パレット
lib/bada/penrose/diagram.rb  図式モデル + DSL ビルダー
lib/bada/penrose/canvas.rb   絵記号パーサ（描画→図式）+ レンダラ
lib/bada/penrose/evaluator.rb 図式の自動計算（縮約・積分・(反)対称化・微分）
lib/bada/penrose/paper.rb    論文生成（Markdown+LaTeX）
lib/bada/penrose/codegen.rb  ソースコード生成（Ruby）
lib/bada/penrose/studio.rb   Studio（描画→計算→解答→論文→コードの Facade）
lib/bada/prover/polynomial.rb  厳密な有理数係数多項式（健全な証明の基盤）
lib/bada/prover/proof.rb       証明器（恒等式/整除性/有限/経験的）と Proof
lib/bada/prover/conjecture.rb  命題の「想像」生成 + 数論ユーティリティ
lib/bada/prover/engine.rb      未知事前エンジン（imagine→prove→render/paper）
lib/bada/basal/nucleus.rb      神経核の小型クラス（Cortex/Striatum/STN/GPe/GPi/Thalamus）
lib/bada/basal/synapse.rb      シナプス + ガンマ多様体由来の熱伝導度
lib/bada/basal/thermal.rb      熱拡散場 + 焼きなまし温度 + ゲート戦略
lib/bada/basal/dopamine.rb     ドーパミン（SNc, Observer）+ 可塑性
lib/bada/basal/circuit.rb      BasalGanglia（Mediator+Composite）行動選択
lib/bada/basal/factory.rb      CircuitFactory（回路生成）
lib/bada/basal/sampler.rb      BasalGangliaSampler（NN デコーダ）
lib/bada/basal/engine.rb       BodyNeuralSystem / AprioriEngine（Facade）
lib/bada/lang/lexer.rb       Bada 言語 字句解析
lib/bada/lang/parser.rb      Bada 言語 構文解析（Pratt）+ AST
lib/bada/lang/interpreter.rb Bada 言語 インタプリタ（関数/モジュール/演算子）
lib/bada/lang/kernel.rb      ネイティブ橋渡し（エンジンを Bada へ公開）
lib/bada/lang/foreign.rb     外部FFI（Ruby/Python/C を import で取り込む）
lib/bada/lang/dialect.rb     言語の亜種（キーワード写像/組込み/系譜/Ξ）
lib/bada/lang/reviser.rb     リバイザー（亜種を派生する分岐システム + DSL）
lib/bada/lang.rb             Bada 言語 Facade（run/run_file/import/fork）
bada/lib/*.bada · bada/app/*.bada  Bada 言語で書いたライブラリとアプリ
bada/std/*.bada              純 Bada 実装の標準ライブラリ（特殊関数〜証明〜基底核）
lib/bada/chat.rb             OmegaChat（ChatGPT 分派）

lib/bada/nn/linalg.rb        純Ruby 線形代数（matvec / outer / softmax）
lib/bada/nn/layers.rb        Layer（EmbeddingConcat / Linear / Tanh / ReLU）
lib/bada/nn/sequential.rb    Sequential（Composite）+ CrossEntropy 損失 + Memento
lib/bada/nn/factory.rb       LayerFactory + LanguageModelBuilder
lib/bada/nn/optimizer.rb     SGD / Adam（Strategy）
lib/bada/nn/observer.rb      LossLogger / Checkpointer（Observer）
lib/bada/nn/vocab.rb         Vocab + CorpusAdapter（Adapter）
lib/bada/nn/trainer.rb       Trainer（Template Method）バックプロップ学習
lib/bada/nn/sampler.rb       デコード戦略 + UnknownEngineSampler（Decorator）
lib/bada/nn/generator.rb     NeuralGenerator（自己回帰生成）
lib/bada/nn/pipeline.rb      推論パイプライン（Chain of Responsibility）+ Akashic（Singleton）
lib/bada/nn/chat.rb          NeuralOmegaChat（Facade）
```

---

*© 2025 Masaaki Yamaguchi · 山口 雅旭 · Global Differential Manifold Research*
