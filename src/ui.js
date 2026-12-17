// Interfejs. Wszystko, co widać o czasie i scenie, pochodzi z widok(st) w os.js. Tutaj są tylko gesty, panele i pętla.
import { SCENY, OS, ROZDZIALY, PODSTAWY, RODZAJE, DZIS_I, scena } from './katalog.js';
import * as O from './os.js';
import { opiszCzas } from './czas.js';
import { gwiazda } from './lab.js';
import { KLUCZ, DOMYSLNE, wczytaj, zapisz } from './ustawienia.js';
import { Silnik, POZIOMY } from './silnik.js';
import { Dzwiek } from './dzwiek.js';
import { Lektor } from './lektor.js';
import { panele, ik } from './panele.js';
import { Lab } from './labui.js';
const $ = id => document.getElementById(id), cl = (x, a, b) => Math.min(b, Math.max(a, x)), B = document.body, html = (el, t) => { if (el.dataset.h !== t) { el.dataset.h = t; el.innerHTML = t; } }, txt = (el, t) => { if (el.textContent !== t) el.textContent = t; };
const mem = (() => { try { localStorage.getItem(KLUCZ); return localStorage; } catch { const m = {}; return { getItem: k => m[k] ?? null, setItem(k, v) { m[k] = v; } }; } })();
const zap = wczytaj(mem), u = zap.ust, sys = window.ChronoSystem || null, test = /[?&]test/.test(location.search); if (!mem.getItem(KLUCZ) && matchMedia('(prefers-reduced-motion:reduce)').matches) u.ruch = false;
const cv = $('scena'), S = new Silnik(cv), dz = new Dzwiek(), st = O.nowyStan(); if (zap.poz) st.u = cl(zap.poz.u, 0, O.MAKS);
let start = true, pauza = false, lot = null, ciag = false, w = null, klucz = '', mowione = '', panelN = null, wybr = null, ostW = 0, tlo = false, pomiar = null, wibr = 0;
const lek = new Lektor(window, () => {});
const tik = ms => { if (u.wibracje) try { navigator.userActivation?.hasBeenActive && navigator.vibrate?.(ms); } catch {} };
const zapis = () => { if (!start || zap.poz) zap.poz = { u: st.u, id: OS[O.aktywna(st.u)].id, przekroj: st.przekroj, tryb: st.tryb }; zapisz(mem, zap); };
let kmT = 0; function komunikat(t) { const k = $('komunikat'); k.textContent = t; k.classList.add('jest'); clearTimeout(kmT); kmT = setTimeout(() => k.classList.remove('jest'), 4200); }
const A = {
  st, zap, S, lek, dz, tik, komunikat, most: sys, wersja: '%WERSJA%', wynikPomiaru: '', widok: () => lab.s ? lab.widok() : O.widok(st), zmierz: () => { wymiary = ''; }, odswiez: () => panel(panelN),
  zyroJest: () => sys?.zyroJest ? sys.zyroJest() : 'DeviceOrientationEvent' in window && matchMedia('(pointer:coarse)').matches,
  naPiksel: () => { const e = w?.e; return e?.jm && S.tan ? S.d * S.tan[1] * 2 / cv.clientHeight * e.jm : 0; },
  ust(k, v) { u[k] = v; zastosuj(k); zapis(); }, labKoniec: () => labZamknij(),
};
const lab = new Lab(A, $('lab')), PAN = panele(A);
let mig = null;

// ---------- ustawienia ----------
let pismoSys = 1; try { pismoSys = +sys?.pismo?.() || 1; } catch {}
window.chronoPismo = x => { pismoSys = +x || 1; zastosuj('pismo'); };
function zastosuj(k) {
  if (!k || k === 'pismo') { const p = cl(u.pismo || pismoSys, .85, 2); document.documentElement.style.setProperty('--pismo', p); B.classList.toggle('duze', p >= 1.4); A.zmierz(); }
  if (!k || k === 'noc') S.par.noc = u.noc; if (!k || k === 'ruch') { S.par.ruch = u.ruch; if (!u.ruch) S.autor = 0; } if (!k || k === 'jakosc') { if (S.ustawJakosc(u.jakosc) && S.e && S.gl) S.przygotuj(S.e); }
  if (k === 'tlo') dz.wlacz(u.tlo); if (k === 'lektor') { mowione = ''; if (!u.lektor) lek.stop(); } if (!k || k === 'zyro') zyroWl();
}
// ---------- żyroskop: tylko w Eksploracji i tylko na pierwszym planie ----------
let zSr = null, zOst = null, zNasl = false;
const zPom = (a, b) => { if (!u.zyro || st.tryb !== 'eksploracja' || lab.s || start) return; zOst = [a, b]; if (!zSr) { zSr = [a, b]; return; } let d = a - zSr[0]; d -= Math.round(d / 6.28318) * 6.28318; const c = u.czulosc * 1.6; const f = (x, y) => { const r = y - x; return Math.abs(r) < .004 ? x : x + r * .22; }; S.zyro = [f(S.zyro[0], cl(-d * c, -1.6, 1.6)), f(S.zyro[1], cl((zSr[1] - b) * c, -1.0, 1.0))]; };
window.chronoZyro = zPom; const zWeb = e => { if (e.alpha !== null) zPom(e.alpha * Math.PI / 180, e.beta * Math.PI / 180); };
function zyroWl() { const t = u.zyro && st.tryb === 'eksploracja' && !lab.s && !start && !tlo; if (t === zNasl) return; zNasl = t; zSr = null; if (sys?.zyro) sys.zyro(t); else window[t ? 'addEventListener' : 'removeEventListener']('deviceorientation', zWeb); if (!t) S.zyro = [0, 0]; }

