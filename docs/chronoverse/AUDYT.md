# Audyt scen

Tabela powstaje z katalogu: `node tools/audyt.mjs`. Wszystkie sceny są w `src/katalog.js`, a kształty w `src/shadery.js`, `src/kule.js` i `src/modele.js`.

Położenie `u` jest jedyną liczbą, z której powstają czas, scena, tytuł, napis, skala i dostępne działania (`src/os.js`).

## Początek

- ID: `poczatek`, kształt 33
- Data: Początek, ok. 13,8 mld lat temu
- Aktywacja: 0 ≤ u < 0.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: Rozszerza się sama przestrzeń. Nie ma wyróżnionego środka wybuchu.
- Parametr: wybór: Znacznik A / Znacznik B
- Karta: K1. Źródła: S2, S28
- Ryzyko: Sugestia wybuchu z jednego miejsca
- Decyzja: Siatka z dwoma obserwatorami, bez środka
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Inflacja

- ID: `inflacja`, kształt 1
- Data: Bardzo wcześnie, ułamek pierwszej sekundy
- Aktywacja: 0.5 ≤ u < 1.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: Według modelu inflacji przestrzeń przez krótki czas rozszerzała się niezwykle szybko.
- Parametr: brak
- Karta: K2. Źródła: S1, S2
- Ryzyko: Pozornie dokładny czas i tempo
- Decyzja: Bez liczb, zapis „ułamek pierwszej sekundy”
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Plazma kwarkowo-gluonowa

- ID: `kwarki`, kształt 2
- Data: Pierwsze mikrosekundy, po Wielkim Wybuchu
- Aktywacja: 1.5 ≤ u < 2.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: W gorącej materii kwarki i gluony mogły przemieszczać się poza granicami pojedynczych hadronów.
- Parametr: wybór: Gorąca plazma / Po ochłodzeniu
- Karta: K3. Źródła: S3
- Ryzyko: Kolory brane za ładunek kolorowy
- Decyzja: Legenda i opis ograniczeń
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Protony i neutrony

- ID: `protony`, kształt 3
- Data: Pierwsze mikrosekundy, plazma się ochładza
- Aktywacja: 2.5 ≤ u < 3.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: W miarę ochładzania plazmy kwarki wiązały się w hadrony, między innymi protony i neutrony.
- Parametr: zdarzenie: Rozciągnij wiązanie
- Karta: K4. Źródła: S3, S1
- Ryzyko: Trzy kulki jako cały proton
- Decyzja: Opis pola gluonowego
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Lekkie jądra

- ID: `jadra`, kształt 4
- Data: ok. 3 min, po Wielkim Wybuchu (odczytywana z osi)
- Aktywacja: 3.5 ≤ u < 4.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: Z protonów i neutronów powstawały lekkie jądra, między innymi jądra helu.
- Parametr: czas sceny na osi
- Karta: K5. Źródła: S1, S2
- Ryzyko: 0,8 s opisywane jak powstawanie helu
- Decyzja: Trzy etapy zależne od osi i bez liczbowego udziału helu
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Neutralny wodór

- ID: `rekombinacja`, kształt 32
- Data: ok. 380 tys. lat, po Wielkim Wybuchu (odczytywana z osi)
- Aktywacja: 4.5 ≤ u < 5.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: Elektrony wiązały się z jądrami. Światło mogło odtąd swobodniej przemierzać kosmos.
- Parametr: czas sceny na osi
- Karta: K6. Źródła: S1, S2
- Ryzyko: Komunikat o przejrzystości przy 54 tys. lat
- Decyzja: Trzy etapy zależne od osi, dwa rodzaje biegu światła
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Sieć kosmiczna

- ID: `siec`, kształt 6
- Data: Długi proces, od pierwszych milionów lat do dziś
- Aktywacja: 5.5 ≤ u < 6.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: Materia skupia się we włóknach otaczających rozległe pustki.
- Parametr: suwak: wcześnie – później, bez jednostki, domyślnie 0.5
- Karta: K9. Źródła: S8, S2
- Ryzyko: Obraz brany za mapę
- Decyzja: Opis: obliczenie uproszczone
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Pierwsze gwiazdy

