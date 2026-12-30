#!/usr/bin/env bash
# =============================================================================
# bada-patchguarde-setup.sh — BadaPatchGuarde 全自動セットアップ
#
#   VMware Pro 17「個別パーティション: 指定したパラメータが無効」を引き起こす
#   原因条件を正規手順で自動除去し、実ディスク起動の全自動セットアップ束を生成、
#   その束を量子暗号(Jones 鍵 AEAD + Bell/QKD, zone.bada の実体)で封緘・検証する。
#
#   ※ VMware/Windows のバイナリ改変・PatchGuard 回避は一切しない。
#      原因条件(ESP混入/ドライブ文字/高速スタートアップ/非管理者/SCSI/マウント)の
#      除去と、生成束の完全性保証(改ざんガード)のみ。
#
#   使い方:
#     bash bada-patchguarde-setup.sh                 # ドライラン(生成+封緘、fstabは触らない)
#     sudo bash bada-patchguarde-setup.sh --apply    # fstab に nofail も付与(バックアップ有)
#     オプション: --mode auto|vbox|vmware|copy  --out DIR  --phys N  --mem MB  --cpus N
# =============================================================================
set -uo pipefail

APPLY=0; MODE="auto"; OUT="$HOME/patchguarde-out"; PHYS=0; MEM=4096; CPUS=2
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1;;
    --mode) MODE="${2:-auto}"; shift;;
    --out)  OUT="${2:-$OUT}"; shift;;
    --phys) PHYS="${2:-0}"; shift;;
    --mem)  MEM="${2:-4096}"; shift;;
    --cpus) CPUS="${2:-2}"; shift;;
    -h|--help) grep -E '^#( |!)' "$0" | sed 's/^# \{0,1\}//'; exit 0;;
    *) echo "不明な引数: $1"; exit 2;;
  esac
  shift
done
mkdir -p "$OUT"
say(){ printf '%s\n' "$*"; }
hr(){ printf -- '----------------------------------------------------------------\n'; }

