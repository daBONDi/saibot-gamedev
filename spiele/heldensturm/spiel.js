// =====================================================================
//  ⚡ HELDENSTURM – ein Helden-Shooter in 3D (5 gegen 5 mit Bots)
//  Eigene Helden: Bea Blitz, Bruno Bollwerk, Kiki Kraut, Nox Nachtfalke
// =====================================================================
import * as THREE from 'three';

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// =====================================================================
//  KARTE "Sonnenhafen"  (# = Mauer, b = Kiste, B/R = Spawn Blau/Rot)
//  Wir bauen nur die linke Hälfte – die rechte wird gespiegelt.
// =====================================================================
const Z = 4; // so groß ist ein Kästchen in Metern
const HALB = [
  '################',
  '#.......#.......',
  '#..b....#...b...',
  '#....b.....##...',
  '####.....b......',
  '#BB#..##........',
  '#BB.......b..#..',
  '#BB....b.....#..',
  '#BB.....b.......',
  '#BB....b.....#..',
  '#BB.......b..#..',
  '#BB#..##........',
  '####.....b......',
  '#....b.....##...',
  '#..b....#...b...',
  '#.......#.......',
  '################',
];
const KARTE = HALB.map(r => r + [...r.slice(0, 15)].reverse().join('').replace(/B/g, 'R'));
const BREITE = KARTE[0].length, TIEFE = KARTE.length;
const HOEHE = { '#': 5, 'b': 1.2 };
function zelle(cx, cz) { if (cx < 0 || cz < 0 || cx >= BREITE || cz >= TIEFE) return '#'; return KARTE[cz][cx]; }
function zellHoehe(cx, cz) { return HOEHE[zelle(cx, cz)] || 0; }
const zelleVon = p => [Math.floor(p.x / Z), Math.floor(p.z / Z)];
const zellMitte = (cx, cz) => ({ x: cx * Z + Z / 2, z: cz * Z + Z / 2 });
const MITTE = { x: BREITE * Z / 2, z: TIEFE * Z / 2 };

// Alle festen Blöcke (für Schüsse und Sichtlinien)
const BLOECKE = [];
for (let cz = 0; cz < TIEFE; cz++) for (let cx = 0; cx < BREITE; cx++) {
  const h = zellHoehe(cx, cz);
  if (h > 0) BLOECKE.push({ x0: cx * Z, x1: cx * Z + Z, y0: 0, y1: h, z0: cz * Z, z1: cz * Z + Z });
}
const SPAWNS = { blau: [], rot: [] };
for (let cz = 0; cz < TIEFE; cz++) for (let cx = 0; cx < BREITE; cx++) {
  if (zelle(cx, cz) === 'B') SPAWNS.blau.push([cx, cz]);
  if (zelle(cx, cz) === 'R') SPAWNS.rot.push([cx, cz]);
}

// =====================================================================
//  HELDEN
// =====================================================================
const HELDEN = {
  bea: {
    name: 'Bea Blitz', rolle: 'Schaden', symbol: '⚡', farbe: '#ffd23f', hp: 200, tempo: 6.4,
    radius: 0.42, hoehe: 1.5, kopfY: 1.72, kopfR: 0.26, augen: 1.62,
    munition: 30, nachladen: 1.3, feuerrate: 0.09, schaden: 9, streuung: 0.014, reichweite: 70, kopfMal: 2, ultKosten: 1500,
    beschr: 'Schnell und flink! Springt durch die Luft und lässt es blitzen.',
    lmb: 'Blitzgewehr', rmb: { name: 'Blitzkugel', sym: '🔮', cd: 5 }, shift: { name: 'Blitzsprung', sym: '💨', cd: 3 },
    e: { name: 'Haftbombe', sym: '💣', cd: 8 }, q: { name: 'GEWITTER', sym: '🌩️' },
  },
  bruno: {
    name: 'Bruno Bollwerk', rolle: 'Tank', symbol: '🛡️', farbe: '#7fb4d9', hp: 550, tempo: 5.3,
    radius: 0.62, hoehe: 1.85, kopfY: 2.12, kopfR: 0.32, augen: 1.98,
    munition: 6, nachladen: 1.6, feuerrate: 0.75, schaden: 9, kugeln: 10, streuung: 0.075, reichweite: 30, kopfMal: 1.5, ultKosten: 1700,
    beschr: 'Riesig und stark! Beschützt sein Team mit einem Energieschild.',
    lmb: 'Nietkanone', rmb: { name: 'Energieschild', sym: '🛡️', cd: 0 }, shift: { name: 'Ansturm', sym: '🐂', cd: 7 },
    e: { name: 'Brüller', sym: '📢', cd: 10 }, q: { name: 'ERDBEBEN', sym: '🌋' },
  },
  kiki: {
    name: 'Kiki Kraut', rolle: 'Unterstützung', symbol: '🌿', farbe: '#7ed957', hp: 225, tempo: 6.0,
    radius: 0.4, hoehe: 1.45, kopfY: 1.66, kopfR: 0.26, augen: 1.55,
    munition: 20, nachladen: 1.3, feuerrate: 0.35, schaden: 32, reichweite: 60, kopfMal: 1.5, ultKosten: 1500,
    beschr: 'Die Pflanzen-Heilerin! Heilt ihr Team mit einem grünen Strahl.',
    lmb: 'Dornenkugeln', rmb: { name: 'Heilstrahl', sym: '💚', cd: 0 }, shift: { name: 'Blätterhüpfer', sym: '🍃', cd: 6 },
    e: { name: 'Heilblume', sym: '🌸', cd: 12 }, q: { name: 'FRÜHLINGSWELLE', sym: '🌷' },
  },
  nox: {
    name: 'Nox Nachtfalke', rolle: 'Schaden', symbol: '🦉', farbe: '#9b6bff', hp: 200, tempo: 5.9,
    radius: 0.42, hoehe: 1.5, kopfY: 1.72, kopfR: 0.26, augen: 1.62,
    munition: 6, nachladen: 1.7, feuerrate: 1.0, schaden: 80, streuung: 0, reichweite: 150, kopfMal: 2, ultKosten: 1500,
    beschr: 'Der Scharfschütze! Trifft von ganz weit weg – am besten auf den Kopf.',
    lmb: 'Präzisionsgewehr', rmb: { name: 'Zielfernrohr', sym: '🔭', cd: 0 }, shift: { name: 'Schattenschritt', sym: '👻', cd: 10 },
    e: { name: 'Eulenfalle', sym: '🪤', cd: 12 }, q: { name: 'EULENBLICK', sym: '👁️' },
  },
};
const BOT_NAMEN = ['Pixel', 'Brezel', 'Turbo', 'Nudel', 'Wombat', 'Socke', 'Keks', 'Zappel', 'Mampf', 'Wirbel', 'Flummi', 'Gurke'];
const SKILL = [
  { fehler: 0.075, reaktion: 0.8, drehen: 3.0 },  // leicht
  { fehler: 0.045, reaktion: 0.45, drehen: 5.0 }, // mittel
  { fehler: 0.022, reaktion: 0.25, drehen: 8.0 }, // schwer
];
const TEAMFARBE = { blau: 0x3aa0ff, rot: 0xff4b3a };
const TEAMCSS = { blau: '#3aa0ff', rot: '#ff4b3a' };

// =====================================================================
//  TON (alles selbst erzeugt)
// =====================================================================
let ac = null, master = null, rauschBuf = null;
function audioStart() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.45; master.connect(ac.destination);
  rauschBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = rauschBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function ton(f, dauer, typ, laut, f2 = null, verz = 0) {
  if (!ac || laut < 0.003) return;
  const t = ac.currentTime + verz, o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dauer + 0.05);
}
function rausch(dauer, laut, freq, typ = 'bandpass', verz = 0) {
  if (!ac || laut < 0.003) return;
  const t = ac.currentTime + verz, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = rauschBuf; f.type = typ; f.frequency.value = freq;
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dauer + 0.05);
}
// Lautstärke nach Entfernung zum Spieler
function lautVon(pos) {
  if (!ich || !pos) return 1;
  const d = Math.hypot(pos.x - ich.pos.x, pos.z - ich.pos.z);
  return clamp(1 - d / 70, 0.05, 1);
}
const SFX = {
  bea: v => { ton(1200, 0.05, 'square', 0.04 * v, 500); rausch(0.04, 0.06 * v, 4000); },
  bruno: v => { rausch(0.28, 0.4 * v, 700); ton(110, 0.25, 'sawtooth', 0.15 * v, 45); },
  nox: v => { rausch(0.4, 0.35 * v, 1600); ton(260, 0.35, 'sawtooth', 0.15 * v, 50); },
  kiki: v => { ton(480, 0.09, 'triangle', 0.12 * v, 900); },
  treffer: kopf => { ton(kopf ? 1700 : 1150, 0.06, 'square', 0.07); },
  kill: () => { ton(700, 0.1, 'square', 0.1); ton(1050, 0.18, 'square', 0.1, null, 0.08); },
  bumm: v => { ton(90, 0.45, 'sine', 0.5 * v, 30); rausch(0.45, 0.4 * v, 450); },
  faehig: v => { ton(420, 0.16, 'triangle', 0.15 * v, 950); },
  ult: () => { ton(220, 0.6, 'sawtooth', 0.18, 880); ton(330, 0.6, 'square', 0.08, 1320, 0.05); },
  heil: () => { ton(700, 0.25, 'sine', 0.12, 1400); },
  au: () => { ton(180, 0.12, 'sawtooth', 0.12, 90); },
  tot: () => { ton(300, 0.5, 'triangle', 0.2, 80); },
  laden: () => { ton(500, 0.05, 'square', 0.05); ton(800, 0.05, 'square', 0.05, null, 0.25); },
  blitz: v => { rausch(0.5, 0.5 * v, 2500, 'highpass'); ton(60, 0.5, 'sawtooth', 0.2 * v, 30); },
  punkt: () => { ton(523, 0.15, 'square', 0.1); ton(784, 0.3, 'square', 0.1, null, 0.12); },
};

// =====================================================================
//  3D-GRUNDGERÜST
// =====================================================================
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;
  document.body.prepend(renderer.domElement);
} catch (e) {
  renderer = null;
  console.warn('Kein WebGL:', e && e.message);
}
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe6ff, 70, 230);
const kamera = new THREE.PerspectiveCamera(78, innerWidth / innerHeight, 0.05, 600);
kamera.rotation.order = 'YXZ';
scene.add(kamera);
// Waffe in der Hand (eigene kleine Szene, damit sie nie in Wänden steckt)
const vmScene = new THREE.Scene();
const vmKamera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.01, 10);
vmScene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
const vmLicht = new THREE.DirectionalLight(0xffffff, 1.4); vmLicht.position.set(1, 2, 1); vmScene.add(vmLicht);
addEventListener('resize', () => {
  kamera.aspect = vmKamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix(); vmKamera.updateProjectionMatrix();
  if (renderer) renderer.setSize(innerWidth, innerHeight);
});

function leinwandTextur(w, h, mal, wdh = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  let g = null; try { g = c.getContext('2d'); } catch (e) { g = null; }
  if (g) mal(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (wdh) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(wdh[0], wdh[1]); }
  return t;
}
const toon = (farbe, extra = {}) => new THREE.MeshToonMaterial(Object.assign({ color: farbe }, extra));

// ---------- Licht & Himmel ----------
scene.add(new THREE.HemisphereLight(0xcfe8ff, 0xf3d9b0, 1.15));
const sonne = new THREE.DirectionalLight(0xfff0d6, 1.9);
sonne.position.set(MITTE.x + 40, 70, MITTE.z + 30);
sonne.target.position.set(MITTE.x, 0, MITTE.z);
sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -75, right: 75, top: 50, bottom: -50, near: 10, far: 200 });
sonne.shadow.bias = -0.0005;
scene.add(sonne, sonne.target);
{
  const himmelMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { oben: { value: new THREE.Color(0x5aa8ff) }, unten: { value: new THREE.Color(0xdff0ff) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 oben; uniform vec3 unten; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6, 0.0, 1.0); gl_FragColor = vec4(mix(unten, oben, h), 1.0); }',
  });
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), himmelMat);
  himmel.position.set(MITTE.x, 0, MITTE.z);
  scene.add(himmel);
  // Wolken
  const wolkenMat = toon(0xffffff);
  for (let i = 0; i < 14; i++) {
    const w = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const k = new THREE.Mesh(new THREE.SphereGeometry(rnd(5, 9), 10, 8), wolkenMat);
      k.position.set(j * 7 - 10, rnd(-1, 2), rnd(-3, 3)); w.add(k);
    }
    const a = rnd(0, Math.PI * 2), r = rnd(150, 260);
    w.position.set(MITTE.x + Math.cos(a) * r, rnd(55, 90), MITTE.z + Math.sin(a) * r);
    w.rotation.y = rnd(0, 3);
    scene.add(w);
  }
}

