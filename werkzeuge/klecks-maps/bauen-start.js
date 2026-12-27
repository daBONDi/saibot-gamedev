// Startet den Bau im unsichtbaren Browser:  V=2 node bauen-start.js <ordner für Nah-Bilder> [karte …]   (V=1 oder 2, baut nur diese Version)   (braucht playwright)
const { chromium } = require('playwright'), fs = require('fs'); const V = +process.env.V || 1, Z = '/workspace/spiele/klecks/assets/models/karten/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  const f = []; p.on('pageerror', e => f.push(e.stack.slice(0, 500))); p.on('console', m => { if (['error', 'warning'].includes(m.type())) f.push(m.text().slice(0, 200)); });
  await p.goto('http://localhost:8080/werkzeuge/klecks-maps/bauen.html'); await p.waitForFunction(() => window.fertig, null, { timeout: 40000 });
  const alle = await p.evaluate(() => 0) || await p.evaluate(v => Object.keys(v === 2 ? NEUE_KARTEN2 : NEUE_KARTEN), V); fs.mkdirSync(Z, { recursive: true });
  if (process.env.SPIEL) { const M = '/workspace/spiele/klecks/assets/maps/'; fs.mkdirSync(M, { recursive: true }); for (const id of await p.evaluate(() => Object.keys(NEUE_KARTEN))) { const g = Buffer.from(await p.evaluate(i => spielModell(i, NEUE_KARTEN2[i] ? 2 : 1), id), 'base64'); fs.writeFileSync(M + id + '.glb', g); console.log(id, (g.length / 1e6).toFixed(2) + ' MB'); } console.log('FEHLER', f.filter(x => !/normalized|GPU|GL Driver/.test(x)).slice(0, 5)); await b.close(); return; }   // SPIEL=1: Modelle fürs Spiel
  for (const id of process.argv.length > 3 ? process.argv.slice(3) : alle) { try { const r = await p.evaluate(([i, v]) => karteBauen(i, v), [id, V]); const g = Buffer.from(r.glb, 'base64'); fs.writeFileSync(Z + id + '_v' + V + '.glb', g); fs.writeFileSync(Z + id + '_v' + V + '.png', Buffer.from(r.png, 'base64')); fs.writeFileSync(process.argv[2] + '/nah_' + id + '.png', Buffer.from(r.nah, 'base64')); console.log(id, (g.length / 1e6).toFixed(1) + ' MB', r.dreiecke); } catch (e) { console.log('❌', id, e.message.slice(0, 500)); } }
  console.log('FEHLER', [...new Set(f)].filter(x => !/GPU stall|GL Driver/.test(x)).slice(0, 6)); await b.close();
})();
