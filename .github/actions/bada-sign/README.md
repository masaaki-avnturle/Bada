# bada-sign — 鍵を持たないデジタル署名

配布するファイル (APK・EXE・deb・AppImage・ISO など) に、デジタル署名を付けて、その場で検証する、共通の手順です。
このリポジトリの、アプリのビルド (`.github/workflows/*.yml`) は、すべてこれを使います。新しいアプリを足すときも、同じ 4 行を入れます。

## 仕組み

- GitHub の **Artifact Attestations** (中身は Sigstore) を使います。
- ビルドのたびに、GitHub が、その回かぎりの証明書を出します。証明書には「このリポジトリの、このワークフローが、このコミットから作った」と書かれます。
- **秘密の鍵は、どこにもありません。** リポジトリにも、Secrets にも置きません。だから、鍵が漏れることがなく、リポジトリが危なくなりません。
- 署名は、ファイルの SHA-256 に結びつきます。ほかの人が作ったファイルや、1 ビットでも書き換えたファイルは、検証に通りません。ほかのリポジトリからは、このリポジトリの署名を作れません。
- アプリの名前・識別子・ファイル名は、変えません。機能や命名とは、ぶつかりません。

## 使い方 (ワークフローに入れる)

```yaml
permissions:
  contents: write
  id-token: write        # 署名のため
  attestations: write    # 署名のため

    steps:
      - uses: actions/checkout@v4
      # … ビルド …
      - name: Keyless digital signature (no secret key anywhere)
        uses: ./.github/actions/bada-sign
        with:
          files: out/*.apk
```

`files` は、1 行に 1 つ。`*` が使えます。合うファイルが無ければ、何もせずに先へ進みます。

## 確かめ方 (ダウンロードした人)

- GitHub CLI がある場合: `gh attestation verify <ファイル> --repo masaaki-avnturle/Bada`
- 無い場合: リポジトリの「Attestations」のページ (`https://github.com/masaaki-avnturle/Bada/attestations`) に、署名したファイルの名前と SHA-256 が並びます。手元のファイルの SHA-256 と同じなら、本物です。

## できないこと

- **Android の上書きインストールは、これではできません。** Android は、APK の中に入っている署名 (ずっと同じ鍵) を見ます。同じ鍵を使い続けるには、秘密の鍵をどこかに置く必要があります。置かないかぎり、新しい版を入れるときは、前の版をアンインストールします。
- **Windows の警告 (SmartScreen) は、消えません。** 消すには、認証局から買う証明書が要ります。
- 署名が示すのは「このリポジトリのビルドが作ったファイルである」ことだけです。アプリの中身が正しいことの保証ではありません。
- 公開のリポジトリで使える仕組みです。リポジトリを非公開にすると、プランによっては使えなくなります。
