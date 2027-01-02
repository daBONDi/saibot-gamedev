// ♟️ Schach in 3D: Brett, Figuren, Bedienung. Die Regeln stehen in regeln.js.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Schach, denken, von, nach, wird, istRochade, istEnPassant, feldName, feldVon, K, D } from './regeln.js?v=1';
import { MEMES } from './memes.js?v=1';

const $ = id => document.getElementById(id);
const merken = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* egal */ } };
const holen = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) ?? sonst; } catch (e) { return sonst; } };
const opt = { gegner: 'ki', stufe: '1', farbe: '1', stil: 'holz', memes: 'an', ...holen('schach-einstellungen', {}) };
const stat = { spiele: 0, siege: 0, remis: 0, matt: 0, besiegt: {}, ...holen('schach-statistik', {}) };
const TIER = { 1: '🐣 Küken', 2: '🐰 Hase', 3: '🦊 Fuchs', 4: '🦉 Eule', 5: '🐉 Drache' };
const ZEICHEN = ['', '', '♞', '♝', '♜', '♛', '♚'];

// ---------- Bühne ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('brett'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
{ const p = new THREE.PMREMGenerator(renderer); szene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; }
const sonne = new THREE.DirectionalLight(0xffffff, 1.6); sonne.position.set(-5, 11, 4); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.02;
Object.assign(sonne.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); szene.add(sonne);

// ---------- Aussehen ----------
const bild = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const maserung = (a, b) => bild(256, (g, n) => { g.fillStyle = a; g.fillRect(0, 0, n, n); g.strokeStyle = b; for (let i = 0; i < 60; i++) { g.globalAlpha = 0.08 + Math.random() * 0.2; g.lineWidth = 0.5 + Math.random() * 2.5; const y = Math.random() * n; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(n / 3, y + Math.random() * 16 - 8, n * 2 / 3, y + Math.random() * 16 - 8, n, y); g.stroke(); } });
const adern = (a, b) => bild(256, (g, n) => { g.fillStyle = a; g.fillRect(0, 0, n, n); g.strokeStyle = b; for (let i = 0; i < 14; i++) { g.globalAlpha = 0.1 + Math.random() * 0.3; g.lineWidth = 0.5 + Math.random() * 2; let x = Math.random() * n, y = Math.random() * n; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += Math.random() * 60 - 20; y += Math.random() * 60 - 25; g.lineTo(x, y); } g.stroke(); } });
const M = o => new THREE.MeshStandardMaterial({ roughness: 0.4, ...o });
const STILE = {
  holz: () => ({ himmel: 0x2a1d16, tisch: M({ map: maserung('#4a2f20', '#1e110a'), roughness: 0.7 }), rahmen: M({ map: maserung('#5a3420', '#2a160c') }), schrift: '#f0cf98', hell: M({ map: maserung('#e8c795', '#a87b45') }), dunkel: M({ map: maserung('#8a5230', '#4a2814') }), weiss: M({ color: 0xf3dcb4, roughness: 0.35 }), schwarz: M({ color: 0x3a2119, roughness: 0.3 }) }),
  marmor: () => ({ himmel: 0x39424c, tisch: M({ color: 0x59636e, roughness: 0.6 }), rahmen: M({ map: adern('#2c3138', '#9aa4b0'), roughness: 0.2 }), schrift: '#ffffff', hell: M({ map: adern('#f4f2ee', '#8a8f98'), roughness: 0.15 }), dunkel: M({ map: adern('#4d6b62', '#d0e4dc'), roughness: 0.15 }), weiss: M({ color: 0xf8f6f0, roughness: 0.18 }), schwarz: M({ color: 0x23282e, roughness: 0.18 }) }),
  neon: () => ({ himmel: 0x070716, tisch: M({ color: 0x0c0c20, roughness: 0.5 }), rahmen: M({ color: 0x15153a, emissive: 0x2a1a80, emissiveIntensity: 0.4 }), schrift: '#6fe3ff', hell: M({ color: 0x2c3f86, emissive: 0x1c3fae, emissiveIntensity: 0.45 }), dunkel: M({ color: 0x120f2c, roughness: 0.25 }), weiss: M({ color: 0x9af4ff, emissive: 0x10b8e0, emissiveIntensity: 0.55 }), schwarz: M({ color: 0xff7ad0, emissive: 0xd01088, emissiveIntensity: 0.55 }) }),
};
let stil = null; const brett = new THREE.Group(), figuren = new THREE.Group(), zeichen = new THREE.Group(); szene.add(brett, figuren, zeichen);
const wo = (f, y = 0) => new THREE.Vector3((f & 7) - 3.5, y, 3.5 - (f >> 4));
function brettBauen() {
  brett.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); brett.clear(); stil = STILE[opt.stil] ? STILE[opt.stil]() : STILE.holz(); szene.background = new THREE.Color(stil.himmel); szene.fog = new THREE.Fog(stil.himmel, 22, 45);
  const kasten = (b, h, t, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), m); o.position.set(x, y, z); o.receiveShadow = true; brett.add(o); return o; };
  const tisch = new THREE.Mesh(new THREE.CircleGeometry(40, 48), stil.tisch); tisch.rotation.x = -Math.PI / 2; tisch.position.y = -0.5; tisch.receiveShadow = true; brett.add(tisch); if (stil.tisch.map) { stil.tisch.map.wrapS = stil.tisch.map.wrapT = THREE.RepeatWrapping; stil.tisch.map.repeat.set(10, 10); }
  kasten(9.2, 0.42, 9.2, stil.rahmen, 0, -0.29, 0).castShadow = true;
  for (let r = 0; r < 8; r++) for (let s = 0; s < 8; s++) kasten(1, 0.1, 1, (r + s) % 2 ? stil.hell : stil.dunkel, s - 3.5, -0.05, 3.5 - r);
  const text = (t, x, z, dreh) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ transparent: true, map: bild(64, g => { g.fillStyle = stil.schrift; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, 34); }) })); o.rotation.set(-Math.PI / 2, 0, dreh); o.position.set(x, -0.075, z); brett.add(o); };
  for (let i = 0; i < 8; i++) { text('abcdefgh'[i], i - 3.5, 4.3, 0); text('abcdefgh'[i], i - 3.5, -4.3, Math.PI); text(String(i + 1), -4.3, 3.5 - i, 0); text(String(i + 1), 4.3, 3.5 - i, Math.PI); }
  for (const f of figuren.children) f.traverse(o => { if (o.isMesh) o.material = f.userData.p > 0 ? stil.weiss : stil.schwarz; });
}

