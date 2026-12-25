'use strict';
// ===== 🔊 v89: Echte Geräusche (Idee von Tobias: "mach mehr sounds") =====
// Schritte, Mäh, Wolfsgeheul, Glocke ... und jede Karte hat ihre eigene Umgebung (Wind, Wellen, Lava ...).
// Die Dateien liegen in assets/sounds/. Klappt eine nicht, kommt einfach der alte Computer-Ton.
// (Diese Datei wird NACH spiel.js geladen und hängt sich dort ein.)

const GERAEUSCH_LAUT = {   // Wie laut ist was?
  maeh2: 0.35, maeh3: 0.35, wolfsheulen: 0.45, haps: 0.9, glocke: 0.9, plumps: 0.8, poff: 0.8,
  schritt_wiese: 0.3, schritt_schnee: 0.35, schritt_sand: 0.35, schritt_metall: 0.3, schritt_stein: 0.8,
  eule2: 0.16, huhn: 0.16, moewe: 0.14, papagei: 0.16, walgesang: 0.25, tuerknarren: 0.14, computerpiepsen: 0.2, winterglocke: 0.18,
};
const VERSIONEN = [1, 2, 3, 4];   // Von jedem Geräusch gibt es 4 Versionen – jedes Mal kommt eine andere
const NUR_VERSIONEN = {   // 👂 Von Tobias angehört: nur die guten bleiben!
  moewe: [3], papagei: [2, 3], poff: [2, 3, 4], tuerknarren: [1, 3, 4], umgebung_vulkan: [2, 3, 4], walgesang: [1, 2, 3], wolfsheulen: [1, 4], eule2: [1, 2, 4],
  kann_alarm: [1, 3], kann_beleben: [1, 2, 3],   // (die anderen haben geknistert)
};
// Was hört man auf welcher Karte? (extra = kommt ab und zu von irgendwo her)
const KARTEN_KLANG = {
  'Bauernhof':       { umgebung: 'umgebung_bauernhof',  laut: 0.16, schritt: 'schritt_wiese',   extra: ['eule2', 'huhn'] },
  'Winterdorf':      { umgebung: 'umgebung_winter',     laut: 0.14, schritt: 'schritt_schnee', extra: ['winterglocke', 'eule2'] },
  'Schafsinsel':     { umgebung: 'umgebung_insel',      laut: 0.4,  schritt: 'schritt_sand',   extra: ['moewe'] },
  'Spaceship Mäh':   { umgebung: 'umgebung_raumschiff', laut: 0.09, schritt: 'schritt_metall', extra: ['computerpiepsen'] },
  'Vulkaninsel':     { umgebung: 'umgebung_vulkan',     laut: 0.16, schritt: 'schritt_wiese',   extra: ['papagei'] },
  'Schafsburg':      { umgebung: 'umgebung_burg',       laut: 0.4,  schritt: 'schritt_stein',  extra: ['tuerknarren', 'eule2'] },
  'Tiefsee-Station': { umgebung: 'umgebung_tiefsee',    laut: 0.15, schritt: 'schritt_metall', extra: ['walgesang'] },
};

const geraeuschPuffer = {};   // name -> [Klänge]
function geraeuschLaden(name) {
  if (geraeuschPuffer[name] || !audio) return;
  const liste = geraeuschPuffer[name] = [];
  for (const v of NUR_VERSIONEN[name] || VERSIONEN) {
    fetch(`assets/sounds/${name}_v${v}.ogg`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => audio.decodeAudioData(b)).then(p => {
      const d = p.getChannelData(0);   // Stille am Anfang überspringen, damit es sofort losgeht
      let i = 0; while (i < d.length && Math.abs(d[i]) < 0.03) i++;
      let gleich = 1;
      if (/^(rolle|kann)_/.test(name)) {   // Rollen- und Fähigkeits-Geräusche alle ungefähr gleich laut machen
        let s = 0; for (let k = 0; k < d.length; k += 4) s += d[k] * d[k];
        gleich = Math.max(0.35, Math.min(1.1, 0.1 / Math.sqrt(s * 4 / d.length + 1e-9)));
      }
      liste.push({ p, gleich, ab: i < d.length ? Math.max(0, i / p.sampleRate - 0.01) : 0 });
    }).catch(() => { /* dann eben der alte Ton */ });
  }
}
// Spielt ein Geräusch. Gibt false zurück, wenn es (noch) nicht geladen ist.
function geraeusch(name, laut = 1, seite = 0, tempo = 0.94 + Math.random() * 0.12) {
  if (!audio) return false;
  if (!tonAn) return true;
  geraeuschLaden(name);
  const liste = geraeuschPuffer[name];
  if (!liste || !liste.length) return false;
  const k = liste[Math.floor(Math.random() * liste.length)];
  const q = audio.createBufferSource(), g = audio.createGain();
  q.buffer = k.p; q.playbackRate.value = tempo;
  g.gain.value = laut * k.gleich * (GERAEUSCH_LAUT[name] || (/^(rolle|kann)_/.test(name) ? 0.9 : 0.5));
  q.connect(g);
  if (seite && audio.createStereoPanner) { const s = audio.createStereoPanner(); s.pan.value = Math.max(-0.8, Math.min(0.8, seite)); g.connect(s).connect(audio.destination); }
  else g.connect(audio.destination);
  q.start(0, k.ab);
  return true;
}

