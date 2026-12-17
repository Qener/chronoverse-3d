// Laboratorium: trzy doświadczenia. Tu są pytania, obliczenia i teksty, bez rysowania.
export const DOSW = [
 { id: 'ekspansja', scena: 'poczatek', n: 'Czy ekspansja ma środek?', rodzaj: 'Wynik obliczenia',
   przew: 'Jeśli środek istnieje, po zmianie obserwatora obraz ucieczki powinien wyglądać inaczej.',
   wyj: 'Każda odległość rośnie tyle samo razy, niezależnie od tego, skąd patrzysz. Żaden znacznik nie jest wyróżniony.',
   gran: 'Model opisuje tylko jednorodną siatkę. Atomy, planety i galaktyki nie rozciągają się razem z przestrzenią, bo trzymają je silniejsze oddziaływania. Nie da się z tego wyliczyć wieku kosmosu.' },
 { id: 'gwiazda', scena: 'zycie-gwiazdy', n: 'Czy każda gwiazda wybucha?', rodzaj: 'Animacja poglądowa',
   przew: 'Gdyby tak było, obie gwiazdy skończyłyby tak samo.',
   wyj: 'Nie. Gwiazda podobna do Słońca spokojnie odrzuca otoczkę i stygnie jako biały karzeł. Supernową po zapadnięciu jądra kończy gwiazda masywna.',
   gran: 'To dwa udokumentowane przykłady, a nie ostra granica masy. Czasy etapów są skrócone. Istnieją też inne rodzaje wybuchów, na przykład białych karłów w parach.' },
 { id: 'galaktyki', scena: 'andromeda', n: 'Czy galaktyki muszą się zderzyć?', rodzaj: 'Animacja poglądowa',
   przew: 'Jeśli zderzenie jest nieuniknione, nie powinno być przebiegu, w którym galaktyki się mijają.',
   wyj: 'Nie muszą. Niewielka różnica w ruchu na boki prowadzi do minięcia albo zderzenia.',
   gran: 'Oba przebiegi to ilustracje na wspólnej osi czasu pokazu. Z dwóch animacji nie wynika żadne prawdopodobieństwo. Obrót kamery nie zmienia toru.' },
];
// --- ekspansja ---
export const OCZKO = 100;   // umowna jednostka początkowa między sąsiadami
export const ZNACZNIKI = [['A', [0, 0, 0]], ['B', [1, 0, 1]], ['C', [-1, 1, 0]], ['D', [2, -1, 0]], ['E', [0, 1, -2]]];
export function odleglosci(obs, skala) { const o = ZNACZNIKI[obs][1]; return ZNACZNIKI.map(([n, p], i) => { const d0 = OCZKO * Math.hypot(...p.map((x, j) => x - o[j])); return { n, i, d0, d: d0 * skala, iloraz: d0 ? d0 * skala / d0 : null }; }).filter(x => x.i !== obs); }
// --- życie gwiazdy --- q = sekundy pokazu (0–20)
const g = (x, a, b) => { const y = Math.min(1, Math.max(0, (x - a) / (b - a))); return y * y * (3 - 2 * y); }, mx = (a, b, t) => a + (b - a) * t, mv = (a, b, t) => a.map((x, i) => mx(x, b[i], t));
export const ETAPY = [['Ciąg główny', 'Czerwony olbrzym', 'Odrzucanie otoczki', 'Biały karzeł'], ['Ciąg główny', 'Nadolbrzym', 'Supernowa', 'Gwiazda neutronowa albo czarna dziura']];
export function gwiazda(masywna, q) {
  q = Math.min(Math.max(q > 900 ? 0 : q, 0), 20); const i = q < 5 ? 0 : q < 10.5 ? 1 : q < 15 ? 2 : 3;
  if (!masywna) { const o = g(q, 4, 9), z = g(q, 10.5, 13); return { i, etap: ETAPY[0][i], supernowa: false, r: mx(mx(.42, 1.15, o), .085, z), kol: mv(mv([1.05, .80, .50], [1.0, .36, .16], o), [.72, .86, 1.15], z), otoczka: g(q, 10.2, 18), blysk: 0 }; }
  const o = g(q, 4, 9), w = g(q, 10.5, 10.9); return { i, etap: ETAPY[1][i], supernowa: i === 2, r: mx(mx(.62, 1.4, o), .05, w), kol: mv(mv([.52, .70, 1.15], [1.05, .34, .16], o), [.75, .88, 1.2], w), otoczka: g(q, 10.5, 19), blysk: q > 10.5 ? Math.exp(-(q - 10.5) * 1.1) : 0 };
}
// --- galaktyki --- ten sam wzór jest w shaderze (kształt 29)
export function tor(zderzenie, p) { // p = 0..1, połowa odległości między galaktykami w rzucie na płaszczyznę
  const x0 = 2.3 * (1 - 2 * p), z0 = .95 + .25 * Math.sin(p * Math.PI); if (!zderzenie) return [x0, z0];
  const a = Math.pow(1 - p, 1.1), m = g(p, .12, .34); return [mx(x0, 2.3 * Math.cos(p * Math.PI * 2.3) * a, m), mx(z0, 1.1 * Math.sin(p * Math.PI * 2.3) * a, m)];
}
export const rozstaw = (z, p) => 2 * Math.hypot(...tor(z, p));