// ---------- przejścia między stanami ----------
function graj(t) {
  if (t) { if (st.przekroj) przekroj(null); if (st.tryb !== 'podroz') { ustTryb('podroz'); komunikat('Podróż wznowiona'); } st.u = O.poczatekUjecia(st.u, st.trasa); lot = null; pauza = false; mowione = ''; karta(null); } else { lek.stop(); mowione = ''; } st.gra = t;
}
const stop = () => { if (st.gra) graj(false); };
function skok(i, dokladnie) { i = cl(i, 0, O.MAKS); lot = null; pauza = false; if (st.przekroj) przekroj(null, true); st.u = dokladnie ?? (st.gra ? Math.max(0, i - .5) : i); mowione = ''; lek.stop(); karta(null); zapis(); }
let migPrz = null;
function przekroj(id, bezKamery) { // wejście w model zjawiska i powrót do tego samego miejsca
  stop(); karta(null); lot = null; pauza = false; if (id) { if (!st.przekroj) migPrz = { m: S.migawka(), e: w?.e.id }; st.przekroj = id; } else { st.przekroj = null; if (!bezKamery && migPrz && migPrz.e === OS[O.aktywna(st.u)].id) doPrzywr = migPrz.m; migPrz = null; } zapis();
}
let doPrzywr = null;
const doSceny = id => { const i = OS.findIndex(e => e.id === id); if (i >= 0) skok(i); else przekroj(id); };
function ustTryb(t) { if (st.tryb !== t) { st.tryb = t; if (t === 'eksploracja') stop(); } pauza = false; zyroWl(); }
function wejdzDoAplikacji() { start = false; B.classList.remove('start', 'czysto'); A.zmierz(); zyroWl(); if (u.tlo) dz.wlacz(true); if (!zap.pomoc) setTimeout(() => wsk('obrot'), 900); }
function naStart() { stop(); pauza = false; zapis(); start = true; B.classList.add('start'); B.classList.remove('czysto'); karta(null); panel(null); opisStart(); zyroWl(); }
function opisStart() { const p = zap.poz, e = p && (p.przekroj ? scena(p.przekroj) : OS[O.aktywna(p.u)]); $('s-podroz').textContent = e ? 'Kontynuuj • ' + e.n : 'Rozpocznij podróż'; $('s-pocz').hidden = !e; }
$('s-podroz').onclick = () => { const p = zap.poz; st.trasa = st.trasa || 'pelna'; wejdzDoAplikacji(); if (p) { st.u = p.u; st.przekroj = p.przekroj && scena(p.przekroj) ? p.przekroj : null; st.tryb = p.tryb; if (st.tryb === 'podroz' && !st.przekroj) graj(true); zyroWl(); } else { st.u = 0; st.tryb = 'podroz'; graj(true); } };
$('s-pocz').onclick = () => { wejdzDoAplikacji(); st.przekroj = null; st.trasa = 'pelna'; st.u = 0; ustTryb('podroz'); graj(true); };
$('s-skrot').onclick = () => { wejdzDoAplikacji(); st.przekroj = null; st.trasa = 'skrot'; st.u = 0; ustTryb('podroz'); graj(true); };
$('s-eks').onclick = () => { wejdzDoAplikacji(); ustTryb('eksploracja'); }; $('s-lab').onclick = () => { wejdzDoAplikacji(); labOtworz('ekspansja'); };
// ---------- laboratorium ----------
function labOtworz(id) { stop(); lek.stop(); panel(null); karta(null); wsk(null); if (!lab.s) mig = { st: { ...st, wyb: { ...st.wyb } }, kam: S.scenaK ? S.migawka() : null, e: w?.e.id }; lab.otworz(id); B.classList.add('lab'); zyroWl(); }
function labZamknij() { lab.zamknij(); B.classList.remove('lab'); Object.assign(st, mig.st, { gra: false }); pauza = st.tryb === 'podroz'; doPrzywr = mig.kam; powrE = mig.e; mig = null; A.zmierz(); zyroWl(); }
let powrE = null;

