// 🎙️ Stimmverzerrer (läuft im Ton-Thread): macht eine Stimme höher oder tiefer, ohne dass sie schneller oder langsamer wird.
// Zwei Leseköpfe laufen durch einen kurzen Speicher und blenden weich ineinander über. hoehe 1 = normal, 2 = eine Oktave höher.
class Stimme extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'hoehe', defaultValue: 1, minValue: 0.5, maxValue: 2, automationRate: 'k-rate' }]; }
  constructor() { super(); this.n = 8192; this.b = new Float32Array(this.n); this.w = 0; this.p = 0; this.f = Math.round(sampleRate * 0.05); this.nass = 0; }
  lesen(d) { let r = this.w - d; if (r < 0) r += this.n; const i = Math.floor(r), k = r - i; return this.b[i % this.n] * (1 - k) + this.b[(i + 1) % this.n] * k; }
  process(ein, aus, par) {
    const E = ein[0][0], A = aus[0][0], h = par.hoehe[0], ziel = Math.abs(h - 1) > 0.01 ? 1 : 0;
    for (let i = 0; i < A.length; i++) {
      const x = E ? E[i] : 0;
      this.b[this.w] = x;
      this.p += (1 - h) / this.f; this.p -= Math.floor(this.p);
      const q = (this.p + 0.5) % 1, g = Math.sin(this.p * Math.PI) ** 2;
      const y = this.lesen(2 + this.p * this.f) * g + this.lesen(2 + q * this.f) * (1 - g);
      this.nass += (ziel - this.nass) * 0.001;   // weich zwischen normaler und verzerrter Stimme wechseln
      A[i] = x * (1 - this.nass) + y * this.nass;
      this.w = (this.w + 1) % this.n;
    }
    return true;
  }
}
registerProcessor('stimme', Stimme);
