# Architektura

CHRONOVERSE 3D to jeden plik HTML tworzony z kilku modułów. Nie ma bibliotek, a grafika to czysty WebGL2.

## Budowanie

`node tools/buduj.mjs` (albo `npm run build`) robi po kolei:

1. Zapisuje tekstury z `src/tekstury/` jako tekst w `src/dane.js`, dzięki czemu aplikacja działa z jednego pliku.
2. Składa moduły z `src/` w jeden skrypt, w kolejności: dane, czas, epoki, shadery, silnik, skala, dzwiek, ui.
3. Wstawia do `src/index.html` style (`styles/chronoverse-theme.css` i `src/styl.css`), logo, skrypt i numer wersji z `package.json`.
4. Zapisuje wynik jako `chronoverse-3d.html`.

Potrzebny jest Node 20 lub nowszy. Zależności nie ma.

## Moduły

| Plik | Zadanie |
|---|---|
| `src/epoki.js` | Treść i ustawienia 32 epok: czas, kamera, opisy, suwak, zdarzenie, punkty do dotknięcia. Funkcja `kule` zwraca planety, gwiazdy i skały danej epoki. |
| `src/czas.js` | Oś czasu, opisy czasu, temperatura i czynnik skali, kalendarz kosmiczny, formatowanie jednostek. |
| `src/skala.js` | Karta proporcji: stosunek średnicy atomu do protonu i rysunek porównania. |
| `src/silnik.js` | Silnik 3D, kamera, parametry i stan symulacji, dobór jakości. |
| `src/shadery.js` | Shadery cząstek, kulek i tła. |
| `src/ui.js` | Oś czasu, dotyk i mysz, panele, karta proporcji. |
| `src/dzwiek.js` | Dźwięk, domyślnie wyłączony. |
| `src/dane.js` | Tekstury jako tekst. Tworzony przez `tools/buduj.mjs`. |

## Oś czasu

Położenie na osi to liczba od 0 do 20. Część całkowita wskazuje epokę, część ułamkowa postęp do następnej. Wczesny wszechświat jest liczony w skali logarytmicznej czasu od Wielkiego Wybuchu. Późniejszy, od epok leżących mniej niż 1,1 miliarda lat przed dziś, jest liczony w logarytmie czasu wstecz od dziś. Dzięki temu na jednej osi mieści się od 10⁻⁴³ sekundy do 13,787 miliarda lat.

## Co jest liczone, a co narysowane

- Obliczane ze wzorów: kosmiczna sieć (przybliżenie Zeldowicza), wiek, temperatura i czynnik skali a(t) w modelu ΛCDM (H0 = 67,7, Ωm = 0,311).
- Rysowane jako ilustracje: pozostałe sceny. Rozmiary są często ściśnięte lub powiększone, a podpisy mówią o tym wprost.
- Mapy Pangei i Ziemi sprzed 66 milionów lat powstają z dzisiejszych kontynentów obróconych wokół biegunów Eulera (`tools/tekstury.py`). To uproszczona rekonstrukcja.

## Jakość

Silnik ma pięć poziomów jakości z różną liczbą cząstek (od 20 do 90 tysięcy) i dobiera je automatycznie do mocy urządzenia.

## Testy

`npm test` uruchamia `tests/czas.test.mjs` (wbudowany moduł `node:test`). Testy sprawdzają między innymi, czy oś czasu rośnie i trafia w każdą epokę, czy przeliczenie czasu w obie strony jest zgodne oraz dane skali i epok.
