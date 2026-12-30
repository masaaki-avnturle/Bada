#!/usr/bin/env bash
# =====================================================================
#  split-esp.sh  —  共有ESPから「この distro 専用ESP」を作って GRUB を移す
# ---------------------------------------------------------------------
#  いま /boot/efi にマウントされている共有ESP(例 sda1)はそのまま残し、
#  空き領域に新しい小さなESPを作成 → この distro の GRUB をそこへ移設。
#  これで (1) 実機のブートローダーが分離し、(2) VMware 物理ディスクVMで
#  Windows の共有ESPに触れず、この distro を独立起動できるようになります。
#
#  ★ 安全設計:
#    - 既定は「ドライラン」= 何が起きるか表示するだけで何も変更しない。
#    - 実際に変更するには  --apply  を付ける（さらに YES 入力を要求）。
#    - 実行前に自動バックアップ（GPT表 / fstab / 現ESPの中身）を取得。
#    - 既存パーティションのデータは変更しない（空き領域に新規追加のみ）。
#    - 取り消し:  sudo bash split-esp.sh --rollback <バックアップディレクトリ>
#
#  使い方:
#    sudo bash split-esp.sh                 # ドライラン（まず必ずこれ）
#    sudo bash split-esp.sh --apply         # 実行（YES入力あり）
#    sudo bash split-esp.sh --apply --yes   # 確認なしで実行（上級者）
#  主なオプション:
#    --disk /dev/sda        対象ディスク（既定: /boot/efi があるディスクを自動判定）
#    --size 512MiB          新ESPのサイズ（既定 512MiB）
#    --id   ubuntu          bootloader-id / 新ESPのPARTLABEL接尾辞（既定: 実行中distro名）
#
#  複数Linux: 各 distro を起動して、その distro 上でこのスクリプトを実行すれば、
#            distro ごとに専用ESPへ分離できます（--id は distro ごとに変える）。
# =====================================================================
set -euo pipefail

# ---- 既定値 / 引数 --------------------------------------------------
APPLY=0; ASSUME_YES=0; ROLLBACK_DIR=""
DISK=""; SIZE="512MiB"; BLID=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;;
    --yes|-y) ASSUME_YES=1;;
    --rollback) ROLLBACK_DIR="${2:-}"; shift;;
    --disk) DISK="${2:-}"; shift;;
    --size) SIZE="${2:-}"; shift;;
    --id)   BLID="${2:-}"; shift;;
    -h|--help) sed -n '2,40p' "$0"; exit 0;;
    *) echo "不明なオプション: $1"; exit 2;;
  esac
  shift
done

c(){ printf '\033[%sm%s\033[0m' "$1" "$2"; }
log(){ printf '%s\n' "$*"; }
section(){ printf '\n%s\n' "$(c '1;36' "==== $* ====")"; }
die(){ printf '%s\n' "$(c '1;31' "中断: $*")" >&2; exit 1; }
need_root(){ [ "$(id -u)" -eq 0 ] || die "root で実行してください（sudo bash $0 ...）"; }

# =====================================================================
#  ロールバック
# =====================================================================
if [ -n "$ROLLBACK_DIR" ]; then
  need_root
  [ -d "$ROLLBACK_DIR" ] || die "バックアップディレクトリがありません: $ROLLBACK_DIR"
  [ -f "$ROLLBACK_DIR/fstab.bak" ] || die "fstab.bak がありません"
  # shellcheck disable=SC1091
  . "$ROLLBACK_DIR/state.env" 2>/dev/null || die "state.env がありません"
  section "ロールバック（$ROLLBACK_DIR）"
  log "fstab を復元し、/boot/efi を元の共有ESP($OLD_ESP_DEV)へ戻します。"
  if [ "$ASSUME_YES" -ne 1 ]; then read -r -p "実行しますか？ YES と入力: " a; [ "$a" = YES ] || die "中止"; fi
  cp -a "$ROLLBACK_DIR/fstab.bak" /etc/fstab
  umount /boot/efi 2>/dev/null || true
  mount -a
  log "現在の /boot/efi: $(findmnt -no SOURCE /boot/efi || echo '不明')"
  grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id="${OLD_BLID:-ubuntu}" --recheck || true
  if command -v update-grub >/dev/null; then update-grub; fi
  log "$(c '1;32' '完了: 元の共有ESP構成に戻しました。')（新ESPパーティション自体は残ります＝無害）"
  exit 0