// ---------- Boden ----------
{
  const bodenTex = leinwandTextur(256, 256, (g, w, h) => {
    g.fillStyle = '#e9dcc4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.fillStyle = ['#e2d2b6', '#ecdfc8', '#dfcfb2'][(x * 3 + y) % 3];
      g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    }
    g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
  }, [BREITE * Z / 8, TIEFE * Z / 8]);
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(BREITE * Z, TIEFE * Z), toon(0xffffff, { map: bodenTex }));
  boden.rotation.x = -Math.PI / 2; boden.position.set(MITTE.x, 0, MITTE.z); boden.receiveShadow = true;
  scene.add(boden);
  // Gras und Wasser außen herum
  const aussen = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), toon(0x8fcf6a));
  aussen.rotation.x = -Math.PI / 2; aussen.position.set(MITTE.x, -0.05, MITTE.z); scene.add(aussen);
  const meer = new THREE.Mesh(new THREE.PlaneGeometry(900, 300), toon(0x3fa6d8));
  meer.rotation.x = -Math.PI / 2; meer.position.set(MITTE.x, -0.02, MITTE.z - 230); scene.add(meer);
}

// ---------- Mauern & Kisten ----------
{
  const waende = [], kisten = [];
  for (let cz = 0; cz < TIEFE; cz++) for (let cx = 0; cx < BREITE; cx++) {
    const c = zelle(cx, cz);
    if (c === '#') waende.push([cx, cz]); else if (c === 'b') kisten.push([cx, cz]);
  }
  const m = new THREE.Matrix4();
  const wandMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(Z, 5, Z), toon(0xffffff), waende.length);
  const dachMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(Z + 0.3, 0.4, Z + 0.3), toon(0xffffff), waende.length);
  const palette = [0xf4e1c1, 0xf2cfa8, 0xe9d3b8, 0xf6dcc8];
  const dachFarben = [0xd9734a, 0x5aa0c8, 0xe0a63a];
  waende.forEach(([cx, cz], i) => {
    m.makeTranslation(cx * Z + Z / 2, 2.5, cz * Z + Z / 2); wandMesh.setMatrixAt(i, m);
    wandMesh.setColorAt(i, new THREE.Color(palette[(cx * 7 + cz * 3) % 4]));
    m.makeTranslation(cx * Z + Z / 2, 5.2, cz * Z + Z / 2); dachMesh.setMatrixAt(i, m);
    dachMesh.setColorAt(i, new THREE.Color(dachFarben[((cx >> 1) + (cz >> 1)) % 3]));
  });
  wandMesh.castShadow = wandMesh.receiveShadow = true; dachMesh.castShadow = true;
  scene.add(wandMesh, dachMesh);
  const kistenTex = leinwandTextur(128, 128, (g) => {
    g.fillStyle = '#c98a4b'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#b07538'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32 + 14, 128, 4);
    g.strokeStyle = '#7a4a22'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
    g.beginPath(); g.moveTo(8, 8); g.lineTo(120, 120); g.stroke();
  });
  const kisteMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(Z, 1.2, Z), toon(0xffffff, { map: kistenTex }), kisten.length);
  kisten.forEach(([cx, cz], i) => { m.makeTranslation(cx * Z + Z / 2, 0.6, cz * Z + Z / 2); kisteMesh.setMatrixAt(i, m); });
  kisteMesh.castShadow = kisteMesh.receiveShadow = true;
  scene.add(kisteMesh);
  // Spawn-Bereiche leuchten in Teamfarbe
  for (const team of ['blau', 'rot']) {
    for (const [cx, cz] of SPAWNS[team]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(Z, Z), new THREE.MeshBasicMaterial({ color: TEAMFARBE[team], transparent: true, opacity: 0.28 }));
      p.rotation.x = -Math.PI / 2; p.position.set(cx * Z + Z / 2, 0.02, cz * Z + Z / 2); scene.add(p);
    }
  }
  // Häuser rund um die Arena (nur Deko)
  const hausFarben = [0xf7c59f, 0xa8d8ea, 0xf6e7a1, 0xd5b8ff, 0xffb4a2, 0xb5e8b5];
  for (let i = 0; i < 46; i++) {
    const seite = i % 4;
    let x, z;
    if (seite === 0) { x = rnd(-10, BREITE * Z + 10); z = rnd(-26, -10); }
    else if (seite === 1) { x = rnd(-10, BREITE * Z + 10); z = TIEFE * Z + rnd(10, 26); }
    else if (seite === 2) { x = rnd(-28, -10); z = rnd(0, TIEFE * Z); }
    else { x = BREITE * Z + rnd(10, 28); z = rnd(0, TIEFE * Z); }
    const h = rnd(6, 16), b = rnd(6, 10);
    const haus = new THREE.Mesh(new THREE.BoxGeometry(b, h, b), toon(hausFarben[i % 6]));
    haus.position.set(x, h / 2, z); scene.add(haus);
    const dach = new THREE.Mesh(new THREE.ConeGeometry(b * 0.8, 4, 4), toon(dachFarben[i % 3]));
    dach.position.set(x, h + 2, z); dach.rotation.y = Math.PI / 4; scene.add(dach);
  }
}

// ---------- Der Kontrollpunkt ----------
const punktObj = {};
{
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 6, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(MITTE.x, 0.04, MITTE.z); scene.add(ring);
  const flaeche = new THREE.Mesh(new THREE.CircleGeometry(5.6, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 }));
  flaeche.rotation.x = -Math.PI / 2; flaeche.position.set(MITTE.x, 0.03, MITTE.z); scene.add(flaeche);
  const holo = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
  holo.position.set(MITTE.x, 3.2, MITTE.z); scene.add(holo);
  const sockel = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 0.5, 16), toon(0xd8d8e8));
  sockel.position.set(MITTE.x, 0.25, MITTE.z); sockel.castShadow = true; scene.add(sockel);
  Object.assign(punktObj, { ring, flaeche, holo });
}

// =====================================================================
//  SPIEL-ZUSTAND
// =====================================================================
const spiel = {
  zustand: 'titel', helden: [], projektile: [], zonen: [], effekte: [], zeit: 0,
  punkt: { x: MITTE.x, z: MITTE.z, r: 5.8, besitzer: null, einnahme: { blau: 0, rot: 0 }, prozent: { blau: 0, rot: 0 }, offenT: 15 },
  schwierigkeit: 1, pause: false,
};
let ich = null;
let naechsteId = 1;

const auge = a => new THREE.Vector3(a.pos.x, a.pos.y + a.def.augen, a.pos.z);
const brust = a => new THREE.Vector3(a.pos.x, a.pos.y + a.def.hoehe * 0.65, a.pos.z);
function richtung(yaw, pitch) {
  return new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
}
const flachVor = a => ({ x: -Math.sin(a.yaw), z: -Math.cos(a.yaw) });
const imSpawn = a => zelle(...zelleVon(a.pos)) === (a.team === 'blau' ? 'B' : 'R');
const imFeindSpawn = a => zelle(...zelleVon(a.pos)) === (a.team === 'blau' ? 'R' : 'B');

function neuerHeld(heldId, team, istSpieler, name) {
  const a = {
    id: naechsteId++, team, istSpieler, name, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0,
    hp: 1, extra: 0, extraT: 0, lebt: false, respawnT: 0.5, cd: { rmb: 0, shift: 0, e: 0 }, ult: 0,
    munition: 0, ladeT: 0, feuerT: 0, betaeubt: 0, gefangen: 0, unsichtbar: 0, unsterblich: 0, ansturm: 0,
    eulenblick: 0, gewitter: 0, gewitterTick: 0, gleiten: 0, schild: null, heilZiel: null, amBoden: true,
    zoom: false, letzterAngreifer: null, todesT: 0, laufPhase: 0, rueckstoss: 0,
    statistik: { elims: 0, tode: 0, schaden: 0, heilung: 0 },
    ein: { vx: 0, vz: 0, springen: false, feuer: false, rmb: false, shift: false, e: false, q: false, r: false },
    bot: { denkT: rnd(0, 0.3), ziel: null, reaktion: 0, pfad: null, pfadI: 0, pfadT: 0, navZiel: null, platz: null, strafe: rnd(1.5, 3), schildT: 0, steckT: 0, altPos: new THREE.Vector3(), rueckzug: false },
    modell: null, plakette: null, silhouette: null,
  };
  setzeHeld(a, heldId);
  return a;
}
function setzeHeld(a, id) {
  a.held = id; a.def = HELDEN[id];
  a.hp = a.def.hp; a.munition = a.def.munition; a.ladeT = 0; a.cd = { rmb: 0, shift: 0, e: 0 };
  a.ult = 0; a.extra = 0; a.zoom = false; a.heilZiel = null;
  a.schild = id === 'bruno' ? { hp: 900, max: 900, aktiv: false, brechT: 0, ruheT: 0, mesh: null } : null;
  baueModell(a);
  if (a.istSpieler) baueWaffe(id);
}

