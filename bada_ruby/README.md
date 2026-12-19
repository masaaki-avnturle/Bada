# Bada (Ruby) — Bada 言語 + OmegaChat 分派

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

## Bada::Web — Ruby on Rails と同じ機能の Web システム

`Bada::Web` は、**Ruby on Rails と同じ機能を持つ MVC Web フレームワーク**を、
**純 Ruby（標準ライブラリのみ・Rails / Rack / WEBrick なし）で元から再構築**したものです。
データベースは Bada の **Ω::DATABASE（TupleSpace / アカシックレコード）**で、保存した
各レコードは多様体点としてアカシックにも書き込まれ、キーワードでもエントロピー不変量でも
検索できます。

| Rails の構成要素 | Bada::Web | ファイル |
|:--|:--|:--|
| Routing（`resources` / 名前付きパス） | `Bada::Web::Router` | `lib/bada/web/router.rb` |
| ActiveRecord（ORM） | `Bada::Web::Model`（Ω::DATABASE 連動） | `lib/bada/web/model.rb` |
| ActionController | `Bada::Web::Controller`（params / render / redirect / before_action） | `lib/bada/web/controller.rb` |
| ActionView（ERB + レイアウト + ヘルパー） | `Bada::Web::View` / `ViewHelpers` | `lib/bada/web/view.rb`, `helpers.rb` |
| Migration | `Bada::Web::Migration` | `lib/bada/web/migration.rb` |
| Rails アプリ本体 | `Bada::Web::Application` | `lib/bada/web/application.rb` |
| WEBrick/Puma | `Bada::Web::Server`（純 stdlib HTTP/1.1） | `lib/bada/web/server.rb` |
| `rails new` / `rails generate scaffold` | `Bada::Web::Generator` | `lib/bada/web/generator.rb` |

### CLI

```bash
bin/bada web [port]                          # Rails 相当のデモブログを起動（http://127.0.0.1:3000）
bin/bada new blog                            # 新規 Bada::Web アプリを生成（rails new 相当）
bin/bada generate scaffold Post title body   # リソースを scaffold（rails g scaffold 相当）
ruby -Ilib examples/web_demo.rb              # リクエストをプロセス内で処理して確認
ruby -Ilib examples/web_demo.rb serve        # HTTP サーバとして起動
```

### ライブラリとして

```ruby
require "bada"

class Post < Bada::Web::Model
  attribute :title
  attribute :body
  validates  :title, presence: true
end

class PostsController < Bada::Web::Controller
  def index = (@posts = Post.all)
  def create
    @post = Post.new(params["post"])
    @post.save ? redirect_to(post_path(@post)) : render(:new)
  end
end

app = Bada::Web::Application.new do
  routes { root "posts#index"; resources :posts }
  controller "posts", PostsController
  layout "<html><body><%= yield %></body></html>"
  template "posts/index", "<% @posts.each do |p| %><li><%= h p.title %></li><% end %>"
end

app.get("/").status                          # => 200（router→controller→ORM→ERB）
Bada::Web::Server.new(app, port: 3000).start # 本番同様にソケットで配信
```

Rails 同様に、RESTful な 7 ルート（index/show/new/create/edit/update/destroy）、
`_method` による PATCH/PUT/DELETE オーバーライド、ネストした params（`post[title]`）、
名前付きパスヘルパー（`posts_path` / `post_path(p)` / `new_post_path` / `edit_post_path(p)`）、
`before_action`、flash、レイアウトの `<%= yield %>` をすべてサポートします。

## Bada::OS — Bada 9W 量子オペレーティングシステム・シミュレータ

`Bada::OS` は、**Ruby on Rails や WebOS を超える新規性の高いアプリケーション**として、
**量子コンピュータ用 OS のシミュレータ**を純 Ruby で実装したものです。WebOS では
ありません——Web は制御盤（コントロールパネル）の表示面にすぎず、本体は
カーネル・ハードウェア・リバイザ拡張エンジンです。レポートの 3 つの原典に接地しています：

