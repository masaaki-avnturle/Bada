#!/usr/bin/env bash
# =====================================================================
# System Commander XP — the Bada 9W multiboot manager
# =====================================================================
# A free, GRUB-based work-alike of the classic commercial "System
# Commander" boot manager (V Communications). Like System Commander it:
#
#   • AUTO-DETECTS every operating system on every disk — including
#     NTFS-filesystem OSes (Windows XP … 11) and Linux — by probing the
#     partitions, not by a hand-written list.
#   • BUILDS a boot menu with one entry per detected OS and installs it
#     as the machine's boot manager (GRUB), so you pick an OS at power-on.
#   • HIDES / UNHIDES and ACTIVATES partitions, so several primary
#     Windows/DOS installs can coexist (each one sees itself as C:),
#     the signature System Commander capability — and, with GPT, you are
#     no longer capped at four primary partitions.
#
# Run it from a live or installed Linux (the Bada 9W ISO carries it under
# /tools). Needs: util-linux (lsblk/blkid/mount), gdisk, fdisk/sfdisk,
# and ntfs-3g for reading NTFS.
#
#   sudo bash scxp.sh scan                 # detect every OS
#   sudo bash scxp.sh build [out.cfg]      # make a GRUB menu from them
#   sudo bash scxp.sh install [disk]       # set SCXP as the boot manager
#   sudo bash scxp.sh hide   /dev/sda3     # hide a partition
#   sudo bash scxp.sh unhide /dev/sda3     # reveal it again
#   sudo bash scxp.sh activate /dev/sda3   # set the MBR active/boot flag
# =====================================================================
set -euo pipefail

PROG="System Commander XP"
SELF="scxp.sh"
die()  { echo "[scxp] error: $*" >&2; exit 1; }
info() { echo "[scxp] $*"; }
need_root() { [ "$(id -u)" = 0 ] || die "run as root (sudo)."; }

# --- helpers ----------------------------------------------------------
# disk device that holds a partition, and the 1-based partition number
part_disk() { lsblk -nro PKNAME "$1" 2>/dev/null | head -1 | sed 's,^,/dev/,'; }
part_num()  {
  local p="$1"
  # strip the disk prefix; handle sdaN, nvme0n1pN, mmcblk0pN
  echo "$p" | grep -oE '[0-9]+$'
}
disk_table() { # gpt | mbr | unknown
  local d="$1" t=""
  t="$(blkid -o value -s PTTYPE "$d" 2>/dev/null || true)"
  [ -z "$t" ] && t="$(sfdisk -d "$d" 2>/dev/null | sed -n 's/^label:[[:space:]]*//p' | head -1)"
  case "$t" in gpt) echo gpt;; dos|mbr) echo mbr;; *) echo unknown;; esac
}
firmware() { [ -d /sys/firmware/efi ] && echo uefi || echo bios; }

