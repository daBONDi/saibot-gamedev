
// ================= MINI-TRAINING (Evolution) =================
setTimeout(() => {
 try {
  const log = (...a) => console.log('[TRAIN]', ...a);
  const echtRandom = Math.random;
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  zustand = 'intro'; introEnde();
  raidStart(); gesperrt = true; pausiert = false; raid.ankunft = 9;
  // freien Platz suchen
  const arenen = []; let arena = null;
  for (const [lo, schwelle] of [[0.8, 0.8], [0.55, 0.65]]) for (let t = 0; t < 6000; t++) {
    const x = echtRandom() * 500 - 250, z = echtRandom() * 500 - 250; let frei = 0, n = 0;
    for (let a = -36; a <= 36; a += 4) for (let b = -36; b <= 36; b += 4) { n++; frei += navFrei[navZ(x + a) * NW + navZ(z + b)]; }
    if (frei / n > schwelle && frei / n < lo + 0.25 && !arenen.some(q => Math.hypot(q.x - x, q.z - z) < 100)) { arenen.push({ x, z, frei: (frei / n).toFixed(2) }); break; }
  }
  log('Arenen (offen + mit Häusern)', JSON.stringify(arenen));
  const RAUM = {
    krabbler: { anz: 4, p: { flank: [0, 1.5], anlauf: [3.5, 8], zickzack: [0, 4] } },
    stachler: { anz: 3, p: { flank: [0, 1.5], abstand: [6, 20], seit: [0, 4] } },
    drohne:   { anz: 3, p: { kreis: [7, 25], kreisTempo: [0.1, 1.5], weite: [25, 55] } },
  };
  const DT = 1 / 30, DAUER = 25, SEEDS = [11, 22, 33, 44, 55, 66];
  function episode(typ, seed) {
    Math.random = mulberry(seed);
    for (const e of roboter) { scene.remove(e.g); if (e.laser) scene.remove(e.laser); if (e.strahl) scene.remove(e.strahl); }
    roboter.length = 0; roboterMeshes = []; for (const r of raider) scene.remove(r.F.root); raider.length = 0; raiderMeshes = [];
    for (const g of geschosse) scene.remove(g.m); geschosse.length = 0;
    for (const p of partikel) scene.remove(p.m); partikel.length = 0;
    for (const t of truemmer) scene.remove(t.m); truemmer.length = 0;
    P.pos.set(arena.x, 0, arena.z); P.hp = P.maxHp = 1e6; P.tot = 0;
    const team = [];
    for (let k = 0; k < RAUM[typ].anz; k++) {
      for (let v = 0; v < 30; v++) { const a = Math.random() * 6.28, r = 25 + Math.random() * 10, x = arena.x + Math.cos(a) * r, z = arena.z + Math.sin(a) * r; if (istFrei(x, z, 1.2)) { team.push(baueRoboter(typ, x, z)); break; } }
    }
    for (const e of team) wecken(e, false, P);
    let ziel = null, blickYaw = 0, cd = 0, strafe = 1, strafeT = 0;
    const altPos = new Map();
    for (let t = 0; t < DAUER; t += DT) {
      uZeit.value += DT;
      // --- Test-Spieler ---
      strafeT -= DT; if (strafeT <= 0) { strafeT = 0.8 + Math.random() * 1.5; strafe = Math.random() < 0.5 ? 1 : -1; }
      const lebend = team.filter(e => !e.sterbend);
      let naechster = null, nd = 1e9;
      for (const e of lebend) { const d = Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z); if (d < nd) { nd = d; naechster = e; } }
      let mx = Math.cos(blickYaw) * strafe * 4, mz = Math.sin(blickYaw) * strafe * 4;
      if (naechster && nd < 5) { mx -= (naechster.pos.x - P.pos.x) / nd * 5; mz -= (naechster.pos.z - P.pos.z) / nd * 5; }
      const zurueck = Math.hypot(P.pos.x - arena.x, P.pos.z - arena.z); if (zurueck > 15) { mx += (arena.x - P.pos.x) / zurueck * 3; mz += (arena.z - P.pos.z) / zurueck * 3; }
      P.pos.x += mx * DT; P.pos.z += mz * DT; aufloesen(P.pos, 0.4, 0, 1.8);
      // Ziel wählen: nächster sichtbarer Roboter
      if (!ziel || ziel.sterbend || Math.random() < DT * 2) {
        ziel = null; let bd = 1e9; _a.set(P.pos.x, 1.6, P.pos.z);
        for (const e of lebend) { augePos(e, _b); if (blockiert(_a, _b)) continue; const d = _a.distanceTo(_b); if (d < bd) { bd = d; ziel = e; } }
      }
      cd -= DT;
      if (ziel) {
        const dx = ziel.pos.x - P.pos.x, dz = ziel.pos.z - P.pos.z, d = Math.hypot(dx, dz);
        const soll = Math.atan2(dz, dx); let diff = soll - blickYaw; while (diff > Math.PI) diff -= 6.283; while (diff < -Math.PI) diff += 6.283;
        blickYaw += Math.max(-3 * DT, Math.min(3 * DT, diff));
        const alt = altPos.get(ziel) || ziel.pos.clone();
        const vx = (ziel.pos.x - alt.x) / DT, vz = (ziel.pos.z - alt.z) / DT;
        const quer = Math.abs((vx * -dz + vz * dx) / Math.max(d, 1)) / Math.max(d, 1);   // Winkelgeschwindigkeit
        if (cd <= 0 && Math.abs(diff) < 0.12) {
          cd = 0.25;
          const p = Math.max(0.08, Math.min(0.9, 0.88 - d * 0.009 - quer * 1.5));
          if (Math.random() < p) {
            roboterTreffer(ziel, 20, Math.random() < 0.12, ziel.pos.clone(), true);
            if (ziel.teile && Math.random() < 0.2) { const tl = ziel.teile[Math.floor(Math.random() * ziel.teile.length)]; teilTreffer(ziel, tl, 20, ziel.pos.clone()); }
          }
        }
      }
      for (const e of lebend) altPos.set(e, e.pos.clone());
      roboterUpdate(DT); geschosseUpdate(DT); moerserUpdate(DT); effekteUpdate(DT);
    }
    Math.random = echtRandom;
    const schaden = 1e6 - P.hp, leben = team.filter(e => !e.sterbend).length;
    return schaden + 30 * leben;
  }
  const bewerten = (typ, werte) => { Object.assign(KI[typ], werte); let s = 0; for (const ar of arenen) { arena = ar; for (const sd of SEEDS) s += episode(typ, sd); } return s / SEEDS.length / arenen.length; };
  const ergebnis = {};
  for (const typ of Object.keys(RAUM)) {
    const raum = RAUM[typ].p, start = { ...KI[typ] };
    let eltern = [{ w: start, f: bewerten(typ, start) }];
    const startF = eltern[0].f;
    log(typ, 'Start', JSON.stringify(start), 'Punkte', startF.toFixed(0));
    const zufall = mulberry(777);
    for (let gen = 1; gen <= 20; gen++) {
      const kinder = [];
      for (let k = 0; k < 8; k++) {
        const e = eltern[k % eltern.length].w, w = {};
        for (const [n, [lo, hi]] of Object.entries(raum)) { const g = (zufall() + zufall() + zufall() - 1.5) * 0.35 * (hi - lo); w[n] = Math.round(Math.max(lo, Math.min(hi, e[n] + g)) * 100) / 100; }
        kinder.push({ w, f: bewerten(typ, w) });
      }
      eltern = [...eltern, ...kinder].sort((a, b) => b.f - a.f).slice(0, 2);
      if (gen % 4 === 0) log(typ, 'Generation', gen, 'beste Punkte', eltern[0].f.toFixed(0), JSON.stringify(eltern[0].w));
    }
    Object.assign(KI[typ], eltern[0].w);
    ergebnis[typ] = { vorher: startF, nachher: eltern[0].f, werte: eltern[0].w };
  }
  console.log('ERGEBNIS ' + JSON.stringify(ergebnis));
 } catch (e) { console.log('[FEHLER]', e.stack); }
 process.exit(0);
}, 800);
