# Bada 9W — downloadable application packages

This directory packages the **Bada 9W quantum OS simulator** into installable
apps for **Android (APK)**, **Windows 10/11**, and **Linux (Ubuntu)**, built and
published by GitHub Actions.

Each package launches the same thing: the Bada 9W **control-panel desktop**
(hardware control panel + QPU + Reviser + every unified app), served locally by
the bundled pure-Ruby `Bada::Web` stack and shown in your browser.

The desktop is run by **w9wm**, the Bada 9W window manager — a 9wm-lineage
virtual-screen WM with **Windows 11 operation techniques**: a centred taskbar
and searchable Start menu, per-window min/max/close chrome, drag-to-edge snapping
with a live preview, a snap-layouts fly-out, Snap Assist, `Meta`/`Alt`+arrow
keyboard snapping, four virtual desktops, and a right-click root menu. It is pure
client-side CSS/JS, so it runs fully offline inside the Android APK's WebView and
remembers its window layout between launches.

## Download from GitHub Actions

**Just push to a branch.** The workflow
[`bada9w-app-build.yml`](../../.github/workflows/bada9w-app-build.yml) runs on
every push that touches `bada_ruby/**`, so the packages appear as downloadable
**Actions artifacts** with no tag needed:

1. Push your commits.
2. Open the repo's **Actions** tab → the **"Bada 9W (APK / Windows / Linux)"**
   run for your commit.
3. Download from the run's **Artifacts**:
   - `bada9w-android` → `bada9w-<ver>-android.apk`
   - `bada9w-windows` → `bada9w-<ver>-windows-x64.zip`
   - `bada9w-linux`   → `bada9w_<ver>_all.deb` and `bada9w-<ver>-linux.tar.gz`

**Permanent Release (optional):** push a `bada9w-v*` tag — or run the workflow
manually (**Run workflow**) with a `release_tag` — to also attach every package
to a GitHub **Release**.

```bash
git tag bada9w-v1.0.0 && git push origin bada9w-v1.0.0
```

## Install & run

| Platform | Install | Run |
|:--|:--|:--|
| **Android** | install the `.apk` (allow "unknown sources") | opens the Bada 9W dashboard offline; menu → **Connect to server** to drive a live instance (`bada os web` on a PC/LAN) |
| **Windows 10/11** | unzip anywhere (self-contained, bundles Ruby) | double-click **`Bada 9W.cmd`** |
| **Linux (Ubuntu 22.04+)** | `sudo apt install ./bada9w_<ver>_all.deb` | launch **Bada 9W** from the menu, or run `bada9w-desktop` |
| **Linux (portable)** | extract `bada9w-<ver>-linux.tar.gz` | `./run.sh` (needs system Ruby ≥ 3.0) |

## Layout

```
packaging/
  common/   launch.rb (boot control panel + open browser) · icon · README
  linux/    build-deb.sh · bada9w.desktop        → .deb + .tar.gz
  windows/  build.ps1 · "Bada 9W.cmd" · CLI .cmd  → self-contained .zip (portable Ruby)
  android/  Gradle WebView app (+ wrapper) · gen-asset.rb → debug .apk
```

## Build locally

```bash
# Linux (produces bada_ruby/dist/*.deb and *.tar.gz)
bash bada_ruby/packaging/linux/build-deb.sh 1.0.0

# Windows (on Windows, PowerShell)
bada_ruby\packaging\windows\build.ps1 -Version 1.0.0

# Android (needs the Android SDK)
ruby bada_ruby/packaging/android/gen-asset.rb bada_ruby/packaging/android/app/src/main/assets/desktop.html
cd bada_ruby/packaging/android && ./gradlew assembleDebug
```

## Notes

- The Android APK is **debug-signed** (installable; no release keystore needed).
  Running the full simulator on-device would require a Ruby runtime, so the APK
  bundles the dashboard **offline** and connects to a live `Bada::Web` server for
  interactive control.
- Windows zip is fully **self-contained** (bundles a portable Ruby). The Linux
  `.deb`/`.tar.gz` use the **system Ruby** (declared as a dependency).
- Everything runs **locally and offline** — no telemetry, no external calls.