# Mount a partition read-only, run a probe, always unmount.
# $1 device  $2 fstype ;  echoes a probe result on stdout.
probe_fs() {
  local dev="$1" fs="$2" mnt rc=0 kind="" name="" extra=""
  mnt="$(mktemp -d)"
  local mounted=0 t
  for t in "$fs" ntfs3 ntfs-3g auto; do
    [ -n "$t" ] || continue
    if mount -o ro -t "$t" "$dev" "$mnt" 2>/dev/null; then mounted=1; break; fi
  done
  [ "$mounted" = 1 ] || mount -o ro "$dev" "$mnt" 2>/dev/null && mounted=1 || true

  if [ "$mounted" = 1 ]; then
    # case-insensitive existence check against the mount root
    _has() { local n="$1"; find "$mnt" -maxdepth 1 -iname "$n" -print -quit 2>/dev/null | grep -q .; }
    _hasp(){ local p="$1"; [ -e "$mnt/$p" ] || find "$mnt" -maxdepth 2 -ipath "$mnt/$p" -print -quit 2>/dev/null | grep -q .; }
    if [ "$fs" = "ntfs" ] || _has bootmgr || _has ntldr || _has Windows || _has WINDOWS; then
      # Windows family — tell XP/2000 (NTLDR) from Vista+ (bootmgr)
      if _has ntldr && ( _has WINDOWS || _hasp "WINDOWS/system32" ); then
        kind="windows"; name="Windows XP / 2000"
      elif _has bootmgr || _hasp "Windows/System32/winload.efi"; then
        if _hasp "Windows/System32/winload.efi"; then name="Windows 10 / 11 (UEFI-class)"; else name="Windows (Vista / 7 / 8)"; fi
        kind="windows"
      elif _has Windows || _has WINDOWS; then
        kind="windows"; name="Windows"
      elif _hasp "EFI/Microsoft/Boot/bootmgfw.efi"; then
        kind="windows"; name="Windows Boot Manager (ESP)"
      fi
    fi
    if [ -z "$kind" ] && { _hasp "etc/os-release" || _hasp "etc/lsb-release" || _hasp "etc/fstab"; }; then
      kind="linux"
      if [ -r "$mnt/etc/os-release" ]; then
        name="$(. "$mnt/etc/os-release" 2>/dev/null; echo "${PRETTY_NAME:-${NAME:-Linux}}")"
      else name="Linux"; fi
    fi
    if [ -z "$kind" ] && [ "$fs" = "vfat" ] && _hasp "EFI"; then
      kind="esp"
      local vendors; vendors="$(ls -1 "$mnt/EFI" 2>/dev/null | tr '\n' ',' | sed 's/,$//')"
      name="EFI System Partition (${vendors:-empty})"
    fi
    umount "$mnt" 2>/dev/null || umount -l "$mnt" 2>/dev/null || true
  fi
  rmdir "$mnt" 2>/dev/null || true
  echo "${kind}|${name}"
}

# --- scan -------------------------------------------------------------
# Emits, for the table or for build(): DEV|FSTYPE|KIND|NAME|LABEL|SIZE
scan_porcelain() {
  local line dev fs label size kind name res
  while IFS= read -r line; do
    NAME=""; TYPE=""; FSTYPE=""; LABEL=""; SIZE=""
    eval "$line"                                   # sets NAME= FSTYPE= LABEL= SIZE= TYPE=
    dev="/dev/$NAME"
    [ "${TYPE:-}" = "part" ] || continue
    # lsblk's FSTYPE/LABEL rely on the udev cache, which is empty on fresh
    # loop/boot media — read the superblock directly with blkid instead.
    fs="${FSTYPE:-}"
    [ -n "$fs" ] || fs="$(blkid -o value -s TYPE "$dev" 2>/dev/null || true)"
    label="${LABEL:-}"
    [ -n "$label" ] || label="$(blkid -o value -s LABEL "$dev" 2>/dev/null || true)"
    size="${SIZE:-}"
    kind=""; name=""
    case "$fs" in
      ntfs|vfat|ext2|ext3|ext4|btrfs|xfs)
        res="$(probe_fs "$dev" "$fs" || true)"
        kind="${res%%|*}"; name="${res#*|}"
        ;;
      swap) kind="swap"; name="Linux swap" ;;
      "")   kind="raw";  name="(no filesystem)" ;;
      *)    kind="data"; name="$fs volume" ;;
    esac
    [ -n "$kind" ] || { kind="data"; name="${fs:-unknown} volume"; }
    echo "${dev}|${fs}|${kind}|${name}|${label}|${size}"
  done < <(lsblk -P -o NAME,TYPE,FSTYPE,LABEL,SIZE -n 2>/dev/null)
}

