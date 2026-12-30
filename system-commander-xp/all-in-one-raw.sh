#!/usr/bin/env bash
# =====================================================================
#  all-in-one-raw.sh  —  一発: Windows10方式(非ESP FAT32) ＋ VMware raw まで
# ---------------------------------------------------------------------
#  これ1コマンドで順に実行します（同じフォルダの各スクリプトを呼び出し）:
#    1) 診断                     diagnose.sh（読み取り）
#    2) 非ESPのFAT32ブート区画作成 make-vmboot-fat.sh（Win10方式／Windowsがロックしない）
#    3) VMware用 raw .vmdk 生成    vmware-rawmap.sh（FAT32ブート と ext4 root、各区画範囲だけ）
#    4) 起動ヘルパーISO ビルド      build-vmboot-iso.sh
#    5) fstab の efi/swap に nofail（ESP無しVMで起動を止めない）
#    → 最後に VMware 側の手順を表示。
#
#  安全:
#    - 既定は【ドライラン】（無変更。計画と生成物だけ表示）。実際に変更するには --apply。
#    - .vmdk 生成/ISO は非破壊。区画作成/fstab変更は --apply 時のみ・自動バックアップ。
#    - raw は既定 RDONLY（読取専用）で生成 → 起動確認できたら --rw で作り直すと安全。
#
#  使い方:
#    sudo bash all-in-one-raw.sh                 # ドライラン（まず中身確認）
#    sudo bash all-in-one-raw.sh --apply         # 実行（RDONLYでraw生成）
#    sudo bash all-in-one-raw.sh --apply --rw    # 実行（書込可=ライブでraw生成）
#  オプション: --phys N(物理ディスク番号, 既定0)  --out DIR(.vmdk/ISO出力, 既定 ./sysco-out)  --yes
# =====================================================================
set -uo pipefail
APPLY=0; RW=0; PHYS=0; OUT=""; YES=0
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;; --rw) RW=1;; --yes|-y) YES=1;;
    --phys) PHYS="${2:-0}"; shift;; --out) OUT="${2:-}"; shift;;
    -h|--help) sed -n '2,30p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac; shift
