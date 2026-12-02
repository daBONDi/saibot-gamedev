'use strict';
// ===== 🛍️ Cosmetics (Idee von Tobias) =====
// Hüte, Gesicht, Halsschmuck und Haustiere (die dir folgen und die man streicheln kann!)
// Bezahlt wird mit 🪙 Wolltalern – die gibt es nach jedem Spiel. Besondere Sachen gibt es nur für 🏆 Erfolge.
// (Diese Datei wird NACH spiel.js geladen und benutzt dessen Zeichen-Helfer: ctx, ellipse, dreieck, text ...)

// d3 = So sieht es in 3D aus (einfache Formen)
const KOSMETIK = [
  // 🎩 Hüte & Mützen
  { id: 'partyhut',     slot: 'hut', e: '🥳', name: 'Partyhut',        preis: 30,  d3: { form: 'kegel', f: '#ff6bd6', f2: '#ffe066' } },
  { id: 'muetze',       slot: 'hut', e: '🧶', name: 'Wollmütze',       preis: 40,  d3: { form: 'kuppel', f: '#4aa3ff', f2: '#ffffff' } },
  { id: 'blumenkranz',  slot: 'hut', e: '🌸', name: 'Blumenkranz',     preis: 50,  d3: { form: 'ring', f: '#7cc96b', f2: '#ff7bb5' } },
  { id: 'zylinder',     slot: 'hut', e: '🎩', name: 'Zylinder',        preis: 60,  d3: { form: 'zylinder', f: '#222222', f2: '#d33333' } },
  { id: 'weihnacht',    slot: 'hut', e: '🎅', name: 'Weihnachtsmütze', preis: 70,  d3: { form: 'kegel', f: '#e0303a', f2: '#ffffff' } },
  { id: 'cowboy',       slot: 'hut', e: '🤠', name: 'Cowboyhut',       preis: 80,  d3: { form: 'krempe', f: '#a0632f', f2: '#5a3417' } },
  { id: 'pirat',        slot: 'hut', e: '🏴‍☠️', name: 'Piratenhut',      preis: 100, d3: { form: 'krempe', f: '#1b1b1b', f2: '#ffffff' } },
  { id: 'propeller',    slot: 'hut', e: '🚁', name: 'Propellermütze',  preis: 120, d3: { form: 'kuppel', f: '#ffd23f', f2: '#ff4d4d', propeller: true } },
  { id: 'krone',        slot: 'hut', e: '👑', name: 'Krone',           preis: 200, d3: { form: 'krone', f: '#ffcc33', f2: '#ff3355' } },
  { id: 'heiligenschein', slot: 'hut', e: '😇', name: 'Heiligenschein', erfolg: 'schafSieger', d3: { form: 'schein', f: '#ffe680' } },
  { id: 'wolfsohren',   slot: 'hut', e: '🐺', name: 'Wolfsohren',      erfolg: 'wolfSieger', d3: { form: 'ohren', f: '#6b6575', f2: '#ffb3c6' } },
  { id: 'kochmuetze',   slot: 'hut', e: '👨‍🍳', name: 'Kochmütze',       erfolg: 'schlachter', d3: { form: 'zylinder', f: '#ffffff', f2: '#eeeeee', puff: true } },
  { id: 'detektiv',     slot: 'hut', e: '🕵️', name: 'Detektivhut',     erfolg: 'detektiv', d3: { form: 'krempe', f: '#9b7b4f', f2: '#6b5233' } },
  { id: 'helm',         slot: 'hut', e: '👷', name: 'Bauarbeiterhelm', erfolg: 'fleissig', d3: { form: 'kuppel', f: '#ffb000', f2: '#ffb000' } },
  { id: 'mondkrone',    slot: 'hut', e: '🌕', name: 'Mondkrone',       erfolg: 'werwolf', d3: { form: 'krone', f: '#c9d4ff', f2: '#ffe680' } },
  { id: 'stirnlampe',   slot: 'hut', e: '🔦', name: 'Stirnlampe',      erfolg: 'ueberlebt', d3: { form: 'lampe', f: '#333333', f2: '#fff7b0' } },
  // 🕶️ Brillen & Gesicht
  { id: 'nerdbrille',   slot: 'gesicht', e: '🤓', name: 'Nerdbrille',    preis: 30, d3: { form: 'brille', f: '#222222' } },
  { id: 'clownsnase',   slot: 'gesicht', e: '🤡', name: 'Clownsnase',    preis: 35, d3: { form: 'nase', f: '#ff2a2a' } },
  { id: 'sonnenbrille', slot: 'gesicht', e: '😎', name: 'Sonnenbrille',  preis: 40, d3: { form: 'brille', f: '#111111' } },
  { id: 'schnurrbart',  slot: 'gesicht', e: '🥸', name: 'Schnurrbart',   preis: 50, d3: { form: 'bart', f: '#3a2414' } },
  { id: 'augenklappe',  slot: 'gesicht', e: '🏴‍☠️', name: 'Augenklappe',   preis: 60, d3: { form: 'klappe', f: '#111111' } },
  { id: 'monokel',      slot: 'gesicht', e: '🧐', name: 'Monokel',       preis: 70, d3: { form: 'monokel', f: '#ffcc33' } },
  { id: 'herzbrille',   slot: 'gesicht', e: '😍', name: 'Herzbrille',    preis: 80, d3: { form: 'brille', f: '#ff4f9a' } },
  { id: 'ziegenbart',   slot: 'gesicht', e: '🐐', name: 'Ziegenbart',    erfolg: 'ziege', d3: { form: 'ziegenbart', f: '#d8c8a0' } },
  // 🧣 Halsschmuck
  { id: 'fliege',       slot: 'hals', e: '🎀', name: 'Fliege',          preis: 30,  d3: { form: 'fliege', f: '#e0303a' } },
  { id: 'schal',        slot: 'hals', e: '🧣', name: 'Schal',           preis: 40,  d3: { form: 'ring', f: '#e85d2a', f2: '#ffd166' } },
  { id: 'krawatte',     slot: 'hals', e: '👔', name: 'Krawatte',        preis: 45,  d3: { form: 'krawatte', f: '#2f6fe0' } },
  { id: 'glocke',       slot: 'hals', e: '🔔', name: 'Kuhglocke',       preis: 50,  d3: { form: 'glocke', f: '#8a4b25', f2: '#ffcc33' } },
  { id: 'perlen',       slot: 'hals', e: '📿', name: 'Perlenkette',     preis: 90,  d3: { form: 'ring', f: '#f5f0ff', f2: '#f5f0ff' } },
  { id: 'umhang',       slot: 'hals', e: '🦸', name: 'Heldenumhang',    preis: 150, d3: { form: 'umhang', f: '#d62828' } },
  { id: 'medaille',     slot: 'hals', e: '🏅', name: 'Goldmedaille',    erfolg: 'veteran', d3: { form: 'medaille', f: '#2f6fe0', f2: '#ffcc33' } },
  { id: 'sheriffstern', slot: 'hals', e: '⭐', name: 'Sheriffstern',    erfolg: 'cowboy', d3: { form: 'medaille', f: '#a0632f', f2: '#ffcc33' } },
  { id: 'knochenkette', slot: 'hals', e: '🦴', name: 'Knochenkette',    erfolg: 'vielfrass', d3: { form: 'ring', f: '#5a3417', f2: '#f5f0e0' } },
  // 🐾 Haustiere
  { id: 'kueken',       slot: 'tier', e: '🐥', name: 'Küken',           preis: 100, d3: { f: '#ffe14d', k: '#ffe14d', extra: 'schnabel', g: 0.7 } },
  { id: 'frosch',       slot: 'tier', e: '🐸', name: 'Frosch',          preis: 120, d3: { f: '#5cc94a', k: '#5cc94a', extra: 'glubsch', g: 0.8 } },
  { id: 'hase',         slot: 'tier', e: '🐰', name: 'Hase',            preis: 130, d3: { f: '#f2f2f2', k: '#f2f2f2', extra: 'lang', g: 0.9 } },
  { id: 'igel',         slot: 'tier', e: '🦔', name: 'Igel',            preis: 140, d3: { f: '#6b4a2b', k: '#e8cfa8', extra: 'stacheln', g: 0.8 } },
  { id: 'katze',        slot: 'tier', e: '🐱', name: 'Katze',           preis: 150, d3: { f: '#f29a3a', k: '#f29a3a', extra: 'spitz', g: 1 } },
  { id: 'hund',         slot: 'tier', e: '🐶', name: 'Hund',            preis: 150, d3: { f: '#b07a45', k: '#b07a45', extra: 'schlapp', g: 1.1 } },
  { id: 'schildkroete', slot: 'tier', e: '🐢', name: 'Schildkröte',     preis: 160, d3: { f: '#3f8f3a', k: '#9bd47a', extra: 'panzer', g: 0.9 } },
  { id: 'drache',       slot: 'tier', e: '🐉', name: 'Mini-Drache',     erfolg: 'kuschler', d3: { f: '#9b5de5', k: '#9b5de5', extra: 'fluegel', g: 1 } },
];
const KOSMETIK_ID = Object.fromEntries(KOSMETIK.map(k => [k.id, k]));
const KOSMETIK_SLOTS = ['hut', 'gesicht', 'hals', 'tier'];

