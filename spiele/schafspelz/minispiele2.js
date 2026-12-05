// ===== 🎮 Noch mehr Mini-Spiele: 12 neue Aufgaben (2 pro Karte) + 3 Sabotage-Spiele =====
// Gleicher Aufbau wie in minispiele.js (neu, druck, bewegt, los, taste, update, zeichne).
// Sabotage-Spiele heißen sab_nebel, sab_gatter, sab_fluch – die startet sabotageMiniSpiel() in spiel.js.

const SAB_TITEL = { nebel: 'Laterne anmachen', gatter: 'Gatter schließen', fluch: 'Fluch brechen' };

Object.assign(MINI, {

  // ============ 🚜 BAUERNHOF ============
  melken: {   // 🐄 Stall
    anleitung: 'Klick ABWECHSELND aufs linke und rechte Euter! (oder ← →) 🥛',
    neu(m) { m.n = 0; m.ziel = 14; m.letzte = -1; m.spritz = []; m.zucken = [0, 0]; },
    melk(m, s) {
      if (s === m.letzte) { miniFehler(m, 'Muuuh! Immer ABWECHSELND! 🐄'); ton(120, 0, 0.45, 'sawtooth', 0.07, 95); return; }
      m.letzte = s; m.n++; m.zucken[s] = 0.15;
      m.spritz.push({ s, t: 0.35 });
      ton(1500 + Math.random() * 300, 0, 0.05, 'sine', 0.05, 900);
      if (m.n >= m.ziel) { miniGeschafft(); ton(160, 0.2, 0.5, 'sawtooth', 0.06, 200); }   // Muuuh – danke!
    },
    druck(m, p) { if (p.y > PY + 200 && p.y < PY + 380 && Math.abs(p.x - MX) < 150) MINI.melken.melk(m, p.x < MX ? 0 : 1); },
    taste(m, k) { if (k === 'arrowleft' || k === 'a') MINI.melken.melk(m, 0); if (k === 'arrowright' || k === 'd') MINI.melken.melk(m, 1); },
    update(m, dt) { m.zucken = m.zucken.map(z => z - dt); for (const s of m.spritz) s.t -= dt; m.spritz = m.spritz.filter(s => s.t > 0); },
    zeichne(m) {
      miniHintergrund('#c8e6a0');
      ctx.fillStyle = '#ffffff'; ellipse(MX, PY + 150, 230, 70); ctx.fill();   // Bauch der Kuh
      ctx.fillStyle = '#222'; for (const [x, y, r] of [[-120, -20, 30], [40, -30, 38], [150, 10, 26], [-30, 25, 22]]) { ellipse(MX + x, PY + 150 + y, r, r * 0.7); ctx.fill(); }
      ctx.fillStyle = '#f7a8b8'; ellipse(MX, PY + 235, 95, 42); ctx.fill();   // Euter
      [-1, 1].forEach((r, s) => {
        const lang = 46 + (m.zucken[s] > 0 ? 14 : 0), x = MX + r * 45;
        ctx.fillStyle = '#f48aa0'; rundesRechteck(x - 11, PY + 255, 22, lang, 10); ctx.fill();
        text(s ? '→' : '←', x, PY + 345, 20, '#4a6b2a', 'center', false);
      });
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const sp of m.spritz) { const x = MX + (sp.s ? 45 : -45), k = 1 - sp.t / 0.35; ctx.beginPath(); ctx.moveTo(x, PY + 315 + k * 40); ctx.lineTo(x * 0.8 + MX * 0.2, PY + 350 + k * 60); ctx.stroke(); }
      // Eimer
      const ex = MX, ey = PY + 400, voll = m.n / m.ziel;
      ctx.fillStyle = '#9aa5b1'; ctx.beginPath(); ctx.moveTo(ex - 60, ey - 40); ctx.lineTo(ex + 60, ey - 40); ctx.lineTo(ex + 48, ey + 40); ctx.lineTo(ex - 48, ey + 40); ctx.fill();
      ctx.fillStyle = '#fffdf5'; ctx.fillRect(ex - 46 - 10 * voll, ey + 36 - 72 * voll, 92 + 20 * voll, 72 * voll);
      ctx.strokeStyle = '#5f6b78'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex - 60, ey - 40); ctx.lineTo(ex + 60, ey - 40); ctx.lineTo(ex + 48, ey + 40); ctx.lineTo(ex - 48, ey + 40); ctx.closePath(); ctx.stroke();
      miniInfo(m, `${m.n} / ${m.ziel} Spritzer 🥛`);
    },
  },

  bienen: {   // 🐝 Blumenwiese
    anleitung: 'Zieh die Bienen zurück in den Bienenkorb! 🐝',
    neu(m) {
      m.korb = { x: PX + PB - 115, y: PY + 270 };
      m.bienen = [0, 1, 2, 3, 4].map(() => ({ x: mz(PX + 80, PX + 330), y: mz(MO + 20, MU - 60), w: Math.random() * 6, drin: false }));
      m.greift = null;
      m.blumen = [0, 1, 2, 3, 4, 5, 6].map(i => ({ x: PX + 70 + i * 62, y: MU - 30 - (i % 2) * 22, f: FARBEN[i] }));
    },
    druck(m, p) { m.greift = m.bienen.find(b => !b.drin && dist(p, b) < 38) || null; if (m.greift) ton(320, 0, 0.12, 'sawtooth', 0.04, 360); },
    bewegt(m, p) { if (m.greift) { m.greift.x = p.x; m.greift.y = p.y; } },
    los(m) {
      const b = m.greift; m.greift = null;
      if (!b) return;
      if (dist(b, m.korb) < 65) {
        b.drin = true; sound.plopp();
        if (m.bienen.every(b => b.drin)) miniGeschafft();
      }
    },
    update(m, dt) {
      for (const b of m.bienen) {
        if (b.drin || b === m.greift) continue;
        b.w += mz(-4, 4) * dt;
        b.x += Math.cos(b.w) * 70 * dt; b.y += Math.sin(b.w) * 70 * dt;
        if (b.x < PX + 60 || b.x > PX + PB - 220) { b.w = Math.PI - b.w; b.x = begrenzt(b.x, PX + 60, PX + PB - 220); }
        if (b.y < MO + 10 || b.y > MU - 70) { b.w = -b.w; b.y = begrenzt(b.y, MO + 10, MU - 70); }
      }
    },
    zeichne(m) {
      miniHintergrund('#a8d672');
      for (const f of m.blumen) { ctx.fillStyle = '#4c8a2a'; ctx.fillRect(f.x - 2, f.y, 4, 30); ctx.fillStyle = f.f; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ellipse(f.x + Math.cos(a) * 9, f.y + Math.sin(a) * 9, 7, 7); ctx.fill(); } ctx.fillStyle = '#ffd166'; ellipse(f.x, f.y, 6, 6); ctx.fill(); }
      const k = m.korb;   // Bienenkorb aus Stroh
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#e0a83a' : '#f0bf55'; ellipse(k.x, k.y + 50 - i * 26, 70 - i * 10, 18); ctx.fill(); }
      ctx.fillStyle = '#3a2410'; ellipse(k.x, k.y + 30, 16, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ellipse(k.x, k.y + 10, 70, 70); ctx.stroke(); ctx.setLineDash([]);
      const drin = m.bienen.filter(b => b.drin).length;
      for (let i = 0; i < drin; i++) text('🐝', k.x - 40 + i * 20, k.y - 55, 14, '#fff', 'center', false);
      for (const b of m.bienen) {
        if (b.drin) continue;
        const flap = Math.sin(zeit * 40 + b.w) * 5;
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ellipse(b.x - 6, b.y - 14 - flap * 0.3, 9, 6 + flap * 0.4); ctx.fill(); ellipse(b.x + 6, b.y - 14 - flap * 0.3, 9, 6 + flap * 0.4); ctx.fill();
        ctx.fillStyle = '#ffd43b'; ellipse(b.x, b.y, 17, 12); ctx.fill();
        ctx.fillStyle = '#222'; ctx.fillRect(b.x - 6, b.y - 11, 4, 22); ctx.fillRect(b.x + 3, b.y - 11, 4, 22);
        ctx.fillStyle = '#222'; ellipse(b.x + 15, b.y - 2, 2, 2); ctx.fill();
      }
      miniInfo(m, `${drin} / ${m.bienen.length} Bienen zu Hause`);
    },
  },

  // ============ ❄️ WINTERDORF ============
  auftauen: {   // 🔥 Futterkrippe
    anleitung: 'Halt die Maus gedrückt zum Heizen – bleib im GRÜNEN Bereich! 🔥',
    neu(m) { m.temp = 0; m.fort = 0; },
    update(m, dt) {
      m.temp = begrenzt(m.temp + (m.halten ? 0.45 : -0.3) * dt, 0, 1);
      const gut = m.temp > 0.55 && m.temp < 0.78;
      if (gut) m.fort += dt / 4;
      if (m.temp >= 1) { m.temp = 0.6; m.fort = Math.max(0, m.fort - 0.25); miniFehler(m, 'Zu heiß! Fast hätte das Heu gebrannt! 🔥'); }
      if (m.fort >= 1) miniGeschafft();
    },
    zeichne(m) {
      miniHintergrund('#dceefa');
      const kx = MX - 60, ky = PY + 250;
      ctx.fillStyle = '#8d6e4c'; ctx.fillRect(kx - 110, ky + 40, 220, 26);   // Krippe
      ctx.fillStyle = '#e9c46a'; for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(kx - 90 + i * 14, ky + 30); ctx.rotate(Math.sin(i * 3) * 0.5); ctx.fillRect(-2, -40, 4, 45); ctx.restore(); }   // Heu
      ctx.fillStyle = `rgba(170,215,245,${0.85 * (1 - m.fort)})`; rundesRechteck(kx - 105, ky - 30, 210, 75, 12); ctx.fill();   // Eis
      ctx.strokeStyle = `rgba(255,255,255,${1 - m.fort})`; ctx.lineWidth = 3; rundesRechteck(kx - 105, ky - 30, 210, 75, 12); ctx.stroke();
      if (m.halten) for (let i = 0; i < 5; i++) { const h = 30 + Math.sin(zeit * 20 + i * 2) * 10; ctx.fillStyle = i % 2 ? '#ff9f1c' : '#ffd166'; ctx.beginPath(); ctx.moveTo(kx - 70 + i * 35 - 14, ky + 115); ctx.quadraticCurveTo(kx - 70 + i * 35, ky + 115 - h * 2, kx - 70 + i * 35 + 14, ky + 115); ctx.fill(); }
      text('🪵🪵🪵', kx, ky + 125, 26, '#fff', 'center', false);
      // Thermometer
      const tx = PX + PB - 110, ty = MO + 10, th = 260;
      ctx.fillStyle = '#ffffff'; rundesRechteck(tx - 18, ty, 36, th, 18); ctx.fill();
      ctx.fillStyle = 'rgba(64,192,87,0.45)'; ctx.fillRect(tx - 18, ty + th * (1 - 0.78), 36, th * 0.23);
      ctx.fillStyle = '#e03131'; ctx.fillRect(tx - 8, ty + th * (1 - m.temp), 16, th * m.temp); ellipse(tx, ty + th + 8, 20, 20); ctx.fill();
      ctx.fillStyle = '#ccc'; ctx.fillRect(PX + 60, MU - 52, 200, 14); ctx.fillStyle = '#40c057'; ctx.fillRect(PX + 60, MU - 52, 200 * m.fort, 14);
      text('Aufgetaut', PX + 160, MU - 66, 13, '#1b1f3a', 'center', false);
      miniInfo(m, m.halten ? '🔥 Heizen ...' : 'Gedrückt halten = heizen');
    },
  },

  kratzen: {   // 🧊 Gewächshaus
    anleitung: 'Halt die Maus gedrückt und kratz das Eis vom Fenster! 🧊',
    neu(m) { m.sp = 10; m.ze = 6; m.eis = new Array(60).fill(1); m.x0 = PX + 80; m.y0 = MO + 5; m.zb = (PB - 160) / 10; m.zh = 48; m.knirsch = 0; },
    kratz(m, p) {
      let weg = false;
      m.eis.forEach((e, i) => {
        if (e <= 0) return;
        const cx = m.x0 + (i % m.sp + 0.5) * m.zb, cy = m.y0 + (Math.floor(i / m.sp) + 0.5) * m.zh;
        if (Math.abs(p.x - cx) < 38 && Math.abs(p.y - cy) < 32) { m.eis[i] = e - 0.12; weg = true; }
      });
      if (weg && m.knirsch <= 0) { ton(2500 + Math.random() * 800, 0, 0.04, 'sawtooth', 0.025, 1500); m.knirsch = 0.06; }
      if (m.eis.filter(e => e > 0).length <= 3) miniGeschafft();
    },
    druck(m, p) { MINI.kratzen.kratz(m, p); },
    bewegt(m, p) { if (m.halten) MINI.kratzen.kratz(m, p); },
    update(m, dt) { m.knirsch -= dt; },
    zeichne(m) {
      miniHintergrund('#6b4f3a');
      const b = m.zb * m.sp, h = m.zh * m.ze;
      ctx.fillStyle = '#d8f5d0'; ctx.fillRect(m.x0, m.y0, b, h);   // Drinnen: das Gewächshaus
      for (let i = 0; i < 9; i++) { const x = m.x0 + 30 + i * 48, y = m.y0 + h - 40 - (i % 3) * 25; ctx.fillStyle = '#4c8a2a'; ctx.fillRect(x - 2, y, 4, 60); ctx.fillStyle = FARBEN[i]; ellipse(x, y, 14, 14); ctx.fill(); ctx.fillStyle = '#ffd166'; ellipse(x, y, 5, 5); ctx.fill(); }
      m.eis.forEach((e, i) => {
        if (e <= 0) return;
        const x = m.x0 + (i % m.sp) * m.zb, y = m.y0 + Math.floor(i / m.sp) * m.zh;
        ctx.fillStyle = `rgba(225,240,255,${0.35 + 0.6 * e})`; ctx.fillRect(x - 1, y - 1, m.zb + 2, m.zh + 2);
        if (e > 0.6) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 8, y + 10); ctx.lineTo(x + 20, y + 22); ctx.moveTo(x + 20, y + 10); ctx.lineTo(x + 8, y + 22); ctx.stroke(); }
      });
      ctx.strokeStyle = '#4a3526'; ctx.lineWidth = 8; ctx.strokeRect(m.x0, m.y0, b, h);
      ctx.beginPath(); ctx.moveTo(m.x0 + b / 2, m.y0); ctx.lineTo(m.x0 + b / 2, m.y0 + h); ctx.moveTo(m.x0, m.y0 + h / 2); ctx.lineTo(m.x0 + b, m.y0 + h / 2); ctx.stroke();
      if (m.halten) text('🪒', maus.x + 10, maus.y - 10, 28, '#fff', 'center', false);
      miniInfo(m, `${Math.round(100 * m.eis.filter(e => e <= 0).length / m.eis.length)} % frei`);
    },
  },

  // ============ 🏝️ SCHAFSINSEL ============
  seil: {   // 🪣 Brunnen
    anleitung: 'Pack das Seil und zieh es immer wieder nach UNTEN! 🪣',
    neu(m) { m.hoehe = 0; m.greift = null; m.seilY = 0; m.sx = MX + 110; },
    druck(m, p) { if (Math.abs(p.x - m.sx) < 45 && p.y > MO && p.y < MU) { m.greift = p.y; ton(500, 0, 0.05, 'triangle', 0.05); } },
    bewegt(m, p) {
      if (m.greift === null || !m.halten) return;
      const dy = p.y - m.greift;
      if (dy > 0) { m.hoehe += dy / 1100; m.seilY = (m.seilY + dy) % 40; if (Math.random() < 0.3) ton(220 + m.hoehe * 300, 0, 0.04, 'square', 0.03); }
      m.greift = p.y;
      if (m.hoehe >= 1) { m.hoehe = 1; miniGeschafft(); }
    },
    los(m) { m.greift = null; },
    update(m, dt) { if (m.greift === null && !m.fertig) m.hoehe = Math.max(0, m.hoehe - dt * 0.05); },
    zeichne(m) {
      miniHintergrund('#f0d9a0');
      const bx = MX - 80, by = PY + 330;
      ctx.fillStyle = '#7a6a5c'; ctx.fillRect(bx - 32, by - 210, 10, 210); ctx.fillRect(bx + 22, by - 210, 10, 210);   // Pfosten
      ctx.fillStyle = '#5a3d22'; ctx.fillRect(bx - 40, by - 220, 80, 14);   // Balken
      ctx.fillStyle = '#9b9b9b'; ellipse(bx, by - 200, 14, 14); ctx.fill();   // Rolle
      ctx.fillStyle = '#9aa5b1'; ctx.fillRect(bx - 80, by, 160, 80); ctx.fillStyle = '#1b2a3a'; ellipse(bx, by, 80, 18); ctx.fill();   // Brunnen
      ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 2; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.strokeRect(bx - 80 + c * 40 + (r % 2) * 20, by + 10 + r * 23, 40, 23);
      const eimerY = by + 20 - m.hoehe * 200;
      ctx.strokeStyle = '#c8a96b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx, by - 200); ctx.lineTo(bx, eimerY - 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 14, by - 200); ctx.quadraticCurveTo(m.sx, by - 200, m.sx, by - 150); ctx.lineTo(m.sx, MU - 20); ctx.stroke();
      ctx.fillStyle = '#a0784a'; for (let y = by - 150 + m.seilY; y < MU - 20; y += 40) { ctx.fillRect(m.sx - 4, y, 8, 4); }   // Knoten (bewegen sich beim Ziehen)
      if (eimerY < by - 5) { ctx.fillStyle = '#7f8c8d'; ctx.beginPath(); ctx.moveTo(bx - 22, eimerY - 20); ctx.lineTo(bx + 22, eimerY - 20); ctx.lineTo(bx + 17, eimerY + 15); ctx.lineTo(bx - 17, eimerY + 15); ctx.fill(); ctx.fillStyle = '#4aa8ff'; ellipse(bx, eimerY - 18, 20, 5); ctx.fill(); }
      text(m.greift !== null ? '✊' : '✋', m.sx + 34, m.greift ?? PY + 250, 26, '#fff', 'center', false);
      miniInfo(m, `${Math.round(m.hoehe * 100)} % hochgezogen`);
    },
  },

  schildkroeten: {   // 🐢 Palmengarten
    anleitung: 'Klick die Möwen weg, damit die Baby-Schildkröten ins Meer kommen! 🐢',
    neu(m) {
      m.meer = PX + PB - 100;
      m.kroeten = [0, 1, 2, 3, 4].map(i => ({ x: PX + 60, y: MO + 40 + i * 62, warte: i * 0.9, sicher: false }));
      m.moewen = []; m.uhr = 1.2;
    },
    druck(m, p) {
      const g = m.moewen.find(g => !g.weg && dist(p, g) < 42);
      if (!g) return;
      g.weg = true; g.vx = 0; g.vy = -320; sound.boing(); ton(1300, 0.05, 0.12, 'square', 0.04, 900);
    },
    update(m, dt) {
      for (const k of m.kroeten) {
        if (k.sicher) continue;
        if (k.warte > 0) { k.warte -= dt; continue; }
        k.x += 42 * dt;
        if (k.x >= m.meer) { k.sicher = true; sound.plopp(); }
      }
      if (m.kroeten.every(k => k.sicher)) { miniGeschafft(); return; }
      m.uhr -= dt;
      const laufen = m.kroeten.filter(k => !k.sicher && k.warte <= 0);
      if (m.uhr <= 0 && laufen.length && m.moewen.filter(g => !g.weg).length < 3) {
        const z = zufall(laufen);
        m.moewen.push({ x: mz(PX + 80, PX + PB - 80), y: PY + 95, z, weg: false, vx: 0, vy: 0 });
        m.uhr = mz(1.0, 1.7);
      }
      for (const g of m.moewen) {
        if (!g.weg) {
          const d = dist(g, g.z) || 1, sp = 110;
          g.x += (g.z.x - g.x) / d * sp * dt; g.y += (g.z.y - g.y) / d * sp * dt;
          if (g.z.sicher) { g.weg = true; g.vy = -250; }
          else if (d < 22) {   // Erwischt! Die Möwe trägt das Baby zurück zum Nest
            g.weg = true; g.vy = -250; g.z.x = PX + 60; g.z.warte = 0.6;
            miniFehler(m, 'Die Möwe hat ein Baby zurück zum Nest gebracht! 🐦');
          }
        } else { g.x += g.vx * dt; g.y += g.vy * dt; }
      }
      m.moewen = m.moewen.filter(g => g.y > PY + 60);
    },
    zeichne(m) {
      miniHintergrund('#f3dfa6');
      ctx.fillStyle = '#3a9bd8'; ctx.fillRect(m.meer, MO - 8, PX + PB - 24 - m.meer, MU - MO - 14);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const y = MO + 20 + i * 52, x = m.meer + 10 + Math.sin(zeit * 2 + i) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 8, x + 30, y); ctx.stroke(); }
      ctx.fillStyle = '#d9b979'; ellipse(PX + 60, PY + 300, 30, 150); ctx.fill();   // Nest im Sand
      for (const k of m.kroeten) {
        if (k.sicher) { text('🐢', k.x + 20, k.y, 18, '#fff', 'center', false); continue; }
        const w = Math.sin(zeit * 10 + k.y) * 3;
        ctx.fillStyle = '#5a8f3a'; ellipse(k.x + 16, k.y + w * 0.3, 7, 6); ctx.fill();   // Kopf
        ctx.fillStyle = '#2f6b2a'; ellipse(k.x, k.y, 16, 12); ctx.fill();
        ctx.fillStyle = '#7fbf5a'; ellipse(k.x, k.y - 2, 10, 7); ctx.fill();
      }
      for (const g of m.moewen) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        const f = Math.sin(zeit * 14) * 8;
        ctx.beginPath(); ctx.moveTo(g.x - 26, g.y - 6 - f); ctx.quadraticCurveTo(g.x - 12, g.y - 14, g.x, g.y); ctx.quadraticCurveTo(g.x + 12, g.y - 14, g.x + 26, g.y - 6 - f); ctx.stroke();
        ctx.fillStyle = '#ffd166'; ellipse(g.x, g.y + 3, 4, 3); ctx.fill();
      }
      miniInfo(m, `${m.kroeten.filter(k => k.sicher).length} / 5 im Meer 🌊`);
    },
  },

  // ============ 🚀 SPACESHIP MÄH ============
  mikrowelle: {   // 🍲 Kantine
    anleitung: 'Drück STOP, wenn der Zeiger im GRÜNEN Feld ist! (oder Leertaste) 🍲',
    neu(m) { m.pos = 0; m.v = 0.8; m.n = 0; m.ziel = 3; m.zone = mz(0.25, 0.7); m.blink = 0; },
    stop(m) {
      if (m.pos > m.zone && m.pos < m.zone + 0.16) {
        m.n++; m.blink = 0.4; ton(880, 0, 0.12, 'square', 0.06); ton(1320, 0.12, 0.15, 'square', 0.06);
        if (m.n >= m.ziel) { miniGeschafft(); return; }
        m.zone = mz(0.1, 0.78); m.v *= 1.25;
      } else miniFehler(m, m.pos < m.zone ? 'Noch eiskalt! 🥶' : 'Verbrannt! 🔥');
    },
    druck(m, p) { if (p.y > MO && p.y < MU) MINI.mikrowelle.stop(m); },
    taste(m, k) { if (k === ' ' || k === 'e') MINI.mikrowelle.stop(m); },
    update(m, dt) { m.blink -= dt; m.pos += m.v * dt; if (m.pos > 1) { m.pos = 1; m.v = -Math.abs(m.v); } if (m.pos < 0) { m.pos = 0; m.v = Math.abs(m.v); } },
    zeichne(m) {
      miniHintergrund('#3a4150');
      const x0 = MX - 190, y0 = MO + 10;
      ctx.fillStyle = '#c9ced6'; rundesRechteck(x0, y0, 380, 200, 16); ctx.fill();
      ctx.fillStyle = m.blink > 0 ? '#fff3bf' : '#ffd166'; ctx.globalAlpha = 0.85; rundesRechteck(x0 + 20, y0 + 20, 250, 160, 10); ctx.fill(); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(x0 + 145, y0 + 120); ctx.rotate(zeit * 2); ctx.fillStyle = '#ffffff'; ellipse(0, 0, 55, 18); ctx.fill(); ctx.restore();
      text('🍲', x0 + 145, y0 + 95, 44, '#fff', 'center', false);
      ctx.fillStyle = '#ff6b6b'; rundesRechteck(x0 + 290, y0 + 120, 72, 50, 10); ctx.fill(); text('STOP', x0 + 326, y0 + 145, 17, '#fff', 'center', false);
      text('⭐'.repeat(m.n) + '☆'.repeat(m.ziel - m.n), x0 + 326, y0 + 60, 18, '#ffd166', 'center', false);
      const bx = MX - 200, bw = 400, byy = y0 + 240;
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#74c0fc'); g.addColorStop(1, '#ff6b6b');
      ctx.fillStyle = g; rundesRechteck(bx, byy, bw, 30, 8); ctx.fill();
      ctx.fillStyle = '#40c057'; ctx.fillRect(bx + bw * m.zone, byy, bw * 0.16, 30);
      ctx.fillStyle = '#fff'; dreieck(bx + bw * m.pos - 10, byy - 14, bx + bw * m.pos + 10, byy - 14, bx + bw * m.pos, byy + 2); ctx.fillRect(bx + bw * m.pos - 2, byy, 4, 30);
      miniInfo(m, `${m.n} / ${m.ziel} richtig warm`);
    },
  },

  rohre: {   // 🚰 Wassertank
    anleitung: 'Klick die Rohre zum Drehen, bis das Wasser von links nach rechts fließt! 🚰',
    // Richtungen als Bits: oben 1, rechts 2, unten 4, links 8
    neu(m) {
      m.sp = 5; m.ze = 3; m.g = 74; m.x0 = MX - m.sp * m.g / 2; m.y0 = MO + 40;
      const z = new Array(15).fill(0);
      let r = 1;
      for (let c = 0; c < m.sp; c++) {   // Ein richtiger Weg von links (Mitte) nach rechts (Mitte)
        const t = c === m.sp - 1 ? 1 : Math.floor(Math.random() * 3);
        if (t === r) z[r * m.sp + c] = 8 | 2;
        else {
          const ab = t > r;
          z[r * m.sp + c] = 8 | (ab ? 4 : 1);
          for (let k = Math.min(r, t) + 1; k < Math.max(r, t); k++) z[k * m.sp + c] = 1 | 4;
          z[t * m.sp + c] = (ab ? 1 : 4) | 2;
        }
        r = t;
      }
      m.rohr = z.map(v => v || zufall([1 | 4, 2 | 8, 1 | 2, 2 | 4, 4 | 8, 8 | 1]));
      m.rohr = m.rohr.map(v => { for (let i = Math.floor(Math.random() * 4); i > 0; i--) v = MINI.rohre.drehe(v); return v; });
      if (MINI.rohre.weg(m).fertig) m.rohr[0] = MINI.rohre.drehe(m.rohr[0]);   // (Nicht schon gelöst anfangen)
      m.nass = [];
    },
    drehe(v) { return ((v << 1) | (v >> 3)) & 15; },
    weg(m) {   // Wie weit kommt das Wasser?
      let r = 1, c = 0, rein = 8;
      const nass = [];
      for (let i = 0; i < 20; i++) {
        if (c < 0 || c >= m.sp || r < 0 || r >= m.ze) return { nass, fertig: false };
        const v = m.rohr[r * m.sp + c];
        if (!(v & rein)) return { nass, fertig: false };
        nass.push(r * m.sp + c);
        const raus = v & ~rein;
        if (raus === 2 && c === m.sp - 1 && r === 1) return { nass, fertig: true };
        if (raus === 1) { r--; rein = 4; } else if (raus === 2) { c++; rein = 8; } else if (raus === 4) { r++; rein = 1; } else if (raus === 8) { c--; rein = 2; } else return { nass, fertig: false };
      }
      return { nass, fertig: false };
    },
    druck(m, p) {
      const c = Math.floor((p.x - m.x0) / m.g), r = Math.floor((p.y - m.y0) / m.g);
      if (c < 0 || c >= m.sp || r < 0 || r >= m.ze) return;
      m.rohr[r * m.sp + c] = MINI.rohre.drehe(m.rohr[r * m.sp + c]); sound.klack();
      const w = MINI.rohre.weg(m);
      m.nass = w.nass;
      if (w.fertig) { miniGeschafft(); ton(400, 0, 0.6, 'sine', 0.06, 900); }
    },
    zeichne(m) {
      miniHintergrund('#2b3140');
      if (!m.nass.length) m.nass = MINI.rohre.weg(m).nass;
      const G = m.g;
      ctx.fillStyle = '#4aa8ff'; rundesRechteck(m.x0 - 70, m.y0 + G - 20, 60, G + 40, 10); ctx.fill(); text('💧', m.x0 - 40, m.y0 + G * 1.5, 24, '#fff', 'center', false);   // Tank
      ctx.fillStyle = '#7c8798'; rundesRechteck(m.x0 + m.sp * G + 10, m.y0 + G - 10, 50, G + 20, 10); ctx.fill(); text('🌱', m.x0 + m.sp * G + 35, m.y0 + G * 1.5, 22, '#fff', 'center', false);
      m.rohr.forEach((v, i) => {
        const cx = m.x0 + (i % m.sp + 0.5) * G, cy = m.y0 + (Math.floor(i / m.sp) + 0.5) * G;
        ctx.fillStyle = '#3a4150'; rundesRechteck(cx - G / 2 + 3, cy - G / 2 + 3, G - 6, G - 6, 8); ctx.fill();
        ctx.strokeStyle = m.nass.includes(i) ? '#4aa8ff' : '#aab4c3'; ctx.lineWidth = 16; ctx.lineCap = 'round';
        for (const [b, dx, dy] of [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]]) if (v & b) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * G / 2, cy + dy * G / 2); ctx.stroke(); }
      });
      miniInfo(m, 'Das Wasser muss ganz durch! 💧');
    },
  },

  // ============ 🌋 VULKANINSEL ============
  stapeln: {   // 🪨 Dschungelgarten
    anleitung: 'Klick, um den Stein fallen zu lassen – staple 5 Steine! (oder Leertaste) 🪨',
    neu(m) { m.boden = MU - 50; m.turm = [{ x: MX, b: 120 }]; m.t = 0; m.tempo = 1.6; m.fall = null; m.weg = null; m.n = 0; m.ziel = 5; m.b = 110; },
    oben(m) { return m.boden - m.turm.length * 32; },
    los(m) {},
    fallen(m) { if (!m.fall && !m.weg) m.fall = { x: MX + Math.sin(m.t * m.tempo) * 190, y: MO + 20, b: m.b }; },
    druck(m, p) { if (p.y > MO) MINI.stapeln.fallen(m); },
    taste(m, k) { if (k === ' ' || k === 'e') MINI.stapeln.fallen(m); },
    update(m, dt) {
      m.t += dt;
      if (m.weg) { m.weg.y += 420 * dt; if (m.weg.y > MU + 20) m.weg = null; }
      const f = m.fall;
      if (!f) return;
      f.y += 520 * dt;
      const o = MINI.stapeln.oben(m), top = m.turm[m.turm.length - 1];
      if (f.y + 16 >= o) {
        m.fall = null;
        if (Math.abs(f.x - top.x) < top.b / 2) {
          m.turm.push({ x: f.x, b: f.b }); m.n++; sound.klack(); ton(180, 0, 0.12, 'triangle', 0.08);
          m.b = Math.max(70, m.b - 8); m.tempo += 0.25;
          if (m.n >= m.ziel) miniGeschafft();
        } else { m.weg = { x: f.x, y: f.y, b: f.b }; miniFehler(m, 'Daneben! Plumps ... 🪨'); }
      }
    },
    zeichne(m) {
      miniHintergrund('#4e7d3a');
      ctx.fillStyle = '#2f5a24'; for (let i = 0; i < 6; i++) { ellipse(PX + 60 + i * 100, MO + 10, 50, 30); ctx.fill(); }   // Blätter oben
      ctx.fillStyle = '#ff6b1a'; ctx.fillRect(PX + 24, m.boden + 18, PB - 48, MU - m.boden - 24);   // Lava unten
      ctx.fillStyle = '#ffd166'; for (let i = 0; i < 8; i++) { ellipse(PX + 60 + i * 70, m.boden + 26 + Math.sin(zeit * 3 + i) * 3, 10, 4); ctx.fill(); }
      const stein = (x, y, b, f) => { ctx.fillStyle = 'rgba(0,0,0,0.25)'; rundesRechteck(x - b / 2 + 3, y - 13, b, 30, 10); ctx.fill(); ctx.fillStyle = f; rundesRechteck(x - b / 2, y - 16, b, 30, 10); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; rundesRechteck(x - b / 2 + 8, y - 12, b * 0.4, 7, 4); ctx.fill(); };
      m.turm.forEach((s, i) => stein(s.x, m.boden - i * 32, s.b, i ? '#8a8f98' : '#5a4636'));
      if (!m.fall && !m.weg) {
        const x = MX + Math.sin(m.t * m.tempo) * 190;
        ctx.strokeStyle = '#6b8e23'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, PY + 90); ctx.lineTo(x, MO + 4); ctx.stroke();   // Liane
        stein(x, MO + 20, m.b, '#9aa0a8');
      }
      if (m.fall) stein(m.fall.x, m.fall.y, m.fall.b, '#9aa0a8');
      if (m.weg) stein(m.weg.x, m.weg.y, m.weg.b, '#9aa0a8');
      miniInfo(m, `${m.n} / ${m.ziel} Steine`);
    },
  },

  bretter: {   // 🪵 Hängebrücke
    anleitung: 'Zieh die Bretter in die Lücken der Brücke! 🪵',
    neu(m) {
      m.y = PY + 230; m.x0 = PX + 70; m.bb = (PB - 140) / 9;
      const luecken = mischen([1, 2, 3, 4, 5, 6, 7]).slice(0, 3);
      m.platz = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ i, da: !luecken.includes(i) }));
      m.bretter = [0, 1, 2].map(i => { const x = PX + 150 + i * 150, y = PY + 390; return { x, y, sx: x, sy: y, drin: false }; });
      m.greift = null;
    },
    druck(m, p) { m.greift = m.bretter.find(b => !b.drin && Math.abs(p.x - b.x) < 35 && Math.abs(p.y - b.y) < 45) || null; },
    bewegt(m, p) { if (m.greift) { m.greift.x = p.x; m.greift.y = p.y; } },
    los(m) {
      const b = m.greift; m.greift = null;
      if (!b) return;
      const pl = m.platz.find(pl => !pl.da && Math.abs(b.x - (m.x0 + (pl.i + 0.5) * m.bb)) < 40 && Math.abs(b.y - m.y) < 55);
      if (pl) {
        pl.da = true; b.drin = true; sound.hammer();
        if (m.platz.every(pl => pl.da)) miniGeschafft();
      } else { b.x = b.sx; b.y = b.sy; }
    },
    zeichne(m) {
      miniHintergrund('#2a0f14');
      const g = ctx.createLinearGradient(0, PY + 300, 0, MU); g.addColorStop(0, '#2a0f14'); g.addColorStop(1, '#ff6b1a');
      ctx.fillStyle = g; ctx.fillRect(PX + 24, PY + 280, PB - 48, MU - PY - 294);
      ctx.fillStyle = '#5a4636'; ctx.fillRect(PX + 30, m.y - 60, 40, 140); ctx.fillRect(PX + PB - 70, m.y - 60, 40, 140);   // Felsen links und rechts
      ctx.strokeStyle = '#c8a96b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(m.x0, m.y - 40); ctx.quadraticCurveTo(MX, m.y - 10, m.x0 + 9 * m.bb, m.y - 40); ctx.stroke();   // Geländer-Seil
      ctx.beginPath(); ctx.moveTo(m.x0, m.y + 4); ctx.quadraticCurveTo(MX, m.y + 24, m.x0 + 9 * m.bb, m.y + 4); ctx.stroke();
      for (const pl of m.platz) {
        const x = m.x0 + pl.i * m.bb, dy = Math.sin(pl.i / 8 * Math.PI) * 14;
        if (pl.da) { ctx.fillStyle = '#a0784a'; ctx.fillRect(x + 3, m.y - 8 + dy, m.bb - 6, 24); ctx.strokeStyle = '#6b4f3a'; ctx.lineWidth = 2; ctx.strokeRect(x + 3, m.y - 8 + dy, m.bb - 6, 24); }
        else { ctx.strokeStyle = 'rgba(255,209,102,0.7)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.strokeRect(x + 3, m.y - 8 + dy, m.bb - 6, 24); ctx.setLineDash([]); }
      }
      for (const b of m.bretter) {
        if (b.drin) continue;
        ctx.fillStyle = '#a0784a'; ctx.fillRect(b.x - m.bb / 2 + 3, b.y - 12, m.bb - 6, 24);
        ctx.strokeStyle = '#6b4f3a'; ctx.lineWidth = 2; ctx.strokeRect(b.x - m.bb / 2 + 3, b.y - 12, m.bb - 6, 24);
      }
      miniInfo(m, `${m.platz.filter(p => p.da).length} / 9 Bretter`);
    },
  },

  // ============ 🏰 SCHAFSBURG ============
  hufeisen: {   // 🧲 Pferdestall
    anleitung: 'Zieh das Hufeisen nach hinten und lass los – triff 3-mal den Pfosten! 🐴',
    neu(m) { m.start = { x: PX + 110, y: MU - 80 }; m.h = { ...m.start }; m.flug = null; m.ziel = 3; m.n = 0; m.pfosten = mz(PX + 330, PX + PB - 80); m.zielt = false; },
    druck(m, p) { if (!m.flug && dist(p, m.start) < 60) m.zielt = true; },
    bewegt(m, p) {
      if (!m.zielt) return;
      const dx = p.x - m.start.x, dy = p.y - m.start.y, d = Math.hypot(dx, dy), k = Math.min(1, 120 / (d || 1));
      m.h = { x: m.start.x + dx * k, y: m.start.y + dy * k };
    },
    los(m) {
      if (!m.zielt) return;
      m.zielt = false;
      const vx = (m.start.x - m.h.x) * 6.2, vy = (m.start.y - m.h.y) * 6.2;
      if (Math.hypot(vx, vy) < 80) { m.h = { ...m.start }; return; }
      m.flug = { x: m.start.x, y: m.start.y, vx, vy, dreh: 0 }; m.h = { ...m.start };
      ton(500, 0, 0.15, 'sine', 0.05, 900);
    },
    update(m, dt) {
      const f = m.flug;
      if (!f) return;
      f.vy += 650 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.dreh += dt * 10;
      const spitze = { x: m.pfosten, y: MU - 130 };
      if (f.vy > 0 && dist(f, spitze) < 30) {
        m.flug = null; m.n++; sound.hammer(); ton(1200, 0.08, 0.3, 'triangle', 0.06);
        if (m.n >= m.ziel) { miniGeschafft(); return; }
        m.pfosten = mz(PX + 300, PX + PB - 80);
      } else if (f.y > MU - 30 || f.x > PX + PB - 20 || f.x < PX + 20) { m.flug = null; miniFehler(m, 'Daneben! 🐴'); }
    },
    zeichne(m) {
      miniHintergrund('#c9b48a');
      ctx.fillStyle = '#8f7a55'; ctx.fillRect(PX + 24, MU - 40, PB - 48, 26);
      ctx.fillStyle = '#6b4f3a'; ctx.fillRect(m.pfosten - 6, MU - 130, 12, 95);   // Pfosten
      ctx.fillStyle = '#4a3526'; ellipse(m.pfosten, MU - 130, 8, 5); ctx.fill();
      const eisen = (x, y, w) => { ctx.save(); ctx.translate(x, y); ctx.rotate(w); ctx.strokeStyle = '#7d8590'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 16, 0.25 * Math.PI, 0.75 * Math.PI, true); ctx.stroke(); ctx.restore(); };
      if (m.zielt) {   // Flugbahn-Vorschau
        let x = m.start.x, y = m.start.y, vx = (m.start.x - m.h.x) * 6.2, vy = (m.start.y - m.h.y) * 6.2;
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        for (let i = 0; i < 14; i++) { for (let k = 0; k < 4; k++) { vy += 650 * 0.02; x += vx * 0.02; y += vy * 0.02; } ellipse(x, y, 3, 3); ctx.fill(); }
        ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.start.x, m.start.y); ctx.lineTo(m.h.x, m.h.y); ctx.stroke();
      }
      if (m.flug) eisen(m.flug.x, m.flug.y, m.flug.dreh); else eisen(m.h.x, m.h.y, 0);
      text('🐴', PX + PB - 60, PY + 150, 50, '#fff', 'center', false);
      miniInfo(m, `${m.n} / ${m.ziel} Treffer`);
    },
  },

  weben: {   // 🧶 Webstube
    anleitung: 'Mach den Teppich wie die Vorlage – klick ein Feld, um die Farbe zu wechseln! 🧶',
    farben: ['#f5e6c4', '#c0392b', '#2c6fbb'],
    neu(m) {
      m.vorlage = [];
      for (let r = 0; r < 4; r++) { const a = Math.floor(Math.random() * 3), b = Math.floor(Math.random() * 3); m.vorlage.push(a, b, b, a); }   // (Schön gespiegelt)
      if (m.vorlage.every(v => v === 0)) m.vorlage[5] = m.vorlage[6] = 1;
      m.teppich = new Array(16).fill(0);
      m.x0 = PX + 290; m.y0 = MO + 15; m.g = 64;
    },
    druck(m, p) {
      const c = Math.floor((p.x - m.x0) / m.g), r = Math.floor((p.y - m.y0) / m.g);
      if (c < 0 || c > 3 || r < 0 || r > 3) return;
      const i = r * 4 + c;
      m.teppich[i] = (m.teppich[i] + 1) % 3; ton(600 + m.teppich[i] * 150, 0, 0.06, 'triangle', 0.05);
      if (m.teppich.every((v, k) => v === m.vorlage[k])) miniGeschafft();
    },
    zeichne(m) {
      miniHintergrund('#7d6b5a');
      const F = MINI.weben.farben;
      text('Vorlage', PX + 155, MO + 10, 15, '#fff', 'center', false);
      m.vorlage.forEach((v, i) => { ctx.fillStyle = F[v]; ctx.fillRect(PX + 95 + (i % 4) * 30, MO + 30 + Math.floor(i / 4) * 30, 28, 28); });
      m.teppich.forEach((v, i) => {
        const x = m.x0 + (i % 4) * m.g, y = m.y0 + Math.floor(i / 4) * m.g;
        ctx.fillStyle = F[v]; ctx.fillRect(x + 2, y + 2, m.g - 4, m.g - 4);
        ctx.strokeStyle = v === m.vorlage[i] ? 'rgba(64,192,87,0.9)' : 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, m.g - 4, m.g - 4);
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1; for (let k = 8; k < m.g; k += 8) { ctx.beginPath(); ctx.moveTo(x + k, y + 2); ctx.lineTo(x + k, y + m.g - 2); ctx.stroke(); }   // Fäden
      });
      ctx.fillStyle = '#5a3d22'; ctx.fillRect(m.x0 - 10, m.y0 - 14, 4 * m.g + 20, 10); ctx.fillRect(m.x0 - 10, m.y0 + 4 * m.g + 4, 4 * m.g + 20, 10);   // Webrahmen
      miniInfo(m, `${m.teppich.filter((v, k) => v === m.vorlage[k]).length} / 16 Felder richtig`);
    },
  },

  // ============ 🛠️ SABOTAGE-SPIELE ============
  sab_nebel: {   // 🌫️ Laterne anmachen
    anleitung: 'Reib das Streichholz an der Schachtel – dann halt es an den Docht! 🔥',
    neu(m) { m.st = { x: PX + 150, y: MU - 70 }; m.greift = false; m.reib = 0; m.brennt = 0; m.an = false; m.box = { x: PX + 70, y: MO + 30, b: 170, h: 60 }; m.docht = { x: PX + PB - 160, y: PY + 255 }; },
    druck(m, p) { if (dist(p, m.st) < 60) m.greift = true; },
    bewegt(m, p) {
      if (!m.greift) return;
      const d = dist(p, m.st);
      m.st = { x: p.x, y: p.y };
      if (m.brennt <= 0 && imKasten(p, m.box.x, m.box.y, m.box.b, m.box.h)) {
        m.reib += d;
        if (Math.random() < 0.3) ton(3000 + Math.random() * 1000, 0, 0.03, 'sawtooth', 0.03);
        if (m.reib > 450) { m.brennt = 7; m.reib = 0; ton(1200, 0, 0.3, 'sawtooth', 0.05, 300); }   // FFFT – brennt!
      }
      if (m.brennt > 0 && dist(p, m.docht) < 35 && !m.an) {
        m.an = true; miniGeschafft(); ton(300, 0, 0.5, 'sine', 0.07, 600);
      }
    },
    los(m) { m.greift = false; },
    update(m, dt) {
      if (m.brennt > 0 && !m.an) { m.brennt -= dt; if (m.brennt <= 0) miniFehler(m, 'Das Streichholz ist ausgegangen! 💨'); }
    },
    zeichne(m) {
      miniHintergrund(m.an ? '#3a3f5c' : '#2a2d3e');
      for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(200,210,230,0.12)'; ellipse(PX + 120 + i * 130 + Math.sin(zeit + i) * 20, PY + 180 + (i % 2) * 120, 110, 40); ctx.fill(); }   // Nebel
      const b = m.box;   // Streichholz-Schachtel
      ctx.fillStyle = '#c0392b'; rundesRechteck(b.x, b.y, b.b, b.h, 8); ctx.fill();
      ctx.fillStyle = '#5a3d22'; ctx.fillRect(b.x + 10, b.y + 18, b.b - 20, 24);   // Reibefläche
      text('Hier reiben!', b.x + b.b / 2, b.y - 12, 13, '#ffd166', 'center', false);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(b.x, b.y + b.h + 8, (b.b) * Math.min(1, m.reib / 450), 6);
      // Laterne
      const d = m.docht;
      ctx.fillStyle = '#333'; ctx.fillRect(d.x - 6, d.y - 110, 12, 30); ctx.fillRect(d.x - 40, d.y - 82, 80, 12); ctx.fillRect(d.x - 40, d.y + 50, 80, 14);
      if (m.an) { const g = ctx.createRadialGradient(d.x, d.y, 5, d.x, d.y, 160); g.addColorStop(0, 'rgba(255,220,120,0.9)'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ellipse(d.x, d.y, 160, 160); ctx.fill(); }
      ctx.fillStyle = m.an ? 'rgba(255,240,180,0.6)' : 'rgba(180,200,220,0.25)'; ctx.fillRect(d.x - 34, d.y - 70, 68, 120);
      ctx.strokeStyle = '#333'; ctx.lineWidth = 5; ctx.strokeRect(d.x - 34, d.y - 70, 68, 120);
      ctx.fillStyle = '#eee'; ctx.fillRect(d.x - 8, d.y + 5, 16, 40); ctx.fillStyle = '#222'; ctx.fillRect(d.x - 1, d.y - 5, 2, 10);   // Kerze + Docht
      if (m.an) { ctx.fillStyle = '#ffb703'; ellipse(d.x, d.y - 12, 7, 14 + Math.sin(zeit * 20) * 2); ctx.fill(); }
      // Streichholz
      const s = m.st;
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(-0.6);
      ctx.fillStyle = '#e9c46a'; ctx.fillRect(-4, 0, 8, 70);
      ctx.fillStyle = '#c0392b'; ellipse(0, 0, 7, 9); ctx.fill();
      if (m.brennt > 0) { ctx.fillStyle = '#ff9f1c'; ellipse(0, -14, 8, 16 + Math.sin(zeit * 25) * 3); ctx.fill(); ctx.fillStyle = '#ffd166'; ellipse(0, -10, 4, 9); ctx.fill(); }
      ctx.restore();
      miniInfo(m, m.brennt > 0 ? `🔥 Schnell zum Docht! (${Math.ceil(m.brennt)} s)` : 'Streichholz nehmen und über die Schachtel reiben');
    },
  },

  sab_gatter: {   // 🚪 Gatter schließen
    anleitung: 'Zieh das Gatter zu (gegen den Wind!) – dann klick alle 3 Riegel! 🚪',
    neu(m) { m.zu = 0.15; m.greift = false; m.riegel = [false, false, false]; m.links = PX + 110; m.lang = PB - 260; },
    ende(m) { return m.links + m.lang * m.zu; },
    druck(m, p) {
      if (m.zu < 1 && Math.abs(p.x - MINI.sab_gatter.ende(m)) < 50 && p.y > PY + 130 && p.y < PY + 380) m.greift = true;
      if (m.zu >= 1) {
        const i = [0, 1, 2].find(i => !m.riegel[i] && dist(p, { x: m.links + m.lang - 10, y: PY + 170 + i * 85 }) < 38);
        if (i !== undefined) { m.riegel[i] = true; sound.klack(); ton(200, 0, 0.1, 'square', 0.06); if (m.riegel.every(r => r)) miniGeschafft(); }
      }
    },
    bewegt(m, p) {
      if (!m.greift) return;
      m.zu = begrenzt((p.x - m.links) / m.lang, 0.05, 1);
      if (m.zu >= 0.95) { m.zu = 1; m.greift = false; sound.hammer(); }   // KLONK – zu!
    },
    los(m) { m.greift = false; },
    update(m, dt) { if (!m.greift && m.zu < 1) m.zu = Math.max(0.1, m.zu - dt * 0.35); },   // Der Wind drückt es wieder auf!
    zeichne(m) {
      const all = station();   // 🚀🌊
      miniHintergrund(all ? '#1b2350' : '#8fc46a');
      if (!all) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = PX + 60 + ((zeit * 120 + i * 110) % (PB - 120)); ctx.beginPath(); ctx.moveTo(x, PY + 120 + i * 60); ctx.lineTo(x - 40, PY + 120 + i * 60); ctx.stroke(); } }   // Wind
      ctx.fillStyle = all ? '#7c8798' : '#6b4f3a';
      ctx.fillRect(m.links - 22, PY + 110, 22, 300); ctx.fillRect(m.links + m.lang, PY + 110, 22, 300);   // Pfosten
      const x2 = MINI.sab_gatter.ende(m);
      ctx.fillStyle = all ? '#aab4c3' : '#a0784a';
      if (all) ctx.fillRect(m.links, PY + 125, x2 - m.links, 270);
      else for (let i = 0; i < 5; i++) ctx.fillRect(m.links, PY + 135 + i * 55, x2 - m.links, 18);   // Latten
      if (!all) for (let x = m.links; x < x2; x += 60) ctx.fillRect(x, PY + 130, 14, 255);
      ctx.fillStyle = '#ffd166'; ellipse(x2 - 12, PY + 260, 12, 12); ctx.fill();   // Griff
      if (m.zu < 1) text('👉', x2 + 30, PY + 262, 28, '#fff', 'center', false);
      [0, 1, 2].forEach(i => {
        const y = PY + 170 + i * 85, x = m.links + m.lang - 10;
        ctx.fillStyle = m.riegel[i] ? '#40c057' : (m.zu >= 1 ? '#ff6b6b' : '#777');
        rundesRechteck(x - (m.riegel[i] ? 10 : 40), y - 10, 50, 20, 6); ctx.fill();
      });
      miniInfo(m, m.zu < 1 ? 'Zieh das Gatter ganz nach rechts!' : `${m.riegel.filter(r => r).length} / 3 Riegel zu`);
    },
  },

  sab_fluch: {   // 🌀 Fluch brechen
    anleitung: 'Fang immer die Rune, die oben angezeigt wird! 4-mal richtig = Fluch gebrochen ✨',
    runen: ['🌙', '⭐', '🔥', '💧', '🍀', '⚡'],
    neu(m) { m.n = 0; m.ziel = 4; m.dreh = 0; m.such = Math.floor(Math.random() * 6); m.r = [0, 1, 2, 3, 4, 5].map(i => ({ i, w: i / 6 * Math.PI * 2, rad: 120 + (i % 2) * 50, v: (i % 2 ? -1 : 1) * mz(0.6, 1.1) })); },
    pos(r) { return { x: MX + Math.cos(r.w) * r.rad * 1.25, y: PY + 285 + Math.sin(r.w) * r.rad * 0.75 }; },
    druck(m, p) {
      const r = m.r.find(r => dist(p, MINI.sab_fluch.pos(r)) < 34);
      if (!r) return;
      if (r.i === m.such) {
        m.n++; ton(700 + m.n * 150, 0, 0.2, 'sine', 0.07);
        if (m.n >= m.ziel) { miniGeschafft(); return; }
        let neu; do neu = Math.floor(Math.random() * 6); while (neu === m.such); m.such = neu;
        for (const x of m.r) x.v *= 1.15;
      } else { m.n = Math.max(0, m.n - 1); miniFehler(m, 'Falsche Rune! Der Fluch wird stärker! 🌀'); }
    },
    update(m, dt) { for (const r of m.r) r.w += r.v * dt; m.dreh += dt; },
    zeichne(m) {
      const k = m.n / m.ziel;
      miniHintergrund(mischFarbe('#2a1240', '#3a3a20', k));
      ctx.save(); ctx.translate(MX, PY + 285); ctx.rotate(m.dreh);   // Fluch-Wirbel
      ctx.strokeStyle = `rgba(190,120,255,${0.6 * (1 - k)})`; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let a = 0; a < 12; a += 0.2) { const rr = a * 5; ctx.lineTo(Math.cos(a + i * 2) * rr, Math.sin(a + i * 2) * rr * 0.7); } ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = mischFarbe('#7b4bbf', '#ffd166', k); ctx.beginPath(); ctx.moveTo(MX - 40, PY + 315); ctx.quadraticCurveTo(MX - 38, PY + 245, MX, PY + 245); ctx.quadraticCurveTo(MX + 38, PY + 245, MX + 40, PY + 315); ctx.fill();   // Glocke
      ellipse(MX, PY + 318, 6, 6); ctx.fill();
      for (const r of m.r) { const p = MINI.sab_fluch.pos(r); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ellipse(p.x, p.y, 30, 30); ctx.fill(); text(MINI.sab_fluch.runen[r.i], p.x, p.y + 2, 32, '#fff', 'center', false); }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; rundesRechteck(MX - 90, MO - 4, 180, 42, 12); ctx.fill();
      text(`Fang: ${MINI.sab_fluch.runen[m.such]}`, MX, MO + 17, 24, '#ffd166', 'center', false);
      miniInfo(m, `${m.n} / ${m.ziel} Runen ✨`);
    },
  },
});
