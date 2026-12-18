#!/usr/bin/env bash
# Build the Bada 9W Linux packages: a Debian .deb (depends on system Ruby) and
# a portable .tar.gz. Runs on an Ubuntu CI runner or locally.
#
#   packaging/linux/build-deb.sh [version]
#
# Outputs into   <repo>/bada_ruby/dist/ :
#   bada9w_<version>_all.deb
#   bada9w-<version>-linux.tar.gz
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"            # the bada_ruby gem root
COMMON="$ROOT/packaging/common"

VERSION="${1:-$(ruby -r "$ROOT/lib/bada/version" -e 'print Bada::VERSION' 2>/dev/null || echo 0.1.0)}"
DIST="$ROOT/dist"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

echo "==> Building Bada 9W $VERSION for Linux"
mkdir -p "$DIST"

# ---- shared payload (the app) ---------------------------------------------
payload() { # $1 = destination app dir
  local app="$1"
  mkdir -p "$app/lib" "$app/bin"
  cp -r "$ROOT/lib/." "$app/lib/"
  cp "$ROOT/bin/bada" "$app/bin/bada"
  cp "$COMMON/launch.rb" "$app/launch.rb"
  cp "$COMMON/README.txt" "$app/README.txt"
  chmod +x "$app/bin/bada" "$app/launch.rb"
}

# ---- .deb ------------------------------------------------------------------
PKG="$STAGE/deb"
APP="$PKG/usr/lib/bada9w"
mkdir -p "$PKG/DEBIAN" "$APP" "$PKG/usr/bin" \
         "$PKG/usr/share/applications" \
         "$PKG/usr/share/icons/hicolor/scalable/apps"
payload "$APP"

cp "$ROOT/packaging/linux/bada9w.desktop" "$PKG/usr/share/applications/bada9w.desktop"
cp "$COMMON/bada9w.svg" "$PKG/usr/share/icons/hicolor/scalable/apps/bada9w.svg"

# CLI wrapper
cat > "$PKG/usr/bin/bada" <<'SH'
#!/bin/sh
exec ruby /usr/lib/bada9w/bin/bada "$@"
SH
# Desktop launcher wrapper
cat > "$PKG/usr/bin/bada9w-desktop" <<'SH'
#!/bin/sh
exec ruby /usr/lib/bada9w/launch.rb "$@"
SH
chmod 0755 "$PKG/usr/bin/bada" "$PKG/usr/bin/bada9w-desktop"

INSTALLED_KB="$(du -ks "$PKG/usr" | cut -f1)"
cat > "$PKG/DEBIAN/control" <<CTRL
Package: bada9w
Version: $VERSION
Section: science
Priority: optional
Architecture: all
Depends: ruby (>= 1:3.0~) | ruby3.0 | ruby3.2 | ruby3.3
Installed-Size: $INSTALLED_KB
Maintainer: Masaaki Yamaguchi <noreply@users.noreply.github.com>
Homepage: https://masaaki-avnturle.github.io/Bada/
Description: Bada 9W quantum operating-system simulator
 A pure-Ruby simulator of a quantum operating system: a kernel with a quantum
 scheduler, an operable hardware control panel (including a statevector QPU),
 the Reviser live-revision and transpiler extension engine, and every Bada
 engine unified as OS processes. Opens a control-panel desktop in your browser,
 served locally by the bundled Bada::Web stack. Requires a system Ruby (>= 3.0).
CTRL

cat > "$PKG/DEBIAN/postinst" <<'SH'
#!/bin/sh
set -e
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database -q /usr/share/applications || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -q /usr/share/icons/hicolor || true
fi
exit 0
SH
chmod 0755 "$PKG/DEBIAN/postinst"

DEB="$DIST/bada9w_${VERSION}_all.deb"
dpkg-deb --root-owner-group --build "$PKG" "$DEB"
echo "==> built $DEB"

# ---- portable .tar.gz ------------------------------------------------------
TAR_ROOT="$STAGE/bada9w-$VERSION"
mkdir -p "$TAR_ROOT"
payload "$TAR_ROOT"
cp "$COMMON/bada9w.svg" "$TAR_ROOT/bada9w.svg"
cat > "$TAR_ROOT/run.sh" <<'SH'
#!/bin/sh
# Launch the Bada 9W control panel (needs a system Ruby >= 3.0).
exec ruby "$(cd "$(dirname "$0")" && pwd)/launch.rb" "$@"
SH
chmod +x "$TAR_ROOT/run.sh"
TGZ="$DIST/bada9w-${VERSION}-linux.tar.gz"
tar -C "$STAGE" -czf "$TGZ" "bada9w-$VERSION"
echo "==> built $TGZ"

echo "==> done:"
ls -la "$DIST"
