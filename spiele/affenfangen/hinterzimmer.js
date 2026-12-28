// =====================================================================
//  🟨 BACKROOMS „Hinterzimmer“ – nach der Zeichnung vom Kind (assets/affenfangen/maps/map-hinterzimmer.jpeg)
//  Alle Zahlen-Paare sind Punkte auf der Zeichnung, P() macht Meter daraus (10 Punkte = 1 m). Oben = Norden = -z.
//  Die Zimmer liegen oben (OG Meter hoch), die Monster-Halle unten wie ein Keller. Die Decke ist überall gleich hoch.
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
export function hinterzimmerKarte(w, { MAT, M, streuen }) {
  const { THREE, kiste, deko, boden, zufall } = w, { inPoly, linie, wegeNetz } = zeichenKasten(w, { MAT });
  const MASS = 0.1, X = x => (x - 282) * MASS, Z = y => (y - 792) * MASS, P = ([x, y]) => [X(x), Z(y)], PL = l => l.map(P);
  const OG = 3.5, H = 7, D = 0.2, TUER = 2.7, RAND = 40;   // Zimmer-Boden, Decke, halbe Wand-Dicke, Höhe der Löcher

  // ---------- 🗺️ Die Zeichnung ----------
  const AUSSEN = [[10, 525], [320, 525], [320, 500], [285, 500], [285, 430], [530, 430], [530, 552], [490, 552], [490, 583], [530, 583], [530, 697], [467, 697], [467, 782], [540, 782], [540, 1112], [453, 1112], [453, 1160], [225, 1160], [225, 853], [185, 853], [185, 795], [10, 795]];
  const BLOECKE = [[257, 590, 325, 795], [325, 703, 425, 795], [190, 670, 257, 722],   // gestreift
    [365, 527, 385, 583], [385, 552, 440, 583]];                                        // dicke Wand zwischen den Zimmern
  const PFEILER = [440, 850, 480, 1032];                                                // dicke Wand neben der langen Stiege
  const WAENDE = [[75, 612, 152, 612], [152, 612, 152, 672], [65, 735, 85, 735], [130, 735, 150, 735], [225, 853, 355, 853], [405, 853, 440, 853]];   // dünne Wände oben
  const LOECHER = [[85, 735, 130, 735], [440, 552, 490, 552], [440, 583, 490, 583]];    // pink: Wand mit Loch
  const RUND = [[72, 678, 2.1], [422, 485, 2.1], [380, 637, 1.7], [463, 640, 2]];       // Kreise: Säulen bis zur Decke
  const BALKON = [225, 853, 440, 895], STIEGE_L = [228, 895, 263, 1040], STIEGE_R = [480, 850, 540, 1032];
  const AFFEN = [[73, 565], [44, 567], [91, 545], [106, 575], [56, 580], [84, 592], [68, 595], [81, 573], [45, 604], [24, 597], [34, 616], [54, 616]];
  const MONSTER = [[350, 1027], [387, 1035], [323, 1053], [375, 1059], [348, 1069]];
  const TOR = [340, 1160];   // Ausgang unten in der Halle, nur in der Riesen-Welt

  const AUS = PL(AUSSEN), rechteck = ([a, b, c, d], x, z, r = 0) => x > X(a) - r && x < X(c) + r && z > Z(b) - r && z < Z(d) + r;
  const HALLE = PL([[225, 853], [440, 853], [440, 850], [540, 850], [540, 1112], [453, 1112], [453, 1160], [225, 1160]]);
  const NETZ = wegeNetz({ AUSK: AUS, start: P(AFFEN[0]), hoehe: OG + 0.4, box: [-29, -38, 58, 77] });
  const inHalle = (x, z) => inPoly(x, z, HALLE), oben = (x, z) => inPoly(x, z, AUS) && !inHalle(x, z);

  // ---------- 🎨 ----------
  const leiste = M({ color: 0x8a7238, roughness: 0.8 }), holz = M({ color: 0x7a5632, roughness: 0.8 });

  const karte = {
    id: 'backrooms', name: '🟨 Backrooms', rand: RAND, folgen: true, zimmer: true,
    stimmung: { himmel: 0x2a2410, nebel: 0xbfae6a, near: 8, far: 52, hemi: 0xfff3c0, boden: 0x8a7a40, hemiI: 1.7, sonne: 0, sonneFarbe: 0xffffff },
    bauen() {
      NETZ.neu(); const weit = !!this.weit, z = zufall(1313), T = MAT.tapete, K = (a, b, c, d, e, f, m = T, art = 'stein') => kiste(a, b, c, d, e, f, m, art);
      boden(MAT.teppich, 'gras', 200, 100);
      // Fläche mit lauter rechten Winkeln in wenige große Kisten zerlegen
      const kisten = (l, von, was, y0, y1, mat, art) => {
        const xs = [...new Set([...l.map(q => q[0]), ...von.map(q => q[0])])].sort((a, b) => a - b), zs = [...new Set([...l.map(q => q[1]), ...von.map(q => q[1])])].sort((a, b) => a - b), da = new Set();
        const geht = (i, j) => i < xs.length - 1 && j < zs.length - 1 && !da.has(i + ',' + j) && was((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2);
        for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { if (!geht(i, j)) continue; let a = i + 1; while (geht(a, j)) a++; let b = j + 1; aussen: while (true) { for (let k = i; k < a; k++) if (!geht(k, b)) break aussen; b++; } for (let q = j; q < b; q++) for (let k = i; k < a; k++) da.add(k + ',' + q); K(xs[i], y0, zs[j], xs[a], y1, zs[b], mat, art); }
      };
      kisten(AUS, HALLE, oben, 0, OG, MAT.teppich, 'gras');                                  // Boden der Zimmer
      kisten(AUS, [], (x, zz) => inPoly(x, zz, AUS), H, H + 0.3, MAT.decke);                 // Decke
      // 🧱 Außenwände
      AUS.forEach(([a, b], i) => {
        const [c, d] = AUS[(i + 1) % AUS.length], x0 = Math.min(a, c) - D, x1 = Math.max(a, c) + D, z0 = Math.min(b, d) - D, z1 = Math.max(b, d) + D;
        if (weit && Math.abs(b - Z(TOR[1])) < 0.1 && Math.abs(d - b) < 0.1) { const t = X(TOR[0]); K(x0, 0, z0, t - 2, H, z1); K(t + 2, 0, z0, x1, H, z1); K(t - 2, TUER, z0, t + 2, H, z1); for (const s of [-1, 1]) K(t + s * 2.12 - 0.12, 0, z0 - 0.08, t + s * 2.12 + 0.12, TUER + 0.2, z1 + 0.08, holz, 'holz'); return; }
        K(x0, 0, z0, x1, H, z1);
      });
      for (const [a, b, c, d] of BLOECKE) K(X(a), OG, Z(b), X(c), H, Z(d));
      K(X(PFEILER[0]), 0, Z(PFEILER[1]), X(PFEILER[2]), H, Z(PFEILER[3]));
      for (const [a, b, c, d] of WAENDE) K(X(a) - 0.15, OG, Z(b) - 0.15, X(c) + 0.15, H, Z(d) + 0.15);
      for (const [a, b, c, d] of LOECHER) K(X(a), OG + TUER, Z(b) - 0.15, X(c), H, Z(d) + 0.15);
      // ⚪ Säulen: ganz gerade, mit Ringen zum Festhalten
      for (const [a, b, r] of RUND) {
        const [x, zz] = P([a, b]);
        for (const [q, y0, y1, m] of [[r, OG, H, T], [r + 0.16, OG + 1.5, OG + 1.7, leiste], [r + 0.16, OG + 2.7, OG + 2.9, leiste]]) {
          const g = new THREE.CylinderGeometry(q, q, y1 - y0, 36), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(Math.PI * q), uv.getY(i) * (y1 - y0) / 2);
          const n = deko(g, m, x, (y0 + y1) / 2, zz); n.userData.art = 'stein'; w.fassbar.push(n); w.koll.push({ typ: 'zyl', x, z: zz, r: q, y0, y1 });
        }
      }
      // 🌉 Balkon + 🪜 Stiegen in die Halle
      K(X(BALKON[0]), OG - 0.3, Z(BALKON[1]), X(BALKON[2]), OG, Z(BALKON[3]), holz, 'holz');
      K(X(225), 0, Z(853), X(440), OG - 0.3, Z(853) + 0.12);   // Tapete unter dem Balkon
      const N = 12; for (const [a, b, c, d] of [STIEGE_L, STIEGE_R]) for (let k = 0; k < N; k++) { const l = (Z(d) - Z(b)) / N; K(X(a), 0, Z(b) + l * k, X(c), OG * (N - k) / N, Z(b) + l * (k + 1), MAT.teppich, 'gras'); }
      const gel = (x0, z0, x1, z1, y0, y1) => {   // Geländer: Pfosten + Handlauf aus kurzen Stücken
        const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 1.1); for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, zz = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; K(x - 0.05, y, zz - 0.05, x + 0.05, y + 1, zz + 0.05, holz, 'holz'); if (k < n) { const u = (k + 1) / n, xb = x0 + (x1 - x0) * u, zb = z0 + (z1 - z0) * u, yb = y0 + (y1 - y0) * (t + u) / 2; K(Math.min(x, xb) - 0.06, yb + 0.95, Math.min(zz, zb) - 0.06, Math.max(x, xb) + 0.06, yb + 1.05, Math.max(zz, zb) + 0.06, holz, 'holz'); } }
      };
      gel(X(STIEGE_L[2]), Z(BALKON[3]) - 0.08, X(BALKON[2]) - 0.1, Z(BALKON[3]) - 0.08, OG, OG); gel(X(STIEGE_L[2]) - 0.08, Z(BALKON[3]) + 0.6, X(STIEGE_L[2]) - 0.08, Z(STIEGE_L[3]) - 0.6, OG - 0.2, 0.35);
      // 💡 Neonlampen an der Decke, manche flackern, eine Ecke ist dunkel
      const fest = (x, zz, r) => [...BLOECKE, PFEILER].some(q => rechteck(q, x, zz, r)) || RUND.some(([a, b, q]) => Math.hypot(X(a) - x, Z(b) - zz) < q + r) || WAENDE.concat(LOECHER).some(([a, b, c, d]) => rechteck([a, b, c, d], x, zz, 0.15 + r)) || linie(x, zz, AUS, true) < 0.2 + r;
      const lampe = new THREE.BoxGeometry(1.5, 0.06, 0.65);
      for (let x = -25.5; x < 27; x += 3.4) for (let zz = -34.5; zz < 38; zz += 3.6) if (inPoly(x, zz, AUS) && !fest(x, zz, 0.75)) { const r = z(); if (r < 0.1) { deko(new THREE.BoxGeometry(0.8, 0.05, 0.6), MAT.lueftung, x, H - 0.02, zz, false); continue; } deko(lampe, r < 0.24 ? MAT.lampeFlacker : MAT.lampe, x, H - 0.03, zz, false); }
      for (const [a, b, y, i] of [[340, 1000, 5.4, 16], [420, 485, 6.2, 9], [110, 590, 6.2, 9]]) { const l = new THREE.PointLight(0xfff0b0, i, 20, 1.4); l.position.set(X(a) + (y > 6 ? 3 : 0), y, Z(b)); w.gruppe.add(l); }
      // Fußleisten
      AUS.forEach(([a, b], i) => { const [c, d] = AUS[(i + 1) % AUS.length], mx = (a + c) / 2, mz = (b + d) / 2, quer = Math.abs(b - d) < 0.01, s = inPoly(mx + (quer ? 0 : 0.4), mz + (quer ? 0.4 : 0), AUS) ? 1 : -1, y = inHalle(mx + (quer ? 0 : 0.4 * s), mz + (quer ? 0.4 * s : 0)) ? 0 : OG, l = Math.hypot(a - c, b - d) - 0.42; if (weit && y === 0) return; if (y === 0 && !quer && (Math.abs(a - X(540)) < 0.1 || Math.abs(a - X(225)) < 0.1)) return; if (!quer && mx > X(530) && y) return; deko(new THREE.BoxGeometry(quer ? l : 0.04, 0.16, quer ? 0.04 : l), leiste, mx + (quer ? 0 : s * 0.22), y + 0.08, mz + (quer ? s * 0.22 : 0), false); });
      // 🚪 Notausgang-Schilder und feuchte Flecken
      for (const [a, b] of [[380, 853], [507, 850]]) deko(new THREE.BoxGeometry(0.7, 0.28, 0.05), MAT.notaus, X(a), H - 0.45, Z(b), false);
      streuen(46, new THREE.CylinderGeometry(1, 1, 0.005, 14), MAT.fleck, q => { const x = -28 + q() * 56, zz = -37 + q() * 75; const g = 0.4 + q() * 0.9; if (fest(x, zz, g) || !inPoly(x, zz, AUS) || [STIEGE_L, STIEGE_R, BALKON].some(k => rechteck(k, x, zz, g))) return null; return [x, (inHalle(x, zz) ? 0 : OG) + 0.012, zz, g, 0, 1]; });
      // 🌍 Riesen-Welt: rund um die Zimmer geht es im selben Stil weiter
      if (weit) {
        const h = 3.2;
        K(-RAND, h, -RAND, RAND, h + 0.3, Z(430) - D, MAT.decke);   // (breite Platte: weite.js nimmt sie als Muster für die Decke draußen)
        const ausD = AUS.map(([a, b], i) => { const n = AUS.length, v = AUS[(i + n - 1) % n], q = AUS[(i + 1) % n], s = (p, r) => Math.sign(r - p); return [a + (s(b, q[1]) || s(v[1], b)) * D, b - (s(a, q[0]) || s(v[0], a)) * D]; });
        kisten(ausD, [[-RAND, Z(430) - D], [RAND, RAND]], (x, zz) => zz > Z(430) - D && !inPoly(x, zz, ausD), h, h + 0.3, MAT.decke);
        for (const s of [-1, 1]) { K(s < 0 ? -RAND - 1 : RAND, 0, -RAND - 1, s < 0 ? -RAND : RAND + 1, h, RAND + 1); K(-RAND, 0, s < 0 ? -RAND - 1 : RAND, RAND, h, s < 0 ? -RAND : RAND + 1); }
        for (let x = -36; x <= 36; x += 6) for (let zz = -36; zz <= 36; zz += 6) if (!inPoly(x, zz, ausD) && linie(x, zz, ausD, true) > 1.2) { deko(lampe, MAT.lampe, x, h - 0.03, zz, false); if (z() < 0.3 && linie(x, zz, ausD, true) > 4 && Math.abs(Math.abs(x) - 24) > 5 && Math.abs(Math.abs(zz) - 24) > 5) K(x + 2, 0, zz + 2, x + 3, h, zz + 3); }
      }
      karte.fest = fest;
    },
    // 📦 freie Plätze für Kleinkram: [x, z, Bodenhöhe]
    dekoPlatz(z) { for (let v = 0; v < 60; v++) { const x = -28 + z() * 56, zz = -37 + z() * 75; if (!inPoly(x, zz, AUS) || karte.fest(x, zz, 0.75) || !karte.fest(x, zz, 1.5) || [STIEGE_L, STIEGE_R, BALKON, [300, 525, 368, 592], [325, 583, 365, 703], [425, 690, 470, 853], [185, 722, 257, 853], [350, 795, 480, 853], [435, 540, 495, 600], [480, 1032, 540, 1060], [225, 1040, 275, 1075]].some(k => rechteck(k, x, zz, 0.8)) || [...AFFEN, ...MONSTER].some(p => Math.hypot(P(p)[0] - x, P(p)[1] - zz) < 1.5) || LOECHER.some(k => rechteck(k, x, zz, 2.2))) continue; return [x, zz, inHalle(x, zz) ? 0 : OG]; } return null; },
    spawn(i) { const [x, z] = P(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + r * 0.8, OG + 0.6, z]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % MONSTER.length]); return [x, 0.5, z + Math.floor(i / 5) * 4.6 * (i % 2 ? 1 : -1)]; },
    knastOrt() { return [X(350), 1, Z(960)]; },
    innen: (x, z) => inPoly(x, z, AUS),
    wander: NETZ.wander, navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { P, AUSK: AUS, wege: NETZ.wege, inPoly, MONSTER, AFFEN },
    menuKamera(t, k) { k.position.set(X(300), OG + 1.7, Z(870)); k.lookAt(X(300) + Math.cos(t * 2) * 5, OG + 1.2, Z(870) + 5 + Math.sin(t * 2) * 2); },
    update(dt, zeit, nacht) {   // Manche Lampen flackern
      const an = Math.sin(zeit * 23) > -0.6 && Math.sin(zeit * 3.7) > -0.9;
      MAT.lampeFlacker.emissiveIntensity = (an ? 1.6 : 0.1) * (nacht ? 0.12 : 1); MAT.lampe.emissiveIntensity = nacht ? 0.15 : 1.6;
    },
    klang(s) { s.ton(120, 3, 0.025, 'sawtooth'); s.ton(240, 3, 0.012, 'square'); },   // 🔊 Summen der Neonlampen
  };
  return karte;
}
