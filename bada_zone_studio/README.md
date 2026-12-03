# 🛠 Bada 橋工房 — zone:// アプリと OS を作る開発環境

**ウルトラネットワークの zone:// と、Mostik 型の橋 (Bada 橋) を結合した、アプリケーションソフト開発のアプリケーションソフト。** Bada で書く拡張でウィンドウとデスクトップを作り、小さな OS まで組み立てて、一枚の HTML として書き出せます。

依存ゼロ・単一 HTML・オフライン動作。

## 🚀 使い方

[`index.html`](index.html) を開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動 (インストール不要)。起動すると雛形「Zone OS」が開きます。

| 場所 | 内容 |
|:--|:--|
| 左 | ファイル一覧と拡張の入れ外し |
| 中央 | エディタ (`Ctrl+Enter` で実行) |
| 右「プレビュー」 | 作っているアプリが実際に動く。アドレスバーつきの zone ブラウザ、またはデスクトップ |
| 右「出力」 | 実行したプログラムの出力 |
| 右「検査」 | プロジェクトを新しいセッションで通しで確かめる |
| 右「橋」 | セッション内の機械と橋 (検査和・凍結・忠実度・訓練曲線) |
| 右「ビルド」 | 単体アプリ (.html) と Windows / Ubuntu 用ビルド一式の書き出し |

## 結合のしかた

### 1. 橋の命令を Bada 言語に足す

Bada 本体 ([`bada_gui_ide/www/bada.js`](../bada_gui_ide/www/bada.js)) には手を入れていません。言語が元から持つ拡張機構 `@reviser : extension` を使い、[`src/mostik-lib.bada`](src/mostik-lib.bada) が橋の命令 19 個を宣言します。実体は [Bada 橋](../bada_hashi/) のエンジンで、ランタイムが受け口になります。これで一本の Bada プログラムが zone:// と橋の両方を話せます。

```
A := mostik_machine(3, 11)      # 凍結ユニタリを持つ機械
W := mostik_bridge(3, 6)        # 橋。訓練されるのはここだけ
```

### 2. 波束を zone:// で運ぶ

[`src/mostik-zone.bada`](src/mostik-zone.bada) は純粋な Bada で、既存の [`zone-lib.bada`](../bada_gui_ide/browser/zone-lib.bada) の上に載ります。較正波束も思考波束も、ふつうのゾーンページと同じく P2P リングで経路が決まり、ゾーンの Jones 鍵で封緘されます。

```
mz_offer(NET, BASE, A, PUB, 24)                 # A: 較正波束 24 個を公開
F := mz_build(NET, BASE, B, W, PUB, 24, 300)    # B: 取得 → 封緘を確認 → 橋を訓練
mz_send(NET, BASE, A)                           # A: 観測せずに隠れ状態を送る
mz_recv(NET, BASE, B, W)                        # B: 取得して橋に通す
```

封緘の照合に失敗した波束 (409) は橋に届きません。保管中の波束を 1 単位書き換えると、`mz_build` は訓練を中止します。

### 3. アプリは一本の生きた Bada セッション

起動時にライブラリと拡張を読み、リングを立て、ページを暗号化して公開します。画面遷移も、ボタンからのプログラム実行も、端末への入力も、すべて同じセッションへの `eval` です。だから橋を架けたあとで別のプログラムから同じ橋を使えます。

## 拡張

拡張は Bada で書いたファイル (`名前.ext.bada`) で、`app.json` の `extensions` に書いた順に読み込まれます。関数を定義でき、`@reviser : grammar` で言語に文を足せます。画面への指示は `ui_emit([...])` で出し、ランタイムが受け取って描きます。

| 標準拡張 | 足されるもの |
|:--|:--|
| [`window.ext.bada`](extensions/window.ext.bada) | `window_open(id, 題名, 幅, 高さ)` `window_line` `window_clear` `window_page` `window_move` `window_close`、文 `WINDOW "id" "題名"` / `SAY "id" "文"` |
| [`desktop.ext.bada`](extensions/desktop.ext.bada) | `desktop_start(名前)` `desktop_app` `desktop_launch` `desktop_wm`、文 `APP "id" "題名" "種類" "対象"` |
| [`notify.ext.bada`](extensions/notify.ext.bada) | `notify(文)`、文 `NOTIFY "文"` |

自作の拡張は、雛形「ウィンドウの見本」の [`clock.ext.bada`](templates/windows/clock.ext.bada) が例です。

