# BadaMostik — 思念会議の Mostik (橋) に BadaGPT・BadaClaude・未知事前エンジンをつないだアプリ

[Bada 思念会議 (BadaMeeting)](../bada_meeting/) の **Mostik (橋)** に、このリポジトリの 3 つのエンジン [BadaGPT](../bada_gpt/)・[BadaClaude](../bada_claude/)・**未知事前エンジン** (最新版 1.2.0) をつなぎました。会議で企画が決まると、**BadaClaude が Bada の生成プログラムでアプリ本体を作り**、**BadaGPT が APK・EXE・Ubuntu 向けのビルド一式を検査**し、論文を付けます。あわせて、**BadaGPT が見積りと日程を厳密な有理数で検算**し、**BadaClaude が Bada のプログラムで計算し直し**、3 者の値を突き合わせ、**未知事前エンジンが BadaGPT の厳密値を命題として判定し直し**てから、成果物を **Jones 多項式の鍵で封印**して納品します。会議の途中でも、`/gpt`・`/claude`・`/prior` でエンジンに相談できます。

どのエンジンもアプリの中で動きます。API キーも通信も要りません。単一の HTML で、オフラインで動きます。

> **できないこと**
> - **BadaGPT・BadaClaude・未知事前エンジンは言語モデルではありません。** どれも決まった計算を実行します。BadaClaude が作るアプリ本体は、決まった生成プログラム ([`src/maker.bada`](src/maker.bada)) の出力です。企画ごとに変わるのは、題名・データの種類・機能の一覧と工数・日程・リスクで、画面の構成と動作はどの企画でも同じです。**企画に書かれた機能そのもの (通知、決済、地図など) は実装しません。** できるのは、その機能に関する記録と進み具合、日程を管理する道具です。自由にコードを書かせたい場合は、外部の生成 AI (`F10` で API キーを設定) を使います。
> - **APK・EXE・AppImage / deb は、アプリの中では出来ません。** アプリが作るのはビルド一式 (設定とワークフロー) までで、実際のパッケージは GitHub Actions が作ります ([企画からパッケージまで](#-企画からパッケージまで-github-actions))。APK はデバッグ署名、EXE はコード署名なしです。
> - **検算が確かめるのは、数値のつじつまです。** 公表された工数・期間・日程が計算式どおりか、期限に収まるか、を確かめます。工数の元の値や計算式そのものが妥当かどうかは、確かめません。
> - **封印は秘密を守るものではありません。** 鍵は公開の組みひも `[1,1,1]` (三葉結び目) から決まります。うっかりした書き換えや壊れたファイルには気づけますが、鍵を知っている人が作り直した証明書は見分けられません。
> - **BadaClaude の知識は、同梱の論文 10 本と方程式 2111 本だけです。** アプリの企画についての質問には「見つかりませんでした」と答えます。
> - **未知事前エンジンが判定できる命題は 4 つの型だけです** (多項式の和・整除性・多項式の恒等式・有限の範囲のコラッツ)。それ以外は「不明」と答えます。リーマン予想のような未解決問題は判定しません。見積りの検算では、厳密値が式どおりかどうかを判定します。小数 1 桁への丸めは命題の型に無いので、BadaGPT だけが確かめます。
> - 相談 (`/gpt` `/claude` `/prior`) の答えは、その端末だけに表示されます。会議には送られず、ほかの端末には届きません。
> - 思念会議の「できないこと」(思考を読み取る装置ではない、P2P 網は同じ LAN の中、など) は、そのまま当てはまります。[思念会議の README](../bada_meeting/README.md) をご覧ください。

## つなぎ方 — 橋の上を何が通るか

```
 会議 (企画・エンジニア・プランナー)                         bada_meeting/src
   │ 決定
   ▼
 製作:
   ├─▶ BadaClaude  maker.bada を自分の Bada 処理系で実行して     src/maker.bada
   │               アプリ本体 (単一の HTML) を作る              bada_claude/src/engine.js
   ├─▶ Mostik      ビルド一式 (APK・EXE・Ubuntu) と論文の形      bada_meeting/src/mostik.js
   ├─▶ BadaGPT     ビルド一式がそろっているかを検査 (G9)
   │
   ├─▶ BadaGPT     厳密な有理数で検算 (G1〜G9)                bada_gpt/src/engine.js
   ├─▶ BadaClaude  企画から estimate.bada を作り、              bada_claude/src/engine.js
   │               自分の Bada 処理系で実行
   ▼
 突き合わせ: エンジニアの公表値 / BadaGPT の厳密値 / BadaClaude の値
   │
   ├─▶ 未知事前エンジン  厳密値を命題 P1〜P3 にして二進のフレームで渡す   vendor/unknown_prior_engine.js
   │                     → 自分で式を展開して 証明 / 反証 / 不明
   ├─▶ 論文に「8. 製作・検算・封印」を追加 → 封印 → BadaClaude の証明ラボ (lab_check_seal) が確認
   ├─▶ 証明書 (各ファイルの SHA-256 と検算の結果) → 封印 → BadaGPT (checkSeal) が確認
   ▼
 納品: ビルド一式 (ZIP) + audit/
```

接続層は [`src/link.js`](src/link.js) です。生成プログラムは [`src/maker.bada`](src/maker.bada)、作るアプリの決まった部分 (見た目と動作) は [`src/app_runtime.css`](src/app_runtime.css)・[`src/app_runtime.js`](src/app_runtime.js) です。3 つのアプリの `src/` と未知事前エンジンはそのまま取り込み、書き換えていません。

### 製作 — 企画が決まったあと

| 作るもの | 受け持ち | 中身 |
|:--|:--|:--|
| アプリ本体 `index.html` | **BadaClaude** | `maker.bada` (Bada のプログラム) を BadaClaude の Bada 処理系で実行して作る、単一の HTML。画面は 4 つ: **記録** (データの種類ごとに追加・検索・済み・削除)、**機能** (初版の機能の進み具合を 未着手 → 作業中 → 完了。進捗は工数で重み付け)、**日程** (開始日を入れると各工程の終わりの日付。リスクと対策)、**書き出し** (JSON の書き出し・読み込み)。記録は端末の中 (`localStorage`) に保存。通信しない |
| ビルド一式 | Mostik の形を **BadaGPT** が検査 | `app/cordova/config.xml` (APK)、`app/electron/` (Windows の EXE: NSIS / portable、Ubuntu の AppImage / deb)、`.github/workflows/build.yml` (3 つのジョブ)。G9 で、ファイルがそろうこと、アプリの ID が APK と EXE で同じこと、出力の形式、ワークフローのジョブを確かめる |
| 論文 `paper/paper.md` `paper.tex` | Mostik の論文 + 接続層 | 「8. 製作・検算・封印」に、誰が何を作り、何を確かめたかを書く。BadaGPT の鍵で封印し、BadaClaude の証明ラボが確かめる |

- 作ったアプリ本体は Mostik の検査 (`verifyApp`) に通します。通らなければ、思念会議の同梱の雛形に戻します (論文にその旨が残ります)。
- 外部の生成 AI を設定してあり、その出力が検査に通った場合は、そちらを使います (BadaClaude は作りません)。
- 企画の文字列 (題名や機能の名前) は、HTML とスクリプトの両方でエスケープします。
- 同じ企画からは、いつも同じアプリ本体が出来ます。実行した生成プログラムは `audit/maker.bada` として成果物に入ります。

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
| G9 | ビルド一式 | APK・EXE・Ubuntu 向けの設定とワークフローがそろい、アプリの ID と出力の形式が食い違っていないか |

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

### 未知事前エンジンの判定 (命題)

未知事前エンジンは、命題を想像する部分と、それが正しいかを厳密な計算で決める部分を分けた検証器です。元は Ruby 版 ([`bada_ruby/lib/bada/prover/`](../bada_ruby/lib/bada/prover/)) で、ここに取り込んだのは最新の JavaScript 版 1.2.0 です (ブランチ `ccr-83ad3405-q0v6wr` の `bada_claude/engine.js`。出どころは [`vendor/ORIGIN.md`](vendor/ORIGIN.md))。

BadaGPT が出した厳密値を、「式 = 値」の命題 (有理数の恒等式) に直して渡します。エンジンは左辺を自分で展開して、係数を比べます。

| 番号 | 命題の例 | 判定 |
|:--|:--|:--|
| P1 実装工数 | `(2 + 5/2 + 1 + 5/2 + 3) * (1 + 7/20 * 1) = 297/20` | ∎ 証明 |
| P2 合計の工数 | `297/20 * (3/20 + 3/20 + 1 + 1/4 + 1/20) = 594/25` | ∎ 証明 |
| P3 期間 | `594/25 / 2 = 297/25` | ∎ 証明 |

- 命題は文章でなく、エンジンの**二進のフレーム** (1 件 20 バイトほど) で渡ります。送り手は「証明」と主張して送り、受け手はその主張を信用せずに判定し直します (1.2.0 の交信の仕組み)。
- BadaGPT とは別に書かれた有理数の計算なので、BadaGPT の厳密値が違っていれば「反証」になります (テストで、値を 1 だけずらして確かめています)。
- 1 件でも証明されなければ、証明書は `"verdict": "inconsistent"` になります。

### 成果物に加わるもの

| ファイル | 中身 |
|:--|:--|
| `audit/audit.md` | 検算の報告: G1〜G9 の結果、3 者の値の表、未知事前エンジンの判定 P1〜P3 |
| `audit/estimate.bada` | BadaClaude が実行した Bada のプログラム |
| `audit/maker.bada` | BadaClaude が実行した生成プログラム (BadaClaude がアプリ本体を作ったとき) |
| `audit/certificate.json` | 証明書: 検算の結果、未知事前エンジンの判定、各ファイルの SHA-256、論文の封印。全体を Jones 多項式の鍵で封印 |
| `paper/paper.md` `paper/paper.tex` | 「製作・検算・封印」の節を追加 |

- 封印に乱数を使わないので、同じ会議なら**どの端末でも同じ ZIP** になります (思念会議と同じ性質)。
- ほかの端末が zone:// から成果物を受け取ったときも、封印とハッシュを確かめて、結果を成果物の欄に表示します。書き換えられたファイルがあれば、その名前を表示します。

## 相談 — `/gpt`・`/claude`・`/prior`・`/mostik`

発言欄に打つと、その端末で実行して答えを表示します (思念会議のプラグインの命令と同じ仕組み)。

| 命令 | 動作 |
|:--|:--|
| `/gpt 検算` | 決定した見積りと日程の検算を、厳密値と Bada のプログラムつきで表示 |
| `/gpt リーマン予想を高さ 100 まで調べて` `/gpt ζ(2)` `/gpt ヘルプ` | BadaGPT の対話層にそのまま渡す |
| `/gpt Σ k^2 = n(n+1)(2n+1)/5` | 帰納法で判定。誤っていれば反例を示し、正しい式に直して証明 |
| `/claude 論文を作成して` `/claude rust でコードを生成して` | **直前に `/gpt` で扱った Σ の等式が、橋を渡って BadaClaude の証明ラボに届きます。** その論文 (Markdown と LaTeX) や、8 言語のソースコードを作ります |
| `/claude file paper.tex` | 直前に作ったファイルの中身を表示 |
| `/claude 計算 zeta(2)` `/claude ベル状態を作って` `/claude ゼータ関数とベータ関数の関係は?` | BadaClaude の頭脳 (`brain.bada`) にそのまま渡す |
| `/prior 6 \| n^3 - n` `/prior sum(k=1..n, 2k-1) = n^2` `/prior (x+1)^2 = x^2 + 2x + 1` `/prior collatz(1..1000)` | 未知事前エンジンが 証明 / 反証 / 不明 を判定。反証には反例を、誤った和には正しい閉形式を示す |
| `/prior 想像` | 命題を想像して (真偽を混ぜる)、検証器で判定する |
| `/prior 交信` | 想像した命題を二進のフレームで送り、受け手が判定し直す。偽の主張は「不一致」になる |
| `/prior zeta(2)` `/prior zeros(0..50)` `/prior grover(8, 77)` | エンジンのプラグイン (リーマンゼータ・擬似量子コンピューター) |
| `/mostik` | つないであるエンジンの状態と、この会議の検算の結果 |

- BadaClaude の頭脳は、初めての `/claude` で起動します (知識ベースの索引づけ。1 秒かかりません)。
- 会議が決定すると、決定の発言に検算の結果が注記として付き、「議事録を保存」で書き出す議事録に検算の節が入ります。
- `F10` の画面の上に、つないである 3 つのエンジンの説明があります。その下は思念会議と同じ、外部の生成 AI の設定です。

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

ビルドは [`badamostik-app-build.yml`](../.github/workflows/badamostik-app-build.yml) が、`bada_mostik/` と 3 つのアプリの `src/` への push、`badamostik-v*` タグ、手動実行で行います。このワークフローは実行して、4 つのジョブがすべて成功することを確かめました (APK・EXE・AppImage / deb が出来ます)。実機での起動は確かめていません。

## 🏭 企画からパッケージまで (GitHub Actions)

議題を入れると、会議 → 製作 → 実際のパッケージまでを通しで行うワークフロー [`badamostik-produce.yml`](../.github/workflows/badamostik-produce.yml) があります。

1. リポジトリの **Actions** タブで **BadaMostik produce** を開き、**Run workflow** を押して議題を入れます (例: `スマホ向けの予約アプリを 3か月で作りたい`)
2. 終わったら、ページ下部の **Artifacts** からダウンロードします

| アーティファクト | 中身 |
|:--|:--|
| `produced-android` | 企画のアプリの APK (デバッグ署名) |
| `produced-windows` | 企画のアプリの EXE (インストーラ / ポータブル。コード署名なし) |
| `produced-linux` | 企画のアプリの AppImage / deb |
| `produced-paper` | 論文 (Markdown / LaTeX)、検算の報告、証明書 |
| `produced-kit` | ビルド一式のすべて (アプリ本体・設定・論文・audit) |

アプリの画面から作った ZIP を使う場合は、ZIP を展開して自分のリポジトリに push すると、中の `.github/workflows/build.yml` が同じ 3 つをビルドします。

**確かめたこと / 確かめていないこと**: 作ったビルド一式から、開発環境 (Linux) で `npm install` と `npm run dist:linux` を実行し、AppImage (約 107 MB) と deb (約 74 MB) が出来ることを確かめました。このワークフローを既定の議題 (予約アプリ) で実行し、4 つのジョブがすべて成功して、APK (約 2.9 MB)・EXE (2 つで約 156 MB)・AppImage / deb が出来ることを確かめました。**出来たパッケージを Android・Windows の実機で起動することは、確かめていません。** 手動実行 (Run workflow) は、このファイルが既定のブランチに入ってから使えます。それまでは、このファイルや `bada_mostik/src/` への push で、既定の議題で実行されます。

## 🧪 テストとビルド

```sh
node bada_mostik/tools/build.js              # 3 つのアプリの src/ と link.js から index.html を作り直す
node bada_mostik/tools/test.js               # 単体テスト 87 項目
node bada_mostik/tools/e2e-test.js           # 実ブラウザ 31 項目 (Playwright と Chromium が必要。CI では実行しない)
node bada_mostik/tools/make-kit.js 出力先 "議題"   # 会議 → 製作 → 検算つきの成果物をコマンドラインで作る
```

- `test.js` は、5 つの議題と無作為の企画 150 件で 3 者の値が合うこと、数値を書き換えると該当する項目 (G1〜G7) だけが不一致になること、成果物の改変 (アプリ本体・論文・証明書・余分なファイル) に気づくこと、封印が BadaGPT の `checkSeal` と BadaClaude の証明ラボの両方で確かめられること、同じ会議から同じ ZIP ができること、未知事前エンジンが元のファイルと 1 バイトも違わないこと、厳密値の命題が証明され、ずらした値が反証されること (無作為の企画 150 件)、`/gpt` から `/claude` への主張の引き継ぎ、`/prior` の判定・想像・交信、BadaClaude が作るアプリ本体 (どの議題でも検査に通ること、同じ企画から同じ出力、企画の文字列のエスケープ、外部の生成 AI があるときの優先)、ビルド一式の欠けや食い違いに G9 が気づくこと、配布する HTML が読み込めて同じ結果を出すことを確かめます。
- `e2e-test.js` は、実ブラウザで、会議から納品までの画面の表示、保存、4 つの命令、納品されたアプリ本体 (BadaClaude が作ったもの) が開いて、記録・機能の進み具合・日程・書き出しが動き、開き直しても記録が残ること、思念波での会議でも検算と封印が合うことを確かめます。

**確かめていないこと**: 複数の端末をつないだ P2P 網での成果物の受け取り (受け取った側の確認は、単体テストで同じ関数を通して確かめています)。外部の生成 AI との実際の通信。Android・Windows の実機での動作。

## 📁 構成

```
bada_mostik/
├── index.html          # アプリ本体 (build.js の出力)
├── src/link.js         # 接続層: 製作・検算・再計算・突き合わせ・命題の判定・封印・成果物・相談の窓口
├── src/maker.bada      # BadaClaude が実行する生成プログラム (企画 → アプリ本体)
├── src/app_runtime.*   # 作るアプリの決まった部分 (見た目と動作)
├── vendor/             # 未知事前エンジン 1.2.0 (ほかのブランチから、そのまま置いたもの) と、その出どころ
├── tools/build.js      # 組み立て。思念会議の画面 (bada_meeting/src/ui.html) に差分を当てる
├── tools/test.js       # 単体テスト
├── tools/e2e-test.js   # 実ブラウザでの確認
├── tools/make-kit.js   # 検算つきの成果物をコマンドラインで作る
└── app/                # cordova (APK) / electron (EXE・AppImage・deb)
```

画面は思念会議のものをそのまま使い、`build.js` が 10 か所の差分 (題名、プラグインの登録、成果物を検算に通す、表示と保存ボタン、`F10` の説明など) を当てます。差分は「元の画面にその文字列がちょうど決まった回数ある」ことを確かめてから当てるので、思念会議の画面が変わって当てられなくなったときは、ビルドがそこで止まります。

`bada_meeting/`・`bada_gpt/`・`bada_claude/` は、ブランチ `ccr-e61c5e11-eniu0d` にあったものを、変更せずにこのブランチへ持ってきたものです。

未知事前エンジンは、ブランチ `ccr-83ad3405-q0v6wr` の `bada_claude/engine.js` (あちらのブランチの BadaClaude 1.2) です。このブランチの `bada_claude/` とは別のアプリなので、`bada_mostik/vendor/` に置きました。取り込んだのは検証器・想像・交信・プラグインで、あちらの画面 (触れない入力、信号、探索のタブなど) は取り込んでいません。
