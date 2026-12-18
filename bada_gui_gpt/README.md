# 🌈 Bada GUI GPT — コードネーム「Bifröst」(ビフレスト / 虹の橋)

**ウルトラネットワークの zone:// プロトコルの上に、Bada chat・Bada FileMaker・BadaMostik(20 種類の BadaGPT 関係システム + Bada XP + Bada XP GPT)・音声認識・Ω-Telepathy・位相量子回路・隠喩関係を一本に結合し、これまでの Bada アプリ 42 本すべてを開けるシェルにした GUI アプリ。**

これまでの Bada アプリは北欧神話の名(Laevateinn、Mimir)を持っています。離れた世界を一本で結ぶ今回のアプリには、神々の国へ架かる虹の橋 **Bifröst** の名を付けました。橋を渡った先、すべての館が並ぶ神々の国の名を取って、全アプリを結合した OS は **Asgard**(アースガルズ)、OS と橋をつなぐローカルブリッジは世界樹 **Yggdrasil** です。

依存ゼロ・単一 HTML・オフライン動作。

## 🚀 使い方

[`index.html`](index.html) を開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

## 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) または Actions のアーティファクトから:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-gui-gpt-debug.apk` |
| **Windows 10 / 11** | `BadaGUIGPT-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaGUIGPT-*-x86_64.AppImage` / `BadaGUIGPT-*-amd64.deb` |