// ---------- Figuren (gedrechselt: Umriss einmal rundherum gedreht) ----------
const dreh = p => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 36);
const FUSS = [[0, 0], [0.36, 0], [0.38, 0.04], [0.37, 0.1], [0.3, 0.13], [0.31, 0.17], [0.27, 0.2]];
const FORM = [null, null, null, null, null, null, null];
FORM[1] = [dreh([...FUSS, [0.16, 0.3], [0.12, 0.46], [0.2, 0.5], [0.2, 0.53], [0.1, 0.55], [0.165, 0.62], [0.185, 0.7], [0.165, 0.78], [0.1, 0.85], [0, 0.875]])];
FORM[3] = [dreh([...FUSS, [0.17, 0.34], [0.12, 0.72], [0.22, 0.76], [0.22, 0.8], [0.12, 0.83], [0.17, 0.92], [0.19, 1.0], [0.16, 1.12], [0.08, 1.24], [0.04, 1.27]]), new THREE.SphereGeometry(0.055, 16, 12).translate(0, 1.31, 0), new THREE.TorusGeometry(0.15, 0.022, 8, 28).rotateX(1.05).translate(0, 1.07, 0.02)];
FORM[4] = [dreh([...FUSS, [0.21, 0.32], [0.19, 0.68], [0.27, 0.74], [0.28, 0.93], [0.2, 0.93], [0.2, 0.84], [0, 0.84]]), ...[0, 1, 2, 3, 4, 5].map(i => new THREE.BoxGeometry(0.1, 0.12, 0.13).translate(0, 0.97, 0.235).rotateY(i * Math.PI / 3))];
FORM[5] = [dreh([...FUSS, [0.2, 0.36], [0.13, 0.9], [0.24, 0.96], [0.24, 1.0], [0.14, 1.03], [0.17, 1.14], [0.26, 1.33], [0.2, 1.34], [0.1, 1.4], [0, 1.42]]), new THREE.SphereGeometry(0.07, 16, 12).translate(0, 1.46, 0), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.SphereGeometry(0.045, 10, 8).translate(0, 1.36, 0.235).rotateY(i * Math.PI / 4))];
FORM[6] = [dreh([...FUSS, [0.21, 0.36], [0.15, 0.98], [0.26, 1.04], [0.26, 1.09], [0.16, 1.12], [0.2, 1.24], [0.25, 1.42], [0.2, 1.47], [0.08, 1.53], [0, 1.54]]), new THREE.BoxGeometry(0.07, 0.28, 0.07).translate(0, 1.66, 0), new THREE.BoxGeometry(0.2, 0.07, 0.07).translate(0, 1.7, 0)];
{ // 🐴 Springer: Pferdekopf aus einem Umriss, etwas dick gemacht. Er schaut nach +x, wird dann nach vorne gedreht.
  const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.bezierCurveTo(-0.3, 0.3, -0.27, 0.62, -0.06, 0.82); s.lineTo(-0.05, 0.96); s.lineTo(0.05, 0.84); s.bezierCurveTo(0.16, 0.78, 0.24, 0.66, 0.35, 0.53); s.bezierCurveTo(0.4, 0.46, 0.36, 0.38, 0.27, 0.38); s.bezierCurveTo(0.2, 0.42, 0.12, 0.44, 0.05, 0.42); s.bezierCurveTo(0.1, 0.3, 0.24, 0.2, 0.22, 0); s.closePath();
  const k = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.035, bevelSegments: 4, curveSegments: 14 }).translate(0, 0.21, -0.1).rotateY(Math.PI / 2);
  const augen = [-1, 1].map(q => new THREE.SphereGeometry(0.03, 10, 8).translate(q * 0.165, 0.86, -0.1));
  const maehne = [0, 1, 2, 3, 4].map(i => new THREE.SphereGeometry(0.06, 10, 8).scale(0.8, 1.2, 1).translate(0, 0.45 + i * 0.13, [0.27, 0.27, 0.23, 0.16, 0.07][i]));
  FORM[2] = [dreh([...FUSS, [0.24, 0.24], [0, 0.24]]), k, ...augen, ...maehne]; }
