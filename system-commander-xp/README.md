# System Commander XP — 実機セットアップ手順書

Windows と Ubuntu を **Windows 先頭・Ubuntu 後方**、かつ **それぞれ独立したブートローダー**
（＝Windows10 時代のような分離構成）で使うための手順書です。

> ⭐⭐ **一発でやるなら `sysco-setup.sh`**（全部入り・対話メニュー）:
> `sudo bash sysco-setup.sh` → メニューで [2]ISO作成 / [3]VMware用FAT32区画 / [4]ネイティブ分離 / [5]まとめて。
> 破壊的操作はドライラン→YES確認、自動バックアップ付き。個別スクリプトは下記。
さらに、**Windows 上の VMware Pro から実機の Ubuntu パーティションを VM として起動**する方法
（物理ディスクVM。複数 Linux 対応）も後半に収録しています。
→ VMware 物理ディスクVMの**詳細手順**は別紙 **`VMWARE-RAW-DISK.md`** を参照。
→ 共有ESP(sda1)から **Ubuntu 専用ESPを作って分離する完全手順**は別紙 **`CREATE-UBUNTU-ESP.md`** を参照。
→ あなたの実機向けの**コピペ実行用ランブック**は **`RUNBOOK-your-machine.md`**（UEFI確定・ESP=sda1）。
→ **複数の Linux** をそれぞれ分離＋VMware独立起動する一般手順は **`MULTI-LINUX.md`**。
→ ⭐ **実機のネイティブ起動でローダーを分離するスクリプト**は **`split-esp.sh`**（専用ESPを作成）。
   使い方: `sudo bash split-esp.sh`（まず確認）→ `sudo bash split-esp.sh --apply`（実行）。複数Linuxは各distroで実行。
→ ⭐ **VMware で使うための Win10式 FAT32(非ESP)ブート区画を作るスクリプト**は **`make-vmboot-fat.sh`**。
   ESPはWindowsがロックして渡せないため、VMwareにはこのFAT32区画＋Linux rootを渡します。
   使い方: `sudo bash make-vmboot-fat.sh`（確認）→ `--apply`（実行）。追加のみで既存は無変更。
→ ⭐ **VM起動ヘルパー ISO（Super GRUB2 相当）**: `vmboot-iso/`（GRUBメニュー）＋ `build-vmboot-iso.sh`（ビルド）。
   VMに CD として接続し、渡した Linux root(ext4) を自動検出して起動（ESP不要・BIOS/UEFI両対応）。
→ ⭐ **「指定したパラメータの1つが無効です」で raw が全部ダメなとき**: `export-ubuntu-vmdk.sh`。
   root を vmdk に書き出して VM で起動（rawマッピング不要＝エラーが出ない）。1台ディスク構成の確実な代替（ただしコピー）。
→ ⭐⭐ **1台のディスクのまま、同じ Ubuntu をネイティブ＋VM 両方でライブ運用**する方法は **`VIRTUALBOX-SAME-DISK.md`**。
   VMwareではなく **VirtualBox** の raw ディスク（システムディスク上の特定パーティションにアクセス可）を使います。
→ ⭐⭐⭐ **実ディスクのパーティションを“登録”する raw .vmdk**: `make-raw-fulldisk.sh`。
   実ディスクのGPTを複製登録し、Ubuntu区画のみ公開・Windows領域はゼロ保護。
   これで**ゲスト(GRUB)で区画一覧 (hd0,gpt1..) が表示され**、Ubuntuが認識・起動できる（1区画だけでは不可）。
→ ⭐ **VMware定義ファイル(.vmx)を生成**: `make-vmx.sh`。raw .vmdk とヘルパーISOを参照し、
   UEFI・SecureBootオフ・CD優先済みの `Ubuntu-RealDisk.vmx` を出力。VMware(管理者)で開くだけ。
→ ⚛ **Bada アプリ（単一HTML・オフライン）**: `bada-sysco.html`（bada://sysco）。lsblkを貼ると区画を自動検出し、
   実ディスクVM化の各方式を「量子重ね合わせ」で評価→あなたの区画に合わせた **スクリプトを自動生成**。合い言葉「バダ、起動」対応。
→ 🪢 **Bada Penrose Studio（単一HTML・オフライン）**: `bada-penrose-studio.html`（bada://penrose）。
   区画と方式を **ペンローズ図式（テンソルネットワーク）** で結線→「縮約」すると方式が収束し、実ディスク起動スクリプトを生成。`Bada::Penrose` の系統（描画→計算→コード生成）。