fi

# =====================================================================
#  事前チェック（読み取りのみ）
# =====================================================================
need_root
command -v sgdisk >/dev/null || die "gdisk(sgdisk) が必要です:  sudo apt install -y gdisk"
command -v grub-install >/dev/null || die "grub-install が見つかりません"
[ -d /sys/firmware/efi ] || die "UEFI で起動していません。このスクリプトはUEFI専用です。"

# 現在の共有ESP（/boot/efi のマウント元）
OLD_ESP_DEV="$(findmnt -no SOURCE /boot/efi || true)"
[ -n "$OLD_ESP_DEV" ] || die "/boot/efi がマウントされていません。先に現ESPをマウントしてください。"
OLD_ESP_UUID="$(blkid -o value -s UUID "$OLD_ESP_DEV" || true)"

# ディスク自動判定
if [ -z "$DISK" ]; then
  base="$(lsblk -no PKNAME "$OLD_ESP_DEV" | head -n1)"
  [ -n "$base" ] || die "ディスクを特定できません。--disk /dev/sda を指定してください。"
  DISK="/dev/$base"
fi
[ -b "$DISK" ] || die "ブロックデバイスがありません: $DISK"

# この distro 名
if [ -z "$BLID" ]; then
  BLID="$( . /etc/os-release 2>/dev/null; echo "${ID:-linux}" )"
fi
BLID="$(printf '%s' "$BLID" | tr -cd 'a-zA-Z0-9_-')"
[ -n "$BLID" ] || BLID="linux"
PLABEL="ESP_${BLID}"

ROOT_DEV="$(findmnt -no SOURCE / || true)"

# 新ESPに必要なサイズ(MiB)
size_mib="$(printf '%s' "$SIZE" | sed -E 's/[^0-9].*$//')"
case "$SIZE" in *G*|*g*) size_mib=$((size_mib*1024));; esac
[ "$size_mib" -ge 100 ] 2>/dev/null || size_mib=512

# 既存の同名(PARTLABEL)パーティションを探す（再実行/再起動後の冪等化）
find_by_plabel(){ lsblk -rno NAME,PARTLABEL "$DISK" 2>/dev/null | awk -v l="$1" '$2==l{print "/dev/"$1}' | head -n1; }
NEW_DEV="$(find_by_plabel "$PLABEL" || true)"

# 空き領域(最大の連続空き, MiB)
free_mib="$(parted -sm "$DISK" unit MiB print free 2>/dev/null | awk -F: '/free;/{gsub("MiB","",$4); if($4+0>m)m=$4+0} END{printf "%d", m}')"

section "検出結果"
log "  起動方式          : UEFI"
log "  対象ディスク      : $DISK"
log "  現在の共有ESP     : $OLD_ESP_DEV  (UUID=$OLD_ESP_UUID) ← 触りません"
log "  この distro       : $BLID   (bootloader-id / PARTLABEL=$PLABEL)"
log "  この distro の /  : ${ROOT_DEV:-不明}"
log "  新ESPの希望サイズ : ${size_mib} MiB"
log "  最大の空き領域    : ${free_mib:-0} MiB"
if [ -n "$NEW_DEV" ]; then
  log "  既存の新ESP       : $(c '1;33' "$NEW_DEV")（PARTLABEL=$PLABEL を検出→作成はスキップ）"
fi

# 事前バリデーション
[ "$OLD_ESP_DEV" != "$ROOT_DEV" ] || die "ESP と / が同一です。想定外の構成のため中止。"
if [ -z "$NEW_DEV" ]; then
  if [ "${free_mib:-0}" -lt "$((size_mib+1))" ]; then
    die "空き領域が不足（${free_mib:-0}MiB < ${size_mib}MiB）。
     先に空きを作ってください（推奨: Windowsの『ディスクの管理』でC:を約600MB縮小）。
     Live USBのGPartedで既存を縮小してもOK。空きを作ってから再実行してください。"
  fi
