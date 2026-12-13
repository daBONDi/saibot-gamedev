// 🏠 LOBBY: der Warte-Stall (Idee von Tobias: „eine Lobby, wo Spieler beitreten können“)
// Sobald du einen Raum erstellst oder mit einem Code beitrittst, stehst du im Warte-Stall.
// Dort laufen alle Mitspieler schon als Schafe herum, chatten (Sprechblasen!), zeigen Emotes
// und suchen sich an den Farbtöpfen ihre Farbe aus. Der Gastgeber wählt Karte + Modus und drückt START.
// Diese Datei wird NACH spiel.js, kosmetik.js und neues.js geladen und hängt sich dort ein.
'use strict';

const LB_BODEN = { x1: 60, y1: 228, x2: 900, y2: 420 };   // Hier darf man herumlaufen
const LB_FARBEN = ['#ffffff', ...FARBEN.slice(0, 11)];      // 🎨 12 Farbtöpfe
const LB_EMOTES = ['👋', '😂', '❤️', '😱', '🐺', '🐑'];      // Tasten 1–6
const LB_TEMPO = 230;
const LB_TUER = { x: 555, y: 236 };                          // 🚪 Hier kommen neue Spieler rein
const LB_MODI = [
  { art: 'normal', text: '🐑 Normales Spiel' },
  { art: 'jagd', text: '🌕 Werwolf-Jagd' },
  { art: 'sns', text: '🎭 SNS' },
];
// Knöpfe
const LB_VERLASSEN = { x: 14, y: 14, w: 180, h: 38 };
const LB_SHOP = { x: 40, y: 92, w: 110, h: 112 };            // (der Kleiderschrank)
const LB_LINKS = { x: 628, y: 118, w: 34, h: 46 };
const LB_RECHTS = { x: 888, y: 118, w: 34, h: 46 };
const LB_MODUS = { x: 668, y: 160, w: 214, h: 32 };
const LB_EIGENES = { x: 470, y: 536, w: 200, h: 44 };
const LB_START = { x: 690, y: 522, w: 250, h: 62 };
const lbTopf = i => ({ x: 352 + i * 48, y: 448, w: 42, h: 46 });
const lbEmoteKnopf = i => ({ x: 14 + i * 50, y: 62, w: 44, h: 40 });

const lb = {
  ich: { x: LB_TUER.x, y: LB_TUER.y + 10, r: 1, l: false, phase: 0 }, ziel: null,
  pos: new Map(),       // nr → { x, y, zx, zy, r, l, phase } (die anderen)
  emo: new Map(),       // nr → { e, t }   😂
  blase: new Map(),     // nr → { text, t }  💬
  meineFarbe: '#ffffff', modus: 'normal', karte: null,
  takt: 0, listeNeu: false, outfitJson: '', outfitPruef: 0, emoZeit: -9, warAn: false,
};
try { const f = localStorage.getItem('schafspelz-lobbyfarbe'); if (LB_FARBEN.includes(f)) lb.meineFarbe = f; } catch (e) { /* egal */ }

function lbAn() { return zustand === 'titel' && mp.aktiv; }
function lbMeineNr() { return mp.rolle === 'host' ? 0 : (mp.nr || 0); }

// ----- Wer ist da? (Name, Farbe, Outfit) -----
function lbSpielerListe() {
  if (mp.rolle === 'host') return [
    { nr: 0, name: MP_HOST_NAME, farbe: lb.meineFarbe, outfit: meinOutfit(), host: true },
    ...[...mp.andere.values()].sort((a, b) => a.nr - b.nr).map(g => ({ nr: g.nr, name: g.name, farbe: g.farbe, outfit: g.outfit || {} })),
  ];
  return (mp.lobby || []).map((n, i) => ({ nr: n.nr ?? i, name: n.name, farbe: n.farbe, outfit: outfitPruefen(n.outfit), host: (n.nr ?? i) === 0 }));
}
function lbFarbeVon(nr) { const s = lbSpielerListe().find(s => s.nr === nr); return s ? s.farbe : '#ffffff'; }

