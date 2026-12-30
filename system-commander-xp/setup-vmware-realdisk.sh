#!/usr/bin/env bash
# =====================================================================
#  setup-vmware-realdisk.sh — VMware Pro 17 実ディスク起動の“Ubuntu側準備”一発
# ---------------------------------------------------------------------
#  クラッシュの原因は「自作のディスク全体vmdk」。正解は VMware純正の
#  「Use individual partitions」に任せること。このスクリプトは Ubuntu 側の
#  準備だけを安全に行い、VMwareでの正確な操作手順を表示します。
#    1) 起動ヘルパーISO(SuperGrub2相当)をビルド
#    2) /etc/fstab の /boot/efi・swap に nofail を付与（--apply時）
#    3) VMwareで選ぶべき区画と手順を表示（ESPは絶対に選ばない）
#  （実ディスクのパーティションは VMware純正ダイアログが安全にマップします）
#
#  使い方:
#    sudo bash setup-vmware-realdisk.sh            # ドライラン（ISOは作る）
#    sudo bash setup-vmware-realdisk.sh --apply    # fstabにnofailも付与
#  オプション: --out DIR（ISO出力, 既定 ./sysco-out）
# =====================================================================
set -uo pipefail
APPLY=0; OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;; --out) OUT="${2:-}"; shift;;
    -h|--help) sed -n '2,22p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac; shift
done
C(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
STEP(){ printf '\n%s\n' "$(C '1;35' "#### $* ####")"; }
die(){ printf '%s\n' "$(C '1;31' "中断: $*")" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -n "$OUT" ] || OUT="$HERE/sysco-out"; mkdir -p "$OUT"

ROOT_DEV="$(findmnt -no SOURCE / 2>/dev/null || true)"
ESP_DEV="$(findmnt -no SOURCE /boot/efi 2>/dev/null || true)"
ID="$( . /etc/os-release 2>/dev/null; echo "${ID:-linux}" )"; ID="$(printf '%s' "$ID" | tr -cd 'a-zA-Z0-9_-')"
VB="$(lsblk -rno NAME,PARTLABEL 2>/dev/null | awk -v l="VMBOOT_${ID:-linux}" '$2==l{print "/dev/"$1}' | head -n1)"

printf '%s\n' "$(C '1;36' '=== VMware Pro 17 実ディスク起動：Ubuntu側準備 ===')"
echo "  root(ext4)      : ${ROOT_DEV:-?}   ← VMwareで★選ぶ"
echo "  ESP/EFI         : ${ESP_DEV:-?}   ← VMwareで★絶対に選ばない（含めるとクラッシュ）"
echo "  非ESP FAT32     : ${VB:-（無し。make-vmboot-fat.sh で作成可）}   ← あれば選んでよい"

STEP "1) 起動ヘルパーISO をビルド"
if [ -x "$HERE/build-vmboot-iso.sh" ]; then
  bash "$HERE/build-vmboot-iso.sh" "$OUT/vmboot-helper.iso" >/dev/null 2>&1 && echo "  作成: $OUT/vmboot-helper.iso" || echo "  ISOビルド警告"
else
  echo "  build-vmboot-iso.sh が無いためスキップ（zipを丸ごと展開してください）"
fi

STEP "2) fstab の /boot/efi・swap に nofail を付与"
if [ "$APPLY" -eq 1 ]; then
  cp -a /etc/fstab "/root/fstab.bak.$(date +%s)"
  awk 'BEGIN{OFS="\t"}
    /^[[:space:]]*#/{print;next}
    ($2=="/boot/efi")||($3=="swap")||($2=="none"&&$3=="swap"){ if($4!~/(^|,)nofail(,|$)/)$4=$4",nofail"; print; next }
    {print}' /etc/fstab > /etc/fstab.new && mv /etc/fstab.new /etc/fstab
  echo "  付与後:"; grep -nE '/boot/efi|swap' /etc/fstab | sed 's/^/    /' || true
  echo "  バックアップ: /root/fstab.bak.*"
else
  echo "  $(C '1;33' 'ドライラン。--apply で付与。現状:')"; grep -nE '/boot/efi|swap' /etc/fstab | sed 's/^/    /' || echo "    対象行なし"
fi

STEP "3) VMware 側の手順（純正ダイアログ・クラッシュ回避）"
cat <<NEXT
  事前(Windows): ①高速スタートアップOFF(powercfg /h off) ②対象区画のドライブ文字を削除
                 ③VMwareは【管理者として実行】
  1) 新規VM → Custom → Linux/Ubuntu 64bit → Firmware=UEFI, SecureBootオフ
  2) ディスク: 「Use a physical disk」→ 対象PhysicalDrive → 「Use individual partitions」
  3) チェックする区画:
       ✅ ${ROOT_DEV:-ext4 root}$( [ -n "$VB" ] && echo "   ✅ ${VB}(非ESP FAT32)" )
       ❌ ${ESP_DEV:-EFI/ESP}（EFI/ESP）   ❌ Windows NTFS / 回復区画
  4) バスは SATA か IDE（SCSIでの物理起動は非対応）
  5) CD/DVD に $OUT/vmboot-helper.iso を追加し、起動順をCD優先
  6) ▶ 起動 → GRUB「1) 自動検出して起動」で実ディスクの Ubuntu が起動

$(C '1;33' 'クラッシュ時の最頻出原因:') EFI/ESPを含めている / 高速スタートアップON /
  対象区画にドライブ文字が残っている / 管理者で起動していない / SCSIを選んだ。
詳細は VMWARE-PRO17-REALDISK.md 参照。
NEXT