function figurBauen(p) {
  const g = new THREE.Group(); for (const f of FORM[Math.abs(p)]) { const m = new THREE.Mesh(f, p > 0 ? stil.weiss : stil.schwarz); m.castShadow = m.receiveShadow = true; g.add(m); }
  g.rotation.y = (p < 0 ? Math.PI : 0) + (Math.abs(p) === 2 ? 0.95 : 0);   // Springer etwas schräg, damit man den Pferdekopf sieht
  g.userData.p = p; figuren.add(g); return g;
}

// ---------- Spiel ----------
let spiel = new Schach(), aufFeld = new Map(), geschlagen = [], laeuft = false, ich = 1, gewaehlt = -1, erlaubt = [], letzter = null, denkt = false, fertig = null, runde = 0, tippZug = null, notation = [], gezaehlt = false, tippBenutzt = false;
const bewegungen = [];
const kiSpiel = () => opt.gegner === 'ki', binDran = () => laeuft && !fertig && !denkt && !meme.wartet && !bewegungen.length && $('umwandeln').hidden && (!kiSpiel() || spiel.dran === ich);
function ablage(p, i) { const s = p > 0 ? 1 : -1; return new THREE.Vector3(-s * (5.35 + Math.floor(i / 8) * 0.75), -0.5, s * (3.4 - (i % 8) * 0.95)); }   // geschlagene Figuren neben dem Brett
function figurenStellen() {
  memeWeg(); figuren.clear(); aufFeld.clear(); bewegungen.length = 0;
  for (let f = 0; f < 120; f++) if (!(f & 0x88) && spiel.b[f]) { const g = figurBauen(spiel.b[f]); g.position.copy(wo(f)); aufFeld.set(f, g); }
  geschlagen = []; for (const s of spiel.stapel) if (s[1]) wegstellen(figurBauen(s[1]), true);
}
function wegstellen(g, sofort) {
  const p = g.userData.p, n = geschlagen.filter(x => Math.sign(x.userData.p) === Math.sign(p)).length, z = ablage(p, n); geschlagen.push(g);
  if (sofort) { g.position.copy(z); g.scale.setScalar(0.8); } else bewegen(g, z, 1.6, 0.6, 0.8);
}
function bewegen(g, ziel, hoch, dauer, gr = 1) { bewegungen.push({ g, a: g.position.clone(), b: ziel, hoch, t: 0, dauer, gr0: g.scale.x, gr }); }
function schreiben(z, weg) {   // Zug aufschreiben, z. B. ♞f3
  const p = Math.abs(spiel.b[von(z)]); if (istRochade(z)) return nach(z) > von(z) ? 'O-O' : 'O-O-O';
  return ZEICHEN[p] + (weg ? (p === 1 ? 'abcdefgh'[von(z) & 7] : '') + 'x' : '') + feldName(nach(z)) + (wird(z) ? ZEICHEN[wird(z)] : '');
}
// 😂 Erst das Meme über der Figur, dann der Zug
const meme = { g: null, wartet: false, uhr: 0, letztes: '' };
function memeWeg() { clearTimeout(meme.uhr); meme.g = null; meme.wartet = false; $('meme').hidden = true; }
function memeArt(z) {
  const figur = Math.abs(spiel.b[von(z)]), opfer = istEnPassant(z) ? 1 : Math.abs(spiel.b[nach(z)]);
  spiel.spielen(z); const ende = spiel.ende(), schach = spiel.schach(); spiel.nehmen();   // kurz ausprobieren, was passiert
  return ende ? (ende.art === 'matt' ? 'matt' : 'remis') : schach ? 'schach' : wird(z) ? 'umwandeln' : opfer === D ? 'dame' : opfer ? 'schlag' : istRochade(z) ? 'rochade' : figur === 2 ? 'springer' : 'zug';
}
function ankuendigen(z) {
  if (opt.memes === 'aus') { ziehen(z); return; }
  memeWeg(); const liste = MEMES[memeArt(z)].filter(m => m[1] !== meme.letztes), [gesicht, spruch] = liste[Math.random() * liste.length | 0];
  meme.letztes = spruch; meme.g = aufFeld.get(von(z)); meme.wartet = true; gewaehlt = -1; erlaubt = []; tippZug = null; zeigen();
  $('memeGesicht').textContent = gesicht; $('memeText').textContent = spruch;
  const m = $('meme'); m.hidden = true; void m.offsetWidth; m.hidden = false; memeSetzen();   // neu aufpoppen lassen
  const r = runde;
  meme.uhr = setTimeout(() => { if (r !== runde) { memeWeg(); return; } meme.wartet = false; ziehen(z); meme.uhr = setTimeout(memeWeg, 800); }, 1200);
}
const kopf = new THREE.Vector3();
function memeSetzen() {   // das Meme bleibt über seiner Figur, auch wenn sie losfliegt oder man die Kamera dreht
  if (!meme.g) return; kopf.copy(meme.g.position); kopf.y += 1.75; kopf.project(kamera); const m = $('meme'), halb = m.offsetWidth / 2 + 6;
  m.style.left = Math.min(innerWidth - halb, Math.max(halb, (kopf.x + 1) / 2 * innerWidth)) + 'px';
  m.style.top = Math.max(m.offsetHeight + 6, (1 - kopf.y) / 2 * innerHeight) + 'px';
}
function ziehen(z) {
  const f = von(z), t = nach(z), w = spiel.dran, g = aufFeld.get(f), wegFeld = istEnPassant(z) ? t - 16 * w : t, opfer = aufFeld.get(wegFeld), springt = Math.abs(spiel.b[f]) === 2;
  let text = schreiben(z, !!opfer); spiel.spielen(z);
  if (opfer) { aufFeld.delete(wegFeld); wegstellen(opfer); }
  aufFeld.delete(f); aufFeld.set(t, g); bewegen(g, wo(t), springt ? 1.3 : 0.35, 0.42); bewegungen[bewegungen.length - 1].wird = wird(z) ? [t, wird(z) * w] : null;
  if (istRochade(z)) { const [q, r] = t > f ? [t + 1, t - 1] : [t - 2, t + 1], turm = aufFeld.get(q); aufFeld.delete(q); aufFeld.set(r, turm); bewegen(turm, wo(r), 1.5, 0.55); }
  fertig = spiel.ende(); const schach = spiel.schach(); if (schach) text += fertig && fertig.art === 'matt' ? '#' : '+'; notation.push(text);
  letzter = [f, t]; gewaehlt = -1; erlaubt = []; tippZug = null; klang(fertig ? 'ende' : schach ? 'schach' : opfer ? 'schlag' : 'zug'); sichern(); zeigen();
  if (fertig) { const r = runde; auswerten(); setTimeout(() => { if (r === runde && fertig) schlussZeigen(); }, 1300); } else weiter();
}
function weiter() {
  if (!laeuft || fertig) return;
  if (kiSpiel() && spiel.dran !== ich) { denkt = true; const r = runde; zeigen(); const t0 = performance.now(); fragen(+opt.stufe).then(z => setTimeout(() => { if (r !== runde || !z) return; denkt = false; ankuendigen(z); }, Math.max(0, 750 - (performance.now() - t0)))); }
  else if (!kiSpiel() && opt.mitdrehen) setTimeout(() => blickAuf(spiel.dran), 500);
}
// 🧠 Der Computer denkt in einem Helfer nach (falls das nicht geht: direkt hier)
let helfer = null, frage = 0; const wartet = new Map();
function helferStarten() { try { helfer = new Worker(new URL('denker.js?v=1', import.meta.url), { type: 'module' }); helfer.onmessage = e => { const f = wartet.get(e.data.nr); wartet.delete(e.data.nr); if (f) f.ok(e.data.zug); }; helfer.onerror = () => { helfer = null; for (const f of wartet.values()) f.ok(selbst(f.stufe)); wartet.clear(); }; } catch (e) { helfer = null; } }
const selbst = stufe => { const g = new Schach(); for (const s of spiel.stapel) g.spielen(s[0]); return denken(g, Math.min(stufe, 4)); };
const fragen = stufe => new Promise(ok => { if (!helfer) { setTimeout(() => ok(selbst(stufe)), 30); return; } const nr = ++frage; wartet.set(nr, { ok, stufe }); helfer.postMessage({ nr, stufe, zuege: spiel.stapel.map(s => s[0]) }); });
helferStarten();

