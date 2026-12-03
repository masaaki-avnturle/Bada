# BadaMostik — 思念会議の Mostik (橋) に BadaGPT と BadaClaude をつないだアプリ

[Bada 思念会議 (BadaMeeting)](../bada_meeting/) の **Mostik (橋)** に、このリポジトリの 2 つのエンジン [BadaGPT](../bada_gpt/) と [BadaClaude](../bada_claude/) をつなぎました。会議が決定すると、**BadaGPT が見積りと日程を厳密な有理数で検算**し、**BadaClaude が Bada のプログラムで計算し直し**、3 者の値を突き合わせてから、成果物を **Jones 多項式の鍵で封印**して納品します。会議の途中でも、`/gpt` と `/claude` で 2 つのエンジンに相談できます。

どちらのエンジンもアプリの中で動きます。API キーも通信も要りません。単一の HTML で、オフラインで動きます。

> **できないこと**
> - **BadaGPT と BadaClaude は言語モデルではありません。** どちらも決まった計算を実行します。企画からアプリ本体を書くことはできないので、アプリ本体は思念会議と同じく、同梱の雛形 (記録の追加・検索・保存) か、外部の生成 AI (`F10` で API キーを設定) が作ります。
> - **検算が確かめるのは、数値のつじつまです。** 公表された工数・期間・日程が計算式どおりか、期限に収まるか、を確かめます。工数の元の値や計算式そのものが妥当かどうかは、確かめません。
> - **封印は秘密を守るものではありません。** 鍵は公開の組みひも `[1,1,1]` (三葉結び目) から決まります。うっかりした書き換えや壊れたファイルには気づけますが、鍵を知っている人が作り直した証明書は見分けられません。
> - **BadaClaude の知識は、同梱の論文 10 本と方程式 2111 本だけです。** アプリの企画についての質問には「見つかりませんでした」と答えます。
> - 相談 (`/gpt` `/claude`) の答えは、その端末だけに表示されます。会議には送られず、ほかの端末には届きません。
> - 思念会議の「できないこと」(思考を読み取る装置ではない、P2P 網は同じ LAN の中、など) は、そのまま当てはまります。[思念会議の README](../bada_meeting/README.md) をご覧ください。

## つなぎ方 — 橋の上を何が通るか

```
 会議 (企画・エンジニア・プランナー)                         bada_meeting/src
   │ 決定
   ▼
 Mostik: エンジニアの成果物 (アプリ本体・ビルド一式・論文)      bada_meeting/src/mostik.js
   │
   ├─▶ BadaGPT     厳密な有理数で検算 (G1〜G8)                bada_gpt/src/engine.js
   ├─▶ BadaClaude  企画から estimate.bada を作り、              bada_claude/src/engine.js
   │               自分の Bada 処理系で実行
   ▼
 突き合わせ: エンジニアの公表値 / BadaGPT の厳密値 / BadaClaude の値
   │
   ├─▶ 論文に「8. 検算と封印」を追加 → 封印 → BadaClaude の証明ラボ (lab_check_seal) が確認
   ├─▶ 証明書 (各ファイルの SHA-256 と検算の結果) → 封印 → BadaGPT (checkSeal) が確認
   ▼
 納品: ビルド一式 (ZIP) + audit/
```

接続層は [`src/link.js`](src/link.js) の 1 ファイルです。3 つのアプリの `src/` はそのまま取り込み、書き換えていません。

### BadaGPT の検算 (厳密な有理数)

BadaGPT の分数 (BigInt の分子と分母) で計算し直します。公表値は小数 1 桁なので、厳密値との差が 1/20 以下なら「一致」とします。

| 番号 | 項目 | 確かめること |
|:--|:--|:--|
| G1 | 実装工数 | Σ 機能の工数 × (1 + 0.35 × (対応環境の数 − 1)) |
| G2 | 合計の工数 | 実装 × 8/5 (要件定義 15%・設計 15%・試験 25%・公開準備 5% を加える) |
| G3 | 期間 | 合計 ÷ 人数。見積りと日程で同じ値か |
| G4 | 工程ごとの期間 | 実装 × 比率 ÷ 人数 |
| G5 | 日程の積み上げ | 各工程の終わりが順に並び、最後が全体の期間に等しい |
| G6 | 期限 | 全体の期間 ≤ 期限 |
| G7 | 初版の範囲 | 初版と次期に重なりが無く、最重要の機能が初版に残っている |
| G8 | アプリ本体 | 完結した HTML か、外部の資源や通信を使っていないか、初版の機能の名前があるか、スクリプトの構文 (Mostik の `verifyApp`) |

