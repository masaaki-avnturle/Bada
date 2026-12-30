# Ubuntu 専用 ESP を作る 完全手順
### — 共有ESP(`sda2`) から Ubuntu のブートローダーを分離する

**目的**: いま `sda2` に Windows と同居している Ubuntu の GRUB を、**Ubuntu 専用の新しい ESP** に移し、
Ubuntu を独立したブートローダーで起動できるようにする。これにより
(1) 実機のデュアルブートでローダーが分離し、
(2) VMware 物理ディスクVMで **Windows の `sda2` に一切触れずに** Ubuntu を VM 起動できる。

> 🔴 = データを壊し得る操作。該当行は、バックアップ後・デバイス名を確認してからのみ実行。
> ✅ = 次へ進む前の確認ポイント。
> `/dev/sdaN` の **N は仮**です。必ず `lsblk` / `blkid` で**自分の番号を確認**してから実行してください。

---

## ★ あなたの構成（今回のケース）と対応表

いただいた情報に基づく現状（**sda2 は NTFS と判明＝ESPではない**ため要確認）:

| パーティション | 用途（要確認） | この手順での扱い |
|---|---|---|
| `sda1` | Windows が使用。★**UEFIならここがESP(FAT32)の可能性** | 診断で確定 |
| `sda2` | **NTFS**（ESPではない）。System Reserved / 回復 / データ等 | **触らない** |
| `sda3` | Windows 11 本体（C: 相当） | 空き作成の候補 |
| `sda4` | **Ubuntu /（ルート, ext4）** | VMware で渡す／GRUB更新元 |
| `sda5` | 回復パーティション | **触らない** |
| `sda6`（新規予定） | Ubuntu 専用ESP（**UEFIの場合のみ**） | 診断後に判断 |

- **物理の並びは既に「Windows(sda1〜3) → Ubuntu(sda4)」** なので、「Windows先頭・Ubuntu後方」は**達成済み**。
  残る目的は (A) ブートローダーの分離と (B) VMware 起動の2点。
- ⛔ **重要**: `sda2` が NTFS なので ESP ではありません。いまは
  **(a) UEFIで ESP が別の場所（例 sda1）** か **(b) レガシーBIOS/MBR で ESP が無い** かが未確定です。
  **この違いで分離手順が全く変わる**ため、この文書（＝UEFIで専用ESPを作る手順）を使えるのは **(a) UEFI の場合だけ**です。

> ⚠️ 先に必ず確定（Ubuntu で実行・読み取りのみ）:
> ```bash
> ls /sys/firmware/efi >/dev/null 2>&1 && echo "UEFI起動です" || echo "レガシーBIOS起動です"
> lsblk -f            # 各パーティションの FSTYPE（vfat=ESP候補 / ntfs=Windows / ext4=Ubuntu）
> sudo efibootmgr -v  # UEFIなら各OSのブートエントリ
> ```
> - 「UEFI起動です」＋ どこかに **vfat** のESP → この文書の手順でOK（`sdaX`=新ESP、Ubuntu root=`sda4`）。
> - 「レガシーBIOS起動です」 → **この文書は使わない**。BIOS/MBR用の分離手順（GRUBをMBR/PBRに置く）に差し替えます。

確定後、本文の `sdaX`（新ESP）と Ubuntu root（=`sda4`）を実番号で読み替えてください。

---

## フェーズ0: 準備とバックアップ（絶対に省略しない）

### 0-1. 復旧メディアを用意
- **Windows のインストールUSB**（起動不能時の「スタートアップ修復 / bootrec」用）
- **Ubuntu のライブUSB**（chroot 修復・GParted 用）

### 0-2. バックアップ
- 重要データを外部ストレージへ。可能なら Windows はシステムイメージ、Ubuntu は Timeshift。
- **GPT パーティション表をバックアップ**（Ubuntu で。これは読み取り）:
  ```bash
  sudo apt install gdisk
  sudo sgdisk --backup=$HOME/sda-gpt-before.bin /dev/sda
  ```
  → `sda-gpt-before.bin` を **USB など別の場所にもコピー**。壊したらこれで表を復元できる。
