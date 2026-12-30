# VMware Pro 物理ディスクVM 詳細手順
### — 実機ネイティブの Ubuntu / 複数 Linux を Windows から VM 起動する

実機のパーティションに**ネイティブインストールした Linux** を、Windows 上の
VMware Workstation Pro から **そのまま VM として起動**する手順です。
デュアルブート（再起動してネイティブ起動）と**併用できます**。

> 関連: 実機の分離構成の設計は `README.md` と設計シミュレータ
> https://claude.ai/artifact/UjoLYaAN1fe69gzNm2adQF を参照。

---

## ★ あなたの現状（確定）: UEFI / 共有ESP = `sda1`

- 起動方式は **UEFI**。efibootmgr の `Windows Boot Manager … HD(1,GPT,…)` により **ESP = `sda1`**（FAT32）。
- `sda1` の中に `\EFI\Microsoft\`（Windows）と `\EFI\ubuntu\`（GRUB）が**両方**入った**共有ESP**。
- `sda2` は **NTFS**（Windows 回復/予約）で ESP ではありません。
- **この `sda1` は Windows の起動にも使う生きたESP**なので、VMware では下表の判断になります:

| 進め方 | 安全度 | 内容 |
|---|---|---|
| **推奨: 先に Ubuntu 専用ESP(sda6)を作る** | ◎ | 新しい小さなESPを作って Ubuntu のGRUBをそこへ。VMには *Ubuntu root(sda4) + 新ESP(sda6)* だけ渡し、**sda1 には触れない**。実機の「分離」目的も同時に達成。→ `RUNBOOK-your-machine.md` |
| 急ぎの検証: sda1 のまま渡す | △ | VMに *sda4 + sda1* を渡す。動くが、**VM内で `grub-install`/`update-grub` を実行しない**こと（共有ESPに書くと Windows 起動を壊す恐れ）。 |

→ **結論: まず「Ubuntu 専用ESPの分離」をしてから VMware 運用に進むのが安全**です。
手順は下の『付録: Ubuntu 専用ESPを作る』と `README.md`【方法B】を参照。
正確なパーティション番号を決めるため、Ubuntu で次を実行して結果を貼ってください（読み取りのみ）:

```bash
lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT,LABEL
sudo efibootmgr -v
```

---

## 0. 全体像（どう動くか）

```
   ┌─────────── 1台の物理ディスク (例: NVMe) ───────────┐
   │ ESP(Win) │ Windows │ 回復 │ ESP(Ubuntu) │ Ubuntu / │ swap │
   └──────────────────────────────────────────────────────┘
        ▲                         ▲            ▲
        │ Windows が使用           └── VMに渡す ──┘（この2つだけチェック）
   （VMには絶対渡さない）
