// Interfejs: oś czasu, dotyk, panele. Cały stan symulacji jest w obiekcie Silnik.
import { EPOKI, RODZAJE } from './epoki.js';
import { naLata, opiszCzas, temperatura, opiszTemp, kalendarz, skalaA, opiszMetry, okraglo, potega, DZIS } from './czas.js';
import { Silnik } from './silnik.js';
import { WZORCE, chmura, rysujProporcje } from './skala.js';
import { Dzwiek } from './dzwiek.js';
const $ = id => document.getElementById(id), N = EPOKI.length, KROK = 104, cl = (x, a, b) => Math.min(b, Math.max(a, x));
const cv = $('scena'), S = new Silnik(cv), dz = new Dzwiek(), cicho = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (cicho) { S.autor = 0; S.par.proc = .4; }
const st = { gra: false, tempo: 1, szybko: null, zakl: 'fale', lot: null, panel: null, reczny: 0, wz: WZORCE[2], zb: 1 };
const TEMPA = [-4, -2, -1, -.5, .5, 1, 2, 4], tempo = () => st.szybko ?? st.tempo, lp = v => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−') + '×';
const tik = ms => { try { navigator.userActivation?.hasBeenActive && navigator.vibrate?.(ms); } catch {} }, sch = (k, v) => { try { if (v === undefined) return localStorage.getItem('cv-' + k); localStorage.setItem('cv-' + k, v); } catch { return null; } };
const opis = i => opiszCzas(EPOKI[i].t);