// Gastgeber: Keine zwei Spieler mit der gleichen Farbe!
function lbFarbenEindeutig() {
  const belegt = new Set([lb.meineFarbe]);
  for (const g of [...mp.andere.values()].sort((a, b) => a.nr - b.nr)) {
    if (belegt.has(g.farbe) || !LB_FARBEN.includes(g.farbe)) g.farbe = LB_FARBEN.find(f => !belegt.has(f)) || g.farbe;
    belegt.add(g.farbe);
  }
}
// Die Lobby-Liste schickt jetzt auch Nummer, Outfit, Karte und Modus mit
mpLobbySenden = function () {
  lbFarbenEindeutig();
  const lobby = lbSpielerListe();
  mpAnAlle({ t: 'lobby', lobby, karte: kartenNr, modus: lb.modus });
  lb.listeNeu = false;
};

// ----- Nachrichten vom Gast (beim Gastgeber) -----
const lbAltVomGast = mpVomGast;
mpVomGast = function (g, d) {
  if (d && d.t === 'lp') {   // 🐑 Wo ist der Gast im Stall?
    const x = Number(d.x), y = Number(d.y);
    if (isFinite(x) && isFinite(y)) g.lb = { x: begrenzt(x, LB_BODEN.x1, LB_BODEN.x2), y: begrenzt(y, LB_BODEN.y1 - 20, LB_BODEN.y2), r: d.r < 0 ? -1 : 1, l: !!d.l };
    return;
  }
  if (d && d.t === 'lfarbe') {   // 🎨 Gast will eine Farbe
    const belegt = lbSpielerListe().filter(s => s.nr !== g.nr).map(s => s.farbe);
    if (LB_FARBEN.includes(d.f) && !belegt.includes(d.f)) { g.farbe = d.f; mpLobbySenden(); }
    return;
  }
  if (d && d.t === 'lemo') {   // 😂 Emote an alle weitergeben
    const e = Number(d.e) | 0;
    if (e >= 0 && e < LB_EMOTES.length && zeit - (g.lbEmoZeit || -9) > 0.5) { g.lbEmoZeit = zeit; lbEmoteZeigen(g.nr, e); mpAnAlle({ t: 'lemo', nr: g.nr, e }); }
    return;
  }
  if (d && d.t === 'outfit') lb.listeNeu = true;   // 🛍️ Neue Sachen? Dann sehen es gleich alle
  lbAltVomGast(g, d);
};

// ----- Nachrichten vom Gastgeber (beim Gast) -----
const lbAltVomHost = mpVomHost;
mpVomHost = function (d) {
  if (d && d.t === 'lb') { lbPositionen(d.p); return; }
  if (d && d.t === 'lemo') { if (d.nr !== lbMeineNr()) lbEmoteZeigen(Number(d.nr) | 0, Number(d.e) | 0); return; }
  if (d && d.t === 'lobby') {
    if (KARTEN[d.karte]) { lb.karte = d.karte; kartenNr = d.karte; }
    if (LB_MODI.some(m => m.art === d.modus)) lb.modus = d.modus;
    if (d.zurueck) lbReinkommen();
  }
  lbAltVomHost(d);
};
function lbPositionen(p) {
  if (!Array.isArray(p)) return;
  const da = new Set();
  for (const a of p) {
    if (!Array.isArray(a)) continue;
    const nr = Number(a[0]) | 0;
    da.add(nr);
    if (nr === lbMeineNr()) continue;
    const alt = lb.pos.get(nr);
    if (alt) Object.assign(alt, { zx: a[1], zy: a[2], r: a[3], l: !!a[4] });
    else lb.pos.set(nr, { x: a[1], y: a[2], zx: a[1], zy: a[2], r: a[3], l: !!a[4], phase: 0 });
  }
  for (const nr of [...lb.pos.keys()]) if (!da.has(nr)) lb.pos.delete(nr);
}

