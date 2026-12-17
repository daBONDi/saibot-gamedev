// =====================================================================
//  🐒 AFFEN-FANGEN – ein eigenes Kletter-Fangspiel von Tobias
//  Man bewegt sich NUR mit den Händen: Hand festhalten, Kopf bewegen,
//  dadurch schiebt man den Körper – loslassen = fliegen!
// =====================================================================
import * as THREE from 'three';

const VERSION = 1;
const VORSILBE = 'affenfangen-raum-';
const PEERJS_URL = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const MAX_SPIELER = 10;

// Körper-Maße (1 Einheit = 1 Meter)
const R = 0.4;            // Körper-Radius
const AUGE = 0.3;         // Augen über Körpermitte
const REICH = 1.6;        // so weit reicht eine Hand
const SCHWERKRAFT = 14;
const MAX_FLUG = 12.5;    // schnellster Schwung
const RAND = 32;          // Spielfeld geht von -32 bis 32

const $ = id => document.getElementById(id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (a, b) => a + Math.random() * (b - a);
const r2 = x => Math.round(x * 100) / 100;

const FARBEN = ['#8a5a32', '#d98a3d', '#f2d16b', '#8d8d8d', '#3b3b3b', '#e86f9a', '#6fb3ff', '#62c46b', '#a67cff', '#ffffff', '#ff5a5a', '#2fd1c4'];
const BOT_NAMEN = ['Kokos', 'Mango', 'Flitzi', 'Wuschel', 'Bambus', 'Kiwi', 'Zappel', 'Pfirsich', 'Brummi', 'Lulu'];
const MODUS_NAME = { lava: '🔥 Lava-Affen', parasit: '🦠 Parasit-Jagd', fangen: '🖐️ Klassisch Fangen', frei: '🌴 Freies Klettern' };
const RUNDEN_ZEIT = { lava: 150, parasit: 150, fangen: 120, frei: 0 };
const SONAR_ZEIT = 45;

// ---------------------------------------------------------------------
//  Grafik
// ---------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);

const szene = new THREE.Scene();
szene.background = new THREE.Color(0x9fdcff);
szene.fog = new THREE.Fog(0xa8dcc0, 28, 95);
const kamera = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.05, 300);
szene.add(kamera);

szene.add(new THREE.HemisphereLight(0xcff0ff, 0x2d4a1e, 1.0));
const sonne = new THREE.DirectionalLight(0xfff1d0, 2.0);
sonne.position.set(25, 45, 15);
sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 120 });
sonne.shadow.bias = -0.0005;
szene.add(sonne);

// 🌙 Nacht für die Parasit-Jagd
const himmel = szene.children.find(o => o.isHemisphereLight);
const kopflampe = new THREE.PointLight(0xfff0c8, 0, 16, 1.4);
kamera.add(kopflampe); kopflampe.position.set(0, 0.1, 0);
const kopfSpot = new THREE.SpotLight(0xfff0c8, 0, 30, 0.55, 0.5, 1.2);
kamera.add(kopfSpot); kamera.add(kopfSpot.target); kopfSpot.target.position.set(0, 0, -1);
function stimmungSetzen(nacht) {
  szene.background.set(nacht ? 0x070b14 : 0x9fdcff);
  szene.fog.color.set(nacht ? 0x070b14 : 0xa8dcc0);
  szene.fog.near = nacht ? 4 : 28; szene.fog.far = nacht ? 34 : 95;
  himmel.intensity = nacht ? 0.22 : 1.0;
  sonne.intensity = nacht ? 0.25 : 2.0; sonne.color.set(nacht ? 0x8fa8ff : 0xfff1d0);
  kopflampe.intensity = nacht ? 1.2 : 0; kopfSpot.intensity = nacht ? 14 : 0;
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
});

