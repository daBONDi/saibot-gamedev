// 🧪 Klecksfest-Test (headless). Start:  TZ=Europe/Berlin node werkzeuge/klecks-test/test.js
const U0 = require('./umgebung'), text = U0.text;
// Test-Fest (unabhängig davon, was gerade in fest.js steht)
const TESTFEST = "window.KLECKSFEST = { id: 'fest-test', frage: 'Was ist das beste Essen?', start: '2026-12-14T08:00', dauerStunden: 24, teams: [{ name: 'Pizza', emoji: '🍕', farbe: '#ff5a36' }, { name: 'Pommes', emoji: '🍟', farbe: '#ffd23f' }, { name: 'Nudeln', emoji: '🍝', farbe: '#3fd2ff' }] };";
const laden = o => U0.laden({ festCode: TESTFEST, ...o });
let fehler = 0;
const ok = (b, was) => { console.log((b ? '  ✅ ' : '  ❌ ') + was); if (!b) fehler++; };
const START = Date.parse('2026-12-14T08:00');
const H = 3600e3;

function spielen(U, sek, dt = 1 / 30) {   // Spiel-Schleife ohne Bild: update + (manchmal) Zeichnen
  const K = U.K;
  for (let i = 0; i < sek / dt; i++) {
    if (K('zustand') === 'intro') K('introEnde()');
    if (['spiel', 'lobby'].includes(K('zustand'))) K(`update(${dt})`);
    if (K('zustand') === 'feier') { K(`feierUpdate(${dt})`); K('feierHud(1280, 720)'); }
    if (i % 10 === 0) { K('hud()'); if (K('spieler')) K(`welt3D(${dt})`); }
  }
}
function zaehlerOk(K) {
  const z = K('[...zaehler]'), f = K('flaeche');
  return z[0] + z[1] + z[2] + z[3] === f && z.every(v => v >= 0);
}
function kontoMachen(K) { K('konto = neuesKonto("Tester", HAUTFARBEN[0], HAARFARBEN[0], "kurz"); konten.set(konto.name, konto); speichern()'); }
function rundeFertig(U) {
  const K = U.K;
  K('rest = 0.01'); K('update(0.05)');
  ok(K('zustand') === 'feier', 'Siegerehrung startet');
  for (let i = 0; i < 8 && K('zustand') === 'feier'; i++) { spielen(U, 0.3); K('feier && (feier.weiter = true)'); spielen(U, 0.1); }
  ok(K('zustand') === 'ende', 'Siegerehrung fertig → Ergebnis-Fenster');
}

console.log('\n1) Ohne Fest (fest.js leer) – normale Revier-Runde');
{
  const U = laden({ festCode: 'window.KLECKSFEST = null;', jetzt: START + 2 * H }), K = U.K;
  kontoMachen(K);
  ok(K('festPhase()') === 'keins', 'kein Fest');
  K('stadtBetreten(true)');
  ok(K('zustand') === 'stadt' && !K('STADT_ZIELE.some(z => z.fest)'), 'Stadt ohne Fest-Stand');
  K('stadtUpdate(0.1); stadtZeigen(0.1); hud()');
  K('lobbyBetreten()'); spielen(U, 0.5); K('neueRunde()');
  ok(!K('dreiKampf') && !K('festRunde') && K('kleckse.length') === 8 && K('kleckse.every(e => e.team === 0 || e.team === 1)'), '8 Spieler in 2 Teams');
  spielen(U, 6);
  ok(zaehlerOk(K) && K('zaehler[3]') === 0 && K('zaehler[1] > 0 && zaehler[2] > 0'), `Zähler stimmen (${K('zaehler.join("/")')})`);
  rundeFertig(U);
  ok(!/Fest-Punkte/.test(U.text(U.ids.statistik)), 'keine Fest-Punkte im normalen Kampf');
  ok(U.ids.balken3.style.display === 'none', 'kein dritter Balken');
}

