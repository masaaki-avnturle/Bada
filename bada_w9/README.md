# 🪟 Bada w9 — 画面全体が w9wm、mlterm 風端末の bash から BadaMostik を起動する

**タブレットの画面そのものが w9wm 方式のデスクトップになるアプリ。** 窓に題名の帯は無く、タスクバーも無い。背景のメニューから New を選ぶと **mlterm 風の端末**が開き、その中で **bash 互換シェル**が動く。そこから `bada-mostik`(文字を介さない機械間交信 = Bada 橋)、`bada-gpt`(BadaGPT)、`bada-claude`(BadaClaude)、`bada`(量子プログラミング言語 Bada)、`vim`、`studio`(Bada 橋工房)を起動する。**企画を書くと、BadaGPT と BadaClaude がアプリ・APK / EXE / Ubuntu アプリのビルド一式・論文まで作る。** 依存ゼロ・単一 HTML・オフライン動作。

## ⬇️ ダウンロード

[Releases](https://github.com/masaaki-avnturle/Bada/releases) の `badaw9-v*` から:

| プラットフォーム | ファイル |
|:---|:---|
| **Android タブレット** | `bada-w9-debug.apk` |
| **ブラウザ**(インストール不要) | `BadaW9-*.html` を落として開く |
| **Windows 10 / 11** | `BadaW9-*-x64.exe` / `BadaW9-*-portable.exe` |
| **Ubuntu** | `BadaW9-*-x86_64.AppImage` / `BadaW9-*-amd64.deb` |

ビルドは [`badaw9-app-build.yml`](../.github/workflows/badaw9-app-build.yml)。

## 🖐 使い方

起動すると mlterm が開き、bash のプロンプト `bada@w9:~$` が出ます(広い画面では、もう一枚で `bada-mostik` が起動済み)。

```
bada-mostik                      # 対話 (橋> )。:demo mostik で見本、:show で機械と橋の様子
bada-mostik --demo mostik        # 見本を実行
vim bada/mostik.bada             # 書き換える (:w 保存 / :q 終了)
bada-mostik bada/mostik.bada     # 実行
bash bada/demo.sh                # bash のスクリプトから動かす
bada-mostik --demo mostik | grep measure > /tmp/log
bada-gpt ベル状態を作って        # BadaGPT (手順を開示して答える)
bada-gpt make 企画文             # 企画 → アプリ + APK/EXE/Ubuntu のビルド一式 + 論文
bada-claude make 企画文          # 同じことを BadaClaude が行う
bada bada/lang/hello.bada        # 量子プログラミング言語 Bada
studio                           # Bada 橋工房を窓で開く
mlterm -e bada-mostik            # 別の端末で起動
help                             # コマンドの一覧
```

## 📦 企画 → アプリ・APK / EXE / Ubuntu アプリ・論文(BadaGPT と BadaClaude)

企画を文章で書くと、BadaGPT か BadaClaude が **要望に書かれたものを画面と部品に直して、アプリ本体・APK / EXE / Ubuntu アプリのビルド一式・論文** を作ります(1.2.0 から。それまでは決まった二種類のアプリしか作れませんでした)。

```
bada-gpt make 体重を記録してグラフとカレンダーで見たい。BMIも計算したい。3分のタイマーも
    → 画面 5 枚: ［体の記録］記録 ［グラフ］グラフ ［カレンダー］カレンダー ［BMI］計算 ［タイマー］タイマー
bada-gpt make 「漢字ドリル」小学生向けのクイズ。山の読みは? | やま | かわ | うみ ; 川の読みは? | かわ | やま
bada-gpt make 式: 面積 = 縦 * 横 ; 周 = 2 * (縦 + 横)。カウンター: 来客, 電話。メモ帳も
bada-gpt make 家計簿。月ごとに集計してグラフでも見たい
bada-claude make 「橋の実験」機械どうしが文字なしで交信する
```

### 画面と部品

企画書 `plan.md` の中で、アプリは「画面(タブ)」と、その中に上から並ぶ「部品」として書かれています。**行を足す・消す・書き換えるだけで、アプリがそのとおりに変わります。**

```
## 画面: 体の記録
- 記録: 日付:date, 体重:number, メモ:text
- グラフ: 体重 を 日 ごと

## 画面: BMI
- 計算「BMI」: 身長(cm), 体重(kg) => BMI = round(体重 / (身長/100)^2, 1) ; 判定 = if(BMI < 25, "普通", "肥満")
```

| 部品 | 書き方の例 | すること |
|:---|:---|:---|
| 記録 | `- 記録: 日付:date, 品目, 金額:number` | 項目を決めて記録を付ける(追加・削除・検索・合計・CSV) |
| 集計 | `- 集計: 金額 を 月 ごと` | 記録をまとめて表にする(日・月・年・項目ごと、`件数` も可) |
| グラフ | `- グラフ: 金額 を 品目 ごと` | 記録を棒グラフにする |
| カレンダー | `- カレンダー: 日付` | 記録を月の暦に並べる |
| 計算 | `- 計算: 縦, 横 => 面積 = 縦 * 横` | 入力欄と式から答えを出す(式は自分で書ける) |
| 電卓 | `- 電卓` | 式を打って計算する |
| タイマー / ストップウォッチ | `- タイマー: 3分, 5分` | 数え下ろす / 計る |
| カウンター | `- カウンター: 腕立て, 腹筋` | ＋ − で数える |
| チェックリスト | `- チェックリスト: 筆箱, ノート` | 決まった項目に印を付ける |
| メモ | `- メモ` | 自由に書いて残す |
| クイズ | `- クイズ: 問い \| 正解 \| 誤答 ; …` | 出題して採点する(誤答が無ければ記述式) |
| カード | `- カード: apple \| りんご ; …` | 表と裏をめくって覚える |
| 抽選 / サイコロ | `- 抽選: 大吉, 中吉, 小吉` | 一つ引く |
| 説明 | `- 説明: 文章` | 文章を載せる |
| 橋 | `- 橋` | BadaMostik の橋のプログラムを動かす |

一覧は `bada-gpt make --parts` でも出ます。式には `+ - * / % ^ ( )`、比較、`&& ||`、`if(条件, 真, 偽)`、`round floor ceil abs sqrt min max` が使えます(JavaScript として実行はしません)。部品の名前や式に誤りがあると、どこが違うかを言って止まります。

**作れない要望は、黙って落とさずに知らせます。** 通信(サーバ・同期・共有)、ログイン、カメラ、位置情報、通知、決済、AI による認識・生成、ゲーム・動画・音声は作れません。企画文にそれらがあると、端末の出力・`plan.md`・`README.md`・論文に「作れなかった要望」として書きます。

企画書を直してから作ることもできます。

```
bada-gpt plan 読書記録を付けるアプリ。学生向け。   # ~/kikaku/dokusho/plan.md ができる
vim kikaku/dokusho/plan.md                         # 名前・項目・作者 (論文の著者) を直す
bada-gpt make kikaku/dokusho                       # 全部作る
bada-gpt paper kikaku/dokusho                      # 論文だけ作り直す
open kikaku/dokusho                                # アプリを窓で動かす
open kikaku/dokusho/paper.html                     # 論文を見る (印刷すると PDF)
zip kikaku/dokusho                                 # 一式を zip で保存
```

| できるファイル | 中身 |
|:---|:---|
| `www/index.html` | アプリ本体。一枚の HTML で、通信しない |
| `cordova/config.xml` | **Android の APK** を作る設定(Cordova) |
| `electron/` | **Windows の EXE**(インストーラ・ポータブル)と **Ubuntu の AppImage・deb** を作る設定(Electron) |
| `.github/workflows/build.yml` | 上の三つを GitHub Actions で実際に作る |
| `paper.md` `paper.tex` `paper.html` | **論文**(Markdown / LuaLaTeX / 印刷用 HTML) |
| `plan.md` `README.md` | 企画書と、パッケージの作り方 |

- **できることの範囲。** 作れるのは、上の部品を組み合わせて表せるアプリです(記録だけなら種類 `record`、橋だけなら `bridge`、それ以外は `compose`)。BadaGPT / BadaClaude は決まった手順のプログラムで、企画文から部品を読み取るのは語と書式の照合です。読み違えたら `plan.md` の行を直してください。部品に無い動き(自由な画面の設計、独自の処理)は作れません。
- **APK・EXE・AppImage・deb の実体はこのアプリの中では作れません**(コンパイルが要るため)。作るのはビルドの材料までで、zip の中身を GitHub のリポジトリに置くと Actions がパッケージを作ります(`README.md` に手順)。この一式が本当に通ることは、[ワークフロー](../.github/workflows/badaw9-app-build.yml)が見本の企画から一式を作り、その `build.yml` の手順をそのまま実行して APK・EXE・AppImage・deb をビルドすることで毎回確かめています(Release の `sample-*`)。
- **論文は草稿です。** 検査結果と数値は、生成時にアプリの中核や橋のプログラムを実際に動かして測ったものだけを書きます。背景や考察は雛形で、**参考文献は挙げません**(捏造しないため)。著者が内容を確かめ、先行研究を加えてから使ってください。
- **二人の違い。** BadaGPT は トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答 の手順を見せ、論文は簡潔な構成。BadaClaude は 読む → 前提と不明点 → 構成 → 草稿 → 自己点検 → 改稿 の手順を見せ、論文に「前提と範囲」「限界」の節を立てます。作るアプリとビルド一式は同じです。
- **BadaClaude は Anthropic の Claude そのものではありません。** BadaGPT と同じく、このアプリの中で動く決まった手順のプログラムで、通信もしません。
- Android の APK 版では `zip` の保存が効かないことがあります(その場合は HTML 版をブラウザで開いて使ってください)。

### 窓の操作(w9wm)

メニューは **背景を長押し**(マウスなら右クリック)、または**右下の ≡** で開きます。

| | |
|:---|:---|
| **New** | 画面をなぞって大きさを決めると mlterm が開く(タップなら既定の大きさ) |
| **Reshape** | 窓を選び、なぞって大きさを決め直す |
| **Move** | 窓をつかんで動かす |
| **Delete** | 選んだ窓を閉じる |
| **Hide** | 選んだ窓を隠す(メニューに並び、選ぶと戻る) |
| **一 二 三 四** | 仮想画面を切り替える |

タッチ画面では、端末の下に **Tab / ↑ / ↓ / Ctrl-C / Ctrl-D / Ctrl-L** のキー列が出ます(ソフトキーボードに無いキー)。日本語入力はそのまま使えます。

## ⚠️ 本物との違い(正直な説明)

Android の APK の中では X11 のプログラムを動かせないので、**w9wm・mlterm・GNU bash・Vim そのものは入っていません。** このアプリは同じ使い勝手をアプリの中に実装したものです。

- **w9wm 方式の画面** … 操作体系(帯なし・背景メニュー・New/Reshape/Move/Delete/Hide・仮想画面)を実装。本家に無いもの: 右下の ≡(窓が画面を覆って背景に触れないときの入口)、仮想画面が同じメニューにあること。
- **mlterm 風の端末** … 色つき出力・履歴・補完・日本語入力。画面制御(curses)を使うプログラムは動きません。
- **bash 互換シェル** … 引用、変数、`$(…)`、`* ?`、`| && || ;`、`> >> <`、スクリプト実行、主なコマンド約 45 個。**`if` / `for` / `while` / 関数 / ジョブ制御はありません**(`bash --version` もそう答えます)。
- **vim** … 本文を編集し、`:w` `:q` `:wq` `:x` `:q!` で保存・終了する簡易版。ノーマルモードの操作(`dd` や `hjkl`)はありません。
- **ファイル** … アプリの中の仮想ファイル系(`/home/bada`)で、端末の保存領域に残ります。タブレット本体のファイルには触れません。
- **橋工房の窓** … 中では自動保存が効きません(「保存」「読み込む」でファイルとして出し入れしてください)。

**本物の w9wm + mlterm + bash + vim** が要るときは、起動可能 ISO の [Bada VM Pro OS](../badaos-iso/README.md) を使ってください。そちらには Linux 用の `bada-mostik` が入っています。

一方、**エンジンは本物です。** `bada-mostik` は [Bada 橋](../bada_hashi/README.md) の、`bada-gpt` は [BadaGPT 道場](../bada_gpt_dojo/README.md) の、`bada` は Bada 言語コアのコードを、ビルド時に元のアプリから切り出してそのまま使っています(写しを持たない)。

## 🧪 検査

```
node bada_w9/tools/build.js           # index.html を組み立てる
node bada_w9/tools/w9-test.js         # シェル・ファイル・bada-mostik / bada-gpt / bada・企画→製品  107 項目
node bada_w9/tools/ui-test.js         # 画面 (Chromium / Playwright)  76 項目 (生成したアプリの全部品を実際に操作する)
node bada_w9/tools/kit-sample.js OUT gpt 企画文…   # 企画→製品 の一式を実際のファイルに書き出す
```

画面の検査は、タブレット横 1280×800(タッチ)・縦 800×1280・小画面 360×740・PC 1440×900 で、メニューの各操作、端末、キー列、vim、橋工房の窓、再起動後のファイルを実際に動かして確かめます。

## 構成

| | |
|:---|:---|
| `src/shell.js` | bash 互換シェルと仮想ファイル系(DOM に触らない) |
| `src/kikaku.js` | 企画 → 画面と部品 → アプリ・ビルド一式・論文・zip(DOM に触らない) |
| `src/kumitate.js` | 組み立てたアプリの実行部。生成するアプリにそのまま埋め込まれる(式・集計・暦・出題の中核と、各部品の画面) |
| `src/programs.js` | `bada-mostik` `bada-gpt` `bada-claude` `bada` `vim` `mlterm` `studio` `open` `zip` |
| `src/ui.js` | w9wm 方式のウィンドウマネージャ、端末、起動 |
| `src/app.html` | 画面の骨組みと見た目 |
| `tools/build.js` | 各エンジンを元のアプリから切り出して一枚の HTML に組み立てる |
| `app/` | Android(Cordova)と Windows / Ubuntu(Electron)のラッパー |
