#!/bin/sh
# w9wm-session — Bada VM Pro OS "Asgard" の X セッション本体
# lightdm がこのスクリプトを (w9wm.desktop 経由で) 起動する。

# 日本語環境 + 入力メソッド (fcitx-mozc) を読み込む
export LANG=ja_JP.UTF-8
export LANGUAGE=ja_JP:ja
export LC_ALL=ja_JP.UTF-8
export GTK_IM_MODULE=fcitx
export QT_IM_MODULE=fcitx
export XMODIFIERS=@im=fcitx
[ -f "$HOME/.xprofile" ]   && . "$HOME/.xprofile"
[ -f "$HOME/.xsessionrc" ] && . "$HOME/.xsessionrc"
xsetroot -solid "#0b0e14" 2>/dev/null || true

# 日本語入力 fcitx (mozc) を起動 — .xprofile 未起動時の保険
if command -v fcitx-autostart >/dev/null 2>&1; then fcitx-autostart >/dev/null 2>&1 &
elif command -v fcitx >/dev/null 2>&1; then fcitx -d >/dev/null 2>&1 & fi

# 端末を1枚開いておく (mlterm 優先、無ければ xterm)。ここから各コマンドを実行。
HINT='echo; echo "=== Bada VM Pro OS \"Asgard\" ライブ環境 (日本語) ==="; \
echo "全 Bada アプリは Bifröst の「Asgard OS」画面から開けます"; \
echo "実ディスクへインストール (Calamares/日本語): install-badaos"; \
echo "パーティションマネージャ (GParted):          badaos-partition"; \
echo "かんたんインストール (ウィザード):           install-badaos-simple"; \
echo "Ubuntu アプリを簡単導入 (GUI):               badaos-apps"; \
echo "エディタ:                                    vim / gvim / emacs / neovim"; \
echo "日本語入力の設定 (fcitx):                    fcitx-configtool"; \
echo "Bada GUI GPT (Bifröst) を開く:               bada-launcher bada_gui_gpt"; \
echo "Bada VM Pro を開く:                          bada-launcher bada_vm_pro"; \
echo "Ubuntu アプリ導入例:                         sudo apt update && sudo apt install <pkg>"; \
echo "日本語入力の ON/OFF: Ctrl+Space"; echo; exec bash'
if command -v mlterm >/dev/null 2>&1; then
  (mlterm -g 104x30+20+20 -T "Bada VM Pro OS — mlterm" -e sh -c "$HINT" &) 2>/dev/null || true
else
  (xterm -fa "Noto Sans Mono CJK JP" -fs 12 -geometry 104x30+20+20 \
     -T "Bada VM Pro OS — terminal" -e sh -c "$HINT" &) 2>/dev/null || true
fi

# Yggdrasil ブリッジ (127.0.0.1 のみ / トークン必須) を起動し、Bada GUI GPT "Bifröst" を
# 自動起動する。Bifröst から Ubuntu アプリの一覧・起動、FileMaker のファイル受け渡しができる。
if command -v python3 >/dev/null 2>&1 && [ -x /usr/local/bin/bifrost-bridge ]; then
  /usr/local/bin/bifrost-bridge >/dev/null 2>&1 &
  i=0
  while [ ! -s "${XDG_CACHE_HOME:-$HOME/.cache}/bifrost/token" ] && [ "$i" -lt 20 ]; do sleep 0.2; i=$((i+1)); done
fi
/usr/local/bin/bada-launcher bada_gui_gpt &

# w9wm を最後に exec する (これが終了するとセッション終了)
exec w9wm
