#!/usr/bin/env bash
#
# make-release-key.sh — BadaMostik のリリース署名鍵を作り、
#                       GitHub Actions の Secrets まで自動で登録する
#
# Ω-Whispered / Bada — bio_medicine/omega_whispered/tools
#
#   bash tools/make-release-key.sh              # 作成 → Secrets へ自動登録
#   bash tools/make-release-key.sh --print-only # 登録せず、貼る値だけ表示
#   bash tools/make-release-key.sh --name "別名"  # 証明書の CN を変える
#
# 秘密鍵とパスワードは、この端末の中だけで作られます。
# gh コマンドが使えれば、そのまま GitHub の Secrets へ登録まで行います
# (Secrets は書き込み専用で、登録後に読み出すことはできません)。
# 鍵ファイルは ~/.badamostik/ に残るので、必ずバックアップしてください。
#
set -euo pipefail

NAME="BadaMostik"
ALIAS="badamostik"
REPO="${REPO:-masaaki-avnturle/Bada}"
PRINT_ONLY=0

while [ $# -gt 0 ]; do
  case "$1" in
    --print-only) PRINT_ONLY=1; shift ;;
    --name) NAME="${2:?--name には証明書の CN を渡してください}"; shift 2 ;;
    --repo) REPO="${2:?--repo には owner/repo を渡してください}"; shift 2 ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "不明な引数: $1 (--help を見てください)" >&2; exit 1 ;;
  esac
done

OUT="${OUT_DIR:-$HOME/.badamostik}"
KS="$OUT/badamostik-release.keystore"

command -v keytool >/dev/null 2>&1 || {
  echo "keytool が見つかりません。JDK を入れてください (例: sudo apt install default-jdk)。" >&2
  exit 1
}

mkdir -p "$OUT"; chmod 700 "$OUT"

if [ -f "$KS" ]; then
  cat >&2 <<MSG
すでに鍵があります: $KS

作り直すと指紋が変わり、この鍵で署名済みの版が入っている端末へ
上書き更新できなくなります。作り直す場合は、先に今の鍵を安全な場所へ
退避してから、このファイルを削除してください。
MSG
  exit 1
fi

# パスワードは端末内で生成する(人が決めず、入力もしない)
if command -v openssl >/dev/null 2>&1; then
  PASS="$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | cut -c1-28)"
else
  PASS="$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | cut -c1-28)"
fi
[ ${#PASS} -ge 20 ] || { echo "パスワードの生成に失敗しました。" >&2; exit 1; }

echo "鍵を作成しています (4096bit RSA / 有効期限 30 年 / CN=$NAME) …"
keytool -genkeypair -v \
  -keystore "$KS" -alias "$ALIAS" \
  -keyalg RSA -keysize 4096 -validity 10950 -storetype JKS \
  -dname "CN=$NAME, OU=Omega-Whispered, O=$NAME, C=JP" \
  -storepass "$PASS" -keypass "$PASS" >/dev/null 2>&1
chmod 600 "$KS"

FP="$(keytool -list -v -keystore "$KS" -alias "$ALIAS" -storepass "$PASS" 2>/dev/null \
      | grep -i 'SHA256:' | head -1 | awk '{print $2}')"

B64_FILE="$OUT/keystore.base64"
( base64 -w0 < "$KS" 2>/dev/null || base64 < "$KS" | tr -d '\n' ) > "$B64_FILE"
chmod 600 "$B64_FILE"

# パスワードも手元に控えを残す(バックアップ用。権限は本人のみ)
printf '%s\n' "$PASS" > "$OUT/keystore.password"
chmod 600 "$OUT/keystore.password"

echo
echo "作成しました:"
echo "  鍵ファイル   : $KS"
echo "  別名(alias)  : $ALIAS"
echo "  証明書 SHA-256: $FP"
echo "  パスワード控え: $OUT/keystore.password"
echo

REGISTERED=0
if [ "$PRINT_ONLY" -eq 0 ] && command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  echo "gh が使えます。$REPO の Secrets へ登録します …"
  set +e
  gh secret set ANDROID_KEYSTORE_BASE64   --repo "$REPO" < "$B64_FILE"            && \
  printf '%s' "$PASS"  | gh secret set ANDROID_KEYSTORE_PASSWORD --repo "$REPO"   && \
  printf '%s' "$ALIAS" | gh secret set ANDROID_KEY_ALIAS         --repo "$REPO"   && \
  printf '%s' "$PASS"  | gh secret set ANDROID_KEY_PASSWORD      --repo "$REPO"
  RC=$?
  set -e
  if [ $RC -eq 0 ]; then
    REGISTERED=1
    echo
    echo "登録しました。現在の Secrets:"
    gh secret list --repo "$REPO" | grep -i android || true
  else
    echo
    echo "登録に失敗しました（権限不足のことが多いです）。下の値を手で貼ってください。" >&2
  fi
fi

if [ "$REGISTERED" -eq 1 ]; then
  cat <<EOF

============================================================
 完了しました。次のビルドから自動で BadaMostik 名義で署名されます。
============================================================

  証明書 SHA-256: $FP

 ⚠ $KS を必ずバックアップしてください。
   GitHub の Secrets は登録後に読み出せません。この鍵を失うと、
   既存の端末へ上書き更新できる APK を二度と作れなくなります。
   ($OUT をまるごと、USB メモリやパスワード管理ソフトへ保存するのが簡単です)
============================================================
EOF
else
  cat <<EOF

============================================================
 GitHub に登録する 4 つの値
============================================================
Settings → Secrets and variables → Actions → New repository secret

  ANDROID_KEYSTORE_BASE64
  （長いので $B64_FILE の中身をそのまま貼ってください）

  ANDROID_KEYSTORE_PASSWORD
$PASS

  ANDROID_KEY_ALIAS
$ALIAS

  ANDROID_KEY_PASSWORD
$PASS

 ⚠ $KS を必ずバックアップしてください。失うと上書き更新ができなくなります。
============================================================
EOF
fi
