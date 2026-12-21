#!/usr/bin/env bash
# APK に、決まった鍵でデジタル署名を付け直す (Android の上書きインストールのため)。どのアプリのビルドからも使う。
#   FILES (1 行に 1 つ。* が使える)・KEYSTORE_B64・KEYSTORE_PASSWORD を、環境変数で受け取る。
# 鍵が無いとき: 何も変えない。代わりに、使い捨ての鍵で、写しに署名してみて、手順が動くことだけ確かめる。
# 道具 (apksigner) が無いとき・うまくいかないとき: 警告して、元の APK のままにする (ビルドは止めない)。
set -uo pipefail
warn() { echo "::warning::$1"; }
BT="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}/build-tools"
TOOLS="$(ls -d "$BT"/*/ 2>/dev/null | sort -V | tail -1)"
if [ -z "$TOOLS" ] || [ ! -x "${TOOLS}apksigner" ]; then warn "apksigner が見つからないので、APK の署名は付け直しません"; exit 0; fi
APKS=()
while IFS= read -r pattern; do [ -n "$pattern" ] || continue; for f in $pattern; do [ -f "$f" ] && APKS+=("$f"); done; done <<< "${FILES:-}"
if [ "${#APKS[@]}" = 0 ]; then echo "::notice::署名する APK がありません (飛ばします)"; exit 0; fi
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
sign_one() {  # 入力 出力 鍵の入れ物
  "${TOOLS}zipalign" -f -p 4 "$1" "$TMP/aligned.apk" && "${TOOLS}apksigner" sign --ks "$3" --ks-key-alias badamostik --ks-pass env:KEYSTORE_PASSWORD --key-pass env:KEYSTORE_PASSWORD --out "$2" "$TMP/aligned.apk" && rm -f "$2.idsig" && "${TOOLS}apksigner" verify --print-certs "$2" | grep -E "certificate (DN|SHA-256)"
}
if [ -n "${KEYSTORE_B64:-}" ] && [ -n "${KEYSTORE_PASSWORD:-}" ]; then
  echo "$KEYSTORE_B64" | base64 -d > "$TMP/key.p12" || { warn "鍵を読めないので、APK の署名は付け直しません"; exit 0; }
  for f in "${APKS[@]}"; do
    if sign_one "$f" "$TMP/signed.apk" "$TMP/key.p12" > "$TMP/cert.txt"; then
      cp "$TMP/signed.apk" "$f"; echo "決まった鍵で署名しました: $f"; cat "$TMP/cert.txt"
      echo "決まった鍵で署名: $(basename "$f") — $(grep SHA-256 "$TMP/cert.txt" | head -1)" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
    else warn "署名に失敗したので、元の APK のままにします: $f"; fi
  done
else
  export KEYSTORE_PASSWORD="selftest-$RANDOM$RANDOM"
  if keytool -genkeypair -keystore "$TMP/self.p12" -storetype PKCS12 -storepass "$KEYSTORE_PASSWORD" -alias badamostik -keyalg RSA -keysize 2048 -validity 30 -dname "CN=Bada selftest" > /dev/null 2>&1 \
     && sign_one "${APKS[0]}" "$TMP/a.apk" "$TMP/self.p12" > "$TMP/a.txt" && sign_one "${APKS[0]}" "$TMP/b.apk" "$TMP/self.p12" > "$TMP/b.txt" && cmp -s "$TMP/a.txt" "$TMP/b.txt" && grep -q "CN=Bada selftest" "$TMP/a.txt"; then
    echo "::notice::署名の鍵 (Secrets) が無いので、APK は使い捨ての鍵のままです (上書きインストールはできません)。署名の手順そのものは、使い捨ての鍵で試して、動きました。"
  else warn "署名の鍵 (Secrets) がありません。使い捨ての鍵での試しも、うまくいきませんでした。"; fi
fi
exit 0