// ---------- panele, karta, wskazówki ----------
function panel(n) {
  const a = $('arkusz'), byl = panelN; if (!n) { if (!panelN) return; panelN = null; a.hidden = true; for (const b of document.querySelectorAll('[aria-expanded=true]')) b.setAttribute('aria-expanded', 'false'); wrocF?.isConnected && wrocF.focus({ preventScroll: true }); A.zmierz(); return; }
  if (!byl) wrocF = document.activeElement; karta(null); wsk(null); panelN = n; const p = PAN[n], T = $('tresc'), prz = byl === n ? T.scrollTop : 0; a.querySelector('h2').textContent = p.tytul(); T.innerHTML = p.html(); a.hidden = false; T.scrollTop = prz; p.po?.(T);
  for (const b of document.querySelectorAll('[data-panel],#b-opis')) b.setAttribute('aria-expanded', String((b.dataset.panel || 'opis') === n)); if (!byl) a.querySelector('.glowa button').focus({ preventScroll: true }); A.zmierz();
}
let wrocF = null;
function karta(n, t, j = null) { const k = $('karta'), b = k.hidden; wybr = n ? j : null; k.hidden = !n; if (n) { k.querySelector('h3').textContent = n; k.querySelector('p').textContent = t; } else if (!b) A.zmierz(); }
$('karta').querySelector('.x').onclick = () => karta(null);
const WSK = { obrot: 'Przeciągnij, żeby obrócić widok', opis: 'Dotknij tytułu, żeby zobaczyć, skąd to wiemy' }; let wskN = null, bylo = {};
function wsk(n) { if (n && (zap.pomoc || bylo[n] || panelN || lab.s || start)) return; wskN = n; $('podpowiedz').hidden = !n; if (n) { bylo[n] = 1; $('podpowiedz').firstElementChild.textContent = WSK[n]; if (n === 'opis') { zap.pomoc = true; zapis(); } } }
$('podpowiedz').lastElementChild.onclick = () => { zap.pomoc = true; zapis(); wsk(null); };
$('arkusz').querySelector('.glowa button').onclick = () => panel(null);
document.addEventListener('click', e => { const b = e.target.closest('[data-panel]'); if (b) { tik(6); panel(panelN === b.dataset.panel ? null : b.dataset.panel); } });
$('b-opis').onclick = () => { tik(6); panel(panelN === 'opis' ? null : 'opis'); };
$('tresc').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; tik(6);
  if (d.ust) { if (d.ust === 'lektor' && lek.stan() !== 'jest') { komunikat('Brak polskiego głosu offline. Napisy działają bez niego.'); return; } if (d.ust === 'zyro' && !A.zyroJest()) return; A.ust(d.ust, !u[d.ust]); if (d.ust === 'zyro' && u.zyro && st.tryb !== 'eksploracja') komunikat('Obrót przez ruch telefonu działa w Eksploracji.'); A.odswiez(); }
  else if (d.panel2) panel(d.panel2); else if (d.poz) { A.ust('poziom', d.poz); A.odswiez(); } else if (d.poziom) { A.ust('poziom', u.poziom === 'zaaw' ? 'prosty' : 'zaaw'); A.odswiez(); } else if (d.pismo) { A.ust('pismo', +d.pismo); A.odswiez(); } else if (d.jakosc) { A.ust('jakosc', d.jakosc); A.odswiez(); }
  else if (d.tempo) { st.tempo = +d.tempo; mowione = ''; lek.stop(); A.odswiez(); } else if (d.skok) { skok(+d.skok); panel(null); } else if (d.prz) { przekroj(d.prz); panel(null); } else if (d.lab) labOtworz(d.lab); else if (d.start) naStart();
  else if (d.tryb) { panel(null); if (d.tryb === 'eksploracja') { ustTryb('eksploracja'); komunikat('Eksploracja: czas stoi, a widok należy do Ciebie.'); } else { st.trasa = d.tryb; ustTryb('podroz'); graj(true); } zapis(); }
  else if (d.pkt) { const p = w.e.pkt[+d.pkt]; stop(); panel(null); karta(p[0], p[2], +d.pkt); naPunkt(p); } else if (d.kam) kamera(d.kam); else if (d.kalib) { zSr = null; S.zyro = [0, 0]; komunikat('Ustawiono środek'); } else if (d.glosy) sys.glosy();
  else if (d.sk) { const cel = scena(d.sk); if (cel === w.e) return; if (!st.zrodloSkali) st.zrodloSkali = { id: w.e.id, u: st.u, prz: st.przekroj, m: S.migawka() }; stop(); ustTryb('eksploracja'); panel(null); doSceny(d.sk); komunikat(`Cięcie: ${cel.n}. ${cel.t ? 'Epoka: ' + (cel.data || opiszCzas(cel.t))[0] : 'Model zjawiska'}.`); }
  else if (d.wroc) { const z = st.zrodloSkali; st.zrodloSkali = null; panel(null); skok(0, z.u); st.przekroj = z.prz; doPrzywr = z.m; } else if (d.pomiar) pomiarStart(); else if (d.kopiuj) navigator.clipboard?.writeText(A.wynikPomiaru).then(() => komunikat('Skopiowano'), () => komunikat('Zaznacz tekst i skopiuj go ręcznie'));
});

// ---------- oś czasu ----------
const N = OS.length, os = $('os'), poX = x => (x + .5) / N * 100;
$('tor').innerHTML = ROZDZIALY.map((n, j) => `<i data-r="${j}" class="${j === 5 ? 'jutro' : ''}" style="flex:${OS.filter(e => e.roz === j).length}"></i>`).join(''); $('dzis').style.left = poX(DZIS_I) + '%'; os.setAttribute('aria-valuemax', N - 1);
const zX = e => { const r = os.getBoundingClientRect(); return cl((e.clientX - r.left) / r.width * N - .5, 0, N - 1); };
const ustaw = x => { lot = null; if (st.przekroj) przekroj(null, true); st.u = x; mowione = ''; };
os.addEventListener('pointerdown', e => { if (e.button) return; try { os.setPointerCapture(e.pointerId); } catch {} stop(); pauza = false; karta(null); ciag = true; $('dymek').hidden = false; ustaw(zX(e)); });
os.addEventListener('pointermove', e => { if (ciag) { const i = O.aktywna(st.u); ustaw(zX(e)); if (O.aktywna(st.u) !== i) tik(4); } });
const osK = () => { if (!ciag) return; ciag = false; $('dymek').hidden = true; const i = O.aktywna(st.u); st.u = OS[i].etapy ? i + cl(st.u - i, -.42, .42) : i; zapis(); }; os.addEventListener('pointerup', osK); os.addEventListener('pointercancel', osK);
os.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 }[e.key]; const c = k ? O.aktywna(st.u) + k : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : null; if (c === null) return; e.preventDefault(); e.stopPropagation(); skok(c); });
$('t-prev').onclick = () => { tik(6); skok(O.aktywna(st.u) - (st.przekroj ? 0 : 1)); }; $('t-next').onclick = () => { tik(6); skok(O.aktywna(st.u) + 1); };
$('t-play').onclick = () => { tik(8); if (st.gra) { graj(false); pauza = true; } else graj(true); };
$('b-powrot').onclick = () => { tik(6); przekroj(null); }; $('b-wycentruj').onclick = () => { tik(6); S.wycentruj(); zSr = null; };
$('b-zakl').onclick = () => { const id = w.e.id, j = zap.zakladki.indexOf(id); j < 0 ? zap.zakladki.push(id) : zap.zakladki.splice(j, 1); tik(8); zapis(); komunikat(j < 0 ? 'Dodano zakładkę' : 'Usunięto zakładkę'); klucz = ''; };

