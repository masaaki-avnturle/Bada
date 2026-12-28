#!/usr/bin/env bash
# =====================================================================
# build-iso.sh — build the Bada 9W multiboot ISO (hybrid BIOS + UEFI)
# =====================================================================
# Produces a bootable .iso with grub-mkrescue: a Bada 9W GRUB menu that
# coexists with Windows 10 and Ubuntu, carrying the GPT partitioning
# toolkit (6+ partitions) and the Bada 9W desktop payload.
#
#   bash packaging/iso/build-iso.sh [version]
#
# Needs (Debian/Ubuntu):
#   grub-common grub-pc-bin grub-efi-amd64-bin xorriso mtools
# Output: bada_ruby/dist/bada9w-<version>.iso  (+ .sha256)
# =====================================================================
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"          # bada_ruby/
ISO_SRC="$HERE"
DIST="$ROOT/dist"
VERSION="${1:-$(ruby -r "$ROOT/lib/bada/version" -e 'print Bada::VERSION' 2>/dev/null || echo 0.1.0)}"
OUT="$DIST/bada9w-${VERSION}.iso"

say() { echo "==> $*"; }
die() { echo "!! $*" >&2; exit 1; }

command -v grub-mkrescue >/dev/null 2>&1 || die "grub-mkrescue not found (install grub-common, grub-pc-bin, grub-efi-amd64-bin)"
command -v xorriso       >/dev/null 2>&1 || die "xorriso not found (install xorriso)"
command -v mformat       >/dev/null 2>&1 || die "mformat not found (install mtools) — needed for the UEFI image"

say "Building Bada 9W multiboot ISO $VERSION"

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

# --- GRUB boot tree ---------------------------------------------------
install -d "$STAGE/boot/grub/themes/bada9w" "$STAGE/boot/grub/fonts"
cp "$ISO_SRC/grub/grub.cfg"                 "$STAGE/boot/grub/grub.cfg"
cp "$ISO_SRC/grub/themes/bada9w/theme.txt"  "$STAGE/boot/grub/themes/bada9w/theme.txt"
# a unicode font so gfxterm + the theme render
for f in /usr/share/grub/unicode.pf2 /boot/grub/fonts/unicode.pf2; do
  [ -f "$f" ] && { cp "$f" "$STAGE/boot/grub/fonts/unicode.pf2"; break; }
done

# --- Bada 9W partitioning + install tools -----------------------------
install -d "$STAGE/tools"
cp "$ISO_SRC/tools/"*.sh "$STAGE/tools/"
chmod +x "$STAGE/tools/"*.sh

# --- System Commander XP (auto-detecting multiboot manager) -----------
install -d "$STAGE/tools/system-commander-xp"
cp "$ISO_SRC/system-commander-xp/scxp.sh" "$STAGE/tools/system-commander-xp/"
chmod +x "$STAGE/tools/system-commander-xp/scxp.sh"
cp "$ISO_SRC/system-commander-xp/scxp-boot.cfg" "$STAGE/boot/grub/scxp-boot.cfg"

# --- Bada 9W OS installer --------------------------------------------
install -d "$STAGE/tools/installer"
cp "$ISO_SRC/installer/bada9w-install.sh" "$STAGE/tools/installer/"
chmod +x "$STAGE/tools/installer/bada9w-install.sh"

# --- Bada 9W desktop payload (so the media literally carries bada9w) ---
install -d "$STAGE/bada9w"
if command -v ruby >/dev/null 2>&1 && [ -f "$ROOT/packaging/android/gen-asset.rb" ]; then
  say "rendering the w9wm desktop snapshot…"
  ruby -I"$ROOT/lib" "$ROOT/packaging/android/gen-asset.rb" "$STAGE/bada9w/desktop.html" >/dev/null 2>&1 \
    || say "(skipped desktop snapshot — gem not loadable here)"
fi
say "packing the gem source…"
tar -C "$ROOT" -czf "$STAGE/bada9w/bada_ruby-src.tar.gz" \
  lib bin $( [ -f "$ROOT/packaging/common/launch.rb" ] && echo "packaging/common/launch.rb" ) 2>/dev/null || \
tar -C "$ROOT" -czf "$STAGE/bada9w/bada_ruby-src.tar.gz" lib bin
# ship launch.rb at the tarball root too, where live-setup expects it
if [ -f "$ROOT/packaging/common/launch.rb" ]; then
  tmpd="$(mktemp -d)"; tar -C "$tmpd" -xzf "$STAGE/bada9w/bada_ruby-src.tar.gz"
  cp "$ROOT/packaging/common/launch.rb" "$tmpd/launch.rb" 2>/dev/null || true
  tar -C "$tmpd" -czf "$STAGE/bada9w/bada_ruby-src.tar.gz" . ; rm -rf "$tmpd"
fi
# include a prebuilt .deb if present (preferred install path)
cp "$DIST"/bada9w_*_all.deb "$STAGE/bada9w/" 2>/dev/null || true
cp "$ISO_SRC/README.md" "$STAGE/bada9w/README.md" 2>/dev/null || true

cat > "$STAGE/bada9w/AUTORUN.txt" <<EOF
Bada 9W multiboot media $VERSION
================================
This disc boots a Bada 9W GRUB menu that coexists with Windows 10 and Ubuntu.

On the booted GRUB menu:
  - Boot Windows 10 / Boot Ubuntu / Detect any OS
  - Partitioning & GPT submenu (how to get 6+ partitions)

From a running Ubuntu (or any live Linux), the tools on this media are:
  /tools/bada9w-gpt.sh       convert a disk MBR->GPT and add 6+ partitions
  /tools/install-multiboot.sh install this GRUB as the system boot manager
  /tools/bada9w-live-setup.sh install the Bada 9W w9wm desktop

6+ primary partitions require GPT (MBR allows only 4). See /tools and README.
EOF

# --- forge the hybrid ISO --------------------------------------------
install -d "$DIST"
say "running grub-mkrescue (BIOS i386-pc + UEFI x86_64-efi)…"
grub-mkrescue --output="$OUT" "$STAGE" \
  --product-name="Bada 9W" --product-version="$VERSION" \
  -- -volid "BADA9W" >/dev/null 2>"$STAGE/.mkrescue.log" || {
    cat "$STAGE/.mkrescue.log" >&2; die "grub-mkrescue failed";
  }

[ -s "$OUT" ] || die "ISO was not produced"
( cd "$DIST" && sha256sum "$(basename "$OUT")" > "$(basename "$OUT").sha256" )

say "built $OUT"
ls -lh "$OUT"
say "sha256: $(cut -d' ' -f1 "$OUT.sha256")"
# report what boot platforms are embedded
if command -v xorriso >/dev/null 2>&1; then
  say "ISO boot catalog:"
  xorriso -indev "$OUT" -report_el_torito plain 2>/dev/null | grep -iE 'El Torito|Platform|Boot' | head -8 || true
fi
