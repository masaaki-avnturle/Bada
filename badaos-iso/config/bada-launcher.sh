#!/bin/sh
# bada-launcher <app>  — Bada アプリを起動する
#   まず同名の電子アプリ(.deb でインストール済み)を探し、
#   無ければ Chromium で /opt/bada/<app>/index.html を --app 表示する。
#   bada_gui_gpt (Bifröst) は Yggdrasil ブリッジのトークンを渡すため常に Chromium で開く。
#   第 2 引数に zone:// の URL を渡すと、その URL をアプリに届ける (スキームハンドラ用)。
APP="${1:-bada_gui_gpt}"

# bada-launcher --html <リポジトリ相対パス> : /opt/bada 以下の任意の Bada アプリ (HTML) を開く
if [ "$APP" = "--html" ]; then
  case "$2" in ""|/*|*..*) echo "bada-launcher: bad path" >&2; exit 2 ;; esac
  HTML="/opt/bada/$2"
  [ -f "$HTML" ] || { echo "bada-launcher: not found: $HTML" >&2; exit 1; }
  for C in chromium-browser chromium google-chrome; do
    command -v "$C" >/dev/null 2>&1 && exec "$C" --no-sandbox --app="file://$HTML"
  done
  command -v falkon >/dev/null 2>&1 && exec falkon "file://$HTML"
  exec xdg-open "file://$HTML"
fi

if [ "$APP" = "bada_gui_gpt" ]; then
  HTML="/opt/bada/bada_gui_gpt/index.html"
  TOKEN="$(cat "${XDG_CACHE_HOME:-$HOME/.cache}/bifrost/token" 2>/dev/null)"
  HASH="#bridge=$TOKEN"
  if [ -n "$2" ]; then
    ZONE="$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$2" 2>/dev/null)"
    HASH="$HASH&zone=$ZONE"
  fi
  for C in chromium-browser chromium google-chrome; do
    if command -v "$C" >/dev/null 2>&1 && [ -f "$HTML" ]; then
      exec "$C" --no-sandbox --app="file://$HTML$HASH"
    fi
  done
  # Electron 版 (.deb) は自分でトークンを読み、引数の zone:// URL も受け取る
  if command -v badaguigpt >/dev/null 2>&1; then
    if [ -n "$2" ]; then exec badaguigpt "$2"; else exec badaguigpt; fi
  fi
  # 同梱の軽量ブラウザ (Falkon) で単一 HTML を開く
  if command -v falkon >/dev/null 2>&1 && [ -f "$HTML" ]; then
    exec falkon "file://$HTML$HASH"
  fi
fi

# 電子アプリのコマンド候補
case "$APP" in
  bada_vm_pro) BIN="badavmpro" ;;
  laevateinn)  BIN="laevateinn" ;;
  *)           BIN="$APP" ;;
esac

if command -v "$BIN" >/dev/null 2>&1; then
  exec "$BIN"
fi

# フォールバック: 単一 HTML を Chromium の app モードで
HTML="/opt/bada/$APP/index.html"
[ -f "$HTML" ] || HTML="/opt/bada/zone-browser.html"
for C in chromium-browser chromium google-chrome; do
  if command -v "$C" >/dev/null 2>&1; then
    exec "$C" --no-sandbox --app="file://$HTML"
  fi
done

# 最後の手段: xdg-open / xterm 通知
xdg-open "file://$HTML" 2>/dev/null || xterm -e "echo 'Bada app not found: $APP'; sleep 5"
