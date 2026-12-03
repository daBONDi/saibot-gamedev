'use strict';
// =====================================================================
//  🔥 FUNKI – Boss-Krawall
//  Ein Boss-Kampf-Spiel im Stil alter Zeichentrickfilme aus den 1930ern.
//  Alles wird mit Canvas gezeichnet – keine Bilder nötig!
// =====================================================================

const cv = document.getElementById('spiel');
const hauptCtx = cv.getContext('2d');
let ctx = hauptCtx;   // wird kurz umgeschaltet, wenn wir auf eine andere Leinwand malen
const W = 960, H = 540, BODEN = 470;
const TINTE = '#1b120a';          // Farbe für alle Umrisse (wie schwarze Tusche)

// ---------- Kleine Helfer ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function kreisRechteck(cx, cy, r, R) {
  const nx = clamp(cx, R.x, R.x + R.w), ny = clamp(cy, R.y, R.y + R.h);
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}
function rechteckRechteck(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

// =====================================================================
//  TASTEN (Tastatur + Gamepad)
// =====================================================================
const tasten = {}, neu = {};
const T = {
  links: ['ArrowLeft', 'KeyA', 'GP_L'], rechts: ['ArrowRight', 'KeyD', 'GP_R'],
  hoch: ['ArrowUp', 'KeyW', 'GP_U'], runter: ['ArrowDown', 'KeyS', 'GP_D'],
  sprung: ['Space', 'KeyK', 'GP_A'], schuss: ['KeyX', 'KeyJ', 'GP_X'],
  dash: ['KeyC', 'KeyL', 'GP_B'], superK: ['KeyV', 'KeyI', 'GP_Y'],
  fest: ['ShiftLeft', 'ShiftRight', 'KeyO', 'GP_RB'],
  ok: ['Enter', 'Space', 'GP_A', 'GP_START'], zurueck: ['Escape', 'GP_SELECT'],
  pause: ['Escape', 'KeyP', 'GP_START'],
};
const gedr = n => T[n].some(c => tasten[c]);
const neuG = n => T[n].some(c => neu[c]);
addEventListener('keydown', e => {
  if (!tasten[e.code]) neu[e.code] = true;
  tasten[e.code] = true;
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  audioStart();
});
addEventListener('keyup', e => { tasten[e.code] = false; });
addEventListener('blur', () => { for (const k in tasten) tasten[k] = false; });
cv.addEventListener('pointerdown', () => audioStart());

function gamepadLesen() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let p = null;
  for (const x of pads) if (x) { p = x; break; }
  if (!p) return;
  const b = i => p.buttons[i] && p.buttons[i].pressed;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  const setz = (c, an) => { if (an && !tasten[c]) { neu[c] = true; audioStart(); } tasten[c] = !!an; };
  setz('GP_L', ax < -0.4 || b(14)); setz('GP_R', ax > 0.4 || b(15));
  setz('GP_U', ay < -0.5 || b(12)); setz('GP_D', ay > 0.5 || b(13));
  setz('GP_A', b(0)); setz('GP_B', b(1)); setz('GP_X', b(2)); setz('GP_Y', b(3));
  setz('GP_RB', b(5) || b(4)); setz('GP_START', b(9)); setz('GP_SELECT', b(8));
}

// =====================================================================
//  TON & MUSIK (alles mit Web Audio selbst erzeugt – Ragtime-Stil!)
// =====================================================================
let ac = null, master = null, musikBus = null, rauschBuf = null, wunschSong = null;
function audioStart() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.6; master.connect(ac.destination);
  // Tiefpass = klingt wie ein altes Radio
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(master);
  musikBus = ac.createGain(); musikBus.gain.value = 0.3; musikBus.connect(lp);
  rauschBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
  const d = rauschBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (wunschSong !== null) musikStart(wunschSong);
}
function ton(f, t, dauer, typ = 'square', laut = 0.2, ziel = master, f2 = null) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(ziel); o.start(t); o.stop(t + dauer + 0.03);
}
function rauschen(t, dauer, laut = 0.2, freq = 3000, ziel = master, typ = 'bandpass') {
  if (!ac) return;
  const s = ac.createBufferSource(); s.buffer = rauschBuf;
  const f = ac.createBiquadFilter(); f.type = typ; f.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(ziel); s.start(t); s.stop(t + dauer + 0.03);
}
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
const jetzt = () => ac ? ac.currentTime : 0;
const SFX = {
  schuss() { ton(rnd(650, 850), jetzt(), 0.05, 'square', 0.025, master, 300); },
  treffer() { rauschen(jetzt(), 0.04, 0.05, 2500); },
  sprung() { ton(300, jetzt(), 0.12, 'sine', 0.2, master, 700); },
  dash() { rauschen(jetzt(), 0.18, 0.25, 1200); },
  pink() { const t = jetzt(); ton(1050, t, 0.1, 'square', 0.12); ton(1580, t + 0.07, 0.18, 'square', 0.12); },
  au() { ton(240, jetzt(), 0.35, 'sawtooth', 0.25, master, 70); rauschen(jetzt(), 0.2, 0.3, 600); },
  ex() { ton(160, jetzt(), 0.4, 'sawtooth', 0.3, master, 50); rauschen(jetzt(), 0.3, 0.3, 900); },
  mega() { const t = jetzt(); ton(90, t, 1.3, 'sawtooth', 0.35, master, 220); rauschen(t, 1.3, 0.35, 700); },
  bumm() { ton(110, jetzt(), 0.3, 'sine', 0.6, master, 35); rauschen(jetzt(), 0.25, 0.3, 400); },
  wurf() { ton(500, jetzt(), 0.12, 'triangle', 0.15, master, 250); },
  glocke() { const t = jetzt(); for (const f of [880, 1320, 1760]) ton(f, t, 0.8, 'sine', 0.12); },
  ko() { const t = jetzt(); [523, 659, 784, 1047].forEach((f, i) => ton(f, t + i * 0.09, 0.6, 'square', 0.15)); rauschen(t, 0.6, 0.4, 500); },
  tot() { const t = jetzt(); [392, 370, 349, 330].forEach((f, i) => ton(f, t + i * 0.25, 0.35, 'triangle', 0.25)); },
  klick() { ton(900, jetzt(), 0.05, 'square', 0.08); },
  stempel() { ton(120, jetzt(), 0.25, 'sine', 0.6, master, 50); rauschen(jetzt(), 0.15, 0.4, 800); },
};

// Songs: Grundton, Tempo, Akkordfolge – die Melodie wird aus der "seed"-Zahl gebaut
const SONGS = [
  { root: 57, tempo: 168, prog: [0, 9, 2, 7], seed: 3 },              // Tante Torte
  { root: 55, tempo: 150, prog: [0, 5, 7, 0], seed: 11 },             // Baron Brummbär
  { root: 50, tempo: 184, prog: [0, 3, 8, 7], seed: 27, moll: true }, // Wecker-König
  { root: 60, tempo: 126, prog: [0, 9, 5, 7], seed: 5 },              // Menü
];
function melodie(song) {
  let s = song.seed * 7919 + 1;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const m = [];
  const ct = song.moll ? [0, 3, 7, 10] : [0, 4, 7, 9];
  for (let i = 0; i < 32; i++) {
    const bar = i >> 3, pos = i & 7;
    if (pos === 0 || r() < 0.6) m.push(song.root + 12 + song.prog[bar] + ct[Math.floor(r() * 4)] + (r() < 0.3 ? 12 : 0));
    else m.push(null);
  }
  return m;
}
const musik = { an: false, i: 0, step: 0, next: 0, mel: null };
function musikStart(i) {
  wunschSong = i;
  if (!ac) return;
  if (musik.an && musik.i === i) return;
  musik.an = true; musik.i = i; musik.step = 0; musik.next = ac.currentTime + 0.08; musik.mel = melodie(SONGS[i]);
}
function musikStopp() { musik.an = false; wunschSong = null; }
function musikSchritt(S, s, t) {
  const bar = s >> 3, pos = s & 7, w = S.root + S.prog[bar];
  const ct = S.moll ? [0, 3, 7, 10] : [0, 4, 7, 10];
  if (pos % 2 === 0) ton(mtof(pos % 4 === 0 ? w - 24 : w - 17), t, 0.22, 'triangle', 0.5, musikBus);   // Bass: Grundton – Quinte
  if (pos === 0 || pos === 4) ton(150, t, 0.12, 'sine', 0.6, musikBus, 45);                          // Bass-Trommel
  if (pos === 2 || pos === 6) {                                                                     // Schlag + Akkord
    rauschen(t, 0.1, 0.22, 1800, musikBus);
    for (const c of ct.slice(1)) ton(mtof(w + c), t, 0.09, 'square', 0.045, musikBus);
  }
  if (pos % 2 === 1) rauschen(t, 0.03, 0.07, 7000, musikBus, 'highpass');                           // Becken
  const m = musik.mel[s];
  if (m) { ton(mtof(m), t, 0.15, 'sawtooth', 0.08, musikBus); ton(mtof(m) * 1.006, t, 0.15, 'square', 0.04, musikBus); }
}
setInterval(() => {
  if (!ac || !musik.an) return;
  const S = SONGS[musik.i], beat = 60 / S.tempo;
  if (musik.next < ac.currentTime) musik.next = ac.currentTime + 0.05;
  while (musik.next < ac.currentTime + 0.2) {
    musikSchritt(S, musik.step, musik.next);
    musik.next += musik.step % 2 === 0 ? beat * 0.62 : beat * 0.38;   // "Swing"-Rhythmus
    musik.step = (musik.step + 1) % 32;
  }
}, 30);

