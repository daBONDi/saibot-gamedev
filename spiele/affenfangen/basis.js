// =====================================================================
//  ⛏️ BASIS + MINE: zusammen Beute sammeln, verkaufen, Werkzeug kaufen, die Mine öffnen – während Monster suchen
//  Der Gastgeber entscheidet alles (wunsch), alle sehen das Ergebnis (zeigen). Geld + Werkzeug merkt sich jeder selbst.
// =====================================================================
import { fotoMerken } from './texturen.js?v=2';

const OBEN_MONSTER = ['hunter', 'grimm', 'cyborg', 'grimm', 'hunter'];   // laufen in der Basis herum. Hunter HÖRT, alle anderen SEHEN
// ⛏️ Diese Monster laufen IMMER in der Mine herum: 3 vorne, 1 in der tiefen Mine, 1 in der Glutmine
const MINEN_MONSTER = [['grimm', 'mine', -26, -30], ['hunter', 'mine', 1, -33], ['cyborg', 'mine', 32, -29], ['grimm', 'tief', 2, -60], ['hunter', 'glut', 4, -95]];
export const MINEN_ZAHL = MINEN_MONSTER.length;
export const basisTyp = (i, n) => i >= n - MINEN_ZAHL ? MINEN_MONSTER[i - n + MINEN_ZAHL][0] : OBEN_MONSTER[i % OBEN_MONSTER.length];
const ZONEN = { oben: [-6, 30], mine: [-44, -14], tief: [-78, -50], glut: [-112, -84] };   // in diesem Stück (z) läuft es seine Runden
const ART = {
  dose: { name: '🥫 Dose', wert: 4 }, schluessel: { name: '🔧 Schraubenschlüssel', wert: 6 }, radio: { name: '📻 Altes Radio', wert: 12 },
  barren: { name: '🧈 Goldbarren', wert: 25 }, diamant: { name: '💎 Diamant', wert: 40 },
  lila: { name: '🟣 Lila Kristall', wert: 30 }, goldK: { name: '🟡 Kleines Gold', wert: 30 }, goldM: { name: '🟡 Gold', wert: 60 }, goldG: { name: '🟡 Riesen-Gold', wert: 100 },
  cyanK: { name: '🔷 Kleiner Cyanit', wert: 140 }, cyanM: { name: '🔷 Cyanit', wert: 280 }, cyanG: { name: '🔷 Riesen-Cyanit', wert: 450 },
  smaragdK: { name: '💚 Kleiner Smaragd', wert: 195 }, smaragdM: { name: '💚 Smaragd', wert: 390 }, smaragdG: { name: '💚 Riesen-Smaragd', wert: 670 },
  rubinK: { name: '❤️ Kleiner Rubin', wert: 230 }, rubinM: { name: '❤️ Rubin', wert: 470 }, rubinG: { name: '❤️ Riesen-Rubin', wert: 800 },
  sonneK: { name: '🧡 Kleiner Sonnenstein', wert: 420 }, sonneM: { name: '🧡 Sonnenstein', wert: 850 }, sonneG: { name: '🧡 Riesen-Sonnenstein', wert: 1450 },
  sicherung: { name: '🔋 Sicherung', wert: 0 }, karte: { name: '💳 Schlüsselkarte', wert: 0 },
};
const HACKEN = [null, { name: 'Holz-Spitzhacke', kraft: 1, farbe: 0x9a6a3a }, { name: 'Metall-Spitzhacke', kraft: 2, farbe: 0xb8c2cc }, { name: 'Obsidian-Spitzhacke', kraft: 4, farbe: 0x3a2458 }, { name: 'Glut-Spitzhacke', kraft: 4, farbe: 0xff6a1a }];
const WAREN = [
  { id: 'h1', text: '⛏️ Holz-Spitzhacke', kurz: '⛏️ Holz', preis: 50, stufe: 1 }, { id: 'h2', text: '⛏️ Metall-Spitzhacke', kurz: '⛏️ Metall', preis: 400, stufe: 2 },
  { id: 'h3', text: '⛏️ Obsidian-Spitzhacke', kurz: '⛏️ Obsidian', preis: 800, stufe: 3 }, { id: 'h4', text: '⛏️ Glut-Spitzhacke', kurz: '⛏️ Glut', preis: 5000, stufe: 4 },
  { id: 'r', text: '🎒 Rucksack (20 Sachen)', kurz: '🎒 Rucksack', preis: 180 }, { id: 't', text: '📱 Karten-Tablet', kurz: '📱 Tablet', preis: 60 },
  { id: 'd', text: '🧨 Dynamit', kurz: '🧨 Dynamit', preis: 40, viele: 5 }, { id: 'f', text: '🪤 Bärenfalle', kurz: '🪤 Falle', preis: 60, viele: 3 },
];
const KAUF_TIPP = { h1: 'R = zuschlagen (in der Mine)', h2: 'R = zuschlagen (in der Mine)', h3: 'R = zuschlagen (in der Mine)', h4: 'Damit gehen auch Rubine und Sonnensteine kaputt!', r: 'Jetzt passen 20 Sachen rein', t: 'T = Karte zeigen: rot = Monster, blau = Freunde', d: 'G = werfen: sprengt Kristalle und haut Monster weg', f: 'F = hinlegen: hält ein Monster 8 Sekunden fest' };
const TIEF_LEVEL = { tief: 5, glut: 10 }, LEVEL_PREIS = 100, FALLE_HAELT = 8, ZUENDER = 2.2;
const ERZ_HP = 4, ERZ_WEG = 100, OHNE_RUCKSACK = 4, MIT_RUCKSACK = 20, TOR_HAELT = 4;

