#!/bin/sh
# classes.dex を作り直す。  sh build.sh <android.jar> <dx.jar>
#   android.jar: Maven Central の com.google.android:android:4.1.1.4 (API 16 の宣言だけの jar)
#   dx.jar:      Maven Central の com.google.android.tools:dx:1.7
# dx 1.7 は Java 6 までのクラスしか読めないので、Java 8 向けに作ったクラスの版数 (52) を 50 に書き換えてから渡す
# (このクラスは Java 8 の機能を使っていない)。
set -e
cd "$(dirname "$0")"
OUT=$(mktemp -d)
javac -nowarn --release 8 -cp "$1" -d "$OUT/all" stub/android/webkit/JavascriptInterface.java stub/android/webkit/PermissionRequest.java src/io/github/badamostik/shell/Main.java
mkdir -p "$OUT/cls/io/github/badamostik/shell"
for f in "$OUT"/all/io/github/badamostik/shell/*.class; do
  python3 -c 'import sys; b=bytearray(open(sys.argv[1],"rb").read()); assert b[6:8]==bytes([0,52]); b[7]=50; open(sys.argv[2],"wb").write(b)' "$f" "$OUT/cls/io/github/badamostik/shell/$(basename "$f")"
done
java -cp "$2" com.android.dx.command.Main --dex --output="$PWD/classes.dex" "$OUT/cls"
ls -l classes.dex