// --- oś czasu ---
$('tasma').innerHTML = EPOKI.map((e, i) => `<button data-i="${i}"${e.t > DZIS + 1 ? ' class="jutro"' : ''}>${e.os}<small>${opis(i)[0]}</small></button>`).join('');
const os = $('os'); let drag = null;
const reczny = () => { st.reczny = performance.now(); st.lot = null; };
for (const z of ['pointerdown', 'wheel', 'touchmove']) os.addEventListener(z, reczny, { passive: true });
os.addEventListener('scroll', () => { if (performance.now() - st.reczny < 1400 && !st.lot) { if (st.gra) graj(false); S.u = cl(os.scrollLeft / KROK, 0, N - 1); st.reczny = performance.now(); } }, { passive: true });
os.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) os.scrollLeft += e.deltaY * .7; }, { passive: true });
os.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') drag = { x: e.clientX, s: os.scrollLeft, r: 0 }; });
addEventListener('pointermove', e => { if (drag) { const d = drag.x - e.clientX; if (Math.abs(d) > 4) drag.r = 1; reczny(); os.scrollLeft = drag.s + d; } });
addEventListener('pointerup', () => setTimeout(() => drag = null));
$('tasma').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !(drag && drag.r)) skok(+b.dataset.i); });
function skok(i) { i = cl(i, 0, N - 1); graj(false); st.reczny = 0; if (Math.abs(i - S.u) > 1.2) S.u = i - Math.sign(i - S.u); st.lot = { a: S.u, b: i, t: 0 }; }
const IK = { play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15L20 12z"/></svg>', stop: '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' };
function graj(t, cel = null, kierP = 0) { st.gra = t; st.cel = cel; st.kierP = kierP; if (t) { st.lot = null; st.reczny = 0; if (tempo() > 0 && S.u > N - 1.02 && !st.szybko) S.u = 0; if (tempo() < 0 && S.u < .02 && !st.szybko) S.u = N - 1; } $('t-play').innerHTML = t ? IK.stop : IK.play; $('t-play').setAttribute('aria-label', t ? 'Wstrzymaj' : 'Odtwórz'); }
$('t-prev').onclick = () => skok(Math.ceil(S.u - .05) - 1); $('t-next').onclick = () => skok(Math.floor(S.u + .05) + 1);
function ustTempo(v) { st.tempo = v; $('tempo-v').textContent = lp(v); const o = $('tp-o'); if (o) { o.textContent = lp(v); for (const x of document.querySelectorAll('[data-tempo]')) x.setAttribute('aria-pressed', +x.dataset.tempo === v); } }
// Play: dotknięcie włącza i wstrzymuje, przytrzymanie z przesunięciem działa jak wahadło (szybciej albo wstecz)
{ const b = $('t-play'), w = $('wahadlo'); let h = null;
  b.addEventListener('pointerdown', e => { if (e.button) return; h = { x: e.clientX, r: 0, g: st.gra }; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (!h) return; const d = e.clientX - h.x; if (!h.r && Math.abs(d) > 12) { h.r = 1; graj(true); w.hidden = false; tik(8); } if (h.r) { const v = Math.sign(d) * Math.pow(cl((Math.abs(d) - 12) / 130, 0, 1), 1.4) * 8; st.szybko = Math.abs(v) < .05 ? 0 : v; w.children[0].textContent = lp(Math.round(v * 10) / 10); w.style.setProperty('--w', v / 8); } });
  const k = e => { if (!h) return; const z = h; h = null; st.szybko = null; w.hidden = true; if (z.r) graj(z.g); else if (e.type === 'pointerup') { graj(!st.gra); tik(8); } };
  b.addEventListener('pointerup', k); b.addEventListener('pointercancel', k); b.addEventListener('click', e => { if (!e.detail) graj(!st.gra); }); }

// --- kamera i dotyk ---
const P = new Map(), K = S.kam; let gest = null, klik = null, ost = 0, osp = [0, 0], zj = null, czekaj = 0;
const przesun = (dx, dy) => { const m = S.d * S.tan[1] * 2 / cv.clientHeight; K.dc = K.dc.map((v, i) => cl(v - S.pr3[i] * dx * m + S.gr3[i] * dy * m, -4, 4)); };
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, [e.clientX, e.clientY]); S.lot = 0; S.trzyma = 1; S.autor = 0; K.vo = K.vp = 0; zj = P.size === 1 && performance.now() - ost < 320 && Math.hypot(e.clientX - osp[0], e.clientY - osp[1]) < 45 ? { y: e.clientY, z: K.dz } : null; klik = P.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; gest = null; });
cv.addEventListener('pointermove', e => {
  const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]);
  if (klik && Math.hypot(e.clientX - klik.x, e.clientY - klik.y) > 8) klik = null;
  if (P.size === 1) { if (klik) return; if (zj) { clearTimeout(czekaj); K.dz = zj.z * Math.exp((zj.y - e.clientY) * .008); S.granice(); return; } if (e.shiftKey || e.buttons === 2) return przesun(dx, dy); const r = 3.4 / Math.min(cv.clientWidth, cv.clientHeight) * cl(K.z, .25, 1); K.o -= dx * r; K.p += dy * r; const t = performance.now(), d = Math.max(8, t - (S.tt || 0)) / 1000; S.tt = t; K.vo = K.vo * .5 - dx * r / d * .5; K.vp = K.vp * .5 + dy * r / d * .5; }
  else { const [a, b] = [...P.values()], g = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, k: Math.atan2(a[1] - b[1], a[0] - b[0]) }; if (gest) { K.dz *= gest.d / g.d; S.granice(); przesun(g.x - gest.x, g.y - gest.y); let k = g.k - gest.k; if (Math.abs(k) < .5) K.o += k; } gest = g; }
});
const puszcz = e => { if (!P.delete(e.pointerId)) return; gest = null; if (!P.size) { S.trzyma = 0; if (performance.now() - (S.tt || 0) > 90) K.vo = K.vp = 0; } if (klik && e.type === 'pointerup' && performance.now() - klik.t < 350) dotyk(klik.x, klik.y); klik = null; zj = null; };
cv.addEventListener('pointerup', puszcz); cv.addEventListener('pointercancel', puszcz); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); K.dz *= Math.exp(cl(e.deltaY, -120, 120) * .0016); S.granice(); S.autor = 0; }, { passive: false });
const zoom = x => { K.dz *= x; S.granice(); }; $('blizej').onclick = () => zoom(.7); $('dalej').onclick = () => zoom(1 / .7);
$('kompas').onclick = () => { K.dz = 1; K.dc = [0, 0, 0]; S.doO = EPOKI[S.epoka].kam[0]; S.doP = EPOKI[S.epoka].kam[1]; S.lot = 1; S.autor = cicho ? 0 : 1; };
function dotyk(x, y) {
  if (performance.now() - obudz < 400) return;
  const t = performance.now(), h = S.traf(x, y); if (t - ost < 320) { clearTimeout(czekaj); zoom(.6); ost = 0; return; } ost = t; osp = [x, y];
  if (h.o) {
    const p = EPOKI[S.epoka].pkt.find(q => q[3] === h.o.id); if (p) return karta(p[0], p[2]);
    if (h.o.id === 'ziemia') { const n = h.p, la = Math.asin(cl(n[1], -1, 1)) * 57.2958, lo = Math.atan2(n[0], n[2]) * 57.2958, f = v => Math.abs(v).toFixed(1).replace('.', ','); karta(`${f(la)}° ${la < 0 ? 'S' : 'N'}, ${f(lo)}° ${lo < 0 ? 'W' : 'E'}`, EPOKI[S.epoka].id === 'dzis' ? 'Współrzędne wskazanego miejsca. Dwa szybkie dotknięcia przybliżają widok.' : 'Współrzędne na dawnym globie. Kontynenty leżały wtedy gdzie indziej, więc dzisiejsza mapa tu nie pasuje.'); return; }
    if (h.o.id === 'teja') return karta('Teja', 'Planeta wielkości Marsa, na kursie kolizyjnym z młodą Ziemią.'); if (h.o.id === 'planetoida') return karta('Planetoida', 'Około 10 kilometrów średnicy i 20 kilometrów na sekundę.');
    if (h.o.id.startsWith('pl')) return karta(['Planeta skalista', 'Planeta skalista', 'Młoda Ziemia', 'Planeta skalista', 'Gazowy olbrzym', 'Gazowy olbrzym'][+h.o.id.slice(2)], 'Rośnie, zbierając materię ze swojej orbity. Im bliżej Słońca, tym szybciej krąży.');
  }
  karta(null); czekaj = setTimeout(() => { S.impuls = [...h.p, 0]; dz.impuls(1.4); tik(10); }, 230);
}