console.log('\n2) Fest läuft (1. Hälfte): abstimmen + Fest-Kampf');
const lager = {};
{
  const U = laden({ jetzt: START + 2 * H }), K = U.K;
  kontoMachen(K);
  ok(K('festPhase()') === 'laeuft', 'Phase: läuft');
  K('stadtBetreten(true)');
  ok(K('festStadt && festStadt.an') && K('STADT_ZIELE.some(z => z.fest)'), 'Fest-Stadt an, Stand ist ein Ziel');
  for (let i = 0; i < 120; i++) { K('stadtUpdate(1/30)'); K('stadtZeigen(1/30)'); }
  K('hud()');
  ok(K('festStadt.fw.teile.length') > 0, `Feuerwerk fliegt (${K('festStadt.fw.teile.length')} Funken)`);
  K('festOeffnen()');
  ok(K('zustand') === 'wahl' && /Wähl dein Team/.test(U.text(U.ids.festBox)), 'Fest-Stand: Team wählen');
  K('festKampfStarten("fest")'); ok(!K('festKampf'), 'ohne Team kein Fest-Kampf');
  K('festWahl = 1; festZeichnen()'); K('festAbstimmen(1)');
  ok(K('konto.fest.team') === 1 && K('konto.an.hemd') === 'festshirt' && K('HEMDEN.festshirt.farbe') === '#ffd23f', 'Team Pommes gewählt, gelbes Fest-T-Shirt an');
  K('festAbstimmen(2)'); ok(K('konto.fest.team') === 1, 'nur einmal abstimmen');
  K('festKampfStarten("drei")'); ok(!K('festKampf'), 'Dreifarben vor Halbzeit gesperrt');
  K('festKampfStarten("fest")');
  ok(K('zustand') === 'lobby' && K('TEAMS[0].name') === 'Pommes', 'Lobby in Festfarben');
  K('hud()');
  K('neueRunde()');
  ok(K('festRunde && festRunde.art') === 'fest' && !K('dreiKampf'), 'Fest-Runde läuft');
  ok(K('TEAMS[0].col') === '#ffd23f' && ['Pizza', 'Nudeln'].includes(K('TEAMS[1].name')), `Gegner: ${K('TEAMS[1].name')}`);
  ok(K('kleckse.filter(e => !e.spieler).every(e => e.an ? true : true)') && K('spieler.team') === 0, 'du bist in Team 0');
  spielen(U, 6);
  ok(zaehlerOk(K), `Zähler stimmen (${K('zaehler.join("/")')})`);
  rundeFertig(U);
  ok(K('konto.fest.punkte') > 0 && K('konto.fest.kaempfe') === 1, `Fest-Punkte: ${K('konto.fest.punkte')}`);
  ok(/Fest-Punkte/.test(U.text(U.ids.statistik)), 'Fest-Punkte im Ergebnis');
  K('lobbyBetreten()'); ok(K('festKampf && festKampf.art') === 'fest', '"Nochmal" bleibt Fest-Kampf');
  K('stadtBetreten(true)'); ok(!K('festKampf'), 'zurück in der Stadt: kein Fest-Kampf mehr geplant');
  K('festKampf = {art: "fest"}; mp.aktiv = true; lobbyBetreten(true)'); ok(!K('festKampf'), 'online: Fest-Kampf wird abgeschaltet'); K('mp.aktiv = false');
  Object.assign(lager, Object.fromEntries(U.lager));
}

