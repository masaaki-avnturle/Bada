#!/usr/bin/env bash
# =====================================================================
# bada9w-install.sh — install Bada 9W as a bootable operating system
# =====================================================================
# Installs a real, bootable Bada 9W OS onto a disk, a partition, or a disk
# image: a minimal Ubuntu base + Linux kernel + Ruby + the Bada 9W gem/desktop,
# booted by GRUB (the same bootloader as the Bada 9W / System Commander XP ISO)
# straight into a Bada 9W session that serves the w9wm control-panel desktop.
#
# Usage (run as root, from any live or installed Linux):
#   bada9w-install.sh --image bada9w.img --size 6G      # into a new disk image (for a VM)
#   bada9w-install.sh --disk  /dev/sdX                  # wipe a whole disk, install (GPT)
#   bada9w-install.sh --root  /dev/sdXN [--esp /dev/sdXM]   # into existing partition(s)
#
# Options:
#   --suite    noble            Ubuntu suite to debootstrap (default: noble)
#   --mirror   URL              apt mirror (default: http://archive.ubuntu.com/ubuntu)
#   --hostname bada9w           installed system hostname
#   --user     bada             login user that auto-starts the Bada 9W session
#   --pass     bada             that user's password
#   --deb      path/to.deb      the bada9w .deb to install (default: auto-detect / build)
#   --port     9000             port the Bada 9W control panel listens on
#   --serial                    add a serial console (console=ttyS0) + autologin (for VMs)
#   --firmware bios|uefi|both   bootloader target (default: both for --image, else autodetect)
#   --yes                       don't prompt before destroying data
# =====================================================================
set -euo pipefail

say()  { printf '\033[1;36m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[!]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31m[x]\033[0m %s\n' "$*" >&2; exit 1; }

# ---- defaults --------------------------------------------------------
SUITE=noble
MIRROR=http://archive.ubuntu.com/ubuntu
HOSTNAME_=bada9w
USERNAME=bada
PASSWORD=bada
PORT=9000
DEB=""
IMAGE=""; SIZE=6G; DISK=""; ROOTPART=""; ESPPART=""
FIRMWARE=""
SERIAL=0
ASSUME_YES="${BADA9W_ASSUME_YES:-0}"

while [ $# -gt 0 ]; do
  case "$1" in
    --image)    IMAGE="$2"; shift 2;;
    --size)     SIZE="$2"; shift 2;;
    --disk)     DISK="$2"; shift 2;;
    --root)     ROOTPART="$2"; shift 2;;
    --esp)      ESPPART="$2"; shift 2;;
    --suite)    SUITE="$2"; shift 2;;
    --mirror)   MIRROR="$2"; shift 2;;
    --hostname) HOSTNAME_="$2"; shift 2;;
    --user)     USERNAME="$2"; shift 2;;
    --pass)     PASSWORD="$2"; shift 2;;
    --deb)      DEB="$2"; shift 2;;
    --port)     PORT="$2"; shift 2;;
    --firmware) FIRMWARE="$2"; shift 2;;
    --serial)   SERIAL=1; shift;;
    --yes|-y)   ASSUME_YES=1; shift;;
    -h|--help)  sed -n '2,40p' "$0"; exit 0;;
    *) die "unknown option: $1";;
  esac
done

[ "$(id -u)" = 0 ] || die "run as root (sudo)."
command -v debootstrap >/dev/null 2>&1 || die "debootstrap is required (apt-get install debootstrap)."

HERE="$(cd "$(dirname "$0")" && pwd)"

# auto-detect the bada9w .deb if not given
if [ -z "$DEB" ]; then
  for c in \
    "$HERE/../../linux/"*.deb \
    "$HERE/../../../dist/"*.deb \
    "$HERE/../"*.deb; do
    [ -f "$c" ] && { DEB="$c"; break; }
  done
fi
[ -n "$DEB" ] && [ -f "$DEB" ] || warn "no bada9w .deb found — the base OS will install without the Bada 9W desktop."
[ -n "$DEB" ] && DEB="$(readlink -f "$DEB")"