- ID: `gwiazdy`, kształt 7
- Data: Pierwsze setki mln lat, dokładna data nie jest znana
- Aktywacja: 6.5 ≤ u < 7.5
- Rodzaj i podstawa: Wydarzenie, Model naukowy
- Opis: Z obłoków gazu powstały pierwsze gwiazdy. Nie znamy dokładnego czasu ich narodzin.
- Parametr: brak
- Karta: K10. Źródła: S7, S9
- Ryzyko: Dokładna data
- Decyzja: Brak daty dziennej, opis niepewności
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Woda w młodym kosmosie

- ID: `woda`, kształt 22
- Data: Po pierwszych supernowych, wynik symulacji
- Aktywacja: 7.5 ≤ u < 8.5
- Rodzaj i podstawa: Długi proces, Hipoteza
- Opis: Symulacje wskazują, że w pozostałościach po niektórych wczesnych supernowych mogła powstawać woda.
- Parametr: zdarzenie: Połącz atomy
- Karta: K12. Źródła: S10
- Ryzyko: Symulacja podana jak obserwacja
- Decyzja: Status hipotezy, źródło S10
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Układ Słoneczny

- ID: `uklad`, kształt 9
- Data: ok. 4,6 mld lat temu, odległości są ściśnięte
- Aktywacja: 8.5 ≤ u < 9.5
- Rodzaj i podstawa: Długi proces, Model naukowy
- Opis: Zapadający się obłok utworzył dysk, z którego powstały Słońce i planety.
- Parametr: suwak: gładki dysk – przerwy, bez jednostki, domyślnie 0.6
- Karta: K14. Źródła: S12
- Ryzyko: Zła skala odległości
- Decyzja: Podpis „odległości są ściśnięte”
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Ziemia i Księżyc

- ID: `ziemia`, kształt 10
- Data: ok. 4,5 mld lat temu, hipoteza zderzenia
- Aktywacja: 9.5 ≤ u < 10.5
- Rodzaj i podstawa: Wydarzenie, Hipoteza
- Opis: Jedno z wyjaśnień powstania Księżyca zakłada wielkie zderzenie z młodą Ziemią.
- Parametr: zdarzenie: Pokaż zderzenie
- Karta: K15. Źródła: S11
- Ryzyko: Zderzenie z Teją jako fakt
- Decyzja: Status hipotezy
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Ślady pierwszego życia

- ID: `slady`, kształt 11, model „stromatolity”
- Data: ok. 3,7 mld lat temu, możliwe najstarsze ślady
- Aktywacja: 10.5 ≤ u < 11.5
- Rodzaj i podstawa: Wydarzenie, Ślady i pomiary
- Opis: W bardzo starych skałach badacze rozpoznają możliwe ślady mikroorganizmów.
- Parametr: brak
- Karta: K16. Źródła: S13
- Ryzyko: Gorące źródła jako miejsce narodzin życia
- Decyzja: Scena „Źródła” zmieniona na „Ślady pierwszego życia”
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Wzrost ilości tlenu

- ID: `tlen`, kształt 14
- Data: ok. 2,4–2,1 mld lat temu, proces trwał setki mln lat
- Aktywacja: 11.5 ≤ u < 12.5
- Rodzaj i podstawa: Długi proces, Ślady i pomiary
- Opis: W atmosferze Ziemi zaczęło gromadzić się znacznie więcej tlenu.
- Parametr: wybór: Przed wzrostem / Po wzroście
- Karta: K18. Źródła: S26
- Ryzyko: Nagła zmiana
- Decyzja: Zakres 2,4–2,1 mld lat, proces
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Życie w oceanie

- ID: `ocean`, kształt 16, model „ocean”
- Data: ok. 510 mln lat temu, okres kambryjski
- Aktywacja: 12.5 ≤ u < 13.5
- Rodzaj i podstawa: Długi proces, Ślady i pomiary
- Opis: W oceanach rozwijały się różnorodne społeczności zwierząt.
- Parametr: brak
- Karta: K21. Źródła: S13
- Ryzyko: Mylenie wieku oceanu i zwierząt
- Decyzja: Wyjaśnione w opisie
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Pierwsze lasy

- ID: `las`, kształt 23, model „las”
- Data: ok. 390 mln lat temu, dewon
- Aktywacja: 13.5 ≤ u < 14.5
- Rodzaj i podstawa: Wydarzenie, Ślady i pomiary
- Opis: Skamieniałości pokazują, jak wyglądały jedne z najstarszych znanych lasów.
- Parametr: brak
- Karta: K22. Źródła: S17
- Ryzyko: Współczesne drzewa
- Decyzja: Model rodzaju Calamophyton
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Pangea