export function basisBauen(w) {
  const { THREE, kiste, deko, boden, malTextur, flecken, zufall, gruppe, koll, fassbar } = w;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tA = V(), tB = V(), tC = V(), strahl = new THREE.Raycaster();

  // ---------- Texturen + Materialien ----------
  const TEX = {
    beton: malTextur(256, (g, n, z) => { g.fillStyle = '#6d7072'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#5c5f61', '#7c8082', '#4d5052'], 200, 2, 14); g.fillStyle = '#4a4d4f'; g.fillRect(0, 0, n, 2); g.fillRect(0, 0, 2, n); }),
    wand: malTextur(256, (g, n, z) => { g.fillStyle = '#93a096'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#849187', '#a2aea4', '#717d73'], 120, 3, 16); }),
    fels: malTextur(256, (g, n, z) => { g.fillStyle = '#5a5058'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#483f48', '#6c6068', '#3a333c'], 320, 3, 18); }),
    spind: malTextur(128, (g, n) => { g.fillStyle = '#4a6f8c'; g.fillRect(0, 0, n, n); for (let x = 0; x < n; x += 32) { g.fillStyle = '#2c475c'; g.fillRect(x, 0, 3, n); for (let k = 0; k < 4; k++) g.fillRect(x + 10, 12 + k * 6, 14, 2); g.fillStyle = '#c8d2d8'; g.fillRect(x + 25, 62, 3, 10); } }),
    warn: malTextur(64, (g, n) => { g.fillStyle = '#e8b820'; g.fillRect(0, 0, n, n); g.fillStyle = '#1c1c1c'; for (let i = -n; i < n * 2; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, 0); g.lineTo(i + 16 + n, n); g.lineTo(i + n, n); g.fill(); } }),
    draussen: malTextur(256, (g, n) => {   // Blick nach draußen auf die Lobby-Lichtung
      const h = g.createLinearGradient(0, 0, 0, n * 0.65); h.addColorStop(0, '#6fc0f5'); h.addColorStop(1, '#dff6ff'); g.fillStyle = h; g.fillRect(0, 0, n, n);
      g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(190, 50, 22, 0, 7); g.fill(); g.fillStyle = '#7a5230'; g.fillRect(0, 120, n, 48); g.fillStyle = '#5f3f24'; for (let x = 0; x < n; x += 20) g.fillRect(x, 120, 3, 48);
      g.fillStyle = '#6fae48'; g.fillRect(0, 166, n, n); g.fillStyle = '#8a5a32'; g.fillRect(70, 60, 22, 118); g.fillStyle = '#3f8a2e'; for (const [x, y, q] of [[50, 60, 30], [82, 40, 36], [114, 62, 30]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
      g.fillStyle = '#c9a878'; g.beginPath(); g.moveTo(108, 168); g.lineTo(150, 168); g.lineTo(200, n); g.lineTo(56, n); g.fill();
    }),
    tor: malTextur(64, (g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.fillStyle = '#b5b5b5'; for (let y = 0; y < n; y += 16) g.fillRect(0, y, n, 5); }),
  };
  fotoMerken({ beton: [TEX.beton], putz: [TEX.wand], fels: [TEX.fels] });
  const M = o => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const MAT = {
    beton: M({ map: TEX.beton }), wand: M({ map: TEX.wand }), weiss: M({ map: TEX.wand, color: new THREE.Color(1.75, 1.72, 1.8) }), streif: M({ color: 0x2f8ac8, roughness: 0.5 }), rot: M({ map: TEX.wand, color: 0xd06a58 }), decke: M({ map: TEX.beton, color: 0x9a9c9e }), fels: M({ map: TEX.fels, roughness: 1 }),
    spind: M({ map: TEX.spind, metalness: 0.3, roughness: 0.6 }), warn: M({ map: TEX.warn }), tor: M({ map: TEX.tor, color: 0xaab6be, metalness: 0.2, roughness: 0.5 }), garage: M({ map: TEX.tor, color: 0xe8842a }),
    metall: M({ color: 0x7d8890, metalness: 0.25, roughness: 0.45 }), dunkel: M({ color: 0x3a4148 }), holz: M({ color: 0x8a6238 }), karton: M({ color: 0xb48a56 }), gruen: M({ color: 0x3f8a4c, metalness: 0.3, roughness: 0.5 }), blau: M({ color: 0x2f62c8, metalness: 0.3, roughness: 0.4 }),
    lampe: M({ color: 0xfff6dc, emissive: 0xfff0c8, emissiveIntensity: 1.5 }), flacker: M({ color: 0xfff6dc, emissive: 0xfff0c8, emissiveIntensity: 1.5 }), sicher: M({ color: 0x5fff9a, emissive: 0x2fe070, emissiveIntensity: 1.4 }), glas: M({ color: 0xbfe6ff, emissive: 0x3a78b0, emissiveIntensity: 0.7 }),
    gold: M({ color: 0xffc933, emissive: 0x7a4a00, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.3 }), diamant: M({ color: 0xbff4ff, emissive: 0x3ab8d8, emissiveIntensity: 0.6, roughness: 0.1 }), lila: M({ color: 0xb56bff, emissive: 0x7a22d8, emissiveIntensity: 0.9, roughness: 0.2 }),
    glut: M({ map: TEX.fels, color: 0xff9a80, roughness: 1 }), cyan: M({ color: 0x4ae0ff, emissive: 0x0a90c0, emissiveIntensity: 0.9, roughness: 0.15 }), smaragd: M({ color: 0x3aff8a, emissive: 0x0a9a40, emissiveIntensity: 0.8, roughness: 0.15 }), rubin: M({ color: 0xff3a5a, emissive: 0xb00828, emissiveIntensity: 0.9, roughness: 0.15 }), sonne: M({ color: 0xffa030, emissive: 0xd05800, emissiveIntensity: 1, roughness: 0.15 }),
    rotAn: M({ color: 0xff4a3a, emissive: 0xd81808, emissiveIntensity: 1 }), gruenAn: M({ color: 0x5aff7a, emissive: 0x10c038, emissiveIntensity: 1 }), schwarz: M({ color: 0x1c1420, roughness: 0.2, metalness: 0.4 }),
  };
  const G = { kugel: new THREE.IcosahedronGeometry(1, 0), kegel: new THREE.ConeGeometry(1, 1, 5), box: new THREE.BoxGeometry(1, 1, 1), zyl: new THREE.CylinderGeometry(1, 1, 1, 12), okta: new THREE.OctahedronGeometry(1) };
  const neuGeo = () => { for (const k in G) G[k] = G[k].clone(); };   // karteLaden räumt Geometrien weg → frische Kopien
  const teil = (g, geo, mat, x, y, z, a, b, c) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(a, b, c); g.add(m); return m; };

  // 🛒 Die Lore kommt als 3D-Datei (gebaut mit Sculta, Bauplan in werkzeuge/lore)
  let loreVorlage = null;
  function loreStellen(x, z) {
    const platz = new THREE.Group(); platz.position.set(x, 0, z); platz.scale.setScalar(0.65); gruppe.add(platz);
    loreVorlage = loreVorlage || import('three/addons/loaders/GLTFLoader.js').then(m => new m.GLTFLoader().loadAsync('assets/models/lore_v8.glb')).then(g => {
      const weg = [];   // Sticker sollen nicht auf der Lore sein
      g.scene.traverse(o => { if (o.isMesh) { o.material.metalness = Math.min(o.material.metalness, 0.25); if (o.material.name.startsWith('sticker')) weg.push(o); } });
      for (const o of weg) o.removeFromParent();   // sonst ohne Spiegelung fast schwarz
      return g.scene;
    });
    loreVorlage.then(vorlage => {
      if (!platz.parent) return;   // Karte schon gewechselt
      const lore = vorlage.clone();
      lore.traverse(o => { if (o.isMesh) { o.geometry = o.geometry.clone(); o.castShadow = o.receiveShadow = true; } });   // Kopie: beim Kartenwechsel wird sie weggeräumt
      platz.add(lore);
    }).catch(e => { loreVorlage = null; console.warn('Lore lädt nicht', e); });
  }

  // ---------- Bau-Helfer ----------
  const H = 5, D = 0.2, TH = 2.7;   // Raumhöhe, halbe Wanddicke, Türhöhe
  const wandX = (z, x0, x1, tueren = [], mat = MAT.wand) => {
    let x = x0; for (const [m, b] of [...tueren].sort((a, c) => a[0] - c[0])) { if (m - b / 2 > x) kiste(x, 0, z - D, m - b / 2, H, z + D, mat); kiste(m - b / 2, TH, z - D, m + b / 2, H, z + D, mat); x = m + b / 2; }
    if (x < x1) kiste(x, 0, z - D, x1, H, z + D, mat);
  };
  const wandZ = (x, z0, z1, tueren = [], mat = MAT.wand) => {
    let z = z0; for (const [m, b] of [...tueren].sort((a, c) => a[0] - c[0])) { if (m - b / 2 > z) kiste(x - D, 0, z, x + D, H, m - b / 2, mat); kiste(x - D, TH, m - b / 2, x + D, H, m + b / 2, mat); z = m + b / 2; }
    if (z < z1) kiste(x - D, 0, z, x + D, H, z1, mat);
  };
  const schild = (zeilen, x, y, z, ry, b, h, farbe = '#fff', grund = '#1d2a24') => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / b); const g = c.getContext('2d');
    g.fillStyle = grund; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = farbe; g.lineWidth = 8; g.strokeRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = farbe; g.textAlign = 'center'; g.textBaseline = 'middle'; const zh = (c.height - 30) / zeilen.length;
    zeilen.forEach((t, i) => { let gr = zh * 0.72; g.font = `bold ${gr}px sans-serif`; const l = g.measureText(t).width; if (l > 460) { gr *= 460 / l; g.font = `bold ${gr}px sans-serif`; } g.fillText(t, 256, 15 + zh * (i + 0.5)); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = deko(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t }), x, y, z, false); m.rotation.y = ry; return m;
  };
  const regal = (x0, z0, x1, z1) => {   // Regal zum Hochklettern, oben und auf den Brettern liegt Beute
    for (const y of [0.85, 1.85, 2.85]) { kiste(x0, y, z0, x1, y + 0.08, z1, MAT.metall, 'metall'); for (const f of [0.2, 0.75]) PL.beute.push([(x0 + x1) / 2, y + 0.24, z0 + (z1 - z0) * f]); }
    for (const z of [z0, z1 - 0.1]) kiste(x0, 0, z, x1, 2.85, z + 0.1, MAT.metall, 'metall');
  };
  let levelTafel = null, levelOrt = [3.2, 2, 41.75, Math.PI];
  const levelMalen = () => { if (levelTafel) { gruppe.remove(levelTafel); levelTafel.geometry.dispose(); levelTafel.material.map.dispose(); } levelTafel = schild(['⛏️ Minen-Stufe ' + ich.l, 'Stufe ' + (ich.l + 1) + ' = ' + ich.l * LEVEL_PREIS + ' 🔩', '💚 ab 5 · 🔥 ab 10'], ...levelOrt, 2.8, 1.5, '#ffe07a', '#2c1a3c'); };
  const lampe = (x, z, flackert) => deko(new THREE.BoxGeometry(1.8, 0.08, 0.35), flackert ? MAT.flacker : MAT.lampe, x, H - 0.06, z, false);

  // ---------- Zustand ----------
  const LAGER = { x: -28, z: -10, r: 4.2 };                          // 🟢 sicherer Platz am Minen-Eingang
  const imLager = (x, z, rand = 0) => z < -5.9 && Math.hypot(x - LAGER.x, z - LAGER.z) < LAGER.r + rand;
  let heimWar = false, warDrin = false, drinT = -1e9;
  const PL = { beute: [], tische: [], tresor: [], erz: [] };         // Plätze (bei allen gleich)
  const tueren = new Map();                                          // Tore, Minentür, Tresortür
  const dinge = new Map();                                           // Beute: nr → { nr, art, p, von, mesh }
  let erze = [], sicherungen = 0, naechste = 1, beuteT = 0, tresorT = 0, licht = null, kastenLicht = [], leserLicht = null, warenMesh = [];
  const ich = { g: 0, h: 0, r: 0, t: 0, d: 0, f: 0, l: 1 };          // 🔩 Schrauben, Spitzhacke, Rucksack, Tablet, Dynamit, Fallen, Level
  try { const s = JSON.parse(localStorage.getItem('affenfangen-basis')) || {}; ich.g = Math.max(0, Math.floor(+s.g || 0)); ich.h = Math.max(0, Math.min(4, Math.floor(+s.h || 0))); ich.r = s.r ? 1 : 0; ich.t = s.t ? 1 : 0; for (const [k, a, b] of [['d', 0, 5], ['f', 0, 3], ['l', 1, 99]]) ich[k] = Math.max(a, Math.min(b, Math.floor(+s[k] || a))); } catch (e) { /* egal */ }
  const merken = () => { try { localStorage.setItem('affenfangen-basis', JSON.stringify(ich)); } catch (e) { /* egal */ } };

  const tuerBauen = (id, typ, x0, z0, x1, z1, mat) => {
    const mesh = kiste(x0, 0, z0, x1, TH, z1, mat, 'metall'), k = koll[koll.length - 1]; k.tuer = typ;
    tueren.set(id, { id, typ, mesh, k, zu: typ !== 'tor', o: typ === 'tor' ? 1 : 0, bruch: 0, knoepfe: [] });
  };
  const knopf = (t, x, z) => { const m = deko(new THREE.BoxGeometry(0.28, 0.28, 0.28), MAT.gruenAn, x, 1.35, z, false); tueren.get(t).knoepfe.push(m); };

  // ---------- 🕳️ Mine: Höhlen (Kreise) + Gänge, der Rest ist Fels ----------
  const NORD = -112, NJ = 53;   // ganz hinten, so viele Fels-Reihen
  const HOEHLEN = [[-28, -10, 3.4], [-31, -17, 4.6], [-39, -26, 4], [-26, -30, 5.6], [-37, -39, 4], [-12, -27, 3.6], [1, -33, 6], [16, -25, 4.2], [26, -13, 5], [32, -29, 6], [15, -40, 4], [40, -17, 3.4],
    [15, -53, 4.5], [2, -60, 6], [28, -62, 5.5], [-14, -56, 4.5], [-26, -68, 6], [14, -73, 5], [38, -72, 4.5], [-12, -74, 4.4],          // 💚 tiefe Mine (ab Nr. 12)
    [-15, -90, 5.5], [4, -95, 6.5], [24, -92, 5.5], [-32, -98, 5.5], [14, -105, 4.5], [36, -102, 5]];                                       // 🔥 Glutmine (ab Nr. 20)
  const GAENGE = [[0, 1], [1, 2], [1, 3], [2, 4], [4, 3], [3, 5], [5, 6], [6, 7], [7, 8], [7, 9], [6, 10], [10, 9], [8, 11], [11, 9], [10, 12], [12, 13], [12, 14], [13, 15], [15, 16], [13, 17], [14, 17], [14, 18], [13, 19], [16, 19], [19, 20], [20, 21], [21, 22], [20, 23], [21, 24], [22, 25], [24, 25]];
  const inHoehle = (x, z) => {
    if (z > -6.2 || Math.abs(x) > 45 || z < NORD + 1 || (Math.abs(x) < 8.5 && z > -19.5)) return false;
    if (z < -44 && z > -49.9) return Math.abs(x - 15) < 1; if (z < -78.5 && z > -84) return Math.abs(x + 15) < 1;   // enge Stellen mit Türen
    if (HOEHLEN.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return true;
    return GAENGE.some(([p, q]) => { const [ax, az] = HOEHLEN[p], [bx, bz] = HOEHLEN[q], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < 1.9; });
  };
  function mineBauen() {
    const z = zufall(4711), C = 2, offen = (i, j) => inHoehle(-46 + (i + 0.5) * C, NORD + (j + 0.5) * C), rand = [];
    for (let j = 0; j < NJ; j++) {
      let i = 0;
      while (i < 46) {
        const x = -46 + (i + 0.5) * C, zz = NORD + (j + 0.5) * C, tresor = Math.abs(x) < 7 && zz > -18;
        if (offen(i, j) || tresor) { if (offen(i, j)) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!offen(i + a, j + b) && j + b < NJ) rand.push([x, zz, a, b]); i++; continue; }
        let e = i + 1; while (e < 46 && !offen(e, j) && !(Math.abs(-46 + (e + 0.5) * C) < 7 && zz > -18)) e++;
        // nur Fels bauen, den man sehen kann (neben einem offenen Feld)
        let sichtbar = false; for (let k = i; k < e && !sichtbar; k++) sichtbar = offen(k, j - 1) || offen(k, j + 1) || offen(k - 1, j) || offen(k + 1, j);
        if (sichtbar) FERN.push(kiste(-46 + i * C, 0, NORD + j * C, -46 + e * C, H, NORD + (j + 1) * C, zz < -82 ? MAT.glut : MAT.fels));
        i = e;
      }
    }
    kiste(-46, H - 0.4, -46, 46, H + 0.4, -19, MAT.fels); kiste(-46, H - 0.4, -82, 46, H + 0.4, -46, MAT.fels); kiste(-46, H - 0.4, NORD, 46, H + 0.4, -82, MAT.glut); kiste(-46, H - 0.4, -19, -7.2, H + 0.4, -6.2, MAT.fels); kiste(7.2, H - 0.4, -19, 46, H + 0.4, -6.2, MAT.fels);
    const f = deko(new THREE.PlaneGeometry(92, 106), M({ map: TEX.fels, color: 0xb8a8a0 }), 0, 0.012, -59.2, false); f.rotation.x = -Math.PI / 2;
    f.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? 53 : 46); });
    // Felsbrocken an den Wänden + Tropfsteine, damit es nicht eckig aussieht
    const steine = new THREE.InstancedMesh(G.kugel, MAT.fels, rand.length * 2), zapfen = new THREE.InstancedMesh(G.kegel, MAT.fels, rand.length), o = new THREE.Object3D();
    rand.forEach(([x, zz, a, b], k) => {
      for (let q = 0; q < 2; q++) { o.position.set(x + a * 1.15 + (b ? (z() - 0.5) * 1.8 : 0), q ? 2.6 + z() * 2 : 0.3 + z() * 0.8, zz + b * 1.15 + (a ? (z() - 0.5) * 1.8 : 0)); o.rotation.set(z() * 6, z() * 6, z() * 6); o.scale.set(0.5 + z() * 0.5, 0.5 + z() * 0.6, 0.5 + z() * 0.5); o.updateMatrix(); steine.setMatrixAt(k * 2 + q, o.matrix); }
      const l = 0.5 + z() * 1.1; o.position.set(x + (z() - 0.5) * 1.6, H - 0.4 - l / 2, zz + (z() - 0.5) * 1.6); o.rotation.set(Math.PI, 0, 0); o.scale.set(0.16 + z() * 0.12, l, 0.16 + z() * 0.12); o.updateMatrix(); zapfen.setMatrixAt(k, o.matrix);
    });
    gruppe.add(steine, zapfen);
    // 💎 Erz: am Rand der Höhlen, je tiefer desto wertvoller
    const gemischt = rand.map(r => [z(), r]).sort((a, b) => a[0] - b[0]).map(r => r[1]);
    for (const [von, bis, wieviel, arten] of [[-44, -6, 34, x => z() < (x > -8 ? 0.55 : 0.18) ? 'gold' : 'lila'], [-78.5, -50, 24, () => z() < 0.6 ? 'cyan' : 'smaragd'], [NORD, -84, 16, () => z() < 0.65 ? 'rubin' : 'sonne']]) {
      let n = 0;
      for (const [x, zz, a, b] of gemischt) {
        if (n >= wieviel) break; if (zz < von || zz > bis) continue;
        const p = [x + a * 0.45, 0, zz + b * 0.45];
        if (zz > -13 && x < 0 || PL.erz.some(e => Math.hypot(e.p[0] - p[0], e.p[2] - p[2]) < 3)) continue;
        PL.erz.push({ p, art: arten(x), dreh: z() * 6 }); n++;
      }
    }
    LAMPEN.length = 0; LAMPEN.push([-31, -17, 0xffb870], [-26, -30, 0xb080ff], [1, -33, 0xffc060], [32, -28, 0xb080ff], [15, -53, 0x60ffd0], [2, -60, 0x50c8ff], [28, -62, 0x60ff90], [-26, -68, 0x50c8ff], [14, -73, 0x60ff90], [-15, -90, 0xff7030], [4, -95, 0xff5020], [24, -92, 0xff7030], [-32, -98, 0xff5020], [36, -102, 0xff9040]);
    lichter4 = [0, 1, 2, 3].map(k => { const l = new THREE.PointLight(LAMPEN[k][2], 14, 17, 1.4); l.position.set(LAMPEN[k][0], 3.5, LAMPEN[k][1]); gruppe.add(l); return l; });   // nur 4 echte Lichter, sie wandern dorthin, wo du bist
    // 🔒 Türen in die Tiefe + 🛗 Aufzüge zurück nach oben
    for (const [id, x, zz, t] of [['tief', 15, -47, '💚 TIEFE MINE'], ['glut', -15, -81, '🔥 GLUTMINE']]) { kiste(x - 1, TH, zz - 0.3, x + 1, H, zz + 0.3, MAT.metall, 'metall'); tuerBauen(id, id, x - 1, zz - 0.2, x + 1, zz + 0.2, MAT.warn); schild([t, 'ab Stufe ' + TIEF_LEVEL[id]], x, 3.4, zz + 0.32, 0, 1.9, 0.8, '#ffd23f', '#2a1c08'); }
    // 🟢 Lager am Minen-Eingang: sicherer Platz, Recycler und der Ausgang zur Lobby
    kiste(-31.9, 0, -10.9, -30.7, 1.4, -9.1, MAT.gruen, 'metall'); deko(new THREE.BoxGeometry(0.06, 0.5, 1.2), MAT.sicher, -30.66, 0.9, -10, false); schild(['♻️ RECYCLER', 'Beute → 🔩 Schrauben'], -30.7, 2.2, -10, Math.PI / 2, 2.2, 0.8, '#8dffa8');
    if (!w.inLobby()) {   // Ausgang zur Lobby (in der Lobby selbst geht man einfach durchs Tor)
      for (const d of [-1.3, 1.3]) kiste(-25.2, 0, -10 + d - 0.15, -24.7, 2.9, -10 + d + 0.15, MAT.holz, 'holz'); kiste(-25.2, 2.75, -11.45, -24.7, 3.05, -8.55, MAT.holz, 'holz');
      const hell = deko(new THREE.PlaneGeometry(2.4, 2.75), new THREE.MeshBasicMaterial({ map: TEX.draussen }), -24.75, 1.4, -10, false); hell.rotation.y = -Math.PI / 2; schild(['🏠 ZUR LOBBY', 'Beute wird verkauft'], -25.25, 3.5, -10, -Math.PI / 2, 2.6, 0.8, '#8dffa8');
    }
    const ring = deko(new THREE.TorusGeometry(LAGER.r, 0.06, 6, 60), MAT.sicher, LAGER.x, 0.05, LAGER.z, false); ring.rotation.x = Math.PI / 2;
    LIFTE.length = 0; for (const [x, zz] of [[28, -62], [24, -92]]) { deko(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 24), MAT.warn, x, 0.07, zz, false); deko(new THREE.BoxGeometry(0.3, 1.3, 0.3), MAT.metall, x, 0.65, zz); deko(new THREE.BoxGeometry(0.34, 0.3, 0.34), MAT.gruenAn, x, 1.3, zz, false); LIFTE.push(V(x, 1.3, zz)); }
  }
  const FERN = [], LAMPEN = [], LIFTE = []; let lichter4 = [], fernT = 0;
  const STEIN = { cyan: 'cyan', smaragd: 'smaragd', rubin: 'rubin', sonne: 'sonne' };   // Erz-Art → Material
  const erzMesh = e => {
    const g = new THREE.Group(), z = zufall(Math.round(e.p[0] * 13 + e.p[2] * 7));
    if (STEIN[e.art]) for (let k = 0; k < 6; k++) { const a = z() * 6.28, q = z() * 0.4, m = teil(g, G.okta, MAT[STEIN[e.art]], Math.cos(a) * q, 0.3 + z() * 0.35, Math.sin(a) * q, 0.16 + z() * 0.1, 0.35 + z() * 0.35, 0.16 + z() * 0.1); m.rotation.set((z() - 0.5) * 1.1, z() * 6, (z() - 0.5) * 1.1); }
    else if (e.art === 'lila') for (let k = 0; k < 6; k++) { const m = teil(g, G.kegel, MAT.lila, (z() - 0.5) * 0.8, 0.35 + z() * 0.2, (z() - 0.5) * 0.8, 0.13 + z() * 0.1, 0.8 + z() * 0.7, 0.13 + z() * 0.1); m.rotation.set((z() - 0.5) * 0.9, z() * 6, (z() - 0.5) * 0.9); }
    else { teil(g, G.kugel, MAT.fels, 0, 0.4, 0, 0.6, 0.6, 0.6); for (let k = 0; k < 8; k++) { const a = z() * 6.28, h = 0.15 + z() * 0.75, r = Math.sqrt(Math.max(0.05, 0.36 - (h - 0.4) ** 2)); teil(g, G.kugel, MAT.gold, Math.cos(a) * r, h, Math.sin(a) * r, 0.15, 0.13, 0.15); } }
    g.position.set(...e.p); g.rotation.y = e.dreh; gruppe.add(g); return g;
  };

  // 🛒 Laden-Tisch: xf = vordere Kante, s = -1 schaut nach links (Basis), +1 nach rechts (Lobby)
  function ladenBauen(xf, z0, s) {
    const hinten = xf - s * 1.5, ry = s * Math.PI / 2;
    kiste(Math.min(xf, hinten), 0, z0, Math.max(xf, hinten), 1, z0 + 9, MAT.holz, 'holz'); schild(['🛒 LADEN', 'Hand drauf = kaufen'], s < 0 ? 7.77 : hinten + 0.08, 3.4, z0 + 4.5, ry, 3.4, 1, '#ffd23f', '#3a2410');
    WAREN.forEach((a, i) => {
      const z = z0 + 0.6 + i * 1.12, g = a.stufe ? hackeMesh(a.stufe) : a.id === 'r' ? rucksackMesh() : a.id === 'd' ? dynMesh() : a.id === 'f' ? fallenMesh() : tabletMesh();
      schild([a.kurz, a.preis + ' 🔩'], xf + s * 0.03, 0.55, z, ry, 1.06, 0.7, '#fff', '#5a3a1c');
      g.position.set(xf - s * 0.7, a.stufe ? 1.5 : a.id === 'f' ? 1.1 : 1.35, z); if (a.stufe) g.rotation.set(0, Math.PI / 2, 0.35); else if (s > 0) g.rotation.y = Math.PI; if (a.id === 'f') g.scale.setScalar(0.7); gruppe.add(g); warenMesh.push({ ware: a, p: V(xf - s * 0.5, 1.4, z) });
    });
  }
  // 🏠 Die LOBBY ist ein weißer Bunker, und die Mine liegt gleich daneben (Südwand, offenes Tor). Hier: Wände, Laden, Recycler, Level-Tafel + ganze Mine
  function lobbyBauen() {
    neuGeo(); warenMesh = []; for (const l of Object.values(PL)) l.length = 0;
    tueren.clear(); dinge.clear(); erze = []; kastenLicht = []; leserLicht = null; netz = null; sicherungen = 2; FERN.length = 0; fallen.clear(); bomben.length = 0;
    const X0 = -43, X1 = -13, Z0 = -5, Z1 = 25, HL = 7, X = -28;
    boden(MAT.beton, 'stein', 240, 120);
    kiste(X0 - 1, 0, Z0 - 1, X0, HL, Z1 + 1, MAT.weiss); for (const [a, b, y] of [[Z0 - 1, 15.5, 0], [18.5, Z1 + 1, 0], [15.5, 18.5, TH]]) kiste(X1, y, a, X1 + 1, HL, b, MAT.weiss); for (const [a, b, y] of [[X0, -39, 0], [-33.5, X1, 0], [-39, -33.5, 3.6]]) kiste(a, y, Z1, b, HL, Z1 + 1, MAT.weiss);   // Südwand mit Tür zum 👹 Monster-Raum
    kiste(X0, 0, Z0 - 1, X - 1.5, HL, Z0, MAT.weiss); kiste(X + 1.5, 0, Z0 - 1, X1, HL, Z0, MAT.weiss); kiste(X - 1.5, 3, Z0 - 1, X + 1.5, HL, Z0, MAT.weiss);
    kiste(X0 - 1, HL, Z0 - 1, X1 + 1, HL + 0.4, Z1 + 1, MAT.weiss);
    for (const x of [-38, -28, -18]) for (const z of [0, 7, 14, 21]) deko(new THREE.BoxGeometry(2.4, 0.1, 0.5), MAT.lampe, x, HL - 0.06, z, false);
    for (const [w0, x, z, b, t] of [[0, X0 + 0.03, 10, 0.06, 30], [0, X1 - 0.03, 10, 0.06, 30], [0, -41, Z1 - 0.03, 4, 0.06], [0, -23.25, Z1 - 0.03, 20.5, 0.06]]) deko(new THREE.BoxGeometry(b, 0.35, t), MAT.streif, x, 0.9, z, false);   // farbiger Streifen rundherum
    // Säulen mit Laufstegen zum Klettern, Rohre an der Decke
    for (const x of [X - 6.4, X + 6.4]) { for (const z of [4.2, 20.6]) kiste(x - 0.4, 0, z - 0.4, x + 0.4, HL, z + 0.4, MAT.weiss); kiste(x - 0.9, 4.2, 3.2, x + 0.9, 4.4, 21.6, MAT.metall, 'metall'); for (const d of [-0.85, 0.85]) kiste(x + d - 0.04, 5, 3.2, x + d + 0.04, 5.1, 21.6, MAT.warn, 'metall'); }
    for (const x of [-41.8, -14.2]) { const m = deko(G.zyl, MAT.metall, x, 6.4, 10, false); m.scale.set(0.16, 30, 0.16); m.rotation.x = Math.PI / 2; }
    // 🛒 Laden, ⭐ Level, ♻️ Recycler an der Westwand
    ladenBauen(X0 + 1.6, 2.6, 1);
    levelTafel = null; levelOrt = [X0 + 0.08, 2.1, 14, Math.PI / 2]; LEVEL.set(X0 + 0.2, 2, 14); levelMalen();
    kiste(X0 + 0.1, 0, 16.5, X0 + 2, 1.5, 19.5, MAT.gruen, 'metall'); deko(new THREE.BoxGeometry(0.06, 0.5, 1.6), MAT.sicher, X0 + 2.03, 0.9, 18, false); schild(['♻️ RECYCLER', 'Beute → 🔩 Schrauben'], X0 + 0.08, 3.1, 18, Math.PI / 2, 3, 1, '#8dffa8');
    // ⛏️ Das Minen-Tor: Felsen, Holzbalken, Schienen und eine Lore
    const z = zufall(88);
    for (let k = 0; k < 22; k++) { const a = k / 21 * Math.PI, m = deko(G.kugel, MAT.fels, X - Math.cos(a) * 1.95, 0.3 + Math.sin(a) * 3.1, Z0 + 0.1 + z() * 0.2); m.scale.setScalar(0.35 + z() * 0.25); m.rotation.set(z() * 6, z() * 6, z() * 6); }
    for (const d of [-1.4, 1.4]) deko(new THREE.BoxGeometry(0.24, 2.9, 0.3), MAT.holz, X + d, 1.45, Z0 + 0.35); deko(new THREE.BoxGeometry(3.2, 0.3, 0.34), MAT.holz, X, 2.9, Z0 + 0.37);
    for (const d of [-0.5, 0.5]) deko(new THREE.BoxGeometry(0.09, 0.08, 14), MAT.metall, X + d, 0.1, -5, false); for (let k = 0; k < 20; k++) deko(new THREE.BoxGeometry(1.5, 0.05, 0.2), MAT.holz, X, 0.04, 1.7 - k * 0.7, false);
    const LX = X + 2.3, LZ = 3.4;
    kiste(LX - 0.36, 0.15, LZ - 0.5, LX + 0.36, 0.67, LZ + 0.5, MAT.dunkel, 'metall').visible = false;   // unsichtbar: zum Festhalten und Draufstehen
    loreStellen(LX, LZ);
    schild(['⛏️ MINE', 'Vorsicht, Monster!'], X, 4.6, Z0 + 0.1, 0, 3.4, 1.15, '#ffd23f', '#2a1c08');
    bunkerRaeume();
    mineAllesBauen();
  }
  // 🚪 Halle, Garagen, Büro und Tresor: gehören zur Basis UND hängen an der Lobby
  function ostRaeume() {
      wandZ(-7, -18, -6, [], MAT.metall); wandZ(7, -18, -6, [], MAT.metall); wandX(-18, -7, 7, [], MAT.metall);
      kiste(-7.2, H, -18.2, 7.2, H + 0.3, -6.2, MAT.decke);
      tuerBauen('o', 'tor', 13.88, 18.5, 14.12, 21.5, MAT.tor); knopf('o', 13.6, 22.2); knopf('o', 14.4, 22.2);
      tuerBauen('nw', 'tor', -9.5, 5.88, -6.5, 6.12, MAT.tor); knopf('nw', -5.8, 5.6); knopf('nw', -5.8, 6.4);
      tuerBauen('no', 'tor', 6.5, 5.88, 9.5, 6.12, MAT.tor); knopf('no', 5.8, 5.6); knopf('no', 5.8, 6.4);
      tuerBauen('tresor', 'tresor', -1.5, -6.14, 1.5, -5.86, MAT.warn);
      // Haupthalle
      for (const x of [-7, 7]) for (const z of [13, 24]) kiste(x - 0.4, 0, z - 0.4, x + 0.4, H, z + 0.4, MAT.beton);
      for (const [x, y, z, g] of [[-11.5, 0, 12, 1.2], [-11.5, 1.2, 12, 0.9], [-10.1, 0, 12.4, 0.9], [2, 0, 18, 1.1], [3.3, 0, 18.4, 0.8], [11.4, 0, 27.5, 1.2], [-3, 0, 9, 1]]) { kiste(x - g / 2, y, z - g / 2, x + g / 2, y + g, z + g / 2, MAT.karton, 'holz'); PL.beute.push([x, y + g + 0.16, z]); }
      kiste(12.5, 0, 10.4, 13.7, 2.3, 11.8, MAT.blau, 'metall'); deko(new THREE.BoxGeometry(0.05, 1.3, 1), MAT.glas, 12.48, 1.35, 11.1, false); PL.sich1 = [13.1, 2.5, 11.1];
      // Rotes Lager mit Garagen (auf dem Dach der letzten liegt Sicherung 2)
      for (const x of [16, 24, 32]) { kiste(x, 0, 25, x + 6, 2.7, 29.8, MAT.beton); deko(new THREE.BoxGeometry(4.6, 2.2, 0.1), MAT.garage, x + 3, 1.15, 24.96, false); }
      kiste(14.4, 0, 23, 15.9, 1.3, 24.6, MAT.karton, 'holz'); PL.sich2 = [36, 2.9, 28]; PL.beute.push([19, 2.86, 27.5], [27, 2.86, 28]);
      for (const [x, z] of [[24, 14], [31, 18], [39, 13]]) { kiste(x - 0.8, 0, z - 0.8, x + 0.8, 1.2, z + 0.8, MAT.holz, 'holz'); PL.beute.push([x, 1.36, z]); }
      schild(['🔴 GARAGEN'], 13.77, 3.3, 20, -Math.PI / 2, 2.6, 0.7, '#ffb0a0');
      // Büro mit der Schlüsselkarte
      for (const [x, z] of [[20, -2], [28, 4], [36, -2], [36.5, 6.5], [27, -3.5]]) { kiste(x - 1, 0.75, z - 0.5, x + 1, 0.85, z + 0.5, MAT.holz, 'holz'); for (const s of [-0.9, 0.9]) kiste(x + s - 0.05, 0, z - 0.45, x + s + 0.05, 0.75, z + 0.45, MAT.dunkel, 'metall'); deko(G.box, MAT.dunkel, x - 0.4, 1.12, z - 0.2).scale.set(0.7, 0.45, 0.06); deko(G.box, MAT.glas, x - 0.4, 1.12, z - 0.16, false).scale.set(0.62, 0.37, 0.03); PL.tische.push([x + 0.55, 0.95, z + 0.1]); }
      // Tresor
      deko(new THREE.BoxGeometry(0.4, 0.55, 0.15), MAT.dunkel, 2.3, 1.4, -5.72, false); leserLicht = deko(new THREE.BoxGeometry(0.22, 0.1, 0.05), MAT.rotAn, 2.3, 1.52, -5.62, false);
      schild(['🔐 TRESOR', 'braucht die Schlüsselkarte 💳'], 0, 3.5, -5.76, 0, 3.4, 1, '#ffe07a', '#2a1c08');
      for (const x of [-6.2, 5.2]) { kiste(x, 0, -16.5, x + 1, 0.9, -8, MAT.metall, 'metall'); for (let k = 0; k < 4; k++) PL.tresor.push([x + 0.5, 1.02, -15.6 + k * 2.2]); }
  }
  function bunkerRaeume() {   // die Wände dazu, wenn die Räume an der Lobby hängen (dort ist die Westwand schon da)
    const L = -12;
    wandX(30, L, 42, [], MAT.weiss); wandX(10, 14, 42, [[21, 2.4], [36, 2.4]], MAT.rot); wandX(6, L, 14, [[-8, 3], [8, 3]], MAT.weiss); wandX(-6, L, 42, [[0, 3]], MAT.weiss);
    wandZ(L, 25, 30, [], MAT.weiss); wandZ(42, -6, 30, [], MAT.rot); wandZ(14, -6, 30, [[0, 2.4], [20, 3]], MAT.rot);
    kiste(L, H, -6.2, 42.2, H + 0.3, 30.2, MAT.weiss);
    for (const [x, z, f] of [[-7, 10], [7, 10], [-7, 18], [7, 18, 1], [-7, 26], [7, 26], [-7, 0], [7, 0, 1], [21, 2], [35, 2], [21, 16, 1], [35, 16], [21, 23], [35, 23, 1], [0, -10], [0, -15]]) lampe(x, z, f);
    tuerBauen('w', 'tor', -12.65, 15.5, -12.35, 18.5, MAT.tor); knopf('w', -13.2, 19.3); knopf('w', -11.8, 19.3);
    schild(['🚪 BUNKER', 'Halle · Garagen · Büro · Tresor'], -13.08, 3.5, 17, -Math.PI / 2, 3.4, 1.1, '#ffb0a0'); schild(['🟢 LOBBY'], -11.92, 3.3, 17, Math.PI / 2, 2.4, 0.7, '#8dffa8');
    for (const z of [15.4, 18.6]) deko(new THREE.BoxGeometry(0.12, TH, 0.12), MAT.sicher, -11.9, TH / 2, z, false);
    ostRaeume();
    PL.beute.push(PL.sich1, PL.sich2);   // hier braucht man keine Sicherungen → dort liegt normale Beute
    for (const p of [[18, 0.16, 12], [39, 0.16, 21], [-10, 0.16, -4], [11, 0.16, 3], [24, 0.16, 0], [40, 0.16, 8]]) PL.beute.push(p);
  }
  function mineAllesBauen() {
    for (const [x, z] of [[-30.5, -18], [-39, -25], [-27, -31], [-24.5, -28.5], [-36.5, -38], [-12, -26], [2, -34], [16, -26]]) PL.beute.push([x, 0.16, z, 1]);
    mineBauen();
    erze = PL.erz.map(e => ({ ...e, hp: ERZ_HP, wegT: 0, wackel: 0, mesh: erzMesh(e) }));
  }

  // ---------- 🏭 Die Karte ----------
  const karte = {
    id: 'basis', name: '⛏️ Basis + Mine', rand: 118, hopser: true,
    stimmung: { himmel: 0x05070a, nebel: 0x0b0f12, near: 12, far: 60, hemi: 0xdfe9ff, boden: 0xa49c90, hemiI: 2.6, sonne: 0, sonneFarbe: 0xffffff },
    bauen() {
      neuGeo(); for (const l of Object.values(PL)) l.length = 0;
      tueren.clear(); dinge.clear(); erze = []; kastenLicht = []; warenMesh = []; netz = null; sicherungen = 0; FERN.length = 0; fallen.clear(); bomben.length = 0;
      boden(MAT.beton, 'stein', 240, 120);   // muss bis ganz hinten reichen (z −112), sonst greifen die Hände ins Leere
      // Wände
      wandX(30, -42, 42, [[0, 3]]); wandZ(-8, 30, 42); wandZ(8, 30, 42); wandX(42, -8, 8);
      wandX(10, -42, -14, [[-35, 2.4], [-20, 2.4]]); wandX(10, 14, 42, [[21, 2.4], [36, 2.4]], MAT.rot); wandX(6, -14, 14, [[-8, 3], [8, 3]]);
      wandX(-6, -42, 42, [[-28, 3], [0, 3]]); wandZ(-42, -6, 30); wandZ(42, -6, 30, [], MAT.rot);
      wandZ(-14, -6, 30, [[0, 2.4], [20, 3]]); wandZ(14, -6, 30, [[0, 2.4], [20, 3]], MAT.rot); wandZ(-28, 10, 30, [[20, 2.4]]);
      kiste(-42.2, H, -6.2, 42.2, H + 0.3, 30.2, MAT.decke); kiste(-8.2, H, 30.2, 8.2, H + 0.3, 42.2, MAT.decke);
      for (const [x, z, f] of [[0, 34], [0, 39], [-7, 10], [7, 10], [-7, 18], [7, 18, 1], [-7, 26], [7, 26], [-35, 14, 1], [-35, 26], [-21, 14], [-21, 26, 1], [-35, 2], [-21, 2, 1], [-7, 0], [7, 0, 1], [21, 2], [35, 2], [21, 16, 1], [35, 16], [21, 23], [35, 23, 1], [0, -10], [0, -15]]) lampe(x, z, f);
      // Tore zum Zumachen
      tuerBauen('w', 'tor', -14.12, 18.5, -13.88, 21.5, MAT.tor); knopf('w', -13.6, 22.2); knopf('w', -14.4, 22.2);
      tuerBauen('mine', 'mine', -29.5, -6.14, -26.5, -5.86, MAT.warn);
      // 🟢 Startraum: Recycler + Laden (hier kommt kein Monster rein)
      kiste(-7.6, 0, 37, -5.6, 1.5, 40, MAT.gruen, 'metall'); deko(new THREE.CylinderGeometry(1, 0.6, 0.6, 4), MAT.gruen, -6.6, 1.8, 38.5).rotation.y = Math.PI / 4; deko(new THREE.BoxGeometry(0.06, 0.5, 1.6), MAT.sicher, -5.57, 0.9, 38.5, false);
      schild(['♻️ RECYCLER', 'Beute → 🔩 Schrauben'], -7.77, 3.1, 38.5, Math.PI / 2, 3, 1, '#8dffa8');
      warenMesh = []; ladenBauen(5.9, 32, -1);
      schild(['1. Beute sammeln', '2. Hier verkaufen', '3. Spitzhacke kaufen', '4. 🔋🔋 suchen → Mine auf!'], -2.6, 2.6, 41.76, Math.PI, 4.4, 2.4, '#cfe8ff', '#152433'); levelTafel = null; levelOrt = [3.2, 2, 41.75, Math.PI]; LEVEL.set(3.2, 1.9, 41.7); levelMalen();
      for (const x of [-1.62, 1.62]) deko(new THREE.BoxGeometry(0.12, TH, 0.12), MAT.sicher, x, TH / 2, 29.75, false); schild(['🟢 SICHER'], 0, 3.2, 29.76, Math.PI, 2.4, 0.6, '#8dffa8');
      ostRaeume();
      // Lager mit Regalen
      for (const [x, z0, z1] of [[-38.5, 13, 17.5], [-32, 13, 17.5], [-38.5, 23, 28], [-32, 23, 28], [-24.5, 13, 17.5], [-18, 13, 17.5], [-24.5, 23, 28], [-18, 23, 28]]) regal(x - 0.5, z0, x + 0.5, z1);
      schild(['📦 LAGER'], -13.77, 3.3, 20, Math.PI / 2, 2.4, 0.7);
      // Umkleide mit Sicherungskasten
      kiste(-41.7, 0, -5, -40.9, 2.1, 8, MAT.spind, 'metall'); kiste(-15.1, 0, 2, -14.3, 2.1, 9, MAT.spind, 'metall');
      for (const x of [-36, -21]) { kiste(x - 2, 0.4, 2, x + 2, 0.5, 2.6, MAT.holz, 'holz'); PL.beute.push([x, 0.66, 2.3]); } PL.beute.push([-41.3, 2.26, 1], [-14.7, 2.26, 5]);
      kiste(-25.9, 0.9, -5.8, -24.9, 1.9, -5.55, MAT.metall, 'metall'); for (const x of [-25.65, -25.15]) kastenLicht.push(deko(new THREE.BoxGeometry(0.2, 0.5, 0.08), MAT.rotAn, x, 1.4, -5.52, false));
      schild(['⛏️ MINE', 'braucht 2 Sicherungen 🔋🔋'], -28, 3.5, -5.76, 0, 3.4, 1, '#ffd23f', '#2a1c08');
      for (const [x, y, z] of [[-39, 0.16, 20], [-22, 0.16, 20], [18, 0.16, 12], [39, 0.16, 21], [-11, 0.16, -4], [11, 0.16, 3], [24, 0.16, 0], [40, 0.16, 8]]) PL.beute.push([x, y, z]);
      mineAllesBauen();
    },
    spawn: i => [-3 + (i % 4) * 2, 0.5, 33 + (Math.floor(i / 4) % 3) * 2.2],
    wander: () => V(0, 0, 20),
    patrouille,
    navi,
    menuKamera(t, k) { k.position.set(Math.cos(t) * 5, 2.4, 19 + Math.sin(t) * 5); k.lookAt(Math.cos(t + 2) * 12, 1.4, 19 + Math.sin(t + 2) * 12); },
    update(dt, zeit) {
      const an = Math.sin(zeit * 23) > -0.6 && Math.sin(zeit * 3.7) > -0.8; MAT.flacker.emissiveIntensity = an ? 1.5 : 0.15;
      MAT.lila.emissiveIntensity = 0.8 + Math.sin(zeit * 2) * 0.25;
      const ziel = w.kamera.position.z < -6 && Math.abs(w.kamera.position.x) > 7 || w.kamera.position.z < -18 ? 1 : 0;   // in der Mine ist es dunkel → Stirnlampe
      licht = licht == null ? ziel : licht + (ziel - licht) * Math.min(1, dt * 2.5);
      fernT -= dt; if (fernT <= 0) {
        fernT = 0.4; const c = w.kamera.position;
        for (const m of FERN) { const b = m.geometry.parameters, dx = Math.max(0, Math.abs(m.position.x - c.x) - b.width / 2), dz = Math.max(0, Math.abs(m.position.z - c.z) - b.depth / 2); m.visible = dx * dx + dz * dz < 3700; }   // weiter weg ist nur Nebel
        for (const e of erze) e.mesh.visible = e.hp > 0 && Math.hypot(e.p[0] - c.x, e.p[2] - c.z) < 48;
        const nah4 = [...LAMPEN].sort((a, b) => Math.hypot(a[0] - c.x, a[1] - c.z) - Math.hypot(b[0] - c.x, b[1] - c.z)).slice(0, 4), frei = lichter4.filter(l => !nah4.includes(l.userData.wo));
        for (const n of nah4) if (!lichter4.some(l => l.userData.wo === n)) { const l = frei.pop(); l.userData.wo = n; l.position.set(n[0], 3.5, n[1]); l.color.set(n[2]); }
      }
      w.beleuchten(2.6 - licht * 2.15, 0.7 + licht * 0.9, licht * 16);
    },
    klang(s) { if (licht > 0.5) s.ton(900 + Math.random() * 500, 0.12, 0.05, 'sine', 400); else s.ton(100, 1.6, 0.018, 'sawtooth'); },
  };

  // ---------- 🧭 Wegsuche für die Monster ----------
  const NZ = 0.8, NX0 = -46, NZ0 = -112, NB = 115, NH = 178;
  let netz = null;
  const nIdx = (x, z) => { const i = Math.floor((x - NX0) / NZ), j = Math.floor((z - NZ0) / NZ); return i < 0 || j < 0 || i >= NB || j >= NH ? -1 : j * NB + i; };
  const nOrt = k => [NX0 + (k % NB + 0.5) * NZ, NZ0 + (Math.floor(k / NB) + 0.5) * NZ];
  function netzBauen() {
    const frei = new Uint8Array(NB * NH), rd = 0.38;
    for (let k = 0; k < frei.length; k++) { const [x, z] = nOrt(k); frei[k] = w.inLobby() ? ((inHoehle(x, z) && !imLager(x, z, 0.4)) || (z > -5.8 && z < 29.6 && x > -11.4 && x < 41.6) || (Math.abs(x) < 6.6 && z > -17.6 && z < -5) ? 1 : 0) : z < 29.4 && !imLager(x, z, 0.4) && ((z > -5.8 && Math.abs(x) < 41.6) || inHoehle(x, z) || (Math.abs(x) < 6.6 && z > -17.6 && z < -5) || (Math.abs(x + 28) < 1.5 && z > -9 && z < -5)) ? 1 : 0; }
    for (const c of koll) {
      if (c.typ !== 'box' || c.tuer === 'tor' || !(c.y1 > 0.45 && c.y0 < 1.5) || (c.tuer && !tueren.get(c.tuer).zu)) continue;   // Tore kann ein Monster aufbrechen
      for (let j = Math.max(0, Math.floor((c.z0 - rd - NZ0) / NZ)); j <= Math.min(NH - 1, Math.floor((c.z1 + rd - NZ0) / NZ)); j++) for (let i = Math.max(0, Math.floor((c.x0 - rd - NX0) / NZ)); i <= Math.min(NB - 1, Math.floor((c.x1 + rd - NX0) / NZ)); i++) {
        const [x, z] = nOrt(j * NB + i); if (x > c.x0 - rd && x < c.x1 + rd && z > c.z0 - rd && z < c.z1 + rd) frei[j * NB + i] = 0;
      }
    }
    return { frei, felder: new Map() };
  }
  const N = () => netz || (netz = netzBauen());
  function nah(x, z) {
    const n = N(), k0 = nIdx(x, z); if (k0 >= 0 && n.frei[k0]) return k0;
    const ci = Math.floor((x - NX0) / NZ), cj = Math.floor((z - NZ0) / NZ);
    for (let r = 1; r < 6; r++) { let best = -1, bd = 1e9; for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (i < 0 || j < 0 || i >= NB || j >= NH || !n.frei[j * NB + i]) continue; const [a, b] = nOrt(j * NB + i), d = Math.hypot(a - x, b - z); if (d < bd) { bd = d; best = j * NB + i; } } if (best >= 0) return best; }
    return -1;
  }
  function fluten(ziel) {
    const n = N(); let f = n.felder.get(ziel); if (f) return f;
    f = new Int16Array(NB * NH).fill(-1); const q = [ziel]; f[ziel] = 0;
    for (let a = 0; a < q.length; a++) { const k = q[a], i = k % NB; for (const m of [i ? k - 1 : -1, i < NB - 1 ? k + 1 : -1, k - NB, k + NB]) if (m >= 0 && m < f.length && n.frei[m] && f[m] < 0) { f[m] = f[k] + 1; q.push(m); } }
    if (n.felder.size > 40) n.felder.delete(n.felder.keys().next().value);
    n.felder.set(ziel, f); return f;
  }
  const wegFrei = (x0, z0, x1, z1) => { const s = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.3); for (let k = 1; k <= s; k++) { const i = nIdx(x0 + (x1 - x0) * k / s, z0 + (z1 - z0) * k / s); if (i < 0 || !N().frei[i]) return false; } return true; };
  const weit = (von, nach) => { const a = nah(von.x, von.z), b = nah(nach.x, nach.z); return a < 0 || b < 0 ? -1 : fluten(b)[a]; };   // Schritte bis dahin, -1 = kein Weg
  function navi(von, nach) {
    const a = nah(von.x, von.z), b = nah(nach.x, nach.z); if (a < 0 || b < 0) return null;
    const f = fluten(b); if (f[a] < 0 || f[a] < 3) return null;
    let k = a, best = a;
    for (let s = 0; s < 9 && f[k] > 0; s++) { let m = -1; for (const c of [k - 1, k + 1, k - NB, k + NB]) if (c >= 0 && c < f.length && f[c] >= 0 && f[c] < f[k]) { m = c; if (Math.random() < 0.5) break; } if (m < 0) break; k = m; const [x, z] = nOrt(k); if (s < 2 || wegFrei(von.x, von.z, x, z)) best = k; else break; }
    const [x, z] = nOrt(best); return V(x, 0, z);
  }

  // ---------- 👹 Monster: Nr. 1 hört, die anderen sehen ----------
  const sicher = p => (w.inLobby() && p.z > -6 && p.x < -12.2) || (!w.inLobby() && p.z > 29.9 && Math.abs(p.x) < 8.2) || imLager(p.x, p.z);
  const hoert = e => e.monsterTyp === 'hunter' && !e.sieht;
  function kennt(m, o) {
    if (o.baTot || o.schutzT > 0 || sicher(o.pos)) return false;
    const d = m.pos.distanceTo(o.pos);
    const merkt = hoert(m) ? d < 2.6 || Math.max(o.laerm, o.redeP || 0) * 30 > d : d < 2 || (d < 18 && siehtIhn(m, o, d));
    if (!merkt || weit(m.pos, o.pos) < 0) return false;
    if (!(m.baMeldT > performance.now())) w.ereignis({ k: 'ba', a: 'spur', wer: o.id, h: hoert(m) ? 1 : 0 });
    m.baMeldT = performance.now() + 9000; m.baSpur = o.pos.clone(); return true;
  }
  function siehtIhn(m, o, d) {
    tA.subVectors(o.pos, m.pos).normalize(); if (-Math.sin(m.ry) * tA.x - Math.cos(m.ry) * tA.z < 0.35) return false;
    tB.copy(m.pos); tB.y += 0.5; strahl.set(tB, tA.subVectors(o.pos, tB).normalize()); strahl.far = d - 0.4; return !strahl.intersectObjects(fassbar, false).length;
  }
  function spur(m) {   // dahin laufen, wo er zuletzt jemanden bemerkt hat (nach 12 s gibt er auf, sonst bleibt er vor einer Wand stehen)
    const t = performance.now(); if (m.baSpur !== m.baSpurAlt) { m.baSpurAlt = m.baSpur; m.baSpurT = t; }
    if (m.baSpur && (t - m.baSpurT > 12000 || Math.hypot(m.baSpur.x - m.pos.x, m.baSpur.z - m.pos.z) < 2)) m.baSpur = null; return m.baSpur || null;
  }
  function patrouille(e) {
    const n = N(), a = nah(e.pos.x, e.pos.z); if (a < 0) return V(0, 0, 20);
    const f = fluten(a), affen = [...w.affen.values()].filter(o => !o.lava && !sicher(o.pos)), o = affen.length && Math.random() < 0.3 ? affen[Math.floor(Math.random() * affen.length)] : null;
    const [za, zb] = ZONEN[e.baZone] || ZONEN.oben, daheim = e.pos.z >= za - 6 && e.pos.z <= zb + 6;
    for (let t = 0; t < 160; t++) { const k = Math.floor(Math.random() * n.frei.length); if (f[k] < 6) continue; const [x, z] = nOrt(k); if (daheim && (z < za || z > zb)) continue; if (o && t < 60 && Math.hypot(x - o.pos.x, z - o.pos.z) > 13) continue; if (!daheim && t < 120 && (z < za || z > zb)) continue; return V(x, 0, z); }
    return V(e.pos.x, 0, e.pos.z);
  }

  // ---------- 🎁 Beute: Modelle ----------
  function hackeMesh(st) { const g = new THREE.Group(), kopf = M({ color: HACKEN[st].farbe, metalness: st > 1 ? 0.6 : 0, roughness: st === 3 ? 0.15 : 0.6 }); teil(g, G.zyl, MAT.holz, 0, 0, 0, 0.035, 0.9, 0.035); for (const s of [-1, 1]) { const m = teil(g, G.kegel, kopf, s * 0.2, 0.4, 0, 0.07, 0.42, 0.06); m.rotation.z = -s * 1.8; } return g; }
  function rucksackMesh() { const g = new THREE.Group(), r = M({ color: 0xc8502e }); teil(g, G.box, r, 0, 0, 0, 0.35, 0.65, 0.5); teil(g, G.box, MAT.dunkel, -0.2, -0.1, 0, 0.12, 0.3, 0.36); return g; }
  function dynMesh() { const g = new THREE.Group(); for (const [x, y] of [[-0.07, 0], [0.07, 0], [0, 0.12]]) teil(g, G.zyl, MAT.rotAn, x, y, 0, 0.065, 0.42, 0.065); teil(g, G.box, MAT.dunkel, 0, 0.04, 0, 0.3, 0.07, 0.2); teil(g, G.zyl, MAT.lampe, 0, 0.32, 0, 0.012, 0.2, 0.012); return g; }
  function fallenMesh() { const g = new THREE.Group(); teil(g, G.zyl, MAT.metall, 0, 0.03, 0, 0.18, 0.05, 0.18); g.userData.b = [-1, 1].map(s => { const b = new THREE.Group(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI; teil(b, G.box, MAT.metall, Math.cos(a) * 0.55, 0.04, s * Math.sin(a) * 0.55, 0.3, 0.07, 0.07).rotation.y = -s * a + Math.PI / 2; teil(b, G.kegel, MAT.tor, Math.cos(a) * 0.55, 0.17, s * Math.sin(a) * 0.55, 0.05, 0.22, 0.05); } b.userData.s = s; g.add(b); return b; }); return g; }
  function tabletMesh() { const g = new THREE.Group(); teil(g, G.box, MAT.dunkel, 0, 0, 0, 0.05, 0.5, 0.7); teil(g, G.box, MAT.glas, -0.03, 0, 0, 0.02, 0.42, 0.6); return g; }
  function dingMesh(art) {
    const g = new THREE.Group(), edel = /^(cyan|smaragd|rubin|sonne)([KMG])$/.exec(art);
    if (edel) { const q = { K: 0.1, M: 0.15, G: 0.22 }[edel[2]]; teil(g, G.okta, MAT[edel[1]], 0, 0, 0, q, q * 1.3, q); return g; }
    if (art === 'dose') { teil(g, G.zyl, MAT.rotAn, 0, 0, 0, 0.09, 0.2, 0.09); teil(g, G.zyl, MAT.metall, 0, 0.1, 0, 0.092, 0.03, 0.092); }
    else if (art === 'schluessel') { teil(g, G.box, MAT.tor, 0, -0.1, 0, 0.42, 0.05, 0.08); teil(g, G.box, MAT.tor, 0.22, -0.1, 0.06, 0.1, 0.05, 0.06); teil(g, G.box, MAT.tor, 0.22, -0.1, -0.06, 0.1, 0.05, 0.06); }
    else if (art === 'radio') { teil(g, G.box, MAT.holz, 0, 0, 0, 0.42, 0.28, 0.16); teil(g, G.zyl, MAT.dunkel, -0.09, 0, 0.08, 0.09, 0.03, 0.09).rotation.x = Math.PI / 2; teil(g, G.zyl, MAT.metall, 0.18, 0.26, 0, 0.01, 0.3, 0.01); }
    else if (art === 'barren') teil(g, G.box, MAT.gold, 0, -0.04, 0, 0.36, 0.12, 0.17);
    else if (art === 'diamant') teil(g, G.okta, MAT.diamant, 0, 0.02, 0, 0.14, 0.16, 0.14);
    else if (art === 'lila') { const m = teil(g, G.okta, MAT.lila, 0, 0, 0, 0.12, 0.22, 0.12); m.rotation.z = 0.8; }
    else if (art === 'sicherung') { teil(g, G.zyl, MAT.diamant, 0, 0, 0, 0.08, 0.3, 0.08); for (const y of [-0.15, 0.15]) teil(g, G.zyl, MAT.gold, 0, y, 0, 0.1, 0.09, 0.1); }
    else if (art === 'karte') { teil(g, G.box, MAT.gold, 0, -0.04, 0, 0.34, 0.03, 0.22); teil(g, G.box, MAT.dunkel, 0, -0.02, 0.05, 0.34, 0.03, 0.04); }
    else { const s = { goldK: 0.11, goldM: 0.16, goldG: 0.24 }[art] || 0.1; teil(g, G.kugel, MAT.gold, 0, 0, 0, s * 1.2, s, s); }
    return g;
  }
  function dingDazu(nr, art, p, von = null) {
    if (!ART[art] || dinge.has(nr)) return;
    const d = { nr, art, p: V(p[0], p[1], p[2]), von, mesh: dingMesh(art) }; d.mesh.position.copy(d.p); d.mesh.rotation.y = nr * 1.7; d.mesh.visible = !von; gruppe.add(d.mesh); dinge.set(nr, d); naechste = Math.max(naechste, nr + 1);
  }
  const dingWeg = nr => { const d = dinge.get(nr); if (d) { gruppe.remove(d.mesh); dinge.delete(nr); } };
  const tasche = id => [...dinge.values()].filter(d => d.von === id);
  const voll = l => l.filter(d => ART[d.art].wert).length;           // Sicherung + Karte brauchen keinen Platz
  const platz = () => ich.r ? MIT_RUCKSACK : OHNE_RUCKSACK;
  const r2 = x => Math.round(x * 100) / 100, p3 = p => [r2(p.x), r2(p.y), r2(p.z)];

  // ---------- Gastgeber: neue Runde, Wünsche, Uhren ----------
  const zufallsArt = () => { const r = Math.random(); return r < 0.4 ? 'dose' : r < 0.72 ? 'schluessel' : r < 0.9 ? 'radio' : r < 0.98 ? 'barren' : 'diamant'; };
  const neu = (art, p) => w.ereignis({ k: 'ba', a: 'neu', n: naechste, art, p: p.map(r2) });
  function beuteNeu() { const frei = PL.beute.filter(p => ![...dinge.values()].some(d => !d.von && Math.hypot(d.p.x - p[0], d.p.y - p[1], d.p.z - p[2]) < 0.4)); if (frei.length) neu(zufallsArt(), frei[Math.floor(Math.random() * frei.length)]); }
  const tresorFuellen = () => PL.tresor.forEach((p, i) => { if (![...dinge.values()].some(d => !d.von && Math.hypot(d.p.x - p[0], d.p.z - p[2]) < 0.4)) neu(i % 4 === 3 ? 'diamant' : 'barren', p); });
  const paket = () => ({ d: [...dinge.values()].map(d => [d.nr, d.art, ...p3(d.p), d.von || '']), e: erze.map(e => e.hp), t: [...tueren.values()].map(t => [t.id, t.zu ? 1 : 0]), s: sicherungen, f: [...fallen.values()].map(t => [t.n, ...p3(t.p), t.zuT > 0 ? 1 : 0]) });
  function anwenden(z) {   // kompletter Zustand (Rundenstart oder wenn jemand später dazukommt)
    if (!z || !Array.isArray(z.d)) return;
    for (const nr of [...dinge.keys()]) dingWeg(nr);
    for (const d of z.d.slice(0, 400)) dingDazu(+d[0], String(d[1]), [+d[2] || 0, +d[3] || 0, +d[4] || 0], d[5] ? String(d[5]) : null);
    (z.e || []).forEach((hp, i) => { if (erze[i]) erzSetzen(erze[i], +hp || 0); });
    for (const [id, zu] of z.t || []) { const t = tueren.get(String(id)); if (t) { t.zu = !!zu; t.o = zu ? 0 : 1; } }
    sicherungen = Math.max(0, Math.min(2, +z.s || 0)); lichter(); netz = null;
    for (const n of [...fallen.keys()]) falleWeg(n); for (const t of z.f || []) falleDazu(+t[0], [+t[1] || 0, +t[2] || 0, +t[3] || 0], t[4]);
    for (const b of bomben) gruppe.remove(b.mesh); bomben.length = 0;
  }
  function rundeNeu(liste) {   // (nur Gastgeber)
    for (const nr of [...dinge.keys()]) dingWeg(nr);
    naechste = 1; beuteT = 12; tresorT = 0;
    const mine = w.inLobby(), frei = [...PL.beute].sort(() => Math.random() - 0.5).sort((a, b) => (b[3] || 0) - (a[3] || 0));   // in der Mine liegt immer etwas
    for (const p of frei.slice(0, 26)) dingDazu(naechste, zufallsArt(), p);
    if (!mine) { dingDazu(naechste, 'sicherung', PL.sich1); dingDazu(naechste, 'sicherung', PL.sich2); } dingDazu(naechste, 'karte', PL.tische[Math.floor(Math.random() * PL.tische.length)]);
    PL.tresor.forEach((p, i) => dingDazu(naechste, i % 4 === 3 ? 'diamant' : 'barren', p));
    const z = paket(); z.e = erze.map(() => ERZ_HP); z.t = [...tueren.values()].map(t => [t.id, t.typ === 'tor' ? 0 : 1]); z.s = mine ? 2 : 0;   // Lobby: die Mine ist immer offen
    z.f = [];
    w.ereignis({ k: 'ba', a: 'alles', z });
    const orte = mine ? [[35, 20], [30, 1], [0, 0]] : [[-35, 20], [35, 20], [-35, 0], [30, 1], [0, 0]];
    liste.filter(e => e.lava).forEach((e, i, a) => { const q = MINEN_MONSTER[i - a.length + MINEN_ZAHL]; e.baFest = 0; e.baZone = q ? q[1] : 'oben'; const [x, zz] = q ? [q[2], q[3]] : orte[i % orte.length]; e.pos.set(x, 0.5, zz); e.letztePos.copy(e.pos); e.baSpur = e.ziel = null; });
    for (const e of liste) e.baTot = e.baArmT = 0;
  }
  const nahBei = (e, p, r) => e.pos.distanceTo(p) < r;
  const LESER = V(2.3, 1.4, -5.6), KASTEN = V(-25.4, 1.4, -5.5), RECYCLER = [V(-6.2, 1.4, 38.5), V(-30.6, 1.3, -10), V(-41, 1.3, 18)], LEVEL = V(3.2, 1.9, 41.7), HEIM = V(-25, 1, -10);
  function wunsch(e, d) {   // (nur Gastgeber) ein Affe möchte etwas tun
    if (!e || e.lava || e.baTot || !d) return;
    if (d.a === 'nimm') { const x = dinge.get(+d.n); if (x && !x.von && nahBei(e, x.p, 4) && (!ART[x.art].wert || voll(tasche(e.id)) < MIT_RUCKSACK)) w.ereignis({ k: 'ba', a: 'nimm', n: x.nr, wer: e.id }); }
    else if (d.a === 'verkauf') { const l = tasche(e.id).filter(x => ART[x.art].wert); if (l.length && RECYCLER.some(p => nahBei(e, p, 5))) w.ereignis({ k: 'ba', a: 'verkauft', l: l.map(x => x.nr), wer: e.id, g: l.reduce((s, x) => s + ART[x.art].wert, 0) }); }
    else if (d.a === 'tor') { const t = tueren.get(String(d.t)); if (t && t.typ === 'tor' && t.knoepfe.some(k => nahBei(e, k.position, 4))) { t.bruch = 0; w.laerm(e, 0.25); w.ereignis({ k: 'ba', a: 'tuer', t: t.id, zu: t.zu ? 0 : 1 }); } }
    else if (d.a === 'sich') { const x = tasche(e.id).find(y => y.art === 'sicherung'); if (x && sicherungen < 2 && nahBei(e, KASTEN, 4)) { w.ereignis({ k: 'ba', a: 'sich', n: x.nr, s: sicherungen + 1, wer: e.id }); if (sicherungen >= 2) w.ereignis({ k: 'ba', a: 'tuer', t: 'mine', zu: 0 }); } }
    else if (d.a === 'karte') { const x = tasche(e.id).find(y => y.art === 'karte'); if (x && nahBei(e, LESER, 4)) { w.ereignis({ k: 'ba', a: 'kartedrin', n: x.nr, wer: e.id }); w.ereignis({ k: 'ba', a: 'tuer', t: 'tresor', zu: 0 }); } }
    else if (d.a === 'hack') {
      const i = Math.floor(+d.i), z = erze[i], st = HACKEN[Math.max(1, Math.min(4, Math.floor(+d.s) || 1))]; if (!z || z.hp <= 0 || !nahBei(e, tC.set(...z.p), 4) || (glut(z) && !(+d.s >= 4))) return;
      w.laerm(e, 0.55); const hp = Math.max(0, z.hp - st.kraft); w.ereignis({ k: 'ba', a: 'erz', i, hp, wer: e.id }); if (!hp) erzBruch(z, e.pos);
    }
    else if (d.a === 'tief') { const t = tueren.get(String(d.t)); if (t && TIEF_LEVEL[t.id] && t.zu && +d.l >= TIEF_LEVEL[t.id] && nahBei(e, tC.set((t.k.x0 + t.k.x1) / 2, 1.3, t.k.z1), 4)) w.ereignis({ k: 'ba', a: 'tuer', t: t.id, zu: 0 }); }
    else if (d.a === 'dyn' && Array.isArray(d.v) && bomben.length < 12) { const v = tC.set(+d.v[0] || 0, +d.v[1] || 0, +d.v[2] || 0).clampLength(0, 14); w.ereignis({ k: 'ba', a: 'dyn', p: [r2(e.pos.x), r2(e.pos.y + 0.4), r2(e.pos.z)], v: p3(v), wer: e.id }); }
    else if (d.a === 'falle' && fallen.size < 12) { strahl.set(tA.copy(e.pos), tB.set(0, -1, 0)); strahl.far = 9; const t = strahl.intersectObjects(fassbar, false)[0]; w.ereignis({ k: 'ba', a: 'falle', n: naechsteFalle, p: [r2(e.pos.x), r2((t ? t.point.y : 0) + 0.02), r2(e.pos.z)], wer: e.id }); }
  }
  const glut = z => z.art === 'rubin' || z.art === 'sonne';   // geht nur mit der Glut-Spitzhacke
  function erzBruch(z, zu) {   // Kristall kaputt → ein Stück fällt raus (zu dem, der gehauen hat)
    z.wegT = glut(z) ? 45 : ERZ_WEG; const q = Math.random(), gr = q < 0.55 ? 'K' : q < 0.87 ? 'M' : 'G', x = z.p[0], y = z.p[2], l = Math.hypot(zu.x - x, zu.z - y) || 1;
    neu(z.art === 'lila' ? 'lila' : z.art + gr, [x + (zu.x - x) / l * 0.5, 0.25, y + (zu.z - y) / l * 0.5]);
  }
  // 🧨 Dynamit + 🪤 Bärenfallen
  const bomben = [], fallen = new Map(); let naechsteFalle = 1;
  function falleDazu(n, p, art = 0) { if (fallen.has(n) || !gruppe) return; const m = fallenMesh(); m.position.set(p[0], p[1], p[2]); gruppe.add(m); fallen.set(n, { n, mesh: m, p: m.position, zuT: art ? FALLE_HAELT : 0 }); naechsteFalle = Math.max(naechsteFalle, n + 1); }
  const falleWeg = n => { const t = fallen.get(n); if (t) { gruppe.remove(t.mesh); fallen.delete(n); } };
  function bombenUpdate(dt) {
    for (const b of [...bomben]) {
      b.t -= dt; b.v.y -= 14 * dt;
      const l = b.v.length() * dt; if (l > 1e-5) { strahl.set(b.mesh.position, tA.copy(b.v).normalize()); strahl.far = l + 0.15; const t = strahl.intersectObjects(fassbar, false)[0]; if (t && t.face) { const n = tB.copy(t.face.normal), vn = b.v.dot(n); if (vn < 0) b.v.addScaledVector(n, -1.35 * vn).multiplyScalar(0.7); } else b.mesh.position.addScaledVector(b.v, dt); }
      if (b.mesh.position.y < 0.12) { b.mesh.position.y = 0.12; if (b.v.y < 0) b.v.y *= -0.3; b.v.x *= 0.85; b.v.z *= 0.85; }
      b.mesh.rotation.x += dt * b.v.length(); b.mesh.scale.setScalar(1 + Math.max(0, Math.sin(b.t * 16)) * 0.15);
      if (b.t <= 0) { gruppe.remove(b.mesh); bomben.splice(bomben.indexOf(b), 1); if (w.chef()) w.ereignis({ k: 'ba', a: 'knall', p: p3(b.mesh.position) }); }
    }
    for (const t of [...fallen.values()]) { const zu = t.zuT > 0; for (const b of t.mesh.userData.b) b.rotation.x += ((zu ? b.userData.s * -1.25 : 0) - b.rotation.x) * Math.min(1, dt * 22); if (zu && (t.zuT -= dt) <= 0) falleWeg(t.n); }
  }
  function knallHost(p) {   // (nur Gastgeber) was die Explosion anrichtet
    erze.forEach((z, i) => { if (z.hp > 0 && !glut(z) && Math.hypot(z.p[0] - p.x, z.p[2] - p.z) < 4) { w.ereignis({ k: 'ba', a: 'erz', i, hp: 0 }); erzBruch(z, p); } });
    for (const m of w.affen.values()) if (m.lava) {
      const d = m.pos.distanceTo(p);
      if (d < 6) { tA.subVectors(m.pos, p); tA.y = 0; if (tA.lengthSq() < 0.01) tA.set(1, 0, 0); tA.normalize(); m.klettern = null; m.vel.set(tA.x * 11, 6, tA.z * 11); m.kiT = 1.6; m.langsamT = 2; m.boden = false; m.ziel2 = null; m.baSpur = null; }
      else if (hoert(m) && d < 45 && weit(m.pos, p) >= 0) m.baSpur = p.clone();   // 👂 so ein Knall ist laut!
    }
  }
  function fallenLassen(e) {   // erwischt: alles aus der Tasche bleibt da liegen
    strahl.set(tA.copy(e.pos), tB.set(0, -1, 0)); strahl.far = 9; const t = strahl.intersectObjects(fassbar, false)[0], y = (t ? t.point.y : 0) + 0.18;
    return tasche(e.id).map((d, i) => { const a = i * 2.4, r = 0.12 * Math.sqrt(i); return [d.nr, r2(e.pos.x + Math.cos(a) * r), r2(y), r2(e.pos.z + Math.sin(a) * r)]; });
  }
  function gefangen(m, o, teilAb) {
    if (o.baTot) return;
    o.baTot = 0.01; o.schutzT = 9; if (m) m.baSpur = null;
    w.ereignis({ k: 'ba', a: 'gefangen', wer: o.id, von: m ? m.id : '', teil: teilAb, l: fallenLassen(o) });
  }
  function regeln(dt, liste) {   // (nur Gastgeber)
    for (const m of liste) {
      if (!m.lava) continue;
      m.baFest = Math.max(0, (m.baFest || 0) - dt);
      if (!m.baFest) for (const t of fallen.values()) if (!t.zuT && Math.hypot(m.pos.x - t.p.x, m.pos.z - t.p.z) < 0.95 && Math.abs(m.pos.y - t.p.y) < 1.1) { m.baFest = FALLE_HAELT; m.pos.x = t.p.x; m.pos.z = t.p.z; m.vel.set(0, 0, 0); m.klettern = null; w.ereignis({ k: 'ba', a: 'schnapp', n: t.n, wer: m.id }); break; }
      if (imLager(m.pos.x, m.pos.z, 0.3)) { const dx = m.pos.x - LAGER.x, dz = m.pos.z - LAGER.z, q = (LAGER.r + 0.3) / (Math.hypot(dx, dz) || 1); m.pos.x = LAGER.x + dx * q; m.pos.z = LAGER.z + dz * q; m.klettern = null; }   // 🟢 Lager in der Mine ist auch sicher
      if (w.inLobby() && m.pos.z > -6 && m.pos.x < -11.4) { m.pos.x = -11.4; if (m.vel.x < 0) m.vel.x = 0; m.klettern = null; }   // 🏠 in die Lobby kommt keins rein
      if (m.pos.z > 29.2) { m.pos.z = 29.2; if (m.vel.z > 0) m.vel.z = 0; }   // 🟢 Startraum ist sicher
      for (const o of liste) if (!o.lava && !o.baTot && !(o.schutzT > 0) && !sicher(o.pos) && w.beruehrt(m, o)) gefangen(m, o);
      for (const t of tueren.values()) if (t.typ === 'tor' && t.zu && t.o < 0.1 && Math.hypot(m.pos.x - (t.k.x0 + t.k.x1) / 2, m.pos.z - (t.k.z0 + t.k.z1) / 2) < 2.3) {
        const v = t.bruch; t.bruch += dt; if (Math.floor(v) !== Math.floor(t.bruch)) w.ereignis({ k: 'ba', a: 'bumm', t: t.id });
        if (t.bruch >= TOR_HAELT) { t.bruch = 0; w.ereignis({ k: 'ba', a: 'tuer', t: t.id, zu: 0, br: 1 }); }
      }
    }
    for (const [i, e] of liste.entries()) {
      if (e.lava) continue;
      if (e.baTot) { e.baTot += dt; if (e.baTot > 8 || (e.baTot > 0.8 && !e.zerrupft && !(e.plattT > 0))) { e.baTot = 0; e.schutzT = 2; const p = w.spawn(i); w.ereignis({ k: 'zurueck', wer: e.id, p, st: 1 }); w.netzHin(e, p); } }
      else if (w.armlos(e)) { e.baArmT = (e.baArmT || 0) + dt; if (e.baArmT > 6) { e.baArmT = 0; gefangen(null, e); } }   // ohne Arme kommt man nicht mehr weg
      else e.baArmT = 0;
    }
    for (const d of [...dinge.values()]) if (d.von && !w.affen.has(d.von)) w.ereignis({ k: 'ba', a: 'legen', l: [[d.nr, r2(d.p.x), r2(d.p.y), r2(d.p.z)]] });   // Mitspieler ist gegangen
    beuteT -= dt; if (beuteT <= 0) { beuteT = 9; if ([...dinge.values()].filter(d => !d.von).length < 34) beuteNeu(); }
    if (tueren.has('tresor') && !tueren.get('tresor').zu) { tresorT += dt; if (tresorT > 240) { tresorT = 0; tresorFuellen(); } }
    erze.forEach((e, i) => { if (e.hp <= 0 && (e.wegT -= dt) <= 0) w.ereignis({ k: 'ba', a: 'erz', i, hp: ERZ_HP }); });
  }

  // ---------- Alle: anzeigen, was passiert ist ----------
  const lichter = () => { kastenLicht.forEach((m, i) => { m.material = i < sicherungen ? MAT.gruenAn : MAT.rotAn; }); if (leserLicht) leserLicht.material = tueren.get('tresor').zu ? MAT.rotAn : MAT.gruenAn; };
  const erzSetzen = (e, hp) => { e.hp = hp; e.mesh.visible = hp > 0; e.mesh.scale.setScalar(0.65 + 0.35 * hp / ERZ_HP); };
  const laut = p => { const i = w.ich(); return i ? Math.max(0.08, 1 - i.pos.distanceTo(p) / 30) : 0.3; };
  function zeigen(ev) {
    const mein = w.ich() && ev.wer === w.ich().id;
    if (ev.a === 'alles') anwenden(ev.z);
    else if (ev.a === 'neu') dingDazu(+ev.n, String(ev.art), ev.p || [0, 0, 0]);
    else if (ev.a === 'nimm') { const d = dinge.get(ev.n); if (!d) return; d.von = ev.wer; d.mesh.visible = false; if (mein) { w.SFX.plopp(2); const q = d.art === 'sicherung' ? '<br><small>Bring sie zum Kasten neben der Mine (Umkleide)</small>' : d.art === 'karte' ? '<br><small>Damit geht der Tresor auf!</small>' : ''; w.meldung(`${ART[d.art].name}${ART[d.art].wert ? ` (${ART[d.art].wert} 🔩)` : '!'}${q}`, '#ffe9a0', q ? 3 : 1); } }
    else if (ev.a === 'legen') hinlegen(ev.l);
    else if (ev.a === 'verkauft') { for (const n of ev.l || []) dingWeg(n); w.probe('reissen', 0.4); if (mein) { ich.g += Math.max(0, Math.min(30000, +ev.g || 0)); merken(); w.SFX.befreit(); w.meldung(`♻️ +${+ev.g} 🔩<br><small>Du hast jetzt ${ich.g} Schrauben</small>`, '#8dffa8', 2); } }
    else if (ev.a === 'erz') { const e = erze[ev.i]; if (!e) return; const p = tC.set(e.p[0], 0.6, e.p[2]); erzSetzen(e, +ev.hp); e.wackel = 0.25; if (ev.hp < ERZ_HP) { const l = laut(p); if (l > 0.1) { w.SFX.tap('stein', l * 6); w.ton(ev.hp ? 900 : 1500, 0.25, 0.12 * l, 'triangle', ev.hp ? 700 : 2200); } if (!ev.hp) for (let k = 0; k < 6; k++) w.flocke(p, true); } }
    else if (ev.a === 'tuer') { const t = tueren.get(ev.t); if (!t) return; t.zu = !!ev.zu; if (t.typ !== 'tor') netz = null; lichter(); if (laut(t.mesh.position) > 0.1 || t.typ !== 'tor') w.SFX.zellentuer(); if (ev.br) w.meldung('💥 Ein Monster hat ein Tor aufgebrochen!', '#ff9a7a', 1.8); else if (t.typ === 'mine') { w.SFX.sieg(); w.meldung('⛏️ DIE MINE IST OFFEN!<br><small>Hau mit der Spitzhacke (R) auf Kristalle und Gold</small>', '#d8a8ff', 4); } else if (TIEF_LEVEL[t.typ]) { w.SFX.sieg(); w.meldung(t.typ === 'tief' ? '💚 DIE TIEFE MINE IST OFFEN!<br><small>Hier gibt es Cyanit und Smaragde – aber ein Monster bewacht sie!</small>' : '🔥 DIE GLUTMINE IST OFFEN!<br><small>Rubine und Sonnensteine! Dafür brauchst du die Glut-Spitzhacke</small>', '#ffd23f', 4); } else if (t.typ === 'tresor') { w.SFX.sieg(); w.meldung('🔐 DER TRESOR IST OFFEN!<br><small>Schnell, hol das Gold!</small>', '#ffe07a', 3.5); } }
    else if (ev.a === 'sich') { dingWeg(ev.n); sicherungen = Math.max(0, Math.min(2, +ev.s || 0)); lichter(); if (sicherungen < 2) w.meldung('🔋 Eine Sicherung ist drin – noch eine fehlt!', '#bff4ff', 2.5); w.SFX.piep(); }
    else if (ev.a === 'kartedrin') dingWeg(ev.n);
    else if (ev.a === 'dyn') { const m = dynMesh(); m.position.set(...ev.p); gruppe.add(m); bomben.push({ mesh: m, v: V(...ev.v), t: ZUENDER }); const l = laut(m.position); for (let k = 0; k < 5; k++) w.ton(1300, 0.05, 0.06 * l, 'square', null, k * 0.4); }
    else if (ev.a === 'knall') { const p = V(...ev.p), l = laut(p); w.ton(60, 0.7, 0.6 * l, 'sine', 25); w.rauschen(0.7, 350, 0.6, 0.7 * l, 'lowpass'); for (let k = 0; k < 26; k++) w.flocke(tA.set(p.x + (Math.random() - 0.5) * 2.4, p.y + Math.random() * 1.6, p.z + (Math.random() - 0.5) * 2.4), k % 2 === 0); w.welle(p); if (w.chef()) knallHost(p); }
    else if (ev.a === 'falle') { falleDazu(+ev.n, ev.p); w.SFX.tap('metall', 1.5); }
    else if (ev.a === 'schnapp') { const t = fallen.get(ev.n); if (t) { t.zuT = FALLE_HAELT; w.SFX.tap('metall', 6 * laut(t.p)); w.SFX.knurren(); w.meldung('🪤 SCHNAPP! Ein Monster sitzt in der Falle!<br><small>Schnell weg – es hält nur 8 Sekunden</small>', '#8dffa8', 2.2); } }
    else if (ev.a === 'bumm') { const t = tueren.get(ev.t); if (t) { const l = laut(t.mesh.position); w.ton(75, 0.35, 0.5 * l, 'sine', 40); t.wackel = 0.3; } }
    else if (ev.a === 'spur') { if (mein) { w.SFX.knurren(); w.meldung(ev.h ? '👂 Der Hunter hat dich GEHÖRT!<br><small>Lauf weg und sei leise</small>' : '👀 Ein Monster hat dich GESEHEN!<br><small>Versteck dich hinter einer Wand</small>', '#ff9a7a', 1.8); } }
    else if (ev.a === 'gefangen') { hinlegen(ev.l); w.erwischtBild(ev); w.SFX.gefangen(); if (mein) w.meldung(`🧸 Erwischt!<br><small>${(ev.l || []).length ? 'Deine Sachen liegen noch da – hol sie dir zurück!' : 'Deine Schrauben sind sicher'}</small>`, '#ff7a3d', 3); }
  }
  function hinlegen(l) { for (const [n, x, y, z] of l || []) { const d = dinge.get(n); if (d) { d.von = null; d.p.set(+x || 0, +y || 0, +z || 0); d.mesh.position.copy(d.p); d.mesh.visible = true; } } }

  // ---------- Ich: zielen, greifen, hacken ----------
  const bitte = d => { if (w.chef()) wunsch(w.ich(), d); else w.senden(d); };
  function ziele() {
    const l = [];
    for (const d of dinge.values()) if (!d.von) l.push({ p: d.p, r: 0.42, text: ART[d.art].name + (ART[d.art].wert ? ` (${ART[d.art].wert} 🔩)` : ''), tu() { const t = tasche(w.ich().id); if (ART[d.art].wert && voll(t) >= platz()) { w.meldung(`🎒 Voll! (${platz()} Sachen)<br><small>${ich.r ? 'Bring alles zum Recycler' : 'Verkauf alles – oder kauf dir einen Rucksack'}</small>`, '#ffd23f', 1.8); return; } bitte({ a: 'nimm', n: d.nr }); } });
    for (const m of warenMesh) { const a = m.ware, hab = a.stufe ? ich.h >= a.stufe : ich[a.id] >= (a.viele || 1); l.push({ p: m.p, r: 0.5, text: a.viele ? `${a.text}: ${a.preis} 🔩 (${ich[a.id]}/${a.viele})` : hab ? `${a.text} ✅` : `${a.text}: ${a.preis} 🔩`, tu() { kaufen(a, hab); } }); }
    l.push({ p: LEVEL, r: 1.1, text: `⛏️ Minen-Stufe ${ich.l + 1} kaufen: ${ich.l * LEVEL_PREIS} 🔩`, tu() { const p = ich.l * LEVEL_PREIS; if (ich.g < p) { w.meldung(`🔩 Dir fehlen noch ${p - ich.g} Schrauben`, '#ff9a7a', 1.8); return; } ich.g -= p; ich.l++; merken(); levelMalen(); w.SFX.sieg(); w.meldung(`⭐ LEVEL ${ich.l}!` + (ich.l === 5 ? '<br><small>Du darfst jetzt in die tiefe Mine!</small>' : ich.l === 10 ? '<br><small>Du darfst jetzt in die Glutmine!</small>' : ''), '#ffe07a', 2.5); } });
    for (const t of tueren.values()) for (const k of t.knoepfe) l.push({ p: k.position, r: 0.45, text: t.zu ? '🟢 Tor AUF' : '🔴 Tor ZU', tu() { w.SFX.knopf(); bitte({ a: 'tor', t: t.id }); } });
    for (const p of RECYCLER) l.push({ p, r: 1.1, text: '♻️ Alles verkaufen', tu() { if (voll(tasche(w.ich().id))) bitte({ a: 'verkauf' }); else w.meldung('♻️ Du hast nichts zum Verkaufen dabei', '#8dffa8', 1.5); } });
    for (const id in TIEF_LEVEL) { const t = tueren.get(id); if (t.zu) l.push({ p: V((t.k.x0 + t.k.x1) / 2, 1.3, t.k.z1), r: 0.9, text: `🔒 Tür öffnen (Minen-Stufe ${TIEF_LEVEL[id]})`, tu() { if (ich.l >= TIEF_LEVEL[id]) bitte({ a: 'tief', t: id, l: ich.l }); else w.meldung(`🔒 Dafür brauchst du Level ${TIEF_LEVEL[id]}!<br><small>Du bist Level ${ich.l}. Level kaufst du an der ⭐ Tafel in der Lobby oder im Startraum</small>`, '#ffd23f', 3); } }); }
    for (const p of LIFTE) l.push({ p, r: 0.7, text: '🛗 Nach oben fahren', tu() { const e = w.ich(); e.pos.set(-28, 0.5, -10); e.vel.set(0, 0, 0); w.SFX.piep(); w.meldung('🛗 Du bist wieder am Eingang der Mine', '#bff4ff', 1.8); } });
    if (sicherungen < 2) l.push({ p: KASTEN, r: 0.7, text: `🔋 Sicherung einsetzen (${sicherungen}/2)`, tu() { if (tasche(w.ich().id).some(d => d.art === 'sicherung')) bitte({ a: 'sich' }); else w.meldung('🔋 Hier fehlen Sicherungen!<br><small>Tipp: Schau auf den blauen Automaten und auf die Garagen-Dächer</small>', '#bff4ff', 3.5); } });
    if (tueren.has('tresor') && tueren.get('tresor').zu) l.push({ p: LESER, r: 0.6, text: '💳 Karte benutzen', tu() { if (tasche(w.ich().id).some(d => d.art === 'karte')) bitte({ a: 'karte' }); else w.meldung('💳 Du brauchst die Schlüsselkarte!<br><small>Tipp: Sie liegt auf einem Schreibtisch im Büro</small>', '#ffe07a', 3); } });
    return l;
  }
  function anvisiert(dir) {
    const c = w.kamera.position, l = [];
    for (const z of ziele()) { tB.subVectors(z.p, c); const t = tB.dot(dir), d = tB.length(); if (t < 0 || d > 2.8) continue; const q = Math.sqrt(Math.max(0, d * d - t * t)); if (q < z.r) l.push([q / z.r + d * 0.15, z, d]); }
    l.sort((a, b) => a[0] - b[0]);
    for (const [, z, d] of l) { strahl.set(c, tB.subVectors(z.p, c).normalize()); strahl.far = Math.max(0.1, d - 0.7); if (!strahl.intersectObjects(fassbar, false).length) return z; }   // nicht durch Wände greifen
    return null;
  }
  function kaufen(a, hab) {
    if (hab) { w.meldung(a.viele ? '✅ Mehr kannst du nicht tragen!' : '✅ Das hast du schon!', '#8dffa8', 1.2); return; }
    if (ich.g < a.preis) { w.meldung(`🔩 Dir fehlen noch ${a.preis - ich.g} Schrauben`, '#ff9a7a', 1.8); return; }
    ich.g -= a.preis; if (a.stufe) ich.h = a.stufe; else ich[a.id]++; merken(); w.SFX.sieg();
    w.meldung(`🛒 Gekauft: ${a.text}!<br><small>${KAUF_TIPP[a.id]}</small>`, '#ffd23f', 3);
  }
  let hieb = 0, hackT = 0, ansicht = null, ansichtSt = 0, zielText = '', zielT = 0;
  const alt = [false, false];
  const wach = () => { const e = w.ich(); return e && w.spiel.phase === 'laeuft' && !e.baTot && !w.festgehalten(e) && !w.armlos(e); };
  const hackeDraussen = () => !w.inLobby() || (!!w.ich() && w.ich().pos.z < -6);   // 🏠 in der Lobby ist die Spitzhacke weggesteckt, erst in der Mine kommt sie raus
  function hacken() {
    if (!wach() || hackT > 0 || !hackeDraussen()) return;
    if (!ich.h) { w.meldung('⛏️ Du hast noch keine Spitzhacke!<br><small>Kauf eine im Laden in der Lobby oder im Startraum (50 🔩)</small>', '#ffd23f', 2.5); return; }
    hackT = 0.55; hieb = 0.35; w.SFX.hieb();
    const c = w.kamera.position, dir = w.kamera.getWorldDirection(tA); let best = -1, bd = 1e9;
    erze.forEach((e, i) => { if (e.hp <= 0) return; tB.set(e.p[0], 0.5, e.p[2]).sub(c); const d = tB.length(), t = tB.dot(dir), q = Math.sqrt(Math.max(0, d * d - t * t)); if (d < 3 && t > 0 && q < 0.95 && q < bd) { bd = q; best = i; } });
    if (best < 0) return;
    if (glut(erze[best]) && ich.h < 4) { w.SFX.tap('metall', 3); w.meldung('🔥 Zu hart! Dafür brauchst du die Glut-Spitzhacke', '#ff9a7a', 1.8); return; }
    bitte({ a: 'hack', i: best, s: ich.h });
  }
  function taste(code) {   // G = Dynamit · F = Falle · T = Tablet
    if (code === 'KeyT') { if (!ich.t) w.meldung('📱 Du hast noch kein Tablet!<br><small>Im Laden kostet es 60 🔩</small>', '#ffd23f', 2); else { tabAn = !tabAn; w.SFX.piep(); } return; }
    const was = { KeyG: 'd', KeyF: 'f' }[code]; if (!was || !wach()) return;
    if (!ich[was]) { w.meldung(was === 'd' ? '🧨 Du hast kein Dynamit!<br><small>Im Laden kostet es 40 🔩</small>' : '🪤 Du hast keine Bärenfalle!<br><small>Im Laden kostet sie 60 🔩</small>', '#ffd23f', 2); return; }
    if (sicher(w.ich().pos)) { w.meldung('🟢 Nicht hier am sicheren Platz!', '#8dffa8', 1.4); return; }
    ich[was]--; merken();
    if (was === 'd') { const v = w.kamera.getWorldDirection(V()).multiplyScalar(10); v.y += 2.5; w.SFX.hieb(); bitte({ a: 'dyn', v: p3(v) }); } else bitte({ a: 'falle' });
  }
  // 📱 Tablet: Karte von oben, rot = Monster, blau = Freunde
  let tabAn = false, tabEl = null, tabGrund = null, tabT = 0;
  function tabletUpdate(dt) {
    const an = tabAn && ich.t && !!wach(); if (!tabEl) { if (!an) return; tabEl = document.createElement('canvas'); tabEl.width = 230; tabEl.height = 385; tabEl.style.cssText = 'position:fixed;right:12px;top:50%;transform:translateY(-50%);height:min(56vh,385px);border:4px solid #23282c;border-radius:12px;pointer-events:none;z-index:5;opacity:.92'; document.body.appendChild(tabEl); }
    tabEl.style.display = an ? 'block' : 'none'; if (!an || (tabT -= dt) > 0) return; tabT = 0.15;
    const g = tabEl.getContext('2d'), S = 2.5, X = x => (x + 46) * S, Z = z => (z + 112) * S;
    if (!tabGrund) { tabGrund = document.createElement('canvas'); tabGrund.width = 230; tabGrund.height = 385; const q = tabGrund.getContext('2d'); q.fillStyle = '#0c1418'; q.fillRect(0, 0, 230, 385); for (let x = -46; x < 46; x++) for (let z = -112; z < -6; z++) if (inHoehle(x + 0.5, z + 0.5)) { q.fillStyle = z < -82 ? '#7a3a26' : z < -46 ? '#2a6a5a' : '#5a4a6a'; q.fillRect(X(x), Z(z), S + 0.5, S + 0.5); } q.fillStyle = '#4a5a62'; q.fillRect(X(-42), Z(-6), 84 * S, 36 * S); q.fillStyle = '#a8862a'; q.fillRect(X(-7), Z(-18), 14 * S, 12 * S); q.fillStyle = '#2f8a4c'; q.fillRect(X(-8), Z(30), 16 * S, 12 * S); q.beginPath(); q.arc(X(LAGER.x), Z(LAGER.z), 3.2 * S, 0, 7); q.fill(); q.fillStyle = '#0c1418'; for (const [x0, z0, x1, z1] of [[-14, -6, -14, -1.2], [-14, 1.2, -14, 18.5], [-14, 21.5, -14, 30], [14, -6, 14, -1.2], [14, 1.2, 14, 18.5], [14, 21.5, 14, 30], [-28, 10, -28, 18.8], [-28, 21.2, -28, 30], [-42, 10, -36.2, 10], [-33.8, 10, -21.2, 10], [-18.8, 10, -14, 10], [14, 10, 19.8, 10], [22.2, 10, 34.8, 10], [37.2, 10, 42, 10], [-14, 6, -9.5, 6], [-6.5, 6, 6.5, 6], [9.5, 6, 14, 6]]) q.fillRect(X(x0) - 1, Z(z0) - 1, (x1 - x0) * S + 2, (z1 - z0) * S + 2); }
    g.drawImage(tabGrund, 0, 0);
    if (w.inLobby()) { g.fillStyle = '#0c1418'; g.fillRect(X(-46), Z(-6), 34 * S, 200); g.fillRect(X(-12), Z(30), 60 * S, 40); g.fillStyle = '#cfd6d2'; g.fillRect(X(-43), Z(-6), 30 * S, 31 * S); g.fillRect(X(-13), Z(15.5), 2 * S, 3 * S); g.fillStyle = '#2f8a4c'; g.beginPath(); g.arc(X(LAGER.x), Z(LAGER.z), 3.2 * S, 0, 7); g.fill(); }
    for (const e of w.affen.values()) { if (e === w.ich()) continue; g.fillStyle = e.lava ? '#ff3a2a' : '#4aa8ff'; g.beginPath(); g.arc(X(e.pos.x), Z(e.pos.z), e.lava ? 5.5 : 4.5, 0, 7); g.fill(); }
    const e = w.ich(); g.save(); g.translate(X(e.pos.x), Z(e.pos.z)); g.rotate(-e.ry); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.fill(); g.restore();
  }
  function update(dt) {   // vor ichBewegen, damit die Hand nicht zuerst die Wand greift
    for (const t of tueren.values()) {
      const z = t.zu ? 0 : 1; if (t.o !== z) t.o = z > t.o ? Math.min(1, t.o + dt * 1.4) : Math.max(0, t.o - dt * 2.5);
      t.wackel = Math.max(0, (t.wackel || 0) - dt); t.mesh.position.y = TH / 2 + t.o * TH * 0.97; t.mesh.rotation.z = Math.sin(t.wackel * 60) * t.wackel * 0.08; t.k.y0 = t.o * TH * 0.97; t.k.y1 = t.k.y0 + TH;
      for (const k of t.knoepfe) k.material = t.zu ? MAT.rotAn : MAT.gruenAn;
    }
    for (const e of erze) if (e.wackel > 0) { e.wackel -= dt; e.mesh.rotation.z = Math.sin(e.wackel * 50) * 0.1 * Math.max(0, e.wackel) * 4; }
    bombenUpdate(dt); tabletUpdate(dt);
    hackT -= dt; hieb = Math.max(0, hieb - dt);
    if (ansichtSt !== ich.h) { if (ansicht) w.kamera.remove(ansicht); ansicht = ich.h ? hackeMesh(ich.h) : null; if (ansicht) { ansicht.scale.setScalar(0.62); w.kamera.add(ansicht); } ansichtSt = ich.h; }
    if (ansicht) { const s = Math.sin(Math.min(1, (0.35 - hieb) / 0.35) * Math.PI) * (hieb > 0 ? 1 : 0); ansicht.visible = !w.vrAn() && !!wach() && hackeDraussen(); ansicht.position.set(0.52 - s * 0.25, -0.38 + s * 0.12, -0.8 - s * 0.25); ansicht.rotation.set(-0.25 - s * 1.5, 1.2, 0.1); }
    greifen(dt);
    const drin = w.inLobby() && w.ich() && w.ich().pos.z < -6; if (drin && !warDrin && performance.now() - drinT > 60000) { drinT = performance.now(); w.meldung('⛏️ DIE MINE!<br><small>Sammle Beute und hau Kristalle kaputt (R). Aber leise: Hier laufen Monster herum! 🟢 Der grüne Kreis ist sicher</small>', '#ffd23f', 4); } warDrin = drin;
    // 🏠 Ausgang: reinlaufen = zurück in die Lobby
    const e = w.ich(), da = !w.inLobby() && wach() && Math.hypot(e.pos.x - HEIM.x, e.pos.z - HEIM.z) < 1.0 && e.pos.y < 3;
    if (da && !heimWar) { heimWar = true; if (w.chef()) { w.heim(); return; } w.meldung('🙋 Nur der Gastgeber kann alle zur Lobby bringen', '#ccc', 1.8); }
    heimWar = !!da;
  }
  function greifen(dt) {   // Hand drauf = nehmen, kaufen, verkaufen … (auch im Laden in der Lobby)
    if (!wach()) { alt[0] = alt[1] = false; zielText = ''; return; }
    for (const i of [0, 1]) {
      const h = w.hand[i], an = h.gedrueckt;
      if (an && !alt[i] && !w.ich().fehlt.has(i ? 'armR' : 'armL')) { const z = anvisiert(w.vrAn() ? w.handRichtung(h.seite, tC).clone() : w.kamera.getWorldDirection(tC).clone()); if (z) { h.packVersuch = true; h.fest = false; z.tu(); } }
      alt[i] = an;
    }
    zielT -= dt; if (zielT <= 0) { zielT = 0.1; const z = anvisiert(w.kamera.getWorldDirection(tC).clone()); zielText = z ? '✋ ' + z.text : ''; }
  }
  function aus() { if (ansicht) ansicht.visible = false; if (tabEl) tabEl.style.display = 'none'; if (!w.spiel.laeuft) tabAn = false; }
  function heimbringen() {   // zurück in die Lobby: Beute wird verkauft, wenn man an einem sicheren Platz ist
    const e = w.ich(); if (!e || !w.inBasis() || e.baTot || !sicher(e.pos)) return 0;
    const l = tasche(e.id), g = l.reduce((q, d) => q + ART[d.art].wert, 0); for (const d of l) dingWeg(d.nr);
    if (g) { ich.g += g; merken(); w.verkauft(g); } return g;
  }
  function hud() {
    const t = w.ich() ? tasche(w.ich().id) : [], extra = t.filter(d => !ART[d.art].wert).map(d => ART[d.art].name.split(' ')[0]).join('');
    return `🔩 ${ich.g} · 🎒 ${voll(t)}/${platz()} (${t.reduce((s, d) => s + ART[d.art].wert, 0)} 🔩)${extra ? ' ' + extra : ''}${ich.h && hackeDraussen() ? ' · R = ⛏️' : ''}${ich.d ? ` · G = 🧨${ich.d}` : ''}${ich.f ? ` · F = 🪤${ich.f}` : ''}${ich.t ? ' · T = 📱' : ''} · ⭐ ${ich.l}${w.ich() && sicher(w.ich().pos) ? ' · 🟢 sicher' : ''}`;
  }
  return { lobbyBauen, heimbringen, karte, wunsch, zeigen, regeln, rundeNeu, paket, anwenden, kennt, spur, gefangen, hacken, taste, update, aus, hud, ziel: () => zielText, sicher, test: { HEIM, LAGER, imLager, PL, dinge, tueren, ich, weit, navi, erze: () => erze, sicherungen: () => sicherungen, ziele, anvisiert, bomben, fallen, inHoehle, tasche, patrouille } };
}
