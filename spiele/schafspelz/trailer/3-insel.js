// 🎥 Match-Trailer: Schafsinsel – Turbo-Wolf, Flitzer, Alarm-Schaf (Idee von Tobias)
// Ein Tempo-Trailer! 🚨 Lotte versteckt eine Alarm-Glocke an der Brücke, ⚡ Socke frisst zweimal ganz schnell hintereinander,
// die Glocke schrillt – und 💨 Bolle flitzt quer über die Insel hin und sieht Socke gerade noch weglaufen.
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };
  const SAND = '#f0d9a0', GRAS = '#cfdc98';

  // ---------- Mal-Helfer für die Insel ----------
  // Himmel: abend = 0 (Mittag) … 1 (Sonnenuntergang wie auf der Karte)
  const himmel = (abend = 0, horizont = 300) => {
    const g = ctx.createLinearGradient(0, 0, 0, horizont);
    g.addColorStop(0, mischFarbe('#4fa8e8', '#2a3f7a', abend)); g.addColorStop(1, mischFarbe('#cdeeff', '#ffb36b', abend));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Die Sonne sinkt langsam zum Meer
    const sy = vMisch(120, horizont - 20, abend), sr = 34 + abend * 22;
    const glanz = ctx.createRadialGradient(780, sy, sr, 780, sy, sr * 3.5);
    glanz.addColorStop(0, `rgba(255,230,150,${0.35 + abend * 0.3})`); glanz.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glanz; ctx.fillRect(0, 0, W, horizont + 10);
    ctx.fillStyle = mischFarbe('#fff3a0', '#ff8a3a', abend); ellipse(780, sy, sr, sr); ctx.fill();
    // Wolken ziehen vorbei
    ctx.fillStyle = abend > 0.5 ? `rgba(255,190,170,${0.75})` : 'rgba(255,255,255,0.85)';
    for (const [x, y, gr] of [[120, 120, 1], [460, 95, 1.3], [700, 175, 0.8]]) { const xx = (x + zeit * 9) % (W + 160) - 80; ellipse(xx, y, 42 * gr, 15 * gr); ctx.fill(); ellipse(xx + 28 * gr, y - 9 * gr, 26 * gr, 14 * gr); ctx.fill(); }
    // Möwen
    for (let i = 0; i < 2; i++) rwMoewe((300 + i * 90 + zeit * 25) % (W + 100) - 50, 150 + i * 25 + Math.sin(zeit * 2 + i) * 6, 0.9);
  };
  // Das Meer bis zum Horizont, mit Wellen und Sonnen-Glitzern
  const meer = (horizont = 300, abend = 0) => {
    const g = ctx.createLinearGradient(0, horizont, 0, H);
    g.addColorStop(0, mischFarbe('#3fb0e0', '#355f9a', abend)); g.addColorStop(1, mischFarbe('#1a7fb8', '#1a4f80', abend));
    ctx.fillStyle = g; ctx.fillRect(0, horizont, W, H - horizont);
    ctx.fillStyle = `rgba(255,214,120,${0.15 + abend * 0.45})`;
    for (let i = 0; i < 8; i++) { const b = 110 - i * 9; ctx.fillRect(780 - b / 2 + Math.sin(zeit * 2 + i) * 6, horizont + 6 + i * 16, b, 4); }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) { const y = horizont + 20 + i * 30, x = (i * 170 + zeit * 28) % (W + 60) - 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 6, x + 36, y); ctx.stroke(); }
  };
  // Kleiner Leuchtturm (weit weg oder ganz nah)
  const leuchtturm = (x, y, gr = 1, an = true) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
    ctx.fillStyle = '#7a6a5a'; rundesRechteck(-40, -10, 80, 20, 8); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#e63946'; ctx.beginPath(); ctx.moveTo(-26 + i * 3, -i * 34); ctx.lineTo(26 - i * 3, -i * 34); ctx.lineTo(23 - i * 3, -(i + 1) * 34); ctx.lineTo(-23 + i * 3, -(i + 1) * 34); ctx.fill(); }
    ctx.fillStyle = '#333'; ctx.fillRect(-14, -196, 28, 26); ctx.fillStyle = an ? '#ffe680' : '#556'; ctx.fillRect(-10, -192, 20, 18);
    ctx.fillStyle = '#e63946'; dreieck(-18, -196, 18, -196, 0, -220);
    if (an) { ctx.fillStyle = 'rgba(255,240,150,0.25)'; const w = Math.sin(zeit * 1.5) * 0.5; ctx.save(); ctx.translate(0, -183); ctx.rotate(w); dreieck(0, 0, 260, -40, 260, 40); ctx.restore(); }
    ctx.restore();
  };
  // Der Strand mit Palmen, Muscheln und Schaumkante
  const strand = (abend = 0, palmen = true) => {
    ctx.fillStyle = mischFarbe(SAND, '#d8a070', abend * 0.6);
    ctx.beginPath(); ctx.moveTo(0, 395); ctx.quadraticCurveTo(300, 380, 480, 420); ctx.quadraticCurveTo(620, 455, 960, 445); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4;   // Schaum, der vor- und zurückrollt
    const sw = Math.sin(zeit * 1.6) * 6;
    ctx.beginPath(); ctx.moveTo(0, 393 - sw); ctx.quadraticCurveTo(300, 378 - sw, 480, 418 - sw); ctx.quadraticCurveTo(620, 453 - sw, 960, 443 - sw); ctx.stroke();
    ctx.fillStyle = mischFarbe('#ffe0c8', '#c08070', abend * 0.5);
    for (let i = 0; i < 14; i++) { ellipse((i * 137) % W, 470 + (i * 53) % 110, 4, 3); ctx.fill(); }
    if (palmen) { zeichnePalme({ x: 70, y: 470, g: 1.5 }); zeichnePalme({ x: 900, y: 500, g: 1.4 }); }
  };
  const insel = (abend = 0, palmen = true) => { himmel(abend); meer(300, abend); leuchtturm(150, 305, 0.32); strand(abend, palmen); };

  // 🏠 Die Fischerhütte auf Stelzen (blau wie auf der Karte)
  const huette = (x, y, gr = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
    ctx.fillStyle = '#6b4a2a'; for (const sx of [-70, -25, 25, 70]) ctx.fillRect(sx - 5, -30, 10, 40);   // Stelzen
    ctx.fillStyle = '#3a8fb7'; ctx.fillRect(-85, -130, 170, 100);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-85, -130 + i * 20); ctx.lineTo(85, -130 + i * 20); ctx.stroke(); }
    ctx.fillStyle = '#1f5f7a'; ctx.beginPath(); ctx.moveTo(-105, -126); ctx.lineTo(0, -190); ctx.lineTo(105, -126); ctx.fill();
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-20, -90, 40, 60);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(40, -110, 30, 26); ctx.strokeStyle = '#1f5f7a'; ctx.lineWidth = 3; ctx.strokeRect(40, -110, 30, 26);
    ctx.strokeStyle = 'rgba(240,230,200,0.8)'; ctx.lineWidth = 1.5;   // Fischernetz an der Wand
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-78 + i * 10, -115); ctx.lineTo(-78 + i * 10 + 12, -45); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-78, -110 + i * 14); ctx.lineTo(-30, -105 + i * 14); ctx.stroke(); }
    text('🐟', 0, -150, 22, '#fff', 'center', false);
    ctx.restore();
  };
  const steg = (x1, x2, y) => {   // Holzsteg übers Wasser
    ctx.fillStyle = '#5e3c1c'; for (let x = x1 + 20; x < x2; x += 90) ctx.fillRect(x - 5, y, 10, 60);
    ctx.fillStyle = '#a0703c'; ctx.fillRect(x1, y - 12, x2 - x1, 20);
    ctx.strokeStyle = '#7a5028'; ctx.lineWidth = 2; for (let x = x1; x < x2; x += 22) { ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 8); ctx.stroke(); }
  };

  // 🌊 Der Fluss mit der Holzbrücke (von vorne gesehen: der Fluss kommt auf uns zu)
  const FH = 262;   // Da fängt das Land an (darüber Meer)
  const flussRand = y => { const k = (y - FH) / (H - FH); return 25 + 235 * k; };
  const fluss = (abend = 0) => {
    himmel(abend, 240); meer(240, abend);
    ctx.fillStyle = mischFarbe(GRAS, '#8a9a60', abend * 0.6); ctx.fillRect(0, FH, W, H - FH);
    ctx.fillStyle = mischFarbe(SAND, '#c09060', abend * 0.6); ctx.beginPath(); ctx.moveTo(0, FH); ctx.lineTo(W, FH); ctx.lineTo(W, FH + 18); ctx.lineTo(0, FH + 18); ctx.fill();
    // Grasbüschel
    ctx.strokeStyle = mischFarbe('#8fb060', '#5a7040', abend); ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const x = (i * 211) % W, y = 300 + (i * 67) % 280; if (Math.abs(x - 495) < flussRand(y) + 30) continue; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x, y - 12); ctx.lineTo(x + 6, y); ctx.stroke(); }
    // Der Fluss
    const g = ctx.createLinearGradient(0, FH, 0, H); g.addColorStop(0, mischFarbe('#5fc8f0', '#4a6fa8', abend)); g.addColorStop(1, mischFarbe('#2a8fd0', '#24508a', abend));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(495 - 25, FH); ctx.lineTo(495 + 25, FH); ctx.lineTo(495 + 260, H); ctx.lineTo(495 - 260, H); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const y = FH + ((i * 41 + zeit * 40) % (H - FH)), r = flussRand(y) * 0.6, x = 495 + Math.sin(i * 2.3) * r; ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y - 4, x + 10, y); ctx.stroke(); }
    zeichnePalme({ x: 140, y: 330, g: 0.9 }); zeichnePalme({ x: 860, y: 345, g: 1.0 }); zeichnePalme({ x: 60, y: 560, g: 1.5 });
  };
  const BY = 420;   // Höhe der Brücke
  const brueckeHinten = () => {
    ctx.fillStyle = '#5e3c1c'; for (let x = 330; x <= 660; x += 55) ctx.fillRect(x - 4, BY - 46, 8, 46);
    ctx.fillRect(320, BY - 46, 350, 6);
    ctx.fillStyle = '#a0703c'; ctx.fillRect(320, BY - 10, 350, 22);
    ctx.strokeStyle = '#7a5028'; ctx.lineWidth = 2; for (let x = 320; x < 670; x += 20) { ctx.beginPath(); ctx.moveTo(x, BY - 10); ctx.lineTo(x, BY + 12); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(360, BY + 12, 270, 10);   // Schatten aufs Wasser
  };
  const brueckeVorne = () => { ctx.fillStyle = '#6b4a2a'; for (let x = 320; x <= 670; x += 70) ctx.fillRect(x - 4, BY - 22, 8, 40); ctx.fillRect(316, BY - 22, 358, 6); };
  // 🌾 Schilf am Ufer – da drin steckt Lottes Glocke!
  const schilf = (x, y, wackelt = 0) => {
    ctx.strokeStyle = '#4f7a2a'; ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) { const sx = x - 40 + i * 10, h = 50 + (i * 23) % 30, w = Math.sin(zeit * (wackelt ? 30 : 2) + i) * (3 + wackelt * 8); ctx.beginPath(); ctx.moveTo(sx, y); ctx.quadraticCurveTo(sx + w * 0.5, y - h * 0.5, sx + w, y - h); ctx.stroke(); ctx.fillStyle = '#7a4a22'; ellipse(sx + w, y - h, 3, 8); ctx.fill(); }
  };
  const GX = 300, GY = 478;   // Wo die Glocke versteckt ist

  // 🗺️ Die Insel von oben (wie die Minikarte im Spiel)
  const kartenPunkt = (x, y) => [210 + x * 0.2, 112 + y * 0.2];
  const inselKarte = () => {
    trRaum('#1a5f8f', '#0e3a5f');
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = (i * 197) % W, y = 80 + (i * 89) % 450; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 5, x + 30, y); ctx.stroke(); }
    ctx.fillStyle = '#fff4dc'; rundesRechteck(196, 98, 568, 428, 60); ctx.fill();
    ctx.fillStyle = SAND; rundesRechteck(210, 112, 540, 400, 50); ctx.fill();
    ctx.fillStyle = GRAS; const [px, py] = kartenPunkt(940, 1380); ctx.fillRect(px, py, 166, 116);
    const [, fy] = kartenPunkt(0, 640); ctx.fillStyle = '#3fa8e0'; ctx.fillRect(196, fy, 568, 16);   // Fluss
    ctx.fillStyle = '#a0703c'; for (const [a, b] of [[330, 510], [1260, 1440], [2180, 2360]]) { const [x1] = kartenPunkt(a, 0), [x2] = kartenPunkt(b, 0); ctx.fillRect(x1, fy - 3, x2 - x1, 22); }
    for (const [e, n, x, y] of [['🛖', 'Fischerhütte', 420, 420], ['🪣', 'Brunnen', 1350, 300], ['🗼', 'Leuchtturm', 2270, 420], ['🏴‍☠️', 'Piratenwrack', 400, 1100], ['🍌', 'Bananenstand', 2300, 1100], ['🐚', 'Muschelmarkt', 420, 1780], ['🌴', 'Palmengarten', 1350, 1800], ['⛵', 'Bootssteg', 2270, 1780]]) {
      const [kx, ky] = kartenPunkt(x, y); text(e, kx, ky - 8, 24, '#fff', 'center', false); text(n, kx, ky + 16, 11, '#5a4a2a', 'center', false);
    }
  };

  // ⚡ Kleine Blitze um den Turbo-Wolf
  const funken = (x, y, gr = 1) => { for (let i = 0; i < 5; i++) { const a = zeit * 6 + i * 1.3; if (Math.sin(zeit * 17 + i * 3) > 0.2) text('⚡', x + Math.cos(a) * 50 * gr, y - 10 * gr + Math.sin(a) * 30 * gr, 18 * gr, '#fff', 'center', false); } };
  // 💨 Staubwolken hinter dem Flitzer
  const staub = (x, y, gr = 1, dicht = 1) => {
    for (let i = 0; i < 7; i++) { const p = (zeit * 3 + i / 7) % 1; ctx.fillStyle = `rgba(240,220,170,${(1 - p) * 0.8 * dicht})`; ellipse(x - p * 140 * gr, y - p * 25 * gr + Math.sin(i * 3) * 8, (12 + p * 26) * gr, (9 + p * 18) * gr); ctx.fill(); }
  };
  const flitzSchaf = (x, y, farbe, gr) => zeichneSchafKoerper(x, y, farbe, 1, zeit * 45, true, gr);   // Beine wirbeln superschnell
  const blende = (t, y, s, gr, farbe) => { ctx.globalAlpha = Math.min(1, Math.max(0, s) / 0.6); text(t, W / 2, y, gr, farbe); ctx.globalAlpha = 1; };   // Text mit Rand blendet ein (gut lesbar auf hellem Himmel)
  const titel = (t, y, s, a, gr, farbe) => { const k = huepfRein(vPhase(s, a, a + 0.4)); if (k <= 0) return; ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); text(t, 0, 0, gr, farbe); ctx.restore(); };
  const taste = (x, y, s, a, wort, farbe) => {   // Die Taste Q wird gedrückt
    const k = huepfRein(vPhase(s, a, a + 0.35)); if (k <= 0) return;
    const druck = s > a + 0.5 && s < a + 0.75;
    ctx.save(); ctx.translate(x, y + (druck ? 5 : 0)); ctx.scale(k, k);
    ctx.fillStyle = druck ? '#ffffff' : '#eeeeee'; rundesRechteck(-36, -36, 72, 72, 14); ctx.fill();
    ctx.fillStyle = '#bbbbbb'; ctx.fillRect(-36, 26, 72, 10);
    text('Q', 0, -2, 42, '#1b1f3a', 'center', false);
    ctx.restore();
    text(wort, x, y + 64, 22, farbe);
  };
  // 🎵 Insel-Musik (fröhlich wie eine Steel-Drum)
  const INSEL_MUSIK = (t0, dauer, laut = 0.04) => {
    const noten = [392, 0, 330, 392, 0, 440, 392, 330, 294, 0, 330, 294, 0, 262, 294, 330], m = [];
    for (let t = t0, i = 0; t < t0 + dauer - 0.15; t += 0.18, i++) {
      const n = noten[i % 16];
      m.push([t, () => { if (n) { ton(n * 2, 0, 0.16, 'triangle', laut); ton(n * 4, 0, 0.08, 'sine', laut * 0.4); } if (i % 2 === 0) ton(i % 4 ? 98 : 131, 0, 0.14, 'sine', 0.12, 80); }]);
    }
    return m;
  };
  const SCHNELL_MUSIK = (t0, dauer) => { const m = []; for (let t = t0, i = 0; t < t0 + dauer - 0.1; t += 0.12, i++) m.push([t, () => { ton([523, 659, 784, 659][i % 4], 0, 0.1, 'square', 0.035); if (i % 2 === 0) ton(80, 0, 0.08, 'sine', 0.2, 50); }]); return m; };

  const teile = [
    // ---------- 1. Das Match beginnt am Strand ----------
    { szene: { dauer: 3.4, malen(s) {
      insel(0);
      trGlockenPfahl(W / 2, 520, s < 1.4);
      [['Lotte', F.lotte, 260, 470], ['Bolle', F.bolle, 360, 510], ['Krümel', F.kruemel, 160, 520], ['Wolke', F.wolke, 600, 510], ['Socke', F.socke, 700, 470], ['Flocke', F.flocke, 800, 525]].forEach(([n, f, x, y0], j) => {
        const y = y0 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.1, x < W / 2 ? 1 : -1); trName(n, x, y - 62);
      });
      titel('🏝️ NEUES SPIEL! 🏝️', 150, s, 0.7, 50, '#ffd166');
      if (s > 1.4) blende('Karte: Schafsinsel', 210, s - 1.4, 24, '#ffffff');
    } }, toene: [[0.1, () => sound.glocke()], [0.2, () => sound.welle()], ...INSEL_MUSIK(0.6, 3.0)] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Pssst … (dunkle Silhouetten vor dem Abendrot)
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0a1f'); g.addColorStop(0.6, '#5a1f3a'); g.addColorStop(0.62, '#0a0a12'); g.addColorStop(1, '#000');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ff7a3a'; ctx.beginPath(); ctx.arc(W / 2, 372, 60, Math.PI, 0); ctx.fill();
      trailerTitel('Pssst …', 140, s, 30, '#bbbbbb');
      if (s > 0.8) trailerTitel('Einer von euch ist ein WOLF 🐺', 200, s - 0.8, 32, '#ff6b6b');
      [F.lotte, F.bolle, F.kruemel, F.socke, F.wolke, F.flocke].forEach((f, i) => { const x = 140 + i * 136; trSchaf(x, 460, '#12121a', 1.3); if (i === 3 && s > 1.8) { trAugeRot(x, 460, 1.3); if (s > 2.2) text('⚡', x + 40, 390, 26, '#fff', 'center', false); } });
      ctx.fillStyle = '#000'; zeichnePalme({ x: 40, y: 560, g: 1.4 });
    } }, toene: [[0.1, () => DROHN(2.9)], [1.8, () => fressTon.knurren()], [2.2, () => sound.zap()]] },

    // ---------- 2. Lotte versteckt die Alarm-Glocke an der Brücke ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      fluss(0.1); brueckeHinten(); brueckeVorne();
      const lx = vMisch(-60, 200, vPhase(s, 0, 1.0)); trSchaf(lx, 490, F.lotte, 1.4, 1, s < 1.0); trName('Lotte', lx, 410);
      // Die Glocke fliegt ins Schilf
      const k = vPhase(s, 1.2, 1.9);
      if (k < 1 && s > 1.0) vAlarmGlocke(vMisch(lx + 50, GX, k), vMisch(450, GY - 30, k) - Math.sin(k * Math.PI) * 60, vMisch(1.1, 0.7, k));
      schilf(GX, GY + 10, s > 1.9 && s < 2.3 ? 1 : 0);
      if (k >= 1) { ctx.globalAlpha = 0.5 + Math.sin(zeit * 6) * 0.3; vAlarmGlocke(GX, GY - 25, 0.45); ctx.globalAlpha = 1; }
      if (s > 2.1) vBlase(lx + 10, 395, 'Hier findet sie keiner! 🤫', 16);
      if (s < 1.2) text('🔔', lx + 50, 440, 30, '#fff', 'center', false);
    } }, toene: [[0.1, () => sound.trippel()], [1.2, () => sound.dash()], [1.9, () => sound.plumps()], [2.2, () => sound.psst()], ...INSEL_MUSIK(0.2, 3.5, 0.03)] },
    { szene: trBanner('alarm', F.lotte), toene: bannerMusik(0) },
    { szene: trDeineRolle('alarm', F.lotte, 2.8), toene: rolleMusik(0, 'alarm') },

    // ---------- 3. Socke frisst zum ersten Mal – bei der Fischerhütte ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      himmel(0.25); meer(300, 0.25);
      ctx.fillStyle = mischFarbe(SAND, '#d8a070', 0.15); ctx.beginPath(); ctx.moveTo(0, 380); ctx.quadraticCurveTo(250, 370, 380, 420); ctx.lineTo(420, 600); ctx.lineTo(0, 600); ctx.fill();
      huette(190, 450, 1.1);
      steg(300, 860, 500);
      // Krümel angelt am Ende vom Steg
      trSchaf(720, 468, F.kruemel, 1.3, 1); trName('Krümel', 720, 395);
      ctx.strokeStyle = '#5e3c1c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(745, 455); ctx.lineTo(850, 380); ctx.stroke();
      ctx.strokeStyle = '#eee'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(850, 380); ctx.lineTo(870, 540 + Math.sin(zeit * 3) * 4); ctx.stroke();
      ctx.fillStyle = '#ff4d4d'; ellipse(870, 540 + Math.sin(zeit * 3) * 4, 6, 6); ctx.fill();
      if (s > 0.3 && s < 1.7) vBlase(720, 380, 'Beißt da was? 🎣', 15);
      // Socke schleicht hinter der Hütte hervor
      const sx = vMisch(120, 560, vPhase(s, 0.6, 2.6)); trSchaf(sx, 470, F.socke, 1.3, 1, s > 0.6 && s < 2.6); trName('Socke', sx, 397);
      if (s > 1.8) { trAugeRot(sx, 470, 1.3); text('😈', sx, 350, 36, '#fff', 'center', false); }
    } }, toene: [[0.1, () => DROHN(3.3)], [0.6, () => sound.trippel()], [2.0, () => HERZ()], [2.6, () => HERZ()]] },
    { szene: { dauer: 1.5, harterSchnitt: true, malen(s) {   // HAPS Nr. 1
      trRaum('#2a0404', '#000');
      if (s < 0.4) trSchaf(vMisch(-100, W / 2, vPhase(s, 0, 0.35)), 460, F.socke, 2.6, 1, true);
      else { vWolleHaufen(W / 2 + 60, 480, F.kruemel, 2.2); trSchaf(W / 2 - 160, 460, F.socke, 2.0, 1); trAugeRot(W / 2 - 160, 460, 2.0); }
      if (s > 0.35) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.35))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 200, 90, '#ff4d4d'); }
    } }, toene: [[0.35, () => { sound.haps(); BUMM(); }]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // ⚡ Die Fress-Pause ist im Nu vorbei!
      trRaum('#2a1040', '#0a0414');
      trSchaf(230, 430, F.socke, 2.4, 1); trAugeRot(230, 430, 2.4); funken(230, 420, 2);
      if (s > 1.6) text('😋', 330, 270, 50, '#fff', 'center', false);
      text('Fress-Pause', 640, 125, 30, '#ffffff');
      // Zwei Balken: ein normaler Wolf … und Socke!
      const balken = (y, name, k, farbe) => {
        text(name, 440, y - 22, 18, '#dddddd', 'left', false);
        ctx.fillStyle = 'rgba(255,255,255,0.15)'; rundesRechteck(440, y, 400, 34, 10); ctx.fill();
        ctx.fillStyle = farbe; rundesRechteck(440, y, Math.max(20, 400 * k), 34, 10); ctx.fill();
      };
      balken(210, '🐺 normaler Wolf', vPhase(s, 0.2, 12), '#888899');
      const k = vPhase(s, 0.2, 1.1); balken(310, '⚡ Socke', k, '#ffd23f');
      if (k >= 1) { const b = 0.5 + Math.sin(zeit * 14) * 0.5; text('BEREIT! ⚡', 640, 400, 46 + b * 6, '#ffd23f'); }
      if (s > 1.6) trailerTitel('Schon wieder Hunger …', 490, s - 1.6, 28, '#ff8a8a');
    } }, toene: [[0.2, () => ton(300, 0, 0.9, 'sawtooth', 0.06, 1200)], [1.1, () => { sound.zap(); sound.pling(); }], [1.7, () => sound.kichern()]] },
    { szene: trBanner('turbo', F.socke), toene: bannerMusik(0) },
    { szene: trDeineRolle('turbo', F.socke, 2.8), toene: rolleMusik(0, 'turbo') },

    // ---------- 4. HAPS Nr. 2 – mitten auf der Brücke! ----------
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {
      fluss(0.35); brueckeHinten();
      schilf(GX, GY + 10);
      const wx = vMisch(360, 470, vPhase(s, 0, 1.6)), haps = s > 2.1;
      if (!haps) { trSchaf(wx, BY - 14, F.wolke, 1.1, 1, s < 1.6); trName('Wolke', wx, BY - 75); }
      else vWolleHaufen(470, BY - 2, F.wolke, 1.3);
      if (s > 0.3 && s < 1.7) vBlase(wx, BY - 90, 'Lalala … 🎶', 14);
      const sx = s < 1.9 ? vMisch(1000, 690, vPhase(s, 0.4, 1.6)) : vMisch(690, 540, vPhase(s, 1.9, 2.1));
      trSchaf(sx, BY - 10, F.socke, 1.2, -1, s > 0.4 && s < 2.1); funken(sx, BY - 10, 1);
      if (s > 1.5) trAugeRot(sx, BY - 10, 1.2);
      brueckeVorne();
      if (s > 1.6 && s < 2.1) text('⚡ SCHON WIEDER?! ⚡', W / 2, 130, 34, '#ffd23f');
      if (haps) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 2.1))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 170, 80, '#ff4d4d'); }
    } }, toene: [[0.1, () => DROHN(2.0)], [0.4, () => sound.trippel()], [1.5, () => fressTon.knurren()], [2.1, () => { sound.haps(); BUMM(); }]] },
    { szene: { dauer: 1.8, harterSchnitt: true, malen(s) {   // 🚨 RIIIIING! Die Glocke im Schilf!
      const b = 0.5 + Math.sin(zeit * 14) * 0.5;
      trRaum(`rgb(${120 + b * 100},10,10)`, '#000');
      schilf(W / 2, 560, 1);
      vAlarmGlocke(W / 2, 360, 3.2, true);
      ctx.save(); ctx.translate(W / 2 + Math.sin(zeit * 50) * 4, 150); text('🚨 RIIIIIIING! 🚨', 0, 0, 64 * (1 + b * 0.06), '#ffffff'); ctx.restore();
    } }, toene: [[0, () => sound.alarm()], [0.05, () => BUMM()], [1.2, () => sound.alarm()]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // 🗺️ ALLE sehen, wo es war
      inselKarte();
      const [ax, ay] = kartenPunkt(1350, 680);
      for (let i = 0; i < 3; i++) { const w = (s * 1.2 + i / 3) % 1; ctx.strokeStyle = `rgba(255,40,40,${1 - w})`; ctx.lineWidth = 5; ellipse(ax, ay, 10 + w * 90, 10 + w * 90); ctx.stroke(); }
      text('🚨', ax, ay, 34 + Math.sin(zeit * 12) * 4, '#fff', 'center', false);
      // Die anderen Schafe auf der Karte – alle gucken hin
      [['Bolle', F.bolle, 2520, 430], ['Lotte', F.lotte, 1150, 1640], ['Flocke', F.flocke, 640, 1700]].forEach(([n, f, x, y], j) => {
        const [px, py] = kartenPunkt(x, y); ctx.fillStyle = f; ellipse(px, py, 11, 11); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ellipse(px, py, 11, 11); ctx.stroke();
        text(n, px, py - 22, 14, '#fff'); if (s > 0.6 + j * 0.25) text('👀', px + 26, py, 20, '#fff', 'center', false);
      });
      const k = huepfRein(vPhase(s, 0.1, 0.5)); ctx.save(); ctx.translate(W / 2, 90); ctx.scale(k, k);
      ctx.fillStyle = 'rgba(160,0,0,0.85)'; rundesRechteck(-300, -24, 600, 48, 12); ctx.fill(); text('🚨 ALARM an der BRÜCKE!', 0, 0, 30, '#fff'); ctx.restore();
    } }, toene: [[0.1, () => sound.alarm()], [0.6, () => sound.hmm()], [1.6, () => sound.alarm()]] },

    // ---------- 5. Bolle ist ganz weit weg … beim Leuchtturm ----------
    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {
      himmel(0.4); meer(300, 0.4);
      ctx.fillStyle = '#8a7a6a'; ctx.beginPath(); ctx.moveTo(0, 600); ctx.lineTo(0, 470); ctx.quadraticCurveTo(300, 420, 640, 460); ctx.lineTo(720, 600); ctx.fill();   // Felsen
      leuchtturm(170, 470, 1.25);
      trSchaf(430, 470, F.bolle, 1.5, -1); trName('Bolle', 430, 390);
      if (s > 0.2 && s < 1.4) vBlase(430, 375, 'Die Brücke?! Das ist sooo weit! 😮', 16);
      taste(800, 250, s, 1.4, 'Sprinten!', rollenFarbe('flitzer'));
      if (s > 2.0) { text('💨', 520, 470, 40, '#fff', 'center', false); }
    } }, toene: [[0.2, () => sound.hmm()], [1.9, () => sound.klack()], [2.0, () => sound.sprint()]] },
    { szene: trBanner('flitzer', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('flitzer', F.bolle, 2.8), toene: rolleMusik(0, 'flitzer') },

    // ---------- 6. WUUUSCH! Quer über die Insel ----------
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {
      himmel(0.45); meer(300, 0.45);
      ctx.fillStyle = mischFarbe(SAND, '#d8a070', 0.3); ctx.fillRect(0, 390, W, H - 390);
      // Alles saust vorbei
      const tempo = 1500;
      for (let i = 0; i < 6; i++) { const x = ((i * 330 - s * tempo) % (6 * 330) + 6 * 330) % (6 * 330) - 200; zeichnePalme({ x, y: 420, g: 1.1 }); }
      for (let i = 0; i < 4; i++) { const x = ((i * 520 + 200 - s * tempo * 1.6) % 2080 + 2080) % 2080 - 200; text(['🦀', '🐚', '⛱️', '🏰'][i], x, 560, 34, '#fff', 'center', false); }
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;   // Speed-Linien
      for (let i = 0; i < 18; i++) { const y = 110 + (i * 37) % 420, l = 80 + (i * 53) % 160, x = ((i * 271 - s * 2600) % (W + 300) + W + 300) % (W + 300) - 150; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); }
      // Bolle mit Nachbildern und Staub
      const bx = 480 + Math.sin(zeit * 3) * 20, by = 470 - Math.abs(Math.sin(zeit * 20)) * 8;
      staub(bx - 50, by + 20, 1.6);
      [0.15, 0.3].forEach((a, i) => { ctx.globalAlpha = a; trSchaf(bx - 110 + i * 50, by, F.bolle, 1.6, 1); }); ctx.globalAlpha = 1;
      flitzSchaf(bx, by, F.bolle, 1.6); trName('Bolle', bx, by - 85);
      ctx.save(); ctx.translate(W / 2 + Math.sin(zeit * 40) * 3, 150); ctx.rotate(-0.08); text('💨 WUUUSCH!', 0, 0, 64, '#ffffff'); ctx.restore();
    } }, toene: [[0, () => { sound.sprint(); rauschen(2.8, 3000, 800, 0.2); }], ...SCHNELL_MUSIK(0.1, 2.9)] },

    // ---------- 7. Gerade noch gesehen! ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      fluss(0.5); brueckeHinten();
      schilf(GX, GY + 10, s < 0.6 ? 1 : 0);
      vWolleHaufen(470, BY - 2, F.wolke, 1.3);
      // Socke rennt rechts in die Palmen
      const sx = vMisch(640, 1020, vPhase(s, 0, 2.6)); if (sx < 1000) { trSchaf(sx, BY + 20, F.socke, 1.2, 1, true); trAugeRot(sx, BY + 20, 1.2); }
      if (s > 0.2 && s < 2.2) text('Uh-oh … 😬', Math.min(sx, 860), BY - 60, 20, '#ffffff');
      // Bolle bremst mit einer Staubwolke
      const bx = vMisch(-80, 360, 1 - Math.pow(1 - vPhase(s, 0, 0.45), 3));
      if (s < 0.9) staub(bx - 30, BY + 30, 1.4, 1 - vPhase(s, 0.4, 0.9));
      if (s > 0.35 && s < 1.1) vRauchWolke(bx, BY + 20, vPhase(s, 0.35, 1.1), '240,220,170');
      trSchaf(bx, BY - 14, F.bolle, 1.2, 1); trName('Bolle', bx, BY - 80);
      brueckeVorne();
      if (s > 0.35 && s < 0.9) text('QUIIIETSCH!', bx, BY - 120, 26, '#ffd166');
      if (s > 1.4) { vBlase(bx + 10, BY - 100, 'HAB DICH GESEHEN, SOCKE! 😠', 18); }
    } }, toene: [[0.35, () => { sound.rutsch(); rauschen(0.5, 3000, 600, 0.25); }], [0.2, () => sound.trippel()], [1.4, () => BUMM()]] },

    // ---------- 8. Herden-Treffen ----------
    { szene: { dauer: 2.4, harterSchnitt: true, malen(s) {
      insel(0.55); trGlockenPfahl(W / 2, 520, true);
      [[F.lotte, 260], [F.bolle, 330], [F.flocke, 640], [F.socke, 710]].forEach(([f, x], j) => { const tx = x < W / 2 ? x : x; const vx = vMisch(x < W / 2 ? -60 - j * 60 : W + 60 + j * 60, tx, vPhase(s, 0, 0.9)); trSchaf(vx, 510, f, 1.1, x < W / 2 ? 1 : -1, s < 0.9); });
      titel('🔔 HERDEN-TREFFEN!', 160, s, 0.2, 56, '#ffd166');
    } }, toene: [[0.1, () => sound.glocke()], [0.2, () => BUMM()], [1.1, () => sound.glocke()]] },
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {   // Socke lügt – Lottes Glocke verrät den Ort
      trTreffenRaum();
      trKarte(70, 160, 'Lotte', F.lotte, { leuchten: s > 1.9 }); trKarte(270, 160, 'Bolle', F.bolle); trKarte(470, 160, 'Socke', F.socke, { leuchten: s < 1.9 }); trKarte(670, 160, 'Flocke', F.flocke);
      trKarte(270, 340, 'Krümel', F.kruemel, { tot: true }); trKarte(470, 340, 'Wolke', F.wolke, { tot: true });
      if (s > 0.3 && s < 1.9) vBlase(555, 160, 'Ich war am Bananenstand! 🍌😇', 16);
      if (s > 1.9) { vBlase(155, 160, 'Meine Alarm-Glocke hat an der BRÜCKE geschrillt! 🚨', 16); vAlarmGlocke(110, 200, 0.6, true); }
      if (s > 2.6) trailerTitel('Die Brücke ist GANZ weit weg vom Bananenstand! 🤔', 505, s - 2.6, 22, '#ffffff');
    } }, toene: [[0.3, () => sound.klack()], [1.9, () => sound.alarm()], [2.6, () => sound.hmm()]] },
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {   // Bolle war blitzschnell da – alle stimmen für Socke
      trTreffenRaum();
      const st = Math.floor(vPhase(s, 1.9, 3.0) * 4.99);
      trKarte(70, 160, 'Lotte', F.lotte); trKarte(270, 160, 'Bolle', F.bolle, { leuchten: s < 1.9 }); trKarte(470, 160, 'Socke', F.socke, { stimmen: st, rot: s > 3.1, leuchten: s > 1.9 }); trKarte(670, 160, 'Flocke', F.flocke);
      trKarte(270, 340, 'Krümel', F.kruemel, { tot: true }); trKarte(470, 340, 'Wolke', F.wolke, { tot: true });
      if (s < 1.9) vBlase(355, 160, 'Ich war in 2 Sekunden da 💨 – und hab SOCKE gesehen!', 16);
      if (s > 3.1) text('😬', 640, 230, 40, '#fff', 'center', false);
      if (s > 1.9) trailerTitel('Alle stimmen für SOCKE!', 505, s - 1.9, 26, '#ff8a8a');
    } }, toene: [[0.1, () => sound.sprint()], [2.0, () => sound.klack()], [2.3, () => sound.klack()], [2.6, () => sound.klack()], [2.9, () => sound.klack()], [3.1, () => BUMM()]] },

    // ---------- 9. Auf dem Floß hinaus aufs Meer ----------
    { szene: { dauer: 4.6, harterSchnitt: true, malen(s) {
      insel(0.75, false);
      zeichnePalme({ x: 60, y: 480, g: 1.5 });
      // Die Herde am Strand
      [[F.lotte, 150], [F.bolle, 230], [F.flocke, 310]].forEach(([f, x], j) => { trSchaf(x, 500 - (s < 1.0 ? Math.abs(Math.sin(zeit * 8 + j)) * 10 : 0), f, 1.1, 1); if (s > 3.0) text(['👋', '😤', '👋'][j], x, 440, 24, '#fff', 'center', false); });
      if (s > 0.1 && s < 1.0) text('HAU – RUCK!', 230, 400, 28, '#ffd166');
      // Das Floß segelt Richtung Sonnenuntergang
      const f = vPhase(s, 1.4, 4.5), w2 = Math.pow(f, 1.3);
      const fx = vMisch(600, 770, w2), fy = vMisch(500, 318, w2) + Math.sin(zeit * 2.5) * 3 * (1 - f), gr = vMisch(1.1, 0.2, w2);
      // Socke fliegt im Bogen aufs Floß
      let sx = fx - 15 * gr, sy = fy - 18 * gr, dreh = 0;
      if (s < 1.1) { const k = vPhase(s, 0.3, 1.1); sx = vMisch(300, fx - 15, k); sy = vMisch(480, fy - 18, k) - Math.sin(k * Math.PI) * 220; dreh = k * Math.PI * 2; }
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(dreh); trSchaf(0, 0, F.socke, 1.1 * (s < 1.1 ? 1 : gr / 1.1 * 1.1)); ctx.restore();
      zeichneFloss(fx, fy, gr);
      if (s > 1.1 && s < 1.6) text('PLUMPS!', fx, fy - 120, 28, '#fff');
      if (s > 1.6 && s < 2.9) { funken(sx, sy, gr); vBlase(sx, sy - 40 * gr, 'Turbo hilft auf dem Wasser nix! 😭', 15); }
      if (s > 3.0) blende('Socke war der TURBO-WOLF ⚡🐺', 120, s - 3.0, 32, '#ffffff');
    } }, toene: [[0.3, () => rauschen(0.8, 300, 2500, 0.25)], [1.1, () => { sound.plumps(); sound.welle(); }], [1.7, () => sound.zap()], [2.1, () => sound.wolf()], [3.0, () => BUMM()]] },
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // Die Schafe gewinnen!
      insel(0.9);
      zeichneFloss(770, 318, 0.18); text('⚡', 770, 290, 12, '#fff', 'center', false);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); }
      [[F.lotte, 290], [F.bolle, 450], [F.flocke, 610]].forEach(([f, x], j) => trSchaf(x, 490 - Math.abs(Math.sin(zeit * 7 + j)) * 30, f, 1.4, 1));
      vAlarmGlocke(330, 400 - Math.abs(Math.sin(zeit * 7)) * 30, 0.6);
      staub(420, 510, 0.7, 0.6);
      ctx.globalAlpha = 0.5; trSchaf(160, 400 + Math.sin(zeit * 3) * 10, F.kruemel, 1.1, 1, false, true); trSchaf(780, 410 + Math.sin(zeit * 3 + 1) * 10, F.wolke, 1.1, -1, false, true); ctx.globalAlpha = 1;
      titel('🐑 SCHAFE GEWINNEN! 🎉', 170, s, 0.1, 54, '#4ade80');
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05), ...INSEL_MUSIK(1.6, 1.8, 0.035)] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['turbo', 'flitzer', 'alarm'], () => { insel(0.95); zeichneFloss(770, 318, 0.18); }), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchInsel = { titel: '🎥 Schafsinsel: Alarm an der Brücke!', trailer: true, szenen, musik };
})();