// ----- Der Gastgeber nimmt beim START die Lobby-Farben mit ins Spiel -----
const lbAltSpielStart = mpSpielStart;
mpSpielStart = function () {
  if (spieler) spieler.farbe = lb.meineFarbe;
  const menschen = new Set([lb.meineFarbe]), plaetze = new Set();
  for (const g of mp.andere.values()) { const s = schafe[g.nr]; if (s && !s.istSpieler) { menschen.add(g.farbe); plaetze.add(g.nr); } }
  // Ein Computer-Schaf mit derselben Farbe wie ein echter Spieler? Bekommt eine andere!
  const belegt = new Set(menschen);
  schafe.forEach((s, i) => {
    if (s.istSpieler || plaetze.has(i)) return;
    if (belegt.has(s.farbe)) s.farbe = [...FARBEN, ...LB_FARBEN].find(f => !belegt.has(f)) || s.farbe;
    belegt.add(s.farbe);
  });
  lbAltSpielStart();
};

// ----- 💬 Chat-Nachrichten erscheinen als Sprechblase über dem Schaf -----
const lbAltChat = chatZeigeNachricht;
chatZeigeNachricht = function (n) {
  lbAltChat(n);
  if (!n || n.system || !lbAn()) return;
  const s = lbSpielerListe().find(s => s.name === n.name);
  if (s) lb.blase.set(s.nr, { text: String(n.text).slice(0, 60), t: zeit });
};

// ----- Bewegen + Senden -----
function lbReinkommen() {   // Rein in den Stall (durch die Tür)
  lb.ich = { x: LB_TUER.x, y: LB_TUER.y, r: 1, l: false, phase: 0 };
  lb.ziel = { x: LB_TUER.x + (Math.random() - 0.5) * 300, y: 330 + Math.random() * 60 };
  for (const k in tasten) tasten[k] = false;
}
function lbUpdate(dt) {
  if (!lb.warAn) { lb.warAn = true; lbReinkommen(); lb.listeNeu = true; }
  const ich = lb.ich;
  let dx = 0, dy = 0;
  if (tasten['arrowleft'] || tasten['a']) dx -= 1;
  if (tasten['arrowright'] || tasten['d']) dx += 1;
  if (tasten['arrowup'] || tasten['w']) dy -= 1;
  if (tasten['arrowdown'] || tasten['s']) dy += 1;
  if (dx || dy) lb.ziel = null;
  else if (lb.ziel) {
    const zx = lb.ziel.x - ich.x, zy = lb.ziel.y - ich.y, d = Math.hypot(zx, zy);
    if (d < 6) lb.ziel = null; else { dx = zx / d; dy = zy / d; }
  }
  const len = Math.hypot(dx, dy);
  ich.l = len > 0;
  if (len > 0) {
    ich.x = begrenzt(ich.x + dx / len * LB_TEMPO * dt, LB_BODEN.x1, LB_BODEN.x2);
    ich.y = begrenzt(ich.y + dy / len * LB_TEMPO * dt, LB_BODEN.y1 - (ich.y < LB_BODEN.y1 ? 20 : 0), LB_BODEN.y2);
    if (Math.abs(dx) > 0.1) ich.r = dx > 0 ? 1 : -1;
    ich.phase += dt * 12;
  }
  // Die anderen weich hinterher
  const f = Math.min(1, dt * 12);
  for (const p of lb.pos.values()) {
    if (Math.hypot(p.zx - p.x, p.zy - p.y) > 250) { p.x = p.zx; p.y = p.zy; }
    p.x += (p.zx - p.x) * f; p.y += (p.zy - p.y) * f;
    if (p.l) p.phase += dt * 12;
  }
  if (mp.rolle === 'host') for (const g of mp.andere.values()) {
    if (!g.lb) continue;
    const p = lb.pos.get(g.nr) || { x: g.lb.x, y: g.lb.y, phase: 0 };
    Object.assign(p, { zx: g.lb.x, zy: g.lb.y, r: g.lb.r, l: g.lb.l });
    lb.pos.set(g.nr, p);
  }
  if (mp.rolle === 'host') for (const nr of [...lb.pos.keys()]) if (![...mp.andere.values()].some(g => g.nr === nr && g.lb)) lb.pos.delete(nr);
  // 🛍️ Neue Sachen angezogen? (z. B. im Shop)
  lb.outfitPruef -= dt;
  if (lb.outfitPruef <= 0) {
    lb.outfitPruef = 1;
    const o = JSON.stringify(meinOutfit());
    if (o !== lb.outfitJson) { lb.outfitJson = o; if (mp.rolle === 'host') lb.listeNeu = true; else mpSende({ t: 'outfit', o: meinOutfit() }); }
  }
  // Senden (15-mal pro Sekunde)
  lb.takt -= dt;
  if (lb.takt > 0) return;
  lb.takt = 1 / MP_RATE;
  const rund = v => Math.round(v);
  if (mp.rolle === 'host') {
    if (lb.listeNeu) mpLobbySenden();
    const p = [[0, rund(ich.x), rund(ich.y), ich.r, ich.l ? 1 : 0]];
    for (const g of mp.andere.values()) if (g.lb) p.push([g.nr, rund(g.lb.x), rund(g.lb.y), g.lb.r, g.lb.l ? 1 : 0]);
    mpAnAlle({ t: 'lb', p });
  } else mpSende({ t: 'lp', x: rund(ich.x), y: rund(ich.y), r: ich.r, l: ich.l ? 1 : 0 });
}