→ 🌈 **Bada Boot Center / Bifröst ランチャー（単一HTML・オフライン）**: `bada-boot-center.html`（bada://）。
   上記3アプリ（sysco・penrose・patchguarde）を**一本に結合**。`bada://` アドレスバー・タブ・タイル・合い言葉で切替。各アプリは Blob の iframe で隔離起動（JS衝突なし・完全オフライン）。
→ 📦 **配布パッケージ（APK / Windows / Ubuntu / HTML）**: [`app/`](app/) + ワークフロー `badabootcenter-app-build.yml`。
   本体 `bada-boot-center.html` を、Android APK・Windows EXE(NSIS/ポータブル)・Ubuntu AppImage/deb に同梱。`badabootcenter-v*` タグ push か Actions の `workflow_dispatch` でビルド→Release添付。詳細 [`app/README.md`](app/README.md)。
→ 🛡 **BadaPatchGuarde（単一HTML・オフライン）**: `bada-patchguarde.html`（bada://patchguarde）。
   VMware17「パラメータが無効」の**原因条件を自動除去**（ESP除外・ドライブ文字解除・高速スタートアップ無効・管理者・SATA・非マウント）し、生成束を**量子暗号（Jones鍵AEAD+Bell/QKD, zone.bada の実体）で封緘・検証**（改ざんガード）。VMware/Windows は無改変。
→ 🛡 **全自動セットアップ**: `bada-patchguarde-setup.sh`。区画自動検出→`bada-winprep.ps1`（Windows自動準備）＋方式別スクリプト＋ヘルパーISOを生成し、束を同じJones鍵で封緘（`bundle.sealed.json`）。`--apply` で fstab nofail も付与（バックアップ有）。`--mode auto|vbox|vmware|copy`。
→ 🚀 **総合一発ランチャー**: `setup-vm.sh`。`--mode vmware|raw|copy|vbox` を選ぶだけ。
   **VMware Pro 17 で実ディスク起動は `--mode vmware`**（純正 individual partitions＝クラッシュ回避。詳細 `VMWARE-PRO17-REALDISK.md`）。
→ 🟢 **VMware Pro 17 実ディスク準備一発**: `setup-vmware-realdisk.sh`。ISO作成＋fstab nofail＋選ぶ区画の提示。
   自作vmdkは使わず VMware純正ダイアログに任せる（ESPを外す／高速スタートアップOFF／管理者実行／SATA）。
→ 🚀 **実ディスク・ライブ（VirtualBox raw）一式を生成**: `make-vbox-rawdisk.sh`。公開パーティション番号を自動検出し、
   Windowsで実行する `vbox-create-rawdisk.bat` と手順を出力。Windows/ESPは自動保護、同じUbuntuを実ディスクのまま両用。
→ ✅ **クラッシュしない一発（コピー方式）**: `all-in-one-copy.sh`。
   起動中Windowsのシステムディスクを raw で触るとクラッシュするため、root区画を vmdk にコピーして
   VM化（実ディスク非接触＝安全）。`--apply --force`。※コピーなので非ライブ。
→ ⭐⭐⭐ **一発（Win10方式＋VMware raw を一気通貫／※生きた1台ディスクはクラッシュ注意）**: `all-in-one-raw.sh`。
   `sudo bash all-in-one-raw.sh`（ドライラン）→ `--apply`（実行）→ `--apply --rw`（ライブ）。
   診断→非ESP FAT32作成→raw .vmdk生成→ISO→fstab調整→VMware手順表示、を1コマンドで。
→ ⭐⭐ **Windows10方式（非ESPのFAT32）＋VMware raw** の決定版は **`WIN10-STYLE-RAW.md`**。
   Ubuntuのブートローダーを「ESPでないFAT32(基本データ/ドライブ文字なし)」に置けばWindowsがロックせずrawで掴めます。
→ ⭐⭐ **VMwareの“失敗するウィザード”を回避**: `vmware-rawmap.sh`。Ubuntu側で「Ubuntu区画だけを指す
   VMware用 raw .vmdk」を生成し、VMに「既存ディスク」として読み込ませる（Windows領域には物理的に触れない安全設計）。
   `--nofail`でfstab調整、`--iso`でヘルパーISOも同時生成。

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

---

## 【応用】Windows の VMware Pro から「実機の Ubuntu パーティション」を起動する

