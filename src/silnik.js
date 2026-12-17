// Silnik 3D: czysty WebGL2, bez bibliotek. Cząstki i kulki liczone są w całości na karcie graficznej.
import * as S from './shadery.js';
import { EPOKI, kule } from './epoki.js';
import { TEKSTURY } from './dane.js';
const NMAX = 90000, KUL = 1500, FOV = 45 * Math.PI / 180;
const POZIOMY = [[2, 90000], [1.6, 70000], [1.25, 50000], [1, 34000], [.75, 20000]];
// ekspozycja poszczególnych epok
const EKSP = [.40, .7, .17, 1, 1, .26, .42, .6, .34, .75, .24, .014, 1, .9, .6, .34, .75, .6, .6, .5, .4, .8, .55, .85, .9, .55, .75, .75, .6, .30, .45, .5];
const KULKOWE = [2, 3, 4, 12, 13, 16, 21, 22, 24, 26, 27];
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const gl_ = (x, a, b) => { const y = cl((x - a) / (b - a), 0, 1); return y * y * (3 - 2 * y); };
const mx = (a, b, t) => a + (b - a) * t;
const mxv = (a, b, t) => a.map((x, i) => mx(x, b[i], t));
export const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Dane dla przybliżenia Zeldowicza: pole przesunięć z losowych fal i jego zbieżność (gęstość)
function los(z) { return () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function ziarna(n) {
  const r = los(2017), a = new Float32Array(n * 8), M = 52, f = [];
  for (let m = 0; m < M; m++) { const k = norm([r() - .5, r() - .5, r() - .5]), q = 1.5 + 6.5 * r(); f.push([k[0] * q, k[1] * q, k[2] * q, r() * 6.283, .34 / Math.pow(q, 1.15), q]); }
  for (let i = 0; i < n; i++) {
    const s = [r(), r(), r(), r()], p = [(s[0] - .5) * 5.6, (s[1] - .5) * 5.6, (s[2] - .5) * 5.6]; let x = 0, y = 0, z = 0, d = 0;
    for (const [kx, ky, kz, h, A, q] of f) { const g = kx * p[0] + ky * p[1] + kz * p[2] + h, c = A * Math.cos(g) / q; x += kx * c; y += ky * c; z += kz * c; d -= A * Math.sin(g) * q; }
    a.set([...s, x, y, z, d], i * 8);
  }
  // ujednolicenie: przy wzroście D = 1 typowe zagęszczenie wynosi 1
  let v = 0; for (let i = 0; i < n; i++) v += a[i * 8 + 7] ** 2; const k = .9 / Math.sqrt(v / n); for (let i = 0; i < n; i++) for (let j = 4; j < 8; j++) a[i * 8 + j] *= k;
  return a;
}
export class Silnik {
  constructor(cv) {
    this.cv = cv; this.u = 0; this.T = 10; this.faza = 0; this.obr = 0; this.przem = -1; this.tPokaz = 0;
    this.par = { gest: .8, amp: .35, czest: 3, nak: 2, eks: 1, drg: 0, jas: 1, proc: 1 };
    this.suw = EPOKI.map(e => e.suw.d); this.q = EPOKI.map(() => 1e3); this.impuls = [0, 0, 0, 99];
    this.kam = { o: .5, p: .4, z: 1, cel: [0, 0, 0], vo: 0, vp: 0, dz: 1, dc: [0, 0, 0] }; this.przes = [0, 0]; this.celPrz = [0, 0];
    this.poziom = 1; this.pom = []; this.staly = 0; this.ostatni = -1; this.autor = 1;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; });
    cv.addEventListener('webglcontextrestored', () => { this.poziom = Math.min(4, this.poziom + 1); this.start(); });
  }
  start() {
    const g = this.gl = this.cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!this.zrzut });
    if (!g) return false;
    this.hdr = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float');
    this.rown = g.getExtension('KHR_parallel_shader_compile'); this.pary = new Map();
    const pr = (v, f) => this.skoncz(this.zacznij(v, f));
    this.pr = { tlo: pr(S.PELNY_VS, S.TLO_FS), sf: pr(S.KULA_VS, S.KULA_FS), ter: pr(S.TEREN_VS, S.TEREN_FS), roz: pr(S.PELNY_VS, S.ROZM_FS), kon: pr(S.PELNY_VS, S.KONIEC_FS) };
    const buf = (d, t = g.ARRAY_BUFFER) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, g.STATIC_DRAW); return b; };
    this.vP = g.createVertexArray(); g.bindVertexArray(this.vP); buf(this.zia ||= ziarna(NMAX)); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 32, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 32, 16);
    this.vQ = g.createVertexArray(); g.bindVertexArray(this.vQ); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const R = 130, A = 220, v = [], ix = []; for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { v.push(i / R, j / A); if (i < R && j < A) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
    this.vT = g.createVertexArray(); g.bindVertexArray(this.vT); buf(new Float32Array(v)); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); buf(new Uint16Array(ix), g.ELEMENT_ARRAY_BUFFER); this.nT = ix.length; g.bindVertexArray(null);
    this.tex = {}; this.gotowe = Promise.all(Object.entries(TEKSTURY).map(([n, src]) => new Promise(ok => {
      const t = this.tex[n] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      const im = new Image(); im.onerror = ok; im.onload = () => { if (this.gl !== g) return ok(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); ok(); }; im.src = src;
    }))); this.W = 0; return true;
  }
  // Kompilacja w dwóch krokach: zacznij() nie blokuje, skoncz() czeka na wynik i sprawdza błędy.
  zacznij(v, f) { const g = this.gl, p = g.createProgram(), sh = [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].map(([t, s]) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; }); g.linkProgram(p); return { p, sh }; }
  skoncz(o) {
    if (o.u) return o; const g = this.gl, { p, sh } = o;
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error('Shader: ' + (g.getProgramInfoLog(p) || '') + sh.map(x => g.getShaderInfoLog(x)).join(' '));
    o.u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); o.u[a.name] = g.getUniformLocation(p, a.name); } sh.forEach(x => g.deleteShader(x)); return o;
  }
  para(a, b) { // programy dla przejścia między dwiema epokami
    const k = a + '-' + b; let o = this.pary.get(k); if (!o) { o = { pkt: this.zacznij(S.PUNKTY_VS(a, b), S.PUNKTY_FS), kul: KULKOWE.includes(a) || KULKOWE.includes(b) ? this.zacznij(S.KULKI_VS(a, b), S.KULKI_FS) : null }; this.pary.set(k, o); } return o;
  }
  naZapas(a, b, n) { // sąsiednie przejścia kompilują się w tle, po jednym, zanim będą potrzebne
    if (this.tPokaz < (this.zapas || 0)) return; this.zapas = this.tPokaz + .25;
    for (const [x, y] of [[b, Math.min(n, b + 1)], [a - 1, a], [b + 1, b + 2]]) { if (x < 0 || y > n || x > n) continue; const p = EPOKI[x].nr, q = EPOKI[y].nr, o = this.pary.get(p + '-' + q); if (!o) { this.para(p, q); return; } if (this.rown && !o.pkt.u && !this.gl.getProgramParameter(o.pkt.p, this.rown.COMPLETION_STATUS_KHR)) return; }
  }
  cel(w, h, gleb) {
    const g = this.gl, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
    if (this.hdr) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); let d;
    if (gleb) { d = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, d); }
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE && this.hdr) { this.hdr = false; return this.cel(w, h, gleb); }
    return { f, t, d, w, h };
  }
  rozmiar() {
    const g = this.gl, d = Math.min(window.devicePixelRatio || 1, POZIOMY[this.poziom][0]), w = Math.max(2, Math.round(this.cv.clientWidth * d)), h = Math.max(2, Math.round(this.cv.clientHeight * d));
    if (w === this.W && h === this.H) return; this.W = w; this.H = h; this.cv.width = w; this.cv.height = h;
    for (const b of this.bufy || []) { g.deleteTexture(b.t); g.deleteFramebuffer(b.f); if (b.d) g.deleteRenderbuffer(b.d); }
    const q = [Math.max(2, w >> 2), Math.max(2, h >> 2)]; this.bufy = [this.cel(w, h, 1), this.cel(...q), this.cel(...q)];
  }
  jakosc(ms) { // dobiera rozdzielczość i liczbę cząstek do możliwości urządzenia
    if (this.staly || ms > 400) return; this.pom.push(ms); if (this.pom.length < 45) return;
    const m = this.pom.sort((a, b) => a - b)[22]; this.pom = []; if (m > 30 && this.poziom < 4) { this.poziom++; this.W = 0; this.zbite = 1; } else if (m < 12 && this.poziom > 1 && !this.zbite) { this.poziom--; this.W = 0; }
  }
  get epoka() { return Math.round(this.u); }
  zdarzenie(i = this.epoka) { this.q[i] = 0; if (EPOKI[i].zd.imp) this.impuls = [0, 0, 0, 0]; }
  // ruch kamery i czasu; dt w sekundach, tempo ze znakiem (ujemne cofa procesy)
  krok(dt, tempo) {
    const k = this.kam, P = this.par; this.T += dt * tempo * P.proc; const i = this.epoka; this.tPokaz += dt;
    this.faza += dt * tempo * P.proc * (.12 + 1.5 * this.suw[1]) * P.eks;
    { const j = EPOKI.findIndex(e => e.nr === 26), q = this.q[j]; this.obr += dt * tempo * P.proc * (.08 + 1.1 * this.suw[j]) * (1 + 3.5 * gl_(q, 0, 2) * (1 - gl_(q, 4, 8))); }
    this.q = this.q.map(q => q > 900 ? q : (q += dt * tempo * Math.max(.25, P.proc), q < 0 || q > 60 ? 1e3 : q));
    this.impuls[3] += dt * Math.max(.3, Math.abs(tempo));
    if (i !== this.ostatni) { const e = EPOKI[i].kam; if (this.ostatni >= 0) { k.dz = 1; k.dc = [0, 0, 0]; } this.doO = e[0]; this.doP = e[1]; this.lot = 1; this.ostatni = i; if (!this.byl) { this.byl = 1; k.o = e[0]; k.p = e[1]; this.lot = 0; } }
    const a = 1 - Math.exp(-dt * 3.2);
    if (this.lot) { let d = (this.doO - k.o) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; k.o += d * a; k.p += (this.doP - k.p) * a; if (Math.abs(d) < .004) this.lot = 0; }
    else { k.o += k.vo * dt; k.p += k.vp * dt; if (this.autor && !this.trzyma) k.o += dt * .035; } const h = Math.exp(-dt * 4); k.vo *= h; k.vp *= h;
    k.z *= Math.pow(k.dz / k.z, 1 - Math.exp(-dt * 8)); k.cel = mxv(k.cel, k.dc, 1 - Math.exp(-dt * 7)); this.przes = mxv(this.przes, this.celPrz, 1 - Math.exp(-dt * 6));
    k.p = cl(k.p, EPOKI[i].minP ?? -1.45, 1.45); this.macierze();
  }
  granice() { const e = EPOKI[this.epoka].kam, b = this.bazaD(this.epoka); this.kam.dz = cl(this.kam.dz, e[3] / b, e[4] * (b / e[2]) / b); }
  bazaD(i) { const e = EPOKI[i], a = this.cv.clientWidth / Math.max(1, this.cv.clientHeight); return e.kam[2] * (e.ter ? 1 : Math.max(1, (e.slon ? .76 : .92) / a)); }
  macierze() {
    const n = EPOKI.length - 1, a = cl(Math.floor(this.u), 0, n), b = Math.min(n, a + 1), f = this.u - a, k = this.kam, as = this.cv.clientWidth / Math.max(1, this.cv.clientHeight);
    const ba = this.bazaD(a), bb = this.bazaD(b); this.d = ba * Math.pow(bb / ba, gl_(f, .25, .75)) * k.z;
    const c = Math.cos(k.p), w = [c * Math.sin(k.o), Math.sin(k.p), c * Math.cos(k.o)], E = this.oko = w.map((x, i) => x * this.d + k.cel[i]), r = this.pr3 = norm(cross([0, 1, 0], w)), up = this.gr3 = cross(w, r);
    const V = this.V = [r[0], up[0], w[0], 0, r[1], up[1], w[1], 0, r[2], up[2], w[2], 0, -dot(r, E), -dot(up, E), -dot(w, E), 1], t = 1 / Math.tan(FOV / 2), N = .03, F = 80; this.tan = [as / t, 1 / t];
    const z = this.zz = [-(F + N) / (F - N), -2 * F * N / (F - N)], P = [t / as, 0, 0, 0, 0, t, 0, 0, -this.przes[0], -this.przes[1], z[0], -1, 0, 0, z[1], 0], M = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let q = 0; q < 4; q++) s += P[q * 4 + j] * V[i * 4 + q]; M[i * 4 + j] = s; } this.VP = M; this.os = w;
  }
  rzut(p) { const M = this.VP, q = [0, 1, 3].map(j => M[j] * p[0] + M[4 + j] * p[1] + M[8 + j] * p[2] + M[12 + j]); return [(q[0] / q[2] * .5 + .5) * this.cv.clientWidth, (.5 - q[1] / q[2] * .5) * this.cv.clientHeight, q[2]]; }
  promien(x, y) { const X = (x / this.cv.clientWidth * 2 - 1 - this.przes[0]) * this.tan[0], Y = (1 - y / this.cv.clientHeight * 2 - this.przes[1]) * this.tan[1]; return norm([0, 1, 2].map(i => this.pr3[i] * X + this.gr3[i] * Y - this.os[i])); }
  traf(x, y) { // co jest pod palcem: kula albo pusta przestrzeń
    const r = this.promien(x, y); let naj = null;
    for (const o of this.obiekty || []) { const oc = this.oko.map((v, i) => v - o.p[i]), b = dot(oc, r), R = Math.max(o.r, .07), D = b * b - dot(oc, oc) + R * R; if (D > 0 && -b - Math.sqrt(D) > 0) { const t = -b - Math.sqrt(D); if (!naj || t < naj.t) naj = { t, o, p: this.oko.map((v, i) => v + r[i] * t) }; } }
    return naj || { p: this.oko.map((v, i) => v + r[i] * this.d) };
  }
  zbierz(a, b, f) {
    const L = j => kule(EPOKI[j].nr, this.u - j, this.suw[j], this.q[j], this.T), wa = 1 - gl_(f, .35, .62), wb = gl_(f, .42, .68), A = L(a), B = f > .3 ? L(b) : [], w = []; const za = A.find(o => o.id === 'ziemia'), zb = B.find(o => o.id === 'ziemia');
    if (za && zb) { const m = gl_(f, .35, .65); w.push({ ...za, w: 1, zm: mxv(za.zm, zb.zm, m), lad: mxv(za.lad, zb.lad, m), noc: mx(za.noc, zb.noc, m), pyl: mx(za.pyl, zb.pyl, m) }); }
    for (const o of A) if (!(za && zb && o === za) && wa > .01) w.push({ ...o, w: gl_(wa, 0, .5), r: o.r * (.7 + .3 * wa) });
    for (const o of B) if (!(za && zb && o === zb) && wb > .01) w.push({ ...o, w: gl_(wb, 0, .5), r: o.r * (.7 + .3 * wb) });
    return w;
  }
  slonce(i) { const e = EPOKI[i]; if (e.id === 'dzis') { const x = this.kam0 ??= .33, h = x - 1.35 + this.suw[i] * 3.5; return [Math.sin(h), .28, Math.cos(h)]; } return e.slon || [.6, .45, .6]; }
  rysuj() {
    const g = this.gl; if (!g) return; this.rozmiar(); const n = EPOKI.length - 1, a = cl(Math.floor(this.u), 0, n), b = Math.min(n, a + 1), f = this.u - a, m = gl_(f, .3, .72), ea = EPOKI[a], eb = EPOKI[b], P = this.par, na = ea.nr, nb = eb.nr, pr = this.pr, [B0, B1, B2] = this.bufy;
    const on = (p, o) => { g.useProgram(p.p); for (const k in o) { const l = p.u[k]; if (!l) continue; const v = o[k]; if (v.length === 16) g.uniformMatrix4fv(l, false, v); else if (v.length === 9) g.uniformMatrix3fv(l, false, v); else if (v.length) g['uniform' + v.length + 'fv'](l, v); else if (k === 'uRodz' || k[0] === 't') g.uniform1i(l, v); else g.uniform1f(l, v); } };
    const T = this.T, px = this.H / (2 * Math.tan(FOV / 2)), D = mxv(ea.d, eb.d, m), G = mxv(ea.g, eb.g, m);
    g.bindFramebuffer(g.FRAMEBUFFER, B0.f); g.viewport(0, 0, this.W, this.H); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
    g.bindVertexArray(this.vQ); g.depthMask(false); const tl = mxv(ea.tl, eb.tl, m); if (na === 5 || nb === 5) tl[1] = na === 5 ? 1 - m : m;
    on(pr.tlo, { uKam: [...this.pr3, ...this.gr3, ...this.os], uTan: this.tan, uPrz: this.przes, uG: G, uD: D, uTl: tl, uT: T }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const it = wa => { const j = wa ? a : b, e = EPOKI[j]; if (!e.ter) return 0; const w = wa ? 1 - gl_(f, .3, .55) : gl_(f, .45, .7), q = this.q[j]; return e.nr === 23 ? w * (1 - gl_(q, 0, 1.6) * (1 - gl_(q, 8.5, 11))) : w; }, ta = it(1), tb = it(0), wt = Math.max(ta, tb), te = ta >= tb ? a : b;
    if (wt > .01) { g.depthMask(true); g.bindVertexArray(this.vT); on(pr.ter, { uVP: this.VP, uE: this.oko, uD: D, uW: wt, uT: T, uLas: EPOKI[te].nr === 23 ? 1 : 0, uZ1: EPOKI[te].nr === 11 ? .5 * Math.exp(-this.q[te] * .4) : 0 }); g.drawElements(g.TRIANGLES, this.nT, g.UNSIGNED_SHORT, 0); g.bindVertexArray(this.vQ); }
    this.obiekty = this.zbierz(a, b, f).sort((x, y) => Math.hypot(...y.p.map((v, i) => v - this.oko[i])) - Math.hypot(...x.p.map((v, i) => v - this.oko[i])));
    const sl = norm(mxv(this.slonce(a), this.slonce(b), m)); ['ziemia', 'lady', 'noc'].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.tex[t]); });
    for (const o of this.obiekty) {
      const d = Math.hypot(...o.p.map((v, i) => v - this.oko[i])), pxr = o.r * px / Math.max(.15, d - o.r * .9); g.depthMask(o.w > .6); on(pr.sf, { uVP: this.VP, uP: o.p, uE: this.oko, uR: o.r, uH: o.rodz === 1 ? 2.9 : o.rodz === 0 ? 1.22 : 1.06, uR3: this.pr3, uU3: this.gr3, uSl: o.sl || sl, uKol: o.kol, uT: T, uW: o.w, uLod: Math.max(0, Math.log2(2048 / (6.283 * pxr)) - .3), uRodz: o.rodz, uZm: o.zm || [0, 0, 0, 0], uLad: o.lad || [0, 0, 0], uNoc: o.noc || 0, uPyl: o.pyl || 0, tZ: 0, tL: 1, tN: 2 }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
    const wsp = { uVP: this.VP, uV: this.V, uT: T, uId: [na, nb], uObr: this.obr, uPrz: this.przem >= 0 ? this.przem : eb.prz, uK: [f, f - 1], uS: [this.suw[a], this.suw[b]], uQ: [this.q[a], this.q[b]], uM: m, uAmp: P.amp, uFr: P.czest, uNf: P.nak, uEks: P.eks, uDrg: P.drg, uImp: this.impuls, uFaza: this.faza, uJas: P.jas };
    const maB = i => KULKOWE.includes(i); let pa = this.para(na, nb);
    try { this.skoncz(pa.pkt); if (pa.kul) this.skoncz(pa.kul); } catch (e) { if (!pa.zly) { pa.zly = 1; console.error(e.message.slice(0, 300)); } pa = null; }
    if (pa && pa.kul && ((m < 1 && maB(na)) || (m > 0 && maB(nb)))) { g.depthMask(true); on(pa.kul, { ...wsp, uR3: this.pr3, uU3: this.gr3, uZ: this.zz }); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, KUL); }
    const N = Math.round(POZIOMY[this.poziom][1] * P.gest); this.nCz = N; g.depthMask(false); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(this.vP); if (pa) { on(pa.pkt, { ...wsp, uPx: px, uJas: P.jas * mx(EKSP[na], EKSP[nb], m) * Math.pow(62000 / Math.max(3000, N), .6) }); g.drawArrays(g.POINTS, 0, N); }
    g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.bindVertexArray(this.vQ); g.activeTexture(g.TEXTURE0); const fs = (c, p, t, o) => { g.bindFramebuffer(g.FRAMEBUFFER, c ? c.f : null); g.viewport(0, 0, c ? c.w : this.W, c ? c.h : this.H); g.bindTexture(g.TEXTURE_2D, t); on(p, o); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    fs(B1, pr.roz, B0.t, { tA: 0, uPr: 1, uKr: [1.5 / this.W, 1.5 / this.H] });
    for (const r of [1, 2.6]) { fs(B2, pr.roz, B1.t, { tA: 0, uPr: 0, uKr: [r / B1.w, 0] }); fs(B1, pr.roz, B2.t, { tA: 0, uPr: 0, uKr: [0, r / B1.h] }); }
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B1.t); g.activeTexture(g.TEXTURE0); fs(null, pr.kon, B0.t, { tA: 0, tB: 1, uT: this.tPokaz % 10, uBl: .75 });
    this.naZapas(a, b, n);
  }
}
