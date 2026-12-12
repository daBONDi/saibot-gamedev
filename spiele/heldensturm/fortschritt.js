// =====================================================================
//  ⭐ FORTSCHRITT & BELOHNUNGEN für Heldensturm
//  Spieler-Level, Helden-Stufen, Skins, Hüte, Sieger-Posen, Erfolge
//  Alles wird nur im Browser gespeichert (localStorage) – keine Daten gehen weg.
// =====================================================================
import * as THREE from 'three';
import { baueFigur } from './figuren.js?v=11';

let D = null;   // HELDEN, TEAMFARBE, KARTEN, MODI kommen aus spiel.js
export function fortschrittStart(deps) { D = deps; }

// ----- Speicher -----
const SPEICHER = 'heldensturm-profil';
let profil = null;
function leeresProfil() {
  return { xp: 0, spiele: 0, siege: 0, elims: 0, tode: 0, schaden: 0, heilung: 0, besteSerie: 0,
    karten: {}, modi: {}, rollenSiege: {}, erfolge: {}, helden: {}, online: 0, schwerSiege: 0 };
}
export function holeProfil() {
  if (profil) return profil;
  profil = leeresProfil();
  try { const t = localStorage.getItem(SPEICHER); if (t) Object.assign(profil, JSON.parse(t)); } catch (e) { /* egal */ }
  return profil;
}
function speichern() { try { localStorage.setItem(SPEICHER, JSON.stringify(profil)); } catch (e) { /* egal */ } }
export function heldDaten(id) {
  const p = holeProfil();
  if (!p.helden[id]) p.helden[id] = { xp: 0, zeit: 0, skin: 'standard', hut: 'keiner', pose: 'jubeln' };
  return p.helden[id];
}

// ----- Level-Rechnung -----
// Spieler: von Level n auf n+1 braucht man 500 + 100·n XP
export function spielerLevel(xp) {
  let lv = 1, rest = xp;
  while (rest >= 500 + 100 * lv) { rest -= 500 + 100 * lv; lv++; }
  return { lv, rest, brauch: 500 + 100 * lv };
}
// Helden-Stufe: von Stufe n auf n+1 braucht man 300 + 100·n XP
export function heldenStufe(xp) {
  let lv = 1, rest = xp;
  while (rest >= 300 + 100 * lv) { rest -= 300 + 100 * lv; lv++; }
  return { lv, rest, brauch: 300 + 100 * lv };
}

// =====================================================================
//  🎨 SKINS – färben JEDEN Helden um (Teamfarbe und Augen bleiben!)
// =====================================================================
export const SKINS = [
  { id: 'standard', name: 'Standard', sym: '⚪', stufe: 1 },
  { id: 'bonbon', name: 'Bonbon', sym: '🍬', stufe: 2 },
  { id: 'dschungel', name: 'Dschungel', sym: '🌿', stufe: 3 },
  { id: 'eis', name: 'Eiskristall', sym: '❄️', stufe: 4 },
  { id: 'roboter', name: 'Chrom-Robo', sym: '🤖', stufe: 5 },
  { id: 'lava', name: 'Lava', sym: '🔥', stufe: 6 },
  { id: 'schatten', name: 'Schatten', sym: '🌑', stufe: 7 },
  { id: 'neon', name: 'Neon', sym: '💜', stufe: 8 },
  { id: 'gold', name: 'Gold', sym: '🥇', stufe: 10 },
  { id: 'regenbogen', name: 'Regenbogen', sym: '🌈', stufe: 12 },
];
// Jeder Skin hat eine Palette: Hauptfarbe, zweite (dunklere) Farbe, Akzent (leuchtet manchmal)
const PALETTEN = {
  bonbon: { h: 0xff9ecf, z: 0x8fd8ff, a: 0xfff27a, leucht: 0.25 },
  dschungel: { h: 0x5f8f3a, z: 0x3a4f26, a: 0xc8a050, leucht: 0 },
  eis: { h: 0xbfeaff, z: 0x5fa8e0, a: 0xffffff, leucht: 0.45, alle: 0.08 },
  roboter: { h: 0xc8ccd6, z: 0x5a6070, a: 0xffd23f, leucht: 0.7 },
  lava: { h: 0x4a2a22, z: 0x221616, a: 0xff6a1a, leucht: 1.1, rand: [1.0, 0.45, 0.1] },
  schatten: { h: 0x3d3260, z: 0x1c1830, a: 0xb06aff, leucht: 0.9, rand: [0.62, 0.35, 1.0] },
  neon: { h: 0x262a44, z: 0x12141f, a: [0x39f0ff, 0xff4fd8], leucht: 1.1, rand: [0.2, 0.95, 1.0] },
  gold: { h: 0xffc83a, z: 0xb8821f, a: 0xfff2b0, leucht: 0.35, alle: 0.12 },
};
const hsl = new THREE.Color();
function neueFarbe(skin, o, i, warLeucht, klein) {
  // o = {h,s,l} der alten Farbe. Gibt [Farbe, Leuchten] zurück.
  if (skin === 'regenbogen') return [hsl.setHSL((i * 0.137) % 1, 0.85, 0.42 + o.l * 0.25).getHex(), warLeucht ? 0.7 : 0.06];
  const P = PALETTEN[skin]; if (!P) return null;
  const akzent = warLeucht || (klein && i % 2 === 1);
  let basis;
  if (akzent) basis = Array.isArray(P.a) ? P.a[i % P.a.length] : P.a;
  else basis = o.l < 0.32 || (o.s < 0.12 && o.l < 0.6) ? P.z : P.h;   // dunkle/graue Teile → zweite Farbe
  const c = { h: 0, s: 0, l: 0 }; hsl.setHex(basis).getHSL(c);
  // etwas Hell/Dunkel von der alten Farbe behalten, damit die Figur nicht flach aussieht
  const l = akzent ? c.l : Math.min(0.92, Math.max(0.06, c.l + (o.l - 0.5) * 0.28));
  const farbe = hsl.setHSL(c.h, c.s, l).getHex();
  return [farbe, akzent ? P.leucht : (P.alle || 0)];
}
// root = Figur-Gruppe oder Waffe; behalten = Materialien, die bleiben sollen
export function skinAnwenden(root, skin, teamFarbe, behalten = new Set()) {
  if (!skin || skin === 'standard') return;
  const team = new THREE.Color(teamFarbe).getHex();
  const fertig = new Set();
  // wie groß ist das größte Teil mit diesem Material? (nur kleine Teile dürfen leuchten)
  const groesse = new Map();
  root.traverse(o => {
    if (!o.isMesh || !o.material) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const g = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z);
    groesse.set(o.material, Math.max(groesse.get(o.material) || 0, g));
  });
  // die kleinsten 40 % der Materialien dürfen Akzente werden
  const sortiert = [...groesse.entries()].filter(([m, g]) => g < 0.16 && m.color && !m.isShaderMaterial).sort((a, b) => a[1] - b[1]);
  const klein = new Set(sortiert.slice(0, Math.ceil(sortiert.length * 0.4)).map(x => x[0]));
  let i = 0;
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = o.material;
    if (!m || fertig.has(m) || behalten.has(m) || !m.color || m.isShaderMaterial) return;
    fertig.add(m);
    const hex = m.color.getHex();
    if (hex === team || hex === 0xffffff || hex === 0x1c1a22) return;   // Team, Weiß und Schwarz bleiben
    const c = { h: 0, s: 0, l: 0 }; m.color.getHSL(c);
    const warLeucht = !!(m.emissive && m.emissiveIntensity > 0.3 && m.emissive.getHex() !== 0);
    const neu = neueFarbe(skin, c, i++, warLeucht, klein.has(m));
    if (!neu) return;
    m.color.setHex(neu[0]);
    if (m.emissive) {
      if (neu[1] > 0) { m.emissive.setHex(neu[0]); m.emissiveIntensity = neu[1]; }
      else { m.emissive.setHex(0); m.emissiveIntensity = 0; }
    }
  });
}

