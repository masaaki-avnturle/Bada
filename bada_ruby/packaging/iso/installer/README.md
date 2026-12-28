# Installing Bada 9W as an operating system

`bada9w-install.sh` installs **Bada 9W as a real, bootable OS** — not just a
live boot menu. It lays down a minimal Ubuntu base + Linux kernel + Ruby + the
Bada 9W gem/desktop, and GRUB boots straight into a **Bada 9W session** that
serves the **w9wm** control-panel desktop.

Because `bada_ruby` is a pure-Ruby userland (not its own kernel), "installing
Bada 9W" means installing it as a Linux-based distribution: the Bada 9W desktop
is the system's session, auto-started at boot.

## What you get

- A GPT disk (so you are **not** capped at four primary partitions) with an
  ext4 root — plus a FAT **ESP** for UEFI and/or a 1 MB **BIOS-boot** partition.
- A Linux kernel and GRUB branded **"Bada 9W"**.
- A `bada` user that **auto-logs in** on the console.
- `bada9w.service` — the w9wm desktop served on **port 9000** (all interfaces),
  started at boot, so you can open `http://<ip>:9000/` from the machine or the LAN.
- A login banner that prints the desktop URL; `bada9w-desktop` opens it locally.

## Usage (run as root from any live or installed Linux)

```bash
# Install onto a whole disk — ERASES it, lays down GPT (6+ partitions possible):
sudo bash bada9w-install.sh --disk /dev/sdX

# Build a bootable disk image to run in a VM or write to a USB stick:
sudo bash bada9w-install.sh --image bada9w.img --size 6G
qemu-system-x86_64 -m 2048 -drive file=bada9w.img,format=raw   # try it

# Install into partitions you already made (e.g. alongside Windows/Ubuntu):
sudo bash bada9w-install.sh --root /dev/sda6 --esp /dev/sda1
```

Useful options: `--serial` (console on ttyS0, for VMs/headless), `--firmware
bios|uefi|both`, `--hostname`, `--user`/`--pass`, `--port`, `--suite`,
`--mirror`, `--deb path/to.deb`, `--yes`.

## Requirements

`debootstrap`, `sgdisk` (gdisk), `grub-pc-bin`/`grub-efi-amd64-bin`,
`dosfstools`, and network access to an Ubuntu mirror. A UEFI install needs a
host that can mount `vfat`; on hosts that can't, the installer falls back to a
BIOS install automatically (or pass `--firmware bios`).

## Coexisting with Windows and Ubuntu

1. Convert the disk to GPT without erasing it: `sudo bash ../tools/bada9w-gpt.sh
   convert /dev/sdX` (lifts the 4-primary MBR limit).
2. Make room and install Bada 9W into a spare partition: `--root /dev/sdXN`.
3. Make **System Commander XP** the boot manager so every OS is auto-detected:
   `sudo bash ../system-commander-xp/scxp.sh install`.

See `../README.md` for the ISO, GPT toolkit and System Commander XP.