// --- punkty w przestrzeni ---
let pktE = -1, pktB = []; const wezl = $('punkty');
function poz(p, i) {
  if (p === 'elektron') { const n = 1 + Math.floor(S.suw[i] * 3 + .5), R = (.55 + .36 * n) * 1.22 * S.par.eks, a = -S.T * .55; return [Math.cos(a) * R, Math.sin(a) * R, 0]; }
  if (p === 'ksiezyc') { const o = (S.obiekty || []).find(o => o.id === 'ksiezyc'); return o ? o.p : null; } return EPOKI[i].nr < 10 ? p.map(v => v * S.par.eks) : p;
}
function punkty() {
  const i = S.epoka, e = EPOKI[i]; if (i !== pktE) { pktE = i; wezl.innerHTML = e.pkt.map((p, j) => `<button data-j="${j}"><span>${p[0]}</span></button>`).join(''); pktB = [...wezl.children]; }
  const wid = Math.abs(S.u - i) < .3, zaj = [], kula = (S.obiekty || []).some(o => o.id === 'ziemia');
  pktB.forEach((b, j) => {
    const p = wid && poz(e.pkt[j][1], i), q = p && S.rzut(p); let ok = q && q[2] > .05 && q[0] > 0 && q[0] < cv.clientWidth && q[1] > 60 && !(q[0] < 215 && q[1] < 132) && q[1] < cv.clientHeight - st.dok - (st.panel && innerWidth < 900 ? $("arkusz").offsetHeight : 0) - 6;
    if (ok && kula) { const l = Math.hypot(...p); if (l < 1.3 && (p[0] * S.oko[0] + p[1] * S.oko[1] + p[2] * S.oko[2]) / l < 1.02) ok = false; }
    b.style.opacity = ok ? 1 : 0; b.style.pointerEvents = ok ? '' : 'none'; b.tabIndex = ok ? 0 : -1; if (!ok) return; b.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;
    const szer = b.dataset.w || (b.dataset.w = 40 + e.pkt[j][0].length * 7.4); const zle = q[0] + +szer > cv.clientWidth - 4 || zaj.some(z => Math.abs(z[1] - q[1]) < 22 && q[0] < z[0] + z[2] && z[0] < q[0] + +szer); b.classList.toggle('ciasno', zle); if (!zle) zaj.push([q[0], q[1], +szer]);
  });
}
wezl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = EPOKI[pktE].pkt[+b.dataset.j]; if (p[3] === 'proporcje') return panel('skala', 1); karta(p[0], p[2]); const q = poz(p[1], pktE); if (q && Math.hypot(...q) > .2) { S.autor = 0; S.doO = Math.atan2(q[0], q[2]) + .15; S.doP = cl(Math.asin(q[1] / Math.hypot(...q)), -1, 1) * .6 + .12; S.lot = 1; } });
function karta(n, t) { $('karta').hidden = !n; if (n) { $('karta').querySelector('h3').textContent = n; $('karta').querySelector('p').textContent = t; if (innerWidth < 900 && st.panel) panel(null); } }
$('karta').querySelector('.x').onclick = () => karta(null);