function neu() {
  runde++; spiel = new Schach(); notation = []; fertig = null; letzter = null; tippZug = null; gewaehlt = -1; erlaubt = []; denkt = false; gezaehlt = false; tippBenutzt = false;
  ich = kiSpiel() ? +opt.farbe || (Math.random() < 0.5 ? 1 : -1) : 1; losgehts();
}
function losgehts() { laeuft = true; figurenStellen(); for (const x of ['start', 'schluss', 'umwandeln']) $(x).hidden = true; for (const x of ['oben', 'zuege', 'knoepfe']) $(x).hidden = false; blickAuf(kiSpiel() ? ich : opt.mitdrehen ? spiel.dran : 1); sichern(); zeigen(); weiter(); }
function sichern() { if (fertig || !spiel.stapel.length) { try { localStorage.removeItem('schach-partie'); } catch (e) { /* egal */ } } else merken('schach-partie', { zuege: spiel.stapel.map(s => s[0]), gegner: opt.gegner, stufe: opt.stufe, ich, tipp: tippBenutzt }); }
function laden() {
  const p = holen('schach-partie', null); if (!p || !Array.isArray(p.zuege)) return;
  const g = new Schach(), alt = spiel; notation = []; spiel = g;
  for (const z of p.zuege) { if (!g.zuege().includes(z)) { spiel = alt; notation = []; return; } let t = schreiben(z, g.b[nach(z)] || istEnPassant(z)); g.spielen(z); if (g.schach()) t += '+'; notation.push(t); }
  runde++; opt.gegner = p.gegner === 'zwei' ? 'zwei' : 'ki'; opt.stufe = TIER[p.stufe] ? String(p.stufe) : '1'; ich = p.ich === -1 ? -1 : 1; tippBenutzt = !!p.tipp; fertig = null; denkt = false; gezaehlt = false; gewaehlt = -1; erlaubt = []; tippZug = null;
  const l = p.zuege[p.zuege.length - 1]; letzter = l ? [von(l), nach(l)] : null; wahlZeigen(); losgehts();
}
function auswerten() {
  if (!kiSpiel() || gezaehlt) return; gezaehlt = true; stat.spiele++;
  if (fertig.sieger === ich) { stat.siege++; stat.matt++; stat.besiegt[opt.stufe] = (stat.besiegt[opt.stufe] || 0) + 1; } else if (!fertig.sieger) stat.remis++;
  merken('schach-statistik', stat); statZeigen();
}
function schlussZeigen() {
  const GRUND = { patt: 'Patt! Wer dran ist, kann nicht mehr ziehen, steht aber nicht im Schach.', dreimal: 'Dreimal dieselbe Stellung.', fuenfzig: '50 Züge lang kein Bauer bewegt und nichts geschlagen.', material: 'So wenige Figuren können kein Matt mehr schaffen.' };
  const s = fertig.sieger; $('schlussTitel').textContent = !s ? '🤝 Unentschieden!' : !kiSpiel() ? (s > 0 ? '🏆 Weiß gewinnt!' : '🏆 Schwarz gewinnt!') : s === ich ? '🏆 Du hast gewonnen!' : '😮 Der Computer gewinnt!';
  $('schlussText').textContent = s ? (kiSpiel() && s !== ich ? 'Schachmatt! Nicht schlimm, mit jedem Spiel wirst du besser.' : 'Schachmatt!') : GRUND[fertig.art]; $('schluss').hidden = false;
}