例 (`スマホ向けの予約アプリを 3 か月で作りたい`): 実装工数は `11 × 27/20 = 297/20 (= 14.85)` 人週で、公表値 14.9 と一致。

外部の生成 AI が作ったアプリ本体も G8 に通します。不一致があっても納品は止めません。証明書に `"verdict": "inconsistent"` と残し、成果物の欄に「不一致あり」と表示します。

### BadaClaude の再計算 (Bada)

企画の値から Bada のプログラムを作り、BadaClaude の Bada 処理系で実行します。作ったプログラムは成果物の `audit/estimate.bada` に入り、BadaClaude の「Bada エディタ」に貼ると同じ結果になります。

```
weeks := [2, 2.5, 1, 2.5, 3]      # 初版の機能の実装工数 (人週)
platforms := 2      # 対応環境の数
team := 2      # 人数
ratios := [0.15, 0.15, 1, 0.25, 0.05]      # 要件定義・設計・実装・試験・公開準備 (実装に対する比)

fn r1(x) { return round(x * 10) / 10 }

impl := sum(weeks) * (1 + 0.35 * (platforms - 1))
total := impl * sum(ratios)
print(json({impl: r1(impl), person_weeks: r1(total), calendar_weeks: r1(total / team), phases: map(ratios, |r| r1(impl * r / team))}))
```

### 成果物に加わるもの

| ファイル | 中身 |
|:--|:--|
| `audit/audit.md` | 検算の報告: G1〜G8 の結果と、3 者の値の表 |
| `audit/estimate.bada` | BadaClaude が実行した Bada のプログラム |
| `audit/certificate.json` | 証明書: 検算の結果、各ファイルの SHA-256、論文の封印。全体を Jones 多項式の鍵で封印 |
| `paper/paper.md` `paper/paper.tex` | 「検算と封印」の節を追加 |

- 封印に乱数を使わないので、同じ会議なら**どの端末でも同じ ZIP** になります (思念会議と同じ性質)。
- ほかの端末が zone:// から成果物を受け取ったときも、封印とハッシュを確かめて、結果を成果物の欄に表示します。書き換えられたファイルがあれば、その名前を表示します。

## 相談 — `/gpt`・`/claude`・`/mostik`

発言欄に打つと、その端末で実行して答えを表示します (思念会議のプラグインの命令と同じ仕組み)。

| 命令 | 動作 |
|:--|:--|
| `/gpt 検算` | 決定した見積りと日程の検算を、厳密値と Bada のプログラムつきで表示 |
| `/gpt リーマン予想を高さ 100 まで調べて` `/gpt ζ(2)` `/gpt ヘルプ` | BadaGPT の対話層にそのまま渡す |
| `/gpt Σ k^2 = n(n+1)(2n+1)/5` | 帰納法で判定。誤っていれば反例を示し、正しい式に直して証明 |
| `/claude 論文を作成して` `/claude rust でコードを生成して` | **直前に `/gpt` で扱った Σ の等式が、橋を渡って BadaClaude の証明ラボに届きます。** その論文 (Markdown と LaTeX) や、8 言語のソースコードを作ります |
| `/claude file paper.tex` | 直前に作ったファイルの中身を表示 |
| `/claude 計算 zeta(2)` `/claude ベル状態を作って` `/claude ゼータ関数とベータ関数の関係は?` | BadaClaude の頭脳 (`brain.bada`) にそのまま渡す |
| `/mostik` | つないであるエンジンの状態と、この会議の検算の結果 |

- BadaClaude の頭脳は、初めての `/claude` で起動します (知識ベースの索引づけ。1 秒かかりません)。
- 会議が決定すると、決定の発言に検算の結果が注記として付き、「議事録を保存」で書き出す議事録に検算の節が入ります。
- `F10` の画面の上に、つないである 2 つのエンジンの説明があります。その下は思念会議と同じ、外部の生成 AI の設定です。