// Zufall mit Startwert: Die Karte sieht bei allen gleich aus
function zufall(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------- Texturen selbst malen ----------
function malTextur(gr, malen) {
  const c = document.createElement('canvas'); c.width = c.height = gr;
  const g = c.getContext('2d'); malen(g, gr, zufall(gr * 7 + malen.length));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function flecken(g, gr, z, farben, anzahl, min, max) {
  for (let i = 0; i < anzahl; i++) {
    g.fillStyle = farben[Math.floor(z() * farben.length)];
    g.globalAlpha = 0.25 + z() * 0.5;
    g.beginPath(); g.arc(z() * gr, z() * gr, min + z() * (max - min), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
const TEX = {
  gras: malTextur(256, (g, n, z) => { g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#5fa244', '#3f7a2e', '#6bb04c', '#46823a'], 400, 2, 9);
    for (let i = 0; i < 900; i++) { g.strokeStyle = z() < 0.5 ? '#7cc25a' : '#2f6a26'; g.beginPath(); const x = z() * n, y = z() * n; g.moveTo(x, y); g.lineTo(x + z() * 3 - 1.5, y - 4 - z() * 5); g.stroke(); } }),
  rinde: malTextur(128, (g, n, z) => { g.fillStyle = '#6b4526'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 40; i++) { g.fillStyle = z() < 0.5 ? '#4e321b' : '#8a5d36'; g.fillRect(z() * n, 0, 1 + z() * 4, n); } flecken(g, n, z, ['#3f6b2a', '#4e321b'], 30, 2, 6); }),
  holz: malTextur(128, (g, n, z) => { g.fillStyle = '#a8743f'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 16) { g.fillStyle = '#6e4823'; g.fillRect(0, y, n, 2); for (let i = 0; i < 6; i++) { g.fillStyle = z() < 0.5 ? '#94642f' : '#b98552'; g.fillRect(0, y + 3 + z() * 11, n, 1); } }
    for (let i = 0; i < 10; i++) { g.fillStyle = '#5a3a1c'; g.beginPath(); g.arc(z() * n, z() * n, 1.5, 0, 7); g.fill(); } }),
  stein: malTextur(256, (g, n, z) => { g.fillStyle = '#8e8a7c'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 32) { const v = (y / 32) % 2 ? 32 : 0; for (let x = -32; x < n; x += 64) { g.fillStyle = `hsl(45,${6 + z() * 6}%,${48 + z() * 10}%)`; g.fillRect(x + v + 2, y + 2, 60, 28); } }
    flecken(g, n, z, ['#5f8a3c', '#4b7a30', '#6d9b45'], 70, 3, 14); }),
  fels: malTextur(256, (g, n, z) => { g.fillStyle = '#7a7668'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#625f54', '#918c7c', '#56524a', '#4f7a34'], 300, 3, 18); }),
  blatt: malTextur(128, (g, n, z) => { g.fillStyle = '#2f7a2c'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#3f9a38', '#25622a', '#56b046', '#1d5222'], 260, 3, 10); }),
};
const MAT = {
  rinde: new THREE.MeshStandardMaterial({ map: TEX.rinde, roughness: 1 }),
  holz: new THREE.MeshStandardMaterial({ map: TEX.holz, roughness: 0.9 }),
  stein: new THREE.MeshStandardMaterial({ map: TEX.stein, roughness: 0.95 }),
  fels: new THREE.MeshStandardMaterial({ map: TEX.fels, roughness: 1 }),
  blatt: new THREE.MeshStandardMaterial({ map: TEX.blatt, roughness: 0.9 }),
  blatt2: new THREE.MeshStandardMaterial({ map: TEX.blatt, color: 0x9ad07a, roughness: 0.9 }),
  liane: new THREE.MeshStandardMaterial({ color: 0x3e6b25, roughness: 1 }),
  pilzStiel: new THREE.MeshStandardMaterial({ color: 0xf3ead2, roughness: 0.8 }),
  pilzHut: new THREE.MeshStandardMaterial({ color: 0xe23b3b, roughness: 0.5 }),
  punkt: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
  wasser: new THREE.MeshStandardMaterial({ color: 0x3aa6d8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.78 }),
};

// ---------------------------------------------------------------------
//  🌴 Die Karte: Dschungel-Tempel
// ---------------------------------------------------------------------
const KOLL = [];     // Kollisions-Formen
const FASSBAR = [];  // alles, woran man sich festhalten kann

function texturMass(geo, maße) {
  // Textur so strecken, dass 1 Bild = 2 Meter (sonst sieht alles verzerrt aus)
  const uv = geo.attributes.uv;
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; uv.setXY(i, uv.getX(i) * maße[f][0] / 2, uv.getY(i) * maße[f][1] / 2);
  }
}
function kiste(x0, y0, z0, x1, y1, z1, mat, art = 'stein', extra = {}) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const geo = new THREE.BoxGeometry(w, h, d);
  texturMass(geo, [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]);
  const m = new THREE.Mesh(geo, mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = m.receiveShadow = true; m.userData.art = art;
  szene.add(m); FASSBAR.push(m);
  KOLL.push({ typ: 'box', x0, y0, z0, x1, y1, z1, ...extra });
  return m;
}
function saeule(x, z, r, y0, y1, mat, art = 'holz', extra = {}) {
  const h = y1 - y0;
  const geo = new THREE.CylinderGeometry(r * 0.92, r, h, 18);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * r, uv.getY(i) * h / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; m.userData.art = art;
  szene.add(m); FASSBAR.push(m);
  KOLL.push({ typ: 'zyl', x, z, r, y0, y1, ...extra });
  return m;
}
function deko(geo, mat, x, y, z, schatten = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = schatten; m.receiveShadow = true; szene.add(m); return m;
}

function karteBauen() {
  const z = zufall(4242);
  // Boden
  const bodenGeo = new THREE.PlaneGeometry(200, 200);
  bodenGeo.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 60; });
  const boden = new THREE.Mesh(bodenGeo, new THREE.MeshStandardMaterial({ map: TEX.gras, roughness: 1 }));
  boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; boden.userData.art = 'gras';
  szene.add(boden); FASSBAR.push(boden);

  // Felswände rundherum (man kann daran hochklettern!)
  kiste(-RAND - 3, 0, -RAND - 3, -RAND, 9, RAND + 3, MAT.fels, 'stein');
  kiste(RAND, 0, -RAND - 3, RAND + 3, 9, RAND + 3, MAT.fels, 'stein');
  kiste(-RAND, 0, -RAND - 3, RAND, 9, -RAND, MAT.fels, 'stein');
  kiste(-RAND, 0, RAND, RAND, 9, RAND + 3, MAT.fels, 'stein');

  // 🌳 Urwald-Riese in der Mitte
  saeule(0, 0, 2.2, 0, 16, MAT.rinde, 'holz');
  for (const [y, aussen] of [[4, 4.6], [8, 4.0], [12, 3.4]]) {
    const i = 2.2, d = 0.35;
    kiste(-aussen, y, i, aussen, y + d, aussen, MAT.holz, 'holz');
    kiste(-aussen, y, -aussen, aussen, y + d, -i, MAT.holz, 'holz');
    kiste(i, y, -i, aussen, y + d, i, MAT.holz, 'holz');
    kiste(-aussen, y, -i, -i, y + d, i, MAT.holz, 'holz');
  }
  kiste(-2.6, 16, -2.6, 2.6, 16.35, 2.6, MAT.holz, 'holz');   // Krähennest ganz oben
  for (let k = 0; k < 7; k++) {
    const w = k / 7 * Math.PI * 2;
    deko(new THREE.SphereGeometry(4.2, 14, 10), MAT.blatt, Math.cos(w) * 5.5, 18 + z() * 2, Math.sin(w) * 5.5);
  }
  deko(new THREE.SphereGeometry(4.5, 14, 10), MAT.blatt, 0, 22.5, 0);
  // Lianen
  for (let k = 0; k < 14; k++) {
    const w = z() * Math.PI * 2, rr = 3 + z() * 4, l = 3 + z() * 6;
    deko(new THREE.CylinderGeometry(0.04, 0.04, l, 5), MAT.liane, Math.cos(w) * rr, 15.5 - l / 2, Math.sin(w) * rr, false);
  }

  // 🌲 Kleinere Bäume mit Baumhaus-Plattformen
  const baeume = [[-14, -6], [-14, 8], [14, 10], [24, 10], [-22, -20], [6, -24], [-6, 20], [26, -4]];
  for (const [x, zz] of baeume) {
    saeule(x, zz, 0.7, 0, 9, MAT.rinde, 'holz');
    kiste(x - 1.8, 3.5, zz - 1.8, x + 1.8, 3.85, zz + 1.8, MAT.holz, 'holz');
    for (let k = 0; k < 4; k++) deko(new THREE.SphereGeometry(2.4 + z(), 12, 9), k % 2 ? MAT.blatt : MAT.blatt2, x + rnd(-1.6, 1.6), 9 + z() * 1.6, zz + rnd(-1.6, 1.6));
  }
  kiste(-14.5, 3.5, -4.2, -13.5, 3.8, 6.2, MAT.holz, 'holz');   // Hängebrücke
  kiste(15.8, 3.5, 9.5, 22.2, 3.8, 10.5, MAT.holz, 'holz');

  // 🛕 Tempel
  const tx = 18, tz = -18;
  kiste(tx - 6, 0, tz - 6, tx + 6, 2.5, tz + 6, MAT.stein);
  kiste(tx - 4, 2.5, tz - 4, tx + 4, 5, tz + 4, MAT.stein);
  kiste(tx - 2, 5, tz - 2, tx + 2, 7.5, tz + 2, MAT.stein);
  kiste(tx - 1.5, 0, tz + 6, tx + 1.5, 1.25, tz + 7.2, MAT.stein);
  kiste(tx - 1.5, 2.5, tz + 4, tx + 1.5, 3.75, tz + 5, MAT.stein);
  kiste(tx - 1.5, 5, tz + 2, tx + 1.5, 6.25, tz + 3, MAT.stein);
  for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) saeule(tx + a, tz + b, 0.25, 7.5, 10, MAT.stein, 'stein');
  kiste(tx - 2.4, 10, tz - 2.4, tx + 2.4, 10.5, tz + 2.4, MAT.stein);

  // 🏛️ Ruinen
  saeule(-24, 14, 0.6, 0, 5.5, MAT.stein, 'stein');
  saeule(-24, 20, 0.6, 0, 5.5, MAT.stein, 'stein');
  saeule(-19, 14, 0.6, 0, 3.5, MAT.stein, 'stein');
  saeule(-19, 20, 0.6, 0, 2, MAT.stein, 'stein');
  kiste(-24.6, 5.5, 13.4, -23.4, 6.1, 20.6, MAT.stein);
  kiste(-21, 0, 16.5, -17, 0.9, 17.7, MAT.stein);   // umgefallene Säule

  // 🪨 Felsen und Kisten
  kiste(6.5, 0, 11, 9.5, 1.6, 14, MAT.fels);
  kiste(-9, 0, -9, -7, 1.1, -7, MAT.fels);
  kiste(24, 0, 17, 28, 3, 22, MAT.fels);
  kiste(-28, 0, -6, -25, 2.2, -2, MAT.fels);
  kiste(4.4, 0, -6.6, 5.6, 1.2, -5.4, MAT.holz, 'holz');
  kiste(4.6, 1.2, -6.4, 5.4, 2.0, -5.6, MAT.holz, 'holz');
  kiste(-5.6, 0, 5.4, -4.4, 1.2, 6.6, MAT.holz, 'holz');

  // 🍄 Hüpfpilze
  for (const [x, zz] of [[8, 0], [-7, -14], [-26, 2], [4, 15], [28, 4], [-12, 26]]) {
    saeule(x, zz, 0.35, 0, 1.2, MAT.pilzStiel, 'pilz');
    KOLL.push({ typ: 'zyl', x, z: zz, r: 1.6, y0: 1.2, y1: 1.95, huepf: true });
    const hut = deko(new THREE.SphereGeometry(1.65, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.pilzHut, x, 1.15, zz);
    hut.scale.y = 0.55; hut.userData.art = 'pilz'; FASSBAR.push(hut);
    for (let k = 0; k < 6; k++) {
      const w = k / 6 * Math.PI * 2;
      deko(new THREE.SphereGeometry(0.17, 8, 6), MAT.punkt, x + Math.cos(w) * 0.95, 1.88, zz + Math.sin(w) * 0.95, false);
    }
  }

  // 🌊 Bach mit Baumstamm-Brücke
  const bach = deko(new THREE.PlaneGeometry(RAND * 2, 4), MAT.wasser, 0, 0.04, 27, false);
  bach.rotation.x = -Math.PI / 2;
  kiste(-6, 0, 24.6, -4.8, 0.6, 29.4, MAT.rinde, 'holz');
  kiste(14, 0, 26.4, 15.2, 0.5, 27.6, MAT.fels);

  // Büsche (nur zum Anschauen)
  for (let k = 0; k < 40; k++) {
    const x = rnd(-30, 30), zz = rnd(-30, 30);
    if (KOLL.some(c => c.typ === 'box' ? (x > c.x0 - 1 && x < c.x1 + 1 && zz > c.z0 - 1 && zz < c.z1 + 1) : Math.hypot(x - c.x, zz - c.z) < c.r + 1)) continue;
    if (Math.hypot(x, zz) < 12 || (zz > 24 && zz < 30)) continue;
    const b = deko(new THREE.SphereGeometry(0.6 + z() * 0.6, 10, 8), z() < 0.5 ? MAT.blatt : MAT.blatt2, x, 0.3, zz);
    b.scale.y = 0.7;
  }
  // Dschungel hinter den Felsen
  for (let k = 0; k < 46; k++) {
    const w = k / 46 * Math.PI * 2, rr = 40 + z() * 10;
    const x = Math.cos(w) * rr * 1.05, zz = Math.sin(w) * rr * 1.05, h = 12 + z() * 10;
    deko(new THREE.CylinderGeometry(0.8, 1.1, h, 8), MAT.rinde, x, h / 2, zz, false);
    deko(new THREE.SphereGeometry(5 + z() * 3, 10, 8), z() < 0.5 ? MAT.blatt : MAT.blatt2, x, h + 2, zz, false);
  }
}
karteBauen();

// ---------------------------------------------------------------------
//  Kollision: eine Kugel (der Affe) gegen Kisten und Säulen
// ---------------------------------------------------------------------
const KONTAKT = { boden: false, wand: false, huepf: false, wasser: false };
function aufloesen(p, v) {
  KONTAKT.boden = KONTAKT.wand = KONTAKT.huepf = false;
  if (p.y < R) { p.y = R; if (v.y < 0) v.y = 0; KONTAKT.boden = true; }
  for (const c of KOLL) {
    let qx, qy, qz, innen = false, nx = 0, ny = 0, nz = 0, tief = 0;
    if (c.typ === 'box') {
      if (p.x < c.x0 - R || p.x > c.x1 + R || p.y < c.y0 - R || p.y > c.y1 + R || p.z < c.z0 - R || p.z > c.z1 + R) continue;
      qx = clamp(p.x, c.x0, c.x1); qy = clamp(p.y, c.y0, c.y1); qz = clamp(p.z, c.z0, c.z1);
      const dx = p.x - qx, dy = p.y - qy, dz = p.z - qz, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= R * R) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; nz = dz / d; tief = R - d; }
      else innen = true;
      if (innen) {
        const w = [[p.x - c.x0, -1, 0, 0], [c.x1 - p.x, 1, 0, 0], [p.y - c.y0, 0, -1, 0], [c.y1 - p.y, 0, 1, 0], [p.z - c.z0, 0, 0, -1], [c.z1 - p.z, 0, 0, 1]];
        w.sort((a, b) => a[0] - b[0]);
        [tief, nx, ny, nz] = w[0]; tief += R;
      }
    } else {
      if (p.y < c.y0 - R || p.y > c.y1 + R) continue;
      const dx = p.x - c.x, dz = p.z - c.z, dh = Math.hypot(dx, dz);
      if (dh > c.r + R) continue;
      qy = clamp(p.y, c.y0, c.y1);
      if (dh > c.r) { qx = c.x + dx / dh * c.r; qz = c.z + dz / dh * c.r; } else { qx = p.x; qz = p.z; }
      const ex = p.x - qx, ey = p.y - qy, ez = p.z - qz, d2 = ex * ex + ey * ey + ez * ez;
      if (d2 >= R * R) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = ex / d; ny = ey / d; nz = ez / d; tief = R - d; }
      else {
        const seite = c.r - dh, oben = c.y1 - p.y, unten = p.y - c.y0;
        if (seite <= oben && seite <= unten && dh > 1e-4) { nx = dx / dh; nz = dz / dh; tief = seite + R; }
        else if (oben <= unten) { ny = 1; tief = oben + R; } else { ny = -1; tief = unten + R; }
      }
    }
    p.x += nx * tief; p.y += ny * tief; p.z += nz * tief;
    const vn = v.x * nx + v.y * ny + v.z * nz;
    if (vn < 0) { v.x -= nx * vn; v.y -= ny * vn; v.z -= nz * vn; }
    if (ny > 0.6) { KONTAKT.boden = true; if (c.huepf) KONTAKT.huepf = true; }
    else if (Math.abs(ny) < 0.5) KONTAKT.wand = true;
  }
  KONTAKT.wasser = p.z > 25 && p.z < 29 && p.y < 0.9;
  return KONTAKT;
}
// In kleinen Schritten bewegen, damit man nicht durch Wände flutscht
function schieben(p, v, dx, dy, dz) {
  const l = Math.hypot(dx, dy, dz), n = Math.max(1, Math.ceil(l / 0.18));
  const erg = { boden: false, wand: false, huepf: false, wasser: false };
  for (let i = 0; i < n; i++) {
    p.x += dx / n; p.y += dy / n; p.z += dz / n;
    const k = aufloesen(p, v);
    erg.boden ||= k.boden; erg.wand ||= k.wand; erg.huepf ||= k.huepf; erg.wasser ||= k.wasser;
  }
  return erg;
}

