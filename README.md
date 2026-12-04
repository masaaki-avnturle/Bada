<!--
  masaaki-avnturle / Bada — README.md
  Live: https://masaaki-avnturle.github.io/Bada/
  Cross-link: https://masaaki-avnturle.github.io/tuplenetwork/
-->

<div align="center">
<img src="https://masaaki-avnturle.github.io/tuplenetwork/assets/header.svg"
     alt="Masaaki Yamaguchi — Bada Language" width="900"/>
</div>

---

<div align="center">

### 🔤 Bada Language · BadaOS · omega_llm

[![Live Site](https://img.shields.io/badge/GitHub%20Pages-Bada%20Live%20Site-c8a44a?style=for-the-badge&logo=github&labelColor=04060a)](https://masaaki-avnturle.github.io/Bada/)
[![tuplenetwork](https://img.shields.io/badge/Portfolio-tuplenetwork-4a80d0?style=for-the-badge&labelColor=04060a)](https://masaaki-avnturle.github.io/tuplenetwork/)
[![Theory](https://img.shields.io/badge/Framework-Yamaguchi%20Theory-40b8c0?style=for-the-badge&labelColor=04060a)](https://masaaki-avnturle.github.io/tuplenetwork/#about)
[![Equations](https://img.shields.io/badge/Equations-54%2B%20Core-9060d0?style=for-the-badge&labelColor=04060a)](https://masaaki-avnturle.github.io/tuplenetwork/#equations)

</div>

---

<img src="https://masaaki-avnturle.github.io/tuplenetwork/assets/stats.svg"
     alt="Stats" width="900"/>

---

## 🪟 ダウンロード — Bada w9(タブレットの画面が w9wm、mlterm 風端末の bash から BadaMostik)

**タブレットの画面全体が w9wm 方式のデスクトップになるアプリ。** 窓に題名の帯もタスクバーも無く、背景の長押し(右クリック / 右下の ≡)で New / Reshape / Move / Delete / Hide と仮想画面 一〜四。New で **mlterm 風の端末**が開き、中で **bash 互換シェル**が動く。そこから `bada-mostik`(Bada 橋)、`bada-gpt`(BadaGPT)、`bada`(Bada 言語)、`vim`、`studio`(Bada 橋工房を窓で)を起動する。Android の APK の中では X11 のプログラムを動かせないため、w9wm・mlterm・GNU bash・Vim そのものではなく、同じ使い勝手をアプリ内に実装したもの(シェルに `if`/`for` は無い等、違いは README に明記)。エンジンは Bada 橋・BadaGPT 道場・Bada 言語コアのコードをそのまま使う。本物の w9wm + mlterm + bash が要るときは Bada VM Pro OS の ISO を。

**AI の会議に予見と検査(1.10.0):** `aikaigi` に、使い始めてから起きそうなことを推し量る「予見」の役と、書いたアプリを実際に読み込んで誤りを拾い、エンジニアに直させる手順(2 回まで)が入りました。予見は推測であって予知ではなく、「作れないアプリが無い」ことは保証できません。確かめるのは読み込んだときの誤りだけで、試験は API を模した返事で行っています。

**AI の会議(1.9.0):** 自分の Anthropic API キーを入れて `bada-claude aikaigi 要望`(または投稿の窓)を実行すると、外部の AI が **プランナー(要望を聞き取る)→ 企画(案と仕組みを出す)→ エンジニア(形にする技法を決める)** の三役を順に演じて会議をし、最後にエンジニアが全員の案からアプリを書きます。発言は会議録に残ります。三役は人ではなく AI の役で、送信と利用料は 4 回ぶん、できたアプリの動作は確かめていません。試験は API を模した返事で行い、本物の API へは送っていません。

**参考文献から、もっと広く(1.8.0):** 端末の中だけの作り方では、PDF の表を読んで見出しを記録の項目にし、参考文献の全文を言葉で探せる「資料」の部品が入ります。それでも足りないときは、**自分で選んだときだけ**、自分の Anthropic API キーで要望と参考文献を Claude に送り、返ってきた一枚の HTML をアプリにできます(`bada-claude ai 要望`、または投稿の窓の印)。送り先は `api.anthropic.com` だけ、利用料はキーの持ち主にかかり、できたアプリが要望どおりに動くかは確かめていません。試験は API を模した返事で行い、本物の API へは送っていません。くわしくは [bada_w9/README.md](bada_w9/README.md)。

**PDF・論文・ソースコード → 参考文献の棚 → 会議 → 製品(1.7.0):** `toukou`(投稿の窓)で PDF・レポート・ソースコードを選ぶと参考文献の棚(`bunken`)に保存され、`bada-gpt kaigi 要望` がそれを読んで会議し(読み上げ → 要望との突き合わせ → 検査 → 決定。会議録が残る)、資料の式・表・用語の定義・問いと答え・手順・交信の仕組みを手がかりにして要望のアプリを作る。**資料は参考文献になり(企画書と論文に載る)、要望の欄には入らない。** 出席者は決まった手順で、人でも AI でもない。PDF は文字が埋め込まれたものだけ読める(スキャン・Word は読めない)。

**企画 → 製品:** `bada-gpt make 企画文` / `bada-claude make 企画文` で、**要望に書かれたものを画面と部品(記録・集計・グラフ・カレンダー・計算・電卓・タイマー・カウンター・チェックリスト・メモ・クイズ・カード・抽選・橋)に直して**アプリ本体を組み立て、**APK / Windows EXE / Ubuntu(AppImage・deb)のビルド一式**・**論文**(Markdown / LaTeX / 印刷用 HTML)を作る。パッケージの実体は一式を GitHub に置くと Actions が作る(見本の一式から実際にビルドできることを CI で毎回確認)。**テキストを介さずにコンピューター同士が交信する Mostik 型のアプリも、仕組み(機械・量子ビット・橋の層・較正・訓練)を説明すれば作られる**(橋の訓練、橋と文字の比較、波束のファイルで別の端末へ。**文章は「思念波」= 隠れ状態を載せた連続の波形で渡し、文字も 0/1 の符号も回線に流さない**。思念波は WAV のファイルのほか、**スピーカーとマイクで空中でも渡せる**(模擬の通り道と偽のマイクで確認。実機の空気を通した試験は未実施))。画面と部品は `plan.md` の行を直せば変えられ、作れない要望(通信・ログイン・カメラ・通知など)は黙って落とさずに知らせる。論文は実測値だけを載せた草稿で、参考文献は捏造しない。BadaClaude は Anthropic の Claude そのものではなく、アプリ内の決まった手順のプログラム。

→ [`bada_w9/`](bada_w9/README.md) ・ [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `badaw9-v*`(APK / HTML / EXE / AppImage / deb)

## 🛠 ダウンロード — Bada 橋工房(zone:// アプリと OS を作る開発環境)

**ウルトラネットワークの zone:// と、Mostik 型の橋(Bada 橋)を結合した、アプリケーションソフト開発のアプリケーションソフト。** 結合は二段になっている ── まず Bada が元から持つ拡張機構 `@reviser : extension` で**橋の命令 19 個を Bada 言語に足し**(言語本体 `bada.js` は無改造)、次に純 Bada のライブラリ `mostik-zone.bada` が**較正波束と思考波束を zone:// のレコードとして P2P リングで運ぶ**。波束はゾーンの Jones 鍵で封緘され、**改ざんされた波束は 409 で止まり橋に届かない**。作るアプリは一本の生きた Bada セッションで、ページ(`.zone`)はリングに暗号化して公開され、表示のたびに取得・復号される。**拡張は Bada で書く**(`.ext.bada`):関数を定義し、`@reviser : grammar` で文を足し、画面指示を出す。標準拡張 `window.ext.bada` が**ウィンドウ**を、`desktop.ext.bada` が**デスクトップ(アプリ登録・起動・Bada 端末)**を足し、ウィンドウマネージャは **w9wm 方式**(題名の帯もタスクバーも無く、背景の右クリックで New / Reshape / Move / Delete / Hide、隠した窓の一覧、仮想画面 一〜四)。雛形「Zone OS」は、これらだけで組んだ小さな OS である。エディタ・プレビュー・検査(リンク切れ、全プログラムの実行、改ざん検出、機械の凍結、橋の忠実度)・橋の観察・**単体アプリ(.html)と Windows / Ubuntu 用ビルド一式の書き出し**を備える。作れるのはこのランタイム上のデスクトップであり、実機を起動する OS や Microsoft Windows そのものではない。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**bada_zone_studio/index.html をダウンロード**](bada_zone_studio/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

ビルドは [`zonestudio-app-build.yml`](.github/workflows/zonestudio-app-build.yml) が実行します(`zonestudio-v*` タグで [Releases](https://github.com/masaaki-avnturle/Bada/releases) へ添付 / `workflow_dispatch` で Actions アーティファクト)。

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-zone-studio-debug.apk` |
| **Windows 10 / 11** | `BadaZoneStudio-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaZoneStudio-*-x86_64.AppImage` / `BadaZoneStudio-*-amd64.deb` |

結合のしかた・拡張の書き方・w9wm の操作・限界は [`bada_zone_studio/`](bada_zone_studio/) を参照。

---

## 🌉 ダウンロード — Bada 橋(文字を介さない機械間交信)

**ロシア出身の数学者・技術者らのスタートアップ Mostik(露語で「小さな橋」)が公表した「モデル同士を文字を介さずに交信させる」という考え方を、量子プログラミング言語 Bada の上で一から実装したアプリケーション。** Mostik の方式は、二つのモデルの重みを凍結したまま、一方の内部状態を他方が解釈できる空間へ写す小さな「橋」だけを訓練するというもの(構造・評価の詳細は非公開。本アプリは同社の製品でも再現でもない**独立実装**)。Bada 橋ではこれを量子レジスタで定式化する ── **機械**は固有の凍結ユニタリ U を持ち、意味 |x⟩ は機械の中で隠れ状態 U|x⟩ として存在する。**文字の回線**は「観測して単語にし、相手が埋め込み直す」もので、観測が重ね合わせを壊すため平均忠実度は **2/(d+1)**(3 量子ビットで 0.222)を超えられない。**橋**は Rz·Ry·Rz と CNOT の層からなるパラメータ付き量子回路 W(θ) で、同じ刺激に対する両機の隠れ状態の対だけを見て訓練され、U<sub>A</sub>・U<sub>B</sub> には一切触れない(検査和で毎回確認)。訓練後の橋は**較正に使っていない思考を忠実度 0.999 で運び**、A だけが秘密を知り B だけが読み出しの頭を持つ「考えかけの引き継ぎ」課題で**正答率 1.000(文字は当て推量の 0.125)**。さらに**単語(基底状態)だけで較正した橋は、単語は運べても思考は運べない**ことも示す。画面のボタンはすべて Bada プログラムを実行しているだけで、「二機交信」では二つのタブ/二台のコンピュータが**数値だけの波束**(バイナリ)で実際に交信する。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**bada_hashi/index.html をダウンロード**](bada_hashi/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

ビルドは [`hashi-app-build.yml`](.github/workflows/hashi-app-build.yml) が実行します(`hashi-v*` タグで [Releases](https://github.com/masaaki-avnturle/Bada/releases) へ添付 / `workflow_dispatch` で Actions アーティファクト)。

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-hashi-debug.apk` |
| **Windows 10 / 11** | `BadaHashi-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaHashi-*-x86_64.AppImage` / `BadaHashi-*-amd64.deb` |

定式化・方言の文法・測定結果・限界は [`bada_hashi/`](bada_hashi/) を参照。

---

## 🜂 ダウンロード — Bada 遊(量子「遊び」処理系 / 違反思考変異アルゴリズム)

**今までの集大成の上に、生成AIが量子プログラミング言語 Bada で「遊び」の概念そのものを築いたアプリケーション。** 日本語の「遊び」には**遊戯**(円環の内側でだけ規則が停止する営み)と**機械の遊び**(ハンドルの遊び — 遊びが零の機械は焼き付く)の二つの意味があるが、本処理系はその二つを**規則の固有状態から外れて持てる振幅** |Φ(θ)⟩ = cos(θ/2)|順⟩ − i sin(θ/2)|違⟩ として一本化する。そして**「違反行為そのものの“考え”」**を、規則のスタビライザ S と反交換する違反生成子 V の**部分回転** Û(θ) = exp(−iθV/2) として定式化した ── **θ = 0 は遵守、θ = π は行為、そのあいだの半端な角こそが「考え」であり「遊び」である**。処理系は θ ≤ θ<sub>max</sub> = 0.85π を強制し、**考えが行為へ到達しないこと**を実行時に保証する。円環(magic circle)は比喩ではなく**ユニタリ共役**で、帰還 C<sup>†</sup>C|ψ⟩ = |ψ⟩ により状態は一切漏れず、外へ出るのは観測が許されたときの古典的記録(台帳)だけ。`sacred` と宣言した**不可侵規則**は違反生成子の候補から外され、[V,S₀] = 0 を課されるため、**遊びの中で何を考えても、観測の後でも、その値は動かない**(テストで毎回検査)。この円環の中で、**個体の変異アルゴリズムを作り換えた** ── 無作為なビット反転をやめ、**いちばん強く縛っている規則を、ほかの規範と不可侵をすべて守ったまま、それひとつだけ破る最小違反生成子**による協調反転とし、重ね合わせのまま期待適応度を測り、違反の振幅 sin²(θ/2) をそのまま受理確率とする(**違反思考変異 TTM**)。遊び予算 Δ は集団で保存され多様性から恒常的に調節され、破られ続けた規範は弛緩してやがて**制度化**される。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**bada_asobi/index.html をダウンロード**](bada_asobi/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-asobi-debug.apk` |
| **Windows 10 / 11** | `BadaAsobi-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaAsobi-*-x86_64.AppImage` / `BadaAsobi-*-amd64.deb` |

ビルドは [`asobi-app-build.yml`](.github/workflows/asobi-app-build.yml) が実行します(`asobi-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。遊びの定式化・方言の文法・測定結果は [`bada_asobi/`](bada_asobi/) を参照。

---

## 🜁 ダウンロード — Bada VM Pro(今までの集大成)

**量子プログラミング言語 Bada のオペレーティングシステム。** シェルは**ウェブブラウザーのデザイン**(タブ + `bada://` アドレスバー)、ベース(カーネル)は **BadaGPT** で、**OS の update / upgrade も BadaGPT が実行**します。**Bada on Rails**(scaffold → CRUD)、**合い言葉コマンド**(silent talk 無音テキスト = 決定論的一致、音声 = Web Speech API + レーベンシュタイン照合)、**トランスフォーマー・スタジオ**(本物の self-attention 順伝播 + 学習)、**GUI / CUI プログラミング**をひとつに統合。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**bada_vm_pro/index.html をダウンロード**](bada_vm_pro/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-vm-pro-debug.apk` |
| **Windows 10 / 11** | `BadaVMPro-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaVMPro-*-x86_64.AppImage` / `BadaVMPro-*-amd64.deb` |

ビルドは [`badavmpro-app-build.yml`](.github/workflows/badavmpro-app-build.yml) が実行します(`badavmpro-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。使い方・合い言葉・量子 Bada 文法は [`bada_vm_pro/`](bada_vm_pro/) を参照。

---

## 💿 ダウンロード — Bada VM Pro OS(起動可能 ISO / USB ブート)

**USB ブートして実ディスクにインストールできる、Ubuntu 22.04 ベースの本物の Linux ディストロ。** ウィンドウマネージャは **w9wm**、Bada アプリをプリインストール、**Calamares** で実ディスクへインストール、**NAT/DHCP で apt** が使え、**あなたのリポジトリの apt リポジトリ**(`deb [trusted=yes] …/ ./`)から `apt install`。BIOS+UEFI ハイブリッド ISO なので **Rufus でそのまま USB に書けます**。

[Releases](https://github.com/masaaki-avnturle/Bada/releases) の `badaos-v*` から `BadaVMPro-OS-*-amd64.iso` を取得 → Rufus で USB 書き込み → 起動 → w9wm で Bada VM Pro が自動起動。手順・apt 使用法は [`badaos-iso/`](badaos-iso/) を参照。

---

## ⚛ ダウンロード — Bada QuantOS(擬似量子オペレーティングシステム)

**今までの集大成である擬似量子コンピュータ(量子 Bada 実行系)をオペレーティングシステム化。カーネルは生成 AI。** タブレット・スマートフォンの機能(**電話回線 tel:/sms:/mailto: / カメラ / ギャラリー / 時計・アラーム / 電卓 / メモ / ファイル / 連絡先**)を、**トポロジーの写像機構**(各機能に結び目=カール列を割り当て、Kauffman ブラケット不変量 ⟨K⟩=(−A³)^w で分類し、4 量子ビットレジスタの基底状態へ**単射写像** φ)で移植。機能間の遷移はハイパーキューブ辺に沿う X ゲート列の**連続変形**で、「写像室」で全写像表と検算を観測可能。生成AIカーネルは応答のたびに 6 段パイプライン(**トークン化→意図解析→トポロジー写像→計画→生成→検証**)を開示し、「090-… に電話」「写真を撮って」「1+2*3」等の自然言語で全機能を操作。Android では tel:/sms: インテントで**実際の電話回線から発信**。通信と保管は**量子暗号方式**を採用 — **BB84 量子鍵配送**(乱択基底 +/× → ふるい → QBER 照合、intercept-resend 盗聴は複製不可能定理により QBER > 10% で検出・鍵破棄)+ **ワンタイムパッド暗号** + **量子金庫**(暗号化保管)+ SMS 本文の量子暗号化。**インストール済みアプリの起動と Play ストア**(URL スキーム / `market:` インテント、分割画面への隣接起動)、**Samsung フリーフォーム / マルチウィンドウ**(DeX 風フローティング窓・スナップ・分割整列・タスクバー、**窓の重なりを組み紐 σ₁σ₂… として Kauffman 不変量で表示**、APK は `resizeableActivity` + DeX メタデータ)にも対応。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**bada_quantos/index.html をダウンロード**](bada_quantos/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-quantos-debug.apk` |
| **Windows 10 / 11** | `BadaQuantOS-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaQuantOS-*-x86_64.AppImage` / `BadaQuantOS-*-amd64.deb` |

ビルドは [`quantos-app-build.yml`](.github/workflows/quantos-app-build.yml) が実行します(`quantos-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。写像機構・カーネルの詳細は [`bada_quantos/`](bada_quantos/) を参照。

---

## 🎬 ダウンロード — Bada SoundFilm(MP3 → 動画 変換スタジオ)

**MP3 を動画に変換するソフト。** MP3(ほか WAV / OGG / M4A / FLAC)を読み込むと、**ID3v2/ID3v1 タグ**(曲名 / アーティスト / アルバム / ジャケット画像 APIC)を自前実装のパーサで解析し、音に反応する**ビジュアライザ**(スペクトラムバー / サークル / 波形 / シンプル — FFT を対数スケールで 64 バーに集計)を Canvas に描画、Web Audio API の音声トラックと合成して **MediaRecorder** で動画ファイルへ録画します。出力は対応環境で **MP4 (H.264 + AAC)**、それ以外は **WebM (VP9/VP8 + Opus)**。解像度プリセット(フル HD / HD / 正方形 / 縦型ショート 1080×1920)、24/30/60 fps、背景色・背景画像、複数ファイルの連続変換、プレビュー再生に対応。音楽ファイルは端末の外に出ません。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**mp3_to_video/index.html をダウンロード**](mp3_to_video/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-soundfilm-debug.apk` |
| **Windows 10 / 11** | `BadaSoundFilm-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaSoundFilm-*-x86_64.AppImage` / `BadaSoundFilm-*-amd64.deb` |

ビルドは [`soundfilm-app-build.yml`](.github/workflows/soundfilm-app-build.yml) が実行します(`soundfilm-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。使い方・仕組みは [`mp3_to_video/`](mp3_to_video/) を参照。

---

## 🕯 ダウンロード — Requiem(提出された録音から生成したレクイエム / MP4)

**提出された 4 本の録音を素材に、レクイエム (死者のためのミサ曲) を 1 曲生成した MP4 動画。** ヘ短調、約 9 分 12 秒。典礼文の 5 楽章 — **Introitus**(ドローンと風と鐘)/ **Kyrie**(録音を引き延ばした 4 声のカノン)/ **Dies irae**(歪みとゲートの刻み、三全音の鐘)/ **Lacrimosa**(嘆きのテトラコルド F–E♭–D♭–C の下降、逆再生リバーブ)/ **Lux aeterna**(グラニュラー・フリーズの「合唱」、ピカルディの三度で光へ)。生成は Python スクリプト(numpy / scipy / ffmpeg)で、Krumhansl 調性推定 → 移調 → フェーズボコーダ / 畳み込みリバーブ / グラニュラー合成 → `showcqt` の映像と楽章タイトルを重ねて H.264 + AAC に符号化。同じ入力からは同じ曲が出来る。

### 👉 [**requiem/requiem.mp4 をダウンロード**](requiem/requiem.mp4)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存。楽章ごとの解説・生成スクリプトの使い方は [`requiem/`](requiem/) を参照。

---

## ⛩ ダウンロード — BadaGPT道場(ChatGPTの技を伝授する技術伝授アプリ)

**ChatGPT が「応答し、アプリケーションを作る」ときに試行している技を、量子プログラミング言語 Bada の上でユーザーに伝授するアプリケーション。** BadaGPT は応答のたびに自分のパイプライン(**トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答**)を開示し、道場カリキュラムで七つの技(トークン化 / 自己注意 self-attention / 次トークン予測 / 意図解析 / 計画と生成=アプリ錬成 / 検証と自己修正 / 量子 Bada)をひとつずつ稽古 → 印可 → **免許皆伝**。日本語の依頼文からアプリを錬成する **🛠 アプリ錬成**(Bada on Rails scaffold / GUI / 量子デモ)、本物の self-attention 順伝播、量子 Bada 実行系(qubit / H / X / Z / CNOT / measure)を搭載。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**bada_gpt_dojo/index.html をダウンロード**](bada_gpt_dojo/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-gpt-dojo-debug.apk` |
| **Windows 10 / 11** | `BadaGPTDojo-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaGPTDojo-*-x86_64.AppImage` / `BadaGPTDojo-*-amd64.deb` |

ビルドは [`badagptdojo-app-build.yml`](.github/workflows/badagptdojo-app-build.yml) が実行します(`badagptdojo-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。カリキュラム・使い方は [`bada_gpt_dojo/`](bada_gpt_dojo/) を参照。

---

## ⚔ ダウンロード — Laevateinn(自動走行アシスタントAI「アル」)

自動走行の自動車**レーヴァテイン**とアシスタントAI**アル**。**アルのトランスフォーマーが車両を操縦**します — 知覚 attention を操舵角と加減速の2値に写す制御ヘッドが、その2値だけで車体(自転車近似モデル)を動かし、周囲(16レイセンサへの attention)を検知して自動で回避・減速・停止・再発進。測位は 2 モード — **🌐 Web地図モード**は衛星を使わず、ウェブサイトから受信する地図タイル(AEAD 検証つき)+推測航法+ランドマーク補正で走り、**🛰 人工衛星モード**は 4 機の擬似距離から最小二乗で測位します。A* 経路計画・依存ゼロ・単一 HTML。

**🔗 実車接続対応**: ELM327 互換の **BLE OBD-II アダプタに本物の Bluetooth で接続**し、実車の速度・回転数・水温・電圧をリアルタイム受信(ブラウザ = Web Bluetooth / APK = BLE プラグイン。ELM327 初期化列 + PID ポーリング + 分割パケット再結合を実装、読取専用)。**アルの音声案内**は、スマホとカーナビの既存 Bluetooth オーディオ接続を通じて**車のスピーカーから流れます**。アダプタなしでも「デモ接続」で全経路を確認可能。

### 👉 [**laevateinn/index.html をダウンロード**](laevateinn/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動。APK (`laevateinn-al-debug.apk`) / Windows EXE / Ubuntu 版は [Releases](https://github.com/masaaki-avnturle/Bada/releases) から([`laevateinn-app-build.yml`](.github/workflows/laevateinn-app-build.yml) が `laevateinn-v*` タグでビルド)。詳細は [`laevateinn/`](laevateinn/) を参照。

---

## 🕶 ダウンロード — Mimir(ARグラス・コンシェルジュ / 相対論的光路差反射システム)

**今までの集大成のシステム。** タブレット / スマートフォンの**画像や文章を AR グラスへ投影**し、**コンシェルジュ「ミーミル」**として応対するアプリ。投影光学系は**特殊相対性理論の光路差・反射システム** — ローレンツ因子 γ、相対論的ドップラー D=1/(γ(1−βcosθ))、光行差、コンバイナ薄膜反射の光路差 **Δ=2nd·cosθt**、干渉フリンジ強度 I=(1+cosφ)/2 による**干渉輝度補正**、IPD と虚像距離からの**両眼収束シフト(SBS ステレオ投影)** — が毎フレーム駆動します。時刻・日付・計算・メモ・投影の声かけ操作(レーベンシュタイン意図照合、Web Speech API 対応)。依存ゼロ・単一 HTML・オフライン動作。

### 👉 [**mimir/index.html をダウンロード**](mimir/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。USB-C / HDMI ミラーリング型 AR グラス(XREAL / Rokid / VITURE 等)を接続 → 「⛶ 全画面投影」で HUD がグラスに表示されます。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `mimir-concierge-debug.apk` |
| **Windows 10 / 11** | `Mimir-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `Mimir-*-x86_64.AppImage` / `Mimir-*-amd64.deb` |

ビルドは [`mimir-app-build.yml`](.github/workflows/mimir-app-build.yml) が実行します(`mimir-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。使い方・光学エンジンの式・コンシェルジュへの話しかけ方は [`mimir/`](mimir/) を参照。

---

## 🔑 ダウンロード — クリアキャスト東京(東京のテレビ・ラジオを雑音ゼロで)

**東京のテレビ番組・ラジオ放送を、雑音・画像の乱れゼロで視聴するクリーン視聴アプリ。** かつての KeyHole TV のような「1クリックで東京の放送へ」という使い勝手を、無許諾の P2P 再送信では**なく**、**放送局の公式無料配信だけ**で合法に再現します — 📡 在京キー局系列の公式 YouTube 24 時間ニュースライブ(日テレNEWS / ANN / TBS NEWS DIG / テレ東BIZ / FNN)をアプリ内再生、📺 TVer リアルタイム配信・NHKプラス・ABEMA へワンタップ、📻 radiko + NHK らじる★らじる で東京の全ラジオ局へ。公式デジタル配信なのでスノーノイズ・ゴーストは原理的にゼロ。さらに**回線診断エンジン**(RTT ジッタ統計 μ・σ、ITU-T G.107 **E モデル** R 値 → **MOS** 推定、推奨画質・推奨バッファ `clamp(3·(μ+4σ)/1000, 2s, 30s)`)が帯域不足によるブロックノイズ・再生停止を未然に防ぎます。依存ゼロ・単一 HTML。

### 👉 [**clearcast_tokyo/index.html をダウンロード**](clearcast_tokyo/index.html)

上のリンクを開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `clearcast-tokyo-debug.apk` |
| **Windows 10 / 11** | `ClearCastTokyo-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `ClearCastTokyo-*-x86_64.AppImage` / `ClearCastTokyo-*-amd64.deb` |

ビルドは [`clearcast-app-build.yml`](.github/workflows/clearcast-app-build.yml) が実行します(`clearcast-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。収録局・法的な考え方・テストは [`clearcast_tokyo/`](clearcast_tokyo/) を参照。

---

## ⬇️ ダウンロード — ウルトラネットワーク専用ブラウザ (ZoneBrowser)

`https:`/`http:` に代わる暗号化 zone:// を閲覧する**専用ブラウザ**。**下のファイルを 1 つダウンロードして開くだけ**で動きます(インストール不要・依存なし・オフライン可):

### 👉 [**bada_gui_ide/dist/zone-browser.html をダウンロード**](bada_gui_ide/dist/zone-browser.html)

ダウンロード手順(GitHub 上):上のリンクを開き、ファイル表示画面の右上にある **「Download raw file」(⬇ アイコン)** を押すと保存できます。保存した `zone-browser.html` をダブルクリックすればブラウザで開きます。

| ファイル | 内容 |
|:---|:---|
| [`zone-browser.html`](bada_gui_ide/dist/zone-browser.html) | ★ 専用ブラウザ本体(単一 HTML)。アドレスバーに `zone://url.or.jp/` と入力して閲覧。**🛡 ZoneShield 付属** — Jones多項式量子暗号のセキュリティソフト(下記) |
| [`bada-zone.html`](bada_gui_ide/dist/bada-zone.html) | zone.bada ランナー(開くと自動実行) |
| [`zone.bada`](bada_gui_ide/examples/zone.bada) | zone:// スキームの Bada ソース |

#### 🛡 付属セキュリティソフト — ZoneShield(量子暗号アプリケーション)

ZoneBrowser のツールバー右端の **🛡 ボタン**で起動。ネットワークが使っているのと**同一の Bada 実装**(結び目図 → Kauffman/Jones 多項式 → 鍵 → AEAD、Bell対 QKD セッション salt)を、手元の道具として使えます:

- **封緘(暗号化)** — 任意のテキスト(日本語可)を host の結び目鍵で封緘し、コピペできる**封筒 JSON** を出力
- **開封(復号)** — 封筒 JSON を貼り付けると AEAD タグを検証してから復号。改ざん・結び目違いは **409 で拒否**し平文を出さない
- **セキュリティスキャン** — 公開中の全 zone ページを再配信して Jones-AEAD 検証し、改ざん検知の自己テスト(暗号文 1 ユニット反転 → 409)まで実施したレポートを表示

APK / EXE / AppImage 版にもそのまま同梱されます(同じ `www/index.html` を包むため)。

#### 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

ブラウザ不要のインストール型アプリも用意しています。[Releases](https://github.com/masaaki-avnturle/Bada/releases) から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `zonebrowser-debug.apk` |
| **Windows 10 / 11** | `ZoneBrowser-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `ZoneBrowser-*-x86_64.AppImage` / `ZoneBrowser-*-amd64.deb` |

ビルドは [`zonebrowser-app-build.yml`](.github/workflows/zonebrowser-app-build.yml) が実行します(`zonebrowser-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。詳細は [`bada_gui_ide/zonebrowser-app/`](bada_gui_ide/zonebrowser-app/) を参照。

> 直接リンク(右クリック→「名前を付けて保存」でも可):
> `https://raw.githubusercontent.com/masaaki-avnturle/Bada/main/bada_gui_ide/dist/zone-browser.html`
> (このブランチのマージ後に `main` から取得できます。マージ前は本ブランチの
> ファイル画面の「Download raw file」から取得してください)

---

## 📁 フォルダ構成 — Repository Structure

| フォルダ | 内容 | リンク |
|:--------|:----|:------|
| **`main/`** | Bada v3 ソースコード · BadaOS · TupleSpace全体インデックス · 4000+ LOC | [→ 開く](https://masaaki-avnturle.github.io/Bada/) |
| **`Bada++/`** | Bada言語C++拡張版 · 多様体演算子テンプレート · π(χ,x)非可換作用素 | [→ 開く](https://masaaki-avnturle.github.io/Bada/Bada%2B%2B/) |
| **`omega/`** | omega_llm エンジン · π-softmax · ℏ_eff注意 · gamma-deprivation · Omega::DATABASE | [→ 開く](https://masaaki-avnturle.github.io/Bada/omega/) |
| **`bada_gui_ide/`** | **Bada GUI IDE** — .badaをドラッグ&ドロップで自動コンパイル(Bada→C→ネイティブリンク)+インタープリタ実行 · @reviser文法拡張 · 量子サブ言語(qubit/H/CNOT/Measure) · **zone:// ウルトラネットワークWWW** (P2P DHT + Jones多項式量子暗号 AEAD, `examples/zone.bada`) | [→ 開く](bada_gui_ide/) |
| **`cpp_builder/`** | **Bada C++Builder** — Inprise/Borland C++Builder 風 RAD IDE のブラウザ再現(オマージュ) · フォームデザイナ + Object Inspector + コンポーネントパレット · Unit1.cpp/h/dfm 自動生成 · C++サブセット実行系 (F9) · 単一HTML/依存ゼロ | [→ 開く](cpp_builder/) |
| **`bada_vm_pro/`** | ★ **Bada VM Pro(集大成)** — ブラウザーデザインのシェル · BadaGPT カーネル(OS update/upgrade 担当) · Bada on Rails · 量子 Bada 実行系 · 合い言葉コマンド(silent talk/音声) · self-attention トランスフォーマー · GUI/CUI プログラミング · APK/EXE/AppImage 配布 | [→ 開く](bada_vm_pro/) |
| **`laevateinn/`** | **Laevateinn** — 自動走行アシスタントAI「アル」 · トランスフォーマー知覚(16レイ attention) · 衛星不使用のWeb地図測位(AEAD検証タイル+推測航法+ランドマーク補正)/人工衛星測位(最小二乗) · A* 経路計画 · APK/EXE/AppImage 配布 | [→ 開く](laevateinn/) |
| **`mimir/`** | 🕶 **Mimir** — ARグラス・コンシェルジュ(集大成) · 特殊相対論の光路差反射システム(γ · 相対論的ドップラー · 光行差 · Δ=2nd·cosθt · 干渉輝度補正) · 単眼ミラー/両眼 SBS 投影 · 画像・文章の HUD 投影 · 意図エンジン「ミーミル」 · APK/EXE/AppImage 配布 | [→ 開く](mimir/) |
| **`badaos-iso/`** | **Bada VM Pro OS** — 起動可能 ISO(Ubuntu 22.04 ベース) · w9wm 既定セッション · Bada アプリ プリインストール · Calamares で実ディスクへインストール · NAT/DHCP で apt · 自リポジトリの apt リポジトリ対応 · Rufus で USB ブート | [→ 開く](badaos-iso/) |
| **`requiem/`** | 🕯 **Requiem** — 提出された録音から生成したレクイエム (MP4, ヘ短調, 5 楽章) · Krumhansl 調性推定 · フェーズボコーダ · 畳み込みリバーブ · グラニュラー合成 · `make_requiem.py` で再生成可能 | [→ 開く](requiem/) |

---

## 🏗️ Bada C++Builder — Inprise/Borland C++Builder 風 RAD IDE (オマージュ)

1997〜2001 年ごろの **Inprise (Borland) C++Builder** の開発環境を、依存ゼロの**単一 HTML** としてブラウザ上に再現しました(非公式・教育目的のオマージュです)。

**👉 [`cpp_builder/index.html` を開く](cpp_builder/index.html)** / GitHub Pages: <https://masaaki-avnturle.github.io/Bada/cpp_builder/>

- **フォームデザイナ** — コンポーネントパレット (Standard/Additional/Win32/System, 14種) からクリック配置、8px グリッドスナップ、ドラッグ移動・リサイズ
- **Object Inspector** — Properties / Events タブ。イベント欄ダブルクリックでハンドラ自動生成
- **コード自動生成** — VCL 風の `Unit1.cpp` / `Unit1.h` / `Unit1.dfm` を常時生成、ハンドラ本体は編集可能
- **F9 で実行** — 内蔵の C++ サブセット・ミニインタープリタ (`if/while/for`、`Label1->Caption`、`Memo1->Lines->Add`、`ShowMessage`、`IntToStr`、`TTimer` など) が設計したフォームを実際に動かします

#### 📱💻 ネイティブ アプリ (APK / Windows 10・11 / Ubuntu)

ブラウザ不要のインストール型アプリも [Releases](https://github.com/masaaki-avnturle/Bada/releases) からダウンロードできます:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-cppbuilder-debug.apk` |
| **Windows 10 / 11** | `BadaCppBuilder-*-x64.exe` (NSIS インストーラ) / `BadaCppBuilder-*-portable.exe` (ポータブル) |
| **Ubuntu** | `BadaCppBuilder-*-x86_64.AppImage` / `BadaCppBuilder-*-amd64.deb` |

ビルドは [`cppbuilder-app-build.yml`](.github/workflows/cppbuilder-app-build.yml) が実行します(`cppbuilder-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。詳細は [`cpp_builder/README.md`](cpp_builder/README.md) を参照。

---

## 🖱️ Bada GUI IDE — ダウンロード (Windows EXE / Ubuntu / Android APK)

`.bada` ソースを IDE ウィンドウに**ドラッグ&ドロップ**すると、**コンパイル(Bada→C→ネイティブリンク)** と**インタープリタ実行**を自動で行う GUI 開発環境です。論文 *Reviser-Extensible Grammars* の `@reviser : grammar` 文法拡張と Q# 風量子サブ言語 (`qubit` / `H` / `CNOT` / `Measure` / `Omega::Quantum`) を実装しています。

さらに **`@reviser : extension`** で Bada を **Bada自身 / C / Python / Java** で機能拡張できます([`examples/extensions.bada`](bada_gui_ide/examples/extensions.bada)): 各拡張は追記専用レジャーへコミットされる拡張トランザクションで、C 拡張は**コンパイラが生成 C にインライン**してネイティブ化、Python / Java / C 拡張はインタープリタ(CLI・デスクトップ IDE)の FFI ブリッジで実行、Bada 拡張(自己拡張)は全プラットフォームで動作します。

さらに `https:`/`http:` に代わるウルトラネットワークWWW の **`zone://url.or.jp`** スキームを Bada 言語自身で実装したリファレンス [`examples/zone.bada`](bada_gui_ide/examples/zone.bada) を同梱: `zone:` は中央サーバ・DNS ルートなしに P2P の仕組み(ピアハッシュのリング DHT)だけから構築され、通信は **Jones 多項式量子暗号** (`omega_jones_crypto_pkg` を Bada に移植) で保護されます — 各ゾーンの鍵は結び目図の Kauffman ブラケット標本から導出し、Bell 対 QKD がセッションソルトを合意、本文は Jones 鍵 AEAD で暗号化・封緘され、改ざんや誤った結び目は `409 zone-guard-reject` として排除、全レコードは追記専用 tuplespace(Akashic ゾーン台帳)にコミットされます。詳細は [`bada_gui_ide/README.md`](bada_gui_ide/README.md) の「zone://」節を参照。

| プラットフォーム | 入手 |
|:---|:---|
| **Windows 10 / 11** (EXE) | [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `Bada-GUI-IDE-*-x64.exe` |
| **Ubuntu** (AppImage / deb) | [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `Bada-GUI-IDE-*.AppImage` / `.deb` |
| **Android** (APK) | [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `bada-gui-ide-debug.apk` |
| **コマンドライン アプリ** (Windows) | [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `bada-cli.exe` — 単一実行ファイル。`run` / `build` (Bada→C→gcc) / `emit` / `tokens` / `ast` / **対話 `repl`** / `examples` |
| **コマンドライン アプリ** (Ubuntu) | [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `bada-cli-linux-x64` — 同上 (`chmod +x` して実行) |

ビルドは [`bada-ide-build.yml`](.github/workflows/bada-ide-build.yml) が自動実行します (`bada-ide-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。詳細は [`bada_gui_ide/README.md`](bada_gui_ide/README.md) を参照。

### 🌐 ウルトラネットワーク専用ブラウザ (ZoneBrowser) — インストール不要でダウンロード

`https:`/`http:` に代わる暗号化 zone:// を閲覧する**専用ブラウザ**を、**1 ファイルだけ**でどこでも動く自己完結版にしました:

| 入手方法 | 内容 |
|:---|:---|
| **専用ブラウザ (単一 HTML)** ★ | [`bada_gui_ide/dist/zone-browser.html`](bada_gui_ide/dist/zone-browser.html) をダウンロードして開くだけ。アドレスバーに `zone://url.or.jp/` と入力すると、P2P リング DHT でページを解決し、Bell 対 QKD + Jones 量子暗号で復号して表示。戻る/進む・リンク遷移・セキュリティパネル (DHT 鍵/経路/Jones 鍵/AEAD タグ/暗号文) 付き (依存なし・オフライン可) |
| **ランナー (単一 HTML)** | [`bada_gui_ide/dist/bada-zone.html`](bada_gui_ide/dist/bada-zone.html) — `zone.bada` を開くだけで自動実行 |
| **配布 zip** | [Releases](https://github.com/masaaki-avnturle/Bada/releases) の `bada-zone-dist.zip` (専用ブラウザ + ランナー + `zone.bada` + `bada.js` + CLI + README)。[`zone-dist.yml`](.github/workflows/zone-dist.yml) が `zone-v*` タグ / `workflow_dispatch` で生成・添付します |
| **CLI** | `node bada_gui_ide/cli/bada-cli.js run bada_gui_ide/examples/zone.bada` |

---

## 🔤 Bada Language — 設計原理

山口フレームワークの作用素環プログラミングを実現するために設計された独自OOP言語。

### 核心設計思想

```
// Bada v3 — 多様体演算子構文例

class ManifoldNode <- TupleSpace {
  operator <- (input) {
    return beta(p,q) / log(input);   // ζ(s) = β(p,q)/log x
  }
  operator -< (state) {
    return gamma(state) * exp(-state * log(state));  // Γ(s)
  }
  operator >- (output) {
    return pi_operator(chi, output);  // π(χ,x) non-commutative
  }
}

Omega::DATABASE[tuplespace] {
  push(ManifoldNode);  // Akashic Record への書き込み
}
```

### 演算子一覧

| 演算子 | 数学的対応 | 説明 |
|:------|:---------|:----|
| `<-`  | `π(χ,x) = [iπ, f(x)]` | 非可換左作用 |
| `-<`  | `∬1/(x·log x)² dx_m` | 多様体積分 |
| `>-`  | `⊕(iℏ∇)^⊕L` | 量子作用素右作用 |
| `Ω::` | `Ω::DATABASE` | TupleSpace名前空間 |

---

## 🖥️ omega_llm エンジン — `omega/` フォルダ

```c
/* omega_math.c — π-softmax 実装 */
double pi_softmax(double* logits, int n, double hbar_eff) {
    double sum = 0.0;
    for (int i = 0; i < n; i++) {
        // ⊕(iℏ∇)^⊕L スケーリング
        sum += exp(logits[i] * hbar_eff * M_PI);
    }
    return sum;
}

/* omega_tuplespace.c — Akashic Record */
void omega_push(OmegaDB* db, const char* key, Manifold* m) {
    // Ω::DATABASE ⊃ Z ⊃ C ⊕ ∇R⁺
    tuplespace_insert(db->akashic, key, manifold_encode(m));
}
```

### ファイル構成

| ファイル | 内容 |
|:--------|:----|
| `omega_core.h` | コアヘッダ · 型定義 · 多様体構造体 |
| `omega_math.c` | π-softmax · gamma-deprivation · β(p,q)積分 |
| `omega_tuplespace.c` | Omega::DATABASE · Akashic Record実装 |
| `omega_attention.c` | ℏ_eff注意スケーリング · Jones多項式カーネル |
| `omega_model.c` | モデル本体 · 推論ループ · 生成サンプリング |

---

## ⚡ Bada++ — `Bada++/` フォルダ

```cpp
// Bada++/manifold_operator.hpp
template<typename T, typename Gamma = GammaFunction<T>>
class ManifoldOperator {
    T pi_operator(T chi, T x) const {
        // π(χ,x) = [iπ(χ,x), f(x)] non-commutative
        return std::complex<T>(0, M_PI) * chi * std::log(x);
    }
    T beta_zeta(T p, T q) const {
        // ζ(s) = β(p,q)/log x
        return gamma_(p) * gamma_(q) / gamma_(p + q);
    }
};
```

---

## 🔗 関連リポジトリ

| リポジトリ | 内容 | リンク |
|:---------|:----|:------|
| **tuplenetwork** | 論文PDF全16本 · TupleSpace理論 · ポートフォリオ | [→](https://masaaki-avnturle.github.io/tuplenetwork/) |
| **tuplenetwork/pdf/** | caostics.pdf · jum.pdf · Bada__1.pdf 等 | [→](https://masaaki-avnturle.github.io/tuplenetwork/pdf/) |
| **tuplenetwork/altmistypdf/** | アミノ医薬・有機化学論文 | [→](https://masaaki-avnturle.github.io/tuplenetwork/altmistypdf/) |
| **tuplenetwork/exceedpdf/** | Secureproduct · Magic演算子 · カタストロフィ | [→](https://masaaki-avnturle.github.io/tuplenetwork/exceedpdf/) |
| **tuplenetwork/origin/** | 1998年原典・研究記録・履歴書 | [→](https://masaaki-avnturle.github.io/tuplenetwork/origin/) |

---

<img src="https://masaaki-avnturle.github.io/tuplenetwork/assets/timeline.svg"
     alt="Research Timeline" width="900"/>

---

<div align="center">

```
β(p,q) = Γ(p)Γ(q)/Γ(p+q)  ·  ζ(s) = x·log x
⊕(iℏ∇)^⊕L = e^{-x·log x}  ·  π(χ,x) = [iπ, f(x)]
        Ω::DATABASE ↔ ∞  ← TupleSpace Akashic
```

[![Portfolio](https://img.shields.io/badge/Full%20Portfolio-masaaki--avnturle.github.io%2Ftuplenetwork-4a80d0?style=for-the-badge&labelColor=04060a)](https://masaaki-avnturle.github.io/tuplenetwork/)

*© 2025 Masaaki Yamaguchi · 山口 雅旭 · Global Differential Manifold Research*

</div>
