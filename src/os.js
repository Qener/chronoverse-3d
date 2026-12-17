// Jeden stan podróży. Data, scena, tytuł, podpis, skala i dostępne działania powstają z tej samej liczby u,
// więc dotyk, lista epok, odtwarzanie i przewijanie wstecz zawsze prowadzą do tego samego wyniku.
import { OS, scena, DZIS_I, SKROT } from './katalog.js';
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
  if (bok) return { e: bok, i: aktywna(st.u), k: .3, czas: null, data: bok.data, zd: bok.zd, S: wartosc(bok, st, null), op: iks(bok, st), ciemno: 0, powrot: OS[aktywna(st.u)], czesc: bok.rodzaj };
  const u = cl(st.u, 0, MAKS), i = aktywna(u), e = OS[i], k = u - i, czas = czasNa(u), et = etap(e, czas), gran = i === 0 && k < 0 || i === MAKS && k > 0 ? 1 : .5 - Math.abs(k);
  return { e, i, k, czas, data: e.data || opiszCzas(czas), zd: et ? et.zd : e.zd, S: wartosc(e, st, czas), op: iks(e, st), ciemno: 1 - gl(gran, 0, .07), powrot: null, czesc: i > DZIS_I ? 'przyszlosc' : 'historia' };
}
export function wartosc(e, st, czas) {
  if (e.S === 'postep') return postep(e, czas || e.t); const w = st.wyb[e.id], a = e.akcja; if (!a) return e.S;
  if (a.typ === 'wybor') { const j = w ?? a.d ?? 0; return a.s ? a.s[j] : e.S; } if (a.typ === 'suwak') return w ?? a.d; return e.S;
}
export const opcja = (e, st) => e.akcja && e.akcja.typ === 'wybor' ? st.wyb[e.id] ?? e.akcja.d ?? 0 : 0;
const iks = (e, st) => e.akcja?.x ? e.akcja.x[opcja(e, st)] : 0;   // druga wartość przekazywana do obrazu, np. wybrany obserwator
export const nowyStan = () => ({ u: 0, przekroj: null, tryb: 'podroz', gra: false, tempo: 1, trasa: 'pelna', wyb: {} });
// ----- narracja -----
// Każda scena na osi ma listę napisów. Napis zależy wyłącznie od położenia u, więc pauza i przewijanie nie psują kolejności.
// Długość ujęcia to decyzja montażowa (czas potrzebny na przeczytanie), nie czas fizyczny.
export const zdania = t => t ? t.split(/(?<=[.?!])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„])/) : [];
export const czasNapisu = t => Math.max(3.4, t.split(/\s+/).length / 2.2 + 1);
const pamiec = new Map();
export function napisy(i) {
  if (pamiec.has(i)) return pamiec.get(i); const e = OS[i], lo = Math.max(0, i - .5), hi = Math.min(MAKS, i + .5), w = [];
  const wloz = (zd, a, b) => { const L = zd.map(czasNapisu), s = L.reduce((x, y) => x + y, 0); let p = a; zd.forEach((t, j) => { const k = j === zd.length - 1 ? b : p + (b - a) * L[j] / s; w.push({ t, a: p, b: k, s: L[j] }); p = k; }); };
  if (e.etapy) { let a = lo; e.etapy.forEach((x, j) => { const l = x.doS !== undefined ? x.doS / ROK : x.doL, b = j === e.etapy.length - 1 || !Number.isFinite(l) ? hi : cl(osNa({ odn: 'p', l }), lo, hi); if (b > a + 1e-4) wloz([...zdania(x.zd), ...(x.zd === e.zd ? zdania(e.jak) : [])], a, b); a = Math.max(a, b); }); }
  else wloz([...zdania(e.zd), ...zdania(e.jak)], lo, hi);
  pamiec.set(i, w); return w;
}
export function napis(u) { const i = aktywna(u), n = napisy(i); let j = n.findIndex(x => u < x.b); if (j < 0) j = n.length - 1; return { ...n[j], i, nr: j, klucz: i + ':' + j }; }
export const czasUjecia = i => napisy(i).reduce((s, x) => s + x.s, 0);
export const TRASY = { pelna: OS.map((_, i) => i), skrot: SKROT.map(id => OS.findIndex(e => e.id === id)) };
export const czasTrasy = t => TRASY[t].reduce((s, i) => s + czasUjecia(i), 0);
// Jeden krok podróży. czeka = lektor jeszcze mówi: położenie zatrzymuje się na końcu napisu.
export function krokTrasy(st, dt, czeka = false) {
  const n = napis(st.u), T = TRASY[st.trasa], d = (n.b - n.a) / n.s * dt * st.tempo; let u = Math.min(st.u + d, n.b);
  if (u >= n.b - 1e-9) {
    if (czeka) return { u: Math.max(st.u, n.b - 1e-6), koniec: false };
    if (n.nr === napisy(n.i).length - 1) { const nast = T.find(x => x > n.i); if (nast === undefined) return { u: n.b >= MAKS ? MAKS : n.b - 1e-6, koniec: true }; return { u: Math.max(0, nast - .5), koniec: false, ciecie: nast !== n.i + 1 }; }
    u = n.b;
  } return { u, koniec: false };
}
export function poczatekUjecia(u, trasa) { const i = aktywna(u), T = TRASY[trasa], c = T.includes(i) ? i : T.find(x => x > i) ?? T[0]; return c === i && Math.abs(u - i) > 1e-6 && u < MAKS - 1e-6 ? u : Math.max(0, (u >= MAKS - 1e-6 ? T[0] : c) - .5); }
// Scena „Początek” pokazuje rozszerzanie: współczynnik skali rośnie od 1 do 2 w czasie pokazu.
export const obrazS = (w, q) => w.e.id === 'poczatek' && w.S === 0 ? gl(Math.min(q, 60), .6, 7) * (q < 900 ? 1 : 0) : w.S;
// Przyjmuje tylko wynik ostatnio rozpoczętej pracy. Spóźnione wyniki są zwalniane.
export function ostatni(zwolnij = () => {}) { let n = 0; return { zacznij() { return ++n; }, przyjmij(z, wynik) { if (z === n) return true; zwolnij(wynik); return false; }, anuluj() { n++; } }; }
