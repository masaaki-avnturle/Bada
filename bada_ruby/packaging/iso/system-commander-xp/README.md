# System Commander XP — the Bada 9W multiboot manager

A free, GRUB-based work-alike of the classic commercial **System Commander**
(V Communications). It gives a PC a System-Commander-style multiboot setup
that works **even with NTFS-filesystem operating systems** (Windows XP … 11)
alongside Linux.

Like the original System Commander, it:

- **Auto-detects every OS** on every disk by probing the partitions — Windows
  (telling **XP/2000** apart from **Vista/7/8** and **10/11** by their loaders)
  and Linux (named from `/etc/os-release`). No hand-written OS list.
- **Builds a boot menu** with one entry per detected OS and installs it as the
  machine's boot manager, so you choose an OS at power-on.
- **Hides / unhides and activates partitions**, so several *primary* Windows/DOS
  installs can coexist (each sees itself as `C:`) — the signature System
  Commander trick — and with **GPT** you are no longer capped at four primaries.

It ships on the Bada 9W ISO (boot the **"System Commander XP"** menu entry) and
as a script you can run from any live or installed Linux.

## Commands

```bash
# detect every OS on every disk (NTFS/Windows + Linux)
sudo bash scxp.sh scan

# build a GRUB menu with one entry per detected OS
sudo bash scxp.sh build [out.cfg]           # default: /boot/grub/scxp.cfg

# make System Commander XP the machine's boot manager (UEFI auto / BIOS: name disk)
sudo bash scxp.sh install [/dev/sda]

# partition visibility — let multiple Windows coexist
sudo bash scxp.sh hide     /dev/sda3        # MBR type 0x07->0x17, or GPT Hidden attr
sudo bash scxp.sh unhide   /dev/sda3
sudo bash scxp.sh activate /dev/sda1        # set the MBR active/boot flag
```

## How detection works

For each partition, `scxp.sh` reads the filesystem type with `blkid`, mounts it
**read-only**, and looks for signatures:

| Signature on the volume | Reported OS |
|:--|:--|
| `ntldr` + `WINDOWS\` (NTFS) | **Windows XP / 2000** |
| `bootmgr` + `Windows\System32\winload.efi` | **Windows 10 / 11** |
| `bootmgr` + `Windows\` | **Windows (Vista / 7 / 8)** |
| `EFI\Microsoft\Boot\bootmgfw.efi` (FAT ESP) | Windows Boot Manager |
| `/etc/os-release` | that distro's pretty name (e.g. Ubuntu 24.04 LTS) |

## The hide-siblings trick (multiple Windows)

The generated BIOS menu uses GRUB's `parttool` so that, before booting one
Windows, the *other* primary Windows partitions on the same MBR disk are hidden
and the chosen one is revealed and set active — exactly how System Commander let
two or more Windows/DOS installs live on one disk without fighting over `C:`.

On **UEFI/GPT** machines this juggling is unnecessary: each OS has its own loader
on the ESP, and GPT allows many partitions, so entries simply chainload each
loader.

## More than 4 partitions

Four primary partitions is an **MBR** limit. For 6+ partitions convert the disk
to **GPT** first:

```bash
sudo bash /tools/bada9w-gpt.sh convert /dev/sda
```

See `../README.md` for the ISO, GPT toolkit and build instructions.