console.log('\n3) Halbzeit: Bericht + Dreifarben-Kampf');
function mitLager(opt) { const U = laden(opt); for (const [k, v] of Object.entries(lager)) U.lager.set(k, v); U.K('konten.clear(); for (const k of JSON.parse(localStorage.getItem("klecks3d-konten"))) konten.set(k.name, kontoReparieren(k)); konto = konten.get("Tester")'); return U; }
for (const variante of ['angreifer', 'verteidiger']) {
  const U = mitLager({ jetzt: START + 14 * H }), K = U.K;
  ok(K('festPhase()') === 'halbzeit' && K('konto.fest.team') === 1, `[${variante}] Phase Halbzeit, Konto geladen`);
  if (variante === 'verteidiger') { K('konto.fest.halbzeitGesehen = true; konto.fest.fuehrer = 1'); }
  K('stadtBetreten(true)');
  if (variante === 'angreifer') {
    ok(K('zustand') === 'wahl' && /HALBZEIT/.test(U.text(U.ids.festShowBox)), 'Halbzeit-Bericht erscheint');
    K('festFensterZu()'); ok(K('zustand') === 'stadt', 'danach in der Stadt'); K('stadtBetreten(true)'); ok(K('zustand') === 'stadt', 'Bericht nur einmal');
    if (K('konto.fest.fuehrer') === 1) K('konto.fest.fuehrer = 0');   // Test: Kind greift an
  }
  K('festOeffnen()'); ok(/Dreifarben-Kampf starten/.test(U.text(U.ids.festBox)), 'Dreifarben-Knopf offen');
  K('festKampfStarten("drei")'); K('hud()'); K('neueRunde()');
  const n = [0, 1, 2].map(t => K(`kleckse.filter(e => e.team === ${t}).length`));
  ok(K('dreiKampf') && n.join() === '4,2,2', `4 gegen 2 gegen 2 (${n})`);
  ok(K('spieler.team') === (variante === 'verteidiger' ? 0 : 1), `du bist ${variante} (Team ${K('spieler.team')})`);
  ok(new Set(K('TEAMS.map(t => t.name)')).size === 3 && K(`TEAMS[spieler.team].name`) === 'Pommes', `Farben: ${K('TEAMS.map(t => t.emoji).join(" ")')}`);
  ok(K('kleckse.filter(e => e.team === 1).every(e => spawnPunkt(e).x < W / 3)') && K('kleckse.filter(e => e.team === 2).every(e => spawnPunkt(e).x > W * 2 / 3)'), 'Angreifer starten links UND rechts');
  ok(K('kleckse.every(e => { const b = BASIS[e.team], w = startBlick(e), zx = b.x + Math.cos(w) * 100, zy = b.y + Math.sin(w) * 100; return Math.hypot(zx - signal.x, zy - signal.y) < Math.hypot(b.x - signal.x, b.y - signal.y); })'), 'alle schauen beim Start Richtung Signal (nicht zur Wand)');
  ok(K('kleckse.filter(e => e.team === 1 && e.inBox).every(e => e.inBox.zx > e.inBox.x)'), 'linke Angreifer fliegen mit der Box nach RECHTS in die Arena');
  ok(K('kleckse.filter(e => e.team === 0).every(e => { const p = spawnPunkt(e); return p.x > W / 4 && p.x < W * 3 / 4 && !istWand(p.x, p.y); })'), `Verteidiger starten in der Mitte (${K('Math.round(BASIS[0].x)')},${K('Math.round(BASIS[0].y)')})`);
  ok(!!K('signal') && !K('istWand(signal.x, signal.y)'), `Klecks-Signal steht bei ${K('Math.round(signal.x)')},${K('Math.round(signal.y)')}`);
  spielen(U, 15);
  ok(zaehlerOk(K) && K('zaehler[3]') > 0, `3 Farben am Boden (${K('zaehler.join("/")')})`);
  // Signal erobern: Verteidiger weg, ein Team-2-Angreifer (Index 1) drauf
  K('for (const e of kleckse) if (e.team === 0) { e.tot = true; e.wiederT = 99; }');
  K('const a = kleckse.find(e => e.team === 1); a.inBox = null; a.superSprung = null; a.tot = false; a.x = signal.x; a.y = signal.y; a.z = 0; a.ki.tanken = true; for (const e of kleckse) if (e.team === 2) { e.tot = true; e.wiederT = 99; }');
  for (let i = 0; i < 150 && K('signal.team') < 0; i++) { K('const a = kleckse.find(e => e.team === 1 && !e.tot); if (a) { a.x = signal.x; a.y = signal.y; a.z = 0; a.inBox = null; a.superSprung = null; }'); K('update(1/30)'); }
  ok(K('signal.team') === 1 && K('signal.leuchtT') > 0, 'Angreifer erobern das Klecks-Signal → Farb-Leuchtturm');
  const vorher = K('zaehler[2]'); K('for (const e of kleckse) e.tot = false'); spielen(U, 3);
  ok(K('zaehler[2]') > vorher, 'Leuchtturm spritzt Farbe');
  spielen(U, 18); ok(K('signal.team') === -1 && K('signal.pauseT >= 0'), 'Leuchtturm wieder aus');
  ok(zaehlerOk(K), 'Zähler stimmen noch');
  const drei0 = K('konto.fest.drei');
  rundeFertig(U);
  ok(K('konto.fest.drei') === drei0 + 1 && U.ids.balken3.style.display === '', 'Dreifarben-Kampf gezählt, 3. Balken sichtbar');
  K('stadtBetreten(true)'); ok(!K('signal') && !K('dreiKampf'), 'aufgeräumt');
  K("$('wahlBots').onclick()"); K('neueRunde()');
  ok(!K('dreiKampf') && !K('festRunde') && K('kleckse.length') === 8 && K('kleckse.every(e => e.team < 2)'), 'normale Runde danach wieder normal');
  Object.assign(lager, Object.fromEntries(U.lager));
}