// ----- Was man in der Lobby machen kann -----
function lbEmoteZeigen(nr, e) { if (LB_EMOTES[e]) { lb.emo.set(nr, { e: LB_EMOTES[e], t: zeit }); if (nr !== lbMeineNr()) sound.plopp(); } }
function lbEmote(e) {
  if (zeit - lb.emoZeit < 0.5 || !LB_EMOTES[e]) return;
  lb.emoZeit = zeit;
  lbEmoteZeigen(lbMeineNr(), e); sound.plopp();
  if (mp.rolle === 'host') mpAnAlle({ t: 'lemo', nr: 0, e }); else mpSende({ t: 'lemo', e });
}
function lbFarbeWaehlen(i) {
  const f = LB_FARBEN[i];
  if (!f) return;
  const belegt = lbSpielerListe().filter(s => s.nr !== lbMeineNr()).map(s => s.farbe);
  if (belegt.includes(f)) { sound.fehler(); zeigeNachricht('Diese Farbe hat schon jemand! 🎨', 2); return; }
  sound.pling();
  try { localStorage.setItem('schafspelz-lobbyfarbe', f); } catch (e) { /* egal */ }
  if (mp.rolle === 'host') { lb.meineFarbe = f; mpLobbySenden(); }
  else mpSende({ t: 'lfarbe', f });
  funken(lb.ich.x, lb.ich.y - 20, 18, [f, '#ffffff'], 200, 5, 0.8, 300);   // Farbspritzer!
}
function lbTopfNah() {   // E-Taste: Farbe vom nächsten Topf
  for (let i = 0; i < LB_FARBEN.length; i++) { const t = lbTopf(i); if (Math.hypot(lb.ich.x - (t.x + t.w / 2), lb.ich.y - (t.y + 10)) < 60) { lbFarbeWaehlen(i); return; } }
  zeigeNachricht('Lauf zu einem Farbtopf 🎨 (oder klick drauf)', 2);
}
function lbVerlassen() {
  for (const g of mp.andere.values()) { try { g.conn.close(); } catch (e) { /* egal */ } }
  mp.andere.clear(); mp.lobby = null;
  lb.pos.clear(); lb.emo.clear(); lb.blase.clear(); lb.warAn = false;
  mpVerbindungWeg('');
  mpStatus('👋 Du hast den Raum verlassen.');
}
function lbStarten() {
  sound.klack();
  if (lb.modus === 'jagd') starteJagd();
  else if (lb.modus === 'sns') starteSNS();
  else starteMitKarte(kartenNr);
}
function lbKlick(p) {
  if (imRechteck(p, TON_KNOPF)) { tonUmschalten(); return; }
  if (imRechteck(p, LB_VERLASSEN)) { lbVerlassen(); return; }
  if (imRechteck(p, LB_SHOP)) { zustand = 'shop'; sound.klack(); return; }
  for (let i = 0; i < LB_EMOTES.length; i++) if (imRechteck(p, lbEmoteKnopf(i))) { lbEmote(i); return; }
  for (let i = 0; i < LB_FARBEN.length; i++) if (imRechteck(p, lbTopf(i))) { lbFarbeWaehlen(i); return; }
  if (mp.rolle === 'host') {
    if (imRechteck(p, LB_LINKS) || imRechteck(p, LB_RECHTS)) { kartenNr = (kartenNr + (imRechteck(p, LB_RECHTS) ? 1 : KARTEN.length - 1)) % KARTEN.length; sound.klack(); mpLobbySenden(); return; }
    if (imRechteck(p, LB_MODUS)) { const i = LB_MODI.findIndex(m => m.art === lb.modus); lb.modus = LB_MODI[(i + 1) % LB_MODI.length].art; sound.klack(); mpLobbySenden(); return; }
    if (imRechteck(p, LB_EIGENES)) { zustand = 'einstellungen'; sound.klack(); return; }
    if (imRechteck(p, LB_START)) { lbStarten(); return; }
  }
  if (p.y > LB_BODEN.y1 - 40 && p.y < LB_BODEN.y2 + 30) lb.ziel = { x: begrenzt(p.x, LB_BODEN.x1, LB_BODEN.x2), y: begrenzt(p.y, LB_BODEN.y1, LB_BODEN.y2) };   // Hinlaufen
}