// =====================================================================
//  🎩 HÜTE – für alle Helden (sitzen oben auf dem Kopf)
// =====================================================================
export const HUETE = [
  { id: 'keiner', name: 'Kein Hut', sym: '🚫', lv: 1 },
  { id: 'kappe', name: 'Kappe', sym: '🧢', lv: 2 },
  { id: 'party', name: 'Partyhut', sym: '🎉', lv: 3 },
  { id: 'brille', name: 'Sonnenbrille', sym: '😎', lv: 5 },
  { id: 'zylinder', name: 'Zylinder', sym: '🎩', lv: 6 },
  { id: 'blumen', name: 'Blumenkranz', sym: '🌸', lv: 8 },
  { id: 'teufel', name: 'Teufelshörnchen', sym: '😈', lv: 9 },
  { id: 'krone', name: 'Krone', sym: '👑', lv: 11 },
  { id: 'schein', name: 'Heiligenschein', sym: '😇', lv: 12 },
  { id: 'einhorn', name: 'Einhorn-Horn', sym: '🦄', lv: 14 },
  { id: 'pizza', name: 'Pizza-Hut', sym: '🍕', lv: 15 },
  { id: 'kueken', name: 'Küken-Freund', sym: '🐤', lv: 17 },
  { id: 'sterne', name: 'Sternenkrone', sym: '🌟', lv: 20 },
];
const UMRISS_H = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  vertexShader: 'void main(){ vec3 p = position + normal * 0.014; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.07, 0.05, 0.11, 1.0); }',
});
export function hutAufsetzen(f, hut) {
  if (!hut || hut === 'keiner' || !f.kopf) return;
  // Wo ist oben auf dem Kopf? (Kopf-Teile ausmessen)
  f.gruppe.updateMatrixWorld(true);
  const box = new THREE.Box3(), inv = new THREE.Matrix4().copy(f.kopf.matrixWorld).invert(), tmp = new THREE.Box3();
  f.kopf.traverse(o => {
    if (!o.isMesh || o.material.isShaderMaterial) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    tmp.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    box.union(tmp);
  });
  if (box.isEmpty()) box.set(new THREE.Vector3(-0.24, -0.24, -0.24), new THREE.Vector3(0.24, 0.26, 0.24));
  const breit = Math.min(1.4, Math.max(0.75, (box.max.x - box.min.x) / 0.58));
  const g = new THREE.Group();
  const mitte = (box.min.z + box.max.z) / 2;
  g.position.set(0, Math.min(box.max.y, 0.45) - 0.05, Math.max(-0.1, Math.min(0.1, mitte)));
  g.scale.setScalar(breit);
  f.kopf.add(g);
  const mats = [];
  const M = (c, leucht = 0, extra = {}) => { const m = new THREE.MeshToonMaterial(Object.assign({ color: c, transparent: true, emissive: leucht ? c : 0x000000, emissiveIntensity: leucht }, extra)); mats.push(m); f.mats.push(m); return m; };
  const teil = (geo, mat, p, r = [0, 0, 0], s = [1, 1, 1], umriss = true) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); m.castShadow = true; g.add(m);
    if (umriss) { const u = new THREE.Mesh(geo, UMRISS_H); m.add(u); if (f.umrisse) f.umrisse.push(u); }
    return m;
  };
  const vorne = box.min.z;   // vordere Kante vom Gesicht
  switch (hut) {
    case 'kappe': {
      const rot = M(0xe8433a);
      teil(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), rot, [0, -0.02, 0], [0, 0, 0], [1.08, 0.75, 1.08]);
      teil(new THREE.CylinderGeometry(0.16, 0.17, 0.02, 18, 1, false, -Math.PI / 2, Math.PI), rot, [0, -0.015, -0.16], [0, 0, 0], [1, 1, 1.1]);
      teil(new THREE.SphereGeometry(0.03, 8, 6), M(0xffffff), [0, 0.13, 0]);
      break;
    }
    case 'party': {
      teil(new THREE.ConeGeometry(0.13, 0.36, 16), M(0x9b5de5), [0, 0.16, 0], [0.12, 0, 0.15]);
      for (const [y, c] of [[0.06, 0xffd23f], [0.17, 0x3ad6a0], [0.26, 0xff6fae]]) teil(new THREE.TorusGeometry(0.115 - y * 0.32, 0.014, 6, 18), M(c), [Math.sin(0.15) * -y, y, -0.02 + y * 0.1], [Math.PI / 2 + 0.12, 0, 0.15], [1, 1, 1], false);
      teil(new THREE.SphereGeometry(0.045, 10, 8), M(0xffd23f, 0.3), [-0.055, 0.34, 0.04]);
      break;
    }
    case 'brille': {
      g.position.set(0, (box.min.y + box.max.y) / 2 + 0.03, vorne + 0.01);
      g.scale.setScalar(Math.min(1.3, breit));
      const schwarz = M(0x15151c), glas = M(0x2a2a40, 0.15);
      for (const x of [-0.085, 0.085]) teil(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 16), glas, [x, 0, -0.01], [Math.PI / 2, 0, 0]);
      teil(new THREE.BoxGeometry(0.06, 0.02, 0.02), schwarz, [0, 0.015, -0.01]);
      for (const x of [-0.16, 0.16]) teil(new THREE.BoxGeometry(0.015, 0.02, 0.2), schwarz, [x, 0.01, 0.09], [0, 0, 0], [1, 1, 1], false);
      for (const x of [-0.1, 0.07]) teil(new THREE.BoxGeometry(0.025, 0.01, 0.005), M(0xffffff, 0.6), [x, 0.025, -0.022], [0, 0, 0.6], [1, 1, 1], false);
      break;
    }
    case 'zylinder': {
      const sw = M(0x1c1a22);
      teil(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 22), sw, [0, 0, 0]);
      teil(new THREE.CylinderGeometry(0.14, 0.15, 0.3, 22), sw, [0, 0.16, 0]);
      teil(new THREE.CylinderGeometry(0.152, 0.152, 0.05, 22), M(0xd23a3a), [0, 0.05, 0], [0, 0, 0], [1, 1, 1], false);
      g.rotation.z = -0.12;
      break;
    }
    case 'blumen': {
      teil(new THREE.TorusGeometry(0.19, 0.025, 8, 24), M(0x4caf50), [0, 0.01, 0], [Math.PI / 2, 0, 0]);
      const farben = [0xff6fae, 0xffd23f, 0xffffff, 0x9b5de5, 0xff8a3a];
      for (let i = 0; i < 8; i++) {
        const w = i / 8 * Math.PI * 2, x = Math.cos(w) * 0.19, z = Math.sin(w) * 0.19;
        for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; teil(new THREE.SphereGeometry(0.03, 8, 6), M(farben[i % 5]), [x + Math.cos(b) * 0.03, 0.035, z + Math.sin(b) * 0.03], [0, 0, 0], [1, 0.5, 1], false); }
        teil(new THREE.SphereGeometry(0.02, 8, 6), M(0xffc83a), [x, 0.05, z], [0, 0, 0], [1, 1, 1], false);
      }
      break;
    }
    case 'teufel': {
      const rot = M(0xd8202a, 0.25);
      for (const s of [-1, 1]) {
        teil(new THREE.ConeGeometry(0.05, 0.16, 10), rot, [s * 0.12, 0.04, -0.03], [0, 0, -s * 0.35]);
      }
      break;
    }
    case 'krone': {
      const gold = M(0xffc83a, 0.25);
      teil(new THREE.CylinderGeometry(0.17, 0.16, 0.08, 20, 1, true), gold, [0, 0.03, 0]);
      for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; teil(new THREE.ConeGeometry(0.04, 0.1, 6), gold, [Math.cos(w) * 0.16, 0.11, Math.sin(w) * 0.16], [0, 0, 0], [1, 1, 1], false); }
      for (const [w, c] of [[-Math.PI / 2, 0xe8243a], [Math.PI / 6, 0x2a8af0], [Math.PI * 5 / 6, 0x2ad07a]]) teil(new THREE.SphereGeometry(0.028, 10, 8), M(c, 0.4), [Math.cos(w) * 0.172, 0.035, Math.sin(w) * 0.172], [0, 0, 0], [1, 1, 1], false);
      break;
    }
    case 'schein': {
      const ring = teil(new THREE.TorusGeometry(0.17, 0.022, 10, 30), M(0xfff2a0, 1.2), [0, 0.18, 0.02], [Math.PI / 2 - 0.15, 0, 0], [1, 1, 1], false);
      ring.userData.schweben = true;
      break;
    }
    case 'einhorn': {
      g.position.z = Math.max(vorne + 0.12, g.position.z - 0.06);
      teil(new THREE.ConeGeometry(0.05, 0.28, 14), M(0xfff0fa, 0.15), [0, 0.12, -0.02], [-0.35, 0, 0]);
      for (let i = 0; i < 4; i++) teil(new THREE.TorusGeometry(0.04 - i * 0.008, 0.008, 6, 14), M([0xff6fae, 0xffd23f, 0x6ad8ff, 0x9b5de5][i]), [0, 0.03 + i * 0.055, -0.0 - i * 0.02], [Math.PI / 2 - 0.35, 0, 0], [1, 1, 1], false);
      break;
    }
    case 'pizza': {
      const s = new THREE.Shape(); s.moveTo(0, 0.2); s.lineTo(-0.16, -0.14); s.quadraticCurveTo(0, -0.2, 0.16, -0.14); s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
      teil(geo, M(0xffcc4d), [0, 0.02, 0], [-Math.PI / 2, 0, 0.4]);
      teil(new THREE.TorusGeometry(0.15, 0.03, 8, 14, Math.PI * 0.55), M(0xd9893a), [0.05, 0.035, 0.12], [-Math.PI / 2, 0, -1.55 + 0.4], [1, 1, 1], false);
      for (const [x, z] of [[0.02, 0.03], [-0.05, -0.04], [0.06, -0.06], [-0.01, 0.1]]) teil(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 12), M(0xc8322a), [x, 0.058, z], [0, 0, 0], [1, 1, 1], false);
      break;
    }
    case 'kueken': {
      const gelb = M(0xffe04a);
      const k = new THREE.Group(); k.position.y = 0.06; g.add(k);
      const tk = (geo, mat, p, s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); k.add(m); const u = new THREE.Mesh(geo, UMRISS_H); m.add(u); return m; };
      tk(new THREE.SphereGeometry(0.1, 16, 12), gelb, [0, 0, 0], [1, 0.85, 1.1]);
      tk(new THREE.SphereGeometry(0.07, 14, 10), gelb, [0, 0.1, -0.05]);
      tk(new THREE.ConeGeometry(0.02, 0.05, 8), M(0xff8a1a), [0, 0.095, -0.13], [1, 1, 1]).rotation.x = -Math.PI / 2;
      for (const x of [-0.03, 0.03]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M(0x1c1a22)); a.position.set(x, 0.12, -0.11); k.add(a); }
      k.userData.huepf = true;
      break;
    }
    case 'sterne': {
      const st = new THREE.Shape();
      for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.025 : 0.06; i ? st.lineTo(Math.cos(w) * r, -Math.sin(w) * r) : st.moveTo(Math.cos(w) * r, -Math.sin(w) * r); }
      const geo = new THREE.ExtrudeGeometry(st, { depth: 0.015, bevelEnabled: false });
      const kranz = new THREE.Group(); kranz.position.y = 0.1; g.add(kranz);
      for (let i = 0; i < 7; i++) {
        const w = i / 7 * Math.PI * 2, m = new THREE.Mesh(geo, M([0xffe066, 0x9fefff, 0xff9fd8][i % 3], 1));
        m.position.set(Math.cos(w) * 0.19, Math.sin(i * 2) * 0.02, Math.sin(w) * 0.19); m.rotation.y = -w + Math.PI / 2; kranz.add(m);
      }
      kranz.userData.drehen = true;
      break;
    }
  }
  f.hut = g;
}
// kleine Hut-Animationen (Heiligenschein schwebt, Küken hüpft, Sterne drehen)
export function hutAnimieren(f, t) {
  if (!f.hut) return;
  f.hut.traverse(o => {
    if (o.userData.schweben) o.position.y = 0.18 + Math.sin(t * 3) * 0.02;
    if (o.userData.huepf) { o.position.y = 0.06 + Math.abs(Math.sin(t * 5)) * 0.04; o.rotation.y = Math.sin(t * 2) * 0.5; }
    if (o.userData.drehen) o.rotation.y = t * 1.2;
  });
}

