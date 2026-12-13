// 🎥 Match-Trailer: Tiefsee-Station – Totenträger, Beweiser, Hammerschwinger (Idee von Tobias)
// Mitspieler: 🧶 Socke (Totenträger-Wolf, lila) · 📦 Wolke (Beweiser, gelb) · 🔨 Bolle (Hammerschwinger, blau)
//             Lotte (pink) · Krümel (grün) · Flocke (orange)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };
  const name = trName, augeRot = trAugeRot, karte = trKarte;

  // ---------- 🌊 Mal-Helfer für die Tiefsee-Station ----------
  const qualle = (x, y, gr, f) => {   // 🪼 Leuchtende Qualle, die pulsiert
    const puls = 1 + Math.sin(zeit * 3 + x) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 50); g.addColorStop(0, `rgba(${f},0.35)`); g.addColorStop(1, `rgba(${f},0)`);
    ctx.fillStyle = g; ellipse(0, 0, 50, 50); ctx.fill();
    ctx.strokeStyle = `rgba(${f},0.75)`; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = -12; k <= 12; k += 6) { ctx.moveTo(k, 0); ctx.quadraticCurveTo(k + Math.sin(zeit * 3 + k) * 6, 18, k + Math.sin(zeit * 2 + k) * 3, 36); }
    ctx.stroke();
    ctx.fillStyle = `rgba(${f},0.8)`; ctx.beginPath(); ctx.ellipse(0, 0, 17 * puls, 14, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ellipse(-6, -7, 4, 3); ctx.fill();
    ctx.restore();
  };
  const blasen = (x, y, b, h, anzahl = 14, tempo = 0.25) => {   // 🫧 Aufsteigende Luftblasen
    ctx.strokeStyle = 'rgba(220,245,255,0.6)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < anzahl; i++) {
      const p = (zeit * tempo + i * 0.071) % 1, bx = x + (i * 131) % b + Math.sin(zeit * 2 + i) * 5, by = y + h - p * (h + 20);
      ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 4) * 1.5, 0, 7); ctx.stroke();
    }
  };
  const meer = (x, y, b, h, dunkel = 0) => {   // Das Meer hinter dem Glas: Lichtstrahlen, Seegras, Fische, Quallen, Blasen
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, b, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, mischFarbe('#1a78b8', '#05162e', dunkel)); g.addColorStop(1, mischFarbe('#06305a', '#010814', dunkel));
    ctx.fillStyle = g; ctx.fillRect(x, y, b, h);
    ctx.fillStyle = `rgba(190,235,255,${0.07 * (1 - dunkel)})`;   // Lichtstrahlen von oben
    for (let i = 0; i < 6; i++) { const lx = x + ((i * 190 + zeit * 12) % (b + 200)) - 100; ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx + 60, y); ctx.lineTo(lx + 160, y + h); ctx.lineTo(lx + 40, y + h); ctx.fill(); }
    ctx.fillStyle = mischFarbe('#0b2f4f', '#02101f', dunkel);   // Ferne Felsen
    for (let i = 0; i * 170 < b + 170; i++) { ellipse(x + i * 170, y + h + 10, 110 + (i % 3) * 30, 45 + (i % 2) * 25); ctx.fill(); }
    ctx.lineCap = 'round';   // Seegras wiegt hin und her
    for (let i = 0; i * 47 < b; i++) {
      const sx = x + 15 + i * 47 + (i * 29) % 20, hh = 40 + (i * 37) % 60;
      ctx.strokeStyle = i % 3 ? '#2f8f5a' : '#3fae6a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sx, y + h); ctx.quadraticCurveTo(sx + Math.sin(zeit * 1.5 + i) * 14, y + h - hh * 0.6, sx + Math.sin(zeit * 1.5 + i + 1) * 10, y + h - hh); ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {   // 🐟 Fische
      const r = i % 2 ? 1 : -1, sp = 30 + (i * 13) % 30, u = ((zeit * sp * r + i * 173) % (b + 80) + b + 80) % (b + 80) - 40;
      zeichneFischchen(x + u, y + 30 + (i * 53) % Math.max(40, h - 90) + Math.sin(zeit + i) * 6, r, FISCH_FARBEN[i % 5], 1.4 + (i % 3) * 0.3);
    }
    for (const [qx, qy, f] of [[0.18, 0.35, '255,130,220'], [0.78, 0.28, '140,200,255'], [0.52, 0.55, '255,130,220']]) qualle(x + qx * b, y + qy * h + Math.sin(zeit * 1.3 + qx * 9) * 12, 0.9, f);
    blasen(x, y, b, h);
    ctx.restore();
  };
  // Die Station von innen: großes Panorama-Fenster, Rohre, Metallboden. o = { dunkel, schild, alarm }
  const station = (o = {}) => {
    const d = o.dunkel || 0;
    ctx.fillStyle = '#2d3e4f'; ctx.fillRect(0, 0, W, H);
    meer(0, 60, W, 290, d);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';   // Glanz auf dem Glas
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(40 + i * 240, 340); ctx.lineTo(110 + i * 240, 60); ctx.lineTo(140 + i * 240, 60); ctx.lineTo(70 + i * 240, 340); ctx.fill(); }
    ctx.fillStyle = '#2d3e4f';   // Streben vom Fenster
    for (const sx of [0, 240, 480, 720, 960]) ctx.fillRect(sx - 9, 60, 18, 290);
    ctx.fillRect(0, 340, W, 14);
    ctx.fillStyle = '#6f93aa'; for (const sx of [240, 480, 720]) for (let ry = 90; ry < 340; ry += 50) { ellipse(sx, ry, 3, 3); ctx.fill(); }
    ctx.fillStyle = '#34495d'; ctx.fillRect(0, 354, W, 40);   // Wand mit Rohr
    ctx.fillStyle = '#6f93aa'; ctx.fillRect(0, 366, W, 10);
    ctx.fillStyle = '#4f6b80'; for (let px = 60; px < W; px += 120) ctx.fillRect(px, 362, 14, 18);
    const fg = ctx.createLinearGradient(0, 394, 0, H);   // Metallboden
    fg.addColorStop(0, '#5a7488'); fg.addColorStop(1, '#3a5263');
    ctx.fillStyle = fg; ctx.fillRect(0, 394, W, H - 394);
    ctx.strokeStyle = 'rgba(30,50,65,0.5)'; ctx.lineWidth = 2; ctx.beginPath();
    for (const ly of [420, 455, 500, 552]) { ctx.moveTo(0, ly); ctx.lineTo(W, ly); }
    for (let i = -8; i <= 8; i++) { ctx.moveTo(W / 2 + i * 60, 394); ctx.lineTo(W / 2 + i * 170, H); }
    ctx.stroke();
    if (o.schild) {   // Schild mit dem Raum-Namen
      const sx = o.schildX || W / 2;
      ctx.font = 'bold 16px system-ui, sans-serif'; const b = ctx.measureText(o.schild).width + 40;
      ctx.fillStyle = '#1a2633'; rundesRechteck(sx - b / 2, 358, b, 30, 8); ctx.fill();
      ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 2; rundesRechteck(sx - b / 2, 358, b, 30, 8); ctx.stroke();
      text(o.schild, sx, 373, 16, '#7df9ff', 'center', false);
    }
    if (d) { ctx.fillStyle = `rgba(0,10,30,${d * 0.55})`; ctx.fillRect(0, 0, W, H); }
    if (o.alarm) { ctx.fillStyle = `rgba(255,40,40,${0.12 + Math.sin(zeit * 8) * 0.1})`; ctx.fillRect(0, 0, W, H); }
  };
  const schiffsGlocke = (x, y, schwing) => {   // 🔔 Glocke an einem Metall-Mast
    ctx.fillStyle = '#4f6b80'; ellipse(x, y, 34, 9); ctx.fill();
    ctx.fillStyle = '#9aa4b5'; ctx.fillRect(x - 6, y - 150, 12, 150); ctx.fillRect(x - 40, y - 150, 80, 10);
    ctx.fillStyle = '#6f93aa'; ellipse(x - 40, y - 145, 6, 6); ctx.fill(); ellipse(x + 40, y - 145, 6, 6); ctx.fill();
    vAlarmGlocke(x, y - 112, 1.6, schwing);
  };
  const turbine = (x, y, dreh) => {   // ⚡ Die Turbine (Aufgabe „Turbine ankurbeln“)
    ctx.fillStyle = '#3a5263'; ctx.fillRect(x - 60, y + 50, 120, 50);
    ctx.fillStyle = '#6f93aa'; ellipse(x, y, 82, 82); ctx.fill();
    ctx.fillStyle = '#1a2633'; ellipse(x, y, 68, 68); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(dreh); ctx.fillStyle = '#c9d6e3';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -32, 13, 30, 0.35, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#ffd166'; ellipse(x, y, 12, 12); ctx.fill();
    ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 82, y); ctx.lineTo(x + 112, y); ctx.lineTo(x + 112 + Math.cos(dreh) * 22, y + Math.sin(dreh) * 22); ctx.stroke();   // Kurbel
    text('⚡', x, y - 105, 30, '#ffd166', 'center', false);
  };
  const laborTisch = (x, y) => {   // 🧪 Labortisch mit blubbernden Proben
    ctx.fillStyle = '#9aa4b5'; ctx.fillRect(x - 95, y - 62, 190, 12);
    ctx.fillStyle = '#6f93aa'; ctx.fillRect(x - 85, y - 50, 10, 60); ctx.fillRect(x + 75, y - 50, 10, 60);
    ['#ff6b9d', '#4ade80', '#6fe3ff', '#ffd166'].forEach((f, i) => {
      const gx = x - 60 + i * 40;
      ctx.fillStyle = 'rgba(220,245,255,0.35)'; rundesRechteck(gx - 9, y - 112, 18, 50, 8); ctx.fill();
      ctx.fillStyle = f; rundesRechteck(gx - 7, y - 90, 14, 26, 6); ctx.fill();
      const p = (zeit * 1.5 + i * 0.3) % 1; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(gx, y - 70 - p * 30, 2, 2); ctx.fill();
    });
  };
  const muscheln = () => {   // 🐚 Muschelbank: Muscheln und Perlen auf dem Boden
    for (const [mx, my, f] of [[110, 520, '#f4c6d8'], [200, 470, '#ffe0b3'], [430, 525, '#f4c6d8'], [880, 470, '#ffe0b3'], [700, 530, '#e8d0ff']]) {
      ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(mx, my); ctx.arc(mx, my, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(120,70,90,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let k = 0; k < 5; k++) { const a = Math.PI * (1.15 + k * 0.17); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * 19, my + Math.sin(a) * 19); }
      ctx.stroke();
      ctx.fillStyle = '#fffaf0'; ellipse(mx + 14, my + 4, 4, 4); ctx.fill();
    }
  };
  const kiste = (x, y, g) => zeichneRequisit({ art: 'schatzkiste', x, y, g });
  const helm = (x, y, g) => zeichneRequisit({ art: 'taucherhelm', x, y, g });
  const roehre = versatz => {   // Eine Glasröhre mitten im Meer (die Kamera fährt mit)
    meer(0, 0, W, H, 0.1);
    ctx.fillStyle = 'rgba(190,235,255,0.10)'; ctx.fillRect(0, 230, W, 310);
    ctx.strokeStyle = 'rgba(230,250,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 230); ctx.lineTo(W, 230); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(0, 244, W, 10);
    ctx.fillStyle = '#4f6b80'; ctx.fillRect(0, 495, W, 50);   // Laufsteg
    ctx.strokeStyle = '#3a5263'; ctx.lineWidth = 2; ctx.beginPath();
    for (let gx = -(versatz % 30); gx < W; gx += 30) { ctx.moveTo(gx, 497); ctx.lineTo(gx, 545); }
    ctx.stroke();
    for (let i = 0; i < 7; i++) {   // Metall-Ringe der Röhre
      const rx = ((i * 200 - versatz) % 1400 + 1400) % 1400 - 120;
      ctx.fillStyle = '#2d3e4f'; ctx.fillRect(rx - 9, 224, 18, 320);
      ctx.fillStyle = '#6f93aa'; for (let ry = 250; ry < 500; ry += 60) { ellipse(rx, ry, 3, 3); ctx.fill(); }
    }
  };
  const geist = (x, y, gr, paket = true) => {   // 👻 Wolke als Geist (mit leuchtendem Schein)
    const g = ctx.createRadialGradient(x, y, 10, x, y, 120 * gr); g.addColorStop(0, 'rgba(255,240,150,0.45)'); g.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = g; ellipse(x, y, 120 * gr, 120 * gr); ctx.fill();
    ctx.globalAlpha = 0.75; trSchaf(x, y, F.wolke, gr, 1, false, true); ctx.globalAlpha = 1;
    if (paket) text('📦', x + 6 * gr, y - 50 * gr, 22 * gr, '#fff', 'center', false);
  };
  const wolleTragen = (x, y, gr, laeuft) => {   // 🧶 Gelbe Wolle auf Sockes Rücken – wackelt ordentlich!
    ctx.save(); ctx.translate(x - 4 * gr, y - 34 * gr + (laeuft ? Math.sin(zeit * 10) * 3 * gr : 0)); ctx.rotate(laeuft ? Math.sin(zeit * 7) * 0.12 : 0);
    vWolleHaufen(0, 0, F.wolke, gr * 0.85); ctx.restore();
  };
  const pfote = (x, y, gr, a) => {   // 🐾 Leuchtende Pfotenspur
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 30 * gr); g.addColorStop(0, 'rgba(255,209,102,0.8)'); g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g; ellipse(x, y, 30 * gr, 20 * gr); ctx.fill();
    text('🐾', x, y, 30 * gr, '#fff', 'center', false); ctx.restore();
  };
  const taste = (x, y, k, buchstabe, wort, farbe) => {   // Eine Taste drückt sich rein
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#eeeeee'; rundesRechteck(-34, -34, 68, 68, 12); ctx.fill();
    ctx.fillStyle = '#bbbbbb'; ctx.fillRect(-34, 24, 68, 10);
    text(buchstabe, 0, -2, 40, '#1b1f3a', 'center', false);
    ctx.restore();
    if (k > 0.9) text(wort, x, y + 62, 22, farbe);
  };
  const treffenRaum = () => {   // Herden-Treffen in der Station
    trRaum('#0b2f55', '#031226');
    blasen(0, 60, W, 480, 18, 0.15);
    text('Wer ist der Wolf?', W / 2, 92, 26, '#7df9ff');
  };
  // Die Karten beim Treffen: oben Lotte, Krümel, Flocke – unten Bolle, Socke, Wolke (gefressen)
  const KX = [100, 395, 690], KY = [160, 330];
  const karten = (o = {}) => {
    karte(KX[0], KY[0], 'Lotte', F.lotte); karte(KX[1], KY[0], 'Krümel', F.kruemel); karte(KX[2], KY[0], 'Flocke', F.flocke);
    karte(KX[0], KY[1], 'Bolle', F.bolle, { stimmen: o.bolleSt || 0, leuchten: (o.bolleSt || 0) > 0 && !o.socke });
    if (!o.sockeWeg) {
      const zitter = o.sockeZittert ? Math.sin(zeit * 50) * 4 : 0;
      karte(KX[1] + zitter, KY[1], 'Socke', F.socke, o.socke || {});
    }
    karte(KX[2], KY[1], 'Wolke', F.wolke, { tot: true });
  };
  const MEER_MUSIK = (t0, dauer, laut = 0.04) => {   // 🎵 Blubbernde Unterwasser-Melodie
    const m = [], noten = [262, 392, 330, 494, 440, 330, 392, 294];
    for (let t = t0; t < t0 + dauer - 0.2; t += 0.32) {
      const i = Math.round((t - t0) / 0.32);
      m.push([t, () => { ton(noten[i % 8], 0, 0.28, 'sine', laut * 1.4); if (i % 2 === 0) ton(noten[i % 8] / 2, 0, 0.3, 'triangle', laut); if (i % 4 === 3) sound.blubb(); }]);
    }
    return m;
  };
  const SCHRITTE = (t0, anzahl, abstand) => Array.from({ length: anzahl }, (_, i) => [t0 + i * abstand, () => ton(90, 0, 0.18, 'sine', 0.18, 60)]);

  const teile = [
    // ---------- 1. Das Match beginnt in der Tiefsee-Station ----------
    { szene: { dauer: 3.2, malen(s) {
      station({ schild: '🔔 Große Halle', schildX: 200 });
      helm(880, 528, 1.6); helm(70, 470, 1.2);
      schiffsGlocke(W / 2, 510, s < 1.4);
      [['Lotte', F.lotte, 150], ['Flocke', F.flocke, 260], ['Bolle', F.bolle, 370], ['Wolke', F.wolke, 590], ['Krümel', F.kruemel, 700], ['Socke', F.socke, 810]].forEach(([n, f, x], j) => {
        const y = 480 + (j % 2) * 22 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.1, x < W / 2 ? 1 : -1); name(n, x, y - 52);
      });
      if (s > 0.6) { const k = huepfRein(vPhase(s, 0.6, 1.0)); ctx.save(); ctx.translate(W / 2, 140); ctx.scale(k, k); text('🌊 NEUES SPIEL! 🌊', 0, 0, 50, '#ffd166'); ctx.restore(); }
      if (s > 1.2) { ctx.globalAlpha = vPhase(s, 1.2, 1.6); text('Karte: Tiefsee-Station', W / 2, 200, 22, '#bfe8ff'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, () => sound.glocke()], [0.2, () => sound.blase()], ...MEER_MUSIK(0.6, 2.6)] },
    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {   // Pssst … in der dunklen Tiefe
      trRaum('#020b1f', '#000000');
      blasen(0, 60, W, 480, 10, 0.12);
      qualle(120, 160 + Math.sin(zeit) * 10, 0.8, '140,200,255'); qualle(840, 200 + Math.sin(zeit + 2) * 10, 0.7, '255,130,220');
      trailerTitel('Pssst … ganz tief unten im Meer …', 140, s, 28, '#9cc8e8');
      if (s > 0.8) trailerTitel('… ist einer von euch ein WOLF 🐺', 200, s - 0.8, 32, '#ff6b6b');
      [F.lotte, F.flocke, F.bolle, F.wolke, F.kruemel, F.socke].forEach((f, i) => {
        const x = 150 + i * 132; trSchaf(x, 450, '#15151c', 1.2);
        if (i === 5 && s > 1.7) augeRot(x, 450, 1.2);
      });
    } }, toene: [[0.1, () => DROHN(2.7)], [0.3, () => sound.blubb()], [1.1, () => sound.blubb()], [1.7, () => fressTon.knurren()]] },

    // ---------- 2. Aufgaben: Bolle kurbelt – Wolke forscht – und Socke schleicht ----------
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {
      station({ schild: '⚡ Turbine', schildX: 340 });
      // Rechts das Labor (eigenes Schild)
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = '#1a2633'; rundesRechteck(615, 358, 210, 30, 8); ctx.fill(); ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 2; rundesRechteck(615, 358, 210, 30, 8); ctx.stroke();
      text('🧪 Forschungslabor', 720, 373, 16, '#7df9ff', 'center', false);
      // In der Mitte: eine Glasröhre als Wand – mit Fischen drin
      const wg = ctx.createLinearGradient(0, 60, 0, H); wg.addColorStop(0, '#1d6fa5'); wg.addColorStop(1, '#0d3e66');
      ctx.fillStyle = '#2d3e4f'; ctx.fillRect(456, 60, 48, H); ctx.fillStyle = wg; ctx.fillRect(462, 60, 36, H);
      ctx.save(); ctx.beginPath(); ctx.rect(462, 60, 36, H); ctx.clip();
      for (let i = 0; i < 3; i++) zeichneFischchen(480 + Math.sin(zeit + i) * 6, ((zeit * 40 + i * 170) % 520) + 60, 1, FISCH_FARBEN[i], 1.1);
      blasen(462, 60, 36, 480, 6, 0.3); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(466, 60, 5, H);
      // Links: Bolle kurbelt die Turbine an
      const fertig = s > 2.2;
      turbine(170, 330, zeit * (fertig ? 9 : 2 + s * 2));
      trSchaf(350, 485, F.bolle, 1.2, -1); name('Bolle', 350, 428);
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; rundesRechteck(250, 92, 200, 22, 8); ctx.fill();
      ctx.fillStyle = '#4ade80'; rundesRechteck(253, 95, 194 * vPhase(s, 0.2, 2.2), 16, 6); ctx.fill();
      text(fertig ? '✅ Geschafft!' : 'Turbine ankurbeln', 350, 103, 12, '#fff', 'center', false);
      if (s > 2.4) { const k = huepfRein(vPhase(s, 2.4, 2.8)); ctx.save(); ctx.translate(410, 318 - Math.sin(zeit * 4) * 4); ctx.scale(k, k); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 20; text('🔨❓', 0, 0, 30, '#fff', 'center', false); ctx.restore(); }
      // Rechts: Wolke merkt sich Proben – und Socke schleicht von hinten ran
      laborTisch(590, 520);
      trSchaf(700, 485, F.wolke, 1.2, -1); name('Wolke', 700, 428);
      if (s > 0.4 && s < 2.4) vBlase(700, 350, 'Rot … grün … blau … 🧪', 14);
      const sx = vMisch(1010, 860, vPhase(s, 2.2, 3.4));
      trSchaf(sx, 470, F.socke, 1.2, -1, s > 2.2 && s < 3.4);
      if (s > 3.3) { augeRot(sx, 470, 1.2); text('😈', sx, 395, 30, '#fff', 'center', false); }
    } }, toene: [...MEER_MUSIK(0.1, 2.2, 0.035), ...[0.4, 0.9, 1.4, 1.9].map(z => [z, () => sound.klack()]), [2.2, () => sound.geschafft()], [2.4, () => sound.pling()], [2.5, () => DROHN(1.5)], [3.3, () => HERZ()]] },
    { szene: { dauer: 1.4, harterSchnitt: true, malen(s) {   // HAPS!
      trRaum('#2a0414', '#000');
      if (s < 0.4) { trSchaf(640 + Math.sin(zeit * 45) * 3, 460, F.wolke, 2.4, -1); text('😱', 640, 290, 50, '#fff', 'center', false); }
      else vWolleHaufen(640, 480, F.wolke, 2.4);
      trSchaf(vMisch(-120, 420, vPhase(s, 0, 0.4)), 460, F.socke, 2.6, 1, s < 0.4);
      if (s > 0.4) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.4))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 200, 90, '#ff4d4d'); }
    } }, toene: [[0.4, () => { sound.haps(); BUMM(); }]] },

    // ---------- 3. Der Totenträger räumt auf ----------
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {
      station({ schild: '🧪 Forschungslabor', dunkel: 0.2 });
      laborTisch(250, 520);
      const auf = s > 1.6;
      if (!auf) vWolleHaufen(520, 500, F.wolke, 1.6);
      const r = s < 0.5 ? -1 : s < 0.9 ? 1 : -1;   // Guckt sich um …
      trSchaf(660, 485, F.socke, 1.5, r); name('Socke', 660, 412);
      if (s > 0.2 && s < 1.0) text('👀', 660, 360, 30, '#fff', 'center', false);
      if (auf) wolleTragen(660, 485, 1.5, false);
      if (s > 0.9) augeRot(660, 485, 1.5);
      if (s > 1.0) taste(820, 210, huepfRein(vPhase(s, 1.0, 1.3)) * (s > 1.5 && s < 1.7 ? 0.9 : 1), 'Q', '🧶 Tragen!', '#d9c2ff');
      if (s > 1.6 && s < 2.1) { const k = vPhase(s, 1.6, 2.1); ctx.strokeStyle = `rgba(255,240,180,${1 - k})`; ctx.lineWidth = 5; ellipse(600, 470, 40 + k * 90, 20 + k * 40); ctx.stroke(); text('✨', 560 + k * 60, 430 - k * 40, 26, '#fff', 'center', false); }
      if (s > 2.0) vBlase(660, 385, 'Hehe … die nehm ich mit! 😈', 15);
    } }, toene: [[0.1, () => DROHN(3.1)], [1.0, () => sound.pling()], [1.6, () => { sound.plopp(); sound.wolle(); }], [2.0, () => fressTon.knurren()]] },
    { szene: trBanner('traeger', F.socke), toene: bannerMusik(0) },
    { szene: trDeineRolle('traeger', F.socke, 2.6), toene: rolleMusik(0, 'traeger') },
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // Mit der Wolle durch die Glasröhre – laaangsam
      roehre(s * 60);
      const x = 140 + s * 110;
      trSchaf(x, 470, F.socke, 1.5, 1, true); wolleTragen(x, 470, 1.5, true); name('Socke', x, 395);
      if (s > 1.0) text('💦', x - 40, 410 + ((s * 2) % 1) * 20, 22, '#fff', 'center', false);
      const kx = vMisch(-60, 1000, vPhase(s, 0.6, 3.4));   // 🦀 Eine Krabbe überholt Socke!
      text('🦀', kx, 505 + Math.abs(Math.sin(zeit * 14)) * -4, 32, '#fff', 'center', false);
      if (s > 1.4 && s < 3.4) vBlase(kx, 470, 'Zu langsam! 😜', 14);
      if (s > 0.4) vBlase(x + 10, 360, 'Uff … Wolle ist SCHWER! 😩', 15);
    } }, toene: [...SCHRITTE(0.1, 6, 0.55), ...melodie(0.2, [196, 0, 208, 0, 196, 0, 185, 0], 0.4, 'triangle', 0.045), [1.4, () => sound.kichern()]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Versteckt hinter der Schatzkiste
      station({ schild: '🐚 Muschelbank', schildX: 230, dunkel: 0.15 });
      muscheln();
      const abgelegt = s > 1.3;
      if (abgelegt) vWolleHaufen(635, 478, F.wolke, 1.5);
      kiste(560, 520, 3.0);
      const x = s < 1.3 ? vMisch(1000, 690, vPhase(s, 0, 1.2)) : vMisch(690, 900, vPhase(s, 1.8, 3.0));
      trSchaf(x, 485, F.socke, 1.5, s < 1.3 ? -1 : 1, s < 1.2 || s > 1.8);
      if (!abgelegt) wolleTragen(x, 485, 1.5, true);
      if (s > 1.3 && s < 1.6) taste(780, 200, huepfRein(vPhase(s, 1.3, 1.45)), 'Q', '', '#fff');
      if (s > 1.6) { augeRot(x, 485, 1.5); vBlase(x, 410, 'Hier findet sie KEINER! 😈', 15); }
    } }, toene: [...SCHRITTE(0.1, 3, 0.4), [1.3, () => sound.plopp()], [1.8, () => sound.kichern()], [2.2, () => sound.pfeifen()]] },

    // ---------- 4. Der Beweiser gibt nicht auf ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // Wolkes Geist steigt auf … und fliegt durch die Glaswand
      station({ schild: '🧪 Forschungslabor', dunkel: 0.45 });
      laborTisch(250, 520);
      const gx = s < 2.0 ? 480 : vMisch(480, 1100, vPhase(s, 2.0, 3.2)), gy = 470 - Math.min(1, s / 1.2) * 140 + Math.sin(zeit * 2) * 8;
      if (s > 2.0) { ctx.strokeStyle = 'rgba(255,240,180,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(gx - 70 - i * 20, gy - 30 + i * 12); ctx.lineTo(gx - 200 - i * 20, gy - 30 + i * 12); ctx.stroke(); } }
      geist(gx, gy, 1.6);
      // Eine Glaswand-Röhre, durch die der Geist einfach durchfliegt
      ctx.fillStyle = 'rgba(29,111,165,0.55)'; ctx.fillRect(760, 60, 60, H); ctx.strokeStyle = 'rgba(230,250,255,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(760, 60, 60, H);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(766, 60, 6, H);
      if (s > 0.6 && s < 2.0) vBlase(gx, gy - 90, 'HE! Wo ist meine WOLLE?! 😤', 16);
      if (s > 2.2) text('👻 Geister fliegen durch Wände!', W / 2, 120, 26, '#fff3b0');
    } }, toene: [[0.1, () => sound.huuu()], [0.6, () => sound.hmm()], [2.0, WUSCH], [2.3, () => sound.blubb()]] },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // 📦 Ein heimlicher Beweis für Bolle
      station({ schild: '⚡ Turbine' });
      turbine(220, 330, zeit * 6);
      trSchaf(560, 485, F.bolle, 1.4, -1); name('Bolle', 560, 418);
      const gx = vMisch(1050, 760, vPhase(s, 0, 0.8)), gy = 300 + Math.sin(zeit * 2) * 8;
      geist(gx, gy, 1.2, s < 1.6);
      if (s > 0.8 && s < 1.7) {   // Welcher Beweis? 🧶 🪶 🐾 – die Pfote!
        [['🧶', -70], ['🪶', 0], ['🐾', 70]].forEach(([e, dx], i) => {
          const an = i === 2 && s > 1.2;
          ctx.fillStyle = an ? 'rgba(255,209,102,0.9)' : 'rgba(0,0,0,0.55)'; ellipse(gx + dx, gy - 115, 28, 28); ctx.fill();
          text(e, gx + dx, gy - 115, 28, '#fff', 'center', false);
        });
      }
      if (s > 1.6) {   // Das Päckchen fliegt zu Bolle
        const k = vPhase(s, 1.6, 2.2);
        text('📦', vMisch(gx, 560, k), vMisch(gy - 60, 400, k) - Math.sin(k * Math.PI) * 60, 34, '#fff', 'center', false);
      }
      if (s > 1.7) text('📦 Heimlich verschickt! 🤫', W / 2, 120, 28, '#ffe9a0');
      if (s > 2.3) vBlase(560, 418, 'Hä? Ein Päckchen? 📦', 15);
    } }, toene: [[0.1, () => sound.huuu()], [0.8, () => sound.klack()], [1.2, () => sound.pling()], [1.6, () => sound.beweis()], [2.3, () => sound.hmm()]] },
    { szene: trBanner('beweiser', F.wolke), toene: bannerMusik(0) },
    { szene: trDeineRolle('beweiser', F.wolke, 2.6), toene: rolleMusik(0, 'beweiser') },

    // ---------- 5. Die Pfotenspur führt zum Wolf ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      station({ schild: '🐚 Muschelbank', schildX: 120, dunkel: 0.15 });
      muscheln();
      vWolleHaufen(635, 478, F.wolke, 1.5); kiste(560, 520, 3.0);
      // Die Spur geht vom linken Rand bis zu Socke
      const bx = vMisch(-80, 330, vPhase(s, 0, 2.0));
      trSchaf(bx, 480, F.bolle, 1.4, 1, s < 2.0); name('Bolle', bx, 412);
      trSchaf(820, 470, F.socke, 1.4, -1); name('Socke', 820, 402);
      for (let i = 0; i < 9; i++) { const px = 60 + i * 85, a = begrenzt((s - i * 0.18) / 0.3, 0, 1); if (a > 0) pfote(px, 522 - (i % 2) * 16, 1, a * (0.8 + Math.sin(zeit * 6 + i) * 0.2)); }
      if (s > 0.7 && s < 2.4) vBlase(820, 388, 'Ich sammle nur Perlen! 😇', 15);
      if (s > 2.4) { text('❗', 600, 380, 44, '#ffd166', 'center', false); vBlase(bx + 60, 395, 'Das ist WOLKES Wolle!! 😱', 16); }
      if (s > 3.0) augeRot(820, 470, 1.4);
      if (s > 0.2 && s < 2.4) text('🐾 Die Spur führt zum WOLF!', W / 2, 120, 26, '#ffd166');
    } }, toene: [...[0.2, 0.6, 1.0, 1.4].map(z => [z, () => sound.trippel()]), [0.7, () => sound.pfeifen()], [2.4, () => { BUMM(); sound.angst(); }], [3.0, () => fressTon.knurren()]] },
    { szene: { dauer: 2.0, harterSchnitt: true, malen(s) {   // 🔔 Treffen!
      station({ schild: '🔔 Große Halle', schildX: 200, alarm: true });
      schiffsGlocke(W / 2, 510, true);
      trSchaf(W / 2 - 130, 490, F.bolle, 1.3, 1);
      const k = huepfRein(vPhase(s, 0.15, 0.5)); ctx.save(); ctx.translate(W / 2, 160); ctx.scale(k, k); text('🔔 HERDEN-TREFFEN!', 0, 0, 56, '#ffd166'); ctx.restore();
    } }, toene: [[0.05, () => sound.glocke()], [0.15, () => BUMM()], [1.0, () => sound.glocke()]] },
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {   // Socke lenkt ab – alle verdächtigen Bolle!
      treffenRaum();
      const st = Math.floor(vPhase(s, 1.6, 3.2) * 3.99);
      karten({ bolleSt: st });
      if (s > 0.3) vBlase(KX[1] + 85, KY[1], 'BOLLE war bei der Wolle! 😠', 15);
      if (s > 1.6) vBlase(KX[1] + 85, KY[0], 'Stimmt, ich hab ihn gesehen! 🤔', 15);
      if (s > 3.2) text('😰', KX[0] + 140, KY[1] + 80, 36, '#fff', 'center', false);
    } }, toene: [[0.3, () => sound.klack()], [1.6, () => sound.klack()], [2.1, () => sound.klack()], [2.6, () => sound.klack()], [3.2, () => HERZ()], [3.6, () => HERZ()]] },
    { szene: { dauer: 2.4, harterSchnitt: true, malen(s) {   // Bolle zieht den HAMMER!
      trRaum('#0b2f55', '#020a18');
      const g = ctx.createRadialGradient(W / 2, 330, 10, W / 2, 330, 300); g.addColorStop(0, 'rgba(255,190,90,0.35)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      trSchaf(W / 2 - 90, 470, F.bolle, 2.2, 1);
      const k = vPhase(s, 0.3, 1.0);
      ctx.save(); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 25 * k; zeichneHammerDing(W / 2 + 70, 560 - k * 60, -0.25 + Math.sin(zeit * 3) * 0.05, 1.3); ctx.restore();
      vBlase(W / 2 - 90, 380, 'WARTET! Ich hab den HAMMER! 🔨', 18);
    } }, toene: [[0.1, () => sound.trommel()], [0.9, () => sound.hammer()], [1.0, () => BUMM()]] },
    { szene: trBanner('hammer', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('hammer', F.bolle, 2.6), toene: rolleMusik(0, 'hammer') },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // BONK!
      treffenRaum();
      const treffer = s > 0.9;
      karten({ bolleSt: 3, socke: { rot: treffer, leuchten: !treffer }, sockeZittert: !treffer && s > 0.2 });
      const w = s < 0.6 ? -1.5 + Math.sin(zeit * 20) * 0.05 : -1.5 + Math.min(1, (s - 0.6) / 0.25) * 2.7;
      zeichneHammerDing(KX[1] - 40, KY[1] + 140, w, 1.0);
      if (!treffer) text('😨', KX[1] + 140, KY[1] + 80, 34, '#fff', 'center', false);
      if (treffer) {
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 0.8 - (s - 0.9) * 3)})`; ctx.fillRect(0, 0, W, H);
        const k = 1 + Math.max(0, 0.3 - (s - 0.9)) * 3;
        ctx.save(); ctx.translate(W / 2, 290); ctx.rotate(-0.08); ctx.scale(k, k); text('BONK!', 0, 0, 80, '#ffd166'); ctx.restore();
        text('🐺', KX[1] + 140, KY[1] + 75, 40, '#fff', 'center', false);
      }
      if (s > 1.7) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; rundesRechteck(W / 2 - 230, 468, 460, 50, 14); ctx.fill(); text('🐺 Socke ist ein WOLF – RAUS!', W / 2, 493, 24, '#4ade80', 'center', false); }
    } }, toene: [[0.2, () => sound.trommel()], [0.9, BONK], [1.0, () => sound.bonk()], [1.3, () => fressTon.knurren()], [1.7, () => sound.fanfare()]] },

    // ---------- 6. Rauswurf: ab in die Blase! ----------
    { szene: { dauer: 5.0, harterSchnitt: true, malen(s) {
      if (s < 1.8) {   // Teil 1: Die Blasen-Schleuse füllt sich mit Wasser
        station({ schild: '🫧 Blasen-Schleuse', schildX: 230 });
        const RX = 560, RB = 200, wasser = vPhase(s, 0.6, 1.6), wy = 540 - wasser * 480;
        ctx.fillStyle = '#1a2633'; ctx.fillRect(RX - 10, 60, RB + 20, 480);
        ctx.fillStyle = '#16384f'; ctx.fillRect(RX, 60, RB, 480);
        const wg = ctx.createLinearGradient(0, wy, 0, 540); wg.addColorStop(0, '#3ba3ff'); wg.addColorStop(1, '#0d3e66');
        ctx.fillStyle = wg; ctx.fillRect(RX, wy, RB, 540 - wy);
        if (wasser > 0) blasen(RX, wy, RB, 540 - wy, 10, 0.9);
        trSchaf(660 + Math.sin(zeit * 40) * 2, 490 - Math.max(0, s - 1.3) * 300, F.socke, 1.4, -1);
        ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(RX + 14, 60, 10, 480);
        ctx.strokeStyle = 'rgba(230,250,255,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(RX, 60, RB, 480);
        [F.lotte, F.bolle, F.kruemel, F.flocke].forEach((f, j) => trSchaf(90 + j * 105, 490 + (j % 2) * 14, f, 1.0, 1));
        zeichneHammerDing(255, 520, 0.4, 0.5);
        if (s < 1.1) vBlase(660, 425, 'Nicht die Blase! 😭', 15);
        return;
      }
      // Teil 2: Draußen im Meer – die Blase schwebt nach oben
      const k = s - 1.8, OBEN = 110;
      meer(0, OBEN, W, H - OBEN, 0);
      ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W, OBEN);
      ctx.fillStyle = '#ffe680'; ellipse(820, 85, 22, 22); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x <= W; x += 10) ctx.lineTo(x, OBEN + Math.sin(x / 40 + zeit * 2) * 4);
      ctx.stroke();
      const wx = 1150 - k * 260;   // 🐋 Ein Wal schwimmt vorbei
      ctx.fillStyle = 'rgba(10,40,70,0.75)'; ellipse(wx, 430, 170, 60); ctx.fill();
      ctx.beginPath(); ctx.moveTo(wx + 150, 430); ctx.lineTo(wx + 240, 380); ctx.lineTo(wx + 240, 480); ctx.fill();
      ctx.fillStyle = '#e6f4ff'; ellipse(wx - 110, 415, 6, 6); ctx.fill();
      if (k > 0.8) text('😮', wx - 110, 370, 30, '#fff', 'center', false);
      const platzt = k > 2.0, bx = 420 + Math.sin(k * 2) * 30, by = platzt ? OBEN - 10 : vMisch(560, OBEN + 40, k / 2.0);
      if (!platzt) {
        trSchaf(bx, by + 10, F.socke, 1.0, -1); augeRot(bx, by + 10, 1.0);
        ctx.fillStyle = 'rgba(200,240,255,0.18)'; ellipse(bx, by, 62, 62); ctx.fill();
        ctx.strokeStyle = 'rgba(230,250,255,0.9)'; ctx.lineWidth = 3; ellipse(bx, by, 62, 62 * (1 + Math.sin(zeit * 6) * 0.04)); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(bx - 28, by - 30, 10, 6); ctx.fill();
        if (k < 1.2) text('BLUBB!', bx + 130, by, 30, '#bfe8ff');
      } else {   // PLOPP – Socke fliegt in den Himmel
        const p = k - 2.0;
        ctx.strokeStyle = `rgba(230,250,255,${Math.max(0, 1 - p * 3)})`; ctx.lineWidth = 3;   // Die Blase zerplatzt
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, d = 62 + p * 160; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * d, OBEN - 10 + Math.sin(a) * d * 0.6, 5, 0, 7); ctx.stroke(); }
        const q = Math.min(p, 1.2);
        ctx.save(); ctx.translate(bx + q * 330, OBEN + 20 - 170 * q + 150 * q * q); ctx.rotate(q * 9); trSchaf(0, 0, F.socke, 1.0); ctx.restore();
        if (p > 1.2) text('PLATSCH! 💦', bx + 400, OBEN + 40, 28, '#ffffff');
        if (p < 0.7) text('PLOPP!', bx, OBEN + 50, 40, '#ffffff');
      }
      if (k > 1.4) { ctx.globalAlpha = Math.min(1, (k - 1.4) / 0.5); ctx.fillStyle = 'rgba(0,0,0,0.5)'; rundesRechteck(W / 2 - 290, 470, 580, 54, 14); ctx.fill(); ctx.globalAlpha = 1; trailerTitel('Socke war der TOTENTRÄGER 🧶🐺', 497, k - 1.4, 30, '#ffffff'); }
    } }, toene: [[0.1, () => sound.blubb()], [0.6, () => sound.welle()], [1.8, () => sound.blase()], [2.6, () => sound.wal()], [3.8, () => sound.plopp()], [3.9, () => sound.boing()], [3.2, () => BUMM()]] },

    // ---------- 7. Die Schafe gewinnen ----------
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {
      station({ schild: '🔔 Große Halle' });
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); }
      [[F.lotte, 200], [F.kruemel, 330], [F.flocke, 600], [F.bolle, 460]].forEach(([f, x], j) => trSchaf(x, 480 - Math.abs(Math.sin(zeit * 7 + j)) * 28, f, 1.4, 1));
      zeichneHammerDing(520, 470 - Math.abs(Math.sin(zeit * 7 + 3)) * 28, 0.5 + Math.sin(zeit * 7) * 0.2, 0.7);
      geist(760, 380 + Math.sin(zeit * 3) * 10, 1.3);   // Wolke jubelt als Geist mit
      text('🎉', 800, 290, 30, '#fff', 'center', false);
      const k = huepfRein(vPhase(s, 0.1, 0.5)); ctx.save(); ctx.translate(W / 2, 160); ctx.scale(k, k); text('🐑 SCHAFE GEWINNEN! 🎉', 0, 0, 54, '#4ade80'); ctx.restore();
      if (s > 0.9) { ctx.globalAlpha = vPhase(s, 0.9, 1.3); text('Danke, Wolke! 📦💛', W / 2, 225, 26, '#ffe9a0'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05), [1.6, () => sound.blase()]] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['traeger', 'beweiser', 'hammer'], () => station({ dunkel: 0.2 })), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchTiefsee = { titel: '🎥 Tiefsee-Station: Der Hammer in der Tiefe', trailer: true, szenen, musik };
})();
