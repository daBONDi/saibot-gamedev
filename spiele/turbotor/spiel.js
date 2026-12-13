// =====================================================================
//  ⚽🚗 TURBO-TOR – Auto-Fußball mit Boost, Sprüngen und Salto
//  Eigenes Spiel (Three.js). Blau spielt nach +Z, Orange nach -Z.
// =====================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const winkelDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// ---------------- Spielfeld ----------------
const BREIT = 52, LANG = 78, HOCH = 34;       // halbe Breite (x), halbe Länge (z), Deckenhöhe
const ECKE = 114;                              // Ecken sind abgeschrägt: |x| + |z| <= ECKE
const TOR_B = 12, TOR_H = 11, TOR_T = 11;        // halbe Torbreite, Torhöhe, Tortiefe
const G = 25;                                  // Schwerkraft
const RAMPE = 8.5, RAMPE_OBEN = 6, TOR_RAMPE = 2;
const KORB_Y = 15, KORB_R = 5.5, KORB_ABST = 6.5, KORB_DICKE = 0.4;   // 🏀 Korb-Ball: Höhe, Ring-Radius, Abstand zur Wand
let toreOffen = true;                                                  // im Korb-Ball sind die Tore zu // Rundungen am Rand (zum Hochfahren!)
// ---------------- Ball ----------------
const BALL_R = 1.7, BALL_MAX = 74, BALL_PRALL = 0.62;
// ---------------- Autos ----------------
const AUTO_H = { x: 1.05, y: 0.55, z: 2.1 };   // halbe Größe der Auto-Kiste
const MAX_V = 28, BOOST_V = 55, SUPER_V = 48, ACC = 25, BOOST_ACC = 36, BREMS = 52, ROLL_BREMS = 5, RUECK_V = 15;
const SPRUNG = 10, DOPPEL = 8.5, SALTO = 14, SALTO_ZEIT = 0.6, BOOST_VERBRAUCH = 33;
// Welt-Werte, die sich im Chaos-Modus ändern können
const W = { g: G, ballR: BALL_R, prall: BALL_PRALL, sprung: 1, boostFrei: false, autoSkala: 1 };
const TEAMFARBE = { blau: 0x2f8fff, orange: 0xff8a1f };
const TEAMCSS = { blau: '#2f8fff', orange: '#ff8a1f' };
const TEAMNAME = { blau: 'Blau', orange: 'Orange' };
const BOT_NAMEN = ['Turbo', 'Blitzi', 'Rumpel', 'Flitz', 'Zisch', 'Bummi', 'Kurve', 'Hupe', 'Sause', 'Brumm', 'Rakete', 'Düse'];
const SKILL = [
  { denken: 0.45, boost: false, salto: false, luft: false, fehler: 4, tempo: 0.82 },
  { denken: 0.22, boost: true, salto: true, luft: false, fehler: 2, tempo: 0.93 },
  { denken: 0.1, boost: true, salto: true, luft: true, fehler: 0.6, tempo: 1 },
  { denken: 0.06, boost: true, salto: true, luft: true, fehler: 0.25, tempo: 1 },   // 👑 Turnier-Finale
];

// ---------------- Online ----------------
const PEERJS_URL = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const VORSILBE = 'turbotor-raum-', MAX_SPIELER = 10, SPIEL_VERSION = 7;
const netz = {
  aktiv: false, host: false, gast: false, peer: null, conn: null, code: '', name: '', gaeste: new Map(), laeuft: false,
  evt: [], sendT: 0, snapT: 0, seq: 0, sendZeiten: new Map(), verlauf: [], rtt: 0.1, sprungKante: false, sprungAlt: false,
  einst: { teams: 'gegen', groesse: 2, zeit: 180, skill: 1, modus: 'fussball' }, lobby: null, meinAuto: 'sportwagen',
};
// Ereignisse (Tor, Explosion, Countdown …) passieren beim Host und werden an alle Gäste geschickt
function ev(typ, ...args) {
  if (netz.gast) return;
  EV[typ](...args);
  if (netz.host && netz.laeuft) netz.evt.push([typ, ...args]);
}

// =====================================================================
//  TON (alles mit Web Audio erzeugt)
// =====================================================================
let ac = null, master = null, rauschBuf = null, motor = null;
function audioStart() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
  rauschBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = rauschBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Motor + Boost-Zischen (laufen immer, Lautstärke wird geregelt)
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = 50; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0;
  o.connect(f); f.connect(g); g.connect(master); o.start();
  const r = ac.createBufferSource(), rf = ac.createBiquadFilter(), rg = ac.createGain();
  r.buffer = rauschBuf; r.loop = true; rf.type = 'bandpass'; rf.frequency.value = 1400; rg.gain.value = 0;
  r.connect(rf); rf.connect(rg); rg.connect(master); r.start();
  // leises Zuschauer-Rauschen im Stadion (wird lauter, wenn's spannend wird)
  const z = ac.createBufferSource(), zf = ac.createBiquadFilter(), mg = ac.createGain();
  z.buffer = rauschBuf; z.loop = true; zf.type = 'bandpass'; zf.frequency.value = 650; zf.Q.value = 0.6; mg.gain.value = 0;
  z.connect(zf); zf.connect(mg); mg.connect(master); z.start();
  motor = { o, f, g, rg, mg };
  zuschauerBauen();
  musikBereit();
}
function ton(f, dauer, typ, laut, f2 = null, verz = 0) {
  if (!ac || laut < 0.003) return;
  const t = ac.currentTime + verz, o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dauer + 0.05);
}
function rausch(dauer, laut, freq, typ = 'bandpass', verz = 0) {
  if (!ac || laut < 0.003) return;
  const t = ac.currentTime + verz, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = rauschBuf; f.type = typ; f.frequency.value = freq;
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dauer + 0.05);
}
const lautVon = p => !ich ? 1 : clamp(1 - p.distanceTo(ich.pos) / 115, 0.08, 1);
const SFX = {
  schuss: (v, l) => { ton(180 + v * 4, 0.18, 'sine', 0.35 * l, 70); rausch(0.12, 0.25 * l * Math.min(1, v / 30), 900); },
  sprung: l => ton(260, 0.14, 'triangle', 0.12 * l, 520),
  salto: l => rausch(0.25, 0.15 * l, 2500, 'highpass'),
  kugel: () => ton(900, 0.1, 'sine', 0.12, 1500),
  grosseKugel: () => { ton(600, 0.25, 'triangle', 0.15, 1400); ton(900, 0.25, 'sine', 0.08, 1800, 0.06); },
  piep: () => ton(620, 0.18, 'square', 0.12),
  los: () => ton(1240, 0.45, 'square', 0.14),
  tor: () => { for (const [f, v] of [[220, 0], [277, 0], [330, 0], [440, 0.35]]) ton(f, 1.3, 'sawtooth', 0.1, null, v); rausch(2.5, 0.4, 700, 'lowpass', 0.1); },
  bumm: l => { ton(70, 0.6, 'sine', 0.5 * l, 30); rausch(0.7, 0.5 * l, 400); },
  rumms: l => { ton(110, 0.15, 'square', 0.12 * l, 60); rausch(0.1, 0.15 * l, 600); },
  pfiff: () => { ton(2300, 0.25, 'sine', 0.12); ton(2300, 0.5, 'sine', 0.12, null, 0.32); },
};


// =====================================================================
//  🎵 MUSIK – eigene Lieder, live im Browser erzeugt (Schlagzeug, Bass, Akkorde, Melodie)
// =====================================================================
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
// Akkorde: [Grundton (tiefe Bass-Note), 'm' = Moll / 'M' = Dur]
const LIEDER = {
  menue: {   // 🎶 "Startlinie" – locker und fröhlich
    bpm: 104, takte: [[36, 'M'], [33, 'm'], [29, 'M'], [31, 'M']],
    kick: 'x.....x...x.....', snare: '....x.......x...', hat: '..x...x...x...x.', offen: '..............x.', klatsch: '................',
    bass: 'R...R.O.R...R.5.', bassTyp: 'triangle', leadAb: 4, leadTyp: 'triangle', leadLaut: 0.07, arp: true, padLaut: 0.035,
    motive: [[2, null, 3, null, 4, null, 3, null, 2, null, null, 1, 2, null, null, null], [1, null, 2, null, 3, null, 2, 1, 0, null, null, null, 1, null, null, null]],
  },
  vollgas: { // 🎶 "Vollgas" – schnell und treibend
    bpm: 128, takte: [[33, 'm'], [29, 'M'], [36, 'M'], [31, 'M'], [33, 'm'], [29, 'M'], [36, 'M'], [31, 'M']],
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', offen: '..x...x...x...x.', klatsch: '....x.......x...',
    bass: 'R.RO.R.RR.RO.R5.', bassTyp: 'sawtooth', leadAb: 4, leadTyp: 'square', leadLaut: 0.05, arp: true, padLaut: 0.03,
    motive: [[3, null, 2, null, 3, null, 4, null, 3, 2, null, 1, 2, null, null, null], [1, null, 2, null, 3, null, 2, null, 1, null, 0, null, 1, null, null, null],
             [3, null, 3, 4, null, 3, null, 2, null, 3, null, 4, 3, null, null, null], [2, null, 1, null, 2, null, 3, null, 4, null, null, 3, null, null, null, null]],
  },
  verlaengerung: { // 🎶 "Goldenes Tor" – spannend und noch schneller
    bpm: 146, takte: [[38, 'm'], [34, 'M'], [36, 'M'], [33, 'M']],
    kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', offen: '..x...x...x...x.', klatsch: '....x.......x..x',
    bass: 'RRORRRORRRORRR5O', bassTyp: 'sawtooth', leadAb: 0, leadTyp: 'square', leadLaut: 0.045, arp: false, padLaut: 0.035,
    motive: [[3, null, 3, null, 4, null, 3, null, 2, null, 2, null, 1, null, 2, null], [3, null, 4, null, 3, null, 2, null, 3, null, 4, null, 4, null, null, null]],
  },
};
const musik = { gain: null, an: true, wunsch: 'menue', lied: null, name: null, schritt: 0, zeit: 0 };
try { musik.an = localStorage.getItem('turbotor-musik') !== '0'; } catch (e) { /* egal */ }
const MUSIK_LAUT = 0.32;
function musikBereit() {   // wird beim ersten Klick/Tastendruck aufgerufen (vorher darf der Browser keinen Ton machen)
  if (!ac || musik.gain) return;
  musik.gain = ac.createGain(); musik.gain.gain.value = musik.an ? MUSIK_LAUT : 0; musik.gain.connect(master);
  musikSpielen(musik.wunsch, true);
}
function musikSpielen(name, neu = false) {
  musik.wunsch = name;
  if (!ac || !musik.gain || (musik.name === name && !neu)) return;
  musik.name = name; musik.lied = name ? LIEDER[name] : null; musik.schritt = 0; musik.zeit = ac.currentTime + 0.08;
}
function musikUmschalten() {
  musik.an = !musik.an;
  try { localStorage.setItem('turbotor-musik', musik.an ? '1' : '0'); } catch (e) { /* egal */ }
  if (musik.gain) musik.gain.gain.setTargetAtTime(musik.an ? MUSIK_LAUT : 0, ac.currentTime, 0.1);
  if (spiel.zustand === 'spiel') untermeldung(musik.an ? '🎵 Musik an' : '🔇 Musik aus', 1.2);
}
function musikDucken(dauer) {   // beim Tor wird die Musik kurz leise
  if (!musik.gain || !musik.an) return;
  const t = ac.currentTime, g = musik.gain.gain;
  g.cancelScheduledValues(t); g.setTargetAtTime(MUSIK_LAUT * 0.15, t, 0.05); g.setTargetAtTime(MUSIK_LAUT, t + dauer, 0.6);
}
// --- Instrumente (spielen zu einer genauen Zeit t) ---
function mTon(t, f, dauer, typ, laut, filter = 0, anschlag = 0.005, ziel = musik.gain) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + anschlag); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  if (filter) { const fi = ac.createBiquadFilter(); fi.type = 'lowpass'; fi.frequency.setValueAtTime(filter, t); fi.frequency.exponentialRampToValueAtTime(Math.max(80, filter * 0.3), t + dauer); o.connect(fi); fi.connect(g); }
  else o.connect(g);
  g.connect(ziel); o.start(t); o.stop(t + dauer + 0.05);
}
function mRausch(t, dauer, laut, freq, typ = 'highpass', ziel = musik.gain) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = rauschBuf; f.type = typ; f.frequency.value = freq;
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(ziel); s.start(t, Math.random()); s.stop(t + dauer + 0.05);
}
function trommel(t, art, laut = 1) {
  if (art === 'kick') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); g.gain.setValueAtTime(0.55 * laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(musik.gain); o.start(t); o.stop(t + 0.35); }
  else if (art === 'snare') { mRausch(t, 0.16, 0.22 * laut, 1500, 'bandpass'); mTon(t, 190, 0.1, 'triangle', 0.12 * laut); }
  else if (art === 'klatsch') { for (const v of [0, 0.012, 0.024]) mRausch(t + v, 0.09, 0.12 * laut, 1100, 'bandpass'); }
  else if (art === 'hat') mRausch(t, 0.035, 0.05 * laut, 8000);
  else if (art === 'offen') mRausch(t, 0.18, 0.05 * laut, 7000);
}
function schrittSpielen(L, schritt, t) {
  const s = schritt % 16, takt = Math.floor(schritt / 16), nr = takt % L.takte.length, sd = 60 / L.bpm / 4;
  const [r, art] = L.takte[nr], toene = [r, r + (art === 'm' ? 3 : 4), r + 7, r + 12, r + 12 + (art === 'm' ? 3 : 4)];
  const intro = takt < 2;   // die ersten 2 Takte nur Schlagzeug und Bass
  if (L.kick[s] === 'x') trommel(t, 'kick');
  if (!intro && L.snare[s] === 'x') trommel(t, 'snare');
  if (!intro && L.klatsch[s] === 'x') trommel(t, 'klatsch');
  if (L.hat[s] === 'x') trommel(t, 'hat', s % 4 === 0 ? 1 : 0.6);
  if (L.offen[s] === 'x') trommel(t, 'offen');
  if (nr === L.takte.length - 1 && s >= 12 && !intro) trommel(t, 'snare', 0.4 + (s - 12) * 0.15);   // kleiner Wirbel am Ende
  const b = L.bass[s];
  if (b !== '.') mTon(t, midi(b === 'O' ? r + 12 : b === '5' ? r + 7 : r), sd * 1.7, L.bassTyp, 0.14, 700);
  if (s === 0 && !intro) for (const n of toene.slice(0, 3)) mTon(t, midi(n + 24), sd * 16, 'sawtooth', L.padLaut, 1200, 0.25);
  const durchgang = Math.floor(takt / L.takte.length);
  const melodie = !intro && (nr >= L.leadAb || durchgang % 2 === 1);
  if (melodie) {
    const m = L.motive[(nr + durchgang) % L.motive.length][s];
    if (m !== null) { mTon(t, midi(toene[m] + 36), sd * 1.8, L.leadTyp, L.leadLaut, 2600); mTon(t, midi(toene[m] + 36) * 1.005, sd * 1.8, L.leadTyp, L.leadLaut * 0.5, 2600); }
  } else if (L.arp && !intro) mTon(t, midi(toene[[0, 1, 2, 3, 2, 1][s % 6]] + 36), sd * 0.9, 'triangle', 0.035, 3000);
}
function musikUpdate() {
  if (!ac || !musik.lied) return;
  const L = musik.lied, sd = 60 / L.bpm / 4;
  if (musik.zeit < ac.currentTime - 0.3) musik.zeit = ac.currentTime + 0.05;   // nach einer Pause nicht alles nachholen
  while (musik.zeit < ac.currentTime + 0.2) { schrittSpielen(L, musik.schritt, musik.zeit); musik.zeit += sd; musik.schritt++; }
}
// --- Melodien am Spielende ---
function siegMelodie() {
  if (!ac || !musik.gain) return;
  const t = ac.currentTime + 0.1, n = [[60, 0], [64, 0.15], [67, 0.3], [72, 0.45], [67, 0.75], [72, 0.9]];
  for (const [m, v] of n) { mTon(t + v, midi(m), 0.35, 'square', 0.08, 3000); trommel(t + v, 'snare', 0.4); }
  for (const m of [60, 64, 67, 72, 76]) mTon(t + 1.05, midi(m), 1.6, 'sawtooth', 0.045, 2500, 0.03);
  trommel(t + 1.05, 'kick'); mRausch(t + 1.05, 1.4, 0.08, 6000);
}
function niederlageMelodie() {
  if (!ac || !musik.gain) return;
  const t = ac.currentTime + 0.1;
  [[67, 0], [66, 0.45], [65, 0.9], [64, 1.35]].forEach(([m, v], i) => mTon(t + v, midi(m - 12), i === 3 ? 1.4 : 0.42, 'sawtooth', 0.09, 900, 0.04));
}
// --- Zuschauer: viele Stimmen mit Stadion-Hall ---
// Damit es nicht nach Roboter klingt: weicher Stimm-Klang (wie Stimmbänder), Stimme zittert ein bisschen
// unregelmäßig, etwas Atem dazu, jede Stimme kommt von einer anderen Seite, und alles hallt wie im Stadion.
const VOKALE = { a: [[800, 1], [1150, 0.45], [2900, 0.12]], o: [[450, 1], [800, 0.5], [2800, 0.06]], e: [[400, 1], [2000, 0.4], [2600, 0.15]], u: [[325, 1], [700, 0.3], [2500, 0.04]], ae: [[660, 1], [1700, 0.4], [2400, 0.12]] };
const VOKAL_LISTE = Object.keys(VOKALE);
const publikum = { bus: null, hall: null, welle: null, stimmen: [], teppich: [] };
function hallBauen() {
  const n = Math.floor(ac.sampleRate * 2.8), buf = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 2.2) * Math.min(1, t / 0.015) * (t < 0.08 && Math.random() < 0.02 ? 3 : 1); } }
  const ein = ac.createGain(), conv = ac.createConvolver(), tp = ac.createBiquadFilter(), nass = ac.createGain(), trocken = ac.createGain();
  conv.buffer = buf; tp.type = 'lowpass'; tp.frequency.value = 3200; nass.gain.value = 0.7; trocken.gain.value = 0.45;
  ein.connect(trocken); trocken.connect(master); ein.connect(tp); tp.connect(conv); conv.connect(nass); nass.connect(master);
  return ein;
}
function stimmWelle() {   // Klang wie Stimmbänder: Obertöne werden schnell leiser (weicher als ein Säge-Ton)
  const N = 48, re = new Float32Array(N), im = new Float32Array(N);
  for (let i = 1; i < N; i++) im[i] = Math.pow(i, -1.7) * (i % 2 ? 1 : 0.85);
  return ac.createPeriodicWave(re, im);
}
function zuHall(knoten) {
  const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  if (p) { p.pan.value = Math.random() * 1.6 - 0.8; knoten.connect(p); p.connect(publikum.hall); } else knoten.connect(publikum.hall);
}
function vokalFilter(quelle, vokal, ziel, q = 4.5) {
  return VOKALE[vokal].map(([f, l]) => {
    const bp = ac.createBiquadFilter(), fg = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = f * (0.9 + Math.random() * 0.2); bp.Q.value = q; fg.gain.value = l * 2;
    quelle.connect(bp); bp.connect(fg); fg.connect(ziel); return bp;
  });
}
// Stimme zittert unregelmäßig (echte Menschen halten den Ton nie ganz gerade)
function zittern(param, t, dauer, grund, staerke) {
  for (let z = t + 0.05; z < t + dauer; z += 0.06 + Math.random() * 0.08) param.setTargetAtTime(grund(z) * (1 + (Math.random() * 2 - 1) * staerke), z, 0.04);
}
// eine einzelne Stimme, die einmal ruft (für Jubel und "Ooohhh")
function stimme(t, dauer, hoehe, vokal, laut, art) {
  const o = ac.createOscillator(), g = ac.createGain(), mix = ac.createGain();
  o.setPeriodicWave(publikum.welle);
  const kurve = art === 'jubel' ? z => hoehe * (z - t < 0.3 ? 1 + (z - t) : 1.3 - 0.35 * (z - t) / dauer)
    : z => hoehe * (z - t < 0.25 ? 1 + (z - t) * 0.3 : 1.08 - 0.45 * (z - t) / dauer);
  o.frequency.setValueAtTime(hoehe, t); zittern(o.frequency, t, dauer, kurve, 0.035);
  o.connect(mix);
  const atem = ac.createBufferSource(), ag = ac.createGain();   // etwas Luft in der Stimme
  atem.buffer = rauschBuf; ag.gain.value = 0.25; atem.connect(ag); ag.connect(mix);
  vokalFilter(mix, vokal, g);
  const an = 0.08 + Math.random() * 0.15;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + an);
  g.gain.setTargetAtTime(laut * 0.7, t + an, dauer * 0.4); g.gain.setTargetAtTime(0.0001, t + dauer * 0.65, dauer * 0.12);
  zuHall(g);
  o.start(t); o.stop(t + dauer + 0.4); atem.start(t, Math.random() * 1.5); atem.stop(t + dauer + 0.4);
}
function fingerPfiff(t, laut) {   // 🤞 zwei Finger in den Mund und pfeifen
  const o = ac.createOscillator(), g = ac.createGain(), f = 2300 + Math.random() * 900;
  o.type = 'sine'; o.frequency.setValueAtTime(f * 0.85, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); o.frequency.setValueAtTime(f, t + 0.3); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.5);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.04); g.gain.setValueAtTime(laut, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  o.connect(g); zuHall(g); o.start(t); o.stop(t + 0.6);
}
function klatschen(t, dauer, dichte, laut) {
  for (let k = 0; k < dauer * dichte; k++) { const v = t + Math.random() * dauer, w = Math.min(1, (v - t) / 0.4) * Math.min(1, (t + dauer - v) / (dauer * 0.5)); mRausch(v, 0.03, laut * w * (0.4 + Math.random() * 0.6), 1000 + Math.random() * 1800, 'bandpass', publikum.hall); }
}
// viele Leute auf einmal (40 Stimmen – so hört man keine einzelne Roboter-Stimme heraus)
function menge(dauer, laut, verz = 0, tief = false) {
  if (!ac || !publikum.hall) return;
  const t = ac.currentTime + verz, n = 40;
  for (let i = 0; i < n; i++) {
    const frau = Math.random() < 0.45, kind = Math.random() < 0.12, hoehe = (kind ? 300 : frau ? 220 : 120) * (0.85 + Math.random() * 0.3) * (tief ? 1 : 1.3);
    const vokal = tief ? (Math.random() < 0.75 ? 'o' : 'u') : ['a', 'a', 'ae', 'e', 'o'][Math.floor(Math.random() * 5)];
    stimme(t + Math.random() * (tief ? 0.2 : 0.4), dauer * (0.6 + Math.random() * 0.45), hoehe, vokal, laut / n * 2.6, tief ? 'enttaeuscht' : 'jubel');
  }
  // das "Rauschen der Masse": Luft durch Vokal-Filter, schwillt an und ab
  const r = ac.createBufferSource(), rg = ac.createGain(); r.buffer = rauschBuf; r.loop = true;
  vokalFilter(r, tief ? 'o' : 'a', rg, 2.5);
  rg.gain.setValueAtTime(0.0001, t); rg.gain.linearRampToValueAtTime(laut * 0.35, t + 0.3); rg.gain.setTargetAtTime(0.0001, t + dauer * 0.6, dauer * 0.2);
  zuHall(rg); r.start(t); r.stop(t + dauer + 1);
  if (!tief) {
    for (let i = 0; i < 7; i++) fingerPfiff(t + 0.3 + Math.random() * 2.5, 0.03);
    klatschen(t + 0.8, dauer + 1.5, 70, 0.1);   // großer Applaus
  } else klatschen(t + 1.4, 1.6, 10, 0.06);   // ein paar trösten mit Klatschen
}
// Hintergrund: Leute reden durcheinander (+ ein leiser "Teppich" aus Luft durch Vokal-Filter)
function zuschauerBauen() {
  publikum.hall = hallBauen(); publikum.welle = stimmWelle();
  publikum.bus = ac.createGain(); publikum.bus.gain.value = 1; publikum.bus.connect(publikum.hall);
  for (let i = 0; i < 18; i++) {
    const o = ac.createOscillator(), g = ac.createGain(), mix = ac.createGain(), atem = ac.createBufferSource(), ag = ac.createGain();
    const grund = (i % 5 === 0 ? 290 : i % 2 ? 215 : 118) * (0.85 + Math.random() * 0.3);
    o.setPeriodicWave(publikum.welle); o.frequency.value = grund; g.gain.value = 0;
    atem.buffer = rauschBuf; atem.loop = true; ag.gain.value = 0.3; atem.connect(ag); ag.connect(mix); o.connect(mix);
    const bps = vokalFilter(mix, 'a', g);
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (p) { p.pan.value = Math.random() * 1.8 - 0.9; g.connect(p); p.connect(publikum.bus); } else g.connect(publikum.bus);
    o.start(); atem.start(0, Math.random() * 1.5);
    publikum.stimmen.push({ o, g, bps, grund, naechste: Math.random() * 2 });
  }
  for (const v of ['a', 'o', 'e']) {
    const r = ac.createBufferSource(), g = ac.createGain(); r.buffer = rauschBuf; r.loop = true; g.gain.value = 0;
    vokalFilter(r, v, g, 2); g.connect(publikum.bus); r.start(0, Math.random());
    publikum.teppich.push({ g, naechste: 0 });
  }
}
function zuschauerUpdate(aufregung, laut) {
  if (!ac || !publikum.bus) return;
  const t = ac.currentTime;
  for (const s of publikum.teppich) if (t >= s.naechste) { s.g.gain.setTargetAtTime(laut * (0.6 + aufregung) * (0.5 + Math.random() * 0.5), t, 0.3); s.naechste = t + 0.3 + Math.random() * 0.5; }
  for (const s of publikum.stimmen) {
    if (t < s.naechste) continue;
    // ein kleiner Satz aus 2–5 Silben, die Stimme geht am Satzende nach unten (wie beim echten Reden)
    const silben = 2 + Math.floor(Math.random() * 4), hoch = s.grund * (1 + aufregung * 0.4) * (0.92 + Math.random() * 0.16);
    let z = t;
    for (let k = 0; k < silben; k++) {
      const vokal = VOKAL_LISTE[Math.floor(Math.random() * VOKAL_LISTE.length)], d = 0.09 + Math.random() * 0.12 + aufregung * 0.25;
      VOKALE[vokal].forEach(([f], j) => s.bps[j].frequency.setTargetAtTime(f * (0.9 + Math.random() * 0.2), z, 0.03));
      s.o.frequency.setTargetAtTime(hoch * (1 - 0.12 * k / silben) * (0.97 + Math.random() * 0.06), z, 0.03);
      s.g.gain.setTargetAtTime(laut * (0.3 + Math.random() * 0.5), z, 0.02);
      s.g.gain.setTargetAtTime(laut * 0.05, z + d, 0.025);
      z += d + 0.03 + Math.random() * 0.05;
    }
    s.g.gain.setTargetAtTime(0, z, 0.05);
    s.naechste = z + 0.3 + Math.random() * (2.2 - aufregung * 1.5);
  }
}
function stadionHupe(laut, verz = 0) {
  const t = ac.currentTime + verz;
  for (const f of [98, 147, 196, 247]) {
    const o = ac.createOscillator(), fi = ac.createBiquadFilter(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; vib.frequency.value = 5; vg.gain.value = f * 0.006; vib.connect(vg); vg.connect(o.frequency);
    fi.type = 'lowpass'; fi.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.08); g.gain.setValueAtTime(laut, t + 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    o.connect(fi); fi.connect(g); g.connect(master); o.start(t); o.stop(t + 2.2); vib.start(t); vib.stop(t + 2.2);
  }
}
function feuerwerk(n) {
  for (let i = 0; i < n; i++) {
    const v = 0.5 + i * 0.35 + Math.random() * 0.2;
    ton(700 + Math.random() * 300, 0.35, 'sine', 0.03, 2200, v);   // Pfeifen beim Hochfliegen
    rausch(0.4, 0.3, 900 + Math.random() * 1500, 'bandpass', v + 0.35);   // Knall
    rausch(0.9, 0.06, 5000, 'highpass', v + 0.4);   // Knistern
  }
}
function torSound(wir) {
  if (!ac) return;
  musikDucken(3.6);
  SFX.bumm(1);
  stadionHupe(wir ? 0.075 : 0.04, 0.05);
  if (wir) {
    menge(3.6, 0.32, 0.05);
    const t = ac.currentTime + 0.25;
    [[72, 0], [76, 0.13], [79, 0.26], [84, 0.39]].forEach(([m, v]) => ton(midi(m), 0.3, 'square', 0.07, null, 0.25 + v));
    for (const m of [72, 76, 79, 84]) ton(midi(m), 1.4, 'sawtooth', 0.03, null, 0.25 + 0.55);
    feuerwerk(6);
  } else {
    menge(2.4, 0.26, 0.05, true);   // "Ohhhh…"
    [[67, 0], [66, 0.35], [65, 0.7], [64, 1.05]].forEach(([m, v], i) => ton(midi(m - 12), i === 3 ? 1.0 : 0.33, 'sawtooth', 0.06, i === 3 ? midi(m - 13) : null, 0.4 + v));
  }
}

// =====================================================================
//  3D-GRUNDGERÜST
// =====================================================================
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.prepend(renderer.domElement);
} catch (e) { renderer = null; console.warn('Kein WebGL:', e && e.message); }
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x1a2140, 190, 440);
const kamera = new THREE.PerspectiveCamera(78, innerWidth / innerHeight, 0.1, 900);
addEventListener('resize', () => { kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); if (renderer) renderer.setSize(innerWidth, innerHeight); });
const toon = (farbe, extra = {}) => new THREE.MeshToonMaterial(Object.assign({ color: farbe }, extra));
const leucht = farbe => new THREE.MeshBasicMaterial({ color: farbe });
function leinwand(w, h, malen) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  let g = null; try { g = c.getContext('2d'); } catch (e) { g = null; }
  if (g) malen(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Licht & Himmel (Abend-Stadion)
scene.add(new THREE.HemisphereLight(0xbcd0ff, 0x2a3a20, 1.0));
const sonne = new THREE.DirectionalLight(0xfff2dd, 1.6);
sonne.position.set(50, 120, 40); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -100, right: 100, top: 115, bottom: -115, near: 10, far: 320 });
scene.add(sonne);
const himmel = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { oben: { value: new THREE.Color(0x0d1433) }, unten: { value: new THREE.Color(0x6a4a8a) } },
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 oben; uniform vec3 unten; varying vec3 p; void main(){ float h = clamp(normalize(p).y * 1.6 + 0.15, 0.0, 1.0); vec3 c = mix(unten, oben, h); float s = step(0.997, fract(sin(dot(floor(normalize(p).xz * 300.0), vec2(12.9898, 78.233))) * 43758.5453)) * h; gl_FragColor = vec4(c + s, 1.0); }',
}));
scene.add(himmel);

