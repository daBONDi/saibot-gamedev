// =====================================================================
//  🗺️ KARTEN für Heldensturm
//  # = Mauer/Haus   b = Deckung (Kisten, Stümpfe ...)   h = hohe Plattform
//  B = Spawn Blau (R = Spawn Rot entsteht beim Spiegeln)
//  Wir bauen nur die linke Hälfte – die rechte wird gespiegelt.
// =====================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const wahl = arr => arr[Math.floor(Math.random() * arr.length)];
function hash(x, z) { let h = (x * 374761393 + z * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
const toon = (c, x = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c }, x));
const leucht = (c, i = 1) => new THREE.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: i });

export const KARTEN = [
  {
    id: 'hafen', name: 'Sonnenhafen', symbol: '⛵', text: 'Bunte Häuser am Meer – mit Fähnchen und Leuchtturm',
    halb: [
      '################',
      '#.......#.......',
      '#..bh...#...b...',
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
      '#..bh...#...b...',
      '#.......#.......',
      '################',
    ],
    wand: (cx, cz) => 5 + Math.floor(hash(cx, cz) * 3) * 1.5,
    licht: { himmelOben: 0x4f9cf0, himmelUnten: 0xffe3c4, nebel: 0xf0dcc6, nah: 90, fern: 280, sonne: 0xffe2b5, sonneI: 2.1, hemiHimmel: 0xcfe8ff, hemiBoden: 0xf3d9b0, hemiI: 1.05, sonnePos: [40, 60, 30] },
  },
  {
    id: 'frost', name: 'Frostgipfel', symbol: '❄️', text: 'Eine Forschungsstation im ewigen Schnee',
    halb: [
      '################',
      '#......#........',
      '#.b....#..b.....',
      '#...........###.',
      '###..b..##......',
      '#BB#....#....b..',
      '#BB..bh....b....',
      '#BB.......#.....',
      '#BB...b...#.....',
      '#BB.......#.....',
      '#BB..bh....b....',
      '#BB#....#....b..',
      '###..b..##......',
      '#...........###.',
      '#.b....#..b.....',
      '#......#........',
      '################',
    ],
    wand: (cx, cz) => 5 + Math.floor(hash(cx, cz) * 2) * 1.5,
    licht: { himmelOben: 0x29508f, himmelUnten: 0xc4dcf2, nebel: 0xcfe0f0, nah: 55, fern: 220, sonne: 0xe4ecff, sonneI: 1.5, hemiHimmel: 0xdde9ff, hemiBoden: 0xa8bad0, hemiI: 1.35, sonnePos: [-30, 45, 40] },
  },
  {
    id: 'pilz', name: 'Pilzwald', symbol: '🍄', text: 'Ein verzauberter Wald voller leuchtender Riesenpilze',
    halb: [
      '################',
      '#.....#.........',
      '#..bh.#....b....',
      '#.........#.....',
      '##..##...b#..b..',
      '#BB#............',
      '#BB....#..b.....',
      '#BB..b.#.....b..',
      '#BB.....#.......',
      '#BB..b.#.....b..',
      '#BB....#..b.....',
      '#BB#............',
      '##..##...b#..b..',
      '#.........#.....',
      '#..bh.#....b....',
      '#.....#.........',
      '################',
    ],
    wand: (cx, cz) => 5 + Math.floor(hash(cx, cz) * 3),
    licht: { himmelOben: 0x352866, himmelUnten: 0xff9f70, nebel: 0x8c6b9c, nah: 45, fern: 175, sonne: 0xffb47a, sonneI: 1.35, hemiHimmel: 0xbfa6ff, hemiBoden: 0x4d6e3c, hemiI: 1.2, sonnePos: [50, 30, -20] },
  },
  {
    id: 'neon', name: 'Neonstadt', symbol: '🌃', text: 'Eine Großstadt bei Nacht – Leuchtschilder und fliegende Autos',
    halb: [
      '################',
      '#.....##........',
      '#.b...##...b....',
      '#..........#..b.',
      '##..b...b..#....',
      '#BB#............',
      '#BB...##....h...',
      '#BB...##.b......',
      '#BB.............',
      '#BB...##.b......',
      '#BB...##....h...',
      '#BB#............',
      '##..b...b..#....',
      '#..........#..b.',
      '#.b...##...b....',
      '#.....##........',
      '################',
    ],
    wand: (cx, cz) => 6 + Math.floor(hash(cx, cz) * 4) * 1.5,
    licht: { himmelOben: 0x070720, himmelUnten: 0x5a2a7a, nebel: 0x2a1a4a, nah: 50, fern: 190, sonne: 0xa8b8ff, sonneI: 1.25, hemiHimmel: 0x9a8aff, hemiBoden: 0x40305a, hemiI: 1.45, sonnePos: [-40, 55, -30] },
  },
];

export function raster(k) { return k.halb.map(r => r + [...r.slice(0, 15)].reverse().join('').replace(/B/g, 'R')); }
export function hoehen(k, R) {
  return R.map((zeile, cz) => [...zeile].map((c, cx) =>
    c === '#' ? k.wand(Math.min(cx, zeile.length - 1 - cx), cz) : c === 'b' ? 1.2 : c === 'h' ? 2.4 : 0));
}

// ---------- Texturen malen ----------
function tex(w, h, mal, wdh) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  let g = null; try { g = c.getContext('2d'); } catch (e) { g = null; }
  if (g) mal(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (wdh) t.repeat.set(wdh[0], wdh[1]);
  return t;
}
function sprenkel(g, w, h, n, farben, gr = [1, 3]) {
  for (let i = 0; i < n; i++) { g.fillStyle = farben[i % farben.length]; const s = rnd(gr[0], gr[1]); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
}
function rundRechteck(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function fassadeHafen(farbe, laden) {
  return tex(256, 160, (g, w, h) => {
    g.fillStyle = farbe; g.fillRect(0, 0, w, h);
    sprenkel(g, w, h, 500, ['rgba(255,255,255,0.12)', 'rgba(0,0,0,0.05)'], [1, 4]);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, h - 10, w, 10);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, h - 12, w, 3);
    for (const x of [44, 148]) {
      g.fillStyle = laden; g.fillRect(x - 20, 26, 18, 88); g.fillRect(x + 66, 26, 18, 88);
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2;
      for (let y = 32; y < 112; y += 8) { g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 4, y); g.moveTo(x + 68, y); g.lineTo(x + 82, y); g.stroke(); }
      g.fillStyle = '#fffaf0'; g.fillRect(x - 3, 22, 70, 96);
      const gl = g.createLinearGradient(0, 26, 0, 112); gl.addColorStop(0, '#9fd3f2'); gl.addColorStop(1, '#3f6f9a');
      g.fillStyle = gl; g.fillRect(x + 2, 27, 60, 86);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x + 6, 30); g.lineTo(x + 26, 30); g.lineTo(x + 6, 60); g.fill();
      g.fillStyle = '#fffaf0'; g.fillRect(x + 30, 27, 4, 86); g.fillRect(x + 2, 66, 60, 4);
      g.fillStyle = '#fffaf0'; g.fillRect(x - 8, 116, 80, 6);
      g.fillStyle = '#8a5a32'; g.fillRect(x - 4, 122, 72, 14);
      for (let i = 0; i < 9; i++) { g.fillStyle = ['#e8473f', '#ff8fb8', '#fff', '#ffd23f'][i % 4]; g.beginPath(); g.arc(x + 2 + i * 8, 120 - (i % 2) * 3, 4.5, 0, 7); g.fill(); }
      g.fillStyle = '#4f9a3a'; for (let i = 0; i < 9; i++) g.fillRect(x + i * 8, 124, 5, 3);
    }
  });
}
function containerTex(farbe, nummer) {
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = farbe; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 11, 0, 4, h); }
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 14, w, 14); g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
    sprenkel(g, w, h, 300, ['rgba(120,60,20,0.25)', 'rgba(0,0,0,0.15)'], [1, 5]);
    g.font = 'bold 34px monospace'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillText(nummer, 30, 150);
    g.fillStyle = '#ffd23f'; for (let i = 0; i < 6; i++) { g.save(); g.translate(30 + i * 30, 200); g.rotate(0.6); g.fillRect(0, 0, 10, 26); g.restore(); }
    g.fillStyle = '#fff'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 6, 10 + Math.sin(x * 0.2) * 5 + 6);
  });
}
function felsTex(grund, moos) {
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = grund; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rnd(0, w), y = rnd(0, h), r = rnd(10, 28);
      g.fillStyle = `rgba(${rnd(0, 40) | 0},${rnd(0, 30) | 0},${rnd(0, 30) | 0},${rnd(0.1, 0.25)})`;
      g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(0, 3), 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2; g.stroke();
    }
    sprenkel(g, w, h, 600, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.1)'], [1, 3]);
    if (moos) {
      g.fillStyle = moos;
      for (let x = 0; x < w; x += 4) { const t = 26 + Math.sin(x * 0.07) * 12 + Math.sin(x * 0.31) * 6; g.fillRect(x, 0, 4, t); }
      for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(rnd(0, w), rnd(40, h), rnd(6, 16), rnd(4, 9), 0, 0, 7); g.fill(); }
    }
  });
}

