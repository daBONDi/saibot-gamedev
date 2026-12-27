// node bauen-start.js <ordner für Seiten-Bilder>   (braucht playwright, Vorschau-Server auf :8080)
const { chromium } = require('playwright'), fs = require('fs'), Z = '/workspace/spiele/affenfangen/assets/models/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(), f = [];
  p.on('pageerror', e => f.push(e.stack.slice(0, 400))); p.on('console', m => { if (m.type() === 'error') f.push(m.text().slice(0, 200)); });
  await p.goto('http://localhost:8080/werkzeuge/blaster/bauen.html'); await p.waitForFunction(() => window.fertig, null, { timeout: 40000 });
  for (const v of [1, 2, 3, 4, 5]) { const r = await p.evaluate(v => blasterBauen(v), v), g = Buffer.from(r.glb, 'base64'); fs.writeFileSync(`${Z}blaster_v${v}.glb`, g); fs.writeFileSync(`${Z}blaster_v${v}.png`, Buffer.from(r.png, 'base64')); fs.writeFileSync(`${process.argv[2]}/seite${v}.png`, Buffer.from(r.seite, 'base64')); console.log(v, (g.length / 1e6).toFixed(2) + ' MB', r.n, 'Dreiecke', r.cm.join('×') + ' cm', 'Griff', r.hand); }
  console.log('FEHLER', f); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
