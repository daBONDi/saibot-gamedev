// 🎥 Match-Trailer: Schafsburg – Lügenbaron, Lassoschaf, Ziege (Idee von Tobias)
// Mitspieler: 🤥 Socke (Lügenbaron, lila) · 🤠 Bolle (Lassoschaf, blau) · 🐐 Flocke (Ziege, orange)
//             Lotte (pink) · Wolke (gelb) · Krümel (grün)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke, flocke: VFARBEN.flocke };
  const BODEN = 420;   // Hier fängt der Burghof an

  // ---------- 🏰 Mal-Helfer für die Burg ----------
  const fahne = (x, y, farbe, gr = 1) => {   // Kleine Fahne an einer Stange (weht)
    ctx.fillStyle = '#5d3a1e'; ctx.fillRect(x - 2, y - 50 * gr, 4, 50 * gr);
    ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(x + 2, y - 50 * gr);
    for (let k = 0; k <= 36; k += 6) ctx.lineTo(x + 2 + k * gr, y - 50 * gr + Math.sin(zeit * 5 + k * 0.2) * 3);
    for (let k = 36; k >= 0; k -= 6) ctx.lineTo(x + 2 + k * gr, y - 30 * gr + Math.sin(zeit * 5 + k * 0.2) * 3);
    ctx.fill();
  };
  const banner = (x, y, farbe, lang = 130) => {   // 🚩 Langes Wappen-Banner an der Mauer
    ctx.fillStyle = '#5d3a1e'; ctx.fillRect(x - 40, y - 6, 80, 6);
    ctx.fillStyle = '#c9a227'; ellipse(x - 40, y - 3, 5, 5); ctx.fill(); ellipse(x + 40, y - 3, 5, 5); ctx.fill();
    const w = Math.sin(zeit * 2 + x) * 3;
    ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(x - 32, y); ctx.lineTo(x + 32, y); ctx.lineTo(x + 32 + w, y + lang); ctx.lineTo(x + w, y + lang - 22); ctx.lineTo(x - 32 + w, y + lang); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9a227'; ctx.fillRect(x - 32, y + 6, 64, 4);
    text('🐑', x + w * 0.5, y + 50, 30, '#fff', 'center', false);
  };
  const fackel = (x, y, hell) => {   // 🔥 Fackel an der Wand
    if (hell > 0) { const g = ctx.createRadialGradient(x, y - 22, 3, x, y - 22, 90); g.addColorStop(0, `rgba(255,190,80,${0.45 * hell})`); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 90, y - 112, 180, 180); }
    ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 4, y - 14, 8, 30);
    const fl = Math.sin(zeit * 14 + x) * 2;
    ctx.fillStyle = '#ff7a1f'; ctx.beginPath(); ctx.moveTo(x - 9, y - 14); ctx.quadraticCurveTo(x - 9, y - 30, x + fl, y - 40); ctx.quadraticCurveTo(x + 9, y - 30, x + 9, y - 14); ctx.fill();
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(x - 4, y - 14); ctx.quadraticCurveTo(x - 4, y - 24, x + fl * 0.5, y - 30); ctx.quadraticCurveTo(x + 4, y - 24, x + 4, y - 14); ctx.fill();
  };
  const turm = (x, oben, stein, fuge, dach) => {   // Runder Burgturm mit spitzem Dach
    ctx.fillStyle = stein; ctx.fillRect(x - 62, oben, 124, BODEN - oben);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x + 22, oben, 40, BODEN - oben);   // Schatten-Seite = rund
    ctx.strokeStyle = fuge; ctx.lineWidth = 2;
    for (let y = oben + 24; y < BODEN; y += 24) { ctx.beginPath(); ctx.moveTo(x - 62, y); ctx.lineTo(x + 62, y); ctx.stroke(); }
    ctx.fillStyle = '#1a1420'; rundesRechteck(x - 9, oben + 60, 18, 40, 9); ctx.fill();   // Schießscharte
    ctx.fillStyle = dach; dreieck(x - 78, oben + 4, x + 78, oben + 4, x, oben - 110);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; dreieck(x, oben + 4, x + 78, oben + 4, x, oben - 110);
    fahne(x, oben - 108, '#ffd23f', 1);
  };
  // Der Burghof: Himmel, Mauer mit Zinnen, Tor, 2 Türme, Banner, Fackeln. abend: 0 = Tag … 1 = Nacht
  function burgHof(abend = 0, tor = true) {
    const g = ctx.createLinearGradient(0, 0, 0, BODEN);
    g.addColorStop(0, mischFarbe('#6fb8f0', '#1c1f3a', abend)); g.addColorStop(1, mischFarbe('#d8f1ff', '#c77dff', abend));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (abend > 0.5) { ctx.fillStyle = `rgba(255,255,255,${(abend - 0.5) * 1.6})`; for (let i = 0; i < 40; i++) ctx.fillRect((i * 173) % W, 70 + (i * 61) % 150, 2, 2); }
    ctx.fillStyle = mischFarbe('#ffe066', '#f5f0c8', abend); ellipse(560, 110 + abend * 10, 30, 30); ctx.fill();   // Sonne … wird zum Mond
    if (abend > 0.6) { ctx.fillStyle = mischFarbe('#ffe066', '#c77dff', 0.3 + abend * 0.3); ellipse(572, 104 + abend * 10, 26, 26); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [x, y, gr] of [[160, 100, 1], [700, 130, 0.8]]) { const xx = (x + zeit * 8) % (W + 120) - 60; ctx.globalAlpha = 1 - abend * 0.7; ellipse(xx, y, 40 * gr, 14 * gr); ctx.fill(); ellipse(xx + 26 * gr, y - 8 * gr, 24 * gr, 13 * gr); ctx.fill(); ctx.globalAlpha = 1; }
    const stein = mischFarbe('#c4b9a0', '#4a4560', abend), fuge = mischFarbe('#9a917e', '#332f45', abend), dach = mischFarbe('#9c2a35', '#4a1a2a', abend * 0.8);
    // Die Mauer mit Zinnen
    ctx.fillStyle = stein; ctx.fillRect(0, 232, W, BODEN - 232);
    for (let x = 0; x < W; x += 48) ctx.fillRect(x, 210, 28, 24);
    ctx.strokeStyle = fuge; ctx.lineWidth = 2;
    for (let y = 258, z = 0; y < BODEN; y += 26, z++) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      for (let x = (z % 2) * 30; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 26); ctx.stroke(); }
    }
    // Das Burgtor mit Fallgitter
    if (tor) {
      ctx.fillStyle = mischFarbe('#2a1c14', '#0e0a10', abend);
      ctx.beginPath(); ctx.moveTo(W / 2 - 70, BODEN); ctx.lineTo(W / 2 - 70, 320); ctx.arc(W / 2, 320, 70, Math.PI, 0); ctx.lineTo(W / 2 + 70, BODEN); ctx.fill();
      ctx.strokeStyle = mischFarbe('#6a5a48', '#3a3040', abend); ctx.lineWidth = 4;
      for (let x = W / 2 - 56; x <= W / 2 + 56; x += 22) { ctx.beginPath(); ctx.moveTo(x, 262); ctx.lineTo(x, 345); ctx.stroke(); }
      for (let y = 280; y < 345; y += 22) { ctx.beginPath(); ctx.moveTo(W / 2 - 66, y); ctx.lineTo(W / 2 + 66, y); ctx.stroke(); }
    }
    banner(275, 244, '#9c2a35'); banner(685, 244, '#2e5fa8');
    turm(80, 140, stein, fuge, dach); turm(880, 140, stein, fuge, dach);
    fackel(370, 330, abend); fackel(590, 330, abend);
    // Der Burghof (Rasen + Pflasterweg)
    ctx.fillStyle = mischFarbe('#6f9e4e', '#2c4430', abend); ctx.fillRect(0, BODEN, W, H - BODEN);
    ctx.fillStyle = mischFarbe('#b8ad94', '#4e4a5a', abend);
    ctx.beginPath(); ctx.moveTo(W / 2 - 70, BODEN); ctx.lineTo(W / 2 + 70, BODEN); ctx.lineTo(W / 2 + 230, H); ctx.lineTo(W / 2 - 230, H); ctx.fill();
    ctx.strokeStyle = fuge; ctx.lineWidth = 2;
    for (let y = BODEN + 18; y < H; y += 22) { const b = 70 + (y - BODEN) * 0.88; ctx.beginPath(); ctx.moveTo(W / 2 - b, y); ctx.lineTo(W / 2 + b, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, BODEN, W, 8);   // Schatten der Mauer
    if (abend > 0.3) { ctx.fillStyle = `rgba(20,10,50,${(abend - 0.3) * 0.35})`; ctx.fillRect(0, 0, W, H); }
  }
  // 🌹 Der Burggarten: Mauer hinten, Rosen, Obstbäume, Seerosenteich
  function burgGarten() {
    const g = ctx.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, '#6fb8f0'); g.addColorStop(1, '#d8f1ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe066'; ellipse(150, 120, 32, 32); ctx.fill();
    ctx.fillStyle = '#c4b9a0'; ctx.fillRect(0, 230, W, 110); for (let x = 0; x < W; x += 48) ctx.fillRect(x, 210, 28, 22);
    ctx.strokeStyle = '#9a917e'; ctx.lineWidth = 2; for (let y = 256; y < 340; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    turm(820, 120, '#c4b9a0', '#9a917e', '#2e5fa8');
    ctx.fillStyle = '#62a84a'; ctx.fillRect(0, 330, W, H - 330);
    ctx.fillStyle = '#3f8a35'; for (let x = 0; x < W; x += 70) { ellipse(x + 35, 340, 44, 26); ctx.fill(); }   // Hecke
    for (const [x, y] of [[90, 395], [330, 380], [560, 390]]) {   // 🌹 Rosenbüsche
      ctx.fillStyle = '#2f7a2a'; ellipse(x, y, 50, 30); ctx.fill();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#e8322a' : '#ff6b8a'; ellipse(x - 34 + k * 13, y - 10 + (k % 3) * 9, 7, 7); ctx.fill(); }
    }
    zeichneRequisit({ art: 'obstbaum', x: 700, y: 400, g: 1.6 });
    zeichneRequisit({ art: 'obstbaum', x: 470, y: 360, g: 1.1 });
    ctx.fillStyle = '#4a90c8'; ellipse(150, 520, 120, 30); ctx.fill();   // Teich
    ctx.fillStyle = '#7ec0ee'; ellipse(130, 514, 80, 14); ctx.fill();
    for (const [x, y] of [[100, 522], [190, 512]]) { ctx.fillStyle = '#3f9a3a'; ellipse(x, y, 14, 6); ctx.fill(); ctx.fillStyle = '#ffb3d1'; ellipse(x + 3, y - 3, 4, 4); ctx.fill(); }
  }
  // 👑 Der Thronsaal (innen, mit Kerzen)
  function thronsaal(dunkel = 0) {
    ctx.fillStyle = '#4e4658'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#3d3647'; ctx.lineWidth = 2;
    for (let y = 80, z = 0; y < 340; y += 28, z++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (z % 2) * 35; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke(); } }
    // Fenster mit Abendhimmel
    const g = ctx.createLinearGradient(0, 90, 0, 230); g.addColorStop(0, '#1c1f3a'); g.addColorStop(1, '#c77dff');
    ctx.fillStyle = '#2a2430'; rundesRechteck(W / 2 - 58, 86, 116, 156, 58); ctx.fill();
    ctx.fillStyle = g; rundesRechteck(W / 2 - 48, 96, 96, 140, 48); ctx.fill();
    ctx.fillStyle = '#2a2430'; ctx.fillRect(W / 2 - 3, 96, 6, 140); ctx.fillRect(W / 2 - 48, 160, 96, 5);
    // Boden + roter Teppich zum Thron
    ctx.fillStyle = '#6b6370'; ctx.fillRect(0, 340, W, H - 340);
    ctx.strokeStyle = '#5a5262'; for (let y = 370; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = '#9c2a35'; ctx.beginPath(); ctx.moveTo(W / 2 - 55, 340); ctx.lineTo(W / 2 + 55, 340); ctx.lineTo(W / 2 + 190, H); ctx.lineTo(W / 2 - 190, H); ctx.fill();
    ctx.fillStyle = '#c9a227'; ctx.fillRect(W / 2 - 58, 338, 116, 4);
    // Thron
    ctx.fillStyle = '#c9a227'; rundesRechteck(W / 2 - 46, 248, 92, 100, 14); ctx.fill();
    ctx.fillStyle = '#9c2a35'; rundesRechteck(W / 2 - 34, 262, 68, 66, 10); ctx.fill();
    ctx.fillStyle = '#c9a227'; for (const dx of [-36, 0, 36]) dreieck(W / 2 + dx - 10, 250, W / 2 + dx + 10, 250, W / 2 + dx, 228);   // Krone oben
    banner(260, 96, '#9c2a35', 150); banner(700, 96, '#2f7a3a', 150);
    zeichneRequisit({ art: 'ruestung', x: 345, y: 350, g: 1.6 }); zeichneRequisit({ art: 'ruestung', x: 615, y: 350, g: 1.6 });
    zeichneRequisit({ art: 'kerzenleuchter', x: 70, y: 520, g: 2.0 }); zeichneRequisit({ art: 'kerzenleuchter', x: 890, y: 520, g: 2.0 });
    if (dunkel) { ctx.fillStyle = `rgba(10,0,20,${dunkel})`; ctx.fillRect(0, 0, W, H); }
  }
  const saeule = (x) => {   // Dicke Säule im Thronsaal (zum Verstecken!)
    ctx.fillStyle = '#8a8296'; ctx.fillRect(x - 38, 60, 76, 480);
    ctx.fillStyle = '#a39bb0'; ctx.fillRect(x - 38, 60, 18, 480);
    ctx.fillStyle = '#6e6680'; ctx.fillRect(x - 50, 500, 100, 30); ctx.fillRect(x - 50, 70, 100, 24);
  };
  // 🔔 Der Treffen-Saal in der Burg
  function rittersaal(titel = '🔔 Herden-Treffen – Wer ist der Wolf?') {
    trRaum('#3a2c4a', '#140c22');
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2;
    for (let y = 100, z = 0; y < 540; y += 32, z++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (z % 2) * 40; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke(); } }
    banner(48, 64, '#9c2a35', 200); banner(912, 64, '#2e5fa8', 200);
    fackel(48, 470, 1); fackel(912, 470, 1);
    if (titel) text(titel, W / 2, 92, 24, '#ffd166');
  }

  // ---------- 🐑 Figuren-Extras ----------
  const ziegenDeko = (x, y, gr, r = 1, farbe = '#e8d9b5') => {   // 🐐 Hörnchen + Ziegenbart
    ctx.save(); ctx.translate(x, y); ctx.scale(gr * r, gr);
    ctx.strokeStyle = farbe; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    for (const dx of [-6, 0]) { ctx.beginPath(); ctx.moveTo(21 + dx, -17); ctx.quadraticCurveTo(21 + dx - 4, -31, 21 + dx - 13, -27); ctx.stroke(); }
    ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(22, 3); ctx.lineTo(29, 3); ctx.lineTo(25, 15 + Math.sin(zeit * 6) * 1.5); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.lineCap = 'butt';
  };
  const nase = (x, y, gr, laenge, r = 1) => {   // 🤥 Die Lügen-Nase (wird bei jeder Lüge länger!)
    if (laenge < 3) return;
    ctx.save(); ctx.translate(x + 28 * gr * r, y - 3 * gr); ctx.scale(r, 1);
    ctx.fillStyle = '#c98b5a'; rundesRechteck(-2, -3 * gr, laenge, 6 * gr, 3 * gr); ctx.fill();
    ctx.fillStyle = '#e8b083'; ctx.fillRect(0, -2.2 * gr, Math.max(0, laenge - 6), 1.6 * gr);
    ctx.restore();
  };
  const hut = (x, y, gr, art = 'cowboy', r = 1) => { const k = trKopf(x, y, gr, r); trHut(k.x - 3 * gr * r, k.y - 1 * gr, gr * 0.85, art); };
  const name = (n, x, y, f = '#ffffff') => text(n, x, y, 15, f);
  const meckerRinge = (x, y, s) => {   // 🐐 Määäck-Wellen
    for (let i = 0; i < 3; i++) { const w = (s * 1.4 + i / 3) % 1; ctx.strokeStyle = `rgba(255,179,107,${1 - w})`; ctx.lineWidth = 5; ellipse(x, y, 30 + w * 220, 14 + w * 90); ctx.stroke(); }
  };
  // Die Figur aus dem Banner / „Deine Rolle ist …“ bekommt ihre Extras (Hut, Nase, Hörner)
  const mitBanner = (r, farbe, deko) => {
    const sz = trBanner(r, farbe), alt = sz.malen;
    sz.malen = s => { alt(s); const k = huepfRein(vPhase(s, 0, 0.35)), z = k * (1 + s * 0.04); ctx.save(); ctx.translate(280, 330); ctx.scale(z, z); ctx.translate(-280, -330); deko(280, 330, 4.0, s); ctx.restore(); };
    return sz;
  };
  const mitRolle = (r, farbe, deko) => {
    const sz = trDeineRolle(r, farbe, 2.8), alt = sz.malen;
    sz.malen = s => { alt(s); deko(W / 2, 400 - Math.abs(Math.sin(zeit * 4)) * 6, 2.4, s); };
    return sz;
  };
  // 🪵 Das Katapult (wie im Spiel). schwung 0 = unten, 1 = abgeschossen. Gibt den Löffel zurück.
  function katapult(px, py, schwung, zittern = 0) {
    const L = 200, a0 = Math.PI - 0.3, a1 = Math.PI * 1.5 + 0.3, a = a0 + (a1 - a0) * schwung * schwung + zittern;
    const E = { x: px + Math.cos(a) * L, y: py + Math.sin(a) * L };
    ctx.fillStyle = '#7a5230'; ctx.fillRect(px - 85, py + 30, 170, 32);
    ctx.fillStyle = '#4a3220'; for (const dx of [-60, 60]) { ellipse(px + dx, py + 66, 20, 20); ctx.fill(); }
    ctx.fillStyle = '#9a6a3a'; dreieck(px - 40, py + 32, px + 40, py + 32, px, py - 6);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(E.x, E.y); ctx.stroke(); ctx.lineCap = 'butt';
    return { E, a, a0 };
  }
  const loeffel = K => { ctx.fillStyle = '#6e4b2a'; ctx.beginPath(); ctx.arc(K.E.x, K.E.y - 6, 34, Math.PI * 0.05 + K.a - K.a0, Math.PI * 0.95 + K.a - K.a0); ctx.fill(); };
  const schild = (x, y, t) => {   // Holzschild mit Countdown
    ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x - 5, y, 10, 70);
    ctx.fillStyle = '#a5784a'; rundesRechteck(x - 50, y - 40, 100, 50, 8); ctx.fill();
    text(t, x, y - 15, 26, '#fff');
  };
  const flugBahn = (E, f) => ({ x: E.x + f * 900, y: E.y - 22 - f * 1300 + f * f * 600 });   // So fliegt man vom Katapult weg
  const lasso = (ax, ay, zx, zy, zu) => {   // 🤠 Seil vom Lassoschaf zur Schlinge
    ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + zx) / 2, Math.min(ay, zy) - 70, zx, zy); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(zx, zy, zu ? 34 : 40, zu ? 22 : 15, zu ? 0 : zeit * 3, 0, Math.PI * 2); ctx.stroke();
  };
  const konfetti = () => { for (let i = 0; i < 46; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); } };
  const feuerwerk = (x, y, k, farbe) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ctx.fillStyle = farbe; ctx.globalAlpha = 1 - k; ellipse(x + Math.cos(a) * k * 90, y + Math.sin(a) * k * 90 + k * k * 30, 5, 5); ctx.fill(); } ctx.globalAlpha = 1; };
  const stern = (x, y, k) => { if (k > 1.2) return; const g = (k < 0.3 ? k / 0.3 : 1) * (1 + Math.sin(zeit * 20) * 0.15); text('✨', x, y, 40 * g, '#fff', 'center', false); };   // ✨ Pling am Himmel
  const titel = (t, y, s, t0, gr, farbe) => { const k = huepfRein(vPhase(s, t0, t0 + 0.4)); if (k <= 0) return; ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); text(t, 0, 0, gr, farbe); ctx.restore(); };

  // Die Karten beim Herden-Treffen: 2 Reihen à 3
  const KX = [110, 395, 680], KY = [140, 330];
  const treffenKarten = (opt = {}) => {   // opt[name] = { stimmen, rot, leuchten, tot }
    [['Lotte', F.lotte], ['Bolle', F.bolle], ['Wolke', F.wolke], ['Socke', F.socke], ['Flocke', F.flocke], ['Krümel', F.kruemel]].forEach(([n, f], i) => {
      trKarte(KX[i % 3], KY[Math.floor(i / 3)], n, f, opt[n] || {});
    });
  };
  const kartenSchaf = i => ({ x: KX[i % 3] + 60, y: KY[Math.floor(i / 3)] + 78 });   // Wo das Schaf auf Karte i steht
  const kartenOben = i => ({ x: KX[i % 3] + 85, y: KY[Math.floor(i / 3)] + 4 });   // Für Sprechblasen

  // ---------- 🎵 Musik: ein kleines Burg-Lied ----------
  const BURG_LIED = [294, 0, 349, 392, 440, 0, 392, 349, 330, 0, 294, 0];
  const LAUTE = (t0, mal = 1, hoch = 1) => { const m = []; for (let i = 0; i < mal; i++) m.push(...melodie(t0 + i * 12 * 0.22, BURG_LIED.map(h => h * hoch), 0.22, 'triangle', 0.05)); return m; };
  const NASE_TON = () => ton(300, 0, 0.6, 'sine', 0.1, 1000);
  const ABSCHUSS = () => { sound.boing(); WUSCH(); };

  const teile = [
    // ---------- 1. Das Match beginnt in der Schafsburg ----------
    { szene: { dauer: 3.4, malen(s) {
      burgHof(0);
      [['Lotte', F.lotte, 150], ['Bolle', F.bolle, 280], ['Wolke', F.wolke, 400], ['Socke', F.socke, 560], ['Flocke', F.flocke, 680], ['Krümel', F.kruemel, 810]].forEach(([n, f, x], j) => {
        const y = 480 + (j % 2) * 22 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.2, x < W / 2 ? 1 : -1); name(n, x, y - 52);
      });
      titel('🏰 NEUES SPIEL! 🏰', 150, s, 0.7, 50, '#ffd166');
      if (s > 1.4) trailerTitel('Karte: Die Schafsburg', 200, s - 1.4, 24, '#ffffff');
    } }, toene: [[0.1, () => sound.fanfare()], ...LAUTE(0.9)] },
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // Pssst …
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      trailerTitel('Pssst …', 140, s, 30, '#bbbbbb');
      if (s > 0.7) trailerTitel('Einer von euch ist ein WOLF 🐺', 195, s - 0.7, 32, '#ff6b6b');
      if (s > 2.2) trailerTitel('… und einer hat HÖRNER?! 🐐', 250, s - 2.2, 28, '#ffb347');
      [F.lotte, F.bolle, F.wolke, F.socke, F.flocke, F.kruemel].forEach((f, i) => {
        const x = 130 + i * 140; trSchaf(x, 450, '#15151c', 1.4);
        if (i === 3 && s > 1.6) trAugeRot(x, 450, 1.4);
        if (i === 4 && s > 2.2) ziegenDeko(x, 450, 1.4, 1, '#ffb347');
      });
    } }, toene: [[0.1, () => DROHN(3.5)], [1.6, () => fressTon.knurren()], [2.2, () => sound.meckern()]] },

    // ---------- 2. Flocke meckert im Burggarten ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      burgGarten();
      trSchaf(240, 470, F.lotte, 1.3, 1); name('Lotte', 240, 412); text('🌹', 300, 440, 26, '#fff', 'center', false);
      trSchaf(420, 500, F.wolke, 1.3, 1); name('Wolke', 420, 442);
      const fx = vMisch(1000, 720, vPhase(s, 0, 0.9)); trSchaf(fx, 480, F.flocke, 1.4, -1, s < 0.9); ziegenDeko(fx, 480, 1.4, -1); name('Flocke', fx, 418);
      if (s > 1.0 && s < 2.4) { meckerRinge(fx - 30, 460, s - 1.0); ctx.save(); ctx.translate(fx - 20 + Math.sin(zeit * 50) * 3, 340); ctx.rotate(Math.sin(zeit * 30) * 0.05); text('MÄÄÄCK!', 0, 0, 54, '#ffb347'); ctx.restore(); }
      if (s > 1.5) text('🤨', 240, 375, 32, '#fff', 'center', false);
      if (s > 1.8) text('🤨', 420, 405, 32, '#fff', 'center', false);
      if (s > 2.4) vBlase(fx - 30, 410, 'Hihi … vielleicht war ich\'s ja! 😏', 16);
    } }, toene: [...LAUTE(0.1, 1, 1.5), [1.0, () => sound.meckern()], [1.5, () => sound.hmm()]] },
    { szene: mitBanner('ziege', F.flocke, (x, y, gr) => ziegenDeko(x, y, gr)), toene: bannerMusik(0) },
    { szene: mitRolle('ziege', F.flocke, (x, y, gr) => ziegenDeko(x, y, gr)), toene: [...rolleMusik(0, 'ziege'), [1.2, () => sound.meckern()]] },

    // ---------- 3. Im Thronsaal … HAPS! ----------
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {
      thronsaal(0.15);
      trSchaf(560, 470, F.kruemel, 1.4, 1); name('Krümel', 560, 404);
      text('🎺', 625, 448, 34, '#fff', 'center', false);
      if (s < 1.6) for (let i = 0; i < 3; i++) text('♪', 670 + i * 30 + (s * 40) % 30, 420 - i * 22 - (s * 30) % 20, 24, '#ffd166', 'center', false);
      if (s > 0.2 && s < 1.6) vBlase(600, 410, 'Törööö! 🎺', 16);
      const px = vMisch(140, 250, vPhase(s, 1.2, 2.2)); trSchaf(px, 480, F.socke, 1.4, 1, s > 1.2 && s < 2.2);
      if (s > 2.0) trAugeRot(px, 480, 1.4);
      saeule(140);
      if (s > 2.4) text('😈', 300, 360, 44, '#fff', 'center', false);
    } }, toene: [[0.1, () => DROHN(3.5)], [0.3, () => sound.fanfare()], [2.0, () => HERZ()], [2.6, () => HERZ()], [3.0, () => HERZ()]] },
    { szene: { dauer: 1.6, harterSchnitt: true, malen(s) {
      trRaum('#2a0404', '#000');
      const x = vMisch(-100, W / 2, vPhase(s, 0, 0.35)); trSchaf(x, 460, F.socke, 2.6, 1, true); trAugeRot(x, 460, 2.6);
      if (s > 0.35) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.35))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 220, 90, '#ff4d4d'); }
    } }, toene: [[0.35, () => { sound.haps(); BUMM(); }]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // Wolke findet die Wolle
      thronsaal(0.3);
      vWolleHaufen(520, 490, F.kruemel, 1.6);
      const wx = vMisch(1000, 770, vPhase(s, 0, 0.6)); trSchaf(wx, 490, F.wolke, 1.4, -1, s < 0.6); name('Wolke', wx, 428);
      if (s > 0.6) text('😱', wx, 385, 40, '#fff', 'center', false);
      titel('🔔 HERDEN-TREFFEN!', 200, s, 1.0, 56, '#ffd166');
    } }, toene: [[0.6, () => sound.angst()], [1.0, () => { sound.glocke(); BUMM(); }]] },

    // ---------- 4. Das Treffen: Socke LÜGT ----------
    { szene: { dauer: 3.5, harterSchnitt: true, malen(s) {
      rittersaal('');
      const x = 330, y = 450, gr = 2.8, k = trKopf(x, y, gr);
      trSchaf(x, y, F.socke, gr, 1);
      const lang = vMisch(0, 90, vPhase(s, 0.6, 1.4)) + vMisch(0, 190, vPhase(s, 2.2, 3.2));
      nase(x, y, gr, lang);
      trSchaf(840, 480, F.lotte, 1.3, -1); name('Lotte', 840, 420);
      if (s > 2.4) text('😨', 840, 380, 34, '#fff', 'center', false);
      if (s > 0.3 && s < 2.0) vBlase(k.x - 20, k.y - 20, 'Ich hab LOTTE im Thronsaal gesehen! 😠', 18);
      if (s >= 2.0) vBlase(k.x - 20, k.y - 20, '… sie hat Krümel GEFRESSEN! Echt jetzt! 😇', 18);
    } }, toene: [[0.1, () => sound.glocke()], [0.6, NASE_TON], [2.2, NASE_TON], [2.4, () => sound.angst()]] },
    { szene: mitBanner('luegner', F.socke, (x, y, gr, s) => nase(x, y, gr, 20 + Math.min(1, s / 2) * 70)), toene: bannerMusik(0) },
    { szene: mitRolle('luegner', F.socke, (x, y, gr, s) => nase(x, y, gr, 20 + Math.min(1, s / 2) * 50)), toene: [...rolleMusik(0, 'luegner'), [1.0, NASE_TON]] },
    { szene: { dauer: 4.4, harterSchnitt: true, malen(s) {   // Abstimmung: alle glauben Socke …
      rittersaal();
      const st = Math.floor(vPhase(s, 1.8, 3.2) * 3.99);
      treffenKarten({ Lotte: { stimmen: st, leuchten: true, rot: s > 3.6 }, Flocke: { stimmen: s > 2.6 ? 1 : 0 }, Krümel: { tot: true } });
      const so = kartenSchaf(3); nase(so.x, so.y, 0.9, 30 + vPhase(s, 0, 3) * 40);
      if (s > 0.3 && s < 1.8) vBlase(kartenOben(0).x, kartenOben(0).y, 'Ich war\'s NICHT! 😭', 16);
      if (s > 1.8 && s < 3.6) vBlase(kartenOben(4).x, kartenOben(4).y, 'Wählt MICH! ICH war\'s! 😏', 16);
      if (s > 2.2 && s < 3.6) text('🙄', KX[2] + 125, KY[0] + 75, 30, '#fff', 'center', false);
      if (s > 3.6) trailerTitel('Lotte fliegt raus … 😢', 500, s - 3.6, 28, '#ffd166');
    } }, toene: [[0.3, () => sound.traurig()], [1.8, () => sound.klack()], [2.15, () => sound.klack()], [2.5, () => sound.klack()], [2.6, () => sound.meckern()], [2.9, () => sound.klack()], [3.6, () => BUMM()]] },

    // ---------- 5. Ab ins Katapult! ----------
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {
      burgHof(0.55, false);
      const auf = 2.6, schwung = begrenzt((s - auf) / 0.25, 0, 1), zitter = s > 1.6 && s < auf ? Math.sin(zeit * 50) * 0.01 : 0;
      const K = katapult(640, 440, schwung, zitter);
      let lx, ly, dreh = 0;
      if (s < 0.8) { lx = vMisch(300, K.E.x, s / 0.8); ly = vMisch(500, K.E.y - 22, s / 0.8); }
      else if (s < auf + 0.25) { lx = K.E.x; ly = K.E.y - 22; }
      else { const p = flugBahn(K.E, s - auf - 0.25); lx = p.x; ly = p.y; dreh = (s - auf) * 9; }
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(dreh); trSchaf(0, 0, F.lotte, 1.3, s < 0.8 ? 1 : -1, s < 0.8); ctx.restore();
      loeffel(K);
      if (s < auf) name('Lotte', lx, ly - 52);
      if (s > 0.9 && s < auf) vBlase(lx, ly - 64, 'Ich will nicht fliegen! 😢', 16);
      schild(870, 400, s < 0.8 ? '🪵' : s < auf ? String(3 - Math.floor(vPhase(s, 0.8, auf) * 2.99)) : '💥');
      [['Flocke', F.flocke, 60], ['Bolle', F.bolle, 140], ['Wolke', F.wolke, 220]].forEach(([n, f, x], j) => { trSchaf(x, 500 + (j % 2) * 10, f, 1.1, 1); if (n === 'Flocke') ziegenDeko(x, 500, 1.1); });
      trSchaf(300, 505, F.socke, 1.1, 1); nase(300, 505, 1.1, 70);
      if (s > auf && s < auf + 1.2) text('BOING!', 700, 170, 46 + (s - auf) * 30, '#ffd166');
      if (s > 3.0) vBlase(60, 470, 'Menno! Warum nicht ICH? 😤', 15);
    } }, toene: [[0.1, () => DROHN(2.6)], [0.8, TICK], [1.4, TICK], [2.0, TICK], [2.6, ABSCHUSS], [3.0, () => sound.meckern()]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // 🤠 Vote stoppen!
      burgHof(0.6, false);
      ctx.fillStyle = 'rgba(10,10,30,0.5)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(820, 150); ctx.rotate(1.2); trSchaf(0, 0, F.lotte, 0.8, -1); ctx.restore();   // Lotte – mitten im Flug
      text('⏸', 820, 90, 30, '#fff', 'center', false);
      const gr = 2.4, x = 290, y = 450, k = trKopf(x, y, gr);
      trSchaf(x, y, F.bolle, gr, 1);
      const fall = vPhase(s, 0.1, 0.4); ctx.save(); ctx.translate(0, -(1 - fall) * 300); hut(x, y, gr); ctx.restore();
      if (s > 0.5) vBlase(k.x, k.y - 40, 'Moment mal, Partner! 🤠', 20);
      const B = { x: 540, y: 440, w: 300, h: 60 }, druck = s > 1.5 && s < 1.8;
      ctx.fillStyle = druck ? '#ffffff' : '#ffb36b'; rundesRechteck(B.x, B.y, B.w, B.h, 14); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; rundesRechteck(B.x, B.y, B.w, B.h, 14); ctx.stroke();
      text('🤠 Vote stoppen!', B.x + B.w / 2, B.y + B.h / 2, 26, '#1b1f3a', 'center', false);
      const m = vMausWeg(s, [[0, 900, 560], [0.6, 900, 560], [1.4, 700, 472]]); vMaus(m.x, m.y, druck);
    } }, toene: [[0.1, () => ton(600, 0, 0.3, 'sine', 0.1, 200)], [0.4, () => sound.plopp()], [0.5, () => sound.hmm()], [1.5, () => sound.pling()]] },
    { szene: mitBanner('lasso', F.bolle, (x, y, gr) => hut(x, y, gr)), toene: bannerMusik(0) },
    { szene: mitRolle('lasso', F.bolle, (x, y, gr) => hut(x, y, gr)), toene: rolleMusik(0, 'lasso') },

    // ---------- 6. Das Lasso fängt Lotte! ----------
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {
      burgHof(0.65, false);
      const bx = 160, by = 490, k = trKopf(bx, by, 1.5);
      // Lotte fliegt … wird gefangen … und zurückgezogen
      const fang = 1.2, zieh = vPhase(s, 1.6, 3.2), e = zieh * zieh * (3 - 2 * zieh);
      let lx, ly;
      if (s < fang) { const f = s / fang; lx = vMisch(480, 720, f); ly = vMisch(280, 190, f) - Math.sin(f * Math.PI) * 30; }
      else { lx = vMisch(720, 320, e); ly = vMisch(190, 495, e) - Math.sin(e * Math.PI) * 120; }
      const flug = Math.min(1, s / fang);
      const zx = s < fang ? vMisch(k.x + 10, lx, flug) : lx, zy = s < fang ? vMisch(k.y - 30, ly, flug) - Math.sin(flug * Math.PI) * 100 : ly;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(s < 3.2 ? s * 8 : 0); trSchaf(0, 0, F.lotte, 1.3, -1); ctx.restore();
      lasso(k.x + 12, k.y + 4, zx, zy, s >= fang);
      trSchaf(bx, by, F.bolle, 1.5, 1); hut(bx, by, 1.5);
      [['Wolke', F.wolke, 620], ['Socke', F.socke, 730], ['Flocke', F.flocke, 840]].forEach(([n, f, x]) => { trSchaf(x, 500, f, 1.1, -1); if (n === 'Socke') nase(x, 500, 1.1, 70, -1); if (n === 'Flocke') ziegenDeko(x, 500, 1.1, -1); if (s > 3.2) text(n === 'Socke' ? '😬' : '😮', x, 440, 30, '#fff', 'center', false); });
      if (s > fang && s < 2.2) text('HAB DICH!', lx, ly - 70, 32, '#ffd166');
      if (s > 2.2 && s < 3.4) text('YEE-HAW!', 740, 300, 54, '#ffd166');
      if (s > 3.2) vBlase(320, 450, 'Puh! Danke, Bolle! 🥹', 16);
    } }, toene: [[0.1, () => sound.lasso()], [1.2, () => sound.boing()], [1.6, WUSCH], [2.2, () => ton(500, 0, 0.5, 'square', 0.06, 900)], ...melodie(2.3, WESTERN.slice(0, 5), 0.18, 'sine', 0.08), [3.2, () => sound.plopp()]] },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // ECHT! – Lotte war kein Wolf
      rittersaal('🤠 Das Lasso zeigt die Wahrheit …');
      const B = { x: W / 2 - 150, y: 130, w: 300, h: 220 }, gr = 1 + Math.max(0, 0.4 - (s - 0.6)) * 2;
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; rundesRechteck(B.x, B.y, B.w, B.h, 16); ctx.fill();
      ctx.strokeStyle = '#c8954a'; ctx.lineWidth = 6; const zu = vPhase(s, 0, 0.5); ctx.beginPath(); ctx.ellipse(W / 2, B.y + B.h / 2, B.w / 2 + 30 - zu * 18, B.h / 2 + 30 - zu * 18, 0, 0, Math.PI * 2); ctx.stroke();
      if (s > 0.6) {
        ctx.fillStyle = 'rgba(74,222,128,0.3)'; rundesRechteck(B.x, B.y, B.w, B.h, 16); ctx.fill();
        text('🐑', W / 2 + 80, 250, 50 * gr, '#fff', 'center', false); text('ECHT!', W / 2 + 80, 318, 30, '#4ade80');
      }
      trSchaf(W / 2 - 50, 290, F.lotte, 1.6); text('Lotte', W / 2 + 80, 178, 22, '#fff');
      if (s > 1.0) trailerTitel('Lotte ist KEIN Wolf! ✨', 420, s - 1.0, 34, '#4ade80');
      if (s > 1.9) trailerTitel('Aber … wer hat dann GELOGEN? 🤔', 480, s - 1.9, 30, '#ffffff');
    } }, toene: [[0.6, () => sound.geschafft()], [1.9, () => sound.hmm()]] },

    // ---------- 7. Zweites Treffen: Die Nase verrät alles! ----------
    { szene: { dauer: 4.8, harterSchnitt: true, malen(s) {
      rittersaal();
      const st = Math.floor(vPhase(s, 2.8, 3.8) * 3.99);
      treffenKarten({ Socke: { stimmen: st, leuchten: s > 2.8, rot: s > 4.0 }, Flocke: { stimmen: s > 3.6 ? 1 : 0 }, Krümel: { tot: true } });
      const so = kartenSchaf(3);
      nase(so.x, so.y, 0.9, 60 + vPhase(s, 1.6, 2.6) * 360);   // Bei der Lüge wächst sie quer über den Tisch!
      if (s > 0.3 && s < 1.6) vBlase(kartenOben(0).x, kartenOben(0).y, 'SOCKE hat gelogen! 😠', 16);
      if (s > 1.6 && s < 3.2) vBlase(kartenOben(3).x, kartenOben(3).y, 'Ich?! Ich lüge NIE! 😇', 16);
      if (s > 2.4 && s < 3.6) text('😂', KX[1] + 125, KY[0] + 75, 30, '#fff', 'center', false);
      if (s > 3.2) vBlase(kartenOben(4).x + 30, kartenOben(4).y, 'Und MICH! Bitteee! 😏', 16);
      if (s > 4.0) trailerTitel('Socke fliegt raus!', 505, s - 4.0, 28, '#ff6b6b');
    } }, toene: [[0.1, () => sound.glocke()], [1.6, NASE_TON], [1.9, () => ton(200, 0, 0.8, 'square', 0.06, 1400)], [2.8, () => sound.klack()], [3.1, () => sound.klack()], [3.4, () => sound.klack()], [3.6, () => sound.meckern()], [4.0, () => BUMM()]] },
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {   // Socke + Nase fliegen weg
      burgHof(0.85, false);
      const auf = 1.2, schwung = begrenzt((s - auf) / 0.25, 0, 1);
      const K = katapult(640, 440, schwung, s < auf ? Math.sin(zeit * 50) * 0.01 : 0);
      let sx = K.E.x, sy = K.E.y - 22, dreh = 0;
      if (s > auf + 0.25) { const p = flugBahn(K.E, (s - auf - 0.25) * 0.55); sx = p.x; sy = p.y; dreh = (s - auf) * 5; }
      if (s > auf + 0.9) stern(880, 110, s - auf - 0.9);   // ✨ Pling – weg ist er!
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(dreh); trSchaf(0, 0, F.socke, 1.3, -1); nase(0, 0, 1.3, 160, -1); if (s > 0.3) trAugeRot(0, 0, 1.3, -1); ctx.restore();
      loeffel(K);
      [['Lotte', F.lotte, 80], ['Bolle', F.bolle, 170], ['Wolke', F.wolke, 260]].forEach(([n, f, x], j) => { trSchaf(x, 500 + (j % 2) * 10, f, 1.1, 1); if (n === 'Bolle') hut(x, 500 + 10, 1.1); });
      trSchaf(870, 505, F.flocke, 1.1, -1); ziegenDeko(870, 505, 1.1, -1);
      if (s < auf) vBlase(100, 470, 'Tschüss, Lügennase! 👋', 15);
      if (s > 1.7) { ctx.globalAlpha = Math.min(1, (s - 1.7) / 0.5); ctx.fillStyle = 'rgba(0,0,0,0.55)'; rundesRechteck(110, 262, 740, 76, 16); ctx.fill(); ctx.globalAlpha = 1; trailerTitel('Socke war der LÜGENBARON! 🤥🐺', 300, s - 1.7, 34, '#ff6b6b'); }
    } }, toene: [[1.2, ABSCHUSS], [1.5, () => ton(1200, 0, 1.4, 'sine', 0.07, 300)], [1.7, () => { BUMM(); fressTon.knurren(); }], [2.1, () => sound.pling()]] },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // Die Schafe gewinnen!
      burgHof(0.95, false);
      feuerwerk(250, 170, (s % 1.2) / 0.9, '#ffd166'); feuerwerk(700, 140, ((s + 0.6) % 1.2) / 0.9, '#6fe3ff');
      konfetti();
      [[F.lotte, 220], [F.bolle, 370], [F.wolke, 520]].forEach(([f, x], j) => { const y = 480 - Math.abs(Math.sin(zeit * 7 + j)) * 30; trSchaf(x, y, f, 1.4, 1); if (f === F.bolle) hut(x, y, 1.4); });
      ctx.globalAlpha = 0.5; trSchaf(650, 330 + Math.sin(zeit * 3) * 10, F.kruemel, 1.2, -1, false, true); ctx.globalAlpha = 1;   // Krümel jubelt als Geist
      trSchaf(850, 500, F.flocke, 1.3, -1); ziegenDeko(850, 500, 1.3, -1);
      if (s > 1.4) vBlase(800, 436, 'Und ICH?! Mich wollte KEINER! 😤', 15);
      titel('🐑 SCHAFE GEWINNEN! 🎉', 160, s, 0.1, 54, '#4ade80');
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05), [1.4, () => sound.meckern()]] },

    // ---------- 8. Flocke versucht's trotzdem … ----------
    { szene: { dauer: 4.6, harterSchnitt: true, malen(s) {
      burgHof(1, false);
      const auf = 1.9, schwung = begrenzt((s - auf) / 0.25, 0, 1);
      const K = katapult(560, 440, schwung);
      let fx, fy, dreh = 0;
      if (s < 0.9) { fx = vMisch(880, K.E.x, s / 0.9); fy = vMisch(500, K.E.y - 22, s / 0.9); }
      else if (s < auf + 0.25) { fx = K.E.x; fy = K.E.y - 22; }
      else { const p = flugBahn(K.E, s - auf - 0.25); fx = p.x; fy = p.y; dreh = (s - auf) * 9; }
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(dreh); trSchaf(0, 0, F.flocke, 1.3, -1, s < 0.9); ziegenDeko(0, 0, 1.3, -1); ctx.restore();
      loeffel(K);
      if (s > 0.9 && s < auf) vBlase(fx, fy - 60, 'Dann flieg ich eben SELBST! 😏', 16);
      if (s > auf && s < 2.4) text('BOING!', 650, 220, 44, '#ffd166');
      if (s > auf + 0.7) stern(880, 110, s - auf - 0.7);
      if (s > 2.4) { const k = huepfRein(vPhase(s, 2.4, 2.8)); ctx.save(); ctx.translate(W / 2, 170); ctx.rotate(-0.05); ctx.scale(k, k); text('🐐 ZIEGE GEWINNT!?', 0, 0, 58, '#ffb347'); ctx.restore(); }
      if (s > 3.2) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; rundesRechteck(140, 470, 680, 50, 14); ctx.fill(); trailerTitel('Nö! Man muss RAUSGEWÄHLT werden, Flocke! 😂', 495, s - 3.2, 24, '#ffffff'); }
    } }, toene: [[0.2, () => sound.meckern()], [1.9, ABSCHUSS], [2.4, () => sound.siegZiege(0)], [2.6, () => sound.pling()], [3.2, () => sound.fehler()]] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['luegner', 'lasso', 'ziege'], () => burgHof(0.85)), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchBurg = { titel: '🎥 Schafsburg: Lügennase & Lasso', trailer: true, szenen, musik };
})();
