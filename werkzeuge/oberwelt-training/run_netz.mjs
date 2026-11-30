import './stubs.mjs';
import './fakepeer.mjs';
await import('./spiel_netz.mjs?a');
await import('./spiel_netz.mjs?b');
const schlaf = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('[N]', ...a);
try {
  await schlaf(1500);
  const [A, B] = globalThis.INST;
  for (const X of [A, B]) X.ev("zustand = 'intro'; introEnde(); gesperrt = true;");
  A.ev("save.name = 'Tobi'"); B.ev("save.name = 'Max'");
  A.ev('raumErstellen()'); await schlaf(30);
  const code = A.ev('NZ.code'); log('Raum-Code', code, 'Host-Rolle', A.ev('NZ.rolle'));
  B.ev(`raumBeitreten('${code}')`); await schlaf(50);
  log('Gäste beim Host', A.ev('NZ.gaeste.size'), 'Gast-Rolle', B.ev('NZ.rolle'), 'meineId', B.ev('NZ.meineId'), 'Liste beim Gast', B.ev('JSON.stringify(NZ.liste.map(s=>s.name))'));
  A.ev("save.karte = 'tokio'; save.nacht = true; lobbySenden()"); await schlaf(30);
  log('Gast-Karte', B.ev('save.karte'), 'Nacht', B.ev('save.nacht'));
  B.ev('raidLos()'); log('Gast kann nicht starten:', B.ev("zustand"), B.ev('NZ.status'));
  A.ev('raidLos()'); await schlaf(1500);
  log('Host', A.ev('zustand'), A.ev('KARTE'), 'Roboter', A.ev('roboter.length'), '| Gast', B.ev('zustand'), B.ev('KARTE'), 'Roboter', B.ev('roboter.length'), 'Raider', A.ev('raider.length'), '/', B.ev('raider.length'));
  log('gleiche IDs?', A.ev('roboter.map(e=>e.id+e.typ).join()') === B.ev('roboter.map(e=>e.id+e.typ).join()'), 'Abstand Starts', A.ev('P.pos').distanceTo(B.ev('P.pos')).toFixed(1));
  for (const X of [A, B]) X.ev('gesperrt = true; pausiert = false; P.hp = P.maxHp = 1e6;');
  globalThis.NETZBYTES = 0;
  for (let k = 0; k < 600; k++) { A.frames(1); B.frames(1); if (k % 3 === 0) await schlaf(0); }
  log('Netz: kB/s', (globalThis.NETZBYTES / 20 / 1024).toFixed(1));
  log('Host sieht Gast:', A.ev("[...NZ.spieler.values()].map(m=>m.name+' imRaid='+m.imRaid+' abst='+m.pos.distanceTo(globalThis.INST[1].ev('P.pos')).toFixed(2)).join()"));
  log('Gast sieht Host:', B.ev("[...NZ.spieler.values()].map(m=>m.name+' imRaid='+m.imRaid+' abst='+m.pos.distanceTo(globalThis.INST[0].ev('P.pos')).toFixed(2)).join()"));
  log('Gast-Roboter mit Host-Daten:', B.ev('roboter.filter(e=>e.netzZ).length'), 'Positionsfehler (Median m):', (() => { const d = B.ev('roboter.filter(e=>e.netzZ).map(e=>[e.id,e.pos.x,e.pos.z])').map(([id, x, z]) => { const e = A.ev(`roboMap.get(${id})`); return e ? Math.hypot(e.pos.x - x, e.pos.z - z) : 0; }).sort((a, b) => a - b); return d.length ? d[d.length >> 1].toFixed(2) : '-'; })());
  // Gast trifft Roboter
  const id = B.ev('roboter.filter(e=>!e.sterbend).sort((a,b)=>a.distP-b.distP)[0].id');
  const robosVor = B.ev('save.stats.robos');
  B.ev(`netzSende({ t: 'hit', id: ${id}, d: 9999, s: 0, ti: -1, sh: 0 })`); await schlaf(20);
  log('Gast-Treffer: Host-Roboter tot', !!A.ev(`roboMap.get(${id})?.sterbend ?? 'weg'`), 'Gast-Roboter tot', !!B.ev(`roboMap.get(${id})?.sterbend`), 'Gast-Kills', robosVor, '->', B.ev('save.stats.robos'), 'Host-Kills geändert?', A.ev('raid.robos'));
  // Teil abschießen
  const kid = A.ev("roboter.find(e=>e.typ==='krabbler'&&!e.sterbend).id");
  B.ev(`netzSende({ t: 'hit', id: ${kid}, d: 30, s: 0, ti: 0, sh: 0 })`); await schlaf(20);
  log('Bein ab beim Gast:', B.ev(`roboMap.get(${kid}).teile[0].kaputt`));
  // Schaden an Gast
  const hpVor = B.ev('P.hp'); A.ev("netzSchaden(NZ.spieler.get('g1'), 25, {x:0,z:0})"); await schlaf(20);
  log('Gast bekommt Schaden:', hpVor - B.ev('P.hp'));
  // Markieren
  B.ev("netzMarke(roboter.find(e=>!e.sterbend), null)"); await schlaf(20);
  log('Host sieht Markierung vom Gast:', A.ev('markierungen.length'));
  // Gast-Aufzug
  const nVor = A.ev('roboter.length'); B.ev('ausgangRufen(ausgangObjekte[0])'); await schlaf(20);
  log('Aufzug vom Gast: neue Wachen beim Host', A.ev('roboter.length') - nVor, 'beim Gast', B.ev('roboter.length'));
  // Gast entkommt, Host stirbt
  B.ev('P.tot = 0; P.hp = 50; raidEnde(true)'); await schlaf(20);
  log('Gast fertig: Host sieht imRaid', A.ev("NZ.spieler.get('g1').imRaid"));
  A.ev("raidEnde(false, 'test')"); log('Host Hintergrund', A.ev('NZ.hintergrund'));
  A.ev("zustand = 'bunker'"); B.ev("zustand = 'bunker'");
  A.ev('raidLos()'); await schlaf(800);
  log('2. Raid: Host', A.ev('zustand'), 'Gast', B.ev('zustand'));
  for (const X of [A, B]) X.ev('gesperrt = true; pausiert = false; P.hp = P.maxHp = 1e6;');
  A.ev("raidEnde(false, 'test')"); log('Host tot, Gast spielt noch -> Hintergrund', A.ev('NZ.hintergrund'), 'Host-Knopf:', (A.ev("bunkerZeigen(), $('losKnopf').textContent")));
  A.ev("zustand = 'bunker'");
  for (let k = 0; k < 150; k++) { A.frames(1); B.frames(1); if (k % 3 === 0) await schlaf(0); }
  log('Gast bekommt weiter Welt-Daten:', B.ev('roboter.filter(e=>e.netzZ).length'), 'Host sieht Gast', A.ev("NZ.spieler.get('g1').imRaid"));
  B.ev('P.tot = 0; P.hp = 50; raidEnde(true)'); await schlaf(20);
  log('Gast fertig -> Host Hintergrund', A.ev('NZ.hintergrund'));
  B.ev("netzBeenden('weg')"); await schlaf(20);
  log('Gast weg: Host-Gäste', A.ev('NZ.gaeste.size'));
  log('ALLES OK');
} catch (e) { console.log('[FEHLER]', e.stack); }
process.exit(0);