// =====================================================================
//  SPIELFELD-FORM: Wie weit ist es von einem Punkt bis zur nächsten Fläche?
//  (positiv = im Feld). Ränder sind rund wie eine Halfpipe → man kann hochfahren!
// =====================================================================
function rund(a, b, R) { return (a < R && b < R) ? R - Math.hypot(R - a, R - b) : Math.min(a, b); }
function feldAbstand(x, y, z) {
  const ax = Math.abs(x), az = Math.abs(z);
  const w = Math.min(BREIT - ax, LANG - az, (ECKE - ax - az) / Math.SQRT2);   // nächste Wand
  let d = Math.min(rund(y, w, RAMPE), rund(HOCH - y, w, RAMPE_OBEN));
  if (toreOffen && az > LANG - RAMPE - 2) {   // das Tor ist ein Kasten, der an das Feld angebaut ist
    const wg = Math.min(TOR_B - ax, LANG + TOR_T - az);
    const dt = Math.min(rund(y, wg, TOR_RAMPE), TOR_H - y, az - (LANG - RAMPE - 1));
    if (dt > d) d = dt;
  }
  return d;
}
function feldNormale(p, out) {   // zeigt von der Fläche weg ins Feld hinein
  const e = 0.04;
  out.set(feldAbstand(p.x + e, p.y, p.z) - feldAbstand(p.x - e, p.y, p.z), feldAbstand(p.x, p.y + e, p.z) - feldAbstand(p.x, p.y - e, p.z), feldAbstand(p.x, p.y, p.z + e) - feldAbstand(p.x, p.y, p.z - e));
  const l = out.length();
  return l > 1e-6 ? out.divideScalar(l) : out.set(0, 1, 0);
}

// =====================================================================
//  ARENA
// =====================================================================
const arena = new THREE.Group(); scene.add(arena);
const zuschauer = [];
(function baueArena() {
  // Rasen mit Streifen und Linien
  const rasen = leinwand(512, 768, (g, w, h) => {
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#47a042'; g.fillRect(0, i * h / 12, w, h / 12); }
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(255,138,31,.18)'); grd.addColorStop(0.5, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(47,143,255,.18)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 70, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 8, 0, Math.PI * 2); g.fill();
    for (const y of [6, h - 6]) { const s = y < h / 2 ? 1 : -1; g.strokeRect(w / 2 - 130, y, 260, s * 90); g.strokeRect(w / 2 - 70, y, 140, s * 40); }
  });
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(BREIT * 2, LANG * 2), new THREE.MeshToonMaterial({ map: rasen }));
  boden.rotation.x = -Math.PI / 2; boden.rotation.z = Math.PI; boden.receiveShadow = true; arena.add(boden);
  // Rasen in den Toren
  for (const s of [-1, 1]) {
    const tb = new THREE.Mesh(new THREE.PlaneGeometry(TOR_B * 2, TOR_T), toon(0x3a8236)); tb.rotation.x = -Math.PI / 2; tb.position.set(0, 0.01, s * (LANG + TOR_T / 2)); tb.receiveShadow = true; arena.add(tb);
  }
  // Glaswände
  const glas = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false });
  const rahmen = toon(0x2b3350);
  const wand = (b, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), glas); m.position.set(x, y, z); m.rotation.y = ry; arena.add(m); };
  const kante = (x1, z1, x2, z2, y, farbe) => {
    const l = Math.hypot(x2 - x1, z2 - z1), m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, l), farbe ? leucht(farbe) : rahmen);
    m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); m.rotation.y = Math.atan2(x2 - x1, z2 - z1); arena.add(m);
  };
  const torGruppe = new THREE.Group(), korbGruppe = new THREE.Group(); arena.add(torGruppe, korbGruppe); korbGruppe.visible = false;
  arena.userData.torGruppe = torGruppe; arena.userData.korbGruppe = korbGruppe;
  const rampenMat = new THREE.MeshToonMaterial({ color: 0x3b7d3a, side: THREE.DoubleSide });
  const linienMat = leucht(0xe8f0ff);
  function rampe(x1, z1, x2, z2, extA, extB, gruppe = arena) {
    const l = Math.hypot(x2 - x1, z2 - z1), tx = (x2 - x1) / l, tz = (z2 - z1) / l;
    let nx = -tz, nz = tx; if (nx * (x1 + x2) + nz * (z1 + z2) > 0) { nx = -nx; nz = -nz; }   // nach innen
    const S = 12, pos = [], idx = [];
    for (const s of [-extA, l + extB]) for (let j = 0; j <= S; j++) {
      const phi = j / S * Math.PI / 2, off = RAMPE * (1 - Math.sin(phi)), h = RAMPE * (1 - Math.cos(phi));
      pos.push(x1 + tx * s + nx * off, h, z1 + tz * s + nz * off);
    }
    for (let j = 0; j < S; j++) idx.push(j, j + 1, S + 1 + j, j + 1, S + 2 + j, S + 1 + j);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, rampenMat); m.receiveShadow = true; gruppe.add(m);
    const linie = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, l + extA + extB), linienMat);   // weiße Linie, wo die Rampe anfängt
    linie.position.set(x1 + tx * (l + extB - extA) / 2 + nx * RAMPE, 0.03, z1 + tz * (l + extB - extA) / 2 + nz * RAMPE); linie.rotation.y = Math.atan2(tx, tz); gruppe.add(linie);
  }
  const ecken = [];   // Umriss des Feldes (Grundriss, ohne Tore)
  const ez = ECKE - BREIT, ex = ECKE - LANG;
  ecken.push([BREIT, -ez], [BREIT, ez], [ex, LANG], [-ex, LANG], [-BREIT, ez], [-BREIT, -ez], [-ex, -LANG], [ex, -LANG]);
  for (let i = 0; i < ecken.length; i++) {
    const [x1, z1] = ecken[i], [x2, z2] = ecken[(i + 1) % ecken.length];
    const l = Math.hypot(x2 - x1, z2 - z1), mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, ry = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2;
    const istTorWand = Math.abs(mz) === LANG && Math.abs(mx) < 1;
    if (istTorWand) {   // Wand mit Toröffnung
      const s = Math.sign(mz), teil = (ex - TOR_B);
      for (const sx of [-1, 1]) wand(teil, HOCH, sx * (TOR_B + teil / 2), HOCH / 2, s * LANG, 0);
      wand(TOR_B * 2, HOCH - TOR_H, 0, TOR_H + (HOCH - TOR_H) / 2, s * LANG, 0);
    } else wand(l, HOCH, mx, HOCH / 2, mz, ry);
    const farbe = mz > 1 ? TEAMFARBE.orange : mz < -1 ? TEAMFARBE.blau : 0xffffff;
    kante(x1, z1, x2, z2, HOCH, null);
    kante(x1, z1, x2, z2, RAMPE + 0.25, farbe);
    // Rampe (Viertel-Röhre) unten an der Wand – beim Tor ist eine Lücke
    if (istTorWand) { const s = Math.sign(mz); rampe(ex, s * LANG, TOR_B, s * LANG, 0.8, 0); rampe(-TOR_B, s * LANG, -ex, s * LANG, 0, 0.8); }
    else rampe(x1, z1, x2, z2, 0.8, 0.8);
    const pf = new THREE.Mesh(new THREE.BoxGeometry(0.6, HOCH, 0.6), rahmen); pf.position.set(x1, HOCH / 2, z1); arena.add(pf);
  }
  // Tore: leuchtende Pfosten + Netz
  for (const [team, s] of [['blau', -1], ['orange', 1]]) {
    const f = TEAMFARBE[team], z0 = s * LANG, z1 = s * (LANG + TOR_T);
    for (const x of [-TOR_B, TOR_B]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, TOR_H, 12), leucht(f)); p.position.set(x, TOR_H / 2, z0); torGruppe.add(p); }
    const latte = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, TOR_B * 2, 12), leucht(f)); latte.rotation.z = Math.PI / 2; latte.position.set(0, TOR_H, z0); torGruppe.add(latte);
    const netzMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 });
    const hinten = new THREE.Mesh(new THREE.PlaneGeometry(TOR_B * 2, TOR_H, 18, 8), netzMat); hinten.position.set(0, TOR_H / 2, z1); torGruppe.add(hinten);
    const dach = new THREE.Mesh(new THREE.PlaneGeometry(TOR_B * 2, TOR_T, 18, 8), netzMat); dach.rotation.x = Math.PI / 2; dach.position.set(0, TOR_H, (z0 + z1) / 2); torGruppe.add(dach);
    for (const x of [-TOR_B, TOR_B]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(TOR_T, TOR_H, 8, 8), netzMat); sw.rotation.y = Math.PI / 2; sw.position.set(x, TOR_H / 2, (z0 + z1) / 2); torGruppe.add(sw); }
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(TOR_B * 2, TOR_H), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
    glow.position.set(0, TOR_H / 2, z0); torGruppe.add(glow);
  }
  // 🏀 Körbe (nur im Korb-Ball sichtbar): Tor-Loch zu, Rampe durchgehend, Brett + Ring + Netz
  for (const [team, s] of [['blau', -1], ['orange', 1]]) {
    const f = TEAMFARBE[team];
    const zu = new THREE.Mesh(new THREE.PlaneGeometry(TOR_B * 2, TOR_H), glas); zu.position.set(0, TOR_H / 2, s * LANG); korbGruppe.add(zu);
    rampe(TOR_B, s * LANG, -TOR_B, s * LANG, 0, 0, korbGruppe);
    const brett = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 0.4), new THREE.MeshPhongMaterial({ color: 0xf4f6fa, transparent: true, opacity: 0.85 }));
    brett.position.set(0, KORB_Y + 4, s * (LANG - 0.3)); korbGruppe.add(brett);
    const rahmenK = new THREE.Mesh(new THREE.BoxGeometry(6.5, 5, 0.45), leucht(f)); rahmenK.position.set(0, KORB_Y + 2.6, s * (LANG - 0.35)); korbGruppe.add(rahmenK);
    const innen = new THREE.Mesh(new THREE.BoxGeometry(5.3, 3.8, 0.5), new THREE.MeshPhongMaterial({ color: 0xf4f6fa })); innen.position.copy(rahmenK.position); korbGruppe.add(innen);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(KORB_R, KORB_DICKE, 12, 48), new THREE.MeshPhongMaterial({ color: 0xff6a1a, emissive: 0x662200 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(0, KORB_Y, s * (LANG - KORB_ABST)); korbGruppe.add(ring);
    const halter = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, KORB_ABST - KORB_R), new THREE.MeshPhongMaterial({ color: 0xff6a1a }));
    halter.position.set(0, KORB_Y, s * (LANG - (KORB_ABST - KORB_R) / 2)); korbGruppe.add(halter);
    const netz = new THREE.Mesh(new THREE.CylinderGeometry(KORB_R, KORB_R * 0.6, 4, 24, 4, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.5 }));
    netz.position.set(0, KORB_Y - 2, s * (LANG - KORB_ABST)); korbGruppe.add(netz);
    const leuchtring = new THREE.Mesh(new THREE.RingGeometry(KORB_R - 0.6, KORB_R + 1.2, 40), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    leuchtring.rotation.x = -Math.PI / 2; leuchtring.position.set(0, 0.05, s * (LANG - KORB_ABST)); korbGruppe.add(leuchtring);   // Markierung am Boden
  }
  // Tribünen mit Zuschauern (als InstancedMesh, damit es schnell bleibt)
  const plaetze = [];
  for (let reihe = 0; reihe < 7; reihe++) {
    const abstand = 8 + reihe * 2.4, y = 3 + reihe * 2.2;
    for (let i = 0; i < ecken.length; i++) {
      const [x1, z1] = ecken[i], [x2, z2] = ecken[(i + 1) % ecken.length];
      const l = Math.hypot(x2 - x1, z2 - z1), nx = (z2 - z1) / l, nz = -(x2 - x1) / l;   // nach außen
      for (let t = 1.2; t < l; t += 1.6) {
        const px = x1 + (x2 - x1) * t / l + nx * abstand, pz = z1 + (z2 - z1) * t / l + nz * abstand;
        plaetze.push({ x: px, y, z: pz, team: pz > 0 ? 'orange' : 'blau' });
      }
    }
  }
  // Tribünen-Stufen unter den Zuschauern (entlang derselben Kanten)
  const stufe = toon(0x2a3150), stufe2 = toon(0x353d62);
  for (let reihe = 0; reihe < 7; reihe++) {
    const abstand = 8 + reihe * 2.4, oben = 3 + reihe * 2.2 - 0.55;
    for (let i = 0; i < ecken.length; i++) {
      const [x1, z1] = ecken[i], [x2, z2] = ecken[(i + 1) % ecken.length];
      const l = Math.hypot(x2 - x1, z2 - z1), nx = (z2 - z1) / l, nz = -(x2 - x1) / l;
      const m = new THREE.Mesh(new THREE.BoxGeometry(l + abstand * 0.85, oben, 2.4), reihe % 2 ? stufe : stufe2);
      m.position.set((x1 + x2) / 2 + nx * abstand, oben / 2, (z1 + z2) / 2 + nz * abstand);
      m.rotation.y = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2; m.receiveShadow = true; arena.add(m);
    }
  }
  const fan = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 1.1, 0.5), new THREE.MeshToonMaterial(), plaetze.length);
  const farbenFan = [0xffd9b8, 0xe0a878, 0x8a5a3a, 0xffe0c8];
  const mat = new THREE.Matrix4(), col = new THREE.Color();
  plaetze.forEach((p, i) => {
    mat.makeTranslation(p.x, p.y, p.z); fan.setMatrixAt(i, mat);
    col.setHex(Math.random() < 0.6 ? TEAMFARBE[p.team] : farbenFan[i % 4]); fan.setColorAt(i, col);
    zuschauer.push({ ...p, phase: Math.random() * 6 });
  });
  arena.add(fan);
  arena.userData.fans = fan;
  // Flutlicht-Masten
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (BREIT + 30), z = sz * (LANG + 26);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 50, 8), toon(0x5a6070)); mast.position.set(x, 25, z); arena.add(mast);
    const kopf = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 1), leucht(0xfff6dd)); kopf.position.set(x, 50, z); kopf.lookAt(0, 0, 0); arena.add(kopf);
  }
})();
let jubel = 0;
function fansUpdate(dt) {
  const fan = arena.userData.fans; if (!fan) return;
  jubel = Math.max(0, jubel - dt * 0.25);
  const m = new THREE.Matrix4(), t = performance.now() / 1000;
  for (let i = 0; i < zuschauer.length; i += 1) {
    const p = zuschauer[i];
    const h = Math.abs(Math.sin(t * (3 + jubel * 6) + p.phase)) * (0.15 + jubel * 1.2);
    m.makeTranslation(p.x, p.y + h, p.z); fan.setMatrixAt(i, m);
  }
  fan.instanceMatrix.needsUpdate = true;
}

// =====================================================================
//  BOOST-KUGELN
// =====================================================================
const POLSTER = [];
(function boostPolster() {
  const gross = [[-40, 0], [40, 0], [-38, -60], [38, -60], [-38, 60], [38, 60]];
  const klein = [[0, -52], [0, 52], [-18, -31], [18, -31], [-18, 31], [18, 31], [-29, 0], [29, 0], [0, -18], [0, 18], [-34, -47], [34, -47], [-34, 47], [34, 47], [-13, -65], [13, -65], [-13, 65], [13, 65]];
  for (const [x, z] of gross) POLSTER.push({ x, z, gross: true });
  for (const [x, z] of klein) POLSTER.push({ x, z, gross: false });
  for (const P of POLSTER) {
    const g = new THREE.Group(); g.position.set(P.x, 0, P.z);
    const sockel = new THREE.Mesh(new THREE.CylinderGeometry(P.gross ? 1.6 : 1, P.gross ? 1.8 : 1.1, 0.25, 20), toon(0x3a3f55)); sockel.position.y = 0.12; g.add(sockel);
    const kugel = new THREE.Mesh(P.gross ? new THREE.SphereGeometry(0.9, 18, 14) : new THREE.CylinderGeometry(0.7, 0.7, 0.12, 16), leucht(0xffb13b));
    kugel.position.y = P.gross ? 1.6 : 0.32; g.add(kugel);
    arena.add(g); P.kugel = kugel; P.weg = 0;
  }
})();