// 🏆 Erfolge: schalten besondere Sachen frei (+ 50 Wolltaler Bonus)
const ERFOLG_BONUS = 50;
const ERFOLGE = [
  { id: 'veteran',     name: 'Alter Hase',       text: 'Spiele 10 Spiele',                     stat: 'spiele',        ziel: 10 },
  { id: 'schafSieger', name: 'Braves Schaf',     text: 'Gewinne 5-mal als Schaf',              stat: 'siegeSchaf',    ziel: 5 },
  { id: 'wolfSieger',  name: 'Böser Wolf',       text: 'Gewinne 3-mal als Wolf',               stat: 'siegeWolf',     ziel: 3 },
  { id: 'ziege',       name: 'Meck-Meck',        text: 'Gewinne als Ziege',                    stat: 'siegeZiege',    ziel: 1 },
  { id: 'fleissig',    name: 'Fleißiges Schaf',  text: 'Erledige 30 Aufgaben',                 stat: 'aufgaben',      ziel: 30 },
  { id: 'detektiv',    name: 'Meisterdetektiv',  text: 'Wirf 3-mal einen Wolf raus (deine Stimme!)', stat: 'wolfErwischt', ziel: 3 },
  { id: 'vielfrass',   name: 'Vielfraß',         text: 'Friss 15 Schafe',                      stat: 'gefressen',     ziel: 15 },
  { id: 'schlachter',  name: 'Chefkoch',         text: 'Errate als Schlachter 3 Rollen',       stat: 'geraten',       ziel: 3 },
  { id: 'cowboy',      name: 'Sheriff',          text: 'Fang einen Wolf mit dem Lasso',        stat: 'lassoWolf',     ziel: 1 },
  { id: 'werwolf',     name: 'Mondheuler',       text: 'Gewinne die Werwolf-Jagd als Werwolf', stat: 'jagdWerwolf',   ziel: 1 },
  { id: 'ueberlebt',   name: 'Nachtwanderer',    text: 'Überlebe 3-mal die Werwolf-Jagd',      stat: 'jagdUeberlebt', ziel: 3 },
  { id: 'kuschler',    name: 'Kuschelmonster',   text: 'Streichle 25-mal ein Haustier',        stat: 'streicheln',    ziel: 25 },
];
const erfolgVon = id => ERFOLGE.find(e => e.id === id);
const erfolgItem = id => KOSMETIK.find(k => k.erfolg === id);

// ===== Speichern =====
const KOSMETIK_SPEICHER = 'schafspelz-kosmetik';
let kosmo = { taler: 50, besitz: [], an: {}, stats: {}, erfolge: [] };   // 50 Wolltaler zum Start – damit du gleich was kaufen kannst!
try {
  const g = JSON.parse(localStorage.getItem(KOSMETIK_SPEICHER) || 'null');
  if (g && typeof g === 'object') kosmo = {
    taler: Math.max(0, Number(g.taler) || 0),
    besitz: Array.isArray(g.besitz) ? g.besitz.filter(id => KOSMETIK_ID[id]) : [],
    an: outfitPruefen(g.an),
    stats: g.stats && typeof g.stats === 'object' ? g.stats : {},
    erfolge: Array.isArray(g.erfolge) ? g.erfolge.filter(erfolgVon) : [],
  };
} catch (e) { /* egal */ }
function kosmetikSpeichern() { try { localStorage.setItem(KOSMETIK_SPEICHER, JSON.stringify(kosmo)); } catch (e) { /* egal */ } }
let kosmoRunde = {};   // Was hast du in DIESEM Spiel geschafft? (für die Wolltaler)
function kosmetikRundeNeu() { kosmoRunde = {}; }

// Nur echte Sachen, jede am richtigen Platz (z. B. was ein Mitspieler schickt)
function outfitPruefen(o) {
  const neu = {};
  if (!o || typeof o !== 'object') return neu;
  for (const slot of KOSMETIK_SLOTS) {
    const k = KOSMETIK_ID[o[slot]];
    if (k && k.slot === slot) neu[slot] = k.id;
  }
  return neu;
}
function meinOutfit() {
  const o = outfitPruefen(kosmo.an);
  for (const slot of KOSMETIK_SLOTS) if (o[slot] && !kosmo.besitz.includes(o[slot])) delete o[slot];
  return o;
}
// Computer-Schafe ziehen sich auch was an
function zufallsOutfit() {
  const o = {};
  const chance = { hut: 0.45, gesicht: 0.25, hals: 0.3, tier: 0.2 };
  for (const slot of KOSMETIK_SLOTS) {
    if (Math.random() < chance[slot]) o[slot] = zufall(KOSMETIK.filter(k => k.slot === slot)).id;
  }
  return o;
}

// Etwas geschafft! (zählt für die Erfolge UND für die Wolltaler dieses Spiels)
function kosmetikPunkt(stat, n = 1) {
  kosmo.stats[stat] = (kosmo.stats[stat] || 0) + n;
  kosmoRunde[stat] = (kosmoRunde[stat] || 0) + n;
}
// Spiel vorbei: Wolltaler verteilen + neue Erfolge prüfen
function kosmetikSpielEnde(gewonnen) {
  const jagd = !!E.jagd;
  kosmetikPunkt('spiele');
  if (gewonnen) {
    if (spieler.rolle === 'ziege') kosmetikPunkt('siegeZiege');
    else if (spielerIstWolf) kosmetikPunkt(jagd ? 'jagdWerwolf' : 'siegeWolf');
    else if (jagd) { if (spieler.lebt) kosmetikPunkt('jagdUeberlebt'); }
    else kosmetikPunkt('siegeSchaf');
  }
  const r = kosmoRunde;
  const teile = [['Mitgespielt', 10]];
  if (gewonnen) teile.push(['Gewonnen', 15]);
  if (r.aufgaben) teile.push([`${r.aufgaben} Aufgaben`, r.aufgaben * 2]);
  if (r.gefressen) teile.push([`${r.gefressen} gefressen`, r.gefressen * 4]);
  if (r.geraten) teile.push([`${r.geraten} erraten`, r.geraten * 5]);
  if (r.lassoWolf) teile.push(['Lasso-Wolf', r.lassoWolf * 5]);
  if (r.wolfErwischt) teile.push(['Wolf erwischt', r.wolfErwischt * 5]);
  let taler = teile.reduce((a, t) => a + t[1], 0);
  const neu = [];
  for (const e of ERFOLGE) {
    if (kosmo.erfolge.includes(e.id) || (kosmo.stats[e.stat] || 0) < e.ziel) continue;
    kosmo.erfolge.push(e.id);
    const item = erfolgItem(e.id);
    if (item && !kosmo.besitz.includes(item.id)) kosmo.besitz.push(item.id);
    taler += ERFOLG_BONUS;
    neu.push(e);
  }
  kosmo.taler += taler;
  kosmetikSpeichern();
  kosmetikRundeNeu();
  return { taler, teile, neu };
}
// Auf dem Endbildschirm: Was hast du bekommen?
function zeichneBelohnung(b) {
  if (!b) return;
  text(`🪙 +${b.taler} Wolltaler  (jetzt ${kosmo.taler})`, W / 2, 540, 20, '#ffd166');
  if (b.neu.length) {
    const e = b.neu[Math.floor(zeit / 2.5) % b.neu.length], item = erfolgItem(e.id);
    const puls = 1 + Math.sin(zeit * 6) * 0.04;
    ctx.save(); ctx.translate(W / 2, 572); ctx.scale(puls, puls);
    text(`🏆 Neuer Erfolg: ${e.name}!${item ? `  Freigeschaltet: ${item.e} ${item.name}` : ''}`, 0, 0, 17, '#4ade80');
    ctx.restore();
  } else {
    text(b.teile.map(t => `${t[0]} +${t[1]}`).join(' · '), W / 2, 568, 13, '#c9c3ff', 'center', false);
  }
}

