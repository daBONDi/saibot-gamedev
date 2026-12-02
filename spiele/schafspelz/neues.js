// 📰 Neuigkeiten: Was ist neu im Spiel? (Idee von Tobias)
// Bei neuen Rollen gibt es ein kleines animiertes Erklär-Video ▶
// Diese Datei wird NACH spiel.js geladen und benutzt dessen Helfer (text, ellipse, zeichneSchafKoerper ...).
'use strict';

// ===== Die Liste: oben das Neueste =====
// "video" = Name von einem Video unten in VIDEOS
const NEUIGKEITEN = [
  { v: 37, emoji: '🐍', titel: 'Schlangenwolf wie die Viper', text: 'Wolf-Rolle: Er spuckt Säure! Wolle löst sich auf – bis nur ein Knochen bleibt.', video: 'schlange' },
  { v: 36, emoji: '🤫', titel: 'Neue Rollen-Vorstellung',      text: 'Pssst! Dann dein Team im Scheinwerferlicht – und deine Rolle groß in Farbe.' },
  { v: 33, emoji: '🌋', titel: 'Neue Karte: Vulkaninsel',       text: 'Lava rundherum, Höhlen statt Gruben – wer rausfliegt, versinkt in der Lava!' },
  { v: 32, emoji: '🎬', titel: 'Neue Fress-Animationen',        text: 'Riesenmaul, Nacht-Angriff und Umhauen – mit rotem Hintergrund.' },
  { v: 29, emoji: '🛍️', titel: 'Shop & Erfolge',                text: 'Sammle Wolltaler: Hüte, Brillen und Haustiere zum Streicheln!' },
  { v: 27, emoji: '🔪', titel: 'Neue Rolle: Schlachter',   text: 'Wolf-Rolle: Rate beim Treffen eine Rolle. Richtig? HAPS!', video: 'schlachter' },
  { v: 26, emoji: '🤠', titel: 'Neue Rolle: Lassoschaf',  text: 'Schaf-Rolle: Angel Rausgeworfene mit dem Lasso zurück!', video: 'lasso' },
  { v: 24, emoji: '🌀', titel: 'Neue Sabotage: Wolfsfluch',     text: 'Keine Glocke, keine Rollen – bis einer den Fluch an der Glocke bricht.' },
  { v: 21, emoji: '🎭', titel: 'Rollen bearbeiten',             text: 'Bei „Eigenes Spiel“: Stell ein, wie oft jede Rolle vorkommt.' },
  { v: 20, emoji: '📦', titel: 'Neue Rolle: Beweiser',    text: 'Schaf-Rolle: Gefressen? Als Geist schickst du einen Beweis.', video: 'beweiser' },
  { v: 17, emoji: '🤥', titel: 'Neue Rolle: Lügenbaron',   text: 'Wolf-Rolle: Lüg beim Treffen und schwärze ein Schaf an!', video: 'luegner' },
  { v: 13, emoji: '✨', titel: 'Beweis-Aufgaben',               text: 'Manche Aufgaben leuchten – dann wissen alle: echtes Schaf!' },
  { v: 12, emoji: '🪛', titel: 'Neue Rolle: Mäh-negeur',  text: 'Schaf-Rolle: Du darfst durch die Gruben – wie ein Wolf!', video: 'maehneur' },
  { v: 10, emoji: '🚀', titel: 'Neue Karte: Spaceship Mäh',     text: 'Gänge, Räume, Schächte – und raus durch die Luftschleuse!' },
];
const NEUES_VERSION = NEUIGKEITEN[0].v;
const NEUES_KNOPF = { x: 14, y: 60, w: 220, h: 36 };   // Auf dem Titelbild links, unter dem Shop (oben rechts ist das Online-Spiel)
const NEUES_ZURUECK = { x: 380, y: 544, w: 200, h: 44 };
const VIDEO_NOCHMAL = { x: 250, y: 534, w: 210, h: 48 };
const VIDEO_ZURUECK = { x: 500, y: 534, w: 210, h: 48 };
const NV = { x: 60, y: 62, w: 840, h: 360 };   // 🎬 Die Leinwand für die Videos
let neuesGesehen = 0;
try { neuesGesehen = Number(localStorage.getItem('schafspelz-neues')) || 0; } catch (e) { /* egal */ }
let neuesVideo = null;   // { art, t0, vorher } = Dieses Video läuft gerade

function neuesOeffnen() {
  zustand = 'neues'; neuesVideo = null; sound.klack();
  neuesVorher = neuesGesehen;   // (Alles danach bekommt einen gelben Rand)
  neuesGesehen = NEUES_VERSION;
  try { localStorage.setItem('schafspelz-neues', String(NEUES_VERSION)); } catch (e) { /* egal */ }
}
function neuesKarten() {   // Wo steht welche Neuigkeit? (2 Spalten)
  return NEUIGKEITEN.slice(0, 12).map((n, i) => {   // (Es passen 12 auf den Bildschirm – die neuesten)
    const x = i % 2 ? 490 : 30, y = 74 + Math.floor(i / 2) * 76;
    return { n, x, y, w: 440, h: 68, video: n.video ? { x: x + 440 - 100, y: y + 15, w: 88, h: 38 } : null };
  });
}
function zeichneNeuesKnopf() {   // (wird vom Titelbild aufgerufen)
  trailerAutomatisch();   // 🎬 Neuer Trailer? Beim ersten Mal läuft er von selbst!
  zeichneKnopf(NEUES_KNOPF, '📰 Neuigkeiten', '#7df9ff');
  if (neuesGesehen < NEUES_VERSION) {   // Roter „NEU!“-Punkt, bis man reingeschaut hat
    const puls = 1 + Math.sin(zeit * 6) * 0.1;
    ctx.fillStyle = '#ff4d4d'; ellipse(NEUES_KNOPF.x + NEUES_KNOPF.w - 26, NEUES_KNOPF.y + 4, 24 * puls, 13 * puls); ctx.fill();
    text('NEU!', NEUES_KNOPF.x + NEUES_KNOPF.w - 26, NEUES_KNOPF.y + 5, 13, '#fff', 'center', false);
  }
}

function zeichneNeues() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1f3a'); g.addColorStop(1, '#2e2552');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer) { zeichneTrailer(); return; }   // 🎬
  if (neuesVideo) { zeichneVideo(); return; }
  text('📰 Was ist neu?', W / 2, 36, 32, '#ffd166');
  for (const k of neuesKarten()) {
    const hover = imRechteck(maus, k);
    ctx.fillStyle = hover && k.video ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)';
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
    if (k.n.v > neuesGesehenAlt()) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.stroke(); }
    text(k.n.emoji, k.x + 32, k.y + k.h / 2, 30, '#fff', 'center', false);
    text(k.n.titel, k.x + 62, k.y + 20, 16, '#fff', 'left', false);
    umbrechen(k.n.text, k.x + 62, k.y + 34, k.video ? 260 : 360, 15, 13, '#cfd3ff');
    if (k.video) {
      ctx.fillStyle = imRechteck(maus, k.video) ? '#fff' : '#4ade80';
      rundesRechteck(k.video.x, k.video.y, k.video.w, k.video.h, 10); ctx.fill();
      text(VIDEOS[k.n.video].trailer ? '🎬 Trailer' : '▶ Video', k.video.x + k.video.w / 2, k.video.y + k.video.h / 2, 16, '#1b1f3a', 'center', false);
    }
  }
  zeichneKnopf(NEUES_ZURUECK, '◀ Zurück', '#ffd166');
}
let neuesVorher = NEUES_VERSION;   // (Was war beim letzten Öffnen schon bekannt? Neues bekommt einen gelben Rand)
function neuesGesehenAlt() { return neuesVorher; }