const maehen = (...a) => geraeusch(Math.random() < 0.5 ? 'maeh2' : 'maeh3', ...a);

// ----- Alte Computer-Töne durch echte ersetzen -----
for (const [ton1, datei] of [['haps', 'haps'], ['glocke', 'glocke'], ['plumps', 'plumps'], ['poff', 'poff']]) {
  const alt = sound[ton1];
  sound[ton1] = function (...a) { if (!geraeusch(datei)) alt.apply(sound, a); };
}
{ // 🐺 Wolf: der gruselige Akkord bleibt, aber es heult ein echter Wolf · 🐑 Schaf: Melodie + echtes Mäh
  const wolfAlt = sound.wolf, schafAlt = sound.schaf;
  sound.wolf = function () {
    if (!geraeusch('wolfsheulen')) { wolfAlt.call(sound); return; }
    [55, 65.4, 77.8].forEach(f => ton(f, 0, 1.8, 'sawtooth', 0.08));
  };
  sound.schaf = function () {
    if (!(geraeuschPuffer.maeh2 || []).length) { schafAlt.call(sound); return; }
    [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.4, 'triangle', 0.2));
    setTimeout(() => maehen(1.4), 600);
  };
}

// ----- 🎭 v90: Jede Rolle hat ihr eigenes Geräusch, wenn man sie bekommt (Idee von Tobias) -----
// Nur DU hörst es – sonst wüssten ja alle Bescheid!
const rollenDatei = r => r === 'snitch' ? 'rolle_snitch2' : 'rolle_' + r;   // (Beim Snitch hat der erste Versuch geknistert)
function rollenGeraeuschLaden() { if (audio && spieler) geraeuschLaden(rollenDatei(spieler.rolle)); }
function rollenGeraeusch() { return geraeusch(rollenDatei(spieler.rolle), 1, 0, 1); }

// ----- ✨ v91: Jede Fähigkeit hat ihr eigenes Geräusch (Idee von Tobias) -----
const KANN_TOENE = ['abprallen', 'alarm', 'beleben', 'beschuetzen', 'foto', 'geier', 'geschenk', 'glueck', 'hammer', 'hirtenstab', 'kopie', 'lasso', 'luegen', 'meckern', 'reparieren', 'saeure', 'schacht', 'schlachten', 'schnuppern2', 'schrei', 'sprint', 'tragen', 'turbo', 'unsichtbar', 'verhoer2', 'verkleiden', 'verraten'];
// Spielt das Geräusch zur Fähigkeit – oder den alten Ton (alt), wenn es noch nicht geladen ist
function koennen(was, alt) {
  if (geraeusch('kann_' + was)) return true;
  if (alt) { sound[alt](); return true; }
  return false;
}