// =====================================================================
//  BALL
// =====================================================================
const ball = { pos: new THREE.Vector3(0, BALL_R, 0), r: BALL_R, vel: new THREE.Vector3(), letzter: null, vorletzter: null, mesh: null, schatten: null, sichtbar: true };
(function baueBall() {
  const tex = leinwand(512, 256, (g, w, h) => {
    g.fillStyle = '#f2f4f8'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b3350';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = (i + (j % 2) * 0.5) * w / 6, y = (j + 0.5) * h / 3; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); } g.fill(); }
    g.strokeStyle = '#46e6ff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  });
  ball.mesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 32, 24), new THREE.MeshToonMaterial({ map: tex }));
  ball.mesh.castShadow = true; scene.add(ball.mesh);
  const leuchtring = new THREE.Mesh(new THREE.TorusGeometry(BALL_R * 1.02, 0.06, 8, 40), leucht(0x46e6ff)); ball.mesh.add(leuchtring);
  ball.schatten = new THREE.Mesh(new THREE.CircleGeometry(BALL_R, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  ball.schatten.rotation.x = -Math.PI / 2; scene.add(ball.schatten);
})();

// =====================================================================
//  AUTOS – drei eigene Modelle
// =====================================================================
// Echte Auto-Typen (ohne Marken). WICHTIG: Alle fahren gleich schnell und haben dieselbe
// Kollisions-Kiste (AUTO_H) – das Aussehen ist der einzige Unterschied. Keiner hat einen Vorteil!
const AUTO_TYPEN = { sportwagen: '🏎️ Sportwagen', gelaende: '🚙 Geländewagen', pickup: '🛻 Pickup', kombi: '🚗 Kombi', kleinwagen: '🚘 Kleinwagen', rallye: '🏁 Rallye-Auto' };
// Seitenprofile: [z (vorne +), y] – unten Karosserie bis zur Fensterlinie, darüber die Kabine (Glas)
const MODELLE = {
  sportwagen: { unten: -0.32, breit: 1.95, kBreit: 1.55, koerper: [[2.12, -0.3], [2.2, -0.04], [2.0, 0.08], [1.1, 0.18], [0.55, 0.24], [-1.4, 0.3], [-2.05, 0.32], [-2.18, 0.12], [-2.15, -0.3]], kabine: [[0.6, 0.22], [-0.1, 0.62], [-0.75, 0.62], [-1.7, 0.29]] },
  gelaende: { unten: -0.22, breit: 2.0, kBreit: 1.86, koerper: [[2.1, -0.22], [2.16, 0.3], [1.98, 0.42], [0.9, 0.46], [-2.02, 0.46], [-2.12, 0.38], [-2.12, -0.22]], kabine: [[0.88, 0.44], [0.42, 0.98], [-1.95, 0.98], [-2.04, 0.44]] },
  pickup: { unten: -0.22, breit: 2.0, kBreit: 1.84, koerper: [[2.12, -0.22], [2.18, 0.28], [1.98, 0.4], [0.95, 0.44], [-2.1, 0.44], [-2.14, -0.22]], kabine: [[0.9, 0.42], [0.45, 0.96], [-0.45, 0.96], [-0.55, 0.42]] },
  kombi: { unten: -0.3, breit: 1.95, kBreit: 1.7, koerper: [[2.12, -0.3], [2.2, 0.04], [1.95, 0.18], [0.8, 0.3], [-2.05, 0.32], [-2.15, 0.1], [-2.15, -0.3]], kabine: [[0.82, 0.28], [0.15, 0.78], [-1.85, 0.76], [-2.05, 0.31]] },
  kleinwagen: { unten: -0.3, breit: 1.9, kBreit: 1.68, koerper: [[1.98, -0.3], [2.04, 0.06], [1.8, 0.2], [1.05, 0.3], [-1.9, 0.33], [-2.0, 0.0], [-1.98, -0.3]], kabine: [[1.02, 0.28], [0.35, 0.86], [-1.55, 0.86], [-1.9, 0.35]] },
  rallye: { unten: -0.3, breit: 1.98, kBreit: 1.62, koerper: [[2.1, -0.3], [2.16, 0.04], [1.9, 0.17], [0.7, 0.3], [-1.92, 0.33], [-2.08, 0.12], [-2.06, -0.3]], kabine: [[0.72, 0.28], [0.1, 0.8], [-1.15, 0.8], [-1.82, 0.36]] },
};
// Feinschliff je Modell (abgeschaut bei echten Autos – aber ohne Marken!):
//  glatt = wie stark die Ecken abgerundet werden, schulter = Karosserie oben schmaler,
//  kabEin = Fenster neigen sich nach innen, rund = Bug/Heck von oben gesehen rund
const FORM = {
  sportwagen: { glatt: 0.25, iter: 3, schulter: 0.12, kabEin: 0.34, rund: 0.22, speichen: 10, sattel: 0xe02a2a, licht: 'schmal', rueck: 'balken', tueren: 2, auspuff: 4 },
  gelaende: { glatt: 0.1, iter: 2, schulter: 0.04, kabEin: 0.12, rund: 0.08, speichen: 6, sattel: 0x555a63, licht: 'rund', rueck: 'ecken', tueren: 4, auspuff: 1 },
  pickup: { glatt: 0.1, iter: 2, schulter: 0.04, kabEin: 0.12, rund: 0.07, speichen: 6, sattel: 0x555a63, licht: 'eckig', rueck: 'hoch', tueren: 4, auspuff: 1 },
  kombi: { glatt: 0.22, iter: 3, schulter: 0.08, kabEin: 0.24, rund: 0.16, speichen: 5, sattel: 0x555a63, licht: 'eckig', rueck: 'balken', tueren: 4, auspuff: 2 },
  kleinwagen: { glatt: 0.25, iter: 3, schulter: 0.07, kabEin: 0.2, rund: 0.2, speichen: 4, sattel: 0x555a63, licht: 'rund', rueck: 'ecken', tueren: 2, auspuff: 1 },
  rallye: { glatt: 0.2, iter: 3, schulter: 0.08, kabEin: 0.26, rund: 0.16, speichen: 6, sattel: 0xffcc33, licht: 'eckig', rueck: 'ecken', tueren: 2, auspuff: 1 },
};
const RAD_R = 0.42, RAD_Y = -0.13, RAD_Z = 1.3;
// Ecken rund machen (Chaikin): Anfang und Ende bleiben, wo sie sind
function glaetten(p, iter, r) {
  for (let n = 0; n < iter; n++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]];
      if (i > 0) q.push([a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]);
      if (i < p.length - 2) q.push([a[0] + (b[0] - a[0]) * (1 - r), a[1] + (b[1] - a[1]) * (1 - r)]);
    }
    q.push(p[p.length - 1]); p = q;
  }
  return p;
}
// Wo ist die Karosserie bei Höhe y ganz vorne (vorne=true) bzw. ganz hinten?
function zBeiY(p, y, vorne) {
  let best = null;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = [p[i], p[i + 1]];
    if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const z = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (best === null || (vorne ? z > best : z < best)) best = z; }
  }
  return best ?? (vorne ? Math.max(...p.map(q => q[0])) : Math.min(...p.map(q => q[0])));
}
function profilForm(punkte, unten, boegen) {
  const sh = new THREE.Shape(), letzter = punkte[punkte.length - 1];
  sh.moveTo(letzter[0], unten);
  if (boegen) for (const zc of [-RAD_Z, RAD_Z]) { sh.lineTo(zc - 0.54, unten); sh.absarc(zc, RAD_Y, 0.54, Math.PI, 0, true); sh.lineTo(zc + 0.54, unten); }
  for (const [z, y] of punkte) sh.lineTo(z, y);
  return sh;
}
// Breite je nach Höhe und Länge (so wird aus einem "Brett" eine echte Auto-Form)
function breitenFaktor(y, z, yA, yB, schulter, mz, hl, rund) {
  const t = clamp((y - yA) / (yB - yA), 0, 1), u = Math.abs(z - mz) / hl;
  let s = 1 - schulter * t * t;
  if (u > 0.7) { const w = (u - 0.7) / 0.3; s *= 1 - rund * w * w; }
  return s;
}
function ausziehen(form, breite, mat, fase, verzug) {
  const geo = new THREE.ExtrudeGeometry(form, { depth: breite - fase * 2, bevelEnabled: true, bevelThickness: fase, bevelSize: fase, bevelSegments: 3, curveSegments: 14 });
  geo.translate(0, 0, -(breite - fase * 2) / 2); geo.rotateY(-Math.PI / 2);
  if (verzug) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * verzug(p.getY(i), p.getZ(i))); geo.computeVertexNormals(); }
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m;
}
// Spiegelnde Umgebung für glänzenden Lack und Chrom (einmal berechnet)
let umgebung;
function umgebungHolen() {
  if (umgebung === undefined) { umgebung = null; try { if (renderer) { const pm = new THREE.PMREMGenerator(renderer); umgebung = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); } } catch (e) { umgebung = null; } }
  return umgebung;
}
const autoTeile = {};   // gemeinsame Formen für alle Autos (spart Speicher)
function reifenGeo() {
  if (autoTeile.reifen) return autoTeile.reifen;
  const pr = [[0.27, -0.165], [0.36, -0.17], [0.4, -0.155], [0.42, -0.11], [0.42, 0.11], [0.4, 0.155], [0.36, 0.17], [0.27, 0.165]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pr, 28); g.rotateZ(Math.PI / 2);
  return (autoTeile.reifen = g);
}
function baueAuto(typ, teamFarbe, kos) {
  const K = kosPruefen(kos), akzentFarbe = shopTeil('akzent', K.akzent)[3];
  const M = MODELLE[typ] || MODELLE.sportwagen, F = FORM[typ] || FORM.sportwagen, env = umgebungHolen();
  const g = new THREE.Group(), k = new THREE.Group(); g.add(k);
  const phys = (o) => new THREE.MeshPhysicalMaterial(Object.assign({ envMap: env, envMapIntensity: 0.9 }, o));
  const lack = phys({ color: teamFarbe, metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });
  if (K.muster !== 'keins') { lack.map = musterTextur(K.muster, teamFarbe, akzentFarbe); lack.color.set(0xffffff); }
  const akzentMat = phys({ color: akzentFarbe, metalness: 0.4, roughness: 0.3, clearcoat: 1 });
  const felgeMat = K.felge === 'regenbogen' ? new THREE.MeshNormalMaterial() : phys({ color: { chrom: 0xdfe4ea, schwarz: 0x222228, rot: 0xe02a2a, gold: 0xffcc33, neon: teamFarbe }[K.felge], metalness: K.felge === 'schwarz' ? 0.4 : 0.9, roughness: 0.18, emissive: K.felge === 'neon' ? teamFarbe : 0x000000, emissiveIntensity: 0.5 });
  const plastik = phys({ color: 0x1b1d22, roughness: 0.75, metalness: 0 });
  const klavierlack = phys({ color: 0x0c0d10, roughness: 0.15, metalness: 0.2, clearcoat: 1 });
  const glas = phys({ color: 0x0f1a28, roughness: 0.04, metalness: 0.6, envMapIntensity: 1.4 });
  const chrom = phys({ color: 0xe8ecf2, metalness: 1, roughness: 0.12 });
  const weiss = phys({ color: 0xf4f6fa, roughness: 0.5 });
  const gummi = phys({ color: 0x141417, roughness: 0.9 });
  const box = (b, h, t, mat, x, y, z, eltern = k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), mat); m.position.set(x, y, z); m.castShadow = true; eltern.add(m); return m; };
  const stab = (a, b, d, mat, eltern = k) => { const v = b.clone().sub(a), m = new THREE.Mesh(new THREE.BoxGeometry(d, d, v.length()), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b.x, b.y, b.z); eltern.add(m); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // --- Karosserie ---
  const koerper = glaetten(M.koerper, F.iter, F.glatt), kab = M.kabine, kabGlatt = glaetten(kab, 2, F.glatt * 0.6);
  const vorneZ = Math.max(...koerper.map(p => p[0])), hintenZ = Math.min(...koerper.map(p => p[0]));
  const mz = (vorneZ + hintenZ) / 2, hl = (vorneZ - hintenZ) / 2, obenY = Math.max(...koerper.map(p => p[1]));
  const fK = (y, z) => breitenFaktor(y, z, M.unten, obenY, F.schulter, mz, hl, F.rund);
  const halb = (y, z) => M.breit / 2 * fK(y, z);   // halbe Breite an dieser Stelle
  k.add(ausziehen(profilForm(koerper, M.unten, true), M.breit, lack, 0.08, fK));
  const kabUnten = kab[0][1], kabOben = kab[1][1], kabFak = y => (1 - F.kabEin * clamp((y - kabUnten) / (kabOben - kabUnten), 0, 1)) * (halb(kabUnten, mz) * 2 - 0.06) / M.kBreit;
  k.add(ausziehen(profilForm(kabGlatt, kabUnten, false), M.kBreit, glas, 0.05, (y) => kabFak(y)));
  const kabHalb = y => M.kBreit / 2 * kabFak(y);
  // Radkästen innen schwarz (man sieht nicht mehr durchs Auto)
  for (const zc of [-RAD_Z, RAD_Z]) for (const [mat, seite] of [[lack, THREE.FrontSide], [new THREE.MeshBasicMaterial({ color: 0x050506 }), THREE.BackSide]]) {
    const m2 = seite === THREE.FrontSide ? lack : mat; const rk = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.535, M.breit - 0.14, 20, 1, true, 0, Math.PI), m2.clone()); rk.material.side = seite; rk.rotation.z = Math.PI / 2; rk.position.set(0, RAD_Y, zc); k.add(rk);
  }   // Radkasten: außen Kotflügel-Wölbung in Wagenfarbe, innen schwarz
  // Dach in Wagenfarbe + Säulen (A vorne, B Mitte, C hinten) wie bei echten Autos
  const [d1, d2] = [kab[1], kab[2]], dachB = kabHalb(kabOben) * 2 + 0.03;
  const dach = box(dachB, 0.06, d1[0] - d2[0] + 0.12, typ === 'kleinwagen' ? akzentMat : lack, 0, kabOben + 0.02, (d1[0] + d2[0]) / 2);
  dach.scale.y = 1;
  for (const x of [-1, 1]) {
    stab(V(x * kabHalb(kabUnten), kabUnten, kab[0][0] - 0.03), V(x * kabHalb(kabOben), kabOben, d1[0]), 0.09, lack);   // A-Säule
    stab(V(x * (kabHalb(kabUnten) + 0.005), kabUnten + 0.005, kab[3][0] + 0.06), V(x * (kabHalb(kabOben) + 0.005), kabOben, d2[0] - 0.02), typ === 'kombi' || typ === 'gelaende' ? 0.12 : 0.22, lack);   // C-Säule
    const mitteZ = typ === 'sportwagen' ? null : (kab[0][0] * 0.45 + kab[3][0] * 0.55);
    if (mitteZ !== null) stab(V(x * (kabHalb(kabUnten) + 0.01), kabUnten, mitteZ), V(x * (kabHalb(kabOben) + 0.01), kabOben, mitteZ - 0.06), 0.08, klavierlack);   // B-Säule
    stab(V(x * (kabHalb(kabUnten) + 0.02), kabUnten + 0.02, kab[0][0] - 0.1), V(x * (kabHalb(kabUnten) + 0.02), kabUnten + 0.02, kab[3][0] + 0.15), 0.035, typ === 'sportwagen' || typ === 'rallye' ? klavierlack : chrom);   // Fensterleiste
    // Außenspiegel am Türeck
    const sx = x * (halb(kabUnten, kab[0][0]) + 0.08), sp = new THREE.Group(); sp.position.set(sx, kabUnten + 0.12, kab[0][0] - 0.22); k.add(sp);
    box(0.24, 0.14, 0.14, akzentFarbe === '#f4f6fa' ? lack : akzentMat, x * 0.07, 0, 0, sp); box(0.18, 0.1, 0.02, chrom, x * 0.07, 0, -0.075, sp); box(0.1, 0.04, 0.06, plastik, -x * 0.06, -0.03, 0.02, sp);
    // Türfugen, Türgriffe, Seitenschweller
    const tY = (M.unten + kabUnten) / 2 + 0.04, fx = y => x * (halb(y, 0) + 0.004);
    const fugen = F.tueren === 4 ? [kab[0][0] - 0.05, mitteZ ?? 0, kab[3][0] + 0.25] : [kab[0][0] - 0.05, kab[3][0] + 0.35];
    for (const z of fugen) { const f = box(0.01, kabUnten - M.unten - 0.12, 0.018, plastik, fx(tY), tY, z); f.position.x = x * (halb(tY, z) + 0.004); }
    for (const z of F.tueren === 4 ? [(fugen[0] + fugen[1]) / 2 - 0.15, (fugen[1] + fugen[2]) / 2 - 0.15] : [fugen[1] + 0.25]) box(0.03, 0.04, 0.24, typ === 'sportwagen' ? lack : chrom, x * (halb(kabUnten - 0.12, z) + 0.015), kabUnten - 0.12, z);
    box(0.08, 0.1, RAD_Z * 2 - 1.15, typ === 'gelaende' || typ === 'pickup' ? chrom : plastik, x * (M.breit / 2 - 0.02), M.unten + 0.06, 0);
  }
  // --- Gesicht: Scheinwerfer, Kühlergrill, Rücklichter ---
  const lichtY = M.koerper[1][1] - 0.02, vz = zBeiY(koerper, lichtY, true), hz = zBeiY(koerper, lichtY + 0.04, false);
  const weissLicht = new THREE.MeshBasicMaterial({ color: 0xfffbea }), tagLicht = new THREE.MeshBasicMaterial({ color: 0xdff3ff }), rotLicht = new THREE.MeshBasicMaterial({ color: 0xff1e2a }), rotDunkel = phys({ color: 0x5a0a10, roughness: 0.1, transmission: 0, clearcoat: 1 });
  for (const x of [-1, 1]) {
    const lx = x * (halb(lichtY, vz) - 0.34);
    if (F.licht === 'rund') {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 20), weissLicht); r.rotation.x = Math.PI / 2; r.position.set(lx, lichtY, vz - 0.02); k.add(r);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), chrom); ring.position.set(lx, lichtY, vz + 0.02); k.add(ring);
      box(0.12, 0.05, 0.04, tagLicht, lx - x * 0.27, lichtY - 0.1, vz - 0.03);   // Blinker/Tagfahrlicht
    } else {
      const schmal = F.licht === 'schmal';
      const gehaeuse = box(schmal ? 0.5 : 0.46, schmal ? 0.1 : 0.17, 0.08, klavierlack, lx, lichtY, vz - 0.03);
      gehaeuse.rotation.z = schmal ? -x * 0.12 : 0;
      box(schmal ? 0.46 : 0.42, 0.025, 0.02, tagLicht, 0, schmal ? -0.035 : 0.055, 0.04, gehaeuse);   // LED-Leiste
      for (const i of [0, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(schmal ? 0.035 : 0.05, 10, 8), weissLicht); l.position.set((i ? 0.1 : -0.06) * x, schmal ? 0.01 : -0.02, 0.04); gehaeuse.add(l); }
    }
    // Rücklichter
    if (F.rueck === 'hoch') { box(0.1, 0.42, 0.06, rotDunkel, x * (halb(lichtY, hz) - 0.05), lichtY + 0.08, hz + 0.01); box(0.06, 0.36, 0.02, rotLicht, x * (halb(lichtY, hz) - 0.05), lichtY + 0.08, hz - 0.03); }
    else { box(0.42, 0.14, 0.06, rotDunkel, x * (halb(lichtY + 0.06, hz) - 0.3), lichtY + 0.06, hz + 0.01); box(0.36, 0.035, 0.02, rotLicht, x * (halb(lichtY + 0.06, hz) - 0.3), lichtY + 0.07, hz - 0.03); }
  }
  if (F.rueck === 'balken') box(halb(lichtY, hz) * 2 - 0.7, 0.03, 0.03, rotLicht, 0, lichtY + 0.07, hz - 0.02);   // durchgehender Leuchtbalken
  // Kühlergrill je nach Auto
  const grillY = lichtY - (typ === 'sportwagen' ? 0.2 : 0.12), grillZ = zBeiY(koerper, grillY, true);
  if (typ === 'sportwagen') { box(1.3, 0.16, 0.06, plastik, 0, M.unten + 0.14, zBeiY(koerper, M.unten + 0.14, true) - 0.02); for (const x of [-1, 1]) box(0.32, 0.14, 0.06, plastik, x * 0.68, M.unten + 0.2, zBeiY(koerper, M.unten + 0.2, true) - 0.03); box(M.breit - 0.1, 0.03, 0.2, klavierlack, 0, M.unten + 0.01, vorneZ - 0.06); }
  else if (typ === 'gelaende' || typ === 'pickup') {
    const gb = typ === 'pickup' ? 1.2 : 0.9, gh = typ === 'pickup' ? 0.34 : 0.26;
    box(gb, gh, 0.06, klavierlack, 0, grillY + 0.06, grillZ - 0.01);
    const n = typ === 'pickup' ? 3 : 7;
    for (let i = 0; i < n; i++) typ === 'pickup' ? box(gb, 0.035, 0.04, chrom, 0, grillY + 0.06 - gh / 2 + (i + 0.5) * gh / n, grillZ + 0.03) : box(0.04, gh - 0.04, 0.04, chrom, -gb / 2 + (i + 0.5) * gb / n, grillY + 0.06, grillZ + 0.03);
    box(M.breit + 0.06, 0.2, 0.22, plastik, 0, M.unten + 0.12, vorneZ - 0.04); box(0.7, 0.06, 0.1, chrom, 0, M.unten + 0.06, vorneZ + 0.06);   // Rammschutz
    for (const x of [-0.5, 0.5]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), phys({ color: 0xd22, roughness: 0.4 })); h.position.set(x, M.unten + 0.06, vorneZ + 0.08); h.rotation.y = Math.PI / 2; k.add(h); }   // Abschlepphaken
  } else {
    const gb = typ === 'kleinwagen' ? 0.75 : 0.95;
    box(gb, 0.1, 0.06, klavierlack, 0, grillY + 0.02, grillZ - 0.01);
    box(gb * 1.15, 0.16, 0.06, plastik, 0, M.unten + 0.14, zBeiY(koerper, M.unten + 0.14, true) - 0.02);
    if (typ === 'kombi') box(gb, 0.02, 0.03, chrom, 0, grillY + 0.08, grillZ + 0.02);
  }
  // Nummernschilder (ohne echte Kennzeichen)
  const schild = leinwand(128, 32, (c, w, h) => { c.fillStyle = '#f4f4ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#2050c0'; c.fillRect(0, 0, 14, h); c.fillStyle = '#111'; c.font = 'bold 22px monospace'; c.textAlign = 'center'; c.fillText('TT-' + (100 + Math.floor(Math.random() * 900)), 70, 24); });
  const schildMat = new THREE.MeshBasicMaterial({ map: schild, color: 0xcccccc });
  const sV = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), schildMat); sV.position.set(0, M.unten + 0.3, zBeiY(koerper, M.unten + 0.3, true) + 0.015); k.add(sV);
  const sH = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), schildMat); sH.position.set(0, lichtY - 0.12, zBeiY(koerper, lichtY - 0.12, false) - 0.015); sH.rotation.y = Math.PI; k.add(sH);
  box(M.breit + 0.02, 0.18, 0.2, plastik, 0, M.unten + 0.1, hintenZ + 0.06);   // hintere Stoßstange
  box(M.breit - 0.3, 0.16, 3.2, plastik, 0, M.unten + 0.04, 0);   // Unterboden
  // --- Extras je Auto-Typ (nur Deko!) ---
  if (typ === 'sportwagen') {
    const fl = box(1.6, 0.03, 0.22, lack, 0, obenY + 0.05, hintenZ + 0.2); fl.rotation.x = -0.12;   // Abrisskante
    for (const x of [-1, 1]) { box(0.05, 0.18, 0.42, klavierlack, x * (halb(0.1, -0.4) + 0.005), 0.08, -0.35); }   // seitliche Lufteinlässe
    for (let i = 0; i < 5; i++) box(0.02, 0.12, 0.3, plastik, -0.5 + i * 0.25, M.unten + 0.03, hintenZ + 0.12);   // Diffusor-Finnen
    for (const x of [-1, 1]) box(0.08, 0.02, 0.5, klavierlack, x * 0.45, obenY - 0.02, vorneZ - 0.75);   // Hauben-Schlitze
  } else if (typ === 'gelaende') {
    for (const x of [-1, 1]) stab(V(x * 0.72, kabOben + 0.1, d1[0] - 0.1), V(x * 0.72, kabOben + 0.1, d2[0] + 0.05), 0.05, plastik);
    for (const z of [d1[0] - 0.3, (d1[0] + d2[0]) / 2, d2[0] + 0.3]) box(1.44, 0.035, 0.05, plastik, 0, kabOben + 0.12, z);   // Dachträger
    for (const zc of [-RAD_Z, RAD_Z]) for (const x of [-1, 1]) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 6, 20, Math.PI), plastik); v.position.set(x * (M.breit / 2 + 0.01), RAD_Y, zc); v.rotation.y = Math.PI / 2; k.add(v); }   // Kotflügel-Verbreiterung
    const ers = new THREE.Group(); ers.position.set(0, 0.25, hintenZ - 0.2); k.add(ers);   // Reserverad hinten
    const rr = new THREE.Mesh(reifenGeo(), gummi); rr.rotation.y = Math.PI / 2; ers.add(rr);
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 16), felgeMat); rf.rotation.x = Math.PI / 2; ers.add(rf);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), lack); hd.rotation.x = Math.PI / 2; hd.position.z = -0.16; ers.add(hd);
    for (const x of [-1, 1]) box(0.25, 0.05, 1.3, plastik, x * (M.breit / 2 + 0.06), M.unten + 0.06, 0);   // Trittbretter
  } else if (typ === 'pickup') {
    const ladeZ = (kab[3][0] + hintenZ) / 2, ladeL = kab[3][0] - hintenZ - 0.25;
    box(M.breit - 0.34, 0.02, ladeL, plastik, 0, obenY + 0.005, ladeZ - 0.02);   // offene Ladefläche
    box(M.breit - 0.34, 0.015, 0.04, chrom, 0, obenY + 0.01, hintenZ + 0.14);
    for (const x of [-1, 1]) box(0.06, 0.03, ladeL, plastik, x * (M.breit / 2 - 0.12), obenY + 0.02, ladeZ);   // Ladeflächen-Kanten
    for (const x of [-1, 1]) stab(V(x * 0.78, obenY, kab[3][0] - 0.15), V(x * 0.78, kabOben + 0.02, kab[3][0] - 0.15), 0.06, chrom);
    stab(V(-0.78, kabOben + 0.02, kab[3][0] - 0.15), V(0.78, kabOben + 0.02, kab[3][0] - 0.15), 0.06, chrom);   // Überrollbügel
    box(1.1, 0.28, 0.55, phys({ color: 0x8a6a40, roughness: 0.8 }), 0, obenY + 0.15, ladeZ - 0.1);   // Kiste
    box(0.12, 0.1, 0.22, chrom, 0, M.unten + 0.02, hintenZ - 0.1);   // Anhängerkupplung
    for (const zc of [-RAD_Z, RAD_Z]) for (const x of [-1, 1]) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.05, 6, 20, Math.PI), plastik); v.position.set(x * (M.breit / 2 + 0.005), RAD_Y, zc); v.rotation.y = Math.PI / 2; k.add(v); }
  } else if (typ === 'kombi') {
    for (const x of [-1, 1]) { stab(V(x * 0.68, kabOben + 0.07, d1[0] - 0.15), V(x * 0.68, kabOben + 0.07, d2[0] + 0.05), 0.045, chrom); for (const z of [d1[0] - 0.2, d2[0] + 0.1]) box(0.05, 0.07, 0.08, plastik, x * 0.68, kabOben + 0.04, z); }   // Dachreling
    box(0.9, 0.04, 0.3, lack, 0, kabOben + 0.01, d2[0] - 0.05).rotation.x = 0.15;   // kleiner Dachspoiler
  } else if (typ === 'kleinwagen') {
    const an = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), plastik); an.position.set(0, kabOben + 0.28, d2[0] + 0.1); an.rotation.x = -0.4; k.add(an);   // Antenne
  } else if (typ === 'rallye') {
    const fl = box(1.9, 0.05, 0.42, klavierlack, 0, kabOben - 0.05, hintenZ + 0.3); fl.rotation.x = -0.1;   // großer Heckflügel
    for (const x of [-1, 1]) box(0.05, 0.28, 0.24, klavierlack, x * 0.7, kabOben - 0.2, hintenZ + 0.3);
    for (const x of [-1, 1]) box(0.04, 0.3, 0.5, klavierlack, x * 0.95, kabOben - 0.05, hintenZ + 0.3);
    box(0.5, 0.12, 0.5, lack, 0, kabOben + 0.07, -0.35);   // Dach-Lufthutze
    const balken = box(1.3, 0.2, 0.12, klavierlack, 0, zBeiY(koerper, obenY - 0.05, true) > 0 ? obenY + 0.12 : obenY + 0.12, vorneZ - 0.55);
    for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xffeeaa })); l.rotation.x = Math.PI / 2; l.position.set(-0.48 + i * 0.32, 0, 0.07); balken.add(l); }   // Zusatzscheinwerfer
    const nummer = leinwand(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(1 + Math.floor(Math.random() * 99)), 64, 68); });
    for (const x of [-1, 1]) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshBasicMaterial({ map: nummer })); n.position.set(x * (halb(0.0, 0.1) + 0.02), 0.0, 0.1); n.rotation.y = x * Math.PI / 2; k.add(n); }
    for (const x of [-1, 1]) box(0.32, 0.3, 0.03, plastik, x * 0.78, M.unten - 0.04, -RAD_Z - 0.6);   // Schmutzfänger
    for (const zc of [-RAD_Z, RAD_Z]) for (const x of [-1, 1]) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.07, 6, 20, Math.PI), lack); v.position.set(x * (M.breit / 2 - 0.01), RAD_Y, zc); v.rotation.y = Math.PI / 2; k.add(v); }   // breite Backen
  }
  aufsatzBauen(K.aufsatz, k, akzentMat, lack, kabOben + 0.07, (d1[0] + d2[0]) / 2, hintenZ, teamFarbe);
  // --- Räder: Reifen mit runder Flanke, Felge mit Speichen, Bremsscheibe + Bremssattel ---
  const raeder = [], sattelMat = phys({ color: F.sattel, roughness: 0.35 }), scheibeMat = phys({ color: 0x8a8f98, metalness: 0.8, roughness: 0.4 });
  for (const [x, z] of [[-1, RAD_Z], [1, RAD_Z], [-1, -RAD_Z], [1, -RAD_Z]]) {
    const halter = new THREE.Group(); halter.position.set(x * (M.breit / 2 - 0.1), RAD_Y, z); k.add(halter);
    const dreh = new THREE.Group(); halter.add(dreh);
    const r = new THREE.Mesh(reifenGeo(), gummi); r.castShadow = true; dreh.add(r);
    const innen = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 20), plastik); innen.rotation.z = Math.PI / 2; dreh.add(innen);
    const scheibe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20), scheibeMat); scheibe.rotation.z = Math.PI / 2; scheibe.position.x = x * 0.05; dreh.add(scheibe);
    const sattel = box(0.08, 0.12, 0.16, sattelMat, x * 0.08, 0.16, -0.1 * Math.sign(z), halter); sattel.rotation.x = 0.5 * Math.sign(z);   // dreht sich nicht mit
    const lippe = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.022, 8, 28), felgeMat); lippe.rotation.y = Math.PI / 2; lippe.position.x = x * 0.15; dreh.add(lippe);
    const n = F.speichen, dick = n >= 10 ? 0.035 : n <= 4 ? 0.1 : 0.06;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, sp = box(0.04, 0.25, dick, felgeMat, x * 0.14, Math.cos(a) * 0.14, Math.sin(a) * 0.14, dreh); sp.rotation.x = a; }
    const kappe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 12), felgeMat); kappe.rotation.z = Math.PI / 2; kappe.position.x = x * 0.16; dreh.add(kappe);
    raeder.push({ halter, dreh, vorne: z > 0, r: RAD_R });
  }
  // Boost-Flamme + Auspuff
  const flamme = new THREE.Group(); flamme.position.set(0, M.unten + 0.15, hintenZ - 0.1); k.add(flamme);
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 12), new THREE.MeshBasicMaterial({ color: 0xffb13b, transparent: true, opacity: 0.85 })); f1.rotation.x = -Math.PI / 2; f1.position.z = -0.8; flamme.add(f1);
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.0, 10), leucht(0xffffff)); f2.rotation.x = -Math.PI / 2; f2.position.z = -0.5; flamme.add(f2);
  flamme.visible = false;
  const rohre = { 4: [-0.62, -0.46, 0.46, 0.62], 2: [-0.55, 0.55], 1: [0.55] }[F.auspuff];
  for (const x of rohre) { const rohr = new THREE.Mesh(new THREE.CylinderGeometry(typ === 'rallye' ? 0.1 : 0.06, 0.06, 0.25, 12, 1, true), chrom); rohr.material.side = THREE.DoubleSide; rohr.rotation.x = Math.PI / 2; rohr.position.set(x, M.unten + 0.08, hintenZ - 0.02); k.add(rohr); }
  return { g, k, raeder, flamme };
}

// =====================================================================
//  SPIELER & BOTS
// =====================================================================
const spiel = { zustand: 'titel', phase: 'anstoss', phaseT: 0, autos: [], tore: { blau: 0, orange: 0 }, zeit: 180, verlaengerung: false, pause: false, groesse: 2, skill: 1, effekte: [], zeitlupe: 1, kickoffNr: 0 };
let ich = null;
const STARTPLAETZE = { 1: [[-16, -47]], 2: [[-16, -47], [0, -68]], 3: [[-16, -47], [16, -47], [0, -68]],
  4: [[-16, -47], [16, -47], [0, -68], [-34, -60]], 5: [[-16, -47], [16, -47], [0, -68], [-34, -60], [34, -60]] };

function neuesAuto(team, typ, name, mensch, kos) {
  const ks = kosPruefen(kos), m = baueAuto(typ, TEAMFARBE[team], ks);
  scene.add(m.g);
  if (netz.aktiv) {   // online: Namensschild über dem Auto
    const tex = leinwand(256, 64, (g, w, h) => { g.font = 'italic bold 34px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(name, w / 2, h / 2); g.fillStyle = TEAMCSS[team]; g.fillText(name, w / 2, h / 2); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.scale.set(4.4, 1.1, 1); sp.renderOrder = 5; scene.add(sp); m.schild = sp;
  }
  const a = {
    team, typ, name, mensch, modell: m, kos: ks,
    pos: new THREE.Vector3(), vel: new THREE.Vector3(), q: new THREE.Quaternion(), yaw: 0, dreh: new THREE.Vector3(), f: new THREE.Vector3(0, 0, 1), n: new THREE.Vector3(0, 1, 0),
    boden: true, sprungT: 0, sprungDa: true, doppelDa: false, saltoT: 0, boost: 33, kaputt: 0, trefferCd: 0, lenkAnz: 0,
    ein: { gas: 0, lenk: 0, sprung: false, boost: false, drift: false, nick: 0, gier: 0, roll: 0 }, sprungAlt: false,
    bot: { denkT: 0, ziel: null, rolle: 'angriff' }, stat: { tore: 0, schuesse: 0, ballkontakte: 0 },
  };
  spiel.autos.push(a);
  return a;
}
function aufstellen(a, slot) {
  const [x, z] = STARTPLAETZE[spiel.groesse][slot], s = a.team === 'blau' ? 1 : -1;
  a.pos.set(x * s, AUTO_H.y * W.autoSkala, z * s); a.vel.set(0, 0, 0); a.dreh.set(0, 0, 0);
  a.yaw = Math.atan2(-a.pos.x, -a.pos.z); aufYaw(a);
  a.boden = true; a.saltoT = 0; a.doppelDa = false; a.sprungDa = true; a.boost = 33; a.kaputt = 0; a.modell.g.visible = true;
}
const vorne = a => new THREE.Vector3(0, 0, 1).applyQuaternion(a.q);
const _m4 = new THREE.Matrix4(), _x = new THREE.Vector3();
function ausrichten(a) {   // Drehung des Autos aus Fahrtrichtung f und Untergrund n
  _x.crossVectors(a.n, a.f);
  if (_x.lengthSq() < 1e-6) { a.f.set(0, 0, 1); _x.crossVectors(a.n, a.f); if (_x.lengthSq() < 1e-6) { a.f.set(1, 0, 0); _x.crossVectors(a.n, a.f); } }
  _x.normalize(); a.f.crossVectors(_x, a.n).normalize();
  a.q.setFromRotationMatrix(_m4.makeBasis(_x, a.n, a.f));
  if (Math.abs(a.f.x) + Math.abs(a.f.z) > 0.3) a.yaw = Math.atan2(a.f.x, a.f.z);
}
function aufYaw(a) { a.n.set(0, 1, 0); a.f.set(Math.sin(a.yaw), 0, Math.cos(a.yaw)); ausrichten(a); }
const oben = a => new THREE.Vector3(0, 1, 0).applyQuaternion(a.q);
const tempo = a => a.vel.length();

// =====================================================================
//  EINGABE: Tastatur + Gamepad
// =====================================================================
const tasten = {}, neu = {};
let ballKamera = true;
addEventListener('keydown', e => {
  if (!tasten[e.code]) neu[e.code] = true;
  tasten[e.code] = true;
  if (['Space', 'ShiftLeft', 'ShiftRight', 'ArrowUp', 'ArrowDown'].includes(e.code) && spiel.zustand === 'spiel') e.preventDefault();
  audioStart();
});
addEventListener('keyup', e => { tasten[e.code] = false; });
const maus = { links: false };
addEventListener('mousedown', e => { audioStart(); if (e.button === 0 && spiel.zustand === 'spiel' && !spiel.pause) maus.links = true; });
addEventListener('mouseup', e => { if (e.button === 0) maus.links = false; });
addEventListener('blur', () => { maus.links = false; for (const k in tasten) tasten[k] = false; });
addEventListener('contextmenu', e => { if (spiel.zustand === 'spiel') e.preventDefault(); });
let padAlt = {};
function spielerEingabe(a) {
  const e = a.ein;
  let gas = (tasten.KeyW || tasten.ArrowUp ? 1 : 0) - (tasten.KeyS || tasten.ArrowDown ? 1 : 0);
  let lenk = (tasten.KeyD || tasten.ArrowRight ? 1 : 0) - (tasten.KeyA || tasten.ArrowLeft ? 1 : 0);
  let sprung = !!tasten.Space, boost = !!(tasten.ShiftLeft || tasten.ShiftRight), drift = !!(maus.links || tasten.KeyX || tasten.ControlLeft);
  let roll = (tasten.KeyE ? 1 : 0) - (tasten.KeyQ ? 1 : 0), nick = gas;
  if (neu.KeyC) ballKamera = !ballKamera;
  // 🎮 Gamepad
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && [...pads].find(x => x);
  if (p) {
    const ax = x => Math.abs(x) > 0.15 ? x : 0, kn = i => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.3);
    const pg = (p.buttons[7] ? p.buttons[7].value : 0) - (p.buttons[6] ? p.buttons[6].value : 0);
    if (Math.abs(pg) > 0.05) gas = pg;
    if (ax(p.axes[0])) lenk = ax(p.axes[0]);
    if (ax(p.axes[1])) nick = -ax(p.axes[1]); else if (!tasten.KeyW && !tasten.KeyS) nick = 0;
    if (kn(0)) sprung = true; if (kn(1)) boost = true;
    if (kn(2)) { drift = true; if (!a.boden) { roll = lenk; } }
    if (kn(3) && !padAlt[3]) ballKamera = !ballKamera;
    if (kn(9) && !padAlt[9]) pausieren();
    padAlt = { 3: kn(3), 9: kn(9) };
  }
  // 📱 Handy: Joystick analog wie ein Gamepad-Stick (sanftes Lenken statt nur ganz links/rechts)
  const hs = window.Handy && Handy.aktiv && Handy.stick && Handy.stick.aktiv ? Handy.stick : null;
  if (hs) {
    const weich = v => { const b = Math.abs(v); return b < 0.12 ? 0 : Math.sign(v) * Math.min(1, (b - 0.12) / 0.7); };
    gas = -weich(hs.y); lenk = weich(hs.x); nick = gas;
    if (drift && !a.boden) roll = lenk;   // Drift-Knopf in der Luft = rollen (wie beim Gamepad)
  }
  Object.assign(e, { gas, lenk, sprung, boost, drift, nick, gier: drift && !a.boden && (p || hs) ? 0 : lenk, roll });
}

// =====================================================================
//  PHYSIK: AUTOS
// =====================================================================
const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), achse = new THREE.Vector3();
function drehLokal(q, wx, wy, wz, dt) {
  const w = Math.hypot(wx, wy, wz); if (w < 1e-6) return;
  tmpQ.setFromAxisAngle(achse.set(wx / w, wy / w, wz / w), w * dt); q.multiply(tmpQ); q.normalize();
}
function autoUpdate(a, dt, eingefroren) {
  const e = a.ein;
  a.trefferCd -= dt;
  if (a.kaputt > 0) {   // explodiert – wartet auf Neustart
    if (netz.gast) return;   // online entscheidet der Host, wo das Auto wieder auftaucht
    a.kaputt -= dt;
    if (a.kaputt <= 0) {
      const s = a.team === 'blau' ? -1 : 1;
      a.pos.set(rnd(-10, 10), AUTO_H.y * W.autoSkala, s * (LANG - 12)); a.vel.set(0, 0, 0); a.yaw = s < 0 ? 0 : Math.PI;
      aufYaw(a); a.boden = true; a.boost = 33; a.modell.g.visible = true;
    }
    return;
  }
  if (eingefroren) { a.vel.set(0, 0, 0); return; }
  const sprungKante = e.sprung && !a.sprungAlt; a.sprungAlt = e.sprung;
  const f = vorne(a);
  // Boost
  const boostet = e.boost && a.boost > 0;
  if (boostet && !W.boostFrei) { a.boost = Math.max(0, a.boost - BOOST_VERBRAUCH * dt); }
  a.boostet = boostet;
  if (a.boden) {
    // ---- Fahren (auf Boden, Rampe oder Wand) ----
    const n = a.n, rechts = new THREE.Vector3().crossVectors(a.f, n);
    let vf = a.vel.dot(a.f), vs = a.vel.dot(rechts);
    vf -= W.g * a.f.y * dt; vs -= W.g * rechts.y * dt;   // an der Wand zieht die Schwerkraft nach unten
    if (boostet) vf = Math.min(BOOST_V, vf + BOOST_ACC * dt);
    if (e.gas > 0.05) { if (vf < 0) vf = Math.min(0, vf + BREMS * dt); else if (vf < MAX_V) vf = Math.min(MAX_V, vf + ACC * e.gas * dt); }
    else if (e.gas < -0.05) { if (vf > 0) vf = Math.max(0, vf - BREMS * dt); else vf = Math.max(-RUECK_V, vf + ACC * e.gas * dt); }
    else if (!boostet) vf -= Math.sign(vf) * Math.min(Math.abs(vf), ROLL_BREMS * dt);
    if (vf > MAX_V && !boostet) vf = Math.max(MAX_V, vf - 8 * dt);
    vs *= Math.exp(-dt * (e.drift ? 1.6 : 11));
    const dreh = (e.drift ? 1.5 : 1) * (3.0 - 1.5 * Math.min(1, Math.abs(vf) / BOOST_V)) * Math.min(1, Math.abs(vf) / 4);
    const altF = a.f.clone(), altR = rechts.clone();
    a.f.applyAxisAngle(n, -e.lenk * dreh * Math.sign(vf || 1) * dt);
    ausrichten(a);
    rechts.crossVectors(a.f, n);
    if (e.drift && Math.abs(vf) > 5) {   // DRIFTEN: das Auto dreht sich, aber der Schwung will geradeaus → seitlich rutschen!
      a.vel.copy(altF).multiplyScalar(vf).addScaledVector(altR, vs);
      a.vel.addScaledVector(n, -a.vel.dot(n));
      if (Math.abs(vs) > 4 && Math.random() < dt * 30) a.driftRauch = true;
    } else a.vel.copy(a.f).multiplyScalar(vf).addScaledVector(rechts, vs);
    a.lenkAnz += (e.lenk - a.lenkAnz) * Math.min(1, dt * 10);
    if (sprungKante) {   // weg von der Fläche springen – auch von der Wand!
      a.vel.addScaledVector(n, SPRUNG * W.sprung); a.boden = false; a.sprungT = 0; a.doppelDa = true;
      SFX.sprung(lautVon(a.pos));
    }
  } else {
    // ---- In der Luft ----
    a.sprungT += dt;
    a.vel.y -= W.g * dt;
    if (boostet) a.vel.addScaledVector(f, BOOST_ACC * dt);
    if (a.saltoT > 0) {
      a.saltoT -= dt;
      drehLokal(a.q, a.dreh.x, a.dreh.y, a.dreh.z, dt);
      if (a.saltoT <= 0) a.dreh.set(0, 0, 0);
    } else {
      // Luftsteuerung: W/S nicken, A/D drehen, Q/E rollen
      const ziel = new THREE.Vector3(e.nick * 5.5, -e.gier * 4.5, e.roll * 5.5);
      a.dreh.lerp(ziel, Math.min(1, dt * 6));
      drehLokal(a.q, a.dreh.x, a.dreh.y, a.dreh.z, dt);
      if (sprungKante && a.doppelDa && a.sprungT < 1.6) {
        a.doppelDa = false;
        const richt = Math.hypot(e.gas, e.lenk);
        if (richt > 0.3) {
          // 🤸 Salto in die gedrückte Richtung
          const fl = new THREE.Vector3(f.x, 0, f.z);
          if (fl.lengthSq() < 0.04) fl.copy(oben(a)).setY(0);
          if (fl.lengthSq() < 0.04) fl.set(0, 0, 1);
          fl.normalize(); const r = new THREE.Vector3(-fl.z, 0, fl.x);
          const dir = fl.clone().multiplyScalar(e.gas).addScaledVector(r, e.lenk).normalize();
          a.vel.x += dir.x * SALTO; a.vel.z += dir.z * SALTO; a.vel.y *= 0.3;
          const w = Math.PI * 2 / SALTO_ZEIT;
          a.dreh.set(e.gas / richt * w, 0, e.lenk / richt * w);
          a.saltoT = SALTO_ZEIT;
          SFX.salto(lautVon(a.pos));
        } else { a.vel.y = Math.max(a.vel.y, 0) + DOPPEL * W.sprung; SFX.sprung(lautVon(a.pos)); }
      }
    }
  }
  const v = a.vel.length(); if (v > BOOST_V) a.vel.multiplyScalar(BOOST_V / v);
  a.pos.addScaledVector(a.vel, dt);
  autoFlaeche(a);
}
// Auto auf der Fläche halten, Landen, Runterfallen
const tmpN = new THREE.Vector3(), tmpN2 = new THREE.Vector3();
function autoFlaeche(a) {
  const p = a.pos, v = a.vel, H = AUTO_H.y * W.autoSkala;
  const d = feldAbstand(p.x, p.y, p.z);
  if (a.boden) {
    if (d > H + 0.9) { a.boden = false; a.sprungT = 0; a.doppelDa = true; return; }   // über eine Kante gefahren
    const n = feldNormale(p, tmpN);
    if (n.y < -0.5 || (n.y < 0.35 && tempo(a) < 5)) {   // an der Decke oder zu langsam an der Wand → runterfallen
      a.boden = false; a.sprungT = 0; a.doppelDa = true; p.addScaledVector(n, 0.15); v.addScaledVector(n, 2); return;
    }
    a.n.copy(n); p.addScaledVector(n, H - d);
    v.addScaledVector(n, -v.dot(n));
    ausrichten(a);
  } else if (d < H) {
    const n = feldNormale(p, tmpN);
    p.addScaledVector(n, H - d);
    const vn = v.dot(n);
    if (vn < 0) v.addScaledVector(n, -vn);
    if (n.y < -0.5) return;   // an die Decke gestoßen
    // Landung: immer auf die Räder (so ist es leichter)
    if (vn < -8) SFX.rumms(lautVon(p) * 0.6);
    a.n.copy(n);
    const f = vorne(a); f.addScaledVector(n, -f.dot(n));
    if (f.lengthSq() < 0.02) f.copy(v).addScaledVector(n, -v.dot(n));
    if (f.lengthSq() > 0.02) a.f.copy(f.normalize());
    ausrichten(a);
    a.dreh.set(0, 0, 0); a.saltoT = 0; a.boden = true;
  }
}

