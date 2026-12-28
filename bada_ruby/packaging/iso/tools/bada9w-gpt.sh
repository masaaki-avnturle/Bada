#!/usr/bin/env bash
# =====================================================================
# bada9w-gpt.sh — enable 6+ partitions on a PC by using GPT
# =====================================================================
# An MBR (msdos) partition table physically holds only FOUR primary
# partitions — there is no 5th or 6th primary partition on MBR. GPT
# (GUID Partition Table) replaces MBR and supports up to 128 partitions,
# every one a full "primary" partition. This tool moves a disk to GPT
# and manages its partitions, so Windows 10 and Ubuntu can coexist with
# six or more partitions on the same drive.
#
# Run it from a live or installed Linux (it needs sgdisk from gdisk):
#
#   sudo bash bada9w-gpt.sh info     /dev/sdX          # inspect a disk
#   sudo bash bada9w-gpt.sh backup   /dev/sdX [file]   # save the table
#   sudo bash bada9w-gpt.sh convert  /dev/sdX          # MBR -> GPT in place
#   sudo bash bada9w-gpt.sh add      /dev/sdX 50G [name]# add a partition
#   sudo bash bada9w-gpt.sh layout6  /dev/sdX          # DESTRUCTIVE: fresh
#                                                        6-partition GPT
#   sudo bash bada9w-gpt.sh restore  /dev/sdX file      # restore a backup
#
# "convert" is non-destructive: it keeps every existing partition (your
# Windows and Ubuntu volumes) and only rewrites the partition TABLE from
# MBR to GPT, after taking a backup. Nothing inside the partitions moves.
# =====================================================================
set -euo pipefail

PROG="bada9w-gpt"
BACKUP_DIR="${BADA9W_BACKUP_DIR:-/var/backups/bada9w}"

die()  { echo "[$PROG] error: $*" >&2; exit 1; }
info() { echo "[$PROG] $*"; }

need_root() { [ "$(id -u)" = 0 ] || die "run as root (sudo)."; }

need_tools() {
  command -v sgdisk >/dev/null 2>&1 || die "sgdisk not found — install it:  sudo apt-get install -y gdisk"
  command -v lsblk  >/dev/null 2>&1 || die "lsblk not found (util-linux)."
}

# Resolve the partition-name separator: /dev/sda -> /dev/sda1 but
# /dev/nvme0n1 -> /dev/nvme0n1p1, /dev/mmcblk0 -> /dev/mmcblk0p1.
partname() {
  local disk="$1" num="$2"
  case "$disk" in
    *[0-9]) echo "${disk}p${num}" ;;
    *)      echo "${disk}${num}" ;;
  esac
}

check_disk() {
  local disk="$1"
  [ -n "$disk" ] || die "no disk given. Example: $PROG info /dev/sda"
  [ -b "$disk" ] || die "$disk is not a block device."
  case "$disk" in
    /dev/sd[a-z]|/dev/vd[a-z]|/dev/nvme[0-9]n[0-9]|/dev/mmcblk[0-9]|/dev/loop[0-9]*) : ;;
    *) die "refusing: '$disk' is not a whole-disk device (give /dev/sda, not /dev/sda1)." ;;
  esac
}

# Is any partition of this disk currently mounted?
mounted_parts() {
  local disk="$1"
  lsblk -nro NAME,MOUNTPOINT "$disk" 2>/dev/null | awk 'NF>1 && $2!="" {print $1" -> "$2}'
}

confirm() {
  local prompt="$1" want="$2" ans
  if [ "${BADA9W_ASSUME_YES:-}" = "1" ]; then
    info "BADA9W_ASSUME_YES=1 — proceeding without prompt."
    return 0
  fi
  if [ ! -t 0 ]; then
    die "this step needs confirmation but input is not a terminal. Re-run it in an interactive shell, or set BADA9W_ASSUME_YES=1 to skip the prompt (e.g. sudo BADA9W_ASSUME_YES=1 bash $PROG.sh …)."
  fi
  echo ""
  read -r -p "$prompt Type '$want' to proceed: " ans || die "cancelled (no input)."
  [ "$ans" = "$want" ] || die "cancelled (you typed '$ans')."
}