// ---------- Mauern aus vielen Flächen zu wenigen Meshes zusammenbauen ----------
function baueWaende(gr, R, H, Z, o) {
  const W = R[0].length, T = R.length;
  const seiten = o.varianten.map(() => []), dach = [], rand = [];
  const offen = (x, z) => x >= 0 && z >= 0 && x < W && z < T && R[z][x] !== '#';
  for (let cz = 0; cz < T; cz++) for (let cx = 0; cx < W; cx++) {
    if (R[cz][cx] !== '#') continue;
    const h = H[cz][cx], v = o.waehle(cx, cz);
    for (const [dx, dz, rotY, px, pz] of [[1, 0, Math.PI / 2, (cx + 1) * Z, cz * Z + Z / 2], [-1, 0, -Math.PI / 2, cx * Z, cz * Z + Z / 2], [0, 1, 0, cx * Z + Z / 2, (cz + 1) * Z], [0, -1, Math.PI, cx * Z + Z / 2, cz * Z]]) {
      const nx = cx + dx, nz = cz + dz;
      const nh = (nx >= 0 && nz >= 0 && nx < W && nz < T && R[nz][nx] === '#') ? H[nz][nx] : 0;
      if (nh >= h) continue;
      const hh = h - nh, g = new THREE.PlaneGeometry(Z, hh), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const v0 = uv.getY(i);
        uv.setY(i, o.etage ? (nh + v0 * hh) / o.etage : (nh + v0 * hh) / h);
      }
      g.applyMatrix4(new THREE.Matrix4().makeRotationY(rotY)); g.translate(px, nh + hh / 2, pz);
      seiten[v].push(g);
      if (o.randMat && (offen(nx, nz) || nx < 0 || nz < 0 || nx >= W || nz >= T)) {
        const b = new THREE.BoxGeometry(Z + 0.3, o.randH || 0.35, 0.3);
        b.applyMatrix4(new THREE.Matrix4().makeRotationY(rotY)); b.translate(px - dx * 0.1, h + (o.randH || 0.35) / 2, pz - dz * 0.1);
        rand.push(b);
      }
    }
    const d = new THREE.PlaneGeometry(Z, Z); d.rotateX(-Math.PI / 2); d.translate(cx * Z + Z / 2, h, cz * Z + Z / 2); dach.push(d);
  }
  const mesh = (geos, mat, schatten = true) => {
    if (!geos.length) return;
    const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = schatten; m.receiveShadow = true; gr.add(m);
  };
  seiten.forEach((geos, i) => mesh(geos, o.varianten[i]));
  mesh(dach, o.dachMat);
  if (o.randMat) mesh(rand, o.randMat);
}

function instanzen(gr, geo, mat, matrizen, schatten = true) {
  if (!matrizen.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, matrizen.length);
  matrizen.forEach((m, i) => im.setMatrixAt(i, m));
  im.castShadow = schatten; im.receiveShadow = true; gr.add(im);
  return im;
}
function mtx(x, y, z, ry = 0, s = 1, sy = null, rx = 0, rz = 0) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, sy === null ? s : sy, s));
}

// Freie Felder direkt an einer Mauer (für Deko wie Laternen, Blumentöpfe ...)
function randPlaetze(R, Z, MITTE) {
  const out = [], W = R[0].length, T = R.length;
  for (let cz = 1; cz < T - 1; cz++) for (let cx = 1; cx < W - 1; cx++) {
    if (R[cz][cx] !== '.') continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (R[cz + dz][cx + dx] !== '#') continue;
      const x = cx * Z + Z / 2 + dx * (Z / 2 - 0.3), z = cz * Z + Z / 2 + dz * (Z / 2 - 0.3);
      if (Math.hypot(x - MITTE.x, z - MITTE.z) < 8) continue;
      out.push({ x, z, dx, dz, cx, cz, rot: Math.atan2(dx, dz) });
    }
  }
  return out;
}

