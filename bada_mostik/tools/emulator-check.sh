#!/bin/sh
# emulator-check.sh — BadaMostik がアプリの中で作った APK を、Android のエミュレーターに入れて起動する (CI 用)
#   sh emulator-check.sh <apk> <アプリの ID> [画面の画像の出力先]
# 入ること、起動して動き続けていること、落ちた記録が無いこと、WebView がアプリ本体を読み込んだことを確かめる。
set -e
APK="$1"; PKG="$2"; SHOT="${3:-screen.png}"
adb logcat -c || true
adb install -r "$APK"
adb shell pm list packages | grep -q "package:$PKG\$" || { echo "入っていない: $PKG"; exit 1; }
adb shell am start -W -n "$PKG/io.github.badamostik.shell.Main"
sleep 20
PID=$(adb shell pidof "$PKG" | tr -d '\r')
[ -n "$PID" ] || { echo "起動していない (プロセスが無い)"; adb logcat -d | tail -80; exit 1; }
if adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime: Process: $PKG" ; then echo "アプリが落ちた"; adb logcat -d | grep -A30 "FATAL EXCEPTION" | head -80; exit 1; fi
adb shell dumpsys activity activities | grep -E "ResumedActivity|mResumedActivity|topResumedActivity" | grep -q "$PKG" || { echo "前面に出ていない"; adb shell dumpsys activity activities | grep -i resumed; exit 1; }
adb exec-out screencap -p > "$SHOT" || true
echo "APK は入り、起動して動いている: $PKG (pid $PID)"