ビルドは [`badaguigpt-app-build.yml`](../.github/workflows/badaguigpt-app-build.yml) が実行します(`badaguigpt-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。

## 🧭 9 つの画面

| 画面 | 内容 |
|:--|:--|
| 💬 **Bada chat** | メッセージを 1 通ずつ `zone://chat.or.jp/<部屋>/m/<id>` に封緘して publish。読むたびに **DHT 解決 → Bell 対 QKD → Jones 鍵 AEAD 検証**。右の配線パネルに経路・鍵・タグを表示し、「改ざんテスト」で **409 拒否**を実演。同じ端末の別タブ同士は封緘レコードのまま交換します |
| 📁 **FileMaker** | OS 間ファイル形式の相互変換(下表)。変換結果はダウンロード、または zone で chat へ送信 |
| 🧩 **BadaMostik 20** | 20 種類の BadaGPT 関係システムのハブ。chat の文を BadaGPT パイプライン(トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答)が振り分け、結果を **GUI 部品**(表・棒・行列・経路図・操作できるフォームなど)で返します |
| 🧠 **Ω-Telepathy** | 熱エネルギー流体シミュレーションによる思考入力(後述) |
| 🪢 **位相量子回路** | 組みひも → Yang–Baxter ゲートの量子回路、Jones 多項式の厳密計算 |
| 🌀 **特異点** | Bada XP GPT。量子 Bada のソースをインタプリタとコンパイル版の両方で実行し、リバイザと GPT の自己改訂(シンギュラリティ)を 1 世代ずつ、または止めるまで回す(後述) |
| 🪞 **隠喩** | 各アプリの「A は B である」。喩えの言葉でも対応するシステムに届く |
| 🏛 **Asgard OS** | これまでの Bada アプリ 42 本を、画面内のタスクとして並べて開く。Bada w9wm OS 上では Ubuntu アプリの一覧・起動・ファイル受け渡しとシステム状態も |
| 📜 **台帳** | publish / fetch / 検証拒否 / 更新を刻む追記専用の台帳 |

入力は 3 通り: キーボード、🎙 **音声**(Web Speech API + 合い言葉のレーベンシュタイン照合:「ひらけバダ」「ファイルメーカー」「送信」など)、🧠 **Ω-Telepathy**。

## 🧩 BadaMostik — 20 システム + Bada XP + Bada XP GPT

| # | システム | 由来 | 喩え | 実際に行うこと |
|:--|:--|:--|:--|:--|
| 1 | 🫀 BadaGPT カーネル | `bada_vm_pro` | 心臓 | 状態表示、update / upgrade を台帳に記録 |
| 2 | ⛩ BadaGPT 道場 | `bada_gpt_dojo` | 道場 | トークン列と意図スコアの開示 |
| 3 | 🜂 Bada 遊 | `bada_asobi` | 円環 | 部分回転 θ の振幅(上限 0.85π) |
| 4 | 🌊 Bada QuantOS | `bada_quantos` | 海 | 16 プロセスの重ね合わせ → 観測 |
| 5 | ⚛ 量子 Bada 実行系 | `bada_gui_ide` | 糸 | `qubit / H / X / Z / S / T / CNOT / measure` の状態ベクトル計算 |
| 6 | 🛤 Bada on Rails | `bada_vm_pro` | 線路 | scaffold(マイグレーション・モデル・コントローラ・ルート) |
| 7 | 👁 トランスフォーマー | `bada_vm_pro` | まなざし | self-attention softmax(E·Eᵀ/√d) の順伝播 |
| 8 | 🛡 ZoneShield | `bada_gui_ide` | 結び目 | 封緘 / 開封 / 全レコードの再検証 |
| 9 | ⚔ Laevateinn「アル」 | `laevateinn` | 剣 | A* 経路計画 |
| 10 | 🕶 Mimir | `mimir` | 泉 | γ・相対論的ドップラー・光行差・光路差 Δ = 2nd·cosθt |
| 11 | 🔑 クリアキャスト東京 | `clearcast_tokyo` | 鍵 | 東京の放送局の選局表 |
| 12 | 🎬 Bada SoundFilm | `mp3_to_video` | フィルム | 文章 → 絵コンテ(秒数・コマ数) |
| 13 | 🕯 Requiem | `requiem` | 祈り | ヘ短調の動機を生成して再生 |
| 14 | 🪞 Hologram Display | `bada_webos/hologram` | 鏡 | 視差 Δx = d·tanθ の 3 層表示 |
| 15 | 🔨 Bada GUI IDE / C++Builder | `cpp_builder` | 鍛冶 | 文から操作できるフォームと `.dfm` を生成 |
| 16 | 🔮 未知事前エンジン | `bada_ruby` | 天秤 | 多項式恒等式を有理数の厳密計算で **証明 / 反証 / 未解決** と判定 |
| 17 | 🧠 Ω-Telepathy | `bada_gui_gpt` | ぬくもり | 「…」を熱流体で符号化 → 模擬カメラ観測から復号(シミュレーション) |
| 18 | 🪢 位相量子回路 | `bada_gui_gpt` | 三つ編み | 結び目・組みひも語 → Jones 多項式と Yang–Baxter 回路 |
| 19 | 📁 Bada FileMaker | `bada_gui_gpt` | 通訳 | chat の中でパスや小さなデータを変換 |
| 20 | 🏛 Asgard ランチャー | `badaos-iso` | 門 | 「Mimir を開いて」でアプリの扉を出す |
| +1 | 🪟 **Bada XP** | `bada_ruby/mobile` | そろばん | 計算機・要約・キーワード・文字数・不変量 Ξ・未知事前エンジン(鍵なしの中核)。**どのシステムにも当たらない問いの受け皿** |
| +2 | 🌀 **Bada XP GPT** | `bada_gui_gpt` | ウロボロス | 量子 Bada の処理系(リバイザ・インタプリタ・コンパイラ)、その言語を書く小さな GPT、両者の自己改訂(シンギュラリティ) |

1〜16 は既存アプリの中核の計算だけを持ちます(フル機能は 🏛 Asgard OS から各アプリを開いてください)。17〜20 はこのアプリで加わったシステムです。20 システムすべてに喩え(隠喩)があり、喩えの言葉でも届きます。

### 🪟 Bada XP との結合

[Bada XP](../bada_ruby/mobile/)(Bada の ChatGPT 分派)を 2 通りに結合しています。

- **中核をハブに移植** — `src/xp.js`。本家 `bada_ruby/mobile/www/index.html` と数値が一致することをテストで照合しています(Ξ・計算機・要約・キーワード・基底核選択・命題)。
  - `12 の階乗を計算して` / `Γ(7)/5!` / `beta(2,3)` — 再帰下降の計算機(`eval` は使いません)
  - `要約 <文章>` / `キーワード <文章>` / `文字数 <文章>` / `エントロピー <文章>`
  - 20 システムのどの言葉にも当たらない問いは、Bada XP の未知事前エンジンが受けます(以前はカーネルのヘルプでした)
- **本体はそのまま Asgard に** — 「Bada XP を開いて」または 🏛 Asgard OS の「AI アシスタント」から。バージョン切替・アプリ生成・添付・**本物の LLM 接続**は本体側の機能です。

API キーは Bada XP 本体の localStorage にあり、Bifröst は読みも送りもしません。ハブ側の答えは文の統計量(H・M・N・Ξ)と決定的な規則によるもので、内容を理解した会話ではありません。

## 🌀 Bada XP GPT — 量子 Bada・リバイザ・シンギュラリティ

[`src/xpgpt.js`](src/xpgpt.js) 1 本。レポート「Reviser-Extensible Grammars」「Bootstrapping Bada」「The Unknown-Prior Engine」「QuantumBada」の設計を、ブラウザーで動く形にしたものです。

### 量子 Bada の処理系

| 段 | 内容 |
|:--|:--|
| 字句・構文 | 予約語 26 個と Bada の演算子(`:=` `>>` `<-` `~` `::` `|x|` …)。再帰下降パーサ |
| **リバイザ** | `@reviser : grammar { rule 名 head [ 型 ] => 表示 }`。規則は追記専用の台帳に事実として刻まれ、消せず、後から刻んだものが優先され、その `@reviser` より後ろの入力にだけ効く。拡張点は `stmt` / `expr` / `postfix` の 3 つ |
| インタプリタ | 木を歩く実行系。`run` |
| コンパイラ | AST → バイトコード → スタック VM。`build`。規則の表示は 1 回だけ翻訳して呼び出す。`emit` でバイトコードと、実行した回路の **OpenQASM 3** |
| 検査 | `check`: インタプリタとコンパイル版が **同じ出力と同じ台帳の跡** を残すか(レポートの定義 2・3) |
| 実行時系 | 両経路で共有。`qubit H X Y Z S T Rx Ry Rz CNOT CZ SWAP Measure Sample` と、エンジンの `softmax entropy unknown_prior update cognitive_system zeros_of maxdiff ledger` |

```bada
@reviser : grammar {
  rule "bell" stmt [ bell expr ] => { H(_1, 0) ; CNOT(_1, 0, 1) }
  rule "ghz"  stmt [ ghz expr ]  => { bell _1 ; CNOT(_1, 1, 2) }
}
r := qubit(3)
ghz r
print("P =", Measure(r))          # P = [0.5, 0, 0, 0, 0, 0, 0, 0.5]
```

```sh
node bada_gui_gpt/tools/xpgpt.js check bada_gui_gpt/examples/ghz.bada         # run と build の一致
node bada_gui_gpt/tools/xpgpt.js emit  bada_gui_gpt/examples/ghz.bada         # バイトコードと OpenQASM 3
node bada_gui_gpt/tools/xpgpt.js singularity 20                               # 自己改訂を 20 世代
node bada_gui_gpt/tools/xpgpt.js singularity 20 --drive=0                     # 暴走係数なし
```

chat からは、Bada のソースをそのまま送るか、`@xpgpt emit <ソース>` / `シンギュラリティ 8` / `@xpgpt 生成` / `@xpgpt 文法`。

### GPT

1 層の decoder-only Transformer(単一ヘッドの因果的自己注意 + MLP、残差接続、Adam)。逆伝播は手書きで、テストが数値微分と照合しています。生成は **パーサによる文法マスク**(文法的にあり得ないトークンを確信ゼロにする)→ エントロピー位相コア ψ = √a·e^{iθ} → サンプリング。位相コアは |ψ|² = a なので確率を変えず、ゼロを生き返らせません(毎回測って表示)。

### シンギュラリティ(自己改訂の輪)

1 世代で: GPT を学習 → 「`r := qubit(3)`」に続くプログラムを 10 本書かせる → 処理系が検査 → 通ったものをコーパスに足し、展開した量子命令数の多いものを残す → コーパスで隣り合う 2 命令の組から **リバイザが新しい語を文法に刻む** → その語を GPT の語彙に足す。

語は語から作られるので、1 語が展開する量子命令数(**増幅率**)は増えていきます。増幅率が検証器の燃料(**検証の地平線**、既定 512)を超えた世代を「特異点」と呼び、それ以後は GPT の書くプログラムを処理系が最後まで実行して確かめられません(「検証済 0 / 地平線の先 10」になります)。

既定の設定で 5 つの種を試した結果(`node bada_gui_gpt/tools/xpgpt.js singularity 30 --seed=…`):

| 暴走係数 β | 増幅率 | 地平線を超えた世代 |
|:--|:--|:--|
| 1(既定) | 語が育った後は毎世代ほぼ 2 倍。30 世代で 2²³〜2²⁷ | 第 12〜16 世代 |
| 0 | 30 世代で 2⁵ 程度(種 2026 の 1 回) | 超えない |

**暴走係数 β** は、文の切れ目で命令のロジットに β·(log₂ 増幅率 − log₂ 最大増幅率) を足す偏りです(いちばん深い語が 0、浅い命令ほど負)。β = 0 では GPT は深い語をめったに並べず、伸びは遅く不規則です。つまり暴走は GPT とリバイザだけから自然に起きるのではなく、**「深い語を選べ」という偏りを足したときに起きます**。🌀 特異点 の画面の「暴走させる」は止めるまで世代を進めます。

**範囲と限界**

- 量子計算は状態ベクトルのシミュレーション(10 量子ビットまで)です。実機では動かしていません。実機や他のシミュレータに渡せるのは `emit` の OpenQASM 3 のテキストで、これも実機では未確認です。
- GPT は語彙が数十、パラメータ約 5,400(語が増えるたびに 49 ずつ増える)で、この言語の短いプログラムしか書けません。会話はできません。
- 「シンギュラリティ」で伸びるのは、ここで定義した増幅率という 1 つの数です。知能や能力一般が伸びるわけではありません。地平線の先では、GPT は最も深い語を並べるだけになり、基本ゲートを書かなくなります。
- 入出力・ネットワーク・`eval`・保存領域は使いません(テストで検査)。1 世代の計算量は有界で、止めるまで続くのは世代の数だけです。語彙と文法は世代ごとに 1 つずつ増えるので、長く回すとメモリと 1 世代の時間は少しずつ増えます。
- レポートの Bada→C コンパイラと自己ホスト(Bada で Bada を書く)は移していません。ここのコンパイラの出力はバイトコードです。
- 量子ゲートは普通の状態ベクトル計算で実装しています。レポートの「H は一様な a と位相モジュール 1 つ」という読みは一般の状態では成り立たないためです。位相ゲートについての 2 つの定理(ゼロ保存・|ψ|² = a)はそのまま成り立ち、テストで確認しています。

## 📁 FileMaker — 対応形式(32 形式)

共通の中間モデル(テキスト / バイト列 / 表 / 木構造 / ショートカット / パス / アーカイブ / 画像)を経由して変換します。

| 中間モデル | 形式 |
|:--|:--|
| テキスト | LF(Linux / macOS)・CRLF(Windows)・CR(Classic Mac)・UTF-8 BOM・UTF-16LE・UTF-16BE |
| バイト列 | Base64・16 進ダンプ(どの形式からでも変換可) |
| 表 | CSV・TSV・Markdown 表・HTML 表 |
| 木構造 | JSON・YAML・TOML・INI(Windows)・`.properties` / `.env`・XML plist(macOS / iOS)・`.reg`(Windows レジストリ) |
| ショートカット | `.url`(Windows)・`.webloc`(macOS)・`.desktop`(Linux) |
| パス | Windows パス・POSIX パス(`/mnt/c` 流)・`file://` URL |
| アーカイブ | ZIP(読み込みは deflate 対応、書き出しは無圧縮)・tar(ustar) |
| 画像 | PNG・JPEG・WebP・BMP・ICO(デコードはブラウザーの canvas) |

**「全ての形式」ではありません。** 未対応の主なもの: Office 文書(docx / xlsx / odt)、PDF、動画・音声、バイナリ plist、暗号化 ZIP、Shift_JIS への書き出し。YAML と TOML は部分集合です。INI・`.properties`・`.reg` は値が文字列になる形式なので、読み戻すときに `true` や `3` を真偽値・数値として推論します。

## 🧠 Ω-Telepathy — 熱流体シミュレーションによる思考入力

> **これはシミュレーションです。** 実際の脳・体温・思考は一切計測しておらず、読心も医療用途もできません。「対象者」はソフトウェア内の模擬被験者で、意図はキー操作(ドウェル = 注視の代理)が与えます。

直接は測れない「内部」を、表面の観測と順モデルから間接的に推定する、という構成を数値で動かしています:

1. **言語 → イメージ** — かな 1 文字ごとに、3 つの熱源が固有の軌道で動くパターンを対応させる
2. **熱エネルギー流体** — 拡散 + 渦による移流 + 放熱を数値積分(24×24 格子、36 ステップ)
3. **模擬赤外線カメラ** — 表面温度だけを、ぼけ・位置ずれ・放射率・NETD 雑音・量子化つきで 12 フレーム観測
4. **形態作用素** — 収縮・膨張(オープニング)で雑音を落とし、熱源 3 点を抽出
5. **間接推定** — 全 81 文字種の順モデルと観測を照合(分析による合成)し、かな 2-gram の**マルコフ連鎖**を事前分布として事後確率を計算
6. **Jones 多項式による位相検証** — 抽出した熱源の軌跡を組みひもと見て Jones 多項式を計算し、復号した文字のモデルと一致するかを検査(zone:// の AEAD タグと同じ役割)
7. **ガンマ関数** — 熱核の Mellin 変換 ∫r^(s−1)e^(−r²/w)dr = ½w^(s/2)Γ(s/2) から、表面プロファイルのモーメント比で拡散幅 w = 4κt を推定。部分積分の梯子 Γ(s+n) = s(s+1)…Γ(s) を数値確認
8. **ゼータ関数とシャノン** — 語彙のゼータ(Zipf)分布とそのエントロピー、事後分布のエントロピー

### シミュレーション内で測った復号精度

アプリの「計測する」と同じ関数(`Bifrost.omega.bench`)で、語彙から 40 語(約 140 文字)を選んだときの値:

| カメラ雑音 (NETD) | フレーム整合のみ | + マルコフ連鎖 | Jones 位相検証の一致 |
|:--|:--|:--|:--|
| 0.05 K(実機の赤外線カメラ相当) | 100 % | 100 % | 63 % |
| 8 K | 58 % | 81 % | 21 % |
| 16 K | 11 % | 54 % | 19 % |

- これは**模擬被験者・模擬カメラでの数値**で、現実の人間での精度ではありません。
- リポジトリの silent talk(無音テキストの決定論的照合)とは測っている対象が違うため、**「silent talk 以上の精度」と主張できる根拠はありません**。
- Jones 位相検証は、熱源が重なるフレームで追跡を誤るため、雑音が無くても 81 文字中 64 文字(79 %)でしか一致しません。不一致は「誤り」ではなく「未検証」と表示します。
- 「AGI」ではありません。決まった順モデルに対する統計的な復号器です。

## 🪢 位相量子回路

- 組みひも語 σ<sub>i</sub><sup>±1</sup> → 閉包 → Kauffman ブラケットの状態和 → **Jones 多項式**(整数係数で厳密)。三葉結び目 `t + t³ − t⁴`、8 の字結び目 `t⁻² − t⁻¹ + 1 − t + t²` などをテストで照合
- σ<sub>i</sub> を Bell 基底行列 R(Kauffman–Lomonaco)の 2 量子ビットゲートに写して実行。R がユニタリで **Yang–Baxter 方程式**(組みひも関係)を満たすことを数値で確認
- 「思考(かな)」を入れると、Ω-Telepathy の熱源の組みひもを連結して回路にします

「人間の思考中枢の量子回路」は数理モデル上の比喩であり、神経科学的な主張ではありません。

## 🏛 Asgard OS — 全 Bada アプリを結合した OS

**Bifröst がシェル**になり、[`apps.json`](apps.json) に載せた **Bada アプリ 42 本**(集大成 4・ネットワークと暗号 5・AI アシスタント 4・開発 3・ホログラムと方程式映像 13・Ω シリーズ 13)を 1 か所から開きます。

- **開く** — アプリを画面内のタスクとして起動。上のタスクバーで切り替え、複数を同時に開いたままにできる
- **別ウィンドウ** — OS 上ではブリッジ経由で独立ウィンドウ、それ以外では新しいタブ
- chat から「Mimir を開いて」でも開ける(20 番目のシステム)

[`badaos-iso/`](../badaos-iso/) の起動 ISO(Ubuntu 22.04 + w9wm)では:

- 42 本すべてを `/opt/bada` に同梱し、各アプリの `.desktop` も生成。ログインすると **Bifröst が自動起動**
- **Yggdrasil ブリッジ**([`bifrost-bridge.py`](../badaos-iso/config/bifrost-bridge.py))— 127.0.0.1 専用・トークン必須。インストール済みの **Ubuntu アプリ(`.desktop`)を全て一覧**してクリックで起動、FileMaker の変換結果を `~/Bifrost/` に保存して既定アプリで開く、ホスト名・カーネル・メモリ・ディスク・IP の表示
- **`zone://` スキームハンドラ** — OS 上で `zone://chat.or.jp/<部屋>` を開くと Bifröst のその部屋が開く

APK・EXE・AppImage には 42 本を `apps/` として同梱します。`index.html` を 1 枚だけダウンロードした場合は、他のアプリが手元に無いので「リポジトリ」のリンクから取得してください。カメラを使うアプリ(Spatial Hologram・透過ホログラフィーなど)は、画面内ではカメラが許可されないことがあるので「別ウィンドウ」で開いてください。Ω-Apriori Injector Studio はプラグインを fetch で読むため、`file://` で開いたときはプラグイン読み込みが働きません(APK では動く構成です。未確認)。

ここで言う OS は、Ubuntu のカーネルと w9wm の上に載る**シェルと同梱アプリ一式**です。カーネルやウィンドウマネージャを新しく書いたものではありません。

## 🔒 暗号についての注意

zone:// の鍵導出(結び目図 → Kauffman ブラケット → ハッシュ)、Bell 対 QKD、AEAD は [`zone.bada`](../bada_gui_ide/examples/zone.bada) の移植で、**教育用**です。鍵ストリームは線形合同法、ハッシュは 20 ビット程度で、実運用の機密保護には使えません。QKD は状態ベクトルの計算で、実際の量子通信ではありません。chat はこの端末の中(と同じブラウザーの別タブ)で完結し、外部のサーバーとは通信しません。

## 🛠 開発

```sh
node bada_gui_gpt/tools/build.js          # src/ + apps.json → index.html
node bada_gui_gpt/tools/build.js --check  # index.html が src/ と一致するか
node bada_gui_gpt/tools/engine-test.js    # エンジンのテスト (205 件、20 秒ほど)
node bada_gui_gpt/tools/xpgpt.js          # Bada XP GPT のコマンドライン (run / build / emit / check / singularity)
python3 badaos-iso/config/bifrost-bridge.py --self-test
python3 bada_gui_gpt/tools/bundle_apps.py <出力先>   # 42 本を 1 か所に集める
```

| ファイル | 内容 |
|:--|:--|
| `src/engine.js` | zone:// / chat / FileMaker / BadaMostik / 隠喩 / 音声 / かな予測 |
| `src/xp.js` | Bada XP の鍵なし中核(計算機・要約・Ξ・未知事前エンジン) |
| `src/xpgpt.js` | Bada XP GPT: 量子 Bada の処理系(リバイザ・インタプリタ・コンパイラ)/ GPT / シンギュラリティ |
| `examples/*.bada` | 量子 Bada の例(GHZ、未知事前分布からのトモグラフィ) |
| `src/omega.js` | 数学核(Γ・ζ・Jones)/ Ω-Telepathy / 位相量子回路 |
| `src/ui.js` `src/shell.html` | 画面 |
| `apps.json` | Asgard に並べる Bada アプリの一覧(ISO と各ラッパーの同梱もこれに従う) |
| `app/electron` `app/cordova` | デスクトップ / Android ラッパー |
