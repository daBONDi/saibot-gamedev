// 🧸 Mit den liegenden Plüsch-Körpern spielen: nehmen, werfen, zerreißen, sägen, bohren, platt hauen, aufspießen …
// Welches Monster was kann, hängt von seiner Waffe ab. Alles ist nur Stoff und Watte.
// Online: jede Aktion ist ein Ereignis { k: 'kp', von, id, a, … } – der Host prüft es und schickt es an alle.
export function koerperSpiel(w) {
  const { THREE, szene, kamera, leichen, affen, WATTE_GEO, WATTE_MAT, SCHNITT_MAT, SFX, rnd, clamp, flocke, inWand, vorwaerts, kraterMesh, kraterGroesse } = w;
  const TEILE_MAX = 60, SPIESS_MAX = 3, SAEGE_ZEIT = 0.6;
  const strahl = new THREE.Raycaster(), VORNE = new THREE.Vector3(0, 0, 1), OBEN = new THREE.Vector3(0, 1, 0);
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion();
  const r3 = v => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
  const zahl3 = (a, max) => Array.isArray(a) && a.length === 3 ? new THREE.Vector3(...a.map(x => clamp(Number(x) || 0, -max, max))) : null;
  const jetzt = () => performance.now() / 1000;
  const alle = function* () { for (const L of leichen) for (const p of L.teile) if (p.id) yield p; };
  const finde = id => { for (const p of alle()) if (p.id === id) return p; return null; };
  const inHand = (von, h) => { for (const p of alle()) if (p.halter && p.halter.von === von && p.halter.h === h && !p.halter.spiess) return p; return null; };
  const amSpiess = (von, h = null) => [...alle()].filter(p => p.halter && p.halter.spiess && p.halter.von === von && (h === null || p.halter.h === h));
  const blick = () => kamera.getWorldDirection(new THREE.Vector3());
  const laut = p => { const i = w.ich(); return i ? clamp(1 - i.pos.distanceTo(p.g.position) / 35, 0.08, 1) : 1; };

  // Welches Stück ist im Fadenkreuz?
  function ziel(weit = 2.9) {
    const dir = blick(), gruppen = [];
    const ich = w.ich();
    for (const p of alle()) if (p.g.visible && !(p.halter && p.halter.spiess && p.halter.von === ich.id) && p.g.position.distanceTo(kamera.position) < weit + 0.8) { p.g.updateMatrixWorld(true); gruppen.push(p.g); }
    if (!gruppen.length) return null;
    strahl.set(kamera.position, dir); strahl.camera = kamera; strahl.far = weit;
    const hit = strahl.intersectObjects(gruppen, true).find(x => x.face && !x.object.isSprite && !x.object.userData.lochTeil);
    if (!hit) return null;
    let p = null;
    for (let o = hit.object; o && !p; o = o.parent) for (const x of alle()) if (x.g === o) { p = x; break; }
    if (!p) return null;
    const inv = p.g.getWorldQuaternion(new THREE.Quaternion()).invert();
    const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if (n.dot(dir) > 0) n.negate();
    return { p, welt: hit.point.clone(), lokal: p.g.worldToLocal(hit.point.clone()), n: n.applyQuaternion(inv), inv, dir };
  }

  // ✂️ Stück an einer Ebene zerschneiden (P, N im Raum des Stücks). p behält die Seite +N, zurück kommt das andere Stück
  function zerteilen(p, P, N) {
    const g = p.g, n = N.clone().normalize();
    g.updateMatrixWorld(true);
    const inv = g.matrixWorld.clone().invert(), nm = new THREE.Matrix3(), rel = new THREE.Matrix4();
    const seiten = [[], []], mitten = [new THREE.Vector3(), new THREE.Vector3()], zahlen = [0, 0], rand = [];
    const meshes = []; g.traverse(m => { if (m.isMesh) meshes.push(m); });
    for (const m of meshes) {
      rel.multiplyMatrices(inv, m.matrixWorld);
      const pos0 = m.geometry.attributes.position;
      if (m.userData.lochTeil || m.geometry === WATTE_GEO || m.material === SCHNITT_MAT || !pos0) {   // Kleinkram: ganz auf eine Seite
        const k = m.clone(); rel.decompose(k.position, k.quaternion, k.scale);
        seiten[v1.copy(k.position).sub(P).dot(n) >= 0 ? 0 : 1].push(k); continue;
      }
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
      nm.getNormalMatrix(rel);
      const S = [[[], [], []], [[], [], []]];
      const dazu = (s, e) => { S[s][0].push(e.p.x, e.p.y, e.p.z); if (e.n) S[s][1].push(e.n.x, e.n.y, e.n.z); if (e.u) S[s][2].push(e.u[0], e.u[1]); mitten[s].add(e.p); zahlen[s]++; };
      const ecke = i => ({ p: new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(rel), n: nor ? new THREE.Vector3().fromBufferAttribute(nor, i).applyMatrix3(nm).normalize() : null, u: uv ? [uv.getX(i), uv.getY(i)] : null });
      const misch = (a, b, t) => ({ p: a.p.clone().lerp(b.p, t), n: a.n ? a.n.clone().lerp(b.n, t).normalize() : null, u: a.u ? [a.u[0] + (b.u[0] - a.u[0]) * t, a.u[1] + (b.u[1] - a.u[1]) * t] : null });
      for (let i = 0; i + 2 < pos.count; i += 3) {
        const E = [ecke(i), ecke(i + 1), ecke(i + 2)], D = E.map(e => v1.copy(e.p).sub(P).dot(n));
        const s = D.every(d => d >= 0) ? 0 : D.every(d => d <= 0) ? 1 : -1;
        if (s >= 0) { for (const e of E) dazu(s, e); continue; }
        const poly = [[], []];
        for (let k = 0; k < 3; k++) {
          const a = E[k], b = E[(k + 1) % 3], da = D[k], db = D[(k + 1) % 3];
          poly[da >= 0 ? 0 : 1].push(a);
          if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const x = misch(a, b, da / (da - db)); poly[0].push(x); poly[1].push(x); rand.push(x.p); }
        }
        poly.forEach((pl, w2) => { for (let k = 1; k + 1 < pl.length; k++) for (const e of [pl[0], pl[k], pl[k + 1]]) dazu(w2, e); });
      }
      S.forEach((x, s) => {
        if (!x[0].length) return;
        const g2 = new THREE.BufferGeometry();
        g2.setAttribute('position', new THREE.Float32BufferAttribute(x[0], 3));
        if (x[1].length) g2.setAttribute('normal', new THREE.Float32BufferAttribute(x[1], 3)); else g2.computeVertexNormals();
        if (x[2].length) g2.setAttribute('uv', new THREE.Float32BufferAttribute(x[2], 2));
        const k = new THREE.Mesh(g2, m.material); k.castShadow = true; k.renderOrder = m.renderOrder; seiten[s].push(k);
      });
    }
    if (zahlen[0] < 30 || zahlen[1] < 30) return null;   // nichts Richtiges getroffen
    const mitte = new THREE.Vector3(); for (const x of rand) mitte.add(x); if (rand.length) mitte.divideScalar(rand.length); else mitte.copy(P);
    const ab = rand.map(x => x.distanceTo(mitte)).sort((a, b) => a - b), r = clamp((ab.length ? ab[Math.floor(ab.length * 0.6)] : 0.08) * 0.92, 0.03, 0.32);
    const neuG = new THREE.Group(); neuG.position.copy(g.position); neuG.quaternion.copy(g.quaternion); neuG.scale.copy(g.scale); szene.add(neuG);
    for (const c of [...g.children]) g.remove(c);
    [g, neuG].forEach((G, s) => {
      const sg = s ? 1 : -1;   // Schnittfläche schaut zur anderen Seite – dort quillt Watte raus
      const d = new THREE.Mesh(new THREE.CircleGeometry(r, 18), SCHNITT_MAT);
      d.position.copy(mitte).addScaledVector(n, sg * 0.004); d.quaternion.setFromUnitVectors(VORNE, v1.copy(n).multiplyScalar(sg)); seiten[s].push(d);
      for (let k = 0; k < 5; k++) { const x = new THREE.Mesh(WATTE_GEO, WATTE_MAT); x.position.copy(mitte).addScaledVector(n, sg * 0.02).add(v1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(r * 0.5)); x.scale.setScalar(r * rnd(0.18, 0.32)); x.userData.lochTeil = true; seiten[s].push(x); }
      const c = mitten[s].divideScalar(zahlen[s]);   // neue Mitte, damit es sich richtig dreht und liegt
      for (const k of seiten[s]) { k.position.sub(c); G.add(k); }
      G.position.add(v1.copy(c).multiply(G.scale).applyQuaternion(G.quaternion)); G.updateMatrixWorld(true);
    });
    const neu = { g: neuG, name: p.name, id: p.id + 'b', lokal: new THREE.Vector3(), v: new THREE.Vector3(), dreh: new THREE.Vector3(rnd(-4, 4), rnd(-2, 2), rnd(-4, 4)), start: new THREE.Vector3(), startQ: new THREE.Quaternion(), t: 0 };
    p.id += 'a'; p.t = 0; p.krater = []; p.stiche = 0;
    leichen.find(L => L.teile.includes(p)).teile.push(neu);
    const viele = [...alle()];   // nicht zu viele Stücke: die ältesten verschwinden
    for (let k = 0; viele.length - k > TEILE_MAX; k++) if (viele[k] !== p && viele[k] !== neu && !viele[k].halter) w.teilWeg(viele[k]);
    return neu;
  }
  const watte = (ort, n) => { for (let k = 0; k < n; k++) flocke(ort, k % 6 === 5); };
  function halten(p, e, h, spiess) {
    p.halter = { von: e.id, h, spiess: !!spiess }; p.t = 0; p.v.set(0, 0, 0);
    p.rel = q1.setFromAxisAngle(OBEN, -e.ry).clone().multiply(p.g.quaternion);
  }

  // ---------- Ereignis anwenden (bei allen Spielern gleich) ----------
  function ereignis(ev) {
    const e = affen.get(ev.von), p = finde(ev.id); if (!e || !p) return;
    const h = ev.h ? 1 : 0, P = zahl3(ev.p, 3), N = zahl3(ev.n, 1), V = zahl3(ev.v, 18) || new THREE.Vector3(), l = laut(p);
    if (p.halter && p.halter.von !== ev.von) return;   // hat gerade ein anderer
    if (!p.halter) {   // Lage angleichen (die Stücke fallen bei jedem ein bisschen anders)
      const o = zahl3(ev.o, 500); if (o && o.distanceTo(e.pos) < 8) p.g.position.copy(o);
      if (Array.isArray(ev.r) && ev.r.length === 4) { q1.set(...ev.r.map(x => Number(x) || 0)); if (q1.length() > 0.5) p.g.quaternion.copy(q1.normalize()); }
    }
    if (ev.s) e.schwungT = 0.35;
    if (ev.a === 'nimm') {
      if (p.halter) return;
      if (ev.d ? amSpiess(e.id, h).length >= SPIESS_MAX : inHand(e.id, h)) return;
      halten(p, e, h, ev.d);
      if (ev.d) { SFX.zinkenTreffer(l); watte(p.g.position, 6); e.stichHand = h; e.schwungT = 0.35; } else SFX.tap('holz', 1.2);
    } else if (ev.a === 'los') {
      if (!p.halter) return;
      p.halter = null; p.t = 0; p.v.copy(V); p.dreh.set(rnd(-5, 5), rnd(-3, 3), rnd(-5, 5));
    } else if (ev.a === 'schnitt') {
      if (!P || !N || N.lengthSq() < 0.1) return;
      const wo = p.g.localToWorld(P.clone()), neu = zerteilen(p, P, N);
      watte(wo, neu ? 16 : 5);
      if (!neu) { if (!p.halter) { p.v.copy(V); p.t = 0; } SFX.hieb(); return; }
      const weg = N.clone().normalize().applyQuaternion(p.g.quaternion).multiplyScalar(1.5);
      neu.v.copy(V).sub(weg); neu.v.y += 1.6;
      if (!p.halter) { p.v.copy(V).multiplyScalar(0.5).add(weg); p.v.y += 1.2; p.dreh.set(rnd(-3, 3), rnd(-2, 2), rnd(-3, 3)); }
      if (ev.d && !inHand(e.id, h)) halten(neu, e, h, false);   // ✊ zerrissen: die andere Hälfte bleibt in der anderen Hand
      SFX.reissen(l);
    } else if (ev.a === 'loch') {
      if (!P || !N || N.lengthSq() < 0.1) return;
      p.krater ||= [];
      const alt = p.krater.find(k => k.o.distanceTo(P) < 0.05 + 0.04 * k.gr);
      if (alt) { alt.gr = Math.min(3.2, alt.gr + 0.14); for (const m of alt.m || []) kraterGroesse(m, alt.gr); }
      else if (p.krater.length < 25) { const k = { teil: p.name, p: r3(P), n: r3(N), gr: ev.d ? 1.3 : 0.7, o: P.clone() }; p.krater.push(k); p.g.add(kraterMesh(k)); }
      watte(p.g.localToWorld(P.clone()), ev.d ? 6 : 1);
      if (!p.halter) { p.v.copy(V); p.t = 0; }
      if (ev.d) SFX.zinkenTreffer(l);
    } else if (ev.a === 'hieb') {
      if (!p.halter) { p.v.copy(V); p.t = 0; p.dreh.set(rnd(-8, 8), rnd(-4, 4), rnd(-8, 8)); }
      watte(p.g.position, 4); SFX.hieb();
    } else if (ev.a === 'platt') {
      if (!p.platt) {   // 🥞 flach drücken – dort, wo gerade „oben“ ist
        p.platt = true;
        const o = v1.copy(OBEN).applyQuaternion(q1.copy(p.g.quaternion).invert()), a = [Math.abs(o.x), Math.abs(o.y), Math.abs(o.z)], i = a.indexOf(Math.max(...a));
        p.g.scale.multiplyScalar(1.45); p.g.scale.setComponent(i, p.g.scale.getComponent(i) * 0.14);
        const auf = v2.set(0, 0, 0).setComponent(i, Math.sign(o.getComponent(i)) || 1).applyQuaternion(p.g.quaternion);
        p.g.quaternion.premultiply(q1.setFromUnitVectors(auf, OBEN)); p.dreh.set(0, 0, 0);
      }
      if (!p.halter) { p.v.set(0, 1.5, 0); p.t = 0; }
      watte(p.g.position, 14); SFX.hieb(); SFX.tap('holz', 1.5);
    }
  }
  const ARTEN = ['nimm', 'los', 'schnitt', 'loch', 'hieb', 'platt'];
  function vomGast(e, d) {   // Host: Nachricht von einem Gast prüfen
    if (!d || !ARTEN.includes(d.a) || !w.darf(e)) return;
    const t = performance.now(); if (t - (e.kpMs || 0) > 1000) { e.kpMs = t; e.kpN = 0; }
    if (d.a !== 'los' && ++e.kpN > 25) return;   // höchstens 25 Aktionen pro Sekunde
    const p = finde(String(d.id || '').slice(0, 90)); if (!p || (!p.halter && p.g.position.distanceTo(e.pos) > 6)) return;
    w.ereignis({ k: 'kp', von: e.id, id: p.id, a: d.a, h: d.h ? 1 : 0, d: d.d ? 1 : 0, s: d.s ? 1 : 0, p: d.p, n: d.n, v: d.v, o: d.o, r: d.r });
  }
  function tu(p, a, mehr = {}) {
    const q = p.g.quaternion;
    const d = { a, id: p.id, o: r3(p.g.position), r: [q.x, q.y, q.z, q.w].map(x => +x.toFixed(4)), ...mehr };
    w.senden(d);
  }

  // ---------- Meine Hände (Q / E) ----------
  const spur = [[], []], start = [false, false], losT = [0, 0];
  let werk = null;   // 🪚🌀 rechte Hand arbeitet gerade: { p, t, linie }
  function hand(hi, h, frei) {   // true = diese Hand ist beschäftigt (nicht klettern)
    const e = w.ich(), neu = h.gedrueckt && !h.kpAlt; h.kpAlt = h.gedrueckt;
    const p = inHand(e.id, hi);
    if (p) {
      const s = spur[hi]; s.push([jetzt(), e.haende[hi].clone()]); while (s.length > 2 && jetzt() - s[0][0] > 0.1) s.shift();
      if (!h.gedrueckt && jetzt() - losT[hi] > 0.25) {   // loslassen = werfen (mit dem Schwung der Hand)
        losT[hi] = jetzt();
        const a = s[0], b = s[s.length - 1], dt = Math.max(0.02, b[0] - a[0]);
        const v = b[1].clone().sub(a[1]).divideScalar(dt).multiplyScalar(1.2); if (v.length() > 13) v.setLength(13);
        tu(p, 'los', { v: r3(v) });
      }
      return true;
    }
    spur[hi].length = 0;
    if (!h.gedrueckt) { start[hi] = false; if (hi === 1) werk = null; return false; }
    if (start[hi]) return true;
    if (!neu || !frei || !w.darf(e)) return false;
    const typ = w.waffe(e), andere = inHand(e.id, 1 - hi);
    // 🪚🌀 Säge / Bohrer laufen, solange E gehalten wird – einfach über die Teile fahren (nur wenn welche in der Nähe sind)
    if (hi === 1 && (typ === 'saege' || typ === 'bohrer') && e.waffeAus) {
      if (![...alle()].some(p => p.g.position.distanceTo(e.pos) < 3.5)) { h.kpAlt = false; return false; }
      if (!w.bereit(e)) { h.kpAlt = false; return true; }
      werk = { p: null, t: 0, linie: new THREE.Vector2(), alt: null, ton: 0, loch: 0 }; start[1] = true; return true;
    }
    const Z = ziel(); if (!Z) return false;
    if (hi === 1 && typ === 'hammer') return false;                                  // 🔨 der Hammer wird ausgestreckt und trifft selbst
    if (hi === 1 && typ === 'robohand') { start[1] = true; schlagen(Z, typ); return true; }
    if (typ === 'zinken' && e.waffeAus) {                                             // 🦴 Schaschlik!
      if (!w.bereit(e)) { h.kpAlt = false; return true; }   // fährt noch aus: Taste halten reicht
      if (Z.p.halter || w.spiessVoll(e, hi) || amSpiess(e.id, hi).length >= SPIESS_MAX) return false;
      start[hi] = true; tu(Z.p, 'nimm', { h: hi, d: 1 }); return true;
    }
    start[hi] = true;
    if (andere && Z.p === andere) {                                                   // ✊✊ mit beiden Händen zerreißen
      const N = new THREE.Vector3(hi ? -1 : 1, 0, 0).applyQuaternion(kamera.quaternion).applyQuaternion(Z.inv);
      tu(Z.p, 'schnitt', { h: hi, d: 1, p: [0, 0, 0], n: r3(N) });
    } else if (!Z.p.halter) tu(Z.p, 'nimm', { h: hi });
    return true;
  }
  // Säge / Bohrer: solange E gehalten wird
  function werkUpdate(dt) {
    if (!werk) return;
    const e = w.ich(); if (!e || !w.darf(e) || !e.waffeAus) { werk = null; return; }
    const Z = ziel(), sae = w.waffe(e) === 'saege'; werk.Z = Z;
    if (!Z) { werk.t = 0; werk.alt = null; return; }
    e.turboT = 0.15;
    if (Math.random() < dt * 14) flocke(Z.welt, false);
    werk.ton -= dt;
    if (werk.ton <= 0) { werk.ton = sae ? 1.4 : 0.3; if (sae) SFX.saegeSchnitt(0.35); else SFX.bohren(0.14); }
    if (!sae) {
      werk.loch -= dt;
      if (werk.loch <= 0) { werk.loch = 0.12; tu(Z.p, 'loch', { p: r3(Z.lokal), n: r3(Z.n) }); }
      return;
    }
    if (werk.p !== Z.p) { werk.p = Z.p; werk.t = 0; werk.linie.set(0, 0); werk.alt = null; }
    const k = kamera.worldToLocal(Z.welt.clone());   // wohin wird gesägt? (Bewegung im Bild)
    if (werk.alt) { const d = new THREE.Vector2(k.x - werk.alt.x, k.y - werk.alt.y); if (d.dot(werk.linie) < 0) d.negate(); werk.linie.add(d); }
    werk.alt = k; werk.t += dt;
    if (werk.t >= SAEGE_ZEIT) {
      const li = werk.linie.length() > 0.02 ? werk.linie.clone().normalize() : new THREE.Vector2(0, 1);
      const N = new THREE.Vector3(-li.y, li.x, 0).applyQuaternion(kamera.quaternion).applyQuaternion(Z.inv);
      tu(Z.p, 'schnitt', { p: r3(Z.lokal), n: r3(N) });
      werk.t = -0.25; werk.linie.set(0, 0);
    }
  }
  // Hacke / Robo-Faust / Dolch / Hammer
  let schlagT = 0;
  function schlagen(Z, typ) {
    if (jetzt() < schlagT) return;
    schlagT = jetzt() + (typ === 'dolch' ? 0.25 : typ === 'hammer' ? 0.6 : 0.4);
    const e = w.ich(); e.schwungT = 0.35;
    const stoss = v => r3(Z.dir.clone().multiplyScalar(v).setY(Math.max(Z.dir.y * v, 0) + v * 0.35));
    if (typ === 'hammer') { tu(Z.p, 'platt', { s: 1 }); return; }
    if (typ === 'dolch' && (Z.p.stiche = (Z.p.stiche || 0) + 1) < 4) { tu(Z.p, 'loch', { s: 1, d: 1, p: r3(Z.lokal), n: r3(Z.n), v: stoss(1.2) }); return; }   // 🗡️ 3 Löcher, beim 4. Stich fällt es auseinander
    const rolle = rnd(-0.7, 0.7), N = new THREE.Vector3(Math.cos(rolle), Math.sin(rolle), 0).applyQuaternion(kamera.quaternion).applyQuaternion(Z.inv);
    if (typ === 'robohand') w.probe('robofaust', 0.8);
    if (typ === 'gebiss') { e.beissT = 0.45; w.probe('faul_biss', 1); }   // 🧟 durchbeißen
    tu(Z.p, 'schnitt', { s: 1, p: r3(Z.lokal), n: r3(N), v: stoss(typ === 'robohand' ? 8 : 3) });
  }
  // Taste R. true = hat etwas mit einem Körper gemacht (dann nicht die normale Waffe)
  function taste() {
    const e = w.ich(); if (!e || !w.darf(e)) return false;
    const typ = w.waffe(e);
    if (typ === 'saege' || typ === 'bohrer') return false;   // R = Mehrzweckhand umbauen
    if (typ === 'zinken') {   // 🦴 alles vom Spieß schleudern und dabei zerreißen
      const l = amSpiess(e.id); if (!l.length) return false;
      const re = new THREE.Vector3(1, 0, 0).applyQuaternion(kamera.quaternion);
      e.schwungT = e.beideT = 0.35;
      for (const p of l) {
        const N = re.clone().applyQuaternion(p.g.quaternion.clone().invert());
        tu(p, 'los', { v: [0, 1, 0] });   // erst vom Spieß runter, dann auseinander
        tu(p, 'schnitt', { p: [0, 0, 0], n: r3(N), v: r3(blick().multiplyScalar(4).setY(2)) });
      }
      return true;
    }
    const meins = inHand(e.id, 0) || inHand(e.id, 1);
    if (typ === 'keine' && meins) {   // 🦍 Hunter: weit werfen
      for (const h of [0, 1]) { const p = inHand(e.id, h); if (p) { losT[h] = jetzt(); start[h] = true; tu(p, 'los', { v: r3(blick().multiplyScalar(15).add(v1.set(0, 2, 0))) }); } }
      return true;
    }
    const Z = ziel(); if (!Z) return false;
    if (typ === 'keine') { if (jetzt() > schlagT) { schlagT = jetzt() + 0.4; tu(Z.p, 'hieb', { v: r3(Z.dir.clone().multiplyScalar(7).setY(4)) }); } return true; }
    schlagen(Z, typ); return true;
  }
  // 🔨 Der Hammer in der ausgestreckten Hand trifft liegende Stücke
  const hamAlt = new THREE.Vector3(); let hamDa = false;
  function hammer(dt) {
    const e = w.ich(), ort = e && w.darf(e) && w.waffe(e) === 'hammer' ? w.hammerKopf(e) : null;
    if (!ort) { hamDa = false; return; }
    const v = hamDa && dt > 0 ? v2.copy(ort).sub(hamAlt).divideScalar(dt) : v2.set(0, 0, 0); hamAlt.copy(ort); hamDa = true;
    const tempo = v.length(); if (tempo < 1.5 || tempo > 60) return;
    const stoss = v.clone(); if (stoss.length() > 10) stoss.setLength(10); stoss.y += 1.5;
    for (const p of alle()) {
      if (p.halter || (p.hamT || 0) > jetzt() || p.g.position.distanceTo(ort) > 0.45) continue;
      p.hamT = jetzt() + 0.5;
      if (tempo > 5 && !p.platt) tu(p, 'platt'); else tu(p, 'hieb', { v: r3(stoss) });
    }
  }
  function welle(o) {   // Druckwelle vom Hammer: alles hüpft
    for (const p of alle()) { if (p.halter) continue; const d = p.g.position.distanceTo(o); if (d < 5) { p.t = 0; p.v.subVectors(p.g.position, o).setY(0).normalize().multiplyScalar(4).setY(5 - d * 0.6); } }
  }

  // ---------- jedes Bild ----------
  function update(dt) {
    werkUpdate(dt); hammer(dt);
    const ich = w.ich();
    for (const p of alle()) {
      const g = p.g;
      if (p.halter) {
        const e = affen.get(p.halter.von);
        if (!e || !w.istMonster(e)) { p.halter = null; p.t = 0; continue; }
        const dir = e === ich ? blick() : vorwaerts(e);
        let ab = 0.16;
        if (p.halter.spiess) ab = 0.42 + amSpiess(e.id, p.halter.h).indexOf(p) * 0.27;
        g.position.copy(e.haende[p.halter.h]).addScaledVector(dir, ab);
        g.quaternion.setFromAxisAngle(OBEN, e.ry).multiply(p.rel);
        continue;
      }
      if (p.t === undefined) p.t = 0;
      if (p.t > 4) continue;
      p.t += dt;
      p.v.y -= w.schwerkraft * dt; g.position.y += p.v.y * dt;
      if (g.position.y < (p.platt ? 0.07 : 0.12) || inWand(g.position)) { g.position.y -= p.v.y * dt; p.v.y = p.v.y < 0 ? -p.v.y * 0.3 : 0; p.v.x *= 0.6; p.v.z *= 0.6; p.dreh.multiplyScalar(0.5); }
      g.position.x += p.v.x * dt; g.position.z += p.v.z * dt;
      if (inWand(g.position)) { g.position.x -= p.v.x * dt; g.position.z -= p.v.z * dt; p.v.x *= -0.3; p.v.z *= -0.3; }
      if (!p.platt) { g.rotateX(p.dreh.x * dt); g.rotateY(p.dreh.y * dt); g.rotateZ(p.dreh.z * dt); }
    }
  }
  // Wo soll meine Hand zu sehen sein? (null = wie immer)
  function handZiel(i, aus) {
    const e = w.ich();
    if (i === 1 && werk && werk.Z) { const Z = werk.Z, sae = w.waffe(e) === 'saege'; return aus.copy(Z.welt).addScaledVector(Z.dir, sae ? -0.5 + clamp(werk.t / SAEGE_ZEIT, 0, 1) * 0.2 : -0.45).add(v1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(0.012)); }
    if (inHand(e.id, i)) return aus.set((i ? 1 : -1) * (inHand(e.id, 1 - i) ? 0.3 : 0.12), -0.16, -0.75).applyMatrix4(kamera.matrixWorld);
    return null;
  }
  let hudT = 0, hudText = '';
  function hud() {
    const e = w.ich(); if (!e || !w.darf(e)) return '';
    if (werk && werk.Z && w.waffe(e) === 'saege') { const n = Math.round(clamp(werk.t / SAEGE_ZEIT, 0, 1) * 10); return '🪚 ' + '▮'.repeat(n) + '▯'.repeat(10 - n); }
    if (jetzt() < hudT) return hudText;
    hudT = jetzt() + 0.15;
    const typ = w.waffe(e), Z = leichen.length ? ziel() : null, haelt = inHand(e.id, 0) || inHand(e.id, 1), voll = typ === 'zinken' && amSpiess(e.id).length;
    const kann = { keine: 'R = wegkicken', hacke: 'R = zerhacken', gebiss: 'R = zerbeißen', robohand: 'E / R = zerschlagen', dolch: 'R = reinstechen', hammer: 'R = platt hauen', saege: e.waffeAus ? 'E halten = zersägen' : 'R = Säge raus', bohrer: e.waffeAus ? 'E halten = Löcher bohren' : 'R = Bohrer raus', zinken: e.waffeAus ? 'Q / E = aufspießen' : 'R = Spieße raus' }[typ] || '';
    if (voll) hudText = `🍢 ${voll} auf dem Spieß · R = zerreißen und wegschleudern`;
    else if (haelt) hudText = '🧸 loslassen = werfen' + (typ === 'keine' ? ' · R = weit werfen' : '') + (w.zweiHaende(e) ? ' · andere Hand = zerreißen' : kann ? ' · ' + kann : '');
    else hudText = Z ? '🧸 ' + (typ === 'zinken' && e.waffeAus ? '' : 'Q = nehmen · ') + kann : '';
    return hudText;
  }
  return { ereignis, vomGast, hand, taste, update, welle, handZiel, hud, ziel, alle, inHand, amSpiess };
}
