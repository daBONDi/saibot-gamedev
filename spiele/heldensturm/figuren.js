// =====================================================================
//  🧍 FIGUREN für Heldensturm – alle Helden aus 3D-Formen gebaut
//  Jede Figur schaut nach -Z (vorne). Schwarze Comic-Umrisse inklusive!
// =====================================================================
import * as THREE from 'three';

// Umriss: die Figur wird von hinten noch einmal etwas dicker in Schwarz gemalt
const UMRISS = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  vertexShader: 'void main(){ vec3 p = position + normal * 0.018; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.07, 0.05, 0.11, 1.0); }',
});

const K = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const C = (r1, r2, h, n = 14) => new THREE.CylinderGeometry(r1, r2, h, n);
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const KE = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n);
const KA = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 12);
const TO = (r, t, n = 18, bogen = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, n, bogen);
const HALB = (r) => new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
const KAPPE = (r, bis) => new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * bis);

export function baueFigur(id, teamFarbe) {
  const mats = [], umrisse = [];
  const M = (farbe, extra = {}) => { const m = new THREE.MeshToonMaterial(Object.assign({ color: farbe, transparent: true }, extra)); mats.push(m); return m; };
  const L = (farbe, i = 1) => M(farbe, { emissive: farbe, emissiveIntensity: i });
  function teil(el, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], umriss = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(p[0], p[1], p[2]); m.rotation.set(r[0], r[1], r[2]); m.scale.set(s[0], s[1], s[2]);
    m.castShadow = true; el.add(m);
    if (umriss) { const u = new THREE.Mesh(geo, UMRISS); m.add(u); umrisse.push(u); }
    return m;
  }
  const team = M(teamFarbe), teamL = L(teamFarbe, 0.8), weiss = M(0xffffff), schwarz = M(0x1c1a22), dunkel = M(0x2b2b38);
  const gruppe = new THREE.Group(), koerper = new THREE.Group(); gruppe.add(koerper);
  const waffe = new THREE.Group(); waffe.position.set(0.16, 1.2, -0.42); koerper.add(waffe);
  const extra = {};

  function gesicht(kopf, o) {
    for (const x of [-0.085, 0.085]) {
      if (!o.keineAugen) {
        teil(kopf, K(0.062), weiss, [x, 0.02, -0.198], [0, 0, 0], [1, 1.25, 0.6], false);
        teil(kopf, K(0.04), M(o.augen || 0x3a6ea5), [x, 0.012, -0.228], [0, 0, 0], [1, 1.2, 0.5], false);
        teil(kopf, K(0.021), schwarz, [x, 0.012, -0.246], [0, 0, 0], [1, 1.2, 0.5], false);
        teil(kopf, K(0.011), weiss, [x + 0.013, 0.035, -0.254], [0, 0, 0], [1, 1, 1], false);
      }
      if (!o.keineBrauen) teil(kopf, B(0.085, 0.02, 0.02), M(o.brauen || 0x3a2a1a), [x, 0.105, -0.213], [0, 0, x > 0 ? -0.15 : 0.15], [1, 1, 1], false);
    }
    if (!o.keinMund) teil(kopf, TO(0.042, 0.011, 10, Math.PI), M(0x7a2a2a), [0, -0.085, -0.213], [0, 0, Math.PI], [1, 1, 1], false);
    if (!o.keineNase) teil(kopf, K(0.028), o.haut, [0, -0.02, -0.238], [0, 0, 0], [1, 1, 1], false);
    if (!o.keineOhren) for (const x of [-0.235, 0.235]) teil(kopf, K(0.05), o.haut, [x, 0, 0], [0, 0, 0], [0.5, 1, 0.8]);
  }
  // Grundkörper für alle "Menschen-Formen"
  function mensch(o) {
    const bein = x => {
      const p = new THREE.Group(); p.position.set(x, 0.82, 0); koerper.add(p);
      teil(p, KA(0.09, 0.24), o.hose, [0, -0.19, 0]);
      teil(p, KA(0.08, 0.22), o.hose2 || o.hose, [0, -0.49, 0]);
      teil(p, K(0.11), o.schuh, [0, -0.74, -0.06], [0, 0, 0], o.schuhForm || [0.85, 0.55, 1.45]);
      if (o.schuhStreifen) teil(p, B(0.19, 0.03, 0.14), o.schuhStreifen, [0, -0.7, -0.03], [0, 0, 0], [1, 1, 1], false);
      return p;
    };
    const beinL = bein(-0.12), beinR = bein(0.12);
    teil(koerper, K(0.2), o.hose, [0, 0.86, 0], [0, 0, 0], [1.05, 0.62, 0.82]);
    const rumpf = teil(koerper, KA(0.2, 0.3), o.oberteil, [0, 1.16, 0], [0, 0, 0], [1.1, 1, 0.78]);
    teil(koerper, C(0.07, 0.08, 0.12), o.haut, [0, 1.45, 0], [0, 0, 0], [1, 1, 1], false);
    const arm = x => {
      const p = new THREE.Group(); p.position.set(x, 1.38, 0); koerper.add(p);
      teil(p, K(0.09), o.schulter || o.oberteil, [0, 0, 0]);
      teil(p, KA(0.065, 0.2), o.aermel || o.oberteil, [0, -0.15, 0]);
      teil(p, KA(0.058, 0.18), o.unterarm || o.haut, [0, -0.38, 0]);
      teil(p, K(0.075), o.hand || o.haut, [0, -0.54, 0]);
      return p;
    };
    const armL = arm(-0.29), armR = arm(0.29);
    const kopf = new THREE.Group(); kopf.position.set(0, 1.67, 0); koerper.add(kopf);
    if (!o.keinKopf) { teil(kopf, K(0.24, 22, 16), o.haut, [0, 0, 0], [0, 0, 0], [1, 1.05, 1]); gesicht(kopf, o); }
    return { beinL, beinR, armL, armR, kopf, rumpf };
  }

  let t;
  if (id === 'bea') {
    // ⚡ Bea Blitz: orange Stachelhaare, Fliegerbrille, gelbe Jacke mit Blitz
    const haut = M(0xf5c7a0), gelb = M(0xffd23f), haar = M(0xff7a1a);
    t = mensch({ haut, hose: team, hose2: dunkel, schuh: weiss, schuhStreifen: team, oberteil: gelb, schulter: gelb, aermel: gelb, unterarm: haut, hand: dunkel, augen: 0x2f8f5a });
    teil(koerper, B(0.03, 0.42, 0.03), dunkel, [0, 1.16, -0.163], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.13, 0.045, 16), dunkel, [0, 1.41, 0], [Math.PI / 2, 0, 0]);
    for (const a of [t.armL, t.armR]) teil(a, C(0.072, 0.072, 0.05), dunkel, [0, -0.25, 0], [0, 0, 0], [1, 1, 1], false);
    const s = new THREE.Shape(); s.moveTo(0.02, 0.17); s.lineTo(-0.07, -0.01); s.lineTo(0, -0.01); s.lineTo(-0.04, -0.17); s.lineTo(0.08, 0.04); s.lineTo(0.01, 0.04); s.lineTo(0.06, 0.17); s.closePath();
    teil(koerper, new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), L(0xffe066, 0.6), [0, 1.2, 0.17], [0, Math.PI, 0], [1, 1, 1], false);
    teil(koerper, B(0.36, 0.06, 0.3), team, [0, 0.96, 0], [0, 0, 0], [1, 1, 1], false); // Gürtel
    teil(t.kopf, KAPPE(0.255, 0.42), haar, [0, 0.02, 0.02], [-0.35, 0, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 7 - 0.5) * 2.6;
      teil(t.kopf, KE(0.07, 0.26, 6), haar, [Math.sin(a) * 0.17, 0.18 + Math.cos(a) * 0.04, 0.1 + Math.cos(a) * 0.08], [0.9, 0, -a * 0.6]);
    }
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, C(0.058, 0.058, 0.04, 14), M(0x555566), [x, 0.17, -0.18], [Math.PI / 2 - 0.6, 0, 0]);
      teil(t.kopf, C(0.046, 0.046, 0.045, 14), L(0x8fe3ff, 0.5), [x, 0.172, -0.182], [Math.PI / 2 - 0.6, 0, 0], [1, 1, 1], false);
    }
    teil(t.kopf, TO(0.25, 0.016, 24), dunkel, [0, 0.12, 0.02], [Math.PI / 2 + 0.3, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.1, 0.13, 0.48), dunkel, [0, 0, 0]);
    teil(waffe, C(0.035, 0.035, 0.24), M(0x888899), [0, 0.02, -0.34], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) teil(waffe, TO(0.055, 0.016, 12), L(0xffe066), [0, 0.02, -0.18 - i * 0.07], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.07, 0.09, 0.14), team, [0, 0.09, 0.06]);
    teil(waffe, B(0.05, 0.14, 0.07), dunkel, [0, -0.12, 0.08], [0.3, 0, 0]);
  } else if (id === 'bruno') {
    // 🛡️ Bruno Bollwerk: riesige Rüstung, Helm mit Leuchtvisier, Kanone
    const metall = M(0x8fa3b8), metallD = M(0x5f6f82), gold = M(0xe0b040);
    t = mensch({ haut: M(0xd9a27a), hose: metallD, hose2: metallD, schuh: metall, schuhForm: [1.1, 0.7, 1.6], oberteil: metall, schulter: metall, aermel: metallD, unterarm: metall, hand: metallD, keinKopf: true });
    teil(koerper, K(0.3), metall, [0, 1.2, -0.02], [0, 0, 0], [1.35, 1.05, 0.95]);
    teil(koerper, B(0.4, 0.3, 0.1), team, [0, 1.24, -0.26], [0.1, 0, 0]);
    teil(koerper, C(0.07, 0.07, 0.11, 6), L(0xffffff, 0.5), [0, 1.24, -0.32], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(koerper, C(0.3, 0.3, 0.1), dunkel, [0, 0.96, 0]);
    teil(koerper, B(0.12, 0.1, 0.06), gold, [0, 0.96, -0.29], [0, 0, 0], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) {
      teil(a, HALB(0.19), metall, [0, 0.03, 0], [0, 0, 0], [1, 0.9, 1]);
      teil(a, TO(0.17, 0.03, 18), team, [0, 0.03, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      teil(a, K(0.11), metall, [0, -0.52, 0]);
    }
    teil(t.kopf, K(0.27, 20, 16), metall, [0, 0.02, 0], [0, 0, 0], [1, 1.05, 1.05]);
    teil(t.kopf, B(0.36, 0.08, 0.1), teamL, [0, 0.03, -0.24], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, B(0.05, 0.16, 0.42), team, [0, 0.27, 0.02]);
    teil(t.kopf, C(0.1, 0.12, 0.12), metallD, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.27, 0.27]) teil(t.kopf, C(0.06, 0.06, 0.05), metallD, [x, 0, 0], [0, 0, Math.PI / 2]);
    waffe.position.set(0.36, 1.12, -0.38);
    teil(waffe, C(0.13, 0.15, 0.62), dunkel, [0, 0, -0.05], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.2, 0.2, 0.22, 10), metallD, [0, 0.02, 0.16], [Math.PI / 2, 0, 0]);
    teil(waffe, TO(0.14, 0.035, 16), team, [0, 0, -0.36], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 4; i++) teil(waffe, C(0.03, 0.03, 0.08), L(0xffa040, 0.6), [Math.cos(i * 1.57) * 0.07, Math.sin(i * 1.57) * 0.07, -0.37], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  } else if (id === 'kiki') {
    // 🌿 Kiki Kraut: Blätterhaare, Blumenkranz, Blütenkleid, Zauberstab
    const haut = M(0xffd9b8), gruen = M(0x7ed957), gruenD = M(0x3f9a3a), rosa = M(0xff77b7), braun = M(0x8a5a32);
    t = mensch({ haut, hose: braun, hose2: braun, schuh: braun, oberteil: gruen, aermel: gruen, augen: 0x4a8a2a, brauen: 0x3f7a2a });
    teil(koerper, KE(0.36, 0.55, 14), gruen, [0, 0.9, 0], [0, 0, 0], [1, 1, 0.85]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; teil(koerper, K(0.12), i % 2 ? rosa : gruenD, [Math.sin(a) * 0.3, 0.66, Math.cos(a) * 0.26], [0, a, 0.3], [1, 0.4, 1.4]); }
    teil(koerper, TO(0.12, 0.05, 14), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, B(0.08, 0.3, 0.04), team, [0.08, 1.25, -0.16], [0, 0, -0.2], [1, 1, 1], false);
    teil(t.kopf, KAPPE(0.258, 0.45), gruenD, [0, 0.02, 0.02], [-0.3, 0, 0]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; teil(t.kopf, K(0.1), i % 2 ? gruen : gruenD, [Math.sin(a) * 0.22, 0.1 + Math.cos(a * 2) * 0.03, Math.cos(a) * 0.2 + 0.04], [0.3, a, 0], [0.6, 0.35, 1.5]); }
    for (let i = 0; i < 5; i++) {
      const a = (i / 4 - 0.5) * 2.4, x = Math.sin(a) * 0.2, z = -Math.cos(a) * 0.12 + 0.02;
      teil(t.kopf, K(0.045), i % 2 ? M(0xffffff) : rosa, [x, 0.22, z], [0, 0, 0], [1, 0.6, 1], false);
      teil(t.kopf, K(0.02), M(0xffe066), [x, 0.245, z], [0, 0, 0], [1, 1, 1], false);
    }
    teil(koerper, K(0.15), gruenD, [0, 1.25, 0.2], [0.4, 0, 0], [1.2, 0.3, 1.6]);
    teil(waffe, C(0.025, 0.035, 0.6, 8), braun, [0, 0, -0.05], [Math.PI / 2, 0, 0]);
    teil(waffe, K(0.08), L(0x9cff70, 0.8), [0, 0, -0.37], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 5; i++) teil(waffe, K(0.055), rosa, [Math.cos(i * 1.26) * 0.08, Math.sin(i * 1.26) * 0.08, -0.34], [0, 0, i * 1.26], [1, 0.4, 1], false);
    teil(waffe, K(0.06), gruen, [0.05, 0.03, -0.18], [0, 0, 0.6], [1.6, 0.3, 0.8], false);
  } else if (id === 'nox') {
    // 🦉 Nox Nachtfalke: Eulenkapuze, große Leuchtbrille, Federumhang
    const haut = M(0xe6bfa0), lila = M(0x6b4ab0), lilaD = M(0x3f2a78), gold = M(0xe0b040);
    t = mensch({ haut, hose: lilaD, hose2: dunkel, schuh: dunkel, oberteil: lila, aermel: lilaD, hand: dunkel, augen: 0x7a4aff, keinMund: true });
    teil(t.kopf, K(0.285, 20, 14), lila, [0, 0.05, 0.06], [0, 0, 0], [1.05, 1.05, 1]);
    for (const x of [-0.15, 0.15]) teil(t.kopf, KE(0.08, 0.26, 5), lila, [x, 0.34, 0.02], [0, 0, x > 0 ? -0.35 : 0.35]);
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, TO(0.072, 0.018, 18), gold, [x, 0.03, -0.24], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.07), L(0xffd23f, 0.6), [x, 0.03, -0.235], [0, 0, 0], [1, 1, 0.35], false);
    }
    teil(t.kopf, B(0.3, 0.12, 0.08), dunkel, [0, -0.1, -0.2], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, KE(0.03, 0.08, 4), gold, [0, -0.04, -0.27], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.14, 0.05, 14), team, [0, 1.4, 0], [Math.PI / 2, 0, 0]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) teil(koerper, K(0.13), r % 2 ? lilaD : lila, [(i - 1.5) * 0.13, 1.25 - r * 0.2, 0.2 + r * 0.02], [0.2, 0, 0], [0.6, 1.6, 0.25]);
    teil(koerper, C(0.24, 0.24, 0.07), M(0x5a3d22), [0, 0.96, 0]);
    for (const x of [-0.18, 0.18]) teil(koerper, B(0.1, 0.1, 0.08), M(0x5a3d22), [x, 0.93, -0.18]);
    teil(waffe, B(0.07, 0.1, 1.05), dunkel, [0, 0, -0.15]);
    teil(waffe, B(0.08, 0.16, 0.25), M(0x5a3d22), [0, -0.04, 0.32]);
    teil(waffe, C(0.045, 0.045, 0.32, 12), team, [0, 0.1, -0.08], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.03, 0.03, 0.02, 12), L(0x9fe8ff, 0.8), [0, 0.1, -0.25], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  } else if (id === 'rolli') {
    // 🤖 Robo Rolli: runder Roboter mit Bildschirm-Gesicht und Laserarm
    const silber = M(0xdfe6ee), grau = M(0x7a8594), cyan = L(0x46e6ff, 1);
    const bein = x => { const p = new THREE.Group(); p.position.set(x, 0.75, 0); koerper.add(p);
      teil(p, C(0.07, 0.07, 0.45), grau, [0, -0.22, 0]); teil(p, K(0.08), silber, [0, -0.45, 0]); teil(p, B(0.22, 0.12, 0.34), silber, [0, -0.68, -0.04]); return p; };
    const beinL = bein(-0.2), beinR = bein(0.2);
    const bauch = teil(koerper, K(0.42, 24, 18), silber, [0, 1.05, 0]);
    teil(koerper, TO(0.42, 0.05, 28), team, [0, 1.05, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, C(0.12, 0.12, 0.05, 16), cyan, [0, 1.12, -0.41], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) teil(koerper, B(0.05, 0.03, 0.02), L(0x7aff7a, 0.8), [-0.12 + i * 0.12, 0.92, -0.4], [0, 0, 0], [1, 1, 1], false);
    const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.28, 0); koerper.add(p);
      teil(p, K(0.11), team, [0, 0, 0]); teil(p, C(0.06, 0.06, 0.3), grau, [0, -0.18, 0]); teil(p, K(0.07), silber, [0, -0.34, 0]);
      teil(p, C(0.055, 0.055, 0.25), grau, [0, -0.48, 0]); teil(p, B(0.05, 0.12, 0.04), silber, [-0.04, -0.64, 0]); teil(p, B(0.05, 0.12, 0.04), silber, [0.04, -0.64, 0]); return p; };
    const armL = arm(-0.48), armR = arm(0.48);
    const kopf = new THREE.Group(); kopf.position.set(0, 1.67, 0); koerper.add(kopf);
    teil(kopf, K(0.27, 22, 16), silber, [0, -0.02, 0], [0, 0, 0], [1.1, 0.85, 1]);
    teil(kopf, K(0.21), M(0x1a2030), [0, -0.02, -0.12], [0, 0, 0], [1.15, 0.75, 0.6], false);
    const augeM = teil(kopf, K(0.07), cyan, [-0.07, 0, -0.245], [0, 0, 0], [1, 1.3, 0.3], false);
    teil(kopf, K(0.07), cyan, [0.07, 0, -0.245], [0, 0, 0], [1, 1.3, 0.3], false);
    teil(kopf, TO(0.04, 0.008, 10, Math.PI), cyan, [0, -0.09, -0.24], [0, 0, Math.PI], [1, 1, 1], false);
    teil(kopf, C(0.015, 0.015, 0.2), grau, [0, 0.3, 0]);
    teil(kopf, K(0.05), L(0xff4040, 1), [0, 0.42, 0], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.3, 0.3]) teil(kopf, C(0.07, 0.07, 0.06), team, [x, -0.02, 0], [0, 0, Math.PI / 2]);
    waffe.position.set(0.48, 1.0, -0.38);
    teil(waffe, C(0.08, 0.1, 0.45), grau, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 2; i++) teil(waffe, TO(0.09, 0.02, 14), cyan, [0, 0, -0.12 - i * 0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, K(0.06), cyan, [0, 0, -0.25], [0, 0, 0], [1, 1, 1], false);
    // Rollmodus: eine große Kugel
    const kugel = teil(gruppe, K(0.75, 24, 16), silber, [0, 0.75, 0]);
    teil(kugel, TO(0.75, 0.06, 28), team, [0, 0, 0], [0, 0, 0]);
    teil(kugel, TO(0.75, 0.06, 28), team, [0, 0, 0], [Math.PI / 2, 0, 0]);
    kugel.visible = false;
    extra.kugel = kugel; extra.augeM = augeM;
    t = { beinL, beinR, armL, armR, kopf, rumpf: bauch };
  } else if (id === 'fritzi') {
    // 🐸 Fritzi Frosch: großer Froschkopf mit Glupschaugen, Blasenrucksack
    const gruen = M(0x6cc24a), gruenD = M(0x3f8f2f), gelb = M(0xf6e7a0);
    t = mensch({ haut: gruen, hose: team, hose2: gruen, schuh: gruen, schuhForm: [1.4, 0.4, 1.6], oberteil: gruen, aermel: gruen, unterarm: gruen, hand: gruen, keinKopf: true });
    teil(koerper, K(0.2), gelb, [0, 1.12, -0.11], [0, 0, 0], [1, 1.3, 0.5], false);
    teil(koerper, B(0.46, 0.3, 0.3), team, [0, 1.25, 0.04], [0, 0, 0], [1, 1, 1]);
    teil(t.kopf, K(0.27, 22, 16), gruen, [0, -0.04, 0], [0, 0, 0], [1.3, 0.85, 1.05]);
    for (const x of [-0.13, 0.13]) {
      teil(t.kopf, K(0.1), gruen, [x, 0.15, -0.08]);
      teil(t.kopf, K(0.075), weiss, [x, 0.17, -0.14], [0, 0, 0], [1, 1, 0.8], false);
      teil(t.kopf, K(0.04), schwarz, [x, 0.17, -0.2], [0, 0, 0], [1, 1.3, 0.5], false);
      teil(t.kopf, K(0.015), weiss, [x + 0.015, 0.19, -0.215], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.04), M(0xff9fb0), [x * 1.6, -0.06, -0.2], [0, 0, 0], [1, 0.6, 0.4], false);
    }
    teil(t.kopf, TO(0.17, 0.016, 20, Math.PI), M(0x7a2a2a), [0, -0.04, -0.2], [0.25, 0, Math.PI], [1, 0.7, 1], false);
    for (let i = 0; i < 5; i++) teil(t.kopf, K(0.03), gruenD, [rnd(-0.2, 0.2), rnd(0, 0.12), rnd(0.05, 0.2)], [0, 0, 0], [1, 1, 0.5], false);
    const glas = M(0xbfefff, { opacity: 0.55 });
    teil(koerper, K(0.2), glas, [0, 1.2, 0.28]);
    teil(koerper, K(0.08), L(0x7fe6ff, 0.5), [0.05, 1.18, 0.3], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.12, 0.025, 12, Math.PI), team, [0.18, 1.25, 0.1], [0, Math.PI / 2, 0], [1, 1, 1], false);
    teil(waffe, C(0.05, 0.12, 0.42, 12), M(0x3fa0d0), [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    teil(waffe, K(0.08), glas, [0, 0.1, 0.05]);
    teil(waffe, TO(0.12, 0.025, 14), team, [0, 0, -0.29], [0, 0, 0], [1, 1, 1], false);
  } else if (id === 'rocky') {
    // 🎸 Rocky Riff: Irokese, Sonnenbrille, Lederjacke, Gitarre, Lautsprecher-Rucksack
    const haut = M(0xc98a5f), leder = M(0x24222b), jeans = M(0x3f5f9a), lila = M(0xb84aff);
    t = mensch({ haut, hose: jeans, hose2: jeans, schuh: dunkel, oberteil: leder, aermel: leder, unterarm: haut, hand: haut, augen: 0x5a3a1a, keineAugen: true });
    for (const s of [-1, 1]) teil(koerper, B(0.05, 0.42, 0.33), team, [s * 0.18, 1.16, 0], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.14, 0.3, 0.04), M(0xffffff), [0, 1.2, -0.16], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 6; i++) teil(t.kopf, KE(0.055, 0.22, 6), lila, [0, 0.22 + Math.sin(i / 5 * Math.PI) * 0.05, -0.15 + i * 0.07], [-0.5 + i * 0.22, 0, 0]);
    teil(t.kopf, B(0.32, 0.075, 0.04), schwarz, [0, 0.03, -0.235], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.08, 0.08]) teil(t.kopf, B(0.11, 0.08, 0.02), L(team.color.getHex(), 0.3), [x, 0.03, -0.258], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.02, 0.006, 8), M(0xe0b040), [0.24, -0.06, 0], [0, Math.PI / 2, 0], [1, 1, 1], false);
    const box = teil(koerper, B(0.4, 0.45, 0.2), dunkel, [0, 1.15, 0.26]);
    const boxen = [];
    for (const y of [1.27, 1.03]) { teil(koerper, C(0.09, 0.09, 0.03, 16), schwarz, [0, y, 0.37], [Math.PI / 2, 0, 0], [1, 1, 1], false); const k2 = teil(koerper, C(0.05, 0.05, 0.035, 12), L(teamFarbe, 0.6), [0, y, 0.375], [Math.PI / 2, 0, 0], [1, 1, 1], false); boxen.push(k2); }
    extra.boxen = boxen; extra.box = box;
    // Gitarre als Waffe
    waffe.position.set(0.05, 1.1, -0.35);
    teil(waffe, K(0.17), M(0xd8343a), [0, 0, 0.05], [0, 0, 0], [1.2, 1, 0.3]);
    teil(waffe, K(0.12), M(0xd8343a), [0, 0.18, 0.05], [0, 0, 0], [1, 1, 0.3]);
    teil(waffe, K(0.08), weiss, [0.05, -0.02, 0.0], [0, 0, 0], [1, 1, 0.1], false);
    teil(waffe, B(0.05, 0.03, 0.55), M(0x6b4a2b), [0, 0, -0.32]);
    teil(waffe, B(0.08, 0.03, 0.12), schwarz, [0, 0, -0.62]);
    // Aura-Ring für die Lieder
    const ring = new THREE.Mesh(new THREE.RingGeometry(9.6, 10, 64), new THREE.MeshBasicMaterial({ color: 0x7ed957, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; gruppe.add(ring); extra.ring = ring;
  } else if (id === 'kai') {
    // 🥷 Kai Klinge: Ninja mit Leucht-Visier, Stirnband, Schwert auf dem Rücken
    const stoff = M(0x2b2b3a), stoffH = M(0x40405a), stahl = M(0xd9e2ec);
    t = mensch({ haut: stoff, hose: stoff, hose2: stoffH, schuh: stoffH, oberteil: stoffH, aermel: stoff, unterarm: stoff, hand: stoff, keinKopf: true });
    teil(t.kopf, K(0.24, 22, 16), stoff, [0, 0, 0], [0, 0, 0], [1, 1.05, 1]);
    teil(t.kopf, B(0.3, 0.06, 0.08), teamL, [0, 0.03, -0.2], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.245, 0.025, 24), team, [0, 0.12, 0], [Math.PI / 2, 0, 0]);
    for (const x of [-0.05, 0.05]) teil(t.kopf, B(0.05, 0.35, 0.01), team, [x, 0.0, 0.3], [0.6, 0, x * 3], [1, 1, 1], false);
    teil(koerper, TO(0.13, 0.05, 14), team, [0, 1.41, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, B(0.06, 0.5, 0.04), team, [0, 1.15, -0.15], [0, 0, 0.6], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) for (let i = 0; i < 3; i++) teil(a, C(0.064, 0.064, 0.025), weiss, [0, -0.3 - i * 0.05, 0], [0, 0, 0], [1, 1, 1], false);
    const scheide = new THREE.Group(); scheide.position.set(0, 1.2, 0.2); scheide.rotation.z = 0.7; koerper.add(scheide);
    teil(scheide, B(0.06, 0.8, 0.04), stoffH, [0, 0, 0]);
    teil(scheide, C(0.025, 0.025, 0.25), team, [0, 0.52, 0]);
    teil(scheide, B(0.14, 0.02, 0.06), M(0xe0b040), [0, 0.4, 0]);
    // Wurfsterne
    for (const a of [0, Math.PI / 4]) teil(waffe, B(0.18, 0.02, 0.05), stahl, [0, 0, -0.1], [0, a, 0], [1, 1, 1]);
    // Schwert für die Ulti
    const schwert = new THREE.Group(); waffe.add(schwert);
    teil(schwert, B(0.04, 0.02, 0.9), stahl, [0, 0, -0.5]);
    teil(schwert, B(0.14, 0.03, 0.04), M(0xe0b040), [0, 0, -0.04]);
    teil(schwert, C(0.025, 0.025, 0.2), team, [0, 0, 0.08], [Math.PI / 2, 0, 0]);
    teil(schwert, B(0.02, 0.025, 0.9), L(teamFarbe, 1.2), [0, 0.015, -0.5], [0, 0, 0], [1, 1, 1], false);
    schwert.visible = false; extra.schwert = schwert; extra.scheide = scheide;
  }
  return { gruppe, koerper, beinL: t.beinL, beinR: t.beinR, armL: t.armL, armR: t.armR, kopf: t.kopf, waffe, mats, umrisse, extra };
}
function rnd(a, b) { return a + Math.random() * (b - a); }

// =====================================================================
//  WAFFE IN DER HAND (Ich-Perspektive)
// =====================================================================
export function baueWaffeVM(id, farbeHex, teamFarbe) {
  const g = new THREE.Group();
  const M = c => new THREE.MeshToonMaterial({ color: c });
  const L = c => new THREE.MeshBasicMaterial({ color: c });
  const f = new THREE.Color(farbeHex);
  const add = (geo, mat, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); g.add(m); return m; };
  const hautFarbe = { bea: 0x2b2b38, bruno: 0x8fa3b8, kiki: 0xffd9b8, nox: 0x2b2b38, rolli: 0xdfe6ee, fritzi: 0x6cc24a, rocky: 0xc98a5f, kai: 0x2b2b3a }[id];
  add(K(0.075), M(hautFarbe), [0.02, -0.09, 0.07]);
  add(C(0.05, 0.06, 0.3), M(hautFarbe), [0.04, -0.12, 0.25], [Math.PI / 2 - 0.2, 0, 0]);
  const extra = {};
  if (id === 'bea') {
    add(B(0.09, 0.11, 0.46), M(0x2b2b38), [0, 0, -0.1]);
    add(C(0.03, 0.03, 0.24), M(0x888899), [0, 0.02, -0.42], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) add(TO(0.05, 0.014, 12), L(0xffe066), [0, 0.02, -0.24 - i * 0.07]);
    add(B(0.06, 0.07, 0.12), M(teamFarbe), [0, 0.08, 0.02]);
    add(B(0.02, 0.04, 0.02), L(0xffe066), [0, 0.085, -0.25]);
  } else if (id === 'bruno') {
    add(C(0.1, 0.12, 0.55), M(0x3a3f50), [0, 0, -0.25], [Math.PI / 2, 0, 0]);
    add(C(0.17, 0.17, 0.2, 10), M(0x5f6f82), [0, 0, 0.05], [Math.PI / 2, 0, 0]);
    add(TO(0.11, 0.03, 16), M(teamFarbe), [0, 0, -0.52]);
    add(B(0.26, 0.06, 0.06), M(teamFarbe), [0, 0.14, 0]);
  } else if (id === 'kiki') {
    add(C(0.022, 0.03, 0.55, 8), M(0x8a5a32), [0, 0, -0.15], [Math.PI / 2, 0, 0]);
    add(K(0.07), L(0x9cff70), [0, 0, -0.45]);
    for (let i = 0; i < 5; i++) { const b = add(K(0.05), M(0xff77b7), [Math.cos(i * 1.26) * 0.07, Math.sin(i * 1.26) * 0.07, -0.42]); b.scale.set(1, 0.4, 1); b.rotation.z = i * 1.26; }
    const blatt = add(K(0.06), M(0x7ed957), [0.05, 0.03, -0.25]); blatt.scale.set(1.6, 0.3, 0.8);
  } else if (id === 'nox') {
    add(B(0.06, 0.08, 0.85), M(0x2b2b38), [0, 0, -0.28]);
    add(B(0.07, 0.13, 0.18), M(0x5a3d22), [0, -0.03, 0.1]);
    add(C(0.035, 0.035, 0.3, 12), M(teamFarbe), [0, 0.085, -0.15], [Math.PI / 2, 0, 0]);
    add(C(0.03, 0.03, 0.01, 12), L(0x9fe8ff), [0, 0.085, -0.3], [Math.PI / 2, 0, 0]);
  } else if (id === 'rolli') {
    add(C(0.07, 0.09, 0.42), M(0x7a8594), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) add(TO(0.075, 0.015, 14), L(0x46e6ff), [0, 0, -0.18 - i * 0.09]);
    extra.spitze = add(K(0.05), L(0x46e6ff), [0, 0, -0.42]);
    add(B(0.12, 0.04, 0.2), M(teamFarbe), [0, 0.08, -0.05]);
  } else if (id === 'fritzi') {
    add(C(0.045, 0.11, 0.38, 12), M(0x3fa0d0), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    add(K(0.075), new THREE.MeshToonMaterial({ color: 0xbfefff, transparent: true, opacity: 0.6 }), [0, 0.09, -0.02]);
    add(TO(0.1, 0.02, 14), M(teamFarbe), [0, 0, -0.39]);
  } else if (id === 'rocky') {
    const k = add(K(0.15), M(0xd8343a), [-0.1, -0.05, -0.12]); k.scale.set(1.2, 1, 0.3); k.rotation.y = 0.5;
    add(B(0.045, 0.025, 0.5), M(0x6b4a2b), [0.05, 0.03, -0.42], [0, 0.4, 0]);
    for (let i = 0; i < 4; i++) add(B(0.005, 0.005, 0.5), L(0xdddddd), [0.04 + i * 0.008, 0.045, -0.42], [0, 0.4, 0]);
  } else if (id === 'kai') {
    const stern = new THREE.Group(); stern.position.set(0, 0, -0.2); g.add(stern);
    for (const a of [0, Math.PI / 4]) { const m = new THREE.Mesh(B(0.16, 0.015, 0.045), M(0xd9e2ec)); m.rotation.y = a; stern.add(m); }
    extra.stern = stern;
    const schwert = new THREE.Group(); g.add(schwert);
    const kl = new THREE.Mesh(B(0.035, 0.012, 0.8), M(0xd9e2ec)); kl.position.z = -0.45; schwert.add(kl);
    const gl = new THREE.Mesh(B(0.02, 0.014, 0.8), L(teamFarbe)); gl.position.set(0, 0.008, -0.45); schwert.add(gl);
    const st = new THREE.Mesh(B(0.12, 0.025, 0.035), M(0xe0b040)); st.position.z = -0.04; schwert.add(st);
    schwert.visible = false; extra.schwert = schwert;
  }
  g.position.set(0.32, -0.3, -0.6);
  return { gruppe: g, extra };
}