- **`src/os_sys.txt`**（量子 OS カーネル）→ `initQKernel`/`loopQ`、量子スケジューラ、qubit レジスタ・量子ゲート
- **`src/UFO_OS.om`**（ハードウェア制御）→ 反重力ドライブ `netAccel = g − a`、センサ、ディスプレイ
- **`src/reviser2.java` / `src/lang_structure.om`**（リバイザ）→ メソッドを上書きせず DB に保存／別言語へ変換

### 9 つのサブシステム（Bada 9W）

| サブシステム | 内容 | ファイル |
|:--|:--|:--|
| **QPU** | 純 Ruby の状態ベクトル量子プロセッサ（H/X/Z/CNOT ゲート・測定・Bell もつれ） | `lib/bada/os/qpu.rb` |
| **Hardware** | 操作可能なコントロールパネル：CPU・QMemory・QPU・Akashic Disk・Display・GravityDrive・Network | `lib/bada/os/hardware.rb` |
| **Kernel** | プロセス表・量子スケジューラ（round-robin／優先度）・割り込み・システムコール | `lib/bada/os/kernel.rb` |
| **Reviser** | ライブ・リビジョン（実行中オブジェクトのホットパッチ）＋ Bada→Ruby/Python/JS トランスパイラ＋拡張機能 | `lib/bada/os/reviser.rb` |
| **Apps** | リポジトリ内の全アプリ（OmegaChat・Neural LLM・InfoEngine・Penrose・Bada言語・Bada::Web）を OS プロセスとして合体 | `lib/bada/os/apps.rb` |
| **Shell / System** | コマンドシェルと起動ファサード（Bada 9W） | `lib/bada/os/system.rb` |
| **WebConsole** | Bada::Web で配信するコントロールパネル・デスクトップ | `lib/bada/os/web_console.rb` |
| **w9wm** | ウィンドウマネージャ：各パネルをドラッグ／リサイズ可能なウィンドウにし、**Windows 11 風の操作体系**（中央寄せタスクバー＋スタート、スナップレイアウト、仮想デスクトップ、9wm 由来のルートメニュー）を提供。完全オフラインで APK の WebView 内でも動作 | `lib/bada/os/window_manager.rb` |

> **w9wm**（Bada 9W Window Manager）は 9wm 系の仮想スクリーン WM に Windows 11 の操作技術を載せたもの：中央タスクバー・スタートメニュー（検索付き）・ウィンドウの最小化/最大化/閉じる・画面端ドラッグスナップ（プレビュー表示）・スナップレイアウトのフライアウト・Snap Assist・`Meta`/`Alt`＋矢印キーのスナップ・4 つの仮想デスクトップ・右クリックのルートメニュー。ウィンドウ配置は `localStorage` に保存され再起動後も復元されます。

### CLI

```bash
bin/bada os                       # Bada 9W 対話シェル（help でコマンド一覧）
bin/bada os web [port]            # ハードウェア・コントロールパネルのデスクトップを起動（:9000）
bin/bada os bell                  # 単発コマンド：QPU で Bell ペアを生成・測定
ruby -Ilib examples/os_demo.rb        # プロセス内ツアー（拡張機能のインストールも実演）
ruby -Ilib examples/os_demo.rb serve  # デスクトップを配信
```

### ライブラリとして

```ruby
require "bada"

sys = Bada::OS::System.boot
sys.shell.exec("op qpu set_qubits n=2")
sys.shell.exec("op qpu h target=0")
sys.shell.exec("op qpu cnot control=0 target=1")
sys.shell.exec("bell")            # => もつれた 00/11 のみ

# リポジトリの全アプリが OS プロセスとして動く：
sys.run_app("xi",  "global differential manifold")   # Ξ エントロピー計測
sys.run_app("web", "/")                              # Rails 相当ブログがプロセスとして稼働

# リバイザ：Bada を別言語へ変換（上書きではなく変換）
puts sys.reviser.revise_to(:python, "set g = 2.5\nprint g")

# リバイザ：実行中デバイスをホットパッチ（ライブ・リビジョン）
sys.reviser.revise(sys.hardware.cpu, :telemetry) { { overclocked: true } }

# 拡張機能（プラグイン）をリバイザ経由でインストール
ext = Bada::OS::Extension.new("myplugin") do |system, reviser|
  reviser.def_method("ping") { "pong" }
end
sys.install(ext)

# コントロールパネル・デスクトップを配信
app = Bada::OS::WebConsole.build(sys)
Bada::Web::Server.new(app, port: 9000).start
```