// --- sterowanie epoką ---
const suw = $('suw-epoki'); const wart = () => { const e = EPOKI[S.epoka], v = S.suw[S.epoka]; return e.suw.krok ? 'poziom ' + (1 + Math.round(v * e.suw.krok)) : v < .12 ? e.suw.a : v > .88 ? e.suw.b : Math.round(v * 100) + '%'; };
const maluj = x => x.style.setProperty('--f', ((x.value - x.min) / (x.max - x.min) * 100).toFixed(1) + '%');
suw.oninput = () => { S.suw[S.epoka] = +suw.value; maluj(suw); $('suw-v').textContent = wart(); }; const odpal = () => { S.zdarzenie(); if (tempo() < 0) S.q[S.epoka] = EPOKI[S.epoka].zd.czas; dz.impuls(); karta(null); tik(18); }; $('zdarz').onclick = odpal;
const PAR = [['gest', 'Gęstość cząstek', .05, 1, .01, v => Math.round(S.nCz || 0).toLocaleString('pl-PL')], ['amp', 'Amplituda fal', 0, 1, .01, v => Math.round(v * 100) + '%'], ['czest', 'Częstotliwość fal', .5, 8, .1, v => v.toFixed(1).replace('.', ',')], ['nak', 'Liczba nałożonych fal', 1, 5, 1, v => v], ['eks', 'Ekspansja przestrzeni', .4, 2.5, .01, v => v.toFixed(2).replace('.', ',') + '×'], ['drg', 'Drgania cieplne', 0, 1, .01, v => Math.round(v * 100) + '%'], ['jas', 'Intensywność', .2, 2.2, .01, v => Math.round(v * 100) + '%'], ['proc', 'Tempo procesów', 0, 3, .05, v => v == 0 ? 'zatrzymane' : v.toFixed(2).replace('.', ',') + '×']];
const DOM = { ...S.par }, ZAK = { fale: ['Fale', ['amp', 'czest', 'nak']], czastki: ['Cząstki', ['gest', 'drg', 'jas']], czas: ['Przestrzeń', ['eks', 'proc']], prz: ['Przemiany', []] };

