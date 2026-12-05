// ===== 🎮 Eigene Mini-Spiele: Jede Karte hat 3 Aufgaben, die es NUR dort gibt! =====
// Ein Mini-Spiel ist ein Objekt mit:
//   anleitung      – der Satz oben im Fenster
//   neu(m)         – alles vorbereiten (m = das Mini-Spiel)
//   druck(m, p)    – Maus/Finger gedrückt bei p = { x, y }
//   bewegt(m, p)   – Maus bewegt
//   los(m)         – Maus losgelassen
//   taste(m, k)    – Taste gedrückt
//   update(m, dt)  – jedes Bild (dt = Sekunden seit dem letzten Bild)
//   zeichne(m)     – malen
// Geschafft? Dann miniGeschafft() aufrufen.
// Welche Karte welches Spiel hat, steht in karten.js bei den Orten ("spiel: ...").

const MO = PY + 95, MU = PY + PH - 30;   // Platz für das Spiel: von hier (oben) ...  bis hier (unten)
const mz = (a, b) => a + Math.random() * (b - a);   // Zufallszahl zwischen a und b
function miniFehler(m, satz) { m.text = satz; m.textT = 1.6; sound.fehler(); }
function miniInfo(m, zaehler) {   // Unten: Zähler – oder kurz eine rote Fehler-Meldung
  if (m.text && m.textT > 0) text(m.text, MX, PY + PH - 36, 17, '#dc2626', 'center', false);
  else if (zaehler) text(zaehler, MX, PY + PH - 36, 16, '#1b1f3a', 'center', false);
}
function miniHintergrund(farbe) { ctx.fillStyle = farbe; rundesRechteck(PX + 24, MO - 8, PB - 48, MU - MO - 14, 16); ctx.fill(); }
function imKasten(p, x, y, b, h) { return p.x > x && p.x < x + b && p.y > y && p.y < y + h; }

