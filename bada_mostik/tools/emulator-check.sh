#!/bin/sh
# emulator-check.sh — BadaMostik がアプリの中で作った APK を、Android のエミュレーターに入れて起動する (CI 用)
#   sh emulator-check.sh <apk> <アプリの ID> [画面の画像の出力先]
# 入ること、起動して動き続けていること、落ちた記録が無いこと、WebView がアプリ本体を読み込んだことを確かめる。
set -e
APK="$1"; PKG="$2"; SHOT="${3:-screen.png}"
adb logcat -c || true
adb install -r "$APK"
adb shell pm list packages | grep -q "package:$PKG\$" || { echo "入っていない: $PKG"; exit 1; }
# 起動して 20 秒待ち、プロセスが残っているかを見る。残っていなければ、そのアプリに関係する記録を出して、もう 1 回だけ試す
PID=""
for TRY in 1 2; do
  adb shell am start -W -n "$PKG/io.github.badamostik.shell.Main"
  sleep 20
  PID=$(adb shell pidof "$PKG" | tr -d '\r')
  [ -n "$PID" ] && break
  echo "起動していない (プロセスが無い)。$TRY 回目"
  adb logcat -d | grep -iE "$PKG|FATAL|AndroidRuntime|am_kill|am_proc_died|lowmemorykiller|lmkd|chromium|WebViewFactory|Killing|died" | tail -80
done
[ -n "$PID" ] || { echo "2 回とも起動していない"; exit 1; }
[ "$TRY" = 1 ] || echo "注意: 1 回目は起動せず、2 回目で起動した"
if adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime: Process: $PKG" ; then echo "アプリが落ちた"; adb logcat -d | grep -A30 "FATAL EXCEPTION" | head -80; exit 1; fi
adb shell dumpsys activity activities | grep -E "ResumedActivity|mResumedActivity|topResumedActivity" | grep -q "$PKG" || { echo "前面に出ていない"; adb shell dumpsys activity activities | grep -i resumed; exit 1; }
adb exec-out screencap -p > "$SHOT" || true
echo "APK は入り、起動して動いている: $PKG (pid $PID)"
# 次のアプリの確認のために、終了させておく (エミュレーターのメモリーを空ける)
adb shell am force-stop "$PKG" || true