// ---------------------------------------------------------------------
//  🔊 Geräusche (selbst gebaut mit Web Audio)
// ---------------------------------------------------------------------
let ac = null, hauptLaut = null;
function audio() {
  if (!ac) { try { ac = new AudioContext(); hauptLaut = ac.createGain(); hauptLaut.gain.value = 0.5; hauptLaut.connect(ac.destination); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
let rauschPuffer = null;
function rauschen(dauer, frq, q, laut, typ = 'bandpass') {
  const a = audio(); if (!a) return;
  if (!rauschPuffer) { rauschPuffer = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = rauschPuffer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = rauschPuffer;
  const f = a.createBiquadFilter(); f.type = typ; f.frequency.value = frq; f.Q.value = q;
  const g = a.createGain(); const t = a.currentTime;
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  s.connect(f); f.connect(g); g.connect(hauptLaut); s.start(t, Math.random() * 0.5); s.stop(t + dauer + 0.05);
}
function ton(frq, dauer, laut = 0.2, typ = 'sine', zu = null, start = 0) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
  o.type = typ; o.frequency.setValueAtTime(frq, t);
  if (zu) o.frequency.exponentialRampToValueAtTime(zu, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(hauptLaut); o.start(t); o.stop(t + dauer + 0.05);
}
const SFX = {
  tap(art, staerke = 1) {
    const l = clamp(0.15 + staerke * 0.08, 0.1, 0.6);
    if (art === 'holz') { rauschen(0.08, 900, 3, l); ton(220, 0.08, l * 0.5, 'triangle', 150); }
    else if (art === 'stein') { rauschen(0.06, 2400, 2, l); }
    else if (art === 'pilz') { ton(300, 0.12, l * 0.6, 'sine', 160); }
    else rauschen(0.1, 500, 1.2, l * 0.9);
  },
  boing() { ton(180, 0.35, 0.35, 'sine', 700); ton(360, 0.3, 0.12, 'triangle', 1100); },
  platsch() { rauschen(0.4, 700, 0.8, 0.5, 'lowpass'); },
  gefangen() { ton(520, 0.12, 0.3, 'square', 260); rauschen(0.3, 1200, 1, 0.3); },
  lava() { ton(140, 0.6, 0.35, 'sawtooth', 60); rauschen(0.7, 400, 0.7, 0.4, 'lowpass'); },
  piep() { ton(660, 0.12, 0.2, 'square'); },
  los() { ton(880, 0.35, 0.25, 'square'); ton(1320, 0.35, 0.12, 'square'); },
  sieg() { [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.25, 0.2, 'triangle', null, i * 0.13)); },
  herz(laut) { ton(55, 0.18, laut, 'sine', 40); ton(55, 0.16, laut * 0.8, 'sine', 40, 0.2); },
  sonar() { ton(1200, 1.2, 0.18, 'sine', 900); ton(1800, 0.8, 0.06, 'sine', 1300, 0.05); },
  schleim() { ton(200, 0.5, 0.3, 'sawtooth', 70); rauschen(0.6, 300, 2, 0.5); },
  befreit() { [392, 523, 659].forEach((f, i) => ton(f, 0.2, 0.18, 'triangle', null, i * 0.08)); },
  knurren() { ton(70, 0.9, 0.25, 'sawtooth', 50); rauschen(0.9, 180, 3, 0.25); },
  grille() { for (let i = 0; i < 3; i++) ton(4200, 0.04, 0.02, 'square', null, i * 0.07); },
  vogel() { const f = rnd(1800, 3200); ton(f, 0.12, 0.04, 'sine', f * 1.4); ton(f * 1.1, 0.1, 0.035, 'sine', f * 0.8, 0.16); },
};

// ---------------------------------------------------------------------
//  🐒 Affen-Figuren
// ---------------------------------------------------------------------
const HAUT = 0xe8c39e;
const LAVA_FARBE = new THREE.Color('#ff5a1a');
function namensSchild(text, lava) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#000a'; g.strokeText(text, 128, 34);
  g.fillStyle = lava ? '#ffb070' : '#fff'; g.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  s.scale.set(1.6, 0.4, 1); s.position.y = 1.15;
  return s;
}
const SCHULTER = [new THREE.Vector3(-0.36, 0.12, 0.05), new THREE.Vector3(0.36, 0.12, 0.05)];
const OBEN = new THREE.Vector3(0, 1, 0);

function baueAffe(farbe) {
  const g = new THREE.Group();
  const fell = new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 });
  const hautM = new THREE.MeshStandardMaterial({ color: HAUT, roughness: 0.8 });
  const schwarz = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 });
  const weiss = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const teil = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  teil(new THREE.SphereGeometry(0.42, 18, 14), fell, 0, -0.05, 0, 1, 1.05, 0.95);
  teil(new THREE.SphereGeometry(0.3, 14, 10), hautM, 0, -0.08, 0.2, 1, 1.05, 0.6);
  teil(new THREE.SphereGeometry(0.31, 18, 14), fell, 0, 0.52, 0);
  teil(new THREE.SphereGeometry(0.23, 14, 10), hautM, 0, 0.47, 0.17, 1, 0.85, 0.7);
  for (const s of [-1, 1]) {
    teil(new THREE.SphereGeometry(0.075, 10, 8), weiss, s * 0.1, 0.6, 0.25);
    teil(new THREE.SphereGeometry(0.042, 8, 6), schwarz, s * 0.1, 0.6, 0.31);
    teil(new THREE.SphereGeometry(0.11, 10, 8), hautM, s * 0.31, 0.55, 0, 0.5, 1, 1);
    teil(new THREE.SphereGeometry(0.14, 10, 8), fell, s * 0.17, -0.42, 0.08, 1, 0.8, 1.2);   // Füße
  }
  teil(new THREE.SphereGeometry(0.03, 6, 5), schwarz, -0.04, 0.48, 0.33);
  teil(new THREE.SphereGeometry(0.03, 6, 5), schwarz, 0.04, 0.48, 0.33);
  const mund = teil(new THREE.TorusGeometry(0.06, 0.015, 6, 12, Math.PI), schwarz, 0, 0.4, 0.3); mund.rotation.z = Math.PI;
  // Ringelschwanz
  const kurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.25, -0.35), new THREE.Vector3(0, -0.2, -0.65), new THREE.Vector3(0, 0.15, -0.8), new THREE.Vector3(0, 0.3, -0.6), new THREE.Vector3(0, 0.15, -0.5)]);
  teil(new THREE.TubeGeometry(kurve, 20, 0.05, 6), fell, 0, 0, 0);
  // Arme + Hände
  const armGeo = new THREE.CylinderGeometry(0.075, 0.09, 1, 8); armGeo.translate(0, 0.5, 0);
  const arme = [], haende = [];
  for (let i = 0; i < 2; i++) {
    const a = new THREE.Mesh(armGeo, fell); a.castShadow = true; a.position.copy(SCHULTER[i]); g.add(a); arme.push(a);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), hautM); h.castShadow = true; g.add(h); haende.push(h);
  }
  g.userData = { fell, grundFarbe: new THREE.Color(farbe), arme, haende };
  return g;
}
// 🦠 Der Parasit-Affe: keine Beine, lange Krallenarme, Ranken auf dem Rücken
function baueParasit() {
  const g = new THREE.Group();
  const haut = new THREE.MeshStandardMaterial({ color: 0x7f9a86, roughness: 0.35, metalness: 0.05 });
  const dunkel = new THREE.MeshStandardMaterial({ color: 0x24302a, roughness: 0.6 });
  const fleck = new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.3 });
  const zahn = new THREE.MeshStandardMaterial({ color: 0xf2f0d8, roughness: 0.4 });
  const auge = new THREE.MeshStandardMaterial({ color: 0xb6ff5a, emissive: 0x7dff2a, emissiveIntensity: 2.2 });
  const teil = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  // Rumpf: vorgebeugt, unten zerfranst (keine Beine!)
  const rumpf = teil(new THREE.CapsuleGeometry(0.34, 0.5, 6, 14), haut, 0, 0.05, 0.05, 1.15, 1, 0.85); rumpf.rotation.x = 0.55;
  for (let k = 0; k < 7; k++) { const w = k / 7 * Math.PI * 2; const z = teil(new THREE.ConeGeometry(0.08, 0.32, 6), haut, Math.cos(w) * 0.25, -0.38, Math.sin(w) * 0.2 - 0.1); z.rotation.x = Math.PI; }
  for (let k = 0; k < 6; k++) teil(new THREE.SphereGeometry(0.06 + Math.random() * 0.05, 8, 6), fleck, (Math.random() - 0.5) * 0.6, Math.random() * 0.5 - 0.1, -0.1 + Math.random() * 0.4);
  // Kopf mit Riesen-Grinsen
  const kopf = new THREE.Group(); kopf.position.set(0, 0.62, 0.3); g.add(kopf);
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); kopf.add(m); return m; };
  kt(new THREE.SphereGeometry(0.3, 18, 14), haut, 0, 0.05, 0, 0.95, 1.2, 0.95);
  kt(new THREE.SphereGeometry(0.2, 14, 10), dunkel, 0, -0.05, 0.16, 1.15, 0.55, 0.6);
  for (let k = 0; k < 9; k++) kt(new THREE.ConeGeometry(0.025, 0.07, 4), zahn, -0.17 + k * 0.042, 0.01, 0.27 - Math.abs(k - 4) * 0.012).rotation.x = Math.PI;
  for (let k = 0; k < 8; k++) kt(new THREE.ConeGeometry(0.022, 0.06, 4), zahn, -0.15 + k * 0.043, -0.1, 0.26 - Math.abs(k - 3.5) * 0.012);
  for (const sx of [-1, 1]) {
    kt(new THREE.SphereGeometry(0.075, 10, 8), dunkel, sx * 0.11, 0.17, 0.21);
    kt(new THREE.SphereGeometry(0.04, 8, 6), auge, sx * 0.11, 0.17, 0.27);
    const ohr = kt(new THREE.ConeGeometry(0.09, 0.28, 6), haut, sx * 0.27, 0.28, -0.02); ohr.rotation.z = -sx * 0.6;
  }
  // Wackel-Ranken auf dem Rücken
  const ranken = [];
  for (let k = 0; k < 3; k++) {
    const r = new THREE.Group(); r.position.set((k - 1) * 0.2, 0.35, -0.25); g.add(r);
    let y = 0;
    for (let j = 0; j < 6; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07 - j * 0.008, 8, 6), j === 5 ? fleck : haut); s.position.set(0, y, -j * 0.09); y += 0.08; r.add(s); }
    ranken.push(r);
  }
  // Lange Arme mit Krallen
  const armGeo = new THREE.CylinderGeometry(0.06, 0.1, 1, 8); armGeo.translate(0, 0.5, 0);
  const arme = [], haende = [];
  for (let i = 0; i < 2; i++) {
    const a = new THREE.Mesh(armGeo, haut); a.castShadow = true; g.add(a); arme.push(a);
    const h = new THREE.Group(); g.add(h); haende.push(h);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), haut); ball.scale.set(1.1, 0.7, 1.3); h.add(ball);
    for (let k = 0; k < 3; k++) { const kr = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 5), dunkel); kr.position.set((k - 1) * 0.07, -0.05, 0.16); kr.rotation.x = Math.PI / 2 + 0.4; h.add(kr); }
  }
  g.scale.setScalar(1.3);
  g.userData = { fell: haut, grundFarbe: new THREE.Color(0x7f9a86), arme, haende, ranken, kopf, maxArm: 1.75, parasit: true };
  return g;
}
const SCHULTER_P = [new THREE.Vector3(-0.38, 0.4, 0.25), new THREE.Vector3(0.38, 0.4, 0.25)];
const KOKON_GEO = new THREE.SphereGeometry(0.62, 16, 12);
const KOKON_MAT = new THREE.MeshStandardMaterial({ color: 0x6cff4a, emissive: 0x1f8a10, emissiveIntensity: 0.6, transparent: true, opacity: 0.55, roughness: 0.15 });