const umrissCache = {};
function leuchtUmriss(rgb) {
  const k = rgb.join(',');
  if (!umrissCache[k]) umrissCache[k] = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'void main(){ vec3 p = position + normal * 0.02; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `void main(){ gl_FragColor = vec4(${rgb.map(x => x.toFixed(2)).join(', ')}, 1.0); }`,
  });
  return umrissCache[k];
}
// Fertiger Look für einen Helden: Figur bauen + Skin + Hut
export function figurMitLook(id, teamFarbe, look) {
  const f = baueFigur(id, teamFarbe);
  lookAnwenden(f, look, teamFarbe);
  return f;
}
export function lookAnwenden(f, look, teamFarbe) {
  if (!look) return;
  const behalten = new Set();
  for (const a of f.augen || []) behalten.add(a.material);
  skinAnwenden(f.gruppe, look[0], teamFarbe, behalten);
  // leuchtender Umriss bei Neon, Lava und Schatten
  const P = PALETTEN[look[0]];
  if (P && P.rand && f.umrisse) {
    const um = leuchtUmriss(P.rand);
    for (const u of f.umrisse) u.material = um;
  }
  hutAufsetzen(f, look[1]);
}
// Mein eigener Look für einen Helden: [skin, hut]
export function meinLook(id) {
  const h = holeProfil().helden[id];
  return h ? [h.skin || 'standard', h.hut || 'keiner'] : ['standard', 'keiner'];
}
// Alle meine Looks (nur die, die nicht Standard sind) – klein genug fürs Online-Spiel
export function meineLooks() {
  const aus = {};
  for (const [id, h] of Object.entries(holeProfil().helden)) if ((h.skin && h.skin !== 'standard') || (h.hut && h.hut !== 'keiner')) aus[id] = [h.skin || 'standard', h.hut || 'keiner'];
  return aus;
}
// Looks von anderen prüfen (aus dem Netz kann alles kommen)
export function looksPruefen(x) {
  const aus = {};
  if (!x || typeof x !== 'object') return aus;
  for (const [id, l] of Object.entries(x)) {
    if (!D.HELDEN[id] || !Array.isArray(l)) continue;
    aus[id] = [SKINS.some(s => s.id === l[0]) ? l[0] : 'standard', HUETE.some(h => h.id === l[1]) ? l[1] : 'keiner'];
  }
  return aus;
}
// Bots sehen manchmal auch schick aus
export function botLooks(held) {
  const aus = {};
  const s = Math.random() < 0.4 ? SKINS[1 + Math.floor(Math.random() * (SKINS.length - 1))].id : 'standard';
  const h = Math.random() < 0.3 ? HUETE[1 + Math.floor(Math.random() * (HUETE.length - 1))].id : 'keiner';
  if (s !== 'standard' || h !== 'keiner') aus[held] = [s, h];
  return aus;
}

