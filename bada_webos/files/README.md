# Bada Files — 全OS対応ファイル共有アプリ

Bada 言語で書いたロジックの上で動く、ファイル共有つきファイルアプリです。

- **全OSのファイル識別** — Windows / macOS / Linux・Unix / iOS・iPadOS / Android /
  Classic Mac OS / BadaOS。内容のシグネチャ（マジックバイト）・拡張子・テキスト統計の
  3つの証拠から、種類と「作成元OS」を識別します。
- **寛容なフォルダ** — どの OS から来たファイルも拒否しません。大文字の拡張子、
  拡張子なし、名前と中身の食い違い、他OSで使えない文字、OS固有メタデータ
  （`.DS_Store`、`Thumbs.db` …）は、エラーではなく「寛容に受け入れた点」として記録します。
- **Reviser による相互変換** — ファイルを相手の OS の流儀へ書き換えます（逆方向も可）。

  | 対象 | 変換 |
  |:--|:--|
  | 名前 | 禁止文字・予約名（`CON` など）・長さ制限 |
  | パス | 区切り文字・ドライブレター・ホームディレクトリ |
  | テキスト | 改行 CRLF ⇄ LF ⇄ CR（UTF-16 も可） |
  | ショートカット | `.url`（Windows）⇄ `.webloc`（macOS/iOS）⇄ `.desktop`（Linux） |
  | スクリプト | `.bat`（DOS系）⇄ `.sh` / `.command`（Unix系） |

- **ファイル共有** — 共有リンクを開いた相手には、相手の OS（User-Agent から判定）に
  合わせて変換したファイルが届きます。フォルダは変換済みの zip になります。
- **カット＆ペースト** — カット／コピー／ペースト／複製（⌘X・⌘C・⌘V、右クリック、「⋯」）。
  名前の衝突は `memo 2.txt` のように回避し、フォルダを自分自身の中へは貼れません。
- **データベース式の操作** — ファイル1つが1レコード。同じ対象レコードを
  アイコン／リスト／表／フォームの4レイアウトで表示し、ブラウズモードと検索モードを
  切り替えます。検索条件は複数指定（条件内 AND・条件間 OR・除外）でき、演算子は
  `==` `=` `*` `>` `<` `>=` `<=` `...`。ソート、集計、CSV 書き出し、
  ユーザー入力フィールド（タグ・メモ）もあります。

- **クラウドフォルダー（ファイルシステム形式の相互変換）** — クラウドフォルダー `Cloud/` に、
  形式ごとのボリュームが5つあります（Linux / Windows / Mac OS X / Apple / Android）。

  | ボリューム | 形式 | 名前 | 属性の表し方 | 変更日時の精度 | そのほか |
  |:--|:--|:--|:--|:--|:--|
  | `Linux-ext4` | ext4 | 大小文字を区別・禁止は `/` のみ | `rwxr-xr-x` | 1 ナノ秒 | シンボリックリンク可 |
  | `Windows-NTFS` | NTFS | 区別しない・`<>:"/\|?*` 禁止・予約名 | R / H / A 属性 | 100 ナノ秒 | リンク可 |
  | `MacOSX-HFS+` | HFS+ | 区別しない・`:` 禁止・名前は Unicode NFD | `rwxr-xr-x` ＋隠しフラグ | 1 秒 | リンク可 |
  | `Apple-APFS` | APFS（Apple File System） | 区別しない・`:` 禁止・名前は与えられた形のまま | `rwxr-xr-x` ＋隠しフラグ | 1 ナノ秒 | リンク可 |
  | `Android-FAT32` | FAT32 | 区別しない・Windows と同じ禁止文字 | R / H / A 属性 | 2 秒 | リンク不可・1ファイル 4 GB まで |

  ボリューム間で**コピー＆ペースト（カット＆ペースト）すると、貼り付け先の形式に変換**されます。
  クラウドは1ファイルにつき正準レコード（POSIX モード・隠しフラグ・ナノ秒の変更日時・
  リンク先・元の名前）を1つ持ち、各形式はそのレコードの「見え方」です。形式が表せない
  ものはクラウドが保持するので、ext4 → FAT32 → ext4 と往復しても名前・パーミッション・
  日時・リンクが元どおりに戻ります。フォームでは、その形式の言葉で属性を編集でき
  （8進モード、読み取り専用・隠し・実行可能）、「各ファイルシステム形式での姿」を一覧できます。
  「FS形式で書き出し」は、形式のメタデータを保ったアーカイブを作ります
  （ext4 / HFS+ / APFS はパーミッション・リンクつきの tar、NTFS / FAT32 は R/H 属性つきの zip）。

