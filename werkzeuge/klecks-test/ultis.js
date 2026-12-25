// 🧪 Test für Klecks-Haken, Hummer-Mobil, Stempel-Hammer und Rollspritzer. Start: node werkzeuge/klecks-test/ultis.js
const { laden } = require('./umgebung');
let fehler = 0;
const ok = (b, was) => { console.log((b ? '  ✅ ' : '  ❌ ') + was); if (!b) fehler++; };
const U = laden({ festCode: 'window.KLECKSFEST = null;' }), K = U.K;
K('konto = neuesKonto("Tester", HAUTFARBEN[0], HAARFARBEN[0], "kurz"); konten.set(konto.name, konto); speichern()');
const lauf = (sek, dt = 1 / 30) => { for (let i = 0; i < sek / dt; i++) { if (K('zustand') === 'intro') K('introEnde()'); K(`update(${dt})`); K(`welt3D(${dt})`); if (i % 8 === 0) K('hud()'); } };
K('lobbyBetreten()'); K('update(0.1)'); K('neueRunde()'); lauf(8);
ok(K('zustand') === 'spiel' && K('startCountdown') <= 0, 'Match läuft');
// Spieler an eine freie Stelle, Gegner still
K('window.__ki = ki; ki = () => {}; for (const e of kleckse) { e.inBox = null; e.superSprung = null; e.z = 0; }');
// ebene Stelle am Boden: rundherum Platz, aber eine Wand in Haken-Reichweite
K(`window.ebeneStelle = () => { for (let x = 400; x < W - 400; x += 40) for (let y = 200; y < H - 200; y += 40) {
  let gut = !inLava(x, y); for (let dx = -160; dx <= 160 && gut; dx += 20) for (let dy = -160; dy <= 160; dy += 20) if (bodenHoehe(x + dx, y + dy) > 0 || istWand(x + dx, y + dy)) { gut = false; break; }
  if (gut) return { x, y }; } throw new Error('keine ebene Stelle'); }`);
const frei = () => K('(() => { const p = spieler, f = ebeneStelle(); Object.assign(p, { x: f.x, y: f.y, z: 0, vx: 0, vy: 0, vz: 0, tot: false, hp: 100, tinte: 100, inBox: null, superSprung: null, pitch: 0.15 }, NEUE_ULTIS_AUS); for (const e of kleckse) if (e !== p) { e.x = BASIS[e.team].x; e.y = BASIS[e.team].y; } })()');
const ulti = art => K(`spieler.ultiArt = '${art}'; spieler.ulti = 1; ultiWunsch = true`);
const rechts = an => K(`maus.rechts = ${an}`), links = an => K(`maus.links = ${an}`);

console.log('🪝 Haken'); frei(); ulti('haken'); lauf(0.1);
ok(K('spieler.hakenT > 6') && K('!!spieler.hakenStart'), 'Haken ist an, Startpunkt gemerkt');
const w = K('(() => { let best = 0, bd = 0; for (let i = 0; i < 64; i++) { const z = hakenPunkt(spieler, i / 10, 0.1); if (z) { const d = Math.hypot(z.x - spieler.x, z.y - spieler.y); if (d > bd) { bd = d; best = i / 10; } } } spieler.winkel = best; spieler.pitch = 0.1; return bd; })()');
ok(w > 60, `Wand gefunden (${Math.round(w)} weit)`);
const von = K('[spieler.x, spieler.y]'); rechts(true); lauf(0.07); ok(K('!!spieler.hakenZug'), 'Seil fliegt'); rechts(false); lauf(0.9);
const weit = Math.hypot(K('spieler.x') - von[0], K('spieler.y') - von[1]); ok(weit > w * 0.4, `hingesaust (${Math.round(weit)})`);
ok(!K('istWand(spieler.x, spieler.y)') || K('spieler.z > WAND_H'), 'nicht in der Wand');
lauf(6); ok(K('spieler.hakenT') === 0 && K('!!spieler.superSprung'), 'Zeit um → Supersprung');
lauf(3); const zur = Math.hypot(K('spieler.x') - von[0], K('spieler.y') - von[1]); ok(zur < 60 && !K('spieler.superSprung'), `zurück am Start (${Math.round(zur)} daneben)`);