// ===== 2D: Sachen am Schaf zeichnen =====
// Wird in zeichneSchafKoerper aufgerufen (Ursprung = Mitte vom Schaf). pass: 'hinten' (vor dem Körper) oder 'vorne'
function zeichneOutfit(o, r, pass) {
  if (!o) return;
  ctx.save();
  ctx.translate(r * 21, -7); ctx.scale(r, 1);   // Jetzt: 0,0 = Kopfmitte, das Schaf schaut nach rechts
  if (pass === 'hinten') { if (o.hals === 'umhang') zeichneUmhang(); }
  else {
    if (o.hals && o.hals !== 'umhang') zeichneHals(o.hals);
    if (o.hals === 'umhang') { ctx.fillStyle = '#ffcc33'; ellipse(-6, 8, 3, 3); ctx.fill(); }   // Umhang-Knopf
    if (o.gesicht) zeichneGesicht(o.gesicht);
    if (o.hut) zeichneHut(o.hut);
  }
  ctx.restore();
}
function zeichneUmhang() {
  const w = Math.sin(zeit * 6) * 3;
  ctx.fillStyle = '#a81e1e';
  ctx.beginPath(); ctx.moveTo(-4, 4); ctx.quadraticCurveTo(-30, -6 + w, -58, 6 + w); ctx.lineTo(-52, 22 - w); ctx.quadraticCurveTo(-30, 18, -8, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d62828';
  ctx.beginPath(); ctx.moveTo(-4, 2); ctx.quadraticCurveTo(-30, -10 + w, -56, 2 + w); ctx.lineTo(-50, 16 - w); ctx.quadraticCurveTo(-30, 12, -8, 10); ctx.closePath(); ctx.fill();
}
function pompon(x, y, r, f) { ctx.fillStyle = f; ellipse(x, y, r, r); ctx.fill(); }
function zeichneHut(id) {
  const c = ctx;
  switch (id) {
    case 'partyhut':
      c.fillStyle = '#ff6bd6'; dreieck(-8, -9, 8, -9, 1, -32);
      c.fillStyle = '#ffe066'; dreieck(-4.5, -17, 5.5, -17, 3, -22); dreieck(-6.5, -12, 7, -12, 5.5, -14);
      pompon(1, -33, 3.5, '#4adede'); break;
    case 'muetze':
      c.fillStyle = '#4aa3ff'; c.beginPath(); c.ellipse(0, -9, 11, 10, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(-11, -11, 22, 4); pompon(0, -20, 4, '#ffffff'); break;
    case 'blumenkranz':
      c.fillStyle = '#5aa84a'; c.fillRect(-10, -13, 20, 3);
      ['#ff7bb5', '#ffe066', '#8fd3ff', '#ff7bb5', '#c9a0ff'].forEach((f, i) => { pompon(-9 + i * 4.5, -13 + (i % 2) * 1.5, 3, f); pompon(-9 + i * 4.5, -13 + (i % 2) * 1.5, 1.1, '#fff6a0'); });
      break;
    case 'zylinder':
      c.fillStyle = '#222'; c.fillRect(-14, -13, 28, 4); c.fillRect(-8, -33, 16, 21);
      c.fillStyle = '#d33333'; c.fillRect(-8, -17, 16, 4); break;
    case 'weihnacht': {
      const w = Math.sin(zeit * 3) * 2;
      c.fillStyle = '#e0303a'; c.beginPath(); c.moveTo(-10, -10); c.quadraticCurveTo(-2, -36, -16 + w, -30); c.lineTo(10, -10); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-11, -13, 22, 5); pompon(-16 + w, -30, 4, '#fff'); break;
    }
    case 'cowboy':
      c.fillStyle = '#5a3417'; c.beginPath(); c.ellipse(0, -11, 17, 4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a0632f'; rundesRechteck(-8, -25, 16, 14, 5); c.fill();
      c.beginPath(); c.ellipse(0, -12, 16, 3, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#5a3417'; c.fillRect(-8, -15, 16, 3); break;
    case 'pirat':
      c.fillStyle = '#1b1b1b'; c.beginPath(); c.moveTo(-17, -10); c.quadraticCurveTo(0, -36, 17, -10); c.quadraticCurveTo(0, -16, -17, -10); c.fill();
      pompon(0, -20, 3.5, '#fff'); c.fillStyle = '#1b1b1b'; c.fillRect(-1.6, -20, 1.2, 1.2); c.fillRect(0.6, -20, 1.2, 1.2);
      c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -14); c.lineTo(4, -17); c.moveTo(4, -14); c.lineTo(-4, -17); c.stroke(); break;
    case 'propeller': {
      c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(0, -10, 11, 8, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#ff4d4d'; c.beginPath(); c.ellipse(0, -10, 11, 8, 0, Math.PI, Math.PI * 1.33); c.lineTo(0, -10); c.fill();
      c.fillStyle = '#4a7bff'; c.beginPath(); c.ellipse(0, -10, 11, 8, 0, Math.PI * 1.66, 0); c.lineTo(0, -10); c.fill();
      c.fillStyle = '#333'; c.fillRect(-1, -22, 2, 5);
      const s = Math.sin(zeit * 25) * 14;
      c.fillStyle = '#ff4d4d'; c.beginPath(); c.ellipse(0, -22, Math.abs(s), 2.2, 0, 0, Math.PI * 2); c.fill(); break;
    }
    case 'krone':
      c.fillStyle = '#ffcc33';
      c.beginPath(); c.moveTo(-10, -10); c.lineTo(-10, -22); c.lineTo(-5, -15); c.lineTo(0, -25); c.lineTo(5, -15); c.lineTo(10, -22); c.lineTo(10, -10); c.closePath(); c.fill();
      pompon(0, -14, 2.2, '#ff3355'); pompon(-6, -12.5, 1.5, '#4adede'); pompon(6, -12.5, 1.5, '#4ade80'); break;
    case 'heiligenschein':
      c.save(); c.shadowColor = '#fff6a0'; c.shadowBlur = 10;
      c.strokeStyle = '#ffe680'; c.lineWidth = 3; c.beginPath(); c.ellipse(-1, -24 + Math.sin(zeit * 3) * 1.5, 11, 3.5, 0, 0, Math.PI * 2); c.stroke();
      c.restore(); break;
    case 'wolfsohren':
      c.fillStyle = '#6b6575'; dreieck(-9, -8, -3, -9, -7, -24); dreieck(2, -10, 9, -8, 6, -25);
      c.fillStyle = '#ffb3c6'; dreieck(-7.5, -10, -4.5, -10, -6.5, -19); dreieck(3.5, -11, 7.5, -10, 6, -20); break;
    case 'kochmuetze':
      c.fillStyle = '#fff'; c.fillRect(-8, -20, 16, 10);
      pompon(-6, -23, 6, '#fff'); pompon(0, -27, 7, '#fff'); pompon(6, -23, 6, '#fff');
      c.strokeStyle = '#ddd'; c.lineWidth = 1; c.beginPath(); c.moveTo(-8, -14); c.lineTo(8, -14); c.stroke(); break;
    case 'detektiv':
      c.fillStyle = '#9b7b4f'; c.beginPath(); c.ellipse(0, -10, 11, 9, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#6b5233'; dreieck(8, -12, 18, -9, 8, -9); dreieck(-8, -12, -17, -9, -8, -9);
      c.strokeStyle = '#6b5233'; c.lineWidth = 1;
      for (let i = -8; i <= 8; i += 4) { c.beginPath(); c.moveTo(i, -18); c.lineTo(i, -10); c.stroke(); }
      break;
    case 'helm':
      c.fillStyle = '#ffb000'; c.beginPath(); c.ellipse(0, -10, 12, 11, 0, Math.PI, 0); c.fill();
      c.fillRect(-14, -11, 28, 3); c.fillStyle = '#e09a00'; c.fillRect(-2, -21, 4, 11); break;
    case 'mondkrone':
      c.fillStyle = '#c9d4ff';
      c.beginPath(); c.moveTo(-10, -10); c.lineTo(-10, -20); c.lineTo(-4, -15); c.lineTo(0, -21); c.lineTo(4, -15); c.lineTo(10, -20); c.lineTo(10, -10); c.closePath(); c.fill();
      c.fillStyle = '#ffe680'; c.beginPath(); c.arc(0, -29, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1f3a'; c.beginPath(); c.arc(2.5, -30, 4.2, 0, Math.PI * 2); c.fill(); break;
    case 'stirnlampe':
      c.fillStyle = '#333'; c.fillRect(-10, -10, 20, 3);
      c.fillStyle = '#555'; rundesRechteck(3, -13, 7, 7, 2); c.fill();
      c.save(); c.shadowColor = '#fff7b0'; c.shadowBlur = 12; pompon(8, -9.5, 2.5, '#fff7b0'); c.restore();
      c.fillStyle = 'rgba(255,247,176,0.18)'; dreieck(10, -11, 44, -24, 44, 5); break;
  }
}
function zeichneGesicht(id) {
  const c = ctx;
  switch (id) {
    case 'sonnenbrille':
      c.fillStyle = '#111'; rundesRechteck(0, -6.5, 9, 6, 2); c.fill(); c.fillRect(-9, -5, 10, 1.5);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(2, -5.5, 2, 1.5); break;
    case 'nerdbrille':
      c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.arc(4, -3, 4.5, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-0.5, -3); c.lineTo(-9, -4); c.stroke();
      c.fillStyle = 'rgba(200,230,255,0.25)'; ellipse(4, -3, 4, 4); c.fill(); break;
    case 'monokel':
      c.strokeStyle = '#ffcc33'; c.lineWidth = 1.8; c.beginPath(); c.arc(4, -3, 4.5, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, 1.5); c.quadraticCurveTo(0, 10, -4, 12); c.stroke(); break;
    case 'schnurrbart':
      c.fillStyle = '#3a2414';
      c.beginPath(); c.moveTo(8, 3); c.quadraticCurveTo(3, 1, 0, 6); c.quadraticCurveTo(4, 4.5, 8, 5.5); c.quadraticCurveTo(12, 4.5, 15, 6); c.quadraticCurveTo(13, 1, 8, 3); c.fill(); break;
    case 'augenklappe':
      c.fillStyle = '#111'; ellipse(4.5, -3, 4.2, 4); c.fill();
      c.strokeStyle = '#111'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-9, -9); c.lineTo(8, 1); c.stroke(); break;
    case 'herzbrille': {
      c.fillStyle = '#ff4f9a';
      const herz = (x, y, s) => { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.4, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.4, y - s * 0.2, x, y + s * 0.9); c.fill(); };
      herz(4.5, -3, 4.5); c.fillRect(-9, -5, 9, 1.5); break;
    }
    case 'clownsnase':
      pompon(10.5, 1, 3.6, '#ff2a2a'); pompon(9.5, 0, 1, 'rgba(255,255,255,0.7)'); break;
    case 'ziegenbart':
      c.fillStyle = '#d8c8a0'; c.beginPath(); c.moveTo(1, 8); c.quadraticCurveTo(5, 11, 9, 8); c.lineTo(4, 21 + Math.sin(zeit * 4)); c.closePath(); c.fill(); break;
  }
}
function zeichneHals(id) {
  const c = ctx;
  switch (id) {
    case 'fliege':
      c.fillStyle = '#e0303a'; dreieck(-6, 10, -14, 5, -14, 15); dreieck(-6, 10, 2, 5, 2, 15); pompon(-6, 10, 2.5, '#b01e28'); break;
    case 'schal': {
      const w = Math.sin(zeit * 5) * 2;
      c.fillStyle = '#e85d2a'; rundesRechteck(-14, 4, 18, 7, 3); c.fill();
      c.fillRect(-14, 6, 6, 14 + w);
      c.fillStyle = '#ffd166'; c.fillRect(-10, 4, 3, 7); c.fillRect(-3, 4, 3, 7); c.fillRect(-14, 14 + w, 6, 2.5); break;
    }
    case 'krawatte':
      c.fillStyle = '#2f6fe0'; dreieck(-9, 7, -3, 7, -6, 10);
      c.beginPath(); c.moveTo(-7, 10); c.lineTo(-5, 10); c.lineTo(-3, 22); c.lineTo(-6, 25); c.lineTo(-9, 22); c.closePath(); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(-7, 15, 3, 1.5); break;
    case 'glocke': {
      const sw = Math.sin(zeit * 7) * 0.25;
      c.strokeStyle = '#8a4b25'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 6); c.quadraticCurveTo(-6, 11, 2, 6); c.stroke();
      c.save(); c.translate(-6, 10); c.rotate(sw);
      c.fillStyle = '#ffcc33'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(5, 9); c.lineTo(-5, 9); c.closePath(); c.fill();
      pompon(0, 10, 1.6, '#8a6a10'); c.restore(); break;
    }
    case 'perlen':
      for (let i = 0; i < 7; i++) { const a = Math.PI * (0.15 + i * 0.12); pompon(-6 + Math.cos(a) * 9, 3 + Math.sin(a) * 8, 2, '#f5f0ff'); }
      break;
    case 'medaille':
    case 'sheriffstern': {
      c.strokeStyle = id === 'medaille' ? '#2f6fe0' : '#a0632f'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-13, 4); c.lineTo(-6, 13); c.lineTo(1, 4); c.stroke();
      c.fillStyle = '#ffcc33';
      if (id === 'medaille') { ellipse(-6, 16, 4.5, 4.5); c.fill(); text('1', -6, 16.5, 6, '#a07000', 'center', false); }
      else { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.4 : 5.5; c.lineTo(-6 + Math.cos(a) * rr, 16 + Math.sin(a) * rr); } c.closePath(); c.fill(); }
      break;
    }
    case 'knochenkette':
      c.strokeStyle = '#5a3417'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, 5); c.quadraticCurveTo(-6, 15, 2, 5); c.stroke();
      c.fillStyle = '#f5f0e0';
      for (const [x, y] of [[-10, 10], [-6, 12], [-2, 10]]) { c.fillRect(x - 2.5, y - 0.8, 5, 1.6); pompon(x - 2.5, y - 1, 1.1, '#f5f0e0'); pompon(x - 2.5, y + 1, 1.1, '#f5f0e0'); pompon(x + 2.5, y - 1, 1.1, '#f5f0e0'); pompon(x + 2.5, y + 1, 1.1, '#f5f0e0'); }
      break;
  }
}