- **共有ESPの中身を保存**（読み取り）:
  ```bash
  sudo mkdir -p $HOME/esp-backup
  sudo cp -a /boot/efi/EFI $HOME/esp-backup/
  ```

### 0-3. 現状を記録（読み取り）
```bash
lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT,LABEL,PARTUUID
sudo efibootmgr -v
sudo parted /dev/sda unit MiB print free
```
✅ `sda2` が `EFI System` で、`/boot/efi` にマウントされていることを確認。
✅ **空き領域（free space）が最低 512MiB 以上**あるか確認。無ければフェーズ1で作る。

---

## フェーズ1: 512MiB の空き領域を作る

ESP は**ディスク上のどこにあってもよい**（UEFIはGPTの種別GUIDで探すため）。空きを作る方法は2択。

### 方法1（推奨・Windows を縮小）
1. Windows を起動 →「ディスクの管理」→ **C: を右クリック →「ボリュームの縮小」** → 約 **600MB** 縮小。
2. 縮小してできた「未割り当て」はそのまま（後で Ubuntu 側から使う）。
   - Windows の NTFS を Windows 自身で縮小するのが最も安全。

### 方法2（Ubuntu のパーティションを縮小）
- マウント中のパーティションは縮小できないため、**Ubuntu ライブUSBで起動**し、**GParted** で
  Ubuntu root を少し縮小して末尾に 600MB の未割り当てを作る。🔴（ライブUSB必須）

✅ どちらでも「未割り当て 約512〜600MiB」が1つできていればOK。

---

## フェーズ2: 新しい ESP パーティションを作る 🔴

**ライブUSBで起動**してから行うのが安全（対象ディスクのパーティションが未マウントになる）。

### GParted（GUI・推奨）
1. GParted を起動 → 右上で **`/dev/sda`** を選択。
2. **unallocated（未割り当て）** を右クリック → **New**。
   - **New size**: 512（MiB）
   - **File system**: **fat32**
   - **Label**: `UBUNTU_EFI`（任意）
   - Add。
3. **緑のチェック（Apply）** を押して適用。🔴
4. 作成されたパーティションを右クリック → **Manage Flags** → **`esp`** にチェック
   （自動で `boot` も付き、GPT 種別が「EFI System」になる）。
5. その新パーティションの**番号を確認**（例: `/dev/sda6`）。GParted の「Partition」列に出る。

✅ 新ESPが **fat32 / フラグ esp,boot** になっていることを確認。番号をメモ（以後 `sdaX` と書く）。

### もしくは CLI（上級者向け）
```bash
sudo parted /dev/sda unit MiB print free        # 空きの開始/終了を確認
sudo parted /dev/sda mkpart UBUNTU_EFI fat32 <開始MiB> <終了MiB>   # 🔴
sudo parted /dev/sda set <X> esp on             # 🔴 X=新パーティション番号
sudo mkfs.fat -F32 -n UBUNTU_EFI /dev/sdaX      # 🔴 デバイス名を必ず確認
```

---

## フェーズ3: Ubuntu の GRUB を新ESPへ移す 🔴

ここは**インストール済みの Ubuntu を通常起動して**行います（ライブUSBからなら末尾の「chroot補足」参照）。

### 3-1. 新ESPを確認
```bash
lsblk -f                      # 新ESP(sdaX)が vfat で、ラベル UBUNTU_EFI か確認
sudo blkid /dev/sdaX          # UUID を控える（例: 1234-ABCD）
```
✅ `sdaX` が目的の新ESPで間違いないこと。**ここを取り違えると別パーティションを壊します。**