// =====================================================================
//  FIGUREN BAUEN (alles aus einfachen Formen)
// =====================================================================
function baueModell(a) {
  if (a.modell) { scene.remove(a.modell.gruppe); }
  if (a.silhouette) scene.remove(a.silhouette);
  if (a.schild && a.schild.mesh) scene.remove(a.schild.mesh);
  const id = a.held, tf = TEAMFARBE[a.team];
  const mats = [];
  const M = (f, extra) => { const m = toon(f, Object.assign({ transparent: true }, extra)); mats.push(m); return m; };
  const g = new THREE.Group();
  const s = id === 'bruno' ? 1.25 : id === 'kiki' ? 0.95 : 1;
  const koerper = new THREE.Group(); koerper.scale.setScalar(s); g.add(koerper);
  const haut = M(0xf2c9a0), team = M(tf), dunkel = M(0x2b2f3d), heldF = M(new THREE.Color(a.def.farbe));
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const kug = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
  const zyl = (r1, r2, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 12), mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  // Beine (drehen sich an der Hüfte)
  const bein = x => { const p = new THREE.Group(); p.position.set(x, 0.78, 0); p.add(zyl(0.09, 0.08, 0.7, dunkel, 0, -0.38, 0)); p.add(box(0.16, 0.1, 0.28, team, 0, -0.75, -0.05)); koerper.add(p); return p; };
  const beinL = bein(-0.13), beinR = bein(0.13);
  // Körper
  let rumpf;
  if (id === 'bruno') { rumpf = box(0.75, 0.7, 0.45, heldF, 0, 1.12, 0); koerper.add(box(0.5, 0.35, 0.47, team, 0, 1.2, -0.02)); }
  else if (id === 'kiki') { rumpf = zyl(0.18, 0.34, 0.65, heldF, 0, 1.05, 0); }
  else rumpf = zyl(0.22, 0.2, 0.62, heldF, 0, 1.1, 0);
  koerper.add(rumpf);
  koerper.add(zyl(0.23, 0.23, 0.1, team, 0, 0.86, 0)); // Gürtel
  // Arme
  const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.36, 0); p.add(zyl(0.07, 0.06, 0.55, id === 'bruno' ? heldF : haut, 0, -0.27, 0)); p.add(kug(0.08, dunkel, 0, -0.55, 0)); koerper.add(p); return p; };
  const armL = arm(id === 'bruno' ? -0.48 : -0.3), armR = arm(id === 'bruno' ? 0.48 : 0.3);
  armL.rotation.x = armR.rotation.x = 1.3; // Arme nach vorne (halten die Waffe)
  // Kopf
  const kopf = new THREE.Group(); kopf.position.set(0, 1.62, 0); koerper.add(kopf);
  kopf.add(kug(0.24, haut, 0, 0.05, 0));
  kopf.add(kug(0.06, M(0xffffff), -0.09, 0.09, -0.2)); kopf.add(kug(0.06, M(0xffffff), 0.09, 0.09, -0.2));
  kopf.add(kug(0.03, dunkel, -0.09, 0.09, -0.25)); kopf.add(kug(0.03, dunkel, 0.09, 0.09, -0.25));
  // Waffe
  const waffe = new THREE.Group(); waffe.position.set(0.12, 1.25, -0.45); koerper.add(waffe);
  if (id === 'bea') {
    // gelbe Jacke, Blitz-Antennen, Schutzbrille
    kopf.add(box(0.36, 0.08, 0.1, team, 0, 0.1, -0.2));
    for (const x of [-0.12, 0.12]) { const an = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), heldF); an.position.set(x, 0.38, 0); an.rotation.z = -x * 2; kopf.add(an); }
    kopf.add(kug(0.25, M(0xff8c2a), 0, 0.14, 0.04, 1, 0.6, 1)); // Haare
    waffe.add(box(0.1, 0.12, 0.6, dunkel, 0, 0, 0)); waffe.add(box(0.06, 0.06, 0.2, heldF, 0, 0.06, -0.35));
  } else if (id === 'bruno') {
    kopf.add(kug(0.27, M(0x8a96a8), 0, 0.12, 0, 1, 0.8, 1)); // Helm
    kopf.add(box(0.38, 0.07, 0.08, team, 0, 0.12, -0.24));
    koerper.add(kug(0.2, M(0x8a96a8), -0.5, 1.45, 0)); koerper.add(kug(0.2, M(0x8a96a8), 0.5, 1.45, 0));
    waffe.position.set(0.48, 1.1, -0.4);
    waffe.add(zyl(0.14, 0.14, 0.7, dunkel, 0, 0, 0)); waffe.children[0].rotation.x = Math.PI / 2;
    waffe.add(zyl(0.17, 0.17, 0.12, team, 0, 0, -0.35)); waffe.children[1].rotation.x = Math.PI / 2;
  } else if (id === 'kiki') {
    for (let i = 0; i < 6; i++) { const b = kug(0.14, M(0x4fae3a), Math.cos(i) * 0.17, 0.2 + (i % 2) * 0.05, Math.sin(i) * 0.15, 1.3, 0.5, 0.8); b.rotation.z = i; kopf.add(b); }
    kopf.add(kug(0.07, M(0xff77b7), 0.15, 0.3, -0.05)); kopf.add(kug(0.035, M(0xffe066), 0.15, 0.3, -0.11));
    koerper.add(zyl(0.2, 0.2, 0.08, team, 0, 1.33, 0)); // Schal
    waffe.add(zyl(0.05, 0.05, 0.5, M(0x6b4a2b), 0, 0, 0)); waffe.children[0].rotation.x = Math.PI / 2;
    waffe.add(kug(0.09, M(0x7ed957, { emissive: 0x2a6a10 }), 0, 0, -0.28));
  } else if (id === 'nox') {
    kopf.add(kug(0.28, heldF, 0, 0.08, 0.04, 1, 1, 1.05)); // Kapuze
    for (const x of [-0.14, 0.14]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 4), heldF); o.position.set(x, 0.36, 0); kopf.add(o); }
    kopf.add(kug(0.09, M(0xffd23f, { emissive: 0x664400 }), -0.09, 0.08, -0.22, 1, 1, 0.5));
    kopf.add(kug(0.09, M(0xffd23f, { emissive: 0x664400 }), 0.09, 0.08, -0.22, 1, 1, 0.5));
    kopf.add(box(0.35, 0.06, 0.06, team, 0, -0.06, -0.22));
    const umhang = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), M(0x4b2f8a, { side: THREE.DoubleSide }));
    umhang.position.set(0, 1.05, 0.25); umhang.rotation.x = 0.15; koerper.add(umhang);
    waffe.add(box(0.07, 0.1, 1.1, dunkel, 0, 0, -0.15)); waffe.add(zyl(0.05, 0.05, 0.3, heldF, 0, 0.1, -0.1)); waffe.children[1].rotation.x = Math.PI / 2;
  }
  scene.add(g);
  a.modell = { gruppe: g, koerper, beinL, beinR, armL, armR, kopf, waffe, mats };
  // Namensschild mit Lebensbalken
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const freund = ich && a.team === ich.team;
  const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: !freund, transparent: true }));
  pl.scale.set(1.8, 0.45, 1); pl.renderOrder = 10;
  g.add(pl); pl.position.y = a.def.hoehe * s + 0.65;
  a.plakette = { sprite: pl, canvas: c, tex, letzt: '' };
  // Silhouette (für den Eulenblick – durch Wände sichtbar)
  const sil = new THREE.Mesh(new THREE.CapsuleGeometry(a.def.radius, a.def.hoehe, 4, 8), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.55, depthTest: false }));
  sil.renderOrder = 20; sil.visible = false; scene.add(sil); a.silhouette = sil;
  // Energieschild (nur Bruno)
  if (a.schild) {
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), new THREE.MeshBasicMaterial({ color: tf, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    const rahmen = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(4, 2.6)), new THREE.LineBasicMaterial({ color: tf }));
    sm.add(rahmen); sm.visible = false; scene.add(sm); a.schild.mesh = sm;
  }
}
function zeichnePlakette(a) {
  const p = a.plakette; if (!p) return;
  const key = Math.ceil(a.hp) + '|' + Math.ceil(a.extra) + '|' + a.name;
  if (key === p.letzt) return; p.letzt = key;
  let g = null; try { g = p.canvas.getContext('2d'); } catch (e) { g = null; }
  if (!g) return;
  const freund = ich && a.team === ich.team;
  g.clearRect(0, 0, 256, 64);
  g.font = 'bold italic 24px Segoe UI, sans-serif'; g.textAlign = 'center';
  g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText(a.name, 128, 24);
  g.fillStyle = freund ? '#9fd4ff' : '#ff8a7a'; g.fillText(a.name, 128, 24);
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(28, 36, 200, 16);
  g.fillStyle = freund ? '#3aa0ff' : '#ff4b3a'; g.fillRect(30, 38, 196 * clamp(a.hp / a.def.hp, 0, 1), 12);
  if (a.extra > 0) { g.fillStyle = '#ffd23f'; g.fillRect(30, 38, 196 * clamp(a.extra / a.def.hp, 0, 1), 5); }
  p.tex.needsUpdate = true;
}

// ---------- Waffe in der Hand (erste Person) ----------
let vmWaffe = null;
function baueWaffe(id) {
  if (vmWaffe) vmScene.remove(vmWaffe);
  const g = new THREE.Group();
  const f = new THREE.Color(HELDEN[id].farbe);
  const M = c => new THREE.MeshToonMaterial({ color: c });
  const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); g.add(m); return m; };
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(id === 'bruno' ? 0x8a96a8 : 0xf2c9a0)); hand.position.set(0.02, -0.08, 0.05); g.add(hand);
  if (id === 'bea') {
    box(0.08, 0.1, 0.5, 0x2b2f3d, 0, 0, -0.1); box(0.05, 0.05, 0.25, f, 0, 0.06, -0.3); box(0.04, 0.12, 0.06, 0x2b2f3d, 0, -0.1, 0.02);
    const spule = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 })); spule.position.set(0, 0, -0.38); g.add(spule);
  } else if (id === 'bruno') {
    const rohr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 12), M(0x3a3f50)); rohr.rotation.x = Math.PI / 2; rohr.position.set(0, 0, -0.2); g.add(rohr);
    box(0.24, 0.2, 0.3, 0x8a96a8, 0, -0.02, 0.1); box(0.26, 0.05, 0.05, f, 0, 0.1, 0.05);
  } else if (id === 'kiki') {
    const stab = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 8), M(0x6b4a2b)); stab.rotation.x = Math.PI / 2; stab.position.set(0, 0, -0.15); g.add(stab);
    const knospe = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: 0x9cff70 })); knospe.position.set(0, 0, -0.45); g.add(knospe);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(0xff77b7)); b.scale.set(1, 0.4, 1); b.position.set(Math.cos(i * 1.26) * 0.07, Math.sin(i * 1.26) * 0.07, -0.42); g.add(b); }
  } else {
    box(0.06, 0.09, 0.8, 0x2b2f3d, 0, 0, -0.25); box(0.05, 0.14, 0.05, 0x2b2f3d, 0, -0.1, 0.05);
    const fernrohr = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 10), M(f)); fernrohr.rotation.x = Math.PI / 2; fernrohr.position.set(0, 0.08, -0.15); g.add(fernrohr);
  }
  g.position.set(0.32, -0.3, -0.6);
  vmScene.add(g); vmWaffe = g;
}

// =====================================================================
//  PHYSIK & KOLLISION
// =====================================================================
const SCHWERKRAFT = 22, SPRUNG = 8.2, STUFE = 0.45;
function aufloesen(a) {
  const r = a.def.radius;
  const cx0 = Math.floor((a.pos.x - r) / Z), cx1 = Math.floor((a.pos.x + r) / Z);
  const cz0 = Math.floor((a.pos.z - r) / Z), cz1 = Math.floor((a.pos.z + r) / Z);
  for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) {
    if (zellHoehe(cx, cz) <= a.pos.y + STUFE) continue;
    const x0 = cx * Z, x1 = x0 + Z, z0 = cz * Z, z1 = z0 + Z;
    const nx = clamp(a.pos.x, x0, x1), nz = clamp(a.pos.z, z0, z1);
    const dx = a.pos.x - nx, dz = a.pos.z - nz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); a.pos.x += dx / d * (r - d); a.pos.z += dz / d * (r - d); }
    else {
      const raus = [a.pos.x - x0, x1 - a.pos.x, a.pos.z - z0, z1 - a.pos.z], m = Math.min(...raus);
      if (m === raus[0]) a.pos.x = x0 - r; else if (m === raus[1]) a.pos.x = x1 + r; else if (m === raus[2]) a.pos.z = z0 - r; else a.pos.z = z1 + r;
    }
  }
}
function bodenUnter(a) {
  const r = a.def.radius * 0.7; let h = 0;
  for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) {
    const zh = zellHoehe(Math.floor((a.pos.x + ox) / Z), Math.floor((a.pos.z + oz) / Z));
    if (zh <= a.pos.y + STUFE && zh > h) h = zh;
  }
  return h;
}
function frei(x, z, y, r) {
  const cx0 = Math.floor((x - r) / Z), cx1 = Math.floor((x + r) / Z), cz0 = Math.floor((z - r) / Z), cz1 = Math.floor((z + r) / Z);
  for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) if (zellHoehe(cx, cz) > y + STUFE) return false;
  return true;
}

// ---------- Strahlen (für Schüsse und "kann ich dich sehen?") ----------
function strahlBox(o, d, b) {
  let tmin = 0, tmax = Infinity;
  for (const [oa, da, lo, hi] of [[o.x, d.x, b.x0, b.x1], [o.y, d.y, b.y0, b.y1], [o.z, d.z, b.z0, b.z1]]) {
    if (Math.abs(da) < 1e-9) { if (oa < lo || oa > hi) return null; continue; }
    let t1 = (lo - oa) / da, t2 = (hi - oa) / da;
    if (t1 > t2) [t1, t2] = [t2, t1];
    if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }
  return tmin;
}
function strahlKugel(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - cc;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t >= 0 ? t : (cc < 0 ? 0 : null);
}
function strahlZylinder(o, d, a) {
  const r = a.def.radius * (a.held === 'bruno' ? 1.1 : 1);
  const ox = o.x - a.pos.x, oz = o.z - a.pos.z;
  const A = d.x * d.x + d.z * d.z; if (A < 1e-9) return null;
  const B = 2 * (ox * d.x + oz * d.z), C = ox * ox + oz * oz - r * r, disc = B * B - 4 * A * C;
  if (disc < 0) return null;
  let t = (-B - Math.sqrt(disc)) / (2 * A);
  if (t < 0) t = C < 0 ? 0 : null;
  if (t === null) return null;
  const y = o.y + d.y * t - a.pos.y;
  const s = a.held === 'bruno' ? 1.25 : 1;
  return (y >= 0 && y <= a.def.hoehe * (s > 1 ? 1.15 : 1)) ? t : null;
}
function kopfMitte(a) {
  const s = a.held === 'bruno' ? 1.25 : a.held === 'kiki' ? 0.95 : 1;
  return new THREE.Vector3(a.pos.x, a.pos.y + 1.67 * s, a.pos.z);
}
function strahlWand(o, d, max) {
  let best = max;
  for (const b of BLOECKE) { const t = strahlBox(o, d, b); if (t !== null && t < best) best = t; }
  if (d.y < -1e-6) { const t = -o.y / d.y; if (t >= 0 && t < best) best = t; }
  return best;
}
function sicht(p1, p2) {
  const d = new THREE.Vector3().subVectors(p2, p1), l = d.length(); d.divideScalar(l || 1);
  return strahlWand(p1, d, l) >= l - 0.05;
}
// Was trifft ein Schuss? (Wand, Schild oder Held)
function strahl(o, d, max, team) {
  let best = { art: null, dist: strahlWand(o, d, max) };
  if (best.dist < max) best.art = 'wand';
  for (const h of spiel.helden) {
    if (h.team === team || !h.lebt) continue;
    if (h.schild && h.schild.aktiv) {
      const s = h.schild, n = richtung(h.yaw, 0), mitte = schildMitte(h);
      const dn = d.x * n.x + d.y * n.y + d.z * n.z;
      if (Math.abs(dn) > 1e-6) {
        const t = ((mitte.x - o.x) * n.x + (mitte.y - o.y) * n.y + (mitte.z - o.z) * n.z) / dn;
        if (t > 0 && t < best.dist) {
          const px = o.x + d.x * t - mitte.x, py = o.y + d.y * t - mitte.y, pz = o.z + d.z * t - mitte.z;
          const seit = px * n.z - pz * n.x;
          if (Math.abs(seit) < 2 && Math.abs(py) < 1.3) best = { art: 'schild', dist: t, held: h };
        }
      }
    }
    const tk = strahlKugel(o, d, kopfMitte(h), h.def.kopfR * (h.held === 'bruno' ? 1.2 : 1));
    if (tk !== null && tk < best.dist) { best = { art: 'held', dist: tk, held: h, kopf: true }; continue; }
    const tz = strahlZylinder(o, d, h);
    if (tz !== null && tz < best.dist) best = { art: 'held', dist: tz, held: h, kopf: false };
  }
  best.punkt = new THREE.Vector3().copy(o).addScaledVector(d, best.dist);
  return best;
}
function schildMitte(h) { const v = flachVor(h); return new THREE.Vector3(h.pos.x + v.x * 1.5, h.pos.y + 1.3, h.pos.z + v.z * 1.5); }