// ===== 2D: Haustiere =====
// x, y = da, wo die Füße sind. r = Richtung (1 = nach rechts)
function zeichneTier(art, x, y, r, phase, laeuft, gr = 1) {
  const c = ctx;
  const hopp = laeuft ? Math.abs(Math.sin(phase)) * 3 : 0;
  c.save();
  c.translate(x, y); c.scale(r * gr, gr);
  c.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(0, 1, 11, 3); c.fill();   // Schatten
  c.translate(0, -hopp);
  const bein = (bx, f, l = 5) => { const h = laeuft ? Math.sin(phase * 2 + bx) * 1.5 : 0; c.fillStyle = f; c.fillRect(bx - 1.2, -l, 2.4, l + h); };
  const auge = (ax, ay, rr = 1.4) => { pompon(ax, ay, rr, '#111'); pompon(ax + rr * 0.35, ay - rr * 0.35, rr * 0.35, '#fff'); };
  switch (art) {
    case 'kueken':
      c.strokeStyle = '#f08a00'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-2, -4); c.lineTo(-2, 0); c.moveTo(2, -4); c.lineTo(2, 0); c.stroke();
      pompon(0, -9, 7, '#ffe14d'); pompon(5, -15, 5, '#ffe14d'); pompon(-2, -9, 3.5, '#f5cc2a');
      c.fillStyle = '#ff9a1a'; dreieck(9, -16, 13, -14.5, 9, -13); auge(6.5, -16); break;
    case 'frosch': {
      const sprung = laeuft ? Math.abs(Math.sin(phase * 0.7)) * 5 : 0;
      c.translate(0, -sprung);
      c.fillStyle = '#3f9a32'; ellipse(-6, -2, 5, 3); c.fill(); ellipse(6, -2, 5, 3); c.fill();
      c.fillStyle = '#5cc94a'; ellipse(0, -6, 10, 6); c.fill();
      pompon(-3, -12, 3.5, '#5cc94a'); pompon(4, -12, 3.5, '#5cc94a'); pompon(-3, -12, 2.2, '#fff'); pompon(4, -12, 2.2, '#fff'); pompon(-2.4, -12, 1.1, '#111'); pompon(4.6, -12, 1.1, '#111');
      c.strokeStyle = '#2a6a22'; c.lineWidth = 1; c.beginPath(); c.arc(1, -6, 5, 0.2, Math.PI - 0.2); c.stroke(); break;
    }
    case 'hase':
      bein(-4, '#ddd'); bein(4, '#ddd');
      c.fillStyle = '#f2f2f2'; ellipse(0, -9, 9, 7); c.fill(); pompon(-9, -10, 3, '#fff');
      pompon(7, -15, 5.5, '#f2f2f2');
      c.fillStyle = '#f2f2f2'; c.save(); c.translate(5, -19); c.rotate(-0.25 + (laeuft ? Math.sin(phase) * 0.15 : 0)); ellipse(0, -7, 2.4, 8); c.fill(); c.fillStyle = '#ffb3c6'; ellipse(0, -7, 1.2, 6); c.fill(); c.restore();
      c.fillStyle = '#e8e8e8'; c.save(); c.translate(8, -19); c.rotate(0.15); ellipse(0, -7, 2.4, 8); c.fill(); c.restore();
      auge(9, -16); pompon(12.2, -14, 1.2, '#ff8aa8'); break;
    case 'igel':
      bein(-4, '#3a2a1a', 3); bein(4, '#3a2a1a', 3);
      c.fillStyle = '#4a321d';
      c.beginPath(); c.moveTo(-12, -3);
      for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10, rr = i % 2 ? 9 : 13; c.lineTo(-2 + Math.cos(a) * rr, -3 + Math.sin(a) * rr * 0.85); }
      c.closePath(); c.fill();
      c.fillStyle = '#e8cfa8'; ellipse(7, -5, 6, 4.5); c.fill(); pompon(12.5, -5, 1.6, '#111'); auge(7.5, -7, 1.2); break;
    case 'katze': {
      bein(-6, '#d9802a'); bein(-2, '#d9802a'); bein(3, '#d9802a'); bein(7, '#d9802a');
      const sw = Math.sin(zeit * 3) * 4;
      c.strokeStyle = '#f29a3a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, -9); c.quadraticCurveTo(-16, -12, -14 + sw, -22); c.stroke();
      c.fillStyle = '#f29a3a'; ellipse(0, -9, 10, 5.5); c.fill(); pompon(9, -15, 6, '#f29a3a');
      dreieck(4.5, -18, 6, -25, 9, -20); dreieck(10, -20, 13, -25, 14, -18);
      c.fillStyle = '#d9802a'; c.fillRect(-4, -14, 2, 5); c.fillRect(0, -14.5, 2, 5);
      c.fillStyle = '#7ad957'; ellipse(11, -16, 1.5, 1.8); c.fill(); c.fillStyle = '#111'; c.fillRect(10.7, -17.3, 0.7, 2.6);
      c.strokeStyle = '#fff'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(13, -13); c.lineTo(19, -14); c.moveTo(13, -12.5); c.lineTo(19, -11.5); c.stroke(); break;
    }
    case 'hund': {
      bein(-6, '#8a5a30', 6); bein(-2, '#8a5a30', 6); bein(4, '#8a5a30', 6); bein(8, '#8a5a30', 6);
      const wedel = Math.sin(zeit * 14) * 0.5;
      c.save(); c.translate(-10, -11); c.rotate(-0.8 + wedel); c.fillStyle = '#b07a45'; ellipse(0, -4, 1.8, 5); c.fill(); c.restore();
      c.fillStyle = '#b07a45'; ellipse(0, -11, 11, 6); c.fill(); pompon(10, -17, 6.5, '#b07a45');
      c.fillStyle = '#e8c9a0'; ellipse(15, -15, 4, 3); c.fill(); pompon(18.5, -16, 1.8, '#111');
      c.fillStyle = '#6b4424'; ellipse(7, -15, 2.6, 5.5); c.fill(); auge(11, -19);
      if (laeuft) { c.fillStyle = '#ff7b9a'; ellipse(15, -11.5, 1.6, 2.2); c.fill(); }
      break;
    }
    case 'schildkroete':
      c.fillStyle = '#9bd47a'; pompon(-6, -2, 2.5, '#9bd47a'); pompon(6, -2, 2.5, '#9bd47a'); pompon(12, -6 + (laeuft ? Math.sin(phase) : 0), 4, '#9bd47a'); auge(13.5, -7, 1.1);
      c.fillStyle = '#3f8f3a'; c.beginPath(); c.ellipse(0, -4, 11, 9, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#2f6f2a'; for (const [hx, hy] of [[-5, -7], [3, -9], [0, -4], [6, -5], [-7, -3]]) { ellipse(hx, hy, 2.4, 1.8); c.fill(); }
      c.fillStyle = '#c9a050'; c.fillRect(-11, -4.5, 22, 2); break;
    case 'drache': {
      const flap = Math.sin(zeit * 9) * 6;
      bein(-4, '#7a3fc9', 5); bein(4, '#7a3fc9', 5);
      c.fillStyle = '#7a3fc9'; dreieck(-9, -9, -18, -5, -10, -5); dreieck(-17, -7, -21, -4, -16, -3);
      c.fillStyle = '#b48cf0'; dreieck(-2, -14, -10, -27 - flap, 5, -16);
      c.fillStyle = '#9b5de5'; ellipse(0, -10, 9, 6.5); c.fill(); pompon(9, -16, 5.5, '#9b5de5');
      c.fillStyle = '#ffe066'; dreieck(6, -20, 7, -26, 9, -21); dreieck(10, -21, 12, -26, 12.5, -20);
      c.fillStyle = '#ffd6f0'; ellipse(1, -8, 5, 3); c.fill();
      auge(10.5, -17);
      if (Math.sin(zeit * 1.3) > 0.93) { c.fillStyle = '#ff9a1a'; dreieck(14, -15, 24, -19, 24, -11); c.fillStyle = '#ffe066'; dreieck(14, -15, 20, -17, 20, -13); }   // 🔥 Mini-Feuer!
      break;
    }
  }
  c.restore();
}