console.log('🦞 Hummer'); frei(); ulti('hummer'); lauf(0.1); ok(K('spieler.hummerT > 8 && spieler.panzer === 100'), 'eingestiegen');
links(true); rechts(true); lauf(0.3); ok(K('schuesse.some(s => s.w === HUMMER_MG) && schuesse.some(s => s.w === HUMMER_KUGEL)'), 'beide Scheren schießen'); ok(!K('spieler.taucht'), 'Rechtsklick taucht nicht ab'); links(false); rechts(false);
frei(); ulti('hummer'); lauf(0.1); K('tasten.ShiftLeft = true; tasten.KeyW = true'); lauf(0.4); ok(K('spieler.hummerBall && Math.hypot(spieler.vx, spieler.vy) > 150'), 'rollt als Ball'); K('tasten.ShiftLeft = false; tasten.KeyW = false');
K('treffen(spieler, 150, kleckse.find(e => e.team !== spieler.team))'); lauf(0.1); ok(K('spieler.hummerT === 0 && !spieler.tot'), 'Panzerung kaputt → aussteigen, aber noch da');

console.log('🔨 Stempel'); frei(); ulti('stempel'); lauf(0.1); ok(K('spieler.stempelT > 7'), 'Stempel in der Hand');
K('window.__f = kleckse.find(e => e.team !== spieler.team); Object.assign(__f, { x: spieler.x + Math.cos(spieler.winkel) * 42, y: spieler.y + Math.sin(spieler.winkel) * 42, z: 0, hp: 100, tot: false, schild: 0, superSprung: null, inBox: null })');
const vor = K('spieler.punkte'); links(true); lauf(0.6); ok(K('__f.tot'), 'Gegner platt gestempelt'); lauf(1); ok(K('spieler.punkte') >= vor, 'malt den Boden an'); links(false);
rechts(true); lauf(0.1); ok(K('bomben.some(b => b.art === "stempel")') && K('spieler.stempelT') === 0, 'geworfen'); rechts(false); lauf(1.5); ok(!K('bomben.some(b => b.art === "stempel")'), 'eingeschlagen');

console.log('🤸 Rollspritzer'); frei(); K('spieler.waffe = "rollspritzer"; tasten.KeyD = true; spieler.winkel = 0');
rechts(true); lauf(0.1); ok(K('spieler.hechtBis > zeit') && !K('spieler.taucht'), 'rollt'); ok(Math.abs(K('winkelDiff(spieler.hechtW, Math.PI / 2)')) < 0.1, 'in Laufrichtung'); rechts(false); lauf(0.3);
rechts(true); lauf(0.05); ok(K('spieler.hechtBis > zeit'), 'zweite Rolle'); rechts(false); lauf(0.3); rechts(true); lauf(0.05); ok(!K('spieler.hechtBis > zeit'), 'dritte Rolle geht nicht sofort'); rechts(false); K('tasten.KeyD = false');
ok(K('spieler.genauBis > zeit'), 'danach genaues Zielen');

console.log('🌐 Online-Nachricht'); frei(); K('spieler.hakenT = 3; spieler.hakenZug = { x: 100, y: 120, h: 30 }; window.__s = JSON.parse(JSON.stringify(schnappschussBauen()))');
K('window.__sp = spieler; Object.assign(spieler, NEUE_ULTIS_AUS); window.__alt = replay; replay = { hart: false }; mpSchnappschuss(__s); replay = __alt');
ok(K('Math.abs(spieler.hakenT - 3) < 0.05 && spieler.hakenZug && spieler.hakenZug.x === 100'), 'Haken kommt beim Freund an');

console.log('🤖 Bots'); K('ki = __ki'); frei();
for (const art of ['haken', 'hummer', 'stempel']) {
  K(`for (const e of kleckse) if (e !== spieler) { e.ultiArt = '${art}'; e.ulti = 1; Object.assign(e, NEUE_ULTIS_AUS); ultiStarten(e, W / 2, H / 2); }`); K('rest = 100');
  lauf(12); ok(K('kleckse.every(e => Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.z) && e.x >= 0 && e.x <= W && e.y >= 0 && e.y <= H)'), `${art}: 12 Sekunden Bot-Kampf ohne Fehler`);
  ok(K('zaehler.reduce((a, b) => a + b, 0) === flaeche'), `${art}: Farb-Zähler stimmen`);
}
console.log('🎁 Sets'); ok(K('Object.values(SETS).every(s => WAFFEN[s.basis] && ULTIS[s.ulti] && BOMBEN[s.bombe])'), 'alle Waffen-Sets gültig');
for (const u of ['haken', 'hummer', 'stempel']) console.log('   ', u, '→', K(`Object.values(SETS).filter(s => s.ulti === '${u}').map(s => s.name + ' (' + s.preis + ')').join(', ')`));
console.log(fehler ? `\n❌ ${fehler} Fehler` : '\n✅ Alles gut!'); process.exit(fehler ? 1 : 0);