// =====================================================================
//  SCHADEN, HEILEN, AUSSCHALTEN
// =====================================================================
function schaden(z, menge, q, kopf = false) {
  if (!z.lebt || menge <= 0 || spiel.zustand !== 'spiel') return;
  const roh = menge;
  if (z.extra > 0) { const ab = Math.min(z.extra, menge); z.extra -= ab; menge -= ab; }
  z.hp -= menge;
  if (z.unsterblich > 0 && z.hp < 1) z.hp = 1;
  if (z.unsichtbar > 0) z.unsichtbar = 0;
  if (q && q !== z) {
    q.statistik.schaden += roh;
    q.ult = Math.min(q.def.ultKosten, q.ult + roh);
    z.letzterAngreifer = q;
    if (!z.istSpieler && z.lebt) { z.bot.ziel = z.bot.ziel || (q.unsichtbar > 0 ? null : q); }
  }
  if (q === ich && z !== ich) { trefferAnzeige(kopf); schadensZahl(z, roh, kopf); }
  if (z === ich) { blitzRot(); SFX.au(); }
  if (z.hp <= 0) ausschalten(z, q);
}
function heilen(z, menge, q) {
  if (!z.lebt || z.hp >= z.def.hp) return;
  const echt = Math.min(menge, z.def.hp - z.hp);
  z.hp += echt;
  if (q) { q.statistik.heilung += echt; q.ult = Math.min(q.def.ultKosten, q.ult + echt); }
}
function ausschalten(z, q) {
  z.lebt = false; z.hp = 0; z.respawnT = 6; z.todesT = 0; z.statistik.tode++;
  z.heilZiel = null; z.ansturm = 0; z.gewitter = 0; z.zoom = false;
  if (z.schild) z.schild.aktiv = false;
  if (q && q !== z) q.statistik.elims++;
  killfeed(q, z);
  if (q === ich && z !== ich) { SFX.kill(); elimMeldung('AUSGESCHALTET: ' + z.name); }
  if (z === ich) { SFX.tot(); zeigeTod(q); }
  for (let i = 0; i < 12; i++) funke(brust(z), TEAMFARBE[z.team], 6);
}
function explosion(pos, r, maxS, minS, q, farbe = 0xffa040) {
  SFX.bumm(lautVon(pos));
  effektKugel(pos, r, farbe, 0.35);
  for (const h of spiel.helden) {
    if (!h.lebt || (h.team === q.team && h !== q)) continue;
    const d = brust(h).distanceTo(pos);
    if (d > r + h.def.radius) continue;
    if (!sicht(pos.clone().setY(pos.y + 0.2), brust(h))) continue;
    const s = maxS - (maxS - minS) * clamp(d / r, 0, 1);
    schaden(h, h === q ? s * 0.3 : s, q);
  }
}

// =====================================================================
//  HANDELN (gilt für Spieler UND Bots)
// =====================================================================
function handeln(a, dt) {
  const d = a.def, e = a.ein;
  for (const k in a.cd) a.cd[k] = Math.max(0, a.cd[k] - dt);
  a.feuerT -= dt; a.betaeubt -= dt; a.gefangen -= dt; a.unsichtbar -= dt; a.unsterblich -= dt; a.eulenblick -= dt; a.gleiten -= dt;
  a.rueckstoss = Math.max(0, a.rueckstoss - dt * 6);
  if (a.extraT > 0) { a.extraT -= dt; if (a.extraT <= 0) a.extra = 0; }
  if (!a.lebt) return;
  a.ult = Math.min(d.ultKosten, a.ult + dt * 4);
  if (imSpawn(a)) heilen(a, 150 * dt, null);
  if (imFeindSpawn(a)) schaden(a, 120 * dt, null);
  const kann = a.betaeubt <= 0;

  // --- Bewegung ---
  let tempo = d.tempo;
  if (a.unsichtbar > 0) tempo *= 1.3;
  if (a.schild && a.schild.aktiv) tempo *= 0.65;
  if (a.zoom) tempo *= 0.55;
  if (a.ansturm > 0) {
    a.ansturm -= dt;
    const v = flachVor(a);
    a.vel.x = v.x * 15; a.vel.z = v.z * 15;
    for (const h of spiel.helden) {
      if (!h.lebt || h.team === a.team) continue;
      if (Math.hypot(h.pos.x - a.pos.x, h.pos.z - a.pos.z) < a.def.radius * 1.25 + h.def.radius + 0.4 && Math.abs(h.pos.y - a.pos.y) < 2) {
        schaden(h, 55, a); h.vel.x += v.x * 14; h.vel.z += v.z * 14; h.vel.y = 6; h.betaeubt = Math.max(h.betaeubt, 0.6);
        a.ansturm = 0; SFX.bumm(lautVon(a.pos)); funkenRegen(brust(h), 0xffffff, 10);
        break;
      }
    }
  } else if (!kann || a.gefangen > 0) {
    a.vel.x *= 0.85; a.vel.z *= 0.85;
  } else {
    const tx = e.vx * tempo, tz = e.vz * tempo, k = Math.min(1, dt * (a.amBoden ? 12 : 2.5));
    a.vel.x += (tx - a.vel.x) * k; a.vel.z += (tz - a.vel.z) * k;
    if (e.springen && a.amBoden) { a.vel.y = SPRUNG; a.amBoden = false; }
  }
  a.vel.y -= SCHWERKRAFT * (a.gleiten > 0 && a.vel.y < 0 ? 0.25 : 1) * dt;
  const vorher = a.pos.clone();
  a.pos.x += a.vel.x * dt; a.pos.z += a.vel.z * dt;
  aufloesen(a);
  if (a.ansturm > 0 && a.pos.distanceTo(vorher) < 15 * dt * 0.4) a.ansturm = 0; // gegen die Wand gerannt
  a.pos.y += a.vel.y * dt;
  const b = bodenUnter(a);
  if (a.pos.y <= b) { a.pos.y = b; a.vel.y = Math.max(0, a.vel.y); a.amBoden = true; } else a.amBoden = false;
  if (a.amBoden && Math.hypot(a.vel.x, a.vel.z) > 0.5) a.laufPhase += dt * Math.hypot(a.vel.x, a.vel.z) * 1.6;

  // --- Schild (Bruno) ---
  if (a.schild) {
    const s = a.schild;
    s.brechT -= dt;
    s.aktiv = kann && e.rmb && s.hp > 0 && s.brechT <= 0 && a.ansturm <= 0;
    if (s.aktiv) s.ruheT = 1.5; else { s.ruheT -= dt; if (s.ruheT <= 0 && s.brechT <= 0) s.hp = Math.min(s.max, s.hp + 110 * dt); }
  }
  // --- Nachladen ---
  if (a.ladeT > 0) { a.ladeT -= dt; if (a.ladeT <= 0) a.munition = d.munition; }
  else if (e.r && a.munition < d.munition) { a.ladeT = d.nachladen; if (a.istSpieler) SFX.laden(); }
  // --- Gewitter (Bea-Ulti läuft) ---
  if (a.gewitter > 0) {
    a.gewitter -= dt; a.gewitterTick -= dt;
    if (a.gewitterTick <= 0) {
      a.gewitterTick = 0.5;
      for (const h of spiel.helden) {
        if (!h.lebt || h.team === a.team || h.unsichtbar > 0) continue;
        if (h.pos.distanceTo(a.pos) < 35 && sicht(auge(a), brust(h))) { schaden(h, 50, a); blitzEffekt(h.pos); SFX.blitz(lautVon(h.pos)); }
      }
    }
  }
  a.zoom = a.held === 'nox' && e.rmb && kann && a.istSpieler;
  if (!kann || a.ansturm > 0) { a.heilZiel = null; return; }

  const dir = richtung(a.yaw, a.pitch);
  // --- Hauptfeuer ---
  const feuerrate = d.feuerrate * (a.eulenblick > 0 ? 0.5 : 1);
  if (e.feuer && a.feuerT <= 0 && a.ladeT <= 0 && !(a.schild && a.schild.aktiv)) {
    if (a.munition <= 0) { a.ladeT = d.nachladen; if (a.istSpieler) SFX.laden(); }
    else {
      a.feuerT = feuerrate; a.munition--; a.unsichtbar = 0; a.rueckstoss = 1;
      const fehler = a.istSpieler ? 0 : SKILL[spiel.schwierigkeit].fehler * (a.held === 'nox' ? 0.5 : 1);
      if (a.held === 'kiki') {
        const dd = streue(dir, fehler);
        neuesProjektil(a, 'dorn', auge(a).addScaledVector(dd, 0.5), dd.multiplyScalar(55), 6, 0.12);
        SFX.kiki(lautVon(a.pos));
      } else {
        const n = d.kugeln || 1;
        for (let i = 0; i < n; i++) {
          const dd = streue(dir, d.streuung + fehler);
          hitscan(a, dd, d.schaden * (a.eulenblick > 0 ? 1.5 : 1), d.reichweite, d.kopfMal);
        }
        SFX[a.held](lautVon(a.pos));
      }
    }
  }
  // --- Zweitfeuer ---
  if (a.held === 'bea' && e.rmb && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd;
    neuesProjektil(a, 'blitzkugel', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(38), 0, 0.3);
    SFX.faehig(lautVon(a.pos));
  }
  if (a.held === 'kiki') heilStrahl(a, e.rmb, dir, dt); else a.heilZiel = null;
  // --- Shift ---
  if (e.shift && a.cd.shift <= 0) {
    a.cd.shift = d.shift.cd; SFX.faehig(lautVon(a.pos));
    if (a.held === 'bea') {
      let mx = e.vx, mz = e.vz; if (Math.hypot(mx, mz) < 0.1) { const v = flachVor(a); mx = v.x; mz = v.z; }
      const l = Math.hypot(mx, mz); mx /= l; mz /= l;
      const start = a.pos.clone();
      for (let s = 0; s < 28; s++) { const nx = a.pos.x + mx * 0.25, nz = a.pos.z + mz * 0.25; if (!frei(nx, nz, a.pos.y, a.def.radius)) break; a.pos.x = nx; a.pos.z = nz; }
      linie(start.setY(start.y + 1), a.pos.clone().setY(a.pos.y + 1), 0xffe066, 0.25);
    } else if (a.held === 'bruno') { a.ansturm = 1.0; if (a.schild) a.schild.aktiv = false; }
    else if (a.held === 'kiki') { a.vel.y = 12.5; a.gleiten = 2.2; a.amBoden = false; funkenRegen(a.pos.clone(), 0x7ed957, 10); }
    else if (a.held === 'nox') { a.unsichtbar = 3.5; }
  }
  // --- E ---
  if (e.e && a.cd.e <= 0) {
    a.cd.e = d.e.cd; SFX.faehig(lautVon(a.pos));
    if (a.held === 'bea') neuesProjektil(a, 'haft', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(18).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT, 0.2);
    else if (a.held === 'bruno') {
      for (const h of spiel.helden) if (h.lebt && h.team === a.team && h.pos.distanceTo(a.pos) < 10) { h.extra = h === a ? 150 : 100; h.extraT = 5; funkenRegen(brust(h), 0xffd23f, 6); }
      if (a.istSpieler || lautVon(a.pos) > 0.3) ton(140, 0.5, 'sawtooth', 0.2 * lautVon(a.pos), 90);
    } else if (a.held === 'kiki') {
      if (a.istSpieler) neuesProjektil(a, 'blume', auge(a).addScaledVector(dir, 0.5), dir.clone().multiplyScalar(14).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT, 0.18);
      else { const z = a.bot.patient && a.bot.patient.lebt ? a.bot.patient.pos : a.pos; neueZone('heil', z.clone().setY(0), a); }
    } else if (a.held === 'nox') {
      const t = strahl(auge(a), dir, 10, a.team);
      const p = t.punkt.clone(); p.y = bodenUnterPunkt(p);
      spiel.zonen = spiel.zonen.filter(z => !(z.art === 'falle' && z.q === a) || (entferneZone(z), false));
      neueZone('falle', p, a);
    }
  }
  // --- ULTI ---
  if (e.q && a.ult >= d.ultKosten) {
    a.ult = 0;
    ultiMeldung(a);
    if (a.held === 'bea') { a.gewitter = 2.6; a.gewitterTick = 0.2; }
    else if (a.held === 'bruno') {
      const v = flachVor(a);
      ringEffekt(a.pos.clone().setY(0.1), 12, 0xffa040);
      SFX.bumm(1); if (a.istSpieler) wackeln = 0.5;
      for (const h of spiel.helden) {
        if (!h.lebt || h.team === a.team) continue;
        const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz);
        if (l < 12 && (dx * v.x + dz * v.z) / (l || 1) > 0.2 && Math.abs(h.pos.y - a.pos.y) < 3) { schaden(h, 80, a); h.betaeubt = 2.2; h.vel.y = 5; }
      }
    } else if (a.held === 'kiki') {
      ringEffekt(a.pos.clone().setY(0.2), 25, 0x7ed957);
      for (const h of spiel.helden) if (h.lebt && h.team === a.team && h.pos.distanceTo(a.pos) < 25) {
        heilen(h, h.def.hp, a); h.unsterblich = 3.5; funkenRegen(brust(h), 0xff77b7, 12);
        if (h === ich) heilBlitz();
      }
    } else if (a.held === 'nox') { a.eulenblick = 7; }
  }
}
function streue(dir, s) {
  if (s <= 0) return dir.clone();
  return new THREE.Vector3(dir.x + rnd(-s, s), dir.y + rnd(-s, s), dir.z + rnd(-s, s)).normalize();
}
function hitscan(a, dir, dmg, reichweite, kopfMal) {
  const o = auge(a), t = strahl(o, dir, reichweite, a.team);
  let s = dmg;
  if (a.held === 'bruno' && t.dist > 10) s *= clamp(1 - (t.dist - 10) / 25, 0.35, 1);
  if (t.art === 'held') schaden(t.held, s * (t.kopf ? kopfMal : 1), a, t.kopf);
  else if (t.art === 'schild') { schildTreffer(t.held, s, a); }
  // Leuchtspur
  const start = a.istSpieler ? waffenSpitze() : o.clone().addScaledVector(richtung(a.yaw + 0.3, a.pitch - 0.2), 0.5);
  const farbe = a.held === 'nox' ? 0xc9a6ff : a.held === 'bea' ? 0xffe066 : 0xffffff;
  linie(start, t.punkt, farbe, a.held === 'nox' ? 0.3 : 0.06);
  if (t.art) funke(t.punkt, t.art === 'held' ? 0xff4040 : 0xffffff, 3);
}
function schildTreffer(h, s, q) {
  const sch = h.schild; sch.hp -= s;
  if (q) q.ult = Math.min(q.def.ultKosten, q.ult + s * 0.5);
  if (q === ich) trefferAnzeige(false);
  if (sch.hp <= 0) { sch.hp = 0; sch.aktiv = false; sch.brechT = 5; funkenRegen(schildMitte(h), TEAMFARBE[h.team], 20); SFX.bumm(lautVon(h.pos)); }
}
function waffenSpitze() {
  const p = new THREE.Vector3(0.32, -0.3, -1.1);
  return p.applyMatrix4(kamera.matrixWorld);
}
function heilStrahl(a, an, dir, dt) {
  if (!an) { a.heilZiel = null; return; }
  const o = auge(a);
  if (!a.istSpieler && a.bot.patient) a.heilZiel = a.bot.patient;
  let z = a.heilZiel;
  if (z && (!z.lebt || z.pos.distanceTo(a.pos) > 18 || !sicht(o, brust(z)))) z = a.heilZiel = null;
  if (!z) {
    let bester = 0.35;
    for (const h of spiel.helden) {
      if (h === a || !h.lebt || h.team !== a.team) continue;
      const v = brust(h).sub(o), l = v.length();
      if (l > 15) continue;
      const w = Math.acos(clamp(v.dot(dir) / l, -1, 1));
      if (w < bester && sicht(o, brust(h))) { bester = w; z = h; }
    }
    a.heilZiel = z;
  }
  if (z) {
    heilen(z, 65 * dt, a);
    if (z === ich && Math.random() < dt * 2) heilBlitz();
  }
}
function bodenUnterPunkt(p) {
  const h = zellHoehe(Math.floor(p.x / Z), Math.floor(p.z / Z));
  return h <= p.y + 0.5 ? h : 0;
}

