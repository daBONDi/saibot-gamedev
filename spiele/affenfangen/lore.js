// 🛒 Die Lore neben dem Minen-Tor: schräge Wanne, Eisenrand, Räder auf Schienen, Kristalle und Laterne.
export function loreBauen(THREE, deko, MAT, x, z) {
  const V = (a, b, c) => new THREE.Vector3(x + a, b, z + c);
  const kasten = (b, h, t, mat, a, y, c) => deko(new THREE.BoxGeometry(b, h, t), mat, x + a, y, z + c);
  const rund = (r, l, mat, a, y, c, achse) => { const m = deko(new THREE.CylinderGeometry(r, r, l, 20), mat, x + a, y, z + c); if (achse === 'x') m.rotation.z = Math.PI / 2; if (achse === 'z') m.rotation.x = Math.PI / 2; return m; };
  const stange = (p, q, r, mat) => { const d = q.clone().sub(p), m = deko(new THREE.CylinderGeometry(r, r, d.length(), 8), mat, ...p.clone().add(q).multiplyScalar(0.5).toArray()); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  const niete = p => deko(new THREE.SphereGeometry(0.018, 8, 6), MAT.metall, p.x, p.y, p.z, false);

  // Schienen und Schwellen
  for (const a of [-0.27, 0.27]) kasten(0.05, 0.07, 1.7, MAT.metall, a, 0.105, 0);
  for (let c = -0.72; c < 0.8; c += 0.24) kasten(0.82, 0.06, 0.12, MAT.holz, 0, 0.04, c);

  // Räder mit Spurkranz, Achsen und Rahmen
  for (const c of [-0.27, 0.27]) {
    rund(0.028, 0.6, MAT.schwarz, 0, 0.28, c, 'x');
    for (const s of [-1, 1]) { rund(0.14, 0.07, MAT.dunkel, s * 0.27, 0.28, c, 'x'); rund(0.17, 0.02, MAT.dunkel, s * 0.225, 0.28, c, 'x'); rund(0.05, 0.03, MAT.metall, s * 0.32, 0.28, c, 'x'); }
  }
  for (const a of [-0.16, 0.16]) kasten(0.07, 0.09, 0.78, MAT.schwarz, a, 0.34, 0);
  for (const s of [-1, 1]) { rund(0.035, 0.12, MAT.schwarz, 0, 0.38, s * 0.45, 'z'); rund(0.07, 0.03, MAT.metall, 0, 0.38, s * 0.51, 'z'); }

  // Wanne: unten schmal, oben breit und offen
  const U = [[-0.23, -0.33], [0.23, -0.33], [0.23, 0.33], [-0.23, 0.33]].map(([a, c]) => V(a, 0.39, c));
  const O = [[-0.36, -0.48], [0.36, -0.48], [0.36, 0.48], [-0.36, 0.48]].map(([a, c]) => V(a, 0.83, c));
  const wand = (ecken) => {
    const g = new THREE.BufferGeometry().setFromPoints(ecken.map(p => p.clone().sub(V(0, 0, 0))));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    deko(g, MAT.lore, x, 0, z);
  };
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; wand([U[j], U[i], O[i], O[j]]); }
  wand([U[0], U[1], U[2], U[3]]);
  // Eisenrand, Kanten und Nieten
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    stange(O[i], O[j], 0.035, MAT.metall); stange(U[i], U[j], 0.022, MAT.schwarz); stange(U[i], O[i], 0.025, MAT.metall);
    deko(new THREE.SphereGeometry(0.048, 10, 8), MAT.metall, O[i].x, O[i].y, O[i].z);
    for (let k = 1; k < 5; k++) { const p = O[i].clone().lerp(O[j], k / 5); p.y += 0.033; niete(p); }
  }

  // Ladung: Gestein, darin die Kristalle
  [[-0.17, -0.27, 0.15], [0.16, -0.24, 0.17], [0, -0.02, 0.2], [-0.19, 0.14, 0.15], [0.19, 0.16, 0.15], [-0.04, 0.3, 0.16]].forEach(([a, c, r], k) => {
    const m = deko(new THREE.DodecahedronGeometry(r), MAT.fels, x + a, 0.74, z + c); m.rotation.set(k, k * 1.7, k * 0.6);
  });
  [['gold', -0.14, -0.24, 0.1], ['lila', 0.08, 0.04, 0.14], ['cyan', -0.17, 0.2, 0.11], ['smaragd', 0.19, -0.2, 0.12], ['rubin', 0.1, 0.29, 0.09], ['gold', -0.03, -0.08, 0.08]].forEach(([mat, a, c, r], k) => {
    const m = deko(new THREE.OctahedronGeometry(1), MAT[mat], x + a, 0.9 + r * 0.3, z + c); m.scale.set(r * 0.65, r * 1.3, r * 0.65); m.rotation.set(Math.sin(k * 2) * 0.45, k, Math.cos(k * 3) * 0.45);
  });

  // Laterne vorne an einem Haken
  stange(V(0, 0.83, 0.48), V(0, 0.95, 0.57), 0.012, MAT.schwarz);
  kasten(0.09, 0.11, 0.09, MAT.lampe, 0, 0.87, 0.57);
  for (const y of [0.805, 0.935]) kasten(0.12, 0.025, 0.12, MAT.schwarz, 0, y, 0.57);
}