「裏にネイティブ導入した Ubuntu（実パーティション）」を、「表の Windows」上の
VMware Workstation Pro から **そのまま VM として起動**したい——これは VMware の
**物理ディスク（raw / physical disk）VM** 機能で実現できます。デュアルブートは維持したまま、
Windows にいるときは VM として、再起動すればネイティブとして、同じ Ubuntu を使えます。
複数の Linux も同じ方式で増やせます。

### 前提・準備

- **VMware Workstation Pro**（現在、個人利用は無料。Broadcom アカウントでダウンロード）。
  無料の *Player* では物理ディスク指定が扱いにくいので **Pro** を使います。
- VMware は必ず **「管理者として実行」**（物理ディスクへアクセスするため）。
- 対象の Linux パーティションは、**Windows 側でマウント/使用していない**こと。
- まず `diagnose.sh` の出力で、**UEFI/GPT か BIOS/MBR か**、**ESP とUbuntuのパーティション番号**を確認。

### 🔴 最重要の安全ルール（データ破損を防ぐ）

- **ホスト(Windows)とゲスト(VM)から同じ生パーティションに同時書き込みしない**こと。
  同時マウント＝ファイルシステム破損の典型。VM を起動する間は、その Linux パーティションを
  Windows でマウントしない。
- Windows のパーティションを VM に渡さない（渡すと Windows 側を壊し得る）。
- 事前に重要データをバックアップ。物理ディスクVMはスナップショット機能に制限があります。

### 手順（ご希望の「パーティションにチェック」はここ）

1. VMware Pro を**管理者として実行** → **新規仮想マシン** → **カスタム（詳細）**。
2. 「**後でOSをインストール**」を選択。
3. ディスク選択で「**物理ディスクを使用（Use a physical disk / 上級者向け）**」。
4. 対象の **PhysicalDrive**（Ubuntu が入っている実ディスク）を選ぶ。
5. 「**個々のパーティションを使用（Use individual partitions）**」を選ぶと**パーティション一覧**が出る。
   ここで **Ubuntu のルートパーティションにチェック**を入れる。← ご希望の操作はこれです。
   - **UEFI 環境なら、ESP（EFI System Partition）にも必ずチェック**。でないと起動できません。
   - `/boot` を別パーティションにしている場合はそれもチェック。
   - **Windows のパーティションはチェックしない**。
6. VM 設定 → **Options → Advanced → Firmware type** を、実機と同じ **UEFI**（実機がUEFIなら）に設定。
   起動しない場合は **Secure Boot をオフ**にして再試行。
7. 起動すると、VM のファームウェア → ESP の GRUB → Ubuntu が VM 内で立ち上がります。

### 複数の Linux を同じやり方で使う

- Linux ごとにパーティションが分かれているなら、**別々の物理ディスクVM**を作り、
  それぞれで対応パーティション（＋ESP）にチェックを入れます。
- もしくは 1 つの VM に複数の Linux パーティションをチェックし、**GRUB のメニュー**から選ぶ形にもできます。
- 各 Linux が独立 ESP か共有 ESP かは構成次第。上のシミュレータで事前に配置を設計しておくと安全です。

### よくあるハマりどころ

- **起動しない / 黒画面**: Firmware type（UEFI/BIOS）が実機と不一致、または ESP 未チェックが大半。
- **Secure Boot で弾かれる**: VM 側の Secure Boot をオフ。
- **ブートディスク上の個別パーティションが選べない/警告**: 対象パーティションを Windows で
  オフライン（ディスクの管理）にし、VMware を管理者実行。
- **ハードウェア差**: 同じ Linux をネイティブと VM の両方で起動すると、initramfs・NIC名・GPU 周りで
  差が出ることあり。多くは問題ありませんが、気になれば VM 用に別プロファイルを用意します。

> この方式は**実機のデュアルブートと両立**します。System Commander XP シミュレータで
> 「Windows 先頭・Ubuntu 後方・分離/共有ESP」を設計 → 実機をその構成に → さらに Windows からは
> VMware でその Ubuntu を VM 起動、という流れにできます。

---

## 困ったら

`bash diagnose.sh` の出力を丸ごと貼ってください。あなたのディスク番号・ESP・ブート順・
（VMware 用には）どのパーティションにチェックを入れるべきかまで、**具体的なコマンド/手順**
（🔴 の実行前チェック付き）に落とし込みます。

元に戻す手順（rEFInd 削除、ブート順復元、GRUB 再インストール、物理ディスクVMの削除）も
併せて用意します。