do_scan() {
  need_root
  echo "=================================================================="
  echo " $PROG — detected operating systems"
  echo " firmware: $(firmware)"
  echo "=================================================================="
  printf " %-14s %-7s %-9s %-28s %s\n" DEVICE FS KIND "OPERATING SYSTEM" LABEL
  printf " %-14s %-7s %-9s %-28s %s\n" "------" "--" "----" "----------------" "-----"
  local any=0
  while IFS='|' read -r dev fs kind name label size; do
    printf " %-14s %-7s %-9s %-28s %s\n" "$dev" "${fs:--}" "$kind" "$name" "${label:--}"
    case "$kind" in windows|linux) any=1;; esac
  done < <(scan_porcelain)
  echo "------------------------------------------------------------------"
  if [ "$any" = 1 ]; then
    info "build a boot menu from these:   sudo bash $SELF build"
    info "install as the boot manager:    sudo bash $SELF install"
  else
    info "no bootable OS detected (are the disks attached and readable?)."
  fi
}

# --- build the GRUB menu ---------------------------------------------
# Writes a System Commander XP menu: one entry per detected Windows/Linux.
do_build() {
  need_root
  local out="${1:-/boot/grub/scxp.cfg}"
  local fw; fw="$(firmware)"
  info "scanning…"
  local tmp; tmp="$(mktemp)"; scan_porcelain > "$tmp"

  # count Windows installs for the hide-siblings trick
  local win_devs=()
  while IFS='|' read -r dev fs kind name label size; do
    [ "$kind" = windows ] && [ "$fs" = ntfs ] && win_devs+=("$dev")
  done < "$tmp"

  {
    echo "# System Commander XP — generated boot menu ($(date -u +%Y-%m-%dT%H:%MZ))"
    echo "# one entry per detected OS; regenerate with: sudo bash $SELF build"
    echo "insmod part_gpt; insmod part_msdos; insmod fat; insmod ntfs; insmod ntldr"
    echo "insmod ext2; insmod chain; insmod configfile; insmod search; insmod parttool"
    echo ""
    local i=0
    while IFS='|' read -r dev fs kind name label size; do
      case "$kind" in
        windows)
          i=$((i+1))
          local d num; d="$(part_disk "$dev")"; num="$(part_num "$dev")"
          echo "menuentry \"$PROG  ·  $name  [$dev $size]\" --class windows {"
          echo "  insmod part_gpt; insmod part_msdos; insmod ntfs; insmod ntldr; insmod chain; insmod parttool; insmod search"
          if [ "$fw" = uefi ]; then
            echo "  insmod fat"
            echo "  search --no-floppy --file --set=root /EFI/Microsoft/Boot/bootmgfw.efi"
            echo "  chainloader /EFI/Microsoft/Boot/bootmgfw.efi"
          else
            # BIOS: System-Commander-style — hide the OTHER Windows, activate this one
            if [ "${#win_devs[@]}" -gt 1 ] && [ "$(disk_table "$d")" = mbr ]; then
              local other on onum
              for other in "${win_devs[@]}"; do
                [ "$other" = "$dev" ] && continue
                on="$(part_disk "$other")"; onum="$(part_num "$other")"
                [ "$on" = "$d" ] || continue
                echo "  parttool (GRUBDISK,msdos${onum}) hidden+   # hide sibling Windows $other"
              done
              echo "  parttool (GRUBDISK,msdos${num}) hidden- boot+   # reveal & activate this Windows"
            fi
            echo "  insmod ntfs"
            echo "  if search --no-floppy --file --set=root /bootmgr; then"
            echo "    parttool \${root} boot+"
            echo "    ntldr /bootmgr"
            echo "  elif search --no-floppy --file --set=root /ntldr; then"
            echo "    parttool \${root} boot+"
            echo "    ntldr /ntldr"
            echo "  else"
            echo "    chainloader +1"
            echo "  fi"
          fi
          echo "}"
          ;;
        linux)
          i=$((i+1))
          echo "menuentry \"$PROG  ·  $name  [$dev $size]\" --class linux {"
          echo "  insmod part_gpt; insmod part_msdos; insmod ext2; insmod fat; insmod chain; insmod configfile; insmod search"
          if [ "$fw" = uefi ]; then
            echo "  if search --no-floppy --file --set=root /EFI/ubuntu/grubx64.efi; then chainloader /EFI/ubuntu/grubx64.efi;"
            echo "  elif search --no-floppy --file --set=root /EFI/debian/grubx64.efi; then chainloader /EFI/debian/grubx64.efi; fi"
          else
            echo "  search --no-floppy --fs-uuid --set=root $(blkid -o value -s UUID "$dev" 2>/dev/null)"
            echo "  if [ -f /boot/grub/grub.cfg ]; then configfile /boot/grub/grub.cfg; fi"
          fi
          echo "}"
          ;;
      esac
    done < "$tmp"
    echo ""
    echo "menuentry \"$PROG  ·  Rescan / partition tools (read me)\" {"
    echo "  echo 'From Linux:  sudo bash /tools/system-commander-xp/scxp.sh scan'"
    echo "  echo '             sudo bash /tools/system-commander-xp/scxp.sh hide|unhide|activate /dev/sdXN'"
    echo "  echo '6+ partitions need GPT:  sudo bash /tools/bada9w-gpt.sh convert /dev/sdX'"
    echo "  sleep 20"
    echo "}"
  } > "$out"
  rm -f "$tmp"

  # The generated menu uses the placeholder GRUBDISK for the running disk;
  # GRUB expands ${root}; for the hide-sibling entries we leave GRUBDISK so a
  # human can confirm the mapping. Replace with (hd0) by default.
  sed -i 's/(GRUBDISK,/(hd0,/g' "$out"

  info "wrote $out ($(grep -c '^menuentry' "$out") OS entries)"
  echo ""
  info "preview:"
  grep -E '^menuentry' "$out" | sed 's/^/   /'
  echo ""
  info "to use it now, add to the machine's GRUB (or run 'install'):"
  info "   echo 'source $out' | sudo tee -a /boot/grub/grub.cfg   # quick test"
}

