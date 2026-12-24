// ♟️ Schach-Regeln + Computer-Gegner. Läuft im Spiel, im Rechen-Helfer (denker.js) und in den Tests.
// Brett: 128 Felder ("0x88"), Feld = Reihe * 16 + Spalte. Weiß = positive Zahlen, Schwarz = negative.
export const B = 1, S = 2, L = 3, T = 4, D = 5, K = 6;   // Bauer, Springer, Läufer, Turm, Dame, König
const SPRUNG = [33, 31, 18, 14, -33, -31, -18, -14], GERADE = [16, -16, 1, -1], SCHRAEG = [17, 15, -17, -15], ALLE = [...GERADE, ...SCHRAEG];
const ROCHADE = 1, EN_PASSANT = 2, DOPPEL = 3;
export const von = z => z & 127, nach = z => (z >> 7) & 127, wird = z => (z >> 14) & 7, art = z => (z >> 17) & 3;
export const istRochade = z => art(z) === ROCHADE, istEnPassant = z => art(z) === EN_PASSANT;
const zug = (f, t, w = 0, a = 0) => f | t << 7 | w << 14 | a << 17;
export const feldName = f => 'abcdefgh'[f & 7] + ((f >> 4) + 1);
export const feldVon = n => (n.charCodeAt(1) - 49) * 16 + n.charCodeAt(0) - 97;

