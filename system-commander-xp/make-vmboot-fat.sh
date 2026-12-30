#!/usr/bin/env bash
# =====================================================================
#  make-vmboot-fat.sh
#  VMware 用の「FAT32だが“ESPではない”ブート専用パーティション」を作る
# ---------------------------------------------------------------------
#  目的: Windows は「EFIシステム(ESP)型」パーティションを全部ロックするため、
#        VMware の物理ディスクVMで ESP にチェックすると「パラメーターが…」等の
#        エラーで掴めない。そこで Win10 時代と同じく、
#        **種別=Microsoft基本データ / 形式=FAT32**（＝ESPマーク無し）の区画を作り、
#        そこに GRUB を「リムーバブル配置(\EFI\BOOT\BOOTX64.EFI)」で入れる。
#        → Windows はロックしない → VMware が raw で掴める → VMがそこから起動。
#
#  この操作は「追加のみ」:
#    - 既存パーティション・現在のESP(/boot/efi)・fstab・ネイティブ起動設定は一切変更しない。
#    - 作るのは新しい1区画だけ。やめたくなったら、その区画を消すだけで元通り。
#
#  使い方:
#    sudo bash make-vmboot-fat.sh                # ドライラン（まず必ずこれ）
#    sudo bash make-vmboot-fat.sh --apply        # 実行（YES入力あり）
#  オプション:
#    --disk /dev/sda     対象ディスク（既定: / のあるディスク）
#    --size 512MiB       サイズ（既定 512MiB）
#    --id   ubuntu       PARTLABEL/識別子（既定: 実行中distro名）
#
#  実行後の VMware 側:
#    物理ディスクVM → Use individual partitions で
#      ✅ Linuxの root(ext4)  と  ✅ この新区画(FAT32,VMBOOT_*)  だけチェック
#      （ESP や Windows 区画はチェックしない）
#    Windowsの「ディスクの管理」で、この新区画の“ドライブ文字を削除”しておく
#    （Windowsが掴んだままだと raw アクセスで競合することがあるため）
# =====================================================================
set -euo pipefail

APPLY=0; ASSUME_YES=0; DISK=""; SIZE="512MiB"; ID=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;;
    --yes|-y) ASSUME_YES=1;;
    --disk) DISK="${2:-}"; shift;;
    --size) SIZE="${2:-}"; shift;;
    --id)   ID="${2:-}"; shift;;
    -h|--help) sed -n '2,33p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac
  shift
done

c(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
log(){ printf '%s\n' "$*"; }
section(){ printf '\n%s\n' "$(c '1;36' "==== $* ====")"; }
die(){ printf '%s\n' "$(c '1;31' "中断: $*")" >&2; exit 1; }

# ---- 事前チェック（読み取りのみ） ----
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"
command -v sgdisk >/dev/null || die "gdisk(sgdisk) が必要:  sudo apt install -y gdisk"
command -v grub-install >/dev/null || die "grub-install が見つかりません"
[ -d /sys/firmware/efi ] || die "UEFI で起動していません（このスクリプトはUEFI用）"

ROOT_DEV="$(findmnt -no SOURCE / )" || die "/ のデバイスが取れません"
# /boot が別パーティションか判定し、GRUB設定のあるfs UUIDとパスを決める
if findmnt /boot >/dev/null 2>&1 && [ "$(findmnt -no SOURCE /boot)" != "$ROOT_DEV" ]; then
  BOOT_DEV="$(findmnt -no SOURCE /boot)"; CFG_PATH="/grub/grub.cfg"
else
  BOOT_DEV="$ROOT_DEV"; CFG_PATH="/boot/grub/grub.cfg"
fi
BOOT_UUID="$(blkid -o value -s UUID "$BOOT_DEV")" || die "boot元のUUIDが取れません"

if [ -z "$DISK" ]; then
  base="$(lsblk -no PKNAME "$ROOT_DEV" | head -n1)"; [ -n "$base" ] || die "ディスク特定不可。--disk 指定を。"
  DISK="/dev/$base"
fi
[ -b "$DISK" ] || die "ブロックデバイスがありません: $DISK"

[ -n "$ID" ] || ID="$( . /etc/os-release 2>/dev/null; echo "${ID:-${ID_LIKE:-linux}}" )"
ID="$(printf '%s' "$ID" | tr -cd 'a-zA-Z0-9_-')"; [ -n "$ID" ] || ID="linux"
PLABEL="VMBOOT_${ID}"

size_mib="$(printf '%s' "$SIZE" | sed -E 's/[^0-9].*$//')"
case "$SIZE" in *G*|*g*) size_mib=$((size_mib*1024));; esac
[ "$size_mib" -ge 100 ] 2>/dev/null || size_mib=512

find_by_plabel(){ lsblk -rno NAME,PARTLABEL "$DISK" 2>/dev/null | awk -v l="$1" '$2==l{print "/dev/"$1}' | head -n1; }
NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
free_mib="$(parted -sm "$DISK" unit MiB print free 2>/dev/null | awk -F: '/free;/{gsub("MiB","",$4); if($4+0>m)m=$4+0} END{printf "%d", m}')"

section "検出結果"
log "  対象ディスク        : $DISK"
log "  Linux の /          : $ROOT_DEV"
log "  GRUB設定の在処      : $BOOT_DEV  (UUID=$BOOT_UUID, cfg=$CFG_PATH)"
log "  作る区画            : FAT32 / 種別=Microsoft基本データ(非ESP) / PARTLABEL=$PLABEL / ${size_mib}MiB"
log "  最大の空き領域      : ${free_mib:-0} MiB"
[ -n "$NEW_DEV" ] && log "  既存の同名区画      : $(c '1;33' "$NEW_DEV")（検出→作成はスキップ）"