# --- install as the boot manager -------------------------------------
do_install() {
  need_root
  local disk="${1:-}"
  command -v grub-install >/dev/null 2>&1 || die "grub-install not found (sudo apt-get install grub2-common grub-pc-bin grub-efi-amd64-bin)."
  local fw; fw="$(firmware)"

  info "building the System Commander XP menu from detected OSes…"
  do_build /boot/grub/scxp.cfg >/dev/null
  cp "$(dirname "$0")/scxp.cfg" /boot/grub/scxp-theme.cfg 2>/dev/null || true

  # add a grub.d fragment that sources the SCXP menu into the normal GRUB menu
  if [ -d /etc/grub.d ]; then
    cat > /etc/grub.d/25_system_commander_xp <<'FRAG'
#!/bin/sh
exec tail -n +3 $0
# System Commander XP — detected-OS entries (regenerate: scxp.sh build)
if [ -f /boot/grub/scxp.cfg ]; then
  cat /boot/grub/scxp.cfg
fi
FRAG
    chmod +x /etc/grub.d/25_system_commander_xp
  fi

  if [ "$fw" = uefi ]; then
    local esp; esp="$(findmnt -no TARGET /boot/efi 2>/dev/null || echo /boot/efi)"
    [ -d "$esp" ] || die "mount the EFI System Partition at /boot/efi first."
    info "installing GRUB (bootloader-id=SystemCommanderXP) to $esp"
    grub-install --target=x86_64-efi --efi-directory="$esp" --bootloader-id="SystemCommanderXP" --recheck
  else
    [ -b "$disk" ] || die "BIOS mode: name the target disk, e.g.  sudo bash $SELF install /dev/sda"
    info "installing GRUB to $disk (BIOS)"
    grub-install --target=i386-pc --recheck "$disk"
  fi

  if command -v update-grub >/dev/null 2>&1; then update-grub
  else grub-mkconfig -o /boot/grub/grub.cfg; fi
  info "done. Reboot into System Commander XP."
}

