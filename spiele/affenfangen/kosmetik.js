// =====================================================================
//  🎩 Affen-Laden: Kosmetik für deinen Affen (Hüte, Brillen, Hals, Rücken)
//  Bezahlt wird mit 🍌 Bananen, die man beim Spielen verdient.
// =====================================================================
import * as THREE from 'three';

export const SLOTS = [['hut', '🎩 Hüte'], ['gesicht', '🕶️ Gesicht'], ['hals', '🧣 Hals'], ['ruecken', '🎒 Rücken'], ['fuesse', '👟 Füße'], ['fell', '🐯 Fell']];

// 🐯 Fell-Muster: helle Textur mit Fellstrichen + Muster (wird mit der Affenfarbe eingefärbt, außer das Muster hat eine eigene Farbe)
const fellTex = (malen) => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); let s = 12345;
  const z = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const x = z() * 256, y = z() * 256, l = 4 + z() * 9, w = (z() - 0.5) * 0.8; g.strokeStyle = z() < 0.5 ? '#ffffff' : '#bdbdbd'; g.globalAlpha = 0.3 + z() * 0.4; g.lineWidth = 1 + z() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); g.stroke(); }
  g.globalAlpha = 1;
  if (malen) malen(g, z);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1.5, 1.5); t.anisotropy = 4;
  return t;
};
const leuchtTex = (malen) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); malen(g); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.5); return t; };
const einmal = (f) => { let v = null; return () => v || (v = f()); };

const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
const GOLD = () => M(0xffc83a, { metalness: 0.8, roughness: 0.3 });
const LEUCHT = c => M(c, { emissive: c, emissiveIntensity: 1.2 });

