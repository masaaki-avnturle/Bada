#!/usr/bin/env bash
# =====================================================================
#  sysco-setup.sh  —  System Commander XP 一括セットアップ（自己完結・単一ファイル）
# ---------------------------------------------------------------------
#  これまでの要求を1本で:
#    [1] 診断                 … UEFI/ESP/各パーティションを表示（読み取りのみ）
#    [2] VM起動ヘルパーISOを作成 … Super GRUB2相当のISO（非破壊）。VMのCDに接続して使う
#    [3] VMware用 FAT32(非ESP)区画を作成 … WindowsがロックしないブートFAT32を追加
#    [4] ネイティブ分離（専用ESP） … 共有ESPから、この distro のGRUBを専用ESPへ移す
#    [5] まとめて実行（2→3→4 を順に）
#
#  安全設計:
#    - 破壊的操作([3][4])は必ず「ドライラン表示 → YES入力」を挟む。
#    - 変更前に GPT表/fstab/ESP を自動バックアップ。既存データ・Windowsには触れない。
#    - [2][1] は非破壊。
#
#  使い方（Ubuntu等で）:
#    sudo bash sysco-setup.sh            # 対話メニュー（おすすめ）
#    sudo bash sysco-setup.sh diagnose
#    sudo bash sysco-setup.sh build-iso [出力.iso]
#    sudo bash sysco-setup.sh vmboot-part [--apply]
#    sudo bash sysco-setup.sh split-esp  [--apply]
#  共通オプション: --disk /dev/sda  --size 512MiB  --id ubuntu  --yes
# =====================================================================
set -euo pipefail

APPLY=0; ASSUME_YES=0; DISK=""; SIZE="512MiB"; ID=""; CMD=""; ISO_OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;;
    --yes|-y) ASSUME_YES=1;;
    --disk) DISK="${2:-}"; shift;;
    --size) SIZE="${2:-}"; shift;;
    --id)   ID="${2:-}"; shift;;
    -h|--help) sed -n '2,30p' "$0"; exit 0;;
    diagnose|build-iso|vmboot-part|split-esp|menu) CMD="$1";;
    *) if [ -z "$CMD" ]; then echo "不明な引数: $1"; exit 2; else ISO_OUT="$1"; fi;;
  esac
  shift
done