// =====================================================================
//  PHYSIK: BALL
// =====================================================================
const korbMitte = s => new THREE.Vector3(0, KORB_Y, s * (LANG - KORB_ABST));
function korbRing(b) {   // Ball prallt vom Ring ab (der Ring ist ein Kreis aus "Rohr")
  for (const s of [-1, 1]) {
    const c = korbMitte(s), dx = b.pos.x - c.x, dz = b.pos.z - c.z, h = Math.hypot(dx, dz);
    if (h < 1e-3 || Math.abs(b.pos.y - c.y) > W.ballR + KORB_DICKE + 0.5) continue;
    const q = new THREE.Vector3(c.x + dx / h * KORB_R, c.y, c.z + dz / h * KORB_R);
    const d = b.pos.clone().sub(q), l = d.length(), min = W.ballR + KORB_DICKE;
    if (l < min && l > 1e-4) {
      d.divideScalar(l); b.pos.addScaledVector(d, min - l);
      const vn = b.vel.dot(d); if (vn < 0) { b.vel.addScaledVector(d, -vn * 1.6); if (-vn > 5) SFX.rumms(lautVon(b.pos) * 0.7); }
    }
  }
}
function korbDurch(vorherY) {   // fällt der Ball von oben durch einen Ring? → welches Team bekommt den Punkt
  if (vorherY <= KORB_Y || ball.pos.y > KORB_Y || ball.vel.y >= 0) return null;
  for (const s of [-1, 1]) { const c = korbMitte(s); if (Math.hypot(ball.pos.x - c.x, ball.pos.z - c.z) < KORB_R - W.ballR * 0.3) return s > 0 ? 'blau' : 'orange'; }
  return null;
}
function ballUpdate(dt) {
  const b = ball, p = b.pos, v = b.vel;
  b.vorherY = p.y;
  v.y -= W.g * dt;
  v.multiplyScalar(1 - 0.03 * dt);
  const sp = v.length(); if (sp > BALL_MAX) v.multiplyScalar(BALL_MAX / sp);
  p.addScaledVector(v, dt);
  const r = W.ballR;
  let prall = 0;
  const d = feldAbstand(p.x, p.y, p.z);
  if (d < r) {
    const n = feldNormale(p, tmpN2);
    p.addScaledVector(n, r - d);
    if (n.y > 0.5) b.bodenNr = (b.bodenNr || 0) + 1;   // für das Luft-Dribbling: Ball war am Boden
    const vn = v.dot(n);
    if (vn < -3) {   // richtiger Aufprall: abprallen
      prall = -vn;
      let zurueck = -vn * W.prall; if (zurueck < 1.2 && n.y > 0.5) zurueck = 0;
      v.addScaledVector(n, -vn + zurueck);
    } else if (vn < 0) v.addScaledVector(n, -vn);   // nur rollen: der Kurve folgen, ohne Schwung zu verlieren
    const vt = v.clone().addScaledVector(n, -v.dot(n));   // rollen bremst ein bisschen
    v.addScaledVector(vt, -Math.min(1, 0.22 * dt));
  }
  if (prall > 6) SFX.rumms(lautVon(p) * Math.min(1, prall / 30));
  if (spiel.modus === 'korb') { korbRing(b); const t = korbDurch(b.vorherY); if (t) b.korbFuer = t; }
}
// Auto gegen Ball: Ball als Kugel, Auto als gedrehte Kiste
const invQ = new THREE.Quaternion();
function autoBall(a) {
  if (a.kaputt > 0 || !ball.sichtbar) return;
  if (a.pos.distanceTo(ball.pos) > W.ballR + 3 * W.autoSkala) return;
  invQ.copy(a.q).invert();
  const lokal = ball.pos.clone().sub(a.pos).applyQuaternion(invQ);
  const S = W.autoSkala, nah = new THREE.Vector3(clamp(lokal.x, -AUTO_H.x * S, AUTO_H.x * S), clamp(lokal.y, -AUTO_H.y * S, AUTO_H.y * S), clamp(lokal.z, -AUTO_H.z * S, AUTO_H.z * S));
  const d = lokal.clone().sub(nah), dist = d.length();
  // 🎩 Ball liegt (fast) auf dem Dach → Reibung: er fährt mit (so geht Dach-Dribbling!)
  if (a.boden && dist < W.ballR + 0.25 && lokal.y > AUTO_H.y * S && Math.abs(lokal.x) < AUTO_H.x * S && Math.abs(lokal.z) < AUTO_H.z * S) {
    const up = oben(a), rel = ball.vel.clone().sub(a.vel); rel.addScaledVector(up, -rel.dot(up));
    ball.vel.addScaledVector(rel, -0.2);
    if (a === ich) trickDach();
  }
  if (dist >= W.ballR) return;
  const n = (dist > 1e-4 ? d.divideScalar(dist) : new THREE.Vector3(0, 1, 0)).applyQuaternion(a.q);
  ball.pos.addScaledVector(n, W.ballR - dist + 0.01);
  const aufDach = a.boden && n.dot(oben(a)) > 0.8;   // 🎩 Ball liegt auf dem Dach → sanft tragen statt wegschubsen
  const vrel = ball.vel.clone().sub(a.vel), vn = vrel.dot(n);
  if (vn < 0 && a.trefferCd <= 0) {
    ball.vel.addScaledVector(n, -vn * (aufDach ? 1.25 : 1.55));
    const schub = Math.max(0, a.vel.dot(n));
    const richtung = aufDach ? n : n.clone().lerp(vorne(a), 0.3).normalize();
    ball.vel.addScaledVector(richtung, (aufDach ? 0.4 : 3) + schub * 0.45 + (a.saltoT > 0 ? 6 : 0));
    a.vel.addScaledVector(n, -schub * 0.15);
    if (ball.vel.length() > BALL_MAX) ball.vel.setLength(BALL_MAX);
    a.trefferCd = 0.08;
    const vorher = ball.letzter;
    if (ball.letzter !== a) { ball.vorletzter = ball.letzter; ball.letzter = a; }
    if (a === ich) trickBall(a, vorher);
    a.stat.ballkontakte++;
    a.info = (a.pos.y > HOCH - 6 || (a.boden && a.n.y < 0.5) ? 'w' : '') + (!a.boden && a.pos.y > 6 ? 'l' : '') + (a.saltoT > 0 ? 's' : '');
    const zielTor = new THREE.Vector3(0, 0, a.team === 'blau' ? LANG : -LANG);
    if (ball.vel.length() > 25 && ball.vel.clone().normalize().dot(zielTor.clone().sub(ball.pos).normalize()) > 0.85) a.stat.schuesse++;
    SFX.schuss(-vn + schub, lautVon(ball.pos));
    funken(ball.pos.clone().addScaledVector(n, -W.ballR), 0xffffff, Math.min(14, 3 + Math.floor(-vn / 4)));
  } else if (vn < 0) ball.vel.addScaledVector(n, -vn);
}
// Auto gegen Auto: anrempeln – oder mit Überschall EXPLODIEREN lassen 💥
function autoAuto(a, b) {
  if (a.kaputt > 0 || b.kaputt > 0) return;
  const d = b.pos.clone().sub(a.pos), l = d.length();
  const ab = 3 * W.autoSkala;
  if (l > ab || l < 1e-4) return;
  const n = d.divideScalar(l);
  if (!netz.gast) for (const [t, o, s] of [[a, b, 1], [b, a, -1]]) {
    if (t.team !== o.team && tempo(t) > SUPER_V && vorne(t).dot(n.clone().multiplyScalar(s)) > 0.6) { zerstoeren(o, t); return; }
  }
  const zuviel = ab - l;
  a.pos.addScaledVector(n, -zuviel / 2); b.pos.addScaledVector(n, zuviel / 2);
  const vn = b.vel.clone().sub(a.vel).dot(n);
  if (vn < 0) { a.vel.addScaledVector(n, vn * 0.7); b.vel.addScaledVector(n, -vn * 0.7); if (-vn > 8) SFX.rumms(lautVon(a.pos)); }
}
function zerstoeren(opfer, taeter) { ev('demo', opfer.id, taeter.id); }
function demoZeigen(oi, ti) {
  const opfer = spiel.autos[oi], taeter = spiel.autos[ti]; if (!opfer || !taeter) return;
  opfer.kaputt = 3; opfer.modell.g.visible = false; opfer.modell.flamme.visible = false;
  explosion(opfer.pos.clone(), TEAMFARBE[opfer.team], 40);
  SFX.bumm(lautVon(opfer.pos));
  ticker(`💥 ${taeter.name} ➜ ${opfer.name}`, taeter.team);
  if (opfer === ich) { meldung('💥 KAPUTT!', '#ff5a4a', 1.5); untermeldung('Gleich bist du wieder da …', 2.5); }
  if (taeter === ich && spiel.meine) { spiel.meine.demos++; erfolg('demo1'); if (spiel.meine.demos >= 3) erfolg('demo3'); }
}

// =====================================================================
//  EFFEKTE
// =====================================================================
const funkGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
function effekt(obj, life, upd) { scene.add(obj); spiel.effekte.push({ obj, t: 0, life, upd }); }
function funken(pos, farbe, n, kraft = 10) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(funkGeo, new THREE.MeshBasicMaterial({ color: farbe, transparent: true }));
    m.position.copy(pos);
    const v = new THREE.Vector3(rnd(-1, 1), rnd(0, 1.2), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.4, 1) * kraft);
    effekt(m, rnd(0.4, 0.9), (e, k, dt) => { m.position.addScaledVector(v, dt); v.y -= 20 * dt; m.rotation.x += dt * 8; m.material.opacity = 1 - k; });
  }
}
function explosion(pos, farbe, n) {
  funken(pos, farbe, n, 22); funken(pos, 0xffffff, n / 2, 16);
  const k = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: farbe, transparent: true }));
  k.position.copy(pos);
  effekt(k, 0.6, (e, t) => { k.scale.setScalar(1 + t * 9); k.material.opacity = 0.8 * (1 - t); });
}
function effekteUpdate(dt) {
  for (const e of spiel.effekte) { e.t += dt; e.upd(e, Math.min(1, e.t / e.life), dt); if (e.t >= e.life) { scene.remove(e.obj); if (e.obj.material) e.obj.material.dispose(); } }
  spiel.effekte = spiel.effekte.filter(e => e.t < e.life);
}
// Boost-Spur hinter schnellen Autos
const rauchGeo = new THREE.SphereGeometry(0.4, 8, 6);
function driftRauch(a) {
  for (const x of [-0.9, 0.9]) {
    const m = new THREE.Mesh(rauchGeo, new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.5, depthWrite: false }));
    m.position.copy(a.pos).addScaledVector(vorne(a), -1.4).addScaledVector(new THREE.Vector3().crossVectors(a.f, a.n), x).addScaledVector(a.n, -0.4);
    const v = a.n.clone().multiplyScalar(1.2 + Math.random());
    effekt(m, 0.8, (e, k, dt) => { m.position.addScaledVector(v, dt); m.scale.setScalar(1 + k * 3); m.material.opacity = 0.45 * (1 - k); });
  }
}
function spurUpdate(a, dt) {
  if (a.driftRauch) { a.driftRauch = false; if (a.kaputt <= 0) driftRauch(a); }
  if (a.kaputt > 0 || !(a.boostet || tempo(a) > SUPER_V)) return;
  a.spurT = (a.spurT || 0) - dt;
  if (a.spurT > 0) return;
  a.spurT = 0.03;
  spurPartikel(a.kos.spur, a.pos.clone().addScaledVector(vorne(a), -2.4 * W.autoSkala), a.team, tempo(a) > SUPER_V);
}

// =====================================================================
//  BOTS
// =====================================================================
function ballVorhersage(t) {   // Wo ist der Ball in t Sekunden? (einfach gerechnet, mit Bodensprüngen)
  const p = ball.pos.clone(), v = ball.vel.clone(), dt = 0.05;
  for (let s = 0; s < t; s += dt) {
    v.y -= W.g * dt; p.addScaledVector(v, dt);
    const d = feldAbstand(p.x, p.y, p.z);
    if (d < W.ballR) { const n = feldNormale(p, tmpV); p.addScaledVector(n, W.ballR - d); const vn = v.dot(n); if (vn < -3) v.addScaledVector(n, -vn * (1 + W.prall)); else if (vn < 0) v.addScaledVector(n, -vn); }
  }
  return p;
}
const B_SKILL = a => a.bot.skill !== undefined ? a.bot.skill : spiel.skill;
function fahreZu(a, ziel, S, eilig = true, stopp = false) {
  const e = a.ein, dx = ziel.x - a.pos.x, dz = ziel.z - a.pos.z, dist = Math.hypot(dx, dz);
  const zu = new THREE.Vector3(dx, (ziel.y || 0) - a.pos.y, dz); zu.addScaledVector(a.n, -zu.dot(a.n));   // Richtung auf der Fläche
  const diff = Math.atan2(new THREE.Vector3().crossVectors(a.f, zu).dot(a.n), a.f.dot(zu));
  e.lenk = clamp(-diff * 3, -1, 1);
  e.gas = stopp && dist < 4 ? 0 : 1;
  if (stopp && dist < 10) e.gas = dist / 10;
  e.drift = Math.abs(diff) > 1.3 && tempo(a) > 10;
  e.boost = S.boost && eilig && Math.abs(diff) < 0.25 && dist > 18 && a.boost > 10 && tempo(a) < BOOST_V * S.tempo;
  if (tempo(a) > MAX_V * S.tempo && !e.boost) e.gas = 0;
  return { dist, diff };
}
function rollenVerteilen(team) {
  const autos = spiel.autos.filter(a => a.team === team && !a.mensch && a.kaputt <= 0);
  const alle = spiel.autos.filter(a => a.team === team && a.kaputt <= 0);
  const eigenesTor = new THREE.Vector3(0, 0, team === 'blau' ? -LANG : LANG);
  const zeit = a => a.pos.distanceTo(ball.pos) / Math.max(10, tempo(a) + 5) + (a.mensch ? 0.3 : 0);
  const sortiert = [...alle].sort((x, y) => zeit(x) - zeit(y));
  const naechster = sortiert[0];
  for (const a of autos) a.bot.rolle = 'hilfe';
  const helfer = autos.filter(a => a !== naechster); helfer.sort((x, y) => x.pos.x - y.pos.x).forEach((a, i) => { a.bot.platz = i - (helfer.length - 1) / 2; });
  if (naechster && !naechster.mensch) naechster.bot.rolle = 'angriff';
  if (alle.length >= 2) {
    const torwart = [...autos].filter(a => a.bot.rolle !== 'angriff').sort((x, y) => x.pos.distanceTo(eigenesTor) - y.pos.distanceTo(eigenesTor))[0];
    if (torwart) torwart.bot.rolle = 'tor';
  }
  if (alle.length === 1 && autos[0]) autos[0].bot.rolle = 'angriff';
}
function botDenken(a, dt) {
  const S = SKILL[B_SKILL(a)], e = a.ein, B = a.bot;
  Object.assign(e, { gas: 0, lenk: 0, sprung: false, boost: false, drift: false, nick: 0, gier: 0, roll: 0 });
  if (a.kaputt > 0) return;
  const s = a.team === 'blau' ? 1 : -1;
  const gegnerTor = spiel.modus === 'korb' ? new THREE.Vector3(0, 0, s * (LANG - KORB_ABST + 3)) : new THREE.Vector3(0, 2, s * (LANG + 2)), eigenesTor = new THREE.Vector3(0, 0, -s * LANG);
  B.denkT -= dt;
  if (B.denkT <= 0 || !B.ballZiel) {
    B.denkT = S.denken;
    const t = clamp(a.pos.distanceTo(ball.pos) / Math.max(15, tempo(a) + 8), 0, 2);
    B.ballZiel = ballVorhersage(t);
    B.fehler = new THREE.Vector3(rnd(-1, 1), 0, rnd(-1, 1)).multiplyScalar(S.fehler);
  }
  const bz = B.ballZiel.clone().add(B.fehler);
  // In der Luft: Nase zum Ball und evtl. boosten (Profi-Bots fliegen!)
  if (!a.boden) {
    const f = vorne(a), zu = ball.pos.clone().sub(a.pos).normalize();
    const lokal = zu.clone().applyQuaternion(invQ.copy(a.q).invert());
    e.nick = clamp(-lokal.y * 3, -1, 1); e.gier = clamp(-lokal.x * 3, -1, 1);
    e.boost = B.fliegt && a.boost > 0 && f.dot(zu) > 0.8;
    if (B.saltoBereit && a.pos.distanceTo(ball.pos) < 4.5 && a.sprungT > 0.12 && a.sprungT < 1) { e.sprung = true; e.gas = 1; B.saltoBereit = false; }
    if (a.sprungT > 0.2 && a.sprungT < 0.3 && B.doppelSprung) e.sprung = true;
    return;
  }
  B.fliegt = false; B.doppelSprung = false;
  const zumTor = gegnerTor.clone().sub(bz).setY(0).normalize();
  if (B.rolle === 'angriff') {
    // Hinter den Ball fahren und ihn Richtung Tor schieben
    const hinter = bz.clone().addScaledVector(zumTor, -2.8); hinter.y = 0;
    const vorDemBall = a.pos.clone().sub(bz).setY(0).dot(zumTor) > 1;
    let ziel = hinter;
    if (vorDemBall) {   // falsche Seite: außen herum fahren
      const seite = Math.sign((a.pos.x - bz.x) || 1);
      ziel = bz.clone().addScaledVector(zumTor, -9); ziel.x += seite * 7;
    }
    const { dist, diff } = fahreZu(a, ziel, S, true);
    const ballDist = Math.hypot(ball.pos.x - a.pos.x, ball.pos.z - a.pos.z);
    if (!vorDemBall && ballDist < 14) e.boost = e.boost || (S.boost && Math.abs(diff) < 0.2 && a.boost > 0);
    // springen, wenn der Ball hoch ist
    if (ballDist < 6 && ball.pos.y > 3.2 && ball.pos.y < 8 && Math.abs(diff) < 0.6) { e.sprung = true; B.doppelSprung = ball.pos.y > 5.5; B.saltoBereit = S.salto && ball.pos.y < 5.5; }
    // Salto in den Ball
    else if (S.salto && ballDist < 7 && ball.pos.y < 3 && Math.abs(diff) < 0.25 && tempo(a) > 14 && !vorDemBall) { e.sprung = true; B.saltoBereit = true; }
    // Profi: Flugkopfball!
    else if (S.luft && ball.pos.y > 9 && ballDist < 16 && a.boost > 35 && Math.abs(diff) < 0.4 && ball.vel.y < 4) { e.sprung = true; B.fliegt = true; B.doppelSprung = true; }
  } else if (B.rolle === 'tor') {
    // Zwischen Ball und eigenem Tor bleiben
    const ziel = eigenesTor.clone().lerp(bz, 0.18); ziel.x = clamp(ziel.x, -TOR_B, TOR_B); ziel.z = -s * (LANG - 6);
    const gefahr = ball.pos.distanceTo(eigenesTor) < 36;
    if (gefahr) { const hinter = bz.clone().addScaledVector(zumTor, -2.5); fahreZu(a, hinter, S, true); }
    else {
      const { dist } = fahreZu(a, ziel, S, false, true);
      if (dist < 4) { const zuBall = Math.atan2(ball.pos.x - a.pos.x, ball.pos.z - a.pos.z); e.lenk = clamp(-winkelDiff(zuBall, a.yaw) * 2, -1, 1); e.gas = Math.abs(winkelDiff(zuBall, a.yaw)) > 0.4 ? 0.3 : 0; }
    }
    if (gefahr && ball.pos.y > 3 && a.pos.distanceTo(ball.pos) < 7) e.sprung = true;
  } else {
    // Helfer: etwas hinter dem Ball warten, Boost sammeln
    let ziel = bz.clone().addScaledVector(zumTor, -28); ziel.x = clamp(ziel.x * 0.6 + (B.platz || 0) * 17, -BREIT + 10, BREIT - 10); ziel.y = 0;
    ziel.z = clamp(ziel.z, -LANG + 8, LANG - 8);
    if (a.boost < 40) {
      const pad = POLSTER.filter(P => P.gross && P.weg <= 0).sort((x, y) => Math.hypot(x.x - a.pos.x, x.z - a.pos.z) - Math.hypot(y.x - a.pos.x, y.z - a.pos.z))[0];
      if (pad && Math.hypot(pad.x - a.pos.x, pad.z - a.pos.z) < 38) ziel = new THREE.Vector3(pad.x, 0, pad.z);
    }
    fahreZu(a, ziel, S, false, true);
  }
}

// =====================================================================
//  SPIELABLAUF
// =====================================================================
let meldungT = 0, untermeldungT = 0;
function meldung(text, farbe = '#fff', dauer = 1.2) { const m = $('meldung'); m.textContent = text; m.style.color = farbe; m.style.opacity = 1; meldungT = dauer; }
function untermeldung(text, dauer = 2) { $('untermeldung').textContent = text; untermeldungT = dauer; }
function ticker(text, team) {
  const el = document.createElement('div'); el.className = 'tick'; el.style.color = TEAMCSS[team] || '#fff'; el.textContent = text;
  $('ticker').prepend(el); setTimeout(() => el.remove(), 5000);
}
// Liste aller Autos bauen: erst die Menschen, dann mit Bots auffüllen
function autoListe(menschen, groesse) {
  const namen = [...BOT_NAMEN].sort(() => Math.random() - 0.5), typen = Object.keys(AUTO_TYPEN), liste = [];
  for (const team of ['blau', 'orange']) {
    const hier = menschen.filter(m => m.team === team);
    for (let i = 0; i < Math.max(groesse, hier.length); i++) {
      if (hier[i]) liste.push({ team, typ: hier[i].typ, name: hier[i].name, wer: hier[i].wer, kos: kosPruefen(hier[i].kos) });
      else liste.push({ team, typ: typen[Math.floor(Math.random() * typen.length)], name: namen.pop() || 'Bot', wer: 'bot', kos: zufallsKos() });
    }
  }
  return liste;
}
function neuesSpiel() {   // offline gegen Bots
  const groesse = +$('wahlModus').value;
  spielStarten({ liste: autoListe([{ team: 'blau', typ: $('wahlAuto').value, name: 'Du', wer: 'ich', kos: profil.aus }], groesse), groesse, zeit: +$('wahlZeit').value, skill: +$('wahlBots').value, modus: $('wahlSpielmodus').value }, 'ich');
}
function spielStarten(cfg, meinWer) {
  comboEnde();
  for (const a of spiel.autos) { scene.remove(a.modell.g); if (a.modell.schild) scene.remove(a.modell.schild); }
  for (const e of spiel.effekte) scene.remove(e.obj);
  Object.assign(spiel, { autos: [], effekte: [], tore: { blau: 0, orange: 0 }, verlaengerung: false, pause: false, zeitlupe: 1, kickoffNr: 0 });
  spiel.groesse = clamp(+cfg.groesse || 2, 1, 5); spiel.zeit = +cfg.zeit || 180; spiel.skill = clamp(+cfg.skill || 0, 0, 2);
  trainingAufraeumen(); replayStoppen(); $('replayBanner').classList.add('versteckt');
  spiel.modus = ['fussball', 'korb', 'chaos'].includes(cfg.modus) ? cfg.modus : 'fussball';
  toreOffen = spiel.modus !== 'korb'; arena.userData.torGruppe.visible = toreOffen; arena.userData.korbGruppe.visible = !toreOffen;
  weltSetzen(null); spiel.chaosT = 12; spiel.letztesChaos = null;
  spiel.stilSpiel = 0; trick.session = {}; trickReset(); $('trickBox').innerHTML = ''; $('comboAnz').textContent = ''; $('freestyleHilfe').classList.add('versteckt');
  spiel.meine = { tore: 0, demos: 0 }; spiel.turnierAktiv = false; spiel.nochmal = null; ball.korbFuer = null;
  $('tafelText').textContent = { fussball: '', korb: '🏀 KORB-BALL', chaos: '🎲 CHAOS' }[spiel.modus];
  ich = null;
  cfg.liste.forEach((c, i) => {
    const a = neuesAuto(c.team === 'orange' ? 'orange' : 'blau', AUTO_TYPEN[c.typ] ? c.typ : 'sportwagen', String(c.name).slice(0, 12), c.wer !== 'bot', c.kos);
    a.id = i; a.wer = c.wer; if (c.skill !== undefined) a.bot.skill = clamp(c.skill | 0, 0, 3);
    if (c.wer === meinWer) ich = a;
  });
  if (!ich) ich = spiel.autos[0];
  for (const P of POLSTER) P.weg = 0;
  spiel.zustand = 'spiel';
  for (const id of ['titel', 'ende', 'online', 'lobby', 'pause', 'garage', 'erfolge', 'turnier', 'trainingMenue', 'trickBuch']) $(id).classList.add('versteckt');
  $('hud').classList.remove('versteckt');
  $('ticker').innerHTML = '';
  netz.verlauf = []; netz.sendZeiten.clear();
  musikSpielen('vollgas');
  if (netz.gast) { alleAufstellen(); spiel.phase = 'anstoss'; spiel.phaseT = 3; }
  else anstoss();
}
function alleAufstellen() {
  ['blau', 'orange'].forEach(t => spiel.autos.filter(a => a.team === t).forEach((a, i) => aufstellen(a, Math.min(i, spiel.groesse - 1))));
  // mehr Menschen als Plätze (z. B. 4 Freunde gegen 2 Bots)? Dann etwas daneben aufstellen
  ['blau', 'orange'].forEach(t => spiel.autos.filter(a => a.team === t).forEach((a, i) => { if (i >= spiel.groesse) a.pos.x += (a.team === 'blau' ? 1 : -1) * (6 + 6 * (i - spiel.groesse)); }));
  ball.pos.set(0, W.ballR, 0); ball.vel.set(0, 0, 0); ball.letzter = ball.vorletzter = null; ball.sichtbar = true; ball.mesh.visible = true;
}
function anstoss() {
  alleAufstellen();
  spiel.phase = 'anstoss'; spiel.phaseT = 3; spiel.zeitlupe = 1; spiel.kickoffNr++; trickReset();
  rollenVerteilen('blau'); rollenVerteilen('orange');
  ev('zahl', 3);
}
function torGefallen(team) {
  const schuetze = ball.letzter && ball.letzter.team === team ? ball.letzter : (ball.vorletzter && ball.vorletzter.team === team ? ball.vorletzter : null);
  spiel.tore[team]++;
  if (schuetze) schuetze.stat.tore++;
  for (const a of spiel.autos) {   // Druckwelle schubst die Autos weg
    const d = a.pos.clone().sub(ball.pos); const l = d.length();
    if (l < 25 && a.kaputt <= 0) { a.vel.addScaledVector(d.normalize(), (25 - l) * 1.4); a.vel.y += (25 - l) * 0.5; a.boden = false; }
  }
  spiel.phase = 'tor'; spiel.phaseT = 3.2; spiel.zeitlupe = 0.35;
  const r2 = x => Math.round(x * 100) / 100;
  ev('tor', team, schuetze ? schuetze.id : -1, r2(ball.pos.x), r2(ball.pos.y), r2(ball.pos.z), spiel.tore.blau, spiel.tore.orange, schuetze && schuetze === ball.letzter ? schuetze.info || '' : '');
}
function torZeigen(team, si, x, y, z, tb, to, flags = '') {
  const schuetze = spiel.autos[si], stil = schuetze ? schuetze.kos.explo : 'standard', korb = spiel.modus === 'korb';
  spiel.tore.blau = tb; spiel.tore.orange = to;
  torExplosion(stil, new THREE.Vector3(x, y, z), TEAMFARBE[team]);
  replay.tor = { pos: new THREE.Vector3(x, y, z), team, stil };
  if (schuetze && schuetze === ich && ich.team === team) {   // 🏅 Erfolge für dein Tor
    spiel.meine.tore++; erfolg('erstesTor'); if (spiel.meine.tore >= 3) erfolg('hattrick');
    if (String(flags).includes('w')) erfolg('deckenTor'); if (String(flags).includes('s')) erfolg('saltoTor'); if (String(flags).includes('l')) erfolg('flugTor');
    if (korb) erfolg('korb');
    trickMachen('tor');
    if (trick.uhr - trick.schussUhr < 6 && Math.sign(trick.schussZ) === -Math.sign(z)) trickMachen('fernschuss');
  }
  ball.sichtbar = false; ball.mesh.visible = false;
  const wir = team === ich.team;
  torSound(wir); jubel = 1;
  meldung(wir ? (korb ? '🏀 KORB! 🏀' : '⚽ TOR! ⚽') : (korb ? '😱 GEGNER-KORB!' : '😱 GEGENTOR!'), TEAMCSS[team], 2.5);
  untermeldung(schuetze ? (schuetze === ich ? 'DU hast getroffen!' : `${schuetze.name} hat getroffen!`) : `Tor für ${TEAMNAME[team]}!`, 3);
  ticker(`⚽ ${schuetze ? schuetze.name : TEAMNAME[team]} – ${tb}:${to}`, team);
}
function spielEnde() {
  ev('ende', spiel.tore.blau, spiel.tore.orange, spiel.autos.map(a => [a.stat.tore, a.stat.schuesse, a.stat.ballkontakte]));
  if (netz.host) { hostSenden(); netz.laeuft = false; }
}
function endeZeigen(b, o, stats) {
  comboEnde();
  spiel.zustand = 'ende'; spiel.phase = 'ende';
  stats.forEach((st, i) => { const a = spiel.autos[i]; if (a && Array.isArray(st)) Object.assign(a.stat, { tore: +st[0] || 0, schuesse: +st[1] || 0, ballkontakte: +st[2] || 0 }); });
  spiel.tore.blau = b; spiel.tore.orange = o;
  const meinTeam = ich ? ich.team : 'blau', meine = meinTeam === 'blau' ? b : o, deren = meinTeam === 'blau' ? o : b, sieg = meine > deren;
  $('endeText').textContent = sieg ? '🏆 GEWONNEN! 🏆' : '💥 VERLOREN';
  $('endeText').style.color = sieg ? '#ffd23f' : '#ff7a6a';
  const zeile = a => `<span style="color:${TEAMCSS[a.team]}">${a.name}</span>: ⚽ ${a.stat.tore} · 🎯 ${a.stat.schuesse} Schüsse · 👟 ${a.stat.ballkontakte} Ballkontakte`;
  const bester = [...spiel.autos].sort((x, y) => (y.stat.tore * 100 + y.stat.schuesse * 20 + y.stat.ballkontakte) - (x.stat.tore * 100 + x.stat.schuesse * 20 + x.stat.ballkontakte))[0];
  $('endeStats').innerHTML = `<span style="color:${TEAMCSS.blau}">Blau ${b}</span> : <span style="color:${TEAMCSS.orange}">${o} Orange</span><br><br>${spiel.autos.map(zeile).join('<br>')}<br><br>⭐ Bester Spieler: <b>${bester.name}</b>` + belohnung(sieg, meine, deren);
  $('ende').classList.remove('versteckt'); $('hud').classList.add('versteckt');
  if (sieg) { jubel = 1; for (let i = 0; i < 6; i++) setTimeout(() => explosion(new THREE.Vector3(rnd(-40, 40), rnd(12, 28), rnd(-52, 52)), [0xffd23f, 0x2f8fff, 0xff8a1f][i % 3], 30), i * 300); }
  const st = statistikLaden(); st.spiele++; if (sieg) st.siege++; st.tore += ich.stat.tore; statistikSpeichern(st);
  SFX.pfiff();
  musikSpielen(null); if (sieg) siegMelodie(); else niederlageMelodie();
  setTimeout(() => { if (spiel.zustand === 'ende') musikSpielen('menue'); }, 3500);
  // Knöpfe am Ende: online geht's zurück in den Raum
  $('nochmal').classList.toggle('versteckt', netz.gast);
  $('nochmal').textContent = netz.host ? 'ZURÜCK IN DEN RAUM' : spiel.turnierAktiv ? (sieg && spiel.turnier.runde < 4 ? `WEITER ➜ ${TURNIER[spiel.turnier.runde][0].toUpperCase()}` : 'ZUM TURNIER') : 'NOCHMAL';
  if (spiel.turnierAktiv && spiel.turnier.runde >= 4) { $('endeText').textContent = '🏆 TURNIERSIEGER! 🏆'; menge(5, 0.35); }
  profilZeigen();
  $('menue').textContent = netz.aktiv ? 'Raum verlassen' : 'Zum Menü';
  if (netz.gast) $('endeStats').innerHTML += '<br><br><i>Warte, bis der Host weitermacht …</i>';
}
function statistikLaden() { try { return Object.assign({ spiele: 0, siege: 0, tore: 0 }, JSON.parse(localStorage.getItem('turbotor-statistik') || '{}')); } catch (e) { return { spiele: 0, siege: 0, tore: 0 }; } }
function statistikSpeichern(s) { try { localStorage.setItem('turbotor-statistik', JSON.stringify(s)); } catch (e) { /* egal */ } }
function statistikZeigen() { const s = statistikLaden(); $('statistik').textContent = s.spiele ? `🏆 ${s.siege} Siege aus ${s.spiele} Spielen · ⚽ ${s.tore} eigene Tore` : ''; }