- **FileMaker の機能との結合**
  - **リレーションシップ（結合）とポータル** — レコードどうしを照合条件
    「フィールド 演算子 フィールド」で結合し、フォームのポータルに関連レコードを表示します。
    演算子は `=` `≠` `<` `>` `≦` `≧` `×`（すべて）。複数条件は AND。タグのように複数の値を
    持つフィールドは、1つでも共通の値があれば一致します。定義済みのリレーションシップは
    「同じファイルの別の形式・別の場所」「より新しい版」「同じタグ」「同じフォルダ」
    「同じ拡張子」「同じ種類でより大きい」。「カスタム…」で自分の照合条件を組めます。
    ポータルの行をクリックすると関連レコードへ移動します。
  - **FileMaker Pro とのデータ受け渡し** — 「FileMaker 連携」から、対象レコードを
    FMPXMLRESULT（XML）・Merge（`.mer`）・タブ区切り・CSV で書き出せます。FileMaker 側で
    編集して書き出したファイルを読み込むと、`path`（または `folder` + `name`）が一致する
    ファイルの「tags」「memo」に取り込みます。

![結合とポータル](screenshot-join.png)
![クラウド: ext4 ボリューム](screenshot-cloud-ext4.png)
![クラウド: NTFS へ貼り付けたファイルのフォーム](screenshot-cloud-form.png)
![アイコン表示](screenshot-icons.png)
![フォーム表示](screenshot-form.png)

## ダウンロード

GitHub の **Actions** タブ →「Bada Files app build」→ 最新の実行 → 画面下の
**Artifacts** から、使う機器に合うものをダウンロードします（zip で落ちてくるので展開します）。

| Artifact | 中身 | インストール |
|---|---|---|
| **BadaFiles-windows** | `BadaFiles-Setup.exe`（Python 同梱のインストーラ） | 実行してウィザードに従う。スタートメニューの「Bada Files」で起動。管理者権限は不要 |
| **BadaFiles-ubuntu** | `badafiles_1.0.0_all.deb` | `sudo apt install ./badafiles_1.0.0_all.deb`。アプリ一覧の「Bada Files」か `badafiles` で起動 |
| **BadaFiles-android** | `BadaFiles.apk`（Python と Bada VM を同梱） | 端末にコピーして開き、「提供元不明のアプリ」を許可してインストール |
| **BadaFiles** | Python 3.10 以降があればどの OS でも動く一式 | macOS / Linux: `sh start.sh`、Windows: `start.bat` |

- **Windows / Ubuntu** — 起動するとこのパソコン内だけ（127.0.0.1）でサーバーが立ち、
  ブラウザが開きます。小さな操作ウインドウの「終了」で止まります。ドライブは `~/BadaFiles`。
  二重起動しても 2 つ目は立てず、ブラウザを開くだけです。
- **Android** — アプリの中で同じサーバーと Bada VM が動き、画面は WebView で表示します。
  ドライブはアプリ専用領域にあり、端末のファイルは「アップロード」で取り込み、
  ダウンロードは `Download/BadaFiles` に保存されます。Android 7.0 以降。
