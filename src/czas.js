// Oś czasu. Położenie u to liczba od 0 do N-1: część całkowita wskazuje epokę.
// Wczesny wszechświat: skala logarytmiczna czasu od Wielkiego Wybuchu. Późniejszy: logarytm czasu wstecz.
export const ROK = 31557600;            // sekundy
export const DZIS = 13.787e9;           // lata, Planck 2018
const log = Math.log10, pot = x => Math.pow(10, x);
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const potega = n => '10' + (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(c => SUP[c]).join('');
const lb = (x, d = 1) => x.toLocaleString('pl-PL', { maximumFractionDigits: x >= 100 ? 0 : x >= 10 ? Math.min(d, 1) : d });
const zaokr = x => { if (!x) return 0; const p = Math.pow(10, Math.floor(log(Math.abs(x))) - 1); return Math.round(x / p) * p; };   // dwie cyfry znaczące
export function lata(x) {
  if (x >= 1e15) return potega(Math.round(log(x))) + ' lat';
  if (x >= 1e12) return lb(x / 1e12, 1) + ' bln lat'; if (x >= 1e9) return lb(x / 1e9, 1) + ' mld lat'; if (x >= 1e6) return lb(x / 1e6) + ' mln lat'; if (x >= 1e4) return lb(x / 1e3) + ' tys. lat';
  x = Math.round(x); return x === 1 ? 'rok' : lb(x) + (x % 10 > 1 && x % 10 < 5 && (x % 100 < 12 || x % 100 > 14) ? ' lata' : ' lat');
}
// Czas zawsze ma punkt odniesienia: { odn: 'p', l } od początku albo { odn: 'd', l } względem dziś (ujemne = przeszłość).
// Dzięki temu „220 lat temu” nigdy nie jest różnicą dwóch miliardów.
export function opiszCzas({ odn, l }) {
  if (odn === 'd') { const x = Math.abs(l); if (x < 1) return ['Dziś', 'ok. 13,8 mld lat od początku']; const v = lata(x < 1000 ? x : zaokr(x)); return l < 0 ? ['ok. ' + v + ' temu', 'licząc od dziś'] : ['za ' + v, 'licząc od dziś']; }
  const s = l * ROK, po = 'po Wielkim Wybuchu';
  if (s <= 0) return ['Początek', 'ok. 13,8 mld lat temu'];
  if (s < .001) return ['ok. ' + potega(Math.round(log(s))) + ' s', po];
  if (s < 90) return [lb(zaokr(s), s < 1 ? 3 : 1) + ' s', po];
  if (s < 5400) return ['ok. ' + lb(zaokr(s / 60)) + ' min', po]; if (s < 172800) return ['ok. ' + lb(zaokr(s / 3600)) + ' godz.', po];
  if (l < 2) return ['ok. ' + lb(zaokr(l * 365.25)) + ' dni', po]; return ['ok. ' + lata(zaokr(l)), po];
}
// Czynnik skali a(t) i temperatura: model ΛCDM (H0 = 67,7; Ωm = 0,311)
const OM = .311, OL = .689, TH = 14.44e9, AEQ = 1 / 3390;
export function skalaA(t) {
  if (t > DZIS * 40) return Infinity;
  if (t > 3e7) return Math.cbrt(OM / OL) * Math.pow(Math.sinh(1.5 * Math.sqrt(OL) * t / TH), 2 / 3);
  const c = 4 * AEQ ** 1.5 / (3 * Math.sqrt(OM)) * TH; let a = -40, b = 0;
  for (let i = 0; i < 70; i++) { const m = (a + b) / 2, x = pot(m) / AEQ; const y = x < 1e-4 ? .375 * x * x : 1 - (1 - x / 2) * Math.sqrt(1 + x); (c * y < t) ? a = m : b = m; }
  return pot(a);
}
export function temperatura(t) {
  const s = t * ROK; if (s < 1e-32) return null;
  const g = s < 1e-5 ? .42 : s < 4 ? .75 : 1;   // przybliżona poprawka na liczbę rodzajów cząstek
  return 2.725 / skalaA(t) * g;
}
export function opiszTemp(k) {
  if (k == null) return 'brak pewnego opisu'; if (k < .01) return 'bliska zera absolutnego'; if (k >= 1e6) { const n = Math.floor(log(k)); return 'ok. ' + lb(k / pot(n), 0) + '·' + potega(n) + ' K'; }
  return k > 100 ? 'ok. ' + lb(Math.round(k / 10 ** (Math.floor(log(k)) - 1)) * 10 ** (Math.floor(log(k)) - 1)) + ' K' : lb(k, 1) + ' K';
}
const ly = 9.4607e15, J = [[ly * 1e9, 'mld lat świetlnych'], [ly * 1e6, 'mln lat świetlnych'], [ly * 1e3, 'tys. lat świetlnych'], [ly * .5, 'lat świetlnych'], [1e9, 'mln km'], [1e3, 'km'], [1, 'm'], [.01, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-16, 'fm']];
const jedn = w => w === ly * .5 ? ly : w === 1e-16 ? 1e-15 : w;
export function okraglo(m) { // największa „równa” długość (1, 2, 5) nie większa niż m
  const u = jedn((J.find(([w]) => m >= w) || [1])[0]), c = m / u, p = Math.pow(10, Math.floor(log(c)));
  return [5, 2, 1].find(q => q * p <= c * 1.0001) * p * u;
}
export function opiszMetry(m) {
  for (const [w, n] of J) if (m >= w) return lb(m / jedn(w)) + ' ' + n;
  return potega(Math.round(log(m))) + ' m';
}
