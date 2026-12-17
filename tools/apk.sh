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
# DEBUG=1: wersja do testów. Ma osobny identyfikator, więc instaluje się obok wydanej i jej nie nadpisuje.
MANIFEST=android/AndroidManifest.xml; DOD=(); if [ -n "${DEBUG:-}" ]; then DOD=(--rename-manifest-package pl.karlbyte.chronoverse.test --debug-mode); KLUCZ=android/debug.p12; HASLO=chronoverse-debug; fi
B=build/apk; rm -rf build; mkdir -p $B/{assets,klasy,gen,dex}
node tools/buduj.mjs
if [ -n "${DEBUG:-}" ]; then MANIFEST=$B/manifest.xml; sed 's/android:label="[^"]*"/android:label="Chronoverse test"/' android/AndroidManifest.xml > $MANIFEST; fi
cp chronoverse-3d.html "$B/assets/index.html"
"$BT/aapt2" compile --dir android/res -o $B/res.zip
"$BT/aapt2" link -I "$JAR" --manifest "$MANIFEST" "${DOD[@]}"  -A $B/assets --java $B/gen --min-sdk-version 26 --target-sdk-version "$API" \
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
OUT=build/Chronoverse-3D-$WERSJA$([ -n "${DEBUG:-}" ] && echo -debug || true).apk
"$BT/apksigner" sign --ks "$KLUCZ" --ks-pass env:HASLO --ks-key-alias chronoverse --min-sdk-version 26 --out "$OUT" $B/rowny.apk
"$BT/apksigner" verify --min-sdk-version 26 "$OUT" && echo "Podpis poprawny"
"$BT/aapt2" dump badging "$OUT" | grep -E "^package|targetSdk|launchable"
ls -la "$OUT"