function armSetzen(arm, hand, schulter, ziel, maxL = 1.1) {
  const d = new THREE.Vector3().subVectors(ziel, schulter);
  let l = d.length();
  if (l > maxL) { d.multiplyScalar(maxL / l); l = maxL; }
  hand.position.copy(schulter).add(d);
  arm.position.copy(schulter);
  arm.scale.set(1, Math.max(0.05, l), 1);
  if (l > 1e-4) arm.quaternion.setFromUnitVectors(OBEN, d.normalize());
}
function lavaAussehen(modell, lava) {
  const u = modell.userData;
  u.fell.color.copy(lava ? LAVA_FARBE : u.grundFarbe);
  u.fell.emissive.set(lava ? 0xff3300 : 0x000000);
  u.fell.emissiveIntensity = lava ? 0.55 : 0;
}

// ---------------------------------------------------------------------
//  Affen (Spieler, Bots, Online-Freunde)
// ---------------------------------------------------------------------
const affen = new Map();
let ich = null;
const hilfV = new THREE.Vector3();

function neuerAffe(id, name, farbe, art) {
  const e = {
    id, name, farbe, art,                 // art: 'ich' | 'bot' | 'fremd'
    pos: new THREE.Vector3(0, R, 0), vel: new THREE.Vector3(), ry: 0,
    haende: [new THREE.Vector3(), new THREE.Vector3()],
    lava: false, schutzT: 0, dranZeit: 0, boden: false, schleim: false, laerm: 0, monster: null, kokon: null, marker: null,
    ziel: null, kiT: rnd(0, 0.5), sprungT: 0, steckT: 0, letztePos: new THREE.Vector3(), kletterT: 0,
    netzPos: null, netzRy: 0, netzH: null,
  };
  if (art !== 'ich') {
    e.modell = baueAffe(farbe); szene.add(e.modell);
    e.schild = namensSchild(name, false); e.modell.add(e.schild);
  }
  affen.set(id, e);
  return e;
}
function affeEntfernen(id) {
  const e = affen.get(id); if (!e) return;
  if (e.modell) szene.remove(e.modell);
  if (e.monster) szene.remove(e.monster);
  if (e.kokon) szene.remove(e.kokon);
  if (e.marker) szene.remove(e.marker);
  affen.delete(id);
}
function alleEntfernen() { for (const id of [...affen.keys()]) affeEntfernen(id); ich = null; }
function lavaSetzen(e, lava) {
  if (e.lava === lava) return;
  e.lava = lava;
  const parasit = spiel.modus === 'parasit';
  if (e.modell) {
    lavaAussehen(e.modell, lava && !parasit);
    if (e.schild.parent) e.schild.parent.remove(e.schild);
    e.schild = namensSchild((lava ? (parasit ? '🦠 ' : '🔥 ') : '') + e.name, lava); e.modell.add(e.schild);
  }
  if (e === ich) { lavaRand(); ichArmeFarbe(); }
}
function lavaRand() {
  const l = $('lava');
  if (!ich) { l.style.opacity = 0; return; }
  const parasit = spiel.modus === 'parasit';
  l.style.boxShadow = ich.schleim ? 'inset 0 0 160px #3cff2a' : parasit ? 'inset 0 0 140px #7a0010' : 'inset 0 0 120px #ff4d00';
  l.style.opacity = (ich.lava || ich.schleim) ? 1 : 0;
}
function schleimSetzen(e, an) {
  if (e.schleim === an) return;
  e.schleim = an;
  if (e === ich) { lavaRand(); if (an) for (const h of hand) h.fest = false; }
}
function istMonster(e) { return spiel.modus === 'parasit' && e.lava; }
function rotY(v, w) { const c = Math.cos(w), s = Math.sin(w); return hilfV.set(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }

function modellUpdate(e, dt) {
  if (!e.modell) return;
  // Parasit? Dann den Parasit-Körper statt des Affen zeigen
  const monster = istMonster(e);
  if (monster && !e.monster) { e.monster = baueParasit(); szene.add(e.monster); }
  if (e.monster) e.monster.visible = monster;
  e.modell.visible = !monster;
  const m = monster ? e.monster : e.modell;
  if (e.schild.parent !== m) { if (e.schild.parent) e.schild.parent.remove(e.schild); m.add(e.schild); e.schild.position.y = monster ? 1.2 : 1.15; }
  // Eingeschleimt: grüner Kokon
  if (e.schleim && !e.kokon) { e.kokon = new THREE.Mesh(KOKON_GEO, KOKON_MAT); szene.add(e.kokon); }
  if (e.kokon) { e.kokon.visible = e.schleim && e !== ich; e.kokon.position.copy(e.pos); e.kokon.scale.setScalar(1 + Math.sin(performance.now() / 300 + e.pos.x) * 0.04); }
  m.position.copy(e.pos);
  m.rotation.y = e.ry + Math.PI;
  m.updateMatrixWorld();
  const u = m.userData;
  for (let i = 0; i < 2; i++) {
    const lokal = m.worldToLocal(e.haende[i].clone());
    armSetzen(u.arme[i], u.haende[i], u.parasit ? SCHULTER_P[i] : SCHULTER[i], lokal, u.maxArm || 1.1);
  }
  if (u.parasit) {
    const t = performance.now() / 1000;
    u.ranken.forEach((r, k) => { r.rotation.x = Math.sin(t * 3 + k) * 0.35; r.rotation.z = Math.sin(t * 2.3 + k * 2) * 0.3; });
    u.kopf.rotation.z = Math.sin(t * 1.7) * 0.15;
  } else if (e.lava) u.fell.emissiveIntensity = 0.45 + Math.sin(performance.now() / 120 + e.pos.x) * 0.15;
}

// ---------------------------------------------------------------------
//  🙋 Ich: Kamera, Hände, Bewegung
// ---------------------------------------------------------------------
let gier = 0, nick = -0.2;
const tasten = new Set();
const hand = [0, 1].map(i => ({ seite: i ? 1 : -1, gedrueckt: false, fest: false, anker: new THREE.Vector3(), d: 1, pauseT: 0, art: 'gras' }));
const verlauf = [];   // letzte Positionen → Schwung-Geschwindigkeit
const strahl = new THREE.Raycaster();

// Hände in der Ich-Sicht
const ichFell = new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 1 });
const ichHaut = new THREE.MeshStandardMaterial({ color: HAUT, roughness: 0.8 });
const ichArmGeo = new THREE.CylinderGeometry(0.06, 0.08, 1, 10); ichArmGeo.translate(0, 0.5, 0);
const ichArme = [0, 1].map(() => { const m = new THREE.Mesh(ichArmGeo, ichFell); m.frustumCulled = false; szene.add(m); return m; });
const ichHaende = [0, 1].map(() => {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), ichHaut); ball.scale.set(1, 0.8, 1.1); g.add(ball);
  for (let f = 0; f < 3; f++) { const fi = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.07, 4, 6), ichHaut); fi.position.set((f - 1) * 0.045, -0.02, -0.1); fi.rotation.x = Math.PI / 2; g.add(fi); }
  const krallen = new THREE.Group(); krallen.visible = false; g.add(krallen);
  for (let f = 0; f < 3; f++) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 5), new THREE.MeshStandardMaterial({ color: 0x1c241f })); k.position.set((f - 1) * 0.045, -0.02, -0.19); k.rotation.x = -Math.PI / 2; krallen.add(k); }
  g.userData.krallen = krallen;
  szene.add(g); return g;
});
function ichArmeFarbe() {
  if (!ich) return;
  const parasit = istMonster(ich);
  ichFell.color.set(parasit ? 0x7f9a86 : ich.lava ? LAVA_FARBE : ich.farbe);
  ichHaut.color.set(parasit ? 0x5f7a66 : HAUT);
  ichFell.emissive.set(ich.lava && !parasit ? 0xff3300 : 0); ichFell.emissiveIntensity = ich.lava && !parasit ? 0.5 : 0;
  for (const h of ichHaende) h.userData.krallen.visible = parasit;
}
function handRichtung(seite, ziel) {
  return ziel.set(seite * 0.2, -0.12, -1).normalize().applyQuaternion(kamera.quaternion);
}
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();

function ichBewegen(dt) {
  const e = ich;
  kamera.rotation.set(nick, gier, 0, 'YXZ');
  kamera.position.set(e.pos.x, e.pos.y + AUGE, e.pos.z);
  kamera.updateMatrixWorld();
  e.ry = gier;

  // 1) Hände greifen?
  let festAnzahl = 0;
  const ziel = tmpC.set(0, 0, 0);
  const monster = istMonster(e);
  const reich = monster ? 2.2 : REICH;
  for (const h of hand) {
    h.pauseT -= dt;
    if (!h.gedrueckt || e.schleim) { h.fest = false; continue; }
    const dir = handRichtung(h.seite, tmpA);
    if (!h.fest && h.pauseT <= 0) {
      strahl.set(kamera.position, dir); strahl.far = reich;
      const t = strahl.intersectObjects(FASSBAR, false)[0];
      if (t) {
        h.fest = true; h.anker.copy(t.point); h.d = Math.max(0.45, t.distance);
        h.art = t.object.userData.art || 'gras';
        SFX.tap(h.art, e.vel.length() / 3);
        laermMachen(e, 0.08 + e.vel.length() / 25);
      }
    }
    if (h.fest) {
      // Wo müsste mein Kopf sein, damit die Hand am Griff bleibt?
      const auge = tmpB.copy(h.anker).addScaledVector(dir, -h.d);
      if (kamera.position.distanceTo(h.anker) > h.d + 0.6) { h.fest = false; h.pauseT = 0.15; continue; }
      ziel.add(auge); festAnzahl++;
    }
  }

  const warFest = e.warFest || false;
  let k;
  if (festAnzahl > 0) {
    ziel.multiplyScalar(1 / festAnzahl);
    ziel.y -= AUGE;
    const d = ziel.sub(e.pos);
    if (d.length() > 0.9) d.setLength(0.9);
    k = schieben(e.pos, e.vel, d.x, d.y, d.z);
    e.vel.copy(schwung());
  } else {
    if (warFest) {
      // Losgelassen → SCHWUNG!
      e.vel.copy(schwung()).multiplyScalar(monster ? 1.45 : 1.3);
      const max = monster ? MAX_FLUG * 1.2 : MAX_FLUG;
      if (e.vel.length() > max) e.vel.setLength(max);
    }
    e.vel.y -= SCHWERKRAFT * dt;
    // Krabbeln mit WASD (nur langsam)
    const vor = (tasten.has('KeyW') ? 1 : 0) - (tasten.has('KeyS') ? 1 : 0);
    const seit = (tasten.has('KeyD') ? 1 : 0) - (tasten.has('KeyA') ? 1 : 0);
    if (e.schleim) { e.vel.x = e.vel.z = 0; }
    else if (e.boden) {
      if (vor || seit) {
        const sx = -Math.sin(gier) * vor + Math.cos(gier) * seit, sz = -Math.cos(gier) * vor - Math.sin(gier) * seit;
        const l = Math.hypot(sx, sz) || 1;
        e.vel.x += (sx / l * 2.6 - e.vel.x) * Math.min(1, dt * 8);
        e.vel.z += (sz / l * 2.6 - e.vel.z) * Math.min(1, dt * 8);
      } else {
        const r = Math.exp(-dt * 5); e.vel.x *= r; e.vel.z *= r;
      }
      if (tasten.has('Space')) { e.vel.y = 4.2; tasten.delete('Space'); }
    }
    const vy = e.vel.y;
    k = schieben(e.pos, e.vel, e.vel.x * dt, e.vel.y * dt, e.vel.z * dt);
    if (k.boden && vy < -7) { SFX.tap('gras', -vy / 4); laermMachen(e, -vy / 18); }
    if (k.huepf) { e.vel.y = 13.5; SFX.boing(); }
  }
  if (k.wasser && !e.imWasser) SFX.platsch();
  e.imWasser = k.wasser;
  if (k.wasser) { const r = Math.exp(-dt * 2.5); e.vel.x *= r; e.vel.z *= r; }
  e.boden = k.boden;
  e.warFest = festAnzahl > 0;

  // Rausgefallen? Zurück in die Mitte
  if (e.pos.y < -5 || Math.abs(e.pos.x) > RAND + 6 || Math.abs(e.pos.z) > RAND + 6) { e.pos.set(0, 2, 10); e.vel.set(0, 0, 0); }

  // Verlauf für den Schwung merken
  const jetzt = performance.now() / 1000;
  verlauf.push({ t: jetzt, x: e.pos.x, y: e.pos.y, z: e.pos.z });
  while (verlauf.length > 2 && jetzt - verlauf[0].t > 0.08) verlauf.shift();

  // Kamera folgt
  kamera.position.set(e.pos.x, e.pos.y + AUGE, e.pos.z);
  kamera.updateMatrixWorld();

  // Hände + Arme zeichnen
  for (let i = 0; i < 2; i++) {
    const h = hand[i];
    let wo;
    if (h.fest) wo = tmpA.copy(h.anker);
    else if (h.gedrueckt && !e.schleim) wo = tmpA.copy(kamera.position).addScaledVector(handRichtung(h.seite, tmpB), reich * 0.85);
    else wo = kamera.localToWorld(tmpA.set(h.seite * 0.3, -0.33 + Math.sin(jetzt * 2 + i) * 0.01, -0.45));
    e.haende[i].copy(wo);
    ichHaende[i].position.copy(wo);
    ichHaende[i].quaternion.copy(kamera.quaternion);
    const schulter = kamera.localToWorld(tmpB.set(h.seite * 0.26, -0.42, 0.12));
    const d = tmpC.subVectors(wo, schulter);
    const l = d.length();
    ichArme[i].position.copy(schulter);
    ichArme[i].scale.set(1, Math.max(0.05, l - 0.06), 1);
    ichArme[i].quaternion.setFromUnitVectors(OBEN, d.normalize());
  }
}
function schwung() {
  const a = verlauf[0], b = verlauf[verlauf.length - 1];
  if (!a || !b || b.t - a.t < 0.005) return tmpA.set(0, 0, 0);
  return tmpA.set((b.x - a.x) / (b.t - a.t), (b.y - a.y) / (b.t - a.t), (b.z - a.z) / (b.t - a.t));
}