confirm() {
  [ "$ASSUME_YES" = 1 ] && return 0
  if [ -t 0 ]; then
    printf '%s [y/N] ' "$1"; read -r a </dev/tty || a=""
    case "$a" in y|Y|yes|YES) return 0;; *) die "aborted.";; esac
  else
    die "refusing to destroy data without --yes (non-interactive)."
  fi
}

# ---- state for cleanup ----------------------------------------------
MNT=""; LOOP=""; OWN_LOOP=0
cleanup() {
  set +e
  if [ -n "$MNT" ] && mountpoint -q "$MNT" 2>/dev/null; then
    for m in dev/pts dev proc sys run boot/efi ''; do
      umount -lf "$MNT/$m" 2>/dev/null
    done
    umount -lf "$MNT" 2>/dev/null
  fi
  [ -n "$MNT" ] && rmdir "$MNT" 2>/dev/null
  if [ "$OWN_LOOP" = 1 ] && [ -n "$LOOP" ]; then losetup -d "$LOOP" 2>/dev/null; fi
}
trap cleanup EXIT INT TERM

# ---- 1. target disk / partitions ------------------------------------
# Produces: $ROOTPART (ext4 target), optional $ESPPART (FAT ESP), $BIOS_DISK
# lay out a fresh GPT on $1 for the chosen $FIRMWARE; sets ESPPART/ROOTPART by $2 (part-name prefix)
layout_gpt() {
  local dev="$1" pfx="$2" n=0 esp_idx="" root_idx=""
  sgdisk --zap-all "$dev" >/dev/null
  if [ "$FIRMWARE" = bios ] || [ "$FIRMWARE" = both ]; then
    n=$((n+1)); sgdisk -n$n:0:+1M -t$n:EF02 -c$n:"BIOS boot" "$dev" >/dev/null   # BIOS GRUB
  fi
  if [ "$FIRMWARE" = uefi ] || [ "$FIRMWARE" = both ]; then
    n=$((n+1)); sgdisk -n$n:0:+256M -t$n:EF00 -c$n:"EFI System" "$dev" >/dev/null # UEFI ESP
    esp_idx=$n
  fi
  n=$((n+1)); sgdisk -n$n:0:0 -t$n:8300 -c$n:"Bada 9W" "$dev" >/dev/null           # root
  root_idx=$n
  partprobe "$dev" 2>/dev/null || true; udevadm settle 2>/dev/null || sleep 1
  [ -n "$esp_idx" ] && ESPPART="${pfx}${esp_idx}"
  ROOTPART="${pfx}${root_idx}"
}

# UEFI install needs a mountable FAT ESP; fall back to BIOS when the host can't
vfat_ok() { grep -qw vfat /proc/filesystems; }
ensure_uefi_possible() {
  { [ "$FIRMWARE" = uefi ] || [ "$FIRMWARE" = both ]; } || return 0
  vfat_ok && return 0
  if [ -n "$BIOS_DISK" ] && { [ "$FIRMWARE" = both ] || [ -n "$IMAGE" ] || [ -n "$DISK" ]; }; then
    warn "this host cannot mount vfat — installing BIOS-only (no UEFI ESP)."
    FIRMWARE=bios
  else
    die "UEFI install needs a mountable vfat ESP, which this host lacks. Re-run with --firmware bios."
  fi
}

BIOS_DISK=""
if [ -n "$IMAGE" ]; then
  say "Creating disk image $IMAGE ($SIZE)…"
  rm -f "$IMAGE"; truncate -s "$SIZE" "$IMAGE"
  LOOP="$(losetup --find --show -P "$IMAGE")"; OWN_LOOP=1
  BIOS_DISK="$LOOP"
  [ -z "$FIRMWARE" ] && FIRMWARE=both
  ensure_uefi_possible
  say "Partitioning $LOOP (GPT, firmware=$FIRMWARE)…"
  layout_gpt "$LOOP" "${LOOP}p"
