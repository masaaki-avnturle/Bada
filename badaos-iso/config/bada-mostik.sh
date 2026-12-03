#!/bin/sh
# bada-mostik — 端末版 Bada 橋 (BadaMostik)。mlterm / bash からそのまま使う。
#   bada-mostik            対話
#   bada-mostik FILE.bada  プログラムを実行
#   bada-mostik --demo     見本を実行
CLI=/opt/bada/bada_hashi/cli/bada-mostik.js
for N in node nodejs; do
  if command -v "$N" >/dev/null 2>&1; then exec "$N" "$CLI" "$@"; fi
done
echo "bada-mostik: node がありません。  sudo apt install nodejs  で入ります。" >&2
exit 127
