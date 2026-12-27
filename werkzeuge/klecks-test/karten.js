// 🗺️ Prüft die Karten im Spiel: alles erreichbar? Story-Sachen frei? Modell da?  Start: node werkzeuge/klecks-test/karten.js [karte …]
const { laden } = require('./umgebung'), fs = require('fs');
const U = laden({ festCode: 'window.KLECKSFEST = null;' }), K = U.K; let fehler = 0;
const ok = (b, was) => { console.log((b ? '  ✅ ' : '  ❌ ') + was); if (!b) fehler++; };
K('konto = neuesKonto("Tester", HAUTFARBEN[0], HAARFARBEN[0], "kurz"); konten.set(konto.name, konto)');
for (const id of process.argv.length > 2 ? process.argv.slice(2) : K('Object.keys(ARENEN)')) {
  K(`modus = 'match'; karteLaden('${id}')`);
  const r = K(`(() => { const st = 14, nx = Math.floor(W / st), ny = Math.floor(H / st), frei = (i, j) => { const x = i * st + 7, y = j * st + 7; return !istWand(x, y) && !inLava(x, y) && !kollidiert(x, y, 10, bodenHoehe(x, y)); };
    const da = new Uint8Array(nx * ny), q = [[Math.floor(BASIS[0].x / st), Math.floor(BASIS[0].y / st)]]; da[q[0][1] * nx + q[0][0]] = 1;
    while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= ny || da[v * nx + u] || !frei(u, v)) continue; let gut = true, h0 = bodenHoehe(i * st + 7, j * st + 7); for (let k = 1; k <= 7; k++) { const h1 = bodenHoehe((i + a * k / 7) * st + 7, (j + b * k / 7) * st + 7); if (h1 - h0 > STUFE_MAX) { gut = false; break; } h0 = h1; } if (gut) { da[v * nx + u] = 1; q.push([u, v]); } } }
    let alle = 0, gut = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (frei(i, j)) { alle++; gut += da[j * nx + i]; }
    const hin = (x, y) => da[Math.floor(y / st) * nx + Math.floor(x / st)] === 1, schlecht = [];
    for (const L of STORY_LEVELS) if (L.karte === '${id}') for (const p of [...(L.items || []), ...(L.ziel && L.ziel.length ? [L.ziel] : []), ...(Array.isArray(L.ziele) ? L.ziele : [])]) if (!hin(p[0] * KS, p[1] * KS)) schlecht.push(L.id + ' ' + p[0] + ',' + p[1]);
    for (const L of STORY_LEVELS) if (L.karte === '${id}') for (const p of L.kameras || []) if (istWand(p[0] * KS, p[1] * KS)) schlecht.push(L.id + ' Kamera ' + p[0] + ',' + p[1]);
    const k = KORB_ORTE['${id}']; return { p: gut / alle, b: hin(BASIS[1].x, BASIS[1].y), schlecht, korb: k ? hin(k.x, k.y) && bodenHoehe(k.x, k.y) >= 30 : true }; })()`);
  ok(r.b && r.p > 0.94, `${id}: ${Math.round(r.p * 100)} % zu Fuß erreichbar, beide Starts verbunden`);
  ok(!r.schlecht.length, `${id}: Story-Sachen erreichbar ${r.schlecht.join(' | ')}`); if (!r.korb) ok(false, `${id}: Kaviar-Behälter`);
  ok(fs.existsSync(__dirname + '/../../spiele/klecks/assets/maps/' + id + '.glb'), `${id}: 3D-Modell da`);
}
if (process.argv.length < 3) {   // alle Story-Level und Kabeljau-Karten kurz anspielen
  const lauf = sek => { for (let i = 0; i < sek * 30; i++) { if (K('zustand') === 'intro') K('introEnde()'); K('update(1/30)'); if (i % 10 === 0) K('welt3D(1/30); hud()'); } };
  for (const id of K('STORY_LEVELS.map(l => l.id)')) { let f = ''; try { K(`storyLevelStarten(STORY_LEVELS.find(l => l.id === '${id}'))`); lauf(8); if (K('istWand(spieler.x, spieler.y)')) f = 'Spieler steckt in der Wand'; } catch (e) { f = e.stack.split('\n').slice(0, 3).join(' '); } ok(!f, `Story ${id} läuft ${f}`); try { K('storyAufraeumen()'); } catch (e) { ok(false, 'aufräumen ' + e.message); } }
  for (const id of K('KABELJAU_KARTEN')) { let f = ''; try { K(`konto.kabKarte = '${id}'; kabeljauStarten()`); lauf(35); if (K('karte') !== id) f = 'falsche Karte'; } catch (e) { f = e.stack.split('\n').slice(0, 3).join(' '); } ok(!f, `Kabeljau Run ${id} läuft (${K('kleckse.filter(e => e.fisch).length')} Fische) ${f}`); K('kabeljauAufraeumen()'); }
}
console.log(fehler ? `❌ ${fehler} Fehler` : '✅ Alles gut!'); process.exit(fehler ? 1 : 0);