// =====================================================================
//  GESCHOSSE & ZONEN
// =====================================================================
function neuesProjektil(q, art, pos, vel, g, r) {
  const farben = { dorn: 0x7ed957, blitzkugel: 0xffe066, haft: 0xff8c2a, blume: 0xff77b7 };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: farben[art] }));
  mesh.position.copy(pos); scene.add(mesh);
  spiel.projektile.push({ q, art, pos: pos.clone(), vel, g, r, t: 0, mesh, klebt: null, klebOff: null, liegt: false });
}
function projektileUpdate(dt) {
  for (const p of spiel.projektile) {
    p.t += dt;
    if (p.art === 'haft') {
      if (p.klebt) { p.pos.copy(p.klebt.pos).add(p.klebOff); if (!p.klebt.lebt) p.klebt = null; }
      if (p.t > 1.4) { explosion(p.pos.clone(), 3.2, 115, 40, p.q, 0xff8c2a); p.weg = true; }
      if (p.klebt || p.liegt) { p.mesh.position.copy(p.pos); p.mesh.scale.setScalar(1 + Math.sin(p.t * 30) * 0.3); continue; }
    }
    if (p.t > 4) { p.weg = true; continue; }
    p.vel.y -= p.g * dt;
    const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
    const t = strahl(p.pos, d, schritt + p.r, p.q.team);
    if (t.art) {
      if (p.art === 'dorn') {
        if (t.art === 'held') schaden(t.held, p.q.def.schaden, p.q, t.kopf);
        else if (t.art === 'schild') schildTreffer(t.held, p.q.def.schaden, p.q);
        funke(t.punkt, 0x7ed957, 4); p.weg = true;
      } else if (p.art === 'blitzkugel') {
        if (t.art === 'held') schaden(t.held, 30, p.q);
        if (t.art === 'schild') schildTreffer(t.held, 55, p.q);
        else explosion(t.punkt, 2.4, 40, 15, p.q, 0xffe066);
        p.weg = true;
      } else if (p.art === 'haft') {
        p.pos.copy(t.punkt).addScaledVector(d, -0.1);
        if (t.art === 'held') { p.klebt = t.held; p.klebOff = p.pos.clone().sub(t.held.pos); }
        else p.liegt = true;
      } else if (p.art === 'blume') {
        const pos = t.punkt.clone(); pos.y = bodenUnterPunkt(pos);
        neueZone('heil', pos, p.q); p.weg = true;
      }
    } else p.pos.addScaledVector(d, schritt);
    p.mesh.position.copy(p.pos);
  }
  for (const p of spiel.projektile) if (p.weg) scene.remove(p.mesh);
  spiel.projektile = spiel.projektile.filter(p => !p.weg);
}
function neueZone(art, pos, q) {
  let mesh;
  if (art === 'heil') {
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshBasicMaterial({ color: 0x7ed957, transparent: true, opacity: 0.35, depthWrite: false }));
    k.rotation.x = -Math.PI / 2; mesh.add(k);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff77b7 })); b.scale.set(1, 0.4, 1); b.position.set(Math.cos(i) * 0.4, 0.15, Math.sin(i) * 0.4); mesh.add(b); }
  } else {
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.08, 6, 20), new THREE.MeshBasicMaterial({ color: TEAMFARBE[q.team] }));
    k.rotation.x = -Math.PI / 2; mesh.add(k);
    const auge1 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd23f })); auge1.position.set(-0.2, 0.1, 0); mesh.add(auge1);
    const auge2 = auge1.clone(); auge2.position.x = 0.2; mesh.add(auge2);
  }
  mesh.position.copy(pos).setY(pos.y + 0.05); scene.add(mesh);
  spiel.zonen.push({ art, pos: pos.clone(), q, team: q.team, t: 0, life: art === 'heil' ? 5 : 40, mesh, r: art === 'heil' ? 4 : 1.1 });
}
function entferneZone(z) { scene.remove(z.mesh); }
function zonenUpdate(dt) {
  for (const z of spiel.zonen) {
    z.t += dt;
    if (z.art === 'heil') {
      for (const h of spiel.helden) if (h.lebt && h.team === z.team && Math.hypot(h.pos.x - z.pos.x, h.pos.z - z.pos.z) < z.r && Math.abs(h.pos.y - z.pos.y) < 2.5) heilen(h, 45 * dt, z.q);
      z.mesh.rotation.y += dt;
    } else {
      for (const h of spiel.helden) if (h.lebt && h.team !== z.team && Math.hypot(h.pos.x - z.pos.x, h.pos.z - z.pos.z) < z.r + h.def.radius && Math.abs(h.pos.y - z.pos.y) < 1) {
        h.gefangen = 2; schaden(h, 50, z.q); funkenRegen(z.pos.clone().setY(0.5), TEAMFARBE[z.team], 10); z.t = z.life;
        SFX.bumm(lautVon(z.pos) * 0.5); break;
      }
      // Fallen vom Gegner sind fast unsichtbar
      z.mesh.visible = !ich || z.team === ich.team || Math.hypot(ich.pos.x - z.pos.x, ich.pos.z - z.pos.z) < 6;
    }
    if (z.t >= z.life) { z.weg = true; entferneZone(z); }
  }
  spiel.zonen = spiel.zonen.filter(z => !z.weg);
}

// =====================================================================
//  EFFEKTE
// =====================================================================
function effekt(obj, life, upd) { scene.add(obj); spiel.effekte.push({ obj, t: 0, life, upd }); }
function linie(a, b, farbe, life) {
  const g = new THREE.BufferGeometry().setFromPoints([a, b]);
  const m = new THREE.LineBasicMaterial({ color: farbe, transparent: true });
  effekt(new THREE.Line(g, m), life, (e, k) => { m.opacity = 1 - k; });
}
function funke(pos, farbe, n) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 5, 4), new THREE.MeshBasicMaterial({ color: farbe, transparent: true }));
    m.position.copy(pos); const v = new THREE.Vector3(rnd(-4, 4), rnd(0, 5), rnd(-4, 4));
    effekt(m, 0.35, (e, k, dt) => { m.position.addScaledVector(v, dt); v.y -= 15 * dt; m.material.opacity = 1 - k; });
  }
}
function funkenRegen(pos, farbe, n) { funke(pos, farbe, n); }
function effektKugel(pos, r, farbe, life) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farbe, transparent: true }));
  m.position.copy(pos);
  effekt(m, life, (e, k) => { m.scale.setScalar(r * (0.3 + k)); m.material.opacity = 0.8 * (1 - k); });
}
function ringEffekt(pos, r, farbe) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.copy(pos);
  effekt(m, 0.7, (e, k) => { m.scale.setScalar(r * k + 0.1); m.material.opacity = 1 - k; });
}
function blitzEffekt(pos) {
  const pts = []; let x = pos.x, z = pos.z;
  for (let y = 30; y > pos.y; y -= 3) { pts.push(new THREE.Vector3(x, y, z)); x += rnd(-1, 1); z += rnd(-1, 1); }
  pts.push(new THREE.Vector3(pos.x, pos.y + 1, pos.z));
  const m = new THREE.LineBasicMaterial({ color: 0xfff27a, transparent: true });
  effekt(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m), 0.3, (e, k) => { m.opacity = 1 - k; });
  effektKugel(pos.clone().setY(pos.y + 1), 1.5, 0xfff27a, 0.25);
}
let heilLinien = new Map();
function effekteUpdate(dt) {
  for (const e of spiel.effekte) { e.t += dt; const k = Math.min(1, e.t / e.life); e.upd(e, k, dt); if (e.t >= e.life) { scene.remove(e.obj); e.obj.geometry && e.obj.geometry.dispose(); } }
  spiel.effekte = spiel.effekte.filter(e => e.t < e.life);
  // Heilstrahlen
  for (const a of spiel.helden) {
    let l = heilLinien.get(a);
    if (a.heilZiel && a.lebt) {
      if (!l) { l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x9cff70, transparent: true, opacity: 0.8 })); scene.add(l); heilLinien.set(a, l); }
      const von = a === ich ? waffenSpitze() : auge(a).add(new THREE.Vector3(0, -0.3, 0)), nach = brust(a.heilZiel);
      const mitte = von.clone().add(nach).multiplyScalar(0.5), len = von.distanceTo(nach);
      l.position.copy(mitte); l.scale.set(1 + Math.sin(spiel.zeit * 30) * 0.3, len, 1 + Math.sin(spiel.zeit * 30) * 0.3);
      l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), nach.clone().sub(von).normalize());
      l.visible = true;
    } else if (l) l.visible = false;
  }
}

