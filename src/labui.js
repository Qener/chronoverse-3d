// Laboratorium: pracuje na własnym stanie. Niczego nie zapisuje w podróży.
import { DOSW, ZNACZNIKI, ETAPY, odleglosci, gwiazda } from './lab.js';
import { scena } from './katalog.js';
import { ik } from './panele.js';
const l2 = x => (Math.round(x * 100) / 100).toLocaleString('pl-PL');
const CZAS = { ekspansja: 0, gwiazda: 20, galaktyki: 15 };
const domyslny = id => ({ id, obs: 0, skala: 1, masywna: 0, zderzenie: 0, gra: id !== 'ekspansja', q: 0, byly: {} });
export class Lab {
  constructor(A, el) { this.A = A; this.el = el; this.s = null; el.addEventListener('click', e => this.klik(e)); el.addEventListener('input', e => this.wejscie(e)); }
  otworz(id) { this.s = domyslny(id); if (!this.A.zap.ust.ruch) this.s.gra = false; this.A.S.q = 0; this.rysuj(); }
  zamknij() { this.s = null; this.el.innerHTML = ''; }
  widok() { const s = this.s, d = DOSW.find(x => x.id === s.id); return { e: scena(d.scena), S: s.id === 'ekspansja' ? s.skala - 1 : s.id === 'gwiazda' ? s.masywna : s.zderzenie, op: s.obs, ciemno: 0 }; }
  krok(S) { const s = this.s, c = CZAS[s.id]; if (!c) return; S.q = Math.min(S.q, c); s.q = S.q; if (s.gra && S.q >= c) { s.gra = false; s.byly[s.id === 'gwiazda' ? s.masywna : s.zderzenie] = 1; this.rysuj(); } const i = this.el.querySelector('#lab-os'); if (i && document.activeElement !== i) { i.value = S.q; i.style.setProperty('--f', S.q / c * 100 + '%'); } this.etap(); }
  etap() { if (this.s.id !== 'gwiazda') return; const g = gwiazda(!!this.s.masywna, this.A.S.q); if (g.i === this.et) return; this.et = g.i; this.el.querySelectorAll('.etapy li').forEach((x, j) => x.classList.toggle('tu', j === g.i)); this.el.querySelector('#lab-et').textContent = g.etap; }
  rysuj() {
    const s = this.s, d = DOSW.find(x => x.id === s.id), c = CZAS[s.id], seg = (k, op, w) => `<div class="seg" role="group">${op.map((n, j) => `<button data-${k}="${j}" aria-pressed="${j === w}">${n}</button>`).join('')}</div>`; let st = '', wy = '';
    if (s.id === 'ekspansja') { st = `<p class="cicho">Obserwator</p>${seg('obs', ZNACZNIKI.slice(0, 2).map(x => 'Znacznik ' + x[0]), s.obs)}<label class="suwak">Współczynnik skali<output id="lab-sk">${l2(s.skala)}</output><input type="range" id="lab-skala" min="1" max="2" step="0.01" value="${s.skala}" style="--f:${(s.skala - 1) * 100}%"></label>`; wy = this.tabela(); }
    if (s.id === 'gwiazda') { st = seg('mas', ['Podobna do Słońca', 'Masywna'], s.masywna); wy = `<p>Etap: <b id="lab-et"></b></p><ol class="etapy">${ETAPY[s.masywna].map(x => `<li>${x}</li>`).join('')}</ol>`; }
    if (s.id === 'galaktyki') { st = seg('zd', ['Minięcie', 'Zderzenie'], s.zderzenie); wy = `<p>${s.byly[s.zderzenie] ? s.zderzenie ? 'W tym przebiegu galaktyki połączyły się w jedną.' : 'W tym przebiegu galaktyki minęły się i oddaliły.' : 'Obejrzyj przebieg do końca.'}</p>`; }
    const oba = s.id === 'ekspansja' ? s.byly.a && s.byly.b : s.byly[0] && s.byly[1], otw = new Set([...this.el.querySelectorAll('details[open]')].map(x => x.dataset.d)), prz = this.el.querySelector('.przew')?.scrollTop || 0;
    this.el.innerHTML = `<div class="przew"><p class="cicho">Laboratorium • ${d.rodzaj}</p><select id="lab-wyb" aria-label="Doświadczenie">${DOSW.map(x => `<option value="${x.id}"${x === d ? ' selected' : ''}>${x.n}</option>`).join('')}</select>
<p class="cicho">Przewidywanie: ${d.przew}</p>${st}${c ? `<label class="suwak">Przebieg pokazu<output>początek – koniec</output><input type="range" id="lab-os" min="0" max="${c}" step="0.1" value="${s.q}" style="--f:${s.q / c * 100}%"></label>` : ''}<div class="wynik" aria-live="polite">${wy}${oba ? `<p><b>Wniosek.</b> ${d.wyj}</p>` : ''}</div>
<details data-d="w"><summary>Wyjaśnienie</summary><p>${d.wyj}</p></details><details data-d="g"><summary>Granice modelu</summary><p>${d.gran}</p></details></div>
<div class="dol">${c ? `<button class="glowny" data-graj="1">${s.gra ? 'Pauza' : s.q >= c ? 'Powtórz' : 'Odtwórz'}</button>` : ''}<button data-reset="1">Przywróć</button><button data-koniec="1">Zakończ</button></div>`;
    for (const x of this.el.querySelectorAll('details')) x.open = otw.has(x.dataset.d); this.el.querySelector('.przew').scrollTop = prz; this.et = -1; this.etap(); this.A.zmierz();
  }
  tabela() { const s = this.s; return `<table><thead><tr><th>Od ${ZNACZNIKI[s.obs][0]} do</th><th>na początku</th><th>teraz</th><th>iloraz</th></tr></thead><tbody>${odleglosci(s.obs, s.skala).map(x => `<tr><td>${x.n}</td><td>${Math.round(x.d0)}</td><td>${Math.round(x.d)}</td><td>${l2(x.iloraz)}</td></tr>`).join('')}</tbody></table><p class="cicho">Odległości w umownych jednostkach.</p>`; }
  wejscie(e) { const s = this.s, S = this.A.S; if (e.target.id === 'lab-skala') { s.skala = +e.target.value; e.target.style.setProperty('--f', (s.skala - 1) * 100 + '%'); this.el.querySelector('#lab-sk').textContent = l2(s.skala); if (s.skala > 1.3) s.byly[s.obs ? 'b' : 'a'] = 1; this.el.querySelector('.wynik').innerHTML = this.tabela() + (s.byly.a && s.byly.b ? `<p><b>Wniosek.</b> ${DOSW[0].wyj}</p>` : ''); } if (e.target.id === 'lab-os') { s.gra = false; S.q = s.q = +e.target.value; e.target.style.setProperty('--f', S.q / CZAS[s.id] * 100 + '%'); const b = this.el.querySelector('[data-graj]'); if (b) b.textContent = 'Odtwórz'; this.etap(); } if (e.target.id === 'lab-wyb') this.otworz(e.target.value); }
  klik(e) {
    const b = e.target.closest('button'); if (!b) return; const s = this.s, d = b.dataset, S = this.A.S, zn = () => { S.q = s.q = 0; s.gra = true; }; this.A.tik(6);
    if (d.koniec) return this.A.labKoniec(); if (d.reset) { this.otworz(s.id); S.wycentruj(); return; } if (d.graj) { if (s.gra) s.gra = false; else { if (S.q >= CZAS[s.id]) S.q = s.q = 0; s.gra = true; } } else if (d.obs) { s.obs = +d.obs; if (s.skala > 1.3) s.byly[s.obs ? 'b' : 'a'] = 1; } else if (d.mas) { s.masywna = +d.mas; zn(); } else if (d.zd) { s.zderzenie = +d.zd; zn(); } else return; this.rysuj();
  }
}