// =====================================================================
//  💃 SIEGER-POSEN
// =====================================================================
export const POSEN = [
  { id: 'jubeln', name: 'Jubeln', sym: '🙌', lv: 1 },
  { id: 'winken', name: 'Winken', sym: '👋', lv: 2 },
  { id: 'muckis', name: 'Muckis', sym: '💪', lv: 4 },
  { id: 'tanzen', name: 'Tanzen', sym: '🕺', lv: 5 },
  { id: 'verbeugen', name: 'Verbeugen', sym: '🙇', lv: 7 },
  { id: 'faust', name: 'Siegerfaust', sym: '✊', lv: 8 },
  { id: 'hampel', name: 'Hampelmann', sym: '🤸', lv: 10 },
  { id: 'pirouette', name: 'Pirouette', sym: '🌀', lv: 13 },
  { id: 'kopfstand', name: 'Kopfstand', sym: '🙃', lv: 16 },
  { id: 'schlafen', name: 'Nickerchen', sym: '😴', lv: 18 },
];
export function poseAnwenden(f, pose, t) {
  const { koerper, armL, armR, ellL, ellR, beinL, beinR, knieL, knieR, kopf } = f;
  for (const o of [koerper, armL, armR, ellL, ellR, beinL, beinR, knieL, knieR, kopf]) if (o) o.rotation.set(0, 0, 0);
  koerper.position.set(0, 0, 0);
  const S = Math.sin;
  switch (pose) {
    case 'jubeln': {
      const h = Math.abs(S(t * 6));
      koerper.position.y = h * 0.25;
      armL.rotation.z = -2.6 - S(t * 6) * 0.2; armR.rotation.z = 2.6 + S(t * 6) * 0.2;
      knieL.rotation.x = knieR.rotation.x = (1 - h) * 0.5; beinL.rotation.x = beinR.rotation.x = -(1 - h) * 0.25;
      kopf.rotation.x = -0.2;
      break;
    }
    case 'winken':
      armR.rotation.z = 2.5; ellR.rotation.z = 0.5 + S(t * 9) * 0.5;
      armL.rotation.z = -0.15; kopf.rotation.z = S(t * 2) * 0.1; kopf.rotation.y = 0.15;
      koerper.rotation.z = S(t * 2) * 0.03;
      break;
    case 'muckis': {
      const p = 0.5 + S(t * 4) * 0.5;
      armL.rotation.z = -1.5; armR.rotation.z = 1.5;
      ellL.rotation.z = -1.3 - p * 0.4; ellR.rotation.z = 1.3 + p * 0.4;
      koerper.position.y = p * 0.04; kopf.rotation.x = -0.15; kopf.rotation.y = S(t * 1.5) * 0.3;
      beinL.rotation.z = -0.12; beinR.rotation.z = 0.12;
      break;
    }
    case 'tanzen': {
      const a = S(t * 6);
      koerper.rotation.z = a * 0.12; koerper.position.y = Math.abs(a) * 0.08;
      armL.rotation.z = -1.2 - a * 1.2; armR.rotation.z = 1.2 - a * 1.2;
      ellL.rotation.z = -0.6; ellR.rotation.z = 0.6;
      beinL.rotation.x = a > 0 ? -a * 0.5 : 0; knieL.rotation.x = a > 0 ? a * 0.9 : 0;
      beinR.rotation.x = a < 0 ? a * 0.5 : 0; knieR.rotation.x = a < 0 ? -a * 0.9 : 0;
      kopf.rotation.z = -a * 0.2;
      break;
    }
    case 'verbeugen': {
      const b = Math.max(0, S(t * 1.6)) * 0.7;
      koerper.rotation.x = -b * 0.7;
      armR.rotation.x = 0.8; ellR.rotation.x = 0.9; ellR.rotation.z = -0.6;
      armL.rotation.z = -0.9 - b; armL.rotation.x = -0.4;
      kopf.rotation.x = b * 0.4;
      break;
    }
    case 'faust':
      armR.rotation.z = 0.3; armR.rotation.x = Math.PI - 0.2 + S(t * 8) * 0.08;
      armL.rotation.z = -0.7; ellL.rotation.x = 1.6; ellL.rotation.z = 0.5;
      beinL.rotation.z = -0.15; beinR.rotation.z = 0.15;
      kopf.rotation.x = -0.25; koerper.position.y = Math.abs(S(t * 4)) * 0.03;
      break;
    case 'hampel': {
      const a = (S(t * 7) + 1) / 2;
      koerper.position.y = Math.abs(S(t * 7)) * 0.2;
      armL.rotation.z = -0.3 - a * 2.5; armR.rotation.z = 0.3 + a * 2.5;
      beinL.rotation.z = -0.05 - a * 0.35; beinR.rotation.z = 0.05 + a * 0.35;
      break;
    }
    case 'pirouette':
      koerper.rotation.y = t * 5;
      armL.rotation.z = -1.6; armR.rotation.z = 1.6;
      beinL.rotation.x = -0.9; knieL.rotation.x = 1.6;
      koerper.position.y = 0.08;
      break;
    case 'kopfstand':
      koerper.rotation.z = Math.PI; koerper.position.y = 1.92 + Math.abs(S(t * 3)) * 0.04;
      armL.rotation.z = -0.5; armR.rotation.z = 0.5;
      beinL.rotation.z = -0.3 + S(t * 5) * 0.4; beinR.rotation.z = 0.3 - S(t * 5) * 0.4;
      koerper.rotation.y = S(t * 1.5) * 0.25;
      break;
    case 'schlafen':
      koerper.rotation.x = Math.PI / 2; koerper.position.y = 0.3; koerper.position.z = -0.85;
      armL.rotation.z = -0.4; armR.rotation.x = 2.6; ellR.rotation.x = 1.3;
      beinR.rotation.x = 0.3; knieR.rotation.x = -0.5;
      kopf.rotation.y = 0.4; kopf.rotation.x = S(t * 1.5) * 0.05;
      koerper.position.y += S(t * 1.5) * 0.015;
      break;
  }
  hutAnimieren(f, t);
}

