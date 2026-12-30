# Windows10方式（非ESPのFAT32ブート区画）＋ VMware raw ディスク

## なぜ Windows10 では raw で出来たのか（原理）

| | Windows10 で動いた構成 | 今の Windows11（共有ESP） |
|---|---|---|
| Ubuntuのブートローダー置き場 | **ESPではない FAT32**（種別=Microsoft基本データ＝“プライマリー”、ドライブ文字なし） | **共有ESP(ef00)** に Windows と同居 |
| Windows のロック | **しない**（ESPマークが無いため） | **する**（ESPは常にロック） |
| VMware raw で選択 | ✅ 掴める | ❌「指定したパラメータが1つ無効」 |

つまり **「FAT32 だが ESP ではない」ブート区画**を作れば、Windows はロックせず、
**VMware の raw ディスクで選択できる**——これが Win10 で成立していた理由です。
（ドライブ文字が無いのも正しく、ロックされない条件のひとつです）

---

## 手順（rawディスクで）

### ① Ubuntu 側：非ESPの FAT32 ブート区画を作る（Win10方式の再現）
同梱の `make-vmboot-fat.sh`（種別 **0700=Microsoft基本データ**／FAT32／GRUBをリムーバブル導入）:
```bash
sudo bash make-vmboot-fat.sh            # まず確認（ドライラン）
sudo bash make-vmboot-fat.sh --apply    # 実行（既存ESP・Windowsには触れない・追加のみ）
```
- 出来るもの: `PARTLABEL=VMBOOT_ubuntu` の FAT32区画。**ESPマーク無し＝Windowsがロックしない**。
- 中には `\EFI\BOOT\BOOTX64.EFI`(GRUB) ＋ ルートを指す grub.cfg が入ります。
- 区画名の確認: `lsblk -o NAME,FSTYPE,PARTLABEL,PARTTYPENAME`

> ※ Windows の「ディスクの管理」で、この区画に**ドライブ文字が付いていたら削除**（Win10同様、文字なしが条件）。

### ② VMware（管理者として実行）：raw で“非ESPのFAT32 ＋ ext4 root”だけ選ぶ
1. VMware を**右クリック→管理者として実行**。
2. 新規VM → Linux/Ubuntu(64bit)。**Firmware=UEFI、Secure Boot オフ**。
3. ディスクで **Use a physical disk → Use individual partitions**。
4. チェックするのは **ext4 の root** と **FAT32 の VMBOOT_ubuntu** の**2つだけ**。
   **ESP(「efi」表示/ef00)は絶対にチェックしない**（←これが従来のエラー原因）。
5. 起動 → VMファームウェアが FAT32 の `\EFI\BOOT\BOOTX64.EFI`(GRUB) を実行 → root の Ubuntu が起動。

これで **Win10 と同じく、Ubuntu は独立ブートローダー**で、**raw ディスク**でVM起動できます（ライブ）。

---

## ウィザードがそれでもエラーなら（ウィザードを使わない raw）

稀に、システムディスクでは VMware の“individual partitions ウィザード”自体が
弾くことがあります。その場合は**ウィザードを使わず**、Ubuntu側で raw 定義を直接生成します
（`vmware-rawmap.sh`）。**非ESPのFAT32と ext4 を別々の .vmdk** にして、VMに2台の既存ディスクとして足します。

```bash
# VMBOOTのFAT32区画（例 /dev/sda6）と root(例 /dev/sda4) のデバイス名を lsblk で確認してから:
sudo bash vmware-rawmap.sh --part /dev/sda6 --name ubuntu-boot --out /tmp/out   # FAT32ブート
sudo bash vmware-rawmap.sh --part /dev/sda4 --name ubuntu-root --out /tmp/out   # ext4 root
```
- VMware: 新規VM(UEFI) → 「Use an existing virtual disk」で **ubuntu-boot.vmdk を先に**、次に ubuntu-root.vmdk を追加。
- 起動順はブート側(ubuntu-boot)を先頭に。→ GRUB が root を UUID で見つけて起動。
- マップするのは各区画のセクタ範囲だけなので **Windows領域には物理的に触れません**。
- まず `--access RDONLY` で生成して起動確認 → OKなら RW で作り直すのが安全。

> それでも VMware がディスクを開けない（Windowsのロック）なら、`export-ubuntu-vmdk.sh`（コピー運用）か
> `VIRTUALBOX-SAME-DISK.md`（VirtualBoxでライブraw）に切り替えるのが確実です。