function klickNeues(p) {
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer) { trailerZu(); return; }   // 🎬 Klick = überspringen / fertig
  if (neuesVideo) {
    if (imRechteck(p, VIDEO_NOCHMAL)) { videoStarten(neuesVideo.art); return; }
    if (imRechteck(p, VIDEO_ZURUECK)) { neuesVideo = null; sound.klack(); }
    return;
  }
  if (imRechteck(p, NEUES_ZURUECK)) { zustand = 'titel'; sound.klack(); return; }
  for (const k of neuesKarten()) if (k.n.video && imRechteck(p, k)) { if (VIDEOS[k.n.video].trailer) trailerStarten(k.n.video, 'neues'); else videoStarten(k.n.video); return; }
}
function neuesTaste(k) {
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer) {
    const fertig = zeit - neuesVideo.t0 >= videoLaenge(VIDEOS[neuesVideo.art]);
    if (k === 'escape' || (k === 'enter' && (!fertig || neuesVideo.zurueck === 'titel'))) trailerZu();
    else if (k === 'enter' || k === ' ') trailerStarten(neuesVideo.art, neuesVideo.zurueck);
    return;
  }
  if (k === 'escape') { if (neuesVideo) neuesVideo = null; else zustand = 'titel'; }
  else if (neuesVideo && (k === 'enter' || k === ' ')) videoStarten(neuesVideo.art);
}
function videoStarten(art) { neuesVideo = { art, t0: zeit, vorher: -1 }; sound.klack(); }

// ===== 🎬 Der Video-Spieler =====
function videoLaenge(v) { return v.szenen.reduce((a, s) => a + s.dauer, 0); }
function zeichneVideo() {
  const v = VIDEOS[neuesVideo.art], gesamt = videoLaenge(v);
  const t = Math.min(gesamt - 0.001, zeit - neuesVideo.t0);
  // Welche Szene läuft gerade?
  let start = 0, szene = v.szenen[0];
  for (const s of v.szenen) { if (t < start + s.dauer) { szene = s; break; } start += s.dauer; }
  const s = t - start;
  // Töne genau einmal abspielen
  const vorher = neuesVideo.vorher;
  if (vorher >= 0) for (const [wann, ton] of szene.toene || []) if (vorher < start + wann && t >= start + wann) ton();
  neuesVideo.vorher = t;
  text(v.titel, W / 2, 34, 28, '#ffd166');
  // Die Leinwand
  ctx.save();
  rundesRechteck(NV.x, NV.y, NV.w, NV.h, 16); ctx.clip();
  ctx.translate(NV.x, NV.y);
  szene.malen(s, s / szene.dauer);
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; rundesRechteck(NV.x, NV.y, NV.w, NV.h, 16); ctx.stroke();
  // Untertitel
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rundesRechteck(NV.x, 432, NV.w, 66, 12); ctx.fill();
  umbrechenMitte(szene.text, W / 2, 444, NV.w - 40, 24, 19, '#fff');
  // Fortschritt
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(NV.x, 510, NV.w, 8);
  ctx.fillStyle = '#4ade80'; ctx.fillRect(NV.x, 510, NV.w * Math.min(1, (zeit - neuesVideo.t0) / gesamt), 8);
  let x = NV.x; for (const sz of v.szenen) { x += NV.w * sz.dauer / gesamt; ctx.fillStyle = '#1b1f3a'; ctx.fillRect(x - 1, 510, 2, 8); }
  const fertig = zeit - neuesVideo.t0 >= gesamt;
  zeichneKnopf(VIDEO_NOCHMAL, fertig ? '⟲ Nochmal!' : '⟲ Von vorn', fertig ? '#4ade80' : '#9be89b');
  zeichneKnopf(VIDEO_ZURUECK, '◀ Zurück', '#ffd166');
}
function umbrechenMitte(t, x, y, maxB, zeilenH, groesse, farbe) {   // Text in mehreren Zeilen, in der Mitte
  ctx.font = `bold ${groesse}px system-ui, sans-serif`;
  const zeilen = []; let zeile = '';
  for (const wort of t.split(' ')) {
    const probe = zeile ? zeile + ' ' + wort : wort;
    if (ctx.measureText(probe).width > maxB && zeile) { zeilen.push(zeile); zeile = wort; } else zeile = probe;
  }
  if (zeile) zeilen.push(zeile);
  const y0 = y + (zeilen.length === 1 ? zeilenH / 2 : 0);
  zeilen.forEach((z, i) => text(z, x, y0 + i * zeilenH + 8, groesse, farbe, 'center', false));
}

