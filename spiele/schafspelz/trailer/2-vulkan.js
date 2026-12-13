// 🎥 Match-Trailer: Vulkaninsel – Schlangenwolf, Tierarzt, Geier (Idee von Tobias)
// Mitspieler: 🐍 Socke (Schlangenwolf, lila) · 🩺 Bolle (Tierarzt, blau) · 🦅 Flocke (Geier, orange)
//             Wolke (gelb) · Krümel (grün) · Lotte (pink)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };
  const SAEURE_GRUEN = '#4ade80';

  // ===== 🌋 Die Vulkaninsel malen =====
  const himmel = (abend = 0, horizont = 340) => {   // Himmel + Meer am Horizont (abend = 0 … 1 wird es rot und dunkel)
    const g = ctx.createLinearGradient(0, 0, 0, horizont);
    g.addColorStop(0, mischFarbe('#5fb0e8', '#2a0f1f', abend)); g.addColorStop(1, mischFarbe('#ffd9a8', '#ff6b3d', abend));
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = mischFarbe('#fff3a0', '#ff8a3a', abend); ellipse(140, 130 + abend * 150, 36, 36); ctx.fill();   // Sonne
    ctx.fillStyle = mischFarbe('#2f8fc8', '#5a2030', abend); ctx.fillRect(-300, horizont - 22, W + 600, 30);   // Meer
    ctx.fillStyle = `rgba(255,255,255,${0.35 - abend * 0.2})`;
    for (let i = 0; i < 12; i++) ctx.fillRect((i * 97 + zeit * 14) % (W + 60) - 30, horizont - 16 + (i % 3) * 7, 26, 2);
  };
  const rauchWolke = (x, y, gr, abend) => {   // Dicker Rauch aus dem Krater
    for (let i = 0; i < 5; i++) {
      const p = (zeit * 0.12 + i / 5) % 1;
      ctx.fillStyle = `rgba(${abend > 0.5 ? '60,40,45' : '110,100,100'},${0.55 * (1 - p)})`;
      ellipse(x + Math.sin(i * 2 + zeit * 0.5) * 20 * gr + p * 70 * gr, y - p * 150 * gr, (22 + p * 50) * gr, (18 + p * 36) * gr); ctx.fill();
    }
  };
  const vulkan = (x, y, gr = 1, abend = 0) => {   // Der große Vulkan mit glühenden Lava-Streifen
    const h = 240 * gr, oben = 40 * gr, unten = 250 * gr;
    rauchWolke(x, y - h, gr, abend);
    ctx.fillStyle = mischFarbe('#4a3434', '#2a1a1c', abend);
    ctx.beginPath(); ctx.moveTo(x - unten, y); ctx.lineTo(x - oben, y - h); ctx.lineTo(x + oben, y - h); ctx.lineTo(x + unten, y); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';   // Schattenseite
    ctx.beginPath(); ctx.moveTo(x + 5 * gr, y - h); ctx.lineTo(x + oben, y - h); ctx.lineTo(x + unten, y); ctx.lineTo(x + 40 * gr, y); ctx.fill();
    // Krater glüht
    ctx.save(); ctx.shadowColor = '#ff6b1a'; ctx.shadowBlur = 30 * gr;
    ctx.fillStyle = '#ff7a1a'; ellipse(x, y - h, oben, 9 * gr); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ellipse(x, y - h, oben * 0.6, 5 * gr); ctx.fill();
    // Lava-Streifen laufen runter
    ctx.strokeStyle = '#ff6b1a'; ctx.lineCap = 'round';
    for (const [dx, lang, dicke] of [[-22, 0.55, 7], [10, 0.8, 9], [26, 0.4, 6]]) {
      ctx.lineWidth = dicke * gr; ctx.beginPath(); ctx.moveTo(x + dx * gr, y - h + 4 * gr);
      for (let k = 0; k <= 1.001; k += 0.1) ctx.lineTo(x + dx * gr * (1 + k * 3) + Math.sin(k * 9 + dx) * 8 * gr, y - h + k * h * lang);
      ctx.stroke();
    }
    ctx.restore();
  };
  const palme = (x, y, gr = 1, neig = 1, abend = 0) => {   // 🌴 Palme (neig = nach links/rechts gebogen)
    ctx.strokeStyle = mischFarbe('#8a5a2b', '#3a2416', abend); ctx.lineWidth = 14 * gr; ctx.lineCap = 'round';
    const tx = x + 40 * gr * neig, ty = y - 190 * gr;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5 * gr * neig, y - 110 * gr, tx, ty); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2 * gr;   // Ringe am Stamm
    for (let i = 1; i < 8; i++) { const k = i / 8, px = x + (tx - x) * k * k, py = y + (ty - y) * k; ctx.beginPath(); ctx.moveTo(px - 7 * gr, py); ctx.lineTo(px + 7 * gr, py - 3 * gr); ctx.stroke(); }
    const wind = Math.sin(zeit * 1.6 + x) * 0.06;
    ctx.fillStyle = mischFarbe('#2f9a3a', '#163a1e', abend);
    for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3, 0.2, -3.2]) {   // Blätter
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(a + wind);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(50 * gr, -22 * gr, 100 * gr, 18 * gr); ctx.quadraticCurveTo(50 * gr, 2 * gr, 0, 6 * gr); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = mischFarbe('#6b4a2a', '#2a1a10', abend); for (const [dx, dy] of [[-7, 6], [6, 8], [0, 12]]) { ellipse(tx + dx * gr, ty + dy * gr, 7 * gr, 7 * gr); ctx.fill(); }   // Kokosnüsse
  };
  const fels = (x, y, gr = 1, abend = 0) => {   // 🪨 Basaltfels mit glühenden Rissen
    ctx.fillStyle = mischFarbe('#3a3034', '#1e181a', abend);
    ctx.beginPath(); ctx.moveTo(x - 90 * gr, y); ctx.lineTo(x - 70 * gr, y - 90 * gr); ctx.lineTo(x - 20 * gr, y - 130 * gr); ctx.lineTo(x + 40 * gr, y - 115 * gr); ctx.lineTo(x + 85 * gr, y - 60 * gr); ctx.lineTo(x + 95 * gr, y); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(x - 70 * gr, y - 90 * gr); ctx.lineTo(x - 20 * gr, y - 130 * gr); ctx.lineTo(x - 10 * gr, y - 60 * gr); ctx.fill();
    ctx.save(); ctx.shadowColor = '#ff6b1a'; ctx.shadowBlur = 10; ctx.strokeStyle = `rgba(255,${120 + Math.sin(zeit * 3 + x) * 40},40,0.9)`; ctx.lineWidth = 3 * gr;
    ctx.beginPath(); ctx.moveTo(x - 30 * gr, y - 110 * gr); ctx.lineTo(x - 10 * gr, y - 70 * gr); ctx.lineTo(x - 25 * gr, y - 40 * gr); ctx.lineTo(x - 5 * gr, y - 5 * gr);
    ctx.moveTo(x + 35 * gr, y - 95 * gr); ctx.lineTo(x + 20 * gr, y - 60 * gr); ctx.lineTo(x + 45 * gr, y - 30 * gr); ctx.stroke();
    ctx.restore();
  };
  const fackel = (x, y, abend = 0) => {   // 🔥 Tiki-Fackel
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 4, y - 90, 8, 90);
    ctx.fillStyle = '#a07a40'; ctx.fillRect(x - 8, y - 98, 16, 14);
    const g = ctx.createRadialGradient(x, y - 110, 2, x, y - 110, 70); g.addColorStop(0, `rgba(255,170,60,${0.25 + abend * 0.35})`); g.addColorStop(1, 'rgba(255,120,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 70, y - 180, 140, 140);
    for (const [f, b, h, o] of [['#ff5a1f', 9, 26, 0], ['#ffd23f', 5, 16, 2]]) {
      const fl = Math.sin(zeit * 14 + o + x) * 3;
      ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(x - b, y - 98); ctx.quadraticCurveTo(x - b, y - 98 - h * 0.6, x + fl, y - 98 - h); ctx.quadraticCurveTo(x + b, y - 98 - h * 0.6, x + b, y - 98); ctx.fill();
    }
  };
  const tiki = (x, y, gr = 1) => {   // 🗿 Holz-Tiki mit Gesicht
    ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
    ctx.fillStyle = '#8a5a2b'; rundesRechteck(-22, -120, 44, 120, 10); ctx.fill();
    ctx.fillStyle = '#5e3c1c'; ctx.fillRect(-22, -64, 44, 6);
    ctx.fillStyle = '#ffd166'; ellipse(-9, -96, 6, 7); ctx.fill(); ellipse(9, -96, 6, 7); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ellipse(-9, -95, 3, 4); ctx.fill(); ellipse(9, -95, 3, 4); ctx.fill();
    ctx.fillStyle = '#2a1a10'; rundesRechteck(-12, -82, 24, 9, 4); ctx.fill();
    ctx.fillStyle = '#4ade80'; dreieck(-22, -120, 0, -150, 22, -120);
    ctx.restore();
  };
  const boden = (abend = 0, y = 340, farbe = '#4e7d3a') => {   // Dschungel-Boden
    ctx.fillStyle = mischFarbe(farbe, '#1e2a16', abend); ctx.fillRect(-300, y, W + 600, H + 300);
    ctx.fillStyle = mischFarbe('#3f6b2e', '#141e10', abend);
    for (let i = 0; i < 30; i++) { const gx = (i * 131) % W, gy = y + 20 + (i * 67) % 200; dreieck(gx, gy, gx + 5, gy - 12, gx + 10, gy); }
  };
  const lavaFluss = (y, h = 44, bruecke = null) => {   // 🔥 Lavafluss quer durchs Bild (bruecke = x der Steinbrücke)
    const g = ctx.createLinearGradient(0, y - 60, 0, y);   // Glühen darüber
    g.addColorStop(0, 'rgba(255,100,30,0)'); g.addColorStop(1, 'rgba(255,100,30,0.35)');
    ctx.fillStyle = g; ctx.fillRect(-300, y - 60, W + 600, 60);
    ctx.fillStyle = '#e0461a'; ctx.fillRect(-300, y, W + 600, h);
    ctx.fillStyle = '#ff8a2a';
    for (let i = 0; i < 14; i++) { const lx = ((i * 89 + zeit * 40) % (W + 120)) - 60; ellipse(lx, y + 10 + (i % 3) * 11, 30, 5); ctx.fill(); }
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 9; i++) { const lx = ((i * 131 + zeit * 55) % (W + 80)) - 40; ellipse(lx, y + 16 + (i % 2) * 12, 12, 3); ctx.fill(); }
    ctx.fillStyle = 'rgba(50,20,15,0.8)';   // Schwimmende Kruste
    for (let i = 0; i < 6; i++) { const lx = ((i * 173 + zeit * 30) % (W + 80)) - 40; ellipse(lx, y + 22, 14, 4); ctx.fill(); }
    ctx.fillStyle = '#2b2024'; ctx.fillRect(-300, y - 4, W + 600, 6); ctx.fillRect(-300, y + h - 2, W + 600, 6);   // Felsufer
    if (bruecke != null) {   // 🪨 Steinbrücke
      ctx.fillStyle = '#7a6a5c'; ctx.fillRect(bruecke - 60, y - 6, 120, h + 12);
      ctx.strokeStyle = '#5a4a40'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(bruecke - 60, y + 4 + i * (h / 4)); ctx.lineTo(bruecke + 60, y + 4 + i * (h / 4)); ctx.stroke(); }
      ctx.fillStyle = '#5a4a40'; ctx.fillRect(bruecke - 66, y - 10, 10, h + 20); ctx.fillRect(bruecke + 56, y - 10, 10, h + 20);
    }
  };
  const funkenFlug = (abend = 0) => {   // Glühende Funken steigen auf
    for (let i = 0; i < 18; i++) {
      const p = (zeit * 0.25 + i * 0.137) % 1;
      ctx.fillStyle = `rgba(255,${150 + (i % 3) * 40},60,${(0.4 + abend * 0.5) * (1 - p)})`;
      ctx.fillRect((i * 211 + Math.sin(zeit + i) * 20) % W, 540 - p * 460, 3, 3);
    }
  };
  // Ganze Insel-Bilder
  const insel = (abend = 0, opt = {}) => {   // Treffpunkt: Vulkan hinten, Palmen, Lavafluss vorne
    himmel(abend);
    vulkan(opt.vx ?? 700, 340, opt.vgr ?? 1.0, abend);
    boden(abend);
    palme(70, 400, 1.0, 1, abend); palme(905, 395, 0.95, -1, abend);
    if (opt.fackeln !== false) { fackel(190, 380, abend); fackel(780, 380, abend); }
    if (opt.lava) lavaFluss(opt.lava, 40, opt.bruecke ?? null);
    funkenFlug(abend);
  };
  const quelle = (x, y) => {   // ♨️ Heiße Quelle: dampfendes Becken
    ctx.fillStyle = '#5a4a44'; ellipse(x, y, 150, 40); ctx.fill();
    ctx.fillStyle = '#4fd1c5'; ellipse(x, y, 132, 31); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(x - 40, y - 6, 50, 7); ctx.fill();
    for (let i = 0; i < 6; i++) { const p = (zeit * 0.4 + i / 6) % 1; ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - p)})`; ellipse(x - 100 + i * 40 + Math.sin(zeit + i) * 8, y - 20 - p * 110, 16 + p * 20, 12 + p * 14); ctx.fill(); }
  };
  const ausgrabung = (abend = 0) => {   // 🦴 Ausgrabung: Sand mit einem Dino-Skelett
    himmel(abend); vulkan(820, 340, 0.75, abend); boden(abend, 340, '#c9a46a');
    ctx.fillStyle = mischFarbe('#b08a52', '#5a4028', abend); ellipse(470, 520, 300, 34); ctx.fill();   // Grube
    // Dino-Skelett (Wirbel + Rippen + Kopf)
    ctx.save(); ctx.globalAlpha = 0.9;
    for (let i = 0; i < 9; i++) zeichneKnochen(300 + i * 40, 505 - Math.sin(i / 8 * Math.PI) * 16, 0.45, 1.57);
    ctx.fillStyle = '#f3ecd8'; rundesRechteck(640, 478, 56, 32, 12); ctx.fill(); ctx.fillStyle = '#5a4028'; ellipse(668, 490, 6, 6); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(150, 380, 8, 60); ctx.fillStyle = '#d8c8a8'; rundesRechteck(110, 360, 90, 32, 6); ctx.fill();
    text('🦴 Ausgrabung', 155, 376, 13, '#5a3a1e', 'center', false);
    tiki(860, 470, 0.8);
  };
  const wasserfall = (abend = 0) => {   // 💧 Wasserfall an einer Felswand
    himmel(abend); boden(abend);
    ctx.fillStyle = mischFarbe('#3a3034', '#1e181a', abend); ctx.fillRect(-300, 90, 500, 380);
    ctx.fillStyle = '#6fc3ff'; ctx.fillRect(60, 90, 90, 380);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 8; i++) ctx.fillRect(66 + i * 11, ((zeit * 300 + i * 50) % 380) + 90, 3, 40);
    ctx.fillStyle = '#4aa8e0'; ellipse(105, 480, 160, 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 6; i++) { ellipse(40 + i * 26, 470 + Math.sin(zeit * 6 + i) * 3, 12, 6); ctx.fill(); }
    palme(880, 420, 1.0, -1, abend); fels(700, 420, 0.7, abend);
  };
  const augeRot = (x, y, gr, r = 1) => {   // 🔴 Böses Auge (auch für Schafe, die nach links gucken)
    const k = trKopf(x, y, gr, r); ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff2a2a';
    ellipse(k.x + 6 * gr * r, k.y - 2 * gr, 3 * gr, 2 * gr); ctx.fill(); ctx.restore();
  };
  const augeGold = (x, y, gr, r = 1) => {   // 🟡 Geier-Blick
    const k = trKopf(x, y, gr, r); ctx.save(); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 16; ctx.fillStyle = '#ffd23f';
    ellipse(k.x + 6 * gr * r, k.y - 2 * gr, 3 * gr, 2 * gr); ctx.fill(); ctx.restore();
  };
  const name = trName;
  // 🐍 Die Wolle löst sich auf: stufe 0 = normal, 1 = ein bisschen, 2 = ganz viel, 3 = nur noch Knochen
  const saeureWolle = (x, y, farbe, gr, stufe, s, schild = true) => {
    saeurePfuetze(x, y + 8 * gr, (30 + stufe * 10) * gr, s);
    if (stufe < 3) {
      ctx.save(); ctx.translate(x, y); ctx.scale(stufe === 2 ? 1.25 : 1, stufe === 2 ? 0.55 : 1); ctx.translate(-x, -y);
      ctx.globalAlpha = stufe === 2 ? 0.8 : 1;
      vWolleHaufen(x, y, mischFarbe(farbe, '#7bd389', stufe * 0.3), gr * (stufe === 1 ? 0.9 : stufe === 2 ? 0.75 : 1));
      ctx.restore();
      ctx.fillStyle = 'rgba(40,140,60,0.75)';   // grüne Löcher
      for (let i = 0; i < stufe * 2; i++) { ellipse(x + (-12 + i * 8) * gr, y + (-2 + (i % 2) * 6) * gr, (2 + stufe) * gr, (1.5 + stufe) * gr); ctx.fill(); }
    } else zeichneKnochen(x, y, 0.8 * gr, 0.3);
    if (schild && stufe > 0) text(`🐍 ${['', '1/3', '2/3', '🦴'][stufe]}`, x, Math.min(y + 34 * gr, 516), 14 * Math.min(1.6, gr), '#c8ffb0');
  };
  const spucke = (x0, y0, x1, y1, k, bogen = 90) => {   // 🟢 Säure-Spucke fliegt im Bogen
    const x = vMisch(x0, x1, k), y = vMisch(y0, y1, k) - Math.sin(k * Math.PI) * bogen;
    ctx.save(); ctx.shadowColor = SAEURE_GRUEN; ctx.shadowBlur = 20; ctx.fillStyle = SAEURE_GRUEN; ellipse(x, y, 15, 11); ctx.fill(); ctx.restore();
    for (let i = 1; i < 6; i++) { const kk = Math.max(0, k - i * 0.04), tx = vMisch(x0, x1, kk), ty = vMisch(y0, y1, kk) - Math.sin(kk * Math.PI) * bogen; ctx.fillStyle = `rgba(74,222,128,${0.5 - i * 0.08})`; ellipse(tx, ty, 11 - i, 8 - i); ctx.fill(); }
  };
  const zunge = (x, y, s) => {   // 👅 Gespaltene Schlangenzunge
    ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const l = 10 + Math.abs(Math.sin(s * 14)) * 14;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l, y); ctx.lineTo(x - l - 6, y - 5); ctx.moveTo(x - l, y); ctx.lineTo(x - l - 6, y + 5); ctx.stroke();
  };
  const geierZaehler = (x, y, n, gr = 1, blink = false) => {   // 🦅 Wolle: 🧶🧶⬜ 2/3
    ctx.fillStyle = 'rgba(40,20,10,0.75)'; rundesRechteck(x - 150 * gr, y - 26 * gr, 300 * gr, 52 * gr, 14 * gr); ctx.fill();
    ctx.strokeStyle = blink ? `rgba(255,179,71,${0.6 + Math.sin(zeit * 12) * 0.4})` : '#c08457'; ctx.lineWidth = 3; rundesRechteck(x - 150 * gr, y - 26 * gr, 300 * gr, 52 * gr, 14 * gr); ctx.stroke();
    text('🦅', x - 118 * gr, y, 28 * gr, '#fff', 'center', false);
    text([0, 1, 2].map(i => i < n ? '🧶' : '⬜').join(' '), x - 10 * gr, y, 26 * gr, '#fff', 'center', false);
    text(`${n}/3`, x + 112 * gr, y, 24 * gr, n >= 2 ? '#ffb347' : '#fff');
  };
  const belebenKnopf = (gedrueckt) => {   // 🩺 Der Fähigkeits-Knopf (wie im Spiel)
    const bx = W - 95, by = H - TRAILER_BALKEN - 62;
    ctx.fillStyle = gedrueckt ? '#ffffff' : 'rgba(20,20,40,0.8)'; ellipse(bx, by, gedrueckt ? 42 : 46, gedrueckt ? 42 : 46); ctx.fill();
    ctx.strokeStyle = '#ff8fa3'; ctx.lineWidth = 4; ellipse(bx, by, 46, 46); ctx.stroke();
    text('🩺', bx, by - 7, 30, '#fff', 'center', false);
    text('Q: Beleben', bx, by + 26, 12, gedrueckt ? '#1b1f3a' : '#fff', 'center', !gedrueckt);
  };
  const ortSchild = (t) => {   // Kleines Schild oben links: Wo sind wir?
    ctx.font = 'bold 16px system-ui, sans-serif'; const b = ctx.measureText(t).width + 26;
    ctx.fillStyle = 'rgba(30,15,10,0.7)'; rundesRechteck(18, 76, b, 30, 10); ctx.fill();
    text(t, 18 + b / 2, 91, 16, '#ffd9a8', 'center', false);
  };
  const lavaHintergrund = s => { insel(0.95, { lava: 520 }); };   // Für die End-Karte
  const karte = trKarte;

  // ===== Die Geschichte =====
  const INSEL_MUSIK = (t0, dauer, laut = 0.045) => {   // 🏝️ Hüpfende Insel-Melodie (wie eine Marimba)
    const noten = [392, 523, 659, 523, 587, 494, 392, 0, 440, 523, 659, 784, 659, 523, 587, 0];
    const m = [];
    for (let t = t0, i = 0; t < t0 + dauer - 0.15; t += 0.2, i++) m.push([t, () => { const h = noten[i % 16]; if (h) ton(h, 0, 0.16, 'triangle', laut); if (i % 2 === 0) ton(98, 0, 0.1, 'sine', 0.18, 60); }]);
    return m;
  };
  const GRUMMEL = () => { ton(42, 0, 1.4, 'sawtooth', 0.07, 30); rauschen(1.2, 220, 60, 0.22); };   // 🌋 Der Vulkan grummelt
  const GEIER_SCHREI = () => ton(1800, 0, 0.8, 'sine', 0.06, 850);

  const teile = [
    // ---------- 1. Das Match beginnt auf der Vulkaninsel ----------
    { szene: { dauer: 3.4, malen(s) {
      insel(0, { vx: 640 });
      trGlockenPfahl(W / 2, 430, s < 1.4);
      [['Lotte', F.lotte, 120], ['Bolle', F.bolle, 235], ['Wolke', F.wolke, 355], ['Krümel', F.kruemel, 605], ['Socke', F.socke, 725], ['Flocke', F.flocke, 840]].forEach(([n, f, x], j) => {
        const y = 480 + (j % 2) * 22 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.15, x < W / 2 ? 1 : -1); name(n, x, y - 62);
      });
      if (s > 0.8) { const k = huepfRein(vPhase(s, 0.8, 1.2)); ctx.save(); ctx.translate(W / 2 - 150, 150); ctx.scale(k, k); ctx.rotate(-0.04); text('🌋 NEUES SPIEL!', 0, 0, 50, '#ffd166'); text('auf der Vulkaninsel', 0, 50, 24, '#ffffff'); ctx.restore(); }
    } }, toene: [[0.1, () => sound.glocke()], [0.3, GRUMMEL], ...INSEL_MUSIK(0.6, 2.8)] },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // Pssst … zwei Geheimnisse
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 380, 0, 540); g.addColorStop(0, 'rgba(255,90,30,0)'); g.addColorStop(1, 'rgba(255,90,30,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 380, W, 160);
      trailerTitel('Pssst …', 120, s, 28, '#bbbbbb');
      if (s > 0.6) trailerTitel('Einer von euch ist ein WOLF 🐺', 175, s - 0.6, 32, '#ff6b6b');
      if (s > 1.9) trailerTitel('… und einer will nur WOLLE fressen 🦅', 230, s - 1.9, 26, '#ffb347');
      [F.lotte, F.bolle, F.wolke, F.kruemel, F.socke, F.flocke].forEach((f, i) => {
        const x = 130 + i * 140; trSchaf(x, 450, '#15151c', 1.3, 1);
        if (i === 4 && s > 0.9) augeRot(x, 450, 1.3);
        if (i === 5 && s > 2.1) augeGold(x, 450, 1.3);
      });
    } }, toene: [[0.1, () => DROHN(3.1)], [0.9, () => fressTon.knurren()], [2.1, GEIER_SCHREI]] },
    // ---------- 2. Bei der Ausgrabung: Socke zeigt, was sie kann ----------
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {
      ausgrabung(0.1); ortSchild('🦴 Bei der Ausgrabung');
      const hau = Math.sin(s * 10) > 0;   // Krümel hämmert Dino-Knochen frei
      trSchaf(320, 470, F.kruemel, 1.7, 1);
      vHammer(395, 470, hau ? -0.2 : -1.0, 0.6);
      name('Krümel', 320, 395);
      if (s > 0.2 && s < 1.6) vBlase(320, 380, 'Ein echter Dino! 🦕', 16);
      fels(700, 500, 1.1, 0.1);
      const raus = vPhase(s, 1.2, 1.8);   // Socke guckt hinter dem Felsen vor
      if (raus > 0) { trSchaf(760 - raus * 70, 470, F.socke, 1.4, -1); augeRot(760 - raus * 70, 470, 1.4, -1); if (s > 1.9) zunge(690 - raus * 70 + 30, 456, s); }
      fels(780, 510, 0.8, 0.1);
      if (s > 1.9) { ctx.globalAlpha = vPhase(s, 1.9, 2.3); text('Tssssss …', W / 2, 170, 40, '#4ade80'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, () => DROHN(3)], ...[0.3, 0.6, 0.9, 1.2].map(z => [z, () => sound.klopf()]), [1.9, () => fressTon.zischen(1.0)]] },
    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {   // PTUI! – SPLATSCH!
      ausgrabung(0.1);
      const SX = 300, SY = 470;
      trSchaf(690, 470, F.socke, 1.5, -1); augeRot(690, 470, 1.5, -1);
      if (s < 0.5) { const g = ctx.createRadialGradient(650, 450, 2, 650, 450, 40); g.addColorStop(0, 'rgba(120,255,120,0.9)'); g.addColorStop(1, 'rgba(120,255,120,0)'); ctx.fillStyle = g; ellipse(650, 450, 40, 40); ctx.fill(); }
      if (s > 0.4 && s < 1.1) { spucke(650, 450, SX + 10, SY - 20, vPhase(s, 0.4, 1.1)); text('PTUI!', 640, 360, 44, '#9be89b'); }
      if (s < 1.1) trSchaf(SX, SY, F.kruemel, 1.5, 1);
      else if (s < 1.8) {   // Krümel wird grün und schmilzt
        const k = vPhase(s, 1.1, 1.8);
        saeurePfuetze(SX, SY + 25, 50 + k * 30, s);
        ctx.save(); ctx.translate(SX, SY + 30); ctx.scale(1 + k * 0.4, 1 - k * 0.7); ctx.translate(-SX, -(SY + 30));
        trSchaf(SX + Math.sin(s * 50) * 2, SY, mischFarbe(F.kruemel, '#7bd389', k), 1.5, 1); ctx.restore();
        text('SPLATSCH!', SX, SY - 120, 46, SAEURE_GRUEN);
      } else saeureWolle(SX, SY + 10, F.kruemel, 1.5, 1, s);
      if (s > 1.1 && s < 1.35) { ctx.fillStyle = `rgba(160,255,160,${0.7 * (1 - (s - 1.1) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
      if (s > 2.0) text('😏', 735, 360, 36, '#fff', 'center', false);
    } }, toene: [[0.4, () => fressTon.ptui()], [1.1, () => { fressTon.platsch(); fressTon.zischen(1.2); BUMM(); }]] },
    { szene: trBanner('schlange', F.socke), toene: bannerMusik(0) },
    { szene: trDeineRolle('schlange', F.socke, 2.6), toene: rolleMusik(0, 'schlange') },
    // ---------- 3. Wer kommt da? Flocke riecht Wolle … ----------
    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {
      ausgrabung(0.15);
      saeureWolle(330, 480, F.kruemel, 1.5, 2, s);
      text('🐍💨', 880 + s * 40, 420, 34, '#fff', 'center', false);   // Socke ist schon weg
      const x = vMisch(820, 560, vPhase(s, 0.2, 1.4));
      trSchaf(x, 470, F.flocke, 1.5, -1, s > 0.2 && s < 1.4); augeGold(x, 470, 1.5, -1); name('Flocke', x, 395);
      if (s > 1.4) vBlase(x - 30, 390, 'Ooooh … WOLLE! 🤤', 18);
      if (s > 1.6) { ctx.fillStyle = '#8fd3ff'; const p = (s * 2) % 1; ellipse(x - 52, 452 + p * 30, 3, 5); ctx.fill(); }   // Sabber-Tropfen
    } }, toene: [[0.2, () => sound.trippel()], [1.4, () => sound.schnuppern()], [2.0, GEIER_SCHREI]] },
    { szene: trBanner('geier', F.flocke), toene: bannerMusik(0) },
    { szene: trDeineRolle('geier', F.flocke, 2.6), toene: rolleMusik(0, 'geier') },
    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {   // MAMPF – sauer, aber lecker
      ausgrabung(0.15);
      const weg = vPhase(s, 0.2, 1.2);
      if (weg < 1) { ctx.save(); ctx.globalAlpha = 1 - weg; saeureWolle(380, 480, F.kruemel, 1.5 * (1 - weg * 0.6), 2, s, false); ctx.restore(); }
      trSchaf(470 + Math.sin(s * 30) * (weg < 1 ? 3 : 0), 470, F.flocke, 1.6, -1); augeGold(470, 470, 1.6, -1);
      if (s > 0.2 && s < 1.2) { ctx.save(); ctx.translate(330, 330); ctx.rotate(-0.1); text('MAMPF! MAMPF!', 0, 0, 44, '#ffb347'); ctx.restore(); }
      if (s > 1.2 && s < 2.0) vBlase(450, 380, 'SAUER!! 😖', 22);
      if (s > 2.0) vBlase(450, 380, '… aber lecker 😋', 22);
      geierZaehler(W / 2, 120, s > 1.2 ? 1 : 0, 0.9);
    } }, toene: [[0.25, () => fressTon.mampf()], [0.55, () => fressTon.mampf()], [0.85, () => fressTon.mampf()], [1.2, () => { sound.pling(); sound.bonk(); }], [2.0, () => fressTon.ruelps()]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // Später am Wasserfall – Socke war wieder da!
      wasserfall(0.35); ortSchild('💧 Später, am Wasserfall …');
      const weg = vPhase(s, 0.5, 1.4);
      if (weg < 1) { ctx.save(); ctx.globalAlpha = 1 - weg; saeureWolle(480, 480, F.lotte, 1.4, 1, s); ctx.restore(); }
      trSchaf(570, 470, F.flocke, 1.5, -1); augeGold(570, 470, 1.5, -1);
      if (s > 0.5 && s < 1.4) text('MAMPF!', 430, 360, 44, '#ffb347');
      geierZaehler(W / 2, 140, s > 1.4 ? 2 : 1, 1.0, s > 1.4);
      if (s > 1.5) { ctx.globalAlpha = vPhase(s, 1.5, 1.9); text('Noch EINE Wolle – dann gewinnt der Geier! 😈', W / 2 + 60, 215, 26, '#ffb347'); ctx.globalAlpha = 1; }
    } }, toene: [[0.5, () => fressTon.mampf()], [0.8, () => fressTon.mampf()], [1.4, () => { BUMM(); GEIER_SCHREI(); }]] },
    // ---------- 4. Wolke an der Heißen Quelle ----------
    { szene: { dauer: 2.4, harterSchnitt: true, malen(s) {
      himmel(0.45); vulkan(760, 340, 0.8, 0.45); boden(0.45); quelle(330, 470); ortSchild('♨️ Bei der Heißen Quelle');
      const SX = 360, SY = 450;
      trSchaf(760, 470, F.socke, 1.5, -1); if (s > 0.2) augeRot(760, 470, 1.5, -1);
      if (s > 0.3 && s < 0.9) { spucke(720, 450, SX + 10, SY - 20, vPhase(s, 0.3, 0.9)); text('PTUI!', 700, 360, 40, '#9be89b'); }
      if (s < 0.9) { trSchaf(SX, SY, F.wolke, 1.4, 1); name('Wolke', SX, SY - 70); if (s < 0.6) vBlase(SX, SY - 80, 'So schön warm hier ☺️', 15); }
      else {
        const k = vPhase(s, 0.9, 1.5);
        if (k < 1) { ctx.save(); ctx.translate(SX, SY + 30); ctx.scale(1 + k * 0.4, 1 - k * 0.7); ctx.translate(-SX, -(SY + 30)); trSchaf(SX, SY, mischFarbe(F.wolke, '#7bd389', k), 1.4, 1); ctx.restore(); }
        else saeureWolle(SX, SY + 15, F.wolke, 1.4, 1, s);
        text('SPLATSCH!', SX, SY - 110, 44, SAEURE_GRUEN);
      }
      if (s > 0.9 && s < 1.15) { ctx.fillStyle = `rgba(160,255,160,${0.7 * (1 - (s - 0.9) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
    } }, toene: [[0.1, () => fressTon.zischen(0.5)], [0.3, () => fressTon.ptui()], [0.9, () => { fressTon.platsch(); fressTon.zischen(1.2); BUMM(); }]] },
    // ---------- 5. Das WETTRENNEN um die Wolle ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      trRaum('#2a0f1f', '#120408');
      const panel = (px, malen) => { ctx.save(); ctx.beginPath(); rundesRechteck(px, 118, 300, 380, 16); ctx.clip(); malen(px); ctx.restore(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; rundesRechteck(px, 118, 300, 380, 16); ctx.stroke(); };
      const renn = (px, f, r, n) => {   // Ein Schaf rennt, die Palmen fliegen vorbei
        ctx.fillStyle = '#ff9a5a'; ctx.fillRect(px, 118, 300, 200); ctx.fillStyle = '#4e7d3a'; ctx.fillRect(px, 318, 300, 180);
        ctx.fillStyle = '#7a6a5c'; ctx.fillRect(px, 420, 300, 40);
        for (let i = 0; i < 3; i++) { const lx = px + ((i * 140 - s * 520 * r) % 420 + 420) % 420 - 60; palme(lx, 330, 0.6, -r, 0.3); }
        trSchaf(px + 150, 430, f, 1.6, r, true);
        for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 150 - r * (60 + i * 8), 380 + i * 14); ctx.lineTo(px + 150 - r * (110 + i * 8), 380 + i * 14); ctx.stroke(); }
      };
      panel(20, px => { renn(px, F.bolle, 1); text('Bolle 🏃‍♂️', px + 150, 150, 22, '#fff'); });
      const stufe = s < 1.4 ? 1 : s < 2.8 ? 2 : 3;
      panel(330, px => {
        ctx.fillStyle = '#2a4a2a'; ctx.fillRect(px, 118, 300, 380);
        ctx.fillStyle = '#4fd1c5'; ellipse(px + 150, 250, 120, 26); ctx.fill();
        saeureWolle(px + 150, 400, F.wolke, 1.8, stufe, s, false);
        text(`🐍 ${['', '1/3', '2/3', '🦴'][stufe]}`, px + 150, 470, 30, stufe === 3 ? '#ff6b6b' : '#c8ffb0');
        text('Wolkes Wolle', px + 150, 150, 22, '#fff');
      });
      panel(640, px => { renn(px, F.flocke, -1); text('Flocke 🦅 2/3', px + 150, 150, 22, '#ffb347'); });
      text('⏱️ WETTRENNEN UM DIE WOLLE!', W / 2, 90, 30, '#ffd166');
    } }, toene: [[0.1, () => sound.sprint()], ...[0.2, 0.6, 1.0, 1.4, 1.7, 2.0, 2.3, 2.6, 2.85, 3.1, 3.35, 3.6].map(z => [z, HERZ]), [1.4, () => fressTon.zischen(0.6)], [2.8, () => { fressTon.zischen(0.6); fressTon.klapper(); }]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Flocke ist zuerst da … aber dann!
      himmel(0.5); vulkan(760, 340, 0.8, 0.5); boden(0.5); quelle(250, 400);
      saeureWolle(480, 480, F.wolke, 1.6, 3, s);
      const fx = vMisch(780, 580, vPhase(s, 0, 0.6));
      trSchaf(fx, 470, F.flocke, 1.5, -1, s < 0.6); augeGold(fx, 470, 1.5, -1);
      if (s > 0.6 && s < 1.5) vBlase(fx - 20, 395, 'Der LETZTE Happen! 🤤', 17);
      const bx = vMisch(-120, 380, vPhase(s, 1.3, 1.8));
      if (s > 1.3) { trSchaf(bx, 475, F.bolle, 1.5, 1, s < 1.8); if (s < 1.9) for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 60 - i * 10, 450 + i * 14); ctx.lineTo(bx - 130 - i * 10, 450 + i * 14); ctx.stroke(); } }
      if (s > 1.5) { ctx.save(); ctx.translate(250, 200); ctx.rotate(-0.08); text('STOOOOPP!!', 0, 0, 52, '#6fe3ff'); ctx.restore(); }
      if (s > 1.8) belebenKnopf(s > 2.4);
    } }, toene: [[0.1, () => sound.trippel()], [0.6, () => sound.schnuppern()], [1.3, WUSCH], [1.5, () => sound.alarm()], [2.4, () => sound.klack()]] },
    { szene: trBanner('tierarzt', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('tierarzt', F.bolle, 2.6), toene: rolleMusik(0, 'tierarzt') },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // 💖 GERADE NOCH! Wolke lebt wieder
      himmel(0.5); vulkan(760, 340, 0.8, 0.5); boden(0.5); quelle(250, 400);
      const k = vPhase(s, 0.2, 1.0);
      const g = ctx.createRadialGradient(480, 440, 10, 480, 440, 300); g.addColorStop(0, `rgba(255,180,210,${0.7 * k})`); g.addColorStop(1, 'rgba(255,180,210,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (s < 1.0) saeureWolle(480, 480, F.wolke, 1.6, 3, s, false);
      else trSchaf(480, 470 - Math.sin(vPhase(s, 1.0, 1.5) * Math.PI) * 70, F.wolke, 1.6, 1);
      if (s > 1.2) text('💖', 480 + 10, 340 - Math.sin(zeit * 4) * 6, 46, '#fff', 'center', false);
      trSchaf(330, 475, F.bolle, 1.5, 1); text('🩺', 330, 385, 30, '#fff', 'center', false);
      trSchaf(640, 470, F.flocke, 1.5, -1);
      if (s > 1.0 && s < 1.6) text('KLAPP!', 640, 360, 34, '#fff');
      if (s > 1.6) vBlase(660, 395, 'Hä?! Meine Wolle?! 😳', 15);
      if (s > 1.2) { const k2 = huepfRein(vPhase(s, 1.2, 1.6)); ctx.save(); ctx.translate(W / 2, 170); ctx.scale(k2, k2); ctx.rotate(-0.04); text('GERADE NOCH! 💖', 0, 0, 54, '#ff8fa3'); ctx.restore(); }
    } }, toene: [[0.2, () => ton(523, 0, 1.0, 'sine', 0.08, 1047)], [1.0, () => { sound.geschafft(); BUMM(); }], [1.05, () => fressTon.klapper()], ...melodie(1.4, [523, 659, 784, 1047], 0.15, 'sine', 0.06)] },
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // Wolke weiß, wer es war → Glocke!
      insel(0.55, { vx: 640, fackeln: false });
      trGlockenPfahl(760, 470, s > 1.9);
      trSchaf(330, 480, F.wolke, 1.6, 1); name('Wolke', 330, 408);
      if (s < 1.9) {
        vBlase(330, 392, 'Ich weiß, wer es war …', 18);
        if (s > 0.6) {   // 💭 Erinnerung: Socke spuckt!
          ctx.fillStyle = 'rgba(255,255,255,0.92)'; ellipse(600, 240, 150, 85); ctx.fill();
          for (const [x, y, r] of [[460, 330, 14], [430, 360, 9]]) { ellipse(x, y, r, r); ctx.fill(); }
          ctx.save(); ctx.beginPath(); ellipse(600, 240, 140, 76); ctx.clip();
          ctx.fillStyle = '#3a1a2a'; ctx.fillRect(460, 160, 280, 170);
          trSchaf(660, 270, F.socke, 1.2, -1); augeRot(660, 270, 1.2, -1);
          trSchaf(520, 275, F.wolke, 1.1, 1);
          spucke(625, 255, 540, 262, (s * 1.3) % 1, 30);
          text('PTUI!', 600, 200, 22, '#9be89b');
          ctx.restore();
        }
      } else {
        vBlase(330, 392, 'Es war SOCKE! 🐍', 22);
        const k = huepfRein(vPhase(s, 1.9, 2.3)); ctx.save(); ctx.translate(W / 2, 160); ctx.scale(k, k); text('🔔 HERDEN-TREFFEN!', 0, 0, 54, '#ffd166'); ctx.restore();
      }
    } }, toene: [[0.6, () => sound.hmm()], [1.9, () => { sound.glocke(); BUMM(); }], [2.6, () => sound.glocke()]] },
    // ---------- 6. Herden-Treffen ----------
    { szene: { dauer: 4.4, harterSchnitt: true, malen(s) {
      trTreffenRaum('Wer ist der Wolf?');
      ctx.fillStyle = 'rgba(255,90,30,0.15)'; ctx.fillRect(0, 470, W, 70);
      karte(120, 160, 'Socke', F.socke, { leuchten: s > 2.9 }); karte(395, 160, 'Wolke', F.wolke); karte(670, 160, 'Bolle', F.bolle);
      karte(120, 330, 'Flocke', F.flocke); karte(395, 330, 'Lotte', F.lotte, { tot: true }); karte(670, 330, 'Krümel', F.kruemel, { tot: true });
      if (s > 0.3 && s < 1.5) vBlase(205, 170, 'Ich war beim Vulkan! 😇', 15);
      if (s > 1.5 && s < 2.9) vBlase(480, 170, 'Du hast mich ANGESPUCKT! 🤢', 15);
      if (s > 2.9) vBlase(755, 170, 'Stimmt! Ich hab Wolke gerettet 🩺', 15);
      if (s > 3.3) text('😒 Hunger …', 205, 470, 15, '#ffb347');
    } }, toene: [[0.3, () => sound.klack()], [1.5, () => sound.klack()], [2.9, () => sound.klack()], [3.3, () => fressTon.knurren()]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // Alle stimmen für Socke
      trTreffenRaum('Wer ist der Wolf?');
      const st = Math.floor(vPhase(s, 0.2, 1.2) * 3.99);
      karte(120, 160, 'Socke', F.socke, { stimmen: st, rot: s > 1.4, leuchten: true }); karte(395, 160, 'Wolke', F.wolke); karte(670, 160, 'Bolle', F.bolle);
      karte(120, 330, 'Flocke', F.flocke); karte(395, 330, 'Lotte', F.lotte, { tot: true }); karte(670, 330, 'Krümel', F.kruemel, { tot: true });
      if (s > 1.4) { text('😳', 300, 200, 40, '#fff', 'center', false); augeRot(180, 238, 0.9); }
    } }, toene: [[0.3, () => sound.klack()], [0.6, () => sound.klack()], [0.9, () => sound.klack()], [1.4, () => BUMM()]] },
    // ---------- 7. Ab in die Lava! ----------
    { szene: { dauer: 4.4, harterSchnitt: true, malen(s) {
      himmel(0.85, 300); vulkan(720, 300, 0.85, 0.85);
      const lavaY = 470;
      ctx.fillStyle = '#2b1a18';   // Kraterwand hinten
      ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(140, 300); ctx.lineTo(330, 325); ctx.lineTo(560, 290); ctx.lineTo(760, 320); ctx.lineTo(960, 295); ctx.lineTo(960, 480); ctx.lineTo(0, 480); ctx.fill();
      ctx.fillStyle = '#3d2622';
      ctx.beginPath(); ctx.moveTo(0, 390); ctx.lineTo(260, 370); ctx.lineTo(520, 395); ctx.lineTo(760, 365); ctx.lineTo(960, 385); ctx.lineTo(960, 480); ctx.lineTo(0, 480); ctx.fill();
      rauchWolke(820, 420, 0.8, 1); rauchWolke(620, 430, 0.6, 1);
      const lg = ctx.createLinearGradient(0, lavaY - 80, 0, lavaY); lg.addColorStop(0, 'rgba(255,90,30,0)'); lg.addColorStop(1, 'rgba(255,90,30,0.5)'); ctx.fillStyle = lg; ctx.fillRect(0, lavaY - 80, W, 80);
      ctx.fillStyle = '#e0461a'; ctx.fillRect(0, lavaY, W, H - lavaY);   // Lavasee
      ctx.fillStyle = '#ff8a2a'; for (let i = 0; i < 16; i++) { const lx = ((i * 89 + zeit * 30) % (W + 120)) - 60; ellipse(lx, lavaY + 14 + (i % 4) * 16, 34, 6); ctx.fill(); }
      ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 8; i++) { const lx = ((i * 137 + zeit * 45) % (W + 80)) - 40; ellipse(lx, lavaY + 22 + (i % 3) * 18, 14, 3); ctx.fill(); }
      // Felsvorsprung mit der Herde
      ctx.fillStyle = '#3a2a26'; ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(330, 430); ctx.lineTo(300, 500); ctx.lineTo(250, 600); ctx.lineTo(0, 600); ctx.fill();
      ctx.fillStyle = '#4e3a34'; ctx.fillRect(0, 424, 332, 10);
      [[55, F.wolke], [150, F.bolle], [245, F.flocke]].forEach(([x, f]) => trSchaf(x, 398, f, 1.3, 1));
      // Die Planke
      const kipp = s > 1.6 ? begrenzt((s - 1.6) / 0.3, 0, 1) * 0.5 : 0;
      ctx.save(); ctx.translate(320, 428); ctx.rotate(kipp); ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, -7, 240, 14); ctx.restore();
      // Socke läuft raus … fällt … und SINKT
      const SX = 520;
      if (s < 1.75) {
        const x = vMisch(330, SX, vPhase(s, 0.1, 1.2));
        trSchaf(x + (s > 1.2 ? Math.sin(s * 40) * 2 : 0), 398, F.socke, 1.3, 1, s < 1.2); name('Socke', x, 340);
        if (s > 0.5) vBlase(x, 335, 'Ich will nicht in die Lava! 😢', 14);
      } else if (s < 2.15) {
        const f = s - 1.75; trSchaf(SX + f * 120, 398 + f * f * 900, F.socke, 1.3, 1);
      } else {
        const sink = vPhase(s, 2.15, 3.6), px = SX + 48;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, lavaY + 6); ctx.clip();
        trSchaf(px, lavaY - 14 + sink * 64, mischFarbe(F.socke, '#ff6b1a', sink * 0.6), 1.3, 1); ctx.restore();
        ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { const w = ((s - 2.15) * 0.8 + i * 0.5) % 1; ctx.globalAlpha = 1 - w; ellipse(px, lavaY + 4, 50 + w * 90, 7 + w * 10); ctx.stroke(); } ctx.globalAlpha = 1;
        if (s < 2.6) { for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + i * 0.08), f = (s - 2.15) * 2.2; ctx.fillStyle = i % 2 ? '#ffd23f' : '#ff6b1a'; ellipse(px + Math.cos(a) * 90 * f, lavaY + Math.sin(a) * 120 * f + 200 * f * f, 7, 7); ctx.fill(); } }
        if (s < 2.9) text('PLATSCH!', px + 40, 390 - (s - 2.15) * 30, 40, '#ffd166');
        if (s > 3.4) { for (let i = 0; i < 3; i++) { const p = (s * 1.5 + i / 3) % 1; ctx.fillStyle = `rgba(255,210,63,${1 - p})`; ellipse(px - 20 + i * 20, lavaY - p * 30, 5 + p * 5, 5 + p * 5); ctx.fill(); } text('blubb …', px + 70, 440, 20, '#ffd166'); }
      }
      if (s > 2.4) trailerTitel('Socke war der SCHLANGENWOLF 🐍🐺', 140, s - 2.4, 32, '#ffffff');
    } }, toene: [[0.1, () => DROHN(4.3)], [1.6, () => sound.knarz()], [2.15, () => sound.lavaPlatsch()], [2.4, () => BUMM()], [3.5, () => sound.blubb()], [3.85, () => sound.blubb()]] },
    // ---------- 8. Die Schafe gewinnen … ----------
    { szene: { dauer: 2.8, harterSchnitt: true, malen(s) {
      insel(0.65, { vx: 640 });
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); }
      [[F.bolle, 330, 1], [F.wolke, 480, -1]].forEach(([f, x, r], j) => trSchaf(x, 480 - Math.abs(Math.sin(zeit * 7 + j)) * 30, f, 1.6, r));
      text('🩺', 330, 370, 28, '#fff', 'center', false);
      ctx.globalAlpha = 0.5; trSchaf(170, 420 + Math.sin(zeit * 3) * 10, F.lotte, 1.2, 1, false, true); trSchaf(650, 410 + Math.cos(zeit * 3) * 10, F.kruemel, 1.2, -1, false, true); ctx.globalAlpha = 1;   // Geister jubeln mit
      const k = huepfRein(vPhase(s, 0.1, 0.5)); ctx.save(); ctx.translate(W / 2, 160); ctx.scale(k, k); text('🐑 SCHAFE GEWINNEN! 🎉', 0, 0, 54, '#4ade80'); ctx.restore();
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05)] },
    // ---------- 9. … und der Geier? ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      insel(0.75, { vx: 700, fackeln: false }); fackel(150, 470, 0.75);
      const GX = 450, GY = 425, kopf = trKopf(GX, GY, 2.0);
      trSchaf(GX, GY, F.flocke, 2.0, 1); augeGold(GX, GY, 2.0, 1);
      ctx.fillStyle = '#ffffff'; dreieck(kopf.x - 20, kopf.y + 34, kopf.x + 16, kopf.y + 34, kopf.x - 2, kopf.y + 64);   // Serviette
      ctx.fillStyle = '#8a5a2b'; rundesRechteck(290, 470, 380, 22, 6); ctx.fill(); ctx.fillRect(315, 490, 16, 48); ctx.fillRect(630, 490, 16, 48);   // Tisch
      ctx.fillStyle = '#ffffff'; ellipse(560, 468, 62, 12); ctx.fill(); ctx.fillStyle = '#e6e6e6'; ellipse(560, 468, 46, 8); ctx.fill();   // Leerer Teller
      text('🍴', 640, 450, 32, '#fff', 'center', false);
      geierZaehler(W / 2, 120, 2, 0.9);
      if (s < 1.6) { vBlase(kopf.x, kopf.y - 30, 'SO KNAPP!! 😭', 24); text('💧', kopf.x + 14, kopf.y + 4 + ((s * 1.5) % 1) * 20, 18, '#fff', 'center', false); }
      else {
        const k = vPhase(s, 1.6, 2.0);
        zeichneKnochen(vMisch(560, kopf.x + 34, k), vMisch(455, kopf.y + 22, k), 0.9, 0.3 + Math.sin(s * 20) * 0.12 * k);   // Er knabbert am Knochen
        if (s > 1.7) { vBlase(kopf.x, kopf.y - 30, '… na gut. Dann eben Knochen. 🦴', 20); text('KNABBER!', 700, 410, 20, '#ffd9a8'); }
      }
    } }, toene: [[0.2, () => sound.traurig()], [2.0, () => fressTon.krunsch()], [2.5, () => fressTon.krunsch()]] },
    // ---------- Ende ----------
    { szene: trEndKarte3(['schlange', 'tierarzt', 'geier'], lavaHintergrund), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchVulkan = { titel: '🎥 Vulkaninsel: Wettrennen um die Wolle', trailer: true, szenen, musik };
})();
