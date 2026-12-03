# 🪟 Bada w9 — 画面全体が w9wm、mlterm 風端末の bash から BadaMostik を起動する

**タブレットの画面そのものが w9wm 方式のデスクトップになるアプリ。** 窓に題名の帯は無く、タスクバーも無い。背景のメニューから New を選ぶと **mlterm 風の端末**が開き、その中で **bash 互換シェル**が動く。そこから `bada-mostik`(文字を介さない機械間交信 = Bada 橋)、`bada-gpt`(BadaGPT)、`bada`(量子プログラミング言語 Bada)、`vim`、`studio`(Bada 橋工房)を起動する。依存ゼロ・単一 HTML・オフライン動作。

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
bada bada/lang/hello.bada        # 量子プログラミング言語 Bada
studio                           # Bada 橋工房を窓で開く
mlterm -e bada-mostik            # 別の端末で起動
help                             # コマンドの一覧
```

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
node bada_w9/tools/w9-test.js         # シェル・ファイル・bada-mostik / bada-gpt / bada  57 項目
node bada_w9/tools/ui-test.js         # 画面 (Chromium / Playwright)  41 項目
```

画面の検査は、タブレット横 1280×800(タッチ)・縦 800×1280・小画面 360×740・PC 1440×900 で、メニューの各操作、端末、キー列、vim、橋工房の窓、再起動後のファイルを実際に動かして確かめます。

## 構成

| | |
|:---|:---|
| `src/shell.js` | bash 互換シェルと仮想ファイル系(DOM に触らない) |
| `src/programs.js` | `bada-mostik` `bada-gpt` `bada` `vim` `mlterm` `studio` |
| `src/ui.js` | w9wm 方式のウィンドウマネージャ、端末、起動 |
| `src/app.html` | 画面の骨組みと見た目 |
| `tools/build.js` | 各エンジンを元のアプリから切り出して一枚の HTML に組み立てる |
| `app/` | Android(Cordova)と Windows / Ubuntu(Electron)のラッパー |
