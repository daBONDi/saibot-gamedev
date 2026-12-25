// 🎥 Match-Trailer: 🌕 Vollmond-Nacht (Werwolf-Jagd) – Schafs-Werwolf, Mäh-genieur, Bastler (Idee von Tobias)
// Mitspieler: 🌕 Socke (Werwolf, lila) · 🪛 Bolle (Mäh-genieur, blau, mit Bauhelm) · 🔧 Wolke (Bastler, gelb)
//             Lotte (pink) · Krümel (grün)
'use strict';
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke };
  const BODEN = 380;   // Hier fängt die Wiese an

  // ---------- 🌳 Ein kahler, gruseliger Baum (Äste wachsen immer kleiner nach außen) ----------
  const ast = (x, y, laenge, winkel, dicke, tiefe, nr) => {
    const wackel = Math.sin(zeit * 1.3 + nr) * 0.015 * (5 - tiefe);
    const x2 = x + Math.cos(winkel + wackel) * laenge, y2 = y + Math.sin(winkel + wackel) * laenge;
    ctx.lineWidth = dicke; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    if (tiefe <= 0) return;
    ast(x2, y2, laenge * 0.72, winkel - 0.42 - (nr % 3) * 0.09, dicke * 0.62, tiefe - 1, nr * 3 + 1);
    ast(x2, y2, laenge * 0.68, winkel + 0.38 + (nr % 2) * 0.12, dicke * 0.62, tiefe - 1, nr * 3 + 2);
  };
  const baum = (x, y, gr = 1, farbe = '#120c16') => {
    ctx.strokeStyle = farbe; ctx.lineCap = 'round';
    ast(x, y, 90 * gr, -Math.PI / 2 + 0.05, 16 * gr, 4, Math.round(x) % 7 + 1);
    ctx.lineCap = 'butt';
  };

  // ---------- 🏚️ Die alte, schiefe Scheune ----------
  const scheune = (x, y, gr = 1, fenster = true) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr); ctx.rotate(-0.03);
    ctx.fillStyle = '#24161a'; ctx.fillRect(-110, -150, 220, 150);
    ctx.fillStyle = '#1a0f12'; dreieck(-130, -148, 4, -250, 132, -142);   // Schiefes Dach
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2;
    for (let i = -100; i < 110; i += 22) { ctx.beginPath(); ctx.moveTo(i, -148); ctx.lineTo(i, 0); ctx.stroke(); }   // Bretter
    ctx.fillStyle = '#0d0709'; ctx.fillRect(-40, -95, 80, 95);   // Tor
    ctx.strokeStyle = '#3a2428'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, -95); ctx.lineTo(40, 0); ctx.moveTo(40, -95); ctx.lineTo(-40, 0); ctx.stroke();
    if (fenster) {   // Ein Fenster mit flackerndem Licht
      const fl = 0.55 + Math.sin(zeit * 9) * 0.15 + Math.sin(zeit * 23) * 0.1;
      ctx.fillStyle = `rgba(255,200,90,${fl})`; ctx.fillRect(-18, -205, 36, 30);
      ctx.fillStyle = '#1a0f12'; ctx.fillRect(-2, -205, 4, 30); ctx.fillRect(-18, -192, 36, 4);
    }
    ctx.restore();
  };

  // ---------- 🌕 Himmel, Mond und Wiese (sonne = 0 … 1: die Sonne geht auf!) ----------
  const himmel = (sonne = 0, mondX = 790, mondY = 150) => {
    const g = ctx.createLinearGradient(0, 0, 0, BODEN);
    g.addColorStop(0, mischFarbe('#05040f', '#4a5aa8', sonne)); g.addColorStop(1, mischFarbe('#2a1f4a', '#ffb070', sonne));
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, BODEN + 300);
    ctx.globalAlpha = 1 - sonne;
    ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const b = 0.5 + Math.sin(zeit * 2 + i) * 0.5; ctx.globalAlpha = (1 - sonne) * (0.4 + b * 0.6); ctx.fillRect((i * 173) % W, 66 + (i * 61) % 260, 2, 2); }
    // Der riesige Vollmond mit Leuchten
    ctx.globalAlpha = 1 - sonne;
    const y = mondY + sonne * 260;
    const glow = ctx.createRadialGradient(mondX, y, 30, mondX, y, 220);
    glow.addColorStop(0, 'rgba(255,245,200,0.45)'); glow.addColorStop(1, 'rgba(255,245,200,0)');
    ctx.fillStyle = glow; ctx.fillRect(mondX - 230, y - 230, 460, 460);
    ctx.fillStyle = '#fff4c8'; ellipse(mondX, y, 62, 62); ctx.fill();
    ctx.fillStyle = 'rgba(210,195,150,0.55)'; for (const [dx, dy, r] of [[-20, -14, 12], [18, 10, 15], [-8, 26, 8], [26, -22, 7]]) { ellipse(mondX + dx, y + dy, r, r); ctx.fill(); }
    ctx.globalAlpha = 1;
    // ☀️ Die Sonne kommt hoch
    if (sonne > 0) {
      const sy = BODEN + 40 - sonne * 140;
      const sg = ctx.createRadialGradient(200, sy, 20, 200, sy, 300);
      sg.addColorStop(0, `rgba(255,220,120,${0.7 * sonne})`); sg.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = sg; ctx.fillRect(-100, sy - 300, 600, 600);
      ctx.fillStyle = '#ffd34d'; ellipse(200, sy, 58, 58); ctx.fill();
    }
    // Wolken ziehen am Mond vorbei
    ctx.fillStyle = `rgba(40,30,70,${0.75 * (1 - sonne)})`;
    for (const [x0, yy, gr] of [[100, 120, 1.2], [520, 95, 1.5], [880, 190, 1]]) { const xx = (x0 + zeit * 14) % (W + 300) - 150; ellipse(xx, yy, 70 * gr, 16 * gr); ctx.fill(); ellipse(xx + 40 * gr, yy - 10 * gr, 40 * gr, 15 * gr); ctx.fill(); }
    // Hügel ganz hinten
    ctx.fillStyle = mischFarbe('#0f0a1c', '#3a4a40', sonne);
    ctx.beginPath(); ctx.moveTo(0, BODEN); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, BODEN - 30 - Math.sin(x / 130) * 22 - Math.sin(x / 47) * 6); ctx.lineTo(W, BODEN); ctx.fill();
  };
  const wiese = (sonne = 0) => {
    const g = ctx.createLinearGradient(0, BODEN, 0, H);
    g.addColorStop(0, mischFarbe('#152218', '#4f8a3a', sonne)); g.addColorStop(1, mischFarbe('#0a120c', '#3d6a30', sonne));
    ctx.fillStyle = g; ctx.fillRect(-300, BODEN, W + 600, H - BODEN + 300);
    ctx.fillStyle = mischFarbe('#1f3324', '#6abf4b', sonne);
    for (let i = 0; i < 70; i++) { const x = (i * 97) % W, y = BODEN + 10 + (i * 53) % 170; ctx.fillRect(x, y, 2, -6); ctx.fillRect(x + 4, y, 2, -9); }   // Grasbüschel
  };
  // 🌫️ Nebel kriecht über den Boden (wird ÜBER die Figuren gemalt)
  const nebel = (y0 = 470, dichte = 1) => {
    for (let i = 0; i < 9; i++) {
      const x = ((i * 170 + zeit * (i % 2 ? 22 : -16)) % (W + 400) + W + 400) % (W + 400) - 200;
      ctx.fillStyle = `rgba(190,200,255,${0.07 * dichte})`; ellipse(x, y0 + (i % 3) * 28, 190, 34); ctx.fill();
    }
  };
  // 🔦 Dunkel am Rand (wie bei der Jagd mit Taschenlampe)
  const dunkelRand = (staerke = 0.75, cx = W / 2, cy = 380) => {
    const g = ctx.createRadialGradient(cx, cy, 120, cx, cy, 620);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${staerke})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };
  // Ein schiefer, alter Zaun
  const zaun = (y, von = 0, bis = W) => {
    ctx.fillStyle = '#2e1f17';
    for (let x = von + 10, i = 0; x < bis; x += 58, i++) { ctx.save(); ctx.translate(x, y); ctx.rotate(((i * 37) % 7 - 3) * 0.03); ctx.fillRect(-4, -46, 9, 50); ctx.restore(); }
    ctx.save(); ctx.translate(von, y); ctx.rotate(0.01); ctx.fillRect(0, -36, bis - von, 6); ctx.restore();
    ctx.fillRect(von, y - 18, bis - von, 6);
  };
  // Der ganze Hof bei Nacht
  const hof = (opt = {}) => {
    const sonne = opt.sonne || 0;
    himmel(sonne, opt.mondX, opt.mondY);
    if (opt.scheune !== false) scheune(opt.scheuneX ?? 140, BODEN + 6, 0.9);
    for (const [x, gr] of opt.baeume || [[330, 1.1], [905, 1.3]]) baum(x, BODEN + 8, gr, mischFarbe('#120c16', '#3a2a20', sonne));
    wiese(sonne);
    if (opt.zaun !== false) zaun(BODEN + 30);
    for (const [x, y] of opt.gruben || []) vGrube(x, y);
  };

  // ---------- Die Figuren ----------
  // 🌕 Der Werwolf aus dem echten Spiel (zeichneWerwolf), nur größer
  const werwolf = (x, y, gr, richtung = 1, laeuft = false, nameAn = true) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
    if (!nameAn) { ctx.beginPath(); ctx.rect(-300, -43, 600, 400); ctx.clip(); }   // (ohne Namensschild)
    zeichneWerwolf({ x: 0, y: 0, richtung, laeuft, phase: zeit * 14, name: nameAn ? 'Socke' : '', istSpieler: false });
    ctx.restore();
  };
  // 🪛 Bolle mit Bauhelm
  const bolle = (x, y, gr, richtung = 1, laeuft = false) => {
    trSchaf(x, y, F.bolle, gr, richtung, laeuft);
    const k = trKopf(x, y, gr, richtung); trHut(k.x, k.y - 4 * gr, gr * 0.75, 'helm');
  };
  // 🔧 Wolke mit Werkzeugkiste
  const wolke = (x, y, gr, richtung = 1, laeuft = false) => {
    trSchaf(x, y, F.wolke, gr, richtung, laeuft);
    text('🧰', x - 30 * gr * richtung, y + 4 * gr, 22 * gr, '#fff', 'center', false);
  };
  const name = trName;
  const augeRot = trAugeRot;

  // 🚪 Das alte Gatter: zu = 0 (offen) … 1 (zu), kaputt = hängt schief und wackelt
  const gatter = (x, y, zu, kaputt = false) => {
    ctx.fillStyle = '#3a2418'; ctx.fillRect(x - 8, y - 120, 16, 124); ctx.fillRect(x + 132, y - 120, 16, 124);   // Pfosten
    ctx.save(); ctx.translate(x + 6, y - 100);
    if (kaputt) ctx.rotate(0.35 + Math.sin(zeit * 7) * 0.06);
    const b = 120 * Math.max(0.12, zu);   // Offen sieht man es von der Seite (schmal)
    ctx.fillStyle = '#7a4f2e'; for (let i = 0; i < 4; i++) ctx.fillRect(0, 4 + i * 22, b, 12);
    ctx.fillStyle = '#5e3a20'; ctx.fillRect(0, 0, 10, 90); ctx.fillRect(b - 10, 0, 10, 90);
    ctx.strokeStyle = '#5e3a20'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(4, 86); ctx.lineTo(b - 4, 4); ctx.stroke();
    ctx.restore();
    if (kaputt) { text('💥', x + 4, y - 108, 24, '#fff', 'center', false); }
  };
  // Ein kleines Schild
  const schild = (x, y, t, farbe = '#ff6b6b') => {
    ctx.fillStyle = '#3a2418'; ctx.fillRect(x - 4, y - 10, 8, 50);
    ctx.font = 'bold 16px system-ui, sans-serif'; const b = ctx.measureText(t).width + 22;
    ctx.fillStyle = '#d8b88a'; rundesRechteck(x - b / 2, y - 34, b, 30, 6); ctx.fill();
    text(t, x, y - 19, 16, farbe, 'center', false);
  };
  // So sieht die Zeit oben links aus – wie im echten Spiel
  const hud = (t, rot = false) => {
    ctx.font = `bold ${rot ? 20 : 17}px system-ui, sans-serif`; const b = ctx.measureText(t).width + 30;
    ctx.fillStyle = rot ? 'rgba(90,0,0,0.75)' : 'rgba(0,0,0,0.6)'; rundesRechteck(16, 74, b, 36, 10); ctx.fill();
    text(t, 30, 92, rot ? 20 : 17, rot ? '#ff6b6b' : '#fff', 'left', false);
  };
  const gross = (t, x, y, gr, farbe, s, a = 0, b = 0.4) => {   // Text hüpft groß rein
    const k = huepfRein(vPhase(s, a, a + b)); if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(t, 0, 0, gr, farbe); ctx.restore();
  };
  const sterneKreisen = (x, y, gr = 1) => {   // 💫 Benommen!
    for (let i = 0; i < 4; i++) { const a = zeit * 5 + i * Math.PI / 2; text('⭐', x + Math.cos(a) * 46 * gr, y + Math.sin(a) * 14 * gr, 20 * gr, '#fff', 'center', false); }
  };

  // ---------- 🎵 Musik ----------
  const NACHT = [220, 0, 262, 0, 247, 0, 196, 0, 220, 0, 175, 0, 196, 0, 165, 0];   // Gruselige kleine Melodie
  const nachtMusik = (t0, dauer, tempo = 0.32) => { const m = []; for (let t = t0, i = 0; t < t0 + dauer - 0.15; t += tempo, i++) { const h = NACHT[i % 16]; m.push([t, () => { if (h) ton(h, 0, tempo * 1.6, 'triangle', 0.05); if (i % 4 === 0) ton(55, 0, 0.3, 'sine', 0.18, 40); }]); } return m; };
  const JAGD = [330, 311, 330, 311, 330, 247, 294, 262];
  const jagdMusik = (t0, dauer) => { const m = []; for (let t = t0, i = 0; t < t0 + dauer - 0.1; t += 0.15, i++) m.push([t, () => { ton(JAGD[i % 8], 0, 0.12, 'square', 0.035); if (i % 2 === 0) ton(70, 0, 0.1, 'sine', 0.22, 45); }]); return m; };
  const AUUUH = () => { ton(300, 0, 2.0, 'sawtooth', 0.09, 520); ton(305, 0.05, 2.0, 'sine', 0.1, 530); ton(150, 0, 2.0, 'square', 0.03, 260); };   // Heulen!
  const ZAHL = n => () => ton(n > 10 ? 880 : 440 + n * 25, 0, 0.12, 'square', 0.07);

  const teile = [
    // ---------- 1. Vollmond über dem alten Hof ----------
    { szene: { dauer: 3.6, malen(s) {
      hof({ gruben: [[640, 520]], mondX: 850, mondY: 135 });
      trGlockenPfahl(W / 2, 470, s < 1.4);
      [['Lotte', F.lotte, 150, 1], ['Bolle', F.bolle, 290, 1], ['Socke', F.socke, 620, -1], ['Krümel', F.kruemel, 760, -1], ['Wolke', F.wolke, 880, -1]].forEach(([n, f, x, r], j) => {
        const y = 480 + (j % 2) * 18 - Math.abs(Math.sin(zeit * 5 + j)) * 4;
        if (n === 'Bolle') bolle(x, y, 1.2, r); else if (n === 'Wolke') wolke(x, y, 1.2, r); else trSchaf(x, y, f, 1.2, r);
        name(n, x, y - 62);
      });
      nebel(490, 1);
      gross('🌕 VOLLMOND-NACHT', W / 2, 150, 52, '#fff4c8', s, 0.5);
      gross('Werwolf-Jagd!', W / 2, 212, 30, '#ff9a9a', s, 1.1);
    } }, toene: [[0.1, () => sound.glocke()], [0.3, () => DROHN(3.4)], [1.6, () => sound.huuu()], ...nachtMusik(0.5, 3.0)] },

    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Pssst …
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const mg = ctx.createRadialGradient(W / 2, 470, 20, W / 2, 470, 420); mg.addColorStop(0, 'rgba(255,245,200,0.22)'); mg.addColorStop(1, 'rgba(255,245,200,0)');
      ctx.fillStyle = mg; ctx.fillRect(0, 0, W, H);   // Fahles Mondlicht von unten
      trailerTitel('Pssst …', 120, s, 28, '#bbbbbb');
      if (s > 0.7) trailerTitel('Einer von euch ist ein WERWOLF 🌕', 175, s - 0.7, 32, '#ff6b6b');
      [F.lotte, F.bolle, F.socke, F.kruemel, F.wolke].forEach((f, i) => { const x = 180 + i * 150; trSchaf(x, 430, '#15151c', 1.4); if (i === 2 && s > 1.5) augeRot(x, 430, 1.4); });
      if (s > 2.0) trailerTitel('Überlebt bis zum Sonnenaufgang! ☀️', 510, s - 2.0, 24, '#ffd166');
    } }, toene: [[0.1, () => DROHN(2.9)], [1.5, () => fressTon.knurren()], [2.0, HERZ]] },

    // ---------- 2. Socke zählt bis 15 – alle verstecken sich ----------
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {
      hof({ baeume: [[230, 1.25], [880, 1.1]], scheuneX: 700, gruben: [[560, 520]] });
      trHeu(860, 510, 0.6);
      // Socke steht am Baum, Augen zu
      trSchaf(270, 480, F.socke, 1.5, -1); name('Socke', 270, 400);
      text('🙈', 270, 360 + Math.sin(zeit * 3) * 3, 36, '#fff', 'center', false);
      // Die anderen rennen weg und verstecken sich
      const k = vPhase(s, 0.2, 3.2);
      trSchaf(vMisch(380, 860, vPhase(s, 0.2, 2.0)), 500, F.lotte, 1.2, 1, s < 2.0);        // Lotte → hinters Heu
      bolle(vMisch(400, 560, vPhase(s, 0.4, 1.6)), 470 + (s > 1.6 ? 999 : 0), 1.2, 1, s < 1.6);   // Bolle → in die Grube!
      if (s > 1.6 && s < 2.2) text('PLUMPS!', 560, 470, 22, '#ffd166');
      trSchaf(vMisch(360, 1050, k), 450, F.kruemel, 1.1, 1, k < 1);                           // Krümel → weit weg
      wolke(vMisch(420, 720, vPhase(s, 0.3, 2.4)), 470, 1.1, 1, s < 2.4 && s > 0.3);           // Wolke → in die Scheune
      // Die große Zahl
      const n = s < 2.6 ? Math.min(5, 1 + Math.floor(s / 0.5)) : Math.min(15, 6 + Math.floor((s - 2.6) / 0.14));
      const pop = 1 + Math.max(0, 0.25 - ((s < 2.6 ? s % 0.5 : (s - 2.6) % 0.14) * 2));
      ctx.save(); ctx.translate(W / 2 - 60, 200); ctx.scale(pop, pop); text(String(n), 0, 0, n === 15 ? 120 : 96, n === 15 ? '#ff4d4d' : '#fff4c8'); ctx.restore();
      hud(`⏳ Noch ${15 - n} Sekunden zählen`);
      nebel(500, 1);
    } }, toene: [...[0, 0.5, 1.0, 1.5, 2.0].map((z, i) => [z + 0.02, ZAHL(i + 1)]), ...Array.from({ length: 10 }, (_, i) => [2.62 + i * 0.14, ZAHL(6 + i)]), [1.6, () => sound.plumps()], [0.1, () => DROHN(4)]] },

    // ---------- 3. AUUUH! Die Verwandlung ----------
    { szene: { dauer: 4.6, harterSchnitt: true, malen(s) {
      trRaum('#0a0618', '#000');
      // Die Wolken schieben sich vom Mond weg – er wird immer heller
      const hell = vPhase(s, 0, 1.0);
      const glow = ctx.createRadialGradient(W / 2, 230, 60, W / 2, 230, 420);
      glow.addColorStop(0, `rgba(255,245,200,${0.15 + hell * 0.45})`); glow.addColorStop(1, 'rgba(255,245,200,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = mischFarbe('#6a6450', '#fff4c8', hell); ellipse(W / 2, 230, 140, 140); ctx.fill();
      ctx.fillStyle = 'rgba(30,20,60,0.9)'; ellipse(W / 2 - 60 - hell * 400, 220, 170, 40); ctx.fill(); ellipse(W / 2 + 80 + hell * 400, 260, 160, 36); ctx.fill();
      ctx.fillStyle = '#0a0610'; ctx.fillRect(0, 470, W, 200);   // Boden
      // Socke zittert, wird dunkler und größer …
      const k = vPhase(s, 1.0, 2.3), zitter = Math.sin(zeit * 60) * 7 * k;
      if (s < 2.3) {
        const gr = 2.4 + k * 0.6;
        trSchaf(W / 2 + zitter, 470, mischFarbe(F.socke, '#2e2933', k), gr, 1);
        if (k > 0.3) augeRot(W / 2 + zitter, 470, gr);
        if (s < 1.0) text('Socke', W / 2, 360, 18, '#fff');
      } else {
        // … PUFF! Der Werwolf!
        werwolf(W / 2, 470, 2.5 + Math.sin(zeit * 3) * 0.05, 1, false, false);
        const f = vPhase(s, 2.3, 3.4);   // Wollfetzen fliegen weg
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ctx.fillStyle = `rgba(220,200,255,${1 - f})`; ellipse(W / 2 + Math.cos(a) * f * 340, 420 + Math.sin(a) * f * 200, 14 * (1 - f * 0.5), 11 * (1 - f * 0.5)); ctx.fill(); }
      }
      if (s > 2.3 && s < 2.5) { ctx.fillStyle = `rgba(255,255,255,${1 - (s - 2.3) / 0.2})`; ctx.fillRect(0, 0, W, H); }
      if (s > 2.6) { ctx.save(); ctx.translate(W / 2 + Math.sin(zeit * 40) * 4, 118); ctx.rotate(Math.sin(zeit * 20) * 0.03); const p = huepfRein(vPhase(s, 2.6, 3.0)); ctx.scale(p, p); text('AUUUUUH!', 0, 0, 72, '#ff4d4d'); ctx.restore(); }
    } }, toene: [[0.1, () => DROHN(4.5)], [1.0, () => sound.knurren()], [1.2, HERZ], [1.7, HERZ], [2.1, HERZ], [2.3, () => { BUMM(); sound.wolf(); }], [2.6, AUUUH]] },
    { szene: trBanner('werwolf', F.socke), toene: bannerMusik(0) },
    { szene: trDeineRolle('werwolf', F.socke, 2.8), toene: rolleMusik(0, 'werwolf') },

    // ---------- 4. Die Jagd beginnt – Bolle muss weg! ----------
    { szene: { dauer: 3.6, harterSchnitt: true, untertitel: 'Der Werwolf jagt Bolle …', malen(s) {
      hof({ gruben: [[790, 505]], baeume: [[140, 1.2], [600, 0.9]] });
      const bx = vMisch(330, 760, vPhase(s, 0, 2.8)), wx = vMisch(-120, 600, vPhase(s, 0.2, 3.4));
      bolle(bx, 480, 1.3, 1, s < 2.8); name('Bolle', bx, 410);
      werwolf(wx, 470, 1.5, 1, true);
      if (s > 0.6 && s < 2.6) vBlase(bx, 400, 'HIIILFE! 😱', 18);
      nebel(500, 1.2); dunkelRand(0.8, bx - 120, 420);
      hud('☀️ Sonnenaufgang in 2:30');
    } }, toene: [[0.1, () => sound.wolf()], ...jagdMusik(0, 3.6), [0.6, () => sound.angst()]] },

    { szene: { dauer: 3.6, harterSchnitt: true, untertitel: 'In die Gruben kommt der Werwolf NICHT rein!', malen(s) {
      hof({ gruben: [], baeume: [[220, 1.0]], scheune: false });
      const gx = 560, gy = 500;
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1.6, 1.6); vGrube(0, 0); ctx.restore();
      // Bolle springt rein – dreht sich und wird klein
      const k = vPhase(s, 0, 0.7);
      if (k < 1) { ctx.save(); ctx.translate(gx - 60 + k * 60, gy - 30 - Math.sin(k * Math.PI) * 70 + k * 30); ctx.rotate(k * 7); const gr = 1.5 * (1 - k * 0.9); trSchaf(0, 0, F.bolle, gr); const kk = trKopf(0, 0, gr); trHut(kk.x, kk.y - 4 * gr, gr * 0.75, 'helm'); ctx.restore(); }
      if (s > 0.6 && s < 1.6) { ctx.globalAlpha = 1 - vPhase(s, 1.0, 1.6); text('PLUMPS!', gx, gy - 90 - (s - 0.6) * 30, 34, '#ffd166'); ctx.globalAlpha = 1; }
      // Der Werwolf rast heran und bremst am Rand
      const wx = vMisch(-150, gx - 150, vPhase(s, 0.4, 1.3));
      const beug = s > 1.5 ? Math.min(1, (s - 1.5) / 0.3) * 0.25 : 0;
      ctx.save(); ctx.translate(wx, 470); ctx.rotate(beug); werwolf(0, 0, 1.8, 1, s < 1.3); ctx.restore();
      if (s > 1.5) text('👃', wx + 110, 430, 30, '#fff', 'center', false);
      if (s > 2.2) vBlase(wx + 40, 325, 'Grrr … ich pass da nicht rein! 😤', 17);
      nebel(510, 0.8);
    } }, toene: [[0.1, () => sound.plumps()], [1.3, () => sound.rutsch()], [1.6, () => sound.schnuppern()], [2.2, () => sound.knurren()]] },
    { szene: trBanner('maehneur', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('maehneur', F.bolle, 2.8), toene: rolleMusik(0, 'maehneur') },

    // ---------- 5. Unter der Erde: WUSCH! ----------
    { szene: { dauer: 2.4, harterSchnitt: true, malen(s) {
      trRaum('#2a1a10', '#140c06');
      ctx.fillStyle = '#3a2618'; ctx.fillRect(0, 210, W, 220);
      ctx.strokeStyle = '#5a3c26'; ctx.lineWidth = 8; ctx.strokeRect(-10, 210, W + 20, 220);
      for (let i = 0; i < 8; i++) { const x = ((i * 160 - s * 600) % 1280 + 1280) % 1280 - 160; ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 210); ctx.quadraticCurveTo(x + 10, 240, x - 6, 262); ctx.stroke(); }   // Wurzeln
      for (let i = 0; i < 12; i++) { const x = ((i * 120 - s * 1500) % 1440 + 1440) % 1440 - 120; ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 250 + (i * 37) % 150); ctx.lineTo(x + 90, 250 + (i * 37) % 150); ctx.stroke(); }
      text('🪱', ((700 - s * 500) % W + W) % W, 410, 26, '#fff', 'center', false);
      ctx.save(); ctx.translate(W / 2 + Math.sin(zeit * 20) * 4, 350); ctx.rotate(-0.12); bolle(0, 0, 1.9, 1); ctx.restore();
      ctx.save(); ctx.translate(W / 2 + 95, 330); ctx.rotate(-0.6 + Math.sin(zeit * 6) * 0.15); text('🪛', 0, 0, 44, '#fff', 'center', false); ctx.restore();
      gross('WUSCH!', W / 2, 150, 60, '#ffd166', s, 0.2);
      if (s > 1.2) text('😎', W / 2 - 110, 260, 36, '#fff', 'center', false);
    } }, toene: [[0, WUSCH], [0.6, WUSCH], [1.2, WUSCH], ...melodie(0.1, [330, 0, 330, 392, 0, 330, 0, 294, 330, 0], 0.2, 'square', 0.05)] },

    // ---------- 6. HOPP! – Krümel erschrickt ----------
    { szene: { dauer: 4.0, harterSchnitt: true, malen(s) {
      hof({ gruben: [], baeume: [[700, 1.2]], scheuneX: 860 });
      const gx = 300, gy = 505; vGrube(gx, gy);
      const k = vPhase(s, 0.2, 0.9), by = gy - 20 - Math.sin(k * Math.PI) * 120 + (k >= 1 ? 0 : 0);
      if (s > 0.2) { bolle(vMisch(gx, gx + 60, k), by, 1.3, 1); }
      if (s > 0.2 && s < 1.4) text('HOPP!', gx, gy - 180, 30, '#9be89b');
      const zitter = s > 1.0 ? Math.sin(zeit * 50) * 3 : 0;
      trSchaf(660 + zitter, 485, F.kruemel, 1.3, -1); name('Krümel', 660, 410);
      if (s > 1.0 && s < 2.6) vBlase(660, 400, 'WOLF!!! Der kam aus der GRUBE! 😱', 17);
      if (s > 2.6) vBlase(gx + 60, 400, 'Psst! Ich bin\'s doch – Bolle! 😅', 17);
      nebel(510, 1);
    } }, toene: [[0.2, () => sound.boing()], [1.0, () => sound.angst()], [1.1, MAEH_SCHREI], [2.6, () => sound.psst()]] },

    // ---------- 7. Zum Stall! Aber das Gatter ist KAPUTT ----------
    { szene: { dauer: 3.8, harterSchnitt: true, untertitel: 'Schnell in den Stall!', malen(s) {
      hof({ scheune: false, baeume: [[120, 1.1]], zaun: false });
      scheune(860, BODEN + 120, 1.1, true);   // Der Stall rechts
      zaun(470, 680, W);
      const gx = 520;
      gatter(gx, 520, 0.15, true);
      schild(gx - 70, 400, '⚠️ KAPUTT');
      // Bolle, Krümel und Lotte rennen durch
      [['Bolle', F.bolle, 0], ['Krümel', F.kruemel, 0.3], ['Lotte', F.lotte, 0.6]].forEach(([n, f, t0], j) => {
        const x = vMisch(80 - j * 80, 760 + j * 60, vPhase(s, t0, t0 + 2.0));
        if (n === 'Bolle') bolle(x, 500, 1.15, 1, x < 750); else trSchaf(x, 500, f, 1.15, 1, x < 750 + j * 60);
      });
      // Der Werwolf kommt …
      if (s > 2.0) { const wx = vMisch(-200, 40, vPhase(s, 2.0, 3.6)); werwolf(wx, 490, 1.4, 1, true); }
      if (s > 2.4) vBlase(790, 420, 'Das Gatter geht nicht zu!! 😱', 17);
      nebel(520, 0.9);
    } }, toene: [...jagdMusik(0, 3.8), [1.5, () => sound.knarz()], [2.4, () => sound.angst()]] },

    // ---------- 8. Wolke auf dem Scheunendach: „Ich mach das von HIER!“ ----------
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {
      himmel(0, 300, 140);
      ctx.fillStyle = '#0f0a1c'; ctx.fillRect(0, BODEN, W, H);
      // Ganz weit weg: das Gatter und der Werwolf (klein)
      ctx.save(); ctx.translate(790, 410); ctx.scale(0.35, 0.35); gatter(0, 0, 0.15, true); werwolf(-140 + Math.min(1, s / 3) * 60, -10, 1.4, 1, true, false); ctx.restore();
      text('📍 Gatter', 815, 330, 15, '#ff6b6b');
      // Das Scheunendach ganz nah
      ctx.fillStyle = '#4a2c24'; ctx.beginPath(); ctx.moveTo(-20, 560); ctx.lineTo(600, 470); ctx.lineTo(620, 620); ctx.lineTo(-20, 620); ctx.fill();   // Schräges Scheunendach
      ctx.strokeStyle = '#2e1a14'; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) { const y = 560 + i * 18; ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(610, y - 90 + i * 2); ctx.stroke(); }   // Dachschindeln
      ctx.fillStyle = '#6b4232'; ctx.beginPath(); ctx.moveTo(-20, 556); ctx.lineTo(600, 466); ctx.lineTo(600, 474); ctx.lineTo(-20, 564); ctx.fill();   // Dachkante im Mondlicht
      ctx.fillStyle = '#2b1a14'; ctx.fillRect(470, 420, 34, 70); ctx.fillStyle = '#1a0f0b'; ctx.fillRect(464, 412, 46, 12);   // Schornstein
      wolke(300, 500, 1.8, 1); name('Wolke', 300, 400);
      if (s > 0.3 && s < 1.9) vBlase(300, 390, 'Keine Panik – ich mach das von HIER! 🔧', 17);
      // Der Reparieren-Knopf wird gedrückt
      const bx = W - 100, by = H - TRAILER_BALKEN - 70, druck = s > 2.0 && s < 2.3;
      ctx.fillStyle = druck ? '#ffffff' : 'rgba(20,20,40,0.8)'; ellipse(bx, by, druck ? 44 : 48, druck ? 44 : 48); ctx.fill();
      ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 4; ellipse(bx, by, 48, 48); ctx.stroke();
      text('🔧', bx, by - 6, 34, '#fff', 'center', false); text('Reparieren', bx, by + 28, 12, '#fff', 'center', true);
      if (s > 2.0) { const w = vPhase(s, 2.0, 3.0); ctx.strokeStyle = `rgba(255,179,71,${1 - w})`; ctx.lineWidth = 6; ellipse(300, 500, 40 + w * 260, 20 + w * 120); ctx.stroke(); text('🔧', 370, 400 - w * 30, 40, '#fff', 'center', false); }
    } }, toene: [[0.3, () => sound.pling()], [2.0, () => { sound.klack(); sound.zap(); }]] },
    { szene: trBanner('bastler', F.wolke), toene: bannerMusik(0) },
    { szene: trDeineRolle('bastler', F.wolke, 2.8), toene: rolleMusik(0, 'bastler') },

    // ---------- 9. ZACK – Gatter zu! BONK! ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      hof({ scheune: false, baeume: [[120, 1.1]], zaun: false });
      scheune(860, BODEN + 120, 1.1, true);
      zaun(470, 680, W);
      const gx = 520;
      // ✨ Die Reparatur fliegt von weit her übers Feld
      const f = vPhase(s, 0, 0.6);
      if (f < 1) for (let i = 0; i < 6; i++) { const k = Math.max(0, f - i * 0.05); text(i ? '✨' : '🔧', vMisch(-40, gx + 60, k), 120 + Math.sin(k * Math.PI) * -10 + k * 300, i ? 22 : 40, '#fff', 'center', false); }
      const zu = vPhase(s, 0.6, 0.8);
      gatter(gx, 520, 0.15 + zu * 0.85, zu < 1);
      if (s > 0.8 && s < 2.0) { gross('ZACK! ✨ Repariert!', gx + 70, 330, 30, '#ffd166', s, 0.8, 0.3); }
      // Die Schafe drinnen jubeln
      [['Bolle', 720], ['Krümel', 800], ['Lotte', 880]].forEach(([n, x], j) => {
        const y = 500 - (s > 2.0 ? Math.abs(Math.sin(zeit * 8 + j)) * 18 : 0);
        if (n === 'Bolle') bolle(x, y, 1.1, -1); else trSchaf(x, y, n === 'Lotte' ? F.lotte : F.kruemel, 1.1, -1);
        if (s > 2.0) text('🎉', x, y - 70, 26, '#fff', 'center', false);
      });
      // Der Werwolf rennt voll dagegen
      const lauf = vPhase(s, 0.3, 1.0), wx = vMisch(-150, gx - 80, lauf);
      const zurueck = s > 1.0 ? Math.min(1, (s - 1.0) / 0.3) : 0;
      ctx.save(); ctx.translate(wx - zurueck * 60, 490); ctx.rotate(-zurueck * 0.5); werwolf(0, 0, 1.5, 1, lauf < 1); ctx.restore();
      if (s > 1.0) { gross('BONK!', gx - 60, 300, 56, '#ff4d4d', s, 1.0, 0.25); sterneKreisen(wx - 40, 410); }
      nebel(520, 0.9);
    } }, toene: [[0.1, () => sound.zap()], [0.7, () => sound.klack()], [0.8, () => sound.pling()], [1.0, () => { sound.bonk(); BUMM(); }], [2.0, () => sound.geschafft()]] },

    // ---------- 10. 🔥 FINALE JAGD: Der Werwolf wittert alle! ----------
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {
      hof({ gruben: [[700, 520]], baeume: [[140, 1.2], [520, 1.0]] });
      trHeu(820, 505, 0.6);
      trSchaf(840, 470, F.lotte, 1.0, -1);   // Lotte versteckt sich hinter dem Heu …
      trHeu(820, 515, 0.55);
      ctx.fillStyle = `rgba(255,30,30,${0.18 + Math.sin(zeit * 8) * 0.08})`; ctx.fillRect(0, 0, W, H);
      werwolf(vMisch(200, 380, vPhase(s, 0, 3.2)), 480, 1.6, 1, true);
      // 👃 Rote Witterungs-Ringe (wie im Spiel)
      const puls = 0.6 + Math.sin(zeit * 10) * 0.4;
      if (s > 0.8) { ctx.strokeStyle = `rgba(255,50,50,${puls})`; ctx.lineWidth = 5; ellipse(820, 470, 70, 50); ctx.stroke(); text('👃', 820, 395, 30, '#fff', 'center', false); }
      gross('🔥 FINALE JAGD!', W / 2, 165, 58, '#ff6b6b', s, 0.1);
      if (s > 1.2) trailerTitel('Der Werwolf wittert ALLE! 👃', 225, s - 1.2, 24, '#fff');
      hud('🔥 Sonnenaufgang in 0:30', true);
    } }, toene: [[0.1, () => { sound.alarm(); sound.wolf(); }], ...jagdMusik(0.3, 2.9), [1.0, () => sound.schnuppern()]] },
    { szene: { dauer: 2.0, harterSchnitt: true, malen(s) {   // HAPS! Lotte wird ein Geist
      trRaum('#2a0404', '#000');
      if (s < 0.35) { trSchaf(W / 2 + 80, 470, F.lotte, 2.0, -1); werwolf(vMisch(-150, W / 2 - 120, s / 0.35), 460, 2.0, 1, true); }
      else {
        werwolf(W / 2 - 120, 460, 2.0, 1);
        const k = vPhase(s, 0.5, 2.0);
        ctx.globalAlpha = 0.5; trSchaf(W / 2 + 120, 440 - k * 90, '#e8ecff', 1.6, -1, false, true); ctx.globalAlpha = 1;
        text('👻', W / 2 + 120, 340 - k * 90, 34, '#fff', 'center', false);
        ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.35))})`; ctx.fillRect(0, 0, W, H);
        text('HAPS!', W / 2, 160, 90, '#ff4d4d');
        if (s > 0.9) trailerTitel('Lotte ist jetzt ein Geist 👻', 505, s - 0.9, 22, '#e8ecff');
      }
    } }, toene: [[0.35, () => { sound.haps(); BUMM(); }], [1.0, () => sound.huuu()]] },

    // ---------- 11. 5 … 4 … 3 … 2 … 1 … SONNENAUFGANG! ----------
    { szene: { dauer: 5.0, harterSchnitt: true, malen(s) {
      const sonne = vPhase(s, 3.0, 4.6);
      hof({ sonne, scheune: false, baeume: [[120, 1.1]], zaun: false });
      scheune(860, BODEN + 120, 1.1, sonne < 0.5);
      zaun(470, 680, W);
      gatter(520, 520, 1);
      [['Bolle', 720], ['Krümel', 800], ['Wolke', 890]].forEach(([n, x], j) => {
        const angst = sonne < 0.3, y = 500 - (sonne > 0.6 ? Math.abs(Math.sin(zeit * 8 + j)) * 18 : 0);
        const zx = x + (angst ? Math.sin(zeit * 40 + j) * 2 : 0);
        if (n === 'Bolle') bolle(zx, y, 1.1, -1); else if (n === 'Wolke') wolke(zx, y, 1.1, -1); else trSchaf(zx, y, F.kruemel, 1.1, -1);
      });
      ctx.globalAlpha = 0.45; trSchaf(640, 400 + Math.sin(zeit * 3) * 8, '#e8ecff', 1.0, -1, false, true); ctx.globalAlpha = 1;   // Lotte als Geist
      // Der Werwolf drückt die Nase ans Gatter … bis die Sonne kommt
      if (s < 3.6) { werwolf(430 + Math.sin(zeit * 6) * 6, 490, 1.5, 1); if (s < 3.0) text('Grrr…', 470, 350, 22, '#ff9a9a'); }
      else {
        trSchaf(430, 495, F.socke, 1.3, 1); name('Socke', 430, 420);
        vRauchWolke(430, 460, vPhase(s, 3.6, 4.6));
        if (s > 4.2) vBlase(430, 410, 'Gääähn … schon Morgen? 😅', 16);
      }
      if (s < 3.0) {   // Die letzten Sekunden – riesig
        const n = 5 - Math.floor(s / 0.6), pop = 1 + Math.max(0, 0.3 - (s % 0.6));
        ctx.save(); ctx.translate(W / 2, 220); ctx.scale(pop, pop); text(String(n), 0, 0, 110, '#ff6b6b'); ctx.restore();
        hud(`🔥 Sonnenaufgang in 0:0${n}`, true);
      } else {
        gross('☀️ SONNENAUFGANG!', W / 2, 190, 56, '#ffd166', s, 3.0);
        hud('☀️ Sonnenaufgang!');
      }
      nebel(520, 1 - sonne);
    } }, toene: [...[0, 0.6, 1.2, 1.8, 2.4].map(z => [z + 0.02, () => { sound.piep(); HERZ(); }]), [3.0, () => { BUMM(); sound.fanfare(); }], [3.6, () => sound.poff()], [4.2, () => sound.hmm()]] },

    // ---------- 12. Die Schafe gewinnen! ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      hof({ sonne: 1, baeume: [[120, 1.1], [880, 1.0]], scheune: false });
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); }
      bolle(300, 480 - Math.abs(Math.sin(zeit * 7)) * 30, 1.5, 1);
      trSchaf(460, 480 - Math.abs(Math.sin(zeit * 7 + 1)) * 30, F.kruemel, 1.5, 1);
      wolke(620, 480 - Math.abs(Math.sin(zeit * 7 + 2)) * 30, 1.5, 1);
      ctx.globalAlpha = 0.5; trSchaf(160, 400 + Math.sin(zeit * 3) * 10, '#e8ecff', 1.2, 1, false, true); ctx.globalAlpha = 1;   // Lotte jubelt als Geist mit
      trSchaf(830, 500, F.socke, 1.2, -1); text('😴', 830, 430, 30, '#fff', 'center', false);   // Socke ist müde …
      gross('☀️ SCHAFE GEWINNEN! 🎉', W / 2, 160, 54, '#4ade80', s, 0.1);
      if (s > 0.8) { ctx.globalAlpha = Math.min(1, (s - 0.8) / 0.6); text('Die Sonne geht auf – die Schafe haben überlebt!', W / 2, 228, 24, '#ffffff'); ctx.globalAlpha = 1; }
    } }, toene: [[0.1, () => sound.siegSchafe()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05)] },

    // ---------- Ende ----------
    { szene: trEndKarte3(['werwolf', 'maehneur', 'bastler'], () => { hof({ gruben: [[480, 540]] }); nebel(500, 1); }), toene: ENDE_MUSIK },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchVollmond = { titel: '🎥 Vollmond-Nacht: Die Werwolf-Jagd', trailer: true, szenen, musik };
})();