elif [ -n "$DISK" ]; then
  [ -b "$DISK" ] || die "$DISK is not a block device."
  BIOS_DISK="$DISK"
  [ -z "$FIRMWARE" ] && { [ -d /sys/firmware/efi ] && FIRMWARE=uefi || FIRMWARE=bios; }
  ensure_uefi_possible
  warn "This ERASES ALL DATA on $DISK."
  confirm "Partition and install Bada 9W onto $DISK?"
  say "Partitioning $DISK (GPT, firmware=$FIRMWARE)…"
  case "$DISK" in *[0-9]) P="${DISK}p";; *) P="$DISK";; esac
  layout_gpt "$DISK" "$P"
elif [ -n "$ROOTPART" ]; then
  [ -b "$ROOTPART" ] || die "$ROOTPART is not a block device."
  [ -z "$FIRMWARE" ] && { [ -n "$ESPPART" ] && FIRMWARE=uefi || FIRMWARE=bios; }
  BIOS_DISK="/dev/$(lsblk -no PKNAME "$ROOTPART" | head -1)"
  ensure_uefi_possible
  [ "$FIRMWARE" = bios ] && ESPPART=""
  warn "This FORMATS $ROOTPART${ESPPART:+ and $ESPPART}."
  confirm "Install Bada 9W onto $ROOTPART?"
else
  die "choose a target: --image FILE | --disk /dev/sdX | --root /dev/sdXN"
fi

# ---- 2. filesystems --------------------------------------------------
say "Creating filesystems…"
mkfs.ext4 -q -F -L bada9w-root "$ROOTPART"
if [ -n "$ESPPART" ]; then mkfs.vfat -F32 -n BADA9W-ESP "$ESPPART" >/dev/null; fi

MNT="$(mktemp -d)"
mount "$ROOTPART" "$MNT"
if [ -n "$ESPPART" ]; then mkdir -p "$MNT/boot/efi"; mount "$ESPPART" "$MNT/boot/efi"; fi

# ---- 3. base system (debootstrap Ubuntu) ----------------------------
say "Bootstrapping Ubuntu $SUITE base system (this downloads packages)…"
INClist="linux-image-generic,initramfs-tools,grub-pc-bin,grub-efi-amd64-bin,grub2-common,ruby,sudo,systemd-sysv,netplan.io,ca-certificates,locales,less,nano,iproute2,dosfstools"
debootstrap --arch=amd64 --include="$INClist" "$SUITE" "$MNT" "$MIRROR"

# ---- 4. chroot configuration ----------------------------------------
say "Configuring the installed system…"
mount --bind /dev     "$MNT/dev"
mount --bind /dev/pts "$MNT/dev/pts"
mount -t proc  proc    "$MNT/proc"
mount -t sysfs sysfs   "$MNT/sys"
mount -t tmpfs tmpfs   "$MNT/run"

ROOT_UUID="$(blkid -s UUID -o value "$ROOTPART")"
ESP_UUID=""; [ -n "$ESPPART" ] && ESP_UUID="$(blkid -s UUID -o value "$ESPPART")"

# fstab
{
  echo "# Bada 9W — /etc/fstab"
  echo "UUID=$ROOT_UUID  /          ext4  errors=remount-ro  0 1"
  [ -n "$ESP_UUID" ] && echo "UUID=$ESP_UUID  /boot/efi  vfat  umask=0077         0 1"
} > "$MNT/etc/fstab"

echo "$HOSTNAME_" > "$MNT/etc/hostname"
printf '127.0.0.1\tlocalhost\n127.0.1.1\t%s\n' "$HOSTNAME_" > "$MNT/etc/hosts"

# apt sources for the installed system
cat > "$MNT/etc/apt/sources.list" <<EOF
deb $MIRROR $SUITE main universe
deb $MIRROR $SUITE-updates main universe
deb $MIRROR $SUITE-security main universe
EOF

# bring the bada9w .deb and the session server into the chroot
if [ -n "$DEB" ] && [ -f "$DEB" ]; then
  cp "$DEB" "$MNT/root/bada9w.deb"
fi