// ---------------------------------------------------------------------
//  🤖 Bots
// ---------------------------------------------------------------------
let botStufe = 1;
function istJaeger(e) { return spiel.modus !== 'frei' ? e.lava : false; }
// 👂 Lärm: harte Landungen, Festhalten und schnelles Schwingen hört der Parasit
function laermMachen(e, x) { e.laerm = Math.min(1, e.laerm + x); }
function laermUpdate(dt) {
  for (const e of affen.values()) {
    const v = Math.hypot(e.vel.x, e.vel.z);
    if (v > 6.5) e.laerm = Math.min(1, e.laerm + (v - 6.5) * dt * 0.12);
    e.laerm *= Math.exp(-dt * 0.9);
  }
}
function parasitKenntZiel(p, o) {
  const d = p.pos.distanceTo(o.pos);
  return d < 9 || o.laerm * 32 > d || spiel.sonarZeigen > 0;
}

function botDenken(e) {
  const jaeger = istJaeger(e);
  let zx = 0, zz = 0, hoch = 0;
  if (spiel.phase === 'laeuft' && spiel.modus !== 'frei') {
    if (jaeger) {
      let best = null, bd = 1e9;
      for (const o of affen.values()) {
        if (o === e || o.lava || o.schleim) continue;
        if (spiel.modus === 'fangen' && o.id === spiel.letzterFaenger && o.schutzT > 0) continue;
        if (spiel.modus === 'parasit' && (o.schutzT > 0 || !parasitKenntZiel(e, o))) continue;
        const d = o.pos.distanceTo(e.pos) - (spiel.modus === 'parasit' ? o.laerm * 8 : 0); if (d < bd) { bd = d; best = o; }
      }
      if (best && spiel.modus === 'parasit' && Math.random() < 0.08) e.knurrT = 0;
      if (best) {
        zx = best.pos.x + best.vel.x * 0.35 - e.pos.x; zz = best.pos.z + best.vel.z * 0.35 - e.pos.z;
        hoch = best.pos.y - e.pos.y;
      }
    } else {
      const sicht = spiel.modus === 'parasit' ? 12 : 16;
      for (const o of affen.values()) {
        if (o === e || !o.lava) continue;
        const dx = e.pos.x - o.pos.x, dz = e.pos.z - o.pos.z, d2 = dx * dx + dz * dz + 0.5;
        if (d2 < sicht * sicht) { zx += dx / d2; zz += dz / d2; }
      }
      if (zx || zz) { const l = Math.hypot(zx, zz); zx /= l; zz /= l; }
      else if (spiel.modus === 'parasit') {
        // Eingeschleimte Freunde retten!
        let best = null, bd = 1e9;
        for (const o of affen.values()) if (o.schleim && o !== e) { const d = o.pos.distanceTo(e.pos); if (d < bd) { bd = d; best = o; } }
        if (best) { zx = best.pos.x - e.pos.x; zz = best.pos.z - e.pos.z; hoch = best.pos.y - e.pos.y; e.leise = false; }
        else e.leise = true;
      }
    }
  }
  if (!zx && !zz) {
    // Herumspazieren
    if (!e.ziel || e.pos.distanceTo(e.ziel) < 2 || Math.random() < 0.05) e.ziel = new THREE.Vector3(rnd(-26, 26), 0, rnd(-26, 26));
    zx = e.ziel.x - e.pos.x; zz = e.ziel.z - e.pos.z;
  }
  // Nicht in die Felswand rennen
  if (Math.abs(e.pos.x) > RAND - 5) zx -= Math.sign(e.pos.x) * 1.2;
  if (Math.abs(e.pos.z) > RAND - 5) zz -= Math.sign(e.pos.z) * 1.2;
  const l = Math.hypot(zx, zz) || 1;
  let w = Math.atan2(zx / l, zz / l) + rnd(-0.35, 0.35);
  if (e.steckT > 1.5) { w += rnd(-2, 2); e.steckT = 0; }
  let tempo = rnd(4.6, 6.4) * botStufe * (jaeger ? 1.05 : 1) * (spiel.modus === 'frei' ? 0.6 : 1);
  if (spiel.modus === 'parasit') tempo *= jaeger ? 1.12 : (e.leise ? 0.55 : 1);
  e.vel.x = Math.sin(w) * tempo; e.vel.z = Math.cos(w) * tempo;
  e.vel.y = rnd(3.2, 5.2);
  if (hoch > 1.5 && l < 6) e.vel.y = 7.5;
  e.ry = Math.atan2(-e.vel.x, -e.vel.z);
  e.sprungT = 0;
  e.kiT = rnd(0.12, 0.45) / botStufe;
  if (spiel.modus === 'parasit' && !jaeger && e.leise) e.kiT += rnd(0.3, 1.2);   // leise schleichen
}
function botUpdate(e, dt) {
  e.schutzT -= dt; e.sprungT += dt; e.kletterT -= dt;
  if (e.schleim) { e.vel.x = e.vel.z = 0; e.kiT = 0.5; }
  else if (e.boden) {
    const r = Math.exp(-dt * 8); e.vel.x *= r; e.vel.z *= r;
    e.kiT -= dt;
    if (e.kiT <= 0) botDenken(e);
  }
  e.vel.y -= SCHWERKRAFT * dt;
  const vx = e.vel.x, vz = e.vel.z, vy = e.vel.y;
  const k = schieben(e.pos, e.vel, e.vel.x * dt, e.vel.y * dt, e.vel.z * dt);
  if (k.boden && !e.boden && vy < -6) laermMachen(e, -vy / 18);
  if (k.huepf) e.vel.y = 13;
  // An Wänden und Stämmen hochklettern
  if (k.wand && !k.boden && e.kletterT <= 0 && Math.random() < 0.6) { e.vel.y = 6.5 * Math.sqrt(botStufe); e.vel.x = vx * 0.6; e.vel.z = vz * 0.6; e.kletterT = 0.3; }
  if (k.wasser) { e.vel.x *= Math.exp(-dt * 2.5); e.vel.z *= Math.exp(-dt * 2.5); }
  e.boden = k.boden;
  // Steckt fest?
  if (e.pos.distanceTo(e.letztePos) < 1.2 * dt) e.steckT += dt; else e.steckT = Math.max(0, e.steckT - dt);
  e.letztePos.copy(e.pos);
  if (e.pos.y < -5 || Math.abs(e.pos.x) > RAND + 6 || Math.abs(e.pos.z) > RAND + 6) { e.pos.set(rnd(-5, 5), 2, rnd(8, 12)); e.vel.set(0, 0, 0); }
  // Hände schwingen beim Hüpfen
  const p = e.boden ? 0 : Math.min(1, e.sprungT * 2.5);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    const lokal = new THREE.Vector3(s * 0.45, -0.35 + p * 0.5 + Math.sin(e.sprungT * 9 + i * 3) * 0.08 * p, 0.55 - p * 0.75);
    if (istMonster(e)) lokal.set(s * 0.6, -0.4 + p * 0.9, 1.3 - p * 1.6 + Math.sin(e.sprungT * 7 + i * 3) * 0.3);
    e.haende[i].copy(e.pos).add(rotY(lokal, e.ry + Math.PI));
  }
}

// ---------------------------------------------------------------------
//  🎮 Spielregeln (rechnet nur der Gastgeber / offline)
// ---------------------------------------------------------------------
const spiel = { laeuft: false, modus: 'lava', phase: 'warten', zeit: 0, letzterFaenger: null, siegText: '', sonarT: SONAR_ZEIT, sonarZeigen: 0 };

