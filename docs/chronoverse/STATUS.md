# Stan prac nad wersją 2

Data: 17.12.2026. Gałąź: `v2`, wysłana za zgodą właściciela. Bez wydania w Releases. Wersja: 2.0.0, **w trakcie testów, nie jest gotowym wydaniem**.

## Co działa

- Jeden stan czasu i katalog 36 scen ze źródłami: 24 na osi, 10 przekrojów, 2 wizje autorskie.
- Przerobione lekkie jądra, rekombinacja i Andromeda.
- Silnik rysuje jedną scenę naraz, ze zmianą przez cięcie. Nowe modele: las, stromatolity, ocean, kora mózgowa, koła zębate, komórka, gwiazdy, chmura elektronowa wodoru.
- Ekran startowy, Podróż (pełna i skrót), Eksploracja, Laboratorium z trzema doświadczeniami, źródła offline, zakładki, skala, porównywarka, ustawienia.
- Kod lektora, żyroskopu i odczytu wielkości pisma z Androida jest skompilowany, ale głos i czujnik **nie były sprawdzone na telefonie**.

## Polecenia i wyniki

| Polecenie | Wynik |
|---|---|
| `npm test` na wersji 1.2.1 | 12 z 12 |
| `npm test` na wersji 2 | 23 z 23 |
| `python3 tools/test_ui.py` | 61 z 61, Chromium z WebGL programowym, 412×915 |
| `node tools/audyt.mjs` | tworzy AUDYT.md |
| `sprawdz_pakiet.py` | OK, 32 karty, 28 źródeł, spójne odwołania |
| `DEBUG=1 tools/apk.sh` | zbudowany w GitHub Actions, około 0,5 MB, plik na gałęzi `emulator` |
| `tools/test-apk.sh`, Android 15 | zaliczony: 24 z 24 scen osi, obrót, Wstecz, pismo 150%, powrót z tła, aktualizacja z zachowaniem pozycji |
| lint Androida | niewykonany, projekt nie używa Gradle |

## Próby z TESTY.md

| Wynik | Numery |
|---|---|
| Zaliczone w testach logiki lub w przeglądarce | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 16, 18, 19, 20, 23, 27 |
| Zaliczone częściowo | 13 (tło także na emulatorze, bez telefonu), 14 (układ przy 100, 150 i 200%, bez oceny na słońcu), 15 (zasoby policzone, bez czasu klatki z telefonu), 17 (aktualizacja na emulatorze), 21 (logika, bez prawdziwego głosu), 24 (Wstecz i duże pismo, bez TalkBack), 26 (powiązania źródeł, bez ponownego czytania każdej publikacji) |
| Niewykonane | 22 (żyroskop i obrót telefonu), 25 (pomiar trasy i 15 minut pracy) |

Nic nie było sprawdzane na telefonie. Emulator używał grafiki programowej, więc nie mówi nic o płynności.

Przy sterowniku `swiftshader_indirect` sam program emulatora zakończył się kodem 139 w jednej próbie, a dwie wcześniejsze przerwały się w tym samym miejscu bez zapisanego kodu. Ze sterownikiem `swangle` dwie próby z dwóch przeszły. Przyczyna nie jest ustalona, dlatego przy teście na telefonie trzeba zwrócić uwagę na pierwsze wejście w podróż.

## Źródła

Treść S1, S2, S10, S17, S21, S22 i S29–S32 sprawdzono w wynikach wyszukiwania. Pozostałe pochodzą z dostarczonego pakietu i nie były czytane ponownie.

## Pomiar

Nie ma pomiaru z urządzenia, więc silnik WebGL2 zostaje. W aplikacji jest trasa testowa: Ustawienia, Pomiar płynności. Zapisuje medianę, p95, pamięć skryptu, rozdzielczość i układ graficzny.

## Powrót do wersji 1.2.1

Gałąź `main` i wydanie `v1.2.1` są nietknięte. Wersja testowa ma osobny identyfikator `pl.karlbyte.chronoverse.test` i instaluje się obok.

## Główne pliki

`src/os.js` (czas), `katalog.js` (treść), `zrodla.js`, `silnik.js`, `shadery.js`, `modele.js`, `kule.js`, `lab.js`, `labui.js`, `panele.js`, `ui.js`, `lektor.js`, `ustawienia.js`, `index.html`, `styl.css`, `android/java/**`, `tools/apk.sh`, `tools/test-apk.sh`, `.github/workflows/apk.yml`.

## Następne zadanie

Wykonać próby 13, 14, 15, 17, 21, 22, 24 i 25 na telefonie.