```

- VMware の「物理ディスク（raw disk）」機能で、**特定パーティションだけ**を VM に見せます。
- VM は自分のEFIファームウェア → **渡した ESP の GRUB** → Ubuntu を起動します。
- **Windows のパーティションと Windows の ESP は VM に渡しません**（渡すと Windows を壊し得る）。

### いちばん安全な前提条件（強く推奨）

| 状況 | 安全度 | 備考 |
|---|---|---|
| **Ubuntu が別の物理ディスクにある** | ◎ 最も安全 | ディスク丸ごと渡せる。Windows と衝突しない。 |
| **Ubuntu が専用ESPを持つ**（分離構成） | ○ 安全 | VMに Ubuntu root + Ubuntu専用ESP だけ渡す。Windows の ESP に触れない。 |
| **Win と Ubuntu が ESP を共有**（現状の多く） | △ 要注意 | 生きた共有ESPをVMに渡すと Windows の起動を壊す危険。**読み取り運用**か、先に分離を推奨。 |

→ だから `README.md` の「ESP 分離」を先にやっておくと、この VMware 運用が安全になります。

---

## 1. 準備

### 1-1. ソフト
- **VMware Workstation Pro**（現在、**個人利用は無料**。Broadcom のサイトで無料アカウントを作りダウンロード）。
  - 無料の *VMware Workstation Player* では物理ディスク指定が扱いにくいので **Pro** を使う。
- VMware は必ず **「管理者として実行」**（右クリック →「管理者として実行」）。物理ディスクに触るのに必須。

### 1-2. 情報を確認（実機 Ubuntu 側で）
`diagnose.sh` の出力、または Ubuntu で:
```bash
lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT
```
ここで次を**メモ**しておく:
- Ubuntu の **ルート（/）パーティション番号**（例 `nvme0n1p5`）
- **ESP の番号**（`EFI System` と出る。Ubuntu専用ESPがあればそれ、無ければ共有ESP）
- `/boot` を別パーティションにしているならその番号も

### 1-3. Windows 側でパーティションの衝突を防ぐ
- ext4 等の Linux パーティションは Windows は通常マウントしないので放置でOK。
- 物理ディスクが **Windows のシステムディスクと同じ**場合、VMware が警告を出すことがある。
  その場合は「ディスクの管理」で**対象の Linux/ESP パーティションにドライブ文字が付いていない**ことを確認
  （付いていたら削除。※削除するのは「ドライブ文字」だけ。パーティション自体は消さない）。
- **BitLocker** を使っているなら、該当ディスクで一時的に扱いが変わることがある。まずバックアップ。

### 1-4. 🔴 バックアップ
- 重要データをバックアップ。物理ディスクVMは**スナップショット機能に制限**があり、やり直しが効きにくい。

---

## 2. VM を作る（ご希望の「パーティションにチェック」はステップ⑥）

1. VMware Workstation Pro を**管理者として実行**。
2. **File → New Virtual Machine**。
3. **Custom (advanced)** を選ぶ → Next。
4. Hardware compatibility は既定のまま → Next。
5. **I will install the operating system later（後でOSをインストール）** を選ぶ → Next。
6. Guest OS: **Linux** → Version で近いもの（例 **Ubuntu 64-bit**）→ Next。
7. VM名と保存先フォルダを決める（**VMの構成ファイル置き場**。実データはここには入らない）→ Next。
8. Firmware type の選択が出たら、**実機と同じものを選ぶ**:
   - 実機が UEFI（Windows 11 はほぼこれ）→ **UEFI**
   - （UEFI で Secure Boot の項目があれば、まずは**チェックを外す**＝無効が無難）
9. CPU・メモリを割り当て（例: 2〜4 vCPU / 4〜8GB）→ Next。
10. ネットワークは **NAT** → Next。I/O コントローラ、ディスクタイプは既定 → Next。
11. **Select a Disk** 画面で ★**「Use a physical disk (for advanced users)」** を選ぶ → Next。
12. **Select Physical Disk**:
    - **Device**: Ubuntu が入っている物理ディスク（`PhysicalDrive0` 等）を選ぶ。
      - ※番号の対応が不安なら、サイズや、Windowsの「ディスクの管理」のディスク番号で照合。
    - **Usage**: ★**「Use individual partitions（個々のパーティションを使用）」** を選ぶ → Next。
13. ★**ここがご希望の画面**。パーティション一覧が**チェックボックス付き**で出る。
    - ✅ **Ubuntu のルート（/）パーティション**にチェック
    - ✅ **ESP（EFI System）** にチェック（UEFIなら必須。無いと起動しない）
    - ✅ `/boot` が別なら それも
    - ⬜ **Windows のパーティションは外す**
    - ⬜ **Windows 用 ESP は外す**（Ubuntu専用ESPがある場合はそちらだけ入れる）
    - → Next。
14. 物理ディスク用の `.vmdk`（記述子ファイル）名を確認 → Next → Finish。

> この .vmdk は「このパーティションを使う」という**ポインタ**であって、データのコピーではありません。

---

## 3. 初回起動と、起動しないときの対処

1. VM を起動（Power on）。
2. うまくいけば GRUB メニュー → Ubuntu が VM 内で立ち上がります。

### 起動せず EFI 画面 / 黒画面になったら（UEFIで最も多い）
VMのEFIファームウェアが自動でローダーを見つけられない場合、手動で指定します。

- 起動直後に画面内をクリックして **Esc** を連打 → **Boot Manager / Boot Maintenance Manager** に入る。
- **Boot From File** → 渡した ESP（FS0: 等）→ `EFI` →
  - `ubuntu` → `shimx64.efi`（Secure Boot用）または `grubx64.efi` を選んで Enter。
- 起動できたら、Ubuntu 内で次を実行して**恒久的なブートエントリ**を追加:
  ```bash
  sudo apt install efibootmgr        # 入っていなければ
  sudo grub-install                   # VMのESPにエントリを作り直す
  sudo update-grub
  ```

### それでも起動しない時のチェック
- **Firmware type が実機と不一致**（BIOS/UEFI の取り違え）→ VM設定 → Options → Advanced で合わせる。
- **ESP を渡し忘れ** → VM設定でディスクを編集し ESP を追加、または作り直す。
- **Secure Boot が邪魔** → VM の Firmware 設定で Secure Boot を無効化。

### ★ 共有ESP(sda1)を渡すと「Ubuntuが起動せずハングする」場合（あなたの症状）

**原因**: `sda1` には **Windows Boot Manager と Ubuntu の GRUB が同居**しています。
VM を起動すると、UEFI は既定で **Windows Boot Manager（または `\EFI\BOOT\bootx64.efi`）を先に起動**しようとします。
ところが VM には **Windows 本体(sda3)を渡していない**ため、実機用の Windows を仮想環境で起動しようとして
**ハング／ブルースクリーン（INACCESSIBLE_BOOT_DEVICE 等）**になり、Ubuntu まで到達しません。

> つまり「チェックしたパーティションが悪い」より、**“同居ESPが先に Windows を起動してしまう”**のが主因です。
> また、もし **Windowsの本体(NTFS sda3)にチェックを入れている**なら、それも誤り（Ubuntuは起動しません）。

**応急対処（sda1 のまま GRUB を直接起動させる）**:
1. VM設定 → Options → Advanced → **Firmware type = UEFI**、**Secure Boot をオフ**。
2. 「Use individual partitions」で渡すのは **✅`sda1`(ESP) ＋ ✅`sda4`(Ubuntu root)** の2つ。
   **Windows系(sda2/sda3/sda5)はチェックしない**（sda3 を入れるとWindows起動を試みてハングの元）。
   - ※ **ESP(sda1)にチェックして「パラメーターが…」エラーが出る場合**は、Windowsがロックしています。
     下の「★★ ESP(EFI)にチェックするとエラー…」の節へ（ESPは渡さず root だけ＋仮想ESP/Super GRUB2 で起動）。
3. 電源ON直後に画面内をクリックし **Esc**（機種により F2）連打 → **Boot Manager** に入る。
4. **Boot From File** → 渡したESPのボリューム → `EFI` → `ubuntu` → **`shimx64.efi`**（無ければ `grubx64.efi`）を選んで Enter。
   → Windows Boot Manager を飛ばして **GRUB→Ubuntu** を直接起動できます。
   - ※ **`FS0:` とは**: UEFI/EFIシェルが FAT(ESP) ボリュームに付ける“ドライブ名”（C: のEFI版）。FS0,FS1… と番号付け。
     EFI Internal Shell なら `map` で一覧 → `FS0:` → `ls EFI` で `ubuntu` がある方を探す → `EFI\ubuntu\shimx64.efi` を実行。
     `Microsoft` しか無いボリュームは Windows のESPビューなので別の番号を選ぶ。
5. それでも GRUB で止まる: Ubuntu の `/boot` が別パーティションなら**それも**チェックに追加。

**根本解決（推奨・ハングを完全に無くす）**: **Ubuntu 専用ESPに分離**する。
専用ESPには GRUB だけが入り Windows Boot Manager が居ないので、VMは迷わず Ubuntu を起動し、
**二度とハングしません**。かつ Windows の sda1 に一切触れないので安全。
→ 手順は `RUNBOOK-your-machine.md` / `CREATE-UBUNTU-ESP.md` / 複数Linuxは `MULTI-LINUX.md`。

> ⚠️ 共有ESPのまま運用して VM 内でうっかり Windows を起動させると、Windows が修復処理で
> sda1 の BCD/ブート情報を書き換え、**実機の起動が壊れる**恐れがあります。これも分離を勧める理由です。

### ★★ ESP(EFI)にチェックすると「パラメーターが…」エラーで完了できない場合

**これは VMware 17 でよくある症状で、原因は Windows 側のロックです。**
実行中の Windows は、**ディスク上のすべての EFIシステムパーティション(ESP)をロック**します
（自分が起動に使わないESPでも）。そのため VMware が ESP を raw パーティションとして掴めず、
**ESP（＝ブートローダーの場所）にチェックした瞬間**に「パラメーターが無効/多すぎる」系の
エラーになり完了できません。VMware 17 のドキュメントも「既存パーティションからのOS起動は非サポート」です。

> ⚠️ **重要な結論**: だから **物理ESPはVMに渡せません**。共有ESP(sda1)はもちろん、
> **新しく作った専用ESP(sda6)でも、GPT種別が EFI である限り Windows がロック**します。
> → VMware では **物理ESPを渡すのをやめ、ESPは“仮想”で用意**します。

**「パラメータが1つ多い / 正しくありません」を消すチェックリスト（上から順に）**:
1. **VMware を管理者として実行**（アイコン右クリック →「管理者として実行」）。raw アクセスに必須。
2. **ESP(「efi」と表示される区画)は選ばない**。Windowsが必ずロックするので、選ぶ限りこのエラーは消えません。
   → 渡すのは **Linux root(ext4) ＋ FAT32(非ESP)区画** だけ（`make-vmboot-fat.sh` で作る方）。
3. **渡す区画のドライブ文字を削除**（Windows「ディスクの管理」→ 対象を右クリック →「ドライブ文字とパスの変更」→ 削除）。
   ドライブ文字が付いている＝Windowsが使用中＝raw で掴めない。
4. **アンチウイルス / 制御されたフォルダーアクセス**を一時無効化（raw デバイス書き込みをブロックすることがある）。
5. **以前に作ったVMの物理ディスク設定が古い場合**: スクリプトでパーティションを増やした後は、
   VMに保存された区画マッピングが食い違い「パラメータが…」になる。
   → **VMからその物理ディスクを一度削除して、追加し直す**（またはVMを作り直す）。これで直ることが多い。
6. 上記でも駄目なら（＝Windowsと同じ1台のディスクに全部ある構成の限界）:
   - **別の物理ディスク/SSD/USB に Linux を置く** → そのディスクを「オフライン」にして **Use entire disk** が最も確実。
   - または **仮想ESP(方法A)/Super GRUB2(方法B)** で、**物理の起動区画を一切渡さない**。
     （root(ext4)だけ渡し、起動は仮想側で用意＝ロック対象ゼロ）

> システムディスク（Windowsが今起動しているディスク）は**オフラインにできない**ため、
> その上の ESP は必ずロックされます。これが「ESPを渡すと必ずエラー」になる根本理由です。

> 🔴 **最優先**: 「One of the parameters supplied is invalid / パラメータが無効」の**第1原因は非管理者実行**。
> VMwareを一度**完全に終了** → ショートカットを**右クリック →「管理者として実行」** → それからパーティションを追加。
> これだけで直ることが非常に多いです。

**どうしても raw パーティションが掴めないとき（＝1台のシステムディスク構成の限界）の確実手段**:

- **手段X: Ubuntuパーティションを一度 .vmdk に“書き出して”そのVMを動かす**（rawマッピング不要＝エラーが出ない）
  Ubuntu(または別PC/Live)で、物理パーティションを仮想ディスク化します:
  ```bash
  sudo apt install -y qemu-utils
  # sda4(Ubuntuルート) を vmdk に書き出す（空き容量が必要。別ドライブへ）
  sudo qemu-img convert -p -O vmdk /dev/sda4 /path/to/ubuntu-root.vmdk
  ```
  これを**データ用の2台目ディスク**としてVMに付け、VMには別途 ISO(本書の方法B)か仮想ESPで起動させて
  `root=` をこの vmdk に向ける。※これは**コピー**なので、以後 VM とネイティブは別物（同期しません）。
- **手段Y: Ubuntu を2台目の物理ディスク/USB-SSD に置く** → そのディスクは**オフラインにできる** →
  VMwareで **Use entire disk** が最も確実（partition単位の制約もロックも回避）。
- いずれも難しければ、**ネイティブ起動はそのまま**にして、VM用途は Super GRUB2 ISO(本書同梱)で
  root(ext4)のみ渡す構成を、管理者実行＋ドライブ文字削除で再挑戦してください。

**解決策: ESP を渡さず、Linux の root(ext4) だけ渡して起動する**
（ext4 は Windows がロックしないので raw で掴めます）

- **方法B（手軽・まず試す）: Super GRUB2 Disk の ISO で起動**
  1. 「Super GRUB2 Disk」の ISO をダウンロード。
  2. VM設定 → CD/DVD にその ISO を接続、起動順をCD優先に。
  3. 「Use individual partitions」で **Ubuntuルート(sda4)だけ**チェック（**ESPはチェックしない**）。
  4. VM起動 → Super GRUB2 のメニュー →「Detect and boot any OS」で Ubuntu が起動。
  → まず**動作確認**にこれが一番簡単。これで起動すれば、raw構成自体は正しいと分かります。

- **方法A（恒久化）: 小さな“仮想EFIディスク”をVMに足す**
  1. 「Use individual partitions」で **Ubuntuルート(sda4)だけ**割当（ESPは渡さない）。
  2. VMに新規の**仮想ディスク(約200MB)**を1つ追加。
  3. **Ubuntu Live ISO でVMを起動** → その仮想ディスクを GPT＋ESP(FAT32,espフラグ) にする。
  4. raw の Ubuntuルートをマウントして chroot し、GRUB を**仮想ESP**へ導入:
     ```bash
     # VM内(Live), 例: rawルート=/dev/sdb? , 仮想ESP=/dev/sda1
     sudo mount /dev/sdbX /mnt
     sudo mkfs.fat -F32 /dev/sda1 && sudo mount /dev/sda1 /mnt/boot/efi
     for d in dev proc sys run; do sudo mount --bind /$d /mnt/$d; done
     sudo chroot /mnt grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=ubuntu
     sudo chroot /mnt update-grub
     ```
  5. 以後、VMは**仮想ESPのGRUB**から raw の Ubuntu を起動（物理ESP不要・Windows非干渉）。

> 💡 この方式なら、実機側の **`split-esp.sh`（物理ESP分離）は VMware のためには不要**です
> （VMは仮想ESPで起動するため）。物理ESPの分離は「**実機のネイティブ起動**でローダーを分けたい」
> 場合にだけ行えばOK。VMwareだけが目的なら、方法B→方法A が近道です。

- **方法C（Win10式・おすすめ）: FAT32だが“ESPではない”ブート区画を作る**
  Win10 時代に「別パーティション・FAT32」で動いていたのはこれ。**種別を EFIシステムではなく
  Microsoft基本データ(FAT32)**にすると、Windows はロックせず（VMwareで「efi」ではなく「FAT32」と表示）、
  **物理区画のまま VM に渡せます**。そこへ GRUB を**リムーバブル配置(`\EFI\BOOT\BOOTX64.EFI`)**で入れ、
  Linuxの / を自動検出して起動します。
  - **自動化スクリプト**: `make-vmboot-fat.sh`（既定ドライラン / `--apply`で実行 / 追加のみ・既存は無変更）
    ```bash
    sudo apt install -y gdisk
    sudo bash make-vmboot-fat.sh            # まず確認
    sudo bash make-vmboot-fat.sh --apply    # 実行
    ```
  - 実行後: Windowsの「ディスクの管理」でその区画の**ドライブ文字を削除** → VMで
    **✅ Linux root(sda4) ＋ ✅ 作ったFAT32区画** だけチェック（ESP・Windowsは外す）→ UEFIで起動。
  - 取り消し: その区画を消すだけ（ネイティブ起動・既存ESPは無変更）。

---

## 4. 起動後にやること（任意だが推奨）

- **open-vm-tools** を入れると画面サイズ調整やコピペが快適:
  ```bash
  sudo apt update && sudo apt install open-vm-tools open-vm-tools-desktop
  ```
- 実機起動と VM 起動で**ハードウェアが変わる**ため、まれにネットワーク名(`ensXX`)やGPU周りで差が出る。
  多くはそのまま動くが、気になれば個別に調整。

---

## 5. 複数の Linux を同じやり方で

- **方式A（おすすめ）**: Linux ごとに**別々の物理ディスクVM**を作る。各VMでその Linux の root(＋ESP)だけチェック。
- **方式B**: 1つのVMに複数の Linux パーティション（＋ESP）をチェックし、**GRUB のメニュー**から選ぶ。
- 各 Linux が**専用ESP**を持つ設計だと分離が綺麗で安全（シミュレータで事前設計を推奨）。
- 別ディスクに入れているなら、ステップ12 で **「Use entire disk」** にすると丸ごと渡せて最も簡単・安全。

---

## 6. 🔴 破損を防ぐ運用ルール（必読）

1. **同じ生パーティションにホストとゲストから同時書き込みしない。**
   VM を起動している間は、その Linux パーティション（と渡した ESP）を **Windows でマウントしない**。
2. **Windows のパーティション / Windows の ESP を VM に渡さない。**
3. 共有ESPしか無い状態で VM からそのESPに書く運用は避ける（Windows 起動を壊し得る）。先に ESP 分離を。
4. VM 起動中は**実機側でそのLinuxを同時にネイティブ起動しない**（当然ながら排他）。

---

## 7. 元に戻す / 削除

- VM をやめるには、VMware で VM を **Remove / Delete**。
  - 「**Delete from Disk**」を選んでも、消えるのは **.vmx / .vmdk（記述子）だけ**で、
    **実機の Linux パーティションのデータは消えません**（raw ディスクVMはポインタだから）。
- ブート順やネイティブ側の設定は変わりません。デュアルブートはそのまま使えます。

---

## 付録: Ubuntu 専用ESPを作る（共有ESP sda1 を分離する）

> 詳細・あなたの実番号版は **`RUNBOOK-your-machine.md`** / **`CREATE-UBUNTU-ESP.md`** を参照。

共有ESP(`sda1`)を VM に渡さずに済むよう、**Ubuntu 専用の小さなESP(sda6)**を作ります。
これで (1) 実機のブートローダーが分離し、(2) VMware でも Windows の sda1 に触れずに済みます。

> 🔴 以下はパーティションを触る作業です。**必ず全バックアップ＋Windows/Ubuntuの回復USB**を用意。
> デバイス名(`/dev/sdaX`)は `lsblk` で**一文字も間違えない**こと。不安なら出力を貼って確認してから。

1. **空き領域を用意**: Windows 側で「ディスクの管理」から C: を少し縮小するか、
   Ubuntu の GParted で末尾に **約 512MB** の空きを作る。
2. **新ESPを作成**（GParted 推奨・GUIで安全）:
   - 512MB、**FAT32**、フラグに **`boot`, `esp`** を付ける。例として番号が `sda6` になったとする。
3. **Ubuntu の GRUB を新ESPへ導入**（Ubuntu 上で）:
   ```bash
   sudo mkdir -p /mnt/ubuntuEFI
   sudo mount /dev/sda6 /mnt/ubuntuEFI            # 🔴 番号を lsblk で確認してから
   sudo grub-install --target=x86_64-efi \
        --efi-directory=/mnt/ubuntuEFI \
        --bootloader-id=ubuntu --recheck          # 🔴
   sudo update-grub
   sudo umount /mnt/ubuntuEFI
   ```
4. **ブートエントリ確認**: `sudo efibootmgr -v` に、新ESP(sda6)を指す `ubuntu` が増えているはず。
   必要なら順番を調整（🔴 番号は自分の環境に合わせる）:
   ```bash
   sudo efibootmgr -o <Windows>,<ubuntu>          # 例: Windowsを先頭、次にubuntu
   ```
5. これで Ubuntu は**自分のESP(sda6)から独立起動**。元の sda1 内の ubuntu フォルダは残しても消してもよい
   （消すのは不安なら後回しで可）。
6. **VMware では**: ステップ13 で ✅`Ubuntu root(sda4)` と ✅`sda6(新ESP)` だけにチェック。
   **sda1 と Windows 系(sda2/sda3/sda5)は全部外す** → Windows を一切触らずに Ubuntu を VM 起動できる。

---

## 困ったら

`diagnose.sh` の出力（または `lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINT` と `sudo efibootmgr -v`）を
貼ってください。あなたの環境で **ステップ13 でどのパーティションにチェックを入れるか**、Firmware を UEFI にするか、
専用ESPを sda の何番に作るかまで、具体的なコマンドに落とし込みます。
