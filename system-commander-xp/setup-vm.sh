#!/usr/bin/env bash
# =====================================================================
#  setup-vm.sh  —  総合「一発」ランチャー（Win10方式の再現）
# ---------------------------------------------------------------------
#  目的: Ubuntu側のbash 1コマンドで、
#    ① GRUB の一覧（ls）に Ubuntu 区画が出る
#    ② Windows11 の VMware Pro 17 の設定メニュー（individual partitions）の
#       ハードディスク/パーティション一覧に Ubuntu 区画が出て選べる
#    ように準備し、VM 一式（.vmdk/.iso/.vmx）を生成します。
#
#  2つの“見える条件”:
#    ② VMwareの設定メニューに出る＝その区画が【ESPでない】こと。
#       ・ESP(ef00)は Windows がロック→一覧に出ない/選ぶとクラッシュ。
#       ・Win10方式の【非ESP FAT32(0700)】と【ext4】は出て選べる。
#    ① GRUBの一覧に出る＝パーティションテーブルごと登録すること。
#
#  生きた1台ディスクの raw は Windows と競合してクラッシュしやすいので、
#  既定は RDONLY（クラッシュ回避）。ダメなら --mode copy（実ディスク非接触）へ。
#
#  使い方:
#    sudo bash setup-vm.sh                       # 既定=vmware（純正 individual partitions, クラッシュ回避）
#    sudo bash setup-vm.sh --mode vmware --apply # VMware実ディスク準備（ISO＋fstab nofail＋手順）
#    sudo bash setup-vm.sh --mode vbox           # 実ディスク・ライブ（VirtualBox）
#    sudo bash setup-vm.sh --mode copy --apply --force   # コピー方式（VMware, 非ライブ）
#    sudo bash setup-vm.sh --mode raw            # ※非推奨: fulldisk raw はクラッシュします
#  オプション: --mode vmware|vbox|copy|raw(既定 vmware)  --out DIR  --phys N  --part DEV  --mem MB --cpus N --yes --force
# =====================================================================
set -uo pipefail
MODE="vmware"; PASS=()   # 既定: VMware純正 individual partitions（fulldiskは使わない＝クラッシュ回避）
# 先に --mode を抜き取り、残りは下位スクリプトへ素通し
ARGS=("$@")
i=0; while [ $i -lt ${#ARGS[@]} ]; do
  a="${ARGS[$i]}"
  if [ "$a" = "--mode" ]; then i=$((i+1)); MODE="${ARGS[$i]:-raw}";
  elif [ "$a" = "-h" ] || [ "$a" = "--help" ]; then sed -n '2,33p' "$0"; exit 0;
  else PASS+=("$a"); fi
  i=$((i+1))
done
C(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
die(){ printf '%s\n' "$(C '1;31' "中断: $*")" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"
HERE="$(cd "$(dirname "$0")" && pwd)"

printf '%s\n' "$(C '1;36' '=== setup-vm: Win10方式の再現（①GRUB一覧 ②VMware設定メニュー一覧）===')"
echo "  mode = $MODE"
case "$MODE" in
  raw)
    [ -f "$HERE/all-in-one-raw.sh" ] || die "all-in-one-raw.sh がありません（zipを丸ごと展開）。"
    echo "$(C '1;31' '  ※非推奨: この方式は fulldisk vmdk を使うため、生きたWindowsシステムディスクでは')"
    echo "$(C '1;31' '    クラッシュします。実ディスク起動は --mode vmware（純正 individual partitions）を使ってください。')"
    echo "  → raw方式: 非ESP FAT32作成→実ディスクのGPTごと登録vmdk→ISO→vmx"
    echo "     ②VMwareの individual partitions には【ext4 root】と【FAT32 VMBOOT_*】が出ます（ESPは選ばない）。"
    echo
    bash "$HERE/all-in-one-raw.sh" "${PASS[@]}"
    cat <<TIP

$(C '1;33' 'もし起動でクラッシュする場合:') 生きた1台ディスクrawの限界です。次のどちらかへ:
  ・$(C '1;32' 'sudo bash setup-vm.sh --mode copy --apply --force')  … 実ディスク非接触のコピー方式（クラッシュしない）
  ・Ubuntu を 2台目の物理ディスク/USB-SSD に置く … ライブrawが安全にできる唯一の方法
TIP
    ;;
  copy)
    [ -f "$HERE/all-in-one-copy.sh" ] || die "all-in-one-copy.sh がありません（zipを丸ごと展開）。"
    echo "  → copy方式: root区画をvmdkにコピー→ISO→vmx（実ディスクに触れない＝クラッシュしない）"
    echo
    bash "$HERE/all-in-one-copy.sh" "${PASS[@]}"
    ;;
  vmware)
    [ -f "$HERE/setup-vmware-realdisk.sh" ] || die "setup-vmware-realdisk.sh がありません（zipを丸ごと展開）。"
    echo "  → vmware方式: VMware Pro 17 純正の individual partitions で実ディスク起動（クラッシュ回避）。"
    echo "     自作vmdkは使わず、ESPを外し、ISOで起動。Ubuntu側はISO作成とfstab nofailのみ。"
    echo
    bash "$HERE/setup-vmware-realdisk.sh" "${PASS[@]}"
    ;;
  vbox)
    [ -f "$HERE/make-vbox-rawdisk.sh" ] || die "make-vbox-rawdisk.sh がありません（zipを丸ごと展開）。"
    echo "  → vbox方式: 実ディスクを【ライブ】で使う（VirtualBox raw）。Windows領域は自動保護。"
    echo "     ★ VMwareは生きたシステムディスクでクラッシュするため、実ディスク・ライブはこれが正解。"
    echo
    bash "$HERE/make-vbox-rawdisk.sh" "${PASS[@]}"
    ;;
  *) die "--mode は vmware / raw / copy / vbox";;
esac