c(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
log(){ printf '%s\n' "$*"; }
section(){ printf '\n%s\n' "$(c '1;36' "==== $* ====")"; }
die(){ printf '%s\n' "$(c '1;31' "中断: $*")" >&2; exit 1; }
confirm(){ [ "$ASSUME_YES" -eq 1 ] && return 0; local a; read -r -p "$1 続行するには YES と入力: " a; [ "$a" = YES ]; }
need_root(){ [ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"; }

# ---------- 共通の環境検出（読み取り） ----------
detect_env(){
  [ -d /sys/firmware/efi ] || die "UEFIで起動していません（このスクリプトはUEFI用）。"
  ROOT_DEV="$(findmnt -no SOURCE / )" || die "/ のデバイスが取れません"
  if findmnt /boot >/dev/null 2>&1 && [ "$(findmnt -no SOURCE /boot)" != "$ROOT_DEV" ]; then
    BOOT_DEV="$(findmnt -no SOURCE /boot)"; CFG_PATH="/grub/grub.cfg"
  else
    BOOT_DEV="$ROOT_DEV"; CFG_PATH="/boot/grub/grub.cfg"
  fi
  BOOT_UUID="$(blkid -o value -s UUID "$BOOT_DEV" 2>/dev/null || true)"
  OLD_ESP_DEV="$(findmnt -no SOURCE /boot/efi 2>/dev/null || true)"
  OLD_ESP_UUID="$(blkid -o value -s UUID "$OLD_ESP_DEV" 2>/dev/null || true)"
  if [ -z "$DISK" ]; then
    local base; base="$(lsblk -no PKNAME "$ROOT_DEV" | head -n1)"; [ -n "$base" ] || die "ディスク特定不可。--disk 指定を。"
    DISK="/dev/$base"
  fi
  [ -b "$DISK" ] || die "ブロックデバイスがありません: $DISK"
  if [ -z "$ID" ]; then ID="$( . /etc/os-release 2>/dev/null; echo "${ID:-linux}" )"; fi
  ID="$(printf '%s' "$ID" | tr -cd 'a-zA-Z0-9_-')"; [ -n "$ID" ] || ID="linux"
  size_mib="$(printf '%s' "$SIZE" | sed -E 's/[^0-9].*$//')"
  case "$SIZE" in *G*|*g*) size_mib=$((size_mib*1024));; esac
  [ "$size_mib" -ge 100 ] 2>/dev/null || size_mib=512
  FREE_MIB="$(parted -sm "$DISK" unit MiB print free 2>/dev/null | awk -F: '/free;/{gsub("MiB","",$4); if($4+0>m)m=$4+0} END{printf "%d", m}')"
}
find_by_plabel(){ lsblk -rno NAME,PARTLABEL "$DISK" 2>/dev/null | awk -v l="$1" '$2==l{print "/dev/"$1}' | head -n1; }
run(){ if [ "$APPLY" -eq 1 ]; then printf '  %s %s\n' "$(c '1;32' [RUN])" "$*"; "$@"; else printf '  %s %s\n' "$(c '1;33' [DRY])" "$*"; fi; }
ensure_pkg(){ for p in "$@"; do dpkg -s "$p" >/dev/null 2>&1 || { NEED+=("$p"); }; done; }
apt_install(){ NEED=(); ensure_pkg "$@"; [ ${#NEED[@]} -eq 0 ] && return 0
  log "  導入が必要: ${NEED[*]}"; run apt-get update -qq; run apt-get install -y -qq "${NEED[@]}"; }

# =====================================================================
#  [1] 診断（読み取り）
# =====================================================================
do_diagnose(){
  detect_env
  section "診断（読み取りのみ）"
  log "  起動方式     : UEFI"
  log "  対象ディスク : $DISK"
  log "  現在のESP    : ${OLD_ESP_DEV:-なし}  (UUID=${OLD_ESP_UUID:-?})  ← Windowsと共有の可能性"
  log "  この distro  : $ID   (/ = $ROOT_DEV, boot元 $BOOT_DEV)"
  log "  空き領域(最大): ${FREE_MIB:-0} MiB"
  section "パーティション一覧"
  lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT,LABEL "$DISK" 2>/dev/null || lsblk -f "$DISK"
  section "UEFIブートエントリ"
  efibootmgr -v 2>/dev/null | sed 's/^/  /' || log "  efibootmgr 不可（sudo? Secure Boot?）"
  log ""
  log "$(c '1;37' 'ヒント'): ESPはWindowsがロックするためVMwareに渡せません。"
  log "  → VMwareは [2]ISO か [3]FAT32区画 を使い、root(ext4)だけ渡すのが確実。"
}

# =====================================================================
#  [2] VM起動ヘルパーISO（非破壊）
# =====================================================================
ISO_GRUBCFG(){ cat <<'CFG'
set timeout=20
set default=0
set pager=1
insmod all_video; insmod gfxterm; insmod part_gpt; insmod part_msdos; insmod lvm
insmod ext2; insmod btrfs; insmod xfs; insmod fat; insmod search; insmod search_fs_file
insmod configfile; insmod chain; insmod normal; insmod echo; insmod ls
if loadfont unicode ; then set gfxmode=auto ; terminal_output gfxterm ; fi
menuentry "1) 自動検出して Linux を起動 (root内 /boot/grub/grub.cfg)" {
  search --no-floppy --set=root --file /boot/grub/grub.cfg
  if [ -e ($root)/boot/grub/grub.cfg ]; then configfile ($root)/boot/grub/grub.cfg
  else echo "見つかりません。2)や4)を試してください"; sleep 5; fi
}
menuentry "2) 自動検出 (/boot が別パーティション /grub/grub.cfg)" {
  search --no-floppy --set=root --file /grub/grub.cfg
  if [ -e ($root)/grub/grub.cfg ]; then configfile ($root)/grub/grub.cfg
  else echo "見つかりません"; sleep 5; fi
}
menuentry "3) EFIローダーを探して起動 (ESPも渡した場合)" {
  for e in /EFI/ubuntu/grubx64.efi /EFI/ubuntu/shimx64.efi /EFI/debian/grubx64.efi /EFI/fedora/grubx64.efi /EFI/BOOT/BOOTX64.EFI ; do
    search --no-floppy --set=root --file "$e"
    if [ -e ($root)$e ]; then echo "起動: $root$e"; chainloader ($root)$e; boot; fi
  done
  echo "EFIローダー無し"; sleep 5
}
menuentry "4) パーティション一覧 (ls)" { ls; echo "例: set root=(hd0,gpt4); configfile (\$root)/boot/grub/grub.cfg"; echo Enterで戻る; read }
menuentry "5) GRUB コマンドライン" { echo "ls → set root=(hdX,gptY) → configfile (\$root)/boot/grub/grub.cfg" }
menuentry "再起動" { reboot }
menuentry "電源オフ" { halt }
CFG
}
do_build_iso(){
  need_root
  local APPLY=1   # ISOビルドは非破壊なので常に実際に実行（apt導入含む）
  local out="${ISO_OUT:-$PWD/vmboot-helper.iso}"
  section "[2] VM起動ヘルパーISOをビルド（非破壊）"
  apt_install grub-common grub-pc-bin grub-efi-amd64-bin xorriso mtools dosfstools
  command -v grub-mkrescue >/dev/null || die "grub-mkrescue が使えません。"
  local t; t="$(mktemp -d)"; mkdir -p "$t/boot/grub"; ISO_GRUBCFG > "$t/boot/grub/grub.cfg"
  log "  出力: $out"
  grub-mkrescue -o "$out" "$t" --modules="part_gpt part_msdos fat ext2 search configfile normal chain" 2>&1 | tail -3
  rm -rf "$t"
  [ -f "$out" ] || die "ISOの生成に失敗しました。"
  log "$(c '1;32' "完成: $out")  ($(du -h "$out" | cut -f1))"
  log "  使い方: VMのCD/DVDにこのISOを接続→起動順CD優先→物理ディスクはroot(ext4)だけ渡す→メニュー1)で起動。"
}

# =====================================================================
#  [3] VMware用 FAT32(非ESP)ブート区画を作成（追加のみ・破壊的[新区画作成]）
# =====================================================================
do_vmboot_part(){
  need_root; detect_env
  command -v sgdisk >/dev/null || apt_install gdisk
  local PLABEL="VMBOOT_${ID}"
  local NEW_DEV; NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
  section "[3] VMware用 FAT32(非ESP)区画を作成"
  log "  ディスク=$DISK  / =$ROOT_DEV  区画=FAT32/非ESP(0700)/${size_mib}MiB/PARTLABEL=$PLABEL  空き=${FREE_MIB:-0}MiB"
  [ -n "$NEW_DEV" ] && log "  既存 $NEW_DEV を検出→作成スキップ"
  if [ -z "$NEW_DEV" ] && [ "${FREE_MIB:-0}" -lt "$((size_mib+1))" ]; then
    die "空き不足（${FREE_MIB:-0}<${size_mib}MiB）。WindowsでC:を縮小して空きを作ってください。"
  fi
  log "  計画: 0)GPT表backup 1)FAT32区画作成(0700,espフラグ無し) 2)フォーマット 3)GRUBリムーバブル導入 4)grub.cfg書込 5)update-grub"
  if [ "$APPLY" -ne 1 ]; then log "$(c '1;33' '  ドライラン（無変更）。実行は末尾メニュー/--apply で。')"; return 0; fi
  confirm "ディスクに新区画を追加します（Windows/既存区画は無変更）。" || die "中止"
  local BK="/root/vmboot-fat-${ID}-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$BK"
  run sgdisk --backup="$BK/gpt.bin" "$DISK"; log "  backup=$BK"
  if [ -z "$NEW_DEV" ]; then
    run sgdisk -n "0:0:+${size_mib}MiB" -t "0:0700" -c "0:$PLABEL" "$DISK"
    run partprobe "$DISK"; udevadm settle 2>/dev/null || true; sleep 1
    NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
    [ -n "$NEW_DEV" ] || { partx -a "$DISK" 2>/dev/null || true; sleep 1; NEW_DEV="$(find_by_plabel "$PLABEL" || true)"; }
    [ -n "$NEW_DEV" ] || die "新区画が現れません。再起動して同じコマンドを再実行（検出して続行）。backup=$BK"
  fi
  log "  新区画: $NEW_DEV"
  [ "$NEW_DEV" != "$ROOT_DEV" ] || die "新区画が / と同一。中止。"
  run mkfs.fat -F32 -n VMBOOT "$NEW_DEV"
  local MNT; MNT="$(mktemp -d)"; run mount "$NEW_DEV" "$MNT"
  apt_install grub-efi-amd64-bin grub-common
  run grub-install --target=x86_64-efi --efi-directory="$MNT" --removable --recheck
  run mkdir -p "$MNT/EFI/BOOT"
  { echo "search --no-floppy --fs-uuid --set=root $BOOT_UUID"; echo "configfile (\$root)$CFG_PATH"; } > "$MNT/EFI/BOOT/grub.cfg"
  log "  grub.cfg:"; sed 's/^/    /' "$MNT/EFI/BOOT/grub.cfg"
  run sync; run umount "$MNT"; rmdir "$MNT" 2>/dev/null || true
  if command -v update-grub >/dev/null; then run update-grub; fi
  log "$(c '1;32' "完了: $NEW_DEV (FAT32/非ESP)。")Windowsで“ドライブ文字を削除”してVMに root+この区画 を渡す。"
  log "  取り消し: この区画を消すだけ。backup=$BK"
}

# =====================================================================
#  [4] ネイティブ分離（専用ESPを作ってGRUBを移す）（破壊的）
# =====================================================================
do_split_esp(){
  need_root; detect_env
  command -v sgdisk >/dev/null || apt_install gdisk
  [ -n "$OLD_ESP_DEV" ] || die "/boot/efi がマウントされていません。"
  local PLABEL="ESP_${ID}"
  local NEW_DEV; NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
  section "[4] ネイティブ分離：専用ESPを作成しGRUBを移設"
  log "  ディスク=$DISK  現ESP=$OLD_ESP_DEV(UUID=$OLD_ESP_UUID)←残す  新ESP=${size_mib}MiB/EF00/$PLABEL  空き=${FREE_MIB:-0}MiB"
  [ -n "$NEW_DEV" ] && log "  既存 $NEW_DEV を検出→作成スキップ"
  if [ -z "$NEW_DEV" ] && [ "${FREE_MIB:-0}" -lt "$((size_mib+1))" ]; then
    die "空き不足（${FREE_MIB:-0}<${size_mib}MiB）。WindowsでC:を縮小して空きを作ってください。"
  fi
  log "  計画: backup→新ESP(EF00)作成→FAT32→fstabの/boot/efiを新ESPへ→grub-install→update-grub→検証"
  if [ "$APPLY" -ne 1 ]; then log "$(c '1;33' '  ドライラン（無変更）。実行は末尾メニュー/--apply で。')"; return 0; fi
  log "$(c '1;31' '  ※ 回復USB(Win/Ubuntu)と重要データのバックアップを用意してください。')"
  confirm "専用ESPを作成し /boot/efi を切り替えます。" || die "中止"
  local BK="/root/esp-split-${ID}-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$BK"
  run sgdisk --backup="$BK/gpt.bin" "$DISK"; run cp -a /etc/fstab "$BK/fstab.bak"; run cp -a /boot/efi/EFI "$BK/EFI-shared"
  { echo "DISK=$DISK"; echo "OLD_ESP_DEV=$OLD_ESP_DEV"; echo "OLD_ESP_UUID=$OLD_ESP_UUID"; echo "OLD_BLID=$ID"; } > "$BK/state.env"
  log "  backup=$BK"
  if [ -z "$NEW_DEV" ]; then
    run sgdisk -n "0:0:+${size_mib}MiB" -t "0:ef00" -c "0:$PLABEL" "$DISK"
    run partprobe "$DISK"; udevadm settle 2>/dev/null || true; sleep 1
    NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
    [ -n "$NEW_DEV" ] || { partx -a "$DISK" 2>/dev/null || true; sleep 1; NEW_DEV="$(find_by_plabel "$PLABEL" || true)"; }
    [ -n "$NEW_DEV" ] || die "新ESPが現れません。再起動して同じコマンドを再実行。backup=$BK"
  fi
  log "  新ESP: $NEW_DEV"
  [ "$NEW_DEV" != "$OLD_ESP_DEV" ] || die "新ESPが現ESPと同一。中止。"
  [ "$NEW_DEV" != "$ROOT_DEV" ] || die "新ESPが / と同一。中止。"
  run mkfs.fat -F32 -n "$PLABEL" "$NEW_DEV"
  local NEW_UUID; NEW_UUID="$(blkid -o value -s UUID "$NEW_DEV")"; [ -n "$NEW_UUID" ] || die "新ESPのUUID取得失敗"
  local tmp; tmp="$(mktemp)"
  awk -v u="UUID=$NEW_UUID" '/^[[:space:]]*#/{print;next}{if($2=="/boot/efi"){$1=u}print}' /etc/fstab > "$tmp"
  grep -q "UUID=$NEW_UUID[[:space:]]\+/boot/efi" "$tmp" || die "fstab書換失敗。$BK/fstab.bak から復旧可。"
  run cp -a "$tmp" /etc/fstab; rm -f "$tmp"
  run umount /boot/efi; run mount -a
  local cur; cur="$(findmnt -no SOURCE /boot/efi || true)"
  [ "$cur" = "$NEW_DEV" ] || die "/boot/efi が新ESPになっていません（現 $cur）。$BK から復旧可。"
  if command -v mokutil >/dev/null && mokutil --sb-state 2>/dev/null | grep -qi enabled; then
    apt_install shim-signed grub-efi-amd64-signed || true
  fi
  run grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id="$ID" --recheck
  if command -v update-grub >/dev/null; then run update-grub; fi
  section "検証"; ls -1 /boot/efi/EFI | sed 's/^/  /'; efibootmgr -v 2>/dev/null | sed 's/^/  /' || true
  log "$(c '1;32' "完了: $ID を 専用ESP $NEW_DEV から独立起動。")共有ESP $OLD_ESP_DEV のWindowsは無変更。"
  log "  取り消し: sudo bash $0 ... （fstab復旧は $BK/fstab.bak）"
}

# =====================================================================
#  メニュー
# =====================================================================
do_menu(){
  need_root; do_diagnose
  while :; do
    section "メニュー"
    cat <<M
  1) 診断を再表示（読み取り）
  2) VM起動ヘルパーISOを作成（非破壊・おすすめ）
  3) VMware用 FAT32(非ESP)ブート区画を作成（破壊的→確認あり）
  4) ネイティブ分離：専用ESPへGRUB移設（破壊的→確認あり）
  5) まとめて: 2→3→4
  q) 終了
M
    local s; read -r -p "選択 [1-5/q]: " s
    case "$s" in
      1) APPLY=0 do_diagnose;;
      2) do_build_iso;;
      3) APPLY=0 do_vmboot_part; if confirm "[3]を実際に実行しますか？"; then APPLY=1 do_vmboot_part; fi;;
      4) APPLY=0 do_split_esp;  if confirm "[4]を実際に実行しますか？"; then APPLY=1 do_split_esp;  fi;;
      5) do_build_iso
         APPLY=0 do_vmboot_part; if confirm "[3]FAT32区画を実行？"; then APPLY=1 do_vmboot_part; fi
         APPLY=0 do_split_esp;   if confirm "[4]ネイティブ分離を実行？"; then APPLY=1 do_split_esp; fi;;
      q|Q) break;;
      *) log "1-5 か q を入力。";;
    esac
  done
  log "終了します。"
}

case "${CMD:-menu}" in
  diagnose)    need_root; do_diagnose;;
  build-iso)   do_build_iso;;
  vmboot-part) do_vmboot_part;;
  split-esp)   do_split_esp;;
  menu|"")     do_menu;;
  *) die "不明なコマンド: $CMD";;
esac