// Der Affe: Kopf-Mitte (0, 0.52, 0) mit Radius 0.31, Gesicht zeigt nach +z, Bauch-Kugel (0, -0.05, 0) Radius 0.42
// add(geo, mat, x, y, z, [sx, sy, sz], [rx, ry, rz])
export const KOSMETIK = {
  // 🎩 Hüte
  kappe: { slot: 'hut', name: '🧢 Kappe', preis: 0, bau(add) {
    const m = M(0xe23b3b);
    add(new THREE.SphereGeometry(0.33, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.6, 0, [1, 0.75, 1]);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 16), m, 0, 0.66, 0.28, [1, 1, 0.75], [0.15, 0, 0]);
    add(new THREE.SphereGeometry(0.035, 8, 6), M(0xffffff), 0, 0.85, 0);
  } },
  bommel: { slot: 'hut', name: '🧶 Bommelmütze', preis: 20, bau(add) {
    add(new THREE.SphereGeometry(0.335, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x3a7bd5, { roughness: 1 }), 0, 0.6, 0, [1, 0.85, 1]);
    add(new THREE.TorusGeometry(0.31, 0.05, 8, 20), M(0xffffff, { roughness: 1 }), 0, 0.62, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.1, 10, 8), M(0xffffff, { roughness: 1 }), 0, 0.92, 0);
  } },
  party: { slot: 'hut', name: '🎉 Partyhut', preis: 30, bau(add) {
    add(new THREE.ConeGeometry(0.15, 0.42, 16), M(0xff5ab4), 0, 1.0, 0, [1, 1, 1], [0, 0, 0.15]);
    add(new THREE.TorusGeometry(0.12, 0.025, 6, 14), M(0xffe14a), -0.01, 0.88, 0, [1, 1, 1], [Math.PI / 2, 0.15, 0]);
    add(new THREE.SphereGeometry(0.06, 8, 6), M(0x6fd3ff), -0.03, 1.21, 0);
  } },
  cowboy: { slot: 'hut', name: '🤠 Cowboyhut', preis: 60, bau(add) {
    const m = M(0x8a5a2b, { roughness: 0.9 });
    add(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 20), m, 0, 0.78, 0, [1, 1, 0.85]);
    add(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 16), m, 0, 0.91, 0);
    add(new THREE.TorusGeometry(0.235, 0.02, 6, 18), M(0x2a1a0a), 0, 0.82, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  zylinder: { slot: 'hut', name: '🎩 Zylinder', preis: 80, bau(add) {
    const m = M(0x1a1a1a, { roughness: 0.4 });
    add(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 20), m, 0, 0.8, 0);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 18), m, 0, 1.0, 0);
    add(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 18), M(0xc0392b), 0, 0.85, 0);
  } },
  banane: { slot: 'hut', name: '🍌 Bananenhut', preis: 100, bau(add) {
    add(new THREE.TorusGeometry(0.28, 0.07, 10, 20, Math.PI * 0.9), M(0xffe14a, { roughness: 0.5 }), 0, 0.72, 0, [1, 1, 1], [0, 0, 0.15]);
    add(new THREE.ConeGeometry(0.03, 0.08, 6), M(0x5a3a10), 0.27, 0.78, 0, [1, 1, 1], [0, 0, -0.6]);
  } },
  blumen: { slot: 'hut', name: '🌸 Blumenkranz', preis: 70, bau(add) {
    add(new THREE.TorusGeometry(0.27, 0.035, 8, 22), M(0x3f9a38), 0, 0.77, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    const farben = [0xff6fae, 0xffe14a, 0xffffff, 0xb57bff, 0xff8a3d, 0x6fd3ff, 0xff6fae, 0xffe14a];
    farben.forEach((c, k) => { const w = k / farben.length * Math.PI * 2; add(new THREE.SphereGeometry(0.06, 8, 6), M(c), Math.sin(w) * 0.27, 0.79, Math.cos(w) * 0.27, [1, 0.6, 1]); });
  } },
  krone: { slot: 'hut', name: '👑 Krone', preis: 200, bau(add) {
    const g = GOLD();
    add(new THREE.CylinderGeometry(0.2, 0.22, 0.13, 16, 1, true), g, 0, 0.86, 0);
    for (let k = 0; k < 6; k++) { const w = k / 6 * Math.PI * 2; add(new THREE.ConeGeometry(0.045, 0.12, 6), g, Math.sin(w) * 0.2, 0.98, Math.cos(w) * 0.2); }
    for (const [c, w] of [[0xe23b3b, 0], [0x3a7bd5, 2.1], [0x3f9a38, 4.2]]) add(new THREE.SphereGeometry(0.03, 8, 6), M(c, { roughness: 0.2 }), Math.sin(w) * 0.215, 0.86, Math.cos(w) * 0.215);
  } },
  schein: { slot: 'hut', name: '😇 Heiligenschein', preis: 150, bau(add) {
    add(new THREE.TorusGeometry(0.22, 0.03, 8, 24), LEUCHT(0xffe680), 0, 1.02, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  einhorn: { slot: 'hut', name: '🦄 Einhorn-Horn', preis: 120, bau(add) {
    add(new THREE.ConeGeometry(0.06, 0.36, 12), M(0xffd6f5, { emissive: 0xff9ae6, emissiveIntensity: 0.3 }), 0, 0.92, 0.12, [1, 1, 1], [0.45, 0, 0]);
    add(new THREE.TorusGeometry(0.05, 0.012, 6, 12), M(0xb57bff), 0, 0.84, 0.09, [1, 1, 1], [Math.PI / 2 + 0.45, 0, 0]);
  } },

  // 🕶️ Gesicht (Augen bei y 0.6, x ±0.1, vorne z ≈ 0.3)
  sonnenbrille: { slot: 'gesicht', name: '🕶️ Sonnenbrille', preis: 0, bau(add) {
    const s = M(0x111111, { roughness: 0.2 });
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.15, 0.09, 0.02), s, x * 0.1, 0.61, 0.33);
    add(new THREE.BoxGeometry(0.08, 0.02, 0.02), s, 0, 0.63, 0.33);
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.02, 0.26), s, x * 0.18, 0.63, 0.2, [1, 1, 1], [0, x * 0.35, 0]);
  } },
  nerd: { slot: 'gesicht', name: '🤓 Nerd-Brille', preis: 15, bau(add) {
    const s = M(0x2a1a0a, { roughness: 0.4 });
    for (const x of [-1, 1]) add(new THREE.TorusGeometry(0.07, 0.014, 6, 16), s, x * 0.1, 0.6, 0.325);
    add(new THREE.BoxGeometry(0.06, 0.015, 0.015), s, 0, 0.61, 0.33);
  } },
  bart: { slot: 'gesicht', name: '🥸 Schnurrbart', preis: 25, bau(add) {
    const s = M(0x3a2210, { roughness: 1 });
    for (const x of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), s, x * 0.065, 0.445, 0.33, [1.3, 0.45, 0.6], [0, 0, x * 0.35]);
  } },
  clown: { slot: 'gesicht', name: '🤡 Clownsnase', preis: 20, bau(add) {
    add(new THREE.SphereGeometry(0.065, 12, 10), M(0xff2a2a, { roughness: 0.3 }), 0, 0.49, 0.36);
  } },
  taucher: { slot: 'gesicht', name: '🤿 Taucherbrille', preis: 45, bau(add) {
    add(new THREE.BoxGeometry(0.32, 0.13, 0.06), M(0x6fd3ff, { transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.61, 0.31);
    add(new THREE.BoxGeometry(0.34, 0.15, 0.04), M(0xff8a3d), 0, 0.61, 0.285);
    add(new THREE.TorusGeometry(0.315, 0.02, 6, 24), M(0x222222), 0, 0.61, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  klappe: { slot: 'gesicht', name: '🏴‍☠️ Augenklappe', preis: 40, bau(add) {
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), M(0x111111), 0.1, 0.6, 0.33, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.TorusGeometry(0.315, 0.012, 6, 24), M(0x111111), 0, 0.6, 0, [1, 1, 1], [Math.PI / 2 - 0.35, 0, 0.2]);
  } },

  // 🧣 Hals (zwischen Kopf und Bauch, y ≈ 0.25)
  schal: { slot: 'hals', name: '🧣 Schal', preis: 0, bau(add) {
    const m = M(0xe23b3b, { roughness: 1 });
    add(new THREE.TorusGeometry(0.24, 0.075, 8, 20), m, 0, 0.27, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.BoxGeometry(0.11, 0.3, 0.05), m, 0.12, 0.1, 0.27, [1, 1, 1], [0.2, 0, 0.1]);
    add(new THREE.BoxGeometry(0.11, 0.04, 0.055), M(0xffffff, { roughness: 1 }), 0.13, 0.0, 0.29, [1, 1, 1], [0.2, 0, 0.1]);
  } },
  fliege: { slot: 'hals', name: '🎀 Fliege', preis: 15, bau(add) {
    const m = M(0xc0392b);
    for (const x of [-1, 1]) add(new THREE.ConeGeometry(0.06, 0.12, 4), m, x * 0.06, 0.27, 0.3, [1, 1, 0.5], [0, 0, x * Math.PI / 2]);
    add(new THREE.SphereGeometry(0.035, 8, 6), m, 0, 0.27, 0.31);
  } },
  kette: { slot: 'hals', name: '📿 Goldkette', preis: 90, bau(add) {
    const g = GOLD();
    add(new THREE.TorusGeometry(0.27, 0.022, 6, 24), g, 0, 0.22, 0.03, [1, 1, 1], [Math.PI / 2 - 0.4, 0, 0]);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), g, 0, 0.1, 0.37, [1, 1, 1], [Math.PI / 2 - 0.4, 0, 0]);
  } },
  glocke: { slot: 'hals', name: '🔔 Glöckchen', preis: 35, bau(add) {
    add(new THREE.TorusGeometry(0.25, 0.035, 8, 20), M(0x3a7bd5), 0, 0.26, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.06, 10, 8), GOLD(), 0, 0.18, 0.3);
  } },

  // 🎒 Rücken (hinten = -z)
  rucksack: { slot: 'ruecken', name: '🎒 Rucksack', preis: 0, bau(add) {
    const m = M(0x3f9a38, { roughness: 0.9 });
    add(new THREE.BoxGeometry(0.42, 0.46, 0.2), m, 0, 0.0, -0.42);
    add(new THREE.BoxGeometry(0.3, 0.16, 0.06), M(0x2f7a2c), 0, -0.1, -0.54);
    for (const x of [-1, 1]) add(new THREE.TorusGeometry(0.2, 0.025, 6, 16, Math.PI), M(0x2a1a0a), x * 0.15, 0.08, -0.12, [1, 1, 1.4], [0, Math.PI / 2, 0]);
  } },
  umhang: { slot: 'ruecken', name: '🦸 Umhang', preis: 50, bau(add) {
    add(new THREE.BoxGeometry(0.62, 0.85, 0.02), M(0xc0392b, { side: THREE.DoubleSide }), 0, -0.12, -0.44, [1, 1, 1], [0.18, 0, 0]);
    add(new THREE.TorusGeometry(0.24, 0.035, 8, 20), M(0xffc83a), 0, 0.27, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  fluegel: { slot: 'ruecken', name: '🪽 Engelsflügel', preis: 140, bau(add) {
    const m = M(0xffffff, { roughness: 0.8 });
    for (const x of [-1, 1]) {
      add(new THREE.SphereGeometry(0.3, 12, 10), m, x * 0.3, 0.2, -0.4, [0.12, 1, 0.55], [0, x * 0.4, x * -0.55]);
      add(new THREE.SphereGeometry(0.2, 10, 8), m, x * 0.42, 0.0, -0.42, [0.1, 1, 0.5], [0, x * 0.4, x * -0.9]);
    }
  } },
  jetpack: { slot: 'ruecken', name: '🚀 Jetpack', preis: 180, bau(add) {
    const s = M(0xb8bcc4, { metalness: 0.8, roughness: 0.3 });
    for (const x of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 14), s, x * 0.13, 0.0, -0.45);
      add(new THREE.ConeGeometry(0.1, 0.12, 14), M(0xe23b3b), x * 0.13, 0.28, -0.45);
      add(new THREE.ConeGeometry(0.07, 0.22, 10), LEUCHT(0xff8a1a), x * 0.13, -0.34, -0.45, [1, 1, 1], [Math.PI, 0, 0]);
    }
  } },
  panzer: { slot: 'ruecken', name: '🐢 Schildkrötenpanzer', preis: 110, bau(add) {
    add(new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4f7a2a, { roughness: 0.7 }), 0, -0.05, -0.18, [1, 1.05, 0.65], [-Math.PI / 2, 0, 0]);
    for (const [x, y] of [[0, 0], [-0.17, 0.15], [0.17, 0.15], [-0.17, -0.18], [0.17, -0.18], [0, 0.28], [0, -0.3]]) add(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 6), M(0x8a6a2a), x, y - 0.05, -0.47 + Math.abs(x) * 0.35 + Math.abs(y) * 0.25, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },

  // ===== ✨ NEU: noch mehr Hüte =====
  weihnacht: { slot: 'hut', name: '🎅 Weihnachtsmütze', preis: 40, bau(add) {
    add(new THREE.ConeGeometry(0.3, 0.55, 16), M(0xd8262a, { roughness: 1 }), 0.04, 0.98, -0.04, [1, 1, 1], [-0.35, 0, -0.25]);
    add(new THREE.TorusGeometry(0.29, 0.06, 8, 20), M(0xffffff, { roughness: 1 }), 0, 0.74, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.08, 10, 8), M(0xffffff, { roughness: 1 }), 0.17, 1.17, -0.2);
  } },
  pirat: { slot: 'hut', name: '🏴‍☠️ Piratenhut', preis: 70, bau(add) {
    const m = M(0x1a1a1a, { roughness: 0.8 });
    add(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 3), m, 0, 0.8, 0, [1, 1, 1], [0, Math.PI, 0]);
    add(new THREE.SphereGeometry(0.27, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.8, 0, [1, 0.8, 1]);
    add(new THREE.SphereGeometry(0.05, 8, 6), M(0xffffff), 0, 0.92, 0.25, [1, 1, 0.4]);
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.09, 0.02, 0.02), M(0xffffff), 0, 0.88, 0.26, [1, 1, 1], [0, 0, x * 0.7]);
  } },
  zauberer: { slot: 'hut', name: '🧙 Zauberhut', preis: 110, bau(add) {
    const m = M(0x3a2a8a, { roughness: 0.7 });
    add(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 22), m, 0, 0.78, 0);
    add(new THREE.ConeGeometry(0.24, 0.7, 18), m, 0.03, 1.14, -0.02, [1, 1, 1], [-0.12, 0, -0.12]);
    for (const [x, y, zz] of [[0.12, 1.0, 0.15], [-0.1, 1.2, 0.07], [0.02, 0.9, 0.22]]) add(new THREE.OctahedronGeometry(0.04), LEUCHT(0xffe14a), x, y, zz);
  } },
  bauhelm: { slot: 'hut', name: '⛑️ Bauhelm', preis: 35, bau(add) {
    const m = M(0xffc21a, { roughness: 0.4 });
    add(new THREE.SphereGeometry(0.33, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.62, 0, [1, 0.85, 1.05]);
    add(new THREE.CylinderGeometry(0.4, 0.4, 0.025, 20), m, 0, 0.63, 0.04, [1, 1, 1.05]);
    add(new THREE.BoxGeometry(0.06, 0.06, 0.5), m, 0, 0.9, 0);
  } },
  kopfhoerer: { slot: 'hut', name: '🎧 Kopfhörer', preis: 60, bau(add) {
    add(new THREE.TorusGeometry(0.33, 0.03, 8, 24, Math.PI), M(0x222228), 0, 0.56, 0, [1, 1, 1], [0, 0, 0]);
    for (const x of [-1, 1]) { add(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), M(0xff3a6a), x * 0.33, 0.55, 0, [1, 1, 1], [0, 0, Math.PI / 2]); add(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 12), LEUCHT(0x6fd3ff), x * 0.35, 0.55, 0, [1, 1, 1], [0, 0, Math.PI / 2]); }
  } },
  propeller: { slot: 'hut', name: '🌀 Propellermütze', preis: 55, bau(add) {
    const f = [0xe23b3b, 0x3a7bd5, 0xffd23f, 0x3f9a38];
    for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.33, 8, 8, k * Math.PI / 2, Math.PI / 2, 0, Math.PI / 2), M(f[k]), 0, 0.6, 0, [1, 0.78, 1]);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), M(0x222222), 0, 0.92, 0);
    add(new THREE.BoxGeometry(0.5, 0.012, 0.07), M(0xffd23f), 0, 0.99, 0, [1, 1, 1], [0, 0.6, 0]);
  } },
  wikinger: { slot: 'hut', name: '🪖 Wikingerhelm', preis: 130, bau(add) {
    add(new THREE.SphereGeometry(0.33, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x9aa2aa, { metalness: 0.7, roughness: 0.35 }), 0, 0.62, 0, [1, 0.9, 1]);
    add(new THREE.TorusGeometry(0.32, 0.03, 6, 24), GOLD(), 0, 0.64, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    for (const x of [-1, 1]) add(new THREE.ConeGeometry(0.06, 0.32, 10), M(0xf4ecd8), x * 0.34, 0.86, 0, [1, 1, 1], [0, 0, -x * 0.7]);
  } },
  // ===== ✨ NEU: Gesicht =====
  herzbrille: { slot: 'gesicht', name: '😍 Herzbrille', preis: 45, bau(add) {
    const m = M(0xff3a8a, { roughness: 0.3, transparent: true, opacity: 0.85 });
    for (const x of [-1, 1]) { add(new THREE.SphereGeometry(0.045, 10, 8), m, x * 0.1 - 0.028, 0.625, 0.33, [1, 1, 0.3]); add(new THREE.SphereGeometry(0.045, 10, 8), m, x * 0.1 + 0.028, 0.625, 0.33, [1, 1, 0.3]); add(new THREE.ConeGeometry(0.07, 0.08, 4), m, x * 0.1, 0.57, 0.33, [1, 1, 0.3], [Math.PI, 0, 0]); }
    add(new THREE.BoxGeometry(0.05, 0.015, 0.015), M(0xff3a8a), 0, 0.62, 0.335);
  } },
  sternbrille: { slot: 'gesicht', name: '🤩 Sternenbrille', preis: 65, bau(add) {
    for (const x of [-1, 1]) add(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 5), LEUCHT(0xffe14a), x * 0.1, 0.61, 0.33, [1, 1, 1], [Math.PI / 2, 0, Math.PI / 2]);
    add(new THREE.BoxGeometry(0.05, 0.015, 0.015), GOLD(), 0, 0.62, 0.335);
  } },
  monokel: { slot: 'gesicht', name: '🧐 Monokel', preis: 50, bau(add) {
    add(new THREE.TorusGeometry(0.068, 0.012, 6, 18), GOLD(), 0.1, 0.6, 0.33);
    add(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 4), GOLD(), 0.16, 0.45, 0.31, [1, 1, 1], [0.2, 0, 0.3]);
  } },
  ninja: { slot: 'gesicht', name: '🥷 Ninja-Maske', preis: 75, bau(add) {
    add(new THREE.SphereGeometry(0.315, 16, 8, 0, Math.PI * 2, Math.PI * 0.53, Math.PI * 0.25), M(0x1a1a24, { roughness: 0.9 }), 0, 0.52, 0.02, [1.02, 1, 1.08]);
    add(new THREE.TorusGeometry(0.315, 0.025, 6, 24), M(0xd8262a), 0, 0.72, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.BoxGeometry(0.05, 0.22, 0.02), M(0xd8262a), 0.05, 0.62, -0.32, [1, 1, 1], [0.2, 0, 0.3]);
  } },
  vrbrille: { slot: 'gesicht', name: '🥽 VR-Brille', preis: 120, bau(add) {
    add(new THREE.BoxGeometry(0.34, 0.15, 0.12), M(0xf4f4f4, { roughness: 0.3 }), 0, 0.61, 0.32);
    add(new THREE.BoxGeometry(0.3, 0.1, 0.01), LEUCHT(0x6fd3ff), 0, 0.61, 0.381);
    add(new THREE.TorusGeometry(0.315, 0.025, 6, 24), M(0x222222), 0, 0.61, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  // ===== ✨ NEU: Hals =====
  medaille: { slot: 'hals', name: '🏅 Medaille', preis: 80, bau(add) {
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.3, 0.015), M(x < 0 ? 0x3a7bd5 : 0xe23b3b), x * 0.07, 0.15, 0.28, [1, 1, 1], [-0.3, 0, -x * 0.35]);
    add(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 18), GOLD(), 0, 0.02, 0.33, [1, 1, 1], [Math.PI / 2 - 0.3, 0, 0]);
  } },
  lei: { slot: 'hals', name: '🌺 Blumenkette', preis: 45, bau(add) {
    const f = [0xff5ab4, 0xffd23f, 0xff8a2a, 0xffffff, 0xb57bff];
    for (let k = 0; k < 14; k++) { const w = k / 14 * Math.PI * 2; add(new THREE.SphereGeometry(0.05, 8, 6), M(f[k % 5]), Math.sin(w) * 0.25, 0.24 - Math.max(0, Math.cos(w)) * 0.1, Math.cos(w) * 0.25 + 0.02, [1, 0.7, 1]); }
  } },
  krawatte: { slot: 'hals', name: '👔 Krawatte', preis: 30, bau(add) {
    const m = M(0x3a7bd5);
    add(new THREE.BoxGeometry(0.07, 0.06, 0.03), m, 0, 0.26, 0.3);
    add(new THREE.ConeGeometry(0.06, 0.32, 4), m, 0, 0.08, 0.31, [1, 1, 0.3], [Math.PI, 0, 0]);
    add(new THREE.TorusGeometry(0.24, 0.02, 6, 20), M(0xffffff), 0, 0.28, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  halstuch: { slot: 'hals', name: '🤠 Halstuch', preis: 25, bau(add) {
    const m = M(0xe23b3b, { roughness: 1 });
    add(new THREE.TorusGeometry(0.24, 0.04, 6, 20), m, 0, 0.27, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.ConeGeometry(0.14, 0.2, 3), m, 0, 0.16, 0.25, [1, 1, 0.3], [Math.PI, 0, 0]);
    for (const [x, y] of [[-0.05, 0.2], [0.04, 0.14], [0, 0.22]]) add(new THREE.SphereGeometry(0.012, 6, 4), M(0xffffff), x, y, 0.29);
  } },
  // ===== ✨ NEU: Rücken =====
  schmetterling: { slot: 'ruecken', name: '🦋 Schmetterlingsflügel', preis: 120, bau(add) {
    const a = M(0x6fd3ff, { transparent: true, opacity: 0.85, side: THREE.DoubleSide, emissive: 0x2a6aff, emissiveIntensity: 0.3 }), b = M(0xff5ab4, { transparent: true, opacity: 0.85, side: THREE.DoubleSide, emissive: 0xff2a8a, emissiveIntensity: 0.3 });
    for (const x of [-1, 1]) { add(new THREE.CircleGeometry(0.3, 16), a, x * 0.27, 0.2, -0.42, [1, 1.2, 1], [0, x * 0.5, x * 0.3]); add(new THREE.CircleGeometry(0.2, 14), b, x * 0.22, -0.15, -0.42, [1, 1.1, 1], [0, x * 0.5, -x * 0.4]); }
  } },
  drache: { slot: 'ruecken', name: '🐉 Drachenflügel', preis: 170, bau(add) {
    const m = M(0x3f9a38, { side: THREE.DoubleSide, roughness: 0.6 }), k = M(0x2a5a20);
    for (const x of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.02, 0.03, 0.6, 6), k, x * 0.3, 0.3, -0.4, [1, 1, 1], [0, 0, x * -1.0]);
      for (let f = 0; f < 3; f++) add(new THREE.ConeGeometry(0.16, 0.5, 3), m, x * (0.32 + f * 0.1), 0.22 - f * 0.08, -0.42, [1, 1, 0.12], [0, 0, Math.PI + x * (0.4 + f * 0.25)]);
    }
  } },
  surfbrett: { slot: 'ruecken', name: '🏄 Surfbrett', preis: 65, bau(add) {
    add(new THREE.CapsuleGeometry(0.16, 0.8, 4, 12), M(0xffd23f, { roughness: 0.3 }), 0, 0.05, -0.42, [1, 1, 0.18], [0, 0, 0.25]);
    add(new THREE.BoxGeometry(0.06, 1.0, 0.045), M(0xff5ab4), 0, 0.05, -0.43, [1, 1, 1], [0, 0, 0.25]);
  } },
  gitarre: { slot: 'ruecken', name: '🎸 Gitarre', preis: 95, bau(add) {
    const h = M(0xc0682a, { roughness: 0.5 });
    add(new THREE.SphereGeometry(0.2, 14, 10), h, 0.05, -0.15, -0.43, [1, 1, 0.3]);
    add(new THREE.SphereGeometry(0.15, 14, 10), h, 0.05, 0.08, -0.43, [1, 1, 0.3]);
    add(new THREE.BoxGeometry(0.06, 0.55, 0.03), M(0x4a2a10), 0.05, 0.45, -0.43);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), M(0x1a1a1a), 0.05, -0.12, -0.49, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  ballon: { slot: 'ruecken', name: '🎈 Luftballon', preis: 35, bau(add) {
    add(new THREE.SphereGeometry(0.22, 14, 10), M(0xff3a5a, { roughness: 0.2 }), 0.25, 1.35, -0.3, [1, 1.2, 1]);
    add(new THREE.CylinderGeometry(0.005, 0.005, 1.1, 4), M(0xffffff), 0.18, 0.7, -0.3, [1, 1, 1], [0, 0, 0.12]);
  } },
  // ===== 👟 Füße (Fuß bei x ±0.17, y −0.43, vorne z ≈ 0.27) =====
  turnschuhe: { slot: 'fuesse', name: '👟 Turnschuhe', preis: 0, bau(add) {
    for (const [x, t] of [[-0.17, 'fussL'], [0.17, 'fussR']]) {
      add(new THREE.SphereGeometry(1, 14, 10), M(0xf4f4f4, { roughness: 0.5 }), x, -0.42, 0.09, [0.16, 0.12, 0.21], [0, 0, 0], t);
      add(new THREE.BoxGeometry(0.25, 0.045, 0.38), M(0xe23b3b), x, -0.52, 0.1, [1, 1, 1], [0, 0, 0], t);
      add(new THREE.BoxGeometry(0.17, 0.02, 0.05), M(0x3a7bd5), x, -0.33, 0.17, [1, 1, 1], [0.5, 0, 0], t);
    }
  } },
  stiefel: { slot: 'fuesse', name: '🥾 Stiefel', preis: 40, bau(add) {
    const m = M(0x6a4020, { roughness: 0.8 });
    for (const [x, t] of [[-0.17, 'fussL'], [0.17, 'fussR']]) {
      add(new THREE.SphereGeometry(1, 14, 10), m, x, -0.42, 0.09, [0.165, 0.125, 0.215], [0, 0, 0], t);
      add(new THREE.CylinderGeometry(0.13, 0.14, 0.22, 14), m, x, -0.32, 0.0, [1, 1, 1], [0, 0, 0], t);
      add(new THREE.BoxGeometry(0.26, 0.05, 0.39), M(0x2a1a0a), x, -0.52, 0.1, [1, 1, 1], [0, 0, 0], t);
    }
  } },
  flossen: { slot: 'fuesse', name: '🤿 Schwimmflossen', preis: 50, bau(add) {
    const m = M(0x2fb0ff, { roughness: 0.35 });
    for (const [x, t] of [[-0.17, 'fussL'], [0.17, 'fussR']]) {
      add(new THREE.SphereGeometry(1, 12, 8), m, x, -0.43, 0.06, [0.16, 0.12, 0.17], [0, 0, 0], t);
      add(new THREE.BoxGeometry(0.34, 0.03, 0.5), m, x, -0.49, 0.42, [1, 1, 1], [0, 0, 0], t);
    }
  } },
  rollschuhe: { slot: 'fuesse', name: '🛼 Rollschuhe', preis: 85, bau(add) {
    for (const [x, t] of [[-0.17, 'fussL'], [0.17, 'fussR']]) {
      add(new THREE.SphereGeometry(1, 14, 10), M(0xff5ab4, { roughness: 0.4 }), x, -0.42, 0.09, [0.16, 0.12, 0.21], [0, 0, 0], t);
      add(new THREE.BoxGeometry(0.22, 0.04, 0.36), M(0xffffff), x, -0.52, 0.1, [1, 1, 1], [0, 0, 0], t);
      for (const zz of [-0.06, 0.24]) for (const dx of [-0.08, 0.08]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), LEUCHT(0x6fd3ff), x + dx, -0.57, zz, [1, 1, 1], [0, 0, Math.PI / 2], t);
    }
  } },
  goldschuhe: { slot: 'fuesse', name: '✨ Goldschuhe', preis: 160, bau(add) {
    for (const [x, t] of [[-0.17, 'fussL'], [0.17, 'fussR']]) {
      add(new THREE.SphereGeometry(1, 14, 10), GOLD(), x, -0.42, 0.09, [0.16, 0.12, 0.21], [0, 0, 0], t);
      add(new THREE.OctahedronGeometry(0.04), LEUCHT(0xffffff), x, -0.36, 0.22, [1, 1, 1], [0, 0, 0], t);
    }
  } },
  // ===== 🐯 Fell-Muster (verändern das ganze Fell) =====
  tiger: { slot: 'fell', name: '🐯 Tigerstreifen', preis: 60, fell: einmal(() => ({ map: fellTex((g, z) => { g.fillStyle = '#2a1c10'; for (let i = 0; i < 14; i++) { const y = i * 19 + z() * 6; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 6 + (x % 64 ? 5 : 0)); for (let x = 256; x >= 0; x -= 32) g.lineTo(x, y + 4 + z() * 3 + Math.sin(x * 0.05 + i) * 6); g.fill(); } }) })) },
  punkte: { slot: 'fell', name: '🐆 Leopardenpunkte', preis: 60, fell: einmal(() => ({ map: fellTex((g, z) => { for (let i = 0; i < 70; i++) { const x = z() * 256, y = z() * 256, r = 6 + z() * 6; g.fillStyle = '#2a1c10'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#b89a70'; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill(); } }) })) },
  zebra: { slot: 'fell', name: '🦓 Zebra', preis: 80, fell: einmal(() => ({ farbe: 0xf6f6f6, map: fellTex((g, z) => { g.fillStyle = '#151515'; for (let i = 0; i < 12; i++) { const x = i * 22 + z() * 4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 256; y += 32) g.lineTo(x + Math.sin(y * 0.04 + i) * 7, y); for (let y = 256; y >= 0; y -= 32) g.lineTo(x + 9 + Math.sin(y * 0.04 + i) * 7, y); g.fill(); } }) })) },
  regenbogen: { slot: 'fell', name: '🌈 Regenbogen', preis: 120, fell: einmal(() => ({ farbe: 0xffffff, map: fellTex((g) => { const f = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#4ad85a', '#3a9aff', '#a85aff']; g.globalAlpha = 0.75; f.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 256 / 6, 256, 256 / 6 + 1); }); g.globalAlpha = 1; }) })) },
  goldfell: { slot: 'fell', name: '⭐ Goldfell', preis: 200, fell: einmal(() => ({ farbe: 0xffc83a, metall: 0.65, rauh: 0.35, map: fellTex((g, z) => { for (let i = 0; i < 60; i++) { g.fillStyle = '#ffffff'; g.globalAlpha = 0.8; const x = z() * 256, y = z() * 256; g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 3, 1, 7); } g.globalAlpha = 1; }) })) },
  galaxie: { slot: 'fell', name: '🌌 Galaxie', preis: 180, fell: einmal(() => {
    const sterne = []; for (let i = 0; i < 90; i++) sterne.push([Math.random() * 256, Math.random() * 256, Math.random() < 0.2 ? 2.5 : 1.2]);
    return { farbe: 0xffffff, leucht: 0xffffff, leuchtStaerke: 1.2,
      map: fellTex((g) => { g.globalAlpha = 0.85; const v = g.createLinearGradient(0, 0, 256, 256); v.addColorStop(0, '#1a1050'); v.addColorStop(0.5, '#3a1a7a'); v.addColorStop(1, '#0a2a6a'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); g.globalAlpha = 1; }),
      leuchtMap: leuchtTex((g) => { for (const [x, y, r] of sterne) { g.fillStyle = r > 2 ? '#ffe9a8' : '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }) };
  }) },
  leuchtfell: { slot: 'fell', name: '🌙 Leuchtfell', preis: 140, fell: einmal(() => ({ leucht: 'eigen', leuchtStaerke: 0.55, map: fellTex() })) },
};
const IDS = Object.keys(KOSMETIK);

// Teile an den Affen hängen. t = 'kopf' oder 'rumpf' (damit sie beim Zerreißen mitfliegen)
export function kosmetikAnbauen(gruppe, ko) {
  if (!ko) return;
  for (const [slot] of SLOTS) {
    const it = KOSMETIK[ko[slot]];
    if (!it || it.slot !== slot) continue;
    const t = slot === 'hut' || slot === 'gesicht' ? 'kopf' : 'rumpf';
    if (!it.bau) continue;   // (Fell-Muster baut spiel.js direkt ins Fell)
    it.bau((geo, mat, x, y, z, s = [1, 1, 1], r = [0, 0, 0], teil = t) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, slot === 'ruecken' ? z + 0.12 : z); m.scale.set(...s); m.rotation.set(...r);   // Rücken: näher an den (dünneren) Bauch
      m.castShadow = true; m.userData.t = teil;
      gruppe.add(m);
      return m;
    });
  }
}
// Nur erlaubte Sachen übernehmen (z. B. was über das Netz kommt)
export function koOk(ko) {
  const r = {};
  if (ko && typeof ko === 'object') for (const [slot] of SLOTS) { const id = ko[slot]; if (typeof id === 'string' && KOSMETIK[id] && KOSMETIK[id].slot === slot) r[slot] = id; }
  return r;
}
export function zufallsKo() {
  const r = {};
  for (const [slot] of SLOTS) if (Math.random() < (slot === 'fell' ? 0.3 : 0.65)) { const l = IDS.filter(i => KOSMETIK[i].slot === slot); r[slot] = l[Math.floor(Math.random() * l.length)]; }
  return r;
}

// ---------------------------------------------------------------------
//  🍌 Bananen + Besitz (im Browser gespeichert)
// ---------------------------------------------------------------------
const lade = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const speichere = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* egal */ } };
export const laden = {
  bananen: lade('affenfangen-bananen', 30),
  besitz: new Set(lade('affenfangen-besitz', []).filter(i => KOSMETIK[i])),
  ko: koOk(lade('affenfangen-ko', {})),
};
for (const id of IDS) if (KOSMETIK[id].preis === 0) laden.besitz.add(id);
function sichern() { speichere('affenfangen-bananen', laden.bananen); speichere('affenfangen-besitz', [...laden.besitz]); speichere('affenfangen-ko', laden.ko); }

let toastT = null;
export function bananenDazu(n, grund) {
  laden.bananen += n; sichern();
  let t = document.getElementById('bananeToast');
  if (!t) {
    t = document.createElement('div'); t.id = 'bananeToast';
    t.style.cssText = 'position:fixed;right:1rem;bottom:5.5rem;background:#3a2200e0;color:#ffe14a;font-weight:900;font-size:1.3rem;padding:.4rem .9rem;border-radius:.8rem;z-index:20;pointer-events:none;transition:opacity .4s;';
    document.body.appendChild(t);
  }
  t.textContent = `+${n} 🍌 ${grund || ''}`; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; }, 1800);
}

// ---------------------------------------------------------------------
//  🛍️ Laden-Fenster
// ---------------------------------------------------------------------
let tab = 'hut';
export function ladenZeigen(el, beiAenderung) {
  const kopf = `<h1>🛍️ Affen-Laden</h1><p class="unter">Du hast <b style="color:#ffe14a;font-size:1.3rem">${laden.bananen} 🍌</b> · Bananen gibt es fürs Spielen, Überleben und Fangen!</p>`;
  const tabs = SLOTS.map(([s, n]) => `<button class="${s === tab ? '' : 'grau'}" data-tab="${s}">${n}</button>`).join(' ');
  const karten = IDS.filter(i => KOSMETIK[i].slot === tab).map(i => {
    const it = KOSMETIK[i], hab = laden.besitz.has(i), an = laden.ko[tab] === i;
    const knopf = an ? `<button class="grau" data-aus="${i}">✅ An – ausziehen</button>`
      : hab ? `<button class="blau" data-an="${i}">👕 Anziehen</button>`
      : `<button data-kauf="${i}" ${laden.bananen < it.preis ? 'disabled style="opacity:.45;cursor:default"' : ''}>${it.preis} 🍌 kaufen</button>`;
    return `<div style="background:#0e2c19;border-radius:.8rem;padding:.5rem;text-align:center;${an ? 'outline:3px solid #ffb703' : ''}"><div style="font-size:1.05rem;margin-bottom:.35rem">${it.name}</div>${knopf}</div>`;
  }).join('');
  el.innerHTML = `${kopf}<div class="zeile">${tabs}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr));gap:.5rem;margin:.6rem 0">${karten}</div><button class="gross grau" data-zu="1">⬅ Fertig</button>`;
  el.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.tab) tab = d.tab;
    else if (d.kauf) { const it = KOSMETIK[d.kauf]; if (laden.bananen < it.preis) return; laden.bananen -= it.preis; laden.besitz.add(d.kauf); laden.ko[it.slot] = d.kauf; }
    else if (d.an) laden.ko[KOSMETIK[d.an].slot] = d.an;
    else if (d.aus) delete laden.ko[KOSMETIK[d.aus].slot];
    else if (d.zu) { beiAenderung(true); return; }
    sichern();
    ladenZeigen(el, beiAenderung);
    beiAenderung(false);
  };
}
