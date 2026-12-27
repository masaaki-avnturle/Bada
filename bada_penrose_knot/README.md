# Bada Penrose Knot

**結び目の Jones 多項式**を、Bada 言語で書いた **Bada knot** で計算し、同じ結び目を **Penrose の図式 (テンソルの縮約)** でも計算して、2 つが合うことを確かめるアプリです。
Bada Penrose Studio の画面も、全部入っています。Android・Windows 10 / 11・Ubuntu で動きます。通信はしません。

## ダウンロード

[Releases](https://github.com/masaaki-avnturle/Bada/releases) の、`badapenroseknot-v…` という名前の版から取れます。

| ファイル | 対象 |
|---|---|
| `bada-penrose-knot-debug.apk` | Android (7.0 以上) |
| `BadaPenroseKnot-<版>-x64.exe` | Windows 10 / 11 (インストーラー) |
| `BadaPenroseKnot-<版>-portable.exe` | Windows 10 / 11 (インストール不要) |
| `BadaPenroseKnot-<版>-amd64.deb` | Ubuntu (`sudo apt install ./BadaPenroseKnot-…-amd64.deb`) |
| `BadaPenroseKnot-<版>-x86_64.AppImage` | Ubuntu (`chmod +x` して実行) |

- Android は、「提供元不明のアプリ」の許可が要ります。署名の鍵 (Secrets) を登録していないあいだは、版を上げるたびに、前の版をアンインストールしてから入れます。
- Windows は、発行元の証明書を付けていないので、初回に SmartScreen の確認が出ます (「詳細情報」→「実行」)。
- ブラウザだけで使うときは、[`index.html`](index.html) を保存して開きます (1 つのファイルで完結)。

## 組み合わせたもの

| | 原本 | このアプリでの役 |
|---|---|---|
| **Bada knot** | [`bada_webos/apps/lib/jones.bada`](../bada_webos/apps/lib/jones.bada)・[`laurent.bada`](../bada_webos/apps/lib/laurent.bada) — Bada 言語で書いた、Kauffman の括弧式と Jones 多項式 | 原本のまま実行して、多項式 ⟨L⟩ と V(t) を出す |
| **Penrose Studio** | BadaMostik の PenroseStudio ([`bada_mostik/src/penrose.js`](../bada_mostik/src/penrose.js)) と、[Bada Penrose Studio](../bada_penrose_studio) | 同じ結び目を、箱と線の図式にして、縮約で数を出す |

「Bada knot」という名前のアプリは、リポジトリにありませんでした。Bada 言語で結び目を計算している `jones.bada` を、それにあたるものとして使っています。

### 組み合わせ方

組みひもの交点 1 つを、足 4 本の箱にします。上と下をつないで閉じる線には、足 2 本の箱を置きます。

```
X = A·(まっすぐ) + A⁻¹·(カップ・キャップ)      正の交点
Y = A⁻¹·(まっすぐ) + A·(カップ・キャップ)      負の交点
キャップ M = [[0, −A²], [1, 0]]   カップ N = M⁻¹   閉じる線の箱 U = N·Mᵀ
```

全部の線を縮約した数は、括弧式 ⟨L⟩ に、輪 1 つぶんの値 d = −A² − A⁻² を掛けたものになります。アプリは、A に数を入れて、
**Penrose の縮約の値** と **Bada knot の ⟨L⟩(A) × d** を並べ、合っているかを表示します。

例: 三葉結び目 `1 1 1` → `U1_{k7 k1} U2_{k8 k2} X1_{k1 k2 k3 k4} X2_{k3 k4 k5 k6} X3_{k5 k6 k7 k8} → R_{}`

## 画面

| 画面 | できること |
|---|---|
| 結び目 | 組みひもの言葉 (`1 1 1` など) を入れると、図を描き、① Bada knot、② Penrose の図式、③ 2 つの比較を出す |
| Bada knot のプログラム | `#include jones.bada` で原本を読む Bada のプログラムを、書いて実行する |
| Penrose の図式・Penrose の Bada・アプリ本体 | Bada Penrose Studio と同じ |
| 原本のソース | `jones.bada`・`laurent.bada` と、Penrose の `.bada` を見る |

## 確かめたこと

- 組みひも 16 通りで、ひもの数・ねじれ数・括弧式・V(t)・`jones_show` の出力が、原本の Bada 処理系 (bada_silent_vim) と 1 文字ずつ同じ。括弧式は、Python の参照実装 (jones_quantum_crypto) とも同じ。
- 組みひも 16 通り × A の値 3 通り = 48 通りで、Penrose の縮約の値が、Bada knot の値と一致。
- 同じ結び目になる変形 (交点の打ち消し、組みひもの関係式、ひもを 1 本足す、共役) で、V(t) が変わらない。
- 単体テスト 12 項目 (`node tools/test.js`)、実際のブラウザでの操作 31 項目 (`node tools/e2e-test.js`)。
- **実機 (Android・Windows・Ubuntu) に入れての動作は、確かめていません。**

## 正直な範囲

- **この組み合わせ方は、このアプリのために決めたものです。** 括弧式をテンソルで表す、よく知られた方法ですが、原本のリポジトリにあったものではありません。
- **結び目は、「組みひもを閉じた形」で入れます。** 交点は 12 個まで、ひもは 8 本までです。絵から結び目を読み取ることは、できません。
- **Penrose の縮約は、線が 17 本までです** (交点 2 つにつき線 4 本、ひも 1 本につき 1 本)。それより大きいと、Bada knot の結果だけが出ます。
- **Penrose の縮約は、A に数を 1 つ入れたときの値です。** 多項式そのものを出すのは、Bada knot の側です。
- **輪が偶数個の絡み目では、原本の `jones_show` の指数は、正しくありません** (整数に切り捨てるため)。このアプリは、切り捨てない形も並べて出し、そのことを表示します。
- **Jones 多項式が同じでも、同じ結び目とは限りません。** このアプリは、結び目が同じかどうかを判定しません。
- 組みひもの図は、模式図です。交点の上下の向きの約束は、原本の `jones.bada` の符号の扱いに合わせた、このアプリの描き方です。
- Bada knot の処理系は、`jones.bada` と `laurent.bada` で使う文法だけの、小さなものです。タプル空間 (`Omega::DATABASE`)、`repeat`、パイプの演算子は使えません。

## 作り直す

```
python3 bada_penrose_knot/tools/make-knot-ref.py > bada_penrose_knot/tools/knot-ref.json   # 原本の処理系での参照値
node bada_penrose_knot/tools/build.js     # index.html を作る
node bada_penrose_knot/tools/test.js
node bada_penrose_knot/tools/e2e-test.js
```

公開する (Releases に置く) ときは、[`release.txt`](release.txt) に版の名前 (`badapenroseknot-v1.0.0` の形) を書いて push します。
APK・EXE・AppImage / deb は、[`.github/workflows/badapenroseknot-app-build.yml`](../.github/workflows/badapenroseknot-app-build.yml) が作ります。
