#!/bin/sh
# Run inside an Android emulator session: install the APK, start it and talk
# to the Bada Files server that runs inside the app.
#   sh ci_smoke.sh APK [SCREENSHOT.png]
set -u
APK="$1"
SHOT="${2:-}"
adb install -r "$APK" || exit 1
adb logcat -c
adb shell am start -n com.bada.files/.MainActivity || exit 1
adb forward tcp:18765 tcp:8765 || exit 1
ok=0
i=0
while [ $i -lt 90 ]; do
  if curl -fs http://127.0.0.1:18765/api/meta > /dev/null; then ok=1; break; fi
  i=$((i + 1))
  sleep 2
done
if [ $ok -ne 1 ]; then
  echo "the server inside the app did not answer"
  [ -n "$SHOT" ] && adb exec-out screencap -p > "$SHOT"
  adb logcat -d -s "BadaFiles:*" "python.stdout:*" "python.stderr:*" "AndroidRuntime:E" "libc:F" "DEBUG:F" | tail -150
  exit 1
fi
set -e
curl -fs http://127.0.0.1:18765/api/meta | grep -q '"client_os"'
curl -fs "http://127.0.0.1:18765/api/records?scope=folder:Cloud" | grep -q "Linux-ext4"
curl -fs http://127.0.0.1:18765/ | grep -q "Bada Files"
echo "server inside the app answers: meta, cloud records, UI page"
if [ -n "$SHOT" ]; then
  sleep 8
  adb exec-out screencap -p > "$SHOT"
  ls -la "$SHOT"
fi
