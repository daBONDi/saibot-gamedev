// 🔫 Baut bunte Schaumstoff-Blaster (eigene Entwürfe, ohne Marke) für Affen-Fangen. Gestartet von bauen-start.js
// Gedacht in Zentimetern von der Seite: x = nach vorne, y = oben, z = Breite. Fertig: 1 Einheit = 1 m, vorne = +Z
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const ORANGE = '#ff6a13', WEISS = '#f4f4f0', GRAU = '#3a3f4a', HELL = '#aab2bd', SCHAUM = '#2f7de0', GELB = '#ffcf1f', BLAU = '#1668d8', GRUEN = '#5ecb2c', LILA = '#7a3fd0', TUERKIS = '#19c2c0', ROT = '#e5332a', WATTE = '#fdfbf4';
let topf = {};
const rein = (geo, f) => { let g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g = toCreasedNormals(g, 0.6); (topf[f] = topf[f] || []).push(g); };
// Vieleck mit runden Ecken
function form(p, r, S = THREE.Shape) {
  const s = new S(), n = p.length;
  p.forEach((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], q = b[2] ?? r;
    const zu = o => { const d = Math.hypot(o[0] - b[0], o[1] - b[1]), k = Math.min(q, d * .48) / d; return [b[0] + (o[0] - b[0]) * k, b[1] + (o[1] - b[1]) * k]; };
    const u = zu(a), v = zu(c); i ? s.lineTo(...u) : s.moveTo(...u); s.quadraticCurveTo(b[0], b[1], ...v); });
  s.closePath(); return s;
}
// Platte: Umriss von der Seite, so breit wie `breit`, Kanten abgerundet
function platte(f, p, breit, { r = .8, k = .35, loch = [], z = 0 } = {}) {
  const s = form(p, r); for (const l of loch) s.holes.push(form(l, .9, THREE.Path));
  const g = new THREE.ExtrudeGeometry(s, { depth: breit - 2 * k, bevelThickness: k, bevelSize: k, bevelOffset: -k, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, z - (breit - 2 * k) / 2); rein(g, f);
}
// Drehkörper um die x-Achse: [[x, radius], …]
function dreh(f, p, y, z = 0, seg = 32) { const g = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(Math.max(.0001, q[1]), q[0])), seg); g.rotateZ(-Math.PI / 2); g.scale(1, -1, 1); const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } g.translate(0, y, z); rein(g, f); }
const rohr = (f, x0, x1, ra, ri, y, z = 0, tief = 5) => dreh(f, [[x0, 0], [x0, ra - .25], [x0 + .25, ra], [x1 - .3, ra], [x1, ra - .3], [x1, ri + .2], [x1 - .2, ri], [x1 - tief, ri]], y, z);
const boden = (x, r, y, z = 0) => dreh('#15171c', [[x - .1, 0], [x - .1, r], [x, r], [x, 0]], y, z);   // dunkel im Rohr
function pfeil(x, y, z = 0, spitze = ORANGE, r = .75) { dreh(SCHAUM, [[x - 5, 0], [x - 5, r], [x, r], [x, 0]], y, z, 20); dreh(spitze, [[x, 0], [x, r * 1.04], [x + .7, r * 1.04], [x + 1.15, r * .75], [x + 1.3, 0]], y, z, 20); }   // Schaumstoff-Pfeil mit weicher Spitze
function schraube(x, y, breit) { for (const s of [-1, 1]) { let g = new THREE.CylinderGeometry(.42, .48, .3, 16); g.rotateX(Math.PI / 2); g.translate(x, y, s * breit / 2); rein(g, HELL); g = new THREE.BoxGeometry(.55, .13, .1); g.rotateZ(.6); g.translate(x, y, s * (breit / 2 + .13)); rein(g, GRAU); } }
function schiene(f, x0, x1, y, b = 1.9) { platte(f, [[x0, y - .5], [x0, y + .4], [x1, y + .4], [x1, y - .5]], b, { r: .2, k: .15 }); for (let x = x0 + .5; x < x1 - .6; x += 1.15) platte(f, [[x, y], [x, y + .95], [x + .65, y + .95], [x + .65, y]], b + .5, { r: .1, k: .12 }); }
const schieb = (p, x, y) => p.map(q => [q[0] + x, q[1] + y, q[2]]);
// Griff mit Fingermulden, Abzug und Bügel. (x, y) = oben hinten am Abzug
function griff(f, f2, x, y, b = 3.4) {
  platte(f, schieb([[-.4, 1.5], [-1.1, -1.6], [-1.3, -3], [-2.2, -4.2], [-2.1, -5.4], [-3, -6.6], [-2.9, -7.8], [-3.4, -10.4, 1.4], [-8.8, -9.6, 1.4], [-6, 1.5]], x, y), b, { k: .8, r: 1 });
  platte(f2, schieb([[-2.2, -1.5], [-3.9, -8.6], [-7.2, -8.1], [-5.3, -1.5]], x, y), b + .35, { k: .15 });
  for (let i = 0; i < 5; i++) platte(f, schieb([[-2.9 - i * .27, -2.6 - i * 1.15], [-3 - i * .27, -3.1 - i * 1.15], [-5.6 - i * .37, -2.7 - i * 1.15], [-5.5 - i * .37, -2.2 - i * 1.15]], x, y), b + .6, { r: .2, k: .12 });
  platte(f, schieb([[-1.6, 1], [5.4, 1], [5, -3.6, 1.6], [-1.6, -3.9]], x, y), 1.7, { k: .3, r: 1.2, loch: [schieb([[-.6, .4], [4.4, .4], [4.1, -2.8], [-.9, -3]], x, y)] });
  platte(ORANGE, schieb([[.6, .8], [2.6, .8], [2, -.8], [2.5, -2.2], [1.7, -2.4], [.8, -.9]], x, y), 1.2, { k: .25, r: .4 });
}
const streifen = (f, x, y, n, b, h = 3) => { for (let i = 0; i < n; i++) platte(f, [[x + i * 1.2, y], [x + i * 1.2 + .8, y + h], [x + i * 1.2 + 1.4, y + h], [x + i * 1.2 + .6, y]], b, { r: .15, k: .12 }); };