// =====================================================================
//  KARTE BAUEN
// =====================================================================
export function baueKarte(k, R, H, Z) {
  const gr = new THREE.Group();
  const W = R[0].length, T = R.length, MITTE = { x: W * Z / 2, z: T * Z / 2 };
  const anim = [];
  const zellen = c => { const out = []; for (let cz = 0; cz < T; cz++) for (let cx = 0; cx < W; cx++) if (R[cz][cx] === c) out.push([cx, cz]); return out; };

  // Spawn-Bereiche leuchten in Teamfarbe
  for (const [c, farbe] of [['B', 0x3aa0ff], ['R', 0xff4b3a]]) {
    const geos = zellen(c).map(([cx, cz]) => { const g = new THREE.PlaneGeometry(Z, Z); g.rotateX(-Math.PI / 2); g.translate(cx * Z + Z / 2, 0.025, cz * Z + Z / 2); return g; });
    gr.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.3, depthWrite: false })));
    // Lichtsäulen am Spawn-Ausgang
    const tor = zellen(c).filter(([cx, cz]) => cz === 5 || cz === 11);
    for (const [cx, cz] of tor) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 4, 8), leucht(farbe, 1.5));
      s.position.set(cx * Z + Z / 2, 2, cz * Z + Z / 2); gr.add(s);
    }
  }
  const boden = (mat, wdh) => {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(W * Z, T * Z), mat);
    b.rotation.x = -Math.PI / 2; b.position.set(MITTE.x, 0, MITTE.z); b.receiveShadow = true; gr.add(b);
    if (mat.map) mat.map.repeat.set(wdh[0], wdh[1]);
  };
  const plaetze = randPlaetze(R, Z, MITTE);

  if (k.id === 'hafen') baueHafen(); else if (k.id === 'frost') baueFrost(); else if (k.id === 'neon') baueNeon(); else bauePilz();

  // ================================================================ ⛵
  function baueHafen() {
    // Kopfsteinpflaster
    boden(toon(0xffffff, { map: tex(512, 512, (g, w, h) => {
      g.fillStyle = '#b8a88e'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) for (let x = -((y / 32) % 2) * 16; x < w; x += 32) {
        g.fillStyle = wahl(['#d9ccb4', '#cfc0a5', '#e3d7c1', '#c7b79b']);
        rundRechteck(g, x + 2, y + 2, 28, 28, 9); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(x + 12, y + 10, 8, 4, 0, 0, 7); g.fill();
      }
    }) }), [W * Z / 8, T * Z / 8]);
    // Platz in der Mitte: rundes Mosaik
    const mosaik = new THREE.Mesh(new THREE.CircleGeometry(8, 48), toon(0xffffff, { map: tex(512, 512, (g, w) => {
      const c = w / 2;
      for (let r = 8; r > 0; r--) { g.fillStyle = r % 2 ? '#e9dcc2' : '#c9774f'; g.beginPath(); g.arc(c, c, r * 32, 0, 7); g.fill(); }
      g.fillStyle = '#3f7fbf';
      for (let i = 0; i < 8; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(0, -60); g.lineTo(18, -200); g.lineTo(-18, -200); g.fill(); g.restore(); }
    }) }));
    mosaik.rotation.x = -Math.PI / 2; mosaik.position.set(MITTE.x, 0.015, MITTE.z); mosaik.receiveShadow = true; gr.add(mosaik);
    // Häuser
    const farben = ['#f6c6b0', '#f7e1a0', '#bfe3d0', '#b9d6f2', '#f3e6d3'], laeden = ['#3f7fbf', '#2f8f6f', '#c0504a', '#7a5fbf', '#3f7fbf'];
    const fassaden = farben.map((f, i) => toon(0xffffff, { map: fassadeHafen(f, laeden[i]) }));
    const dachMat = toon(0xffffff, { map: tex(128, 128, (g, w, h) => { g.fillStyle = '#c9683f'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 8; x < w; x += 16) { g.fillStyle = wahl(['#d9784f', '#b85a35', '#e08a5a']); rundRechteck(g, x + 1, y + 1, 14, 14, 4); g.fill(); } }) });
    baueWaende(gr, R, H, Z, { varianten: fassaden, waehle: (cx, cz) => Math.floor(hash(Math.min(cx, W - 1 - cx) + 7, cz) * 5), etage: 2.5, dachMat, randMat: toon(0xfff6e6), randH: 0.4 });
    // Schornsteine & Pflanzen auf Dächern
    const kamine = [], toepfe = [], pflanzen = [];
    for (const [cx, cz] of zellen('#')) {
      const h = H[cz][cx], x = cx * Z + Z / 2, z = cz * Z + Z / 2, r = hash(cx * 3, cz * 5);
      if (r < 0.25) kamine.push(mtx(x + rnd(-1, 1), h + 0.8, z + rnd(-1, 1)));
      else if (r < 0.45) { toepfe.push(mtx(x + rnd(-1, 1), h + 0.25, z + rnd(-1, 1))); pflanzen.push(mtx(x + rnd(-1, 1), h + 0.8, z + rnd(-1, 1), 0, rnd(0.8, 1.3))); }
    }
    instanzen(gr, new THREE.BoxGeometry(0.7, 1.6, 0.7), toon(0xa0522d), kamine);
    instanzen(gr, new THREE.CylinderGeometry(0.4, 0.3, 0.5, 10), toon(0xc9683f), toepfe);
    instanzen(gr, new THREE.SphereGeometry(0.6, 10, 8), toon(0x5fae4a), pflanzen);
    // Markisen über Türen & Laternen & Blumentöpfe
    const streifen = tex(64, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : wahl(['#e8473f', '#3f7fbf', '#2f8f6f']); g.fillRect(i * 8, 0, 8, 64); } });
    const markisenMat = toon(0xffffff, { map: streifen, side: THREE.DoubleSide });
    const laternen = [], laternenLicht = [], toepfe2 = [], blumen = [];
    plaetze.forEach((p, i) => {
      const r = hash(p.cx * 11 + p.dx, p.cz * 13 + p.dz);
      if (r < 0.22) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), markisenMat);
        m.position.set(p.x + p.dx * -0.35, 2.9, p.z + p.dz * -0.35); m.rotation.y = p.rot + Math.PI; m.rotateX(-0.9);
        m.translateY(-0.55); gr.add(m);
      } else if (r < 0.42) {
        const s = new THREE.Vector3(p.x - p.dz * 1.3, 0, p.z + p.dx * 1.3);
        laternen.push(mtx(s.x, 1.7, s.z)); laternenLicht.push(mtx(s.x, 3.5, s.z));
      } else if (r < 0.62) {
        toepfe2.push(mtx(p.x + p.dz * rnd(-1.2, 1.2), 0.25, p.z + p.dx * rnd(-1.2, 1.2)));
        blumen.push(mtx(toepfe2[toepfe2.length - 1].elements[12], 0.75, toepfe2[toepfe2.length - 1].elements[14], 0, rnd(0.7, 1)));
      }
    });
    instanzen(gr, new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), toon(0x2b2f3d), laternen);
    instanzen(gr, new THREE.SphereGeometry(0.28, 12, 10), leucht(0xffd890, 1.2), laternenLicht, false);
    instanzen(gr, new THREE.CylinderGeometry(0.35, 0.25, 0.5, 10), toon(0xc9683f), toepfe2);
    instanzen(gr, new THREE.SphereGeometry(0.45, 10, 8), toon(0xff6f91), blumen);
    // Wimpelketten zwischen den Häusern
    const wimpelGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.22, 0, 0), new THREE.Vector3(0.22, 0, 0), new THREE.Vector3(0, -0.5, 0)]);
    wimpelGeo.computeVertexNormals();
    const wimpelMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0xffffff });
    const wimpel = [], wimpelFarben = [];
    let ketten = 0;
    for (const [cx, cz] of zellen('#')) {
      if (ketten > 16 || hash(cx * 7, cz * 3) > 0.35) continue;
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        let n = 1; while (n < 6 && R[cz + dz * n] && R[cz + dz * n][cx + dx * n] && R[cz + dz * n][cx + dx * n] !== '#') n++;
        if (n < 2 || n > 4 || !R[cz + dz * n] || R[cz + dz * n][cx + dx * n] !== '#') continue;
        const y = Math.min(H[cz][cx], H[cz + dz * n][cx + dx * n]) - 0.4;
        const a = new THREE.Vector3(cx * Z + Z / 2 + dx * Z / 2, y, cz * Z + Z / 2 + dz * Z / 2);
        const b = new THREE.Vector3((cx + dx * n) * Z + Z / 2 - dx * Z / 2, y, (cz + dz * n) * Z + Z / 2 - dz * Z / 2);
        const pts = []; const len = a.distanceTo(b);
        for (let i = 0; i <= 12; i++) { const t = i / 12; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 0.9; pts.push(p); }
        gr.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x333333 })));
        for (let i = 1; i < Math.floor(len / 0.6); i++) {
          const t = i / Math.floor(len / 0.6), p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 0.9;
          wimpel.push(mtx(p.x, p.y, p.z, dx ? 0 : Math.PI / 2)); wimpelFarben.push(wahl([0xe8473f, 0xffd23f, 0x3f9fff, 0x5fd35f, 0xff7fbf, 0xffffff]));
        }
        ketten++;
      }
    }
    const wm = instanzen(gr, wimpelGeo, wimpelMat, wimpel, false);
    if (wm) wimpelFarben.forEach((f, i) => wm.setColorAt(i, new THREE.Color(f)));
    // Deckung: Kistenstapel und Fässer
    const kistenTex = tex(128, 128, (g) => {
      g.fillStyle = '#c98a4b'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#b07538'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32 + 14, 128, 4);
      g.strokeStyle = '#7a4a22'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
      g.beginPath(); g.moveTo(8, 8); g.lineTo(120, 120); g.stroke();
    });
    const kisteMat = toon(0xffffff, { map: kistenTex });
    const kisten = [], faesser = [], ringe = [], netze = [];
    for (const [cx, cz] of zellen('b')) {
      const x0 = cx * Z + Z / 2, z0 = cz * Z + Z / 2;
      kisten.push(mtx(x0, 0.08, z0, 0, 1, 0.08));
      for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if (hash(cx + ox * 3, cz + oz * 5) < 0.3) { for (const [fx, fz] of [[-0.45, -0.45], [0.45, 0.45], [0.45, -0.45]]) { faesser.push(mtx(x0 + ox * 0.95 + fx, 0.6, z0 + oz * 0.95 + fz)); ringe.push(mtx(x0 + ox * 0.95 + fx, 0.85, z0 + oz * 0.95 + fz)); } }
        else kisten.push(mtx(x0 + ox * 0.98, 0.62, z0 + oz * 0.98, rnd(-0.15, 0.15), 0.47, 0.29));
      }
      if (hash(cx, cz) < 0.5) netze.push(mtx(x0, 1.25, z0, rnd(0, 3), 1, 0.15));
    }
    instanzen(gr, new THREE.BoxGeometry(4, 4, 4), kisteMat, kisten);
    instanzen(gr, new THREE.CylinderGeometry(0.42, 0.42, 1.2, 12), toon(0x9a6a3a), faesser);
    instanzen(gr, new THREE.TorusGeometry(0.43, 0.04, 6, 16).rotateX(Math.PI / 2), toon(0x555566), ringe);
    instanzen(gr, new THREE.SphereGeometry(1.5, 10, 6), toon(0x6a8a7a, { transparent: true, opacity: 0.7 }), netze);
    // Hohe Holzbühnen
    const holz = toon(0xffffff, { map: tex(128, 128, (g) => { g.fillStyle = '#a8743c'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 16) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y, 128, 2); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(0, y + 3, 128, 2); } }) });
    for (const [cx, cz] of zellen('h')) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(Z, 2.4, Z), holz); b.position.set(cx * Z + Z / 2, 1.2, cz * Z + Z / 2); b.castShadow = b.receiveShadow = true; gr.add(b);
      for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8), toon(0x6b4a2b)); pf.position.set(cx * Z + Z / 2 + ox * 1.85, 1.8, cz * Z + Z / 2 + oz * 1.85); gr.add(pf);
      }
    }
    // ----- Außen: Meer, Strand, Steg, Boote, Leuchtturm, Stadt, Palmen, Möwen -----
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), toon(0xf1dca7)); sand.rotation.x = -Math.PI / 2; sand.position.set(MITTE.x, -0.05, MITTE.z); gr.add(sand);
    const wellen = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#2f8fd0'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(255,255,255,${rnd(0.15, 0.45)})`; g.lineWidth = 3; const x = rnd(0, w), y = rnd(0, h); g.beginPath(); g.arc(x, y, rnd(8, 18), Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    }, [40, 14]);
    const meer = new THREE.Mesh(new THREE.PlaneGeometry(900, 300), toon(0xffffff, { map: wellen }));
    meer.rotation.x = -Math.PI / 2; meer.position.set(MITTE.x, 0.02, -168); gr.add(meer);
    anim.push((dt, t) => { wellen.offset.set(t * 0.01, t * 0.02); });
    for (let i = 0; i < 9; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 4), holz); p.position.set(MITTE.x, 0.6, -14 - i * 4); gr.add(p);
      if (i % 2 === 0) for (const s of [-1, 1]) { const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2, 8), toon(0x6b4a2b)); pf.position.set(MITTE.x + s * 1.4, 0, -14 - i * 4); gr.add(pf); }
    }
    const boote = [];
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Group();
      const rumpf = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.9, 6, 12, 1, false, 0, Math.PI), toon(wahl([0xe8473f, 0x3f7fbf, 0xffffff, 0x2f8f6f])));
      rumpf.rotation.z = Math.PI / 2; rumpf.rotation.y = Math.PI / 2; rumpf.position.y = 0.9; b.add(rumpf);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 5.6), holz); deck.position.y = 0.95; b.add(deck);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), toon(0x6b4a2b)); mast.position.y = 4; b.add(mast);
      const segel = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 6.5, 0), new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, 1.6, 2.8)]), toon(0xfffaf0, { side: THREE.DoubleSide }));
      segel.geometry.computeVertexNormals(); b.add(segel);
      b.position.set(MITTE.x + rnd(-120, 120), 0, rnd(-40, -140)); b.rotation.y = rnd(0, 6);
      gr.add(b); boote.push({ b, p: rnd(0, 6) });
    }
    anim.push((dt, t) => { for (const o of boote) { o.b.position.y = Math.sin(t * 1.3 + o.p) * 0.25; o.b.rotation.z = Math.sin(t * 1.1 + o.p) * 0.06; } });
    const turm = new THREE.Group();
    const streifenTex = tex(64, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#d8473f'; g.fillRect(0, i * 32, 64, 32); } });
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 24, 20), toon(0xffffff, { map: streifenTex })); tk.position.y = 12; turm.add(tk);
    const lampe = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.5, 16), leucht(0xfff0a0, 1.5)); lampe.position.y = 25.3; turm.add(lampe);
    const tdach = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3, 16), toon(0x2b2f3d)); tdach.position.y = 28; turm.add(tdach);
    const strahl = new THREE.Mesh(new THREE.ConeGeometry(4, 40, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff4b0, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    strahl.rotation.z = Math.PI / 2; strahl.position.set(20, 25.3, 0); const strahlDreh = new THREE.Group(); strahlDreh.position.y = 0; strahlDreh.add(strahl); turm.add(strahlDreh);
    turm.position.set(MITTE.x + 70, 0, -70); gr.add(turm);
    anim.push((dt) => { strahlDreh.rotation.y += dt * 0.6; });
    // Stadt rundherum
    stadt(fassaden, dachMat);
    // Palmen
    for (let i = 0; i < 14; i++) palme(rnd(-30, W * Z + 30), rnd(-22, -12));
    // Möwen
    const moewen = [];
    const fluegel = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.9, 0.2, 0.2), new THREE.Vector3(0, 0, 0.35), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.9, 0.2, 0.2), new THREE.Vector3(0, 0, 0.35)]);
    fluegel.computeVertexNormals();
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(fluegel, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
      gr.add(m); moewen.push({ m, r: rnd(25, 60), h: rnd(18, 30), s: rnd(0.2, 0.4), p: rnd(0, 6), cx: MITTE.x + rnd(-30, 30), cz: rnd(-60, 10) });
    }
    anim.push((dt, t) => {
      for (const o of moewen) {
        const a = t * o.s + o.p; o.m.position.set(o.cx + Math.cos(a) * o.r, o.h + Math.sin(t * 2 + o.p), o.cz + Math.sin(a) * o.r);
        o.m.rotation.y = -a; o.m.scale.y = 1 + Math.sin(t * 8 + o.p) * 0.8;
      }
    });
  }

  function stadt(fassaden, dachMat) {
    for (let i = 0; i < 44; i++) {
      const seite = i % 3;
      let x, z;
      if (seite === 0) { x = rnd(-10, W * Z + 10); z = T * Z + rnd(8, 30); }
      else if (seite === 1) { x = rnd(-32, -8); z = rnd(-4, T * Z + 10); }
      else { x = W * Z + rnd(8, 32); z = rnd(-4, T * Z + 10); }
      const h = 2.5 * Math.floor(rnd(2, 6)), b = rnd(6, 10);
      const g = new THREE.BoxGeometry(b, h, b);
      const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) { uv.setX(j, uv.getX(j) * b / 4); uv.setY(j, uv.getY(j) * h / 2.5); }
      const haus = new THREE.Mesh(g, wahl(fassaden)); haus.position.set(x, h / 2, z); haus.castShadow = true; gr.add(haus);
      const dach = new THREE.Mesh(new THREE.ConeGeometry(b * 0.75, 3.5, 4), dachMat); dach.position.set(x, h + 1.75, z); dach.rotation.y = Math.PI / 4; gr.add(dach);
    }
  }
  function palme(x, z) {
    const p = new THREE.Group();
    let y = 0, ox = 0;
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3 - i * 0.03, 0.35 - i * 0.03, 1.3, 8), toon(0x9a7a4a)); s.position.set(ox, y + 0.65, 0); s.rotation.z = -0.08 * i; p.add(s); y += 1.25; ox += 0.12 * i; }
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), toon(0x4f9a3a)); b.scale.set(1, 0.12, 0.35);
      b.position.set(ox + Math.cos(i * 0.9) * 1.3, y + 0.1, Math.sin(i * 0.9) * 1.3); b.rotation.y = -i * 0.9; b.rotation.z = -0.4; p.add(b);
    }
    p.position.set(x, 0, z); p.rotation.y = rnd(0, 6); gr.add(p);
  }

  // ================================================================ ❄️
  function baueFrost() {
    boden(toon(0xffffff, { map: tex(512, 512, (g, w, h) => {
      g.fillStyle = '#eef4fb'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(150,180,215,${rnd(0.05, 0.18)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(20, 60), rnd(10, 30), rnd(0, 3), 0, 7); g.fill(); }
      for (let i = 0; i < 30; i++) { const x = rnd(0, w), y = rnd(0, h); for (let j = 0; j < 5; j++) { g.fillStyle = 'rgba(120,150,190,0.25)'; g.beginPath(); g.ellipse(x + j * 14, y + (j % 2) * 10, 4, 6, 0, 0, 7); g.fill(); } }
      sprenkel(g, w, h, 500, ['rgba(255,255,255,0.9)'], [1, 2]);
    }) }), [W * Z / 10, T * Z / 10]);
    // Eisflächen
    for (let i = 0; i < 8; i++) {
      const e = new THREE.Mesh(new THREE.CircleGeometry(rnd(1.5, 3), 24), toon(0xa8d8f0, { transparent: true, opacity: 0.6 }));
      e.rotation.x = -Math.PI / 2; e.position.set(rnd(20, W * Z - 20), 0.012, rnd(6, T * Z - 6)); gr.add(e);
    }
    const varianten = [containerTex('#c0392b', 'HS-07'), containerTex('#2f6fb0', 'FG-12'), containerTex('#e08a1e', 'ICE-3'), felsTex('#8a94a4', '#f4f8ff')].map(t => toon(0xffffff, { map: t }));
    baueWaende(gr, R, H, Z, { varianten, waehle: (cx, cz) => Math.floor(hash(Math.min(cx, W - 1 - cx) + 3, cz + 9) * 4), etage: null, dachMat: toon(0xf6faff), randMat: toon(0xffffff), randH: 0.45 });
    // Eiszapfen an den Kanten
    const zapfen = [];
    for (const p of plaetze) {
      const h = H[p.cz + p.dz][p.cx + p.dx];
      for (let i = 0; i < 5; i++) if (Math.random() < 0.6) {
        const s = (i - 2) * 0.75;
        zapfen.push(mtx(p.x + p.dx * 0.15 - p.dz * s, h - 0.35, p.z + p.dz * 0.15 + p.dx * s, 0, rnd(0.6, 1.2), rnd(0.6, 1.4), Math.PI));
      }
    }
    instanzen(gr, new THREE.ConeGeometry(0.1, 0.8, 6), toon(0xcff0ff, { transparent: true, opacity: 0.85 }), zapfen, false);
    // Schneehaufen an den Wänden & Lampen
    const haufen = [], lampen = [], lichter = [];
    plaetze.forEach(p => {
      const r = hash(p.cx * 5 + p.dz, p.cz * 7 + p.dx);
      if (r < 0.4) haufen.push(mtx(p.x + p.dx * 0.1 - p.dz * rnd(-1, 1), 0, p.z + p.dz * 0.1 + p.dx * rnd(-1, 1), rnd(0, 3), rnd(0.6, 1.1), rnd(0.4, 0.7)));
      else if (r < 0.55) { lampen.push(mtx(p.x, 3.3, p.z, p.rot, 1)); lichter.push(mtx(p.x - p.dx * 0.5, 3.1, p.z - p.dz * 0.5)); }
    });
    instanzen(gr, new THREE.SphereGeometry(1, 10, 8), toon(0xffffff), haufen);
    instanzen(gr, new THREE.BoxGeometry(0.2, 0.2, 1.1), toon(0x3a3f50), lampen);
    instanzen(gr, new THREE.SphereGeometry(0.22, 10, 8), leucht(0xe8f6ff, 1.5), lichter, false);
    // Deckung: verschneite Kisten und Eisblöcke
    for (const [cx, cz] of zellen('b')) {
      const x0 = cx * Z + Z / 2, z0 = cz * Z + Z / 2;
      if (hash(cx, cz * 3) < 0.5) {
        const e = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.2, 3.9), toon(0x9fd8f5, { transparent: true, opacity: 0.85 })); e.position.set(x0, 0.6, z0); e.castShadow = true; gr.add(e);
        const kante = new THREE.LineSegments(new THREE.EdgesGeometry(e.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); kante.position.copy(e.position); gr.add(kante);
      } else {
        for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const kk = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 1.9), toon(wahl([0x5a6a7a, 0x6b4a2b, 0x2f6fb0]))); kk.position.set(x0 + ox * 0.98, 0.58, z0 + oz * 0.98); kk.rotation.y = rnd(-0.1, 0.1); kk.castShadow = true; gr.add(kk);
          const sch = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 1.95), toon(0xffffff)); sch.position.set(x0 + ox * 0.98, 1.2, z0 + oz * 0.98); gr.add(sch);
        }
      }
    }
    for (const [cx, cz] of zellen('h')) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(Z, 2.4, Z), toon(0xffffff, { map: containerTex('#5a7a3a', 'LAB-1') }));
      b.position.set(cx * Z + Z / 2, 1.2, cz * Z + Z / 2); b.castShadow = b.receiveShadow = true; gr.add(b);
      const s = new THREE.Mesh(new THREE.BoxGeometry(Z + 0.2, 0.2, Z + 0.2), toon(0xffffff)); s.position.set(cx * Z + Z / 2, 2.45, cz * Z + Z / 2); gr.add(s);
    }
    // Außen: Schnee, Berge, Tannen, Station, Windrad
    const aussen = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), toon(0xf2f7fd)); aussen.rotation.x = -Math.PI / 2; aussen.position.set(MITTE.x, -0.05, MITTE.z); gr.add(aussen);
    const fels = toon(0x7d8798, { flatShading: true }), schneeM = toon(0xffffff, { flatShading: true });
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + rnd(-0.1, 0.1), d = rnd(180, 260), h = rnd(50, 110), r = rnd(40, 70);
      const berg = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), fels); berg.position.set(MITTE.x + Math.cos(a) * d, h / 2 - 2, MITTE.z + Math.sin(a) * d); berg.rotation.y = rnd(0, 3); gr.add(berg);
      const kappe = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 7), schneeM); kappe.position.set(berg.position.x, h - h * 0.21 - 2, berg.position.z); kappe.rotation.y = berg.rotation.y; gr.add(kappe);
    }
    const tannen = [], tannenSchnee = [];
    for (let i = 0; i < 160; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(85, 160), x = MITTE.x + Math.cos(a) * d * 1.2, z = MITTE.z + Math.sin(a) * d * 0.8, s = rnd(0.8, 1.6);
      for (let j = 0; j < 3; j++) { tannen.push(mtx(x, (2 + j * 2.2) * s, z, 0, (2.6 - j * 0.6) * s, 3 * s)); tannenSchnee.push(mtx(x, (2.9 + j * 2.2) * s, z, 0, (1.4 - j * 0.35) * s, 1.3 * s)); }
    }
    instanzen(gr, new THREE.ConeGeometry(1, 1, 8), toon(0x2f5a45), tannen);
    instanzen(gr, new THREE.ConeGeometry(1, 1, 8), toon(0xffffff), tannenSchnee);
    const kuppel = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xf4f4f8)); kuppel.position.set(MITTE.x - 20, 0, -30); gr.add(kuppel);
    const windrad = new THREE.Group(); windrad.position.set(MITTE.x + 50, 0, T * Z + 40);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1, 30, 10), toon(0xf4f4f8)); mast.position.y = 15; windrad.add(mast);
    const rotor = new THREE.Group(); rotor.position.set(0, 30, -1.2); windrad.add(rotor);
    for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 13, 0.3), toon(0xf4f4f8)); bl.position.y = 6.5; const h2 = new THREE.Group(); h2.rotation.z = i * Math.PI * 2 / 3; h2.add(bl); rotor.add(h2); }
    gr.add(windrad); anim.push(dt => { rotor.rotation.z += dt * 0.8; });
    // blinkende Antennen auf Dächern
    const blink = [];
    for (const [cx, cz] of zellen('#')) if (hash(cx * 9, cz * 2) < 0.08) {
      const h = H[cz][cx];
      const an = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), toon(0x3a3f50)); an.position.set(cx * Z + Z / 2, h + 1.5, cz * Z + Z / 2); gr.add(an);
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030 })); l.position.set(cx * Z + Z / 2, h + 3.05, cz * Z + Z / 2); gr.add(l); blink.push(l);
    }
    anim.push((dt, t) => { const an = Math.floor(t * 1.5) % 2 === 0; for (const l of blink) l.visible = an; });
    // Schneefall
    const N = 2500, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-20, W * Z + 20); pos[i * 3 + 1] = rnd(0, 40); pos[i * 3 + 2] = rnd(-20, T * Z + 20); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const schnee = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.9, depthWrite: false }));
    schnee.frustumCulled = false; gr.add(schnee);
    anim.push((dt, t) => {
      for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= dt * (2 + (i % 5) * 0.4); pos[i * 3] += Math.sin(t + i) * dt * 0.5; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 40; }
      sg.attributes.position.needsUpdate = true;
    });
    // Polarlicht
    const polarMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { zeit: { value: 0 } },
      vertexShader: 'uniform float zeit; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.z += sin(p.x*0.02 + zeit*0.5)*25.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }',
      fragmentShader: 'uniform float zeit; varying vec2 vUv; void main(){ float a = smoothstep(0.0,0.35,vUv.y)*smoothstep(1.0,0.4,vUv.y); a *= 0.55+0.45*sin(vUv.x*30.0+zeit); vec3 c = mix(vec3(0.2,1.0,0.6), vec3(0.6,0.3,1.0), vUv.y); gl_FragColor = vec4(c, a*0.45); }',
    });
    for (let i = 0; i < 2; i++) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(500, 60, 60, 1), polarMat);
      pl.position.set(MITTE.x, 110 + i * 25, MITTE.z - 120 - i * 40); pl.rotation.x = 0.3; gr.add(pl);
    }
    anim.push((dt, t) => { polarMat.uniforms.zeit.value = t; });
  }


  // ================================================================ 🌃
  function baueNeon() {
    // Asphalt mit Fahrbahnmarkierungen
    boden(toon(0xffffff, { map: tex(512, 512, (g, w, h) => {
      g.fillStyle = '#3a3848'; g.fillRect(0, 0, w, h);
      sprenkel(g, w, h, 2500, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.15)'], [1, 3]);
      for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(20,20,30,0.25)'; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(30, 70), rnd(20, 40), 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,220,90,0.7)'; for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 3, 36, 6);
    }) }), [W * Z / 16, T * Z / 16]);
    // Zebrastreifen vor den Spawns und am Punkt
    const zebra = toon(0xf4f4ff);
    for (const x of [16, W * Z - 16]) for (let i = 0; i < 6; i++) { const z = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.8), zebra); z.rotation.x = -Math.PI / 2; z.position.set(x, 0.015, MITTE.z - 4 + i * 1.6); gr.add(z); }
    // leuchtender Ring um den Punkt
    const pr = new THREE.Mesh(new THREE.RingGeometry(7.2, 7.6, 64), new THREE.MeshBasicMaterial({ color: 0xff3fd0 }));
    pr.rotation.x = -Math.PI / 2; pr.position.set(MITTE.x, 0.02, MITTE.z); gr.add(pr);
    // Hochhaus-Fassaden mit beleuchteten Fenstern
    const fassade = (grund, licht) => tex(256, 192, (g, w, h) => {
      g.fillStyle = grund; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 6, h);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, h - 14, w, 14);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
        const x = 14 + c * 62, y = 18 + r * 84, an = Math.random() < 0.65;
        g.fillStyle = an ? wahl(licht) : '#1a1a30'; g.fillRect(x, y, 42, 60);
        if (an) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 4, y + 4, 10, 52); }
        g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x + 20, y, 3, 60); g.fillRect(x, y + 28, 42, 3);
      }
    });
    const varianten = [
      fassade('#2a2f55', ['#ffe08a', '#ffd060', '#fff2c0']), fassade('#4a2a5a', ['#ff9fe0', '#ffe08a', '#a0f0ff']),
      fassade('#1f3f4f', ['#a0f0ff', '#ffe08a', '#fff']), fassade('#55303a', ['#ffd060', '#ffb080', '#fff2c0']),
    ].map(t => toon(0xffffff, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 }));
    baueWaende(gr, R, H, Z, { varianten, waehle: (cx, cz) => Math.floor(hash(Math.min(cx, W - 1 - cx) + 5, cz + 2) * 4), etage: 3, dachMat: toon(0x3a3a50), randMat: toon(0x5a5a78), randH: 0.5 });
    // Neon-Leuchtschilder an den Hauswänden
    const neonFarben = [0xff3fd0, 0x3ff0ff, 0xffe03f, 0x7aff5a, 0xff6a3f, 0xa06aff];
    const schildTexte = ['PIZZA', 'ARCADE', 'KINO', 'DÖNER', 'NUDELN', 'HOTEL', 'EIS', 'COMICS', 'SPIELE', 'SUSHI'];
    const blinker = [];
    plaetze.forEach((p, i) => {
      const r = hash(p.cx * 17 + p.dx, p.cz * 7 + p.dz);
      const h = H[p.cz + p.dz][p.cx + p.dx];
      if (r < 0.32) {
        const farbe = wahl(neonFarben), css = '#' + new THREE.Color(farbe).getHexString(), text = wahl(schildTexte);
        const t = tex(256, 64, (g, w, hh) => {
          g.fillStyle = '#100818'; rundRechteck(g, 2, 2, w - 4, hh - 4, 12); g.fill();
          g.strokeStyle = css; g.lineWidth = 5; rundRechteck(g, 6, 6, w - 12, hh - 12, 10); g.stroke();
          g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.shadowColor = css; g.shadowBlur = 14; g.fillStyle = '#ffffff'; g.fillText(text, w / 2, hh / 2 + 2);
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75), new THREE.MeshBasicMaterial({ map: t }));
        m.position.set(p.x + p.dx * 0.2, Math.min(h - 0.8, rnd(3.2, 4.5)), p.z + p.dz * 0.2); m.rotation.y = p.rot + Math.PI; gr.add(m);
        if (Math.random() < 0.3) blinker.push({ m, p: rnd(0, 6) });
      } else if (r < 0.5) {
        // Straßenlaterne
        const s = new THREE.Vector3(p.x - p.dx * 0.2, 0, p.z - p.dz * 0.2);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4, 8), toon(0x2b2f3d)); mast.position.set(s.x, 2, s.z); gr.add(mast);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), toon(0x2b2f3d)); arm.position.set(s.x - p.dx * 0.5, 4, s.z - p.dz * 0.5); arm.rotation.y = p.rot; gr.add(arm);
        const lampe = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff0c0 })); lampe.position.set(s.x - p.dx, 3.92, s.z - p.dz); gr.add(lampe);
        const kegel = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.9, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
        kegel.position.set(s.x - p.dx, 1.95, s.z - p.dz); gr.add(kegel);
      } else if (r < 0.62) {
        // Mülltonne / Hydrant
        if (Math.random() < 0.5) { const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.9, 12), toon(0x3f7a5a)); t2.position.set(p.x - p.dz * rnd(-1, 1), 0.45, p.z + p.dx * rnd(-1, 1)); t2.castShadow = true; gr.add(t2); }
        else { const hy = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 10), toon(0xe8473f)); hy.position.set(p.x - p.dz * rnd(-1, 1), 0.35, p.z + p.dx * rnd(-1, 1)); gr.add(hy); }
      }
    });
    anim.push((dt, t) => { for (const b of blinker) b.m.visible = Math.sin(t * 3 + b.p) > -0.6 || Math.sin(t * 17 + b.p) > 0; });
    // Neonröhren an den Dachkanten
    const roehren = [];
    for (const [cx, cz] of zellen('#')) if (hash(cx * 5, cz * 9) < 0.25) {
      const h = H[cz][cx];
      roehren.push({ m: mtx(cx * Z + Z / 2, h + 0.3, cz * Z + Z / 2, (cx + cz) % 2 ? 0 : Math.PI / 2), f: wahl(neonFarben) });
    }
    const rm = instanzen(gr, new THREE.BoxGeometry(Z * 0.9, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff }), roehren.map(r => r.m), false);
    if (rm) roehren.forEach((r, i) => rm.setColorAt(i, new THREE.Color(r.f)));
    // Dach-Deko: Klimaanlagen, Wassertanks, Antennen mit Blinklicht
    const klima = [], tanks = [], blink = [];
    for (const [cx, cz] of zellen('#')) {
      const h = H[cz][cx], x = cx * Z + Z / 2, z = cz * Z + Z / 2, r = hash(cx * 3 + 1, cz * 4);
      if (r < 0.25) klima.push(mtx(x + rnd(-1, 1), h + 0.4, z + rnd(-1, 1), rnd(0, 3)));
      else if (r < 0.33) tanks.push(mtx(x, h + 1.3, z));
      else if (r < 0.38) { const an = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4, 6), toon(0x3a3f50)); an.position.set(x, h + 2, z); gr.add(an); const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030 })); l.position.set(x, h + 4.05, z); gr.add(l); blink.push(l); }
    }
    instanzen(gr, new THREE.BoxGeometry(1.2, 0.8, 0.9), toon(0x9aa0b0), klima);
    instanzen(gr, new THREE.CylinderGeometry(0.9, 0.9, 2.6, 14), toon(0x8a5a3a), tanks);
    anim.push((dt, t) => { const an = Math.floor(t * 1.2) % 2 === 0; for (const l of blink) l.visible = an; });
    // Deckung: geparkte Autos, Blumenkübel und Bänke
    const autoFarben = [0xe8473f, 0x3f7fbf, 0xffd23f, 0xffffff, 0x2f8f6f, 0xff7fbf];
    for (const [cx, cz] of zellen('b')) {
      const x0 = cx * Z + Z / 2, z0 = cz * Z + Z / 2;
      if (hash(cx * 4, cz * 3) < 0.6) {
        const auto = new THREE.Group(); const lack = toon(wahl(autoFarben));
        const k = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.75, 1.9), lack); k.position.y = 0.55; k.castShadow = true; auto.add(k);
        const dach = new THREE.Mesh(new THREE.BoxGeometry(2, 0.55, 1.7), lack); dach.position.set(-0.2, 1.15, 0); dach.castShadow = true; auto.add(dach);
        const glas = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.4, 1.72), toon(0x9fd3f2, { emissive: 0x204060, emissiveIntensity: 0.4 })); glas.position.set(-0.2, 1.15, 0); auto.add(glas);
        for (const [rx, rz] of [[-1.2, -0.95], [1.2, -0.95], [-1.2, 0.95], [1.2, 0.95]]) { const rad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 14), toon(0x1c1a22)); rad.rotation.x = Math.PI / 2; rad.position.set(rx, 0.38, rz); auto.add(rad); }
        for (const z2 of [-0.6, 0.6]) {
          const sch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); sch.position.set(1.86, 0.65, z2); auto.add(sch);
          const rl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, 0.4), new THREE.MeshBasicMaterial({ color: 0xff2030 })); rl.position.set(-1.86, 0.65, z2); auto.add(rl);
        }
        auto.position.set(x0, 0, z0); auto.rotation.y = hash(cx, cz) < 0.5 ? 0 : Math.PI / 2; auto.rotation.y += rnd(-0.15, 0.15); gr.add(auto);
      } else {
        const kuebel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.1, 1.6), toon(0x7a7a90)); kuebel.position.set(x0, 0.55, z0 - 1); kuebel.castShadow = true; gr.add(kuebel);
        const erde = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 1.4), toon(0x4a3020)); erde.position.set(x0, 1.1, z0 - 1); gr.add(erde);
        for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), toon(0x3f8f3a)); b.position.set(x0 - 1.4 + i * 0.93, 1.45, z0 - 1); gr.add(b); }
        const bank = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.15, 0.7), toon(0xa8743c)); bank.position.set(x0, 0.55, z0 + 1); gr.add(bank);
        const lehne = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 0.12), toon(0xa8743c)); lehne.position.set(x0, 0.9, z0 + 1.35); gr.add(lehne);
      }
    }
    // Hohe Plattformen = Imbisswagen
    for (const [cx, cz] of zellen('h')) {
      const x0 = cx * Z + Z / 2, z0 = cz * Z + Z / 2;
      const w = new THREE.Mesh(new THREE.BoxGeometry(Z, 2.4, Z), toon(0xffffff, { map: tex(256, 160, (g, w2, h2) => {
        g.fillStyle = '#f6f0e0'; g.fillRect(0, 0, w2, h2); g.fillStyle = '#e8473f'; for (let x = 0; x < w2; x += 32) g.fillRect(x, 0, 16, 30);
        g.fillStyle = '#ffd23f'; g.fillRect(30, 50, 196, 60); g.fillStyle = '#3a2a1a'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.fillText('🌭 SNACKS', 128, 94);
      }) }));
      w.position.set(x0, 1.2, z0); w.castShadow = w.receiveShadow = true; gr.add(w);
      const dachKante = new THREE.Mesh(new THREE.BoxGeometry(Z + 0.3, 0.15, Z + 0.3), toon(0xe8473f)); dachKante.position.set(x0, 2.47, z0); gr.add(dachKante);
    }
    // Außen: Wolkenkratzer mit Fenstern und Antennen
    const turmTex = tex(64, 256, (g, w, h) => {
      g.fillStyle = '#161630'; g.fillRect(0, 0, w, h);
      for (let y = 4; y < h; y += 8) for (let x = 4; x < w; x += 8) if (Math.random() < 0.45) { g.fillStyle = wahl(['#ffe08a', '#a0f0ff', '#ff9fe0', '#fff2c0']); g.fillRect(x, y, 4, 5); }
    });
    const turmMat = toon(0xffffff, { map: turmTex, emissive: 0xffffff, emissiveMap: turmTex, emissiveIntensity: 0.7 });
    const turmGeos = [];
    for (let i = 0; i < 70; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(75, 170), x = MITTE.x + Math.cos(a) * d * 1.2, z = MITTE.z + Math.sin(a) * d * 0.85;
      const h = rnd(25, 90), b = rnd(8, 16);
      const g = new THREE.BoxGeometry(b, h, b); const uv = g.attributes.uv;
      for (let j = 0; j < uv.count; j++) { uv.setX(j, uv.getX(j) * b / 8); uv.setY(j, uv.getY(j) * h / 32); }
      g.translate(x, h / 2, z); turmGeos.push(g);
      if (Math.random() < 0.25) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 10, 6), toon(0x555566)); sp.position.set(x, h + 5, z); gr.add(sp); const l = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030 })); l.position.set(x, h + 10, z); gr.add(l); blink.push(l); }
    }
    gr.add(new THREE.Mesh(mergeGeometries(turmGeos), turmMat));
    const aussen = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), toon(0x2a2838)); aussen.rotation.x = -Math.PI / 2; aussen.position.set(MITTE.x, -0.05, MITTE.z); gr.add(aussen);
    // Riesige Werbetafel mit wechselnden Farben
    const tafel = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshBasicMaterial({ map: tex(512, 200, (g, w, h) => {
      g.fillStyle = '#1a0a2a'; g.fillRect(0, 0, w, h); g.font = 'bold 90px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = '#ff3fd0'; g.shadowBlur = 25; g.fillStyle = '#fff'; g.fillText('⚡ HELDENSTURM', w / 2, h / 2);
    }) }));
    tafel.position.set(MITTE.x, 40, -60); gr.add(tafel);
    anim.push((dt, t) => { tafel.material.color.setHSL((t * 0.05) % 1, 0.6, 0.75); });
    // Sterne
    const SN = 600, sp = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) { const a = rnd(0, Math.PI * 2), e = rnd(0.15, 1.4); sp[i * 3] = MITTE.x + Math.cos(a) * Math.cos(e) * 500; sp[i * 3 + 1] = Math.sin(e) * 500; sp[i * 3 + 2] = MITTE.z + Math.sin(a) * Math.cos(e) * 500; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    gr.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: true, fog: false })));
    // Mond
    const mond = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf0f0ff, fog: false })); mond.position.set(MITTE.x - 240, 280, MITTE.z - 180); gr.add(mond);
    // Fliegende Autos
    const flieger = [];
    for (let i = 0; i < 12; i++) {
      const f = new THREE.Group();
      const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 2.2, 4, 10), toon(wahl(autoFarben))); k.rotation.z = Math.PI / 2; f.add(k);
      const kuppel = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x9fd3f2)); kuppel.position.y = 0.45; f.add(kuppel);
      const unten = new THREE.Mesh(new THREE.CircleGeometry(1, 16), new THREE.MeshBasicMaterial({ color: wahl(neonFarben) })); unten.rotation.x = Math.PI / 2; unten.position.y = -0.82; f.add(unten);
      gr.add(f); flieger.push({ f, r: rnd(60, 140), h: rnd(25, 55), s: rnd(0.08, 0.18) * (Math.random() < 0.5 ? 1 : -1), p: rnd(0, 6) });
    }
    anim.push((dt, t) => {
      for (const o of flieger) { const a = t * o.s + o.p; o.f.position.set(MITTE.x + Math.cos(a) * o.r * 1.3, o.h + Math.sin(t + o.p) * 1.5, MITTE.z + Math.sin(a) * o.r); o.f.rotation.y = -a + (o.s > 0 ? 0 : Math.PI); }
    });
  }

  // ================================================================ 🍄
  function bauePilz() {
    boden(toon(0xffffff, { map: tex(512, 512, (g, w, h) => {
      g.fillStyle = '#5e8c3a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${rnd(30, 70) | 0},${rnd(80, 130) | 0},${rnd(20, 50) | 0},0.5)`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(20, 60), rnd(15, 40), 0, 0, 7); g.fill(); }
      for (let i = 0; i < 1400; i++) { g.strokeStyle = `rgba(${rnd(60, 130) | 0},${rnd(140, 200) | 0},${rnd(40, 80) | 0},0.7)`; g.lineWidth = 1.5; const x = rnd(0, w), y = rnd(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(4, 9)); g.stroke(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = wahl(['#ffffff', '#ffd23f', '#ff8fd0', '#9fd8ff']); g.beginPath(); g.arc(rnd(0, w), rnd(0, h), 3, 0, 7); g.fill(); }
    }) }), [W * Z / 8, T * Z / 8]);
    // Erdweg in der Mitte
    const weg = new THREE.Mesh(new THREE.PlaneGeometry(W * Z - 24, 7), toon(0xffffff, { transparent: true, map: tex(512, 64, (g, w, h) => { const gl = g.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, 'rgba(140,100,60,0)'); gl.addColorStop(0.25, 'rgba(140,100,60,0.9)'); gl.addColorStop(0.75, 'rgba(140,100,60,0.9)'); gl.addColorStop(1, 'rgba(140,100,60,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h); sprenkel(g, w, h, 300, ['rgba(90,60,30,0.6)', 'rgba(200,170,120,0.5)'], [2, 5]); }) }));
    weg.rotation.x = -Math.PI / 2; weg.position.set(MITTE.x, 0.012, MITTE.z); gr.add(weg);
    const varianten = [felsTex('#7a6a5a', '#5f9a3a'), felsTex('#6a6070', '#6aaa4a'), felsTex('#8a7560', '#4f8a32')].map(t => toon(0xffffff, { map: t }));
    baueWaende(gr, R, H, Z, { varianten, waehle: (cx, cz) => Math.floor(hash(Math.min(cx, W - 1 - cx) + 1, cz + 4) * 3), etage: null, dachMat: toon(0x5f9a3a), randMat: toon(0x4f8a32), randH: 0.5 });
    // Riesenpilze auf den Mauern
    const stiele = [], huete = [], tupfen = [], leuchtHuete = [];
    for (const [cx, cz] of zellen('#')) {
      const r = hash(cx * 13, cz * 17); if (r > 0.3) continue;
      const h = H[cz][cx], x = cx * Z + Z / 2 + rnd(-1, 1), z = cz * Z + Z / 2 + rnd(-1, 1), s = rnd(0.8, 1.5), hh = rnd(2.5, 5) * s;
      stiele.push(mtx(x, h + hh / 2, z, 0, s * 0.5, hh));
      const m = mtx(x, h + hh, z, rnd(0, 3), s * 2.6, s * 1.4);
      if (r < 0.12) leuchtHuete.push(m); else { huete.push(m); for (let i = 0; i < 6; i++) { const a = i + rnd(0, 0.5); tupfen.push(mtx(x + Math.cos(a) * s * 1.6, h + hh + s * 0.75, z + Math.sin(a) * s * 1.6, 0, s * 0.35, s * 0.15)); } }
    }
    const halbKugel = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    instanzen(gr, new THREE.CylinderGeometry(0.7, 1, 1, 12), toon(0xf6ecd8), stiele);
    instanzen(gr, halbKugel, toon(0xd8343a), huete);
    instanzen(gr, halbKugel, leucht(0x5ad0ff, 0.6), leuchtHuete);
    instanzen(gr, new THREE.SphereGeometry(1, 8, 6), toon(0xffffff), tupfen, false);
    // kleine leuchtende Pilze an den Mauern + Ranken
    const mini = [], miniStiel = [], ranken = [];
    plaetze.forEach(p => {
      const r = hash(p.cx * 3 + p.dz, p.cz * 11 + p.dx);
      if (r < 0.5) for (let i = 0; i < 3; i++) { const x = p.x + p.dx * 0.1 - p.dz * rnd(-1.4, 1.4), z = p.z + p.dz * 0.1 + p.dx * rnd(-1.4, 1.4), s = rnd(0.2, 0.45); miniStiel.push(mtx(x, s * 0.6, z, 0, s * 0.25, s * 1.2)); mini.push(mtx(x, s * 1.2, z, 0, s, s * 0.6)); }
      if (r > 0.6) { const h = H[p.cz + p.dz][p.cx + p.dx]; for (let i = 0; i < 3; i++) { const l = rnd(1.5, 3.5); ranken.push(mtx(p.x + p.dx * 0.27 - p.dz * rnd(-1.6, 1.6), h - l / 2, p.z + p.dz * 0.27 + p.dx * rnd(-1.6, 1.6), p.rot, 1, l)); } }
    });
    instanzen(gr, new THREE.CylinderGeometry(1, 1, 1, 8), toon(0xf6ecd8), miniStiel, false);
    const miniMat = leucht(0xb77bff, 0.9);
    instanzen(gr, halbKugel, miniMat, mini, false);
    instanzen(gr, new THREE.BoxGeometry(0.12, 1, 0.08), toon(0x3f7a2a), ranken, false);
    anim.push((dt, t) => { miniMat.emissiveIntensity = 0.7 + Math.sin(t * 2) * 0.35; });
    // Deckung: Baumstümpfe und moosige Felsen
    const rindeTex = tex(256, 128, (g, w, h) => { g.fillStyle = '#6b4a2b'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { g.fillStyle = `rgba(0,0,0,${rnd(0.1, 0.35)})`; g.fillRect(x + rnd(-2, 2), 0, rnd(2, 5), h); } g.fillStyle = '#5f9a3a'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 6, rnd(4, 18)); });
    const ringTex = tex(128, 128, (g) => { for (let r = 9; r > 0; r--) { g.fillStyle = r % 2 ? '#d9b27a' : '#c49a62'; g.beginPath(); g.arc(64, 64, r * 7, 0, 7); g.fill(); } });
    for (const [cx, cz] of zellen('b')) {
      const x0 = cx * Z + Z / 2, z0 = cz * Z + Z / 2;
      if (hash(cx * 2, cz) < 0.55) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.05, 1.2, 20), [toon(0xffffff, { map: rindeTex }), toon(0xffffff, { map: ringTex }), toon(0x6b4a2b)]);
        st.position.set(x0, 0.6, z0); st.castShadow = st.receiveShadow = true; gr.add(st);
        for (let i = 0; i < 4; i++) { const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 1.6, 8), toon(0x5a3d22)); const a = i * 1.57 + 0.4; w2.position.set(x0 + Math.cos(a) * 2, 0.25, z0 + Math.sin(a) * 2); w2.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); gr.add(w2); }
      } else {
        for (const [ox, oz] of [[-0.9, -0.9], [0.9, -0.6], [-0.5, 1], [1, 1]]) {
          const f = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15), toon(0x7a7a80, { flatShading: true })); f.scale.set(1, 0.6, 1); f.position.set(x0 + ox, 0.55, z0 + oz); f.rotation.y = rnd(0, 3); f.castShadow = true; gr.add(f);
          const mo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x5f9a3a)); mo.scale.set(1, 0.35, 1); mo.position.set(x0 + ox, 0.95, z0 + oz); gr.add(mo);
        }
      }
    }
    // Hohe Pilz-Plattformen
    for (const [cx, cz] of zellen('h')) {
      const x0 = cx * Z + Z / 2, z0 = cz * Z + Z / 2;
      const stiel = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 2.2, 14), toon(0xf6ecd8)); stiel.position.set(x0, 1.1, z0); stiel.castShadow = true; gr.add(stiel);
      const hut = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.45, 24), toon(0xd8343a)); hut.position.set(x0, 2.2, z0); hut.castShadow = hut.receiveShadow = true; gr.add(hut);
      for (let i = 0; i < 7; i++) { const t2 = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), toon(0xffffff)); t2.rotation.x = -Math.PI / 2; t2.position.set(x0 + Math.cos(i) * 1.4, 2.43, z0 + Math.sin(i) * 1.4); gr.add(t2); }
    }
    // Außen: dunkler Wald, riesige Pilze, Bäume
    const aussen = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), toon(0x3f6a2a)); aussen.rotation.x = -Math.PI / 2; aussen.position.set(MITTE.x, -0.05, MITTE.z); gr.add(aussen);
    const st2 = [], hu2 = [], hu2l = [], stamm = [], krone = [];
    for (let i = 0; i < 60; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(80, 170), x = MITTE.x + Math.cos(a) * d * 1.15, z = MITTE.z + Math.sin(a) * d * 0.8;
      if (i % 2) { const h = rnd(10, 32), s = h / 12; st2.push(mtx(x, h / 2, z, 0, s, h)); (i % 5 === 1 ? hu2l : hu2).push(mtx(x, h, z, rnd(0, 3), s * 5, s * 2.5)); }
      else { const h = rnd(14, 26); stamm.push(mtx(x, h / 2, z, 0, rnd(1.2, 2), h)); for (let j = 0; j < 4; j++) krone.push(mtx(x + rnd(-4, 4), h + rnd(-2, 4), z + rnd(-4, 4), 0, rnd(5, 8))); }
    }
    instanzen(gr, new THREE.CylinderGeometry(0.7, 1, 1, 12), toon(0xf6ecd8), st2);
    instanzen(gr, halbKugel, toon(0xd8343a), hu2);
    instanzen(gr, halbKugel, leucht(0x5ad0ff, 0.7), hu2l);
    instanzen(gr, new THREE.CylinderGeometry(0.6, 1, 1, 10), toon(0x5a3d22), stamm);
    instanzen(gr, new THREE.SphereGeometry(1, 10, 8), toon(0x2f5a2a), krone);
    // Glühwürmchen
    const N = 350, pos = new Float32Array(N * 3), basis = [];
    for (let i = 0; i < N; i++) { basis.push([rnd(0, W * Z), rnd(0.5, 7), rnd(0, T * Z), rnd(0, 6)]); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const fw = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xeaff7a, size: 0.22, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    fw.frustumCulled = false; gr.add(fw);
    anim.push((dt, t) => {
      for (let i = 0; i < N; i++) { const b = basis[i]; pos[i * 3] = b[0] + Math.sin(t * 0.5 + b[3]) * 1.5; pos[i * 3 + 1] = b[1] + Math.sin(t * 0.9 + b[3] * 2) * 0.6; pos[i * 3 + 2] = b[2] + Math.cos(t * 0.4 + b[3]) * 1.5; }
      fg.attributes.position.needsUpdate = true;
      fw.material.opacity = 0.6 + Math.sin(t * 3) * 0.35;
    });
  }

  return { gruppe: gr, update: (dt, t) => { for (const f of anim) f(dt, t); }, licht: k.licht };
}
