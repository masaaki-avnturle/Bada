# Bada 9W — downloadable application packages

This directory packages the **Bada 9W quantum OS simulator** into installable
apps for **Android (APK)**, **Windows 10/11**, and **Linux (Ubuntu)**, built and
published by GitHub Actions.

Each package launches the same thing: the Bada 9W **control-panel desktop**
(hardware control panel + QPU + Reviser + every unified app), served locally by
the bundled pure-Ruby `Bada::Web` stack and shown in your browser.

## Download from GitHub Actions

**Fastest — publish a Release (recommended):** push a version tag. This runs the
build on all three platforms and attaches every package to a GitHub **Release**,
where anyone can download them permanently:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Then open the repo's **Releases** page (or the **Actions** run) and download:

- `bada9w-<ver>-android.apk`
- `bada9w-<ver>-windows-x64.zip`
- `bada9w_<ver>_all.deb` and `bada9w-<ver>-linux.tar.gz`

**Without a tag:** once `build-apps.yml` is on the repository's **default
branch**, the Actions tab shows a **Run workflow** button; the packages then
appear under the run's **Artifacts** (downloadable for 90 days, no Release).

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
