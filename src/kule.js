import { gwiazda } from './lab.js';
// Kule z własnym shaderem: planety, gwiazdy, skały. Zwraca obiekty dla epoki i.
const g = (x, a, b) => { const y = Math.min(1, Math.max(0, (x - a) / (b - a))); return y * y * (3 - 2 * y); };
const PLANETY = [[.62, .035, [.75, .62, .52]], [1.06, .045, [.9, .7, .5]], [1.5, .046, [.4, .6, .8]], [2.0, .04, [.8, .42, .3]], [2.53, .12, [.85, .68, .52]], [3.2, .10, [.85, .76, .58]]];
// i = numer kształtu (nr), nie miejsce na osi
export function kule(i, k, S, q, T, ruch = 1) {
  const imp = (a, b) => g(q, 0, a) * (1 - g(q, a, b));
  const Z = o => ({ id: 'ziemia', rodz: 0, p: [0, 0, 0], r: 1, zm: [0, 0, 0, 0], lad: [0, 0, 0], noc: 0, pyl: 0, kol: [1, 1, 1], ...o });
  if (i === 7) return [{ id: 'gwiazda', rodz: 1, p: [0, 0, 0], r: .34, kol: [.62, .80, 1.15] }];
  if (i === 37) { const w = gwiazda(S > .5, q); return [{ id: 'gwiazda', rodz: 1, p: [0, 0, 0], r: w.r, kol: w.kol.map(c => c * (1 + 5 * w.blysk)) }]; }
  if (i === 35) return [Z({ zm: [0, .13, 0, 0], lad: [1, 0, 0] })];
  if (i === 15) { const d = g(S, .84, 1) * .62, kol = [.46, .62, 1.0], o = [{ id: 'blona', rodz: 4, p: [-d, 0, 0], r: 1.5 - .26 * g(S, .84, 1), kol }], ot = (1 - g(S, .14, .26)), po = g(S, .80, .92); if (d > .01) o.push({ ...o[0], id: 'blona2', p: [d, 0, 0] }); if (ot > .02) o.push({ id: 'jadro', rodz: 4, p: [0, 0, 0], r: .64, kol: [.72 * ot, .50 * ot, 1.05 * ot] }); if (po > .02) for (const z of [-1, 1]) o.push({ id: 'jadro' + z, rodz: 4, p: [z * (.66 + .22 * g(S, .84, 1)), 0, 0], r: .40, kol: [.72 * po, .50 * po, 1.05 * po] }); return o; }
  if (i === 9) { const a = g(k, -.4, .3); return [{ id: 'slonce', rodz: 1, p: [0, 0, 0], r: .17, kol: [1.1, .84, .54] }, ...PLANETY.map(([R, r, c], j) => { const f = T * .5 / R ** 1.5 + j * 2.1; return { id: 'pl' + j, rodz: j > 3 ? 3 : 2, p: [Math.cos(f) * R, 0, Math.sin(f) * R], r: r * (.35 + .65 * a) * (.5 + .8 * S), kol: c, zm: [0, 0, 0, 0], sl: [-Math.cos(f), .05, -Math.sin(f)] }; })]; }
  if (i === 10) {
    const zl = q < 40 ? g(q - 2.4, 3, 14) : 1, o = [Z({ zm: [Math.min(1.2, S * 1.1 + 1.2 * (q < 2.4 || q > 40 ? 0 : 1 - g(q - 2.4, 0, 10))), 0, 0, .5] })];
    if (zl > .02) o.push({ id: 'ksiezyc', rodz: 2, p: [2.0 * Math.cos(.28), 2.0 * Math.sin(.28), 0], r: .27 * Math.cbrt(zl), kol: [.62, .58, .56], zm: [(1 - zl) * .8 + .1 * S, 0, 0, 0] });
    if (q < 2.4) { const d = 1.3 + (2.4 - q) * 1.9, n = Math.hypot(1, .4, .35); o.push({ id: 'teja', rodz: 2, p: [d / n, .4 * d / n, .35 * d / n], r: .52, kol: [.7, .45, .36], zm: [.6, 0, 0, 0] }); }
    return o;
  }
  if (i === 14) return [Z({ zm: [0, .12, .9, 1 - S * 1.15 < 0 ? 0 : 1 - S * 1.15] })];
  if (i === 17) { const a = Math.min(1, S * 2), b = Math.max(0, S * 2 - 1); return [Z({ zm: [0, .16 + .06 * b, 0, 0], lad: [b, (1 - a), a * (1 - b)], pyl: .25 * imp(2, 9) })]; }
  if (i === 18) {
    const u = q < 60 ? q - 2.2 : -2.6, U = [-.8736, .2924, .3889], D = [U[0] + .75, U[1] + .65, U[2] + .75], n = Math.hypot(...D);
    const o = [Z({ zm: [0, .14, 0, 0], lad: [0, 0, 1], pyl: Math.min(.97, S * .9 + .75 * g(u, 1, 10) * (1 - g(q, 19, 24))) })];
    if (u < 0) o.push({ id: 'planetoida', rodz: 2, p: U.map((x, j) => x + D[j] / n * -u * 1.35), r: .05, kol: [.7, .55, .45], zm: [.7, 0, 0, 0] });
    return o;
  }
  if (i === 28) return [{ id: 'gwiazda', rodz: 1, p: [0, 0, 0], r: .34, kol: [1.1, .84, .52].map(c => c * (1 - .55 * S)) }];
  if (i === 31) { const z = 1 - g(q, 1, 7) * (1 - g(q, 10, 13)); return [{ id: 'dziura', rodz: 5, p: [0, 0, 0], r: .52 * z + .001, kol: [0, 0, 0] }]; }
  if (i === 20) return [Z({ zm: [0, .13, 0, 0], lad: [1, 0, 0], noc: 1 }), { id: 'ksiezyc', rodz: 2, p: [-4.2, 1.5, -4.2], r: .27, kol: [.66, .64, .63], zm: [0, 0, 0, 0] }];
  return [];
}