// ----- 🌬️ Umgebung: läuft leise im Kreis, solange du spielst -----
let umgebung = null;   // { name, g, naechste, teile }
const UMGEBUNG_BLENDE = 1.5;   // So lange gehen zwei Stücke ineinander über (damit man keine Naht hört)
function umgebungAus() {
  if (!umgebung) return;
  const u = umgebung; umgebung = null;
  u.g.gain.setTargetAtTime(0, audio.currentTime, 0.4);
  setTimeout(() => { for (const q of u.teile) { try { q.stop(); } catch (e) { /* schon aus */ } } u.g.disconnect(); }, 2500);
}
function umgebungUpdate() {
  if (!audio) return;
  const k = KARTE && KARTEN_KLANG[KARTE.name];
  const an = k && tonAn && zustand === 'spiel';
  if (!an || (umgebung && umgebung.name !== k.umgebung)) { umgebungAus(); if (!an) return; }
  geraeuschLaden(k.umgebung);
  const liste = geraeuschPuffer[k.umgebung];
  if (!liste.length) return;
  const jetzt = audio.currentTime;
  if (!umgebung) {
    const g = audio.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(k.laut, jetzt, 0.8); g.connect(audio.destination);
    umgebung = { name: k.umgebung, g, naechste: jetzt, teile: [] };
  }
  if (jetzt > umgebung.naechste - 0.5) {
    const s = liste[Math.floor(Math.random() * liste.length)], t0 = Math.max(jetzt, umgebung.naechste), l = s.p.duration - s.ab;
    const q = audio.createBufferSource(), g = audio.createGain();
    q.buffer = s.p; q.connect(g).connect(umgebung.g);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + UMGEBUNG_BLENDE);
    g.gain.setValueAtTime(1, t0 + l - UMGEBUNG_BLENDE); g.gain.linearRampToValueAtTime(0, t0 + l);
    q.start(t0, s.ab);
    umgebung.teile = [...umgebung.teile.slice(-2), q];
    umgebung.naechste = t0 + l - UMGEBUNG_BLENDE;
  }
}

// ----- 👣 Schritte, 🐑 Mäh und Tiere in der Ferne -----
let extraZeit = 6, maehZeit = 8;
const schrittVon = new WeakMap();
const HOER_WEITE = 330;   // Fremde Schritte hörst du nur, wenn du das Tier auch siehst (sonst wäre es geschummelt!)
function geraeuscheUpdate(dt) {
  umgebungUpdate();
  if (!audio || !tonAn || zustand !== 'spiel' || !spieler || !KARTE) return;
  const k = KARTEN_KLANG[KARTE.name];
  if (!k) return;
  geraeuschLaden(k.schritt);
  for (const n of KANN_TOENE) geraeuschLaden('kann_' + n);   // (lädt nur beim ersten Mal)
  for (const s of schafe) {
    if (!s.laeuft || !s.lebt || s.inGrube != null) continue;   // 👻 Geister machen keine Schritte
    const ich = s === spieler, d = ich ? 0 : dist(s, spieler);
    if (!ich && (d > HOER_WEITE || s.unsichtbar > 0 || !sichtOk(spieler, s))) continue;
    const alt = schrittVon.get(s) || 0;
    if (zeit - alt < (s.sprint > 0 ? 0.2 : 0.3)) continue;
    schrittVon.set(s, zeit);
    geraeusch(k.schritt, ich ? 1 : 0.55 * (1 - d / HOER_WEITE), ich ? 0 : (s.x - spieler.x) / 400);
  }
  maehZeit -= dt;
  if (maehZeit <= 0) {   // Ein Schaf in der Nähe sagt Mäh (die verkleideten Wölfe auch – hihi!)
    maehZeit = 7 + Math.random() * 11;
    const nah = schafe.filter(s => s !== spieler && s.lebt && s.inGrube == null && !(s.unsichtbar > 0) && dist(s, spieler) < HOER_WEITE && sichtOk(spieler, s));
    if (nah.length) { const s = nah[Math.floor(Math.random() * nah.length)]; maehen(0.7 * (1 - dist(s, spieler) / HOER_WEITE) + 0.2, (s.x - spieler.x) / 400, 0.85 + Math.random() * 0.3); }
  }
  extraZeit -= dt;
  if (extraZeit <= 0) { extraZeit = 12 + Math.random() * 16; geraeusch(k.extra[Math.floor(Math.random() * k.extra.length)], 1, Math.random() * 1.6 - 0.8); }
}
{ // Beim ersten Klick: die wichtigsten Geräusche schon mal laden
  const startAlt = tonStart;
  tonStart = function () { startAlt(); for (const n of ['haps', 'glocke', 'plumps', 'poff', 'maeh2', 'maeh3', 'wolfsheulen']) geraeuschLaden(n); };
}