- ID: `pangea`, kształt 17
- Data: ok. 300–200 mln lat temu, później zaczęła się rozpadać
- Aktywacja: 14.5 ≤ u < 15.5
- Rodzaj i podstawa: Długi proces, Ślady i pomiary
- Opis: Dzisiejsze kontynenty były połączone w superkontynent, który później zaczął się rozpadać.
- Parametr: suwak: Pangea – dziś, bez jednostki, domyślnie 0
- Karta: K23. Źródła: S18, S25
- Ryzyko: Mapa brana za pomiar
- Decyzja: Podpis „uproszczona rekonstrukcja”
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Uderzenie Chicxulub

- ID: `uderzenie`, kształt 18
- Data: ok. 66 mln lat temu, koniec kredy
- Aktywacja: 15.5 ≤ u < 16.5
- Rodzaj i podstawa: Wydarzenie, Ślady i pomiary
- Opis: W rejon dzisiejszego półwyspu Jukatan uderzyło wielkie ciało kosmiczne.
- Parametr: zdarzenie: Pokaż uderzenie
- Karta: K24. Źródła: S19
- Ryzyko: Zmieszane skale czasu
- Decyzja: Opis: sekundy uderzenia, lata zapylenia
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Ewolucja mózgu

- ID: `mozg`, kształt 19, model „mozg”
- Data: Ostatnie miliony lat, powolna zmiana
- Aktywacja: 16.5 ≤ u < 17.5
- Rodzaj i podstawa: Długi proces, Ślady i pomiary
- Opis: W toku ewolucji linii człowieka zmieniała się wielkość mózgu.
- Parametr: wybór: Dawni przodkowie / Dziś
- Karta: K25. Źródła: S21
- Ryzyko: Objętość jako inteligencja
- Decyzja: Zaprzeczone wprost
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Homo sapiens

- ID: `czlowiek`, kształt 35
- Data: ok. 300 tys. lat temu, najstarsze znane szczątki
- Aktywacja: 17.5 ≤ u < 18.5
- Rodzaj i podstawa: Wydarzenie, Ślady i pomiary
- Opis: W Afryce pojawili się wcześni przedstawiciele naszego gatunku.
- Parametr: brak
- Karta: K26. Źródła: S20, S21
- Ryzyko: Data jako narodziny świadomości
- Decyzja: Data dotyczy szczątków
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Epoka maszyn

- ID: `maszyny`, kształt 26, model „kola”
- Data: XVIII i XIX wiek, rewolucja przemysłowa
- Aktywacja: 18.5 ≤ u < 19.5
- Rodzaj i podstawa: Długi proces, Historia
- Opis: Maszyna parowa i fabryki zmieniły sposób pracy ludzi.
- Parametr: suwak: wolno – szybko, bez jednostki, domyślnie 0.35
- Karta: brak w pakiecie. Źródła: S32
- Ryzyko: Treść spoza pakietu wiedzy
- Decyzja: Źródło S32, przełożenia liczone z liczby zębów
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Dziś

- ID: `dzis`, kształt 20
- Data: Dziś, ok. 13,8 mld lat od początku
- Aktywacja: 19.5 ≤ u < 20.5
- Rodzaj i podstawa: Wydarzenie, Obserwacje
- Opis: Wszechświat ma około 13,8 miliarda lat.
- Parametr: suwak: dzień – noc, bez jednostki, domyślnie 0.62
- Karta: K27. Źródła: S2
- Ryzyko: Brak
- Decyzja: Punkt odniesienia osi
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Droga Mleczna i Andromeda

- ID: `andromeda`, kształt 29
- Data: Kolejne 10 mld lat, dwa możliwe przebiegi
- Aktywacja: 20.5 ≤ u < 21.5
- Rodzaj i podstawa: Możliwy wariant, Scenariusz
- Opis: W analizie z 2025 r. zderzenie w tym czasie wystąpiło w około połowie symulowanych przypadków.
- Parametr: wybór: Minięcie / Zderzenie
- Karta: K30. Źródła: S22
- Ryzyko: Pewne zderzenie za 4,5 mld lat
- Decyzja: Dwa przebiegi, 50% tylko przy badaniu z 2025 r.
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Horyzont kosmologiczny

