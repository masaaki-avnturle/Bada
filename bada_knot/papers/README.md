# tuplenetwork 論文集 — Penrose 絵記号版

[`masaaki-avnturle/tuplenetwork`](https://github.com/masaaki-avnturle/tuplenetwork) の PDF 44 本
(`pdf/` 27 本、`yamaguchi_framework/` 17 本) について、各論文の主要な式を
**Penrose の絵記号** (箱 = テンソル、線 = 添字、弧 = 縮約、輪 = 微分、∫ = 積分、棒 = 対称化) に描き直した要約版です。
式は全部で 660 個。図と添字の式は Bada 結 ([`../index.html`](../index.html)) のエンジンが描いています。

- **目次**: [`index.html`](index.html)
- **各論文**: `<pdf|yf>-<元の名前>.html` と同名の `.pdf`
- **仕様**: [`spec/`](spec/) — 論文ごとの JSON (原式・ページ番号・絵記号・読み方)

## 作り直す

```sh
node ../tools/penrose-paper.js check spec/*.json        # 絵記号が読めるか検査
node ../tools/penrose-paper.js build spec . --pdf       # HTML と PDF と目次 (PDF には playwright が要る)
```

仕様の 1 式はこういう形です。`lhs` / `rhs` はアプリの `sketch("…")` と同じ文法で、値を入れず記号のまま描かれます。

```json
{ "original": "F = ∫(4|∇u|² + Ru²)dV", "page": 4,
  "lhs": "[F]", "rel": "=", "rhs": "4 (I (d [u] i) (d [u] i) V) + (I [R] [u] [u] V)",
  "reading": "…" }
```

各論文の HTML には仕様が埋め込んであり、[`../appmaker/`](../appmaker/) に落とすと、その論文の式の計算アプリを自動で作れます。

## 読むときの注意

- **要約版です。** 各論文から式を選んで描き直したもので、全文・全式の再現ではありません。式の無い随筆・詩など 4 本 (`antigravity`, `definition_mercy`, `octave74`, `loveletter_from_me`) は要旨だけです。
- **原式は転記です。** `original` は原論文のページから 1 行の Unicode に写したもので、著者独自の記号 (上線つきの積分記号、重ね記号など) は近い字で代えています。式の転記は一部を抜き取りで原論文と照合しましたが、660 個すべてを二重に確認したわけではありません。`yamaguchi_framework/` の論文は多くが文字抽出からの転記で、画像での照合は一部のページだけです。
- **絵にできる範囲に限りがあります。** Penrose の記法は添字の構造を表すものなので、添字を持たない関数の式はスカラーの箱の並びになります。連鎖した等式 `A = B = C` は一部の辺だけを描き、輪や ∫ の中の和は項ごとに分け、塊のまま 1 つの箱にした式もあります。こうした箇所は各式の「読み方」に書いてあります。
- **要旨と節の文は、著者が述べていることの要約です。** 内容の正しさを評価・保証するものではありません。原論文にある個人の私生活に関する記述は要約に入れていません。
- **付録の「Penrose Studio による配置」** (Ξ、Thurston の幾何、ミレニアム分解) は、文のエントロピーとキーワードから付けた点数で、式の内容から導いた結論ではありません。
