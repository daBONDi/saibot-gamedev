// =====================================================================
//  ❄️ EISBERG – nach der Zeichnung vom Kind (assets/affenfangen/maps/map-eisberg.jpeg)
//  Alle Zahlen-Paare hier sind Punkte auf der Zeichnung (2,5-fach vergrößerter Ausschnitt).
//  P() macht daraus Meter: oben auf dem Blatt = Norden = -z. Blatt-Mitte = Mitte der Karte.
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
export function eisbergKarte(w, { MAT, TEX, M, streuen }) {
  const { THREE, saeule, deko, boden, zufall } = w;
  const { inPoly, strecke, linie, kurve, weg, aufWeg, raster, block, flaeche, holzTor, wegeNetz, ...Z } = zeichenKasten(w, { MAT });
  const MASS = 0.0672, P = ([x, y]) => [(x - 625) * MASS, (y - 795) * MASS], PL = l => l.map(P);
  const DACH = 5.6, OBEN = 9;   // Höhlendecke, Höhe der Brücken

  // ---------- 🗺️ Die Zeichnung ----------
  // Außenwand, einmal rundherum
  const AUSSEN = [[298, 575], [290, 480], [290, 395], [335, 285], [375, 205], [470, 200], [540, 225], [580, 180], [640, 145], [720, 130], [800, 135], [860, 150], [920, 80], [1020, 55], [1120, 85], [1180, 160], [1195, 250], [1170, 360], [1130, 405], [1020, 430], [905, 455],
    [985, 530], [1020, 580], [1060, 690], [1080, 800], [1095, 950], [1080, 1030], [1000, 1065], [905, 1080], [880, 1155], [950, 1200], [930, 1330], [870, 1430], [760, 1505], [620, 1535], [450, 1515], [340, 1460], [250, 1385], [215, 1310], [225, 1225], [300, 1160], [300, 1075], [240, 1055], [120, 1000], [70, 950], [55, 880], [65, 790], [95, 720], [105, 660], [140, 590], [215, 560]];
  const LOCH_N = [[298, 575], [345, 605], [395, 655]];                                    // pink: von der Affen-Höhle zur Stiege
  const INSEL_W = [[395, 655], [385, 480], [390, 350], [435, 300], [495, 320], [480, 420], [485, 560], [510, 630], [460, 680]];   // Block zwischen Stiege und Platz
  const PLATZ_NW = [[495, 320], [540, 225]], PLATZ_NO = [[860, 150], [930, 210]];          // hier gehen die Brücken drüber
  const INSEL_O = [[930, 210], [985, 160], [1050, 135], [1110, 165], [1110, 230], [1070, 310], [990, 350], [940, 345], [935, 280]];   // Block in der rechten Schleife
  const BOGEN = [[165, 790], [135, 810], [130, 860], [150, 910], [200, 935], [340, 935], [430, 915], [490, 885], [520, 820], [525, 720]];   // gebogene Wand in der Affen-Höhle
  const SUEDWAND = [[300, 1075], [450, 1075], [580, 1085], [725, 1100]];                  // mit dem zweiten pinken Loch
  const STUMMEL = [[455, 1080], [460, 1150]];
  const FELS = [   // gestreift + schwarz ausgemalt: dicker Fels
    [[525, 720], [580, 705], [640, 670], [715, 668], [700, 770], [665, 955], [430, 915], [490, 885], [520, 820]],
    [[700, 660], [770, 650], [840, 590], [885, 590], [880, 695], [704, 692]],
    [[1008, 575], [1030, 580], [1075, 690], [1012, 685]],
    [[715, 1100], [825, 1040], [785, 1145]]];
  const HOEHLE = [[298, 575], [215, 560], [140, 590], [105, 660], [95, 720], [65, 790], [55, 880], [70, 950], [120, 1000], [240, 1055], [300, 1075], [450, 1075], [580, 1085], [725, 1100], [800, 1095], [905, 1080], [1000, 1065], [1080, 1030], [1095, 950], [1080, 800], [1060, 690], [1020, 600], [885, 640], [720, 680], [640, 675], [520, 720], [490, 690], [460, 680], [395, 655], [345, 605]];
  const LICHTLOCH = [[930, 900, 1.9], [230, 660, 1.7], [350, 1005, 1.3]];
  const STIEGE_W = [[342, 590], [340, 500], [340, 400], [362, 300], [430, 250], [512, 268]];
  const STIEGE_O = [[950, 402], [1010, 390], [1085, 355], [1140, 285], [1152, 200], [1110, 118], [1020, 95], [940, 140], [893, 183]];
  const BERG = [720, 395], BERG_R = 6.4;
  const BRUECKEN = [[[506, 268], [632, 348]], [[897, 180], [782, 312]]];
  const FLUSS_N = [[695, 130], [725, 130], [722, 180], [690, 240], [655, 300], [610, 285], [625, 250], [655, 195]], FLUSS_S = [[690, 480], [718, 485], [712, 560], [695, 680], [648, 680], [650, 560], [665, 510]];
  const SEE = [[225, 1235], [290, 1290], [350, 1330], [430, 1355], [520, 1375], [610, 1390], [700, 1395], [800, 1388], [915, 1365], [930, 1330], [870, 1430], [760, 1505], [620, 1535], [450, 1515], [340, 1460], [250, 1385], [215, 1310]];
  const PUNKTE = [[612, 205, 't'], [787, 170, 't'], [528, 390, 's'], [537, 540, 't'], [580, 508, 's'], [610, 597, 't'], [780, 535, 's'], [865, 400, 's'], [880, 315, 't'], [915, 300, 's'], [380, 1153, 't'], [328, 1217, 't'], [855, 1230, 't'], [860, 1290, 's']];   // t = Tanne, s = Eissäule
  const AFFEN = [[272, 722], [247, 750], [300, 742], [274, 772], [366, 762], [338, 804], [386, 824], [255, 822], [206, 826], [286, 870]];   // die blauen Punkte
  const MONSTER = [[900, 830], [960, 780], [840, 780], [980, 860], [830, 880], [900, 740], [970, 950], [860, 970]];
  const SCHOLLEN = [[380, 1420, 1.5], [560, 1450, 1.9], [720, 1450, 1.4], [820, 1410, 1.2]];
  const TOR = [262, 1193];   // Holz-Tor nach draußen, nur in der Riesen-Welt (Sandbox, Freies Klettern)

  // ---------- 📐 Rechnen ----------
  const AUS = PL(AUSSEN), AUSK = kurve(AUS, 1.1, true), HOE = PL(HOEHLE), BR = BRUECKEN.map(PL), SW = weg(PL(STIEGE_W)), SO = weg(PL(STIEGE_O)), BM = P(BERG), WASSER = [FLUSS_N, FLUSS_S, SEE].map(PL);
  const brNah = (x, z) => Math.min(...BR.map(([a, b]) => strecke(x, z, a, b)));
  const STUFEN = 34, stufeH = t => Z.stufeH(t, STUFEN, OBEN);
  const TP = { x0: P([475, 0])[0], x1: P([740, 0])[0], z0: P([0, 1178])[1], z1: P([0, 1318])[1], h: 1.5 };   // 🛕

  // ---------- 🎨 Materialien ----------
  const eisWand = M({ map: TEX.eis, color: 0xd6efff, roughness: 0.35 }), eisDecke = M({ map: TEX.eis, color: 0xbfe2f6, roughness: 0.5, emissive: 0x2a5a7a, emissiveIntensity: 0.35 });
  const eisFels = M({ map: TEX.eis, color: 0x8fb4d0, roughness: 0.6 }), stufe = M({ map: TEX.schnee, color: 0xe4eef8, roughness: 0.9 }), meer = M({ color: 0x14557f, roughness: 0.2, metalness: 0.2 });
  const tempelStein = M({ map: TEX.beton, color: 0xd2e6f5, roughness: 0.8 }), nadel = M({ color: 0x3d7a4e, roughness: 0.9 }), wasserMat = M({ color: 0x2aa2cf, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86 });

  // ---------- 🧱 Bauteile ----------
  const wand = (pk, r, wie, mat = eisWand, zu = false) => Z.wand(pk, r, wie, mat, zu), stiege = (g, breit) => Z.stiege(g, breit, STUFEN, OBEN, stufe);

  let flocken = null; const pinguine = []; let zeiger = null; const lichter = [];

  // ---------- 🧭 Wege für die Bots: 1-m-Kästchen mit allen Böden übereinander ----------
  const NX = 82, NZ = 106, X0 = -41, Z0 = -53, NETZ = wegeNetz({ AUSK, start: P(AFFEN[4]), box: [X0, Z0, NX, NZ] });
  const ausserhalb = (x, z, d) => !inPoly(x, z, AUS) && linie(x, z, AUS, true) > d;
  const imWasser = (x, z) => WASSER.some(p => inPoly(x, z, p));

  const karte = {
    id: 'eisberg', name: '❄️ Eisberg', rand: 53, folgen: true,
    stimmung: { himmel: 0xcfe4f5, nebel: 0xe2ecf5, near: 32, far: 120, hemi: 0xffffff, boden: 0x9ab0c8, hemiI: 1.15, sonne: 2.2, sonneFarbe: 0xffffff },
    bauen() {
      NETZ.neu(); const weit = !!this.weit, z = zufall(2812);
      boden(MAT.schnee, 'gras', 200, 60);
      if (!weit) {   // 🌊 rundherum das kalte Meer mit Eisschollen
        const n = AUSK.length, ufer = AUSK.map(([x, zz], i) => { const a = AUSK[(i + n - 3) % n], b = AUSK[(i + 3) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [x + dz / l * 3.2, zz - dx / l * 3.2]; });
        const loch = ufer.filter(([x, zz]) => linie(x, zz, AUS, true) > 2.6);
        flaeche([[-100, -100], [100, -100], [100, 100], [-100, 100]], 0.03, meer, loch);
        for (let k = 0; k < 70; k++) { const x = (z() - 0.5) * 170, zz = (z() - 0.5) * 170; if (!ausserhalb(x, zz, 7)) continue; const r = 0.8 + z() * 2.6, s = deko(new THREE.CylinderGeometry(r, r * 1.08, 0.3, 7), MAT.schnee, x, 0.1, zz, false); s.rotation.y = z() * 6; if (z() < 0.3) { const h = 2 + z() * 6, q = deko(new THREE.ConeGeometry(r * 0.8, h, 5), eisWand, x, h / 2, zz, false); q.rotation.y = z() * 6; } }
      }
      // 🧊 Wände
      const zack = (x, zz) => Math.sin(x * 1.3 + zz * 0.7) * 0.25 + Math.sin(zz * 1.9 - x * 0.4) * 0.2, niedrig = (x, zz) => brNah(x, zz) < 2.5, torP = P(TOR), pinkN = P([345, 605]), pinkS = P([372, 1077]);
      const hoch = (x, zz) => {
        if (niedrig(x, zz)) return OBEN - 0.6;
        const [a, da] = aufWeg(SW, x, zz), [b, db] = aufWeg(SO, x, zz);
        if (da < 5 && a > 0.02) return Math.max(6.6, stufeH(a) + 1.7); if (db < 5 && b > 0.02) return Math.max(5, stufeH(b) + 1.7);
        return zz < P([0, 540])[1] ? 11 + zack(x, zz) * 2 : zz < P([0, 1085])[1] ? 7 + zack(x, zz) : 8 + zack(x, zz);
      };
      wand(AUSK, 1, (x, zz) => [weit && Math.hypot(torP[0] - x, torP[1] - zz) < 2.9 ? 4.2 : 0, hoch(x, zz)], eisWand, true);
      if (weit) holzTor(torP, AUSK);
      wand(kurve(PL(LOCH_N), 0.55), 0.9, (x, zz) => [Math.hypot(x - pinkN[0], zz - pinkN[1]) < 2.4 ? 3.6 : 0, 7]);
      wand(kurve(PL(INSEL_W), 1, true), 0.8, (x, zz) => [0, niedrig(x, zz) ? OBEN - 0.6 : 10.6], eisWand, true);
      wand(kurve(PL(INSEL_O), 1, true), 0.8, (x, zz) => [0, niedrig(x, zz) ? OBEN - 0.6 : 11.6], eisWand, true);
      for (const l of [PLATZ_NW, PLATZ_NO]) wand(kurve(PL(l), 1), 0.8, (x, zz) => [0, niedrig(x, zz) ? OBEN - 0.6 : 10.6]);
      block(PL(INSEL_W), 0, 10, MAT.schnee); block(PL(INSEL_O), 0, 11, MAT.schnee);
      wand(kurve(PL(BOGEN), 0.8), 0.6, () => [0, DACH + 0.1]);
      wand(kurve(PL(SUEDWAND), 0.8), 0.9, (x, zz) => [Math.hypot(x - pinkS[0], zz - pinkS[1]) < 2.9 ? 3.6 : 0, 7.2]);
      wand(kurve(PL(STUMMEL), 0.8), 0.7, () => [0, 5]);
      // 🪨 Dicker Fels (gestreift + schwarz)
      FELS.forEach((f, i) => { block(PL(f), 0, i < 2 ? 8.6 : 7.4, eisFels, { zelle: 0.3 }); flaeche(PL(f), i < 2 ? 8.66 : 7.46, MAT.schneeDach); });
      // 🕳️ Höhlendecke aus Eis (lässt Licht durch) mit drei Lichtlöchern
      const licht = LICHTLOCH.map(([x, y, r]) => [...P([x, y]), r]);
      block(HOE, DACH, DACH + 0.8, eisDecke, { loecher: licht, schatten: false, zelle: 0.6 });
      // 🪜 Stiegen + 🌉 Brücken + 🏔️ Eisberg in der Mitte
      stiege(SW, 3); stiege(SO, 3.1);
      for (const [r, y0, y1, mat] of [[BERG_R + 0.4, 0, 4.4, eisWand], [BERG_R, 4.4, OBEN, MAT.schnee]]) {   // ganz gerade, damit man genau dort anstößt, wo man das Eis sieht
        const g = new THREE.CylinderGeometry(r, r, y1 - y0, 48), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(Math.PI * r), uv.getY(i) * (y1 - y0) / 2);
        const m = deko(g, mat, BM[0], (y0 + y1) / 2, BM[1]); m.userData.art = 'stein'; w.fassbar.push(m); w.koll.push({ typ: 'zyl', x: BM[0], z: BM[1], r, y0, y1 });
      }
      saeule(BM[0], BM[1], 0.07, OBEN, OBEN + 3.6, MAT.rinde, 'holz');
      zeiger = deko(new THREE.PlaneGeometry(1.2, 0.7), MAT.fahne, BM[0] + 0.62, OBEN + 3.2, BM[1], false);
      for (const [a, b] of BR) {
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, B = 1.4;
        const m = deko(new THREE.BoxGeometry(l, 0.4, B * 2), MAT.holzBrett, (a[0] + b[0]) / 2, OBEN - 0.17, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(dz, dx); m.userData.art = 'holz'; w.fassbar.push(m);
        for (let k = 0.4; k < l; k += 0.8) { const q = deko(new THREE.BoxGeometry(0.08, 0.03, B * 2), MAT.rinde, a[0] + ux * k, OBEN + 0.035, a[1] + uz * k, false); q.rotation.y = m.rotation.y; }
        raster(Math.min(a[0], b[0]) - B, Math.min(a[1], b[1]) - B, Math.max(a[0], b[0]) + B, Math.max(a[1], b[1]) + B, 0.45, (x, zz) => { const t = (x - a[0]) * ux + (zz - a[1]) * uz; return t > 0 && t < l && Math.abs((x - a[0]) * -uz + (zz - a[1]) * ux) < B ? [OBEN - 0.37, OBEN + 0.03] : null; });
        for (const s of [-1, 1]) {   // Geländer: Pfosten + Seil
          const an = (k, y) => new THREE.Vector3(a[0] + ux * k - uz * B * s, y, a[1] + uz * k + ux * B * s), N = Math.floor(l / 1.7);
          for (let k = 1; k < N; k++) { const p = an(k * 1.7, 0); saeule(p.x, p.z, 0.09, OBEN, OBEN + 1.05, MAT.rinde, 'holz'); if (k > 1) { const p0 = an((k - 1) * 1.7, OBEN + 0.95), p1 = an(k * 1.7, OBEN + 0.95), mi = p0.clone().lerp(p1, 0.5); mi.y -= 0.18; const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mi, p1), 6, 0.035, 5); const r = new THREE.Mesh(g, MAT.seil); w.gruppe.add(r); } }
        }
      }
      // 🌊 Fluss + See, dazu Wasserfälle am Eisberg
      for (const p of WASSER) flaeche(p, 0.05, wasserMat);
      for (const [a, b] of [[642, 295], [705, 503]]) { const [x, zz] = P([a, b]), wi = Math.atan2(x - BM[0], zz - BM[1]); for (const [r, y0, y1] of [[BERG_R + 0.4, 0, 4.4], [BERG_R, 4.4, OBEN]]) deko(new THREE.CylinderGeometry(r + 0.06, r + 0.06, y1 - y0, 6, 1, true, wi - 0.19, 0.38), wasserMat, BM[0], (y0 + y1) / 2, BM[1], false); }
// 🕳️ Hier verschwindet der Fluss im Fels: Tunnel-Tor, ganz dicht an der Felswand (Fels-Kante auf der Zeichnung: 640,670 → 715,668)
      const [k0, k1] = PL([[640, 670], [715, 668]]), [tx] = P([671.5, 0]), tz = k0[1] + (k1[1] - k0[1]) * (tx - k0[0]) / (k1[0] - k0[0]), tw = Math.PI - Math.atan2(k1[1] - k0[1], k1[0] - k0[0]);
      const tief = w.malTextur(128, (g, n) => { const v = g.createRadialGradient(n / 2, n * 0.55, n * 0.08, n / 2, n * 0.5, n * 0.52); v.addColorStop(0, '#020910'); v.addColorStop(0.55, '#07202f'); v.addColorStop(1, '#1d5878'); g.fillStyle = v; g.fillRect(0, 0, n, n); });
      deko(new THREE.CircleGeometry(1.55, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ map: tief }), tx, 0.04, tz - 0.03, false).rotation.y = tw;
      deko(new THREE.TorusGeometry(1.6, 0.24, 7, 18, Math.PI), eisWand, tx, 0, tz, true).rotation.y = tw;
      for (const [x, y, r] of SCHOLLEN) { const [a, b] = P([x, y]); saeule(a, b, r, 0, 0.32, MAT.schnee, 'gras'); }
      // 🛕 Tempel
      const mx = (TP.x0 + TP.x1) / 2, mz = (TP.z0 + TP.z1) / 2, K = (a, b, c, d, e, f, m = tempelStein) => w.kiste(a, b, c, d, e, f, m, 'stein');
      K(TP.x0, 0, TP.z0, TP.x1, TP.h, TP.z1);
      for (let k = 0; k < 4; k++) { const h = TP.h * (k + 1) / 5, l0 = P([0, 1192])[1], r0 = P([0, 1235])[1]; K(TP.x0 - 0.75 * (4 - k), 0, l0, TP.x0 - 0.75 * (3 - k), h, l0 + 4.4); K(TP.x1 + 0.75 * (3 - k), 0, r0, TP.x1 + 0.75 * (4 - k), h, r0 + 4.4); }
      const [ix0, iz0] = P([508, 1196]), [ix1, iz1] = P([690, 1298]);
      for (let k = 0; k < 5; k++) for (const zz of [iz0, iz1]) saeule(ix0 + (ix1 - ix0) * k / 4, zz, 0.42, TP.h, 6, eisWand, 'stein');
      K(ix0 - 1, 6, iz0 - 0.9, ix1 + 1, 6.6, iz1 + 0.9); K(ix0 + 0.6, 6.6, iz0 + 0.4, ix1 - 0.6, 7.3, iz1 - 0.4, MAT.schnee); K(ix0 + 3, 7.3, iz0 + 1.7, ix1 - 3, 8, iz1 - 1.7, MAT.schnee);
      saeule(mx - 0.7, mz, 0.75, TP.h, 6, MAT.kristall, 'stein');   // die Säule in der Mitte leuchtet
      // 🌲 Bäume + Eissäulen genau auf den Punkten
      for (const [a, b, art] of PUNKTE) {
        const [x, zz] = P([a, b]);
        if (art === 's') { const h = 5 + z() * 3; saeule(x, zz, 0.75, 0, h, MAT.eis, 'stein'); deko(new THREE.ConeGeometry(0.72, 1.6, 9), MAT.eis, x, h + 0.8, zz); continue; }
        const platz = Math.min(...w.koll.map(c => c.y1 < 2 ? 9 : c.typ === 'box' ? Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - zz, 0, zz - c.z1)) : Math.hypot(x - c.x, zz - c.z) - c.r)), f = Math.max(0.5, Math.min(1, (platz - 0.1) / 2.1));
        const h = 7 + z() * 2; saeule(x, zz, 0.3, 0, h, MAT.rinde, 'holz');
        for (let k = 0; k < 4; k++) { deko(new THREE.ConeGeometry((2.1 - k * 0.42) * f, 2.1, 10), nadel, x, h * 0.36 + k * h * 0.17, zz); deko(new THREE.ConeGeometry((1.2 - k * 0.24) * f, 0.55, 10), MAT.schnee, x, h * 0.36 + 0.8 + k * h * 0.17, zz, false); }
      }
      // ✨ Kristalle an den Höhlenwänden, Eiszapfen an der Decke
      const inH = (x, zz) => inPoly(x, zz, HOE), nurH = (d, y) => q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return inH(x, zz) && linie(x, zz, HOE, true) > 1.3 && !licht.some(([a, b, r]) => Math.hypot(a - x, b - zz) < r + 0.4) && y(x, zz, q); };
      const zapfen = new THREE.ConeGeometry(0.16, 1, 6); zapfen.rotateX(Math.PI); zapfen.translate(0, -0.5, 0);
      streuen(260, zapfen, eisWand, nurH(0, (x, zz, q) => [x, DACH + 0.02, zz, 0.7 + q() * 0.9, q() * 6, 0.4 + q() * 1.1]));
      const kr = new THREE.ConeGeometry(0.16, 0.9, 5); kr.translate(0, 0.4, 0);
      const wandNah = AUSK.concat(kurve(PL(SUEDWAND), 1), kurve(PL(BOGEN), 1), FELS.flatMap(f => kurve(PL(f), 1, true))).filter(([x, zz]) => inPoly(x, zz, HOE) || linie(x, zz, HOE, true) < 1);
      for (const mat of [MAT.kristall, MAT.kristallLila]) streuen(mat === MAT.kristall ? 80 : 60, kr, mat, q => { const [a, b] = wandNah[Math.floor(q() * wandNah.length)], u = q() * 6.28, x = a + Math.cos(u) * 1.35, zz = b + Math.sin(u) * 1.35; return inH(x, zz) && !karte.sperre(x, zz) && linie(x, zz, HOE, true) > 0.9 ? [x, 0, zz, 0.6 + q(), q() * 6, 0.5 + q() * 1.2] : null; });
      for (const [a, b, f] of [[290, 800, 0x8fe0ff], [560, 1015, 0xb89aff], [900, 860, 0x7fd8ff]]) { const l = new THREE.PointLight(f, 14, 17, 1.4); l.position.set(P([a, b])[0], DACH - 1, P([a, b])[1]); w.gruppe.add(l); }
      // ❄️ kleine Schneehaufen
      streuen(160, new THREE.SphereGeometry(0.5, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), MAT.schnee, q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return karte.frei(x, zz) ? [x, 0, zz, 0.5 + q() * 1.2, 0, 0.22] : null; });
      // ---------- ✨ Neue Deko (nur zum Anschauen) ----------
      const draussen = q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return karte.frei(x, zz) && !karte.sperre(x, zz) ? [x, zz] : null; };
      // 🧊 Eiszapfen oben an der Außenwand
      streuen(420, zapfen, MAT.eis, q => { const i = Math.floor(q() * AUSK.length), a = AUSK[i], b = AUSK[(i + 1) % AUSK.length], u = q(), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = a[0] + (b[0] - a[0]) * u, zz = a[1] + (b[1] - a[1]) * u, nx = -(b[1] - a[1]) / l * 1.08, nz = (b[0] - a[0]) / l * 1.08, sg = inPoly(x + nx, zz + nz, AUS) ? 1 : -1, px = x + nx * sg, pz = zz + nz * sg;
        return inPoly(px, pz, HOE) || brNah(px, pz) < 2.5 || aufWeg(SW, px, pz)[1] < 3 || aufWeg(SO, px, pz)[1] < 3 ? null : [px, 5 + q() * 1.5, pz, 0.8 + q() * 1.4, q() * 6, 0.8 + q() * 1.6]; });
      // 💎 Eisbrocken, die aus dem Schnee schauen
      const splitter = new THREE.ConeGeometry(0.22, 0.8, 5); splitter.translate(0, 0.3, 0); splitter.rotateZ(0.25);
      streuen(240, splitter, M({ color: 0x9fdcff, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, flatShading: true }), q => { const p = draussen(q); return p && [p[0], 0, p[1], 0.4 + q() * 0.9, q() * 6]; });
      // 🐾 Pfotenspuren im Schnee
      const pfote = new THREE.CircleGeometry(0.1, 10); pfote.rotateX(-Math.PI / 2); pfote.scale(1, 1, 1.35);
      let spur = null, n0 = 0; streuen(320, pfote, M({ color: 0x8aa4c4, roughness: 1 }), q => {
        if (!spur || n0 >= 16) { const p = draussen(q); if (!p) return null; spur = [...p, q() * 6.28]; n0 = 0; }
        spur[2] += (q() - 0.5) * 0.3; spur[0] += Math.sin(spur[2]) * 0.45; spur[1] += Math.cos(spur[2]) * 0.45; n0++;
        const s = n0 % 2 ? 0.16 : -0.16, x = spur[0] + Math.cos(spur[2]) * s, zz = spur[1] - Math.sin(spur[2]) * s;
        if (!karte.frei(x, zz)) { spur = null; return null; } return [x, 0.012, zz, 1, spur[2]];
      });
      // 🐟 Fische für die Pinguine am Ufer
      const fisch = new THREE.SphereGeometry(0.16, 10, 6); fisch.scale(1.7, 0.35, 0.75); const flosse = new THREE.ConeGeometry(0.12, 0.2, 3); flosse.rotateZ(-Math.PI / 2); flosse.scale(1, 0.25, 1); flosse.translate(-0.33, 0, 0);
      const amSee = q => { const x = X0 + q() * NX, zz = P([0, 1340])[1] + q() * 13; return inPoly(x, zz, AUS) && !imWasser(x, zz) && linie(x, zz, WASSER[2], true) < 2.5 ? [x, 0.05, zz, 0.8 + q() * 0.5, q() * 6] : null; };
      for (const g of [fisch, flosse]) streuen(30, g, M({ color: 0xff8a50, roughness: 0.4, metalness: 0.3 }), amSee);
      // ⛄ Schneemänner
      const plaetze = []; for (let i = 0; i < 400 && plaetze.length < 9; i++) { const p = draussen(z); if (p && !plaetze.some(([a, b]) => Math.hypot(a - p[0], b - p[1]) < 9)) plaetze.push(p); }
      const kugel = new THREE.SphereGeometry(1, 14, 10), knopf = M({ color: 0x1a1a22 }), nase = M({ color: 0xff7a1a }), hut = M({ color: 0x222a3a }), schal = M({ color: 0xd83a3a });
      for (const [x, zz] of plaetze) {
        const g = new THREE.Group(), teil = (geo, mat, px, py, pz, gr = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.setScalar(gr); m.castShadow = true; g.add(m); return m; };
        teil(kugel, MAT.schnee, 0, 0.36, 0, 0.42); teil(kugel, MAT.schnee, 0, 0.94, 0, 0.3); teil(kugel, MAT.schnee, 0, 1.37, 0, 0.21);
        for (const s of [-0.07, 0.07]) teil(kugel, knopf, s, 1.43, 0.19, 0.03); for (const y of [0.85, 1.02]) teil(kugel, knopf, 0, y, 0.3, 0.035);
        teil(new THREE.ConeGeometry(0.04, 0.22, 8), nase, 0, 1.36, 0.3).rotation.x = Math.PI / 2;
        teil(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 12), hut, 0, 1.65, 0); teil(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 12), hut, 0, 1.54, 0); teil(new THREE.TorusGeometry(0.2, 0.05, 8, 16), schal, 0, 1.18, 0).rotation.x = Math.PI / 2;
        g.position.set(x, 0, zz); g.rotation.y = z() * 6.28; w.gruppe.add(g);
      }
      // 🌌 Nordlichter am Himmel
      lichter.length = 0;
      const verlauf = w.malTextur(128, (g, n) => { g.clearRect(0, 0, n, n); for (let x = 0; x < n; x += 2) { const h = 0.45 + 0.4 * Math.abs(Math.sin(x * 0.21) * Math.sin(x * 0.047 + 1)), v = g.createLinearGradient(0, n * (1 - h), 0, n); v.addColorStop(0, '#ffffff00'); v.addColorStop(0.75, '#ffffffcc'); v.addColorStop(1, '#ffffff00'); g.fillStyle = v; g.fillRect(x, 0, 2, n); } });
      for (const [farbe, zz, y, wi] of [[0x30ff9a, -72, 30, 0.2], [0x40d0ff, -60, 38, -0.35], [0xb070ff, -80, 44, 0.05]]) {
        const geo = new THREE.PlaneGeometry(130, 22, 60, 1), pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.09 + y) * 7);
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: verlauf, color: farbe, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.position.set(0, y, zz); m.rotation.y = wi; w.gruppe.add(m); lichter.push(m);
      }
      // 🐧 Pinguine am See
      pinguine.length = 0;
      const schwarz = M({ color: 0x1a1a22, roughness: 0.6 }), weiss = M({ color: 0xf8f8f8, roughness: 0.6 }), gelb = M({ color: 0xffa020, roughness: 0.5 });
      for (let k = 0; k < 9; k++) {
        const pg = new THREE.Group(), teil = (geo, mat, x, y, zz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); m.castShadow = true; pg.add(m); return m; };
        teil(new THREE.SphereGeometry(0.28, 12, 10), schwarz, 0, 0.42, 0).scale.y = 1.5; teil(new THREE.SphereGeometry(0.24, 12, 10), weiss, 0, 0.4, 0.13).scale.set(0.9, 1.35, 0.6);
        teil(new THREE.SphereGeometry(0.19, 12, 10), schwarz, 0, 0.92, 0); teil(new THREE.ConeGeometry(0.05, 0.16, 6), gelb, 0, 0.9, 0.22).rotation.x = Math.PI / 2;
        for (const s of [-0.07, 0.07]) { teil(new THREE.SphereGeometry(0.035, 6, 4), weiss, s, 0.97, 0.15); teil(new THREE.BoxGeometry(0.1, 0.03, 0.16), gelb, s * 1.4, 0.02, 0.05); }
        pg.scale.setScalar(0.8 + (k % 3) * 0.2); w.gruppe.add(pg);
        const [x, zz] = P([[400, 1385], [640, 1430], [810, 1405]][k % 3]); pinguine.push({ g: pg, mx: x, mz: zz, w: k * 1.7, r: 2 + (k % 3) * 0.5, v: 0.25 + (k % 4) * 0.08 });
      }
      // ❄️ Schneeflocken (nicht in den Höhlen)
      const n = 1500, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { let x, zz; do { x = (Math.random() - 0.5) * 100; zz = (Math.random() - 0.5) * 110; } while (inH(x, zz)); pos.set([x, Math.random() * 25, zz], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      flocken = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 })); w.gruppe.add(flocken);
    },
    // Darf hier Deko stehen? (draußen, nicht im Wasser, nicht auf Stiegen und Wegen)
    sperre: (x, z) => w.koll.some(c => c.y0 < 1 && (c.typ === 'box' ? x > c.x0 - 0.1 && x < c.x1 + 0.1 && z > c.z0 - 0.1 && z < c.z1 + 0.1 : Math.hypot(x - c.x, z - c.z) < c.r + 0.1)),
    frei: (x, z) => inPoly(x, z, AUS) && !imWasser(x, z) && WASSER.every(p => linie(x, z, p, true) > 1.4) && !inPoly(x, z, HOE) && linie(x, z, HOE, true) > 3 && Math.hypot(x - P(TOR)[0], z - P(TOR)[1]) > 5 && linie(x, z, AUS, true) > 1.8 && aufWeg(SW, x, z)[1] > 4 && aufWeg(SO, x, z)[1] > 4.5 && !(x > TP.x0 - 4.5 && x < TP.x1 + 4.5 && z > TP.z0 - 1.5 && z < TP.z1 + 1.5),
    wasser: p => p.y < 0.62 && (imWasser(p.x, p.z) || ausserhalb(p.x, p.z, 2.8)),
    draussen: p => p.y < 0.6 && ausserhalb(p.x, p.z, 3.4),   // 🌊 ins Meer gefallen
    spawn(i) { const [x, z] = P(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + (r % 2) * 0.95, 1, z + Math.floor(r / 2) * 0.95]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % MONSTER.length]); return [x + Math.floor(i / 8) * 1.1, 0.5, z]; },
    knastOrt() { const [x, z] = P([895, 860]); return [x, 1, z]; },
    innen: (x, z) => inPoly(x, z, AUS),
    wander: NETZ.wander, navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { P, AUSK, wege: NETZ.wege, inPoly, STIEGE_W, STIEGE_O, BERG, MONSTER, AFFEN },
    menuKamera: (t, k) => { k.position.set(Math.cos(t) * 40, 30, Math.sin(t) * 46); k.lookAt(0, 2, 0); },
    update(dt, zeit) {
      for (const p of pinguine) {   // 🐧 watscheln im Kreis
        p.w += dt * p.v;
        const px = p.mx + Math.cos(p.w) * p.r, pz = p.mz + Math.sin(p.w) * p.r, auf = SCHOLLEN.some(([a, b, r]) => Math.hypot(P([a, b])[0] - px, P([a, b])[1] - pz) < r + 0.1) ? 0.32 : 0;
        p.g.position.set(px, auf + Math.abs(Math.sin(zeit * 8 + p.r)) * 0.07 + Math.max(0, Math.sin(zeit * 0.9 + p.r * 2) - 0.93) * 5, pz);   // ab und zu ein Hüpfer
        p.g.rotation.set(Math.sin(zeit * 16 + p.r) * 0.05, -p.w + Math.sin(zeit * 8 + p.r) * 0.12, Math.sin(zeit * 8 + p.r) * 0.2);
      }
      if (flocken) { const p = flocken.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 1.6; if (y < 0) y += 25; p.setY(i, y); } p.needsUpdate = true; }
      if (zeiger) zeiger.rotation.y = Math.sin(zeit * 3) * 0.3;
      lichter.forEach((m, i) => { m.position.x = Math.sin(zeit * 0.08 + i * 2) * 12; m.material.opacity = 0.45 + 0.25 * Math.sin(zeit * 0.5 + i * 2.1); });
    },
    klang(s) { s.rauschen(2.5, 400, 0.5, 0.05, 'lowpass'); },   // 🌬️ Wind
  };
  return karte;
}
