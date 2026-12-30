# System Commander XP — 実機セットアップ手順書

Windows と Ubuntu を **Windows 先頭・Ubuntu 後方**、かつ **それぞれ独立したブートローダー**
（＝Windows10 時代のような分離構成）で使うための手順書です。

設計シミュレータ（安全・実機を変更しない）はこちら:
**https://claude.ai/artifact/UjoLYaAN1fe69gzNm2adQF**

---

## ⚠️ 最初に必ず読む（安全のために）

- ブートローダーやパーティションテーブルの変更は、**失敗すると起動不能・全データ消失**になります。
- **作業前に必ず全バックアップ**を取り、**Windows と Ubuntu の両方の回復USB/インストールUSB**を用意してください。
- この手順書の中で、**データを壊し得るコマンドには 🔴 を付けています**。
  🔴 の行は、意味を理解し、バックアップを取ってからのみ実行してください。
- 「パーティションの上限を書き換える」ことはできません（MBR の 4 区画はハード仕様）。
  上限が足りないときは **拡張＋論理** か **GPT** を使います。詳細はシミュレータの「知っておくべき事実」参照。

---

## ステップ 0 — まず現状を診断する（読み取りのみ・安全）

Ubuntu のターミナルで、このフォルダに入って実行します:

```bash
bash diagnose.sh
```

出力の「1. 起動方式」で、あなたが **UEFI** か **レガシーBIOS(MBR)** かが分かります。
出力を全部コピーして貼っていただければ、あなた専用の手順に詰めます。

- `★ UEFI で起動しています` → 下の **【UEFI の場合】** へ（Windows 11 はほぼこれ）
- `★ レガシー BIOS（MBR）` → 下の **【MBR の場合】** へ

---

## 【UEFI の場合】（Windows 11 はほぼ確実にこちら）

UEFI では各OSのローダーが **1つの ESP（EFIシステムパーティション）内に別フォルダ**
（`\EFI\Microsoft\`, `\EFI\ubuntu\`）で入ります。これは**故障ではなく正しい設計**です。
「分離」するには次の 2 通りがあります。

### 方法A（推奨・いちばん安全で可逆）: rEFInd で独立した起動メニューにする

GRUB が Windows を巻き込む形をやめ、**rEFInd** が各OSを自動検出して
独立したグラフィカルな起動メニューを出します。パーティションは触りません。

```bash
sudo apt update
sudo apt install refind        # インストール中「Install to ESP?」に Yes
```

- 再起動すると rEFInd のメニューが出て、Windows / Ubuntu を選べます。
- **元に戻す**のも簡単: `sudo apt remove refind` でブート順を戻せます（可逆）。
- Secure Boot が有効だと一手間要る場合あり → 診断出力を見て個別に案内します。

> これで「起動時に各OSを独立して選ぶ」目的はほぼ達成できます。
> パーティションを切り直す**危険な作業なしで済む**ので、まずこれを試すのが安全です。

### 方法B（本格的・分離を物理的に行う）: Ubuntu 専用の ESP を別に作る

Windows 用 ESP と Ubuntu 用 ESP を**物理的に分ける**構成です（シミュレータの
「Windows10風・UEFI分離」プリセットがこの形）。手間とリスクが上がるので、
**バックアップ必須・急がない場合のみ**。概略:

1. GParted 等で空き領域に **300MB 程度の FAT32 パーティション**を作り、
   `boot, esp` フラグを付ける（🔴 パーティション操作）。
2. そこへ Ubuntu の GRUB/shim を導入:
   ```bash
   # <X> は新しいESPのパーティション番号（例 /dev/nvme0n1p6）
   sudo mkdir -p /mnt/ubuntuEFI
   sudo mount /dev/nvme0n1pX /mnt/ubuntuEFI        # 🔴 デバイス名を必ず確認
   sudo grub-install --target=x86_64-efi \
        --efi-directory=/mnt/ubuntuEFI \
        --bootloader-id=ubuntu --recheck           # 🔴
   sudo update-grub
   ```
3. ファームウェアのブートメニュー（F12 等）か rEFInd で、
   Windows / Ubuntu の各 ESP を選んで起動。

> ⚠️ デバイス名（`/dev/nvme0n1pX`）を**一文字でも間違えると別パーティションを壊します**。
> 必ず `lsblk -f` で確認し、不安なら診断出力を貼ってから進めてください。

### 並び順（Windows 先頭・Ubuntu 後方）について

- UEFI では**物理的な並び順は起動に影響しません**（起動は NVRAM の BootOrder で決まる）。
  並び順を見た目どおりにしたいだけなら、ブート順の変更で十分です:
  ```bash
  sudo efibootmgr -v                 # 現在の順と各エントリ番号を確認（安全）
  sudo efibootmgr -o 0001,0003       # 🔴 Windowsを先頭にする等、番号は自分の環境に合わせる
  ```
- パーティションの物理順まで変えたい場合は方法B（切り直し）になります。

---

## 【MBR の場合】（レガシーBIOS / 昔の System Commander 式）

MBR では**基本パーティションは最大4個**。Windows を先頭基本、Ubuntu を後方基本に置き、
MBR のブートマネージャで選択します。

- ブートマネージャは **GRUB** か **rEFInd(BIOSモード)** を使います
  （本家 System Commander は現行の入手・サポートが難しいため）。
- 5個目が必要なら、1つを**拡張パーティション**にして中に**論理**を作ります。
- Ubuntu の GRUB を MBR に入れて Windows をチェインロード:
  ```bash
  sudo grub-install /dev/sda          # 🔴 ディスク全体の MBR を書き換える。デバイス確認必須
  sudo update-grub                    # Windows を自動検出してメニューに追加
  ```

> なお、実機の **Windows 11 は UEFI+GPT 必須**です。MBR 構成は Windows 7/10 以前、
> または BIOS 専用機での選択肢です。診断で UEFI と出たら【UEFI の場合】に従ってください。

---

## 困ったら

`bash diagnose.sh` の出力を丸ごと貼ってください。あなたのディスク番号・ESP・ブート順に
合わせた**具体的なコマンド**（🔴 の実行前チェック付き）に落とし込みます。

元に戻す手順（rEFInd 削除、ブート順復元、GRUB 再インストール）も併せて用意します。
