# Bada 9W — multiboot ISO (Windows 10 / Ubuntu coexistence + GPT)

A bootable **Bada 9W ISO** with a GRUB boot menu that **coexists with an
existing Windows 10 and Ubuntu Linux** install, plus a toolkit that lets a
PC have **6 or more partitions** by moving the disk to **GPT**.

The ISO is a **hybrid image**: it boots on both **legacy BIOS** and **UEFI**
machines from the same file (USB stick or DVD).

```
packaging/iso/
  build-iso.sh                 → dist/bada9w-<ver>.iso  (grub-mkrescue, BIOS+UEFI)
  grub/grub.cfg                the multiboot menu (Windows 10 / Ubuntu / detect)
  grub/themes/bada9w/          the quantum-blue GRUB theme
  tools/bada9w-gpt.sh          MBR → GPT conversion + add 6+ partitions
  tools/install-multiboot.sh   make Bada 9W GRUB the system boot manager
  tools/bada9w-live-setup.sh   install the Bada 9W w9wm desktop onto Linux
  system-commander-xp/         System Commander XP — auto-detecting multiboot
    scxp.sh                     scan/build/install/hide/unhide/activate
    scxp-boot.cfg               boot-time OS chooser (loaded from the ISO menu)
  installer/bada9w-install.sh   install Bada 9W as a bootable operating system
```

### Install Bada 9W as an operating system

Beyond booting other OSes, Bada 9W installs as a **real, bootable OS** of its
own — a minimal Ubuntu base + Linux kernel + Ruby + the w9wm desktop, booted by
GRUB straight into the Bada 9W control panel. From a live/installed Linux:

```bash
sudo bash installer/bada9w-install.sh --disk /dev/sdX        # onto a disk (GPT)
sudo bash installer/bada9w-install.sh --image bada9w.img --size 6G   # VM image
```

See `installer/README.md` for the full guide (coexisting with Windows/Ubuntu,
UEFI vs BIOS, options).

### System Commander XP

A free, GRUB-based work-alike of the commercial **System Commander** boot
manager. It **auto-detects every OS** on every disk — Windows XP…11 on NTFS and
Linux — builds a boot menu from them, and can **hide/unhide/activate**
partitions so several primary Windows installs coexist. Boot the
**"System Commander XP"** entry on the ISO, or from Linux:

```bash
sudo bash /tools/system-commander-xp/scxp.sh scan      # detect every OS
sudo bash /tools/system-commander-xp/scxp.sh build     # menu from detected OSes
sudo bash /tools/system-commander-xp/scxp.sh install   # set it as boot manager
```

See `system-commander-xp/README.md` for the full guide.

---

## Why "6+ primary partitions" means GPT

An **MBR (msdos)** partition table physically holds only **four** primary
partitions — the table has exactly four 16-byte slots. There is no 5th or
6th *primary* partition on MBR. (The old workaround was one *extended*
partition holding *logical* partitions, which are not primary and which
Windows cannot boot from.)

**GPT (GUID Partition Table)** replaces MBR and supports up to **128**
partitions, and every one of them is a full, equal "primary" partition.
GPT is also the native, recommended scheme for Windows 10 + UEFI. So the
way to give a PC six or more real partitions is to put the disk on GPT —
which is exactly what `bada9w-gpt.sh` does, without erasing your data.

| Partition table | Max primary partitions | Boots Windows 10 |
|:--|:--|:--|
| MBR / msdos | **4** | BIOS mode only |
| **GPT** | **128** | UEFI mode (recommended) |

---

## Boot the ISO

Write `dist/bada9w-<ver>.iso` to a USB stick and boot it:

```bash
sudo dd if=dist/bada9w-0.1.0.iso of=/dev/sdX bs=4M status=progress oflag=sync
# (replace /dev/sdX with your USB stick — this erases it)
```

It is a hybrid ISO, so it boots whether the PC is set to **UEFI** or
**Legacy/BIOS**. The Bada 9W menu offers:

