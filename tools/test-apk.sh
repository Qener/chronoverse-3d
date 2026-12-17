#!/usr/bin/env bash
# Uruchamia APK na emulatorze i sprawdza, czy aplikacja startuje i rysuje scenę 3D.
set -euo pipefail
# Programowa grafika emulatora czasem sama kończy się błędem pamięci (kod 139). To nie jest awaria aplikacji,
# więc tylko w takim wypadku powtarzamy próbę, także z innym sterownikiem. Każda próba zostaje w proby.txt.
if [ -z "${GPU:-}" ]; then
  mkdir -p build/test; n=0
  for g in swangle swiftshader_indirect swangle swiftshader_indirect; do n=$((n+1)); rm -f build/test/padl; if GPU=$g bash "$0" "$@"; then echo "$n $g: zaliczona" >> build/test/proby.txt; exit 0; fi; echo "$n $g: $(cat build/test/padl 2>/dev/null || echo blad testu)" >> build/test/proby.txt; [ -f build/test/padl ] || exit 1; done; exit 1
fi
APK=$1; PAK=${PAKIET:-pl.karlbyte.chronoverse}; OBR="system-images;android-35;google_apis;x86_64"; mkdir -p build/test
export ANDROID_AVD_HOME="$PWD/build/avd"; mkdir -p "$ANDROID_AVD_HOME"   # inaczej emulator szuka profilu w innym folderze niż avdmanager
trap 'k=$?; set +e; { date; free -m; ps aux --sort=-rss | head -5; timeout 10 adb devices; if kill -0 $EMU; then echo emulator dziala; else wait $EMU; c=$?; echo "emulator zakonczony, kod $c"; echo "emulator zakonczony, kod $c, po: $(ls -t build/test/*.png | head -1)" > build/test/padl; fi; sudo dmesg | tail -15; } > build/test/maszyna.txt 2>&1; [ $k = 0 ] || timeout 30 adb logcat -d -s CHRONO:I > build/test/konsola.txt 2>/dev/null; [ $k = 0 ] || timeout 30 adb logcat -d -b crash > build/test/awarie.txt 2>/dev/null; timeout 30 adb logcat -d -t 1500 "*:W" > build/test/dziennik.txt 2>/dev/null; if [ $k != 0 ]; then echo "::error::Test na emulatorze: kod $k. $(tail -c 1500 build/test/emulator.txt 2>/dev/null | tr "\n" " ")"; fi' EXIT
MGR=$(ls -d "$ANDROID_HOME"/cmdline-tools/*/bin/ | sort -V | tail -n 1)
set +o pipefail; yes 2>/dev/null | "$MGR/sdkmanager" --licenses > /dev/null || true; "$MGR/sdkmanager" emulator platform-tools "$OBR" > /dev/null; set -o pipefail
echo no | "$MGR/avdmanager" create avd -n test -k "$OBR" -d pixel_6 --force > /dev/null
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
emulator -avd test -no-window -no-audio -no-boot-anim -no-snapshot -gpu $GPU -memory 4096 > build/test/emulator.txt 2>&1 &
EMU=$!
sleep 8; kill -0 $EMU; timeout 200 adb wait-for-device
export EMU; timeout 300 bash -c 'until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" = 1 ]; do kill -0 $EMU || exit 1; sleep 2; done'
adb shell settings put global window_animation_scale 0; adb shell settings put secure immersive_mode_confirmations confirmed; adb install -r "$APK"; adb logcat -c
adb shell am start -W -n $PAK/pl.karlbyte.chronoverse.MainActivity
for i in $(seq 60); do adb logcat -d -s CHRONO:I | grep -q "CHRONO gotowe" && break; sleep 2; done
sleep 4; adb exec-out screencap -p > build/test/start.png
R=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -n 1); W=${R%x*}; H=${R#*x}
adb logcat -d -s CHRONO:I | tee build/test/konsola.txt
# zrzut z kilkoma próbami: programowa grafika emulatora bywa zajęta dłużej niż sekundę
z() { for _ in 1 2 3 4; do timeout 60 adb exec-out screencap -p > build/test/$1.png || true; [ "$(stat -c %s build/test/$1.png)" -gt 20000 ] && { echo "zrzut $1"; return 0; }; echo "ponawiam zrzut $1"; kill -0 $EMU || { echo "::error::Emulator się zamknął przy $1"; return 1; }; sleep 6; done; echo "::error::Brak zrzutu $1"; return 1; }
adb shell input tap $((W / 2)) $((H * 79 / 100)); sleep 14; z podroz                                   # „Rozpocznij podróż”
adb shell input swipe $((W * 30 / 100)) $((H * 35 / 100)) $((W * 75 / 100)) $((H * 40 / 100)) 400; sleep 2; z obrot
# strzałką przez wszystkie 24 sceny osi; które naprawdę się przygotowały, mówi dziennik aplikacji
scen() { adb logcat -d -s CHRONO:I | grep -o "CHRONO scena [a-z]*" | sort -u | wc -l; }
for n in $(seq 1 60); do adb shell input tap $((W * 937 / 1000)) $((H * 905 / 1000)); sleep 4; kill -0 $EMU || exit 1; [ $((n % 4)) = 0 ] && z scena$n; adb logcat -d -s CHRONO:I | grep -q "scena zmierzch" && break; done
z scena_ostatnia; echo "sceny gotowe na emulatorze: $(scen), dotknięć: $n" | tee build/test/sceny.txt
adb logcat -d -s CHRONO:I | grep -q "scena zmierzch" || { echo "::error::Nie udało się dojść do końca osi"; exit 1; }
adb shell input keyevent KEYCODE_BACK; sleep 3; z powrot_start                                        # Wstecz wraca na ekran startowy
adb shell settings put system font_scale 1.5; sleep 4; z pismo150; adb shell settings put system font_scale 1.0; sleep 2
adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell am start -n $PAK/pl.karlbyte.chronoverse.MainActivity; sleep 5; z wznowienie
adb install -r "$APK"; adb shell am start -n $PAK/pl.karlbyte.chronoverse.MainActivity; sleep 12; z aktualizacja   # po aktualizacji ma być „Kontynuuj”
adb logcat -d -b crash > build/test/awarie.txt; adb logcat -d -s CHRONO:I > build/test/konsola.txt
adb shell pidof $PAK || { echo "::error::Aplikacja nie działa po powrocie"; cat build/test/awarie.txt; exit 1; }
grep -q "$PAK" build/test/awarie.txt && { echo "::error::Awaria aplikacji"; cat build/test/awarie.txt; exit 1; }
grep -E "CHRONO : ERROR" build/test/konsola.txt && { echo "::error::Błąd w konsoli: $(grep -m1 ERROR build/test/konsola.txt)"; exit 1; }
grep -q "CHRONO gotowe: webgl2" build/test/konsola.txt || { echo "::error::Scena 3D nie wystartowała: $(tail -n 2 build/test/konsola.txt | tr '\n' ' ')"; exit 1; }
echo "::notice::Emulator: $(grep -m1 -o 'CHRONO gotowe.*' build/test/konsola.txt)"
adb emu kill || true