// ----- 🎨 Malen: der Warte-Stall -----
function lbStall() {
  // Rückwand aus Holzbrettern
  ctx.fillStyle = '#7a4a26'; ctx.fillRect(0, 0, W, 215);
  for (let i = 0; i < 24; i++) { ctx.fillStyle = i % 2 ? '#86522b' : '#6f4322'; ctx.fillRect(i * 40, 0, 38, 215); }
  ctx.fillStyle = '#4a2c14'; ctx.fillRect(0, 84, W, 8); ctx.fillRect(0, 207, W, 10);
  // Fenster mit Himmel und Wolken
  for (const fx of [230, 400]) {
    const g = ctx.createLinearGradient(0, 100, 0, 180); g.addColorStop(0, '#7cc8f5'); g.addColorStop(1, '#d8f1ff');
    ctx.fillStyle = '#4a2c14'; ctx.fillRect(fx - 6, 100, 112, 92);
    ctx.fillStyle = g; ctx.fillRect(fx, 106, 100, 80);
    ctx.save(); ctx.beginPath(); ctx.rect(fx, 106, 100, 80); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; const wx = fx + ((zeit * 10 + fx) % 140) - 20; ellipse(wx, 130, 22, 9); ctx.fill(); ellipse(wx + 14, 124, 14, 9); ctx.fill();
    ctx.fillStyle = '#6abf4b'; ctx.fillRect(fx, 168, 100, 18);
    ctx.restore();
    ctx.fillStyle = '#4a2c14'; ctx.fillRect(fx + 47, 106, 6, 80); ctx.fillRect(fx, 143, 100, 6);
  }
  // 🚪 Stalltür (hier kommen neue Spieler rein)
  ctx.fillStyle = '#4a2c14'; rundesRechteck(LB_TUER.x - 44, 112, 88, 104, 8); ctx.fill();
  ctx.fillStyle = '#9a6234'; ctx.fillRect(LB_TUER.x - 38, 118, 76, 98);
  ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(LB_TUER.x - 38, 118); ctx.lineTo(LB_TUER.x + 38, 214); ctx.moveTo(LB_TUER.x + 38, 118); ctx.lineTo(LB_TUER.x - 38, 214); ctx.stroke();
  // Laternen
  for (const lx of [175, 345, 760]) {
    const fl = 0.85 + Math.sin(zeit * 9 + lx) * 0.08;
    const g = ctx.createRadialGradient(lx, 70, 4, lx, 70, 90 * fl); g.addColorStop(0, 'rgba(255,210,120,0.45)'); g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 100, 0, 200, 180);
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(lx - 1, 0, 2, 58); ctx.fillRect(lx - 9, 58, 18, 22);
    ctx.fillStyle = `rgba(255,220,130,${fl})`; ctx.fillRect(lx - 6, 61, 12, 16);
  }
  // Boden aus Stroh-Brettern
  const g = ctx.createLinearGradient(0, 215, 0, H); g.addColorStop(0, '#d8b26a'); g.addColorStop(1, '#b98d48');
  ctx.fillStyle = g; ctx.fillRect(0, 215, W, H - 215);
  ctx.strokeStyle = 'rgba(120,80,30,0.25)'; ctx.lineWidth = 2;
  for (let y = 250; y < H; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,230,150,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const x = (i * 137) % W, y = 228 + (i * 71) % 350, a = (i * 1.7) % 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 4); ctx.stroke(); }
  // Heuballen in der Ecke
  for (const [hx, hy] of [[905, 250], [880, 226]]) { ctx.fillStyle = '#e8c45a'; rundesRechteck(hx - 45, hy - 34, 90, 54, 10); ctx.fill(); ctx.strokeStyle = '#c9a23e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - 38, hy - 14); ctx.lineTo(hx + 38, hy - 14); ctx.moveTo(hx - 38, hy + 2); ctx.lineTo(hx + 38, hy + 2); ctx.stroke(); }
}
function lbSchrank() {   // 🛍️ Kleiderschrank = Shop
  const r = LB_SHOP, hover = imRechteck(maus, r);
  ctx.fillStyle = hover ? '#a8743f' : '#8f5f31'; rundesRechteck(r.x, r.y, r.w, r.h, 8); ctx.fill();
  ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y + 6); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 6); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ellipse(r.x + r.w / 2 - 7, r.y + 60, 3, 3); ctx.fill(); ellipse(r.x + r.w / 2 + 7, r.y + 60, 3, 3); ctx.fill();
  text('🎩', r.x + r.w / 2, r.y + 30, 26, '#fff', 'center', false);
  text('🛍️ Shop', r.x + r.w / 2, r.y + r.h - 18, 15, '#fff');
}
function lbTafel() {   // 🗺️ Welche Karte wird gespielt?
  ctx.fillStyle = '#4a2c14'; rundesRechteck(620, 96, 310, 104, 10); ctx.fill();
  ctx.fillStyle = '#25402c'; rundesRechteck(626, 102, 298, 92, 7); ctx.fill();
  const k = KARTEN[kartenNr] || KARTEN[0];
  text('Karte', 775, 116, 13, '#cfe8c9', 'center', false);
  text(`${k.emoji} ${k.name}`, 775, 140, 22, '#ffffff', 'center', false);
  const modus = LB_MODI.find(m => m.art === lb.modus) || LB_MODI[0];
  if (mp.rolle === 'host') {
    for (const [r, t] of [[LB_LINKS, '◀'], [LB_RECHTS, '▶']]) { ctx.fillStyle = imRechteck(maus, r) ? '#ffd166' : '#ffffff33'; rundesRechteck(r.x, r.y, r.w, r.h, 7); ctx.fill(); text(t, r.x + r.w / 2, r.y + r.h / 2, 18, '#fff', 'center', false); }
    ctx.fillStyle = imRechteck(maus, LB_MODUS) ? '#ffd166' : '#ffffff26'; rundesRechteck(LB_MODUS.x, LB_MODUS.y, LB_MODUS.w, LB_MODUS.h, 8); ctx.fill();
    text(modus.text + '  🔄', LB_MODUS.x + LB_MODUS.w / 2, LB_MODUS.y + LB_MODUS.h / 2, 14, '#fff', 'center', false);
  } else text(modus.text, 775, 176, 15, '#ffd166', 'center', false);
}
function lbToepfe() {   // 🎨
  text('🎨 Deine Farbe:', 344, 432, 15, '#fff', 'right');
  const liste = lbSpielerListe(), meine = lbFarbeVon(lbMeineNr());
  LB_FARBEN.forEach((f, i) => {
    const t = lbTopf(i), hat = liste.find(s => s.farbe === f), hover = imRechteck(maus, t);
    ctx.fillStyle = '#6b6f7a'; rundesRechteck(t.x + 3, t.y + 10, t.w - 6, t.h - 10, 6); ctx.fill();   // Eimer
    ctx.fillStyle = f; ellipse(t.x + t.w / 2, t.y + 12, t.w / 2 - 3, 8); ctx.fill();                     // Farbe
    ctx.strokeStyle = '#3b3f4a'; ctx.lineWidth = 2; ellipse(t.x + t.w / 2, t.y + 12, t.w / 2 - 3, 8); ctx.stroke();
    if (f === meine) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; rundesRechteck(t.x - 2, t.y - 4, t.w + 4, t.h + 8, 8); ctx.stroke(); }
    else if (hat) text('✖', t.x + t.w / 2, t.y + 30, 16, '#ff6b6b', 'center', false);
    else if (hover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rundesRechteck(t.x - 2, t.y - 4, t.w + 4, t.h + 8, 8); ctx.stroke(); }
  });
}
function lbFigur(s, p, ich) {
  const x = p.x, y = p.y;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(x, y + 26, 30, 8); ctx.fill();
  zeichneSchafKoerper(x, y, s.farbe, p.r || 1, p.phase || 0, !!p.l, 1, false, s.outfit);
  text((s.host ? '👑 ' : '') + s.name + (ich ? ' (du)' : ''), x, y - 52, 14, ich ? '#ffd166' : '#ffffff');
  const e = lb.emo.get(s.nr);
  if (e && zeit - e.t < 2.4) {
    const k = (zeit - e.t) / 2.4, gr = k < 0.15 ? k / 0.15 : 1;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    text(e.e, x, y - 82 - k * 30, 34 * gr, '#fff', 'center', false);
    ctx.globalAlpha = 1;
  }
  const b = lb.blase.get(s.nr);
  if (b && zeit - b.t < 5) {
    ctx.font = 'bold 14px system-ui, sans-serif';
    const bw = Math.min(260, ctx.measureText(b.text).width + 20), bh = 28, bx = begrenzt(x - bw / 2, 6, W - bw - 6), by = y - 112;
    ctx.globalAlpha = zeit - b.t > 4.5 ? (5 - (zeit - b.t)) / 0.5 : 1;
    ctx.fillStyle = '#fff'; rundesRechteck(bx, by, bw, bh, 10); ctx.fill();
    dreieck(x - 7, by + bh - 1, x + 7, by + bh - 1, x, by + bh + 9);
    ctx.save(); ctx.beginPath(); ctx.rect(bx + 6, by, bw - 12, bh); ctx.clip();
    text(b.text, bx + bw / 2, by + bh / 2, 14, '#1b1f3a', 'center', false); ctx.restore();
    ctx.globalAlpha = 1;
  }
}
function zeichneLobby() {
  lbStall();
  lbSchrank();
  lbTafel();
  // Oben: Raum-Code
  ctx.fillStyle = 'rgba(20,12,4,0.55)'; rundesRechteck(W / 2 - 150, 10, 300, 70, 14); ctx.fill();
  text(`🏠 Raum ${mp.code}`, W / 2, 36, 30, '#ffd166');
  text(mp.rolle === 'host' ? 'Sag deinen Freunden den Code!' : 'Warte-Stall – gleich geht\'s los!', W / 2, 66, 14, '#ffffff', 'center', false);
  const liste = lbSpielerListe();
  text(`👥 ${liste.length} / ${MP_MAX}`, W - 110, 32, 20, '#fff');
  zeichneTonKnopf();
  zeichneKnopf(LB_VERLASSEN, '🚪 Raum verlassen', '#ff8a8a');
  LB_EMOTES.forEach((e, i) => { const r = lbEmoteKnopf(i); ctx.fillStyle = imRechteck(maus, r) ? '#ffffff55' : 'rgba(20,12,4,0.45)'; rundesRechteck(r.x, r.y, r.w, r.h, 9); ctx.fill(); text(e, r.x + r.w / 2, r.y + r.h / 2 + 1, 22, '#fff', 'center', false); text(String(i + 1), r.x + r.w - 7, r.y + r.h - 6, 10, '#ffd166', 'center', false); });
  lbToepfe();
  // Alle Schafe (hinten zuerst)
  const figuren = [];
  for (const s of liste) {
    if (s.nr === lbMeineNr()) figuren.push([s, lb.ich, true]);
    else if (lb.pos.has(s.nr)) figuren.push([s, lb.pos.get(s.nr), false]);
  }
  figuren.sort((a, b) => a[1].y - b[1].y);
  for (const [s, p, ich] of figuren) lbFigur(s, p, ich);
  // Partikel (Farbspritzer)
  for (const p of partikel) { ctx.globalAlpha = Math.max(0, p.t / (p.max || 1)); ctx.fillStyle = p.farbe || '#fff'; ellipse(p.x, p.y, p.groesse || 4, p.groesse || 4); ctx.fill(); } ctx.globalAlpha = 1;
  // Unten: Start (Gastgeber) oder warten (Gast)
  if (mp.rolle === 'host') {
    zeichneKnopf(LB_EIGENES, '⚙️ Eigenes Spiel', '#c9a0ff');
    const puls = 1 + Math.sin(zeit * 4) * 0.03;
    ctx.save(); ctx.translate(LB_START.x + LB_START.w / 2, LB_START.y + LB_START.h / 2); ctx.scale(puls, puls); ctx.translate(-(LB_START.x + LB_START.w / 2), -(LB_START.y + LB_START.h / 2));
    zeichneKnopf(LB_START, '▶ START!', '#4ade80'); ctx.restore();
    text(liste.length < 2 ? 'Fehlende Plätze füllen Computer-Schafe 🤖' : `${liste.length} Spieler + Computer-Schafe`, LB_START.x + LB_START.w / 2, LB_START.y - 10, 12, '#ffffff', 'center', false);
  } else {
    const punkte = '.'.repeat(1 + Math.floor(zeit * 2) % 3);
    text(`⏳ Warte auf den Gastgeber${punkte}`, 815, 552, 18, '#ffd166');
  }
  text(touchModus ? '👆 Tippe auf den Boden zum Laufen' : '⌨️ WASD / Pfeile: laufen  •  1–6: Emotes  •  E: Farbtopf  •  T: Chat', W / 2, 594 - 4, 12, '#5a3a18', 'center', false);
  if (nachricht) text(nachricht.text, W / 2, 210, 18, '#ffd166');
}