// --- panele ---
const TR = {
  opis() { const i = S.epoka, e = EPOKI[i]; return `<h2>${e.n}</h2><p>${e.op}</p><dl id="dane"></dl><h3>Co widzisz</h3><p>${e.wi}</p>${i ? `<h3>Przemiana</h3><p>${e.przOp[0].toUpperCase() + e.przOp.slice(1)}.</p>` : ''}<h3>${e.zd.n}</h3><p>${e.zd.op}</p>`; },
  ster() { if (st.zakl === 'prz') return this.prz(); return `<h2>Sterowanie</h2><div class="zakl" role="tablist">${Object.entries(ZAK).map(([k, [n]]) => `<button role="tab" data-zak="${k}" aria-pressed="${k === st.zakl}">${n}</button>`).join('')}</div><div class="suwaki">${PAR.filter(p => ZAK[st.zakl][1].includes(p[0])).map(([k, n, a, b, s]) => `<label class="sw"><span class="o"><b>${n}</b><output id="o-${k}"></output></span><input id="p-${k}" data-par="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${S.par[k]}"></label>`).join('')}</div><div class="rzad"><button id="p-imp">Wyślij falę</button><button id="p-res">Przywróć</button></div>`; },
  prz() { const i = st.prz = Math.min(N - 2, Math.abs(S.u - S.epoka) > .24 ? Math.floor(S.u) : S.epoka), a = EPOKI[i], b = EPOKI[i + 1], r = S.przem; return `<h2>Sterowanie</h2><div class="zakl" role="tablist">${Object.entries(ZAK).map(([k, [n]]) => `<button role="tab" data-zak="${k}" aria-pressed="${k === 'prz'}">${n}</button>`).join('')}</div><p class="cichy">${a.n} → ${b.n}: ${b.przOp}</p><div class="suwaki"><label class="sw"><span class="o"><b>Przebieg przemiany</b><output id="o-prz"></output></span><input id="p-prz" type="range" min="0" max="1" step=".002" value="0"></label></div><div class="zakl zwarte">${['Auto', ...RODZAJE].map((n, j) => `<button data-rodz="${j - 1}" aria-pressed="${j - 1 === r}">${n}</button>`).join('')}</div><div class="rzad"><button data-graj="-1">Cofnij</button><button data-graj="1" class="glowny">Przemień</button></div>`; },
  tempo() { return `<h2>Tempo czasu</h2><div class="tempa">${[['Do przodu', [.5, 1, 2, 4]], ['Wstecz', [-.5, -1, -2, -4]]].map(([n, v]) => `<span>${n}</span><div class="zakl">${v.map(x => `<button data-tempo="${x}" aria-pressed="${x === st.tempo}">${lp(x)}</button>`).join('')}</div>`).join('')}</div><p class="cichy">Wstecz cofa oś i wszystkie procesy. Szybciej: przytrzymaj Play i przesuń palec w bok.</p>`; },
  epoki() { return `<h2>Epoki</h2><div class="lista">${EPOKI.map((e, i) => `<button data-skok="${i}" aria-current="${i === S.epoka}">${e.n}<small>${opis(i)[0]}</small></button>`).join('')}</div>`; },
  skala() {
    const L = EPOKI.map((e, i) => [e, i]).filter(([e]) => e.jm).sort((a, b) => a[0].jm - b[0].jm); st.L = L; const j = Math.max(0, L.findIndex(([, i]) => i === S.epoka));
    return `<h2>Mikro i makro</h2><label class="sw"><span class="o"><b id="sk-n"></b><output id="sk-o"></output></span><input id="sk" type="range" min="0" max="${L.length - 1}" step="1" value="${j}"></label><h3 id="prop-h">Niewiarygodne proporcje atomu</h3><p>Niech jądro atomu ma rozmiar:</p><div class="zakl siatka">${WZORCE.map((w, i) => `<button data-wz="${i}" aria-pressed="${w === st.wz}">${w.n}</button>`).join('')}</div><canvas id="prop" aria-label="Rysunek proporcji atomu"></canvas><label class="sw"><span class="o"><b>Od jądra do elektronu</b><output id="zb-o"></output></span><input id="zb" type="range" min="0" max="1" step=".005" value="${st.zb}"></label><p id="prop-t"></p><p class="cichy">Średnica protonu: 1,68 fm. Średnica atomu wodoru: 0,24 nm (promień van der Waalsa). Atom nie ma ostrej granicy, więc wynik jest przybliżony.</p>`;
  },
  pomoc() { return `<h2>Pomoc i ustawienia</h2><button id="lewa" class="prze" aria-pressed="${st.lewa}"><span>Przyciski kamery po lewej</span><i></i></button><dl><dt>Obrót</dt><dd>jeden palec lub mysz</dd><dt>Przybliżenie</dt><dd>dwa palce, kółko, + i −</dd><dt>Jednym palcem</dt><dd>dotknij dwa razy, przytrzymaj i przesuń</dd><dt>Tempo i wstecz</dt><dd>przytrzymaj Play i przesuń</dd><dt>Więcej miejsca</dt><dd>zsuń dolny panel</dd><dt>Przesunięcie</dt><dd>dwa palce, prawy przycisk</dd><dt>Fala</dt><dd>dotknij pustej przestrzeni</dd><dt>Klawisze</dt><dd>spacja, strzałki, +, −, E</dd></dl><h3>O aplikacji</h3><p>Chronoverse 3D %WERSJA%. Producent: karlbyte. Inspiracją był film „Photon” Normana Leto z 2017 roku. Aplikacja jest samodzielnym projektem, nie zawiera materiałów z filmu i nie jest z nim powiązana.</p><p class="cichy">Sceny są ilustracją, nie symulacją naukową, a rozmiary często są ściśnięte. Wyjątki: kosmiczna sieć, wiek, temperatura i rozszerzanie przestrzeni są liczone ze wzorów. Obraz Ziemi: NASA. Granice lądów: Natural Earth. Pliki przez three-globe (MIT).</p>`; },
};
function panel(n, dol) {
  $('arkusz').style.transform = '';
  if (n === st.panel && !dol) n = null; st.panel = n; $('arkusz').hidden = !n; document.body.classList.toggle('ark', !!n); document.body.classList.toggle('ark-skala', n === 'skala'); if (n) { $('tresc').innerHTML = TR[n](); $('arkusz').scrollTop = 0; karta(null); }
  for (const k of ['opis', 'ster', 'epoki', 'skala', 'pomoc', 'tempo']) $('b-' + k).setAttribute('aria-expanded', k === n); if (n === 'ster') odczyty(); if (n === 'skala') { skalaRys(); if (dol) $('prop-h').scrollIntoView(); } if (n === 'epoki') $('tresc').querySelector('[aria-current=true]').scrollIntoView({ block: 'center' }); uklad(); opisz(true);
}
for (const k of ['opis', 'ster', 'epoki', 'skala', 'pomoc', 'tempo']) $('b-' + k).onclick = () => panel(k); $('arkusz').querySelector('.x').onclick = () => panel(null);
function odczyty() { for (const [k, , , , , f] of PAR) { const o = $('o-' + k); if (o) { o.textContent = f(S.par[k]); maluj($('p-' + k)); } } }
function skalaRys() { const j = +$('sk').value, [e] = st.L[j]; $('sk-n').textContent = e.n; $('sk-o').textContent = opiszMetry(e.jm); $('zb-o').textContent = Math.round(st.zb * 100) + '%'; maluj($('sk')); maluj($('zb')); rysujProporcje($('prop'), st.wz, st.zb); const c = opiszMetry(chmura(st.wz.d)); $('prop-t').textContent = st.wz.n === 'Głowa ministra' ? `Jądro wielkości głowy ministra oznacza chmurę elektronową o średnicy około ${c}. To mniej więcej Trójmiasto z okolicą. Wszystko pomiędzy wypełnia sama fala elektronu.` : `${st.wz.n} jako jądro oznacza chmurę o średnicy około ${c}, czyli rozmiar ${st.wz.o}.`; }
$('tresc').addEventListener('input', e => { const t = e.target; if (t.id === 'p-prz') { graj(false); S.u = st.prz + .2 + .6 * t.value; if (S.u >= st.prz + .799) S.u = st.prz + 1; if (S.u <= st.prz + .201) S.u = st.prz; st.reczny = 0; maluj(t); $('o-prz').textContent = Math.round(t.value * 100) + '%'; } else if (t.dataset.par) { S.par[t.dataset.par] = +t.value; odczyty(); } else if (t.id === 'zb') { st.zb = +t.value; skalaRys(); } else if (t.id === 'sk') { const i = st.L[+t.value][1]; skalaRys(); skok(i); } });
$('tresc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.skok) { skok(+b.dataset.skok); if (innerWidth < 900) panel(null); } else if (b.dataset.wz) { st.wz = WZORCE[+b.dataset.wz]; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); skalaRys(); } else if (b.dataset.rodz) { S.przem = +b.dataset.rodz; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); tik(6); } else if (b.dataset.graj) { const d = +b.dataset.graj, i = st.prz; if (d > 0 && S.u > i + .9) S.u = i; if (d < 0 && S.u < i + .1) S.u = i + 1; graj(true, d > 0 ? i + 1 : i, d); } else if (b.dataset.zak) { st.zakl = b.dataset.zak; $('tresc').innerHTML = TR.ster(); odczyty(); uklad(); przemiana(); } else if (b.dataset.tempo) { ustTempo(+b.dataset.tempo); tik(8); } else if (b.id === 'lewa') { st.lewa = !st.lewa; sch('lewa', st.lewa ? 1 : 0); lewa(); b.setAttribute('aria-pressed', st.lewa); } else if (b.id === 'p-imp') { S.impuls = [0, 0, 0, 0]; dz.impuls(1.4); } else if (b.id === 'p-res') { Object.assign(S.par, DOM); S.suw[S.epoka] = EPOKI[S.epoka].suw.d; $('tresc').innerHTML = TR.ster(); odczyty(); setTimeout(odczyty, 80); opisz(true); } });
$('b-dzwiek').onclick = () => { const t = !dz.gra; if (dz.wlacz(t)) $('b-dzwiek').setAttribute('aria-pressed', t); };

// --- odczyty ---
let ostE = -1, ostCz = '', ostPrz = -1;
function przemiana() { // w trakcie przejścia pod nazwą epoki widać, co w co się zmienia
  const a = Math.floor(S.u), f = S.u - a, w = f > .26 && f < .74 && a + 1 < N ? a + 1 : 0; if (w !== ostPrz) { ostPrz = w; const x = w ? EPOKI[w] : EPOKI[S.epoka]; $('skrot').textContent = w ? 'Przemiana: ' + x.przOp : x.kr; $('skrot').classList.toggle('prz', !!w); }
  const s = $('p-prz'); if (s && !s.matches(':active')) { const i = st.prz; s.value = cl((S.u - i - .2) / .6, 0, 1); maluj(s); $('o-prz').textContent = Math.round(s.value * 100) + '%'; }
}
function opisz(wym) {
  const t = naLata(S.u, EPOKI), i = S.epoka, e = EPOKI[i], [a, b] = opiszCzas(t); if (a + b !== ostCz) { ostCz = a + b; $('czas').children[0].textContent = a; $('czas').children[1].textContent = b; }
  if (i !== ostE || wym) {
    const zm = i !== ostE; ostE = i; $('nazwa').textContent = e.n; $('skrot').textContent = e.kr; ostPrz = -1; $('suw-n').textContent = e.suw.n; suw.step = e.suw.krok ? 1 / e.suw.krok : .01; suw.value = S.suw[i]; maluj(suw); $('suw-v').textContent = wart(); $('zdarz').lastElementChild.textContent = e.zd.n; if (zm && (st.reczny || st.gra)) tik(4); [...$('tasma').children].forEach((x, j) => x.setAttribute('aria-current', j === i));
    if (zm) { karta(null); if (st.panel === 'opis' || (st.panel === 'ster' && (st.zakl !== 'prz' || Math.abs(S.u - st.prz - .5) > .55))) { $('tresc').innerHTML = TR[st.panel](); odczyty(); } if (st.panel === 'epoki') for (const x of $('tresc').querySelectorAll('[data-skok]')) x.setAttribute('aria-current', +x.dataset.skok === i); if (!document.body.classList.contains('wst')) try { history.replaceState(null, '', '#' + e.id); } catch {} } uklad();
  }
  const d = $('dane'); if (d) { const x = 1 / skalaA(t), n = Math.floor(Math.log10(x)); d.innerHTML = `<dt>Wiek wszechświata</dt><dd>${opiszCzas(Math.min(t, 1.1e9))[0] && (t > 1.1e9 ? (t / 1e9).toFixed(2).replace('.', ',') + ' mld lat' : a)}</dd><dt>Temperatura kosmosu</dt><dd>${opiszTemp(temperatura(t))}</dd><dt>Odległości względem dzisiejszych</dt><dd>${t > DZIS + 1e8 ? (x > 1e-3 ? (1 / x).toFixed(1).replace('.', ',') + ' razy większe' : 'niewyobrażalnie większe') : x < 1.02 ? 'takie same' : x < 1e5 ? Math.round(x < 100 ? x * 10 : x) / (x < 100 ? 10 : 1) + ' razy mniejsze'.replace('.', ',') : t * 3.15e7 < 1e-32 ? 'nie wiadomo' : 'ok. ' + potega(n) + ' razy mniejsze'}</dd><dt>W rocznym kalendarzu kosmosu</dt><dd>${kalendarz(t)}</dd>`.replace(/(\d)\.(\d) razy/, '$1,$2 razy'); }
  const m = $('miarka'); if (e.jm && Math.abs(S.u - i) < .3) { const px = S.d * S.tan[1] * 2 / cv.clientHeight * e.jm, w = okraglo(px * 96); m.style.visibility = ''; m.children[0].style.width = (w / px).toFixed(0) + 'px'; m.children[1].textContent = opiszMetry(w * 1.0001); } else m.style.visibility = 'hidden';
  $('kompas').firstElementChild.style.transform = `rotate(${(S.kam.o * 57.2958).toFixed(1)}deg)`; document.body.classList.toggle('lekko', S.poziom >= 3);
  przemiana(); dz.stroj(S.u, N - 1);
}
function uklad() {
  const h = innerHeight, d = st.dok = $('dok').offsetHeight; document.documentElement.style.setProperty('--dok', d + 'px'); const sz = innerWidth >= 900, ark = !$('arkusz').hidden;
  const dol = h - d - (ark && !sz ? $('arkusz').offsetHeight : 0), gora = sz ? 40 : h < 520 ? 10 : 84, sr = document.body.classList.contains('wst') ? h * .4 : (gora + Math.max(gora + 60, dol)) / 2; S.celPrz = [ark && sz ? 400 / innerWidth : 0, 1 - 2 * sr / h];
}
addEventListener('resize', uklad);
const lewa = () => document.body.classList.toggle('lewa', st.lewa); st.lewa = sch('lewa') === '1'; lewa();
function zwin(t) { document.body.classList.toggle('zwin', t); $('zwin').setAttribute('aria-expanded', !t); uklad(); }
// pociągnięcie uchwytu: dolny panel się zwija, arkusz się zamyka
function ciagnij(el, ruch, koniec) { let y = null, t = 0; el.addEventListener('pointerdown', e => { y = e.clientY; t = 0; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (y !== null) { t = e.clientY - y; ruch(t); } }); const k = e => { if (y === null) return; y = null; koniec(e.type === 'pointerup' ? t : 0); }; el.addEventListener('pointerup', k); el.addEventListener('pointercancel', k); }
ciagnij($('zwin'), () => {}, t => { const c = document.body.classList.contains('zwin'); if (Math.abs(t) < 8) zwin(!c); else zwin(t > 0); tik(8); }); $('zwin').addEventListener('click', e => { if (!e.detail) zwin(!document.body.classList.contains('zwin')); });
ciagnij($('arkusz').querySelector('.uchwyt'), t => { $('arkusz').style.transform = `translateY(${Math.max(0, t)}px)`; }, t => { if (t > 60) panel(null); else $('arkusz').style.transform = ''; });
// przeciąganie suwaka w panelu odsłania scenę
document.addEventListener('pointerdown', e => { const l = e.target.closest?.('#arkusz .sw'); if (l && e.target.dataset.par) { l.classList.add('trzymany'); $('arkusz').classList.add('podglad'); } });
for (const z of ['pointerup', 'pointercancel']) document.addEventListener(z, () => { $('arkusz').classList.remove('podglad'); document.querySelector('.trzymany')?.classList.remove('trzymany'); });
// podczas odtwarzania przyciski po chwili znikają, dotknięcie je przywraca
let ruch = performance.now(), obudz = 0; const kino = t => { if (t !== document.body.classList.contains('kino')) document.body.classList.toggle('kino', t); };
for (const z of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'focusin']) addEventListener(z, e => { ruch = performance.now(); if (document.body.classList.contains('kino')) { kino(false); if (z === 'pointerdown' && e.target === cv) obudz = ruch; } }, { capture: true, passive: true });
addEventListener('keydown', e => { if (e.target.matches('input')) return; const k = e.key; if (k === ' ' && !e.target.closest('button')) { e.preventDefault(); graj(!st.gra); } else if (k === 'ArrowRight') $('t-next').click(); else if (k === 'ArrowLeft') $('t-prev').click(); else if (k === '+' || k === '=') zoom(.8); else if (k === '-') zoom(1.25); else if (k === 'e' || k === 'E') odpal(); else if (k === 'Escape') { panel(null); karta(null); } });

