# Bada Boot Center — 配布パッケージ (APK / Windows / Ubuntu / HTML)

**本体は自己完結の単一 HTML** [`../bada-boot-center.html`](../bada-boot-center.html)（Bifröst ランチャー）。
`bada://sysco`（量子重ね合わせ）・`bada://penrose`（ペンローズ図式）・`bada://patchguarde`
（実ディスク不具合ガード + 量子封緘）の 3 アプリを **Blob の iframe で隔離起動**して内蔵しています。
依存ゼロ・オフライン動作。

## ダウンロード / 形式

| 形式 | ファイル | 入手 |
|:---|:---|:---|
| **HTML**（最速・インストール不要） | `bada-boot-center.html` | リポジトリからダウンロードしてダブルクリック |
| **Android APK** | `bada-boot-center-debug.apk` | [Releases](https://github.com/masaaki-avnturle/Bada/releases)（提供元不明アプリの許可が必要） |
| **Windows 10/11 EXE** | `BadaBootCenter-*-x64.exe`（NSIS / ポータブル） | Releases |
| **Ubuntu** | `BadaBootCenter-*-x86_64.AppImage` / `BadaBootCenter-*-amd64.deb` | Releases |

## ビルド方法

ネイティブ版は [`badabootcenter-app-build.yml`](../../.github/workflows/badabootcenter-app-build.yml) が
ビルドします。

- **タグで Release へ**: `badabootcenter-v*`（例 `badabootcenter-v1.0.2`）を push → APK/EXE/AppImage/deb が Release に添付。成果物名は `package.json` の `version`（現在 1.0.2）を反映して `BadaBootCenter-1.0.2-*` になります。
- **手動**: Actions の `workflow_dispatch` で `release_tag` を指定（空欄なら Actions アーティファクトのみ）。

ワークフローは本体 `../bada-boot-center.html` を `app/www/index.html` として各ラッパーに同梱します
（Cordova=APK、Electron=Windows/Ubuntu）。

## ローカルで動かす（開発）

```bash
# Windows/Ubuntu (Electron)
mkdir -p system-commander-xp/app/www
cp system-commander-xp/bada-boot-center.html system-commander-xp/app/www/index.html
cd system-commander-xp/app/electron && npm install && npm start      # 起動
npm run dist         # Windows EXE
npm run dist:linux   # Ubuntu AppImage + deb
```

## 構成

```
system-commander-xp/
  bada-boot-center.html         ← 本体 (3 アプリ内蔵・自己完結)
  bada-sysco.html               ← 個別: 量子重ね合わせ
  bada-penrose-studio.html      ← 個別: ペンローズ図式
  bada-patchguarde.html         ← 個別: 実ディスク不具合ガード + 量子封緘
  app/
    electron/{main.js,preload.js,package.json}   ← Windows/Ubuntu ラッパー
    cordova/config.xml                           ← Android APK 設定
    www/index.html               ← ビルド時に生成 (本体のコピー / .gitignore 済)
```

> 個別アプリ（sysco / penrose / patchguarde）も、それぞれ単一 HTML でそのまま開けます。
> APK/EXE/AppImage は 3 アプリ結合版の Bada Boot Center を 1 本に同梱します。