function phaseUpdate(dt) {
  if (spiel.phase === 'anstoss') {
    const vorher = Math.ceil(spiel.phaseT);
    spiel.phaseT -= dt;
    if (spiel.phaseT <= 0) { spiel.phase = 'spiel'; ev('los'); }
    else if (Math.ceil(spiel.phaseT) !== vorher) ev('zahl', Math.ceil(spiel.phaseT));
  } else if (spiel.phase === 'spiel') {
    if (spiel.training) { trainingUpdate(dt); return; }
    chaosUpdate(dt);
    if (!spiel.verlaengerung) {
      spiel.zeit -= dt;
      if (spiel.zeit <= 0) {
        spiel.zeit = 0;
        if (spiel.tore.blau === spiel.tore.orange) { spiel.verlaengerung = true; ev('ot'); }
        else { spielEnde(); return; }
      }
    } else spiel.zeit += dt;
    // Tor? (bzw. Korb)
    if (spiel.modus === 'korb') { if (ball.korbFuer) { const t = ball.korbFuer; ball.korbFuer = null; torGefallen(t); } }
    else if (Math.abs(ball.pos.z) > LANG + W.ballR) torGefallen(ball.pos.z > 0 ? 'blau' : 'orange');
  } else if (spiel.phase === 'tor') {
    spiel.phaseT -= dt / Math.max(0.01, spiel.zeitlupe);
    spiel.zeitlupe = Math.min(1, spiel.zeitlupe + dt * 0.6);
    if (spiel.phaseT <= 0) {
      if (replay.frames.length >= 15) { spiel.phase = 'wiederholung'; spiel.phaseT = REPLAY_DAUER; spiel.zeitlupe = 1; ev('wdh'); }
      else if (spiel.verlaengerung || (spiel.zeit <= 0)) spielEnde(); else anstoss();
    }
  } else if (spiel.phase === 'wiederholung') {
    spiel.phaseT -= dt;
    if (spiel.phaseT <= 0) { replayStoppen(); if (spiel.verlaengerung || (spiel.zeit <= 0)) spielEnde(); else anstoss(); }
  }
}
function polsterUpdate(dt) {
  for (const P of POLSTER) {
    if (P.weg > 0) { if (!netz.gast) P.weg -= dt; P.kugel.visible = P.weg <= 0; continue; }
    P.kugel.visible = true;
    P.kugel.rotation.y += dt * 2; if (P.gross) P.kugel.position.y = 1.6 + Math.sin(performance.now() / 300 + P.x) * 0.2;
    if (netz.gast) continue;
    for (const a of spiel.autos) {
      if (a.kaputt > 0 || a.boost >= 100 || a.pos.y > 3) continue;
      if (Math.hypot(a.pos.x - P.x, a.pos.z - P.z) < (P.gross ? 2.6 : 1.8)) {
        a.boost = Math.min(100, a.boost + (P.gross ? 100 : 12)); P.weg = P.gross ? 10 : 4; P.kugel.visible = false;
        ev('kugel', a.id, P.gross ? 1 : 0);
        break;
      }
    }
  }
}

// =====================================================================
//  ANZEIGE, KAMERA, MODELLE
// =====================================================================
function modelleUpdate(dt) {
  for (const a of spiel.autos) {
    const m = a.modell;
    if (m.schild) { m.schild.visible = a !== ich && a.kaputt <= 0; m.schild.position.set(a.pos.x, a.pos.y + 2.6, a.pos.z); }
    if (a.kaputt > 0) continue;
    m.g.position.copy(a.pos); m.g.quaternion.copy(a.q); m.g.scale.setScalar(W.autoSkala);
    const vf = a.vel.dot(vorne(a));
    for (const r of m.raeder) { r.dreh.rotation.x += vf * dt / r.r; if (r.vorne) r.halter.rotation.y = -a.lenkAnz * 0.45; }
    m.flamme.visible = !!a.boostet;
    if (a.boostet) m.flamme.scale.set(1, 1, 0.8 + Math.random() * 0.5);
    m.k.position.y = a.boden ? Math.sin(performance.now() / 60 + a.pos.x) * 0.015 * Math.min(1, tempo(a) / 10) : 0;
    spurUpdate(a, dt);
  }
  ball.mesh.position.copy(ball.pos);
  const v = Math.hypot(ball.vel.x, ball.vel.z);
  if (v > 0.1) { achse.set(ball.vel.z, 0, -ball.vel.x).normalize(); ball.mesh.rotateOnWorldAxis(achse, v * dt / W.ballR); }
  ball.mesh.scale.setScalar(W.ballR / BALL_R);
  ball.schatten.position.set(ball.pos.x, 0.03, ball.pos.z);
  ball.schatten.scale.setScalar(clamp(1.2 - ball.pos.y / 25, 0.35, 1.2) * W.ballR / BALL_R);
  ball.schatten.visible = ball.sichtbar && Math.abs(ball.pos.z) < LANG + TOR_T;
}
const kamZiel = new THREE.Vector3(), kamBlick = new THREE.Vector3(0, 0, 0);
function kameraUpdate(dt) {
  if (!ich) return;
  const a = ich;
  let pos, blick;
  if (ballKamera && ball.sichtbar) {
    const zu = ball.pos.clone().sub(a.pos); zu.y = 0; if (zu.lengthSq() < 0.01) zu.set(0, 0, 1); zu.normalize();
    pos = a.pos.clone().addScaledVector(zu, -10); pos.y = a.pos.y + 4.2;
    blick = a.pos.clone().lerp(ball.pos, 0.35); blick.y = Math.max(blick.y, a.pos.y) + 1.2;
  } else {
    const f = a.boden ? new THREE.Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)) : (a.vel.lengthSq() > 4 ? a.vel.clone().setY(0).normalize() : new THREE.Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)));
    pos = a.pos.clone().addScaledVector(f, -10); pos.y = a.pos.y + 4;
    blick = a.pos.clone().addScaledVector(f, 5); blick.y += 1.3;
  }
  // nicht durch die Wände/Boden
  pos.x = clamp(pos.x, -BREIT - 6, BREIT + 6); pos.z = clamp(pos.z, -LANG - TOR_T, LANG + TOR_T); pos.y = clamp(pos.y, 1.5, HOCH + 4);
  kamZiel.lerp(pos, Math.min(1, dt * 7)); kamBlick.lerp(blick, Math.min(1, dt * 9));
  kamera.position.copy(kamZiel); kamera.lookAt(kamBlick);
  const fov = 74 + clamp(tempo(a) / BOOST_V, 0, 1) * 14;
  if (Math.abs(kamera.fov - fov) > 0.1) { kamera.fov += (fov - kamera.fov) * Math.min(1, dt * 4); kamera.updateProjectionMatrix(); }
}
const uhr = t => { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function hudUpdate(dt) {
  $('toreBlau').textContent = spiel.tore.blau; $('toreOrange').textContent = spiel.tore.orange;
  $('uhr').textContent = spiel.verlaengerung ? '+' + uhr(spiel.zeit) : uhr(spiel.zeit);
  $('uhr').classList.toggle('ot', spiel.verlaengerung);
  const b = Math.round(ich.boost);
  $('boostZahl').textContent = b;
  $('boostRing').style.strokeDasharray = `${207 * b / 100} 276.5`;
  $('boostRing').style.stroke = b > 60 ? '#ffb13b' : b > 25 ? '#ffd23f' : '#ff5a4a';
  const kmh = Math.round(tempo(ich) * 3.6);
  $('tempo').innerHTML = `${kmh} <small>km/h${tempo(ich) > SUPER_V ? ' ⚡ ÜBERSCHALL' : ''}</small>`;
  $('kamera').textContent = (ballKamera ? '📷 Ball-Kamera' : '📷 Auto-Kamera') + ' (C) · ' + (musik.an ? '🎵' : '🔇') + ' Musik (M)';
  if (meldungT > 0) { meldungT -= dt; if (meldungT <= 0) $('meldung').style.opacity = 0; }
  if (untermeldungT > 0) { untermeldungT -= dt; if (untermeldungT <= 0) $('untermeldung').textContent = ''; }
  $('chaosAnzeige').classList.toggle('versteckt', !spiel.chaos);
  if (spiel.chaos) $('chaosAnzeige').textContent = CHAOS[spiel.chaos][0] + (netz.gast ? '' : ' ' + Math.max(0, Math.ceil(spiel.chaosT)) + ' s');
  if (spiel.training) {
    const tr = spiel.training;
    if (tr.art === 'freestyle') { $('toreBlau').textContent = `✨ ${spiel.stilSpiel || 0}`; $('uhr').textContent = uhr(tr.zeit); $('toreOrange').textContent = '🤸'; karteZeichnen(); return; }
    $('toreBlau').textContent = tr.art === 'schuss' ? `${tr.treffer}/${Math.min(10, tr.nr)}` : `${tr.nr}/${tr.ziele.length}`;
    $('uhr').textContent = tr.art === 'schuss' ? Math.ceil(Math.max(0, tr.ballT)) + ' s' : uhr(tr.zeit); $('toreOrange').textContent = '🤖';
  }
  karteZeichnen();
}
function motorTon() {
  if (!motor) return;
  const an = spiel.zustand === 'spiel' && !spiel.pause && ich && ich.kaputt <= 0;
  const v = ich ? tempo(ich) : 0;
  motor.o.frequency.value = 45 + v * 3.2;
  motor.f.frequency.value = 300 + v * 25;
  motor.g.gain.value = an ? 0.035 + Math.min(0.05, v * 0.0015) : 0;
  motor.rg.gain.value = an && ich.boostet ? 0.12 : 0;
  // Zuschauer: lauter, wenn der Ball nah an einem Tor ist
  const torNah = ball.sichtbar ? clamp(1 - (LANG - Math.abs(ball.pos.z)) / 45, 0, 1) : 0;
  const imSpiel = spiel.zustand === 'spiel', aufregung = imSpiel ? clamp(torNah * torNah + jubel * 0.5, 0, 1) : 0;
  const ziel = imSpiel ? 0.006 + aufregung * 0.02 : 0.003;   // nur noch ganz leises Rauschen darunter
  motor.mg.gain.value += (ziel - motor.mg.gain.value) * 0.05;
  zuschauerUpdate(aufregung, imSpiel ? 0.022 + aufregung * 0.05 : spiel.zustand === 'ende' ? 0.02 : 0.008);
}

// =====================================================================
//  🪙 PROFIL: Münzen, Garage, Erfolge, Ränge (gespeichert im Browser)
// =====================================================================
const SHOP = {
  muster: { titel: '🎨 Muster', teile: [['keins', 'Ohne', 0], ['streifen', 'Streifen', 100], ['punkte', 'Punkte', 100], ['karo', 'Karo', 150], ['sterne', 'Sterne', 200], ['tarn', 'Tarnmuster', 200], ['flammen', 'Flammen', 250], ['blitze', 'Blitze', 250]] },
  akzent: { titel: '🖌️ Zweitfarbe', teile: [['weiss', 'Weiß', 0, '#f4f6fa'], ['schwarz', 'Schwarz', 50, '#1d1f26'], ['silber', 'Silber', 80, '#c9d1dc'], ['pink', 'Pink', 80, '#ff5fb0'], ['lila', 'Lila', 80, '#9a5cff'], ['gruen', 'Giftgrün', 80, '#5dff4a'], ['tuerkis', 'Türkis', 80, '#33e0d0'], ['rot', 'Rot', 80, '#ff3a3a'], ['gold', 'Gold', 200, '#ffcc33']] },
  felge: { titel: '🛞 Felgen', teile: [['chrom', 'Chrom', 0], ['schwarz', 'Schwarz', 60], ['rot', 'Rot', 60], ['gold', 'Gold', 150], ['neon', 'Neon (Teamfarbe)', 120], ['regenbogen', 'Regenbogen', 300]] },
  aufsatz: { titel: '🎩 Aufsatz', teile: [['keins', 'Ohne', 0], ['fahne', 'Antenne mit Fahne', 80], ['fluegel', 'Heckflügel', 120], ['flosse', 'Haifischflosse', 200], ['riesenfluegel', 'Riesenflügel', 250], ['propeller', 'Propeller-Mütze', 250], ['hut', 'Zylinder-Hut', 300], ['krone', 'Krone', 400]] },
  spur: { titel: '💨 Boost-Spur', teile: [['standard', 'Standard', 0], ['herzen', '💖 Herzen', 150], ['blasen', '🫧 Blasen', 150], ['schnee', '❄️ Schnee', 150], ['sterne', '⭐ Sterne', 200], ['feuer', '🔥 Feuer', 200], ['blitze', '⚡ Blitze', 250], ['regenbogen', '🌈 Regenbogen', 300]] },
  explo: { titel: '💥 Tor-Explosion', teile: [['standard', 'Standard', 0], ['konfetti', '🎉 Konfetti', 250], ['herzen', '💖 Herzen', 250], ['feuerwerk', '🎆 Feuerwerk', 300], ['pizza', '🍕 Pizza-Regen', 350], ['fische', '🐟 Fisch-Regen', 350], ['vulkan', '🌋 Vulkan', 400], ['gewitter', '⚡ Gewitter', 400],
    ['wirbel', '🌀 Wirbelsturm', 0, null, 1500], ['sternschnuppe', '🌠 Sternschnuppen', 0, null, 3000], ['regenbogen', '🌈 Regenbogen', 0, null, 6000], ['disco', '🪩 Disco', 0, null, 10000], ['loch', '🕳️ Schwarzes Loch', 0, null, 20000]] },
};
const KOS_STANDARD = { muster: 'keins', akzent: 'weiss', felge: 'chrom', aufsatz: 'keins', spur: 'standard', explo: 'standard' };
const shopTeil = (kat, id) => SHOP[kat] && SHOP[kat].teile.find(t => t[0] === id);
function kosPruefen(k) { const r = {}; for (const kat in KOS_STANDARD) r[kat] = k && shopTeil(kat, k[kat]) ? k[kat] : KOS_STANDARD[kat]; return r; }
function zufallsKos() { const r = {}; for (const kat in KOS_STANDARD) { const t = SHOP[kat].teile; r[kat] = Math.random() < 0.4 ? KOS_STANDARD[kat] : t[Math.floor(Math.random() * t.length)][0]; } return r; }
const profil = (() => {
  let p = null; try { p = JSON.parse(localStorage.getItem('turbotor-profil') || 'null'); } catch (e) { p = null; }
  p = p && typeof p === 'object' ? p : { muenzen: 150 };   // 150 Start-Münzen als Geschenk
  return { muenzen: Math.max(0, +p.muenzen || 0), besitz: Array.isArray(p.besitz) ? p.besitz : [], aus: kosPruefen(p.aus), erfolge: p.erfolge && typeof p.erfolge === 'object' ? p.erfolge : {}, rang: Math.max(0, +p.rang || 0), zaehler: p.zaehler && typeof p.zaehler === 'object' ? p.zaehler : {}, training: p.training && typeof p.training === 'object' ? p.training : {}, stil: Math.max(0, +p.stil || 0), tricks: p.tricks && typeof p.tricks === 'object' ? p.tricks : {} };
})();
function profilSpeichern() { try { localStorage.setItem('turbotor-profil', JSON.stringify(profil)); } catch (e) { /* egal */ } }
const besitzt = (kat, id) => { const t = shopTeil(kat, id); if (!t) return false; if (t[4]) return profil.stil >= t[4]; return t[2] === 0 || profil.besitz.includes(kat + ':' + id); };   // t[4] = wird mit ✨ Stilpunkten freigeschaltet
const zaehle = (was, n = 1) => { profil.zaehler[was] = (+profil.zaehler[was] || 0) + n; return profil.zaehler[was]; };

const ERFOLGE = [
  ['erstesTor', '⚽ Erstes Tor', 'Schieß dein erstes Tor', 50], ['hattrick', '🎩 Hattrick', '3 Tore in einem Spiel', 150],
  ['deckenTor', '🦇 Von oben!', 'Tor, nachdem du den Ball von der Wand oder Decke aus getroffen hast', 150], ['saltoTor', '🤸 Salto-Tor', 'Tor mit einem Salto-Schuss', 100],
  ['flugTor', '✈️ Flugkopfball', 'Tor, nachdem du den Ball hoch in der Luft getroffen hast', 150], ['demo1', '💥 Bumm!', 'Lass ein Gegner-Auto explodieren', 50],
  ['demo3', '💥💥💥 Abrissbirne', '3 Explosionen in einem Spiel', 200], ['sieg1', '🏆 Erster Sieg', 'Gewinne ein Spiel', 50],
  ['sieg10', '🏆 Zehn Siege', 'Gewinne 10 Spiele', 300], ['profi', '😈 Profi-Bezwinger', 'Gewinne gegen Profi-Bots', 200],
  ['zuNull', '🧤 Zu Null', 'Gewinne ohne Gegentor', 150], ['verlaengerung', '⏱ Nervenstark', 'Gewinne in der Verlängerung', 150],
  ['korb', '🏀 Korbjäger', 'Wirf einen Korb im Korb-Ball', 100], ['chaos', '🎲 Chaos-König', 'Gewinne ein Chaos-Spiel', 150],
  ['wand', '🛹 Wandfahrer', 'Fahre insgesamt 60 Sekunden an Wänden', 100], ['training', '🤖 Fleißig', 'Schaffe alle 3 Trainings', 200],
  ['turnier', '🏁 Turniersieger', 'Gewinne das Turnier', 500], ['gold', '🥇 Gold-Rang', 'Erreiche den Gold-Rang', 200],
  ['sammler', '🛒 Sammler', 'Kaufe 10 Sachen in der Garage', 200], ['online', '🌐 Mit Freunden', 'Spiele ein Online-Spiel zu Ende', 100],
  ['trick1', '✨ Erster Trick', 'Mach deinen ersten Trick', 50], ['combo5', '🔥 Combo-Meister', 'Schaffe eine 5er-Combo', 200],
  ['dach', '🎩 Dach-Künstler', 'Balanciere den Ball 2 Sekunden auf dem Autodach', 150], ['tricks', '📖 Trick-Profi', 'Schaffe jeden Trick mindestens einmal', 400],
  ['stil', '🌟 Stil-Legende', 'Sammle 20 000 Stilpunkte', 300],
];
const RAENGE = [['🥉 Bronze', 0], ['🥈 Silber', 100], ['🥇 Gold', 250], ['💎 Platin', 500], ['💠 Diamant', 800], ['👑 Turbo-Champion', 1200]];
const rangNr = p => { let r = 0; RAENGE.forEach(([, ab], i) => { if (p >= ab) r = i; }); return r; };
function toast(titel, text) {
  const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `<b>${titel}</b><br><small>${text}</small>`;
  $('toasts').appendChild(el); setTimeout(() => el.remove(), 4500);
  if (ac) { ton(880, 0.12, 'triangle', 0.08); ton(1320, 0.25, 'triangle', 0.08, null, 0.1); }
}
function erfolg(id) {
  if (profil.erfolge[id]) return;
  const e = ERFOLGE.find(x => x[0] === id); if (!e) return;
  profil.erfolge[id] = Date.now(); profil.muenzen += e[3]; profilSpeichern();
  toast('🏅 Erfolg: ' + e[1], `${e[2]} · +${e[3]} 🪙`);
}
function profilZeigen() {
  const r = rangNr(profil.rang), naechster = RAENGE[r + 1];
  const balken = naechster ? Math.round((profil.rang - RAENGE[r][1]) / (naechster[1] - RAENGE[r][1]) * 100) : 100;
  $('profilZeile').innerHTML = `<b>${RAENGE[r][0]}</b> <span class="balken"><span style="width:${balken}%"></span></span> ${naechster ? `${profil.rang}/${naechster[1]}` : profil.rang} · <b>🪙 ${profil.muenzen}</b> · 🏅 ${Object.keys(profil.erfolge).length}/${ERFOLGE.length}`;
}

// ---------------- Muster-Texturen für den Lack ----------------
const musterCache = {};
function musterTextur(muster, team, akzent) {
  const key = muster + team + akzent; if (musterCache[key]) return musterCache[key];
  const tex = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = '#' + team.toString(16).padStart(6, '0'); g.fillRect(0, 0, w, h); g.fillStyle = akzent; g.strokeStyle = akzent;
    if (muster === 'streifen') { g.lineWidth = 30; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 110, h); g.lineTo(i * 110 + h, 0); g.stroke(); } }
    else if (muster === 'punkte') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(32 + x * 64 + (y % 2) * 32, 32 + y * 64, 15, 0, 7); g.fill(); } }
    else if (muster === 'karo') { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 32, y * 32, 32, 32); }
    else if (muster === 'sterne') { for (let i = 0; i < 6; i++) { const cx = (i * 97) % 256 + 20, cy = (i * 53) % 256 + 20; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 20, a = k / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.fill(); } }
    else if (muster === 'tarn') { g.globalAlpha = 0.85; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse((i * 71) % 256, (i * 43) % 256, 30, 18, i, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse((i * 113 + 40) % 256, (i * 29 + 90) % 256, 22, 12, -i, 0, 7); g.fill(); } }
    else if (muster === 'flammen') { for (let i = 0; i < 4; i++) { const y = 32 + i * 64; g.beginPath(); g.moveTo(0, y - 22); for (let x = 0; x <= 256; x += 32) g.quadraticCurveTo(x + 16, y - 30 + (x / 256) * 22, x + 32, y - 4 + Math.sin(x) * 6); g.lineTo(256, y + 8); g.quadraticCurveTo(120, y + 30, 0, y + 22); g.fill(); } }
    else if (muster === 'blitze') { g.lineWidth = 9; for (let i = 0; i < 3; i++) { const x0 = 40 + i * 85; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 - 25, 90); g.lineTo(x0 + 15, 110); g.lineTo(x0 - 20, 256); g.stroke(); } }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.45, 0.45);
  return (musterCache[key] = tex);
}
function aufsatzBauen(art, k, akzentMat, lack, dachY, dachZ, hintenZ, teamFarbe) {
  const m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; k.add(o); return o; };
  if (art === 'fluegel') { m(new THREE.BoxGeometry(1.9, 0.06, 0.45), akzentMat, 0, 0.72, hintenZ + 0.3); for (const x of [-0.7, 0.7]) m(new THREE.BoxGeometry(0.06, 0.32, 0.18), akzentMat, x, 0.55, hintenZ + 0.3); }
  else if (art === 'riesenfluegel') { m(new THREE.BoxGeometry(2.4, 0.08, 0.7), akzentMat, 0, 1.3, hintenZ + 0.35); for (const x of [-0.8, 0.8]) m(new THREE.BoxGeometry(0.08, 0.95, 0.25), akzentMat, x, 0.85, hintenZ + 0.35); for (const x of [-1.2, 1.2]) m(new THREE.BoxGeometry(0.06, 0.4, 0.7), akzentMat, x, 1.45, hintenZ + 0.35); }
  else if (art === 'fahne') { m(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), akzentMat, -0.6, dachY + 0.7, hintenZ + 0.6); const f = m(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ color: teamFarbe, side: THREE.DoubleSide }), -0.6, dachY + 1.2, hintenZ + 0.3); f.rotation.y = Math.PI / 2; }
  else if (art === 'flosse') { const s = new THREE.Shape(); s.moveTo(0.6, 0); s.quadraticCurveTo(0, 0.3, -0.5, 1.0); s.quadraticCurveTo(-0.45, 0.4, -0.7, 0); s.lineTo(0.6, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); g.translate(0, 0, -0.05); g.rotateY(-Math.PI / 2); const o = m(g, akzentMat, 0, dachY, dachZ); o.rotation.y = 0; }
  else if (art === 'krone') { m(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 16, 1, true), new THREE.MeshPhongMaterial({ color: 0xffcc33, shininess: 140, side: THREE.DoubleSide }), 0, dachY + 0.12, dachZ); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; m(new THREE.ConeGeometry(0.1, 0.3, 6), new THREE.MeshPhongMaterial({ color: 0xffcc33, shininess: 140 }), Math.cos(a) * 0.4, dachY + 0.36, dachZ + Math.sin(a) * 0.4); } m(new THREE.SphereGeometry(0.09, 10, 8), leucht(0xff3060), 0, dachY + 0.2, dachZ + 0.42); }
  else if (art === 'hut') { const schwarz = new THREE.MeshPhongMaterial({ color: 0x15151a, shininess: 30 }); m(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 20), schwarz, 0, dachY + 0.03, dachZ); m(new THREE.CylinderGeometry(0.38, 0.4, 0.75, 20), schwarz, 0, dachY + 0.42, dachZ); m(new THREE.CylinderGeometry(0.405, 0.405, 0.12, 20), akzentMat, 0, dachY + 0.15, dachZ); }
  else if (art === 'propeller') { m(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lack, 0, dachY, dachZ); m(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), akzentMat, 0, dachY + 0.5, dachZ); const p = new THREE.Group(); p.position.set(0, dachY + 0.62, dachZ); k.add(p); for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.14), akzentMat); b.rotation.y = r; p.add(b); } k.userData.propeller = p; }
}

// ---------------- Boost-Spuren ----------------
const emojiCache = {};
function emojiSprite(e, groesse) {
  if (!emojiCache[e]) emojiCache[e] = new THREE.SpriteMaterial({ map: leinwand(64, 64, (g) => { g.font = '52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 32, 36); }), transparent: true, depthWrite: false });
  const s = new THREE.Sprite(emojiCache[e].clone()); s.scale.setScalar(groesse); return s;
}
function spurPartikel(stil, p, team, ueberschall) {
  const flug = (obj, life, v, extra) => { obj.position.copy(p); effekt(obj, life, (e, k, dt) => { obj.position.addScaledVector(v, dt); if (extra) extra(obj, k, dt); else if (obj.material) obj.material.opacity = 0.8 * (1 - k); }); };
  const kugel = (farbe, r, op = 0.8) => new THREE.Mesh(r ? new THREE.SphereGeometry(r, 8, 6) : funkGeo, new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: op, depthWrite: false }));
  if (stil === 'feuer') { const m = kugel(Math.random() < 0.5 ? 0xff7a1a : 0xffd23f, 0.35); flug(m, 0.5, new THREE.Vector3(rnd(-1, 1), rnd(1, 3), rnd(-1, 1)), (o, k) => { o.scale.setScalar(1 + k * 2); o.material.opacity = 0.85 * (1 - k); o.material.color.lerp(new THREE.Color(0x552211), 0.05); }); }
  else if (stil === 'regenbogen') { const m = kugel(new THREE.Color().setHSL((performance.now() / 600) % 1, 1, 0.55), 0); m.scale.setScalar(2.2); flug(m, 0.7, new THREE.Vector3(), (o, k) => { o.material.opacity = 0.85 * (1 - k); }); }
  else if (stil === 'blitze') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.4), new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xbfe6ff : 0xffffff, transparent: true })); m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); flug(m, 0.18, new THREE.Vector3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3))); }
  else if (stil === 'sterne' || stil === 'herzen' || stil === 'schnee') { const s = emojiSprite({ sterne: '⭐', herzen: '💖', schnee: '❄️' }[stil], 0.9); flug(s, 0.8, new THREE.Vector3(rnd(-1, 1), stil === 'schnee' ? -0.8 : rnd(0.5, 1.5), rnd(-1, 1)), (o, k) => { o.material.opacity = 1 - k; o.material.rotation += 0.05; }); }
  else if (stil === 'blasen') { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.2, 0.45), 10, 8), new THREE.MeshPhongMaterial({ color: 0xbfefff, transparent: true, opacity: 0.45, shininess: 120, depthWrite: false })); const ph = Math.random() * 6; flug(m, 1.0, new THREE.Vector3(0, 1.5, 0), (o, k) => { o.position.x += Math.sin(k * 12 + ph) * 0.02; o.material.opacity = 0.45 * (1 - k); }); }
  else { const m = kugel(ueberschall ? 0xffffff : TEAMFARBE[team], 0, 0.7); m.scale.setScalar(ueberschall ? 2 : 1.4); flug(m, 0.45, new THREE.Vector3(), (o, k) => { o.material.opacity = 0.7 * (1 - k); o.scale.multiplyScalar(0.97); }); }
}

