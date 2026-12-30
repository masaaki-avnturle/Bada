# 複数 Linux のブートローダー分離 ＋ VMware 独立起動

**現状（確定）**: UEFI。**共有ESP = `sda1`** に、Windows と **複数の Linux の GRUB が全部同居**。
各 Linux は別々の root パーティションにインストール済み。

**ゴール**:
- (A) 各 Linux のブートローダーを **sda1 から分離**（実機のマルチブートは維持）
- (B) VMware Pro の物理ディスクVMで、**各 Linux を独立して VM 起動**（Windows の sda1 に触れない）

---

## 1. 方式の選択（どこまで分離するか）

| 方式 | 作るESP数 | 長所 | 短所 | VMwareで各VMに渡すもの |
|---|---|---|---|---|
| **方式1: Linux共通の新ESPを1つ** | +1 | 作業が少ない／Windowsとは分離 | 複数の Linux VM が同じ ESP を共有＝相互に影響し得る | distro root + 共通LinuxESP |
| **方式2: distroごとに専用ESP（推奨）** | +N | **完全分離**。VMwareで安全に独立起動 | ESP を distro の数だけ作る | distro root + そのdistro専用ESP |

> VMware で各 Linux を**別々の VM として安全に動かす**のが目的なら、**方式2（distroごと専用ESP）**を推奨します。
> ESP は GPT なら数が問題になりません（上限128）。各 ESP は 512MiB 程度で十分。

---

## 2. まず distro を列挙（これが無いと番号を振れません）

いまの Linux の一覧と、それぞれの root パーティションを確定します。
**Ubuntu（または任意の1つ）で以下を実行して、出力を貼ってください**（読み取りのみ）:

```bash
# 全パーティションと種類
lsblk -f

# UEFIブートエントリ（各distroのローダーが sda1 に並んでいるはず）
sudo efibootmgr -v

# 各Linux領域の正体を確認（ext4等をread-onlyで一瞬マウントして os-release を見る）
sudo bash -c '
for p in $(lsblk -ln -o NAME,FSTYPE | awk "\$2==\"ext4\"||\$2==\"btrfs\"||\$2==\"xfs\"{print \$1}"); do
  mp=/mnt/probe; mkdir -p $mp
  if mount -o ro /dev/$p $mp 2>/dev/null; then
    name=$(. $mp/etc/os-release 2>/dev/null; echo "$PRETTY_NAME")
    echo "/dev/$p : ${name:-（Linuxルートではない/判別不可）}"
    umount $mp
  fi
done'
```

この3つの出力で「**distro名 → root パーティション**」の対応が分かります。
それを基に下の表を実番号で埋めます（例）:

| distro | root | 新・専用ESP（作る） | VMで渡す |
|---|---|---|---|
| Ubuntu | `sda4` | `sda6` | sda4 + sda6 |
| （例）Fedora | `sdaX` | `sda7` | sdaX + sda7 |
| （例）Debian | `sdaY` | `sda8` | sdaY + sda8 |

---

## 3. 手順（方式2 ＝ distro ごとに繰り返す）

基本は `RUNBOOK-your-machine.md` の「新ESP作成＋GRUB移設」を **distro の数だけ繰り返す**だけです。

### 共通準備（1回だけ）
- `RUNBOOK` フェーズ0 のバックアップ（`sgdisk --backup`、共有ESPのコピー）。
- 空き領域を確保（Windows C: を縮小、または Live USB の GParted で既存を縮小）。
  distro の数 × 約512MiB＋余裕 を確保。

### 各 distro について繰り返す
1. **専用ESPを作る**（Live USB の GParted）: 512MiB / FAT32 / フラグ `esp`。番号を確認（例 `sda6`,`sda7`…）。
2. **その distro を起動**（または Live USB から chroot）。
3. `/boot/efi` を**その distro の専用ESP**に向け替え、GRUB を入れ直す:

   - **Ubuntu / Debian 系**:
     ```bash
     # 新ESP(例 sda6)のUUIDを控える
     sudo blkid /dev/sda6
     # /etc/fstab の /boot/efi 行のUUIDを新ESPに変更 → 反映
     sudo cp /etc/fstab /etc/fstab.bak && sudo nano /etc/fstab
     sudo umount /boot/efi && sudo mount -a && findmnt /boot/efi   # /dev/sda6 を確認
     sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi \
          --bootloader-id=ubuntu --recheck
     sudo update-grub
     ```
   - **Fedora / RHEL 系**（コマンドが違う点に注意）:
     ```bash
     sudo blkid /dev/sda7
     sudo cp /etc/fstab /etc/fstab.bak && sudo nano /etc/fstab   # /boot/efi を新ESPのUUIDへ
     sudo umount /boot/efi && sudo mount -a && findmnt /boot/efi
     sudo grub2-install --target=x86_64-efi --efi-directory=/boot/efi \
          --bootloader-id=fedora --recheck
     sudo grub2-mkconfig -o /boot/efi/EFI/fedora/grub.cfg
     ```
   - **Arch 系**:
     ```bash
     sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=arch
     sudo grub-mkconfig -o /boot/grub/grub.cfg
     ```
   Secure Boot を使うなら各 distro の `shim`（`shim-signed` 等）も入れる。

4. `sudo efibootmgr -v` で、その distro のエントリが**新ESP**を指しているか確認。
5. 次の distro へ。全部終えたら `sudo efibootmgr -o <順番>` でブート順を整える（Windows を先頭等）。

> 各 distro を個別に起動できない場合は、Live USB から chroot して 3 を実行（手順は `CREATE-UBUNTU-ESP.md` 末尾）。

---

## 4. VMware で各 Linux を独立 VM 起動

distro ごとに**別々の物理ディスクVM**を作り、ステップ13（Use individual partitions）で:

- **VM(Ubuntu)**: ✅`sda4`(root) ＋ ✅`sda6`(Ubuntu専用ESP)、他は全部⬜
- **VM(Fedora)**: ✅`sdaX`(root) ＋ ✅`sda7`(Fedora専用ESP)、他は全部⬜
- …（distro ごとに同様）
- どの VM でも **sda1（共有ESP）・Windows系(sda2/sda3/sda5)・他distroのroot/ESP は外す**

Firmware は **UEFI**、起動しなければ Secure Boot オフ。

### 🔴 複数VMの鉄則
- **同じパーティションを2つのVMに同時に渡さない**（特に ESP）。1 distro = 1 VM = 自分の root+ESP のみ。
- VM 起動中は、その distro の root/ESP を**ホストWindowsや他VMから同時に使わない**。

---

## 5. ロールバック

- distro が起動しない: Live USB で chroot → その distro の `/boot/efi` を元（sda1）に戻すか、専用ESPへ grub 再導入。
- Windows が起動しない: Windows USB → 修復 → `bootrec /fixboot` `/rebuildbcd`（sda1 は触っていないので通常は無事）。
- パーティション表破損: `sudo sgdisk --load-backup="$HOME/sda-gpt-before.bin" /dev/sda` 🔴。

---

**次の一手**: 上の「2. まず distro を列挙」の3コマンドの出力を貼ってください。
distro ごとに **root 番号・専用ESP番号・VMで渡す組み合わせ**を実値で確定し、各 distro 用のコピペ手順に仕上げます。