// ===== Haustiere: folgen ihrem Schaf =====
function tierVon(s) { const o = (s.verkleidet ? s.verkleidet.als : s).outfit; return (o && o.tier) || null; }   // (🎭 Verkleidet? Dann auch das Haustier vom anderen!)
function tierZeigen(s) {
  return !!(s.tier && tierVon(s) && s.lebt && s.inGrube == null && !(s.unsichtbar > 0 && s !== spieler)
    && !(jagdZ && s.istWolf && jagdZ.phase === 'jagd'));
}
function tiereUpdate(dt) {
  if (zustand !== 'spiel' || !schafe) return;
  for (const s of schafe) {
    if (!tierVon(s)) { s.tier = null; continue; }
    const zx = s.x - s.richtung * 34, zy = s.y + 14;   // Am liebsten hinter dem Schaf
    if (!s.tier) s.tier = { x: zx, y: zy, richtung: s.richtung, phase: 0, laeuft: false, herz: 0 };
    const t = s.tier;
    if (t.herz > 0) t.herz -= dt;
    if (!tierZeigen(s)) { t.x = zx; t.y = zy; t.laeuft = false; continue; }   // (Versteckt? Dann wartet es einfach bei dir)
    const dx = zx - t.x, dy = zy - t.y, d = Math.hypot(dx, dy);
    if (d > 450) { t.x = zx; t.y = zy; }
    else if (d > 8) {
      const v = Math.min(d, Math.max(80, d * 3.5) * dt);
      t.x += dx / d * v; t.y += dy / d * v;
      t.laeuft = true; t.phase += dt * 14;
      if (Math.abs(dx) > 2) t.richtung = Math.sign(dx);
    } else { t.laeuft = false; t.richtung = s.richtung; }
  }
}
function zeichneHaustier(s) {
  const t = s.tier, art = tierVon(s);
  const kuschel = t.herz > 0 ? Math.sin(t.herz * 20) * 0.08 : 0;
  ctx.save();
  if (s.laden > 0) ctx.globalAlpha = 0.5;
  zeichneTier(art, t.x, t.y, t.richtung, t.phase, t.laeuft, 1 + kuschel);
  ctx.restore();
  if (t.herz > 0) {   // 💕 Gestreichelt!
    const k = 1 - t.herz / STREICHEL_ZEIT;
    ctx.globalAlpha = Math.min(1, t.herz * 2);
    text('💕', t.x + Math.sin(k * 9) * 6, t.y - 30 - k * 22, 16, '#fff', 'center', false);
    if (k > 0.3) text('❤️', t.x - 10 - k * 6, t.y - 22 - k * 30, 11, '#fff', 'center', false);
    ctx.globalAlpha = 1;
  }
}
// 🤗 Streicheln: Haustier in der Nähe? Dann gibt es den Knopf "Streicheln"
const STREICHEL_ZEIT = 1.6;
const STREICHEL_WEITE = 55;
const TIER_TOENE = {
  kueken: () => { ton(1400, 0, 0.08, 'sine', 0.08, 1800); ton(1500, 0.12, 0.08, 'sine', 0.08, 1900); },
  frosch: () => { ton(160, 0, 0.18, 'sawtooth', 0.07, 120); ton(170, 0.22, 0.15, 'sawtooth', 0.07, 130); },
  hase: () => { ton(900, 0, 0.05, 'triangle', 0.06, 1100); ton(950, 0.08, 0.05, 'triangle', 0.06, 1150); },
  igel: () => { ton(700, 0, 0.06, 'square', 0.04, 900); ton(750, 0.09, 0.06, 'square', 0.04, 950); },
  katze: () => { ton(520, 0, 0.35, 'triangle', 0.08, 380); ton(60, 0.35, 0.6, 'sawtooth', 0.05, 55); },   // Miau + schnurr
  hund: () => { ton(330, 0, 0.1, 'square', 0.07, 220); ton(360, 0.16, 0.1, 'square', 0.07, 240); },
  schildkroete: () => { ton(220, 0, 0.25, 'sine', 0.08, 260); },
  drache: () => { ton(300, 0, 0.25, 'sawtooth', 0.06, 600); ton(900, 0.2, 0.12, 'sine', 0.05, 1300); },
};
function streichelAktion() {
  if (!spieler || !spieler.lebt || spieler.inGrube != null) return null;
  let best = null, bd = STREICHEL_WEITE;
  for (const s of schafe) {
    if (!tierZeigen(s)) continue;
    const d = dist(spieler, s.tier);
    if (d < bd) { bd = d; best = s; }
  }
  if (!best) return null;
  const k = KOSMETIK_ID[tierVon(best)];
  return { text: `${k.e} Streicheln`, tun: () => streicheln(best) };
}
function streicheln(s) {
  if (!s.tier || s.tier.herz > 0.4) return;
  s.tier.herz = STREICHEL_ZEIT;
  kosmetikPunkt('streicheln');
  kosmetikSpeichern();
  const t = TIER_TOENE[tierVon(s)];
  if (t) t();   // (ton() ist still, wenn der Ton aus ist)
}