// =====================================================================
//  🏆 ERFOLGE
// =====================================================================
export const ERFOLGE = [
  { id: 'spiel1', sym: '🎮', name: 'Los geht\'s!', text: 'Spiele dein erstes Spiel', p: (p) => p.spiele >= 1 },
  { id: 'sieg1', sym: '🏆', name: 'Erster Sieg', text: 'Gewinne ein Spiel', p: (p) => p.siege >= 1 },
  { id: 'sieg10', sym: '🏅', name: 'Siegertyp', text: 'Gewinne 10 Spiele', p: (p) => p.siege >= 10 },
  { id: 'sieg50', sym: '🥇', name: 'Champion', text: 'Gewinne 50 Spiele', p: (p) => p.siege >= 50 },
  { id: 'elim1', sym: '🎯', name: 'Erwischt!', text: 'Schalte einen Gegner aus', p: (p, m) => p.elims >= 1 || (m && m.elims >= 1) },
  { id: 'elim100', sym: '💯', name: 'Hundert', text: '100 Ausschaltungen insgesamt', p: (p) => p.elims >= 100 },
  { id: 'elim500', sym: '🔥', name: 'Heldenhaft', text: '500 Ausschaltungen insgesamt', p: (p) => p.elims >= 500 },
  { id: 'serie3', sym: '⚡', name: 'Dreierpack', text: '3 Ausschaltungen ohne auszuscheiden', p: (p, m) => m && m.serie >= 3 },
  { id: 'serie5', sym: '🌪️', name: 'Unaufhaltsam', text: '5 Ausschaltungen ohne auszuscheiden', p: (p, m) => m && m.serie >= 5 },
  { id: 'serie10', sym: '🦸', name: 'Legende', text: '10 Ausschaltungen ohne auszuscheiden', p: (p, m) => m && m.serie >= 10 },
  { id: 'spiel10', sym: '🎯', name: 'Treffsicher', text: '10 Ausschaltungen in einem Spiel', p: (p, m) => m && m.elims >= 10 },
  { id: 'heiler', sym: '💚', name: 'Heilmeister', text: '5000 Heilung in einem Spiel', p: (p, m) => m && m.heilung >= 5000 },
  { id: 'schaden', sym: '💥', name: 'Zerstörer', text: '8000 Schaden in einem Spiel', p: (p, m) => m && m.schaden >= 8000 },
  { id: 'unberuehrt', sym: '😇', name: 'Unberührt', text: 'Gewinne ohne einmal auszuscheiden', p: (p, m) => m && m.ende && m.gewonnen && m.tode === 0 },
  { id: 'ulti5', sym: '🌟', name: 'Ulti-Fan', text: '5 Ultis in einem Spiel', p: (p, m) => m && m.ultis >= 5 },
  { id: 'helden5', sym: '🎭', name: 'Abwechslung', text: 'Spiele 5 verschiedene Helden', p: (p) => gespielt(p) >= 5 },
  { id: 'helden15', sym: '🎪', name: 'Heldensammler', text: 'Spiele 15 verschiedene Helden', p: (p) => gespielt(p) >= 15 },
  { id: 'heldenAlle', sym: '👑', name: 'Alle Helden!', text: 'Spiele jeden Helden einmal', p: (p) => gespielt(p) >= Object.keys(D.HELDEN).length },
  { id: 'karten', sym: '🗺️', name: 'Weltreisender', text: 'Spiele auf jeder Karte', p: (p) => D.KARTEN.every(k => p.karten[k.name]) },
  { id: 'modi', sym: '🎲', name: 'Allrounder', text: 'Spiele jeden Spielmodus', p: (p) => Object.keys(D.MODI).every(k => p.modi[k]) },
  { id: 'rollen', sym: '🛡️', name: 'Teamplayer', text: 'Gewinne als Tank, Schaden und Unterstützung', p: (p) => ['Tank', 'Schaden', 'Unterstützung'].every(r => p.rollenSiege[r]) },
  { id: 'schwer', sym: '😈', name: 'Mutig', text: 'Gewinne gegen schwere Bots', p: (p) => p.schwerSiege >= 1 },
  { id: 'online', sym: '🌐', name: 'Freundschaft', text: 'Spiele online mit Freunden', p: (p) => p.online >= 1 },
  { id: 'level10', sym: '⭐', name: 'Aufsteiger', text: 'Erreiche Spieler-Level 10', p: (p) => spielerLevel(p.xp).lv >= 10 },
  { id: 'level20', sym: '🌠', name: 'Superstar', text: 'Erreiche Spieler-Level 20', p: (p) => spielerLevel(p.xp).lv >= 20 },
  { id: 'stufe5', sym: '🎨', name: 'Lieblingsheld', text: 'Bringe einen Helden auf Stufe 5', p: (p) => besteStufe(p) >= 5 },
  { id: 'stufe10', sym: '🥇', name: 'Meister', text: 'Bringe einen Helden auf Stufe 10 (Gold!)', p: (p) => besteStufe(p) >= 10 },
];
const ERFOLG_XP = 150;
function gespielt(p) { return Object.values(p.helden).filter(h => h.zeit > 20).length; }
function besteStufe(p) { return Math.max(1, ...Object.values(p.helden).map(h => heldenStufe(h.xp).lv)); }
function erfolgePruefen(m) {
  const p = holeProfil(), neu = [];
  for (const e of ERFOLGE) {
    if (p.erfolge[e.id]) continue;
    let ok = false; try { ok = e.p(p, m); } catch (x) { ok = false; }
    if (ok) { p.erfolge[e.id] = Date.now(); p.xp += ERFOLG_XP; neu.push(e); }
  }
  return neu;
}