### デスクトップと w9wm

`desktop.ext.bada` を読み込み、`app.json` の `"boot"` に起動プログラムを指定すると、アプリはデスクトップとして立ち上がります。雛形 [`zone-os`](templates/zone-os/) の起動プログラム:

```
desktop_start("Zone OS")
desktop_wm("w9wm")
APP "files"  "ファイル" "run"      "files.bada"
APP "term"   "端末"     "terminal" ""
APP "bridge" "橋通信"   "page"     "zone://os.or.jp/bridge"
```

ウィンドウマネージャは **w9wm 方式** です。題名の帯もタスクバーも無く、いま使っている窓だけが太い枠になります。背景を右クリック (または中クリック、右上の ≡) するとメニューが出ます。

| メニュー | 動き |
|:--|:--|
| New | 範囲をドラッグし、そこに Bada の端末を開く |
| Reshape | 窓をクリックし、新しい範囲をドラッグする |
| Move | 窓をつかんで動かす |
| Delete | クリックした窓を閉じる |
| Hide | クリックした窓を隠す。隠した窓はメニューに並び、選ぶと戻る |
| 画面 一〜四 | 仮想画面の切り替え |

w9wm そのものを移植したのではなく、操作体系をこのランタイムの中に実装したものです。本家と違う点: 登録したアプリもメニューに並ぶこと、デスクトップにアイコンがあること、仮想画面が同じメニューにあること。画面は最初から w9wm です(拡張で窓を作るだけのアプリも同じ)。`desktop_wm("bar")` にすると題名の帯とタスクバーの方式になります。

## 書き出し

- **単体アプリ (.html)** — 工房は自分の中のランタイムの `<script>` をそのまま写し、プロジェクトを添えて一枚の HTML にします。書き出したアプリは工房のプレビューと同じコードで動きます。
- **Windows / Ubuntu のアプリ** — Electron の一式 (`package.json` / `main.js` / `README.txt`) を書き出します。単体アプリを `www/index.html` に置き、`npm install` → `npm run dist` (Windows の EXE) または `npm run dist:linux`。ビルド自体は Node.js のある環境で行います。

## プロジェクトの形

```
app.json        { "name", "host", "home", "pages": { "/": "home.zone" }, "extensions": [...], "boot": "boot.bada" }
*.zone          ページ   # 見出し / ## 小見出し / -> 行き先 | ラベル
                         !input 変数 | ラベル | 既定値     !run file.bada | ラベル
*.bada          プログラム (入力欄の値は同名の変数として届く)
*.ext.bada      拡張
*.hashi         Bada 橋 方言のプログラム
```

雛形: `zone-os` (デスクトップ) / `mostik-link` (橋通信アプリ) / `windows` (ウィンドウと自作拡張) / `hello` / `blank`。

## 正直な限界

- **作れるのは、このランタイムの上で動くデスクトップです。** 実機を起動する OS や、Microsoft Windows そのもの・その互換品を作るものではありません。ウィンドウ・アプリ・端末・ファイル一覧はすべて一つのページの中で動きます。
- **ウルトラネットワークはページの中の模型です。** 既存の ZoneBrowser と同じく、6 ノードのリングは一つのセッションの中にあり、実際のネットワーク通信は行いません。
- **封緘は実用の暗号ではありません。** zone-lib.bada の鍵ストリームと認証タグは仕組みを示すための簡単なもので、改ざんの検出は実演できますが、安全性を保証するものではありません。
- **橋は 1〜3 量子ビットの古典シミュレーションです。** 詳しくは [Bada 橋の限界](../bada_hashi/README.md#正直な限界)。Mostik 社の製品でも再現でもない独立実装です。
- **拡張が出せる画面指示は決まった 11 種類** (`window` `line` `clear` `page` `move` `close` `toast` `shell` `app` `launch` `wm`) で、拡張から任意の HTML や JavaScript は差し込めません。

## 開発

```
node bada_zone_studio/tools/build.js          # src/ ・ bada_gui_ide ・ bada_hashi から index.html を組み立てる
node bada_zone_studio/tools/build.js --check  # 生成物が最新か
node bada_zone_studio/tools/studio-test.js    # 50 項目
```

ネイティブ アプリ (Android APK / Windows EXE / Ubuntu AppImage・deb) は [`zonestudio-app-build.yml`](../.github/workflows/zonestudio-app-build.yml) がビルドします (`zonestudio-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。
