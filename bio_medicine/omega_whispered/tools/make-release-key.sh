#!/usr/bin/env bash
#
# make-release-key.sh — BadaMostik のリリース署名鍵を作り、
#                       GitHub Actions に登録する値をそのまま出力する
#
# Ω-Whispered / Bada — bio_medicine/omega_whispered/tools
#
# 秘密鍵とパスワードは「この端末の中だけ」で作られます。
# リポジトリにも、チャットにも、どこにも送られません。
# 出力された 4 つの値を GitHub の Secrets に貼るだけで、
# 以降のビルドは全自動でこの鍵で署名されます。
#
#   使い方:  bash tools/make-release-key.sh
#            bash tools/make-release-key.sh "別の名前"   # CN を変える場合
#
set -euo pipefail

NAME="${1:-BadaMostik}"
ALIAS="badamostik"
OUT="${OUT_DIR:-$HOME/.badamostik}"
KS="$OUT/badamostik-release.keystore"

command -v keytool >/dev/null 2>&1 || {
  echo "keytool が見つかりません。JDK (例: sudo apt install default-jdk) を入れてください。" >&2
  exit 1
}

mkdir -p "$OUT"
chmod 700 "$OUT"

if [ -f "$KS" ]; then
  echo "すでに鍵があります: $KS"
  echo "作り直すと、旧版のアプリへ上書き更新できなくなります。"
  echo "本当に作り直す場合は、先にこのファイルを別名で保存してから削除してください。"
  exit 1
fi

# パスワードは端末内で生成する(入力も表示もしない)
if command -v openssl >/dev/null 2>&1; then
  PASS="$(openssl rand -base64 24 | tr -d '\n/+=' | cut -c1-24)"
else
  PASS="$(head -c 32 /dev/urandom | base64 | tr -d '\n/+=' | cut -c1-24)"
fi

keytool -genkeypair -v \
  -keystore "$KS" \
  -alias "$ALIAS" \
  -keyalg RSA -keysize 4096 \
  -validity 10950 \
  -storetype JKS \
  -dname "CN=$NAME, OU=Omega-Whispered, O=$NAME, C=JP" \
  -storepass "$PASS" -keypass "$PASS" >/dev/null

chmod 600 "$KS"

FP="$(keytool -list -v -keystore "$KS" -alias "$ALIAS" -storepass "$PASS" \
      | grep -i 'SHA256:' | head -1 | awk '{print $2}')"

cat <<EOF

============================================================
 BadaMostik リリース署名鍵を作成しました
============================================================

  鍵ファイル : $KS
  別名(alias): $ALIAS
  証明書 CN  : $NAME
  有効期限   : 約 30 年
  SHA-256    : $FP

この鍵ファイルは **絶対に失わないでください**。
失うと、同じアプリの更新版を既存の端末へ上書きインストールできなくなります。
(別の鍵で署名した APK は、Android が別アプリ扱いで拒否します。)
バックアップは、リポジトリではなく手元の安全な場所に取ってください。

------------------------------------------------------------
 GitHub に登録する 4 つの値
------------------------------------------------------------
Settings → Secrets and variables → Actions → New repository secret
で、次の 4 つをそのまま登録してください。

  ANDROID_KEYSTORE_BASE64
$(base64 -w0 < "$KS" 2>/dev/null || base64 < "$KS" | tr -d '\n')

  ANDROID_KEYSTORE_PASSWORD
$PASS

  ANDROID_KEY_ALIAS
$ALIAS

  ANDROID_KEY_PASSWORD
$PASS

------------------------------------------------------------
登録したあとは、何もしなくてもビルドのたびに自動でこの鍵で署名されます。
(Secrets が無いあいだは、同梱の固定デバッグ鍵で署名され続けます。)
この画面の内容は、閉じる前に必要な分だけ控えてください。
============================================================
EOF