// ===== Helfer zum Malen in den Videos (alles in Leinwand-Koordinaten: 840 × 360) =====
const VB = 840, VH = 360;
const vPhase = (s, a, b) => begrenzt((s - a) / (b - a), 0, 1);   // 0 vor a, 1 nach b, dazwischen langsam
const vMisch = (a, b, k) => a + (b - a) * k;
const VFARBEN = { lotte: '#ff9ecf', bolle: '#8fd3ff', wolke: '#ffe066', kruemel: '#9be89b', socke: '#c9a0ff', flocke: '#ffb36b' };
function vWiese() {
  const g = ctx.createLinearGradient(0, 0, 0, 210);
  g.addColorStop(0, '#7cc8f5'); g.addColorStop(1, '#d8f1ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VB, VH);
  ctx.fillStyle = '#6abf4b'; ctx.fillRect(0, 210, VB, VH - 210);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y, gr] of [[140, 60, 1], [520, 40, 1.3], [740, 90, 0.8]]) { const xx = (x + zeit * 8) % (VB + 120) - 60; ellipse(xx, y, 40 * gr, 16 * gr); ctx.fill(); ellipse(xx + 28 * gr, y - 9 * gr, 26 * gr, 15 * gr); ctx.fill(); }
  ctx.fillStyle = '#ffe066'; for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % VB, 225 + (i * 53) % 130, 4, 4);
}
function vSchaf(x, y, farbe, gr = 1, richtung = 1, laeuft = false, geist = false) {
  zeichneSchafKoerper(x, y, farbe, richtung, zeit * 14, laeuft, gr, geist);
}
function vSchild(x, y, t, farbe = '#fff', gr = 18) { text(t, x, y, gr, farbe); }
function vBlase(x, y, t, groesse = 15) {   // 💬 Sprechblase (Spitze zeigt nach unten auf (x, y))
  ctx.font = `bold ${groesse}px system-ui, sans-serif`;
  const b = ctx.measureText(t).width + 24, h = groesse + 18;
  const bx = begrenzt(x - b / 2, 6, VB - b - 6), by = y - h - 12;
  ctx.fillStyle = '#fff'; rundesRechteck(bx, by, b, h, 10); ctx.fill();
  dreieck(x - 8, by + h - 1, x + 8, by + h - 1, x, y);
  text(t, bx + b / 2, by + h / 2, groesse, '#1b1f3a', 'center', false);
}
function vMaus(x, y, klick = false) {   // 🖱️ Mauszeiger
  if (klick) { ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3; ellipse(x, y, 18, 18); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.lineTo(x + 6, y + 18); ctx.lineTo(x + 11, y + 28); ctx.lineTo(x + 15, y + 26); ctx.lineTo(x + 10, y + 16); ctx.lineTo(x + 18, y + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function vMausWeg(s, punkte) {   // punkte = [[zeit, x, y], ...] → wo ist die Maus gerade?
  let p = punkte[0];
  for (let i = 1; i < punkte.length; i++) {
    const [t0, x0, y0] = punkte[i - 1], [t1, x1, y1] = punkte[i];
    if (s >= t0) { const k = vPhase(s, t0, t1), e = k * k * (3 - 2 * k); p = [0, vMisch(x0, x1, e), vMisch(y0, y1, e)]; }
  }
  return { x: p[1], y: p[2] };
}
function vGrube(x, y) {
  ctx.fillStyle = '#6b4f3a'; ellipse(x, y, 58, 22); ctx.fill();
  ctx.fillStyle = '#140c06'; ellipse(x, y + 1, 46, 15); ctx.fill();
}
function vGlocke(x, y) {
  ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x - 4, y - 90, 8, 90); ctx.fillRect(x - 30, y - 92, 60, 8);
  ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.moveTo(x - 16, y - 55); ctx.quadraticCurveTo(x - 14, y - 84, x, y - 84); ctx.quadraticCurveTo(x + 14, y - 84, x + 16, y - 55); ctx.fill();
}
function vNase(x, y, laenge) {   // 🤥 Die Lügen-Nase wird länger
  ctx.fillStyle = '#c98b5a'; rundesRechteck(x, y - 4, laenge, 8, 4); ctx.fill();
}
// ----- Herden-Treffen: Karten nebeneinander -----
const V_NAMEN = [['Lotte', 'lotte'], ['Bolle', 'bolle'], ['Wolke', 'wolke'], ['Krümel', 'kruemel'], ['Socke', 'socke']];
function vKartenPos(i) { return { x: 30 + i * 160, y: 60, w: 140, h: 104 }; }
function vTreffen(titel = '🔔 Herden-Treffen') {
  ctx.fillStyle = '#3b2a1e'; ctx.fillRect(0, 0, VB, VH);
  ctx.fillStyle = '#4e3a2a'; for (let i = 0; i < 8; i++) ctx.fillRect(0, i * 48, VB, 2);
  text(titel, VB / 2, 28, 20, '#ffd166');
}
function vKarte(i, opt = {}) {   // opt: { geist, rot, leuchten, stimmen, extra }
  const k = vKartenPos(i), [name, f] = V_NAMEN[i];
  ctx.fillStyle = opt.geist ? '#6b6b7a' : '#f4e9d8'; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
  if (opt.rot || opt.leuchten) {
    ctx.strokeStyle = opt.rot ? '#ff4d4d' : `rgba(255,209,102,${0.6 + Math.sin(zeit * 10) * 0.4})`; ctx.lineWidth = 5;
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.stroke();
  }
  text(name + (opt.extra || ''), k.x + k.w / 2, k.y + 18, 16, opt.rot ? '#c0392b' : '#1b1f3a', 'center', false);
  if (opt.geist) text('👻', k.x + k.w / 2, k.y + 62, 40, '#fff', 'center', false);
  else vSchaf(k.x + k.w / 2, k.y + 64, VFARBEN[f], 0.8);
  for (let j = 0; j < (opt.stimmen || 0); j++) text('✔', k.x + 16 + j * 20, k.y + k.h + 16, 18, '#4ade80');
}
function vMitte(i) { const k = vKartenPos(i); return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; }

// ===== 🎬 Die Videos =====
const VIDEOS = {
  // ----- 🔪 Schlachter -----
  schlachter: {
    titel: '🔪 Der Schlachter',
    szenen: [
      { dauer: 4.5, text: 'Der Schlachter ist ein Wolf 🐺. Aber er sieht aus wie ein ganz normales Schaf!',
        toene: [[1.6, () => sound.knurren()]],
        malen(s) {
          vWiese();
          vSchaf(200 + Math.sin(s * 2) * 20, 270, VFARBEN.lotte, 1.6, 1, true);
          vSchaf(650 - Math.sin(s * 2) * 20, 280, VFARBEN.bolle, 1.6, -1, true);
          vSchaf(420, 250, VFARBEN.socke, 2.2);
          if (s > 1.5) {
            const a = vPhase(s, 1.5, 2);
            ctx.strokeStyle = `rgba(255,77,77,${a})`; ctx.lineWidth = 6; ellipse(420, 240, 95 + Math.sin(zeit * 8) * 6, 75); ctx.stroke();
            ctx.globalAlpha = a; text('🐺🔪 Schlachter', 420, 120, 34, '#ff6b6b'); ctx.globalAlpha = 1;
            vBlase(500, 200, 'Psst ... 🤫');
          }
        } },
      { dauer: 5, text: 'Beim Herden-Treffen klickt er ein Schaf an und RÄT seine Rolle.',
        toene: [[1.6, () => sound.klack()], [4.0, () => sound.klack()]],
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { leuchten: i === 1 && s > 1.6, extra: i === 4 ? ' 🔪' : '' });
          if (s > 2) {   // Das Rate-Fenster
            const a = vPhase(s, 2, 2.3);
            ctx.globalAlpha = a;
            ctx.fillStyle = '#1b1f3a'; rundesRechteck(170, 200, 500, 140, 14); ctx.fill();
            text('Welche Rolle hat Bolle?', 420, 224, 18, '#ffd166');
            ['👃 Spürnase', '🛡️ Beschützer', '🤠 Lasso', '🔧 Bastler'].forEach((r, i) => {
              const x = 185 + i * 120, gewaehlt = i === 1 && s > 4;
              ctx.fillStyle = gewaehlt ? '#4ade80' : '#3a3f6a'; rundesRechteck(x, 250, 110, 70, 10); ctx.fill();
              text(r.split(' ')[0], x + 55, 274, 26, '#fff', 'center', false); text(r.split(' ')[1], x + 55, 306, 13, '#fff', 'center', false);
            });
            ctx.globalAlpha = 1;
          }
          const m = vMausWeg(s, [[0, 420, 330], [1.4, vMitte(1).x, vMitte(1).y], [2.6, vMitte(1).x, vMitte(1).y], [3.8, 185 + 120 + 55, 285]]);
          vMaus(m.x, m.y, (s > 1.5 && s < 1.9) || (s > 3.9 && s < 4.3));
        } },
      { dauer: 4.5, text: 'Richtig geraten? HAPS – das Schaf ist gefressen! 👻',
        toene: [[1.0, () => sound.fanfare()], [2.0, () => sound.haps()]],
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { geist: i === 1 && s > 2.2, leuchten: i === 1 && s < 2.2, extra: i === 4 ? ' 🔪' : '' });
          if (s < 1) text('Bolle = 🛡️ Beschützer?', 420, 240, 30, '#fff');
          else if (s < 2.4) text('✔ RICHTIG!', 420, 240, 44, '#4ade80');
          const c = vMitte(1);
          if (s > 1.4 && s < 2.5) zeichneMaul(c.x, c.y, 170, 150, vPhase(s, 1.4, 2.0));
          if (s > 2.0 && s < 3.2) text('HAPS!', c.x, c.y - 70, 40, '#ff6b6b');
          if (s > 2.6) text('Bolle ist raus! 👻', 420, 260, 26, '#ffd166');
        } },
      { dauer: 6, text: 'Falsch geraten? Dann frisst er SICH selbst! Er darf 1-mal pro Treffen raten – und für jedes gefressene Schaf 1-mal mehr.',
        toene: [[1.0, () => sound.fehler()], [2.0, () => sound.haps()]],
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { geist: (i === 1) || (i === 4 && s > 2.2), leuchten: (i === 2 && s < 1.2) || (i === 4 && s > 1.2 && s < 2.2), extra: i === 4 ? ' 🔪' : '' });
          if (s < 1) text('Wolke = 🔧 Bastler?', 420, 240, 30, '#fff');
          else if (s < 2.4) text('✖ FALSCH!', 420, 240, 44, '#ff6b6b');
          const c = vMitte(4);
          if (s > 1.4 && s < 2.5) zeichneMaul(c.x, c.y, 170, 150, vPhase(s, 1.4, 2.0));
          if (s > 2.0 && s < 3.2) text('HAPS!', c.x - 40, c.y - 70, 40, '#ff6b6b');
          if (s > 2.6) { text('Der Schlachter hat sich selbst gefressen! 😵', 420, 250, 22, '#ffd166'); text('Raten: 1-mal pro Treffen  +1 für jedes gefressene Schaf', 420, 300, 18, '#cfd3ff'); }
        } },
    ],
  },
  // ----- 🤠 Lassoschaf -----
  lasso: {
    titel: '🤠 Das Lassoschaf',
    szenen: [
      { dauer: 4, text: 'Das Lassoschaf ist ein Schaf 🐑 – mit einem Lasso! 🤠',
        malen(s) {
          vWiese();
          vSchaf(420, 260, '#ffffff', 2.4);
          text('🤠', 450, 175, 50, '#fff', 'center', false);
          const w = zeit * 7;   // Lasso kreist über dem Kopf
          ctx.strokeStyle = '#c98b5a'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(470, 230); ctx.lineTo(500 + Math.cos(w) * 40, 140 + Math.sin(w) * 12); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(500 + Math.cos(w) * 40, 130 + Math.sin(w) * 12, 45, 14, 0, 0, Math.PI * 2); ctx.stroke();
          if (s > 1.5) vBlase(300, 200, 'Jiiihaaa!');
        } },
      { dauer: 4.5, text: 'Beim Herden-Treffen wählt die Herde jemanden raus ... und er muss gehen.',
        toene: [[0.3, () => sound.trippel()]],
        malen(s) {
          vWiese();
          ctx.fillStyle = '#8d6e4c'; ctx.fillRect(760, 170, 12, 110); ctx.fillRect(820, 170, 12, 110);   // Gatter
          text('🚪', 796, 150, 30, '#fff', 'center', false);
          [VFARBEN.lotte, '#ffffff', VFARBEN.wolke].forEach((f, i) => vSchaf(90 + i * 70, 270 + (i % 2) * 22, f, 1.2));
          text('🤠', 170, 262, 26, '#fff', 'center', false);
          vSchaf(vMisch(330, 680, vPhase(s, 0.3, 4.2)), 260, VFARBEN.bolle, 1.4, 1, s > 0.3);
          if (s > 0.6) vBlase(130, 230, 'Tschüss, Bolle! 👋');
        } },
      { dauer: 5.5, text: 'Drück unten auf „🤠 Vote stoppen!“ – und angel ihn mit dem Lasso zurück!',
        toene: [[0.9, () => sound.lasso()], [2.0, () => sound.boing()]],
        malen(s) {
          vWiese();
          ctx.fillStyle = '#8d6e4c'; ctx.fillRect(760, 170, 12, 110); ctx.fillRect(820, 170, 12, 110);
          [VFARBEN.lotte, '#ffffff', VFARBEN.wolke].forEach((f, i) => vSchaf(90 + i * 70, 270 + (i % 2) * 22, f, 1.2));
          text('🤠', 170, 262, 26, '#fff', 'center', false);
          const zurueck = vPhase(s, 2.2, 4.2), bx = vMisch(680, 330, zurueck * zurueck * (3 - 2 * zurueck));
          vSchaf(bx, 260, VFARBEN.bolle, 1.4, zurueck > 0 && zurueck < 1 ? -1 : 1, zurueck > 0 && zurueck < 1);
          const flug = vPhase(s, 0.9, 1.9);   // Das Seil fliegt ...
          if (flug > 0) {
            const zx = vMisch(185, bx, flug), zy = vMisch(250, 250, flug) - Math.sin(flug * Math.PI) * 90;
            ctx.strokeStyle = '#c98b5a'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(185, 280); ctx.quadraticCurveTo((185 + zx) / 2, Math.min(zy, 250) - 40, zx, zy); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(zx, zy, flug < 1 ? 26 : 34, flug < 1 ? 10 : 14, 0, 0, Math.PI * 2); ctx.stroke();
          }
          if (s > 1.9 && s < 2.8) text('GEFANGEN!', bx, 170, 30, '#ffd166');
          const k = { x: 470, y: 306, w: 220, h: 46 };   // Der Knopf
          ctx.fillStyle = s > 0.6 && s < 1.0 ? '#fff' : '#ffb36b'; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
          text('🤠 Vote stoppen!', k.x + k.w / 2, k.y + k.h / 2, 18, '#1b1f3a', 'center', false);
          const m = vMausWeg(s, [[0, 420, 200], [0.6, 580, 326], [9, 580, 326]]);
          vMaus(m.x, m.y, s > 0.6 && s < 1.0);
        } },
      { dauer: 5.5, text: 'Jetzt sehen ALLE, ob er ein Wolf war. Ein Wolf bleibt für alle ROT markiert! (Kein Wolf? Dann wissen alle: echtes Schaf.)',
        toene: [[0.9, () => sound.knurren()]],
        malen(s) {
          vWiese();
          [VFARBEN.lotte, '#ffffff', VFARBEN.wolke].forEach((f, i) => vSchaf(90 + i * 70, 270 + (i % 2) * 22, f, 1.2));
          vSchaf(420, 260, VFARBEN.bolle, 2.2);
          if (s > 0.9) {
            ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 6; ellipse(420, 255, 90 + Math.sin(zeit * 8) * 5, 62); ctx.stroke();
            text('Bolle 🐺', 420, 165, 34, '#ff4d4d');
            ctx.strokeStyle = '#c98b5a'; ctx.lineWidth = 5; ellipse(445, 255, 22, 30); ctx.stroke();   // Seil am Hals
            if (s > 1.6) text('😱', 160, 210, 34, '#fff', 'center', false);
            if (s > 2.2) vBlase(640, 200, 'ERWISCHT!');
          } else text('?', 420, 160, 50, '#fff');
        } },
    ],
  },
  // ----- 📦 Beweiser -----
  beweiser: {
    titel: '📦 Der Beweiser',
    szenen: [
      { dauer: 4, text: 'Der Beweiser ist ein Schaf 🐑. Er macht ganz normal seine Aufgaben ...',
        malen(s) {
          vWiese();
          ctx.fillStyle = '#f4d03f'; ellipse(280, 250, 60, 22); ctx.fill();   // Heu
          vSchaf(360, 255, '#ffffff', 2, -1);
          text('📦', 360, 170, 36, '#fff', 'center', false);
          vSchaf(vMisch(840, 620, vPhase(s, 0.5, 3.5)), 270, VFARBEN.socke, 1.6, -1, s > 0.5 && s < 3.5);
          if (s > 2.5) text('🐺', 620, 200, 30, '#fff', 'center', false);
        } },
      { dauer: 4.5, text: 'Aber dann ... HAPS! Der Wolf frisst ihn. Jetzt ist er ein Geist 👻!',
        toene: [[1.0, () => sound.haps()], [1.8, () => sound.huuu()]],
        malen(s) {
          vWiese();
          ctx.fillStyle = '#f4d03f'; ellipse(280, 250, 60, 22); ctx.fill();
          vSchaf(vMisch(620, 480, vPhase(s, 0, 0.8)), 270, VFARBEN.socke, 1.6, -1, s < 0.8);
          if (s < 1.3) vSchaf(360, 255, '#ffffff', 2, -1);
          if (s > 0.6 && s < 1.5) zeichneMaul(360, 240, 190, 160, vPhase(s, 0.6, 1.1));
          if (s > 1.0 && s < 2) text('HAPS!', 360, 140, 40, '#ff6b6b');
          if (s > 1.3) {
            ctx.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { ellipse(360 + Math.cos(i) * 40, 280 + Math.sin(i * 2) * 10, 10, 8); ctx.fill(); }   // Wolle bleibt liegen
            ctx.globalAlpha = 0.75; vSchaf(360, vMisch(250, 150, vPhase(s, 1.4, 2.6)) + Math.sin(zeit * 3) * 6, '#ffffff', 1.8, -1, false, true); ctx.globalAlpha = 1;
            if (s > 2.4) text('👻📦', 360, 70, 30, '#fff', 'center', false);
          }
        } },
      { dauer: 4.5, text: 'Als Geist fliegt er herum – sogar durch Wände! – zu EINEM Schaf.',
        malen(s) {
          vWiese();
          ctx.fillStyle = '#8a8f9a'; ctx.fillRect(400, 90, 40, 220);   // Eine Wand
          ctx.strokeStyle = '#6b7080'; ctx.lineWidth = 2; for (let y = 110; y < 310; y += 22) { ctx.beginPath(); ctx.moveTo(400, y); ctx.lineTo(440, y); ctx.stroke(); }
          vSchaf(680, 270, VFARBEN.lotte, 1.8, -1);
          text('Lotte', 680, 210, 18, '#fff');
          const k = vPhase(s, 0.3, 3.4);
          ctx.globalAlpha = 0.75; vSchaf(vMisch(120, 600, k), 170 + Math.sin(k * Math.PI * 3) * 30, '#ffffff', 1.6, 1, false, true); ctx.globalAlpha = 1;
          if (k > 0.45 && k < 0.6) text('Huiii – durch die Wand!', 420, 60, 22, '#ffd166');
        } },
      { dauer: 6.5, text: 'Er schickt ihm heimlich einen Beweis: 🧶 halbe Wolle in Wolf-Farbe, 🪶 ein Bild, wo der Wolf ist, oder 🐾 eine Pfotenspur zum Wolf!',
        toene: [[2.6, () => sound.klack()], [3.5, () => sound.beweis()]],
        malen(s) {
          vWiese();
          vSchaf(680, 270, VFARBEN.lotte, 1.8, -1);
          ctx.globalAlpha = 0.75; vSchaf(560, 170 + Math.sin(zeit * 3) * 6, '#ffffff', 1.6, 1, false, true); ctx.globalAlpha = 1;
          ctx.fillStyle = '#1b1f3a'; rundesRechteck(40, 40, 380, 130, 14); ctx.fill();
          text('Was schickst du Lotte?', 230, 62, 17, '#ffd166');
          ['🧶', '🪶', '🐾'].forEach((e, i) => {
            if (s < 0.3 + i * 0.4) return;
            const x = 70 + i * 115, gewaehlt = i === 2 && s > 2.6;
            ctx.fillStyle = gewaehlt ? '#4ade80' : '#3a3f6a'; rundesRechteck(x, 82, 100, 74, 10); ctx.fill();
            text(e, x + 50, 119, 38, '#fff', 'center', false);
          });
          const m = vMausWeg(s, [[0, 300, 300], [2.4, 330, 125], [9, 330, 125]]);
          vMaus(m.x, m.y, s > 2.6 && s < 3.0);
          if (s > 3.0) {   // Das Geschenk fliegt zu Lotte
            const k = vPhase(s, 3.0, 3.6);
            text('📦', vMisch(560, 680, k), vMisch(170, 200, k), 30, '#fff', 'center', false);
          }
          if (s > 3.6) {
            vBlase(690, 205, 'Aha! Die Spur führt zum Wolf! 🕵️');
            for (let i = 0; i < 6; i++) if (s > 3.8 + i * 0.25) text('🐾', 600 - i * 85, 320 - (i % 2) * 16, 22, '#fff', 'center', false);
          }
        } },
    ],
  },
  // ----- 🤥 Lügenbaron -----
  luegner: {
    titel: '🤥 Der Lügenbaron',
    szenen: [
      { dauer: 4, text: 'Der Lügenbaron ist ein Wolf 🐺 – und er kann richtig gut lügen! 🤥',
        toene: [[1.0, () => sound.hmm()]],
        malen(s) {
          vWiese();
          vSchaf(380, 260, VFARBEN.socke, 2.4);
          vNase(430, 250, 10 + vPhase(s, 0.8, 3) * 120);
          if (s > 1) vBlase(330, 175, 'Ich bin sooo ein liebes Schaf!');
          if (s > 2.5) text('🐺🤥', 650, 120, 40, '#fff', 'center', false);
        } },
      { dauer: 5, text: 'Beim Herden-Treffen drückt er auf „Lügen“ und schwärzt ein unschuldiges Schaf an ...',
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { leuchten: i === 0 && s > 1, extra: i === 4 ? ' 🤥' : '' });
          if (s > 0.8) vBlase(vMitte(4).x - 120, 240, 'Ich hab GESEHEN, wie Lotte gefressen hat!', 16);
          if (s > 2.8) vBlase(vMitte(0).x + 60, 310, 'Was?! Das stimmt nicht! 😨', 16);
        } },
      { dauer: 4.5, text: 'Viele glauben ihm – und stimmen für das falsche Schaf! 😱',
        toene: [[0.6, () => sound.klack()], [1.2, () => sound.klack()], [1.8, () => sound.klack()]],
        malen(s) {
          vTreffen();
          const n = s > 1.8 ? 3 : s > 1.2 ? 2 : s > 0.6 ? 1 : 0;
          for (let i = 0; i < 5; i++) vKarte(i, { stimmen: i === 0 ? n : 0, leuchten: i === 0, extra: i === 4 ? ' 🤥' : '' });
          if (s > 2.4) text('Lotte muss gleich gehen ... 😢', 420, 260, 26, '#ffd166');
        } },
      { dauer: 6, text: 'Aber Vorsicht! Wer gesehen hat, dass Lotte echt ist (✨ Beweis-Aufgabe), verrät den Lügner – dann fliegt ER raus!',
        toene: [[2.0, () => sound.fehler()], [3.0, () => sound.klack()]],
        malen(s) {
          vTreffen();
          const umgedreht = s > 3;
          for (let i = 0; i < 5; i++) vKarte(i, { stimmen: i === 0 ? (umgedreht ? 0 : 3) : (i === 4 && umgedreht ? 4 : 0), rot: i === 4 && s > 2, extra: i === 4 ? ' 🤥' : '' });
          if (s > 0.4) vBlase(vMitte(1).x + 80, 250, 'Quatsch! Lotte hat geleuchtet ✨ – Socke LÜGT!', 16);
          if (s > 2) text('ENTLARVT! 🤥', vMitte(4).x - 20, 300, 30, '#ff6b6b');
        } },
    ],
  },
  // ----- 🪛 Mäh-negeur -----
  maehneur: {
    titel: '🪛 Der Mäh-negeur',
    szenen: [
      { dauer: 4, text: 'Der Mäh-negeur 🪛 ist ein Schaf – aber er darf durch die Gruben schleichen, wie ein Wolf!',
        malen(s) {
          vWiese();
          vGrube(200, 290); vGrube(660, 290);
          vSchaf(300, 260, '#ffffff', 2);
          text('🪛', 300, 180, 36, '#fff', 'center', false);
          if (s > 1.5) vBlase(330, 175, 'Ich kenn eine Abkürzung! 😎');
        } },
      { dauer: 5, text: 'Rein in die Grube ... und ganz woanders wieder raus. Eine super Abkürzung!',
        toene: [[1.2, () => sound.plumps()], [3.2, () => sound.boing()]],
        malen(s) {
          vWiese();
          vGrube(200, 290); vGrube(660, 290);
          if (s < 1.2) vSchaf(vMisch(300, 200, vPhase(s, 0, 1)), 262, '#ffffff', 2, -1, true);
          else if (s < 1.6) { const k = vPhase(s, 1.2, 1.6); ctx.save(); ctx.translate(200, 270); ctx.rotate(k * 6); vSchaf(0, 0, '#ffffff', 2 * (1 - k)); ctx.restore(); }
          if (s > 1.2 && s < 1.9) text('PLUMPS!', 200, 190, 30, '#fff');
          if (s > 1.6 && s < 3.2) {   // Unter der Erde: gestrichelter Pfeil
            const k = vPhase(s, 1.6, 3.1);
            ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
            ctx.beginPath(); ctx.moveTo(200, 320); ctx.quadraticCurveTo(430, 360, vMisch(200, 660, k), 320); ctx.stroke(); ctx.setLineDash([]);
          }
          if (s > 3.2) {
            const k = vPhase(s, 3.2, 3.6);
            vSchaf(660, vMisch(300, 250, k) - Math.sin(k * Math.PI) * 40, '#ffffff', 2 * Math.max(0.2, k));
            if (s < 4) text('HOPP!', 660, 170, 30, '#fff');
          }
        } },
      { dauer: 5, text: 'Aber Achtung: Wer dich dabei sieht, hält DICH für den Wolf! 😱',
        toene: [[0.9, () => sound.angst()]],
        malen(s) {
          vWiese();
          vGrube(300, 290); vGlocke(80, 300);
          vSchaf(300, 255, '#ffffff', 1.8);
          text('🪛', 300, 185, 30, '#fff', 'center', false);
          const weg = vPhase(s, 2, 4.5);
          vSchaf(vMisch(620, 120, weg), 270, VFARBEN.wolke, 1.6, -1, weg > 0 && weg < 1);
          if (s > 0.8 && s < 2.4) vBlase(620, 220, 'Der kam aus der GRUBE! WOLF!!! 😱', 16);
          if (s > 2.4) text('🔔 Bimm bimm!', 100, 160, 22, '#ffd166');
          if (s > 3) vBlase(330, 190, 'Nein, ich bin der Mäh-negeur! 😰');
        } },
      { dauer: 5, text: 'In der Grube darfst du höchstens 10 Sekunden bleiben. Danach musst du 8 Sekunden warten.',
        malen(s) {
          vWiese();
          vGrube(420, 290);
          if (s < 3) {   // Augen gucken aus der Grube
            ctx.fillStyle = '#fff'; ellipse(408, 286, 7, 7); ctx.fill(); ellipse(432, 286, 7, 7); ctx.fill();
            ctx.fillStyle = '#000'; ellipse(410, 287, 3, 3); ctx.fill(); ellipse(434, 287, 3, 3); ctx.fill();
            text('⏱️ ' + Math.max(0, 10 - Math.floor(s * 3.4)), 420, 150, 50, s > 2 ? '#ff6b6b' : '#fff');
          } else {
            vSchaf(420, 240, '#ffffff', 1.8);
            ctx.fillStyle = '#6b6b7a'; rundesRechteck(300, 60, 240, 50, 12); ctx.fill();
            text('🕳️ Grube in ' + Math.max(1, 8 - Math.floor((s - 3) * 3.5)), 420, 85, 22, '#ddd', 'center', false);
          }
        } },
    ],
  },
};

