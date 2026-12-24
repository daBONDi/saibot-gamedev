// 🎬 Animationen für alle Affen und Monster: Ellbogen, Körper-Schwung, Hände, Kopf, Schwanz, Waffen.
// Hier wird nur das AUSSEHEN bewegt – Treffer, Fangen und Klettern rechnet weiter spiel.js.
import * as THREE from 'three';
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const weich = q => { q = klemm(q, 0, 1); return q * q * (3 - 2 * q); };
const winkel = w => Math.atan2(Math.sin(w), Math.cos(w));
const OBEN = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion();
// Feder: schwingt ein bisschen nach (o = Objekt, k = Name, ziel, härte, dämpfung)
function feder(o, k, ziel, haerte, daempf, dt) {
  const vk = k + 'V'; o[k] = o[k] || 0; dt = Math.min(dt, 0.034);
  o[vk] = (o[vk] || 0) + ((ziel - o[k]) * haerte - (o[vk] || 0) * daempf) * dt;
  return (o[k] += o[vk] * dt);
}
// 💪 ELLBOGEN: der Arm-Zylinder bekommt Ringe und wird in der Mitte geknickt. pol = Richtung vom Ellbogen (gleicher Raum wie der Arm)
const RINGE = 9, ECKEN = 10, vorlagen = new Map();
export function biegen(arm, l, maxL, pol, wieviel = 1) {
  const u = arm.userData;
  if (!u.bGeo) {
    const p = arm.geometry && arm.geometry.parameters; if (!p || p.radiusTop === undefined || p.height !== 1) { u.bGeo = 'nein'; return 0; }
    const key = p.radiusTop + '|' + p.radiusBottom;
    if (!vorlagen.has(key)) {
      const g = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, 1, ECKEN, RINGE - 1); g.translate(0, 0.5, 0);
      const a = g.attributes.position;   // Muskeln: Ober- und Unterarm leicht dicker, Ellbogen schmaler
      for (let i = 0; i < a.count; i++) { const y = a.getY(i), d = 0.95 + 0.16 * Math.abs(Math.sin(y * Math.PI * 2)); a.setX(i, a.getX(i) * d); a.setZ(i, a.getZ(i) * d); }
      vorlagen.set(key, g);
    }
    const v = vorlagen.get(key), g = new THREE.BufferGeometry();
    g.setIndex(v.index); g.setAttribute('uv', v.attributes.uv); g.setAttribute('normal', v.attributes.normal); g.setAttribute('position', v.attributes.position.clone());
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 0.95); g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.6, -0.05, -0.6), new THREE.Vector3(0.6, 1.05, 0.6));
    u.bGeo = g; u.bVor = v; u.bx = u.bz = 9; arm.geometry = g;
  }
  if (arm.geometry !== u.bGeo) return 0;   // Arm wurde ausgetauscht (z. B. zersägt)
  const b = klemm(Math.sqrt(Math.max(0, maxL * maxL * 0.8 - l * l)) * 0.3, 0, 0.3) * wieviel;
  v3.copy(pol).applyQuaternion(q1.copy(arm.quaternion).invert()); v3.y = 0; if (v3.lengthSq() < 1e-6) v3.set(0, 0, -1); v3.normalize();
  const bx = v3.x * b / arm.scale.x, bz = v3.z * b / arm.scale.z;
  if (Math.abs(bx - u.bx) + Math.abs(bz - u.bz) > 0.004) {
    u.bx = bx; u.bz = bz; const a = u.bGeo.attributes.position, o = u.bVor.attributes.position;
    for (let i = 0; i < a.count; i++) { const y = o.getY(i), f = 1 - Math.pow(Math.abs(2 * y - 1), 1.6); a.setXYZ(i, o.getX(i) + bx * f, y, o.getZ(i) + bz * f); }
    a.needsUpdate = true;
  }
  return b;
}
// ✋ Finger: 0 = offen, 1 = Faust
export function finger(h, g, dt) {
  const u = h.userData; if (!u.affenHand) return;
  u.greif = (u.greif || 0) + (g - (u.greif || 0)) * (1 - Math.exp(-dt * 16));
  for (let i = 1; i < 5 && h.children[i]; i++) h.children[i].rotation.x = 0.1 + u.greif * 1.35 + (i - 2.5) * 0.05 * (1 - u.greif);
  if (h.children[5]) h.children[5].rotation.z = 0.9 - u.greif * 0.7;
}
// 🐒 Bot-Hände beim Hüpfen: aufstützen → abstoßen → nach vorne schwingen → landen (eine Hand etwas früher, wie ein Galopp)
export function hopsHand(e, i, monster, R, ziel, g = 1) {
  const s = i ? 1 : -1, gr = (monster ? 1.25 : 1) * g, A = e.aHop || (e.aHop = { nr: 0, boden: true, stuetz: [null, null] });
  if (e.boden !== A.boden) { A.boden = e.boden; if (e.boden) { A.nr ^= 1; A.stuetz[0] = A.stuetz[1] = null; } else A.dauer = klemm(2 * Math.max(1, e.vel.y) / (A.g || 14), 0.3, 2.2); }
  const lokal = (x, y, z) => { const w = e.ry + Math.PI, c = Math.cos(w), n = Math.sin(w); return ziel.set(e.pos.x + x * c + z * n, e.pos.y + y, e.pos.z - x * n + z * c); };
  const tempo = Math.hypot(e.vel.x, e.vel.z), erste = i === A.nr;
  if (e.boden) {
    if (!A.stuetz[i]) A.stuetz[i] = lokal(s * 0.46 * gr, -R + 0.07 * g, (erste ? 0.62 : 0.4) * gr * Math.min(1, 0.35 + tempo / 5)).clone();
    if (Math.hypot(A.stuetz[i].x - e.pos.x, A.stuetz[i].z - e.pos.z) > 0.85 * gr) A.stuetz[i] = lokal(s * 0.46 * gr, -R + 0.07 * g, 0.35 * gr).clone();
    return ziel.copy(A.stuetz[i]);
  }
  const q = klemm(e.sprungT / (A.dauer || 0.7) - (erste ? 0 : 0.1), 0, 1);
  if (q < 0.16 && A.stuetz[i] && A.stuetz[i].distanceTo(e.pos) < 1.05 * gr) return ziel.copy(A.stuetz[i]);   // noch abdrücken
  const vor = weich((q - 0.16) / 0.6), hoch = Math.sin(klemm((q - 0.12) / 0.8, 0, 1) * Math.PI), kraft = Math.min(1, 0.4 + tempo / 6);
  return lokal(s * (0.42 + hoch * 0.22) * gr, (-0.3 + hoch * 0.55 - weich((q - 0.75) / 0.25) * 0.1) * gr, (-0.62 + vor * 1.3) * kraft * gr);
}
// 🧗 Springt eine Hand zu einem neuen Griff, fliegt sie im Bogen dorthin (statt zu „beamen“)
export function handWeich(e, i, dt, ziel) {
  const H = e.aHand || (e.aHand = [{ alt: null, off: new THREE.Vector3() }, { alt: null, off: new THREE.Vector3() }]), h = H[i], neu = e.haende[i];
  if (!h.alt) h.alt = neu.clone();
  v1.subVectors(h.alt, neu); const d = v1.length();
  if (d > 3) h.off.set(0, 0, 0); else if (d > 0.28) h.off.add(v1);
  if (h.off.length() > 1.6) h.off.setLength(1.6);
  h.alt.copy(neu); h.off.multiplyScalar(Math.exp(-dt * 13));
  const l = h.off.length(); ziel.copy(neu).add(h.off); h.los = l;
  if (l > 0.03) { v1.subVectors(e.pos, neu); v1.y *= 0.3; ziel.addScaledVector(v1.normalize(), Math.min(0.3, l * 0.45)); }   // Bogen weg von der Wand
  return ziel;
}
// 🏃 Körper: neigt sich beim Rennen, legt sich in die Kurve, federt nach, schaukelt beim Klettern
export function koerper(e, m, dt, ruhig, dreh) {
  const A = e.aK || (e.aK = { p: new THREE.Vector3().copy(e.pos), v: new THREE.Vector3(), uhr: Math.random() * 20 });
  v1.subVectors(e.pos, A.p); A.p.copy(e.pos);
  if (v1.length() > 2) v1.set(0, 0, 0);
  if (dt > 0) A.v.lerp(v1.divideScalar(dt), 1 - Math.exp(-dt * 10));
  const s = Math.sin(m.rotation.y), c = Math.cos(m.rotation.y), vor = A.v.x * s + A.v.z * c, seite = A.v.x * c - A.v.z * s;
  let nick = klemm(vor * 0.032, -0.16, 0.26) - klemm(A.v.y * 0.02, -0.12, 0.12), roll = -klemm(seite * 0.035, -0.2, 0.2) + klemm(dreh * 0.22, -0.22, 0.22);
  if (e.klettern) { nick = e.klettern.art === 'wand' ? -0.08 : 0.25; roll = klemm((e.haende[0].y - e.haende[1].y) * 0.3, -0.24, 0.24); }
  if (e.wurfT > 0 || e.geworfenT > 0) { nick = Math.sin(A.uhr * 14) * 0.5; roll = Math.cos(A.uhr * 11) * 0.5; }
  if (e.benommenT > 0) roll += Math.sin(A.uhr * 5) * 0.2;
  if (ruhig) nick = roll = 0;
  A.uhr += dt;
  feder(A, 'n', nick, 95, 12, dt); feder(A, 'r', roll, 95, 12, dt);
  A.n = klemm(A.n, -0.6, 0.6); A.r = klemm(A.r, -0.6, 0.6);
  m.rotation.order = 'YXZ'; m.rotation.x = A.n; m.rotation.z = A.r;
  A.ruhe = 1 - Math.min(1, A.v.length() / 1.5);
  return A;
}
// 🌬️ Atmen: im Stehen ruhig, nach dem Rennen schnell
export function atem(A, dt) { const t = 1 - A.ruhe; A.puste = (A.puste || 0) + (t - (A.puste || 0)) * (1 - Math.exp(-dt * (t > (A.puste || 0) ? 0.8 : 0.3))); A.aUhr = (A.aUhr || 0) + dt * (2 + A.puste * 6); return Math.sin(A.aUhr) * (0.012 + A.puste * 0.014); }
// 👀 Wohin schaut der Kopf? Bots schauen Freunde, Beute oder Verfolger an; alle drehen den Kopf zuerst in die Kurve
export function blick(e, m, A, dt, alle, dreh, sucht) {
  A.bT = (A.bT || 0) - dt;
  if (sucht && A.bT <= 0) {
    A.bT = 0.25 + Math.random() * 0.4; let bw = 1e9; A.wen = null;
    for (const o of alle) { if (o === e || o.zerrupft || o.knast) continue; const d = o.pos.distanceTo(e.pos), w = d - (o.lava !== e.lava ? 7 : 0); if (d < (o.lava !== e.lava ? 14 : 5) && w < bw) { bw = w; A.wen = o; } }
    if (!A.wen) A.leer = Math.random() < 0.35 ? (Math.random() - 0.5) * 1.5 : (A.leer || 0) * 0.4;   // sonst ein bisschen umschauen
  }
  let z = klemm(dreh * 0.8, -0.7, 0.7);
  if (sucht) { if (A.wen) { const w = winkel(Math.atan2(A.wen.pos.x - e.pos.x, A.wen.pos.z - e.pos.z) - m.rotation.y); z = Math.abs(w) < 2.6 ? klemm(w, -1.05, 1.05) : 0; } else z += (A.leer || 0) * A.ruhe; }
  return feder(A, 'k', z, 110, 17, dt);
}
// 🐒 Schwanz: schwingt nach, wenn man sich dreht; hoch beim Fallen, wedelt im Stehen
export function schwanz(s, A, dreh, dt) {
  const t = A.uhr, sp = 1 - A.ruhe;
  s.rotation.y = feder(A, 'sy', klemm(-dreh * 0.9, -0.9, 0.9), 45, 5, dt) + Math.sin(t * (2.4 + sp * 6)) * (0.2 + sp * 0.12);
  s.rotation.x = feder(A, 'sx', klemm(-A.v.y * 0.06, -0.45, 0.6) + sp * 0.12, 60, 6, dt) + Math.sin(t * 1.3) * 0.06;
  s.rotation.z = Math.sin(t * 1.7) * 0.12;
}
// 🪓 Schlag-Kurve: ausholen → blitzschnell zuschlagen → kurz stecken → zurückfedern
export function schlag(schwungT, dauer = 0.35) {
  if (!(schwungT > 0)) return 0;
  const q = klemm(1 - schwungT / dauer, 0, 1);
  if (q < 0.18) return -0.3 * Math.sin(q / 0.18 * Math.PI / 2);
  if (q < 0.4) { const k = (q - 0.18) / 0.22; return -0.3 + 1.42 * (1 - (1 - k) * (1 - k)); }
  if (q < 0.55) return 1.12 - (q - 0.4) / 0.15 * 0.12;
  return 1 - weich((q - 0.55) / 0.45);
}
// Schlag-Arm für andere sichtbar: Arm hoch nach hinten, dann nach vorne unten
export function schlagArm(p, maxL, seite, ziel) { if (p < 0) v2.set(seite * 0.6, 0.8, -0.25).multiplyScalar(maxL * 0.7); else v2.set(seite * 0.12, 0.1, 0.95).multiplyScalar(maxL * 0.85); return ziel.lerp(v2, klemm(p < 0 ? -p / 0.3 : p, 0, 1)); }
// 🧍 Pose fürs Menü und die Lobby-Galerie: atmen, Gewicht verlagern, Waffe herzeigen
export function pose(m, t, armSetzen) {
  const u = m.userData; if (!u.schulter || !u.arme) return;
  const L = Math.min(1.25, (u.maxArm || 1.1) * 0.75), zeig = Math.pow(Math.max(0, Math.sin(t * 0.7)), 3);
  m.rotation.z = Math.sin(t * 1.1) * 0.035;
  v1.set(-0.55 + Math.sin(t * 1.3) * 0.05, -0.15 + Math.sin(t * 1.9) * 0.06, 0.45 + Math.cos(t * 1.1) * 0.08).multiplyScalar(L); armSetzen(u.arme[0], u.haende[0], u.schulter[0], v1, u.maxArm || 1.1);
  v1.set(0.5 + zeig * 0.1, 0.05 + Math.sin(t * 1.9 + 1) * 0.06 + zeig * 0.6, 0.6 + Math.sin(t * 1.2) * 0.07).multiplyScalar(L); armSetzen(u.arme[1], u.haende[1], u.schulter[1], v1, u.maxArm || 1.1);
}
// 🙌 Ich-Sicht: Hände kommen beim Umschauen etwas hinterher, wippen beim Laufen, federn beim Landen, und neue Griffe gehen im Bogen
const I = { g: null, n: 0, uhr: 0, vy: 0, h: [{ alt: null, off: new THREE.Vector3() }, { alt: null, off: new THREE.Vector3() }] };
export function ichTakt(e, gier, nick, dt) {
  if (I.g === null) { I.g = gier; I.n = nick; }
  const dg = winkel(gier - I.g), dn = nick - I.n; I.g = gier; I.n = nick; if (dt <= 0) return;
  const v = Math.hypot(e.vel.x, e.vel.z), k = e.boden ? Math.min(1, v / 5) : 0; I.uhr += dt * (2 + k * 9);
  feder(I, 'x', klemm(dg / dt * 0.016, -0.09, 0.09), 130, 15, dt); feder(I, 'y', klemm(-dn / dt * 0.014, -0.07, 0.07) - klemm(e.vel.y * 0.006, -0.05, 0.05), 130, 13, dt);
  if (I.vy < -3 && e.vel.y > -1) I.yV -= Math.min(1.8, -I.vy * 0.16);   // gelandet: Hände federn
  I.vy = e.vel.y; I.k = (I.k || 0) + (k - (I.k || 0)) * (1 - Math.exp(-dt * 8));
}
export function ichRuhe(seite, i, ziel) {   // lockere Hand vor der Kamera
  const p = I.uhr + i * Math.PI, k = I.k || 0;
  return ziel.set(seite * 0.3 + (I.x || 0) + Math.sin(p * 0.5) * 0.008 * (1 - k), -0.33 + (I.y || 0) + Math.sin(p) * (0.01 + k * 0.035), -0.45 - Math.cos(p) * 0.05 * k);
}
export function ichHand(i, wo, kamera, dt, ziel) {
  const h = I.h[i], lok = kamera.worldToLocal(v2.copy(wo));
  if (!h.alt) h.alt = lok.clone();
  v1.subVectors(h.alt, lok); const d = v1.length();
  if (d > 2.5) h.off.set(0, 0, 0); else if (d > 0.16) h.off.add(v1);
  if (h.off.length() > 1.3) h.off.setLength(1.3);
  h.alt.copy(lok); h.off.multiplyScalar(Math.exp(-dt * 19));
  const l = h.off.length(); v2.copy(lok).add(h.off); if (l > 0.02) v2.y += Math.min(0.09, l * 0.16);
  return kamera.localToWorld(ziel.copy(v2));
}
export function ichFinger(h, g, dt) {
  const u = h.userData; u.greif = (u.greif || 0) + (g - (u.greif || 0)) * (1 - Math.exp(-dt * 20));
  for (let f = 1; f < 4; f++) { const fi = u.faust[f]; if (!fi) continue; const s = (f - 2) * (1 - u.greif) * 0.22; fi.rotation.set(Math.PI / 2 - u.greif * 1.25, 0, -s); fi.position.set((f - 2) * (0.045 + (1 - u.greif) * 0.01), -0.02 - u.greif * 0.035, -0.1 + u.greif * 0.02); }
}