# the Bada 9W session server (binds 0.0.0.0 so the desktop is reachable)
install -d "$MNT/usr/lib/bada9w"
cat > "$MNT/usr/lib/bada9w/bada9w-serve.rb" <<'RUBY'
#!/usr/bin/env ruby
# frozen_string_literal: true
# Bada 9W session server — serves the w9wm control-panel desktop on all
# interfaces so it is reachable from the console browser and the LAN.
$LOAD_PATH.unshift("/usr/lib/bada9w/lib")
require "bada"
port = (ENV["BADA_PORT"] || ARGV[0] || 9000).to_i
sys  = Bada::OS::System.boot
sys.hardware.network.port = port
sys.hardware.network.online!
app  = Bada::OS::WebConsole.build(sys)
puts "#{Bada::OS::System::RELEASE} — w9wm desktop on http://0.0.0.0:#{port}"
Bada::Web::Server.new(app, host: "0.0.0.0", port: port).start
RUBY
chmod +x "$MNT/usr/lib/bada9w/bada9w-serve.rb"

# systemd unit: run the Bada 9W desktop server at boot
cat > "$MNT/etc/systemd/system/bada9w.service" <<EOF
[Unit]
Description=Bada 9W — w9wm control-panel desktop
After=network.target

[Service]
Type=simple
Environment=BADA_PORT=$PORT
ExecStart=/usr/bin/ruby /usr/lib/bada9w/bada9w-serve.rb
Restart=on-failure
User=root

[Install]
WantedBy=multi-user.target
EOF

# login banner pointing at the desktop
cat > "$MNT/etc/profile.d/bada9w.sh" <<EOF
# Bada 9W login banner
if [ -t 1 ]; then
  ip="\$(hostname -I 2>/dev/null | awk '{print \$1}')"; : "\${ip:=127.0.0.1}"
  printf '\n  ███  Bada 9W  —  quantum OS control panel (w9wm desktop)\n'
  printf '  ───────────────────────────────────────────────────────\n'
  printf '  The desktop is served at:  http://%s:%s/\n' "\$ip" "$PORT"
  printf '  Open it in a browser, or run:  bada9w-desktop\n\n'
fi
EOF

# the in-chroot configuration script
cat > "$MNT/root/bada9w-configure.sh" <<EOF
#!/bin/bash
set -e
export DEBIAN_FRONTEND=noninteractive
echo "en_US.UTF-8 UTF-8" > /etc/locale.gen; locale-gen >/dev/null 2>&1 || true
update-locale LANG=en_US.UTF-8 || true

# login user that owns the Bada 9W session
if ! id -u "$USERNAME" >/dev/null 2>&1; then
  useradd -m -s /bin/bash -G sudo "$USERNAME"
fi
echo "$USERNAME:$PASSWORD" | chpasswd
echo "root:$PASSWORD" | chpasswd

# auto-login on tty1 (and serial, if requested)
mkdir -p /etc/systemd/system/getty@tty1.service.d
cat > /etc/systemd/system/getty@tty1.service.d/autologin.conf <<AUTO
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin $USERNAME --noclear %I \$TERM
AUTO
if [ "$SERIAL" = 1 ]; then
  mkdir -p /etc/systemd/system/serial-getty@ttyS0.service.d
  cat > /etc/systemd/system/serial-getty@ttyS0.service.d/autologin.conf <<AUTO
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin $USERNAME --keep-baud 115200,38400,9600 %I \$TERM
AUTO
  systemctl enable serial-getty@ttyS0.service >/dev/null 2>&1 || true
fi

# network: DHCP on the first ethernet
mkdir -p /etc/netplan
cat > /etc/netplan/01-bada9w.yaml <<NET
network:
  version: 2
  ethernets:
    all-en:
      match: {name: "en*"}
      dhcp4: true
NET
chmod 600 /etc/netplan/01-bada9w.yaml || true

# install the Bada 9W desktop/gem
if [ -f /root/bada9w.deb ]; then
  apt-get install -y /root/bada9w.deb || dpkg -i /root/bada9w.deb || true
  rm -f /root/bada9w.deb
