#!/usr/bin/env bash
# Smoke-test the Bada 9W .deb on a CI runner: install it (pulling the system
# Ruby dependency), boot the control panel, and confirm it serves. Takes the
# path to the .deb as the first argument.
set -euo pipefail
DEB="${1:?usage: smoke-test.sh <path-to.deb>}"
# apt-get only treats an argument as a local file when it is an absolute path
# (or starts with ./); a bare relative path is read as a package name.
DEB="$(readlink -f "$DEB")"

echo "==> installing $DEB"
sudo apt-get update -qq
sudo apt-get install -y "$DEB"

test -x /usr/bin/bada9w-desktop
test -x /usr/bin/bada
test -f /usr/lib/bada9w/launch.rb

echo "==> booting the control panel on port 9000"
BADA_PORT=9000 bada9w-desktop > /tmp/bada9w.log 2>&1 &
PID=$!

ok=0
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:9000/ | grep -q "Bada 9W"; then ok=1; break; fi
  sleep 1
done
kill "$PID" 2>/dev/null || true

echo "---- launcher log ----"; cat /tmp/bada9w.log || true
if [ "$ok" = 1 ]; then
  echo "==> deb smoke test OK (control panel served)"
else
  echo "!! control panel did not serve"; exit 1
fi

echo "==> CLI check:"; bada os bell