// ---------- czynność w scenie ----------
const ak = $('akcja');
function rysujAkcje() {
  const e = w.e, a = e.akcja; let t = '';
  if (a?.typ === 'wybor') t = `<div class="seg" role="group" aria-label="${a.n}">${a.op.map((n, j) => `<button data-op="${j}">${n}</button>`).join('')}</div>`;
  if (a?.typ === 'suwak') t = `<label class="suwak">${a.n}<output id="ak-o"></output><input type="range" id="ak-s" min="0" max="1" step="0.01"></label>`;
  if (a?.typ === 'zdarzenie') t = `<button class="czyn" data-zd="1">${a.n}</button>`;
  if (a?.typ === 'czas') t = `<label class="suwak">Czas w tej scenie<output></output><input type="range" id="ak-t" min="-0.45" max="0.45" step="0.005"></label><button class="czyn" data-film="1">${a.n}</button>`;
  const p = e.przekroje?.[0]; if (p && a?.typ !== 'czas') t += `<button class="przekroj" data-prz="${p}">Przekrój: ${scena(p).n}${ik('dalej')}</button>`; else if (p) t += `<button class="przekroj" data-prz="${p}">${scena(p).n}${ik('dalej')}</button>`; else if (e.lab) t += `<button class="przekroj" data-lab="${e.lab}">Laboratorium${ik('dalej')}</button>`;
  ak.innerHTML = t; stanAkcji();
}
function stanAkcji() {
  const e = w.e, a = e.akcja; if (!a) return; if (a.typ === 'wybor') { const j = O.opcja(e, st); for (const b of ak.querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', String(+b.dataset.op === j)); }
  if (a.typ === 'suwak') { const v = st.wyb[e.id] ?? a.d, s = $('ak-s'); if (document.activeElement !== s) s.value = v; s.style.setProperty('--f', v * 100 + '%'); txt($('ak-o'), a.etykiety ? a.etykiety.find(x => v < x[0])[1] : `${a.a} – ${a.b}`); }
  if (a.typ === 'zdarzenie') txt(ak.querySelector('[data-zd]'), S.q < 900 && S.q > .05 ? 'Powtórz' : a.n); if (a.typ === 'czas') { const s = $('ak-t'), k = st.u - O.aktywna(st.u); s.value = k; s.style.setProperty('--f', (cl(k, -.45, .45) + .45) / .9 * 100 + '%'); }
}
let reczna = '';
const odpal = () => { S.q = 0; if (u.efekty) dz.efekt(); tik(14); };
ak.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, i = O.aktywna(st.u); if (d.op) { st.wyb[w.e.id] = +d.op; reczna = w.e.id; stop(); pauza = false; if (w.e.akcja.pokaz) odpal(); else tik(6); } else if (d.zd) { stop(); pauza = false; odpal(); } else if (d.prz) przekroj(d.prz); else if (d.lab) labOtworz(d.lab); else if (d.film) { stop(); pauza = false; lot = { a: i - .45, b: i + .45, t: 0, s: 9 }; tik(6); } stanAkcji(); });
ak.addEventListener('input', e => { const v = +e.target.value; if (e.target.id === 'ak-s') { st.wyb[w.e.id] = v; reczna = w.e.id; stop(); pauza = false; } if (e.target.id === 'ak-t') { stop(); pauza = false; lot = null; st.u = O.aktywna(st.u) + v; } stanAkcji(); });
ak.addEventListener('change', zapis);

