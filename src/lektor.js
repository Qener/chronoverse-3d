// Lektor czyta wyłącznie lokalnym polskim głosem. Bez głosu działają same napisy.
const SKR = [[/\bok\. /g, 'około '], [/(\d) mld lat/g, '$1 miliarda lat'], [/\bmld lat/g, 'miliardów lat'], [/(\d) mln lat/g, '$1 milionów lat'], [/\bmln lat/g, 'milionów lat'], [/(\d) tys\. lat/g, '$1 tysięcy lat'], [/(\d) cm\b/g, '$1 centymetrów'], [/\bDNA\b/g, 'de en a'], [/A–T i G–C/g, 'A z T oraz G z C'], [/2025 r\./g, 'dwa tysiące dwudziestego piątego roku'], [/1997 r\./g, 'tysiąc dziewięćset dziewięćdziesiątego siódmego roku'], [/[„”]/g, ''], [/–/g, ' do '], [/https?:\S+/g, '']];
export function doMowy(t) { for (const [a, b] of SKR) t = t.replace(a, b); return t.replace(/10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+\s*s?/g, 'ułamek sekundy').replace(/\s+/g, ' ').trim(); }
export class Lektor {
  constructor(okno, koniec) {
    this.o = okno; this.nr = 0; this.koniec = koniec; this.mowi = false; this.most = okno.ChronoGlos || null;
    okno.chronoGlosKoniec = id => { if (+id === this.nr) { this.mowi = false; this.koniec(); } };   // stare wypowiedzi są pomijane
  }
  stan() { // 'jest' | 'brak' | 'czeka'
    if (this.most) { try { return this.most.stan(); } catch { return 'brak'; } } const s = this.o.speechSynthesis; if (!s) return 'brak';
    return s.getVoices().some(v => /^pl/i.test(v.lang) && v.localService) ? 'jest' : 'brak';
  }
  mow(tekst, tempo) {
    this.stop(); if (this.stan() !== 'jest') return false; const id = ++this.nr; this.mowi = true; const t = doMowy(tekst);
    if (this.most) this.most.mow(String(id), t, tempo); else { const s = this.o.speechSynthesis, w = new this.o.SpeechSynthesisUtterance(t); w.lang = 'pl-PL'; w.voice = s.getVoices().find(v => /^pl/i.test(v.lang) && v.localService); w.rate = tempo; w.onend = w.onerror = () => this.o.chronoGlosKoniec(id); s.speak(w); } return true;
  }
  stop() { this.nr++; this.mowi = false; if (this.most) { try { this.most.stop(); } catch {} } else this.o.speechSynthesis?.cancel(); }
}
