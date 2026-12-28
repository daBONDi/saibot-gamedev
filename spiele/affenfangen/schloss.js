// =====================================================================
//  👻 SPUKSCHLOSS – nach der Zeichnung vom Kind (assets/affenfangen/maps/map-spuckschloss.jpeg)
//  Alle Zahlen-Paare sind Punkte auf der Zeichnung, X()/Z() machen Meter daraus. Oben = Norden = -z.
//  Der Boden vom Spiel ist immer 0, darum liegt der KELLER auf 0 und Garten + Schloss liegen GE Meter höher.
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
export function schlossKarte(w, { M, streuen, regal, fotoMerken }) {
  const { THREE, kiste, saeule, deko, boden, malTextur, flecken } = w, { inPoly, linie, wand, block, flaeche, wegeNetz } = zeichenKasten(w, { MAT: w.spielMat });
  const MASS = 0.12, X = x => (x - 421) * MASS, Z = y => (y - 560) * MASS, P = ([x, y]) => [X(x), Z(y)], PL = l => l.map(P);
  const GE = 3, E1 = 7, OG = 7.5, DA = 12, D = 0.35, TUER = 2.8;   // Erdgeschoss-Boden, Decke, 2. Stock, Dach, halbe Mauer, Höhe der Löcher

  // ---------- 🗺️ Die Zeichnung ----------
  const GARTEN = [[175, 385], [350, 359], [580, 363], [585, 500], [308, 500], [308, 705], [168, 688]];
  const KELLER = [[538, 500], [645, 500], [675, 703], [590, 722], [538, 748]];
  const SCHLOSS = [308, 500, 538, 762], GRUFT = [437, 382, 537, 463], SEE = [[175, 385], [268, 371], [262, 400], [248, 435], [228, 470], [205, 492], [178, 510]];
  const AUSSEN = [[175, 385], [350, 359], [580, 363], [585, 500], [645, 500], [675, 703], [590, 722], [538, 748], [538, 762], [308, 762], [308, 705], [168, 688]];
  const BAEUME = [[301, 374], [397, 372], [554, 376], [280, 415], [285, 425], [272, 439], [264, 459], [247, 474], [208, 500], [229, 498], [288, 468], [348, 410], [352, 446], [365, 453], [424, 420], [385, 487], [553, 466], [207, 540], [238, 614], [233, 668], [298, 534]];
  const AFFEN = [[257, 449], [244, 457], [260, 471], [231, 477], [248, 485], [268, 483], [234, 488], [250, 498]];
  const MONSTER = [[575, 671], [594, 665], [567, 689], [591, 684], [612, 680]];
  const FENSTER = [622, 662], TOR = 620, KAMIN = [490, 410];
  const [KX, KZ] = P(KAMIN), OFEN = GE + 9, LOCH = 1.5;   // Kessel, Oberkante vom Rauchfang, halbe Breite vom Schacht

  const GA = PL(GARTEN), KE = PL(KELLER), AUS = PL(AUSSEN), SW = PL(SEE);
  const im = ([a, b, c, d], x, z, r = 0) => x > X(a) - r && x < X(c) + r && z > Z(b) - r && z < Z(d) + r;
  const NETZ = wegeNetz({ AUSK: AUS, start: P(AFFEN[0]), hoehe: GE + 0.4, box: [-33, -27, 66, 54] });
  const gerade = l => { const o = []; l.slice(1).forEach((b, i) => { const a = l[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.45); for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); o.push(l[l.length - 1]); return o; };

  const spukZeit = () => (Date.now() / 1000) % 100000;   // gleiche Zeit bei allen (online)
  const SP = { feuer: [], blasen: [], rauch: [], hexe: null, kessel: { x: KX, z: KZ }, kesselLicht: null, lacheT: 0 };
  const SPM = {
    stein: M({ map: malTextur(256, (g, n, z) => {
      g.fillStyle = '#5a5862'; g.fillRect(0, 0, n, n);
      for (let y = 0; y < n; y += 32) for (let x = (y / 32) % 2 * 24; x < n + 48; x += 48) { g.fillStyle = ['#625f6a', '#55525c', '#6a6772', '#4e4c56'][Math.floor(z() * 4)]; g.fillRect(x + 1, y + 1, 45, 29); }
      g.fillStyle = '#34323a'; for (let y = 0; y < n; y += 32) g.fillRect(0, y, n, 2);
      flecken(g, n, z, ['#3e5a3a', '#4a6a40'], 30, 2, 10);   // Moos
    }), roughness: 0.95 }),
    boden: M({ map: malTextur(128, (g, n) => { for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#3a3640' : '#76707e'; g.fillRect(x * 32, y * 32, 32, 32); } }), roughness: 0.5 }),
    gras: M({ map: malTextur(256, (g, n, z) => { g.fillStyle = '#22301e'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#2a3a24', '#1a2616', '#34402a', '#2a2a22'], 400, 2, 10); }), roughness: 1 }),
    holz: M({ color: 0x4a2e1e, roughness: 0.8 }), holzHell: M({ color: 0x7a4e2e, roughness: 0.8 }),
    samt: M({ color: 0x8a1a2a, roughness: 1 }), gold: M({ color: 0xd8a83a, metalness: 0.5, roughness: 0.35 }),
    eisen: M({ color: 0x2a2a30, metalness: 0.5, roughness: 0.5 }), schwarz: M({ color: 0x111114, roughness: 0.6 }),
    flamme: M({ color: 0xffb040, emissive: 0xff7a1a, emissiveIntensity: 2.2 }), kerze: M({ color: 0xf4ecd8, roughness: 0.7 }),
    trank: M({ color: 0x6aff4a, emissive: 0x3ad81a, emissiveIntensity: 1.6, roughness: 0.2 }),
    hexeHaut: M({ color: 0x8ac86a, roughness: 0.8 }), hexeKleid: M({ color: 0x5a2a8a, roughness: 0.9 }),
  };
  fotoMerken({ tempel: [SPM.stein], schach: [SPM.boden], waldboden: [SPM.gras], holz: [SPM.holz, SPM.holzHell] });
  SPM.stein.color.setScalar(1.9); SPM.holz.color.multiplyScalar(1.8); SPM.gras.color.setScalar(1.7);   // die Fotos sind sonst zu dunkel
  const wasser = M({ color: 0x1a4f9a, emissive: 0x0a2a6a, emissiveIntensity: 0.6, roughness: 0.08, transparent: true, opacity: 0.88 }), tot = M({ color: 0x8a7464, roughness: 1 }), scheibe = M({ color: 0xffd27a, emissive: 0xffa030, emissiveIntensity: 0.9 }), laken = M({ color: 0xc8c4d8, roughness: 1 });

  const karte = {
    id: 'spukschloss', name: '👻 Spukschloss', rand: 40, folgen: true, zimmer: true, draussenText: '🌲 Der dunkle Wald lässt dich nicht durch',
    stimmung: { himmel: 0x1a1430, nebel: 0x2a2442, near: 18, far: 95, hemi: 0x9a90d0, boden: 0x1a1a24, hemiI: 2.3, sonne: 1.5, sonneFarbe: 0xa8b8ff },
    kamin: { x: KX, z: KZ, y: GE },
    bauen() {
      NETZ.neu(); SP.feuer.length = SP.blasen.length = SP.rauch.length = 0; const weit = !!this.weit, z = w.zufall(1717), ST = SPM.stein;
      const K = (a, y0, b, c, y1, d, m = ST, art = 'stein') => kiste(X(a), y0, Z(b), X(c), y1, Z(d), m, art);
      // gerade Mauer mit Öffnungen: quer = entlang x. Öffnung = [von, bis, unten, oben]
      const mauer = (quer, fest, a, b, y0, y1, d, loecher = [], m = ST) => {
        const F = quer ? Z(fest) : X(fest), U = quer ? X : Z, S = (p, q, u, o) => { if (q - p > 0.01 && o - u > 0.01) quer ? kiste(p, u, F - d, q, o, F + d, m, 'stein') : kiste(F - d, u, p, F + d, o, q, m, 'stein'); };
        let p = U(a) - d; for (const [v, n, u, o] of loecher) { S(p, U(v), y0, y1); S(U(v), U(n), y0, u); S(U(v), U(n), o, y1); p = U(n); } S(p, U(b) + d, y0, y1);
      };
      const licht = (a, b, y, f, i, r) => { const l = new THREE.PointLight(f, i * 2.2, r * 1.3, 1.3); l.position.set(X(a), y, Z(b)); w.gruppe.add(l); return l; };
      const fackel = (a, b, y, nx, nz) => { const x = X(a) + nx * 0.2, zz = Z(b) + nz * 0.2; deko(new THREE.CylinderGeometry(0.05, 0.035, 0.6, 6), SPM.holz, x, y, zz, false); SP.feuer.push(deko(new THREE.ConeGeometry(0.11, 0.38, 7), SPM.flamme, x, y + 0.45, zz, false)); };
      const heben = (dy, bau) => { const g0 = w.gruppe.children.length, k0 = w.koll.length; bau(); for (const o of w.gruppe.children.slice(g0)) o.position.y += dy; for (const c of w.koll.slice(k0)) { c.y0 += dy; c.y1 += dy; } };

      // ---------- 🌳 Garten ----------
      boden(SPM.gras, 'gras', 200, 60);
      block(GA, 0, GE, SPM.gras, { zelle: 0.5 }).userData.art = 'gras';
      flaeche(SW, GE + 0.05, wasser);
      const tor = zz => weit && Math.abs(zz - Z(TOR)) < 2.4;
      wand(gerade(PL([[308, 705], [168, 688], [175, 385], [350, 359], [580, 363], [585, 500]])), 0.5, (x, zz) => x < X(180) && tor(zz) ? [GE + 3.4, GE + 5] : [0, GE + 5], ST);
      if (weit) { const x = X(169.6); for (const s of [-1, 1]) kiste(x - 0.7, 0, Z(TOR) + s * 2.4 - 0.35, x + 0.7, GE + 5.4, Z(TOR) + s * 2.4 + 0.35, SPM.holz, 'holz'); for (let k = 0; k < 9; k++) kiste(x - 0.5 - (k + 1) * 0.8, 0, Z(TOR) - 2, k ? x - 0.5 - k * 0.8 : x + 0.6, GE * (9 - k) / 9 - (k ? 0 : 0.01), Z(TOR) + 2, ST, 'stein'); }
      BAEUME.forEach((p, i) => {   // tote Bäume mit Ästen zum Klettern
        const [x, zz] = P(p), h = 4.6 + z() * 2.6, r = 0.22 + z() * 0.1; saeule(x, zz, r, GE, GE + h, tot, 'holz');
        for (let k = 0; k < 3; k++) { const y = GE + h * (0.5 + k * 0.17), l = 1.2 + z() * 0.5, s = (k + i) % 2 ? 1 : -1, q = (k + (i >> 1)) % 2, a = q ? [Math.min(x, x + s * l), zz - 0.09, Math.max(x, x + s * l), zz + 0.09] : [x - 0.09, Math.min(zz, zz + s * l), x + 0.09, Math.max(zz, zz + s * l)]; if (im(GRUFT, (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, 1.1) || im(SCHLOSS, x + (q ? s * l : 0), zz + (q ? 0 : s * l), 0.6)) continue; kiste(a[0], y, a[1], a[2], y + 0.18, a[3], tot, 'holz'); }
        for (let k = 0; k < 6; k++) { const a = z() * 6.28, l = 0.8 + z() * 0.9, t = deko(new THREE.CylinderGeometry(0.012, 0.05, l, 5), tot, x + Math.cos(a) * l * 0.35, GE + h + l * 0.3, zz + Math.sin(a) * l * 0.35, false); t.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); }
      });

      // ---------- 🏰 Schloss ----------
      kiste(X(308) - D, 0, Z(500) - D, X(538) + D, GE - 0.15, Z(762) + D, ST, 'stein'); kiste(X(308) - D, GE - 0.15, Z(500) - D, X(538) + D, GE + 0.02, Z(762) + D, SPM.boden, 'stein');
      mauer(true, 500, 308, 538, GE + 0.02, DA, D, [[422, 487, GE + 0.02, GE + 3.5]]);            // Schlosstor (pink)
      mauer(true, 762, 308, 538, GE + 0.02, DA, D);
      mauer(false, 308, 500, 762, GE + 0.02, DA, D, [[...FENSTER, OG + 0.5, OG + 3.3]]);          // offenes Fenster
      mauer(false, 538, 500, 762, GE + 0.02, DA, D, [[503, 531, GE + 0.02, GE + 3.4], [640, 672, GE + 0.02, GE + 0.02 + TUER]]);   // Kellerstiege + pinkes Loch
      K(380, GE + 0.02, 545, 486, E1, 662); mauer(false, 484.5, 528, 545, GE + 0.02, E1, 0.18);    // gestreifter Block
      const N = 12; for (let k = 0; k < N; k++) K(490 - 8.5 * (k + 1), GE + 0.02, 662, 490 - 8.5 * k, GE + (OG - GE) * (k + 1) / N, 706, SPM.boden);   // Stiege in den 2. Stock
      K(378, GE + 0.02, 662, 388, E1, 706); mauer(true, 707.5, 379.5, 498.5, GE + 0.02, E1, 0.18);
      for (const [a, b, c, d] of [[308, 500, 538, 662], [308, 662, 388, 706], [490, 662, 538, 706], [308, 706, 538, 762]]) kiste(X(a) + (a === 308 ? D : 0), E1, Z(b) + (b === 500 ? D : 0), X(c) - (c === 538 ? D : 0), OG, Z(d) - (d === 762 ? D : 0), SPM.holz, 'holz');
      kiste(X(308) - 0.6, DA, Z(500) - 0.6, X(538) + 0.6, DA + 0.4, Z(762) + 0.6, ST, 'stein');
      for (let k = 0; k < 14; k++) { const x = X(308) + (X(538) - X(308)) * k / 13, zz = Z(500) + (Z(762) - Z(500)) * k / 13; for (const q of [Z(500) - 0.3, Z(762) + 0.3]) kiste(x - 0.55, DA + 0.4, q - 0.3, x + 0.55, DA + 1.3, q + 0.3, ST, 'stein'); if (k && k < 13) for (const q of [X(308) - 0.3, X(538) + 0.3]) kiste(q - 0.3, DA + 0.4, zz - 0.55, q + 0.3, DA + 1.3, zz + 0.55, ST, 'stein'); }
      for (const [a, y] of [[335, OG + 1.9], [375, OG + 1.9], [455, OG + 1.9], [510, OG + 1.9], [345, GE + 2.1], [385, GE + 2.1]]) { deko(new THREE.BoxGeometry(1.1, 1.8, 0.04), scheibe, X(a), y, Z(500) - D - 0.02, false); for (const g of [[0.08, 1.8], [1.1, 0.08]]) deko(new THREE.BoxGeometry(g[0], g[1], 0.06), SPM.eisen, X(a), y, Z(500) - D - 0.03, false); }
      // 2. Stock: Thronsaal, kleine Zimmer
      const o = (quer, fest, a, b, l) => mauer(quer, fest, a, b, OG, DA, 0.15, l);
      o(true, 538, 373, 486); o(false, 488, 538, 706, [[567, 604, OG, OG + TUER]]); o(true, 662, 373, 486); o(true, 707, 403, 486);
      for (const [x, a, b] of [[335, 521, 553], [342, 574, 605], [349, 627, 677]]) { o(false, x, a, b); o(true, b, 312, x - 2.6); }
      for (const [x, a, b] of [[512, 521, 531], [512, 553, 609], [512, 631, 670], [512, 692, 720]]) { o(false, x, a, b); o(true, b, x + 2.6, 534); } o(false, 512, 746, 758);
      // 👑 Thronsaal
      const teppich = (a, b, c, d, y) => deko(new THREE.BoxGeometry(X(c) - X(a), 0.02, Z(d) - Z(b)), SPM.samt, (X(a) + X(c)) / 2, y + 0.012, (Z(b) + Z(d)) / 2, false);
      teppich(373, 594, 462, 608, OG); K(462, OG, 612, 484, OG + 0.4, 656, SPM.boden); K(472, OG + 0.4, 626, 482, OG + 1.0, 642, SPM.gold); K(480, OG + 1.0, 626, 483, OG + 3.1, 642, SPM.gold); for (const q of [626, 640]) K(472, OG + 1.0, q, 480, OG + 1.45, q + 2, SPM.gold);
      deko(new THREE.BoxGeometry(0.06, 1.7, 1.4), SPM.samt, X(479.6), OG + 2, Z(634), false); teppich(455, 594, 462, 634, OG); teppich(462, 628, 472, 640, OG + 0.4);
      // 🍽️ Esssaal
      K(350, OG + 0.8, 730, 470, OG + 0.95, 740, SPM.holz, 'holz'); for (const a of [353, 408, 464]) K(a, OG, 732, a + 3, OG + 0.8, 738, SPM.holz, 'holz');
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const a = 360 + k * 16.5, q = 735 + s * 10; K(a - 2.2, OG, q - 2, a + 2.2, OG + 0.5, q + 2, SPM.holzHell, 'holz'); const t = deko(new THREE.CylinderGeometry(0.22, 0.16, 0.03, 16), SPM.kerze, X(a), OG + 0.97, Z(735 + s * 2.8), false); t.castShadow = false; }
      for (const a of [376, 410, 444]) { deko(new THREE.CylinderGeometry(0.045, 0.05, 0.35, 8), SPM.kerze, X(a), OG + 1.12, Z(735), false); SP.feuer.push(deko(new THREE.ConeGeometry(0.04, 0.13, 6), SPM.flamme, X(a), OG + 1.36, Z(735), false)); }
      // 🛏️ Betten und Schränke
      const bett = (a, b, s) => { const x = X(a), zz = Z(b); kiste(x - 0.5, OG, zz - 1, x + 0.5, OG + 0.35, zz + 1, SPM.holz, 'holz'); kiste(x - 0.46, OG + 0.35, zz - 0.95, x + 0.46, OG + 0.55, zz + 0.95, laken, 'holz'); kiste(x - 0.5, OG + 0.35, zz + s * 1.05 - 0.05, x + 0.5, OG + 1.15, zz + s * 1.05 + 0.05, SPM.holz, 'holz'); }, schrank = (a, b) => kiste(X(a) - 0.3, OG, Z(b) - 0.55, X(a) + 0.3, OG + 2.1, Z(b) + 0.55, SPM.holz, 'holz');
      bett(316, 541, 1); bett(316, 594, 1); schrank(314.5, 566); bett(529.5, 598, 1); bett(529.5, 659, 1); bett(529.5, 708, 1); schrank(531.5, 570); schrank(531.5, 638); schrank(531.5, 748); schrank(315, 612);
      for (const [a, b, y, nx, nz] of [[414, 497, GE + 2.2, 0, -1], [495, 497, GE + 2.2, 0, -1], [380, 570, GE + 2.2, -1, 0], [380, 640, GE + 2.2, -1, 0], [486, 600, GE + 2.2, 1, 0], [430, 759, GE + 2.2, 0, -1], [340, 759, GE + 2.2, 0, -1], [420, 539.3, OG + 2.2, 0, 1], [420, 660.7, OG + 2.2, 0, -1], [486.7, 555, OG + 2.2, -1, 0], [370, 759, OG + 2.3, 0, -1], [450, 759, OG + 2.3, 0, -1], [489.3, 640, OG + 2.2, 1, 0]]) fackel(a, b, y, nx, nz);
      licht(455, 485, GE + 2.8, 0xffa050, 9, 14); licht(345, 610, GE + 3, 0xff9040, 14, 20); licht(512, 610, GE + 3, 0xff9040, 12, 18); licht(420, 735, GE + 2.6, 0xff9040, 9, 18); licht(425, 600, OG + 3, 0xffb060, 16, 20); licht(415, 732, OG + 3, 0xffb060, 14, 20);

      // ---------- 🕯️ Keller ----------
      wand(gerade(PL([[585, 500], [645, 500]])), 0.5, () => [0, GE + 5], ST); wand(gerade(PL([[645, 500], [675, 703], [590, 722], [541, 746.5]])), 0.5, () => [0, E1 + 0.4], ST);
      block(KE, E1, E1 + 0.35, ST, { zelle: 0.5 });
      flaeche(KE, 0.02, SPM.boden);
      const n = 9; for (let k = 0; k < n; k++) K(541 + k * 7, 0, 503, 541 + (k + 1) * 7, GE * (n - k) / n - (k ? 0 : 0.02), 532, SPM.boden);
      K(540.9, 0, 532, 582, E1, 592);                                                              // Kästchen: feste Wand
      kiste(X(538) + D, 0, Z(500), X(600), E1, Z(503), ST, 'stein');
      for (const [a, b] of [[655, 640], [650, 633], [661, 634], [548, 610], [549, 601]]) { saeule(X(a), Z(b), 0.38, 0, 1.05, SPM.holz, 'holz'); for (const y of [0.25, 0.8]) deko(new THREE.TorusGeometry(0.385, 0.025, 4, 18), SPM.eisen, X(a), y, Z(b), false).rotation.x = Math.PI / 2; }
      K(622, 0, 512, 631, 1, 521, SPM.holzHell, 'holz'); K(632, 0, 513, 639, 0.75, 520, SPM.holzHell, 'holz'); K(623.5, 1, 513.5, 629.5, 1.7, 519.5, SPM.holzHell, 'holz');
      fackel(583, 560, 2.4, 1, 0); fackel(541, 625, 2.2, 1, 0); fackel(541, 692, 2.2, 1, 0); licht(605, 615, 3.4, 0xff6a30, 20, 22);

      // ---------- 🧙 Gruft mit Hexe, Kessel und Rauchfang ----------
      const [ga, gb, gc, gd] = GRUFT, GD = GE + 4, S = LOCH + 0.3, m = SPM.stein;
      mauer(true, gb, ga, gc, GE, GD, 0.25); mauer(true, gd, ga, gc, GE, GD, 0.25, [[462, 512, GE, GE + TUER]]); mauer(false, ga, gb + 2.1, gd - 2.1, GE, GD, 0.25); mauer(false, gc, gb + 2.1, gd - 2.1, GE, GD, 0.25);
      const x0 = X(ga) - 0.4, x1 = X(gc) + 0.4, z0 = Z(gb) - 0.4, z1 = Z(gd) + 0.4;
      for (const q of [[x0, z0, x1, KZ - S], [x0, KZ + S, x1, z1], [x0, KZ - S, KX - S, KZ + S], [KX + S, KZ - S, x1, KZ + S]]) kiste(q[0], GD, q[1], q[2], GD + 0.4, q[3], m, 'stein');
      for (const s of [-1, 1]) { kiste(KX - S, GE + 3, KZ + (s < 0 ? -S : LOCH), KX + S, OFEN, KZ + (s < 0 ? -LOCH : S), m, 'stein'); kiste(KX + (s < 0 ? -S : LOCH), GE + 3, KZ - LOCH, KX + (s < 0 ? -LOCH : S), OFEN, KZ + LOCH, m, 'stein'); }
      for (const s of [-1, 1]) { deko(new THREE.BoxGeometry(S * 2 + 0.2, 0.25, 0.1), SPM.eisen, KX, OFEN - 0.3, KZ + s * (S + 0.05), false); deko(new THREE.BoxGeometry(0.1, 0.25, S * 2 + 0.2), SPM.eisen, KX + s * (S + 0.05), OFEN - 0.3, KZ, false); }
      heben(GE, () => {
        saeule(KX, KZ, 1.0, 0.3, 1.15, SPM.eisen, 'stein');
        w.koll.push({ typ: 'zyl', x: KX, z: KZ, r: 0.95, y0: 1.15, y1: 1.4, huepf: true });   // 🧪 Zaubertrank = Trampolin!
        deko(new THREE.TorusGeometry(1.0, 0.09, 8, 24), SPM.eisen, KX, 1.17, KZ).rotation.x = Math.PI / 2;
        const trank = deko(new THREE.CircleGeometry(0.95, 24), SPM.trank, KX, 1.12, KZ, false); trank.rotation.x = -Math.PI / 2;
        for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; deko(new THREE.BoxGeometry(0.12, 0.35, 0.12), SPM.eisen, KX + Math.cos(a) * 0.8, 0.15, KZ + Math.sin(a) * 0.8, false); }
        for (let k = 0; k < 4; k++) { const s = deko(new THREE.BoxGeometry(1.4, 0.14, 0.14), SPM.holz, KX, 0.08, KZ, false); s.rotation.y = k * 0.8; }
        for (let k = 0; k < 4; k++) SP.feuer.push(deko(new THREE.ConeGeometry(0.18, 0.45, 6), SPM.flamme, KX + (k - 1.5) * 0.3, 0.25, KZ + ((k % 2) - 0.5) * 0.3, false));
        for (let k = 0; k < 10; k++) SP.blasen.push({ m: deko(new THREE.SphereGeometry(0.08, 8, 6), SPM.trank, KX, 1.15, KZ, false), x: (Math.random() - 0.5) * 1.4, z: (Math.random() - 0.5) * 1.4, t: Math.random() });
        SP.kesselLicht = new THREE.PointLight(0x6aff4a, 8, 9, 1.5); SP.kesselLicht.position.set(KX, 2.2, KZ); w.gruppe.add(SP.kesselLicht);
        // die Hexe 🧙‍♀️ (rührt im Kessel, lacht, wenn du kommst)
        SP.hexe = (() => {
          const g = new THREE.Group(); g.position.set(KX + 1.9, 0, KZ); g.rotation.y = -Math.PI / 2; w.gruppe.add(g);
          const t = (geo, m, x, y, z, e = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; e.add(o); return o; };
          t(new THREE.ConeGeometry(0.62, 1.6, 16), SPM.hexeKleid, 0, 0.8, 0);
          t(new THREE.TorusGeometry(0.34, 0.04, 6, 16), M({ color: 0x1a1a1a }), 0, 1.15, 0).rotation.x = Math.PI / 2;
          t(new THREE.BoxGeometry(0.1, 0.08, 0.04), SPM.gold, 0, 1.15, 0.33);
          t(new THREE.SphereGeometry(0.3, 14, 10), SPM.hexeKleid, 0, 1.55, 0, g).scale.set(1.2, 0.8, 0.9);
          const kopf = new THREE.Group(); kopf.position.set(0, 1.92, 0.02); g.add(kopf);
          t(new THREE.SphereGeometry(0.27, 16, 12), SPM.hexeHaut, 0, 0, 0, kopf);
          t(new THREE.ConeGeometry(0.1, 0.2, 8), SPM.hexeHaut, 0, -0.27, 0.1, kopf).rotation.x = Math.PI + 0.4;   // spitzes Kinn
          const nase = t(new THREE.ConeGeometry(0.06, 0.32, 8), SPM.hexeHaut, 0, -0.02, 0.36, kopf); nase.rotation.x = Math.PI / 2 + 0.35;
          t(new THREE.SphereGeometry(0.03, 6, 4), M({ color: 0x5a8a3a }), 0.03, -0.08, 0.45, kopf);   // Warze
          for (const s of [-1, 1]) {
            t(new THREE.SphereGeometry(0.065, 10, 8), M({ color: 0xffffff }), s * 0.1, 0.06, 0.22, kopf);
            t(new THREE.SphereGeometry(0.035, 8, 6), M({ color: 0xc81a1a, emissive: 0x8a0000, emissiveIntensity: 0.6 }), s * 0.1, 0.06, 0.28, kopf);
            t(new THREE.BoxGeometry(0.12, 0.025, 0.03), M({ color: 0x2a2a2a }), s * 0.1, 0.15, 0.24, kopf).rotation.z = s * 0.4;
          }
          const mund = t(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), M({ color: 0x3a0a1a }), 0, -0.13, 0.24, kopf); mund.rotation.z = Math.PI;
          for (let k = 0; k < 9; k++) { const a = Math.PI * 0.15 + k / 8 * Math.PI * 1.7; t(new THREE.CylinderGeometry(0.02, 0.012, 0.5, 4), M({ color: 0x4a4a52 }), Math.cos(a) * 0.25, -0.15, -Math.abs(Math.sin(a)) * 0.2 - 0.02, kopf).rotation.z = Math.cos(a) * 0.3; }
          const hut = new THREE.Group(); hut.position.set(0, 0.2, 0); hut.rotation.z = 0.12; kopf.add(hut);
          t(new THREE.CylinderGeometry(0.6, 0.6, 0.03, 20), SPM.schwarz, 0, 0, 0, hut);
          t(new THREE.ConeGeometry(0.28, 0.55, 16), SPM.schwarz, 0, 0.29, 0, hut);
          const spitze = t(new THREE.ConeGeometry(0.13, 0.35, 12), SPM.schwarz, -0.05, 0.66, 0, hut); spitze.rotation.z = 0.6;
          t(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 16), M({ color: 0x8a3ad8 }), 0, 0.05, 0, hut);
          t(new THREE.BoxGeometry(0.1, 0.08, 0.02), SPM.gold, 0, 0.05, 0.29, hut);
          // Arme mit Rührlöffel
          const arm = new THREE.Group(); arm.position.set(0, 1.55, 0.15); g.add(arm);
          for (const s of [-1, 1]) { const a = t(new THREE.CapsuleGeometry(0.08, 0.5, 4, 8), SPM.hexeKleid, s * 0.25, -0.05, 0.3, arm); a.rotation.x = Math.PI / 2 - 0.5; t(new THREE.SphereGeometry(0.07, 8, 6), SPM.hexeHaut, s * 0.12, -0.25, 0.6, arm); }
          const loeffel = t(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), SPM.holzHell, 0, -0.55, 0.75, arm); loeffel.rotation.x = 0.35;
          g.traverse(o => { if (o.isMesh) o.castShadow = true; });
          w.koll.push({ typ: 'zyl', x: KX + 1.9, z: KZ, r: 0.5, y0: 0, y1: 2.3 });
          return { g, kopf, arm, mund };
        })();
        w.koll.find(c => c.huepf && c.typ === 'zyl' && c.x === KX).schuss = { x: KX, z: KZ, v: 20, oben: OFEN + 0.3, vx: -6, vz: 1.2 };   // 🚀 ab durch den Rauchfang in den Garten
        regal(X(441), Z(388), X(441) + 0.5, Z(388) + 3.6, 2.4, SPM.holz);
        const farben = [0xff3a8a, 0x3ad8ff, 0xffe14a, 0x9a5aff, 0x6aff4a, 0xff8a1a];
        for (let k = 1; k < 5; k++) for (let b = 0; b < 6; b++) deko(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 8), M({ color: farben[(b + k) % 6], emissive: farben[(b + k) % 6], emissiveIntensity: 0.7 }), X(441) + 0.25, k * 0.55 + 0.18, Z(388) + 0.35 + b * 0.58, false);
      });
      const rauch = new THREE.SphereGeometry(0.7, 10, 8); for (let k = 0; k < 9; k++) SP.rauch.push({ t: k / 9, m: deko(rauch, new THREE.MeshBasicMaterial({ color: 0x7adf6a, transparent: true, opacity: 0.3, depthWrite: false }), KX, OFEN, KZ, false) });

      // ---------- 🌕 Drumherum ----------
      deko(new THREE.SphereGeometry(9, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false }), -70, 75, -150, false);
      const gras = q => { const x = X(168) + q() * (X(585) - X(168)), zz = Z(359) + q() * (Z(705) - Z(359)); return karte.frei(x, zz, 0.3) ? [x, zz] : null; };
      streuen(1900, new THREE.ConeGeometry(0.07, 0.5, 3), M({ color: 0x2f5226, roughness: 1, side: THREE.DoubleSide }), q => { const p = gras(q); return p && [p[0], GE + 0.2, p[1], 0.7 + q() * 0.8]; });
      streuen(80, new THREE.DodecahedronGeometry(0.35, 0), w.spielMat.stein, q => { const p = gras(q); return p && [p[0], GE + 0.06, p[1], 0.4 + q() * 0.9, q() * 6, 0.3 + q() * 0.4]; }, true);
      if (!weit) { const stamm = new THREE.CylinderGeometry(0.12, 0.6, 15, 6), krone = new THREE.ConeGeometry(3, 11, 7); stamm.translate(0, 7.5, 0); krone.translate(0, 11, 0); const ort = i => { const q = w.zufall(900 + i), a = q() * 6.28, r = 46 + q() * 30; return [Math.cos(a) * r, 0, Math.sin(a) * r, 0.8 + q() * 0.6, q() * 6]; }; let i = 0; streuen(110, stamm, tot, () => ort(i++)); let j = 0; streuen(110, krone, M({ color: 0x141c1a, roughness: 1 }), () => ort(j++)); }
    },
    frei: (x, z, r) => inPoly(x, z, GA) && linie(x, z, GA, true) > r + 0.6 && !inPoly(x, z, SW) && linie(x, z, SW, true) > r && !im(GRUFT, x, z, r + 0.5) && !BAEUME.some(p => Math.hypot(X(p[0]) - x, Z(p[1]) - z) < r + 0.35),
    // 📦 freie Plätze für Kleinkram im Garten
    dekoPlatz(q) { for (let v = 0; v < 60; v++) { const x = X(168 + q() * 417), z = Z(359 + q() * 346); if (karte.frei(x, z, 0.9) && ![...AFFEN, [270, 580], [372, 430]].some(p => Math.hypot(X(p[0]) - x, Z(p[1]) - z) < 2.4) && !im([410, 455, 520, 505], x, z, 0.5) && Math.abs(z - Z(TOR)) > 2.6) return [x, z, GE]; } return null; },
    innen: (x, z) => inPoly(x, z, AUS) && linie(x, z, AUS, true) > 0.6,
    wasser: p => p.y < GE + 0.9 && p.y > GE - 0.5 && inPoly(p.x, p.z, SW),
    draussen: p => p.y < 2.4 && !inPoly(p.x, p.z, AUS) && linie(p.x, p.z, AUS, true) > 0.8,
    spawn(i) { const [x, z] = P(AFFEN[i % 8]), r = Math.floor(i / 8); let a = x + r * 1.1, b = z + r * 0.7; for (const p of BAEUME) { const [u, v] = P(p), d = Math.hypot(a - u, b - v); if (d < 1) { a = u + (a - u) / d; b = v + (b - v) / d; } } return [a, GE + 0.6, b]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % 5]); return [x + Math.floor(i / 5) * 1.1, 0.5, z - Math.floor(i / 5) * 2.8]; },
    knastOrt() { return [X(270), GE + 1, Z(580)]; },
    wander: NETZ.wander, navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { P, AUSK: AUS, wege: NETZ.wege, inPoly, MONSTER, AFFEN },
    menuKamera(t, k) { k.position.set(Math.cos(t) * 40, 24, Math.sin(t) * 34 - 6); k.lookAt(0, 6, 0); },
    update(dt) {
      const T = spukZeit(), ich = w.ich && w.ich();
      SP.feuer.forEach((f, i) => { f.scale.set(1, 0.8 + Math.sin(T * 13 + i * 2) * 0.25 + Math.random() * 0.1, 1); });
      for (const r of SP.rauch) { r.t = (r.t + dt * 0.16) % 1; r.m.position.set(KX - r.t * r.t * 3, OFEN - 0.5 + r.t * 6, KZ + Math.sin(r.t * 6 + r.m.id) * 0.4); r.m.scale.setScalar(0.5 + r.t * 1.7); r.m.material.opacity = 0.34 * (1 - r.t); }
      // 🧪 Kessel blubbert
      for (const b of SP.blasen) {
        b.t += dt * 0.8; if (b.t > 1) { b.t = 0; b.x = (Math.random() - 0.5) * 1.4; b.z = (Math.random() - 0.5) * 1.4; }
        b.m.position.set(SP.kessel.x + b.x, GE + 1.13 + b.t * 0.35, SP.kessel.z + b.z); b.m.scale.setScalar(0.4 + b.t * 1.2);
      }
      if (ich && w.probe) {   // 🧪 Blubbern in der Hexenstube
        SP.blubbT = (SP.blubbT || 0) - dt;
        const d = Math.hypot(ich.pos.x - SP.kessel.x, ich.pos.z - SP.kessel.z);
        if (SP.blubbT <= 0 && d < 12) { SP.blubbT = 1.8; w.probe('kessel_blubbern', Math.max(0.1, 1 - d / 12) * 0.7); }
      }
      if (SP.kesselLicht) SP.kesselLicht.intensity = 7 + Math.sin(T * 3) * 2 + (SP.lacheT > T - 1.5 ? 10 : 0);
      // 🧙 Hexe rührt – und lacht, wenn du kommst
      const hx = SP.hexe;
      if (hx) {
        hx.arm.rotation.y = Math.sin(T * 2.2) * 0.35; hx.arm.rotation.x = Math.cos(T * 2.2) * 0.12;
        let blick = Math.sin(T * 0.5) * 0.3;
        if (ich) {
          const dx = ich.pos.x - hx.g.position.x, dz = ich.pos.z - hx.g.position.z, d = Math.hypot(dx, dz) + Math.abs(ich.pos.y - GE - 1);
          if (d < 8) blick = Math.max(-1.2, Math.min(1.2, Math.atan2(dx, dz) - hx.g.rotation.y - (Math.atan2(dx, dz) - hx.g.rotation.y > Math.PI ? Math.PI * 2 : 0)));
          if (d < 4 && T - SP.lacheT > 8) {
            SP.lacheT = T;
            const s = !(w.probe && w.probe('hexe_lachen', 1)) && w.klang && w.klang();
            if (s) for (let k = 0; k < 7; k++) { s.ton(950 - k * 45 + (k % 2) * 160, 0.09, 0.06, 'square', 760 - k * 35, k * 0.12); s.ton(1900 - k * 90, 0.06, 0.015, 'sine', 1500, k * 0.12); }   // Hihihihi!
            if (w.meldung) w.meldung('🧙 Hihihihi!<br><small>Spring in meinen Zaubertrank, Äffchen!</small>', '#9dff6a', 2.2);
          }
        }
        hx.kopf.rotation.y += (blick - hx.kopf.rotation.y) * Math.min(1, dt * 4);
        const lacht = T - SP.lacheT < 1.2;
        hx.kopf.position.y = 1.92 + (lacht ? Math.abs(Math.sin(T * 20)) * 0.04 : 0);
        hx.mund.scale.y = lacht ? 1.8 : 1;
      }
    },
    klang(s) {
      if (Math.random() < 0.5) { if (!(w.probe && w.probe('eule2', 0.45))) { s.ton(420, 0.35, 0.04, 'sine', 390); s.ton(380, 0.5, 0.04, 'sine', 360, 0.45); } }   // 🦉 Huhu
      else s.rauschen(3, 500, 0.6, 0.05, 'lowpass');   // 🌬️ Heulender Wind
    },
  };
  return karte;
}
