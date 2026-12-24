// =====================================================================
//  🗺️ Weitere Karten für Affen-Fangen: Backrooms, Baustelle, Eisberg, Stadt-Dächer, Freizeitpark
//  w = Werkzeugkasten aus spiel.js (kiste, saeule, deko, boden, Texturen …)
// =====================================================================
import { fotoMerken } from './texturen.js?v=2';
export function weitereKarten(w) {
  const { THREE, kiste, saeule, deko, boden, malTextur, flecken, zufall } = w;

  // ---------- eigene Texturen ----------
  const TEX = {
    tapete: malTextur(256, (g, n, z) => {
      g.fillStyle = '#c9b45a'; g.fillRect(0, 0, n, n);
      for (let x = 0; x < n; x += 32) { g.fillStyle = '#bba64c'; g.fillRect(x, 0, 12, n); g.fillStyle = '#d6c26a'; g.fillRect(x + 14, 0, 3, n); }
      for (let y = 8; y < n; y += 32) for (let x = 22; x < n; x += 32) { g.fillStyle = '#b29d45'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
      flecken(g, n, z, ['#a8913c', '#9c8a40', '#d8c878'], 40, 4, 22);
    }),
    teppich: malTextur(256, (g, n, z) => {
      g.fillStyle = '#a89a62'; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 4000; i++) { g.fillStyle = z() < 0.5 ? '#9a8c56' : '#b6a86e'; g.fillRect(z() * n, z() * n, 2, 2); }
      flecken(g, n, z, ['#8a7c48', '#7e7244'], 18, 10, 40);   // feuchte Flecken
    }),
    decke: malTextur(128, (g, n) => {
      g.fillStyle = '#dcd6bc'; g.fillRect(0, 0, n, n);
      g.fillStyle = '#b3ac90'; g.fillRect(0, 0, n, 3); g.fillRect(0, 0, 3, n);
      for (let i = 0; i < 300; i++) { g.fillStyle = '#c9c2a6'; g.fillRect(Math.random() * n, Math.random() * n, 1, 1); }
    }),
    sand: malTextur(256, (g, n, z) => { g.fillStyle = '#c9a66b'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#b8925a', '#d8b87e', '#a8844e', '#8a6e42'], 500, 1, 7); }),
    bake: malTextur(64, (g, n) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, n, n); g.fillStyle = '#e02020'; for (let i = -n; i < n * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, 0); g.lineTo(i + 8 + n, n); g.lineTo(i + n, n); g.fill(); } }),
    beton: malTextur(256, (g, n, z) => {
      g.fillStyle = '#9a9a96'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#8a8a86', '#a8a8a2', '#7c7c78'], 260, 2, 12);
      for (let i = 0; i < 6; i++) { g.fillStyle = '#6e6e6a'; g.beginPath(); g.arc(z() * n, z() * n, 2, 0, 7); g.fill(); }
    }),
    stahl: malTextur(64, (g, n) => { g.fillStyle = '#e8891f'; g.fillRect(0, 0, n, n); g.fillStyle = '#c96f12'; g.fillRect(0, 0, n, 6); g.fillRect(0, n - 6, n, 6); }),
    container: malTextur(128, (g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); for (let x = 0; x < n; x += 16) { g.fillStyle = '#c8c8c8'; g.fillRect(x, 0, 5, n); } g.fillStyle = '#aaa'; g.fillRect(0, 0, n, 4); }),
    schnee: malTextur(256, (g, n, z) => { g.fillStyle = '#eef4fa'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#dde8f3', '#ffffff', '#cfdcea'], 400, 2, 12); }),
    eis: malTextur(128, (g, n, z) => {
      g.fillStyle = '#9fd4ee'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#c4e8fa', '#7fbfe0', '#e6f6ff'], 60, 3, 18);
      g.strokeStyle = '#ffffffaa'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(z() * n, z() * n); g.lineTo(z() * n, z() * n); g.stroke(); }
    }),
    holzwand: malTextur(256, (g, n, z) => {
      g.fillStyle = '#8a5a32'; g.fillRect(0, 0, n, n);
      for (let y = 0; y < n; y += 32) { g.fillStyle = z() < 0.5 ? '#7a4e2a' : '#946238'; g.fillRect(0, y + 2, n, 28); g.fillStyle = '#4e3018'; g.fillRect(0, y, n, 2); }
      flecken(g, n, z, ['#6e4424', '#a06c40'], 80, 1, 5);
    }),
    erde: malTextur(256, (g, n, z) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#6a4c30', '#8a6844', '#5a4028', '#9a8060'], 400, 2, 10); }),
    fels2: malTextur(256, (g, n, z) => { g.fillStyle = '#6e6a64'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#5e5a54', '#807a72', '#4e4a46', '#8a8478'], 300, 3, 16); }),
    putz: malTextur(128, (g, n, z) => { g.fillStyle = '#e6e0d2'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#dcd5c4', '#ece8de'], 120, 2, 10); }),
    fliesen: malTextur(128, (g, n) => { g.fillStyle = '#b8b4aa'; g.fillRect(0, 0, n, n); g.fillStyle = '#9a968c'; for (let i = 0; i < n; i += 32) { g.fillRect(i, 0, 2, n); g.fillRect(0, i, n, 2); } }),
  };
  const M = (o) => new THREE.MeshStandardMaterial(o);
  const MAT = {
    tapete: M({ map: TEX.tapete, roughness: 0.95 }),
    teppich: M({ map: TEX.teppich, roughness: 1 }),
    decke: M({ map: TEX.decke, roughness: 0.9 }),
    lampe: M({ color: 0xfffbe8, emissive: 0xfff4c8, emissiveIntensity: 1.6 }),
    lampeFlacker: M({ color: 0xfffbe8, emissive: 0xfff4c8, emissiveIntensity: 1.6 }),
    sand: M({ map: TEX.sand, roughness: 1 }),
    beton: M({ map: TEX.beton, roughness: 0.95 }),
    stahl: M({ map: TEX.stahl, roughness: 0.6, metalness: 0.4 }),
    kranGelb: M({ color: 0xf2c230, roughness: 0.6, metalness: 0.3 }),
    seil: M({ color: 0x222222 }),
    airbag: M({ color: 0x3a7bd5, roughness: 0.5 }),
    holzBrett: M({ color: 0xb98552, roughness: 0.9 }),
    schnee: M({ map: TEX.schnee, roughness: 1 }),
    eis: M({ map: TEX.eis, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.88 }),
    eisSee: M({ color: 0xa8dcf5, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.8 }),
    tanne: M({ color: 0x2f5a3a, roughness: 0.9 }),
    rinde: M({ color: 0x5a3a22, roughness: 1 }),
    fahne: M({ color: 0xe23b3b, side: THREE.DoubleSide }),
    kohle: M({ color: 0x222222 }), karotte: M({ color: 0xff8a1a }),
    holzwand: M({ map: TEX.holzwand, roughness: 0.9 }),
    erde: M({ map: TEX.erde, roughness: 1 }),
    fels: M({ map: TEX.fels2, roughness: 1 }),
    putz: M({ map: TEX.putz, roughness: 0.95 }),
    fliesen: M({ map: TEX.fliesen, roughness: 0.7 }),
    poolWasser: M({ color: 0x6fd8e8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7, emissive: 0x1a6a7a, emissiveIntensity: 0.3 }),
    poolRand: M({ color: 0xf0f0ea, roughness: 0.4 }),
    ziegel: M({ map: malTextur(128, (g, n, z) => { g.fillStyle = '#a84a32'; g.fillRect(0, 0, n, n); g.fillStyle = '#d8c8b0'; for (let y = 0; y < n; y += 16) { g.fillRect(0, y, n, 2); for (let x = (y / 16) % 2 * 16; x < n; x += 32) g.fillRect(x, y, 2, 16); } }), roughness: 0.95 }),
    karton: M({ color: 0xb08850, roughness: 0.95 }), fleck: M({ color: 0x5a4a1a, transparent: true, opacity: 0.35, depthWrite: false }),
    lueftung: M({ color: 0x9a9a90, roughness: 0.5, metalness: 0.5 }), notaus: M({ color: 0x2aff6a, emissive: 0x18c04a, emissiveIntensity: 1.2 }),
    moebel: M({ color: 0x9a6a3e, roughness: 0.8 }),
    tischGrau: M({ color: 0x8a8f96, roughness: 0.6, metalness: 0.3 }),
    stoff: M({ color: 0x3f6fa8, roughness: 1 }),
    leiter: M({ color: 0x6a4a2a, roughness: 0.9 }),
    kristall: M({ color: 0x7fe8ff, emissive: 0x2aa8d8, emissiveIntensity: 1.4, roughness: 0.2 }),
    kristallLila: M({ color: 0xd08aff, emissive: 0x8a3ad8, emissiveIntensity: 1.4, roughness: 0.2 }),
    schneeDach: M({ map: TEX.schnee, roughness: 1 }),
    pilzStiel: M({ color: 0xf3ead2, roughness: 0.8 }), pilzHut: M({ color: 0xe23b3b, roughness: 0.5 }), punkt: M({ color: 0xffffff, roughness: 0.6 }),
    rinde: M({ map: malTextur(128, (g, n, z) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, n, n); for (let x = 0; x < n; x += 8) { g.fillStyle = z() < 0.5 ? '#4a2e1a' : '#6a4630'; g.fillRect(x + z() * 3, 0, 3, n); } }), roughness: 1 }),
    blatt: M({ color: 0x3f8a2e, roughness: 0.9 }), blatt2: M({ color: 0x5aa83f, roughness: 0.9 }),
    gras: M({ color: 0x4f9a35, roughness: 1, side: THREE.DoubleSide }), gras2: M({ color: 0x6ab845, roughness: 1, side: THREE.DoubleSide }),
    bambus: M({ map: malTextur(64, (g, n) => { g.fillStyle = '#8fbf4a'; g.fillRect(0, 0, n, n); g.fillStyle = '#6a9a30'; g.fillRect(0, n - 6, n, 6); g.fillStyle = '#a8d060'; g.fillRect(n / 2 - 3, 0, 4, n); }), roughness: 0.6 }),
    stein: M({ color: 0x8a8a80, roughness: 1 }), moos: M({ color: 0x4a7a2a, roughness: 1 }),
    wasser: M({ color: 0x3aa6d8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.78 }),
    glueh: M({ color: 0xffffaa, emissive: 0xfff27a, emissiveIntensity: 2 }),
    deckeInnen: M({ map: TEX.putz, color: 0xd8d2c4, emissive: 0x6a6458, emissiveIntensity: 1, roughness: 1 }),
    lampeHaus: M({ color: 0xfff4d8, emissive: 0xffe2a8, emissiveIntensity: 2 }),
  };
  // 🧱 Welches Foto gehört wozu? (texturen.js)
  fotoMerken({ tapete: [TEX.tapete], teppich: [TEX.teppich], decke: [TEX.decke], sand: [TEX.sand], beton: [TEX.beton], container: [TEX.container], schnee: [TEX.schnee], eis: [TEX.eis],
    platten: [TEX.stahl], bretter: [TEX.holzwand], erde: [TEX.erde], fels: [TEX.fels2, MAT.stein], putz: [TEX.putz], fliesen: [TEX.fliesen], ziegel: [MAT.ziegel], rinde: [MAT.rinde],
    holz: [MAT.holzBrett, MAT.moebel, MAT.leiter], laub: [MAT.tanne, MAT.blatt, MAT.blatt2, MAT.moos] });
  const LAMPE_GEO = new THREE.SphereGeometry(0.18, 10, 8);

  // =====================================================================
  //  🧱 Bausteine: Häuser mit Innenräumen, Höhlen, Möbel
  // =====================================================================
  // Wand entlang x (bei z = fest) oder entlang z (bei x = fest) mit Löchern für Türen und Fenster
  const wandL = (achse, fest, a0, a1, y0, y1, loecher, mat, art) => {
    const d = 0.15;
    const box = (s0, s1, u, o) => {
      if (s1 - s0 < 0.05 || o - u < 0.05) return;
      if (achse === 'x') kiste(s0, u, fest - d, s1, o, fest + d, mat, art); else kiste(fest - d, u, s0, fest + d, o, s1, mat, art);
    };
    let p = a0;
    for (const l of [...loecher].sort((a, b) => a.m - b.m)) {
      const l0 = l.m - l.b / 2, l1 = l.m + l.b / 2;
      box(p, l0, y0, y1); box(l0, l1, y0, y0 + l.u); box(l0, l1, y0 + l.o, y1);
      p = l1;
    }
    box(p, a1, y0, y1);
  };
  // 🏠 Haus: Wände mit Türen (t: 'tuer') und Fenstern (t: 'fenster'), Stockwerke mit Loch + Leiter, flaches Dach zum Draufklettern
  // oeff: [{ s: 'n'|'s'|'w'|'o', m: 0..1 (wo an der Wand), t: 'tuer'|'fenster', st: Stockwerk }]
  const haus = (o) => {
    HAEUSER.push(o);   // 🛋️ wird nach dem Bauen der Karte eingerichtet
    const { x0, z0, x1, z1, stock = 1, sh = 3, wm, dm = wm, bm = null, oeff = [], art = 'stein' } = o;
    for (let st = 0; st < stock; st++) {
      const y0 = st * sh, y1 = y0 + sh;
      const loecher = (seite, a0, a1) => oeff.filter(q => q.s === seite && (q.st || 0) === st)
        .map(q => ({ m: a0 + q.m * (a1 - a0), ...(q.t === 'tuer' ? { b: 1.7, u: 0, o: 2.3 } : { b: q.b || 1.3, u: 1.0, o: 2.1 }) }));
      wandL('x', z0, x0 - 0.15, x1 + 0.15, y0, y1, loecher('n', x0, x1), wm, art);
      wandL('x', z1, x0 - 0.15, x1 + 0.15, y0, y1, loecher('s', x0, x1), wm, art);
      wandL('z', x0, z0 + 0.15, z1 - 0.15, y0, y1, loecher('w', z0, z1), wm, art);
      wandL('z', x1, z0 + 0.15, z1 - 0.15, y0, y1, loecher('o', z0, z1), wm, art);
      if (st === stock - 1) {
        kiste(x0 - 0.35, y1, z0 - 0.35, x1 + 0.35, y1 + 0.3, z1 + 0.35, dm, art);   // Dach
        for (const [a, b, c, d] of [[x0 - 0.35, z0 - 0.35, x1 + 0.35, z0 - 0.1], [x0 - 0.35, z1 + 0.1, x1 + 0.35, z1 + 0.35], [x0 - 0.35, z0 - 0.1, x0 - 0.1, z1 + 0.1], [x1 + 0.1, z0 - 0.1, x1 + 0.35, z1 + 0.1]])
          kiste(a, y1 + 0.3, b, c, y1 + 0.7, d, dm, art);   // Dachrand
      } else {
        // Decke mit Loch in der Ecke + Leiter, damit man nach oben klettern kann
        kiste(x0 - 0.15, y1, z0 - 0.15, x1 - 1.8, y1 + 0.25, z1 + 0.15, dm, art);
        kiste(x1 - 1.8, y1, z0 - 0.15, x1 + 0.15, y1 + 0.25, z1 - 1.8, dm, art);
        for (let y = y0 + 0.45; y < y1 - 0.1; y += 0.5) kiste(x1 - 1.5, y, z1 - 0.4, x1 - 0.5, y + 0.07, z1 - 0.15, MAT.leiter, 'holz');
      }
    }
    // 💡 Eine Lampe pro Stockwerk, sonst ist es drinnen stockdunkel
    for (let st = 0; st < stock; st++) {
      const lx = (x0 + x1) / 2, lz = (z0 + z1) / 2, ly = (st + 1) * sh - 0.25;
      const l = new THREE.PointLight(o.licht || 0xffe2b0, 7, Math.max(x1 - x0, z1 - z0) * 1.6, 1.4); l.position.set(lx, ly - 0.3, lz); w.gruppe.add(l);
      deko(LAMPE_GEO, MAT.lampeHaus, lx, ly, lz, false);
      // helle Zimmerdecke (mit Loch über der Leiter, wenn es weiter nach oben geht)
      const yd = (st + 1) * sh - 0.01, teile = st < stock - 1 ? [[x0 + 0.15, z0 + 0.15, x1 - 1.8, z1 - 0.15], [x1 - 1.8, z0 + 0.15, x1 - 0.15, z1 - 1.8]] : [[x0 + 0.15, z0 + 0.15, x1 - 0.15, z1 - 0.15]];
      for (const [a, b, c, e] of teile) { const d = deko(new THREE.PlaneGeometry(c - a, e - b), MAT.deckeInnen, (a + c) / 2, yd, (b + e) / 2, false); d.rotation.x = Math.PI / 2; d.receiveShadow = false; }
    }
    if (bm) for (let st = 0; st < stock; st++) { const f = deko(new THREE.PlaneGeometry(x1 - x0 - 0.3, z1 - z0 - 0.3), bm, (x0 + x1) / 2, st * sh + (st ? 0.27 : 0.02), (z0 + z1) / 2, false); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; }
  };
  // 🌿 Viele kleine Sachen auf einmal (nur zum Anschauen, InstancedMesh = schnell)
  // pos(z) gibt [x, y, z, größe, drehung] zurück oder null (dann überspringen)
  const streuen = (anzahl, geo, mat, pos, schatten = false) => {
    const im = new THREE.InstancedMesh(geo, mat, anzahl), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sk = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    const z = zufall(anzahl * 13 + geo.uuid.length);
    let n = 0;
    for (let i = 0; i < anzahl * 4 && n < anzahl; i++) {
      const r = pos(z); if (!r) continue;
      const [x, y, zz, g = 1, ry = z() * 6.28, sy = g] = r;
      p.set(x, y, zz); e.set(0, ry, 0); q.setFromEuler(e); sk.set(g, sy, g);
      im.setMatrixAt(n++, m4.compose(p, q, sk));
    }
    im.count = n; im.castShadow = schatten; im.receiveShadow = true;
    w.gruppe.add(im); return im;
  };
  // Liegt hier schon etwas Festes? (damit Deko nicht in Wänden steckt)
  const belegt = (x, z, rand = 0.3) => w.koll.some(c => c.y0 < 1 && (c.typ === 'box' ? (x > c.x0 - rand && x < c.x1 + rand && z > c.z0 - rand && z < c.z1 + rand) : Math.hypot(x - c.x, z - c.z) < c.r + rand));
  // Viele Stangen zum Klettern (Bambus, Pfähle): sichtbar als ein InstancedMesh, aber jede kann man packen
  const stangen = (liste, r, mat, art = 'holz') => {
    const geo = new THREE.CylinderGeometry(r, r * 1.1, 1, 8, 1);
    const im = new THREE.InstancedMesh(geo, mat, liste.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sk = new THREE.Vector3(), p = new THREE.Vector3();
    liste.forEach(([x, z, h], i) => { p.set(x, h / 2, z); sk.set(1, h, 1); im.setMatrixAt(i, m4.compose(p, q, sk)); w.koll.push({ typ: 'zyl', x, z, r, y0: 0, y1: h }); });
    im.castShadow = im.receiveShadow = true; im.userData.art = art;
    w.gruppe.add(im); w.fassbar.push(im);
    return im;
  };
  // 🍄 Hüpfpilz
  const pilz = (x, z, gr = 1) => {
    saeule(x, z, 0.35 * gr, 0, 1.2 * gr, MAT.pilzStiel, 'pilz');
    w.koll.push({ typ: 'zyl', x, z, r: 1.6 * gr, y0: 1.2 * gr, y1: 1.2 * gr + 0.75, huepf: true });
    const hut = deko(new THREE.SphereGeometry(1.65 * gr, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.pilzHut, x, 1.15 * gr, z);
    hut.scale.y = 0.55; hut.userData.art = 'pilz'; w.fassbar.push(hut);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; deko(new THREE.SphereGeometry(0.17 * gr, 8, 6), MAT.punkt, x + Math.cos(a) * 0.95 * gr, 1.15 * gr + 0.72 * gr, z + Math.sin(a) * 0.95 * gr, false); }
  };
  // 🌳 Großer Baum mit Plattformen (Stamm zum Hochklettern)
  const riesenBaum = (x, z, r, h, ebenen, blattMat = MAT.blatt) => {
    saeule(x, z, r, 0, h, MAT.rinde, 'holz');
    for (const [y, b] of ebenen) kiste(x - b, y, z - b, x + b, y + 0.3, z + b, MAT.holzBrett, 'holz');
    const zz = zufall(Math.round(x * 31 + z * 17));
    for (let k = 0; k < 5; k++) deko(new THREE.SphereGeometry(r * 2.4 + zz() * 1.5, 10, 8), k % 2 ? blattMat : MAT.blatt2, x + (zz() - 0.5) * r * 4, h + zz() * 2, z + (zz() - 0.5) * r * 4);
  };
  // 🪑 Möbel (alles zum Draufklettern)
  const tisch = (x, z, b = 1.4, t = 0.8, mat = MAT.moebel) => {
    kiste(x - b / 2, 0.68, z - t / 2, x + b / 2, 0.76, z + t / 2, mat, 'holz');
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kiste(x + a * (b / 2 - 0.08) - 0.04, 0, z + c * (t / 2 - 0.08) - 0.04, x + a * (b / 2 - 0.08) + 0.04, 0.68, z + c * (t / 2 - 0.08) + 0.04, mat, 'holz');
  };
  const regal = (x0, z0, x1, z1, h = 2.2, mat = MAT.moebel) => {
    const dx = x1 - x0 > z1 - z0;
    for (let y = 0; y <= h; y += 0.55) kiste(x0, y, z0, x1, y + 0.06, z1, mat, 'holz');
    for (const s of [0, 1]) dx ? kiste(s ? x1 - 0.06 : x0, 0, z0, s ? x1 : x0 + 0.06, h + 0.06, z1, mat, 'holz') : kiste(x0, 0, s ? z1 - 0.06 : z0, x1, h + 0.06, s ? z1 : z0 + 0.06, mat, 'holz');
  };
  const bett = (x0, z0, x1, z1) => { kiste(x0, 0, z0, x1, 0.45, z1, MAT.moebel, 'holz'); kiste(x0 + 0.05, 0.45, z0 + 0.05, x1 - 0.05, 0.6, z1 - 0.05, MAT.stoff, 'holz'); };
  // 🕳️ Höhle aus einem Plan (jedes Zeichen = 2×2 m):
  //   '#' Fels (außen niedrig, innen höher – man kann hochklettern), '.' Tunnel mit Decke,
  //   'K' Tunnel mit leuchtenden Kristallen, 'O' Tunnel ohne Decke (Lichtloch), ' ' nichts
  const hoehle = (x0, z0, plan, mat, opt = {}) => {
    const C = 2, R = plan.length, S = Math.max(...plan.map(r => r.length));
    const zelle = (r, c) => (r < 0 || c < 0 || r >= R || c >= plan[r].length) ? ' ' : plan[r][c];
    const tunnel = ch => ch === '.' || ch === 'K';
    const hoch = (r, c) => {
      let d = 0;
      for (; d < 4; d++) { let rand = false; for (let a = -d - 1; a <= d + 1 && !rand; a++) for (let b = -d - 1; b <= d + 1; b++) if (zelle(r + a, c + b) === ' ') { rand = true; break; } if (rand) break; }
      return Math.min(opt.max || 7.5, 3.6 + d * 1.3);
    };
    const DU = opt.decke || 2.7, DO = DU + 0.8;
    for (let r = 0; r < R; r++) {
      let c = 0;
      while (c < S) {
        const ch = zelle(r, c);
        if (ch === '#') { const h = hoch(r, c); let e = c + 1; while (e < S && zelle(r, e) === '#' && hoch(r, e) === h) e++; kiste(x0 + c * C, 0, z0 + r * C, x0 + e * C, h, z0 + (r + 1) * C, mat, 'stein'); c = e; }
        else if (tunnel(ch)) { let e = c + 1; while (e < S && tunnel(zelle(r, e))) e++; kiste(x0 + c * C, DU, z0 + r * C, x0 + e * C, DO, z0 + (r + 1) * C, mat, 'stein'); c = e; }
        else c++;
      }
    }
    for (let r = 0; r < R; r++) for (let c = 0; c < S; c++) {
        if (zelle(r, c) === 'K') {   // ✨ Kristalle
          const cx = x0 + (c + 0.5) * C, cz = z0 + (r + 0.5) * C, z = zufall(r * 31 + c + 7);
          for (let k = 0; k < 5; k++) {
            const kr = deko(new THREE.ConeGeometry(0.12 + z() * 0.1, 0.5 + z() * 0.6, 5), z() < 0.5 ? MAT.kristall : MAT.kristallLila, cx + (z() - 0.5) * 1.6, 0.25, cz + (z() - 0.5) * 1.6, false);
            kr.rotation.set((z() - 0.5) * 0.8, 0, (z() - 0.5) * 0.8);
            if (k < 2) { kr.position.y = DU - 0.25; kr.rotation.x += Math.PI; }
          }
        }
    }
    // 💎 Die Kristalle leuchten die Höhle etwas aus
    for (let r = 0; r < R; r++) for (let c = 0; c < S; c++) if (zelle(r, c) === 'K') { const l = new THREE.PointLight(0x7fd8ff, 6, 9, 1.5); l.position.set(x0 + (c + 0.5) * C, DU - 0.6, z0 + (r + 0.5) * C); w.gruppe.add(l); }
  };
  const containerMat = c => M({ map: TEX.container, color: c, roughness: 0.6, metalness: 0.3 });
  const ringSpawn = (r) => (i, n) => { const a = i / n * Math.PI * 2 + 0.3; return [Math.cos(a) * r, 1, Math.sin(a) * r]; };
  const kreisen = (r, y, ly) => (t, k) => { k.position.set(Math.cos(t) * r, y, Math.sin(t) * r); k.lookAt(0, ly, 0); };

  // =====================================================================
  //  🟨 BACKROOMS: endlose gelbe Räume, summende Neonlampen, feuchter Teppich
  // =====================================================================
  const BR = { N: 14, Z: 6, H: 3.2, R: 42, pools: [], kanten: new Map(), saeulen: new Set(), eng: new Set() };
  // Zonen: 🏛️ große offene Halle, 🚪 enge Gänge, 🌑 dunkle Ecke
  const brHalle = (i, j) => i >= 7 && i <= 10 && j >= 7 && j <= 10;
  const brEng = (i, j) => i <= 2 && j <= 2;
  const brDunkel = (i, j) => i <= 2 && j >= 10;
  const brPool = (i, j) => i >= 10 && j <= 3;   // 🏊 Poolrooms: weiße Fliesen, flaches Wasser
  const brZelle = (i, j) => [-BR.R + BR.Z * (i + 0.5), -BR.R + BR.Z * (j + 0.5)];
  const brIndex = (x, z) => [Math.max(0, Math.min(BR.N - 1, Math.floor((x + BR.R) / BR.Z))), Math.max(0, Math.min(BR.N - 1, Math.floor((z + BR.R) / BR.Z)))];
  const kKey = (a, b, c, d) => (a < c || (a === c && b < d)) ? `${a},${b}|${c},${d}` : `${c},${d}|${a},${b}`;
  const flackerLampen = [];
  const backrooms = {
    id: 'backrooms', name: '🟨 Backrooms', rand: 42, niedrig: true,
    stimmung: { himmel: 0x2a2410, nebel: 0xbfae6a, near: 5, far: 40, hemi: 0xfff3c0, boden: 0x8a7a40, hemiI: 1.7, sonne: 0, sonneFarbe: 0xffffff },
    bauen() {
      const z = zufall(777), { N, Z, H, R } = BR;
      BR.kanten.clear(); BR.saeulen.clear(); BR.eng.clear(); BR.pools.length = 0; flackerLampen.length = 0;
      boden(MAT.teppich, 'gras', R * 2, R);
      kiste(-R, H, -R, R, H + 0.3, R, MAT.decke, 'stein');      // Decke
      // Außenwände
      kiste(-R - 1, 0, -R - 1, -R, H, R + 1, MAT.tapete, 'stein'); kiste(R, 0, -R - 1, R + 1, H, R + 1, MAT.tapete, 'stein');
      kiste(-R, 0, -R - 1, R, H, -R, MAT.tapete, 'stein'); kiste(-R, 0, R, R, H, R + 1, MAT.tapete, 'stein');
      // Labyrinth: erst ein Weg durch alle Räume (damit man überall hinkommt), dann zufällige Extra-Wände
      const besucht = new Set(['0,0']), stapel = [[0, 0]], baum = new Set();
      while (stapel.length) {
        const [i, j] = stapel[stapel.length - 1];
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !besucht.has(`${a},${b}`));
        if (!nb.length) { stapel.pop(); continue; }
        const [a, b] = nb[Math.floor(z() * nb.length)];
        besucht.add(`${a},${b}`); baum.add(kKey(i, j, a, b)); stapel.push([a, b]);
      }
      const wand = (x0, z0, x1, z1) => kiste(x0, 0, z0, x1, H, z1, MAT.tapete, 'stein');
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[i + 1, j], [i, j + 1]]) {
        if (a >= N || b >= N) continue;
        const k = kKey(i, j, a, b), r = z();
        let art = baum.has(k) ? (r < 0.55 ? 'offen' : 'tuer') : (r < 0.35 ? 'offen' : r < 0.65 ? 'tuer' : 'wand');
        if (brHalle(i, j) && brHalle(a, b)) art = 'offen';            // Halle: keine Wände
        if (brEng(i, j) && brEng(a, b) && art === 'wand') art = 'tuer';
        BR.kanten.set(k, art);
        if (art === 'offen') continue;
        if (a > i) {   // Wand quer zu x
          const x = -R + Z * a, z0 = -R + Z * j, z1 = z0 + Z, m = (z0 + z1) / 2;
          if (art === 'wand') wand(x - 0.15, z0, x + 0.15, z1);
          else { wand(x - 0.15, z0, x + 0.15, m - 0.9); wand(x - 0.15, m + 0.9, x + 0.15, z1); kiste(x - 0.15, 2.3, m - 0.9, x + 0.15, H, m + 0.9, MAT.tapete, 'stein'); }
        } else {
          const zz = -R + Z * b, x0 = -R + Z * i, x1 = x0 + Z, m = (x0 + x1) / 2;
          if (art === 'wand') wand(x0, zz - 0.15, x1, zz + 0.15);
          else { wand(x0, zz - 0.15, m - 0.9, zz + 0.15); wand(m + 0.9, zz - 0.15, x1, zz + 0.15); kiste(m - 0.9, 2.3, zz - 0.15, m + 0.9, H, zz + 0.15, MAT.tapete, 'stein'); }
        }
      }
      // 🏛️ Halle: Säulen nur an den Ecken der Räume
      for (let i = 8; i <= 10; i++) for (let j = 8; j <= 10; j++) { const x = -R + Z * i, zz = -R + Z * j; kiste(x - 0.3, 0, zz - 0.3, x + 0.3, H, zz + 0.3, MAT.tapete, 'stein'); }
      // Säulen in manchen Räumen + Neonlampen an der Decke
      const lampeGeo = new THREE.BoxGeometry(1.3, 0.05, 0.6);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const [cx, cz] = brZelle(i, j);
        const halle = brHalle(i, j), eng = brEng(i, j), dunkel = brDunkel(i, j), pool = brPool(i, j);
        if (pool) {
          // 🏊 Fliesenboden + flaches Becken in jedem zweiten Raum
          const f = deko(new THREE.PlaneGeometry(Z, Z), MAT.fliesen, cx, 0.012, cz, false); f.rotation.x = -Math.PI / 2;
          if ((i + j) % 2 === 0) {
            for (const [dx, dz, bx, bz] of [[0, -2.07, 4.4, 0.25], [0, 2.07, 4.4, 0.25], [-2.07, 0, 0.25, 3.9], [2.07, 0, 0.25, 3.9]]) deko(new THREE.BoxGeometry(bx, 0.12, bz), MAT.poolRand, cx + dx, 0.06, cz + dz, false);
            const wa = deko(new THREE.PlaneGeometry(3.9, 3.9), MAT.poolWasser, cx, 0.2, cz, false); wa.rotation.x = -Math.PI / 2;
            BR.pools.push([cx, cz]);
          }
        } else if (z() < 0.22 && (i + j) % 3 !== 0 && !halle && !eng) { BR.saeulen.add(`${i},${j}`); kiste(cx - 0.45, 0, cz - 0.45, cx + 0.45, H, cz + 0.45, MAT.tapete, 'stein'); }
        else if (eng) {
          // 🚪 Enge Gänge: dicke Blöcke in den Ecken, nur ein schmales Kreuz bleibt frei
          BR.eng.add(`${i},${j}`);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) kiste(Math.min(cx + sx * 0.8, cx + sx * 3), 0, Math.min(cz + sz * 0.8, cz + sz * 3), Math.max(cx + sx * 0.8, cx + sx * 3), H, Math.max(cz + sz * 0.8, cz + sz * 3), MAT.tapete, 'stein');
        } else if (!halle && z() < 0.18) {
          // 🖥️ Altes Büro: Schreibtische und ein Regal an der Wand
          tisch(cx - 2.1, cz - 2.2, 1.2, 0.8, MAT.tischGrau); tisch(cx + 2.1, cz - 2.2, 1.2, 0.8, MAT.tischGrau);
          regal(cx - 2.9, cz + 0.6, cx - 2.5, cz + 2.4, 1.8, MAT.tischGrau);
        }
        // 📦 Kleinkram: Kartons, Stühle, Lüftungsgitter, Notausgang-Schilder
        if (!pool && !eng && !BR.saeulen.has(`${i},${j}`)) {
          const r = z();
          if (r < 0.22) { const kx = cx + (z() < 0.5 ? -1 : 1) * 2.3, kz = cz + (z() - 0.5) * 3; kiste(kx - 0.4, 0, kz - 0.4, kx + 0.4, 0.7, kz + 0.4, MAT.karton, 'holz'); if (z() < 0.6) kiste(kx - 0.3, 0.7, kz - 0.3, kx + 0.3, 1.2, kz + 0.3, MAT.karton, 'holz'); }
          else if (r < 0.34) { const kx = cx + (z() - 0.5) * 3, kz = cz + (z() - 0.5) * 3; kiste(kx - 0.25, 0.42, kz - 0.25, kx + 0.25, 0.48, kz + 0.25, MAT.tischGrau, 'holz'); deko(new THREE.BoxGeometry(0.5, 0.5, 0.05), MAT.tischGrau, kx, 0.72, kz - 0.23, false); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) deko(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 4), MAT.lueftung, kx + a, 0.21, kz + b, false); }
        }
        if (z() < 0.3) { const lf = deko(new THREE.BoxGeometry(0.7, 0.04, 0.5), MAT.lueftung, cx + (z() - 0.5) * 3, H - 0.02, cz + (z() - 0.5) * 3, false); lf.castShadow = false; }
        if (z() < 0.12) deko(new THREE.BoxGeometry(0.6, 0.25, 0.04), MAT.notaus, cx, 2.6, cz - Z / 2 + 0.2, false);
        if (dunkel) continue;   // 🌑 hier ist das Licht kaputt
        const flackert = z() < 0.15;
        for (const dx of [-1.4, 1.4]) {
          const l = deko(lampeGeo, flackert ? MAT.lampeFlacker : MAT.lampe, cx + dx, H - 0.03, cz, false);
          l.castShadow = false;
        }
      }
      // 💧 Feuchte Flecken auf dem Teppich
      streuen(110, new THREE.CylinderGeometry(1, 1, 0.005, 14), MAT.fleck, z => { const x = (z() - 0.5) * R * 2, zz = (z() - 0.5) * R * 2; const [i, j] = brIndex(x, zz); if (brPool(i, j)) return null; return [x, 0.012, zz, 0.4 + z() * 1.1, 0, 1]; });
    },
    wasser: p => p.y < 0.6 && BR.pools.some(([x, z]) => Math.abs(p.x - x) < 1.95 && Math.abs(p.z - z) < 1.95),
    spawn(i, n) {
      const frei = [];
      for (let a = 0; a < BR.N; a++) for (let b = 0; b < BR.N; b++) if (!BR.saeulen.has(`${a},${b}`)) frei.push([a, b]);
      const [a, b] = frei[Math.floor((i * 37 + 11) % frei.length)];
      const [x, z] = brZelle(a, b), d = BR.eng.has(`${a},${b}`) ? 0 : 1.2;
      return [x + d, 1, z + d];
    },
    wander() { const a = Math.floor(Math.random() * BR.N), b = Math.floor(Math.random() * BR.N), [x, z] = brZelle(a, b), d = BR.eng.has(`${a},${b}`) ? 0 : 1.2; return new THREE.Vector3(x + d, 0, z + d); },
    // 🧭 Bots finden den Weg durch die Räume (Breitensuche)
    navi(von, nach) {
      const [si, sj] = brIndex(von.x, von.z), [ti, tj] = brIndex(nach.x, nach.z);
      if (si === ti && sj === tj) return null;
      const vor = new Map([[`${si},${sj}`, null]]), q = [[si, sj]];
      while (q.length) {
        const [i, j] = q.shift();
        if (i === ti && j === tj) break;
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (a < 0 || b < 0 || a >= BR.N || b >= BR.N || vor.has(`${a},${b}`)) continue;
          if (BR.kanten.get(kKey(i, j, a, b)) === 'wand') continue;
          vor.set(`${a},${b}`, [i, j]); q.push([a, b]);
        }
      }
      if (!vor.has(`${ti},${tj}`)) return null;
      let c = [ti, tj];
      while (vor.get(`${c[0]},${c[1]}`) && (vor.get(`${c[0]},${c[1]}`)[0] !== si || vor.get(`${c[0]},${c[1]}`)[1] !== sj)) c = vor.get(`${c[0]},${c[1]}`);
      // Mitte der Tür/Öffnung zum nächsten Raum, danach die Raummitte
      const [ax, az] = brZelle(si, sj), [bx, bz] = brZelle(c[0], c[1]);
      const tx = (ax + bx) / 2, tz = (az + bz) / 2;
      if (Math.hypot(von.x - tx, von.z - tz) > 0.8) return new THREE.Vector3(tx + (bx - ax) * 0.08, 0, tz + (bz - az) * 0.08);
      return new THREE.Vector3(bx, 0, bz);
    },
    menuKamera(t, k) { const [x, z] = brZelle(4, 4); k.position.set(x + 1.2, 1.6, z + 1.2); k.lookAt(x + 1.2 + Math.cos(t * 2) * 5, 1.5, z + 1.2 + Math.sin(t * 2) * 5); },
    update(dt, zeit, nacht) {
      // Manche Lampen flackern
      const an = Math.sin(zeit * 23) > -0.6 && Math.sin(zeit * 3.7) > -0.9;
      MAT.lampeFlacker.emissiveIntensity = (an ? 1.6 : 0.1) * (nacht ? 0.12 : 1);
      MAT.lampe.emissiveIntensity = nacht ? 0.15 : 1.6;
    },
    klang(s) { s.ton(120, 3, 0.025, 'sawtooth'); s.ton(240, 3, 0.012, 'square'); },   // 🔊 Summen der Neonlampen
  };

  // =====================================================================
  //  🏗️ BAUSTELLE: Rohbauten, Gerüst, Kran, Container, Luftkissen
  // =====================================================================
  const baustelle = {
    id: 'baustelle', name: '🏗️ Baustelle', rand: 48,
    stimmung: { himmel: 0xa8d0f0, nebel: 0xe8d8b0, near: 30, far: 100, hemi: 0xfff2d8, boden: 0x6a5530, hemiI: 1.0, sonne: 2.1, sonneFarbe: 0xfff0d0 },
    bauen() {
      boden(MAT.sand, 'gras', 200, 60);
      // Bauzaun / Betonmauer rundherum
      kiste(-51, 0, -51, -48, 9, 51, MAT.beton, 'stein'); kiste(48, 0, -51, 51, 9, 51, MAT.beton, 'stein');
      kiste(-48, 0, -51, 48, 9, -48, MAT.beton, 'stein'); kiste(-48, 0, 48, 48, 9, 51, MAT.beton, 'stein');
      // alte Mauer (Rest) als Trennung zwischen altem und neuem Teil, mit großen Lücken
      for (const [a, b] of [[-32, -20], [-8, 4], [20, 32]]) { kiste(a, 0, 32, b, 2.4, 32.6, MAT.beton, 'stein'); kiste(-32.6, 0, a, -32, 2.4, b, MAT.beton, 'stein'); kiste(32, 0, a, 32.6, 2.4, b, MAT.beton, 'stein'); kiste(a, 0, -32.6, b, 2.4, -32, MAT.beton, 'stein'); }
      // Rohbau: Stahlstützen + Betondecken mit Löchern zum Durchklettern
      const rohbau = (x0, z0, x1, z1, stock) => {
        const xs = [x0, (x0 + x1) / 2, x1], zs = [z0, (z0 + z1) / 2, z1], oben = stock * 4 + 0.4;
        for (const x of xs) for (const z of zs) kiste(x - 0.25, 0, z - 0.25, x + 0.25, oben, z + 0.25, MAT.stahl, 'stein');
        for (let s = 1; s <= stock; s++) {
          const y = s * 4, l = 3.2;
          if (s % 2) { kiste(x0 + l, y, z0, x1, y + 0.4, z1, MAT.beton, 'stein'); kiste(x0, y, z0 + l, x0 + l, y + 0.4, z1, MAT.beton, 'stein'); }
          else { kiste(x0, y, z0, x1 - l, y + 0.4, z1, MAT.beton, 'stein'); kiste(x1 - l, y, z0, x1, y + 0.4, z1 - l, MAT.beton, 'stein'); }
        }
      };
      rohbau(-27, -27, -15, -15, 4);
      rohbau(15, 16, 25, 26, 3);
      // Gerüst am großen Rohbau
      for (let z = -27; z <= -15; z += 3) for (const x of [-14.2, -12.8]) saeule(x, z, 0.06, 0, 13, MAT.stahl, 'stein');
      for (const y of [2, 6, 10]) kiste(-14.4, y, -27, -12.6, y + 0.12, -15, MAT.holzBrett, 'holz');
      // 🏗️ Kran: Gitterturm (Querstreben = Leitersprossen!) + langer Ausleger zum Balancieren
      const kx = 20, kz = -20, kh = 22;
      for (const [x, z] of [[kx - 1, kz - 1], [kx + 1, kz - 1], [kx - 1, kz + 1], [kx + 1, kz + 1]]) kiste(x - 0.12, 0, z - 0.12, x + 0.12, kh, z + 0.12, MAT.kranGelb, 'stein');
      for (let y = 1.5; y < kh; y += 1.6) {
        kiste(kx - 1, y, kz - 1.12, kx + 1, y + 0.1, kz - 0.88, MAT.kranGelb, 'stein'); kiste(kx - 1, y, kz + 0.88, kx + 1, y + 0.1, kz + 1.12, MAT.kranGelb, 'stein');
        kiste(kx - 1.12, y, kz - 1, kx - 0.88, y + 0.1, kz + 1, MAT.kranGelb, 'stein'); kiste(kx + 0.88, y, kz - 1, kx + 1.12, y + 0.1, kz + 1, MAT.kranGelb, 'stein');
      }
      kiste(kx - 1.4, kh, kz - 1.4, kx + 1.4, kh + 0.4, kz + 1.4, MAT.kranGelb, 'stein');
      kiste(kx - 1.2, kh + 0.4, kz - 1.2, kx + 0.4, kh + 2, kz + 1.2, M({ color: 0x3a6fb0, roughness: 0.5 }), 'stein');   // Kabine
      kiste(-2, kh + 0.4, kz - 0.4, kx - 1.2, kh + 1.1, kz + 0.4, MAT.kranGelb, 'stein');   // Ausleger
      kiste(kx + 1.4, kh + 0.4, kz - 0.4, kx + 6, kh + 1.1, kz + 0.4, MAT.kranGelb, 'stein');
      kiste(kx + 4, kh - 1.2, kz - 1, kx + 6, kh + 0.4, kz + 1, MAT.beton, 'stein');   // Gegengewicht
      deko(new THREE.CylinderGeometry(0.03, 0.03, 12), MAT.seil, 4, kh - 5.6, kz, false);
      kiste(3.4, kh - 12.8, kz - 0.6, 4.6, kh - 11.6, kz + 0.6, MAT.kranGelb, 'stein');   // Kranhaken-Kiste
      // Container-Stapel (mit Farbe)
      const farben = [0xc0392b, 0x2f6fb0, 0x3f9a38, 0xe8891f, 0x8a3ab0];
      let f = 0;
      const cont = (x0, y0, z0, x1, z1) => kiste(x0, y0, z0, x1, y0 + 2.6, z1, containerMat(farben[f++ % farben.length]), 'stein');
      cont(-29, 0, 2, -23, 4.4); cont(-29, 2.6, 2, -23, 4.4); cont(-28, 0, 4.6, -22, 7); cont(-28.5, 5.2, 2.5, -22.5, 4.9);
      cont(2, 0, 21, 4.4, 27); cont(4.6, 0, 21, 7, 27); cont(2, 2.6, 21, 4.4, 27);
      cont(24, 0, -6, 30, -3.6); cont(24, 2.6, -6, 30, -3.6); cont(24, 5.2, -6, 30, -3.6); cont(24, 0, -3.4, 30, -1);
      cont(-8, 0, 24, -2, 26.4);   // Bauwagen
      // Luftkissen zum Hochspringen
      for (const [x, z] of [[-11, -9], [9, -17], [-20, 14], [12, 8]]) kiste(x - 1.5, 0, z - 1.5, x + 1.5, 0.8, z + 1.5, MAT.airbag, 'pilz', { huepf: true });
      // Rohre und Sandhaufen als Deko
      for (const [x, z] of [[-4, -28], [0, -28]]) { const r = deko(new THREE.CylinderGeometry(0.7, 0.7, 3.5, 16, 1, true), MAT.beton, x, 0.7, z); r.rotation.z = Math.PI / 2; }
      kiste(-6, 0, -29.5, 2, 1.4, -26.5, M({ visible: false }), 'stein');
      // 🏢 Bürohaus mit 2 Stockwerken (dahinter eine enge Gasse an der Mauer)
      haus({ x0: 4, z0: -30.4, x1: 16, z1: -22, stock: 2, sh: 3.2, wm: MAT.putz, dm: MAT.beton, bm: MAT.fliesen, oeff: [
        { s: 's', m: 0.25, t: 'tuer' }, { s: 's', m: 0.7, t: 'fenster', b: 2 }, { s: 'w', m: 0.5, t: 'tuer' }, { s: 'o', m: 0.35, t: 'fenster' }, { s: 'n', m: 0.3, t: 'fenster' }, { s: 'n', m: 0.75, t: 'tuer' },
        { s: 's', m: 0.3, t: 'fenster', st: 1, b: 2 }, { s: 's', m: 0.75, t: 'fenster', st: 1, b: 2 }, { s: 'w', m: 0.5, t: 'fenster', st: 1 }, { s: 'o', m: 0.6, t: 'fenster', st: 1 }, { s: 'n', m: 0.5, t: 'fenster', st: 1 }] });
      wandL('z', 10, -30.25, -22.15, 0, 3.2, [{ m: -26.2, b: 1.7, u: 0, o: 2.3 }], MAT.putz, 'stein');   // Zwischenwand mit Tür
      tisch(6.5, -27, 1.6, 0.9, MAT.tischGrau); tisch(6.5, -24.5, 1.6, 0.9, MAT.tischGrau); regal(4.3, -30.1, 7, -29.6, 2.2, MAT.tischGrau);
      tisch(13, -26, 2.4, 1.2, MAT.moebel); regal(15.4, -25, 15.8, -22.4, 2.2, MAT.tischGrau);
      wandL('x', -26.2, 4.15, 10, 3.45, 6.4, [{ m: 7, b: 1.7, u: 0, o: 2.3 }], MAT.putz, 'stein');   // oben: zwei Räume
      tisch(12, -28.5, 1.6, 0.9, MAT.tischGrau); bett(5, -24, 7, -23); 
      // 🕳️ Erdhügel mit Kanal-Tunnel
      hoehle(-31, -13, [
        '######',
        '#.....',
        '#.##.#',
        '#.#K.#',
        '#.####',
        '..####',
      ], MAT.erde);
      // 🚧 Container-Gasse (ganz eng!)
      cont(16, 0, 7, 22, 9.4); cont(22, 0, 7, 28, 9.4); cont(16, 2.6, 7, 22, 9.4);
      cont(16, 0, 11, 22, 13.4); cont(22, 0, 11, 28, 13.4); cont(22, 2.6, 11, 28, 13.4);

      // ===== 🌍 Neue Gebiete außen herum =====
      // 🏢 Hochhaus-Rohbau (6 Stockwerke!) im Nordwesten
      rohbau(-46, -46, -36, -36, 6);
      for (let y = 4; y <= 24; y += 4) kiste(-35.8, y, -42, -34.6, y + 0.12, -40, MAT.holzBrett, 'holz');   // Balkonbretter
      // 🏗️ Zweiter Kran im Südosten
      const k2x = 40, k2z = 40, k2h = 18;
      for (const [x, z] of [[k2x - 1, k2z - 1], [k2x + 1, k2z - 1], [k2x - 1, k2z + 1], [k2x + 1, k2z + 1]]) kiste(x - 0.12, 0, z - 0.12, x + 0.12, k2h, z + 0.12, MAT.kranGelb, 'stein');
      for (let y = 1.5; y < k2h; y += 1.6) { kiste(k2x - 1, y, k2z - 1.12, k2x + 1, y + 0.1, k2z - 0.88, MAT.kranGelb, 'stein'); kiste(k2x - 1, y, k2z + 0.88, k2x + 1, y + 0.1, k2z + 1.12, MAT.kranGelb, 'stein'); }
      kiste(k2x - 1.4, k2h, k2z - 1.4, k2x + 1.4, k2h + 0.4, k2z + 1.4, MAT.kranGelb, 'stein');
      kiste(k2x - 0.4, k2h + 0.4, 20, k2x + 0.4, k2h + 1.1, k2z - 1.4, MAT.kranGelb, 'stein');   // Ausleger nach Norden
      deko(new THREE.CylinderGeometry(0.03, 0.03, 9), MAT.seil, k2x, k2h - 4, 24, false);
      kiste(k2x - 1.2, 0, 23, k2x + 1.2, 1.2, 25, MAT.stahl, 'stein');   // Stahlträger-Paket am Boden
      // 🕳️ Baugrube mit Rampe und Bagger im Nordosten
      kiste(34, 0, -46, 46, 0.2, -45, MAT.beton, 'stein');
      const grube = deko(new THREE.PlaneGeometry(10, 10), MAT.erde, 40, 0.02, -40, false); grube.rotation.x = -Math.PI / 2;
      kiste(34, 0, -36, 46, 2, -34.5, MAT.erde, 'stein'); kiste(45.2, 0, -46, 46.5, 2, -36, MAT.erde, 'stein');   // Erdwälle
      kiste(34, 0, -34.5, 37, 1, -33, MAT.erde, 'stein'); kiste(37, 0, -34.5, 40, 0.5, -33, MAT.erde, 'stein');   // Rampe
      // Bagger: Kette, Kabine, Arm
      kiste(37, 0, -43, 41, 0.8, -41.4, MAT.stahl, 'stein'); kiste(37, 0, -39.6, 41, 0.8, -38, MAT.stahl, 'stein');
      kiste(37.5, 0.8, -42.8, 40.5, 1.6, -38.2, MAT.kranGelb, 'stein');
      kiste(37.6, 1.6, -42.4, 39.4, 3.4, -40.2, MAT.kranGelb, 'stein');
      deko(new THREE.BoxGeometry(1.7, 1.1, 0.05), M({ color: 0x9fd0f0, roughness: 0.1, transparent: true, opacity: 0.6 }), 38.5, 2.7, -40.15, false);
      kiste(39.4, 2.4, -41, 43.5, 2.9, -40.4, MAT.kranGelb, 'stein'); kiste(43, 0.6, -41.1, 43.6, 2.9, -40.3, MAT.kranGelb, 'stein');
      kiste(42.6, 0, -41.6, 44.2, 0.7, -39.8, MAT.stahl, 'stein');   // Schaufel
      // 🧱 Rohrlager im Südwesten (große Betonrohre zum Durchkriechen)
      for (const [x, z, y] of [[-42, 36, 0], [-42, 40, 0], [-42, 44, 0], [-42, 38, 2.1], [-42, 42, 2.1]]) {
        const r = deko(new THREE.CylinderGeometry(1.1, 1.1, 6, 18, 1, true), M({ map: TEX.beton, side: THREE.DoubleSide, roughness: 0.9 }), x, y + 1.1, z); r.rotation.z = Math.PI / 2; r.userData.art = 'stein'; w.fassbar.push(r);
        kiste(x - 3, y, z - 1.1, x + 3, y + 0.15, z + 1.1, M({ visible: false }), 'stein');
        kiste(x - 3, y + 0.15, z - 1.15, x + 3, y + 2.2, z - 0.95, M({ visible: false }), 'stein'); kiste(x - 3, y + 0.15, z + 0.95, x + 3, y + 2.2, z + 1.15, M({ visible: false }), 'stein');
        if (y) kiste(x - 3, y + 2.05, z - 1.1, x + 3, y + 2.2, z + 1.1, M({ visible: false }), 'stein');
      }
      // 🪵 Paletten- und Ziegelstapel überall
      const pz = zufall(321);
      for (let k = 0; k < 26; k++) {
        const x = (pz() - 0.5) * 92, zz = (pz() - 0.5) * 92;
        if (Math.max(Math.abs(x), Math.abs(zz)) < 33 || belegt(x, zz, 1.5)) continue;
        const h = 0.3 + Math.floor(pz() * 4) * 0.3, ziegel = pz() < 0.4;
        kiste(x - 0.6, 0, zz - 0.5, x + 0.6, h, zz + 0.5, ziegel ? MAT.ziegel : MAT.holzBrett, ziegel ? 'stein' : 'holz');
      }
      // 🚧 Absperrbaken, Pylonen, Schubkarren (Deko)
      streuen(90, new THREE.ConeGeometry(0.18, 0.55, 10), M({ color: 0xff6a1a, roughness: 0.6 }), z => { const x = (z() - 0.5) * 92, zz = (z() - 0.5) * 92; return belegt(x, zz, 0.4) ? null : [x, 0.27, zz, 1]; });
      streuen(40, new THREE.BoxGeometry(1.4, 0.8, 0.08), M({ map: TEX.bake, roughness: 0.6 }), z => { const x = (z() - 0.5) * 92, zz = (z() - 0.5) * 92; return belegt(x, zz, 0.6) ? null : [x, 0.4, zz, 1]; });
      streuen(220, new THREE.DodecahedronGeometry(0.25, 0), MAT.stein, z => { const x = (z() - 0.5) * 94, zz = (z() - 0.5) * 94; return belegt(x, zz, 0.2) ? null : [x, 0.05, zz, 0.5 + z() * 1.2, z() * 6, 0.4]; });
      // 💡 Flutlichtmasten
      for (const [x, z] of [[-30, 30], [30, -30], [0, 44], [-44, 0], [44, 10]]) {
        saeule(x, z, 0.15, 0, 10, MAT.stahl, 'stein');
        kiste(x - 0.9, 10, z - 0.3, x + 0.9, 10.8, z + 0.3, MAT.stahl, 'stein');
        deko(new THREE.BoxGeometry(1.6, 0.6, 0.05), M({ color: 0xffffee, emissive: 0xfff8d0, emissiveIntensity: 1.5 }), x, 10.4, z + 0.32, false);
      }
    },
    spawn: ringSpawn(10.5),
    wander() { return new THREE.Vector3((Math.random() - 0.5) * 88, 0, (Math.random() - 0.5) * 88); },
    menuKamera: kreisen(32, 12, 6),
    klang(s) { if (Math.random() < 0.6) { s.rauschen(0.05, 3000, 4, 0.08); s.ton(900, 0.06, 0.04, 'square', 600, 0.25); } else s.ton(80, 1.2, 0.03, 'sawtooth', 60); },   // 🔨 Hämmern, Motor
  };

  // =====================================================================
  //  ❄️ EISBERG: Schnee, Stufen-Berg, Eissäulen mit Brücke, Tannen, Iglu
  // =====================================================================
  let flocken = null;
  const eisDaten = { pinguine: [] };
  const eisberg = {
    id: 'eisberg', name: '❄️ Eisberg', rand: 48,
    stimmung: { himmel: 0xcfe4f5, nebel: 0xe2ecf5, near: 28, far: 110, hemi: 0xffffff, boden: 0x9ab0c8, hemiI: 1.15, sonne: 2.2, sonneFarbe: 0xffffff },
    bauen() {
      boden(MAT.schnee, 'gras', 200, 60);
      kiste(-51, 0, -51, -48, 9, 51, MAT.eis, 'stein'); kiste(48, 0, -51, 51, 9, 51, MAT.eis, 'stein');
      kiste(-48, 0, -51, 48, 9, -48, MAT.eis, 'stein'); kiste(-48, 0, 48, 48, 9, 51, MAT.eis, 'stein');
      // Stufen-Berg in der Mitte mit Gipfel-Fahne
      for (const [h, y0, y1] of [[7, 0, 2.5], [5, 2.5, 5], [3.25, 5, 7.5], [1.5, 7.5, 10]]) kiste(-h, y0, -h, h, y1, h, MAT.schnee, 'stein');
      saeule(0, 0, 0.07, 10, 13.5, MAT.rinde, 'holz');
      const fahne = deko(new THREE.PlaneGeometry(1.2, 0.7), MAT.fahne, 0.62, 13.1, 0, false); fahne.userData.flattern = true;
      // Eissäulen, zwei davon mit Eisbrücke
      for (const [x, z, r, h] of [[-20, -8, 0.9, 8], [-12, 18, 0.7, 6], [18, -10, 1, 7], [18, 4, 0.8, 7], [24, 16, 0.6, 5], [-24, 22, 0.8, 7], [8, -24, 0.7, 6], [-8, -22, 1.1, 9]]) saeule(x, z, r, 0, h, MAT.eis, 'stein');
      kiste(17.4, 7, -10, 18.6, 7.3, 4, MAT.eis, 'stein');
      // Tannen (Stamm kann man hochklettern)
      for (const [x, z] of [[-27, -14], [27, -27], [-15, 27], [0, 27], [27, 0], [-27, 8], [10, -16], [-16, -17]]) {
        saeule(x, z, 0.3, 0, 8, MAT.rinde, 'holz');
        for (let k = 0; k < 4; k++) deko(new THREE.ConeGeometry(2.4 - k * 0.5, 2.2, 10), MAT.tanne, x, 2.6 + k * 1.5, z);
        deko(new THREE.ConeGeometry(1.3, 0.5, 10), MAT.schnee, x, 7.4, z);
      }
      // Iglu
      saeule(-18, 6, 2.6, 0, 2.1, MAT.schnee, 'stein');
      const dach = deko(new THREE.SphereGeometry(2.65, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.schnee, -18, 0, 6); dach.scale.y = 0.85;
      deko(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 12, 1, false, 0, Math.PI), MAT.schnee, -18, 0.8, 8.6).rotation.x = Math.PI / 2;
      // Zugefrorener See + Schneemann
      const see = deko(new THREE.CircleGeometry(6, 28), MAT.eisSee, 12, 0.03, 18, false); see.rotation.x = -Math.PI / 2;
      saeule(4, 22, 0.7, 0, 2.2, MAT.schnee, 'stein');
      deko(new THREE.SphereGeometry(0.85, 14, 10), MAT.schnee, 4, 0.8, 22); deko(new THREE.SphereGeometry(0.6, 14, 10), MAT.schnee, 4, 1.9, 22); deko(new THREE.SphereGeometry(0.42, 14, 10), MAT.schnee, 4, 2.75, 22);
      for (const s of [-1, 1]) deko(new THREE.SphereGeometry(0.06, 6, 4), MAT.kohle, 4 + s * 0.15, 2.85, 22.38, false);
      deko(new THREE.ConeGeometry(0.07, 0.4, 8), MAT.karotte, 4, 2.72, 22.6, false).rotation.x = Math.PI / 2;
      // 🧊 Eishöhle im Schneehügel
      hoehle(-31, -31, [
        '######',
        '#K..O#',
        '#.##.#',
        '#.##..',
        '#.####',
        ' .### ',
      ], MAT.schnee, { max: 8 });
      // 🏘️ Bergdorf: zwei Holzhütten mit enger Gasse dazwischen
      haus({ x0: 13, z0: 25, x1: 19, z1: 30.4, wm: MAT.holzwand, dm: MAT.schneeDach, bm: MAT.holzBrett, art: 'holz', oeff: [{ s: 'n', m: 0.5, t: 'tuer' }, { s: 'w', m: 0.5, t: 'fenster' }, { s: 'o', m: 0.4, t: 'tuer' }] });
      bett(13.3, 28.4, 15.3, 30.1); tisch(17, 28.6, 1.2, 0.8);
      haus({ x0: 20.6, z0: 24.4, x1: 27, z1: 30.4, stock: 2, wm: MAT.holzwand, dm: MAT.schneeDach, bm: MAT.holzBrett, art: 'holz', oeff: [{ s: 'n', m: 0.4, t: 'tuer' }, { s: 'w', m: 0.4, t: 'tuer' }, { s: 'o', m: 0.5, t: 'fenster' }, { s: 'n', m: 0.5, t: 'fenster', st: 1 }, { s: 'w', m: 0.5, t: 'fenster', st: 1 }] });
      regal(20.9, 24.7, 22.8, 25.1, 2.2); tisch(23.5, 27, 1.4, 0.8);

      // ===== 🌍 Neue Gebiete außen herum =====
      // ⛷️ Skisprungschanze im Norden (hoch klettern, runterrutschen, abheben!)
      kiste(-4, 0, -47, 4, 14, -43, MAT.schnee, 'stein');
      for (let k = 0; k < 10; k++) kiste(-2, 0, -43 + k * 1.4, 2, 12.5 - k * 1.25, -41.6 + k * 1.4, MAT.eisSee, 'stein');
      kiste(-2, 0, -29, 2, 1.6, -27.6, MAT.eisSee, 'stein');   // Absprung-Kante
      for (const sx of [-2.2, 2.2]) for (let k = 0; k < 10; k++) deko(new THREE.BoxGeometry(0.12, 0.6, 1.4), MAT.rinde, sx, 12.8 - k * 1.25, -42.3 + k * 1.4, false);
      // 🧊 Eiszapfen-Canyon im Osten: zwei Eiswände mit enger Schlucht und Eisbrücken
      kiste(36, 0, -30, 40, 10, 10, MAT.eis, 'stein'); kiste(42.4, 0, -30, 47, 11, 10, MAT.eis, 'stein');
      for (const zz of [-24, -12, 0, 6]) kiste(40, 6 + (zz % 4 ? 1 : 0), zz, 42.4, 6.4 + (zz % 4 ? 1 : 0), zz + 1.2, MAT.eis, 'stein');
      for (let k = 0; k < 24; k++) { const zz = -29 + k * 1.6; for (const [x, rot] of [[40.05, -1], [42.35, 1]]) { const zp = deko(new THREE.ConeGeometry(0.18 + (k % 3) * 0.06, 1 + (k % 4) * 0.4, 6), MAT.eis, x + rot * 0.1, 9 - (k % 4) * 0.2, zz, false); zp.rotation.x = Math.PI; } }
      kiste(36, 0, -34, 40, 4, -30, MAT.eis, 'stein');   // Stufe zum Hochklettern
      // 🧊 Gefrorener Wasserfall im Westen
      kiste(-47, 0, -6, -43, 12, 6, MAT.fels, 'stein');
      for (let k = 0; k < 9; k++) saeule(-42.6, -3.5 + k * 0.9, 0.35 + (k % 2) * 0.15, 0, 11 - (k % 3), MAT.eis, 'stein');
      const eisSee2 = deko(new THREE.CircleGeometry(5, 24), MAT.eisSee, -38, 0.03, 0, false); eisSee2.rotation.x = -Math.PI / 2;
      // 🌲 Tannenwald im Süden + Südwesten
      const tw = zufall(55);
      for (let k = 0; k < 34; k++) {
        const x = -46 + tw() * 60, zz = 34 + tw() * 13;
        if (belegt(x, zz, 1.4) || (x > 10 && x < 30)) continue;
        const h = 6 + tw() * 5;
        saeule(x, zz, 0.28, 0, h, MAT.rinde, 'holz');
        for (let j = 0; j < 4; j++) deko(new THREE.ConeGeometry((2.2 - j * 0.45) * h / 8, 2.2 * h / 8, 9), MAT.tanne, x, h * 0.3 + j * h * 0.18, zz);
        deko(new THREE.ConeGeometry(1.2 * h / 8, 0.5, 9), MAT.schnee, x, h * 0.88, zz, false);
      }
      // 🏔️ Kleine Schneehügel + Steine
      for (const [x, zz, r] of [[-38, -38, 4], [30, -40, 3.5], [40, 30, 4], [-40, 24, 3]]) { const h = deko(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.schnee, x, 0, zz); h.scale.y = 0.55; h.userData.art = 'stein'; w.fassbar.push(h); w.koll.push({ typ: 'zyl', x, z: zz, r: r * 0.75, y0: 0, y1: r * 0.42 }); }
      streuen(140, new THREE.DodecahedronGeometry(0.3, 0), MAT.stein, z => { const x = (z() - 0.5) * 92, zz = (z() - 0.5) * 92; return belegt(x, zz, 0.3) ? null : [x, 0.05, zz, 0.5 + z() * 1.3, z() * 6, 0.4]; });
      streuen(300, new THREE.SphereGeometry(0.5, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), MAT.schnee, z => { const x = (z() - 0.5) * 94, zz = (z() - 0.5) * 94; return belegt(x, zz, 0.5) ? null : [x, 0, zz, 0.5 + z() * 1.5, 0, 0.25]; });
      // 🐧 Pinguine (watscheln im update)
      eisDaten.pinguine.length = 0;
      const schwarz = M({ color: 0x1a1a22, roughness: 0.6 }), weiss = M({ color: 0xf8f8f8, roughness: 0.6 }), gelb = M({ color: 0xffa020, roughness: 0.5 });
      for (let k = 0; k < 9; k++) {
        const pg = new THREE.Group();
        const koerper = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), schwarz); koerper.scale.y = 1.5; koerper.position.y = 0.42; pg.add(koerper);
        const bauch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), weiss); bauch.scale.set(0.9, 1.35, 0.6); bauch.position.set(0, 0.4, 0.13); pg.add(bauch);
        const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), schwarz); kopf.position.y = 0.92; pg.add(kopf);
        const schnabel = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), gelb); schnabel.rotation.x = Math.PI / 2; schnabel.position.set(0, 0.9, 0.22); pg.add(schnabel);
        for (const sx of [-0.07, 0.07]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), weiss); a.position.set(sx, 0.97, 0.15); pg.add(a); const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.16), gelb); f.position.set(sx * 1.4, 0.02, 0.05); pg.add(f); }
        const gr = 0.8 + (k % 3) * 0.2; pg.scale.setScalar(gr);
        const mx = k < 5 ? 12 : -38, mz = k < 5 ? 18 : 0;
        pg.position.set(mx + Math.cos(k) * 3, 0, mz + Math.sin(k) * 3);
        pg.traverse(o => { if (o.isMesh) o.castShadow = true; });
        w.gruppe.add(pg);
        eisDaten.pinguine.push({ g: pg, mx, mz, w: k * 1.7, r: 2 + (k % 3), v: 0.25 + (k % 4) * 0.08 });
      }
      // ❄️ Schneeflocken
      const n = 1400, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 100; pos[i * 3 + 1] = Math.random() * 25; pos[i * 3 + 2] = (Math.random() - 0.5) * 100; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      flocken = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 }));
      w.gruppe.add(flocken);
    },
    spawn: ringSpawn(11.5),
    wander() { return new THREE.Vector3((Math.random() - 0.5) * 88, 0, (Math.random() - 0.5) * 88); },
    menuKamera: kreisen(32, 11, 6),
    update(dt, zeit) {
      for (const p of eisDaten.pinguine) {   // 🐧 watscheln im Kreis
        p.w += dt * p.v;
        const x = p.mx + Math.cos(p.w) * p.r, zz = p.mz + Math.sin(p.w) * p.r;
        p.g.position.set(x, Math.abs(Math.sin(zeit * 8 + p.r)) * 0.07 + Math.max(0, Math.sin(zeit * 0.9 + p.r * 2) - 0.93) * 5, zz);   // ab und zu ein Hüpfer
        p.g.rotation.set(Math.sin(zeit * 16 + p.r) * 0.05, -p.w + Math.sin(zeit * 8 + p.r) * 0.12, Math.sin(zeit * 8 + p.r) * 0.2);
      }
      if (flocken) {
        const p = flocken.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) - dt * 1.6; if (y < 0) y += 25;
          p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(zeit + i) * dt * 0.3);
        }
        p.needsUpdate = true;
      }
      for (const o of w.gruppe.children) if (o.userData.flattern) o.rotation.y = Math.sin(zeit * 3) * 0.3;
    },
    klang(s) { s.rauschen(2.5, 400, 0.5, 0.05, 'lowpass'); },   // 🌬️ Wind
  };

  // =====================================================================
  //  🏙️ STADT-DÄCHER: Hochhäuser zum Rüberspringen, Feuertreppen,
  //  Wassertanks, Bretter-Brücken, Parkhaus in der Mitte, Abendsonne
  // =====================================================================
  const stadt = { fensterMats: [], neon: [], tauben: [], waesche: [] };
  // Hausfassade mit Fenstern: eine Textur = 12 × 12 m (6 Fenster breit, 4 Stockwerke à 3 m)
  const fassade = (wand, glas, rahmen, band, opt = {}) => {
    const fenster = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) fenster.push(opt.breit ? [c * 64 + 4, r * 96 + 12, 56, 70] : [c * 64 + 14, r * 96 + 20, 36, 48]);
    const map = malTextur(384, (g, n, z) => {
      g.fillStyle = wand; g.fillRect(0, 0, n, n);
      if (opt.ziegel) { g.fillStyle = opt.ziegel; for (let y = 0; y < n; y += 8) { g.fillRect(0, y, n, 1); for (let x = (y / 8) % 2 * 8; x < n; x += 16) g.fillRect(x, y, 1, 8); } }
      flecken(g, n, z, opt.flecken || ['#00000018', '#ffffff14'], 90, 3, 20);
      for (let r = 0; r < 4; r++) { g.fillStyle = band; g.fillRect(0, r * 96 + 90, n, 6); }
      for (const [x, y, b, h] of fenster) {
        g.fillStyle = rahmen; g.fillRect(x - 3, y - 3, b + 6, h + 6);
        g.fillStyle = glas; g.fillRect(x, y, b, h);
        g.fillStyle = '#ffffff33'; g.beginPath(); g.moveTo(x + b * 0.2, y + h); g.lineTo(x + b * 0.55, y); g.lineTo(x + b * 0.75, y); g.lineTo(x + b * 0.4, y + h); g.fill();
        if (!opt.breit) { g.fillStyle = rahmen; g.fillRect(x + b / 2 - 1, y, 2, h); g.fillRect(x - 5, y + h + 2, b + 10, 4); }
      }
    });
    // 💡 Welche Fenster abends leuchten
    const licht = malTextur(384, (g, n, z) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, n, n);
      for (const [x, y, b, h] of fenster) if (z() < 0.42) { g.fillStyle = ['#ffcf73', '#ffe6a8', '#a8dcff', '#ffb36a'][Math.floor(z() * 4)]; g.fillRect(x, y, b, h); }
    });
    for (const t of [map, licht]) t.repeat.set(1 / 6, 1 / 6);
    const m = M({ map, emissive: 0xffffff, emissiveMap: licht, emissiveIntensity: 0.3, roughness: 0.85 });
    m.userData.foto = 'fassade';
    stadt.fensterMats.push(m);
    return m;
  };
  let SM = null;   // Stadt-Materialien (erst beim ersten Bauen malen)
  const stadtMat = () => {
    if (SM) return SM;
    const dach = M({ map: malTextur(256, (g, n, z) => { g.fillStyle = '#6c6a6e'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#5a585c', '#7e7c80', '#4e4c50', '#8a8680'], 500, 1, 6); }), roughness: 1 });
    const asphalt = M({ map: malTextur(256, (g, n, z) => { g.fillStyle = '#3a3a40'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#2e2e34', '#46464c', '#34343a'], 600, 1, 5); }), roughness: 0.95 });
    const gehweg = M({ map: malTextur(128, (g, n, z) => { g.fillStyle = '#a8a29a'; g.fillRect(0, 0, n, n); g.fillStyle = '#8a857e'; for (let i = 0; i < n; i += 32) { g.fillRect(i, 0, 2, n); g.fillRect(0, i, n, 2); } flecken(g, n, z, ['#9a948c', '#b8b2aa'], 60, 2, 8); }), roughness: 0.95 });
    const markise = (a, b) => M({ map: malTextur(64, (g, n) => { for (let x = 0; x < n; x += 16) { g.fillStyle = (x / 16) % 2 ? a : b; g.fillRect(x, 0, 16, n); } }), roughness: 0.7 });
    SM = {
      fass: [
        fassade('#a5513a', '#2c3e50', '#e8dcc8', '#8a3e2a', { ziegel: '#c9a68a' }),             // Backstein
        fassade('#d9cdb2', '#33495e', '#ffffff', '#bfb294'),                                       // Altbau hell
        fassade('#5f738c', '#9fd0ef', '#3a4a5c', '#4a5a6e', { breit: true }),                      // Glas-Büro
        fassade('#8fc2ad', '#2f4858', '#f4f0e6', '#74a894'),                                       // Mint
        fassade('#e3b26a', '#3a3a4a', '#fff4e0', '#c8954e'),                                       // Ocker
        fassade('#6b5a7a', '#ffd9a0', '#3a2e48', '#57486a', { breit: true }),                      // Lila Hochhaus
      ],
      dach, asphalt, gehweg,
      metall: M({ color: 0x2c2d33, roughness: 0.5, metalness: 0.6 }),
      blech: M({ color: 0x9aa2aa, roughness: 0.45, metalness: 0.6 }),
      tank: M({ map: TEX.holzwand, color: 0xc89060, roughness: 0.9 }),
      stahl: M({ color: 0x55606c, roughness: 0.5, metalness: 0.5 }),
      linie: M({ color: 0xf2f2e8, roughness: 0.8 }), gelb: M({ color: 0xf2c230, roughness: 0.8 }),
      trampolin: M({ color: 0x2f7fd5, roughness: 0.5 }),
      markisen: [markise('#e23b3b', '#ffffff'), markise('#2f8a4a', '#f4eccc'), markise('#2a6fc0', '#ffffff'), markise('#ff9a2a', '#fff2d8')],
      autoGlas: M({ color: 0x24323f, roughness: 0.1, metalness: 0.4 }), reifen: M({ color: 0x1a1a1a, roughness: 0.9 }),
      laterne: M({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 1.4 }),
      erde: M({ color: 0x5a3e26, roughness: 1 }),
      ferne: [0xd8a49a, 0xcc9a98, 0xe2b2a2].map(c => M({ color: c, roughness: 1, emissive: c, emissiveIntensity: 0.25 })),
    };
    fotoMerken({ kies: [SM.dach], asphalt: [SM.asphalt], gehweg: [SM.gehweg], erde: [SM.erde], container: [SM.blech] });
    return SM;
  };
  // Kiste an einer Hauswand: a = entlang der Wand, o = Abstand nach außen
  const anWand = (s, x0, z0, x1, z1, a0, a1, o0, o1, y0, y1, mat, art = 'stein', extra) => {
    if (s === 'n') return kiste(a0, y0, z0 - o1, a1, y1, z0 - o0, mat, art, extra);
    if (s === 's') return kiste(a0, y0, z1 + o0, a1, y1, z1 + o1, mat, art, extra);
    if (s === 'w') return kiste(x0 - o1, y0, a0, x0 - o0, y1, a1, mat, art, extra);
    return kiste(x1 + o0, y0, a0, x1 + o1, y1, a1, mat, art, extra);
  };
  const wandMitte = (s, x0, z0, x1, z1) => (s === 'n' || s === 's') ? (x0 + x1) / 2 : (z0 + z1) / 2;
  // 🚗 Auto (quer = steht in x-Richtung)
  const auto = (x, y, z, quer, farbe) => {
    const S = stadtMat(), l = 2, b = 0.9, mat = M({ color: farbe, roughness: 0.35, metalness: 0.4 });
    const [hx, hz] = quer ? [l, b] : [b, l];
    kiste(x - hx, y + 0.25, z - hz, x + hx, y + 1.0, z + hz, mat, 'stein');
    const [cx, cz] = quer ? [l - 0.9, b - 0.08] : [b - 0.08, l - 0.9];
    kiste(x - cx, y + 1.0, z - cz, x + cx, y + 1.55, z + cz, S.autoGlas, 'stein');
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      const r = deko(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 12), S.reifen, x + (quer ? sa * 1.3 : sb * 0.85), y + 0.34, z + (quer ? sb * 0.85 : sa * 1.3), false);
      if (quer) r.rotation.x = Math.PI / 2; else r.rotation.z = Math.PI / 2;
    }
  };
  // Platte mit rechteckigem Loch (für das Parkhaus)
  const platteLoch = (x0, z0, x1, z1, y, d, [a, b, c, e], mat) => {
    kiste(x0, y, z0, a, y + d, z1, mat, 'stein'); kiste(c, y, z0, x1, y + d, z1, mat, 'stein');
    kiste(a, y, z0, c, y + d, b, mat, 'stein'); kiste(a, y, e, c, y + d, z1, mat, 'stein');
  };
  // Treppe in z-Richtung: von (x0..x1, z0) aus nach +z (rauf = +1) oder −z
  const treppe = (x0, x1, z0, y0, hoehe, schritte, tiefe, dir, mat) => {
    for (let k = 0; k < schritte; k++) {
      const za = z0 + dir * k * tiefe, zb = za + dir * tiefe;
      kiste(x0, y0, Math.min(za, zb), x1, y0 + (k + 1) * hoehe / schritte, Math.max(za, zb), mat, 'stein');
    }
  };
  const ST_ACHSE = [[-46, -38], [-35, -27], [-24, -17], [-12, -4], [4, 12], [17, 24], [27, 35], [38, 46]];
  const PARK_Y = [3.5, 7, 10.5], PARK_D = 0.35, PARK_OBEN = 10.5 + 0.35;
  const daecher = {
    id: 'daecher', name: '🏙️ Stadt-Dächer', rand: 48,
    stimmung: { himmel: 0xffbf98, nebel: 0xf0bca6, near: 40, far: 135, hemi: 0xffe8d6, boden: 0x5a4a54, hemiI: 1.05, sonne: 1.9, sonneFarbe: 0xffcf9a },
    bauen() {
      const S = stadtMat(), z = zufall(2026), A = ST_ACHSE;
      stadt.neon.length = 0; stadt.tauben.length = 0; stadt.waesche.length = 0;
      boden(S.asphalt, 'stein', 200, 50);
      const F = (k) => [S.fass[k], S.fass[k], S.dach, S.dach, S.fass[k], S.fass[k]];   // Wände mit Fenstern, Dach grau
      // ===== 🏢 Rand: hohe Häuserwände rundherum (zum Hochklettern) + ferne Skyline =====
      for (let t = -51; t < 51; t += 12.75) {   // einzelne Häuser mit verschiedenen Höhen
        const t1 = t + 12.75, hh = () => 18 + Math.floor(z() * 6) * 3, fk = () => F(Math.floor(z() * 6));
        kiste(-51, 0, t, -48, hh(), t1, fk(), 'stein'); kiste(48, 0, t, 51, hh(), t1, fk(), 'stein');
        kiste(Math.max(t, -48), 0, -51, Math.min(t1, 48), hh(), -48, fk(), 'stein'); kiste(Math.max(t, -48), 0, 48, Math.min(t1, 48), hh(), 51, fk(), 'stein');
      }
      for (let k = 0; k < 46; k++) {
        const wk = k / 46 * Math.PI * 2, r = 72 + z() * 26, h = 18 + z() * 45, b = 6 + z() * 8;
        deko(new THREE.BoxGeometry(b, h, b), S.ferne[k % 3], Math.cos(wk) * r, h / 2, Math.sin(wk) * r, false);
      }
      // ===== 🧱 Häuserblöcke =====
      const HAEUSER = { '3,1': { stock: 2, tuer: 'o', k: 0 }, '4,6': { stock: 3, tuer: 'w', k: 1 }, '6,3': { stock: 2, tuer: 's', k: 4 } };
      const TUERME = { '5,2': 33, '2,5': 30, '0,7': 27, '7,0': 27 };
      const park = (i, j) => (i === 3 || i === 4) && (j === 3 || j === 4);
      const kante = {};   // Höhe am Dachrand (für Brücken)
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        if (park(i, j)) { kante[`${i},${j}`] = PARK_OBEN; continue; }
        const [x0, x1] = A[i], [z0, z1] = A[j], key = `${i},${j}`;
        // Gehweg rund ums Haus
        kiste(x0 - 0.6, 0, z0 - 0.6, x1 + 0.6, 0.15, z1 + 0.6, S.gehweg, 'stein');
        const hs = HAEUSER[key];
        if (hs) {
          // 🏠 Haus zum Reingehen (Laden / Wohnung)
          const a = { x0: x0 + 0.5, z0: z0 + 0.5, x1: x1 - 0.5, z1: z1 - 0.5 };
          const oeff = [{ s: hs.tuer, m: 0.5, t: 'tuer' }, { s: hs.tuer === 'o' ? 'w' : 'o', m: 0.4, t: 'tuer' }];
          for (let st = 0; st < hs.stock; st++) for (const s of ['n', 's', 'w', 'o']) if (!(st === 0 && (s === hs.tuer))) oeff.push({ s, m: st % 2 ? 0.35 : 0.65, t: 'fenster', st, b: 1.6 });
          haus({ ...a, stock: hs.stock, sh: 3.2, wm: hs.k === 0 ? MAT.ziegel : MAT.putz, dm: S.dach, bm: null, oeff, licht: 0xffe2b0 });
          const yo = hs.stock * 3.2 + 0.3;
          kante[key] = yo;
          // Markise über der Tür (zum Draufhüpfen!)
          const m = wandMitte(hs.tuer, a.x0, a.z0, a.x1, a.z1);
          anWand(hs.tuer, a.x0, a.z0, a.x1, a.z1, m - 2, m + 2, 0.15, 1.8, 2.7, 2.95, S.markisen[hs.k % 4], 'pilz', { huepf: true });
          // Einrichtung
          tisch(a.x0 + 2, a.z0 + 2, 1.4, 0.8); regal(a.x0 + 0.3, a.z1 - 2.6, a.x0 + 0.7, a.z1 - 0.4, 2.2);
          if (hs.stock > 1) tisch((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2, 1.6, 0.9, MAT.tischGrau);
          dachKram(a.x0 + 0.4, a.z0 + 0.4, a.x1 - 2.2, a.z1 - 0.4, yo + 0.01, 2);
          continue;
        }
        const aussen = i === 0 || i === 7 || j === 0 || j === 7;
        let h = TUERME[key] || 6 + Math.floor(z() * 5) * 3 + (aussen ? 3 : 0);
        const k = TUERME[key] ? (z() < 0.5 ? 2 : 5) : Math.floor(z() * 6);
        // manche Häuser sind oben schmaler (Absatz = Sims zum Draufstehen)
        const absatz = h >= 15 && z() < 0.45;
        const hu = absatz ? h - 6 : h;
        kiste(x0, 0, z0, x1, hu, z1, F(k), 'stein');
        let r = [x0, z0, x1, z1];
        if (absatz) { r = [x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5]; kiste(r[0], hu, r[1], r[2], h, r[3], F(k), 'stein'); }
        kante[key] = hu;
        // Dachrand (Brüstung)
        const [rx0, rz0, rx1, rz1] = r;
        for (const [a, b, c, d] of [[rx0, rz0, rx1, rz0 + 0.3], [rx0, rz1 - 0.3, rx1, rz1], [rx0, rz0 + 0.3, rx0 + 0.3, rz1 - 0.3], [rx1 - 0.3, rz0 + 0.3, rx1, rz1 - 0.3]]) kiste(a, h, b, c, h + 0.5, d, S.dach, 'stein');
        if (absatz) for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.25], [x0, z1 - 0.25, x1, z1]]) kiste(a, hu, b, c, hu + 0.35, d, S.dach, 'stein');
        // 🔥 Feuertreppe an einer Seite
        const seite = ['n', 's', 'w', 'o'][Math.floor(z() * 4)];
        if (hu >= 9 && z() < 0.55) {
          const m = wandMitte(seite, x0, z0, x1, z1);
          for (let y = 3, n = 0; y < hu - 1; y += 3, n++) {
            anWand(seite, x0, z0, x1, z1, m - 1.8, m + 1.8, 0, 1.1, y, y + 0.1, S.metall, 'stein');
            anWand(seite, x0, z0, x1, z1, m - 1.8, m + 1.8, 1.04, 1.1, y + 0.1, y + 1.0, S.metall, 'stein');
            const [l0, l1] = n % 2 ? [m - 1.6, m - 1.0] : [m + 1.0, m + 1.6];
            for (let yy = y - (n ? 2.6 : 1.4); yy < y - 0.2; yy += 0.5) anWand(seite, x0, z0, x1, z1, l0, l1, 0.45, 0.55, yy, yy + 0.06, S.metall, 'stein');
          }
        }
        // 🏪 Markise am Erdgeschoss (manchmal) – zum Hochhüpfen
        if (z() < 0.35) { const s2 = ['n', 's', 'w', 'o'][Math.floor(z() * 4)]; if (s2 !== seite) { const m = wandMitte(s2, x0, z0, x1, z1); anWand(s2, x0, z0, x1, z1, m - 2, m + 2, 0, 1.6, 2.8, 3.05, S.markisen[Math.floor(z() * 4)], 'pilz', { huepf: true }); } }
        // Dach-Kram
        if (TUERME[key] === 33) {
          // 🚁 Hubschrauber-Landeplatz + Antenne auf dem höchsten Turm
          const cx = (rx0 + rx1) / 2, cz = (rz0 + rz1) / 2;
          const hp = deko(new THREE.CircleGeometry(2.4, 28), S.gelb, cx, h + 0.02, cz, false); hp.rotation.x = -Math.PI / 2;
          const hp2 = deko(new THREE.CircleGeometry(2.1, 28), S.dach, cx, h + 0.03, cz, false); hp2.rotation.x = -Math.PI / 2;
          for (const [dx, dz, bx, bz] of [[-0.6, 0, 0.25, 1.6], [0.6, 0, 0.25, 1.6], [0, 0, 1.0, 0.25]]) deko(new THREE.BoxGeometry(bx, 0.02, bz), S.gelb, cx + dx, h + 0.04, cz + dz, false);
          saeule(rx1 - 1, rz0 + 1, 0.12, h, h + 9, S.blech, 'stein');
          const blink = deko(new THREE.SphereGeometry(0.2, 8, 6), M({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 2 }), rx1 - 1, h + 9.2, rz0 + 1, false);
          stadt.neon.push({ m: blink.material, blink: true });
        } else dachKram(rx0 + 0.4, rz0 + 0.4, rx1 - 0.4, rz1 - 0.4, h, TUERME[key] ? 2 : 3);
        // 📢 Leuchtreklame auf manchen Dächern
        if (!TUERME[key] && z() < 0.18) reklame((rx0 + rx1) / 2, h, (rz0 + rz1) / 2);
      }
      // ===== 🌉 Brücken zwischen den Dächern (Bretter + Stahlträger) =====
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) for (const [di, dj] of [[1, 0], [0, 1]]) {
        const a = i + di, b = j + dj;
        if (a > 7 || b > 7 || (park(i, j) && park(a, b))) continue;
        const ka = kante[`${i},${j}`], kb = kante[`${a},${b}`];
        if (Math.abs(ka - kb) > 3.5) continue;
        const luecke = di ? A[a][0] - A[i][1] : A[b][0] - A[j][1];
        if (z() > (luecke <= 3 ? 0.3 : luecke <= 5 ? 0.5 : 0.75)) continue;
        const y = Math.min(ka, kb), breit = luecke > 3 ? 0.6 : 0.4, mat = luecke > 3 ? S.stahl : MAT.holzBrett, art = luecke > 3 ? 'stein' : 'holz';
        const quer = di ? A[j] : A[i], m = (quer[0] + quer[1]) / 2 + (z() - 0.5) * 3;
        if (di) kiste(A[i][1] - 0.4, y - 0.22, m - breit, A[a][0] + 0.4, y + 0.02, m + breit, mat, art);
        else kiste(m - breit, y - 0.22, A[j][1] - 0.4, m + breit, y + 0.02, A[b][0] + 0.4, mat, art);
      }
      // ===== 🅿️ Parkhaus in der Mitte (3 Decks, Treppen, oben startet das Spiel) =====
      kiste(-12.6, 0, -12.6, 12.6, 0.15, 12.6, S.gehweg, 'stein');
      for (const x of [-11.6, -4, 4, 11.6]) for (const zz of [-11.6, -4, 4, 11.6]) kiste(x - 0.35, 0.15, zz - 0.35, x + 0.35, PARK_Y[2], zz + 0.35, MAT.beton, 'stein');
      platteLoch(-12, -12, 12, 12, PARK_Y[0], PARK_D, [-11, -7, -8, -0.4], MAT.beton);
      platteLoch(-12, -12, 12, 12, PARK_Y[1], PARK_D, [8, 0.4, 11, 7], MAT.beton);
      platteLoch(-12, -12, 12, 12, PARK_Y[2], PARK_D, [8, -7, 11, -0.4], MAT.beton);
      treppe(-11, -8, -7, 0.15, PARK_Y[0] + PARK_D - 0.15, 7, 0.95, 1, MAT.beton);
      treppe(8, 11, 0.4, PARK_Y[0] + PARK_D, PARK_Y[1] - PARK_Y[0], 7, 0.95, 1, MAT.beton);
      treppe(8, 11, -0.4, PARK_Y[1] + PARK_D, PARK_Y[2] - PARK_Y[1], 7, 0.95, -1, MAT.beton);
      // Brüstung an den unteren Decks (mit Lücken in der Mitte)
      for (const y of [PARK_Y[0], PARK_Y[1]]) {
        const y0 = y + PARK_D, y1 = y0 + 0.9;
        for (const [a, b] of [[-12, -3], [3, 12]]) { kiste(a, y0, -12, b, y1, -11.7, MAT.beton, 'stein'); kiste(a, y0, 11.7, b, y1, 12, MAT.beton, 'stein'); kiste(-12, y0, a, -11.7, y1, b, MAT.beton, 'stein'); kiste(11.7, y0, a, 12, y1, b, MAT.beton, 'stein'); }
      }
      // Parkplatz-Linien + Autos
      const linien = [];
      for (const y of [0.16, PARK_Y[0] + PARK_D + 0.01, PARK_Y[1] + PARK_D + 0.01, PARK_OBEN + 0.01]) for (let x = -10; x <= 10; x += 2.6) for (const zz of [-9, 9]) linien.push([x, y, zz]);
      let li = 0;
      streuen(linien.length, new THREE.BoxGeometry(0.1, 0.015, 3.6), S.linie, () => li < linien.length ? [...linien[li++], 1, 0, 1] : null);
      const farben = [0xd63a3a, 0x2f7fd5, 0xf2c230, 0x3fa85a, 0xffffff, 0x8a3ab0, 0x222222, 0xff8a2a];
      let fi = 0;
      for (const [y, plaetze] of [[0.15, [[-8.7, -9], [-1, -9], [1.6, 9], [6.8, 9], [-6.1, 9]]], [PARK_Y[0] + PARK_D, [[-3.6, -9], [4.2, -9], [-8.7, 9], [1.6, 9]]], [PARK_Y[1] + PARK_D, [[-6.1, -9], [1.6, -9], [-1, 9], [4.2, 9]]], [PARK_OBEN, [[-8.7, -9], [9.4, 9]]]])
        for (const [x, zz] of plaetze) auto(x + 0.15, y, zz, false, farben[fi++ % farben.length]);
      // oben: Laternen + großes P
      for (const [x, zz] of [[-11.5, -11.5], [11.5, -11.5], [-11.5, 11.5], [11.5, 11.5]]) { saeule(x, zz, 0.1, PARK_OBEN, PARK_OBEN + 4.5, S.metall, 'stein'); deko(new THREE.SphereGeometry(0.3, 10, 8), S.laterne, x, PARK_OBEN + 4.6, zz, false); }
      const P = schildTex(['P'], '#ffffff', '#2a6fc0', 256, 256);
      const pm = M({ map: P.t, emissive: 0xffffff, emissiveMap: P.t, emissiveIntensity: 0.4 });
      for (const [x, zz, ry] of [[0, -12.05, Math.PI], [0, 12.05, 0], [-12.05, 0, -Math.PI / 2], [12.05, 0, Math.PI / 2]]) { const s = deko(new THREE.PlaneGeometry(2.4, 2.4), pm, x, 2, zz, false); s.rotation.y = ry; }
      // ===== 🛣️ Straße: Mittellinien, Zebrastreifen, Laternen, Autos, Bänke, Hydranten =====
      const striche = [];
      for (let t = -46; t <= 46; t += 3) {
        if (Math.abs(t) > 13) { striche.push([0, 0.012, t, 1, 0, 1]); striche.push([t, 0.012, 0, 1, Math.PI / 2, 1]); }
        if (Math.abs(t) <= 16) for (const s of [-14.5, 14.5]) { striche.push([s, 0.012, t, 1, 0, 1]); striche.push([t, 0.012, s, 1, Math.PI / 2, 1]); }
      }
      for (const [cx, cz, quer] of [[0, -14.5, true], [0, 14.5, true], [-14.5, 0, false], [14.5, 0, false]]) for (let k = -3; k <= 3; k++) striche.push([cx + (quer ? k * 1 : 0), 0.013, cz + (quer ? 0 : k * 1), 1, quer ? 0 : Math.PI / 2, 1]);
      let si = 0;
      streuen(striche.length, new THREE.BoxGeometry(0.18, 0.01, 1.5), S.linie, () => si < striche.length ? striche[si++] : null);
      for (let t = -42; t <= 42; t += 12) {
        if (Math.abs(t) < 14) continue;
        for (const s of [-3.7, 3.7]) {
          saeule(s, t, 0.09, 0.15, 5.2, S.metall, 'stein'); deko(new THREE.SphereGeometry(0.28, 10, 8), S.laterne, s, 5.3, t, false);
          saeule(t, s, 0.09, 0.15, 5.2, S.metall, 'stein'); deko(new THREE.SphereGeometry(0.28, 10, 8), S.laterne, t, 5.3, s, false);
        }
      }
      for (const [x, zz, quer] of [[-2, -22, false], [2, 31, false], [-2, 41, false], [26, -2, true], [-30, 2, true], [40, 2, true], [-14.5, -9, false], [14.5, 7, false]]) auto(x, 0, zz, quer, farben[fi++ % farben.length]);
      const hyd = M({ color: 0xd8262a, roughness: 0.5 });
      for (const [x, zz] of [[-3.4, -30], [3.4, 20], [20, -3.4], [-25, 3.4], [-16.4, 14], [16.4, -20]]) { saeule(x, zz, 0.16, 0, 0.75, hyd, 'stein'); deko(new THREE.SphereGeometry(0.16, 8, 6), hyd, x, 0.78, zz, false); }
      // ===== 🐦 Tauben (fliegen Kreise über der Stadt) =====
      const grau = M({ color: 0x8a8f9a, roughness: 0.8 }), dunkel = M({ color: 0x5a5f6a, roughness: 0.8 });
      for (let k = 0; k < 14; k++) {
        const t = new THREE.Group();
        const kp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), grau); kp.scale.set(0.8, 0.8, 1.4); t.add(kp);
        const ko = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), dunkel); ko.position.set(0, 0.08, 0.22); t.add(ko);
        const fl = [];
        for (const s of [-1, 1]) { const p = new THREE.Group(); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.2), grau); f.material.side = THREE.DoubleSide; f.rotation.x = -Math.PI / 2; f.position.x = s * 0.22; p.add(f); t.add(p); fl.push([p, s]); }
        w.gruppe.add(t);
        stadt.tauben.push({ g: t, fl, mx: (z() - 0.5) * 60, mz: (z() - 0.5) * 60, r: 6 + z() * 14, y: 20 + z() * 16, w: z() * 6.28, v: 0.25 + z() * 0.25 });
      }
    },
    spawn(i, n) { const wk = i / n * Math.PI * 2 + 0.3; return [Math.cos(wk) * 7, PARK_OBEN + 1, Math.sin(wk) * 7]; },
    wander() { return new THREE.Vector3((Math.random() - 0.5) * 88, 0, (Math.random() - 0.5) * 88); },
    menuKamera: kreisen(36, 26, 10),
    update(dt, zeit, nacht) {
      const hell = nacht ? 1.0 : 0.3;
      for (const m of stadt.fensterMats) m.emissiveIntensity = hell;
      for (const n of stadt.neon) n.m.emissiveIntensity = n.blink ? (Math.sin(zeit * 3) > 0.6 ? 2.5 : 0.1) : (n.flacker && Math.sin(zeit * 17 + n.flacker) > 0.85 ? 0.1 : (nacht ? 1.3 : 0.75));
      for (const t of stadt.tauben) {
        t.w += dt * t.v;
        t.g.position.set(t.mx + Math.cos(t.w) * t.r, t.y + Math.sin(t.w * 3) * 0.6, t.mz + Math.sin(t.w) * t.r);
        t.g.rotation.set(Math.cos(t.w * 3) * -0.12, -t.w, 0.28 + Math.sin(t.w * 2) * 0.12);
        const gleit = Math.max(0, Math.min(1, Math.sin(zeit * 0.8 + t.r) * 3)), s = Math.sin(zeit * 15 + t.r) * 0.8 * (1 - gleit) + 0.12 * gleit;   // flattern und zwischendurch gleiten
        for (const [p, sg] of t.fl) p.rotation.z = sg * s;
      }
      for (const [q, m] of stadt.waesche.entries()) { m.rotation.y = Math.sin(zeit * 2.5 + q) * 0.25 + Math.sin(zeit * 0.7 + q) * 0.15; m.rotation.x = Math.sin(zeit * 1.9 + q * 1.4) * 0.18 + 0.08; }   // 👕 Wäsche flattert
    },
    klang(s) {
      if (Math.random() < 0.5) { s.ton(330, 0.3, 0.03, 'square'); s.ton(415, 0.3, 0.025, 'square'); }   // 🚗 Hupe
      else { s.ton(380, 0.25, 0.04, 'sine', 300); s.ton(360, 0.3, 0.035, 'sine', 280, 0.3); }          // 🐦 Gurr-gurr
    },
  };
  // 🧰 Sachen auf dem Dach: Wassertank, Klimakästen, Trampolin, Antenne, Wäscheleine, Dachgarten, Schornstein
  function dachKram(x0, z0, x1, z1, y, anzahl) {
    const S = stadtMat(), z = zufall(Math.round(x0 * 13 + z0 * 7 + y * 3));
    const ecken = [[x0 + 1.8, z0 + 1.8], [x1 - 1.8, z0 + 1.8], [x0 + 1.8, z1 - 1.8], [x1 - 1.8, z1 - 1.8]].sort(() => z() - 0.5);
    for (let k = 0; k < Math.min(anzahl, ecken.length); k++) {
      const [x, zz] = ecken[k], r = z();
      if (r < 0.2) {   // 🛢️ Wassertank auf Stelzen (zum Hochklettern)
        for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) kiste(x + a - 0.08, y, zz + b - 0.08, x + a + 0.08, y + 1.6, zz + b + 0.08, S.metall, 'stein');
        saeule(x, zz, 1.15, y + 1.6, y + 4.2, S.tank, 'holz');
        deko(new THREE.ConeGeometry(1.25, 0.8, 18), S.tank, x, y + 4.6, zz);
      } else if (r < 0.4) {   // ❄️ Klimakästen
        kiste(x - 0.7, y, zz - 0.5, x + 0.7, y + 0.9, zz + 0.5, S.blech, 'stein');
        deko(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 14), S.metall, x, y + 0.92, zz, false);
        if (z() < 0.6) kiste(x - 0.5, y + 0.9, zz - 0.4, x + 0.5, y + 1.6, zz + 0.4, S.blech, 'stein');
      } else if (r < 0.55) {   // 🤸 Trampolin
        kiste(x - 1.1, y, zz - 1.1, x + 1.1, y + 0.45, zz + 1.1, S.trampolin, 'pilz', { huepf: true });
      } else if (r < 0.68) {   // 📡 Antenne + Satellitenschüssel
        saeule(x, zz, 0.07, y, y + 5 + z() * 3, S.blech, 'stein');
        const sch = deko(new THREE.SphereGeometry(0.6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 3), S.blech, x + 0.9, y + 0.9, zz, false); sch.rotation.z = 1.1;
      } else if (r < 0.8) {   // 👕 Wäscheleine
        const d = Math.min(3.2, (x1 - x0) / 2 - 0.5);
        for (const s of [-1, 1]) saeule(x + s * d / 2, zz, 0.05, y, y + 1.9, S.metall, 'stein');
        deko(new THREE.CylinderGeometry(0.015, 0.015, d, 4), MAT.seil, x, y + 1.85, zz, false).rotation.z = Math.PI / 2;
        for (let q = 0; q < 4; q++) { const t = deko(new THREE.PlaneGeometry(0.45, 0.55), M({ color: [0xff6a8a, 0x6ab8ff, 0xffe14a, 0xffffff, 0x7ad87a][Math.floor(z() * 5)], side: THREE.DoubleSide }), x - d / 2 + (q + 0.5) * d / 4, y + 1.55, zz, false); stadt.waesche.push(t); }
      } else if (r < 0.9) {   // 🌱 Dachgarten (Hochbeet + Bäumchen)
        kiste(x - 1.3, y, zz - 0.7, x + 1.3, y + 0.5, zz + 0.7, MAT.holzBrett, 'holz');
        const e = deko(new THREE.BoxGeometry(2.4, 0.05, 1.2), S.erde, x, y + 0.5, zz, false); e.receiveShadow = true;
        saeule(x - 0.6, zz, 0.07, y + 0.5, y + 1.6, MAT.rinde, 'holz');
        deko(new THREE.SphereGeometry(0.6, 10, 8), MAT.blatt2, x - 0.6, y + 1.9, zz);
        for (let q = 0; q < 3; q++) deko(new THREE.SphereGeometry(0.2, 8, 6), MAT.blatt, x + 0.2 + q * 0.35, y + 0.65, zz + (q % 2 ? 0.3 : -0.3), false);
      } else {   // 🧱 Schornsteine
        kiste(x - 0.35, y, zz - 0.35, x + 0.35, y + 1.6, zz + 0.35, MAT.ziegel, 'stein');
        kiste(x + 0.6, y, zz - 0.3, x + 1.2, y + 1.2, zz + 0.3, MAT.ziegel, 'stein');
      }
    }
  }
  // 📢 Leuchtreklame auf dem Dach (eigene ausgedachte Läden)
  const REKLAME = [['🍌 BANANEN-BAR', '#ffe14a'], ['AFFEN-PIZZA', '#ff6a4a'], ['KLETTER-KINO', '#7ad8ff'], ['LIANEN-LIMO', '#9dff6a'], ['🐒 HANGEL-HOTEL', '#ff8ad8'], ['NUSS-NUDELN', '#ffb84a']];
  let reklameNr = 0;
  function reklame(x, y, zz) {
    const S = stadtMat(), [text, farbe] = REKLAME[reklameNr++ % REKLAME.length];
    const ry = Math.round(Math.atan2(-x, -zz) / (Math.PI / 2)) * (Math.PI / 2);   // zur Stadtmitte gedreht
    const quer = Math.abs(Math.sin(ry)) < 0.5;
    for (const s of [-2.2, 2.2]) { const [px, pz] = quer ? [x + s, zz] : [x, zz + s]; kiste(px - 0.1, y, pz - 0.1, px + 0.1, y + 2.2, pz + 0.1, S.metall, 'stein'); }
    const { t } = schildTex([text], farbe, '#1a1426', 512, 160);
    const mat = M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.75, roughness: 0.6, side: THREE.DoubleSide });
    const sch = deko(new THREE.PlaneGeometry(5.2, 1.6), mat, x, y + 2.9, zz, false); sch.rotation.y = ry;
    stadt.neon.push({ m: mat, flacker: reklameNr % 3 === 0 ? reklameNr * 1.7 : 0 });
  }

  // =====================================================================
  //  🎡 FREIZEITPARK: Riesenrad, Karussell, Achterbahn, Freifall-Turm,
  //  Autoscooter, Zirkuszelt, Irrgarten, Hüpfburgen, Buden
  //  Vieles BEWEGT sich – wer draufsteht, fährt mit!
  // =====================================================================
  const FP = { fahne: null, schiff: null, boote: [], geister: [], platten: [], gondeln: [], pferde: [], turm: [], scooter: [], ballons: [], birnen: [], rad: null, karuDeko: null, karuDreh: { x: 0, z: 0, w: 0 }, karuAlt: null, wagen: null, wagenDeko: null, bahnTab: null, bahnDauer: 1 };
  // Bewegliche Plattform: Kollision + Mesh fahren zusammen, c.bew merkt sich, wie weit sie sich bewegt hat
  const plattform = (bx, by, bz, mat, art = 'holz', extra = {}) => {
    const m = deko(new THREE.BoxGeometry(1, 1, 1), mat, 0, -50, 0); m.userData.art = art; w.fassbar.push(m);
    const c = { typ: 'box', x0: 0, y0: -60, z0: 0, x1: 0, y1: -59, z1: 0, bew: { x: 0, y: 0, z: 0 }, ...extra };
    w.koll.push(c);
    const p = { m, c, bx, by, bz, da: false,
      setzen(x, y, z, nbx = p.bx, nbz = p.bz) {
        const b = c.bew;
        if (p.da) { b.x = x - m.position.x; b.y = y - m.position.y; b.z = z - m.position.z; if (Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.z) > 3) b.x = b.y = b.z = 0; }
        p.da = true; p.bx = nbx; p.bz = nbz;
        m.position.set(x, y, z); m.scale.set(nbx * 2, by * 2, nbz * 2);
        c.x0 = x - nbx; c.x1 = x + nbx; c.y0 = y - by; c.y1 = y + by; c.z0 = z - nbz; c.z1 = z + nbz;
      } };
    FP.platten.push(p);
    return p;
  };
  let PM = null;
  const parkMat = () => {
    if (PM) return PM;
    const streifen = (a, b, n = 8, quer = false) => malTextur(128, (g, gr) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; if (quer) g.fillRect(0, i * gr / n, gr, gr / n); else g.fillRect(i * gr / n, 0, gr / n, gr); } });
    const farbe = (c, o = {}) => M({ color: c, roughness: 0.5, ...o });
    PM = {
      gras: M({ map: malTextur(256, (g, n, z) => { g.fillStyle = '#5fae45'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#6cbf50', '#4f9a3a', '#78c85a', '#56a33f'], 500, 2, 9); }), roughness: 1 }),
      pflaster: M({ map: malTextur(128, (g, n, z) => { g.fillStyle = '#d8b89a'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 16) for (let x = (y / 16) % 2 * 8; x < n; x += 16) { g.fillStyle = ['#cfa98a', '#e2c4a8', '#c89e80'][Math.floor(z() * 3)]; g.fillRect(x + 1, y + 1, 14, 14); } }), roughness: 0.9 }),
      hecke: M({ map: malTextur(128, (g, n, z) => { g.fillStyle = '#2f6a2a'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#3f8a35', '#24561f', '#4a9a3c', '#356f2c'], 600, 2, 6); }), roughness: 1 }),
      zelt: M({ map: streifen('#e23b3b', '#fff6e8', 16), roughness: 0.8, side: THREE.DoubleSide }),
      zeltDach: M({ map: streifen('#e23b3b', '#fff6e8', 16), roughness: 0.8, side: THREE.DoubleSide }),
      karuDach: M({ map: streifen('#3a7bd5', '#ffe14a', 16), roughness: 0.7, side: THREE.DoubleSide }),
      markisen: [['#ff5ab4', '#ffffff'], ['#3a7bd5', '#ffffff'], ['#ffb02a', '#fff2d8'], ['#3fae5a', '#ffffff'], ['#a85aff', '#fff'], ['#e23b3b', '#ffe14a']].map(([a, b]) => M({ map: streifen(a, b, 8), roughness: 0.7 })),
      weiss: farbe(0xf4f4f0), rot: farbe(0xe23b3b), blau: farbe(0x3a7bd5), gelb: farbe(0xffd23f), gruen: farbe(0x3fae5a), lila: farbe(0xa85aff), pink: farbe(0xff5ab4), orange: farbe(0xff8a2a),
      gold: M({ color: 0xffc83a, metalness: 0.8, roughness: 0.3 }),
      stahl: M({ color: 0xd8dde4, metalness: 0.5, roughness: 0.35 }), dunkel: M({ color: 0x2c2d33, metalness: 0.4, roughness: 0.5 }),
      bahn: M({ color: 0xe23b3b, metalness: 0.3, roughness: 0.45 }), stuetze: M({ color: 0xf4f4f0, metalness: 0.3, roughness: 0.5 }),
      boden: M({ color: 0x4a4e58, metalness: 0.4, roughness: 0.4 }),
      birne: [0xffe14a, 0xff5ab4, 0x6fd3ff, 0x9dff6a].map(c => M({ color: c, emissive: c, emissiveIntensity: 0.8 })),
      huepf: [0xff5ab4, 0x3a7bd5, 0xffd23f, 0x3fae5a, 0xff8a2a, 0xa85aff].map(c => M({ color: c, roughness: 0.35 })),
    };
    fotoMerken({ wiese: [PM.gras], pflaster: [PM.pflaster], laub: [PM.hecke], riffel: [PM.boden] });
    return PM;
  };
  // 🎢 Achterbahn-Strecke: Rechteck im Osten, 120 m lang
  const BAHN_H = [[0, 2.2], [30, 16], [58, 16], [70, 4], [78, 10], [88, 3], [95, 6], [102, 2.2], [120, 2.2]];
  const bahnH = s => { s = ((s % 120) + 120) % 120; for (let i = 0; i < BAHN_H.length - 1; i++) { const [a, ha] = BAHN_H[i], [b, hb] = BAHN_H[i + 1]; if (s <= b) { const t = (s - a) / (b - a), k = t * t * (3 - 2 * t); return ha + (hb - ha) * k; } } return 2.2; };
  const bahnP = s => { s = ((s % 120) + 120) % 120; if (s < 42) return [24, 20 - s, 0]; if (s < 60) return [24 + (s - 42), -22, 1]; if (s < 102) return [42, -22 + (s - 60), 0]; return [42 - (s - 102), 20, 1]; };
  const RR = { x: 0, y: 13.9, z: -36, r: 11, n: 12, om: Math.PI * 2 / 70 };
  const TURM = { x: -38, z: -38 };
  const SCOOT = { x: 33, z: -1, rx: 4, rz: 9.5 };
  const parkZeit = () => (Date.now() / 1000) % 100000;   // gleiche Zeit bei allen Spielern (online)
  const freizeitpark = {
    id: 'freizeitpark', name: '🎡 Freizeitpark', rand: 64,
    stimmung: { himmel: 0x8fd4ff, nebel: 0xcfeaff, near: 40, far: 140, hemi: 0xf4fbff, boden: 0x4a7a30, hemiI: 1.1, sonne: 2.1, sonneFarbe: 0xfff4dc },
    bauen() {
      const P = parkMat(), z = zufall(808);
      for (const k of ['platten', 'gondeln', 'pferde', 'turm', 'scooter', 'ballons', 'birnen', 'boote', 'geister']) FP[k].length = 0;
      FP.schiff = null;
      FP.karuAlt = null;
      boden(P.gras, 'gras', 200, 60);
      // 🌳 Hecke rundherum
      kiste(-67, 0, -67, -64, 6, 67, P.hecke, 'gras'); kiste(64, 0, -67, 67, 6, 67, P.hecke, 'gras');
      kiste(-64, 0, -67, 64, 6, -64, P.hecke, 'gras'); kiste(-64, 0, 64, 64, 6, 67, P.hecke, 'gras');
      // 🟫 Wege
      const uvMal = (geo, fx, fz) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * fx, uv.getY(i) * fz); return geo; };
      const weg = (x0, z0, x1, z1) => { const d = deko(uvMal(new THREE.PlaneGeometry(x1 - x0, z1 - z0), (x1 - x0) / 2, (z1 - z0) / 2), P.pflaster, (x0 + x1) / 2, 0.012, (z0 + z1) / 2, false); d.rotation.x = -Math.PI / 2; };
      weg(-2.5, 12, 2.5, 47); weg(-2.5, -27, 2.5, -12); weg(12, -2.5, 23, 2.5); weg(-22, -2.5, -12, 2.5); weg(-12, 21, 12, 25);
      const ring = deko(uvMal(new THREE.RingGeometry(8.5, 12.5, 48), 12, 12), P.pflaster, 0, 0.011, 0, false); ring.rotation.x = -Math.PI / 2;

      // ===== 🎠 KARUSSELL in der Mitte (dreht sich!) =====
      const D = FP.karuDreh;
      saeule(0, 0, 0.6, 0, 7.4, P.gold, 'stein');
      saeule(0, 0, 7, 0, 0.5, P.weiss, 'holz', { dreh: D });                    // Drehteller
      for (const [r, y0, y1] of [[7.5, 4.6, 5.0], [5.6, 5.0, 5.7], [3.6, 5.7, 6.4], [1.6, 6.4, 7.1]]) w.koll.push({ typ: 'zyl', x: 0, z: 0, r, y0, y1, dreh: D });   // Dach in Stufen
      const kd = FP.karuDeko = new THREE.Group(); w.gruppe.add(kd);
      const dach = new THREE.Mesh(new THREE.ConeGeometry(7.7, 2.6, 24, 1, true), P.karuDach); dach.position.y = 6.1; dach.castShadow = true; kd.add(dach);
      const dachRand = new THREE.Mesh(new THREE.CylinderGeometry(7.7, 7.7, 0.5, 24, 1, true), P.karuDach); dachRand.position.y = 4.6; kd.add(dachRand);
      dach.userData.art = 'holz'; w.fassbar.push(dach);
      const unten = new THREE.Mesh(new THREE.CircleGeometry(7.7, 32), M({ map: P.karuDach.map, emissive: 0xfff2d0, emissiveIntensity: 0.25, roughness: 0.8 })); unten.rotation.x = Math.PI / 2; unten.position.y = 4.86; kd.add(unten);
      const spitze = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), P.gold); spitze.position.y = 7.6; kd.add(spitze);
      for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, b = new THREE.Mesh(LAMPE_GEO, P.birne[k % 4]); b.position.set(Math.cos(a) * 7.75, 4.4, Math.sin(a) * 7.75); b.scale.setScalar(0.7); kd.add(b); }
      const tel = new THREE.Mesh(new THREE.CylinderGeometry(6.95, 6.95, 0.08, 32), P.rot); tel.position.y = 0.52; kd.add(tel);
      // 🐴 Pferde auf Stangen (rauf und runter) – Sattel = Plattform
      const pferdFarben = [P.weiss, P.pink, P.gelb, P.blau, P.weiss, P.lila, P.orange, P.gruen];
      for (let k = 0; k < 8; k++) {
        const g = new THREE.Group(), fm = pferdFarben[k];
        const koerper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.7, 4, 10), fm); koerper.rotation.x = Math.PI / 2; g.add(koerper);
        const hals = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.4, 4, 8), fm); hals.position.set(0, 0.32, 0.5); hals.rotation.x = 0.6; g.add(hals);
        const kopf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.42), fm); kopf.position.set(0, 0.55, 0.72); g.add(kopf);
        const maehne = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.3), P.gold); maehne.position.set(0, 0.5, 0.45); maehne.rotation.x = 0.6; g.add(maehne);
        for (const [x, zz] of [[-0.15, 0.35], [0.15, 0.35], [-0.15, -0.35], [0.15, -0.35]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 6), fm); b.position.set(x, -0.4, zz); b.rotation.x = zz > 0 ? -0.5 : 0.5; g.add(b); }
        const sattel = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.45), P.rot); sattel.position.y = 0.3; g.add(sattel);
        const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5, 8), P.gold); stange.position.y = 0.6; g.add(stange);
        g.traverse(o => { o.castShadow = true; });
        w.gruppe.add(g);
        FP.pferde.push({ g, p: plattform(0.35, 0.12, 0.35, M({ visible: false }), 'holz'), k });
      }

      // ===== 🎡 RIESENRAD im Norden (dreht sich, Gondeln zum Mitfahren) =====
      for (const zz of [RR.z - 2.3, RR.z + 2.3]) {
        kiste(-0.35, 0, zz - 0.3, 0.35, RR.y + 0.4, zz + 0.3, P.weiss, 'stein');
        for (let y = 1; y < RR.y; y += 0.7) kiste(-0.65, y, zz - 0.12, 0.65, y + 0.08, zz + 0.12, P.weiss, 'stein');   // Sprossen
        for (const s of [-1, 1]) { const l = Math.hypot(7, RR.y), b = deko(new THREE.CylinderGeometry(0.18, 0.22, l, 8), P.weiss, s * 3.5, RR.y / 2, zz); b.rotation.z = s * Math.atan2(7, RR.y); }
      }
      deko(new THREE.CylinderGeometry(0.4, 0.4, 5.2, 12), P.stahl, 0, RR.y, RR.z).rotation.x = Math.PI / 2;
      const rad = FP.rad = new THREE.Group(); rad.position.set(0, RR.y, RR.z); w.gruppe.add(rad);
      for (const sz of [-1.1, 1.1]) {
        for (const [r, d] of [[RR.r, 0.16], [RR.r * 0.62, 0.1]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, d, 8, 64), P.weiss); t.position.z = sz; t.castShadow = true; rad.add(t); }
        for (let k = 0; k < RR.n * 2; k++) { const a = k / (RR.n * 2) * Math.PI * 2, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, RR.r, 6), P.weiss); sp.position.set(Math.cos(a) * RR.r / 2, Math.sin(a) * RR.r / 2, sz); sp.rotation.z = a - Math.PI / 2; rad.add(sp); }
      }
      for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, b = new THREE.Mesh(LAMPE_GEO, P.birne[k % 4]); b.position.set(Math.cos(a) * RR.r, Math.sin(a) * RR.r, 1.3); rad.add(b); }
      const nabe = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.6, 18), P.rot); nabe.rotation.x = Math.PI / 2; rad.add(nabe);
      const gFarben = [P.rot, P.blau, P.gelb, P.gruen, P.pink, P.lila, P.orange];
      for (let k = 0; k < RR.n; k++) {
        const g = new THREE.Group(), fm = gFarben[k % gFarben.length];
        const dachG = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.3, 0.5, 12), fm); dachG.position.y = 2.05; g.add(dachG);
        for (const [x, zz] of [[-1.0, -0.8], [1.0, -0.8], [-1.0, 0.8], [1.0, 0.8]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6), P.stahl); st.position.set(x, 1.0, zz); g.add(st); }
        for (const zz of [-0.85, 0.85]) { const w2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.08), fm); w2.position.set(0, 0.35, zz); g.add(w2); }
        const haken = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), P.stahl); haken.position.y = 2.4; g.add(haken);
        g.traverse(o => { o.castShadow = true; });
        w.gruppe.add(g);
        FP.gondeln.push({ g, p: plattform(1.1, 0.1, 0.9, fm, 'holz'), k });
      }

      // ===== 🗼 FREIFALL-TURM im Nordwesten (hoch … und RUNTER!) =====
      kiste(TURM.x - 1.2, 0, TURM.z - 1.2, TURM.x + 1.2, 28, TURM.z + 1.2, P.weiss, 'stein');
      kiste(TURM.x - 1.6, 28, TURM.z - 1.6, TURM.x + 1.6, 29, TURM.z + 1.6, P.rot, 'stein');
      for (let y = 2; y < 27; y += 3) { const r = deko(new THREE.TorusGeometry(1.75, 0.06, 6, 24), P.rot, TURM.x, y, TURM.z, false); r.rotation.x = Math.PI / 2; }
      const tl = deko(new THREE.SphereGeometry(0.3, 10, 8), M({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 2 }), TURM.x, 29.4, TURM.z, false); FP.birnen.push(tl.material);
      for (const [dx, dz, bx, bz] of [[0, -1.85, 1.85, 0.6], [0, 1.85, 1.85, 0.6], [-1.85, 0, 0.6, 1.2], [1.85, 0, 0.6, 1.2]]) FP.turm.push({ dx, dz, p: plattform(bx, 0.15, bz, P.gelb, 'stein') });
      kiste(TURM.x - 3.5, 0, TURM.z - 3.5, TURM.x + 3.5, 0.2, TURM.z + 3.5, P.pflaster, 'stein');

      // ===== 🎢 ACHTERBAHN im Osten (der Wagen fährt – spring auf!) =====
      for (let s = 0.5; s < 120; s += 1) {
        const [x, zz, d] = bahnP(s), h = bahnH(s);
        const dk = Math.max(0.35, Math.abs(bahnH(s + 0.5) - bahnH(s - 0.5)) * 1.15 + 0.2);   // dicker, wo es steil ist (keine Lücken)
        if (d === 0) kiste(x - 0.7, h - dk, zz - 0.52, x + 0.7, h, zz + 0.52, P.bahn, 'stein'); else kiste(x - 0.52, h - dk, zz - 0.7, x + 0.52, h, zz + 0.7, P.bahn, 'stein');
        if (Math.round(s - 0.5) % 3 === 0 && h > 1.2) for (const q of [-0.6, 0.6]) saeule(d === 0 ? x + q : x, d === 0 ? zz : zz + q, 0.07, 0, h - 0.25, P.stuetze, 'stein');
      }
      // Bahnhof am Südende
      kiste(28, 0, 20.8, 38, 1.9, 23, P.pflaster, 'stein');
      for (let k = 0; k < 4; k++) kiste(38 + k * 0.7, 0, 20.8, 38.7 + k * 0.7, 1.9 - (k + 1) * 0.45, 23, P.pflaster, 'stein');
      kiste(28, 4.2, 20.6, 38, 4.4, 23.2, P.markisen[5], 'pilz', { huepf: true });
      for (const x of [28.3, 37.7]) saeule(x, 22.6, 0.1, 1.9, 4.2, P.stahl, 'stein');
      // Fahrplan: der Wagen fährt immer gleich (für alle Spieler gleich)
      const tab = []; let s = 105, t = 0;
      while (s < 225) { const ss = s % 120; const v = ss < 30 ? 2.8 : ss >= 102 ? 3.2 : Math.min(15, 3 + Math.sqrt(Math.max(0, 2 * 9.8 * (16.5 - bahnH(ss)))) * 0.75); s += v * 0.05; t += 0.05; tab.push(s); }
      FP.bahnTab = tab; FP.bahnDauer = t + 4;
      const wg = FP.wagenDeko = new THREE.Group(); w.gruppe.add(wg);
      const wk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 1.8), P.gelb); wk.position.y = 0.05; wg.add(wk);
      const nase = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), P.gelb); nase.scale.set(1, 0.6, 0.7); nase.position.set(0, 0.05, -0.9); wg.add(nase);
      for (const zz of [-0.4, 0.45]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 0.12), P.rot); l.position.set(0, 0.35, zz); wg.add(l); }
      for (const zz of [-0.6, 0.6]) for (const x of [-0.6, 0.6]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10), P.dunkel); r.rotation.z = Math.PI / 2; r.position.set(x, -0.2, zz); wg.add(r); }
      wg.traverse(o => { o.castShadow = true; });
      FP.wagen = plattform(0.55, 0.2, 0.9, M({ visible: false }), 'stein');

      // ===== 🚗 AUTOSCOOTER in der Mitte der Achterbahn =====
      for (const x of [27, 33, 39]) for (const zz of [-14, -1, 12]) if (x !== 33 || zz !== -1) saeule(x, zz, 0.18, 0, 5, P.stahl, 'stein');
      kiste(26.6, 5, -14.4, 39.4, 5.3, 12.4, P.markisen[1], 'stein');
      const sb = deko(new THREE.PlaneGeometry(12, 26), P.boden, 33, 0.015, -1, false); sb.rotation.x = -Math.PI / 2;
      for (const [a, b, c, d] of [[27.3, -13.7, 32, -13.4], [34, -13.7, 38.7, -13.4], [27.3, 11.4, 32, 11.7], [34, 11.4, 38.7, 11.7], [27.3, -13.4, 27.6, 11.4], [38.4, -13.4, 38.7, 11.4]]) kiste(a, 0, b, c, 0.45, d, P.gelb, 'stein');
      const sFarben = [P.rot, P.blau, P.gruen, P.pink, P.orange];
      for (let k = 0; k < 5; k++) {
        const g = new THREE.Group(), fm = sFarben[k];
        const kb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.5), fm); kb.position.y = 0.2; g.add(kb);
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.12, 6, 16), P.dunkel); ring2.rotation.x = Math.PI / 2; ring2.scale.set(0.85, 1.05, 1); ring2.position.y = 0.05; g.add(ring2);
        const sitz = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.2), fm); sitz.position.set(0, 0.6, 0.5); g.add(sitz);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 6), P.stahl); st.position.set(0, 2.6, 0.55); g.add(st);
        g.traverse(o => { o.castShadow = true; });
        w.gruppe.add(g);
        FP.scooter.push({ g, p: plattform(0.65, 0.22, 0.65, M({ visible: false }), 'stein'), k });
      }

      // ===== 🎪 ZIRKUSZELT im Westen (mit Seiltanz und Netz) =====
      const ZX = -33, ZZ = 2, ZR = 10, offen = a => Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.32 || Math.abs(Math.atan2(Math.sin(a - Math.PI * 1.5), Math.cos(a - Math.PI * 1.5))) < 0.25;
      for (const [a0, a1] of [[Math.PI / 2 + 0.32, Math.PI * 1.5 - 0.25], [Math.PI * 1.5 + 0.25, Math.PI * 2.5 - 0.32]]) {
        const wz = deko(new THREE.CylinderGeometry(ZR, ZR, 6, 48, 1, true, a0, a1 - a0), P.zelt, ZX, 3, ZZ); wz.userData.art = 'holz'; w.fassbar.push(wz);
      }
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; if (offen(a)) continue; w.koll.push({ typ: 'zyl', x: ZX + Math.sin(a) * ZR, z: ZZ + Math.cos(a) * ZR, r: 0.85, y0: 0, y1: 6 }); }
      const zd = deko(new THREE.ConeGeometry(ZR + 0.6, 6, 48, 1, true), P.zeltDach, ZX, 9, ZZ); zd.material.side = THREE.DoubleSide;
      for (const dz of [-2.5, 2.5]) saeule(ZX, ZZ + dz, 0.2, 0, 13, P.stahl, 'stein');
      const fahne = deko(new THREE.PlaneGeometry(1.4, 0.8), MAT.fahne, ZX + 0.7, 12.4, ZZ - 2.5, false); FP.fahne = fahne;
      const zl = new THREE.PointLight(0xffe2b0, 30, 22, 1.2); zl.position.set(ZX, 7, ZZ); w.gruppe.add(zl);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const b = deko(LAMPE_GEO, P.birne[k % 4], ZX + Math.sin(a) * 9.6, 5.6, ZZ + Math.cos(a) * 9.6, false); b.scale.setScalar(0.8); }
      const manege = deko(new THREE.RingGeometry(3.6, 4.2, 40), P.rot, ZX, 0.02, ZZ, false); manege.rotation.x = -Math.PI / 2;
      kiste(ZX - 3, 0, ZZ - 1.6, ZX + 3, 0.6, ZZ + 1.6, P.blau, 'pilz', { huepf: true });   // Sprungnetz
      for (const dx of [-4.6, 4.6]) { saeule(ZX + dx, ZZ, 0.12, 0, 6.5, P.stahl, 'stein'); kiste(ZX + dx - 0.7, 6.5, ZZ - 0.7, ZX + dx + 0.7, 6.7, ZZ + 0.7, MAT.holzBrett, 'holz'); }
      kiste(ZX - 3.9, 6.55, ZZ - 0.06, ZX + 3.9, 6.62, ZZ + 0.06, P.stahl, 'stein');   // Hochseil zum Balancieren
      for (const dz of [-1, 1]) { const tr = deko(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), P.gold, ZX, 5.2, ZZ + dz * 3.5, false); tr.rotation.z = Math.PI / 2; }
      for (const s2 of [-1, 1]) for (let k = 0; k < 4; k++) kiste(ZX - 3.5, k * 0.6, ZZ + s2 * (6 + k * 0.7) - 0.4, ZX + 3.5, (k + 1) * 0.6, ZZ + s2 * (6 + k * 0.7) + 0.4, k % 2 ? P.rot : P.weiss, 'holz');   // Zuschauerbänke

      // ===== 🌿 IRRGARTEN im Südwesten =====
      const IX = -45, IZ = 24, IC = 2.75, IN = 8, iz = zufall(4711);
      const besucht = new Set(['0,0']), stapel = [[0, 0]], offenK = new Set();
      while (stapel.length) {
        const [i, j] = stapel[stapel.length - 1];
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < IN && b < IN && !besucht.has(`${a},${b}`));
        if (!nb.length) { stapel.pop(); continue; }
        const [a, b] = nb[Math.floor(iz() * nb.length)];
        besucht.add(`${a},${b}`); offenK.add(kKey(i, j, a, b)); stapel.push([a, b]);
      }
      for (let i = 0; i < IN; i++) for (let j = 0; j < IN; j++) { if (iz() < 0.12 && i < IN - 1) offenK.add(kKey(i, j, i + 1, j)); }
      const HH = 2.6, hd = 0.25;
      for (let i = 0; i <= IN; i++) for (let j = 0; j < IN; j++) {   // Wände quer zu x
        if (i > 0 && i < IN && offenK.has(kKey(i - 1, j, i, j))) continue;
        if (i === IN && j === 3) continue;   // Eingang Osten
        kiste(IX + i * IC - hd, 0, IZ + j * IC - hd, IX + i * IC + hd, HH, IZ + (j + 1) * IC + hd, P.hecke, 'gras');
      }
      for (let j = 0; j <= IN; j++) for (let i = 0; i < IN; i++) {   // Wände quer zu z
        if (j > 0 && j < IN && offenK.has(kKey(i, j - 1, i, j))) continue;
        if (j === 0 && i === 6) continue;   // Eingang Norden
        kiste(IX + i * IC - hd, 0, IZ + j * IC - hd, IX + (i + 1) * IC + hd, HH, IZ + j * IC + hd, P.hecke, 'gras');
      }
      const mx = IX + 4 * IC, mz = IZ + 4 * IC;   // goldene Bananen-Statue in der Mitte
      saeule(mx, mz, 0.5, 0, 0.8, P.weiss, 'stein');
      const ban = deko(new THREE.TorusGeometry(0.5, 0.15, 8, 16, Math.PI * 0.9), P.gold, mx, 1.4, mz); ban.rotation.z = 0.3;

      // ===== 🏰 HÜPFBURGEN + Trampoline im Südosten =====
      kiste(25, 0, 29, 34, 1.0, 38, P.huepf[0], 'pilz', { huepf: true });
      for (const [a, b, c, d] of [[25, 29, 34, 29.8], [25, 29.8, 25.8, 38], [33.2, 29.8, 34, 38]]) kiste(a, 1.0, b, c, 2.6, d, P.huepf[1], 'pilz');
      for (const [x, zz] of [[25.6, 29.6], [33.4, 29.6], [25.6, 37.4], [33.4, 37.4]]) { saeule(x, zz, 0.75, 0, 3.8, P.huepf[2], 'pilz'); deko(new THREE.ConeGeometry(0.85, 1.2, 12), P.huepf[0], x, 4.4, zz); }
      for (const [y0, y1, x0] of [[0, 1.2, 36], [1.2, 2.6, 38.5], [2.6, 4.0, 41]]) kiste(x0, y0, 29, 44, y1, 37, P.huepf[(x0 | 0) % 6], 'pilz', { huepf: y1 === 4.0 });
      for (const [x, zz, c] of [[27, 42, 3], [31.5, 43, 4], [36, 42, 5], [40.5, 43, 1]]) { saeule(x, zz, 1.4, 0, 0.6, P.huepf[c], 'pilz', { huepf: true }); }

      // ===== 🔔 HAU DEN LUKAS im Nordosten =====
      kiste(37.6, 0, -38.4, 38.4, 10, -37.6, P.weiss, 'stein');
      for (let y = 1; y < 10; y += 1) deko(new THREE.BoxGeometry(0.85, 0.08, 0.05), y > 7 ? P.rot : y > 4 ? P.gelb : P.gruen, 38, y, -37.56, false);
      deko(new THREE.SphereGeometry(0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), P.gold, 38, 10.1, -38).rotation.x = Math.PI;
      kiste(37, 0, -37.4, 39, 0.4, -36.2, P.rot, 'pilz', { huepf: true });

      // ===== 🏛️ EINGANG im Süden + 🍭 Buden am Weg =====
      for (const s2 of [-1, 1]) { kiste(s2 * 6 - 1.5, 0, 44, s2 * 6 + 1.5, 9, 47, P.rot, 'stein'); deko(new THREE.ConeGeometry(2.3, 2.5, 4), P.blau, s2 * 6, 10.25, 45.5).rotation.y = Math.PI / 4; }
      kiste(-4.5, 7, 44.6, 4.5, 8.6, 46.4, P.gelb, 'stein');
      const tor = schildTex(['🐒 AFFEN-LAND 🎡'], '#ff5ab4', '#ffe14a', 1024, 192);
      deko(new THREE.PlaneGeometry(8.6, 1.5), M({ map: tor.t, emissive: 0xffffff, emissiveMap: tor.t, emissiveIntensity: 0.35 }), 0, 7.8, 44.58, false).rotation.y = Math.PI;
      const BUDEN = [['🍭 ZUCKERWATTE', '#ff5ab4'], ['🍌 BANANEN-EIS', '#ffe14a'], ['🎟️ LOSBUDE', '#6fd3ff'], ['🥫 DOSENWERFEN', '#ff8a2a'], ['🍿 POPCORN', '#fff4d8'], ['🦆 ENTENANGELN', '#9dff6a']];
      BUDEN.forEach(([name, farbe], k) => {
        const s2 = k % 2 ? 1 : -1, x = s2 * 7, zz = 28 + Math.floor(k / 2) * 6;
        kiste(x - 2, 0, zz - 1.6, x + 2, 1.1, zz + 1.6, MAT.holzwand, 'holz');   // Theke
        for (const [a, b] of [[-1.9, -1.5], [1.9, -1.5], [-1.9, 1.5], [1.9, 1.5]]) saeule(x + a, zz + b, 0.08, 1.1, 3, P.weiss, 'stein');
        kiste(x - 2.3, 3, zz - 1.9, x + 2.3, 3.3, zz + 1.9, P.markisen[k], 'pilz', { huepf: true });
        const { t } = schildTex([name], farbe, '#2a1a40', 512, 128);
        const sch = deko(new THREE.PlaneGeometry(4, 1), M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 }), x - s2 * 2.06, 2.1, zz, false); sch.rotation.y = -s2 * Math.PI / 2;
        // 🎈 Luftballons
        for (let q = 0; q < 4; q++) {
          const bm = M({ color: [0xff3a5a, 0x3a9aff, 0xffd23f, 0x5ad86a, 0xd05aff][(k + q) % 5], roughness: 0.25 });
          const bx = x + s2 * 1.4 + (q - 1.5) * 0.3, by = 4 + (q % 2) * 0.5, bz = zz + (q - 1.5) * 0.35;
          const ball = deko(new THREE.SphereGeometry(0.32, 12, 10), bm, bx, by, bz, false); ball.scale.y = 1.2;
          const schnur = deko(new THREE.CylinderGeometry(0.008, 0.008, by - 1.1, 4), MAT.seil, bx, (by + 1.1) / 2, bz, false);
          FP.ballons.push({ m: ball, y: by, w: k * 2 + q });
          schnur.userData.ballon = true;
        }
      });
      // 💡 Laternen am Weg + Bänke + Bäume
      for (const zz of [16, 24, 32, 40]) for (const s2 of [-3.2, 3.2]) { saeule(s2, zz, 0.08, 0, 4, P.dunkel, 'stein'); const b = deko(LAMPE_GEO, P.birne[(zz / 8) % 4], s2, 4.15, zz, false); b.scale.setScalar(1.4); }
      for (const [x, zz, quer] of [[4, 14, false], [-4, 14, false], [14, 4, true], [-14, -4, true], [4, -18, false]]) { const [bx, bz] = quer ? [0.9, 0.3] : [0.3, 0.9]; kiste(x - bx, 0.4, zz - bz, x + bx, 0.5, zz + bz, MAT.holzBrett, 'holz'); for (const q of [-1, 1]) kiste(x + (quer ? q * 0.7 : 0) - 0.06, 0, zz + (quer ? 0 : q * 0.7) - 0.06, x + (quer ? q * 0.7 : 0) + 0.06, 0.4, zz + (quer ? 0 : q * 0.7) + 0.06, P.dunkel, 'stein'); }
      parkMehr(P);   // 🌍 neue Bereiche außen + Häuser + Trennwände
      const W = PARK_WASSER, imWasser = (x, zz, r = 0) => x > W.x0 - r && x < W.x1 + r && zz > W.z0 - r && zz < W.z1 + r;
      const bz2 = zufall(33);
      for (let k = 0; k < 110; k++) {
        const x = (bz2() - 0.5) * 122, zz = (bz2() - 0.5) * 122;
        if (imWasser(x, zz, 2.5) || (x < -49 && Math.abs(zz) < 13) || (x > 54.5 && x < 58.5) || belegt(x, zz, 2.5) || Math.hypot(x, zz) < 14 || (Math.abs(x) < 4 && zz > 10) || (x > 20 && x < 46 && zz > -26 && zz < 24) || (Math.abs(x) < 14 && zz < -24 && zz > -42)) continue;
        const h = 4 + bz2() * 3;
        saeule(x, zz, 0.22, 0, h, MAT.rinde, 'holz');
        deko(new THREE.SphereGeometry(1.6 + bz2(), 10, 8), bz2() < 0.5 ? MAT.blatt : MAT.blatt2, x, h + 0.6, zz);
      }
      // 🌸 Blumen + Gras-Büschel
      streuen(900, new THREE.ConeGeometry(0.07, 0.4, 3), MAT.gras2, z => { const x = (z() - 0.5) * 126, zz = (z() - 0.5) * 126; return imWasser(x, zz) || belegt(x, zz, 0.3) || Math.hypot(x, zz) < 13 || (Math.abs(x) < 3 && zz > 11) ? null : [x, 0.15, zz, 0.8 + z() * 0.8]; });
      for (const farbe of [0xff5a8a, 0xffd23f, 0xb07aff]) streuen(160, new THREE.SphereGeometry(0.09, 6, 4), M({ color: farbe, emissive: farbe, emissiveIntensity: 0.15 }), z => { const x = (z() - 0.5) * 126, zz = (z() - 0.5) * 126; return imWasser(x, zz) || belegt(x, zz, 0.3) || Math.hypot(x, zz) < 13 ? null : [x, 0.22, zz, 1]; });
      this.update(0, 0, false);   // alles Bewegliche an den Start
    },
    spawn(i, n) { const wk = i / n * Math.PI * 2 + 0.3; return [Math.cos(wk) * 10.5, 1, Math.sin(wk) * 10.5]; },
    wander() { return new THREE.Vector3((Math.random() - 0.5) * 120, 0, (Math.random() - 0.5) * 120); },
    wasser: p => { const W = PARK_WASSER, [a, b, c, d] = W.insel; return p.y < 0.9 && p.x > W.x0 && p.x < W.x1 && p.z > W.z0 && p.z < W.z1 && !(p.x > a && p.x < c && p.z > b && p.z < d); },
    menuKamera(t, k) { k.position.set(Math.cos(t) * 48, 22, Math.sin(t) * 48); k.lookAt(0, 6, -6); },
    update(dt, zeit, nacht) {
      const T = parkZeit();
      // 🎠 Karussell
      const ka = T * 0.5;
      FP.karuDreh.w = FP.karuAlt === null ? 0 : ka - FP.karuAlt;
      if (Math.abs(FP.karuDreh.w) > 1) FP.karuDreh.w = 0;
      FP.karuAlt = ka;
      if (FP.karuDeko) FP.karuDeko.rotation.y = -ka;
      for (const pf of FP.pferde) {
        const a = ka + pf.k / 8 * Math.PI * 2, r = pf.k % 2 ? 5.2 : 3.6, x = Math.cos(a) * r, zz = Math.sin(a) * r, y = 1.5 + Math.sin(T * 2.2 + pf.k * 1.3) * 0.35;
        pf.g.position.set(x, y, zz); pf.g.rotation.y = -a + Math.PI; pf.g.rotation.x = Math.cos(T * 2.2 + pf.k * 1.3) * 0.12;   // schaut in Fahrtrichtung
        pf.p.setzen(x, y + 0.3, zz);
      }
      // 🎡 Riesenrad
      const rw = T * RR.om;
      if (FP.rad) FP.rad.rotation.z = rw;
      for (const gd of FP.gondeln) {
        const a = rw + gd.k / RR.n * Math.PI * 2, x = RR.x + Math.cos(a) * RR.r, y = RR.y + Math.sin(a) * RR.r - 2.6;
        gd.g.position.set(x, y, RR.z); gd.g.rotation.z = Math.sin(T * 1.3 + gd.k) * 0.06 + Math.cos(a) * 0.05;
        gd.p.setzen(x, y, RR.z);
      }
      // 🗼 Freifall-Turm: 4 s unten, 8 s hoch, 2 s oben, 1,2 s RUNTER
      const tt = T % 16;
      let ty = 0.45;
      if (tt >= 4 && tt < 12) { const q = (tt - 4) / 8; ty = 0.45 + (q * q * (3 - 2 * q)) * 24.5; }
      else if (tt >= 12 && tt < 14) ty = 24.95;
      else if (tt >= 14 && tt < 15.2) { const q = (tt - 14) / 1.2; ty = 24.95 - q * q * 24.5; }
      for (const r of FP.turm) r.p.setzen(TURM.x + r.dx, ty, TURM.z + r.dz);
      // 🎢 Achterbahn-Wagen
      if (FP.bahnTab) {
        const bt = T % FP.bahnDauer, i = Math.min(FP.bahnTab.length - 1, Math.floor(bt / 0.05)), s = FP.bahnTab[i] % 120;
        const [x, zz, d] = bahnP(s), y = bahnH(s) + 0.2, [x2, z2] = bahnP(s + 0.5), y2 = bahnH(s + 0.5) + 0.2;
        FP.wagenDeko.position.set(x, y + 0.25, zz);
        FP.wagenDeko.rotation.set(0, 0, 0); FP.wagenDeko.rotation.y = Math.atan2(x - x2, zz - z2); FP.wagenDeko.rotateX(Math.atan2(y2 - y, 0.5));
        if (d === 0) FP.wagen.setzen(x, y, zz, 0.55, 0.9); else FP.wagen.setzen(x, y, zz, 0.9, 0.55);
      }
      // 🚗 Autoscooter
      for (const sc of FP.scooter) {
        const a = T * 0.35 + sc.k / 5 * Math.PI * 2, x = SCOOT.x + Math.cos(a) * SCOOT.rx, zz = SCOOT.z + Math.sin(a) * SCOOT.rz;
        sc.g.position.set(x, 0.12, zz); sc.g.rotation.y = Math.atan2(-Math.sin(a) * SCOOT.rx, Math.cos(a) * SCOOT.rz) + Math.PI;
        sc.p.setzen(x, 0.34, zz);
      }
      // 🎈 Ballons wackeln, 💡 Lichter
      for (const b of FP.ballons) { b.m.position.y = b.y + Math.sin(T * 1.5 + b.w) * 0.12; b.m.rotation.z = Math.sin(T * 1.1 + b.w) * 0.14; b.m.rotation.x = Math.sin(T * 0.8 + b.w * 2) * 0.1; }
      const PMm = parkMat();
      for (const [k, m] of PMm.birne.entries()) m.emissiveIntensity = (nacht ? 1.8 : 0.8) * (0.6 + 0.4 * (Math.sin(T * 4 + k * 1.6) > 0 ? 1 : 0));
      for (const m of FP.birnen) m.emissiveIntensity = Math.sin(T * 3) > 0.5 ? 2.5 : 0.2;
      if (FP.fahne) FP.fahne.rotation.y = Math.sin(T * 3) * 0.3;
      // 🛶 Boote um den Splash-Berg
      for (const b of FP.boote) {
        const a = T * 0.22 + b.k / 4 * Math.PI * 2, x = Math.cos(a) * 18, zz = PARK_WASSER.mz + Math.sin(a) * 4.6;
        b.g.position.set(x, 0.42 + Math.sin(T * 2 + b.k) * 0.05, zz); b.g.rotation.y = Math.atan2(-Math.sin(a) * 18, Math.cos(a) * 4.6) + Math.PI; b.g.rotation.x = Math.sin(T * 1.7 + b.k) * 0.05; b.g.rotation.z = Math.sin(T * 1.2 + b.k * 2) * 0.06;
        b.p.setzen(x, 0.45, zz);
      }
      // 🏴‍☠️ Piratenschiff schaukelt
      if (FP.schiff) {
        const s = FP.schiff, th = 0.85 * Math.sin(T * Math.PI * 2 / 7);
        s.g.rotation.x = -th;
        s.p.setzen(s.SX, s.SY - s.SL * Math.cos(th) + 0.05, s.SL * Math.sin(th));
      }
      // 👻 Geister schweben
      for (const g of FP.geister) { g.g.position.y = 1.8 + Math.sin(T * 1.7 + g.w) * 0.35; g.g.rotation.y = Math.sin(T * 0.6 + g.w) * 1.2; g.g.position.x = g.x + Math.sin(T * 0.9 + g.w) * 0.6; }
    },
    klang(s) {
      if (Math.random() < 0.5) { const f = [523, 659, 784, 1047][Math.floor(Math.random() * 4)]; s.ton(f, 0.18, 0.03, 'triangle'); s.ton(f * 1.25, 0.18, 0.025, 'triangle', null, 0.18); }   // 🎶 Drehorgel
      else s.rauschen(0.8, 1200, 0.6, 0.04);   // 🎢 Achterbahn rauscht vorbei
    },
  };

  // =====================================================================
  //  🎡 Freizeitpark-Erweiterung: Trennwände, Häuser in den Wiesen und
  //  neue Bereiche außen herum (Wildwasser, Wilder Westen, Piratenschiff,
  //  Spiegelkabinett, Bühne, Kletterwald, Goldmine)
  // =====================================================================
  const PARK_WASSER = { x0: -27, x1: 27, z0: -63, z1: -51.5, insel: [-7, -59.8, 7, -54.7], mz: -57.25 };
  function parkMehr(P) {
    const z = zufall(919);
    // ===== 🌳 Hecken (alte Parkgrenze) mit Durchgängen =====
    const heckeMitLuecken = (achse, fest, luecken) => {
      let a = -50.7;
      for (const [m, b] of [...luecken, [50.7, 0]].sort((p, q) => p[0] - q[0])) {
        const e = m - b / 2;
        if (e - a > 0.3) achse === 'x' ? kiste(a, 0, fest - 1.2, e, 4, fest + 1.2, P.hecke, 'gras') : kiste(fest - 1.2, 0, a, fest + 1.2, 4, e, P.hecke, 'gras');
        a = m + b / 2;
      }
    };
    heckeMitLuecken('x', -49.5, [[0, 7], [-30, 6], [30, 6]]);
    heckeMitLuecken('x', 49.5, [[0, 10], [-30, 6], [30, 6]]);
    heckeMitLuecken('z', -49.5, [[0, 6], [-30, 6], [30, 6]]);
    heckeMitLuecken('z', 49.5, [[0, 6], [-30, 6], [30, 6]]);
    // ===== 🪵 Bunte Holzzäune zwischen den Bereichen (mit Tor am Weg) =====
    const zaunMat = M({ map: malTextur(64, (g, n) => { for (let x = 0; x < n; x += 16) { g.fillStyle = ['#e23b3b', '#ffd23f', '#3a7bd5', '#3fae5a'][x / 16]; g.fillRect(x, 0, 14, n); g.fillStyle = '#00000030'; g.fillRect(x + 14, 0, 2, n); } }), roughness: 0.8 });
    const zaun = (achse, fest, a0, a1, tor) => {
      for (const [p, q] of [[a0, tor[0]], [tor[1], a1]]) if (q - p > 0.2) achse === 'x' ? kiste(p, 0, fest - 0.12, q, 2.3, fest + 0.12, zaunMat, 'holz') : kiste(fest - 0.12, 0, p, fest + 0.12, 2.3, q, zaunMat, 'holz');
      for (const t of tor) { const [x, zz] = achse === 'x' ? [t, fest] : [fest, t]; saeule(x, zz, 0.22, 0, 3.4, P.weiss, 'stein'); deko(new THREE.SphereGeometry(0.3, 10, 8), P.gold, x, 3.6, zz, false); }
    };
    zaun('z', 19.5, -26, 24, [-3.2, 3.2]);    // Achterbahn-Bereich
    zaun('z', -20.5, -26, 24, [-3.2, 3.2]);   // Zirkus-Bereich
    zaun('x', -24.5, -19, 19, [-3.2, 3.2]);   // Riesenrad-Bereich

    // ===== 👻 GEISTERBAHN (dunkles Haus mit Gängen) =====
    const dunkelWand = M({ map: malTextur(128, (g, n, zz) => { g.fillStyle = '#2a1a3a'; g.fillRect(0, 0, n, n); flecken(g, n, zz, ['#3a2450', '#1a1028', '#4a2a5a'], 80, 3, 14); }), roughness: 0.9 });
    haus({ moebel: false, x0: -19, z0: -21, x1: -7, z1: -9, sh: 3.4, wm: dunkelWand, dm: P.dunkel, bm: P.boden, licht: 0x7a3aff, oeff: [{ s: 'o', m: 0.6, t: 'tuer' }, { s: 's', m: 0.75, t: 'tuer' }] });
    wandL('z', -15, -20.85, -9.15, 0, 3.4, [{ m: -12, b: 1.6, u: 0, o: 2.3 }], dunkelWand, 'stein');
    wandL('x', -15, -18.85, -15.15, 0, 3.4, [{ m: -17, b: 1.6, u: 0, o: 2.3 }], dunkelWand, 'stein');
    wandL('x', -17, -14.85, -7.15, 0, 3.4, [{ m: -9.5, b: 1.6, u: 0, o: 2.3 }], dunkelWand, 'stein');
    const gs = schildTex(['👻 GEISTERBAHN'], '#b07aff', '#120a1e', 512, 128);
    deko(new THREE.PlaneGeometry(6, 1.5), M({ map: gs.t, emissive: 0xffffff, emissiveMap: gs.t, emissiveIntensity: 0.6 }), -13, 4.4, -8.6, false);
    const geistMat = M({ color: 0xffffff, emissive: 0xbfe8ff, emissiveIntensity: 0.7, transparent: true, opacity: 0.85 });
    for (const [x, zz] of [[-17.5, -19], [-11, -19], [-17, -11], [-9, -12], [-13, -15]]) {
      const g = new THREE.Group();
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), geistMat); k.position.y = 0.4; g.add(k);
      const r = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 12, 1, true), geistMat); r.position.y = -0.1; r.rotation.x = Math.PI; g.add(r);
      for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M({ color: 0x111111 })); a.position.set(s * 0.14, 0.48, 0.35); g.add(a); }
      g.position.set(x, 1.8, zz); w.gruppe.add(g);
      FP.geister.push({ g, x, zz, w: x * 3 + zz });
    }
    for (let k = 0; k < 8; k++) { const n = deko(new THREE.CircleGeometry(0.6, 6), M({ color: 0xdddddd, wireframe: true }), -19 + 0.17 + (k % 2) * 11.7, 2.8, -20 + k * 1.5, false); n.rotation.y = Math.PI / 2; }

    // ===== 🕹️ SPIELHALLE (2 Stockwerke mit Automaten) =====
    haus({ x0: 8, z0: -20, x1: 17, z1: -11, stock: 2, sh: 3.2, wm: M({ color: 0x3a2a6a, roughness: 0.7 }), dm: P.dunkel, bm: P.boden, licht: 0xff7ad8, oeff: [{ s: 'w', m: 0.5, t: 'tuer' }, { s: 's', m: 0.5, t: 'tuer' }, { s: 'n', m: 0.5, t: 'fenster', b: 2.5 }, { s: 'o', m: 0.5, t: 'fenster', st: 1, b: 2.5 }, { s: 's', m: 0.3, t: 'fenster', st: 1 }] });
    const ss = schildTex(['🕹️ SPIELHALLE'], '#ff7ad8', '#120a1e', 512, 128);
    deko(new THREE.PlaneGeometry(5, 1.2), M({ map: ss.t, emissive: 0xffffff, emissiveMap: ss.t, emissiveIntensity: 0.7 }), 7.82, 5.2, -15.5, false).rotation.y = -Math.PI / 2;
    for (const [x, zz, st] of [[9, -19.3, 0], [10.6, -19.3, 0], [12.2, -19.3, 0], [16.3, -17, 0], [16.3, -14.5, 0], [9, -19.3, 1], [10.6, -19.3, 1], [12.2, -19.3, 1]]) {
      const y = st * 3.2 + (st ? 0.27 : 0), f = [0xff3a6a, 0x3a9aff, 0xffd23f, 0x5ad86a][(x * 7 + zz) & 3];
      const rot = zz > -18; const [bx, bz] = rot ? [0.35, 0.5] : [0.5, 0.35];
      kiste(x - bx, y, zz - bz, x + bx, y + 1.8, zz + bz, M({ color: f, roughness: 0.4 }), 'stein');
      const sc = deko(new THREE.PlaneGeometry(0.7, 0.55), M({ color: 0x111111, emissive: [0x6fd3ff, 0x9dff6a, 0xff8ad8][(x | 0) % 3], emissiveIntensity: 1.2 }), rot ? x - bx - 0.01 : x, y + 1.3, rot ? zz : zz + bz + 0.01, false);
      sc.rotation.y = rot ? -Math.PI / 2 : 0;
    }
    kiste(9, 0, -13, 10.6, 0.9, -11.6, M({ color: 0xff3a6a }), 'stein');   // Greifautomat
    deko(new THREE.BoxGeometry(1.5, 1.2, 1.3), M({ color: 0xbfe8ff, transparent: true, opacity: 0.35, roughness: 0.05 }), 9.8, 1.5, -12.3, false);

    // ===== 🍔 IMBISS mit Tischen und Sonnenschirmen =====
    haus({ x0: -18, z0: 12, x1: -9, z1: 19, wm: P.weiss, dm: P.markisen[2], bm: MAT.fliesen, oeff: [{ s: 'o', m: 0.5, t: 'tuer' }, { s: 'n', m: 0.5, t: 'fenster', b: 4 }, { s: 's', m: 0.4, t: 'tuer' }] });
    kiste(-17.6, 0, 12.5, -13, 1.1, 13.3, MAT.holzwand, 'holz'); regal(-17.7, 14, -17.3, 18.5, 2.2);
    const is = schildTex(['🍔 IMBISS'], '#ffb02a', '#2a1a10', 512, 128);
    deko(new THREE.PlaneGeometry(4, 1), M({ map: is.t, emissive: 0xffffff, emissiveMap: is.t, emissiveIntensity: 0.5 }), -13.5, 4, 11.8, false).rotation.y = Math.PI;
    for (const [x, zz, k] of [[-7, 9, 0], [-12, 7.5, 1], [-17, 8.5, 3]]) {
      tisch(x, zz, 1.4, 1.4);
      saeule(x, zz, 0.05, 0.76, 2.6, P.weiss, 'stein');
      const schirm = deko(new THREE.ConeGeometry(1.5, 0.6, 12, 1, true), P.markisen[k], x, 2.7, zz); schirm.material.side = THREE.DoubleSide;
    }
    // ===== 🚻 Kiosk + Toiletten =====
    haus({ x0: 9, z0: 12, x1: 15, z1: 17, wm: P.weiss, dm: P.markisen[3], bm: MAT.fliesen, oeff: [{ s: 'n', m: 0.5, t: 'tuer' }, { s: 'w', m: 0.5, t: 'fenster' }] });
    haus({ x0: 15.6, z0: 12, x1: 18.6, z1: 17, wm: P.blau, dm: P.dunkel, bm: MAT.fliesen, oeff: [{ s: 'n', m: 0.5, t: 'tuer' }] });

    // ===== 🌊 WILDWASSER-BAHN im Norden (Boote fahren um den Splash-Berg) =====
    const W = PARK_WASSER, [ix0, iz0, ix1, iz1] = W.insel;
    for (const [a, b, c, d] of [[W.x0 - 0.5, W.z0 - 0.5, W.x1 + 0.5, W.z0], [W.x0 - 0.5, W.z1, W.x1 + 0.5, W.z1 + 0.5], [W.x0 - 0.5, W.z0, W.x0, W.z1], [W.x1, W.z0, W.x1 + 0.5, W.z1]]) kiste(a, 0, b, c, 0.6, d, P.weiss, 'stein');
    const wa = deko(new THREE.PlaneGeometry(W.x1 - W.x0, W.z1 - W.z0), MAT.wasser, (W.x0 + W.x1) / 2, 0.3, (W.z0 + W.z1) / 2, false); wa.rotation.x = -Math.PI / 2;
    // Splash-Berg: Felsstufen, oben Wasserfall
    for (const [h, y0, y1] of [[0, 0, 3], [1, 3, 6], [2, 6, 9], [3, 9, 12]]) kiste(ix0 + h * 1.4, y0, iz0 + h * 0.6, ix1 - h * 1.4, y1, iz1 - h * 0.6, MAT.fels, 'stein');
    kiste(-1, 12, -57, 1, 12.3, -55, MAT.holzBrett, 'holz');
    const fall = deko(new THREE.PlaneGeometry(2, 12), M({ color: 0x8fd8ff, transparent: true, opacity: 0.75, emissive: 0x3a8ab0, emissiveIntensity: 0.3 }), 0, 6, iz1 + 0.02, false); fall.receiveShadow = false;
    for (let k = 0; k < 4; k++) {
      const g = new THREE.Group();
      const rumpf = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.4, 4, 12), MAT.rinde); rumpf.rotation.x = Math.PI / 2; rumpf.scale.set(1, 1, 0.6); g.add(rumpf);
      const innen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 2.2), MAT.holzBrett); innen.position.y = 0.3; g.add(innen);
      g.traverse(o => { o.castShadow = true; }); w.gruppe.add(g);
      FP.boote.push({ g, p: plattform(1.0, 0.2, 1.0, M({ visible: false }), 'holz'), k });
    }
    const ws = schildTex(['🌊 SPLASH-BERG'], '#6fd3ff', '#0a2a4a', 512, 128);
    deko(new THREE.PlaneGeometry(5, 1.25), M({ map: ws.t, emissive: 0xffffff, emissiveMap: ws.t, emissiveIntensity: 0.4 }), 0, 13.5, iz1 - 2.3, false);
    // Seitenbecken-Bänke und Bäume
    for (const x of [-38, 38]) { kiste(x - 4, 0, -60, x + 4, 2.5, -56, MAT.fels, 'stein'); kiste(x - 2, 2.5, -59, x + 2, 4.5, -57, MAT.fels, 'stein'); }

    // ===== 🤠 WILDER WESTEN im Osten =====
    const wild = (x0, z0, x1, z1, name, stock = 1, seite = 'w') => {
      haus({ x0, z0, x1, z1, stock, sh: 3.2, wm: MAT.holzwand, dm: MAT.holzBrett, bm: MAT.holzBrett, art: 'holz', oeff: [{ s: seite, m: 0.5, t: 'tuer' }, { s: seite, m: 0.18, t: 'fenster' }, { s: seite, m: 0.82, t: 'fenster' }, { s: seite === 'w' ? 'o' : 'w', m: 0.5, t: 'fenster' }, ...(stock > 1 ? [{ s: seite, m: 0.5, t: 'fenster', st: 1, b: 2 }] : [])] });
      const fx = seite === 'w' ? x0 : x1, top = stock * 3.2 + 0.3;
      kiste(fx - 0.15, top, z0, fx + 0.15, top + 1.6, z1, MAT.holzwand, 'holz');   // hohe Fassade
      const vx = seite === 'w' ? fx - 1.5 : fx;   // Veranda-Dach
      kiste(vx, 2.9, z0 + 0.3, vx + 1.5, 3.1, z1 - 0.3, MAT.holzBrett, 'holz');
      for (const zz of [z0 + 0.5, z1 - 0.5]) saeule(seite === 'w' ? fx - 1.35 : fx + 1.35, zz, 0.08, 0, 2.9, MAT.rinde, 'holz');
      const { t } = schildTex([name], '#ffd23f', '#3a2210', 512, 128);
      const s = deko(new THREE.PlaneGeometry(4, 1), M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 }), fx + (seite === 'w' ? -0.17 : 0.17), top + 0.8, (z0 + z1) / 2, false);
      s.rotation.y = seite === 'w' ? -Math.PI / 2 : Math.PI / 2;
    };
    wild(58, -40, 63, -32, '🍺 SALOON', 2); wild(58, -29, 63, -22, '⭐ SHERIFF'); wild(58, -19, 63, -12, '🏦 BANK'); wild(58, 8, 63, 15, '🏨 HOTEL', 2); wild(58, 18, 63, 25, '🐴 STALL');
    wild(51, -36, 55, -29, '💈 FRISEUR', 1, 'o'); wild(51, -24, 55, -17, '🍞 BÄCKER', 1, 'o'); wild(51, 12, 55, 19, '🔨 SCHMIED', 1, 'o');
    // Wasserturm (Stelzen zum Hochklettern)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kiste(56 + a * 1.3 - 0.12, 0, 0 + b * 1.3 - 0.12, 56 + a * 1.3 + 0.12, 6, 0 + b * 1.3 + 0.12, MAT.rinde, 'holz');
    for (let y = 1; y < 6; y += 0.8) kiste(54.6, y, 1.15, 57.4, y + 0.08, 1.45, MAT.rinde, 'holz');
    saeule(56, 0, 1.8, 6, 9, MAT.holzwand, 'holz');
    deko(new THREE.ConeGeometry(2, 1.2, 14), MAT.rinde, 56, 9.6, 0);
    for (const [x, zz] of [[56, -45], [56, 32], [52, 2], [60, -4]]) kiste(x - 0.5, 0, zz - 0.5, x + 0.5, 1, zz + 0.5, MAT.rinde, 'holz');   // Fässer
    // ⛏️ Goldmine (Höhle) in der Ecke
    hoehle(51.5, 51.5, ['######', '#K..O#', '#.##.#', '#.##..', '#.####', '..####'], MAT.fels);

    // ===== 🏴‍☠️ PIRATENSCHIFF-SCHAUKEL im Westen =====
    const SX = -56, SY = 12, SL = 9;
    for (const zz of [-3, 3]) for (const s of [-1, 1]) { const l = Math.hypot(6, SY), b = deko(new THREE.CylinderGeometry(0.2, 0.25, l, 8), P.stahl, SX, SY / 2, s * 3); b.rotation.x = -s * Math.atan2(6, SY); b.position.x = SX + (zz > 0 ? 2.4 : -2.4); }
    for (const x of [SX - 2.4, SX + 2.4]) { kiste(x - 0.3, 0, -0.3, x + 0.3, SY + 0.3, 0.3, P.stahl, 'stein'); for (let y = 1; y < SY; y += 0.7) kiste(x - 0.55, y, -0.1, x + 0.55, y + 0.08, 0.1, P.stahl, 'stein'); }
    deko(new THREE.CylinderGeometry(0.35, 0.35, 5.4, 12), P.dunkel, SX, SY, 0).rotation.z = Math.PI / 2;
    const schiff = new THREE.Group(); schiff.position.set(SX, SY, 0); w.gruppe.add(schiff);
    const rumpfS = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 9, 18, 1, false, -Math.PI / 2, Math.PI), M({ map: TEX.holzwand, roughness: 0.9, side: THREE.DoubleSide }));
    rumpfS.rotation.x = Math.PI / 2; rumpfS.rotation.z = 0; rumpfS.position.y = -SL - 0.05; rumpfS.scale.set(1, 1, 0.9); schiff.add(rumpfS);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.15, 8.8), MAT.holzBrett); deck.position.y = -SL + 0.05; schiff.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 5, 8), MAT.rinde); mast.position.y = -SL + 2.5; schiff.add(mast);
    const segel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), M({ color: 0x1a1a1a, side: THREE.DoubleSide })); segel.position.set(0, -SL + 3, 0.1); segel.rotation.y = Math.PI / 2; schiff.add(segel);
    const tk = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), M({ color: 0xffffff, side: THREE.DoubleSide })); tk.position.set(0.02, -SL + 3.2, 0.1); tk.rotation.y = Math.PI / 2; schiff.add(tk);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, SL, 6), P.stahl); st.position.set(s * 1.2, -SL / 2, 0); schiff.add(st); }
    schiff.traverse(o => { o.castShadow = true; });
    FP.schiff = { g: schiff, p: plattform(1.55, 0.15, 4.2, M({ visible: false }), 'holz'), SX, SY, SL };
    kiste(SX - 4, 0, -6, SX + 4, 0.3, 6, P.pflaster, 'stein');

    // ===== 🪞 SPIEGELKABINETT im Nordwesten (Labyrinth aus Spiegeln) =====
    const spiegel = M({ color: 0xcfe8ff, metalness: 0.9, roughness: 0.08, emissive: 0x2a4a6a, emissiveIntensity: 0.35 });
    haus({ moebel: false, x0: -63, z0: -42, x1: -51, z1: -26, sh: 3.2, wm: P.lila, dm: P.dunkel, bm: MAT.fliesen, licht: 0xbfe0ff, oeff: [{ s: 'o', m: 0.5, t: 'tuer' }, { s: 's', m: 0.5, t: 'tuer' }] });
    const sz = zufall(5150);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
      const x = -62 + i * 2.2, zz = -41 + j * 2.2;
      if (sz() < 0.45) kiste(x - 0.06, 0, zz, x + 0.06, 3.2, zz + 2.1, spiegel, 'stein');
      else if (sz() < 0.5) kiste(x, 0, zz - 0.06, x + 2.1, 3.2, zz + 0.06, spiegel, 'stein');
    }
    const sp = schildTex(['🪞 SPIEGEL-KABINETT'], '#bfe0ff', '#2a1a40', 512, 128);
    deko(new THREE.PlaneGeometry(5, 1.25), M({ map: sp.t, emissive: 0xffffff, emissiveMap: sp.t, emissiveIntensity: 0.5 }), -50.8, 4.2, -34, false).rotation.y = Math.PI / 2;

    // ===== 🎤 BÜHNE im Süden =====
    kiste(-10, 0, 55, 10, 1.4, 62, MAT.holzBrett, 'holz');
    for (let k = 0; k < 3; k++) kiste(-3, 0, 55 - (k + 1) * 0.7, 3, 1.4 - (k + 1) * 0.35, 55 - k * 0.7, MAT.holzBrett, 'holz');
    for (const x of [-9.7, 9.7]) { saeule(x, 61.7, 0.25, 1.4, 7.5, P.dunkel, 'stein'); kiste(x - 1, 1.4, 59.5, x + 1, 3.6, 61.4, P.dunkel, 'stein'); }
    kiste(-10.5, 7.5, 54.5, 10.5, 8, 62.5, P.markisen[4], 'stein');
    kiste(-10, 1.4, 62, 10, 7.5, 62.4, M({ color: 0x8a1a3a, roughness: 0.9 }), 'stein');
    for (let k = 0; k < 6; k++) { const b = deko(new THREE.SphereGeometry(0.25, 10, 8), P.birne[k % 4], -8 + k * 3.2, 7.3, 55, false); FP.birnen.push(b.material); }
    const bs = schildTex(['🎤 AFFEN-BÜHNE'], '#ff5ab4', '#2a1a40', 1024, 192);
    deko(new THREE.PlaneGeometry(10, 1.9), M({ map: bs.t, emissive: 0xffffff, emissiveMap: bs.t, emissiveIntensity: 0.5 }), 0, 5.2, 61.95, false).rotation.y = Math.PI;
    for (const zz of [51.5, 53]) for (const x of [-7.5, 7.5]) kiste(x - 2, 0.4, zz, x + 2, 0.5, zz + 0.6, MAT.holzBrett, 'holz');   // Zuschauerbänke

    // ===== 🌲 KLETTERWALD im Südosten (Plattformen + Hängebrücken) =====
    const kw = [[24, 54], [32, 52], [40, 56], [30, 60], [22, 61]];
    for (const [x, zz] of kw) riesenBaum(x, zz, 0.7, 11, [[4, 1.4], [8, 1.1]], MAT.blatt2);
    for (let k = 0; k < kw.length - 1; k++) {
      const [a, b] = kw[k], [c, d] = kw[k + 1], y = k % 2 ? 8 : 4;
      const dx = c - a, dz = d - b, l = Math.hypot(dx, dz);
      for (let s = 1.4; s < l - 1.4; s += 0.6) { const x = a + dx * s / l, zz = b + dz * s / l; kiste(x - 0.4, y, zz - 0.4, x + 0.4, y + 0.12, zz + 0.4, MAT.holzBrett, 'holz'); }
    }
    // ===== 🌭 Food-Trucks + Picknick im Südwesten =====
    for (const [x, zz, f] of [[-34, 54, 0], [-24, 54, 2], [-14, 57, 4]]) {
      kiste(x - 2.5, 0.4, zz - 1.2, x + 2.5, 3, zz + 1.2, P.huepf[f], 'stein');
      kiste(x + 1.2, 0.4, zz - 1.2, x + 2.5, 2.2, zz + 1.2, P.weiss, 'stein');
      for (const q of [-1.8, 1.8]) for (const s of [-1, 1]) { const r = deko(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12), P.dunkel, x + q, 0.4, zz + s * 1.2, false); r.rotation.x = Math.PI / 2; }
      kiste(x - 2.5, 3, zz - 1.2, x + 2.5, 3.15, zz + 1.2, P.markisen[f], 'pilz', { huepf: true });
    }
    for (const [x, zz] of [[-30, 60], [-22, 61], [-38, 60]]) { tisch(x, zz, 2, 0.9); kiste(x - 1, 0.42, zz - 1.1, x + 1, 0.5, zz - 0.8, MAT.holzBrett, 'holz'); kiste(x - 1, 0.42, zz + 0.8, x + 1, 0.5, zz + 1.1, MAT.holzBrett, 'holz'); }
    // ===== Wege nach draußen =====
    const pf = (x0, z0, x1, z1) => { const d = deko(new THREE.PlaneGeometry(x1 - x0, z1 - z0), P.pflaster, (x0 + x1) / 2, 0.013, (z0 + z1) / 2, false); d.rotation.x = -Math.PI / 2; };
    pf(-2.5, 47, 2.5, 55); pf(50, -2.5, 64, 2.5); pf(55, -46, 57.5, 34); pf(-64, -2.5, -46, 2.5); pf(-2.5, -50, 2.5, -46);
  }

  // =====================================================================
  //  🏠 LOBBY: Baumhaus-Lichtung. Hier wartet man, sucht Karte + Spiel aus
  //  und drückt den großen roten Knopf. (spiel.js prüft die knoepfe)
  // =====================================================================
  // Schild mit Text (Canvas-Textur)
  const schildTex = (zeilen, farbe = '#ffd23f', grund = '#2b1a0e', b = 512, h = 256) => {
    const c = document.createElement('canvas'); c.width = b; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = grund; g.fillRect(0, 0, b, h);
    g.strokeStyle = farbe; g.lineWidth = 10; g.strokeRect(8, 8, b - 16, h - 16);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = zeilen.length;
    zeilen.forEach((z, i) => { let gr = i === 0 ? Math.round(h / (n + 1.2)) : Math.round(h / (n + 2.2)); g.font = `bold ${gr}px sans-serif`; while (gr > 12 && g.measureText(z).width > b - 50) { gr -= 4; g.font = `bold ${gr}px sans-serif`; } g.fillStyle = i === 0 ? farbe : '#fff'; g.fillText(z, b / 2, h * (i + 0.5) / n + (n > 1 ? (i === 0 ? 6 : -4) : 0)); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return { t, c, g };
  };
  const schild = (zeilen, x, y, z, ry, breite, farbe, hoehe = breite / 2) => {
    const { t } = schildTex(zeilen, farbe);
    const m = deko(new THREE.PlaneGeometry(breite, hoehe), M({ map: t, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 }), x, y, z, false);
    m.rotation.y = ry; return m;
  };
  const LOBBY_KARTEN = [['urwald', '🌴 Urwald', '#5fd35f', 0x3fa83f], ['backrooms', '🟨 Backrooms', '#ffe14a', 0xd8c040], ['baustelle', '🏗️ Baustelle', '#ff9a3a', 0xe07a20], ['eisberg', '❄️ Eisberg', '#8fe0ff', 0x5ac8f0], ['daecher', '🏙️ Dächer', '#ff8ad8', 0xd85aa8], ['freizeitpark', '🎡 Freizeitpark', '#ff6a4a', 0xff5a3a], ['spukschloss', '👻 Spukschloss', '#b89aff', 0x8a5ad8], ['raumstation', '🚀 Raumstation', '#9fd8ff', 0x4a90e0]];
  const LOBBY_MODI = [['lava', '👹 Monster-Seuche', '#ff6a4a'], ['fangen', '🖐️ Fangen', '#7ab8ff'], ['raeuber', '👮 Räuber & Gendarm', '#ffd23f'], ['seeker', '🔎 Seeker', '#ff9ad5'], ['jagd', '🔁 Immer-Wieder-Fangen', '#ffb27a'], ['sandbox', '🧪 Sandbox', '#d8a8ff'], ['frei', '🌴 Freies Klettern', '#8aff9a']];
  let tafel = null;
  // 📱 Tablet: Bildschirm (Canvas) auf einem Ständer, schräg nach hinten gekippt. spiel.js malt die Knöpfe drauf
  //    und prüft, ob eine Hand den Bildschirm berührt (tablet.mesh.worldToLocal).
  const tablets = [];
  const TAB_B = 2.6, TAB_H = 1.62, TAB_PX = [1024, 640];
  const tabletBauen = (x, z, ry, farbe) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; w.gruppe.add(g);
    const stahl = M({ color: 0x3a3f48, metalness: 0.4, roughness: 0.5 });
    const fuss = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.12, 20), stahl); fuss.position.y = 0.06; g.add(fuss);
    const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.1, 10), stahl); stange.position.y = 0.6; g.add(stange);
    const gelenk = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), stahl); gelenk.position.y = 1.15; g.add(gelenk);
    const kipp = new THREE.Group(); kipp.position.set(0, 1.35, 0.2); kipp.rotation.x = -0.42; g.add(kipp);   // Bildschirm schaut schräg nach oben
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(TAB_B + 0.16, TAB_H + 0.16, 0.08), M({ color: 0x15171c, roughness: 0.35 })); rahmen.position.z = -0.045; kipp.add(rahmen);
    const leiste = new THREE.Mesh(new THREE.BoxGeometry(TAB_B + 0.2, 0.05, 0.12), M({ color: new THREE.Color(farbe), emissive: new THREE.Color(farbe), emissiveIntensity: 0.6 })); leiste.position.set(0, -TAB_H / 2 - 0.1, -0.03); kipp.add(leiste);
    const c = document.createElement('canvas'); [c.width, c.height] = TAB_PX;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const schirm = new THREE.Mesh(new THREE.PlaneGeometry(TAB_B, TAB_H), new THREE.MeshBasicMaterial({ map: t }));
    schirm.userData.art = 'stein'; kipp.add(schirm);
    w.fassbar.push(schirm, rahmen);   // Hände können sich am Tablet festhalten = draufdrücken
    for (const o of [fuss, stange, gelenk, rahmen]) { o.castShadow = true; o.userData.art = 'stein'; }
    w.koll.push({ typ: 'zyl', x, z, r: 0.12, y0: 0, y1: 1.2 });
    g.updateMatrixWorld(true);
    return { mesh: schirm, c, g: c.getContext('2d'), t, rects: [], b: TAB_B, h: TAB_H, px: TAB_PX, farbe, mitte: schirm.getWorldPosition(new THREE.Vector3()), war: [null, null] };
  };
  const galerie = [];   // 👹 Monster auf Sockeln
  let wahlRing = null;
  const lobby = {
    id: 'lobby', name: '🏠 Lobby', rand: 14.5, lobby: true,
    stimmung: { himmel: 0x9fdcff, nebel: 0xbfe6cf, near: 30, far: 90, hemi: 0xdff4ff, boden: 0x3a5a26, hemiI: 1.1, sonne: 2.0, sonneFarbe: 0xfff1d0 },
    knoepfe: [],
    bauen() {
      const K = this.knoepfe; K.length = 0;
      boden(M({ map: TEX.erde, color: 0x9ac070, roughness: 1 }), 'gras', 200, 60);
      // Palisade rundherum (zum Hochklettern)
      kiste(-16, 0, -16, -15, 6, 16, MAT.holzwand, 'holz'); kiste(15, 0, -16, 16, 6, 16, MAT.holzwand, 'holz');
      kiste(-15, 0, -16, 15, 6, -15, MAT.holzwand, 'holz'); kiste(-15, 0, 15, 15, 6, 16, MAT.holzwand, 'holz');
      // 🌳 Riesen-Baumstumpf in der Mitte mit Aussichts-Plattform
      saeule(0, 0, 2.2, 0, 4.5, MAT.rinde, 'holz');
      kiste(-3.4, 4.5, -3.4, 3.4, 4.8, 3.4, MAT.holzBrett, 'holz');
      saeule(0, 0, 0.5, 4.8, 9, MAT.rinde, 'holz');
      kiste(-2, 9, -2, 2, 9.3, 2, MAT.holzBrett, 'holz');
      for (let k = 0; k < 6; k++) { const wk = k / 6 * Math.PI * 2; deko(new THREE.SphereGeometry(2.6, 12, 9), M({ color: k % 2 ? 0x4f9a3a : 0x3f8a2e, roughness: 0.9 }), Math.cos(wk) * 2.8, 12.9, Math.sin(wk) * 2.8); }
      // 🌀 Karten-Tore an der Nordwand: reinlaufen = Karte aussuchen
      LOBBY_KARTEN.forEach(([id, name, farbe, hex], i) => {
        const x = (i - (LOBBY_KARTEN.length - 1) / 2) * Math.min(5, 25 / (LOBBY_KARTEN.length - 1)), z = -14.6;
        kiste(x - 1.7, 0, z - 0.3, x - 1.3, 3.4, z + 0.3, MAT.holzBrett, 'holz'); kiste(x + 1.3, 0, z - 0.3, x + 1.7, 3.4, z + 0.3, MAT.holzBrett, 'holz');
        kiste(x - 1.7, 3.4, z - 0.3, x + 1.7, 3.8, z + 0.3, MAT.holzBrett, 'holz');
        const glas = deko(new THREE.PlaneGeometry(2.6, 3.4), M({ color: hex, emissive: hex, emissiveIntensity: 0.9, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), x, 1.7, z + 0.05, false);
        glas.userData.portal = true;
        schild([name], x, 4.5, z + 0.35, 0, 3.0, farbe, 0.95);
        K.push({ art: 'karte', wert: id, pos: new THREE.Vector3(x, 0.9, z + 0.6), r: 1.4, koerper: true, mesh: glas });
      });
      // 📱 Zwei Tablets auf Ständern (statt der alten Wand-Knöpfe): links Anziehen + Monster, rechts Spielmodus + Einstellungen
      tablets.length = 0;
      tablets.push(tabletBauen(-9.6, 0.5, Math.PI / 2, '#ffb070'), tabletBauen(9.6, 0.5, -Math.PI / 2, '#6fd3ff'));
      K.push({ art: 'tablet', nr: 0, pos: tablets[0].mitte, r: 2.2 }, { art: 'tablet', nr: 1, pos: tablets[1].mitte, r: 2.2 });
      // 👹 Monster-Galerie: jedes Monster dreht sich auf seinem Sockel, davor ein Knopf zum Aussuchen
      galerie.length = 0;
      const liste = w.monsterListe ? w.monsterListe() : [];
      const MFARBEN = ['#9dff6a', '#c8ccd2', '#b8d070', '#ff5a5a', '#8a8aff', '#ffb070'];
      liste.forEach(([typ, name, waffe], i) => {
        const x = (i - (liste.length - 1) / 2) * Math.min(4.4, 24 / Math.max(1, liste.length - 1)), z = -9.2, farbe = MFARBEN[i % MFARBEN.length];
        saeule(x, z, 1.0, 0, 0.6, MAT.fels, 'stein');
        deko(new THREE.TorusGeometry(1.0, 0.06, 6, 28), M({ color: new THREE.Color(farbe), emissive: new THREE.Color(farbe), emissiveIntensity: 0.6 }), x, 0.62, z, false).rotation.x = Math.PI / 2;
        if (w.monsterBauen) { const m = w.monsterBauen(typ); m.position.set(x, 1.15, z); m.scale.multiplyScalar(0.85); m.traverse(o => { o.castShadow = true; }); w.gruppe.add(m); galerie.push({ typ, m, x, z }); }
        schild([name, waffe], x, 3.6, z, 0, 3.4, farbe, 1.3);   // (aussuchen jetzt am 📱 Tablet)
      });
      wahlRing = deko(new THREE.TorusGeometry(1.25, 0.1, 8, 32), M({ color: 0xffd23f, emissive: 0xffd23f, emissiveIntensity: 1.2 }), 0, 0.7, -9.2, false);
      wahlRing.rotation.x = Math.PI / 2; wahlRing.visible = false;
      // 🔴 Der große rote LOS-Knopf auf dem Podest
      kiste(-1.6, 0, 9.4, 1.6, 0.3, 12.2, MAT.holzBrett, 'holz');
      saeule(0, 10.5, 0.9, 0.3, 0.55, M({ color: 0x444444, roughness: 0.6 }), 'stein');
      const los = saeule(0, 10.5, 0.7, 0.55, 0.8, M({ color: 0xe02020, emissive: 0xff2020, emissiveIntensity: 0.45, roughness: 0.3 }), 'stein');
      K.push({ art: 'los', pos: new THREE.Vector3(0, 0.8, 10.5), r: 1.1, mesh: los });
      // 📋 Tafel: was ist ausgesucht?
      tafel = schildTex(['…'], '#ffd23f', '#1f3a1a', 1024, 512);
      const tm = deko(new THREE.PlaneGeometry(8, 4), M({ map: tafel.t, roughness: 0.9, emissive: 0xffffff, emissiveMap: tafel.t, emissiveIntensity: 0.45 }), 0, 3.6, 14.9, false);
      tm.rotation.y = Math.PI;
      kiste(-4.3, 1.4, 14.95, 4.3, 5.8, 15, MAT.holzBrett, 'holz');
      // ⛏️ Tunnel in die Mine + Werkzeug-Laden + Level-Tafel (gebaut in basis.js)
      if (w.minenEingang) K.push({ art: 'mine', koerper: true, ...w.minenEingang() });
      // 🛍️ Laden-Stand in der Ecke
      kiste(9, 0, 10, 13, 0.6, 11, MAT.holzBrett, 'holz');
      for (const [x, z] of [[9.1, 10.1], [12.9, 10.1], [9.1, 13.9], [12.9, 13.9]]) saeule(x, z, 0.12, 0, 3.2, MAT.rinde, 'holz');
      kiste(8.6, 3.2, 9.6, 13.4, 3.45, 14.4, M({ color: 0xe0503a, roughness: 0.8 }), 'holz');
      const ladenK = kiste(10.5, 0.6, 10.1, 11.5, 0.9, 10.9, M({ color: 0x5ac8f0, emissive: 0x5ac8f0, emissiveIntensity: 0.3 }), 'stein');
      schild(['🛍️ Affen-Laden', 'Knopf drücken!'], 11, 2.4, 9.85, Math.PI, 3.6, '#5ac8f0', 1.4);
      K.push({ art: 'laden', pos: new THREE.Vector3(11, 0.9, 10.5), r: 1.0, mesh: ladenK });
      // Ein paar Kisten und Pilze zum Rumklettern
      kiste(-11, 0, 9, -8.5, 1.5, 11.5, MAT.holzBrett, 'holz'); kiste(-10.5, 1.5, 9.5, -9, 2.6, 11, MAT.holzBrett, 'holz');
      kiste(-12, 0, -12, -10, 2.2, -10, MAT.fels, 'stein'); kiste(10, 0, -12, 12, 1.4, -10, MAT.fels, 'stein');
      kiste(-1, 0, 4.5, 1, 0.6, 6.5, M({ color: 0x3a7bd5, roughness: 0.5 }), 'pilz', { huepf: true });
    },
    // 👹 Welches Monster habe ich? Goldener Ring drum
    monsterMarkieren(typ) {
      const g = galerie.find(x => x.typ === typ);
      if (!wahlRing) return;
      wahlRing.visible = !!g;
      if (g) wahlRing.position.set(g.x, 0.7, g.z);
      this.gewaehlt = typ;
    },
    tablets,
    // 📱 Tablet bemalen: knoepfe = [{ id, text, x, y, b, h, farbe, an, aus, klein }] in Pixeln (1024×640)
    tabletMalen(nr, titel, knoepfe) {
      const T = tablets[nr]; if (!T) return;
      const { g } = T, [B, H] = T.px;
      const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#16263a'); grad.addColorStop(1, '#0b1320'); g.fillStyle = grad; g.fillRect(0, 0, B, H);
      g.fillStyle = T.farbe; g.fillRect(0, 0, B, 64);
      g.fillStyle = '#10141c'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(titel, B / 2, 34);
      const rund = (x, y, b, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + b, y, x + b, y + h, r); g.arcTo(x + b, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + b, y, r); g.closePath(); };
      for (const k of knoepfe) {
        if (k.nurText) { g.fillStyle = k.farbe || '#9fb4cc'; g.font = `bold ${k.gr || 26}px sans-serif`; g.textAlign = k.links ? 'left' : 'center'; g.fillText(k.text, k.links ? k.x : k.x + k.b / 2, k.y + k.h / 2); continue; }
        rund(k.x, k.y, k.b, k.h, 14);
        g.fillStyle = k.an ? (k.farbe || '#ffd23f') : k.aus ? '#2a2f38' : '#243650'; g.fill();
        g.lineWidth = k.an ? 6 : 3; g.strokeStyle = k.an ? '#fff' : (k.farbe || '#4a6a90'); g.stroke();
        let gr = k.gr || 28; g.font = `bold ${gr}px sans-serif`;
        while (gr > 12 && g.measureText(k.text).width > k.b - 16) { gr -= 2; g.font = `bold ${gr}px sans-serif`; }
        g.fillStyle = k.an ? '#10141c' : k.aus ? '#7a8290' : '#fff'; g.textAlign = 'center'; g.fillText(k.text, k.x + k.b / 2, k.y + k.h / 2 + 1);
      }
      T.rects = knoepfe.filter(k => k.id);
      T.t.needsUpdate = true;
    },
    // Tafel neu malen (spiel.js ruft das auf)
    tafelMalen(zeilen) {
      if (!tafel) return;
      const { g, c, t } = tafel, b = c.width, h = c.height;
      g.fillStyle = '#1f3a1a'; g.fillRect(0, 0, b, h);
      g.strokeStyle = '#8a5a32'; g.lineWidth = 24; g.strokeRect(12, 12, b - 24, h - 24);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      zeilen.forEach((z, i) => { let gr = i === 0 ? 74 : 58; g.font = `bold ${gr}px sans-serif`; while (gr > 12 && g.measureText(z).width > b - 80) { gr -= 4; g.font = `bold ${gr}px sans-serif`; } g.fillStyle = i === 0 ? '#ffd23f' : i === zeilen.length - 1 ? '#ff7a6a' : '#ffffff'; g.fillText(z, b / 2, 80 + i * ((h - 140) / Math.max(1, zeilen.length - 1))); });
      t.needsUpdate = true;
    },
    spawn(i, n) { const wk = i / n * Math.PI * 2 + 0.3; return [Math.cos(wk) * 6, 1, Math.sin(wk) * 6]; },
    wander() { return new THREE.Vector3((Math.random() - 0.5) * 24, 0, (Math.random() - 0.5) * 24); },
    menuKamera: kreisen(13, 7, 3),
    update(dt, zeit) {
      for (const k of this.knoepfe) if (k.mesh && k.mesh.userData.portal) k.mesh.material.emissiveIntensity = 0.7 + Math.sin(zeit * 3 + k.pos.x) * 0.25;
      for (const g of galerie) {
        const meins = g.typ === this.gewaehlt;
        g.m.rotation.y = meins ? Math.sin(zeit * 1.5) * 0.4 : zeit * 0.6 + g.x;   // meins schaut nach vorne und wackelt
        g.m.position.y = 1.15 + (meins ? Math.abs(Math.sin(zeit * 4)) * 0.15 : 0);
        if (g.m.userData.wackel) g.m.userData.wackel(zeit + g.x);
        if (g.m.userData.pose) g.m.userData.pose(zeit + g.x);
      }
      if (wahlRing) wahlRing.rotation.z = zeit;
    },
    klang(s) { const f = 1800 + Math.random() * 1400; s.ton(f, 0.12, 0.04, 'sine', f * 1.4); s.ton(f * 1.1, 0.1, 0.035, 'sine', f * 0.8, 0.16); },   // 🐦 Vögel
  };

  // =====================================================================
  //  🌴 Extras für den Urwald: Felshöhle mit Kristallen, Dschungel-Hütten
  // =====================================================================
  const urwaldExtra = () => {
    hoehle(-31, -31, [
      '########',
      '##K..O##',
      '#..##..#',
      '..#  #..',
    ], MAT.fels);
    haus({ x0: -25, z0: -16, x1: -19, z1: -11, wm: MAT.holzwand, dm: MAT.holzBrett, bm: MAT.holzBrett, art: 'holz', oeff: [{ s: 's', m: 0.5, t: 'tuer' }, { s: 'w', m: 0.5, t: 'fenster' }, { s: 'o', m: 0.5, t: 'fenster' }, { s: 'n', m: 0.3, t: 'tuer' }] });
    bett(-24.7, -15.7, -22.8, -14.6); tisch(-20.5, -14, 1.2, 0.8);
    // Zwei Stockwerke, an der Felswand – dahinter eine enge Gasse
    haus({ x0: 25, z0: -15, x1: 30.4, z1: -8.5, stock: 2, wm: MAT.holzwand, dm: MAT.holzBrett, bm: MAT.holzBrett, art: 'holz', oeff: [{ s: 'w', m: 0.5, t: 'tuer' }, { s: 'n', m: 0.5, t: 'fenster' }, { s: 's', m: 0.4, t: 'tuer' }, { s: 'w', m: 0.4, t: 'fenster', st: 1 }, { s: 'o', m: 0.5, t: 'fenster', st: 1 }] });
    regal(25.3, -14.7, 27.5, -14.3, 2.2); tisch(28.5, -12, 1.2, 0.8);

    // ===== 🌍 Die neuen Gebiete außen herum (Karte geht jetzt bis ±48) =====
    // 💦 Norden: Felsklippe mit Wasserfall und Teich
    kiste(-14, 0, -48, 14, 15, -43, MAT.fels, 'stein');
    kiste(-14, 0, -43, -7, 5, -40, MAT.fels, 'stein'); kiste(-14, 5, -43, -9, 9, -41.5, MAT.fels, 'stein');
    kiste(7, 0, -43, 14, 7, -40, MAT.fels, 'stein'); kiste(9, 7, -43, 14, 11, -41.5, MAT.fels, 'stein');
    kiste(-3, 14.6, -44, 3, 15.4, -42.6, MAT.fels, 'stein');   // Kante oben
    const fallTex = malTextur(64, (g, n, z) => { g.fillStyle = '#7fd0f5'; g.fillRect(0, 0, n, n); for (let i = 0; i < 40; i++) { g.fillStyle = z() < 0.5 ? '#ffffff' : '#bfe8ff'; g.fillRect(z() * n, z() * n, 2 + z() * 3, 8 + z() * 20); } });
    fallTex.repeat.set(2, 4);
    urwaldDaten.fall = fallTex;
    const fall = deko(new THREE.PlaneGeometry(4.6, 15), M({ map: fallTex, transparent: true, opacity: 0.85, emissive: 0x4aa0d0, emissiveIntensity: 0.3 }), 0, 7.5, -42.55, false);
    fall.receiveShadow = false;
    const teich = deko(new THREE.CircleGeometry(4.8, 28), MAT.wasser, 0, 0.05, -37, false); teich.rotation.x = -Math.PI / 2;
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; if (Math.sin(a) < -0.6) continue; const st = deko(new THREE.DodecahedronGeometry(0.5 + (k % 3) * 0.2, 0), MAT.stein, Math.cos(a) * 5.2, 0.2, -37 + Math.sin(a) * 5.2); st.rotation.set(k, k * 2, 0); }
    kiste(-1.2, 0, -38.2, 1.2, 0.5, -35.8, MAT.fels, 'stein');   // Stein im Teich zum Draufspringen
    // 🏛️ Westen: alte Tempelruine mit Torbogen
    kiste(-46, 0, -14, -36, 1.2, 14, MAT.fels, 'stein');
    kiste(-46, 1.2, -14, -45, 5, 6, MAT.fels, 'stein'); kiste(-46, 1.2, 9, -45, 3.5, 14, MAT.fels, 'stein');
    kiste(-45, 1.2, -14, -38, 4.2, -13, MAT.fels, 'stein'); kiste(-45, 1.2, 13, -40, 2.6, 14, MAT.fels, 'stein');
    for (const z of [-10, -5, 0, 5, 10]) saeule(-37.2, z, 0.5, 1.2, z === 0 ? 2.5 : 5.5 - Math.abs(z) * 0.15, MAT.fels, 'stein');
    kiste(-37.8, 5.5, -10.6, -36.6, 6.1, -4.4, MAT.fels, 'stein');                  // Balken über zwei Säulen
    kiste(-42, 1.2, -3, -41, 6, -2, MAT.fels, 'stein'); kiste(-42, 1.2, 2, -41, 6, 3, MAT.fels, 'stein'); kiste(-42, 6, -3, -41, 7, 3, MAT.fels, 'stein');   // Torbogen
    kiste(-36, 0, -2, -34.8, 0.6, 2, MAT.fels, 'stein');   // Stufe
    kiste(-44, 1.2, 8, -42, 2, 10, MAT.fels, 'stein'); kiste(-40, 1.2, -9, -39, 1.7, -7, MAT.fels, 'stein');
    // 🎋 Osten: Bambuswald (enge Stangen zum Durchschwingen)
    const bz = zufall(99), bambus = [];
    for (let x = 35; x <= 45.5; x += 2.1) for (let z = -32; z <= 16; z += 2.1) {
      const px = x + (bz() - 0.5) * 1.2, pz = z + (bz() - 0.5) * 1.2;
      if (bz() < 0.18) continue;
      bambus.push([px, pz, 7 + bz() * 5]);
    }
    stangen(bambus, 0.13, MAT.bambus, 'holz');
    streuen(bambus.length * 2, new THREE.ConeGeometry(0.5, 1.6, 4), MAT.blatt2, z => { const b = bambus[Math.floor(z() * bambus.length)]; return [b[0] + (z() - 0.5) * 0.6, b[2] - z() * 2, b[1] + (z() - 0.5) * 0.6, 0.8 + z() * 0.6]; });
    // 🌳 Südwesten: Urwaldriesen mit Hängebrücken
    const rb = [[-42, 34], [-34, 34], [-34, 42.5], [-43, 42.5]];
    for (const [x, z] of rb) riesenBaum(x, z, 1.2, 15, [[6, 2.2], [11, 1.6]]);
    kiste(-39.8, 6, 33.5, -36.2, 6.25, 34.5, MAT.holzBrett, 'holz');
    kiste(-34.5, 6, 36.2, -33.5, 6.25, 40.3, MAT.holzBrett, 'holz');
    kiste(-40.8, 6, 42, -36.2, 6.25, 43, MAT.holzBrett, 'holz');
    kiste(-37.2, 11, 34, -36, 11.2, 42.5, MAT.holzBrett, 'holz');   // hoher Steg quer drüber
    // 🍄 Südosten: Pilz-Lichtung und Felsbogen
    for (const [x, z, g] of [[34, 34, 1], [40, 40, 1.3], [44, 33, 0.9], [36, 44, 1.1]]) pilz(x, z, g);
    kiste(40, 0, 30, 42, 6, 32, MAT.fels, 'stein'); kiste(44, 0, 30, 46, 7, 32, MAT.fels, 'stein'); kiste(40, 6, 30, 46, 7.5, 32, MAT.fels, 'stein');
    // 🌳 Nordost + Nordwest: noch mehr Kletterbäume
    for (const [x, z] of [[24, -38], [34, -42], [42, -36], [-24, -40], [-34, -36], [-42, -42], [42, 24], [-42, 24]]) riesenBaum(x, z, 0.8, 10, [[4, 1.8]]);
    // 🪢 Lianen an den Felswänden
    const lz = zufall(5);
    for (let k = 0; k < 60; k++) {
      const seite = k % 4, t = (lz() - 0.5) * 92, l = 3 + lz() * 5;
      const [x, z] = seite === 0 ? [-47.9, t] : seite === 1 ? [47.9, t] : seite === 2 ? [t, -47.9] : [t, 47.9];
      deko(new THREE.CylinderGeometry(0.05, 0.05, l, 5), MAT.blatt, x, 9 - l / 2, z, false);
    }
    // 🌿 Gras, Farne, Blumen, Steine überall
    const frei = (z) => { const x = (z() - 0.5) * 94, zz = (z() - 0.5) * 94; if (belegt(x, zz) || (zz > 24.6 && zz < 29.4) || Math.hypot(x, zz + 37) < 5) return null; return [x, zz]; };
    streuen(2600, new THREE.ConeGeometry(0.07, 0.5, 3), MAT.gras, z => { const p = frei(z); return p && [p[0], 0.2, p[1], 0.8 + z() * 0.8]; });
    streuen(1400, new THREE.ConeGeometry(0.08, 0.4, 3), MAT.gras2, z => { const p = frei(z); return p && [p[0], 0.15, p[1], 0.8 + z() * 0.8]; });
    streuen(260, new THREE.ConeGeometry(0.6, 0.9, 5, 1, true), MAT.blatt2, z => { const p = frei(z); return p && [p[0], 0.4, p[1], 0.7 + z() * 0.8]; }, true);
    const blumeGeo = new THREE.SphereGeometry(0.09, 6, 4);
    for (const farbe of [0xff5a8a, 0xffd23f, 0xb07aff, 0xffffff]) streuen(140, blumeGeo, M({ color: farbe, emissive: farbe, emissiveIntensity: 0.15 }), z => { const p = frei(z); return p && [p[0], 0.25 + z() * 0.15, p[1], 1]; });
    streuen(160, new THREE.DodecahedronGeometry(0.35, 0), MAT.stein, z => { const p = frei(z); return p && [p[0], 0.08, p[1], 0.4 + z() * 1.2, z() * 6, 0.3 + z() * 0.5]; }, true);
    // ✨ Glühwürmchen (nur nachts zu sehen)
    const gp = new Float32Array(300 * 3), gz = zufall(77);
    for (let i = 0; i < 300; i++) { gp[i * 3] = (gz() - 0.5) * 92; gp[i * 3 + 1] = 0.5 + gz() * 4; gp[i * 3 + 2] = (gz() - 0.5) * 92; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    urwaldDaten.gluehen = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xfff27a, size: 0.18, transparent: true, opacity: 0.9 }));
    w.gruppe.add(urwaldDaten.gluehen);
  };
  const urwaldDaten = { fall: null, gluehen: null };
  const urwaldUpdate = (dt, zeit, nacht) => {
    if (urwaldDaten.fall) urwaldDaten.fall.offset.y += dt * 1.6;   // 💦 Wasser fällt
    const g = urwaldDaten.gluehen;
    if (g) {
      g.visible = !!nacht;
      if (nacht) { const p = g.geometry.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) + Math.sin(zeit * 2 + i) * dt * 0.3); p.setX(i, p.getX(i) + Math.cos(zeit * 1.3 + i * 2) * dt * 0.3); } p.needsUpdate = true; }
    }
  };

  // =====================================================================
  //  👻 SPUKSCHLOSS: Nacht, Geister, fliegende Möbel im Rittersaal,
  //  vier Türme, Friedhof, Geistersee und die Hexenstube 🧙
  // =====================================================================
  const TUERME = [[-23, -33], [23, -33], [-23, 9], [23, 9]];
  const spukZeit = () => (Date.now() / 1000) % 100000;   // gleiche Zeit bei allen (online)
  const SP = { flieger: [], wippe: null, buecher: [], moebel: [], geister: [], fledermaeuse: [], augen: [], feuer: [], kerzen: [], blasen: [], hexe: null, kessel: null, kesselLicht: null, kronleuchter: null, besen: null, lacheT: 0, buhT: 0, feuerLicht: null };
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
    geist: new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0xb8d0ff, emissiveIntensity: 0.7, transparent: true, opacity: 0.72, depthWrite: false, roughness: 0.4 }),
    trank: M({ color: 0x6aff4a, emissive: 0x3ad81a, emissiveIntensity: 1.6, roughness: 0.2 }),
    hexeHaut: M({ color: 0x8ac86a, roughness: 0.8 }), hexeKleid: M({ color: 0x5a2a8a, roughness: 0.9 }),
    kuerbis: M({ color: 0xff8a1a, emissive: 0xc85a00, emissiveIntensity: 0.5, roughness: 0.7 }),
    netz: M({ map: malTextur(128, (g, n) => { g.clearRect(0, 0, n, n); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const w = k / 8 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(w) * n * 1.4, Math.sin(w) * n * 1.4); g.stroke(); } for (let r = 16; r < n * 1.4; r += 16) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI / 2); g.stroke(); } }), transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    see: M({ color: 0x2a6a4a, emissive: 0x1a8a5a, emissiveIntensity: 0.5, roughness: 0.1, transparent: true, opacity: 0.8 }),
  };
  fotoMerken({ tempel: [SPM.stein], schach: [SPM.boden], waldboden: [SPM.gras], holz: [SPM.holz, SPM.holzHell] });
  // 🪑 Fliegende Möbel: Aussehen + eine Kollisions-Kiste, die mitfliegt (wer draufsteht, fliegt mit!)
  const moebelTeile = {
    stuhl(g, mat) { const t = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); }; t(new THREE.BoxGeometry(0.6, 0.08, 0.6), 0, 0, 0); t(new THREE.BoxGeometry(0.6, 0.7, 0.07), 0, 0.38, -0.27); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t(new THREE.BoxGeometry(0.06, 0.5, 0.06), a * 0.26, -0.27, b * 0.26); return [0.32, 0.3, 0.32]; },
    tisch(g, mat) { const t = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); }; t(new THREE.BoxGeometry(1.6, 0.1, 1.0), 0, 0, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t(new THREE.BoxGeometry(0.08, 0.7, 0.08), a * 0.72, -0.4, b * 0.42); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 8), SPM.kerze); k.position.set(0, 0.17, 0); g.add(k); return [0.8, 0.4, 0.8]; },
    sofa(g) { const t = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); }; t(new THREE.BoxGeometry(1.9, 0.35, 0.85), SPM.samt, 0, 0, 0); t(new THREE.BoxGeometry(1.9, 0.6, 0.2), SPM.samt, 0, 0.45, -0.35); for (const s of [-1, 1]) t(new THREE.BoxGeometry(0.2, 0.4, 0.85), SPM.samt, s * 0.95, 0.25, 0); for (const s of [-1, 1]) t(new THREE.BoxGeometry(0.08, 0.2, 0.08), SPM.gold, s * 0.85, -0.25, 0.35); return [1.0, 0.35, 1.0]; },
    regal(g) { const t = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); }; t(new THREE.BoxGeometry(1.3, 2.0, 0.08), SPM.holz, 0, 0, -0.2); for (const s of [-1, 1]) t(new THREE.BoxGeometry(0.08, 2.0, 0.45), SPM.holz, s * 0.62, 0, 0); for (let k = 0; k < 4; k++) { t(new THREE.BoxGeometry(1.2, 0.05, 0.45), SPM.holz, 0, -0.95 + k * 0.6, 0); for (let b = 0; b < 7; b++) t(new THREE.BoxGeometry(0.11, 0.38, 0.3), M({ color: [0x8a2a2a, 0x2a4a8a, 0x2a6a3a, 0x8a6a2a, 0x5a2a6a][(b + k) % 5] }), -0.48 + b * 0.16, -0.72 + k * 0.6, 0.02); } return [0.65, 1.0, 0.65]; },
    klavier(g) { const t = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); }; t(new THREE.BoxGeometry(1.6, 1.1, 0.6), SPM.schwarz, 0, 0, -0.1); t(new THREE.BoxGeometry(1.5, 0.06, 0.3), M({ color: 0xf4f4f0 }), 0, -0.05, 0.32); for (let k = 0; k < 10; k++) t(new THREE.BoxGeometry(0.05, 0.05, 0.18), SPM.schwarz, -0.66 + k * 0.15, -0.0, 0.28); for (const s of [-1, 1]) t(new THREE.BoxGeometry(0.1, 0.6, 0.1), SPM.schwarz, s * 0.7, -0.8, 0.3); return [0.85, 0.55, 0.85]; },
    sessel(g) { const t = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); }; t(new THREE.BoxGeometry(0.9, 0.35, 0.85), SPM.samt, 0, 0, 0); t(new THREE.BoxGeometry(0.9, 0.9, 0.2), SPM.samt, 0, 0.55, -0.35); for (const s of [-1, 1]) t(new THREE.BoxGeometry(0.15, 0.45, 0.85), SPM.samt, s * 0.45, 0.3, 0); return [0.5, 0.35, 0.5]; },
  };
  const fliegMoebel = (typ, bahn) => {
    const g = new THREE.Group(); const ext = moebelTeile[typ](g, SPM.holzHell);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.art = 'holz'; w.fassbar.push(o); } });
    w.gruppe.add(g);
    const c = { typ: 'box', x0: 0, y0: -60, z0: 0, x1: 0, y1: -59, z1: 0, bew: { x: 0, y: 0, z: 0 } };
    w.koll.push(c);
    SP.moebel.push({ g, c, ext, bahn, da: false });
  };
  // 👻 Geist: runder Kopf, wehendes Tuch, schwarze Augen, "O"-Mund
  const geistBau = () => {
    const g = new THREE.Group();
    const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 14), SPM.geist); kopf.position.y = 0.35; g.add(kopf);
    const tuch = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 1.1, 18, 1, true), SPM.geist); tuch.position.y = -0.3; g.add(tuch);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, z = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), SPM.geist); z.position.set(Math.cos(a) * 0.68, -0.85, Math.sin(a) * 0.68); z.scale.y = 1.5; g.add(z); }
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), SPM.schwarz); a.position.set(s * 0.19, 0.45, 0.48); a.scale.set(1, 1.5, 0.5); g.add(a); }
    const mund = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), SPM.schwarz); mund.position.set(0, 0.16, 0.5); mund.scale.set(1, 1.3, 0.5); g.add(mund);
    const arme = [];
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.4, 4, 8), SPM.geist); a.position.set(s * 0.6, 0.0, 0.15); a.rotation.z = s * 1.0; g.add(a); arme.push(a); }
    g.userData = { mund, arme };
    w.gruppe.add(g); return g;
  };
  // 🎃 Kürbis mit Gesicht
  const kuerbis = (x, z, gr = 1) => {
    const k = deko(new THREE.SphereGeometry(0.4 * gr, 12, 10), SPM.kuerbis, x, 0.32 * gr, z); k.scale.y = 0.8;
    deko(new THREE.CylinderGeometry(0.05 * gr, 0.06 * gr, 0.15 * gr, 6), M({ color: 0x3a5a1a }), x, 0.68 * gr, z, false);
    const gm = M({ color: 0xffe14a, emissive: 0xffb01a, emissiveIntensity: 2 });
    for (const s of [-1, 1]) { const a = deko(new THREE.ConeGeometry(0.07 * gr, 0.1 * gr, 3), gm, x + s * 0.13 * gr, 0.4 * gr, z + 0.36 * gr, false); a.rotation.x = Math.PI / 2; }
    const m = deko(new THREE.BoxGeometry(0.28 * gr, 0.06 * gr, 0.05), gm, x, 0.22 * gr, z + 0.37 * gr, false);
  };
  // 🖼️ Gemälde, dessen Augen dir folgen 👀
  const gemaelde = (x, y, z, ry, farbe) => {
    const tex = malTextur(128, (g, n) => {
      g.fillStyle = '#2a1a2a'; g.fillRect(0, 0, n, n);
      g.fillStyle = farbe; g.beginPath(); g.ellipse(n / 2, n * 0.95, n * 0.42, n * 0.38, 0, 0, 7); g.fill();       // Schultern
      g.fillStyle = '#8a5a32'; g.beginPath(); g.arc(n / 2, n * 0.45, n * 0.26, 0, 7); g.fill();                   // Affenkopf
      g.fillStyle = '#d8b48a'; g.beginPath(); g.ellipse(n / 2, n * 0.52, n * 0.15, n * 0.12, 0, 0, 7); g.fill();
      for (const s of [-1, 1]) { g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(n / 2 + s * n * 0.09, n * 0.4, n * 0.055, 0, 7); g.fill(); }
      g.fillStyle = '#1a1010'; g.fillRect(n * 0.42, n * 0.58, n * 0.16, 3);
      g.fillStyle = '#d8a83a'; g.fillRect(n * 0.3, n * 0.12, n * 0.4, n * 0.08);   // Krone
    });
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; w.gruppe.add(grp);
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.1), SPM.gold); grp.add(rahmen);
    const bild = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.75), M({ map: tex, roughness: 0.8 })); bild.position.z = 0.06; grp.add(bild);
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), SPM.schwarz); p.position.set(s * 0.105, 0.09, 0.075); grp.add(p);
      SP.augen.push({ p, grp, x0: s * 0.105, y0: 0.09 });
    }
  };
  // 🕯️ Kerze mit flackernder Flamme
  const kerze = (x, y, z, h = 0.3) => {
    deko(new THREE.CylinderGeometry(0.045, 0.05, h, 8), SPM.kerze, x, y + h / 2, z, false);
    const f = deko(new THREE.ConeGeometry(0.035, 0.1, 6), SPM.flamme, x, y + h + 0.05, z, false);
    SP.kerzen.push(f);
  };
  const spukschloss = {
    id: 'spukschloss', name: '👻 Spukschloss', rand: 64,
    stimmung: { himmel: 0x1a1430, nebel: 0x2a2442, near: 14, far: 80, hemi: 0x9a90d0, boden: 0x1a1a24, hemiI: 0.85, sonne: 0.7, sonneFarbe: 0xa8b8ff },
    bauen() {
      SP.flieger.length = SP.buecher.length = SP.moebel.length = SP.geister.length = SP.fledermaeuse.length = SP.augen.length = SP.feuer.length = SP.kerzen.length = SP.blasen.length = 0;
      boden(SPM.gras, 'gras', 200, 60);
      const ST = SPM.stein;
      // 🧱 Burgmauer rundherum
      kiste(-65, 0, -65, 65, 7, -64, ST, 'stein'); kiste(-65, 0, 64, 65, 7, 65, ST, 'stein');
      kiste(-65, 0, -64, -64, 7, 64, ST, 'stein'); kiste(64, 0, -64, 65, 7, 64, ST, 'stein');
      for (let k = -60; k <= 60; k += 4) for (const [x0, z0, x1, z1] of [[k - 0.6, -65, k + 0.6, -64], [k - 0.6, 64, k + 0.6, 65], [-65, k - 0.6, -64, k + 0.6], [64, k - 0.6, 65, k + 0.6]]) kiste(x0, 7, z0, x1, 7.8, z1, ST, 'stein');   // Zinnen
      // Etwas später gebaute Teile um (dx, dz) verschieben (Mesh + Kollision)
      const verschieben = (dx, dz, bau) => {
        const g0 = w.gruppe.children.length, k0 = w.koll.length; bau();
        for (let i = g0; i < w.gruppe.children.length; i++) { const o = w.gruppe.children[i]; o.position.x += dx; o.position.z += dz; }
        for (let i = k0; i < w.koll.length; i++) { const c = w.koll[i]; if (c.typ === 'box') { c.x0 += dx; c.x1 += dx; c.z0 += dz; c.z1 += dz; } else { c.x += dx; c.z += dz; } }
      };
      // 🌕 Mond
      const mond = deko(new THREE.SphereGeometry(9, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false }), -70, 75, -150, false);
      // 🏰 Rittersaal (Hauptschloss) x -20..20, z -30..6, 12 m hoch
      const H = 12, X0 = -20, X1 = 20, Z0 = -30, Z1 = 6;
      const fenster = (m) => ({ m, b: 1.6, u: 3.6, o: 8.4 });
      wandL('x', Z0, X0 - 0.15, X1 + 0.15, 0, H, [fenster(-16), fenster(-7.5), fenster(7.5), fenster(16), { m: -12, b: 2, u: 0, o: 3 }, { m: 12, b: 2, u: 0, o: 3 }], ST, 'stein');
      wandL('x', Z1, X0 - 0.15, X1 + 0.15, 0, H, [{ m: 0, b: 3.8, u: 0, o: 5.4 }, fenster(-13), fenster(13)], ST, 'stein');
      wandL('z', X0, Z0 + 0.15, Z1 - 0.15, 0, H, [{ m: -18, b: 2, u: 0, o: 3 }, fenster(-2)], ST, 'stein');
      wandL('z', X1, Z0 + 0.15, Z1 - 0.15, 0, H, [{ m: -12, b: 2, u: 0, o: 3 }, fenster(-24), fenster(0)], ST, 'stein');
      kiste(X0 - 0.4, H, Z0 - 0.4, X1 + 0.4, H + 0.4, Z1 + 0.4, ST, 'stein');   // Dach
      for (let x = X0; x <= X1; x += 2) { kiste(x - 0.4, H + 0.4, Z0 - 0.4, x + 0.4, H + 1.2, Z0, ST, 'stein'); kiste(x - 0.4, H + 0.4, Z1, x + 0.4, H + 1.2, Z1 + 0.4, ST, 'stein'); }
      for (let z = Z0 + 2; z <= Z1 - 2; z += 2) { kiste(X0 - 0.4, H + 0.4, z - 0.4, X0, H + 1.2, z + 0.4, ST, 'stein'); kiste(X1, H + 0.4, z - 0.4, X1 + 0.4, H + 1.2, z + 0.4, ST, 'stein'); }
      const fb = deko(new THREE.PlaneGeometry(X1 - X0 - 0.3, Z1 - Z0 - 0.3), SPM.boden, 0, 0.02, (Z0 + Z1) / 2, false); fb.rotation.x = -Math.PI / 2;
      const decke = deko(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M({ color: 0x2a2630, roughness: 1 }), 0, H - 0.01, (Z0 + Z1) / 2, false); decke.rotation.x = Math.PI / 2;
      // roter Teppich zur Tür
      const tep = deko(new THREE.PlaneGeometry(3, 34), SPM.samt, 0, 0.03, -11, false); tep.rotation.x = -Math.PI / 2;
      // Galerie oben (Norden + Osten) mit Geländer, Treppe an der Westwand
      // Galerie 1 (4,5 m): Norden, Osten und Westen
      kiste(X0 + 0.15, 4.5, Z0 + 0.15, X1 - 0.15, 4.8, -27, SPM.holz, 'holz');
      kiste(17.8, 4.5, -27, X1 - 0.15, 4.8, 3, SPM.holz, 'holz');
      kiste(X0 + 0.15, 4.5, -27, -17.8, 4.8, -14, SPM.holz, 'holz');
      kiste(-17.8, 4.8, -27.08, 17.8, 5.7, -26.92, SPM.holz, 'holz');
      kiste(17.72, 4.8, -27, 17.88, 5.7, 3, SPM.holz, 'holz');
      kiste(-17.88, 4.8, -27, -17.72, 5.7, -14, SPM.holz, 'holz');
      for (let k = 0; k < 9; k++) kiste(X0 + 0.15, 0, -3.2 - (k + 1) * 1.2, -17.8, 0.5 * (k + 1), -3.2 - k * 1.2, ST, 'stein');   // Treppe hoch
      // Galerie 2 (8,5 m) im Norden – mit Leiter in der Ostecke
      kiste(X0 + 0.15, 8.5, Z0 + 0.15, X1 - 0.15, 8.8, -28, SPM.holz, 'holz');
      kiste(-18, 8.8, -28.08, 18, 9.6, -27.92, SPM.holz, 'holz');
      for (let y = 5.2; y < 8.5; y += 0.5) kiste(18.4, y, -27.9, 19.6, y + 0.07, -27.65, SPM.holzHell, 'holz');
      // schwebende Steinplatten zwischen den Galerien
      for (const [x, y, z] of [[-10, 6.8, -22], [0, 7.4, -20], [10, 6.8, -22], [-14, 3, -6], [14, 3, -6]]) kiste(x - 1, y, z - 1, x + 1, y + 0.3, z + 1, ST, 'stein');
      // 🔥 Kamin
      kiste(-2.4, 0, Z0 + 0.15, -1.6, 3.4, Z0 + 1.2, ST, 'stein'); kiste(1.6, 0, Z0 + 0.15, 2.4, 3.4, Z0 + 1.2, ST, 'stein'); kiste(-2.6, 3.0, Z0 + 0.15, 2.6, 3.6, Z0 + 1.4, ST, 'stein');
      for (let k = 0; k < 5; k++) SP.feuer.push(deko(new THREE.ConeGeometry(0.25, 0.9, 7), SPM.flamme, -0.8 + k * 0.4, 0.45, Z0 + 0.7, false));
      SP.feuerLicht = new THREE.PointLight(0xff8a3a, 14, 16, 1.6); SP.feuerLicht.position.set(0, 1.5, Z0 + 2); w.gruppe.add(SP.feuerLicht);
      // 🔥 Wandfackeln im großen Saal
      for (const [x, z] of [[-19.6, -22], [-19.6, 0], [19.6, -20], [19.6, -4]]) {
        const nx = Math.abs(x) > 19 ? -Math.sign(x) * 0.25 : 0, nz = Math.abs(x) > 19 ? 0 : -0.25;
        deko(new THREE.CylinderGeometry(0.05, 0.08, 0.6, 6), SPM.holz, x + nx, 3.2, z + nz, false).rotation.set(nz ? 0.5 : 0, 0, nx ? -Math.sign(nx) * 0.5 : 0);
        SP.feuer.push(deko(new THREE.ConeGeometry(0.1, 0.35, 6), SPM.flamme, x + nx * 1.6, 3.65, z + nz * 1.6, false));
        const l = new THREE.PointLight(0xffa050, 9, 15, 1.6); l.position.set(x + nx * 3, 3.8, z + nz * 3); w.gruppe.add(l);
      }
      // 🖼️ Gemälde mit Augen
      gemaelde(X0 + 0.22, 2.6, 1.5, Math.PI / 2, '#3a4a8a');
      gemaelde(X1 - 0.22, 2.6, -6, -Math.PI / 2, '#8a2a3a');
      gemaelde(-4.6, 2.6, Z0 + 0.22, 0, '#2a6a4a');
      gemaelde(4.6, 2.6, Z0 + 0.22, 0, '#6a3a8a');
      gemaelde(X0 + 0.22, 2.6, -8, Math.PI / 2, '#8a6a2a');
      gemaelde(-6, 6.6, Z0 + 0.22, 0, '#5a2a2a');
      gemaelde(6, 6.6, Z0 + 0.22, 0, '#2a4a6a');
      // ⚔️ Ritterrüstungen
      for (const x of [-16, -11, -6, 6, 11, 16]) {
        kiste(x - 0.3, 0, Z1 - 0.9, x + 0.3, 1.9, Z1 - 0.4, M({ color: 0x9aa2aa, metalness: 0.35, roughness: 0.4 }), 'stein');
        deko(new THREE.SphereGeometry(0.25, 12, 10), M({ color: 0x9aa2aa, metalness: 0.35, roughness: 0.4 }), x, 2.15, Z1 - 0.65);
        deko(new THREE.BoxGeometry(0.3, 0.04, 0.05), SPM.schwarz, x, 2.18, Z1 - 0.92, false);
        deko(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 6), SPM.holz, x + 0.42, 1.4, Z1 - 0.65);
        deko(new THREE.ConeGeometry(0.07, 0.3, 6), M({ color: 0xc8ccd2, metalness: 0.4 }), x + 0.42, 2.9, Z1 - 0.65, false);
      }
      // 🕯️ Kerzen auf der Galerie + Spinnweben in den Ecken
      for (let x = -17; x <= 17; x += 4.25) kerze(x, 4.8, -28.8);
      for (let x = -15; x <= 15; x += 6) kerze(x, 8.8, -29.3);
      for (const [x, y, z, ry] of [[X0 + 0.2, H - 0.2, Z0 + 0.2, 0], [X1 - 0.2, H - 0.2, Z0 + 0.2, -Math.PI / 2], [X0 + 0.2, H - 0.2, Z1 - 0.2, Math.PI / 2], [X1 - 0.2, H - 0.2, Z1 - 0.2, Math.PI]]) { const n = deko(new THREE.PlaneGeometry(2.4, 2.4), SPM.netz, x, y, z, false); n.rotation.set(Math.PI, ry + Math.PI / 4, 0); n.position.y -= 1.0; }
      // 💡 Kronleuchter (schwingt! man kann sich draufstellen)
      SP.kronleuchter = (() => {
        const g = new THREE.Group(); w.gruppe.add(g);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 8, 24), SPM.gold); ring.rotation.x = Math.PI / 2; g.add(ring);
        const platte = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.12, 18), SPM.eisen); g.add(platte);
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const kz = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.25, 8), SPM.kerze); kz.position.set(Math.cos(a) * 1.15, 0.18, Math.sin(a) * 1.15); g.add(kz); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 6), SPM.flamme); fl.position.set(Math.cos(a) * 1.15, 0.36, Math.sin(a) * 1.15); g.add(fl); SP.kerzen.push(fl); }
        const kette = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), SPM.eisen); w.gruppe.add(kette);
        const licht = new THREE.PointLight(0xffc070, 10, 18, 1.6); g.add(licht); licht.position.y = 0.4;
        g.traverse(o => { if (o.isMesh) { o.userData.art = 'holz'; w.fassbar.push(o); } });
        const c = { typ: 'box', x0: 0, y0: -60, z0: 0, x1: 0, y1: -59, z1: 0, bew: { x: 0, y: 0, z: 0 } }; w.koll.push(c);
        return { g, kette, c, da: false };
      })();
      // 🪑 Fliegende Möbel im Saal
      [['stuhl', 0, -12, 7.5, 1.8, 0.22, 0], ['stuhl', 0, -12, 7.5, 2.8, 0.22, 2.1], ['stuhl', 0, -12, 9.5, 4.2, -0.17, 1], ['stuhl', 0, -12, 4, 7.2, 0.3, 4.2],
        ['tisch', 0, -12, 5, 2.6, -0.12, 3.1], ['sofa', 0, -12, 10.5, 5.4, 0.1, 0.5], ['regal', 0, -12, 9, 8.6, -0.08, 2.6], ['klavier', 0, -12, 5.5, 9.4, 0.14, 5],
        ['sessel', 0, -12, 3, 4, -0.25, 1.7], ['tisch', 0, -12, 8.5, 7.4, 0.09, 4.5], ['stuhl', 0, -12, 12, 3.2, 0.12, 3.6], ['sessel', 0, -12, 12, 6.2, -0.11, 0.9],
        ['sofa', 0, -12, 6.5, 10.2, -0.09, 1.3], ['stuhl', 0, -12, 2, 9.8, 0.35, 2.9], ['tisch', 0, -12, 11, 9.6, 0.07, 5.6], ['klavier', 0, -12, 13, 1.6, -0.06, 3.3]]
        .forEach(([typ, cx, cz, r, h, om, ph]) => fliegMoebel(typ, { cx, cz, r, h, om, ph }));
      // 🗼 Vier Türme mit Plattformen und Spitzdach
      for (const [tx, tz] of TUERME) {
        saeule(tx, tz, 3, 0, 20, ST, 'stein');
        for (const y of [5.5, 10.5, 15.5]) saeule(tx, tz, 3.45, y, y + 0.3, SPM.holz, 'holz');
        saeule(tx, tz, 3.6, 20, 20.35, ST, 'stein');
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; kiste(tx + Math.cos(a) * 3.3 - 0.35, 20.35, tz + Math.sin(a) * 3.3 - 0.35, tx + Math.cos(a) * 3.3 + 0.35, 21.2, tz + Math.sin(a) * 3.3 + 0.35, ST, 'stein'); }
        for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) saeule(tx + a * 2.3, tz + b * 2.3, 0.18, 20.35, 23.5, SPM.holz, 'holz');
        const dach = deko(new THREE.ConeGeometry(4.3, 5.5, 8), M({ color: 0x3a2a5a, roughness: 0.8 }), tx, 26.2, tz); dach.castShadow = true;
        for (let k = 0; k < 3; k++) { const f = deko(new THREE.BoxGeometry(0.5, 0.9, 0.1), M({ color: 0xffd23f, emissive: 0xffb01a, emissiveIntensity: 0.9 }), tx + Math.cos(k * 2.1) * 3.02, 3 + k * 5, tz + Math.sin(k * 2.1) * 3.02, false); f.rotation.y = -k * 2.1 + Math.PI / 2; }
        deko(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), SPM.eisen, tx, 29.6, tz, false);
        deko(new THREE.BoxGeometry(0.8, 0.5, 0.02), M({ color: 0x8a1a8a, side: THREE.DoubleSide }), tx + 0.4, 30, tz, false);
      }
      // 🧙 Hexenstube (Osten) – grünes Licht, Kessel zum Draufspringen (wird am Ende um 9/−5 verschoben)
      verschieben(9, -5, () => {
      haus({ moebel: false, x0: 20, z0: -15, x1: 32, z1: -1, sh: 5, wm: ST, dm: M({ color: 0x3a2a4a, roughness: 0.9 }), bm: M({ map: TEX.holzwand, color: 0x6a5a5a, roughness: 0.9 }), art: 'stein', licht: 0x7aff6a,
        oeff: [{ s: 'w', m: 0.5, t: 'tuer' }, { s: 'n', m: 0.5, t: 'fenster' }, { s: 'o', m: 0.3, t: 'fenster' }, { s: 's', m: 0.7, t: 'fenster' }] });
      const hdach = deko(new THREE.ConeGeometry(9.6, 5, 4), M({ color: 0x4a2a6a, roughness: 0.9 }), 26, 8.2, -8); hdach.rotation.y = Math.PI / 4; hdach.rotation.z = 0.08;
      deko(new THREE.CylinderGeometry(0.4, 0.5, 3, 8), ST, 29, 7, -11);   // schiefer Schornstein
      schild(['🧙 Hexenstube', 'Hihihi!'], 19.6, 3.3, -8, -Math.PI / 2, 2.6, '#9dff6a', 1.1);
      // Kessel
      const KX = 25.6, KZ = -8;
      saeule(KX, KZ, 1.0, 0.3, 1.15, SPM.eisen, 'stein');
      w.koll.push({ typ: 'zyl', x: KX, z: KZ, r: 0.95, y0: 1.15, y1: 1.4, huepf: true });   // 🧪 Zaubertrank = Trampolin!
      deko(new THREE.TorusGeometry(1.0, 0.09, 8, 24), SPM.eisen, KX, 1.17, KZ).rotation.x = Math.PI / 2;
      const trank = deko(new THREE.CircleGeometry(0.95, 24), SPM.trank, KX, 1.12, KZ, false); trank.rotation.x = -Math.PI / 2;
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; deko(new THREE.BoxGeometry(0.12, 0.35, 0.12), SPM.eisen, KX + Math.cos(a) * 0.8, 0.15, KZ + Math.sin(a) * 0.8, false); }
      for (let k = 0; k < 4; k++) { const s = deko(new THREE.BoxGeometry(1.4, 0.14, 0.14), SPM.holz, KX, 0.08, KZ, false); s.rotation.y = k * 0.8; }
      for (let k = 0; k < 4; k++) SP.feuer.push(deko(new THREE.ConeGeometry(0.18, 0.45, 6), SPM.flamme, KX + (k - 1.5) * 0.3, 0.25, KZ + ((k % 2) - 0.5) * 0.3, false));
      for (let k = 0; k < 10; k++) SP.blasen.push({ m: deko(new THREE.SphereGeometry(0.08, 8, 6), SPM.trank, KX, 1.15, KZ, false), x: (Math.random() - 0.5) * 1.4, z: (Math.random() - 0.5) * 1.4, t: Math.random() });
      SP.kesselLicht = new THREE.PointLight(0x6aff4a, 8, 9, 1.5); SP.kesselLicht.position.set(KX, 2.2, KZ); w.gruppe.add(SP.kesselLicht);
      SP.kessel = { x: KX, z: KZ };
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
      // Regale mit Zaubertränken, Zauberbuch, Besen, schwarze Katze
      regal(21.3, -13.7, 25, -13.2, 2.4, SPM.holz); regal(26.5, -2.8, 30.6, -2.3, 2.4, SPM.holz);
      const trankFarben = [0xff3a8a, 0x3ad8ff, 0xffe14a, 0x9a5aff, 0x6aff4a, 0xff8a1a];
      for (const [x0, z0] of [[21.6, -13.45], [26.8, -2.55]]) for (let k = 1; k < 5; k++) for (let b = 0; b < 6; b++) {
        const c = trankFarben[(b + k) % 6], x = x0 + b * 0.6 + 0.2, y = k * 0.55 + 0.06;
        deko(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 8), M({ color: c, emissive: c, emissiveIntensity: 0.7, transparent: true, opacity: 0.85 }), x, y + 0.12, z0, false);
        deko(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 6), SPM.holzHell, x, y + 0.28, z0, false);
      }
      kiste(29.2, 0, -12.6, 30.2, 1.1, -11.8, SPM.holz, 'holz');   // Pult
      const buch = deko(new THREE.BoxGeometry(0.8, 0.06, 0.55), M({ color: 0xf0e4c8 }), 29.7, 1.15, -12.2, false); buch.rotation.y = 0.2;
      deko(new THREE.BoxGeometry(0.84, 0.04, 0.6), M({ color: 0x6a1a2a }), 29.7, 1.12, -12.2, false).rotation.y = 0.2;
      kerze(29.15, 1.1, -11.8, 0.25); kerze(30.15, 1.1, -12.5, 0.3); kerze(22, 2.46, -13.45, 0.2);
      const besen = new THREE.Group(); besen.position.set(30.6, 1.0, -6); besen.rotation.z = 0.35; w.gruppe.add(besen);
      besen.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2, 6), SPM.holzHell)); const bs = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 10), M({ color: 0xc8a050 })); bs.position.y = -1.1; besen.add(bs);
      SP.besen = (() => { const g = new THREE.Group(); w.gruppe.add(g); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), SPM.holzHell)); const b = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 10), M({ color: 0xc8a050 })); b.position.y = -1.05; g.add(b); return g; })();
      const katze = new THREE.Group(); katze.position.set(23.2, 2.5, -13.45); w.gruppe.add(katze);
      const kt = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); katze.add(o); return o; };
      kt(new THREE.SphereGeometry(0.18, 10, 8), SPM.schwarz, 0, 0.17, 0).scale.y = 1.2; kt(new THREE.SphereGeometry(0.13, 10, 8), SPM.schwarz, 0, 0.42, 0.05);
      for (const s of [-1, 1]) { kt(new THREE.ConeGeometry(0.05, 0.1, 4), SPM.schwarz, s * 0.08, 0.55, 0.04); kt(new THREE.SphereGeometry(0.025, 6, 4), M({ color: 0xffe14a, emissive: 0xffd21a, emissiveIntensity: 1.5 }), s * 0.05, 0.44, 0.16); }
      kt(new THREE.TorusGeometry(0.15, 0.03, 6, 12, Math.PI), SPM.schwarz, 0, 0.1, -0.18).rotation.y = Math.PI / 2;
      for (let k = 0; k < 4; k++) { const kr = deko(new THREE.ConeGeometry(0.12, 0.4, 6), M({ color: 0x5a7a3a }), 22.5 + k * 1.8, 4.6, -5, false); kr.rotation.x = Math.PI; }   // Kräuterbündel
      });
      SP.kessel = { x: SP.kessel.x + 9, z: SP.kessel.z - 5 };
      // 📚 Westflügel: Spuk-Bibliothek mit 2 Stockwerken und fliegenden Büchern
      haus({ moebel: false, x0: -38, z0: -28, x1: -24, z1: -8, stock: 2, sh: 5, wm: ST, dm: ST, bm: SPM.boden, art: 'stein', licht: 0xffc890,
        oeff: [{ s: 'o', m: 0.5, t: 'tuer' }, { s: 'n', m: 0.5, t: 'tuer' }, { s: 'w', m: 0.3, t: 'fenster' }, { s: 'w', m: 0.7, t: 'fenster' }, { s: 'n', m: 0.3, t: 'fenster', st: 1 }, { s: 's', m: 0.5, t: 'fenster', st: 1 }, { s: 'w', m: 0.5, t: 'fenster', st: 1 }] });
      schild(['📚 Bibliothek', 'Psst … die Bücher fliegen!'], -23.6, 3.6, -15, Math.PI / 2, 2.8, '#ffd88a', 1.1);
      const buchFarben = [0x8a2a2a, 0x2a4a8a, 0x2a6a3a, 0x8a6a2a, 0x5a2a6a, 0x3a3a3a];
      for (let st = 0; st < 2; st++) {
        const y0 = st * 5 + (st ? 0.27 : 0);
        for (const [x0, z0, x1, z1] of [[-37.6, -27.6, -32.4, -27], [-29.6, -27.6, -26.5, -27], [-37.6, -9, -30.5, -8.4], [-37.6, -26, -37, -20], [-37.6, -16, -37, -10]]) {
          const lang = x1 - x0 > z1 - z0;
          for (let y = 0.55; y < 4.2; y += 0.55) for (let b = 0; b < (lang ? x1 - x0 : z1 - z0) / 0.14 - 1; b++) {
            if (Math.random() < 0.12) continue;
            const c = buchFarben[(b * 7 + Math.round(y * 3)) % 6], hb = 0.32 + Math.random() * 0.14;
            deko(new THREE.BoxGeometry(lang ? 0.11 : 0.3, hb, lang ? 0.3 : 0.11), M({ color: c, roughness: 0.8 }), lang ? x0 + 0.1 + b * 0.14 : (x0 + x1) / 2, y0 + y + 0.07 + hb / 2, lang ? (z0 + z1) / 2 : z0 + 0.1 + b * 0.14, false);
          }
          // Regal (auch im 2. Stock): Bretter + Seitenwände, alles zum Klettern
          for (let y = 0; y <= 4.2; y += 0.55) kiste(x0, y0 + y, z0, x1, y0 + y + 0.06, z1, SPM.holz, 'holz');
          for (const e of [0, 1]) lang ? kiste(e ? x1 - 0.06 : x0, y0, z0, e ? x1 : x0 + 0.06, y0 + 4.26, z1, SPM.holz, 'holz') : kiste(x0, y0, e ? z1 - 0.06 : z0, x1, y0 + 4.26, e ? z1 : z0 + 0.06, SPM.holz, 'holz');
        }
      }
      kiste(-32, 0, -19, -29, 0.8, -17, SPM.holz, 'holz');   // Lesetisch
      kerze(-31.5, 0.8, -18.5, 0.3); kerze(-29.5, 0.8, -17.5, 0.25);
      const lb = deko(new THREE.BoxGeometry(0.9, 0.05, 0.6), M({ color: 0xf0e4c8 }), -30.5, 0.85, -18, false); lb.rotation.y = 0.3;
      // fliegende Bücher (schlagen mit den Seiten wie Flügel)
      for (let k = 0; k < 14; k++) {
        const g = new THREE.Group(); w.gruppe.add(g);
        const c = M({ color: buchFarben[k % 6], roughness: 0.8 }), papier = M({ color: 0xf4ecd8, roughness: 0.9 });
        const seiten = [];
        for (const sx of [-1, 1]) { const s2 = new THREE.Group(); g.add(s2); const d = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.32), c); d.position.x = sx * 0.12; s2.add(d); const pp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.3), papier); pp.position.set(sx * 0.11, 0.02, 0); s2.add(pp); seiten.push(s2); }
        SP.buecher.push({ g, seiten, cx: -31, cz: -18, r: 1.5 + (k % 5) * 1.0, y: 1.5 + (k % 7) * 1.1, om: (k % 2 ? 1 : -1) * (0.5 + (k % 3) * 0.2), ph: k * 0.9 });
      }
      // =================================================================
      // 🏰 NORDFLÜGEL: langer Gang mit 7 Zimmern (Speisesaal, Musikzimmer, Waffenkammer,
      //    Schlafzimmer, Thronsaal, Spukküche, Kerker) – Türen vom Rittersaal und von der Bibliothek
      // =================================================================
      {
        const FH = 5.2, FX0 = -36, FX1 = 34, FZ0 = -62, FZ1 = -37, GZ0 = -50, GZ1 = -46;   // Gang: z -50..-46
        const tuer = m => ({ m, b: 1.8, u: 0, o: 2.8 }), fen = m => ({ m, b: 1.3, u: 1.5, o: 3.2 });
        // Außenwände
        wandL('x', FZ0, FX0 - 0.15, FX1 + 0.15, 0, FH, [fen(-30), fen(-21), fen(-10), fen(-1), fen(9), fen(16), fen(27)], ST, 'stein');
        wandL('x', FZ1, FX0 - 0.15, -14, 0, FH, [tuer(-31), fen(-25), fen(-19)], ST, 'stein');   // Speisesaal (Tür zur Bibliothek)
        wandL('x', FZ1, -10, 10, 0, FH, [fen(-5), fen(5)], ST, 'stein');                            // Musikzimmer
        wandL('x', FZ1, 14, FX1 + 0.15, 0, FH, [fen(19), fen(29)], ST, 'stein');                     // Waffenkammer
        wandL('z', FX0, FZ0 + 0.15, FZ1 - 0.15, 0, FH, [fen(-56), tuer(-48), fen(-41)], ST, 'stein');
        wandL('z', FX1, FZ0 + 0.15, FZ1 - 0.15, 0, FH, [fen(-56), tuer(-48), fen(-41)], ST, 'stein');
        // Gang-Wände mit Türen in jedes Zimmer
        wandL('x', GZ0, FX0 + 0.15, FX1 - 0.15, 0, FH, [tuer(-26), tuer(-6), tuer(12), tuer(27)], ST, 'stein');
        wandL('x', GZ1, FX0 + 0.15, -14, 0, FH, [tuer(-25)], ST, 'stein');
        wandL('x', GZ1, -10, 10, 0, FH, [tuer(0)], ST, 'stein');
        wandL('x', GZ1, 14, FX1 - 0.15, 0, FH, [tuer(24)], ST, 'stein');
        // Durchgänge Rittersaal → Gang (bei x = ±12) und Zwischenwände
        for (const s of [-1, 1]) for (const x of [s * 10, s * 14]) wandL('z', x, -46, -30.15, 0, FH, Math.abs(x) === 10 ? [] : [tuer(-41.5)], ST, 'stein');
        for (const x of [-16, 4, 20]) wandL('z', x, FZ0 + 0.15, GZ0 - 0.15, 0, FH, [tuer(x === 20 ? -53 : -56)], ST, 'stein');   // Nordzimmer untereinander verbunden
        // Dach (begehbar) + Zinnen, Dach über den Durchgängen
        kiste(FX0 - 0.35, FH, FZ0 - 0.35, FX1 + 0.35, FH + 0.3, FZ1 + 0.35, ST, 'stein');
        for (const s of [-1, 1]) kiste(Math.min(s * 10, s * 14) - 0.15, FH, -37, Math.max(s * 10, s * 14) + 0.15, FH + 0.3, -30.2, ST, 'stein');
        for (let x = FX0; x <= FX1; x += 2.5) { kiste(x - 0.4, FH + 0.3, FZ0 - 0.35, x + 0.4, FH + 1.1, FZ0, ST, 'stein'); kiste(x - 0.4, FH + 0.3, FZ1, x + 0.4, FH + 1.1, FZ1 + 0.35, ST, 'stein'); }
        // Durchgang Bibliothek → Speisesaal (x -32..-30)
        for (const x of [-32.2, -29.8]) kiste(x - 0.15, 0, -37, x + 0.15, 3.4, -28.15, ST, 'stein');
        kiste(-32.4, 3.4, -37, -29.6, 3.7, -28.15, ST, 'stein');
        // Böden + dunkle Decken
        const bodenFl = (x0, z0, x1, z1, mat) => { const b = deko(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, 0.025, (z0 + z1) / 2, false); b.rotation.x = -Math.PI / 2; };
        const holzBoden = M({ map: TEX.holzwand, color: 0x8a6a5a, roughness: 0.9 }), steinBoden = M({ map: TEX.fels2, color: 0x8a8a8a, roughness: 1 });
        bodenFl(FX0, GZ0, FX1, GZ1, SPM.boden); bodenFl(-36, -46, -14, -37, holzBoden); bodenFl(-10, -46, 10, -37, holzBoden); bodenFl(14, -46, 34, -37, steinBoden);
        bodenFl(-36, -62, -16, -50, holzBoden); bodenFl(-16, -62, 4, -50, SPM.boden); bodenFl(4, -62, 20, -50, SPM.boden); bodenFl(20, -62, 34, -50, steinBoden);
        bodenFl(-14, -46, -10, -30, SPM.boden); bodenFl(10, -46, 14, -30, SPM.boden);
        const dk = deko(new THREE.PlaneGeometry(FX1 - FX0, FZ1 - FZ0), M({ color: 0x2a2630, roughness: 1 }), (FX0 + FX1) / 2, FH - 0.01, (FZ0 + FZ1) / 2, false); dk.rotation.x = Math.PI / 2;
        const tep = deko(new THREE.PlaneGeometry(68, 1.6), SPM.samt, -1, 0.04, -48, false); tep.rotation.x = -Math.PI / 2;   // langer roter Teppich im Gang
        // 💡 Licht: eins pro Zimmer (warm), Kerker grünlich
        for (const [x, z, c, st] of [[-25, -41.5, 0xffc080, 9], [0, -41.5, 0xd0a0ff, 8], [24, -41.5, 0xffb070, 8], [-26, -56, 0xffb0c0, 8], [-6, -56, 0xffd070, 10], [12, -56, 0xff9a50, 9], [27, -56, 0x7aff9a, 7], [-18, -48, 0xffa050, 7], [16, -48, 0xffa050, 7]]) {
          const l = new THREE.PointLight(c, st * 1.8, 19, 1.3); l.position.set(x, FH - 1, z); w.gruppe.add(l);
          deko(LAMPE_GEO, M({ color: c, emissive: c, emissiveIntensity: 1.5 }), x, FH - 0.35, z, false);
        }
        // Schilder an den Türen (vom Gang aus lesbar)
        for (const [t, x, z, ry, f] of [['🍽️ Speisesaal', -25, -46.2, Math.PI, '#ffd08a'], ['🎹 Musikzimmer', 0, -46.2, Math.PI, '#d8b0ff'], ['⚔️ Waffenkammer', 24, -46.2, Math.PI, '#ffb070'],
          ['🛏️ Schlafzimmer', -26, -49.8, 0, '#ffb0c8'], ['👑 Thronsaal', -6, -49.8, 0, '#ffe14a'], ['🍳 Spukküche', 12, -49.8, 0, '#ff9a50'], ['⛓️ Kerker', 27, -49.8, 0, '#7aff9a']])
          schild([t], x, 3.6, z, ry, 2.4, f, 0.7);
        // Gang: Rüstungen + Fackeln
        for (const x of [-32, -16, 6, 20, 31]) { kiste(x - 0.3, 0, -46.9, x + 0.3, 1.9, -46.4, M({ color: 0x9aa2aa, metalness: 0.35, roughness: 0.4 }), 'stein'); deko(new THREE.SphereGeometry(0.25, 12, 10), M({ color: 0x9aa2aa, metalness: 0.35, roughness: 0.4 }), x, 2.15, -46.65); }
        for (const x of [-30, -12, 8, 24]) SP.feuer.push(deko(new THREE.ConeGeometry(0.1, 0.35, 6), SPM.flamme, x, 3.4, -49.6, false));

        // 🍽️ SPEISESAAL: lange Tafel, Stühle, Teller, Kerzenleuchter – zwei Geister essen schon
        kiste(-33, 0.78, -42.3, -17, 0.9, -40.7, SPM.holz, 'holz');
        for (let x = -32.5; x <= -17.5; x += 3) for (const z of [-42, -41]) kiste(x - 0.05, 0, z - 0.05, x + 0.05, 0.78, z + 0.05, SPM.holz, 'holz');
        for (let x = -32; x <= -18; x += 2) for (const s of [-1, 1]) {
          const z = -41.5 + s * 1.3;
          kiste(x - 0.28, 0.45, z - 0.28, x + 0.28, 0.52, z + 0.28, SPM.holz, 'holz');
          kiste(x - 0.28, 0.52, z + s * 0.22, x + 0.28, 1.4, z + s * 0.3, SPM.holz, 'holz');
          deko(new THREE.CylinderGeometry(0.2, 0.17, 0.03, 14), M({ color: 0xf4f0e8, roughness: 0.4 }), x, 0.92, -41.5 + s * 0.45, false);
        }
        for (const x of [-29, -25, -21]) { deko(new THREE.CylinderGeometry(0.05, 0.12, 0.4, 8), SPM.gold, x, 1.1, -41.5, false); for (const d of [-0.18, 0, 0.18]) kerze(x + d, 1.3, -41.5, 0.22); }
        deko(new THREE.SphereGeometry(0.3, 12, 10), M({ color: 0xc87a3a, roughness: 0.6 }), -25, 1.1, -41.5).scale.set(1.3, 0.8, 1);   // Braten 🍗
        regal(-35.6, -45.6, -30, -45, 2.4, SPM.holz);
        // 🎹 MUSIKZIMMER: riesige Orgel mit Pfeifen zum Hochklettern + schwebende Noten
        for (let k = 0; k < 13; k++) { const x = -6 + k, h = 2.2 + Math.sin(k / 12 * Math.PI) * 2.6; saeule(x, -37.9, 0.32, 1.2, h + 1.2, SPM.gold, 'stein'); }
        kiste(-6.6, 0, -38.8, 6.6, 1.2, -37.4, SPM.holz, 'holz');
        kiste(-3, 0.9, -39.8, 3, 1.05, -38.8, SPM.schwarz, 'holz');
        for (let k = 0; k < 20; k++) deko(new THREE.BoxGeometry(0.22, 0.04, 0.5), M({ color: 0xf4f4f0 }), -2.8 + k * 0.29, 1.08, -39.3, false);
        kiste(-1, 0, -41, 1, 0.5, -40.4, SPM.samt, 'holz');   // Hocker
        const notenMat = M({ color: 0xe8d8ff, emissive: 0xa080ff, emissiveIntensity: 1.2 });
        for (let k = 0; k < 8; k++) {
          const g = new THREE.Group(); w.gruppe.add(g);
          const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), notenMat); kopf.scale.set(1.3, 1, 0.6); g.add(kopf);
          const hals = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.03), notenMat); hals.position.set(0.15, 0.25, 0); g.add(hals);
          if (k % 2) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.03), notenMat); f.position.set(0.24, 0.47, 0); f.rotation.z = -0.4; g.add(f); }
          SP.flieger.push({ g, cx: 0, cz: -42, r: 1.5 + (k % 4) * 1.6, y: 2 + (k % 3) * 0.8, om: (k % 2 ? 0.4 : -0.3), ph: k * 0.8, dreh: false });
        }
        // ⚔️ WAFFENKAMMER: Waffenständer, Schilde, Kisten zum Klettern
        const stahlM = M({ color: 0xc8ccd2, metalness: 0.4, roughness: 0.35 });
        for (const z of [-45.5, -37.6]) {
          for (const [a, b] of z < -40 ? [[15, 22.6], [25.4, 33]] : [[15, 33]]) { kiste(a, 0, z - 0.25, b, 0.15, z + 0.25, SPM.holz, 'holz'); kiste(a, 2.2, z - 0.25, b, 2.35, z + 0.25, SPM.holz, 'holz'); }
          for (let x = 15.6; x < 33; x += 0.8) {
            if (z < -40 && x > 22.4 && x < 25.6) continue;   // Platz für die Tür
            const sp = deko(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6), SPM.holz, x, 1.3, z, false);
            const kl = deko(x % 1.6 < 0.8 ? new THREE.ConeGeometry(0.07, 0.35, 4) : new THREE.BoxGeometry(0.08, 0.6, 0.02), stahlM, x, 2.7, z, false);
          }
        }
        for (const [x, c] of [[17, 0xa82a2a], [21, 0x2a5aa8], [25, 0xd8a83a], [29, 0x2a8a4a]]) { const sc = deko(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 16), M({ color: c, metalness: 0.3, roughness: 0.5 }), x, 3.4, -37.45, false); sc.rotation.x = Math.PI / 2; deko(new THREE.SphereGeometry(0.12, 8, 6), SPM.gold, x, 3.4, -37.4, false); }
        for (const [x, z, h] of [[30, -42, 1], [31.2, -42.2, 2], [30.5, -40.6, 1], [18, -41.5, 1.2]]) kiste(x - 0.55, 0, z - 0.55, x + 0.55, h, z + 0.55, SPM.holzHell, 'holz');
        // 🛏️ SCHLAFZIMMER: Himmelbett (ein Geist schläft drin), Schrank, Schaukelstuhl, der von allein schaukelt
        kiste(-35, 0, -61, -31, 0.55, -56.5, SPM.holz, 'holz'); kiste(-34.9, 0.55, -60.9, -31.1, 0.8, -56.6, M({ color: 0x5a2a6a, roughness: 1 }), 'holz');
        kiste(-34.8, 0.8, -60.8, -31.2, 1.0, -59.9, M({ color: 0xf4f0e8 }), 'holz');   // Kissen
        for (const [x, z] of [[-35, -61], [-31, -61], [-35, -56.5], [-31, -56.5]]) saeule(x, z, 0.1, 0, 3.4, SPM.holz, 'holz');
        kiste(-35.15, 3.4, -61.15, -30.85, 3.6, -56.35, SPM.samt, 'holz');   // Himmel (zum Draufklettern)
        for (const x of [-35.1, -30.9]) deko(new THREE.PlaneGeometry(4.5, 2.6), M({ color: 0x8a1a2a, transparent: true, opacity: 0.7, side: THREE.DoubleSide }), x, 2.1, -58.75, false).rotation.y = Math.PI / 2;
        kiste(-21, 0, -61.6, -17.5, 3.2, -60.4, SPM.holz, 'holz');   // Schrank
        kiste(-24, 0, -61.6, -22.2, 1, -60.8, SPM.holz, 'holz');     // Kommode
        const spiegel = deko(new THREE.PlaneGeometry(1.2, 1.6), M({ color: 0x9ab0c8, metalness: 0.5, roughness: 0.05 }), -23.1, 2, -61.75, false);
        SP.wippe = new THREE.Group(); SP.wippe.position.set(-20, 0, -53); w.gruppe.add(SP.wippe);
        { const t2 = (geo, x, y, z) => { const m = new THREE.Mesh(geo, SPM.holz); m.position.set(x, y, z); m.castShadow = true; SP.wippe.add(m); return m; };
          t2(new THREE.BoxGeometry(0.7, 0.07, 0.7), 0, 0.5, 0); t2(new THREE.BoxGeometry(0.7, 0.9, 0.07), 0, 0.95, -0.33);
          for (const s of [-1, 1]) { const k = t2(new THREE.TorusGeometry(0.6, 0.03, 4, 16, Math.PI * 0.6), s * 0.32, 0.6, 0); k.rotation.set(0, Math.PI / 2, Math.PI * 1.2); } }
        // 👑 THRONSAAL: Thron auf Stufen, Banner, Geisterkönig mit Krone
        for (let k = 0; k < 3; k++) kiste(-11 + k * 0.6 - 0, k * 0.35, -61.6, -1 - k * 0.6, (k + 1) * 0.35, -58.5 + k * 0.6, SPM.samt, 'stein');
        kiste(-7, 1.05, -61.4, -5, 1.6, -59.8, SPM.gold, 'stein');            // Sitz
        kiste(-7, 1.6, -61.5, -5, 4.2, -61.1, SPM.gold, 'stein');             // hohe Lehne
        for (const s of [-1, 1]) kiste(-6 + s * 1.05 - 0.12, 1.6, -61.4, -6 + s * 1.05 + 0.12, 2.3, -59.8, SPM.gold, 'stein');
        deko(new THREE.SphereGeometry(0.3, 12, 10), M({ color: 0xc81a2a, emissive: 0x8a0010, emissiveIntensity: 0.8 }), -6, 4.4, -61.3, false);
        const thronTep = deko(new THREE.PlaneGeometry(2.2, 9), SPM.samt, -6, 0.04, -54.5, false); thronTep.rotation.x = -Math.PI / 2;
        for (const x of [-14, -9.5, -2.5, 2]) { const b = deko(new THREE.PlaneGeometry(1.2, 2.8), M({ color: x < -6 ? 0x6a1a8a : 0x8a1a2a, side: THREE.DoubleSide }), x, 3.2, -61.8, false); deko(new THREE.BoxGeometry(0.3, 0.3, 0.02), SPM.gold, x, 3.4, -61.75, false); }
        for (const x of [-10, -2]) { saeule(x, -56, 0.12, 0, 2.2, SPM.gold, 'stein'); for (let k = 0; k < 3; k++) kerze(x + (k - 1) * 0.15, 2.2, -56, 0.2); }
        // 🍳 SPUKKÜCHE: großer Ofen mit Feuer, Tisch, Fässer – Töpfe und Pfannen fliegen herum
        kiste(5, 0, -61.8, 11, 3.2, -60, ST, 'stein'); kiste(6.5, 0, -60.05, 9.5, 1.4, -59.95, SPM.schwarz, 'stein');
        for (let k = 0; k < 4; k++) SP.feuer.push(deko(new THREE.ConeGeometry(0.2, 0.6, 6), SPM.flamme, 7 + k * 0.6, 0.35, -60.3, false));
        tisch(14, -56, 3, 1.4, SPM.holzHell);
        for (const [x, z] of [[18.5, -61], [19.2, -59.8], [18.4, -58.6], [5.4, -51.5]]) { saeule(x, z, 0.45, 0, 1.1, SPM.holzHell, 'holz'); deko(new THREE.TorusGeometry(0.46, 0.03, 4, 16), SPM.eisen, x, 0.3, z, false).rotation.x = Math.PI / 2; }
        for (let k = 0; k < 6; k++) { const x = 12.5 + k * 0.6; deko(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4), SPM.eisen, x, 4.8, -60.5, false); deko(new THREE.CylinderGeometry(0.2, 0.17, 0.25, 12), M({ color: k % 2 ? 0xb87333 : 0x3a3a40, metalness: 0.5, roughness: 0.4 }), x, 4.3, -60.5, false); }
        const topfM = [M({ color: 0xb87333, metalness: 0.5, roughness: 0.4 }), M({ color: 0x3a3a40, metalness: 0.5, roughness: 0.5 })];
        for (let k = 0; k < 7; k++) {
          const g = new THREE.Group(); w.gruppe.add(g);
          if (k % 2) { const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.06, 14), topfM[1]); g.add(p2); const st = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.06), SPM.holz); st.position.x = 0.5; g.add(st); }
          else { const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.3, 14, 1, true), topfM[0]); t3.material.side = THREE.DoubleSide; g.add(t3); for (const s of [-1, 1]) { const h3 = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 4, 8), topfM[0]); h3.position.x = s * 0.27; g.add(h3); } }
          g.traverse(o => { o.castShadow = true; });
          SP.flieger.push({ g, cx: 12, cz: -56, r: 1.6 + (k % 3) * 1.4, y: 1.8 + (k % 4) * 0.7, om: (k % 2 ? 0.7 : -0.55), ph: k * 0.9, dreh: true });
        }
        // ⛓️ KERKER: Gitterzellen (eine Tür steht offen), Ketten, Stroh – ein Geist sitzt gefangen
        const gitter = [];
        for (let x = 20.5; x <= 33.6; x += 0.3) if (!(x > 23.3 && x < 24.6) && !(x > 29.5 && x < 30.8)) gitter.push([x, -56.5, FH]);
        for (const x of [27, 33.5]) for (let z = -61.8; z < -56.5; z += 0.3) gitter.push([x, z, FH]);
        stangen(gitter, 0.035, SPM.eisen, 'stein');
        kiste(20.2, 2.6, -56.55, 33.8, 2.7, -56.45, SPM.eisen, 'stein');
        const ketteM = SPM.eisen;
        for (const [x, z] of [[22, -61.7], [25.5, -61.7], [29, -61.7], [32, -61.7]]) for (let k = 0; k < 6; k++) { const r = deko(new THREE.TorusGeometry(0.06, 0.015, 4, 8), ketteM, x, 3.6 - k * 0.14, z, false); r.rotation.y = k % 2 ? Math.PI / 2 : 0; }
        const stroh = M({ color: 0xc8a050, roughness: 1 });
        for (const [x, z] of [[23.5, -59.5], [30, -60.2]]) deko(new THREE.SphereGeometry(1, 10, 6), stroh, x, 0, z, false).scale.set(1.3, 0.25, 0.9);
      }
      // ⚰️ Friedhof (Südwesten) mit Zaun, Grabsteinen, toten Bäumen und Gruft
      const zp = zufall(31), grab = M({ color: 0x7a7a82, roughness: 1 });
      verschieben(-14, 10, () => {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
        const x = -41 + i * 4 + (zp() - 0.5), z = 15 + j * 4.5 + (zp() - 0.5), h = 0.9 + zp() * 0.6;
        if (zp() < 0.25) { kiste(x - 0.08, 0, z - 0.08, x + 0.08, h + 0.4, z + 0.08, grab, 'stein'); kiste(x - 0.4, h - 0.1, z - 0.08, x + 0.4, h + 0.06, z + 0.08, grab, 'stein'); continue; }
        kiste(x - 0.45, 0, z - 0.13, x + 0.45, h, z + 0.13, grab, 'stein');
        const r = deko(new THREE.CylinderGeometry(0.45, 0.45, 0.26, 14, 1, false, 0, Math.PI), grab, x, h, z); r.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        const e = deko(new THREE.BoxGeometry(1.0, 0.08, 1.7), M({ color: 0x3a2a1a }), x, 0.04, z + 1.0, false);
      }
      const zaun = [];
      for (let x = -44; x <= -21; x += 1) if (x < -31 || x > -29) zaun.push([x, 11, 1.6]);
      for (let z = 11; z <= 42; z += 1) if (z < 24 || z > 26) zaun.push([-21, z, 1.6]);
      stangen(zaun, 0.05, SPM.eisen, 'stein');
      kiste(-44, 1.3, 10.95, -21, 1.4, 11.05, SPM.eisen, 'stein'); kiste(-21.05, 1.3, 11, -20.95, 1.4, 42, SPM.eisen, 'stein');
      });
      for (const [x, z] of [[-26, 24], [-50, 52], [-58, 40], [42, 24], [52, 52], [-52, -40], [-46, -56], [54, 10], [-6, 56], [30, 44]]) {
        saeule(x, z, 0.4, 0, 7, M({ color: 0x2a2018, roughness: 1 }), 'holz');
        for (let k = 0; k < 4; k++) { const a = k * 1.7 + x, b = deko(new THREE.CylinderGeometry(0.06, 0.14, 2.6, 6), M({ color: 0x2a2018 }), x + Math.cos(a) * 1.0, 4.5 + k * 0.7, z + Math.sin(a) * 1.0); b.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); }
        kiste(x - 1.3, 4, z - 1.3, x + 1.3, 4.25, z + 1.3, SPM.holz, 'holz');
      }
      verschieben(-14, 10, () => {
      haus({ moebel: false, x0: -36, z0: 33, x1: -29, z1: 40, sh: 3.2, wm: ST, dm: ST, art: 'stein', licht: 0x8a7aff, oeff: [{ s: 'o', m: 0.5, t: 'tuer' }] });
      schild(['⚰️ Gruft'], -28.6, 3.8, 36.5, Math.PI / 2, 1.8, '#c8b8ff', 0.7);
      });
      for (const [x, z, g] of [[-38, 18, 1.3], [-28, 40, 1], [-48, 30, 0.9], [5, 12, 1.2], [-5, 18, 1], [6, 28, 1.1], [-7, 34, 0.9], [14, 44, 1], [30, 8, 1.2], [-26, -38, 1.1], [46, -30, 1], [24, 52, 1.3], [-4, 50, 1.4], [40, 30, 1]]) kuerbis(x, z, g);
      // 🏮 Laternen am Weg zum Schloss
      for (const z of [10, 17, 24, 31, 38, 45]) for (const s of [-1, 1]) {
        saeule(s * 3, z, 0.1, 0, 3, SPM.eisen, 'stein');
        deko(new THREE.BoxGeometry(0.4, 0.5, 0.4), M({ color: 0xffd080, emissive: 0xffa030, emissiveIntensity: 1.6 }), s * 3, 3.25, z, false);
        if (s > 0 && (z - 10) % 14 === 0) { const l = new THREE.PointLight(0xffb060, 6, 12, 1.6); l.position.set(0, 3, z); w.gruppe.add(l); }
      }
      verschieben(12, -12, () => {
      // 🌊 Geistersee (Nordosten) mit Trittsteinen
      const see = deko(new THREE.CircleGeometry(8, 32), SPM.see, 34, 0.05, -34, false); see.rotation.x = -Math.PI / 2;
      for (let k = 0; k < 5; k++) kiste(27.5 + k * 3.2, 0, -34.6, 28.7 + k * 3.2, 0.5 + (k % 2) * 0.3, -33.4, grab, 'stein');
      const seeLicht = new THREE.PointLight(0x3aff9a, 5, 16, 1.5); seeLicht.position.set(34, 1.5, -34); w.gruppe.add(seeLicht);
      });
      // 🧗 Mauer-Treppen + Felsen zum Klettern draußen
      for (const [x, z, b, h] of [[-44, -10, 3, 2.5], [-50, -16, 2.5, 4], [-56, -22, 2.5, 5.5], [50, 12, 3, 2], [55, 5, 2.5, 3.5], [56, -10, 3, 4.2], [-44, -58, 3, 3], [50, -60, 2.5, 4.5]]) kiste(x - b, 0, z - b, x + b, h, z + b, ST, 'stein');
      // 🌿 dunkles Gras + Steine
      const frei = (z) => { const x = (z() - 0.5) * 126, zz = (z() - 0.5) * 126; if (belegt(x, zz) || (x > -21 && x < 21 && zz > -31 && zz < 7) || (x > -39 && x < -23 && zz > -29 && zz < -7) || (x > -37 && x < 35 && zz > -63 && zz < -29) || Math.hypot(x - 46, zz + 46) < 8.5) return null; return [x, zz]; };
      streuen(2800, new THREE.ConeGeometry(0.07, 0.5, 3), M({ color: 0x2a4a22, roughness: 1, side: THREE.DoubleSide }), z => { const p = frei(z); return p && [p[0], 0.2, p[1], 0.8 + z() * 0.8]; });
      streuen(200, new THREE.DodecahedronGeometry(0.35, 0), grab, z => { const p = frei(z); return p && [p[0], 0.08, p[1], 0.4 + z() * 1.2, z() * 6, 0.3 + z() * 0.5]; }, true);
      // 👻 Geister: im Saal, um die Türme, auf dem Friedhof, über dem See
      for (const [cx, cy, cz, r, om, ph] of [[0, 3.5, -12, 8, 0.3, 0], [0, 7, -14, 5, -0.25, 2], [0, 2.5, -8, 11, 0.18, 4], [0, 10, -18, 9, 0.22, 3.3], [-23, 15, -33, 5.5, 0.4, 1], [23, 17, 9, 5.5, -0.35, 3], [-46, 2.5, 36, 8, 0.3, 5], [-46, 3, 36, 4, -0.45, 1.5], [46, 2.2, -46, 6, 0.32, 2.5], [0, 3, 28, 12, 0.15, 0.7], [-31, 6, -18, 4, 0.35, 2.2], [-31, 2.5, -18, 5.5, -0.25, 4.4], [-30, 1.3, -40.2, 0.01, 0, 0], [-20, 1.3, -42.8, 0.01, 0, 2], [-33, 1.4, -58.8, 0.01, 0, 1], [-6, 2.3, -60.2, 0.01, 0, 3], [12, 2.5, -56, 3, 0.3, 1], [30, 1.2, -59.5, 0.01, 0, 4], [0, 2.2, -48, 14, 0.12, 0]])
        SP.geister.push({ g: geistBau(), cx, cy, cz, r, om, ph });
      // 🦇 Fledermäuse um die Türme
      const flMat = M({ color: 0x18141c, side: THREE.DoubleSide });
      for (let k = 0; k < 14; k++) {
        const g = new THREE.Group(); w.gruppe.add(g);
        const k2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), flMat); g.add(k2);
        const fl = []; for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.3, 3), flMat); f.position.x = s * 0.25; f.scale.set(1.3, 0.6, 1); g.add(f); fl.push(f); }
        const t = TUERME[k % 4];
        SP.fledermaeuse.push({ g, fl, cx: t[0], cz: t[1], r: 5 + (k % 3) * 1.5, y: 21 + (k % 5) * 1.2, om: (k % 2 ? 1 : -1) * (0.8 + (k % 4) * 0.2), ph: k * 1.3 });
      }
    },
    wasser: p => Math.hypot(p.x - 46, p.z + 46) < 7.8 && p.y < 0.9,
    spawn(i, n) { const a = i / n * Math.PI * 2 + 0.3; return [Math.cos(a) * 6, 1, 26 + Math.sin(a) * 6]; },
    wander() { return new THREE.Vector3((Math.random() - 0.5) * 118, 0, (Math.random() - 0.5) * 118); },
    menuKamera(t, k) { k.position.set(Math.cos(t) * 52, 24, Math.sin(t) * 52 - 10); k.lookAt(0, 8, -12); },
    update(dt, zeit, nacht) {
      const T = spukZeit();
      // 🪑 fliegende Möbel
      for (const mo of SP.moebel) {
        const b = mo.bahn, a = T * b.om + b.ph;
        const x = b.cx + Math.cos(a) * b.r, z = b.cz + Math.sin(a) * b.r, y = b.h + Math.sin(T * 1.1 + b.ph * 2) * 0.35;
        mo.g.position.set(x, y, z); mo.g.rotation.set(Math.sin(T * 0.9 + b.ph) * 0.12, -a + b.ph, Math.sin(T * 0.7 + b.ph * 3) * 0.15);
        const [ex, ey, ez] = mo.ext, e = Math.max(ex, ez), c = mo.c, bew = c.bew;
        const ny0 = y - ey * 0.4, ny1 = y + ey;
        if (mo.da) { bew.x = x - (c.x0 + e); bew.y = ny0 - c.y0; bew.z = z - (c.z0 + e); if (Math.abs(bew.x) + Math.abs(bew.y) + Math.abs(bew.z) > 2) bew.x = bew.y = bew.z = 0; }
        mo.da = true;
        c.x0 = x - e; c.x1 = x + e; c.z0 = z - e; c.z1 = z + e; c.y0 = ny0; c.y1 = ny1;
      }
      // 💡 Kronleuchter schwingt
      const kl = SP.kronleuchter;
      if (kl) {
        const s = Math.sin(T * 0.7) * 0.25, L = 3.6, x = Math.sin(s) * L, y = 11.9 - Math.cos(s) * L, z = -12;
        kl.g.position.set(x, y, z); kl.g.rotation.z = -s;
        kl.kette.position.set(x / 2, (11.9 + y) / 2, z); kl.kette.scale.y = L; kl.kette.rotation.z = -s;
        const c = kl.c, bew = c.bew;
        if (kl.da) { bew.x = x - (c.x0 + 1.25); bew.y = y - 0.06 - c.y0; bew.z = 0; }
        kl.da = true; c.x0 = x - 1.25; c.x1 = x + 1.25; c.z0 = z - 1.25; c.z1 = z + 1.25; c.y0 = y - 0.06; c.y1 = y + 0.06;
      }
      // 🔥 Feuer + Kerzen flackern
      SP.feuer.forEach((f, i) => { f.scale.set(1, 0.8 + Math.sin(T * 13 + i * 2) * 0.25 + Math.random() * 0.1, 1); });
      SP.kerzen.forEach((f, i) => { f.scale.y = 0.8 + Math.sin(T * 17 + i) * 0.2; });
      if (SP.feuerLicht) SP.feuerLicht.intensity = 12 + Math.sin(T * 11) * 2 + Math.random() * 2;
      // 👻 Geister schweben und verschwinden manchmal
      const ich = w.ich && w.ich();
      for (const gs of SP.geister) {
        const a = T * gs.om + gs.ph, g = gs.g;
        g.position.set(gs.cx + Math.cos(a) * gs.r, gs.cy + Math.sin(T * 1.4 + gs.ph) * 0.4, gs.cz + Math.sin(a) * gs.r);
        g.rotation.y = -a + (gs.om > 0 ? Math.PI : 0);
        g.rotation.z = Math.sin(T * 2 + gs.ph) * 0.08;
        gs.g.userData.arme.forEach((ar, i) => { ar.rotation.z = (i ? 1 : -1) * (1.0 + Math.sin(T * 3 + gs.ph) * 0.3); });
        const buh = gs.buhT > 0; if (buh) gs.buhT -= dt;
        g.scale.setScalar(buh ? 1.35 : 1);
        g.userData.mund.scale.set(1, buh ? 2.4 : 1.3, 0.5);
        if (ich && !buh && g.position.distanceTo(ich.pos) < 3.2 && T - SP.buhT > 4) {
          SP.buhT = T; gs.buhT = 1.2;
          if (!(w.probe && w.probe('geist_buh', 0.9))) { const s = w.klang && w.klang(); if (s) { s.ton(300, 1.3, 0.09, 'sine', 170); s.ton(305, 1.3, 0.05, 'triangle', 175); } }   // 👻 Buuuuh!
          if (w.meldung) w.meldung('👻 BUUUUH!', '#d8e4ff', 1.2);
        }
      }
      const sicht = 0.55 + Math.sin(T * 0.5) * 0.2;
      SPM.geist.opacity = sicht;
      for (const f of SP.flieger) {   // 🎵 Noten + 🍳 Töpfe
        const a = T * f.om + f.ph;
        f.g.position.set(f.cx + Math.cos(a) * f.r, f.y + Math.sin(T * 1.6 + f.ph) * 0.35, f.cz + Math.sin(a) * f.r);
        if (f.dreh) f.g.rotation.set(T * 1.3 + f.ph, -a, Math.sin(T + f.ph) * 0.6); else f.g.rotation.set(0, -a, Math.sin(T * 3 + f.ph) * 0.3);
      }
      if (SP.wippe) SP.wippe.rotation.x = Math.sin(T * 1.6) * 0.18;   // 🪑 schaukelt von allein
      for (const b of SP.buecher) {   // 📚
        const a = T * b.om + b.ph;
        b.g.position.set(b.cx + Math.cos(a) * b.r, b.y + Math.sin(T * 1.3 + b.ph) * 0.3, b.cz + Math.sin(a) * b.r);
        b.g.rotation.y = -a; b.g.rotation.z = Math.sin(T * 2 + b.ph) * 0.2;
        const f = 0.3 + Math.sin(T * 7 + b.ph) * 0.45; b.seiten[0].rotation.z = f; b.seiten[1].rotation.z = -f;
      }
      // 🦇 Fledermäuse
      for (const f of SP.fledermaeuse) {
        const a = T * f.om + f.ph;
        f.g.position.set(f.cx + Math.cos(a) * f.r, f.y + Math.sin(T * 2 + f.ph) * 0.6, f.cz + Math.sin(a) * f.r);
        f.g.rotation.y = -a + (f.om > 0 ? 0 : Math.PI);
        const fl = Math.sin(T * 18 + f.ph) * 0.8; f.fl[0].rotation.y = fl; f.fl[1].rotation.y = -fl;
      }
      // 🧪 Kessel blubbert
      for (const b of SP.blasen) {
        b.t += dt * 0.8; if (b.t > 1) { b.t = 0; b.x = (Math.random() - 0.5) * 1.4; b.z = (Math.random() - 0.5) * 1.4; }
        b.m.position.set(SP.kessel.x + b.x, 1.13 + b.t * 0.35, SP.kessel.z + b.z); b.m.scale.setScalar(0.4 + b.t * 1.2);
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
          const dx = ich.pos.x - hx.g.position.x, dz = ich.pos.z - hx.g.position.z, d = Math.hypot(dx, dz);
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
      // 🧹 Besen fliegt unter der Decke der Hexenstube
      if (SP.besen) { const a = T * 0.9; SP.besen.position.set(35 + Math.cos(a) * 4, 3.9 + Math.sin(T * 2) * 0.2, -13 + Math.sin(a) * 4.5); SP.besen.rotation.set(Math.PI / 2, 0, -a); }
      // 👀 Gemälde schauen dich an
      if (ich) for (const au of SP.augen) {
        const lokal = au.grp.worldToLocal(ich.pos.clone().setY(ich.pos.y + 0.5));
        const r = Math.hypot(lokal.x, lokal.y) || 1;
        au.p.position.x = au.x0 + lokal.x / Math.max(r, 3) * 0.025; au.p.position.y = au.y0 + lokal.y / Math.max(r, 3) * 0.025;
      }
    },
    klang(s) {
      const r = Math.random(), ich = w.ich && w.ich();
      const imSaal = ich && ((Math.abs(ich.pos.x) < 20 && ich.pos.z > -30 && ich.pos.z < 6) || (ich.pos.x > -38 && ich.pos.x < -24 && ich.pos.z > -28 && ich.pos.z < -8));
      if (imSaal && w.probe && Math.random() < 0.7) { w.probe('moebel_knarren', 0.6); return; }   // 🪑 fliegende Möbel knarren
      if (r < 0.35) { if (!(w.probe && w.probe('eule2', 0.45))) { s.ton(420, 0.35, 0.04, 'sine', 390); s.ton(380, 0.5, 0.04, 'sine', 360, 0.45); } }   // 🦉 Huhu
      else if (r < 0.7) s.rauschen(3, 500, 0.6, 0.05, 'lowpass');   // 🌬️ Heulender Wind
      else { s.ton(160, 1.6, 0.03, 'sine', 120); s.ton(240, 1.4, 0.02, 'triangle', 180, 0.2); }   // 👻 fernes Stöhnen
    },
  };


  // =====================================================================
  //  🚀 RAUMSTATION: Station auf einem Asteroiden – draußen Satelliten + schwebende Meteoriten, wenig Schwerkraft
  // =====================================================================
  const RS = { blink: [], sats: [], steine: [], reaktor: null, ring: null, licht: [], drinnen: [] };
  const rsZeit = () => (Date.now() / 1000) % 100000;   // gleiche Zeit bei allen (online)
  const rsMat = () => {
    const panel = malTextur(256, (g, n, z) => {
      g.fillStyle = '#d8dde4'; g.fillRect(0, 0, n, n);
      flecken(g, n, z, ['#cfd4dc', '#e2e6ec', '#c6ccd4'], 60, 3, 14);
      g.fillStyle = '#9aa2ae'; for (let i = 0; i < n; i += 64) { g.fillRect(i, 0, 3, n); g.fillRect(0, i, n, 3); }
      g.fillStyle = '#7c8490'; for (let x = 8; x < n; x += 64) for (let y = 8; y < n; y += 64) for (const [a, b] of [[0, 0], [48, 0], [0, 48], [48, 48]]) { g.beginPath(); g.arc(x + a, y + b, 2.5, 0, 7); g.fill(); }
      g.fillStyle = '#3a8ad8'; g.fillRect(70, 100, 50, 8); g.fillStyle = '#e8a020'; g.fillRect(150, 30, 30, 6);
    });
    const boden = malTextur(128, (g, n) => {
      g.fillStyle = '#4a5058'; g.fillRect(0, 0, n, n);
      g.fillStyle = '#3a3f46'; for (let i = 0; i < n; i += 8) { g.fillRect(i, 0, 3, n); g.fillRect(0, i, n, 3); }
      g.fillStyle = '#5c636c'; g.fillRect(0, 0, n, 4); g.fillRect(0, 0, 4, n);
    });
    const warn = malTextur(64, (g, n) => { g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, n, n); g.fillStyle = '#f2c230'; for (let i = -n; i < n * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, 0); g.lineTo(i + 8 + n, n); g.lineTo(i + n, n); g.fill(); } });
    const fels = malTextur(256, (g, n, z) => {
      g.fillStyle = '#6a6660'; g.fillRect(0, 0, n, n);
      flecken(g, n, z, ['#5a5650', '#7a766e', '#4e4a46', '#86807a', '#625e58'], 500, 2, 12);
      for (let i = 0; i < 14; i++) { const x = z() * n, y = z() * n, r = 4 + z() * 14; g.fillStyle = '#4a4642'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#86827a'; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.25, r * 0.7, 0, 7); g.fill(); g.fillStyle = '#5a5650'; g.beginPath(); g.arc(x, y, r * 0.6, 0, 7); g.fill(); }
    });
    const solar = malTextur(128, (g, n) => {
      g.fillStyle = '#16306a'; g.fillRect(0, 0, n, n);
      g.fillStyle = '#2a58b8'; for (let x = 2; x < n; x += 16) for (let y = 2; y < n; y += 16) g.fillRect(x, y, 13, 13);
      g.fillStyle = '#8aa8e8'; for (let x = 2; x < n; x += 16) g.fillRect(x, 2, 13, 2);
    });
    const erde = malTextur(512, (g, n, z) => {
      g.fillStyle = '#1e5aa8'; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 28; i++) { g.fillStyle = z() < 0.5 ? '#3a8a3a' : '#6a9a3a'; g.beginPath(); g.ellipse(z() * n, n * 0.15 + z() * n * 0.7, 20 + z() * 60, 14 + z() * 40, z() * 3, 0, 7); g.fill(); }
      g.fillStyle = '#ffffffcc'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(z() * n, z() * n, 10 + z() * 50, 4 + z() * 10, z() * 3, 0, 7); g.fill(); }
      g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, n, 22); g.fillRect(0, n - 22, n, 22);
    });
    fotoMerken({ platten: [panel], riffel: [boden], mond: [fels] });
    return {
      panel: M({ map: panel, roughness: 0.55, metalness: 0.25 }), dach: M({ color: 0xb8c0ca, roughness: 0.6, metalness: 0.3 }),
      boden: M({ map: boden, roughness: 0.8, metalness: 0.3 }), warn: M({ map: warn, roughness: 0.7 }),
      fels: M({ map: fels, roughness: 1 }), felsDunkel: M({ map: fels, color: 0x9a948c, roughness: 1 }),
      solar: M({ map: solar, roughness: 0.25, metalness: 0.4, emissive: 0x0a1840, emissiveIntensity: 0.6 }),
      gold: M({ color: 0xe8b830, roughness: 0.35, metalness: 0.4, emissive: 0x402800, emissiveIntensity: 0.4 }),
      weiss: M({ color: 0xf2f4f8, roughness: 0.4, metalness: 0.2 }), dunkel: M({ color: 0x2a2e36, roughness: 0.6, metalness: 0.4 }),
      rot: M({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 1.6 }), gruen: M({ color: 0x40ff80, emissive: 0x20ff60, emissiveIntensity: 1.5 }),
      blauLicht: M({ color: 0x80d0ff, emissive: 0x50b8ff, emissiveIntensity: 1.8 }), reaktor: M({ color: 0x60ffd0, emissive: 0x30ffc0, emissiveIntensity: 2.2, transparent: true, opacity: 0.85 }),
      glas: M({ color: 0x9fd8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false }),
      pflanze: M({ color: 0x3fae4a, roughness: 0.8 }), erde: new THREE.MeshBasicMaterial({ map: erde, fog: false }),
      eis: M({ color: 0x9fe8ff, emissive: 0x3ab8e8, emissiveIntensity: 0.9, roughness: 0.2 }),
    };
  };
  // 🛰️ Die Station schwebt hoch über der Erde (ISS-artig, aber eigene Bauweise): Röhren-Module, Knoten, Gitterträger, Solarflügel
  const RY = 40;                 // Höhe der Station
  const RSR = 2.2, RSI = 1.45;     // Röhren-Radius außen, halbe Innenbreite
  const DRIN = [];
  const RS_ROHR = [];               // [x0, y0, z0, x1, y1, z1] – innen: mehr Schwerkraft
  const inStation = p => DRIN.some(([x0, y0, z0, x1, y1, z1]) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && p.z > z0 && p.z < z1);
  const RS_PUNKTE = [];          // Ziele für Bots + Startplätze
  // ===== 🟦 DECKS: große Flächen rund um die Station, auf denen man normal laufen kann =====
  const DECK_Y = RY - RSI - 0.12;
  const DECKS = [[-30, -26, 30, 26], [40, -13, 60, 13], [-60, -13, -40, 13], [29.9, -2, 40.1, 2], [-40.1, -2, -29.9, 2]];   // Hauptdeck, 2 Außenposten, 2 Brücken
  const aufDeck = (x, z) => DECKS.some(d => x > d[0] && x < d[2] && z > d[1] && z < d[3]);
  // 🧭 Wegsuche für die Bots: Raster über alle Decks + Röhren, von jedem Ziel aus einmal „fluten“
  const NZ = 0.8, NX0 = -62, NZ0 = -34, NB = 155, NH = 85;
  let rsNetz = null;
  const nIdx = (x, z) => { const i = Math.floor((x - NX0) / NZ), j = Math.floor((z - NZ0) / NZ); return i < 0 || j < 0 || i >= NB || j >= NH ? -1 : j * NB + i; };
  const nOrt = k => [NX0 + (k % NB + 0.5) * NZ, NZ0 + (Math.floor(k / NB) + 0.5) * NZ];
  function netzBauen() {
    const frei = new Uint8Array(NB * NH), y0 = DECK_Y + 0.4, y1 = DECK_Y + 1.5, rd = 0.36;
    for (let k = 0; k < frei.length; k++) { const [x, z] = nOrt(k); frei[k] = aufDeck(x, z) || DRIN.some(d => x > d[0] && x < d[3] && z > d[2] && z < d[5]) ? 1 : 0; }
    for (const c of w.koll) {
      const b = c.typ === 'zyl' ? [c.x - c.r, c.z - c.r, c.x + c.r, c.z + c.r] : [c.x0, c.z0, c.x1, c.z1];
      if (c.bew || !(c.y1 > y0 && c.y0 < y1)) continue;
      for (let j = Math.max(0, Math.floor((b[1] - rd - NZ0) / NZ)); j <= Math.min(NH - 1, Math.floor((b[3] + rd - NZ0) / NZ)); j++)
        for (let i = Math.max(0, Math.floor((b[0] - rd - NX0) / NZ)); i <= Math.min(NB - 1, Math.floor((b[2] + rd - NX0) / NZ)); i++) {
          const x = NX0 + (i + 0.5) * NZ, z = NZ0 + (j + 0.5) * NZ;
          if (x > b[0] - rd && x < b[2] + rd && z > b[1] - rd && z < b[3] + rd) frei[j * NB + i] = 0;
        }
    }
    const n = { frei, felder: new Map(), liste: [] }, f = fluten(n, nah(n, 4, 6));   // nur Felder nehmen, die man auch erreicht
    for (let k = 0; k < frei.length; k++) if (frei[k] && f[k] < 0) frei[k] = 0;
    for (let i = 0; i < NB; i++) for (let j = 0; j < NH; j++) if (frei[j * NB + i]) n.liste.push(j * NB + i);
    n.felder.clear();
    return n;
  }
  const netzRs = () => rsNetz || (rsNetz = netzBauen());
  function nah(n, x, z) {   // nächstes freies Feld
    const k0 = nIdx(x, z); if (k0 >= 0 && n.frei[k0]) return k0;
    const ci = Math.max(0, Math.min(NB - 1, Math.floor((x - NX0) / NZ))), cj = Math.max(0, Math.min(NH - 1, Math.floor((z - NZ0) / NZ)));
    for (let r = 1; r < NB; r++) {
      let best = -1, bd = 1e9;
      for (let j = Math.max(0, cj - r); j <= Math.min(NH - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(NB - 1, ci + r); i += Math.abs(j - cj) === r ? 1 : 2 * r || 1) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || !n.frei[j * NB + i]) continue;
        const [a, b] = nOrt(j * NB + i), d = Math.hypot(a - x, b - z); if (d < bd) { bd = d; best = j * NB + i; }
      }
      if (best >= 0) return best;
    }
    return 0;
  }
  function fluten(n, ziel) {
    let f = n.felder.get(ziel); if (f) return f;
    f = new Int16Array(NB * NH).fill(-1); const q = [ziel]; f[ziel] = 0;
    for (let a = 0; a < q.length; a++) { const k = q[a], i = k % NB; for (const m of [i ? k - 1 : -1, i < NB - 1 ? k + 1 : -1, k - NB, k + NB]) if (m >= 0 && m < f.length && n.frei[m] && f[m] < 0) { f[m] = f[k] + 1; q.push(m); } }
    if (n.felder.size > 60) n.felder.delete(n.felder.keys().next().value);
    n.felder.set(ziel, f); return f;
  }
  const sichtFrei = (n, x0, z0, x1, z1) => { const s = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.3); for (let k = 1; k <= s; k++) { const i = nIdx(x0 + (x1 - x0) * k / s, z0 + (z1 - z0) * k / s); if (i < 0 || !n.frei[i]) return false; } return true; };
  const raumstation = {
    id: 'raumstation', name: '🚀 Raumstation', rand: 70, absturz: RY - 26,
    stimmung: { himmel: 0x02030a, nebel: 0x03040c, near: 120, far: 420, hemi: 0xbcd0ff, boden: 0x2a4a8a, hemiI: 1.0, sonne: 2.8, sonneFarbe: 0xffffff },
    schwer: p => inStation(p) ? 0.7 : p.y > DECK_Y - 0.5 && p.y < DECK_Y + 9 && aufDeck(p.x, p.z) ? 0.6 : 0.3,   // 🌌 auf den Decks leichter, im All schwebt man fast
    bauen() {
      const S = rsMat(), z = zufall(4242), Y = RY;
      RS.blink.length = RS.sats.length = RS.steine.length = RS.licht.length = 0; DRIN.length = 0; RS_PUNKTE.length = 0;
      // ✨ Sterne, ☀️ Sonne, 🌍 riesige Erde UNTER der Station
      const sterne = new THREE.BufferGeometry(), sp = [];
      for (let i = 0; i < 3000; i++) { const a = z() * Math.PI * 2, b = Math.acos(z() * 2 - 1), r = 380; sp.push(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r); }
      sterne.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
      w.gruppe.add(new THREE.Points(sterne, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, fog: false })));
      deko(new THREE.SphereGeometry(10, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false }), 220, 140, 170, false);
      const erde = deko(new THREE.SphereGeometry(520, 64, 40), S.erde, 0, -560, 0, false); RS.erde = erde; erde.material.map.repeat.set(3, 2); erde.material.map.wrapS = erde.material.map.wrapT = THREE.RepeatWrapping;
      deko(new THREE.SphereGeometry(535, 48, 30), new THREE.MeshBasicMaterial({ color: 0x4a98ff, transparent: true, opacity: 0.35, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }), 0, -560, 0, false);
      const P = S.panel, D = S.dunkel;
      const nurKoll = (x0, y0, z0, x1, y1, z1) => w.koll.push({ typ: 'box', x0, y0, z0, x1, y1, z1 });
      // 🧪 Ein Röhren-Modul entlang x oder z: rund von außen, innen ein begehbarer Gang mit Fenstern
      const roehre = (achse, m0, m1, quer, fenster = true, farbe = P) => {
        const L = m1 - m0, mitte = (m0 + m1) / 2;
        const geo = new THREE.CylinderGeometry(RSR, RSR, L, 28, 1, true);
        const huelle = deko(geo, farbe, achse === 'x' ? mitte : quer, Y, achse === 'x' ? quer : mitte);
        huelle.rotation[achse === 'x' ? 'z' : 'x'] = Math.PI / 2; huelle.userData.art = 'metall'; w.fassbar.push(huelle);
        for (let k = 0; k <= Math.floor(L / 3); k++) {   // Ringe außen (zum Festhalten)
          const t = m0 + 0.3 + k * (L - 0.6) / Math.max(1, Math.floor(L / 3)), r = deko(new THREE.TorusGeometry(RSR + 0.06, 0.07, 6, 28), S.weiss, achse === 'x' ? t : quer, Y, achse === 'x' ? quer : t, false);
          if (achse === 'x') r.rotation.y = Math.PI / 2;
        }
        const B = (a0, y0, b0, a1, y1, b1, mat, art = 'metall') => achse === 'x' ? kiste(m0 + a0, y0, quer + b0, m0 + a1, y1, quer + b1, mat, art) : kiste(quer + b0, y0, m0 + a0, quer + b1, y1, m0 + a1, mat, art);
        const K = (a0, y0, b0, a1, y1, b1) => achse === 'x' ? nurKoll(m0 + a0, y0, quer + b0, m0 + a1, y1, quer + b1) : nurKoll(quer + b0, y0, m0 + a0, quer + b1, y1, m0 + a1);
        B(0, Y - RSI - 0.1, -RSI, L, Y - RSI, RSI, S.boden);           // Boden
        B(0, Y + RSI, -RSI, L, Y + RSI + 0.1, RSI, S.weiss);           // Decke
        // Seitenwände mit Fenstern
        for (const sgn of [-1, 1]) {
          const w0 = sgn < 0 ? -RSI - 0.1 : RSI, w1 = sgn < 0 ? -RSI : RSI + 0.1;
          let a = 0;
          if (fenster) for (let f = 2; f < L - 1.5; f += 4) { B(a, Y - RSI, w0, f - 0.6, Y + RSI, w1, P); B(f - 0.6, Y - RSI, w0, f + 0.6, Y - 0.5, w1, P); B(f - 0.6, Y + 0.5, w0, f + 0.6, Y + RSI, w1, P); a = f + 0.6; }
          B(a, Y - RSI, w0, L, Y + RSI, w1, P);
          K(0, Y - 0.9, sgn < 0 ? -2.05 : RSI + 0.1, L, Y + 0.9, sgn < 0 ? -RSI - 0.1 : 2.05);   // Hülle außen (fester Körper)
        }
        K(0, Y - 2.1, -0.9, L, Y - RSI - 0.1, 0.9); K(0, Y + RSI + 0.1, -0.9, L, Y + 2.1, 0.9);   // unten / oben außen: obendrauf kann man laufen
        // Handlauf obendrauf (Raumspaziergang!)
        B(0, Y + RSR - 0.02, -0.05, L, Y + RSR + 0.1, 0.05, S.gold);
        // Licht innen
        for (let t = 2; t < L; t += 6) { const l = new THREE.PointLight(0xe0f0ff, 3.2, 8, 1.6); if (achse === 'x') l.position.set(m0 + t, Y + 1.0, quer); else l.position.set(quer, Y + 1.0, m0 + t); w.gruppe.add(l); }
        DRIN.push(achse === 'x' ? [m0, Y - RSI - 0.2, quer - RSI, m1, Y + RSI, quer + RSI] : [quer - RSI, Y - RSI - 0.2, m0, quer + RSI, Y + RSI, m1]);
        RS_ROHR.push({ achse, m0, m1, quer, Y });   // 🛰️ für die Deko innen
        for (let t = 1.5; t < L; t += 4) RS_PUNKTE.push(achse === 'x' ? [m0 + t, Y - RSI + 0.5, quer] : [quer, Y - RSI + 0.5, m0 + t]);
        return { B, L };
      };
      // 🔷 Knoten: Würfel, an dem sich die Röhren treffen (Türen in alle Richtungen, Luke nach oben)
      const knoten = (x, zz, tueren, luke = true) => {
        const h = 2.4, y0 = Y - RSI - 0.1;
        const T = { m: 0, b: 2.4, u: 0.1, o: 2.8 };
        wandL('x', zz - h, x - h - 0.15, x + h + 0.15, y0, Y + h, tueren.includes('n') ? [{ ...T, m: x }] : [], P, 'metall');
        wandL('x', zz + h, x - h - 0.15, x + h + 0.15, y0, Y + h, tueren.includes('s') ? [{ ...T, m: x }] : [], P, 'metall');
        wandL('z', x - h, zz - h + 0.15, zz + h - 0.15, y0, Y + h, tueren.includes('w') ? [{ ...T, m: zz }] : [], P, 'metall');
        wandL('z', x + h, zz - h + 0.15, zz + h - 0.15, y0, Y + h, tueren.includes('o') ? [{ ...T, m: zz }] : [], P, 'metall');
        kiste(x - h, y0 - 0.15, zz - h, x + h, y0, zz + h, S.boden, 'metall');
        if (luke) { kiste(x - h, Y + h, zz - h, x - 0.7, Y + h + 0.2, zz + h, S.weiss, 'metall'); kiste(x + 0.7, Y + h, zz - h, x + h, Y + h + 0.2, zz + h, S.weiss, 'metall'); kiste(x - 0.7, Y + h, zz - h, x + 0.7, Y + h + 0.2, zz - 0.7, S.weiss, 'metall'); kiste(x - 0.7, Y + h, zz + 0.7, x + 0.7, Y + h + 0.2, zz + h, S.weiss, 'metall'); for (let yy = y0 + 0.5; yy < Y + h; yy += 0.5) kiste(x - 0.6, yy, zz + h - 0.3, x + 0.6, yy + 0.07, zz + h - 0.15, S.gold, 'metall'); }
        else kiste(x - h, Y + h, zz - h, x + h, Y + h + 0.2, zz + h, S.weiss, 'metall');
        const l = new THREE.PointLight(0xffffff, 5, 10, 1.5); l.position.set(x, Y + 1.4, zz); w.gruppe.add(l);
        DRIN.push([x - h, y0 - 0.2, zz - h, x + h, Y + h, zz + h]); RS_PUNKTE.push([x, y0 + 0.5, zz]);
        RS.blink.push({ m: deko(new THREE.SphereGeometry(0.14, 8, 6), S.gruen, x - h + 0.1, Y + 1.8, zz - h + 0.3, false), ph: x + zz });
      };
      // ===== Aufbau: Kreuz aus Modulen um den Hauptknoten =====
      knoten(0, 0, 'nswo');
      const wohn = roehre('z', 2.4, 17.6, 0);         // 🛏️ Wohnmodul (Süden)
      knoten(0, 20, 'nswo');
      const service = roehre('z', -17.6, -2.4, 0);    // ⚙️ Servicemodul (Norden)
      knoten(0, -20, 'nswo', false);
      const labor = roehre('x', 2.4, 18, 0);          // 🧪 Labor (Osten)
      const forschung = roehre('x', -18, -2.4, 0);    // 🔬 Forschungsmodul (Westen)
      roehre('x', 2.4, 12, 20, true, S.weiss);        // 🏋️ Sport-Modul am Südknoten
      roehre('x', -12, -2.4, -20, true, S.weiss);     // 📦 Lager-Modul am Nordknoten
      // 🚪 Schleusen an den Enden: hier geht es hinaus auf die Decks
      knoten(20.4, 0, 'nswo'); knoten(-20.4, 0, 'nswo'); knoten(14.4, 20, 'nswo'); knoten(-14.4, -20, 'nswo');
      // ===== 🟦 DECKS =====
      rsNetz = null;
      const DY = DECK_Y, laser = [S.rot, S.gruen, S.blauLicht];
      const deck = (x0, z0, x1, z1) => kiste(x0, DY - 0.4, z0, x1, DY, z1, S.boden, 'metall');
      deck(-30, -26, 30, -2.1); deck(-30, 2.1, 30, 26); deck(-30, -2.1, -2.1, 2.1); deck(2.1, -2.1, 30, 2.1);   // in der Mitte ein Loch für die Kuppel
      for (const s of [-1, 1]) { deck(s > 0 ? 30 : -40, -2, s > 0 ? 40 : -30, 2); deck(s > 0 ? 40 : -60, -13, s > 0 ? 60 : -40, 13); }
      // Geländer: Glas mit goldener Stange (man kann drüberspringen!)
      const gel = (x0, z0, x1, z1) => {
        const d = 0.06, a = x0 === x1 ? d : 0, b = z0 === z1 ? d : 0;
        kiste(x0 - a, DY, z0 - b, x1 + a, DY + 0.95, z1 + b, S.glas, 'metall'); kiste(x0 - a, DY + 0.95, z0 - b, x1 + a, DY + 1.05, z1 + b, S.gold, 'metall');
        const L = Math.max(x1 - x0, z1 - z0); for (let t = 0; t <= L; t += L / Math.ceil(L / 4)) deko(new THREE.BoxGeometry(0.14, 1.1, 0.14), S.weiss, x0 === x1 ? x0 : x0 + t, DY + 0.55, z0 === z1 ? z0 : z0 + t, false);
      };
      for (const s of [-1, 1]) {
        gel(-30, s * 26, -2.8, s * 26); gel(2.8, s * 26, 30, s * 26);
        gel(s * 30, -26, s * 30, -2); gel(s * 30, 2, s * 30, 26); gel(s * 40, -13, s * 40, -2); gel(s * 40, 2, s * 40, 13); gel(s * 60, -13, s * 60, 13);
        for (const t of [-1, 1]) { gel(s > 0 ? 40 : -60, t * 13, s > 0 ? 60 : -40, t * 13); gel(s > 0 ? 30 : -40, t * 2, s > 0 ? 40 : -30, t * 2); }
        for (const t of [-1, 1]) for (let x = 6; x <= 30; x += 6) RS.blink.push({ m: deko(new THREE.SphereGeometry(0.12, 8, 6), laser[x / 6 % 3], s * x, DY + 1.15, t * 26, false), ph: x });
      }
      const streif = (x0, z0, x1, z1, mat) => { const m = deko(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, DY + 0.012, (z0 + z1) / 2, false); m.rotation.x = -Math.PI / 2; };
      streif(23.6, -24, 23.9, 24, S.gold); streif(-23.9, -24, -23.6, 24, S.gold); streif(24, -0.15, 41, 0.15, S.gold); streif(-41, -0.15, -24, 0.15, S.gold);   // Leitlinien
      // 📦 Frachtkisten + Container
      const box = (x, zz, b, h, t, mat, y = DY) => kiste(x - b / 2, y, zz - t / 2, x + b / 2, y + h, zz + t / 2, mat, 'metall');
      const cm = [0xd8dde4, 0x3a7bd5, 0xe07a20, 0x3aa86a].map(containerMat);
      // 🌿 GEWÄCHSHAUS (Nordost): Glashaus mit Beeten und Bäumen, 4 große Tore
      {
        const x0 = 7, x1 = 21, z0 = -16.5, z1 = -5.5, H = DY + 5, tor = 2;
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        for (const zz of [z0, z1]) { kiste(x0, DY, zz - 0.1, mx - tor, H, zz + 0.1, S.glas, 'metall'); kiste(mx + tor, DY, zz - 0.1, x1, H, zz + 0.1, S.glas, 'metall'); kiste(mx - tor, DY + 3.2, zz - 0.1, mx + tor, H, zz + 0.1, S.glas, 'metall'); }
        for (const x of [x0, x1]) { kiste(x - 0.1, DY, z0, x + 0.1, H, mz - tor, S.glas, 'metall'); kiste(x - 0.1, DY, mz + tor, x + 0.1, H, z1, S.glas, 'metall'); kiste(x - 0.1, DY + 3.2, mz - tor, x + 0.1, H, mz + tor, S.glas, 'metall'); }
        for (const x of [x0, x1]) for (const zz of [z0, z1]) kiste(x - 0.2, DY, zz - 0.2, x + 0.2, H, zz + 0.2, S.weiss, 'metall');
        kiste(x0 - 0.2, H, z0 - 0.2, x1 + 0.2, H + 0.12, z1 + 0.2, S.glas, 'metall');
        for (let x = x0; x <= x1; x += 3.5) kiste(x - 0.1, H + 0.12, z0, x + 0.1, H + 0.25, z1, S.weiss, 'metall');
        for (const [bx, bz] of [[9.8, -14], [18.2, -14], [9.8, -8], [18.2, -8]]) {
          kiste(bx - 1.6, DY, bz - 1.2, bx + 1.6, DY + 0.6, bz + 1.2, S.weiss, 'metall'); kiste(bx - 1.5, DY + 0.6, bz - 1.1, bx + 1.5, DY + 0.66, bz + 1.1, MAT.erde, 'gras');
          saeule(bx, bz, 0.16, DY + 0.6, DY + 2.9, MAT.rinde, 'holz');
          for (const [a, h, c, r] of [[0, 3.2, 0, 0.95], [0.6, 2.8, 0.3, 0.6], [-0.6, 2.9, -0.2, 0.65]]) deko(new THREE.IcosahedronGeometry(r, 1), S.pflanze, bx + a, DY + h, bz + c);
          for (let k = 0; k < 7; k++) deko(new THREE.ConeGeometry(0.13, 0.5, 5), S.pflanze, bx - 1.3 + z() * 2.6, DY + 0.9, bz - 0.9 + z() * 1.8, false);
        }
        for (const x of [mx - 3.5, mx + 3.5]) deko(new THREE.BoxGeometry(0.2, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0xff9aff }), x, H - 0.15, mz, false);
      }
      // 🛸 HANGAR (Nordwest): große Halle, vorne und hinten offen, mit Empore; aufs Dach kommt man über Kisten
      {
        const x0 = -25, x1 = -7, z0 = -15.5, z1 = -4.5, H = DY + 4.4;
        kiste(x0, DY, z0 - 0.15, x1, H, z0 + 0.15, S.panel, 'metall');
        kiste(x0, DY, z1 - 0.15, -18, H, z1 + 0.15, S.panel, 'metall'); kiste(-14, DY, z1 - 0.15, x1, H, z1 + 0.15, S.panel, 'metall'); kiste(-18, DY + 3.4, z1 - 0.15, -14, H, z1 + 0.15, S.panel, 'metall');
        kiste(x0 - 0.3, H, z0 - 0.3, x1 + 0.3, H + 0.25, z1 + 0.3, S.dach || S.panel, 'metall');
        for (const x of [x0, x1]) { kiste(x - 0.2, H - 0.8, z0, x + 0.2, H, z1, S.warn, 'metall'); for (const zz of [z0 + 0.3, z1 - 0.3]) kiste(x - 0.3, DY, zz - 0.3, x + 0.3, H, zz + 0.3, S.warn, 'metall'); }
        kiste(-24, DY + 2.7, z0 + 0.15, -9, DY + 2.9, z0 + 3, S.boden, 'metall');   // Empore
        for (let k = 0; k < 5; k++) kiste(-9 + k * 0.8, DY, z0 + 0.3, -8.2 + k * 0.8 - 0.05, DY + 2.7 - k * 0.55, z0 + 2.6, S.warn, 'metall');   // Treppe
        for (let x = -22; x <= -9; x += 4.3) deko(new THREE.BoxGeometry(2.4, 0.1, 0.4), S.blauLicht, x, H - 0.1, -10, false);
        // Raumgleiter
        box(-16, -8.8, 6, 1.1, 1.8, S.weiss, DY + 0.7); box(-14.5, -8.8, 2, 0.6, 1.4, S.blauLicht, DY + 1.8); kiste(-19, DY + 0.95, -11.2, -15.5, DY + 1.1, -6.4, S.panel, 'metall');
        for (const zz of [-9.5, -8.1]) { const d = deko(new THREE.CylinderGeometry(0.35, 0.5, 0.9, 14), D, -19.4, DY + 1.25, zz); d.rotation.z = Math.PI / 2; }
        for (const [a, b] of [[-18, -9.4], [-18, -8.2], [-13.8, -8.8]]) saeule(a, b, 0.12, DY, DY + 0.75, D, 'metall');
        box(-27, -6, 2, 1.8, 2, cm[2]); box(-26.8, -8.2, 2, 3.6, 2, cm[1]);   // Kisten-Treppe aufs Dach
      }
      // 📦 CONTAINER-LABYRINTH (Südwest)
      for (const [x, zz, b, t, st, c] of [[-26, 6, 2.4, 6, 1, 0], [-20, 5.6, 6, 2.4, 2, 1], [-11, 6.4, 6, 2.4, 1, 2], [-21, 11.5, 2.4, 6, 1, 3], [-14, 11.6, 6, 2.4, 2, 0], [-6.2, 11.8, 2.4, 6, 1, 1], [-26, 16.4, 2.4, 6, 2, 2], [-18, 17.6, 6, 2.4, 1, 1], [-10, 17, 2.4, 5, 2, 3], [-21, 22.6, 6, 2.4, 1, 2], [-13, 22.6, 6, 2.4, 1, 0], [-6, 20.6, 2.4, 5, 1, 2]])
        for (let k = 0; k < st; k++) box(x, zz, b, 2.6, t, cm[(c + k) % 4], DY + k * 2.6);
      kiste(-17.2, DY + 5.2, 6.2, -16, DY + 5.35, 11, S.warn, 'metall');   // Steg oben zwischen den Containern
      for (const [x, zz] of [[-16.2, 5.2], [-23.6, 21.4], [-8.4, 9]]) box(x, zz, 1.2, 1.2, 1.2, S.gold);
      // ⚽ SPIELPLATZ (Südost): Hüpfkissen, Klettergerüst, Kisten
      for (const [x, zz] of [[8, 7], [16, 12.5], [25.5, 21]]) { const kis = kiste(x - 1.4, DY, zz - 1.4, x + 1.4, DY + 0.35, zz + 1.4, S.blauLicht, 'metall', { huepf: true }); }
      for (const x of [20, 24]) for (const zz of [6, 10]) saeule(x, zz, 0.14, DY, DY + 5.6, S.gold, 'metall');
      kiste(19.8, DY + 2.7, 5.8, 24.2, DY + 2.85, 10.2, S.panel, 'metall'); kiste(19.8, DY + 5.5, 5.8, 22.2, DY + 5.65, 10.2, S.panel, 'metall');
      for (const [x, zz, h] of [[12, 13, 1.2], [13.2, 13, 2.4], [6, 14, 1.4], [26.5, 14, 1.6], [24, 16.5, 1.2]]) box(x, zz, 1.2, h, 1.2, S.weiss);
      // 🚀 AUSSENPOSTEN OST: Landeplatz mit Rakete und Tanks
      { const m = deko(new THREE.RingGeometry(4.2, 4.7, 40), S.gold, 55, DY + 0.015, 0, false); m.rotation.x = -Math.PI / 2; }
      saeule(55, 0, 1.7, DY + 1, DY + 9, S.weiss, 'metall'); deko(new THREE.ConeGeometry(1.7, 3, 24), S.rot, 55, DY + 10.5, 0);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { kiste(55 + a * 2 - 0.2 - Math.abs(a) * 0.5, DY, b * 2 - 0.2 - Math.abs(b) * 0.5, 55 + a * 2 + 0.2 + Math.abs(a) * 0.5, DY + 2.6, b * 2 + 0.2 + Math.abs(b) * 0.5, S.rot, 'metall'); }
      for (const zz of [-9.5, 9.5]) for (const x of [45, 49]) saeule(x, zz, 1.3, DY, DY + 4, x === 45 ? S.gold : S.weiss, 'metall');
      box(56, 8, 2.4, 2.6, 6, cm[1]); box(56, -8, 2.4, 2.6, 6, cm[2]); box(53.6, -9, 1.2, 1.3, 1.2, S.gold); box(43, 5, 1.2, 1.2, 1.2, S.gold);
      // 📡 AUSSENPOSTEN WEST: Forschungshütten + große Funkschüssel
      const huette = (x, zz) => {
        const h = DY + 3.2, r = 2.8;
        kiste(x - r, DY, zz - r, x + r, h, zz - r + 0.2, S.panel, 'metall'); kiste(x - r, DY, zz + r - 0.2, x + r, h, zz + r, S.panel, 'metall');
        for (const s of [-1, 1]) { const a = s > 0 ? x + r - 0.2 : x - r; kiste(a, DY, zz - r + 0.2, a + 0.2, h, zz - 1.2, S.panel, 'metall'); kiste(a, DY, zz + 1.2, a + 0.2, h, zz + r - 0.2, S.panel, 'metall'); kiste(a, DY + 2.6, zz - 1.2, a + 0.2, h, zz + 1.2, S.warn, 'metall'); }
        kiste(x - r - 0.1, h, zz - r - 0.1, x + r + 0.1, h + 0.2, zz + r + 0.1, S.weiss, 'metall');
        kiste(x - 1, DY, zz - r + 0.2, x + 1, DY + 1, zz - r + 0.9, S.weiss, 'metall'); deko(new THREE.PlaneGeometry(1.6, 0.8), S.blauLicht, x, DY + 1.8, zz - r + 0.22, false);
      };
      huette(-46, -8.5); huette(-46, 8.5); huette(-55, 8.5);
      saeule(-54, -5, 0.6, DY, DY + 5, D, 'metall'); { const sch = deko(new THREE.SphereGeometry(3.4, 28, 10, 0, Math.PI * 2, 0, 1.0), new THREE.MeshStandardMaterial({ color: 0xf0f2f6, side: THREE.DoubleSide, roughness: 0.6 }), -54, DY + 8.4, -5); sch.rotation.set(Math.PI - 0.5, 0, 0.3); }
      box(-50.5, 1.8, 1.3, 1.3, 1.3, S.gold); box(-57, -10.5, 2, 1.4, 2, S.gold);
      // 🛏️ Wohnmodul innen: Schlafsäcke an den Wänden, Tisch, Laptops
      for (let t = 4; t < 16; t += 3.5) { deko(new THREE.CapsuleGeometry(0.28, 1.1, 4, 8), M({ color: [0x3a6ad8, 0xd85a3a, 0x3ab86a, 0xd8b83a][Math.floor(t) % 4], roughness: 0.9 }), -1.25, Y, t, false); }
      kiste(0.3, Y - RSI, 9, 1.3, Y - 0.6, 11, S.weiss, 'metall');
      for (let t = 5; t < 16; t += 5) { deko(new THREE.BoxGeometry(0.5, 0.32, 0.03), S.blauLicht, 1.4, Y + 0.3, t, false).rotation.y = -Math.PI / 2; }
      // 🧪 Labor: Experimentier-Schränke mit Lichtern
      for (let t = 4; t < 17; t += 3) { kiste(t, Y - RSI, -RSI, t + 1.6, Y + 0.6, -0.9, S.weiss, 'metall'); for (let k = 0; k < 3; k++) RS.blink.push({ m: deko(new THREE.BoxGeometry(0.12, 0.08, 0.04), [S.rot, S.gruen, S.blauLicht][k], t + 0.4 + k * 0.4, Y + 0.3, -0.88, false), ph: t + k }); }
      // 🔬 Forschungsmodul: Pflanzen-Experiment + Roboterhund
      for (let t = -16; t < -4; t += 2.5) { kiste(t, Y - RSI, 0.9, t + 1.2, Y - 0.7, RSI, S.weiss, 'metall'); deko(new THREE.IcosahedronGeometry(0.35, 0), S.pflanze, t + 0.6, Y - 0.4, 1.15, false); }
      const pl = new THREE.PointLight(0xff60ff, 3, 6, 1.5); pl.position.set(-10, Y + 0.5, 1); w.gruppe.add(pl);
      // 🏋️ Sport: Laufband + Fahrrad
      kiste(4, Y - RSI, 19.4, 7, Y - 1.2, 20.6, D, 'metall');
      saeule(9.5, 20, 0.08, Y - RSI, Y - 0.5, D, 'metall');
      // ⚙️ Servicemodul: Steuerpult mit Bildschirmen
      for (let t = -16; t < -4; t += 3) { kiste(-RSI, Y - RSI, t, -0.8, Y + 0.4, t + 2, D, 'metall'); RS.blink.push({ m: deko(new THREE.PlaneGeometry(0.9, 0.5), S.blauLicht, -0.79, Y + 0.1, t + 1, false), ph: t }); RS.blink[RS.blink.length - 1].m.rotation.y = Math.PI / 2; }
      // 🪟 KUPPEL unter dem Hauptknoten: Fenster nach unten zur Erde
      kiste(-1.2, Y - RSI - 0.25, -1.2, 1.2, Y - RSI - 0.1, 1.2, S.glas, 'metall');   // Glasboden in der Mitte
      const kup = deko(new THREE.SphereGeometry(2.0, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), S.glas, 0, Y - RSI - 0.25, 0, false);
      for (let k = 0; k < 6; k++) { const r = deko(new THREE.TorusGeometry(2.0, 0.06, 6, 24, Math.PI), S.weiss, 0, Y - RSI - 0.25, 0, false); r.rotation.set(Math.PI, k / 6 * Math.PI, 0); }
      kiste(-2, Y - 4.4, -2, 2, Y - 4.2, 2, S.weiss, 'metall');   // unter der Kuppel: Fußstütze für Raumspaziergänger
      // ===== 🚀 Angedockte Raumschiffe =====
      // Kapsel am Südknoten (zeigt nach Süden)
      roehre('z', 22.4, 25, 0, false, S.weiss);
      const kap = deko(new THREE.CylinderGeometry(1.0, 2.6, 4, 24), S.weiss, 0, Y, 27, true); kap.rotation.x = -Math.PI / 2; kap.userData.art = 'metall'; w.fassbar.push(kap);
      nurKoll(-1.8, Y - 1.8, 25, 1.8, Y + 1.8, 29);
      for (const [a, b] of [[-1.4, 0], [1.4, 0], [0, -1.4]]) RS.blink.push({ m: deko(new THREE.SphereGeometry(0.15, 8, 6), S.rot, a, Y + b, 25.4, false), ph: a });
      // Frachtschiff am Nordknoten (mit eigenen Solarflügeln)
      roehre('z', -25, -22.4, 0, false, S.gold);
      const fr = deko(new THREE.CylinderGeometry(2.0, 2.0, 7, 20), S.gold, 0, Y, -28.5, true); fr.rotation.x = Math.PI / 2; fr.userData.art = 'metall'; w.fassbar.push(fr);
      nurKoll(-1.8, Y - 1.8, -32, 1.8, Y + 1.8, -25);
      for (const sgn of [-1, 1]) kiste(sgn > 0 ? 2 : -10, Y - 0.06, -30, sgn > 0 ? 10 : -2, Y + 0.06, -27, S.solar, 'metall');
      // ===== 🏗️ GITTERTRÄGER oben quer + Solarflügel =====
      const TY = Y + 4.4;
      kiste(-2.3, Y + 2.6, -0.5, -1.3, TY, 0.5, D, 'metall');   // Mast vom Hauptknoten zum Träger (neben der Luke)
      for (let yy = Y + 2.8; yy < TY; yy += 0.5) kiste(-1.3, yy, -0.4, -1.15, yy + 0.07, 0.4, S.gold, 'metall');
      kiste(-52, TY, -1, 52, TY + 1.4, 1, M({ color: 0x8a8e96, roughness: 0.6, metalness: 0.5 }), 'metall');
      for (let x = -51; x <= 51; x += 2) { deko(new THREE.BoxGeometry(0.08, 1.9, 0.08), D, x, TY + 0.7, 1.05, false).rotation.x = 0.8; deko(new THREE.BoxGeometry(0.08, 1.9, 0.08), D, x, TY + 0.7, -1.05, false).rotation.x = -0.8; }
      for (let x = -50; x <= 50; x += 4) RS_PUNKTE.push([x, TY + 2, 0]);
      // ☀️ Solarflügel: riesige blaue Flächen zum Drüberlaufen
      for (const x of [-46, -34, 34, 46]) {
        kiste(x - 0.4, TY + 1.4, -0.4, x + 0.4, TY + 3.2, 0.4, D, 'metall');
        for (const sgn of [-1, 1]) {
          kiste(x - 2.6, TY + 3.2, sgn > 0 ? 1.0 : -24, x + 2.6, TY + 3.35, sgn > 0 ? 24 : -1.0, S.solar, 'metall');
          for (let zz = 3; zz < 24; zz += 5) RS_PUNKTE.push([x, TY + 4, sgn * zz]);
          kiste(x - 0.12, TY + 3.35, sgn > 0 ? 1 : -24, x + 0.12, TY + 3.55, sgn > 0 ? 24 : -1, S.gold, 'metall');   // Mittelstange
        }
      }
      // 🧊 Kühler (weiße Platten unter dem Träger)
      for (const x of [-22, 22]) for (const sgn of [-1, 1]) { const r = kiste(x - 3, TY - 0.08, sgn > 0 ? 1 : -9, x + 3, TY + 0.08, sgn > 0 ? 9 : -1, S.weiss, 'metall'); }
      // 🦾 Greifarm auf dem Träger
      const gelenk = (x, y, zz) => deko(new THREE.SphereGeometry(0.45, 12, 10), S.weiss, x, y, zz);
      kiste(9.6, TY + 1.4, -0.4, 10.4, TY + 5, 0.4, S.weiss, 'metall'); gelenk(10, TY + 5.2, 0);
      kiste(10, TY + 4.8, -0.35, 18, TY + 5.6, 0.35, S.weiss, 'metall'); gelenk(18.2, TY + 5.2, 0);
      kiste(17.8, TY + 0.5, -0.35, 18.6, TY + 5.2, 0.35, S.weiss, 'metall');
      deko(new THREE.CylinderGeometry(0.5, 0.7, 0.8, 12), D, 18.2, TY + 0.2, 0, false);
      // ===== 🛰️ SATELLITEN + ☄️ METEORITEN rundherum =====
      const satellit = (x, y, zz, dreh, bewegt) => {
        const g = new THREE.Group(); g.position.set(x, y, zz); g.rotation.y = dreh; w.gruppe.add(g);
        const teil = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
        teil(new THREE.BoxGeometry(2.2, 2.2, 2.2), S.gold, 0, 0, 0);
        teil(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 8), D, 0, 1.6, 0);
        const sch = teil(new THREE.SphereGeometry(1.1, 16, 6, 0, Math.PI * 2, 0, 1.1), S.weiss, 0, 2.6, 0); sch.rotation.x = Math.PI;
        for (const sx of [-1, 1]) { teil(new THREE.BoxGeometry(5.5, 0.12, 2.4), S.solar, sx * 4, 0, 0); teil(new THREE.BoxGeometry(0.9, 0.1, 0.12), D, sx * 1.4, 0, 0); }
        RS.blink.push({ m: teil(new THREE.SphereGeometry(0.16, 8, 6), S.rot, 0, 3.0, 0), ph: x });
        const quer = Math.abs(Math.sin(dreh)) > 0.7, kol = [];
        const box = (ax, az, y0, y1) => { const c = quer ? { typ: 'box', x0: x - az, x1: x + az, z0: zz - ax, z1: zz + ax, y0: y + y0, y1: y + y1 } : { typ: 'box', x0: x - ax, x1: x + ax, z0: zz - az, z1: zz + az, y0: y + y0, y1: y + y1 }; if (bewegt) c.bew = { x: 0, y: 0, z: 0 }; w.koll.push(c); kol.push({ c }); };
        box(1.1, 1.1, -1.1, 1.1); box(6.75, 1.2, -0.06, 0.06);
        for (const m of g.children) { m.userData.art = 'metall'; w.fassbar.push(m); }
        if (bewegt) RS.sats.push({ g, kol, ...bewegt, x, y, zz });
        RS_PUNKTE.push([x, y + 1.6, zz]);
      };
      satellit(-30, Y + 3, -34, 0); satellit(36, Y - 4, -24, 1.57); satellit(-34, Y + 9, 28, 1.57); satellit(26, Y + 1, 34, 0); satellit(0, Y + 16, 8, 0);
      satellit(54, Y + 3, 12, 1.57); satellit(-56, Y - 9, -6, 0);
      satellit(14, Y + 12, -40, 0, { um: 'x', amp: 16, tempo: 0.05 });
      satellit(-14, Y - 6, 44, 0, { um: 'x', amp: 18, tempo: 0.04 });
      const meteorit = (x, y, zz, r, treibt) => {
        const m = deko(new THREE.DodecahedronGeometry(r, 1), S.fels, x, y, zz); m.rotation.set(z() * 3, z() * 3, z() * 3); m.scale.set(1, 0.75, 1); m.userData.art = 'stein'; w.fassbar.push(m);
        const c = { typ: 'zyl', x, z: zz, r: r * 0.92, y0: y - r * 0.62, y1: y + r * 0.66 }; if (treibt) c.bew = { x: 0, y: 0, z: 0 };
        w.koll.push(c);
        if (z() < 0.3) { const k = deko(new THREE.OctahedronGeometry(r * 0.35, 0), S.eis, x + r * 0.4, y + r * 0.6, zz, false); k.scale.y = 1.6; if (treibt) treibt.kristall = k; }
        if (treibt) RS.steine.push({ m, c, x, y, zz, ...treibt });
        RS_PUNKTE.push([x, y + r, zz]);
      };
      const orte = [];
      for (let k = 0; k < 40; k++) {
        const a = z() * Math.PI * 2, d = 12 + z() * 54, x = Math.cos(a) * d, zz = Math.sin(a) * d, y = Y - 12 + z() * 32, r = 1.0 + z() * 2.4;
        if ((Math.abs(x) < 34 && Math.abs(zz) < 33 || Math.abs(x) < 64 && Math.abs(zz) < 17) && y > Y - 6 && y < Y + 14) continue;            // nicht in der Station
        if (Math.abs(zz) < 26 && Math.abs(y - (TY + 3)) < 4 && Math.abs(x) > 28) continue;      // nicht in den Solarflügeln
        if (orte.some(([a2, b2, c2]) => Math.hypot(a2 - x, b2 - zz, c2 - y) < 6)) continue;
        orte.push([x, zz, y]);
        meteorit(x, y, zz, r, k % 4 === 0 ? { amp: 2 + z() * 3, tempo: 0.15 + z() * 0.2, ph: z() * 6 } : null);
      }
      for (let k = 0; k < 6; k++) meteorit(34 + k * 2.6, Y - 2 + k * 2.2, 18 + k * 1.2, 1.2);   // ☄️ Meteoriten-Treppe
      meteorit(-40, Y + 14, -38, 5);   // ☄️ Riesen-Meteorit mit Eiskristallen
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const kr = deko(new THREE.OctahedronGeometry(0.7, 0), S.eis, -40 + Math.cos(a) * 2.2, Y + 18, -38 + Math.sin(a) * 2.2, false); kr.scale.y = 2; }
      const el = new THREE.PointLight(0x60d8ff, 8, 16, 1.5); el.position.set(-40, Y + 20, -38); w.gruppe.add(el);
      // Strahler, damit die Station von außen leuchtet
      for (const [x, zz] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) { const l = new THREE.PointLight(0xd8e8ff, 7, 24, 1.4); l.position.set(x, Y + 3, zz); w.gruppe.add(l); }
    },
    spawn(i, n) { const L = netzRs().liste, [x, z] = nOrt(L[Math.floor(((i * 0.618034 + 0.31) % 1) * L.length)]); return [x, DECK_Y + 1, z]; },   // überall verteilt, drinnen und draußen
    knastOrt() {   // 👮 das Gefängnis braucht rundherum freien Platz
      const n = netzRs(), L = n.liste.filter(k => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (!n.frei[k + a * NB + b]) return false; return true; });
      const [x, z] = nOrt(L[Math.floor(Math.random() * L.length)]); return [x, DECK_Y + 1, z];
    },
    wander() { const L = netzRs().liste, [x, z] = nOrt(L[Math.floor(Math.random() * L.length)]); return new THREE.Vector3(x, DECK_Y, z); },
    // 🧭 nächster Punkt auf dem Weg (durch Türen, um Kisten herum, nie über den Rand)
    navi(von, nach) {
      if (von.y > DECK_Y + 2.4 || von.y < DECK_Y - 1) { const n = netzRs(), [x, z] = nOrt(nah(n, von.x, von.z)); return Math.hypot(nach.x - von.x, nach.z - von.z) < 6 && nach.y > DECK_Y + 2.4 ? null : aufDeck(von.x, von.z) ? null : new THREE.Vector3(x, 0, z); }
      const n = netzRs(), z = nah(n, nach.x, nach.z), f = fluten(n, z); let k = nah(n, von.x, von.z);
      if (k === z) { if (Math.hypot(nOrt(z)[0] - nach.x, nOrt(z)[1] - nach.z) < 2.2) return null; const [x, y] = nOrt(z); return new THREE.Vector3(x, 0, y); }
      let ziel = k;
      for (let s = 0; s < 9 && f[k] > 0; s++) {
        const i = k % NB; let m = -1;
        for (const q of [i ? k - 1 : -1, i < NB - 1 ? k + 1 : -1, k - NB, k + NB]) if (q >= 0 && q < f.length && f[q] === f[k] - 1) { m = q; if ((s & 1) === (Math.abs(q - k) === 1 ? 0 : 1)) break; }
        if (m < 0) break;
        const [x, y] = nOrt(m); if (s > 0 && !sichtFrei(n, von.x, von.z, x, y)) break;
        k = ziel = m;
      }
      const [x, y] = nOrt(ziel); return new THREE.Vector3(x, 0, y);
    },
    // 🏃 Wohin flüchten? Weit weg von den Monstern, aber nicht an ihnen vorbei
    fluchtZiel(p, jaeger) {
      const L = netzRs().liste; let best = null, bw = -1e9;
      for (let k = 0; k < 14; k++) {
        const [x, z] = nOrt(L[Math.floor(Math.random() * L.length)]), d = Math.hypot(x - p.x, z - p.z) || 1; let wert = -d * 0.35;
        for (const j of jaeger) { const jd = Math.hypot(j.x - p.x, j.z - p.z) || 1; wert += Math.min(30, Math.hypot(x - j.x, z - j.z)) - 14 * Math.max(0, ((x - p.x) * (j.x - p.x) + (z - p.z) * (j.z - p.z)) / (d * jd)); }
        if (wert > bw) { bw = wert; best = new THREE.Vector3(x, DECK_Y, z); }
      }
      return best;
    },
    hopser: true,   // Bots springen nur so weit wie bis zum nächsten Wegpunkt
    menuKamera(t, k) { k.position.set(Math.cos(t) * 55, RY + 14, Math.sin(t) * 55); k.lookAt(0, RY, 0); },
    update(dt) {
      const T = rsZeit();
      for (const b of RS.blink) b.m.visible = Math.sin(T * 3 + b.ph) > -0.2;
      if (RS.erde) RS.erde.rotation.y = T * 0.004;
      for (const s of RS.sats) {
        const off = Math.sin(T * s.tempo * Math.PI * 2) * s.amp, nx = s.x + (s.um === 'x' ? off : 0), nz = s.zz + (s.um === 'z' ? off : 0);
        const dx = nx - s.g.position.x, dz = nz - s.g.position.z;
        s.g.position.set(nx, s.y, nz); s.g.rotation.x = Math.sin(T * 0.3) * 0.05;
        for (const k of s.kol) { const c = k.c; c.bew.x = dx; c.bew.z = dz; c.bew.y = 0; c.x0 += dx; c.x1 += dx; c.z0 += dz; c.z1 += dz; }
      }
      for (const st of RS.steine) {
        const off = Math.sin(T * st.tempo + st.ph) * st.amp, nx = st.x + off, ny = st.y + Math.cos(T * st.tempo * 0.7 + st.ph) * st.amp * 0.4;
        const c = st.c, dx = nx - st.m.position.x, dy = ny - st.m.position.y;
        st.m.position.x = nx; st.m.position.y = ny; st.m.rotation.y += dt * 0.15;
        c.bew.x = dx; c.bew.y = dy; c.bew.z = 0; c.x = nx; c.y0 += dy; c.y1 += dy;
        if (st.kristall) { st.kristall.position.x += dx; st.kristall.position.y += dy; }
      }
    },
    klang(s) {
      const r = Math.random();
      if (r < 0.4) { s.ton(1320, 0.08, 0.025, 'sine', 1320); s.ton(1760, 0.1, 0.02, 'sine', 1760, 0.12); }
      else if (r < 0.7) s.rauschen(2.5, 220, 0.4, 0.04, 'lowpass');
      else s.ton(70, 2, 0.04, 'sine', 66);
    },
  };

  // =====================================================================
  //  🛋️ MEHR DETAILS: jedes Haus bekommt Möbel, draußen kommt Deko dazu
  //  (alles mit zufall(...) gebaut → bei allen Spielern online gleich)
  // =====================================================================
  const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
  const DM = {
    holzHell: M({ color: 0xc89a62, roughness: 0.8 }), holzDunkel: M({ color: 0x6a4428, roughness: 0.85 }),
    sofa: [M({ color: 0xb8433a, roughness: 1 }), M({ color: 0x3a6ab0, roughness: 1 }), M({ color: 0x4a8a4a, roughness: 1 }), M({ color: 0x8a5ab0, roughness: 1 })],
    teppich: [M({ color: 0xa83a3a, roughness: 1 }), M({ color: 0x3a5a9a, roughness: 1 }), M({ color: 0xc8a040, roughness: 1 }), M({ color: 0x4a7a5a, roughness: 1 })],
    weiss: M({ color: 0xf0eee8, roughness: 0.5 }), grau: M({ color: 0x8a8f96, roughness: 0.5, metalness: 0.3 }), dunkel: M({ color: 0x2a2d33, roughness: 0.5 }),
    bildschirm: M({ color: 0x1a3a5a, emissive: 0x3a8ad8, emissiveIntensity: 0.8, roughness: 0.3 }),
    topf: M({ color: 0xb8643a, roughness: 0.9 }), pflanze: M({ color: 0x3f8a2e, roughness: 0.9 }),
    stein: M({ color: 0x7a7470, roughness: 1 }), feuer: M({ color: 0xffa030, emissive: 0xff7a10, emissiveIntensity: 2.2 }),
    orange: M({ color: 0xff7a1a, roughness: 0.6 }), rotWeiss: M({ map: malTextur(64, (g, n) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e02020'; g.fillRect(i * n / 8, 0, n / 8, n); } }), roughness: 0.6 }),
    blau: M({ color: 0x2a6ad8, roughness: 0.6 }), gruenDunkel: M({ color: 0x2f5a3a, roughness: 0.7 }), sack: M({ color: 0xd8ccb0, roughness: 1 }),
    wasserBlau: M({ color: 0x8fd0ff, transparent: true, opacity: 0.6, roughness: 0.1 }), pfuetze: M({ color: 0x6a6040, transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false }),
    lampe: M({ color: 0xfff4d8, emissive: 0xffe2a8, emissiveIntensity: 2 }), grab: M({ color: 0x8a8a90, roughness: 1 }),
    rahmen: M({ color: 0xc8a040, roughness: 0.5, metalness: 0.4 }),
    bild: [0, 1, 2, 3, 4, 5].map(k => M({ map: malTextur(64, (g, n, z) => { const h = [200, 30, 110, 260, 330, 160][k]; g.fillStyle = `hsl(${h},50%,70%)`; g.fillRect(0, 0, n, n); g.fillStyle = `hsl(${h + 40},60%,40%)`; g.beginPath(); g.arc(n * 0.6, n * 0.4, n * 0.18, 0, 7); g.fill(); g.fillStyle = `hsl(${h + 120},45%,35%)`; g.fillRect(0, n * 0.7, n, n * 0.3); for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(${h + i * 60},60%,50%)`; g.fillRect(z() * n, n * 0.5 + z() * n * 0.2, 6, 14); } }), roughness: 0.8 })),
  };
  fotoMerken({ holz: [DM.holzHell, DM.holzDunkel], fels: [DM.stein], beton: [DM.grab] });
  const BUCH_GEO = new THREE.BoxGeometry(1, 1, 1);
  const BUECHER = [];   // [x, y, z, b, h, t, farbe] → am Ende ein InstancedMesh
  const buecherBauen = () => {
    if (!BUECHER.length) return;
    const im = new THREE.InstancedMesh(BUCH_GEO, M({ roughness: 0.8 }), BUECHER.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    BUECHER.forEach(([x, y, z, b, h, t, f], i) => { im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(b, h, t))); im.setColorAt(i, c.set(f)); });
    im.castShadow = false; im.receiveShadow = true; w.gruppe.add(im); BUECHER.length = 0;
  };
  const BUCH_FARBEN = [0xa83a3a, 0x3a5a9a, 0x4a8a4a, 0xc8a040, 0x6a3a8a, 0xe0e0d0, 0x2a2a2a, 0xd86a2a];
  const HAEUSER = [];   // haus() merkt sich hier jedes Haus

  // ---- einzelne Möbel (y = Fußboden) ----
  const stuhl = (x, y, z, rich, mat) => {   // rich: Richtung, in die man schaut (0 = +z, 1 = +x, 2 = -z, 3 = -x)
    kiste(x - 0.22, y, z - 0.22, x + 0.22, y + 0.46, z + 0.22, mat, 'holz');
    const [dx, dz] = [[0, -1], [-1, 0], [0, 1], [1, 0]][rich];
    const bx = x + dx * 0.19, bz = z + dz * 0.19;
    kiste(bx - (dx ? 0.03 : 0.22), y + 0.46, bz - (dz ? 0.03 : 0.22), bx + (dx ? 0.03 : 0.22), y + 0.95, bz + (dz ? 0.03 : 0.22), mat, 'holz');
  };
  const tischY = (x, y, z, b, t, mat) => {
    kiste(x - b / 2, y + 0.7, z - t / 2, x + b / 2, y + 0.77, z + t / 2, mat, 'holz');
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) deko(new THREE.BoxGeometry(0.07, 0.7, 0.07), mat, x + a * (b / 2 - 0.08), y + 0.35, z + c * (t / 2 - 0.08), false);
  };
  const pflanze = (x, y, z, gr = 1) => {
    deko(new THREE.CylinderGeometry(0.2 * gr, 0.15 * gr, 0.35 * gr, 10), DM.topf, x, y + 0.175 * gr, z, false);
    for (let k = 0; k < 3; k++) deko(new THREE.SphereGeometry(0.22 * gr, 8, 6), DM.pflanze, x + Math.cos(k * 2.1) * 0.1 * gr, y + (0.5 + k * 0.12) * gr, z + Math.sin(k * 2.1) * 0.1 * gr, false);
  };
  // Möbel an einer Wand: [a0, b0, a1, b1] = Grundfläche, vorn = Richtung ins Zimmer
  const WANDMOEBEL = {
    regal: { L: 1.4, D: 0.38, H: 1.8, bau(a0, b0, a1, b1, y, z) {
      const mat = z() < 0.5 ? DM.holzHell : DM.holzDunkel;
      for (let k = 0; k < 4; k++) kiste(a0, y + k * 0.58, b0, a1, y + k * 0.58 + 0.05, b1, mat, 'holz');
      const lang = a1 - a0 > b1 - b0;
      for (const s of [0, 1]) lang ? kiste(s ? a1 - 0.05 : a0, y, b0, s ? a1 : a0 + 0.05, y + 1.8, b1, mat, 'holz') : kiste(a0, y, s ? b1 - 0.05 : b0, a1, y + 1.8, s ? b1 : b0 + 0.05, mat, 'holz');
      for (let k = 0; k < 3; k++) {   // 📚 Bücher
        let p = 0.08; const L = lang ? a1 - a0 : b1 - b0;
        while (p < L - 0.15) { const d = 0.05 + z() * 0.05, h = 0.3 + z() * 0.18; if (z() < 0.85) { const m = (lang ? a0 : b0) + p + d / 2, yy = y + k * 0.58 + 0.05 + h / 2; BUECHER.push(lang ? [m, yy, (b0 + b1) / 2, d, h, 0.26, BUCH_FARBEN[Math.floor(z() * 8)]] : [(a0 + a1) / 2, yy, m, 0.26, h, d, BUCH_FARBEN[Math.floor(z() * 8)]]); } p += d + 0.01; }
      }
    } },
    sofa: { L: 1.9, D: 0.85, H: 0.9, bau(a0, b0, a1, b1, y, z, vorn) {
      const mat = DM.sofa[Math.floor(z() * 4)];
      kiste(a0, y, b0, a1, y + 0.45, b1, mat, 'holz');
      const [vx, vz] = vorn;   // Lehne an der Wand-Seite
      if (vz) { const bz = vz > 0 ? b0 : b1 - 0.22; kiste(a0, y + 0.45, bz, a1, y + 0.9, bz + 0.22, mat, 'holz'); kiste(a0, y + 0.45, b0, a0 + 0.2, y + 0.65, b1, mat, 'holz'); kiste(a1 - 0.2, y + 0.45, b0, a1, y + 0.65, b1, mat, 'holz'); }
      else { const bx = vx > 0 ? a0 : a1 - 0.22; kiste(bx, y + 0.45, b0, bx + 0.22, y + 0.9, b1, mat, 'holz'); kiste(a0, y + 0.45, b0, a1, y + 0.65, b0 + 0.2, mat, 'holz'); kiste(a0, y + 0.45, b1 - 0.2, a1, y + 0.65, b1, mat, 'holz'); }
      for (let k = 0; k < 2; k++) deko(new THREE.BoxGeometry(0.35, 0.3, 0.12), DM.weiss, (a0 + a1) / 2 + (vz ? (k - 0.5) * 0.7 : 0) + vx * 0.0, y + 0.62, (b0 + b1) / 2 + (vx ? (k - 0.5) * 0.7 : 0), false);
    } },
    bett: { L: 2.0, D: 1.1, H: 0.6, bau(a0, b0, a1, b1, y, z) {
      kiste(a0, y, b0, a1, y + 0.42, b1, DM.holzDunkel, 'holz');
      kiste(a0 + 0.05, y + 0.42, b0 + 0.05, a1 - 0.05, y + 0.58, b1 - 0.05, DM.teppich[Math.floor(z() * 4)], 'holz');
    } },
    schrank: { L: 1.1, D: 0.55, H: 2.0, bau(a0, b0, a1, b1, y, z) {
      kiste(a0, y, b0, a1, y + 2.0, b1, z() < 0.5 ? DM.holzHell : DM.weiss, 'holz');
    } },
    kommode: { L: 1.0, D: 0.45, H: 0.85, bau(a0, b0, a1, b1, y, z) {
      kiste(a0, y, b0, a1, y + 0.85, b1, DM.holzDunkel, 'holz');
      if (z() < 0.5) pflanze((a0 + a1) / 2, y + 0.85, (b0 + b1) / 2, 0.7);
      else deko(new THREE.BoxGeometry(0.6, 0.38, 0.06), DM.bildschirm, (a0 + a1) / 2, y + 1.06, (b0 + b1) / 2, false);   // 📺
    } },
    schreibtisch: { L: 1.4, D: 0.7, H: 0.77, bau(a0, b0, a1, b1, y, z, vorn) {
      kiste(a0, y + 0.7, b0, a1, y + 0.77, b1, DM.grau, 'holz');
      for (const s of [0, 1]) (a1 - a0 > b1 - b0) ? kiste(s ? a1 - 0.06 : a0, y, b0, s ? a1 : a0 + 0.06, y + 0.7, b1, DM.grau, 'holz') : kiste(a0, y, s ? b1 - 0.06 : b0, a1, y + 0.7, s ? b1 : b0 + 0.06, DM.grau, 'holz');
      const mx = (a0 + a1) / 2 - vorn[0] * 0.15, mz = (b0 + b1) / 2 - vorn[1] * 0.15;
      const mon = deko(new THREE.BoxGeometry(vorn[0] ? 0.05 : 0.55, 0.36, vorn[0] ? 0.55 : 0.05), DM.bildschirm, mx, y + 1.0, mz, false);
      deko(new THREE.BoxGeometry(0.06, 0.2, 0.06), DM.dunkel, mx, y + 0.85, mz, false);
    } },
    kamin: { L: 1.5, D: 0.6, H: 1.3, bau(a0, b0, a1, b1, y) {
      kiste(a0, y, b0, a1, y + 1.3, b1, DM.stein, 'stein');
      deko(new THREE.ConeGeometry(0.2, 0.45, 6), DM.feuer, (a0 + a1) / 2, y + 0.3, (b0 + b1) / 2, false);
    } },
    theke: { L: 2.4, D: 0.6, H: 1.05, bau(a0, b0, a1, b1, y, z) {
      kiste(a0, y, b0, a1, y + 1.05, b1, DM.holzHell, 'holz');
      for (let k = 0; k < 3; k++) deko(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), DM.sofa[k], a0 + 0.4 + k * 0.5 * (a1 - a0 > b1 - b0 ? 1 : 0), y + 1.12, b0 + 0.3 + k * 0.5 * (a1 - a0 > b1 - b0 ? 0 : 1), false);
    } },
    fass: { L: 0.7, D: 0.7, H: 1.0, bau(a0, b0, a1, b1, y) { saeule((a0 + a1) / 2, (b0 + b1) / 2, 0.33, y, y + 1.0, DM.holzDunkel, 'holz'); } },
    wasser: { L: 0.45, D: 0.45, H: 1.4, bau(a0, b0, a1, b1, y) { kiste(a0, y, b0, a1, y + 1.0, b1, DM.weiss, 'stein'); deko(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 10), DM.wasserBlau, (a0 + a1) / 2, y + 1.2, (b0 + b1) / 2, false); } },
  };
  const THEMEN = {
    wohnung: ['sofa', 'regal', 'kommode', 'schrank', 'bett', 'regal'],
    huette: ['bett', 'kamin', 'regal', 'fass', 'kommode', 'fass'],
    buero: ['schreibtisch', 'schreibtisch', 'regal', 'wasser', 'schrank', 'schreibtisch'],
    laden: ['theke', 'regal', 'regal', 'fass', 'kommode'],
  };
  // 🏠 Ein Haus einrichten (jedes Stockwerk)
  const einrichten = (o, thema) => {
    if (o.moebel === false) return;
    thema = o.moebel || thema;
    const { x0, z0, x1, z1, stock = 1, sh = 3, oeff = [] } = o;
    const z = zufall(Math.round(x0 * 17 + z0 * 29 + stock * 3 + 5000));
    for (let st = 0; st < stock; st++) {
      const y = st * sh + (st ? 0.25 : 0);
      const sperr = [];
      const loch = (q) => q.s === 'n' || q.s === 's' ? x0 + q.m * (x1 - x0) : z0 + q.m * (z1 - z0);
      for (const q of oeff.filter(q => (q.st || 0) === st && q.t === 'tuer')) {
        const m = loch(q);
        if (q.s === 'n') sperr.push([m - 1.2, z0, m + 1.2, z0 + 1.9]); else if (q.s === 's') sperr.push([m - 1.2, z1 - 1.9, m + 1.2, z1]);
        else if (q.s === 'w') sperr.push([x0, m - 1.2, x0 + 1.9, m + 1.2]); else sperr.push([x1 - 1.9, m - 1.2, x1, m + 1.2]);
      }
      if (stock > 1) sperr.push([x1 - 2.1, z1 - 2.1, x1, z1]);   // Leiter + Loch in der Decke
      const fenster = s => oeff.filter(q => (q.st || 0) === st && q.s === s).map(q => [loch(q) - (q.t === 'tuer' ? 0.9 : (q.b || 1.3) / 2 + 0.1), loch(q) + (q.t === 'tuer' ? 0.9 : (q.b || 1.3) / 2 + 0.1)]);
      const frei = (a0, b0, a1, b1, hoch = 1.3) => a0 >= x0 + 0.16 && a1 <= x1 - 0.16 && b0 >= z0 + 0.16 && b1 <= z1 - 0.16
        && !sperr.some(([c0, d0, c1, d1]) => a0 < c1 && a1 > c0 && b0 < d1 && b1 > d0)
        && !w.koll.some(c => c.y1 > y + 0.08 && c.y0 < y + hoch && (c.typ === 'box' ? (a0 < c.x1 && a1 > c.x0 && b0 < c.z1 && b1 > c.z0) : Math.hypot(klemm(c.x, a0, a1) - c.x, klemm(c.z, b0, b1) - c.z) < c.r));
      const belege = (a0, b0, a1, b1, rand = 0.45) => sperr.push([a0 - rand, b0 - rand, a1 + rand, b1 + rand]);
      const bx = x1 - x0, bz = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      // 🟥 Teppich
      if (bx > 3 && bz > 3) { const t = deko(new THREE.PlaneGeometry(Math.min(bx - 1.6, 3.2), Math.min(bz - 1.6, 2.4)), DM.teppich[Math.floor(z() * 4)], cx, y + 0.035, cz, false); t.rotation.x = -Math.PI / 2; t.receiveShadow = true; }
      // 🪑 Tisch mit Stühlen in der Mitte
      if (bx >= 4.2 && bz >= 4.2 && thema !== 'laden') {
        for (let v = 0; v < 6; v++) {
          const tx = cx + (z() - 0.5) * 1.2, tz = cz + (z() - 0.5) * 1.2;
          if (!frei(tx - 1.15, tz - 0.95, tx + 1.15, tz + 0.95)) continue;
          const mat = z() < 0.5 ? DM.holzHell : DM.holzDunkel;
          tischY(tx, y, tz, 1.2, 0.8, mat);
          stuhl(tx, y, tz - 0.75, 0, mat); stuhl(tx, y, tz + 0.75, 2, mat);
          if (bx > 5) { stuhl(tx - 0.9, y, tz, 1, mat); stuhl(tx + 0.9, y, tz, 3, mat); }
          deko(new THREE.CylinderGeometry(0.12, 0.1, 0.03, 12), DM.weiss, tx - 0.3, y + 0.79, tz, false);   // Teller
          deko(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 8), DM.sofa[Math.floor(z() * 4)], tx + 0.25, y + 0.82, tz + 0.1, false);   // Becher
          belege(tx - 1.15, tz - 0.95, tx + 1.15, tz + 0.95, 0.3);
          break;
        }
      }
      // 🗄️ Möbel an die Wände
      const liste = THEMEN[thema] || THEMEN.wohnung;
      const anzahl = Math.min(liste.length, Math.max(1, Math.floor((bx + bz) / 3.2)));
      let gesetzt = 0;
      for (let k = 0; k < liste.length * 3 && gesetzt < anzahl; k++) {
        const typ = liste[(k + st) % liste.length], m = WANDMOEBEL[typ];
        if (typ === 'bett' && st === 0 && stock > 1) continue;   // Betten oben
        const s = ['n', 's', 'w', 'o'][Math.floor(z() * 4)];
        const entlangX = s === 'n' || s === 's', lang = entlangX ? bx : bz;
        if (lang < m.L + 0.6) continue;
        const a = (entlangX ? x0 : z0) + 0.2 + z() * (lang - m.L - 0.4);
        if (m.H > 1.0 && fenster(s).some(([f0, f1]) => a < f1 && a + m.L > f0)) continue;   // hohe Möbel nicht vor Fenster
        let r;
        if (s === 'n') r = [a, z0 + 0.17, a + m.L, z0 + 0.17 + m.D, [0, 1]];
        else if (s === 's') r = [a, z1 - 0.17 - m.D, a + m.L, z1 - 0.17, [0, -1]];
        else if (s === 'w') r = [x0 + 0.17, a, x0 + 0.17 + m.D, a + m.L, [1, 0]];
        else r = [x1 - 0.17 - m.D, a, x1 - 0.17, a + m.L, [-1, 0]];
        if (!frei(r[0], r[1], r[2], r[3], Math.max(m.H, 1.0))) continue;
        m.bau(r[0], r[1], r[2], r[3], y, z, r[4]);
        belege(r[0], r[1], r[2], r[3], 0.35); gesetzt++;
      }
      // 🌿 Pflanze in eine Ecke
      for (const [px, pz] of [[x0 + 0.5, z0 + 0.5], [x1 - 0.5, z0 + 0.5], [x0 + 0.5, z1 - 0.5]]) if (z() < 0.5 && frei(px - 0.25, pz - 0.25, px + 0.25, pz + 0.25)) { pflanze(px, y, pz); break; }
      // 🖼️ Bilder an die Wand
      for (let k = 0; k < 2; k++) {
        const s = ['n', 's', 'w', 'o'][Math.floor(z() * 4)], entlangX = s === 'n' || s === 's', lang = entlangX ? bx : bz;
        if (lang < 2) continue;
        const a = (entlangX ? x0 : z0) + 0.8 + z() * (lang - 1.6);
        if (fenster(s).some(([f0, f1]) => a > f0 - 0.6 && a < f1 + 0.6)) continue;
        const b = deko(new THREE.PlaneGeometry(0.7, 0.55), DM.bild[Math.floor(z() * 6)], 0, y + 1.65, 0, false);
        const r = deko(new THREE.PlaneGeometry(0.8, 0.65), DM.rahmen, 0, y + 1.65, 0, false);
        const set = (m, d) => { if (s === 'n') { m.position.set(a, y + 1.65, z0 + 0.15 + d); } else if (s === 's') { m.position.set(a, y + 1.65, z1 - 0.15 - d); m.rotation.y = Math.PI; } else if (s === 'w') { m.position.set(x0 + 0.15 + d, y + 1.65, a); m.rotation.y = Math.PI / 2; } else { m.position.set(x1 - 0.15 - d, y + 1.65, a); m.rotation.y = -Math.PI / 2; } };
        set(r, 0.012); set(b, 0.02);
      }
    }
  };
  const einrichtenAlle = (thema) => { for (const o of HAEUSER) einrichten(o, thema); HAEUSER.length = 0; buecherBauen(); };

  // ---- Deko draußen (y = Boden) ----
  const PRE = {
    bank(x, z, q) { const [a, b] = q ? [0.25, 0.8] : [0.8, 0.25]; kiste(x - a, 0.42, z - b, x + a, 0.5, z + b, DM.holzHell, 'holz'); kiste(q ? x + 0.2 : x - 0.8, 0.5, q ? z - 0.8 : z + 0.2, q ? x + 0.26 : x + 0.8, 0.95, q ? z + 0.8 : z + 0.26, DM.holzHell, 'holz'); for (const s of [-1, 1]) deko(new THREE.BoxGeometry(0.08, 0.42, 0.08), DM.dunkel, x + (q ? 0 : s * 0.65), 0.21, z + (q ? s * 0.65 : 0), false); },
    muell(x, z) { saeule(x, z, 0.28, 0, 0.95, DM.gruenDunkel, 'stein'); deko(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 14), DM.dunkel, x, 0.98, z, false); },
    laterne(x, z) { saeule(x, z, 0.07, 0, 3.2, DM.dunkel, 'stein'); deko(new THREE.SphereGeometry(0.22, 10, 8), DM.lampe, x, 3.35, z, false); deko(new THREE.ConeGeometry(0.3, 0.2, 10), DM.dunkel, x, 3.55, z, false); },
    beet(x, z, zz) { kiste(x - 0.8, 0, z - 0.8, x + 0.8, 0.35, z + 0.8, DM.holzDunkel, 'holz'); for (let k = 0; k < 9; k++) deko(new THREE.SphereGeometry(0.1, 6, 5), DM.sofa[k % 4], x - 0.55 + (k % 3) * 0.55 + (zz() - 0.5) * 0.2, 0.45, z - 0.55 + Math.floor(k / 3) * 0.55, false); deko(new THREE.SphereGeometry(0.55, 8, 6), DM.pflanze, x, 0.4, z, false).scale.y = 0.4; },
    kisten(x, z, zz) { const n = 1 + Math.floor(zz() * 3); for (let k = 0; k < n; k++) { const s = 0.38 + zz() * 0.12, ox = k === 2 ? 0 : (k - 0.5) * 0.85, y = k === 2 ? 0.8 : 0; kiste(x + ox - s, y, z - s, x + ox + s, y + s * 2, z + s, MAT.karton && k % 2 ? MAT.karton : DM.holzHell, 'holz'); } },
    fass(x, z) { saeule(x, z, 0.35, 0, 1.0, DM.holzDunkel, 'holz'); deko(new THREE.TorusGeometry(0.36, 0.025, 4, 16), DM.dunkel, x, 0.25, z, false).rotation.x = Math.PI / 2; deko(new THREE.TorusGeometry(0.36, 0.025, 4, 16), DM.dunkel, x, 0.75, z, false).rotation.x = Math.PI / 2; },
    palette(x, z, zz) { kiste(x - 0.6, 0, z - 0.5, x + 0.6, 0.15, z + 0.5, DM.holzHell, 'holz'); const n = 1 + Math.floor(zz() * 3); for (let k = 0; k < n; k++) kiste(x - 0.5, 0.15 + k * 0.3, z - 0.4, x + 0.5, 0.45 + k * 0.3, z + 0.4, DM.sack, 'holz'); },
    pylon(x, z) { deko(new THREE.ConeGeometry(0.18, 0.7, 10), DM.orange, x, 0.35, z, false); deko(new THREE.BoxGeometry(0.42, 0.04, 0.42), DM.dunkel, x, 0.02, z, false); deko(new THREE.CylinderGeometry(0.115, 0.135, 0.1, 10), DM.weiss, x, 0.42, z, false); },
    absperrung(x, z, q) { kiste(x - (q ? 0.06 : 1), 0.5, z - (q ? 1 : 0.06), x + (q ? 0.06 : 1), 0.85, z + (q ? 1 : 0.06), DM.rotWeiss, 'holz'); for (const s of [-1, 1]) deko(new THREE.BoxGeometry(0.08, 0.5, 0.08), DM.dunkel, x + (q ? 0 : s * 0.9), 0.25, z + (q ? s * 0.9 : 0), false); },
    dixi(x, z) { kiste(x - 0.6, 0, z - 0.6, x + 0.6, 2.3, z + 0.6, DM.blau, 'stein'); deko(new THREE.BoxGeometry(1.3, 0.08, 1.3), DM.weiss, x, 2.34, z, false); },
    trommel(x, z) { const t = deko(new THREE.CylinderGeometry(0.6, 0.6, 0.7, 16), DM.holzHell, x, 0.6, z); t.rotation.z = Math.PI / 2; deko(new THREE.CylinderGeometry(0.45, 0.45, 0.72, 16), DM.dunkel, x, 0.6, z, false).rotation.z = Math.PI / 2; kiste(x - 0.35, 0, z - 0.6, x + 0.35, 1.2, z + 0.6, M({ visible: false }), 'holz'); },
    schubkarre(x, z) { const k = deko(new THREE.BoxGeometry(0.6, 0.3, 0.9), DM.gruenDunkel, x, 0.55, z); k.rotation.x = 0.15; deko(new THREE.TorusGeometry(0.17, 0.06, 6, 12), DM.dunkel, x, 0.2, z + 0.5, false).rotation.y = Math.PI / 2; },
    schlitten(x, z) { kiste(x - 0.3, 0.15, z - 0.6, x + 0.3, 0.25, z + 0.6, DM.sofa[0], 'holz'); for (const s of [-1, 1]) deko(new THREE.BoxGeometry(0.04, 0.05, 1.4), DM.grau, x + s * 0.25, 0.04, z, false); },
    eisblock(x, z, zz) { const s = 0.4 + zz() * 0.35; kiste(x - s, 0, z - s, x + s, s * 2, z + s, MAT.eis, 'stein'); },
    schneebaelle(x, z) { for (let k = 0; k < 6; k++) deko(new THREE.SphereGeometry(0.16, 8, 6), MAT.schnee, x + [-0.3, 0, 0.3, -0.15, 0.15, 0][k], [0.16, 0.16, 0.16, 0.42, 0.42, 0.68][k], z, false); },
    grab(x, z, zz) { kiste(x - 0.35, 0, z - 0.1, x + 0.35, 0.9, z + 0.1, DM.grab, 'stein'); deko(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 14, 1, false, 0, Math.PI), DM.grab, x, 0.9, z, false).rotation.set(Math.PI / 2, 0, -Math.PI / 2); if (zz() < 0.5) deko(new THREE.BoxGeometry(0.6, 0.05, 1.2), MAT.erde || DM.stein, x, 0.02, z + 0.75, false); },
    busch(x, z, zz) { for (let k = 0; k < 6; k++) { const a = deko(new THREE.CylinderGeometry(0.02, 0.04, 0.9 + zz() * 0.6, 4), DM.holzDunkel, x, 0.45, z, false); a.rotation.set((zz() - 0.5) * 1.2, 0, (zz() - 0.5) * 1.2); } },
    buerostuhl(x, z, zz) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = zz() * 6.28; w.gruppe.add(g);
      const t = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
      t(new THREE.BoxGeometry(0.5, 0.08, 0.5), DM.dunkel, 0, 0.48, 0); t(new THREE.BoxGeometry(0.5, 0.55, 0.07), DM.dunkel, 0, 0.8, -0.24); t(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), DM.grau, 0, 0.26, 0);
      for (let k = 0; k < 5; k++) { const b = t(new THREE.BoxGeometry(0.04, 0.03, 0.32), DM.grau, Math.sin(k * 1.257) * 0.14, 0.05, Math.cos(k * 1.257) * 0.14); b.rotation.y = k * 1.257; }
      if (zz() < 0.3) g.rotation.x = Math.PI / 2 * 0.95, g.position.y = 0.3;   // umgekippt
    },
    pfuetze(x, z, zz) { const p = deko(new THREE.CircleGeometry(0.5 + zz() * 0.7, 14), DM.pfuetze, x, 0.015, z, false); p.rotation.x = -Math.PI / 2; p.scale.y = 0.6 + zz() * 0.4; },
    schreibtisch(x, z, zz) { const q = zz() < 0.5; WANDMOEBEL.schreibtisch.bau(x - (q ? 0.35 : 0.7), z - (q ? 0.7 : 0.35), x + (q ? 0.35 : 0.7), z + (q ? 0.7 : 0.35), 0, zz, q ? [1, 0] : [0, 1]); },
    wasserspender(x, z) { WANDMOEBEL.wasser.bau(x - 0.22, z - 0.22, x + 0.22, z + 0.22, 0); },
    stamm(x, z, zz) { const q = zz() < 0.5, l = 2.5 + zz() * 2; const s = deko(new THREE.CylinderGeometry(0.35, 0.4, l, 10), MAT.rinde, x, 0.36, z); s.rotation[q ? 'z' : 'x'] = Math.PI / 2; s.userData.art = 'holz'; kiste(x - (q ? l / 2 : 0.35), 0, z - (q ? 0.35 : l / 2), x + (q ? l / 2 : 0.35), 0.72, z + (q ? 0.35 : l / 2), M({ visible: false }), 'holz'); },
    feuer(x, z) { for (let k = 0; k < 8; k++) deko(new THREE.DodecahedronGeometry(0.15, 0), DM.stein, x + Math.cos(k * 0.785) * 0.55, 0.1, z + Math.sin(k * 0.785) * 0.55, false); for (let k = 0; k < 3; k++) { const h = deko(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), DM.holzDunkel, x, 0.12, z, false); h.rotation.set(Math.PI / 2, k * 1.05, 0); } deko(new THREE.ConeGeometry(0.28, 0.75, 7), DM.feuer, x, 0.45, z, false); for (const [a, b] of [[1.2, 0], [-1.2, 0.3]]) { kiste(x + a - 0.3, 0, z + b - 0.6, x + a + 0.3, 0.45, z + b + 0.6, MAT.rinde, 'holz'); } },
    cafe(x, z) { saeule(x, z, 0.4, 0.72, 0.76, DM.weiss, 'holz'); deko(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6), DM.grau, x, 0.36, z, false); deko(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6), DM.grau, x, 1.15, z, false); const s = deko(new THREE.ConeGeometry(1.3, 0.5, 8, 1, true), DM.sofa[Math.floor(Math.abs(x * 7 + z) % 4)], x, 2.35, z, false); s.material.side = THREE.DoubleSide; for (const [a, b] of [[0.75, 0], [-0.75, 0]]) saeule(x + a, z + b, 0.2, 0, 0.45, DM.dunkel, 'holz'); },
    fahrrad(x, z, zz) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = zz() * 6.28; w.gruppe.add(g); for (const s of [-0.5, 0.5]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 6, 16), DM.dunkel); r.position.set(0, 0.35, s); r.rotation.y = Math.PI / 2; g.add(r); } const f = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.0), DM.sofa[Math.floor(zz() * 4)]); f.position.y = 0.55; g.add(f); const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), DM.dunkel); l.position.set(0, 0.85, 0.45); g.add(l); },
    briefkasten(x, z) { kiste(x - 0.25, 0, z - 0.2, x + 0.25, 1.1, z + 0.2, M({ color: 0xffc81a, roughness: 0.5 }), 'stein'); },
    kuerbis(x, z, zz) { const g = 0.6 + zz() * 0.6; const k = deko(new THREE.SphereGeometry(0.4 * g, 12, 8), DM.orange, x, 0.3 * g, z); k.scale.y = 0.75; deko(new THREE.CylinderGeometry(0.04, 0.05, 0.15, 5), DM.pflanze, x, 0.62 * g, z, false); },
    kiste_bananen(x, z) { kiste(x - 0.45, 0, z - 0.35, x + 0.45, 0.5, z + 0.35, DM.holzHell, 'holz'); for (let k = 0; k < 5; k++) { const b = deko(new THREE.TorusGeometry(0.13, 0.04, 5, 10, Math.PI * 0.8), M({ color: 0xffd23f, roughness: 0.6 }), x - 0.3 + k * 0.15, 0.55, z, false); b.rotation.set(Math.PI / 2, 0, k); } },
    totem(x, z) { saeule(x, z, 0.35, 0, 3.2, MAT.rinde, 'holz'); for (let k = 0; k < 3; k++) { deko(new THREE.BoxGeometry(0.2, 0.1, 0.05), DM.weiss, x - 0.12, 0.8 + k * 1, z + 0.34, false); deko(new THREE.BoxGeometry(0.2, 0.1, 0.05), DM.weiss, x + 0.12, 0.8 + k * 1, z + 0.34, false); deko(new THREE.BoxGeometry(0.35, 0.08, 0.05), DM.sofa[0], x, 0.5 + k * 1, z + 0.34, false); } },
  };
  // Zufällige Stelle auf dem Boden, wo noch nichts steht. nahWand = nur nahe an Mauern/Häusern (wie auf einem Gehweg)
  const plaetze = [];
  const platz = (zz, rand, opt = {}) => {
    for (let v = 0; v < 40; v++) {
      const x = (zz() * 2 - 1) * (rand - 2), z = (zz() * 2 - 1) * (rand - 2);
      if (opt.mitteFrei && Math.hypot(x, z) < opt.mitteFrei) continue;
      if (opt.wo && !opt.wo(x, z)) continue;
      if (belegt(x, z, opt.r || 1.0)) continue;
      if (opt.nahWand && !belegt(x, z, opt.nahWand)) continue;
      if (plaetze.some(([a, b]) => Math.hypot(a - x, b - z) < (opt.abstand || 2.5))) continue;
      plaetze.push([x, z]); return [x, z];
    }
    return null;
  };
  const verteilen = (zz, rand, plan, opt = {}) => {
    plaetze.length = 0;
    for (const [name, n, o2] of plan) for (let k = 0; k < n; k++) { const p = platz(zz, rand, { ...opt, ...(o2 || {}) }); if (p) PRE[name](p[0], p[1], zz, zz() < 0.5); }
  };
  const DEKO = {
    urwald() {
      const zz = zufall(9101);
      verteilen(zz, 48, [['stamm', 10], ['feuer', 2, { r: 2.5 }], ['kiste_bananen', 8], ['kisten', 6], ['totem', 5], ['fass', 4]], { mitteFrei: 14, wo: (x, z) => !((z > 23 && z < 31) || Math.hypot(x, z + 37) < 6) });
    },
    backrooms() {
      const zz = zufall(9202), { N, Z, R } = BR;
      plaetze.length = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (brEng(i, j) || brPool(i, j) || zz() < 0.45) continue;
        const [cx, cz] = brZelle(i, j);
        const ox = (zz() < 0.5 ? -1 : 1) * 1.7, oz = (zz() < 0.5 ? -1 : 1) * 1.7, x = cx + ox, z = cz + oz;
        if (belegt(x, z, 0.55)) continue;
        const r = zz();
        if (r < 0.28) PRE.buerostuhl(x, z, zz);
        else if (r < 0.5) PRE.kisten(x, z, zz);
        else if (r < 0.62) PRE.wasserspender(x, z);
        else if (r < 0.75 && !brHalle(i, j)) PRE.schreibtisch(x, z, zz);
        else PRE.pfuetze(x, z, zz);
        if (zz() < 0.25 && !belegt(cx - ox, cz - oz, 0.55)) PRE.pfuetze(cx - ox, cz - oz, zz);
      }
    },
    baustelle() {
      const zz = zufall(9303);
      verteilen(zz, 48, [['palette', 12], ['pylon', 26, { r: 0.6, abstand: 1.5 }], ['absperrung', 10], ['trommel', 6], ['schubkarre', 6], ['dixi', 3, { r: 1.4 }], ['kisten', 6], ['fass', 6]], { mitteFrei: 8 });
    },
    eisberg() {
      const zz = zufall(9404);
      verteilen(zz, 48, [['schlitten', 6], ['eisblock', 12], ['schneebaelle', 10], ['laterne', 10], ['bank', 6], ['fass', 3], ['feuer', 1, { r: 2.5 }]], { mitteFrei: 14 });
    },
    daecher() {
      const zz = zufall(9505);
      verteilen(zz, 48, [['bank', 14], ['muell', 18], ['beet', 10], ['fahrrad', 10], ['briefkasten', 6], ['cafe', 6, { r: 1.6 }]], { nahWand: 2.2, r: 0.7, abstand: 3 });
    },
    freizeitpark() {
      const zz = zufall(9606);
      verteilen(zz, 64, [['bank', 22], ['muell', 22], ['beet', 12], ['laterne', 18], ['cafe', 4, { r: 1.6 }], ['kisten', 6]], { mitteFrei: 14, abstand: 3 });
    },
    spukschloss() {
      const zz = zufall(9707);
      verteilen(zz, 64, [['grab', 26], ['busch', 22, { r: 0.6 }], ['kuerbis', 18, { r: 0.6 }], ['fass', 8], ['laterne', 6], ['kisten', 5]], { mitteFrei: 10, abstand: 2.2 });
    },
    raumstation() {
      // 🛰️ In jeder Röhre: Bildschirme, Kabel, Vorratsbeutel und Griffe an den Wänden (stören beim Laufen nicht)
      const zz = zufall(9808);
      const kabel = M({ color: 0x3a3a3a, roughness: 0.6 }), beutel = [M({ color: 0xe8e0c8, roughness: 1 }), M({ color: 0x6a8ab0, roughness: 1 }), M({ color: 0xd8a040, roughness: 1 })];
      const schirm = [M({ color: 0x0a2a3a, emissive: 0x2ad8ff, emissiveIntensity: 0.9 }), M({ color: 0x0a3a1a, emissive: 0x3aff7a, emissiveIntensity: 0.8 }), M({ color: 0x3a1a0a, emissive: 0xffa03a, emissiveIntensity: 0.8 })];
      for (const r of RS_ROHR) {
        const { achse, m0, m1, quer, Y } = r, L = m1 - m0;
        const P = (t, y, s) => achse === 'x' ? [m0 + t, y, quer + s] : [quer + s, y, m0 + t];
        for (const s of [-1, 1]) {   // Kabelbündel oben in den Ecken
          const [x, y, z] = P(L / 2, Y + 1.25, s * 1.3);
          const k = deko(new THREE.CylinderGeometry(0.05, 0.05, L - 0.4, 6), kabel, x, y, z, false); k.rotation[achse === 'x' ? 'z' : 'x'] = Math.PI / 2;
        }
        for (let t = 1.2; t < L - 0.8; t += 1.6) {
          const s = zz() < 0.5 ? -1 : 1, r2 = zz();
          const [x, y, z] = P(t, Y + 0.2, s * (RSI - 0.06));
          if (r2 < 0.45) { const m = deko(new THREE.PlaneGeometry(0.7, 0.45), schirm[Math.floor(zz() * 3)], x, y, z, false); m.rotation.y = achse === 'x' ? (s > 0 ? Math.PI : 0) : (s > 0 ? -Math.PI / 2 : Math.PI / 2); }
          else if (r2 < 0.8) { const [bx, by, bz] = P(t, Y - 0.3 + zz() * 0.6, s * (RSI - 0.15)); deko(new THREE.BoxGeometry(achse === 'x' ? 0.4 : 0.22, 0.3, achse === 'x' ? 0.22 : 0.4), beutel[Math.floor(zz() * 3)], bx, by, bz, false); }
          else { const [hx, hy, hz] = P(t, Y + 0.6, s * (RSI - 0.08)); const g = deko(new THREE.TorusGeometry(0.15, 0.025, 5, 12, Math.PI), M({ color: 0xffd23f, roughness: 0.5 }), hx, hy, hz, false); g.rotation.y = achse === 'x' ? 0 : Math.PI / 2; }
        }
      }
      RS_ROHR.length = 0;
    },
    lobby() {
      const zz = zufall(9909);
      for (const [x, z] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) PRE.laterne(x, z);
      plaetze.length = 0;
      for (let k = 0; k < 4; k++) { const p = platz(zz, 14.5, { r: 1.2, abstand: 3, wo: (x, z) => Math.abs(z) > 4 && Math.abs(x) < 12 && z > 1 && !(x < -4 && z < 9) }); if (p) PRE.bank(p[0], p[1], zz, false); }
    },
  };
  // Nach dem Bauen jeder Karte: Häuser einrichten + Deko dazu
  const THEMA_KARTE = { urwald: 'huette', baustelle: 'buero', eisberg: 'huette', daecher: 'wohnung', freizeitpark: 'laden', spukschloss: 'huette', raumstation: 'buero', backrooms: 'buero', lobby: 'wohnung' };
  const mitDeko = (karten) => {
    for (const [id, k] of Object.entries(karten)) {
      const alt = k.bauen;
      k.bauen = function (...a) {
        HAEUSER.length = 0; RS_ROHR.length = 0;
        const r = alt.apply(this, a);
        const vorher = w.koll.length;
        try { einrichtenAlle(THEMA_KARTE[id]); if (DEKO[id]) DEKO[id](); buecherBauen(); } catch (e) { console.warn('Deko-Fehler', id, e); }
        this.dekoKoll = w.koll.length - vorher;   // wie viele Kollisions-Kisten die Deko dazugebracht hat
        return r;
      };
    }
    return karten;
  };

  return { karten: mitDeko({ backrooms, baustelle, eisberg, daecher, freizeitpark, spukschloss, raumstation, lobby }), urwaldExtra: () => { HAEUSER.length = 0; urwaldExtra(); try { einrichtenAlle('huette'); DEKO.urwald(); buecherBauen(); } catch (e) { console.warn('Deko-Fehler urwald', e); } }, urwaldUpdate };
}