# --- hide / unhide / activate ----------------------------------------
# MBR hidden-type map (visible<->hidden)
mbr_hidden_of() { case "$1" in
  01) echo 11;; 04) echo 14;; 06) echo 16;; 07) echo 17;; 0b) echo 1b;;
  0c) echo 1c;; 0e) echo 1e;; 83) echo 83;; *) echo "";; esac; }
mbr_visible_of() { case "$1" in
  11) echo 01;; 14) echo 04;; 16) echo 06;; 17) echo 07;; 1b) echo 0b;;
  1c) echo 0c;; 1e) echo 0e;; *) echo "";; esac; }

do_hide()   { _vis_toggle "$1" hide; }
do_unhide() { _vis_toggle "$1" show; }
_vis_toggle() {
  need_root
  local part="$1" mode="$2"
  [ -b "$part" ] || die "give a partition, e.g. /dev/sda3"
  local disk num; disk="$(part_disk "$part")"; num="$(part_num "$part")"
  [ -b "$disk" ] && [ -n "$num" ] || die "could not resolve the disk/number for $part"
  local tbl; tbl="$(disk_table "$disk")"
  if [ "$tbl" = gpt ]; then
    command -v sgdisk >/dev/null 2>&1 || die "sgdisk needed for GPT."
    if [ "$mode" = hide ]; then
      sgdisk --attributes="${num}:set:62" "$disk" >/dev/null   # GPT bit 62 = Hidden
      info "GPT: set Hidden attribute on partition $num of $disk"
    else
      sgdisk --attributes="${num}:clear:62" "$disk" >/dev/null
      info "GPT: cleared Hidden attribute on partition $num of $disk"
    fi
  elif [ "$tbl" = mbr ]; then
    command -v sfdisk >/dev/null 2>&1 || die "sfdisk needed for MBR."
    local cur raw to
    # sfdisk prints the type as a bare hex digit ("7", "17"); normalise to 2 digits
    raw="$(sfdisk --part-type "$disk" "$num" 2>/dev/null | tr -dc '0-9A-Fa-f')"
    cur="$(printf '%02x' "0x${raw:-0}")"
    if [ "$mode" = hide ]; then to="$(mbr_hidden_of "$cur")"; else to="$(mbr_visible_of "$cur")"; fi
    [ -n "$to" ] || die "partition type 0x$cur has no known ${mode} variant."
    sfdisk --part-type "$disk" "$num" "$to" >/dev/null
    info "MBR: partition $num type 0x$cur -> 0x$to ($mode)"
  else
    die "unknown partition table on $disk."
  fi
  partprobe "$disk" 2>/dev/null || true
}

do_activate() {
  need_root
  local part="$1"
  [ -b "$part" ] || die "give a partition, e.g. /dev/sda1"
  local disk num; disk="$(part_disk "$part")"; num="$(part_num "$part")"
  local tbl; tbl="$(disk_table "$disk")"
  if [ "$tbl" = mbr ]; then
    sfdisk --activate "$disk" "$num" >/dev/null
    info "MBR: set the active/boot flag on partition $num of $disk (others cleared)."
  else
    # GPT: set the Legacy BIOS Bootable attribute (bit 2)
    sgdisk --attributes="${num}:set:2" "$disk" >/dev/null
    info "GPT: set the Legacy-BIOS-Bootable attribute on partition $num of $disk."
  fi
  partprobe "$disk" 2>/dev/null || true
}

usage() { sed -n '2,45p' "$0" | sed 's/^# \{0,1\}//'; }

main() {
  local cmd="${1:-}"; shift || true
  case "$cmd" in
    scan|list|list-os) do_scan ;;
    build)             do_build "${1:-}" ;;
    install)           do_install "${1:-}" ;;
    hide)              do_hide "${1:-}" ;;
    unhide)            do_unhide "${1:-}" ;;
    activate)          do_activate "${1:-}" ;;
    ""|-h|--help|help) usage ;;
    *) die "unknown command '$cmd' — run '$SELF --help'." ;;
  esac
}
main "$@"
