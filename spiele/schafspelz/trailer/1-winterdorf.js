// 🎥 Match-Trailer: Winterdorf – Schleich-Wolf, Beschützer, Spürnase (Idee von Tobias)
// Mitspieler: 👻 Flocke (Schleich-Wolf, orange) · 🛡️ Krümel (Beschützer, grün) · 👃 Socke (Spürnase, lila)
//             Lotte (pink) · Bolle (blau) · Wolke (gelb)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };

  // ---------- Sprechblase (bleibt immer ganz im Bild) ----------
  const blase = (x, y, t, gr = 15) => {
    ctx.font = `bold ${gr}px system-ui, sans-serif`;
    const b = ctx.measureText(t).width + 26, h = gr + 18;
    const bx = begrenzt(x - b / 2, 10, W - b - 10), by = y - h - 12, sx = begrenzt(x, bx + 16, bx + b - 16);
    ctx.fillStyle = '#fff'; rundesRechteck(bx, by, b, h, 10); ctx.fill();
    dreieck(sx - 8, by + h - 1, sx + 8, by + h - 1, sx, y);
    text(t, bx + b / 2, by + h / 2, gr, '#1b1f3a', 'center', false);
  };
  const name = (n, x, y) => text(n, x, y, 15, '#ffffff');
  const augeRot = (x, y, gr, r = 1) => {   // 🔴 Böses Auge – auch wenn das Schaf nach links guckt
    const kx = x + 21 * gr * r, ky = y - 14 * gr;
    ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff2a2a'; ellipse(kx + 6 * gr * r, ky - 2 * gr, 3 * gr, 2 * gr); ctx.fill(); ctx.restore();
  };
  const plopp = (s, a, b) => huepfRein(vPhase(s, a, b));   // „Plopp“-Größe für Texte

  // ---------- ❄️ Das Winterdorf malen ----------
  const himmel = (abend = 0) => {   // abend = 0 (Tag) … 1 (Nacht, wie auf der Karte)
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, mischFarbe('#86b6e8', '#0f1a33', abend)); g.addColorStop(1, mischFarbe('#eaf3fc', '#5a76a8', abend));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (abend > 0.4) {   // Sterne
      ctx.globalAlpha = (abend - 0.4) / 0.6; ctx.fillStyle = '#fff';
      for (let i = 0; i < 50; i++) { const fl = Math.sin(zeit * 3 + i) > 0.6 ? 3 : 2; ctx.fillRect((i * 173) % W, 72 + (i * 61) % 210, fl, fl); }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = mischFarbe('#fff3b0', '#eef2f8', abend); ellipse(810, 140 + abend * 20, 32, 32); ctx.fill();   // Sonne → Mond
    if (abend > 0.5) { ctx.fillStyle = `rgba(255,255,255,${0.15 * abend})`; ellipse(810, 160, 60, 60); ctx.fill(); }
  };
  const berge = (y, abend = 0) => {
    for (const [x, b, h] of [[110, 380, 175], [400, 440, 230], [690, 400, 195], [930, 360, 165]]) {
      ctx.fillStyle = mischFarbe('#a3b6d2', '#33446a', abend); dreieck(x - b / 2, y, x + b / 2, y, x, y - h);
      ctx.fillStyle = mischFarbe('#ffffff', '#b9c6dc', abend);
      ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + b * 0.17, y - h * 0.66); ctx.lineTo(x + b * 0.06, y - h * 0.72); ctx.lineTo(x, y - h * 0.62);
      ctx.lineTo(x - b * 0.07, y - h * 0.71); ctx.lineTo(x - b * 0.17, y - h * 0.66); ctx.closePath(); ctx.fill();   // Schneekappe mit Zacken
    }
  };
  const haus = (x, y, b, h, farbe, abend = 0) => {   // 🏠 Holzhaus mit Schneedach und warmem Licht
    ctx.fillStyle = mischFarbe(farbe, '#1a1f33', abend * 0.45); ctx.fillRect(x - b / 2, y - h, b, h);
    ctx.fillStyle = mischFarbe('#5d3a1e', '#1a1f33', abend * 0.4); ctx.fillRect(x + b * 0.18, y - h - b * 0.42, b * 0.14, b * 0.3);   // Schornstein
    for (let i = 0; i < 3; i++) { const p = (zeit * 0.35 + i / 3) % 1; ctx.fillStyle = `rgba(225,230,240,${0.5 * (1 - p)})`; ellipse(x + b * 0.25 + p * 20, y - h - b * 0.45 - p * 60, 6 + p * 10, 5 + p * 8); ctx.fill(); }
    ctx.fillStyle = mischFarbe('#5d3a1e', '#1a1f33', abend * 0.4); dreieck(x - b / 2 - 14, y - h, x + b / 2 + 14, y - h, x, y - h - b * 0.45);
    ctx.fillStyle = mischFarbe('#ffffff', '#c8d4ea', abend); dreieck(x - b / 2 - 8, y - h - 4, x + b / 2 + 8, y - h - 4, x, y - h - b * 0.45 + 1); ctx.fillRect(x - b / 2 - 14, y - h - 6, b + 28, 7);
    const licht = mischFarbe('#fff1c0', '#ffcf5a', abend);
    if (abend > 0.25) { ctx.fillStyle = `rgba(255,207,90,${0.25 * abend})`; ellipse(x, y - h * 0.55, b * 0.55, h * 0.4); ctx.fill(); }
    ctx.fillStyle = licht; ctx.fillRect(x - b * 0.34, y - h * 0.72, b * 0.22, h * 0.26); ctx.fillRect(x + b * 0.12, y - h * 0.72, b * 0.22, h * 0.26);
    ctx.fillStyle = '#3a2412'; ctx.fillRect(x - b * 0.34 + b * 0.1, y - h * 0.72, 2, h * 0.26); ctx.fillRect(x + b * 0.12 + b * 0.1, y - h * 0.72, 2, h * 0.26);
    ctx.fillStyle = '#3a2412'; ctx.fillRect(x - b * 0.09, y - h * 0.4, b * 0.18, h * 0.4);   // Tür
  };
  const HAUS_FARBEN = ['#b5533c', '#3c6e9e', '#6b8f3c', '#d9a441', '#8a4fb5', '#3c9e8a'];
  const haeuser = (y, abend, xs) => xs.forEach((x, i) => haus(x, y, 120 + (i % 2) * 20, 85 + (i % 3) * 12, HAUS_FARBEN[i % 6], abend));
  const boden = (y, abend = 0) => {   // Schnee
    ctx.fillStyle = mischFarbe('#f2f7fc', '#9fb1cf', abend); ctx.fillRect(0, y, W, H - y);
    ctx.fillStyle = mischFarbe('#dde8f4', '#8698ba', abend);
    for (let i = 0; i < 7; i++) { ellipse((i * 167 + 40) % W, y + 32 + (i * 53) % 130, 120, 12); ctx.fill(); }   // Schneewehen
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) if (Math.sin(zeit * 3 + i * 1.7) > 0.75) ctx.fillRect((i * 151) % W, y + 10 + (i * 37) % 150, 3, 3);   // Glitzer
  };
  const schneefall = (dicht = 70, wind = 20) => {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < dicht; i++) { const x = (i * 137 + Math.sin(zeit + i) * 20 + zeit * wind + 2000) % W, y = (i * 53 + zeit * (35 + (i % 3) * 12)) % H; ctx.fillRect(x, y, 2 + (i % 2), 2 + (i % 2)); }
  };
  const tannen = (y, xs, g = 0.8) => xs.forEach((x, i) => zeichneTanne({ x, y: y + (i % 2) * 6, g: g * (1 + (i % 3) * 0.12) }));
  const requisit = (art, x, y, g = 1) => zeichneRequisit({ art, x, y, g });
  // Die Orte selbst gemalt (wie im Spiel: Punsch-Bude, Blockhütte, Iglu)
  const ORTE = {
    marktstand() {   // 🎄 Weihnachtsmarkt-Bude mit Lichterkette und dampfendem Punsch
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(0, -30, 115, 14); ctx.fill();
      ctx.fillStyle = '#8a3a2a'; ctx.fillRect(-100, -150, 200, 115); ctx.fillStyle = '#5d2a1e'; ctx.fillRect(-100, -150, 200, 14);
      ctx.fillStyle = '#c9925a'; ctx.fillRect(-108, -72, 216, 16); ctx.fillStyle = '#2b1a12'; ctx.fillRect(-90, -136, 180, 64);
      for (let k = 0; k < 5; k++) { ctx.fillStyle = '#e8e2d4'; ctx.fillRect(-80 + k * 34, -86, 14, 14); const p = (zeit * 0.8 + k * 0.3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - p)})`; ellipse(-73 + k * 34, -92 - p * 26, 3 + p * 4, 3 + p * 4); ctx.fill(); }   // Tassen mit Dampf
      ctx.fillStyle = '#b5442e'; dreieck(-120, -150, 120, -150, 0, -205); ctx.fillStyle = '#ffffff'; dreieck(-112, -153, 112, -153, 0, -201);
      for (let k = 0; k < 9; k++) { const an = Math.sin(zeit * 5 + k * 1.3) > -0.2; ctx.fillStyle = an ? ['#ff4d4d', '#ffd166', '#4dabf7', '#7be08a'][k % 4] : '#555'; ellipse(-100 + k * 25, -140 + Math.sin(k * 1.1) * 4, 4, 4); ctx.fill(); }
      text('PUNSCH', 0, -172, 16, '#ffd166', 'center', false);
      ctx.fillStyle = '#d63a3a'; ctx.fillRect(70, -52, 30, 22); ctx.fillStyle = '#ffd23f'; ctx.fillRect(83, -52, 4, 22);   // Geschenk
    },
    holzhuette() {   // 🪵 Blockhütte mit Schneedach und Rauch
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(0, -30, 120, 16); ctx.fill();
      ctx.fillStyle = '#7a4a26'; ctx.fillRect(-95, -160, 190, 125);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#8a5a2e' : '#6e4220'; ctx.fillRect(-100, -158 + k * 21, 200, 17); ctx.fillStyle = '#c9925a'; ellipse(-100, -149 + k * 21, 6, 8); ctx.fill(); ellipse(100, -149 + k * 21, 6, 8); ctx.fill(); }
      ctx.fillStyle = '#5d3a1e'; dreieck(-118, -160, 118, -160, 0, -225);
      ctx.fillStyle = '#ffffff'; dreieck(-112, -163, 112, -163, 0, -222); ctx.fillRect(-118, -166, 236, 7);
      ctx.fillStyle = '#7a4a3a'; ctx.fillRect(45, -228, 20, 40); ctx.fillStyle = '#fff'; ctx.fillRect(42, -232, 26, 6);
      for (let i = 0; i < 4; i++) { const p = (zeit * 0.4 + i / 4) % 1; ctx.fillStyle = `rgba(220,225,235,${0.55 * (1 - p)})`; ellipse(55 + p * 22, -240 - p * 70, 7 + p * 12, 6 + p * 10); ctx.fill(); }
      ctx.fillStyle = '#3a2412'; ctx.fillRect(-22, -95, 44, 60);
      ctx.fillStyle = '#ffd66e'; ctx.fillRect(35, -125, 36, 28); ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 3; ctx.strokeRect(35, -125, 36, 28);
      ctx.fillStyle = '#8a5a2e'; ellipse(-60, -22, 16, 8); ctx.fill(); ctx.fillStyle = '#c9925a'; ellipse(-60, -26, 14, 6); ctx.fill();   // Hackklotz mit Axt
      ctx.save(); ctx.translate(-58, -30); ctx.rotate(-0.5); ctx.fillStyle = '#8a5a2e'; ctx.fillRect(-2, -26, 4, 26); ctx.fillStyle = '#9aa4b5'; ctx.fillRect(-2, -28, 12, 8); ctx.restore();
    },
    iglu() {   // ⛄ Iglu aus Schneeblöcken
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ellipse(0, -40, 105, 12); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -45, 95, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#c5d8e8'; ctx.lineWidth = 2;
      for (let r = 1; r < 4; r++) { const yy = -45 - r * 25, hb = Math.sqrt(95 * 95 - (r * 25) ** 2); ctx.beginPath(); ctx.moveTo(-hb, yy); ctx.lineTo(hb, yy); ctx.stroke(); for (let k = -3; k <= 3; k++) { const xx = k * 26 + (r % 2) * 13; if (Math.abs(xx) < hb - 8) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 25); ctx.stroke(); } } }
      ctx.fillStyle = '#35556b'; ctx.beginPath(); ctx.arc(0, -45, 30, Math.PI, 0); ctx.fill();
    },
  };
  const ort = (bild, x, y, gr = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr); ORTE[bild](); ctx.restore(); };

  // Die Orte im Winterdorf
  const dorfplatz = (abend = 0) => {
    himmel(abend); berge(370, abend); haeuser(390, abend, [60, 250, 700, 890]);
    boden(385, abend); requisit('weihnachtsbaum', 470, 405, 1.7); requisit('lampe', 330, 430, 1.4); requisit('lampe', 620, 430, 1.4);
  };
  const eisSee = (abend = 0) => {
    himmel(abend); berge(360, abend); tannen(382, [30, 90, 150, 600, 660, 720, 790, 860, 930], 0.75);
    boden(380, abend);
    ctx.fillStyle = mischFarbe('#cfe6f5', '#7d97bd', abend); ellipse(330, 478, 330, 62); ctx.fill();   // Zugefrorener See
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    for (const [x, y, l] of [[150, 470, 60], [420, 455, 80], [480, 500, 50]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - 6); ctx.stroke(); }
    ctx.fillStyle = '#ffffff'; ellipse(300, 482, 46, 16); ctx.fill();   // Eisloch mit Schneerand
    ctx.fillStyle = '#2e5f7a'; ellipse(300, 483, 36, 11); ctx.fill();
    ctx.fillStyle = 'rgba(160,210,240,0.5)'; ellipse(292, 481, 14, 3); ctx.fill();
    text('🐟', 296 + Math.sin(zeit * 2) * 8, 484, 12, '#fff', 'center', false);
  };
  const markt = (abend = 0.5) => {
    himmel(abend); berge(360, abend); haeuser(385, abend, [470, 900]);
    boden(380, abend); vLichterkette(92);
    ort('marktstand', 260, 465, 1.05); ort('marktstand', 700, 465, 1.05); requisit('weihnachtsbaum', 480, 400, 1.2);
  };
  const huette = (abend = 0.6) => {
    himmel(abend); berge(365, abend); tannen(385, [40, 110, 520, 590, 880, 940], 0.8);
    boden(385, abend);
    ort('holzhuette', 240, 470, 1.05); ort('iglu', 790, 450, 0.9); requisit('holzstapel', 420, 420, 1.3);
  };

  // ---------- Kleine Helfer ----------
  const spuren = (x0, x1, y, bis, abend = 0) => {   // 👣 Fußspuren im Schnee (bis = 0 … 1 wie weit schon)
    const n = Math.max(1, Math.floor(Math.abs(x1 - x0) / 26)), m = Math.floor(n * begrenzt(bis, 0, 1));
    ctx.fillStyle = mischFarbe('#9fb4cc', '#55688c', abend);
    for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / n; ellipse(x, y + (i % 2 ? 5 : -3), 7, 3); ctx.fill(); }
    return x0 + (x1 - x0) * m / n;   // Wo die neueste Spur ist
  };
  const schneePuff = (x, y) => {   // Schnee stiebt hoch
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) { const p = (zeit * 3 + i / 5) % 1; ellipse(x + (i - 2) * 6, y - p * 16, 3 + p * 2, 3 + p * 2); ctx.fill(); }
  };
  const flimmern = (x, y, gr, r) => {   // 👻 Ganz ganz leicht zu sehen – fast nichts!
    ctx.save(); ctx.globalAlpha = 0.05 + Math.max(0, Math.sin(zeit * 9)) * 0.05; trSchaf(x, y, F.flocke, gr, r, true); ctx.restore();
  };
  const schild = (x, y, gr = 1, k = 1) => {   // 🛡️ Schutzblase wie im Spiel
    if (k <= 0) return;
    const glanz = 0.55 + Math.sin(zeit * 4) * 0.25;
    ctx.fillStyle = `rgba(143,211,255,${0.18 * k})`; ellipse(x, y - 6 * gr, 52 * gr * k, 46 * gr * k); ctx.fill();
    ctx.strokeStyle = `rgba(143,211,255,${glanz * k})`; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${glanz * k})`; ellipse(x - 26 * gr * k, y - 32 * gr * k, 9 * gr, 4 * gr); ctx.fill();
  };
  const funken = (x, y, k) => {   // ⚡ Schild-Funken
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + 0.2, d0 = 20 + k * 90, d1 = d0 + 30 + (i % 3) * 14;
      ctx.strokeStyle = i % 2 ? `rgba(143,211,255,${1 - k})` : `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0 * 0.8); ctx.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1 * 0.8); ctx.stroke();
    }
  };
  const duft = (x0, y0, x1, y1, k, wolf) => {   // 👃 Duftwölkchen schweben zur Nase
    for (let i = 0; i < 9; i++) {
      const f = (k - i * 0.07) / 0.55; if (f <= 0 || f >= 1) continue;
      const welle = Math.sin(f * Math.PI * 3 + i) * 16, px = vMisch(x0, x1, f), py = vMisch(y0, y1, f) + welle;
      ctx.globalAlpha = Math.sin(f * Math.PI) * 0.9; ctx.fillStyle = wolf ? '#b3a24a' : '#9be89b';
      ellipse(px, py, 10, 10); ctx.fill(); ellipse(px + 8, py - 6, 7, 7); ctx.fill();
      if (wolf) { ctx.strokeStyle = '#6b5f22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 6, py - 16); ctx.quadraticCurveTo(px, py - 24, px + 6, py - 16); ctx.stroke(); }   // Stinke-Linie
    }
    ctx.globalAlpha = 1;
  };
  const ergebnis = (x, y, t, farbe, k) => {   // Ergebnis-Schild springt hoch
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.font = 'bold 30px system-ui, sans-serif'; const b = ctx.measureText(t).width + 40;
    ctx.fillStyle = 'rgba(10,12,30,0.8)'; rundesRechteck(-b / 2, -30, b, 60, 16); ctx.fill();
    ctx.strokeStyle = farbe; ctx.lineWidth = 4; rundesRechteck(-b / 2, -30, b, 60, 16); ctx.stroke();
    text(t, 0, 0, 30, farbe, 'center', false); ctx.restore();
  };
  const knopf = (emoji, label, farbe, druck) => {   // Der Fähigkeits-Knopf unten rechts – wie im Spiel
    const bx = W - 90, by = H - TRAILER_BALKEN - 70;
    ctx.fillStyle = druck ? '#ffffff' : 'rgba(20,20,40,0.75)'; ellipse(bx, by, druck ? 44 : 48, druck ? 44 : 48); ctx.fill();
    ctx.strokeStyle = farbe; ctx.lineWidth = 4; ellipse(bx, by, 48, 48); ctx.stroke();
    text(emoji, bx, by - 6, 34, '#fff', 'center', false); text(label, bx, by + 28, 12, '#fff', 'center', true);
  };
  const ring = (x, y, farbe, k) => { if (k <= 0 || k >= 1) return; ctx.strokeStyle = `rgba(${hexRgb(farbe)},${1 - k})`; ctx.lineWidth = 6; ellipse(x, y, 40 + k * 200, 20 + k * 100); ctx.stroke(); };
  const angel = (x, y, zx, zy) => {   // 🎣 Angel von (x, y) zum Eisloch (zx, zy)
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(zx - 10, zy - 90); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,60,70,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(zx - 10, zy - 90); ctx.lineTo(zx, zy - 6); ctx.stroke();
    ctx.fillStyle = '#ff4d4d'; ellipse(zx, zy - 6 + Math.sin(zeit * 4) * 2, 4, 4); ctx.fill();
  };
  // Winter-Musik: Schlittenglöckchen + kleine Melodie
  const SCHELLEN = (t0, dauer, laut = 0.03) => { const m = []; for (let t = t0; t < t0 + dauer - 0.1; t += 0.16) m.push([t, () => { ton(2600, 0, 0.06, 'triangle', laut); ton(3300, 0.02, 0.05, 'triangle', laut * 0.6); }]); return m; };
  const WINTER_LIED = t0 => melodie(t0, [659, 784, 880, 784, 659, 587, 659, 0, 587, 659, 784, 659, 523, 0], 0.22, 'triangle', 0.05);
  const SCHRITTE = (t0, dauer, abstand = 0.3) => { const m = []; for (let t = t0; t < t0 + dauer; t += abstand) m.push([t, () => rauschen(0.08, 2500, 900, 0.12)]); return m; };   // Knirsch im Schnee

  const teile = [
    // ---------- 1. Das Match beginnt am Dorfplatz ----------
    { szene: { dauer: 3.4, malen(s) {
      dorfplatz(0.1); trGlockenPfahl(780, 470, s < 1.4);
      [['Lotte', F.lotte, 150], ['Bolle', F.bolle, 260], ['Wolke', F.wolke, 370], ['Krümel', F.kruemel, 560], ['Socke', F.socke, 650], ['Flocke', F.flocke, 880]].forEach(([n, f, x], j) => {
        const y = 480 + (j % 2) * 22 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.15, x < W / 2 ? 1 : -1); name(n, x, y - 62);
      });
      schneefall(60);
      if (s > 0.8) { const k = plopp(s, 0.8, 1.2); ctx.save(); ctx.translate(W / 2, 150); ctx.scale(k, k); text('❄️ NEUES SPIEL! ❄️', 0, 0, 50, '#ffd166'); ctx.restore(); }
      if (s > 1.4) { ctx.globalAlpha = vPhase(s, 1.4, 1.9); text('im ❄️ Winterdorf', W / 2, 212, 28, '#bfe3ff'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, () => sound.glocke()], ...SCHELLEN(0.5, 2.8), ...WINTER_LIED(0.6)] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Pssst …
      ctx.fillStyle = '#04060f'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1a2238'; ctx.fillRect(0, 470, W, H - 470);
      trailerTitel('Pssst …', 150, s, 30, '#bbbbbb');
      if (s > 0.8) trailerTitel('Einer von euch ist ein WOLF 🐺', 210, s - 0.8, 32, '#ff6b6b');
      [F.lotte, F.bolle, F.wolke, F.kruemel, F.socke, F.flocke].forEach((f, i) => {
        const x = 140 + i * 136;
        if (i === 5 && s > 2.2) ctx.globalAlpha = 0.3 + Math.max(0, Math.sin(zeit * 30)) * 0.5;   // flackert … 👻
        trSchaf(x, 450, '#15151c', 1.3); if (i === 5 && s > 1.6) augeRot(x, 450, 1.3);
        ctx.globalAlpha = 1;
      });
      schneefall(40, 40);
    } }, toene: [[0.1, () => DROHN(2.9)], [0.1, () => sound.psst()], [1.6, () => fressTon.knurren()]] },

    // ---------- 2. Am Eisloch: Flocke macht sich unsichtbar ----------
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {
      eisSee(0.2);
      trSchaf(500, 400, F.wolke, 0.75, 1); text('Wolke', 500, 360, 13, '#fff');   // Wolke ganz hinten
      trSchaf(200, 468, F.lotte, 1.3, 1); angel(225, 452, 300, 482); name('Lotte', 200, 405);
      if (s > 0.3 && s < 1.6) blase(200, 395, 'Gleich beißt einer an! 🎣', 15);
      requisit('schneemann', 600, 488, 2.2);
      // 👻 Flocke lädt: wird immer durchsichtiger (das sehen ALLE!)
      const lad = vPhase(s, 1.4, 2.9);
      if (lad < 1) {
        ctx.save();
        if (lad > 0) ctx.globalAlpha = Math.max(0.12, 0.25 + 0.75 * (1 - lad) * (0.8 + Math.sin(zeit * 30) * 0.2));
        trSchaf(760, 488, F.flocke, 1.35, -1); if (s > 0.8) augeRot(760, 488, 1.35, -1);
        ctx.restore();
        if (s > 0.8 && s < 1.4) text('😈', 760, 380, 36, '#fff', 'center', false);
        if (lad > 0) text('⏳ wird durchsichtig …', 790, 372, 17, '#d6dcff');
        name('Flocke', 760, 428);
      }
      if (lad > 0 && lad < 1) knopf('👻', 'Unsichtbar', '#9aa4b5', s < 1.65);
      if (s > 2.9) { const x = spuren(750, 470, 514, (s - 2.9) / 1.1, 0.2); schneePuff(x, 514); }
      if (s > 2.0 && s <= 2.6) text('❓', 500, 330, 26, '#ffd166', 'center', false);
      if (s > 2.6) blase(500, 345, 'Hä? Wo ist Flocke hin? 🤔', 15);
      schneefall(45);
    } }, toene: [[0.1, () => DROHN(3.9)], [0.3, () => sound.pling()], [1.4, () => sound.klack()], [1.45, () => ton(900, 0, 1.4, 'sine', 0.08, 200)], [2.9, () => sound.huuu()], ...SCHRITTE(3.0, 1.0)] },
    { szene: trBanner('schleicher', F.flocke), toene: bannerMusik(0) },
    { szene: trDeineRolle('schleicher', F.flocke, 2.8), toene: rolleMusik(0, 'schleicher') },

    // ---------- 3. Nur Spuren im Schnee … HAPS! ----------
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {
      eisSee(0.3);
      trSchaf(200, 468, F.lotte, 1.3, 1); angel(225, 452, 300, 482); name('Lotte', 200, 405);
      const x = spuren(900, 360, 505, s / 2.2, 0.3); schneePuff(x, 505); if (s < 2.4) flimmern(x, 480, 1.35, -1);
      if (s > 1.3) text('❓', 200, 375, 30, '#ffd166', 'center', false);
      if (s > 1.7) blase(200, 360, 'Hm? Knirscht da der Schnee? 😰', 15);
      if (s > 0.4 && s < 1.6) text('Nur Spuren …?! 👣', W / 2, 140, 30, '#ffffff');
      schneefall(45);
    } }, toene: [...SCHRITTE(0, 2.4, 0.25), [0.1, () => HERZ()], [1.0, () => HERZ()], [1.7, () => sound.angst()], [2.0, () => HERZ()]] },
    { szene: { dauer: 1.8, harterSchnitt: true, malen(s) {
      trRaum('#2a0404', '#000');
      if (s < 0.35) { trSchaf(W / 2, 450, F.lotte, 2.6, 1); text('😱', W / 2 + 70, 300, 50, '#fff', 'center', false); }
      else {
        vWolleHaufen(W / 2, 470, F.lotte, 2.4);
        ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.35))})`; ctx.fillRect(0, 0, W, H);
        text('HAPS!', W / 2, 220, 90, '#ff4d4d');
        text('… aus dem NICHTS!', W / 2, 300, 26, '#ffffff');
      }
    } }, toene: [[0.35, () => { sound.haps(); BUMM(); }]] },

    // ---------- 4. Weihnachtsmarkt: Krümel beschützt Wolke ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      markt(0.5);
      trSchaf(260, 488, F.wolke, 1.3, -1); name('Wolke', 260, 428); text('❗', 225, 345, 22, '#ffd166', 'center', false);
      const kx = vMisch(1000, 600, vPhase(s, 0, 1.2)); trSchaf(kx, 492, F.kruemel, 1.4, -1, s < 1.2); name('Krümel', kx, 430);
      if (s > 1.2 && s < 2.3) blase(kx, 418, 'Wolke ist ganz allein … 🤔', 15);
      if (s > 2.1) {
        ring(kx, 492, '#4ade80', (s - 2.1) / 0.9);
        ctx.strokeStyle = `rgba(74,222,128,${Math.max(0, 1 - (s - 2.1) / 1.2)})`; ctx.lineWidth = 5; ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.moveTo(kx - 40, 470); ctx.lineTo(310, 470); ctx.stroke(); ctx.setLineDash([]);
        schild(260, 488, 1.3, huepfRein(vPhase(s, 2.3, 2.7)));
        const k = plopp(s, 2.4, 2.8); ctx.save(); ctx.translate(260, 360); ctx.scale(k, k); text('🛡️', 0, 0, 44, '#fff', 'center', false); ctx.restore();
      }
      knopf('🛡️', 'Beschützen', '#4ade80', s > 2.1 && s < 2.35);
      schneefall(40);
    } }, toene: [...SCHELLEN(0, 3.6, 0.02), ...SCHRITTE(0, 1.2), [1.2, () => sound.hmm()], [2.1, () => sound.plopp()], [2.35, () => sound.schild()]] },
    { szene: trBanner('beschuetzer', F.kruemel), toene: bannerMusik(0) },
    { szene: trDeineRolle('beschuetzer', F.kruemel, 2.8), toene: rolleMusik(0, 'beschuetzer') },

    // ---------- 5. KLONK! Der unsichtbare Wolf beißt gegen das Schild ----------
    { szene: { dauer: 4.4, harterSchnitt: true, malen(s) {
      markt(0.6);
      const dreh = s > 2.1 ? 1 : -1;
      trSchaf(260, 488, F.wolke, 1.3, dreh); name('Wolke', 260, 428);
      const knall = 1.7;
      if (s < knall) {   // Spuren kommen näher …
        const x = spuren(900, 360, 515, s / knall, 0.6); schneePuff(x, 515); flimmern(x, 490, 1.35, -1);
        schild(260, 488, 1.3, 1);
      } else {
        spuren(900, 360, 515, 1, 0.6);
        const k = (s - knall) / 0.6;
        if (k < 1) { ctx.fillStyle = `rgba(190,230,255,${0.7 * (1 - k)})`; ctx.fillRect(0, 0, W, H); funken(320, 470, k); }
        // Flocke wird KURZ sichtbar und fliegt zurück
        const sicht = s < 2.6 ? 1 : Math.max(0, 1 - (s - 2.6) / 0.5);
        if (sicht > 0) {
          const fx = 400 + Math.min(1, (s - knall) / 0.5) * 90;
          ctx.save(); ctx.globalAlpha = sicht * (s > 2.6 ? 0.4 + Math.max(0, Math.sin(zeit * 40)) * 0.6 : 1);
          ctx.translate(fx, 488); ctx.rotate(Math.sin(zeit * 20) * 0.08); trSchaf(0, 0, F.flocke, 1.35, -1); augeRot(0, 0, 1.35, -1);
          ctx.restore();
          if (sicht > 0.5) text('💫', fx, 420 + Math.sin(zeit * 8) * 4, 30, '#fff', 'center', false);
        }
        if (s < 2.6) { const kk = plopp(s, knall, knall + 0.3); ctx.save(); ctx.translate(W / 2 + 60, 200); ctx.rotate(-0.08); ctx.scale(kk, kk); text('KLONK!', 0, 0, 84, '#8fd3ff'); ctx.restore(); }
        if (s > 1.9) text('🛡️ GERETTET!', 260, 365, 24, '#4ade80');
        if (s > 2.9) { const x = spuren(500, 960, 522, (s - 2.9) / 1.0, 0.6); schneePuff(x, 522); }   // … und weg!
        if (s > 2.3) blase(260, 340, 'Huch! Da war WER! 😱', 16);
      }
      schneefall(40);
    } }, toene: [...SCHRITTE(0, 1.6, 0.25), [0.1, () => HERZ()], [0.8, () => HERZ()], [1.7, () => { sound.schild(); sound.bonk(); BUMM(); }], [1.9, () => sound.jaul()], [2.6, () => sound.huuu()], ...SCHRITTE(2.9, 1.2, 0.15)] },

    // ---------- 6. Bei der Holzhütte: Socke folgt den Spuren ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      huette(0.65);
      spuren(-20, 640, 520, 1, 0.65);
      trSchaf(470, 490, F.bolle, 1.3, 1); name('Bolle', 470, 430);
      trSchaf(700, 492, F.flocke, 1.3, -1); name('Flocke', 700, 432); text('🎵', 650 + Math.sin(zeit * 3) * 6, 402, 24, '#fff', 'center', false);   // pfeift ganz unschuldig
      const sx = vMisch(-80, 330, vPhase(s, 0, 1.4)); trSchaf(sx, 500, F.socke, 1.35, 1, s < 1.4); name('Socke', sx, 440);
      if (s < 1.4) text('👃', sx + 50, 470 + Math.sin(zeit * 20) * 2, 24, '#fff', 'center', false);
      if (s > 1.4 && s < 2.6) blase(sx, 428, 'Die Spuren hören hier auf … 🤔', 15);
      if (s > 2.6) { knopf('👃', 'Schnuppern', '#c9a0ff', s < 2.85); duft(470, 470, sx + 35, 485, (s - 2.6) / 1.4, false); text('👃', sx + 52, 450, 28, '#fff', 'center', false); }
      schneefall(45);
    } }, toene: [...SCHRITTE(0, 1.4), [0.3, () => sound.schnuppern()], [1.5, () => sound.hmm()], [1.8, () => sound.pfeifen()], [2.6, () => sound.schnuppern()]] },
    { szene: trBanner('spuernase', F.socke), toene: bannerMusik(0) },
    { szene: trDeineRolle('spuernase', F.socke, 2.8), toene: rolleMusik(0, 'spuernase') },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // Bolle: Schaf
      huette(0.65); ctx.fillStyle = 'rgba(10,15,40,0.35)'; ctx.fillRect(0, 0, W, H);
      trSchaf(300, 470, F.socke, 2.0, 1); trSchaf(640, 470, F.bolle, 2.0, -1); name('Socke', 300, 375); name('Bolle', 640, 375);
      text('👃', 375, 430, 36, '#fff', 'center', false);
      duft(610, 440, 360, 450, s / 1.3, false);
      ergebnis(W / 2, 170, '🐑 Bolle riecht nach SCHAF', '#9be89b', plopp(s, 1.2, 1.5));
    } }, toene: [[0.1, () => sound.schnuppern()], [0.6, () => sound.schnuppern()], [1.2, () => sound.pling()]] },
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {   // Flocke: WOLF!
      huette(0.7); ctx.fillStyle = 'rgba(10,15,40,0.35)'; ctx.fillRect(0, 0, W, H);
      const zurueck = s > 1.5 ? Math.min(1, (s - 1.5) / 0.3) * 40 : 0;
      trSchaf(300 - zurueck, 470, F.socke, 2.0, 1); trSchaf(640, 470, F.flocke, 2.0, -1); name('Socke', 300 - zurueck, 375); name('Flocke', 640, 375);
      text(s > 1.5 ? '🤢' : '👃', 375 - zurueck, 430, 36, '#fff', 'center', false);
      if (s < 1.5) text('😅', 700, 360, 34, '#fff', 'center', false);
      duft(610, 440, 360, 450, s / 1.4, true);
      if (s > 1.5) { augeRot(640, 470, 2.0, -1); ergebnis(W / 2, 170, '🐺 FLOCKE riecht nach WOLF!', '#ff6b6b', plopp(s, 1.5, 1.8)); }
      if (s > 2.4) blase(640, 360, 'Das … ist nur mein Parfüm! 😅', 16);
    } }, toene: [[0.1, () => sound.schnuppern()], [0.6, () => sound.schnuppern()], [1.5, () => { BUMM(); fressTon.knurren(); }], [2.4, () => sound.kichern()]] },

    // ---------- 7. Herden-Treffen ----------
    { szene: { dauer: 2.4, harterSchnitt: true, malen(s) {
      dorfplatz(0.75); trGlockenPfahl(W / 2 + 160, 480, true);
      trSchaf(W / 2 + 70, 490, F.socke, 1.3, 1, false); name('Socke', W / 2 + 70, 430);
      const k = plopp(s, 0.2, 0.6); ctx.save(); ctx.translate(W / 2, 170); ctx.scale(k, k); text('🔔 HERDEN-TREFFEN!', 0, 0, 56, '#ffd166'); ctx.restore();
      schneefall(50);
    } }, toene: [[0.1, () => sound.glocke()], [0.2, () => BUMM()], [1.1, () => sound.glocke()]] },
    { szene: { dauer: 4.8, harterSchnitt: true, malen(s) {
      trTreffenRaum('Wer ist der Wolf?');
      trKarte(110, 150, 'Lotte', F.lotte, { tot: true }); trKarte(395, 150, 'Bolle', F.bolle); trKarte(680, 150, 'Wolke', F.wolke, { leuchten: s > 1.8 && s < 3.3 });
      trKarte(110, 320, 'Krümel', F.kruemel); trKarte(395, 320, 'Socke', F.socke, { leuchten: s > 3.3 }); trKarte(680, 320, 'Flocke', F.flocke, { leuchten: s < 1.8 });
      if (s > 0.3 && s < 1.8) blase(765, 320, 'Ich war die ganze Zeit im Iglu! 😇', 15);
      if (s > 1.8 && s < 3.3) blase(765, 150, 'Bei mir hat\'s am Schild GEKRACHT! ⚡', 15);
      if (s > 3.3) blase(480, 320, 'Ich hab an Flocke geschnuppert: WOLF! 👃', 16);
      if (s > 2.3 && s < 3.3) text('🛡️', 290, 350, 30, '#fff', 'center', false);   // Krümel weiß Bescheid …
    } }, toene: [[0.3, () => sound.klack()], [1.8, () => sound.klack()], [3.3, () => sound.klack()], [3.4, () => sound.schnuppern()]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Alle stimmen für Flocke
      trTreffenRaum('Wer ist der Wolf?');
      const st = Math.floor(vPhase(s, 0.2, 1.4) * 4.99);
      trKarte(110, 150, 'Lotte', F.lotte, { tot: true }); trKarte(395, 150, 'Bolle', F.bolle); trKarte(680, 150, 'Wolke', F.wolke);
      trKarte(110, 320, 'Krümel', F.kruemel); trKarte(395, 320, 'Socke', F.socke); trKarte(680, 320, 'Flocke', F.flocke, { stimmen: st, rot: s > 1.6, leuchten: true });
      if (s > 1.8) blase(765, 320, 'MIST! 😱', 18);
    } }, toene: [[0.3, () => sound.klack()], [0.6, () => sound.klack()], [0.9, () => sound.klack()], [1.2, () => sound.klack()], [1.6, () => BUMM()]] },

    // ---------- 8. Rauswurf: mit dem Schlitten den Hang runter! ----------
    { szene: { dauer: 4.8, harterSchnitt: true, malen(s) {
      himmel(0.85); berge(430, 0.85);
      ctx.fillStyle = '#b9c8dd'; ctx.fillRect(0, 440, W, H - 440);   // Tal unten
      tannen(470, [560, 610, 660, 880, 930], 0.55);
      // Der Hang: oben flach, dann steil runter, unten die Schanze
      const hang = new Path2D(); hang.moveTo(0, 250); hang.lineTo(250, 250); hang.quadraticCurveTo(300, 252, 330, 268); hang.lineTo(740, 480); hang.quadraticCurveTo(790, 500, 830, 455); hang.lineTo(830, H); hang.lineTo(0, H); hang.closePath();
      ctx.fillStyle = '#dfe8f3'; ctx.fill(hang); ctx.strokeStyle = '#a9bdd6'; ctx.lineWidth = 3; ctx.stroke(hang);
      // Wo ist der Schlitten?  (u = Strecke 0 … 1)
      const pos = u => {
        if (u < 0.1) return [vMisch(255, 300, u / 0.1), 250 + (u / 0.1) * 10, 0.15 * u / 0.1];
        if (u < 0.85) { const k = (u - 0.1) / 0.75; return [vMisch(300, 740, k), vMisch(262, 478, k), 0.46]; }
        const k = (u - 0.85) / 0.15; return [vMisch(740, 828, k), vMisch(478, 452, k), vMisch(0.2, -0.6, k)];
      };
      let x, y, w, gr = 1;
      const fahrt = vPhase(s, 0.9, 2.7);
      if (s < 2.7) [x, y, w] = pos(fahrt * fahrt);
      else {   // Abflug! Weit weg in die Berge …
        const f = vPhase(s, 2.7, 3.8); x = vMisch(828, 890, f); y = 452 - Math.sin(f * Math.PI * 0.8) * 260 - f * 60; w = -0.6 + f * 4; gr = 1 - f * 0.9;
      }
      if (s < 3.8) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(w); ctx.scale(gr, gr);
        zeichneSchlitten(0, 0, 1, 0); trSchaf(0, -18, F.flocke, 1.2, 1); if (s > 0.2) augeRot(0, -18, 1.2);
        ctx.restore();
      } else if (s < 4.3) text('✨', 890, 180, 40 * (1 - (s - 3.8) / 0.5) + 10, '#fff', 'center', false);   // Ping!
      if (s > 0.9 && s < 2.7) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 12; i++) { ellipse(x - 50 - i * 8, y + 8 - Math.abs(Math.sin(i * 0.5 + zeit * 10)) * 25, 5, 5); ctx.fill(); } }
      if (s > 1.4 && s < 3.4) text('WUIIIII!', 560, 300, 40, '#bfe3f5');
      if (s < 0.9) blase(x, y - 60, 'Das ist viel zu steil! 😢', 15);
      // Die Herde guckt zu (oben links)
      [[30, F.bolle], [80, F.wolke], [130, F.kruemel]].forEach(([hx, f]) => trSchaf(hx, 236, f, 0.8, 1));
      trSchaf(s < 0.9 ? 180 : 180 + Math.min(30, (s - 0.9) * 90), 236, F.socke, 0.8, 1, s > 0.7 && s < 1.2);   // Socke gibt den Schubs
      if (s > 3.6) { trailerTitel('Flocke war der SCHLEICH-WOLF 👻🐺', 120, s - 3.6, 30, '#ffffff'); }
      schneefall(60, 30);
    } }, toene: [[0.2, () => sound.jaul()], [0.9, () => sound.rutsch()], [0.9, () => rauschen(1.8, 300, 2500, 0.3)], ...SCHELLEN(0.9, 1.8, 0.03), [2.7, () => sound.boing()], [3.8, () => sound.pling()], [3.6, () => BUMM()]] },

    // ---------- 9. Die Schafe gewinnen! ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      dorfplatz(0.85);
      for (let i = 0; i < 4; i++) {   // 🎆 Feuerwerk über dem Dorf
        const p = ((zeit * 0.7 + i * 0.27) % 1), fx = 160 + i * 220, fy = 130 + (i % 2) * 50, fa = ['#ff6b6b', '#ffd166', '#4ade80', '#c9a0ff'][i];
        if (p > 0.3) for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2, d = (p - 0.3) * 120; ctx.fillStyle = fa; ctx.globalAlpha = 1 - p; ellipse(fx + Math.cos(a) * d, fy + Math.sin(a) * d, 4, 4); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
      [[F.bolle, 170, ''], [F.wolke, 300, ''], [F.kruemel, 430, '🛡️'], [F.socke, 690, '👃']].forEach(([f, x, e], j) => {
        const y = 475 - Math.abs(Math.sin(zeit * 7 + j)) * 30; trSchaf(x, y, f, 1.4, j < 3 ? 1 : -1); if (e) text(e, x, y - 72, 30, '#fff', 'center', false);
      });
      ctx.globalAlpha = 0.5; trSchaf(830, 420 + Math.sin(zeit * 3) * 10, F.lotte, 1.2, -1, false, true); ctx.globalAlpha = 1;   // Lotte jubelt als Geist mit
      const k = plopp(s, 0.1, 0.5); ctx.save(); ctx.translate(W / 2, 240); ctx.scale(k, k); text('🐑 SCHAFE GEWINNEN! 🎉', 0, 0, 54, '#4ade80'); ctx.restore();
      schneefall(50);
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05), ...SCHELLEN(0.4, 2.8, 0.025)] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['schleicher', 'beschuetzer', 'spuernase'], () => { dorfplatz(0.9); schneefall(60); }), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchWinter = { titel: '🎥 Winterdorf: Spuren im Schnee', trailer: true, szenen, musik };
})();
