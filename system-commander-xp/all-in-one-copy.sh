#!/usr/bin/env bash
# =====================================================================
#  all-in-one-copy.sh  —  一発(クラッシュしない版): コピー方式でVMを用意
# ---------------------------------------------------------------------
#  なぜコピー方式か:
#    起動中Windowsのシステムディスクを VMware が raw で同時アクセスすると、
#    Windows のロック/同時書込と競合して【クラッシュ】します（生きた
#    システムディスクのrawは原理的に不可）。そこで raw をやめ、Ubuntu の
#    root 区画を vmdk に【コピー】して、その仮想ディスクでVM起動します。
#    → 実ディスクに触れないのでクラッシュしません（ただしコピー＝非ライブ）。
#
#  これ1コマンドで:
#    1) root区画を vmdk にコピー        export-ubuntu-vmdk.sh
#    2) 起動ヘルパーISO をビルド          build-vmboot-iso.sh
#    3) VMware定義(.vmx)を生成            make-vmx.sh（コピーディスク＋ISO）
#
#  ★ 一貫性のため、可能なら「Ubuntu ライブUSB」で起動して実行してください
#     （root未マウントで安全にコピー）。起動中のrootをコピーするには --force
#     （初回起動時に自動fsckされます）。
#
#  使い方:
#    sudo bash all-in-one-copy.sh --out /mnt/data/vm            # ドライラン
#    sudo bash all-in-one-copy.sh --out /mnt/data/vm --apply --force
#  オプション:
#    --out DIR    出力先（.vmdk/ISO/.vmx、空き＝rootの使用量ぶん必要）※別ドライブ推奨
#    --part DEV   コピー元root（既定: / のデバイス）   --name 名（既定 Ubuntu-Copy）
#    --mem MB(既定4096) --cpus N(既定2)  --force(起動中rootでも実行)  --apply
# =====================================================================
set -uo pipefail
APPLY=0; FORCE=0; OUT=""; PART=""; NAME="Ubuntu-Copy"; MEM=4096; CPUS=2
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;; --force) FORCE=1;;
    --out) OUT="${2:-}"; shift;; --part) PART="${2:-}"; shift;;
    --name) NAME="${2:-}"; shift;; --mem) MEM="${2:-}"; shift;; --cpus) CPUS="${2:-}"; shift;;
    -h|--help) sed -n '2,33p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac; shift
done
C(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
STEP(){ printf '\n%s\n' "$(C '1;35' "############ $* ############")"; }
die(){ printf '%s\n' "$(C '1;31' "中断: $*")" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"
HERE="$(cd "$(dirname "$0")" && pwd)"
for s in export-ubuntu-vmdk.sh build-vmboot-iso.sh make-vmx.sh; do
  [ -f "$HERE/$s" ] || die "同じフォルダに $s がありません。配布zipを丸ごと展開してください。"
done
[ -n "$PART" ] || PART="$(findmnt -no SOURCE /)"
[ -n "$OUT" ] || OUT="$HERE/sysco-out-copy"
mkdir -p "$OUT"
USED="$(df -BG --output=used "$PART" 2>/dev/null | tail -n1 | tr -dc '0-9' || echo '?')"

printf '%s\n' "$(C '1;36' '=== all-in-one-copy: 設定（クラッシュしない方式）===')"
echo "  モード   : $([ $APPLY -eq 1 ] && echo 実行 || echo ドライラン)   コピー元: $PART（使用約 ${USED}G）"
echo "  出力     : $OUT   VM名: $NAME   mem=${MEM} cpus=${CPUS}"
echo "  注意     : 出力先に ${USED}G 以上の空きが必要（別ドライブ推奨）。ライブUSB実行が最も安全。"

# 1) コピー
STEP "1) root区画を vmdk にコピー"
EXPORT_ARGS=(--part "$PART" --out "$OUT/ubuntu-root.vmdk")
[ "$FORCE" -eq 1 ] && EXPORT_ARGS+=(--force)
if [ "$APPLY" -eq 1 ]; then
  bash "$HERE/export-ubuntu-vmdk.sh" "${EXPORT_ARGS[@]}" --apply || die "コピー失敗（起動中rootなら --force、または ライブUSBで実行）"
else
  bash "$HERE/export-ubuntu-vmdk.sh" "${EXPORT_ARGS[@]}" || true
fi

# 2) ISO
STEP "2) 起動ヘルパーISO をビルド"
bash "$HERE/build-vmboot-iso.sh" "$OUT/vmboot-helper.iso" || echo "  ISOビルドで警告"

# 3) .vmx
STEP "3) VMware定義(.vmx)を生成"
if [ -f "$OUT/ubuntu-root.vmdk" ]; then
  bash "$HERE/make-vmx.sh" --out "$OUT" --name "$NAME" --mem "$MEM" --cpus "$CPUS" --disk ubuntu-root.vmdk 2>&1 | sed -n '1,6p'
else
  echo "  $(C '1;33' 'コピー未生成のため .vmx は未作成（--apply --force で実行後に生成）')"
fi

STEP "完了"
echo "  出力: $OUT"; ls -1 "$OUT" 2>/dev/null | sed 's/^/    /'
cat <<NEXT

$(C '1;36' 'VMware 側:')
  1) $OUT の  ${NAME}.vmx / ubuntu-root.vmdk / vmboot-helper.iso を同じフォルダに。
  2) VMware で ${NAME}.vmx を開く → 起動（★管理者でなくてOK＝実ディスクを使わないため安全）。
  3) CDのGRUBメニュー「1) 自動検出して起動」で、コピーした Ubuntu が起動。

$(C '1;33' '重要:') これはコピーです。VM内の変更はネイティブUbuntuに反映されません（逆も同様）。
  “同じ1つのUbuntuをライブで両用”は、生きた1台ディスクでは不可（クラッシュの原因）。
  ライブでやるなら Ubuntu を【2台目の物理ディスク/USB-SSD】に置き、そのディスクを
  オフラインにして raw する方法が唯一安全です（VIRTUALBOX-SAME-DISK.md / VMWARE-RAW-DISK.md 参照）。
NEXT
