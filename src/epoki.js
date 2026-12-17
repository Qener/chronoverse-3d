// Treść i ustawienia epok. t = lata od Wielkiego Wybuchu, jm = ile metrów ma jednostka sceny (0: skala umowna).
// kam = [obrót, pochylenie, odległość, min, max]; suw = suwak epoki; zd = zdarzenie; pkt = punkty do dotknięcia.
import { ROK, DZIS } from './czas.js';
const s = x => x / ROK, temu = x => DZIS - x, st = Math.PI / 180;
const geo = (a, o, r = 1) => [Math.cos(a * st) * Math.sin(o * st) * r, Math.sin(a * st) * r, Math.cos(a * st) * Math.cos(o * st) * r];
const LAB = { g: [.014, .034, .066], d: [.006, .012, .026], tl: [0, 0, 0] };
const BAZA = [
 { id: 'poczatek', n: 'Początek', kr: 'Cały widoczny wszechświat mieści się w punkcie.', t: s(1e-43), jm: 1e-35, kam: [.5, .42, 5.2, 1, 12], ...LAB,
  op: 'Najwcześniejsza chwila, o której fizyka potrafi cokolwiek powiedzieć. Przestrzeń i czas są tu niespokojne, jak powierzchnia wrzącej wody. Nie był to wybuch w pustce: rozszerzała się sama przestrzeń, wszędzie naraz.',
  wi: 'Drgająca powierzchnia to umowny obraz kwantowych wahań przestrzeni. Teorii, która by je dokładnie opisała, wciąż nie mamy.',
  suw: { n: 'Niepokój przestrzeni', d: .45, a: 'gładka', b: 'wrząca' }, zd: { n: 'Rozbłysk', op: 'Energia tryska z punktu na zewnątrz.', czas: 5 },
  pkt: [['Gęsty środek', [0, 0, 0], 'Energia skupiona w obszarze mniejszym od protonu. Temperatura sięga 10³² kelwinów.'], ['Kwantowa piana', [1.5, .05, .9], 'Na odległości 10⁻³⁵ metra pojęcia „tu” i „teraz” przestają być ostre.']] },
 { id: 'inflacja', n: 'Inflacja', kr: 'Przestrzeń rośnie gwałtowniej niż kiedykolwiek.', t: s(1e-33), jm: 0, kam: [.7, .35, 5.2, 1.2, 12], ...LAB,
  op: 'W ułamku sekundy odległości urosły co najmniej 10²⁶ razy. Maleńkie kwantowe zmarszczki rozciągnęły się do rozmiarów kosmicznych. Z nich wyrosną później galaktyki.',
  wi: 'Siatka to sama przestrzeń. Węzły nie lecą przez pustkę, tylko oddalają się, bo rośnie odległość między nimi.',
  suw: { n: 'Tempo rozszerzania', d: .45, a: 'powoli', b: 'gwałtownie' }, zd: { n: 'Zmarszczka', op: 'Fala zagęszczenia przechodzi przez siatkę.', czas: 4, imp: 1 },
  pkt: [['Węzeł przestrzeni', [1, .5, .5], 'Każdy węzeł widzi to samo: wszyscy sąsiedzi oddalają się od niego. Żaden punkt nie jest środkiem.']] },
 { id: 'kwarki', n: 'Zupa kwarkowa', kr: 'Cząstki krążą swobodnie w gorącej plazmie.', t: s(1e-8), jm: 1e-15, kam: [.3, .25, 5.4, 1, 12], g: [.030, .030, .060], d: [.010, .012, .026], tl: [0, 0, 0],
  op: 'Wszechświat wypełnia gęsta ciecz z kwarków i gluonów. Jest tak gorąco, że nic trwalszego nie może się utrzymać. Podobną plazmę fizycy odtwarzają dziś w akceleratorach, zderzając jądra ołowiu.',
  wi: 'Barwne kulki to kwarki, poświata to gluony, które je wiążą. Kolory są umowne.',
  suw: { n: 'Temperatura', d: .75, a: 'chłodniej', b: 'goręcej' }, zd: { n: 'Zderzenie', op: 'Fala uderzeniowa rozchodzi się przez plazmę.', czas: 4, imp: 1 },
  pkt: [['Wolne kwarki', [.9, .5, .6], 'Obniż temperaturę suwakiem. Poniżej progu kwarki połączą się w trójki i już się nie rozdzielą.']] },
 { id: 'protony', n: 'Protony i neutrony', kr: 'Kwarki łączą się po trzy i tak zostaje.', t: s(1e-5), jm: 1.7e-15, kam: [.4, .25, 3.2, .7, 11], ...LAB,
  op: 'Gdy temperatura spada poniżej około dwóch bilionów stopni, kwarki zostają uwięzione w trójkach. Tak powstają protony i neutrony, z których składa się każdy z nas. Niemal cała ich masa to energia pola, nie same kwarki.',
  wi: 'Nitki między kwarkami to pole gluonowe. Im dalej je rozciągniesz, tym mocniej ciągnie z powrotem.',
  suw: { n: 'Energia kwarków', d: .4, a: 'spokojne', b: 'wzbudzone' }, zd: { n: 'Rozciągnij wiązanie', op: 'Jeden kwark odskakuje i wraca jak na gumie.', czas: 5 },
  pkt: [['PROTON', [0, 0, 0], 'Trzy kwarki: dwa górne i jeden dolny. Średnica to około 1,7 femtometra, czyli 0,0000000000000017 metra.']] },
 { id: 'jadra', n: 'Pierwsze jądra', kr: 'Cały kosmos działa jak wnętrze gwiazdy.', t: s(180), jm: 1.2e-14, kam: [.5, .3, 4.6, .8, 12], ...LAB,
  op: 'Protony i neutrony zderzają się i sklejają w jądra helu. Po około dwudziestu minutach jest już na to za zimno. Zostaje mniej więcej 75% wodoru i 25% helu, licząc według masy. Te proporcje widać do dziś.',
  wi: 'Czwórki kulek to jądra helu. Smugi falowe to fotony, czyli cząstki światła.',
  suw: { n: 'Ilość helu', d: .5, a: 'mało', b: 'dużo' }, zd: { n: 'Fuzja', op: 'Cztery nukleony łączą się w jądro helu i oddają energię.', czas: 5 },
  pkt: [['Jądro helu', [0, 0, 0], 'Dwa protony i dwa neutrony. Ważą razem o 0,7% mniej niż osobno. Ta różnica zamieniła się w energię.']] },
 { id: 'atomy', n: 'Atom: nałożone fale', kr: 'Powstają atomy i światło rusza w drogę.', t: 3.8e5, jm: 7.2e-11, kam: [.12, .12, 4.4, .25, 14], ...LAB, fale: 1,
  op: 'Wszechświat ostygł do około 3000 kelwinów. Elektrony mogą zostać przy jądrach, powstają pierwsze atomy, a przestrzeń robi się przezroczysta. Światło z tej chwili dociera do nas do dziś jako mikrofalowe promieniowanie tła.\n\nAtom nie jest małym układem słonecznym. Elektron to fala stojąca rozlana wokół jądra. Nałożone na siebie fale tworzą „kulę energii”, a kropkowany okrąg jest tylko szkolnym uproszczeniem.',
  wi: 'Jasność poświaty to suma kilku nałożonych fal. Zmień ich liczbę, amplitudę i częstotliwość w sterowaniu, a kula ułoży się inaczej. Jądro jest tu narysowane tysiące razy za duże.',
  suw: { n: 'Poziom energii', d: 0, a: '1', b: '4', krok: 3 }, zd: { n: 'Wyślij foton', op: 'Foton trafia w atom, pobudza falę elektronu i leci dalej.', czas: 5 },
  pkt: [['PROTON', [0, 0, 0], 'Jądro wodoru. Zajmuje jedną stutysięczną szerokości atomu, a ma 99,9% jego masy.'], ['ELECTRON', 'elektron', 'Punkt na okręgu to model Bohra z 1913 roku. W rzeczywistości elektron jest całą tą poświatą naraz.'], ['Fala elektronu', [-.35, .5, .2], 'Tam, gdzie fale się wzmacniają, elektron znajdziesz najczęściej.']] },
 { id: 'siec', n: 'Kosmiczna sieć', kr: 'Grawitacja splata materię we włókna.', t: 5e7, jm: 1.2e23, kam: [.6, .3, 5.6, .6, 13], ...LAB,
  op: 'Nie ma jeszcze ani jednej gwiazdy. Ciemna materia powoli spływa tam, gdzie od początku było jej odrobinę więcej. Powstaje sieć włókien, a na ich skrzyżowaniach urodzą się galaktyki.',
  wi: 'To prawdziwe, uproszczone obliczenie: przybliżenie Zeldowicza. Przesuń oś czasu, a sieć zgęstnieje zgodnie z prawem grawitacji.',
  suw: { n: 'Siła grawitacji', d: .5, a: 'słaba', b: 'silna' }, zd: { n: 'Odwróć grawitację', op: 'Włókna rozpływają się, a potem zbierają na nowo.', czas: 6 },
  pkt: [['Węzeł sieci', [.35, .15, .2], 'Tu schodzi się kilka włókien. W takich miejscach leżą dziś gromady galaktyk.'], ['Pustka', [-1.3, .7, .6], 'Obszary prawie bez materii mają średnio dziesiątki milionów lat świetlnych.']] },
 { id: 'gwiazdy', n: 'Pierwsze gwiazdy', kr: 'Po milionach lat ciemności zapala się światło.', t: 1.8e8, jm: 9e9, kam: [.4, .2, 5, 1, 13], g: [.014, .030, .062], d: [.006, .011, .025], tl: [.7, 0, 0],
  op: 'Obłoki wodoru i helu zapadają się pod własnym ciężarem. Pierwsze gwiazdy były prawdopodobnie dziesiątki do setek razy cięższe od Słońca. Żyły zaledwie kilka milionów lat i kończyły wybuchem. Powstały w nich węgiel, tlen i żelazo.',
  wi: 'Gaz krąży i spada na gwiazdę. Rozmiar gwiazdy względem obłoku jest mocno powiększony.',
  suw: { n: 'Masa gwiazdy', d: .7, a: 'lekka', b: 'ciężka' }, zd: { n: 'Supernowa', op: 'Gwiazda wybucha i rozrzuca nowe pierwiastki.', czas: 12 },
  pkt: [['Gwiazda', [0, 0, 0], 'Błękitna, bo powierzchnia ma ponad 50 tysięcy stopni. W środku wodór zamienia się w hel.', 'gwiazda'], ['Obłok gazu', [1.5, .5, -.6], 'Złoty blask to wodór pobudzony promieniowaniem gwiazdy.']] },
 { id: 'galaktyka', n: 'Droga Mleczna', kr: 'Miliardy gwiazd tworzą wirujący dysk.', t: 4e9, jm: 2.1e20, kam: [.4, .62, 5.6, .7, 14], g: [.010, .022, .046], d: [.005, .009, .020], tl: [0, 0, 0],
  op: 'Mniejsze galaktyki łączą się w większe. Nasza ma dziś od 100 do 400 miliardów gwiazd i około 100 tysięcy lat świetlnych średnicy. Jej ramiona to fale zagęszczenia: gwiazdy przez nie przepływają, jak samochody przez korek.',
  wi: 'Cząstki oznaczają skupiska gwiazd, złote plamy to obłoki, w których rodzą się nowe.',
  suw: { n: 'Nawinięcie ramion', d: .5, a: 'luźne', b: 'ciasne' }, zd: { n: 'Zderz galaktyki', op: 'Mniejsza galaktyka przechodzi obok i rozciąga ramiona grawitacją.', czas: 14 },
  pkt: [['Jądro galaktyki', [0, 0, 0], 'W środku kryje się czarna dziura Sagittarius A*, cztery miliony razy cięższa od Słońca.'], ['Okolice Słońca', [1.05, 0, .6], 'Około 26 tysięcy lat świetlnych od środka. Słońce pojawi się tu dopiero za pięć miliardów lat.']] },
 { id: 'uklad', n: 'Układ Słoneczny', kr: 'Z obłoku pyłu powstają Słońce i planety.', t: temu(4.6e9), jm: 0, kam: [.5, .55, 5.8, .8, 14], g: [.010, .020, .044], d: [.005, .009, .020], tl: [.25, 0, 0],
  op: 'Obłok gazu wzbogacony pyłem dawnych gwiazd zapada się i spłaszcza. W środku zapala się Słońce. Ziarenka pyłu zlepiają się w skały, skały w planety, a każda planeta wymiata dla siebie przerwę w dysku.',
  wi: 'Bliżej Słońca pył krąży szybciej, zgodnie z prawem Keplera. Odległości i rozmiary planet są ściśnięte, żeby zmieściły się na ekranie.',
  suw: { n: 'Siła młodych planet', d: .6, a: 'słabe', b: 'silne' }, zd: { n: 'Kometa', op: 'Kometa mija Słońce z warkoczem skierowanym od niego.', czas: 9 },
  pkt: [['Słońce', [0, 0, 0], 'Skupia 99,86% masy całego układu.', 'slonce'], ['Pas pyłu', [1.45, 0, 1.2], 'Za granicą śniegu woda zamarza. Z lodu i gazu powstaną tu planety olbrzymy.']] },
 { id: 'ziemia', n: 'Ziemia i Księżyc', kr: 'Zderzenie dwóch planet daje nam Księżyc.', t: temu(4.5e9), jm: 6.371e6, kam: [.6, .22, 5.2, 1.35, 14], g: [.016, .018, .040], d: [.006, .009, .020], tl: [.2, 0, 0], slon: [.75, .35, .6],
  op: 'W młodą Ziemię uderza ciało wielkości Marsa, zwane Teją. Skały topią się i wylatują na orbitę. Z tego pierścienia skleja się Księżyc. Krążył wtedy kilkanaście razy bliżej niż dziś.',
  wi: 'Powierzchnię pokrywa ocean magmy. Pierścień to gruz, z którego rośnie Księżyc.',
  suw: { n: 'Ciepło powierzchni', d: .8, a: 'skorupa', b: 'magma' }, zd: { n: 'Uderzenie Tei', op: 'Zderzenie od początku: wyrzut, pierścień, nowy Księżyc.', czas: 18 },
  pkt: [['Ocean magmy', geo(12, 30), 'Powierzchnia miała ponad tysiąc stopni i stygła miliony lat.'], ['Młody Księżyc', 'ksiezyc', 'Skały przywiezione przez Apollo mają skład bardzo podobny do ziemskich.', 'ksiezyc']] },
 { id: 'geotermia', n: 'Gorące źródła', kr: 'Para, skały i woda: kuchnia życia.', t: temu(4.1e9), jm: 12, kam: [.12, .17, 5.2, 1.4, 7], g: [.23, .185, .20], d: [.36, .235, .20], tl: [0, 0, 1], minP: .06,
  op: 'Skorupa zastygła, spadł deszcz, powstały oceany. Pod cienką skałą wciąż jest gorąco, więc z ziemi bucha para. W takich miejscach woda, ciepło i minerały mogły zbudować pierwsze złożone cząsteczki. Inna hipoteza wskazuje źródła na dnie oceanu.',
  wi: 'Rdzawy kolor daje żelazo w skałach. Podobne pola można dziś zobaczyć na Islandii.',
  suw: { n: 'Siła pary', d: .5, a: 'smużka', b: 'kłęby' }, zd: { n: 'Erupcja gejzeru', op: 'Woda pod ziemią wrze i wyrzuca słup pary.', czas: 10 },
  pkt: [['Gejzer', [0, -.35, 0], 'Woda pod ciśnieniem przegrzewa się powyżej 100 stopni. Gdy ciśnienie spada, wrze cała naraz.'], ['Błotna kałuża', [1.5, -.4, -.5], 'Na przemian wysycha i nasiąka. Takie cykle pomagają łączyć małe cząsteczki w łańcuchy.']] },
 { id: 'dna', n: 'Cząsteczki życia', kr: 'Łańcuch, który potrafi zrobić własną kopię.', t: temu(3.95e9), jm: 1.6e-9, kam: [.5, .12, 5, .8, 11], g: [.010, .038, .066], d: [.005, .014, .028], tl: [0, 0, 0],
  op: 'Wśród wielu cząsteczek pojawia się taka, która przechowuje przepis i daje się skopiować. Pierwszy był prawdopodobnie RNA, jedna nić. Później rolę archiwum przejęło trwalsze, podwójne DNA. Od tej chwili działa dobór naturalny.',
  wi: 'Podwójna helisa DNA. Jasne kulki to rusztowanie, barwne pary w środku to litery kodu.',
  suw: { n: 'Skręcenie helisy', d: .5, a: 'drabina', b: 'ciasny skręt' }, zd: { n: 'Rozdziel nici', op: 'Helisa rozpina się jak zamek. Tak zaczyna się kopiowanie.', czas: 7 },
  pkt: [['Para zasad', [0, 0, 0], 'Litery łączą się zawsze tak samo: A z T, G z C. Dlatego z jednej nici można odtworzyć drugą.'], ['Rusztowanie', [.55, 1.1, .35], 'Cukier i fosforan na przemian. Nić ma tylko dwa nanometry szerokości.']] },
 { id: 'komorka', n: 'Pierwsza komórka', kr: 'Cienka błona oddziela „ja” od świata.', t: temu(3.6e9), jm: 4e-7, kam: [.75, .3, 4.6, .6, 11], g: [.010, .036, .062], d: [.005, .014, .027], tl: [0, 0, 0],
  op: 'Tłuszcze w wodzie same układają się w pęcherzyki. Gdy w środku znajdą się kopiujące się cząsteczki, powstaje komórka. Najstarsze dobrze potwierdzone ślady życia mają około 3,5 miliarda lat.',
  wi: 'Wycięty fragment pokazuje dwie warstwy błony, złotą nić z przepisem i maszynerię, która z niego czyta.',
  suw: { n: 'Falowanie błony', d: .45, a: 'sztywna', b: 'miękka' }, zd: { n: 'Podział', op: 'Komórka rozciąga się i dzieli na dwie.', czas: 9 },
  pkt: [['Błona', [-.85, .85, .85], 'Dwie warstwy tłuszczów, razem około pięciu nanometrów grubości.'], ['Materiał genetyczny', [0, .15, .2], 'Jedna długa pętla DNA, zwinięta luźno w środku.'], ['Wici', [-2.6, 0, 0], 'Obracają się jak śruba okrętowa i pchają komórkę.']] },
 { id: 'tlen', n: 'Wielkie utlenienie', kr: 'Drobne organizmy zmieniają atmosferę.', t: temu(2.4e9), jm: 6.371e6, kam: [.9, .2, 3.6, 1.2, 12], g: [.014, .018, .038], d: [.006, .009, .019], tl: [.1, 0, 0], slon: [.6, .35, .7],
  op: 'Sinice nauczyły się rozbijać wodę światłem słonecznym. Ich odpadem był tlen. Dla większości ówczesnego życia był trucizną, a zużywając metan, pomógł wywołać wielkie zlodowacenie. Później umożliwił oddychanie.',
  wi: 'Pomarańczowa mgła to dawna atmosfera z metanem. Dodaj tlenu, a niebo zrobi się niebieskie.',
  suw: { n: 'Ilość tlenu', d: .4, a: 'mgła', b: 'błękit' }, zd: { n: 'Zlodowacenie', op: 'Lód schodzi od biegunów do równika i po czasie ustępuje.', czas: 14 },
  pkt: [['Zakwit sinic', geo(8, 62), 'Zielonkawy ocean pełen mikrobów. Wytwarzają tlen przez setki milionów lat.'], ['Młody ląd', geo(28, 40), 'Goła skała. Żelazo rdzewieje w niej po raz pierwszy.']] },
 { id: 'mitoza', n: 'Podział komórki', kr: 'Złożona komórka dzieli się jak w zegarku.', t: temu(1.7e9), jm: 7e-6, kam: [.25, .2, 4.2, .6, 11], ...LAB,
  op: 'Jedna komórka wchłonęła drugą i zamiast ją strawić, zaczęła z nią współpracować. Tak powstały mitochondria i komórki z jądrem, z których zbudowane są grzyby, rośliny i zwierzęta. Ich podział wymaga precyzyjnego rozdzielenia chromosomów.',
  wi: 'Obraz naśladuje mikroskop konfokalny. Jasna płytka w środku to chromosomy, promienie to włókna, które je rozciągają.',
  suw: { n: 'Faza podziału', d: .36, a: 'jądro', b: 'dwie' }, zd: { n: 'Podziel', op: 'Cały podział od początku do końca.', czas: 12 },
  pkt: [['Chromosomy', [0, .3, 0], 'Ustawiają się w jednej płaszczyźnie, a potem połowa każdego wędruje w inną stronę.'], ['Biegun wrzeciona', [.85, 0, 0], 'Stąd wyrastają włókna, które łapią chromosomy i ciągną je do siebie.']] },
 { id: 'kambr', n: 'Życie w oceanie', kr: 'Pojawiają się oczy, pancerze i ruch.', t: temu(5.2e8), jm: .11, kam: [.55, .12, 5.2, 1, 9], g: [.012, .055, .095], d: [.004, .016, .032], tl: [0, 0, 0], minP: -.1,
  op: 'W ciągu kilkudziesięciu milionów lat powstaje większość znanych dziś typów budowy zwierząt. Trylobity mają już oczy złożone z setek soczewek. Meduzy pływają tak samo jak dziś.',
  wi: 'Meduza to fala, która biegnie po dzwonie i wypycha wodę. Na dnie wędrują trylobity. Ich rozmiary są powiększone względem meduzy.',
  suw: { n: 'Tempo pulsowania', d: .4, a: 'spokojnie', b: 'szybko' }, zd: { n: 'Spłosz', op: 'Meduza gwałtownie kurczy dzwon i ucieka w górę.', czas: 5 },
  pkt: [['Meduza', [0, .9, .5], 'Nie ma mózgu ani serca, a pływa od ponad pół miliarda lat.'], ['Trylobit', [1.35, -1.2, 1.2], 'Przetrwały prawie 270 milionów lat. Skamieniałości znajduje się także w Górach Świętokrzyskich.']] },
 { id: 'pangea', n: 'Pangea', kr: 'Wszystkie lądy są jednym kontynentem.', t: temu(2.0e8), jm: 6.371e6, kam: [.12, .12, 3.5, 1.2, 12], g: [.009, .018, .038], d: [.004, .008, .018], tl: [.1, 0, 0], slon: [.45, .4, .8],
  op: 'Z bieguna na biegun można by przejść prawie suchą stopą. Po lądzie chodzą pierwsze dinozaury. Około 200 milionów lat temu Pangea zaczyna pękać, a w szczelinie rodzi się Atlantyk.',
  wi: 'Lądy to dzisiejsze kontynenty obrócone do dawnego położenia. Rekonstrukcja jest uproszczona.',
  suw: { n: 'Wędrówka kontynentów', d: 0, a: 'dawniej', b: 'dziś' }, zd: { n: 'Wulkany', op: 'Wzdłuż pęknięcia otwierają się wulkany.', czas: 9 },
  pkt: [['Przyszły Atlantyk', geo(8, -8), 'Tędy pójdzie pęknięcie między Ameryką a Afryką.'], ['Ocean Tetydy', geo(2, 62), 'Zamknie się, gdy Afryka i Indie ruszą na północ. Z jego dna powstały między innymi Alpy.']] },
 { id: 'uderzenie', n: 'Planetoida', kr: 'Jeden dzień kończy epokę dinozaurów.', t: temu(6.6e7), jm: 6.371e6, kam: [-1.0, .3, 3.5, 1.2, 12], g: [.009, .018, .038], d: [.004, .008, .018], tl: [.1, 0, 0], slon: [-.5, .5, .75],
  op: 'Planetoida o średnicy około 10 kilometrów uderza w okolice dzisiejszego Jukatanu. Pył i sadza zasłaniają Słońce na lata. Ginie około trzech czwartych gatunków. Przeżywa jedna gałąź dinozaurów, czyli ptaki, oraz małe ssaki.',
  wi: 'Wyrzucone skały obiegają glob. Planetoida jest mocno powiększona, w prawdziwej skali byłaby niewidoczna.',
  suw: { n: 'Zapylenie atmosfery', d: .25, a: 'czyste', b: 'mrok' }, zd: { n: 'Uderz ponownie', op: 'Planetoida nadlatuje, uderza i wyrzuca skały na cały glob.', czas: 16 },
  pkt: [['Chicxulub', geo(17, -66), 'Krater ma około 180 kilometrów średnicy i leży pod osadami w Meksyku.'], ['Indie w drodze', geo(-14, 66), 'Samotna wyspa płynie na północ. Za kilkanaście milionów lat zderzy się z Azją i wypiętrzy Himalaje.']] },
 { id: 'mozg', n: 'Umysł', kr: 'Materia zaczyna zastanawiać się nad sobą.', t: temu(3e5), jm: .065, kam: [.95, .18, 4.4, .9, 11], ...LAB,
  op: 'Pojawia się Homo sapiens. Jego mózg ma około 86 miliardów komórek nerwowych. Atomy, które powstały w gwiazdach, potrafią teraz zapytać, skąd się wzięły.',
  wi: 'Świecące punkty to impulsy biegnące po włóknach między obszarami kory.',
  suw: { n: 'Aktywność', d: .5, a: 'sen', b: 'skupienie' }, zd: { n: 'Impuls myśli', op: 'Fala pobudzenia rusza z czoła i przechodzi przez całą korę.', czas: 6 },
  pkt: [['Kora czołowa', [0, .25, 1.15], 'Planowanie, decyzje i wyobraźnia.'], ['Kora wzrokowa', [0, .1, -1.2], 'Obraz z oczu trafia na sam tył głowy.']] },
 { id: 'dzis', n: 'Dziś', kr: 'Miasta świecą, a my patrzymy wstecz.', t: DZIS, jm: 6.371e6, kam: [.33, .55, 3.4, 1.15, 13], g: [.009, .018, .040], d: [.004, .008, .018], tl: [.12, 0, 0], slon: [0, 0, 0],
  op: 'Minęło 13,8 miliarda lat. Na jednej planecie żyje ponad osiem miliardów ludzi. Gdyby całą historię wszechświata zmieścić w roku, nasz gatunek pojawiłby się 31 grudnia około 23:48.',
  wi: 'Obraz Ziemi pochodzi ze zdjęć satelitarnych NASA, światła miast również. Przybliż palcami i obróć glob.',
  suw: { n: 'Pora dnia', d: .62, a: 'świt', b: 'noc' }, zd: { n: 'Burza słoneczna', op: 'Wiatr słoneczny uderza w pole magnetyczne i zapala zorze.', czas: 11 },
  pkt: [['Trójmiasto', geo(54.4, 18.6), 'Tak duża byłaby chmura elektronowa atomu, którego jądro miałoby rozmiar ludzkiej głowy.', 'proporcje'], ['Warszawa', geo(52.2, 21), 'Po zmroku łatwo odczytać z orbity układ dróg i miast.'], ['Satelity', geo(20, 60, 1.16), 'Tysiące urządzeń krąży kilkaset kilometrów nad nami. Okrążają Ziemię w półtorej godziny.'], ['Księżyc', 'ksiezyc', 'W prawdziwej skali byłby stąd dziesięć razy dalej.', 'ksiezyc']] },
];
// Wątki dodane w wersji 1.2. po = po której epoce wchodzą; nr = numer kształtu w shaderze.
const NOWE = [
 { po: 'atomy', nr: 21, id: 'spin', n: 'Spin', kr: 'Odwrócony elektron wysyła falę radiową.', t: 1.5e7, jm: 0, kam: [.5, .28, 5, 1, 12], ...LAB,
  op: 'W ciemności przed pierwszymi gwiazdami kosmos wypełnia zwykły wodór. Elektron i proton mają spin, czyli coś w rodzaju wewnętrznej strzałki. Gdy strzałka elektronu się odwraca, atom wysyła falę radiową o długości 21 centymetrów. Astronomowie szukają dziś tego sygnału.',
  wi: 'Jak pokazać coś, co nie ma kształtu? Strzałka jest umowna. Nic się tu naprawdę nie kręci, a przed pomiarem spin może być w obu stanach naraz.',
  suw: { n: 'Stan spinu', d: .12, a: 'w górę', b: 'w dół' }, zd: { n: 'Odwróć spin', op: 'Zmiana stanu rozchodzi się od środka, a atomy wysyłają fale.', czas: 12 },
  pkt: [['Spin elektronu', [0, .42, 0], 'Pomiar daje tylko dwa wyniki: w górę albo w dół. Suwak ustawia szansę na każdy z nich.']] },
 { po: 'gwiazdy', nr: 22, id: 'woda', n: 'Pierwsza woda', kr: 'Tlen z gwiazd spotyka wodór.', t: 8e8, jm: 2.3e-10, kam: [.4, .22, 4.6, .8, 11], ...LAB, g: [.016, .034, .066], tl: [.5, 0, 0],
  op: 'Wybuchy gwiazd rozrzuciły tlen i węgiel. Atomy trafiają na siebie, najczęściej na ziarnach pyłu, i łączą się w cząsteczki. Powstaje woda, jeden z najpospolitszych związków w kosmosie. Część wody w Twojej szklance jest starsza niż Słońce.',
  wi: 'Duża kulka to tlen, dwie małe to wodór. Wiązania drgają: rozciągają się i zginają. Tak cząsteczki przechowują ciepło.',
  suw: { n: 'Drgania wiązań', d: .4, a: 'zimno', b: 'gorąco' }, zd: { n: 'Reakcja', op: 'Dwa atomy wodoru i atom tlenu łączą się i oddają energię.', czas: 6 },
  pkt: [['Cząsteczka wody', [0, 0, 0], 'Wodory tworzą kąt 104,5 stopnia. Dzięki temu lód pływa, a woda rozpuszcza tak wiele.']] },
 { po: 'mitoza', nr: 24, id: 'neuron', n: 'Pierwsze neurony', kr: 'Komórki wysyłają sobie wiadomości.', t: temu(5.8e8), jm: 3e-5, kam: [.25, .2, 4.8, .6, 11], ...LAB,
  op: 'Zwierzęta muszą reagować szybciej, niż płyną substancje w ciele. Powstają komórki, które przewodzą impuls elektryczny. Na końcu włókna impuls zamienia się w chemię: pęcherzyki uwalniają cząsteczki, a te pobudzają następną komórkę.',
  wi: 'Dwa neurony połączone synapsą. Jasny punkt biegnący po włóknie to impuls.',
  suw: { n: 'Pobudzenie', d: .4, a: 'spokój', b: 'alarm' }, zd: { n: 'Wyślij impuls', op: 'Impuls biegnie włóknem, przechodzi przez synapsę i budzi drugi neuron.', czas: 8 },
  pkt: [['Synapsa', [.78, .02, 0], 'Szczelina ma około 20 nanometrów. Cząsteczki pokonują ją w ułamku milisekundy.'], ['Ciało komórki', [-1.5, .1, 0], 'Zbiera sygnały i decyduje, czy wysłać dalej własny.']] },
 { po: 'kambr', nr: 23, id: 'las', n: 'Las na lądzie', kr: 'Życie wychodzi z wody i tworzy lasy.', t: temu(3.2e8), jm: 14, kam: [.5, .13, 5.4, 1.4, 7], g: [.050, .105, .13], d: [.050, .085, .072], tl: [0, 0, .8], minP: .05, ter: 1,
  op: 'Wilgotne lasy widłaków i paproci pokrywają ogromne obszary. Pompują do powietrza tyle tlenu, że ważki osiągają rozpiętość 70 centymetrów. Ze szczątków tych drzew powstał węgiel kamienny, także ten na Śląsku.',
  wi: 'Uruchom „W głąb liścia”, a las zamieni się w tkankę: każda zielona plamka to chloroplast, potomek dawnej sinicy.',
  suw: { n: 'Bujność lasu', d: .6, a: 'rzadki', b: 'gęsty' }, zd: { n: 'W głąb liścia', op: 'Przejście z krajobrazu do komórek liścia i z powrotem.', czas: 12 },
  pkt: [['Drzewiasty widłak', [1.1, .9, .6], 'Dorastał do 30 metrów, a dziś jego krewni mają kilkanaście centymetrów.'], ['Paprocie', [-.8, -.4, 1.2], 'Rozmnażają się zarodnikami, bez kwiatów i nasion.']] },
 { po: 'uderzenie', nr: 25, id: 'emocje', n: 'Emocja i decyzja', kr: 'Uciekać czy podejść? Neurony ścigają się.', t: temu(5.5e7), jm: .05, kam: [.15, .25, 4.6, .8, 11], ...LAB,
  op: 'U ssaków emocje przyspieszają wybór: strach odpycha, ciekawość przyciąga. W najprostszej decyzji dwie grupy komórek zbierają argumenty. Wygrywa ta, która pierwsza przekroczy próg, i ucisza drugą.',
  wi: 'Błękit to „podejdź”, bursztyn to „uciekaj”. Ustaw suwakiem, co przemawia mocniej, i uruchom decyzję. To uproszczony model wyścigu do progu, używany w badaniach.',
  suw: { n: 'Co przeważa', d: .62, a: 'strach', b: 'ciekawość' }, zd: { n: 'Zdecyduj', op: 'Obie grupy zbierają pobudzenie, aż jedna wygra.', czas: 9 },
  pkt: [['Uciekaj', [-.85, .1, .1], 'Ciało migdałowate ocenia zagrożenie, zanim w pełni uświadomisz sobie, co widzisz.'], ['Podejdź', [.85, .1, .1], 'Układ nagrody podpowiada, że warto zaryzykować.']] },
 { po: 'mozg', nr: 26, id: 'maszyny', n: 'Maszyny', kr: 'Człowiek oddaje pracę mechanizmom.', t: temu(220), jm: .5, kam: [.35, .18, 4.8, .9, 11], g: [.030, .032, .050], d: [.010, .012, .022], tl: [.35, 0, 0],
  op: 'Para, potem prąd, potem automaty. W dwieście lat maszyny przejmują najpierw siłę mięśni, potem powtarzalne ruchy, a w końcu część myślenia. W kalendarzu kosmicznym to mniej niż pół sekundy.',
  wi: 'Koła zazębiają się naprawdę: mniejsze obraca się tyle razy szybciej, ile razy ma mniej zębów.',
  suw: { n: 'Obroty', d: .35, a: 'wolno', b: 'szybko' }, zd: { n: 'Rozpędź linię', op: 'Mechanizm przyspiesza, a taśma rusza szybciej.', czas: 8 },
  pkt: [['Koło napędowe', [0, 0, .12], 'Ma 24 zęby. Koło obok ma 12, więc kręci się dwa razy szybciej.'], ['Taśma', [1.2, -1.55, .2], 'Praca podzielona na proste kroki. Każdy z nich można zautomatyzować.']] },
 { po: 'dzis', nr: 27, id: 'siecmaszyn', n: 'Myślące maszyny', kr: 'Sieć, która uczy się na błędach.', t: DZIS + 100, jm: 0, kam: [.6, .25, 5, .9, 12], ...LAB,
  op: 'Od tego miejsca oś pokazuje możliwe scenariusze, a nie historię. Maszyny już dziś uczą się z przykładów. Za sto lat mogą projektować kolejne maszyny, leki i całe miasta. Nikt nie wie, jak daleko to zajdzie ani kto będzie o tym decydował.',
  wi: 'Warstwy sztucznej sieci. Sygnał biegnie do przodu, a poprawka wraca. Suwak zamienia równą kratę w strukturę podobną do mózgu.',
  suw: { n: 'Samodzielność', d: .3, a: 'krata', b: 'organizm' }, zd: { n: 'Ucz się', op: 'Sygnał przechodzi przez sieć, a błąd wraca i zmienia połączenia.', czas: 8 },
  pkt: [['Wejście', [-2, 0, 0], 'Tu trafiają dane: obraz, dźwięk, tekst.'], ['Wynik', [2, 0, 0], 'Porównanie wyniku z prawdą mówi sieci, co poprawić.']] },
 { po: 'siecmaszyn', nr: 28, id: 'roj', n: 'Rój wokół gwiazdy', kr: 'Cywilizacja zbiera światło gwiazdy.', t: DZIS + 1e5, jm: 1.1e11, kam: [.5, .35, 5.2, .9, 13], g: [.016, .022, .044], d: [.006, .009, .020], tl: [.15, 0, 0],
  op: 'Scenariusz opisany przez Freemana Dysona w 1960 roku. Miliardy kolektorów krążą wokół gwiazdy i przechwytują jej energię. Słońce daje jej w sekundę więcej, niż ludzkość zużyła w całych dziejach. Astronomowie naprawdę szukają takich obiektów.',
  wi: 'Każda iskra to kolektor na własnej orbicie. Z roju wyruszają sondy do innych gwiazd.',
  suw: { n: 'Zabudowa', d: .45, a: 'pierwsze', b: 'pełny rój' }, zd: { n: 'Wyślij sondy', op: 'Sondy odlatują we wszystkich kierunkach.', czas: 9 },
  pkt: [['Gwiazda', [0, 0, 0], 'Im gęstszy rój, tym mniej światła widać z zewnątrz.', 'gwiazda']] },
 { po: 'roj', nr: 29, id: 'andromeda', n: 'Spotkanie z Andromedą', kr: 'Dwie galaktyki mogą stać się jedną.', t: DZIS + 4.5e9, jm: 3e20, kam: [.3, .55, 6.4, .9, 15], g: [.010, .022, .046], d: [.005, .009, .020], tl: [.1, 0, 0],
  op: 'Andromeda zbliża się do nas. Zderzenie jest możliwe, ale nie pewne: według obliczeń z 2025 roku szansa w ciągu 10 miliardów lat to około pół na pół. Gwiazdy prawie na pewno się nie zderzą, bo dzielą je ogromne odległości. Słońce będzie już wtedy gasnąć.',
  wi: 'Przesuwaj oś czasu: galaktyki mijają się, rozciągają w warkocze i zlewają w jedną, okrągłą.',
  suw: { n: 'Nachylenie', d: .4, a: 'płasko', b: 'pionowo' }, zd: { n: 'Zderz od nowa', op: 'Całe spotkanie w kilkanaście sekund.', czas: 16 },
  pkt: [['Środek zderzenia', [0, 0, 0], 'Dwie czarne dziury w środkach galaktyk okrążą się i w końcu połączą.']] },
 { po: 'andromeda', nr: 30, id: 'horyzont', n: 'Horyzont', kr: 'Galaktyki znikają poza zasięgiem światła.', t: DZIS + 1e11, jm: 5.8e25, kam: [.5, .3, 6.4, .9, 15], ...LAB,
  op: 'Przestrzeń rozszerza się coraz szybciej. Odległe galaktyki przekraczają granicę, zza której ich światło nigdy już do nas nie dotrze. Za sto miliardów lat w teleskopie zostanie tylko nasza własna galaktyka. Przyszły astronom mógłby uznać, że nic więcej nie istnieje.',
  wi: 'Kropkowana kula to horyzont. Galaktyki czerwienieją i gasną, gdy go mijają.',
  suw: { n: 'Ciemna energia', d: .45, a: 'słaba', b: 'silna' }, zd: { n: 'Światło zza horyzontu', op: 'Błyski lecą do nas, ale przestrzeń niesie je z powrotem.', czas: 9 },
  pkt: [['Nasza galaktyka', [0, 0, 0], 'Trzyma ją grawitacja, więc nie rozpadnie się razem z przestrzenią.'], ['Granica', [1.9, 1.75, 0], 'Dziś leży około 16 miliardów lat świetlnych od nas.']] },
 { po: 'horyzont', nr: 31, id: 'zmierzch', n: 'Zmierzch gwiazd', kr: 'Gwiazdy gasną, zostają czarne dziury.', t: DZIS + 1e14, jm: 6e4, kam: [.4, .16, 5, 1.1, 13], g: [.008, .012, .024], d: [.003, .005, .011], tl: [0, 0, 0],
  op: 'Za sto bilionów lat kończy się paliwo nawet najmniejszych gwiazd. Świecą już tylko resztki materii wpadającej do czarnych dziur. Według Stephena Hawkinga i one powoli wyparują, choć zajmie to niewyobrażalnie długo. Wróć na początek osi i zobacz, od czego się zaczęło.',
  wi: 'Grawitacja zakrzywia światło, dlatego tylną część dysku widać nad i pod czarną dziurą.',
  suw: { n: 'Dopływ materii', d: .55, a: 'znikomy', b: 'duży' }, zd: { n: 'Wyparuj', op: 'Czarna dziura kurczy się i znika w błysku. W rzeczywistości potrwa to znacznie dłużej niż cała oś.', czas: 12 },
  pkt: [['Horyzont zdarzeń', [0, 0, 0], 'Spod tej granicy nie wraca nic, nawet światło.', 'dziura']] },
];
// Przemiana przy wejściu w epokę: rodzaj ruchu i to, co właściwie zamienia się w co.
export const RODZAJE = ['Wir', 'Fala', 'Włókna', 'Zapadnięcie', 'Pył'];
const PRZEMIANY = { inflacja: [1, 'drżący punkt staje się przestrzenią'], kwarki: [3, 'energia zamienia się w cząstki'], protony: [0, 'kwarki łączą się w trójki'], jadra: [3, 'protony sklejają się w jądra'], atomy: [1, 'cząstki rozlewają się w fale'], spin: [0, 'fala dostaje kierunek'], siec: [2, 'gaz układa się we włókna'], gwiazdy: [3, 'włókna zapadają się w gwiazdę'], woda: [4, 'pył gwiazd zamienia się w cząsteczki'], galaktyka: [0, 'gwiazdy zbierają się w dysk'], uklad: [0, 'jeden obłok staje się układem planet'], ziemia: [3, 'pył zlepia się w planetę'], geotermia: [4, 'magma stygnie w krajobraz'], dna: [1, 'para i minerały układają się w kod'], komorka: [3, 'kod zamyka się w błonie'], tlen: [4, 'komórki zmieniają powietrze planety'], mitoza: [3, 'proste komórki stają się złożone'], neuron: [2, 'włókna komórki uczą się przewodzić sygnał'], kambr: [1, 'impulsy poruszają pierwsze ciała'], las: [4, 'życie wychodzi z wody na ląd'], pangea: [0, 'las znika w skali całej planety'], uderzenie: [0, 'kontynenty rozchodzą się'], emocje: [4, 'po katastrofie rozwijają się ssaki'], mozg: [2, 'dwa głosy stają się całym umysłem'], maszyny: [4, 'myśl zamienia się w narzędzie'], dzis: [3, 'maszyny oplatają planetę'], siecmaszyn: [2, 'światła miast stają się siecią'], roj: [0, 'sieć otacza gwiazdę'], andromeda: [0, 'gwiazda niknie w galaktyce'], horyzont: [1, 'galaktyki odpływają'], zmierzch: [3, 'światło zbiera się przy czarnej dziurze'] };
BAZA.forEach((e, i) => { e.nr = i; if (e.id === 'geotermia') e.ter = 1; });
export const EPOKI = [...BAZA];
for (const e of NOWE) EPOKI.splice(EPOKI.findIndex(x => x.id === e.po) + 1, 0, e);
const KROTKO = { atomy: 'Atom', gwiazdy: 'Gwiazdy', woda: 'Woda', jadra: 'Jądra', siec: 'Sieć', uklad: 'Słońce', komorka: 'Komórka', geotermia: 'Źródła', mitoza: 'Podział', kwarki: 'Kwarki', protony: 'Protony', tlen: 'Tlen', ziemia: 'Ziemia', neuron: 'Neurony', emocje: 'Emocje', roj: 'Rój', andromeda: 'Andromeda', siecmaszyn: 'Myślące sieci', dna: 'DNA', las: 'Las', kambr: 'Ocean', zmierzch: 'Zmierzch' };
for (const e of EPOKI) [e.prz, e.przOp] = PRZEMIANY[e.id] || [0, ''], e.os = KROTKO[e.id] || e.n;
// Kule z własnym shaderem: planety, gwiazdy, skały. Zwraca obiekty dla epoki i.
const g = (x, a, b) => { const y = Math.min(1, Math.max(0, (x - a) / (b - a))); return y * y * (3 - 2 * y); };
const PLANETY = [[.62, .035, [.75, .62, .52]], [1.06, .045, [.9, .7, .5]], [1.5, .046, [.4, .6, .8]], [2.0, .04, [.8, .42, .3]], [2.53, .12, [.85, .68, .52]], [3.2, .10, [.85, .76, .58]]];
// i = numer kształtu (nr), nie miejsce na osi
export function kule(i, k, S, q, T) {
  const imp = (a, b) => g(q, 0, a) * (1 - g(q, a, b));
  const Z = o => ({ id: 'ziemia', rodz: 0, p: [0, 0, 0], r: 1, zm: [0, 0, 0, 0], lad: [0, 0, 0], noc: 0, pyl: 0, kol: [1, 1, 1], ...o });
  if (i === 7) { const u = Math.max(0, q); return [{ id: 'gwiazda', rodz: 1, p: [0, 0, 0], r: (.22 + .3 * S) * (1 + .7 * g(q, 0, .35)) * (1 - g(q, .35, .9) * (1 - g(q, 8, 12))) + .001, kol: [.55 + .5 * (1 - S), .62 + .1 * S, .42 + .75 * S].map(c => c * (.62 + 5 * Math.exp(-u * 2) * (q < 5 ? 1 : 0))) }]; }
  if (i === 9) { const a = g(k, -.4, .3); return [{ id: 'slonce', rodz: 1, p: [0, 0, 0], r: .17, kol: [1.5, 1.15, .78] }, ...PLANETY.map(([R, r, c], j) => { const f = T * .5 / R ** 1.5 + j * 2.1; return { id: 'pl' + j, rodz: j > 3 ? 3 : 2, p: [Math.cos(f) * R, 0, Math.sin(f) * R], r: r * (.35 + .65 * a) * (.5 + .8 * S), kol: c, zm: [0, 0, 0, 0], sl: [-Math.cos(f), .05, -Math.sin(f)] }; })]; }
  if (i === 10) {
    const zl = q < 40 ? g(q, 3, 16) : g(k, -.05, .45), o = [Z({ zm: [Math.min(1.2, S * 1.1 + 1.2 * (1 - g(q, 0, 8))), 0, 0, .5] })];
    if (zl > .02) o.push({ id: 'ksiezyc', rodz: 2, p: [2.45 * Math.cos(.28), 2.45 * Math.sin(.28), 0], r: .27 * Math.cbrt(zl), kol: [.62, .58, .56], zm: [(1 - zl) * .8 + .1 * S, 0, 0, 0] });
    if (q > 40 && k < -.02) { const d = 1.25 + Math.max(0, -k - .05) * 9; const n = Math.hypot(1, .4, .35); o.push({ id: 'teja', rodz: 2, p: [d / n, .4 * d / n, .35 * d / n], r: .52 * (1 - g(k, -.06, -.02)), kol: [.7, .45, .36], zm: [.6, 0, 0, 0] }); }
    return o;
  }
  if (i === 14) return [Z({ zm: [0, Math.min(1, .12 + .95 * imp(6, 14) + .3 * g(k, .2, .5)), .9, 1 - S * 1.15 < 0 ? 0 : 1 - S * 1.15] })];
  if (i === 17) { const a = Math.min(1, S * 2), b = Math.max(0, S * 2 - 1); return [Z({ zm: [0, .16 + .06 * b, 0, 0], lad: [b, (1 - a), a * (1 - b)], pyl: .25 * imp(2, 9) })]; }
  if (i === 18) {
    const u = q < 60 ? q - 2.2 : k < -.04 ? (k + .04) * 8 - .05 : k * 24, U = [-.8736, .2924, .3889], D = [U[0] + .75, U[1] + .65, U[2] + .75], n = Math.hypot(...D);
    const o = [Z({ zm: [0, .14, 0, 0], lad: [0, 0, 1], pyl: Math.min(.97, S * .9 + .75 * g(u, 1, 10) * (q < 60 ? 1 - g(q, 22, 40) : 1)) })];
    if (u < 0) o.push({ id: 'planetoida', rodz: 2, p: U.map((x, j) => x + D[j] / n * -u * 1.35), r: .05, kol: [.7, .55, .45], zm: [.7, 0, 0, 0] });
    return o;
  }
  if (i === 28) return [{ id: 'gwiazda', rodz: 1, p: [0, 0, 0], r: .34, kol: [1.5, 1.12, .7].map(c => c * (1 - .55 * S)) }];
  if (i === 31) { const z = 1 - g(q, 1, 7) * (1 - g(q, 10, 13)); return [{ id: 'dziura', rodz: 2, p: [0, 0, 0], r: .52 * z + .001, kol: [0, 0, 0] }]; }
  if (i === 20) return [Z({ zm: [0, .13, 0, 0], lad: [1, 0, 0], noc: 1 }), { id: 'ksiezyc', rodz: 2, p: [-4.2, 1.5, -4.2], r: .27, kol: [.66, .64, .63], zm: [0, 0, 0, 0] }];
  return [];
}
