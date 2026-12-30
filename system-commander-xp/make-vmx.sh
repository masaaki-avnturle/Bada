#!/usr/bin/env bash
# =====================================================================
#  make-vmx.sh  —  実ハードディスク用の VMware 定義ファイル(.vmx) を作る
# ---------------------------------------------------------------------
#  vmware-rawmap.sh で作った raw .vmdk（ubuntu-boot.vmdk / ubuntu-root.vmdk）と
#  起動ヘルパーISO を参照する .vmx を生成します。GUIでVMを手作りせず、
#  この .vmx を VMware で開くだけ（UEFI・SecureBootオフ・CD優先 設定済み）。
#
#  ★ 実ディスクを使うVMは VMware を【管理者として実行】で開くこと。
#  ★ .vmx / .vmdk / .iso は Windows 上の同じフォルダに置くこと（相対参照）。
#
#  使い方:
#    sudo bash make-vmx.sh                      # ./sysco-out を自動検出して .vmx 生成
#    bash make-vmx.sh --out /path/to/out --name "Ubuntu-RealDisk"
#  オプション:
#    --out DIR     .vmdk/.iso がある出力先（既定: ./sysco-out、無ければ ./）
#    --name NAME   VM名/ファイル名（既定: Ubuntu-RealDisk）
#    --mem MB      メモリMB（既定 4096）    --cpus N   vCPU数（既定 2）
#    --guest ID    guestOS（既定 ubuntu-64）  --hw N    virtualHW.version（既定 20=WS17）
#    --disk FILE   使う .vmdk を明示（順に複数可）。未指定なら out内を自動検出
#    --iso FILE    使う .iso を明示。未指定なら out内の vmboot-helper.iso
# =====================================================================
set -euo pipefail
OUTDIR=""; NAME="Ubuntu-RealDisk"; MEM=4096; CPUS=2; GUEST="ubuntu-64"; HWV=20; ISO=""
DISKS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --out) OUTDIR="${2:-}"; shift;; --name) NAME="${2:-}"; shift;;
    --mem) MEM="${2:-}"; shift;; --cpus) CPUS="${2:-}"; shift;;
    --guest) GUEST="${2:-}"; shift;; --hw) HWV="${2:-}"; shift;;
    --disk) DISKS+=("${2:-}"); shift;; --iso) ISO="${2:-}"; shift;;
    -h|--help) sed -n '2,30p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac; shift
done
die(){ printf '\033[1;31m中断: %s\033[0m\n' "$*" >&2; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -n "$OUTDIR" ] || { [ -d "$HERE/sysco-out" ] && OUTDIR="$HERE/sysco-out" || OUTDIR="."; }
[ -d "$OUTDIR" ] || die "出力先がありません: $OUTDIR"
NAME="$(printf '%s' "$NAME" | tr -cd 'A-Za-z0-9 ._-')"; [ -n "$NAME" ] || NAME="Ubuntu-RealDisk"