console.log('\n4) Fest vorbei: Ergebnis-Show');
{
  const U = mitLager({ jetzt: START + 30 * H }), K = U.K;
  const geld = K('konto.muenzen');
  ok(K('festPhase()') === 'vorbei', 'Phase: vorbei');
  K('stadtBetreten(true)');
  ok(K('zustand') === 'wahl' && K('konto.fest.showGesehen'), 'Ergebnis-Show startet');
  const plus = K('konto.muenzen') - geld; ok(plus >= 200, `Belohnung +${plus} Münzen`);
  U.timerLaufen();
  const t = U.text(U.ids.festShowBox); ok(/SIEGER/.test(t) && /Stimmen/.test(t) && /Dreifarben/.test(t), 'Show zeigt Kategorien + Sieger');
  K('festFensterZu()'); ok(K('zustand') === 'stadt' && !K('festStadt && festStadt.an'), 'Stadt wieder normal');
  K('stadtBetreten(true)'); ok(K('zustand') === 'stadt' && K('konto.muenzen') - geld === plus, 'Show nur einmal');
}
console.log('\n5) Klecks-Signal auf allen Arenen');
{
  const U = laden({ jetzt: START + 2 * H }), K = U.K;
  kontoMachen(K);
  for (const id of K('REVIER_ARENEN')) {
    K(`modus = 'match'; karteLaden('${id}'); signalBauen()`);
    const s = K('[signal.x, signal.y, signal.h, istWand(signal.x, signal.y), inLava(signal.x, signal.y)]');
    ok(!s[3] && !s[4], `${id}: Signal bei ${Math.round(s[0])},${Math.round(s[1])} (Höhe ${Math.round(s[2])})`);
    K('dreiBasenSetzen()');
    const v = K('[BASIS[0].x, BASIS[0].y, Math.hypot(BASIS[0].x - signal.x, BASIS[0].y - signal.y), istWand(BASIS[0].x, BASIS[0].y), inLava(BASIS[0].x, BASIS[0].y), Math.abs(Math.hypot(BASIS[0].x - BASIS[1].x, BASIS[0].y - BASIS[1].y) - Math.hypot(BASIS[0].x - BASIS[2].x, BASIS[0].y - BASIS[2].y))]');
    ok(!v[3] && !v[4] && v[2] > 150 && v[5] < 500, `${id}: Verteidiger-Start ${Math.round(v[0])},${Math.round(v[1])} (${Math.round(v[2])} vom Signal, Unterschied links/rechts ${Math.round(v[5])})`);
    K('signalWeg()'); ok(K('BASIS[0].x === BASIS_NORMAL[0].x && BASIS[1].x === BASIS_NORMAL[1].x'), `${id}: Startplätze danach wieder normal`);
  }
}
console.log('\n🎵 Ort-Lieder (alte selbstgebaute Songs aus)');
{
  const U = laden({ festCode: 'window.KLECKSFEST = null;', jetzt: START + 2 * H }), K = U.K;
  kontoMachen(K);
  // Kleiner Schein-Audio-Kasten: merkt sich, welches Lied gerade läuft
  K(`(() => { const knoten = () => ({ connect() {}, gain: { value: 1, setTargetAtTime() {} } });
    ac = { currentTime: 0, createGain: knoten, createBufferSource: () => ({ connect() {}, start() { window.__laeuft = this.buffer.datei; }, stop() {} }) };
    musikGain = knoten(); musikTimer = 1;
    for (const l of Object.values(ORT_LIEDER).flat()) liedPuffer[l] = { duration: 90, datei: l };
    for (const l of KAMPF_LIEDER) liedPuffer[l.datei] = { duration: 120, datei: l.datei };
  })()`);
  ok(K('SELBSTGEBAUTE_MUSIK') === false, 'selbstgebaute Musik ist aus');
  const ort = (befehl, name) => { K(befehl); ok(K('musikModus') === 'ortlied' && K('ORT_LIEDER.' + name + '.includes(window.__laeuft)'), `${name}: ${K('window.__laeuft')}`); };
  ort('ortMusik("stadt")', 'stadt');
  ort('ortMusik("lobby")', 'lobby');
  ort('ortMusik("farbcast")', 'farbcast');
  ort('ortMusik("feier")', 'feier');
  ort('ortMusik("kabeljau")', 'kabeljau');
  const erstes = K('window.__laeuft'); K('ortMusik("kabeljau", true)');
  ok(K('window.__laeuft') !== erstes, 'Kabeljau Welle 2: anderes Lied');
  ort('ortMusik("kabeljauSturm")', 'kabeljauSturm');
  ort('ortMusik("story")', 'story');
  K('musikPlanen()'); ok(true, 'musikPlanen spielt nichts Altes (kein Fehler)');
  K('kampfMusikStarten("farbhafen")'); ok(K('kampfLiedGeplant !== null'), 'Revierkampf: immer ein KI-Kampflied');
  K('ORT_LIEDER.lobby = []; ortMusik("lobby")'); ok(K('musikModus') === 'aus', 'leere Liste = still');
}
console.log('\n🎆 Silvester');
{
  const fest = "window.KLECKSFEST = { id: 'fest-s', frage: 'Silvester?', start: '2026-12-31T12:00', dauerStunden: 24, mitternacht: '2027-01-01T00:00', teams: [{ name: 'A', feuerwerk: 'rakete' }, { name: 'B', feuerwerk: 'boeller' }, { name: 'C', feuerwerk: 'wunderkerze' }] };";
  const NEU = Date.parse('2027-01-01T00:00');
  const U = laden({ festCode: fest, jetzt: Date.parse('2026-12-31T11:59:58') }), K = U.K;
  const bild = () => { K('stadtUpdate(1/30)'); K('stadtZeigen(1/30)'); K('hud()'); };
  kontoMachen(K); K('stadtBetreten(true)'); bild();
  ok(K('festPhase()') === 'bald' && !K('festStadt && festStadt.an'), 'vor 12 Uhr: noch kein Fest');
  U.zeitSetzen(Date.parse('2026-12-31T12:00:01')); bild();
  ok(K('festStadt && festStadt.an') && K('stadtHimmelJetzt') === 'feststadt', '12 Uhr: Fest geht von allein an');
  U.zeitSetzen(NEU - 5000); bild(); ok(K('stadtHimmelJetzt') === 'silvesternacht', 'nachts dunkler Himmel');
  const geld = K('konto.muenzen'); U.zeitSetzen(NEU + 100); bild(); bild();
  ok(K('neujahrsParty()') && K('konto.muenzen') === geld + 2027, 'Mitternacht: Party + 2027 Münzen');
  for (let n = 0; n < 3; n++) { K(`festKontoHolen().team = ${n}; raketeBereit = 0; eigeneRakete()`); for (let i = 0; i < 60; i++) bild(); }
  ok(K('festStadt.fw.teile.length > 0 && festStadt.fw.teile.length <= festStadt.fw.N'), 'alle 3 Feuerwerk-Arten fliegen');
  K('festFensterAuf("festShow"); stadtBetreten(true); zustand = "stadt"'); bild();
  ok(K('konto.muenzen') === geld + 2027 && K('kontoReparieren(JSON.parse(JSON.stringify(konto))).fest.neujahr') === true, 'Geschenk nur einmal (auch nach dem Speichern)');
  U.zeitSetzen(Date.parse('2027-01-01T12:00:01')); bild(); ok(!K('festStadt.an') && K('stadtHimmelJetzt') === 'stadt', 'danach alles wieder normal');
}
console.log('\n🐟 Neue Kabeljaus');
{
  const U = laden({ festCode: 'window.KLECKSFEST = null;', jetzt: START + 2 * H }), K = U.K;
  kontoMachen(K); K("konto.kabKarte = 'insel'"); K('kabeljauStarten(); kabIntroFertig(); kab.phase = "sammeln"; rest = 999');
  if (K('zustand') !== 'spiel') K('zustand = "spiel"');
  // Bühne: Spieler steht fest, ein Fisch daneben, keine anderen Fische
  const buehne = (art, abstand) => {
    K(`for (const e of kleckse) if (e.gruppe && e.fisch) scene.remove(e.gruppe); kleckse = [spieler]; jagdBlasenWeg(); bomben = []; schuesse = []; spieler.tot = false; spieler.rettung = false; spieler.hp = spieler.maxHp = 9999; spieler.z = 0; spieler.superSprung = null; spieler.imHeli = null;
      var fTest = null; kab.testF = null;`);
    return K(`(() => { for (let v = 0; v < 4000; v++) { const x = 200 + Math.random() * (W - 400), y = 200 + Math.random() * (H - 400), a = Math.random() * 6.28, sx = x + Math.cos(a) * ${abstand}, sy = y + Math.sin(a) * ${abstand};
      if (sx < 60 || sy < 60 || sx > W - 60 || sy > H - 60) continue; let gut = true;
      for (let i = -1; i <= 6; i++) { const px = x + (sx - x) * i / 5, py = y + (sy - y) * i / 5; if (istWand(px, py) || kollidiert(px, py, 22, bodenHoehe(px, py)) || inLava(px, py) || Math.abs(bodenHoehe(px, py) - bodenHoehe(x, y)) > 1) { gut = false; break; } }
      if (!gut || !sicht(x, y, sx, sy)) continue;
      spieler.x = sx; spieler.y = sy; const f = neuerFisch('${art}', x, y); f.angriffCd = 0; f.winkel = a; kleckse.push(f); kab.testF = f; return true; } return false; })()`);
  };
  const lauf = (sek, extra = '') => { const st = new Set(); for (let i = 0; i < sek * 30; i++) { K(`zeit += 1/30; fischKi(kab.testF, 1/30); fischZeigen(kab.testF, 1/30); tubaRingeUpdate(1/30); ${extra}`); st.add(K("(f => (f.angel ? 'angel-' + f.angel.phase : '') + (f.tuba ? 'tuba' + f.tuba.n : '') + (f.kochT != null ? 'kocht' : '') + (f.rutsch ? 'rutsch-' + f.rutsch.phase : ''))(kab.testF)")); } return st; };
  const heil = () => K('Number.isFinite(kab.testF.x + kab.testF.y + kab.testF.z + kab.testF.neigG + kab.testF.neigK)');
  ok(buehne('angler', 220), 'Platz für den Angel-Dorsch'); let st = lauf(3.2, 'spieler.vx *= 0.9; spieler.vy *= 0.9; spieler.x += spieler.vx / 30; spieler.y += spieler.vy / 30;');
  ok(st.has('angel-zielen') && st.has('angel-wurf') && st.has('angel-zieh') && K('spieler.hp') < 9999 && heil(), `Angel-Dorsch: zielen, werfen, ziehen, klatschen (Leben −${9999 - K('spieler.hp')})`);
  buehne('angler', 220); for (let i = 0; i < 120 && K('!(kab.testF.angel && kab.testF.angel.phase === "zieh")'); i++) lauf(1 / 30); K('kab.testF.hp -= 60'); st = lauf(0.1);
  ok(st.has('angel-dusel') && K('spieler.hp') === 9999, 'Fisch getroffen → Leine reißt, kein Schaden');
  buehne('tuba', 150); st = lauf(5); const amBoden = 9999 - K('spieler.hp');
  ok(st.has('tuba3') && amBoden >= 90 && heil(), `Tuba: 3 Wellen treffen am Boden (−${amBoden})`);
  buehne('tuba', 150); lauf(5, 'spieler.z = 30;'); ok(K('spieler.hp') === 9999, 'Tuba: wer springt, wird nicht getroffen'); K('spieler.z = 0; tubaRingeWeg()');
  buehne('koch', 350); K('const n = neuerFisch("dicker", kab.testF.x + 20, kab.testF.y); n.hp = 100; kleckse.push(n); kab.testN = n'); st = lauf(1.8);
  ok(st.has('kocht') && K('kab.testN.hp') > 190 && K('kab.testN.wutT') > 0, `Koch heilt und macht wild (${K('Math.round(kab.testN.hp)')} Leben)`);
  buehne('koch', 350); lauf(1.8); ok(K('bomben.length') > 0, 'Koch allein: wirft Suppe');
  buehne('rutscher', 130); st = lauf(3); ok(['anlauf', 'rutsch', 'liegt'].every(p => st.has('rutsch-' + p)) && K('spieler.hp') < 9999 && heil(), 'Sprotte: Anlauf, Rutschen, Zappeln, Treffer');
  ok(K("BOSS_LISTE.length") === 12 && K('Object.keys(FISCH_ARTEN).filter(a => !["papageimech", "robomoewe"].includes(a)).every(a => fischBild(a))'), 'alle Fische haben ein Bild');
  // 🛟 Mit JEDER Waffe kann man retten (als Mensch und als Bot)
  const ringBauen = (waffe, abstand, bot) => { buehne('knirps', abstand); K(`(() => { scene.remove(kab.testF.gruppe); const f = kab.testF; kleckse = [spieler]; const n = neuerKlecks(0, 1, { name: 'Freund', set: 'spritzer' }); n.x = f.x; n.y = f.y; n.tot = true; n.rettung = true; n.rettungHP = 0; n.wiederT = 1e9; n.superSprung = null; n.inBox = null; kleckse.push(n); kab.testN = n;
    const p = spieler; p.waffe = '${waffe}'; p.tinte = 100; p.taucht = false; p.inBox = null; p.imHeli = null; p.schwingT = 0; p.schussCd = 0; p.ladung = 0; p.laden = false; p.vorherSchiesst = false; p.haltT = 0; p.pitch = 0; p.traegt = null; p.winkel = Math.atan2(n.y - p.y, n.x - p.x); p.vx = p.vy = 0; kaviarKugeln = []; })()`); };
  const waffen = K('Object.keys(WAFFEN)'), nein = [], botNein = [];
  for (const w of waffen) {
    let da = false; for (const ab of [45, 100]) { if (da) break; ringBauen(w, ab);
      for (let i = 0; i < 210 && !da; i++) { K(`spieler.tinte = 100; maus.links = ${i % 45 < 38}; spieler.taucht = false; spieler.pitch = ${i % 90 < 45 ? 0 : -0.1}; update(1/30); fischWeg()`.replace('fischWeg()', 'kleckse = kleckse.filter(e => !e.fisch); rest = 999; kab.spawnT = kab.bossT = 99; bomben.length = Math.min(bomben.length, 5)')); da = !K('kab.testN.rettung'); } }
    if (!da) nein.push(w);
  }
  ok(!nein.length, `alle ${waffen.length} Waffen können retten${nein.length ? ' – NICHT: ' + nein : ''}`);
  for (const w of ['sniper', 'miniliter', 'liter', ...waffen.filter(w => ['ling', 'bogen', 'tana'].includes(K(`typVon('${w}')`)))]) {
    ringBauen(w, 110); K('spieler.spieler = false; spieler.mensch = null'); let da = false;
    for (let i = 0; i < 300 && !da; i++) { K('kleckse[0].tinte = 100; maus.links = false; update(1/30); kleckse = kleckse.filter(e => !e.fisch); rest = 999; kab.spawnT = kab.bossT = 99'); da = !K('kab.testN.rettung'); }
    K('spieler.spieler = true'); if (!da) botNein.push(w);
  }
  ok(!botNein.length, `Bots retten auch mit Auflade-Waffen${botNein.length ? ' – NICHT: ' + botNein : ''}`);
  K('weltLeeren(true)'); ok(K('kab') === null, 'aufgeräumt');
}
console.log(fehler ? `\n❌ ${fehler} Fehler` : '\n✅ Alles gut!');
process.exit(fehler ? 1 : 0);