会議の進め方、入力 (キーボード・電鍵・ポインタ)、思念波、P2P 網、音響電信、プラグインは、思念会議と同じです。

## 📥 ダウンロード (GitHub Actions)

1. リポジトリの **Actions** タブで **BadaMostik app build** を開きます
2. 最新の成功した実行を開き、ページ下部の **Artifacts** からダウンロードします

| アーティファクト | 中身 | 対象 |
|:--|:--|:--|
| `badamostik-android` | `bada-mostik-debug.apk` | Android 7.0 以上 |
| `badamostik-windows` | `BadaMostik-*-x64.exe` (インストーラ) / `BadaMostik-*-portable.exe` | Windows 10 / 11 (x64) |
| `badamostik-linux` | `BadaMostik-*-x86_64.AppImage` / `BadaMostik-*-amd64.deb` | Ubuntu (x64) |
| `badamostik-audited-kit` | CI が会議を開いて作った、検算つきのビルド一式 (ZIP) | — |

ブラウザ版は [`index.html`](index.html) を保存して、ダブルクリックで開きます。APK はデバッグ署名、EXE はコード署名なしです。

ビルドは [`badamostik-app-build.yml`](../.github/workflows/badamostik-app-build.yml) が、`bada_mostik/` と 3 つのアプリの `src/` への push、`badamostik-v*` タグ、手動実行で行います。**このワークフローは、まだ一度も実行していません** (APK・EXE・AppImage / deb が実際にできるかは未確認です。設定は思念会議のワークフローと同じ手順です)。

## 🧪 テストとビルド

```sh
node bada_mostik/tools/build.js              # 3 つのアプリの src/ と link.js から index.html を作り直す
node bada_mostik/tools/test.js               # 単体テスト 62 項目
node bada_mostik/tools/e2e-test.js           # 実ブラウザ 22 項目 (Playwright と Chromium が必要。CI では実行しない)
node bada_mostik/tools/make-kit.js 出力先 "議題"   # 検算つきの成果物をコマンドラインで作る
```

- `test.js` は、5 つの議題と無作為の企画 150 件で 3 者の値が合うこと、数値を書き換えると該当する項目 (G1〜G7) だけが不一致になること、成果物の改変 (アプリ本体・論文・証明書・余分なファイル) に気づくこと、封印が BadaGPT の `checkSeal` と BadaClaude の証明ラボの両方で確かめられること、同じ会議から同じ ZIP ができること、`/gpt` から `/claude` への主張の引き継ぎ、配布する HTML が読み込めて同じ結果を出すことを確かめます。
- `e2e-test.js` は、実ブラウザで、会議から納品までの画面の表示、保存、3 つの命令、納品されたアプリ本体が開いて使えること、思念波での会議でも検算と封印が合うことを確かめます。

**確かめていないこと**: 複数の端末をつないだ P2P 網での成果物の受け取り (受け取った側の確認は、単体テストで同じ関数を通して確かめています)。外部の生成 AI との実際の通信。Android・Windows の実機での動作。

## 📁 構成

```
bada_mostik/
├── index.html          # アプリ本体 (build.js の出力)
├── src/link.js         # 接続層: 検算・再計算・突き合わせ・封印・成果物・相談の窓口
├── tools/build.js      # 組み立て。思念会議の画面 (bada_meeting/src/ui.html) に差分を当てる
├── tools/test.js       # 単体テスト
├── tools/e2e-test.js   # 実ブラウザでの確認
├── tools/make-kit.js   # 検算つきの成果物をコマンドラインで作る
└── app/                # cordova (APK) / electron (EXE・AppImage・deb)
```

画面は思念会議のものをそのまま使い、`build.js` が 10 か所の差分 (題名、プラグインの登録、成果物を検算に通す、表示と保存ボタン、`F10` の説明など) を当てます。差分は「元の画面にその文字列がちょうど決まった回数ある」ことを確かめてから当てるので、思念会議の画面が変わって当てられなくなったときは、ビルドがそこで止まります。

`bada_meeting/`・`bada_gpt/`・`bada_claude/` は、ブランチ `ccr-e61c5e11-eniu0d` にあったものを、変更せずにこのブランチへ持ってきたものです。