// ---------- kamera ----------
const P = new Map(), K = S.kam; let gest = null, klik = null, ostR = 0;
const ruszono = () => { S.lot = 0; S.autor = 0; S.ruszona = true; if (wskN === 'obrot') { wsk(null); setTimeout(() => wsk('opis'), 9000); } };
const przesun = (dx, dy) => { const m = S.d * S.tan[1] * 2 / cv.clientHeight; K.dc = K.dc.map((v, i) => cl(v - S.pr3[i] * dx * m + S.gr3[i] * dy * m, -3, 3)); };
function kamera(k) { S.lot = 0; S.autor = 0; if (k === 'sr') return S.wycentruj(); S.ruszona = true; if (k === 'zb' || k === 'od') { K.dz *= k === 'zb' ? .75 : 1 / .75; S.granice(); } else { S.doO = K.o + (k === 'le' ? -.5 : .5); S.doP = K.p; S.lot = 1; } }
function naPunkt(p) { const q = pozycja(p); if (q && Math.hypot(...q) > .3 && u.ruch) { S.autor = 0; S.ruszona = true; S.doO = Math.atan2(q[0], q[2]) + .2; S.doP = cl(Math.asin(q[1] / Math.hypot(...q)) * .5 + .15, -1, 1); S.lot = 1; } }
cv.addEventListener('pointerdown', e => { if (pomiar) return; try { cv.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, [e.clientX, e.clientY]); S.trzyma = 1; K.vo = K.vp = 0; klik = P.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; gest = null; });
cv.addEventListener('pointermove', e => {
  const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (klik && Math.hypot(e.clientX - klik.x, e.clientY - klik.y) > 9) klik = null; if (klik) return; P.set(e.pointerId, [e.clientX, e.clientY]); ruszono();
  if (P.size === 1) { if (e.shiftKey || e.buttons === 2) return przesun(dx, dy); const r = 3.4 / Math.min(cv.clientWidth, cv.clientHeight) * cl(K.z, .3, 1); K.o -= dx * r; K.p += dy * r; const t = performance.now(), d = Math.max(8, t - ostR) / 1000; ostR = t; K.vo = K.vo * .5 - dx * r / d * .5; K.vp = K.vp * .5 + dy * r / d * .5; }
  else { const [a, b] = [...P.values()], g = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; if (gest) { K.dz *= gest.d / g.d; S.granice(); przesun(g.x - gest.x, g.y - gest.y); } gest = g; }
});
const puszcz = e => { if (!P.delete(e.pointerId)) return; gest = null; if (!P.size) { S.trzyma = 0; if (performance.now() - ostR > 90 || !u.ruch) K.vo = K.vp = 0; } if (klik && e.type === 'pointerup') dotyk(klik.x, klik.y); klik = null; };
cv.addEventListener('pointerup', puszcz); cv.addEventListener('pointercancel', puszcz); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); K.dz *= Math.exp(cl(e.deltaY, -120, 120) * .0016); S.granice(); S.autor = 0; S.ruszona = true; }, { passive: false });
function dotyk(x, y) { // obiekt -> opis; tło: zamknij kartę, potem schowaj sterowanie; przy schowanym zawsze przywróć
  if (start || pomiar) return; if (B.classList.contains('czysto')) return B.classList.remove('czysto'), A.zmierz(); if (panelN) return panel(null);
  const h = S.traf(x, y), e = w.e; if (h) {
    const j = e.pkt.findIndex(q => q[3] === h.o.id); stop(); tik(6); if (j >= 0) return karta(e.pkt[j][0], e.pkt[j][2], j);
    if (h.o.id === 'ziemia') { const n = h.p, la = Math.asin(cl(n[1], -1, 1)) * 57.2958, lo = Math.atan2(n[0], n[2]) * 57.2958, f = v => Math.abs(v).toFixed(1).replace('.', ','), dzi = ['dzis', 'czlowiek'].includes(e.id); return karta('Ziemia', dzi ? `Wskazane miejsce: ${f(la)}° szerokości ${la < 0 ? 'południowej' : 'północnej'}, ${f(lo)}° długości ${lo < 0 ? 'zachodniej' : 'wschodniej'}.` : 'Lądy miały wtedy inny układ, dlatego dzisiejsze współrzędne tu nie pasują.'); }
    if (h.o.id === 'teja') return karta('Teja', 'Hipotetyczne ciało wielkości małej planety.'); if (h.o.id === 'planetoida') return karta('Planetoida', 'Miała około 10 kilometrów średnicy. Tutaj jest mocno powiększona.'); if (h.o.id === 'gwiazda') return karta('Gwiazda', e.co); if (h.o.id.startsWith('pl')) return karta('Młoda planeta', 'Zbiera materię ze swojej orbity. Im bliżej Słońca, tym szybciej krąży.');
  }
  if (!$('karta').hidden) return karta(null); B.classList.add('czysto'); A.zmierz();
}
addEventListener('keydown', e => { if (e.target.closest?.('input,select,textarea') || e.ctrlKey || e.metaKey) { if (e.key === 'Escape') wstecz(); return; } const k = e.key; if (k === 'Escape') return void wstecz(); if (start || panelN) return; if (k === ' ' && !e.target.closest('button,summary')) { e.preventDefault(); lab.s ? $('lab').querySelector('[data-graj]')?.click() : $('t-play').click(); } else if (k === '+' || k === '=') kamera('zb'); else if (k === '-') kamera('od'); else if (k === 'ArrowLeft') kamera('le'); else if (k === 'ArrowRight') kamera('pr'); else if (k === 'ArrowUp' || k === 'ArrowDown') { K.p += k === 'ArrowUp' ? .15 : -.15; S.autor = 0; S.ruszona = true; } else if (k === '0') S.wycentruj(); else return; B.classList.remove('czysto'); });
// Wstecz: karta, panel, laboratorium, przekrój, schowane sterowanie, ekran startowy, a dopiero potem wyjście.
function wstecz() { if (pomiar) return pomiarKoniec(true), true; if (!$('karta').hidden) return karta(null), true; if (panelN) return panel(null), true; if (lab.s) return labZamknij(), true; if (B.classList.contains('czysto')) return B.classList.remove('czysto'), A.zmierz(), true; if (st.przekroj) return przekroj(null), true; if (!start) return naStart(), true; return false; }
window.chronoWstecz = wstecz;