- Windows のインストーラと APK は署名していません（Windows は SmartScreen の警告、
  Android は提供元不明アプリの許可が必要です）。APK はデバッグビルドです。

自分で作る場合:

```bash
python3 bada_webos/files/packaging/build_deb.py dist        # Ubuntu（dpkg-deb が必要）
python  bada_webos/files/packaging/build_windows.py dist    # Windows（PyInstaller と Inno Setup 6 が必要）
python3 bada_webos/files/packaging/android/stage.py \
  && (cd bada_webos/files/packaging/android && gradle assembleDebug)   # Android SDK と JDK 17 が必要
cd bada_webos && python3 -m files.package ../dist           # どの OS でも動く zip
```

## 使い方

```bash
cd bada_webos

python3 cli.py files serve --demo             # 各OSのサンプル入りで起動 → http://localhost:8765/
python3 cli.py files serve --root ~/BadaFiles # 自分のフォルダを開く
python3 cli.py files serve --host 0.0.0.0 --pin 2468   # LAN で共有（PIN つき）
badafiles --lan --pin 2468                    # インストール版 (.deb / Windows) を LAN 共有つきで起動

python3 cli.py files identify FILE...         # コマンドラインで識別
python3 cli.py files convert FILE --to windows  # 変換コピーを隣に作る
python3 cli.py files html examples/files.html # 読み取り専用スナップショットを書き出す
```

iPhone / iPad / Mac / Windows / Android のブラウザから開けます（Safari の
「ホーム画面に追加」でアプリのように使えます）。WebOS のターミナルには `files` コマンド、
デスクトップには「Bada Files」ウインドウが加わります。

## OS のファイルマネージャーとのコピー / カット & ペースト

Windows のエクスプローラーや Linux の Nautilus でコピー / カットしたファイルを、そのまま
Bada Files にペーストできます。逆向き(Bada Files でコピー / カット → エクスプローラーや
Nautilus でペースト)もできます。OS のクリップボード(Windows は `CF_HDROP`、Linux は
X11 の CLIPBOARD)を直接読み書きします(`osclip.py`、標準ライブラリのみ)。

| 向き | 操作 |
|:--|:--|
| OS → Bada Files | エクスプローラー / Nautilus でコピーまたはカット → Bada Files でフォルダを開き **Ctrl+V**(または「OS からペースト」)。カットなら元のファイルは移動されます |
| Bada Files → OS | Bada Files でファイルを選び **Ctrl+C / Ctrl+X**(または右クリックの「コピー」「カット」)→ エクスプローラー / Nautilus でペースト |

- ペースト先がクラウドの各ボリューム(ext4 / NTFS / HFS+ / APFS / FAT32)なら、その形式の規則で
  名前が変換されます(例: Nautilus の `report:final?.txt` → NTFS ボリュームでは `report_final_.txt`)。
- Windows では、クラウドボリュームの「Windows が持てない名前」は変換したコピーを OS に渡します
  (この場合カットはコピーとして渡します)。
- 対応するファイルマネージャーの形式: `x-special/gnome-copied-files`(Nautilus・Nemo・Caja・Thunar)、
  `text/uri-list`(GTK 4 の Nautilus・Dolphin など)、Nautilus 3.30〜42 のテキスト形式。
- この機能が使えるのは、**Bada Files が動いているそのコンピューターのブラウザー**だけです
  (ほかの端末から LAN 経由で開いた画面は、そのコンピューターのクリップボードに触れません)。

### Windows ⇄ Linux(ASTEC-X で Nautilus を表示している場合を含む)

ファイルのクリップボードは「同じコンピューター上のパス」を運ぶものなので、Windows のエクスプローラーと
**別のマシンで動く** Nautilus の間を、クリップボードだけで直接つなぐことはできません(ASTEC-X などの
PC X サーバーが橋渡しするのは文字列で、リモートのファイルの中身ではありません)。Bada Files を間に置きます。