// ===== 🛍️ Der Shop =====
const SHOP_KNOPF = { x: 14, y: 12, w: 220, h: 42 };   // Auf dem Titelbild oben links
const SHOP_ZURUECK = { x: 70, y: 528, w: 200, h: 48 };
const SHOP_TABS = [
  { slot: 'hut', name: '🎩 Hüte' }, { slot: 'gesicht', name: '🕶️ Gesicht' }, { slot: 'hals', name: '🧣 Hals' },
  { slot: 'tier', name: '🐾 Tiere' }, { slot: 'erfolge', name: '🏆 Erfolge' },
];
let shopTab = 'hut';
const shopTabRechteck = i => ({ x: 340 + i * 121, y: 66, w: 116, h: 40 });
function shopKarten() {
  return KOSMETIK.filter(k => k.slot === shopTab).map((it, i) => ({ it, x: 340 + (i % 4) * 152, y: 116 + Math.floor(i / 4) * 98, w: 144, h: 90 }));
}
function klickShop(p) {
  if (imRechteck(p, SHOP_ZURUECK)) { zustand = 'titel'; sound.klack(); return; }
  for (let i = 0; i < SHOP_TABS.length; i++) if (imRechteck(p, shopTabRechteck(i))) { shopTab = SHOP_TABS[i].slot; sound.klack(); return; }
  if (shopTab === 'erfolge') return;
  for (const k of shopKarten()) {
    if (!imRechteck(p, k)) continue;
    const it = k.it;
    if (kosmo.an[it.slot] === it.id) { delete kosmo.an[it.slot]; zeigeNachricht(`${it.e} ${it.name} ausgezogen`, 1.5); sound.klack(); }
    else if (kosmo.besitz.includes(it.id)) { kosmo.an[it.slot] = it.id; zeigeNachricht(`${it.e} ${it.name} angezogen!`, 1.5); sound.klack(); }
    else if (it.erfolg) { zeigeNachricht(`🔒 Gibt's nur als Erfolg: ${erfolgVon(it.erfolg).text}`, 3); sound.fehler(); }
    else if (kosmo.taler >= it.preis) {
      kosmo.taler -= it.preis; kosmo.besitz.push(it.id); kosmo.an[it.slot] = it.id;
      zeigeNachricht(`🎉 Gekauft: ${it.e} ${it.name}!`, 2.5); sound.pling();
    } else { zeigeNachricht(`🪙 Dir fehlen noch ${it.preis - kosmo.taler} Wolltaler! Spiel ein paar Runden.`, 3); sound.fehler(); }
    kosmetikSpeichern();
    return;
  }
}
// Ein Schaf, das nur diese eine Sache trägt (für die Karten im Shop)
function zeichneItemVorschau(it, cx, cy, gr = 1.25) {
  if (it.slot === 'tier') { zeichneTier(it.id, cx, cy + 16, 1, zeit * 8, false, gr * 1.35); return; }
  const dy = it.slot === 'hut' ? 14 : it.slot === 'hals' ? -2 : 6;
  zeichneSchafKoerper(cx - 22 * gr, cy + dy * gr, '#ffffff', 1, 0, false, gr, false, { [it.slot]: it.id });
}
function zeichneShop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1f4a'); g.addColorStop(1, '#5a2f6a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Links: Du mit deinen Sachen (zeig mit der Maus auf etwas = anprobieren!)
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rundesRechteck(20, 16, 300, 500, 18); ctx.fill();
  text('🛍️ Schaf-Shop', 170, 46, 28, '#ffd166');
  text(`🪙 ${kosmo.taler} Wolltaler`, 170, 84, 20, '#ffe066');
  const hover = shopTab !== 'erfolge' ? shopKarten().find(k => imRechteck(maus, k)) : null;
  const vorschau = { ...meinOutfit() };
  if (hover) vorschau[hover.it.slot] = hover.it.id;
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ellipse(170, 372, 120, 22); ctx.fill();
  zeichneSchafKoerper(185, 290, '#ffffff', 1, zeit * 5, true, 3.4, false, vorschau);
  if (vorschau.tier) zeichneTier(vorschau.tier, 70, 400, 1, zeit * 8, true, 2.2);
  text(hover ? `${hover.it.e} ${hover.it.name} – anprobiert!` : 'Zeig auf etwas zum Anprobieren', 170, 450, 14, hover ? '#4ade80' : '#c9c3ff', 'center', false);
  text(`🏆 ${kosmo.erfolge.length} von ${ERFOLGE.length} Erfolgen`, 170, 482, 14, '#ffd166', 'center', false);
  zeichneKnopf(SHOP_ZURUECK, '◀ Zurück', '#c9c3ff');
  // Reiter
  SHOP_TABS.forEach((t, i) => {
    const r = shopTabRechteck(i), an = t.slot === shopTab;
    ctx.fillStyle = an ? '#ffd166' : (imRechteck(maus, r) ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.12)');
    rundesRechteck(r.x, r.y, r.w, r.h, 10); ctx.fill();
    text(t.name, r.x + r.w / 2, r.y + r.h / 2, 15, an ? '#2a1f4a' : '#fff', 'center', false);
  });
  text('Klick = kaufen / anziehen / ausziehen', 640, 30, 13, '#c9c3ff', 'center', false);
  if (shopTab === 'erfolge') zeichneErfolgListe();
  else for (const k of shopKarten()) {
    const it = k.it, hat = kosmo.besitz.includes(it.id), an = kosmo.an[it.slot] === it.id;
    const zuTeuer = !hat && !it.erfolg && kosmo.taler < it.preis;
    ctx.fillStyle = an ? 'rgba(74,222,128,0.25)' : imRechteck(maus, k) ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.09)';
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
    if (an) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.save();
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.clip();
    if ((it.erfolg && !hat) || zuTeuer) ctx.globalAlpha = 0.5;
    zeichneItemVorschau(it, k.x + k.w / 2, k.y + 30);
    ctx.globalAlpha = 1;
    ctx.restore();
    text(it.name, k.x + k.w / 2, k.y + 64, 13, '#fff', 'center', false);
    let st, f;
    if (an) { st = '✅ Angezogen'; f = '#4ade80'; }
    else if (hat) { st = 'Anziehen'; f = '#c9c3ff'; }
    else if (it.erfolg) { st = '🔒 Erfolg'; f = '#ff9a9a'; }
    else { st = `🪙 ${it.preis}`; f = zuTeuer ? '#b08a5a' : '#ffe066'; }
    text(st, k.x + k.w / 2, k.y + 80, 12, f, 'center', false);
  }
  if (nachricht) text(nachricht.text, 640, 578, 15, '#fff');
  zeichneTonKnopf();
}
function zeichneErfolgListe() {
  ERFOLGE.forEach((e, i) => {
    const x = 340 + Math.floor(i / 6) * 305, y = 116 + (i % 6) * 66, w = 295, h = 60;
    const fertig = kosmo.erfolge.includes(e.id), n = Math.min(e.ziel, kosmo.stats[e.stat] || 0);
    ctx.fillStyle = fertig ? 'rgba(74,222,128,0.2)' : 'rgba(255,255,255,0.09)';
    rundesRechteck(x, y, w, h, 10); ctx.fill();
    text(`${fertig ? '🏆' : '🔒'} ${e.name}`, x + 10, y + 15, 14, fertig ? '#4ade80' : '#fff', 'left', false);
    text(e.text, x + 10, y + 33, 11, '#ddd8ff', 'left', false);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rundesRechteck(x + 10, y + 44, 170, 9, 4); ctx.fill();
    ctx.fillStyle = fertig ? '#4ade80' : '#ffd166'; rundesRechteck(x + 10, y + 44, Math.max(9, 170 * n / e.ziel), 9, 4); ctx.fill();
    text(`${n}/${e.ziel}`, x + 196, y + 48, 11, '#fff', 'left', false);
    const it = erfolgItem(e.id);
    if (it) {
      ctx.save(); rundesRechteck(x + 228, y + 3, 64, 54, 8); ctx.clip();
      if (!fertig) ctx.globalAlpha = 0.45;
      zeichneItemVorschau(it, x + 260, y + 16, 0.9);
      ctx.restore();
    }
  });
}