// =====================================================================
//  BOTS – die künstliche Intelligenz
// =====================================================================
function begehbar(cx, cz, team) {
  const c = zelle(cx, cz);
  if (c === '#' || c === 'b') return false;
  if ((team === 'blau' && c === 'R') || (team === 'rot' && c === 'B')) return false;
  return true;
}
function astar(start, ziel, team) {
  const key = (x, z) => z * BREITE + x;
  if (!begehbar(ziel[0], ziel[1], team)) {
    // nächstes freies Feld suchen
    let best = null, bd = Infinity;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const x = ziel[0] + dx, z = ziel[1] + dz;
      if (begehbar(x, z, team) && dx * dx + dz * dz < bd) { bd = dx * dx + dz * dz; best = [x, z]; }
    }
    if (!best) return null; ziel = best;
  }
  const offen = [{ x: start[0], z: start[1], g: 0, f: 0 }], von = new Map(), gK = new Map([[key(start[0], start[1]), 0]]);
  const zu = new Set();
  while (offen.length) {
    let bi = 0; for (let i = 1; i < offen.length; i++) if (offen[i].f < offen[bi].f) bi = i;
    const n = offen.splice(bi, 1)[0], nk = key(n.x, n.z);
    if (n.x === ziel[0] && n.z === ziel[1]) {
      const pfad = [[n.x, n.z]]; let k = nk;
      while (von.has(k)) { k = von.get(k); pfad.unshift([k % BREITE, Math.floor(k / BREITE)]); }
      return pfad;
    }
    if (zu.has(nk)) continue; zu.add(nk);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const x = n.x + dx, z = n.z + dz;
      if (!begehbar(x, z, team) && !(x === start[0] && z === start[1])) continue;
      if (dx && dz && (!begehbar(n.x + dx, n.z, team) || !begehbar(n.x, n.z + dz, team))) continue;
      const g = n.g + (dx && dz ? 1.414 : 1), k = key(x, z);
      if (g < (gK.has(k) ? gK.get(k) : Infinity)) {
        gK.set(k, g); von.set(k, nk);
        offen.push({ x, z, g, f: g + Math.hypot(ziel[0] - x, ziel[1] - z) });
      }
    }
  }
  return null;
}
function zufallsFeld(bedingung) {
  for (let i = 0; i < 60; i++) {
    const cx = Math.floor(rnd(1, BREITE - 1)), cz = Math.floor(rnd(1, TIEFE - 1));
    if (zelle(cx, cz) === '.' && bedingung(zellMitte(cx, cz))) return zellMitte(cx, cz);
  }
  return { x: MITTE.x, z: MITTE.z };
}
function navZiel(a) {
  const B = a.bot, P = spiel.punkt, seite = a.team === 'blau' ? -1 : 1;
  const verbuendete = spiel.helden.filter(h => h !== a && h.lebt && h.team === a.team);
  const heilerNah = verbuendete.some(h => h.held === 'kiki' && h.pos.distanceTo(a.pos) < 20);
  if (a.hp < a.def.hp * 0.35 && a.held !== 'bruno' && !heilerNah) B.rueckzug = true;
  if (B.rueckzug && (a.hp > a.def.hp * 0.9 || imSpawn(a))) B.rueckzug = a.hp < a.def.hp * 0.9;
  if (B.rueckzug) { const s = SPAWNS[a.team][3] || SPAWNS[a.team][0]; return zellMitte(s[0], s[1]); }
  if (P.offenT > 0) {
    if (!B.platz || B.platzArt !== 'warten') { B.platz = zufallsFeld(p => Math.abs(p.x - (P.x + seite * 14)) < 6); B.platzArt = 'warten'; }
    return B.platz;
  }
  if (a.held === 'nox') {
    if (!B.platz || B.platzArt !== 'sniper') { B.platz = zufallsFeld(p => (p.x - P.x) * seite > 12 && (p.x - P.x) * seite < 26); B.platzArt = 'sniper'; }
    return B.platz;
  }
  if (a.held === 'kiki') {
    const freund = verbuendete.filter(h => h.held !== 'kiki').sort((x, y) => x.pos.distanceTo(P) - y.pos.distanceTo(P))[0];
    if (freund) return { x: freund.pos.x + seite * 3, z: freund.pos.z + rnd(-1, 1) };
  }
  if (!B.platz || B.platzArt !== 'punkt' || Math.hypot(a.pos.x - B.platz.x, a.pos.z - B.platz.z) < 1.2) {
    B.platz = zufallsFeld(p => Math.hypot(p.x - P.x, p.z - P.z) < P.r - 0.5);
    B.platzArt = 'punkt';
  }
  return B.platz;
}
function botDenken(a, dt) {
  const B = a.bot, e = a.ein, d = a.def, S = SKILL[spiel.schwierigkeit];
  Object.assign(e, { vx: 0, vz: 0, springen: false, feuer: false, rmb: false, shift: false, e: false, q: false, r: false });
  if (!a.lebt) { B.pfad = null; return; }
  B.denkT -= dt; B.pfadT -= dt; B.reaktion -= dt; B.schildT -= dt;
  if (B.denkT <= 0) {
    B.denkT = rnd(0.18, 0.3);
    // Gegner suchen
    let best = Infinity, ziel = null;
    for (const h of spiel.helden) {
      if (h.team === a.team || !h.lebt || h.unsichtbar > 0) continue;
      const dd = h.pos.distanceTo(a.pos);
      if (dd < Math.min(60, d.reichweite * 1.3) && dd < best && sicht(auge(a), brust(h))) { best = dd; ziel = h; }
    }
    if (ziel !== B.ziel) { if (ziel && !B.ziel) B.reaktion = S.reaktion * rnd(0.7, 1.3); B.ziel = ziel; B.aufKopf = a.held === 'nox' && Math.random() < 0.35; }
    // Kiki sucht Verletzte
    if (a.held === 'kiki') {
      let schlimm = 0.97; B.patient = null;
      for (const h of spiel.helden) {
        if (h === a || !h.lebt || h.team !== a.team) continue;
        const q = h.hp / h.def.hp;
        if (q < schlimm && h.pos.distanceTo(a.pos) < 15 && sicht(auge(a), brust(h))) { schlimm = q; B.patient = h; }
      }
    }
    const nz = navZiel(a);
    if (!B.navZiel || Math.hypot(nz.x - B.navZiel.x, nz.z - B.navZiel.z) > 2 || B.pfadT <= 0) {
      B.navZiel = nz; B.pfad = astar(zelleVon(a.pos), zelleVon(nz), a.team); B.pfadI = 1; B.pfadT = 1.5;
    }
    // Festgesteckt?
    if (a.pos.distanceTo(B.altPos) < 0.3 && B.pfad && B.pfadI < B.pfad.length) { B.steckT += 0.25; if (B.steckT > 1) { e.springen = true; B.pfadT = 0; B.steckT = 0; } } else B.steckT = 0;
    B.altPos.copy(a.pos);
  }
  // Laufen
  let mx = 0, mz = 0;
  if (B.pfad && B.pfadI < B.pfad.length) {
    const wp = B.pfadI === B.pfad.length - 1 ? B.navZiel : zellMitte(...B.pfad[B.pfadI]);
    const dx = wp.x - a.pos.x, dz = wp.z - a.pos.z, l = Math.hypot(dx, dz);
    if (l < (B.pfadI === B.pfad.length - 1 ? 0.6 : 1.2)) B.pfadI++;
    else { mx = dx / l; mz = dz / l; }
  }
  const ziel = B.ziel && B.ziel.lebt ? B.ziel : null;
  if (ziel) {
    const dx = ziel.pos.x - a.pos.x, dz = ziel.pos.z - a.pos.z, l = Math.hypot(dx, dz) || 1;
    const s = Math.sin(spiel.zeit * B.strafe + a.id * 1.7);
    if (a.held === 'nox' && l > 12) { mx *= 0.2; mz *= 0.2; }
    mx += -dz / l * s * 0.8; mz += dx / l * s * 0.8;
    if (a.held === 'bruno' && l > 6) { mx += dx / l * 0.5; mz += dz / l * 0.5; }
    if (Math.random() < dt * 0.35) e.springen = true;
  }
  const ml = Math.hypot(mx, mz); if (ml > 0.01) { e.vx = mx / Math.max(1, ml); e.vz = mz / Math.max(1, ml); }
  // Zielen
  let zielPunkt = null, heilModus = false;
  if (a.held === 'kiki' && B.patient && B.patient.lebt && (!ziel || B.patient.hp / B.patient.def.hp < 0.75)) { zielPunkt = brust(B.patient); heilModus = true; }
  else if (ziel) zielPunkt = B.aufKopf ? kopfMitte(ziel) : brust(ziel);
  if (zielPunkt) {
    const o = auge(a), v = zielPunkt.clone().sub(o);
    const wunschYaw = Math.atan2(-v.x, -v.z), wunschPitch = Math.atan2(v.y, Math.hypot(v.x, v.z));
    let dy = wunschYaw - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    const dreh = S.drehen * dt;
    a.yaw += clamp(dy, -dreh, dreh); a.pitch += clamp(wunschPitch - a.pitch, -dreh, dreh);
    const fehler = Math.abs(dy) + Math.abs(wunschPitch - a.pitch);
    if (heilModus) { if (fehler < 0.4) e.rmb = true; }
    else if (B.reaktion <= 0) {
      const dist = v.length();
      if (a.held === 'nox') { if (fehler < 0.05 && Math.random() < dt * 2.5) e.feuer = true; }
      else if (a.held === 'bruno') { if (fehler < 0.2 && dist < 20) e.feuer = true; }
      else if (fehler < 0.15) e.feuer = true;
      // Fähigkeiten
      if (a.held === 'bea') {
        if (dist < 25 && Math.random() < dt * 0.3) e.rmb = true;
        if (dist < 14 && Math.random() < dt * 0.25) e.e = true;
        if (dist < 18 && Math.random() < dt * 0.3) { e.shift = true; const s = Math.random() < 0.5 ? 1 : -1; e.vx = -v.z / dist * s; e.vz = v.x / dist * s; }
      } else if (a.held === 'bruno') {
        if (B.schildT <= 0 && a.hp < d.hp * 0.85 && a.schild.hp > 250 && Math.random() < dt * 0.8) B.schildT = rnd(1.5, 3);
        if (dist < 9 && Math.random() < dt * 0.4) e.shift = true;
        if (a.hp < d.hp * 0.6 && Math.random() < dt * 0.5) e.e = true;
      } else if (a.held === 'kiki') {
        if (a.hp < d.hp * 0.45 && Math.random() < dt * 0.5) e.shift = true;
      } else if (a.held === 'nox') {
        if (a.hp < d.hp * 0.5 && Math.random() < dt * 0.6) e.shift = true;
      }
      // Ulti
      if (a.ult >= d.ultKosten && Math.random() < dt * 0.7) {
        const feindeNah = spiel.helden.filter(h => h.lebt && h.team !== a.team && h.pos.distanceTo(a.pos) < (a.held === 'bruno' ? 10 : 30)).length;
        if (a.held === 'nox' || feindeNah >= 2 || (a.held === 'bea' && feindeNah >= 1 && Math.random() < 0.3)) e.q = true;
      }
    }
  } else {
    // in Laufrichtung schauen
    if (ml > 0.1) {
      const wunschYaw = Math.atan2(-mx, -mz);
      let dy = wunschYaw - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      a.yaw += clamp(dy, -4 * dt, 4 * dt);
    }
    a.pitch *= 0.95;
    if (a.munition < d.munition * 0.5) e.r = true;
  }
  if (a.held === 'bruno' && B.schildT > 0 && ziel) e.rmb = true;
  if (a.held === 'kiki') {
    if (B.patient && B.patient.lebt && B.patient.hp < B.patient.def.hp * 0.55 && a.cd.e <= 0 && Math.random() < dt) e.e = true;
    if (a.ult >= d.ultKosten) {
      const verletzt = spiel.helden.filter(h => h.lebt && h.team === a.team && h.hp < h.def.hp * 0.5 && h.pos.distanceTo(a.pos) < 25).length;
      if (verletzt >= 2) e.q = true;
    }
  }
  if (a.held === 'nox' && a.cd.e <= 0 && !ziel && spiel.punkt.offenT <= 0 && Math.random() < dt * 0.2) { a.pitch = -0.5; e.e = true; }
  if (a.munition === 0) e.r = true;
}

// Helden stoßen sich gegenseitig weg (damit niemand ineinander steht)
function auseinander() {
  const hs = spiel.helden.filter(h => h.lebt);
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
    const a = hs[i], b = hs[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = a.def.radius + b.def.radius;
    if (d < min && d > 1e-4 && Math.abs(a.pos.y - b.pos.y) < 1.5) {
      const p = (min - d) / 2; a.pos.x -= dx / d * p; a.pos.z -= dz / d * p; b.pos.x += dx / d * p; b.pos.z += dz / d * p;
    }
  }
}

