#!/usr/bin/env bash
# =====================================================================
#  build-vmboot-iso.sh
#  「VM Boot Helper」ISO（Super GRUB2 相当）をビルドする。
#  vmboot-iso/boot/grub/grub.cfg のメニューを収めた、BIOS+UEFI両対応の
#  ブータブルISOを作る。VMware に CD として接続し、渡した Linux の root を起動する。
#
#  使い方（Ubuntu等で）:
#    sudo apt install -y grub-common grub-pc-bin grub-efi-amd64-bin xorriso mtools dosfstools
#    bash build-vmboot-iso.sh [出力パス.iso]
# =====================================================================
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
src="$here/vmboot-iso"
out="${1:-$here/vmboot-helper.iso}"

command -v grub-mkrescue >/dev/null || { echo "grub-mkrescue がありません。上記 apt install を実行してください。"; exit 1; }
command -v xorriso >/dev/null || { echo "xorriso がありません。"; exit 1; }
[ -f "$src/boot/grub/grub.cfg" ] || { echo "$src/boot/grub/grub.cfg がありません。"; exit 1; }

echo "ソース : $src"
echo "出力   : $out"
grub-mkrescue -o "$out" "$src" \
  --modules="part_gpt part_msdos fat ext2 search configfile normal chain"

echo
echo "完成: $out"
ls -lh "$out"
echo "El Torito(起動)エントリ:"
xorriso -indev "$out" -report_el_torito plain 2>/dev/null | grep -E "boot img|img path" || true
echo
echo "使い方: VMware VM設定 → CD/DVD にこの ISO を接続 → 起動順CD優先 → "
echo "        物理ディスクは Linux root(ext4) のみ渡す（ESP不要）→ メニュー①で起動。"