table_type() {
  # prints: gpt | mbr | unknown   (reads the on-disk partition-table label)
  local disk="$1" t=""
  if command -v blkid >/dev/null 2>&1; then
    t="$(blkid -o value -s PTTYPE "$disk" 2>/dev/null || true)"
  fi
  if [ -z "$t" ] && command -v sfdisk >/dev/null 2>&1; then
    t="$(sfdisk -d "$disk" 2>/dev/null | sed -n 's/^label:[[:space:]]*//p' | head -1)"
  fi
  if [ -z "$t" ] && command -v fdisk >/dev/null 2>&1; then
    t="$(fdisk -l "$disk" 2>/dev/null | sed -n 's/^Disklabel type:[[:space:]]*//p' | head -1)"
  fi
  case "$t" in
    gpt)     echo gpt ;;
    dos|mbr) echo mbr ;;
    *)       echo unknown ;;
  esac
}

count_parts() {
  lsblk -nro NAME "$1" 2>/dev/null | tail -n +2 | wc -l | tr -d ' '
}

firmware_mode() {
  [ -d /sys/firmware/efi ] && echo uefi || echo bios
}

do_info() {
  local disk="$1"; check_disk "$disk"
  info "disk:      $disk"
  info "table:     $(table_type "$disk")"
  info "partitions:$(printf ' %s' "$(count_parts "$disk")")"
  info "firmware:  $(firmware_mode) (this live system)"
  echo "-----------------------------------------------------------------"
  lsblk -o NAME,SIZE,TYPE,FSTYPE,PARTTYPENAME,MOUNTPOINT "$disk" 2>/dev/null || lsblk "$disk"
  echo "-----------------------------------------------------------------"
  sgdisk -p "$disk" 2>/dev/null || true
  local t; t="$(table_type "$disk")"
  if [ "$t" = "mbr" ]; then
    echo ""
    info "This disk is MBR: max 4 primary partitions. To go past 4, convert"
    info "it to GPT:   sudo bash $PROG convert $disk"
  elif [ "$t" = "gpt" ]; then
    echo ""
    info "This disk is GPT: up to 128 partitions. Add one with:"
    info "             sudo bash $PROG add $disk 50G"
  fi
}

do_backup() {
  local disk="$1" out="${2:-}"; check_disk "$disk"
  mkdir -p "$BACKUP_DIR"
  local stamp; stamp="$(date +%Y%m%d-%H%M%S)"
  local base; base="$(basename "$disk")"
  out="${out:-$BACKUP_DIR/${base}-${stamp}.sgdisk}"
  sgdisk --backup="$out" "$disk" >/dev/null
  # also a human-readable + sfdisk dump when available
  sgdisk -p "$disk" > "${out}.txt" 2>/dev/null || true
  command -v sfdisk >/dev/null 2>&1 && sfdisk --dump "$disk" > "${out}.sfdisk" 2>/dev/null || true
  info "partition table backed up to:"
  info "  $out            (sgdisk binary backup — restore with '$PROG restore')"
  info "  ${out}.txt        (human-readable)"
  echo "$out"
}

do_restore() {
  local disk="$1" file="${2:-}"; check_disk "$disk"
  [ -n "$file" ] && [ -f "$file" ] || die "give the .sgdisk backup file: $PROG restore $disk <file>"
  [ -z "$(mounted_parts "$disk")" ] || die "unmount this disk's partitions first:\n$(mounted_parts "$disk")"
  confirm "Restore the partition table of $disk from $file? This overwrites the current table." "RESTORE"
  sgdisk --load-backup="$file" "$disk"
  partprobe "$disk" 2>/dev/null || true
  info "restored. Current table:"
  sgdisk -p "$disk" 2>/dev/null || true
}