// ===== 🎬 TRAILER (wie die Rollen-Trailer bei Among Us – ein kleiner Kinofilm mit Musik) =====
// Jeder Trailer läuft beim ersten Mal von selbst (auf dem Titelbild) und steht danach in den Neuigkeiten.
// NEUER TRAILER: In VIDEOS eintragen (trailer: true) und in NEUIGKEITEN mit video: '<name>' – fertig!
let trailerGesehen = [];
try { trailerGesehen = JSON.parse(localStorage.getItem('schafspelz-trailer') || '[]'); } catch (e) { /* egal */ }
// 🎬 JEDER Trailer läuft beim ersten Mal von selbst – der neueste zuerst.
// (Pro Besuch höchstens einer, damit man nicht 5 Trailer hintereinander schauen muss.)
let trailerSchonAutomatisch = false;
function naechsterNeuerTrailer() {
  const n = NEUIGKEITEN.find(n => n.video && VIDEOS[n.video] && VIDEOS[n.video].trailer && !trailerGesehen.includes(n.video));
  return n ? n.video : null;
}
function trailerStarten(art, zurueck) {
  zustand = 'neues';
  neuesVideo = { art, t0: zeit, vorher: -1, zurueck };
  if (!trailerGesehen.includes(art)) {
    trailerGesehen.push(art);
    try { localStorage.setItem('schafspelz-trailer', JSON.stringify(trailerGesehen)); } catch (e) { /* egal */ }
  }
}
function trailerAutomatisch() {   // (vom Titelbild aufgerufen)
  if (trailerSchonAutomatisch || zeit < 1.2 || (typeof mp !== 'undefined' && mp.aktiv)) return;
  const art = naechsterNeuerTrailer();
  if (!art) return;
  trailerSchonAutomatisch = true;
  trailerStarten(art, 'titel');
}
function trailerZu() {
  const zurueck = neuesVideo && neuesVideo.zurueck;
  neuesVideo = null;
  if (zurueck === 'titel') zustand = 'titel';
}
const TRAILER_BALKEN = 62;   // Schwarze Kino-Balken oben und unten
function zeichneTrailer() {
  const v = VIDEOS[neuesVideo.art], gesamt = videoLaenge(v);
  const t = Math.min(gesamt, zeit - neuesVideo.t0);
  // Musik und Geräusche genau einmal
  if (neuesVideo.vorher >= 0) for (const [wann, ton] of v.musik) if (neuesVideo.vorher < wann && t >= wann) ton();
  neuesVideo.vorher = t;
  let start = 0, szene = v.szenen[v.szenen.length - 1];
  for (const s of v.szenen) { if (t < start + s.dauer) { szene = s; break; } start += s.dauer; }
  const s = Math.min(szene.dauer, t - start);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, TRAILER_BALKEN, W, H - 2 * TRAILER_BALKEN); ctx.clip();
  szene.malen(s, s / szene.dauer);
  ctx.restore();
  // Ein- und Ausblenden zwischen den Szenen (wie im Kino)
  const rand = Math.min(s, szene.dauer - s);
  if (rand < 0.25 && !szene.harterSchnitt) { ctx.fillStyle = `rgba(0,0,0,${1 - rand / 0.25})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, TRAILER_BALKEN); ctx.fillRect(0, H - TRAILER_BALKEN, W, TRAILER_BALKEN);
  if (szene.untertitel && s > 0.3) { ctx.globalAlpha = Math.min(1, (s - 0.3) / 0.5); text(szene.untertitel, W / 2, H - TRAILER_BALKEN / 2, 22, '#fff', 'center', false); ctx.globalAlpha = 1; }
  const fertig = t >= gesamt;
  text(fertig ? 'Klicken = weiter' : 'Klicken = überspringen', W - 110, 30, 13, fertig ? '#4ade80' : 'rgba(255,255,255,0.5)', 'center', false);
  if (fertig && neuesVideo.zurueck !== 'titel') text('Enter = nochmal', 90, 30, 13, '#9be89b', 'center', false);
}
// Kamera: langsam reinzoomen (z) und schwenken (dx)
function trailerKamera(s, dauer, z0, z1, cx = W / 2, cy = H / 2, dx = 0) {
  const k = s / dauer, z = z0 + (z1 - z0) * k;
  ctx.translate(cx + dx * k, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
function nachtWiese(dunkel = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060a1f'); g.addColorStop(0.55, '#16224a'); g.addColorStop(0.56, '#1c3b2a'); g.addColorStop(1, '#0d1f15');
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 50; i++) ctx.fillRect((i * 173) % W, 70 + (i * 61) % 230, 2, 2);
  ctx.fillStyle = '#f5f0c8'; ellipse(780, 130, 34, 34); ctx.fill();
  ctx.fillStyle = '#16224a'; ellipse(795, 122, 30, 30); ctx.fill();   // Mondsichel
  if (dunkel) { ctx.fillStyle = `rgba(0,0,0,${dunkel})`; ctx.fillRect(-200, -200, W + 400, H + 400); }
}
function trailerTitel(satz, y, s, groesse = 30, farbe = '#fff') {   // Text blendet langsam ein
  ctx.globalAlpha = Math.min(1, s / 0.8); text(satz, W / 2, y, groesse, farbe, 'center', false); ctx.globalAlpha = 1;
}
const SCHLANGEN_LILA = '#c9a0ff';
const BUMM = () => { ton(48, 0, 1.4, 'sine', 0.4, 28); rauschen(0.7, 400, 60, 0.35); };
const HERZ = () => { ton(62, 0, 0.12, 'sine', 0.35, 40); ton(58, 0.22, 0.12, 'sine', 0.3, 38); };
const DROHN = d => { ton(55, 0, d, 'sawtooth', 0.045, 52); ton(82, 0, d, 'sine', 0.05, 80); };
VIDEOS.schlange = {
  titel: '🐍 Der Schlangenwolf – Trailer',
  trailer: true,
  musik: [
    [0.1, () => DROHN(7)], [3.6, () => BUMM()],
    ...[4.5, 5.5, 6.5, 7.3, 8.0, 8.6, 9.1, 9.6].map(z => [z, HERZ]),
    [7.2, () => DROHN(6)], [7.6, () => fressTon.zischen(1.5)],
    [10.0, () => BUMM()], [11.0, () => fressTon.ptui()], [12.0, () => { fressTon.platsch(); fressTon.zischen(1.2); }],
    [13.6, () => { BUMM(); fressTon.zischen(0.8); }], [14.8, () => { BUMM(); fressTon.zischen(0.8); }], [16.0, () => { BUMM(); fressTon.klapper(); }],
    [17.6, () => DROHN(3)], [19.2, () => sound.hmm()],
    [20.6, () => { BUMM(); ton(110, 0.05, 2.5, 'sawtooth', 0.09); ton(165, 0.05, 2.5, 'sawtooth', 0.07); ton(220, 0.05, 2.5, 'sawtooth', 0.06); ton(330, 0.4, 2.2, 'square', 0.04); }],
    [21.4, () => fressTon.zischen(2)],
  ],
  szenen: [
    { dauer: 3.5, malen(s) {   // 1. Schwarz – Text
      trailerTitel('Auf dem Bauernhof war alles friedlich ...', 280, s, 28, '#ddd');
    } },
    { dauer: 3.7, untertitel: '... bis ER kam.', malen(s) {   // 2. Nacht, die Herde schläft
      trailerKamera(s, 3.7, 1.0, 1.18, W / 2, 380);
      nachtWiese();
      [['#ff9ecf', 220, 400], ['#8fd3ff', 330, 430], ['#ffe066', 470, 405], ['#9be89b', 600, 440], ['#ffb36b', 720, 410]].forEach(([f, x, y], i) => {
        zeichneSchafKoerper(x, y + Math.sin(zeit * 2 + i) * 1.5, f, i % 2 ? -1 : 1, 0, false, 1.3);
        if (i % 2 === 0) text('z', x + 20 + Math.sin(zeit + i) * 4, y - 50 - ((zeit * 15 + i * 9) % 30), 16, '#cfe3ff', 'center', false);
      });
      ctx.fillStyle = `rgba(240,255,120,${0.5 + Math.sin(zeit * 5) * 0.4})`; ellipse(400 + Math.sin(zeit) * 80, 330 + Math.cos(zeit * 1.3) * 30, 3, 3); ctx.fill();   // Glühwürmchen
    } },
    { dauer: 3.0, harterSchnitt: false, malen(s) {   // 3. Im Gebüsch: grüne Augen ... Tssss
      trailerKamera(s, 3, 1.25, 1.45, W / 2, 300);
      nachtWiese(0.55);
      ctx.fillStyle = '#0b2416';
      for (let i = 0; i < 9; i++) { ellipse(300 + i * 45, 330 + (i % 2) * 18, 70, 55); ctx.fill(); }   // Busch
      if (s > 0.6) {
        const blinzel = Math.abs(Math.sin(s * 2.2)) > 0.12 ? 1 : 0.15;
        ctx.save(); ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 25; ctx.fillStyle = '#4ade80';
        for (const ex of [450, 510]) { ctx.beginPath(); ctx.ellipse(ex, 315, 15, 9 * blinzel, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#000'; for (const ex of [450, 510]) { ctx.fillRect(ex - 2, 307, 4, 16 * blinzel); }   // Schlangen-Pupillen
        ctx.restore();
      }
      if (s > 1.4) {   // Die Zunge
        ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        const l = 20 + Math.abs(Math.sin(s * 14)) * 22;
        ctx.beginPath(); ctx.moveTo(480, 345); ctx.lineTo(480, 345 + l); ctx.lineTo(472, 353 + l); ctx.moveTo(480, 345 + l); ctx.lineTo(488, 353 + l); ctx.stroke();
        trailerTitel('Tssssssss ...', 200, s - 1.4, 30, '#9be89b');
      }
    } },
    { dauer: 3.6, untertitel: 'Er frisst nicht wie die anderen Wölfe ...', malen(s) {   // 4. PTUI! in Zeitlupe
      trailerKamera(s, 3.6, 1.05, 1.2, 480, 400, -40);
      nachtWiese(0.2);
      zeichneSchafKoerper(250, 420, SCHLANGEN_LILA, 1, 0, false, 2.0);
      text('🐍', 250, 330, 34, '#fff', 'center', false);
      const SX = 690, SY = 425;
      if (s < 2.0) zeichneSchafKoerper(SX + (s > 1.0 ? Math.sin(s * 50) * 2 : 0), SY, '#ff9ecf', -1, 0, false, 2.0);
      const mx = 310, my = 395;
      if (s > 0.6 && s < 1.0) { const g = ctx.createRadialGradient(mx, my, 2, mx, my, 45); g.addColorStop(0, 'rgba(120,255,120,0.9)'); g.addColorStop(1, 'rgba(120,255,120,0)'); ctx.fillStyle = g; ellipse(mx, my, 45, 45); ctx.fill(); }
      if (s > 1.0 && s < 2.0) {   // Säure fliegt – in ZEITLUPE
        const k = (s - 1.0) / 1.0, x = mx + (SX - mx) * k, y = my + (SY - 20 - my) * k - Math.sin(k * Math.PI) * 120;
        ctx.save(); ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 20;
        ctx.fillStyle = '#4ade80'; ellipse(x, y, 20, 15); ctx.fill(); ctx.restore();
        for (let i = 1; i < 7; i++) { ctx.fillStyle = `rgba(74,222,128,${0.5 - i * 0.07})`; ellipse(x - i * 22, y + Math.sin(k * Math.PI) * i * 6, 14 - i, 11 - i); ctx.fill(); }
        text('PTUI!', mx + 30, my - 70, 40, '#9be89b');
        text('⏱️ Zeitlupe', 150, 130, 18, 'rgba(255,255,255,0.6)', 'center', false);
      }
      if (s > 2.0) {
        saeurePfuetze(SX, SY + 18, 90, s);
        zeichneSchafKoerper(SX, SY, mischFarbe('#ff9ecf', '#7bd389', Math.min(0.8, (s - 2) * 1.5)), -1, 0, false, 2.0);
        if (s < 2.6) { ctx.fillStyle = `rgba(160,255,160,${1 - (s - 2) / 0.6})`; ctx.fillRect(-200, -200, W + 400, H + 400); }   // Grüner Blitz
        text('SPLATSCH!', SX, SY - 140, 44, '#4ade80');
      }
    } },
    ...[1, 2, 3].map(stufe => ({ dauer: 1.2, harterSchnitt: true, malen(s) {   // 5. Schnell geschnitten: Stufe 1 – 2 – 3
      const g = ctx.createRadialGradient(W / 2, 330, 20, W / 2, 330, 500);
      g.addColorStop(0, '#163d22'); g.addColorStop(1, '#020805'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); trailerKamera(s, 1.2, 1.3, 1.5, W / 2, 380);
      saeurePfuetze(W / 2, 410, 70 + stufe * 30, s + stufe);
      const gruen = ['#bff0b0', '#8fe08a'][stufe - 1];
      if (stufe === 1) zeichneSchafKoerper(W / 2 + Math.sin(s * 40) * 3, 392, gruen, -1, 0, false, 2.0);
      else if (stufe === 2) { ctx.save(); ctx.translate(W / 2, 410); ctx.scale(1.4, 0.4); ctx.translate(-W / 2, -410); zeichneSchafKoerper(W / 2, 392, gruen, -1, 0, false, 1.8); ctx.restore(); }
      else zeichneKnochen(W / 2, 400, 1.8, 0.2);
      ctx.restore(); ctx.save();   // (Zahl ohne Zoom)
      text(String(stufe), 140, 170, 110 * (1 + Math.max(0, 0.3 - s)), '#4ade80');
      text(['ein bisschen aufgelöst', 'ganz viel aufgelöst', 'nur noch ein Knochen 🦴'][stufe - 1], 140, 250, 18, '#c8ffb0');
      ctx.restore();
    } })),
    { dauer: 3.0, untertitel: 'Keine Wolle. Keine Spuren. Kein Beweis.', malen(s) {   // 6. Ein Schaf kommt vorbei ... nichts mehr da!
      trailerKamera(s, 3, 1.0, 1.08, W / 2, 400);
      nachtWiese(0.1);
      const k = Math.min(1, s / 1.2);
      zeichneSchafKoerper(150 + k * 330, 430, '#8fd3ff', 1, zeit * 12, k < 1, 1.8);
      ctx.fillStyle = 'rgba(74,222,128,0.18)'; ellipse(640, 450, 50, 12); ctx.fill();   // Nur ein ganz kleiner grüner Fleck ...
      if (s > 1.3) vBlase(480, 360, 'Hä? Hier war doch eben noch ... ? 🤔', 18);
    } },
    { dauer: 4.5, malen(s) {   // 7. Das Logo!
      const g = ctx.createRadialGradient(W / 2, 300, 10, W / 2, 300, 520);
      g.addColorStop(0, '#1d4a2a'); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (s < 0.3) { ctx.fillStyle = `rgba(200,255,200,${1 - s / 0.3})`; ctx.fillRect(0, 0, W, H); }
      const k = Math.min(1, s / 0.3), gr = 1 + (1 - k) * 2;
      ctx.save(); ctx.translate(W / 2, 260); ctx.scale(gr, gr); ctx.globalAlpha = k;
      ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 30;
      text('🐍 DER SCHLANGENWOLF', 0, 0, 58, '#4ade80');
      ctx.restore();
      ctx.fillStyle = '#4ade80';   // Säure tropft von der Schrift
      for (let i = 0; i < 9; i++) { const p = ((s * 0.7 + i * 0.37) % 1), x = 230 + i * 62; if (s > 0.5) { ellipse(x, 292 + p * 160, 4, 6); ctx.fill(); } }
      if (s > 0.9) trailerTitel('Neue Wolf-Rolle', 335, s - 0.9, 24, '#fff');
      if (s > 1.6) trailerTitel('Jetzt in 🐺 Wolf im Schafspelz 🐑', 385, s - 1.6, 26, '#ffd166');
    } },
  ],
};
