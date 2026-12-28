#!/usr/bin/env bash
# =====================================================================
# install-multiboot.sh — make Bada 9W GRUB the system boot manager
# =====================================================================
# Run this from your INSTALLED Ubuntu. It installs GRUB as the machine's
# boot manager (UEFI or BIOS), turns on os-prober so Windows 10 is
# detected, drops in the Bada 9W branding + extra menu entries, and
# regenerates the menu. After this, one Bada 9W menu offers Ubuntu,
# Windows 10 and the Bada 9W entries.
#
#   sudo bash install-multiboot.sh            # auto-detect firmware/disk
#   sudo bash install-multiboot.sh /dev/sda   # BIOS: install to this disk
# =====================================================================
set -euo pipefail
PROG="install-multiboot"
die()  { echo "[$PROG] error: $*" >&2; exit 1; }
info() { echo "[$PROG] $*"; }

[ "$(id -u)" = 0 ] || die "run as root (sudo)."
command -v update-grub >/dev/null 2>&1 || command -v grub-mkconfig >/dev/null 2>&1 \
  || die "GRUB tools not found. On Ubuntu:  sudo apt-get install -y grub2-common os-prober"
command -v os-prober >/dev/null 2>&1 || info "os-prober missing — installing it is recommended: sudo apt-get install -y os-prober"

HERE="$(cd "$(dirname "$0")" && pwd)"
firmware() { [ -d /sys/firmware/efi ] && echo uefi || echo bios; }

# 1) enable os-prober so Windows 10 (and other OSes) are detected
if [ -f /etc/default/grub ]; then
  if grep -q '^GRUB_DISABLE_OS_PROBER=' /etc/default/grub; then
    sed -i 's/^GRUB_DISABLE_OS_PROBER=.*/GRUB_DISABLE_OS_PROBER=false/' /etc/default/grub
  else
    echo 'GRUB_DISABLE_OS_PROBER=false' >> /etc/default/grub
  fi
  # a friendlier distributor name + timeout
  if grep -q '^GRUB_TIMEOUT=' /etc/default/grub; then
    sed -i 's/^GRUB_TIMEOUT=.*/GRUB_TIMEOUT=15/' /etc/default/grub
  fi
  info "enabled os-prober in /etc/default/grub"
fi

# 2) drop in Bada 9W branding + custom entries via /etc/grub.d
if [ -d /etc/grub.d ]; then
  cat > /etc/grub.d/11_bada9w <<'BADA'
#!/bin/sh
exec tail -n +3 $0
# Bada 9W custom entries — added by install-multiboot.sh
menuentry "Bada 9W — w9wm desktop (this Ubuntu)" --class bada {
  echo "Starting Ubuntu; launch the Bada 9W desktop with 'bada9w-desktop'."
}
BADA
  chmod +x /etc/grub.d/11_bada9w
  info "installed Bada 9W menu fragment at /etc/grub.d/11_bada9w"
fi

# 3) install GRUB to the firmware's boot path
if [ "$(firmware)" = "uefi" ]; then
  ESP="$(findmnt -no TARGET /boot/efi 2>/dev/null || true)"
  [ -n "$ESP" ] || ESP=/boot/efi
  [ -d "$ESP" ] || die "no EFI System Partition mounted at /boot/efi — mount your ESP there first."
  info "UEFI detected — installing GRUB (bootloader-id=bada9w) to $ESP"
  grub-install --target=x86_64-efi --efi-directory="$ESP" --bootloader-id=bada9w --recheck
else
  DISK="${1:-}"
  if [ -z "$DISK" ]; then
    DISK="/dev/$(lsblk -nro PKNAME "$(findmnt -no SOURCE / )" 2>/dev/null | head -1)"
  fi
  [ -b "$DISK" ] || die "BIOS mode: give the target disk, e.g.  sudo bash $0 /dev/sda"
  info "BIOS detected — installing GRUB to $DISK"
  info "note: on a GPT disk in BIOS mode, a 1 MiB BIOS-boot partition (EF02)"
  info "must exist — create it with:  sudo bash $HERE/bada9w-gpt.sh convert $DISK"
  grub-install --target=i386-pc --recheck "$DISK"
fi

# 4) regenerate the menu (detects Windows 10 + any Linux)
info "regenerating the GRUB menu (os-prober scans for Windows 10)…"
if command -v update-grub >/dev/null 2>&1; then
  update-grub
else
  grub-mkconfig -o /boot/grub/grub.cfg
fi

echo ""
info "done. Reboot to see the Bada 9W menu with Ubuntu + Windows 10."
info "If Windows 10 did not appear, make sure os-prober is installed and the"
info "Windows ESP/partition is on a disk GRUB can read, then re-run update-grub."