done
C(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
STEP(){ printf '\n%s\n' "$(C '1;35' "############ $* ############")"; }
die(){ printf '%s\n' "$(C '1;31' "中断: $*")" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"

HERE="$(cd "$(dirname "$0")" && pwd)"
for s in diagnose.sh make-vmboot-fat.sh make-raw-fulldisk.sh build-vmboot-iso.sh make-vmx.sh; do
  [ -f "$HERE/$s" ] || die "同じフォルダに $s がありません。配布zipを丸ごと展開してから実行してください。"
done
OUT="${OUT:-$HERE/sysco-out}"; mkdir -p "$OUT"
ACC="RDONLY"; [ "$RW" -eq 1 ] && ACC="RW"
ROOT_DEV="$(findmnt -no SOURCE / 2>/dev/null || true)"
ID="$( . /etc/os-release 2>/dev/null; echo "${ID:-linux}" )"; ID="$(printf '%s' "$ID" | tr -cd 'a-zA-Z0-9_-')"; [ -n "$ID" ] || ID=linux
PLABEL="VMBOOT_${ID}"
find_boot(){ lsblk -rno NAME,PARTLABEL 2>/dev/null | awk -v l="$PLABEL" '$2==l{print "/dev/"$1}' | head -n1; }

printf '%s\n' "$(C '1;36' '=== all-in-one-raw: 設定 ===')"
MODE=ドライラン; [ "$APPLY" -eq 1 ] && MODE='実行(--apply)'
echo "  モード   : ${MODE}   raw: $ACC   物理: \\\\.\\PhysicalDrive${PHYS}"
echo "  root     : ${ROOT_DEV:-?}   distro: $ID   出力: $OUT"
if [ "$APPLY" -eq 1 ] && [ "$YES" -ne 1 ]; then
  read -r -p "$(C '1;33' '実機を変更します（区画追加・fstab）。続行するには YES: ')" a; [ "$a" = YES ] || die "キャンセル"
fi

# 1) 診断
STEP "1) 診断"
bash "$HERE/diagnose.sh" || echo "（診断はスキップ/情報のみ）"

# 2) 非ESPのFAT32ブート区画
STEP "2) 非ESPのFAT32ブート区画を作成（Win10方式）"
if [ "$APPLY" -eq 1 ]; then
  bash "$HERE/make-vmboot-fat.sh" --apply --yes || die "FAT32ブート区画の作成に失敗。上の出力を確認してください。"
else
  bash "$HERE/make-vmboot-fat.sh" || true
fi
BOOT_DEV="$(find_boot)"
echo "  → ブート区画: ${BOOT_DEV:-（--apply時に作成されます）}"

# 3) VMware raw .vmdk 生成（パーティションテーブルごと登録＝ゲストで区画一覧が見える）
STEP "3) VMware用 raw .vmdk を生成（実ディスクのGPTごと登録・Ubuntu区画のみ公開）"
if [ "$APPLY" -eq 1 ] && [ -n "$ROOT_DEV" ]; then
  PARTARGS=(--part "$ROOT_DEV")
  [ -n "$BOOT_DEV" ] && PARTARGS+=(--part "$BOOT_DEV")
  bash "$HERE/make-raw-fulldisk.sh" "${PARTARGS[@]}" --phys "$PHYS" --access "$ACC" --out "$OUT" --name ubuntu-fulldisk \
    || echo "  フルディスク .vmdk 生成で警告"
  # fstabの efi/swap に nofail（ESP無しVMで起動を止めない）
  bash "$HERE/vmware-rawmap.sh" --part "$ROOT_DEV" --name _tmp_root --access "$ACC" --out "$OUT" --nofail --apply >/dev/null 2>&1 || true
  rm -f "$OUT/_tmp_root.vmdk"
else
  echo "  $(C '1;33' 'ドライランのため未生成。--apply で make-raw-fulldisk.sh が実ディスクのGPTごと登録します。')"
fi

# 4) 起動ヘルパーISO
STEP "4) 起動ヘルパーISO をビルド"
bash "$HERE/build-vmboot-iso.sh" "$OUT/vmboot-helper.iso" || echo "  ISOビルドで警告（build-vmboot-iso.sh を確認）"

# 4.5) VMware 定義ファイル(.vmx) を生成
STEP "5) VMware 定義ファイル(.vmx) を生成"
bash "$HERE/make-vmx.sh" --out "$OUT" --name "Ubuntu-RealDisk" 2>&1 | sed -n '1,6p' \
  || echo "  .vmx 生成は .vmdk 作成後（--apply）に実行されます"

# 6) まとめ
STEP "完了まとめ"
echo "  出力フォルダ: $(C '1;32' "$OUT")"
ls -1 "$OUT" 2>/dev/null | sed 's/^/    /'
cat <<NEXT

$(C '1;36' 'VMware 側（管理者として実行）:')
  ★最短: $OUT の Ubuntu-RealDisk.vmx / ubuntu-fulldisk.vmdk / ubuntu-fulldisk-pt.vmdk /
         vmboot-helper.iso を Windows の同じフォルダに置き（-pt.vmdk も必須）、
         VMware(管理者)で Ubuntu-RealDisk.vmx を開く → 起動。
  （手作りする場合）
  A) 新規VM(Linux/Ubuntu 64bit) → Firmware=UEFI, Secure Boot オフ。
  B) Add Hard Disk → Use an existing virtual disk → $OUT/ubuntu-fulldisk.vmdk を1台追加。
     （これは実ディスクのGPTごと登録＝ゲストで (hd0,gpt1..) が一覧表示される）
  C) CD/DVD に $OUT/vmboot-helper.iso を接続（起動順CD優先）。
  D) 起動 → GRUBで ls すると区画が見える → 「1) 自動検出」で Ubuntu が起動。

$(C '1;33' 'ヒント:') まず既定の RDONLY で起動確認 → OKなら  --apply --rw  で作り直してライブ運用。
もし VMware がディスク自体を開けない（Windowsのロック）場合は、export-ubuntu-vmdk.sh（コピー）か
VirtualBox（VIRTUALBOX-SAME-DISK.md）に切り替えるのが確実です。
NEXT
