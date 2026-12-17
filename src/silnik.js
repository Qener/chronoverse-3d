// Silnik 3D: czysty WebGL2. Rysuje dokładnie jedną scenę naraz; zmiana tematu jest cięciem przez zaciemnienie.
import * as S from './shadery.js';
import { kule } from './kule.js';
import { gwiazda } from './lab.js';
import { gl as sm, ostatni } from './os.js';
import { MODELE, chmura, katy } from './modele.js';
import { TEKSTURY } from './dane.js';
import { RDZEN } from './rdzen.js';
const NMAX = 90000, KUL = 1500, FOV = 45 * Math.PI / 180;
export const POZIOMY = [[2, 90000, 2], [1.6, 70000, 1], [1.25, 50000, 1], [1, 34000, 0], [.75, 20000, 0]];   // gęstość pikseli, cząstki, szczegóły siatek
const EKSP = { 1: .26, 2: .30, 3: .55, 4: .6, 5: .30, 6: .30, 7: .42, 8: .34, 9: .62, 10: .24, 11: .030, 12: .8, 13: .8, 14: .6, 15: .8, 16: .55, 17: .6, 18: .6, 19: .8, 20: .4, 22: .5, 23: .5, 24: .85, 25: .55, 26: .5, 27: .7, 28: .6, 29: .28, 30: .42, 31: .5, 32: .62, 33: .85, 34: .42, 35: .4, 36: .34, 37: .5 };
const KULKOWE = [2, 3, 4, 12, 13, 15, 22, 24, 27, 32, 33], ZIEMIE = [10, 14, 17, 18, 20, 35];
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), mx = (a, b, t) => a + (b - a) * t, mxv = (a, b, t) => a.map((x, i) => mx(x, b[i], t));
export const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function los(z) { return () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Przybliżenie Zeldowicza: pole przesunięć z losowych fal (stałe ziarno) i jego zbieżność
export function ziarna(n) {
  const r = los(2017), a = new Float32Array(n * 8), M = 52, f = [];
  for (let m = 0; m < M; m++) { const k = norm([r() - .5, r() - .5, r() - .5]), q = 1.5 + 6.5 * r(); f.push([k[0] * q, k[1] * q, k[2] * q, r() * 6.283, .34 / Math.pow(q, 1.15), q]); }
  for (let i = 0; i < n; i++) {
    const s = [r(), r(), r(), r()], p = [(s[0] - .5) * 5.6, (s[1] - .5) * 5.6, (s[2] - .5) * 5.6]; let x = 0, y = 0, z = 0, d = 0;
    for (const [kx, ky, kz, h, A, q] of f) { const g = kx * p[0] + ky * p[1] + kz * p[2] + h, c = A * Math.cos(g) / q; x += kx * c; y += ky * c; z += kz * c; d -= A * Math.sin(g) * q; }
    a.set([...s, x, y, z, d], i * 8);
  }
  let v = 0; for (let i = 0; i < n; i++) v += a[i * 8 + 7] ** 2; const k = .9 / Math.sqrt(v / n); for (let i = 0; i < n; i++) for (let j = 4; j < 8; j++) a[i * 8 + j] *= k; return a;
}
export class Silnik {
  constructor(cv) {
    this.cv = cv; this.T = 10; this.faza = 0; this.obr = 0; this.tPokaz = 0; this.q = 1e3; this.x0 = 0; this.par = { noc: false, jakosc: 'auto', ruch: true };
    this.kam = { o: .5, p: .3, z: 1, cel: [0, 0, 0], vo: 0, vp: 0, dz: 1, dc: [0, 0, 0] }; this.zyro = [0, 0]; this.przes = [0, 0]; this.celPrz = [0, 0];
    this.poziom = 1; this.pom = []; this.autor = 1; this.klatki = 0; this.siatki = new Map(); this.programy = new Map(); this.zl = ostatni();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; }); cv.addEventListener('webglcontextrestored', () => { this.poziom = Math.min(4, this.poziom + 1); this.start(); if (this.e) this.przygotuj(this.e); });
  }
  start() {
    const g = this.gl = this.cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) return false;
    this.hdr = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float'); this.rown = g.getExtension('KHR_parallel_shader_compile'); this.programy.clear(); this.siatki.clear(); this.tex = {}; this.bufy = null; this.W = 0; this.texP = null; this.pusta = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.pusta); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
    const pr = (v, f) => this.skoncz(this.zacznij(v, f)); this.pr = { tlo: pr(S.PELNY_VS, S.TLO_FS), sf: pr(S.KULA_VS, S.KULA_FS), ter: null, roz: pr(S.PELNY_VS, S.ROZM_FS), kon: pr(S.PELNY_VS, S.KONIEC_FS) };
    const buf = (d, t = g.ARRAY_BUFFER, u = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, u); return b; }, at = (i, n, s, o) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, s, o); };
    this.vP = g.createVertexArray(); g.bindVertexArray(this.vP); buf(this.zia ||= ziarna(NMAX)); at(0, 4, 32, 0); at(1, 4, 32, 16); this.bO = buf(new Float32Array(NMAX * 4), g.ARRAY_BUFFER, g.DYNAMIC_DRAW); at(2, 4, 0, 0); this.stanO = -1;
    this.vQ = g.createVertexArray(); g.bindVertexArray(this.vQ); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); at(0, 2, 0, 0); g.bindVertexArray(null); return true;
  }
  // Kompilacja w dwóch krokach: zacznij() nie blokuje, skoncz() czeka na wynik i sprawdza błędy.
  zacznij(v, f) { const g = this.gl, p = g.createProgram(), sh = [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].map(([t, s]) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; }); g.linkProgram(p); return { p, sh }; }
  skoncz(o) {
    if (o.u) return o; const g = this.gl, { p, sh } = o; if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error('Shader: ' + (g.getProgramInfoLog(p) || '') + sh.map(x => g.getShaderInfoLog(x)).join(' '));
    o.u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); o.u[a.name.replace('[0]', '')] = g.getUniformLocation(p, a.name); } sh.forEach(x => g.deleteShader(x)); return o;
  }
  program(k, v, f) { let o = this.programy.get(k); if (o) { this.programy.delete(k); this.programy.set(k, o); return o; } o = this.zacznij(v(), f); this.programy.set(k, o); while (this.programy.size > 12) { const [s, x] = this.programy.entries().next().value; this.gl.deleteProgram(x.p); this.programy.delete(s); } return o; }
  prPkt(n) { return this.program('p' + n, () => S.PUNKTY_VS(n), S.PUNKTY_FS); } prKul(n) { return this.program('k' + n, () => S.KULKI_VS(n), S.KULKI_FS); }
  prSia() { return this.program('siatka', () => S.SIATKA_VS, S.SIATKA_FS); } prTer() { return this.program('teren', () => S.TEREN_VS, S.TEREN_FS); }
  tekstury() { // dopiero gdy potrzebna jest Ziemia
    if (this.texP) return this.texP; const g = this.gl; return this.texP = Promise.all(Object.entries(TEKSTURY).map(([n, src]) => new Promise(ok => { const t = this.tex[n] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); const im = new Image(); im.onerror = ok; im.onload = () => { if (this.gl !== g) return ok(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); ok(); }; im.src = src; })));
  }
  model(n, q) { // liczenie siatki w tle (Worker), z zapasowym liczeniem na miejscu
    const k = n + q; if (this.wTle?.[k]) return this.wTle[k]; this.wTle ||= {};
    const p = new Promise(ok => { const tu = () => ok(MODELE[n](q)); if (this.rob === undefined) try { this.rob = new Worker(URL.createObjectURL(new Blob([RDZEN + ';onmessage=e=>{const m=M_modele.MODELE[e.data.n](e.data.q);postMessage({id:e.data.id,m},[m.v.buffer,m.ix.buffer])}'], { type: 'text/javascript' }))); this.czek = new Map(); this.rob.onmessage = e => { this.czek.get(e.data.id)?.(e.data.m); this.czek.delete(e.data.id); }; this.rob.onerror = () => { this.rob = null; for (const f of this.czek.values()) f(null); this.czek.clear(); }; } catch { this.rob = null; } if (!this.rob) return tu(); const id = k + Math.random(); this.czek.set(id, m => m ? ok(m) : tu()); this.rob.postMessage({ id, n, q }); }); this.wTle[k] = p; p.finally(() => { delete this.wTle[k]; }); return p;
  }
  async siatka(n) { const q = POZIOMY[this.poziom][2], k = n + q; if (this.siatki.has(k)) { const o = this.siatki.get(k); this.siatki.delete(k); this.siatki.set(k, o); return o; } const g0 = this.gl, m = await (this.opoznij ? this.opoznij(n).then(() => this.model(n, q)) : this.model(n, q)), g = this.gl; if (!g || g !== g0) return null; if (this.siatki.has(k)) return this.siatki.get(k);
    const v = g.createVertexArray(); g.bindVertexArray(v); const b = [g.createBuffer(), g.createBuffer()]; g.bindBuffer(g.ARRAY_BUFFER, b[0]); g.bufferData(g.ARRAY_BUFFER, m.v, g.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 4, 40]].forEach(([i, c, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, c, g.FLOAT, false, 56, o); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b[1]); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.ix, g.STATIC_DRAW); g.bindVertexArray(null); const o = { v, b, n: m.ix.length, naz: n }; this.siatki.set(k, o);
    while (this.siatki.size > 3) { const [s, x] = this.siatki.entries().next().value; g.deleteVertexArray(x.v); x.b.forEach(y => g.deleteBuffer(y)); this.siatki.delete(s); } return o;
  }
  // Przygotowanie sceny. Liczy się tylko ostatnie żądanie: spóźnione wyniki nie trafiają na ekran.
  async przygotuj(e, wTle) {
    if (!this.gl) return false; const z = wTle ? 0 : this.zl.zacznij(); if (!wTle) { this.e = e; this.gotowe = false; } this.prPkt(e.nr); if (KULKOWE.includes(e.nr)) this.prKul(e.nr); if (e.ter) { this.prTer(); this.terenSiatka(); } if (ZIEMIE.includes(e.nr)) { const t = this.tekstury(); if (!wTle) await t; } let s = null; if (e.siatka) { this.prSia(); s = await this.siatka(e.siatka); }
    if (wTle || !this.zl.przyjmij(z)) return false; this.sia = s; this.gotowe = true; this.gotoweId = e.id; return true;
  }
  terenSiatka() { if (this.vT) return; const g = this.gl, R = 130, A = 220, v = [], ix = []; for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { v.push(i / R, j / A); if (i < R && j < A) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } } this.vT = g.createVertexArray(); g.bindVertexArray(this.vT); let b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); b = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW); this.nT = ix.length; g.bindVertexArray(null); }
  wodor(st) { if (this.stanO === st) return; this.stanO = st; const g = this.gl; this.chm ||= {}; const d = this.chm[st] ||= chmura(st, NMAX >> 1); const p = new Float32Array(NMAX * 4); p.set(d); p.set(d, d.length); g.bindBuffer(g.ARRAY_BUFFER, this.bO); g.bufferSubData(g.ARRAY_BUFFER, 0, p); }
  cel(w, h, gleb) {
    const g = this.gl, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (this.hdr) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); let d;
    if (gleb) { d = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, d); }
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE && this.hdr) { this.hdr = false; return this.cel(w, h, gleb); } return { f, t, d, w, h };
  }
  rozmiar() {
    const g = this.gl, d = Math.min(window.devicePixelRatio || 1, POZIOMY[this.poziom][0]), w = Math.max(2, Math.round(this.cv.clientWidth * d)), h = Math.max(2, Math.round(this.cv.clientHeight * d)); if (w === this.W && h === this.H) return; this.W = w; this.H = h; this.cv.width = w; this.cv.height = h;
    for (const b of this.bufy || []) { g.deleteTexture(b.t); g.deleteFramebuffer(b.f); if (b.d) g.deleteRenderbuffer(b.d); } const q = [Math.max(2, w >> 2), Math.max(2, h >> 2)]; this.bufy = [this.cel(w, h, 1), this.cel(...q), this.cel(...q)];
  }
  ustawJakosc(j) { this.par.jakosc = j; this.pom = []; this.zbite = 0; const p = j === 'wysoki' ? 0 : j === 'oszczedny' ? 3 : 1; if (p !== this.poziom) { this.poziom = p; this.W = 0; return true; } return false; }
  mierz(ms) { // tryb Auto: obniża jakość, gdy klatki są za długie; podnosi najwyżej raz, żeby nie przełączać w kółko
    if (this.par.jakosc !== 'auto' || ms > 3000 || this.staly) return; this.pom.push(ms); this.suma = (this.suma || 0) + ms; if (this.pom.length < 60 && !(this.suma > 2500 && this.pom.length > 3)) return; this.suma = 0; const m = this.pom.sort((a, b) => a - b)[this.pom.length >> 1]; this.pom = []; if (m > 30 && this.poziom < 4) { this.poziom++; this.W = 0; this.zbite = 1; } else if (m < 11 && this.poziom > 1 && !this.zbite) { this.poziom--; this.W = 0; }
  }
  wejdz(e, natychm) { // ustawienie kamery na początku sceny
    const k = this.kam, c = e.kam; k.dz = 1; k.dc = [0, 0, 0]; k.vo = k.vp = 0; this.doO = c[0]; this.doP = c[1]; k.o = c[0] + (this.par.ruch && !natychm ? -.35 : 0); k.p = c[1]; k.z = this.par.ruch && !natychm ? 1.12 : 1; k.cel = [0, 0, 0]; this.lot = 0; this.autor = this.par.ruch ? 1 : 0; this.ruszona = false; this.scenaK = e;
  }
  migawka() { const k = this.kam; return { o: k.o, p: k.p, dz: k.dz, dc: [...k.dc], q: this.q, ruszona: this.ruszona }; }
  przywroc(m) { const k = this.kam; Object.assign(k, { o: m.o, p: m.p, dz: m.dz, z: m.dz, dc: [...m.dc], cel: [...m.dc], vo: 0, vp: 0 }); this.q = m.q; this.ruszona = m.ruszona; this.lot = 0; this.autor = 0; }
  krok(dt, tempo, w) {
    const k = this.kam, e = w.e, r = this.par.ruch ? 1 : .0; this.tPokaz += dt; this.T += dt * tempo * r; this.faza += dt * tempo * r * (e.nr === 1 ? .55 : e.nr === 30 ? 1 : .3); if (e.nr === 26) this.obr += dt * tempo * r * (.08 + 1.1 * w.S);
    if (this.q < 900) { this.q += dt * Math.abs(tempo); const max = (e.akcja?.czas || 14) + .5; if (this.q > max) this.q = e.trzym ? Math.min(this.q, 59) : 1e3; } this.x0 += ((w.op || 0) - this.x0) * (1 - Math.exp(-dt * 4));
    const a = 1 - Math.exp(-dt * 3.2); if (this.lot) { let d = (this.doO - k.o) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; k.o += d * a; k.p += (this.doP - k.p) * a; if (Math.abs(d) < .004) this.lot = 0; } else { k.o += k.vo * dt; k.p += k.vp * dt; if (this.autor && !this.trzyma) k.o += dt * .030 * tempo; }
    const h = Math.exp(-dt * 4); k.vo *= h; k.vp *= h; k.z *= Math.pow(k.dz / k.z, 1 - Math.exp(-dt * (this.ruszona ? 8 : 1.6))); k.cel = mxv(k.cel, k.dc, 1 - Math.exp(-dt * 7)); this.przes = mxv(this.przes, this.celPrz, 1 - Math.exp(-dt * 7)); k.p = cl(k.p, e.minP ?? -1.45, 1.45); this.macierze(e);
  }
  wycentruj() { const e = this.scenaK, k = this.kam; k.dz = 1; k.dc = [0, 0, 0]; this.doO = e.kam[0]; this.doP = e.kam[1]; this.lot = 1; this.ruszona = false; this.autor = this.par.ruch ? 1 : 0; this.zyro = [0, 0]; }
  granice() { const e = this.scenaK.kam, b = this.bazaD(this.scenaK); this.kam.dz = cl(this.kam.dz, e[3] / b, e[4] * (b / e[2]) / b); }
  bazaD(e) { const H = Math.max(1, this.cv.clientHeight), [fw, fh] = this.wolne || [this.cv.clientWidth, H]; return e.kam[2] * (e.ter || e.siatka === 'ocean' ? 1 : Math.max(1, (e.slon || ZIEMIE.includes(e.nr) ? .76 : .92) / (fw / H), .62 / (fh / H))); }
  macierze(e) {
    const k = this.kam, as = this.cv.clientWidth / Math.max(1, this.cv.clientHeight); this.d = this.bazaD(e) * k.z; const p = cl(k.p + this.zyro[1], e.minP ?? -1.5, 1.5), o = k.o + this.zyro[0], c = Math.cos(p), w = [c * Math.sin(o), Math.sin(p), c * Math.cos(o)], E = this.oko = w.map((x, i) => x * this.d + k.cel[i]), r = this.pr3 = norm(cross([0, 1, 0], w)), up = this.gr3 = cross(w, r);
    const V = this.V = [r[0], up[0], w[0], 0, r[1], up[1], w[1], 0, r[2], up[2], w[2], 0, -dot(r, E), -dot(up, E), -dot(w, E), 1], t = 1 / Math.tan(FOV / 2), N = .03, F = 80; this.tan = [as / t, 1 / t]; const z = this.zz = [-(F + N) / (F - N), -2 * F * N / (F - N)], P = [t / as, 0, 0, 0, 0, t, 0, 0, -this.przes[0], -this.przes[1], z[0], -1, 0, 0, z[1], 0], M = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let q = 0; q < 4; q++) s += P[q * 4 + j] * V[i * 4 + q]; M[i * 4 + j] = s; } this.VP = M; this.os = w;
  }
  rzut(p) { const M = this.VP, q = [0, 1, 3].map(j => M[j] * p[0] + M[4 + j] * p[1] + M[8 + j] * p[2] + M[12 + j]); return [(q[0] / q[2] * .5 + .5) * this.cv.clientWidth, (.5 - q[1] / q[2] * .5) * this.cv.clientHeight, q[2]]; }
  promien(x, y) { const X = (x / this.cv.clientWidth * 2 - 1 - this.przes[0]) * this.tan[0], Y = (1 - y / this.cv.clientHeight * 2 - this.przes[1]) * this.tan[1]; return norm([0, 1, 2].map(i => this.pr3[i] * X + this.gr3[i] * Y - this.os[i])); }
  traf(x, y) { const r = this.promien(x, y); let naj = null; for (const o of this.obiekty || []) { if (o.rodz === 4) continue; const oc = this.oko.map((v, i) => v - o.p[i]), b = dot(oc, r), R = Math.max(o.r, .07), D = b * b - dot(oc, oc) + R * R; if (D > 0 && -b - Math.sqrt(D) > 0) { const t = -b - Math.sqrt(D); if (!naj || t < naj.t) naj = { t, o, p: this.oko.map((v, i) => v + r[i] * t) }; } } return naj; }
  slonce(e, S) { if (e.id === 'dzis') { const h = .33 - 1.35 + S * 3.5; return [Math.sin(h), .28, Math.cos(h)]; } return e.slon || [.6, .45, .6]; }
  rysuj(w) {
    const g = this.gl; if (!g || !this.VP) return; const e = w.e, n = e.nr; this.rozmiar(); this.klatki++; const pr = this.pr, [B0, B1, B2] = this.bufy, T = this.T, px = this.H / (2 * Math.tan(FOV / 2));
    const on = (p, o) => { g.useProgram(p.p); for (const k in o) { const l = p.u[k]; if (!l) continue; const v = o[k]; if (v.length === 16) g.uniformMatrix4fv(l, false, v); else if (v.length === 9) g.uniformMatrix3fv(l, false, v); else if (k === 'uKat') g.uniform1fv(l, v); else if (v.length) g['uniform' + v.length + 'fv'](l, v); else if (k === 'uRodz' || k[0] === 't') g.uniform1i(l, v); else g.uniform1f(l, v); } };
    const gotowa = this.gotoweId === e.id && this.gotowe, cie = Math.max(w.ciemno, gotowa ? 0 : 1); this.jasn = this.jasn === undefined ? 1 - cie : this.jasn + ((1 - cie) - this.jasn) * (1 - cie > this.jasn ? .14 : .5); let G = e.g, D = e.d; if (e.gor) { const z = 1 - w.S; G = mxv(G, [.30, .15, .07], z * .9); D = mxv(D, [.20, .085, .035], z * .9); }
    g.bindFramebuffer(g.FRAMEBUFFER, B0.f); g.viewport(0, 0, this.W, this.H); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.bindVertexArray(this.vQ); g.depthMask(false);
    on(pr.tlo, { uKam: [...this.pr3, ...this.gr3, ...this.os], uTan: this.tan, uPrz: this.przes, uG: G, uD: D, uTl: e.tl, uT: T }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    if (gotowa) {
      const sl = norm(this.slonce(e, w.S)); if (e.ter) { g.depthMask(true); g.bindVertexArray(this.vT); on(this.skoncz(this.prTer()), { uVP: this.VP, uE: this.oko, uD: D, uW: 1, uT: T, uZ1: 0, uLas: n === 23 ? 1 : 0 }); g.drawElements(g.TRIANGLES, this.nT, g.UNSIGNED_SHORT, 0); }
      if (this.sia && e.siatka === this.sia.naz) { g.depthMask(true); g.bindVertexArray(this.sia.v); on(this.skoncz(this.prSia()), { uVP: this.VP, uT: T, uS: w.S, uSk: n === 19 ? mx(.6934, 1, w.S) : 1, uKat: katy(this.obr), uE: this.oko, uD: D, uSl: n === 23 ? [-.5, .75, .35] : n === 11 ? [-.6, .55, .35] : n === 16 ? [.25, .95, .25] : [-.45, .7, .6], uW: 1, uMgla: n === 23 ? .016 : n === 11 ? .011 : n === 16 ? .020 : 0, uWoda: n === 16 ? 1 : 0 }); g.drawElements(g.TRIANGLES, this.sia.n, g.UNSIGNED_INT, 0); }
      g.bindVertexArray(this.vQ); const dl = o => Math.hypot(...o.p.map((v, i) => v - this.oko[i])); this.obiekty = kule(n, .45, w.S, this.q, T).sort((x, y) => (x.rodz === 4) - (y.rodz === 4) || dl(y) - dl(x));
      const kulkiT = () => { if (!KULKOWE.includes(n)) return; g.depthMask(true); g.bindVertexArray(this.vQ); on(this.skoncz(this.prKul(n)), { ...wsp, uV: this.V, uR3: this.pr3, uU3: this.gr3, uZ: this.zz, uJas: 1 }); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, KUL); }, gw = n === 37 ? gwiazda(w.S > .5, this.q) : null, wsp = { uVP: this.VP, uT: T, uK: .45, uS: w.S, uQ: this.q, uFaza: this.faza, uObr: this.obr, uX: [gw ? +(w.S > .5) : this.x0, gw ? gw.otoczka : 0, 0, 0] };
      const maB = this.obiekty.some(o => o.rodz === 4); if (maB) kulkiT(); g.depthMask(true);
      if (this.obiekty.length) ['ziemia', 'lady', 'noc'].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, ZIEMIE.includes(n) && this.tex[t] || this.pusta); });
      for (const o of this.obiekty) { const pxr = o.r * px / Math.max(.15, dl(o) - o.r * .9); g.depthMask(o.rodz !== 4); on(pr.sf, { uVP: this.VP, uP: o.p, uE: this.oko, uR: o.r, uH: o.rodz === 1 ? 2.9 : o.rodz === 0 ? 1.22 : 1.06, uR3: this.pr3, uU3: this.gr3, uSl: o.sl || sl, uKol: o.kol, uT: T, uW: 1, uLod: Math.max(0, Math.log2(2048 / (6.283 * pxr)) - .3), uRodz: o.rodz, uZm: o.zm || [0, 0, 0, 0], uLad: o.lad || [0, 0, 0], uNoc: o.noc || 0, uPyl: o.pyl || 0, tZ: 0, tL: 1, tN: 2 }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
      if (!maB) kulkiT(); if (n === 5) this.wodor(Math.round(w.S * 3));
      const N = POZIOMY[this.poziom][1]; this.nCz = N; g.depthMask(false); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(this.vP); on(this.skoncz(this.prPkt(n)), { ...wsp, uPx: px, uJas: (EKSP[n] || .6) * Math.pow(62000 / N, .6) }); g.drawArrays(g.POINTS, 0, N);
    }
    g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.bindVertexArray(this.vQ); g.activeTexture(g.TEXTURE0); const fs = (c, p, t, o) => { g.bindFramebuffer(g.FRAMEBUFFER, c ? c.f : null); g.viewport(0, 0, c ? c.w : this.W, c ? c.h : this.H); g.bindTexture(g.TEXTURE_2D, t); on(p, o); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    fs(B1, pr.roz, B0.t, { tA: 0, uPr: 1, uKr: [1.5 / this.W, 1.5 / this.H] }); for (const r of this.poziom > 2 ? [1.8] : [1, 2.6]) { fs(B2, pr.roz, B1.t, { tA: 0, uPr: 0, uKr: [r / B1.w, 0] }); fs(B1, pr.roz, B2.t, { tA: 0, uPr: 0, uKr: [0, r / B1.h] }); }
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B1.t); g.activeTexture(g.TEXTURE0); fs(null, pr.kon, B0.t, { tA: 0, tB: 1, uT: this.tPokaz % 10, uBl: this.par.noc ? .22 : .55, uJa: (this.par.noc ? .62 : 1) * this.jasn });
  }
}
