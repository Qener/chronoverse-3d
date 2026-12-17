// Testy logiki. Numery w nawiasach odpowiadają próbom z docs/chronoverse/TESTY.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OS, SCENY, PRZEKROJE, WIZJE, PODSTAWY, RODZAJE, ROZDZIALY, SKROT, SCIEZKA, DZIS_I, scena } from '../src/katalog.js';
import { ZRODLA } from '../src/zrodla.js';
import { opiszCzas, lata, skalaA, temperatura, ROK, DZIS } from '../src/czas.js';
import * as O from '../src/os.js';
import { odleglosci, ZNACZNIKI, gwiazda, rozstaw, tor, DOSW } from '../src/lab.js';
import { wczytaj, zapisz, DOMYSLNE, KLUCZ } from '../src/ustawienia.js';
import { doMowy, Lektor } from '../src/lektor.js';
import { MODELE, STANY, chmura } from '../src/modele.js';
import { STOSUNEK } from '../src/skala.js';
import * as SH from '../src/shadery.js';
const st = o => ({ ...O.nowyStan(), ...o }), wid = t => O.widok(st({ u: O.osNa(t) }));

test('(01) 0,8 s: protony i neutrony osobno, bez masowego powstawania helu', () => {
  const w = wid({ odn: 'p', l: .8 / ROK }); assert.equal(w.e.id, 'jadra'); assert.match(w.data[0], /0,8.*s/); assert.match(w.zd, /neutrony są jeszcze osobno/); assert.doesNotMatch(w.zd, /hel/); assert.equal(w.S, 0);
  const p = wid({ odn: 'p', l: 180 / ROK }); assert.match(p.zd, /neutronów/); assert.ok(p.S > .5);
});
test('(02) 54,2 tys. lat to jeszcze mgła, 380 tys. lat to wiązanie elektronów', () => {
  const a = wid({ odn: 'p', l: 54200 }), b = wid({ odn: 'p', l: 380000 }); assert.equal(a.e.id, 'rekombinacja'); assert.equal(b.e.id, 'rekombinacja'); assert.doesNotMatch(a.zd, /swobodniej|przejrzyst/); assert.match(a.zd, /rozpraszają/); assert.equal(a.S, 0); assert.match(b.zd, /wiązały się/); assert.ok(b.S > .4);
});
test('(03) przekrój wodoru i powrót zachowują położenie', () => {
  const s = st({ u: O.osNa({ odn: 'p', l: 300000 }) }), przed = O.widok(s); s.przekroj = 'atom'; const w = O.widok(s); assert.equal(w.e.id, 'atom'); assert.equal(w.czas, null); assert.equal(w.powrot.id, 'rekombinacja'); s.przekroj = null; assert.deepEqual(O.widok(s), przed);
});
test('(04) linia 21 cm: dwa poziomy, bez „procentów spinu”', () => { const e = scena('spin'); assert.equal(e.akcja.op.length, 2); assert.doesNotMatch(JSON.stringify(e), /%\s*spin/); });
test('(05) gwiazda podobna do Słońca nigdy nie staje się supernową, masywna tak', () => {
  let m = 0; for (let q = 0; q <= 20; q += .05) { assert.equal(gwiazda(false, q).supernowa, false); m += gwiazda(true, q).supernowa; } assert.ok(m > 0); assert.equal(gwiazda(false, 20).etap, 'Biały karzeł'); assert.deepEqual(gwiazda(false, 0), gwiazda(false, 1000));
});
test('(06) Księżyc: zderzenie jest hipotezą', () => { const e = scena('ziemia'); assert.equal(e.podst, 'hipoteza'); assert.match(e.skad, /Hipotetyczne/); });
test('(09) Andromeda: dwa różne wyniki, źródło S22, 50% tylko przy badaniu z 2025 r.', () => {
  const e = scena('andromeda'), naj = z => Math.min(...Array.from({ length: 401 }, (_, i) => rozstaw(z, i / 400))); assert.ok(naj(0) > 1.5); assert.ok(rozstaw(1, 1) < .01); assert.ok(rozstaw(0, 1) > 2); assert.ok(e.zr.includes('S22')); assert.deepEqual(e.akcja.op, ['Minięcie', 'Zderzenie']); assert.match(e.zd, /2025/); assert.doesNotMatch(JSON.stringify(e), /4,5 mld/); assert.equal(e.wiz, 'Wizualizacja poglądowa');
  for (const s of SCENY) if (s.id !== 'andromeda') assert.doesNotMatch(s.zd + s.co + s.jak, /50%|połowie symul/);
});
test('(10) każda granica: brak dziur i podwójnej sceny, lista, dotyk i Play zgodne', () => {
  for (let i = 0; i < O.MAKS; i++) { const g = i + .5, e = 1e-9; assert.equal(O.aktywna(g - e), i); assert.equal(O.aktywna(g), i + 1); assert.equal(O.aktywna(g + e), i + 1); for (const u of [g - e, g, g + e]) { const w = O.widok(st({ u })); assert.equal(w.e, OS[w.i]); assert.ok(w.zd && w.data[0]); assert.ok(w.ciemno > .99); assert.equal(O.napis(u).i, w.i); } }
  assert.equal(O.widok(st({ u: O.MAKS })).e, OS.at(-1)); assert.equal(O.widok(st({ u: 99 })).e, OS.at(-1)); assert.equal(O.widok(st({ u: -5 })).e, OS[0]);
  for (let i = 0; i <= O.MAKS; i++) { const lista = O.widok(st({ u: i })), przeciag = O.widok(st({ u: O.osNa(OS[i].t), tryb: 'eksploracja' })); assert.equal(lista.e.id, przeciag.e.id, OS[i].id); }
  const s = st({ u: 0 }), slad = []; for (let n = 0; n < 60000; n++) { const r = O.krokTrasy(s, .05); s.u = r.u; const w = O.widok(s); assert.deepEqual(w, O.widok(st({ u: s.u }))); if (slad.at(-1) !== w.e.id) slad.push(w.e.id); if (r.koniec) break; } assert.deepEqual(slad, OS.map(e => e.id)); assert.equal(s.u, O.MAKS);
});
test('(10) przewijanie wstecz odtwarza ten sam stan', () => { const s = st({}), N = 620, a = []; for (let i = 0; i <= N; i++) { s.u = i * .037; a.push(JSON.stringify(O.widok(s))); } for (let i = N; i >= 0; i--) { s.u = i * .037; assert.equal(JSON.stringify(O.widok(s)), a[i]); } });
test('(11) skrajne czasy bez NaN, bez zamiany przeszłości z przyszłością', () => {
  const o = (odn, l) => opiszCzas({ odn, l }); assert.match(o('p', 1e-31 / ROK)[0], /10⁻³¹ s/); assert.equal(o('d', 0)[0], 'Dziś'); assert.match(o('d', -220)[0], /220 lat temu/); assert.match(o('d', 100)[0], /^za 100 lat/); assert.match(o('d', 1e14)[0], /^za 100 bln lat/); assert.match(lata(1e12), /^1 bln/);
  for (let u = 0; u <= O.MAKS; u += .01) { const t = O.czasNa(u), w = O.widok(st({ u })); assert.ok(Number.isFinite(t.l), 'u=' + u); assert.doesNotMatch(JSON.stringify([w.data, w.S, opiszCzas(t)]), /NaN|Infinity|null|undefined/); }
  let pop = -1; for (let u = 0; u <= O.MAKS; u += .01) { const c = O.odPoczatku(O.czasNa(u)); assert.ok(c >= pop); pop = c; }
  for (const l of [-220, -100, -1e4, 100]) { const t = O.czasNa(O.osNa({ odn: 'd', l })); assert.ok(Math.abs(t.l - l) < Math.abs(l) * .01, l + ' → ' + t.l); }
});
test('(16) katalog: ID, źródła, teksty i akcje', () => {
  assert.equal(new Set(SCENY.map(e => e.id)).size, SCENY.length); assert.equal(new Set(SCENY.map(e => e.nr)).size, SCENY.length); assert.equal(OS.length + PRZEKROJE.length + WIZJE.length, SCENY.length);
  for (const [k, [n, l]] of Object.entries(ZRODLA)) { assert.ok(n, k); assert.match(l, /^https:\/\//); }
  for (const e of SCENY) {
    assert.ok(PODSTAWY[e.podst] && RODZAJE[e.rodzaj], e.id); for (const k of ['n', 'zd', 'co', 'jak', 'skad', 'wiz']) assert.ok(e[k]?.length > 2, e.id + '.' + k); for (const z of e.zr) assert.ok(ZRODLA[z], e.id + ' ' + z); assert.ok(e.zr.length || e.podst === 'fikcja', e.id); assert.doesNotMatch(e.zd + e.co + e.jak + e.skad + e.zaaw, /—/);
    for (const p of e.przekroje || []) assert.equal(scena(p)?.rodzaj, 'przekroj'); if (e.lab) assert.ok(DOSW.some(d => d.id === e.lab)); if (e.rodzic) assert.ok(scena(e.rodzic).t); if (e.t) assert.ok(ROZDZIALY[e.roz]); else assert.ok(e.rodzic && e.data);
    const a = e.akcja; if (a) { assert.ok(a.n); if (a.typ === 'wybor') assert.ok(a.op.length >= 2 && (!a.s || a.s.length === a.op.length)); if (a.typ === 'suwak') assert.ok(a.d >= 0 && a.d <= 1); }
  }
  for (const id of [...SKROT, ...SCIEZKA.map(x => x[0]), ...DOSW.map(d => d.scena)]) assert.ok(scena(id), id); for (const id of SKROT) assert.ok(scena(id).t); assert.equal(scena('dzis'), OS[DZIS_I]);
});
test('(08, 26) fikcja nie ma daty ani źródeł, a przyszłość jest wariantem', () => { for (const e of WIZJE) { assert.equal(e.podst, 'fikcja'); assert.equal(e.t, undefined); assert.equal(e.zr.length, 0); assert.doesNotMatch(e.data.join(' ') + e.zd, /\d/); } for (const e of OS.slice(DZIS_I + 1)) { assert.equal(e.podst, 'scenariusz'); assert.equal(e.rodzaj, 'wariant'); } });
test('(20) ekspansja: iloraz odległości równa się skali dla każdego obserwatora', () => { for (const o of ZNACZNIKI.keys()) for (const k of [1, 1.5, 2]) { const L = odleglosci(o, k); assert.equal(L.length, ZNACZNIKI.length - 1); for (const x of L) { assert.ok(x.d0 > 0); assert.ok(Math.abs(x.iloraz - k) < 1e-12); } } });
test('(27) spóźnione wyniki A i B są odrzucane i zwalniane', () => { const zw = [], L = O.ostatni(x => zw.push(x)), a = L.zacznij(), b = L.zacznij(), c = L.zacznij(); assert.ok(L.przyjmij(c, 'C')); assert.ok(!L.przyjmij(a, 'A')); assert.ok(!L.przyjmij(b, 'B')); assert.deepEqual(zw, ['A', 'B']); });
test('(18) zapis: odtworzenie, uszkodzone dane i start z wersji 1.x', () => {
  const m = {}, M = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; let o = wczytaj(M); assert.deepEqual(o.ust, DOMYSLNE); o.poz = { u: 12.25, id: 'ocean', przekroj: 'mitoza', tryb: 'eksploracja' }; o.zakladki = ['las']; o.ust.noc = true; assert.ok(zapisz(M, o)); const p = wczytaj(M); assert.deepEqual(p.poz, o.poz); assert.deepEqual(p.zakladki, ['las']); assert.equal(p.ust.noc, true);
  m[KLUCZ] = '{zepsute'; assert.deepEqual(wczytaj(M).ust, DOMYSLNE); m[KLUCZ] = '{"ust":{"noc":"tak","czulosc":0.8},"poz":{"u":null},"zakladki":[1,"las"]}'; const z = wczytaj(M); assert.equal(z.ust.noc, false); assert.equal(z.ust.czulosc, .8); assert.equal(z.poz, null); assert.deepEqual(z.zakladki, ['las']); delete m[KLUCZ]; m['cv-lewa'] = '1'; assert.ok(wczytaj(M).zWersji1); assert.ok(!zapisz({ setItem() { throw 1; } }, o));
});
test('(21) narracja: napisy pokrywają oś, lektor wstrzymuje przejście i zmienia tempo', () => {
  for (let i = 0; i <= O.MAKS; i++) { const n = O.napisy(i); assert.ok(n.length); assert.equal(n[0].a, Math.max(0, i - .5)); assert.ok(Math.abs(n.at(-1).b - Math.min(O.MAKS, i + .5)) < 1e-9); n.forEach((x, j) => { assert.ok(x.b > x.a && x.s >= 3.4, OS[i].id); if (j) assert.equal(x.a, n[j - 1].b); }); }
  const s = st({ u: 2.5 }), k = O.napis(s.u).klucz; for (let i = 0; i < 400; i++) s.u = O.krokTrasy(s, .1, true).u; assert.equal(O.napis(s.u).klucz, k); s.u = O.krokTrasy(s, .1).u; s.u = O.krokTrasy(s, .1).u; assert.notEqual(O.napis(s.u).klucz, k);
  const d = t => { const x = st({ u: 6.5, tempo: t }); return O.krokTrasy(x, .1).u - 6.5; }; assert.ok(Math.abs(d(2) / d(.5) - 4) < 1e-6); const min = O.czasTrasy('skrot') / 60; assert.ok(min > 3.8 && min < 5.6, 'skrót: ' + min);
  const s2 = st({ u: 0, trasa: 'skrot' }), id = new Set(); for (let n = 0; n < 9000; n++) { const r = O.krokTrasy(s2, .05); s2.u = r.u; id.add(O.widok(s2).e.id); if (r.koniec) break; } assert.deepEqual([...id], SKROT);
});
test('(21) lektor: bez głosu milczy, stare wypowiedzi pomija, nie czyta potęg ani adresów', () => {
  const log = [], okno = { ChronoGlos: { stan: () => 'jest', mow: (id, t) => log.push([id, t]), stop: () => log.push('stop') } }; let k = 0; const L = new Lektor(okno, () => k++); L.mow('A', 1); const a = log.at(-1)[0]; L.mow('B', 1); okno.chronoGlosKoniec(a); assert.equal(k, 0); assert.ok(L.mowi); okno.chronoGlosKoniec(log.at(-1)[0]); assert.equal(k, 1); assert.ok(!L.mowi); assert.equal(new Lektor({}, () => {}).mow('x', 1), false);
  for (const e of OS) for (const n of O.napisy(OS.indexOf(e))) { const t = doMowy(n.t); assert.doesNotMatch(t, /[⁰-⁹⁻]|https?:|[„”]|\b(mld|mln|ok\.)/, e.id + ': ' + t); }
});
test('wodór: chmura ma średnią odległość zgodną z teorią', () => { STANY.forEach((s, i) => assert.ok(Math.abs(chmura(i, 20000).srednia / s.sr - 1) < .02, s.n)); assert.ok(STOSUNEK > 1e5 && STOSUNEK < 2e5); });
test('modele: skończone współrzędne, poprawne indeksy, rozsądna liczba trójkątów', () => { for (const k in MODELE) for (const q of [0, 1, 2]) { const m = MODELE[k](q), n = m.v.length / 14; assert.ok(Number.isInteger(n)); assert.ok(m.v.every(Number.isFinite), k); let mx = 0; for (const i of m.ix) mx = Math.max(mx, i); assert.ok(mx < n); assert.ok(m.ix.length / 3 < 130000, k); } for (const e of SCENY) if (e.siatka) assert.ok(MODELE[e.siatka], e.id); });
test('każda scena ma własny kształt w shaderze', () => { for (const e of SCENY) { const v = SH.PUNKTY_VS(e.nr); assert.ok(v.includes('id==' + e.nr), e.id); assert.equal((v.match(/else if\(id==/g) || []).length <= 1, true); } });
test('model kosmologiczny: temperatura i czynnik skali', () => { assert.ok(Math.abs(skalaA(DZIS) - 1) < .02); assert.ok(Math.abs(temperatura(DZIS) - 2.7) < .1); const t = temperatura(3.8e5); assert.ok(t > 2600 && t < 3400); });
test('(12) strona nie wysyła żadnych żądań sama z siebie', () => { const h = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8') + readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/silnik.js', import.meta.url), 'utf8'); assert.doesNotMatch(h, /<link[^>]+href="https?:|<script[^>]+src=|fetch\(|XMLHttpRequest|@import/); });
test('(16) katalog zgadza się z kartami z pakietu redakcyjnego', () => {
  const k = JSON.parse(readFileSync(new URL('../docs/chronoverse/karty.json', import.meta.url), 'utf8')); for (const s of k.sources) assert.equal(ZRODLA[s.id][1], s.url, s.id);
  for (const c of k.cards) { const e = SCENY.find(x => x.K === c.id); assert.ok(e, c.id); assert.equal(e.zd, c.copy, c.id); for (const z of c.sources) assert.ok(e.zr.includes(z), c.id + ' ' + z); if (c.status === 'przekrój') assert.equal(e.t, undefined, c.id); if (['fikcja', 'hipoteza', 'scenariusz', 'model'].includes(c.status)) assert.equal(e.podst, c.status, c.id); }
});