// =====================================================================
//  WÄHREND DES SPIELS mitzählen
// =====================================================================
let lauf = null;
export function rundeStart(info) {   // info: { held }
  lauf = { zeit: {}, serie: 0, besteSerie: 0, ultis: 0, elims: 0, erfolge: [] };
}
export function rundeTick(dt, held, lebt) {
  if (!lauf || !held) return;
  lauf.zeit[held] = (lauf.zeit[held] || 0) + dt;
}
export function rundeKill() {
  if (!lauf) return;
  lauf.serie++; lauf.elims++; lauf.besteSerie = Math.max(lauf.besteSerie, lauf.serie);
  const neu = erfolgePruefen({ serie: lauf.serie, elims: lauf.elims });
  if (neu.length) { speichern(); for (const e of neu) { erfolgToast(e); lauf.erfolge.push(e); } }
}
export function rundeTod() { if (lauf) lauf.serie = 0; }
export function rundeUlti() { if (lauf) lauf.ultis++; }

function erfolgToast(e) {
  let box = document.getElementById('erfolgToasts');
  if (!box) { box = document.createElement('div'); box.id = 'erfolgToasts'; document.body.appendChild(box); }
  const d = document.createElement('div'); d.className = 'erfolgToast';
  d.innerHTML = `<span class="es">${e.sym}</span><div><small>ERFOLG FREIGESCHALTET!</small><b>${e.name}</b><i>${e.text} · +${ERFOLG_XP} XP</i></div>`;
  box.appendChild(d);
  setTimeout(() => d.classList.add('weg'), 3800);
  setTimeout(() => d.remove(), 4400);
}

// =====================================================================
//  SPIELENDE: XP verteilen, Freischaltungen und Erfolge
// =====================================================================
export function rundeEnde(e) {
  // e: { gewonnen, unentschieden, stats:{elims,tode,schaden,heilung}, held, karte, modus, schwer, online }
  const p = holeProfil();
  if (!lauf) rundeStart();
  const vorher = { lv: spielerLevel(p.xp - lauf.erfolge.length * ERFOLG_XP).lv, stufen: {} };
  const s = e.stats;
  const posten = [
    ['🎮 Spiel beendet', 100],
    e.gewonnen ? ['🏆 Sieg', 150] : e.unentschieden ? ['🤝 Unentschieden', 75] : null,
    s.elims ? [`🎯 ${s.elims} Ausschaltungen`, s.elims * 20] : null,
    s.schaden >= 100 ? [`💥 ${Math.round(s.schaden)} Schaden`, Math.round(s.schaden / 50)] : null,
    s.heilung >= 100 ? [`💚 ${Math.round(s.heilung)} Heilung`, Math.round(s.heilung / 40)] : null,
    lauf.besteSerie >= 3 ? [`⚡ Beste Serie: ${lauf.besteSerie}`, lauf.besteSerie * 10] : null,
  ].filter(Boolean);
  const summe = posten.reduce((a, b) => a + b[1], 0);
  // Statistik
  p.spiele++; if (e.gewonnen) p.siege++;
  p.elims += s.elims; p.tode += s.tode; p.schaden += Math.round(s.schaden); p.heilung += Math.round(s.heilung);
  p.besteSerie = Math.max(p.besteSerie, lauf.besteSerie);
  p.karten[e.karte] = 1; p.modi[e.modus] = 1;
  if (e.gewonnen) { const r = D.HELDEN[e.held] && D.HELDEN[e.held].rolle; if (r) p.rollenSiege[r] = 1; if (e.schwer) p.schwerSiege++; }
  if (e.online) p.online++;
  // Helden-XP: aufgeteilt nach Spielzeit
  if (!Object.keys(lauf.zeit).length) lauf.zeit[e.held] = 1;
  const ganz = Object.values(lauf.zeit).reduce((a, b) => a + b, 0) || 1;
  const heldenGewinn = [];
  for (const [id, z] of Object.entries(lauf.zeit)) {
    if (!D.HELDEN[id]) continue;
    const h = heldDaten(id);
    vorher.stufen[id] = heldenStufe(h.xp).lv;
    const plus = Math.round(summe * z / ganz);
    h.xp += plus; h.zeit += z;
    heldenGewinn.push({ id, plus, vorherXp: h.xp - plus });
  }
  const startXp = p.xp - lauf.erfolge.length * ERFOLG_XP;
  p.xp += summe;
  const erfolge = [...lauf.erfolge, ...erfolgePruefen({ ende: true, gewonnen: e.gewonnen, elims: s.elims, tode: s.tode, schaden: s.schaden, heilung: s.heilung, ultis: lauf.ultis, serie: lauf.besteSerie })];
  // Was ist neu freigeschaltet?
  const nachLv = spielerLevel(p.xp).lv, frei = [];
  for (const h of HUETE) if (h.lv > vorher.lv && h.lv <= nachLv) frei.push(`${h.sym} Hut: ${h.name}`);
  for (const x of POSEN) if (x.lv > vorher.lv && x.lv <= nachLv) frei.push(`${x.sym} Pose: ${x.name}`);
  for (const g of heldenGewinn) {
    const nach = heldenStufe(heldDaten(g.id).xp).lv;
    for (const sk of SKINS) if (sk.stufe > vorher.stufen[g.id] && sk.stufe <= nach) frei.push(`${sk.sym} Skin „${sk.name}“ für ${D.HELDEN[g.id].name}`);
  }
  speichern();
  lauf = null;
  return { posten, summe, startXp, endXp: startXp + summe, erfolgXp: erfolge.length * ERFOLG_XP, erfolge, frei, heldenGewinn, levelAuf: nachLv > vorher.lv };
}

