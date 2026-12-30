#!/usr/bin/env bash
# =====================================================================
#  System Commander XP  —  現状診断スクリプト（読み取り専用）
# ---------------------------------------------------------------------
#  このスクリプトは *何も変更しません*。ディスク・パーティション・
#  ブートローダーの現状を表示するだけです。Ubuntu のターミナルで:
#       bash diagnose.sh
#  と実行してください。一部の項目で sudo パスワードを聞かれます。
# =====================================================================
set -u

bar(){ printf '\n\033[1;36m==== %s ====\033[0m\n' "$1"; }
has(){ command -v "$1" >/dev/null 2>&1; }

echo "System Commander XP / 現状診断  ($(date '+%Y-%m-%d %H:%M'))"
echo "※ 読み取り専用。ディスクには一切書き込みません。"

# --- 1. 起動方式 (UEFI か BIOS/MBR か) --------------------------------
bar "1. 起動方式（UEFI か レガシーBIOS か）"
if [ -d /sys/firmware/efi ]; then
  echo "判定: ★ UEFI で起動しています（＝ディスクは通常 GPT）。"
  echo "      → Windows 11 はこの形が必須。分離は『UEFI分離（別ESP / rEFInd）』で行います。"
else
  echo "判定: ★ レガシー BIOS（MBR）で起動しています。"
  echo "      → 昔の System Commander 式。基本パーティションは最大4個の制約あり。"
fi

# --- 2. ディスクとパーティション一覧 ----------------------------------
bar "2. ディスク / パーティション一覧 (lsblk)"
if has lsblk; then
  lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT,LABEL 2>/dev/null || lsblk -f
else
  echo "lsblk が見つかりません。"
fi

# --- 3. パーティションテーブル形式 (GPT / MBR) ------------------------
bar "3. パーティションテーブル形式（GPT / msdos=MBR）"
for d in /dev/sd? /dev/nvme?n? /dev/vd? ; do
  [ -b "$d" ] || continue
  if has lsblk; then
    pt=$(sudo blkid -o value -s PTTYPE "$d" 2>/dev/null)
    printf '  %-14s : %s\n' "$d" "${pt:-不明}"
  fi
done
echo "  （gpt = GPT / dos または msdos = MBR）"

# --- 4. EFI システムパーティション (ESP) -----------------------------
bar "4. EFI システムパーティション（ESP）"
if [ -d /sys/firmware/efi ]; then
  esps=$(lsblk -o NAME,PARTTYPENAME,SIZE,MOUNTPOINT -rn 2>/dev/null | grep -i "EFI System" || true)
  if [ -n "$esps" ]; then
    echo "$esps" | awk '{printf "  /dev/%-10s  %s\n",$1,$0}'
    echo "  → ESP が複数あれば Windows と Ubuntu を『分離』しやすい状態です。"
  else
    echo "  ESP を自動検出できませんでした（下の efibootmgr を確認）。"
  fi
else
  echo "  レガシー BIOS のため ESP はありません（MBR のブートコードを使用）。"
fi

# --- 5. UEFI ブートエントリ (誰が起動を握っているか) -------------------
bar "5. UEFI ブートエントリ（efibootmgr）"
if has efibootmgr && [ -d /sys/firmware/efi ]; then
  sudo efibootmgr -v 2>/dev/null || echo "  efibootmgr の実行に失敗（sudo 権限 / Secure Boot を確認）。"
  echo
  echo "  読み方: BootOrder の先頭が『最初に起動するローダー』。"
  echo "          Windows Boot Manager と ubuntu が別エントリで並んでいれば"
  echo "          UEFI メニュー(F12等)だけで切替でき、GRUB非依存にできます。"
else
  echo "  efibootmgr が無い、または UEFI ではありません。"
  echo "  インストール: sudo apt install efibootmgr"
fi

# --- 6. GRUB / ブートローダーの所在 -----------------------------------
bar "6. いま使われているブートローダー"
if has bootctl; then sudo bootctl status 2>/dev/null | sed -n '1,20p'; fi
if [ -d /boot/efi/EFI ]; then
  echo "  /boot/efi/EFI の中身（ESP内の各OSのローダー）:"
  ls -1 /boot/efi/EFI 2>/dev/null | sed 's/^/    /'
  echo "  → Microsoft と ubuntu が同じ一覧にあれば『共有ESP』です。"
fi

# --- 7. まとめ --------------------------------------------------------
bar "まとめ / 次の一手"
if [ -d /sys/firmware/efi ]; then
  cat <<'TXT'
  あなたは UEFI + GPT 環境です。「上限の書き換え」は不要（GPTは128区画OK）。
  目的（Windows先頭・Ubuntu後方・分離ローダー）の実現方法は主に2つ:
    (A) いちばん安全・可逆:  rEFInd を入れて独立した起動メニューにする
    (B) より本格的:          Ubuntu 用の ESP を別パーティションに作って分離
  → README.md の「UEFI の場合」を参照してください。
TXT
else
  cat <<'TXT'
  あなたは レガシー BIOS + MBR 環境です。基本パーティションは最大4個。
  System Commander 式の MBR ブートマネージャ（rEFInd/GRUB 等）で分離できます。
  → README.md の「MBR の場合」を参照してください。
TXT
fi
echo
echo "この出力を全部コピーして貼っていただければ、あなた専用の手順に落とし込みます。"