export class Schach {
  constructor(fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') { this.laden(fen); }
  laden(fen) {
    const [b, w, r, e, h] = fen.split(' '); this.b = new Int8Array(128); this.koenig = { 1: 0, '-1': 0 };
    b.split('/').forEach((reihe, i) => { let s = 0; for (const c of reihe) { if (/\d/.test(c)) { s += +c; continue; } const t = ' pnbrqk'.indexOf(c.toLowerCase()), f = (7 - i) * 16 + s, p = c === c.toLowerCase() ? -t : t; this.b[f] = p; if (t === K) this.koenig[Math.sign(p)] = f; s++; } });
    this.dran = w === 'b' ? -1 : 1; this.recht = (r.includes('K') ? 1 : 0) | (r.includes('Q') ? 2 : 0) | (r.includes('k') ? 4 : 0) | (r.includes('q') ? 8 : 0);
    this.ep = !e || e === '-' ? -1 : feldVon(e); this.halb = +h || 0; this.stapel = []; this.stellungen = [this.schluessel()];
  }
  schluessel() {   // zum Erkennen von „dreimal dieselbe Stellung“
    let s = ''; for (let f = 0; f < 120; f++) if (!(f & 0x88)) s += String.fromCharCode(74 + this.b[f]);
    let ep = -1; if (this.ep >= 0) for (const d of [-1, 1]) { const f = this.ep - 16 * this.dran + d; if (!(f & 0x88) && this.b[f] === B * this.dran) ep = this.ep; }
    return s + this.dran + ',' + this.recht + ',' + ep;
  }
  bedroht(f, wer) {   // kann „wer“ auf dieses Feld schlagen?
    const b = this.b;
    for (const d of [15, 17]) { const q = f - d * wer; if (!(q & 0x88) && b[q] === B * wer) return true; }
    for (const d of SPRUNG) { const q = f + d; if (!(q & 0x88) && b[q] === S * wer) return true; }
    for (let i = 0; i < 8; i++) { const d = ALLE[i]; let q = f + d, n = 1; while (!(q & 0x88)) { const p = b[q] * wer; if (p) { if (p === D || p === (i < 4 ? T : L) || (p === K && n === 1)) return true; break; } if (b[q]) break; q += d; n++; } }
    return false;
  }
  schach(wer = this.dran) { return this.bedroht(this.koenig[wer], -wer); }
  roh(nurSchlagen = false) {   // alle Züge, auch die, bei denen der eigene König bedroht wäre
    const b = this.b, w = this.dran, l = [];
    const bauer = (f, t, a = 0) => { const r = t >> 4; if (r === 0 || r === 7) for (const p of [D, S, T, L]) l.push(zug(f, t, p)); else l.push(zug(f, t, 0, a)); };
    for (let f = 0; f < 120; f++) {
      if (f & 0x88) { f += 7; continue; }
      const p = b[f] * w; if (p <= 0) continue;
      if (p === B) {
        const v = f + 16 * w;
        if (!(v & 0x88) && !b[v]) { if (!nurSchlagen || (v >> 4) % 7 === 0) bauer(f, v); if (!nurSchlagen && (f >> 4) === (w > 0 ? 1 : 6) && !b[v + 16 * w]) l.push(zug(f, v + 16 * w, 0, DOPPEL)); }
        for (const d of [-1, 1]) { const t = v + d; if (t & 0x88) continue; if (b[t] * w < 0) bauer(f, t); else if (t === this.ep) l.push(zug(f, t, 0, EN_PASSANT)); }
        continue;
      }
      const r = p === S ? SPRUNG : p === L ? SCHRAEG : p === T ? GERADE : ALLE, weit = p === L || p === T || p === D;
      for (const d of r) { let t = f + d; while (!(t & 0x88)) { const z = b[t] * w; if (z > 0) break; if (z < 0) { l.push(zug(f, t)); break; } if (!nurSchlagen) l.push(zug(f, t)); if (!weit) break; t += d; } }
      if (p === K && !nurSchlagen) {
        const g = w > 0 ? 0 : 112, kr = w > 0 ? 1 : 4, dr = w > 0 ? 2 : 8;
        if (f === g + 4 && this.recht & (kr | dr) && !this.bedroht(f, -w)) {
          if (this.recht & kr && b[g + 7] === T * w && !b[g + 5] && !b[g + 6] && !this.bedroht(g + 5, -w)) l.push(zug(f, g + 6, 0, ROCHADE));
          if (this.recht & dr && b[g] === T * w && !b[g + 1] && !b[g + 2] && !b[g + 3] && !this.bedroht(g + 3, -w)) l.push(zug(f, g + 2, 0, ROCHADE));
        }
      }
    }
    return l;
  }
  legal(z) { const w = this.dran; this.tun(z); const ok = !this.bedroht(this.koenig[w], -w); this.zurueck(); return ok; }
  zuege() { return this.roh().filter(z => this.legal(z)); }
  tun(z) {
    const b = this.b, w = this.dran, f = von(z), t = nach(z), a = art(z), p = b[f]; let weg = b[t];
    if (a === EN_PASSANT) { weg = b[t - 16 * w]; b[t - 16 * w] = 0; }
    this.stapel.push([z, weg, this.recht, this.ep, this.halb]);
    b[t] = wird(z) ? wird(z) * w : p; b[f] = 0;
    if (p === K * w) this.koenig[w] = t;
    if (a === ROCHADE) { const [q, r] = t > f ? [t + 1, t - 1] : [t - 2, t + 1]; b[r] = b[q]; b[q] = 0; }
    this.ep = a === DOPPEL ? (f + t) >> 1 : -1; this.halb = weg || p === B * w ? 0 : this.halb + 1;
    for (const q of [f, t]) { if (q === 4) this.recht &= ~3; else if (q === 116) this.recht &= ~12; else if (q === 7) this.recht &= ~1; else if (q === 0) this.recht &= ~2; else if (q === 119) this.recht &= ~4; else if (q === 112) this.recht &= ~8; }
    this.dran = -w; return weg;
  }
  zurueck() {
    const [z, weg, recht, ep, halb] = this.stapel.pop(), b = this.b, w = this.dran = -this.dran, f = von(z), t = nach(z), a = art(z);
    b[f] = wird(z) ? B * w : b[t]; b[t] = 0;
    if (a === EN_PASSANT) b[t - 16 * w] = weg; else b[t] = weg;
    if (b[f] === K * w) this.koenig[w] = f;
    if (a === ROCHADE) { const [q, r] = t > f ? [t + 1, t - 1] : [t - 2, t + 1]; b[q] = b[r]; b[r] = 0; }
    this.recht = recht; this.ep = ep; this.halb = halb;
  }
  // Echter Spielzug (merkt sich auch die Stellung)
  spielen(z) { const weg = this.tun(z); this.stellungen.push(this.schluessel()); return weg; }
  nehmen() { this.zurueck(); this.stellungen.pop(); }
  ende() {   // null = Spiel läuft weiter
    if (!this.zuege().length) return this.schach() ? { art: 'matt', sieger: -this.dran } : { art: 'patt', sieger: 0 };
    const k = this.stellungen[this.stellungen.length - 1]; if (this.stellungen.filter(s => s === k).length >= 3) return { art: 'dreimal', sieger: 0 };
    if (this.halb >= 100) return { art: 'fuenfzig', sieger: 0 };
    const rest = []; for (let f = 0; f < 120; f++) if (!(f & 0x88) && this.b[f] && Math.abs(this.b[f]) !== K) rest.push([Math.abs(this.b[f]), ((f >> 4) + f) & 1]);
    if (!rest.length || (rest.length === 1 && (rest[0][0] === S || rest[0][0] === L)) || (rest.every(r => r[0] === L) && new Set(rest.map(r => r[1])).size === 1)) return { art: 'material', sieger: 0 };
    return null;
  }
}

// ---------------------------------------------------------------------
//  🤖 Der Computer: probiert Züge aus und bewertet, wie gut er danach steht
// ---------------------------------------------------------------------
export const WERT = [0, 100, 320, 330, 500, 900, 0];
const TAB = [null,   // Bonus je Feld aus Sicht von Weiß, oben = Reihe 8
  [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]];
const mitte = f => 6 - Math.abs((f >> 4) * 2 - 7) / 2 - Math.abs((f & 7) * 2 - 7) / 2 | 0;
function bewerten(g) {
  const b = g.b; let s = 0, fig = 0, mw = 0, ms = 0;
  for (let f = 0; f < 120; f++) {
    if (f & 0x88) { f += 7; continue; }
    const p = b[f]; if (!p) continue; const t = p > 0 ? p : -p; if (t === K) continue;
    const i = p > 0 ? (7 - (f >> 4)) * 8 + (f & 7) : (f >> 4) * 8 + (f & 7), w = WERT[t] + TAB[t][i]; if (t !== B) fig += WERT[t];
    if (p > 0) { s += w; mw += WERT[t]; } else { s -= w; ms += WERT[t]; }
  }
  const kw = g.koenig[1], ks = g.koenig[-1];
  if (fig > 2600) s += TAB[K][(7 - (kw >> 4)) * 8 + (kw & 7)] - TAB[K][(ks >> 4) * 8 + (ks & 7)];
  else { s += (mitte(kw) - mitte(ks)) * 8;   // Endspiel: König in die Mitte, den anderen an den Rand treiben
    if (Math.abs(mw - ms) > 350) { const vor = mw > ms ? 1 : -1, opfer = vor > 0 ? ks : kw, d = Math.max(Math.abs((kw >> 4) - (ks >> 4)), Math.abs((kw & 7) - (ks & 7))); s += vor * ((6 - mitte(opfer)) * 14 + (8 - d) * 10); } }
  return s * g.dran;
}
const STOPP = {}, MATT = 100000;
function sortiert(g, l, erst) { const b = g.b, w = z => z === erst ? 1e6 : (b[nach(z)] ? 1e4 + WERT[Math.abs(b[nach(z)])] * 10 - WERT[Math.abs(b[von(z)])] : 0) + (wird(z) ? 5000 + WERT[wird(z)] : 0); return l.map(z => [w(z), z]).sort((a, c) => c[0] - a[0]).map(x => x[1]); }
function ruhe(g, a, be, u) {   // erst fertig schlagen, dann bewerten
  if ((++u.n & 1023) === 0 && Date.now() > u.bis) throw STOPP;
  const s = bewerten(g); if (s >= be) return be; if (s > a) a = s;
  for (const z of sortiert(g, g.roh(true))) { const w = g.dran; g.tun(z); if (g.bedroht(g.koenig[w], -w)) { g.zurueck(); continue; } const v = -ruhe(g, -be, -a, u); g.zurueck(); if (v >= be) return be; if (v > a) a = v; }
  return a;
}
function suche(g, tiefe, a, be, u, ply) {
  if ((++u.n & 1023) === 0 && Date.now() > u.bis) throw STOPP;
  if (g.halb >= 100) return 0;
  const w = g.dran, imSchach = g.bedroht(g.koenig[w], -w); if (imSchach && ply < 20) tiefe++;
  if (tiefe <= 0) return ruhe(g, a, be, u);
  let da = false; const erst = u.killer[ply];
  for (const z of sortiert(g, g.roh(), erst)) {
    g.tun(z); if (g.bedroht(g.koenig[w], -w)) { g.zurueck(); continue; }
    da = true; const v = -suche(g, tiefe - 1, -be, -a, u, ply + 1); g.zurueck();
    if (v >= be) { u.killer[ply] = z; return be; } if (v > a) { a = v; u.killer[ply] = z; }
  }
  return da ? a : imSchach ? -MATT + ply : 0;
}
// stufe 1–5. zufall = wie oft er danebengreift, streu = wie ungenau er bewertet
export const STUFEN = { 1: { tiefe: 1, zeit: 300, zufall: 0.55, streu: 160 }, 2: { tiefe: 1, zeit: 400, zufall: 0.15, streu: 70 }, 3: { tiefe: 2, zeit: 800, zufall: 0, streu: 25 }, 4: { tiefe: 3, zeit: 1500, zufall: 0, streu: 8 }, 5: { tiefe: 30, zeit: 2500, zufall: 0, streu: 0 } };
export function denken(g, stufe, rnd = Math.random) {
  const st = STUFEN[stufe] || STUFEN[3], alle = g.zuege(); if (!alle.length) return null;
  if (alle.length === 1 || rnd() < st.zufall) return alle[Math.floor(rnd() * alle.length)];
  const u = { n: 0, bis: Date.now() + st.zeit, killer: [] }, oft = new Set(g.stellungen), tief = g.stapel.length;
  let liste = sortiert(g, alle), best = liste[0];
  const laerm = new Map(alle.map(z => [z, Math.round(st.streu ? (rnd() - 0.5) * 2 * st.streu : rnd() * 6)]));   // damit nicht jede Partie gleich läuft (ganze Zahlen, sonst gibt es Rundungsfehler)
  try {
    for (let t = 1; t <= st.tiefe; t++) {
      let a = -Infinity, b1 = null; const punkte = new Map();
      for (const z of liste) {
        const plus = laerm.get(z); g.tun(z);
        let v; if (oft.has(g.schluessel())) v = 0; else v = -suche(g, t - 1, -MATT * 2, a === -Infinity ? MATT * 2 : -(a - plus), u, 1);
        g.zurueck(); v += plus; punkte.set(z, v); if (v > a) { a = v; b1 = z; }
      }
      best = b1; liste = [...liste].sort((x, y) => punkte.get(y) - punkte.get(x)); liste = [b1, ...liste.filter(z => z !== b1)];
      if (Math.abs(a) > MATT - 200) break;
    }
  } catch (e) { if (e !== STOPP) throw e; while (g.stapel.length > tief) g.zurueck(); }
  return best;
}
