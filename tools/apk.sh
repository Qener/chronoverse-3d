#!/usr/bin/env bash
# Buduje APK samymi narzędziami Android SDK, bez Gradle i bez bibliotek.
# Wymaga: ANDROID_HOME, JDK 17+, Node, Python 3. Klucz: KLUCZ (plik .p12), HASLO. Bez nich powstaje jednorazowy klucz próbny.
set -euo pipefail
cd "$(dirname "$0")/.."
WERSJA=$(node -p "require('./package.json').version"); KOD=${KOD:-1}
BT=$(ls -d "$ANDROID_HOME"/build-tools/*/ | grep -v -- '-rc' | sort -V | tail -n 1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-3[5-9]*/android.jar | grep -v ext | sort -V | head -n 1)
API=$(echo "$JAR" | grep -oE 'android-[0-9]+' | tail -n 1 | cut -d- -f2)
echo "Wersja $WERSJA ($KOD), API $API, narzędzia $BT"
B=build/apk; rm -rf build; mkdir -p $B/{assets,klasy,gen,dex}
node tools/buduj.mjs
# czcionki z sieci nie są potrzebne: aplikacja działa bez internetu i używa czcionki telefonu
python3 - "$B/assets/index.html" <<'P'
import re, sys
s = open('chronoverse-3d.html', encoding='utf-8').read()
s, n = re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>\n?', '', s); assert n == 1
open(sys.argv[1], 'w', encoding='utf-8').write(s)
P
"$BT/aapt2" compile --dir android/res -o $B/res.zip
"$BT/aapt2" link -I "$JAR" --manifest android/AndroidManifest.xml -A $B/assets --java $B/gen --min-sdk-version 26 --target-sdk-version "$API" \
  --version-code "$KOD" --version-name "$WERSJA" -o $B/surowy.apk $B/res.zip
javac -encoding UTF-8 -source 11 -target 11 -nowarn -cp "$JAR" -d $B/klasy $(find android/java $B/gen -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output $B/dex $(find $B/klasy -name '*.class')
(cd $B/dex && zip -q -X ../surowy.apk classes.dex)
"$BT/zipalign" -f -p 4 $B/surowy.apk $B/rowny.apk
if [ -z "${KLUCZ:-}" ]; then
  KLUCZ=$B/probny.p12; HASLO=probny-klucz
  keytool -genkeypair -keystore $KLUCZ -storetype PKCS12 -storepass $HASLO -alias chronoverse -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=karlbyte, O=karlbyte, C=PL"
fi
export HASLO
OUT=build/Chronoverse-3D-$WERSJA.apk
"$BT/apksigner" sign --ks "$KLUCZ" --ks-pass env:HASLO --ks-key-alias chronoverse --min-sdk-version 26 --out "$OUT" $B/rowny.apk
"$BT/apksigner" verify --min-sdk-version 26 "$OUT" && echo "Podpis poprawny"
"$BT/aapt2" dump badging "$OUT" | grep -E "^package|targetSdk|launchable"
ls -la "$OUT"
