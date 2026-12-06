# 🌈 Bada GUI GPT — コードネーム「Bifröst」(ビフレスト / 虹の橋)

**ウルトラネットワークの zone:// プロトコルの上に、Bada chat・Bada FileMaker・BadaMostik(16 種類の BadaGPT 関係システム)・音声認識・Ω-Telepathy・位相量子回路・隠喩関係を一本に結合した GUI アプリ。**

これまでの Bada アプリは北欧神話の名(Laevateinn、Mimir)を持っています。離れた世界を一本で結ぶ今回のアプリには、神々の国へ架かる虹の橋 **Bifröst** の名を付けました。OS に接続した構成は世界樹 **Yggdrasil** です。

依存ゼロ・単一 HTML・オフライン動作。

## 🚀 使い方

[`index.html`](index.html) を開き **「Download raw file」(⬇ アイコン)** で保存 → ダブルクリックで起動(インストール不要)。

## 📱💻 ネイティブ アプリ (APK / Windows / Ubuntu)

[Releases](https://github.com/masaaki-avnturle/Bada/releases) または Actions のアーティファクトから:

| プラットフォーム | ファイル |
|:---|:---|
| **Android** (APK) | `bada-gui-gpt-debug.apk` |
| **Windows 10 / 11** | `BadaGUIGPT-*-x64.exe` (NSIS インストーラ / ポータブル) |
| **Ubuntu** | `BadaGUIGPT-*-x86_64.AppImage` / `BadaGUIGPT-*-amd64.deb` |

ビルドは [`badaguigpt-app-build.yml`](../.github/workflows/badaguigpt-app-build.yml) が実行します(`badaguigpt-v*` タグで Release へ添付 / `workflow_dispatch` で Actions アーティファクト)。

## 🧭 8 つの画面

| 画面 | 内容 |
|:--|:--|
| 💬 **Bada chat** | メッセージを 1 通ずつ `zone://chat.or.jp/<部屋>/m/<id>` に封緘して publish。読むたびに **DHT 解決 → Bell 対 QKD → Jones 鍵 AEAD 検証**。右の配線パネルに経路・鍵・タグを表示し、「改ざんテスト」で **409 拒否**を実演。同じ端末の別タブ同士は封緘レコードのまま交換します |
| 📁 **FileMaker** | OS 間ファイル形式の相互変換(下表)。変換結果はダウンロード、または zone で chat へ送信 |
| 🧩 **BadaMostik 16** | 16 種類の BadaGPT 関係システムのハブ。chat の文を BadaGPT パイプライン(トークン化 → 意図解析 → 計画 → 生成 → 検証 → 応答)が振り分け、結果を **GUI 部品**(表・棒・行列・経路図・操作できるフォームなど)で返します |
| 🧠 **Ω-Telepathy** | 熱エネルギー流体シミュレーションによる思考入力(後述) |
| 🪢 **位相量子回路** | 組みひも → Yang–Baxter ゲートの量子回路、Jones 多項式の厳密計算 |
| 🪞 **隠喩** | 各アプリの「A は B である」。喩えの言葉でも対応するシステムに届く |
| 🌳 **Yggdrasil OS** | Bada w9wm OS 上で Ubuntu アプリの一覧・起動・ファイル受け渡し |
| 📜 **台帳** | publish / fetch / 検証拒否 / 更新を刻む追記専用の台帳 |

入力は 3 通り: キーボード、🎙 **音声**(Web Speech API + 合い言葉のレーベンシュタイン照合:「ひらけバダ」「ファイルメーカー」「送信」など)、🧠 **Ω-Telepathy**。

## 🧩 BadaMostik — 16 システム

| # | システム | 由来 | 喩え | 実際に行うこと |
|:--|:--|:--|:--|:--|
| 1 | 🫀 BadaGPT カーネル | `bada_vm_pro` | 心臓 | 状態表示、update / upgrade を台帳に記録 |
| 2 | ⛩ BadaGPT 道場 | `bada_gpt_dojo` | 道場 | トークン列と意図スコアの開示 |
| 3 | 🜂 Bada 遊 | `bada_asobi` | 円環 | 部分回転 θ の振幅(上限 0.85π) |
| 4 | 🌊 Bada QuantOS | `bada_quantos` | 海 | 16 プロセスの重ね合わせ → 観測 |
| 5 | ⚛ 量子 Bada 実行系 | `bada_gui_ide` | 糸 | `qubit / H / X / Z / S / T / CNOT / measure` の状態ベクトル計算 |
| 6 | 🛤 Bada on Rails | `bada_vm_pro` | 線路 | scaffold(マイグレーション・モデル・コントローラ・ルート) |
| 7 | 👁 トランスフォーマー | `bada_vm_pro` | まなざし | self-attention softmax(E·Eᵀ/√d) の順伝播 |
| 8 | 🛡 ZoneShield | `bada_gui_ide` | 結び目 | 封緘 / 開封 / 全レコードの再検証 |
| 9 | ⚔ Laevateinn「アル」 | `laevateinn` | 剣 | A* 経路計画 |
| 10 | 🕶 Mimir | `mimir` | 泉 | γ・相対論的ドップラー・光行差・光路差 Δ = 2nd·cosθt |
| 11 | 🔑 クリアキャスト東京 | `clearcast_tokyo` | 鍵 | 東京の放送局の選局表 |
| 12 | 🎬 Bada SoundFilm | `mp3_to_video` | フィルム | 文章 → 絵コンテ(秒数・コマ数) |
| 13 | 🕯 Requiem | `requiem` | 祈り | ヘ短調の動機を生成して再生 |
| 14 | 🪞 Hologram Display | `bada_webos/hologram` | 鏡 | 視差 Δx = d·tanθ の 3 層表示 |
| 15 | 🔨 Bada GUI IDE / C++Builder | `cpp_builder` | 鍛冶 | 文から操作できるフォームと `.dfm` を生成 |
| 16 | 🔮 未知事前エンジン | `bada_ruby` | 天秤 | 多項式恒等式を有理数の厳密計算で **証明 / 反証 / 未解決** と判定 |

各システムはここでは中核の計算だけを持ちます。フル機能は由来のフォルダの各アプリをお使いください。

## 📁 FileMaker — 対応形式(32 形式)

共通の中間モデル(テキスト / バイト列 / 表 / 木構造 / ショートカット / パス / アーカイブ / 画像)を経由して変換します。

| 中間モデル | 形式 |
|:--|:--|
| テキスト | LF(Linux / macOS)・CRLF(Windows)・CR(Classic Mac)・UTF-8 BOM・UTF-16LE・UTF-16BE |
| バイト列 | Base64・16 進ダンプ(どの形式からでも変換可) |
| 表 | CSV・TSV・Markdown 表・HTML 表 |
| 木構造 | JSON・YAML・TOML・INI(Windows)・`.properties` / `.env`・XML plist(macOS / iOS)・`.reg`(Windows レジストリ) |
| ショートカット | `.url`(Windows)・`.webloc`(macOS)・`.desktop`(Linux) |
| パス | Windows パス・POSIX パス(`/mnt/c` 流)・`file://` URL |
| アーカイブ | ZIP(読み込みは deflate 対応、書き出しは無圧縮)・tar(ustar) |
| 画像 | PNG・JPEG・WebP・BMP・ICO(デコードはブラウザーの canvas) |

**「全ての形式」ではありません。** 未対応の主なもの: Office 文書(docx / xlsx / odt)、PDF、動画・音声、バイナリ plist、暗号化 ZIP、Shift_JIS への書き出し。YAML と TOML は部分集合です。INI・`.properties`・`.reg` は値が文字列になる形式なので、読み戻すときに `true` や `3` を真偽値・数値として推論します。

## 🧠 Ω-Telepathy — 熱流体シミュレーションによる思考入力

> **これはシミュレーションです。** 実際の脳・体温・思考は一切計測しておらず、読心も医療用途もできません。「対象者」はソフトウェア内の模擬被験者で、意図はキー操作(ドウェル = 注視の代理)が与えます。

直接は測れない「内部」を、表面の観測と順モデルから間接的に推定する、という構成を数値で動かしています:

1. **言語 → イメージ** — かな 1 文字ごとに、3 つの熱源が固有の軌道で動くパターンを対応させる
2. **熱エネルギー流体** — 拡散 + 渦による移流 + 放熱を数値積分(24×24 格子、36 ステップ)
3. **模擬赤外線カメラ** — 表面温度だけを、ぼけ・位置ずれ・放射率・NETD 雑音・量子化つきで 12 フレーム観測
4. **形態作用素** — 収縮・膨張(オープニング)で雑音を落とし、熱源 3 点を抽出
5. **間接推定** — 全 81 文字種の順モデルと観測を照合(分析による合成)し、かな 2-gram の**マルコフ連鎖**を事前分布として事後確率を計算
6. **Jones 多項式による位相検証** — 抽出した熱源の軌跡を組みひもと見て Jones 多項式を計算し、復号した文字のモデルと一致するかを検査(zone:// の AEAD タグと同じ役割)
7. **ガンマ関数** — 熱核の Mellin 変換 ∫r^(s−1)e^(−r²/w)dr = ½w^(s/2)Γ(s/2) から、表面プロファイルのモーメント比で拡散幅 w = 4κt を推定。部分積分の梯子 Γ(s+n) = s(s+1)…Γ(s) を数値確認
8. **ゼータ関数とシャノン** — 語彙のゼータ(Zipf)分布とそのエントロピー、事後分布のエントロピー

### シミュレーション内で測った復号精度

アプリの「計測する」と同じ関数(`Bifrost.omega.bench`)で、語彙から 40 語(約 140 文字)を選んだときの値:

| カメラ雑音 (NETD) | フレーム整合のみ | + マルコフ連鎖 | Jones 位相検証の一致 |
|:--|:--|:--|:--|
| 0.05 K(実機の赤外線カメラ相当) | 100 % | 100 % | 63 % |
| 8 K | 58 % | 81 % | 21 % |
| 16 K | 11 % | 54 % | 19 % |

- これは**模擬被験者・模擬カメラでの数値**で、現実の人間での精度ではありません。
- リポジトリの silent talk(無音テキストの決定論的照合)とは測っている対象が違うため、**「silent talk 以上の精度」と主張できる根拠はありません**。
- Jones 位相検証は、熱源が重なるフレームで追跡を誤るため、雑音が無くても 81 文字中 64 文字(79 %)でしか一致しません。不一致は「誤り」ではなく「未検証」と表示します。
- 「AGI」ではありません。決まった順モデルに対する統計的な復号器です。

## 🪢 位相量子回路

- 組みひも語 σ<sub>i</sub><sup>±1</sup> → 閉包 → Kauffman ブラケットの状態和 → **Jones 多項式**(整数係数で厳密)。三葉結び目 `t + t³ − t⁴`、8 の字結び目 `t⁻² − t⁻¹ + 1 − t + t²` などをテストで照合
- σ<sub>i</sub> を Bell 基底行列 R(Kauffman–Lomonaco)の 2 量子ビットゲートに写して実行。R がユニタリで **Yang–Baxter 方程式**(組みひも関係)を満たすことを数値で確認
- 「思考(かな)」を入れると、Ω-Telepathy の熱源の組みひもを連結して回路にします

「人間の思考中枢の量子回路」は数理モデル上の比喩であり、神経科学的な主張ではありません。

## 🌳 Yggdrasil OS — Bada w9wm への接続

[`badaos-iso/`](../badaos-iso/) の起動 ISO(Ubuntu 22.04 + w9wm)に組み込まれます:

- ログインすると **Bifröst が自動起動**
- **`bifrost-bridge`**([`bifrost-bridge.py`](../badaos-iso/config/bifrost-bridge.py))— 127.0.0.1 専用・トークン必須の小さなブリッジ。インストール済みの **Ubuntu アプリ(`.desktop`)を全て一覧**し、クリックで起動。FileMaker の変換結果を `~/Bifrost/` に保存して既定アプリで開く
- **`zone://` スキームハンドラ** — OS 上で `zone://chat.or.jp/<部屋>` を開くと Bifröst のその部屋が開く

Windows・Android・通常のブラウザーではブリッジが無いため、この画面は案内だけを表示します。

## 🔒 暗号についての注意

zone:// の鍵導出(結び目図 → Kauffman ブラケット → ハッシュ)、Bell 対 QKD、AEAD は [`zone.bada`](../bada_gui_ide/examples/zone.bada) の移植で、**教育用**です。鍵ストリームは線形合同法、ハッシュは 20 ビット程度で、実運用の機密保護には使えません。QKD は状態ベクトルの計算で、実際の量子通信ではありません。chat はこの端末の中(と同じブラウザーの別タブ)で完結し、外部のサーバーとは通信しません。

## 🛠 開発

```sh
node bada_gui_gpt/tools/build.js          # src/ → index.html
node bada_gui_gpt/tools/build.js --check  # index.html が src/ と一致するか
node bada_gui_gpt/tools/engine-test.js    # エンジンのテスト (111 件)
python3 badaos-iso/config/bifrost-bridge.py --self-test
```

| ファイル | 内容 |
|:--|:--|
| `src/engine.js` | zone:// / chat / FileMaker / BadaMostik / 隠喩 / 音声 / かな予測 |
| `src/omega.js` | 数学核(Γ・ζ・Jones)/ Ω-Telepathy / 位相量子回路 |
| `src/ui.js` `src/shell.html` | 画面 |
| `app/electron` `app/cordova` | デスクトップ / Android ラッパー |