fi

# =====================================================================
#  実行プラン
# =====================================================================
BK="/root/esp-split-${BLID}-$(date +%Y%m%d-%H%M%S)"
section "これから行うこと（$([ "$APPLY" -eq 1 ] && echo '実行モード' || echo 'ドライラン=無変更')）"
cat <<PLAN
  0) バックアップを $BK に保存（GPT表 / fstab / 現ESPのEFI）
  1) $DISK の空き領域に ${size_mib}MiB の新ESP(FAT32, type=EF00, PARTLABEL=$PLABEL)を作成
     ${NEW_DEV:+（既存 $NEW_DEV を再利用。作成はスキップ）}
  2) 新ESPを FAT32 でフォーマット（新パーティションのみ。既存データは不変）
  3) /etc/fstab の /boot/efi を 新ESPのUUID に向け替え、マウントし直す
  4) grub-install で GRUB を新ESPへ、update-grub でメニュー再生成
  5) 検証（efibootmgr / /boot/efi/EFI/$BLID の確認）
  ※ 共有ESP($OLD_ESP_DEV)内の Windows ローダーには一切触れません。
PLAN

mutate(){ # mutate "説明" -- コマンド...
  local desc="$1"; shift; if [ "${1:-}" = "--" ]; then shift; fi
  if [ "$APPLY" -eq 1 ]; then
    printf '  %s %s\n' "$(c '1;32' '[RUN]')" "$desc"
    "$@"
  else
    printf '  %s %s\n' "$(c '1;33' '[DRY]')" "$desc"
    printf '        $ %s\n' "$*"
  fi
}

if [ "$APPLY" -ne 1 ]; then
  section "ドライラン終了"
  log "問題なければ  $(c '1;37' "sudo bash $0 --apply")  で実行してください。"
  log "事前に『Windows/Ubuntuの回復USB』と『重要データのバックアップ』を必ず用意。"
  exit 0
fi

# ---- ここから実変更 ----
if [ "$ASSUME_YES" -ne 1 ]; then
  printf '\n%s\n' "$(c '1;31' '!! これ以降ディスクを変更します。回復USBとバックアップは用意済みですか？')"
  read -r -p "続行するには YES と入力: " ans
  [ "$ans" = YES ] || die "中止しました。"
fi

section "0) バックアップ"
mkdir -p "$BK"
mutate "GPT表をバックアップ" -- sgdisk --backup="$BK/gpt-${DISK##*/}.bin" "$DISK"
mutate "fstab をバックアップ" -- cp -a /etc/fstab "$BK/fstab.bak"
mutate "現ESPのEFIを保存" -- cp -a /boot/efi/EFI "$BK/EFI-sharedESP"
{ echo "DISK=$DISK"; echo "OLD_ESP_DEV=$OLD_ESP_DEV"; echo "OLD_ESP_UUID=$OLD_ESP_UUID"; echo "OLD_BLID=$BLID"; } > "$BK/state.env"
log "  バックアップ先: $(c '1;37' "$BK")"

section "1) 新ESPパーティションを作成"
if [ -z "$NEW_DEV" ]; then
  mutate "新パーティション作成(${size_mib}MiB, EF00, $PLABEL)" -- \
    sgdisk -n "0:0:+${size_mib}MiB" -t "0:ef00" -c "0:$PLABEL" "$DISK"
  mutate "パーティション表を再読込" -- partprobe "$DISK"
  udevadm settle 2>/dev/null || true; sleep 1
  NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
  if [ -z "$NEW_DEV" ]; then
    partx -a "$DISK" 2>/dev/null || true; udevadm settle 2>/dev/null || true; sleep 1
    NEW_DEV="$(find_by_plabel "$PLABEL" || true)"
  fi
  [ -n "$NEW_DEV" ] || die "新ESPのデバイスが現れません。いったん再起動し、同じコマンドを再実行してください
     （PARTLABEL=$PLABEL を検出して作成を自動スキップします）。バックアップは $BK に保存済み。"