const BLASTER = {
  // 1: kleiner flinker Einzelschuss mit Ring zum Aufziehen
  1() {
    platte(BLAU, [[-11, 2], [-11.5, 7], [-9, 10.2], [8, 10.2], [12, 8.8], [12, 3.4], [7, 1.4], [-3, .8]], 4.4, { k: .8, r: 1.4 });
    platte(WEISS, [[-9, 5], [-7.4, 8.6], [4, 8.6], [8.6, 6.2], [5, 3.8], [-8, 3.4]], 4.9, { k: .25 }); streifen(ORANGE, -6.6, 4.3, 4, 5.2, 3.2);
    griff(BLAU, GRAU, -2.4, .8, 3.6);
    rohr(ORANGE, 11, 17, 2.7, 1.3, 6.2, 0, 4); boden(13.1, 1.4, 6.2); pfeil(16.6, 6.2, 0, ROT, 1); dreh(WEISS, [[12.6, 2.7], [12.6, 2.95], [13.4, 2.95], [13.4, 2.7]], 6.2);
    dreh(HELL, [[-15, 0], [-15, .7], [-10, .7], [-10, 0]], 6.4); platte(ORANGE, [[-15, 3.4], [-15, 9.4], [-19, 8.8, 2], [-19, 4, 2]], 1.6, { r: 1.2, k: .4, loch: [[[-16, 4.8], [-16, 8], [-17.9, 7.7], [-17.9, 5.1]]] });
    schiene(GRAU, -7, 6, 10.4); platte(ORANGE, [[8, 10], [9.6, 12], [10.6, 12], [10.6, 9]], 1, { r: .3, k: .2 });
    for (const s of [[-10, 3], [9.8, 4.6], [7, 9]]) schraube(...s, 4.4);
  },
  // 2: Trommel-Blaster: 6 Pfeile drehen sich im Kreis
  2() {
    platte(GELB, [[-13, 3], [-13.5, 7], [-10, 11.4], [-4.5, 11.4], [-4.5, .8], [-9, .8]], 4.6, { k: .8, r: 1.5 });
    platte(GELB, [[-5, 11.6], [15, 11.6], [17, 10.4], [17, 8.8], [-5, 9.2]], 3.6, { k: .6, r: .8 }); platte(GRAU, [[-5, 1.4], [8, 1.4], [8, .2], [-5, -.2]], 2.6, { k: .4, r: .4 });
    platte(GELB, [[6, 10], [16, 10], [18, 8], [17, 4.2], [12, .4], [6, .2]], 4.2, { k: .8, r: 1.3 }); platte(GRAU, [[8, 6.6], [14.6, 6.6], [13.6, 3.6], [8, 2]], 4.7, { k: .25 }); streifen(ORANGE, 8.8, 3.5, 3, 5, 2.4);
    const y = 5.4; dreh(ORANGE, [[-4.4, 0], [-4.4, 3.9], [-3.9, 4.4], [4.4, 4.4], [4.9, 3.9], [4.9, 0]], y, 0, 36); dreh(GRAU, [[-2.6, 4.4], [-2.6, 4.6], [-1.4, 4.6], [-1.4, 4.4]], y, 0, 36);
    for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3 + Math.PI / 6, a = y + Math.cos(w) * 3, z = Math.sin(w) * 3; rohr(WEISS, -3.6, 5.4, 1.35, .95, a, z, 1.5); boden(4.6, 1, a, z); pfeil(5.6, a, z, ROT, .85); }
    rohr(ORANGE, 16, 21.5, 2.5, 1.3, 7.2, 0, 4); boden(17.6, 1.4, 7.2);
    griff(GRAU, GELB, -5.6, .8, 3.7); platte(ORANGE, [[-11.6, 9.6], [-14.4, 12.6], [-13, 13.2], [-9.6, 11]], 1.5, { r: .5, k: .3 });
    schiene(GRAU, -3, 12, 11.8); platte(GRAU, [[-9, 5], [-7, 9.2], [-5.6, 9.2], [-5.6, 3.4], [-8.6, 3.4]], 5, { k: .25 }); for (const s of [[-11.4, 5], [7.2, 8.4], [15.6, 8.2]]) schraube(...s, 4.4);
  },
  // 3: großer Blaster mit Magazin, Zielrohr und Schulterstütze
  3() {
    platte(GRUEN, [[-14, 1.6], [-15, 8], [-12, 11], [10, 11], [15, 9.6], [15, 2.6], [10, .8]], 5, { k: .9, r: 1.4 });
    platte(WEISS, [[-12, 6], [-10.4, 9.6], [-1, 9.6], [3, 6.6], [11.4, 6.6], [12.6, 4], [-11, 3.4]], 5.5, { k: .25 }); streifen(ORANGE, -9.6, 4.4, 5, 5.8, 4);
    griff(GRUEN, GRAU, -7, 1, 3.8);
    platte(GRAU, [[1.4, 2], [7.4, 2], [8.6, -11], [2.8, -12]], 2.7, { k: .4, r: .8 }); platte(WEISS, [[3, -1.5], [6.6, -1.5], [7.3, -9.6], [3.9, -10.2]], 2.95, { k: .1 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const g = new THREE.CapsuleGeometry(.55, 1.9, 4, 12); g.rotateZ(Math.PI / 2); g.translate(5 + i * .17, -2.7 - i * 2, s * 1.25); rein(g, SCHAUM); const t = new THREE.SphereGeometry(.6, 12, 8); t.translate(6.3 + i * .17, -2.7 - i * 2, s * 1.25); rein(t, ORANGE); }
    platte(ORANGE, [[0, 2.6], [9, 2.6], [8.6, .2], [.6, .2]], 4.2, { k: .4 });
    rohr(GRAU, 14, 25, 2, 1.2, 7, 0, 5); platte(GRUEN, [[14, 4.8], [23, 4.8], [22, 1.8], [14, 1.8]], 4, { k: .8, r: 1 }); for (let i = 0; i < 5; i++) platte(GRAU, [[15.2 + i * 1.4, 4.4], [15.9 + i * 1.4, 4.4], [15.9 + i * 1.4, 2.2], [15.2 + i * 1.4, 2.2]], 4.4, { r: .2, k: .12 });
    rohr(ORANGE, 24, 29.5, 2.7, 1.35, 7, 0, 5); boden(25, 1.4, 7); pfeil(28.6, 7, 0, ROT, 1);
    platte(GRAU, [[-14, 9.4], [-24, 9.4], [-24, 7.6], [-14, 7.6]], 2.4, { k: .5, r: .4 }); platte(GRUEN, [[-22, 10.6], [-28, 10.6], [-28.4, -3, 1.6], [-25.4, -3], [-23, 4]], 3.8, { k: .8, r: 1.4, loch: [[[-24, 8.6], [-26.4, 8.6], [-26.6, 1.5], [-25, 3.4]]] }); platte(ORANGE, [[-27.8, 10.4], [-29.2, 10.4], [-29.5, -2.8], [-28.1, -2.8]], 4, { k: .4, r: .5 });
    schiene(GRAU, -11, 11, 11.2); platte(GRAU, [[-6, 12], [-5, 14], [1, 14], [2, 12]], 1.6, { k: .3, r: .4 });
    rohr(WEISS, -9, 5, 1.9, 1.45, 15.6, 0, 1.4); dreh(TUERKIS, [[3.6, 0], [3.6, 1.46], [3.9, 1.3], [4.1, 0]], 15.6); dreh(ORANGE, [[-9.5, 0], [-9.5, 1.5], [-9, 1.95], [-8, 1.95], [-8, 0]], 15.6); dreh(ORANGE, [[2.8, 1.9], [2.8, 2.15], [4.4, 2.15], [4.4, 1.9]], 15.6);
    for (const s of [[-13, 5], [13.4, 8.4], [12.6, 2.6], [-12.4, 9.6]]) schraube(...s, 5);
  },
  // 4: Dreifach-Rohr mit Pump-Griff
  4() {
    platte(LILA, [[-12, 1], [-13, 7], [-10, 11], [6, 12], [9, 10.6], [9, 1.6], [4, .4]], 5.6, { k: 1, r: 1.8 });
    platte(TUERKIS, [[-10, 5.4], [-8, 9.4], [3.6, 10], [6.6, 7], [3, 3.2], [-8.6, 3]], 6.1, { k: .3, r: 1.2 }); platte(GELB, [[-3.4, 9], [.8, 9], [-.8, 6.9], [1.4, 6.9], [-3.6, 3.6], [-2.4, 6.1], [-4.6, 6.1]], 6.6, { r: .15, k: .15 });
    griff(LILA, GRAU, -4, .6, 4); platte(LILA, [[-11, 9], [-21, 6.4, 2], [-21.6, -1, 1.6], [-18.6, -1], [-17, 2.4], [-11, 3.6]], 4, { k: .9, r: 1.6 }); platte(ORANGE, [[-20.8, 6.6], [-22.3, 6.4], [-22.8, -1], [-21.4, -1]], 4.2, { k: .4, r: .5 });
    for (const [y, z] of [[8.6, 1.75], [8.6, -1.75], [5.6, 0]]) { rohr(HELL, 8, 22, 1.55, 1.15, y, z, 4); rohr(ORANGE, 21, 25, 1.75, 1.2, y, z, 4); boden(21.2, 1.25, y, z); pfeil(24.4, y, z, ROT, .95); }
    platte(LILA, [[15, 10.6], [17.6, 10.6], [17.6, 3.6], [15, 3.6]], 7, { k: .7, r: 1.8 });
    dreh(GRAU, [[7, 0], [7, .8], [20, .8], [20, 0]], 2.2); platte(TUERKIS, [[9.8, 3.9], [18.6, 3.9], [18, .1], [10.4, .1]], 4.6, { k: 1, r: 1.2 }); for (let i = 0; i < 5; i++) platte(LILA, [[11 + i * 1.4, 3.3], [11.7 + i * 1.4, 3.3], [11.7 + i * 1.4, .5], [11 + i * 1.4, .5]], 5, { r: .2, k: .15 });
    platte(GELB, [[15.6, 10], [16, 12], [17, 12], [17.4, 10]], 1, { r: .3, k: .2 }); for (const s of [[-11, 4], [7.4, 10], [7.4, 2.8]]) schraube(...s, 5.6);
  },
  // 5: dicker Watte-Wummer: große Öffnung, Watte-Ball steckt drin, Luft-Tank oben
  5() {
    platte(ROT, [[-13, 1.4], [-14, 8], [-10, 12], [5, 12.4], [8, 11], [8, 1.6], [3, .6]], 6, { k: 1.1, r: 2 });
    platte(WEISS, [[-11.4, 5], [-9, 10], [2, 10.4], [5.6, 7.4], [2, 3.4], [-10, 3]], 6.5, { k: .3, r: 1.3 }); streifen(ORANGE, -8, 4.6, 4, 6.8, 4);
    griff(ROT, GRAU, -4.6, .8, 4);
    rohr(ROT, 6, 16, 4.6, 3.6, 6.6, 0, 3); dreh(GELB, [[8.4, 4.6], [8.4, 4.95], [9.6, 4.95], [9.6, 4.6]], 6.6); dreh(GELB, [[11.6, 4.6], [11.6, 4.95], [12.8, 4.95], [12.8, 4.6]], 6.6);
    dreh(ORANGE, [[14.6, 4.5], [14.6, 5], [19, 6], [20, 5.9], [20.2, 5.2], [19.6, 4.7], [16, 3.8], [13, 3.7]], 6.6, 0, 40); boden(13.6, 3.8, 6.6);
    const b = new THREE.IcosahedronGeometry(3.9, 5), q = b.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const k = 1 + .035 * Math.sin(v.x * 2.1 + v.y * 1.3) * Math.sin(v.z * 2.3 + v.x) + .025 * Math.sin(v.y * 3.7 - v.z * 1.9); q.setXYZ(i, v.x * k, v.y * k, v.z * k); } b.translate(17, 6.6, 0); rein(b, WATTE);
    dreh(TUERKIS, [[-10, 0], [-9.6, 1.4], [-8.4, 2.5], [-6.8, 2.9], [1, 2.9], [2.6, 2.5], [3.8, 1.4], [4.2, 0]], 14.6); for (const x of [-7, .2]) dreh(GRAU, [[x, 2.9], [x, 3.15], [x + 1.3, 3.15], [x + 1.3, 2.9]], 14.6);
    const s = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[4, 14.6, 0], [7, 14.6, 0], [9, 13.4, 0], [9.6, 11, 0]].map(a => new THREE.Vector3(...a))), 24, .6, 12); rein(s, GRAU);
    dreh(HELL, [[-18, 0], [-18, .8], [-12, .8], [-12, 0]], 7); { const g = new THREE.CapsuleGeometry(1, 4.4, 6, 16); g.rotateX(Math.PI / 2); g.translate(-18.4, 7, 0); rein(g, ORANGE); }
    for (const p of [[-12, 4.4], [6.4, 10], [6.4, 3.2]]) schraube(...p, 6);
  },
};
function baue(v) {
  topf = {}; BLASTER[v](); const g = new THREE.Group(); g.name = 'blaster_v' + v;
  for (const [f, l] of Object.entries(topf)) { const geo = mergeVertices(mergeGeometries(l), 1e-3); geo.rotateY(-Math.PI / 2); geo.scale(.01, .01, .01); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: f, roughness: f === SCHAUM || f === WATTE ? .95 : f === HELL ? .35 : .42, metalness: f === HELL ? .5 : 0 })); m.name = f; g.add(m); }
  const b = new THREE.Box3().setFromObject(g), y = -b.min.y, z = -(b.min.z + b.max.z) / 2; for (const m of g.children) m.geometry.translate(0, y, z);
  g.userData.schub = [y, z]; g.userData.groesse = b.getSize(new THREE.Vector3()).toArray(); return g;
}
const b64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const r3 = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r3.setSize(900, 600); r3.shadowMap.enabled = true; r3.toneMapping = THREE.ACESFilmicToneMapping;
window.blasterBauen = async v => {
  const g = baue(v), gr = g.userData.groesse, [ty, tz] = g.userData.schub, [gx, gy] = [0, [-2.4, .8], [-5.6, .8], [-7, 1], [-4, .6], [-4.6, .8]][v]; g.userData = {}; const glb = await new GLTFExporter().parseAsync(g, { binary: true });
  const s = new THREE.Scene(); s.background = new THREE.Color('#dfeaf5'); s.environment = new THREE.PMREMGenerator(r3).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .75;
  const d = new THREE.DirectionalLight('#fff4e0', 1.8); d.position.set(1, 2, 1); s.add(d, g);
  const w = Math.max(gr[2], gr[1] * 1.4), bild = p => { const c = new THREE.PerspectiveCamera(30, 1.5, .01, 20); c.position.set(...p).normalize().multiplyScalar(w * 1.75).add(new THREE.Vector3(0, gr[1] / 2, 0)); c.lookAt(0, gr[1] / 2, 0); r3.render(s, c); return r3.domElement.toDataURL('image/png').split(',')[1]; };
  let n = 0; for (const m of g.children) n += m.geometry.index.count / 3;
  return { glb: b64(glb), png: bild([1, .35, .75]), seite: bild([1, 0, 0]), n, hand: [(gy - 5) * .01 + ty, (gx - 4.6) * .01 + tz].map(x => +x.toFixed(3)),   // Mitte vom Griff (Höhe, vorne) – fürs Spiel
    cm: gr.map(x => Math.round(x * 100)) };
};
window.fertig = true;