do_convert() {
  local disk="$1"; check_disk "$disk"
  local t; t="$(table_type "$disk")"
  if [ "$t" = "gpt" ]; then
    info "$disk is already GPT — nothing to convert. Add partitions with:"
    info "    sudo bash $PROG add $disk 50G"
    return 0
  fi
  [ "$t" = "mbr" ] || die "cannot see an MBR table on $disk (type: $t). Run '$PROG info $disk'."

  local mp; mp="$(mounted_parts "$disk" || true)"
  echo "================================================================="
  info "About to convert $disk from MBR to GPT, in place."
  info "Existing partitions are PRESERVED; only the partition table changes."
  echo ""
  lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT "$disk" 2>/dev/null || true
  echo "================================================================="
  echo ""
  info "IMPORTANT, read before continuing:"
  info " • Take a backup of important data anyway — table edits are low-risk"
  info "   but not zero-risk."
  info " • UEFI/Windows 10: GPT is the native, recommended scheme. Good."
  info " • Legacy BIOS boot: after GPT, GRUB needs a small (1 MiB) BIOS-boot"
  info "   partition; this tool adds one automatically if there is room and"
  info "   the system booted in BIOS mode."
  info " • If Windows was installed in LEGACY/MBR mode, converting the disk"
  info "   to GPT means Windows must afterwards boot in UEFI mode (its ESP"
  info "   must exist). Only convert the Windows disk if you boot via UEFI."
  if [ -n "$mp" ]; then
    echo ""
    info "Note: some partitions are mounted:"
    echo "$mp"
    info "Converting the TABLE while mounted is usually fine, but doing it"
    info "from a live USB with nothing mounted is safest."
  fi
  confirm "Convert $disk  MBR -> GPT now?" "CONVERT"

  info "backing up the current table first…"
  local bk; bk="$(do_backup "$disk" | tail -1)"

  info "converting MBR -> GPT (sgdisk --mbrtogpt)…"
  sgdisk --mbrtogpt "$disk"
  partprobe "$disk" 2>/dev/null || true

  # Add a BIOS boot partition for GRUB when booting via legacy BIOS and none exists.
  if [ "$(firmware_mode)" = "bios" ]; then
    if ! sgdisk -p "$disk" 2>/dev/null | grep -qiE 'EF02|BIOS boot'; then
      if sgdisk --first-aligned-in-largest-free-space >/dev/null 2>&1 || true; then :; fi
      info "adding a 1 MiB BIOS-boot partition for GRUB (type EF02)…"
      # use the largest free region; sgdisk -N would fill all free space, so
      # create an explicit tiny partition at the next free sector.
      if sgdisk -n 0:0:+1M -t 0:EF02 -c 0:"BIOS boot" "$disk" 2>/dev/null; then
        partprobe "$disk" 2>/dev/null || true
        info "BIOS-boot partition added."
      else
        info "could not add a BIOS-boot partition automatically (no free space?)."
        info "On UEFI systems it is not needed. On BIOS, free ~2 MiB and re-run,"
        info "or install GRUB to the disk with: sudo bash install-multiboot.sh"
      fi
    fi
  fi

  echo ""
  info "done — $disk is now GPT. You can now create a 5th, 6th, … partition:"
  info "    sudo bash $PROG add $disk 50G mydata"
  info "Backup of the previous table: $bk"
  echo ""
  sgdisk -p "$disk" 2>/dev/null || true
}