// ---------- Anzeige ----------
const punktGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.03, 24), ringGeo = new THREE.TorusGeometry(0.42, 0.045, 8, 36).rotateX(Math.PI / 2), feldGeo = new THREE.PlaneGeometry(0.98, 0.98).rotateX(-Math.PI / 2);
const F = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1 }), GRUEN = F(0x3ad66a), ROT = F(0xff3b30), GELB = F(0xffd23f, 0.42), WAHL = F(0x3ad66a, 0.5), ALARM = F(0xff2010, 0.6), BLAU = F(0x3aa0ff, 0.6);
function zeigen() {
  zeichen.clear(); const setz = (geo, m, f, y = 0.012) => { const o = new THREE.Mesh(geo, m); o.position.copy(wo(f, y)); zeichen.add(o); };
  if (letzter) for (const f of letzter) setz(feldGeo, GELB, f, 0.006);
  const schach = laeuft && spiel.schach(); if (schach) setz(feldGeo, ALARM, spiel.koenig[spiel.dran], 0.01);
  if (tippZug) for (const f of [von(tippZug), nach(tippZug)]) setz(feldGeo, BLAU, f, 0.014);
  if (gewaehlt >= 0) { setz(feldGeo, WAHL, gewaehlt, 0.016); for (const t of new Set(erlaubt.map(nach))) spiel.b[t] || erlaubt.some(z => nach(z) === t && istEnPassant(z)) ? setz(ringGeo, ROT, t, 0.05) : setz(punktGeo, GRUEN, t, 0.03); }
  const farbe = spiel.dran > 0 ? '⚪ Weiß ist dran' : '⚫ Schwarz ist dran';
  $('wer').textContent = fertig ? (fertig.sieger ? 'Schachmatt!' : 'Unentschieden!') : denkt ? '🤔 Der Computer denkt …' : kiSpiel() ? 'Du bist dran!' : farbe;
  $('info').textContent = !fertig && schach ? '⚠️ Schach! Rette den König!' : kiSpiel() ? `gegen ${TIER[opt.stufe]}` : ''; $('oben').classList.toggle('alarm', !!schach && !fertig);
  $('zurueck').disabled = !spiel.stapel.length || denkt || (kiSpiel() && ich < 0 && spiel.stapel.length < 2); $('tipp').disabled = !!fertig || denkt; $('drehen').classList.toggle('an', !kiSpiel() && !!opt.mitdrehen); $('ansicht').classList.toggle('an', oben);
  const l = $('zuege'); l.textContent = ''; for (let i = 0; i < notation.length; i += 2) { const d = document.createElement('div'); for (const t of [`${i / 2 + 1}.`, notation[i], notation[i + 1] || '']) { const s = document.createElement('span'); s.textContent = t; d.append(s); } l.append(d); } l.scrollTop = 1e6; l.hidden = !laeuft || !notation.length;
}
function statZeigen() { $('statistik').textContent = stat.spiele ? `🏆 ${stat.siege} Siege · 🤝 ${stat.remis} Unentschieden · ♟️ ${stat.spiele} Spiele` : ''; }
function wahlZeigen() { for (const r of document.querySelectorAll('[data-wahl]')) for (const b of r.children) b.classList.toggle('an', opt[r.dataset.wahl] === b.dataset.w); $('nurKi').hidden = !kiSpiel(); }
function menue() { memeWeg(); runde++; denkt = false; laeuft = false; for (const x of ['oben', 'zuege', 'knoepfe', 'schluss', 'umwandeln']) $(x).hidden = true; $('start').hidden = false; $('weiter').hidden = !holen('schach-partie', null); statZeigen(); }