- **Boot Windows 10** — chainloads the Windows Boot Manager
  (UEFI: `\EFI\Microsoft\Boot\bootmgfw.efi`; BIOS: `ntldr /bootmgr`).
- **Boot Ubuntu / Linux (installed GRUB)** — hands off to the OS's own GRUB
  (UEFI: `\EFI\ubuntu\grubx64.efi`; BIOS: `configfile /boot/grub/grub.cfg`).
- **Detect & boot any OS on the disks** — scans every partition for a loader.
- **Partitioning & GPT (enable 6+ partitions)** — on-screen guide.
- **UEFI firmware settings** (UEFI only), **GRUB command line**, **Reboot**, **Shut down**.

Because it only *chainloads* the installed OSes, the ISO never touches your
disks on its own — it is safe to boot and leave.

---

## Enable 6+ partitions — `bada9w-gpt.sh`

Run it from your installed Ubuntu or any live Linux (needs `sgdisk` from the
`gdisk` package). The tools are on the ISO under `/tools`.

```bash
# inspect a disk (table type, partition count, firmware mode)
sudo bash /tools/bada9w-gpt.sh info /dev/sda

# convert MBR -> GPT IN PLACE — keeps your Windows & Ubuntu partitions,
# backs up the table first, and adds a BIOS-boot partition when needed
sudo bash /tools/bada9w-gpt.sh convert /dev/sda

# now add a 5th, 6th, … partition (impossible on MBR)
sudo bash /tools/bada9w-gpt.sh add /dev/sda 50G shared
sudo bash /tools/bada9w-gpt.sh add /dev/sda 0   backup   # 0 = all remaining space

# table backup / restore
sudo bash /tools/bada9w-gpt.sh backup  /dev/sda
sudo bash /tools/bada9w-gpt.sh restore /dev/sda /var/backups/bada9w/sda-*.sgdisk

# DESTRUCTIVE: write a clean 6-partition dual-boot GPT layout from scratch
sudo bash /tools/bada9w-gpt.sh layout6 /dev/sda
```

`convert` only rewrites the partition **table** (MBR→GPT); nothing inside
your partitions is moved or reformatted. It takes a backup first, every time.

**Important caveats**

- Convert the **Windows disk** to GPT only if the PC boots Windows in **UEFI**
  mode (so its EFI System Partition exists). Converting a legacy/MBR Windows
  disk to GPT means Windows must afterwards boot via UEFI.
- On a **GPT disk booted in BIOS mode**, GRUB needs a 1 MiB **BIOS-boot**
  partition (type `EF02`); `convert` adds one automatically when it can.
- Every destructive step asks you to type a confirmation word (or set
  `BADA9W_ASSUME_YES=1` for automation).

---

## Make Bada 9W GRUB the boot manager — `install-multiboot.sh`

From your installed Ubuntu:

```bash
sudo bash /tools/install-multiboot.sh            # UEFI: auto
sudo bash /tools/install-multiboot.sh /dev/sda   # BIOS: name the disk
```

It installs GRUB to the firmware boot path, enables **os-prober** (so
Windows 10 is detected), drops in the Bada 9W branding, and regenerates the
menu. After a reboot one Bada 9W menu lists Ubuntu and Windows 10.

---

## Build the ISO yourself

```bash
# Debian/Ubuntu build host:
sudo apt-get install -y grub-common grub-pc-bin grub-efi-amd64-bin xorriso mtools
bash packaging/iso/build-iso.sh            # -> dist/bada9w-<ver>.iso (+ .sha256)
```

Test it without hardware, in QEMU:

```bash
# BIOS
qemu-system-x86_64 -machine pc -m 1024 -cdrom dist/bada9w-0.1.0.iso
# UEFI
qemu-system-x86_64 -machine q35 -m 1024 \
  -drive if=pflash,format=raw,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.fd \
  -drive if=pflash,format=raw,file=OVMF_VARS.fd \
  -cdrom dist/bada9w-0.1.0.iso
```

The GitHub Actions workflow `bada9w-iso-build.yml` builds the ISO on every
branch push and publishes it as a downloadable artifact (`bada9w-iso`).
