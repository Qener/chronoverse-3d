// Ciche tło dźwiękowe: trzy oscylatory i szum, strojone do epoki. Domyślnie wyłączone.
export class Dzwiek {
  wlacz(tak) {
    if (tak && !this.c) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; const c = this.c = new C(), w = this.w = c.createGain(); w.gain.value = 0; w.connect(c.destination);
      this.f = c.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 400; this.f.connect(w);
      this.o = [1, 1.5, 2.01].map((r, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i ? 'sine' : 'triangle'; g.gain.value = [.5, .25, .16][i]; o.connect(g); g.connect(this.f); o.start(); return [o, r]; });
      const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); let x = 0; for (let i = 0; i < d.length; i++) { x = x * .985 + (Math.random() * 2 - 1) * .015; d[i] = x * 5; }
      const s = c.createBufferSource(); s.buffer = b; s.loop = true; this.n = c.createGain(); this.n.gain.value = .3; s.connect(this.n); this.n.connect(this.f); s.start();
    }
    if (!this.c) return false; if (tak) this.c.resume(); this.w.gain.setTargetAtTime(tak ? .22 : 0, this.c.currentTime, .5); this.gra = tak; return true;
  }
  stroj(u, n) { if (!this.gra) return; const t = this.c.currentTime, x = u / n, b = 110 * Math.pow(.5, x * 1.2); for (const [o, r] of this.o) o.frequency.setTargetAtTime(b * r, t, .4); this.f.frequency.setTargetAtTime(1500 - 1100 * Math.sin(x * 3.1), t, .4); this.n.gain.setTargetAtTime(.1 + .7 * Math.pow(1 - x, 2), t, .4); }
  // Krótki dźwięk zdarzenia. Działa niezależnie od tła.
  efekt() { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { const c = this.e ||= new C(); c.resume(); const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(48, t + .9); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0005, t + 1.1); o.connect(g); g.connect(c.destination); o.start(); o.stop(t + 1.2); } catch {} }
}
