// 🎥 Match-Trailer: Bauernhof (Herbst-Abend) – Schlachter, Glücksschaf, Schäfer (Idee von Tobias)
// Mitspieler: 🔪 Flocke (Schlachter-Wolf, orange) · 🍀 Wolke (Glücksschaf, gelb) · 🧑‍🌾 Bolle (Schäfer, blau)
//             👃 Lotte (Spürnase, pink) · Krümel (grün) · Socke (lila)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };
  const BODEN_Y = 340;   // Hier fängt die Wiese an

  // ---------- Hintergrund: Bauernhof im HERBST ----------
  // abend: 0 = goldener Nachmittag, 0.5 = Abendrot, 1 = Mondnacht
  const drei = (a, b, c, k) => k < 0.5 ? mischFarbe(a, b, k * 2) : mischFarbe(b, c, (k - 0.5) * 2);
  function hof(abend = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, BODEN_Y);
    g.addColorStop(0, drei('#8ecbe8', '#5b3a78', '#141433', abend));
    g.addColorStop(1, drei('#ffe3a8', '#ff8a4a', '#3a2f5c', abend));
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    if (abend > 0.6) {   // Sterne + Mond
      ctx.fillStyle = `rgba(255,255,255,${(abend - 0.6) * 2})`;
      for (let i = 0; i < 45; i++) ctx.fillRect((i * 173) % W, 70 + (i * 61) % 220, 2, 2);
      ctx.fillStyle = 'rgba(245,240,200,0.15)'; ellipse(880, 125, 60, 60); ctx.fill();
      ctx.fillStyle = '#f5f0c8'; ellipse(880, 125, 34, 34); ctx.fill();
    }
    if (abend < 0.7) {   // Die Sonne geht unter
      const sy = 120 + abend * 260;
      ctx.fillStyle = mischFarbe('#fff1a8', '#ff5a2a', Math.min(1, abend * 1.4));
      ellipse(760, sy, 46, 46); ctx.fill();
    }
    // Wolken (rosa im Abendrot)
    ctx.fillStyle = `rgba(${abend > 0.4 ? '255,190,170' : '255,255,255'},${0.8 - abend * 0.5})`;
    for (const [x, y, gr] of [[150, 110, 1], [520, 85, 1.3], [820, 175, 0.8]]) { const xx = (x + zeit * 6) % (W + 140) - 70; ellipse(xx, y, 42 * gr, 15 * gr); ctx.fill(); ellipse(xx + 28 * gr, y - 9 * gr, 26 * gr, 14 * gr); ctx.fill(); }
    // Hügel in Herbstfarben (hinten heller, vorne dunkler)
    for (const [f, hy, amp, off] of [['#c98a3a', 300, 26, 0], ['#a2702e', 322, 18, 2]]) {
      ctx.fillStyle = drei(f, mischFarbe(f, '#4a2a3a', 0.45), mischFarbe(f, '#121228', 0.75), abend);
      ctx.beginPath(); ctx.moveTo(-10, BODEN_Y + 10);
      for (let x = -10; x <= W + 10; x += 20) ctx.lineTo(x, hy - Math.sin(x / 150 + off) * amp - Math.sin(x / 61 + off) * 6);
      ctx.lineTo(W + 10, BODEN_Y + 10); ctx.fill();
    }
    // Kleine bunte Bäume am Horizont
    for (let i = 0; i < 14; i++) {
      const x = 30 + i * 70 + (i % 3) * 9, y = 318 - Math.sin(x / 150 + 2) * 18;
      ctx.fillStyle = drei(['#d9822b', '#b8412b', '#e5a63a'][i % 3], '#6a3a3a', '#1d1d36', abend);
      ellipse(x, y - 10, 13, 15); ctx.fill();
    }
    // Wiese (herbstlich)
    const w = ctx.createLinearGradient(0, BODEN_Y, 0, H);
    w.addColorStop(0, drei('#a5b04a', '#7c7a3a', '#26302a', abend)); w.addColorStop(1, drei('#7f9a3a', '#5a5a2a', '#141c18', abend));
    ctx.fillStyle = w; ctx.fillRect(-300, BODEN_Y, W + 600, H);
    ctx.fillStyle = drei('#c98a3a', '#9a5a2a', '#3a2a2a', abend);   // Laub auf dem Boden
    for (let i = 0; i < 46; i++) { ellipse((i * 97) % W, 352 + (i * 53) % 170, 5, 2.5); ctx.fill(); }
  }
  // 🍂 Fallende Blätter (über allem)
  function blaetter(n = 18, wind = 1) {
    const farben = ['#e0712b', '#d9a12b', '#b8412b', '#e8c24a'];
    for (let i = 0; i < n; i++) {
      const x = ((i * 137 + zeit * 45 * wind + Math.sin(zeit * 1.3 + i) * 30) % (W + 60)) - 30;
      const y = ((zeit * 55 + i * 83) % (H + 60)) - 30;
      ctx.save(); ctx.translate(x, y); ctx.rotate(zeit * 2 + i);
      ctx.fillStyle = farben[i % 4]; ellipse(0, 0, 7, 3.5); ctx.fill(); ctx.restore();
    }
  }
  // 📍 Orts-Schild oben links (damit man weiß, wo wir sind)
  function ortSchild(name) {
    ctx.font = 'bold 18px system-ui, sans-serif';
    const b = ctx.measureText(name).width + 34;
    ctx.fillStyle = '#7a4a22'; rundesRechteck(18, 76, b, 34, 8); ctx.fill();
    ctx.strokeStyle = '#4a2a12'; ctx.lineWidth = 3; rundesRechteck(18, 76, b, 34, 8); ctx.stroke();
    text(name, 18 + b / 2, 93, 18, '#fff3d0', 'center', false);
  }
  // 🌬️ Windmühle (Flügel drehen sich)
  function muehle(x, y, gr = 1, dunkel = 0) {
    ctx.fillStyle = mischFarbe('#eadfc4', '#2a2640', dunkel);
    ctx.beginPath(); ctx.moveTo(x - 52 * gr, y); ctx.lineTo(x + 52 * gr, y); ctx.lineTo(x + 32 * gr, y - 165 * gr); ctx.lineTo(x - 32 * gr, y - 165 * gr); ctx.fill();
    ctx.fillStyle = mischFarbe('#cdbf9e', '#221f34', dunkel); ctx.fillRect(x - 46 * gr, y - 60 * gr, 92 * gr, 6 * gr);
    ctx.fillStyle = mischFarbe('#8a4a2a', '#2a1a22', dunkel);   // Dach
    ctx.beginPath(); ctx.moveTo(x - 40 * gr, y - 162 * gr); ctx.quadraticCurveTo(x, y - 230 * gr, x + 40 * gr, y - 162 * gr); ctx.fill();
    ctx.fillStyle = mischFarbe('#6b4226', '#1a1420', dunkel);   // Tür + Fenster
    ctx.beginPath(); ctx.moveTo(x - 15 * gr, y); ctx.lineTo(x - 15 * gr, y - 30 * gr); ctx.arc(x, y - 30 * gr, 15 * gr, Math.PI, 0); ctx.lineTo(x + 15 * gr, y); ctx.fill();
    ctx.fillStyle = dunkel > 0.5 ? '#ffd27a' : mischFarbe('#6b4226', '#1a1420', dunkel); ellipse(x, y - 105 * gr, 10 * gr, 10 * gr); ctx.fill();
    // Flügel
    const hx = x, hy = y - 175 * gr;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(zeit * 0.9);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = mischFarbe('#7a5230', '#1a1420', dunkel); ctx.fillRect(-3 * gr, 0, 6 * gr, 135 * gr);
      ctx.fillStyle = mischFarbe('#f6efe0', '#3a3650', dunkel); ctx.fillRect(3 * gr, 28 * gr, 24 * gr, 104 * gr);
      ctx.strokeStyle = mischFarbe('#a07a50', '#1a1420', dunkel); ctx.lineWidth = 2 * gr;
      for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(3 * gr, 28 * gr + k * 21 * gr); ctx.lineTo(27 * gr, 28 * gr + k * 21 * gr); ctx.stroke(); }
    }
    ctx.restore();
    ctx.fillStyle = mischFarbe('#4a3220', '#120e18', dunkel); ellipse(hx, hy, 9 * gr, 9 * gr); ctx.fill();
  }
  // 🍎 Apfelbaum im Herbst
  function apfelbaum(x, y, gr = 1, nr = 0, dunkel = 0) {
    ctx.fillStyle = mischFarbe('#6b4226', '#1a1420', dunkel); ctx.fillRect(x - 12 * gr, y - 110 * gr, 24 * gr, 110 * gr);
    const farben = [['#d9822b', '#e5a63a', '#b9562a'], ['#9aa83a', '#d9a12b', '#c9702b'], ['#e5a63a', '#b8412b', '#d9822b']][nr % 3];
    for (const [dx, dy, r, i] of [[-48, -120, 48, 0], [48, -125, 46, 1], [0, -165, 58, 2], [-15, -115, 44, 1]]) {
      ctx.fillStyle = mischFarbe(farben[i], '#1d1d36', dunkel); ellipse(x + dx * gr, y + dy * gr, r * gr, r * gr * 0.9); ctx.fill();
    }
    ctx.fillStyle = mischFarbe('#e0302a', '#3a1420', dunkel);   // Äpfel
    for (const [dx, dy] of [[-50, -110], [30, -150], [55, -105], [-20, -175], [5, -125], [-60, -145]]) { ellipse(x + dx * gr, y + dy * gr, 7 * gr, 7 * gr); ctx.fill(); }
    for (const dx of [-40, 34]) { ellipse(x + dx * gr, y + 6 * gr, 6 * gr, 5 * gr); ctx.fill(); }   // runtergefallen
  }
  // 🦆 Teich mit Schilf
  function teich(x, y, rx, ry, dunkel = 0) {
    ctx.fillStyle = mischFarbe('#6a5a3a', '#14141c', dunkel); ellipse(x, y + 4, rx + 10, ry + 6); ctx.fill();
    ctx.fillStyle = mischFarbe('#4a8ab8', '#1c2a4a', dunkel); ellipse(x, y, rx, ry); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.35 - dunkel * 0.15})`; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { const k = (zeit * 0.4 + i / 4) % 1; ctx.beginPath(); ctx.ellipse(x - rx * 0.3 + i * rx * 0.2, y + (i % 2) * ry * 0.3, 20 + k * 30, 5 + k * 6, 0, 0, Math.PI * 2); ctx.globalAlpha = 1 - k; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = mischFarbe('#6a8a3a', '#1a2a1a', dunkel); ctx.lineWidth = 4;   // Schilf
    for (let i = 0; i < 6; i++) { const sx = x + rx * 0.75 + i * 9, sy = y + ry * 0.2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.sin(zeit * 2 + i) * 4, sy - 50 - (i % 3) * 12); ctx.stroke(); ctx.fillStyle = mischFarbe('#7a4a22', '#1a1420', dunkel); ellipse(sx + Math.sin(zeit * 2 + i) * 4, sy - 48 - (i % 3) * 12, 3.5, 9); ctx.fill(); }
  }
  function ente(x, y, gr = 1, r = 1) {
    const w = Math.sin(zeit * 3 + x) * 2;
    ctx.fillStyle = '#f2ead8'; ellipse(x, y + w, 15 * gr, 8 * gr); ctx.fill();
    ctx.fillStyle = '#8a6a4a'; ellipse(x - 4 * gr * r, y - 2 * gr + w, 8 * gr, 4 * gr); ctx.fill();
    ctx.fillStyle = '#2f7a4a'; ellipse(x + 11 * gr * r, y - 9 * gr + w, 6 * gr, 6 * gr); ctx.fill();
    ctx.fillStyle = '#f0a020'; dreieck(x + 15 * gr * r, y - 10 * gr + w, x + 15 * gr * r, y - 6 * gr + w, x + 23 * gr * r, y - 8 * gr + w);
    ctx.fillStyle = '#000'; ellipse(x + 12 * gr * r, y - 10 * gr + w, 1.4 * gr, 1.4 * gr); ctx.fill();
  }
  // 🐔 Hühnerhaus + Hühner
  function huehnerhaus(x, y, gr = 1, dunkel = 0) {
    ctx.fillStyle = mischFarbe('#5a3a1e', '#120e18', dunkel); for (const dx of [-50, 50]) ctx.fillRect(x + dx * gr - 5 * gr, y - 40 * gr, 10 * gr, 40 * gr);   // Stelzen
    ctx.fillStyle = mischFarbe('#b8452a', '#2a1420', dunkel); ctx.fillRect(x - 70 * gr, y - 130 * gr, 140 * gr, 92 * gr);
    ctx.strokeStyle = mischFarbe('#8a2a1a', '#1a0e14', dunkel); ctx.lineWidth = 2 * gr;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x - 70 * gr, y - 130 * gr + i * 18 * gr); ctx.lineTo(x + 70 * gr, y - 130 * gr + i * 18 * gr); ctx.stroke(); }
    ctx.fillStyle = mischFarbe('#6b3a22', '#1a1018', dunkel); dreieck(x - 84 * gr, y - 128 * gr, x + 84 * gr, y - 128 * gr, x, y - 185 * gr);
    ctx.fillStyle = dunkel > 0.5 ? '#3a2a18' : '#2a1a10'; ellipse(x, y - 66 * gr, 16 * gr, 20 * gr); ctx.fill();   // Loch
    ctx.fillStyle = mischFarbe('#9a6a3a', '#1a1420', dunkel);   // Hühnerleiter
    ctx.save(); ctx.translate(x, y - 46 * gr); ctx.rotate(0.6); ctx.fillRect(0, -6 * gr, 70 * gr, 12 * gr); ctx.restore();
    text('🥚', x - 40 * gr, y - 100 * gr, 18 * gr, '#fff', 'center', false);
  }
  function huhn(x, y, gr = 1, r = 1, schlaeft = false) {
    const p = schlaeft ? 0 : Math.abs(Math.sin(zeit * 6 + x)) * 3;
    ctx.fillStyle = '#f6f0e4'; ellipse(x, y - p, 13 * gr, 10 * gr); ctx.fill();
    ctx.fillStyle = '#f6f0e4'; ellipse(x + 10 * gr * r, y - 10 * gr - p, 6 * gr, 6 * gr); ctx.fill();
    ctx.fillStyle = '#e0302a'; ellipse(x + 10 * gr * r, y - 17 * gr - p, 3 * gr, 3 * gr); ctx.fill();
    ctx.fillStyle = '#f0a020'; dreieck(x + 15 * gr * r, y - 11 * gr - p, x + 15 * gr * r, y - 8 * gr - p, x + 20 * gr * r, y - 9.5 * gr - p);
    ctx.strokeStyle = '#f0a020'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3 * gr, y + 8 * gr); ctx.lineTo(x - 3 * gr, y + 14 * gr); ctx.moveTo(x + 3 * gr, y + 8 * gr); ctx.lineTo(x + 3 * gr, y + 14 * gr); ctx.stroke();
    if (schlaeft) text('💤', x + 14 * gr, y - 26 * gr + Math.sin(zeit * 2 + x) * 3, 14, '#fff', 'center', false);
  }
  // 🎃 Kürbis (leuchtet abends als Laterne mit Lächeln)
  function kuerbis(x, y, gr = 1, licht = false) {
    if (licht) { const g = ctx.createRadialGradient(x, y - 14 * gr, 4, x, y - 14 * gr, 70 * gr); g.addColorStop(0, 'rgba(255,180,60,0.45)'); g.addColorStop(1, 'rgba(255,140,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 80 * gr, y - 90 * gr, 160 * gr, 160 * gr); }
    for (const [dx, f] of [[-10, '#d9661a'], [10, '#d9661a'], [0, '#ee7d22']]) { ctx.fillStyle = f; ellipse(x + dx * gr, y - 14 * gr, 15 * gr, 15 * gr); ctx.fill(); }
    ctx.fillStyle = '#4a6a2a'; ctx.fillRect(x - 2 * gr, y - 34 * gr, 4 * gr, 8 * gr);
    if (licht) {
      ctx.fillStyle = '#ffe27a';
      dreieck(x - 12 * gr, y - 16 * gr, x - 4 * gr, y - 16 * gr, x - 8 * gr, y - 23 * gr); dreieck(x + 4 * gr, y - 16 * gr, x + 12 * gr, y - 16 * gr, x + 8 * gr, y - 23 * gr);
      ctx.beginPath(); ctx.arc(x, y - 11 * gr, 8 * gr, 0.15, Math.PI - 0.15); ctx.fill();
    }
  }
  // 🥕 Karotten-Beet + Vogelscheuche
  function beet(x, y, b, dunkel = 0) {
    ctx.fillStyle = mischFarbe('#5a3a22', '#140e10', dunkel); rundesRechteck(x, y, b, 46, 10); ctx.fill();
    for (let i = 0; i < b / 36; i++) { const kx = x + 18 + i * 36; ctx.strokeStyle = mischFarbe('#4aa83a', '#1a3020', dunkel); ctx.lineWidth = 3; for (const d of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(kx, y + 16); ctx.lineTo(kx + d, y - 4); ctx.stroke(); } ctx.fillStyle = mischFarbe('#ee7d22', '#3a1a10', dunkel); ellipse(kx, y + 20, 5, 4); ctx.fill(); }
  }
  function vogelscheuche(x, y, gr = 1, dunkel = 0) {
    ctx.fillStyle = mischFarbe('#7a5230', '#1a1420', dunkel); ctx.fillRect(x - 4 * gr, y - 140 * gr, 8 * gr, 140 * gr); ctx.fillRect(x - 55 * gr, y - 105 * gr, 110 * gr, 7 * gr);
    ctx.fillStyle = mischFarbe('#4a6ab8', '#141a30', dunkel); ctx.fillRect(x - 26 * gr, y - 108 * gr, 52 * gr, 58 * gr);   // Hemd
    ctx.fillStyle = mischFarbe('#e8c45a', '#3a3020', dunkel); for (const dx of [-55, 55]) { ellipse(x + dx * gr, y - 101 * gr, 8 * gr, 6 * gr); ctx.fill(); }   // Stroh-Hände
    ctx.fillStyle = mischFarbe('#e8d8a8', '#3a3428', dunkel); ellipse(x, y - 128 * gr, 18 * gr, 18 * gr); ctx.fill();   // Sack-Kopf
    ctx.fillStyle = '#2a1a10'; ellipse(x - 6 * gr, y - 131 * gr, 2.5 * gr, 2.5 * gr); ctx.fill(); ellipse(x + 6 * gr, y - 131 * gr, 2.5 * gr, 2.5 * gr); ctx.fill();
    ctx.fillStyle = mischFarbe('#8a5a2b', '#1a1420', dunkel); ellipse(x, y - 144 * gr, 28 * gr, 6 * gr); ctx.fill(); ctx.fillRect(x - 15 * gr, y - 164 * gr, 30 * gr, 20 * gr);
  }
  // 🧑‍🌾 Schäferhut + Hirtenstab für Bolle
  function schaeferHut(x, y, gr, r = 1) {
    const k = trKopf(x, y, gr, r);
    ctx.fillStyle = '#6b4226'; ellipse(k.x, k.y - 5 * gr, 15 * gr, 4 * gr); ctx.fill();
    ctx.fillRect(k.x - 8 * gr, k.y - 16 * gr, 16 * gr, 11 * gr);
    ctx.fillStyle = '#c9a23e'; ctx.fillRect(k.x - 8 * gr, k.y - 9 * gr, 16 * gr, 2.5 * gr);
  }
  function schaefer(x, y, gr, r = 1, laeuft = false, stabWinkel = 0.15) {
    zeichneHirtenstab(x + 30 * gr * r, y - 4 * gr, gr * 1.05, stabWinkel * r);
    trSchaf(x, y, F.bolle, gr, r, laeuft);
    schaeferHut(x, y, gr, r);
  }
  const name = (n, x, y) => text(n, x, y, 15, '#ffffff');
  const augeRot = (x, y, gr, r = 1) => { const k = trKopf(x, y, gr, r); ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff2a2a'; ellipse(k.x + 6 * gr * r, k.y - 2 * gr, 3 * gr, 2 * gr); ctx.fill(); ctx.restore(); };   // 🔴 (schaut auch nach links richtig)
  const titelPlopp = (t, y, s, a, gr, farbe, x = W / 2) => { const k = huepfRein(vPhase(s, a, a + 0.4)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(t, 0, 0, gr, farbe); ctx.restore(); };
  const KIKERIKI = () => { ton(520, 0, 0.12, 'sawtooth', 0.07, 780); ton(780, 0.14, 0.12, 'sawtooth', 0.07, 700); ton(700, 0.28, 0.5, 'sawtooth', 0.07, 1000); };
  const QUAK = () => { ton(420, 0, 0.12, 'square', 0.08, 300); ton(400, 0.16, 0.12, 'square', 0.08, 280); };
  // 🍂 Eigene kleine Herbst-Melodie (Walzer: Bum – tschak – tschak)
  const HERBST_MUSIK = (t0, dauer, laut = 0.04) => {
    const noten = [392, 494, 587, 523, 494, 440, 392, 440, 494, 392, 330, 392], m = [];
    for (let t = t0, i = 0; t < t0 + dauer - 0.2; t += 0.28, i++) m.push([t, () => { ton(noten[i % noten.length], 0, 0.24, 'triangle', laut); if (i % 3 === 0) ton(98, 0, 0.2, 'sine', 0.18, 70); }]);
    return m;
  };
  // Die Treffen-Karten (6 Tiere)
  const KARTEN = [['Lotte', F.lotte, 70, 130], ['Bolle', F.bolle, 270, 130], ['Wolke', F.wolke, 470, 130], ['Krümel', F.kruemel, 670, 130], ['Socke', F.socke, 470, 300], ['Flocke', F.flocke, 670, 300]];
  const karten = (opt = {}) => KARTEN.forEach(([n, f, x, y]) => trKarte(x, y, n, f, opt[n] || {}));
  function scheunenRaum(titel) {   // Das Treffen in der Scheune (Holzbretter)
    trRaum('#4a2a16', '#1a0d06');
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 4, H);
    const g = ctx.createRadialGradient(W / 2, 80, 10, W / 2, 80, 500); g.addColorStop(0, 'rgba(255,200,110,0.25)'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (titel) text(titel, W / 2, 96, 24, '#ffd166');
  }
  const ROLLEN_WAHL = ['🛡️', '🔧', '👃', '🍀', '🧑‍🌾', '💨'];   // So rät der Schlachter (👃 ist richtig)
  const katapultHof = (s) => { hof(0.85); muehle(160, 400, 0.8, 0.7); kuerbis(860, 520, 1.1, true); kuerbis(80, 540, 0.9, true); blaetter(10); };

  const teile = [
    // ---------- 1. Das Match beginnt bei der Mühle ----------
    { szene: { dauer: 3.4, malen(s) {
      hof(0.12); muehle(800, 430, 1.1); apfelbaum(110, 440, 0.9, 0);
      kuerbis(640, 470, 0.8); kuerbis(680, 478, 0.6);
      [['Socke', F.socke, 100], ['Lotte', F.lotte, 195], ['Bolle', F.bolle, 290], ['Wolke', F.wolke, 385], ['Krümel', F.kruemel, 480], ['Flocke', F.flocke, 575]].forEach(([n, f, x], j) => {
        const rein = vPhase(s, j * 0.12, 0.6 + j * 0.12), xx = vMisch(-80 - j * 40, x, rein), y = 495 - Math.abs(Math.sin(zeit * 5 + j)) * (rein >= 1 ? 6 : 0);
        if (n === 'Bolle') schaefer(xx, y, 1.1, 1, rein < 1); else trSchaf(xx, y, f, 1.1, 1, rein < 1);
        if (rein >= 1) name(n, x, y - 58);
      });
      blaetter(16);
      titelPlopp('🌾 NEUES SPIEL! 🌾', 150, s, 0.9, 46, '#ffd166', 340);
      if (s > 1.4) { ctx.globalAlpha = vPhase(s, 1.4, 1.9); text('Herbst auf dem Bauernhof 🍂', 340, 200, 22, '#fff'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, KIKERIKI], ...HERBST_MUSIK(0.6, 2.8)] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Pssst … (Schatten vor dem Abendrot)
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1030'); g.addColorStop(0.6, '#ff6a2a'); g.addColorStop(1, '#2a0a14');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffb347'; ellipse(W / 2, 400, 150, 150); ctx.fill();
      ctx.fillStyle = '#12060c'; ctx.fillRect(0, 470, W, H);
      ctx.save(); ctx.globalAlpha = 1; muehle(W / 2, 480, 1.1, 1); ctx.restore();
      ctx.fillStyle = 'rgba(18,6,12,0.75)'; ctx.fillRect(0, 0, W, H);   // alles wird zur Silhouette
      trailerTitel('Pssst …', 140, s, 30, '#ffd8b0');
      if (s > 0.8) trailerTitel('Einer von euch ist ein WOLF 🐺', 200, s - 0.8, 32, '#ff6b6b');
      [140, 250, 360, 600, 710, 820].forEach((x, i) => { trSchaf(x, 480, '#140810', 1.3, x < W / 2 ? 1 : -1); if (i === 4 && s > 1.7) augeRot(x, 480, 1.3, -1); });
      if (s > 2.1) {   // Ein Messer blitzt …
        const k = vPhase(s, 2.1, 2.5); text('🔪', 760, 400, 36, '#fff', 'center', false);
        ctx.fillStyle = `rgba(255,255,255,${1 - k})`; ctx.save(); ctx.translate(765, 395); ctx.rotate(0.8); ctx.fillRect(-50 * k, -2, 100 * k, 4); ctx.restore();
      }
    } }, toene: [[0.1, () => DROHN(2.9)], [1.7, () => fressTon.knurren()], [2.1, TSCHING]] },

    // ---------- 2. Obstgarten: Lotte schnuppert – und verrät sich ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      hof(0.25); apfelbaum(200, 440, 1.1, 1); apfelbaum(480, 400, 0.8, 2);
      const lx = vMisch(330, 420, vPhase(s, 0, 1.2)); trSchaf(lx, 480, F.lotte, 1.4, 1, s < 1.2); name('Lotte', lx, 405);
      if (s > 0.4) for (let i = 0; i < 4; i++) {   // Schnupper-Wölkchen an der Nase
        const k = (s * 0.9 + i / 4) % 1; ctx.strokeStyle = `rgba(201,160,255,${1 - k})`; ctx.lineWidth = 4;
        ctx.beginPath(); for (let j = 0; j <= 12; j++) { const xx = lx + 50 + k * 60 + j * 3, yy = 455 - k * 40 + Math.sin(j * 0.9 + zeit * 6) * 5; if (j) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke();
      }
      if (s > 0.4 && s < 2.0) vBlase(lx + 10, 385, 'Schnupper, schnupper … 👃', 15);
      apfelbaum(800, 470, 1.25, 0);   // Hinter DIESEM Baum versteckt sich wer …
      const guck = vPhase(s, 1.8, 2.3), fx = 770 - guck * 55;
      trSchaf(fx, 470, F.flocke, 1.3, -1); if (guck > 0.5) augeRot(fx, 470, 1.3, -1);
      ctx.fillStyle = '#6b4226'; ctx.fillRect(800 - 15, 470 - 130, 30, 135);   // Baumstamm VOR Flocke
      if (s > 2.2) vBlase(fx - 20, 395, 'Aha … DIE Spürnase! 🔪', 15);
      ortSchild('📍 Obstgarten'); blaetter(14);
    } }, toene: [[0.1, () => DROHN(3.7)], [0.5, () => sound.schnuppern()], [1.3, () => sound.schnuppern()], [1.9, HERZ], [2.3, TSCHING], [2.5, HERZ]] },

    // ---------- 3. Herden-Treffen – der Schlachter rät ----------
    { szene: { dauer: 2.2, harterSchnitt: true, malen(s) {
      hof(0.35); muehle(W / 2, 490, 0.85);
      ctx.fillStyle = '#7a4a22'; ctx.fillRect(W / 2 + 30, 400, 70, 8); ctx.fillRect(W / 2 + 92, 400, 8, 26);   // Halter für die Glocke
      vAlarmGlocke(W / 2 + 96, 450, 1.2, true);
      [[F.socke, 260], [F.kruemel, 680]].forEach(([f, x]) => { trSchaf(x, 500, f, 1.2, x < W / 2 ? 1 : -1, true); text('❗', x, 430, 28, '#ffd166', 'center', false); });
      blaetter(12);
      titelPlopp('🔔 HERDEN-TREFFEN!', 130, s, 0.1, 52, '#ffd166');
    } }, toene: [[0.05, () => sound.glocke()], [0.15, () => BUMM()], [1.0, () => sound.glocke()]] },
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {   // Flocke wählt heimlich Lotte …
      scheunenRaum('Wer ist der Wolf?');
      const zeig = s > 1.0;
      karten({ Flocke: { rot: zeig } });
      if (s > 0.2 && s < 1.3) vBlase(555, 300, 'Ich hab nix gesehen … 🤷', 15);
      if (zeig) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; rundesRechteck(40, 460, 400, 50, 12); ctx.fill();
        text('🔪 Flocke rät heimlich …', 240, 485, 22, '#ff6b6b');
        augeRot(730, 378, 0.9);
      }
      // Die Maus fliegt zu Lottes Karte
      const m = vMausWeg(s, [[1.0, 760, 380], [1.8, 150, 200], [2.0, 150, 200]]);
      if (s > 1.0) vMaus(m.x, m.y, s > 1.8 && s < 2.1);
      if (s > 1.9) {   // Die Rollen-Auswahl
        const k = huepfRein(vPhase(s, 1.9, 2.2));
        ctx.save(); ctx.translate(60, 300); ctx.scale(k, k);
        ctx.fillStyle = 'rgba(30,8,8,0.92)'; rundesRechteck(0, 0, 360, 130, 14); ctx.fill();
        ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 3; rundesRechteck(0, 0, 360, 130, 14); ctx.stroke();
        text('Lotte ist …?', 180, 24, 18, '#fff');
        const wahl = s < 3.2 ? Math.floor(s * 9) % ROLLEN_WAHL.length : 2;
        ROLLEN_WAHL.forEach((e, i) => {
          const x = 35 + i * 58, y = 82;
          if (i === wahl) { ctx.fillStyle = s >= 3.2 ? '#ff4d4d' : 'rgba(255,255,255,0.3)'; rundesRechteck(x - 24, y - 26, 48, 52, 10); ctx.fill(); }
          text(e, x, y, 30, '#fff', 'center', false);
        });
        ctx.restore();
      }
    } }, toene: [[0.3, () => sound.klack()], [1.0, () => fressTon.knurren()], [1.85, () => sound.klack()],
      ...Array.from({ length: 10 }, (_, i) => [2.2 + i * 0.1, TICK]), [3.2, () => sound.trommel()]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // „Lotte ist … SPÜRNASE!“
      trRaum('#2a0606', '#000');
      ctx.save(); trailerKamera(s, 2.6, 1.0, 1.12, W / 2, 330);
      ctx.fillStyle = '#f4e9d8'; rundesRechteck(W / 2 - 110, 200, 220, 250, 18); ctx.fill();
      text('Lotte', W / 2, 232, 26, '#1b1f3a', 'center', false);
      trSchaf(W / 2, 370, F.lotte, 1.9);
      ctx.restore();
      if (s > 0.5) { const k = huepfRein(vPhase(s, 0.5, 0.9)); ctx.save(); ctx.translate(W / 2 + 230, 300); ctx.scale(k, k); text(ROLLEN.spuernase.emoji, 0, 0, 90, '#fff', 'center', false); text(ROLLEN.spuernase.name + '!', 0, 80, 26, '#c9a0ff'); ctx.restore(); }
      if (s > 0.2) text('„Du bist die SPÜRNASE!“', W / 2, 130, 34, '#ff6b6b');
      if (s > 1.4) { const k = 1 + Math.max(0, 1.65 - s) * 2; ctx.save(); ctx.translate(W / 2, 500); ctx.scale(k, k); text('✔ RICHTIG!', 0, 0, 48, '#4ade80'); ctx.restore(); }
    } }, toene: [[0.5, () => BUMM()], [1.4, () => sound.fanfare()]] },
    { szene: { dauer: 2.4, harterSchnitt: true, malen(s) {   // HAPS – mitten im Treffen!
      scheunenRaum('Wer ist der Wolf?');
      const tot = s > 0.9;
      karten({ Lotte: { tot } });
      if (s > 0.3 && s < 1.4) zeichneMaul(155, 195, 240, 200, vPhase(s, 0.3, 0.8));
      if (s > 0.8) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.5 - (s - 0.8))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', 330, 450, 80, '#ff4d4d'); }
      if (s > 1.1) KARTEN.forEach(([n, , x, y], j) => { if (n !== 'Lotte' && n !== 'Flocke') text('😱', x + 125, y + 72 + Math.sin(zeit * 20 + j) * 3, 30, '#fff', 'center', false); });
      if (s > 1.1) text('😏', 670 + 125, 300 + 72, 30, '#fff', 'center', false);
    } }, toene: [[0.75, () => { sound.haps(); fressTon.krunsch(); BUMM(); }], [1.2, () => sound.angst()]] },
    { szene: trBanner('schlachter', F.flocke), toene: bannerMusik(0) },
    { szene: trDeineRolle('schlachter', F.flocke, 2.6), toene: rolleMusik(0, 'schlachter') },
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // Alle haben Angst – keiner weiß, wer es war
      scheunenRaum();
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; rundesRechteck(60, 76, W - 120, 40, 10); ctx.fill();
      text(`🔪 Ein Schlachter hat richtig geraten: Lotte war ${ROLLEN.spuernase.emoji} Spürnase – HAPS! 😱`, W / 2, 96, 17, '#ffd166', 'center', false);
      karten({ Lotte: { tot: true } });
      if (s > 0.3) vBlase(555, 300, 'Ein SCHLACHTER?! 😱', 15);
      if (s > 1.1) vBlase(755, 300, 'Ich war\'s nicht! 😇', 15);
      if (s > 2.1) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; rundesRechteck(W / 2 - 300, 455, 600, 54, 12); ctx.fill(); text('⏭️ Keiner weiß es … ÜBERSPRUNGEN!', W / 2, 482, 24, '#ffffff', 'center', false); }
    } }, toene: [[0.3, () => sound.hmm()], [1.1, () => sound.pling()], [2.1, () => sound.klack()], [2.2, () => DROHN(1.2)]] },

    // ---------- 4. Gemüsegarten: Der Biss geht DANEBEN ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      hof(0.6); vogelscheuche(150, 470, 1.1, 0.4);
      beet(260, 430, 330, 0.3); beet(620, 445, 300, 0.3);
      kuerbis(820, 420, 0.9, true); kuerbis(60, 520, 1.0, true); kuerbis(560, 540, 0.8, true);
      const zieh = vPhase(s, 0.4, 1.0);
      trSchaf(420, 490, F.wolke, 1.4, 1); name('Wolke', 420, 415);
      if (zieh > 0 && zieh < 1) { ctx.save(); ctx.translate(470, 470 - zieh * 30); ctx.rotate(-0.3); text('🥕', 0, 0, 30, '#fff', 'center', false); ctx.restore(); }
      if (zieh >= 1) { ctx.save(); ctx.translate(482, 482); ctx.rotate(-0.6); text('🥕', 0, 0, 30, '#fff', 'center', false); ctx.restore(); if (s < 2.2) vBlase(420, 400, 'Hihi, eine Riesen-Karotte! 😋', 15); }
      const fx = vMisch(1000, 640, vPhase(s, 1.6, 3.2));
      trSchaf(fx, 500, F.flocke, 1.4, -1, s > 1.6 && s < 3.2); if (s > 2.0) augeRot(fx, 500, 1.4, -1);
      if (s > 2.6) text('😈', fx, 420, 36, '#fff', 'center', false);
      ortSchild('📍 Gemüsegarten'); blaetter(12);
    } }, toene: [[0.1, () => DROHN(3.3)], [1.0, () => sound.plopp()], [2.0, HERZ], [2.5, HERZ], [2.9, HERZ], [3.1, HERZ]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // HAPS … DANEBEN!
      trRaum('#1a0404', '#000');
      const sprung = vPhase(s, 0.55, 1.2);
      if (sprung > 0) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + s; vKlee(W / 2 + Math.cos(a) * (60 + sprung * 260), 330 + Math.sin(a) * (40 + sprung * 160), 0.7); }
      trSchaf(vMisch(W / 2, 780, sprung), 400 - Math.sin(sprung * Math.PI) * 170, F.wolke, 1.8, 1);
      trSchaf(150, 440, F.flocke, 1.8, 1); augeRot(150, 440, 1.8);
      if (s < 1.0) zeichneMaul(W / 2 + 20, 380, 300, 240, vPhase(s, 0.1, 0.5));
      if (s > 0.5 && s < 1.1) text('HAPS …', W / 2, 150, 50, '#ff6b6b');
      if (s > 1.1) { const k = 1 + Math.max(0, 1.4 - s) * 2; ctx.save(); ctx.translate(W / 2, 150); ctx.scale(k, k); text('… DANEBEN?! 🍀', 0, 0, 54, '#4ade80'); ctx.restore(); }
      if (s > 1.4) text('😳', 150, 330, 46, '#fff', 'center', false);
    } }, toene: [[0.05, () => fressTon.knurren()], [0.5, () => fressTon.klapper()], [0.6, () => sound.boing()], ...melodie(1.1, [784, 988, 1175, 1568], 0.12, 'square', 0.05)] },
    { szene: trBanner('gluecksschaf', F.wolke), toene: bannerMusik(0) },
    { szene: trDeineRolle('gluecksschaf', F.wolke, 2.6), toene: rolleMusik(0, 'gluecksschaf') },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // Jetzt weiß Wolke, wer der Wolf ist!
      trRaum('#0a2a14', '#04140a');
      for (let i = 0; i < 10; i++) vKlee((i * 137) % W, ((s * 120 + i * 90) % (H + 100)) - 50, 0.6);
      trSchaf(250, 440, F.wolke, 2.0, 1); text('🍀', 250, 320, 40, '#fff', 'center', false);
      trSchaf(700, 440, F.flocke, 2.0, -1);
      if (s > 0.6) { augeRot(700, 440, 2.0, -1); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 6; ellipse(700, 425, 100, 80); ctx.stroke(); text('🐺', 700, 300, 50, '#fff', 'center', false); }
      if (s > 0.9) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; rundesRechteck(60, 90, W - 120, 52, 12); ctx.fill(); text('🍀 GLÜCK GEHABT! Flocke ist der WOLF! 🐺', W / 2, 116, 26, '#4ade80', 'center', false); }
    } }, toene: [[0.6, () => BUMM()], [0.9, () => sound.pling()]] },

    // ---------- 5. Am Teich: Wolke holt den Schäfer ----------
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {
      hof(0.72); teich(560, 430, 230, 55, 0.4);
      ente(470, 425, 1.0, 1); ente(640, 445, 0.9, -1); ente(560, 410, 0.8, 1);
      apfelbaum(880, 440, 0.9, 2, 0.4);
      schaefer(700, 500, 1.4, -1); name('Bolle', 700, 425);
      const wx = vMisch(-60, 330, vPhase(s, 0, 0.8)); trSchaf(wx, 500, F.wolke, 1.4, 1, s < 0.8); name('Wolke', wx, 425);
      if (s > 0.6 && s < 2.1) vBlase(wx + 10, 408, 'Bolle! FLOCKE ist der Wolf! 🍀', 15);
      if (s > 2.1) vBlase(700, 405, 'Sicher?! Treff ich ein Schaf, muss ICH gehen! 😬', 15);
      if (s > 3.0) text('💧', 735, 445, 22, '#8fd3ff', 'center', false);
      ortSchild('📍 Teich'); blaetter(8);
    } }, toene: [[0.1, QUAK], [0.6, () => sound.pling()], [2.1, () => sound.hmm()], [3.0, QUAK], ...HERBST_MUSIK(0.3, 3.8, 0.025)] },

    // ---------- 6. Beim Hühnerhaus: Jetzt oder nie! ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      hof(0.9); huehnerhaus(190, 460, 1.1, 0.6);
      huhn(395, 505, 1.0, -1, true); huhn(90, 520, 0.9, 1, true);
      kuerbis(470, 440, 0.8, true);
      trSchaf(300, 500, F.kruemel, 1.3, -1); name('Krümel', 300, 432); text('🥚', 250, 512, 22, '#fff', 'center', false);
      const fx = vMisch(720, 520, vPhase(s, 0.2, 2.6)); trSchaf(fx, 500, F.flocke, 1.35, -1, s > 0.2 && s < 2.6); augeRot(fx, 500, 1.35, -1);
      const bx = vMisch(1010, 700, vPhase(s, 0.6, 2.8)); schaefer(bx, 500, 1.4, -1, s > 0.6 && s < 2.8, -0.5);
      if (s > 2.7) vBlase(bx - 10, 425, 'Jetzt oder nie! 😤', 15);
      ortSchild('📍 Hühnerhaus');
    } }, toene: [[0.1, () => DROHN(3.5)], ...[0.4, 1.0, 1.5, 1.9, 2.2, 2.5, 2.75, 3.0, 3.2, 3.4].map(z => [z, HERZ])] },
    { szene: { dauer: 1.8, harterSchnitt: true, malen(s) {   // BONK!
      trRaum('#2a2a6a', '#0a0a20');
      const schlag = vPhase(s, 0.15, 0.35), getroffen = s > 0.35;
      trSchaf(330 + (getroffen ? Math.sin(zeit * 50) * 5 : 0), 430, F.flocke, 2.4, 1); if (getroffen) augeRot(330, 430, 2.4);
      zeichneHirtenstab(560, 340, 3.2, -1.4 + schlag * 1.0);
      trSchaf(700, 450, F.bolle, 2.0, -1); schaeferHut(700, 450, 2.0, -1);
      if (getroffen) {
        const k = vPhase(s, 0.35, 0.6);
        ctx.fillStyle = '#ffd166'; ctx.save(); ctx.translate(380, 330); ctx.rotate(zeit); for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(0, -6, 40 + k * 50, 12); } ctx.restore();
        ctx.save(); ctx.translate(W / 2, 160); ctx.rotate(-0.08); ctx.scale(1 + (1 - k) * 0.6, 1 + (1 - k) * 0.6); text('BONK!', 0, 0, 86, '#ffd166'); ctx.restore();
        for (let i = 0; i < 3; i++) text('⭐', 330 + Math.cos(zeit * 6 + i * 2.1) * 50, 330 + Math.sin(zeit * 6 + i * 2.1) * 14, 22, '#fff', 'center', false);
      }
      if (s > 0.9) text('Erwischt – ein WOLF! 🐺', W / 2, 520, 30, '#ff6b6b');
    } }, toene: [[0.35, () => { sound.bonk(); BUMM(); }], [0.7, () => sound.jaul()]] },
    { szene: trBanner('schaefer', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('schaefer', F.bolle, 2.6), toene: rolleMusik(0, 'schaefer') },

    // ---------- 7. Ab ins Katapult! ----------
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {
      katapultHof(s);
      // Das Katapult
      const P = { x: 690, y: 440 }, L = 200, a0 = Math.PI - 0.3, a1 = Math.PI * 1.5 + 0.3;
      const schwung = vPhase(s, 2.0, 2.25), a = a0 + (a1 - a0) * schwung * schwung + (s > 1.4 && s < 2.0 ? Math.sin(zeit * 50) * 0.01 : 0);
      const E = { x: P.x + Math.cos(a) * L, y: P.y + Math.sin(a) * L };
      ctx.fillStyle = '#7a5230'; ctx.fillRect(610, 468, 170, 32);
      ctx.fillStyle = '#4a3220'; for (const x of [635, 755]) { ellipse(x, 506, 19, 19); ctx.fill(); }
      ctx.fillStyle = '#9a6a3a'; dreieck(650, 470, 730, 470, P.x, P.y - 6);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(E.x, E.y); ctx.stroke(); ctx.lineCap = 'butt';
      let sx = E.x, sy = E.y - 22, dreh = 0;
      if (s > 2.25) { const f = s - 2.25; sx = E.x + f * 520; sy = E.y - 22 - f * 900 + f * f * 260; dreh = f * 9; }
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(dreh); trSchaf(0, 0, F.flocke, 1.3, -1); ctx.restore();
      ctx.fillStyle = '#6e4b2a'; ctx.beginPath(); ctx.arc(E.x, E.y - 6, 32, Math.PI * 0.05 + a - a0, Math.PI * 0.95 + a - a0); ctx.fill();
      if (s < 2.0) name('Flocke', sx, sy - 55);
      if (s > 0.3 && s < 2.0) vBlase(sx, sy - 75, 'Aber ich hab doch RICHTIG geraten! 😭', 15);
      if (s > 2.1) text('BOING!', 780, 200, 46 + (s - 2.1) * 30, '#ffd166');
      // Die Herde schaut zu
      schaefer(110, 495, 1.15, 1); trSchaf(220, 505, F.wolke, 1.1, 1); trSchaf(310, 490, F.kruemel, 1.1, 1); trSchaf(400, 505, F.socke, 1.1, 1);
      ctx.globalAlpha = 0.5; trSchaf(270, 415 + Math.sin(zeit * 3) * 8, F.lotte, 1.0, 1, false, true); ctx.globalAlpha = 1;
      if (s > 2.4) text('👋', 400, 440, 26, '#fff', 'center', false);
    } }, toene: [[0.3, () => sound.knarz()], [1.4, TICK], [1.6, TICK], [1.8, TICK], [2.0, () => { sound.boing(); rauschen(1.4, 300, 2500, 0.3); }], [2.4, () => sound.jaul()]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // … und PLATSCH in den Ententeich!
      hof(0.8); teich(W / 2, 470, 300, 70, 0.4);
      const fall = vPhase(s, 0, 0.9), platsch = s > 0.9;
      if (!platsch) { ctx.save(); ctx.translate(vMisch(700, W / 2, fall), vMisch(40, 460, fall * fall)); ctx.rotate(s * 8); trSchaf(0, 0, F.flocke, 1.1, -1); ctx.restore(); }
      else {
        const k = vPhase(s, 0.9, 1.6);
        ctx.fillStyle = `rgba(200,230,255,${1 - k})`; for (let i = 0; i < 10; i++) { const a = Math.PI + i / 9 * Math.PI; ellipse(W / 2 + Math.cos(a) * (30 + k * 120), 460 + Math.sin(a) * (20 + k * 140) + k * k * 120, 9, 9); ctx.fill(); }
        text('PLATSCH!', W / 2, 330, 56 * (1 + Math.max(0, 1.1 - s) * 2), '#8fd3ff');
        trSchaf(W / 2, 470 - Math.max(0, Math.sin((s - 0.9) * 5)) * 6, F.flocke, 1.0, 1, false, true);   // Nur noch der Kopf guckt raus
        ctx.fillStyle = mischFarbe('#4a8ab8', '#1c2a4a', 0.4); ctx.fillRect(W / 2 - 60, 478, 120, 25);
      }
      [[330, 470, 1], [640, 480, -1], [720, 455, -1]].forEach(([x, y, r], i) => { const hopp = platsch ? Math.abs(Math.sin(zeit * 12 + i)) * 20 : 0; ente(x, y - hopp, 1.2, r); if (platsch) text('QUAK!', x, y - 50 - hopp, 16, '#fff'); });
      if (s > 1.6) trailerTitel('Flocke war der SCHLACHTER 🔪🐺', 150, s - 1.6, 32, '#ffffff');
    } }, toene: [[0, () => sound.pfeifen()], [0.9, () => { fressTon.platsch(); BUMM(); }], [1.1, QUAK], [1.4, QUAK], [1.6, () => BUMM()]] },

    // ---------- 8. Die Schafe gewinnen! ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      hof(0.95); muehle(830, 430, 0.95, 0.6);
      kuerbis(90, 520, 1.1, true); kuerbis(660, 540, 0.9, true);
      blaetter(36, 1.6);   // Blätter-Konfetti
      [[F.wolke, 300], [F.kruemel, 420], [F.socke, 540]].forEach(([f, x], j) => trSchaf(x, 480 - Math.abs(Math.sin(zeit * 7 + j)) * 30, f, 1.4, 1));
      const hut = vPhase(s, 0.6, 1.6);   // Bolle wirft den Hut in die Luft!
      const bx = 170, by = 480 - Math.abs(Math.sin(zeit * 7 + 3)) * 30;
      zeichneHirtenstab(bx + 30 * 1.4, by - 6, 1.45, -0.4); trSchaf(bx, by, F.bolle, 1.4, 1);
      if (hut <= 0 || hut >= 1) schaeferHut(bx, hut >= 1 ? by : by, 1.4, 1);
      else { ctx.save(); ctx.translate(0, -Math.sin(hut * Math.PI) * 160); schaeferHut(bx, by, 1.4, 1); ctx.restore(); }
      ctx.globalAlpha = 0.5; trSchaf(640, 400 + Math.sin(zeit * 3) * 10, F.lotte, 1.2, -1, false, true); ctx.globalAlpha = 1;   // Lotte jubelt als Geist mit
      text('🍀', 300, 395, 26, '#fff', 'center', false);
      titelPlopp('🐑 SCHAFE GEWINNEN! 🎉', 160, s, 0.1, 52, '#4ade80', 400);
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05)] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['schlachter', 'gluecksschaf', 'schaefer'], s => { hof(0.7); muehle(800, 470, 1.0, 0.5); apfelbaum(130, 480, 0.9, 1, 0.4); blaetter(18); }), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchHof = { titel: '🎥 Bauernhof: Der Schlachter rät richtig …', trailer: true, szenen, musik };
})();
