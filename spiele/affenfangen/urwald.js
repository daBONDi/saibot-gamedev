// =====================================================================
//  🌴 URWALD – nach der Zeichnung vom Kind (assets/affenfangen/maps/map-urwald.jpeg)
//  Alle Zahlen-Paare sind Punkte auf der Zeichnung (3-fach vergrößerter Ausschnitt), P() macht Meter daraus.
//  Oben auf dem Blatt = Norden = -z.
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
export function urwaldKarte(w, { MAT, M, streuen }) {
  const { THREE, saeule, deko, boden, zufall } = w, U = w.spielMat;   // U = Rinde, Fels, Blätter aus spiel.js
  const { inPoly, linie, kurve, weg, aufWeg, wand, raster, block, flaeche, stiege, holzTor, wegeNetz } = zeichenKasten(w, { MAT });
  const MASS = 0.064, P = ([x, y]) => [(x - 712) * MASS, (y - 768) * MASS], PL = l => l.map(P);

  // ---------- 🗺️ Die Zeichnung ----------
  const AUSSEN = [[235, 45], [300, 55], [365, 105], [440, 112], [520, 105], [575, 130], [620, 190], [720, 165], [800, 110], [900, 68], [1030, 55], [1150, 72], [1230, 115], [1295, 190], [1325, 270], [1335, 400], [1345, 520], [1385, 640], [1385, 720], [1330, 790], [1210, 850], [1112, 838],
    [1150, 940], [1195, 1040], [1185, 1130], [1130, 1230], [1060, 1310], [960, 1340], [890, 1310], [870, 1290], [860, 1350], [780, 1430], [690, 1465], [520, 1485], [400, 1455], [290, 1390], [230, 1320], [220, 1240], [255, 1175], [160, 1080], [85, 975], [100, 870], [155, 795], [110, 745], [60, 650], [40, 550], [55, 470], [130, 365], [70, 290], [55, 225], [90, 140], [160, 70]];
  // Gestreift: dicker Fels. 0 = großes C um den Monster-Platz, 1 = im Norden, 2 = über dem pinken Gang
  const HOF = [[235, 830], [330, 870], [420, 900], [530, 905], [620, 870], [675, 800], [690, 720], [670, 650], [620, 605], [560, 595], [440, 605], [390, 640], [310, 710]];
  const FELS = [[[330, 385], [430, 402], [540, 415], [610, 385], [645, 335], [645, 285], [750, 262], [790, 272], [740, 330], [715, 430], [718, 540], [740, 680], [738, 770], [700, 860], [620, 940], [560, 1010], [490, 1065], [400, 1078], [310, 1050], [240, 980], [215, 910], ...HOF, [250, 620], [240, 520], [270, 440]],
    [[840, 235], [880, 195], [960, 170], [1030, 158], [1080, 175], [1105, 210], [1040, 235], [1000, 280], [975, 340], [945, 380], [905, 325], [865, 290]],
    [[695, 1050], [640, 1110], [560, 1180], [480, 1212], [380, 1212], [385, 1270], [430, 1345], [540, 1365], [650, 1335], [740, 1285], [830, 1215], [760, 1180], [705, 1100]]];
  const WAND_O = [[1012, 428], [962, 434], [965, 500], [980, 580], [1010, 650], [1075, 745]];   // zwischen Mitte und Affen-Wald
  const LOECHER = [[[155, 795], [235, 830]], [[775, 272], [865, 288]], [[942, 372], [963, 436]], [[255, 1175], [380, 1212]], [[830, 1215], [870, 1290]]];   // pink: Wand mit Loch
  const GANG = [[255, 1175], [380, 1212], [385, 1270], [430, 1345], [540, 1365], [650, 1335], [740, 1285], [830, 1215], [870, 1290], [860, 1350], [780, 1430], [690, 1465], [520, 1485], [400, 1455], [290, 1390], [230, 1320], [220, 1240]];
  const GANG_MITTE = [[300, 1235], [330, 1330], [400, 1400], [530, 1425], [680, 1400], [780, 1345], [835, 1280]];
  const HUEGEL = [[960, 838], [1022, 855], [1065, 925], [1098, 1030], [1095, 1125], [1060, 1195], [1025, 1212], [982, 1172], [905, 1070], [848, 970], [856, 905], [900, 862]], HUEGEL_H = 3.6;
  const STIEGEN_H = [[[868, 742], [920, 872]], [[797, 1132], [903, 1062]]];
  const PODEST = [[440, 605], [445, 688], [490, 685], [530, 712], [553, 765], [548, 815], [520, 838], [515, 903], [530, 905], [620, 870], [675, 800], [690, 720], [670, 650], [620, 605], [560, 595]], PODEST_H = 2.5;
  const STIEGEN_P = [[[362, 712], [448, 648]], [[415, 850], [522, 868]]];
  const FLUSS_1 = [[362, 108], [340, 200], [290, 290], [240, 380], [180, 480], [140, 580], [130, 680], [160, 755], [250, 795], [360, 810], [470, 782]], FLUSS_2 = [[738, 668], [800, 615], [870, 600], [930, 615], [975, 660], [1010, 745], [1060, 785], [1130, 795], [1220, 785], [1290, 755], [1362, 655]];
  const BAEUME = [[203, 203], [440, 190], [512, 332], [787, 172], [922, 140], [1047, 103], [1104, 118], [1098, 152], [1170, 128], [1152, 165], [1240, 172], [1150, 252], [1122, 300], [1220, 322], [1293, 312], [1068, 435], [1265, 460], [777, 410], [805, 570], [875, 543], [835, 717], [945, 690], [230, 1030]];
  const SAEULEN = [[498, 645], [595, 672], [650, 720], [572, 828]];   // schwarze Punkte beim Monster-Platz: alte Steinsäulen
  const AFFEN = [[1167, 627], [1140, 588], [1205, 562], [1215, 608], [1097, 625], [1285, 590], [1277, 640], [1293, 530], [1330, 622], [1253, 670], [1185, 697], [1157, 688]];
  const MONSTER = [[625, 637], [543, 673], [641, 676], [581, 720], [610, 772]];
  const TOR = [118, 1030];   // Holz-Tor, nur in der Riesen-Welt

  const AUS = PL(AUSSEN), AUSK = kurve(AUS, 1.1, true), FK = FELS.map(f => kurve(PL(f), 0.9, true)), GA = PL(GANG), HU = PL(HUEGEL), PO = PL(PODEST);
  const SH = STIEGEN_H.map(l => weg(PL(l))), SP = STIEGEN_P.map(l => weg(PL(l))), GM = weg(PL(GANG_MITTE));
  const band = (l, b) => { const k = kurve(PL(l), 0.8), n = k.length, q = k.map((p, i) => { const a = k[Math.max(0, i - 1)], c = k[Math.min(n - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], s = Math.hypot(dx, dz), f = b * (1 + 0.12 * Math.sin(i * 1.7)); return [-dz / s * f, dx / s * f]; }); return [...k.map((p, i) => [p[0] + q[i][0], p[1] + q[i][1]]), ...k.map((p, i) => [p[0] - q[i][0], p[1] - q[i][1]]).reverse()]; };
  const quelle = P([478, 782]), WASSER = [band(FLUSS_1, 1.45), band(FLUSS_2, 1.05)];
  const imWasser = (x, z) => WASSER.some(p => inPoly(x, z, p)), ausserhalb = (x, z, d) => !inPoly(x, z, AUS) && linie(x, z, AUS, true) > d;
  const DACH = 4.4, X0 = -45, Z0 = -49, NX = 90, NZ = 98, NETZ = wegeNetz({ AUSK, start: P(AFFEN[0]), box: [X0, Z0, NX, NZ] });
  const nahKoll = (x, z) => Math.min(...w.koll.map(c => c.y1 < 2 ? 9 : c.typ === 'box' ? Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1)) : Math.hypot(x - c.x, z - c.z) - c.r));

  // ---------- 🎨 Materialien ----------
  const hell = (a, b, c) => new THREE.Color(a, b, c), fels = M({ map: U.fels.map, color: hell(2.1, 2.2, 1.6), roughness: 1 }), felsDunkel = M({ map: U.fels.map, color: 0xa0a890, roughness: 1 }), stufe = M({ map: U.stein.map, color: hell(1.9, 1.85, 1.5), roughness: 0.95 });
  const blattA = M({ color: 0x3f9a34, roughness: 1, flatShading: true }), blattB = M({ color: 0x6cbf48, roughness: 1, flatShading: true }), blattF = M({ color: 0x86cc50, roughness: 1, side: THREE.DoubleSide }), farnGruen = M({ color: 0x4fae3c, roughness: 1, side: THREE.DoubleSide });
  const moos = M({ color: 0x4f8a34, roughness: 1 }), erde = M({ color: 0x4a3a26, roughness: 1 }), wasser = M({ color: 0x2f9fc0, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86 });
  const leuchtA = M({ color: 0x7fffe0, emissive: 0x2ae0b8, emissiveIntensity: 1.5 }), leuchtB = M({ color: 0xe0a0ff, emissive: 0xa040f0, emissiveIntensity: 1.5 });
  const farnGeo = gr => {   // 🌿 Farn: 8 gebogene Blätter im Kreis
    const v = []; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + (k % 2) * 0.2, c = Math.cos(a), s = Math.sin(a), lg = k % 2 ? 0.8 : 1; let vor = null;
      for (let i = 0; i <= 4; i++) { const t = i / 4, d = t * 0.95 * lg, y = Math.sin(t * 2.3) * 0.62 * lg, b = 0.15 * Math.sin(Math.min(1, t * 1.15 + 0.12) * 2.9), L = [c * d - s * b, y, s * d + c * b], R = [c * d + s * b, y, s * d - c * b]; if (vor) v.push(...vor[0], ...vor[1], ...R, ...vor[0], ...R, ...L); vor = [L, R]; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.map(q => q * gr), 3)); g.computeVertexNormals(); return g;
  };
  // 🌱 Bausteine aus Dreiecken: jeder gibt eine fertige Form zurück
  const form = bau => { const v = [], g = new THREE.BufferGeometry(); bau((a, b, c) => v.push(...a, ...b, ...c)); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
  // Blatt: von a nach a + r (Richtung), b = halbe Breite quer dazu
  const blatt = (d, a, r, b) => { const m = [a[0] + r[0] * 0.5, a[1] + r[1] * 0.5, a[2] + r[2] * 0.5], L = [m[0] + b[0], m[1] + b[1], m[2] + b[2]], R = [m[0] - b[0], m[1] - b[1], m[2] - b[2]], e = [a[0] + r[0], a[1] + r[1], a[2] + r[2]]; d(a, L, e); d(a, e, R); };
  const halme = form(d => { for (let k = 0; k < 9; k++) { const a = k * 2.4, c = Math.cos(a), t = Math.sin(a), w = 0.03 + (k % 3) * 0.05, h = 0.2 + (k % 4) * 0.07, A = [c * w, 0, t * w], M1 = [c * (w + 0.05), h * 0.7, t * (w + 0.05)], S = [c * (w + 0.17), h, t * (w + 0.17)], q = [-t * 0.022, 0, c * 0.022];
    d([A[0] - q[0], 0, A[2] - q[2]], [A[0] + q[0], 0, A[2] + q[2]], M1); d([A[0] - q[0], 0, A[2] - q[2]], M1, S); } });
  const bluete = form(d => { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, c = Math.cos(a), t = Math.sin(a); blatt(d, [0, 0.27, 0], [c * 0.13, 0.04, t * 0.13], [-t * 0.045, 0, c * 0.045]); } });
  const bluetenStiel = form(d => { d([-0.012, 0, 0], [0.012, 0, 0], [0, 0.27, 0]); d([0, 0, -0.012], [0, 0, 0.012], [0, 0.27, 0]); blatt(d, [0, 0.08, 0], [0.11, 0.06, 0.03], [-0.01, 0, 0.035]); });
  // Efeu: viele Blätter flach an der Wand (Wand = x/y-Ebene, +z zeigt von ihr weg)
  const efeu = form(d => { const z = zufall(99); for (let k = 0; k < 42; k++) { const x = (z() - 0.5) * 1.7 * (1 - k / 90), y = (z() - 0.5) * 2.2, a = -1.57 + (z() - 0.5) * 2.2, c = Math.cos(a) * 0.3, t = Math.sin(a) * 0.3; blatt(d, [x, y, 0.02 + z() * 0.12], [c, t, 0.06], [-t * 0.35, c * 0.35, 0]); } });
  const grossBlatt = form(d => { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + (k % 2) * 0.35, c = Math.cos(a), t = Math.sin(a), h = 0.75 + (k % 3) * 0.25, A = [c * 0.35, h, t * 0.35]; d([-t * 0.025, 0, c * 0.025], [t * 0.025, 0, -c * 0.025], A); blatt(d, A, [c * 0.85, -0.15, t * 0.85], [-t * 0.28, 0.05, c * 0.28]); } });
  const laubBlatt = form(d => { blatt(d, [-0.11, 0, 0], [0.22, 0, 0], [0, 0.008, 0.06]); });
  const seerose = form(d => { for (let k = 0; k < 10; k++) { const a = 0.45 + k * 0.54, b = a + 0.54; d([0, 0, 0], [Math.cos(b) * 0.38, 0, Math.sin(b) * 0.38], [Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38]); } });
  const wurzeln = form(d => { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + (k % 2) * 0.3, c = Math.cos(a), t = Math.sin(a), l = 1.1 + (k % 3) * 0.25, L = [c * 0.5 - t * 0.11, 0, t * 0.5 + c * 0.11], R = [c * 0.5 + t * 0.11, 0, t * 0.5 - c * 0.11], H = [c * 0.45, 0.4, t * 0.45], E = [c * l, 0.01, t * l]; d(L, E, H); d(H, E, R); } });
  const matte = farbe => M({ color: farbe, roughness: 1, side: THREE.DoubleSide, flatShading: true });
  const falter = []; let gluehen = null;

  const karte = {
    id: 'urwald', name: '🌴 Urwald', rand: 50, folgen: true, draussenText: '🌿 Der Dschungel ist hier zu dicht',
    stimmung: { himmel: 0x9fdcff, nebel: 0xa8dcc0, near: 35, far: 125, hemi: 0xcff0ff, boden: 0x2d4a1e, hemiI: 1.0, sonne: 2.0, sonneFarbe: 0xfff1d0 },
    bauen() {
      NETZ.neu(); const weit = !!this.weit, z = zufall(4711), torP = P(TOR);
      boden(w.wiese, 'gras');
      // 🪨 Felswände mit Moos oben drauf
      const zack = (x, zz) => Math.sin(x * 1.1 + zz * 0.6) * 0.4 + Math.sin(zz * 1.7 - x * 0.5) * 0.3, beimGang = (x, zz) => inPoly(x, zz, GA) || linie(x, zz, GA, true) < 1.6;
      wand(AUSK, 1, (x, zz) => [weit && Math.hypot(torP[0] - x, torP[1] - zz) < 2.9 ? 4.2 : 0, (beimGang(x, zz) ? 7 : 10) + zack(x, zz)], fels, true, moos);
      if (weit) holzTor(torP, AUSK);
      FELS.forEach((f, i) => { const h = [9, 9, 8][i]; wand(FK[i], 0.8, (x, zz) => [0, h + 0.3 + zack(x, zz) * 0.4], fels, true, moos); block(PL(f), 0, h, fels, { zelle: 0.5 }); flaeche(PL(f), h + 0.05, moos); });
      wand(kurve(PL(WAND_O), 0.9), 0.8, (x, zz) => [0, 7.5 + zack(x, zz)], fels, false, moos);
      for (const l of LOECHER) wand(kurve(PL(l), 0.55), 0.9, () => [3.6, 7], fels, false, moos);   // pinke Löcher: unten offen, auch für Monster
      // 🍄 Pinker Gang: dunkler Tunnel mit Leuchtpilzen
      block(GA, DACH, DACH + 0.8, felsDunkel, { zelle: 0.6 }); flaeche(GA, DACH + 0.85, moos); flaeche(GA, 0.03, erde);
      const imGang = q => { const [a, b] = GM.pk[Math.floor(q() * GM.pk.length)], u = q() * 6.28, r = 1.2 + q() * 2, x = a + Math.cos(u) * r, zz = b + Math.sin(u) * r; return inPoly(x, zz, GA) && linie(x, zz, GA, true) > 1.1 && linie(x, zz, GA, true) < 1.9 ? [x, zz] : null; };
      const hut = new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), stiel = new THREE.CylinderGeometry(0.05, 0.07, 0.4, 6); hut.translate(0, 0.38, 0); stiel.translate(0, 0.2, 0);
      for (const [n, mat] of [[70, leuchtA], [55, leuchtB]]) for (const [g, m] of [[hut, mat], [stiel, MAT.pilzStiel]]) streuen(n, g, m, q => { const p = imGang(q); return p && [p[0], 0, p[1], 0.6 + q() * 1.3, q() * 6]; });
      for (const [a, b, f] of [[325, 1320, 0x5affd8], [540, 1425, 0xc070ff], [790, 1335, 0x5affd8]]) { const l = new THREE.PointLight(f, 12, 13, 1.4), [x, zz] = P([a, b]); l.position.set(x, 2.4, zz); w.gruppe.add(l); }
      // 🌊 Flüsse. Wo sie aus dem Fels kommen, ist ein Tor
      for (const p of WASSER) flaeche(p, 0.05, wasser);
      const dunkel = new THREE.MeshBasicMaterial({ color: 0x06140e });
      for (const [p, linieK, r, b] of [[FLUSS_1[0], AUSK, 1, 1.6], [FLUSS_2[0], FK[0], 0.8, 1.2], [FLUSS_2[10], AUSK, 1, 1.2]]) {
        const [x, zz] = P(p), n = linieK.length, i = linieK.reduce((m, q, k) => Math.hypot(q[0] - x, q[1] - zz) < Math.hypot(linieK[m][0] - x, linieK[m][1] - zz) ? k : m, 0), a = linieK[(i + n - 2) % n], c = linieK[(i + 2) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        let nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; const [hx, hz] = P(p === FLUSS_2[10] ? FLUSS_2[9] : p === FLUSS_1[0] ? FLUSS_1[1] : FLUSS_2[1]); if (nx * (hx - x) + nz * (hz - zz) < 0) { nx = -nx; nz = -nz; }
        const ry = Math.atan2(nx, nz), ox = linieK[i][0], oz = linieK[i][1], s = deko(new THREE.CylinderGeometry(b, b, 0.7, 20, 1, false, 0, Math.PI), dunkel, ox + nx * (r - 0.28), 0.02, oz + nz * (r - 0.28), false);
        s.rotation.order = 'YXZ'; s.rotation.set(-Math.PI / 2, ry, Math.PI / 2);
        deko(new THREE.TorusGeometry(b + 0.08, 0.24, 7, 18, Math.PI), stufe, ox + nx * (r + 0.05), 0, oz + nz * (r + 0.05)).rotation.y = ry;
      }
      // 👹 Monster-Platz: hohe Stein-Plattform mit zwei Stiegen, davor endet der Fluss in einem kleinen Teich
      block(PO, 0, PODEST_H, stufe, { zelle: 0.4 }); for (const g of SP) stiege(g, 1.3, 9, PODEST_H, stufe);
      flaeche(Array.from({ length: 20 }, (_, i) => [quelle[0] + Math.cos(i / 10 * Math.PI) * 2.1, quelle[1] + Math.sin(i / 10 * Math.PI) * 2.1]), 0.06, wasser);
      for (const p of SAEULEN) { const [x, zz] = P(p), h = PODEST_H + 2.5 + z() * 2.5; saeule(x, zz, 0.45, PODEST_H, h, stufe, 'stein'); w.kiste(x - 0.6, h, zz - 0.6, x + 0.6, h + 0.35, zz + 0.6, stufe, 'stein'); }
      // 🌿 Dschungel-Hügel zum Verstecken
      block(HU, 0, HUEGEL_H, fels, { zelle: 0.35 }); flaeche(HU, HUEGEL_H + 0.04, moos); for (const g of SH) stiege(g, 1.4, 12, HUEGEL_H, stufe);
      const oben = [], anStiege = (x, zz) => SH.some(g => { const e = g.pk[g.pk.length - 1]; return Math.hypot(e[0] - x, e[1] - zz) < 2.6; });
      for (let k = 0; k < 900 && oben.length < 26; k++) { const x = X0 + z() * NX, zz = Z0 + z() * NZ; if (!inPoly(x, zz, HU) || linie(x, zz, HU, true) < 0.7 || anStiege(x, zz) || oben.some(([a, b]) => Math.hypot(a - x, b - zz) < 2)) continue; oben.push([x, zz]); }
      oben.forEach(([x, zz], k) => { const h = HUEGEL_H + 4 + z() * 3.5; saeule(x, zz, 0.17, HUEGEL_H, h, k % 3 ? MAT.bambus : U.rinde, 'holz'); const m = deko(new THREE.SphereGeometry(1.5 + z() * 0.5, 9, 7), k % 2 ? blattA : blattB, x, h, zz); m.scale.y = 0.6; });
      const aufH = (rand) => q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return inPoly(x, zz, HU) && linie(x, zz, HU, true) > rand && !anStiege(x, zz) ? [x, zz] : null; };
      const busch = new THREE.IcosahedronGeometry(0.8, 1), farn = farnGeo(1.25);
      for (const [n, geo, mat, h, s] of [[46, busch, blattA, 0.35, 0.8], [60, farn, farnGruen, 0, 0.9], [45, farn, blattF, 0, 1.1]]) { const f = aufH(0.6); streuen(n * 9, geo, mat, q => { const p = f(q); return p && [p[0], HUEGEL_H + h, p[1], s + q() * 0.5, q() * 6]; }, true); }
      // 🌳 Bäume genau auf den Punkten, mit Ästen zum Klettern
      BAEUME.forEach((p, k) => {
        const [x, zz] = P(p), h = 9 + z() * 3.5, r = 0.42 + z() * 0.15, platz = nahKoll(x, zz); saeule(x, zz, r, 0, h, U.rinde, 'holz');
        const q = k % 2, l = Math.min(1.9, platz - 0.2), y = 3.6 + z() * 2; if (l > 0.9) q ? w.kiste(x - l, y, zz - 0.13, x + l, y + 0.26, zz + 0.13, U.rinde, 'holz') : w.kiste(x - 0.13, y, zz - l, x + 0.13, y + 0.26, zz + l, U.rinde, 'holz');
        for (let j = 0; j < 4; j++) { const a = j * 1.7 + z(), d = j ? 1.3 : 0, g = 1.7 + z() * 0.6, m = deko(new THREE.SphereGeometry(g, 10, 8), (j + k) % 2 ? blattA : blattB, x + Math.cos(a) * d, h + (j ? z() * 0.9 : 1), zz + Math.sin(a) * d); m.scale.y = 0.7; }
        for (let j = 0; j < 3; j++) { const a = z() * 6.28, d = 0.9 + z() * 0.7, lg = 2 + z() * 3; deko(new THREE.CylinderGeometry(0.035, 0.035, lg, 5), U.liane, x + Math.cos(a) * d, h - lg / 2, zz + Math.sin(a) * d, false); }
      });
      // 🪢 Lianen an den Wänden
      const liane = new THREE.CylinderGeometry(0.05, 0.035, 1, 5); liane.translate(0, -0.5, 0); const rankeLinien = [[AUSK, 1.04, 9.3], ...FK.map((k, i) => [k, 0.84, [8.6, 8.6, 7.6][i]])];
      streuen(340, liane, U.liane, q => { const [k, r, h] = rankeLinien[Math.floor(q() * 4)], i = Math.floor(q() * k.length), a = k[i], b = k[(i + 1) % k.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = q() < 0.5 ? r : -r, x = a[0] - (b[1] - a[1]) / l * s, zz = a[1] + (b[0] - a[0]) / l * s; return inPoly(x, zz, AUS) && !beimGang(x, zz) && !FELS.some(f => inPoly(x, zz, PL(f))) ? [x, h, zz, 1, 0, 2 + q() * 5] : null; });
      // 🌿 Gras, Farne, Blumen, Steine
      const frei = q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return karte.frei(x, zz, 0.5) ? [x, zz] : null; };
      for (const [n, farbe, g] of [[1300, 0x4f9a35, 1], [800, 0x7cc24a, 0.75]]) streuen(n, halme, matte(farbe), q => { const p = frei(q); return p && [p[0], 0, p[1], g * (0.8 + q() * 0.8), q() * 6]; });
      for (const [n, m] of [[130, farnGruen], [100, blattF]]) streuen(n, farnGeo(1), m, q => { const p = frei(q); return p && [p[0], 0, p[1], 0.7 + q() * 0.7, q() * 6]; }, true);
      const kern = new THREE.SphereGeometry(0.035, 6, 4); kern.translate(0, 0.29, 0); const stielM = matte(0x3d7a2a), kernM = matte(0xffb020);
      for (const [n, farbe] of [[110, 0xff5a8a], [111, 0xffd23f], [112, 0xb07aff], [113, 0xffffff]]) for (const [g, m] of [[bluete, M({ color: farbe, emissive: farbe, emissiveIntensity: 0.2, side: THREE.DoubleSide })], [bluetenStiel, stielM], [kern, kernM]]) streuen(n, g, m, q => { const p = frei(q); return p && [p[0], 0, p[1], 0.8 + q() * 0.6, q() * 6]; });
      streuen(110, new THREE.DodecahedronGeometry(0.35, 0), MAT.stein, q => { const p = frei(q); return p && [p[0], 0.08, p[1], 0.4 + q() * 0.9, q() * 6, 0.3 + q() * 0.5]; }, true);
      // 🍃 Efeu an den Felswänden
      const anWand = q => { const [k, r, h] = rankeLinien[Math.floor(q() * 4)], i = Math.floor(q() * k.length), a = k[i], b = k[(i + 1) % k.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = q(), px = a[0] + (b[0] - a[0]) * u, pz = a[1] + (b[1] - a[1]) * u, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, sg = q() < 0.5 ? 1 : -1, x = px + nx * sg * (r - 0.05), zz = pz + nz * sg * (r - 0.05);
        return inPoly(x, zz, AUS) && !beimGang(x, zz) && !FELS.some(f => inPoly(x, zz, PL(f))) && !(weit && Math.hypot(torP[0] - x, torP[1] - zz) < 4) ? [x, 1 + q() * (h - 3), zz, 0.6 + q() * 0.9, Math.atan2(nx * sg, nz * sg)] : null; };
      for (const [n, farbe] of [[170, 0x2f7a28], [130, 0x5aa83a], [60, 0x8cbc44]]) streuen(n, efeu, matte(farbe), anWand);
      // 🌴 Riesenblätter
      for (const [n, farbe] of [[45, 0x2f8a34], [35, 0x66b83c]]) streuen(n, grossBlatt, matte(farbe), q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return karte.dekoFrei(x, zz) ? [x, 0, zz, 0.7 + q() * 0.6, q() * 6] : null; });
      // 🍂 Laub am Boden
      for (const [n, farbe] of [[450, 0x9a7a2a], [350, 0x7a4a22], [250, 0xc0a030]]) streuen(n, laubBlatt, matte(farbe), q => { const p = frei(q); return p && [p[0], 0.015 + q() * 0.03, p[1], 0.7 + q() * 0.8, q() * 6]; });
      // 🌳 Wurzeln um die Bäume
      const wurzelM = M({ color: 0x7a5432, roughness: 1, side: THREE.DoubleSide, flatShading: true });
      for (const p of BAEUME) { const [x, zz] = P(p), m = deko(wurzeln, wurzelM, x, 0, zz, false); m.rotation.y = z() * 6.28; m.scale.setScalar(0.75 + z() * 0.25); }
      // 🍄 Rote Pilze mit weißen Punkten, immer nah bei einem Baum
      const rHut = new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); rHut.translate(0, 0.2, 0);
      const rStiel = new THREE.CylinderGeometry(0.045, 0.065, 0.22, 7); rStiel.translate(0, 0.11, 0);
      const punkte = form(d => { for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k ? 0.11 : 0, x = Math.cos(a) * r, zz = Math.sin(a) * r, y = 0.205 + Math.sqrt(0.17 * 0.17 - r * r); d([x - 0.025, y, zz], [x, y, zz + 0.025], [x + 0.025, y, zz]); d([x - 0.025, y, zz], [x + 0.025, y, zz], [x, y, zz - 0.025]); } });
      const beimBaum = q => { const [bx, bz] = P(BAEUME[Math.floor(q() * BAEUME.length)]), u = q() * 6.28, r = 1 + q() * 1.3, x = bx + Math.cos(u) * r, zz = bz + Math.sin(u) * r; return karte.frei(x, zz, 0.2) ? [x, 0, zz, 0.6 + q(), q() * 6] : null; };
      for (const [g, m] of [[rHut, M({ color: 0xd8302a, roughness: 0.7 })], [rStiel, MAT.pilzStiel], [punkte, matte(0xffffff)]]) streuen(120, g, m, beimBaum);
      // 🪷 Seerosen auf den Flüssen
      const aufWasser = q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return WASSER.some(p => inPoly(x, zz, p) && linie(x, zz, p, true) > 0.45) && inPoly(x, zz, AUS) ? [x, 0.075, zz, 0.6 + q() * 0.7, q() * 6] : null; };
      streuen(70, seerose, matte(0x3f9a3c), aufWasser);
      // 🌳 Draußen herum: undurchdringlicher Dschungel
      if (!weit) {
        const ring = (d0, d1) => q => { const x = (q() - 0.5) * 140, zz = (q() - 0.5) * 140; return ausserhalb(x, zz, d0) && !ausserhalb(x, zz, d1) ? [x, zz] : null; }, r1 = ring(6, 22), stamm = new THREE.CylinderGeometry(0.6, 0.9, 14, 7); stamm.translate(0, 7, 0);
        const krone = new THREE.IcosahedronGeometry(4.2, 1); krone.translate(0, 15, 0);
        for (const [g, m] of [[stamm, U.rinde], [krone, blattA]]) streuen(85, g, m, q => { const p = r1(q); return p && [p[0], 0, p[1], 0.8 + q() * 0.5, q() * 6]; });
        streuen(330, new THREE.IcosahedronGeometry(2, 1), blattB, q => { const p = ring(3.6, 14)(q); return p && [p[0], 0.7, p[1], 0.7 + q() * 0.7]; });
      }
      // 🦋 Schmetterlinge + ✨ Glühwürmchen (nachts)
      falter.length = 0; const fl = new THREE.PlaneGeometry(0.16, 0.2); fl.translate(0.08, 0, 0); fl.rotateX(-Math.PI / 2);
      for (let k = 0; k < 14; k++) { const mat = new THREE.MeshBasicMaterial({ color: [0xffa030, 0x5ab0ff, 0xff6ab0, 0xfff27a][k % 4], side: THREE.DoubleSide }), g = new THREE.Group(), a = new THREE.Mesh(fl, mat), b = new THREE.Mesh(fl, mat); b.rotation.y = Math.PI; g.add(a, b); w.gruppe.add(g); const [x, zz] = P(BAEUME[(k * 5) % BAEUME.length]); falter.push({ g, a, b, x, z: zz, t: k * 2.1 }); }
      const gp = []; while (gp.length < 750) { const x = X0 + z() * NX, zz = Z0 + z() * NZ; if (inPoly(x, zz, AUS)) gp.push(x, 0.5 + z() * 4, zz); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gluehen = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xfff27a, size: 0.18, transparent: true, opacity: 0.9 })); gluehen.visible = false; w.gruppe.add(gluehen);
    },
    // Darf hier Deko stehen? r = Abstand zu Wänden
    frei: (x, z, r = 1) => inPoly(x, z, AUS) && linie(x, z, AUS, true) > 1 + r && !FELS.some((f, i) => inPoly(x, z, FK[i]) || linie(x, z, FK[i], true) < 0.8 + r) && linie(x, z, PL(WAND_O)) > 0.8 + r && !inPoly(x, z, GA) && !inPoly(x, z, HU) && !inPoly(x, z, PO) && WASSER.every(p => !inPoly(x, z, p) && linie(x, z, p, true) > 0.2) && Math.hypot(x - quelle[0], z - quelle[1]) > 2.3 && [...SH, ...SP].every(g => aufWeg(g, x, z)[1] > 1.5 + r * 0.5),
    dekoFrei: (x, z) => karte.frei(x, z, 1.4) && LOECHER.every(l => linie(x, z, PL(l)) > 4) && Math.hypot(x - P(TOR)[0], z - P(TOR)[1]) > 5 && AFFEN.every(p => Math.hypot(P(p)[0] - x, P(p)[1] - z) > 1.6) && [...SH, ...SP].every(g => Math.hypot(g.pk[0][0] - x, g.pk[0][1] - z) > 3.2),
    wasser: p => p.y < 0.62 && (imWasser(p.x, p.z) || Math.hypot(p.x - quelle[0], p.z - quelle[1]) < 2.1),
    draussen: p => p.y < 1.2 && ausserhalb(p.x, p.z, 3.4),
    spawn(i) { const [x, z] = P(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + (r % 2) * 0.95, 1, z + Math.floor(r / 2) * 0.95]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % MONSTER.length]); return [x - Math.floor(i / 5) * 1.0, PODEST_H + 0.5, z]; },
    knastOrt() { const [x, z] = P([770, 950]); return [x, 1, z]; },
    innen: (x, z) => inPoly(x, z, AUS),
    wander: NETZ.wander, navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { P, AUSK, wege: NETZ.wege, inPoly, MONSTER, AFFEN },
    menuKamera: (t, k) => { k.position.set(Math.cos(t) * 44, 32, Math.sin(t) * 46); k.lookAt(0, 2, 0); },
    update(dt, zeit, nacht) {
      for (const f of falter) { const t = zeit * 0.5 + f.t, s = Math.sin(zeit * 14 + f.t) * 0.9; f.g.position.set(f.x + Math.cos(t) * 1.9, 1.6 + Math.sin(t * 2.3) * 0.6, f.z + Math.sin(t) * 1.9); f.g.rotation.y = -t; f.a.rotation.z = s; f.b.rotation.z = s; }
      if (gluehen) { gluehen.visible = !!nacht; if (nacht) { const p = gluehen.geometry.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) + Math.sin(zeit * 2 + i) * dt * 0.3); p.setX(i, p.getX(i) + Math.cos(zeit * 1.3 + i * 2) * dt * 0.3); } p.needsUpdate = true; } }
    },
    klang(s) { const f = 1800 + Math.random() * 1400; s.ton(f, 0.12, 0.04, 'sine', f * 1.4); s.ton(f * 1.1, 0.1, 0.035, 'sine', f * 0.8, 0.16); },   // 🐦
  };
  return karte;
}