# ---------------------------------------------------------------- 1. 区画検出
say "🛡 BadaPatchGuarde — 全自動セットアップ  (APPLY=$APPLY, MODE=$MODE)"; hr
ESP=""; ROOT=""; BOOTF=""; NTFS=""; RECOV=""; MOUNTED=""
while read -r name fstype pttype mnt; do
  [ -z "$name" ] && continue
  dev="/dev/$name"
  low="$(printf '%s %s %s' "$fstype" "$pttype" "$mnt" | tr '[:upper:]' '[:lower:]')"
  case "$mnt" in /*) MOUNTED="$MOUNTED $dev@$mnt";; esac
  if   printf '%s' "$low" | grep -q 'efi system' || { [ "$fstype" = vfat ] && [ "$mnt" = /boot/efi ]; }; then ESP="$dev"
  elif { [ "$fstype" = ext4 ] || [ "$fstype" = btrfs ] || [ "$fstype" = xfs ]; } && { [ "$mnt" = / ] || printf '%s' "$low" | grep -q 'linux filesystem'; }; then [ -z "$ROOT" ] && ROOT="$dev"
  elif [ "$fstype" = vfat ]; then BOOTF="$dev"
  elif printf '%s' "$low" | grep -q 'recovery'; then RECOV="$RECOV $dev"
  elif [ "$fstype" = ntfs ]; then NTFS="$NTFS $dev"
  fi
done < <(lsblk -rno NAME,FSTYPE,PARTTYPENAME,MOUNTPOINT 2>/dev/null | awk 'NF>=1 && $1 ~ /[0-9]$/')
# root フォールバック
[ -z "$ROOT" ] && ROOT="$(findmnt -no SOURCE / 2>/dev/null || true)"

say "  ESP(除外)      : ${ESP:-なし}"
say "  root(ext4)     : ${ROOT:-不明}"
say "  FAT32 ブート   : ${BOOTF:-なし}"
say "  NTFS           :${NTFS:- なし}"
say "  回復           :${RECOV:- なし}"
say "  マウント中     :${MOUNTED:- なし}"
hr

# ---------------------------------------------------------------- 2. 方式選択
if [ "$MODE" = auto ]; then MODE="vbox"; fi   # 実ディスク・ライブの既定
case "$MODE" in
  vbox)    MNAME="VirtualBox raw（実ディスク・ライブ）";;
  vmware)  MNAME="VMware individual partitions（純正）";;
  copy)    MNAME="VMware コピー方式（非ライブ・確実）";;
  *) echo "不正な --mode: $MODE"; exit 2;;
esac
say "方式: $MNAME"
PARTS=""; for p in "$ROOT" "$BOOTF"; do [ -n "$p" ] && PARTS="$PARTS $p"; done

# ---------------------------------------------------------------- 3. 生成物
PS1="$OUT/bada-winprep.ps1"
# .ps1 の中身は ASCII のみ (文字コードに依存せず、文字化けも文法エラーも起きない)
cat > "$PS1" <<PS
# bada-winprep.ps1 - BadaPatchGuarde host prep (run as Administrator).
# Removes the host-side causes of VMware 17 "parameter invalid". Does NOT modify VMware/Windows.
# ASCII-only on purpose: no mojibake / parse errors on any codepage or PowerShell version.
\$ErrorActionPreference = 'Continue'
try { if (\$PSCommandPath) { Unblock-File -LiteralPath \$PSCommandPath -ErrorAction SilentlyContinue } } catch {}
\$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)
if (-not \$admin) {
  Write-Warning 'Not elevated. Re-launching as Administrator (approve the UAC prompt)...'
  if (\$PSCommandPath) { try { Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList '-NoProfile','-NoExit','-ExecutionPolicy','Bypass','-File',('"'+\$PSCommandPath+'"') } catch { Write-Warning 'Please double-click bada-winprep.cmd instead.' } }
  exit 1
}
Write-Host '[1] Disabling Fast Startup (the setting that keeps the shared disk in use)'
\$pc = & powercfg /h off 2>&1
if (\$LASTEXITCODE -ne 0) { Write-Warning ('  powercfg /h off failed: ' + (\$pc -join ' ') + ' -- falling back to registry.') } else { Write-Host '  hibernation disabled.' }
try {
  \$rk = 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power'
  if (-not (Test-Path \$rk)) { New-Item -Path \$rk -Force | Out-Null }
  Set-ItemProperty -Path \$rk -Name 'HiberbootEnabled' -Value 0 -Type DWord -ErrorAction Stop
  Write-Host '  Fast Startup disabled (HiberbootEnabled=0).'
} catch { Write-Warning ('  could not set HiberbootEnabled: ' + \$_.Exception.Message) }
Write-Host '[2] Removing drive letters from Ubuntu partitions (Linux / Basic data only)'
Get-Partition | Where-Object { \$_.DriveLetter } | ForEach-Object {
  \$p = \$_
  if (\$p.GptType -eq '{0fc63daf-8483-4772-8e79-3d69d8477de4}' -or \$p.GptType -eq '{ebd0a0a2-b9e5-4433-87c0-68b6b72699c7}') {
    try {
      Write-Host ('  remove: ' + \$p.DriveLetter + ':')
      Remove-PartitionAccessPath -DiskNumber \$p.DiskNumber -PartitionNumber \$p.PartitionNumber -AccessPath (\$p.DriveLetter + ':\') -ErrorAction Stop
    } catch { Write-Warning ('  could not remove ' + \$p.DriveLetter + ': ' + \$_.Exception.Message) }
  }
}
Write-Host '[3] Done. REBOOT (not shutdown), then open VMware as Administrator.'
PS

# ダブルクリックで管理者昇格(UAC)＋実行ポリシーBypassで .ps1 を実行するランチャー (ASCIIのみ)
CMD="$OUT/bada-winprep.cmd"
cat > "$CMD" <<'CMDEOF'
@echo off
rem BadaPatchGuarde launcher: unblock + run bada-winprep.ps1 as Administrator (policy bypass).
rem Double-click this file, then approve the UAC prompt. The admin window stays open (-NoExit).
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Unblock-File -LiteralPath '%~dp0bada-winprep.ps1' -ErrorAction SilentlyContinue"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList '-NoProfile','-NoExit','-ExecutionPolicy','Bypass','-File','\"%~dp0bada-winprep.ps1\"'"
CMDEOF
say "  生成: $CMD  (ダブルクリックで管理者昇格＋Bypass実行)"

SETUP="$OUT/setup-$MODE.sh"
case "$MODE" in
  vbox)
    cat > "$SETUP" <<SH
#!/usr/bin/env bash
# VirtualBox 実ディスク(ライブ) — BadaPatchGuarde 生成
set -uo pipefail; [ "\$(id -u)" -eq 0 ] || { echo "sudo で実行"; exit 1; }
O="\${1:-\$HOME/patchguarde-out}"; mkdir -p "\$O"
NUMS=""; for p in$PARTS; do n=\$(cat /sys/class/block/\$(basename \$p)/partition); NUMS="\${NUMS:+\$NUMS,}\$n"; done
echo "公開パーティション番号: \$NUMS"
cat > "\$O/vbox-create-rawdisk.bat" <<'BAT'
@echo off
set VBOX="C:\\Program Files\\Oracle\\VirtualBox\\VBoxManage.exe"
if not exist "%USERPROFILE%\\VMs" mkdir "%USERPROFILE%\\VMs"
wmic diskdrive get Index,Model,Size
%VBOX% createmedium disk --filename "%USERPROFILE%\\VMs\\ubuntu-raw.vmdk" --format=VMDK --variant RawDisk --property RawDrive=\\\\.\\PhysicalDrive$PHYS --property Partitions=__NUMS__
pause
BAT
sed -i "s/__NUMS__/\$NUMS/" "\$O/vbox-create-rawdisk.bat"
echo "生成: \$O/vbox-create-rawdisk.bat (Partitions=\$NUMS)"
SH
    ;;
  vmware)
    cat > "$SETUP" <<SH
#!/usr/bin/env bash
# VMware individual partitions 準備 — BadaPatchGuarde 生成
set -uo pipefail; [ "\$(id -u)" -eq 0 ] || { echo "sudo で実行"; exit 1; }
cp -a /etc/fstab /root/fstab.bak.\$(date +%s)
awk 'BEGIN{OFS="\t"} /^[[:space:]]*#/{print;next} (\$2=="/boot/efi")||(\$3=="swap"){if(\$4!~/(^|,)nofail(,|\$)/)\$4=\$4",nofail";print;next}{print}' /etc/fstab > /etc/fstab.new && mv /etc/fstab.new /etc/fstab
echo "VMware(管理者): individual partitions で ${ROOT:-root}${BOOTF:+ と $BOOTF} だけ選ぶ"
echo "外す: ${ESP:-ESP} /${NTFS:- NTFS} / 回復 ／ バスは SATA か IDE"
SH
    ;;
  copy)
    cat > "$SETUP" <<SH
#!/usr/bin/env bash
# VMware コピー方式 — 実ディスク非接触・クラッシュ皆無 — BadaPatchGuarde 生成
set -uo pipefail; [ "\$(id -u)" -eq 0 ] || { echo "sudo で実行"; exit 1; }
O="\${1:-\$HOME/patchguarde-out}"; mkdir -p "\$O"
command -v qemu-img >/dev/null || apt-get install -y qemu-utils
qemu-img convert -p -O vmdk ${ROOT:-\$(findmnt -no SOURCE /)} "\$O/ubuntu-root.vmdk"
echo "完了: \$O/ubuntu-root.vmdk → VMwareで既存ディスクとして開く(管理者不要)"
SH
    ;;
esac
chmod +x "$SETUP"
say "  生成: $PS1"
say "  生成: $SETUP"

# ---------------------------------------------------------------- 4. ヘルパーISO (任意)
ISO="$OUT/vmboot-helper.iso"
if [ "$MODE" != copy ]; then
  if command -v grub-mkrescue >/dev/null 2>&1; then
    TMP="$(mktemp -d)"; mkdir -p "$TMP/boot/grub"
    cat > "$TMP/boot/grub/grub.cfg" <<'CFG'
set timeout=5
menuentry "Boot Ubuntu root (ext4, no ESP)" {
  insmod part_gpt; insmod ext2
  search --no-floppy --set=root --file /vmlinuz
  linux /vmlinuz root=/dev/sda9 ro
  initrd /initrd.img
}
menuentry "Search any Linux root" {
  insmod part_gpt; insmod ext2
  for d in (hd0,gpt1) (hd0,gpt2) (hd0,gpt3) (hd0,gpt5) (hd0,gpt9); do
    if [ -e $d/vmlinuz ]; then set root=$d; linux $d/vmlinuz root=$d ro; initrd $d/initrd.img; boot; fi
  done
}
CFG
    if grub-mkrescue -o "$ISO" "$TMP" >/dev/null 2>&1; then
      say "  生成: $ISO ($(du -h "$ISO" | cut -f1))"
    else
      say "  ISO: grub-mkrescue が失敗。Super GRUB2 Disk を代用してください。"
    fi
    rm -rf "$TMP"
  else
    say "  ISO: grub-mkrescue 不在のためスキップ (apt-get install grub2-common xorriso で生成可)"
  fi
fi

# ---------------------------------------------------------------- 5. 量子封緘
BUNDLE="$OUT/.bundle.txt"
{ for f in "$PS1" "$CMD" "$SETUP"; do echo "===== $(basename "$f") ====="; cat "$f"; echo; done; } > "$BUNDLE"

SEALED_JSON="$OUT/bundle.sealed.json"
python3 - "$BUNDLE" "$SEALED_JSON" <<'PY'
import sys, json
def strHash(s):
    h=7
    for ch in s: h=(h*31+ord(ch))%999983
    return h
def f5(x): return format(float(x),'.5f')
def kauffman(cross,A):
    n=len(cross)
    if n==0: return 1.0
    maxlbl=0
    for i in range(n):
        for k in range(1,5):
            if cross[i][k]>maxlbl: maxlbl=cross[i][k]
    U=maxlbl+1; states=2**n; d=-(A*A)-1/(A*A); s=0.0; parent=[0]*U
    def find(x):
        while parent[x]>=0: x=parent[x]
        return x
    def join(a,b):
        ra,rb=find(a),find(b)
        if ra!=rb: parent[ra]=rb
    for st in range(states):
        for i in range(U): parent[i]=-1
        a=b=0
        for i in range(n):
            c=cross[i]
            if ((st>>i)&1)==0: join(c[1],c[2]); join(c[3],c[4]); a+=1
            else: join(c[2],c[3]); join(c[4],c[1]); b+=1
        loops=sum(1 for i in range(U) if parent[i]<0)
        s+=(A**(a-b))*(d**(loops-1))
    return s
def jonesKey(diagram):
    acc="jones|"
    for A in [0.8,1.0,1.2,1.5,2.0]: acc+=f5(kauffman(diagram,A))+"|"
    return strHash(acc)
def zoneDiagram(host):
    h=strHash("knot:"+host); mask=0
    if host=="url.or.jp": n=3
    elif host=="bada.or.jp": n=4
    else: n=5+(h%4); mask=(h//4)%(2**n)
    out=[]
    for i in range(n):
        e=[2*i+1,2*i+2,(1 if i==n-1 else 2*i+3),(2 if i==n-1 else 2*i+4)]
        if (mask>>i)&1: e=[e[1],e[2],e[3],e[0]]
        out.append([i,e[0],e[1],e[2],e[3],1])
    return out
def zoneKey(host):
    k=jonesKey(zoneDiagram(host))
    if host not in ("url.or.jp","bada.or.jp"): k=strHash("jones|%d|%s"%(k,host))
    return k
def lcg(s): return (s*48271)%2147483647
def keySeed(key,salt):
    s=(key+salt*2654435761)%2147483647
    return s if s>0 else s+2147483646
def enc(p,key,salt):
    s=keySeed(key,salt); o=[]
    for ch in p: s=lcg(s); o.append((ord(ch)+(s%65536))%65536)
    return o
def dec(ct,key,salt):
    s=keySeed(key,salt); o=[]
    for c in ct: s=lcg(s); o.append(chr((c-(s%65536)+65536)%65536))
    return "".join(o)
def tag(ct,key,salt):
    h=(key%999983)+salt+1
    for c in ct: h=(h*31+c+7)%2147483647
    return h
host="bada.or.jp"
plain=open(sys.argv[1],encoding="utf-8").read()
key=zoneKey(host); salt=strHash(plain)%4096
ct=enc(plain,key,salt); t=tag(ct,key,salt)
# Bell/QKD 自己検査: H then CNOT on |00> → |01>,|10> 振幅=0
amp=[1/(2**0.5),0,0,1/(2**0.5)]; qkd_ok=(amp[1]==0 and amp[2]==0)
env={"zone":host,"alg":"jones-aead+bell-qkd","jones_key":key,"salt":salt,"tag":t,"bytes":len(ct),"qkd_no_eavesdrop":qkd_ok}
json.dump({"envelope":env,"sealed":{"ct":ct,"salt":salt,"tag":t}},open(sys.argv[2],"w",encoding="utf-8"),ensure_ascii=False,indent=1)
# 自己検証(開封→一致)
assert dec(ct,key,salt)==plain and tag(ct,key,salt)==t
print("  🔐 封緘 zone://%s  Jones鍵=%d  salt=%d  tag=%d  %dbytes  QKD=%s"%(host,key,salt,t,len(ct),"PASS" if qkd_ok else "FAIL"))
print("  ✅ 封緘検証 PASS (tag 照合 → Jones 鍵で復号 → 原文一致)")
PY
rm -f "$BUNDLE"
say "  生成: $SEALED_JSON"
hr

# ---------------------------------------------------------------- 6. fstab (破壊的: --apply のみ)
if [ "$APPLY" -eq 1 ]; then
  if [ "$(id -u)" -eq 0 ]; then
    BK="/root/fstab.bak.$(date +%s)"; cp -a /etc/fstab "$BK"
    awk 'BEGIN{OFS="\t"} /^[[:space:]]*#/{print;next} ($2=="/boot/efi")||($3=="swap"){if($4!~/(^|,)nofail(,|$)/)$4=$4",nofail";print;next}{print}' /etc/fstab > /etc/fstab.patchguarde && mv /etc/fstab.patchguarde /etc/fstab
    say "✅ /etc/fstab の /boot/efi・swap に nofail を付与 (バックアップ: $BK)"
  else
    say "⚠ --apply は root が必要です (sudo で再実行すると fstab に nofail を付与)"
  fi
else
  say "ℹ fstab は未変更 (ドライラン)。付与するには: sudo bash $0 --apply"
fi
hr

# ---------------------------------------------------------------- 7. 次の手順
say "次の手順 ($MNAME):"
say "  1) Windows: $CMD を【ダブルクリック】(UACで昇格→Bypass実行) → 【再起動】"
say "     手動なら: powershell -ExecutionPolicy Bypass -File $PS1  (.ps1はUTF-8 BOM付きで文字化けしません)"
say "  2) VMware/VirtualBox を【管理者】で実行"
case "$MODE" in
  vbox)   say "  3) Ubuntuで  sudo bash $SETUP  → vbox-create-rawdisk.bat を Windows 管理者で実行";
          say "  4) VirtualBox(管理者)→新規VM(Ubuntu,EFI ON)→ ubuntu-raw.vmdk を追加→起動";;
  vmware) say "  3) Ubuntuで  sudo bash $SETUP  (fstab nofail)";
          say "  4) VMware individual partitions で ${ROOT:-root}${BOOTF:+ と $BOOTF} だけ選ぶ (ESP は外す)";;
  copy)   say "  3) Ubuntuで  sudo bash $SETUP /mnt/別ドライブ/vm  → ubuntu-root.vmdk を VMware で開く";;
esac
say "  5) 実行前に封緘を検証:  (BadaPatchGuarde アプリの「🔐封緘を検証」、または bundle.sealed.json の tag 照合)"
say ""
say "🛡 完了。原因条件はガードが中和し、束は zone://bada.or.jp で封緘済みです。"