1. **Linux 側**で Bada Files を LAN 共有つきで起動: `badafiles --lan --pin 2468`
   (ASTEC-X の画面に出して構いません。Nautilus と同じ X ディスプレイのクリップボードを使います)
2. Linux 側: Nautilus でコピー / カット → Bada Files(Linux 側の画面)で Ctrl+V。
   逆向きは Bada Files で Ctrl+C → Nautilus でペースト。
3. **Windows 側**: ブラウザーで `http://<Linux のアドレス>:8765/` を開き PIN を入力。
   エクスプローラーでコピーしたファイルは、その画面に **Ctrl+V またはドラッグ&ドロップ**で入ります。
   取り出すときは「ダウンロード(このデバイス用)」— Windows 向けに名前・改行などを変換して保存します。

Windows 側で Bada Files を動かし、Linux のブラウザーから開く逆の構成も同じです。

## 構成

| 場所 | 内容 |
|:--|:--|
| `apps/files/lib/strings.bada` | 文字列・リストの基本関数（Bada） |
| `apps/files/lib/osid.bada` | OS カタログ、シグネチャ表、拡張子表、寛容な識別 `inspect`（Bada） |
| `apps/files/lib/reviser.bada` | 名前・パス・改行・ショートカット・スクリプトの Reviser、変換計画、カット＆ペースト規則（Bada） |
| `apps/files/lib/fsys.bada` | ファイルシステム形式（ext4 / NTFS / HFS+ / APFS / FAT32）の規則、正準レコードの見え方 `fs_view`、属性編集、貼り付け計画（Bada） |
| `apps/files/lib/relate.bada` | リレーションシップ（結合）: 照合演算子、関連レコードの計算、定義済みの関係（Bada） |
| `apps/files/lib/records.bada` | レコードの検索・ソート・集計（Bada） |
| `files/bridge.py` | Bada VM の呼び出し（引数は VM の大域フレームに渡し、ソースへは埋め込まない） |
| `files/store.py` | サンドボックス化したドライブ、ゴミ箱、共有、変換の実行 |
| `files/exchange.py` | FileMaker が読み書きできる形式（FMPXMLRESULT / .mer / .tab / CSV）の入出力 |
| `files/server.py` | 共有サーバと JSON API（Python 標準ライブラリのみ） |
| `files/ui.py` | 画面（HTML 1ページ） |
| `files/osclip.py` | OS のファイルクリップボード(Windows `CF_HDROP` / X11 CLIPBOARD)の読み書き |
| `files/launcher.py` | デスクトップ用ランチャー（サーバー起動、ブラウザを開く、操作ウインドウ） |
| `files/packaging/` | Ubuntu の .deb、Windows インストーラ（PyInstaller + Inno Setup）、Android アプリ（Chaquopy + WebView）のビルド |
| `tests/test_files.py` | 58 テスト |

判断はすべて Bada 関数が行います（何のファイルか、どの OS が作ったか、どう変換するか、
ペーストしてよいか、どのレコードが検索に合うか）。Python 側はバイト列の読み書きと
HTTP だけを受け持ちます。

## 正直な範囲

- **「量子」について**: 作成元OSは、証拠の重みを正規化した振幅（2乗和 = 1）として持ち、
  最大振幅を測定結果とします。これは古典計算によるシミュレーションで、量子ハードウェアは
  使いません。
- **OS のクリップボード連携の範囲**: Windows と、X11 が使える Linux(XWayland を含む)だけです。
  macOS と Android にはありません(Android はファイルの「追加」と「ダウンロード」を使います)。
  実物の Nautilus / エクスプローラーを操作する試験はしていません。確認したのは、Windows では
  PowerShell の `Set-Clipboard -Path` / `Get-Clipboard -Format FileDropList`(エクスプローラーと同じ形式)との
  往復、Linux では仮想 X 画面上での往復と、Chromium が Bada Files の置いたファイルをペーストとして
  受け取れることです。ほかのマシンのファイルをクリップボードだけで運ぶことはできません(上の節)。
  カットして OS 側に渡したファイルは、OS 側でペーストされるまで元の場所に残ります。