反重力ドライブ（`a > g` で浮上）、Akashic Disk（Ω::DATABASE 上のファイル＝多様体点、
Ξ 不変量つき）、量子スケジューラ、割り込み、ライブ・リビジョン、クロス言語トランスパイル、
全アプリの合体を、1 枚のコントロールパネルから操作できます。

### ダウンロード可能なアプリ（APK / Windows / Linux）

Bada 9W は **GitHub Actions** で **Android（APK）・Windows 10/11・Linux（Ubuntu）**
向けのインストール可能なアプリにパッケージされ、Actions の run からダウンロードできます。

- **ブランチに push するだけ**で（`bada_ruby/**` を変更した push で）ワークフロー
  **"Bada 9W (APK / Windows / Linux)"** が走り、run の **Artifacts** に成果物が出ます：
  - `bada9w-android`（`.apk`）／`bada9w-windows`（自己完結 `.zip`、Ruby 同梱）／
    `bada9w-linux`（`.deb` と `.tar.gz`）
- `bada9w-v*` タグを push（または **Run workflow** で `release_tag` 指定）すると
  **GitHub Release** にも全パッケージを添付します。

| OS | インストール | 起動 |
|:--|:--|:--|
| Android | `.apk` を導入 | オフラインでダッシュボード表示。メニュー → **Connect to server** でライブ操作 |
| Windows 10/11 | `.zip` を解凍（自己完結） | **`Bada 9W.cmd`** をダブルクリック |
| Ubuntu 22.04+ | `sudo apt install ./bada9w_*.deb` | メニューの **Bada 9W**、または `bada9w-desktop` |

詳細は [`packaging/README.md`](packaging/README.md)。ワークフロー定義は
[`.github/workflows/bada9w-app-build.yml`](../.github/workflows/bada9w-app-build.yml)。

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

lib/bada/web.rb              Bada::Web 入口（urlencoded パーサ + demo_app）
lib/bada/web/router.rb       ルータ（resources / 名前付きパス / マッチング）
lib/bada/web/model.rb        ActiveRecord 相当 ORM（Ω::DATABASE 連動）
lib/bada/web/controller.rb   ActionController（params / render / redirect / before_action）
lib/bada/web/view.rb         ERB ビュー + レイアウト（<%= yield %>）
lib/bada/web/helpers.rb      ビューヘルパー（h / link_to / button_to / *_tag）
lib/bada/web/migration.rb    マイグレーション / スキーマ DSL
lib/bada/web/application.rb  Application（route→controller→view のディスパッチ）
lib/bada/web/server.rb       純 stdlib の HTTP/1.1 サーバ（socket）
lib/bada/web/generator.rb    new アプリ + scaffold ジェネレータ
lib/bada/web/demo.rb         動作するデモブログ（Bada::Web.demo_app）

lib/bada/os.rb               Bada::OS 入口（Bada 9W）
lib/bada/os/qpu.rb           状態ベクトル量子プロセッサ（ゲート・測定・Bell）
lib/bada/os/hardware.rb      デバイス群 + 操作可能なコントロールパネル（UFO_OS / os_sys）
lib/bada/os/kernel.rb        プロセス + 量子スケジューラ + 割り込み + syscall（os_sys loopQ）
lib/bada/os/reviser.rb       ライブ・リビジョン + トランスパイラ + 拡張機能（reviser2.java）
lib/bada/os/apps.rb          リポジトリ全エンジンを OS アプリとして合体
lib/bada/os/system.rb        System ファサード（Bada 9W）+ Shell
lib/bada/os/web_console.rb   コントロールパネル・デスクトップ（Bada::Web で配信）
```

---

*© 2025 Masaaki Yamaguchi · 山口 雅旭 · Global Differential Manifold Research*