// ---------- etykiety w przestrzeni, najwyżej trzy ----------
const wezl = $('punkty'); let pktE = null, pktB = [];
const pozycja = p => { const q = p[1]; if (q === 'neutron') return [1.15, -.62, .30]; if (q === 'ksiezyc') return (S.obiekty || []).find(o => o.id === 'ksiezyc')?.p || null; return q; };
function etykiety() {
  const e = w.e; if (e !== pktE) { pktE = e; wezl.innerHTML = e.pkt.map((p, j) => `<button data-j="${j}" hidden><span>${p[0]}</span></button>`).join(''); pktB = [...wezl.children]; }
  const wid = !start && !lab.s && !pomiar && S.jasn > .6 && w.ciemno < .3 && S.gotoweId === e.id, kula = (S.obiekty || []).some(o => o.id === 'ziemia'), zaj = []; let ile = 0;
  for (const j of e.pkt.map((_, j) => j).sort((a, b) => (b === wybr) - (a === wybr) || a - b)) {
    const p = e.pkt[j], b = pktB[j], poz = wid && !(p[4] > w.S) && pozycja(p), q = poz && S.rzut(poz); let ok = q && ile < 3 && q[2] > .05 && q[0] > 24 && q[1] > 100 && q[1] < gr.d - 20 && q[0] > gr.l + 8 && q[0] < gr.r - 30;
    if (ok && kula) { const l = Math.hypot(...poz); if (l < 1.3 && (poz[0] * S.oko[0] + poz[1] * S.oko[1] + poz[2] * S.oko[2]) / l < 1.02) ok = false; }
    if (ok) { const sz = b.dataset.w ||= 44 + p[0].length * 8 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pismo') || 1); const lewo = q[0] + +sz > gr.r - 6, x = lewo ? Math.max(gr.l + 26, gr.r - 6 - sz) : q[0]; if (zaj.some(z => Math.abs(z[1] - q[1]) < 44 && x < z[0] + z[2] && z[0] < x + +sz)) ok = false; else { zaj.push([x, q[1], +sz]); ile++; b.style.transform = `translate(${x.toFixed(1)}px,${q[1].toFixed(1)}px)`; } }
    if (b.hidden === !!ok) b.hidden = !ok; b.classList.toggle('wyb', j === wybr);
  }
}
wezl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const j = +b.dataset.j, p = pktE.pkt[j]; stop(); tik(6); karta(p[0], p[2], j); naPunkt(p); });

