// =====================================================================
//  🏙️ STADT-DÄCHER – nach der Zeichnung vom Kind (2026-12-29)
//  Alle Zahlen sind Punkte auf dem Foto der Zeichnung, X()/Z() machen Meter daraus.
//  Oben auf dem Blatt = Norden = -z.  H-Häuser sind zu (nur zum Draufklettern).
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
import { fotoMerken } from './texturen.js?v=2';
import { warenRegale } from './waren.js?v=2';
import { modeLaden } from './mode.js?v=2';
import { saftBar } from './bar.js?v=1';
export function daecherKarte(w, { MAT, M, streuen }) {
  const { THREE, kiste, saeule, deko, boden, malTextur, flecken, zufall } = w;
  const { inPoly, linie, kurve, block, flaeche, wegeNetz } = zeichenKasten(w, { MAT });

  // ---------- 🗺️ Die Zeichnung ----------
  const X = x => (x - 432.5) * 48 / 392.5, Z = y => (y - 632.5) * 48 / 397.5, P = ([x, y]) => [X(x), Z(y)], PL = l => l.map(P);
  // Wo man laufen darf (oben rechts neben dem Park gehört nicht dazu)
  const INNEN = [[40, 235], [606, 235], [606, 484], [665, 484], [665, 390], [765, 390], [765, 505], [825, 505], [825, 1030], [40, 1030]];
  // H-Häuser: [x0, y0, x1, y1, Dachhöhe, Fassade]
  const H = [
    [45, 262, 118, 342, 7, 0], [195, 245, 270, 337, 7, 1], [333, 237, 398, 330, 7, 4],   // die drei mit den Dach-Brücken
    [45, 408, 150, 808, 9, 3], [515, 412, 603, 498, 7.5, 0], [232, 520, 292, 597, 6, 4],
    [240, 680, 335, 772, 8, 1], [45, 955, 135, 1027, 6.5, 2], [222, 948, 288, 1027, 7, 0]];
  const FLUSS = [[40, 905], [110, 902], [200, 886], [300, 858], [400, 808], [480, 743], [550, 668], [610, 588], [660, 515], [715, 448], [722, 392]];
  const BRUECKEN = [[255, 873], [468, 753]];   // die zwei Brücken über den Fluss
  const BAEUME = [[428, 256], [465, 250], [500, 252], [562, 248], [424, 292], [426, 322], [568, 268], [580, 302], [586, 328], [545, 356], [572, 345], [525, 270], [492, 272], [543, 312], [455, 272]];
  const AFFEN = [[440, 340], [458, 318], [482, 300], [468, 358], [496, 345], [520, 338], [480, 378], [505, 400], [515, 364], [462, 392], [538, 385], [504, 318]];
  const MONSTER = [[313, 972], [355, 968], [388, 960], [313, 997], [355, 992], [403, 990]];

  const DICK = 0.7, T = DICK / 2;
  const AUS = PL(INNEN), FL = kurve(PL(FLUSS), 0.8), BREIT = 2.7;
  const imWasser = (x, z) => linie(x, z, FL) < BREIT;
  const NETZ = wegeNetz({ AUSK: AUS, start: P(AFFEN[0]), box: [-49, -49, 98, 98] });
  const daecherListe = [];   // Dächer, auf denen die Bots herumlaufen dürfen: [x0, z0, x1, z1, y]
  const nahKoll = (x, z) => Math.min(9, ...w.koll.map(c => c.y0 > 1.5 || c.y1 < 0.2 ? 9 : c.typ === 'box' ? Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1)) : Math.hypot(x - c.x, z - c.z) - c.r));

  // ---------- 🎨 Materialien ----------
  const fensterMats = [], lampen = [], enten = [], tauben = [], rauch = [], ballons = [];
  // Hausfassade mit Fenstern: eine Textur = 12 × 12 m
  const fassade = (wand, glas, rahmen, band, opt = {}) => {
    const fenster = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) fenster.push([c * 64 + 14, r * 96 + 20, 36, 48]);
    const map = malTextur(384, (g, n, z) => {
      g.fillStyle = wand; g.fillRect(0, 0, n, n);
      if (opt.ziegel) { g.fillStyle = opt.ziegel; for (let y = 0; y < n; y += 8) { g.fillRect(0, y, n, 1); for (let x = (y / 8) % 2 * 8; x < n; x += 16) g.fillRect(x, y, 1, 8); } }
      flecken(g, n, z, ['#00000018', '#ffffff14'], 90, 3, 20);
      for (let r = 0; r < 4; r++) { g.fillStyle = band; g.fillRect(0, r * 96 + 90, n, 6); }
      for (const [x, y, b, h] of fenster) {
        g.fillStyle = rahmen; g.fillRect(x - 3, y - 3, b + 6, h + 6); g.fillStyle = glas; g.fillRect(x, y, b, h);
        g.fillStyle = rahmen; g.fillRect(x + b / 2 - 1, y, 2, h); g.fillRect(x - 5, y + h + 2, b + 10, 4);
      }
    });
    const licht = malTextur(384, (g, n, z) => { g.fillStyle = '#000'; g.fillRect(0, 0, n, n); for (const [x, y, b, h] of fenster) if (z() < 0.4) { g.fillStyle = ['#ffcf73', '#ffe6a8', '#a8dcff', '#ffb36a'][Math.floor(z() * 4)]; g.fillRect(x, y, b, h); } });
    for (const t of [map, licht]) t.repeat.set(1 / 6, 1 / 6);
    const m = M({ map, emissive: 0xffffff, emissiveMap: licht, emissiveIntensity: 0.3, roughness: 0.85 }); m.userData.foto = 'fassade'; fensterMats.push(m); return m;
  };
  let S = null;   // erst beim ersten Bauen malen
  const stoffe = () => {
    if (S) return S;
    const korn = (grund, farben, anzahl, a, b) => M({ map: malTextur(256, (g, n, z) => { g.fillStyle = grund; g.fillRect(0, 0, n, n); flecken(g, n, z, farben, anzahl, a, b); }), roughness: 0.95 });
    S = {
      fass: [fassade('#a5513a', '#2c3e50', '#e8dcc8', '#8a3e2a', { ziegel: '#c9a68a' }), fassade('#d9cdb2', '#33495e', '#ffffff', '#bfb294'), fassade('#5f738c', '#9fd0ef', '#3a4a5c', '#4a5a6e'),
        fassade('#8fc2ad', '#2f4858', '#f4f0e6', '#74a894'), fassade('#e3b26a', '#3a3a4a', '#fff4e0', '#c8954e')],
      dach: korn('#6c6a6e', ['#5a585c', '#7e7c80', '#4e4c50'], 500, 1, 6), pflaster: korn('#8d877f', ['#7c766e', '#9d978f', '#857f77'], 500, 3, 9),
      gasse: korn('#35333a', ['#29272e', '#423f47', '#1f1d24'], 500, 2, 8), rasen: korn('#5c9a48', ['#6cae52', '#4c843a', '#77b85c'], 500, 2, 9), ufer: korn('#a8a29a', ['#9a948c', '#b8b2aa'], 120, 2, 8),
      putzGruen: korn('#cfe0c8', ['#c2d4ba', '#dcead6'], 120, 3, 12), putzRosa: korn('#f0d4dc', ['#e6c6d0', '#f8e2e8'], 120, 3, 12),
      decke: M({ color: 0xece6da, emissive: 0x8a8478, roughness: 1 }), pink: M({ color: 0xff4fb0, emissive: 0xc0207a, emissiveIntensity: 0.6 }),
      wasserHell: M({ color: 0xbfeaff, emissive: 0x2a8ab0, emissiveIntensity: 0.4, transparent: true, opacity: 0.7 }),
      innen: korn('#d8c9ae', ['#cbbca0', '#e4d6bc'], 160, 3, 12), museum: korn('#b9b3c4', ['#aaa3b6', '#c8c3d2'], 160, 3, 12), ziegelDunkel: korn('#5a3a34', ['#4a2e2a', '#6a463e', '#3a2420'], 400, 3, 10),
      metall: M({ color: 0x2c2d33, roughness: 0.5, metalness: 0.6 }), blech: M({ color: 0x9aa2aa, roughness: 0.45, metalness: 0.6 }), holz: M({ color: 0x8a5c34, roughness: 0.9 }), knochen: M({ color: 0xe9dfc4, roughness: 0.8 }),
      wasser: M({ color: 0x1fa6c8, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 }), glas: M({ color: 0xbfe8ff, roughness: 0.05, transparent: true, opacity: 0.3 }),
      schwarz: M({ color: 0x07090c, roughness: 1 }), stamm: M({ color: 0x6a4a30, roughness: 1 }), blattA: M({ color: 0x3f9a34, roughness: 1, flatShading: true }), blattB: M({ color: 0x6cbf48, roughness: 1, flatShading: true }),
      laterne: M({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 1.4 }), rotlicht: M({ color: 0xff8a70, emissive: 0xff4a30, emissiveIntensity: 1.3 }),
      bunt: [0xd63a3a, 0x2f7fd5, 0xf2c230, 0x3fa85a, 0xf4f4f0, 0x8a3ab0, 0xff8a2a, 0xff5ab4].map(c => M({ color: c, roughness: 0.7 })),
    };
    fotoMerken({ kies: [S.dach], gehweg: [S.ufer] });
    return S;
  };
  // Schild mit Schrift (flach an einer Wand, ry = wohin es schaut)
  const schild = (text, x, y, z, ry, breit, farbe) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#1a1426'; g.fillRect(0, 0, 512, 128); g.strokeStyle = farbe; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    let gr = 72; do { g.font = `bold ${gr}px sans-serif`; gr -= 4; } while (g.measureText(text).width > 460);
    g.fillStyle = farbe; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = deko(new THREE.PlaneGeometry(breit, breit / 4), M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.6 }), x, y, z, false); m.rotation.y = ry;
  };
  const licht = (x, y, z, farbe, staerke, weit) => { const l = new THREE.PointLight(farbe, staerke, weit, 1.4); l.position.set(x, y, z); w.gruppe.add(l); return l; };
  // Meter-Kiste aus Foto-Punkten
  const haus = (x0, y0, x1, y1, u, o, mat, art = 'stein') => kiste(X(x0), u, Z(y0), X(x1), o, Z(y1), mat, art);
  // Wand in x-Richtung (bei y) oder z-Richtung (bei x); tueren = [[von, bis, Höhe]] in Foto-Punkten
  // innen = helle Wand auf der Seite zum Raum (seite: 1 = Richtung +x/+z, -1 = andere)
  const wandStueck = (quer, fix, a, b, hoch, aussen, tueren = [], innen = null, seite = 1) => {
    let mat = aussen;
    if (innen) { mat = Array(6).fill(aussen); mat[(quer ? 4 : 0) + (seite > 0 ? 0 : 1)] = innen; }
    const stueck = (p, q, u) => { if (q - p < 1) return; if (quer) kiste(X(p), u, Z(fix) - T, X(q), hoch, Z(fix) + T, mat, 'stein'); else kiste(X(fix) - T, u, Z(p), X(fix) + T, hoch, Z(q), mat, 'stein'); };
    let p = a; for (const [v, bis, h] of tueren) { stueck(p, v, 0); stueck(v, bis, h); p = bis; }
    stueck(p, b, 0);
  };
  const dachPlatte = (x0, y0, x1, y1, h, S0) => { kiste(X(x0) - T, h, Z(y0) - T, X(x1) + T, h + 0.35, Z(y1) + T, S0.dach, 'stein'); daecherListe.push([X(x0), Z(y0), X(x1), Z(y1), h + 0.35]);
    const d = deko(new THREE.PlaneGeometry(X(x1) - X(x0), Z(y1) - Z(y0)), S0.decke, (X(x0) + X(x1)) / 2, h - 0.02, (Z(y0) + Z(y1)) / 2, false); d.rotation.x = Math.PI / 2; d.receiveShadow = false;
    for (let x = X(x0) + 2; x < X(x1) - 1; x += 4) for (let z = Z(y0) + 2; z < Z(y1) - 1; z += 4) deko(new THREE.BoxGeometry(1.4, 0.06, 0.5), S0.laterne, x, h - 0.06, z, false);
  };

  return {
    id: 'daecher', name: '🏙️ Stadt-Dächer', rand: 48,
    stimmung: { himmel: 0xffbf98, nebel: 0xf0bca6, near: 40, far: 135, hemi: 0xffe8d6, boden: 0x5a4a54, hemiI: 1.05, sonne: 1.9, sonneFarbe: 0xffcf9a },
    bauen() {
      const S = stoffe(), z = zufall(2029);
      NETZ.neu(); lampen.length = 0; daecherListe.length = 0;
      boden(S.pflaster, 'stein', 200, 60);
      // ===== 🏢 Rand: hohe Häuser rundherum (dicke schwarze Linie) =====
      for (let t = -51; t < 51; t += 12.75) {
        const t1 = t + 12.75, hh = () => 14 + Math.floor(z() * 4) * 3, f = () => { const m = S.fass[Math.floor(z() * 5)]; return [m, m, S.dach, S.dach, m, m]; };
        kiste(-51, 0, t, -48, hh(), t1, f(), 'stein'); kiste(48, 0, t, 51, hh(), t1, f(), 'stein');
        kiste(Math.max(t, -48), 0, -51, Math.min(t1, 48), hh(), -48, f(), 'stein'); kiste(Math.max(t, -48), 0, 48, Math.min(t1, 48), hh(), 51, f(), 'stein');
      }
      // oben rechts: Häuserblock, durch den der Fluss kommt
      const F = k => [S.fass[k], S.fass[k], S.dach, S.dach, S.fass[k], S.fass[k]];
      kiste(X(606), 0, -48, 48, 17, Z(390), F(2), 'stein'); kiste(X(606), 0, Z(390), X(665), 14, Z(484), F(1), 'stein'); kiste(X(765), 0, Z(390), 48, 15, Z(505), F(3), 'stein');
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, r = 74 + z() * 24, h = 18 + z() * 40, b = 6 + z() * 8; deko(new THREE.BoxGeometry(b, h, b), M({ color: 0xd4a09a, roughness: 1, emissive: 0xd4a09a, emissiveIntensity: 0.25 }), Math.cos(a) * r, h / 2, Math.sin(a) * r, false); }
      // ===== 🧱 H-Häuser: zu, mit flachem Dach, Rohren und Fensterbrettern =====
      H.forEach(([px0, py0, px1, py1, h, k], i) => {
        const x0 = X(px0), z0 = Z(py0), x1 = X(px1), z1 = Z(py1);
        kiste(x0, 0, z0, x1, h, z1, F(k), 'stein'); daecherListe.push([x0, z0, x1, z1, h]);
        for (const [a, b] of [[x0 - 0.14, z0 + 0.5], [x1 + 0.14, z1 - 0.5]]) saeule(a, b, 0.14, 0, h, S.blech, 'stein');
        for (let y = 3; y < h - 1; y += 3) for (const s of [z0 - 0.06, z1 + 0.06]) deko(new THREE.BoxGeometry(x1 - x0, 0.12, 0.14), S.ufer, (x0 + x1) / 2, y, s, false);
        // Dach-Kram: Schornstein oder Klimakasten in einer Ecke
        if (i % 2) kiste(x0 + 0.6, h, z0 + 0.6, x0 + 1.4, h + 1.4, z0 + 1.4, MAT.ziegel, 'stein');
        else kiste(x1 - 2.2, h, z1 - 1.6, x1 - 0.8, h + 0.9, z1 - 0.6, S.blech, 'stein');
      });
      // 🌉 Dach-Brücken zwischen den drei Häusern oben
      for (const [a, b, y] of [[118, 195, 296], [270, 333, 287]]) {
        kiste(X(a) - 0.2, 6.75, Z(y) - 0.8, X(b) + 0.2, 7, Z(y) + 0.8, S.holz, 'holz');
        for (const s of [-0.75, 0.75]) deko(new THREE.BoxGeometry(X(b) - X(a), 0.08, 0.08), S.metall, (X(a) + X(b)) / 2, 7.8, Z(y) + s, false);
        for (let x = X(a) + 0.3; x < X(b); x += 1.5) for (const s of [-0.75, 0.75]) deko(new THREE.BoxGeometry(0.07, 0.8, 0.07), S.metall, x, 7.4, Z(y) + s, false);
      }
      // ===== 🏛️ Museum: zwei Räume, drei Löcher in der Wand, Dino-Skelett =====
      const MH = 6, MU = S.museum, LOCH = 3;
      wandStueck(true, 372, 212, 440, MH, MU, [[238, 284, LOCH]]);
      wandStueck(false, 212, 372, 492, MH, MU);
      wandStueck(true, 492, 212, 440, MH, MU, [[300, 402, 3.6]]);   // Wand zwischen den Räumen mit Durchgang
      wandStueck(false, 440, 372, 580, MH, MU, [[404, 452, LOCH]]);
      wandStueck(false, 312, 492, 580, MH, MU);
      wandStueck(true, 580, 312, 440, MH, MU, [[352, 400, LOCH]]);
      wandStueck(false, 330, 372, 402, 3.5, MU);
      dachPlatte(212, 372, 440, 492, MH, S); dachPlatte(312, 498, 440, 580, MH, S);
      flaeche(PL([[212, 372], [440, 372], [440, 580], [312, 580], [312, 492], [212, 492]]), 0.02, S.innen);
      for (const x of [252, 300, 355, 405]) for (const y of [405, 462]) if (x !== 252 || y !== 405) saeule(X(x), Z(y), 0.35, 0, MH, S.innen, 'stein');
      for (const [x, y, f] of [[232, 430, 0], [232, 468, 1], [415, 476, 3]]) { kiste(X(x) - 0.6, 0, Z(y) - 0.6, X(x) + 0.6, 1, Z(y) + 0.6, S.holz, 'holz'); deko(new THREE.BoxGeometry(1.1, 0.9, 1.1), S.glas, X(x), 1.46, Z(y), false); deko(new THREE.OctahedronGeometry(0.3), S.bunt[f], X(x), 1.4, Z(y)); }
      this.dino(X(376), Z(536), S);
      licht(X(300), 5.3, Z(432), 0xfff0d8, 26, 18); licht(X(376), 5.3, Z(536), 0xfff0d8, 22, 16);
      schild('MUSEUM', X(360), 4.6, Z(372) - T - 0.03, Math.PI, 6, '#ffe07a'); schild('MUSEUM', X(440) + T + 0.03, 4.6, Z(500), Math.PI / 2, 6, '#ffe07a');
      // ===== 🛒 Supermarkt und 👗 Modegeschäft =====
      const SH = 5.5;
      wandStueck(true, 872, 434, 745, SH, S.fass[1], [[500, 552, LOCH]], S.putzGruen, 1); wandStueck(true, 960, 434, 745, SH, S.fass[1], [], S.putzGruen, -1);
      wandStueck(false, 434, 872, 960, SH, S.fass[1], [], S.putzGruen, 1); wandStueck(false, 745, 872, 960, SH, S.fass[1], [], S.putzGruen, -1);
      dachPlatte(434, 872, 745, 960, SH, S);
      flaeche(PL([[434, 872], [745, 872], [745, 960], [434, 960]]), 0.02, S.ufer);
      const regale = [];
      for (const x of [478, 570, 615, 660, 705]) {   // Regale (quer zum Laden), vorne und hinten ein Gang
        kiste(X(x) - 0.45, 0, Z(892), X(x) + 0.45, 2.2, Z(940), S.blech, 'metall');
        regale.push({ x: X(x), z0: Z(892), z1: Z(940) });
      }
      warenRegale(w, streuen, regale);   // 📦 richtige Waren, steht in waren.js
      for (const y of [906, 934]) { kiste(X(446), 0, Z(y) - 0.4, X(462), 1, Z(y) + 0.4, S.bunt[1], 'metall'); deko(new THREE.BoxGeometry(0.5, 0.4, 0.4), S.metall, X(454), 1.2, Z(y)); }
      licht(X(525), 4.8, Z(916), 0xf4fbff, 20, 16); licht(X(660), 4.8, Z(916), 0xf4fbff, 20, 16);
      schild('SUPERMARKT', X(526), 4.3, Z(872) - T - 0.03, Math.PI, 9, '#7dffa0');
      wandStueck(false, 632, 648, 868, SH, S.fass[3], [[736, 786, LOCH]], S.putzRosa, 1); wandStueck(false, 742, 648, 868, SH, S.fass[3], [], S.putzRosa, -1);
      wandStueck(true, 648, 632, 742, SH, S.fass[3], [], S.putzRosa, 1);
      dachPlatte(632, 648, 742, 866, SH, S);
      flaeche(PL([[632, 648], [742, 648], [742, 868], [632, 868]]), 0.02, S.holz);
      const staender = [];
      for (const y of [682, 718, 800, 838]) for (const x of [660, 712]) {   // Kleiderständer
        for (const s of [-1.1, 1.1]) saeule(X(x) + s, Z(y), 0.07, 0, 1.9, S.metall, 'metall');
        kiste(X(x) - 1.15, 1.85, Z(y) - 0.05, X(x) + 1.15, 1.95, Z(y) + 0.05, S.metall, 'metall');
        staender.push([X(x), Z(y)]);
      }
      modeLaden(w, streuen, { staender, puppen: [[690, 664, 0], [716, 760, -Math.PI / 2], [690, 854, Math.PI]].map(([x, y, ry]) => [X(x), Z(y), ry]) });   // 👗 steht in mode.js
      { // rosa Rückwand, sonst sieht man hinten die Hauswand vom Supermarkt
        const b = X(742) - X(632), g = new THREE.PlaneGeometry(b, SH), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * b / 2, uv.getY(i) * SH / 2);
        deko(g, S.putzRosa, X(687), SH / 2, Z(872) - T - 0.04, false).rotation.y = Math.PI;
      }
      licht(X(688), 4.8, Z(705), 0xffe0f0, 18, 14); licht(X(688), 4.8, Z(820), 0xffe0f0, 18, 14);
      schild('MODEGESCHÄFT', X(632) - T - 0.03, 4.3, Z(700), -Math.PI / 2, 8, '#ff9ae0');
      // ===== 🍹 Bar =====
      const BH = 4.5;
      wandStueck(false, 706, 508, 596, BH, S.ziegelDunkel); wandStueck(true, 596, 706, 825, BH, S.ziegelDunkel, [[722, 774, 3]]); wandStueck(true, 508, 765, 825, BH, S.ziegelDunkel); wandStueck(false, 823, 508, 596, BH, S.ziegelDunkel);
      wandStueck(true, 508, 706, 765, BH, S.ziegelDunkel);
      dachPlatte(706, 508, 823, 596, BH, S);
      flaeche(PL([[706, 508], [825, 508], [825, 596], [706, 596]]), 0.02, S.holz);
      kiste(X(735), 0, Z(532), X(808), 1.15, Z(540), S.holz, 'holz');
      saftBar(w, streuen, { x0: X(735), x1: X(808), wandZ: Z(508) + T, thekeZ0: Z(532), thekeZ1: Z(540), thekeY: 1.15, hocker: [740, 754, 768, 782, 796].map(x => [X(x), Z(556)]), decke: BH });   // 🍹 steht in bar.js
      licht(X(765), 3.8, Z(552), 0xff9a5a, 16, 12);
      schild('BAR', X(766), 3.7, Z(596) + T + 0.03, 0, 4.5, '#ff7a5a');
      // kleine Mauer zwischen Haus und Fluss
      haus(603, 484, 646, 498, 0, 6, S.ziegelDunkel);
      // ===== 🌊 Fluss mit zwei Brücken =====
      const seite = (b) => FL.map((p, i) => { const a = FL[Math.max(0, i - 1)], c = FL[Math.min(FL.length - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] - dz / l * b, p[1] + dx / l * b]; });
      flaeche([...seite(BREIT + 0.5), ...seite(-BREIT - 0.5).reverse()], 0.03, S.ufer);
      flaeche([...seite(BREIT), ...seite(-BREIT).reverse()], 0.05, S.wasser);
      for (const [x, y, ry] of [[40, 905, Math.PI / 2], [722, 390, 0]]) {   // dunkle Torbögen, wo der Fluss aus den Häusern kommt
        const a = deko(new THREE.CircleGeometry(BREIT, 20, 0, Math.PI), S.schwarz, X(x) + (ry ? 0.04 : 0), 0.04, Z(y) + (ry ? 0 : 0.04), false); a.rotation.y = ry;
        deko(new THREE.TorusGeometry(BREIT + 0.1, 0.25, 7, 20, Math.PI), S.ufer, X(x) + (ry ? 0.1 : 0), 0, Z(y) + (ry ? 0 : 0.1)).rotation.y = ry;
      }
      for (const b of BRUECKEN) {
        const [bx, bz] = P(b), i = FL.reduce((m, q, k) => Math.hypot(q[0] - bx, q[1] - bz) < Math.hypot(FL[m][0] - bx, FL[m][1] - bz) ? k : m, 0), a = FL[i - 1], c = FL[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        const fx = (c[0] - a[0]) / l, fz = (c[1] - a[1]) / l, qx = -fz, qz = fx, [mx, mz] = FL[i], lang = BREIT + 1.2;
        const E = (q, f) => [mx + qx * q + fx * f, mz + qz * q + fz * f];
        block([E(-lang, -1.5), E(lang, -1.5), E(lang, 1.5), E(-lang, 1.5)], 0, 0.35, S.holz, { zelle: 0.4 });
        for (const f of [-1.4, 1.4]) {
          for (let q = -lang + 0.2; q <= lang; q += (lang - 0.2) / 2) saeule(...E(q, f), 0.11, 0.35, 1.45, S.metall, 'metall');
          const g = deko(new THREE.BoxGeometry(lang * 2, 0.14, 0.14), S.metall, mx + fx * f, 1.45, mz + fz * f); g.rotation.y = -Math.atan2(qz, qx); g.userData.art = 'metall'; w.fassbar.push(g);
        }
      }
      // ===== 🌳 Park =====
      flaeche(PL([[405, 236], [605, 236], [605, 405], [446, 405], [446, 366], [405, 366]]), 0.025, S.rasen);
      for (const [n, p] of BAEUME.entries()) {
        const [x, zz] = P(p), h = 5 + z() * 2.5;
        saeule(x, zz, 0.28, 0, h, S.stamm, 'holz');
        for (let j = 0; j < 3; j++) { const a = j * 2.1 + z(), m = deko(new THREE.SphereGeometry(1.1 + z() * 0.5, 9, 7), (j + n) % 2 ? S.blattA : S.blattB, x + Math.cos(a) * 0.7, h + j * 0.3, zz + Math.sin(a) * 0.7); m.scale.y = 0.75; }
      }
      streuen(500, new THREE.ConeGeometry(0.07, 0.4, 3), MAT.gras2, q => { const x = X(410 + q() * 190), zz = Z(240 + q() * 160); return x < X(446) && zz > Z(366) ? null : [x, 0.15, zz, 0.7 + q() * 0.8]; });   // nicht im Museum
      // ===== 🌑 Dunkle Gassen (unten und rechts) =====
      for (const f of [[[748, 600], [825, 600], [825, 1030], [748, 1030]], [[290, 962], [748, 962], [748, 1030], [290, 1030]]]) flaeche(PL(f), 0.035, S.gasse);
      const gassenLicht = [[786, 650], [786, 790], [786, 920], [690, 995], [540, 995], [450, 995]];
      gassenLicht.forEach(([x, y], k) => {
        const rechts = x > 750, px = rechts ? X(825) - 0.25 : X(x), pz = rechts ? Z(y) : Z(1030) - 0.25;
        const m = M({ color: 0xff8a70, emissive: 0xff4a30, emissiveIntensity: 1.3 }); deko(new THREE.SphereGeometry(0.22, 10, 8), m, px, 3.4, pz, false);
        lampen.push({ m, k, l: k % 2 ? licht(px - (rechts ? 0.6 : 0), 3.3, pz - (rechts ? 0 : 0.6), 0xff5a3a, 9, 10) : null });
      });
      for (const [x, y] of [[815, 700], [815, 712], [815, 860], [640, 1018], [500, 1018], [760, 1005]]) { kiste(X(x) - 0.7, 0, Z(y) - 0.6, X(x) + 0.7, 1.2, Z(y) + 0.6, S.bunt[3], 'metall'); deko(new THREE.BoxGeometry(1.45, 0.1, 1.25), S.metall, X(x), 1.25, Z(y)); }
      for (const y of [640, 740, 850, 930]) { kiste(X(748), 6, Z(y) - 0.08, 48, 6.16, Z(y) + 0.08, S.metall, 'metall'); for (let k = 0; k < 4; k++) deko(new THREE.PlaneGeometry(0.6, 0.8), S.bunt[(k + y) % 8], X(760 + k * 17), 5.55, Z(y), false).material.side = THREE.DoubleSide; }
      for (const x of [380, 560, 700]) kiste(X(x) - 0.08, 6, Z(962), X(x) + 0.08, 6.16, 48, S.metall, 'metall');
      schild('DUNKLE GASSEN', X(786), 5, Z(602), Math.PI, 7, '#ff6a5a');
      this.extras(S, zufall(77));
      this.mehrDeko(S, zufall(88));
      // 💡 Straßenlaternen
      for (const [x, y] of [[180, 380], [180, 620], [180, 800], [380, 650], [500, 560], [560, 700], [380, 920], [180, 920], [600, 800], [480, 230 + 190]]) {
        const [a, b] = P([x, y]); if (imWasser(a, b)) continue;
        saeule(a, b, 0.1, 0, 4.2, S.metall, 'metall'); deko(new THREE.SphereGeometry(0.28, 10, 8), S.laterne, a, 4.35, b, false);
      }
    },
    // 🎈 Noch mehr Deko (nur zum Anschauen, man stößt nirgends an)
    mehrDeko(S, z) {
      tauben.length = 0; rauch.length = 0; ballons.length = 0;
      const leucht = M({ color: 0xffe9a0, emissive: 0xffc850, emissiveIntensity: 1.6 }), birne = new THREE.SphereGeometry(0.09, 8, 6);
      // 💡 Lichterketten, hoch über den Wegen
      const ketten = [[[160, 360], [160, 520]], [[160, 520], [160, 700]], [[320, 640], [440, 640]], [[150, 930], [215, 930]], [[300, 930], [470, 930]], [[300, 360], [405, 360]], [[505, 620], [600, 620]], [[630, 520], [700, 520]]];
      const birnen = [];
      for (const [a, b] of ketten) {
        const [x0, z0] = P(a), [x1, z1] = P(b), A = new THREE.Vector3(x0, 4.8, z0), B = new THREE.Vector3(x1, 4.8, z1), mi = A.clone().lerp(B, 0.5); mi.y -= 0.9;
        const k = new THREE.QuadraticBezierCurve3(A, mi, B), n = Math.max(6, Math.round(A.distanceTo(B) / 0.7));
        w.gruppe.add(new THREE.Mesh(new THREE.TubeGeometry(k, 20, 0.02, 4), S.metall));
        for (let i = 1; i < n; i++) birnen.push(k.getPoint(i / n));
        for (const e of [A, B]) deko(new THREE.CylinderGeometry(0.05, 0.05, 4.8, 6), S.metall, e.x, 2.4, e.z);
      }
      let b = 0; streuen(birnen.length, birne, leucht, () => { const p = birnen[b++ % birnen.length]; return [p.x, p.y - 0.1, p.z, 1]; });
      // 🚸 Zebrastreifen, Kanaldeckel und Zeitungen am Boden
      const weiss = M({ color: 0xf2efe6, roughness: 0.9 });
      for (const [px, py, quer] of [[180, 550, 1], [180, 870, 1], [420, 650, 0], [640, 560, 1]]) { const [x, zz] = P([px, py]); if (imWasser(x, zz)) continue; for (let k = -3; k <= 3; k++) deko(new THREE.BoxGeometry(quer ? 2.6 : 0.4, 0.02, quer ? 0.4 : 2.6), weiss, x + (quer ? 0 : k * 0.75), 0.025, zz + (quer ? k * 0.75 : 0), false); }
      const boden = q => { const x = (q() - 0.5) * 94, zz = (q() - 0.5) * 94; return inPoly(x, zz, AUS) && !imWasser(x, zz) && linie(x, zz, FL) > BREIT + 1 && nahKoll(x, zz) > 0.5 ? [x, zz] : null; };
      streuen(45, new THREE.CylinderGeometry(0.45, 0.45, 0.02, 16), S.metall, q => { const p = boden(q); return p && [p[0], 0.018, p[1], 1]; });
      const zeitung = new THREE.BoxGeometry(0.4, 0.01, 0.3);
      streuen(180, zeitung, weiss, q => { const p = boden(q); return p && [p[0], 0.03 + q() * 0.02, p[1], 0.6 + q() * 0.7, q() * 6]; });
      // 🌀 Lüftungen auf den Dächern, mit Dampf
      const wolke = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false }), kugel = new THREE.SphereGeometry(1, 10, 8);
      H.forEach(([px0, py0, px1, py1, h], i) => {
        const x = X(px0) + (X(px1) - X(px0)) * 0.7, zz = Z(py0) + (Z(py1) - Z(py0)) * 0.3;
        deko(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 12), S.blech, x, h + 0.35, zz); deko(new THREE.ConeGeometry(0.42, 0.25, 12), S.metall, x, h + 0.85, zz);
        if (i % 2 === 0) for (let k = 0; k < 4; k++) { const m = deko(kugel, wolke, x, h + 1, zz, false); m.receiveShadow = false; rauch.push({ m, x, y: h + 1, z: zz, t: k / 4 + i * 0.13 }); }
      });
      // 🕊️ Tauben: manche sitzen auf den Dächern, manche fliegen im Kreis
      const grau = M({ color: 0x9a9caa, roughness: 0.8 }), dunkel = M({ color: 0x5e6070, roughness: 0.8 }), schnabel = M({ color: 0xe8a040 });
      const taube = fliegt => {
        const g = new THREE.Group(), teil = (geo, m, x, y, zz, a, b2, c) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, zz); o.scale.set(a, b2, c); g.add(o); return o; };
        teil(kugel, grau, 0, 0.18, 0, 0.13, 0.13, 0.22); teil(kugel, dunkel, 0, 0.32, 0.17, 0.08, 0.08, 0.08); teil(new THREE.ConeGeometry(0.03, 0.09, 6), schnabel, 0, 0.31, 0.28, 1, 1, 1).rotation.x = Math.PI / 2;
        teil(kugel, dunkel, 0, 0.2, -0.24, 0.09, 0.03, 0.14);
        const fl = fliegt ? [-1, 1].map(s2 => { const a = new THREE.Group(); a.position.set(s2 * 0.08, 0.22, 0); const o = new THREE.Mesh(kugel, dunkel); o.position.x = s2 * 0.22; o.scale.set(0.24, 0.02, 0.11); a.add(o); g.add(a); return a; }) : null;
        w.gruppe.add(g); return { g, fl };
      };
      for (const [px0, py0, px1, py1, h] of H) for (let k = 0; k < 3; k++) { const t = taube(false); t.g.position.set(X(px0) + 0.5 + z() * (X(px1) - X(px0) - 1), h, Z(py1) - 0.2); t.g.rotation.y = z() * 1.6 - 0.8; }
      for (let k = 0; k < 14; k++) { const t = taube(true), [x, zz] = P(k < 7 ? [190, 560] : [600, 760]); tauben.push({ ...t, x, z: zz, r: 4 + z() * 7, y: 9 + z() * 5, t: z() * 6, v: 0.35 + z() * 0.3 }); t.g.scale.setScalar(1.3); }
      // ☁️ Wolken und 🎈 Heißluftballons
      const watte = new THREE.MeshBasicMaterial({ color: 0xfff0e4, transparent: true, opacity: 0.85, fog: false });
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28 + z(), r = 70 + z() * 30, y = 40 + z() * 22; for (let j = 0; j < 4; j++) { const m = deko(kugel, watte, Math.cos(a) * r + j * 4 - 6, y + (j % 2) * 1.5, Math.sin(a) * r, false); m.scale.set(4 + z() * 3, 2 + z(), 3 + z() * 2); m.receiveShadow = false; } }
      for (const [x, y, zz, f] of [[-60, 30, -45, 0], [55, 36, 30, 5], [10, 44, 68, 2]]) {
        const g = new THREE.Group(); const o = new THREE.Mesh(kugel, S.bunt[f]); o.scale.set(4, 4.8, 4); g.add(o);
        const band = new THREE.Mesh(new THREE.TorusGeometry(3.95, 0.35, 8, 24), S.bunt[2]); band.rotation.x = Math.PI / 2; g.add(band);
        const korb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), S.holz); korb.position.y = -6.6; g.add(korb);
        for (const a of [-0.7, 0.7]) for (const c of [-0.7, 0.7]) { const seil = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 4), S.metall); seil.position.set(a, -4.9, c); g.add(seil); }
        g.position.set(x, y, zz); w.gruppe.add(g); ballons.push({ g, y, t: f });
      }
    },
    // ✨ Alles, was die Map lebendiger macht
    extras(S, z) {
      const kugel = new THREE.SphereGeometry(1, 10, 8), zyl = new THREE.CylinderGeometry(1, 1, 1, 14);
      const teil = (geo, m, x, y, zz, a, b, c) => { const o = deko(geo, m, x, y, zz); o.scale.set(a, b, c); return o; };
      const box = new THREE.BoxGeometry(1, 1, 1), B = (m, x, y, zz, a, b, c) => teil(box, m, x, y, zz, a, b, c);
      // 💗 Pinke Rahmen um die Löcher (quer = Loch in einer Wand in x-Richtung)
      for (const [quer, fix, a, b, h] of [[true, 372, 238, 284, 3], [false, 440, 404, 452, 3], [true, 580, 352, 400, 3], [true, 872, 500, 552, 3], [false, 632, 736, 786, 3], [true, 596, 722, 774, 3]]) {
        if (quer) { for (const p of [a, b]) B(S.pink, X(p), h / 2, Z(fix), 0.18, h, DICK + 0.12); B(S.pink, (X(a) + X(b)) / 2, h, Z(fix), X(b) - X(a) + 0.18, 0.18, DICK + 0.12); }
        else { for (const p of [a, b]) B(S.pink, X(fix), h / 2, Z(p), DICK + 0.12, h, 0.18); B(S.pink, X(fix), h, (Z(a) + Z(b)) / 2, DICK + 0.12, 0.18, Z(b) - Z(a) + 0.18); }
      }
      // 🖼️ Bilder und rote Seile im Museum
      const bild = (x, y, zz, ry, k) => { const g = new THREE.Group(); g.position.set(x, y, zz); g.rotation.y = ry; w.gruppe.add(g);
        const f = (m, px, py, pz, a, b, c) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(px, py, pz); g.add(o); };
        f(S.holz, 0, 0, 0, 2.2, 1.6, 0.08); f(S.bunt[(k + 1) % 8], 0, 0, 0.05, 1.9, 1.3, 0.02); f(S.blattA, 0, -0.35, 0.07, 1.9, 0.5, 0.02); f(S.bunt[2], 0.5, 0.3, 0.07, 0.35, 0.35, 0.02); };
      [232, 330, 400].forEach((x, k) => bild(X(x), 2.6, Z(492) - T - 0.05, Math.PI, k));
      [[232, 0], [320, 0]].forEach(([x], k) => bild(X(x) + (k ? 0.8 : 0.4), 2.6, Z(372) + T + 0.05, 0, k + 3));
      [430, 470].forEach((y, k) => bild(X(212) + T + 0.05, 2.6, Z(y), Math.PI / 2, k + 5));
      for (const s of [-2.3, 2.3]) { for (let a = -5; a <= 5; a += 2.5) teil(zyl, S.blech, X(376) + a, 0.45, Z(536) + s, 0.06, 0.9, 0.06); B(S.bunt[0], X(376), 0.85, Z(536) + s, 10, 0.07, 0.07); }
      // 🏛️ Säulen und Giebel vor dem Museum-Eingang rechts
      for (const y of [398, 458]) saeule(X(440) + 1, Z(y), 0.4, 0, 5.4, S.innen, 'stein');
      kiste(X(440) + T, 5.4, Z(390), X(440) + 1.6, 6, Z(466), S.innen, 'stein');
      // ⛲ Brunnen auf dem großen Platz
      const [bx, bz] = P([190, 560]);
      saeule(bx, bz, 2.4, 0, 0.6, S.ufer, 'stein'); teil(zyl, S.wasser, bx, 0.62, bz, 2.15, 0.06, 2.15); saeule(bx, bz, 0.35, 0.6, 2.4, S.ufer, 'stein');
      teil(zyl, S.ufer, bx, 2.4, bz, 1.1, 0.2, 1.1); teil(kugel, S.wasserHell, bx, 2.8, bz, 0.35, 0.55, 0.35);
      // 🍎 Marktstände mit bunten Planen (draufhüpfen!)
      for (const [px, py, k] of [[180, 470, 0], [185, 690, 1], [385, 640, 3], [560, 780, 2], [380, 935, 6]]) {
        const [x, zz] = P([px, py]);
        kiste(x - 1.3, 0, zz - 0.5, x + 1.3, 1, zz + 0.5, S.holz, 'holz');
        for (const a of [-1.45, 1.45]) for (const b of [-0.9, 0.9]) saeule(x + a, zz + b, 0.07, 0, 2.5, S.holz, 'holz');
        kiste(x - 1.7, 2.5, zz - 1.15, x + 1.7, 2.7, zz + 1.15, S.bunt[k], 'pilz', { huepf: true });
        for (let a = -1.4; a < 1.5; a += 0.7) B(S.bunt[4], x + a, 2.71, zz, 0.3, 0.02, 2.32);
        for (let n = 0; n < 14; n++) teil(kugel, S.bunt[[0, 2, 3, 6][(n + k) % 4]], x - 1.1 + n * 0.17, 1.13, zz + (n % 3 - 1) * 0.22, 0.14, 0.14, 0.14);
      }
      // 🚗 Geparkte Autos
      for (const [px, py, quer, k] of [[176, 330, 1, 0], [200, 760, 0, 1], [600, 600, 0, 2], [330, 930, 1, 5]]) {
        const [x, zz] = P([px, py]), hx = quer ? 2 : 0.9, hz = quer ? 0.9 : 2;
        kiste(x - hx, 0.3, zz - hz, x + hx, 1, zz + hz, S.bunt[k], 'stein'); kiste(x - (quer ? 1.1 : 0.82), 1, zz - (quer ? 0.82 : 1.1), x + (quer ? 1.1 : 0.82), 1.6, zz + (quer ? 0.82 : 1.1), S.metall, 'stein');
        for (const a of [-1, 1]) for (const b of [-1, 1]) { const o = deko(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 12), S.schwarz, x + (quer ? a * 1.3 : b * 0.9), 0.34, zz + (quer ? b * 0.9 : a * 1.3)); o.rotation[quer ? 'x' : 'z'] = Math.PI / 2; }
      }
      // 🚪 Haustüren (zu) und Vordächer zum Hochhüpfen
      H.forEach(([px0, py0, px1, py1], i) => {
        const x = (X(px0) + X(px1)) / 2, zz = Z(py1);
        B(S.holz, x, 1.15, zz + 0.05, 1.2, 2.3, 0.1); teil(kugel, S.laterne, x + 0.4, 1.1, zz + 0.13, 0.07, 0.07, 0.07);
        if (zz < 45) kiste(x - 1.3, 2.6, zz, x + 1.3, 2.8, zz + 1.1, S.bunt[(i * 3) % 8], 'pilz', { huepf: true });
      });
      // 🛢️ Wassertanks, Antennen und Wäsche auf den Dächern
      for (const [i, art] of [[3, 'tank'], [6, 'tank'], [0, 'antenne'], [4, 'antenne'], [3, 'waesche'], [2, 'waesche']]) {
        const [px0, py0, px1, py1, h] = H[i], x = (X(px0) + X(px1)) / 2, zz = i === 3 ? (art === 'tank' ? Z(480) : Z(700)) : (Z(py0) + Z(py1)) / 2;
        if (art === 'tank') { for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) saeule(x + a, zz + b, 0.09, h, h + 1.4, S.metall, 'metall'); saeule(x, zz, 1.15, h + 1.4, h + 3.6, S.holz, 'holz'); teil(new THREE.ConeGeometry(1, 1, 16), S.metall, x, h + 4, zz, 1.3, 0.8, 1.3); }
        else if (art === 'antenne') { saeule(x, zz, 0.08, h, h + 4.5, S.blech, 'metall'); for (const y of [3.2, 3.8, 4.4]) B(S.blech, x, h + y, zz, 1.4 - y * 0.2, 0.06, 0.06); }
        else { for (const s of [-2, 2]) saeule(x + s, zz, 0.06, h, h + 1.9, S.metall, 'metall'); B(S.metall, x, h + 1.85, zz, 4, 0.03, 0.03); for (let k = 0; k < 5; k++) B(S.bunt[(k + i) % 8], x - 1.6 + k * 0.8, h + 1.5, zz, 0.55, 0.65, 0.03); }
      }
      // 🌑 Dunkle Gassen: Planen oben drüber, Kisten, Pfützen, Graffiti
      const plane = M({ color: 0x14121c, roughness: 1, side: THREE.DoubleSide });
      for (const [a, b] of [[615, 690], [715, 800], [825, 900], [930, 1000]]) B(plane, (X(748) + 48) / 2, 6.2, (Z(a) + Z(b)) / 2, 48 - X(748), 0.08, Z(b) - Z(a));
      for (const [a, b] of [[300, 440], [480, 600], [640, 740]]) B(plane, (X(a) + X(b)) / 2, 6.2, (Z(962) + 48) / 2, X(b) - X(a), 0.08, 48 - Z(962));
      for (const [px, py] of [[762, 670], [762, 678], [812, 930], [760, 980], [420, 1020], [590, 975]]) { const [x, zz] = P([px, py]), s = 0.5 + z() * 0.25; kiste(x - s, 0, zz - s, x + s, s * 2, zz + s, S.holz, 'holz'); }
      const pfuetze = M({ color: 0x4a5a80, roughness: 0.02, metalness: 0.6 });
      for (const [px, py] of [[786, 720], [775, 880], [600, 1000], [470, 985], [690, 1012]]) { const [x, zz] = P([px, py]); teil(zyl, pfuetze, x, 0.045, zz, 0.6 + z(), 0.01, 0.4 + z() * 0.6); }
      schild('🍌 BANANEN!', 48 - 0.04, 2.6, Z(760), -Math.PI / 2, 4, '#ffe14a'); schild('AFFEN-POWER', X(560), 2.4, 48 - 0.04, Math.PI, 5, '#7ad8ff');
      // 🦆 Enten auf dem Fluss
      enten.length = 0;
      for (let k = 0; k < 7; k++) {
        const g = new THREE.Group(), t = (m, x, y, zz, a, b, c) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m); o.position.set(x, y, zz); o.scale.set(a, b, c); g.add(o); };
        t(S.bunt[k === 3 ? 4 : 2], 0, 0.18, 0, 0.25, 0.18, 0.36); t(S.bunt[k === 3 ? 4 : 2], 0, 0.45, 0.24, 0.15, 0.15, 0.15); t(S.bunt[6], 0, 0.43, 0.4, 0.07, 0.04, 0.09);
        w.gruppe.add(g); enten.push({ g, t: k / 7, ab: (k % 3 - 1) * 1.2 });
      }
    },
    // 🦕 Skelett auf einem Sockel – man kann auf dem Rücken herumklettern
    dino(x, z, S) {
      const K = S.knochen, teil = (geo, px, py, pz, rx = 0, ry = 0, rz = 0) => { const m = deko(geo, K, x + px, py, z + pz); m.rotation.set(rx, ry, rz); m.userData.art = 'holz'; w.fassbar.push(m); return m; };
      kiste(x - 4.6, 0, z - 1.7, x + 4.6, 0.5, z + 1.7, S.holz, 'holz');
      for (const [a, b] of [[-1.7, -0.8], [-1.7, 0.8], [1.4, -0.7], [1.4, 0.7]]) saeule(x + a, z + b, 0.2, 0.5, 2.9, K, 'holz');
      for (let a = -2.1; a < 2; a += 0.55) kiste(x + a, 2.8 + 0.1 * Math.cos(a), z - 0.22, x + a + 0.45, 3.2 + 0.1 * Math.cos(a), z + 0.22, K, 'holz');   // Wirbelsäule
      for (let a = -1.2; a <= 0.9; a += 0.42) teil(new THREE.TorusGeometry(0.85, 0.07, 6, 16, Math.PI), a, 2.9, 0, 0, Math.PI / 2, 0);   // Rippen
      for (let k = 0; k < 8; k++) teil(new THREE.SphereGeometry(0.24 - k * 0.022, 8, 6), -2.3 - k * 0.3, 2.9 - k * k * 0.03, 0);   // Schwanz
      for (let k = 0; k < 5; k++) teil(new THREE.SphereGeometry(0.22, 8, 6), 2 + k * 0.28, 3.1 + k * 0.26, 0);   // Hals
      teil(new THREE.TorusGeometry(0.5, 0.14, 8, 14), -1.7, 2.8, 0, 0, Math.PI / 2, 0); teil(new THREE.TorusGeometry(0.45, 0.12, 8, 14), 1.4, 2.9, 0, 0, Math.PI / 2, 0);   // Becken + Schultern
      for (const s of [-1, 1]) { teil(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 6), 2.1, 2.45, s * 0.6, 0, 0, 0.7); for (const a of [-1.7, 1.4]) for (let k = -1; k <= 1; k++) teil(new THREE.ConeGeometry(0.07, 0.35, 5), a + 0.25, 0.6, s * 0.75 + k * 0.14, 0, 0, -Math.PI / 2); }
      kiste(x + 3.1, 4.2, z - 0.45, x + 4.5, 4.85, z + 0.45, K, 'holz');   // Schädel
      teil(new THREE.BoxGeometry(1.2, 0.18, 0.7), 3.85, 3.9, 0, 0, 0, -0.18);   // Unterkiefer
      for (const s of [-0.46, 0.46]) deko(new THREE.SphereGeometry(0.17, 8, 6), S.schwarz, x + 3.6, 4.62, z + s, false);
      for (let k = 0; k < 6; k++) for (const s of [-0.3, 0.3]) teil(new THREE.ConeGeometry(0.06, 0.22, 5), 3.45 + k * 0.19, 4.1, s, Math.PI);   // Zähne
    },
    // Darf hier Deko stehen?
    dekoFrei: (x, z) => inPoly(x, z, AUS) && linie(x, z, FL) > BREIT + 1.5 && nahKoll(x, z) > 1.1 && [...AFFEN, ...MONSTER, ...BRUECKEN].every(p => Math.hypot(X(p[0]) - x, Z(p[1]) - z) > 3)
      && !(z > Z(872) && z < Z(960) && x > X(434) && x < X(745)) && !(x > X(632) && x < X(742) && z > Z(648) && z < Z(868)) && !(x > X(212) && x < X(440) && z > Z(372) && z < Z(580)) && !(x > X(706) && z > Z(508) && z < Z(596)),
    wasser: p => p.y < 0.62 && imWasser(p.x, p.z),
    spawn(i) { const [x, z] = P(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + (r % 2) * 0.9, 1, z + Math.floor(r / 2) * 0.9]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % MONSTER.length]); return [x + Math.floor(i / 6) * 0.9, 0.6, z]; },
    knastOrt() { const [x, z] = P([390, 660]); return [x, 1, z]; },
    innen: (x, z) => inPoly(x, z, AUS),
    wander() {   // meistens unten, manchmal auf ein Dach (dann klettern die Bots hinauf)
      if (Math.random() < 0.65 || !daecherListe.length) return NETZ.wander();
      const [x0, z0, x1, z1, y] = daecherListe[Math.floor(Math.random() * daecherListe.length)];
      return new THREE.Vector3(x0 + 0.5 + Math.random() * Math.max(0.1, x1 - x0 - 1), y + 0.4, z0 + 0.5 + Math.random() * Math.max(0.1, z1 - z0 - 1));
    },
    navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { P, X, Z, wege: NETZ.wege, inPoly, MONSTER, AFFEN, daecher: daecherListe },
    menuKamera: (t, k) => { k.position.set(Math.cos(t) * 40, 40, Math.sin(t) * 44); k.lookAt(0, 2, 0); },
    update(dt, zeit, nacht) {
      for (const t of tauben) { const a = zeit * t.v + t.t; t.g.position.set(t.x + Math.cos(a) * t.r, t.y + Math.sin(a * 2.3) * 0.8, t.z + Math.sin(a) * t.r); t.g.rotation.y = -a; const f = Math.sin(zeit * 13 + t.t) * 0.9; t.fl[0].rotation.z = f; t.fl[1].rotation.z = -f; }
      for (const r of rauch) { const t = (r.t + zeit * 0.25) % 1; r.m.position.set(r.x + t * 0.8, r.y + t * 2.6, r.z); r.m.scale.setScalar(0.15 + t * 0.5 - Math.max(0, t - 0.8) * 2.4); }
      for (const b of ballons) b.g.position.y = b.y + Math.sin(zeit * 0.3 + b.t) * 1.5;
      for (const m of fensterMats) m.emissiveIntensity = nacht ? 1 : 0.3;
      for (const e of enten) { const n = FL.length - 3, f = 1 + ((e.t + zeit * 0.008) % 1) * n, i = Math.floor(f), k = f - i, a = FL[i], b = FL[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        e.g.position.set(a[0] + dx * k - dz / l * e.ab, 0.04 + Math.sin(zeit * 3 + e.t * 20) * 0.03, a[1] + dz * k + dx / l * e.ab); e.g.rotation.y = Math.atan2(dx, dz); }
      for (const q of lampen) { const an = Math.sin(zeit * 13 + q.k * 7) > -0.93; q.m.emissiveIntensity = an ? 1.3 : 0.15; if (q.l) q.l.intensity = an ? 9 : 1; }
    },
    klang(s) {
      if (Math.random() < 0.5) { s.ton(330, 0.3, 0.03, 'square'); s.ton(415, 0.3, 0.025, 'square'); }   // 🚗 Hupe
      else { s.ton(380, 0.25, 0.04, 'sine', 300); s.ton(360, 0.3, 0.035, 'sine', 280, 0.3); }          // 🐦 Gurr-gurr
    },
  };
}
