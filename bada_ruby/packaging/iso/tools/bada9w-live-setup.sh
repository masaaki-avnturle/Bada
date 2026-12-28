#!/usr/bin/env bash
# =====================================================================
# bada9w-live-setup.sh — install the Bada 9W desktop onto a Linux system
# =====================================================================
# Installs Ruby + the Bada 9W gem/desktop onto a running Ubuntu (live or
# installed) so `bada9w-desktop` launches the w9wm quantum-OS desktop.
# The Bada 9W payload travels on this media under /bada9w.
#
#   sudo bash bada9w-live-setup.sh            # uses /bada9w from this media
#   sudo bash bada9w-live-setup.sh /path/to/bada9w
# =====================================================================
set -euo pipefail
PROG="bada9w-live-setup"
die()  { echo "[$PROG] error: $*" >&2; exit 1; }
info() { echo "[$PROG] $*"; }
[ "$(id -u)" = 0 ] || die "run as root (sudo)."

SRC="${1:-}"
if [ -z "$SRC" ]; then
  for c in /bada9w /run/live/medium/bada9w /cdrom/bada9w "$(cd "$(dirname "$0")/.." && pwd)/bada9w"; do
    [ -d "$c" ] && { SRC="$c"; break; }
  done
fi
[ -n "$SRC" ] && [ -d "$SRC" ] || die "Bada 9W payload dir not found — pass it: $0 /path/to/bada9w"
info "payload: $SRC"

if ! command -v ruby >/dev/null 2>&1; then
  info "installing Ruby…"
  apt-get update -qq && apt-get install -y -qq ruby || die "could not install ruby"
fi

if [ -f "$SRC"/bada9w_*_all.deb ]; then
  info "installing the Bada 9W .deb…"
  apt-get install -y "$(ls "$SRC"/bada9w_*_all.deb | head -1)"
elif [ -f "$SRC/bada_ruby-src.tar.gz" ]; then
  info "installing the Bada 9W gem from source tarball…"
  install -d /usr/lib/bada9w
  tar -xzf "$SRC/bada_ruby-src.tar.gz" -C /usr/lib/bada9w
  cat > /usr/bin/bada9w-desktop <<'LAUNCH'
#!/bin/sh
exec ruby /usr/lib/bada9w/launch.rb "$@"
LAUNCH
  cat > /usr/bin/bada <<'CLI'
#!/bin/sh
exec ruby /usr/lib/bada9w/bin/bada "$@"
CLI
  chmod +x /usr/bin/bada9w-desktop /usr/bin/bada
else
  die "no bada9w .deb or bada_ruby-src.tar.gz found in $SRC"
fi

info "done. Launch the Bada 9W w9wm desktop with:   bada9w-desktop"