# ---- ディスク自動検出（boot→root の順を優先） ----
if [ "${#DISKS[@]}" -eq 0 ]; then
  # フルディスク版（パーティションテーブルごと登録）を最優先＝1台で全区画が見える
  if [ -f "$OUTDIR/ubuntu-fulldisk.vmdk" ]; then
    DISKS+=("ubuntu-fulldisk.vmdk")
  else
    for pref in ubuntu-boot.vmdk ubuntu-root.vmdk; do
      [ -f "$OUTDIR/$pref" ] && DISKS+=("$pref")
    done
  fi
  if [ "${#DISKS[@]}" -eq 0 ]; then
    while IFS= read -r f; do DISKS+=("$(basename "$f")"); done < <(ls -1 "$OUTDIR"/*.vmdk 2>/dev/null)
  fi
fi
[ "${#DISKS[@]}" -gt 0 ] || die "参照する .vmdk が見つかりません（--disk で指定、または vmware-rawmap.sh で先に生成）。"
# basename に揃える（.vmx と同フォルダ相対参照）
NDISKS=(); for d in "${DISKS[@]}"; do NDISKS+=("$(basename "$d")"); done

# ---- ISO 自動検出 ----
if [ -z "$ISO" ] && [ -f "$OUTDIR/vmboot-helper.iso" ]; then ISO="vmboot-helper.iso"; fi
[ -n "$ISO" ] && ISO="$(basename "$ISO")"

VMX="$OUTDIR/${NAME}.vmx"
{
echo '.encoding = "UTF-8"'
echo 'config.version = "8"'
echo "virtualHW.version = \"$HWV\""
echo "displayName = \"$NAME\""
echo "guestOS = \"$GUEST\""
echo 'firmware = "efi"'
echo 'uefi.secureBoot.enabled = "FALSE"'
echo "memsize = \"$MEM\""
echo "numvcpus = \"$CPUS\""
echo 'cpuid.coresPerSocket = "1"'
echo ''
echo '# --- SATA に raw ディスクを接続（VMware公式: SCSIでの物理起動は非対応のためSATA）---'
echo 'sata0.present = "TRUE"'
i=0
for d in "${NDISKS[@]}"; do
  echo "sata0:${i}.present = \"TRUE\""
  # raw(.vmdkがPhysicalDriveを参照)なら rawDisk、コピー(ファイル実体)なら通常ディスク
  if grep -q 'PhysicalDrive' "$OUTDIR/$d" 2>/dev/null; then
    echo "sata0:${i}.deviceType = \"rawDisk\""
  fi
  echo "sata0:${i}.fileName = \"$d\""
  i=$((i+1))
done
echo ''
echo '# --- 起動ヘルパーISO（SATA CD, ディスクの後ろに接続）---'
CDIDX=$i
if [ -n "$ISO" ]; then
  echo "sata0:${CDIDX}.present = \"TRUE\""
  echo "sata0:${CDIDX}.deviceType = \"cdrom-image\""
  echo "sata0:${CDIDX}.fileName = \"$ISO\""
  echo "sata0:${CDIDX}.startConnected = \"TRUE\""
else
  echo "sata0:${CDIDX}.present = \"TRUE\""
  echo "sata0:${CDIDX}.deviceType = \"cdrom-raw\""
  echo "sata0:${CDIDX}.fileName = \"auto detect\""
  echo "sata0:${CDIDX}.startConnected = \"FALSE\""
fi
echo ''
echo '# --- 起動順: まず CD(ISOのGRUB) → ディスク。EFIメニューは起動時 ESC ---'
echo 'bios.bootOrder = "cdrom,hdd"'
echo 'bios.hddOrder = "sata0:0"'
echo 'bios.bootDelay = "3000"'
echo ''
echo '# --- ネットワーク/その他 ---'
echo 'ethernet0.present = "TRUE"'
echo 'ethernet0.connectionType = "nat"'
echo 'ethernet0.virtualDev = "e1000e"'
echo 'ethernet0.addressType = "generated"'
echo 'usb.present = "TRUE"'
echo 'ehci.present = "TRUE"'
echo 'usb_xhci.present = "TRUE"'
echo 'sound.present = "FALSE"'
echo 'tools.syncTime = "FALSE"'
echo 'mks.enable3d = "FALSE"'
echo 'pciBridge0.present = "TRUE"'
echo 'pciBridge4.present = "TRUE"'
echo 'pciBridge4.virtualDev = "pcieRootPort"'
echo 'pciBridge4.functions = "8"'
echo 'vmci0.present = "TRUE"'
} > "$VMX"

printf '\033[1;32m生成: %s\033[0m\n' "$VMX"
echo "  参照ディスク : ${NDISKS[*]}"
echo "  CD(ISO)      : ${ISO:-（なし）}"
echo "  firmware=efi / SecureBoot=OFF / mem=${MEM}MB / vcpu=${CPUS} / HW=${HWV}"
echo
echo "  --- $(basename "$VMX") の中身 ---"
sed 's/^/    /' "$VMX"
cat <<NEXT

次の操作（Windows）:
  1) $OUTDIR 内の  ${NAME}.vmx / *.vmdk / ${ISO:-vmboot-helper.iso}  を同じフォルダにまとめて置く。
  2) VMware Workstation を【管理者として実行】。
  3) File → Open… で  ${NAME}.vmx  を開く → そのまま ▶ 起動。
  4) CDのGRUBメニュー「1) 自動検出して起動」で、実ディスクの Ubuntu が起動。
     （起動デバイスを選ぶ場合は電源投入直後に ESC でEFIブートメニュー）
  ※ raw .vmdk は \\.\PhysicalDriveN を参照します。VMware は必ず管理者で。
  ※ まず vmware-rawmap.sh を --access RDONLY で作った .vmdk で起動確認し、OKなら RW で作り直すと安全。
NEXT