- **ファイルシステム形式は「規則の再現」です**: 本物の ext4 / NTFS / HFS+ / APFS / FAT32 の
  ディスクイメージを作ったりフォーマットしたりはしません。ファイルの実体はサーバの
  1つのフォルダにあり、各形式の命名規則・属性・時刻精度・制限を Bada の規則で再現し、
  パーミッションなどはカタログ（`.bada_files.json`）に記録します。所有者・グループ、
  ACL の詳細、拡張属性・リソースフォーク・代替データストリームは扱いません。
  シンボリックリンクはクラウド上のレコードで、サーバ上に実リンクは作りません。
  Mac OS X は HFS+、Apple は APFS（既定の「大小文字を区別しない」設定。名前の正規化は
  変えずに保つ扱い）、Android は FAT32 の SD カード相当として扱います。
  ext4 ボリュームで大小文字だけが違う名前を共存できるのは、サーバ側が Linux か Windows の
  ときです（macOS は未対応）。Windows では、Windows が保存できない名前（`:` `?` など）や
  大小文字だけ違う 2 つ目の名前を、私用領域の文字（U+F000 番台。Cygwin / WSL と同じ方式）に
  置き換えて保存します。アプリの中では元の名前のままですが、エクスプローラーでは
  その部分が読めない文字で表示されます。
  Unicode の NFC / NFD 変換だけは Python 標準ライブラリが行います。
- **FileMaker について**: FileMaker Pro 本体や `.fmp12` データベースには接続しません
  （非公開の形式のため）。結合・ポータルは同じ考え方をこのアプリの中に実装したもので、
  受け渡しは FileMaker が読み書きできるテキスト形式で行います。書き出したファイルは
  形式の仕様に沿って作り、このアプリ自身での読み戻しをテストしていますが、実際の
  FileMaker Pro での読み込みは未確認です。読み込みで変わるのはタグとメモだけで、
  ファイルの作成・移動・削除は行いません。
- **「全OS」について**: 上の7系統です。BSD や ChromeOS などは Linux / Unix として扱います。
- **変換しないもの**: 画像・動画・Office 文書などの中身の形式変換（HEIC→JPEG など）、
  Windows の `.lnk` と Finder エイリアス（識別のみ）。
- **スクリプト変換は発見的**: コマンド語・コメント・変数（`%X%` ⇄ `$X`）・先頭行を
  書き換えます。対応表にない語、引数の中のパス区切りやオプション（`/b` と `-l` など）は
  そのまま残るので、変換後のスクリプトは実行前に確認してください。
- **改行変換**: 4 KB 以下は Bada の参照実装がバイト単位で行い、それより大きいファイルは
  Bada が出した同じ規則をホスト側で適用します（両者の一致をテストで確認）。64 MB を超える
  テキストと、NUL バイトを含むファイルは書き換えずそのまま渡します。
- **Bada の `\r`**: 字句解析器に `\r` エスケープがないため、復帰文字だけはホストが
  大域変数 `CR` として渡します。
- **セキュリティ**: 既定では自分のコンピュータ（127.0.0.1）だけに公開します。
  `--host 0.0.0.0` で LAN に公開するときは `--pin` を付けてください。通信は HTTP（暗号化なし）
  なので、信頼できるネットワーク内で使ってください。共有リンクは PIN なしで開けます。
- **ネイティブ UI ではありません**: 画面はブラウザで動く Web アプリです。Windows / Ubuntu /
  Android のパッケージは、同じサーバーと Bada VM を同梱して起動するための入れ物で、
  画面はブラウザ（Android は WebView）に表示します。
