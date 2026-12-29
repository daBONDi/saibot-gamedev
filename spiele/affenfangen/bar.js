// =====================================================================
//  🍹 SAFTBAR (daecher.js): Wandregal mit Saftflaschen, Gläser mit
//  Strohhalm, Obstschale, Barhocker und Hängelampen.
// =====================================================================
export function saftBar(w, streuen, { x0, x1, wandZ, thekeZ0, thekeZ1, thekeY, hocker, decke }) {   // wandZ = Wand hinter der Theke, Gäste sitzen auf der +z-Seite
  const { THREE, deko, saeule } = w;
  const M = o => new THREE.MeshStandardMaterial({ roughness: 0.6, ...o });
  const mitte = (x0 + x1) / 2, lang = x1 - x0;
  const holz = M({ color: 0x5a3420 }), hell = M({ color: 0xa8703c }), chrom = M({ color: 0xd0d4da, metalness: 0.7, roughness: 0.25 }), polster = M({ color: 0xc8283a, roughness: 0.45 });
  const box = (m, x, y, z, a, b, c) => deko(new THREE.BoxGeometry(a, b, c), m, x, y, z);
  const reihe = (liste, geo, mat, schatten = false) => { let k = 0; if (liste.length) streuen(liste.length, geo, mat, () => liste[k++] || null, schatten); };
  const dreh = (punkte, n = 14) => new THREE.LatheGeometry(punkte.map(p => new THREE.Vector2(...p)), n);

  // ---------- 🍾 Wandregal ----------
  const FLASCHEN = [   // ausgedachte Säfte: [Saft, Etikett, Name, Deckel, Form]
    [0xff8a1a, '#fff2d0', 'ORANGE', 0x2f7a2a, 0], [0xc81e3c, '#ffe0e8', 'KIRSCHE', 0xf0f0e8, 1], [0x58b030, '#f0ffd8', 'KIWI', 0x6a4428, 2], [0xf4d020, '#fff8c8', 'BANANE', 0x2a2a2a, 0],
    [0x7a2ab0, '#f0dcff', 'TRAUBE', 0xd8b040, 1], [0x2a9ad8, '#e0f6ff', 'BLAUBEER', 0xf0f0e8, 2], [0xff6a90, '#ffe8f0', 'HIMBEER', 0xc8283a, 0], [0xd8902a, '#fff0d0', 'MANGO', 0x3f8a2e, 1]];
  const FORM = [   // Umriss von unten nach oben, dann Etikett-Radius
    { p: [[0, 0], [0.075, 0], [0.08, 0.02], [0.08, 0.24], [0.03, 0.33], [0.028, 0.41]], r: 0.082, y: 0.13, oben: 0.41 },
    { p: [[0, 0], [0.09, 0], [0.095, 0.03], [0.09, 0.18], [0.035, 0.26], [0.03, 0.36]], r: 0.0955, y: 0.1, oben: 0.36 },
    { p: [[0, 0], [0.065, 0], [0.068, 0.02], [0.068, 0.3], [0.03, 0.35], [0.028, 0.44]], r: 0.0705, y: 0.16, oben: 0.44 }];
  const etikett = (grund, name, farbe) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), f = '#' + farbe.toString(16).padStart(6, '0');
    g.fillStyle = grund; g.fillRect(0, 0, 128, 128); g.fillStyle = f; g.fillRect(0, 0, 128, 8); g.fillRect(0, 120, 128, 8);
    g.beginPath(); g.arc(64, 82, 24, 0, 7); g.fill(); g.fillStyle = '#3f8a2e'; g.beginPath(); g.ellipse(76, 56, 13, 6, -0.5, 0, 7); g.fill();
    let gr = 30; do { g.font = `bold ${gr--}px sans-serif`; } while (g.measureText(name).width > 88);
    g.fillStyle = '#2a1a14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 64, 30);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return M({ map: t });
  };
  const bretter = [1.3, 1.95, 2.6], tief = 0.34, rz = wandZ + tief / 2;
  box(holz, mitte, 2.15, wandZ + 0.03, lang, 2.1, 0.05);
  for (const y of bretter) box(hell, mitte, y - 0.025, rz, lang, 0.05, tief);
  for (let k = 0; k <= 4; k++) box(holz, x0 + k * lang / 4, 2.15, rz, 0.07, 2.1, tief + 0.02);
  box(holz, mitte, 3.2, rz, lang + 0.1, 0.07, tief + 0.06);
  box(M({ color: 0xffe0a0, emissive: 0xffb860, emissiveIntensity: 1.2 }), mitte, 3.14, wandZ + 0.08, lang - 0.1, 0.04, 0.04);   // Lichtleiste
  const plaetze = FLASCHEN.map(() => []);
  bretter.forEach((y, r) => { for (let f = 0; f < 4; f++) for (let k = 0; k < 8; k++) plaetze[(f * 2 + r * 3 + (k > 3 ? 1 : 0)) % 8].push([x0 + (f + (k + 0.75) / 8.5) * lang / 4, y, rz + 0.03, 1, 0, 1]); });
  FLASCHEN.forEach(([saft, grund, name, deckel, art], i) => {
    const F = FORM[art], schild = new THREE.CylinderGeometry(F.r, F.r, 0.13, 14, 1, true, -Math.PI / 2, Math.PI); schild.translate(0, F.y, 0);
    const kappe = new THREE.CylinderGeometry(0.034, 0.034, 0.045, 10); kappe.translate(0, F.oben + 0.015, 0);
    reihe(plaetze[i], dreh(F.p), M({ color: saft, roughness: 0.12 })); reihe(plaetze[i], schild, etikett(grund, name, saft)); reihe(plaetze[i], kappe, M({ color: deckel }));
  });

  // ---------- 🪵 Theke ----------
  const vorn = thekeZ1 + 0.02, tz = (thekeZ0 + thekeZ1) / 2, n = Math.round(lang / 1.1);
  box(hell, mitte, thekeY + 0.03, tz, lang + 0.16, 0.06, thekeZ1 - thekeZ0 + 0.16);
  for (let k = 0; k < n; k++) box(hell, x0 + (k + 0.5) * lang / n, thekeY * 0.52, vorn, lang / n - 0.16, thekeY * 0.68, 0.04);
  const rohr = deko(new THREE.CylinderGeometry(0.03, 0.03, lang, 10), chrom, mitte, 0.22, vorn + 0.16); rohr.rotation.z = Math.PI / 2;   // Fußstange
  const oben = thekeY + 0.06;

  // 🍹 Gläser mit Saft, Strohhalm und Orangenscheibe
  const GETRAENK = [0xff8a1a, 0xe0284a, 0x58c040, 0xffd020, 0xff70b0], glasM = M({ color: 0xe8f8ff, transparent: true, opacity: 0.32, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const glaeser = hocker.map(([x], k) => [x + 0.3, oben, thekeZ1 - 0.25 - (k % 2) * 0.12, 1, k * 1.3, 1]);
  GETRAENK.forEach((f, i) => reihe(glaeser.filter((_, k) => k % 5 === i), dreh([[0, 0.015], [0.045, 0.015], [0.066, 0.17], [0, 0.17]]), M({ color: f, roughness: 0.2, emissive: f, emissiveIntensity: 0.15 })));
  reihe(glaeser, dreh([[0, 0], [0.05, 0], [0.076, 0.21]]), glasM);
  const halm = new THREE.CylinderGeometry(0.008, 0.008, 0.26, 6); halm.rotateZ(-0.25); halm.translate(0.025, 0.2, 0); reihe(glaeser, halm, M({ color: 0xff3a5a }));
  const scheibe = new THREE.CylinderGeometry(0.045, 0.045, 0.012, 16); scheibe.rotateX(Math.PI / 2); scheibe.translate(-0.07, 0.21, 0); reihe(glaeser, scheibe, M({ color: 0xffa030 }));

  // 🍊 Obstschale und Saftspender
  const ox = mitte + 0.4; deko(dreh([[0, 0], [0.1, 0], [0.25, 0.13], [0.23, 0.13], [0, 0.03]], 20), M({ color: 0xf0ece0, side: THREE.DoubleSide }), ox, oben, tz);
  [[-0.1, 0.13, 0.03, 0xff9020], [0.08, 0.13, 0.08, 0xd83030], [0.02, 0.13, -0.1, 0x6ab838], [0, 0.23, 0.01, 0xff9020]].forEach(([a, b, c, f]) => deko(new THREE.SphereGeometry(0.085, 14, 10), M({ color: f, roughness: 0.4 }), ox + a, oben + b, tz + c));
  for (let k = 0; k < 3; k++) { const b = deko(new THREE.TorusGeometry(0.13, 0.027, 8, 12, 2), M({ color: 0xffdc30 }), ox + 0.12, oben + 0.16, tz - 0.05 + k * 0.05); b.rotation.set(0.2 * k, 0, -0.6); }
  [0xff8a1a, 0xd82850].forEach((f, k) => { const sx = x0 + 0.5 + k * 0.42; box(chrom, sx, oben + 0.1, tz - 0.1, 0.28, 0.2, 0.28); deko(new THREE.CylinderGeometry(0.13, 0.13, 0.32, 18), M({ color: f, roughness: 0.15 }), sx, oben + 0.36, tz - 0.1); deko(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 18), chrom, sx, oben + 0.545, tz - 0.1); box(polster, sx, oben + 0.13, tz + 0.07, 0.04, 0.09, 0.07); });

  // ---------- 🪑 Barhocker ----------
  const unsichtbar = M({ visible: false }), sitze = hocker.map(([x, z]) => [x, 0, z, 1, 0, 1]);
  for (const [x, z] of hocker) saeule(x, z, 0.25, 0, 0.8, unsichtbar, 'holz');   // nur zum Anstoßen und Draufspringen
  reihe(sitze, dreh([[0, 0.7], [0.23, 0.7], [0.255, 0.74], [0.24, 0.79], [0, 0.805]], 20), polster, true);
  reihe(sitze, dreh([[0.235, 0.68], [0.245, 0.68], [0.245, 0.71], [0.235, 0.71]], 20), chrom);
  reihe(sitze, dreh([[0, 0], [0.22, 0], [0.22, 0.02], [0.04, 0.05], [0.032, 0.1], [0.032, 0.7]], 18), chrom, true);
  const ring = new THREE.TorusGeometry(0.16, 0.014, 6, 20); ring.rotateX(Math.PI / 2); ring.translate(0, 0.28, 0); reihe(sitze, ring, chrom);
  const strebe = new THREE.CylinderGeometry(0.01, 0.01, 0.32, 6); strebe.rotateZ(Math.PI / 2); strebe.translate(0, 0.28, 0); reihe(sitze, strebe, chrom);

  // ---------- 💡 Hängelampen ----------
  const lampen = [0, 1, 2, 3].map(k => [x0 + (k + 0.5) * lang / 4, decke, tz, 1, 0, 1]), ab = decke - 2.75;
  const kabel = new THREE.CylinderGeometry(0.012, 0.012, ab, 6); kabel.translate(0, -ab / 2, 0); reihe(lampen, kabel, M({ color: 0x1a1a1a }));
  reihe(lampen, dreh([[0.24, -ab - 0.2], [0.2, -ab - 0.08], [0.05, -ab], [0, -ab]], 20), M({ color: 0x2f8a6a, side: THREE.DoubleSide }));
  const birne = new THREE.SphereGeometry(0.075, 12, 10); birne.translate(0, -ab - 0.16, 0); reihe(lampen, birne, M({ color: 0xfff0c8, emissive: 0xffd890, emissiveIntensity: 1.6 }));
}