// ===== 🎮 3D: Sachen und Haustiere =====
function d3OutfitBauen(m, o) {
  const T = D3.T;
  if (m.outfitK) m.kopf.remove(m.outfitK);
  if (m.outfitG) m.g.remove(m.outfitG);
  m.outfitK = new T.Group(); m.kopf.add(m.outfitK);
  m.outfitG = new T.Group(); m.g.add(m.outfitG);
  if (!o) return;
  if (o.hut) d3Hut(m.outfitK, KOSMETIK_ID[o.hut]);
  if (o.gesicht) d3Gesicht(m.outfitK, KOSMETIK_ID[o.gesicht]);
  if (o.hals) d3Hals(m.outfitG, KOSMETIK_ID[o.hals]);
}
function d3OutfitZeigen(m, als, werwolf) {
  const key = JSON.stringify(als.outfit || null);
  if (m.outfitKey !== key) { m.outfitKey = key; d3OutfitBauen(m, als.outfit); }
  if (m.outfitK) m.outfitK.visible = !werwolf;
  if (m.outfitG) m.outfitG.visible = !werwolf;
}
function d3Hut(par, k) {
  const T = D3.T, s = k.d3, m = d3Mat(s.f), m2 = d3Mat(s.f2 || s.f);
  switch (s.form) {
    case 'kegel': d3Teil(par, new T.ConeGeometry(0.13, 0.32, 14), m, 0, 0.34, 0); d3Teil(par, new T.SphereGeometry(0.05, 8, 6), m2, 0, 0.51, 0);
      if (k.id === 'weihnacht') d3Teil(par, new T.TorusGeometry(0.13, 0.035, 6, 16), m2, 0, 0.19, 0).rotation.x = Math.PI / 2;
      break;
    case 'kuppel': {
      d3Teil(par, new T.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.14, 0);
      if (k.id === 'muetze') d3Teil(par, new T.SphereGeometry(0.055, 8, 6), m2, 0, 0.33, 0);
      if (k.id === 'helm') d3Teil(par, new T.CylinderGeometry(0.22, 0.22, 0.02, 16), m, 0, 0.15, 0.03);
      if (s.propeller) {
        const p = new T.Group(); p.position.set(0, 0.34, 0); par.add(p);
        d3Teil(p, new T.BoxGeometry(0.4, 0.015, 0.06), m2);
        D3.drehen.push({ obj: p, achse: 'y', tempo: 14 });
      }
      break;
    }
    case 'zylinder':
      d3Teil(par, new T.CylinderGeometry(0.21, 0.21, 0.02, 16), m, 0, 0.17, 0);
      d3Teil(par, new T.CylinderGeometry(0.12, 0.12, 0.28, 14), m, 0, 0.31, 0);
      d3Teil(par, new T.CylinderGeometry(0.123, 0.123, 0.05, 14), m2, 0, 0.21, 0);
      if (s.puff) d3Teil(par, new T.SphereGeometry(0.17, 12, 8), m, 0, 0.47, 0).scale.set(1, 0.6, 1);
      break;
    case 'krempe':
      d3Teil(par, new T.CylinderGeometry(0.27, 0.27, 0.02, 18), m2, 0, 0.17, 0).scale.set(1, 1, k.id === 'pirat' ? 0.55 : 1);
      d3Teil(par, new T.CylinderGeometry(0.11, 0.14, 0.15, 14), m, 0, 0.25, 0);
      break;
    case 'krone': {
      const gold = d3Mat(s.f, { emissive: s.f, emissiveIntensity: 0.25 });
      d3Teil(par, new T.CylinderGeometry(0.13, 0.13, 0.1, 14, 1, true), gold, 0, 0.23, 0);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; d3Teil(par, new T.ConeGeometry(0.03, 0.08, 6), gold, Math.sin(a) * 0.13, 0.32, Math.cos(a) * 0.13); }
      d3Teil(par, new T.SphereGeometry(0.03, 8, 6), m2, 0, 0.23, 0.135);
      if (k.id === 'mondkrone') d3Teil(par, new T.SphereGeometry(0.06, 10, 8), new T.MeshBasicMaterial({ color: s.f2 }), 0, 0.44, 0);
      break;
    }
    case 'ring':
      d3Teil(par, new T.TorusGeometry(0.15, 0.035, 6, 18), m, 0, 0.18, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; d3Teil(par, new T.SphereGeometry(0.04, 6, 5), m2, Math.sin(a) * 0.15, 0.2, Math.cos(a) * 0.15); }
      break;
    case 'schein':
      d3Teil(par, new T.TorusGeometry(0.15, 0.02, 6, 24), new T.MeshBasicMaterial({ color: s.f }), 0, 0.44, 0).rotation.x = Math.PI / 2;
      break;
    case 'ohren':
      for (const v of [-1, 1]) { const o = d3Teil(par, new T.ConeGeometry(0.06, 0.2, 6), m, v * 0.1, 0.27, 0); o.rotation.z = -v * 0.25; }
      break;
    case 'lampe':
      d3Teil(par, new T.TorusGeometry(0.19, 0.022, 6, 18), m, 0, 0.1, 0).rotation.x = Math.PI / 2;
      d3Teil(par, new T.SphereGeometry(0.04, 8, 6), new T.MeshBasicMaterial({ color: s.f2 }), 0, 0.12, 0.2);
      break;
  }
}
function d3Gesicht(par, k) {
  const T = D3.T, s = k.d3, m = d3Mat(s.f);
  switch (s.form) {
    case 'brille':
      for (const v of [-1, 1]) d3Teil(par, new T.BoxGeometry(0.09, 0.06, 0.02), m, v * 0.08, 0.06, 0.27);
      d3Teil(par, new T.BoxGeometry(0.26, 0.015, 0.012), m, 0, 0.07, 0.275);
      break;
    case 'monokel': d3Teil(par, new T.TorusGeometry(0.045, 0.01, 6, 14), d3Mat(s.f, { emissive: s.f, emissiveIntensity: 0.3 }), 0.08, 0.06, 0.28); break;
    case 'klappe':
      d3Teil(par, new T.CylinderGeometry(0.05, 0.05, 0.012, 12), m, 0.08, 0.06, 0.28).rotation.x = Math.PI / 2;
      d3Teil(par, new T.TorusGeometry(0.2, 0.008, 4, 20), m, 0, 0.09, 0.04).rotation.set(Math.PI / 2 - 0.15, 0, 0.3);
      break;
    case 'bart': d3Teil(par, new T.BoxGeometry(0.17, 0.03, 0.03), m, 0, -0.03, 0.27); break;
    case 'nase': d3Teil(par, new T.SphereGeometry(0.045, 10, 8), m, 0, -0.01, 0.3); break;
    case 'ziegenbart': d3Teil(par, new T.ConeGeometry(0.04, 0.14, 8), m, 0, -0.2, 0.2).rotation.x = Math.PI; break;
  }
}
function d3Hals(par, k) {
  const T = D3.T, s = k.d3, m = d3Mat(s.f), m2 = d3Mat(s.f2 || s.f);
  const hals = (mat, r = 0.17, d = 0.035) => { const t = d3Teil(par, new T.TorusGeometry(r, d, 6, 20), mat, 0, 0.66, 0.38); t.rotation.x = Math.PI / 2 - 0.5; return t; };
  switch (s.form) {
    case 'ring':
      hals(m);
      if (k.id !== 'schal') for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; d3Teil(par, new T.SphereGeometry(0.03, 6, 5), m2, Math.sin(a) * 0.17, 0.58 - Math.cos(a) * 0.02, 0.38 + Math.cos(a) * 0.15); }
      else d3Teil(par, new T.BoxGeometry(0.08, 0.25, 0.03), m2, 0.1, 0.5, 0.5);
      break;
    case 'fliege': for (const v of [-1, 1]) d3Teil(par, new T.ConeGeometry(0.05, 0.1, 4), m, v * 0.05, 0.56, 0.54).rotation.z = v * Math.PI / 2; break;
    case 'krawatte': d3Teil(par, new T.BoxGeometry(0.06, 0.22, 0.02), m, 0, 0.48, 0.56); break;
    case 'glocke': hals(m, 0.17, 0.025); d3Teil(par, new T.ConeGeometry(0.06, 0.1, 10), d3Mat(s.f2, { emissive: s.f2, emissiveIntensity: 0.2 }), 0, 0.47, 0.55); break;
    case 'medaille': hals(m, 0.17, 0.02); d3Teil(par, new T.CylinderGeometry(0.06, 0.06, 0.015, 14), d3Mat(s.f2, { emissive: s.f2, emissiveIntensity: 0.3 }), 0, 0.46, 0.56).rotation.x = Math.PI / 2; break;
    case 'umhang': { const u = d3Teil(par, new T.BoxGeometry(0.6, 0.02, 0.7), m, 0, 0.92, -0.1); u.rotation.x = 0.25; break; }
  }
}
// Haustiere in 3D (auch DEINS – das siehst du neben dir laufen!)
function d3TierBauen(art) {
  const T = D3.T, s = KOSMETIK_ID[art].d3, g = new T.Group(), gr = s.g;
  const f = d3Mat(s.f), kf = d3Mat(s.k), schwarz = d3Mat('#111111');
  const innen = new T.Group(); innen.scale.setScalar(gr); g.add(innen);
  d3Teil(innen, new T.SphereGeometry(0.14, 12, 9), f, 0, 0.15, 0).scale.set(1, 0.85, 1.3);
  const kopf = new T.Group(); kopf.position.set(0, 0.3, 0.17); innen.add(kopf);
  d3Teil(kopf, new T.SphereGeometry(0.1, 12, 9), kf);
  for (const v of [-1, 1]) d3Teil(kopf, new T.SphereGeometry(0.018, 6, 5), schwarz, v * 0.045, 0.03, 0.09);
  switch (s.extra) {
    case 'schnabel': d3Teil(kopf, new T.ConeGeometry(0.03, 0.07, 6), d3Mat('#ff9a1a'), 0, -0.01, 0.12).rotation.x = Math.PI / 2; break;
    case 'glubsch': for (const v of [-1, 1]) { d3Teil(kopf, new T.SphereGeometry(0.04, 8, 6), d3Mat('#ffffff'), v * 0.05, 0.09, 0.04); d3Teil(kopf, new T.SphereGeometry(0.02, 6, 5), schwarz, v * 0.05, 0.1, 0.075); } break;
    case 'lang': for (const v of [-1, 1]) d3Teil(kopf, new T.BoxGeometry(0.04, 0.2, 0.02), kf, v * 0.04, 0.17, -0.01).rotation.z = -v * 0.15; break;
    case 'spitz': for (const v of [-1, 1]) d3Teil(kopf, new T.ConeGeometry(0.035, 0.08, 4), kf, v * 0.06, 0.11, 0); break;
    case 'schlapp': for (const v of [-1, 1]) d3Teil(kopf, new T.BoxGeometry(0.03, 0.11, 0.06), d3Mat('#6b4424'), v * 0.1, -0.01, 0); d3Teil(kopf, new T.SphereGeometry(0.02, 6, 5), schwarz, 0, -0.01, 0.12); break;
    case 'stacheln': for (let i = 0; i < 9; i++) { const a = -1.2 + (i % 5) * 0.6, b = i < 5 ? 0 : 0.3; const st = d3Teil(innen, new T.ConeGeometry(0.03, 0.12, 4), f, Math.sin(a) * 0.12, 0.24, -0.05 - b * 0.2 + Math.cos(a) * 0.02); st.rotation.set(-0.6, 0, -a * 0.6); } break;
    case 'panzer': d3Teil(innen, new T.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), d3Mat('#2f6f2a'), 0, 0.12, -0.02).scale.set(1, 0.8, 1.2); break;
    case 'fluegel': {
      const fl = new T.Group(); fl.position.set(0, 0.26, -0.02); innen.add(fl);
      for (const v of [-1, 1]) { const w = d3Teil(fl, new T.BoxGeometry(0.22, 0.01, 0.12), d3Mat('#b48cf0'), v * 0.14, 0, 0); w.rotation.z = v * 0.3; }
      g.userData.fluegel = fl;
      break;
    }
  }
  D3.szene.add(g);
  return { g, art, lx: null, ly: null, winkel: 0 };
}
function d3TiereZeigen() {
  if (!D3.tiere) D3.tiere = new Map();
  for (const s of schafe) {
    const art = tierVon(s);
    let m = D3.tiere.get(s);
    if (m && m.art !== art) { D3.szene.remove(m.g); D3.tiere.delete(s); m = null; }
    const zeigen = !!(art && tierZeigen(s) && (s === spieler || !(s.laden > 0 && Math.sin(zeit * 30) < 0)));
    if (!zeigen) { if (m) m.g.visible = false; continue; }
    if (!m) { m = d3TierBauen(art); D3.tiere.set(s, m); }
    const t = s.tier;
    m.g.visible = true;
    const [x, , z] = d3Pos(t.x, t.y);
    const hopp = t.laeuft ? Math.abs(Math.sin(t.phase)) * 0.06 : 0;
    const kuschel = t.herz > 0 ? Math.abs(Math.sin(t.herz * 12)) * 0.12 : 0;
    m.g.position.set(x, hopp + kuschel, z);
    if (m.lx !== null && Math.hypot(t.x - m.lx, t.y - m.ly) > 0.5) m.winkel = Math.atan2(t.x - m.lx, t.y - m.ly);
    m.lx = t.x; m.ly = t.y;
    let diff = m.winkel - m.g.rotation.y; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
    m.g.rotation.y += diff * 0.2;
    if (m.g.userData.fluegel) m.g.userData.fluegel.rotation.z = Math.sin(zeit * 9) * 0.4;
  }
  for (const [s, m] of D3.tiere) if (!schafe.includes(s)) { D3.szene.remove(m.g); D3.tiere.delete(s); }
}
function d3TiereWeg() {
  if (!D3.tiere) return;
  for (const m of D3.tiere.values()) D3.szene.remove(m.g);
  D3.tiere.clear();
}