- ID: `horyzont`, kształt 30
- Data: Daleka przyszłość, jeśli ekspansja będzie przyspieszać
- Aktywacja: 21.5 ≤ u < 22.5
- Rodzaj i podstawa: Możliwy wariant, Scenariusz
- Opis: Przy stale przyspieszającej ekspansji światło wysłane z odległych galaktyk przestanie do nas docierać.
- Parametr: zdarzenie: Wyślij światło zza granicy
- Karta: brak w pakiecie. Źródła: S31
- Ryzyko: Mylenie z horyzontem czarnej dziury
- Decyzja: Osobne sceny, źródło S31
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Daleka przyszłość

- ID: `zmierzch`, kształt 36
- Data: Bardzo odległa przyszłość, model z 1997 r.
- Aktywacja: 22.5 ≤ u < 23.5
- Rodzaj i podstawa: Możliwy wariant, Scenariusz
- Opis: W jednym z modeli gwiazdy stopniowo gasną, pozostawiając różne rodzaje pozostałości.
- Parametr: suwak: początek – koniec, bez jednostki, domyślnie 0.35
- Karta: K32. Źródła: S24, S9
- Ryzyko: Pewna prognoza
- Decyzja: Status scenariusza, model z 1997 r.
- Test: katalog (16), granice (10), rysowanie w przeglądarce

## Wnętrze atomu

- ID: `atom`, kształt 5
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „rekombinacja”
- Rodzaj i podstawa: Model zjawiska, Model naukowy
- Opis: Chmura pokazuje, gdzie z większym prawdopodobieństwem wykryjemy elektron.
- Parametr: wybór: 1s / 2s / 2p / 3d
- Karta: K7. Źródła: S4, S5
- Ryzyko: Elektron na orbicie
- Decyzja: Punkty losowane z gęstości prawdopodobieństwa
- Test: katalog (16), rysowanie w przeglądarce

## Linia 21 cm

- ID: `spin`, kształt 34
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „rekombinacja”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Przejście między poziomami nadsubtelnymi wodoru może prowadzić do emisji fali radiowej o długości około 21 cm.
- Parametr: wybór: Wyższy / Niższy
- Karta: K8. Źródła: S5, S6
- Ryzyko: „Procent spinu”
- Decyzja: Dwa poziomy nadsubtelne
- Test: katalog (16), rysowanie w przeglądarce

## Życie gwiazdy

- ID: `zycie-gwiazdy`, kształt 37
- Data: Model zjawiska, czas lokalny gwiazdy
- Aktywacja: wejście z listy lub ze sceny „gwiazdy”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Masa gwiazdy wpływa na jej ewolucję i sposób zakończenia życia.
- Parametr: wybór: Podobna do Słońca / Masywna
- Karta: K11. Źródła: S9
- Ryzyko: Słońce jako supernowa
- Decyzja: Dwie udokumentowane ścieżki
- Test: katalog (16), rysowanie w przeglądarce

## Galaktyka

- ID: `galaktyka`, kształt 8
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „siec”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Galaktyki są częścią większej sieci kosmicznej.
- Parametr: brak
- Karta: K13. Źródła: S8
- Ryzyko: Brak
- Decyzja: Przekrój bez daty
- Test: katalog (16), rysowanie w przeglądarce

## DNA

- ID: `dna`, kształt 12
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „slady”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Dwie nici DNA tworzą podwójną helisę. Zasady łączą się w pary A–T i G–C.
- Parametr: zdarzenie: Rozdziel nici
- Karta: K17. Źródła: S14
- Ryzyko: Złe parowanie
- Decyzja: Tylko A–T i G–C
- Test: katalog (16), rysowanie w przeglądarce

## Komórka bez jądra

- ID: `komorka`, kształt 13
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „slady”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Bakteria to jedna komórka. Nie ma jądra, a jej DNA leży swobodnie w środku.
- Parametr: zdarzenie: Pokaż rozdwojenie
- Karta: brak w pakiecie. Źródła: S29
- Ryzyko: Bakteria w mitozie
- Decyzja: Osobna scena mitozy
- Test: katalog (16), rysowanie w przeglądarce

## Podział komórki

