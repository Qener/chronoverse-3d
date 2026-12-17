# Zrzuty ekranu

Zrzuty w `docs/img/` pochodzą z prawdziwej aplikacji, z wersji 1.2.0. Wszystkie są w formacie WebP.

| Plik | Co pokazuje |
|---|---|
| `logo.webp` | Logo CHRONOVERSE 3D |
| `atom.webp` | Epoka „Atom: nałożone fale”, kula energii z kilku fal |
| `siec.webp` | Kosmiczna sieć włókien |
| `galaktyka.webp` | Droga Mleczna, wirujący dysk |
| `geotermia.webp` | Gorące źródła z parą |
| `podzial.webp` | Podział komórki |
| `ocean.webp` | Życie w oceanie: meduza i trylobit |
| `planetoida.webp` | Uderzenie planetoidy |
| `dzis.webp` | Ziemia dziś, ze światłami miast |
| `skala.webp` | Karta proporcji atomu |
| `sterowanie.webp` | Panel sterowania parametrami (widok na telefonie) |
| `neuron.webp` | Pierwsze neurony, impuls biegnący do synapsy |
| `maszyny.webp` | Maszyny: zazębione koła i taśma |
| `andromeda.webp` | Spotkanie z Andromedą |
| `zmierzch.webp` | Zmierzch gwiazd, czarna dziura z dyskiem |
| `przemiany.webp` | Zakładka Przemiany w trakcie przejścia |
| `komputer.webp` | Widok na komputerze |
| `komputer-sterowanie.webp` | Widok na komputerze z otwartym panelem sterowania |

## Jak odtworzyć zrzuty

Potrzebne są Python 3 i Playwright z przeglądarką Chromium. Najpierw zbuduj aplikację (`npm run build`), potem uruchom:

```
python3 tools/zrzuty.py <folder> <szerokość> <wysokość> <dpr> [epoka[:sekundy_po_zdarzeniu[:u[:panel]]] ...]
```

- `epoka` to identyfikator z `src/epoki.js`, na przykład `atomy`, `siec`, `galaktyka`, `geotermia`, `mitoza`, `kambr`, `uderzenie`, `dzis`.
- `sekundy_po_zdarzeniu` ustawia, ile czasu minęło od zdarzenia epoki. `u` to przesunięcie położenia na osi w obrębie epoki.
- `panel` otwiera panel: `opis`, `ster`, `epoki`, `skala` lub `pomoc`.
- Skrypt zapisuje pliki PNG w podanym folderze. Nazwa to argument epoki z dwukropkami zamienionymi na podkreślniki.

Przykład, zrzut epoki „Atom” w rozmiarze telefonu:

```
python3 tools/zrzuty.py zrzuty-robocze 412 892 2 atomy
```

Zrzuty robione są z renderowaniem programowym (SwiftShader), więc działają bez karty graficznej. Gotowe PNG zamień na WebP dowolnym narzędziem, na przykład `cwebp`, i zapisz pod nazwami z tabeli. Folder `zrzuty-robocze/` jest w `.gitignore`.
