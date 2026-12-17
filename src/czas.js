// Oś czasu. Położenie u to liczba od 0 do N-1: część całkowita wskazuje epokę.
// Wczesny wszechświat: skala logarytmiczna czasu od Wielkiego Wybuchu. Późniejszy: logarytm czasu wstecz.
export const ROK = 31557600;            // sekundy
export const DZIS = 13.787e9;           // lata, Planck 2018
const log = Math.log10, pot = x => Math.pow(10, x);
export function naLata(u, E) {           // położenie na osi -> lata od początku
  const n = E.length - 1; u = Math.min(n, Math.max(0, u));
  const i = Math.min(n - 1, Math.floor(u)), f = u - i, a = E[i].t, b = E[i + 1].t;
  if (b > DZIS) return DZIS - 1 + pot(log(a - DZIS + 1) + (log(b - DZIS + 1) - log(a - DZIS + 1)) * f);
  if (b <= 1.1e9) return pot(log(a) + (log(b) - log(a)) * f);
  const A = DZIS - a + 1, B = DZIS - b + 1;
  return DZIS + 1 - pot(log(A) + (log(B) - log(A)) * f);
}
export function naOs(t, E) {             // odwrotność: lata -> położenie
  let a = 0, b = E.length - 1;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; naLata(m, E) < t ? a = m : b = m; }
  return (a + b) / 2;
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const potega = n => '10' + (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(c => SUP[c]).join('');
const lb = (x, d = 1) => x.toLocaleString('pl-PL', { maximumFractionDigits: x >= 100 ? 0 : x >= 10 ? Math.min(d, 1) : d });
function lata(x) { return x >= 1e12 ? lb(x / 1e12, 1) + ' bln lat' : x >= 1e9 ? lb(x / 1e9, 2) + ' mld lat' : x >= 1e6 ? lb(x / 1e6) + ' mln lat' : x >= 1e4 ? lb(x / 1e3) + ' tys. lat' : (x = Math.round(x), x === 1 ? 'rok' : lb(x) + (x % 10 > 1 && x % 10 < 5 && (x % 100 < 12 || x % 100 > 14) ? ' lata' : ' lat')); }
export function opiszCzas(t) {
  const s = t * ROK;
  if (s < .01) return [potega(Math.round(log(s))) + ' s', 'po Wielkim Wybuchu'];
  if (s < 120) return [lb(s) + ' s', 'po Wielkim Wybuchu'];
  if (s < 7200) return [lb(s / 60) + ' min', 'po Wielkim Wybuchu'];
  if (t < 1 / 180) return [lb(s / 3600) + ' godz.', 'po Wielkim Wybuchu'];
  if (t < 2) return [lb(t * 365.25) + ' dni', 'po Wielkim Wybuchu'];
  const w = DZIS - t;
  if (t < 1.2e9) return [lata(t), 'po Wielkim Wybuchu'];
  if (w < -1.5) return ['za ' + lata(-w), 'od początku: ' + lata(t)];
  if (w < 1.5) return ['Dziś', 'od początku: ' + lata(DZIS)];
  return [lata(w) + ' temu', 'od początku: ' + lata(t)];
}
// Czynnik skali a(t) i temperatura: model ΛCDM (H0 = 67,7; Ωm = 0,311)
const OM = .311, OL = .689, TH = 14.44e9, AEQ = 1 / 3390;
export function skalaA(t) {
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
// Kalendarz kosmiczny: cała historia ściśnięta do jednego roku
export function kalendarz(t) {
  if (t > DZIS + 1.5) { const d = (t - DZIS) / DZIS * 365; return d < 1 ? 'chwilę po północy' : d < 365 ? Math.round(d) + ' dni po Nowym Roku' : lb(Math.round(d / 365)) + ' lat po Nowym Roku'; }
  const d = new Date(Date.UTC(2023, 0, 1) + Math.min(t / DZIS, .999999999) * 365 * 864e5);
  const M = ['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
  const z = n => String(n).padStart(2, '0');
  return d.getUTCDate() + ' ' + M[d.getUTCMonth()] + ', ' + z(d.getUTCHours()) + ':' + z(d.getUTCMinutes()) + (t > DZIS * .9999 || t < 1e6 ? ':' + z(d.getUTCSeconds()) : '');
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