- ID: `mitoza`, kształt 15, model „komorka”
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „ocean”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Podczas mitozy kopie chromosomów rozdzielają się do dwóch jąder potomnych.
- Parametr: suwak: przed – po podziale, bez jednostki, domyślnie 0
- Karta: K19. Źródła: S15
- Ryzyko: DNA kopiowane w trakcie mitozy
- Decyzja: Etapy podpisane, cytokineza osobno
- Test: katalog (16), rysowanie w przeglądarce

## Neuron

- ID: `neuron`, kształt 24
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „mozg”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: W synapsie chemicznej komórka przekazuje sygnał za pomocą neuroprzekaźników.
- Parametr: zdarzenie: Wyślij impuls
- Karta: K20. Źródła: S27, S16
- Ryzyko: Sygnał jako prąd przez szczelinę
- Decyzja: Pokazany neuroprzekaźnik
- Test: katalog (16), rysowanie w przeglądarce

## Prosta decyzja

- ID: `decyzja`, kształt 25
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „mozg”
- Rodzaj i podstawa: Model zjawiska, Model naukowy
- Opis: Jeden z modeli opisuje szybki wybór jako zbieranie argumentów aż do przekroczenia progu.
- Parametr: wybór: Za lewą / Za prawą
- Karta: brak w pakiecie. Źródła: S30
- Ryzyko: Scena „Emocja” bez podstaw
- Decyzja: Zastąpiona modelem prostego wyboru, źródło S30
- Test: katalog (16), rysowanie w przeglądarce

## Czarna dziura

- ID: `czarna-dziura`, kształt 31
- Data: Model zjawiska, bez daty
- Aktywacja: wejście z listy lub ze sceny „zmierzch”
- Rodzaj i podstawa: Model zjawiska, Obserwacje
- Opis: Horyzont zdarzeń wyznacza granicę, zza której światło nie może się wydostać.
- Parametr: brak
- Karta: K31. Źródła: S23
- Ryzyko: Schemat brany za symulację
- Decyzja: Podpis „Schemat”
- Test: katalog (16), rysowanie w przeglądarce

## Myślące maszyny

- ID: `siecmaszyn`, kształt 27
- Data: Wizja autorska, bez prognozy
- Aktywacja: wejście z listy lub ze sceny „dzis”
- Rodzaj i podstawa: Wizja autorska, Wizja autorska
- Opis: Jak mogłaby zmienić się cywilizacja w jednym z wyobrażonych wariantów przyszłości?
- Parametr: suwak: krata – organizm, bez jednostki, domyślnie 0.3
- Karta: K28. Źródła: brak, fikcja
- Ryzyko: Prognoza techniki
- Decyzja: Wizja autorska, bez dat
- Test: katalog (16), rysowanie w przeglądarce

## Rój wokół gwiazdy

- ID: `roj`, kształt 28
- Data: Wizja autorska, bez prognozy
- Aktywacja: wejście z listy lub ze sceny „dzis”
- Rodzaj i podstawa: Wizja autorska, Wizja autorska
- Opis: Wyobraź sobie cywilizację korzystającą z wielu kolektorów energii wokół gwiazdy.
- Parametr: suwak: kilka – bardzo dużo, bez jednostki, domyślnie 0.45
- Karta: K29. Źródła: brak, fikcja
- Ryzyko: Prognoza techniki
- Decyzja: Wizja autorska, bez dat
- Test: katalog (16), rysowanie w przeglądarce

## Gdzie czas był nadpisywany

- Wersja 1.2.1 liczyła lata „temu” jako różnicę od 13,787 mld lat. Przy 220 latach traciła dokładność. Teraz czas ma punkt odniesienia: od początku albo względem dziś.
- Shadery dostawały położenie sąsiednich scen i mieszały dwa obrazy. Teraz silnik rysuje dokładnie jedną scenę.
- Pokazy zdarzeń miały własny zegar bez końca. Teraz mają sekundy pokazu i stan spoczynkowy.
- Zapisy z wersji 1.x nie zawierały pozycji na osi, więc nie trzeba jej przenosić.

## Sceny, których pakiet nie opisywał

- „Źródła” to teraz „Ślady pierwszego życia”.
- „Maszyny” została jako historia XVIII i XIX wieku.
- „Horyzont” to horyzont kosmologiczny. Horyzont czarnej dziury ma osobny przekrój.
- „Emocja” zniknęła, bo nie miała podstaw. Zastąpił ją przekrój „Prosta decyzja”.