// ----- Einhängen: Malen, Update, Tasten, Klicks -----
const lbAltTitel = zeichneTitel;
zeichneTitel = function () { if (mp.aktiv) zeichneLobby(); else lbAltTitel(); };
const lbAltUpdate = update;
update = function (dt) {
  lbAltUpdate(dt);
  if (zustand === 'titel') { const box = document.getElementById('mp-box'); if (box) box.style.display = mp.aktiv ? 'none' : 'block'; }
  if (lbAn()) lbUpdate(dt);
  else if (!mp.aktiv) lb.warAn = false;
  else if (zustand !== 'titel' && zustand !== 'shop' && zustand !== 'einstellungen' && zustand !== 'rollen') lb.warAn = false;   // Nach dem Spiel kommt man wieder durch die Tür
};
addEventListener('keydown', e => {
  if (!lbAn() || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
  const k = e.key.toLowerCase();
  let meins = true;
  if (/^[1-6]$/.test(k)) { if (!e.repeat) lbEmote(Number(k) - 1); }
  else if (k === 'e') { if (!e.repeat) lbTopfNah(); }
  else if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'enter', ' '].includes(k)) { tasten[k] = true; e.preventDefault(); }
  else meins = false;
  if (meins) { tonStart(); e.stopImmediatePropagation(); }   // (Pfeile sollen hier laufen, nicht die Karte wechseln)
}, true);
addEventListener('pointerdown', e => {
  if (!lbAn() || e.target !== canvas) return;
  e.stopImmediatePropagation();
  tonStart();
  if (e.pointerType === 'touch' || e.pointerType === 'pen') touchModus = true;
  const p = punkt(e);
  maus = p;
  lbKlick(p);
}, true);
