// Jeden stan podróży. Data, scena, tytuł, podpis, skala i dostępne działania powstają z tej samej liczby u,
// więc dotyk, lista epok, odtwarzanie i przewijanie wstecz zawsze prowadzą do tego samego wyniku.
import { OS, scena, DZIS_I } from './katalog.js';
import { opiszCzas, DZIS, ROK } from './czas.js';
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), log = Math.log10, pot = x => Math.pow(10, x);
export const gl = (x, a, b) => { const y = cl((x - a) / (b - a), 0, 1); return y * y * (3 - 2 * y); };
export const MAKS = OS.length - 1;
// położenie na osi -> czas z punktem odniesienia. Kotwice są dokładne, pomiędzy nimi skala logarytmiczna.
export function czasNa(u) {
  u = cl(u, 0, MAKS); const i = Math.min(MAKS - 1, Math.floor(u)), f = u - i, a = OS[i].t, b = OS[i + 1].t;
  if (f === 0) return { ...a }; if (f === 1) return { ...b };
  const mi = (x, y) => pot(log(x) + (log(y) - log(x)) * f);
  if (a.odn === 'p' && b.odn === 'p') return { odn: 'p', l: mi(a.l, b.l) };
  if (a.odn === 'p') { const l = mi(a.l, DZIS + b.l); return f < .5 ? { odn: 'p', l } : { odn: 'd', l: l - DZIS }; }
  const z = a.l < 0 || b.l < 0 ? -1 : 1; return { odn: 'd', l: z * (mi(Math.abs(a.l) + 1, Math.abs(b.l) + 1) - 1) };
}
export const odPoczatku = t => t.odn === 'p' ? t.l : DZIS + t.l;
export function osNa(t) { // odwrotność: czas -> położenie
  const c = odPoczatku(t); let a = 0, b = MAKS; for (let i = 0; i < 70; i++) { const m = (a + b) / 2, x = czasNa(m); const mniej = x.odn === 'd' && t.odn === 'd' ? x.l < t.l : odPoczatku(x) < c; if (mniej) a = m; else b = m; } return (a + b) / 2;
}
// Jedyny moment zmiany aktywnej sceny: połowa drogi między kotwicami. Dokładnie na granicy obowiązuje scena późniejsza.
export const aktywna = u => Math.min(MAKS, Math.floor(cl(u, 0, MAKS) + .5));
export function etap(e, t) { if (!e.etapy) return null; const s = odPoczatku(t) * ROK; return e.etapy.find(x => x.doS !== undefined ? s < x.doS : t.l < x.doL && t.odn === 'p') || e.etapy[e.etapy.length - 1]; }
export function postep(e, t) { // jak daleko zaszedł proces, zależnie wyłącznie od czasu na osi
  const l = odPoczatku(t); if (e.id === 'jadra') return gl(log(l * ROK), 1, 2.6); if (e.id === 'rekombinacja') return gl(log(l), 5.35, 5.72); return 0;
}
// Pełny opis tego, co ma być na ekranie. Bez DOM i bez pamięci: ten sam stan daje ten sam wynik.
export function widok(st) {
  const bok = st.przekroj ? scena(st.przekroj) : null;
  if (bok) return { e: bok, i: aktywna(st.u), k: .3, czas: null, data: bok.data, zd: bok.zd, S: wartosc(bok, st, null), ciemno: 0, powrot: OS[aktywna(st.u)], czesc: bok.rodzaj };
  const u = cl(st.u, 0, MAKS), i = aktywna(u), e = OS[i], k = u - i, czas = czasNa(u), et = etap(e, czas), gran = i === 0 && k < 0 || i === MAKS && k > 0 ? 1 : .5 - Math.abs(k);
  return { e, i, k, czas, data: e.data || opiszCzas(czas), zd: et ? et.zd : e.zd, S: wartosc(e, st, czas), ciemno: 1 - gl(gran, 0, .07), powrot: null, czesc: i > DZIS_I ? 'przyszlosc' : 'historia' };
}
export function wartosc(e, st, czas) {
  if (e.S === 'postep') return postep(e, czas || e.t); const w = st.wyb[e.id], a = e.akcja; if (!a) return e.S;
  if (a.typ === 'wybor') { const j = w ?? a.d ?? 0; return a.s ? a.s[j] : e.S; } if (a.typ === 'suwak') return w ?? a.d; return e.S;
}
export const opcja = (e, st) => e.akcja && e.akcja.typ === 'wybor' ? st.wyb[e.id] ?? e.akcja.d ?? 0 : 0;
export const nowyStan = () => ({ u: 0, przekroj: null, tryb: 'podroz', gra: false, tempo: 1, trasa: 'pelna', wyb: {} });
// Ile trwa ujęcie: tyle, ile spokojne przeczytanie tekstu, plus pauza. To decyzja montażowa, nie czas fizyczny.
export const czasUjecia = tekst => Math.max(10, tekst.split(/\s+/).length / 2.15 + 3);
// Przyjmuje tylko wynik ostatnio rozpoczętej pracy. Spóźnione wyniki są zwalniane.
export function ostatni(zwolnij = () => {}) { let n = 0; return { zacznij() { return ++n; }, przyjmij(z, wynik) { if (z === n) return true; zwolnij(wynik); return false; }, anuluj() { n++; } }; }