// ---------------- Tor-Explosionen ----------------
function spaeter(sek, fn) { effekt(new THREE.Object3D(), sek, (e, k) => { if (k >= 1 && !e.fertig) { e.fertig = true; fn(); } }); }
function regen(emoji, pos, n, groesse) {
  for (let i = 0; i < n; i++) {
    const s = emojiSprite(emoji, groesse); s.position.set(pos.x + rnd(-14, 14), rnd(14, 28), pos.z + rnd(-14, 14) * 0.6);
    const v = new THREE.Vector3(rnd(-1, 1), rnd(-4, 0), rnd(-1, 1)), dreh = rnd(-4, 4);
    effekt(s, 3.2, (e, k, dt) => { v.y -= 14 * dt; s.position.addScaledVector(v, dt); if (s.position.y < groesse / 2) { s.position.y = groesse / 2; v.y = Math.abs(v.y) * 0.4; } s.material.rotation += dreh * dt; s.material.opacity = k > 0.75 ? (1 - k) * 4 : 1; });
  }
}
function torExplosion(stil, pos, farbe) {
  const p = pos.clone();
  if (stil === 'feuerwerk') {
    explosion(p, farbe, 30);
    for (let i = 0; i < 7; i++) {
      const rak = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), leucht(0xffffff)), v = new THREE.Vector3(rnd(-8, 8), rnd(22, 30), rnd(-8, 8)), z = rnd(0.55, 0.9);
      rak.position.copy(p);
      effekt(rak, z, (e, k, dt) => { rak.position.addScaledVector(v, dt); v.y -= 20 * dt; if (k >= 1 && !e.knall) { e.knall = true; const f = [0xff3a3a, 0xffd23f, 0x5dff4a, 0x33e0d0, 0xff5fb0, 0x9a5cff][i % 6]; funken(rak.position.clone(), f, 45, 18); funken(rak.position.clone(), 0xffffff, 12, 10); if (ac) rausch(0.35, 0.25, 1200, 'bandpass'); } });
    }
  } else if (stil === 'vulkan') {
    explosion(p, 0xff5a1a, 30);
    const glut = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.7 })); glut.rotation.x = -Math.PI / 2; glut.position.set(p.x, 0.06, p.z);
    effekt(glut, 3, (e, k) => { glut.material.opacity = 0.7 * (1 - k); });
    for (let i = 0; i < 90; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.3, 0.7), 8, 6), new THREE.MeshBasicMaterial({ color: [0xff3a00, 0xff8a1f, 0xffd23f][i % 3], transparent: true }));
      m.position.set(p.x, 0.5, p.z); const v = new THREE.Vector3(rnd(-6, 6), rnd(18, 34), rnd(-6, 6)), start = rnd(0, 1.2);
      effekt(m, 3 + start, (e, k, dt) => { if (e.t < start) { m.visible = false; return; } m.visible = true; v.y -= 22 * dt; m.position.addScaledVector(v, dt); if (m.position.y < 0.4) { m.position.y = 0.4; v.set(0, 0, 0); } m.material.color.lerp(new THREE.Color(0x331100), 0.01); });
    }
    for (let i = 0; i < 20; i++) { const r = new THREE.Mesh(new THREE.SphereGeometry(rnd(1.5, 3), 10, 8), new THREE.MeshBasicMaterial({ color: 0x333338, transparent: true, opacity: 0.5, depthWrite: false })); r.position.set(p.x + rnd(-2, 2), rnd(1, 4), p.z + rnd(-2, 2)); effekt(r, 3.5, (e, k, dt) => { r.position.y += 6 * dt; r.scale.setScalar(1 + k * 2); r.material.opacity = 0.5 * (1 - k); }); }
    if (ac) { ton(55, 1.5, 'sawtooth', 0.15, 30); rausch(2.5, 0.3, 300, 'lowpass'); }
  } else if (stil === 'pizza') { explosion(p, farbe, 25); regen('🍕', p, 45, 2.4); }
  else if (stil === 'fische') { explosion(p, farbe, 25); regen('🐟', p, 45, 2.4); if (ac) for (let i = 0; i < 8; i++) ton(rnd(300, 600), 0.08, 'sine', 0.05, 150, 1 + i * 0.2); }
  else if (stil === 'herzen') {
    explosion(p, 0xff5fb0, 25);
    for (let i = 0; i < 45; i++) { const s = emojiSprite('💖', rnd(1.2, 2.6)); s.position.copy(p); const v = new THREE.Vector3(rnd(-6, 6), rnd(4, 12), rnd(-6, 6)), ph = rnd(0, 6); effekt(s, 3, (e, k, dt) => { v.multiplyScalar(1 - dt * 1.2); s.position.addScaledVector(v, dt); s.position.y += dt * 2; s.position.x += Math.sin(e.t * 4 + ph) * dt; s.material.opacity = 1 - k * k; }); }
  } else if (stil === 'konfetti') {
    explosion(p, farbe, 20);
    for (let i = 0; i < 150; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(Math.random(), 1, 0.55), side: THREE.DoubleSide, transparent: true }));
      m.position.copy(p); const v = new THREE.Vector3(rnd(-14, 14), rnd(10, 26), rnd(-14, 14)), w = new THREE.Vector3(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8));
      effekt(m, 4, (e, k, dt) => { v.y -= 9 * dt; v.multiplyScalar(1 - dt * 1.8); m.position.addScaledVector(v, dt); m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.material.opacity = k > 0.8 ? (1 - k) * 5 : 1; });
    }
  } else if (stil === 'gewitter') {
    explosion(p, 0xbfe6ff, 30);
    for (let i = 0; i < 7; i++) spaeter(i * 0.28, () => {
      const punkte = [], x0 = p.x + rnd(-10, 10), z0 = p.z + rnd(-8, 8); let x = x0 + rnd(-4, 4), z = z0;
      for (let y = HOCH + 6; y > 0; y -= 2.5) { punkte.push(new THREE.Vector3(x, y, z)); x += rnd(-1.6, 1.6); z += rnd(-1.2, 1.2); }
      punkte.push(new THREE.Vector3(x0, 0, z0));
      const blitz = new THREE.Line(new THREE.BufferGeometry().setFromPoints(punkte), new THREE.LineBasicMaterial({ color: 0xe8f6ff, transparent: true }));
      effekt(blitz, 0.3, (e, k) => { blitz.material.opacity = Math.random() < 0.5 ? 1 - k : 0.2; });
      const licht = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.5, depthWrite: false })); licht.position.set(x0, 2, z0);
      effekt(licht, 0.25, (e, k) => { licht.material.opacity = 0.5 * (1 - k); });
      funken(new THREE.Vector3(x0, 0.5, z0), 0xbfe6ff, 15, 12);
      if (ac) { rausch(0.15, 0.3, 3000, 'highpass'); rausch(1.6, 0.35, 180, 'lowpass', 0.15); }
    });
  } else if (stil === 'wirbel') {   // 🌀 Wirbelsturm: ein Tornado aus Funken dreht sich hoch
    explosion(p, 0xbfe6ff, 20);
    for (let i = 0; i < 150; i++) {
      const m = new THREE.Mesh(funkGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.55 + rnd(-0.05, 0.1), 0.8, rnd(0.55, 0.9)), transparent: true }));
      m.scale.setScalar(rnd(1, 2.6));
      const a0 = rnd(0, Math.PI * 2), h0 = rnd(0, 0.35), sp = rnd(5, 8);
      m.position.copy(p);
      effekt(m, 3.2, (e, k) => {
        const y = (h0 + k * 0.9) * 30, rad = 1 + y * 0.38, w = a0 + e.t * sp;
        m.position.set(p.x + Math.cos(w) * rad, 0.3 + y, p.z + Math.sin(w) * rad); m.rotation.x += 0.2;
        m.material.opacity = k > 0.75 ? (1 - k) * 4 : 1;
      });
    }
    if (ac) { rausch(3, 0.3, 500, 'bandpass'); ton(180, 3, 'sine', 0.05, 700); }
  } else if (stil === 'sternschnuppe') {   // 🌠 Sternschnuppen fallen mit Glitzer-Schweif vom Himmel
    explosion(p, 0xffd23f, 25);
    for (let i = 0; i < 14; i++) spaeter(i * 0.17, () => {
      const ziel = new THREE.Vector3(p.x + rnd(-14, 14), 0.6, p.z - Math.sign(p.z || 1) * rnd(0, 16));
      const start = ziel.clone().add(new THREE.Vector3(rnd(-25, 25), 42, rnd(-15, 15)));
      const s = emojiSprite('🌟', 3); s.position.copy(start);
      let spurT = 0;
      effekt(s, 0.7, (e, k, dt) => {
        s.position.lerpVectors(start, ziel, k * k); s.material.rotation += dt * 6;
        if ((spurT -= dt) <= 0) {
          spurT = 0.02;
          const t = new THREE.Mesh(funkGeo, new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xffe27a : 0xffffff, transparent: true }));
          t.position.copy(s.position); effekt(t, 0.5, (e2, k2) => { t.material.opacity = 1 - k2; t.scale.setScalar(2.4 * (1 - k2)); });
        }
        if (k >= 1 && !e.knall) { e.knall = true; funken(ziel, 0xffd23f, 18, 12); funken(ziel, 0xffffff, 8, 8); if (ac) ton(rnd(900, 1500), 0.25, 'triangle', 0.05, 400); }
      });
    });
  } else if (stil === 'regenbogen') {   // 🌈 ein riesiger Regenbogen wächst über dem Tor
    explosion(p, 0xffffff, 20);
    const bz = p.z - Math.sign(p.z || 1) * 6;
    [0xff3a3a, 0xff8a1f, 0xffd23f, 0x5dff4a, 0x33b0ff, 0x5a5cff, 0xb05cff].forEach((f, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(17 - i * 1.3, 0.65, 8, 60, Math.PI), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
      m.position.set(p.x, 0, bz);
      effekt(m, 4, (e, k) => { const a = Math.max(0.01, Math.min(1, e.t / (0.5 + i * 0.08))); m.scale.set(a, a, 1); m.material.opacity = 0.9 * (k > 0.7 ? (1 - k) / 0.3 : 1); });
    });
    for (const sx of [-1, 1]) { const w = emojiSprite('☁️', 8); w.position.set(p.x + sx * 16, 2, bz); effekt(w, 4, (e, k) => { w.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }); }
    regen('✨', p, 30, 1.6);
    if (ac) [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.5, 'triangle', 0.07, null, i * 0.12));
  } else if (stil === 'disco') {   // 🪩 Discokugel mit bunten Scheinwerfern und Beat
    explosion(p, 0xff5fb0, 20);
    if (!autoTeile.disco) {
      const kegel = new THREE.ConeGeometry(3, 26, 16, 1, true); kegel.translate(0, -13, 0);
      autoTeile.disco = { kugel: new THREE.IcosahedronGeometry(2.6, 1), kegel };
    }
    const g = new THREE.Group(); g.position.set(p.x, 30, p.z - Math.sign(p.z || 1) * 8);
    const kugel = new THREE.Mesh(autoTeile.disco.kugel, new THREE.MeshPhongMaterial({ color: 0xdddddd, emissive: 0x555555, shininess: 200, flatShading: true, specular: 0xffffff }));
    g.add(kugel);
    const farben = [0xff3a3a, 0x5dff4a, 0x33b0ff, 0xffd23f, 0xff5fb0, 0x9a5cff], halter = [];
    farben.forEach((f, i) => {
      const s = new THREE.Mesh(autoTeile.disco.kegel, new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      s.rotation.z = 0.6; const h = new THREE.Group(); h.add(s); h.rotation.y = i / farben.length * Math.PI * 2; g.add(h); halter.push(h);
    });
    effekt(g, 4.5, (e, k, dt) => {
      g.position.y = Math.max(16, 30 - e.t * 30); kugel.rotation.y += dt * 2;
      halter.forEach((h, i) => { h.rotation.y += dt * 2.2; h.children[0].material.opacity = (0.18 + 0.12 * Math.sin(e.t * 10 + i)) * (k > 0.8 ? (1 - k) * 5 : 1); });
    });
    for (let i = 0; i < 20; i++) { const n = emojiSprite(i % 2 ? '🎵' : '🎶', 2); n.position.set(p.x + rnd(-14, 14), rnd(1, 6), g.position.z + rnd(-8, 8)); const ph = rnd(0, 6); effekt(n, 4, (e, k, dt) => { n.position.y += dt * 3; n.position.x += Math.sin(e.t * 5 + ph) * dt * 2; n.material.opacity = 1 - k; }); }
    if (ac) for (let i = 0; i < 16; i++) {
      const t = i * 0.24;
      if (i % 2 === 0) ton(120, 0.18, 'sine', 0.3, 45, t);
      rausch(0.04, 0.07, 8000, 'highpass', t + 0.12);
      if (i % 4 === 2) rausch(0.12, 0.12, 1800, 'bandpass', t);
      ton(midi([45, 45, 52, 50][Math.floor(i / 4)] + (i % 2 ? 12 : 0)), 0.2, 'square', 0.04, null, t);
    }
  } else if (stil === 'loch') {   // 🕳️ Schwarzes Loch saugt alles ein – und dann KNALLT es
    const c = p.clone(); c.y = Math.max(c.y, 5);
    const loch = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 48), new THREE.MeshBasicMaterial({ color: 0xb05cff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = Math.PI / 2 - 0.4; loch.position.copy(c); ring.position.copy(c);
    const groesse = (e, k, max) => (k < 0.85 ? Math.min(1, e.t / 0.4) : 1 - (k - 0.85) / 0.15) * max;
    effekt(loch, 2.2, (e, k) => { loch.scale.setScalar(Math.max(0.01, groesse(e, k, 3.5))); });
    effekt(ring, 2.2, (e, k, dt) => { ring.scale.setScalar(Math.max(0.01, groesse(e, k, 6))); ring.rotation.z += dt * 5; });
    for (let i = 0; i < 130; i++) {
      const m = new THREE.Mesh(funkGeo, new THREE.MeshBasicMaterial({ color: [0xb05cff, 0xffffff, 0x5a8cff][i % 3], transparent: true }));
      const r0 = rnd(10, 26), a0 = rnd(0, Math.PI * 2), y0 = rnd(-8, 8), lang = rnd(1.4, 2.1);
      m.scale.setScalar(rnd(1, 2));
      effekt(m, lang, (e, k) => { const r = r0 * Math.pow(1 - k, 1.5), w = a0 + k * 9; m.position.set(c.x + Math.cos(w) * r, c.y + y0 * (1 - k), c.z + Math.sin(w) * r); m.material.opacity = k > 0.9 ? (1 - k) * 10 : 1; });
    }
    if (ac) { ton(90, 2.1, 'sawtooth', 0.06, 30); rausch(2, 0.2, 200, 'lowpass'); }
    spaeter(2.2, () => { explosion(c, 0x9a5cff, 80); funken(c, 0xffffff, 40, 26); if (ac) SFX.bumm(1); });
  } else explosion(p, farbe, 70);
}

// =====================================================================
//  🎲 CHAOS-MODUS
// =====================================================================
const CHAOS = {
  riesenball: ['🎈 RIESENBALL!', 'Der Ball ist doppelt so groß!', () => { W.ballR = BALL_R * 2.2; }],
  miniball: ['🔹 MINI-BALL!', 'Der Ball ist winzig klein!', () => { W.ballR = BALL_R * 0.55; }],
  mond: ['🌙 MOND-SCHWERKRAFT!', 'Alles fliegt ganz langsam …', () => { W.g = G * 0.3; }],
  gummi: ['🏀 GUMMIBALL!', 'Der Ball springt wie verrückt!', () => { W.prall = 1.0; }],
  boost: ['🔥 ENDLOS-BOOST!', 'Boost ohne Ende – flieg los!', () => { W.boostFrei = true; }],
  miniautos: ['🐜 MINI-AUTOS!', 'Alle Autos sind geschrumpft!', () => { W.autoSkala = 0.55; }],
  riesenautos: ['🦖 RIESEN-AUTOS!', 'Alle Autos sind riesig!', () => { W.autoSkala = 1.7; }],
  supersprung: ['🦘 SUPER-SPRUNG!', 'Springen geht doppelt so hoch!', () => { W.sprung = 2; }],
};
function weltSetzen(name) {
  Object.assign(W, { g: G, ballR: BALL_R, prall: BALL_PRALL, sprung: 1, boostFrei: false, autoSkala: 1 });
  spiel.chaos = CHAOS[name] ? name : null;
  if (spiel.chaos) CHAOS[name][2]();
}
function chaosUpdate(dt) {   // nur beim Host / offline
  if (spiel.modus !== 'chaos' || spiel.phase !== 'spiel') return;
  spiel.chaosT -= dt;
  if (spiel.chaosT > 0) return;
  if (spiel.chaos) { ev('chaos', ''); spiel.chaosT = 10; }
  else { const n = Object.keys(CHAOS).filter(x => x !== spiel.letztesChaos); const wahl = n[Math.floor(Math.random() * n.length)]; spiel.letztesChaos = wahl; ev('chaos', wahl); spiel.chaosT = 15; }
}
function chaosZeigen(name) {
  weltSetzen(name);
  if (spiel.chaos) { const c = CHAOS[name]; meldung(c[0], '#ff7af0', 2); untermeldung('🎲 ' + c[1], 3); if (ac) { for (let i = 0; i < 6; i++) ton(400 + i * 120, 0.09, 'square', 0.06, null, i * 0.06); } }
  else untermeldung('🎲 Chaos vorbei – alles wieder normal', 2);
}

// =====================================================================
//  🎬 TOR-WIEDERHOLUNG
// =====================================================================
const REPLAY_DAUER = 6.5;
const replay = { frames: [], acc: 0, aktiv: false, t: 0, ende: 0, knall: false, tor: null, spurT: 0, kamPos: new THREE.Vector3(), winkel: 0 };
function replayAufnehmen(dt) {
  if (spiel.phase === 'anstoss') { replay.frames.length = 0; return; }
  if (spiel.phase !== 'spiel' || spiel.training) return;
  replay.acc += dt; if (replay.acc < 1 / 30) return; replay.acc = 0;
  const t = performance.now() / 1000;
  replay.frames.push({ t, s: W.autoSkala, b: [ball.pos.x, ball.pos.y, ball.pos.z, W.ballR, ball.sichtbar ? 1 : 0], a: spiel.autos.map(a => [a.pos.x, a.pos.y, a.pos.z, a.q.x, a.q.y, a.q.z, a.q.w, a.boostet ? 1 : 0, a.kaputt > 0 ? 0 : 1]) });
  while (replay.frames.length && replay.frames[0].t < t - 7) replay.frames.shift();
}
function replayStarten() {
  if (replay.frames.length < 15 || !replay.tor) { replay.aktiv = false; return; }
  const letzte = replay.frames[replay.frames.length - 1].t;
  replay.ende = letzte; replay.t = Math.max(replay.frames[0].t, letzte - 4.5); replay.knall = false; replay.aktiv = true;
  replay.winkel = 0; replay.kamPos.set(replay.tor.pos.x, 12, replay.tor.pos.z - Math.sign(replay.tor.pos.z || 1) * 30);
  ball.mesh.visible = true;
  $('replayBanner').classList.remove('versteckt');
  $('replayTipp').textContent = netz.gast ? '' : (window.Handy && Handy.aktiv ? '⤴ Springen = überspringen' : 'Leertaste = überspringen');
}
function replayStoppen() {
  if (!replay.aktiv && replay.frames.length === 0) return;
  replay.aktiv = false; replay.frames = []; $('replayBanner').classList.add('versteckt');
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
function replayUpdate(dt) {
  if (!replay.aktiv) return;
  replay.t = Math.min(replay.ende, replay.t + dt * 0.75);
  const F = replay.frames; let i = 0; while (i < F.length - 2 && F[i + 1].t < replay.t) i++;
  const A = F[i], B = F[i + 1] || A, k = B.t > A.t ? clamp((replay.t - A.t) / (B.t - A.t), 0, 1) : 0, L = (x, y) => x + (y - x) * k;
  spiel.autos.forEach((a, j) => {
    const fa = A.a[j], fb = B.a[j] || fa; if (!fa) return;
    const m = a.modell; m.g.visible = !!fa[8];
    m.g.position.set(L(fa[0], fb[0]), L(fa[1], fb[1]), L(fa[2], fb[2]));
    qa.set(fa[3], fa[4], fa[5], fa[6]); qb.set(fb[3], fb[4], fb[5], fb[6]); m.g.quaternion.copy(qa.slerp(qb, k)); m.g.scale.setScalar(A.s || 1);
    m.flamme.visible = !!fa[7] && !!fa[8];
    if (m.schild) m.schild.visible = false;
    if (fa[7] && fa[8] && replay.spurT <= 0) spurPartikel(a.kos.spur, m.g.position.clone().addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(m.g.quaternion), -2.4), a.team, false);
  });
  replay.spurT = replay.spurT <= 0 ? 0.04 : replay.spurT - dt;
  const bp = new THREE.Vector3(L(A.b[0], B.b[0]), L(A.b[1], B.b[1]), L(A.b[2], B.b[2]));
  ball.mesh.position.copy(bp); ball.mesh.scale.setScalar((A.b[3] || BALL_R) / BALL_R); ball.mesh.visible = !replay.knall;
  if (replay.t >= replay.ende && !replay.knall) { replay.knall = true; torExplosion(replay.tor.stil, replay.tor.pos, TEAMFARBE[replay.tor.team]); SFX.bumm(1); jubel = 1; }
  // Kino-Kamera: dreht sich langsam um den Ball
  replay.winkel += dt * 0.25;
  const zuTor = Math.sign(replay.tor.pos.z || 1), ziel = bp.clone().add(new THREE.Vector3(Math.sin(replay.winkel) * 16, 6 + Math.sin(replay.winkel * 0.7) * 2, -zuTor * Math.cos(replay.winkel) * 16));
  ziel.x = clamp(ziel.x, -BREIT + 2, BREIT - 2); ziel.z = clamp(ziel.z, -LANG - TOR_T + 2, LANG + TOR_T - 2); ziel.y = clamp(ziel.y, 2, HOCH - 2);
  replay.kamPos.lerp(ziel, Math.min(1, dt * 3));
  kamera.position.copy(replay.kamPos); kamera.lookAt(bp);
}

// =====================================================================
//  🗺️ MINI-KARTE
// =====================================================================
function karteZeichnen() {
  const c = $('karte'); let g = null; try { g = c.getContext && c.getContext('2d'); } catch (e) { g = null; }
  if (!g || !ich || typeof g.beginPath !== 'function') return;
  const w = c.width, h = c.height, s = Math.min((w - 10) / (BREIT * 2), (h - 24) / ((LANG + TOR_T) * 2)), dreh = ich.team === 'blau' ? 1 : -1;
  const P = (x, z) => [w / 2 - x * s * dreh, h / 2 - z * s * dreh];
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(10,20,40,.6)'; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5;
  const ez = ECKE - BREIT, ex = ECKE - LANG, um = [[BREIT, -ez], [BREIT, ez], [ex, LANG], [-ex, LANG], [-BREIT, ez], [-BREIT, -ez], [-ex, -LANG], [ex, -LANG]];
  g.beginPath(); um.forEach(([x, z], i) => { const [px, py] = P(x, z); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(...P(-BREIT, 0)); g.lineTo(...P(BREIT, 0)); g.stroke();
  for (const [team, zs] of [['blau', -1], ['orange', 1]]) {
    g.fillStyle = TEAMCSS[team];
    if (spiel.modus === 'korb') { const [px, py] = P(0, zs * (LANG - KORB_ABST)); g.beginPath(); g.arc(px, py, KORB_R * s, 0, 7); g.strokeStyle = TEAMCSS[team]; g.stroke(); }
    else { const [x1, y1] = P(-TOR_B, zs * LANG), [x2, y2] = P(TOR_B, zs * (LANG + TOR_T)); g.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); }
  }
  for (const a of spiel.autos) {
    if (a.kaputt > 0) continue;
    const [px, py] = P(a.pos.x, a.pos.z), f = a.f, wi = Math.atan2(-f.x * dreh, -f.z * dreh) + Math.PI;
    g.save(); g.translate(px, py); g.rotate(-wi); g.fillStyle = TEAMCSS[a.team]; g.strokeStyle = a === ich ? '#fff' : 'rgba(0,0,0,.6)'; g.lineWidth = a === ich ? 2 : 1;
    const r = a === ich ? 7 : 5; g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.7, r); g.lineTo(-r * 0.7, r); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  if (ball.sichtbar) { const [px, py] = P(ball.pos.x, ball.pos.z); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.beginPath(); g.arc(px, py, 4 + Math.min(4, ball.pos.y / 6), 0, 7); g.fill(); g.stroke(); }
}

// =====================================================================
//  🤖 TRAINING
// =====================================================================
const TRAINING = {
  schuss: { titel: '🎯 Schuss-Training', info: 'Schieß 10 Bälle ins leere Tor!', sterne: [3, 6, 9] },
  wand: { titel: '🛹 Wand-Training', info: 'Fahr an Wänden und Rampen durch alle 8 Lichter!', sterne: [999, 80, 50] },
  flug: { titel: '✈️ Flug-Training', info: 'Flieg mit Boost durch alle 8 Ringe!', sterne: [999, 90, 55] },
};
const WAND_ZIELE = [[-BREIT + 2, 6, -40], [-BREIT + 2, 18, -10], [-BREIT + 2, 26, 25], [-25, 14, LANG - 2], [25, 22, LANG - 2], [42.4, 10, 68.4], [BREIT - 2, 24, 20], [BREIT - 2, 8, -30]];
const FLUG_ZIELE = [[0, 8, -30], [0, 14, -5], [12, 20, 15], [25, 16, 35], [10, 24, 55], [-15, 18, 40], [-30, 12, 10], [-10, 26, -20]];
function trainingStarten(art) {
  const T = TRAINING[art]; if (!T) return;
  spielStarten({ liste: [{ team: 'blau', typ: $('wahlAuto').value, name: 'Du', wer: 'ich', kos: profil.aus }], groesse: 1, zeit: 999, skill: 0, modus: 'fussball' }, 'ich');
  const tr = spiel.training = { art, nr: 0, treffer: 0, zeit: 0, ballT: 0, gruppe: new THREE.Group(), ziele: [], fertig: false };
  scene.add(tr.gruppe);
  spiel.nochmal = () => trainingStarten(art);
  $('tafelText').textContent = T.titel; untermeldung(T.info, 4);
  if (art === 'schuss') trainingBall();
  else {
    ball.sichtbar = false; ball.mesh.visible = false;
    const liste = art === 'wand' ? WAND_ZIELE : FLUG_ZIELE;
    liste.forEach(([x, y, z], i) => {
      const g = new THREE.Group(); g.position.set(x, y, z);
      if (art === 'wand') { g.add(new THREE.Mesh(new THREE.SphereGeometry(2.4, 18, 12), new THREE.MeshBasicMaterial({ color: 0x5dff4a, transparent: true, opacity: 0.45, depthWrite: false }))); g.add(new THREE.Mesh(new THREE.TorusGeometry(3, 0.2, 8, 30), leucht(0x5dff4a))); }
      else { const r = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.4, 10, 40), new THREE.MeshPhongMaterial({ color: 0xffd23f, emissive: 0x664400 })); g.add(r); const n = liste[(i + 1) % liste.length]; g.lookAt(n[0], n[1], n[2]); }
      tr.gruppe.add(g); tr.ziele.push(g);
    });
    ich.boost = 100;
    tr.pfeil = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 10), leucht(0x5dff4a)); tr.pfeil.geometry.rotateX(Math.PI / 2); tr.gruppe.add(tr.pfeil);
  }
}
function trainingBall() {
  const tr = spiel.training, x = rnd(-25, 25), z = rnd(5, 40), luft = Math.random() < 0.35;
  ball.pos.set(x, luft ? rnd(6, 12) : W.ballR, z); ball.vel.set(rnd(-4, 4), luft ? rnd(2, 6) : 0, rnd(-6, 2)); ball.sichtbar = true; ball.mesh.visible = true;
  ich.pos.set(x * 0.6, AUTO_H.y, z - 28); ich.vel.set(0, 0, 0); ich.yaw = Math.atan2(x - ich.pos.x, z - ich.pos.z); aufYaw(ich); ich.boden = true; ich.boost = Math.max(ich.boost, 50);
  tr.ballT = 10; tr.nr++;
}
function trainingUpdate(dt) {
  const tr = spiel.training; if (tr.fertig) return;
  tr.zeit += dt;
  if (tr.art === 'freestyle') { freestyleUpdate(dt); return; }
  if (tr.art === 'schuss') {
    tr.ballT -= dt;
    if (Math.abs(ball.pos.z) > LANG + W.ballR && ball.pos.z > 0) { tr.treffer++; explosion(ball.pos.clone(), TEAMFARBE.blau, 40); SFX.bumm(0.6); menge(2, 0.2); meldung('⚽ TREFFER!', TEAMCSS.blau, 1); if (tr.nr >= 10) trainingEnde(); else trainingBall(); }
    else if (ball.pos.z < -LANG) { if (tr.nr >= 10) trainingEnde(); else trainingBall(); }
    else if (tr.ballT <= 0) { untermeldung('⏱ Zu langsam – nächster Ball!', 1.5); if (tr.nr >= 10) trainingEnde(); else trainingBall(); }
    return;
  }
  const ziel = tr.ziele[tr.nr];
  tr.ziele.forEach((g, i) => { g.visible = i >= tr.nr; g.scale.setScalar(i === tr.nr ? 1 + Math.sin(tr.zeit * 6) * 0.08 : 0.7); });
  if (tr.art === 'flug' && ich.boden && ich.boost < 30) ich.boost = Math.min(100, ich.boost + dt * 25);   // am Boden langsam Boost auffüllen
  if (ziel) {
    tr.pfeil.position.copy(ich.pos).add(new THREE.Vector3(0, 3.2, 0)); tr.pfeil.lookAt(ziel.position);
    if (ich.pos.distanceTo(ziel.position) < (tr.art === 'wand' ? 4.5 : 5)) {
      tr.nr++; funken(ziel.position.clone(), 0x5dff4a, 25, 12); ton(660 + tr.nr * 60, 0.15, 'triangle', 0.1);
      if (tr.art === 'flug') ich.boost = Math.min(100, ich.boost + 40);
      if (tr.nr >= tr.ziele.length) trainingEnde();
    }
  }
}
function trainingEnde() {
  const tr = spiel.training; tr.fertig = true;
  const T = TRAINING[tr.art], wert = tr.art === 'schuss' ? tr.treffer : Math.round(tr.zeit);
  const sterne = tr.art === 'schuss' ? T.sterne.filter(g => wert >= g).length : 1 + T.sterne.slice(1).filter(g => wert <= g).length;
  const alt = profil.training[tr.art] || { sterne: 0 }, neuBest = sterne > alt.sterne;
  const lohn = neuBest ? (sterne - alt.sterne) * 25 : 0;
  if (neuBest) { profil.training[tr.art] = { sterne, wert }; profil.muenzen += lohn; }
  profilSpeichern();
  if (Object.keys(TRAINING).every(k => profil.training[k] && profil.training[k].sterne > 0)) erfolg('training');
  spiel.zustand = 'ende'; spiel.phase = 'ende';
  $('endeText').textContent = T.titel; $('endeText').style.color = '#5dff4a';
  $('endeStats').innerHTML = `${tr.art === 'schuss' ? `🎯 ${wert} von 10 Treffern` : `⏱ Zeit: ${wert} Sekunden`}<br><span style="font-size:46px">${'⭐'.repeat(sterne)}${'☆'.repeat(3 - sterne)}</span><br>${neuBest ? `Neuer Rekord! +${lohn} 🪙` : `Dein Rekord: ${'⭐'.repeat(alt.sterne)}`}<br><small>${tr.art === 'schuss' ? 'Sterne bei 3 / 6 / 9 Treffern' : `Sterne: geschafft / unter ${T.sterne[1]} s / unter ${T.sterne[2]} s`}</small>`;
  $('ende').classList.remove('versteckt'); $('hud').classList.add('versteckt');
  $('nochmal').textContent = 'NOCHMAL'; $('menue').textContent = 'Zum Menü';
  if (sterne === 3) siegMelodie(); SFX.pfiff(); profilZeigen();
}
function trainingAufraeumen() { if (spiel.training) { scene.remove(spiel.training.gruppe); spiel.training = null; } }