// ---------- Bedienung ----------
function feldAntippen(f) {
  if (!binDran()) return; const treffer = erlaubt.filter(z => nach(z) === f);
  if (gewaehlt >= 0 && treffer.length) {
    if (treffer.length === 1) { ankuendigen(treffer[0]); return; }
    $('umwandeln').hidden = false; $('umwandeln').onclick = e => { const u = e.target.dataset.u; if (!u) return; $('umwandeln').hidden = true; ankuendigen(treffer.find(z => wird(z) === +u)); }; return;
  }
  if (f >= 0 && f !== gewaehlt && spiel.b[f] * spiel.dran > 0) { gewaehlt = f; erlaubt = spiel.zuege().filter(z => von(z) === f); klang('wahl'); } else { gewaehlt = -1; erlaubt = []; }
  zeigen();
}
const strahl = new THREE.Raycaster(), ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pkt = new THREE.Vector3();
function feldBei(x, y) {   // zuerst die Figur selbst, sonst das Feld auf dem Brett
  strahl.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), kamera);
  const ausBrett = () => { if (!strahl.ray.intersectPlane(ebene, pkt)) return -1; const s = Math.floor(pkt.x + 4), r = Math.floor(4 - pkt.z); return s < 0 || s > 7 || r < 0 || r > 7 ? -1 : r * 16 + s; };
  const boden = ausBrett(); if (gewaehlt >= 0 && erlaubt.some(z => nach(z) === boden)) return boden;
  const t = strahl.intersectObjects([...aufFeld.values()], true)[0]; if (t) for (const [f, g] of aufFeld) if (g === t.object.parent) return f;
  return boden;
}
let az = 0, hoehe = 0.95, abst = 13.6, zAz = 0, zHoehe = 0.95, oben = false; const finger = new Map(); let gezogen = 0, zwei = 0;
function blickAuf(w) { zAz = w > 0 ? 0 : Math.PI; az = Math.atan2(Math.sin(az), Math.cos(az)); if (az < -1.5) az += Math.PI * 2; zHoehe = oben ? 1.3 : 0.95; }
const lw = $('brett');
lw.addEventListener('pointerdown', e => { tonAn(); lw.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size === 1) gezogen = 0; zwei = 0; });
lw.addEventListener('pointermove', e => {
  const a = finger.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; finger.set(e.pointerId, [e.clientX, e.clientY]); gezogen += Math.abs(dx) + Math.abs(dy);
  if (finger.size === 2) { const [p, q] = [...finger.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (zwei) abst = Math.min(20, Math.max(7, abst * zwei / d)); zwei = d; gezogen = 99; return; }
  if (gezogen > 10) { zAz = az -= dx * 0.006; zHoehe = hoehe = Math.min(1.565, Math.max(0.25, hoehe + dy * 0.005)); if (oben) { oben = false; $('ansicht').classList.remove('an'); } }
});
const los = e => { if (!finger.delete(e.pointerId)) return; zwei = 0; if (e.type === 'pointerup' && gezogen <= 10 && !finger.size) feldAntippen(feldBei(e.clientX, e.clientY)); };
lw.addEventListener('pointerup', los); lw.addEventListener('pointercancel', los);
lw.addEventListener('wheel', e => { e.preventDefault(); abst = Math.min(20, Math.max(7, abst * (1 + Math.sign(e.deltaY) * 0.07))); }, { passive: false });
for (const r of document.querySelectorAll('[data-wahl]')) r.onclick = e => { const w = e.target.dataset.w; if (!w) return; opt[r.dataset.wahl] = w; merken('schach-einstellungen', opt); wahlZeigen(); if (r.dataset.wahl === 'stil') { brettBauen(); } };
$('los').onclick = $('nochmal').onclick = () => { tonAn(); neu(); }; $('weiter').onclick = () => { tonAn(); laden(); }; $('menue').onclick = $('zumMenue').onclick = menue;
$('anschauen').onclick = () => { $('schluss').hidden = true; }; $('hilfeAuf').onclick = () => { $('hilfe').hidden = false; }; $('hilfeZu').onclick = () => { $('hilfe').hidden = true; };
$('ansicht').onclick = () => { oben = !oben; zHoehe = oben ? 1.3 : 0.95; zeigen(); };
$('drehen').onclick = () => { if (kiSpiel()) { blickAuf(Math.cos(zAz) > 0 ? -1 : 1); return; } opt.mitdrehen = !opt.mitdrehen; merken('schach-einstellungen', opt); blickAuf(opt.mitdrehen ? spiel.dran : 1); zeigen(); };   // zu zweit: Brett dreht sich nach jedem Zug mit
$('zurueck').onclick = () => {
  if (denkt || !spiel.stapel.length || !$('umwandeln').hidden) return; memeWeg(); runde++; $('schluss').hidden = true;
  let n = kiSpiel() && spiel.dran === ich ? 2 : 1; while (n-- && spiel.stapel.length) { spiel.nehmen(); notation.pop(); }
  fertig = null; gewaehlt = -1; erlaubt = []; tippZug = null; const l = spiel.stapel[spiel.stapel.length - 1]; letzter = l ? [von(l[0]), nach(l[0])] : null; figurenStellen(); sichern(); zeigen(); weiter();
};
$('tipp').onclick = async () => { if (!binDran()) return; const r = runde, n = spiel.stapel.length; $('tipp').disabled = true; $('wer').textContent = '💡 Ich überlege …'; const z = await fragen(4); if (r !== runde || n !== spiel.stapel.length) return; tippBenutzt = true; tippZug = z; zeigen(); };

// ---------- Ton ----------
let ac = null; function tonAn() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* egal */ } }
function ton(f, wann, dauer, laut, form = 'triangle') { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wann; o.type = form; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dauer); }
function klack(wann, laut, hoch = 900) { const n = ac.sampleRate * 0.06 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 9); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hoch; f.Q.value = 1.5; g.gain.value = laut; s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + wann); ton(hoch / 5, wann, 0.09, laut * 0.35, 'sine'); }
function klang(a) { if (!ac) return; if (a === 'wahl') { klack(0, 0.25, 1500); return; } klack(0.38, 0.9); if (a === 'schlag') klack(0.46, 0.8, 600); if (a === 'schach') { ton(660, 0.45, 0.2, 0.12); ton(880, 0.58, 0.3, 0.12); } if (a === 'ende') [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.6 + i * 0.14, 0.5, 0.12)); }

