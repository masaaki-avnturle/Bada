# Bada chat — アプリ版（Android APK / Windows 10・11 / Ubuntu）

[`bada_ruby` のチャットシステム](../bada_ruby/README.md)（`bin/bada chat`）を、**サーバなしで動く
1 つの HTML ファイル**にしたものです。チャット本体はサーバ版と**同じ Bada ソース**
（`bada_ruby/bada/app/chat.bada`・`std/chat.bada`・`std/zone.bada`）で、Ruby のホスト層の代わりに
Bada 処理系の JavaScript 移植（`src/bada-lang.js`）と `bada-chat` ホスト（`src/chat-host.js`）が
それを動かします。

## 入手

### 👉 [index.html をダウンロード](index.html)

「Download raw file」で保存 → ダブルクリックで起動（インストール不要・オフライン動作）。

### ネイティブ アプリ

GitHub Actions の **「Bada chat app build」**（[`badachat-app-build.yml`](../.github/workflows/badachat-app-build.yml)）が
ビルドします。実行結果ページ下部の **Artifacts** からダウンロードできます。

| プラットフォーム | アーティファクト | ファイル |
|:---|:---|:---|
| **Android** (APK) | `badachat-android` | `bada-chat-debug.apk` |
| **Windows 10 / 11** | `badachat-windows` | `BadaChat-*-x64.exe`（NSIS インストーラ）/ `BadaChat-*-portable.exe` |
| **Ubuntu** | `badachat-linux` | `BadaChat-*-x86_64.AppImage` / `BadaChat-*-amd64.deb` |

`badachat-v*` タグを push するか、手動実行で `release_tag` を指定すると、同じファイルが
[Releases](https://github.com/masaaki-avnturle/Bada/releases) にも添付されます。
APK はデバッグ署名です（「提供元不明のアプリ」を許可してインストール）。

## できること

サーバ版と同じ画面・同じ操作です: コメントの post、正規表現の書き換え（元も残る）、削除と復元、
PDF・ソースコードの保存と閲覧・検索、履歴一覧（書き換え不可の tuple + ハッシュ連鎖の検証）、
zone:// ブラウザ（自分のゾーンの封緘・開封・改ざんの実験）。

履歴と資料は端末内（IndexedDB）に保存されます。画面下の「履歴を書き出す」で `ledger.jsonl` を
保存できます。レコード形式もハッシュもサーバ版と同じなので、サーバ版の保存先に置けばそのまま
検証を通って読み込まれます（資料の原本は含まれません）。

## サーバ版との違い

- **ポートを開きません。** 他のノードとの zone:// 通信（他ゾーンの閲覧・ゾーンをまたぐ push）と
  curl からの push は、サーバ版 `bin/bada chat` の機能です。
- PDF は保存と原本の取り出しのみ（本文抽出なし）。
- 「Ω に質問する」は、保存した資料から関連する行を拾う簡易検索です（OmegaChat の生成はなし）。
- 正規表現は JavaScript の文法です（サーバ版は Ruby）。よく使う書き方は共通ですが、
  `\A` `\z` や `(?<name>…)` の細部などは異なります。

## 開発

```bash
node bada_chat_app/tools/build.js        # src/ と .bada から index.html を再生成
node bada_chat_app/tools/app-test.js     # JS ホスト上のテスト（Ruby 版とのハッシュ・鍵の一致を含む）
```

`.bada` か `src/` を変えたら `build.js` を実行して `index.html` も一緒にコミットしてください
（ワークフローが `--check` で確認します）。
