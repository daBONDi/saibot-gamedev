// ✂️ Ein Mesh an einer Ebene (Punkt p0, Richtung n) sauber in zwei Stücke schneiden – und die Schnittfläche genau ausfüllen,
// egal welche Form sie hat. So sieht man nie in einen hohlen Plüsch-Körper hinein.
// rel = Matrix vom Mesh in den Raum, in dem p0 und n gelten. Zurück: teile[0] = Seite +n, teile[1] = Seite -n (je eine Liste von Meshes)
import * as THREE from 'three';
export function meshSchnitt(m, rel, p0, n, FUELLUNG) {
  const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
  const nm = new THREE.Matrix3().getNormalMatrix(rel), spiegel = rel.determinant() < 0, tief = p0.dot(n);
  const S = [[[], [], []], [[], [], []]], flaeche = [0, 0], summe = [new THREE.Vector3(), new THREE.Vector3()], zahl = [0, 0], kanten = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  const ecke = i => ({ p: new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(rel), n: nor ? new THREE.Vector3().fromBufferAttribute(nor, i).applyMatrix3(nm).normalize() : null, u: uv ? [uv.getX(i), uv.getY(i)] : null });
  const misch = (x, y, t) => ({ p: x.p.clone().lerp(y.p, t), n: x.n ? x.n.clone().lerp(y.n, t).normalize() : null, u: x.u ? [x.u[0] + (y.u[0] - x.u[0]) * t, x.u[1] + (y.u[1] - x.u[1]) * t] : null });
  const dreieck = (s, x, y, z) => {
    for (const e of [x, y, z]) { S[s][0].push(e.p.x, e.p.y, e.p.z); if (e.n) S[s][1].push(e.n.x, e.n.y, e.n.z); if (e.u) S[s][2].push(e.u[0], e.u[1]); summe[s].add(e.p); zahl[s]++; }
    flaeche[s] += a.subVectors(y.p, x.p).cross(b.subVectors(z.p, x.p)).length() / 2;
  };
  for (let i = 0; i + 2 < pos.count; i += 3) {
    const E = spiegel ? [ecke(i), ecke(i + 2), ecke(i + 1)] : [ecke(i), ecke(i + 1), ecke(i + 2)];
    const D = E.map(e => { const d = e.p.dot(n) - tief; return Math.abs(d) < 1e-6 ? 1e-6 : d; });   // nie genau AUF der Ebene
    if (D[0] > 0 && D[1] > 0 && D[2] > 0) { dreieck(0, ...E); continue; }
    if (D[0] < 0 && D[1] < 0 && D[2] < 0) { dreieck(1, ...E); continue; }
    const poly = [[], []], k2 = [];
    for (let k = 0; k < 3; k++) {
      const l = (k + 1) % 3; poly[D[k] > 0 ? 0 : 1].push(E[k]);
      if ((D[k] > 0) !== (D[l] > 0)) { const x = D[k] > 0 ? misch(E[k], E[l], D[k] / (D[k] - D[l])) : misch(E[l], E[k], D[l] / (D[l] - D[k])); poly[0].push(x); poly[1].push(x); k2.push(x.p); }
    }
    poly.forEach((pl, s) => { for (let k = 1; k + 1 < pl.length; k++) dreieck(s, pl[0], pl[k], pl[k + 1]); });
    if (k2.length === 2 && k2[0].distanceToSquared(k2[1]) > 1e-12) kanten.push(k2);
  }
  // Alte Schnittflächen gehören mit zum Körper: auch sie werden geschnitten, sonst wäre der Umriss beim zweiten Schnitt offen
  const altD = m.geometry.userData.deckel || [], restD = [[], []];
  for (let i = 0; i < altD.length; i += 3) {
    const E = [altD[i], altD[i + 1], altD[i + 2]].map(p => p.clone().applyMatrix4(rel)), D = E.map(p => { const d = p.dot(n) - tief; return Math.abs(d) < 1e-6 ? 1e-6 : d; }), poly = [[], []], k2 = [];
    for (let k = 0; k < 3; k++) {
      const l = (k + 1) % 3; poly[D[k] > 0 ? 0 : 1].push(E[k]);
      if ((D[k] > 0) !== (D[l] > 0)) { const x = D[k] > 0 ? E[k].clone().lerp(E[l], D[k] / (D[k] - D[l])) : E[l].clone().lerp(E[k], D[l] / (D[l] - D[k])); poly[0].push(x); poly[1].push(x); k2.push(x); }
    }
    poly.forEach((pl, s) => { for (let k = 1; k + 1 < pl.length; k++) restD[s].push(pl[0], pl[k], pl[k + 1]); });
    if (k2.length === 2 && k2[0].distanceToSquared(k2[1]) > 1e-12) kanten.push(k2);
  }
  // Schnittkanten zu Ringen verbinden und jeden Ring mit Dreiecken füllen
  const key = p => Math.round(p.x * 5000) + '|' + Math.round(p.y * 5000) + '|' + Math.round(p.z * 5000), an = new Map(), weg = new Set();
  kanten.forEach((k, i) => { for (const p of k) { const s = key(p); if (!an.has(s)) an.set(s, []); an.get(s).push(i); } });
  const deckel = [];
  const lauf = (p, ring, vorne) => { for (;;) { let i = (an.get(key(p)) || []).find(j => !weg.has(j));
    if (i === undefined) { let nah = 1e-6; kanten.forEach((k, j) => { if (!weg.has(j)) for (const q of k) { const d = q.distanceToSquared(p); if (d < nah) { nah = d; i = j; } } }); }   // Rundungsfehler überbrücken
    if (i === undefined) return; weg.add(i); p = kanten[i][0].distanceToSquared(p) < kanten[i][1].distanceToSquared(p) ? kanten[i][1] : kanten[i][0]; if (vorne) ring.unshift(p); else ring.push(p); } };
  kanten.forEach((k, i) => {
    if (weg.has(i)) return; weg.add(i);
    const ring = [k[0], k[1]]; lauf(k[1], ring, false); lauf(k[0], ring, true);
    if (ring.length < 3) return;
    const c = new THREE.Vector3(); for (const p of ring) c.add(p); c.divideScalar(ring.length);
    for (let j = 0; j < ring.length; j++) { const p = ring[j], q = ring[(j + 1) % ring.length]; if (a.subVectors(p, c).cross(b.subVectors(q, c)).lengthSq() > 1e-14) deckel.push(c, p, q); }
  });
  const teile = [[], []];
  S.forEach((x, s) => {
    if (!x[0].length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(x[0], 3));
    if (x[1].length) g.setAttribute('normal', new THREE.Float32BufferAttribute(x[1], 3)); else g.computeVertexNormals();
    if (x[2].length) g.setAttribute('uv', new THREE.Float32BufferAttribute(x[2], 2));
    if (m.material !== FUELLUNG) g.userData.deckel = [...restD[s], ...deckel];
    const k = new THREE.Mesh(g, m.material); k.castShadow = true; k.renderOrder = m.renderOrder; teile[s].push(k);
    if (deckel.length && m.material !== FUELLUNG) {
      const sg = s ? 1 : -1, d = new THREE.BufferGeometry(), P = [], N = [];   // schaut vom Stück weg
      for (let j = 0; j < deckel.length; j += 3) {
        const t = [deckel[j], deckel[j + 1], deckel[j + 2]]; if (a.subVectors(t[1], t[0]).cross(b.subVectors(t[2], t[0])).dot(n) * sg < 0) t.reverse();
        for (const p of t) { P.push(p.x, p.y, p.z); N.push(n.x * sg, n.y * sg, n.z * sg); }
      }
      d.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); d.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      teile[s].push(new THREE.Mesh(d, FUELLUNG));
    }
  });
  return { teile, flaeche, summe, zahl, rand: kanten.flat() };
}