// =====================================================================
//  SPIELER-STEUERUNG
// =====================================================================
const tasten = {}, neu = {};
const maus = { links: false, rechts: false };
let empfindlichkeit = 0.0022, wackeln = 0;
addEventListener('keydown', e => {
  if (!tasten[e.code]) neu[e.code] = true;
  tasten[e.code] = true;
  if (['Tab', 'Space'].includes(e.code) && spiel.zustand === 'spiel') e.preventDefault();
  audioStart();
});
addEventListener('keyup', e => { tasten[e.code] = false; });
addEventListener('mousedown', e => {
  audioStart();
  if (spiel.zustand !== 'spiel' || !gesperrt()) return;
  if (e.button === 0) maus.links = true;
  if (e.button === 2) maus.rechts = true;
});
addEventListener('mouseup', e => { if (e.button === 0) maus.links = false; if (e.button === 2) maus.rechts = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  if (spiel.zustand !== 'spiel' || !gesperrt() || !ich) return;
  const s = empfindlichkeit * (ich.zoom ? 0.35 : 1);
  ich.yaw -= e.movementX * s;
  ich.pitch = clamp(ich.pitch - e.movementY * s, -1.5, 1.5);
});
const gesperrt = () => document.pointerLockElement === (renderer && renderer.domElement);
function sperren() { if (renderer) { try { const p = renderer.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ } } }
document.addEventListener('pointerlockchange', () => {
  if (!gesperrt() && spiel.zustand === 'spiel' && !$('heldwahl').classList.contains('sichtbar-wahl')) {
    spiel.pause = true; $('pause').classList.remove('versteckt');
    maus.links = maus.rechts = false;
  }
});

function spielerSteuerung() {
  const a = ich, e = a.ein;
  let f = 0, s = 0;
  if (tasten.KeyW) f += 1; if (tasten.KeyS) f -= 1; if (tasten.KeyD) s += 1; if (tasten.KeyA) s -= 1;
  const v = flachVor(a);
  let vx = v.x * f - v.z * s, vz = v.z * f + v.x * s; const l = Math.hypot(vx, vz);
  if (l > 0) { vx /= l; vz /= l; }
  Object.assign(e, {
    vx, vz, springen: !!tasten.Space, feuer: maus.links, rmb: maus.rechts,
    shift: !!neu.ShiftLeft || !!neu.ShiftRight, e: !!neu.KeyE, q: !!neu.KeyQ, r: !!neu.KeyR,
  });
}

// =====================================================================
//  KONTROLLPUNKT
// =====================================================================
let letzteMeldungBesitzer = null;
function punktUpdate(dt) {
  const P = spiel.punkt;
  if (P.offenT > 0) {
    const vorher = Math.ceil(P.offenT);
    P.offenT -= dt;
    if (P.offenT <= 0) { meldung('DER PUNKT IST OFFEN!', '#ffb13b'); SFX.punkt(); }
    else if (Math.ceil(P.offenT) !== vorher && P.offenT < 5.5) meldung(String(Math.ceil(P.offenT)), '#fff');
    return;
  }
  const n = { blau: 0, rot: 0 };
  for (const h of spiel.helden) if (h.lebt && Math.hypot(h.pos.x - P.x, h.pos.z - P.z) < P.r && h.pos.y < 3) n[h.team]++;
  P.umkaempft = n.blau > 0 && n.rot > 0;
  if (!P.umkaempft) {
    for (const t of ['blau', 'rot']) {
      const anderer = t === 'blau' ? 'rot' : 'blau';
      if (n[t] > 0 && P.besitzer !== t) {
        P.einnahme[t] += dt / 8 * (1 + 0.4 * (Math.min(n[t], 3) - 1));
        P.einnahme[anderer] = 0;
        if (P.einnahme[t] >= 1) {
          P.besitzer = t; P.einnahme = { blau: 0, rot: 0 }; SFX.punkt();
          meldung(ich && t === ich.team ? 'WIR HABEN DEN PUNKT!' : 'DIE GEGNER HABEN DEN PUNKT!', TEAMCSS[t]);
        }
      } else if (n[t] === 0) P.einnahme[t] = Math.max(0, P.einnahme[t] - dt / 16);
    }
  }
  if (P.besitzer) {
    const t = P.besitzer, anderer = t === 'blau' ? 'rot' : 'blau';
    P.prozent[t] = Math.min(n[anderer] > 0 ? 99 : 100, P.prozent[t] + dt * 100 / 90);
    if (P.prozent[t] >= 100) spielEnde(t);
  }
}

// =====================================================================
//  ANZEIGEN (HUD)
// =====================================================================
let meldungT = 0;
function meldung(text, farbe = '#fff') { const m = $('meldung'); m.textContent = text; m.style.color = farbe; m.style.opacity = 1; meldungT = 2; }
let elimT = 0;
function elimMeldung(t) { $('elimMeldung').textContent = t; elimT = 2; }
function ultiMeldung(a) {
  SFX.ult();
  const freund = ich && a.team === ich.team;
  const text = a.def.q.sym + ' ' + a.def.q.name + '!';
  if (a === ich) meldung(text, '#ffb13b');
  else if (!freund && a.pos.distanceTo(ich.pos) < 30) meldung('ACHTUNG: ' + a.name + ' – ' + text, '#ff7a6a');
}
let trefferT = 0;
function trefferAnzeige(kopf) { const t = $('treffer'); t.style.opacity = 1; t.classList.toggle('kopf', kopf); trefferT = 0.12; SFX.treffer(kopf); }
function blitzRot() { $('rotblitz').style.opacity = 1; setTimeout(() => { $('rotblitz').style.opacity = 0; }, 120); }
function heilBlitz() { $('heilblitz').style.opacity = 1; setTimeout(() => { $('heilblitz').style.opacity = 0; }, 200); }
const zahlen = [];
function schadensZahl(z, menge, kopf) {
  const el = document.createElement('span'); el.textContent = Math.round(menge); if (kopf) el.className = 'kopf';
  $('zahlen').appendChild(el);
  zahlen.push({ el, pos: kopfMitte(z).add(new THREE.Vector3(rnd(-0.3, 0.3), 0.3, rnd(-0.3, 0.3))), t: 0 });
}
function killfeed(q, z) {
  const el = document.createElement('div');
  el.className = 'kill' + ((q === ich || z === ich) ? ' meins' : '');
  const name = a => `<span class="${a.team}">${a.def.symbol} ${a.name}</span>`;
  el.innerHTML = q && q !== z ? `${name(q)} ➜ ${name(z)}` : `💀 ${name(z)}`;
  $('killfeed').prepend(el);
  setTimeout(() => el.remove(), 6000);
  while ($('killfeed').children.length > 6) $('killfeed').lastChild.remove();
}
function zeigeTod(q) {
  $('tod').classList.remove('versteckt');
  $('todText').textContent = q && q !== ich ? `Ausgeschaltet von ${q.name} (${q.def.name})` : 'Ausgeschaltet!';
}
function baueFaehigkeitenAnzeige() {
  const d = ich.def;
  const f = [['Rechts', d.rmb], ['Shift', d.shift], ['E', d.e]];
  $('faehigkeiten').innerHTML = f.map(([t, x], i) =>
    `<div class="faeh"><div class="t">${t}</div><div class="sym">${x.sym}</div><div class="n">${x.name}</div><div class="cd" id="cd${i}" style="display:none"></div></div>`).join('');
  $('heldName').textContent = d.symbol + ' ' + d.name;
}
function hudUpdate(dt) {
  if (!ich) return;
  const d = ich.def;
  $('hpText').innerHTML = `${Math.ceil(ich.hp + ich.extra)} <small>/ ${d.hp}</small>`;
  $('hpFuell').style.width = (100 * ich.hp / d.hp) + '%';
  $('hpFuell').style.background = ich.hp < d.hp * 0.3 ? '#ff5a4a' : '#fff';
  $('hpExtra').style.width = (100 * Math.min(1, ich.extra / d.hp)) + '%';
  const cds = [ich.held === 'bruno' ? (ich.schild.brechT > 0 ? ich.schild.brechT : 0) : ich.cd.rmb, ich.cd.shift, ich.cd.e];
  cds.forEach((c, i) => { const el = $('cd' + i); if (!el) return; el.style.display = c > 0 ? 'flex' : 'none'; el.textContent = Math.ceil(c); });
  const u = ich.ult / d.ultKosten;
  $('ultiRing').style.strokeDashoffset = 276.5 * (1 - u);
  $('ultiText').textContent = u >= 1 ? d.q.sym : Math.floor(u * 100) + '%';
  $('ulti').classList.toggle('bereit', u >= 1);
  $('munition').innerHTML = ich.held === 'bruno' && ich.schild
    ? `${ich.ladeT > 0 ? '⟳' : ich.munition} <small>/ ${d.munition} · 🛡️ ${Math.ceil(ich.schild.hp)}</small>`
    : `${ich.ladeT > 0 ? '⟳' : ich.munition} <small>/ ${d.munition}</small>`;
  // Punkt
  const P = spiel.punkt;
  $('pBlau').textContent = Math.floor(P.prozent.blau) + '%';
  $('pRot').textContent = Math.floor(P.prozent.rot) + '%';
  const pk = $('punktkreis');
  pk.style.borderColor = P.besitzer ? TEAMCSS[P.besitzer] : '#fff';
  pk.style.background = P.besitzer ? TEAMCSS[P.besitzer] + '88' : 'rgba(0,0,0,.4)';
  $('punktText').textContent = P.offenT > 0 ? '🔒' : P.umkaempft ? '⚔️' : 'A';
  const ein = Math.max(P.einnahme.blau, P.einnahme.rot);
  $('einnahmeFuell').style.width = (ein * 100) + '%';
  $('einnahmeFuell').style.background = P.einnahme.blau >= P.einnahme.rot ? TEAMCSS.blau : TEAMCSS.rot;
  $('punktInfo').textContent = P.offenT > 0 ? `Punkt öffnet in ${Math.ceil(P.offenT)} s` : P.umkaempft ? 'UMKÄMPFT!' : ein > 0 ? 'Wird eingenommen …' : '';
  // Meldungen
  if (meldungT > 0) { meldungT -= dt; if (meldungT <= 0) $('meldung').style.opacity = 0; }
  if (elimT > 0) { elimT -= dt; if (elimT <= 0) $('elimMeldung').textContent = ''; }
  if (trefferT > 0) { trefferT -= dt; if (trefferT <= 0) $('treffer').style.opacity = 0; }
  // Tod
  if (!ich.lebt) $('todZeit').textContent = `Zurück in ${Math.ceil(Math.max(0, ich.respawnT))} …`;
  // Zielfernrohr
  $('zielfernrohr').style.display = ich.zoom ? 'block' : 'none';
  $('fadenkreuz').style.display = ich.zoom ? 'none' : 'block';
  // Schadenszahlen
  for (const z of zahlen) {
    z.t += dt; z.pos.y += dt * 0.8;
    const p = z.pos.clone().project(kamera);
    if (p.z > 1 || z.t > 0.8) { z.el.style.display = 'none'; }
    else { z.el.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; z.el.style.top = ((1 - p.y) / 2 * innerHeight) + 'px'; z.el.style.opacity = 1 - z.t / 0.8; }
  }
  for (let i = zahlen.length - 1; i >= 0; i--) if (zahlen[i].t > 0.8) { zahlen[i].el.remove(); zahlen.splice(i, 1); }
  // Tabelle
  const tab = $('tabelle');
  if (tasten.Tab) {
    tab.classList.remove('versteckt');
    const zeile = h => `<tr class="${h.team}${h === ich ? ' ich' : ''}"><td>${h.def.symbol}</td><td>${h.name}</td><td>${h.statistik.elims}</td><td>${h.statistik.tode}</td><td>${Math.round(h.statistik.schaden)}</td><td>${Math.round(h.statistik.heilung)}</td></tr>`;
    tab.innerHTML = '<table><tr><th></th><th>Name</th><th>Elims</th><th>Tode</th><th>Schaden</th><th>Heilung</th></tr>'
      + spiel.helden.filter(h => h.team === 'blau').map(zeile).join('') + '<tr><td colspan=6>&nbsp;</td></tr>'
      + spiel.helden.filter(h => h.team === 'rot').map(zeile).join('') + '</table>';
  } else tab.classList.add('versteckt');
}

