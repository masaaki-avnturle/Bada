# あなたのマシン専用ランブック（⚠️ 確認待ち・まだ🔴を実行しない）

> ## ⛔ 先に確定が必要（sda2 が NTFS と判明したため）
> **sda2 は NTFS → ESP ではありません**（ESP は必ず FAT32）。当初の「sda2＝共有ESP」は誤りでした。
> いまの時点では **(a) UEFI で ESP が別の場所（例 sda1）にある** のか、
> **(b) レガシーBIOS/MBR で ESP が無く、sda2(NTFS) が Windows の System Reserved** なのかが未確定です。
> この違いで**分離の手順が全く変わる**ため、下の🔴手順は**まだ実行しないでください**。
> まず **フェーズ0の診断**を実行し、結果を共有 → 正しい版に確定します。

暫定の構成（sda2 の訂正済み。★は要確認）:

| | 用途（要確認） | 扱い |
|---|---|---|
| `sda1` | Windows 予約/回復 … ★**UEFIならここがESP(FAT32)の可能性** | 診断で確定 |
| `sda2` | **NTFS**（ESPではない）。System Reserved / 回復 / もしくはデータ | 触らない |
| `sda3` | Windows 11 本体 (C: 相当) | 触らない（空き作成候補） |
| `sda4` | **Ubuntu /（ルート, ext4）** | 残す。VMwareで渡す |
| `sda5` | 回復 | 触らない |
| `sda6`（新規予定） | Ubuntu 専用ESP（**UEFIの場合のみ**） | 診断後に判断 |

**ゴール**: Ubuntu のブートローダーを分離（実機デュアルブート継続）＋ VMware で Windows に触れず Ubuntu をVM起動。
物理の並びは既に Windows→Ubuntu なので「Windows先頭・Ubuntu後方」は達成済み。

> 🔴 = 破壊的。**フェーズ0の診断で UEFI/BIOS と ESP位置を確定するまで、🔴 は実行しない。**
> 詳しい解説は `CREATE-UBUNTU-ESP.md`。以下フェーズ1〜5は **UEFI だった場合の手順**です（BIOSなら別手順に差し替えます）。

---

## フェーズ0 — 先にやる安全準備（読み取り中心・いま実行OK）

Ubuntu のターミナルで:

```bash
# GPTパーティション表を丸ごとバックアップ（壊した時の復元用）
sudo apt install -y gdisk
sudo sgdisk --backup="$HOME/sda-gpt-before.bin" /dev/sda

# 現在のESP(/boot/efi, 実体は診断で確定)の中身を保存 ※UEFIの場合
mkdir -p "$HOME/esp-backup"
sudo cp -a /boot/efi/EFI "$HOME/esp-backup/" 2>/dev/null || echo "（/boot/efi 無し→BIOS起動かも。診断を参照）"

# 現状の記録
lsblk -f | tee "$HOME/lsblk-before.txt"
sudo efibootmgr -v | tee "$HOME/efibootmgr-before.txt"
```

✅ `sda-gpt-before.bin` を **USBメモリなど別の場所にもコピー**しておく。
✅ 加えて **Windowsインストール用USB** と **Ubuntuライブ用USB** を手元に用意。

---

## フェーズ1 — 空き領域を作る（Windows 側で、安全）

1. **Windows を起動** →「ディスクの管理」を開く。
2. **C:（sda3 相当）を右クリック →「ボリュームの縮小」**。
3. 「縮小する領域のサイズ」に **600**（MB）と入力 → 縮小。
4. C: の右に **「未割り当て」約600MB** ができればOK。シャットダウン。

> ここではまだパーティションを新規作成しません（Ubuntu ライブUSBで作る方が安全）。

---

## フェーズ2 — 新ESP(sda6) を作る 🔴（Ubuntu ライブUSBで起動して実行）

**Ubuntu ライブUSBで起動**（「Try Ubuntu」）→ GParted を起動:

1. 右上で **`/dev/sda`** を選択。
2. **unallocated（未割り当て 約600MiB）** を右クリック → **New**。
   - New size: **512**（MiB）
   - File system: **fat32**
   - Label: `UBUNTU_EFI`
   - → Add
3. 左上の **緑チェック（Apply All Operations）** → 適用。🔴
4. できたパーティションを右クリック → **Manage Flags** → **`esp`** にチェック（`boot`も自動で付く）。
5. その番号を確認（GParted の Partition 列）。**`/dev/sda6` の想定**。違う番号ならメモ。

✅ 新ESPが **fat32 / フラグ `boot, esp`** になっていること。番号確認（以後 `sda6` は実際の番号に読み替え）。