fi
log "  新ESP: $(c '1;37' "$NEW_DEV")"

section "2) 新ESPをFAT32でフォーマット"
# 念のため: 新ESPが現ESPや/ でないこと
[ "$NEW_DEV" != "$OLD_ESP_DEV" ] || die "新ESPが現ESPと同一。中止。"
[ "$NEW_DEV" != "$ROOT_DEV" ] || die "新ESPが / と同一。中止。"
mutate "FAT32フォーマット" -- mkfs.fat -F32 -n "$PLABEL" "$NEW_DEV"
NEW_UUID="$(blkid -o value -s UUID "$NEW_DEV")"
[ -n "$NEW_UUID" ] || die "新ESPのUUIDが取得できません。"
log "  新ESP UUID: $NEW_UUID"

section "3) /boot/efi を新ESPへ向け替え"
# fstab の /boot/efi 行の第1フィールドを UUID=新 に差し替え（他は保持）
tmp="$(mktemp)"
awk -v u="UUID=$NEW_UUID" '
  /^[[:space:]]*#/ {print; next}
  { if ($2=="/boot/efi") { $1=u } print }
' /etc/fstab > "$tmp"
grep -q "UUID=$NEW_UUID[[:space:]]\+/boot/efi" "$tmp" || die "fstab の書き換えに失敗。$BK/fstab.bak から戻せます。"
mutate "fstab を更新" -- cp -a "$tmp" /etc/fstab
rm -f "$tmp"
mutate "現ESPをアンマウント" -- umount /boot/efi
mutate "新ESPをマウント" -- mount -a
cur="$(findmnt -no SOURCE /boot/efi || true)"
[ "$cur" = "$NEW_DEV" ] || die "/boot/efi が新ESP($NEW_DEV)になっていません（現在 $cur）。$BK から復旧可能。"
log "  /boot/efi = $(c '1;32' "$cur") ✓"

section "4) GRUB を新ESPへインストール"
# セキュアブート時は署名付きを確保（ネットがあれば）
if command -v mokutil >/dev/null && mokutil --sb-state 2>/dev/null | grep -qi enabled; then
  log "  Secure Boot 有効 → shim/署名付きGRUBを確認"
  apt-get install -y grub-efi-amd64-signed shim-signed >/dev/null 2>&1 || \
    log "  （署名付きパッケージの導入に失敗。ネット不通なら後で実施）"
fi
mutate "grub-install(新ESP)" -- grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id="$BLID" --recheck
if command -v update-grub >/dev/null; then
  mutate "update-grub" -- update-grub
elif command -v grub-mkconfig >/dev/null; then
  mutate "grub-mkconfig" -- grub-mkconfig -o /boot/grub/grub.cfg
fi

section "5) 検証"
log "  /boot/efi/EFI の中身:"; ls -1 /boot/efi/EFI | sed 's/^/    /'
log "  UEFIブートエントリ:"; efibootmgr -v | sed 's/^/    /' || true
cat <<DONE

$(c '1;32' '完了しました。')
  - この distro($BLID) は専用ESP $NEW_DEV (UUID=$NEW_UUID) から独立起動します。
  - 共有ESP $OLD_ESP_DEV の Windows ローダーは無変更＝Windowsはそのまま起動します。
  - バックアップ: $BK  （取り消し: sudo bash $0 --rollback "$BK"）

次にやること:
  1) 再起動して「この distro」と「Windows」の両方が起動するか確認。
  2) VMware では、物理ディスクVMの個別パーティション選択で
       ✅ $ROOT_DEV (この distro の /)  と  ✅ $NEW_DEV (専用ESP)  だけにチェック。
       共有ESP($OLD_ESP_DEV)・Windows系は外す → Windowsに触れず独立VM起動。
  3) 複数Linuxは、各 distro を起動して本スクリプトを --id を変えて実行。
DONE