function spawnen() {
  const liste = [...affen.values()];
  liste.forEach((e, i) => {
    const w = i / liste.length * Math.PI * 2 + 0.3;
    e.pos.set(Math.cos(w) * 10.5, 1, Math.sin(w) * 10.5);
    e.vel.set(0, 0, 0); e.ry = Math.atan2(e.pos.x, e.pos.z);
    e.dranZeit = 0; e.schutzT = 0;
    e.letztePos.copy(e.pos);
  });
  if (ich) { gier = ich.ry; nick = -0.25; verlauf.length = 0; for (const h of hand) h.fest = false; }
}
function rundeVorbereiten() {
  spiel.phase = 'warten'; spiel.zeit = 4.5; spiel.letzterFaenger = null;
  for (const e of affen.values()) { lavaSetzen(e, false); schleimSetzen(e, false); e.laerm = 0; }
  spawnen();
  if (netz.aktiv) senden_alle({ t: 'spawn' });
}
function rundeStarten() {
  spiel.phase = 'laeuft'; spiel.zeit = RUNDEN_ZEIT[spiel.modus]; spiel.sonarT = SONAR_ZEIT;
  const liste = [...affen.values()];
  if (spiel.modus !== 'frei') {
    const anzahl = spiel.modus !== 'fangen' && liste.length > 7 ? 2 : 1;
    const gemischt = liste.sort(() => Math.random() - 0.5);
    for (let i = 0; i < anzahl && i < gemischt.length; i++) lavaSetzen(gemischt[i], true);
  }
  ereignis({ k: 'los', lava: liste.filter(e => e.lava).map(e => e.id) });
}
function rundeEnde(text) {
  spiel.phase = 'ende'; spiel.zeit = 6; spiel.siegText = text;
  ereignis({ k: 'ende', text });
}
function beruehrt(a, b) {
  if (a.pos.distanceTo(b.pos) < 0.9) return true;
  for (const h of a.haende) if (h.distanceTo(b.pos) < 0.55) return true;
  for (const h of b.haende) if (h.distanceTo(a.pos) < 0.55) return true;
  return false;
}
function regelnUpdate(dt) {
  if (spiel.modus === 'frei') { spiel.phase = 'laeuft'; return; }
  spiel.zeit -= dt;
  if (spiel.phase === 'warten') {
    const vorher = Math.ceil(spiel.zeit + dt);
    if (Math.ceil(spiel.zeit) !== vorher && spiel.zeit > 0 && spiel.zeit < 3.5) ereignis({ k: 'zahl', n: Math.ceil(spiel.zeit) });
    if (spiel.zeit <= 0) rundeStarten();
    return;
  }
  if (spiel.phase === 'ende') { if (spiel.zeit <= 0) rundeVorbereiten(); return; }
  const liste = [...affen.values()];
  for (const e of liste) e.schutzT -= e.art === 'bot' ? 0 : dt;   // Bots zählen selbst runter
  if (spiel.modus === 'lava') {
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || !beruehrt(a, b)) continue;
        lavaSetzen(b, true);
        ereignis({ k: 'lava', wer: b.id, von: a.id });
      }
    }
    const frei = liste.filter(e => !e.lava);
    if (frei.length === 0) rundeEnde('🔥 Die Lava-Affen haben ALLE erwischt!');
    else if (spiel.zeit <= 0) rundeEnde(`🐒 Überlebt: ${frei.map(e => e.name).join(', ')}!`);
  } else if (spiel.modus === 'parasit') {
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.schleim || b.schutzT > 0 || !beruehrt(a, b)) continue;
        schleimSetzen(b, true); b.laerm = 0;
        ereignis({ k: 'schleim', wer: b.id, von: a.id });
      }
    }
    // Freunde befreien: einen eingeschleimten Affen berühren
    for (const a of liste) {
      if (a.lava || a.schleim) continue;
      for (const b of liste) {
        if (!b.schleim || !beruehrt(a, b)) continue;
        schleimSetzen(b, false); b.schutzT = 3;
        ereignis({ k: 'befreit', wer: b.id, von: a.id });
      }
    }
    spiel.sonarT -= dt;
    if (spiel.sonarT <= 0) { spiel.sonarT = SONAR_ZEIT; ereignis({ k: 'sonar' }); }
    const frei = liste.filter(e => !e.lava && !e.schleim);
    if (frei.length === 0) rundeEnde('🦠 Der Parasit hat ALLE eingeschleimt!');
    else if (spiel.zeit <= 0) rundeEnde(`🐒 Die Affen haben überlebt: ${frei.map(e => e.name).join(', ')}!`);
  } else if (spiel.modus === 'fangen') {
    const faenger = liste.find(e => e.lava);
    if (faenger) {
      faenger.dranZeit += dt;
      for (const b of liste) {
        if (b === faenger || (b.id === spiel.letzterFaenger && b.schutzT > 0)) continue;
        if (!beruehrt(faenger, b)) continue;
        lavaSetzen(faenger, false); lavaSetzen(b, true);
        spiel.letzterFaenger = faenger.id; faenger.schutzT = 2.5;
        b.kiT = 0.8;   // kurz verdutzt
        ereignis({ k: 'dran', wer: b.id, von: faenger.id });
        break;
      }
    }
    if (spiel.zeit <= 0) {
      const sieger = [...liste].sort((a, b) => a.dranZeit - b.dranZeit)[0];
      rundeEnde(`🏆 ${sieger.name} war am kürzesten dran (${Math.round(sieger.dranZeit)} s)!`);
    }
  }
}

// Ereignisse: Text + Ton, und online an alle schicken
function ereignis(ev) {
  ereignisZeigen(ev);
  if (netz.aktiv && netz.host) senden_alle({ t: 'ev', ev });
}
function ereignisZeigen(ev) {
  const name = id => escapen((affen.get(id) || { name: '?' }).name);
  const ichId = ich && ich.id;
  if (ev.k === 'zahl') { meldung(String(ev.n), '#fff', 0.9); SFX.piep(); }
  else if (ev.k === 'los') {
    if (Array.isArray(ev.lava)) for (const e of affen.values()) lavaSetzen(e, ev.lava.includes(e.id));
    SFX.los();
    if (spiel.modus === 'parasit') {
      if (ich && ich.lava) { meldung('🦠 DU BIST DER PARASIT!<br><small>Hör genau hin und schleim alle ein!</small>', '#9dff6a', 3); SFX.knurren(); }
      else meldung('🦠 Der Parasit ist los …<br><small>Sei LEISE und versteck dich!</small>', '#9dff6a', 3);
    }
    else if (spiel.modus === 'lava') meldung(ich && ich.lava ? '🔥 DU BIST LAVA!<br><small>Fang alle!</small>' : 'LOS! Weg von der Lava! 🔥', '#ffd166', 2.2);
    else meldung(ich && ich.lava ? '🖐️ DU BIST DRAN!' : 'LOS! 🐒', '#ffd166', 2);
    statistik(s => s.runden++);
  }
  else if (ev.k === 'lava') {
    if (ev.wer === ichId) { meldung('🔥 Du bist jetzt LAVA!', '#ff7a3d', 2); SFX.lava(); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`Erwischt: ${name(ev.wer)}! 🔥`, '#ffb070', 1.4); SFX.gefangen(); statistik(s => s.gefangen++); }
    else SFX.gefangen();
  }
  else if (ev.k === 'schleim') {
    if (ev.wer === ichId) { meldung('🟢 EINGESCHLEIMT!<br><small>Warte, bis dich ein Freund befreit</small>', '#6cff4a', 2.5); SFX.schleim(); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`🦠 ${name(ev.wer)} eingeschleimt!`, '#9dff6a', 1.4); SFX.schleim(); statistik(s => s.gefangen++); }
    else SFX.schleim();
  }
  else if (ev.k === 'befreit') {
    if (ev.wer === ichId) meldung('🎉 Du bist frei!', '#b7f5c5', 1.6);
    else if (ev.von === ichId) meldung(`🦸 Du hast ${name(ev.wer)} befreit!`, '#b7f5c5', 1.6);
    SFX.befreit();
  }
  else if (ev.k === 'sonar') { spiel.sonarZeigen = 2.5; SFX.sonar(); }
  else if (ev.k === 'dran') {
    if (ev.wer === ichId) { meldung('🖐️ DU BIST DRAN!', '#ff7a3d', 1.8); SFX.lava(); }
    else if (ev.von === ichId) { meldung(`Abgeschlagen: ${name(ev.wer)}! 😎`, '#b7f5c5', 1.4); SFX.gefangen(); statistik(s => s.gefangen++); }
    else SFX.gefangen();
  }
  else if (ev.k === 'ende') {
    meldung(escapen(ev.text), '#ffd166', 5); SFX.sieg();
    if ((spiel.modus === 'lava' || spiel.modus === 'parasit') && ich && !ich.lava && !ich.schleim) statistik(s => s.ueberlebt++);
  }
}

