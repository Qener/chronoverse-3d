// Zapis ustawień, zakładek i pozycji. Format ma numer, a starsze zapisy są przenoszone.
export const KLUCZ = 'chronoverse', WERSJA = 2;
export const DOMYSLNE = { poziom: 'prosty', pismo: 0, jakosc: 'auto', noc: false, ruch: true, wibracje: true, efekty: true, tlo: false, lektor: false, zyro: false, czulosc: .5 };
const pusty = () => ({ w: WERSJA, ust: { ...DOMYSLNE }, poz: null, zakladki: [], pomoc: false });
export function wczytaj(m) {
  let d = null; try { d = JSON.parse(m.getItem(KLUCZ)); } catch {}
  const o = pusty(); if (!d || typeof d !== 'object') { try { if (m.getItem('cv-lewa') !== null) o.zWersji1 = true; } catch {} return o; }
  for (const k in DOMYSLNE) if (typeof d.ust?.[k] === typeof DOMYSLNE[k]) o.ust[k] = d.ust[k];
  if (d.poz && Number.isFinite(d.poz.u)) o.poz = { u: d.poz.u, id: String(d.poz.id || ''), przekroj: d.poz.przekroj || null, tryb: d.poz.tryb === 'eksploracja' ? 'eksploracja' : 'podroz' };
  if (Array.isArray(d.zakladki)) o.zakladki = d.zakladki.filter(x => typeof x === 'string').slice(0, 100); o.pomoc = !!d.pomoc; return o;
}
export function zapisz(m, o) { try { m.setItem(KLUCZ, JSON.stringify({ w: WERSJA, ust: o.ust, poz: o.poz, zakladki: o.zakladki, pomoc: o.pomoc })); return true; } catch { return false; } }
