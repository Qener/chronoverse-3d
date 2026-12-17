# Architektura

Aplikacja nie używa bibliotek. `tools/buduj.mjs` składa moduły z `src/` w jeden plik `chronoverse-3d.html`. Android to okno WebView z tym plikiem.

| Warstwa | Pliki |
|---|---|
| Treść i źródła | `katalog.js`, `zrodla.js` |
| Czas podróży i napisy | `os.js`, `czas.js` |
| Doświadczenia | `lab.js` (obliczenia), `labui.js` (ekran) |
| Obraz i kamera | `silnik.js`, `shadery.js`, `kule.js`, `modele.js` |
| Interfejs | `ui.js`, `panele.js`, `index.html`, `styl.css` |
| Głos i dźwięk | `lektor.js`, `dzwiek.js` |
| Zapis | `ustawienia.js` (format z numerem) |
| Android | `MainActivity`, `Lektor`, `Czujnik`, `Most` |

`widok(stan)` w `os.js` zwraca wszystko, co ma być na ekranie: scenę, datę, napis i parametr obrazu. Nie ma pamięci, więc ten sam stan zawsze daje ten sam wynik.

Silnik przygotowuje scenę w tle i przyjmuje tylko wynik ostatniego żądania. W pamięci są najwyżej 3 modele i 12 programów graficznych.

Opis poprzedniej wersji jest w gałęzi `main`.