// =====================================================================
//  🖼️ 3D-VORSCHAU (eine gemeinsame Bühne für Spind und Siegerbild)
// =====================================================================
let buehne = null;
function holeBuehne() {
  if (buehne) return buehne;
  let r = null;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x667788, 1.6));
  const l = new THREE.DirectionalLight(0xffffff, 1.7); l.position.set(-2, 4, -3); sc.add(l);
  const sockel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.25, 40), new THREE.MeshToonMaterial({ color: 0x2c3350 }));
  sockel.position.y = -0.125; sc.add(sockel);
  const rand = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.04, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffb13b }));
  rand.rotation.x = Math.PI / 2; sc.add(rand);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  const konfetti = new THREE.Group(); sc.add(konfetti);
  const farben = [0xffb13b, 0x3aa0ff, 0xff6fae, 0x3ad6a0, 0xffe066, 0x9b5de5];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.04), new THREE.MeshBasicMaterial({ color: farben[i % farben.length], side: THREE.DoubleSide }));
    m.userData = { x: (Math.random() - 0.5) * 4, z: (Math.random() - 0.5) * 3, v: 0.5 + Math.random(), s: Math.random() * 10, w: Math.random() * 6 };
    konfetti.add(m);
  }
  buehne = { r, sc, cam, figur: null, held: null, pose: 'jubeln', t: 0, laeuft: false, ziel: null, konfetti, dreh: 0, ziehen: null };
  r.domElement.className = 'buehne';
  r.domElement.addEventListener('pointerdown', ev => { buehne.ziehen = ev.clientX; });
  window.addEventListener('pointerup', () => { buehne.ziehen = null; });
  window.addEventListener('pointermove', ev => { if (buehne.ziehen !== null) { buehne.dreh += (ev.clientX - buehne.ziehen) * 0.012; buehne.ziehen = ev.clientX; } });
  return buehne;
}
function buehneZeigen(container, w, h, held, look, pose, mitKonfetti) {
  const b = holeBuehne();
  if (!b) return;
  if (b.r.domElement.parentNode !== container) container.appendChild(b.r.domElement);
  b.r.setSize(w, h); b.cam.aspect = w / h; b.cam.updateProjectionMatrix();
  if (b.figur) { b.sc.remove(b.figur.gruppe); b.figur = null; }
  const f = figurMitLook(held, D.TEAMFARBE.blau, look);
  if (f.extra.ring) f.extra.ring.visible = false;
  const s = D.HELDEN[held].skala;
  f.gruppe.scale.setScalar(s);
  b.sc.add(f.gruppe);
  b.figur = f; b.held = held; b.pose = pose; b.konfetti.visible = !!mitKonfetti;
  b.cam.position.set(0, 1.25 * s + 0.2, -4.3 * s - 0.6); b.cam.lookAt(0, 0.9 * s, 0);
  b.ziel = container;
  if (!b.laeuft) { b.laeuft = true; b.letzt = performance.now(); requestAnimationFrame(buehneSchleife); }
}
function buehneSchleife(jetzt) {
  const b = buehne;
  if (!b || !b.ziel || !document.body.contains(b.r.domElement) || b.r.domElement.offsetParent === null) { if (b) b.laeuft = false; return; }
  const dt = Math.min(0.05, (jetzt - b.letzt) / 1000); b.letzt = jetzt; b.t += dt;
  if (b.figur) {
    poseAnwenden(b.figur, b.pose, b.t);
    if (b.ziehen === null) b.dreh += dt * 0.35;
    b.figur.gruppe.rotation.y = b.dreh;
  }
  if (b.konfetti.visible) for (const m of b.konfetti.children) {
    const u = m.userData; u.s += dt * u.v;
    m.position.set(u.x + Math.sin(u.s * 2) * 0.2, 3.2 - (u.s % 4), u.z); m.rotation.set(u.s * u.w, u.s * 2, 0);
  }
  b.r.render(b.sc, b.cam);
  requestAnimationFrame(buehneSchleife);
}