// --- start i pętla ---
graj(false);
const zHash = () => EPOKI.findIndex(e => '#' + e.id === location.hash);
function wejdz(auto) { $('wstep').classList.add('out'); document.body.classList.remove('wst'); setTimeout(() => $('wstep').remove(), 800); uklad(); if (auto) graj(true); }
$('start').onclick = () => wejdz(true); $('swoboda').onclick = () => wejdz(false); document.body.classList.add('wst');
addEventListener('hashchange', () => { const i = zHash(); if (i >= 0 && i !== S.epoka) skok(i); });
let pop = 0;
function klatka(dt) {
  if (st.lot) { st.lot.t += dt / 1.7; const t = cl(st.lot.t, 0, 1), m = t * t * (3 - 2 * t); S.u = st.lot.a + (st.lot.b - st.lot.a) * m; if (t >= 1) { S.u = st.lot.b; st.lot = null; } }
  else if (st.gra) { const k = Math.abs(S.u - S.epoka) * 2; S.u = cl(S.u + dt * (st.cel != null && st.szybko === null ? Math.abs(tempo()) * st.kierP : tempo()) * (.065 + .15 * k), 0, N - 1); if (st.cel != null && (st.kierP > 0 ? S.u >= st.cel : S.u <= st.cel)) { S.u = st.cel; graj(false); } if (st.szybko === null && ((S.u >= N - 1 && st.tempo > 0) || (S.u <= 0 && st.tempo < 0))) graj(false); }
  if (performance.now() - st.reczny > 1400 || st.lot || st.gra) os.scrollLeft = S.u * KROK;
  kino(st.gra && st.szybko === null && !st.panel && $('karta').hidden && performance.now() - ruch > 5000);
  S.krok(dt, tempo()); opisz(); S.rysuj(); punkty();
}
function petla(t) { const ms = t - pop; pop = t; if (!window.CHRONO.stop) { if (S.gl) { klatka(Math.min(.1, ms / 1000)); S.jakosc(ms); } requestAnimationFrame(petla); } }
// przycisk „wstecz” w aplikacji na Androida: zamyka to, co otwarte; false oznacza, że nie było czego
window.chronoWstecz = () => { if (!$('karta').hidden) { karta(null); return true; } if (st.panel) { panel(null); return true; } if (st.gra) { graj(false); return true; } return false; };
document.addEventListener('visibilitychange', () => { if (document.hidden) { graj(false); if (dz.gra) dz.c.suspend(); } else if (dz.gra) dz.c.resume(); });
window.CHRONO = { S, st, id: j => EPOKI[j] && EPOKI[j].id, klatka, skok, panel, stop: /test/.test(location.search) };
const stan = d => {
  if (d && typeof d.u === 'number') { S.u = cl(d.u, 0, N - 1); Object.assign(S.par, d.par || {}); if (Array.isArray(d.suw) && d.suw.length === N) S.suw = d.suw; wejdz(false); } else { const i = zHash(); if (i >= 0) { S.u = i; wejdz(false); } }
  let ok = false; try { ok = S.start(); } catch (x) { console.error(x.message); S.gl = null; ok = false; } if (!ok) { document.body.insertAdjacentHTML('beforeend', '<p id="blad">Ta przeglądarka nie uruchomiła grafiki 3D (WebGL2). Oś czasu, opisy i karta skali działają dalej. Pełny widok zobaczysz w aktualnej przeglądarce Chrome, Edge, Firefox lub Safari.</p>'); setInterval(() => { S.krok(.1, 1); if (st.lot) { S.u = st.lot.b; st.lot = null; } if (st.gra) S.u = cl(S.u + .012 * tempo(), 0, N - 1); if (performance.now() - st.reczny > 1400) os.scrollLeft = S.u * KROK; opisz(); }, 100); }
  S.krok(.001, 1); opisz(true); S.rysuj(); console.log('CHRONO gotowe: ' + (ok ? 'webgl2, hdr=' + S.hdr + ', ' + S.W + 'x' + S.H : 'bez grafiki 3D')); os.scrollLeft = S.u * KROK; if (ok) requestAnimationFrame(petla);
};
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ u: S.u, par: S.par, suw: S.suw })); if (hot && hot.ready) hot.ready(stan); else stan(hot && hot.data);