### 3-2. `/boot/efi` を新ESPに切り替える
現在 `/boot/efi` は共有ESP(sda2)。これを新ESPに向け直すと、以後のGRUB更新が新ESPに書かれる。
```bash
# fstab をバックアップ
sudo cp /etc/fstab /etc/fstab.bak

# 現在の /boot/efi 行を確認
grep -n 'boot/efi' /etc/fstab
```
エディタで `/etc/fstab` を開き、`/boot/efi` の行の **UUID を新ESP(sdaX)のUUID**に書き換える。🔴
例（左が旧、右に直す）:
```
# 旧: UUID=AAAA-AAAA  /boot/efi  vfat  umask=0077  0  1
UUID=1234-ABCD  /boot/efi  vfat  umask=0077  0  1
```
反映:
```bash
sudo umount /boot/efi            # 旧ESPを外す
sudo mount -a                    # 新ESPが /boot/efi にマウントされる
findmnt /boot/efi                # ✅ SOURCE が /dev/sdaX になっていること
```

### 3-3. GRUB を新ESPへインストール
```bash
sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi \
     --bootloader-id=ubuntu --recheck          # 🔴
sudo update-grub
```
Secure Boot を使っている場合（弾かれたら）署名入りを入れ直す:
```bash
sudo apt install --reinstall grub-efi-amd64-signed shim-signed
sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=ubuntu --recheck
sudo update-grub
```

### 3-4. 確認
```bash
ls /boot/efi/EFI                 # ✅ ubuntu フォルダがある（Microsoft は無くてよい）
sudo efibootmgr -v               # ✅ 新ESP(sdaX)を指す ubuntu エントリがある
```
必要ならブート順を調整（番号は自分の環境に合わせる）:
```bash
sudo efibootmgr -o <Windowsの番号>,<ubuntuの番号>   # 🔴 例: Windows先頭→ubuntu
```

---

## フェーズ4: 再起動して両方テスト

1. 再起動。GRUB（新ESP）が出て Ubuntu が起動するか。✅
2. もう一度再起動し、**Windows も起動するか**（Windows のローダーは sda2 に残っているのでOKのはず）。✅
3. 両方OKなら分離完了。`sda2` 内の古い `EFI/ubuntu` は**残してもよい**（不安なら触らない）。
   消すのは全て正常動作を確認した後で十分。

---

## フェーズ5: VMware で使う（Windows に触れずに）

VMware の新規VMウィザード ステップ13（Use individual partitions）で:
- ✅ **Ubuntu の root パーティション**
- ✅ **新ESP（sdaX）**
- ⬜ **sda2（Windowsの共有ESP）は外す**
- ⬜ **Windows 本体のパーティションは外す**

Firmware は **UEFI**、起動しなければ Secure Boot をオフ。詳細は `VMWARE-RAW-DISK.md`。

---

## うまくいかない時（ロールバック）

- **Ubuntu が起動しない**: Ubuntu ライブUSBで起動し chroot して GRUB を入れ直す（下記）。
  最悪、`/etc/fstab` の `/boot/efi` を元の sda2 UUID に戻し、sda2 に grub-install で復帰できる。
- **Windows が起動しない**: Windows インストールUSB →「コンピューターを修復」→ コマンドプロンプト:
  ```
  bootrec /fixboot
  bootrec /rebuildbcd
  ```
  （sda2 の Windows ローダーは触っていないので通常は無事）
- **パーティション表を壊した**: フェーズ0で取った `sda-gpt-before.bin` で復元:
  ```bash
  sudo sgdisk --load-backup=$HOME/sda-gpt-before.bin /dev/sda   # 🔴 最終手段
  ```

### chroot で GRUB 修復（ライブUSBから）
```bash
sudo mount /dev/sda<ubuntu-root> /mnt
sudo mount /dev/sdaX /mnt/boot/efi          # 新ESP
for d in dev proc sys run; do sudo mount --bind /$d /mnt/$d; done
sudo chroot /mnt
grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=ubuntu --recheck
update-grub
exit
```

---

## この手順を「あなたの実番号」に確定するには

`lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT,LABEL` と `sudo efibootmgr -v` の出力を貼ってください。
`sdaX`（新ESPを作る場所）、Ubuntu root の番号、Windows/ubuntu の各ブートエントリ番号を**実値で埋めた版**にします。