// =====================================================================
//  ZEICHEN-HELFER (Gummischlauch-Arme, Kuchen-Augen, Handschuhe ...)
// =====================================================================
function fuell(farbe, lw = 4) {
  if (farbe) { ctx.fillStyle = farbe; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = TINTE; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function oval(x, y, rx, ry, farbe, lw = 4, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); fuell(farbe, lw);
}
function kreis(x, y, r, farbe, lw = 4) { oval(x, y, r, r, farbe, lw); }
function rr(x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}
// Ein Arm oder Bein wie ein Gummischlauch (typisch für alte Cartoons)
function schlauch(x1, y1, x2, y2, biege, dicke, farbe) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
  const cx = (x1 + x2) / 2 - dy / l * biege, cy = (y1 + y2) / 2 + dx / l * biege;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = TINTE; ctx.lineWidth = dicke + 6; ctx.stroke();
  ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.stroke();
}
function handschuh(x, y, r = 8) {
  kreis(x, y, r, '#fffaf0', 3);
  ctx.beginPath(); ctx.moveTo(x - r * 0.3, y - r * 0.5); ctx.lineTo(x - r * 0.3, y + r * 0.1);
  ctx.moveTo(x + r * 0.2, y - r * 0.5); ctx.lineTo(x + r * 0.2, y + r * 0.1);
  ctx.lineWidth = 1.5; ctx.strokeStyle = TINTE; ctx.stroke();
}
function schuh(x, y, f = 1, farbe = '#3b2416') { oval(x + f * 6, y - 7, 14, 8, farbe, 3); oval(x + f * 10, y - 10, 4, 2, 'rgba(255,255,255,0.4)', 0); }
// "Kuchen-Auge": schwarze Pupille mit herausgeschnittenem Stück
function auge(x, y, rx, ry, bx = 0, by = 0) {
  oval(x, y, rx, ry, '#fffaf0', 3);
  const px = x + bx * rx * 0.35, py = y + by * ry * 0.3;
  ctx.beginPath(); ctx.moveTo(px, py);
  ctx.ellipse(px, py, rx * 0.52, ry * 0.62, 0, -Math.PI * 0.3, Math.PI * 1.72);
  ctx.closePath(); ctx.fillStyle = TINTE; ctx.fill();
}
function braue(x, y, w, n, dicke = 6) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - n); ctx.lineTo(x + w / 2, y + n);
  ctx.lineCap = 'round'; ctx.lineWidth = dicke; ctx.strokeStyle = TINTE; ctx.stroke();
}
function flamme(x, y, s = 1, aus = 0) {
  const fl = Math.sin(zeit * 22 + x) * 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y); ctx.quadraticCurveTo(x - 13 * s, y - 14 * s, x + fl, y - 28 * s);
  ctx.quadraticCurveTo(x + 13 * s, y - 14 * s, x + 9 * s, y); ctx.quadraticCurveTo(x, y + 6 * s, x - 9 * s, y);
  fuell('#f28a1d', 3);
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y); ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x + fl * 0.6, y - 16 * s);
  ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 4 * s, y); ctx.closePath();
  ctx.fillStyle = '#ffe066'; ctx.fill();
}
function zahnrad(x, y, r, n, farbe, rot, lw = 3) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a1 = rot + i / (n * 2) * Math.PI * 2, a2 = rot + (i + 1) / (n * 2) * Math.PI * 2;
    const rr2 = i % 2 === 0 ? r : r * 0.78;
    ctx.lineTo(x + Math.cos(a1) * rr2, y + Math.sin(a1) * rr2);
    ctx.lineTo(x + Math.cos(a2) * rr2, y + Math.sin(a2) * rr2);
  }
  ctx.closePath(); fuell(farbe, lw);
  kreis(x, y, r * 0.28, 'rgba(0,0,0,0.35)', lw ? 2 : 0);
}
function text(s, x, y, gr, farbe = '#fff1cf', align = 'center', rand = 6) {
  ctx.font = `bold ${gr}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (rand) { ctx.lineWidth = rand; ctx.strokeStyle = TINTE; ctx.strokeText(s, x, y); }
  ctx.fillStyle = farbe; ctx.fillText(s, x, y);
}
// Wohin schaut ein Boss? (zum Spieler)
function blick(x, y) {
  if (!sp) return [-0.6, 0.2];
  const dx = sp.x - x, dy = (sp.y - 40) - y, l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
}

// =====================================================================
//  HINTERGRÜNDE (einmal vorgezeichnet, damit es schnell bleibt)
// =====================================================================
function leinwand(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function baueHintergrund(art) {
  const c = leinwand(W, H), g = c.getContext('2d');
  const alt = ctx; ctxTausch(g);
  if (art === 'kueche') {
    let gr = g.createLinearGradient(0, 0, 0, BODEN);
    gr.addColorStop(0, '#f1ddb5'); gr.addColorStop(1, '#dcbf8c'); g.fillStyle = gr; g.fillRect(0, 0, W, BODEN);
    g.globalAlpha = 0.18; g.fillStyle = '#b5604a';
    for (let x = 0; x < W; x += 48) g.fillRect(x, 0, 18, BODEN);
    g.globalAlpha = 1;
    // Fenster
    rr(90, 70, 200, 160, 6); fuell('#a7c8c4', 6);
    g.fillStyle = '#fff8e6'; g.beginPath(); g.ellipse(160, 120, 40, 18, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(240, 170, 30, 12, 0, 0, 7); g.fill();
    g.strokeStyle = TINTE; g.lineWidth = 6; g.beginPath(); g.moveTo(190, 70); g.lineTo(190, 230); g.moveTo(90, 150); g.lineTo(290, 150); g.stroke();
    rr(80, 225, 220, 14, 4); fuell('#8a5a32', 4);
    // Regal mit Gläsern
    rr(400, 150, 300, 14, 4); fuell('#8a5a32', 4);
    [['#d66a4f', 420], ['#e8c24a', 480], ['#7aa36b', 540], ['#c8758d', 610], ['#e8c24a', 660]].forEach(([f, x], i) => {
      rr(x, 150 - 40 - (i % 2) * 10, 34, 40 + (i % 2) * 10, 6); fuell(f, 4);
      rr(x - 2, 150 - 46 - (i % 2) * 10, 38, 10, 3); fuell('#8a5a32', 3);
    });
    // Uhr an der Wand
    kreis(830, 110, 40, '#fff3dc', 5); g.strokeStyle = TINTE; g.lineWidth = 4;
    g.beginPath(); g.moveTo(830, 110); g.lineTo(830, 82); g.moveTo(830, 110); g.lineTo(850, 118); g.stroke();
    // Boden: Fliesen
    for (let y = BODEN, r = 0; y < H; y += 24, r++) for (let x = 0; x < W; x += 40) {
      g.fillStyle = ((x / 40 + r) % 2) ? '#5a3d2b' : '#e9d6ad'; g.fillRect(x, y, 40, 24);
    }
    g.fillStyle = TINTE; g.fillRect(0, BODEN - 3, W, 6);
  } else if (art === 'himmel') {
    let gr = g.createLinearGradient(0, 0, 0, BODEN);
    gr.addColorStop(0, '#9cc4c4'); gr.addColorStop(1, '#f3dca4'); g.fillStyle = gr; g.fillRect(0, 0, W, BODEN);
    // Hügel
    g.fillStyle = '#b4be84'; g.beginPath(); g.moveTo(0, 380);
    for (let x = 0; x <= W; x += 60) g.quadraticCurveTo(x + 30, 330 + Math.sin(x) * 20, x + 60, 380);
    g.lineTo(W, BODEN); g.lineTo(0, BODEN); g.fill(); g.strokeStyle = TINTE; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#8ea35a'; g.beginPath(); g.moveTo(0, 430);
    for (let x = 0; x <= W; x += 120) g.quadraticCurveTo(x + 60, 380, x + 120, 430);
    g.lineTo(W, BODEN); g.lineTo(0, BODEN); g.fill(); g.stroke();
    // Bäumchen
    for (const x of [80, 300, 620]) { rr(x - 5, 380, 10, 40, 3); fuell('#6b4a2b', 3); kreis(x, 372, 24, '#6f8f3e', 3); }
    // Wiese
    g.fillStyle = '#6f8d3c'; g.fillRect(0, BODEN, W, H - BODEN);
    g.fillStyle = TINTE; g.fillRect(0, BODEN - 3, W, 6);
    for (let i = 0; i < 40; i++) { const x = rnd(0, W), y = rnd(BODEN + 12, H - 8); kreis(x, y, 4, ['#fff3dc', '#f29bb2', '#ffe066'][i % 3], 2); }
  } else { // turm
    let gr = g.createLinearGradient(0, 0, 0, BODEN);
    gr.addColorStop(0, '#3c2617'); gr.addColorStop(1, '#6e4a2c'); g.fillStyle = gr; g.fillRect(0, 0, W, BODEN);
    // Ziegel
    g.globalAlpha = 0.15; g.strokeStyle = '#000'; g.lineWidth = 2;
    for (let y = 0, r = 0; y < BODEN; y += 30, r++) for (let x = (r % 2) * 30; x < W; x += 60) g.strokeRect(x, y, 60, 30);
    g.globalAlpha = 1;
    // Rundes Fenster
    kreis(150, 120, 60, '#e8d49a', 7);
    g.strokeStyle = TINTE; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 120); g.lineTo(210, 120); g.moveTo(150, 60); g.lineTo(150, 180); g.stroke();
    // Holzboden
    g.fillStyle = '#7a5434'; g.fillRect(0, BODEN, W, H - BODEN);
    g.strokeStyle = TINTE; g.lineWidth = 3;
    for (let x = 0; x < W; x += 70) { g.beginPath(); g.moveTo(x, BODEN); g.lineTo(x, H); g.stroke(); }
    g.fillStyle = TINTE; g.fillRect(0, BODEN - 3, W, 6);
  }
  ctxTausch(alt);
  return c;
}
// Damit die Zeichen-Helfer auch auf andere Leinwände malen können:
function ctxTausch(neuerCtx) { ctx = neuerCtx; }

// Bewegte Teile vom Hintergrund
function hintergrundLebendig(art) {
  if (art === 'himmel') {
    // Sonne mit drehenden Strahlen
    ctx.save(); ctx.translate(150, 90); ctx.rotate(zeit * 0.2);
    ctx.fillStyle = 'rgba(255,230,150,0.5)';
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 110); ctx.lineTo(14, 110); ctx.fill(); }
    ctx.restore();
    kreis(150, 90, 42, '#ffe38a', 5);
    auge(138, 84, 5, 8, 0.3, 0); auge(160, 84, 5, 8, 0.3, 0);
    ctx.beginPath(); ctx.arc(150, 98, 14, 0.2, Math.PI - 0.2); ctx.lineWidth = 3; ctx.strokeStyle = TINTE; ctx.stroke();
    for (let i = 0; i < 3; i++) wolke((i * 380 - zeit * 18) % (W + 300) + (i * 380 - zeit * 18 < 0 ? W + 300 : 0) - 150, 60 + i * 40, 0.8);
  } else if (art === 'turm') {
    ctx.globalAlpha = 0.45;
    zahnrad(820, 120, 110, 12, '#8c6a3a', zeit * 0.3);
    zahnrad(640, 40, 70, 9, '#8c6a3a', -zeit * 0.47 + 0.2);
    zahnrad(400, 330, 90, 10, '#8c6a3a', zeit * 0.37);
    ctx.globalAlpha = 1;
  } else if (art === 'kueche') {
    // Dampf aus der Ecke
    for (let i = 0; i < 3; i++) {
      const p = (zeit * 0.4 + i / 3) % 1;
      oval(40 + Math.sin(p * 8 + i) * 10, 460 - p * 300, 14 + p * 20, 10 + p * 14, `rgba(255,255,255,${0.35 * (1 - p)})`, 0);
    }
  }
}
function wolke(x, y, s = 1, farbe = '#fffaf0') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(-40, 10, 26, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(-10, -8, 30, Math.PI, Math.PI * 1.9);
  ctx.arc(30, 0, 28, Math.PI * 1.3, Math.PI * 0.5); ctx.closePath();
  fuell(farbe, 4); ctx.restore();
}

// =====================================================================
//  DER HELD: FUNKI (ein Streichholz mit Flamme auf dem Kopf)
// =====================================================================
let sp = null;
function neuerSpieler() {
  sp = {
    x: 150, y: BODEN, vx: 0, vy: 0, facing: 1, onGround: true, hp: 3, inv: 0,
    schussCd: 0, dashT: 0, dashCd: 0, dashAir: true, parryT: 0, parryBereit: true,
    sprungGehalten: false, meter: 0, duck: false, ax: 1, ay: 0, megaT: 0, megaTick: 0, exCd: 0,
    lauf: 0, pl: null, flip: 0,
  };
}
function spielerBox() {
  const h = sp.duck ? 34 : 60;
  return { x: sp.x - 14, y: sp.y - h, w: 28, h };
}
function handPos() {
  const l = Math.hypot(sp.ax, sp.ay) || 1;
  const baseY = sp.duck ? sp.y - 20 : sp.y - 42;
  return { x: sp.x + sp.ax / l * 26, y: baseY + sp.ay / l * 26 };
}

function zeichneFunki(p, skala = 1) {
  ctx.save();
  // Schatten am Boden
  if (skala === 1) {
    const hoehe = BODEN - p.y;
    oval(p.x, BODEN - 2, Math.max(6, 22 - hoehe / 20), 5, 'rgba(0,0,0,0.25)', 0);
  }
  ctx.translate(p.x, p.y);
  if (p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.scale(p.facing * skala, skala);
  const lauf = p.onGround && Math.abs(p.vx) > 10 && p.dashT <= 0;
  const ph = p.lauf;
  if (p.duck) ctx.scale(1.18, 0.6);
  if (p.dashT > 0) ctx.rotate(0.3);
  if (p.parryT > 0) ctx.rotate((0.22 - p.parryT) * 30);   // Pink-Hüpfer-Dreher
  const hop = lauf ? -Math.abs(Math.sin(ph)) * 4 : Math.sin(zeit * 3) * 1.2;
  // Beine
  let s1 = lauf ? Math.sin(ph) * 16 : 0, s2 = -s1;
  let f1 = lauf ? -Math.max(0, Math.cos(ph)) * 7 : 0, f2 = lauf ? -Math.max(0, -Math.cos(ph)) * 7 : 0;
  if (!p.onGround && p.dashT <= 0) { s1 = -9; s2 = 11; f1 = -10; f2 = -3; }
  schlauch(-5, -24 + hop, -6 + s1, -6 + f1, 4, 6, '#2a1a10'); schuh(-6 + s1, f1, 1);
  schlauch(5, -24 + hop, 6 + s2, -6 + f2, -4, 6, '#2a1a10'); schuh(6 + s2, f2, 1);
  // hinterer Arm
  const armWackel = lauf ? Math.sin(ph) * 6 : Math.sin(zeit * 3) * 2;
  schlauch(-6, -42 + hop, -19, -28 + hop + armWackel, 5, 5, '#e9c98a'); handschuh(-19, -28 + hop + armWackel, 7);
  // Körper (Streichholz-Stiel)
  rr(-11, -52 + hop, 22, 32, 7); fuell('#e9c98a', 4);
  rr(-12, -33 + hop, 24, 13, 4); fuell('#2f5d8a', 3);
  kreis(-5, -28 + hop, 2.5, '#fff3dc', 1.5); kreis(5, -28 + hop, 2.5, '#fff3dc', 1.5);
  // vorderer Arm zielt (Fingerpistole)
  const l = Math.hypot(p.ax, p.ay) || 1;
  const lx = p.ax / l * p.facing, ly = p.ay / l;
  const hx = 2 + lx * 24, hy = -42 + hop + ly * 24;
  schlauch(4, -42 + hop, hx, hy, -5, 5, '#e9c98a');
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(ly, lx));
  rr(2, -3, 10, 6, 3); fuell('#fffaf0', 2.5);
  ctx.restore();
  handschuh(hx, hy, 8);
  // Kopf (Streichholzkopf)
  const kopfY = -70 + hop;
  kreis(2, kopfY, 20, '#d63a26', 4);
  oval(-5, kopfY - 9, 6, 4, 'rgba(255,255,255,0.45)', 0, -0.5);
  const autsch = p.inv > 1.2;
  auge(8, kopfY - 3, 5, 8, autsch ? 0 : 0.6, ly * 0.8);
  auge(17, kopfY - 3, 5, 8, autsch ? 0 : 0.6, ly * 0.8);
  ctx.beginPath();
  if (autsch) ctx.ellipse(13, kopfY + 9, 4, 5, 0, 0, 7);
  else ctx.arc(12, kopfY + 6, 7, 0.15, Math.PI - 0.5);
  ctx.lineWidth = 3; ctx.strokeStyle = TINTE; ctx.stroke();
  // Flamme oben drauf (wird kleiner wenn wenig HP)
  const fs = p.hp >= 3 ? 1 : p.hp === 2 ? 0.8 : 0.6;
  if (p.hp > 0) flamme(2, kopfY - 17, fs);
  ctx.restore();
}

// =====================================================================
//  GESCHOSSE der Gegner
// =====================================================================
function geschoss(o) {
  const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 12, g: 0, t: 0, life: 12, pink: false, rot: 0, vr: 0 }, o);
  kampf.proj.push(p); return p;
}
let pinkZaehler = 0;
const pinkMal = n => (++pinkZaehler % n) === 0;

function zeichneGeschoss(pr) {
  ctx.save(); ctx.translate(pr.x, pr.y);
  const pink = pr.pink ? '#ff6fb0' : null;
  if (pr.pink) { ctx.shadowColor = '#ff6fb0'; ctx.shadowBlur = 12; }
  switch (pr.art) {
    case 'kerze':
      ctx.rotate(pr.rot);
      rr(-6, -14, 12, 30, 3); fuell(pink || '#fff3dc', 3);
      ctx.strokeStyle = '#e0533f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(5, -10); ctx.moveTo(-5, 4); ctx.lineTo(5, 0); ctx.stroke();
      flamme(0, -16, 0.6);
      break;
    case 'kirsche':
    case 'krume':
      ctx.rotate(pr.rot);
      kreis(0, 0, pr.r, pink || (pr.art === 'krume' ? '#d9a35b' : '#c41e2a'), 3);
      oval(-pr.r * 0.35, -pr.r * 0.35, pr.r * 0.3, pr.r * 0.2, 'rgba(255,255,255,0.5)', 0);
      if (pr.art === 'kirsche') { ctx.beginPath(); ctx.moveTo(0, -pr.r); ctx.quadraticCurveTo(4, -pr.r - 12, 12, -pr.r - 14); ctx.lineWidth = 3; ctx.strokeStyle = TINTE; ctx.stroke(); }
      break;
    case 'sahne': {
      const w = pr.rw / 2, h = pr.rh, wob = Math.sin(pr.t * 12) * 4;
      ctx.beginPath(); ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(-w, -h * 0.6, -w * 0.4, -h * 0.7 + wob);
      ctx.quadraticCurveTo(-w * 0.2, -h - 6, w * 0.2, -h + wob);
      ctx.quadraticCurveTo(w * 0.9, -h * 0.8, w, 0); ctx.closePath();
      fuell('#fffaf0', 4);
      oval(-w * 0.2, -h * 0.6, 6, 4, 'rgba(242,155,178,0.7)', 0);
      break;
    }
    case 'streusel':
      ctx.rotate(pr.rot); rr(-3, -8, 6, 16, 3); fuell(pink || pr.farbe, 2); break;
    case 'honig':
      ctx.rotate(pr.rot);
      rr(-12, -12, 24, 26, 7); fuell('#f2a81d', 3);
      rr(-13, -17, 26, 8, 3); fuell('#8a5a32', 3);
      text('H', 0, 2, 12, '#8a5a32', 'center', 0);
      break;
    case 'pfuetze':
      oval(0, -4, pr.rw / 2, 8, '#f2a81d', 3);
      kreis(-10 + Math.sin(pr.t * 5) * 5, -6, 3, '#ffd36b', 0);
      break;
    case 'biene': {
      const f = pr.vx < 0 ? -1 : 1; ctx.scale(f, 1);
      const fl = Math.sin(pr.t * 50) * 0.6;
      oval(-4, -12, 9, 6, 'rgba(255,255,255,0.8)', 2, -0.6 + fl);
      oval(4, -12, 9, 6, 'rgba(255,255,255,0.8)', 2, 0.6 - fl);
      oval(0, 0, 14, 10, pink || '#f2c230', 3);
      ctx.fillStyle = TINTE; ctx.fillRect(-5, -9, 4, 18); ctx.fillRect(3, -9, 4, 18);
      auge(9, -2, 3, 4, 1, 0);
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-21, 2); ctx.lineTo(-14, 4); ctx.fillStyle = TINTE; ctx.fill();
      break;
    }
    case 'note':
      ctx.rotate(Math.sin(pr.t * 6) * 0.3);
      oval(0, 0, 10, 7, pink || TINTE, 2, -0.4);
      ctx.fillStyle = pink || TINTE; ctx.fillRect(7, -26, 4, 26);
      ctx.beginPath(); ctx.moveTo(11, -26); ctx.quadraticCurveTo(22, -18, 18, -8); ctx.lineWidth = 4; ctx.strokeStyle = pink || TINTE; ctx.stroke();
      break;
    case 'eichel':
      ctx.rotate(pr.rot);
      oval(0, 3, 9, 11, pink || '#a0652d', 3); oval(0, -6, 11, 6, '#5c3a1c', 3);
      break;
    case 'zahnrad':
    case 'rollrad':
      zahnrad(0, 0, pr.r, pr.art === 'zahnrad' ? 7 : 10, pink || '#c9a24a', pr.rot);
      break;
    case 'welle':
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.ellipse(-i * 12, -pr.rh / 2, 10, pr.rh / 2 - i * 6, 0, -Math.PI / 2, Math.PI / 2, true);
        ctx.strokeStyle = TINTE; ctx.lineWidth = 9; ctx.stroke();
        ctx.strokeStyle = '#f2cf5b'; ctx.lineWidth = 5; ctx.stroke();
      }
      break;
    case 'kuckuck': {
      ctx.rotate(Math.atan2(pr.vy, Math.abs(pr.vx)) * (pr.vx < 0 ? -1 : 1));
      ctx.scale(pr.vx < 0 ? -1 : 1, 1);
      const fl = Math.sin(pr.t * 30) * 10;
      oval(0, 0, 18, 12, pink || '#8a5a32', 3);
      ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(-16, -14 + fl); ctx.lineTo(6, -4); ctx.closePath(); fuell(pink || '#6b4a2b', 3);
      ctx.beginPath(); ctx.moveTo(16, -3); ctx.lineTo(28, 0); ctx.lineTo(16, 4); ctx.closePath(); fuell('#f28a1d', 2);
      auge(9, -4, 4, 5, 1, 0);
      break;
    }
  }
  ctx.restore();
}

// =====================================================================
//  DIE BOSSE
// =====================================================================
// alle(b, name, sekunden, fn): ruft fn regelmäßig auf
function alle(b, k, iv, fn, start) {
  if (b.cd[k] === undefined) b.cd[k] = start !== undefined ? start : iv * 0.6;
  b.cd[k] -= b.dt;
  if (b.cd[k] <= 0) { b.cd[k] += iv * kampf.tempo; fn(); }
}
function spaeter(t, fn) { kampf.ereignisse.push({ t, fn }); }
function trifftSpieler(x, y, r) { if (kreisRechteck(x, y, r, spielerBox())) schaden(); }
// Wurf im Bogen: wie schnell muss es fliegen, um in T Sekunden bei (zx, zy) zu landen?
function bogen(sx, sy, zx, zy, T, g) { return { vx: (zx - sx) / T, vy: (zy - sy) / T - 0.5 * g * T }; }

function tortenStufe(x, y, w, h, teig, guss) {
  rr(x, y, w, h, 10); fuell(teig, 4);
  ctx.fillStyle = 'rgba(255,248,230,0.9)'; ctx.fillRect(x + 4, y + h * 0.58 - 4, w - 8, 8);
  ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x, y, x + 10, y);
  ctx.lineTo(x + w - 10, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 10); ctx.lineTo(x + w, y + 14);
  const n = Math.max(3, Math.round(w / 30)), sw = w / n;
  for (let i = n - 1; i >= 0; i--) {
    const x0 = x + i * sw, tief = i % 2 ? 10 : 20;
    ctx.quadraticCurveTo(x0 + sw * 0.5, y + 14 + tief * 2, x0, y + 14);
  }
  ctx.closePath(); fuell(guss, 4);
}

const BOSSE = [
  // ---------------------------------------------------------------- 🎂
  {
    id: 'torte', name: 'Tante Torte', untertitel: 'Die Königin der Backstube', bg: 'kueche', hp: 650, par: 85,
    vorschau: { x: 760, y: 330, s: 0.45 },
    init(b) { b.x = 760; b.y = BODEN; b.sy = BODEN; b.s = { modus: 'warten', w: 1, vx: 0, vy: 0, quetsch: 0 }; },
    kreise(b) {
      if (b.phase < 3) return [{ x: b.x, y: BODEN - 60, r: 115 }, { x: b.x, y: BODEN - 205, r: 75 }];
      return [{ x: b.x, y: b.sy - 58, r: 62 }];
    },
    phaseWechsel(b, p) {
      if (p === 3) {
        // Die oberen Stockwerke fliegen weg – übrig bleibt ein wütendes Tortenstück!
        for (let i = 0; i < 30; i++) partikel(b.x + rnd(-100, 100), BODEN - rnd(80, 260), rnd(-300, 300), rnd(-600, -200), 'krume', '#e2a95f', rnd(5, 12));
        b.sy = BODEN; b.s.modus = 'warten'; b.s.w = 1.2;
        kampf.banner = { text: 'GRRR!', t: 0, dauer: 1.2 };
      }
    },
    upd(b, dt) {
      const P = b.phase;
      if (P < 3) {
        b.x = 760 + Math.sin(b.t * 1.3) * 15;
        if (P === 1) {
          alle(b, 'kerze', 1.7, () => {
            const sx = b.x - 30, sy = BODEN - 300, v = bogen(sx, sy, sp.x + rnd(-30, 30), BODEN, 1.15, 1400);
            geschoss({ art: 'kerze', x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1400, r: 13, vr: -6, pink: pinkMal(4), boden: krach });
            b.mund = 0.4; SFX.wurf();
          });
          alle(b, 'kirsche', 3.4, () => {
            for (let i = 0; i < 2; i++) spaeter(i * 0.45, () =>
              geschoss({ art: 'kirsche', x: b.x - 140, y: BODEN - 15, vx: -330, r: 15, vr: -9, pink: i === 1 && pinkMal(2) }));
          }, 2.2);
        } else {
          alle(b, 'sahne', 2.6, () => {
            geschoss({ art: 'sahne', x: b.x - 150, y: BODEN, vx: -390, rw: 56, rh: 50 });
            b.mund = 0.5; SFX.wurf();
          });
          alle(b, 'streu', 0.3, () => {
            geschoss({ art: 'streusel', x: rnd(30, 620), y: -20, vy: rnd(230, 320), r: 8, vr: rnd(-6, 6), pink: pinkMal(6),
              farbe: ['#7ac6d9', '#f2c230', '#8fd17a', '#fff3dc'][Math.floor(rnd(0, 4))], boden: weg });
          });
        }
      } else {
        // Phase 3: Tortenstück hüpft hin und her
        const s = b.s;
        s.quetsch = Math.max(0, s.quetsch - dt * 3);
        if (s.modus === 'warten') {
          s.w -= dt;
          if (s.w <= 0) {
            s.modus = 'hop';
            const ziel = b.x > 480 ? 140 : 820, tof = 0.85 * Math.sqrt(kampf.tempo);
            s.vx = (ziel - b.x) / tof; s.vy = -0.5 * 2200 * tof;
            SFX.sprung();
          }
          alle(b, 'kerze3', 2.2, () => {
            const sx = b.x, sy = b.sy - 130, v = bogen(sx, sy, sp.x, BODEN, 0.9, 1400);
            geschoss({ art: 'kerze', x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1400, r: 13, vr: 6, pink: pinkMal(3), boden: krach });
          });
        } else {
          s.vy += 2200 * dt; b.x += s.vx * dt; b.sy += s.vy * dt;
          if (b.sy >= BODEN) {
            b.sy = BODEN; s.modus = 'warten'; s.w = 0.9 * kampf.tempo; s.quetsch = 1;
            kampf.shake = 10; SFX.bumm();
            geschoss({ art: 'krume', x: b.x - 60, y: BODEN - 11, vx: -280, r: 11, vr: -10 });
            geschoss({ art: 'krume', x: b.x + 60, y: BODEN - 11, vx: 280, r: 11, vr: 10, pink: pinkMal(2) });
          }
        }
      }
    },
    draw(b) {
      if (b.phase < 3) {
        ctx.save(); ctx.translate(b.x, BODEN);
        const sq = 1 + Math.sin(b.t * 5) * 0.025 + (b.mund > 0 ? 0.04 : 0);
        ctx.scale(1 / sq, sq);
        oval(0, 0, 150, 12, 'rgba(0,0,0,0.25)', 0);
        const wink = Math.sin(b.t * (b.phase === 2 ? 8 : 3));
        schlauch(-120, -55, -178, -100 + wink * 20, 18, 12, '#f0c27f'); handschuh(-178, -100 + wink * 20, 14);
        schlauch(120, -55, 172, -105 - wink * 20, -18, 12, '#f0c27f'); handschuh(172, -105 - wink * 20, 14);
        // Beinchen
        schlauch(-60, -4, -70, 0, 0, 8, '#f0c27f'); schlauch(60, -4, 70, 0, 0, 8, '#f0c27f');
        tortenStufe(-130, -95, 260, 95, '#e2a95f', '#f39bb5');
        tortenStufe(-100, -185, 200, 92, '#ecbd7c', '#fff4e2');
        tortenStufe(-70, -252, 140, 70, '#e2a95f', '#f39bb5');
        for (const kx of [-40, 0, 40]) {
          rr(kx - 6, -290, 12, 40, 3); fuell('#fff4e2', 3);
          ctx.strokeStyle = '#e0533f'; ctx.lineWidth = 3; ctx.beginPath();
          ctx.moveTo(kx - 5, -280); ctx.lineTo(kx + 5, -284); ctx.moveTo(kx - 5, -268); ctx.lineTo(kx + 5, -272); ctx.stroke();
          flamme(kx, -292, 0.7);
        }
        const [bx, by] = blick(b.x, BODEN - 145);
        auge(-38, -146, 19, 25, bx, by); auge(38, -146, 19, 25, bx, by);
        if (b.phase === 2) { braue(-38, -178, 36, 7); braue(38, -178, 36, -7); }
        else { braue(-38, -180, 30, -3, 4); braue(38, -180, 30, 3, 4); }
        oval(-66, -118, 12, 7, 'rgba(255,120,150,0.6)', 0); oval(66, -118, 12, 7, 'rgba(255,120,150,0.6)', 0);
        if (b.mund > 0) { oval(0, -112, 26, 8 + 16 * Math.min(1, b.mund * 3), '#5a1020', 4); oval(0, -104, 12, 5, '#e0533f', 0); }
        else { ctx.beginPath(); ctx.arc(0, -125, 22, 0.25, Math.PI - 0.25); ctx.lineWidth = 5; ctx.strokeStyle = TINTE; ctx.stroke(); }
        ctx.restore();
      } else {
        const s = b.s;
        ctx.save(); ctx.translate(b.x, b.sy);
        oval(0, BODEN - b.sy, 70, 9, 'rgba(0,0,0,0.25)', 0);
        ctx.scale(sp && sp.x < b.x ? -1 : 1, 1);
        ctx.scale(1 + s.quetsch * 0.2, 1 - s.quetsch * 0.2);
        const lauf = s.modus === 'hop' ? -8 : 0;
        schlauch(-30, -14, -38, lauf, 6, 8, '#2a1a10'); schuh(-38, lauf, -1, '#8a2a2a');
        schlauch(30, -14, 38, lauf, -6, 8, '#2a1a10'); schuh(38, lauf, 1, '#8a2a2a');
        ctx.beginPath(); ctx.moveTo(-75, -12); ctx.lineTo(75, -12); ctx.lineTo(75, -125); ctx.lineTo(-75, -52); ctx.closePath();
        fuell('#e2a95f', 4);
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#fff4e2'; ctx.fillRect(-75, -46, 150, 9); ctx.fillRect(-75, -82, 150, 9);
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(-80, -52); ctx.lineTo(80, -128); ctx.lineCap = 'round';
        ctx.strokeStyle = TINTE; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = '#f39bb5'; ctx.lineWidth = 13; ctx.stroke();
        ctx.save(); ctx.translate(45, -116); ctx.rotate(-0.45);
        rr(-6, -34, 12, 34, 3); fuell('#fff4e2', 3); flamme(0, -36, 0.7); ctx.restore();
        auge(8, -60, 11, 14, 0.8, 0.2); auge(40, -66, 11, 14, 0.8, 0.2);
        braue(8, -78, 22, 6); braue(40, -84, 22, 6);
        rr(10, -40, 40, 12, 4); fuell('#fff', 3);
        ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(18 + i * 9, -40); ctx.lineTo(18 + i * 9, -28); } ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
    },
  },
  // ---------------------------------------------------------------- 🐻
  {
    id: 'baron', name: 'Baron Brummbär', untertitel: 'Der Ballon-Bär mit Monokel', bg: 'himmel', hp: 750, par: 95,
    vorschau: { x: 740, y: 270, s: 0.48 },
    init(b) {
      b.x = 740; b.y = 170; b.ball = null; b.tiefe = 0;
      if (kampf && kampf.b === b) kampf.plattformen = [
        { x: 120, y: 330, w: 130, vx: -45 }, { x: 460, y: 265, w: 130, vx: -45 }, { x: 800, y: 340, w: 130, vx: -45 },
      ];
    },
    kreise(b) {
      if (b.ball) return [{ x: b.ball.x, y: b.ball.y, r: 55 }];
      return [{ x: b.x, y: b.y, r: 90 }, { x: b.x, y: b.y + 125, r: 52 }];
    },
    phaseWechsel(b, p) {
      if (p === 3) {
        // PENG! Der Ballon platzt
        for (let i = 0; i < 26; i++) partikel(b.x + rnd(-80, 80), b.y + rnd(-80, 80), rnd(-500, 500), rnd(-500, 200), 'fetzen', i % 2 ? '#c8382c' : '#f3e3c3', rnd(8, 16));
        b.ball = { x: b.x, y: b.y + 115, vx: -400 / Math.sqrt(kampf.tempo), vy: -300, rot: 0 };
        kampf.shake = 16; SFX.bumm();
        kampf.banner = { text: 'PENG!', t: 0, dauer: 1.2 };
      }
    },
    upd(b, dt) {
      const P = b.phase;
      if (P < 3) {
        b.tiefe += ((P === 2 ? 60 : 0) - b.tiefe) * dt * 2;
        b.y = 170 + b.tiefe + Math.sin(b.t * 1.5) * 25; b.x = 740 + Math.sin(b.t * 0.7) * 40;
        if (P === 1) {
          alle(b, 'honig', 2.0, () => {
            const sx = b.x - 40, sy = b.y + 120, v = bogen(sx, sy, sp.x + rnd(-20, 20), BODEN, 1.0, 1200);
            geschoss({ art: 'honig', x: sx, y: sy, vx: v.vx, vy: v.vy, g: 1200, r: 14, vr: -5, boden: honigPlatsch });
            SFX.wurf();
          });
          alle(b, 'biene', 4.5, () => {
            for (let i = 0; i < 2; i++) geschoss({ art: 'biene', x: b.x - 50, y: b.y + 90 + i * 30, vx: -150, vy: rnd(-80, 80), r: 13, hp: 3, life: 8, pink: i === 1, upd: bieneFlug });
          }, 2.5);
        } else {
          alle(b, 'noten', 1.6, () => {
            for (let i = 0; i < 4; i++) spaeter(i * 0.18, () =>
              geschoss({ art: 'note', x: b.x - 90, y: b.y + 112, vx: -300, r: 12, basisY: b.y + 112 + rnd(-30, 60), pink: i === 3 && pinkMal(2), upd: notenFlug }));
            b.mund = 0.7;
          });
          alle(b, 'eicheln', 2.9, () => {
            const sx = b.x - 40, sy = b.y + 100, a = Math.atan2(sp.y - 35 - sy, sp.x - sx);
            for (let i = -2; i <= 2; i++) geschoss({ art: 'eichel', x: sx, y: sy, vx: Math.cos(a + i * 0.22) * 320, vy: Math.sin(a + i * 0.22) * 320, r: 10, vr: 8 });
            SFX.wurf();
          }, 1.6);
        }
      } else {
        const k = b.ball;
        k.vy += 1800 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vx * dt / 55;
        if (k.y >= BODEN - 55) { k.y = BODEN - 55; if (k.vy > 300) { kampf.shake = 6; } k.vy = 0; }
        if ((k.x < 70 && k.vx < 0) || (k.x > 890 && k.vx > 0)) {
          k.vx = -k.vx; k.vy = -620; kampf.shake = 10; SFX.bumm();
          for (let i = 0; i < 2; i++) {
            const v = bogen(k.x, k.y - 40, rnd(200, 760), BODEN, 1.2, 1200);
            geschoss({ art: 'honig', x: k.x, y: k.y - 40, vx: v.vx, vy: v.vy, g: 1200, r: 14, vr: 5, boden: honigPlatsch });
          }
        }
        alle(b, 'biene3', 5, () => geschoss({ art: 'biene', x: W + 20, y: rnd(150, 300), vx: -150, vy: 0, r: 13, hp: 3, life: 8, pink: true, upd: bieneFlug }));
      }
    },
    draw(b) {
      if (b.ball) {
        const k = b.ball;
        oval(k.x, BODEN - 2, 50, 8, 'rgba(0,0,0,0.25)', 0);
        ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.rot);
        kreis(-34, -40, 13, '#8a5a32', 4); kreis(34, -40, 13, '#8a5a32', 4);
        kreis(0, 0, 55, '#8a5a32', 5);
        oval(0, 14, 24, 16, '#d9b48a', 3); oval(0, 6, 9, 6, TINTE, 0);
        auge(-18, -12, 9, 12, 0, 0); auge(18, -12, 9, 12, 0, 0);
        braue(-18, -28, 18, 5); braue(18, -28, 18, -5);
        ctx.restore();
        return;
      }
      const x = b.x, y = b.y;
      // Seile
      ctx.strokeStyle = TINTE; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(x - 55, y + 88); ctx.lineTo(x - 44, y + 128); ctx.moveTo(x + 55, y + 88); ctx.lineTo(x + 44, y + 128); ctx.stroke();
      // Ballon mit Streifen
      for (let i = 5; i >= 0; i--) { ctx.fillStyle = i % 2 ? '#c8382c' : '#f3e3c3'; ctx.beginPath(); ctx.ellipse(x, y, i * 19 + 1, 105, 0, 0, Math.PI * 2); ctx.fill(); }
      oval(x, y, 95, 105, null, 5);
      oval(x - 45, y - 50, 14, 24, 'rgba(255,255,255,0.4)', 0, 0.4);
      // Arme
      const wink = Math.sin(b.t * 4) * 10;
      schlauch(x - 40, y + 140, x - 82, y + 120 + wink, 8, 9, '#8a5a32'); handschuh(x - 82, y + 120 + wink, 10);
      schlauch(x + 40, y + 140, x + 80, y + 115 - wink, -8, 9, '#8a5a32'); handschuh(x + 80, y + 115 - wink, 10);
      // Bär
      kreis(x - 27, y + 85, 11, '#8a5a32', 4); kreis(x + 27, y + 85, 11, '#8a5a32', 4);
      kreis(x, y + 112, 36, '#8a5a32', 4);
      const [bx, by] = blick(x, y + 100);
      auge(x - 14, y + 102, 8, 10, bx, by); auge(x + 12, y + 102, 8, 10, bx, by);
      kreis(x + 12, y + 102, 12, null, 3); ctx.strokeStyle = '#d4a530'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 12, y + 102, 12, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 22, y + 108); ctx.quadraticCurveTo(x + 30, y + 125, x + 26, y + 135); ctx.stroke();
      if (b.phase === 2) { braue(x - 14, y + 88, 14, 4, 4); braue(x + 12, y + 88, 14, -4, 4); }
      oval(x - 2, y + 124, 17, 11, '#d9b48a', 3); oval(x - 2, y + 118, 7, 5, TINTE, 0);
      // Schnurrbart
      ctx.beginPath(); ctx.moveTo(x - 2, y + 126); ctx.quadraticCurveTo(x - 18, y + 136, x - 28, y + 122);
      ctx.moveTo(x - 2, y + 126); ctx.quadraticCurveTo(x + 14, y + 136, x + 24, y + 122);
      ctx.lineWidth = 5; ctx.strokeStyle = TINTE; ctx.stroke();
      // Zylinder
      rr(x - 20, y + 50, 40, 30, 3); fuell('#2b2320', 4); ctx.fillStyle = '#c8382c'; ctx.fillRect(x - 18, y + 70, 36, 6);
      oval(x, y + 80, 32, 6, '#2b2320', 4);
      // Trompete in Phase 2
      if (b.phase === 2) {
        ctx.beginPath(); ctx.moveTo(x - 14, y + 128); ctx.lineTo(x - 70, y + 116); ctx.lineTo(x - 70, y + 108); ctx.lineTo(x - 14, y + 120); ctx.closePath(); fuell('#e0b23c', 3);
        oval(x - 78, y + 112, 9 + b.mund * 6, 18 + b.mund * 6, '#e0b23c', 3);
      }
      // Korb
      rr(x - 50, y + 128, 100, 48, 8); fuell('#a8743c', 4);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
      for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - 50 + i * 16.6, y + 130); ctx.lineTo(x - 50 + i * 16.6, y + 174); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(x - 48, y + 150); ctx.lineTo(x + 48, y + 150); ctx.stroke();
    },
  },
  // ---------------------------------------------------------------- ⏰
  {
    id: 'wecker', name: 'Der Wecker-König', untertitel: 'Herrscher über Tick und Tack', bg: 'turm', hp: 850, par: 105,
    vorschau: { x: 770, y: 330, s: 0.5 },
    init(b) { b.x = 770; b.y = 300; b.klingel = 0; b.pt = 0; b.pendAn = 0; },
    kreise(b) { return [{ x: b.x, y: b.y, r: 112 }, { x: b.x, y: BODEN - 30, r: 45 }]; },
    phaseWechsel(b, p) {
      if (p === 3) {
        b.pt = -Math.PI / 2 / 1.6;     // Pendel startet ganz links
        b.pendAn = 0;
        kampf.banner = { text: 'DUCKEN!', t: 0, dauer: 1.6 };
        SFX.glocke();
      }
    },
    upd(b, dt) {
      const P = b.phase;
      b.klingel = Math.max(0, b.klingel - dt);
      b.y = 300 + Math.sin(b.t * 2) * 8;
      const ring = (n, speed, pinkJa) => {
        const off = b.t * 1.7, pinkI = pinkJa ? Math.floor(rnd(0, n)) : -1;
        for (let i = 0; i < n; i++) {
          const a = off + i / n * Math.PI * 2;
          geschoss({ art: 'zahnrad', x: b.x + Math.cos(a) * 60, y: b.y + Math.sin(a) * 60, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 13, vr: 5, pink: i === pinkI });
        }
        SFX.wurf();
      };
      if (P === 1) {
        alle(b, 'ring', 1.9, () => ring(8, 210, pinkMal(2)));
        alle(b, 'rollrad', 4.2, () => geschoss({ art: 'rollrad', x: b.x - 80, y: BODEN - 28, vx: -320, r: 28, vr: -11 }), 3);
      } else if (P === 2) {
        alle(b, 'glocke', 2.8, () => {
          b.klingel = 0.6; SFX.glocke(); kampf.shake = 6;
          geschoss({ art: 'welle', x: b.x - 70, y: BODEN, vx: -460, rw: 34, rh: 56 });
        });
        alle(b, 'kuckuck', 2.1, () => {
          const sx = rnd(300, 900), sy = -30, a = Math.atan2(sp.y - 35 - sy, sp.x - sx);
          geschoss({ art: 'kuckuck', x: sx, y: sy, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, r: 15, pink: pinkMal(3) });
        }, 1.2);
        alle(b, 'ring2', 3.6, () => ring(6, 190, false), 2.5);
      } else {
        // Das Riesen-Pendel schwingt durch den Raum
        b.pendAn = Math.min(1, b.pendAn + dt * 0.7);
        b.pt += dt / kampf.tempo;
        if (b.pendAn >= 1) { const p = pendelPos(b); trifftSpieler(p.x, p.y, 42); }
        alle(b, 'ring3', 2.6, () => ring(7, 200, pinkMal(2)));
      }
    },
    draw(b) {
      const x = b.x, y = b.y;
      if (b.phase === 3) zeichnePendel(b);
      // Beine
      schlauch(x - 45, y + 95, x - 62, BODEN - 4, 12, 11, '#2a1a10'); schuh(x - 62, BODEN, -1, '#7a1f1a');
      schlauch(x + 45, y + 95, x + 62, BODEN - 4, -12, 11, '#2a1a10'); schuh(x + 62, BODEN, 1, '#7a1f1a');
      // Glocken + Hammer
      const kl = b.klingel > 0 ? Math.sin(b.t * 70) * 5 : 0;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.arc(x + s * 68 + kl, y - 92, 34, Math.PI, 0); ctx.closePath(); fuell('#d4a530', 4);
        kreis(x + s * 68 + kl, y - 128, 6, '#d4a530', 3);
      }
      ctx.strokeStyle = TINTE; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y - 112); ctx.lineTo(x + kl * 4, y - 140); ctx.stroke();
      kreis(x + kl * 4, y - 140, 8, '#8a5a32', 3);
      // Krone
      ctx.beginPath(); ctx.moveTo(x - 36, y - 108); ctx.lineTo(x - 40, y - 150); ctx.lineTo(x - 20, y - 128); ctx.lineTo(x, y - 160);
      ctx.lineTo(x + 20, y - 128); ctx.lineTo(x + 40, y - 150); ctx.lineTo(x + 36, y - 108); ctx.closePath(); fuell('#f2cf5b', 4);
      kreis(x, y - 140, 5, '#c8382c', 2);
      // Arme
      const wink = Math.sin(b.t * 5) * 15;
      schlauch(x - 108, y + 10, x - 160, y - 30 + wink, 15, 10, '#2a1a10'); handschuh(x - 160, y - 30 + wink, 13);
      schlauch(x + 108, y + 10, x + 150, y + 50 - wink, -15, 10, '#2a1a10'); handschuh(x + 150, y + 50 - wink, 13);
      // Gehäuse
      kreis(x, y, 115, b.phase === 3 ? '#9c2a22' : '#b8322a', 5);
      kreis(x, y, 95, '#fff3dc', 4);
      ctx.strokeStyle = TINTE; ctx.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 84, y + Math.sin(a) * 84); ctx.lineTo(x + Math.cos(a) * 92, y + Math.sin(a) * 92); ctx.stroke();
      }
      // Zeiger
      const sp2 = b.phase === 1 ? 2 : 5;
      ctx.save(); ctx.translate(x, y + 25);
      ctx.rotate(b.t * sp2); ctx.fillStyle = TINTE; ctx.fillRect(-3, -62, 6, 62);
      ctx.rotate(-b.t * sp2 + b.t * 0.3); ctx.fillRect(-4, -42, 8, 42);
      ctx.restore(); kreis(x, y + 25, 7, '#d4a530', 3);
      // Gesicht
      const [bx, by] = blick(x, y - 30);
      auge(x - 36, y - 30, 19, 25, bx, by); auge(x + 36, y - 30, 19, 25, bx, by);
      if (b.phase >= 2) { braue(x - 36, y - 62, 34, 8); braue(x + 36, y - 62, 34, -8); }
      if (b.phase === 3) {
        rr(x - 34, y + 46, 68, 22, 6); fuell('#fff', 4);
        ctx.beginPath(); for (let i = 1; i < 6; i++) { ctx.moveTo(x - 34 + i * 11.3, y + 46); ctx.lineTo(x - 34 + i * 11.3, y + 68); } ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 60, y - 70); ctx.lineTo(x + 45, y - 50); ctx.lineTo(x + 58, y - 40); ctx.lineTo(x + 40, y - 20); ctx.lineWidth = 3; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, y + 38, 26, 0.3, Math.PI - 0.3); ctx.lineWidth = 5; ctx.strokeStyle = TINTE; ctx.stroke();
      }
      // Bart
      ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x - 30, y + 45, x - 48, y + 25);
      ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x + 30, y + 45, x + 48, y + 25); ctx.lineWidth = 7; ctx.strokeStyle = '#5b3b25'; ctx.stroke();
    },
  },
];

// Pendel: sehr langes Seil von hoch oben → fast flacher Bogen dicht über dem Boden
const PENDEL = { px: 480, py: -2000, L: 2380, A: 0.19 };
function pendelPos(b) {
  const a = PENDEL.A * Math.sin(b.pt * 1.6);
  return { x: PENDEL.px + PENDEL.L * Math.sin(a), y: PENDEL.py + PENDEL.L * Math.cos(a) };
}
function zeichnePendel(b) {
  const p = pendelPos(b);
  ctx.save(); ctx.globalAlpha = b.pendAn < 1 ? 0.35 + Math.sin(zeit * 20) * 0.2 : 1;
  const a = Math.atan2(p.x - PENDEL.px, p.y - PENDEL.py);
  const topX = p.x - Math.sin(a) * (p.y + 40);
  ctx.beginPath(); ctx.moveTo(topX, -40); ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = TINTE; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 8; ctx.stroke();
  kreis(p.x, p.y, 46, '#d4a530', 5); kreis(p.x, p.y, 30, '#f2cf5b', 3);
  auge(p.x - 10, p.y - 4, 6, 8, Math.sign(Math.cos(b.pt * 1.6)), 0); auge(p.x + 10, p.y - 4, 6, 8, Math.sign(Math.cos(b.pt * 1.6)), 0);
  ctx.restore();
}

// Rückrufe für Geschosse
function krach(pr) { pr.weg = true; for (let i = 0; i < 6; i++) partikel(pr.x, BODEN - 5, rnd(-150, 150), rnd(-250, -80), 'funke', '#f28a1d', rnd(3, 6)); }
function weg(pr) { pr.weg = true; for (let i = 0; i < 3; i++) partikel(pr.x, BODEN - 4, rnd(-80, 80), rnd(-150, -50), 'krume', pr.farbe || '#fff', 3); }
function honigPlatsch(pr) {
  pr.weg = true; SFX.treffer();
  geschoss({ art: 'pfuetze', x: pr.x, y: BODEN, rw: 76, rh: 12, life: 2.2 });
  for (let i = 0; i < 6; i++) partikel(pr.x, BODEN - 8, rnd(-160, 160), rnd(-260, -80), 'krume', '#f2a81d', rnd(4, 7));
}
function bieneFlug(pr, dt) {
  const dx = sp.x - pr.x, dy = (sp.y - 35) - pr.y, l = Math.hypot(dx, dy) || 1, v = 165 / Math.sqrt(kampf.tempo);
  pr.vx += (dx / l * v - pr.vx) * dt * 1.2; pr.vy += (dy / l * v - pr.vy) * dt * 1.2;
}
function notenFlug(pr) { pr.vy = 0; pr.y = pr.basisY + Math.sin(pr.t * 5) * 40; }

// =====================================================================
//  PARTIKEL (Funken, Krümel, Sterne ...)
// =====================================================================
function partikel(x, y, vx, vy, art, farbe, gr, life = 0.7) {
  if (!kampf) return;
  kampf.partikel.push({ x, y, vx, vy, art, farbe, gr, t: 0, life: life * rnd(0.7, 1.2), rot: rnd(0, 6) });
}
function zeichnePartikel(p) {
  const a = 1 - p.t / p.life;
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 5);
  if (p.art === 'funke' || p.art === 'stern') {
    const r = p.gr * (p.art === 'stern' ? 1 : a + 0.3);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const rr2 = i % 2 ? r * 0.4 : r; ctx.lineTo(Math.cos(i / 8 * Math.PI * 2) * rr2, Math.sin(i / 8 * Math.PI * 2) * rr2); }
    ctx.closePath(); fuell(p.farbe, p.art === 'stern' ? 2 : 0);
  } else if (p.art === 'rauch') {
    oval(0, 0, p.gr * (1.5 - a), p.gr * (1.5 - a), p.farbe, 0);
  } else if (p.art === 'fetzen') {
    ctx.fillStyle = p.farbe; ctx.fillRect(-p.gr / 2, -p.gr / 3, p.gr, p.gr / 1.5); ctx.strokeStyle = TINTE; ctx.lineWidth = 2; ctx.strokeRect(-p.gr / 2, -p.gr / 3, p.gr, p.gr / 1.5);
  } else {
    kreis(0, 0, p.gr, p.farbe, 2);
  }
  ctx.restore();
}

// =====================================================================
//  KAMPF
// =====================================================================
let kampf = null, modus = 'titel', zeit = 0;
let auswahl = 0, einfach = false;
let noten = {};
try { noten = JSON.parse(localStorage.getItem('funki_noten') || '{}') || {}; } catch (e) { noten = {}; }
const NOTEN_RANG = ['D', 'C', 'B', 'A', 'A+'];

function starteKampf(i) {
  const def = BOSSE[i];
  neuerSpieler();
  if (einfach) sp.hp = 5;
  kampf = {
    i, def, b: { t: 0, cd: {}, phase: 1, flash: 0, hp: 0, max: 0, mund: 0, dt: 0 },
    proj: [], kugeln: [], partikel: [], plattformen: [], ereignisse: [],
    zeit: 0, stats: { parry: 0, ex: 0, mega: 0 }, hitstop: 0, shake: 0,
    banner: null, modus: 'intro', introT: 0, tempo: einfach ? 1.35 : 1, bg: baueHintergrund(def.bg), startHp: sp.hp,
  };
  const b = kampf.b;
  b.max = b.hp = Math.round(def.hp * (einfach ? 0.65 : 1));
  def.init(b);
  modus = 'kampf';
  musikStopp(); musikStart(i);
}

function bossTreffer(d, x, y) {
  const k = kampf, b = k.b;
  if (b.hp <= 0 || k.modus !== 'los') return;
  b.hp -= d; b.flash = 0.06;
  if (sp.megaT <= 0) sp.meter = Math.min(5, sp.meter + d * 0.011);
  if (x !== undefined) for (let i = 0; i < 3; i++) partikel(x, y, rnd(-200, 200), rnd(-200, 200), 'funke', '#ffd36b', rnd(4, 7), 0.25);
  if (b.hp <= 0) { b.hp = 0; ko(); return; }
  const np = b.hp > b.max * 2 / 3 ? 1 : b.hp > b.max / 3 ? 2 : 3;
  if (np !== b.phase) {
    b.phase = np; b.cd = {}; k.shake = 12;
    if (k.def.phaseWechsel) k.def.phaseWechsel(b, np);
  }
}
function ko() {
  const k = kampf;
  k.modus = 'ko'; k.koT = 0; k.proj = [];
  k.banner = { text: 'K.O.!', t: 0, dauer: 2.6, gross: true };
  musikStopp(); SFX.ko(); k.shake = 20; k.hitstop = 0.25;
}
function schaden() {
  const k = kampf;
  if (sp.inv > 0 || sp.megaT > 0 || k.modus !== 'los') return;
  sp.hp--; sp.inv = 1.7; sp.vy = -420; sp.onGround = false; sp.dashT = 0;
  k.shake = 14; k.hitstop = 0.08; SFX.au();
  for (let i = 0; i < 8; i++) partikel(sp.x, sp.y - 40, rnd(-250, 250), rnd(-250, 150), 'stern', '#fff3dc', rnd(5, 9));
  if (sp.hp <= 0) {
    k.modus = 'tot'; k.totT = 0; musikStopp(); SFX.tot();
    for (let i = 0; i < 14; i++) partikel(sp.x, sp.y - 60, rnd(-60, 60), rnd(-200, -60), 'rauch', 'rgba(80,70,60,0.6)', rnd(10, 18), 1.4);
  }
}
function parry(pr) {
  const k = kampf;
  pr.weg = true;
  sp.vy = -760; sp.parryT = 0; sp.parryBereit = true; sp.dashAir = true;
  sp.meter = Math.min(5, sp.meter + 1);
  k.stats.parry++; k.hitstop = 0.12; SFX.pink();
  for (let i = 0; i < 10; i++) partikel(pr.x, pr.y, rnd(-300, 300), rnd(-300, 300), 'stern', '#ff6fb0', rnd(5, 10));
}

function spielerUpdate(dt, steuern) {
  const p = sp;
  const L = steuern && gedr('links'), R = steuern && gedr('rechts'), U = steuern && gedr('hoch'), D = steuern && gedr('runter');
  const lock = steuern && gedr('fest');
  const h = (R ? 1 : 0) - (L ? 1 : 0), v = (D ? 1 : 0) - (U ? 1 : 0);
  p.inv -= dt; p.dashCd -= dt; p.parryT -= dt; p.schussCd -= dt; p.exCd -= dt;

  // MEGA-FLAMME (großer Super-Angriff)
  if (p.megaT > 0) {
    p.megaT -= dt; p.vx = 0; p.vy = 0;
    p.megaTick -= dt;
    const hy = p.y - 42, x0 = p.x + p.facing * 20;
    const strahl = { x: p.facing > 0 ? x0 : 0, y: hy - 38, w: p.facing > 0 ? W - x0 : x0, h: 76 };
    if (p.megaTick <= 0) {
      p.megaTick = 0.06;
      for (const c of kampf.def.kreise(kampf.b)) if (kreisRechteck(c.x, c.y, c.r, strahl)) { bossTreffer(3.2, c.x - p.facing * c.r * 0.6, hy + rnd(-30, 30)); break; }
    }
    for (const pr of kampf.proj) if (!pr.rw && kreisRechteck(pr.x, pr.y, pr.r, strahl)) { pr.weg = true; partikel(pr.x, pr.y, 0, -100, 'rauch', 'rgba(255,200,120,0.6)', 12); }
    kampf.shake = Math.max(kampf.shake, 4);
    return;
  }

  if (h) p.facing = h;
  if (p.dashT > 0) {
    p.dashT -= dt; p.vx = p.facing * 820; p.vy = 0;
    if (Math.random() < 0.6) partikel(p.x - p.facing * 20, p.y - rnd(10, 50), -p.facing * 100, 0, 'rauch', 'rgba(255,240,210,0.6)', 8, 0.35);
    if (p.dashT <= 0) p.vx = 0;
  } else {
    p.duck = p.onGround && D && !lock;
    if (steuern && neuG('dash') && p.dashCd <= 0 && p.dashAir) {
      p.dashT = 0.2; p.dashCd = 0.35; if (!p.onGround) p.dashAir = false; p.duck = false; SFX.dash();
    }
    p.vx = (lock || p.duck) ? 0 : h * 330;
    if (steuern && neuG('sprung')) {
      if (p.onGround) { p.vy = -830; p.onGround = false; p.sprungGehalten = true; SFX.sprung(); }
      else if (p.parryBereit) { p.parryT = 0.22; p.parryBereit = false; }
    }
    if (!gedr('sprung') && p.vy < -300 && p.sprungGehalten) { p.vy *= 0.5; p.sprungGehalten = false; }
    if (p.dashT <= 0) { p.vy += 2300 * dt; if (p.vy > 1100) p.vy = 1100; }
  }
  // Auf Wolken mitfahren
  if (p.onGround && p.pl) p.x += p.pl.vx * dt;
  const altY = p.y;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.x = clamp(p.x, 20, W - 20);
  p.onGround = false; p.pl = null;
  if (p.y >= BODEN) { p.y = BODEN; p.vy = 0; p.onGround = true; }
  else if (p.vy >= 0) {
    for (const pl of kampf.plattformen) {
      if (altY <= pl.y + 2 && p.y >= pl.y && p.x > pl.x - 6 && p.x < pl.x + pl.w + 6) { p.y = pl.y; p.vy = 0; p.onGround = true; p.pl = pl; break; }
    }
  }
  if (p.onGround) { p.dashAir = true; p.parryBereit = true; p.sprungGehalten = false; }
  if (p.onGround && Math.abs(p.vx) > 10) p.lauf += dt * 16;

  // Zielen
  let ax = p.facing, ay = 0;
  if (!p.duck) {
    if (v === -1) { ay = -1; ax = h; }
    else if (v === 1 && (!p.onGround || lock)) { ay = 1; ax = h; }
    else if (lock && h) ax = h;
  }
  p.ax = ax; p.ay = ay;

  // Schießen
  if (steuern && kampf.modus === 'los' && p.dashT <= 0) {
    if (gedr('schuss') && p.schussCd <= 0) {
      p.schussCd = 0.1; p.flip = 1 - p.flip;
      const hp = handPos(), l = Math.hypot(ax, ay) || 1;
      const nx = ax / l, ny = ay / l, seit = p.flip ? 5 : -5;
      kampf.kugeln.push({ x: hp.x - ny * seit, y: hp.y + nx * seit, vx: nx * 1000, vy: ny * 1000, r: 8, dmg: 1, art: 'funke', t: 0 });
      partikel(hp.x, hp.y, 0, 0, 'funke', '#ffe066', 9, 0.08);
      SFX.schuss();
    }
    if (neuG('superK') && p.exCd <= 0) {
      if (p.meter >= 5) {
        p.meter = 0; p.megaT = 1.3; p.megaTick = 0; p.inv = Math.max(p.inv, 1.5); kampf.stats.mega++;
        p.ax = p.facing; p.ay = 0;
        SFX.mega(); kampf.banner = { text: 'MEGA-FLAMME!', t: 0, dauer: 1.1 };
      } else if (p.meter >= 1) {
        p.meter -= 1; p.exCd = 0.4; kampf.stats.ex++;
        const hp = handPos(), l = Math.hypot(ax, ay) || 1;
        kampf.kugeln.push({ x: hp.x, y: hp.y, vx: ax / l * 720, vy: ay / l * 720, r: 22, dmg: 22, art: 'ex', t: 0 });
        p.vx = 0; SFX.ex(); kampf.shake = 6;
      }
    }
  }
}

function kampfUpdate(dt) {
  const k = kampf, b = k.b;
  if (k.modus === 'pause') {
    if (neuG('pause') || neu['Enter']) k.modus = 'los';
    if (neu['KeyQ']) { modus = 'karte'; musikStart(3); }
    return;
  }
  if (k.modus === 'tot') {
    k.totT += dt;
    for (const p of k.partikel) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    k.partikel = k.partikel.filter(p => p.t < p.life);
    if (k.totT > 1.2) {
      if (neu['Enter'] || neu['Space'] || neu['GP_A']) starteKampf(k.i);
      else if (neuG('zurueck') || neu['KeyQ']) { modus = 'karte'; musikStart(3); }
    }
    return;
  }
  if (k.modus === 'los' && neuG('pause')) { k.modus = 'pause'; return; }
  if (k.banner) { k.banner.t += dt; if (k.banner.t > k.banner.dauer) k.banner = null; }
  k.shake = Math.max(0, k.shake - dt * 30);
  if (k.hitstop > 0) { k.hitstop -= dt; return; }

  let sdt = dt;
  if (k.modus === 'intro') {
    k.introT += dt;
    if (k.introT > 2.4) k.modus = 'los';
  } else if (k.modus === 'ko') {
    k.koT += dt;
    sdt = k.koT < 1.5 ? dt * 0.3 : dt;
    if (Math.random() < 0.25) {
      const c = k.def.kreise(b)[0];
      for (let i = 0; i < 6; i++) partikel(c.x + rnd(-c.r, c.r) * 0.7, c.y + rnd(-c.r, c.r) * 0.7, rnd(-300, 300), rnd(-300, 300), 'funke', ['#ffe066', '#f28a1d', '#fff'][i % 3], rnd(8, 16));
      SFX.treffer();
    }
    if (k.koT > 4) zeigeErgebnis();
  }

  b.t += sdt; b.dt = sdt; b.flash -= sdt; b.mund = Math.max(0, b.mund - sdt);
  if (k.modus === 'los') {
    k.zeit += dt;
    for (const e of k.ereignisse) { e.t -= sdt; if (e.t <= 0 && !e.fertig) { e.fertig = true; e.fn(); } }
    k.ereignisse = k.ereignisse.filter(e => !e.fertig);
    k.def.upd(b, sdt);
  }
  for (const pl of k.plattformen) { pl.x += pl.vx * sdt; if (pl.x + pl.w < -20) pl.x = W + 20; }
  spielerUpdate(sdt, k.modus === 'los' || k.modus === 'intro');

  // Funki-Schüsse
  const kreise = k.modus === 'los' ? k.def.kreise(b) : [];
  for (const s of k.kugeln) {
    s.t += sdt; s.x += s.vx * sdt; s.y += s.vy * sdt;
    if (s.art === 'ex' && Math.random() < 0.5) partikel(s.x, s.y, -s.vx * 0.1, -s.vy * 0.1, 'rauch', 'rgba(255,150,60,0.5)', 12, 0.3);
    for (const c of kreise) {
      if ((s.x - c.x) ** 2 + (s.y - c.y) ** 2 < (c.r + s.r) ** 2) {
        s.weg = true; bossTreffer(s.dmg, s.x, s.y);
        if (s.art === 'ex') { k.shake = 8; for (let i = 0; i < 12; i++) partikel(s.x, s.y, rnd(-350, 350), rnd(-350, 350), 'funke', '#f28a1d', rnd(8, 14)); }
        break;
      }
    }
    if (!s.weg) for (const pr of k.proj) {
      if (pr.hp && (s.x - pr.x) ** 2 + (s.y - pr.y) ** 2 < (pr.r + s.r) ** 2) {
        s.weg = true; pr.hp -= s.dmg;
        if (pr.hp <= 0) { pr.weg = true; for (let i = 0; i < 6; i++) partikel(pr.x, pr.y, rnd(-200, 200), rnd(-200, 200), 'stern', '#f2c230', 6); }
        break;
      }
    }
    if (s.x < -50 || s.x > W + 50 || s.y < -50 || s.y > H + 50) s.weg = true;
  }
  k.kugeln = k.kugeln.filter(s => !s.weg);

  // Gegner-Geschosse
  const hb = spielerBox(), hbGross = { x: hb.x - 16, y: hb.y - 16, w: hb.w + 32, h: hb.h + 32 };
  for (const pr of k.proj) {
    pr.t += sdt;
    if (pr.upd) pr.upd(pr, sdt);
    pr.vy += pr.g * sdt; pr.x += pr.vx * sdt; pr.y += pr.vy * sdt; pr.rot += pr.vr * sdt;
    if (pr.boden && !pr.rw && pr.y + pr.r >= BODEN) pr.boden(pr);
    if (pr.t > pr.life || pr.x < -250 || pr.x > W + 250 || pr.y > H + 100 || pr.y < -500) pr.weg = true;
    if (pr.weg || k.modus !== 'los') continue;
    if (pr.pink && sp.parryT > 0 && kreisRechteck(pr.x, pr.y, pr.r, hbGross)) { parry(pr); continue; }
    const trifft = pr.rw
      ? rechteckRechteck({ x: pr.x - pr.rw / 2 + 4, y: pr.y - pr.rh + 4, w: pr.rw - 8, h: pr.rh - 4 }, hb)
      : kreisRechteck(pr.x, pr.y, pr.r * 0.85, hb);
    if (trifft) schaden();
  }
  k.proj = k.proj.filter(p => !p.weg);

  // Körper vom Boss berühren tut weh
  for (const c of kreise) if (kreisRechteck(c.x, c.y, c.r * 0.82, hb)) schaden();

  // Partikel
  for (const p of k.partikel) {
    p.t += sdt; p.x += p.vx * sdt; p.y += p.vy * sdt;
    if (p.art === 'krume' || p.art === 'fetzen' || p.art === 'stern') p.vy += 900 * sdt;
  }
  k.partikel = k.partikel.filter(p => p.t < p.life);
  if (k.partikel.length > 400) k.partikel.splice(0, k.partikel.length - 400);
}

// =====================================================================
//  ERGEBNIS + NOTE
// =====================================================================
let ergebnis = null;
function zeigeErgebnis() {
  const k = kampf, st = k.stats;
  const zeitP = clamp(Math.round(20 - Math.max(0, k.zeit - k.def.par) / 3), 0, 20);
  const hpP = Math.min(sp.hp, 3) * 10;
  const pinkP = Math.min(st.parry, 3) * 10;
  const superP = Math.min(st.ex + st.mega * 3, 3) * 7;
  const summe = zeitP + hpP + pinkP + superP;
  const note = summe >= 90 ? 'A+' : summe >= 76 ? 'A' : summe >= 58 ? 'B' : summe >= 40 ? 'C' : 'D';
  const alt = noten[k.def.id];
  if (!alt || NOTEN_RANG.indexOf(note) > NOTEN_RANG.indexOf(alt)) {
    noten[k.def.id] = note;
    try { localStorage.setItem('funki_noten', JSON.stringify(noten)); } catch (e) { /* egal */ }
  }
  ergebnis = { t: 0, note, summe, zeit: k.zeit, hp: sp.hp, parry: st.parry, karten: st.ex + st.mega * 5, def: k.def, einfach, neuerRekord: !alt || note !== alt && noten[k.def.id] === note };
  modus = 'ergebnis'; musikStart(3);
}
function ergebnisUpdate(dt) {
  const vorher = ergebnis.t;
  ergebnis.t += dt;
  if (vorher < 3 && ergebnis.t >= 3) SFX.stempel();
  else for (let i = 1; i <= 4; i++) if (vorher < i * 0.5 && ergebnis.t >= i * 0.5) SFX.klick();
  if (ergebnis.t > 3.4 && (neuG('ok') || neuG('zurueck'))) {
    modus = 'karte';
    // nächsten unbesiegten Boss auswählen
    const frei = BOSSE.findIndex(bb => !noten[bb.id]);
    if (frei >= 0) auswahl = frei;
  }
}

// =====================================================================
//  TITEL & KARTE
// =====================================================================
function titelUpdate() {
  if (neuG('ok')) { modus = 'karte'; SFX.klick(); }
  musikStart(3);
}
function karteUpdate() {
  if (neuG('links')) { auswahl = (auswahl + 2) % 3; SFX.klick(); }
  if (neuG('rechts')) { auswahl = (auswahl + 1) % 3; SFX.klick(); }
  if (neuG('hoch') || neuG('runter') || neu['KeyE']) { einfach = !einfach; SFX.klick(); }
  if (neuG('ok')) { SFX.klick(); starteKampf(auswahl); }
  else if (neuG('zurueck')) modus = 'titel';
}

// =====================================================================
//  ZEICHNEN
// =====================================================================
function zeichneKampf() {
  const k = kampf, b = k.b;
  ctx.save();
  if (k.shake > 0) ctx.translate(rnd(-k.shake, k.shake) * 0.5, rnd(-k.shake, k.shake) * 0.5);
  ctx.drawImage(k.bg, 0, 0);
  hintergrundLebendig(k.def.bg);
  for (const pl of k.plattformen) wolke(pl.x + pl.w / 2, pl.y + 18, 1.05);
  // Boss (blitzt hell auf, wenn getroffen)
  ctx.save();
  if (b.flash > 0) ctx.filter = 'brightness(1.7)';
  if (k.modus === 'ko') ctx.translate(rnd(-4, 4), rnd(-4, 4));
  k.def.draw(b);
  ctx.restore();
  for (const pr of k.proj) zeichneGeschoss(pr);
  if (k.modus !== 'tot' || k.totT < 0.15) zeichneFunki(sp);
  else {
    // Funki ist ausgebrannt: kleines Geisterchen schwebt hoch
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k.totT / 3);
    const gy = sp.y - 60 - k.totT * 60;
    oval(sp.x, gy, 18, 22, '#fffaf0', 3); auge(sp.x - 6, gy - 4, 4, 6, 0, -1); auge(sp.x + 6, gy - 4, 4, 6, 0, -1);
    ctx.restore();
  }
  // Mega-Flamme
  if (sp.megaT > 0) {
    const hy = sp.y - 42, x0 = sp.x + sp.facing * 24, x1 = sp.facing > 0 ? W + 20 : -20;
    ctx.save(); ctx.beginPath();
    ctx.moveTo(x0, hy);
    for (let x = x0; sp.facing > 0 ? x < x1 : x > x1; x += sp.facing * 30) ctx.lineTo(x, hy - 32 - Math.sin(x * 0.05 + zeit * 40) * 8);
    ctx.lineTo(x1, hy - 34); ctx.lineTo(x1, hy + 34);
    for (let x = x1; sp.facing > 0 ? x > x0 : x < x0; x -= sp.facing * 30) ctx.lineTo(x, hy + 32 + Math.sin(x * 0.05 + zeit * 40) * 8);
    ctx.closePath(); fuell('#f28a1d', 5);
    ctx.fillStyle = '#ffe066'; ctx.fillRect(Math.min(x0, x1), hy - 14, Math.abs(x1 - x0), 28);
    ctx.restore();
  }
  // Funki-Schüsse
  for (const s of k.kugeln) {
    if (s.art === 'ex') { kreis(s.x, s.y, s.r, '#f28a1d', 4); kreis(s.x, s.y, s.r * 0.55, '#ffe066', 0); }
    else {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#f28a1d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.02, s.y - s.vy * 0.02); ctx.stroke(); ctx.restore();
      kreis(s.x, s.y, 7, '#ffd36b', 2.5);
    }
  }
  for (const p of k.partikel) zeichnePartikel(p);
  ctx.restore();

  zeichneHUD();

  // Banner ("BÜHNE FREI!", "LOS!", "K.O.!")
  if (k.modus === 'intro') {
    const t = k.introT;
    if (t < 1.5) {
      const s = Math.min(1, t * 4);
      ctx.save(); ctx.translate(W / 2, H / 2 - 40); ctx.scale(s, s); ctx.rotate(Math.sin(zeit * 6) * 0.03);
      text(k.def.name, 0, -50, 40, '#fff1cf');
      text('BÜHNE FREI!', 0, 15, 76, '#ffd166', 'center', 10);
      ctx.restore();
    } else {
      const s = 1 + (t - 1.5) * 0.6;
      ctx.save(); ctx.globalAlpha = clamp(2.4 - t, 0, 1) * 1.5; ctx.translate(W / 2, H / 2 - 30); ctx.scale(s, s);
      text('LOS!', 0, 0, 110, '#ffd166', 'center', 12); ctx.restore();
    }
  }
  if (k.banner) {
    const bn = k.banner, s = Math.min(1, bn.t * 5) * (bn.gross ? 1.4 : 1);
    ctx.save(); ctx.globalAlpha = clamp((bn.dauer - bn.t) * 3, 0, 1);
    ctx.translate(W / 2, H / 2 - 60); ctx.scale(s, s); ctx.rotate(Math.sin(zeit * 8) * 0.04);
    text(bn.text, 0, 0, 80, bn.gross ? '#ff6b4a' : '#ffd166', 'center', 10); ctx.restore();
  }
  if (k.modus === 'pause') {
    ctx.fillStyle = 'rgba(20,12,6,0.6)'; ctx.fillRect(0, 0, W, H);
    text('PAUSE', W / 2, 200, 70);
    text('Esc / P = weiter    ·    Q = zurück zur Karte', W / 2, 290, 22, '#e9d6a8', 'center', 4);
  }
  if (k.modus === 'tot' && k.totT > 0.6) zeichneTotPanel();
}

function zeichneHUD() {
  const k = kampf, b = k.b;
  // HP-Karte
  const blink = sp.hp === 1 && Math.floor(zeit * 4) % 2 === 0;
  rr(14, H - 54, 78, 40, 6); fuell(blink ? '#e0533f' : '#fff3dc', 4);
  text('HP ' + Math.max(0, sp.hp), 53, H - 34, 24, blink ? '#fff' : '#c23b2a', 'center', 0);
  // Super-Karten
  for (let i = 0; i < 5; i++) {
    const f = clamp(sp.meter - i, 0, 1), x = 104 + i * 26, y = H - 52;
    rr(x, y, 20, 32, 3); fuell('rgba(40,25,15,0.6)', 3);
    if (f > 0) {
      const hh = 32 * f;
      rr(x, y + 32 - hh, 20, hh, 3); fuell(f >= 1 ? '#c23b2a' : '#e98a6a', 3);
      if (f >= 1) text('★', x + 10, y + 16, 14, '#ffe066', 'center', 0);
    }
  }
  if (sp.meter >= 5 && Math.floor(zeit * 3) % 2 === 0) text('MEGA bereit! (V)', 140, H - 66, 16, '#ffe066', 'center', 4);
  // Tipp beim Ballon-Bären
  if (k.def.id === 'baron' && k.zeit < 7 && k.modus === 'los') text('Tipp: ▲ + ▶ gleichzeitig = schräg nach oben schießen!', W / 2, 90, 20, '#fff1cf', 'center', 5);
  // Boss-Leiste
  text(k.def.name, W - 20, 24, 20, '#fff1cf', 'right', 5);
  rr(W - 270, 40, 250, 14, 6); fuell('rgba(40,25,15,0.6)', 3);
  if (b.hp > 0) { rr(W - 270, 40, 250 * b.hp / b.max, 14, 6); fuell('#c23b2a', 3); }
  ctx.strokeStyle = TINTE; ctx.lineWidth = 3;
  for (const f of [1 / 3, 2 / 3]) { ctx.beginPath(); ctx.moveTo(W - 270 + 250 * f, 38); ctx.lineTo(W - 270 + 250 * f, 56); ctx.stroke(); }
}

function zeichneTotPanel() {
  const k = kampf, b = k.b;
  ctx.fillStyle = 'rgba(20,12,6,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.03);
  rr(-260, -150, 520, 300, 10); fuell('#f3e3c3', 6);
  text('AUSGEBRANNT!', 0, -100, 50, '#c23b2a');
  text('So weit bist du gekommen:', 0, -40, 20, TINTE, 'center', 0);
  // Fortschritts-Strecke
  const f = 1 - b.hp / b.max;
  ctx.strokeStyle = TINTE; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(-200, 10); ctx.lineTo(200, 10); ctx.stroke(); ctx.setLineDash([]);
  for (const m of [1 / 3, 2 / 3]) kreis(-200 + 400 * m, 10, 6, '#8a6a3a', 3);
  text('🏁', 205, 8, 26, '#000', 'center', 0);
  ctx.save(); ctx.translate(-200 + 400 * f, 0); zeichneFunki({ x: 0, y: 6, facing: 1, vx: 0, onGround: true, duck: false, dashT: 0, parryT: 0, lauf: 0, ax: 1, ay: 0, hp: 3, inv: 0 }, 0.5); ctx.restore();
  text(Math.round(f * 100) + '% geschafft', 0, 60, 22, TINTE, 'center', 0);
  text('Leertaste = nochmal    ·    Esc = zur Karte', 0, 115, 18, '#5b3b25', 'center', 0);
  ctx.restore();
}

function zeichneVorhang() {
  // Bühne mit rotem Vorhang
  let gr = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 500);
  gr.addColorStop(0, '#f1d9a6'); gr.addColorStop(1, '#8a5a32');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s < 0 ? 0 : W, 0); ctx.scale(s < 0 ? 1 : -1, 1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(170, 0);
    ctx.quadraticCurveTo(110, 240, 150 + Math.sin(zeit) * 5, 380); ctx.quadraticCurveTo(80, 460, 120, H); ctx.lineTo(0, H); ctx.closePath();
    fuell('#a8251c', 5);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 38, 0); ctx.quadraticCurveTo(i * 30, 300, i * 30, H); ctx.stroke(); }
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 50);
  for (let x = W; x >= 0; x -= 80) ctx.quadraticCurveTo(x - 40, 90, x - 80, 50);
  ctx.closePath(); fuell('#a8251c', 5);
  ctx.fillStyle = '#5b3b25'; ctx.fillRect(0, BODEN + 10, W, H); ctx.fillStyle = TINTE; ctx.fillRect(0, BODEN + 8, W, 5);
}

function zeichneTitel() {
  zeichneVorhang();
  ctx.save(); ctx.translate(W / 2, 130); ctx.rotate(Math.sin(zeit * 2) * 0.02);
  text('FUNKI', 0, 0, 110, '#ffd166', 'center', 14);
  text('und der Boss-Krawall', 0, 75, 36, '#fff1cf', 'center', 7);
  ctx.restore();
  // Funki tanzt
  const tanz = { x: W / 2, y: BODEN + 8 - Math.abs(Math.sin(zeit * 5)) * 30, facing: Math.sin(zeit * 1.5) > 0 ? 1 : -1, vx: 300, onGround: true, duck: false, dashT: 0, parryT: 0, lauf: zeit * 12, ax: 0, ay: -1, hp: 3, inv: 0 };
  zeichneFunki(tanz, 1.6);
  if (Math.floor(zeit * 2) % 2 === 0) text('Drücke LEERTASTE oder ENTER', W / 2, 330, 26, '#fff1cf', 'center', 6);
}

function zeichneKarte() {
  let gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#efdcae'); gr.addColorStop(1, '#d9bf86');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.12; for (let i = 0; i < 12; i++) oval((i * 173) % W, (i * 97) % H, 60, 40, '#8a5a32', 0); ctx.globalAlpha = 1;
  text('Wähle deinen Gegner!', W / 2, 48, 40, '#ffd166', 'center', 7);
  // gestrichelter Weg
  ctx.setLineDash([12, 10]); ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(180, 260); ctx.quadraticCurveTo(330, 180, 480, 260); ctx.quadraticCurveTo(630, 340, 780, 260); ctx.stroke(); ctx.setLineDash([]);
  BOSSE.forEach((def, i) => {
    const cx = 180 + i * 300, cy = 255, gew = i === auswahl;
    ctx.save(); ctx.translate(cx, cy);
    if (gew) { ctx.scale(1.08, 1.08); ctx.rotate(Math.sin(zeit * 4) * 0.025); }
    rr(-115, -130, 230, 270, 12); fuell(gew ? '#fff6dc' : '#f1e2bd', gew ? 7 : 4);
    // Vorschau vom Boss
    ctx.save(); rr(-100, -115, 200, 175, 8); ctx.clip();
    ctx.fillStyle = '#e4cfa0'; ctx.fillRect(-100, -115, 200, 175);
    const v = def.vorschau;
    ctx.translate(0, -28); ctx.scale(v.s, v.s); ctx.translate(-v.x, -v.y);
    const fake = { t: zeit, cd: {}, phase: 1, mund: 0, flash: 0, dt: 0, hp: 1, max: 1 };
    def.init(fake); fake.t = zeit;
    def.draw(fake);
    ctx.restore();
    rr(-100, -115, 200, 175, 8); fuell(null, 4);
    text(def.name, 0, 85, 22, '#fff1cf', 'center', 5);
    text(def.untertitel, 0, 112, 13, '#5b3b25', 'center', 0);
    if (noten[def.id]) {
      ctx.save(); ctx.translate(78, -100); ctx.rotate(0.25);
      kreis(0, 0, 30, 'rgba(194,59,42,0.9)', 4); text(noten[def.id], 0, 2, 26, '#fff1cf', 'center', 4);
      ctx.restore();
    }
    ctx.restore();
  });
  text('◀ ▶ auswählen     ENTER = kämpfen!', W / 2, 432, 22, '#fff1cf', 'center', 5);
  rr(W / 2 - 170, 452, 340, 32, 8); fuell(einfach ? '#bfe3a8' : '#f2c6a0', 3);
  text('Schwierigkeit: ' + (einfach ? 'EINFACH 🙂' : 'NORMAL 😠') + '  (▲▼)', W / 2, 469, 17, TINTE, 'center', 0);
  text('Pfeile/WASD laufen · Leertaste/K springen · X/J schießen · C/L Dash · V/I Super · Shift festhalten & zielen · in der Luft auf PINKES nochmal springen = Pink-Hüpfer!', W / 2, 515, 12.5, '#3b2416', 'center', 0);
}

function zeichneErgebnis() {
  const e = ergebnis;
  zeichneVorhang();
  ctx.save(); ctx.translate(W / 2, H / 2 + 10); ctx.rotate(-0.02);
  rr(-300, -220, 600, 420, 12); fuell('#f3e3c3', 6);
  text('GESCHAFFT!', 0, -180, 50, '#ffd166', 'center', 8);
  text(e.def.name + ' ist besiegt' + (e.einfach ? ' (Einfach)' : ''), 0, -130, 20, TINTE, 'center', 0);
  const m = Math.floor(e.zeit / 60), s = Math.floor(e.zeit % 60);
  const zeilen = [
    ['Zeit', m + ':' + String(s).padStart(2, '0')],
    ['HP übrig', String(Math.max(0, e.hp))],
    ['Pink-Hüpfer', String(e.parry)],
    ['Super-Karten benutzt', String(e.karten)],
  ];
  zeilen.forEach(([a, bb], i) => {
    if (e.t < (i + 1) * 0.5) return;
    text(a, -230, -70 + i * 48, 26, TINTE, 'left', 0);
    ctx.setLineDash([4, 6]); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-230 + ctx.measureText(a).width + 10, -62 + i * 48); ctx.lineTo(40, -62 + i * 48); ctx.stroke(); ctx.setLineDash([]);
    text(bb, 60, -70 + i * 48, 26, '#c23b2a', 'left', 0);
  });
  if (e.t > 3) {
    const sc = Math.max(1, 3 - (e.t - 3) * 10);
    ctx.save(); ctx.translate(200, 10); ctx.rotate(0.2); ctx.scale(sc, sc);
    kreis(0, 0, 62, 'rgba(194,59,42,0.95)', 6); kreis(0, 0, 50, null, 3);
    text(e.note, 0, 4, 58, '#fff1cf', 'center', 6);
    ctx.restore();
    text('NOTE', 200, -70, 22, TINTE, 'center', 0);
  }
  if (e.t > 3.4) {
    const alle3 = BOSSE.every(bb => noten[bb.id]);
    if (alle3) text('🏆 Alle Bosse besiegt! Du bist ein Funken-Held!', 0, 160, 20, '#c23b2a', 'center', 0);
    text('Weiter mit LEERTASTE', 0, alle3 ? 190 : 165, 18, '#5b3b25', 'center', 0);
  }
  ctx.restore();
}

// ---------- Alter-Film-Effekt (Körnung, Kratzer, Vignette, Sepia) ----------
const koernung = [];
for (let n = 0; n < 4; n++) {
  const c = leinwand(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); koernung.push(c);
}
const koernMuster = koernung.map(c => ctx.createPattern(c, 'repeat'));
const vignette = (() => { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,15,5,0.6)'); return g; })();
let kratzer = [];
function filmEffekt() {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#f6e3bd'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.07; ctx.fillStyle = koernMuster[Math.floor(zeit * 24) % 4];
  const ox = Math.floor(rnd(0, 256)), oy = Math.floor(rnd(0, 256));
  ctx.translate(-ox, -oy); ctx.fillRect(0, 0, W + 256, H + 256); ctx.translate(ox, oy);
  ctx.globalAlpha = 1; ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
  if (Math.random() < 0.04) kratzer.push({ x: rnd(0, W), t: rnd(0.1, 0.4) });
  ctx.strokeStyle = 'rgba(40,25,10,0.35)'; ctx.lineWidth = 1.5;
  for (const k of kratzer) { k.t -= 1 / 60; ctx.beginPath(); ctx.moveTo(k.x, 0); ctx.lineTo(k.x + rnd(-3, 3), H); ctx.stroke(); }
  kratzer = kratzer.filter(k => k.t > 0);
  if (Math.random() < 0.03) { const s = rnd(2, 5); oval(rnd(0, W), rnd(0, H), s, s, 'rgba(30,20,10,0.5)', 0); }
  ctx.fillStyle = `rgba(0,0,0,${rnd(0, 0.04)})`; ctx.fillRect(0, 0, W, H);   // Flackern
  ctx.restore();
}

function zeichnen() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.filter = 'none';
  if (modus === 'titel') zeichneTitel();
  else if (modus === 'karte') zeichneKarte();
  else if (modus === 'kampf') zeichneKampf();
  else if (modus === 'ergebnis') zeichneErgebnis();
  filmEffekt();
}

// =====================================================================
//  HAUPTSCHLEIFE
// =====================================================================
let letzte = performance.now();
function schleife(t) {
  const dt = Math.min(0.033, (t - letzte) / 1000); letzte = t; zeit += dt;
  gamepadLesen();
  if (modus === 'titel') titelUpdate(dt);
  else if (modus === 'karte') karteUpdate(dt);
  else if (modus === 'kampf') kampfUpdate(dt);
  else if (modus === 'ergebnis') ergebnisUpdate(dt);
  zeichnen();
  for (const k in neu) delete neu[k];
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);
