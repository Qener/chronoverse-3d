// Karta proporcji: jeśli jądro atomu powiększymy do rozmiaru znanej rzeczy, jak duża będzie chmura elektronowa?
import { opiszMetry } from './czas.js';
export const PROTON = 1.68e-15, ATOM = 2.4e-10;         // średnica protonu i atomu wodoru (promień van der Waalsa 120 pm)
export const STOSUNEK = ATOM / PROTON;
export const chmura = srednica => srednica * STOSUNEK;
export const WZORCE = [{ n: 'Ziarnko maku', d: .001, o: 'boiska z bieżnią' }, { n: 'Piłka nożna', d: .22, o: 'dużego miasta' }, { n: 'Głowa ministra', d: .24, o: 'całego Trójmiasta' }, { n: 'Ziemia', d: 1.2742e7, o: 'kilkunastu odległości stąd do Słońca' }];
const MIASTA = [['Gdynia', 18.531, 54.519], ['Sopot', 18.560, 54.442], ['Gdańsk', 18.647, 54.352]];
// Linia brzegowa: Natural Earth 1:50 mln (domena publiczna)
const BRZEG = [[17.262, 54.73], [17.843, 54.817], [18.086, 54.836], [18.323, 54.838], [18.535, 54.769], [18.759, 54.685], [18.8, 54.633], [18.678, 54.665], [18.502, 54.742], [18.436, 54.745], [18.587, 54.513], [18.67, 54.431], [18.836, 54.37], [18.976, 54.349], [19.407, 54.386], [19.56, 54.435], [19.604, 54.459], [19.644, 54.447], [19.924, 54.434]];
const km = (lo, la) => [(lo - 18.56) * 111320 * Math.cos(54.44 * Math.PI / 180), -(la - 54.44) * 111320];
export function rysujProporcje(cv, w, z) { // z: 0 = widać jądro, 1 = widać całą chmurę
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; cv.width = W * d; cv.height = H * d;
  const c = cv.getContext('2d'); c.scale(d, d); const D = chmura(w.d), kadr = Math.pow(10, Math.log10(w.d * 2.6) + (Math.log10(D * 1.35) - Math.log10(w.d * 2.6)) * z), s = H / kadr, X = W / 2, Y = H / 2;
  c.fillStyle = '#050b17'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(X, Y, 0, X, Y, D * s / 2); g.addColorStop(0, 'rgba(56,150,248,.40)'); g.addColorStop(1, 'rgba(56,150,248,0)'); 
  if (w.n === 'Głowa ministra' && kadr > 3000) {
    c.beginPath(); BRZEG.forEach((p, i) => { const q = km(...p); c[i ? 'lineTo' : 'moveTo'](X + q[0] * s, Y + q[1] * s); }); c.lineTo(X + 2e5 * s, Y + 3e5 * s); c.lineTo(X - 2e5 * s, Y + 3e5 * s); c.closePath(); c.fillStyle = '#0f2138'; c.fill(); c.strokeStyle = '#3f7fb4'; c.lineWidth = 1; c.stroke();
  }
  c.fillStyle = g; c.beginPath(); c.arc(X, Y, D * s / 2, 0, 7); c.fill();
  c.setLineDash([1, 6]); c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = '#f1f5f9'; c.beginPath(); c.arc(X, Y, D * s / 2, 0, 7); c.stroke(); c.setLineDash([]);
  c.font = '600 13px Inter,system-ui,sans-serif'; c.textAlign = 'center'; const r = w.d * s / 2;
  c.strokeStyle = c.fillStyle = '#f1f5f9';
  if (r > 3) {
    c.lineWidth = 1.6; c.beginPath();
    if (w.n === 'Głowa ministra') { c.moveTo(X - r * .62, Y + r * 1.15); c.quadraticCurveTo(X - r * .58, Y + r * .86, X - r * .3, Y + r * .78); c.lineTo(X - r * .3, Y + r * .5); c.bezierCurveTo(X - r * .78, Y + r * .25, X - r * .74, Y - r * .96, X, Y - r * .98); c.bezierCurveTo(X + r * .74, Y - r * .96, X + r * .78, Y + r * .25, X + r * .3, Y + r * .5); c.lineTo(X + r * .3, Y + r * .78); c.quadraticCurveTo(X + r * .58, Y + r * .86, X + r * .62, Y + r * 1.15); c.fillStyle = '#16294a'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(X - r * .16, Y + r * .84); c.lineTo(X, Y + r * 1.0); c.lineTo(X + r * .16, Y + r * .84); c.stroke(); }
    else { c.arc(X, Y, r, 0, 7); c.fillStyle = '#16294a'; c.fill(); c.stroke(); }
    c.fillStyle = '#f1f5f9';
  } else { c.beginPath(); c.arc(X, Y, 2.5, 0, 7); c.fill(); }
  if (r < H * .3) c.fillText('jądro', X, Y - Math.max(r, 4) - 9);
  if (D * s / 2 < H * .62) { const a = -.9, q = D * s / 2; c.beginPath(); c.arc(X + Math.cos(a) * q, Y + Math.sin(a) * q, 3, 0, 7); c.fill(); c.textAlign = 'left'; c.fillText('granica chmury', X + Math.cos(a) * q + 9, Y + Math.sin(a) * q + 2); }
  if (w.n === 'Głowa ministra' && kadr > 9000) { c.textAlign = 'right'; c.font = '13px Inter,system-ui,sans-serif'; for (const [n, lo, la] of MIASTA) { const q = km(lo, la), x = X + q[0] * s, y = Y + q[1] * s; c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); if (n !== 'Sopot' || kadr < 2.4e4) c.fillText(n, x - 8, y + 5); } }
  c.textAlign = 'left'; c.fillStyle = '#9fb0c6'; c.font = '13px Inter,system-ui,sans-serif'; c.fillText('wysokość kadru: ' + opiszMetry(kadr), 12, H - 12);
}