// =====================================================================
//  ✨ TRICKS, COMBOS & 🤸 FREESTYLE-PLATZ
// =====================================================================
// [Name, Punkte, wie geht das?]
const TRICKS = {
  salto: ['🤸 Salto', 30, 'Doppelsprung, während du W drückst'],
  rueckSalto: ['🙃 Rückwärtssalto', 40, 'Doppelsprung, während du S drückst'],
  seitSalto: ['↔️ Seitwärtssalto', 40, 'Doppelsprung, während du A oder D drückst'],
  fassrolle: ['🌀 Fassrolle', 100, 'In der Luft mit Q oder E einmal ganz herumrollen'],
  kreisel: ['🌪️ Kreisel', 80, 'In der Luft mit A oder D einmal ganz herumdrehen'],
  looping: ['🔁 Looping', 120, 'In der Luft mit W oder S einmal ganz überschlagen (ohne Salto)'],
  flieger: ['✈️ Überflieger', 150, 'Mehr als 4 Sekunden in der Luft bleiben (Boost!)'],
  wandlaeufer: ['🛹 Wandläufer', 80, '3 Sekunden an einer Wand entlangfahren'],
  luftschuss: ['🚀 Luftschuss', 120, 'Den Ball hoch in der Luft fest treffen'],
  deckenschuss: ['🦇 Deckenschuss', 200, 'Den Ball ganz oben unter der Decke treffen'],
  wandschuss: ['🧱 Wandschuss', 80, 'Den Ball fest treffen, während du an der Wand fährst'],
  saltoschuss: ['💫 Salto-Schuss', 100, 'Den Ball mit einem Salto wegschießen'],
  dribbling: ['🎈 Luft-Dribbling', 150, 'Den Ball in der Luft 2× hintereinander treffen, bevor er den Boden berührt'],
  ueberschall: ['⚡ Überschall-Schuss', 60, 'Mit Überschall in den Ball krachen'],
  rueckwaerts: ['🔙 Rückwärts-Schuss', 80, 'Den Ball fest treffen, während du rückwärts fährst'],
  dach: ['🎩 Dach-Dribbling', 250, 'Den Ball 2 Sekunden auf dem Autodach balancieren (Freestyle: T drücken!)'],
  tor: ['⚽ Tor', 100, 'Ein Tor schießen (oder einen Korb werfen)'],
  fernschuss: ['🎯 Fernschuss', 200, 'Ein Tor schießen, wenn du den Ball in deiner eigenen Hälfte getroffen hast'],
};
const COMBO_ZEIT = 3, COMBO_MAX = 5;
const trick = { uhr: 0, luft: null, wandT: 0, dachStart: -9, dachLetzt: -9, dachGemeldet: false, kette: 0, ketteBoden: -1, ketteUhr: -9, schussZ: 0, schussUhr: -9, combo: { n: 0, summe: 0, t: 0 }, anzeigeT: 0, session: {} };
function trickReset() { trick.luft = null; trick.wandT = 0; trick.kette = 0; trick.dachLetzt = -9; trick.schussUhr = -9; }

// läuft in jedem Physik-Schritt für DEIN Auto: misst Drehungen in der Luft, Wandfahrten …
function trickPhysik(a, dt) {
  trick.uhr += dt;
  if (a.kaputt > 0) { trick.luft = null; trick.wandT = 0; return; }
  if (!a.boden) {
    const L = trick.luft || (trick.luft = { roll: 0, gier: 0, nick: 0, zeit: 0, hoch: 0, salto: false });
    L.zeit += dt; L.hoch = Math.max(L.hoch, a.pos.y);
    if (a.saltoT > 0) {
      if (!L.salto) { L.salto = true; const x = a.dreh.x, z = a.dreh.z; trickMachen(Math.abs(z) > Math.abs(x) * 1.5 ? 'seitSalto' : x < 0 ? 'rueckSalto' : 'salto'); }
    } else { L.nick += a.dreh.x * dt; L.gier += a.dreh.y * dt; L.roll += a.dreh.z * dt; }   // Salto-Drehungen zählen nicht doppelt
    trick.wandT = 0;
  } else {
    if (trick.luft) gelandet();
    if (a.n.y < 0.5 && a.n.y > -0.5) { const vorher = trick.wandT; trick.wandT += dt; if (vorher < 3 && trick.wandT >= 3) trickMachen('wandlaeufer'); }
    else trick.wandT = 0;
  }
}
function gelandet() {
  const L = trick.luft; trick.luft = null; trick.kette = 0;
  const ganz = w => Math.floor((Math.abs(w) + 0.6) / (Math.PI * 2));   // ab ca. 325° zählt es als ganze Drehung
  const r = ganz(L.roll), g = ganz(L.gier), n = ganz(L.nick);
  if (r) trickMachen('fassrolle', r);
  if (g) trickMachen('kreisel', g);
  if (n) trickMachen('looping', n);
  if (L.zeit >= 4 && L.hoch > 10) trickMachen('flieger', Math.floor(L.zeit / 4));
}
// DU hast den Ball getroffen
function trickBall(a, vorher) {
  if (spiel.phase !== 'spiel') return;
  if (!a.boden && ball.pos.y > 4) {   // 🎈 Luft-Dribbling: wieder du, Ball war nicht am Boden, du auch nicht
    if (vorher === a && trick.kette > 0 && ball.bodenNr === trick.ketteBoden && trick.uhr - trick.ketteUhr > 0.3) { trick.kette++; trickMachen('dribbling'); }
    else if (trick.kette === 0 || vorher !== a || ball.bodenNr !== trick.ketteBoden) trick.kette = 1;
    trick.ketteBoden = ball.bodenNr; trick.ketteUhr = trick.uhr;
  } else trick.kette = 0;
  trick.schussZ = ball.pos.z; trick.schussUhr = trick.uhr;
  if (ball.vel.length() < 18) return;   // nur feste Schüsse zählen als Trick-Schuss
  if (!a.boden && a.pos.y > HOCH - 8) trickMachen('deckenschuss');
  else if (!a.boden && ball.pos.y > 7) trickMachen('luftschuss');
  else if (a.boden && a.n.y < 0.5) trickMachen('wandschuss');
  if (a.saltoT > 0) trickMachen('saltoschuss');
  if (tempo(a) > SUPER_V) trickMachen('ueberschall');
  if (a.vel.dot(vorne(a)) < -6) trickMachen('rueckwaerts');
}
function trickDach() {
  if (spiel.phase !== 'spiel') return;
  if (trick.uhr - trick.dachLetzt > 0.7) { trick.dachStart = trick.uhr; trick.dachGemeldet = false; }
  trick.dachLetzt = trick.uhr;
  if (!trick.dachGemeldet && trick.uhr - trick.dachStart >= 2) { trick.dachGemeldet = true; trickMachen('dach'); }
}
function trickMachen(id, anzahl = 1) {
  const T = TRICKS[id]; if (!T || !ich || spiel.zustand !== 'spiel') return;
  const pkt = T[1] * anzahl, c = trick.combo;
  c.n++; c.summe += pkt; c.t = COMBO_ZEIT;
  trick.session[id] = true;
  const neuEntdeckt = !profil.tricks[id];
  profil.tricks[id] = (+profil.tricks[id] || 0) + anzahl;
  const el = document.createElement('div'); el.className = 'trick';
  el.innerHTML = `${T[0]}${anzahl > 1 ? ' ×' + anzahl : ''} <small>+${pkt}</small>`;
  const box = $('trickBox'); box.appendChild(el); while (box.children.length > 5) box.firstChild.remove();
  setTimeout(() => el.remove(), 2600);
  const anz = $('comboAnz'); anz.classList.remove('gross'); trick.anzeigeT = 0;
  anz.textContent = c.n >= 2 ? `🔥 COMBO ×${Math.min(COMBO_MAX, c.n)} · ${c.summe}` : '';
  if (ac) { const f = 520 * Math.pow(2, Math.min(14, (c.n - 1) * 2) / 12); ton(f, 0.12, 'triangle', 0.08); ton(f * 1.5, 0.18, 'triangle', 0.06, null, 0.07); }
  if (neuEntdeckt) { toast('✨ Neuer Trick: ' + T[0], T[2]); erfolg('trick1'); if (Object.keys(TRICKS).every(k => profil.tricks[k])) erfolg('tricks'); }
  if (id === 'dach') erfolg('dach');
  if (spiel.training && spiel.training.art === 'freestyle') freestyleListe();
}
// Combo vorbei → Punkte × Combo-Größe (höchstens × 5) gutschreiben
function comboEnde() {
  const c = trick.combo; if (!c.n) return;
  const mal = Math.min(COMBO_MAX, c.n), gesamt = c.summe * mal, vorher = profil.stil;
  profil.stil += gesamt; spiel.stilSpiel = (spiel.stilSpiel || 0) + gesamt;
  if (c.n > (+profil.zaehler.besteCombo || 0)) profil.zaehler.besteCombo = c.n;
  if (c.n >= 5) erfolg('combo5');
  if (profil.stil >= 20000) erfolg('stil');
  for (const t of SHOP.explo.teile) if (t[4] && vorher < t[4] && profil.stil >= t[4]) toast('🔓 Freigeschaltet: ' + t[1], 'Neue Tor-Explosion – zieh sie in der 🛒 Garage an!');
  profilSpeichern();
  const anz = $('comboAnz');
  if (c.n >= 2 && spiel.zustand === 'spiel') {
    anz.textContent = `🔥 ${c.n}er-COMBO! ${c.summe} × ${mal} = ${gesamt} ✨`; anz.classList.add('gross'); trick.anzeigeT = 2;
    if (ac) [0, 4, 7, 12].forEach((s, i) => ton(523 * Math.pow(2, s / 12), 0.3, 'triangle', 0.07, null, i * 0.07));
  } else anz.textContent = '';
  c.n = 0; c.summe = 0;
}
function trickUpdate(dt) {
  const c = trick.combo;
  if (c.n > 0) { c.t -= dt; $('comboAnz').style.opacity = c.n >= 2 ? 0.45 + 0.55 * Math.min(1, c.t / 1.2) : 1; if (c.t <= 0) comboEnde(); }
  else if (trick.anzeigeT > 0) { $('comboAnz').style.opacity = 1; trick.anzeigeT -= dt; if (trick.anzeigeT <= 0) { $('comboAnz').textContent = ''; $('comboAnz').classList.remove('gross'); } }
}

// ---------------- 🤸 Freestyle-Platz ----------------
function freestyleStarten() {
  spielStarten({ liste: [{ team: 'blau', typ: $('wahlAuto').value, name: 'Du', wer: 'ich', kos: profil.aus }], groesse: 1, zeit: 999, skill: 0, modus: 'fussball' }, 'ich');
  spiel.training = { art: 'freestyle', zeit: 0, gruppe: new THREE.Group(), ziele: [], fertig: false, torT: 0 };
  scene.add(spiel.training.gruppe);
  spiel.nochmal = freestyleStarten;
  W.boostFrei = true;
  $('tafelText').textContent = '🤸 FREESTYLE · Esc = Menü';
  untermeldung(window.Handy && Handy.aktiv ? 'Endlos Boost! Knöpfe oben: ⚽ Ball zu dir · ⬆️ aufs Dach · 🎈 in die Luft' : 'Endlos Boost! R = Ball zu dir · T = Ball aufs Dach · G = Ball hoch in die Luft', 6);
  $('freestyleHilfe').classList.remove('versteckt'); freestyleListe();
}
function freestyleListe() {
  const ids = Object.keys(TRICKS), heute = ids.filter(k => trick.session[k]).length;
  $('freestyleHilfe').innerHTML = `<b>✨ Tricks heute: ${heute}/${ids.length}</b><div class="fsGitter">${ids.map(k => `<span class="${trick.session[k] ? 'ok' : profil.tricks[k] ? 'alt' : ''}" title="${TRICKS[k][2]}">${trick.session[k] ? '✅' : '⬜'} ${TRICKS[k][0]}</span>`).join('')}</div><small>${window.Handy && Handy.aktiv ? '⚽ ⬆️ 🎈 Knöpfe oben: Ball zu dir · aufs Dach · in die Luft' : '<kbd>R</kbd> Ball zu dir · <kbd>T</kbd> aufs Dach · <kbd>G</kbd> in die Luft'}</small>`;
}
function freestyleUpdate(dt) {
  const tr = spiel.training;
  ich.boost = 100;
  if (neu.KeyR) ballHolen('vor'); else if (neu.KeyT) ballHolen('dach'); else if (neu.KeyG) ballHolen('luft');
  if (tr.torT > 0) { tr.torT -= dt; if (tr.torT <= 0) ballHolen('mitte'); return; }
  if (ball.sichtbar && Math.abs(ball.pos.z) > LANG + W.ballR) {   // Tor im Freestyle: deine Explosion!
    torExplosion(profil.aus.explo, ball.pos.clone(), TEAMFARBE.blau); SFX.bumm(0.6); menge(2.5, 0.25); jubel = 1;
    meldung('⚽ TOR!', TEAMCSS.blau, 1.5);
    if (ball.letzter === ich) { trickMachen('tor'); if (trick.uhr - trick.schussUhr < 6 && Math.sign(trick.schussZ) === -Math.sign(ball.pos.z)) trickMachen('fernschuss'); }
    ball.sichtbar = false; ball.mesh.visible = false; tr.torT = 2;
  }
}
function ballHolen(art) {
  const f = vorne(ich); f.y = 0; if (f.lengthSq() < 0.01) f.set(0, 0, 1); f.normalize();
  ball.sichtbar = true; ball.mesh.visible = true; spiel.training.torT = 0; trick.kette = 0; ball.letzter = ball.vorletzter = null;
  const frei = () => feldAbstand(ball.pos.x, ball.pos.y, ball.pos.z) > W.ballR + 0.5;
  const setzen = r => {
    if (art === 'vor') { ball.pos.copy(ich.pos).addScaledVector(r, 14); ball.pos.y = 4; ball.vel.copy(r).multiplyScalar(-6); ball.vel.y = 6; }
    else { ball.pos.copy(ich.pos).addScaledVector(r, 10); ball.pos.y = Math.max(ball.pos.y, 3); ball.vel.copy(r).multiplyScalar(2); ball.vel.y = 24; }
  };
  if (art === 'dach') { ball.pos.copy(ich.pos).addScaledVector(oben(ich), AUTO_H.y + W.ballR + 0.3); ball.vel.copy(ich.vel); }
  else if (art === 'mitte') { ball.pos.set(0, 12, 0); ball.vel.set(0, 0, 0); }
  else {
    setzen(f);
    if (!frei()) { const zurMitte = new THREE.Vector3(-ich.pos.x, 0, -ich.pos.z); if (zurMitte.lengthSq() > 1) setzen(zurMitte.normalize()); }   // an der Wand? Dann von der Feldmitte her
    if (!frei()) { ball.pos.set(ich.pos.x * 0.8, 6, ich.pos.z * 0.8); }
  }
  SFX.kugel();
}

// ---------------- 📖 Trick-Buch ----------------
function trickBuchZeigen() {
  $('titel').classList.add('versteckt'); $('trickBuch').classList.remove('versteckt');
  const ids = Object.keys(TRICKS), geschafft = ids.filter(k => profil.tricks[k]).length;
  $('trickStil').innerHTML = `✨ <b>${profil.stil}</b> Stilpunkte · 📖 ${geschafft}/${ids.length} Tricks · 🔥 beste Combo: ${+profil.zaehler.besteCombo || 0}er<br><small>Mach mehrere Tricks schnell hintereinander (immer innerhalb von ${COMBO_ZEIT} Sekunden) – dann gibt's eine COMBO: Punkte ×2, ×3 … bis ×${COMBO_MAX}!</small>`;
  $('trickBuchListe').innerHTML = ids.map(k => { const [n, p, wie] = TRICKS[k], x = +profil.tricks[k] || 0; return `<div class="erf ${x ? 'ok' : ''}">${x ? '✅' : '⬜'} <b>${n}</b> <small style="color:#ffe27a">+${p}</small><br><small>${wie}${x ? ` · ${x}× geschafft` : ''}</small></div>`; }).join('');
  $('trickFrei').innerHTML = SHOP.explo.teile.filter(t => t[4]).map(t => `<span class="${profil.stil >= t[4] ? 'ok an' : ''}">${t[1]}<br><small>${profil.stil >= t[4] ? '✅ frei!' : `🔒 ${t[4]} ✨`}</small></span>`).join('');
}

// =====================================================================
//  🏁 TURNIER: 4 Runden gegen immer stärkere Teams
// =====================================================================
const TURNIER = [['Achtelfinale', 'Rostlauben FC', 0], ['Viertelfinale', 'Turbo-Schnecken', 1], ['Halbfinale', 'Blitz-Brüder', 2], ['Finale', 'Die Champions', 3]];
function turnierZeigen() {
  spiel.zustand = 'titel';
  for (const id of ['titel', 'ende', 'hud']) $(id).classList.add('versteckt');
  $('turnier').classList.remove('versteckt');
  const r = spiel.turnier ? spiel.turnier.runde : 0, aus = spiel.turnier && spiel.turnier.aus;
  $('turnierBaum').innerHTML = TURNIER.map(([runde, gegner, sk], i) => `<div class="runde ${i < r ? 'geschafft' : i === r && !aus ? 'jetzt' : ''}">${i < r ? '✅' : i === r ? (aus ? '❌' : '▶️') : '🔒'} <b>${runde}</b><br>gegen <i>${gegner}</i><br><small>${['😊', '😐', '😈', '👑'][sk]}</small></div>`).join('<span class="pfeil">➜</span>') + `<span class="pfeil">➜</span><div class="runde pokal ${r >= 4 ? 'jetzt' : ''}">🏆<br><b>Pokal</b><br><small>+500 🪙</small></div>`;
  $('turnierStart').textContent = r >= 4 || aus || !spiel.turnier ? 'NEUES TURNIER' : `${TURNIER[r][0].toUpperCase()} SPIELEN!`;
  $('turnierInfo').textContent = r >= 4 ? '🏆 Du hast das Turnier gewonnen! 🏆' : aus ? 'Ausgeschieden … versuch es nochmal!' : `Spiel ${$('wahlModus').value} gegen ${$('wahlModus').value}, deine Teamkollegen sind mittelstarke Bots.`;
}
function turnierSpielen() {
  if (!spiel.turnier || spiel.turnier.aus || spiel.turnier.runde >= 4) spiel.turnier = { runde: 0, aus: false };
  const [runde, gegner, sk] = TURNIER[spiel.turnier.runde], groesse = +$('wahlModus').value;
  const liste = autoListe([{ team: 'blau', typ: $('wahlAuto').value, name: 'Du', wer: 'ich', kos: profil.aus }], groesse).map(c => c.wer === 'bot' ? { ...c, skill: c.team === 'orange' ? sk : 1 } : c);
  spielStarten({ liste, groesse, zeit: +$('wahlZeit').value, skill: 1, modus: 'fussball' }, 'ich');
  spiel.turnierAktiv = true; untermeldung(`🏁 ${runde} gegen ${gegner}!`, 4);
}

// =====================================================================
//  🛒 GARAGE und 🏅 ERFOLGE (Menüs)
// =====================================================================
let garageKat = 'muster', garageAuto = null, garageWinkel = 0, garageSpurT = 0;
function garageOeffnen() {
  spiel.zustand = 'garage';
  $('titel').classList.add('versteckt'); $('garage').classList.remove('versteckt');
  $('garageTyp').value = $('wahlAuto').value;
  garageAutoBauen(); garageZeichnen();
}
function garageAutoBauen() {
  if (garageAuto) scene.remove(garageAuto.g);
  garageAuto = baueAuto($('wahlAuto').value, TEAMFARBE.blau, profil.aus);
  garageAuto.g.position.set(0, AUTO_H.y, 30); scene.add(garageAuto.g);
}
function garageZeichnen() {
  $('garageMuenzen').textContent = `🪙 ${profil.muenzen} · ✨ ${profil.stil}`;
  $('garageTabs').innerHTML = Object.entries(SHOP).map(([k, v]) => `<button data-kat="${k}" class="tab ${k === garageKat ? 'an' : ''}">${v.titel}</button>`).join('');
  $('garageListe').innerHTML = SHOP[garageKat].teile.map(([id, name, preis, farbe, stilNoetig]) => {
    const hat = besitzt(garageKat, id), an = profil.aus[garageKat] === id;
    return `<div class="teil ${an ? 'an' : ''} ${stilNoetig ? 'stilTeil' : ''}" data-id="${id}">${farbe ? `<span class="farbe" style="background:${farbe}"></span>` : ''}<b>${name}</b><br><small>${an ? '✅ ausgerüstet' : hat ? 'Anziehen' : stilNoetig ? `🔒 ${stilNoetig} ✨ Stilpunkte` : `🪙 ${preis}`}</small></div>`;
  }).join('');
  $('garageTest').classList.toggle('versteckt', garageKat !== 'explo');
}
function garageKlick(id) {
  const t = shopTeil(garageKat, id); if (!t) return;
  if (!besitzt(garageKat, id)) {
    if (t[4]) {   // nur mit Stilpunkten freischaltbar → Vorschau zeigen
      $('garageInfo').textContent = `🔒 Noch ${t[4] - profil.stil} ✨ Stilpunkte! Mach Tricks im Spiel oder im 🤸 Freestyle. (Vorschau 👀)`;
      if (garageKat === 'explo') torExplosion(id, garageAuto.g.position.clone().add(new THREE.Vector3(0, 2, 0)), TEAMFARBE.blau);
      return;
    }
    if (profil.muenzen < t[2]) { $('garageInfo').textContent = `Dafür brauchst du noch ${t[2] - profil.muenzen} 🪙 – spiel ein paar Spiele!`; ton(200, 0.2, 'square', 0.06); return; }
    profil.muenzen -= t[2]; profil.besitz.push(garageKat + ':' + id); $('garageInfo').textContent = `🎉 Gekauft: ${t[1]}!`; ton(880, 0.1, 'triangle', 0.08); ton(1320, 0.2, 'triangle', 0.08, null, 0.08);
    if (profil.besitz.length >= 10) erfolg('sammler');
  } else $('garageInfo').textContent = '';
  profil.aus[garageKat] = id; profilSpeichern();
  garageAutoBauen(); garageZeichnen();
  if (garageKat === 'explo') torExplosion(id, garageAuto.g.position.clone().add(new THREE.Vector3(0, 2, 0)), TEAMFARBE.blau);
}
function garageUpdate(dt) {
  if (!garageAuto) return;
  garageWinkel += dt * 0.4;
  garageAuto.g.rotation.y = garageWinkel * 0.8;
  for (const r of garageAuto.raeder) r.dreh.rotation.x += dt * (garageKat === 'spur' ? 12 : 1);
  if (garageAuto.k.userData.propeller) garageAuto.k.userData.propeller.rotation.y += dt * 12;
  const p = garageAuto.g.position;
  kamera.position.set(p.x + Math.cos(garageWinkel * 0.3 + 0.8) * 8, 3.2, p.z + Math.sin(garageWinkel * 0.3 + 0.8) * 8); kamera.lookAt(p.x, p.y + 0.5, p.z);
  garageAuto.flamme.visible = garageKat === 'spur';
  if (garageKat === 'spur' && (garageSpurT -= dt) <= 0) { garageSpurT = 0.04; spurPartikel(profil.aus.spur, p.clone().addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(garageAuto.g.quaternion), -2.4), 'blau', false); }
}
function garageSchliessen() { if (garageAuto) { scene.remove(garageAuto.g); garageAuto = null; } $('garage').classList.add('versteckt'); zumMenue(); }
function erfolgeZeigen() {
  $('titel').classList.add('versteckt'); $('erfolge').classList.remove('versteckt');
  const r = rangNr(profil.rang);
  $('erfolgeRang').innerHTML = RAENGE.map(([n, ab], i) => `<span class="${i === r ? 'an' : i < r ? 'ok' : ''}">${n}<br><small>${ab}</small></span>`).join('');
  $('erfolgeListe').innerHTML = ERFOLGE.map(([id, n, t, m]) => `<div class="erf ${profil.erfolge[id] ? 'ok' : ''}">${profil.erfolge[id] ? '✅' : '🔒'} <b>${n}</b><br><small>${t} · ${m} 🪙</small></div>`).join('');
}

// ---------------- Belohnung nach einem Spiel ----------------
function belohnung(sieg, meine, deren) {
  if (spiel.training) return '';
  const m = spiel.meine, skill = spiel.turnierAktiv ? TURNIER[Math.min(3, spiel.turnier.runde)][2] : spiel.skill;
  const stilMuenzen = Math.min(50, Math.floor((spiel.stilSpiel || 0) / 100));
  let muenzen = (sieg ? 50 : 20) + m.tore * 10 + m.demos * 10 + Math.min(20, Math.floor((ich ? ich.stat.ballkontakte : 0) / 2)) + stilMuenzen;
  let punkte = sieg ? 20 + skill * 5 : 5; punkte += m.tore * 2;
  const rangVorher = rangNr(profil.rang);
  profil.rang += punkte; profil.muenzen += muenzen;
  if (sieg) { const n = zaehle('siege'); erfolg('sieg1'); if (n >= 10) erfolg('sieg10'); if (deren === 0) erfolg('zuNull'); if (spiel.verlaengerung) erfolg('verlaengerung'); if (!netz.aktiv && skill >= 2) erfolg('profi'); if (spiel.modus === 'chaos') erfolg('chaos'); }
  if (netz.aktiv) erfolg('online');
  let extra = '';
  if (spiel.turnierAktiv) {
    const T = spiel.turnier;
    if (sieg) { T.runde++; if (T.runde >= 4) { profil.muenzen += 500; muenzen += 500; erfolg('turnier'); extra = '<br><span style="font-size:40px">🏆</span><br><b style="color:#ffd23f">TURNIERSIEGER!</b>'; } }
    else T.aus = true;
  }
  if (rangNr(profil.rang) >= 2) erfolg('gold');
  profilSpeichern();
  const rangNeu = rangNr(profil.rang);
  return `<div class="belohnung">${spiel.stilSpiel ? `✨ ${spiel.stilSpiel} Stilpunkte für Tricks (+${stilMuenzen} 🪙)<br>` : ''}+${muenzen} 🪙 · +${punkte} Rangpunkte${rangNeu > rangVorher ? `<br><b style="color:#ffd23f">⬆️ AUFGESTIEGEN: ${RAENGE[rangNeu][0]}!</b>` : ''}${extra}</div>`;
}

// =====================================================================
//  MENÜS
// =====================================================================
function pausieren() {
  if (spiel.zustand !== 'spiel') return;
  spiel.pause = !spiel.pause;   // online läuft das Spiel trotzdem weiter!
  $('pause').classList.toggle('versteckt', !spiel.pause);
  $('weiter').textContent = 'WEITER'; $('zumMenue').textContent = netz.aktiv ? 'Raum verlassen' : 'Zum Menü';
}
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') pausieren();
  if (e.code === 'KeyM' && !(e.target && e.target.tagName === 'INPUT')) { audioStart(); musikUmschalten(); }
});
$('spielen').onclick = () => { audioStart(); neuesSpiel(); };
$('weiter').onclick = () => pausieren();
$('zumMenue').onclick = () => { spiel.pause = false; $('pause').classList.add('versteckt'); if (netz.aktiv) onlineVerlassen(); else zumMenue(); };
$('nochmal').onclick = () => { audioStart(); if (netz.host) zurueckInDenRaum(); else if (netz.aktiv) return; else if (spiel.turnierAktiv) turnierZeigen(); else if (spiel.nochmal) spiel.nochmal(); else neuesSpiel(); };
$('turnierKnopf').onclick = () => { audioStart(); turnierZeigen(); };
$('turnierStart').onclick = () => { audioStart(); turnierSpielen(); };
$('turnierZurueck').onclick = () => zumMenue();
$('trainingKnopf').onclick = () => {
  audioStart(); $('titel').classList.add('versteckt'); $('trainingMenue').classList.remove('versteckt');
  $('trainingListe').innerHTML = `<button class="trainBtn frei" data-art="freestyle">🤸 Freestyle-Platz<br><small>Freies Spielen: endlos Boost, Ball holen mit R / T / G – übe Tricks für ✨ Stilpunkte!<br>Beste Combo: ${+profil.zaehler.besteCombo || 0}er</small></button>` + Object.entries(TRAINING).map(([k, t]) => `<button class="trainBtn" data-art="${k}">${t.titel}<br><small>${t.info}<br>Rekord: ${profil.training[k] ? '⭐'.repeat(profil.training[k].sterne) : '–'}</small></button>`).join('');
};
$('trainingListe').onclick = e => { const b = e.target.closest && e.target.closest('[data-art]'); if (b) { if (b.dataset.art === 'freestyle') freestyleStarten(); else trainingStarten(b.dataset.art); } };
$('trickKnopf').onclick = () => { audioStart(); trickBuchZeigen(); };
$('trickZurueck').onclick = () => zumMenue();
$('trickFreestyle').onclick = () => { audioStart(); freestyleStarten(); };
$('trainingZurueck').onclick = () => zumMenue();
$('garageKnopf').onclick = () => { audioStart(); garageOeffnen(); };
$('garageTabs').onclick = e => { const b = e.target.closest && e.target.closest('[data-kat]'); if (b) { garageKat = b.dataset.kat; $('garageInfo').textContent = ''; garageZeichnen(); } };
$('garageListe').onclick = e => { const b = e.target.closest && e.target.closest('[data-id]'); if (b) garageKlick(b.dataset.id); };
$('garageTyp').onchange = e => { $('wahlAuto').value = e.target.value; garageAutoBauen(); };
$('garageTest').onclick = () => { if (garageAuto) torExplosion(profil.aus.explo, garageAuto.g.position.clone().add(new THREE.Vector3(0, 2, 0)), TEAMFARBE.blau); };
$('garageFertig').onclick = () => garageSchliessen();
$('erfolgeKnopf').onclick = () => { audioStart(); erfolgeZeigen(); };
$('erfolgeZurueck').onclick = () => zumMenue();
$('menue').onclick = () => { if (netz.aktiv) onlineVerlassen(); else zumMenue(); };
function zumMenue() {
  comboEnde();
  spiel.zustand = 'titel'; spiel.pause = false;
  trainingAufraeumen(); replayStoppen(); weltSetzen(null);
  toreOffen = true; arena.userData.torGruppe.visible = true; arena.userData.korbGruppe.visible = false; spiel.modus = 'fussball';
  if (garageAuto) { scene.remove(garageAuto.g); garageAuto = null; }
  for (const id of ['hud', 'ende', 'online', 'lobby', 'pause', 'garage', 'erfolge', 'turnier', 'trainingMenue', 'trickBuch']) $(id).classList.add('versteckt');
  $('titel').classList.remove('versteckt'); musikSpielen('menue');
  $('nochmal').classList.remove('versteckt'); $('nochmal').textContent = 'NOCHMAL'; $('menue').textContent = 'Zum Menü';
  statistikZeigen(); profilZeigen();
}
statistikZeigen(); profilZeigen();

