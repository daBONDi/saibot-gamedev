// 🏗️ Baut aus karten.js echte 3D-Modelle (1 Einheit = 1 Meter). Läuft im Browser (bauen.html), gestartet von bauen-start.js
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const S = 0.042, HM = 0.03;                       // Karten-Einheit → Meter (Breite / Höhe)
const X = x => (x - 800) * S, Z = y => (y - 500) * S;
let SPIEL = false;   // true = Modell fürs Spiel: ohne alles, was das Spiel selbst zeichnet (Boden, Podeste, Zonen, Startplätze)
let zufall = 1; const rnd = () => (zufall = (zufall * 16807) % 2147483647) / 2147483647;

// ---------- Muster-Bilder ----------
const texCache = {};
function muster(art) {
  if (texCache[art]) return texCache[art];
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, n, n);
  const korn = (anz, a, gr = 3) => { for (let i = 0; i < anz; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * a})`; const r = 1 + rnd() * gr; g.fillRect(rnd() * n, rnd() * n, r, r); } };
  const linie = (x, y, w, h, a = .22) => { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(x, y, w, h); };
  if (art === 'fliesen') { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `rgba(0,0,0,${rnd() * .07})`; g.fillRect(i * 128, j * 128, 128, 128); } for (let i = 0; i < 2; i++) { linie(i * 128, 0, 4, n); linie(0, i * 128, n, 4); } korn(500, .07); }
  if (art === 'beton') { korn(2500, .1, 4); linie(0, 0, 3, n, .2); linie(0, 0, n, 3, .2); }
  if (art === 'gras') { for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '20,60,10' : '255,255,190'},${rnd() * .3})`; g.beginPath(); const x = rnd() * n, y = rnd() * n; g.moveTo(x, y); g.lineTo(x + rnd() * 6 - 3, y - 4 - rnd() * 8); g.stroke(); } }
  if (art === 'sand') { korn(3500, .1, 2); g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(120,80,20,.1)'; g.beginPath(); for (let x = 0; x <= n; x += 8) g.lineTo(x, i * 32 + 16 + Math.sin(x / n * Math.PI * 4 + i) * 6); g.stroke(); } }
  if (art === 'eis') { korn(300, .08); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(60,140,200,${.1 + rnd() * .2})`; g.beginPath(); let x = rnd() * n, y = rnd() * n; g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += rnd() * 70 - 35, y += rnd() * 70 - 35); g.stroke(); } }
  if (art === 'stein') { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .22})`; g.beginPath(); g.roundRect(((i + (j % 2) / 2) * 86) % n + 3, j * 64 + 3, 78, 58, 14); g.fill(); } korn(1500, .13, 4); }
  if (art === 'ziegel') { for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32; for (const o of [0, -n]) { g.fillStyle = `rgba(0,0,0,${.04 + ((i * 7 + j * 5) % 5) * .035})`; g.fillRect(x + o + 2, j * 32 + 2, 60, 28); } } for (let j = 0; j < 8; j++) linie(0, j * 32, n, 3, .28); korn(900, .09); }
  if (art === 'holz') { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .18})`; g.fillRect(0, i * 64, n, 64); linie(0, i * 64, n, 4, .4); for (let k = 0; k < 9; k++) linie(rnd() * n * .6, i * 64 + 6 + rnd() * 54, 60 + rnd() * 100, 1.5, .14); linie([40, 170, 90, 220][i], i * 64, 3, 64, .35); } }
  if (art === 'blech') { for (let i = 0; i < 8; i++) { const v = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); v.addColorStop(0, 'rgba(0,0,0,.35)'); v.addColorStop(.5, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = v; g.fillRect(i * 32, 0, 32, n); } }
  if (art === 'platten') { for (let i = 0; i < 2; i++) { linie(i * 128, 0, 4, n, .35); linie(0, i * 128, n, 4, .35); } for (const x of [12, 116, 140, 244]) for (const y of [12, 116, 140, 244]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } korn(500, .06); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return texCache[art] = t;
}
// ---------- Baukasten ----------
let toepfe, mats;
// Material: 'farbe|muster|extra'  extra: glas, leucht, metall
function mat(k) {
  if (mats[k]) return mats[k];
  const [farbe, mu, ex] = k.split('|'); const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: .82, name: k });
  if (mu) m.map = muster(mu);
  if (ex === 'glas') Object.assign(m, { transparent: true, opacity: .42, roughness: .1, side: THREE.DoubleSide, depthWrite: false });
  if (ex === 'eis') Object.assign(m, { roughness: .18, metalness: .05 });
  if (ex === 'wasser') Object.assign(m, { roughness: .45, transparent: true, opacity: .9 });
  if (ex === 'leucht') { m.emissive = new THREE.Color(farbe); m.emissiveIntensity = .9; }
  if (ex === 'metall') Object.assign(m, { roughness: .35, metalness: .6 });
  if (ex === 'stoff') m.side = THREE.DoubleSide;
  return mats[k] = m;
}
function rein(k, geo, lage) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (lage) g.applyMatrix4(lage);
  for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);   // Muster in echten Metern (1 Bild = 2 m)
  for (let i = 0; i < p.count; i += 3) {
    const nx = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), ny = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), nz = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
    for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j); const [u, v] = ny > nx && ny > nz ? [x, -z] : nx > nz ? [z, y] : [x, y]; uv[j * 2] = u / 2; uv[j * 2 + 1] = v / 2; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); (toepfe[k] ||= []).push(g);
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
// Kiste: Ecke in Karten-Einheiten, Höhen in Metern
const kiste = (k, x, y, w, h, u, o) => rein(k, new THREE.BoxGeometry(w * S, o - u, h * S), M4(X(x + w / 2), (u + o) / 2, Z(y + h / 2)));
// Formen: Mitte (x, y) in Karten-Einheiten, der Rest in Metern
const form = (k, geo, x, y, hoch, rx, ry, rz, s) => rein(k, geo, M4(X(x), hoch, Z(y), rx, ry, rz, s));
const rolle = (k, x, y, r1, r2, u, o, seg = 16) => rein(k, new THREE.CylinderGeometry(r2, r1, o - u, seg), M4(X(x), (u + o) / 2, Z(y)));
const kugel = (k, x, y, hoch, r, s = 1, seg = 14) => rein(k, new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), M4(X(x), hoch, Z(y), 0, 0, 0, s));
const fels = (k, x, y, hoch, r, s = 1) => rein(k, new THREE.DodecahedronGeometry(r, 0), M4(X(x), hoch, Z(y), rnd() * 3, rnd() * 3, rnd() * 3, s));
const kegel = (k, x, y, r, u, o, seg = 16) => rein(k, new THREE.ConeGeometry(r, o - u, seg), M4(X(x), (u + o) / 2, Z(y)));
function stange(k, a, b, r = .06, seg = 8, r2 = r) {
  const A = new THREE.Vector3(X(a[0]), a[2], Z(a[1])), B = new THREE.Vector3(X(b[0]), b[2], Z(b[1])), d = B.clone().sub(A);
  rein(k, new THREE.CylinderGeometry(r2, r, d.length(), seg), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
}
function dreiecke(k, pkt) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pkt.flat(), 3)); g.computeVertexNormals(); rein(k, g); }
const viereck = (a, b, c, d) => [a, b, c, a, c, d];
function rampe(k, s, u = 0) {
  const x0 = X(s[0]), x1 = X(s[0] + s[2]), z0 = Z(s[1]), z1 = Z(s[1] + s[3]), h = s[4] * HM, r = s[5];
  const o = { oo: r === 'o' || r === 'n' ? h : u, ow: r === 'w' || r === 'n' ? h : u, uo: r === 'o' || r === 's' ? h : u, uw: r === 'w' || r === 's' ? h : u };
  const A = [x0, o.ow, z0], B = [x1, o.oo, z0], C = [x1, o.uo, z1], D = [x0, o.uw, z1], a = [x0, 0, z0], b = [x1, 0, z0], c = [x1, 0, z1], d = [x0, 0, z1];
  dreiecke(k, [...viereck(A, D, C, B), ...viereck(b, a, A, B), ...viereck(d, c, C, D), ...viereck(c, b, B, C), ...viereck(a, d, D, A)]);
  for (let i = 1; i < 4; i++) { const t = i / 4, hh = u + (h - u) * t + .02, q = r === 'o' ? t : r === 'w' ? 1 - t : r === 's' ? t : 1 - t;   // Pfeil-Streifen
    if (r === 'o' || r === 'w') { const x = x0 + (x1 - x0) * q; rein('#ffffff', new THREE.BoxGeometry(.12, .02, (z1 - z0) * .5), M4(x, hh, (z0 + z1) / 2, 0, 0, (r === 'o' ? 1 : -1) * Math.atan2(h - u, x1 - x0))); }
    else { const z = z0 + (z1 - z0) * q; rein('#ffffff', new THREE.BoxGeometry((x1 - x0) * .5, .02, .12), M4((x0 + x1) / 2, hh, z, (r === 's' ? -1 : 1) * Math.atan2(h - u, z1 - z0))); } }
}
const palme = (x, y, h = 5, u = 0) => { const b = rnd() * 60 - 30; stange('#9a7146|holz', [x, y, u], [x + b * .5, y, u + h * .55], .2, 8, .16); stange('#9a7146|holz', [x + b * .5, y, u + h * .55], [x + b, y, u + h], .16, 8, .12);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rnd() * .4, c = Math.cos(a) * 45, s = Math.sin(a) * 45, X0 = x + b; for (const [t0, t1, h0, h1, br] of [[0, .55, 0, .35, .42], [.55, 1.15, .35, -.6, .34]]) { const A = [X(X0 + c * t0), u + h + h0, Z(y + s * t0)], B = [X(X0 + c * t1), u + h + h1, Z(y + s * t1)], q = [-Math.sin(a) * br, 0, Math.cos(a) * br], e = t1 > 1 ? .1 : 1; dreiecke('#3f9a45||stoff', viereck([A[0] - q[0], A[1] - .12, A[2] - q[2]], [A[0] + q[0], A[1] - .12, A[2] + q[2]], [B[0] + q[0] * e, B[1], B[2] + q[2] * e], [B[0] - q[0] * e, B[1], B[2] - q[2] * e])); } }
  for (let i = 0; i < 3; i++) kugel('#6b4526', x + b + Math.cos(i * 2.1) * 6, y + Math.sin(i * 2.1) * 6, u + h - .2, .17, 1, 8); };
const tanne = (x, y, h = 5) => { rolle('#6b4a30', x, y, .18, .14, 0, h * .3, 8); for (let i = 0; i < 3; i++) { kegel('#4f8f86', x, y, h * (.3 - i * .07), h * (.18 + i * .24), h * (.55 + i * .24), 10); kegel('#ffffff', x, y, h * (.2 - i * .05), h * (.36 + i * .24), h * (.57 + i * .24), 10); } };
const baum = (x, y, h = 6) => { rolle('#7a5230|holz', x, y, .35, .22, 0, h * .6, 8); for (let i = 0; i < 5; i++) fels(i % 2 ? '#3f8f3c|gras' : '#58a844|gras', x + rnd() * 50 - 25, y + rnd() * 50 - 25, h * (.65 + rnd() * .25), h * .2); };
const lampe = (x, y, k = '#fff2b0||leucht', h = 6) => { rolle('#4a5060||metall', x, y, .12, .08, 0, h, 8); kiste('#4a5060||metall', x - 22, y - 5, 44, 10, h, h + .5); kiste(k, x - 19, y - 6, 38, 12, h + .08, h + .42); };
const figur = (x, y, h, k) => { for (const d of [-4, 4]) rolle('#2b3350', x, y + d, .1, .11, h, h + .62, 8); kugel(k, x, y, h + .92, .3, [.8, 1.25, 1], 10); kugel('#f2c49b', x, y, h + 1.42, .22, 1, 10); kugel('#4a2f1c', x, y, h + 1.5, .225, [1, .8, 1], 10); };
const klecks = (k, x, y, r, h = .03) => { if (SPIEL) return;   // Farbkleckse am Boden würde man mit echter Farbe verwechseln
  rein(k, new THREE.CircleGeometry(r, 18).rotateX(-Math.PI / 2), M4(X(x), h, Z(y))); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd() * .4, d = r * (.95 + rnd() * .35); rein(k, new THREE.CircleGeometry(r * (.14 + rnd() * .2), 10).rotateX(-Math.PI / 2), M4(X(x) + Math.cos(a) * d, h + .001 * i, Z(y) + Math.sin(a) * d)); } };
const koffer = (x, y, w, h, hoch) => { const f = ['#c0563a', '#3f7fa8', '#d9a53a', '#5a8f56', '#8a5a9e', '#7a4b3a']; let u = 0; const t = Math.max(2, Math.round(hoch / .6)); for (let j = 0; j < t; j++) { const n = Math.max(1, Math.round((w > h ? w : h) / 45)); for (let i = 0; i < n; i++) { const k = f[Math.floor(rnd() * 6)]; const a = w > h ? [x + i * w / n + 1, y + 1, w / n - 2, h - 2] : [x + 1, y + i * h / n + 1, w - 2, h / n - 2]; kiste(k, ...a, u, u + hoch / t - .03); kiste('#f0e0c0', a[0] + a[2] * .42, a[1] - .6, a[2] * .16, a[3] + 1.2, u + .02, u + hoch / t - .02); } u += hoch / t; } };
const zinnen = (k, x, y, w, h, u) => { const lang = Math.max(w, h), n = Math.max(2, Math.round(lang / 22)); for (let i = 0; i < n; i += 2) w > h ? kiste(k, x + i * w / n, y, w / n, h, u, u + .4) : kiste(k, x, y + i * h / n, w, h / n, u, u + .4); };

// ---------- Aussehen je Karte ----------
const AUSSEHEN = {
  farbhafen: { wandH: 80, boden: '#b3b8bf|fliesen', rand: '#5a6fa8|platten', stufe: '#c8553d|platten', kante: '#ffd23f', wand: ['#3f7fc4|blech', '#e2603c|blech', '#3fa36b|blech', '#e6b52e|blech'], meer: '#2f8fc8||wasser', aussenMeer: true },
  skatepark: { wandH: 34, boden: '#8e94a3|beton', rand: '#6d5fa8|beton', stufe: '#6484d6|beton', kante: '#ff5fa2||leucht', wand: ['#ff7a59|ziegel', '#36c2b4|ziegel'], aussen: '#8b86a8|beton' },
  dschungel: { wandH: 90, boden: '#83b45c|gras', rand: '#6b5a3c|stein', stufe: '#a87a48|holz', kante: '#6b4526', wand: ['#4f8a3c|gras'], aussen: '#55873f|gras' },
  eispalast: { wandH: 70, boden: '#a9d6f2|eis|eis', rand: '#8fc6ea|eis|eis', stufe: '#7cc2ee|ziegel|eis', kante: '#ffffff', wand: ['#6db4e6|ziegel|eis'], aussen: '#f4fbff|sand' },
  wueste: { wandH: 100, boden: '#e6cb90|sand', rand: '#c9965a|ziegel', stufe: '#dcae68|ziegel', kante: '#f4dfa8', wand: ['#c98f52|ziegel'], aussen: '#e8cf98|sand' },
  vulkan: { wandH: 90, boden: '#5a4a48|stein', rand: '#33292c|stein', stufe: '#6e5a58|stein', kante: '#ff7a2e||leucht', wand: ['#3a3036|stein'], aussen: '#40332f|stein', lava: '#ff6a1a||leucht' },
  bahnhof: { wandH: 70, boden: '#cfc6b6|fliesen', rand: '#8a4f3c|ziegel', stufe: '#b9b2a6|fliesen', kante: '#ffd23f', wand: ['#8a4f3c|ziegel'], aussen: '#8f8b84|beton' },
  insel: { wandH: 50, boden: '#ecd9a4|sand', stufe: '#8fb65c|gras', kante: '#d9c07c', wand: ['#8c7a68|stein'], meer: '#2fa3cf||wasser', aussenMeer: true },
  wrack: { wandH: 50, boden: '#e3cf98|sand', stufe: '#9a6c42|holz', kante: '#5a3a22', wand: ['#83766c|stein'], meer: '#2a86b8||wasser', aussenMeer: true },
  piraten: { wandH: 50, boden: '#e6d2a0|sand', stufe: '#8f8478|stein', kante: '#5f564d', wand: ['#7a5232|holz'], meer: '#2a80b0||wasser', aussenMeer: true },
  labor: { wandH: 60, boden: '#93a3bd|fliesen', rand: '#4a5068|platten', stufe: '#6f7a96|platten', kante: '#5dffb0||leucht', wand: ['#5a6484|platten'], aussen: '#3a4058|platten' },
  mond: { wandH: 45, boden: '#8f8f9c|sand', rand: '#8e8e9a|stein', stufe: '#aab4cc|platten', kante: '#ff9a3c', wand: ['#6f6f7e|stein'], aussen: '#7d7d8a|sand' },
};
const DEKO = {
  farbhafen() {
    for (const [y0, sp] of [[170, 115], [830, 885]]) { const q = (h, e) => [[X(690 + e), h, Z(y0)], [X(910 - e), h, Z(y0)], [X(800), h, Z(sp)]]; const [a, b, c] = q(1.9, 0), [d, e, f] = q(0, 45); const v = sp < y0;   // Bug und Heck
      const p = [...viereck(a, d, f, c), ...viereck(c, f, e, b), a, c, b]; dreiecke('#c8553d|platten|stoff', p); stange('#ffffff', [690, y0, 1.95], [800, sp, 1.95], .07); stange('#ffffff', [910, y0, 1.95], [800, sp, 1.95], .07); }
    if (!SPIEL) kiste('#f4f4f0|platten', 749, 439, 102, 122, 1.5, 2.86); if (!SPIEL) for (const y of [452, 480, 508, 536]) { kiste('#5fc4ea||eis', 747, y, 106, 14, 1.95, 2.5); }
    if (!SPIEL) for (const x of [762, 783, 804, 825]) kiste('#5fc4ea||eis', x, 437.5, 14, 125, 1.95, 2.5);
    if (!SPIEL) { rolle('#e2603c', 800, 500, .5, .42, 2.85, 5.2, 18); rolle('#ffffff', 800, 500, .47, .45, 3.9, 4.4, 18); }   // im Spiel ist dort Platz fürs Klecks-Signal stange('#dfe4ea||metall', [770, 470, 2.85], [770, 470, 6.5], .05); kiste('#ff5f3a|', 770, 469, 26, 2, 5.8, 6.4);
    for (const [y, d] of [[-70, 1], [1070, -1]]) for (const x of [420, 1180]) { for (const a of [-28, 28]) for (const b of [-22, 22]) stange('#f2b01e||metall', [x + a, y + b, 0], [x + a * .5, y + b * .5, 9], .16); kiste('#f2b01e||metall', x - 16, d > 0 ? y - 50 : y - 200, 32, 250, 9, 9.6); kiste('#5a6070|platten', x - 22, y - d * 50 - 20, 44, 40, 9.6, 11); stange('#333', [x, y + d * 165, 9], [x, y + d * 165, 5.4], .04); kiste('#3f7fc4|blech', x - 40, y + d * 165 - 18, 80, 36, 4, 5.4); }
    for (const x of [100, 640, 960, 1500]) for (const y of [-95, 1095]) { rolle('#e23c3c', x, y, .55, .4, -.4, .7, 12); kegel('#fff', x, y, .4, .7, 1.4, 12); }
  },
  skatepark() {
    for (const [x, y, w, a] of [[590, 310, 420, 1], [590, 690, 420, -1]]) stange('#eef2f6||metall', [x, y, 1.4], [x + w, y, 1.4], .08);
    for (const [y, d] of [[-60, -1], [1060, 1]]) for (let i = 0; i < 4; i++) { kiste(['#ff7a59|beton', '#ffd23f|beton', '#36c2b4|beton', '#8f6fe0|beton'][i], 480, y + d * i * 26 - 13, 640, 26, 0, .5 + i * .5); for (let k = 0; k < 14; k++) if (rnd() < .55) figur(500 + k * 45, y + d * i * 26, .5 + i * .5, ['#ff5fa2', '#ffd23f', '#36c2b4', '#ff8a2a', '#7a5cf0'][k % 5]); }
    for (const x of [140, 1460]) for (const y of [-60, 1060]) lampe(x, y, undefined, 9);
    // Riesen-Skateboard als Torbogen über der Bowl
    for (const x of [640, 960]) for (const y of [345, 655]) stange('#4a5060||metall', [x, y, 1.3], [x, 500, 7.5], .1);
    kiste('#ff5fa2|holz', 640, 470, 320, 60, 7.5, 7.75); for (const [x, r] of [[620, .5], [980, -.5]]) form('#ff5fa2|holz', new THREE.BoxGeometry(2, .25, 2.5), x, 500, 7.95, 0, 0, -r * .8);
    for (const x of [690, 910]) { stange('#cfd6de||metall', [x, 462, 7.15], [x, 538, 7.15], .09); for (const y of [470, 530]) form('#ffe14d', new THREE.CylinderGeometry(.42, .42, .4, 18), x, y, 7.1, Math.PI / 2); }
    for (const [k, x, y, r] of [['#ff5fa2', 260, 250, 1.6], ['#36c2b4', 1340, 740, 1.6], ['#ffd23f', 260, 750, 1.3], ['#7a5cf0', 1340, 250, 1.3]]) klecks(k, x, y, r);
  },
  dschungel() {
    rolle('#7b5533|holz', 800, 500, 2.75, 1.7, 0, 8.5, 14); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; stange('#6d4a2c|holz', [800 + Math.cos(a) * 48, 500 + Math.sin(a) * 48, 3.2], [800 + Math.cos(a) * 72, 500 + Math.sin(a) * 72, 1.3], .55, 7, .3); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, r = 105 + (i % 2) * 20, x = 800 + Math.cos(a) * r, y = 500 + Math.sin(a) * r, h = 9.4 + (i % 3) * .8; stange('#6d4a2c|holz', [800, 500, 7.4], [x, y, h], .6, 8, .25); fels('#3f8f3c|gras', x, y, h + .6, 2.1, [1, .7, 1]); fels('#5fb04a|gras', x + 12, y - 8, h + 1.5, 1.4, [1, .7, 1]); stange('#4f9a3c', [x, y, h], [x + 6, y, h - 4.2], .05); }
    fels('#4c9e42|gras', 800, 500, 11.4, 3, [1, .7, 1]);
    for (const [x, y] of [[460, 80], [1010, 80], [460, 810], [1010, 810]]) { for (const a of [6, 124]) for (const b of [6, 104]) stange('#6b4526|holz', [x + a, y + b, 2.1], [x + a, y + b, 4.6], .1); form('#d9a53a|holz', new THREE.ConeGeometry(4.3, 1.8, 4), x + 65, y + 55, 5.4, 0, Math.PI / 4); }
    for (const [ax, ay, bx, by] of [[590, 135, 780, 135], [820, 135, 1010, 135], [590, 865, 780, 865], [820, 865, 1010, 865]]) for (const d of [-14, 14]) for (let i = 0; i < 6; i++) { const h = t => 4.4 - Math.sin(t * Math.PI) * .9; stange('#c9a36a', [ax + (bx - ax) * i / 6, ay + d, h(i / 6)], [ax + (bx - ax) * (i + 1) / 6, by + d, h((i + 1) / 6)], .05, 6); }
    for (let i = 0; i < 16; i++) { const o = i % 2; baum(40 + i * 101, o ? -60 - rnd() * 50 : 1060 + rnd() * 50, 5 + rnd() * 4); }
    for (const [x, y] of [[-60, 150], [-70, 820], [1660, 180], [1670, 800]]) palme(x, y, 7);
  },
  eispalast() {
    for (const [x, y] of [[590, 250], [1010, 250], [590, 750], [1010, 750]]) { const cx = x < 800 ? x + 14 : x - 14, cy = y < 500 ? y + 14 : y - 14; rolle('#b9e3f8|ziegel|eis', cx, cy, .95, .95, 0, 5, 14); rolle('#ffffff', cx, cy, 1.15, 1.15, 5, 5.4, 14); kegel('#4d8fd6||eis', cx, cy, 1.3, 5.4, 8.6, 14); kugel('#ffd23f||metall', cx, cy, 8.6, .16); }
    for (const [x, d] of [[730, 1], [870, -1]]) for (const y of [264, 736]) { rolle('#b9e3f8|ziegel|eis', x, y, .55, .55, 0, 3.4, 12); kegel('#4d8fd6||eis', x, y, .8, 3.4, 5, 12); }
    for (const y of [264, 736]) kiste('#9ed3f2|ziegel|eis', 725, y - 10, 150, 20, 2.9, 3.5);
    kiste('#6fb7ea||eis', 785, 440, 30, 6, 1.65, 4.6); for (const [x, h] of [[772, 4], [785, 4.9], [800, 5.6], [815, 4.9], [828, 4]]) form('#c8f0ff||eis', new THREE.OctahedronGeometry(.4), x, 443, h, 0, 0, 0, [.7, 2, .7]);
    for (let i = 0; i < 20; i++) tanne(30 + i * 81, i % 2 ? -50 - rnd() * 70 : 1050 + rnd() * 70, 4 + rnd() * 3);
    for (const [x, y] of [[-60, 250], [1660, 750], [-60, 760], [1660, 240]]) for (let i = 0; i < 4; i++) form('#a5e2ff||eis', new THREE.OctahedronGeometry(1), x + rnd() * 50 - 25, y + rnd() * 60 - 30, .9, rnd() * .5 - .25, rnd() * 3, rnd() * .5 - .25, [.5, 1.4 + rnd(), .5]);
    kugel('#fff', -80, 500, .8, .9); kugel('#fff', -80, 500, 2, .65); kugel('#fff', -80, 500, 2.9, .45); stange('#ff8a2a', [-72, 500, 2.9], [-58, 500, 2.85], .09, 8, .01);
  },
  wueste() {
    for (const [a, b] of [[748, 448], [852, 448], [748, 552], [852, 552]]) { rolle('#e8c27a|ziegel', a, b, .22, .2, 2.7, 5.2, 10); }
    form('#d9a24a|ziegel', new THREE.ConeGeometry(3.9, 2, 4), 800, 500, 6.4, 0, Math.PI / 4); kiste('#c98f52|ziegel', 738, 438, 124, 124, 5.2, 5.45); form('#ffd23f||leucht', new THREE.SphereGeometry(.55, 18, 12), 800, 500, 7.9);
    for (const x of [490, 1110]) { form('#b87f45|ziegel', new THREE.CylinderGeometry(.45, .95, 3.6, 4), x, 500, 4.6, 0, Math.PI / 4); form('#ffd23f||metall', new THREE.ConeGeometry(.45, .8, 4), x, 500, 6.8, 0, Math.PI / 4); }
    for (const [x, y] of [[120, -60], [420, -80], [1180, -70], [1500, -60], [200, 1070], [560, 1080], [1050, 1070], [1450, 1080], [-60, 200], [1660, 800]]) palme(x, y, 5 + rnd() * 2);
    for (const [x, y, r] of [[800, -190, 5], [980, -150, 3], [640, -150, 2.6]]) form('#d2a260|ziegel', new THREE.ConeGeometry(r, r * .9, 4), x, y, r * .45, 0, Math.PI / 4);
    // Sphinx-Kamel … ein kleines Wüstenschiff
    for (const a of [-14, 14]) for (const b of [-5, 5]) rolle('#c58f56', 800 + a, 1090 + b, .1, .12, 0, 1.2, 8); kugel('#d29c60', 800, 1090, 1.6, .7, [1.5, .8, .8]); kugel('#d29c60', 800, 1090, 2.2, .4); stange('#d29c60', [820, 1090, 1.7], [834, 1090, 2.6], .18); kugel('#d29c60', 839, 1090, 2.65, .28, [1.5, .9, .9]);
  },
  vulkan() {
    const vx = 800, vy = -230; rolle('#4a3a3a|stein', vx, vy, 9, 2.6, 0, 9, 11); rolle('#ff6a1a||leucht', vx, vy, 2.2, 2.2, 8.9, 9.05, 14); for (const [a, b] of [[-20, 0], [35, 8]]) stange('#ff8a2a||leucht', [vx + a, vy + 55, 8.9], [vx + a * 3, vy + 205, .3], .35, 6, .28); for (let i = 0; i < 6; i++) fels('#8a7f80', vx + rnd() * 40 - 20, vy, 10.5 + i * 1.1, .7 + i * .22);
    for (const x of [470, 1130]) for (let i = 0; i < 6; i++) rolle('#2c2429', x - 3 + (i % 2) * 14 + (x < 800 ? 22 : -18), 448 + i * 21, .36, .33, 0, 2.7 + rnd() * 1.3, 6);
    for (let i = 0; i < 26; i++) { const s = i % 2; fels(rnd() < .5 ? '#33292c|stein' : '#4a3c3c|stein', 20 + i * 62, s ? -45 - rnd() * 40 : 1045 + rnd() * 50, .5, .9 + rnd() * 1.4); }
    for (let i = 0; i < 9; i++) kugel('#ffb03a||leucht', 725 + rnd() * 150, 435 + rnd() * 130, -.12, .2 + rnd() * .25, [1, .5, 1], 8);
  },
  bahnhof() {
    if (!SPIEL) for (let i = 0; i < 38; i++) kiste('#6b4a34|holz', 755, 8 + i * 26.3, 90, 9, .01, .1); if (!SPIEL) for (const x of [774, 822]) kiste('#aeb6c0||metall', x, 0, 4, 1000, .1, .22);
    const lok = (y, d) => { kiste('#c23b3b|platten', 765, y - 70, 70, 140, .5, 3.1); kiste('#8fd4f0||eis', 763.5, y - 50, 73, 28, 1.8, 2.6); kiste('#8fd4f0||eis', 763.5, y + 22, 73, 28, 1.8, 2.6); kiste('#ffd23f', 764, y - 70.6, 72, 141.2, 1.2, 1.45); kiste('#4a5060', 768, y - 66, 64, 132, 3.1, 3.4); kugel('#fff2b0||leucht', 780, y + d * 71, .9, .2); kugel('#fff2b0||leucht', 820, y + d * 71, .9, .2); };
    if (!SPIEL) { lok(-120, 1); lok(1120, -1); }
    for (const y of [-34, 1034]) { kiste('#8a4f3c|ziegel', 690, y - 10, 50, 20, 0, 5); kiste('#8a4f3c|ziegel', 860, y - 10, 50, 20, 0, 5); kiste('#8a4f3c|ziegel', 690, y - 10, 220, 20, 4, 6); form('#ffffff', new THREE.CylinderGeometry(.85, .85, 1.05, 24), 800, y, 5.1, Math.PI / 2); form('#222', new THREE.BoxGeometry(.09, .65, 1.1), 800, y, 5.35); form('#222', new THREE.BoxGeometry(.5, .09, 1.1), 806, y, 5.1); }
    for (let i = 0; i < 9; i++) { const y = 60 + i * 110; for (let k = 0; k < 10; k++) { const p = t => [800 - Math.cos(t * Math.PI) * 235, y, 3.6 + Math.sin(t * Math.PI) * 4.2]; stange('#3f6f66||metall', p(k / 10), p((k + 1) / 10), .09, 6); } for (const x of [565, 1035]) stange('#3f6f66||metall', [x, y, 0], [x, y, 3.6], .1); }
    for (const t of [.2, .35, .5, .65, .8]) stange('#3f6f66||metall', [800 - Math.cos(t * Math.PI) * 235, 60, 3.6 + Math.sin(t * Math.PI) * 4.2], [800 - Math.cos(t * Math.PI) * 235, 940, 3.6 + Math.sin(t * Math.PI) * 4.2], .07, 6);
    for (const x of [150, 420, 1180, 1450]) for (const y of [-50, 1050]) lampe(x, y, undefined, 5);
  },
  insel() {
    for (let i = 0; i < 6; i++) rolle(i % 2 ? '#ffffff' : '#e04a3c', 1050, 500, 1.55 - i * .1, 1.45 - i * .1, 1.5 + i * 1.35, 2.85 + i * 1.35, 20); rolle('#3a4458', 1050, 500, 1.5, 1.5, 9.6, 9.8, 20); rolle('#fff2a0||leucht', 1050, 500, .6, .6, 9.8, 10.9, 14); for (let i = 0; i < 8; i++) stange('#3a4458', [1050 + Math.cos(i * .785) * 24, 500 + Math.sin(i * .785) * 24, 9.8], [1050 + Math.cos(i * .785) * 24, 500 + Math.sin(i * .785) * 24, 10.9], .05); kegel('#e04a3c', 1050, 500, 1.35, 10.9, 12, 20);
    for (const [x, y] of [[460, 300], [460, 700], [675, 255], [675, 745], [1355, 325], [1355, 675]]) palme(x, y, 5.2, 1.4);
    if (!SPIEL) for (let i = 0; i < 12; i++) kiste('#a87a48|holz', 1602 + i * 14, 478, 12, 44, -.02, .08); if (!SPIEL) for (const x of [1620, 1690, 1760]) for (const y of [478, 522]) rolle('#7a5230', x, y, .12, .12, -.8, .7, 8);
    if (!SPIEL) { boot(1735, 580, '#3f7fc4'); boot(620, 45, '#e2603c'); }
    for (let i = 0; i < 14; i++) fels('#8c7a68|stein', [70, 200, 620, 790, 1130, 1400, 1560][i % 7] + rnd() * 60, i < 7 ? 40 + rnd() * 40 : 925 + rnd() * 40, -.2, .5 + rnd() * .5);
  },
  wrack() {
    for (const [x0, y0, d] of [[540, 170, 1], [900, 690, -1]]) { for (let i = 0; i < 6; i++) { const x = x0 + 25 + i * 56; for (const [y, a] of [[y0, -1], [y0 + 140, 1]]) { stange('#6b4526|holz', [x, y, 0], [x, y + a * 12, 1.8], .14); stange('#6b4526|holz', [x, y + a * 12, 1.8], [x, y + a * 6, 2.7 + (i % 3) * .5], .13, 7, .08); } } }
    stange('#7a5230|holz', [650, 240, 1.8], [610, 235, 9.5], .28, 10, .16); stange('#7a5230|holz', [585, 175, 7.2], [650, 300, 7.4], .12); dreiecke('#efe6d0||stoff', [...viereck([X(588), 7.1, Z(180)], [X(648), 7.3, Z(296)], [X(662), 3.9, Z(275)], [X(612), 4.6, Z(192)])]);
    stange('#7a5230|holz', [1120, 760, 1.8], [1010, 640, 7], .28, 10, .16); stange('#7a5230|holz', [980, 690, 5.4], [1075, 640, 5.2], .12); dreiecke('#efe6d0||stoff', [...viereck([X(985), 5.4, Z(688)], [X(1072), 5.2, Z(642)], [X(1090), 2.9, Z(668)], [X(1022), 3.4, Z(716)])]);
    for (let i = 0; i < 4; i++) stange('#6b4526|holz', [880, 195 + i * 30, 1.6], [905 + (i % 2) * 20, 190 + i * 32, 2.7 + (i % 2) * .5], .1); for (const y of [172, 306]) stange('#6b4526|holz', [545, y, 2.5], [785, y, 2.5], .07);
    const st = (x, y, h) => { kiste('#8a5a34|holz', x - 14, y - 10, 28, 20, h, h + .5); form('#8a5a34|holz', new THREE.CylinderGeometry(.42, .42, 1.15, 12, 1, false, 0, Math.PI), x, y, h + .5, 0, 0, Math.PI / 2); kiste('#ffd23f||metall', x - 3, y - 11, 6, 22, h + .3, h + .75); }; st(1150, 740, 1.8);
    for (const [x, y] of [[430, 330], [430, 670], [1110, 280], [650, 720]]) { fels('#83766c|stein', x, y, 1.1, 1.2, [1, .8, 1]); } for (const [x, y] of [[430, 330], [430, 670]]) palme(x, y, 5, 1.4);
    for (let i = 0; i < 12; i++) form('#8a5a34|holz', new THREE.BoxGeometry(1.4 + rnd(), .1, .3), 450 + rnd() * 550, i % 2 ? 30 + rnd() * 70 : 900 + rnd() * 80, -.18, 0, rnd() * 3, .05); boot(1530, 260, '#8a5a34');
  },
  piraten() {
    const k = '#ece4d2|stein'; kugel(k, 1220, 500, 2.9, 2.35, [.72, .95, 1.12], 18); kiste(k, 1192, 470, 50, 60, .1, 1.5);
    for (const y of [478, 522]) { kugel('#1d1a1c', 1185, y, 2.9, .62, [.6, 1, 1]); kugel('#ff5a2a||leucht', 1176, y, 2.9, .16); } form('#1d1a1c', new THREE.ConeGeometry(.28, .5, 3), 1181, 500, 2.05); for (let i = 0; i < 5; i++) kiste('#fffaf0', 1188, 476 + i * 10, 6, 8, .75, 1.35);
    for (const y of [270, 500, 730]) { for (let i = 0; i < 9; i++) kiste('#a87a48|holz', 1054 + i * 10.3, y - (y === 500 ? 50 : 40), 9.4, y === 500 ? 100 : 80, -.05, .05); for (const d of [-1, 1]) { const q = y + d * (y === 500 ? 52 : 42); for (const x of [1058, 1142]) rolle('#6b4526', x, q, .09, .09, -.5, 1.1, 8); stange('#d8bd8a', [1058, q, 1], [1100, q, .75], .04); stange('#d8bd8a', [1100, q, .75], [1142, q, 1], .04); } }
    for (const [x, y] of [[385, 175], [385, 825]]) { zinnen('#7d7368|stein', 330, y - 55, 110, 8, 1.95); zinnen('#7d7368|stein', 330, y + 47, 110, 8, 1.95); stange('#2b2d33||metall', [x + 5, y, 2.6], [x + 46, y, 2.9], .28, 12, .2); for (const d of [-9, 9]) form('#6b4526|holz', new THREE.CylinderGeometry(.35, .35, .12, 12), x + 12, y + d, 2.3, Math.PI / 2); stange('#6b4526', [x - 45, y, 1.95], [x - 45, y, 6], .07); kiste('#1d1a1c', x - 45, y - 1, 38, 2, 4.9, 6); kugel('#fff', x - 26, y, 5.5, .22, [1, 1, 1], 10); }
    for (const [x, y, w] of [[540, 262, 170], [890, 262, 130], [540, 738, 170], [890, 738, 130]]) for (let i = 0; i < w / 12; i++) { rolle('#7a5232|holz', x + 6 + i * 12, y, .25, .25, 0, 1.7, 7); kegel('#c99b62', x + 6 + i * 12, y, .25, 1.7, 2.1, 7); }
    // Piratenschiff vor der Küste
    if (SPIEL) { for (const [x, y] of [[250, 230], [250, 770], [1420, 220], [1420, 780]]) palme(x, y, 5.5); return; }   // im Spiel fährt schon eins
    const sx = 1370, sy = 950; form('#6b4526|holz', new THREE.CylinderGeometry(2.1, 1.3, 2.2, 6), sx, sy + 40, .6, 0, 0, 0, [2.6, 1, .9]); kiste('#8a5a34|holz', sx - 125, sy + 10, 48, 62, 1.6, 3); stange('#6b4526', [sx + 110, sy + 40, 1.6], [sx + 180, sy + 40, 3.2], .13); for (const [x, h] of [[-40, 9], [45, 8]]) { stange('#7a5230|holz', [sx + x, sy + 40, 1.6], [sx + x, sy + 40, h], .18); for (const [u, o, b] of [[2.9, 5.2, 44], [5.6, 7.4, 34]]) form('#23202a||stoff', new THREE.CylinderGeometry(2.6, 2.6, b * S * 2, 10, 1, true, -.45, .9), sx + x - 52, sy + 40, (u + o) / 2, Math.PI / 2, Math.PI / 2, 0, [1, 1, 1]); }
    for (const [x, y] of [[250, 230], [250, 770], [1420, 220], [1420, 780]]) palme(x, y, 5.5);
  },
  labor() {
    rolle('#6cffb8||glas', 800, 500, 1.7, 1.7, 4.4, 8.2, 24); rolle('#39e08a||leucht', 800, 500, 1.35, 1.35, 4.5, 7.3, 20); for (const [u, o] of [[4.1, 4.5], [8.2, 8.7]]) rolle('#cfd6e2||metall', 800, 500, 2, 2, u, o, 24); rolle('#9dffd0||glas', 800, 500, .55, .55, 1.8, 4.1, 16);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { stange('#8f9ab8||metall', [800 + a * 96, 500 + b * 96, 1.2], [800 + a * 46, 500 + b * 46, 8.4], .16); }
    for (const [x0, y0, x1, y1] of [[560, -20, 800, 460], [1040, -20, 800, 460], [560, 1020, 800, 540], [1040, 1020, 800, 540]]) { stange('#ff8a3c||metall', [x0, y0, 0], [x0, y0, 8.45], .3, 12); stange('#ff8a3c||metall', [x0, y0, 8.45], [x1, y1, 8.45], .3, 12); }
    for (const [x, y] of [[300, 160], [1270, 160], [300, 640], [1270, 640]]) { kiste('#58c8f0||glas', x - 1, y + 20, 32, 160, .5, 3.6); kiste('#2f8fd0||leucht', x + 6, y + 26, 18, 148, .6, 3.2); for (let i = 0; i < 4; i++) { kugel(['#ff8a3c', '#ffe14d', '#ff5fa2'][i % 3], x + (x < 800 ? 29 : 1), y + 45 + i * 36, 2.2 + (i % 2) * .6, .26, [.5, .7, 1.2], 10); } kiste('#4a5068|platten', x - 2, y, 34, 200, 3.6, 3.85); }
    for (const y of [-45, 1045]) for (let i = 0; i < 8; i++) { const x = 90 + i * 190; kiste('#39415c|platten', x, y - 14, 90, 28, 0, 2.6); kiste(['#5dffb0||leucht', '#58b8ff||leucht', '#ffb03a||leucht'][i % 3], x + 12, y + (y < 0 ? 13 : -15), 66, 2, 1.1, 2.2); }
  },
  mond() {
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; for (let k = 0; k < 12; k++) { const p = t => [800 + Math.cos(t * Math.PI) * Math.cos(a) * 125, 500 + Math.cos(t * Math.PI) * Math.sin(a) * 125, 1 + Math.sin(t * Math.PI) * 6]; stange('#eef2f8||metall', p(k / 12), p((k + 1) / 12), .09, 6); } } form('#a8d8ff||glas', new THREE.SphereGeometry(5.1, 24, 10, 0, 6.29, 0, 1.0), 800, 500, 1.9); kugel('#ff9a3c||leucht', 800, 500, 7.1, .28);
    const krater = (x, y, r, k = '#a2a2ae|sand') => { form(k, new THREE.TorusGeometry(r, r * .16, 6, 22), x, y, .02, Math.PI / 2, 0, 0, [1, 1, .9]); form('#8b8b98', new THREE.CircleGeometry(r * .95, 22), x, y, .025, -Math.PI / 2); }; for (const [x, y, r] of [[140, -110, 3], [480, -90, 1.8], [1150, -120, 3.4], [260, 1110, 3.2], [900, 1100, 2.2], [1700, 300, 2]]) krater(x, y, r);
    rolle('#6f7484|platten', 1430, -130, 3.4, 3.4, 0, .15, 24); form('#ffd23f', new THREE.TorusGeometry(2.7, .12, 6, 28), 1430, -130, .18, Math.PI / 2); rolle('#f2f4f8', 1430, -130, .95, .85, 1.3, 5.6, 18); kegel('#e2603c', 1430, -130, .86, 5.6, 7.6, 18); kugel('#58b8ff||eis', 1430, -108, 4.3, .4); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; stange('#e2603c', [1430 + Math.cos(a) * 18, -130 + Math.sin(a) * 18, 2.4], [1430 + Math.cos(a) * 46, -130 + Math.sin(a) * 46, .1], .16); }
    kiste('#eef2f8|platten', 760, 1070, 80, 40, .6, 1.3); for (const x of [772, 828]) for (const y of [1066, 1114]) form('#3a3d48', new THREE.CylinderGeometry(.45, .45, .35, 14), x, y, .45, Math.PI / 2); stange('#cfd6e2', [775, 1090, 1.3], [775, 1090, 2.6], .05); form('#ffd23f||metall', new THREE.ConeGeometry(.5, .3, 16, 1, true), 775, 1090, 2.8, Math.PI);
    for (const [x, y, w, h] of [[360, 180, 80, 70], [1160, 180, 80, 70], [360, 750, 80, 70], [1160, 750, 80, 70]]) for (let i = 0; i < 4; i++) fels('#9a9aa6|stein', x + 15 + (i % 2) * 50, y + 14 + (i >> 1) * 42, 1, .85);
    stange('#dfe4ea', [620, -60, 0], [620, -60, 3.4], .05); kiste('#ff8a2a', 620, -61, 44, 2, 2.3, 3.3); klecks('#7a5cf0', 642, -59, .01, -1);
  },
};
function boot(x, y, k) { form(k + '|holz', new THREE.CylinderGeometry(.85, .5, .8, 8), x, y, .1, 0, 0, 0, [2, 1, .9]); kiste('#d9b880|holz', x - 12, y - 13, 7, 26, .42, .5); kiste('#d9b880|holz', x + 10, y - 13, 7, 26, .42, .5); }

// ---------- Mehr Deko (v2) ----------
// Haus mit Fenstern, Tür und Dach. seite: 1 = Fenster schauen nach unten (+y), -1 = nach oben
function haus(x, y, w, h, hoch, k, dach, seite = 1, schild) {
  kiste(k, x, y, w, h, 0, hoch); const vy = seite > 0 ? y + h - 1 : y - 1;
  for (let u = 1.1; u < hoch - .9; u += 1.9) for (let i = 0; i < Math.floor(w / 28); i++) { const fx = x + 8 + i * 28; if (u < 2 && i === 0) { kiste('#5a3a28|holz', fx, vy, 17, 2, 0, 1.95); continue; } kiste('#ffffff', fx - 1.5, vy, 18, 2, u - .08, u + 1.13); kiste(rnd() < .35 ? '#ffe9a0||leucht' : '#6fb8dc||eis', fx, vy - .5, 15, 3, u, u + 1.05); }
  if (dach === 'spitz') { const a = X(x) - .25, b = X(x + w) + .25, c = Z(y) - .3, d = Z(y + h) + .3, m = (c + d) / 2, o = hoch + 1.7, f = '#b5483a|ziegel'; dreiecke(f, [...viereck([a, hoch, d], [b, hoch, d], [b, o, m], [a, o, m]), ...viereck([b, hoch, c], [a, hoch, c], [a, o, m], [b, o, m]), [a, hoch, c], [a, hoch, d], [a, o, m], [b, hoch, d], [b, hoch, c], [b, o, m]]); }
  else { kiste(dach || '#4a5060|platten', x - 3, y - 3, w + 6, h + 6, hoch, hoch + .25); kiste('#8a919e|blech', x + w * .6, y + h * .3, 18, 14, hoch + .25, hoch + 1); }
  if (schild) { kiste('#23273a', x + w * .15, vy - 1, w * .7, 4, hoch - .75, hoch - .05); kiste(schild + '||leucht', x + w * .2, vy - 1.6, w * .6, 5.2, hoch - .55, hoch - .25); }
}
const kette = (a, b, h, farben, n = 12) => { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h - Math.sin(t * Math.PI) * .9]; for (let i = 0; i < n; i++) { stange('#40465a', p(i / n), p((i + 1) / n), .025, 4); const q = p((i + .5) / n), dx = Math.sign(b[0] - a[0]) * 4, dy = Math.sign(b[1] - a[1]) * 4; dreiecke(farben[i % farben.length] + '||stoff', [[X(q[0] - dx), q[2], Z(q[1] - dy)], [X(q[0] + dx), q[2], Z(q[1] + dy)], [X(q[0]), q[2] - .5, Z(q[1])]]); } };
const wandklecks = (k, x, y, hoch, r, s = 1) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, d = i ? r * .8 : 0; rein(k + '||stoff', new THREE.CircleGeometry(i ? r * .4 : r, 12), M4(X(x) + Math.cos(a) * d, hoch + Math.sin(a) * d, Z(y) + s * (.02 + i * .002), 0, s < 0 ? Math.PI : 0)); } };
const fass = (k, x, y, u = 0) => { rolle(k, x, y, .3, .3, u, u + .85, 12); for (const q of [.18, .62]) rolle('#3a3f4c||metall', x, y, .32, .32, u + q, u + q + .07, 12); };
const blume = (x, y) => { const k = ['#ff5fa2', '#ffd23f', '#ffffff', '#b06bff', '#ff7a3c'][Math.floor(rnd() * 5)]; rolle('#3f8f3c', x, y, .02, .02, 0, .3, 4); kugel(k, x, y, .34, .13, [1, .5, 1], 6); };
// freie Stelle auf der Karte (nicht in Wand, Podest, Rampe, Zone, Start)
let frei = () => true;
const streue = (n, f, rand = 14) => { for (let i = 0, v = 0; i < n && v < n * 30; v++) { const x = 30 + rnd() * 1540, y = 30 + rnd() * 940; if (frei(x, y, rand)) { f(x, y, i); i++; } } };
// Fähnchen auf den hohen Podesten + helle Streifen an den Seiten
function flaggen(N, A) { for (const s of N.stufen) if (!s[5] && s[4] >= 60) for (const [x, y] of s[6] === false ? [[s[0], s[1]], [s[0] + s[2], s[1]]] : [[s[0] + 4, s[1] + 4], [1596 - s[0], s[1] + 4]]) { const h = s[4] * HM, k = x < 800 ? '#ff8a2a' : '#7a3cf0', d = x < 800 ? 1 : -1; stange('#e8ecf2||metall', [x, y, h], [x, y, h + 2.3], .045); dreiecke(k + '||stoff', [[X(x), h + 2.3, Z(y)], [X(x + d * 22), h + 1.95, Z(y)], [X(x), h + 1.55, Z(y)]]); } }
const MEHR_DEKO = {
  farbhafen() {
    kiste('#a9adb4|beton', 260, -250, 1080, 110, -.8, .1); const f = ['#e8b04a|ziegel', '#d9705a|ziegel', '#7fb0cf|ziegel', '#eadfc8|ziegel', '#8fbf8a|ziegel', '#c98fb0|ziegel'];
    for (let i = 0; i < 8; i++) haus(285 + i * 130, -235, 100, 70, 3.8 + (i % 3) * 1.6, f[i % 6], 'spitz', 1, i % 3 === 1 ? ['#ff5fa2', '#3ff0ff', '#ffd23f'][i % 2] : 0);
    for (let i = 0; i < 6; i++) rolle(i % 2 ? '#fff' : '#e23c3c', -170, 120, 1.15 - i * .1, 1.05 - i * .1, i * 1.2 - .4, i * 1.2 + .8, 16); rolle('#ffe98a||leucht', -170, 120, .5, .5, 6.8, 7.7, 12); kegel('#e23c3c', -170, 120, .9, 7.7, 8.7, 16); for (let i = 0; i < 8; i++) fels('#7b7f88|stein', -170 + Math.cos(i) * 34, 120 + Math.sin(i) * 34, -.1, .9);
    for (let i = 0; i < 12; i++) for (const y of [-8, 1008]) { rolle('#e9b52e||metall', 90 + i * 129, y, .16, .16, SPIEL ? 1.5 : .9, SPIEL ? 1.95 : 1.35, 10); rolle('#e9b52e||metall', 90 + i * 129, y, .24, .24, SPIEL ? 1.95 : 1.35, SPIEL ? 2.07 : 1.47, 10); }
    for (const x of [-12, 1612]) for (let i = 0; i < 7; i++) { const y = 70 + i * 143; if (Math.abs(y - 500) > 130) form(i % 2 ? '#ff8a2a' : '#fff', new THREE.TorusGeometry(.42, .13, 8, 18), x + (x < 0 ? 13 : -13), y, .45, 0, Math.PI / 2); }
    boot(200, 1120, '#3fa36b'); boot(800, 1150, '#ffd23f'); boot(1690, 300, '#e2603c'); boot(-120, 800, '#7a5cf0'); kette([690, 175], [760, 440], 4.4, ['#ff5fa2', '#ffd23f', '#3ff0ff']); kette([910, 825], [840, 560], 4.4, ['#ff5fa2', '#ffd23f', '#3ff0ff']);
    for (const [x, y] of [[326, 316], [324, 330], [1274, 316], [324, 684], [1274, 684], [1284, 670]]) fass('#3f7fc4', x, y, 2.4); for (const y of [205, 795]) for (const x of [780, 820]) form('#ffffff', new THREE.TorusGeometry(.5, .1, 6, 20), x, y, 2.45, Math.PI / 2);
    for (const [x, y, d] of [[425, 200, 0], [800, 60, 0], [1175, 200, 0], [425, 815, 0], [1175, 815, 0]]) for (let i = 0; i < 5; i++) kiste('#ffd23f', x - 50 + i * 22, y, 13, 3, .005, .02);
    for (let i = 0; i < 9; i++) { const x = 100 + rnd() * 1400, y = -100 + rnd() * 1200, h = 9 + rnd() * 5; stange('#fff', [x, y, h], [x + 12, y + 5, h + .25], .05, 5, .02); stange('#fff', [x, y, h], [x - 12, y + 5, h + .25], .05, 5, .02); }
  },
  skatepark() {
    const f = ['#c96f5a|ziegel', '#7a86b8|ziegel', '#d9b45a|ziegel', '#6fae9a|ziegel', '#a884c4|ziegel'], n = ['#ff5fa2', '#3ff0ff', '#ffd23f', '#5dffb0'];
    for (let i = 0; i < 5; i++) { haus(-90 + i * 108, -230, 92, 80, 6 + (i * 7 % 5) * 1.5, f[i % 5], 0, 1, n[i % 4]); haus(1155 + i * 108, -230, 92, 80, 6 + (i * 3 % 5) * 1.6, f[(i + 2) % 5], 0, 1, n[(i + 1) % 4]); }
    for (const [x, y, k, s] of [[405, 217, '#3ff0ff', 1], [1195, 217, '#ffe14d', 1], [405, 783, '#ffe14d', -1], [1195, 783, '#3ff0ff', -1]]) wandklecks(k, x, y, .55, .35, s);
    for (const [x, k] of [[660, '#ff5fa2'], [800, '#ffe14d'], [940, '#3ff0ff']]) { wandklecks(k, x, 230, .75, .5, -1); wandklecks(k, x, 770, .75, .5, 1); }
    for (const [y, s] of [[0, 1], [1000, -1]]) for (let i = 0; i < 12; i++) wandklecks(['#ff5fa2', '#3ff0ff', '#ffe14d', '#5dffb0', '#ff8a2a'][i % 5], 90 + i * 130, y, .45, .28 + (i % 3) * .06, s);
    for (const [x, y, k] of [[250, -70, '#ff5fa2'], [1350, 1075, '#36c2b4']]) { kiste(k + '|platten', x - 50, y - 22, 100, 44, .4, 2.5); kiste('#ffffff', x - 34, y + (y < 0 ? 21 : -23), 50, 2, 1.1, 2); for (const a of [-34, 34]) for (const b of [-22, 22]) form('#23273a', new THREE.CylinderGeometry(.42, .42, .25, 14), x + a, y + b, .42, Math.PI / 2); form('#ffe14d', new THREE.ConeGeometry(.5, 1.2, 12), x, y, 3.1, Math.PI); kugel('#ffd9ec', x, y, 3.8, .55); }
    kette([590, 235], [740, 235], 4.6, ['#ff5fa2', '#ffe14d', '#3ff0ff'], 8); kette([860, 235], [1010, 235], 4.6, ['#ff5fa2', '#ffe14d', '#3ff0ff'], 8); kette([140, -60], [1460, -60], 7.6, ['#ff5fa2', '#ffe14d', '#3ff0ff', '#ff8a2a'], 60); kette([140, 1060], [1460, 1060], 7.6, ['#ff5fa2', '#ffe14d', '#3ff0ff', '#ff8a2a'], 60);
    streue(16, (x, y, i) => klecks(['#ff5fa2', '#3ff0ff', '#ffe14d', '#5dffb0', '#ff8a2a'][i % 5], x, y, .35 + rnd() * .5, .02), 26); streue(12, (x, y) => { kegel('#ff7a1a', x, y, .16, .04, .55, 10); kiste('#ff7a1a', x - 5, y - 5, 10, 10, 0, .05); }, 10);
    for (const y of [160, 840]) for (let i = 0; i < 18; i++) kiste('#ffffff', 220 + i * 66, y, 34, 2.5, .005, .02);
  },
  dschungel() {
    streue(110, blume, 6); streue(26, (x, y) => { rolle('#f3e6cf', x, y, .07, .05, 0, .28, 7); kugel(rnd() < .6 ? '#e23c3c' : '#ffb03a', x, y, .3, .2, [1, .6, 1], 9); }, 8); streue(26, (x, y) => fels('#8b8f84|stein', x, y, .05, .15 + rnd() * .2), 8);
    // Wasserfall mit Felswand hinten, Tempelruine vorne
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) fels('#7c8074|stein', 660 + i * 35, -190 - j * 12, 1.2 + j * 2.3, 1.9); kiste('#7fdcff||wasser', 765, -162, 70, 8, .1, 6.6); rolle('#5cc4ee||wasser', 800, -120, 2.6, 2.6, -.02, .06, 20); for (let i = 0; i < 8; i++) kugel('#ffffff', 770 + i * 9, -150, .15, .28, 1, 7);
    for (let i = 0; i < 4; i++) kiste('#a8a48c|stein', 700 + i * 14, 1110 + i * 9, 200 - i * 28, 76 - i * 18, i * .8, (i + 1) * .8); for (const x of [705, 895]) { rolle('#a8a48c|stein', x, 1090, .4, .36, 0, 3.6, 10); fels('#5fa548|gras', x, 1090, 3.7, .5); }
    for (const [x, y] of [[-5, 300], [1605, 300], [-5, 700], [1605, 700]]) { for (let i = 0; i < 4; i++) { kiste(['#c0563a|holz', '#d9a53a|holz', '#3f9a8a|holz', '#8a5a9e|holz'][i], x - 16, y - 16, 32, 32, i * 1.05, i * 1.05 + 1); const d = x < 800 ? 17 : -17; for (const b of [-7, 7]) kugel('#ffffff', x + d, y + b, i * 1.05 + .65, .15, 1, 8); kiste('#2b2020', x + d - 1.5, y - 8, 3, 16, i * 1.05 + .2, i * 1.05 + .34); } }
    for (const [x0, y0] of [[460, 80], [1010, 80], [460, 810], [1010, 810]]) { for (const a of [12, 118]) for (const b of [14, 96]) { kugel('#ffd98a||leucht', x0 + a, y0 + b, 4.15, .17, 1, 8); } for (let i = 0; i < 6; i++) stange('#4f9a3c', [x0 + 10 + i * 22, y0 - 1, 2.15], [x0 + 12 + i * 22, y0 - 2, .4 + rnd() * .8], .05, 5, .02); }
    for (let i = 0; i < 14; i++) { const a = i * .45, r = 57; if (Math.sin(a) > -2) stange('#5fb04a', [800 + Math.cos(a) * r, 500 + Math.sin(a) * r, 2.6 + rnd() * 1], [800 + Math.cos(a) * 50, 500 + Math.sin(a) * 50, 6.8], .05, 5); }
    for (const [x, y, k] of [[735, 380, '#e23c3c'], [868, 625, '#3f7fff'], [520, 340, '#ffd23f'], [1075, 640, '#3fc48a']]) { const u = x === 735 ? 2.85 : x === 868 ? 2.85 : 3.3; kugel(k, x, y, u, .22, [.8, 1.2, .8], 9); kugel(k, x, y, u + .33, .15, 1, 8); kegel('#ffb03a', x + 4, y, .06, u + .28, u + .4, 5); }
    for (let i = 0; i < 13; i++) baum(-30 + i * 138, i % 2 ? -150 - rnd() * 60 : 1140 + rnd() * 50, 7 + rnd() * 4);
  },
  eispalast() {
    // Pinguine, Iglus, gefrorene Laternen, blaue Banner
    const pingu = (x, y, h = 0, s = 1) => { kugel('#23283a', x, y, h + .38 * s, .26 * s, [.9, 1.45, .9], 10); kugel('#ffffff', x, y + 2.4 * s, h + .36 * s, .2 * s, [.85, 1.45, .7], 10); kugel('#23283a', x, y, h + .84 * s, .18 * s, 1, 10); form('#ffa02e', new THREE.ConeGeometry(.05 * s, .18 * s, 6), x, y + 5.5 * s, h + .82 * s, Math.PI / 2); for (const d of [-2.5, 2.5]) kugel('#ffa02e', x + d * s, y + 3 * s, h + .03, .09 * s, [1, .4, 1.5], 6); };
    for (let i = 0; i < 12; i++) pingu(620 + rnd() * 360, 1040 + rnd() * 60, 0, 1.2); for (let i = 0; i < 9; i++) pingu(480 + i * 80, -38, 0, 1.2); pingu(-66, 420, 0, 2); pingu(1664, 560, 0, 2);
    for (const [x, y] of [[-90, 620], [1690, 420], [300, -190], [1300, -190], [420, 1160], [1180, 1160]]) { form('#eaf7ff|ziegel|eis', new THREE.SphereGeometry(2, 16, 8, 0, 6.29, 0, 1.57), x, y, 0); form('#eaf7ff|ziegel|eis', new THREE.CylinderGeometry(.8, .8, 1.5, 12, 1, false, 0, Math.PI), x, y + (y > 500 && y > 1000 ? -52 : 52), 0, 0, Math.PI / 2, Math.PI / 2); }
    for (const x of [648, 936]) for (const [y, s] of [[249, -1], [751, 1]]) { kiste('#2f6fd0|', x, y - .5, 16, 1.4, .4, 1.9); kugel('#ffd23f||metall', x + 8, y + s * 1, 1.25, .16, [1, 1, .4], 8); }
    for (const [x, y] of [[660, 445], [660, 555], [940, 445], [940, 555]]) { rolle('#bfe6fa||eis', x, y, .14, .1, 0, 1.6, 8); form('#5ad0ff||leucht', new THREE.OctahedronGeometry(.3), x, y, 1.95, 0, 0, 0, [.8, 1.3, .8]); }
    if (!SPIEL) streue(26, (x, y) => { rein('#ffffff', new THREE.CircleGeometry(.4 + rnd() * 1, 14).rotateX(-Math.PI / 2), M4(X(x), .015, Z(y))); }, 24); streue(18, (x, y) => { for (let i = 0; i < 3; i++) form('#7fd0ff||eis', new THREE.OctahedronGeometry(.18), x + i * 5 - 5, y + (i % 2) * 5, .25, rnd() * .4, rnd() * 3, rnd() * .4, [.6, 1.7 + rnd(), .6]); }, 14);
    for (let i = 0; i < 9; i++) form('#7fc4f0||eis', new THREE.ConeGeometry(4 + rnd() * 3, 9 + rnd() * 7, 5), -60 + i * 215, -235, 4.5, 0, rnd() * 3); kette([604, 264], [604, 736], 4.6, ['#2f6fd0', '#ffffff', '#7fd0ff'], 30); kette([996, 264], [996, 736], 4.6, ['#2f6fd0', '#ffffff', '#7fd0ff'], 30);
    for (const x of [762, 838]) stange('#ffd23f||metall', [x, 446, 1.65], [x, 446, 3.6], .06), kugel('#5ad0ff||leucht', x, 446, 3.75, .2);
  },
  wueste() {
    const kaktus = (x, y, h = 1.8) => { rolle('#4f9a55', x, y, .22, .2, 0, h, 9); kugel('#4f9a55', x, y, h, .2, 1, 8); for (const d of [-1, 1]) { stange('#4f9a55', [x, y, h * .45], [x + d * 13, y, h * .5], .13); stange('#4f9a55', [x + d * 13, y, h * .47], [x + d * 13, y, h * .8], .13); kugel('#ff7ab0', x + d * 13, y, h * .82, .14, 1, 7); } };
    for (let i = 0; i < 9; i++) { const k = ['#e2603c', '#3f9ac4', '#ffd23f', '#8a5ac4', '#3fae7a'][i % 5], x = 320 + i * 120, y = 1065 + (i % 2) * 30; if (Math.abs(x - 800) < 70) continue; for (const a of [-36, 36]) for (const b of [-26, 26]) stange('#8a5a34|holz', [x + a, y + b, 0], [x + a, y + b, 2.3], .06); form(k + '||stoff', new THREE.ConeGeometry(2.4, 1.1, 4, 1, true), x, y, 2.8, 0, Math.PI / 4); kiste('#a87a48|holz', x - 28, y - 18, 56, 18, 0, .85); for (let j = 0; j < 4; j++) kugel(['#ff8a2a', '#e23c3c', '#5fae4a', '#ffd23f'][j], x - 20 + j * 13, y - 9, 1, .17, 1, 7); figur(x, y + 12, 0, k); }
    streue(14, (x, y) => kaktus(x, y, .9), 26); streue(20, (x, y) => { kugel('#b5643c', x, y, .28, .24, [1, 1.15, 1], 9); rolle('#b5643c', x, y, .1, .15, .5, .65, 9); }, 12); streue(20, (x, y) => fels('#c9985c|stein', x, y, .05, .15 + rnd() * .25), 12);
    for (const x of [-60, 1660]) { for (let i = 0; i < 2; i++) { const y = 420 + i * 160; kiste('#d9a860|ziegel', x - 26, y - 22, 52, 44, 0, 1); kugel('#e0b26a|stein', x, y, 2, 1, [.9, 1.1, .8], 10); kugel('#e0b26a|stein', x, y, 3.4, .65, 1, 10); form('#3f7fc4', new THREE.ConeGeometry(.9, 1.1, 4), x, y, 3.8, 0, Math.PI / 4); kugel('#ffd23f||metall', x, y, 4.5, .15); } }
    for (const y of [-12, 1012]) for (let i = 0; i < 15; i++) { kiste(i % 2 ? '#3f9ac4' : '#e2603c', 60 + i * 104, y - 8.6 + (y > 0 ? -4 : 13), 34, 1.6, .05, .8); kugel('#ffd23f||metall', 77 + i * 104, y + (y > 0 ? -13 : 13), .45, .15, [1, 1, .4], 8); }
    for (const [x, y] of [[555, 365], [1045, 365], [555, 635], [1045, 635]]) for (const [a, b] of [[-29, -29], [29, -29], [-29, 29], [29, 29]]) { const h = 1.1 + rnd() * 1.4; if (rnd() < .75) rolle('#ecc88a|ziegel', x + a, y + b, .2, .18, 2.25, 2.25 + h, 9); }
    for (const [x, y] of [[622, 322], [978, 322], [622, 678], [978, 678]]) { rolle('#8a5a34||metall', x, y, .15, .32, .9, 1.7, 9); kegel('#ff8a1a||leucht', x, y, .27, 1.65, 2.5, 7); }
    rolle('#4fc4e0||wasser', -90, 800, 2.4, 2.4, -.02, .04, 22); for (let i = 0; i < 5; i++) palme(-90 + Math.cos(i * 1.26) * 62, 800 + Math.sin(i * 1.26) * 62, 4 + rnd() * 2);
  },
  vulkan() {
    const riss = (x, y, n = 6) => { let a = rnd() * 6; for (let i = 0; i < n; i++) { const x2 = x + Math.cos(a) * 16, y2 = y + Math.sin(a) * 16; if (frei(x2, y2, 4) && frei(x, y, 4)) stange('#ff7a1a||leucht', [x, y, .0], [x2, y2, .0], .045, 4); x = x2; y = y2; a += rnd() * 1.6 - .8; } }; streue(34, (x, y) => riss(x, y), 12);
    streue(22, (x, y) => { for (let i = 0; i < 3; i++) form('#ff4f7a||leucht', new THREE.OctahedronGeometry(.17), x + i * 5 - 5, y + (i % 2) * 5, .22, rnd() * .5, 0, rnd() * .5, [.6, 1.6 + rnd(), .6]); }, 14); streue(30, (x, y) => fels('#2c2429|stein', x, y, .05, .15 + rnd() * .25), 10);
    // Dino-Skelett vorne
    const k = '#eee4cf'; for (let i = 0; i < 22; i++) { const x = 560 + i * 18, h = 2.1 + Math.sin(i / 21 * Math.PI) * 1.1 + (i > 17 ? (i - 17) * .45 : 0); kugel(k, x, 1105, h, .24 - Math.abs(i - 12) * .008, 1, 7); if (i > 7 && i < 16) for (const d of [-1, 1]) { stange(k, [x, 1105, h], [x + 3, 1105 + d * 22, h - .7], .06, 6); stange(k, [x + 3, 1105 + d * 22, h - .7], [x + 6, 1105 + d * 11, h - 1.6], .05, 6, .03); } } for (const x of [700, 845]) for (const d of [-1, 1]) { stange(k, [x, 1105, 2.7], [x - 10, 1105 + d * 16, 1.3], .13); stange(k, [x - 10, 1105 + d * 16, 1.3], [x + 2, 1105 + d * 17, 0], .1); } kugel(k, 965, 1105, 4.6, .75, [1.3, .8, .8], 12); kiste(k, 975, 1092, 44, 26, 4.1, 4.5); kiste(k, 972, 1094, 40, 22, 3.6, 3.8); for (const d of [-11, 11]) kugel('#1c1518', 972, 1105 + d, 4.8, .2, 1, 8); for (let i = 0; i < 6; i++) for (const d of [-11, 11]) form('#ffffff', new THREE.ConeGeometry(.07, .28, 5), 985 + i * 6, 1105 + d, 4, Math.PI);
    for (const [x, y] of [[-55, 200], [-55, 800], [1655, 200], [1655, 800]]) { for (let i = 0; i < 7; i++) rolle('#2c2429|stein', x + (i % 3) * 18 - 18, y + Math.floor(i / 3) * 18 - 18, .42, .4, 0, 2 + rnd() * 4.5, 6); }
    for (const [x, y] of [[622, 312], [978, 312], [622, 688], [978, 688]]) { rolle('#4a4048||metall', x + (x < 800 ? 6 : -6), y + (y < 500 ? 6 : -6), .16, .34, 2.7, 3.4, 9); kegel('#ffb02e||leucht', x + (x < 800 ? 6 : -6), y + (y < 500 ? 6 : -6), .3, 3.35, 4.3, 7); }
    haus(330, -200, 110, 80, 3.6, '#a8a2a0|platten', 0, 1, '#ff8a2a'); form('#e8ecf2|', new THREE.SphereGeometry(1.7, 18, 9, 0, 6.29, 0, 1.57), 370, -160, 3.8); stange('#cfd6de||metall', [370, -160, 4.6], [400, -140, 6.3], .22); haus(1180, -200, 90, 70, 3, '#a8a2a0|platten', 0, 1, '#ffd23f');
    for (let i = 0; i < 5; i++) { rolle('#4a3a3a|stein', -100 + i * 440, i % 2 ? 1150 : -190, 1.6, .5, 0, 2.4, 9); rolle('#ff8a1a||leucht', -100 + i * 440, i % 2 ? 1150 : -190, .42, .42, 2.35, 2.45, 9); }
  },
  bahnhof() {
    haus(300, -240, 330, 120, 7, '#c98a5a|ziegel', 'spitz', 1, '#ffd23f'); haus(980, -240, 330, 120, 7, '#c98a5a|ziegel', 'spitz', 1, '#ffd23f'); for (const x of [335, 1265]) { kiste('#b5744a|ziegel', x - 26, -216, 52, 52, 0, 11); form('#6f9a8c', new THREE.ConeGeometry(1.7, 2.6, 4), x, -190, 12.3, 0, Math.PI / 4); form('#fff', new THREE.CylinderGeometry(.75, .75, .2, 20), x, -163, 9.6, Math.PI / 2); form('#222', new THREE.BoxGeometry(.08, .55, .3), x, -162, 9.8); }
    for (let i = 0; i < 6; i++) haus(-110 + i * 118 + (i > 2 ? 780 : 0), 1130, 95, 70, 5 + (i * 3 % 4) * 1.7, ['#8fa8c4|ziegel', '#d9a88a|ziegel', '#b8c49a|ziegel'][i % 3], i % 2 ? 'spitz' : 0, -1);
    // Anzeigetafeln über dem Gleis
    for (const y of [335, 665]) { for (const x of [700, 900]) stange('#40465a', [x, y, 5.6], [x, y, 7.1], .04); kiste('#1d2230', 690, y - 5, 220, 10, 4.3, 5.7); for (let i = 0; i < 3; i++) for (const [a, w] of [[700, 40], [750, 90], [865, 32]]) kiste(a === 865 ? '#5dffb0||leucht' : '#ffc23a||leucht', a, y - 5.6, w - (i * 7 % 13), 11.2, 4.5 + i * .38, 4.68 + i * .38); }
    for (const x of [735, 861]) for (const [y0, y1] of [[50, 230], [400, 600], [770, 950]]) { kiste('#ffffff', x === 735 ? 730 : 866, y0, 3, y1 - y0, .84, .87); }
    for (const x of [408, 1192]) for (const y of [235, 295, 355, 645, 705, 765]) { kiste('#7a4b3a|holz', x - 14, y - 12, 28, 24, 2.1, 2.55); fels('#4f9a3c|gras', x, y, 2.85, .5); for (let i = 0; i < 4; i++) kugel(['#ff5fa2', '#ffd23f', '#fff', '#ff7a3c'][i], x + Math.cos(i * 1.6) * 9, y + Math.sin(i * 1.6) * 9, 3.05, .13, 1, 6); }
    for (const x of [389, 1211]) for (const y of [262, 672]) { const d = x < 800 ? -1 : 1; kiste(y < 500 ? '#3ff0ff' : '#ff5fa2', x - 1 + d, y, 2, 66, .45, 1.8); kiste('#ffffff', x - 1.5 + d * 1.6, y + 12, 2, 42, .9, 1.35); }
    for (const [y, s] of [[0, 1], [1000, -1]]) for (let i = 0; i < 12; i++) { const x = 40 + i * 132; if (x > 640 && x < 960) continue; kiste('#eadfc8', x, s > 0 ? 0 : 999, 60, 1.3, .1, .8); kiste(['#e2603c', '#3f9ac4', '#3fae7a', '#ffd23f'][i % 4], x + 5, s > 0 ? .5 : 998.4, 50, 1.4, .2, .7); }
    kette([565, 280], [1035, 280], 7.4, ['#e23c3c', '#ffd23f', '#3f9ac4', '#3fae7a'], 22); kette([565, 720], [1035, 720], 7.4, ['#e23c3c', '#ffd23f', '#3f9ac4', '#3fae7a'], 22);
    for (const [y, s] of [[-40, 1], [1040, -1]]) for (let i = 0; i < 10; i++) { const x = 60 + i * 60 + (i > 4 ? 890 : 0); figur(x, y, 0, ['#e2603c', '#3f9ac4', '#3fae7a', '#ffd23f', '#8a5ac4'][i % 5]); kiste(['#7a4b3a', '#3f7fa8'][i % 2], x + 8, y - 4, 13, 8, 0, .55); }
    streue(14, (x, y) => { for (let i = 0; i < 4; i++) kiste('#fff6df', x + i * 7 - 12, y + (i % 2) * 5, 4.5, 3, .01, .02); }, 18);
  },
};

function baue(id, v = 1, spiel = false) {
  SPIEL = spiel;
  zufall = 7 + id.length * 131; toepfe = {}; mats = {};
  const N = (v === 2 ? NEUE_KARTEN2 : NEUE_KARTEN)[id], A = AUSSEHEN[id], sp = l => l.flatMap(r => { const [x, y, w, h] = r, ja = r[r.length - 1] !== false; return ja ? [r, [1600 - x - w, ...r.slice(1)]] : [r]; });
  // Boden (mit Löchern für Lava und Meer)
  const nass = N.zonen.filter(z => z.art === 'lava' || z.art === 'meer'), xs = [...new Set([0, 1600, ...nass.flatMap(z => [z.x, z.x + z.w])])].sort((a, b) => a - b), ys = [...new Set([0, 1000, ...nass.flatMap(z => [z.y, z.y + z.h])])].sort((a, b) => a - b);
  if (!SPIEL) { for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { const x = xs[i], y = ys[j], w = xs[i + 1] - x, h = ys[j + 1] - y; if (!nass.some(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h)) kiste(A.boden, x, y, w, h, -.8, 0); }
  for (const z of nass) if (z.art === 'lava') kiste(A.lava, z.x, z.y, z.w, z.h, -.8, -.12);
  if (A.aussenMeer) kiste(A.meer, -260, -260, 2120, 1520, -.8, -.22); else { const o0 = id === 'vulkan' ? -470 : -260; kiste(A.aussen, -150, o0, 1900, -o0, -.85, -.03); kiste(A.aussen, -150, 1000, 1900, 220, -.85, -.03); kiste(A.aussen, -150, 0, 150, 1000, -.85, -.03); kiste(A.aussen, 1600, 0, 150, 1000, -.85, -.03); }
  if (A.rand) for (const r of [[-20, -20, 1640, 20], [-20, 1000, 1640, 20], [-20, 0, 20, 1000], [1600, 0, 20, 1000]]) { if (id === 'bahnhof' && r[2] > 100) { kiste(A.rand, -20, r[1], 760, 20, -.8, .9); kiste(A.rand, 860, r[1], 760, 20, -.8, .9); } else kiste(A.rand, ...r, -.8, .9); }
  }
  // Startplätze
  const T = ['#ff8a2a', '#7a3cf0'];
  if (!SPIEL) for (const t of [0, 1]) { const q = (x, w) => t ? 1600 - x - w : x; kiste('#eef0f4|platten', q(0, 190), 380, 190, 240, 0, 1.2); kiste(T[t], q(0, 190), 376, 190, 4, 0, 1.26); kiste(T[t], q(0, 190), 620, 190, 4, 0, 1.26); rampe('#dfe3ea|platten', [q(190, 80), 460, 80, 80, 40, t ? 'o' : 'w']); const cx = t ? 1520 : 80; klecks(T[t], cx, 500, 1.9, 1.23); for (const [a, b] of [[-15, -60], [15, 60], [45, -30], [45, 30]]) figur(cx + (t ? -a : a), 500 + b, 1.2, T[t]); }
  // Podeste, Rampen, Kletterblöcke
  for (const s of N.stufen) for (const [t, dreh] of s[6] === false ? [[s, 0]] : [[s, 0], [[1600 - s[0] - s[2], ...s.slice(1)], 1]]) {
    const [x, y, w, h, ho, r] = t, o = ho * HM;
    if (r && SPIEL) continue;
    if (r) { const unter = Math.max(0, ...N.stufen.filter(q => !q[5] && q !== s && q[4] < ho).map(q => { const mx = x + (r === 'o' ? dreh ? w - 2 : 2 : w / 2); return mx > q[0] && mx < q[0] + q[2] && y + h / 2 > q[1] && y + h / 2 < q[1] + q[3] ? q[4] : 0; })); const rr = dreh ? { o: 'w', w: 'o' }[r] || r : r; rampe(A.stufe, [x, y, w, h, ho, rr], v === 2 ? 0 : unter * HM); continue; }
    if (!SPIEL) kiste(A.stufe, x, y, w, h, 0, o); const d = .09, k = 3;   // Kante rundherum
    for (const q of [[x - .6, y - .6, w + 1.2, k], [x - .6, y + h - k + .6, w + 1.2, k], [x - .6, y, k, h], [x + w - k + .6, y, k, h]]) kiste(A.kante, ...q, o - d, o + .025);
  }
  for (const b of N.klettern) for (const [x, y, w, h, ho] of b[5] === false ? [b] : [b, [1600 - b[0] - b[2], ...b.slice(1)]]) { if (SPIEL) { if (id !== 'piraten') for (const q of [[x - .6, y - .6, w + 1.2, 3], [x - .6, y + h - 2.4, w + 1.2, 3], [x - .6, y, 3, h], [x + w - 2.4, y, 3, h]]) kiste(A.kante, ...q, ho * HM - .1, ho * HM + .02); } else if (id === 'bahnhof') koffer(x, y, w, h, ho * HM); else if (id !== 'piraten') { kiste(A.wand[0], x, y, w, h, 0, ho * HM); for (const q of [[x - .6, y - .6, w + 1.2, 3], [x - .6, y + h - 2.4, w + 1.2, 3], [x - .6, y, 3, h], [x + w - 2.4, y, 3, h]]) kiste(A.kante, ...q, ho * HM - .1, ho * HM + .02); } }
  // Wände
  const o = A.wandH * HM; let nr = 0;
  N.waende.forEach((r, i) => { if ((N.ohneWand || []).includes(i)) return; for (const [x, y, w, h] of sp([r])) { const k = SPIEL && id === 'vulkan' ? '#8a6c66|stein' : A.wand[nr++ % A.wand.length];   // im Spiel ist es am Vulkan dunkler → hellere Felsen
    if (id === 'bahnhof' && Math.max(w, h) < 100) { koffer(x, y, w, h, o * .9); continue; }
    if (id === 'piraten' && h === 24) continue;
    kiste(k, x, y, w, h, 0, o);
    if (id === 'farbhafen') { for (const a of [0, w - 3]) for (const b of [0, h - 3]) kiste('#2f3a50', x + a - .5, y + b - .5, 4, 4, 0, o + .03); }
    else if (id === 'eispalast') { kiste('#ffffff', x - 1, y - 1, w + 2, h + 2, o, o + .12); zinnen('#c4e8fa||eis', x, y, w, h, o + .12); }
    else if (id === 'dschungel') { for (let j = 0; j < Math.max(w, h) / 24; j++) fels(j % 2 ? '#5fa548|gras' : '#3f7a34|gras', w > h ? x + 12 + j * 24 : x + w / 2, w > h ? y + h / 2 : y + 12 + j * 24, o, .85, [1, .6, 1]); }
    else if (id === 'insel' || id === 'vulkan' || id === 'mond') { for (let j = 0; j < 3; j++) fels(k, x + w * (.25 + j * .25), y + h * (.3 + (j % 2) * .4), o - .1, Math.min(w, h) * S * .33); }
    else kiste(A.kante, x - .8, y - .8, w + 1.6, h + 1.6, o - .02, o + .1); } });
  // Zonen
  if (!SPIEL) for (const z of N.zonen) {
    if (z.art === 'band') { kiste('#3c4150|platten', z.x, z.y, z.w, z.h, 0, .07); for (const q of [z.y - 2, z.y + z.h]) kiste('#ffd23f', z.x, q, z.w, 2, 0, .16); const n = Math.floor(z.w / 32), d = Math.sign(z.dx); for (let i = 0; i < n; i++) { const cx = X(z.x + 16 + i * 32), cz = Z(z.y + z.h / 2); dreiecke('#ffd23f||stoff', [[cx + d * .35, .08, cz], [cx - d * .35, .08, cz - d * .6], [cx - d * .35, .08, cz + d * .6]]); } }
    if (z.art === 'boost') { rolle('#3a3f55||metall', z.x, z.y, z.r * S, z.r * S * .92, 0, .1, 24); rolle('#3ff0ff||leucht', z.x, z.y, z.r * S * .7, z.r * S * .7, .1, .13, 24); kegel('#ffffff', z.x, z.y, .35, .13, .5, 4); }
    if (z.art === 'busch') for (let i = 0; i < 9; i++) { const a = i * 2.4, r = z.r * .85 * Math.sqrt(i / 9); fels(i % 2 ? '#4a9a3c|gras' : '#2f7a34|gras', z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, .5, .72); }
    if (z.art === 'sand') { rein('#b98d4c|sand', new THREE.CircleGeometry(z.r * S, 28).rotateX(-Math.PI / 2), M4(X(z.x), .02, Z(z.y))); for (const q of [.75, .5, .25]) rein('#8f6a35', new THREE.TorusGeometry(z.r * S * q, .04, 5, 28).rotateX(Math.PI / 2), M4(X(z.x), .03, Z(z.y))); }
    if (z.art === 'gleis') kiste('#77736c|stein', z.x, z.y, z.w, z.h, 0, .02);
  }
  { const sperre = [...sp(N.waende), ...sp(N.stufen), ...sp(N.klettern), [0, 370, 280, 260], [1320, 370, 280, 260], ...N.zonen.map(z => z.r ? [z.x - z.r, z.y - z.r, z.r * 2, z.r * 2] : [z.x, z.y, z.w, z.h])]; frei = (x, y, r) => !sperre.some(q => x > q[0] - r && x < q[0] + q[2] + r && y > q[1] - r && y < q[1] + q[3] + r); }
  DEKO[id]();
  if (v === 2) { MEHR_DEKO[id](); flaggen(N, A); }
  if (N.korb && !SPIEL) { rolle('#c98a4a|holz', ...N.korb, .75, .9, N.stufen[0][4] * HM, N.stufen[0][4] * HM + .8, 14); kugel('#ff8a2a||leucht', ...N.korb, N.stufen[0][4] * HM + .8, .7, [1, .5, 1]); }
  const g = new THREE.Group(); g.name = 'karte_' + id;
  for (const [k, l] of Object.entries(toepfe)) { const m = new THREE.Mesh(spiel ? mergeVertices(mergeGeometries(l)) : mergeGeometries(l), mat(k)); m.name = k.replace(/\|/g, '_'); g.add(m); }
  return g;
}
const b64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
let r3;
window.karteBauen = async (id, v) => {
  const g = baue(id, v), glb = await new GLTFExporter().parseAsync(g, { binary: true });
  if (!r3) { r3 = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r3.setSize(960, 640); r3.shadowMap.enabled = true; r3.toneMapping = THREE.ACESFilmicToneMapping; }
  const s = new THREE.Scene(); s.background = new THREE.Color(id === 'mond' ? '#14142a' : '#bfe3ff'); s.environment = new THREE.PMREMGenerator(r3).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .7;
  const d = new THREE.DirectionalLight('#fff4e0', 2.2); d.position.set(30, 60, 40); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); Object.assign(d.shadow.camera, { left: -55, right: 55, top: 45, bottom: -45, far: 180 }); d.shadow.bias = -.0006; d.shadow.normalBias = .04; s.add(d); s.add(g);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = !o.material.transparent; if (o.isMesh && o.material.transparent) o.receiveShadow = true; });
  const bild = (p, z, f) => { const c = new THREE.PerspectiveCamera(f, 1.5, .1, 500); c.position.set(...p); c.lookAt(...z); r3.render(s, c); return r3.domElement.toDataURL('image/png').split(',')[1]; };
  let n = 0; g.traverse(o => { if (o.isMesh) n += o.geometry.attributes.position.count / 3; });
  return { glb: b64(glb), png: bild([22, 38, 52], [0, 0, 2], 42), nah: bild([-27, 4.5, 9], [0, 2.5, 0], 60), dreiecke: n };
};
window.spielModell = async (id, v) => b64(await new GLTFExporter().parseAsync(baue(id, v, true), { binary: true }));   // fürs Spiel
window.fertig = true;