// =====================================================================
//  🎁 SPIND (Menü für Skins, Hüte, Posen, Erfolge)
// =====================================================================
let spindHeld = null, spindTab = 'skins', spindZu = null;
export function spindOeffnen(beimSchliessen, startHeld) {
  spindZu = beimSchliessen;
  spindHeld = startHeld || spindHeld || Object.keys(D.HELDEN)[0];
  document.getElementById('spind').classList.remove('versteckt');
  spindZeichnen();
}
function spindSchliessen() {
  document.getElementById('spind').classList.add('versteckt');
  if (spindZu) spindZu();
}
function balken(rest, brauch) { return `<div class="xpBalken"><div style="width:${Math.min(100, rest / brauch * 100)}%"></div></div>`; }
export function profilKurz() {
  const p = holeProfil(), l = spielerLevel(p.xp);
  return `<span class="lvAbz">⭐ ${l.lv}</span> Level ${l.lv} · ${l.rest}/${l.brauch} XP`;
}
function spindZeichnen() {
  const p = holeProfil(), l = spielerLevel(p.xp);
  const hd = heldDaten(spindHeld), st = heldenStufe(hd.xp), H = D.HELDEN[spindHeld];
  const el = document.getElementById('spind');
  const anzahlE = Object.keys(p.erfolge).length;
  const tab = (id, t) => `<button class="tab ${spindTab === id ? 'an' : ''}" data-tab="${id}">${t}</button>`;
  let inhalt = '';
  if (spindTab === 'skins') {
    inhalt = `<p class="hinweis">Skins schaltest du frei, wenn du <b>${H.name}</b> spielst (Helden-Stufe).</p><div class="wahlGitter">` +
      SKINS.map(s => { const frei = st.lv >= s.stufe; return `<button class="wahl ${hd.skin === s.id ? 'an' : ''} ${frei ? '' : 'zu'}" data-skin="${s.id}" ${frei ? '' : 'disabled'}><span>${frei ? s.sym : '🔒'}</span>${s.name}<small>${frei ? (hd.skin === s.id ? 'ausgewählt' : 'frei') : 'Stufe ' + s.stufe}</small></button>`; }).join('') + '</div>';
  } else if (spindTab === 'huete') {
    inhalt = `<p class="hinweis">Hüte schaltest du mit deinem <b>Spieler-Level</b> frei – sie passen auf alle Helden.</p><div class="wahlGitter">` +
      HUETE.map(s => { const frei = l.lv >= s.lv; return `<button class="wahl ${hd.hut === s.id ? 'an' : ''} ${frei ? '' : 'zu'}" data-hut="${s.id}" ${frei ? '' : 'disabled'}><span>${frei ? s.sym : '🔒'}</span>${s.name}<small>${frei ? (hd.hut === s.id ? 'ausgewählt' : 'frei') : 'Level ' + s.lv}</small></button>`; }).join('') + '</div>';
  } else if (spindTab === 'posen') {
    inhalt = `<p class="hinweis">Die Sieger-Pose zeigt dein Held am Ende vom Spiel.</p><div class="wahlGitter">` +
      POSEN.map(s => { const frei = l.lv >= s.lv; return `<button class="wahl ${hd.pose === s.id ? 'an' : ''} ${frei ? '' : 'zu'}" data-pose="${s.id}" ${frei ? '' : 'disabled'}><span>${frei ? s.sym : '🔒'}</span>${s.name}<small>${frei ? (hd.pose === s.id ? 'ausgewählt' : 'frei') : 'Level ' + s.lv}</small></button>`; }).join('') + '</div>';
  } else {
    inhalt = `<p class="hinweis">${anzahlE} von ${ERFOLGE.length} Erfolgen geschafft · jeder Erfolg gibt +${ERFOLG_XP} XP</p><div class="erfolgListe">` +
      ERFOLGE.map(e => `<div class="erfolg ${p.erfolge[e.id] ? 'ja' : ''}"><span>${p.erfolge[e.id] ? e.sym : '🔒'}</span><div><b>${e.name}</b><small>${e.text}</small></div></div>`).join('') +
      `</div><p class="hinweis" style="margin-top:12px">📊 ${p.spiele} Spiele · ${p.siege} Siege · ${p.elims} Ausschaltungen · beste Serie ${p.besteSerie} · ${p.heilung} Heilung</p>`;
  }
  el.innerHTML = `
    <div class="spindKopf">
      <h2>🎁 SPIND</h2>
      <div class="profilBox">${profilKurz()}${balken(l.rest, l.brauch)}</div>
    </div>
    <div class="spindInnen">
      <div class="spindLinks">
        <select id="spindHeldWahl">${Object.entries(D.HELDEN).map(([id, h]) => `<option value="${id}" ${id === spindHeld ? 'selected' : ''}>${h.symbol} ${h.name} – Stufe ${heldenStufe(heldDaten(id).xp).lv}</option>`).join('')}</select>
        <div id="spindBild"></div>
        <div class="stufeBox"><b>${H.symbol} ${H.name}</b> · Helden-Stufe ${st.lv}${balken(st.rest, st.brauch)}<small>${st.rest}/${st.brauch} XP bis Stufe ${st.lv + 1}</small></div>
        <small class="hinweis">🖱️ Ziehen zum Drehen</small>
      </div>
      <div class="spindRechts">
        <div class="tabs">${tab('skins', '🎨 Skins')}${tab('huete', '🎩 Hüte')}${tab('posen', '💃 Posen')}${tab('erfolge', `🏆 Erfolge ${anzahlE}/${ERFOLGE.length}`)}</div>
        ${inhalt}
      </div>
    </div>
    <button id="spindFertig">FERTIG</button>`;
  for (const b of el.querySelectorAll('[data-tab]')) b.onclick = () => { spindTab = b.dataset.tab; spindZeichnen(); };
  for (const b of el.querySelectorAll('[data-skin]')) b.onclick = () => { hd.skin = b.dataset.skin; speichern(); spindZeichnen(); };
  for (const b of el.querySelectorAll('[data-hut]')) b.onclick = () => { hd.hut = b.dataset.hut; speichern(); spindZeichnen(); };
  for (const b of el.querySelectorAll('[data-pose]')) b.onclick = () => { hd.pose = b.dataset.pose; speichern(); spindZeichnen(); };
  el.querySelector('#spindHeldWahl').onchange = ev => { spindHeld = ev.target.value; spindZeichnen(); };
  el.querySelector('#spindFertig').onclick = spindSchliessen;
  buehneZeigen(el.querySelector('#spindBild'), 300, 380, spindHeld, meinLook(spindHeld), hd.pose, false);
}

// =====================================================================
//  🏁 BELOHNUNGS-ANZEIGE am Spielende
// =====================================================================
export function belohnungZeigen(box, erg, held, gewonnen) {
  const p = holeProfil(), hd = heldDaten(held);
  const startL = spielerLevel(erg.startXp);
  box.innerHTML = `
    <div class="belLinks"><div id="belBild"></div></div>
    <div class="belRechts">
      <div class="belPosten">${erg.posten.map(([t, x]) => `<div><span>${t}</span><b>+${x} XP</b></div>`).join('')}
        ${erg.erfolgXp ? `<div><span>🏆 Erfolge</span><b>+${erg.erfolgXp} XP</b></div>` : ''}</div>
      <div class="belLevel"><span class="lvAbz" id="belLv">⭐ ${startL.lv}</span><div class="xpBalken gross"><div id="belFuell" style="width:${startL.rest / startL.brauch * 100}%"></div></div><span id="belXp">${startL.rest}/${startL.brauch}</span></div>
      <div id="belAuf" class="belAuf"></div>
      ${erg.heldenGewinn.map(g => { const s = heldenStufe(heldDaten(g.id).xp); return `<div class="belHeld">${D.HELDEN[g.id].symbol} ${D.HELDEN[g.id].name}: <b>Stufe ${s.lv}</b> (+${g.plus} XP)${balken(s.rest, s.brauch)}</div>`; }).join('')}
      ${erg.frei.length ? `<div class="belFrei"><b>🎁 NEU FREIGESCHALTET!</b>${erg.frei.map(f => `<div>${f}</div>`).join('')}<small>Schau im 🎁 Spind vorbei!</small></div>` : ''}
      ${erg.erfolge.length ? `<div class="belErfolge">${erg.erfolge.map(e => `<div><span>${e.sym}</span><b>${e.name}</b> – ${e.text}</div>`).join('')}</div>` : ''}
    </div>`;
  buehneZeigen(box.querySelector('#belBild'), 230, 280, held, meinLook(held), gewonnen ? hd.pose : 'winken', gewonnen);
  // XP-Balken füllt sich langsam (mit Level-Aufstieg)
  const ziel = erg.endXp + erg.erfolgXp;
  let x = erg.startXp, lvAlt = startL.lv;
  const schritt = Math.max(4, (ziel - x) / 90);
  const iv = setInterval(() => {
    if (!document.body.contains(box)) { clearInterval(iv); return; }
    x = Math.min(ziel, x + schritt);
    const L = spielerLevel(x);
    const fu = box.querySelector('#belFuell'); if (!fu) { clearInterval(iv); return; }
    fu.style.width = (L.rest / L.brauch * 100) + '%';
    box.querySelector('#belXp').textContent = `${Math.round(L.rest)}/${L.brauch}`;
    box.querySelector('#belLv').textContent = '⭐ ' + L.lv;
    if (L.lv > lvAlt) { lvAlt = L.lv; const a = box.querySelector('#belAuf'); a.textContent = `🎉 LEVEL ${L.lv}! 🎉`; a.classList.remove('knall'); void a.offsetWidth; a.classList.add('knall'); }
    if (x >= ziel) clearInterval(iv);
  }, 16);
  void p;
}