do_add() {
  local disk="$1" size="${2:-}" name="${3:-bada9w-data}"; check_disk "$disk"
  [ -n "$size" ] || die "give a size: $PROG add $disk 50G [name]   (use 0 for 'all remaining free space')"
  local t; t="$(table_type "$disk")"
  [ "$t" = "gpt" ] || die "$disk is $t, not GPT. Convert first:  sudo bash $PROG convert $disk"

  local n; n="$(count_parts "$disk")"
  info "current partition count on $disk: $n"
  confirm "Add a new ${size} GPT partition ('$name') to $disk?" "ADD"
  do_backup "$disk" >/dev/null

  if [ "$size" = "0" ] || [ "$size" = "max" ] || [ "$size" = "rest" ]; then
    sgdisk -n 0:0:0 -c 0:"$name" "$disk"
  else
    sgdisk -n "0:0:+${size}" -c 0:"$name" "$disk"
  fi
  partprobe "$disk" 2>/dev/null || true
  info "added. Partitions now:"
  lsblk -o NAME,SIZE,TYPE,FSTYPE,PARTTYPENAME "$disk" 2>/dev/null || true
  echo ""
  info "Format the new partition when ready, e.g.:"
  local last; last="$(lsblk -nro NAME "$disk" | tail -1)"
  info "    sudo mkfs.ext4 /dev/$last      # Linux data"
  info "    sudo mkfs.ntfs -Q /dev/$last   # Windows-readable data"
}

do_layout6() {
  local disk="$1"; check_disk "$disk"
  echo "#################################################################"
  info "DESTRUCTIVE: layout6 ERASES ALL partitions on $disk and writes a"
  info "fresh GPT with SIX partitions (a clean dual-boot-ready scheme):"
  echo ""
  echo "   1  ESP          512 MiB  EF00  (FAT32, UEFI boot for Win + Linux)"
  echo "   2  Microsoft    128 MiB  0C01  (MSR — Windows reserved)"
  echo "   3  Windows       80 GiB  0700  (NTFS, Windows 10 C:)"
  echo "   4  Ubuntu root    60 GiB  8300  (ext4, /)"
  echo "   5  Shared data    all-32G 0700  (NTFS, shared between OSes)"
  echo "   6  Linux swap      32 GiB 8200  (swap)"
  echo ""
  info "All six are GPT 'primary' partitions — impossible on MBR."
  echo "#################################################################"
  [ -z "$(mounted_parts "$disk")" ] || die "unmount this disk's partitions first:\n$(mounted_parts "$disk")"
  confirm "ERASE $disk and write the 6-partition GPT layout?" "ERASE-AND-GPT"
  do_backup "$disk" >/dev/null

  sgdisk --zap-all "$disk"
  sgdisk \
    -n 1:0:+512M   -t 1:EF00 -c 1:"EFI System" \
    -n 2:0:+128M   -t 2:0C01 -c 2:"Microsoft reserved" \
    -n 3:0:+80G    -t 3:0700 -c 3:"Windows 10" \
    -n 4:0:+60G    -t 4:8300 -c 4:"Ubuntu root" \
    -n 6:0:-32G    -t 6:0700 -c 6:"Shared data" \
    -n 5:0:0       -t 5:8200 -c 5:"Linux swap" \
    "$disk" || die "sgdisk failed — is the disk large enough (>256 GiB recommended)?"
  # Note: partition 5 (swap) created last to fill the gap before partition 6.
  sgdisk --sort "$disk" >/dev/null 2>&1 || true
  partprobe "$disk" 2>/dev/null || true
  info "done. Six GPT partitions written:"
  sgdisk -p "$disk" 2>/dev/null || true
  echo ""
  info "Next: install Windows 10 (UEFI) to partition 3, then Ubuntu to"
  info "partition 4, then run install-multiboot.sh for the Bada 9W menu."
}

usage() {
  sed -n '2,33p' "$0" | sed 's/^# \{0,1\}//'
}

main() {
  local cmd="${1:-}"; shift || true
  case "$cmd" in
    info)    need_tools; do_info "${1:-}";;
    backup)  need_root; need_tools; do_backup "${1:-}" "${2:-}";;
    restore) need_root; need_tools; do_restore "${1:-}" "${2:-}";;
    convert) need_root; need_tools; do_convert "${1:-}";;
    add)     need_root; need_tools; do_add "${1:-}" "${2:-}" "${3:-}";;
    layout6) need_root; need_tools; do_layout6 "${1:-}";;
    ""|-h|--help|help) usage;;
    *) die "unknown command '$cmd'. Run '$PROG --help'.";;
  esac
}
main "$@"