// ---------- Bild für Bild ----------
let weiter_ = 1, vorher = performance.now(), breite = 0, hochB = 0;
function schleife(jetzt) {
  const dt = Math.min(0.05, (jetzt - vorher) / 1000); vorher = jetzt;
  if (breite !== innerWidth || hochB !== innerHeight) { breite = innerWidth; hochB = innerHeight; renderer.setSize(breite, hochB); kamera.aspect = breite / hochB; kamera.setViewOffset(breite, hochB, 0, Math.round(hochB * 0.035), breite, hochB);   /* etwas höher, damit die Knöpfe nichts verdecken */ }
  for (let i = bewegungen.length - 1; i >= 0; i--) {
    const b = bewegungen[i]; b.t = Math.min(1, b.t + dt / b.dauer); const s = b.t * b.t * (3 - 2 * b.t); b.g.position.lerpVectors(b.a, b.b, s); b.g.position.y += Math.sin(b.t * Math.PI) * b.hoch; b.g.scale.setScalar(b.gr0 + (b.gr - b.gr0) * s);
    if (b.t >= 1) { bewegungen.splice(i, 1); if (b.wird) { figuren.remove(b.g); const n = figurBauen(b.wird[1]); n.position.copy(wo(b.wird[0])); aufFeld.set(b.wird[0], n); } }
  }
  if (!laeuft && !$('start').hidden) zAz = az += dt * 0.12;
  az += (zAz - az) * (1 - Math.exp(-dt * 6)); hoehe += (zHoehe - hoehe) * (1 - Math.exp(-dt * 6));
  weiter_ += ((oben ? 1.22 : 1) - weiter_) * (1 - Math.exp(-dt * 6)); const e = abst * Math.max(weiter_, 1.12 / kamera.aspect); kamera.position.set(Math.sin(az) * Math.cos(hoehe) * e, Math.sin(hoehe) * e, Math.cos(az) * Math.cos(hoehe) * e); kamera.lookAt(0, 0, 0);
  szene.fog.near = e + 9; szene.fog.far = e + 32; kamera.updateMatrixWorld(); memeSetzen(); renderer.render(szene, kamera); requestAnimationFrame(schleife);
}
brettBauen(); figurenStellen(); wahlZeigen(); menue(); requestAnimationFrame(schleife);
window.SCHACH = { get spiel() { return spiel; }, get denkt() { return denkt; }, get fertig() { return fertig; }, get aufFeld() { return aufFeld; }, get bewegt() { return bewegungen.length + (meme.wartet ? 1 : 0); }, get ich() { return ich; }, feldAntippen, feldVon, feldName, feldBei, wo, kamera, opt, stat, szene, geschlagen: () => geschlagen.length,
  stellung(fen) { runde++; spiel = new Schach(fen); notation = []; letzter = null; fertig = null; denkt = false; gewaehlt = -1; erlaubt = []; figurenStellen(); zeigen(); } };
