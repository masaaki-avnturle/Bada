#!/bin/sh
# w9wm-session — Bada VM Pro OS の X セッション本体
# lightdm がこのスクリプトを (w9wm.desktop 経由で) 起動する。
#
#   ウィンドウマネージャ : w9wm (メニューの New は mlterm を開く)
#   端末               : mlterm、中のシェルは bash
#   起動時に開くもの     : BadaMostik (mlterm)、vim (mlterm)、案内つきの bash (mlterm)

# 日本語環境 + 入力メソッド (fcitx-mozc) を読み込む
export LANG=ja_JP.UTF-8
export LANGUAGE=ja_JP:ja
export LC_ALL=ja_JP.UTF-8
export GTK_IM_MODULE=fcitx
export QT_IM_MODULE=fcitx
export XMODIFIERS=@im=fcitx
# mlterm は $SHELL を起動する。bash を既定にする。
export SHELL=/bin/bash
export EDITOR=vim
export VISUAL=vim
[ -f "$HOME/.xprofile" ]   && . "$HOME/.xprofile"
[ -f "$HOME/.xsessionrc" ] && . "$HOME/.xsessionrc"
xsetroot -solid "#0b0e14" 2>/dev/null || true
cd "$HOME" 2>/dev/null || true

# 日本語入力 fcitx (mozc) を起動 — .xprofile 未起動時の保険
if command -v fcitx-autostart >/dev/null 2>&1; then fcitx-autostart >/dev/null 2>&1 &
elif command -v fcitx >/dev/null 2>&1; then fcitx -d >/dev/null 2>&1 & fi

# 端末を開く関数: term <位置> <題名> <中で動かすコマンド>
#   コマンドが終わっても窓は閉じず、bash に戻る。mlterm が無ければ xterm。
if command -v mlterm >/dev/null 2>&1; then TERM_PROG=mlterm; else TERM_PROG=xterm; fi
term(){
  if [ "$TERM_PROG" = mlterm ]; then
    (mlterm -g "$1" -T "$2" -e /bin/sh -c "$3; exec /bin/bash" &) 2>/dev/null || true
  else
    (xterm -fa "Noto Sans Mono CJK JP" -fs 12 -geometry "$1" -T "$2" \
       -e /bin/sh -c "$3; exec /bin/bash" &) 2>/dev/null || true
  fi
}

# 1) 案内つきの bash
HINT='echo; echo "=== Bada VM Pro OS ライブ環境 (w9wm + mlterm + bash) ==="; \
echo "BadaMostik (文字を介さない交信):   bada-mostik        見本: bada-mostik --demo"; \
echo "橋のプログラムを書く:              vim ~/bada/mostik.bada  →  bada-mostik ~/bada/mostik.bada"; \
echo "橋工房 (アプリを作るアプリ):       bada-launcher bada_zone_studio"; \
echo "エディタ:                          vim / gvim / emacs / nvim"; \
echo "アプリを足す:                      synaptic / badaos-apps / sudo apt install <pkg>"; \
echo "実ディスクへインストール:          install-badaos   (代替: install-badaos-simple)"; \
echo "パーティション (GParted):          badaos-partition"; \
echo "日本語入力の設定 (fcitx):          fcitx-configtool   ON/OFF: Ctrl+Space"; \
echo "w9wm: 右ボタンでメニュー (New = mlterm)。中ボタンで仮想画面。"; echo'
term 96x15+20+470 "bash — mlterm" "$HINT"

# 2) vim (mlterm の中)。見本の橋プログラムを開いておく。
VIMFILE="$HOME/bada/mostik.bada"
[ -f "$VIMFILE" ] || VIMFILE=""
term 80x24+700+20 "vim — mlterm" "vim $VIMFILE"

# 3) BadaMostik (mlterm の中)
term 80x24+20+20 "BadaMostik — mlterm" "bada-mostik"

# Bada VM Pro は、電子アプリ (.deb) が入っているときだけ自動で開く。
# (無いときは端末を覆わない。開きたいときは  bada-launcher bada_vm_pro)
if command -v badavmpro >/dev/null 2>&1; then /usr/local/bin/bada-launcher bada_vm_pro & fi

# w9wm を最後に exec する (これが終了するとセッション終了)。
# -term mlterm: メニューの New で mlterm (bash) が開く。
exec w9wm -term "$TERM_PROG"
