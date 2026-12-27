// 🧪 Prüft die neuen Karten mit dem echten Spiel-Code: kommt man überall hin? sind Starts und Kaviar-Behälter frei? malen die Bots?
// node werkzeuge/klecks-maps/pruefen.js [karte]
const fs = require('fs'), path = require('path'), os = require('os');
require('./karten.js'); require('./karten2.js');
if (process.env.V === '2') NEUE_KARTEN = NEUE_KARTEN2;   // V=2 node pruefen.js  → prüft die v2
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'klecksmaps-')), T = path.join(dir, 'werkzeuge/klecks-test'), S = path.join(dir, 'spiele/klecks');
fs.mkdirSync(T, { recursive: true }); fs.mkdirSync(S, { recursive: true });
fs.copyFileSync(__dirname + '/../klecks-test/umgebung.js', T + '/umgebung.js');
let h = fs.readFileSync(__dirname + '/../../spiele/klecks/index.html', 'utf8');
const m = "const RAMPE_SPIEGEL = {"; if (h.split(m).length !== 2) throw new Error('Stelle nicht gefunden');
h = h.replace(m, `for (const [id, n] of Object.entries(NEUE_KARTEN)) { const a = ARENEN[id]; a.waende = spiegel([...n.waende, ...n.klettern.map(k => [k[0], k[1], k[2], k[3], k[5]])]); a.zonen = n.zonen; a.lava = n.zonen.filter(z => z.art === 'lava' || z.art === 'meer'); STUFEN_DATEN[id] = n.stufen; KLETTER_BLOECKE[id] = n.klettern; }\n` + m);
fs.writeFileSync(S + '/index.html', h);
const { laden } = require(T + '/umgebung.js');
const ZONEN = JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(NEUE_KARTEN).map(([k, n]) => [k, n.zonen]))));   // Kopie: das Spiel vergrößert die Zonen beim Laden
let fehler = 0;
for (const id of Object.keys(NEUE_KARTEN)) {
  if (process.argv[2] && process.argv[2] !== id) continue;
  const U = laden({ festCode: 'window.KLECKSFEST = null;' }), K = U.K, N = NEUE_KARTEN[id];
  K('konto = neuesKonto("Tester", HAUTFARBEN[0], HAARFARBEN[0], "kurz"); konten.set(konto.name, konto)');
  K(`modus = 'match'; karteLaden('${id}')`);
  const r = K(`(() => { const st = 14, nx = Math.floor(W / st), ny = Math.floor(H / st), frei = (i, j) => { const x = i * st + 7, y = j * st + 7; return !istWand(x, y) && !inLava(x, y) && !kollidiert(x, y, 10, bodenHoehe(x, y)); };
    const da = new Uint8Array(nx * ny), q = []; const s = [Math.floor(BASIS[0].x / st), Math.floor(BASIS[0].y / st)]; q.push(s); da[s[1] * nx + s[0]] = 1;
    while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= ny || da[v * nx + u] || !frei(u, v)) continue;
        let ok = true, h0 = bodenHoehe(i * st + 7, j * st + 7); for (let k = 1; k <= 7; k++) { const x = (i + a * k / 7) * st + 7, y = (j + b * k / 7) * st + 7, h1 = bodenHoehe(x, y); if (h1 - h0 > STUFE_MAX) { ok = false; break; } h0 = h1; } if (!ok) continue; da[v * nx + u] = 1; q.push([u, v]); } }
    let alle = 0, zu = 0; const loch = {}; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (frei(i, j)) { alle++; if (!da[j * nx + i]) { zu++; const k = Math.round((i * st + 7) / KS / 100) * 100 + ',' + Math.round((j * st + 7) / KS / 100) * 100 + ' h' + Math.round(bodenHoehe(i * st + 7, j * st + 7)); loch[k] = (loch[k] || 0) + 1; } }
    const b1 = da[Math.floor(BASIS[1].y / st) * nx + Math.floor(BASIS[1].x / st)];
    return { alle, zu, b1, loch: Object.entries(loch).sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e.join('×')) }; })()`);
  // Verstecke dürfen nicht auf Rampen oder in Sprungpads/Lava stehen
  const beide = l => l.flatMap(q => q[q.length - 1] === false ? [q] : [q, [1600 - q[0] - q[2], ...q.slice(1)]]), trifft = (a, b) => a[0] < b[0] + b[2] - 1 && b[0] < a[0] + a[2] - 1 && a[1] < b[1] + b[3] - 1 && b[1] < a[1] + a[3] - 1;
  const stoert = []; for (const w of beide(N.waende)) { for (const q of [[0, 380, 270, 240], [1330, 380, 270, 240], ...beide(N.stufen.filter(s => s[5]))]) if (trifft(w, q)) stoert.push(w.slice(0, 4) + ' auf Rampe ' + q.slice(0, 4)); for (const z of ZONEN[id]) { const q = z.r ? [z.x - z.r, z.y - z.r, 2 * z.r, 2 * z.r] : [z.x, z.y, z.w, z.h]; if (trifft(w, q)) stoert.push(w.slice(0, 4) + ' in ' + z.art); } }
  const flaeche = beide(N.stufen.filter(s => !s[5])).filter(s => s[4] >= 60).reduce((s, q) => s + q[2] * q[3], 0);
  let text = `${id}: ${beide(N.waende).length} Verstecke, ${Math.round(flaeche / 1000)}k Fläche ab Höhe 60, ${stoert.length ? '⚠️ ' + stoert.join(' ; ') + ', ' : ''} ${100 - Math.round(r.zu / r.alle * 100)} % zu Fuß erreichbar`, ok = !!r.b1;
  if (!r.b1) text += ' ❌ anderes Team nicht erreichbar';
  if (r.zu) text += ` (nur klettern/zu: ${r.loch.join(' | ')})`;
  if (N.korb) { const k = K(`(() => { const x = ${N.korb[0]} * KS, y = ${N.korb[1]} * KS; let n = 0; for (let v = 0; v < 400; v++) { const fx = W * 0.5 + Math.random() * (W * 0.5 - 30), fy = 40 + Math.random() * (H - 80); if (!istWand(fx, fy) && !inLava(fx, fy) && !kollidiert(fx, fy, 18, bodenHoehe(fx, fy)) && lavaNah(fx, fy, 70)) n++; } return [bodenHoehe(x, y), istWand(x, y), n]; })()`); if (k[1] || k[0] < 30 || k[2] < 10) ok = false; text += ` · Behälter auf Höhe ${k[0]}, Fisch-Strände ${k[2]}/400`; }
  if (!K(`ARENEN['${id}'].nurKabeljau || ARENEN['${id}'].nurStory`)) {
    K(`spielArt = 'revier'; mp.karteWahl = '${id}'; lobbyBetreten(); neueRunde(); if (zustand === 'intro') introEnde()`);
    if (K('karte') !== id) { K(`karteLaden('${id}')`); }
    let tote = 0; for (let i = 0; i < 60 * 30; i++) K('update(1/30)');
    const z = K('zaehler.map(v => v / flaeche)'), lava = K('kleckse.map(e => e.tode).join()');
    text += ` · Bots malen in 60 s: ${Math.round((z[1] + z[2]) * 100)} % (Karte ${K('karte')}, Tode ${lava})`; if (z[1] + z[2] < 0.2) ok = false;
  }
  console.log((ok ? '✅ ' : '❌ ') + text); if (!ok) fehler++;
}
fs.rmSync(dir, { recursive: true });
process.exit(fehler ? 1 : 0);
