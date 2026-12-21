# bada-apk-sign — 決まった鍵で、APK に署名し直す (上書きインストールのため)

Android は、インストール済みのアプリと**同じ鍵**で署名された APK だけを、上書きインストールできます。
この手順は、Secrets に置いた 1 つの鍵で、ビルドした APK に署名を付け直します。このリポジトリの、APK を作るビルドは、すべてこれを使います。

## 鍵の置き場所

GitHub の Settings → Secrets and variables → Actions に、次の 2 つを登録します (全部のアプリで、同じ 2 つを使います)。

| 名前 | 中身 |
|---|---|
| `BADAMOSTIK_KEYSTORE_B64` (または `BADA_KEYSTORE_B64`) | 鍵の入れ物 (PKCS12) を base64 にしたもの |
| `BADAMOSTIK_KEYSTORE_PASSWORD` (または `BADA_KEYSTORE_PASSWORD`) | そのパスワード |

鍵は、リポジトリには入れません。Secrets の値は、暗号化されて保存され、登録したあとは読み出せません。

## 動き

- 鍵がある: APK を、その鍵で署名し直します (ファイル名は同じ)。証明書の指紋を、ビルドの記録に書きます。
- 鍵が無い: APK は変えません。使い捨ての鍵で、写しに 2 回署名してみて、手順が動くことだけ確かめます。
- 道具が無い・うまくいかない: 警告して、元の APK のままにします。ビルドは止めません。

## 使い方 (ワークフローに入れる)

```yaml
      - name: Stable-key APK signature (update installs)
        uses: ./.github/actions/bada-apk-sign
        with:
          files: out/*.apk
          keystore-b64: ${{ secrets.BADA_KEYSTORE_B64 || secrets.BADAMOSTIK_KEYSTORE_B64 }}
          keystore-password: ${{ secrets.BADA_KEYSTORE_PASSWORD || secrets.BADAMOSTIK_KEYSTORE_PASSWORD }}
```

このあとに `bada-sign` (鍵を持たない署名) を置くと、署名し直したあとの APK が、本物であることも記録されます。

## 知っておくこと

- **はじめの 1 回は、前の版をアンインストールしてから入れます。** これまでの APK は、ビルドごとに違う鍵で署名されているためです。その次の版から、上書きできます。
  (BadaMostik だけは、署名した版に別の識別子 `…badamostik.signed` を付けているので、前の版を消さなくても、並んで入ります。)
- 鍵をなくすか、取り替えると、また 1 回アンインストールが要ります。
- 上書きするには、版の番号が、前より大きいことも要ります。
