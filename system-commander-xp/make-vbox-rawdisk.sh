#!/usr/bin/env bash
# =====================================================================
#  make-vbox-rawdisk.sh  —  実ディスクをライブで使う（VirtualBox raw）一式を生成
# ---------------------------------------------------------------------
#  VMware は起動中Windowsのシステムディスクを開けずクラッシュするが、
#  VirtualBox の raw ディスクは、同じ1台のシステムディスク上の
#  “特定パーティションだけ”を安全にゲストへ見せられる（Windows/ESPは自動保護）。
#  → 同じ Ubuntu を【実ディスクのまま・ライブ】でネイティブ＋VM両用できる。
#
#  このスクリプト（Ubuntu側）は実ディスクには触れず、Windowsで実行する
#  コマンド(.bat)と手順を生成します（公開するパーティション番号を自動検出）。
#
#  使い方:
#    sudo bash make-vbox-rawdisk.sh                       # root(+VMBOOT)を公開
#    sudo bash make-vbox-rawdisk.sh --part /dev/sda4 --part /dev/sda6 --phys 0
#  オプション:
#    --disk DEV   実ディスク（既定: / の親）   --part DEV  公開区画(複数可, 既定 root[+VMBOOT])
#    --phys N     Windowsの物理ディスク番号 \\.\PhysicalDriveN（既定 0, 要確認）
#    --out DIR    出力先（既定 ./sysco-out）   --name 名（既定 ubuntu-raw）
# =====================================================================
set -uo pipefail
DISK=""; PHYS=0; OUT=""; NAME="ubuntu-raw"; PARTS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --disk) DISK="${2:-}"; shift;; --part) PARTS+=("${2:-}"); shift;;
    --phys) PHYS="${2:-0}"; shift;; --out) OUT="${2:-}"; shift;; --name) NAME="${2:-}"; shift;;
    -h|--help) sed -n '2,27p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac; shift
done
C(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
die(){ printf '%s\n' "$(C '1;31' "中断: $*")" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -n "$OUT" ] || { [ -d "$HERE/sysco-out" ] && OUT="$HERE/sysco-out" || OUT="$HERE/sysco-out"; }; mkdir -p "$OUT"
partnum(){ cat "/sys/class/block/$(basename "$1")/partition" 2>/dev/null; }

# 公開区画の決定（既定: root + VMBOOT_*）
if [ "${#PARTS[@]}" -eq 0 ]; then
  PARTS+=("$(findmnt -no SOURCE /)")
  ID="$( . /etc/os-release 2>/dev/null; echo "${ID:-linux}" )"; ID="$(printf '%s' "$ID" | tr -cd 'a-zA-Z0-9_-')"
  VB="$(lsblk -rno NAME,PARTLABEL 2>/dev/null | awk -v l="VMBOOT_${ID:-linux}" '$2==l{print "/dev/"$1}' | head -n1)"
  [ -n "$VB" ] && PARTS+=("$VB")
fi
[ -n "$DISK" ] || { b="$(lsblk -no PKNAME "${PARTS[0]}" 2>/dev/null | head -n1)"; [ -n "$b" ] && DISK="/dev/$b"; }
[ -n "$DISK" ] || die "実ディスクを特定できません。--disk /dev/sda を指定。"

NUMS=()
for p in "${PARTS[@]}"; do n="$(partnum "$p")"; [ -n "$n" ] || die "区画番号が取れません: $p"; NUMS+=("$n"); done
CSV="$(IFS=,; echo "${NUMS[*]}")"
ROOT_UUID="$(blkid -o value -s UUID "$(findmnt -no SOURCE /)" 2>/dev/null || true)"

# ISO を用意（あれば）
if [ -x "$HERE/build-vmboot-iso.sh" ] && [ ! -f "$OUT/vmboot-helper.iso" ]; then
  bash "$HERE/build-vmboot-iso.sh" "$OUT/vmboot-helper.iso" >/dev/null 2>&1 || true
fi

# Windows 用 .bat を生成
BAT="$OUT/vbox-create-rawdisk.bat"
cat > "$BAT" <<BAT
@echo off
REM === VirtualBox raw ディスク作成（管理者コマンドプロンプトで実行）===
REM 公開パーティション番号: ${CSV}  / 物理ディスク: \\\\.\\PhysicalDrive${PHYS}
set VBOX="C:\\Program Files\\Oracle\\VirtualBox\\VBoxManage.exe"
if not exist "%USERPROFILE%\\VMs" mkdir "%USERPROFILE%\\VMs"
echo [1] 物理ディスク番号の確認（Ubuntuの入ったディスクの Number を見る）:
%VBOX% list hostdrives 2>nul || wmic diskdrive get Index,Model,Size
echo.
echo [2] raw vmdk を作成（Partitions=${CSV} だけ公開、他はVBoxが保護）:
%VBOX% createmedium disk --filename "%USERPROFILE%\\VMs\\${NAME}.vmdk" --format=VMDK --variant RawDisk --property RawDrive=\\\\.\\PhysicalDrive${PHYS} --property Partitions=${CSV}
echo.
echo 完了したら VirtualBox(管理者) で新規VM(Linux/Ubuntu 64bit, EFI有効) を作り、
echo  この "%USERPROFILE%\\VMs\\${NAME}.vmdk" を既存ディスクとして追加してください。
pause
BAT

printf '\n%s\n' "$(C '1;36' '==== VirtualBox 実ディスク(ライブ) 一式を生成 ====')"
echo "  実ディスク   : $DISK"
echo "  公開区画     : ${PARTS[*]}  → パーティション番号 ${CSV}"
echo "  物理(Windows): \\\\.\\PhysicalDrive${PHYS}（番号は[1]で要確認）"
echo "  root UUID    : ${ROOT_UUID:-?}"
echo "  生成          : $(C '1;32' "$BAT")"
[ -f "$OUT/vmboot-helper.iso" ] && echo "  ISO           : $OUT/vmboot-helper.iso"
cat <<NEXT

$(C '1;36' 'Windows 手順（実ディスク・ライブ）:')
  1) VirtualBox をインストール。コマンドプロンプトを【管理者】で開く。
  2) $BAT を実行（= VBoxManage で ${NAME}.vmdk を作成。Partitions=${CSV} だけ公開）。
     ※[1]で表示される Number が Ubuntu の入ったディスク=PhysicalDrive番号。0以外なら
       このスクリプトを  --phys 正しい番号  で作り直す。
  3) VirtualBox(管理者)→新規VM(Linux/Ubuntu 64bit)→ Settings:
       System→「Enable EFI」ON、Storage→ ${NAME}.vmdk を追加、
       （任意）光学ドライブに vmboot-helper.iso を追加。
  4) 起動 → ゲストで区画が見え、実ディスクの Ubuntu がライブ起動。
     ・EFIでブートローダーが見つからない時は ISO の GRUB メニュー「1」で起動。
  5) 初回起動後、/etc/fstab の /boot/efi と swap 行に nofail を追加（公開してない区画で止めない）:
       sudo sed -i 's#\(\s/boot/efi\s\+vfat\s\+[^ ]*\)#\1,nofail#' /etc/fstab   # 例

$(C '1;33' 'なぜVMwareでなくVirtualBoxか:') VMwareは起動中Windowsのシステムディスクを開けず
クラッシュします。VirtualBoxのrawは“選んだ区画だけ”にアクセスし、Windows/ESPを自動保護するため、
同じ1台ディスクのまま実ディスクをライブで使えます（唯一の安全なライブ実ディスク法）。
NEXT
