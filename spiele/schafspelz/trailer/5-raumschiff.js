// 🎥 Match-Trailer: Spaceship Mäh – Doppelwolf, Snitch, Mordschaf (Idee von Tobias)
// Ein Detektiv-Krimi im Weltall!
// Mitspieler: 👥 Socke (Doppelwolf, lila) · 🔍 Wolke (Snitch, gelb) · 🕵️ Bolle (Mordschaf, blau)
//             Lotte (pink) · Krümel (grün) · Flocke (orange)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };

  // ---------- ⭐ Sterne (immer gleich, damit nichts flackert) ----------
  const STERNE = Array.from({ length: 140 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.4142135 * 3.7) % 1, r: i % 7 === 0 ? 2.4 : 1.3, z: 0.3 + ((i * 0.377) % 1) }));
  function sterne(x0, y0, b, h, tempo = 20, nebel = true) {   // Sternenhimmel in einem Rechteck, fliegt langsam vorbei
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, b, h); ctx.clip();
    ctx.fillStyle = '#05060f'; ctx.fillRect(x0, y0, b, h);
    if (nebel) {
      const g = ctx.createRadialGradient(x0 + b * 0.7, y0 + h * 0.3, 5, x0 + b * 0.7, y0 + h * 0.3, Math.max(b, h) * 0.7);
      g.addColorStop(0, 'rgba(140,60,200,0.35)'); g.addColorStop(1, 'rgba(140,60,200,0)');
      ctx.fillStyle = g; ctx.fillRect(x0, y0, b, h);
    }
    ctx.fillStyle = '#fff';
    for (const s of STERNE) {
      const x = x0 + (((s.x * b - zeit * tempo * s.z) % b) + b) % b, y = y0 + s.y * h;
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(zeit * 3 + s.x * 40);
      ctx.fillRect(x, y, s.r, s.r);
    }
    ctx.globalAlpha = 1; ctx.restore();
  }
  function planet(x, y, r) {   // 🪐 Planet mit Ring
    ctx.strokeStyle = 'rgba(255,220,160,0.7)'; ctx.lineWidth = Math.max(2, r / 20);
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.28, -0.25, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e07b39'; ellipse(x, y, r, r); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(x - r * 0.25, y - r * 0.25, r * 0.8, r * 0.15); ctx.fill(); ellipse(x + r * 0.1, y + r * 0.25, r * 0.9, r * 0.12); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.28, -0.25, 0, Math.PI); ctx.stroke();
  }
  function fenster(x, y, b, h, mitPlanet = false, tempo = 20) {   // 🪟 Fenster mit Sternen
    sterne(x, y, b, h, tempo);
    if (mitPlanet) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, b, h); ctx.clip(); planet(x + b * 0.7, y + h * 0.55, Math.min(b, h) * 0.28); ctx.restore(); }
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(x + b * 0.15, y); ctx.lineTo(x + b * 0.35, y); ctx.lineTo(x + b * 0.15, y + h); ctx.lineTo(x - b * 0.05, y + h); ctx.fill();   // Spiegelung
    ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 10; rundesRechteck(x, y, b, h, 18); ctx.stroke();
    ctx.strokeStyle = '#5b6474'; ctx.lineWidth = 3; rundesRechteck(x - 6, y - 6, b + 12, h + 12, 22); ctx.stroke();
  }

  // ---------- 🚀 Ein Raum im Raumschiff: Wand, Decke mit Lampen, Fenster, Boden ----------
  // opt: { fenster: [[x, breite, planet?]], rot: 0…1 (Alarm), boden: Farbe, tempo: Sterne }
  function schiff(opt = {}) {
    const fe = opt.fenster || [[70, 240, false], [400, 240, true], [730, 170, false]];
    const g = ctx.createLinearGradient(0, 100, 0, 400); g.addColorStop(0, '#3d4559'); g.addColorStop(1, '#262c3a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 400);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;   // Wandplatten
    for (let x = 0; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 104); ctx.lineTo(x, 400); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; for (let x = 8; x < W; x += 120) for (const y of [116, 388]) { ellipse(x, y, 2.5, 2.5); ctx.fill(); ellipse(x + 104, y, 2.5, 2.5); ctx.fill(); }
    for (const [x, b, p] of fe) fenster(x, 140, b, 170, p, opt.tempo || 20);
    // Decke mit Rohren und Lampen
    ctx.fillStyle = '#151a26'; ctx.fillRect(0, 0, W, 104);
    ctx.fillStyle = '#8a94a6'; ctx.fillRect(0, 80, W, 5); ctx.fillStyle = '#5b6474'; ctx.fillRect(0, 92, W, 9);
    const alarm = opt.rot && Math.floor(zeit * 4) % 2 === 0;
    for (let x = 80; x < W; x += 200) {
      ctx.fillStyle = opt.rot ? (alarm ? '#ff3b3b' : '#661515') : '#e6f4ff'; ellipse(x, 104, 28, 6); ctx.fill();
      const l = ctx.createLinearGradient(0, 104, 0, 330);
      l.addColorStop(0, opt.rot ? 'rgba(255,60,60,0.22)' : 'rgba(200,235,255,0.16)'); l.addColorStop(1, 'rgba(200,235,255,0)');
      ctx.fillStyle = l; ctx.beginPath(); ctx.moveTo(x - 26, 106); ctx.lineTo(x + 26, 106); ctx.lineTo(x + 90, 330); ctx.lineTo(x - 90, 330); ctx.fill();
    }
    // Boden mit Platten
    ctx.fillStyle = opt.boden || '#4b5363'; ctx.fillRect(0, 400, W, H - 400);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
    for (let i = -9; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 70, 410); ctx.lineTo(W / 2 + i * 190, H); ctx.stroke(); }
    for (const y of [438, 480, 535]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = '#f1c40f'; ctx.fillRect(0, 400, W, 10);   // gelb-schwarzer Warnstreifen
    ctx.fillStyle = '#1b1f2a'; for (let x = -20; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 410); ctx.lineTo(x + 20, 410); ctx.lineTo(x + 30, 400); ctx.lineTo(x + 10, 400); ctx.fill(); }
    if (opt.rot) { ctx.fillStyle = `rgba(255,30,30,${alarm ? 0.16 * opt.rot : 0.05 * opt.rot})`; ctx.fillRect(0, 0, W, H); }
  }

  // ---------- Möbel und Dinge ----------
  function schild(x, y, t, farbe = '#7df9ff') {   // Raum-Schild an der Wand
    ctx.font = 'bold 15px system-ui, sans-serif'; const b = ctx.measureText(t).width + 26;
    ctx.fillStyle = '#111622'; rundesRechteck(x - b / 2, y - 15, b, 30, 6); ctx.fill();
    ctx.strokeStyle = farbe; ctx.lineWidth = 2; rundesRechteck(x - b / 2, y - 15, b, 30, 6); ctx.stroke();
    text(t, x, y, 15, farbe, 'center', false);
  }
  function konsole(x, y, an = true) {   // 🖥️ Pult mit blinkenden Knöpfen
    ctx.fillStyle = '#7c8798'; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x + 50, y); ctx.lineTo(x + 40, y - 60); ctx.lineTo(x - 40, y - 60); ctx.fill();
    ctx.fillStyle = '#5b6474'; ctx.fillRect(x - 46, y - 70, 92, 12);
    ctx.fillStyle = '#0d1420'; rundesRechteck(x - 36, y - 118, 72, 46, 6); ctx.fill();
    if (an) {
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 60; i += 4) ctx.lineTo(x - 30 + i, y - 95 + Math.sin(zeit * 6 + i / 6) * 9);
      ctx.stroke();
    }
    ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff'].forEach((f, i) => { ctx.fillStyle = Math.sin(zeit * 5 + i * 1.7 + x) > 0 ? f : '#333a48'; ellipse(x - 27 + i * 18, y - 64, 5, 3); ctx.fill(); });
  }
  function reaktor(x, y) {   // ⚛️ Leuchtender Reaktor-Kern
    const p = 0.5 + Math.sin(zeit * 4) * 0.5;
    const g = ctx.createRadialGradient(x, y - 110, 10, x, y - 110, 170); g.addColorStop(0, `rgba(125,249,255,${0.3 + p * 0.15})`); g.addColorStop(1, 'rgba(125,249,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 180, y - 290, 360, 300);
    ctx.fillStyle = '#5b6474'; ctx.fillRect(x - 60, y - 24, 120, 24); ctx.fillRect(x - 60, y - 220, 120, 22);
    ctx.fillStyle = `rgba(125,249,255,${0.55 + p * 0.3})`; ctx.fillRect(x - 40, y - 198, 80, 174);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x - 30, y - 198, 10, 174);
    ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const yy = y - 170 + i * 55 + ((zeit * 40) % 55); ctx.beginPath(); ctx.moveTo(x - 44, yy); ctx.lineTo(x + 44, yy); ctx.stroke(); }
  }
  function teleskop(x, y) {   // 🔭
    ctx.strokeStyle = '#5b6474'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, y - 70); ctx.lineTo(x - 30, y); ctx.moveTo(x, y - 70); ctx.lineTo(x + 30, y); ctx.moveTo(x, y - 70); ctx.lineTo(x, y); ctx.stroke();
    ctx.save(); ctx.translate(x, y - 76); ctx.rotate(-0.6);
    ctx.fillStyle = '#c9ced8'; rundesRechteck(-40, -14, 120, 28, 8); ctx.fill(); ctx.fillStyle = '#8fd3ff'; ellipse(80, 0, 6, 14); ctx.fill();
    ctx.restore();
  }
  function schacht(x, y, auf = 0) {   // 🕳️ Lüftungsschacht im Boden (auf = 0 … 1: Deckel klappt hoch)
    ctx.fillStyle = '#0b0e15'; ellipse(x, y, 46, 13); ctx.fill();
    ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 4; ellipse(x, y, 46, 13); ctx.stroke();
    if (auf < 1) {   // Gitter-Deckel
      ctx.save(); ctx.translate(x - 46, y); ctx.scale(1, Math.cos(auf * Math.PI * 0.5));
      ctx.fillStyle = '#7c8798'; ellipse(46, 0, 44, 12); ctx.fill();
      ctx.strokeStyle = '#3a4150'; ctx.lineWidth = 3; for (let i = -30; i <= 30; i += 12) { ctx.beginPath(); ctx.moveTo(46 + i, -10); ctx.lineTo(46 + i, 10); ctx.stroke(); }
      ctx.restore();
    }
  }
  function sauerstoff(x, y, voll) {   // 🫧 Sauerstoff-Pumpe mit Anzeige (voll = 0 … 1)
    for (const dx of [-60, 60]) { ctx.fillStyle = '#3fae6a'; rundesRechteck(x + dx - 24, y - 150, 48, 150, 20); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + dx - 14, y - 138, 8, 120); text('O₂', x + dx, y - 75, 16, '#fff', 'center', false); }
    ctx.fillStyle = '#7c8798'; rundesRechteck(x - 30, y - 120, 60, 120, 8); ctx.fill();
    ctx.fillStyle = '#0d1420'; ctx.fillRect(x - 18, y - 110, 36, 90);
    ctx.fillStyle = voll >= 1 ? '#4ade80' : '#7df9ff'; ctx.fillRect(x - 14, y - 24 - 82 * voll, 28, 82 * voll);
  }
  function glockenSaeule(x, y, schwing) {   // 🔔 Glocke auf der Brücke (auf einer Metall-Säule)
    ctx.fillStyle = '#7c8798'; ctx.fillRect(x - 10, y - 130, 20, 130); ctx.fillStyle = '#9aa4b5'; rundesRechteck(x - 40, y - 140, 80, 16, 6); ctx.fill();
    ctx.fillStyle = '#5b6474'; ctx.fillRect(x - 34, y - 8, 68, 10);
    vAlarmGlocke(x, y - 168, 1.5, schwing);
  }

  // ---------- Figuren-Extras ----------
  const name = (n, x, y, f = '#ffffff') => text(n, x, y, 15, f);
  const augeRot = (x, y, gr, r = 1) => { const k = trKopf(x, y, gr, r); ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff2a2a'; ellipse(k.x + 6 * gr * r, k.y - 2 * gr, 3 * gr, 2 * gr); ctx.fill(); ctx.restore(); };   // 👁️ rotes Auge (auch nach links)
  function hut(x, y, gr, r = 1) {   // 🕵️ Detektiv-Hut von Bolle
    const k = trKopf(x, y, gr, r); vDetektivHut(k.x - 3 * gr * r, k.y - 12 * gr, 0.72 * gr);
  }
  function rotLeuchten(x, y, gr) {   // 🔴 Der Snitch hat's geschafft: Wolf leuchtet rot für ALLE
    const b = 0.5 + Math.sin(zeit * 8) * 0.5;
    const g = ctx.createRadialGradient(x, y - 10 * gr, 5, x, y - 10 * gr, 80 * gr); g.addColorStop(0, `rgba(255,40,40,${0.35 + b * 0.25})`); g.addColorStop(1, 'rgba(255,40,40,0)');
    ctx.fillStyle = g; ellipse(x, y - 10 * gr, 80 * gr, 70 * gr); ctx.fill();
    ctx.strokeStyle = `rgba(255,60,60,${0.5 + b * 0.5})`; ctx.lineWidth = 5; ellipse(x, y + 24 * gr, 46 * gr, 12 * gr); ctx.stroke();
  }
  function blase(x, y, t, gr = 16) {   // 💬 Sprechblase (Spitze zeigt nach unten auf x, y) – bleibt im Bild
    ctx.font = `bold ${gr}px system-ui, sans-serif`;
    const b = ctx.measureText(t).width + 26, h = gr + 18;
    const bx = begrenzt(x - b / 2, 10, W - b - 10), by = y - h - 12;
    ctx.fillStyle = '#fff'; rundesRechteck(bx, by, b, h, 10); ctx.fill();
    dreieck(x - 8, by + h - 1, x + 8, by + h - 1, x, y);
    text(t, bx + b / 2, by + h / 2, gr, '#1b1f3a', 'center', false);
  }
  function knall(t, x, y, k, gr, farbe) {   // Text hüpft rein
    if (k <= 0) return; const z = huepfRein(k);
    ctx.save(); ctx.translate(x, y); ctx.scale(z, z); text(t, 0, 0, gr, farbe); ctx.restore();
  }
  function speedStriche(y0, y1, richtung = 1) {   // 💨 Tempo-Striche
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) { const y = y0 + (i * 37) % (y1 - y0), x = ((-richtung * zeit * 1400 + i * 211) % (W + 200) + W + 200) % (W + 200) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y); ctx.stroke(); }
  }
  // 🗺️ Mini-Karte vom Raumschiff (3 × 3 Räume) für das Verhör
  const RAEUME = ['Kantine', 'Reaktor', 'Tank', 'Fracht', 'Brücke', 'Luft', 'Garten', 'Sternwarte', 'Cockpit'];
  function miniSchiff(x, y, b, h, tat, punkt, pname, pfarbe) {
    ctx.fillStyle = '#1b2350'; rundesRechteck(x - 8, y - 8, b + 16, h + 16, 10); ctx.fill();
    const rb = b / 3, rh = h / 3;
    RAEUME.forEach((n, i) => {
      const rx = x + (i % 3) * rb, ry = y + Math.floor(i / 3) * rh;
      ctx.fillStyle = '#5b6474'; ctx.fillRect(rx + 3, ry + 3, rb - 6, rh - 6);
      text(n, rx + rb / 2, ry + rh - 14, 11, '#cfd6e2', 'center', false);
    });
    if (tat) { const tx = x + (tat % 3 + 0.5) * rb, ty = y + (Math.floor(tat / 3) + 0.4) * rh; ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx - 9, ty - 9); ctx.lineTo(tx + 9, ty + 9); ctx.moveTo(tx + 9, ty - 9); ctx.lineTo(tx - 9, ty + 9); ctx.stroke(); }
    if (punkt) { const px = x + punkt[0] * b, py = y + punkt[1] * h; ctx.fillStyle = pfarbe; ellipse(px, py, 8, 8); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ellipse(px, py, 8, 8); ctx.stroke(); text(pname, px, py - 16, 12, '#fff', 'center', true); }
  }
  function aufgaben(x, y, fertig, gesamt = 4) {   // 📋 Aufgaben-Zettel (wie im Spiel oben links)
    ctx.fillStyle = 'rgba(10,14,24,0.85)'; rundesRechteck(x, y, 220, 38 + gesamt * 26, 10); ctx.fill();
    ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 2; rundesRechteck(x, y, 220, 38 + gesamt * 26, 10); ctx.stroke();
    text('📋 Wolkes Aufgaben', x + 110, y + 18, 14, '#7df9ff', 'center', false);
    ['Rohre verbinden', 'Kabel verbinden', 'Blumen gießen', 'Sauerstoff pumpen'].slice(0, gesamt).forEach((n, i) => {
      const yy = y + 46 + i * 26, ok = i < fertig;
      text(ok ? '✅' : '⬜', x + 20, yy, 15, '#fff', 'center', false);
      text(n, x + 38, yy, 14, ok ? '#7a8496' : '#ffffff', 'left', false);
      if (ok) { ctx.fillStyle = '#7a8496'; ctx.fillRect(x + 38, yy, 150, 2); }
    });
  }

  // Ein bisschen Weltraum-Musik
  const RAUM_MELODIE = (t0, dauer, laut = 0.04) => { const m = []; const n = [330, 0, 392, 494, 0, 440, 392, 0]; for (let t = t0, i = 0; t < t0 + dauer - 0.2; t += 0.32, i++) if (n[i % 8]) m.push([t, () => ton(n[i % 8], 0, 0.28, 'sine', laut)]); return m; };

  const teile = [
    // ---------- 1. Das Match beginnt auf der Brücke ----------
    { szene: { dauer: 2.8, malen(s) {
      schiff({ fenster: [[60, 840, true]], tempo: 60 });
      schild(W / 2, 120, 'BRÜCKE', '#ffd166');
      glockenSaeule(W / 2, 520, s < 1.3);
      [['Lotte', F.lotte, 120], ['Bolle', F.bolle, 240], ['Krümel', F.kruemel, 360], ['Wolke', F.wolke, 600], ['Socke', F.socke, 720], ['Flocke', F.flocke, 840]].forEach(([n, f, x], j) => {
        const y = 480 + (j % 2) * 24 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.35, x < W / 2 ? 1 : -1); name(n, x, y - 70);
        if (n === 'Bolle') hut(x, y, 1.35, 1);
      });
      if (s > 0.7) { knall('🚀 NEUES SPIEL! 🚀', W / 2, 190, vPhase(s, 0.7, 1.1), 50, '#ffd166'); }
      if (s > 1.3) { ctx.globalAlpha = vPhase(s, 1.3, 1.7); text('auf der Spaceship Mäh', W / 2, 245, 24, '#7df9ff'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, () => sound.glocke()], ...RAUM_MELODIE(0.4, 2.4, 0.05), [0.7, () => sound.pling()]] },

    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {   // Pssst … 6 Bullaugen, in einem leuchtet ein rotes Auge
      sterne(0, 0, W, H, 15);
      ctx.fillStyle = '#9aa4b5'; rundesRechteck(-40, 330, W + 80, 220, 60); ctx.fill();   // Rumpf vom Raumschiff
      ctx.fillStyle = '#7c8798'; ctx.fillRect(0, 520, W, 30);
      trailerTitel('Pssst …', 130, s, 30, '#bbbbbb');
      if (s > 0.7) trailerTitel('An Bord ist ein WOLF 🐺', 190, s - 0.7, 34, '#ff6b6b');
      for (let i = 0; i < 6; i++) {
        const x = 130 + i * 140, y = 430;
        ctx.fillStyle = '#5b6474'; ellipse(x, y, 54, 54); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, 44, 0, 7); ctx.clip();
        ctx.fillStyle = '#1b2350'; ctx.fillRect(x - 50, y - 50, 100, 100);
        trSchaf(x - 12, y + 12, '#15151c', 1.1); if (i === 4 && s > 1.6) augeRot(x - 12, y + 12, 1.1);
        ctx.restore();
        ctx.strokeStyle = '#ccd3dd'; ctx.lineWidth = 6; ellipse(x, y, 46, 46); ctx.stroke();
      }
    } }, toene: [[0.1, () => DROHN(2.7)], [1.6, () => fressTon.knurren()]] },

    // ---------- 2. 👥 Socke macht eine KOPIE ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      schiff({ fenster: [[60, 200, false], [330, 200, true]] });
      // Tür zum Reaktor rechts
      ctx.fillStyle = '#1b2130'; ctx.fillRect(700, 170, 200, 240); ctx.fillStyle = 'rgba(125,249,255,0.35)'; ctx.fillRect(712, 182, 176, 228);
      ctx.fillStyle = '#9aa4b5'; ctx.fillRect(690, 160, 10, 250); ctx.fillRect(900, 160, 10, 250);
      schild(800, 140, 'REAKTOR →');
      schacht(190, 500, vPhase(s, 1.6, 1.9));
      if (s > 1.1 && s < 2.4) text('😊 Hallo Socke!', 800, 230, 18, '#9be89b');   // Krümel ruft aus dem Reaktor
      const puff = s > 1.0;
      // Die Kopie läuft zum Reaktor …
      if (puff) {
        const kx = vMisch(470, 790, vPhase(s, 1.3, 3.0));
        trSchaf(kx, 470, F.socke, 1.6, 1, s > 1.3 && s < 3.0);
        text('Kopie 👥', kx, 400, 15, '#d6c2ff');
      }
      // … und die ECHTE Socke springt in den Schacht
      const rx = puff ? vMisch(470, 190, vPhase(s, 1.4, 2.3)) : vMisch(-80, 470, vPhase(s, 0, 0.9));
      const runter = vPhase(s, 2.4, 3.0) * 110;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 500); if (runter > 0) ctx.clip();
      trSchaf(rx, 470 + runter, F.socke, 1.6, puff ? -1 : 1, (s < 0.9) || (s > 1.4 && s < 2.3));
      if (s > 1.4 && runter < 40) augeRot(rx, 470 + runter, 1.6, -1);
      ctx.restore();
      if (s > 1.4 && s < 2.4) text('echt 😈', rx, 400, 15, '#ff6b6b');
      if (s > 1.0) vRauchWolke(470, 450, vPhase(s, 1.0, 2.0));
      if (s > 0.9 && s < 1.6) { const k = huepfRein(vPhase(s, 0.9, 1.2)); ctx.save(); ctx.translate(470, 330); ctx.scale(k, k); text('PUFF!', 0, 0, 44, '#d6c2ff'); ctx.restore(); }
    } }, toene: [[0.1, () => DROHN(3.5)], [1.0, () => { sound.poff(); rauschen(0.6, 2000, 300, 0.25); }], [1.2, () => sound.pling()], [2.4, () => sound.zisch()]] },
    { szene: trBanner('doppelwolf', F.socke), toene: bannerMusik(0) },
    { szene: trDeineRolle('doppelwolf', F.socke, 2.4), toene: rolleMusik(0, 'doppelwolf') },

    // ---------- 3. HAPS in der Sternwarte ----------
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {
      schiff({ fenster: [[60, 840, true]], tempo: 8, boden: '#3f4660' });
      schild(W / 2, 120, 'STERNWARTE');
      teleskop(640, 500);
      trSchaf(560, 480, F.lotte, 1.5, 1); name('Lotte', 560, 412);
      if (s > 0.3) blase(560, 395, 'So viele Sterne … ✨');
      const auf = vPhase(s, 1.1, 1.4); schacht(220, 505, auf);
      if (auf > 0) {   // Socke kommt aus dem Schacht
        const hoch = vPhase(s, 1.4, 2.0) * 100;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 505); ctx.clip();
        trSchaf(220, 575 - hoch, F.socke, 1.5, 1); if (hoch > 60) augeRot(220, 575 - hoch, 1.5);
        ctx.restore();
      }
      if (s > 2.1) text('😈', 220, 360, 40, '#fff', 'center', false);
    } }, toene: [...RAUM_MELODIE(0.2, 1.2, 0.04), [1.1, () => sound.klack()], [1.5, () => HERZ()], [2.1, () => HERZ()], [2.6, () => HERZ()]] },
    { szene: { dauer: 1.5, harterSchnitt: true, malen(s) {
      sterne(0, 0, W, H, 5); ctx.fillStyle = 'rgba(60,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
      trSchaf(vMisch(-100, W / 2, vPhase(s, 0, 0.35)), 460, F.socke, 2.6, 1, true);
      if (s > 0.35) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.35))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 220, 90, '#ff4d4d'); }
    } }, toene: [[0.35, () => { sound.haps(); BUMM(); }]] },

    // ---------- 4. 🕵️ Bolle nimmt die Spur auf ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      schiff({ fenster: [[60, 840, true]], tempo: 8, boden: '#3f4660' });
      schild(W / 2, 120, 'STERNWARTE');
      teleskop(640, 500);
      vWolleHaufen(560, 495, F.lotte, 2.0);
      const bx = vMisch(-80, 400, vPhase(s, 0, 1.0));
      trSchaf(bx, 480, F.bolle, 1.6, 1, s < 1.0); hut(bx, 480, 1.6, 1); name('Bolle', bx, 400);
      if (s > 1.0 && s < 1.7) blase(bx, 385, 'Oh nein, Lotte! 😱');
      if (s > 1.6) {   // Lupe kreist über der Wolle
        const a = (s - 1.6) * 5; vLupe(560 + Math.cos(a) * 50, 440 + Math.sin(a) * 14, 1.3);
        ctx.globalAlpha = vPhase(s, 2.0, 2.4);
        ctx.fillStyle = 'rgba(10,14,24,0.85)'; rundesRechteck(560, 180, 340, 80, 12); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; rundesRechteck(560, 180, 340, 80, 12); ctx.stroke();
        text('🔎 SPUR AUFGENOMMEN', 730, 205, 20, '#ffd166', 'center', false);
        text('Lotte · in der Sternwarte', 730, 238, 17, '#ffffff', 'center', false);
        ctx.globalAlpha = 1;
      }
    } }, toene: [[0.1, () => DROHN(3.3)], [1.0, () => sound.angst()], [1.7, () => sound.schnuppern()], [2.0, () => sound.pling()]] },
    { szene: trBanner('mordschaf', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('mordschaf', F.bolle, 2.4), toene: rolleMusik(0, 'mordschaf') },

    // ---------- 5. VERHÖR: Krümel gibt Socke ein Alibi ----------
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {
      trRaum('#0c0a14', '#000');
      ctx.fillStyle = 'rgba(255,230,150,0.2)'; ctx.beginPath(); ctx.moveTo(250, 62); ctx.lineTo(290, 62); ctx.lineTo(470, 540); ctx.lineTo(70, 540); ctx.fill();   // Lampe
      ctx.fillStyle = '#ffe9a0'; ellipse(270, 66, 26, 9); ctx.fill();
      trSchaf(150, 480, F.bolle, 1.5, 1); hut(150, 480, 1.5, 1); vLupe(232, 440, 1.0); name('Bolle', 150, 395);
      const zitter = s > 2.6 ? Math.sin(zeit * 40) * 2 : 0;
      trSchaf(380 + zitter, 480, F.kruemel, 1.5, -1); name('Krümel', 380, 395);
      if (s > 0.2 && s < 2.0) blase(170, 375, 'VERHÖR! Wo warst du beim HAPS? 🕵️', 17);
      if (s > 1.9) blase(380, 375, 'Am Reaktor! Mit Socke! 👍', 17);
      // Die Mini-Karte zeigt, wo Krümel war
      ctx.fillStyle = 'rgba(20,16,36,0.92)'; rundesRechteck(560, 80, 370, 330, 14); ctx.fill();
      ctx.strokeStyle = '#8a7bd8'; ctx.lineWidth = 3; rundesRechteck(560, 80, 370, 330, 14); ctx.stroke();
      text('🕵️ VERHÖR: Krümel', 745, 106, 18, '#ffd166', 'center', false);
      const k = vPhase(s, 0.8, 1.9);
      miniSchiff(590, 135, 310, 200, 7, s > 0.8 ? [0.5, vMisch(0.47, 0.13, k)] : null, 'Krümel', F.kruemel);
      if (s > 1.9) text('beim Reaktor – weit weg vom Tatort', 745, 372, 15, '#9be89b', 'center', false);
      if (s > 3.0) { ctx.globalAlpha = vPhase(s, 3.0, 3.4); text('Hmm … SOCKE war am Reaktor? 🤔', W / 2, 520, 24, '#ffffff'); ctx.globalAlpha = 1; }
    } }, toene: [[0.2, () => sound.klack()], ...[0.9, 1.2, 1.5, 1.8].map(z => [z, TICK]), [2.0, () => sound.pling()], [3.0, () => sound.hmm()]] },

    // ---------- 6. 🔍 Wolke rennt von Aufgabe zu Aufgabe ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      const raum = Math.min(2, Math.floor(s / 1.1));   // 3 Räume nacheinander
      schiff({ fenster: [[60, 260, raum === 1], [440, 260, raum !== 1]], tempo: 120, boden: ['#4d6470', '#5a5470', '#4f6650'][raum] });
      schild(W / 2, 120, ['WASSERTANK', 'COCKPIT', 'WELTRAUMGARTEN'][raum]);
      if (raum === 2) for (let i = 0; i < 5; i++) text('🌷', 620 + i * 50, 500, 30, '#fff', 'center', false); else konsole(680, 500);
      speedStriche(420, 540, 1);
      const sx = 360 + Math.sin(zeit * 8) * 8;
      trSchaf(sx, 480, F.wolke, 1.6, 1, true); name('Wolke', sx, 400);
      const fertig = Math.min(3, Math.floor((s + 0.2) / 1.1));
      aufgaben(30, 400 - 30 - 38 - 4 * 26 + 10, fertig);
      for (let i = 0; i < 3; i++) { const z = 0.9 + i * 1.1; if (s > z && s < z + 0.6) knall('✅', 680, 300 - (s - z) * 60, vPhase(s, z, z + 0.2), 50, '#fff'); }
    } }, toene: [...[0.9, 2.0, 3.1].map(z => [z, () => sound.geschafft()]), [0.1, () => sound.sprint()], ...melodie(0.1, [523, 587, 659, 0, 587, 659, 784, 0, 659, 784, 880], 0.3, 'square', 0.035)] },
    { szene: trBanner('snitch', F.wolke), toene: bannerMusik(0) },
    { szene: trDeineRolle('snitch', F.wolke, 2.4), toene: rolleMusik(0, 'snitch') },

    // ---------- 7. Nur noch 1 Aufgabe – die Wölfe SEHEN den Snitch! ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      schiff({ fenster: [[60, 240, false], [400, 240, true], [730, 170, false]], rot: 0.6 });
      if (s < 1.6) {   // Socke (der Wolf) sieht plötzlich: 🔍 über Wolke!
        trSchaf(700, 480, F.wolke, 1.6, 1); name('Wolke', 700, 400);
        const b = 0.5 + Math.sin(zeit * 10) * 0.5;
        ctx.strokeStyle = `rgba(255,224,102,${0.4 + b * 0.6})`; ctx.lineWidth = 5; ellipse(700, 470, 80, 62); ctx.stroke();
        knall('🔍', 700, 330, vPhase(s, 0.3, 0.6), 54, '#fff');
        trSchaf(220, 480, F.socke, 1.6, 1); augeRot(220, 480, 1.6); text('👀', 230, 385, 34, '#fff', 'center', false);
        if (s > 0.6) blase(250, 370, '😈 DA ist der Snitch!', 18);
        ctx.fillStyle = 'rgba(10,14,24,0.85)'; rundesRechteck(W / 2 - 170, 130, 340, 44, 10); ctx.fill();
        text('⚠️ Wolke: nur noch 1 Aufgabe!', W / 2, 152, 20, '#ffd166', 'center', false);
      } else {   // JAGD!
        const k = s - 1.6;
        speedStriche(420, 540, 1);
        const wx = 560 + k * 60 + Math.sin(zeit * 9) * 6, sx = 150 + k * 160;
        trSchaf(wx, 480, F.wolke, 1.6, 1, true); text('😱', wx, 390, 34, '#fff', 'center', false);
        trSchaf(sx, 485, F.socke, 1.6, 1, true); augeRot(sx, 485, 1.6);
        knall('LAUF, WOLKE!', W / 2, 200, vPhase(s, 1.7, 2.0), 50, '#ffd166');
      }
    } }, toene: [[0.2, () => sound.alarm()], [0.3, () => BUMM()], [0.8, () => fressTon.knurren()], [1.6, () => sound.sprint()], ...[1.7, 2.0, 2.3, 2.6, 2.9, 3.2].map(z => [z, () => HERZ()])] },

    // ---------- 8. GESCHAFFT! Socke leuchtet ROT ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      schiff({ fenster: [[60, 260, false], [430, 200, true]], boden: '#4f6670' });
      schild(780, 120, 'LEBENSERHALTUNG');
      const voll = vPhase(s, 0.1, 1.6);
      sauerstoff(780, 500, voll);
      trSchaf(640, 480, F.wolke, 1.6, 1); name('Wolke', 640, 400);
      const sx = vMisch(80, 420, vPhase(s, 0, 1.6));
      if (s > 1.6) rotLeuchten(sx, 485, 1.6);
      trSchaf(sx, 485, F.socke, 1.6, 1, s < 1.6); augeRot(sx, 485, 1.6);
      if (s > 1.6) { text('🐺', sx, 345, 40, '#fff', 'center', false); name('Socke', sx, 398, '#ff6b6b'); }
      if (s > 1.6 && s < 2.4) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - (s - 1.6) / 0.8)})`; ctx.fillRect(0, 0, W, H); }
      if (s > 1.7) blase(640, 385, 'GESCHAFFT! 😤', 18);
      if (s > 2.1) { knall('Jetzt sieht JEDER den Wolf! 🔴', W / 2 - 40, 200, vPhase(s, 2.1, 2.4), 34, '#ff6b6b'); }
      if (s > 2.4) text('😳', sx + 50, 420, 30, '#fff', 'center', false);
    } }, toene: [...[0.2, 0.5, 0.8, 1.1, 1.4].map((z, i) => [z, () => ton(400 + i * 120, 0, 0.12, 'square', 0.05)]), [0.3, () => HERZ()], [0.9, () => HERZ()], [1.6, () => { sound.geschafft(); BUMM(); }], [1.8, () => sound.alarm()]] },
    { szene: { dauer: 1.8, harterSchnitt: true, malen(s) {   // 🔔 Treffen auf der Brücke
      schiff({ fenster: [[60, 840, true]], tempo: 60, rot: 0.4 });
      schild(W / 2, 120, 'BRÜCKE', '#ffd166');
      glockenSaeule(W / 2, 520, true);
      trSchaf(W / 2 - 110, 490, F.wolke, 1.5, 1);
      knall('🔔 HERDEN-TREFFEN!', W / 2, 210, vPhase(s, 0.1, 0.5), 56, '#ffd166');
    } }, toene: [[0.05, () => sound.glocke()], [0.1, () => BUMM()], [0.9, () => sound.glocke()]] },

    // ---------- 9. Das Treffen ----------
    { szene: { dauer: 4.4, harterSchnitt: true, malen(s) {
      trTreffenRaum('🚀 Wer ist der Wolf?');
      trKarte(110, 170, 'Bolle', F.bolle); hut(170, 248, 0.9, 1);
      trKarte(395, 170, 'Wolke', F.wolke); trKarte(680, 170, 'Socke', F.socke, { rot: true, leuchten: s > 3.2 });
      trKarte(110, 350, 'Krümel', F.kruemel); trKarte(395, 350, 'Flocke', F.flocke); trKarte(680, 350, 'Lotte', F.lotte, { tot: true });
      text('🔴', 702, 192, 22, '#fff', 'center', false);
      if (s > 0.3 && s < 1.8) blase(765, 165, 'Ich war am REAKTOR! Frag Krümel! 😇', 16);
      if (s > 1.6 && s < 3.2) blase(195, 345, 'Stimmt … Socke war bei uns 🤔', 16);
      if (s > 3.0) blase(480, 165, 'Aber er LEUCHTET ROT! 🔴', 17);
    } }, toene: [[0.3, () => sound.klack()], [1.6, () => sound.hmm()], [3.0, () => sound.klack()], [3.2, () => BUMM()]] },
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {   // 📒 Bolles Notizbuch löst den Fall
      trRaum('#1a1230', '#08050f');
      ctx.save(); ctx.translate(W / 2, 324); ctx.scale(0.86, 0.86); ctx.rotate(-0.03);
      ctx.fillStyle = '#6b4a2a'; rundesRechteck(-330, -210, 660, 430, 16); ctx.fill();   // Einband
      ctx.fillStyle = '#fbf6e6'; ctx.fillRect(-310, -195, 300, 400); ctx.fillRect(10, -195, 300, 400);   // 2 Seiten
      ctx.strokeStyle = '#b9d3ea'; ctx.lineWidth = 1; for (let y = -150; y < 200; y += 30) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(-20, y); ctx.moveTo(20, y); ctx.lineTo(300, y); ctx.stroke(); }
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-6, -200, 12, 410);
      text('🕵️ Fall: Lotte', -160, -168, 20, '#3a2f1e', 'center', false);
      const zeilen = [['🔎 Tatort: Sternwarte', '#3a2f1e'], ['💬 Krümel: „Socke war', '#3a2f1e'], ['     am REAKTOR.“', '#3a2f1e'], ['🔴 Socke leuchtet rot!', '#c0392b']];
      zeilen.forEach(([z, f], i) => { if (s > 0.2 + i * 0.4) text(z, -290, -122 + i * 60, 17, f, 'left', false); });
      // Rechte Seite: zwei Socken!
      if (s > 1.6) {
        ctx.globalAlpha = vPhase(s, 1.6, 2.0);
        trSchaf(80, 0, F.socke, 1.0, 1); trSchaf(230, 0, F.socke, 1.0, -1);
        text('Reaktor', 80, 50, 14, '#3a2f1e', 'center', false); text('Sternwarte', 230, 50, 14, '#3a2f1e', 'center', false);
        text('= ? 👥', 160, -90, 26, '#3a2f1e', 'center', false);
        ctx.globalAlpha = 1;
      }
      if (s > 2.4) { knall('DOPPELWOLF! 🐺', 160, 125, vPhase(s, 2.4, 2.7), 26, '#c0392b'); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 5; ellipse(160, 125, 135, 32); ctx.stroke(); }
      ctx.restore();
      if (s > 2.9) { ctx.globalAlpha = vPhase(s, 2.9, 3.2); text('Die Socke am Reaktor war nur eine KOPIE! 👥', W / 2, 104, 24, '#ffd166'); ctx.globalAlpha = 1; }
    } }, toene: [[0.2, () => sound.knarz()], ...[0.2, 0.6, 1.0, 1.4].map(z => [z, TICK]), [1.6, () => sound.plopp()], [2.4, () => BUMM()], [2.9, () => sound.alarm()]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // Alle stimmen für Socke
      trTreffenRaum('🚀 Wer ist der Wolf?');
      const st = Math.floor(vPhase(s, 0.2, 1.3) * 4.99);
      trKarte(110, 170, 'Bolle', F.bolle); hut(170, 248, 0.9, 1);
      trKarte(395, 170, 'Wolke', F.wolke); trKarte(680, 170, 'Socke', F.socke, { rot: true, leuchten: true, stimmen: st });
      trKarte(110, 350, 'Krümel', F.kruemel); trKarte(395, 350, 'Flocke', F.flocke); trKarte(680, 350, 'Lotte', F.lotte, { tot: true });
      if (s > 1.5) { text('😳', 655, 220, 36, '#fff', 'center', false); knall('RAUS IN DIE LUFTSCHLEUSE!', W / 2, 500, vPhase(s, 1.5, 1.8), 34, '#ff6b6b'); }
    } }, toene: [...[0.3, 0.55, 0.8, 1.05].map(z => [z, () => sound.klack()]), [1.5, () => BUMM()]] },

    // ---------- 10. Rauswurf: Luftschleuse! ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      const zu = 0.6, auf = 2.6;
      ctx.fillStyle = '#4a5262'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#3a4150'; ctx.lineWidth = 3; for (let x = 0; x < 470; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 530); ctx.stroke(); }
      ctx.fillStyle = '#5b6474'; ctx.fillRect(0, 530, W, 70);
      const alarm = s > zu;
      ctx.fillStyle = '#2b3242'; ctx.fillRect(470, 200, 350, 330);   // Schleusen-Kammer
      if (alarm && Math.floor(s * 6) % 2 === 0) { ctx.fillStyle = 'rgba(255,40,40,0.25)'; ctx.fillRect(470, 200, 350, 330); }
      ctx.fillStyle = alarm ? (Math.floor(s * 6) % 2 ? '#ff3b3b' : '#661515') : '#4ade80'; ellipse(645, 188, 22, 10); ctx.fill();
      ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 10; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.moveTo(470, 526); ctx.lineTo(820, 526); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#111622'; rundesRechteck(570, 80, 150, 80, 10); ctx.fill(); ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 4; rundesRechteck(570, 80, 150, 80, 10); ctx.stroke();
      if (s < zu) text('SCHLEUSE', 645, 120, 22, '#4ade80', 'center', false);
      else if (s < auf) text(String(Math.max(1, 3 - Math.floor((s - zu) / ((auf - zu) / 3)))), 645, 120, 54, '#ff6b6b', 'center', false);
      else text('OFFEN!', 645, 120, 30, '#ff3b3b', 'center', false);
      // Außentür geht auf
      const o = begrenzt((s - auf) / 0.3, 0, 1);
      ctx.fillStyle = '#05060f'; ctx.fillRect(820, 200, W - 820, 330 * o);
      if (o > 0) { ctx.fillStyle = '#fff'; for (let i = 0; i < 12; i++) ctx.fillRect(830 + (i * 37) % 120, 210 + ((i * 61) % 300) * o, 2, 2); }
      ctx.fillStyle = '#9aa4b5'; ctx.fillRect(820, 200 - o * 330, 30, 330);
      // Socke in der Schleuse
      let sx = 645, dreh = 0;
      if (s < zu) sx = vMisch(380, 645, s / zu); else if (s < auf) sx += Math.sin(zeit * 40) * 2;
      if (s > auf) { const k = (s - auf) / 0.8; sx += k * k * 500; dreh = k * 5; }
      if (s > auf) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = 230 + i * 32, x = 480 + ((s * 900 + i * 97) % 340); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y); ctx.stroke(); } }
      ctx.save(); ctx.translate(sx, 490); ctx.rotate(dreh); rotLeuchten(0, 0, 1.5); zeichneSchafKoerper(0, 0, F.socke, s < zu ? 1 : -1, zeit * 14, s < zu || s > auf, 1.5); ctx.restore();
      if (s < auf) name('Socke', sx, 412, '#ff6b6b');
      if (s > zu + 0.3 && s < auf) blase(sx - 40, 395, s < 1.8 ? 'Das war meine KOPIE! 😢' : 'Määäh?! 😰', 16);
      if (s > auf && s < auf + 1) text('SSSSSST!', 680, 300, 40 + (s - auf) * 30, '#7df9ff');
      // Glastür + die Herde schaut zu
      const g = begrenzt((s - zu + 0.3) / 0.5, 0, 1);
      ctx.fillStyle = 'rgba(160,230,255,0.25)'; ctx.fillRect(462, 200, 16, 330 * g);
      ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 6; ctx.strokeRect(462, 200, 16, 330);
      [[F.bolle, 70], [F.wolke, 160], [F.kruemel, 250], [F.flocke, 340]].forEach(([f, x], j) => { trSchaf(x, 500 + (j % 2) * 16, f, 1.0, 1); if (j === 0) hut(x, 500, 1.0, 1); });
      if (alarm && s < auf) text('⚠️ LUFTSCHLEUSE ÖFFNET SICH ⚠️', 645, 230, 17, Math.floor(s * 6) % 2 ? '#ff6b6b' : '#ffd166');
    } }, toene: [[0.6, () => sound.schleuseZu()], [0.8, () => sound.alarm()], ...[1.0, 1.6, 2.2].map(z => [z, () => sound.piep()]), [2.6, () => { rauschen(1.2, 3000, 300, 0.35); sound.zisch(); }]] },
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {   // Draußen im All: die Wolle fliegt weg – ein WOLF!
      sterne(0, 0, W, H, 40);
      planet(780, 440, 110);
      const rx = 10 - s * 25;   // Das Raumschiff fliegt weiter
      ctx.fillStyle = '#9aa4b5'; ctx.beginPath(); ctx.moveTo(rx, 330); ctx.lineTo(rx + 300, 330); ctx.quadraticCurveTo(rx + 400, 400, rx + 300, 470); ctx.lineTo(rx, 470); ctx.fill();
      ctx.fillStyle = '#5b6474'; ctx.fillRect(rx + 120, 300, 120, 30); ctx.fillRect(rx + 120, 470, 120, 30);
      ctx.fillStyle = '#05060f'; ctx.fillRect(rx + 330, 375, 12, 50);
      ctx.fillStyle = '#ffb347'; dreieck(rx, 370, rx, 430, rx - 40 - Math.sin(zeit * 30) * 10, 400);
      text('MÄH', rx + 200, 455, 16, '#c0392b', 'center', false);
      [F.bolle, F.wolke, F.kruemel, F.flocke].forEach((f, i) => { const bx = rx + 70 + i * 52, by = 385; ctx.fillStyle = '#ccd3dd'; ellipse(bx, by, 20, 20); ctx.fill(); ctx.fillStyle = '#1b2350'; ellipse(bx, by, 16, 16); ctx.fill(); ctx.fillStyle = f; ellipse(bx, by + 4, 12, 9); ctx.fill(); ctx.fillStyle = '#2b2b2b'; ellipse(bx + 2, by + 4, 6, 6); ctx.fill(); });
      const k = s / 3.6, px = 420 + k * 260, py = 330 - k * 120, gr = 1.4 - k * 0.8;
      ctx.save(); ctx.translate(px, py); ctx.rotate(s * 2.2);
      if (s > 1.0) text('🐺', 0, 0, 70 * gr, '#fff', 'center', false); else zeichneSchafKoerper(0, 0, F.socke, 1, s * 20, true, gr);
      ctx.restore();
      if (s > 0.8 && s < 2.8) { const w = s - 0.8; ctx.fillStyle = F.socke; for (let i = 0; i < 12; i++) { ellipse(px + Math.cos(i * 0.52) * w * 110, py + Math.sin(i * 0.52) * w * 110, 8 * (1 - w / 2.2), 8 * (1 - w / 2.2)); ctx.fill(); } }
      if (s > 1.1 && s < 2.4) text('Auuuuu! 🐺', px + 70, py - 60, 22, '#fff');
      if (s > 2.0) trailerTitel('Socke war der DOPPELWOLF 👥🐺', 130, s - 2.0, 32, '#ffffff');
    } }, toene: [[0.1, () => rauschen(0.8, 1200, 200, 0.2)], [0.9, () => { sound.plopp(); BUMM(); }], [1.1, () => sound.jaul()], [2.0, () => ton(900, 0, 0.6, 'sine', 0.12, 200)]] },

    // ---------- 11. Die Schafe gewinnen! ----------
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {
      schiff({ fenster: [[60, 840, true]], tempo: 90 });
      schild(W / 2, 120, 'BRÜCKE', '#ffd166');
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); }
      [[F.bolle, 220, 'Bolle'], [F.wolke, 380, 'Wolke'], [F.kruemel, 540, 'Krümel'], [F.flocke, 700, 'Flocke']].forEach(([f, x, n], j) => {
        const y = 480 - Math.abs(Math.sin(zeit * 7 + j)) * 30; trSchaf(x, y, f, 1.6, 1);
        if (n === 'Bolle') hut(x, y, 1.6, 1); if (n === 'Wolke') text('🔍', x, y - 80, 30, '#fff', 'center', false);
      });
      ctx.globalAlpha = 0.5; trSchaf(850, 420 + Math.sin(zeit * 3) * 10, F.lotte, 1.2, -1, false, true); ctx.globalAlpha = 1;   // Lotte jubelt als Geist mit
      knall('🐑 SCHAFE GEWINNEN! 🎉', W / 2, 220, vPhase(s, 0.1, 0.5), 54, '#4ade80');
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05)] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['doppelwolf', 'snitch', 'mordschaf'], () => schiff({ fenster: [[60, 840, true]], tempo: 30 })), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchRaumschiff = { titel: '🎥 Spaceship Mäh: Krimi im Weltall', trailer: true, szenen, musik };
})();
