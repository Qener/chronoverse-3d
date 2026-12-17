// Siatki trójwymiarowe tworzone w kodzie: drzewa, stromatolity, dno morza, kora mózgowa, koła zębate, organelle.
// Wierzchołek: położenie (3), normalna (3), barwa z połyskiem (4), ruch (4). Wszystkie kształty są autorskie.
const los = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const { sin, cos, PI, abs, pow, sqrt, hypot, max, min, floor, exp } = Math, f32 = Math.fround, fr = x => x - floor(x);
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], od = (a, b) => a.map((x, i) => x - b[i]), nm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
const ss = (a, b, x) => { const y = min(1, max(0, (x - a) / (b - a))); return y * y * (3 - 2 * y); }, mx = (a, b, t) => a + (b - a) * t, mk = (a, b, t) => a.map((x, i) => mx(x, b[i], t));
// szum zgodny z shaderem, żeby rośliny stały na tym samym gruncie
const h3 = (x, y, z) => { x = f32(fr(f32(x * .3183099 + .1)) * 17); y = f32(fr(f32(y * .3183099 + .1)) * 17); z = f32(fr(f32(z * .3183099 + .1)) * 17); return fr(f32(x * y * z * (x + y + z))); };
export function vn(x, y, z) { const i = floor(x), j = floor(y), k = floor(z); let a = x - i, b = y - j, c = z - k; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); c *= c * (3 - 2 * c); const l = (p, q, t) => p + (q - p) * t; return l(l(l(h3(i, j, k), h3(i + 1, j, k), a), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c); }
export function fbm(x, y, z) { let a = .5, r = 0; for (let i = 0; i < 5; i++) { r += a * vn(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.3; a *= .5; } return r; }
export function teren(x, z) { const r = hypot(x, z); let h = .42 * fbm(x * .7, z * .7, 1) + .10 * fbm(x * 3.1, z * 3.1, 4); h += 2.1 * exp(-((x + 1.2) ** 2 + (z + 4.4) ** 2) * .16) + 1.5 * exp(-((x - 3.8) ** 2 + (z + 4.6) ** 2) * .22); return mx(.18, h, ss(.15, 1.3, r)) - .72; }
export class Siatka {
  constructor() { this.v = []; this.ix = []; this.n = 0; }
  // powierzchnia opisana funkcją f(u, v); kol i ruch mogą zależeć od u, v
  pow(nu, nv, f, kol, ruch = [0, 0, 0, 0]) {
    nu = max(2, nu | 0); nv = max(2, nv | 0); const b = this.n, e = 1e-3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, w = j / nv, p = f(u, w), u1 = min(1, u + e), u0 = max(0, u - e), w1 = min(1, w + e), w0 = max(0, w - e); let n = cr(od(f(u1, w), f(u0, w)), od(f(u, w1), f(u, w0)));
      if (hypot(...n) < 1e-12) { const q = min(.98, max(.02, u)), t = min(.98, max(.02, w)); n = cr(od(f(q + .01, t), f(q - .01, t)), od(f(q, t + .01), f(q, t - .01))); } if (hypot(...n) < 1e-14) n = [0, 1, 0];
      this.v.push(...p, ...nm(n), ...(typeof kol === 'function' ? kol(u, w, p) : kol), ...(typeof ruch === 'function' ? ruch(u, w, p) : ruch)); this.n++;
      if (i < nu && j < nv) { const a = b + i * (nv + 1) + j, c = a + nv + 1; this.ix.push(a, c, a + 1, a + 1, c, c + 1); }
    } return this;
  }
  rura(A, B, r0, r1, kol, ruch, n = 6, wyg = null, seg = 1) { const d = nm(od(B, A)), e = nm(cr(d, abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), g = cr(d, e); return this.pow(seg, n, (u, w) => { const a = w * 2 * PI, r = mx(r0, r1, u), q = wyg ? wyg(u) : [0, 0, 0]; return A.map((x, i) => mx(x, B[i], u) + q[i] + (e[i] * cos(a) + g[i] * sin(a)) * r); }, kol, ruch); }
  kula(c, r, kol, ruch, n = 10, f = null) { return this.pow(n, n * 1.4, (u, w) => { const t = u * PI, a = -w * 2 * PI, d = [sin(t) * cos(a), cos(t), sin(t) * sin(a)]; const k = f ? f(d) : 1; return c.map((x, i) => x + d[i] * (Array.isArray(r) ? r[i] : r) * k); }, kol, ruch); }
  gotowe() { return { v: new Float32Array(this.v), ix: new Uint32Array(this.ix) }; }
}
const M = {};
// ----- pierwsze lasy: Calamophyton, cienki pień i pęk gałęzi z drobnymi gałązkami -----
M.las = q => {
  const s = new Siatka(), r = los(390), kora = [.42, .31, .20, .05], mis = [[0, 0]]; let nr = 0;
  const N = [16, 24, 34][q], GA = [7, 9, 11][q], TW = [5, 8, 11][q];
  for (let i = 0; i < 400 && nr < N; i++) {
    const a = r() * 2 * PI, R = nr < N * .34 ? .35 + 2.1 * sqrt(r()) : 6.6 + 2.0 * r(), x = cos(a) * R, z = sin(a) * R; if (mis.some(m => hypot(m[0] - x, m[1] - z) < .72)) continue; mis.push([x, z]); nr++;
    const H = 1.35 + 1.25 * r(), y = teren(x, z) - .05, f = r() * 6, pl = [(r() - .5) * .2, 0, (r() - .5) * .2], sz = [x + pl[0], y + H, z + pl[2]], ru = (u, w, p) => [3, .012 * max(0, p[1] - y), 0, f];
    s.pow(10, [5, 7, 9][q], (u, w) => { const t = w * 2 * PI, rr = (.085 - .045 * u) * (1 + .5 * exp(-u * 22)) * (1 + .10 * sin(u * H * 46)); return [x + pl[0] * u * u + cos(-t) * rr, y + H * u, z + pl[2] * u * u + sin(-t) * rr]; }, (u, w) => { const c = .75 + .45 * fr(u * H * 7.3); return [kora[0] * c, kora[1] * c, kora[2] * c, .05]; }, ru);
    for (let g = 0; g < GA; g++) {
      const t = g * 2.399 + f, L = .52 + .34 * r(), up = .42 - .5 * (g / GA), d = [cos(t), 0, sin(t)], A = [sz[0], sz[1] - .10 * g / GA, sz[2]], P = u => [A[0] + d[0] * L * u, A[1] + L * (up * u * 1.7 - .95 * u * u), A[2] + d[2] * L * u], zi = mk([.22, .42, .13], [.42, .55, .18], r());
      const rb = (u, w, p) => [3, .012 * H + .05 * hypot(p[0] - A[0], p[2] - A[2]), 0, f + g];
      s.pow(5, 4, (u, w) => { const p = P(u), a2 = w * 2 * PI, rr = .017 * (1 - .8 * u); return [p[0] - d[2] * cos(a2) * rr, p[1] + sin(a2) * rr, p[2] + d[0] * cos(a2) * rr]; }, [.30, .34, .14, .05], rb);
      for (let k = 1; k <= TW; k++) for (const b of [-1, 1]) { const u = k / TW, p = P(u), l = .20 * sin(min(1, u * 1.15) * PI * .80 + .35), bx = [-d[2] * b, .22, d[0] * b], c = .75 + .5 * r(); s.pow(2, 2, (m, w) => { const sze = (w - .5) * .052 * sin(m * PI * .9 + .25); return [p[0] + bx[0] * l * m + d[0] * (sze + .05 * m), p[1] + bx[1] * l * m - .16 * l * m * m * 3, p[2] + bx[2] * l * m + d[2] * (sze + .05 * m)]; }, [zi[0] * c, zi[1] * c, zi[2] * c, .12], rb); }
    }
  }
  for (let i = 0; i < [60, 130, 240][q]; i++) { const a = r() * 2 * PI, R = .7 + 4.4 * sqrt(r()), x = cos(a) * R, z = sin(a) * R, y = teren(x, z), h = .07 + .15 * r(), t = r() * 6.28, c = .6 + .6 * r(); for (let k = 0; k < 4; k++) { const b = t + k * 1.57, D = [cos(b), sin(b)]; s.pow(2, 2, (m, w) => [x + D[0] * h * .8 * m - D[1] * (w - .5) * .035 * (1 - m * .9), y + h * (1.3 * m - .7 * m * m), z + D[1] * h * .8 * m + D[0] * (w - .5) * .035 * (1 - m * .9)], [.20 * c, .36 * c, .14 * c, .08], [3, .012, 0, t]); } }
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, R = 1 + 3 * r(), x = cos(a) * R, z = sin(a) * R, b = r() * 6.28, L = .35 + .4 * r(), B = [x + cos(b) * L, 0, z + sin(b) * L]; B[1] = teren(B[0], B[2]) + .05; s.rura([x, teren(x, z) + .05, z], B, .05, .035, [.30, .23, .16, .04], [0, 0, 0, 0], 7); }
  return s.gotowe();
};
// ----- stromatolity -----
M.stromatolity = q => {
  const s = new Siatka(), r = los(37), N = [14, 22, 32][q], n = [20, 32, 46][q]; let k = 0; const M2 = [[.55, 1.05, .34], [-.35, 1.35, .24], [1.15, .45, .26]];
  while (k < N) { let x, z, R; if (k < M2.length) [x, z, R] = M2[k]; else { const a = r() * 2 * PI, D = .9 + 3.2 * sqrt(r()); x = cos(a) * D; z = sin(a) * D; R = .12 + .22 * r(); } k++; const y = teren(x, z) - .04, H = R * (.75 + .6 * r()), f = r() * 9;
    s.pow(n, n * .9, (u, w) => { const t = u * PI * .56, a = -w * 2 * PI, g = 1 + .10 * (vn(cos(a) * 2 + f, sin(a) * 2, u * 3) - .5) * 2 + .022 * sin(u * 70 + vn(cos(a) * 2, sin(a) * 2, f) * 3); return [x + sin(t) * cos(a) * R * g, y + cos(t) * H * g, z + sin(t) * sin(a) * R * g]; },
      (u, w) => { const b = .5 + .5 * sin(u * 70 + vn(cos(-w * 2 * PI) * 2, sin(-w * 2 * PI) * 2, f) * 3), zi = ss(.35, 0, u); return [...mk(mk([.34, .22, .16], [.66, .50, .36], b), [.22, .36, .22], zi * .65), .25]; }); }
  return s.gotowe();
};
// ----- kambryjskie morze -----
M.ocean = q => {
  const s = new Siatka(), r = los(510), dno = (x, z) => -1.32 + .34 * fbm(x * .6 + 3, z * .6, 2) + .05 * fbm(x * 3, z * 3, 5), D = [40, 64, 96][q], K = [1, 1.5, 2.2][q];
  s.pow(D, D, (u, w) => { const x = (u - .5) * 13, z = (w - .5) * -13; return [x, dno(x, z), z]; }, (u, w, p) => { const n = fbm(p[0] * 2, p[2] * 2, 1); return [...mk([.17, .22, .21], [.42, .40, .31], n), .05]; });
  const tryl = (X, Z, o, L) => { // pancerz: tarcza głowowa, segmenty tułowia, tarcza ogonowa, trzy płaty
    const co = cos(o), si = sin(o), Y = dno(X, Z) + .03 * L, w0 = u => u < .30 ? .46 * sqrt(max(0, 1 - ((.30 - u) / .30) ** 2)) : .46 * (1 - .62 * ss(.30, 1, u)) * sqrt(max(0, 1 - ss(.9, 1, u))), seg = u => u > .30 && u < .84 ? fr((u - .30) / .54 * 11) : 1;
    const P = (u, w) => { const t = w * 2 - 1, W = w0(u), a = abs(t); let h = .155 * (1 - a * a * a) * (1 - .45 * u) * sqrt(max(0, min(1, W / .2))); h += .075 * exp(-((t / .30) ** 4)) * (1 - .4 * u); if (u > .30 && u < .84) h -= .020 * ss(.72, 1, seg(u)) + .020 * exp(-(((a - .36) / .06) ** 2)); else if (u <= .30) h += .035 * exp(-(((a - .50) / .10) ** 2) - ((u - .20) / .06) ** 2); const x = t * W * (1 + (u > .30 && u < .84 ? .05 * ss(.5, 1, seg(u)) * a : 0)), z = .5 - u; return [X + (x * co + z * si) * L, Y + h * L, Z + (-x * si + z * co) * L]; };
    const kolP = (u, w) => { const t = abs(w * 2 - 1), oko = exp(-(((t - .50) / .07) ** 2) - ((u - .20) / .035) ** 2); return [...mk(mk([.58, .30, .20], [.30, .17, .14], .55 * ss(.6, 1, seg(u)) * (u > .30 && u < .84) + .25 * t), [.05, .06, .08], ss(.3, .7, oko)), .55]; };
    s.pow([44, 70, 110][q], [18, 26, 38][q], P, kolP);
    for (const b of [-1, 1]) { const A = P(.03, .5 + b * .09), E = [A[0] + (b * .30 * co + .34 * si) * L, A[1] + .05 * L, A[2] + (-b * .30 * si + .34 * co) * L]; s.rura(A, E, .011 * L, .004 * L, [.45, .25, .18, .3], [3, .01, 0, b], 5, u => [0, .06 * L * sin(u * PI), 0], 6); for (let i = 0; i < 9; i++) { const u = .34 + i * .055, e = P(u, .5 + b * .49), g = P(u, .5 + b * .30); const F = [e[0] + (e[0] - g[0]) * .55, dno(e[0], e[2]), e[2] + (e[2] - g[2]) * .55]; s.rura([e[0], e[1] - .01, e[2]], F, .012 * L, .005 * L, [.36, .20, .15, .3], [0, 0, 0, 0], 4); } }
  };
  tryl(.75, 1.45, 2.5, .95); tryl(-.55, 1.9, .9, .62); tryl(1.95, .1, -1.2, .55); if (q) tryl(-2.2, -.6, 2.0, .5);
  for (let i = 0; i < [8, 13, 19][q]; i++) { const g = i < 4 ? [-1.35 + .28 * cos(i * 1.7), .55 + .3 * sin(i * 1.7)] : [(r() - .5) * 8, (r() - .5) * 7 - .8], H = .35 + .55 * r(), R = .09 + .09 * r(), y = dno(...g), k = mk([.78, .42, .24], [.60, .46, .62], r()), f = r() * 6; s.pow(12 * K, 12 * K, (u, w) => { const a = -w * 2 * PI, wn = u > .72 ? (u - .72) / .28 : 0, t = u > .72 ? 1 - wn * .5 : u / .72, rr = R * (.5 + .75 * t) * (wn ? 1 - .28 - .1 * wn : 1) * (1 + .05 * sin(a * 9)); return [g[0] + cos(a) * rr, y + H * t, g[1] + sin(a) * rr]; }, (u, w) => { const p = .7 + .4 * vn(w * 26, u * 22, f); return [k[0] * p, k[1] * p, k[2] * p, .08]; }, (u, w, p) => [3, .03 * max(0, p[1] - y), 0, f]); }
  for (let i = 0; i < [12, 22, 36][q]; i++) { const x = (r() - .5) * 8, z = (r() - .5) * 7 - 1.2, y = dno(x, z), H = .5 + .9 * r(), f = r() * 6, o = r() * 3.14, k = mk([.12, .34, .22], [.32, .40, .18], r()); s.pow(9, 2, (u, w) => { const b = (w - .5) * .09 * sin(u * PI * .86 + .42), kr = .12 * sin(u * 5 + f) * u; return [x + cos(o) * b + kr, y + H * u, z + sin(o) * b + kr * .5]; }, [...k, .15], (u, w, p) => [3, .10 * u * u, 0, f]); }
  // meduzy: ruch pulsujący liczy shader; kol[3] to skala, ruch[3] zawiera numer * 10 + fazę
  const med = (nr, sk, f) => { const a0 = [sk], fz = nr * 10 + f, n1 = 16 * K, n2 = 30 * K, pr = u => [.92 * sin(u * 1.78), .72 * cos(u * 1.72)];
    s.pow(n1, n2, (u, w) => { const [R, y] = pr(u), a = -w * 2 * PI, l = 1 + .035 * u ** 4 * cos(a * 16); return [cos(a) * R * l, y, sin(a) * R * l]; }, (u, w) => [...mk([.52, .50, .92], [.95, .72, .86], ss(.35, 1, u) * (.55 + .45 * cos(w * 2 * PI * 16))), sk], (u, w, p) => [1, u, 0, fz]);
    s.pow(n1 * .7, n2, (u, w) => { const [R, y] = pr(1), a = w * 2 * PI; return [cos(a) * R * (1 - u * .97), y + .42 * sin(u * 1.5), sin(a) * R * (1 - u * .97)]; }, [.42, .36, .72, sk], (u, w) => [1, 1 - u * .6, 0, fz]);
    for (let i = 0; i < [12, 18, 26][q]; i++) { const a = i / [12, 18, 26][q] * 2 * PI, L = 1.5 + .7 * sin(i * 2.4); s.pow(14, 3, (u, w) => { const b = w * 2 * PI, rr = .013 * (1 - .6 * u); return [cos(a) * (.88 - .10 * u) + cos(b) * rr, -.08 - L * u, sin(a) * (.88 - .10 * u) + sin(b) * rr]; }, [.85, .70, .95, sk], (u) => [4, u * L, i * 1.3, fz]); }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; s.pow(12, 4, (u, w) => [cos(a) * .12 - sin(a) * (w - .5) * .20 * (1 - .5 * u) + .03 * sin(u * 24 + w * 5), .32 - 1.15 * u, sin(a) * .12 + cos(a) * (w - .5) * .20 * (1 - .5 * u)], [.95, .62, .72, sk], u => [4, u * 1.0, i, fz]); } };
  med(0, .80, 0); med(1, .42, 1.7); if (q) med(2, .34, 3.1); return s.gotowe();
};
// ----- kora mózgowa: wzór bruzd zgodny z funkcją krawedz() w shaderze -----
export function kora(d) { const b = d[0] < 0 ? -1 : 1, e = [abs(d[0]), d[1], d[2]], w = i => e[i] * 2.1 + .55 * sin(e[(i + 1) % 3] * 3.1 + [1, 2, .5][i]) + 3, f = sin(15 * vn(w(0), w(1), w(2))) ** 2, p = [.98, .86, 1.28].map((x, i) => d[i] * x * (1 - .085 * (1 - ss(0, .75, f)))); if (p[1] < -.1) p[1] = -.1 + (p[1] + .1) * .62; p[0] += b * .05; return [p, f]; }
M.mozg = q => {
  const s = new Siatka(), n = [90, 150, 200][q];
  for (const b of [-1, 1]) s.pow(n, n * .75, (u, w) => { const t = u * PI, a = (w - .5) * PI; return kora([b * sin(t) * cos(a) + b * 1e-4, sin(t) * sin(a) * b, cos(t)].map((x, i) => i === 1 ? x * b : x))[0]; }, (u, w) => { const t = u * PI, a = (w - .5) * PI, f = kora([b * sin(t) * cos(a) + b * 1e-4, sin(t) * sin(a), cos(t)])[1]; return [...mk([.34, .19, .24], [.80, .60, .60], ss(.0, .6, f)), .30]; });
  for (const b of [-1, 1]) s.kula([b * .24, -.52, -.80], [.36, .25, .33], (u, w) => { const k = .62 + .38 * abs(sin(u * 46)); return [.66 * k, .45 * k, .46 * k, .25]; }, [0, 0, 0, 0], [16, 26, 40][q]);
  s.rura([0, -.42, -.36], [0, -1.18, -.62], .17, .10, [.68, .50, .48, .2], [0, 0, 0, 0], 14, null, 5); return s.gotowe();
};
// ----- koła zębate -----
export const ZEBY = [24, 12, 18, 10, 15, 9];
export function katy(A) { const a1 = .34907, a2 = 2.61799, a5 = -1.39626, z = (n, a, o, p) => a + PI + PI / n - (o - a) * p / n, k1 = z(12, a1, A, 24), k2 = z(18, a2, A, 24); return [A, k1, k2, z(10, -1.0472, k1, 12), z(15, 4.36332, k2, 18), z(9, a5, A, 24)]; }
M.kola = q => {
  const s = new Siatka(), m = [[.80, .55, .26], [.44, .52, .62], [.52, .58, .66], [.70, .48, .30], [.42, .50, .60], [.62, .52, .40]];
  ZEBY.forEach((N, g) => {
    const R = N * .04, k = [...m[g], .85], cm = [m[g][0] * .72, m[g][1] * .72, m[g][2] * .72, .7], ru = [2, g, 0, 0], gr = .10, kr = a => { const x = fr(a * N / (2 * PI) + .5), h = ss(.18, .32, x) * (1 - ss(.68, .82, x)); return R - .05 + .10 * h; }, nz = N * [8, 12, 16][q], w0 = max(.10, R * .70);
    const w = u => u * 2 * PI; s.pow(1, nz, (v, u) => { const a = w(u), r = kr(a); return [cos(a) * r, sin(a) * r, mx(-gr, gr, v)]; }, k, ru);
    for (const b of [-1, 1]) { s.pow(2, nz, (v, u) => { const a = b * w(u), r = mx(w0, kr(a), v); return [cos(a) * r, sin(a) * r, b * gr]; }, k, ru); s.pow(1, 24, (v, u) => { const a = b * w(u), r = mx(.035, .05 + R * .16, v); return [cos(a) * r, sin(a) * r, b * gr * 1.35]; }, cm, ru); }
    s.pow(1, nz / 2, (v, u) => { const a = -w(u); return [cos(a) * w0, sin(a) * w0, mx(-gr, gr, v)]; }, cm, ru); s.pow(1, 24, (v, u) => { const a = w(u), r = .05 + R * .16; return [cos(a) * r, sin(a) * r, mx(-gr * 1.35, gr * 1.35, v)]; }, cm, ru);
    const ra = N > 11 ? 5 : 4; for (let i = 0; i < ra; i++) { const a = i / ra * 2 * PI, c = cos(a), d = sin(a), sz = .035 + R * .055; s.pow(1, 8, (v, u) => { const t = u * 2 * PI, e = cos(t), f = sin(t), q2 = max(abs(e), abs(f)), x = mx(.04 + R * .12, w0 + .01, v), y = e / q2 * sz * (1.25 - .35 * v), z = f / q2 * gr * .6; return [c * x - d * y, d * x + c * y, z]; }, k, ru); }
  }); return s.gotowe();
};
// ----- organelle komórki z jądrem -----
M.komorka = q => {
  const s = new Siatka(), r = los(15), n = [8, 12, 18][q], ob = (p, a, b) => { const c = cos(a), d = sin(a), e = cos(b), f = sin(b), x = p[0] * c - p[1] * d, y = p[0] * d + p[1] * c; return [x * e + p[2] * f, y, -x * f + p[2] * e]; };
  for (let i = 0; i < 16; i++) { const b = i % 2 ? 1 : -1; let c; if (i === 0) c = [.1, -1.0, .75]; else { const t = r() * 2 * PI, z = r() * 1.6 - .8, R = .98 + .18 * r(); c = [b * abs(z) * 1.1, cos(t) * R * sqrt(1 - z * z * .6), sin(t) * R * sqrt(1 - z * z * .6)]; } const A = r() * 6, B = r() * 6, f = r() * 6, L = .15 + .05 * r(); s.pow(n * 1.6, n, (u, w) => { const t = u * PI, a = -w * 2 * PI, x = cos(t) * L * (1 + .25 * sin(t)), R = .068 * pow(sin(t), .55) * (1 + .07 * sin(u * 40)); return ob([x, cos(a) * R, sin(a) * R], A, B).map((v, j) => v + c[j]); }, u => { const k = .78 + .3 * (.5 + .5 * sin(u * 40)); return [.92 * k, .46 * k, .20 * k, .45]; }, [5, b, 0, f]); }
  for (let i = 0; i < [14, 24, 40][q]; i++) { const b = i % 2 ? 1 : -1, t = r() * 2 * PI, z = r() * 1.7 - .85, R = .75 + .5 * r(), c = [b * abs(z), cos(t) * R, sin(t) * R]; s.kula(c, .022 + .03 * r(), mk([.30, .72, .52], [.50, .46, .86], r()).concat(.5), [5, b, 0, r() * 6], 6); }
  return s.gotowe();
};
export const MODELE = M;
// ----- wodór: losowanie położeń elektronu z gęstości |ψ|² -----
export const STANY = [{ n: '1s', sr: 1.5, sk: .46 }, { n: '2s', sr: 6, sk: .135 }, { n: '2p', sr: 5, sk: .155 }, { n: '3d', sr: 10.5, sk: .080 }];
export function chmura(st, ile, ziarno = 7) {
  const r = los(ziarno + st), R = [x => x * x * exp(-2 * x), x => x * x * (2 - x) ** 2 * exp(-x), x => x ** 4 * exp(-x), x => x ** 6 * exp(-2 * x / 3)][st], K = [() => 1, () => 1, c => c * c, c => (3 * c * c - 1) ** 2 / 4][st], XM = [12, 26, 26, 42][st], N = 1500, dys = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) dys[i] = dys[i - 1] + R((i - .5) / N * XM); const o = new Float32Array(ile * 4); let su = 0;
  for (let i = 0; i < ile; i++) { const t = r() * dys[N]; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; dys[m] < t ? a = m : b = m; } const x = (a + (t - dys[a]) / (dys[b] - dys[a] || 1)) / N * XM; let c; do c = r() * 2 - 1; while (r() > K(c)); const f = r() * 2 * PI, w = sqrt(1 - c * c), k = x * STANY[st].sk; su += x; const zn = st === 1 ? (x < 2 ? 1 : -1) : st === 2 ? (c > 0 ? 1 : -1) : st === 3 ? (3 * c * c > 1 ? 1 : -1) : 1; o.set([w * cos(f) * k, c * k, w * sin(f) * k, zn], i * 4); }
  o.srednia = su / ile; return o;
}
