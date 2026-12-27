# Bada Penrose Studio

ペンローズの絵記号 (箱と線の図式) を、**Bada 言語で書いた PenroseStudio** で計算するアプリです。
Android・Windows 10 / 11・Ubuntu で動きます。通信はしません。

## ダウンロード

[Releases](https://github.com/masaaki-avnturle/Bada/releases) の、`badapenrosestudio-v…` という名前の版から取れます。

| ファイル | 対象 |
|---|---|
| `bada-penrose-studio-debug.apk` | Android (7.0 以上) |
| `BadaPenroseStudio-<版>-x64.exe` | Windows 10 / 11 (インストーラー) |
| `BadaPenroseStudio-<版>-portable.exe` | Windows 10 / 11 (インストール不要) |
| `BadaPenroseStudio-<版>-amd64.deb` | Ubuntu (`sudo apt install ./BadaPenroseStudio-…-amd64.deb`) |
| `BadaPenroseStudio-<版>-x86_64.AppImage` | Ubuntu (`chmod +x` して実行) |

- Android は、「提供元不明のアプリ」の許可が要ります。署名の鍵 (Secrets) を登録していないあいだは、版を上げるたびに、前の版をアンインストールしてから入れます。
- Windows は、発行元の証明書を付けていないので、初回に SmartScreen の確認が出ます (「詳細情報」→「実行」)。
- ブラウザだけで使うときは、[`index.html`](index.html) を保存して開きます (1 つのファイルで完結)。

## 中身

bada_ruby にある、Bada 言語の原本を、書き換えずにそのまま入れて、アプリの中の Bada 言語の処理系で実行します。

| 原本のファイル | 中身 |
|---|---|
| `bada_ruby/bada/lib/engines.bada` | `Engines.penrose(drawing)` — 絵記号を計算する |
| `bada_ruby/bada/lib/core.bada`・`manifold.bada` | 土台のライブラリ |
| `bada_ruby/bada/app/unknown_engine.bada` | アプリ本体 (多様体の量 → 情報生成 → 証明 → 大脳基底核 → 絵記号) |

| 画面 | できること |
|---|---|
| 図式 | 絵記号を書くと、図を描く。Bada で計算 (添字の式)・数値の計算・論文・Ruby のプログラム・自動解答・絵記号の一覧 |
| Bada のプログラム | Bada 言語のプログラムを書いて実行する (`import`・`def`・`let`・`if`・`while`・`print`) |
| アプリ本体 | 質問を入れて、原本の `unknown_engine.bada` を実行する |
| 原本のソース | 入っている `.bada` を見る |

計算の部品 (`penrose.js`・`studio.js`・`yamaguchi.js`・`badalang.js`・`prover.js`) は、[`bada_mostik/src`](../bada_mostik/src) のものを、ビルドのときに取り込みます (写しは持ちません)。

## 絵記号の書き方

```
i-[A]-[B]-j        行列の積 (i と j が自由添字、A と B の間の線が縮約)
[A]-[B]            内積
(D A m) ∇   (d A m) ∂   (I m) ∫   S{i j} 対称化   A{i j} 反対称化
```

箱の値は、1 行に 1 つ、`A=[[1,2],[3,4]]` のように書きます。

## 確かめたこと

- Bada 言語のプログラム 17 本で、出力が、原本の Ruby の処理系と 1 文字ずつ同じ。
- 図式 10 通りの計算、論文・プログラム・自動解答 6 通り、絵記号の一覧が、原本と同じ。
- 単体テスト 9 項目 (`node tools/test.js`)、実際のブラウザでの操作 25 項目 (`node tools/e2e-test.js`。PC とスマートフォンの画面の大きさ)。
- **実機 (Android・Windows・Ubuntu) に入れての動作は、確かめていません。** 確かめたのは、ブラウザ (Chromium) での動作と、ビルドの成功までです。

## 正直な範囲

- **Bada 版 (`Engines.penrose`) が出すのは、添字の式までです。** 原本がそうなっています。数値・論文・プログラムは、同じ図式を、JavaScript に移した PenroseStudio で計算しています。
- **Bada 言語の処理系は、原本の 4 つのファイルで使う文法だけの、小さなものです。** 指令オブジェクト (`<-`・`-<`・`>-` の方言)、配列と辞書、`loop`、外部の言語の `import` は使えません。
- **論文は、図式と数値を、原本の雛形に埋めたものです。** 新しい定理や証明は含みません。
- **アプリ本体の「証明」は、型どおりの命題です。** 本物の未解決問題を解くものではありません。「大脳基底核」は、数個の式の模型で、本物の脳の再現ではありません。
- **情報生成エンジンは、種を決めて動かします。** 原本は、実行のたびに違う乱数を使うので、その部分の文は、原本と同じにはなりません。
- 図は、箱を横に並べて描きます。絵記号で縦に書いても、図では横に並びます (つながり方は同じです)。

## 作り直す

```
node bada_penrose_studio/tools/build.js     # index.html を作る
node bada_penrose_studio/tools/test.js
node bada_penrose_studio/tools/e2e-test.js
```

公開する (Releases に置く) ときは、[`release.txt`](release.txt) に版の名前 (`badapenrosestudio-v1.0.0` の形) を書いて push します。

APK・EXE・AppImage / deb は、[`.github/workflows/badapenrose-app-build.yml`](../.github/workflows/badapenrose-app-build.yml) が作ります。
