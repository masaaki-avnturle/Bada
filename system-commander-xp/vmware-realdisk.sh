#!/usr/bin/env bash
# =====================================================================
#  vmware-realdisk.sh  —  VMware Pro 17 で実ディスクのUbuntuを起動（単体・完結版）
# ---------------------------------------------------------------------
#  これ1本でOK（他スクリプト不要）。クラッシュの原因だった「ディスク全体vmdk」は
#  使いません。VMware純正の「Use individual partitions」で、ESPを外してUbuntu区画
#  だけを渡し、起動は内蔵ISO(SuperGrub2相当)で行う——が唯一クラッシュしない方法。
#
#  やること:
#    1) 起動ヘルパーISO(vmboot-helper.iso)をビルド（内蔵GRUBメニュー）
#    2) /etc/fstab の /boot/efi・swap に nofail を付与（--apply時。自動backup）
#    3) VMwareで「選ぶ区画／外す区画」と正確な操作手順を表示
#
#  使い方:
#    sudo bash vmware-realdisk.sh            # ISO作成＋手順表示（fstabは変更しない）
#    sudo bash vmware-realdisk.sh --apply    # ＋ fstabに nofail を付与
#  オプション: --out DIR（出力先, 既定 ./sysco-out）
# =====================================================================
set -uo pipefail
APPLY=0; OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;; --out) OUT="${2:-}"; shift;;
    -h|--help) sed -n '2,24p' "$0"; exit 0;;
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
BOOTSEP=""; if findmnt /boot >/dev/null 2>&1 && [ "$(findmnt -no SOURCE /boot)" != "$ROOT_DEV" ]; then BOOTSEP="$(findmnt -no SOURCE /boot)"; fi

printf '%s\n' "$(C '1;36' '=== VMware Pro 17 実ディスク起動（単体・完結版）===')"
echo "  root(ext4)  : ${ROOT_DEV:-?}        ← VMwareで ★選ぶ"
[ -n "$BOOTSEP" ] && echo "  /boot       : $BOOTSEP   ← 別区画なら ★選ぶ"
echo "  ESP/EFI     : ${ESP_DEV:-?}        ← VMwareで ★絶対に選ばない（含めるとクラッシュ）"
if command -v lsblk >/dev/null; then echo; lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT 2>/dev/null | sed 's/^/    /'; fi

# ---- 1) ISO ビルド（内蔵grub.cfg） ----
STEP "1) 起動ヘルパーISO をビルド"
need=(); for p in grub-common grub-pc-bin grub-efi-amd64-bin xorriso mtools dosfstools; do dpkg -s "$p" >/dev/null 2>&1 || need+=("$p"); done
if [ "${#need[@]}" -gt 0 ]; then echo "  導入: ${need[*]}"; apt-get update -qq && apt-get install -y -qq "${need[@]}" || echo "  （パッケージ導入で警告）"; fi
if command -v grub-mkrescue >/dev/null; then
  t="$(mktemp -d)"; mkdir -p "$t/boot/grub"
  cat > "$t/boot/grub/grub.cfg" <<'CFG'
set timeout=20
set default=0
insmod all_video; insmod gfxterm; insmod part_gpt; insmod part_msdos; insmod lvm
insmod ext2; insmod btrfs; insmod xfs; insmod fat; insmod search; insmod search_fs_file
insmod configfile; insmod chain; insmod normal; insmod echo; insmod ls
if loadfont unicode ; then set gfxmode=auto ; terminal_output gfxterm ; fi
menuentry "1) 自動検出して Linux を起動 (root内 /boot/grub/grub.cfg)" {
  search --no-floppy --set=root --file /boot/grub/grub.cfg
  if [ -e ($root)/boot/grub/grub.cfg ]; then configfile ($root)/boot/grub/grub.cfg
  else echo "見つかりません。2)や4)を試す"; sleep 5; fi
}
menuentry "2) /boot が別区画 (/grub/grub.cfg)" {
  search --no-floppy --set=root --file /grub/grub.cfg
  if [ -e ($root)/grub/grub.cfg ]; then configfile ($root)/grub/grub.cfg ; else echo 無し; sleep 5; fi
}
menuentry "3) EFIローダーを探して起動" {
  for e in /EFI/ubuntu/grubx64.efi /EFI/ubuntu/shimx64.efi /EFI/debian/grubx64.efi /EFI/BOOT/BOOTX64.EFI ; do
    search --no-floppy --set=root --file "$e"
    if [ -e ($root)$e ]; then chainloader ($root)$e; boot; fi
  done ; echo 無し; sleep 5
}
menuentry "4) パーティション一覧 (ls)" { ls; echo "例: set root=(hd0,gpt4); configfile (\$root)/boot/grub/grub.cfg"; echo Enter; read }
menuentry "5) GRUB コマンドライン" { echo "ls → set root=(hdX,gptY) → configfile (\$root)/boot/grub/grub.cfg" }
menuentry "再起動" { reboot }
menuentry "電源オフ" { halt }
CFG
  grub-mkrescue -o "$OUT/vmboot-helper.iso" "$t" --modules="part_gpt part_msdos fat ext2 search configfile normal chain" >/dev/null 2>&1 \
    && echo "  $(C '1;32' "作成: $OUT/vmboot-helper.iso")  ($(du -h "$OUT/vmboot-helper.iso" 2>/dev/null | cut -f1))" \
    || echo "  ISOビルド失敗（grub-mkrescue）"
  rm -rf "$t"
else
  echo "  grub-mkrescue が使えません。ISOは後で作成してください。"
fi

# ---- 2) fstab nofail ----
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

# ---- 3) VMware 手順 ----
STEP "3) VMware Pro 17 の手順（純正ダイアログ・クラッシュ回避）"
cat <<NEXT
  事前(Windows):
    ① 高速スタートアップOFF:  powercfg /h off
    ② 渡す区画のドライブ文字を削除（ディスクの管理）
    ③ VMware は【管理者として実行】
  VMware:
    1) 新規VM → Custom → Linux/Ubuntu 64bit
       Options→Advanced→Firmware=UEFI、Secure Boot オフ
    2) ディスク:「Use a physical disk」→ Ubuntuの入ったPhysicalDrive
       →「Use individual partitions」
    3) チェックする区画:
         ✅ ${ROOT_DEV:-ext4 root}$( [ -n "$BOOTSEP" ] && echo "   ✅ ${BOOTSEP}(/boot)" )
         ❌ ${ESP_DEV:-EFI/ESP}  ← EFI/ESP は必ず外す（クラッシュ原因）
         ❌ Windows NTFS / 回復区画 も外す
    4) ディスクのバス: SATA か IDE（SCSIでの物理起動は非対応）
    5) CD/DVD に  $OUT/vmboot-helper.iso  を追加し、起動順をCD優先
    6) ▶ 起動 → GRUBメニュー「1) 自動検出して起動」で実ディスクの Ubuntu が起動

$(C '1;33' 'クラッシュ時チェック:') EFI/ESPを外したか / 高速スタートアップOFFか /
  対象区画のドライブ文字を消したか / 管理者で起動したか / SCSIを選んでないか。
NEXT