const MINI = {

  // ============ 🚜 BAUERNHOF ============
  enten: {   // 🦆 Teich
    anleitung: 'Klick auf die Enten, um sie mit Brot zu füttern! 🍞',
    neu(m) { m.enten = [0, 1, 2, 3].map(i => ({ x: mz(PX + 110, PX + PB - 110), y: PY + 175 + i * 68, v: (Math.random() < 0.5 ? -1 : 1) * mz(70, 130), satt: false })); m.krumen = []; },
    druck(m, p) {
      m.krumen.push({ x: p.x, y: p.y, t: 0.6 });
      const e = m.enten.find(e => !e.satt && dist(p, e) < 48);
      if (!e) { ton(300, 0, 0.08, 'sine', 0.06, 180); return; }   // Platsch ins Wasser
      e.satt = true; sound.plopp(); ton(700, 0.05, 0.08, 'square', 0.05, 500); ton(700, 0.17, 0.08, 'square', 0.05, 500);   // Quak quak!
      if (m.enten.every(e => e.satt)) miniGeschafft();
    },
    update(m, dt) {
      for (const e of m.enten) {
        e.x += e.v * dt * (e.satt ? 0.35 : 1);
        if (e.x < PX + 75 || e.x > PX + PB - 75) { e.v *= -1; e.x = begrenzt(e.x, PX + 75, PX + PB - 75); }
      }
      for (const k of m.krumen) k.t -= dt;
      m.krumen = m.krumen.filter(k => k.t > 0);
    },
    zeichne(m) {
      miniHintergrund('#9ccc65');
      ctx.fillStyle = '#4a9fd8'; ellipse(MX, PY + 275, 265, 150); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const y = PY + 180 + i * 35, x = MX - 150 + ((zeit * 20 + i * 70) % 260); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 5, x + 30, y); ctx.stroke(); }
      for (const k of m.krumen) { ctx.strokeStyle = `rgba(255,255,255,${k.t})`; ctx.lineWidth = 2; ellipse(k.x, k.y, 30 - k.t * 30, 12 - k.t * 12); ctx.stroke(); ctx.fillStyle = '#d9a066'; ellipse(k.x, k.y, 4, 3); ctx.fill(); }
      for (const e of m.enten) {
        const r = Math.sign(e.v) || 1, wipp = Math.sin(zeit * 5 + e.y) * 2;
        ctx.fillStyle = '#ffe066'; ellipse(e.x, e.y + wipp, 30, 17); ctx.fill();                  // Bauch
        ctx.fillStyle = '#f5d142'; ellipse(e.x - r * 6, e.y - 4 + wipp, 15, 9); ctx.fill();         // Flügel
        ctx.fillStyle = '#ffe066'; ellipse(e.x + r * 22, e.y - 18 + wipp, 13, 13); ctx.fill();      // Kopf
        ctx.fillStyle = '#ff9f1c'; ellipse(e.x + r * 36, e.y - 15 + wipp, 9, 4); ctx.fill();        // Schnabel
        ctx.fillStyle = '#222'; ellipse(e.x + r * 25, e.y - 21 + wipp, 2.5, 2.5); ctx.fill();
        if (e.satt) text('❤️', e.x, e.y - 45 + Math.sin(zeit * 4) * 3, 18, '#fff', 'center', false);
      }
      miniInfo(m, `${m.enten.filter(e => e.satt).length} / ${m.enten.length} Enten satt`);
    },
  },

  eier: {   // 🥚 Scheune
    anleitung: 'Die Hühner legen Eier – klick jedes Ei an! 🥚',
    neu(m) { m.huehner = [0, 1, 2, 3].map(i => ({ x: PX + 120 + i * 120, y: PY + 250, ei: false, gack: 0 })); m.n = 0; m.uhr = 0.5; m.ziel = 6; },
    druck(m, p) {
      const h = m.huehner.find(h => h.ei && dist(p, { x: h.x, y: h.y + 85 }) < 36);
      if (!h) return;
      h.ei = false; m.n++; sound.plopp();
      if (m.n >= m.ziel) miniGeschafft();
    },
    update(m, dt) {
      for (const h of m.huehner) h.gack -= dt;
      m.uhr -= dt;
      if (m.uhr > 0) return;
      const frei = m.huehner.filter(h => !h.ei);
      if (frei.length) { const h = zufall(frei); h.ei = true; h.gack = 0.7; ton(900, 0, 0.07, 'square', 0.05, 650); ton(950, 0.1, 0.12, 'square', 0.05, 600); }
      m.uhr = mz(0.6, 1.3);
    },
    zeichne(m) {
      miniHintergrund('#e9c46a');
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;   // Stroh
      for (let i = 0; i < 40; i++) { const x = PX + 40 + (i * 53) % (PB - 80), y = MO + 10 + (i * 37) % (MU - MO - 40); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y - 5); ctx.stroke(); }
      for (const h of m.huehner) {
        const { x, y } = h, hops = h.gack > 0 ? -Math.abs(Math.sin(h.gack * 12)) * 10 : 0;
        ctx.fillStyle = '#8a5a2b'; ellipse(x, y + 32, 50, 16); ctx.fill();   // Nest
        ctx.fillStyle = '#fff'; ellipse(x, y + hops, 34, 28); ctx.fill();
        ellipse(x + 22, y - 26 + hops, 14, 14); ctx.fill();
        ctx.fillStyle = '#e63946'; ellipse(x + 22, y - 42 + hops, 7, 6); ctx.fill(); ellipse(x + 29, y - 18 + hops, 3, 5); ctx.fill();
        ctx.fillStyle = '#ff9f1c'; dreieck(x + 34, y - 28 + hops, x + 34, y - 20 + hops, x + 44, y - 24 + hops);
        ctx.fillStyle = '#222'; ellipse(x + 26, y - 29 + hops, 2.5, 2.5); ctx.fill();
        if (h.gack > 0) text('GACK!', x - 10, y - 62, 16, '#b45309');
        if (h.ei) { ctx.fillStyle = '#fffaf0'; ellipse(h.x, h.y + 85, 15, 19); ctx.fill(); ctx.strokeStyle = '#d6c7a1'; ctx.lineWidth = 2; ctx.stroke(); }
      }
      miniInfo(m, `${m.n} / ${m.ziel} Eier`);
    },
  },

  ruebe: {   // 🥕 Gemüsegarten
    anleitung: 'Pack das Grün und zieh die Karotten nach OBEN raus! 🥕',
    neu(m) { m.boden = PY + 300; m.rueben = [0, 1, 2, 3].map(i => ({ x: PX + 120 + i * 120, hoch: 0, raus: false })); m.greift = null; },
    druck(m, p) {
      const r = m.rueben.find(r => !r.raus && Math.abs(p.x - r.x) < 42 && p.y > m.boden - 95 && p.y < m.boden + 30);
      if (r) { m.greift = r; m.startY = p.y; }
    },
    bewegt(m, p) {
      const r = m.greift;
      if (!r) return;
      r.hoch = Math.max(0, m.startY - p.y);
      if (r.hoch > 110) {
        r.raus = true; r.hoch = 130; m.greift = null; sound.plopp();
        if (m.rueben.every(r => r.raus)) miniGeschafft();
      }
    },
    los(m) { if (m.greift) { m.greift.hoch = 0; m.greift = null; } },
    zeichne(m) {
      miniHintergrund('#bde0fe');
      const karotte = r => {
        const y = m.boden - r.hoch + (r.raus ? Math.sin(zeit * 3 + r.x) * 4 : 0);
        ctx.fillStyle = '#f77f00'; dreieck(r.x - 16, y, r.x + 16, y, r.x, y + 95);
        ctx.strokeStyle = '#c45f00'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(r.x - 12 + k * 2, y + k * 20); ctx.lineTo(r.x + 4, y + k * 20); ctx.stroke(); }
        ctx.strokeStyle = '#2d9a3f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        for (const w of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + Math.sin(w + Math.sin(zeit * 2) * 0.1) * 40, y - 45); ctx.stroke(); }
        ctx.lineCap = 'butt';
      };
      for (const r of m.rueben) if (!r.raus) karotte(r);
      ctx.fillStyle = '#7a5230'; ctx.fillRect(PX + 24, m.boden, PB - 48, MU - m.boden - 22);   // Erde (deckt die Karotten zu)
      ctx.fillStyle = '#5d3a1a'; for (let i = 0; i < 25; i++) ellipse(PX + 50 + (i * 61) % (PB - 100), m.boden + 15 + (i * 23) % 80, 4, 3), ctx.fill();
      for (const r of m.rueben) if (r.raus) karotte(r);
      if (!m.greift && !m.fertig) { const r = m.rueben.find(r => !r.raus); if (r) text('⬆️', r.x + 45, m.boden - 60 - Math.abs(Math.sin(zeit * 4)) * 12, 24, '#fff', 'center', false); }
      miniInfo(m, `${m.rueben.filter(r => r.raus).length} / ${m.rueben.length} Karotten`);
    },
  },

  // ============ ❄️ WINTERDORF ============
  angeln: {   // 🎣 Eisloch
    anleitung: 'Beweg den Haken mit der Maus – klick, wenn ein Fisch dran ist! 🎣',
    neu(m) { m.haken = PY + 260; m.n = 0; m.ziel = 3; m.fische = [0, 1, 2].map(() => MINI.angeln.fisch()); m.hoch = []; },
    fisch() { const links = Math.random() < 0.5; return { x: links ? PX + 40 : PX + PB - 40, y: mz(PY + 200, PY + 400), v: (links ? 1 : -1) * mz(70, 130), f: zufall(['#ff9f43', '#c0c7d0', '#ff6b6b']) }; },
    bewegt(m, p) { m.haken = begrenzt(p.y, PY + 190, PY + 410); },
    druck(m, p) {
      m.haken = begrenzt(p.y, PY + 190, PY + 410);
      const i = m.fische.findIndex(f => Math.abs(f.x - MX) < 42 && Math.abs(f.y - m.haken) < 30);
      if (i < 0) { miniFehler(m, 'Daneben! 🐟'); return; }
      m.hoch.push({ ...m.fische[i] }); m.fische[i] = MINI.angeln.fisch(); m.n++; sound.plopp();
      if (m.n >= m.ziel) miniGeschafft();
    },
    update(m, dt) {
      m.fische.forEach((f, i) => { f.x += f.v * dt; if (f.x < PX + 20 || f.x > PX + PB - 20) m.fische[i] = MINI.angeln.fisch(); });
      for (const f of m.hoch) { f.y -= 320 * dt; f.x += (MX - f.x) * Math.min(1, dt * 8); }
      m.hoch = m.hoch.filter(f => f.y > PY + 110);
    },
    zeichne(m) {
      ctx.fillStyle = '#1e5a8a'; ctx.fillRect(PX + 24, PY + 160, PB - 48, MU - PY - 180);   // Wasser
      ctx.fillStyle = '#e8f4fc'; ctx.fillRect(PX + 24, MO - 8, PB - 48, PY + 168 - MO);      // Eis
      ctx.fillStyle = '#0d2f4a'; ellipse(MX, PY + 162, 50, 12); ctx.fill();                 // Loch
      const fisch = f => {
        const r = Math.sign(f.v) || 1;
        ctx.fillStyle = f.f; ellipse(f.x, f.y, 28, 13); ctx.fill();
        dreieck(f.x - r * 24, f.y, f.x - r * 42, f.y - 13, f.x - r * 42, f.y + 13);
        ctx.fillStyle = '#222'; ellipse(f.x + r * 16, f.y - 3, 3, 3); ctx.fill();
      };
      for (const f of m.fische) fisch(f);
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(MX, PY + 120); ctx.lineTo(MX, m.haken); ctx.stroke();
      ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(MX - 8, m.haken, 8, 0, Math.PI); ctx.stroke();   // Haken
      ctx.fillStyle = '#e63946'; ellipse(MX, m.haken - 40, 7, 7); ctx.fill();   // Schwimmer
      for (const f of m.hoch) fisch({ ...f, v: 1 });
      miniInfo(m, `${m.n} / ${m.ziel} Fische`);
    },
  },

  schneemann: {   // ⛄ Iglu
    anleitung: 'Zieh die Kugeln auf den Platz: GROSS, dann mittel, dann klein! ⛄',
    neu(m) {
      const reihe = mischen([0, 1, 2]);
      m.kugeln = [54, 40, 28].map((r, i) => { const y = PY + 150 + reihe[i] * 100; return { r, x: PX + 120, y, sx: PX + 120, sy: y, drauf: false }; });
      m.n = 0; m.greift = null; m.platz = { x: PX + 400, y: PY + 400 }; m.stapel = m.platz.y;
    },
    druck(m, p) { m.greift = m.kugeln.find(k => !k.drauf && dist(p, k) < k.r + 6) || null; },
    bewegt(m, p) { if (m.greift) { m.greift.x = p.x; m.greift.y = p.y; } },
    los(m) {
      const k = m.greift; m.greift = null;
      if (!k) return;
      if (Math.abs(k.x - m.platz.x) < 90 && k.y > PY + 110) {
        if (k.r === [54, 40, 28][m.n]) {
          k.drauf = true; k.x = m.platz.x; k.y = m.stapel - k.r; m.stapel -= k.r * 1.75; m.n++; sound.schnee();
          if (m.n >= 3) miniGeschafft();
          return;
        }
        miniFehler(m, m.n === 0 ? 'Erst die GRÖSSTE Kugel nach unten! ⛄' : 'Jetzt eine größere Kugel! ⛄');
      }
      k.x = k.sx; k.y = k.sy;
    },
    zeichne(m) {
      miniHintergrund('#cfe6ff');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(PX + 24, PY + 390, PB - 48, MU - PY - 404);
      if (m.n === 0) { ctx.strokeStyle = 'rgba(30,60,120,0.4)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ellipse(m.platz.x, m.platz.y - 54, 56, 56); ctx.stroke(); ctx.setLineDash([]); text('Hier!', m.platz.x, m.platz.y - 54, 18, 'rgba(30,60,120,0.6)', 'center', false); }
      const kugel = k => { ctx.fillStyle = '#ffffff'; ellipse(k.x, k.y, k.r, k.r); ctx.fill(); ctx.strokeStyle = '#b9cfe2'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = 'rgba(185,207,226,0.6)'; ellipse(k.x + k.r * 0.3, k.y + k.r * 0.35, k.r * 0.5, k.r * 0.3); ctx.fill(); };
      for (const k of m.kugeln) if (k.drauf) kugel(k);
      if (m.n >= 3) {   // Gesicht, Nase und Hut
        const k = m.kugeln[2];
        ctx.fillStyle = '#222'; ellipse(k.x - 9, k.y - 6, 3.5, 3.5); ctx.fill(); ellipse(k.x + 9, k.y - 6, 3.5, 3.5); ctx.fill();
        ctx.fillStyle = '#f77f00'; dreieck(k.x, k.y - 2, k.x, k.y + 6, k.x + 26, k.y + 3);
        ctx.fillStyle = '#222'; ctx.fillRect(k.x - 24, k.y - 30, 48, 6); ctx.fillRect(k.x - 15, k.y - 58, 30, 30);
      }
      for (const k of m.kugeln) if (!k.drauf && k !== m.greift) kugel(k);
      if (m.greift) kugel(m.greift);
      miniInfo(m, `${m.n} / 3 Kugeln`);
    },
  },

  schaufeln: {   // ❄️ Schlittenschuppen
    anleitung: 'Maus gedrückt halten und den Schnee wegwischen! ❄️',
    neu(m) { m.felder = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) m.felder.push({ x: PX + 60 + c * 60, y: PY + 120 + r * 70, d: 1 }); },
    update(m, dt) {
      if (!m.halten) return;
      for (const f of m.felder) {
        if (f.d <= 0 || dist(maus, { x: f.x + 30, y: f.y + 35 }) > 55) continue;
        f.d -= dt * 5;
        if (f.d <= 0) { f.d = 0; ton(1200, 0, 0.05, 'sine', 0.03, 600); }
      }
      if (m.felder.filter(f => f.d <= 0).length >= m.felder.length * 0.92) { for (const f of m.felder) f.d = 0; miniGeschafft(); }
    },
    zeichne(m) {
      miniHintergrund('#8d6e4c');
      ctx.fillStyle = '#c0392b'; rundesRechteck(PX + 90, PY + 190, PB - 180, 110, 16); ctx.fill();   // Der Schlitten
      ctx.fillStyle = '#e74c3c'; ctx.fillRect(PX + 100, PY + 200, PB - 200, 20);
      ctx.strokeStyle = '#555'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(PX + 80, PY + 330); ctx.lineTo(PX + PB - 110, PY + 330); ctx.quadraticCurveTo(PX + PB - 60, PY + 330, PX + PB - 70, PY + 290); ctx.stroke();
      for (const x of [PX + 140, PX + PB - 170]) ctx.fillRect(x, PY + 300, 6, 30);
      for (const f of m.felder) {
        if (f.d <= 0) continue;
        ctx.globalAlpha = Math.min(1, f.d * 1.3);
        ctx.fillStyle = '#ffffff'; rundesRechteck(f.x - 4, f.y - 4, 68, 78, 18); ctx.fill();
        ctx.fillStyle = '#e3eef8'; ellipse(f.x + 40, f.y + 50, 16, 8); ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (!m.fertig) text('🧹', maus.x + 14, maus.y - 14, 34, '#fff', 'center', false);
      miniInfo(m, `${Math.round(m.felder.filter(f => f.d <= 0).length / m.felder.length * 100)} % frei`);
    },
  },

  // ============ 🏝️ SCHAFSINSEL ============
  krebse: {   // 🦀 Fischerhütte
    anleitung: 'Klick die Krebse weg, bevor sie das Seegras klauen! 🦀',
    neu(m) { m.krebse = []; m.n = 0; m.ziel = 8; m.uhr = 0.3; m.gras = { x: MX, y: PY + 290 }; },
    druck(m, p) {
      const k = m.krebse.find(k => !k.weg && dist(p, k) < 40);
      if (!k) return;
      k.weg = true; m.n++; sound.boing();
      if (m.n >= m.ziel) miniGeschafft();
    },
    update(m, dt) {
      m.uhr -= dt;
      if (m.uhr <= 0 && m.krebse.filter(k => !k.weg).length < 4) {
        const links = Math.random() < 0.5, x = links ? PX + 50 : PX + PB - 50, y = mz(PY + 150, PY + 420), d = dist({ x, y }, m.gras), sp = mz(55, 85);
        m.krebse.push({ x, y, vx: (m.gras.x - x) / d * sp, vy: (m.gras.y - y) / d * sp, weg: false, raus: false });
        m.uhr = mz(0.5, 1.0);
      }
      for (const k of m.krebse) {
        const f = k.weg ? -4 : 1;
        k.x += k.vx * dt * f; k.y += k.vy * dt * f;
        if (!k.weg && dist(k, m.gras) < 55) { k.raus = true; miniFehler(m, 'Mist! Ein Krebs hat genascht! 🌿'); }
      }
      m.krebse = m.krebse.filter(k => !k.raus && k.x > PX && k.x < PX + PB && k.y > PY + 90 && k.y < PY + PH);
    },
    zeichne(m) {
      miniHintergrund('#f3dca0');
      ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 6; ctx.lineCap = 'round';   // Seegras
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(m.gras.x + i * 7, m.gras.y + 20); ctx.quadraticCurveTo(m.gras.x + i * 12 + Math.sin(zeit * 2 + i) * 6, m.gras.y - 10, m.gras.x + i * 9, m.gras.y - 40); ctx.stroke(); }
      ctx.lineCap = 'butt';
      for (const k of m.krebse) {
        ctx.save(); ctx.translate(k.x, k.y); if (k.weg) ctx.rotate(Math.PI);
        const bein = Math.sin(zeit * 20 + k.x) * 4;
        ctx.strokeStyle = '#a61e1e'; ctx.lineWidth = 3;
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * 14, -2 + i * 6); ctx.lineTo(s * 30, 6 + i * 6 + (i % 2 ? bein : -bein)); ctx.stroke(); }
        ctx.fillStyle = '#e03131'; ellipse(0, 0, 22, 15); ctx.fill();
        for (const s of [-1, 1]) { ellipse(s * 26, -16, 9, 7); ctx.fill(); }   // Scheren
        ctx.fillStyle = '#fff'; ellipse(-6, -14, 5, 5); ctx.fill(); ellipse(6, -14, 5, 5); ctx.fill();
        ctx.fillStyle = '#222'; ellipse(-6, -14, 2.5, 2.5); ctx.fill(); ellipse(6, -14, 2.5, 2.5); ctx.fill();
        ctx.restore();
      }
      miniInfo(m, `${m.n} / ${m.ziel} verjagt`);
    },
  },

  memory: {   // 🐚 Muschelmarkt
    anleitung: 'Dreh immer 2 Karten um und finde alle Paare! 🐚',
    bilder: [['🐚', '#ffc6d9'], ['🦀', '#ffb3a7'], ['⭐', '#fff1a8'], ['🐠', '#b3e0ff']],
    neu(m) {
      const k = mischen([0, 1, 2, 3, 0, 1, 2, 3]);
      m.karten = k.map((b, i) => ({ b, x: PX + 70 + (i % 4) * 118, y: PY + 110 + Math.floor(i / 4) * 150, offen: false, paar: false }));
      m.auf = []; m.warte = 0;
    },
    druck(m, p) {
      if (m.warte > 0) return;
      const c = m.karten.find(c => !c.offen && !c.paar && imKasten(p, c.x, c.y, 100, 130));
      if (!c) return;
      c.offen = true; sound.klack(); m.auf.push(c);
      if (m.auf.length < 2) return;
      const [a, b] = m.auf;
      if (a.b === b.b) { a.paar = b.paar = true; m.auf = []; sound.plopp(); if (m.karten.every(c => c.paar)) miniGeschafft(); }
      else m.warte = 0.9;
    },
    update(m, dt) {
      if (m.warte <= 0) return;
      m.warte -= dt;
      if (m.warte <= 0) { for (const c of m.auf) c.offen = false; m.auf = []; }
    },
    zeichne(m) {
      miniHintergrund('#f3dca0');
      for (const c of m.karten) {
        const [bild, farbe] = MINI.memory.bilder[c.b];
        if (c.offen || c.paar) {
          ctx.fillStyle = farbe; rundesRechteck(c.x, c.y, 100, 130, 14); ctx.fill();
          text(bild, c.x + 50, c.y + 65, 52, '#fff', 'center', false);
          if (c.paar) { ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 5; rundesRechteck(c.x, c.y, 100, 130, 14); ctx.stroke(); }
        } else {
          ctx.fillStyle = '#2e86c1'; rundesRechteck(c.x, c.y, 100, 130, 14); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
          for (let i = 0; i < 4; i++) { const y = c.y + 30 + i * 24; ctx.beginPath(); ctx.moveTo(c.x + 15, y); ctx.quadraticCurveTo(c.x + 32, y - 10, c.x + 50, y); ctx.quadraticCurveTo(c.x + 68, y + 10, c.x + 85, y); ctx.stroke(); }
        }
      }
      miniInfo(m, `${m.karten.filter(c => c.paar).length / 2} / 4 Paare`);
    },
  },

  schoepfen: {   // 🪣 Bootssteg
    anleitung: 'Das Boot läuft voll! Klick schnell ins Boot zum Schöpfen! 🪣',
    neu(m) { m.wasser = 0.75; m.spritzer = []; },
    druck(m, p) {
      if (!imKasten(p, PX + 90, PY + 160, PB - 180, 250)) return;
      m.wasser = Math.max(0, m.wasser - 0.075);
      ton(450, 0, 0.1, 'sine', 0.08, 900);
      for (let i = 0; i < 6; i++) m.spritzer.push({ x: p.x, y: p.y, vx: mz(-180, 180), vy: mz(-320, -160), t: 0.7 });
      if (m.wasser <= 0) miniGeschafft();
    },
    update(m, dt) {
      if (!m.fertig) m.wasser = Math.min(1, m.wasser + dt * 0.05);
      for (const s of m.spritzer) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 700 * dt; s.t -= dt; }
      m.spritzer = m.spritzer.filter(s => s.t > 0);
    },
    zeichne(m) {
      miniHintergrund('#3a9ad9');
      const rumpf = () => { ctx.beginPath(); ctx.moveTo(PX + 80, PY + 170); ctx.lineTo(PX + PB - 80, PY + 170); ctx.lineTo(PX + PB - 140, PY + 400); ctx.lineTo(PX + 140, PY + 400); ctx.closePath(); };
      ctx.fillStyle = '#a0703c'; rumpf(); ctx.fill();
      ctx.save(); rumpf(); ctx.clip();
      ctx.fillStyle = '#2a7fb8'; const h = 230 * m.wasser; ctx.fillRect(PX + 80, PY + 400 - h, PB - 160, h);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(PX + 80, PY + 400 - h, PB - 160, 5);
      ctx.restore();
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 6; rumpf(); ctx.stroke();
      ctx.fillStyle = '#7fd3ff'; for (let i = 0; i < 3; i++) { const k = (zeit * 2 + i / 3) % 1; ellipse(MX + 20 - k * 10, PY + 395 - k * 40, 4, 6); ctx.fill(); }   // Das Leck blubbert
      ctx.fillStyle = '#8fd3ff'; for (const s of m.spritzer) { ellipse(s.x, s.y, 5, 6); ctx.fill(); }
      if (!m.fertig) text('🪣', maus.x + 12, maus.y - 12, 34, '#fff', 'center', false);
      miniInfo(m, `Wasser im Boot: ${Math.round(m.wasser * 100)} %`);
    },
  },

  // ============ 🚀 SPACESHIP MÄH ============
  sortieren: {   // 📦 Frachtraum
    anleitung: 'Zieh jede Kiste auf das Feld mit der GLEICHEN Farbe! 📦',
    farben: ['#e74c3c', '#3498db', '#f1c40f'],
    neu(m) {
      m.zonen = MINI.sortieren.farben.map((f, i) => ({ f, x: PX + PB - 210, y: PY + 100 + i * 105, b: 170, h: 95, n: 0 }));
      m.kisten = mischen([0, 0, 1, 1, 2, 2]).map((fi, i) => { const x = PX + 110 + (i % 2) * 120, y = PY + 150 + Math.floor(i / 2) * 100; return { fi, x, y, sx: x, sy: y, drin: false }; });
      m.greift = null;
    },
    druck(m, p) { m.greift = m.kisten.find(k => !k.drin && Math.abs(p.x - k.x) < 38 && Math.abs(p.y - k.y) < 38) || null; },
    bewegt(m, p) { if (m.greift) { m.greift.x = p.x; m.greift.y = p.y; } },
    los(m) {
      const k = m.greift; m.greift = null;
      if (!k) return;
      const z = m.zonen.find(z => imKasten(k, z.x, z.y, z.b, z.h));
      if (z && m.zonen.indexOf(z) === k.fi) {
        k.drin = true; k.x = z.x + 45 + z.n * 80; k.y = z.y + z.h / 2; z.n++; sound.klack();
        if (m.kisten.every(k => k.drin)) miniGeschafft();
        return;
      }
      if (z) miniFehler(m, 'Falsche Farbe! 📦');
      k.x = k.sx; k.y = k.sy;
    },
    zeichne(m) {
      miniHintergrund('#5a6272');
      for (const z of m.zonen) {
        ctx.fillStyle = z.f + '55'; rundesRechteck(z.x, z.y, z.b, z.h, 12); ctx.fill();
        ctx.strokeStyle = z.f; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); rundesRechteck(z.x, z.y, z.b, z.h, 12); ctx.stroke(); ctx.setLineDash([]);
      }
      const kiste = k => {
        const f = MINI.sortieren.farben[k.fi];
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(k.x - 32, k.y - 26, 70, 64);
        ctx.fillStyle = f; ctx.fillRect(k.x - 35, k.y - 35, 70, 70);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 4; ctx.strokeRect(k.x - 35, k.y - 35, 70, 70);
        ctx.beginPath(); ctx.moveTo(k.x - 35, k.y - 35); ctx.lineTo(k.x + 35, k.y + 35); ctx.moveTo(k.x + 35, k.y - 35); ctx.lineTo(k.x - 35, k.y + 35); ctx.stroke();
      };
      for (const k of m.kisten) if (k !== m.greift) kiste(k);
      if (m.greift) kiste(m.greift);
      miniInfo(m, `${m.kisten.filter(k => k.drin).length} / 6 Kisten`);
    },
  },

  kabel: {   // 🔌 Cockpit
    anleitung: 'Zieh jedes Kabel zum Stecker mit der GLEICHEN Farbe! 🔌',
    farben: ['#e74c3c', '#3498db', '#f1c40f', '#e056fd'],
    neu(m) {
      const f = MINI.kabel.farben;
      m.links = f.map((c, i) => ({ x: PX + 95, y: PY + 145 + i * 75 }));
      m.rechts = mischen([0, 1, 2, 3]).map((fi, i) => ({ fi, x: PX + PB - 95, y: PY + 145 + i * 75 }));
      m.fertigeKabel = []; m.zieht = null; m.ende = { x: 0, y: 0 };
    },
    druck(m, p) {
      const i = m.links.findIndex((l, i) => !m.fertigeKabel.includes(i) && dist(p, l) < 40);
      if (i >= 0) { m.zieht = i; m.ende = { x: p.x, y: p.y }; }
    },
    bewegt(m, p) { m.ende = { x: p.x, y: p.y }; },
    los(m) {
      if (m.zieht == null) return;
      const r = m.rechts.find(r => dist(m.ende, r) < 45);
      if (r && r.fi === m.zieht) {
        m.fertigeKabel.push(m.zieht); sound.zap();
        if (m.fertigeKabel.length >= 4) miniGeschafft();
      } else if (r) miniFehler(m, 'Falsche Farbe! ⚡');
      m.zieht = null;
    },
    zeichne(m) {
      miniHintergrund('#2b3242');
      const f = MINI.kabel.farben, kabelZiehen = (a, b, farbe) => { ctx.strokeStyle = farbe; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.bezierCurveTo(a.x + 120, a.y, b.x - 120, b.y, b.x, b.y); ctx.stroke(); ctx.lineCap = 'butt'; };
      for (const i of m.fertigeKabel) kabelZiehen(m.links[i], m.rechts.find(r => r.fi === i), f[i]);
      if (m.zieht != null) kabelZiehen(m.links[m.zieht], m.ende, f[m.zieht]);
      m.links.forEach((l, i) => { ctx.fillStyle = '#1b2030'; ctx.fillRect(l.x - 60, l.y - 18, 50, 36); ctx.fillStyle = f[i]; ctx.fillRect(l.x - 55, l.y - 13, 40, 26); ellipse(l.x, l.y, 13, 13); ctx.fill(); });
      for (const r of m.rechts) {
        ctx.fillStyle = '#1b2030'; ctx.fillRect(r.x + 10, r.y - 18, 50, 36); ctx.fillStyle = f[r.fi]; ctx.fillRect(r.x + 15, r.y - 13, 40, 26);
        ctx.fillStyle = m.fertigeKabel.includes(r.fi) ? '#7df9ff' : '#9aa4b5'; ellipse(r.x, r.y, 11, 11); ctx.fill();
      }
      miniInfo(m, `${m.fertigeKabel.length} / 4 Kabel`);
    },
  },

  simon: {   // 🔆 Reaktor
    anleitung: 'Merk dir, welche Knöpfe leuchten – dann drück sie genauso nach! 🔆',
    farben: [['#c0392b', '#ff6b6b'], ['#1e6fb8', '#7cc4ff'], ['#b7950b', '#ffe066'], ['#1e8449', '#7dffa3']],
    knopf(i) { return { x: MX - 150 + (i % 2) * 160, y: PY + 110 + Math.floor(i / 2) * 145, b: 140, h: 130 }; },
    ton(i) { ton([330, 392, 494, 587][i], 0, 0.3, 'sine', 0.15); },
    neu(m) { m.folge = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4)); m.runde = 3; m.ende = 4; MINI.simon.zeigen(m); },
    zeigen(m) { m.phase = 'zeigen'; m.zt = -0.8; m.schritt = -1; m.leucht = -1; m.ein = 0; },
    druck(m, p) {
      if (m.phase !== 'eingabe') return;
      const i = [0, 1, 2, 3].find(i => { const k = MINI.simon.knopf(i); return imKasten(p, k.x, k.y, k.b, k.h); });
      if (i === undefined) return;
      m.leucht = i; m.leuchtT = 0.25; MINI.simon.ton(i);
      if (i !== m.folge[m.ein]) { miniFehler(m, 'Falsch! Schau nochmal genau hin 👀'); MINI.simon.zeigen(m); return; }
      m.ein++;
      if (m.ein < m.runde) return;
      if (m.runde >= m.ende) miniGeschafft();
      else { m.runde++; MINI.simon.zeigen(m); }
    },
    update(m, dt) {
      if (m.phase === 'zeigen') {
        m.zt += dt;
        const s = Math.floor(m.zt / 0.6);
        if (m.zt < 0) m.leucht = -1;
        else if (s < m.runde) { if (s !== m.schritt) { m.schritt = s; MINI.simon.ton(m.folge[s]); } m.leucht = m.zt % 0.6 < 0.42 ? m.folge[s] : -1; }
        else { m.phase = 'eingabe'; m.leucht = -1; m.leuchtT = 0; }
      } else if (m.leuchtT > 0) { m.leuchtT -= dt; if (m.leuchtT <= 0) m.leucht = -1; }
    },
    zeichne(m) {
      miniHintergrund('#1b2030');
      for (let i = 0; i < 4; i++) {
        const k = MINI.simon.knopf(i), an = m.leucht === i, [dunkel, hell] = MINI.simon.farben[i];
        if (an) { ctx.fillStyle = hell + '66'; rundesRechteck(k.x - 10, k.y - 10, k.b + 20, k.h + 20, 26); ctx.fill(); }
        ctx.fillStyle = an ? hell : dunkel; rundesRechteck(k.x, k.y, k.b, k.h, 20); ctx.fill();
        ctx.strokeStyle = '#0b0e16'; ctx.lineWidth = 4; rundesRechteck(k.x, k.y, k.b, k.h, 20); ctx.stroke();
      }
      const status = m.fertig ? '' : m.phase === 'zeigen' ? `Runde ${m.runde - 2} / ${m.ende - 2}: Schau genau hin ... 👀` : `Jetzt du! (${m.ein} / ${m.runde})`;
      miniInfo(m, status);
    },
  },

  // ============ 🌋 VULKANINSEL ============
  lava: {   // 💧 Heiße Quelle
    anleitung: 'Klick die Lava-Blasen an, bevor sie platzen – Wasser drauf! 💧',
    neu(m) { m.blasen = []; m.n = 0; m.ziel = 6; m.uhr = 0.2; },
    druck(m, p) {
      const b = m.blasen.find(b => !b.kalt && dist(p, b) < b.r + 14);
      if (!b) return;
      b.kalt = true; b.t = 1.2; m.n++; rauschen(0.35, 3000, 600, 0.12);
      if (m.n >= m.ziel) miniGeschafft();
    },
    update(m, dt) {
      m.uhr -= dt;
      if (m.uhr <= 0 && m.blasen.filter(b => !b.kalt).length < 3) {
        let p;
        for (let v = 0; v < 20; v++) { p = { x: mz(PX + 90, PX + PB - 90), y: mz(PY + 150, PY + 400) }; if (m.blasen.every(b => dist(b, p) > 100)) break; }
        m.blasen.push({ ...p, r: 8, kalt: false, t: 0 });
        m.uhr = mz(0.5, 1.0);
      }
      for (const b of m.blasen) {
        if (b.kalt) { b.t -= dt; continue; }
        b.r += dt * 15;
        if (b.r >= 52) { b.t = -1; miniFehler(m, 'PUFF! Zu spät! 🔥'); }
      }
      m.blasen = m.blasen.filter(b => b.kalt ? b.t > 0 : b.t >= 0);
    },
    zeichne(m) {
      miniHintergrund('#3b2f2c');
      ctx.strokeStyle = 'rgba(255,120,40,0.5)'; ctx.lineWidth = 3;   // Glühende Risse
      for (let i = 0; i < 7; i++) { const x = PX + 70 + i * 75; ctx.beginPath(); ctx.moveTo(x, PY + 120); ctx.lineTo(x + 20, PY + 220); ctx.lineTo(x - 10, PY + 320); ctx.lineTo(x + 15, PY + 420); ctx.stroke(); }
      for (const b of m.blasen) {
        if (b.kalt) {
          ctx.globalAlpha = Math.min(1, b.t);
          ctx.fillStyle = '#555'; ellipse(b.x, b.y, b.r, b.r * 0.8); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 3; i++) { ellipse(b.x - 15 + i * 15, b.y - b.r - (1.2 - b.t) * 40, 8, 10); ctx.fill(); }   // Dampf
          ctx.globalAlpha = 1;
        } else {
          const g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.r);
          g.addColorStop(0, '#fff3a0'); g.addColorStop(0.5, '#ff9f1c'); g.addColorStop(1, '#d9381e');
          ctx.fillStyle = g; ellipse(b.x, b.y, b.r, b.r); ctx.fill();
          if (b.r > 38) text('!', b.x, b.y, 26, '#fff', 'center', false);
        }
      }
      if (!m.fertig) text('💧', maus.x + 12, maus.y - 12, 28, '#fff', 'center', false);
      miniInfo(m, `${m.n} / ${m.ziel} gekühlt`);
    },
  },

  drehen: {   // ⬆️ Tempel
    anleitung: 'Klick auf die Steine, bis ALLE Pfeile nach oben zeigen! ⬆️',
    neu(m) { m.steine = [0, 1, 2, 3, 4, 5].map(i => { const r = 1 + Math.floor(Math.random() * 3); return { x: PX + 150 + (i % 3) * 150, y: PY + 170 + Math.floor(i / 3) * 140, r, w: r * Math.PI / 2, ziel: r * Math.PI / 2 }; }); },
    druck(m, p) {
      const s = m.steine.find(s => Math.abs(p.x - s.x) < 58 && Math.abs(p.y - s.y) < 58);
      if (!s) return;
      s.r = (s.r + 1) % 4; s.ziel += Math.PI / 2; ton(160, 0, 0.12, 'square', 0.06, 110);
      if (m.steine.every(s => s.r === 0)) miniGeschafft();
    },
    update(m, dt) { for (const s of m.steine) s.w += (s.ziel - s.w) * Math.min(1, dt * 12); },
    zeichne(m) {
      miniHintergrund('#c9a66b');
      ctx.save(); rundesRechteck(PX + 24, MO - 8, PB - 48, MU - MO - 14, 16); ctx.clip();
      ctx.strokeStyle = 'rgba(90,60,30,0.3)'; ctx.lineWidth = 2;   // Tempel-Mauer
      for (let r = 0, y = MO - 8; y < MU; r++, y += 32) for (let x = PX + 24 - (r % 2) * 30; x < PX + PB - 24; x += 60) ctx.strokeRect(x, y, 60, 32);
      ctx.restore();
      for (const s of m.steine) {
        const richtig = s.r === 0;
        ctx.fillStyle = richtig ? '#7a9a5a' : '#7d7f73'; rundesRechteck(s.x - 55, s.y - 55, 110, 110, 14); ctx.fill();
        ctx.strokeStyle = richtig ? '#ffd166' : '#4a4c44'; ctx.lineWidth = 5; rundesRechteck(s.x - 55, s.y - 55, 110, 110, 14); ctx.stroke();
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.w);
        ctx.fillStyle = richtig ? '#ffd166' : '#2b2b2b';
        dreieck(0, -40, -28, -5, 28, -5); ctx.fillRect(-10, -6, 20, 42);
        ctx.restore();
      }
      miniInfo(m, `${m.steine.filter(s => s.r === 0).length} / 6 richtig`);
    },
  },

  fangen: {   // 🍌 Bananenhütte
    anleitung: 'Fang 5 Bananen mit dem Korb – KEINE Kokosnüsse! 🍌',
    neu(m) { m.korbX = MX; m.dinge = []; m.n = 0; m.ziel = 5; m.uhr = 0.4; },
    update(m, dt) {
      m.korbX = begrenzt(maus.x, PX + 75, PX + PB - 75);
      m.uhr -= dt;
      if (m.uhr <= 0) { m.dinge.push({ x: mz(PX + 70, PX + PB - 70), y: PY + 100, v: mz(150, 210), nuss: Math.random() < 0.3, dreh: Math.random() * 6 }); m.uhr = mz(0.55, 0.9); }
      for (const d of m.dinge) { d.y += d.v * dt; d.dreh += dt * 3; }
      for (const d of m.dinge) {
        if (d.weg || d.y < PY + 360 || d.y > PY + 395 || Math.abs(d.x - m.korbX) > 60) continue;
        d.weg = true;
        if (d.nuss) { m.n = Math.max(0, m.n - 1); miniFehler(m, 'AUA! Eine Kokosnuss! 🥥'); }
        else { m.n++; sound.plopp(); if (m.n >= m.ziel) miniGeschafft(); }
      }
      m.dinge = m.dinge.filter(d => !d.weg && d.y < PY + 405);
    },
    zeichne(m) {
      miniHintergrund('#2f6f3a');
      ctx.fillStyle = '#3f8f4a'; for (let i = 0; i < 6; i++) { ellipse(PX + 80 + i * 88, MO + 8, 52, 20); ctx.fill(); }   // Blätter oben
      for (const d of m.dinge) {
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.dreh);
        if (d.nuss) { ctx.fillStyle = '#6b4226'; ellipse(0, 0, 20, 20); ctx.fill(); ctx.fillStyle = '#3a2414'; for (const [a, b] of [[-6, -5], [6, -5], [0, 5]]) { ellipse(a, b, 3, 3); ctx.fill(); } }
        else { ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -14, 24, 0.5, Math.PI - 0.5); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#5a3d22'; ellipse(-20, -2, 3, 3); ctx.fill(); }
        ctx.restore();
      }
      const kx = m.korbX, ky = PY + 380;   // Der Korb
      ctx.fillStyle = '#a0703c'; ctx.beginPath(); ctx.moveTo(kx - 60, ky - 20); ctx.lineTo(kx + 60, ky - 20); ctx.lineTo(kx + 45, ky + 25); ctx.lineTo(kx - 45, ky + 25); ctx.fill();
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(kx - 55 + i * 3, ky - 8 + i * 12); ctx.lineTo(kx + 55 - i * 3, ky - 8 + i * 12); ctx.stroke(); }
      miniInfo(m, `${m.n} / ${m.ziel} Bananen`);
    },
  },

  // ============ 🌊 TIEFSEE-STATION ============
  perlen: {   // 🐚 Muschelbank
    anleitung: 'Klick auf die Muscheln, wenn sie OFFEN sind – hol 7 Perlen! 🤍',
    neu(m) { m.muscheln = [0, 1, 2, 3, 4, 5].map(i => ({ x: PX + 130 + (i % 3) * 170, y: PY + 210 + Math.floor(i / 3) * 140, t: mz(0, 6), tempo: mz(0.9, 1.4), perle: true, wieder: 0 })); m.perlen = 0; m.flug = []; },
    auf(mu) { return begrenzt((Math.sin(mu.t * mu.tempo * 2) + 0.1) / 0.5, 0, 1); },   // 0 = zu, 1 = ganz offen
    druck(m, p) {
      const mu = m.muscheln.find(mu => Math.hypot(p.x - mu.x, p.y - mu.y) < 60);
      if (!mu) return;
      if (MINI.perlen.auf(mu) < 0.5) { miniFehler(m, 'Zu! Warte, bis sie aufgeht! 🐚'); ton(180, 0, 0.12, 'square', 0.06, 120); return; }
      if (!mu.perle) { miniFehler(m, 'Die ist leer – nimm eine andere!'); return; }
      mu.perle = false; mu.wieder = 4; m.perlen++;
      m.flug.push({ x: mu.x, y: mu.y, t: 0 });
      sound.plopp(); ton(1200, 0.05, 0.1, 'sine', 0.06, 1700);
      if (m.perlen >= 7) miniGeschafft();
    },
    update(m, dt) {
      for (const mu of m.muscheln) { mu.t += dt; if (!mu.perle && (mu.wieder -= dt) <= 0) mu.perle = true; }
      for (const f of m.flug) f.t += dt;
      m.flug = m.flug.filter(f => f.t < 0.8);
    },
    zeichne(m) {
      miniHintergrund('#1d6fa5');
      ctx.fillStyle = '#d9c9a3'; rundesRechteck(PX + 24, MU - 70, PB - 48, 48, 14); ctx.fill();   // Sand
      ctx.fillStyle = 'rgba(220,245,255,0.5)'; for (let i = 0; i < 8; i++) { const p = (zeit * 0.4 + i * 0.13) % 1; ellipse(PX + 60 + i * 65, MU - 70 - p * 280, 4, 4); ctx.fill(); }
      for (const mu of m.muscheln) {
        const a = MINI.perlen.auf(mu);
        ctx.fillStyle = '#c9a6b8'; ctx.beginPath(); ctx.ellipse(mu.x, mu.y, 52, 26, 0, 0, Math.PI); ctx.fill();   // Unterschale
        ctx.fillStyle = '#7a3b5a'; ctx.beginPath(); ctx.ellipse(mu.x, mu.y, 44, 14 * a + 1, 0, 0, Math.PI); ctx.fill();   // Innen
        if (mu.perle && a > 0.15) { ctx.fillStyle = '#ffffff'; ellipse(mu.x, mu.y + 6, 12, 12); ctx.fill(); ctx.fillStyle = 'rgba(200,220,255,0.8)'; ellipse(mu.x - 4, mu.y + 2, 4, 3); ctx.fill(); }
        ctx.save(); ctx.translate(mu.x - 52, mu.y); ctx.rotate(-a * 0.75);   // Deckel klappt auf
        ctx.fillStyle = '#ffc6d9'; ctx.beginPath(); ctx.ellipse(52, 0, 52, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(160,80,120,0.5)'; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(52 + k * 20, -26 + Math.abs(k) * 4); ctx.stroke(); }
        ctx.restore();
      }
      for (const f of m.flug) { ctx.fillStyle = '#ffffff'; ellipse(f.x + (MX + 220 - f.x) * f.t / 0.8, f.y + (PY + 120 - f.y) * f.t / 0.8, 10, 10); ctx.fill(); }   // Perle fliegt ins Körbchen
      text('🧺', MX + 220, PY + 128, 34, '#fff', 'center', false);
      miniInfo(m, `Perlen: ${m.perlen} / 7 🤍`);
    },
  },

  uboot: {   // 🚤 Kommandobrücke
    anleitung: 'Steuer das Mini-U-Boot mit der Maus (oder ↑ ↓) durch die Felsen zum Dock! 🚤',
    neu(m) { m.y = (MO + MU) / 2; m.zielY = m.y; m.weg = 0; m.saeulen = [0, 1, 2].map(i => ({ x: PX + 330 + i * 190, luecke: mz(MO + 95, MU - 95) })); m.dock = PX + 330 + 3 * 190; m.bonk = 0; },
    bewegt(m, p) { m.zielY = begrenzt(p.y, MO + 25, MU - 40); },
    druck(m, p) { m.zielY = begrenzt(p.y, MO + 25, MU - 40); },
    taste(m, k) { if (k === 'arrowup' || k === 'w') m.zielY = Math.max(MO + 25, m.zielY - 45); if (k === 'arrowdown' || k === 's') m.zielY = Math.min(MU - 40, m.zielY + 45); },
    update(m, dt) {
      if (m.fertig) return;
      m.bonk = Math.max(0, m.bonk - dt);
      m.y += begrenzt(m.zielY - m.y, -260 * dt, 260 * dt);
      if (m.bonk > 0.6) return;   // Kurz benommen nach dem BONK
      m.weg += 85 * dt;
      const ux = PX + 100;
      for (const s of m.saeulen) {
        const sx = s.x - m.weg;
        if (Math.abs(sx - ux) < 50 && Math.abs(m.y - s.luecke) > 52) {   // BONK!
          miniFehler(m, 'BONK! Gegen den Felsen! 🪨'); m.bonk = 1; m.weg = Math.max(0, m.weg - 130);
        }
      }
      if (m.dock - m.weg <= ux + 45) { ton(660, 0, 0.12, 'sine', 0.06, 990); miniGeschafft(); }
    },
    zeichne(m) {
      miniHintergrund('#0d3e66');
      ctx.save(); ctx.beginPath(); ctx.rect(PX + 24, MO - 8, PB - 48, MU - MO - 14); ctx.clip();
      ctx.fillStyle = 'rgba(160,220,255,0.06)'; for (let i = 0; i < 4; i++) { const x = PX + 80 + i * 150; ctx.beginPath(); ctx.moveTo(x, MO - 8); ctx.lineTo(x + 40, MO - 8); ctx.lineTo(x + 110, MU); ctx.lineTo(x + 30, MU); ctx.fill(); }
      ctx.fillStyle = '#c2b28a'; ctx.fillRect(PX + 24, MU - 36, PB - 48, 20);   // Sand
      for (const s of m.saeulen) {   // Felsen oben und unten, dazwischen die Lücke
        const sx = s.x - m.weg;
        ctx.fillStyle = '#5c6670';
        ctx.fillRect(sx - 22, MO - 8, 44, s.luecke - 70 - (MO - 8)); ctx.fillRect(sx - 22, s.luecke + 70, 44, MU - (s.luecke + 70));
        ctx.fillStyle = '#6f7a85'; ellipse(sx, s.luecke - 70, 26, 10); ctx.fill(); ellipse(sx, s.luecke + 70, 26, 10); ctx.fill();
        ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx + 10, s.luecke + 72); ctx.quadraticCurveTo(sx + 20 + Math.sin(zeit * 2) * 6, s.luecke + 50, sx + 8, s.luecke + 36); ctx.stroke();   // Seetang
      }
      const dx = m.dock - m.weg;   // Das Dock an der Station
      ctx.fillStyle = '#3f5468'; ctx.fillRect(dx, MO - 8, 140, MU - MO);
      ctx.fillStyle = '#16384f'; ctx.fillRect(dx - 6, (MO + MU) / 2 - 80, 30, 160);
      ctx.fillStyle = Math.floor(zeit * 3) % 2 ? '#4ade80' : '#1f7a45'; ellipse(dx + 40, (MO + MU) / 2 - 100, 9, 9); ctx.fill();
      text('DOCK', dx + 70, (MO + MU) / 2 + 6, 18, '#fff', 'center', false);
      ctx.restore();
      // Das Mini-U-Boot
      const ux = PX + 100, uy = m.y, wack = m.bonk > 0 ? Math.sin(zeit * 40) * 4 : 0;
      ctx.fillStyle = '#ffd166'; ellipse(ux + wack, uy, 40, 20); ctx.fill();
      ctx.fillRect(ux - 8 + wack, uy - 32, 18, 16);   // Turm
      ctx.fillStyle = '#9aa4b5'; ellipse(ux + 14 + wack, uy - 2, 9, 9); ctx.fill();
      ctx.fillStyle = '#7df9ff'; ellipse(ux + 14 + wack, uy - 2, 6, 6); ctx.fill();   // Bullauge
      ctx.fillStyle = '#c08a1e'; ctx.fillRect(ux - 48 + wack, uy - 8 + Math.sin(zeit * 20) * 5, 8, 6);   // Propeller
      ctx.fillStyle = 'rgba(220,245,255,0.6)'; for (let i = 0; i < 4; i++) { const p = (zeit * 1.5 + i / 4) % 1; ellipse(ux - 55 - p * 50, uy - p * 20, 3, 3); ctx.fill(); }
      if (m.bonk > 0.5) text('💫', ux, uy - 50, 24, '#fff', 'center', false);
      miniInfo(m, `Noch ${Math.max(0, Math.ceil((m.dock - m.weg - ux) / 40))} m bis zum Dock`);
    },
  },

  sauerstoff: {   // 🫧 Sauerstoffraum
    anleitung: 'Halt die Maus gedrückt zum Pumpen! Bleib 3 Sekunden im GRÜNEN Bereich! 🫧',
    neu(m) { m.druck = 0.1; m.gut = 0; m.pumpt = false; m.hub = 0; },
    druck(m) { m.pumpt = true; },
    los(m) { m.pumpt = false; },
    taste(m, k) { if (k === ' ' || k === 'e') m.druck = Math.min(1, m.druck + 0.06); },
    gruen(m) { const mitte = 0.68 + Math.sin(zeit * 0.7) * 0.06; return [mitte - 0.09, mitte + 0.09]; },   // Der grüne Bereich wandert langsam!
    update(m, dt) {
      if (m.fertig) return;
      m.druck += (m.pumpt ? 0.42 : -0.24) * dt;
      if (m.pumpt) m.hub += dt * 9;
      m.druck = Math.max(0, m.druck);
      if (m.druck > 0.97) { m.druck = 0.55; m.gut = Math.max(0, m.gut - 1); miniFehler(m, 'PSSSCHT! Zu viel Druck! 💨'); }
      const [a, b] = MINI.sauerstoff.gruen(m);
      if (m.druck > a && m.druck < b) { m.gut += dt; if (Math.random() < dt * 4) ton(500 + m.gut * 200, 0, 0.05, 'sine', 0.03); }
      else m.gut = Math.max(0, m.gut - dt * 0.5);
      if (m.gut >= 3) miniGeschafft();
    },
    zeichne(m) {
      miniHintergrund('#16384f');
      const cx = MX - 60, cy = PY + 330, R = 150, w = v => Math.PI + v * Math.PI;
      ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.arc(cx, cy, R + 14, Math.PI, 0); ctx.fill();   // Anzeige
      ctx.lineWidth = 24;
      ctx.strokeStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(cx, cy, R - 12, w(0.85), w(1)); ctx.stroke();
      const [a, b] = MINI.sauerstoff.gruen(m);
      ctx.strokeStyle = '#4ade80'; ctx.beginPath(); ctx.arc(cx, cy, R - 12, w(a), w(b)); ctx.stroke();
      ctx.strokeStyle = '#1b1f3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(w(Math.min(1, m.druck))) * (R - 10), cy + Math.sin(w(Math.min(1, m.druck))) * (R - 10)); ctx.stroke();   // Zeiger
      ctx.fillStyle = '#1b1f3a'; ellipse(cx, cy, 12, 12); ctx.fill();
      text('O₂', cx, cy - 50, 26, '#1b1f3a', 'center', false);
      // Die Pumpe rechts
      const px = MX + 190, hub = m.pumpt ? Math.abs(Math.sin(m.hub)) * 50 : 0;
      ctx.fillStyle = '#4a90d9'; rundesRechteck(px - 35, PY + 230, 70, 170, 14); ctx.fill();
      ctx.fillStyle = '#9aa4b5'; ctx.fillRect(px - 5, PY + 160 + hub, 10, 75);
      ctx.fillStyle = '#ffd166'; rundesRechteck(px - 45, PY + 150 + hub, 90, 18, 8); ctx.fill();   // Griff
      text(m.pumpt ? 'PUMP!' : 'drück!', px, PY + 320, 16, '#fff', 'center', false);
      if (m.pumpt) { ctx.fillStyle = 'rgba(220,245,255,0.7)'; for (let i = 0; i < 5; i++) { const p = (zeit * 1.6 + i / 5) % 1; ellipse(px - 20 + i * 10, PY + 225 - p * 60, 3 + p * 3, 3 + p * 3); ctx.fill(); } }
      // Wie lange schon im Grünen?
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; rundesRechteck(MX - 200, MU - 60, 400, 18, 9); ctx.fill();
      ctx.fillStyle = '#4ade80'; rundesRechteck(MX - 200, MU - 60, 400 * Math.min(1, m.gut / 3), 18, 9); ctx.fill();
      miniInfo(m, m.gut > 0.05 ? `Gut so! Noch ${Math.max(0, 3 - m.gut).toFixed(1)} s halten` : 'Pump bis zum grünen Bereich!');
    },
  },

  // ============ 🏰 SCHAFSBURG ============
  schmieden: {   // 🔨 Schmiede
    anleitung: 'Klick, wenn der Zeiger im GRÜNEN Feld ist! 4 gute Schläge 🔨',
    neu(m) { m.t = 0; m.n = 0; m.ziel = 4; m.zone = 0.65; m.tempo = 1.2; m.schlag = 0; m.funken = []; },
    pos(m) { return 1 - Math.abs(((m.t * 0.8 * m.tempo) % 2) - 1); },
    druck(m, p) {
      if (Math.abs(MINI.schmieden.pos(m) - m.zone) < 0.085) {
        m.n++; m.schlag = 0.25; sound.hammer();
        for (let i = 0; i < 14; i++) m.funken.push({ x: MX, y: PY + 290, vx: mz(-260, 260), vy: mz(-300, -80), t: 0.6 });
        m.zone = mz(0.15, 0.85); m.tempo += 0.25;
        if (m.n >= m.ziel) miniGeschafft();
      } else { m.schlag = 0.25; miniFehler(m, 'Daneben! Warte aufs grüne Feld 💥'); }
    },
    update(m, dt) {
      if (!m.fertig) m.t += dt;
      m.schlag -= dt;
      for (const f of m.funken) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; f.t -= dt; }
      m.funken = m.funken.filter(f => f.t > 0);
    },
    zeichne(m) {
      miniHintergrund('#3a302a');
      const g = ctx.createRadialGradient(PX + 90, PY + 330, 10, PX + 90, PY + 330, 160);   // Feuer-Schein
      g.addColorStop(0, `rgba(255,140,40,${0.6 + Math.sin(zeit * 10) * 0.1})`); g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g; ctx.fillRect(PX + 24, MO, PB - 48, MU - MO - 20);
      const bx = PX + 90, bb = PB - 180, by = PY + 120;   // Der Balken
      ctx.fillStyle = '#ddd'; rundesRechteck(bx, by, bb, 30, 10); ctx.fill();
      ctx.fillStyle = '#4ade80'; ctx.fillRect(bx + bb * (m.zone - 0.085), by, bb * 0.17, 30);
      const zx = bx + bb * MINI.schmieden.pos(m);
      ctx.fillStyle = '#1b1f3a'; dreieck(zx - 10, by - 14, zx + 10, by - 14, zx, by + 4); ctx.fillRect(zx - 2, by, 4, 30);
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(MX - 90, PY + 300, 180, 30); ctx.fillRect(MX - 40, PY + 330, 80, 50); ctx.fillRect(MX - 70, PY + 375, 140, 14);   // Amboss
      const biegen = m.n / m.ziel, heiss = `rgb(255,${150 + Math.sin(zeit * 6) * 30},60)`;   // Das Hufeisen wird immer runder
      ctx.strokeStyle = heiss; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(MX, PY + 300 + 70 - biegen * 30, 70 - biegen * 30, -Math.PI / 2 - (0.5 + biegen * 2.2), -Math.PI / 2 + (0.5 + biegen * 2.2)); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#ffd166'; for (const f of m.funken) { ctx.globalAlpha = f.t / 0.6; ctx.fillRect(f.x, f.y, 4, 4); } ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(MX + 70, PY + 225); ctx.rotate(m.schlag > 0 ? 0.6 : -0.3); text('🔨', 0, 0, 56, '#fff', 'center', false); ctx.restore();
      miniInfo(m, `${m.n} / ${m.ziel} Schläge`);
    },
  },

  rezept: {   // 🍲 Burgküche
    anleitung: 'Wirf die Zutaten genau in der Reihenfolge vom Rezept in den Topf! 🍲',
    zutaten: [['🥕', 'Karotte', '#f4a261'], ['🥔', 'Kartoffel', '#d4b483'], ['🧅', 'Zwiebel', '#e0c3ff'], ['🍄', 'Pilz', '#ff8f8f'], ['🧂', 'Salz', '#e9eef2'], ['🥬', 'Kohl', '#8fdc8f']],
    knopf(i) { return { x: PX + 52 + i * 84, y: PY + 330, b: 76, h: 72 }; },
    neu(m) { m.rezept = mischen([0, 1, 2, 3, 4, 5]).slice(0, 4); m.ein = 0; m.fallen = []; },
    druck(m, p) {
      const i = [0, 1, 2, 3, 4, 5].find(i => { const k = MINI.rezept.knopf(i); return imKasten(p, k.x, k.y, k.b, k.h); });
      if (i === undefined) return;
      if (i !== m.rezept[m.ein]) { m.ein = 0; miniFehler(m, 'Falsche Zutat! Nochmal von vorne 🙈'); return; }
      const k = MINI.rezept.knopf(i);
      m.fallen.push({ i, x: k.x + k.b / 2, y: k.y, t: 0 }); m.ein++; sound.plopp();
      if (m.ein >= m.rezept.length) miniGeschafft();
    },
    update(m, dt) { for (const f of m.fallen) f.t += dt; m.fallen = m.fallen.filter(f => f.t < 0.5); },
    zeichne(m) {
      miniHintergrund('#7a6450');
      const Z = MINI.rezept.zutaten;
      ctx.fillStyle = '#f5e6c4'; rundesRechteck(PX + 45, PY + 95, 200, 220, 10); ctx.fill();   // Rezept-Zettel
      text('📜 Rezept', PX + 145, PY + 125, 18, '#5a3d22', 'center', false);
      m.rezept.forEach((zi, k) => {
        const y = PY + 165 + k * 42, fertig = k < m.ein;
        if (k === m.ein && !m.fertig) { ctx.fillStyle = 'rgba(255,209,102,0.6)'; ctx.fillRect(PX + 55, y - 17, 180, 34); }
        text(`${k + 1}. ${Z[zi][0]} ${Z[zi][1]}${fertig ? ' ✔️' : ''}`, PX + 65, y, 18, fertig ? '#2f9e44' : '#3a2a1a', 'left', false);
      });
      const tx = PX + 420, ty = PY + 230;   // Der Topf
      ctx.fillStyle = '#ff8a2a'; ellipse(tx, ty + 85, 60, 12); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(tx, ty, 95, 80, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(tx - 95, ty - 20, 190, 22);
      ctx.fillStyle = '#9be89b'; ellipse(tx, ty - 20, 90, 16); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 3; i++) { const k = (zeit * 0.5 + i / 3) % 1; ellipse(tx - 30 + i * 30, ty - 40 - k * 60, 10 + k * 10, 8 + k * 8); ctx.fill(); }
      for (const f of m.fallen) { const k = f.t / 0.5; text(Z[f.i][0], f.x + (tx - f.x) * k, f.y + (ty - 30 - f.y) * k - Math.sin(k * Math.PI) * 80, 36, '#fff', 'center', false); }
      for (let i = 0; i < 6; i++) {
        const k = MINI.rezept.knopf(i);
        ctx.fillStyle = Z[i][2]; rundesRechteck(k.x, k.y, k.b, k.h, 12); ctx.fill();
        ctx.strokeStyle = imKasten(maus, k.x, k.y, k.b, k.h) ? '#ffd166' : 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; rundesRechteck(k.x, k.y, k.b, k.h, 12); ctx.stroke();
        text(Z[i][0], k.x + k.b / 2, k.y + 30, 30, '#fff', 'center', false);
        text(Z[i][1], k.x + k.b / 2, k.y + 61, 11, '#1b1f3a', 'center', false);
      }
      miniInfo(m, '');
    },
  },

  fanfare: {   // 🎺 Thronsaal
    anleitung: 'Klick die Spur, wenn die Note auf der Goldlinie ist! (oder 1 2 3) 🎺',
    spurX(s) { return MX - 120 + s * 120; },
    neu(m) { m.noten = []; m.n = 0; m.ziel = 8; m.uhr = 0.5; m.linie = PY + 370; m.blitz = [0, 0, 0]; },
    spielen(m, s) {
      const nah = m.noten.filter(n => n.s === s && Math.abs(n.y - m.linie) < 34).sort((a, b) => Math.abs(a.y - m.linie) - Math.abs(b.y - m.linie))[0];
      m.blitz[s] = 0.25;
      if (!nah) { miniFehler(m, 'Zu früh oder zu spät! 🎺'); return; }
      m.noten.splice(m.noten.indexOf(nah), 1); m.n++;
      ton([523, 659, 784][s], 0, 0.22, 'square', 0.07); ton([523, 659, 784][s] * 1.5, 0, 0.22, 'sine', 0.05);
      if (m.n >= m.ziel) { miniGeschafft(); ton(1047, 0.25, 0.5, 'square', 0.07); }
    },
    druck(m, p) { const s = [0, 1, 2].find(s => Math.abs(p.x - MINI.fanfare.spurX(s)) < 55); if (s !== undefined) MINI.fanfare.spielen(m, s); },
    taste(m, k) { if (['1', '2', '3'].includes(k)) MINI.fanfare.spielen(m, Number(k) - 1); },
    update(m, dt) {
      for (let s = 0; s < 3; s++) m.blitz[s] -= dt;
      if (m.fertig) return;
      m.uhr -= dt;
      if (m.uhr <= 0) { m.noten.push({ s: Math.floor(Math.random() * 3), y: PY + 105 }); m.uhr = mz(0.6, 0.95); }
      for (const n of m.noten) n.y += 150 * dt;
      m.noten = m.noten.filter(n => n.y < m.linie + 36);
    },
    zeichne(m) {
      miniHintergrund('#5a1a22');
      for (let s = 0; s < 3; s++) {
        const x = MINI.fanfare.spurX(s);
        ctx.fillStyle = m.blitz[s] > 0 ? 'rgba(255,209,102,0.35)' : 'rgba(0,0,0,0.25)'; rundesRechteck(x - 50, MO, 100, MU - MO - 20, 12); ctx.fill();
        text(String(s + 1), x, m.linie + 25, 18, '#ffd166', 'center', false);
      }
      ctx.fillStyle = '#ffd166'; ctx.fillRect(MX - 175, m.linie - 3, 350, 6);
      for (const n of m.noten) {
        const x = MINI.fanfare.spurX(n.s);
        ctx.fillStyle = '#f1c40f'; ellipse(x, n.y, 20, 15); ctx.fill();
        ctx.fillStyle = '#b7950b'; ctx.fillRect(x + 15, n.y - 45, 5, 45); ctx.fillRect(x + 15, n.y - 45, 18, 8);
      }
      text('🎺', PX + 70, PY + 250, 50, '#fff', 'center', false); text('👑', PX + PB - 70, PY + 250, 44, '#fff', 'center', false);
      miniInfo(m, `${m.n} / ${m.ziel} Töne`);
    },
  },
};
