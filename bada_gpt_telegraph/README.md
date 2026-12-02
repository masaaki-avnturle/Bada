# 📡🤖 BadaGPT電信 — 思考入力から、依頼の全体を捉えてアプリを錬成する

**BADA グラビトン電信** (`bada_telegraph`) の電信エンジンの上に **BadaGPT** を載せたアプリケーションです。
作りたいアプリを思い描くままに書く (または話す・スマホから音で電信する) と、BadaGPT が

**電信 → 全体把握 → 設計 → 生成 → 検証 → 論文**

の順に Bada プログラム `badagpt.bada` を実行し、

- 依頼の**すべての節**を仕様へ対応付けた「全体把握」(網羅率・節ごとの対応表・仮定・未解釈の節)
- そのまま動く**アプリケーション** (依存ゼロ・オフラインの単一 HTML、画面内でプレビュー)
- 生成過程をまとめた**論文** (Markdown / PDF)
- 生成したアプリを **Android (APK)・Windows 10/11 (EXE)・Linux (AppImage / deb)** にビルドする**一式** (ZIP)

を作ります。依存ゼロ・単一 HTML・API キー不要で完全オフライン動作します。

## 📥 ダウンロード

**[Releases → BadaGPT電信](https://github.com/masaaki-avnturle/Bada/releases/tag/badagpt-telegraph-latest)** から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** | `bada-gpt-telegraph-debug.apk` (「提供元不明のアプリ」を許可してインストール) |
| **Windows 10 / 11** | `BadaGPTTelegraph-*-x64.exe` (インストーラ) / `BadaGPTTelegraph-*-portable.exe` (インストール不要) |
| **Linux** | `BadaGPTTelegraph-*-x86_64.AppImage` (`chmod +x` して起動) / `BadaGPTTelegraph-*-amd64.deb` (`sudo apt install ./…deb`) |
| **ブラウザ** | `BadaGPTTelegraph-web.html` (ダブルクリックで起動) |
| **論文** | `BadaGPT_Telegraph_paper.pdf` / `.md` |

ビルドは [`badagpt-telegraph-app-build.yml`](../.github/workflows/badagpt-telegraph-app-build.yml) が行います
(`bada_gpt_telegraph/` への push で `badagpt-telegraph-latest` を更新、`badagpt-telegraph-v*` タグでそのタグの Release)。

### ⚙️ Actions からダウンロードする

Release を待たずに、どの実行からでも**全プラットフォームを 1 つの ZIP** で取れます:

1. [Actions → BadaGPT Telegraph app build](https://github.com/masaaki-avnturle/Bada/actions/workflows/badagpt-telegraph-app-build.yml) を開く
2. 一番上の緑の実行 (または **Run workflow** で自分で実行) をクリック
3. ページ下の **Artifacts** から **`badagpt-telegraph-all-platforms`** をダウンロード
   (APK・Windows EXE 2 種・Linux AppImage/deb・ブラウザ版 HTML・論文 PDF/MD・README.txt が入っています)

プラットフォーム別に取りたいときは `badagpt-telegraph-android` / `-windows` / `-linux` を選んでください。
Artifacts のダウンロードには GitHub へのログインが必要です (保存期間 90 日)。

## 🚀 使い方

1. **① 思考入力** に作りたいアプリを書く。例:
   > 読んだ本を管理したい。項目はタイトル、著者、読了日、評価、感想。評価順に並べ替えたい。青いダークなデザインで、スマホとWindowsで使いたい。
   - 🎙 音声入力 (対応環境のみ)、📶 **スマホから電信で受信** (FSK 音、電話のスピーカー越しでも可) でも入力できます。
2. **⚡ 電信して錬成** を押す。② 電信 → ③ 全体把握 → ④ 生成と検証 → ⑤ 論文 が順に進みます。
3. ④ でアプリをプレビュー・操作し、**⬇ アプリ (HTML)**・**📦 ビルド一式 (ZIP)**・**📄 論文 PDF**・**📝 論文 Markdown** を保存。
4. ZIP を GitHub リポジトリに置いて Actions を実行すると、**生成したアプリそのもの**の APK / EXE / AppImage・deb ができます。

## 🖥 BadaOS 14 — Bada (量子プログラミング言語) で量子OSを生成する (カード ⑪)

**正直な範囲 (重要):** これは **Microsoft Windows ではありません**。Windows / Windows 14 は Microsoft の製品で、本システムは
それを複製・生成しません (Microsoft は「Windows 14」を出していません)。ここで作る **BadaOS 14** は独自の名前の、実際に
ブラウザで動く**デスクトップ環境 (ウィンドウ・システム)** です。画面上のドラッグできる「ウィンドウ」がそのまま windows の意味で、
ハードウェアを起動する OS カーネルではなく、量子スケジューラは重ね合わせ→測定の**モデル** (実行は古典的) です。

- **Bada ソース** [`badaos14.bada`](os/badaos14.bada): ブート → プロセスを追記のみ台帳に積む (`Proc::spawn` / `Omega::push`) →
  量子スケジューラ (`Qsched::hadamard` → `entangle` → `measure` → `Kern::dispatch`) → ウィンドウ・マネージャ (`Win::open` / `tile`)。
  `BadaInterp` で実行でき、デスクトップのターミナルから走らせると**ソースがそのまま OS を駆動**します。
- **デスクトップ環境** [`os/BadaOS-14.html`](os/BadaOS-14.html): ドラッグできるウィンドウ・タスクバー・スタートメニュー・時計と、
  ターミナル (Bada)・量子スケジューラ・ファイル・メモ帳・設定のアプリ。オフラインで動き、データは端末内のみ。
- **「製品向け」**: この BadaOS は Android / Windows / Linux / web の配布物に**同梱**され、インストールして起動できます。
  チャットで「Windows 14 を作って」と言うと、BadaOS 14 を生成・起動します (正直な注記つき)。

生成・検証は [`src/quantumos.js`](src/quantumos.js)、書き出しは `node bada_gpt_telegraph/tools/osgen.js`、仕様は
[`os/BadaOS-14_spec.pdf`](os/BadaOS-14_spec.pdf)。機械検証 8 項目 + 単体テスト 16 項目に合格します。

### 🪟 BadaOS Longhorn — Longhorn 風の見た目を Linux の 9wm / w9wm の操作にアレンジ

カード ⑪ の「スタイル」で **Longhorn × 9wm** を選ぶ (またはチャットで「Longhorn を 9wm 風に作って」) と、
Longhorn 時代の見た目 (Plex の青い配色・右のサイドバー) を、Linux のウィンドウ・マネージャ **9wm / w9wm**
(Plan 9 の rio 風) の操作にアレンジしたデスクトップ ([`os/BadaOS-Longhorn-9wm.html`](os/BadaOS-Longhorn-9wm.html)) を生成します。

- **9wm の操作**: 何もない所を押すと**ルートメニュー** (New / Reshape / Move / Delete / Hide)。「New」でマウスを
  **掃く (sweep)** と、その矩形の大きさの端末 (9term) ができます。ウィンドウは細い枠で、**今使っているもの (current)**
  だけ枠が太くなります (9wm の目印)。
- **w9wm の仮想デスクトップ**: 右サイドバーの数字 1〜4 で切り替え。
- **Longhorn の装い**: Plex 風の青い壁紙とサイドバー (時計・仮想デスクトップ・起動タイル)。
- Bada ソース [`os/badaos-longhorn.bada`](os/badaos-longhorn.bada) (`Rio::start` / `Menu::item` / `Sweep::new` /
  `Longhorn::sidebar`) は `BadaInterp` で実行でき、端末から走らせるとウィンドウを駆動します。

**正直な範囲:** これは **Microsoft Windows Longhorn ではありません** (Longhorn は Microsoft の開発コード名)。
ハードウェアを起動する OS でもなく、ブラウザ上の概念実装です。

### 🐧 BadaOS Ubuntu (GNOME 風) — mlterm と Ubuntu のアプリ一式

カード ⑪ の「スタイル」で **Ubuntu (GNOME 風)** を選ぶ (またはチャットで「mlterm と Ubuntu のアプリ全部を入れて」) と、
GNOME Shell 風のシェル (上のトップバー・左の dock・左上「アクティビティ」のアプリ一覧) に、**mlterm (多言語端末)** と、
Ubuntu の標準アプリに着想したアプリ一式を載せたデスクトップ ([`os/BadaOS-Ubuntu.html`](os/BadaOS-Ubuntu.html)) を生成します。

- **mlterm (多言語端末 風)**: Bada を実行でき、エンコーディング (UTF-8 / EUC-JP / Shift_JIS / Big5 / KOI8-R) を選べます (多言語対応への目配せ)。
- **アプリ一式**: ファイル (Files 風)・テキストエディタ (gedit 風)・電卓・画像ビューア (eog 風)・システムモニタ・ソフトウェア・
  設定・端末・ウェブ・時計・カレンダー。電卓は実際に計算し、ファイル→エディタでメモを保存でき、システムモニタはプロセスと CPU/メモリを表示します。
- Bada ソース [`os/badaos-ubuntu.bada`](os/badaos-ubuntu.bada) (`Gdm::login` / `Shell::start` / `Dock::add` / `Mlterm::open`) は `BadaInterp` で実行できます。

**正直な範囲:** これは **本物の Ubuntu / GNOME / mlterm ではありません** (Ubuntu は Canonical、GNOME は GNOME プロジェクト、
mlterm は原作者のもの)。各アプリは着想を得た独自実装で、CPU/メモリ・音量・明るさ・ウェブ閲覧は**モデル (ふり)** です。
ハードウェアを起動する OS でもなく、ブラウザ上の概念実装です。

### 🪟🐧 BadaOS Ubuntu × w9wm — Ubuntu のアプリ一式を w9wm で

カード ⑪ の「スタイル」で **Ubuntu × w9wm** を選ぶ (またはチャットで「w9wm で」) と、mlterm と Ubuntu 標準アプリ一式
([`os/BadaOS-Ubuntu-w9wm.html`](os/BadaOS-Ubuntu-w9wm.html)) を、Linux のウィンドウ・マネージャ **w9wm** (9wm + 仮想デスクトップ) の操作で動かします。

- **w9wm の操作**: 何もない所を押す (または上の「☰ メニュー」) と**ルートメニュー** — 9wm の New / Reshape / Move / Delete / Hide に加えて、
  mlterm と各アプリの起動項目。「New」でマウスを**掃く (sweep)** と、その矩形の大きさの mlterm ができます。ウィンドウは細い枠で、
  **current だけ枠が太く**なります。上のボタンバーで**仮想デスクトップ** (1〜4) を切り替えます。
- **mlterm のシェルと vim**: mlterm で **tcsh / zsh / bash** を選べ (プロンプトと「command not found」の言い方が変わります)、`vim <file>` で**モード付きの vim** (i 挿入 / Esc ノーマル / :w 保存 / :q 終了 / hjkl 移動) が起動します。ファイルはファイル・アプリと共有します。
- **純 w9wm のウィンドウ**: タイトルバーに閉じる/最小化/最大化ボタンは無く (飾りのない細い枠)、**current だけ実線の太い枠**。閉じるはメニューの **Delete**、退避は **Hide** かタグのダブルクリック。
- **アプリ**: mlterm (多言語端末)・端末・ファイル・テキストエディタ・電卓・画像ビューア・システムモニタ・ソフトウェア・設定・ウェブ・時計・カレンダー。
- Bada ソース [`os/badaos-ubuntu-w9wm.bada`](os/badaos-ubuntu-w9wm.bada) (`Rio::start` / `W9wm::buttons` / `Menu::item` / `Menu::app` / `Mlterm::open`) は `BadaInterp` で実行できます。

**正直な範囲:** 本物の **w9wm / Ubuntu / GNOME / mlterm / tcsh / zsh / bash / vim ではありません**。各アプリは着想を得た独自実装で、CPU/メモリ・ウェブ閲覧などはモデル (ふり) です。
ハードウェアを起動する OS でもなく、ブラウザ上の概念実装です。

## 📒 第 2 版: 会話台帳 — 続けて話すほど仕様が研ぎ澄まされる (ChatGPT のように)

チャットに**追記のみの会話台帳** ([`src/ledger.js`](src/ledger.js)) を置きました。「読んだ本を管理したい」→「検索も足して」→
「タイマーも付けて。Windows で」→「タイマーは外して」のように続けて話すと、各発話が事実として積まれ、**いまの仕様は台帳の投影**
として再計算されて、そのたびに錬成・検証されます。

- 事実は 6 種 (発話・読み取った仕様・除外・項目の増減・錬成・やり直し) で、**何も上書きされません** (文献 13/14 の `TupleSpace`)。
- 「外して」は投影から除くだけで事実は残り、「やり直し」は地平を進める事実、「新しい会話」は台帳を保管してから空にします。
- モジュールへの信念は一様 (未知事前・log₂ 14 bit) から証拠で尖り、台帳パネルにエントロピーの列を表示します。
- 台帳は端末内 (localStorage) に保存され、再読み込み後も続きから話せます。口形・脳波・動き・画像からの依頼も同じ台帳に積まれます。

16 対話の多ターン評価 (`node bada_gpt_telegraph/tools/evolve-eval.js`) で、投影の最終仕様の完全一致 **93.8%** (発話を連結して 1 回で
把握する基準法 62.5%)、投影した仕様からの生成アプリの検証合格 100%。設計と、第 3〜23 版への進化の梯子は
[`paper/BadaGPT_Evolution_v23_paper.pdf`](paper/BadaGPT_Evolution_v23_paper.pdf) に述べています。

## 💬 BadaGPT チャット (ChatGPT 版) と ⓪-β Ω-Telephacy — 声を出さないサイレント・トーク音声認識

**Ω-Telephacy** は、本リポジトリの `bada_silent_vim/silenttalk` (Python) を移植した**無音の口形 (viseme) 認識**です。
声を出さずに、口の形 **あ・い・う・お・え・閉じ** の列として語を「発音」すると、カメラが口付近の暗い領域から
**縦の開き・横の開き・力**を測って口形に分類し、閉じで区切った口形の列を辞書で BadaGPT の語に引きます
(例: 「あ→い」= 記録・管理、「い→お→い」= 作って)。語は 7 段階の共鳴スケール (do〜si) と
**Γ多様体 × Jones の熱エネルギー経路** |V_{T(2,n)}(e^{2πi/5})| で重み付けされ、**トランスフォーマー**が latent に組み立てます。

併せて取り入れたもの: **Ω-Telepathy** のホバー滞留 (dwell) 選択 (辞書の語をクリック不要で選べる)、
**Ω-Thermal Trace** の疑似サーモ表示 (動きエネルギーの疑似カラー・**実温度ではない**)、**イメージ入力**
(画像の明るさ・彩度・色相 → 調子と色。内容は読みません)。

**BadaGPT チャット**は ChatGPT 風の対話面です。口形・脳波・描いた動き・画像・文字のどれで話しかけても、
「作って」の意図を受けると全体把握 → アプリ → ソースコード → 論文 → 自動コンパイルの錬成を走らせ、結果を返答します
(API キーがあれば雑談は Claude が答えます)。

> ※ 認識するのは、本人が**声を出さずに口形の列として発音した辞書の語**で、自由な読唇・思考の読み取りではありません。
> 熱 (温度) は測らず、疑似サーモは普通のカメラの動きエネルギーの疑似カラーです。Γ多様体・Jones は重み付けの可視化です。
> 本人の顔を本人の同意の上で映します。Python 版と同じ検証 (各 viseme の自己分類、辞書全語の合成フレーム往復) を単体テストで行っています。

## ⓪-α 思考だけで — 脳波 (BCI) で選ぶ: 声も、絵も、文字もなしに

声を出さず、絵も描かず、文字も打たずに入力する、**ブレイン・コンピュータ・インタフェース (BCI)** です。
**自分の頭に付けた脳波計**が読む信号だけで、BadaGPT が順に示す選択肢 (何のアプリ / 何を扱う / 機能 / 調子 / 分量 / 環境) を
**注意を向けるだけで選びます**。選んだものがサイレント・トークの非言語列になり、文章 → アプリ → ソースコード → 自動コンパイルへ流れます。

| 方式 | 仕組み |
|:--|:--|
| **集中で選ぶ (dwell)** | β 帯 / (α + θ) のバンドパワー比 = 集中度。選択肢が 3 秒ごとに移る間、集中度がしきい値を超えて 1.2 秒続いた選択肢を選ぶ |
| **点滅を見て選ぶ (SSVEP)** | 選択肢を別々の周波数 (6 / 7.5 / 8.57 / 12 / 15 Hz = 60 Hz 描画の約数) で点滅させ、見つめている選択肢の周波数が脳波 (視覚誘発電位) に現れるのを Goertzel + スペクトル中央値の雑音床で検出。BCI スペラーで確立された方式 |

| 機器 | 接続 |
|:--|:--|
| **Muse** (2 / S) | Web Bluetooth。EEG 通知 (12 bit × 12 サンプル, 256 Hz) を復号 |
| **OpenBCI Cyton** | Web Serial (115200 bps)。33 バイト枠 (24 bit 2 の補数) を復号 |
| デモ | 合成信号の**シミュレーション** (本人の脳波ではないと明示) |

Bluetooth / Serial は Windows・Linux 版 (Electron) と Chrome で使えます。Android は Chrome ブラウザで web 版 HTML を開いてください (Cordova の WebView は Web Bluetooth 非対応)。

> ※ 脳波計が読むのは「集中している / どの点滅を見ているか」という**脳の状態**で、**思考の内容や言語は読み取れません**。
> 利用者は提示された選択肢から注意を向けて選びます。他人の脳波を読むものではなく、本人が自分の頭に付けた機器で同意の上で使います。
> 合成信号では、5 周波数 × 20 乱数系列 × 安静/集中の 200 件で誤検出 0・見逃し 0、刺激なし 40 件で誤検出 0 を確認しています (実機の脳波は個人差が大きく、しきい値の調整が必要です)。

## ⓪ サイレント・トーク — イメージした思いを、言葉を介さず動きで入力 (大拡張)

文字や絵文字を選ぶのではなく、頭に**思い描いたもの**を、言葉を介さずに**連続した動き**で
「思いを描く面」になぞります (目を閉じたままでも可)。その動きの**速さ・広がり・向き・曲がり・
リズム・どこに留まったか**を**本物の (小さく決定的な) トランスフォーマー (自己注意 2 層・多頭)** が
読み取って latent に変換します。動きの何がどの意味になったかは「**読み取った思い**」の表に
そのまま表示されます (例: 重心が下・右 → タイマー、広がり → 文章の分量、曲がりの多さ → 勢い・紫、
下側に描いた → 明るいオレンジ)。細かく補いたいときは無言のグリフ (◎ ✦ 📖 ▤ ⇅ …) も足せます。

latent からは決定的に次を復号します:

- 📖 **本と同じ分量まで展開できる文章** (素描〜本一冊 約 96,000 字まで。Markdown / PDF で保存)
- 🖼 **イメージ** (latent から生成した SVG。感覚出力)
- 🅱 **Bada 言語のプログラム** (`silent.bada`。構文エラーなく実行可能)
- ⚡ BadaGPT への**依頼文** → そのまま ①〜⑤ の錬成パイプラインへ

> ※ これは利用者が**自分で描いた動き** (速さ・広がり・向き・曲がり・リズム・重心) を固定の規則で言葉にするもので、**脳の信号は読み取りません**。
> 「読み取った思い」に、動きの何がどの意味になったかをそのまま表示します。
> トランスフォーマーは固定の重みを持つ小さな自己注意ネットワーク (学習済み LLM ではない) で、同じ動きは必ず同じ出力になります。
> 文章は latent に駆動された決定的なテンプレート展開です。

### 🫀 体のサイン — 自分の心拍・呼吸を気分のヒントとして添える (任意)

**自分の指先**をカメラのレンズに当てると脈波 (PPG) から心拍数と心拍変動 (RMSSD) を、マイクから呼吸数を測り、
落ち着き指数にまとめます (BadaGPT改の信号処理を移植)。結果は**気分のヒント (静か / 軽やか / 勢い) としてだけ**
latent に添えられ、**アプリの中身 (モジュール・対象・項目) は決めません** — 単体テストでこの不変条件を検証しています。

> ※ **他人の思考や体内情報を読む機能ではありません。** 通常のカメラで、本人が自分を測る自己計測です。
> 皮膚温・赤外線から思考や言語を推定することは科学的にできず、本アプリはそれを行いません・主張しません。

## ⓪-γ 位相核 — 山口フレームワークの文献から「検証できる数理」だけを取り込む

提出された 17 本の文献 ([`paper/references/`](paper/references/)) を読み、計算で確かめられるものだけを
[`src/phasecore.js`](src/phasecore.js) に実装しました (論文 6.11 節)。

- **エントロピー位相融合** (文献 03 定義 1・文献 14 定義 5): 主チャネル (描いた動き・グリフ・口形語・脳波で選んだ語) が
  アトム語彙上の分布 a を作り、補助チャネル (体のサイン・画像) は**位相でしか**作用できません —
  ψᵢ = √aᵢ·e^{iΣβₘHₘφₘ,ᵢ}, q̂ = |ψ|²/Σ|ψ|² = a。「体のサインはアプリの中身を決めない」が規則ではなく
  **数学的性質 (零の保存)** になり、補助チャネルの情報は位相から**調子**として読み出します。
- **大域的部分積分** (文献 02 系 2): Ω-Telephacy の熱エネルギー経路を 微分側 + 積分側 = x log x に分解して表示します。
- **N(T) = x log x − x + 7/8** (文献 01 定理 I-10・古典) と **素数ゲームの位相因子 e^{iβH}** (文献 04・|·| = 1)。
- **標識表**: 文献集の分類 (証明済 / 古典・検証済 / 未検証 / 予想) をそのまま掲げ、Ξ や π(χ,x) = ½i は「未検証」、
  リーマン予想・統一場は「予想」として何も主張しません。

> ※ 文献自身が述べる通り「ζ(s) = x log x」などは恒等式として偽であり、本アプリも用いません。取り込んだのは標識が
> 証明済・古典・検証済の数理だけです。

## 🧭 全体把握とは

依頼文を節に分け、**すべての節**をモジュール・記録対象・項目と型・機能・見た目・対象環境・題名・目的のどれかに対応付けます。
対応付けられなかった節は捨てずに、生成アプリの「この依頼について」画面・論文の考察・(使う場合) Claude へのプロンプトに残します。
依頼にない点を補った**仮定**も同じように明記します。

## 🧩 生成できる部品 (14 種・組み合わせ自由)

記録・管理 (任意の項目) / ToDo / メモ / 家計簿 / タイマー・ポモドーロ / 電卓 / カウンター / クイズ・単語帳 / お絵かき /
単位変換 / 抽選・サイコロ / 習慣 / モールス電信 / 量子回路 (2 qubit)。
検索・並べ替え・CSV / JSON・グラフ・音・印刷・ダーク / ライト・アクセント色を依頼に合わせて付けます。

## 🤖 Claude で生成する (任意)

⑧ 設定に Anthropic の API キーを入れると、全体把握の結果 (未解釈の節を含む) を Claude (既定 Opus 5.5) に渡して、
部品の組み合わせを超えた自由な形のアプリを生成させます。結果は同じ検証にかけ、不合格なら内蔵エンジンの結果を使います。キーは端末内にのみ保存されます。

## 💻 ソースコード化 (⑥)

錬成のあと、全体把握した仕様を**人が読めて実行できるソースコード**に変換します。
記録・管理 (records) は、項目ごとの入力・一覧・検索・並べ替え・CSV 書き出しを持つ
**実際に動く CLI アプリ**として生成されます:

| 言語 | 実行 |
|:--|:--|
| **Python** | `python3 app.py` |
| **Node.js** | `node app.js` |
| **Bada 言語** | `BadaInterp` / 量子ラボ |

その他のモジュールは、仕様をデータとして埋め込んだ**構文的に正しい雛形**として生成します
(完成した動作は HTML アプリ版が担います)。言語を選んで画面で確認し、1 ファイルずつ、または
**全言語まとめて ZIP** で保存できます。生成される Python / Node は構文検査と実行 (追加→一覧→CSV)
まで単体テストで確かめています。

## 🏗 自動コンパイル (⑦) — 思考入力から exe / apk まで自動で

錬成とソースコード化のあと、生成した一式 (アプリ本体・Electron / Cordova 設定・ソースコード 3 言語・論文・
ビルド用ワークフロー) を **あなたの GitHub リポジトリへ 1 コミットでプッシュ**します (無ければ作成)。
プッシュが GitHub Actions を起動し、**Android APK / Windows EXE / Linux AppImage・deb** を自動でビルドします。
BadaGPT は進行をポーリングして表示し、完成したら **Release の直リンク** (ログイン不要) と **Actions のアーティファクト**を示します。

| 入力 | 内容 |
|:--|:--|
| GitHub トークン | Contents・Workflows の書き込み、Actions の読み取り。この端末にだけ保存され、GitHub API 以外へは送られません |
| リポジトリ | `owner/name`。無ければ `auto_init` で作成 (非公開も可)。複数のアプリは `apps/<slug>/` に並びます |

端末の中では Gradle や electron-builder を動かせないため、**本当のコンパイルはあなたのリポジトリの Actions 上で、あなたの権限で**行われます (通常 3〜6 分)。
端末内では HTML 検証・Bada 実行・Node 構文の事前チェックだけを行います。プッシュの手順 (リポジトリ作成 → blobs → tree → commit → ref) と
Actions の監視は、偽の GitHub API を注入した単体テストと、API をモックした実ブラウザ試験で検証しています。

## 📄 論文

[`paper/BadaGPT_Telegraph_paper.pdf`](paper/BadaGPT_Telegraph_paper.pdf) ([Markdown](paper/BadaGPT_Telegraph_paper.md)) —
「BadaGPT電信：思考入力の全体把握に基づくクロスプラットフォーム・アプリケーション生成」。
設計・実装に加え、開発用 24 件 / 未見 10 件の依頼による評価 (未見で F1 81.5%) と、実ブラウザ・実パッケージでの動作確認を報告しています。

**進化論文** [`paper/BadaGPT_Evolution_v23_paper.pdf`](paper/BadaGPT_Evolution_v23_paper.pdf) ([Markdown](paper/BadaGPT_Evolution_v23_paper.md)) — 版を「能力・検証電池・境界」の三つ組として定義し、零の保存・追記のみ・標識付き主張を不変条件に、第 2 版 (会話台帳) の実装と評価、第 3〜23 版の梯子 (対話・学習・自律・身体・自己記述) を述べます。「第 23 版」は本論文が定義する能力段階で、製品の版番号との対応は主張しません。

## 🧪 開発

```sh
node bada_gpt_telegraph/tools/build.js              # src/ → index.html (CI は --check で一致を検査)
node bada_gpt_telegraph/tools/engine-test.js        # 単体テスト 273 件
node bada_gpt_telegraph/tools/osgen.js              # BadaOS 14 を os/ に書き出す (量子OS)
node bada_gpt_telegraph/tools/evolve-eval.js        # 第 2 版 (会話台帳) の多ターン評価 (16 対話)
node bada_gpt_telegraph/tools/evaluate.js           # 論文 7.2 の評価 (--heldout で 7.3)
cd bada_gpt_telegraph/app/electron && npm install && npm start   # デスクトップ版 (要 ../www/index.html)
```

```
bada_gpt_telegraph/
├── index.html              ← アプリ本体 (src/ から生成・これだけで動く)
├── src/
│   ├── engine.js           ← ZIP / PDF / Markdown・Bada インタプリタ・Ξ・Jones・モールス・FSK
│   ├── phasecore.js        ← 位相核 (文献の検証できる数理: 位相融合・大域的部分積分・N(T)・e^{iβH}・標識表)
│   ├── comprehend.js       ← 全体把握
│   ├── ledger.js           ← 会話台帳 (追記のみの TupleSpace → 投影 = いまの仕様) — 第 2 版
│   ├── quantumos.js        ← BadaOS 14 (Bada → BadaInterp → 自己完結デスクトップ環境) — カード ⑪
│   ├── longhorn9wm.js      ← BadaOS Longhorn (Longhorn 風 × 9wm/w9wm の操作) — カード ⑪ スタイル
│   ├── ubuntugnome.js      ← BadaOS Ubuntu (GNOME 風 · mlterm + Ubuntu 標準アプリ一式) — カード ⑪ スタイル
│   ├── ubuntu9wm.js        ← BadaOS Ubuntu × w9wm (mlterm + アプリ一式を w9wm の操作で) — カード ⑪ スタイル
│   ├── silent.js           ← サイレント・トーク (非言語 → トランスフォーマー → latent → 文章・画像・Bada・チャネルの位相融合)
│   ├── telephacy.js        ← Ω-Telephacy (無音の口形 viseme 認識・辞書・共鳴 7 帯・Jones 熱経路・イメージ入力・チャット)
│   ├── bio.js              ← 体のサイン (本人の PPG 心拍・呼吸 → 気分の tone アトムのみ)
│   ├── bci.js              ← 思考だけで (脳波 BCI: 集中度 / SSVEP・Muse / OpenBCI 復号・スキャン選択)
│   ├── codegen.js          ← ソースコード化 (仕様 → Python / Node / Bada の動くソース)
│   ├── autobuild.js        ← 自動コンパイル (一式を GitHub へ 1 コミット → Actions が exe/apk をビルド → 監視)
│   ├── generate.js         ← 14 部品・HTML 組み立て・検証
│   ├── paper.js            ← 論文・ビルド一式・Claude (任意)
│   ├── ui.js / shell.html  ← 画面
├── tools/                  ← build.js / engine-test.js / evaluate.js / evolve-eval.js / osgen.js (BadaOS)
├── app/electron/           ← Windows EXE / Linux AppImage・deb
├── app/cordova/config.xml  ← Android APK
├── os/                     ← BadaOS 14 + Longhorn + Ubuntu + Ubuntu×w9wm (HTML・.bada・仕様 PDF)
└── paper/                  ← 論文 2 本 (システム論文・進化論文, Markdown / PDF) と references/ (取り込んだ文献 17 本)
```

## ⚠️ 正直な範囲

- 「思考入力」は文章・音声・電信 (FSK 音) で入力した依頼文のことで、**脳の信号を読み取る機能はありません**。
- グラビトン↔電磁波変換・量子テレポーテーションの数値は山口フレームワークに基づく**思考実験の可視化**です。
- 依頼の全体把握・アプリ生成・検証・論文・PDF / ZIP 書き出し・FSK 音響通信は**実際に動作**します。
- 内蔵エンジンは規則ベースのため、辞書にない機能は 14 部品の組み合わせでしか表せません (論文 第 8 章)。
- 山口フレームワークの文献からは標識が証明済・古典・検証済の数理だけを取り込み、未検証の式は可視化、予想は主張しません (論文 6.11 節)。