fi
systemctl enable bada9w.service >/dev/null 2>&1 || true

# ---- initramfs (needed to find & mount the root disk at boot) --------
KVER="\$(ls /lib/modules 2>/dev/null | sort -V | tail -1)"
if [ -n "\$KVER" ]; then
  update-initramfs -c -k "\$KVER" 2>/dev/null || update-initramfs -u -k "\$KVER" 2>/dev/null || true
fi

# ---- bootloader -----------------------------------------------------
CMDLINE="quiet"
[ "$SERIAL" = 1 ] && CMDLINE="\$CMDLINE console=tty0 console=ttyS0,115200"
sed -i "s|^GRUB_CMDLINE_LINUX_DEFAULT=.*|GRUB_CMDLINE_LINUX_DEFAULT=\"\$CMDLINE\"|" /etc/default/grub || \
  echo "GRUB_CMDLINE_LINUX_DEFAULT=\"\$CMDLINE\"" >> /etc/default/grub
sed -i 's|^#\?GRUB_DISTRIBUTOR=.*|GRUB_DISTRIBUTOR="Bada 9W"|' /etc/default/grub || \
  echo 'GRUB_DISTRIBUTOR="Bada 9W"' >> /etc/default/grub
if [ "$SERIAL" = 1 ]; then
  grep -q GRUB_TERMINAL /etc/default/grub || {
    echo 'GRUB_TERMINAL="console serial"' >> /etc/default/grub
    echo 'GRUB_SERIAL_COMMAND="serial --unit=0 --speed=115200"' >> /etc/default/grub
  }
fi

if [ "$FIRMWARE" = uefi ] || [ "$FIRMWARE" = both ]; then
  grub-install --target=x86_64-efi --efi-directory=/boot/efi \
    --bootloader-id=BADA9W --removable --recheck >/dev/null 2>&1 || \
  grub-install --target=x86_64-efi --efi-directory=/boot/efi \
    --bootloader-id=BADA9W --removable --recheck --no-nvram >/dev/null 2>&1 || true
fi
if [ "$FIRMWARE" = bios ] || [ "$FIRMWARE" = both ]; then
  grub-install --target=i386-pc --recheck "$BIOS_DISK" >/dev/null 2>&1 || true
fi
update-grub >/dev/null 2>&1 || grub-mkconfig -o /boot/grub/grub.cfg >/dev/null 2>&1 || true
# grub-probe on a loop/install device can bake the install-time device path into
# the kernel root= (e.g. root=/dev/loop0p2); pin it to the real root UUID so the
# installed system boots on whatever device it ends up as (/dev/sda, nvme, …).
if [ -n "$ROOT_UUID" ]; then
  sed -i "s|root=/dev/[A-Za-z0-9/]\\+|root=UUID=$ROOT_UUID|g" /boot/grub/grub.cfg 2>/dev/null || true
fi
echo "bada9w-configure: done"
EOF
chmod +x "$MNT/root/bada9w-configure.sh"

say "Running in-target configuration (kernel cmdline, user, Bada 9W desktop, GRUB)…"
BIOS_DISK="$BIOS_DISK" chroot "$MNT" /bin/bash -c "BIOS_DISK='$BIOS_DISK' /root/bada9w-configure.sh"
rm -f "$MNT/root/bada9w-configure.sh"

# ---- 5. done ---------------------------------------------------------
sync
say "Bada 9W installed."
echo "   target root : $ROOTPART  (UUID $ROOT_UUID)"
[ -n "$ESPPART" ] && echo "   ESP         : $ESPPART  (UUID $ESP_UUID)"
echo "   firmware    : $FIRMWARE"
echo "   login       : $USERNAME / $PASSWORD   (auto-login, then the w9wm desktop at :$PORT)"
[ -n "$IMAGE" ] && echo "   image       : $IMAGE  —  boot it with QEMU or write it to a disk."
echo "   Reboot into GRUB → \"Bada 9W\" to start the operating system."
