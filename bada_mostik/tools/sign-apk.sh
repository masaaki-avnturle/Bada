#!/usr/bin/env bash
# BadaMostik の APK に、決まった鍵でデジタル署名を付け直す (上書きインストールのため)
#
# Android は、インストール済みのアプリと「同じ鍵」で署名された APK だけを、上書きインストールできる。
# これまでの APK は、ビルドのたびに作られる使い捨ての鍵 (デバッグ鍵) で署名されていたので、上書きできなかった。
#
#   KEYSTORE_PASSWORD=… bada_mostik/tools/sign-apk.sh <入力の APK> <出力の APK> <鍵の入れ物 (.p12)> [別名]
#
# 鍵の入れ物とパスワードは、リポジトリに入れない (GitHub の Secrets に置く)。パスワードは、環境変数で渡す。
set -euo pipefail
IN="$1"; OUT="$2"; KS="$3"; ALIAS="${4:-badamostik}"
: "${KEYSTORE_PASSWORD:?KEYSTORE_PASSWORD が空です}"
BT="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}/build-tools"
TOOLS="$(ls -d "$BT"/*/ 2>/dev/null | sort -V | tail -1)"
[ -x "${TOOLS}apksigner" ] || { echo "apksigner が見つかりません ($BT)" >&2; exit 1; }
TMP="$(mktemp -d)"
"${TOOLS}zipalign" -f -p 4 "$IN" "$TMP/aligned.apk"
"${TOOLS}apksigner" sign --ks "$KS" --ks-key-alias "$ALIAS" --ks-pass env:KEYSTORE_PASSWORD --key-pass env:KEYSTORE_PASSWORD --out "$OUT" "$TMP/aligned.apk"
rm -rf "$TMP" "$OUT.idsig"
"${TOOLS}apksigner" verify --print-certs "$OUT" | grep -E "certificate (DN|SHA-256)"