// =====================================================================
//  FIGUREN BEWEGEN (Animation)
// =====================================================================
function modelleUpdate(dt) {
  const xray = ich && ich.eulenblick > 0;
  for (const a of spiel.helden) {
    const m = a.modell; if (!m) continue;
    m.gruppe.visible = a !== ich && (a.lebt || a.todesT < 2.5);
    a.silhouette.visible = xray && a.lebt && a.team !== ich.team;
    if (a.silhouette.visible) a.silhouette.position.set(a.pos.x, a.pos.y + a.def.hoehe / 2 + a.def.radius, a.pos.z);
    if (a.schild && a.schild.mesh) {
      const sm = a.schild.mesh;
      sm.visible = a.lebt && a.schild.aktiv;
      if (sm.visible) { sm.position.copy(schildMitte(a)); sm.rotation.set(0, a.yaw, 0); sm.material.opacity = 0.2 + 0.25 * a.schild.hp / a.schild.max; }
    }
    if (!m.gruppe.visible) continue;
    m.gruppe.position.copy(a.pos);
    m.gruppe.rotation.y = a.yaw;
    if (!a.lebt) { a.todesT += dt; m.koerper.rotation.x = Math.min(Math.PI / 2, a.todesT * 4); m.plakette = null; a.plakette.sprite.visible = false; continue; }
    m.koerper.rotation.x = 0; a.plakette.sprite.visible = true;
    const sw = Math.sin(a.laufPhase) * Math.min(1, Math.hypot(a.vel.x, a.vel.z) / 3) * 0.8;
    m.beinL.rotation.x = a.amBoden ? sw : -0.5; m.beinR.rotation.x = a.amBoden ? -sw : 0.3;
    m.armL.rotation.x = m.armR.rotation.x = 1.3 + a.pitch * 0.8 - a.rueckstoss * 0.3;
    m.kopf.rotation.x = a.pitch * 0.5;
    m.waffe.rotation.x = a.pitch * 0.8;
    // betäubt: Sternchen-Wackeln
    m.koerper.rotation.z = a.betaeubt > 0 ? Math.sin(spiel.zeit * 12) * 0.15 : 0;
    // unsichtbar
    const sichtbar = a.unsichtbar > 0 ? (a.team === ich.team ? 0.35 : 0.06) : 1;
    for (const mat of m.mats) mat.opacity = sichtbar;
    a.plakette.sprite.visible = a.unsichtbar <= 0 || a.team === ich.team;
    zeichnePlakette(a);
  }
}
function kameraUpdate(dt) {
  if (!ich) return;
  if (ich.lebt) {
    kamera.position.copy(auge(ich));
    kamera.rotation.set(ich.pitch, ich.yaw, 0);
  } else {
    // Zuschauen: von oben auf die eigene Figur
    const p = ich.pos.clone().add(new THREE.Vector3(0, 6, 0));
    kamera.position.lerp(p.add(new THREE.Vector3(Math.sin(ich.yaw) * 6, 0, Math.cos(ich.yaw) * 6)), dt * 3);
    kamera.lookAt(ich.pos);
  }
  if (wackeln > 0) { wackeln -= dt; kamera.position.x += rnd(-0.1, 0.1) * wackeln * 4; kamera.position.y += rnd(-0.1, 0.1) * wackeln * 4; }
  const zielFov = ich.zoom ? 28 : 78;
  if (Math.abs(kamera.fov - zielFov) > 0.1) { kamera.fov += (zielFov - kamera.fov) * Math.min(1, dt * 14); kamera.updateProjectionMatrix(); }
  kamera.updateMatrixWorld();
  if (vmWaffe) {
    const lauf = Math.hypot(ich.vel.x, ich.vel.z) > 1 && ich.amBoden ? 1 : 0;
    vmWaffe.visible = ich.lebt && !ich.zoom;
    vmWaffe.position.set(0.32 + Math.sin(ich.laufPhase) * 0.015 * lauf, -0.3 + Math.abs(Math.cos(ich.laufPhase)) * 0.015 * lauf - (ich.ladeT > 0 ? 0.15 : 0), -0.6 + ich.rueckstoss * 0.08);
    vmWaffe.rotation.x = ich.rueckstoss * 0.15 + (ich.ladeT > 0 ? -0.5 : 0);
  }
}

// =====================================================================
//  SPIEL STARTEN / ENDE
// =====================================================================
function spawnen(a) {
  const s = SPAWNS[a.team][Math.floor(rnd(0, SPAWNS[a.team].length))];
  const m = zellMitte(s[0], s[1]);
  a.pos.set(m.x + rnd(-1, 1), 0, m.z + rnd(-1, 1)); a.vel.set(0, 0, 0);
  a.yaw = a.team === 'blau' ? -Math.PI / 2 : Math.PI / 2; a.pitch = 0;
  a.hp = a.def.hp; a.lebt = true; a.munition = a.def.munition; a.ladeT = 0; a.extra = 0;
  a.betaeubt = a.gefangen = a.unsichtbar = a.unsterblich = 0; a.todesT = 0;
  a.bot.pfad = null; a.bot.platz = null; a.bot.rueckzug = false; a.bot.ziel = null;
  if (a.schild) { a.schild.hp = a.schild.max; a.schild.brechT = 0; }
  if (a === ich) $('tod').classList.add('versteckt');
}
function neuesSpiel(heldId) {
  for (const h of spiel.helden) { if (h.modell) scene.remove(h.modell.gruppe); if (h.silhouette) scene.remove(h.silhouette); if (h.schild && h.schild.mesh) scene.remove(h.schild.mesh); }
  for (const p of spiel.projektile) scene.remove(p.mesh);
  for (const z of spiel.zonen) scene.remove(z.mesh);
  for (const e of spiel.effekte) scene.remove(e.obj);
  for (const l of heilLinien.values()) scene.remove(l);
  heilLinien = new Map();
  Object.assign(spiel, { helden: [], projektile: [], zonen: [], effekte: [], zeit: 0, pause: false });
  spiel.punkt = { x: MITTE.x, z: MITTE.z, r: 5.8, besitzer: null, einnahme: { blau: 0, rot: 0 }, prozent: { blau: 0, rot: 0 }, offenT: 15, umkaempft: false };
  const namen = [...BOT_NAMEN].sort(() => Math.random() - 0.5);
  ich = null;
  ich = neuerHeld(heldId, 'blau', true, 'Du');
  spiel.helden.push(ich);
  const blau = ['bruno', 'kiki', 'bea', 'nox', 'kiki'];
  blau.splice(blau.indexOf(heldId), 1);
  for (const h of blau) spiel.helden.push(neuerHeld(h, 'blau', false, namen.pop()));
  for (const h of ['bruno', 'kiki', 'bea', 'nox', 'bea']) spiel.helden.push(neuerHeld(h, 'rot', false, namen.pop()));
  for (const h of spiel.helden) { baueModell(h); spawnen(h); }
  baueFaehigkeitenAnzeige();
  $('killfeed').innerHTML = '';
  spiel.zustand = 'spiel';
  $('hud').classList.remove('versteckt');
  meldung('Erobert den Punkt in der Mitte!', '#ffb13b');
}
function spielEnde(sieger) {
  spiel.zustand = 'ende';
  if (document.exitPointerLock && gesperrt()) document.exitPointerLock();
  const gewonnen = sieger === ich.team;
  $('endeText').textContent = gewonnen ? '🏆 SIEG! 🏆' : '💥 NIEDERLAGE';
  $('endeText').style.color = gewonnen ? '#ffb13b' : '#ff7a6a';
  const s = ich.statistik;
  const bester = [...spiel.helden].sort((a, b) => (b.statistik.elims * 100 + b.statistik.schaden + b.statistik.heilung) - (a.statistik.elims * 100 + a.statistik.schaden + a.statistik.heilung))[0];
  $('endeStats').innerHTML = `Du hast als <b>${ich.def.symbol} ${ich.def.name}</b> gespielt:<br>
    🎯 ${s.elims} Ausschaltungen · 💀 ${s.tode} Tode<br>💥 ${Math.round(s.schaden)} Schaden · 💚 ${Math.round(s.heilung)} Heilung<br><br>
    ⭐ Bester Spieler: <b style="color:${TEAMCSS[bester.team]}">${bester.name}</b> (${bester.def.name})`;
  $('ende').classList.remove('versteckt');
  $('hud').classList.add('versteckt');
  $('tod').classList.add('versteckt');
}

// =====================================================================
//  MENÜS
// =====================================================================
function zeigeHeldwahl() {
  $('karten').innerHTML = Object.entries(HELDEN).map(([id, h]) => `
    <div class="karte" data-id="${id}">
      <div class="symbol" style="background:${h.farbe}33">${h.symbol}</div>
      <div class="rolle">${h.rolle} · ${h.hp} HP</div>
      <h3>${h.name}</h3>
      <div class="beschr">${h.beschr}</div>
      <ul>
        <li><b>Links</b> ${h.lmb}</li>
        <li><b>Rechts</b> ${h.rmb.name}</li>
        <li><b>Shift</b> ${h.shift.name}</li>
        <li><b>E</b> ${h.e.name}</li>
        <li><b>Q</b> ${h.q.sym} ${h.q.name}</li>
      </ul>
    </div>`).join('');
  for (const k of document.querySelectorAll('.karte')) k.onclick = () => heldGewaehlt(k.dataset.id);
  $('heldwahl').classList.remove('versteckt');
  $('heldwahl').classList.add('sichtbar-wahl');
}
function heldGewaehlt(id) {
  audioStart();
  $('heldwahl').classList.add('versteckt');
  $('heldwahl').classList.remove('sichtbar-wahl');
  if (spiel.zustand === 'spiel' && ich) {
    if (id !== ich.held) { setzeHeld(ich, id); baueFaehigkeitenAnzeige(); if (ich.lebt) { ich.hp = ich.def.hp; } }
    spiel.pause = false;
  } else neuesSpiel(id);
  sperren();
}
$('spielen').onclick = () => { spiel.schwierigkeit = +$('schwierigkeit').value; $('titel').classList.add('versteckt'); zeigeHeldwahl(); };
$('weiter').onclick = () => { $('pause').classList.add('versteckt'); spiel.pause = false; sperren(); };
$('zumMenue').onclick = () => { $('pause').classList.add('versteckt'); zumMenue(); };
$('nochmal').onclick = () => { $('ende').classList.add('versteckt'); spiel.zustand = 'wahl'; zeigeHeldwahl(); };
$('menue').onclick = () => { $('ende').classList.add('versteckt'); zumMenue(); };
if (renderer) renderer.domElement.addEventListener('click', () => { if (spiel.zustand === 'spiel' && !gesperrt() && $('heldwahl').classList.contains('versteckt')) { $('pause').classList.add('versteckt'); spiel.pause = false; sperren(); } });
function zumMenue() {
  spiel.zustand = 'titel'; spiel.pause = false;
  $('hud').classList.add('versteckt'); $('tod').classList.add('versteckt');
  $('titel').classList.remove('versteckt');
}

// =====================================================================
//  HAUPTSCHLEIFE
// =====================================================================
function update(dt) {
  spiel.zeit += dt;
  if (spiel.zustand === 'spiel' && !spiel.pause) {
    // Held wechseln (nur im Spawn oder wenn ausgeschaltet)
    if (neu.KeyH && (!ich.lebt || imSpawn(ich))) {
      spiel.pause = true; maus.links = maus.rechts = false;
      if (document.exitPointerLock && gesperrt()) { $('heldwahl').classList.add('sichtbar-wahl'); document.exitPointerLock(); }
      zeigeHeldwahl();
    } else if (neu.KeyH) meldung('Held wechseln geht nur im Spawn!', '#fff');
    if (ich.lebt) spielerSteuerung();
    for (const a of spiel.helden) if (!a.istSpieler) botDenken(a, dt);
    for (const a of spiel.helden) {
      handeln(a, dt);
      if (!a.lebt) { a.respawnT -= dt; if (a.respawnT <= 0) spawnen(a); }
    }
    auseinander();
    projektileUpdate(dt);
    zonenUpdate(dt);
    punktUpdate(dt);
  }
  // Punkt-Animation
  const P = spiel.punkt;
  const pf = P.besitzer ? TEAMFARBE[P.besitzer] : 0xffffff;
  punktObj.ring.material.color.setHex(P.offenT > 0 ? 0x999999 : pf);
  punktObj.flaeche.material.color.setHex(pf);
  punktObj.holo.material.color.setHex(pf);
  punktObj.holo.rotation.y += dt * 1.5; punktObj.holo.position.y = 3.2 + Math.sin(spiel.zeit * 2) * 0.25;
  effekteUpdate(dt);
  if (spiel.zustand === 'spiel' || spiel.zustand === 'ende') { modelleUpdate(dt); kameraUpdate(dt); hudUpdate(dt); }
  else {
    // Menü: Kamera kreist über der Arena
    kamera.position.set(MITTE.x + Math.cos(spiel.zeit * 0.1) * 45, 28, MITTE.z + Math.sin(spiel.zeit * 0.1) * 35);
    kamera.lookAt(MITTE.x, 0, MITTE.z);
    if (vmWaffe) vmWaffe.visible = false;
  }
  for (const k in neu) delete neu[k];
}
function rendern() {
  if (!renderer) return;
  renderer.clear();
  renderer.render(scene, kamera);
  if (spiel.zustand === 'spiel' && vmWaffe && vmWaffe.visible) { renderer.clearDepth(); renderer.render(vmScene, vmKamera); }
}
let letzte = performance.now();
function schleife(t) {
  const dt = Math.min(0.05, (t - letzte) / 1000); letzte = t;
  update(dt); rendern();
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);

// Für den automatischen Test
window.HS = { spiel, HELDEN, get ich() { return ich; }, neuesSpiel, update, tasten, maus, neu };