// ---------- opis na ekranie ----------
let gr = { l: 0, r: 0, d: 0, g: 0 }, wymiary = '';
function uklad() { // wolna część ekranu: tam ustawia się środek sceny
  const k = innerWidth + 'x' + innerHeight; if (k === wymiary && !panelN) return; const bylo2 = wymiary; wymiary = k; const W = innerWidth, H = innerHeight, d = lab.s ? $('lab') : $('dok'), r = start || B.classList.contains('czysto') ? null : d.getBoundingClientRect(), bok = W >= 720, a = panelN && !start ? $('arkusz').getBoundingClientRect() : null;
  gr = start ? { l: 0, r: W, g: H * .12, d: H * .70 } : bok ? { l: r ? r.right : 0, r: a ? a.left : W, g: 0, d: H } : { l: 0, r: W, g: r ? 64 : 0, d: r ? r.top + 24 : H }; if (a && !bok) gr.d = Math.min(gr.d, Math.max(a.top, H * .3)); document.documentElement.style.setProperty('--dok', (r ? H - r.top - 20 : 12) + 'px');
  const cx = (gr.l + gr.r) / 2, cy = (gr.g + gr.d) / 2; S.celPrz = [cx / W * 2 - 1, 1 - cy / H * 2]; S.wolne = [Math.max(120, gr.r - gr.l), Math.max(120, gr.d - gr.g)]; if (!bylo2) S.przes = S.celPrz; for (const b of pktB) delete b.dataset.w;
}
const IKP = { play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', stop: '<svg viewBox="0 0 24 24"><path d="M6.500 5H10v14H6.500zM14 5h3.500v14H14z"/></svg>' };
function opisz() {
  if (start || lab.s) return; const e = w.e, kl = e.id + zap.zakladki.length; if (kl !== klucz) { const nowa = !klucz.startsWith(e.id); klucz = kl; $('b-zakl').setAttribute('aria-pressed', String(zap.zakladki.includes(e.id))); $('nazwa').textContent = e.n; rysujAkcje(); if (nowa) { karta(null); if (panelN === 'opis') panel('opis'); } A.zmierz(); }
  txt($('czas').firstElementChild, w.data[0]); txt($('czas').lastElementChild, w.data[1] || '');
  const et = e.id === 'zycie-gwiazdy' ? ' • Etap: ' + gwiazda(w.S > .5, S.q).etap : ''; txt($('typ'), `${RODZAJE[e.rodzaj]}${e.podst === 'fikcja' ? '' : ' • ' + PODSTAWY[e.podst][0]}${et}`); $('typ').classList.toggle('fikcja', e.podst === 'fikcja');
  const nap = !st.przekroj && st.tryb === 'podroz' && (st.gra || pauza) ? O.napis(st.u).t : w.zd; if ($('zdanie').textContent !== nap) { $('zdanie').textContent = nap; if (st.gra) $('dok').firstElementChild.scrollTop = 0; }
  const l = poX(cl(st.u, 0, N - 1)); $('galka').style.left = l + '%'; if (ciag) { $('dymek').style.left = cl(l, 22, 78) + '%'; txt($('dymek').firstElementChild, w.e.n); txt($('dymek').lastElementChild, w.data[0] + ' • ' + ROZDZIALY[OS[w.i].roz]); }
  const r = OS[w.i].roz; if ($('tor').dataset.r !== String(r)) { $('tor').dataset.r = r; for (const x of $('tor').children) x.classList.toggle('tu', +x.dataset.r === r); } if (os.getAttribute('aria-valuenow') !== String(w.i)) os.setAttribute('aria-valuenow', w.i); const vt = `${OS[w.i].n}, ${w.czas ? w.data[0] : 'przekrój: ' + e.n}`; if (os.getAttribute('aria-valuetext') !== vt) os.setAttribute('aria-valuetext', vt);
  const pl = st.gra ? 'stop' : 'play'; if ($('t-play').dataset.s !== pl) { $('t-play').dataset.s = pl; $('t-play').innerHTML = IKP[pl]; $('t-play').setAttribute('aria-label', st.gra ? 'Pauza' : 'Odtwórz podróż'); }
  txt($('tempo-v'), 'Tempo ' + String(st.tempo).replace('.', ',') + '×'); const tr = 'Tryb: ' + (st.tryb === 'podroz' ? st.trasa === 'skrot' ? 'Podróż, skrót' : 'Podróż' : 'Eksploracja'); if ($('tryb-v').parentNode.getAttribute('aria-label') !== tr) $('tryb-v').parentNode.setAttribute('aria-label', tr);
  const bp = $('b-powrot'); if (bp.hidden !== !st.przekroj) bp.hidden = !st.przekroj; if (st.przekroj) txt(bp.lastElementChild, 'Wróć: ' + w.powrot.n); if ($('b-wycentruj').hidden !== !S.ruszona) $('b-wycentruj').hidden = !S.ruszona; stanAkcji();
}

// ---------- jedna pętla ----------
let eAkt = null, odKiedy = 0, gotT = 0, nastG = null;
const GAL = () => ({ e: scena('galaktyka'), S: .5, op: 0, ciemno: 0 });
function klatka(dt) {
  if (pomiar) pomiarKrok(dt);
  if (!start && !lab.s && st.gra && !panelN) { // podróż stoi, gdy czytasz panel
    if (S.gotowe || !S.gl) { const n = O.napis(st.u); if (u.lektor && mowione !== n.klucz) { mowione = n.klucz; lek.od = performance.now(); lek.mow((n.nr ? '' : OS[n.i].n + '. ') + n.t, st.tempo); } const czeka = u.lektor && lek.mowi && performance.now() - lek.od < n.s * 3000 / st.tempo + 4000, r = O.krokTrasy(st, dt, czeka); st.u = r.u; if (r.koniec) { graj(false); komunikat('To koniec trasy. Możesz wrócić do dowolnej sceny.'); } }
  } else if (lek.mowi && panelN) { lek.stop(); mowione = ''; }
  if (lot) { lot.t += dt; const f = Math.min(1, lot.t / lot.s); st.u = lot.a + (lot.b - lot.a) * f; if (f >= 1) lot = null; }
  w = start && !pomiar ? GAL() : pomiar ? pomiar.w() : A.widok(); const e = w.e;
  if (e !== eAkt) { // cięcie do nowej sceny
    if (!odKiedy) odKiedy = performance.now(); if (!ciag || performance.now() - odKiedy > 140 || S.e !== e) { if (S.cel2 !== e) { S.cel2 = e; odKiedy = performance.now(); } }
    if (!ciag || performance.now() - odKiedy > 110) { const bylP = eAkt; eAkt = e; odKiedy = 0; S.wejdz(e, !bylP); S.q = 1e3; if (reczna !== e.id && !lab.s) delete st.wyb[e.id]; if (e.auto && u.ruch && !lab.s) S.q = 0; if (lab.s) S.q = lab.s.q; if (doPrzywr) { if (!powrE || powrE === e.id) S.przywroc(doPrzywr); doPrzywr = null; powrE = null; } S.x0 = w.op || 0; if (S.gl) S.przygotuj(e).then(ok => { if (ok) { gotT = performance.now(); if (sys) console.log('CHRONO scena ' + e.id); } }).catch(x => console.error('CHRONO scena ' + e.id + ': ' + x.message)); nastG = null; reczna = ''; druga = false; }
  } else { odKiedy = 0; if (doPrzywr) { S.przywroc(doPrzywr); doPrzywr = null; powrE = null; } }
  if (st.gra && !start && e.akcja?.pokaz && e.t && w.k >= 0 && !druga && eAkt === e) { druga = true; if (S.gotowe) { st.wyb[e.id] = 1; S.q = 0; w = A.widok(); } }
  if (!start && !lab.s && !pomiar) w.S = O.obrazS(w, S.q); uklad();
  if (S.gl) { const stoi = lab.s ? !lab.s.gra && lab.s.id !== 'ekspansja' : !start && pauza && !st.gra && S.q > (e.akcja?.czas || 14); S.krok(dt, stoi ? 0 : st.gra ? Math.max(1, st.tempo) : 1, { ...w, e: eAkt }); if (lab.s) lab.krok(S); S.rysuj({ ...w, e: eAkt, ciemno: e === eAkt ? w.ciemno : 1 }); }
  if (S.gotowe && !nastG && performance.now() - gotT > 1400 && !start && !lab.s && !st.przekroj) { nastG = OS[Math.min(N - 1, w.i + 1)]; S.przygotuj(nastG, true); }
  opisz(); etykiety(); if (u.tlo) dz.stroj(st.u, N);
}
let druga = false, pop = 0, rama = 0;
function petla(t) { rama = requestAnimationFrame(petla); const ms = t - pop; pop = t; if (window.CHRONO.stop) return; if (pomiar && ms < 1000) pomiar.ms.push(ms); klatka(Math.min(.1, ms / 1000)); S.mierz(ms); if (t - ostW > 4000 && !start) { ostW = t; zapis(); } }
const rusz = () => { cancelAnimationFrame(rama); rama = requestAnimationFrame(t => { pop = t; petla(t); }); };
// W tle nic nie działa i nic się samo nie wznawia.
function wTle(t) { tlo = t; if (t) { if (st.gra) { graj(false); pauza = true; } if (lab.s?.gra) { lab.s.gra = false; lab.rysuj(); } lek.stop(); zapis(); cancelAnimationFrame(rama); dz.wlacz(false); if (pomiar) pomiarKoniec(true); } else { rusz(); if (u.tlo && !start) dz.wlacz(true); if (panelN === 'dzwiek') A.odswiez(); } zyroWl(); }
document.addEventListener('visibilitychange', () => wTle(document.hidden)); addEventListener('pagehide', zapis); addEventListener('resize', A.zmierz);

// ---------- pomiar: 3 sceny po 30 s, obrót, zbliżenie i zmiana parametru ----------
const PTR = ['gwiazdy', 'andromeda', 'mitoza'];
function pomiarStart() { panel(null); karta(null); stop(); const m0 = performance.memory?.usedJSHeapSize; pomiar = { t: 0, ms: [], cz: [[], [], []], m0, poz: S.poziom, zakl: { ...st }, w() { const i = Math.min(2, Math.floor(this.t / 30)), f = (this.t % 30) / 30; return { e: scena(PTR[i]), S: i === 1 ? +(f > .5) : .5 + .5 * Math.sin(f * 6.283), op: 0, ciemno: 0 }; } }; B.classList.add('czysto'); A.zmierz(); komunikat('Pomiar trwa 90 sekund. Wstecz przerywa.'); }
function pomiarKrok(dt) { const p = pomiar; p.t += dt; const i = Math.floor(p.t / 30); if (i > 2) return pomiarKoniec(false); p.cz[i].push(...p.ms); p.ms = []; const f = p.t % 30; S.autor = 0; S.lot = 0; K.o += dt * .6; K.dz = 1 - .35 * Math.sin(f / 30 * 6.283); if (S.q > 900) S.q = 0; }
function pomiarKoniec(przerwany) { const p = pomiar; pomiar = null; B.classList.remove('czysto'); A.zmierz(); if (przerwany) return komunikat('Pomiar przerwany'); const kw = (a, q) => a.length ? a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * q)] : 0, l = x => x.toFixed(1).replace('.', ','), m1 = performance.memory?.usedJSHeapSize; let gpu = ''; try { const x = S.gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? S.gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch {} A.wynikPomiaru = `CHRONOVERSE 3D ${A.wersja}\n${sys?.urzadzenie?.() || navigator.userAgent}\nUkład graficzny: ${gpu}\nObraz: ${S.W}×${S.H}, jakość: ${u.jakosc}, poziom ${p.poz} → ${S.poziom}\n` + PTR.map((id, i) => `${scena(id).n}: mediana ${l(kw(p.cz[i], .5))} ms, p95 ${l(kw(p.cz[i], .95))} ms, klatek ${p.cz[i].length}`).join('\n') + (m1 ? `\nPamięć skryptu: ${l(p.m0 / 1e6)} → ${l(m1 / 1e6)} MB` : '') + `\nStart aplikacji: ${Math.round(tStart)} ms`; console.log('CHRONO pomiar: ' + A.wynikPomiaru.replace(/\n/g, ' | ')); panel('pomiar'); }

// ---------- start ----------
let tStart = 0; window.CHRONO = { S, st, A, O, lab, panel, klatka, skok, przekroj, graj, dotyk, wstecz, labOtworz, pomiarStart, scena, get w() { return w; }, get start() { return start; }, get pauza() { return pauza; }, stop: test };
(async () => {
  let ok = false; try { ok = S.start(); } catch (x) { console.error('CHRONO start: ' + x.message); } S.ustawJakosc(u.jakosc); zastosuj(); opisStart(); if (!ok) { $('kurtyna').textContent = 'Ten telefon nie uruchomił grafiki 3D. Zaktualizuj Android System WebView i otwórz aplikację ponownie.'; return; }
  try { klatka(.001); await new Promise(r => setTimeout(r, 0)); klatka(.001); } catch (x) { console.error('CHRONO klatka: ' + x.message); } tStart = performance.now(); console.log(`CHRONO gotowe: webgl2, hdr=${S.hdr}, ${S.W}x${S.H}, ${Math.round(tStart)} ms`); $('kurtyna').classList.add('nie'); setTimeout(() => $('kurtyna').remove(), 600); rusz();
})();
