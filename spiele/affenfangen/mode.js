// =====================================================================
//  👗 MODE für das Modegeschäft (daecher.js): Kleidung auf Bügeln und
//  Schaufensterpuppen. Alle Muster sind selbst gemalt.
// =====================================================================
export function modeLaden(w, streuen, { staender, puppen }) {   // staender: [[x, z]], Stange läuft in x-Richtung auf 1,9 m   puppen: [[x, z, ry]]
  const { THREE, saeule } = w;
  const M = o => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });

  // ---------- 🎨 Stoffe ----------
  const stoff = (grund, zweite, muster) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = grund; g.fillRect(0, 0, 256, 256); g.fillStyle = g.strokeStyle = zweite;
    if (muster === 'streifen') for (let y = 0; y < 256; y += 40) g.fillRect(0, y, 256, 18);
    if (muster === 'punkte') for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 34 + (y % 2) * 17, y * 34 + 12, 8, 0, 7); g.fill(); }
    if (muster === 'karo') { g.globalAlpha = 0.45; for (let i = 0; i < 256; i += 52) { g.fillRect(i, 0, 24, 256); g.fillRect(0, i, 256, 24); } }
    if (muster === 'stern') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(128 + Math.cos(a) * r, 112 + Math.sin(a) * r); } g.fill(); }
    if (muster === 'banane') { g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.arc(128, 80, 46, 0.35, 2.6); g.stroke(); }
    if (muster === 'knoepfe') { g.fillRect(125, 0, 5, 256); for (let y = 40; y < 250; y += 44) { g.beginPath(); g.arc(142, y, 7, 0, 7); g.fill(); } g.fillRect(48, 168, 48, 5); g.fillRect(166, 168, 48, 5); }
    if (muster === 'jeans') { g.fillRect(0, 0, 256, 20); g.lineWidth = 3; g.setLineDash([8, 6]); for (const x of [16, 118, 138, 240]) { g.beginPath(); g.moveTo(x, 24); g.lineTo(x, 256); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return M({ map: t });
  };

  // ---------- ✂️ Schnitte (halber Umriss, wird gespiegelt; oben = 0) ----------
  const SCHNITT = {
    shirt: [[0, -0.07], [0.08, 0], [0.17, -0.03], [0.34, -0.19], [0.26, -0.28], [0.19, -0.22], [0.19, -0.66], [0, -0.67]],
    pulli: [[0, -0.05], [0.08, 0], [0.18, -0.04], [0.33, -0.54], [0.24, -0.58], [0.19, -0.3], [0.2, -0.68], [0, -0.69]],
    kleid: [[0, -0.12], [0.07, -0.08], [0.09, 0], [0.13, 0], [0.16, -0.16], [0.12, -0.38], [0.31, -0.98], [0.16, -1.02], [0, -1]],
    hose: [[0, -0.02], [0.18, -0.02], [0.23, -0.96], [0.08, -0.97], [0.01, -0.36], [0, -0.35]],
    rock: [[0, -0.02], [0.15, -0.02], [0.3, -0.5], [0.15, -0.54], [0, -0.52]],
  };
  const naehen = art => {
    const h = SCHNITT[art], form = new THREE.Shape([...h, ...h.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(form, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2 }); geo.translate(0, 0, -0.025);
    geo.computeBoundingBox(); const b = geo.boundingBox, p = geo.attributes.position, uv = geo.attributes.uv;   // Muster einmal über das ganze Teil legen
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y));
    return geo;
  };
  const SORTEN = [
    ['shirt', '#d83a3a', '#ffffff', 'streifen'], ['kleid', '#ff5ab4', '#ffffff', 'punkte'], ['hose', '#3a5f98', '#d8a850', 'jeans'], ['pulli', '#3fa85a', '#f4f0d0', 'streifen'],
    ['shirt', '#2f7fd5', '#ffe14a', 'banane'], ['rock', '#8a3ab0', '#ffd0f0', 'punkte'], ['pulli', '#7a4a2a', '#f0d8a0', 'knoepfe'], ['shirt', '#f4f0e4', '#ff8a2a', 'stern'],
    ['kleid', '#f2c230', '#d8602a', 'karo'], ['pulli', '#2a3a5a', '#c8d0e0', 'knoepfe'], ['hose', '#4a4a50', '#8a8a90', 'jeans'], ['shirt', '#30b0a8', '#ffffff', 'karo'],
  ];

  // ---------- 🧥 Kleiderständer ----------
  const plaetze = SORTEN.map(() => []), buegel = []; let nr = 0;
  for (const [x, z] of staender) for (let k = 0; k < 7; k++) { const p = [x - 0.9 + k * 0.3, 1.74, z, 1, 0.95 + (k % 3) * 0.08, 1]; plaetze[(nr++ * 5) % SORTEN.length].push(p); buegel.push(p); }
  const reihe = (liste, geo, mat, schatten) => { let k = 0; streuen(liste.length, geo, mat, () => liste[k++] || null, schatten); };
  SORTEN.forEach(([art, a, b, muster], i) => plaetze[i].length && reihe(plaetze[i], naehen(art), stoff(a, b, muster), true));
  const draht = M({ color: 0xc8ccd2, metalness: 0.6, roughness: 0.3 }), haken = new THREE.TorusGeometry(0.065, 0.009, 6, 12, Math.PI * 1.25); haken.rotateZ(-0.8); haken.translate(0, 0.14, 0); haken.rotateY(Math.PI / 2);
  const stiel = new THREE.CylinderGeometry(0.009, 0.009, 0.1, 6); stiel.translate(0, 0.03, 0);
  const holz = new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8); holz.rotateZ(Math.PI / 2); holz.translate(0, -0.02, 0);
  reihe(buegel, haken, draht); reihe(buegel, stiel, draht); reihe(buegel, holz, M({ color: 0xb98552 }));

  // ---------- 🧍 Schaufensterpuppen ----------
  const haut = M({ color: 0xeadfd0, roughness: 0.45 }), fuss = M({ color: 0x33343a, roughness: 0.4, metalness: 0.4 }), unsichtbar = M({ visible: false });
  const ANZUG = [
    { oben: stoff('#2f7fd5', '#ffffff', 'streifen'), unten: M({ color: 0x33343a }), hut: 0xd83a3a },
    { kleid: stoff('#ff5ab4', '#ffffff', 'punkte'), hut: 0xf2c230 },
    { oben: stoff('#f2c230', '#d8602a', 'karo'), unten: stoff('#3a5f98', '#d8a850', 'jeans') },
  ];
  puppen.forEach(([x, z, ry], n) => {
    const a = ANZUG[n % ANZUG.length], g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; w.gruppe.add(g);
    const teil = (geo, mat, px, py, pz = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.z = rz; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const rumpf = (punkte, mat) => { const m = teil(new THREE.LatheGeometry(punkte.map(p => new THREE.Vector2(...p)), 20), mat, 0, 0); m.scale.z = 0.68; m.rotation.y = Math.PI; };   // rund gedreht und flach gedrückt
    teil(new THREE.CylinderGeometry(0.32, 0.34, 0.05, 24), fuss, 0, 0.025);
    for (const s of [-1, 1]) {
      teil(new THREE.CapsuleGeometry(a.unten ? 0.085 : 0.065, 0.66, 4, 10), a.unten || haut, s * 0.1, 0.5);
      teil(new THREE.CapsuleGeometry(0.055, 0.1, 4, 8), fuss, s * 0.1, 0.1, 0.05).rotation.x = Math.PI / 2;
      teil(new THREE.CapsuleGeometry(0.045, 0.46, 4, 10), haut, s * 0.28, 1.12, 0, s * 0.2);
      teil(new THREE.CapsuleGeometry(0.068, 0.12, 4, 10), a.oben || a.kleid, s * 0.225, 1.32, 0, s * 0.3);   // Ärmel
      teil(new THREE.SphereGeometry(0.055, 10, 8), haut, s * 0.335, 0.84);
    }
    if (a.kleid) rumpf([[0.36, 0.5], [0.16, 1.02], [0.2, 1.25], [0.21, 1.36], [0.07, 1.45]], a.kleid);
    else { rumpf([[0, 0.82], [0.19, 0.84], [0.18, 0.95]], a.unten); rumpf([[0.2, 0.88], [0.17, 1.05], [0.21, 1.25], [0.21, 1.36], [0.07, 1.45]], a.oben); }
    teil(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 12), haut, 0, 1.49);
    teil(new THREE.SphereGeometry(0.12, 18, 14), haut, 0, 1.65).scale.set(0.9, 1.2, 1);
    if (a.hut) { const h = M({ color: a.hut }); teil(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), h, 0, 1.72); teil(new THREE.CylinderGeometry(0.11, 0.125, 0.12, 20), h, 0, 1.78); }
    saeule(x, z, 0.3, 0, 1.8, unsichtbar, 'holz');   // nur zum Anstoßen
  });
}
