# VMware Workstation Pro 17 で実ディスクの Ubuntu を起動する（クラッシュ回避版）

## クラッシュの原因と正しい方針

- ❌ 私が自作した「ディスク全体を登録する .vmdk」は、Windows領域まで含むため
  起動中Windowsと競合して**クラッシュ**しました。
- ✅ 正解は **VMware純正の「Use a physical disk → Use individual partitions」** に任せること。
  VMwareが正しい記述子を自動生成し、**選んだ区画だけ**を見せます（Windows領域に触れない）。
- ❗ **ESP(EFI区画)をraw対象に含めると "physical drive already in use" で失敗**します
  （Windowsがその区画への書込を拒否するため）。→ **ESPは絶対に含めない**。

## 事前チェック（Windows側）

1. **高速スタートアップ/休止をオフ**（コントロールパネル→電源→「高速スタートアップを有効にする」のチェックを外す。`powercfg /h off` でも可）。これをしないとファイルシステムがダーティで競合します。
2. **公開する区画のドライブ文字を削除**（ディスクの管理→対象区画→「ドライブ文字とパスの変更」→削除）。ホストがマウントしていると VMware が掴めません。
3. VMware は必ず**管理者として実行**。

## 事前準備（Ubuntu側・この一発で）

```bash
sudo bash setup-vmware-realdisk.sh            # 準備内容を表示（ドライラン）
sudo bash setup-vmware-realdisk.sh --apply    # ISO作成＋fstabにnofail付与
```
- 起動ヘルパーISO（SuperGrub2相当 `vmboot-helper.iso`）を作成。
- `/etc/fstab` の `/boot/efi`・swap に **`nofail`** を付与（渡さない区画で起動が止まらない）。
- どの区画を VMware で選ぶべきか（ext4 root 等）を表示。

## VMware 側の手順（純正ダイアログ）

1. VMware(管理者)→ **新規VM → Custom**。
2. Guest OS: Linux / Ubuntu 64-bit。
3. Firmware（Options→Advanced）: **UEFI**、**Secure Boot オフ**。
4. ディスク選択で **「Use a physical disk (for advanced users)」** を選ぶ。
   - Device: Ubuntu の入った **PhysicalDrive** を選択。
   - **「Use individual partitions」** を選ぶ。
5. パーティション一覧で、**Ubuntu の区画だけ**にチェック：
   - ✅ **ext4 の root**（必要なら /boot や /home も）
   - ✅ 作ってあれば **非ESPのFAT32 (VMBOOT_*)**
   - ❌ **EFI/ESP は絶対に外す**（←これを入れると失敗/クラッシュ）
   - ❌ Windows の NTFS・回復区画も外す
6. ディスクのバス種別は **SATA または IDE**（VMware公式: SCSIでの物理起動は非対応）。
7. 作成後、VM設定で **CD/DVD に `vmboot-helper.iso`** を追加し、**起動順をCD優先**。
8. ▶ 起動 → GRUBメニュー「1) 自動検出して起動」で実ディスクの Ubuntu が起動。
   - ゲストで区画が見えない時は GRUB で `ls`、または EFI メニュー（起動直後 ESC）。

## それでも起動しない/落ちる場合

- **ESPを外したか**を再確認（最頻出の原因）。
- Windowsの**高速スタートアップがオフ**か、対象区画に**ドライブ文字が無い**か。
- `/etc/fstab` に **`nofail`** が入っているか（swap と /boot/efi）。
- バスを **IDE** に変えてみる（UEFIで不可なら SATA）。
- VMware を**管理者**で起動しているか。

## 参考（出典）

- VMware Workstation Pro 17 公式: 物理ディスク使用時の制約（既存SCSIディスク/区画からの起動は非対応、
  多くの場合ゲストはVM外で起動不可）
  https://docs.vmware.com/en/VMware-Workstation-Pro/17/com.vmware.ws.using.doc/GUID-2A1F74A4-A5F3-4090-9A45-396D6D407CE5.html
- 実践ガイド（individual partitions / ESP・swapを外す / SuperGrub2で起動 / nofail）
  https://foivos.zakkak.net/tutorials/booting_raw_partition_in_vmware/
- ESPを含めると "physical drive already in use"（Windowsが書込拒否）: VMware Communities
  https://communities.vmware.com/t5/VMware-Workstation-Player/Error-while-powering-on-The-physical-drive-is-already-in-use/td-p/2864737
