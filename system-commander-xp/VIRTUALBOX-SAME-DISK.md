# 1台のディスクのまま、同じ Ubuntu を「ネイティブ＋VM」両方で使う

## 結論：VMware ではなく **VirtualBox** を使う

VMware Workstation は、**起動中Windowsのシステムディスク**上の個別パーティションを raw マッピング
できず「指定したパラメータの1つが無効です」になります。
一方 **VirtualBox の raw ディスク**は、**同じ1台のシステムディスク上の特定パーティションだけ**を
ゲストに見せられます。これにより、**sda4 の Ubuntu（実体そのもの）を、ネイティブでも VM でも
ライブ（変更が両方に反映）で**起動できます。
（＝「1つの Ubuntu を デュアルブート兼 VirtualBox アプライアンス」にする定番手法）

> ⚠️ 前提・注意
> - VirtualBox は必ず **管理者として実行**（物理ディスクアクセスに必要）。
> - ゲストに渡すのは **Ubuntu のパーティションだけ**。Windows / ESP は VirtualBox が自動で
>   「保護（ゼロ表示）」します。**Windows側へ書き込ませない**。
> - ネイティブ Ubuntu と VM を**同時には起動しない**（Windows起動中＝ネイティブは止まっているので自然に排他）。
> - Windows の **高速スタートアップ/休止**はオフ推奨（ファイルシステムのダーティ防止）。

---

## 手順（Windows 側のコマンドプロンプトは「管理者」で）

### 1. VirtualBox をインストール
[virtualbox.org](https://www.virtualbox.org/) から本体をインストール。

### 2. パーティション番号を確認
管理者コマンドプロンプトで（PhysicalDrive番号は環境により0とは限らない）:
```
cd "C:\Program Files\Oracle\VirtualBox"
VBoxManage internalcommands listpartitions -rawdisk \\.\PhysicalDrive0
```
出力から **Ubuntu の root パーティション番号**（例 4）を確認。
（/boot を別にしているならその番号も。swapは任意）

### 3. Ubuntu パーティションだけを指す raw VMDK を作成
```
VBoxManage createmedium disk ^
  --filename "C:\VMs\ubuntu-raw.vmdk" ^
  --format=VMDK --variant RawDisk ^
  --property RawDrive=\\.\PhysicalDrive0 ^
  --property Partitions=4
```
- `Partitions=4` は root のみ。/boot別なら `Partitions=4,3` のように複数指定。
- Windows や ESP の番号は**入れない**（VirtualBoxが保護します）。

### 4. VM を作成して EFI を有効化
- 新規VM: タイプ Linux / バージョン Ubuntu(64-bit)。
- **Settings → System → 「Enable EFI (special OSes only)」にチェック**（UEFIインストールのため）。
- **Storage** → 既存のハードディスクとして `C:\VMs\ubuntu-raw.vmdk` を追加。

### 5. 起動用の EFI を用意（ESPはロックされ渡せないため）
VirtualBox の EFI が物理ESPを読めないことがあるので、次のどちらかで起動させます。

- **方法①（簡単）**: このプロジェクトの **`vmboot-helper.iso`** を光学ドライブに追加し、
  起動順をCD優先に → ISOメニュー「1) 自動検出して Linux を起動」で sda4 の Ubuntu が起動。
- **方法②（恒久・仮想ESP）**: 512MBの仮想ESPを作ってGRUBを入れる（ArchWiki方式）。
  ```
  VBoxManage createmedium disk --filename "C:\VMs\esp.vmdk" --size 512 --format VMDK
  ```
  これをVMに追加し、Ubuntu Live か chroot で `grub-install --efi-directory=<このESP> --removable`。

### 6. 初回起動後の調整（重要）
VMには物理ESPやswapを渡していないので、fstab の該当行で**起動が止まらないように** `nofail` を付けます。
```bash
sudo nano /etc/fstab
#  /boot/efi の行と swap の行の options に  nofail  を追加
#  例) UUID=XXXX-XXXX  /boot/efi  vfat  umask=0077,nofail  0  1
```
これで、ESP が無いVM環境でも 90秒のタイムアウト待ちをせずに起動します。

---

## これで何が実現するか

- **ネイティブ**: 今まで通り再起動して Ubuntu を直接起動（sda4）。
- **VM**: Windows 上の VirtualBox から**同じ sda4** を起動。ファイルやインストールは**両方で共有**（ライブ）。
- ディスクは**1台のまま**。追加ディスク不要。

## うまくいかないときのメモ

- 「EFIでブートエントリが見つからない」→ 方法①（`vmboot-helper.iso`）で起動、または方法②の仮想ESP。
- 黒画面/下線だけ → EFIが有効か、ISO起動順を確認。
- パーティション構成を変えたら、raw VMDK を**作り直す**（番号がずれるため）。
- VirtualBox は**管理者実行**必須（非管理者だと物理ディスクに触れずエラー）。

> VMware が良ければ、1台ディスクでは「同じ実体をライブで」は難しく、`export-ubuntu-vmdk.sh` による
> **コピー運用**になります。**ライブ共有したいなら VirtualBox** が最短です。