ライブUSBを終了し、**通常のUbuntuで起動**してフェーズ3へ。

---

## フェーズ3 — GRUB を sda6 に移す 🔴（インストール済みUbuntuで実行）

### 3-1. 新ESPを確認して UUID を取得
```bash
lsblk -f                       # 512Mのvfat(UBUNTU_EFI)が sda6 か確認
sudo blkid /dev/sda6           # 例: UUID="1234-ABCD" を控える（←これが新ESPのUUID）
```
✅ `sda6` が目的の新ESP（vfat, ラベル UBUNTU_EFI）であること。**番号を取り違えないこと。**

### 3-2. 現在の /boot/efi の UUID を確認
```bash
findmnt /boot/efi              # 現在のESP(=実際のSOURCE。sda2ではない)とUUIDを確認
grep -n 'boot/efi' /etc/fstab  # fstab の該当行を確認
```

### 3-3. /etc/fstab を編集して /boot/efi を sda6 に向け替える 🔴
```bash
sudo cp /etc/fstab /etc/fstab.bak     # バックアップ
sudo nano /etc/fstab
```
`/boot/efi` の行の **UUID を、3-1で控えた sda6 の UUID に書き換える**。行の形は例:
```
UUID=1234-ABCD  /boot/efi  vfat  umask=0077  0  1
```
保存（nano は Ctrl+O → Enter → Ctrl+X）。

### 3-4. 新ESPをマウントし直す
```bash
sudo umount /boot/efi
sudo mount -a
findmnt /boot/efi              # ✅ SOURCE が /dev/sda6 になっていること（超重要）
```
> ✅ ここで `/dev/sda6` になっていなければ **先に進まない**。fstab を見直す。

### 3-5. GRUB を新ESPへインストール
```bash
sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi \
     --bootloader-id=ubuntu --recheck
sudo update-grub
```
Secure Boot 有効で弾かれた場合のみ:
```bash
sudo apt install --reinstall grub-efi-amd64-signed shim-signed
sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=ubuntu --recheck
sudo update-grub
```

### 3-6. 確認
```bash
ls /boot/efi/EFI               # ✅ 'ubuntu' がある（新ESP側）
sudo efibootmgr -v             # ✅ sda6 の \EFI\ubuntu\... を指す 'ubuntu' エントリがある
```
`ubuntu` エントリが**2つ**（古い sda2 用と新 sda6 用）ある場合、古い方は後で消せる（任意）。

---

## フェーズ4 — 再起動して両方テスト

1. 再起動 → **Ubuntu が起動**するか（新ESPのGRUB経由）。✅
2. 再起動 → **Windows も起動**するか（ローダーは sda2 に残っている）。✅

両方OKなら **分離完了**。`sda2` の中の古い `EFI/ubuntu` は残してOK（不安なら触らない）。

---

## フェーズ5 — VMware で Windows に触れずに Ubuntu をVM起動

VMware Pro（管理者実行）→ 新規VM → Custom →「後でOSをインストール」→ Linux/Ubuntu →
Firmware **UEFI** → ディスクで **Use a physical disk** → `/dev/sda` 相当の PhysicalDrive →
**Use individual partitions** で:

- ✅ `sda4`（Ubuntu root）
- ✅ `sda6`（新ESP。UEFIで分離した場合）
- ⬜ 現在のESP（Windowsが使う FAT32。診断で特定）… **外す**
- ⬜ `sda1 / sda2 / sda3 / sda5`（Windows系・NTFS・回復）… **外す**

起動しなければ VM の Secure Boot をオフ。詳細は `VMWARE-RAW-DISK.md`。

---

## 🔴 守ること / 困った時

- VM 起動中は、その Ubuntu(sda4)と sda6 を **Windows から同時に使わない**。
- Windows が起動しなくなったら: Windows USB →「コンピューターを修復」→ コマンドプロンプト →
  `bootrec /fixboot` / `bootrec /rebuildbcd`（sda2 は触っていないので通常は無事）。
- Ubuntu が起動しなくなったら: ライブUSBで chroot して grub 修復（`CREATE-UBUNTU-ESP.md` 末尾）。
- パーティション表を壊したら: `sudo sgdisk --load-backup="$HOME/sda-gpt-before.bin" /dev/sda` 🔴（最終手段）。

---

**次の一手**: まずフェーズ0（読み取り中心・安全）を実行して、`lsblk -f` の出力を貼ってください。
sda6 の実番号と各UUIDを埋めた「最終版」にできます。フェーズ1以降の🔴は、その確認後に進めれば安全です。
