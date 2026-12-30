#!/usr/bin/env bash
# =====================================================================
#  export-ubuntu-vmdk.sh
#  Ubuntu の root パーティションを「vmdk 仮想ディスク」に書き出す。
#  VMware が1台のシステムディスクの個別パーティションを raw で掴めず
#  「指定したパラメータの1つが無効です」になる場合の“確実な代替”。
#  rawマッピングを使わないのでエラーは出ません。
#
#  ★ 一貫性のため、できれば「Ubuntu ライブUSB」で起動してから実行してください
#     （対象パーティションが未マウントのときに書き出すのが安全）。
#     起動中の / を書き出す場合は --force が必要（初回起動時に自動fsckされます）。
#
#  使い方:
#    sudo bash export-ubuntu-vmdk.sh --out /mnt/data/ubuntu-root.vmdk           # ドライラン
#    sudo bash export-ubuntu-vmdk.sh --out /mnt/data/ubuntu-root.vmdk --apply
#  オプション:
#    --part /dev/sda4   書き出す元（既定: いまの / のデバイス）
#    --out  PATH.vmdk   出力先（別ドライブ推奨。元の使用量ぶんの空きが必要）
#    --force            元が read-write マウント中でも実行（非推奨）
# =====================================================================
set -euo pipefail
APPLY=0; FORCE=0; PART=""; OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;; --force) FORCE=1;;
    --part) PART="${2:-}"; shift;; --out) OUT="${2:-}"; shift;;
    -h|--help) sed -n '2,24p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac; shift
done
c(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
die(){ printf '%s\n' "$(c '1;31' "中断: $*")" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"

[ -n "$PART" ] || PART="$(findmnt -no SOURCE / )"
[ -b "$PART" ] || die "ブロックデバイスがありません: $PART"
[ -n "$OUT" ] || die "--out で出力先(.vmdk)を指定してください。"
case "$OUT" in *.vmdk) : ;; *) OUT="$OUT.vmdk";; esac

MP="$(findmnt -rno TARGET "$PART" 2>/dev/null | head -n1 || true)"
RW=0; if [ -n "$MP" ]; then findmnt -rno OPTIONS "$PART" | grep -qw rw && RW=1; fi

printf '\n%s\n' "$(c '1;36' '==== 書き出し内容 ====')"
echo "  元パーティション : $PART  ($(blkid -o value -s TYPE "$PART" 2>/dev/null) / $(lsblk -no SIZE "$PART" | head -n1))"
echo "  マウント状態     : ${MP:-未マウント}$([ "$RW" -eq 1 ] && echo '  (read-write)')"
echo "  出力先           : $OUT"
echo "  コマンド         : qemu-img convert -p -O vmdk $PART $OUT"

if [ "$RW" -eq 1 ] && [ "$FORCE" -ne 1 ]; then
  die "元が read-write でマウント中（$MP）。一貫性のため Ubuntu ライブUSBで起動して実行するか、
     どうしても今やるなら --force（初回起動で自動fsckされます）。"
fi

if [ "$APPLY" -ne 1 ]; then
  printf '%s\n' "$(c '1;33' 'ドライラン（無変更）。実行は --apply を付けてください。')"
  echo "※ 出力先ドライブに「$PART の使用量」ぶんの空きがあることを確認してください。"
  exit 0
fi

command -v qemu-img >/dev/null || { echo "qemu-img を導入します..."; apt-get update -qq && apt-get install -y -qq qemu-utils; }
mkdir -p "$(dirname "$OUT")"
echo "$(c '1;32' '書き出し開始...')（サイズにより時間がかかります）"
qemu-img convert -p -O vmdk "$PART" "$OUT"
sync
echo
echo "$(c '1;32' "完了: $OUT")  ($(du -h "$OUT" | cut -f1))"
cat <<NEXT

VMware 側:
  1) 新規VM（Linux/Ubuntu, Firmware=UEFI, Secure Boot オフ）。
  2) ハードディスク → 「既存の仮想ディスクを使用」で  $OUT  を追加。
  3) CD/DVD に  vmboot-helper.iso  を接続（起動順CD優先）。
  4) 起動 → ISOメニュー「1) 自動検出して Linux を起動」→ この vmdk 内の Ubuntu が起動。
  ※ これはコピーです。以後 VM とネイティブ Ubuntu は別物（同期しません）。
NEXT