// =====================================================================
//  HAUPTSCHLEIFE
// =====================================================================
function update(dtEcht) {
  const laeuft = spiel.zustand === 'spiel' && (!spiel.pause || netz.aktiv);
  if (laeuft) {
    const dt = dtEcht * spiel.zeitlupe;
    if (ich) { if (spiel.pause) leereEingabe(ich); else spielerEingabe(ich); }
    if (!netz.gast) {
      const teams = ['blau', 'orange']; if (spiel.kickoffNr && Math.random() < dtEcht * 3) teams.forEach(rollenVerteilen);
      for (const a of spiel.autos) if (!a.mensch) botDenken(a, dt);
    }
    const eingefroren = spiel.phase === 'anstoss';
    const SUB = 2, h = dt / SUB;
    for (let s = 0; s < (spiel.phase === 'wiederholung' ? 0 : SUB); s++) {   // während der Wiederholung steht alles still
      for (const a of spiel.autos) autoUpdate(a, h, eingefroren);
      if (ich && spiel.phase === 'spiel') trickPhysik(ich, h);
      if (!eingefroren && ball.sichtbar) ballUpdate(h);
      for (const a of spiel.autos) autoBall(a);
      for (let i = 0; i < spiel.autos.length; i++) for (let j = i + 1; j < spiel.autos.length; j++) autoAuto(spiel.autos[i], spiel.autos[j]);
    }
    polsterUpdate(dt);
    if (netz.gast) gastPhase(dtEcht); else phaseUpdate(dtEcht);
    if (spiel.phase === 'wiederholung' && neu.Space && !netz.gast) spiel.phaseT = 0;   // Wiederholung überspringen
    if (replay.aktiv && spiel.phase !== 'wiederholung') replayStoppen();
    replayAufnehmen(dtEcht);
    trickUpdate(dtEcht);
    if (ich && ich.boden && ich.n.y < 0.5 && spiel.phase === 'spiel' && zaehle('wand', dt) >= 60) erfolg('wand');
  }
  if (netz.aktiv) netzUpdate(dtEcht);
  if (spiel.zustand === 'spiel' || spiel.zustand === 'ende') {
    const imReplay = replay.aktiv && spiel.phase === 'wiederholung' && spiel.zustand === 'spiel';
    if (imReplay) replayUpdate(dtEcht); else modelleUpdate(dtEcht * (laeuft ? spiel.zeitlupe : 0));
    if (spiel.zustand === 'spiel') { if (!imReplay) kameraUpdate(dtEcht); hudUpdate(dtEcht); }
    else { const t = performance.now() / 4000; kamera.position.set(Math.cos(t) * 92, 40, Math.sin(t) * 118); kamera.lookAt(0, 0, 0); }
  } else if (spiel.zustand === 'garage') garageUpdate(dtEcht);
  else {
    const t = performance.now() / 6000;
    kamera.position.set(Math.cos(t) * 98, 42, Math.sin(t) * 124); kamera.lookAt(0, 2, 0);
    ball.mesh.position.set(0, BALL_R + Math.abs(Math.sin(performance.now() / 400)) * 3, 0);
  }
  effekteUpdate(dtEcht);
  fansUpdate(dtEcht);
  motorTon();
  musikUpdate();
  for (const k in neu) delete neu[k];
}
let letzte = performance.now();
function schleife(t) {
  const dt = Math.min(0.05, (t - letzte) / 1000); letzte = t;
  update(dt);
  if (renderer) renderer.render(scene, kamera);
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);

// =====================================================================
//  🌐 ONLINE – mit Freunden über Raum-Codes (PeerJS). Der Host rechnet das Spiel,
//  die Gäste schicken ihre Tasten und rechnen ihr eigenes Auto voraus.
// =====================================================================
const EV = {
  zahl: n => { meldung(String(n), '#fff', 1); SFX.piep(); },
  los: () => { meldung('LOS!', '#ffd23f', 0.8); SFX.los(); },
  ot: () => { meldung('⏱ VERLÄNGERUNG!', '#ffd23f', 2); untermeldung('Das nächste Tor gewinnt!', 3); SFX.pfiff(); musikSpielen('verlaengerung'); },
  tor: (...x) => torZeigen(...x),
  chaos: n => chaosZeigen(n),
  wdh: () => replayStarten(),
  demo: (...x) => demoZeigen(...x),
  ende: (...x) => endeZeigen(...x),
  kugel: (i, gross) => { if (spiel.autos[i] === ich) gross ? SFX.grosseKugel() : SFX.kugel(); },
};
function leereEingabe(a) { Object.assign(a.ein, { gas: 0, lenk: 0, sprung: false, boost: false, drift: false, nick: 0, gier: 0, roll: 0 }); }
const zahl = (x, a = -1, b = 1) => clamp(Number.isFinite(+x) ? +x : 0, a, b);
const V3 = (z, i) => new THREE.Vector3(+z[i] || 0, +z[i + 1] || 0, +z[i + 2] || 0);

function ladePeerJS() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, fehler) => {
    const sc = document.createElement('script');
    sc.src = PEERJS_URL; sc.onload = ok; sc.onerror = () => fehler(new Error('PeerJS nicht geladen'));
    document.head.appendChild(sc);
  });
}
function neuerCode() {
  const z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = ''; for (let k = 0; k < 4; k++) c += z[Math.floor(Math.random() * z.length)];
  return c;
}
function fehlerText(e) {
  if (e && e.type === 'peer-unavailable') return 'Raum nicht gefunden – stimmt der Code?';
  if (e && (e.type === 'network' || e.type === 'server-error')) return 'Keine Verbindung zum Vermittlungs-Server (Internet?)';
  return (e && (e.type || e.message)) || 'unbekannter Fehler';
}
// PeerJS verschickt JSON nur bis ca. 16 KB – größere Nachrichten werden in Stücke geteilt
const STUECK = 4000;
let teilNr = 0;
function senden(conn, n) {
  try {
    if (!conn || !conn.open) return;
    const text = JSON.stringify(n);
    if (text.length <= STUECK) { conn.send(n); return; }
    const id = ++teilNr, anzahl = Math.ceil(text.length / STUECK);
    for (let k = 0; k < anzahl; k++) conn.send({ t: 'teil', id, k, n: anzahl, s: text.slice(k * STUECK, (k + 1) * STUECK) });
  } catch (e) { /* egal */ }
}
const halbeTeile = new Map();
function teilEmpfangen(d, von, weiter) {
  const key = von + '-' + d.id;
  let T = halbeTeile.get(key);
  if (!T) { T = { st: [], da: 0 }; halbeTeile.set(key, T); }
  if (typeof d.s !== 'string' || T.st[d.k] !== undefined) return;
  T.st[d.k] = d.s; T.da++;
  if (T.da < d.n) return;
  halbeTeile.delete(key);
  let ganz; try { ganz = JSON.parse(T.st.join('')); } catch (e) { return; }
  if (ganz && ganz.t !== 'teil') weiter(ganz);
}
function onStatus(t) { $('onStatus').textContent = t; }
function meinName() {
  const n = ($('onName').value || '').trim().slice(0, 12) || 'Fahrer' + Math.floor(rnd(10, 99));
  try { localStorage.setItem('turbotor-name', n); } catch (e) { /* egal */ }
  return n;
}

// ---------------- Gastgeber (Host) ----------------
async function raumErstellen(versuch = 0) {
  if (netz.peer && versuch === 0) return;
  netz.name = meinName();
  onStatus('⏳ Raum wird erstellt …');
  if (!window.Peer) { try { await ladePeerJS(); } catch (e) { onStatus('❌ Online konnte nicht geladen werden (Internet?)'); return; } }
  const code = neuerCode();
  const peer = new window.Peer(VORSILBE + code);
  netz.peer = peer;
  peer.on('open', () => {
    Object.assign(netz, { aktiv: true, host: true, gast: false, code, laeuft: false });
    netz.meinAuto = $('lobAuto').value = $('wahlAuto').value;
    lobbyAktualisieren(); lobbyZeigen();
  });
  peer.on('connection', conn => neuerGast(conn));
  peer.on('disconnected', () => { try { if (netz.peer === peer) peer.reconnect(); } catch (e) { /* egal */ } });
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && versuch < 3) { peer.destroy(); netz.peer = null; raumErstellen(versuch + 1); return; }
    if (!netz.aktiv) { peer.destroy(); netz.peer = null; onStatus('❌ ' + fehlerText(e)); }
  });
}
function neuerGast(conn) {
  conn.on('data', d => {
    if (d && d.t === 'teil') { teilEmpfangen(d, conn.peer, x => hostEmpfangen(conn, x)); return; }
    hostEmpfangen(conn, d);
  });
  conn.on('close', () => gastWeg(conn.peer));
  conn.on('error', () => gastWeg(conn.peer));
}
function hostEmpfangen(conn, d) {
  if (!d || typeof d !== 'object' || !netz.host) return;
  let g = netz.gaeste.get(conn.peer);
  if (d.t === 'hallo') {
    if (g) return;
    if (netz.gaeste.size + 1 >= MAX_SPIELER) { senden(conn, { t: 'voll' }); setTimeout(() => conn.close(), 500); return; }
    g = { pid: conn.peer, conn, name: String(d.n || 'Gast').slice(0, 12), typ: AUTO_TYPEN[d.typ] ? d.typ : 'sportwagen', kos: kosPruefen(d.kos), idx: null, seq: 0, empfT: performance.now() };
    netz.gaeste.set(conn.peer, g);
    if (d.v !== SPIEL_VERSION) senden(conn, { t: 'version' });
    lobbyAktualisieren();
    if (netz.laeuft) { senden(conn, { t: 'wartet' }); ticker(`👋 ${g.name} wartet im Raum`, 'blau'); }
    SFX.kugel();
    return;
  }
  if (!g) return;
  if (d.t === 'tschuess') { gastWeg(conn.peer); return; }
  if (d.t === 'auto') { if (AUTO_TYPEN[d.typ]) { g.typ = d.typ; if (!netz.laeuft) lobbyAktualisieren(); } return; }
  if (d.t === 'i') {
    const a = g.idx !== null ? spiel.autos[g.idx] : null;
    if (!netz.laeuft || !a || a.wer !== g.pid) return;
    Object.assign(a.ein, { gas: zahl(d.g), lenk: zahl(d.l), sprung: !!d.sp, boost: !!d.b, drift: !!d.d, nick: zahl(d.n), gier: zahl(d.y), roll: zahl(d.r) });
    g.seq = d.s | 0; g.empfT = performance.now();
  }
}
function gastWeg(pid) {
  const g = netz.gaeste.get(pid);
  if (!g) return;
  netz.gaeste.delete(pid);
  const a = g.idx !== null ? spiel.autos[g.idx] : null;
  if (netz.laeuft && a && a.wer === pid) {   // sein Auto fährt als Bot weiter
    a.mensch = false; a.wer = 'bot'; a.name = g.name + ' 🤖';
    ticker(`👋 ${g.name} ist weg – ein Bot fährt weiter`, a.team);
  }
  if (!netz.laeuft) lobbyAktualisieren();
}
function teamsVerteilen() {
  const leute = [{ wer: 'host', name: netz.name, typ: netz.meinAuto, kos: profil.aus }, ...[...netz.gaeste.values()].map(g => ({ wer: g.pid, name: g.name, typ: g.typ, kos: g.kos }))];
  return leute.map((l, i) => ({ ...l, team: netz.einst.teams === 'zusammen' ? (i < 5 ? 'blau' : 'orange') : (i % 2 ? 'orange' : 'blau') }));
}
function lobbyAktualisieren(zurueck = false) {
  if (!netz.host) return;
  netz.lobby = { code: netz.code, spieler: teamsVerteilen(), einst: { ...netz.einst } };
  for (const g of netz.gaeste.values()) senden(g.conn, { t: 'lobby', L: netz.lobby, zurueck });
  if (!$('lobby').classList.contains('versteckt')) lobbyZeichnen();
}
function lobbyZeigen() {
  spiel.zustand = 'lobby'; spiel.pause = false;
  for (const id of ['hud', 'ende', 'titel', 'online', 'pause']) $(id).classList.add('versteckt');
  $('lobby').classList.remove('versteckt'); musikSpielen('menue');
  lobbyZeichnen();
}
function lobbyZeichnen() {
  const L = netz.lobby; if (!L) return;
  $('lobCode').textContent = L.code;
  const E = L.einst, groesse = groesseFuer(L);
  const spalte = team => {
    const leute = L.spieler.filter(s => s.team === team);
    let h = `<div class="lobTeam"><b style="color:${TEAMCSS[team]}">Team ${TEAMNAME[team]}</b><br>`;
    for (const s of leute) h += `${s.wer === 'host' ? '👑 ' : '🙂 '}${s.name.replace(/[<>&]/g, '')} <small>${AUTO_TYPEN[s.typ] || ''}</small><br>`;
    for (let i = leute.length; i < groesse; i++) h += '🤖 <i>Bot</i><br>';
    return h + '</div>';
  };
  $('lobSpieler').innerHTML = spalte('blau') + spalte('orange');
  const sel = (id, opts, wert) => `<select id="${id}"${netz.host ? '' : ' disabled'}>${opts.map(([v, t]) => `<option value="${v}"${String(v) === String(wert) ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  $('lobEinst').innerHTML =
    sel('lobSpielmodus', [['fussball', '⚽ Fußball'], ['korb', '🏀 Korb-Ball'], ['chaos', '🎲 Chaos']], E.modus || 'fussball') +
    sel('lobTeams', [['gegen', '⚔️ Gegeneinander'], ['zusammen', '🤝 Zusammen gegen Bots']], E.teams) +
    sel('lobGroesse', [[1, '1 gegen 1'], [2, '2 gegen 2'], [3, '3 gegen 3'], [4, '4 gegen 4'], [5, '5 gegen 5']], E.groesse) +
    sel('lobZeit', [[120, '2 Minuten'], [180, '3 Minuten'], [300, '5 Minuten']], E.zeit) +
    sel('lobSkill', [[0, '😊 Leichte Bots'], [1, '😐 Mittlere Bots'], [2, '😈 Profi-Bots']], E.skill);
  if (netz.host) {
    $('lobTeams').onchange = e => { netz.einst.teams = e.target.value; lobbyAktualisieren(); };
    $('lobSpielmodus').onchange = e => { netz.einst.modus = e.target.value; lobbyAktualisieren(); };
    $('lobGroesse').onchange = e => { netz.einst.groesse = +e.target.value; lobbyAktualisieren(); };
    $('lobZeit').onchange = e => { netz.einst.zeit = +e.target.value; lobbyAktualisieren(); };
    $('lobSkill').onchange = e => { netz.einst.skill = +e.target.value; lobbyAktualisieren(); };
  }
  $('lobStart').classList.toggle('versteckt', !netz.host);
  $('lobInfo').textContent = netz.host
    ? (netz.gaeste.size ? `${netz.gaeste.size + 1} Spieler im Raum – drück ANPFIFF, wenn alle da sind!` : 'Sag deinen Freunden den Code! Du kannst auch alleine anpfeifen.')
    : (netz.wartet ? 'Das Spiel läuft gerade – du bist beim nächsten Anpfiff dabei!' : 'Warte, bis der Host anpfeift …');
}
function groesseFuer(L) {
  const proTeam = Math.max(...['blau', 'orange'].map(t => L.spieler.filter(s => s.team === t).length));
  return clamp(Math.max(L.einst.groesse, proTeam), 1, 5);
}
function lobbyStarten() {
  if (!netz.host) return;
  lobbyAktualisieren();
  const L = netz.lobby, groesse = groesseFuer(L);
  const cfg = { liste: autoListe(L.spieler.map(s => ({ team: s.team, typ: s.typ, name: s.name, wer: s.wer, kos: s.kos })), groesse), groesse, zeit: L.einst.zeit, skill: L.einst.skill, modus: L.einst.modus };
  netz.laeuft = true; netz.evt = []; netz.snapT = 0;
  for (const g of netz.gaeste.values()) {
    g.idx = cfg.liste.findIndex(c => c.wer === g.pid); if (g.idx < 0) g.idx = null;
    g.seq = 0; senden(g.conn, { t: 'start', cfg });
  }
  spielStarten(cfg, 'host');
}
function zurueckInDenRaum() {
  if (!netz.host) return;
  netz.laeuft = false;
  for (const g of netz.gaeste.values()) g.idx = null;
  lobbyZeigen(); lobbyAktualisieren(true);
}
// Zustand aller Autos + Ball an die Gäste schicken (20× pro Sekunde)
function hostSenden() {
  const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
  const autos = spiel.autos.map(a => {
    const e = a.ein;
    const fl = (a.boden ? 1 : 0) | (a.boostet ? 2 : 0) | (e.sprung ? 4 : 0) | (e.drift ? 8 : 0) | (a.doppelDa ? 16 : 0) | (a.sprungAlt ? 32 : 0) | (e.boost ? 64 : 0);
    return [r2(a.pos.x), r2(a.pos.y), r2(a.pos.z), r2(a.vel.x), r2(a.vel.y), r2(a.vel.z), r3(a.q.x), r3(a.q.y), r3(a.q.z), r3(a.q.w), r3(a.yaw),
      Math.round(a.boost), r2(a.kaputt), fl, r2(e.gas), r2(e.lenk), r2(e.nick), r2(e.gier), r2(e.roll), r2(a.saltoT), r2(a.dreh.x), r2(a.dreh.y), r2(a.dreh.z), r2(a.sprungT)];
  });
  const basis = {
    t: 's', a: autos, b: [r2(ball.pos.x), r2(ball.pos.y), r2(ball.pos.z), r2(ball.vel.x), r2(ball.vel.y), r2(ball.vel.z)], bs: ball.sichtbar ? 1 : 0,
    ph: spiel.phase, pt: r2(spiel.phaseT), z: r2(spiel.zeit), ot: spiel.verlaengerung ? 1 : 0, zl: r2(spiel.zeitlupe), to: [spiel.tore.blau, spiel.tore.orange],
    pd: POLSTER.map(P => P.weg > 0 ? 1 : 0).join(''), e: netz.evt, ch: spiel.chaos || '', ct: Math.round(spiel.chaosT || 0),
  };
  netz.evt = [];
  const jetzt = performance.now();
  for (const g of netz.gaeste.values()) if (g.idx !== null) senden(g.conn, { ...basis, k: g.seq, w: r3((jetzt - g.empfT) / 1000) });
}

// ---------------- Gast ----------------
async function beitreten() {
  if (netz.peer) return;
  const code = ($('onCode').value || '').trim().toUpperCase();
  if (code.length !== 4) { onStatus('Der Code hat 4 Zeichen!'); return; }
  netz.name = meinName();
  onStatus('⏳ Verbinde …');
  if (!window.Peer) { try { await ladePeerJS(); } catch (e) { onStatus('❌ Online konnte nicht geladen werden (Internet?)'); return; } }
  const peer = new window.Peer();
  netz.peer = peer;
  const abbruch = setTimeout(() => { if (!netz.aktiv && netz.peer === peer) { peer.destroy(); netz.peer = null; onStatus('❌ Keine Antwort – stimmt der Code?'); } }, 12000);
  peer.on('open', () => {
    const conn = peer.connect(VORSILBE + code, { serialization: 'json', reliable: true });
    netz.conn = conn;
    conn.on('open', () => {
      clearTimeout(abbruch);
      Object.assign(netz, { aktiv: true, host: false, gast: true, code, wartet: false });
      netz.meinAuto = $('lobAuto').value = $('wahlAuto').value;
      senden(conn, { t: 'hallo', n: netz.name, v: SPIEL_VERSION, typ: netz.meinAuto, kos: profil.aus });
      onStatus('✅ Verbunden!');
    });
    conn.on('data', d => {
      if (d && d.t === 'teil') { teilEmpfangen(d, 'host', gastEmpfangen); return; }
      gastEmpfangen(d);
    });
    conn.on('close', () => { if (netz.aktiv && netz.gast) onlineVerlassen('Die Verbindung zum Host ist weg.'); });
  });
  peer.on('error', e => { if (!netz.aktiv) { clearTimeout(abbruch); peer.destroy(); netz.peer = null; onStatus('❌ ' + fehlerText(e)); } });
}
function gastEmpfangen(d) {
  if (!d || typeof d !== 'object' || !netz.gast) return;
  if (d.t === 's') snapAnwenden(d);
  else if (d.t === 'lobby' && d.L && Array.isArray(d.L.spieler)) {
    netz.lobby = d.L;
    if (d.zurueck || spiel.zustand === 'titel' || spiel.zustand === 'lobby') { if (d.zurueck) netz.wartet = false; lobbyZeigen(); }
  } else if (d.t === 'start' && d.cfg && Array.isArray(d.cfg.liste)) { netz.wartet = false; spielStarten(d.cfg, netz.peer.id); }
  else if (d.t === 'wartet') { netz.wartet = true; lobbyZeichnen(); }
  else if (d.t === 'voll') onlineVerlassen('Der Raum ist schon voll (10 Spieler).');
  else if (d.t === 'version') onlineVerlassen('Du hast eine andere Spiel-Version – lade die Seite neu (F5)!');
  else if (d.t === 'tschuess') onlineVerlassen('Der Host hat den Raum zugemacht.');
}
function snapAnwenden(d) {
  if (spiel.zustand !== 'spiel' || !Array.isArray(d.a)) return;
  const jetzt = performance.now();
  if (netz.sendZeiten.has(d.k)) netz.rtt = netz.rtt * 0.8 + 0.2 * clamp((jetzt - netz.sendZeiten.get(d.k)) / 1000 - (+d.w || 0), 0, 1);
  spiel.phase = String(d.ph); spiel.phaseT = +d.pt || 0; spiel.zeit = +d.z || 0; spiel.verlaengerung = !!d.ot; spiel.zeitlupe = clamp(+d.zl || 1, 0.1, 1);
  if (Array.isArray(d.to)) { spiel.tore.blau = d.to[0] | 0; spiel.tore.orange = d.to[1] | 0; }
  if (typeof d.ch === 'string' && (d.ch || null) !== spiel.chaos) weltSetzen(d.ch);
  d.a.forEach((z, i) => {
    const a = spiel.autos[i]; if (!a || !Array.isArray(z)) return;
    const warKaputt = a.kaputt > 0;
    a.boost = +z[11] || 0; a.kaputt = +z[12] || 0;
    if (a.kaputt > 0) { a.modell.g.visible = false; a.modell.flamme.visible = false; return; }
    a.modell.g.visible = true;
    const hp = V3(z, 0), hv = V3(z, 3), fl = z[13] | 0;
    if (a === ich && !warKaputt && spiel.phase === 'spiel') { abgleichen(a, hp, hv, +z[10] || 0, !!(fl & 1), d.k, +d.w || 0, jetzt); return; }
    if (a === ich && spiel.phase === 'tor') { a.pos.lerp(hp, 0.3); a.vel.lerp(hv, 0.5); return; }
    a.pos.copy(hp); a.vel.copy(hv);
    if (a !== ich) a.pos.addScaledVector(hv, Math.min(0.15, netz.rtt / 2));
    a.q.set(+z[6] || 0, +z[7] || 0, +z[8] || 0, +z[9] || 1).normalize(); a.yaw = +z[10] || 0;
    a.boden = !!(fl & 1); a.f.copy(vorne(a)); if (a.boden) a.n.copy(oben(a)); else a.n.set(0, 1, 0); a.doppelDa = !!(fl & 16); a.saltoT = +z[19] || 0; a.dreh.set(+z[20] || 0, +z[21] || 0, +z[22] || 0); a.sprungT = +z[23] || 0;
    if (a !== ich) {
      a.boostet = !!(fl & 2); a.sprungAlt = !!(fl & 32);
      Object.assign(a.ein, { gas: zahl(z[14]), lenk: zahl(z[15]), sprung: !!(fl & 4), boost: !!(fl & 64), drift: !!(fl & 8), nick: zahl(z[16]), gier: zahl(z[17]), roll: zahl(z[18]) });
    } else netz.verlauf = [];
  });
  if (Array.isArray(d.b)) {
    const hp = V3(d.b, 0), hv = V3(d.b, 3), vor = Math.min(0.15, netz.rtt / 2);
    hp.addScaledVector(hv, vor);
    if (hp.y > W.ballR + 0.1) { hp.y -= 0.5 * W.g * vor * vor; hv.y -= W.g * vor; }
    hp.y = Math.max(W.ballR, hp.y);
    const war = ball.sichtbar;
    ball.sichtbar = !!d.bs; ball.mesh.visible = ball.sichtbar;
    if (!war || spiel.phase !== 'spiel' || ball.pos.distanceTo(hp) > 5) { ball.pos.copy(hp); ball.vel.copy(hv); }
    else { ball.pos.lerp(hp, 0.3); ball.vel.lerp(hv, 0.6); }
  }
  if (typeof d.pd === 'string') POLSTER.forEach((P, i) => { P.weg = d.pd[i] === '1' ? 1 : 0; });
  for (const e of Array.isArray(d.e) ? d.e : []) { const f = Array.isArray(e) && EV[e[0]]; if (f) { try { f(...e.slice(1)); } catch (x) { console.warn(x); } } }
}
// Eigenes Auto: mit dem vergleichen, was der Host zur gleichen Zeit hatte, und sanft korrigieren
function abgleichen(a, hp, hv, hyaw, hboden, k, w, jetzt) {
  const t0 = netz.sendZeiten.get(k);
  if (t0 === undefined) { a.pos.lerp(hp, 0.1); a.vel.lerp(hv, 0.1); return; }
  const ziel = t0 + w * 1000;
  let h = null, best = 1e9;
  for (const v of netz.verlauf) { const dd = Math.abs(v.t - ziel); if (dd < best) { best = dd; h = v; } }
  if (!h || best > 120) { a.pos.lerp(hp, 0.15); a.vel.lerp(hv, 0.15); return; }
  const dp = hp.clone().sub(h.pos), dv = hv.clone().sub(h.vel);
  if (dp.length() > 7) { a.pos.copy(hp).addScaledVector(hv, clamp((jetzt - ziel) / 1000, 0, 0.3)); a.vel.copy(hv); netz.verlauf = []; return; }
  const K = 0.4; dp.multiplyScalar(K); dv.multiplyScalar(K);
  a.pos.add(dp); a.vel.add(dv);
  let dyaw = 0;
  if (hboden && h.boden && a.boden && a.n.y > 0.95) { dyaw = winkelDiff(hyaw, h.yaw) * K; a.yaw += dyaw; aufYaw(a); }
  for (const v of netz.verlauf) if (v.t > h.t) { v.pos.add(dp); v.vel.add(dv); v.yaw += dyaw; }
  netz.verlauf = netz.verlauf.filter(v => v.t >= h.t);
}
function gastPhase(dt) {   // Gast: Uhr zwischen den Paketen weiterlaufen lassen
  if (spiel.phase === 'spiel') spiel.zeit = spiel.verlaengerung ? spiel.zeit + dt : Math.max(0, spiel.zeit - dt);
}
function netzUpdate(dt) {
  if (netz.host) {
    if (netz.laeuft && spiel.zustand === 'spiel') { netz.snapT += dt; if (netz.snapT >= 0.05) { netz.snapT = 0; hostSenden(); } }
    return;
  }
  if (!netz.gast || spiel.zustand !== 'spiel' || !ich) return;
  const jetzt = performance.now();
  netz.verlauf.push({ t: jetzt, pos: ich.pos.clone(), vel: ich.vel.clone(), yaw: ich.yaw, boden: ich.boden });
  if (netz.verlauf.length > 150) netz.verlauf.shift();
  const e = ich.ein;
  if (e.sprung && !netz.sprungAlt) netz.sprungKante = true;
  netz.sprungAlt = e.sprung;
  netz.sendT += dt;
  if (netz.sendT < 1 / 30) return;
  netz.sendT = 0;
  const r2 = x => Math.round(x * 100) / 100;
  netz.seq++;
  senden(netz.conn, { t: 'i', s: netz.seq, g: r2(e.gas), l: r2(e.lenk), sp: e.sprung || netz.sprungKante ? 1 : 0, b: e.boost ? 1 : 0, d: e.drift ? 1 : 0, n: r2(e.nick), y: r2(e.gier), r: r2(e.roll) });
  netz.sprungKante = false;
  netz.sendZeiten.set(netz.seq, jetzt);
  if (netz.sendZeiten.size > 200) netz.sendZeiten.delete(netz.seq - 200);
}
function onlineVerlassen(text) {
  if (netz.gast) senden(netz.conn, { t: 'tschuess' });
  if (netz.host) for (const g of netz.gaeste.values()) senden(g.conn, { t: 'tschuess' });
  const peer = netz.peer;
  setTimeout(() => { try { if (peer) peer.destroy(); } catch (e) { /* egal */ } }, 400);
  Object.assign(netz, { aktiv: false, host: false, gast: false, peer: null, conn: null, laeuft: false, evt: [], lobby: null, wartet: false });
  netz.gaeste = new Map(); netz.verlauf = []; netz.sendZeiten.clear();
  zumMenue();
  if (text) { $('titel').classList.add('versteckt'); $('online').classList.remove('versteckt'); onStatus('⚠️ ' + text); }
}
// Knöpfe
$('onlineKnopf').onclick = () => {
  audioStart();
  try { $('onName').value = localStorage.getItem('turbotor-name') || ''; } catch (e) { /* egal */ }
  $('titel').classList.add('versteckt'); $('online').classList.remove('versteckt'); onStatus('');
};
$('onZurueck').onclick = () => { if (netz.peer && !netz.aktiv) { try { netz.peer.destroy(); } catch (e) { /* egal */ } netz.peer = null; } $('online').classList.add('versteckt'); $('titel').classList.remove('versteckt'); };
$('onErstellen').onclick = () => raumErstellen();
$('onBeitreten').onclick = () => beitreten();
$('onCode').addEventListener('keydown', e => { if (e.key === 'Enter') beitreten(); });
$('lobStart').onclick = () => { audioStart(); lobbyStarten(); };
$('lobVerlassen').onclick = () => onlineVerlassen();
$('lobAuto').onchange = e => {
  netz.meinAuto = AUTO_TYPEN[e.target.value] ? e.target.value : 'sportwagen';
  if (netz.gast) senden(netz.conn, { t: 'auto', typ: netz.meinAuto }); else lobbyAktualisieren();
};

window.TT = { get toreOffen() { return toreOffen; }, W, SHOP, ERFOLGE, profil, trainingStarten, turnierZeigen, garageKlick, setGarageKat: k => { garageKat = k; }, maus, musik, baueAuto, AUTO_TYPEN, feldAbstand, spiel, ball, get ich() { return ich; }, update, neuesSpiel, tasten, neu, POLSTER, netz, raumErstellen, beitreten, lobbyStarten, zurueckInDenRaum, onlineVerlassen, trick, TRICKS, freestyleStarten, ballHolen, trickMachen, comboEnde, torExplosion, trickBuchZeigen, zumMenue, garageOeffnen };