// ---------------------------------------------------------------------
//  Anzeige
// ---------------------------------------------------------------------
let meldungT = 0;
function meldung(html, farbe, dauer) {
  const m = $('meldung'); m.innerHTML = html; m.style.color = farbe; m.style.opacity = 1; meldungT = dauer;
}
function hudUpdate(dt) {
  meldungT -= dt; if (meldungT <= 0) $('meldung').style.opacity = 0;
  $('hudModus').textContent = MODUS_NAME[spiel.modus];
  let zeit = '';
  if (spiel.modus !== 'frei') {
    if (spiel.phase === 'warten') zeit = 'Gleich geht\'s los …';
    else if (spiel.phase === 'ende') zeit = 'Neue Runde gleich';
    else { const s = Math.max(0, Math.ceil(spiel.zeit)); zeit = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  }
  $('hudZeit').textContent = zeit;
  const liste = [...affen.values()];
  let info = '';
  if (spiel.modus === 'lava') info = `🐒 ${liste.filter(e => !e.lava).length} frei · 🔥 ${liste.filter(e => e.lava).length} Lava`;
  if (spiel.modus === 'parasit') info = `🐒 ${liste.filter(e => !e.lava && !e.schleim).length} frei · 🟢 ${liste.filter(e => e.schleim).length} eingeschleimt` + (spiel.phase === 'laeuft' ? ` · 📡 Sonar in ${Math.max(0, Math.ceil(spiel.sonarT))} s` : '');
  if (spiel.modus === 'fangen' && ich) info = `Du warst ${Math.round(ich.dranZeit)} s dran`;
  if (ich && spiel.modus === 'parasit' && !ich.lava) info += ` · 👂 ${'▮'.repeat(Math.round(ich.laerm * 5)) || 'leise'}`;
  else if (ich) info += `${info ? ' · ' : ''}💨 ${Math.round(Math.hypot(ich.vel.x, ich.vel.z) * 3.6)} km/h`;
  $('hudInfo').textContent = info;
  $('liste').innerHTML = liste.map(e => `${e.lava ? (spiel.modus === 'parasit' ? '🦠' : '🔥') : e.schleim ? '🟢' : '🐒'} <span style="color:${e.farbe}">●</span> ${escapen(e.name)}${e === ich ? ' (du)' : ''}`).join('<br>');
}
function escapen(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function statistik(f) {
  let s; try { s = JSON.parse(localStorage.getItem('affenfangen-stat')) || {}; } catch (e) { s = {}; }
  s = { runden: 0, ueberlebt: 0, gefangen: 0, erwischt: 0, ...s };
  f(s); try { localStorage.setItem('affenfangen-stat', JSON.stringify(s)); } catch (e) { /* egal */ }
}

// ---------------------------------------------------------------------
//  ⌨️🖱️ Steuerung
// ---------------------------------------------------------------------
const leinwand = renderer.domElement;
let gesperrt = false;
function sperren() { try { const p = leinwand.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ } }
document.addEventListener('pointerlockchange', () => {
  gesperrt = document.pointerLockElement === leinwand;
  if (spiel.laeuft) $('pause').hidden = gesperrt;
  if (!gesperrt) { tasten.clear(); for (const h of hand) h.gedrueckt = false; }
});
addEventListener('mousemove', e => {
  if (!gesperrt) return;
  gier -= e.movementX * 0.0024;
  nick = clamp(nick - e.movementY * 0.0024, -1.55, 1.55);
});
leinwand.addEventListener('mousedown', e => {
  audio();
  if (!gesperrt) { if (spiel.laeuft) sperren(); return; }
  if (e.button === 0) hand[0].gedrueckt = true;
  if (e.button === 2) hand[1].gedrueckt = true;
});
addEventListener('mouseup', e => {
  if (e.button === 0) hand[0].gedrueckt = false;
  if (e.button === 2) hand[1].gedrueckt = false;
});
addEventListener('contextmenu', e => { if (spiel.laeuft) e.preventDefault(); });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  tasten.add(e.code);
  if (e.code === 'KeyQ') hand[0].gedrueckt = true;
  if (e.code === 'KeyE') hand[1].gedrueckt = true;
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => {
  tasten.delete(e.code);
  if (e.code === 'KeyQ') hand[0].gedrueckt = false;
  if (e.code === 'KeyE') hand[1].gedrueckt = false;
});
addEventListener('blur', () => { tasten.clear(); for (const h of hand) h.gedrueckt = false; });

// ---------------------------------------------------------------------
//  Menü
// ---------------------------------------------------------------------
let meineFarbe = FARBEN[0];
try { meineFarbe = localStorage.getItem('affenfangen-farbe') || meineFarbe; $('name').value = localStorage.getItem('affenfangen-name') || ''; } catch (e) { /* egal */ }
for (const f of FARBEN) {
  const s = document.createElement('span'); s.style.background = f; if (f === meineFarbe) s.className = 'an';
  s.onclick = () => { meineFarbe = f; for (const x of $('farben').children) x.className = ''; s.className = 'an'; try { localStorage.setItem('affenfangen-farbe', f); } catch (e) { /* egal */ } };
  $('farben').appendChild(s);
}
function meinName() {
  const n = ($('name').value || '').trim().slice(0, 12) || 'Affe' + Math.floor(rnd(10, 99));
  try { localStorage.setItem('affenfangen-name', n); } catch (e) { /* egal */ }
  return n;
}
function botsAnlegen(anzahl) {
  const namen = [...BOT_NAMEN].sort(() => Math.random() - 0.5);
  for (let i = 0; i < anzahl; i++) neuerAffe('b' + i, namen[i % namen.length] + ' 🤖', FARBEN[(i * 5 + 3) % FARBEN.length], 'bot');
}
function anzeigenImSpiel(an) {
  for (const id of ['hud', 'liste', 'ziel']) $(id).hidden = !an;
  $('titel').hidden = an; $('lobby').hidden = true; $('pause').hidden = true;
  window.affenHandy.imSpiel = an;
  for (const m of [...ichArme, ...ichHaende]) m.visible = an;
}
window.affenHandy = { imSpiel: false };

function offlineStarten() {
  alleEntfernen();
  spiel.modus = $('modus').value; botStufe = +$('stufe').value;
  stimmungSetzen(spiel.modus === 'parasit');
  ich = neuerAffe('ich', meinName(), meineFarbe, 'ich');
  ichArmeFarbe();
  botsAnlegen(+$('bots').value);
  spiel.laeuft = true;
  anzeigenImSpiel(true);
  $('raumcode').hidden = true;
  rundeVorbereiten();
  if (spiel.modus === 'frei') meldung('🌴 Freies Klettern – probier alles aus!', '#b7f5c5', 3);
  sperren(); audio();
}
function zumMenue() {
  netzBeenden();
  spiel.laeuft = false;
  alleEntfernen();
  anzeigenImSpiel(false);
  stimmungSetzen(false);
  $('raumcode').hidden = true; $('lava').style.opacity = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  statusText();
}
function statusText() {
  statistik(s => { $('status').textContent = s.runden ? `📊 ${s.runden} Runden · ${s.ueberlebt}× überlebt · ${s.gefangen} Affen erwischt` : ''; });
}
$('los').onclick = offlineStarten;
$('weiter').onclick = () => { sperren(); $('pause').hidden = true; };
$('menue').onclick = zumMenue;
addEventListener('keydown', e => { if (e.code === 'Escape' && spiel.laeuft && !gesperrt) $('pause').hidden = false; });
statusText();

// ---------------------------------------------------------------------
//  🌐 ONLINE mit Freunden (PeerJS, Raum-Codes). Der Gastgeber rechnet
//  die Regeln + Bots, jeder bewegt seinen eigenen Affen selbst.
// ---------------------------------------------------------------------
const netz = { aktiv: false, host: false, peer: null, conn: null, code: '', gaeste: new Map(), nr: 0, sendeT: 0, gestartet: false };

function ladePeerJS() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, fehler) => {
    const sc = document.createElement('script'); sc.src = PEERJS_URL; sc.onload = ok; sc.onerror = () => fehler(new Error('PeerJS'));
    document.head.appendChild(sc);
  });
}
function neuerCode() { const z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let k = 0; k < 4; k++) c += z[Math.floor(Math.random() * z.length)]; return c; }
function fehlerText(e) {
  if (e && e.type === 'peer-unavailable') return 'Raum nicht gefunden – stimmt der Code?';
  if (e && (e.type === 'network' || e.type === 'server-error')) return 'Keine Verbindung (Internet?)';
  return (e && (e.type || e.message)) || 'unbekannter Fehler';
}
const STUECK = 4000; let teilNr = 0;
function senden(conn, n) {
  try {
    if (!conn || !conn.open) return;
    const text = JSON.stringify(n);
    if (text.length <= STUECK) { conn.send(n); return; }
    const id = ++teilNr, anzahl = Math.ceil(text.length / STUECK);
    for (let k = 0; k < anzahl; k++) conn.send({ t: 'teil', id, k, n: anzahl, s: text.slice(k * STUECK, (k + 1) * STUECK) });
  } catch (e) { /* egal */ }
}
const halbeTeile = new Map();
function teilEmpfangen(d, von, weiter) {
  const key = von + '-' + d.id; let T = halbeTeile.get(key);
  if (!T) { T = { st: [], da: 0 }; halbeTeile.set(key, T); }
  if (typeof d.s !== 'string' || T.st[d.k] !== undefined) return;
  T.st[d.k] = d.s; T.da++;
  if (T.da < d.n) return;
  halbeTeile.delete(key);
  try { weiter(JSON.parse(T.st.join(''))); } catch (e) { /* kaputt */ }
}
function senden_alle(n) { for (const g of netz.gaeste.values()) senden(g.conn, n); }
const zahl = (x, a = -1e4, b = 1e4) => clamp(Number.isFinite(+x) ? +x : 0, a, b);
const farbeOk = f => FARBEN.includes(f) ? f : FARBEN[0];

function lobbyZeigen() {
  $('titel').hidden = true; $('lobby').hidden = false;
  $('lobCode').textContent = netz.code;
  $('lobHost').hidden = !netz.host; $('lobWarten').hidden = netz.host;
}
function lobbyListe(spieler) {
  $('lobListe').innerHTML = '<b>Im Raum:</b><br>' + spieler.map(s => `🐒 <span style="color:${farbeOk(s.f)}">●</span> ${escapen(s.n)}`).join('<br>') +
    (netz.host ? `<br><small>Dazu kommen ${$('bots').value} Bots · ${MODUS_NAME[$('modus').value]}</small>` : '');
}
function spielerListe() {
  // Liste aller Affen für die Gäste
  return [...affen.values()].map(e => ({ id: e.id, n: e.name, f: e.farbe, b: e.art === 'bot' ? 1 : 0 }));
}

// ---------- Gastgeber ----------
async function raumErstellen(versuch = 0) {
  if (netz.peer && versuch === 0) return;
  $('status').textContent = '⏳ Raum wird erstellt …';
  if (!window.Peer) { try { await ladePeerJS(); } catch (e) { $('status').textContent = '❌ Online konnte nicht geladen werden (Internet?)'; return; } }
  const code = neuerCode();
  const peer = new window.Peer(VORSILBE + code);
  netz.peer = peer;
  peer.on('open', () => {
    Object.assign(netz, { aktiv: true, host: true, code, gestartet: false });
    alleEntfernen();
    ich = neuerAffe('h', meinName(), meineFarbe, 'ich');
    lobbyZeigen(); hostLobbyAktualisieren();
  });
  peer.on('connection', conn => {
    conn.on('data', d => { if (d && d.t === 'teil') teilEmpfangen(d, conn.peer, x => hostEmpfangen(conn, x)); else hostEmpfangen(conn, d); });
    conn.on('close', () => gastWeg(conn.peer));
    conn.on('error', () => gastWeg(conn.peer));
  });
  peer.on('disconnected', () => { try { if (netz.peer === peer) peer.reconnect(); } catch (e) { /* egal */ } });
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && versuch < 3) { peer.destroy(); netz.peer = null; raumErstellen(versuch + 1); return; }
    if (!netz.aktiv) { peer.destroy(); netz.peer = null; $('status').textContent = '❌ ' + fehlerText(e); }
  });
}
function hostLobbyAktualisieren() {
  const s = [{ n: ich.name, f: ich.farbe }, ...[...netz.gaeste.values()].map(g => ({ n: g.name, f: g.farbe }))];
  lobbyListe(s);
  senden_alle({ t: 'lobby', s });
}
function hostEmpfangen(conn, d) {
  if (!d || typeof d !== 'object' || !netz.host) return;
  let g = netz.gaeste.get(conn.peer);
  if (d.t === 'hallo') {
    if (g) return;
    if (netz.gaeste.size + 1 >= MAX_SPIELER) { senden(conn, { t: 'voll' }); setTimeout(() => conn.close(), 500); return; }
    g = { conn, id: 'g' + (++netz.nr), name: String(d.n || 'Gast').slice(0, 12), farbe: farbeOk(d.f) };
    netz.gaeste.set(conn.peer, g);
    senden(conn, { t: 'willkommen', id: g.id, code: netz.code, v: VERSION });
    if (netz.gestartet) {
      neuerAffe(g.id, g.name, g.farbe, 'fremd').pos.set(0, 2, 10);
      senden(conn, { t: 'start', m: spiel.modus, liste: spielerListe() });
      senden_alle({ t: 'liste', liste: spielerListe() });
      meldung(`👋 ${escapen(g.name)} ist da!`, '#b7f5c5', 2);
    } else hostLobbyAktualisieren();
    SFX.piep();
    return;
  }
  if (!g) return;
  if (d.t === 'tschuess') { gastWeg(conn.peer); return; }
  if (d.t === 'i' && Array.isArray(d.a)) {
    const e = affen.get(g.id); if (!e) return;
    const a = d.a;
    e.netzPos = new THREE.Vector3(zahl(a[0]), zahl(a[1]), zahl(a[2]));
    e.netzRy = zahl(a[3]);
    e.netzH = [new THREE.Vector3(zahl(a[4]), zahl(a[5]), zahl(a[6])), new THREE.Vector3(zahl(a[7]), zahl(a[8]), zahl(a[9]))];
    e.vel.set(zahl(a[10], -30, 30), zahl(a[11], -30, 30), zahl(a[12], -30, 30));
  }
}
function gastWeg(pid) {
  const g = netz.gaeste.get(pid); if (!g) return;
  netz.gaeste.delete(pid);
  affeEntfernen(g.id);
  if (netz.gestartet) { senden_alle({ t: 'liste', liste: spielerListe() }); meldung(`👋 ${escapen(g.name)} ist gegangen`, '#ccc', 2); }
  else hostLobbyAktualisieren();
}
function hostStarten() {
  spiel.modus = $('modus').value; botStufe = +$('stufe').value;
  stimmungSetzen(spiel.modus === 'parasit');
  for (const g of netz.gaeste.values()) neuerAffe(g.id, g.name, g.farbe, 'fremd');
  botsAnlegen(+$('bots').value);
  netz.gestartet = true;
  senden_alle({ t: 'start', m: spiel.modus, liste: spielerListe() });
  spielAnzeigeOnline();
  rundeVorbereiten();
}
function spielAnzeigeOnline() {
  spiel.laeuft = true; ichArmeFarbe();
  anzeigenImSpiel(true);
  $('raumcode').hidden = false; $('raumcode').textContent = '🌐 Raum: ' + netz.code;
  sperren(); audio();
}
function zustandPaket() {
  const a = [];
  for (const e of affen.values()) a.push([e.id, r2(e.pos.x), r2(e.pos.y), r2(e.pos.z), r2(e.ry),
    r2(e.haende[0].x), r2(e.haende[0].y), r2(e.haende[0].z), r2(e.haende[1].x), r2(e.haende[1].y), r2(e.haende[1].z), e.lava ? 1 : 0, Math.round(e.dranZeit), e.schleim ? 1 : 0, r2(e.laerm)]);
  return { t: 'z', a, m: spiel.modus, ph: spiel.phase, z: r2(spiel.zeit), s: r2(spiel.sonarT) };
}