if [ -z "$NEW_DEV" ] && [ "${free_mib:-0}" -lt "$((size_mib+1))" ]; then
  die "空き領域が不足（${free_mib:-0}MiB < ${size_mib}MiB）。
   先に空きを作ってください（Windowsの『ディスクの管理』でC:を縮小 等）。"
fi

section "これから行うこと（$([ "$APPLY" -eq 1 ] && echo 実行 || echo ドライラン=無変更)）"
cat <<PLAN
  0) GPT表を /root にバックアップ
  1) $DISK の空きに ${size_mib}MiB の FAT32区画を作成（種別=8300…ではなく 0700=Microsoft基本データ）
     ※ esp フラグは付けない＝「ESPではない」ので Windows はロックしない
  2) FAT32 フォーマット（PARTLABEL=$PLABEL）
  3) GRUB をこの区画へ「リムーバブル配置」で導入（\\EFI\\BOOT\\BOOTX64.EFI）
  4) この区画に、Linuxの / を探して起動する grub.cfg を書き込む
  5) 現在の / の update-grub を実行（本体メニューを最新化）
  ※ 現在のESP(/boot/efi)・fstab・ネイティブ起動は一切変更しません（追加のみ）。
PLAN

run(){ if [ "$APPLY" -eq 1 ]; then printf '  %s %s\n' "$(c '1;32' [RUN])" "$*"; "$@"; else printf '  %s %s\n' "$(c '1;33' [DRY])" "$*"; fi; }

if [ "$APPLY" -ne 1 ]; then
  section "ドライラン終了"
  log "問題なければ  $(c '1;37' "sudo bash $0 --apply")  で実行。事前にバックアップ推奨。"
  exit 0
fi
if [ "$ASSUME_YES" -ne 1 ]; then
  printf '\n%s\n' "$(c '1;31' '!! ディスクに新区画を追加します。重要データのバックアップは済んでいますか？')"
  read -r -p "続行するには YES と入力: " a; [ "$a" = YES ] || die "中止しました。"
fi

BK="/root/vmboot-fat-${ID}-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$BK"
section "0) バックアップ"; run sgdisk --backup="$BK/gpt-${DISK##*/}.bin" "$DISK"; log "  保存先: $BK"

section "1) FAT32区画(非ESP)を作成"
if [ -z "$NEW_DEV" ]; then
  # type 0700 = Microsoft basic data（ESPマーク無し）
  run sgdisk -n "0:0:+${size_mib}MiB" -t "0:0700" -c "0:$PLABEL" "$DISK"
  run partprobe "$DISK"; udevadm settle 2>/dev/null || true; sleep 1
  NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
  [ -n "$NEW_DEV" ] || { partx -a "$DISK" 2>/dev/null || true; sleep 1; NEW_DEV="$(find_by_plabel "$PLABEL" || true)"; }
  [ -n "$NEW_DEV" ] || die "新区画が現れません。再起動して同じコマンドを再実行してください（検出して続行します）。バックアップ=$BK"
fi
log "  新区画: $(c '1;37' "$NEW_DEV")"
[ "$NEW_DEV" != "$ROOT_DEV" ] || die "新区画が / と同一。中止。"

section "2) FAT32 フォーマット"
run mkfs.fat -F32 -n "VMBOOT" "$NEW_DEV"

section "3) GRUB をリムーバブル配置で導入"
MNT="$(mktemp -d)"; run mount "$NEW_DEV" "$MNT"
run grub-install --target=x86_64-efi --efi-directory="$MNT" --removable --recheck

section "4) grub.cfg を書き込み（/ を自動検出して本体メニューへ）"
run mkdir -p "$MNT/EFI/BOOT"
cat > "$MNT/EFI/BOOT/grub.cfg" <<CFG
search --no-floppy --fs-uuid --set=root $BOOT_UUID
configfile (\$root)$CFG_PATH
CFG
log "  書き込み内容:"; sed 's/^/    /' "$MNT/EFI/BOOT/grub.cfg"
run sync; run umount "$MNT"; rmdir "$MNT" 2>/dev/null || true

section "5) 本体メニューを最新化"
if command -v update-grub >/dev/null; then run update-grub; elif command -v grub-mkconfig >/dev/null; then run grub-mkconfig -o "/boot/grub/grub.cfg"; fi

cat <<DONE

$(c '1;32' '完了しました。')
  作った区画: $NEW_DEV  (FAT32 / 非ESP / PARTLABEL=$PLABEL)
  これは Windows がロックしないので VMware で掴めます（Win10式）。

VMware 側の設定:
  1) Windowsの「ディスクの管理」で $NEW_DEV に相当するドライブの“ドライブ文字を削除”。
  2) VMware Pro を管理者実行 → 物理ディスクVM → Use individual partitions で
       ✅ $ROOT_DEV (Linuxの /)   ✅ $NEW_DEV (このVMBOOT区画)   だけチェック。
       ESP・Windows区画はチェックしない。
  3) VM → Options → Firmware=UEFI、Secure Boot オフ。
  4) 起動 → \\EFI\\BOOT\\BOOTX64.EFI の GRUB が / を見つけて Linux を起動。

取り消し: この区画($NEW_DEV)を GParted 等で削除するだけ（他は無変更）。バックアップ=$BK
DONE