// ---------- Gast ----------
async function raumBeitreten() {
  const code = ($('codeEin').value || '').trim().toUpperCase();
  if (code.length !== 4) { $('status').textContent = 'Der Code hat 4 Zeichen.'; return; }
  if (netz.peer) return;
  $('status').textContent = '⏳ Verbinde …';
  if (!window.Peer) { try { await ladePeerJS(); } catch (e) { $('status').textContent = '❌ Online konnte nicht geladen werden (Internet?)'; return; } }
  const peer = new window.Peer();
  netz.peer = peer;
  peer.on('open', () => {
    const conn = peer.connect(VORSILBE + code, { reliable: true });
    netz.conn = conn;
    conn.on('open', () => senden(conn, { t: 'hallo', n: meinName(), f: meineFarbe, v: VERSION }));
    conn.on('data', d => { if (d && d.t === 'teil') teilEmpfangen(d, 'host', gastEmpfangen); else gastEmpfangen(d); });
    conn.on('close', () => { if (netz.aktiv) { zumMenue(); $('status').textContent = '😢 Verbindung zum Raum verloren.'; } });
  });
  peer.on('error', e => {
    $('status').textContent = '❌ ' + fehlerText(e);
    if (!netz.aktiv) { peer.destroy(); netz.peer = null; }
  });
}
function gastEmpfangen(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'voll') { $('status').textContent = '😕 Der Raum ist voll.'; netzBeenden(); return; }
  if (d.t === 'willkommen') {
    Object.assign(netz, { aktiv: true, host: false, code: d.code, meineId: d.id });
    if (d.v !== VERSION) $('status').textContent = '⚠️ Der Gastgeber hat eine andere Spiel-Version – lade die Seite neu!';
    lobbyZeigen(); return;
  }
  if (d.t === 'lobby' && Array.isArray(d.s)) { lobbyListe(d.s); return; }
  if (d.t === 'start') {
    alleEntfernen();
    spiel.modus = MODUS_NAME[d.m] ? d.m : 'lava';
    stimmungSetzen(spiel.modus === 'parasit');
    listeAnwenden(d.liste);
    spielAnzeigeOnline();
    return;
  }
  if (d.t === 'liste') { listeAnwenden(d.liste); return; }
  if (d.t === 'spawn' && ich) { const w = Math.random() * Math.PI * 2; ich.pos.set(Math.cos(w) * 10.5, 1, Math.sin(w) * 10.5); ich.vel.set(0, 0, 0); verlauf.length = 0; for (const h of hand) h.fest = false; return; }
  if (d.t === 'ev' && d.ev) { ereignisZeigen(d.ev); return; }
  if (d.t === 'z' && Array.isArray(d.a)) {
    spiel.modus = MODUS_NAME[d.m] ? d.m : spiel.modus; spiel.phase = String(d.ph); spiel.zeit = zahl(d.z); spiel.sonarT = zahl(d.s);
    for (const a of d.a) {
      const e = affen.get(a[0]); if (!e) continue;
      lavaSetzen(e, !!a[11]); e.dranZeit = zahl(a[12]); schleimSetzen(e, !!a[13]); e.laerm = zahl(a[14], 0, 1);
      if (e === ich) continue;
      e.netzPos = new THREE.Vector3(zahl(a[1]), zahl(a[2]), zahl(a[3]));
      e.netzRy = zahl(a[4]);
      e.netzH = [new THREE.Vector3(zahl(a[5]), zahl(a[6]), zahl(a[7])), new THREE.Vector3(zahl(a[8]), zahl(a[9]), zahl(a[10]))];
    }
  }
}
function listeAnwenden(liste) {
  if (!Array.isArray(liste)) return;
  const ids = new Set();
  for (const s of liste) {
    const id = String(s.id); ids.add(id);
    if (affen.has(id)) continue;
    const e = neuerAffe(id, String(s.n).slice(0, 16), farbeOk(s.f), id === netz.meineId ? 'ich' : 'fremd');
    if (id === netz.meineId) { ich = e; e.pos.set(0, 2, 10); }
  }
  for (const id of [...affen.keys()]) if (!ids.has(id)) affeEntfernen(id);
  ichArmeFarbe();
}
function netzBeenden() {
  if (!netz.peer) return;
  try { if (!netz.host && netz.conn) senden(netz.conn, { t: 'tschuess' }); } catch (e) { /* egal */ }
  const p = netz.peer;
  Object.assign(netz, { aktiv: false, host: false, peer: null, conn: null, gestartet: false });
  netz.gaeste.clear();
  setTimeout(() => { try { p.destroy(); } catch (e) { /* egal */ } }, 200);
}
function fremdeGlaetten(dt) {
  const f = 1 - Math.exp(-dt * 14);
  for (const e of affen.values()) {
    if (e.art !== 'fremd' && !(e.art === 'bot' && !netz.host && netz.aktiv)) continue;
    if (!e.netzPos) continue;
    if (e.pos.distanceTo(e.netzPos) > 6) e.pos.copy(e.netzPos); else e.pos.lerp(e.netzPos, f);
    let dw = e.netzRy - e.ry; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); e.ry += dw * f;
    if (e.netzH) for (let i = 0; i < 2; i++) e.haende[i].lerp(e.netzH[i], f);
  }
}
$('erstellen').onclick = () => raumErstellen();
$('beitreten').onclick = () => raumBeitreten();
$('lobStart').onclick = () => hostStarten();
$('lobRaus').onclick = () => { zumMenue(); $('titel').hidden = false; };
addEventListener('beforeunload', () => netzBeenden());

// ---------------------------------------------------------------------
//  👻 Grusel: Herzklopfen, Knurren, Sonar + Lärm-Markierungen
// ---------------------------------------------------------------------
function markerBild(farbe) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = farbe; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.stroke();
  g.fillStyle = farbe; g.beginPath(); g.arc(32, 32, 9, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c);
  return new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true });
}
const MARKER_MAT = { sonar: markerBild('#ff4a4a'), laerm: markerBild('#ffd23f') };
let herzT = 0, knurrT = 5, grilleT = 2;
function gruselUpdate(dt) {
  spiel.sonarZeigen -= dt;
  const ichMonster = ich && istMonster(ich);
  for (const e of affen.values()) {
    if (e === ich) continue;
    let art = null;
    if (spiel.sonarZeigen > 0 && !e.lava) art = 'sonar';
    else if (ichMonster && !e.lava && !e.schleim && e.laerm > 0.25) art = 'laerm';
    if (art && !e.marker) { e.marker = new THREE.Sprite(MARKER_MAT.sonar); e.marker.renderOrder = 999; szene.add(e.marker); }
    if (e.marker) {
      e.marker.visible = !!art;
      if (art) {
        e.marker.material = MARKER_MAT[art];
        e.marker.position.set(e.pos.x, e.pos.y + 0.9, e.pos.z);
        const gr = art === 'laerm' ? 0.4 + e.laerm * 0.8 : 0.7;
        e.marker.scale.set(gr, gr, 1);
      }
    }
  }
  if (!ich || spiel.phase !== 'laeuft') return;
  // Wo ist der nächste Parasit?
  let nah = 1e9;
  for (const e of affen.values()) if (e !== ich && istMonster(e)) nah = Math.min(nah, e.pos.distanceTo(ich.pos));
  if (!ichMonster && !ich.schleim && nah < 15) {
    herzT -= dt;
    if (herzT <= 0) { herzT = 0.35 + nah / 15 * 0.9; SFX.herz(0.15 + (1 - nah / 15) * 0.35); }
    knurrT -= dt;
    if (knurrT <= 0 && nah < 10) { knurrT = rnd(3, 7); SFX.knurren(); }
  }
  grilleT -= dt; if (grilleT <= 0) { grilleT = rnd(1, 4); if (ac) SFX.grille(); }
}

// ---------------------------------------------------------------------
//  🔁 Hauptschleife
// ---------------------------------------------------------------------
let alt = performance.now(), vogelT = 3;
function schleife(jetzt) {
  requestAnimationFrame(schleife);
  const dt = Math.min(0.05, (jetzt - alt) / 1000); alt = jetzt;
  if (spiel.laeuft && ich) {
    ichBewegen(dt);
    const rechner = !netz.aktiv || netz.host;
    if (rechner) {
      // Bots auf Gast-Seite werden nur angezeigt; beim Gastgeber gesteuert
      for (const e of affen.values()) if (e.art === 'bot') botUpdate(e, dt);
    }
    fremdeGlaetten(dt);
    if (rechner) { laermUpdate(dt); regelnUpdate(dt); }
    if (spiel.modus === 'parasit') gruselUpdate(dt);
    for (const e of affen.values()) modellUpdate(e, dt);
    // Online senden (15× pro Sekunde)
    if (netz.aktiv) {
      netz.sendeT -= dt;
      if (netz.sendeT <= 0) {
        netz.sendeT = 1 / 15;
        if (netz.host) senden_alle(zustandPaket());
        else if (netz.conn) senden(netz.conn, { t: 'i', a: [r2(ich.pos.x), r2(ich.pos.y), r2(ich.pos.z), r2(ich.ry), r2(ich.haende[0].x), r2(ich.haende[0].y), r2(ich.haende[0].z), r2(ich.haende[1].x), r2(ich.haende[1].y), r2(ich.haende[1].z), r2(ich.vel.x), r2(ich.vel.y), r2(ich.vel.z)] });
      }
    }
    hudUpdate(dt);
    vogelT -= dt; if (vogelT <= 0) { vogelT = rnd(2, 7); if (ac && spiel.modus !== 'parasit') SFX.vogel(); }
  } else {
    // Menü: Kamera kreist langsam um den großen Baum
    const t = jetzt / 9000;
    kamera.position.set(Math.cos(t) * 22, 9, Math.sin(t) * 22);
    kamera.lookAt(0, 6, 0);
  }
  renderer.render(szene, kamera);
}
anzeigenImSpiel(false);
requestAnimationFrame(schleife);

// Für Tests von außen
window.AFFEN = { spiel, affen, hand, lavaSetzen, get ich() { return ich; }, offlineStarten, KOLL, setzeBlick(g, n) { gier = g; nick = n; } };
