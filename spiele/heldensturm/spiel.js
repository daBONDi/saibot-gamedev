// =====================================================================
//  ⚡ HELDENSTURM – ein Helden-Shooter in 3D (5 gegen 5 mit Bots)
//  8 eigene Helden · 3 Karten · Kontrollpunkt
// =====================================================================
import * as THREE from 'three';
import { KARTEN, raster, hoehen, baueKarte } from './karten.js?v=3';
import { baueFigur, baueWaffeVM } from './figuren.js?v=13';
import * as FS from './fortschritt.js?v=6';

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wahl = arr => arr[Math.floor(Math.random() * arr.length)];
const mischen = arr => [...arr].sort(() => Math.random() - 0.5);

// 🌐 ONLINE (v4): Der Gastgeber rechnet das ganze Spiel. Gäste schicken nur ihre Tasten
// und bekommen 15-mal pro Sekunde ein "Bild" vom Spiel zurück (Positionen, Lebenspunkte, Effekte, Töne).
const netz = { aktiv: false, host: false, gast: false, peer: null, conn: null, code: '', name: '', gaeste: new Map(), evt: [], laeuft: false,
  einst: { modus: 'zusammen', karte: 'zufall', schw: 1, spielmodus: 'punkt' }, spieler: [], seq: 0, verlauf: [], kanten: {}, sendeT: 0, snapT: 0, statT: 0, letzterSnap: 0 };
let fxStumm = 0;
const rd = v => Math.round(v * 100) / 100;
const v3 = p => [rd(p.x), rd(p.y), rd(p.z)];
// Effekt/Ton für alle Gäste merken (nur der Gastgeber macht das)
function fx(...e) { if (netz.host && fxStumm === 0 && spiel.zustand === 'spiel') netz.evt.push(e); }

// =====================================================================
//  KARTE (wird beim Spielstart geladen)
// =====================================================================
const Z = 4; // so groß ist ein Kästchen in Metern
let KARTE = null, R = [], HM = [], BREITE = 31, TIEFE = 17, BLOECKE = [], SPAWNS = { blau: [], rot: [] };
let MITTE = { x: BREITE * Z / 2, z: TIEFE * Z / 2 };
let kartenObj = null;
function zelle(cx, cz) { if (cx < 0 || cz < 0 || cx >= BREITE || cz >= TIEFE) return '#'; return R[cz][cx]; }
function zellHoehe(cx, cz) { if (cx < 0 || cz < 0 || cx >= BREITE || cz >= TIEFE) return 99; return HM[cz][cx]; }
const zelleVon = p => [Math.floor(p.x / Z), Math.floor(p.z / Z)];
const zellMitte = (cx, cz) => ({ x: cx * Z + Z / 2, z: cz * Z + Z / 2 });

// =====================================================================
//  HELDEN
// =====================================================================
const HELDEN = {
  bruno: {
    name: 'Bruno Bollwerk', rolle: 'Tank', symbol: '🛡️', farbe: '#7fb4d9', hp: 550, tempo: 5.3, radius: 0.62, skala: 1.25, kopfR: 0.33,
    munition: 6, nachladen: 1.6, feuerrate: 0.75, schaden: 9, kugeln: 10, streuung: 0.075, reichweite: 30, kopfMal: 1.5, ultKosten: 1700,
    beschr: 'Riesig und stark! Beschützt sein Team mit einem Energieschild.',
    lmb: 'Nietkanone', rmb: { name: 'Energieschild', sym: '🛡️', cd: 0 }, shift: { name: 'Ansturm', sym: '🐂', cd: 7 },
    e: { name: 'Brüller', sym: '📢', cd: 10 }, q: { name: 'ERDBEBEN', sym: '🌋' },
  },
  rolli: {
    name: 'Robo Rolli', rolle: 'Tank', symbol: '🤖', farbe: '#46e6ff', hp: 550, tempo: 5.5, radius: 0.58, skala: 1.15, kopfR: 0.3,
    munition: 100, nachladen: 1.6, feuerrate: 0.08, schaden: 8, streuung: 0, reichweite: 18, kopfMal: 1.25, ultKosten: 1700,
    beschr: 'Ein runder Roboter mit Laser! Kann sich zur Kugel rollen und wird RIESIG.',
    lmb: 'Laserstrahl', rmb: { name: 'Schutzblase', sym: '🫧', cd: 8 }, shift: { name: 'Rollmodus', sym: '⚙️', cd: 8 },
    e: { name: 'Schockwelle', sym: '💥', cd: 6 }, q: { name: 'ROBO-RIESE', sym: '🦾' },
  },
  bea: {
    name: 'Bea Blitz', rolle: 'Schaden', symbol: '⚡', farbe: '#ffd23f', hp: 200, tempo: 6.4, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 30, nachladen: 1.3, feuerrate: 0.09, schaden: 9, streuung: 0.014, reichweite: 70, kopfMal: 2, ultKosten: 1500,
    beschr: 'Schnell und flink! Springt durch die Luft und lässt es blitzen.',
    lmb: 'Blitzgewehr', rmb: { name: 'Blitzkugel', sym: '🔮', cd: 5 }, shift: { name: 'Blitzsprung', sym: '💨', cd: 3 },
    e: { name: 'Haftbombe', sym: '💣', cd: 8 }, q: { name: 'GEWITTER', sym: '🌩️' },
  },
  nox: {
    name: 'Nox Nachtfalke', rolle: 'Schaden', symbol: '🦉', farbe: '#9b6bff', hp: 200, tempo: 5.9, radius: 0.42, skala: 1, kopfR: 0.27,
    munition: 6, nachladen: 1.7, feuerrate: 1.0, schaden: 80, streuung: 0, reichweite: 150, kopfMal: 2, ultKosten: 1500,
    beschr: 'Der Scharfschütze! Trifft von ganz weit weg – am besten auf den Kopf.',
    lmb: 'Präzisionsgewehr', rmb: { name: 'Zielfernrohr', sym: '🔭', cd: 0 }, shift: { name: 'Schattenschritt', sym: '👻', cd: 10 },
    e: { name: 'Eulenfalle', sym: '🪤', cd: 12 }, q: { name: 'EULENBLICK', sym: '👁️' },
  },
  fritzi: {
    name: 'Fritzi Frosch', rolle: 'Schaden', symbol: '🐸', farbe: '#6cc24a', hp: 200, tempo: 6.2, radius: 0.42, skala: 0.92, kopfR: 0.3,
    munition: 12, nachladen: 1.4, feuerrate: 0.32, schaden: 26, reichweite: 60, kopfMal: 1.5, ultKosten: 1500,
    beschr: 'Hüpft herum und schießt platzende Blasen. Zieht Gegner mit der Zunge heran!',
    lmb: 'Blubberblasen', rmb: { name: 'Zungenschlag', sym: '👅', cd: 5 }, shift: { name: 'Froschsprung', sym: '🐸', cd: 5 },
    e: { name: 'Schleimpfütze', sym: '🟢', cd: 10 }, q: { name: 'FROSCHREGEN', sym: '🌧️' },
  },
  kai: {
    name: 'Kai Klinge', rolle: 'Schaden', symbol: '🥷', farbe: '#e84a6a', hp: 225, tempo: 6.5, radius: 0.4, skala: 1, kopfR: 0.25,
    munition: 8, nachladen: 1.2, feuerrate: 0.45, schaden: 24, reichweite: 60, kopfMal: 1.5, ultKosten: 1600,
    beschr: 'Der schnelle Ninja! Wirft Sterne, sprintet durch Gegner und zieht sein Schwert.',
    lmb: 'Wurfsterne', rmb: { name: 'Klingenblock', sym: '🗡️', cd: 6 }, shift: { name: 'Schattensprint', sym: '💨', cd: 8 },
    e: { name: 'Rauchbombe', sym: '🌫️', cd: 12 }, q: { name: 'KLINGENSTURM', sym: '⚔️' },
  },
  greta: {
    name: 'Greta Granit', rolle: 'Tank', symbol: '🪨', farbe: '#c8763a', hp: 600, tempo: 5.0, radius: 0.66, skala: 1.3, kopfR: 0.32,
    munition: 8, nachladen: 1.6, feuerrate: 0.65, schaden: 45, reichweite: 60, kopfMal: 1.25, ultKosten: 1800,
    beschr: 'Eine Riesin aus Stein mit Lava im Bauch! Wirft Felsbrocken und lässt Spieße aus der Erde wachsen.',
    lmb: 'Felsbrocken', rmb: { name: 'Steinhaut', sym: '🗿', cd: 9 }, shift: { name: 'Felssprung', sym: '🦘', cd: 8 },
    e: { name: 'Erdspieße', sym: '⛰️', cd: 9 }, q: { name: 'VULKAN', sym: '🔥' },
  },
  zara: {
    name: 'Zara Zauber', rolle: 'Schaden', symbol: '🔮', farbe: '#ff6ad5', hp: 200, tempo: 6.1, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 24, nachladen: 1.4, feuerrate: 0.14, schaden: 17, reichweite: 60, kopfMal: 1.5, ultKosten: 1600,
    beschr: 'Die Zauberin! Schießt Funken, friert Gegner ein, teleportiert sich und ruft einen Meteor.',
    lmb: 'Funkenzauber', rmb: { name: 'Eisstrahl', sym: '❄️', cd: 4 }, shift: { name: 'Teleport', sym: '✨', cd: 6 },
    e: { name: 'Feuerball', sym: '🔥', cd: 8 }, q: { name: 'METEOR', sym: '☄️' },
  },
  toni: {
    name: 'Toni Tüftler', rolle: 'Schaden', symbol: '🔧', farbe: '#e08a1e', hp: 200, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 26, nachladen: 1.4, feuerrate: 0.11, schaden: 13, streuung: 0.02, reichweite: 50, kopfMal: 1.5, ultKosten: 1600,
    beschr: 'Der Erfinder! Baut Geschütztürme, legt Magnetminen und fliegt mit Raketenstiefeln.',
    lmb: 'Nietpistole', rmb: { name: 'Geschützturm', sym: '🔫', cd: 10 }, shift: { name: 'Raketenstiefel', sym: '🚀', cd: 7 },
    e: { name: 'Magnetmine', sym: '🧲', cd: 9 }, q: { name: 'MEGA-TURM', sym: '🏗️' },
  },
  kiki: {
    name: 'Kiki Kraut', rolle: 'Unterstützung', symbol: '🌿', farbe: '#7ed957', hp: 225, tempo: 6.0, radius: 0.4, skala: 0.95, kopfR: 0.26,
    munition: 20, nachladen: 1.3, feuerrate: 0.35, schaden: 32, reichweite: 60, kopfMal: 1.5, ultKosten: 1500,
    beschr: 'Die Pflanzen-Heilerin! Heilt ihr Team mit einem grünen Strahl.',
    lmb: 'Dornenkugeln', rmb: { name: 'Heilstrahl', sym: '💚', cd: 0 }, shift: { name: 'Blätterhüpfer', sym: '🍃', cd: 6 },
    e: { name: 'Heilblume', sym: '🌸', cd: 12 }, q: { name: 'FRÜHLINGSWELLE', sym: '🌷' },
  },
  rocky: {
    name: 'Rocky Riff', rolle: 'Unterstützung', symbol: '🎸', farbe: '#b84aff', hp: 225, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 16, nachladen: 1.3, feuerrate: 0.28, schaden: 22, reichweite: 60, kopfMal: 1.5, ultKosten: 1500,
    beschr: 'Der Rockstar! Seine Lieder heilen das Team oder machen es schneller.',
    lmb: 'Schallnoten', rmb: { name: 'Lied wechseln', sym: '🎵', cd: 1 }, shift: { name: 'Verstärker', sym: '🔊', cd: 10 },
    e: { name: 'Rückstoß-Akkord', sym: '🎸', cd: 8 }, q: { name: 'KONZERT-FINALE', sym: '🎤' },
  },
  pia: {
    name: 'Pia Pinguin', rolle: 'Unterstützung', symbol: '🐧', farbe: '#7fb4d9', hp: 225, tempo: 6.0, radius: 0.44, skala: 0.9, kopfR: 0.27,
    munition: 15, nachladen: 1.3, feuerrate: 0.33, schaden: 28, reichweite: 60, kopfMal: 1.5, ultKosten: 1600,
    beschr: 'Der Eis-Pinguin! Wirft heilende Fische, rutscht auf dem Bauch und friert Freunde zum Schutz ein.',
    lmb: 'Schneebälle', rmb: { name: 'Fischwurf', sym: '🐟', cd: 2.5 }, shift: { name: 'Bauchrutscher', sym: '🛷', cd: 7 },
    e: { name: 'Eisblock', sym: '🧊', cd: 12 }, q: { name: 'SCHNEESTURM', sym: '🌨️' },
  },
  walter: {
    name: 'Walter Walross', rolle: 'Tank', symbol: '🦭', farbe: '#a07a5a', hp: 650, tempo: 5.2, radius: 0.64, skala: 1.28, kopfR: 0.34,
    munition: 5, nachladen: 1.6, feuerrate: 0.85, schaden: 7, kugeln: 14, streuung: 0.09, reichweite: 25, kopfMal: 1.5, ultKosten: 1700,
    beschr: 'Ein riesiges Walross mit Anker! Zieht Gegner zu sich heran und heilt sich mit tiefem Schnaufen.',
    lmb: 'Muschel-Schrot', rmb: { name: 'Ankerhaken', sym: '⚓', cd: 8 }, shift: { name: 'Tiefer Schnaufer', sym: '😮‍💨', cd: 8 },
    e: { name: 'Bauchplatscher', sym: '💦', cd: 7 }, q: { name: 'WALROSS-WALZE', sym: '🌊' },
  },
  lumi: {
    name: 'Lumi Leuchtqualle', rolle: 'Unterstützung', symbol: '🪼', farbe: '#ff8de0', hp: 225, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.27,
    munition: 100, nachladen: 1, feuerrate: 0.1, schaden: 0, reichweite: 18, kopfMal: 1, ultKosten: 1500,
    beschr: 'Die leuchtende Qualle! Heilt mit Nebel, saugt Gegnern Kraft aus und blubbert einfach weg.',
    lmb: 'Heilnebel', rmb: { name: 'Nesselstrahl', sym: '⚡', cd: 0 }, shift: { name: 'Wegblubbern', sym: '🫧', cd: 6 },
    e: { name: 'Quallenkugel', sym: '🪼', cd: 9 }, q: { name: 'LEUCHTSTRAHL', sym: '🌟' },
  },
  // ---------- v7: 9 neue Helden ----------
  bodo: {
    name: 'Bodo Bär', rolle: 'Tank', symbol: '🐻', farbe: '#a0683a', hp: 600, tempo: 5.4, radius: 0.66, skala: 1.3, kopfR: 0.34,
    munition: 100, nachladen: 1.6, feuerrate: 0.1, schaden: 6, reichweite: 9, kopfMal: 1, ultKosten: 1700,
    beschr: 'Ein schlauer Bär mit Strom-Pfoten! Springt mitten ins Getümmel und stellt eine Schutzkuppel auf.',
    lmb: 'Strompfoten', rmb: { name: 'Schutzkuppel', sym: '🔵', cd: 12 }, shift: { name: 'Riesensatz', sym: '🦘', cd: 6 },
    e: { name: 'Brummbär-Brüller', sym: '📢', cd: 9 }, q: { name: 'BÄRENWUT', sym: '🐻' },
  },
  nora: {
    name: 'Nora Nashorn', rolle: 'Tank', symbol: '🦏', farbe: '#9aa5b4', hp: 550, tempo: 5.4, radius: 0.62, skala: 1.25, kopfR: 0.32,
    munition: 100, nachladen: 1.5, feuerrate: 0.1, schaden: 6, reichweite: 14, kopfMal: 1, ultKosten: 1700,
    beschr: 'Fängt mit ihren Blasen Schaden ab – und je mehr sie abfängt, desto stärker wird ihr Horn-Strahl!',
    lmb: 'Hornstrahl', rmb: { name: 'Eigenblase', sym: '🫧', cd: 9 }, shift: { name: 'Freundesblase', sym: '💗', cd: 8 },
    e: { name: 'Energiegranate', sym: '💥', cd: 5 }, q: { name: 'STRUDEL', sym: '🌀' },
  },
  bella: {
    name: 'Bella Biene', rolle: 'Schaden', symbol: '🐝', farbe: '#ffc61a', hp: 200, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 6, nachladen: 1.5, feuerrate: 0.85, schaden: 90, reichweite: 60, kopfMal: 1, ultKosten: 1700,
    beschr: 'Fliegt mit ihren Flügeln durch die Luft und schießt explodierende Stachel-Raketen!',
    lmb: 'Stachelraketen', rmb: { name: 'Schweben (halten)', sym: '🪽', cd: 0 }, shift: { name: 'Flügelsprung', sym: '⬆️', cd: 7 },
    e: { name: 'Windstoß', sym: '💨', cd: 8 }, q: { name: 'BIENENSCHWARM', sym: '🐝' },
  },
  willi: {
    name: 'Willi Waschbär', rolle: 'Schaden', symbol: '🦝', farbe: '#8a8f99', hp: 200, tempo: 6.1, radius: 0.42, skala: 1, kopfR: 0.27,
    munition: 5, nachladen: 1.5, feuerrate: 0.65, schaden: 80, reichweite: 60, kopfMal: 1, ultKosten: 1700,
    beschr: 'Der Müll-Bastler! Wirft hüpfende Dosenbomben und lenkt am Ende eine rasende Mülltonne.',
    lmb: 'Dosenwerfer', rmb: { name: 'Knallmine (nochmal = zünden)', sym: '🧨', cd: 0.4 }, shift: { name: 'Stinkbombe', sym: '🤢', cd: 9 },
    e: { name: 'Schnappfalle', sym: '🪤', cd: 10 }, q: { name: 'RASENDE MÜLLTONNE', sym: '🗑️' },
  },
  graf: {
    name: 'Graf Flatter', rolle: 'Schaden', symbol: '🦇', farbe: '#7a3a9a', hp: 250, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.27,
    munition: 8, nachladen: 1.5, feuerrate: 0.5, schaden: 6, kugeln: 12, streuung: 0.08, reichweite: 20, kopfMal: 1.5, ultKosten: 1700,
    beschr: 'Ein freundlicher Vampir! Jeder Treffer heilt ihn ein bisschen. Kann sich in Fledermäuse verwandeln.',
    lmb: 'Doppelschrot', rmb: { name: 'Vampirbiss', sym: '🧛', cd: 4 }, shift: { name: 'Fledermausform', sym: '🦇', cd: 8 },
    e: { name: 'Schattensprung', sym: '🌑', cd: 10 }, q: { name: 'FLEDERMAUS-WIRBEL', sym: '🌪️' },
  },
  fina: {
    name: 'Fina Fuchs', rolle: 'Schaden', symbol: '🦊', farbe: '#ff8a2a', hp: 200, tempo: 6.1, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 12, nachladen: 1.4, feuerrate: 0.25, schaden: 110, reichweite: 80, kopfMal: 2, ultKosten: 1600,
    beschr: 'Die Bogenschützin! Halte die Maus gedrückt zum Spannen. Ihr Späh-Pfeil zeigt Gegner durch Wände.',
    lmb: 'Bogen (halten & loslassen)', rmb: { name: 'Späh-Pfeil', sym: '👁️', cd: 10 }, shift: { name: 'Fuchssprung', sym: '🦊', cd: 5 },
    e: { name: 'Fächerschuss', sym: '🏹', cd: 9 }, q: { name: 'GEISTERFÜCHSE', sym: '👻' },
  },
  okti: {
    name: 'Okti Tintenfisch', rolle: 'Schaden', symbol: '🐙', farbe: '#9a5cff', hp: 200, tempo: 6.2, radius: 0.42, skala: 1, kopfR: 0.28,
    munition: 40, nachladen: 1.4, feuerrate: 0.06, schaden: 7, streuung: 0.03, reichweite: 30, kopfMal: 1.5, ultKosten: 1600,
    beschr: 'Der Tinten-Hacker! Wird unsichtbar und hackt Gegner – dann können sie keine Fähigkeiten mehr benutzen.',
    lmb: 'Tintenspritze', rmb: { name: 'Hacken (halten)', sym: '💻', cd: 6 }, shift: { name: 'Tintentarnung', sym: '🫥', cd: 6 },
    e: { name: 'Rückkehr-Klecks', sym: '📍', cd: 4 }, q: { name: 'TINTENBOMBE', sym: '🐙' },
  },
  fee: {
    name: 'Fee Flatterflügel', rolle: 'Unterstützung', symbol: '🦋', farbe: '#ff9ad8', hp: 200, tempo: 6.0, radius: 0.4, skala: 0.95, kopfR: 0.25,
    munition: 1, nachladen: 1, feuerrate: 1, schaden: 0, reichweite: 18, kopfMal: 1, ultKosten: 1700,
    beschr: 'Die Schmetterlings-Fee! Heilt mit Blütenstaub, macht Freunde stärker und weckt Besiegte wieder auf.',
    lmb: 'Heilstaub-Strahl', rmb: { name: 'Kraftstaub-Strahl', sym: '💪', cd: 0 }, shift: { name: 'Hinflattern', sym: '🦋', cd: 2 },
    e: { name: 'Wiederbelebung', sym: '✨', cd: 25 }, q: { name: 'MEHRFACHBESTÄUBUNG', sym: '🌸' },
  },
  koko: {
    name: 'Koko Koala', rolle: 'Unterstützung', symbol: '🐨', farbe: '#9aa0a8', hp: 200, tempo: 5.9, radius: 0.44, skala: 0.95, kopfR: 0.3,
    munition: 10, nachladen: 1.5, feuerrate: 0.6, schaden: 60, reichweite: 80, kopfMal: 1, ultKosten: 1600,
    beschr: 'Der Koala-Sanitäter! Seine Pfeile heilen Freunde und treffen Gegner. Schlafpfeile machen müde.',
    lmb: 'Heilpfeil', rmb: { name: 'Zielfernrohr', sym: '🔭', cd: 0 }, shift: { name: 'Schlafpfeil', sym: '💤', cd: 12 },
    e: { name: 'Eukalyptus-Granate', sym: '🌿', cd: 10 }, q: { name: 'EUKALYPTUS-POWER', sym: '💚' },
  },
  // ---------- v9: 7 neue Helden ----------
  spinella: {
    name: 'Spinella Spinne', rolle: 'Schaden', symbol: '🕷️', farbe: '#9a4ad8', hp: 200, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 30, nachladen: 1.5, feuerrate: 0.1, schaden: 12, streuung: 0.03, reichweite: 40, kopfMal: 1.5, ultKosten: 1600,
    beschr: 'Die Scharfschützin mit acht Beinen! Rechte Maustaste halten lädt einen Super-Schuss auf. Schwingt sich am Spinnfaden durch die Luft.',
    lmb: 'Netzgewehr', rmb: { name: 'Zielen & aufladen', sym: '🔭', cd: 0 }, shift: { name: 'Spinnfaden', sym: '🕸️', cd: 8 },
    e: { name: 'Giftnetz', sym: '☠️', cd: 12 }, q: { name: 'SPINNENBLICK', sym: '👁️' },
  },
  schildi: {
    name: 'Schildi Schildkröte', rolle: 'Schaden', symbol: '🐢', farbe: '#4aa05a', hp: 300, tempo: 5.6, radius: 0.5, skala: 1.1, kopfR: 0.28,
    munition: 25, nachladen: 1.5, feuerrate: 0.2, schaden: 20, streuung: 0.012, reichweite: 60, kopfMal: 1.5, ultKosten: 1700,
    beschr: 'Die Panzer-Schildkröte! Im Panzermodus wird sie langsam – aber ihr Schnellfeuer-Gewehr hört nicht mehr auf.',
    lmb: 'Panzerbüchse', rmb: { name: 'Reparieren (halten)', sym: '🔧', cd: 0 }, shift: { name: 'Panzermodus', sym: '⚙️', cd: 10 },
    e: { name: 'Hüpfgranate', sym: '💣', cd: 7 }, q: { name: 'ARTILLERIE', sym: '🎯' },
  },
  hasi: {
    name: 'Hasi Hoppel', rolle: 'Tank', symbol: '🐰', farbe: '#ff8ac0', hp: 400, tempo: 5.6, radius: 0.6, skala: 1.3, kopfR: 0.32,
    munition: 999, nachladen: 1, feuerrate: 0.33, schaden: 5, kugeln: 8, streuung: 0.08, reichweite: 15, kopfMal: 1.25, ultKosten: 1600,
    beschr: 'Ein kleiner Hase in einem großen Roboter-Anzug! Geht der Anzug kaputt, hoppelt Hasi alleine weiter – und kann sich mit Q einen neuen rufen.',
    lmb: 'Doppelkanone', rmb: { name: 'Abwehrfeld (halten)', sym: '🛡️', cd: 0 }, shift: { name: 'Raketenhüpfer', sym: '🚀', cd: 4 },
    e: { name: 'Möhrenraketen', sym: '🥕', cd: 8 }, q: { name: 'MECH-BUMM', sym: '💥' },
  },
  lola: {
    name: 'Lola Lama', rolle: 'Schaden', symbol: '🦙', farbe: '#e8cfa0', hp: 225, tempo: 6.0, radius: 0.44, skala: 1.05, kopfR: 0.27,
    munition: 12, nachladen: 1.6, feuerrate: 0.25, schaden: 22, streuung: 0.015, reichweite: 70, kopfMal: 2, ultKosten: 1700,
    beschr: 'Die Lama-Cowgirl! Zielt genau, spuckt Gegner weg, wirft Feuerdynamit – und ruft ihren Roboter-Esel Rumpel.',
    lmb: 'Hebelgewehr', rmb: { name: 'Genau zielen', sym: '🎯', cd: 0 }, shift: { name: 'Spuckflinte', sym: '💦', cd: 9 },
    e: { name: 'Feuerdynamit (anschießen!)', sym: '🧨', cd: 10 }, q: { name: 'ROBO-ESEL RUMPEL', sym: '🫏' },
  },
  gepa: {
    name: 'Gepa Gepard', rolle: 'Schaden', symbol: '🐆', farbe: '#f2b83a', hp: 225, tempo: 6.6, radius: 0.42, skala: 1, kopfR: 0.26,
    munition: 30, nachladen: 1.2, feuerrate: 0.07, schaden: 8, streuung: 0.025, reichweite: 35, kopfMal: 2, ultKosten: 1600,
    beschr: 'Die schnellste Heldin! Zwei Pistolen, ein Turbo-Roller zum Werfen und ein blitzschneller Geparden-Sprint.',
    lmb: 'Doppelpistolen', rmb: { name: 'X-Schuss', sym: '❌', cd: 6 }, shift: { name: 'Seitenhuscher', sym: '💨', cd: 4 },
    e: { name: 'Turbo-Roller (nochmal = werfen)', sym: '🛴', cd: 12 }, q: { name: 'GEPARDEN-SPRINT', sym: '⚡' },
  },
  eiko: {
    name: 'Eiko Eichhorn', rolle: 'Unterstützung', symbol: '🐿️', farbe: '#e0702a', hp: 200, tempo: 6.1, radius: 0.4, skala: 0.95, kopfR: 0.26,
    munition: 15, nachladen: 1.2, feuerrate: 0.1, schaden: 0, reichweite: 40, kopfMal: 1, ultKosten: 1700,
    beschr: 'Das flinke Eichhörnchen! Heil-Blätter fliegen von selbst zu Freunden. Hüpft zu Freunden und beschützt sie mit einem Glöckchen.',
    lmb: 'Heil-Blätter', rmb: { name: 'Wurfnüsse', sym: '🌰', cd: 0.55 }, shift: { name: 'Baumhüpfer', sym: '🌳', cd: 7 },
    e: { name: 'Schutzglöckchen', sym: '🔔', cd: 14 }, q: { name: 'HERBSTWIND-PFAD', sym: '🍂' },
  },
  odo: {
    name: 'Odo Otter', rolle: 'Unterstützung', symbol: '🦦', farbe: '#8a5a3a', hp: 250, tempo: 5.9, radius: 0.44, skala: 1, kopfR: 0.28,
    munition: 2, nachladen: 1, feuerrate: 0.3, schaden: 35, reichweite: 16, kopfMal: 1, ultKosten: 1700,
    beschr: 'Der Wasser-Heiler! Freunde in seiner Nähe werden immer geheilt – je mehr er kämpft, desto stärker. Wirft eine Muschel wie einen Bumerang.',
    lmb: 'Muschel-Bumerang', rmb: { name: 'Algenfessel', sym: '🌿', cd: 8 }, shift: { name: 'Wellenrutsche (nochmal = zurück)', sym: '🌊', cd: 8 },
    e: { name: 'Blubberbad', sym: '🛁', cd: 12 }, q: { name: 'STURMFLUT-HEILIGTUM', sym: '🌊' },
  },
  // ---------- v10: 2 neue Helden ----------
  wanda: {
    name: 'Wanda Wölfin', rolle: 'Schaden', symbol: '🐺', farbe: '#b8c0cc', hp: 250, tempo: 6.3, radius: 0.44, skala: 1.05, kopfR: 0.27,
    munition: 1, nachladen: 1, feuerrate: 0.6, schaden: 55, reichweite: 4.2, kopfMal: 1, ultKosten: 1600,
    beschr: 'Die Schwertkämpferin! Jeder Treffer gibt Jagdfieber – dann wird sie schneller und schlägt schneller zu.',
    lmb: 'Großschwert (3er-Combo)', rmb: { name: 'Wolfsparade', sym: '🛡️', cd: 6 }, shift: { name: 'Wolfssprung', sym: '🐺', cd: 6 },
    e: { name: 'Mondhieb', sym: '🌙', cd: 8 }, q: { name: 'RUDELHEULEN', sym: '🌕' },
  },
  wasso: {
    name: 'Wasso Wasserdrache', rolle: 'Unterstützung', symbol: '🐉', farbe: '#46c8e0', hp: 225, tempo: 6.1, radius: 0.42, skala: 0.95, kopfR: 0.27,
    munition: 8, nachladen: 1.4, feuerrate: 0.6, schaden: 40, reichweite: 60, kopfMal: 1, ultKosten: 1700,
    beschr: 'Der kleine Wasserdrache! Seine Wasserkugel kannst du lenken, solange du die Maus hältst. Heilt mit einem Heilstrom.',
    lmb: 'Wasserkugel (halten = lenken)', rmb: { name: 'Heilstrom', sym: '💧', cd: 0.5 }, shift: { name: 'Wellenreiten', sym: '🏄', cd: 8 },
    e: { name: 'Schutzwelle', sym: '🌊', cd: 10 }, q: { name: 'FLUTWELLE', sym: '🌊' },
  },
  ringo: {
    name: 'Ringo Rabe', rolle: 'Schaden', symbol: '🤠', farbe: '#d8343a', hp: 225, tempo: 6.0, radius: 0.42, skala: 1, kopfR: 0.27,
    munition: 6, nachladen: 1.4, feuerrate: 0.5, schaden: 70, kugeln: 1, streuung: 0, reichweite: 60, kopfMal: 2, ultKosten: 1650,
    beschr: 'Der Revolverheld aus dem Wilden Westen! Wenige Schüsse, aber jeder trifft hart. Fängt Gegner mit dem Lasso.',
    lmb: 'Sternrevolver', rmb: { name: 'Fächerfeuer', sym: '💥', cd: 0.6 }, shift: { name: 'Hechtrolle', sym: '🤸', cd: 6 },
    e: { name: 'Lasso', sym: '🪢', cd: 9 }, q: { name: 'SONNENUNTERGANG', sym: '🌅' },
  },
  mimi: {
    name: 'Mimi Miez', rolle: 'Unterstützung', symbol: '🐱', farbe: '#f29a3a', hp: 200, tempo: 5.9, radius: 0.4, skala: 0.95, kopfR: 0.28,
    munition: 18, nachladen: 1.3, feuerrate: 0.32, schaden: 12, reichweite: 40, kopfMal: 1, ultKosten: 1700,
    beschr: 'Die fliegende Katze mit Düsen-Rucksack! Sie fliegt immer. Ihre Pfoten-Kugeln heilen Freunde und treffen Gegner.',
    lmb: 'Pfotenknäuel', rmb: { name: 'Rettungsleine', sym: '🪢', cd: 1 }, shift: { name: 'Düsenschub', sym: '🚀', cd: 6 },
    e: { name: 'Fischkekse', sym: '🐟', cd: 8 }, q: { name: 'KATZENNICKERCHEN', sym: '😼' },
  },
  // ---------- v15: 3 neue Helden ----------
  sira: {
    name: 'Sira Seeadler', rolle: 'Schaden', symbol: '🦅', farbe: '#46e6ff', hp: 225, tempo: 6.1, radius: 0.42, skala: 1, kopfR: 0.27,
    munition: 40, nachladen: 1.5, feuerrate: 0.1, schaden: 15, kugeln: 1, streuung: 0.035, reichweite: 55, kopfMal: 2, ultKosten: 1800,
    beschr: 'Die Späherin! Ihr Gewehr wird immer genauer, je länger sie schießt. Verletzte Gegner sieht sie durch Wände. Mit der Zielspur zielt sie automatisch.',
    lmb: 'Spiralgewehr (wird genauer)', rmb: { name: 'Zielspur', sym: '🎯', cd: 10 }, shift: { name: 'Ankerdrohne', sym: '⚓', cd: 7 },
    e: { name: 'Bebenladung', sym: '💥', cd: 9 }, q: { name: 'BOMBENDROHNE', sym: '✈️' },
  },
  dorian: {
    name: 'Dr. Dorian Dachs', rolle: 'Unterstützung', symbol: '🦡', farbe: '#d81a3a', hp: 225, tempo: 6.0, radius: 0.44, skala: 1, kopfR: 0.28,
    munition: 12, nachladen: 1.5, feuerrate: 0.45, schaden: 28, reichweite: 40, kopfMal: 1, ultKosten: 1800,
    beschr: 'Der Vampir-Doktor! Sein Zepter heilt Freunde und trifft Gegner. Mit Rechtsklick lädt er die nächste Fähigkeit extra stark auf.',
    lmb: 'Blutkristall-Zepter', rmb: { name: 'Aufladen (2 Ladungen)', sym: '⚡', cd: 0.4 }, shift: { name: 'Schattenschwung', sym: '🦇', cd: 7 },
    e: { name: 'Lebensdrohnen', sym: '💗', cd: 8 }, q: { name: 'ERLÖSUNG', sym: '🩸' },
  },
  zora: {
    name: 'Zora Zebra', rolle: 'Tank', symbol: '🦓', farbe: '#5ac8d8', hp: 600, tempo: 5.3, radius: 0.62, skala: 1.25, kopfR: 0.33,
    munition: 50, nachladen: 2, feuerrate: 0.09, schaden: 11, kugeln: 1, streuung: 0.02, reichweite: 35, kopfMal: 1.5, ultKosten: 1900,
    beschr: 'Das Robo-Zebra! Hält mit Bollwerk alles aus, wirft einen Energiespeer und wirbelt ihren Speer, um Geschosse abzuwehren.',
    lmb: 'Fusionskanone', rmb: { name: 'Energiespeer', sym: '🔱', cd: 6 }, shift: { name: 'Bollwerk', sym: '🛡️', cd: 12 },
    e: { name: 'Speerwirbel', sym: '🌀', cd: 8 }, q: { name: 'ERDSTOSS', sym: '🌍' },
  },
};
for (const d of Object.values(HELDEN)) { d.hoehe = 1.5 * d.skala; d.kopfY = 1.67 * d.skala; d.augen = 1.6 * d.skala; }
const ROLLEN = { Tank: ['bruno', 'rolli', 'greta', 'walter', 'bodo', 'nora', 'hasi', 'zora'], Schaden: ['bea', 'nox', 'fritzi', 'kai', 'zara', 'toni', 'bella', 'willi', 'graf', 'fina', 'okti', 'spinella', 'schildi', 'lola', 'gepa', 'wanda', 'ringo', 'sira'], 'Unterstützung': ['kiki', 'rocky', 'pia', 'lumi', 'fee', 'koko', 'eiko', 'odo', 'wasso', 'mimi', 'dorian'] };
const BOT_NAMEN = ['Pixel', 'Brezel', 'Turbo', 'Nudel', 'Wombat', 'Socke', 'Keks', 'Zappel', 'Mampf', 'Wirbel', 'Flummi', 'Gurke', 'Knopf', 'Bommel', 'Krümel', 'Tofu'];
const SKILL = [
  { fehler: 0.075, reaktion: 0.8, drehen: 3.0 },
  { fehler: 0.045, reaktion: 0.45, drehen: 5.0 },
  { fehler: 0.022, reaktion: 0.25, drehen: 8.0 },
];
const TEAMFARBE = { blau: 0x3aa0ff, rot: 0xff4b3a };
const TEAMCSS = { blau: '#3aa0ff', rot: '#ff4b3a' };

// =====================================================================
//  TON
// =====================================================================
let ac = null, master = null, rauschBuf = null;
function audioStart() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.45; master.connect(ac.destination);
  rauschBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = rauschBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function ton(f, dauer, typ, laut, f2 = null, verz = 0) {
  if (!ac || laut < 0.003) return;
  const t = ac.currentTime + verz, o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dauer + 0.05);
}
function rausch(dauer, laut, freq, typ = 'bandpass', verz = 0) {
  if (!ac || laut < 0.003) return;
  const t = ac.currentTime + verz, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = rauschBuf; f.type = typ; f.frequency.value = freq;
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dauer + 0.05);
}
let lautPos = null;   // Wo der letzte Ton herkam (damit Gäste ihn von der richtigen Stelle hören)
function lautVon(pos) {
  lautPos = pos || null;
  if (!ich || !pos) return 1;
  return clamp(1 - Math.hypot(pos.x - ich.pos.x, pos.z - ich.pos.z) / 70, 0.05, 1);
}
const SFX = {
  bea: v => { ton(1200, 0.05, 'square', 0.04 * v, 500); rausch(0.04, 0.06 * v, 4000); },
  bruno: v => { rausch(0.28, 0.4 * v, 700); ton(110, 0.25, 'sawtooth', 0.15 * v, 45); },
  nox: v => { rausch(0.4, 0.35 * v, 1600); ton(260, 0.35, 'sawtooth', 0.15 * v, 50); },
  kiki: v => { ton(480, 0.09, 'triangle', 0.12 * v, 900); },
  rolli: v => { ton(1800, 0.07, 'sine', 0.035 * v, 1500); },
  fritzi: v => { ton(300, 0.12, 'sine', 0.15 * v, 900); },
  rocky: v => { const n = wahl([330, 392, 440, 523]); ton(n, 0.18, 'square', 0.07 * v); ton(n * 1.5, 0.18, 'square', 0.04 * v); },
  kai: v => { rausch(0.08, 0.12 * v, 5000, 'highpass'); },
  schwert: v => { rausch(0.15, 0.25 * v, 3000); ton(900, 0.12, 'sawtooth', 0.06 * v, 300); },
  treffer: kopf => { ton(kopf ? 1700 : 1150, 0.06, 'square', 0.07); },
  kill: () => { ton(700, 0.1, 'square', 0.1); ton(1050, 0.18, 'square', 0.1, null, 0.08); },
  bumm: v => { ton(90, 0.45, 'sine', 0.5 * v, 30); rausch(0.45, 0.4 * v, 450); },
  blub: v => { ton(200, 0.15, 'sine', 0.2 * v, 700); },
  faehig: v => { ton(420, 0.16, 'triangle', 0.15 * v, 950); },
  ult: () => { ton(220, 0.6, 'sawtooth', 0.18, 880); ton(330, 0.6, 'square', 0.08, 1320, 0.05); },
  au: () => { ton(180, 0.12, 'sawtooth', 0.12, 90); },
  tot: () => { ton(300, 0.5, 'triangle', 0.2, 80); },
  laden: () => { ton(500, 0.05, 'square', 0.05); ton(800, 0.05, 'square', 0.05, null, 0.25); },
  blitz: v => { rausch(0.5, 0.5 * v, 2500, 'highpass'); ton(60, 0.5, 'sawtooth', 0.2 * v, 30); },
  punkt: () => { ton(523, 0.15, 'square', 0.1); ton(784, 0.3, 'square', 0.1, null, 0.12); },
  block: () => { ton(2200, 0.06, 'square', 0.06, 1500); },
  greta: v => { rausch(0.25, 0.3 * v, 300); ton(80, 0.2, 'sine', 0.2 * v, 50); },
  zara: v => { ton(1500, 0.08, 'sine', 0.05 * v, 2400); ton(2200, 0.06, 'triangle', 0.03 * v, 3000, 0.02); },
  pia: v => { rausch(0.1, 0.12 * v, 1200); ton(500, 0.06, 'sine', 0.05 * v, 300); },
  toni: v => { ton(900, 0.03, 'square', 0.05 * v, 400); rausch(0.03, 0.06 * v, 3000); },
  turm: v => { ton(1300, 0.03, 'square', 0.025 * v, 700); },
  brunoE: v => { ton(140, 0.5, 'sawtooth', 0.2 * v, 90); },
  eisstrahl: v => { ton(2500, 0.25, 'sine', 0.08 * v, 1200); },
  eisblock: v => { ton(1800, 0.3, 'sine', 0.1 * v, 600); },
  rakete: v => { rausch(0.6, 0.25 * v, 600); },
  walter: v => { rausch(0.3, 0.45 * v, 500); ton(80, 0.3, 'sawtooth', 0.18 * v, 40); },
  anker: v => { ton(300, 0.12, 'square', 0.1 * v, 900); ton(1400, 0.2, 'triangle', 0.08 * v, 700, 0.12); },
  schnauf: v => { rausch(1.2, 0.2 * v, 400, 'lowpass'); ton(120, 1, 'sine', 0.08 * v, 70); },
  lumi: v => { ton(700, 0.08, 'sine', 0.03 * v, 1000); },
  qualle: v => { ton(250, 0.3, 'sine', 0.15 * v, 800); ton(900, 0.2, 'triangle', 0.05 * v, 1600, 0.08); },
  leucht: v => { ton(440, 1.2, 'sine', 0.15 * v, 880); ton(660, 1.2, 'triangle', 0.08 * v, 1320, 0.1); },
  bodo: v => { ton(2400, 0.05, 'sawtooth', 0.03 * v, 900); rausch(0.05, 0.05 * v, 6000, 'highpass'); },
  nora: v => { ton(700, 0.08, 'sine', 0.04 * v, 1100); },
  bella: v => { rausch(0.35, 0.25 * v, 900); ton(300, 0.3, 'sawtooth', 0.06 * v, 600); },
  willi: v => { ton(180, 0.12, 'square', 0.12 * v, 90); ton(600, 0.06, 'square', 0.05 * v, 1200, 0.03); },
  graf: v => { rausch(0.25, 0.4 * v, 900); ton(140, 0.2, 'sawtooth', 0.12 * v, 60); },
  fina: v => { ton(900, 0.12, 'triangle', 0.1 * v, 300); rausch(0.12, 0.12 * v, 3500, 'highpass'); },
  okti: v => { ton(500, 0.04, 'square', 0.04 * v, 250); rausch(0.03, 0.05 * v, 2000); },
  fee: v => { ton(1600 + Math.random() * 400, 0.12, 'sine', 0.025 * v, 2400); },
  koko: v => { rausch(0.08, 0.15 * v, 2500); ton(1200, 0.08, 'triangle', 0.06 * v, 700); },
  spinella: v => { ton(180, 0.25, 'sawtooth', 0.1 * v, 60); rausch(0.15, 0.25 * v, 2200); },
  spinellaL: v => { ton(1400, 0.04, 'square', 0.04 * v, 900); rausch(0.03, 0.06 * v, 5000, 'highpass'); },
  schildi: v => { ton(320, 0.06, 'square', 0.07 * v, 120); rausch(0.06, 0.12 * v, 1800); },
  hasi: v => { rausch(0.12, 0.22 * v, 1400); ton(140, 0.12, 'sawtooth', 0.08 * v, 60); },
  lola: v => { ton(420, 0.1, 'sawtooth', 0.09 * v, 120); rausch(0.12, 0.22 * v, 1600); },
  gepa: v => { ton(800, 0.04, 'square', 0.05 * v, 300); rausch(0.04, 0.1 * v, 3500); },
  eiko: v => { ton(1300 + Math.random() * 300, 0.1, 'sine', 0.035 * v, 1800); rausch(0.05, 0.03 * v, 7000, 'highpass'); },
  odo: v => { ton(500, 0.15, 'sine', 0.06 * v, 260); rausch(0.12, 0.05 * v, 1200); },
  glocke: v => { ton(1760, 0.5, 'sine', 0.08 * v, 1760); ton(2640, 0.4, 'sine', 0.04 * v, 2640); },
  spuck: v => { rausch(0.18, 0.25 * v, 900); ton(200, 0.12, 'sine', 0.08 * v, 80); },
  wasser: v => { rausch(0.4, 0.12 * v, 700); ton(300, 0.3, 'sine', 0.05 * v, 500); },
  wanda: v => { rausch(0.12, 0.14 * v, 3000, 'highpass'); ton(220, 0.12, 'sawtooth', 0.04 * v, 110); },
  wasso: v => { ton(700, 0.12, 'sine', 0.06 * v, 350); rausch(0.15, 0.06 * v, 1500); },
  heulen: v => { ton(300, 1.2, 'sawtooth', 0.06 * v, 600); ton(450, 1.0, 'sine', 0.05 * v, 800); },
  ringo: v => { rausch(0.16, 0.32 * v, 2200); ton(160, 0.14, 'square', 0.1 * v, 50); },
  mimi: v => { ton(900, 0.07, 'sine', 0.06 * v, 1400); ton(600, 0.06, 'triangle', 0.04 * v, 900, 0.04); },
  miau: v => { ton(700, 0.35, 'sawtooth', 0.05 * v, 1100); ton(1050, 0.3, 'sine', 0.04 * v, 700, 0.12); },
  lasso: v => { rausch(0.3, 0.1 * v, 1200, 'highpass'); ton(400, 0.25, 'sine', 0.04 * v, 200); },
  sira: v => { rausch(0.05, 0.12 * v, 3200); ton(420, 0.05, 'square', 0.04 * v, 300); },
  dorian: v => { ton(520, 0.18, 'sine', 0.06 * v, 780); ton(260, 0.2, 'triangle', 0.04 * v, 390); },
  zora: v => { rausch(0.06, 0.12 * v, 1600); ton(180, 0.07, 'sawtooth', 0.04 * v, 120); },
  anker: v => { ton(900, 0.12, 'square', 0.04 * v, 400); rausch(0.15, 0.1 * v, 2500, 'highpass'); },
  beben: v => { ton(70, 0.5, 'sine', 0.2 * v, 35); rausch(0.4, 0.25 * v, 400); },
  speer: v => { ton(1200, 0.2, 'sine', 0.06 * v, 500); rausch(0.15, 0.12 * v, 3000, 'highpass'); },
  duese: v => { rausch(0.35, 0.2 * v, 600); ton(110, 0.3, 'sawtooth', 0.05 * v, 80); },
  brumm: v => { ton(90, 0.6, 'sawtooth', 0.25 * v, 60); rausch(0.5, 0.3 * v, 300, 'lowpass'); },
  summ: v => { ton(220, 0.5, 'sawtooth', 0.06 * v, 240); ton(330, 0.5, 'sawtooth', 0.03 * v, 345); },
  hack: v => { for (let i = 0; i < 4; i++) ton(800 + i * 300, 0.05, 'square', 0.05 * v, null, i * 0.05); },
  zauber: v => { for (let i = 0; i < 5; i++) ton(880 * Math.pow(1.26, i), 0.25, 'sine', 0.06 * v, null, i * 0.07); },
  schlaf: v => { ton(600, 0.6, 'sine', 0.08 * v, 200); },
  boing: v => { ton(250, 0.12, 'sine', 0.12 * v, 500); },
};
// Töne, die an einer Stelle in der Welt passieren, hören auch die Gäste
const SFX_ORT = ['bea', 'bruno', 'nox', 'kiki', 'rolli', 'fritzi', 'rocky', 'kai', 'schwert', 'bumm', 'blub', 'faehig', 'blitz', 'greta', 'zara', 'pia', 'toni', 'turm', 'brunoE', 'eisstrahl', 'eisblock', 'rakete', 'walter', 'anker', 'schnauf', 'lumi', 'qualle', 'leucht',
  'bodo', 'nora', 'bella', 'willi', 'graf', 'fina', 'okti', 'fee', 'koko', 'brumm', 'summ', 'hack', 'zauber', 'schlaf', 'boing',
  'spinella', 'spinellaL', 'schildi', 'hasi', 'lola', 'gepa', 'eiko', 'odo', 'glocke', 'spuck', 'wasser', 'wanda', 'wasso', 'heulen', 'ringo', 'mimi', 'miau', 'lasso', 'duese', 'sira', 'dorian', 'zora', 'anker', 'beben', 'speer'];
const SFX_ROH = {};
for (const n of SFX_ORT) {
  const f = SFX_ROH[n] = SFX[n];
  SFX[n] = v => {
    if (netz.host && fxStumm === 0) { const p = lautPos; fx('sf', n, p ? v3(p) : 0, rd(p ? v / lautVon(p) : v)); }
    lautPos = null; f(v);
  };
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
  renderer.autoClear = false;
  document.body.prepend(renderer.domElement);
} catch (e) { renderer = null; console.warn('Kein WebGL:', e && e.message); }
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe6ff, 70, 230);
const kamera = new THREE.PerspectiveCamera(78, innerWidth / innerHeight, 0.05, 900);
kamera.rotation.order = 'YXZ';
scene.add(kamera);
const vmScene = new THREE.Scene();
const vmKamera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.01, 10);
vmScene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
const vmLicht = new THREE.DirectionalLight(0xffffff, 1.4); vmLicht.position.set(1, 2, 1); vmScene.add(vmLicht);
addEventListener('resize', () => {
  kamera.aspect = vmKamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix(); vmKamera.updateProjectionMatrix();
  if (renderer) renderer.setSize(innerWidth, innerHeight);
});
const toon = (farbe, extra = {}) => new THREE.MeshToonMaterial(Object.assign({ color: farbe }, extra));

// Licht & Himmel (Farben kommen von der Karte)
const hemi = new THREE.HemisphereLight(0xcfe8ff, 0xf3d9b0, 1.15); scene.add(hemi);
const sonne = new THREE.DirectionalLight(0xfff0d6, 1.9);
sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -75, right: 75, top: 50, bottom: -50, near: 10, far: 220 });
sonne.shadow.bias = -0.0005;
scene.add(sonne, sonne.target);
const himmelMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { oben: { value: new THREE.Color() }, unten: { value: new THREE.Color() }, sonnenDir: { value: new THREE.Vector3(0, 1, 0) }, sonnenFarbe: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 oben; uniform vec3 unten; uniform vec3 sonnenDir; uniform vec3 sonnenFarbe; varying vec3 vP; void main(){ float h = clamp(vP.y*1.5+0.05, 0.0, 1.0); vec3 c = mix(unten, oben, h); float s = max(dot(normalize(vP), normalize(sonnenDir)), 0.0); c += sonnenFarbe * (pow(s, 300.0)*1.5 + pow(s, 8.0)*0.25); gl_FragColor = vec4(c, 1.0); }',
});
const himmel = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), himmelMat);
scene.add(himmel);
{
  const wolkenMat = toon(0xffffff, { transparent: true, opacity: 0.95 });
  for (let i = 0; i < 16; i++) {
    const w = new THREE.Group();
    for (let j = 0; j < 5; j++) { const k = new THREE.Mesh(new THREE.SphereGeometry(rnd(5, 10), 10, 8), wolkenMat); k.position.set(j * 7 - 14, rnd(-1, 3), rnd(-4, 4)); w.add(k); }
    const a = rnd(0, Math.PI * 2), r = rnd(220, 380);
    w.position.set(62 + Math.cos(a) * r, rnd(80, 130), 34 + Math.sin(a) * r);
    scene.add(w);
  }
}

// Der Kontrollpunkt
const punktObj = {};
{
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 6, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2;
  const flaeche = new THREE.Mesh(new THREE.CircleGeometry(5.6, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15, depthWrite: false }));
  flaeche.rotation.x = -Math.PI / 2;
  const holo = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
  const sockel = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 0.5, 16), toon(0xd8d8e8)); sockel.castShadow = true;
  const lichtsaeule = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 30, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  const g = new THREE.Group(); g.add(ring, flaeche, holo, sockel, lichtsaeule);
  ring.position.y = 0.04; flaeche.position.y = 0.03; holo.position.y = 3.2; sockel.position.y = 0.25; lichtsaeule.position.y = 15;
  scene.add(g);
  Object.assign(punktObj, { g, ring, flaeche, holo, lichtsaeule });
}

function ladeKarte(i) {
  KARTE = KARTEN[i];
  R = raster(KARTE); HM = hoehen(KARTE, R);
  BREITE = R[0].length; TIEFE = R.length;
  MITTE = { x: BREITE * Z / 2, z: TIEFE * Z / 2 };
  BLOECKE = [];
  for (let cz = 0; cz < TIEFE; cz++) for (let cx = 0; cx < BREITE; cx++) {
    const h = HM[cz][cx];
    if (h > 0) BLOECKE.push({ x0: cx * Z, x1: cx * Z + Z, y0: 0, y1: h, z0: cz * Z, z1: cz * Z + Z });
  }
  SPAWNS = { blau: [], rot: [] };
  for (let cz = 0; cz < TIEFE; cz++) for (let cx = 0; cx < BREITE; cx++) {
    if (R[cz][cx] === 'B') SPAWNS.blau.push([cx, cz]);
    if (R[cz][cx] === 'R') SPAWNS.rot.push([cx, cz]);
  }
  if (kartenObj) scene.remove(kartenObj.gruppe);
  kartenObj = baueKarte(KARTE, R, HM, Z);
  scene.add(kartenObj.gruppe);
  const l = kartenObj.licht;
  himmelMat.uniforms.oben.value.setHex(l.himmelOben); himmelMat.uniforms.unten.value.setHex(l.himmelUnten);
  himmelMat.uniforms.sonnenFarbe.value.setHex(l.sonne);
  himmelMat.uniforms.sonnenDir.value.set(l.sonnePos[0], l.sonnePos[1], l.sonnePos[2]).normalize();
  scene.fog.color.setHex(l.nebel); scene.fog.near = l.nah; scene.fog.far = l.fern;
  hemi.color.setHex(l.hemiHimmel); hemi.groundColor.setHex(l.hemiBoden); hemi.intensity = l.hemiI;
  sonne.color.setHex(l.sonne); sonne.intensity = l.sonneI;
  sonne.position.set(MITTE.x + l.sonnePos[0], l.sonnePos[1], MITTE.z + l.sonnePos[2]);
  sonne.target.position.set(MITTE.x, 0, MITTE.z);
  himmel.position.set(MITTE.x, 0, MITTE.z);
  punktObj.g.position.set(MITTE.x, 0, MITTE.z);
}

// =====================================================================
//  SPIEL-ZUSTAND
// =====================================================================
const spiel = {
  zustand: 'titel', helden: [], projektile: [], zonen: [], effekte: [], zeit: 0,
  punkt: { x: 0, z: 0, r: 5.8, besitzer: null, einnahme: { blau: 0, rot: 0 }, prozent: { blau: 0, rot: 0 }, offenT: 15 },
  schwierigkeit: 1, pause: false, karteIndex: 0, modus: 'punkt', m: null,
};
let ich = null;
let naechsteId = 1;

const gr = a => a.gross || 1;
const auge = a => new THREE.Vector3(a.pos.x, a.pos.y + a.def.augen * gr(a), a.pos.z);
const brust = a => new THREE.Vector3(a.pos.x, a.pos.y + a.def.hoehe * 0.65 * gr(a), a.pos.z);
const kopfMitte = a => new THREE.Vector3(a.pos.x, a.pos.y + a.def.kopfY * gr(a), a.pos.z);
function richtung(yaw, pitch) { return new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); }
const flachVor = a => ({ x: -Math.sin(a.yaw), z: -Math.cos(a.yaw) });
const imSpawn = a => zelle(...zelleVon(a.pos)) === (a.team === 'blau' ? 'B' : 'R');
const imFeindSpawn = a => zelle(...zelleVon(a.pos)) === (a.team === 'blau' ? 'R' : 'B');
const feinde = a => spiel.helden.filter(h => h.lebt && h.team !== a.team);
const freunde = a => spiel.helden.filter(h => h.lebt && h.team === a.team);

function neuerHeld(heldId, team, istSpieler, name) {
  const a = {
    id: naechsteId++, team, istSpieler, name, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0,
    hp: 1, extra: 0, extraT: 0, lebt: false, respawnT: 0.5, cd: { rmb: 0, shift: 0, e: 0 }, ult: 0,
    munition: 0, ladeT: 0, feuerT: 0, betaeubt: 0, gefangen: 0, unsichtbar: 0, unsterblich: 0, ansturm: 0,
    eulenblick: 0, gewitter: 0, gewitterTick: 0, gleiten: 0, schild: null, heilZiel: null, amBoden: true, warAmBoden: true,
    zoom: false, todesT: 0, laufPhase: 0, rueckstoss: 0, gross: 1,
    verlangsamt: 0, tempoT: 0, tempoMult: 1, rollen: 0, riese: 0, lied: 'heil', verstaerker: 0, froschSprung: false, froschregen: null,
    sprintT: 0, sprintDir: null, sprintGetroffen: null, block: 0, klingen: 0, schwingT: 0, rollGetroffen: null,
    landung: null, steinhaut: 0, eisblock: 0, rutschen: 0, schneesturm: 0,
    schnaufen: 0, walze: 0, walzeT: 0, blubbern: 0, lichtstrahl: 0, lichtT: 0, nebelT: 0, nesselT: 0, nesselZiel: null,
    wut: 0, energie: 0, flug: 100, schwarm: 0, schwarmT: 0, kmine: null, tonne: 0, flatterform: 0, wirbel: 0, wirbelT: 0, spannung: 0,
    gehackt: 0, hackT: 0, marke: null, kraftT: 0, bestaeubung: 0, schlafT: 0, heilVerbot: 0, heilPlus: 0, power: 0, rmbAlt: false, feuerAlt: false, sanft: false,
    ladung: 0, netzblick: 0, hakenT: 0, hakenP: null, panzer: 0, feld: 100, feldAnT: 0, boostT: 0, mech: true, moehren: 0, moehrenT: 0, brennt: 0, brennVon: null,
    roller: 0, spree: 0, spreeT: 0, sprintSchaden: 0, gefesselt: 0, quelle: 0, otterStart: null, otterT: 0, muscheln: 2, eAlt: false,
    combo: 0, jagd: 0, jagdT: 0, mondT: 0, heulen: 0, kugelP: null, strom: 0, stromVon: null, welle: 0,
    sonne: 0, sonneT: 0, sonneZiele: null, faecher: 0, faecherT: 0, gezogen: 0, gezogenZiel: null, gezogenVon: null, leine: null, leineT: 0, sturz: false, beute: null, beuteT: 0,
    genau: 0, spur: null, spurT: 0, spaehT: 0, spaehVon: null, ladungen: 2, ladungT: 0, aufgeladen: 0, schattenT: 0, regenT: 0, freiflug: 0, erloesung: 0, erlT: 0, fluchT: 0,
    bollwerk: 0, speerWirbel: 0, wirbelGetroffen: null, erdstoss: 0, erdT: 0,
    statistik: { elims: 0, tode: 0, schaden: 0, heilung: 0 },
    ein: { vx: 0, vz: 0, springen: false, feuer: false, rmb: false, shift: false, e: false, q: false, r: false },
    bot: { denkT: rnd(0, 0.3), ziel: null, reaktion: 0, pfad: null, pfadI: 0, pfadT: 0, navZiel: null, platz: null, strafe: rnd(1.5, 3), schildT: 0, steckT: 0, altPos: new THREE.Vector3(), rueckzug: false },
    modell: null, plakette: null, silhouette: null,
    looks: istSpieler ? {} : FS.botLooks(heldId),
  };
  setzeHeld(a, heldId);
  return a;
}
function setzeHeld(a, id) {
  a.held = id; a.def = HELDEN[id];
  a.hp = a.def.hp; a.munition = a.def.munition; a.ladeT = 0; a.cd = { rmb: 0, shift: 0, e: 0 };
  a.ult = 0; a.extra = 0; a.zoom = false; a.heilZiel = null; a.gross = 1; a.riese = 0; a.rollen = 0; a.klingen = 0; a.block = 0; a.steinhaut = 0; a.rutschen = 0; a.schneesturm = 0; a.landung = null;
  a.schnaufen = 0; a.walze = 0; a.blubbern = 0; a.lichtstrahl = 0; a.nesselZiel = null;
  neueSachenAus(a); a.energie = 0; a.flug = 100;
  a.schild = id === 'bruno' ? { hp: 900, max: 900, aktiv: false, brechT: 0, ruheT: 0, mesh: null } : null;
  baueModell(a);
  if (a === ich) baueWaffe(id);
}

// =====================================================================
//  FIGUREN
// =====================================================================
function entferneModell(a) {
  if (a.modell) scene.remove(a.modell.gruppe);
  if (a.silhouette) scene.remove(a.silhouette);
  if (a.schild && a.schild.mesh) scene.remove(a.schild.mesh);
}
function baueModell(a) {
  entferneModell(a);
  const f = baueFigur(a.held, TEAMFARBE[a.team]);
  FS.lookAnwenden(f, a.looks && a.looks[a.held], TEAMFARBE[a.team]);
  scene.add(f.gruppe);
  a.modell = f;
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const freund = ich && a.team === ich.team;
  const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: !freund, transparent: true }));
  pl.scale.set(1.8, 0.45, 1); pl.renderOrder = 10;
  f.gruppe.add(pl); pl.position.y = a.def.hoehe + 0.75;
  a.plakette = { sprite: pl, canvas: c, tex, letzt: '' };
  const sil = new THREE.Mesh(new THREE.CapsuleGeometry(a.def.radius, a.def.hoehe, 4, 8), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.55, depthTest: false }));
  sil.renderOrder = 20; sil.visible = false; scene.add(sil); a.silhouette = sil;
  if (a.schild) {
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), new THREE.MeshBasicMaterial({ color: TEAMFARBE[a.team], transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    sm.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(4, 2.6)), new THREE.LineBasicMaterial({ color: TEAMFARBE[a.team] })));
    for (let i = -1; i <= 1; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.6), new THREE.MeshBasicMaterial({ color: TEAMFARBE[a.team], transparent: true, opacity: 0.5 })); l.position.x = i * 1.33; sm.add(l); }
    sm.visible = false; scene.add(sm); a.schild.mesh = sm;
  }
}
function zeichnePlakette(a) {
  const p = a.plakette; if (!p) return;
  const key = Math.ceil(a.hp) + '|' + Math.ceil(a.extra) + '|' + a.name;
  if (key === p.letzt) return; p.letzt = key;
  let g = null; try { g = p.canvas.getContext('2d'); } catch (e) { g = null; }
  if (!g) return;
  const freund = ich && a.team === ich.team;
  g.clearRect(0, 0, 256, 64);
  g.font = 'bold italic 24px Segoe UI, sans-serif'; g.textAlign = 'center';
  g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText(a.name, 128, 24);
  g.fillStyle = freund ? '#9fd4ff' : '#ff8a7a'; g.fillText(a.name, 128, 24);
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(28, 36, 200, 16);
  g.fillStyle = freund ? '#3aa0ff' : '#ff4b3a'; g.fillRect(30, 38, 196 * clamp(a.hp / a.def.hp, 0, 1), 12);
  if (a.extra > 0) { g.fillStyle = '#ffd23f'; g.fillRect(30, 38, 196 * clamp(a.extra / a.def.hp, 0, 1), 5); }
  p.tex.needsUpdate = true;
}
let vm = null;
function baueWaffe(id) {
  if (vm) vmScene.remove(vm.gruppe);
  vm = baueWaffeVM(id, HELDEN[id].farbe, TEAMFARBE.blau);
  vmScene.add(vm.gruppe);
}

// =====================================================================
//  PHYSIK & KOLLISION
// =====================================================================
const SCHWERKRAFT = 22, SPRUNG = 8.2, STUFE = 0.45;
function aufloesen(a) {
  const r = a.def.radius;
  const cx0 = Math.floor((a.pos.x - r) / Z), cx1 = Math.floor((a.pos.x + r) / Z);
  const cz0 = Math.floor((a.pos.z - r) / Z), cz1 = Math.floor((a.pos.z + r) / Z);
  for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) {
    if (zellHoehe(cx, cz) <= a.pos.y + STUFE) continue;
    const x0 = cx * Z, x1 = x0 + Z, z0 = cz * Z, z1 = z0 + Z;
    const nx = clamp(a.pos.x, x0, x1), nz = clamp(a.pos.z, z0, z1);
    const dx = a.pos.x - nx, dz = a.pos.z - nz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); a.pos.x += dx / d * (r - d); a.pos.z += dz / d * (r - d); }
    else {
      const raus = [a.pos.x - x0, x1 - a.pos.x, a.pos.z - z0, z1 - a.pos.z], m = Math.min(...raus);
      if (m === raus[0]) a.pos.x = x0 - r; else if (m === raus[1]) a.pos.x = x1 + r; else if (m === raus[2]) a.pos.z = z0 - r; else a.pos.z = z1 + r;
    }
  }
}
function bodenUnter(a) {
  const r = a.def.radius * 0.7; let h = 0;
  for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) {
    const zh = zellHoehe(Math.floor((a.pos.x + ox) / Z), Math.floor((a.pos.z + oz) / Z));
    if (zh <= a.pos.y + STUFE && zh > h) h = zh;
  }
  return h;
}
function frei(x, z, y, r) {
  const cx0 = Math.floor((x - r) / Z), cx1 = Math.floor((x + r) / Z), cz0 = Math.floor((z - r) / Z), cz1 = Math.floor((z + r) / Z);
  for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) if (zellHoehe(cx, cz) > y + STUFE) return false;
  return true;
}
function bodenUnterPunkt(p) {
  const h = zellHoehe(Math.floor(p.x / Z), Math.floor(p.z / Z));
  return h <= p.y + 0.5 ? h : 0;
}

// ---------- Strahlen ----------
function strahlBox(o, d, b) {
  let tmin = 0, tmax = Infinity;
  for (const [oa, da, lo, hi] of [[o.x, d.x, b.x0, b.x1], [o.y, d.y, b.y0, b.y1], [o.z, d.z, b.z0, b.z1]]) {
    if (Math.abs(da) < 1e-9) { if (oa < lo || oa > hi) return null; continue; }
    let t1 = (lo - oa) / da, t2 = (hi - oa) / da;
    if (t1 > t2) [t1, t2] = [t2, t1];
    if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }
  return tmin;
}
function strahlKugel(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - cc;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t >= 0 ? t : (cc < 0 ? 0 : null);
}
function strahlZylinder(o, d, a) {
  const r = a.def.radius * (a.rollen > 0 ? 1.3 : 1) * gr(a);
  const ox = o.x - a.pos.x, oz = o.z - a.pos.z;
  const A = d.x * d.x + d.z * d.z; if (A < 1e-9) return null;
  const B = 2 * (ox * d.x + oz * d.z), C = ox * ox + oz * oz - r * r, disc = B * B - 4 * A * C;
  if (disc < 0) return null;
  let t = (-B - Math.sqrt(disc)) / (2 * A);
  if (t < 0) t = C < 0 ? 0 : null;
  if (t === null) return null;
  const y = o.y + d.y * t - a.pos.y;
  return (y >= 0 && y <= a.def.hoehe * 1.05 * gr(a)) ? t : null;
}
function strahlWand(o, d, max) {
  let best = max;
  for (const b of BLOECKE) { const t = strahlBox(o, d, b); if (t !== null && t < best) best = t; }
  if (d.y < -1e-6) { const t = -o.y / d.y; if (t >= 0 && t < best) best = t; }
  return best;
}
function sicht(p1, p2) {
  const d = new THREE.Vector3().subVectors(p2, p1), l = d.length(); d.divideScalar(l || 1);
  return strahlWand(p1, d, l) >= l - 0.05;
}
// Rauch blockiert die Sicht der Bots
function durchRauch(p1, p2) {
  for (const z of spiel.zonen) {
    if (z.art !== 'rauch') continue;
    const c = z.pos.clone().setY(z.pos.y + 1.5);
    const ab = new THREE.Vector3().subVectors(p2, p1), t = clamp(new THREE.Vector3().subVectors(c, p1).dot(ab) / ab.lengthSq(), 0, 1);
    if (p1.clone().addScaledVector(ab, t).distanceTo(c) < z.r) return true;
  }
  return false;
}
function schildMitte(h) { const v = flachVor(h); return new THREE.Vector3(h.pos.x + v.x * 1.5, h.pos.y + 1.3, h.pos.z + v.z * 1.5); }
function strahl(o, d, max, team) {
  let best = { art: null, dist: strahlWand(o, d, max) };
  if (best.dist < max) best.art = 'wand';
  for (const h of spiel.helden) {
    if (h.team === team || !h.lebt) continue;
    if (h.schild && h.schild.aktiv) {
      const n = richtung(h.yaw, 0), mitte = schildMitte(h);
      const dn = d.x * n.x + d.y * n.y + d.z * n.z;
      if (Math.abs(dn) > 1e-6) {
        const t = ((mitte.x - o.x) * n.x + (mitte.y - o.y) * n.y + (mitte.z - o.z) * n.z) / dn;
        if (t > 0 && t < best.dist) {
          const px = o.x + d.x * t - mitte.x, py = o.y + d.y * t - mitte.y, pz = o.z + d.z * t - mitte.z;
          if (Math.abs(px * n.z - pz * n.x) < 2 && Math.abs(py) < 1.3) best = { art: 'schild', dist: t, held: h };
        }
      }
    }
    const tk = strahlKugel(o, d, kopfMitte(h), h.def.kopfR * gr(h));
    if (tk !== null && tk < best.dist && h.rollen <= 0) { best = { art: 'held', dist: tk, held: h, kopf: true }; continue; }
    const tz = strahlZylinder(o, d, h);
    if (tz !== null && tz < best.dist) best = { art: 'held', dist: tz, held: h, kopf: false };
  }
  for (const z of spiel.zonen) {   // 🔵 Bodos Kuppel hält gegnerische Schüsse auf (von innen und außen)
    if (z.art !== 'kuppel' || z.team === team || z.weg || z.t >= z.life) continue;
    const ox = o.x - z.pos.x, oy = o.y - z.pos.y, oz = o.z - z.pos.z, R = z.r;
    const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - R * R, disc = b * b - cc;
    if (disc < 0) continue;
    const t = cc > 0 ? -b - Math.sqrt(disc) : -b + Math.sqrt(disc);
    if (t > 0 && t < best.dist && o.y + d.y * t >= z.pos.y - 0.2) best = { art: 'kuppel', dist: t, zone: z };
  }
  for (const z of spiel.zonen) {
    if (z.art !== 'turm' || z.team === team || z.weg) continue;
    const t = strahlKugel(o, d, turmKopf(z), z.gross ? 1.1 : 0.6);
    if (t !== null && t < best.dist) best = { art: 'turm', dist: t, zone: z };
  }
  best.punkt = new THREE.Vector3().copy(o).addScaledVector(d, best.dist);
  return best;
}
const turmKopf = z => new THREE.Vector3(z.pos.x, z.pos.y + (z.gross ? 1.9 : 1.0), z.pos.z);
function turmTreffer(z, s, q) {
  if (z.weg || z.t >= z.life) return;
  z.hp -= s;
  pers(q, 'treffer', false);
  if (z.hp <= 0) { z.t = z.life; funke(turmKopf(z), 0xffb040, 16); SFX.bumm(lautVon(z.pos) * 0.6); if (q) q.ult = Math.min(q.def.ultKosten, q.ult + 60); }
}

// =====================================================================
//  SCHADEN, HEILEN, AUSSCHALTEN
// =====================================================================
function schaden(z, menge, q, kopf = false) {
  if (!z.lebt || menge <= 0 || spiel.zustand !== 'spiel') return;
  // Kai blockt Angriffe von vorne
  if (z.block > 0 && q && q !== z) {
    const v = flachVor(z), dx = q.pos.x - z.pos.x, dz = q.pos.z - z.pos.z, l = Math.hypot(dx, dz) || 1;
    if ((dx * v.x + dz * v.z) / l > 0.3) { if (z.held === 'wanda') { z.jagd = 5; z.jagdT = 3; } pers(z, 'block'); pers(q, 'block'); funke(brust(z).addScaledVector(new THREE.Vector3(v.x, 0, v.z), 0.6), 0xffffff, 3); return; }
  }
  if (z.eisblock > 0 || z.blubbern > 0 || z.flatterform > 0) return;
  if (z.schlafT > 0) { z.schlafT = 0; z.betaeubt = 0; }   // 💤 wer schläft, wacht beim Treffer auf
  if (z.power > 0) menge *= 0.5;
  if (q && q !== z && (q.power > 0 || q.kraftT > 0)) menge *= q.power > 0 ? 1.5 : 1.3;
  if (q && q.wut > 0) menge *= 1.2;
  if (z.steinhaut > 0) menge *= 0.5;
  if (z.schnaufen > 0) menge *= 0.5;
  if (q && q.riese > 0) menge *= 1.4;
  if (z.panzer > 0) menge *= 0.8;
  if (z.schattenT > 0) menge *= 0.6;   // 🦇 Schattenschwung
  if (z.bollwerk > 0) menge *= 0.6;   // 🛡️ Bollwerk
  if (imZone(z, 'heiligtum', true)) menge *= 0.7;
  const roh = menge;
  if (z.extra > 0) { const ab = Math.min(z.extra, menge); z.extra -= ab; menge -= ab; const nb = z.held === 'nora' ? z : z.blaseVon; if (nb && nb.held === 'nora') nb.energie = Math.min(100, nb.energie + ab * 0.3); }
  z.hp -= menge;
  if (q && q.held === 'graf' && q !== z && q.lebt) heilen(q, roh * 0.25, null);   // 🦇 Vampir: Treffer heilen
  if (q && q.held === 'sira' && q !== z) { z.spaehT = 5; z.spaehVon = q; }   // 🦅 Späherblick
  if (q && q.held === 'odo' && q !== z) q.quelle = Math.min(100, q.quelle + roh * 0.3);   // 🦦 Kämpfen füllt die Heilquelle
  if (z.held === 'hasi' && z.mech && z.hp <= 0) {   // 🐰 Anzug kaputt – Hasi hüpft raus!
    z.mech = false; z.hp = 150; z.vel.y = 9; z.amBoden = false; z.feldAnT = 0; z.boostT = 0;
    effektKugel(brust(z), 2.5, 0xff8ac0, 0.4); funke(brust(z), 0xffffff, 20); SFX.bumm(lautVon(z.pos));
    pers(z, 'meldung', '🐰 Anzug kaputt! Lade Q für einen neuen!', '#ff8ac0');
  }
  if (z.unsterblich > 0 && z.hp < 1) z.hp = 1;
  if (z.unsichtbar > 0) z.unsichtbar = 0;
  if (q && q !== z) {
    q.statistik.schaden += roh;
    q.ult = Math.min(q.def.ultKosten, q.ult + roh);
    if (!z.istSpieler && !z.bot.ziel && q.unsichtbar <= 0) z.bot.ziel = q;
  }
  if (q && q !== z) { pers(q, 'treffer', kopf); pers(q, 'zahl', z.id, Math.round(roh), kopf); }
  pers(z, 'au');
  if (z.hp <= 0) ausschalten(z, q);
}
const maxHp = a => (a.held === 'hasi' && !a.mech ? 150 : a.def.hp) * (a.fluchT > 0 ? 0.7 : 1);   // 🩸 Erlösung: weniger Leben
function heilen(z, menge, q) {
  if (!z.lebt || z.hp >= maxHp(z) || z.heilVerbot > 0) return;
  if (z.heilPlus > 0) menge *= 1.5;
  const echt = Math.min(menge, maxHp(z) - z.hp);
  z.hp += echt;
  if (q && q !== z) { q.statistik.heilung += echt; q.ult = Math.min(q.def.ultKosten, q.ult + echt); }
  else if (q) { q.ult = Math.min(q.def.ultKosten, q.ult + echt * 0.5); }
}
// alles von den neuen Helden ausschalten (beim Tod und beim Heldenwechsel)
function neueSachenAus(a) {
  a.wut = 0; a.schwarm = 0; a.tonne = 0; a.flatterform = 0; a.wirbel = 0; a.spannung = 0; a.gehackt = 0; a.hackT = 0; a.kraftT = 0;
  a.bestaeubung = 0; a.schlafT = 0; a.heilVerbot = 0; a.heilPlus = 0; a.power = 0; a.sanft = false;
  a.ladung = 0; a.netzblick = 0; a.hakenT = 0; a.hakenP = null; a.panzer = 0; a.feld = 100; a.feldAnT = 0; a.boostT = 0; a.mech = true; a.moehren = 0;
  a.combo = 0; a.jagd = 0; a.jagdT = 0; a.mondT = 0; a.heulen = 0; a.kugelP = null; a.strom = 0; a.stromVon = null; a.welle = 0;
  a.brennt = 0; a.roller = 0; a.spree = 0; a.sprintSchaden = 0; a.gefesselt = 0; a.quelle = 0; a.otterStart = null; a.otterT = 0; a.muscheln = 2;
  a.sonne = 0; a.sonneZiele = null; a.faecher = 0; a.gezogen = 0; a.gezogenZiel = null; a.gezogenVon = null; a.leine = null; a.sturz = false; a.beute = null;
  a.genau = 0; a.spur = null; a.spurT = 0; a.ladungen = 2; a.ladungT = 0; a.aufgeladen = 0; a.schattenT = 0; a.regenT = 0; a.freiflug = 0; a.erloesung = 0; a.fluchT = 0;
  a.bollwerk = 0; a.speerWirbel = 0; a.erdstoss = 0;
  if (a.kmine) { a.kmine.t = a.kmine.life; a.kmine = null; }
  if (a.marke) { a.marke.t = a.marke.life; a.marke = null; }
}
function ausschalten(z, q) {
  z.lebt = false; z.hp = 0; z.respawnT = 6; z.todesT = 0; z.statistik.tode++;
  z.heilZiel = null; z.ansturm = 0; z.gewitter = 0; z.zoom = false; z.rollen = 0; z.riese = 0; z.gross = 1; z.klingen = 0; z.froschregen = null; z.sprintT = 0; z.rutschen = 0; z.schneesturm = 0; z.landung = null; z.steinhaut = 0;
  z.schnaufen = 0; z.walze = 0; z.blubbern = 0; z.lichtstrahl = 0; z.nesselZiel = null;
  neueSachenAus(z);
  if (z.schild) z.schild.aktiv = false;
  if (q && q !== z) { q.statistik.elims++; if (q.held === 'kai') q.cd.shift = 0; }
  modusTod(z);
  killfeed(q, z);
  if (q && q !== z) pers(q, 'kill', z.name);
  pers(z, 'tod', q ? q.id : 0);
  funke(brust(z), TEAMFARBE[z.team], 12);
}
function explosion(pos, r, maxS, minS, q, farbe = 0xffa040) {
  SFX.bumm(lautVon(pos));
  effektKugel(pos, r, farbe, 0.35);
  for (const h of spiel.helden) {
    if (!h.lebt || (h.team === q.team && h !== q)) continue;
    const d = brust(h).distanceTo(pos);
    if (d > r + h.def.radius) continue;
    if (!sicht(pos.clone().setY(pos.y + 0.2), brust(h))) continue;
    const s = maxS - (maxS - minS) * clamp(d / r, 0, 1);
    schaden(h, h === q ? s * 0.25 : s, q);
  }
  for (const z of spiel.zonen) if (z.art === 'turm' && z.team !== q.team && turmKopf(z).distanceTo(pos) < r + 0.6) turmTreffer(z, maxS * 0.8, q);
}
function wegstossen(h, von, staerke, hoch = 5) {
  const dx = h.pos.x - von.x, dz = h.pos.z - von.z, l = Math.hypot(dx, dz) || 1;
  h.vel.x += dx / l * staerke; h.vel.z += dz / l * staerke; h.vel.y = Math.max(h.vel.y, hoch); h.amBoden = false;
}

// =====================================================================
//  HANDELN (gilt für Spieler UND Bots)
// =====================================================================
function tempoVon(a) {
  let tempo = a.def.tempo;
  if (a.unsichtbar > 0) tempo *= 1.3;
  if (a.schild && a.schild.aktiv) tempo *= 0.65;
  if (a.zoom) tempo *= 0.55;
  if (a.verlangsamt > 0) tempo *= 0.5;
  if (a.tempoT > 0) tempo *= a.tempoMult;
  if (a.rollen > 0) tempo *= 1.9;
  if (a.riese > 0) tempo *= 0.9;
  if (a.klingen > 0) tempo *= 1.2;
  if (a.steinhaut > 0) tempo *= 0.7;
  if (a.rutschen > 0) tempo *= 2.2;
  if (a.schnaufen > 0) tempo *= 0.5;
  if (a.walze > 0) tempo *= 0.8;
  if (a.blubbern > 0) tempo *= 2.2;
  if (a.lichtstrahl > 0) tempo *= 1.3;
  if (a.wut > 0) tempo *= 1.3;
  if (a.flatterform > 0) tempo *= 1.5;
  if (a.wirbel > 0) tempo *= 0.6;
  if (a.bestaeubung > 0) tempo *= 1.25;
  if (a.held === 'fina' && a.spannung > 0) tempo *= 0.7;
  if (a.held === 'okti' && a.unsichtbar > 0) tempo *= 1.15;
  if (a.panzer > 0) tempo *= 0.4;
  if (a.held === 'wanda') tempo *= 1 + a.jagd * 0.06;
  if (a.mondT > 0) tempo *= 0.5;
  if (a.welle > 0) tempo *= 1.8;
  if (a.roller > 0) tempo *= 1.7;
  if (a.gefesselt > 0) tempo *= 0.65;
  if (a.held === 'hasi' && !a.mech) tempo *= 1.15;
  if (a.sonne > 0) tempo *= 0.35;
  if (a.bollwerk > 0) tempo *= 0.8;
  if (a.speerWirbel > 0) tempo *= 1.6;
  if (a.erdstoss > 0) tempo *= 0.4;
  if (a.freiflug > 0) tempo *= 1.2;
  if (imZone(a, 'pfad', true)) tempo *= 1.3;
  return tempo;
}
// Steht der Held in einer Zone dieser Art (true = von seinem eigenen Team)?
function imZone(a, art, eigenes) {
  for (const z of spiel.zonen) if (z.art === art && z.t >= 0 && z.t < z.life && (z.team === a.team) === eigenes && Math.hypot(a.pos.x - z.pos.x, a.pos.z - z.pos.z) < z.r && Math.abs(a.pos.y - z.pos.y) < 3) return true;
  return false;
}
// 🌐 Gast: die eigene Bewegung schon mal selbst vorausrechnen (damit Laufen sich nicht "gummiartig" anfühlt).
// Der Gastgeber hat aber immer recht – passt etwas nicht, wird sanft korrigiert.
function vorhersage(a, dt) {
  const e = a.ein;
  if (!a.lebt) return;
  const fremd = a.sprintT > 0 || a.ansturm > 0 || a.hakenT > 0 || a.boostT > 0 || a.gezogen > 0;
  if (fremd) { /* Sprint/Ansturm: genau der Gastgeber-Bewegung folgen */ }
  else if (a.betaeubt > 0 || a.eisblock > 0 || a.gefangen > 0 || a.tonne > 0 || a.schwarm > 0) { a.vel.x *= 0.85; a.vel.z *= 0.85; }
  else {
    const tempo = tempoVon(a), k = Math.min(1, dt * (a.amBoden || a.held === 'mimi' || a.freiflug > 0 ? 12 : 2.5));
    a.vel.x += (e.vx * tempo - a.vel.x) * k; a.vel.z += (e.vz * tempo - a.vel.z) * k;
    if (e.springen && a.amBoden && a.panzer <= 0) { a.vel.y = SPRUNG * (a.held === 'fritzi' ? 1.12 : 1) * (a.held === 'hasi' && !a.mech ? 1.25 : 1); a.amBoden = false; }
  }
  if (!fremd && !flugPhysik(a, e, dt)) a.vel.y -= SCHWERKRAFT * ((a.gleiten > 0 || (a.held === 'fee' && e.springen)) && a.vel.y < 0 ? 0.25 : 1) * dt;
  a.pos.x += a.vel.x * dt; a.pos.z += a.vel.z * dt;
  aufloesen(a);
  a.pos.y += a.vel.y * dt;
  if (a.pos.y > 30) { a.pos.y = 30; a.vel.y = Math.min(0, a.vel.y); }
  const b = bodenUnter(a);
  if (a.pos.y <= b) { a.pos.y = b; a.vel.y = Math.max(0, a.vel.y); a.amBoden = true; } else a.amBoden = false;
  if (a.amBoden && Math.hypot(a.vel.x, a.vel.z) > 0.5) a.laufPhase += dt * Math.hypot(a.vel.x, a.vel.z) * 1.6;
}
function handeln(a, dt) {
  const d = a.def, e = a.ein;
  const pfad = imZone(a, 'pfad', true);   // 🍂 Herbstwind-Pfad: Fähigkeiten laden doppelt so schnell
  for (const k in a.cd) a.cd[k] = Math.max(0, a.cd[k] - dt * (pfad ? 2 : 1));
  if (pfad) a.feuerT -= dt * 0.5;
  for (const k of ['netzblick', 'panzer', 'feldAnT', 'brennt', 'gefesselt', 'heulen', 'welle', 'strom', 'gezogen', 'spurT', 'spaehT', 'schattenT', 'regenT', 'freiflug', 'fluchT', 'bollwerk', 'speerWirbel']) a[k] -= dt;
  if (a.fluchT > 0 && a.hp > maxHp(a)) a.hp = maxHp(a);
  for (const k of ['feuerT', 'betaeubt', 'gefangen', 'unsichtbar', 'unsterblich', 'eulenblick', 'gleiten', 'verlangsamt', 'tempoT', 'verstaerker', 'block', 'schwingT', 'steinhaut', 'eisblock', 'rutschen', 'schnaufen', 'blubbern',
    'wut', 'schwarm', 'flatterform', 'wirbel', 'gehackt', 'kraftT', 'bestaeubung', 'schlafT', 'heilVerbot', 'heilPlus', 'power', 'tonne']) a[k] -= dt;
  a.rueckstoss = Math.max(0, a.rueckstoss - dt * 6);
  if (a.extraT > 0) { a.extraT -= dt; if (a.extraT <= 0) { a.extra = 0; a.blaseVon = null; } }
  if (a.riese > 0) { a.riese -= dt; }
  a.gross += ((a.riese > 0 || a.wut > 0 ? 1.45 : a.held === 'hasi' && !a.mech ? 0.62 : 1) - a.gross) * Math.min(1, dt * 4);
  if (!a.lebt) return;
  a.ult = Math.min(d.ultKosten, a.ult + dt * 4);
  if (imSpawn(a)) heilen(a, 150 * dt, null);
  if (imFeindSpawn(a)) schaden(a, 120 * dt, null);
  if (a.eisblock > 0) heilen(a, 40 * dt, a.eisQuelle);
  if (a.schnaufen > 0) heilen(a, 175 * dt, a);
  if (a.gehackt > 0) { e.shift = e.e = e.q = false; if (!['nox', 'koko', 'spinella', 'lola'].includes(a.held)) e.rmb = false; }   // 💻 gehackt: keine Fähigkeiten!
  if (a.gefesselt > 0) e.shift = false;   // 🌿 gefesselt: keine Sprünge und Sprints
  const eKante = e.e && !a.eAlt; a.eAlt = e.e;
  const rmbKante = e.rmb && !a.rmbAlt; a.rmbAlt = e.rmb;
  if (a.held === 'nora') a.energie = Math.max(0, a.energie - 2.5 * dt);
  const kann = a.betaeubt <= 0 && a.eisblock <= 0;

  // --- Laufen ---
  const tempo = tempoVon(a);
  let schwerkraft = true;
  if (a.gezogen > 0 && a.gezogenZiel) {   // 🪢 an der Leine hinterhergezogen
    schwerkraft = false;
    const v = a.gezogenZiel.clone().sub(a.pos), l = v.length();
    if (l > 0.6) a.vel.lerp(v.multiplyScalar(Math.min(16, l * 4) / l), Math.min(1, dt * 8)); else a.vel.multiplyScalar(0.8);
    a.amBoden = false;
    if (a.gezogen <= dt) { a.gezogenZiel = null; a.gezogenVon = null; }
  } else if (a.hakenT > 0 && a.hakenP) {   // 🕸️ am Spinnfaden hinziehen
    a.hakenT -= dt; schwerkraft = false;
    const v = a.hakenP.clone().sub(brust(a)), l = v.length();
    a.vel.copy(v.normalize().multiplyScalar(24)); a.amBoden = false;
    if (Math.random() < dt * 30) { fxStumm++; linie(a === ich ? waffenSpitze() : brust(a), a.hakenP, 0xe8e0ff, 0.05); fxStumm--; }
    if (l < 1.6 || a.hakenT <= 0) { a.hakenT = 0; a.hakenP = null; a.vel.multiplyScalar(0.35); a.vel.y = Math.max(a.vel.y, 5); }
  } else if (a.boostT > 0) {   // 🚀 Raketenhüpfer: fliegt in Blickrichtung
    a.boostT -= dt; schwerkraft = false;
    const dd = richtung(a.yaw, clamp(a.pitch, -0.3, 0.6));
    a.vel.lerp(dd.multiplyScalar(13), Math.min(1, dt * 6)); a.amBoden = false;
    if (Math.random() < dt * 25) { fxStumm++; funke(a.pos.clone().setY(a.pos.y + 0.6), 0xffa040, 2); fxStumm--; }
  } else if (a.sprintT > 0) {
    a.sprintT -= dt; schwerkraft = false;
    a.vel.copy(a.sprintDir).multiplyScalar(45);
    if (!a.sanft) for (const h of feinde(a)) if (!a.sprintGetroffen.has(h) && brust(h).distanceTo(brust(a)) < 1.5 + (a.sprintSchaden ? 1 : 0)) { a.sprintGetroffen.add(h); schaden(h, a.sprintSchaden || 50, a); funke(brust(h), 0xffffff, 8); }
    if (a.sprintT <= 0) { a.vel.multiplyScalar(0.15); a.sanft = false; a.sprintSchaden = 0; }
  } else if (a.ansturm > 0) {
    a.ansturm -= dt;
    const v = flachVor(a);
    a.vel.x = v.x * 15; a.vel.z = v.z * 15;
    for (const h of feinde(a)) {
      if (Math.hypot(h.pos.x - a.pos.x, h.pos.z - a.pos.z) < a.def.radius * 1.25 + h.def.radius + 0.4 && Math.abs(h.pos.y - a.pos.y) < 2) {
        schaden(h, 55, a); h.vel.x += v.x * 14; h.vel.z += v.z * 14; h.vel.y = 6; h.betaeubt = Math.max(h.betaeubt, 0.6);
        a.ansturm = 0; SFX.bumm(lautVon(a.pos)); funke(brust(h), 0xffffff, 10);
        break;
      }
    }
  } else if (!kann || a.gefangen > 0 || a.tonne > 0 || a.schwarm > 0) {
    a.vel.x *= 0.85; a.vel.z *= 0.85;
  } else {
    const tx = e.vx * tempo, tz = e.vz * tempo, k = Math.min(1, dt * (a.amBoden || a.held === 'mimi' || a.freiflug > 0 ? 12 : 2.5));
    a.vel.x += (tx - a.vel.x) * k; a.vel.z += (tz - a.vel.z) * k;
    if (e.springen && a.amBoden && a.panzer <= 0) { a.vel.y = SPRUNG * (a.held === 'fritzi' ? 1.12 : 1) * (a.held === 'hasi' && !a.mech ? 1.25 : 1); a.amBoden = false; }
  }
  // Rollmodus: Gegner umrempeln
  if (a.rollen > 0) {
    a.rollen -= dt;
    for (const h of feinde(a)) if (!a.rollGetroffen.has(h) && h.pos.distanceTo(a.pos) < a.def.radius + h.def.radius + 0.6) {
      a.rollGetroffen.add(h); schaden(h, 30, a); wegstossen(h, a.pos, 12, 5); SFX.bumm(lautVon(a.pos) * 0.6);
    }
  }
  if (flugPhysik(a, e, dt)) schwerkraft = false;
  if (schwerkraft) a.vel.y -= SCHWERKRAFT * ((a.gleiten > 0 || (a.held === 'fee' && e.springen)) && a.vel.y < 0 ? 0.25 : 1) * dt;
  const vorher = a.pos.clone();
  a.pos.x += a.vel.x * dt; a.pos.z += a.vel.z * dt;
  aufloesen(a);
  if (a.ansturm > 0 && a.pos.distanceTo(vorher) < 15 * dt * 0.4) a.ansturm = 0;
  a.pos.y += a.vel.y * dt;
  if (a.pos.y > 30) { a.pos.y = 30; a.vel.y = Math.min(0, a.vel.y); }
  const b = bodenUnter(a);
  a.warAmBoden = a.amBoden;
  if (a.pos.y <= b) { a.pos.y = b; a.vel.y = Math.max(0, a.vel.y); a.amBoden = true; } else a.amBoden = false;
  if (a.amBoden && Math.hypot(a.vel.x, a.vel.z) > 0.5) a.laufPhase += dt * Math.hypot(a.vel.x, a.vel.z) * 1.6;
  // Froschsprung-Landung macht "PLATSCH"
  if (a.landung && a.amBoden && !a.warAmBoden) {
    const L = a.landung; a.landung = null;
    explosion(a.pos.clone().setY(a.pos.y + 0.3), L.r, L.max, L.min, a, L.farbe); ringEffekt(a.pos.clone().setY(a.pos.y + 0.1), L.r, L.farbe);
    if (L.stun) for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < L.r) h.betaeubt = Math.max(h.betaeubt, L.stun);
    if (L.stun) pers(a, 'wackeln', 0.3);
  }

  // --- Schild (Bruno) ---
  if (a.schild) {
    const s = a.schild;
    s.brechT -= dt;
    s.aktiv = kann && e.rmb && s.hp > 0 && s.brechT <= 0 && a.ansturm <= 0;
    if (s.aktiv) s.ruheT = 1.5; else { s.ruheT -= dt; if (s.ruheT <= 0 && s.brechT <= 0) s.hp = Math.min(s.max, s.hp + 110 * dt); }
  }
  // --- Rocky: Lied-Aura ---
  if (a.held === 'rocky') {
    const stark = a.verstaerker > 0 ? 3 : 1;
    for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 10) {
      if (a.lied === 'heil') heilen(h, 22 * stark * dt, a);
      else { h.tempoT = 0.25; h.tempoMult = stark > 1 ? 1.6 : 1.3; }
    }
  }
  // --- Nachladen ---
  if (a.held === 'lumi') a.ladeT = 0;
  else if (a.ladeT > 0) { a.ladeT -= dt; if (a.ladeT <= 0) a.munition = d.munition; }
  else if (e.r && a.munition < d.munition) { a.ladeT = d.nachladen; pers(a, 'laden'); }
  // --- laufende Ultis ---
  if (a.gewitter > 0) {
    a.gewitter -= dt; a.gewitterTick -= dt;
    if (a.gewitterTick <= 0) {
      a.gewitterTick = 0.5;
      for (const h of feinde(a)) if (h.unsichtbar <= 0 && h.pos.distanceTo(a.pos) < 35 && sicht(auge(a), brust(h))) { schaden(h, 50, a); blitzEffekt(h.pos); SFX.blitz(lautVon(h.pos)); }
    }
  }
  if (a.froschregen) {
    const fr = a.froschregen; fr.t -= dt; fr.tick -= dt;
    if (fr.tick <= 0) {
      fr.tick = 0.2;
      const w = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 5.5;
      neuesProjektil(a, 'frosch', new THREE.Vector3(fr.pos.x + Math.cos(w) * r, fr.pos.y + 22, fr.pos.z + Math.sin(w) * r), new THREE.Vector3(0, -8, 0), 30, 0.45);
    }
    if (fr.t <= 0) a.froschregen = null;
  }
  if (a.wirbel > 0) {   // 🌪️ Fledermaus-Wirbel
    a.wirbelT -= dt;
    if (a.wirbelT <= 0) {
      a.wirbelT = 0.25; ringEffekt(a.pos.clone().setY(a.pos.y + 1), 8, 0x7a1a3a);
      for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 8 && sicht(brust(a), brust(h))) { schaden(h, 40, a); funke(brust(h), 0x9a1a3a, 3); }
      SFX.graf(lautVon(a.pos) * 0.5);
    }
  }
  if (a.bestaeubung > 0) {   // 🌸 Mehrfachbestäubung: alle Freunde in der Nähe werden geheilt
    for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 30 && (h === a || sicht(auge(a), brust(h)))) heilen(h, (h === a ? 30 : 65) * dt, a);
    if (Math.random() < dt * 8) SFX.fee(lautVon(a.pos));
  }
  neueHeldenLaufend(a, e, dt);
  if (a.klingen > 0) a.klingen -= dt;
  if (a.walze > 0) a.walze -= dt;
  if (a.lichtstrahl > 0) a.lichtstrahl -= dt;
  if (a.schneesturm > 0) {
    a.schneesturm -= dt;
    for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 12) heilen(h, 35 * dt, a);
    for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 12) { h.verlangsamt = 0.3; schaden(h, 8 * dt, a); }
  }
  a.zoom = ['nox', 'koko', 'spinella', 'lola'].includes(a.held) && e.rmb && kann && a.istSpieler;
  if (a.held === 'spinella') a.ladung = e.rmb && kann ? Math.min(1, a.ladung + dt / 1.2) : 0;
  if (!kann || a.ansturm > 0 || a.sprintT > 0) { a.heilZiel = null; return; }

  const dir = richtung(a.yaw, a.pitch);
  const fehler = a.istSpieler ? 0 : SKILL[spiel.schwierigkeit].fehler;
  // --- Hauptfeuer ---
  const feuerrate = d.feuerrate * (a.eulenblick > 0 ? 0.5 : 1);
  const darfSchiessen = !(a.schild && a.schild.aktiv) && a.rollen <= 0 && a.walze <= 0 && a.schnaufen <= 0 && a.blubbern <= 0 && a.held !== 'lumi'
    && a.held !== 'fee' && a.flatterform <= 0 && a.wirbel <= 0 && a.tonne <= 0 && a.schwarm <= 0
    && !(a.held === 'schildi' && e.rmb) && a.feldAnT <= 0 && a.held !== 'odo' && a.held !== 'wasso' && a.sonne <= 0 && a.faecher <= 0 && a.speerWirbel <= 0 && a.erdstoss <= 0;
  if (a.held === 'odo') odoMuschel(a, e, dir, fehler);
  // 🐝 Bienenschwarm: ganz viele kleine Stachel-Raketen
  if (a.schwarm > 0) {
    a.schwarmT -= dt;
    if (a.schwarmT <= 0) { a.schwarmT = 0.09; const dd = streue(dir, 0.07 + fehler); neuesProjektil(a, 'ministachel', auge(a).addScaledVector(dd, 0.7), dd.multiplyScalar(38), 0, 0.12); if (Math.random() < 0.4) SFX.bella(lautVon(a.pos) * 0.4); }
  }
  if (a.held === 'fina') finaBogen(a, e, dir, fehler, darfSchiessen, dt);
  if (a.held === 'fee') feeStrahl(a, e, dir, dt);
  // 🌊 Walross-Walze: schießt ganz schnell Schrot und schubst alle weg
  if (a.walze > 0) {
    a.walzeT -= dt;
    if (a.walzeT <= 0) {
      a.walzeT = 0.12; a.rueckstoss = 1;
      for (let i = 0; i < 4; i++) {
        const t = strahl(auge(a), streue(dir, 0.13 + fehler), 22, a.team);
        if (t.art === 'held') { schaden(t.held, 6, a); wegstossen(t.held, a.pos, 3.5, 2.5); }
        else if (t.art === 'schild') schildTreffer(t.held, 6, a);
        else if (t.art === 'turm') turmTreffer(t.zone, 6, a);
        if (i < 2) linie(a === ich ? waffenSpitze() : auge(a).add(new THREE.Vector3(0, -0.3, 0)), t.punkt, 0x9fe8ff, 0.08, a);
      }
      SFX.walter(lautVon(a.pos));
    }
  }
  // 🌟 Leuchtstrahl: langer Strahl, heilt Freunde und trifft Gegner
  if (a.lichtstrahl > 0) {
    a.lichtT -= dt;
    if (a.lichtT <= 0) {
      a.lichtT = 0.1;
      const o = auge(a), len = strahlWand(o, dir, 32);
      for (const h of spiel.helden) {
        if (!h.lebt || h === a) continue;
        const v = brust(h).sub(o), t = clamp(v.dot(dir), 0, len);
        if (v.clone().addScaledVector(dir, -t).length() > 1.6 + h.def.radius) continue;
        if (h.team === a.team) heilen(h, 14, a); else schaden(h, 7, a);
      }
    }
  }
  if (a.held === 'lumi') lumiHaende(a, e, dir, dt);
  if (a.held === 'wasso') wassoKugel(a, e, dir, fehler, a.schwarm <= 0, dt);
  if (e.feuer && a.feuerT <= 0 && darfSchiessen && a.held === 'wanda' && a.mondT <= 0) wandaHieb(a, dir);
  else if (e.feuer && a.feuerT <= 0 && darfSchiessen && a.held === 'bodo' && a.wut > 0) {
    // 🐻 Bärenwut-Prankenhieb
    a.feuerT = 0.5; a.schwingT = 0.25; SFX.schwert(lautVon(a.pos));
    const v = flachVor(a);
    for (const h of feinde(a)) {
      const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz);
      if (l < 5 && (dx * v.x + dz * v.z) / (l || 1) > 0.2 && Math.abs(h.pos.y - a.pos.y) < 3) { schaden(h, 45, a); wegstossen(h, a.pos, 15, 6); funke(brust(h), 0xffffff, 6); }
    }
    bogenEffekt(a);
  } else if (e.feuer && a.feuerT <= 0 && darfSchiessen && a.held === 'kai' && a.klingen > 0) {
    // Schwerthieb!
    a.feuerT = 0.45; a.schwingT = 0.25; SFX.schwert(lautVon(a.pos));
    const v = flachVor(a);
    for (const h of feinde(a)) {
      const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz);
      if (l < 3.8 && (dx * v.x + dz * v.z) / (l || 1) > 0.25 && Math.abs(h.pos.y - a.pos.y) < 2.2) { schaden(h, 70, a); funke(brust(h), 0xffffff, 6); }
    }
    bogenEffekt(a);
  } else if (e.feuer && a.feuerT <= 0 && a.ladeT <= 0 && darfSchiessen && a.held !== 'fina' && a.held !== 'wanda') {
    if (a.munition <= 0) { a.ladeT = d.nachladen; pers(a, 'laden'); }
    else {
      a.feuerT = feuerrate; a.munition--; a.unsichtbar = 0; a.rueckstoss = 1;
      const start = auge(a);
      if (a.held === 'kiki') { const dd = streue(dir, fehler); neuesProjektil(a, 'dorn', start.addScaledVector(dd, 0.5), dd.multiplyScalar(55), 6, 0.12); }
      else if (a.held === 'fritzi') { const dd = streue(dir, fehler); neuesProjektil(a, 'blase', start.addScaledVector(dd, 0.5), dd.multiplyScalar(32), 5, 0.2); }
      else if (a.held === 'rocky') { const dd = streue(dir, fehler); neuesProjektil(a, 'note', start.addScaledVector(dd, 0.5), dd.multiplyScalar(42), 0, 0.16); }
      else if (a.held === 'greta') { const dd = streue(dir, fehler); neuesProjektil(a, 'stein', start.addScaledVector(dd, 0.8), dd.multiplyScalar(34), 8, 0.28); }
      else if (a.held === 'zara') { const dd = streue(dir, fehler + 0.01); neuesProjektil(a, 'magie', start.addScaledVector(dd, 0.5), dd.multiplyScalar(70), 0, 0.1); }
      else if (a.held === 'pia') { const dd = streue(dir, fehler); neuesProjektil(a, 'schneeball', start.addScaledVector(dd, 0.5), dd.multiplyScalar(45), 7, 0.15); }
      else if (a.held === 'bella') { const dd = streue(dir, fehler); neuesProjektil(a, 'stachel', start.addScaledVector(dd, 0.7), dd.multiplyScalar(36), 0, 0.18); }
      else if (a.held === 'willi') { const dd = streue(dir, fehler); neuesProjektil(a, 'dose', start.addScaledVector(dd, 0.6), dd.multiplyScalar(22).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT * 0.85, 0.2); }
      else if (a.held === 'koko') { const dd = streue(dir, fehler * 0.6); neuesProjektil(a, 'eukapfeil', start.addScaledVector(dd, 0.5), dd.multiplyScalar(80), 0, 0.08); }
      else if (a.held === 'mimi') {   // 🐾 drei Pfoten-Kugeln: heilen Freunde, treffen Gegner
        for (const w of [-0.05, 0, 0.05]) { const dd = streue(richtung(a.yaw + w, a.pitch), fehler); const pr = neuesProjektil(a, 'pfote', start.clone().addScaledVector(dd, 0.6), dd.multiplyScalar(42), 0, 0.12); pr.getroffen = new Set(); }
      }
      else if (a.held === 'bodo') bodoStrom(a, dir);
      else if (a.held === 'dorian') dorianSchuss(a, dir, fehler, start);
      else if (a.held === 'sira') {   // 🌀 Spiralgewehr: wird beim Dauerfeuer genauer, Zielspur zielt automatisch
        const spur = siraRichtung(a, dir);
        a.genau = Math.min(1, a.genau + 0.1);
        hitscan(a, streue(spur || dir, 0.04 * (1 - a.genau) + 0.004 + fehler * (spur ? 0.2 : 1)), d.schaden, d.reichweite, d.kopfMal);
      }
      else if (a.held === 'eiko') {   // 🍃 Heil-Blatt fliegt von selbst zum Freund
        const dd = streue(dir, 0.04), pr = neuesProjektil(a, 'blatt', start.addScaledVector(dd, 0.5), dd.multiplyScalar(30), 0, 0.15);
        pr.ziel = a.istSpieler ? zielFreund(a, dir, 40) || naechsterFreund(a, dir) : a.bot.feeZiel || a.bot.patient;
      }
      else if (a.held === 'spinella' && e.rmb) {   // 🕷️ aufgeladener Scharfschuss
        hitscan(a, streue(dir, fehler * 0.4), 35 + 85 * a.ladung, 150, 2.5); a.ladung = 0; a.feuerT = 0.9; a.munition = Math.max(0, a.munition - 2);
      }
      else if (a.held === 'lola' && e.rmb) { hitscan(a, streue(dir, fehler * 0.5), 50, 120, 2); a.feuerT = 0.6; }
      else if (a.held === 'schildi' && a.panzer > 0) { hitscan(a, streue(dir, 0.04 + fehler), 8, 45, 1.25); a.feuerT = 0.06; a.munition++; }
      else if (a.held === 'hasi' && !a.mech) { hitscan(a, streue(dir, 0.01 + fehler), 16, 40, 2); a.feuerT = 0.16; }
      else if (a.held === 'kai') {
        for (const w of [-0.06, 0, 0.06]) { const dd = streue(richtung(a.yaw + w, a.pitch), fehler); neuesProjektil(a, 'stern', auge(a).addScaledVector(dd, 0.5), dd.multiplyScalar(60), 0, 0.1); }
      } else {
        for (let i = 0; i < (d.kugeln || 1); i++) hitscan(a, streue(dir, (d.streuung || 0) + fehler * (a.held === 'nox' ? 0.5 : 1)), d.schaden * (a.eulenblick > 0 ? 1.5 : 1) * (a.held === 'nora' ? 1 + a.energie / 80 : 1), d.reichweite, d.kopfMal);
      }
      if (a.held === 'hasi') a.munition = d.munition;
      (a.held === 'spinella' && !e.rmb ? SFX.spinellaL : SFX[a.held])(lautVon(a.pos));
    }
  }
  // --- Rechte Maustaste ---
  if (a.held === 'bea' && e.rmb && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd; neuesProjektil(a, 'blitzkugel', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(38), 0, 0.3); SFX.faehig(lautVon(a.pos));
  }
  if (a.held === 'kiki') heilStrahl(a, e.rmb, dir, dt); else if (!['lumi', 'fee', 'okti', 'wasso'].includes(a.held)) a.heilZiel = null;
  if (a.held === 'wanda' && e.rmb && a.cd.rmb <= 0) { a.cd.rmb = d.rmb.cd; a.block = 1.2; SFX.faehig(lautVon(a.pos)); }
  if (a.held === 'wasso' && e.rmb && a.cd.rmb <= 0) {   // 💧 Heilstrom auf einen Freund
    const z = a.istSpieler ? zielFreund(a, dir, 30) : a.bot.patient;
    if (z && z.lebt && z !== a && z.pos.distanceTo(a.pos) < 32) { a.cd.rmb = d.rmb.cd; z.strom = 4; z.stromVon = a; a.heilZiel = z; funke(brust(z), 0x7ad4ff, 8); SFX.wasso(lautVon(z.pos)); }
  }
  if (a.held === 'ringo' && e.rmb && a.cd.rmb <= 0 && a.munition > 0 && a.ladeT <= 0 && a.faecher <= 0 && a.sonne <= 0) {   // 💥 Fächerfeuer: alle Kugeln ganz schnell
    a.cd.rmb = d.rmb.cd; a.faecher = a.munition; a.faecherT = 0;
  }
  if (a.held === 'sira' && e.rmb && a.cd.rmb <= 0) {   // 🎯 Zielspur-Pfeil
    a.cd.rmb = d.rmb.cd; const dd = streue(dir, fehler * 0.5);
    neuesProjektil(a, 'zielpfeil', auge(a).addScaledVector(dd, 0.6), dd.multiplyScalar(80), 0, 0.1); SFX.anker(lautVon(a.pos));
  }
  if (a.held === 'dorian' && rmbKante && a.cd.rmb <= 0 && a.ladungen >= 1 && a.aufgeladen <= 0) {   // ⚡ Aufladen
    a.ladungen--; a.aufgeladen = 1; a.cd.rmb = d.rmb.cd; funke(brust(a), 0xff2a4a, 10); SFX.dorian(lautVon(a.pos));
  }
  if (a.held === 'zora' && e.rmb && a.cd.rmb <= 0 && a.speerWirbel <= 0 && a.erdstoss <= 0) {   // 🔱 Energiespeer
    a.cd.rmb = d.rmb.cd; const dd = streue(dir, fehler * 0.5);
    neuesProjektil(a, 'speer', auge(a).addScaledVector(dd, 0.8), dd.multiplyScalar(50), 4, 0.2); SFX.speer(lautVon(a.pos));
  }
  if (a.held === 'mimi' && rmbKante && a.cd.rmb <= 0) {   // 🪢 Rettungsleine an/aus
    if (a.leine) { leineLos(a); a.cd.rmb = 3; }
    else {
      const z = a.istSpieler ? zielFreund(a, dir, 25) : a.bot.patient;
      if (z && z.lebt && z !== a && z.pos.distanceTo(a.pos) < 26) { a.leine = z; a.leineT = 6; a.cd.rmb = d.rmb.cd; SFX.lasso(lautVon(a.pos)); funke(brust(z), 0xffb13b, 8); pers(z, 'meldung', '🪢 ' + a.name + ' nimmt dich mit!', '#ffb13b'); }
      else if (a.istSpieler) pers(a, 'meldung', '🪢 Schau auf einen Freund!', '#ffb13b');
    }
  }
  // ---------- Rechte Maustaste der neuen Helden ----------
  if (a.held === 'bodo' && e.rmb && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd;
    for (const z of spiel.zonen) if (z.art === 'kuppel' && z.q === a) z.t = z.life;
    neueZone('kuppel', a.pos.clone().setY(bodenUnterPunkt(a.pos)), a); SFX.bodo(lautVon(a.pos));
  }
  if (a.held === 'nora' && e.rmb && a.cd.rmb <= 0) { a.cd.rmb = d.rmb.cd; a.extra = Math.max(a.extra, 200); a.extraT = Math.max(a.extraT, 2.5); a.blaseVon = a; blaseEffekt(a); SFX.faehig(lautVon(a.pos)); }
  if (a.held === 'graf' && e.rmb && a.cd.rmb <= 0 && a.flatterform <= 0) {
    a.cd.rmb = d.rmb.cd; const v = flachVor(a); let opfer = null, best = 3.8;
    for (const h of feinde(a)) { const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz); if (l < best && (dx * v.x + dz * v.z) / (l || 1) > 0.3 && Math.abs(h.pos.y - a.pos.y) < 2) { best = l; opfer = h; } }
    if (opfer) { schaden(opfer, 45, a); heilen(a, 45, null); funke(brust(opfer), 0xd81a3a, 10); }
    bogenEffekt(a); SFX.graf(lautVon(a.pos) * 0.6);
  }
  if (a.held === 'fina' && e.rmb && a.cd.rmb <= 0) { a.cd.rmb = d.rmb.cd; neuesProjektil(a, 'spaeh', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(50), 8, 0.1); SFX.fina(lautVon(a.pos)); }
  if (a.held === 'okti') oktiHacken(a, e, dir, dt);
  if (a.held === 'gepa' && e.rmb && a.cd.rmb <= 0 && darfSchiessen) {   // ❌ X-Schuss
    a.cd.rmb = d.rmb.cd; a.rueckstoss = 1;
    for (const [sx, sy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) for (const k of [1, 2]) {
      const dd = streue(richtung(a.yaw + sx * k * 0.028, a.pitch + sy * k * 0.028), fehler);
      const pr = neuesProjektil(a, 'xkugel', auge(a).addScaledVector(dd, 0.5), dd.multiplyScalar(85), 0, 0.09); pr.dmg = 20;
    }
    SFX.gepa(lautVon(a.pos)); SFX.gepa(lautVon(a.pos) * 0.7);
  }
  if (a.held === 'eiko' && e.rmb && a.cd.rmb <= 0 && a.ladeT <= 0) {   // 🌰 Wurfnuss
    a.cd.rmb = d.rmb.cd; a.rueckstoss = 0.6; a.feuerT = Math.max(a.feuerT, 0.3);
    const dd = streue(dir, fehler * 0.6), pr = neuesProjektil(a, 'nuss', auge(a).addScaledVector(dd, 0.5), dd.multiplyScalar(70), 3, 0.09);
    pr.dmg = 45; pr.kopfMal = 3; SFX.eiko(lautVon(a.pos));
  }
  if (a.held === 'odo' && e.rmb && a.cd.rmb <= 0) {   // 🌿 Algenfessel
    a.cd.rmb = d.rmb.cd;
    const t = strahl(auge(a), dir, 22, a.team);
    if (t.art === 'held') { schaden(t.held, 30, a, t.kopf); t.held.gefesselt = 2.5; pers(t.held, 'meldung', '🌿 Gefesselt – kein Sprinten!', '#5ac87a'); }
    else if (t.art === 'schild') schildTreffer(t.held, 30, a); else if (t.art === 'turm') turmTreffer(t.zone, 30, a); else if (t.art === 'kuppel') kuppelTreffer(t.zone, 30, a);
    linie(a === ich ? waffenSpitze() : brust(a), t.punkt, 0x3a9a4a, 0.3, a); SFX.wasser(lautVon(a.pos));
  }
  if (a.held === 'willi' && rmbKante && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd;
    if (a.kmine && !a.kmine.weg && a.kmine.t < a.kmine.life) kmineZuenden(a);
    else neuesProjektil(a, 'kmine', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(18).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT, 0.2);
  }
  if (a.held === 'fritzi' && e.rmb && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd;
    const t = strahl(auge(a), dir, 11, a.team);
    linie(auge(a).add(new THREE.Vector3(0, -0.2, 0)), t.punkt, 0xff7aa0, 0.25);
    if (t.art === 'held') { schaden(t.held, 35, a); const z = t.held; const v = new THREE.Vector3().subVectors(a.pos, z.pos).setY(0).normalize(); z.vel.x += v.x * 13; z.vel.z += v.z * 13; z.vel.y = 4; z.amBoden = false; }
    SFX.blub(lautVon(a.pos));
  }
  if (a.held === 'rolli' && e.rmb && a.cd.rmb <= 0) {
    let ziel = a.istSpieler ? zielFreund(a, dir, 25) : a.bot.blaseZiel;
    if (!ziel || !ziel.lebt) ziel = a;
    a.cd.rmb = d.rmb.cd; ziel.extra = Math.max(ziel.extra, 200); ziel.extraT = Math.max(ziel.extraT, 3);
    blaseEffekt(ziel); SFX.faehig(lautVon(a.pos));
  }
  if (a.held === 'walter' && e.rmb && a.cd.rmb <= 0 && a.walze <= 0) {
    // ⚓ Ankerhaken: zieht den Gegner direkt vor Walters Nase
    a.cd.rmb = d.rmb.cd;
    const t = strahl(auge(a), dir, 20, a.team);
    const von = a === ich ? waffenSpitze() : auge(a).add(new THREE.Vector3(0, -0.3, 0));
    linie(von, t.punkt, 0x9aa0a8, 0.35, a); linie(von.clone().add(new THREE.Vector3(0, 0.06, 0)), t.punkt, 0x5a5f68, 0.35, a);
    funke(t.punkt, 0xcfd6e0, 6);
    if (t.art === 'held') {
      const z = t.held, v = flachVor(a);
      let nx = a.pos.x + v.x * 2.2, nz = a.pos.z + v.z * 2.2;
      if (!frei(nx, nz, a.pos.y, z.def.radius)) { nx = a.pos.x; nz = a.pos.z; }
      z.pos.set(nx, Math.max(a.pos.y, z.pos.y - 1), nz); z.vel.set(0, 2, 0);
      z.betaeubt = Math.max(z.betaeubt, 0.4);
      schaden(z, 30, a); funke(brust(z), 0xffffff, 10);
    }
    SFX.anker(lautVon(a.pos));
  }
  if (a.held === 'kai' && e.rmb && a.cd.rmb <= 0) { a.cd.rmb = d.rmb.cd; a.block = 1.5; SFX.faehig(lautVon(a.pos)); }
  if (a.held === 'rocky' && e.rmb && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd; a.lied = a.lied === 'heil' ? 'tempo' : 'heil';
    pers(a, 'meldung', a.lied === 'heil' ? '💚 HEIL-LIED' : '⚡ TEMPO-LIED', a.lied === 'heil' ? '#7ed957' : '#ffd23f');
    SFX.rocky(lautVon(a.pos));
  }
  if (a.held === 'greta' && e.rmb && a.cd.rmb <= 0) { a.cd.rmb = d.rmb.cd; a.steinhaut = 3; ringEffekt(a.pos.clone().setY(a.pos.y + 1), 2, 0xc8763a); SFX.greta(lautVon(a.pos)); }
  if (a.held === 'zara' && e.rmb && a.cd.rmb <= 0) {
    a.cd.rmb = d.rmb.cd;
    const t = strahl(auge(a), dir, 25, a.team);
    const von = a === ich ? waffenSpitze() : auge(a).add(new THREE.Vector3(0, -0.2, 0));
    linie(von, t.punkt, 0x9fe8ff, 0.35, a); linie(von.clone().add(new THREE.Vector3(0, 0.05, 0)), t.punkt, 0xffffff, 0.2, a); funke(t.punkt, 0x9fe8ff, 8);
    if (t.art === 'held') { schaden(t.held, 30, a, t.kopf); t.held.verlangsamt = 2; } else if (t.art === 'turm') turmTreffer(t.zone, 30, a); else if (t.art === 'schild') schildTreffer(t.held, 30, a);
    SFX.eisstrahl(lautVon(a.pos));
  }
  if (a.held === 'pia' && e.rmb && a.cd.rmb <= 0) {
    let ziel = a.istSpieler ? zielFreund(a, dir, 25) : a.bot.patient;
    if (!ziel || !ziel.lebt || ziel.hp >= ziel.def.hp) ziel = a.hp < d.hp ? a : null;
    if (ziel) { a.cd.rmb = d.rmb.cd; heilen(ziel, ziel === a ? 45 : 70, a); fischEffekt(a, ziel); pers(ziel, 'heil'); SFX.blub(lautVon(a.pos)); }
  }
  if (a.held === 'toni' && e.rmb && a.cd.rmb <= 0) {
    let p = a.pos.clone().add(new THREE.Vector3(flachVor(a).x * 1.5, 0, flachVor(a).z * 1.5));
    if (a.istSpieler) { const t = strahl(auge(a), dir, 9, a.team); p = t.punkt.clone().addScaledVector(dir, -0.6); }
    p.y = bodenUnterPunkt(p);
    if (!frei(p.x, p.z, p.y, 0.45)) p = a.pos.clone();
    for (const z of spiel.zonen) if (z.art === 'turm' && z.q === a && !z.gross) z.t = z.life;
    a.cd.rmb = d.rmb.cd; neueZone('turm', p, a); SFX.faehig(lautVon(a.pos));
  }
  // --- Shift ---
  if (e.shift && a.cd.shift <= 0) {
    a.cd.shift = d.shift.cd; SFX.faehig(lautVon(a.pos));
    if (a.held === 'bea') {
      let mx = e.vx, mz = e.vz; if (Math.hypot(mx, mz) < 0.1) { const v = flachVor(a); mx = v.x; mz = v.z; }
      const l = Math.hypot(mx, mz); mx /= l; mz /= l;
      const start = a.pos.clone();
      for (let s = 0; s < 28; s++) { const nx = a.pos.x + mx * 0.25, nz = a.pos.z + mz * 0.25; if (!frei(nx, nz, a.pos.y, a.def.radius)) break; a.pos.x = nx; a.pos.z = nz; }
      linie(start.setY(start.y + 1), a.pos.clone().setY(a.pos.y + 1), 0xffe066, 0.25);
    } else if (a.held === 'bruno') { a.ansturm = 1.0; if (a.schild) a.schild.aktiv = false; }
    else if (a.held === 'kiki') { a.vel.y = 12.5; a.gleiten = 2.2; a.amBoden = false; funke(a.pos.clone(), 0x7ed957, 10); }
    else if (a.held === 'nox') { a.unsichtbar = 3.5; }
    else if (a.held === 'rolli') { a.rollen = 3; a.rollGetroffen = new Set(); }
    else if (a.held === 'fritzi') { const v = flachVor(a); a.vel.y = 13; a.vel.x += v.x * 9; a.vel.z += v.z * 9; a.amBoden = false; a.landung = { r: 3, max: 35, min: 15, farbe: 0x6cc24a, stun: 0 }; }
    else if (a.held === 'greta') { const v = flachVor(a); a.vel.y = 13; a.vel.x += v.x * 11; a.vel.z += v.z * 11; a.amBoden = false; a.landung = { r: 4.5, max: 45, min: 20, farbe: 0xc8763a, stun: 0.8 }; }
    else if (a.held === 'zara') {
      let mx = e.vx, mz = e.vz; if (Math.hypot(mx, mz) < 0.1) { const v = flachVor(a); mx = v.x; mz = v.z; }
      const l = Math.hypot(mx, mz); mx /= l; mz /= l;
      funke(brust(a), 0xff6ad5, 14); effektKugel(brust(a), 1, 0xff6ad5, 0.3);
      for (let s = 0; s < 40; s++) { const nx = a.pos.x + mx * 0.25, nz = a.pos.z + mz * 0.25; if (!frei(nx, nz, a.pos.y, a.def.radius)) break; a.pos.x = nx; a.pos.z = nz; }
      funke(brust(a), 0xff6ad5, 14); effektKugel(brust(a), 1, 0xff6ad5, 0.3);
    }
    else if (a.held === 'pia') { a.rutschen = 2; funke(a.pos.clone(), 0xffffff, 10); }
    else if (a.held === 'walter') { a.schnaufen = 2; ringEffekt(a.pos.clone().setY(a.pos.y + 1.2), 2.5, 0xffffff); funke(kopfMitte(a), 0xffffff, 12); SFX.schnauf(lautVon(a.pos)); }
    else if (a.held === 'lumi') { a.blubbern = 0.8; a.unsichtbar = 0.8; a.nesselZiel = null; funke(brust(a), 0xff8de0, 16); effektKugel(brust(a), 1.2, 0xff8de0, 0.3); }
    else if (a.held === 'toni') { a.vel.y = 15; a.gleiten = 2.5; a.amBoden = false; funke(a.pos.clone(), 0xff7a1a, 16); SFX.rakete(lautVon(a.pos)); }
    else if (a.held === 'rocky') { a.verstaerker = 3; ringEffekt(a.pos.clone().setY(a.pos.y + 0.2), 10, a.lied === 'heil' ? 0x7ed957 : 0xffd23f); }
    else if (a.held === 'wanda') { const v = flachVor(a); a.vel.y = 11; a.vel.x += v.x * 14; a.vel.z += v.z * 14; a.amBoden = false; a.landung = { r: 3.5, max: 45, min: 20, farbe: 0xb8c0cc, stun: 0 }; SFX.wanda(lautVon(a.pos)); }
    else if (a.held === 'wasso') { a.welle = 2.5; const v = flachVor(a); a.vel.x += v.x * 8; a.vel.z += v.z * 8; ringEffekt(a.pos.clone().setY(a.pos.y + 0.1), 2, 0x7ad4ff); SFX.wasser(lautVon(a.pos)); }
    else if (a.held === 'spinella') {   // 🕸️ Spinnfaden
      const t = strahl(auge(a), dir, 26, a.team);
      if (t.art) { a.hakenP = t.punkt.clone().addScaledVector(dir, -0.6); a.hakenT = 1.2; SFX.spinellaL(lautVon(a.pos)); }
      else { a.cd.shift = 0.4; if (a.istSpieler) pers(a, 'meldung', '🕸️ Zu weit weg – ziel auf eine Wand!', '#c9a6ff'); }
    }
    else if (a.held === 'schildi') {   // ⚙️ Panzermodus an/aus
      if (a.panzer > 0) { a.panzer = 0; a.cd.shift = 3; } else { a.panzer = 6; a.ladeT = 0; a.munition = d.munition; SFX.schildi(1); }
    }
    else if (a.held === 'hasi') { if (a.mech) { a.boostT = 1.6; SFX.rakete(lautVon(a.pos)); } else { a.vel.y = 11; a.amBoden = false; a.cd.shift = 2; } }
    else if (a.held === 'lola') {   // 💦 Spuckflinte: alle vorne wegschubsen, Lola fliegt nach hinten
      for (const h of feinde(a)) { const v = brust(h).sub(auge(a)), l = v.length(); if (l < 8 && v.dot(dir) / l > 0.5 && sicht(auge(a), brust(h))) { schaden(h, 40, a); wegstossen(h, a.pos, 13, 5); funke(brust(h), 0xdff0ff, 6); } }
      a.vel.x = -dir.x * 14; a.vel.z = -dir.z * 14; a.vel.y = 7; a.amBoden = false;
      ringEffekt(auge(a).addScaledVector(dir, 1.5), 2, 0xdff0ff); SFX.spuck(lautVon(a.pos));
    }
    else if (a.held === 'gepa') {   // 💨 zur Seite huschen
      let mx = e.vx, mz = e.vz; if (Math.hypot(mx, mz) < 0.1) { const v = flachVor(a); mx = -v.z; mz = v.x; }
      const l = Math.hypot(mx, mz); a.sprintDir = new THREE.Vector3(mx / l, 0, mz / l); a.sprintT = 0.18; a.sanft = true; a.sprintGetroffen = new Set();
      funke(brust(a), 0xf2b83a, 8);
    }
    else if (a.held === 'eiko') {   // 🌳 zu einem Freund hüpfen (auch durch Wände!)
      let ziel = a.istSpieler ? zielFreundWand(a, dir, 35) : a.bot.feeZiel || a.bot.patient;
      if (ziel && ziel.lebt && ziel !== a && ziel.pos.distanceTo(a.pos) < 40) {
        funke(brust(a), 0xff9a3a, 14); const v = flachVor(ziel);
        a.pos.set(ziel.pos.x - v.x * 1.2, ziel.pos.y, ziel.pos.z - v.z * 1.2); if (!frei(a.pos.x, a.pos.z, a.pos.y, d.radius)) a.pos.copy(ziel.pos);
        a.vel.set(0, 0, 0); a.unsterblich = Math.max(a.unsterblich, 0.4); funke(brust(a), 0xff9a3a, 14); SFX.eiko(lautVon(a.pos));
      } else { a.cd.shift = 0; if (a.istSpieler) pers(a, 'meldung', '🌳 Schau auf einen Freund!', '#ff9a3a'); }
    }
    else if (a.held === 'odo') {   // 🌊 Wellenrutsche – nochmal Shift = zurück zum Start
      if (a.otterStart) {
        funke(brust(a), 0x46b4ff, 14); a.pos.copy(a.otterStart); a.vel.set(0, 0, 0); heilen(a, 50, a); funke(brust(a), 0x46b4ff, 14);
        a.otterStart = null; a.otterT = 0; SFX.wasser(lautVon(a.pos));
      } else {
        a.otterStart = a.pos.clone(); a.otterT = 3; a.cd.shift = 0.35;
        const v = flachVor(a); a.sprintDir = new THREE.Vector3(v.x, 0, v.z); a.sprintT = 0.24; a.sanft = true; a.sprintGetroffen = new Set();
        SFX.wasser(lautVon(a.pos));
      }
    }
    else if (a.held === 'bodo') { const v = flachVor(a); a.vel.y = 13; a.vel.x += v.x * 13; a.vel.z += v.z * 13; a.amBoden = false; a.landung = { r: 4, max: 50, min: 20, farbe: 0x46e6ff, stun: 0 }; if (a.wut > 0) a.cd.shift = 2; }
    else if (a.held === 'nora') {
      let ziel = a.istSpieler ? zielFreund(a, dir, 25) : a.bot.blaseZiel;
      if (!ziel || !ziel.lebt) ziel = a;
      ziel.extra = Math.max(ziel.extra, 200); ziel.extraT = Math.max(ziel.extraT, 2.5); ziel.blaseVon = a; blaseEffekt(ziel);
    }
    else if (a.held === 'ringo') {   // 🤸 Hechtrolle + sofort nachgeladen
      let mx = e.vx, mz = e.vz; if (Math.hypot(mx, mz) < 0.1) { const v = flachVor(a); mx = v.x; mz = v.z; }
      const l = Math.hypot(mx, mz); a.sprintDir = new THREE.Vector3(mx / l, 0, mz / l); a.sprintT = 0.15; a.sanft = true; a.sprintGetroffen = new Set();
      a.munition = d.munition; a.ladeT = 0; a.faecher = 0; funke(a.pos.clone().setY(a.pos.y + 0.3), 0xc8a070, 8);
    }
    else if (a.held === 'sira') {   // ⚓ Ankerdrohne
      neuesProjektil(a, 'anker', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(50), 0, 0.18); SFX.anker(lautVon(a.pos));
    }
    else if (a.held === 'dorian') {   // 🦇 Schattenschwung (aufgeladen: fliegen!)
      let mx = e.vx, mz = e.vz; if (Math.hypot(mx, mz) < 0.1) { const v = flachVor(a); mx = v.x; mz = v.z; }
      const l = Math.hypot(mx, mz); a.sprintDir = new THREE.Vector3(mx / l, 0, mz / l); a.sprintT = 0.22; a.sanft = true; a.sprintGetroffen = new Set();
      a.schattenT = 1.5; a.regenT = 3;
      if (a.aufgeladen > 0) { a.aufgeladen = 0; a.freiflug = 4; a.vel.y = 6; pers(a, 'meldung', '🦇 Du fliegst! Leertaste = hoch', '#ff2a4a'); }
      funke(brust(a), 0x3a1a3a, 14); SFX.graf(lautVon(a.pos) * 0.5);
    }
    else if (a.held === 'zora') {   // 🛡️ Bollwerk
      a.bollwerk = 4; a.extra = Math.max(a.extra, 125); a.extraT = Math.max(a.extraT, 4); a.betaeubt = 0;
      ringEffekt(a.pos.clone().setY(a.pos.y + 1), 2.5, 0x9ff4ff); SFX.faehig(lautVon(a.pos));
    }
    else if (a.held === 'mimi') {   // 🚀 Düsenschub in Blickrichtung
      a.sprintDir = dir.clone(); a.sprintT = 0.2; a.sanft = true; a.sprintGetroffen = new Set();
      funke(brust(a), 0xffb13b, 12); SFX.duese(lautVon(a.pos));
    }
    else if (a.held === 'bella') { a.vel.y = 17; a.amBoden = false; funke(a.pos.clone(), 0xffc61a, 12); SFX.summ(lautVon(a.pos)); }
    else if (a.held === 'willi') neuesProjektil(a, 'stink', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(17).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT, 0.22);
    else if (a.held === 'graf') { a.flatterform = 3; a.zoom = false; funke(brust(a), 0x3a1a4a, 18); SFX.graf(lautVon(a.pos) * 0.5); }
    else if (a.held === 'fina') { const v = flachVor(a); a.vel.y = 8; a.vel.x += v.x * 13; a.vel.z += v.z * 13; a.amBoden = false; funke(a.pos.clone(), 0xff8a2a, 8); }
    else if (a.held === 'okti') { a.unsichtbar = 6; funke(brust(a), 0x9a5cff, 14); }
    else if (a.held === 'koko') { neuesProjektil(a, 'schlaf', auge(a).addScaledVector(dir, 0.5), dir.clone().multiplyScalar(60), 0, 0.09); SFX.koko(lautVon(a.pos)); }
    else if (a.held === 'fee') {
      const ziel = a.istSpieler ? zielFreund(a, dir, 30) : a.bot.feeZiel;
      if (ziel && ziel.lebt && ziel !== a) {
        const zz = brust(ziel).sub(brust(a)), l = zz.length();
        a.sprintDir = zz.normalize(); a.sprintT = clamp((l - 1.5) / 45, 0.05, 0.7); a.sanft = true; a.sprintGetroffen = new Set();
        funke(brust(a), 0xff9ad8, 12);
      } else { a.cd.shift = 0; if (a.istSpieler) pers(a, 'meldung', '🦋 Schau auf einen Freund!', '#ff9ad8'); }
    }
    else if (a.held === 'kai') {
      const dd = dir.clone(); if (a.amBoden && dd.y < 0) dd.y = 0; dd.normalize();
      a.sprintT = 0.2; a.sprintDir = dd; a.sprintGetroffen = new Set();
      linie(brust(a), brust(a).addScaledVector(dd, 9), TEAMFARBE[a.team], 0.3);
    }
  }
  // --- E ---
  if (e.e && a.cd.e <= 0) {
    a.cd.e = d.e.cd; SFX.faehig(lautVon(a.pos));
    const wurf = (art, r) => neuesProjektil(a, art, auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(16).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT, r);
    if (a.held === 'bea') wurf('haft', 0.2);
    else if (a.held === 'bruno') {
      for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 10) { h.extra = h === a ? 150 : 100; h.extraT = 5; funke(brust(h), 0xffd23f, 6); }
      SFX.brunoE(lautVon(a.pos));
    } else if (a.held === 'kiki') {
      if (a.istSpieler) wurf('blume', 0.18);
      else { const z = a.bot.patient && a.bot.patient.lebt ? a.bot.patient.pos : a.pos; neueZone('heil', z.clone().setY(bodenUnterPunkt(z)), a); }
    } else if (a.held === 'nox') {
      const t = strahl(auge(a), dir, 10, a.team), p = t.punkt.clone(); p.y = bodenUnterPunkt(p);
      for (const z of spiel.zonen) if (z.art === 'falle' && z.q === a) z.t = z.life;
      neueZone('falle', p, a);
    } else if (a.held === 'rolli') {
      const v = flachVor(a); ringEffekt(a.pos.clone().setY(a.pos.y + 0.5), 7, 0x46e6ff);
      for (const h of feinde(a)) { const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz); if (l < 7 && (dx * v.x + dz * v.z) / (l || 1) > 0.3) { schaden(h, 40, a); wegstossen(h, a.pos, 14, 5); } }
    } else if (a.held === 'fritzi') {
      if (a.istSpieler) wurf('schleim', 0.25);
      else if (a.bot.ziel) neueZone('schleim', a.bot.ziel.pos.clone().setY(bodenUnterPunkt(a.bot.ziel.pos)), a);
    } else if (a.held === 'rocky') {
      ringEffekt(a.pos.clone().setY(a.pos.y + 0.5), 5.5, 0xb84aff);
      for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 5.5) { schaden(h, 30, a); wegstossen(h, a.pos, 14, 6); }
    } else if (a.held === 'kai') {
      if (a.istSpieler) wurf('rauch', 0.2); else neueZone('rauch', a.pos.clone().setY(bodenUnterPunkt(a.pos)), a);
    } else if (a.held === 'greta') {
      erdspiesse(a);
    } else if (a.held === 'zara') {
      neuesProjektil(a, 'feuerball', auge(a).addScaledVector(dir, 0.8), dir.clone().multiplyScalar(30), 0, 0.35);
    } else if (a.held === 'pia') {
      let ziel = a.istSpieler ? (zielFreund(a, dir, 20) || a) : (a.bot.eisZiel || a);
      ziel.eisblock = 2.5; ziel.eisQuelle = a; ziel.vel.set(0, Math.min(0, ziel.vel.y), 0); eisEffekt(ziel);
      SFX.eisblock(lautVon(a.pos));
    } else if (a.held === 'walter') {
      const v = flachVor(a); a.vel.y = 10; a.vel.x += v.x * 9; a.vel.z += v.z * 9; a.amBoden = false;
      a.landung = { r: 4, max: 55, min: 20, farbe: 0x7fd0ff, stun: 0.5 };
    } else if (a.held === 'lumi') {
      const v = dir.clone(); v.y = 0; v.normalize();
      neuesProjektil(a, 'qualle', auge(a).addScaledVector(v, 0.8).add(new THREE.Vector3(0, -0.4, 0)), v.multiplyScalar(9), 0, 0.35);
      SFX.qualle(lautVon(a.pos));
    } else if (a.held === 'wanda') { a.mondT = 0.5; funke(brust(a), 0xdfe8ff, 10); }
    else if (a.held === 'wasso') {   // 🌊 Schutzwelle
      const v = flachVor(a), pr = neuesProjektil(a, 'schutzwelle', a.pos.clone().add(new THREE.Vector3(v.x * 0.8, 1, v.z * 0.8)), new THREE.Vector3(v.x * 22, 0, v.z * 22), 0, 2);
      Object.assign(pr, { dauer: 0.55, breite: 2.2, getroffen: new Set() }); SFX.wasser(lautVon(a.pos));
    }
    else if (a.held === 'ringo') { const pr = neuesProjektil(a, 'lasso', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(36), 0, 0.25); pr.start = a.pos.clone(); SFX.lasso(lautVon(a.pos)); }
    else if (a.held === 'sira') { neuesProjektil(a, 'beben', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(24).add(new THREE.Vector3(0, 3, 0)), SCHWERKRAFT * 0.8, 0.2); SFX.faehig(lautVon(a.pos)); }
    else if (a.held === 'dorian') {   // 💗 Lebensdrohnen
      let z = a.istSpieler ? zielFreund(a, dir, 30) : a.bot.patient;
      if (!z || !z.lebt || z.pos.distanceTo(a.pos) > 32) z = a;
      heilen(z, 85, a); pers(z, 'heil');
      for (let i = 0; i < 3; i++) linie(brust(a).add(new THREE.Vector3(rnd(-0.4, 0.4), rnd(0, 0.5), rnd(-0.4, 0.4))), brust(z), 0xff3a5a, 0.25);
      funke(brust(z), 0xff3a5a, 10);
      if (a.aufgeladen > 0) { a.aufgeladen = 0; heilen(a, 85, a); funke(brust(a), 0xff3a5a, 10); }
      SFX.dorian(lautVon(a.pos));
    }
    else if (a.held === 'zora') { a.speerWirbel = 1.75; a.wirbelGetroffen = new Set(); SFX.speer(lautVon(a.pos)); }
    else if (a.held === 'mimi') { const pr = neuesProjektil(a, 'keks', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(17).add(new THREE.Vector3(0, 4, 0)), SCHWERKRAFT, 0.22); pr.huepfer = 0; SFX.miau(lautVon(a.pos)); }
    else if (a.held === 'spinella') wurf('giftnetz', 0.2);
    else if (a.held === 'schildi') { const pr = wurf('huepf', 0.22); pr.vel.multiplyScalar(1.3); }
    else if (a.held === 'hasi') { if (a.mech) { a.moehren = 12; a.moehrenT = 0; } else a.cd.e = 0; }
    else if (a.held === 'lola') { const pr = wurf('dynamit', 0.2); pr.vel.multiplyScalar(1.2); }
    else if (a.held === 'gepa') {   // 🛴 Turbo-Roller: einmal = draufstellen, nochmal = werfen
      if (a.roller > 0) rollerWerfen(a); else { a.roller = 5; a.cd.e = 0.4; SFX.faehig(lautVon(a.pos)); }
    }
    else if (a.held === 'eiko') { const pr = neuesProjektil(a, 'gloeckchen', auge(a).addScaledVector(dir, 0.6), dir.clone().multiplyScalar(28).add(new THREE.Vector3(0, 2, 0)), SCHWERKRAFT * 0.6, 0.16); SFX.glocke(lautVon(a.pos)); }
    else if (a.held === 'odo') wurf('badkugel', 0.25);
    else if (a.held === 'bodo') {   // 📢 Brummbär-Brüller
      ringEffekt(a.pos.clone().setY(a.pos.y + 0.5), 8, 0xa0683a); SFX.brumm(lautVon(a.pos)); pers(a, 'wackeln', 0.25);
      for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 8) { schaden(h, 20, a); wegstossen(h, a.pos, 13, 5); h.verlangsamt = 2; }
    } else if (a.held === 'nora') wurf('energie', 0.25);
    else if (a.held === 'bella') {   // 💨 Windstoß
      const v = flachVor(a); ringEffekt(brust(a), 6, 0xfff2b0);
      for (const h of feinde(a)) { const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz); if (l < 7 && (dx * v.x + dz * v.z) / (l || 1) > 0.3) { schaden(h, 25, a); wegstossen(h, a.pos, 16, 6); } }
      SFX.summ(lautVon(a.pos));
    } else if (a.held === 'willi') {
      const t = strahl(auge(a), dir, 10, a.team), p = t.punkt.clone(); p.y = bodenUnterPunkt(p);
      for (const z of spiel.zonen) if (z.art === 'falle' && z.q === a) z.t = z.life;
      neueZone('falle', p, a);
    } else if (a.held === 'graf') {   // 🌑 Schattensprung
      const t = strahl(auge(a), dir, 25, a.team), p = t.punkt.clone().addScaledVector(dir, -1); p.y = bodenUnterPunkt(p);
      if (frei(p.x, p.z, p.y, a.def.radius)) {
        funke(brust(a), 0x3a1a4a, 16); effektKugel(brust(a), 1.2, 0x3a1a4a, 0.4);
        a.pos.copy(p); a.vel.set(0, 0, 0);
        funke(brust(a), 0x3a1a4a, 16); effektKugel(brust(a), 1.2, 0x3a1a4a, 0.4);
      } else a.cd.e = 0.5;
    } else if (a.held === 'fina') {   // 🏹 Fächerschuss
      for (let i = -2; i <= 2; i++) { const dd = richtung(a.yaw + i * 0.07, a.pitch); const pr = neuesProjektil(a, 'pfeil', auge(a).addScaledVector(dd, 0.5), dd.multiplyScalar(70), 5, 0.08); pr.dmg = 55; }
      SFX.fina(lautVon(a.pos));
    } else if (a.held === 'okti') {   // 📍 Rückkehr-Klecks
      if (a.marke && !a.marke.weg && a.marke.t < a.marke.life) {
        funke(brust(a), 0x9a5cff, 14); a.pos.copy(a.marke.pos); a.vel.set(0, 0, 0); funke(brust(a), 0x9a5cff, 14);
        a.marke.t = a.marke.life; a.marke = null; SFX.hack(lautVon(a.pos));
      } else { a.marke = neueZone('marke', a.pos.clone().setY(bodenUnterPunkt(a.pos)), a); a.cd.e = 1; }
    } else if (a.held === 'fee') {   // ✨ Wiederbelebung
      let tot = null, best = 7;
      for (const h of spiel.helden) if (!h.lebt && h.team === a.team && h !== a && h.pos.distanceTo(a.pos) < best) { best = h.pos.distanceTo(a.pos); tot = h; }
      if (tot) wiederbeleben(tot, a);
      else { a.cd.e = 0; if (a.istSpieler) pers(a, 'meldung', '✨ Kein besiegter Freund in der Nähe', '#ff9ad8'); }
    } else if (a.held === 'koko') wurf('euka', 0.22);
    else if (a.held === 'toni') {
      for (const z of spiel.zonen) if (z.art === 'mine' && z.q === a) z.t = z.life;
      if (a.istSpieler) wurf('mine', 0.2); else neueZone('mine', a.pos.clone().setY(bodenUnterPunkt(a.pos)), a);
    }
  }
  // --- ULTI ---
  if (e.q && a.ult >= d.ultKosten && a.held === 'koko') {
    a.powerZiel = a.istSpieler ? zielFreund(a, dir, 40) : a.bot.powerZiel;
    if (!a.powerZiel || !a.powerZiel.lebt || a.powerZiel.team !== a.team) { a.powerZiel = null; e.q = false; if (a.istSpieler) pers(a, 'meldung', '🎯 Ziele auf einen Freund!', '#7ed957'); }
  }
  if (e.q && a.ult >= d.ultKosten) {
    a.ult = 0;
    ultiMeldung(a);
    if (a.held === 'bea') { a.gewitter = 2.6; a.gewitterTick = 0.2; }
    else if (a.held === 'bruno') {
      const v = flachVor(a);
      ringEffekt(a.pos.clone().setY(0.1), 12, 0xffa040);
      SFX.bumm(1); pers(a, 'wackeln', 0.5);
      for (const h of feinde(a)) {
        const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz);
        if (l < 12 && (dx * v.x + dz * v.z) / (l || 1) > 0.2 && Math.abs(h.pos.y - a.pos.y) < 3) { schaden(h, 80, a); h.betaeubt = 2.2; h.vel.y = 5; }
      }
    } else if (a.held === 'kiki') {
      ringEffekt(a.pos.clone().setY(0.2), 25, 0x7ed957);
      for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 25) { heilen(h, h.def.hp, a); h.unsterblich = 3.5; funke(brust(h), 0xff77b7, 12); pers(h, 'heil'); }
    } else if (a.held === 'nox') { a.eulenblick = 7; }
    else if (a.held === 'rolli') { a.riese = 8; a.extra = Math.max(a.extra, 300); a.extraT = 8; }
    else if (a.held === 'fritzi') { const t = strahl(auge(a), dir, 45, a.team); const p = t.punkt.clone(); p.y = bodenUnterPunkt(p); a.froschregen = { pos: p, t: 3, tick: 0 }; ringEffekt(p.clone().setY(p.y + 0.1), 5.5, 0x6cc24a); }
    else if (a.held === 'rocky') {
      ringEffekt(a.pos.clone().setY(0.2), 15, 0xb84aff); ringEffekt(a.pos.clone().setY(1), 9, 0xffd23f);
      for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 15) { heilen(h, 150, a); h.extra = Math.max(h.extra, 150); h.extraT = 5; pers(h, 'heil'); }
      for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 9) { schaden(h, 30, a); h.betaeubt = 1.5; }
    } else if (a.held === 'kai') { a.klingen = 6; }
    else if (a.held === 'greta') {
      const p = a.pos.clone(); p.y = bodenUnterPunkt(p);
      neueZone('lava', p, a); ringEffekt(p.clone().setY(p.y + 0.2), 8, 0xff7a1a); SFX.bumm(1);
      pers(a, 'wackeln', 0.6);
      for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 4.5) { schaden(h, 40, a); wegstossen(h, a.pos, 12, 7); }
    } else if (a.held === 'zara') {
      const t = strahl(auge(a), dir, 60, a.team), p = t.punkt.clone(); p.y = bodenUnterPunkt(p);
      warnKreis(p, 6, 1.5);
      neuesProjektil(a, 'meteor', new THREE.Vector3(p.x, p.y + 30, p.z), new THREE.Vector3(0, -20, 0), 0, 1.3);
    } else if (a.held === 'pia') {
      a.schneesturm = 6; sturmEffekt(a);
    } else if (a.held === 'walter') {
      a.walze = 5; a.walzeT = 0; a.schnaufen = 0;
    } else if (a.held === 'lumi') {
      a.lichtstrahl = 7; a.lichtT = 0; SFX.leucht(lautVon(a.pos)); ringEffekt(a.pos.clone().setY(a.pos.y + 1), 4, 0xffe066);
    } else if (a.held === 'wanda') {   // 🌕 Rudelheulen: hochspringen, aufschlagen, stärker werden
      a.heulen = 7; a.jagd = 5; a.jagdT = 7; a.vel.y = 14; a.amBoden = false; SFX.heulen(1);
      a.landung = { r: 7, max: 120, min: 50, farbe: 0xdfe8ff, stun: 0.5 };
    } else if (a.held === 'wasso') {   // 🌊 Flutwelle rollt durch alles durch
      const v = flachVor(a), pr = neuesProjektil(a, 'flutwelle', a.pos.clone().add(new THREE.Vector3(v.x * 1.5, 1.3, v.z * 1.5)), new THREE.Vector3(v.x * 18, 0, v.z * 18), 0, 3.5);
      Object.assign(pr, { dauer: 1.7, breite: 3.8, durch: true, getroffen: new Set() }); SFX.wasser(1); SFX.zauber(1);
    } else if (a.held === 'ringo') {   // 🌅 Sonnenuntergang: zielen, Schaden sammeln, dann alle auf einmal treffen
      a.sonne = 6; a.sonneT = 0; a.sonneZiele = new Map(); a.faecher = 0; a.munition = d.munition; a.ladeT = 0;
    } else if (a.held === 'sira') {   // ✈️ Bombendrohne
      const v = flachVor(a), pr = neuesProjektil(a, 'bomber', a.pos.clone().add(new THREE.Vector3(v.x * 1.5, 6, v.z * 1.5)), new THREE.Vector3(v.x * 15, 0, v.z * 15), 0, 0.5);
      pr.bombeT = 0.4; SFX.duese(1);
      for (let i = 1; i <= 6; i++) { const p = a.pos.clone().add(new THREE.Vector3(v.x * (i * 7.5), 0, v.z * (i * 7.5))); p.y = bodenUnterPunkt(p.clone().setY(p.y + 4)); warnKreis(p, 3, 0.5 + i * 0.45); }
    } else if (a.held === 'dorian') {   // 🩸 Erlösung
      a.erloesung = 5; a.erlT = 0; SFX.zauber(1); SFX.graf(1);
      for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 14) { h.extra = Math.max(h.extra, 75); h.extraT = Math.max(h.extraT, 8); funke(brust(h), 0xff3a5a, 6); }
    } else if (a.held === 'zora') {   // 🌍 Erdstoß
      a.erdstoss = 4; a.erdT = 0; a.bollwerk = Math.max(a.bollwerk, 4.2); a.speerWirbel = 0; a.vel.y = 4; SFX.beben(1);
    } else if (a.held === 'mimi') {   // 😼 Katzennickerchen: runter stürzen, alle umwerfen, einen mitnehmen
      const t = strahl(auge(a), dir, 40, a.team), p = t.punkt.clone().addScaledVector(dir, -0.5); p.y = bodenUnterPunkt(p.clone().setY(p.y + 1));
      const v = p.clone().setY(p.y + 0.3).sub(a.pos), l = v.length();
      warnKreis(p, 5, 0.6);
      a.sprintDir = v.normalize(); a.sprintT = clamp(l / 45, 0.08, 0.9); a.sanft = true; a.sprintGetroffen = new Set(); a.sturz = true;
      SFX.miau(1); SFX.duese(1);
    } else if (a.held === 'spinella') {   // 👁️ Spinnenblick: das ganze Team sieht alle Gegner durch Wände
      a.netzblick = 12; for (const h of freunde(a)) pers(h, 'meldung', '👁️ SPINNENBLICK – ihr seht alle Gegner!', '#c9a6ff');
    } else if (a.held === 'schildi') {   // 🎯 drei Granaten fallen vom Himmel
      const t = strahl(auge(a), dir, 70, a.team), p = t.punkt.clone(); p.y = bodenUnterPunkt(p);
      const v = flachVor(a);
      [-1, 0, 1].forEach((k, i) => { const q2 = p.clone().add(new THREE.Vector3(-v.z * k * 4.5, 0, v.x * k * 4.5)); q2.y = bodenUnterPunkt(q2.clone().setY(p.y + 3)); const z = neueZone('granate', q2, a); z.t = -0.35 * i; });
      SFX.rakete(1);
    } else if (a.held === 'hasi') {
      if (a.mech) {   // 💥 der Anzug fliegt los und explodiert
        const v = flachVor(a), p = a.pos.clone().add(new THREE.Vector3(v.x * 1.5, 1.2, v.z * 1.5));
        if (!frei(p.x, p.z, a.pos.y, 0.8)) p.set(a.pos.x, a.pos.y + 1.2, a.pos.z);
        neuesProjektil(a, 'mech', p, new THREE.Vector3(v.x * 7, 3, v.z * 7), SCHWERKRAFT, 0.9);
        a.mech = false; a.hp = 150; a.vel.y = 10; a.amBoden = false; a.feldAnT = 0; a.boostT = 0;
      } else { a.mech = true; a.hp = d.hp; effektKugel(brust(a), 2.5, 0xff8ac0, 0.5); ringEffekt(a.pos.clone().setY(a.pos.y + 0.2), 3, 0xff8ac0); pers(a, 'meldung', '🐰 NEUER ANZUG!', '#ff8ac0'); }
    } else if (a.held === 'lola') {   // 🫏 Robo-Esel Rumpel springt aufs Feld
      const t = strahl(auge(a), dir, 22, a.team), p = t.punkt.clone().addScaledVector(dir, -0.8); p.y = bodenUnterPunkt(p.clone().setY(p.y + 1));
      neueZone('esel', p, a); ringEffekt(p.clone().setY(p.y + 0.1), 4, 0xe8cfa0); SFX.bumm(lautVon(p));
      for (const h of feinde(a)) if (h.pos.distanceTo(p) < 4) { schaden(h, 60, a); wegstossen(h, p, 6, 11); }
    } else if (a.held === 'gepa') {
      a.spree = 3; a.spreeT = 0;
    } else if (a.held === 'eiko') {   // 🍂 ein Blätter-Pfad nach vorne
      const v = flachVor(a), o = a.pos.clone().setY(a.pos.y + 1), fd = new THREE.Vector3(v.x, 0, v.z), len = strahlWand(o, fd, 30);
      for (let k = 0; k * 5 <= len; k++) { const p = a.pos.clone().addScaledVector(fd, k * 5); p.y = bodenUnterPunkt(p.clone().setY(p.y + 2)); neueZone('pfad', p, a); }
      SFX.zauber(1);
    } else if (a.held === 'odo') {
      neueZone('heiligtum', a.pos.clone().setY(bodenUnterPunkt(a.pos)), a); SFX.wasser(1); SFX.zauber(1);
    } else if (a.held === 'bodo') {
      a.wut = 8; a.extra = Math.max(a.extra, 400); a.extraT = 8; SFX.brumm(1); pers(a, 'wackeln', 0.5); ringEffekt(a.pos.clone().setY(a.pos.y + 0.3), 6, 0xa0683a);
    } else if (a.held === 'nora') {
      neuesProjektil(a, 'strudelkugel', auge(a).addScaledVector(dir, 0.8), dir.clone().multiplyScalar(24), 4, 0.5); SFX.zauber(lautVon(a.pos));
    } else if (a.held === 'bella') {
      a.schwarm = 3; a.schwarmT = 0; a.vel.set(0, 0, 0); SFX.summ(1);
    } else if (a.held === 'willi') {   // 🗑️ Rasende Mülltonne – du lenkst sie selbst!
      const v = flachVor(a), p = a.pos.clone().add(new THREE.Vector3(v.x * 1.6, 0.7, v.z * 1.6));
      if (!frei(p.x, p.z, a.pos.y, 0.6)) p.set(a.pos.x, a.pos.y + 0.7, a.pos.z);
      const pr = neuesProjektil(a, 'tonne', p, new THREE.Vector3(v.x * 6, 0, v.z * 6), SCHWERKRAFT, 0.6);
      a.tonne = 9; a.tonneP = pr;
    } else if (a.held === 'graf') {
      a.wirbel = 3; a.wirbelT = 0; a.flatterform = 0;
    } else if (a.held === 'fina') {
      const pr = neuesProjektil(a, 'geistfuchs', auge(a).addScaledVector(dir, 1), dir.clone().setY(dir.y * 0.3).normalize().multiplyScalar(24), 0, 1); pr.getroffen = new Set();
      SFX.zauber(lautVon(a.pos));
    } else if (a.held === 'okti') {   // 🐙 Tintenbombe: alle Gegner in der Nähe werden gehackt
      ringEffekt(a.pos.clone().setY(a.pos.y + 0.5), 15, 0x9a5cff); effektKugel(brust(a), 15, 0x5a2a9a, 0.6); SFX.hack(1); SFX.bumm(lautVon(a.pos));
      for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 15 && sicht(brust(a), brust(h))) {
        schaden(h, Math.max(30, h.hp * 0.35), a); h.gehackt = 5; h.unsichtbar = 0; if (h.schild) { h.schild.aktiv = false; h.schild.brechT = 3; }
        pers(h, 'meldung', '💻 GEHACKT!', '#c86bff');
      }
      a.unsichtbar = 0;
    } else if (a.held === 'fee') {   // 🌸 Mehrfachbestäubung: hoch fliegen und alle heilen
      a.bestaeubung = 10; a.vel.y = 12; a.amBoden = false; SFX.zauber(1); ringEffekt(a.pos.clone().setY(a.pos.y + 0.2), 30, 0xff9ad8);
    } else if (a.held === 'koko') {
      const z = a.powerZiel; a.powerZiel = null;
      z.power = 8; heilen(z, 300, a); funke(brust(z), 0x7ed957, 20); ringEffekt(z.pos.clone().setY(z.pos.y + 0.2), 3, 0x7ed957);
      pers(z, 'meldung', '💚 EUKALYPTUS-POWER!', '#7ed957'); SFX.zauber(lautVon(z.pos));
    } else if (a.held === 'toni') {
      const p = a.pos.clone().add(new THREE.Vector3(flachVor(a).x * 2, 0, flachVor(a).z * 2)); p.y = bodenUnterPunkt(p);
      neueZone('megaturm', frei(p.x, p.z, p.y, 0.8) ? p : a.pos.clone(), a);
    }
  }
}
// =====================================================================
//  🆕 HELFER FÜR DIE 9 NEUEN HELDEN (v7)
// =====================================================================
// Fliegen & Schweben (wird auch beim Gast für die eigene Vorhersage benutzt) – true = keine normale Schwerkraft
function flugPhysik(a, e, dt) {
  if (a.schwarm > 0) { a.vel.set(0, 0, 0); return true; }
  if (a.bestaeubung > 0) {   // 🌸 freies Fliegen: Leertaste = hoch, nach oben/unten schauen + W = steigen/sinken
    const v = flachVor(a), vor = e.vx * v.x + e.vz * v.z;
    const ziel = (e.springen ? 6 : 0) + vor * Math.sin(a.pitch) * 9;
    a.vel.y += (ziel - a.vel.y) * Math.min(1, dt * 4);
    return true;
  }
  if (a.freiflug > 0 && a.betaeubt <= 0) {   // 🦇 Dorian: aufgeladener Schattenschwung = fliegen
    const v = flachVor(a), vor = e.vx * v.x + e.vz * v.z;
    const ziel = (e.springen ? 6 : -0.3) + vor * Math.sin(a.pitch) * 9;
    a.vel.y += (ziel - a.vel.y) * Math.min(1, dt * 4);
    if (a.amBoden && !e.springen && a.vel.y < 0) a.vel.y = 0;
    return true;
  }
  if (a.held === 'mimi' && a.betaeubt <= 0 && a.eisblock <= 0 && a.gefangen <= 0) {   // 🐱 Mimi fliegt immer
    const v = flachVor(a), vor = e.vx * v.x + e.vz * v.z;
    const ziel = (e.springen ? 6 : -0.6) + vor * Math.sin(a.pitch) * 8;
    a.vel.y += (ziel - a.vel.y) * Math.min(1, dt * 4);
    if (a.amBoden && !e.springen && a.vel.y < 0) a.vel.y = 0;
    return true;
  }
  if (a.held === 'bella') {
    if (e.rmb && a.flug > 0 && a.gehackt <= 0 && a.betaeubt <= 0) { a.flug = Math.max(0, a.flug - 30 * dt); a.vel.y += (4 - a.vel.y) * Math.min(1, dt * 5); a.amBoden = false; return true; }
    a.flug = Math.min(100, a.flug + (a.amBoden ? 35 : 12) * dt);
  }
  return false;
}
// 🐻 Strompfoten: Blitze springen auf bis zu 3 Gegner vor Bodo
function bodoStrom(a, dir) {
  const o = auge(a), von = a === ich ? waffenSpitze() : o.clone().add(new THREE.Vector3(0, -0.3, 0));
  const kandidaten = feinde(a).map(h => ({ h, l: brust(h).distanceTo(o) })).filter(x => x.l < 9.5).sort((x, y) => x.l - y.l);
  let n = 0;
  for (const { h, l } of kandidaten) {
    if (n >= 3) break;
    const v = brust(h).sub(o);
    if (v.dot(dir) / l < 0.6 || !sicht(o, brust(h)) || (h.unsichtbar > 0 && l > 3)) continue;
    schaden(h, a.def.schaden, a); n++;
    const mitte = von.clone().lerp(brust(h), 0.5).add(new THREE.Vector3(rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(-0.4, 0.4)));
    linie(von, mitte, 0x9ff4ff, 0.07, a); linie(mitte, brust(h), 0x46e6ff, 0.07);
  }
  if (!n) { const t = strahl(o, dir, 4, a.team); if (t.art === 'turm') turmTreffer(t.zone, a.def.schaden, a); else if (t.art === 'kuppel') kuppelTreffer(t.zone, a.def.schaden, a); linie(von, t.punkt, 0x46e6ff, 0.05, a); }
}
// 🔵 Bodos Kuppel bekommt Schaden
function kuppelTreffer(z, s, q) {
  if (z.weg || z.t >= z.life) return;
  z.hp -= s; if (q) q.ult = Math.min(q.def.ultKosten, q.ult + s * 0.5);
  pers(q, 'treffer', false);
  if (z.hp <= 0) { z.t = z.life; funke(z.pos.clone().setY(z.pos.y + 2), TEAMFARBE[z.team], 20); SFX.bumm(lautVon(z.pos)); }
}
// 🦊 Bogen: Maus halten = spannen, loslassen = schießen
function finaBogen(a, e, dir, fehler, darf, dt) {
  const d = a.def;
  if (e.feuer && darf && a.ladeT <= 0 && a.munition > 0 && a.feuerT <= 0) { a.spannung = Math.min(0.75, a.spannung + dt); return; }
  if (a.spannung > 0) {
    const k = clamp(a.spannung / 0.75, 0.15, 1); a.spannung = 0;
    if (!darf || a.munition <= 0) return;
    a.munition--; a.feuerT = d.feuerrate; a.unsichtbar = 0; a.rueckstoss = 1;
    const dd = streue(dir, fehler * 0.6);
    const pr = neuesProjektil(a, 'pfeil', auge(a).addScaledVector(dd, 0.5), dd.multiplyScalar(40 + 45 * k), 9 - 5 * k, 0.08);
    pr.dmg = 30 + 80 * k;
    SFX.fina(lautVon(a.pos));
  }
  if (a.munition <= 0 && a.ladeT <= 0) { a.ladeT = d.nachladen; pers(a, 'laden'); }
}
// 🦋 Fee: links Heilstaub, rechts Kraftstaub (Freund macht mehr Schaden)
function feeStrahl(a, e, dir, dt) {
  const modus = a.bestaeubung > 0 ? null : e.feuer ? 'heil' : e.rmb ? 'kraft' : null;
  if (!modus) { a.heilZiel = null; return; }
  a.lied = modus === 'heil' ? 'heil' : 'tempo';   // Farbe des Strahls (wird online mitgeschickt)
  if (!a.istSpieler && a.bot.feeZiel) a.heilZiel = a.bot.feeZiel;
  let z = a.heilZiel;
  if (z && (!z.lebt || z.team !== a.team || z.pos.distanceTo(a.pos) > 20 || !sicht(auge(a), brust(z)))) z = a.heilZiel = null;
  if (!z) z = a.heilZiel = zielFreund(a, dir, 16);
  if (!z) return;
  if (modus === 'heil') { heilen(z, 55 * dt, a); if (Math.random() < dt * 2) pers(z, 'heil'); }
  else { z.kraftT = 0.3; a.ult = Math.min(a.def.ultKosten, a.ult + 14 * dt); }
  if (Math.random() < dt * 5) SFX.fee(lautVon(a.pos));
}
// 🐙 Okti: rechte Maustaste halten = Gegner hacken
function oktiHacken(a, e, dir, dt) {
  let z = null;
  if (e.rmb && a.cd.rmb <= 0) {
    const o = auge(a);
    z = a.hackZiel;
    if (z && (!z.lebt || z.pos.distanceTo(a.pos) > 16 || !sicht(o, brust(z)))) z = null;
    if (!z) {
      let bester = 0.3;
      for (const h of feinde(a)) {
        const v = brust(h).sub(o), l = v.length(); if (l > 15) continue;
        const w = Math.acos(clamp(v.dot(dir) / l, -1, 1));
        if (w < bester && sicht(o, brust(h))) { bester = w; z = h; }
      }
    }
  }
  if (z && z !== a.hackZiel) a.hackT = 0;
  a.hackZiel = z;
  if (!z) { a.hackT = 0; a.heilZiel = null; return; }
  a.hackT += dt; a.heilZiel = z;
  if (a.hackT >= 0.8) {
    z.gehackt = 4; z.unsichtbar = 0; if (z.schild) z.schild.aktiv = false;
    a.cd.rmb = a.def.rmb.cd; a.hackT = 0; a.hackZiel = null; a.heilZiel = null; a.unsichtbar = 0;
    funke(kopfMitte(z), 0xc86bff, 14); SFX.hack(lautVon(z.pos));
    pers(z, 'meldung', '💻 DU WURDEST GEHACKT!', '#c86bff'); pers(a, 'meldung', '💻 ' + z.name + ' gehackt!', '#c86bff');
  }
}
// 🧨 Willis Knallmine zünden (schubst alle weg – auch Willi selbst!)
function kmineZuenden(a) {
  const z = a.kmine; a.kmine = null; z.t = z.life;
  const p = z.pos.clone().setY(z.pos.y + 0.4);
  explosion(p, 3.5, 90, 30, a, 0xff5a3a);
  for (const h of spiel.helden) if (h.lebt && (h === a || h.team !== a.team) && brust(h).distanceTo(p) < 4.5) wegstossen(h, p, h === a ? 11 : 14, h === a ? 13 : 8);
}
// ✨ Fee weckt einen besiegten Freund wieder auf
function wiederbeleben(z, q) {
  z.lebt = true; z.hp = z.def.hp * 0.6; z.respawnT = 0; z.todesT = 0; z.vel.set(0, 0, 0);
  z.betaeubt = z.gefangen = z.unsichtbar = z.verlangsamt = z.block = 0; z.unsterblich = 1.5;
  z.munition = z.def.munition; z.ladeT = 0; z.statistik.tode = Math.max(0, z.statistik.tode - 1);
  if (z.schild) { z.schild.hp = z.schild.max; z.schild.brechT = 0; }
  funke(brust(z), 0xffe066, 20); ringEffekt(z.pos.clone().setY(z.pos.y + 0.1), 3, 0xff9ad8); effektKugel(brust(z), 1.5, 0xffe066, 0.5);
  SFX.zauber(lautVon(z.pos));
  pers(z, 'belebt'); pers(q, 'meldung', '✨ ' + z.name + ' ist wieder da!', '#ffe066');
}
// 🗑️ Die rasende Mülltonne fährt dahin, wo Willi lenkt – Linksklick lässt sie explodieren
function tonneFahrt(p, dt) {
  const q = p.q, e = q.ein;
  const weg = () => { explosion(p.pos.clone(), 6, 260, 80, q, 0xff8a1a); ringEffekt(p.pos.clone().setY(p.pos.y - 0.4), 7, 0xff8a1a); p.weg = true; q.tonne = 0; q.tonneP = null; for (const h of spiel.helden) if (h.istSpieler && h.pos.distanceTo(p.pos) < 20) pers(h, 'wackeln', 0.5); };
  if (!q.lebt || q.tonne <= 0 || p.t > 9 || (e.feuer && p.t > 0.4)) { weg(); return; }
  const T = 17, k = Math.min(1, dt * 3);
  p.vel.x += (e.vx * T - p.vel.x) * k; p.vel.z += (e.vz * T - p.vel.z) * k;
  p.vel.y -= SCHWERKRAFT * dt;
  const unten = p.pos.y - p.r;
  for (const ax of ['x', 'z']) {
    const n = p.pos.clone(); n[ax] += p.vel[ax] * dt;
    if (frei(n.x, n.z, unten, p.r)) p.pos[ax] = n[ax];
    else if (frei(n.x, n.z, unten + 1.6, p.r) && p.vel.y <= 0.5) { p.vel.y = 8; }   // kleine Mauern hochhüpfen
    else p.vel[ax] *= -0.3;
  }
  p.pos.y += p.vel.y * dt;
  const b = bodenUnterPunkt(new THREE.Vector3(p.pos.x, p.pos.y - p.r, p.pos.z));
  if (p.pos.y - p.r <= b) { p.pos.y = b + p.r; p.vel.y = Math.max(0, p.vel.y); }
  if (p.pos.y > 28) { p.pos.y = 28; p.vel.y = Math.min(0, p.vel.y); }
  p.tick = (p.tick || 0) - dt;
  if (p.tick <= 0) { p.tick = 0.12; fxStumm++; funke(p.pos.clone().setY(p.pos.y - 0.3), 0xffb040, 2); fxStumm--; }
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 👻 Geisterfüchse rennen durch Wände und treffen jeden Gegner einmal
function geistFlug(p, dt) {
  if (p.t > 3.5) { p.weg = true; funke(p.pos.clone(), 0x9fe8ff, 12); return; }
  p.pos.addScaledVector(p.vel, dt);
  for (const h of feinde(p.q)) {
    if (p.getroffen.has(h)) continue;
    if (Math.hypot(h.pos.x - p.pos.x, h.pos.z - p.pos.z) < 2.6 + h.def.radius && Math.abs(brust(h).y - p.pos.y) < 3) { p.getroffen.add(h); schaden(h, 150, p.q); funke(brust(h), 0x9fe8ff, 12); }
  }
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 🌿 Eukalyptus-Granate: Freunde heilen (und mehr Heilung), Gegner treffen (und keine Heilung mehr)
function eukaExplosion(pos, q) {
  effektKugel(pos, 4, 0x7ed957, 0.4); ringEffekt(pos.clone().setY(pos.y + 0.1), 4, 0x7ed957); SFX.blub(lautVon(pos));
  for (const h of spiel.helden) {
    if (!h.lebt || brust(h).distanceTo(pos) > 4 + h.def.radius || !sicht(pos.clone().setY(pos.y + 0.3), brust(h))) continue;
    if (h.team === q.team) { heilen(h, 90, q); h.heilPlus = 4; funke(brust(h), 0x7ed957, 6); }
    else { schaden(h, 50, q); h.heilVerbot = 4; funke(brust(h), 0x4a6a2a, 6); pers(h, 'meldung', '🚫 Keine Heilung!', '#9be36b'); }
  }
}
// Sieht mein Team diesen Gegner durch einen Späh-Pfeil?
function entdeckt(h) {
  if (!ich || h.team === ich.team || !h.lebt) return false;
  for (const z of spiel.zonen) if (z.art === 'spaeh' && z.team === ich.team && z.t < z.life && z.pos.distanceTo(h.pos) < z.r) return true;
  return false;
}
// =====================================================================
//  🆕 HELFER FÜR DIE 7 NEUEN HELDEN (v9)
// =====================================================================
// =====================================================================
//  🤠 RINGO RABE & 🐱 MIMI MIEZ (v14)
// =====================================================================
function ringoLaufend(a, e, dt) {
  const d = a.def, dir = richtung(a.yaw, a.pitch);
  const fehler = a.istSpieler ? 0 : SKILL[spiel.schwierigkeit].fehler;
  if (a.faecher > 0 && a.betaeubt <= 0) {   // 💥 Fächerfeuer
    a.faecherT -= dt;
    if (a.faecherT <= 0) {
      a.faecherT = 0.09; a.faecher--; a.munition = Math.max(0, a.munition - 1); a.rueckstoss = 1; a.unsichtbar = 0;
      hitscan(a, streue(dir, 0.07 + fehler), 45, 25, 1); SFX.ringo(lautVon(a.pos));
      if (a.faecher <= 0 && a.munition <= 0) { a.ladeT = d.nachladen; pers(a, 'laden'); }
    }
  }
  if (a.sonne > 0 && a.sonneZiele) {   // 🌅 Sonnenuntergang: je länger Ringo zielt, desto mehr Schaden
    a.sonne -= dt; a.sonneT += dt;
    const o = auge(a);
    for (const h of feinde(a)) {
      if (!h.lebt) { a.sonneZiele.delete(h); continue; }
      if (sonneSieht(a, h, o, dir)) a.sonneZiele.set(h, Math.min(800, (a.sonneZiele.get(h) || 0) + 260 * dt * Math.min(1, a.sonneT / 0.6)));
    }
    let los = a.sonne <= 0 || a.betaeubt > 0;
    if (a.sonneT > 0.4) {
      if (a.istSpieler) { if (e.feuer) los = true; }
      else if (a.sonneT > 2.6 || [...a.sonneZiele].some(([h, sch]) => sch >= h.hp + h.extra)) los = true;
    }
    if (los) sonneFeuer(a);
  } else if (a.sonne > 0) a.sonne = 0;
}
function sonneSieht(a, h, o = auge(a), dir = richtung(a.yaw, a.pitch)) {
  if (!h.lebt) return false;
  const v = brust(h).sub(o), l = v.length();
  return l < 60 && v.dot(dir) / l > 0.55 && (h.unsichtbar <= 0 || l < 4) && sicht(o, brust(h));
}
function sonneFeuer(a) {
  const o = auge(a), von = a === ich ? waffenSpitze() : o.clone().add(new THREE.Vector3(0, -0.3, 0));
  let n = 0;
  for (const [h, sch] of a.sonneZiele || []) {
    if (!h.lebt || sch < 10 || !sicht(o, brust(h))) continue;
    linie(von, brust(h), 0xffd23f, 0.3, a); funke(brust(h), 0xffb13b, 12); schaden(h, sch, a); n++;
  }
  a.sonne = 0; a.sonneZiele = null; a.feuerT = 0.6; a.rueckstoss = 1; a.schwingT = 0.2;
  SFX.ringo(1); SFX.bumm(lautVon(a.pos) * 0.6); if (n) pers(a, 'wackeln', 0.35);
}
function leineLos(a) {
  if (a.leine) { a.leine.gezogen = 0; a.leine.gezogenZiel = null; a.leine.gezogenVon = null; }
  a.leine = null;
}
function mimiLaufend(a, e, dt) {
  if (a.leine) {   // 🪢 Rettungsleine: Freund fliegt hinter Mimi her und wird geheilt
    const z = a.leine; a.leineT -= dt;
    if (!z.lebt || !a.lebt || a.leineT <= 0 || z.pos.distanceTo(a.pos) > 30 || a.betaeubt > 0) { leineLos(a); a.cd.rmb = 3; }
    else {
      const v = flachVor(a);
      z.gezogen = 0.25; z.gezogenVon = a;
      const ziel = a.pos.clone().add(new THREE.Vector3(-v.x * 1.6, -0.4, -v.z * 1.6));
      ziel.y = Math.max(ziel.y, bodenUnterPunkt(ziel.clone().setY(ziel.y + 1)));
      z.gezogenZiel = ziel;
      heilen(z, 25 * dt, a);
      if (Math.random() < dt * 12) { fxStumm++; linie(brust(a), brust(z), 0xffb13b, 0.06); fxStumm--; }
    }
  }
  if (a.sturz && a.sprintT <= 0) {   // 😼 Aufprall vom Katzennickerchen
    a.sturz = false;
    const p = a.pos.clone().setY(a.pos.y + 0.3);
    ringEffekt(a.pos.clone().setY(a.pos.y + 0.1), 5, 0xf29a3a); effektKugel(p, 2.5, 0xffb13b, 0.3);
    SFX.bumm(lautVon(a.pos)); SFX.miau(lautVon(a.pos));
    let naechster = null, best = 6;
    for (const h of feinde(a)) {
      const l = h.pos.distanceTo(a.pos); if (l > 5) continue;
      schaden(h, 60, a); if (!h.lebt) continue;
      h.betaeubt = Math.max(h.betaeubt, 1.2); h.vel.y = 4; funke(brust(h), 0xf29a3a, 8);
      if (l < best) { best = l; naechster = h; }
    }
    if (naechster) { a.beute = naechster; a.beuteT = 4.5; pers(naechster, 'meldung', '😼 ' + a.name + ' hat dich geschnappt!', '#f29a3a'); }
    a.vel.y = 6; a.amBoden = false;
  }
  if (a.beute) {   // die geschnappte Beute baumelt unter Mimi
    const z = a.beute; a.beuteT -= dt;
    if (!z.lebt || a.beuteT <= 0 || !a.lebt) a.beute = null;
    else {
      z.gezogen = 0.25; z.gezogenVon = a; z.gezogenZiel = a.pos.clone().setY(a.pos.y - 1.5);
      if (Math.random() < dt * 12) { fxStumm++; linie(brust(a), brust(z), 0xf29a3a, 0.06); fxStumm--; }
    }
  }
}
// 🐾 Pfoten-Kugel: heilt den ersten Freund, den sie trifft – oder trifft einen Gegner
function pfoteFlug(p, dt) {
  if (p.t > 1.1) { p.weg = true; return; }
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r, p.q.team);
  let fr = null, fd = t.art ? t.dist : schritt + p.r;
  for (const h of freunde(p.q)) { if (h === p.q) continue; const tz = strahlZylinder(p.pos, d, h); if (tz !== null && tz < fd) { fd = tz; fr = h; } }
  if (fr) { heilen(fr, 13, p.q); funke(brust(fr), 0x7ed957, 3); p.weg = true; }
  else if (t.art) {
    const q = p.q, s = q.def.schaden;
    if (t.art === 'held') schaden(t.held, s, q, t.kopf);
    else if (t.art === 'schild') schildTreffer(t.held, s, q);
    else if (t.art === 'turm') turmTreffer(t.zone, s, q);
    else if (t.art === 'kuppel') kuppelTreffer(t.zone, s, q);
    funke(t.punkt, 0xff9fb0, 3); p.weg = true;
  }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 🐟 Fischkeks hüpft dreimal: heilt Freunde und schubst Gegner weg
function keksFlug(p, dt) {
  if (p.t > 5) { p.weg = true; return; }
  p.vel.y -= p.g * dt;
  const nx = p.pos.x + p.vel.x * dt, nz = p.pos.z + p.vel.z * dt;
  if (frei(nx, p.pos.z, p.pos.y, p.r)) p.pos.x = nx; else p.vel.x *= -0.7;
  if (frei(p.pos.x, nz, p.pos.y, p.r)) p.pos.z = nz; else p.vel.z *= -0.7;
  p.pos.y += p.vel.y * dt;
  const b = bodenUnterPunkt(p.pos) + p.r;
  if (p.pos.y <= b && p.vel.y < 0) {
    p.pos.y = b; p.vel.y = Math.max(7, -p.vel.y * 0.75); p.huepfer++;
    ringEffekt(p.pos.clone(), 4, 0xffd9a0); SFX.boing(lautVon(p.pos));
    for (const h of spiel.helden) {
      if (!h.lebt || brust(h).distanceTo(p.pos) > 4.5) continue;
      if (h.team === p.q.team) { heilen(h, 45, p.q); funke(brust(h), 0x7ed957, 6); pers(h, 'heil'); }
      else { schaden(h, 20, p.q); wegstossen(h, p.pos, 9, 4); }
    }
    if (p.huepfer >= 3) { p.weg = true; funke(p.pos.clone(), 0xffd9a0, 10); }
  }
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 🪢 Lasso: fängt einen Gegner und zieht ihn zu Ringo
function lassoFlug(p, dt) {
  if (p.t > 0.55) { p.weg = true; return; }
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r + 0.3, p.q.team);
  if (t.art === 'held') {
    const h = t.held, q = p.q;
    schaden(h, 25, q);
    if (h.lebt && h.eisblock <= 0) {
      h.verlangsamt = Math.max(h.verlangsamt, 2);
      const v = flachVor(q);
      h.gezogen = 0.45; h.gezogenVon = q; h.gezogenZiel = q.pos.clone().add(new THREE.Vector3(v.x * 2.5, 0.3, v.z * 2.5));
      pers(h, 'meldung', '🪢 Mit dem Lasso gefangen!', '#c8a070');
    }
    linie(brust(q), brust(h), 0xc8a070, 0.4); funke(brust(h), 0xc8a070, 8);
    p.weg = true;
  } else if (t.art) { funke(t.punkt, 0xc8a070, 4); p.weg = true; }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// =====================================================================
//  🦅 SIRA SEEADLER, 🦡 DR. DORIAN DACHS & 🦓 ZORA ZEBRA (v15)
// =====================================================================
function siraLaufend(a, e, dt) {
  if (!e.feuer || a.ladeT > 0) a.genau = Math.max(0, a.genau - dt * 1.5);
  if (a.spur && (!a.spur.lebt || a.spurT <= 0)) a.spur = null;
}
// 🎯 Zielspur: wohin zielt Siras Gewehr? (bei Zielspur automatisch auf den markierten Gegner)
function siraRichtung(a, dir) {
  const z = a.spur;
  if (!z || a.spurT <= 0 || !z.lebt) return null;
  const o = auge(a), v = brust(z).sub(o), l = v.length();
  if (l > 55 || v.dot(dir) / l < 0.6 || !sicht(o, brust(z))) return null;
  return v.normalize();
}
function dorianLaufend(a, e, dt) {
  if (a.ladungen < 2) { a.ladungT += dt; if (a.ladungT >= 6) { a.ladungT = 0; a.ladungen++; } }
  if (a.regenT > 0) heilen(a, 30 * dt, a);   // 🦇 nach Bewegung heilt Dorian sich selbst
  if (a.erloesung > 0) {   // 🩸 Erlösung: Drohnen-Schwarm um Dorian
    a.erloesung -= dt; a.erlT -= dt;
    for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 14 && sicht(auge(a), brust(h))) { h.fluchT = Math.max(h.fluchT, 1.5); schaden(h, 12 * dt, a); }
    if (a.erlT <= 0) {
      a.erlT = 0.5; ringEffekt(a.pos.clone().setY(a.pos.y + 0.2), 14, 0xff2a4a);
      for (const h of feinde(a)) if (h.fluchT > 0 && h.pos.distanceTo(a.pos) < 14) funke(brust(h), 0xff2a4a, 4);
    }
  }
}
function dorianSchuss(a, dir, fehler, start) {
  const dd = streue(dir, fehler), stark = a.aufgeladen > 0;
  const pr = neuesProjektil(a, stark ? 'zepterGross' : 'zepter', start.addScaledVector(dd, 0.6), dd.multiplyScalar(stark ? 34 : 46), 0, stark ? 0.42 : 0.14);
  Object.assign(pr, { stark, getroffen: new Set(), dmg: stark ? 65 : 28, heil: stark ? 75 : 28 });
  if (stark) { a.aufgeladen = 0; SFX.zauber(lautVon(a.pos)); }
}
// 🔴 Zepter-Kristall: heilt Freunde, trifft Gegner. Aufgeladen: groß und fliegt durch alle durch
function zepterFlug(p, dt) {
  if (p.t > 1.3) { p.weg = true; return; }
  const q = p.q, schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const wand = strahlWand(p.pos, d, schritt + p.r);
  for (const h of spiel.helden) {
    if (!h.lebt || h === q || p.getroffen.has(h)) continue;
    const v = brust(h).sub(p.pos), along = v.dot(d);
    if (along < -p.r || along > Math.min(wand, schritt) + p.r) continue;
    if (v.addScaledVector(d, -along).length() > p.r + h.def.radius) continue;
    p.getroffen.add(h);
    if (h.team === q.team) { heilen(h, p.heil, q); funke(brust(h), 0x7ed957, 5); }
    else { schaden(h, p.dmg, q); funke(brust(h), 0xff2a4a, 5); if (p.stark) heilen(q, p.dmg * 0.5, q); }
    if (!p.stark) { p.weg = true; return; }
  }
  if (!p.stark) {
    const t = strahl(p.pos, d, schritt + p.r, q.team);
    if (t.art === 'schild') { schildTreffer(t.held, p.dmg, q); p.weg = true; return; }
    if (t.art === 'turm') { turmTreffer(t.zone, p.dmg, q); p.weg = true; return; }
    if (t.art === 'kuppel') { kuppelTreffer(t.zone, p.dmg, q); p.weg = true; return; }
  }
  if (wand < schritt + p.r || p.pos.y < bodenUnterPunkt(p.pos)) { funke(p.pos.clone(), 0xff2a4a, p.stark ? 12 : 3); p.weg = true; return; }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
function zoraLaufend(a, e, dt) {
  if (a.bollwerk > 0) { a.betaeubt = 0; a.verlangsamt = 0; a.gefangen = 0; if (!a.gezogenVon || a.gezogenVon.team !== a.team) { a.gezogen = 0; a.gezogenZiel = null; } }
  if (a.speerWirbel > 0) {   // 🌀 Speerwirbel: blockt Geschosse und schubst Gegner weg
    const v = flachVor(a), mitte = brust(a).add(new THREE.Vector3(v.x * 1.4, 0, v.z * 1.4));
    for (const h of feinde(a)) {
      if (a.wirbelGetroffen.has(h) || brust(h).distanceTo(mitte) > 2.2 + h.def.radius) continue;
      a.wirbelGetroffen.add(h); schaden(h, 30, a); wegstossen(h, a.pos, 13, 4); funke(brust(h), 0x9ff4ff, 6);
    }
    for (const p of spiel.projektile) if (!p.weg && p.q.team !== a.team && p.pos.distanceTo(mitte) < 2.6 && !['bomber', 'meteor', 'flutwelle', 'tonne', 'mech'].includes(p.art)) { p.weg = true; funke(p.pos.clone(), 0x9ff4ff, 4); }
  }
  if (a.erdstoss > 0) {   // 🌍 Erdstoß: zieht Gegner heran, lädt Schaden auf
    a.erdstoss -= dt; a.erdT += dt;
    for (const h of feinde(a)) {
      const l = h.pos.distanceTo(a.pos);
      if (l > 11 || !sicht(brust(a), brust(h)) || h.eisblock > 0) continue;
      const v = h.pos.clone().sub(a.pos).setY(0); if (v.length() < 0.1) v.set(1, 0, 0);
      h.gezogen = 0.15; h.gezogenVon = a; h.gezogenZiel = a.pos.clone().add(v.normalize().multiplyScalar(2.2)).setY(a.pos.y + 0.3);
      schaden(h, 20 * dt, a);
    }
    if (Math.random() < dt * 6) ringEffekt(a.pos.clone().setY(a.pos.y + 0.2), 11 - (a.erdT % 1) * 8, 0x9ff4ff);
    let los = a.erdstoss <= 0;
    if (a.erdT > 0.5) { if (a.istSpieler) { if (e.feuer) los = true; } else if (a.erdT > 2.6) los = true; }
    if (los) {
      const p = a.pos.clone().setY(a.pos.y + 0.8), s = Math.min(4, a.erdT);
      explosion(p, 10, 90 + 65 * s, 40 + 30 * s, a, 0x9ff4ff); ringEffekt(a.pos.clone().setY(a.pos.y + 0.1), 10, 0x9ff4ff);
      for (const h of feinde(a)) if (h.lebt && h.pos.distanceTo(a.pos) < 10) { h.vel.y = 8; h.amBoden = false; h.gezogen = 0; h.gezogenZiel = null; }
      a.erdstoss = 0; a.feuerT = 0.5; pers(a, 'wackeln', 0.6); SFX.bumm(1);
    }
  }
}
// 🎯 Zielspur-Pfeil
function zielpfeilFlug(p, dt) {
  if (p.t > 0.8) { p.weg = true; return; }
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r + 0.2, p.q.team);
  if (t.art === 'held') {
    const q = p.q; schaden(t.held, 30, q);
    if (t.held.lebt) { q.spur = t.held; q.spurT = 4; pers(t.held, 'meldung', '🎯 ' + q.name + ' hat dich im Visier!', '#46e6ff'); }
    funke(t.punkt, 0x46e6ff, 10); SFX.faehig(lautVon(p.pos)); p.weg = true;
  } else if (t.art) { funke(t.punkt, 0x46e6ff, 3); p.weg = true; }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// ⚓ Ankerdrohne: bleibt an der Wand / am Boden hängen und zieht Sira hin
function ankerFlug(p, dt) {
  const q = p.q;
  if (p.t > 0.55 || !q.lebt) { p.weg = true; if (q.lebt) q.cd.shift = Math.min(q.cd.shift, 2); return; }
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r, q.team);
  const unten = bodenUnterPunkt(p.pos.clone().addScaledVector(p.vel, dt));
  let punkt = null;
  if (t.art) punkt = t.punkt.clone().addScaledVector(d, -0.8);
  else if (p.pos.y + p.vel.y * dt <= unten + 0.1) punkt = p.pos.clone().setY(unten + 0.4);
  if (punkt) {
    q.gezogen = Math.min(1.2, punkt.distanceTo(q.pos) / 14 + 0.25); q.gezogenVon = q; q.gezogenZiel = punkt.setY(punkt.y + 0.3);
    linie(brust(q), p.pos.clone(), 0x46e6ff, 0.3); funke(p.pos.clone(), 0x46e6ff, 8); SFX.anker(lautVon(p.pos)); p.weg = true; return;
  }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 💥 Bebenladung: Stoßwelle beim Aufprall
function bebenFlug(p, dt) {
  if (p.t > 3) { p.weg = true; return; }
  p.vel.y -= p.g * dt;
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r, p.q.team);
  const unten = bodenUnterPunkt(p.pos.clone().addScaledVector(p.vel, dt));
  if (t.art || p.pos.y + p.vel.y * dt <= unten + p.r) {
    const wo = t.art ? t.punkt.clone().addScaledVector(d, -0.3) : p.pos.clone().setY(unten + 0.3);
    explosion(wo, 5, 70, 30, p.q, 0xc8a070); ringEffekt(wo.clone(), 5, 0xc8a070);
    for (const h of feinde(p.q)) if (h.lebt && brust(h).distanceTo(wo) < 5.5) { wegstossen(h, wo, 7, 9); h.verlangsamt = Math.max(h.verlangsamt, 1.5); }
    SFX.beben(lautVon(wo)); p.weg = true; return;
  }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// ✈️ Bombendrohne: fliegt geradeaus und wirft eine Bombe nach der anderen
function bomberFlug(p, dt) {
  if (p.t > 3.2) { p.weg = true; return; }
  p.bombeT -= dt;
  if (p.bombeT <= 0) {
    p.bombeT = 0.14;
    const b = neuesProjektil(p.q, 'bombchen', p.pos.clone().add(new THREE.Vector3(rnd(-0.8, 0.8), -0.4, rnd(-0.8, 0.8))), new THREE.Vector3(p.vel.x * 0.2, -6, p.vel.z * 0.2), SCHWERKRAFT, 0.2);
    b.knall = true;
  }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos);
  p.mesh.rotation.y = Math.atan2(-p.vel.x, -p.vel.z);
}
function bombchenFlug(p, dt) {
  if (p.t > 4) { p.weg = true; return; }
  p.vel.y -= p.g * dt;
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r, p.q.team);
  const unten = bodenUnterPunkt(p.pos.clone().addScaledVector(p.vel, dt));
  if (t.art || p.pos.y + p.vel.y * dt <= unten + p.r) {
    const wo = t.art ? t.punkt.clone().addScaledVector(d, -0.2) : p.pos.clone().setY(unten + 0.3);
    explosion(wo, 3.2, 75, 25, p.q, 0xff7a1a);
    p.weg = true; return;
  }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos);
}
// 🔱 Energiespeer: betäubt und schleudert zurück
function speerFlug(p, dt) {
  if (p.t > 1.2) { p.weg = true; return; }
  p.vel.y -= p.g * dt;
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
  const t = strahl(p.pos, d, schritt + p.r + 0.2, p.q.team);
  if (t.art === 'held') {
    const h = t.held; schaden(h, 60, p.q, t.kopf);
    if (h.lebt && h.bollwerk <= 0) { h.betaeubt = Math.max(h.betaeubt, 0.5); h.gezogen = 0; h.gezogenZiel = null; h.vel.x += d.x * 16; h.vel.z += d.z * 16; h.vel.y = Math.max(h.vel.y, 3); h.amBoden = false; }
    funke(t.punkt, 0x9ff4ff, 12); SFX.speer(lautVon(p.pos)); p.weg = true;
  } else if (t.art) {
    if (t.art === 'schild') schildTreffer(t.held, 60, p.q);
    else if (t.art === 'turm') turmTreffer(t.zone, 60, p.q);
    else if (t.art === 'kuppel') kuppelTreffer(t.zone, 60, p.q);
    funke(t.punkt, 0x9ff4ff, 6); p.weg = true;
  }
  p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos);
  p.mesh.lookAt(p.pos.clone().add(p.vel));
}
function neueHeldenLaufend(a, e, dt) {
  const d = a.def;
  if (a.held === 'ringo') ringoLaufend(a, e, dt);
  if (a.held === 'mimi') mimiLaufend(a, e, dt);
  if (a.held === 'sira') siraLaufend(a, e, dt);
  if (a.held === 'dorian') dorianLaufend(a, e, dt);
  if (a.held === 'zora') zoraLaufend(a, e, dt);
  if (a.gezogen > 0 && a.gezogenVon && a.gezogenVon.team !== a.team) schaden(a, 20 * dt, a.gezogenVon);   // 😼 vom Nickerchen gekratzt
  if (a.strom > 0) heilen(a, 38 * dt, a.stromVon);   // 💧 Heilstrom von Wasso
  if (a.held === 'wanda') {
    if (a.jagdT > 0) { a.jagdT -= dt; if (a.jagdT <= 0) a.jagd = 0; }
    if (a.mondT > 0) {   // 🌙 Mondhieb aufladen … und los!
      a.mondT -= dt;
      if (a.mondT <= 0) {
        const v = flachVor(a), pr = neuesProjektil(a, 'mondwelle', a.pos.clone().add(new THREE.Vector3(v.x * 0.8, 1.1 * gr(a), v.z * 0.8)), new THREE.Vector3(v.x * 30, 0, v.z * 30), 0, 1.6);
        Object.assign(pr, { dauer: 0.5, breite: 1.6, dmg: 80, getroffen: new Set() });
        a.schwingT = 0.25; bogenEffekt(a); SFX.schwert(lautVon(a.pos)); SFX.wanda(lautVon(a.pos));
      }
    }
  }
  if (a.held === 'wasso') {
    if (a.heilZiel && (a.heilZiel.strom <= 0 || !a.heilZiel.lebt)) a.heilZiel = null;
    if (a.welle > 0 && a.amBoden && Math.random() < dt * 20) { fxStumm++; funke(a.pos.clone().setY(a.pos.y + 0.15), 0x7ad4ff, 2); fxStumm--; }
  }
  if (a.brennt > 0) { schaden(a, 20 * dt, a.brennVon); if (Math.random() < dt * 10) { fxStumm++; funke(brust(a), 0xff7a1a, 1); fxStumm--; } }
  if (a.held === 'odo') {   // 🦦 Heilquelle: Freunde in der Nähe werden immer geheilt
    a.quelle = Math.max(0, a.quelle - 4 * dt);
    const heil = 9 + a.quelle * 0.22;
    for (const h of freunde(a)) if (h.pos.distanceTo(a.pos) < 9) heilen(h, heil * dt * (h === a ? 0.5 : 1), a);
    if (a.otterStart) { a.otterT -= dt; if (a.otterT <= 0) { a.otterStart = null; a.cd.shift = d.shift.cd; } }
  }
  if (a.held === 'schildi') {   // 🔧 Reparieren
    if (e.rmb && a.feld > 0 && a.hp < d.hp && a.panzer <= 0) { a.feld = Math.max(0, a.feld - 25 * dt); heilen(a, 70 * dt, a); if (Math.random() < dt * 6) { fxStumm++; funke(brust(a), 0x7aff7a, 1); fxStumm--; } }
    else if (!e.rmb) a.feld = Math.min(100, a.feld + 10 * dt);
  }
  if (a.held === 'hasi') {
    if (!a.mech) a.ult = Math.min(d.ultKosten, a.ult + 30 * dt);   // ohne Anzug lädt der neue Anzug schneller
    if (e.rmb && a.mech && a.feld > 0 && a.betaeubt <= 0) {   // 🛡️ Abwehrfeld frisst Geschosse
      a.feldAnT = 0.15; a.feld = Math.max(0, a.feld - 30 * dt);
      const o = auge(a), dir = richtung(a.yaw, a.pitch);
      for (const p of spiel.projektile) {
        if (p.weg || p.q.team === a.team || ['tonne', 'geistfuchs', 'mech'].includes(p.art)) continue;
        const v = p.pos.clone().sub(o), l = v.length();
        if (l < 9 && v.dot(dir) / (l || 1) > 0.45) { p.weg = true; funke(p.pos.clone(), 0xff8ac0, 4); }
      }
    } else if (!e.rmb) a.feld = Math.min(100, a.feld + 14 * dt);
    if (a.moehren > 0) {   // 🥕 Möhrenraketen-Salve
      a.moehrenT -= dt;
      if (a.moehrenT <= 0) {
        a.moehrenT = 0.07; a.moehren--;
        const dd = streue(richtung(a.yaw, a.pitch), 0.09);
        neuesProjektil(a, 'moehre', auge(a).add(new THREE.Vector3(0, 0.4, 0)).addScaledVector(dd, 0.8), dd.multiplyScalar(32), 0, 0.12);
        if (a.moehren % 3 === 0) SFX.rakete(lautVon(a.pos) * 0.5);
      }
    }
  }
  if (a.held === 'gepa') {
    if (a.roller > 0) { a.roller -= dt; if (a.roller <= 0) rollerWerfen(a); }
    if (a.spree > 0 && a.sprintT <= 0) {   // ⚡ Geparden-Sprint: 3 Sprints mit Kugelhagel
      a.spreeT -= dt;
      if (a.spreeT <= 0) {
        a.spree--; a.spreeT = 0.45;
        const dd = richtung(a.yaw, 0); dd.y = 0; dd.normalize();
        a.sprintDir = dd; a.sprintT = 0.24; a.sanft = false; a.sprintSchaden = 60; a.sprintGetroffen = new Set();
        for (const h of feinde(a)) if (h.pos.distanceTo(a.pos) < 9 && sicht(auge(a), brust(h))) { schaden(h, 25, a); linie(brust(a), brust(h), 0xffe066, 0.08, a); }
        ringEffekt(a.pos.clone().setY(a.pos.y + 1), 4, 0xf2b83a); SFX.gepa(1); SFX.gepa(0.8);
      }
    }
  }
}
function rollerWerfen(a) {
  a.roller = 0; a.cd.e = a.def.e.cd;
  const v = flachVor(a);
  neuesProjektil(a, 'roller', auge(a).add(new THREE.Vector3(v.x * 0.8, -0.6, v.z * 0.8)), new THREE.Vector3(v.x * 24, 4, v.z * 24), SCHWERKRAFT, 0.4);
  SFX.faehig(lautVon(a.pos));
}
// 🦦 Muschel-Bumerang werfen (Odo hat 2 Muscheln)
function odoMuschel(a, e, dir, fehler) {
  if (!e.feuer || a.feuerT > 0 || a.muscheln <= 0) return;
  a.muscheln--; a.feuerT = a.def.feuerrate; a.rueckstoss = 1; a.unsichtbar = 0;
  const dd = streue(dir, fehler), pr = neuesProjektil(a, 'muschel', auge(a).addScaledVector(dd, 0.6), dd.multiplyScalar(26), 0, 0.3);
  pr.raus = true; pr.getroffen = new Set(); SFX.odo(lautVon(a.pos));
}
function muschelFlug(p, dt) {
  const q = p.q, zurueck = () => { if (q.held === 'odo') q.muscheln = Math.min(2, q.muscheln + 1); };
  if (!q.lebt || p.t > 4) { p.weg = true; zurueck(); return; }
  if (p.raus) {
    const schritt = p.vel.length() * dt, d = p.vel.clone().normalize(), t = strahl(p.pos, d, schritt + p.r, q.team);
    if ((t.art && t.art !== 'held') || p.t > 0.62) {
      if (t.art === 'turm') turmTreffer(t.zone, 35, q); else if (t.art === 'schild') schildTreffer(t.held, 35, q); else if (t.art === 'kuppel') kuppelTreffer(t.zone, 35, q);
      p.raus = false; p.getroffen.clear();
    } else p.pos.addScaledVector(p.vel, dt);
  } else {
    const v = brust(q).sub(p.pos), l = v.length();
    if (l < 1.2) { p.weg = true; zurueck(); return; }
    p.vel.copy(v.normalize().multiplyScalar(30)); p.pos.addScaledVector(p.vel, dt);
  }
  for (const h of feinde(q)) if (!p.getroffen.has(h) && brust(h).distanceTo(p.pos) < 0.9 + h.def.radius) { p.getroffen.add(h); schaden(h, 35, q); funke(brust(h), 0x46b4ff, 5); }
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 🍃 Heil-Blatt sucht sich seinen Freund
function blattFlug(p, dt) {
  if (p.t > 3) { p.weg = true; return; }
  const z = p.ziel;
  if (z && z.lebt && z !== p.q) {
    const v = brust(z).sub(p.pos), l = v.length();
    if (l < 0.8 + z.def.radius) { heilen(z, 14, p.q); funke(brust(z), 0x9be36b, 3); p.weg = true; return; }
    p.vel.lerp(v.normalize().multiplyScalar(32), Math.min(1, dt * 6));
  } else for (const h of freunde(p.q)) if (h !== p.q && brust(h).distanceTo(p.pos) < 0.9 + h.def.radius) { heilen(h, 14, p.q); funke(brust(h), 0x9be36b, 3); p.weg = true; return; }
  const schritt = p.vel.length() * dt, t = strahl(p.pos, p.vel.clone().normalize(), schritt + p.r, p.q.team);
  if (t.art && t.art !== 'held' && t.art !== 'schild' && t.art !== 'kuppel') { p.weg = true; funke(t.punkt, 0x9be36b, 2); return; }
  p.pos.addScaledVector(p.vel, dt);
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 💥 Hasis Anzug läuft los und explodiert
function mechFlug(p, dt) {
  p.vel.y -= SCHWERKRAFT * dt;
  for (const ax of ['x', 'z']) { const n = p.pos.clone(); n[ax] += p.vel[ax] * dt; if (frei(n.x, n.z, p.pos.y - p.r, p.r)) p.pos[ax] = n[ax]; else p.vel[ax] = 0; }
  p.pos.y += p.vel.y * dt;
  const b = bodenUnterPunkt(new THREE.Vector3(p.pos.x, p.pos.y - p.r, p.pos.z));
  if (p.pos.y - p.r <= b) { p.pos.y = b + p.r; p.vel.y = 0; p.vel.x *= 0.97; p.vel.z *= 0.97; }
  if (Math.random() < dt * 14) { fxStumm++; funke(p.pos.clone().setY(p.pos.y + 0.8), Math.random() < 0.5 ? 0xff2a2a : 0xffe066, 2); fxStumm--; }
  if (p.t > 3) {
    const pos = p.pos.clone(); p.weg = true;
    SFX.bumm(Math.min(1, lautVon(pos) * 2)); effektKugel(pos, 15, 0xff8ac0, 0.6); ringEffekt(pos.clone().setY(pos.y - 0.6), 16, 0xff8ac0);
    for (const h of feinde(p.q)) { const l = brust(h).distanceTo(pos); if (l < 15 && sicht(pos.clone().setY(pos.y + 0.5), brust(h))) schaden(h, 600 - 420 * l / 15, p.q); }
    for (const z of spiel.zonen) if (z.art === 'turm' && z.team !== p.q.team && turmKopf(z).distanceTo(pos) < 15) turmTreffer(z, 800, p.q);
    for (const h of spiel.helden) if (h.istSpieler && h.pos.distanceTo(pos) < 30) pers(h, 'wackeln', 0.6);
    return;
  }
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 🔔 Schutzglöckchen: Freunde kurz unverwundbar, alles Schlimme weg, ein bisschen heilen
function glockenEffekt(pos, q) {
  ringEffekt(pos.clone().setY(pos.y + 0.1), 4.5, 0xffd23f); effektKugel(pos, 4.5, 0xffe066, 0.35); SFX.glocke(lautVon(pos));
  for (const h of freunde(q)) {
    if (brust(h).distanceTo(pos) > 4.5 + h.def.radius) continue;
    h.unsterblich = Math.max(h.unsterblich, 0.9);
    h.betaeubt = h.gefangen = h.gehackt = h.schlafT = h.heilVerbot = h.verlangsamt = h.gefesselt = h.brennt = 0;
    heilen(h, 80, q); funke(brust(h), 0xffe066, 10);
  }
}
// 🥫/💣 Dose und Hüpfgranate explodieren
function doseKnall(p, pos) {
  if (p.art === 'huepf') {
    explosion(pos, 3.2, 110, 40, p.q, 0x8aff6a);
    for (const h of feinde(p.q)) if (brust(h).distanceTo(pos) < 3.6) wegstossen(h, pos, 9, 6);
  } else explosion(pos, 2.6, 85, 30, p.q, 0xffa040);
  p.weg = true;
}
// 🧨 Feuerdynamit (angeschossen = größerer Knall)
function dynamitKnall(p, pos, gross = false) {
  const r = gross ? 4.2 : 3;
  explosion(pos, r, gross ? 90 : 60, 25, p.q, 0xff5a1a); ringEffekt(pos.clone().setY(pos.y + 0.1), r, 0xff7a1a);
  for (const h of feinde(p.q)) if (brust(h).distanceTo(pos) < r + 0.5) { h.brennt = 4; h.brennVon = p.q; }
  p.weg = true;
}
// nächster verletzter Freund, falls man auf keinen zielt
function naechsterFreund(a, dir) {
  let best = null, wert = 1;
  for (const h of freunde(a)) {
    if (h === a || h.pos.distanceTo(a.pos) > 25) continue;
    const r = h.hp / maxHp(h); if (r < wert && sicht(auge(a), brust(h))) { wert = r; best = h; }
  }
  return best;
}
// Freund in Blickrichtung – auch hinter Wänden
function zielFreundWand(a, dir, max) {
  const o = auge(a); let bester = 0.3, z = null;
  for (const h of freunde(a)) {
    if (h === a) continue;
    const v = brust(h).sub(o), l = v.length(); if (l > max) continue;
    const w = Math.acos(clamp(v.dot(dir) / l, -1, 1)); if (w < bester) { bester = w; z = h; }
  }
  return z;
}
// =====================================================================
//  🆕 HELFER FÜR WANDA UND WASSO (v10)
// =====================================================================
// 🐺 Großschwert-Combo: Hieb, Hieb, großer Rundumschlag
function wandaHieb(a, dir) {
  const heul = a.heulen > 0, dritter = a.combo === 2;
  a.feuerT = a.def.feuerrate * (1 - a.jagd * 0.07) * (dritter ? 1.3 : 1);
  a.schwingT = 0.25; a.unsichtbar = 0; SFX.schwert(lautVon(a.pos)); if (dritter) SFX.wanda(lautVon(a.pos));
  const v = flachVor(a), weite = (heul ? 5.5 : 4.2) * Math.max(1, gr(a)), s = (dritter ? 85 : 55) * (heul ? 1.4 : 1);
  let treffer = 0;
  for (const h of feinde(a)) {
    const dx = h.pos.x - a.pos.x, dz = h.pos.z - a.pos.z, l = Math.hypot(dx, dz);
    if (l < weite + h.def.radius && (dx * v.x + dz * v.z) / (l || 1) > (dritter ? -0.1 : 0.25) && Math.abs(h.pos.y - a.pos.y) < 2.5) {
      schaden(h, s, a); funke(brust(h), 0xffffff, 6); treffer++;
      if (dritter) wegstossen(h, a.pos, 8, 4);
      if (heul) heilen(a, s * 0.3, null);
    }
  }
  for (const z of spiel.zonen) if (z.art === 'turm' && z.team !== a.team && turmKopf(z).distanceTo(brust(a)) < weite + 0.6) turmTreffer(z, s, a);
  if (treffer) { a.jagd = Math.min(5, a.jagd + 1); a.jagdT = 3; }
  if (heul) {   // im Rudelheulen fliegt bei jedem Hieb eine kleine Mondwelle mit
    const pr = neuesProjektil(a, 'mondwelle', a.pos.clone().add(new THREE.Vector3(v.x * 0.8, 1.1 * gr(a), v.z * 0.8)), new THREE.Vector3(v.x * 30, 0, v.z * 30), 0, 1.1);
    Object.assign(pr, { dauer: 0.3, breite: 1.2, dmg: 40, getroffen: new Set() });
  }
  a.combo = (a.combo + 1) % 3;
  bogenEffekt(a);
}
// 🌙🌊 Wellen fliegen flach geradeaus und treffen jeden einmal
function welleFlug(p, dt) {
  const q = p.q;
  if (p.t > p.dauer) { p.weg = true; return; }
  p.pos.addScaledVector(p.vel, dt);
  if (!p.durch && !frei(p.pos.x, p.pos.z, p.pos.y - 0.6, 0.2)) { p.weg = true; funke(p.pos.clone(), p.art === 'mondwelle' ? 0xdfe8ff : 0x7ad4ff, 8); return; }
  for (const h of spiel.helden) {
    if (!h.lebt || h === q || p.getroffen.has(h)) continue;
    if (Math.hypot(h.pos.x - p.pos.x, h.pos.z - p.pos.z) > p.breite + h.def.radius || Math.abs(brust(h).y - p.pos.y) > 2.5) continue;
    const freund = h.team === q.team;
    if (p.art === 'mondwelle') { if (freund) continue; schaden(h, p.dmg, q); funke(brust(h), 0xdfe8ff, 8); if (q.held === 'wanda') { q.jagd = Math.min(5, q.jagd + 1); q.jagdT = 3; } }
    else if (p.art === 'schutzwelle') {
      if (freund) { heilen(h, 60, q); h.extra = Math.max(h.extra, 60); h.extraT = Math.max(h.extraT, 3); funke(brust(h), 0x7ad4ff, 8); }
      else { schaden(h, 30, q); wegstossen(h, q.pos, 14, 5); }
    } else if (p.art === 'flutwelle') {
      if (freund) { heilen(h, 150, q); funke(brust(h), 0x7ad4ff, 10); }
      else { schaden(h, 110, q); wegstossen(h, p.pos.clone().addScaledVector(p.vel, -0.2), 16, 8); h.verlangsamt = 2; }
    }
    p.getroffen.add(h);
  }
  if (p.art === 'flutwelle' && Math.random() < 0.7) { fxStumm++; funke(p.pos.clone().add(new THREE.Vector3(rnd(-3, 3), rnd(-1, 1.5), rnd(-1, 1))), 0xdff4ff, 1); fxStumm--; }
  p.mesh.position.copy(p.pos); projektilDrehen(p, dt);
}
// 🐉 Wasserkugel: Maus halten = Kugel folgt dem Fadenkreuz und wird stärker
function wassoKugel(a, e, dir, fehler, darf, dt) {
  const k = a.kugelP && !a.kugelP.weg ? a.kugelP : null;
  if (!k) a.kugelP = null;
  if (k || !e.feuer || !darf || a.feuerT > 0 || a.ladeT > 0) return;
  if (a.munition <= 0) { if (a.ladeT <= 0) { a.ladeT = a.def.nachladen; pers(a, 'laden'); } return; }
  a.munition--; a.feuerT = a.def.feuerrate; a.rueckstoss = 1; a.unsichtbar = 0;
  const dd = streue(dir, fehler), pr = neuesProjektil(a, 'wasserkugel', auge(a).addScaledVector(dd, 0.6), dd.multiplyScalar(20), 0, 0.25);
  pr.gelenkt = true; pr.kraft = 0; a.kugelP = pr; SFX.wasso(lautVon(a.pos));
}
function kugelFlug(p, dt) {
  const q = p.q;
  if (p.gelenkt && q.lebt && q.ein.feuer && p.t < 2.5) {
    const ziel = strahl(auge(q), richtung(q.yaw, q.pitch), 60, q.team).punkt;
    const v = ziel.sub(p.pos); if (v.lengthSq() > 0.5) p.vel.lerp(v.normalize().multiplyScalar(20), Math.min(1, dt * 5));
    p.kraft = Math.min(1, p.t / 1.2);
  } else p.gelenkt = false;
  const knall = pos => { const kr = p.kraft; explosion(pos, 2 + kr, 40 + 45 * kr, 15, q, 0x46c8e0); ringEffekt(pos.clone(), 2 + kr, 0x7ad4ff); p.weg = true; };
  if (p.t > 4) { knall(p.pos.clone()); return; }
  const schritt = p.vel.length() * dt, d = p.vel.clone().normalize(), t = strahl(p.pos, d, schritt + p.r * (1 + p.kraft), q.team);
  if (t.art) { if (t.art === 'schild') schildTreffer(t.held, 50, q); if (t.art === 'kuppel') kuppelTreffer(t.zone, 50, q); knall(t.punkt.clone().addScaledVector(d, -0.2)); return; }
  p.pos.addScaledVector(p.vel, dt);
  p.mesh.position.copy(p.pos); p.mesh.scale.setScalar(1 + p.kraft * 0.8); projektilDrehen(p, dt);
}
// 🪼 Lumi: links Heilnebel (kostet Energie), rechts Nesselstrahl (saugt Gegnern Leben aus, gibt Energie)
function lumiHaende(a, e, dir, dt) {
  const d = a.def, o = auge(a);
  const kannHand = a.blubbern <= 0;
  if (kannHand && e.feuer && a.munition > 0) {
    a.munition = Math.max(0, a.munition - 18 * dt);
    a.nebelT -= dt;
    if (a.nebelT <= 0) {
      a.nebelT = 0.1;
      for (const h of freunde(a)) {
        if (h === a) continue;
        const v = brust(h).sub(o), l = v.length();
        if (l < 15 && v.dot(dir) / (l || 1) > 0.88 && sicht(o, brust(h))) heilen(h, 7, a);
      }
      nebelEffekt(a);
      if (Math.random() < 0.4) SFX.lumi(lautVon(a.pos));
    }
  } else if (!e.rmb) a.munition = Math.min(d.munition, a.munition + 7 * dt);
  let z = null;
  if (kannHand && e.rmb) {
    z = a.nesselZiel;
    if (z && (!z.lebt || z.unsichtbar > 0 || z.pos.distanceTo(a.pos) > 20 || !sicht(o, brust(z)))) z = null;
    if (!z) {
      let bester = 0.25;
      for (const h of feinde(a)) {
        if (h.unsichtbar > 0) continue;
        const v = brust(h).sub(o), l = v.length(); if (l > 18) continue;
        const w = Math.acos(clamp(v.dot(dir) / l, -1, 1));
        if (w < bester && sicht(o, brust(h))) { bester = w; z = h; }
      }
    }
    if (z) {
      a.nesselT -= dt;
      if (a.nesselT <= 0) { a.nesselT = 0.2; schaden(z, 11, a); heilen(a, 6, a); a.munition = Math.min(d.munition, a.munition + 4); }
    }
  }
  a.nesselZiel = z;
  a.heilZiel = z;   // damit der Strahl gezeichnet wird
}
function nebelEffekt(a) {
  fx('ne', a.id);
  const dir = richtung(a.yaw, a.pitch), o = auge(a).add(new THREE.Vector3(0, -0.25, 0)).addScaledVector(dir, 0.6);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(funkenGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe066 : 0xff8de0, transparent: true }));
    m.scale.setScalar(rnd(2, 4)); m.position.copy(o);
    const v = streue(dir, 0.18).multiplyScalar(rnd(12, 18));
    effekt(m, 0.7, (ef, k, dt) => { m.position.addScaledVector(v, dt); m.material.opacity = 0.7 * (1 - k); m.scale.setScalar(2 + k * 8); });
  }
}
function erdspiesse(a) {
  const v = flachVor(a), start = a.pos.clone();
  let laenge = 0;
  while (laenge < 12 && frei(start.x + v.x * (laenge + 0.5), start.z + v.z * (laenge + 0.5), start.y, 0.3)) laenge += 0.5;
  erdspiesseEffekt(start, v, laenge);
  SFX.greta(lautVon(a.pos)); SFX.bumm(lautVon(a.pos) * 0.5);
  for (const h of feinde(a)) {
    const dx = h.pos.x - start.x, dz = h.pos.z - start.z, t = clamp(dx * v.x + dz * v.z, 0, laenge);
    const quer = Math.hypot(dx - v.x * t, dz - v.z * t);
    if (quer < 1.6 && Math.abs(h.pos.y - start.y) < 3) { schaden(h, 50, a); h.vel.y = 9; h.amBoden = false; }
  }
}
function erdspiesseEffekt(start, v, laenge) {
  fx('es', v3(start), rd(v.x), rd(v.z), laenge);
  for (let i = 1; i * 2.2 <= laenge + 0.5; i++) {
    const p = new THREE.Vector3(start.x + v.x * i * 2.2, start.y, start.z + v.z * i * 2.2);
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.4, 6), toon(0x8a8478, { flatShading: true, transparent: true }));
    m.position.copy(p);
    effekt(m, 1.1, (e, k) => { const h = k < 0.2 ? k / 0.2 : k > 0.75 ? (1 - k) / 0.25 : 1; m.scale.set(1, Math.max(0.01, h), 1); m.position.y = p.y + 1.2 * h - 0.1; });
  }
}
function streue(dir, s) {
  if (s <= 0) return dir.clone();
  return new THREE.Vector3(dir.x + rnd(-s, s), dir.y + rnd(-s, s), dir.z + rnd(-s, s)).normalize();
}
function hitscan(a, dir, dmg, reichweite, kopfMal) {
  const o = auge(a), t = strahl(o, dir, reichweite, a.team);
  let s = dmg;
  if (a.held === 'bruno' && t.dist > 10) s *= clamp(1 - (t.dist - 10) / 25, 0.35, 1);
  if (t.art === 'held') schaden(t.held, s * (t.kopf ? kopfMal : 1), a, t.kopf);
  else if (t.art === 'schild') schildTreffer(t.held, s, a);
  else if (t.art === 'turm') turmTreffer(t.zone, s, a);
  else if (t.art === 'kuppel') kuppelTreffer(t.zone, s, a);
  if (a.held === 'lola') for (const p of spiel.projektile) {   // 🧨 eigenes Dynamit anschießen = BUMM!
    if (p.art !== 'dynamit' || p.q !== a || p.weg) continue;
    const v = p.pos.clone().sub(o), along = v.dot(dir);
    if (along > 0 && along < t.dist && v.addScaledVector(dir, -along).length() < 0.7) dynamitKnall(p, p.pos.clone(), true);
  }
  const start = a === ich ? waffenSpitze() : o.clone().addScaledVector(richtung(a.yaw + 0.3, a.pitch - 0.2), 0.5);
  const farbe = { nox: 0xc9a6ff, bea: 0xffe066, rolli: 0x46e6ff, toni: 0xffb040, walter: 0xf2e2b0, nora: 0xff6ad5, graf: 0xd81a3a, okti: 0xc86bff, spinella: 0xd9a6ff, schildi: 0x9aff7a, hasi: 0xff8ac0, lola: 0xffd9a0, gepa: 0xffe066 }[a.held] || 0xffffff;
  linie(start, t.punkt, farbe, a.held === 'nox' || (a.held === 'spinella' && dmg > 30) || (a.held === 'lola' && dmg > 30) ? 0.3 : a.held === 'rolli' || a.held === 'nora' ? 0.09 : 0.06, a);
  if (t.art) funke(t.punkt, t.art === 'held' ? 0xff4040 : 0xffffff, 2);
}
function schildTreffer(h, s, q) {
  const sch = h.schild; sch.hp -= s;
  if (q) q.ult = Math.min(q.def.ultKosten, q.ult + s * 0.5);
  pers(q, 'treffer', false);
  if (sch.hp <= 0) { sch.hp = 0; sch.aktiv = false; sch.brechT = 5; funke(schildMitte(h), TEAMFARBE[h.team], 20); SFX.bumm(lautVon(h.pos)); }
}
function waffenSpitze() { return new THREE.Vector3(0.32, -0.3, -1.1).applyMatrix4(kamera.matrixWorld); }
function zielFreund(a, dir, max) {
  const o = auge(a); let bester = 0.35, z = null;
  for (const h of freunde(a)) {
    if (h === a) continue;
    const v = brust(h).sub(o), l = v.length(); if (l > max) continue;
    const w = Math.acos(clamp(v.dot(dir) / l, -1, 1));
    if (w < bester && sicht(o, brust(h))) { bester = w; z = h; }
  }
  return z;
}
function heilStrahl(a, an, dir, dt) {
  if (!an) { a.heilZiel = null; return; }
  if (!a.istSpieler && a.bot.patient) a.heilZiel = a.bot.patient;
  let z = a.heilZiel;
  if (z && (!z.lebt || z.pos.distanceTo(a.pos) > 18 || !sicht(auge(a), brust(z)))) z = a.heilZiel = null;
  if (!z) z = a.heilZiel = zielFreund(a, dir, 15);
  if (z) { heilen(z, 65 * dt, a); if (Math.random() < dt * 2) pers(z, 'heil'); }
}

// =====================================================================
//  GESCHOSSE & ZONEN
// =====================================================================
let naechsteProjId = 1, naechsteZonenId = 1;
function neuesProjektil(q, art, pos, vel, g, r) {
  const id = naechsteProjId++;
  fx('pn', id, art, v3(pos), v3(vel), g, r);
  const mesh = projektilMesh(art, r);
  mesh.position.copy(pos); scene.add(mesh);
  const p = { id, q, art, pos: pos.clone(), vel, g, r, t: 0, mesh, klebt: null, klebOff: null, liegt: false };
  spiel.projektile.push(p);
  return p;
}
function projektilMesh(art, r) {
  const farben = { giftnetz: 0x9a4ad8, badkugel: 0x46b4ff, xkugel: 0xffe066, energie: 0xff6ad5, kmine: 0xd8343a, stink: 0x8fae3a, euka: 0x7ed957, dorn: 0x7ed957, blitzkugel: 0xffe066, haft: 0xff8c2a, blume: 0xff77b7, blase: 0x9fe8ff, schleim: 0x8fdc3a, note: 0xc77bff, stern: 0xd9e2ec, rauch: 0x666677, frosch: 0x6cc24a, stein: 0x8a8478, magie: 0xff6ad5, schneeball: 0xf8f8ff, feuerball: 0xff7a1a, meteor: 0xff5a1a, mine: 0xffb040 };
  let mesh;
  if (art === 'stern') { mesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.08), new THREE.MeshBasicMaterial({ color: farben[art] })); const m2 = mesh.clone(); m2.rotation.y = Math.PI / 2; mesh.add(m2); }
  else if (art === 'blase') mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshBasicMaterial({ color: farben[art], transparent: true, opacity: 0.6 }));
  else if (art === 'frosch') { mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), toon(farben[art])); for (const x of [-0.18, 0.18]) { const au = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); au.position.set(x, 0.32, 0); mesh.add(au); } }
  else if (art === 'stein') mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(r), toon(farben[art], { flatShading: true }));
  else if (art === 'pfote') {   // 🐾 rosa Pfoten-Kugel
    mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb8d0 }));
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7aa8 })); b.position.set((i - 1) * r * 0.7, r * 0.7, -r * 0.5); mesh.add(b); }
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.8, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd0e0, transparent: true, opacity: 0.25, depthWrite: false })));
  }
  else if (art === 'keks') {   // 🐟 Fischkeks
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), toon(0xd8a060)); k.scale.set(1.5, 0.8, 0.5); mesh.add(k);
    const sw = new THREE.Mesh(new THREE.ConeGeometry(r * 0.7, r * 0.9, 4), toon(0xc88a48)); sw.position.x = -r * 1.6; sw.rotation.z = Math.PI / 2; sw.scale.z = 0.5; mesh.add(sw);
    const au = new THREE.Mesh(new THREE.SphereGeometry(r * 0.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3a2a1a })); au.position.set(r * 0.8, r * 0.2, -r * 0.4); mesh.add(au);
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(r * 2, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9cff70, transparent: true, opacity: 0.18, depthWrite: false })));
  }
  else if (art === 'zepter' || art === 'zepterGross') {   // 🔴 Blutkristall
    mesh = new THREE.Mesh(new THREE.OctahedronGeometry(r), new THREE.MeshBasicMaterial({ color: 0xff2a4a }));
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.8, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff6a8a, transparent: true, opacity: 0.25, depthWrite: false })));
  }
  else if (art === 'zielpfeil') mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: 0x46e6ff }));
  else if (art === 'anker') {   // ⚓ kleine Drohne mit Haken
    mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), toon(0x4a4e5a)));
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0x46e6ff })); k.position.y = 0.08; mesh.add(k);
  }
  else if (art === 'beben') { mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 1.2, 10), toon(0x8a6a3a)); const l = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, 0.03, 6, 14), new THREE.MeshBasicMaterial({ color: 0xffb13b })); l.rotation.x = Math.PI / 2; mesh.add(l); }
  else if (art === 'bomber') {   // ✈️ Bombendrohne
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.9, 4, 10), toon(0x5a6a4a)); k.rotation.x = Math.PI / 2; mesh.add(k);
    const f = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.45), toon(0x4a5a3a)); mesh.add(f);
    for (const x of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: x < 0 ? 0xff3a3a : 0x3aff6a })); l.position.set(x * 1.1, 0, 0); mesh.add(l); }
    const au = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0x46e6ff })); au.position.set(0, 0, -0.65); mesh.add(au);
  }
  else if (art === 'bombchen') mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), toon(0x2a2a30));
  else if (art === 'speer') {   // 🔱 Energiespeer
    mesh = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), toon(0xe0b040)); st.rotation.x = Math.PI / 2; mesh.add(st);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), new THREE.MeshBasicMaterial({ color: 0x9ff4ff })); sp.rotation.x = Math.PI / 2; sp.position.z = 0.9; mesh.add(sp);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9ff4ff, transparent: true, opacity: 0.25, depthWrite: false })); gl.position.z = 0.9; mesh.add(gl);
  }
  else if (art === 'lasso') mesh = new THREE.Mesh(new THREE.TorusGeometry(r * 1.6, 0.04, 6, 20), toon(0xc8a070));
  else if (art === 'qualle') {
    // 🪼 kleine leuchtende Qualle mit Tentakeln
    mesh = new THREE.Group();
    const schirm = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff8de0, transparent: true, opacity: 0.75 }));
    mesh.add(schirm);
    const kern = new THREE.Mesh(new THREE.SphereGeometry(r * 0.45, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })); kern.position.y = r * 0.25; mesh.add(kern);
    const glanz = new THREE.Mesh(new THREE.SphereGeometry(r * 2.2, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff8de0, transparent: true, opacity: 0.12, depthWrite: false })); mesh.add(glanz);
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.01, r * 2.2, 5), new THREE.MeshBasicMaterial({ color: 0xffb8ec })); t.position.set(Math.cos(w) * r * 0.6, -r * 1.1, Math.sin(w) * r * 0.6); mesh.add(t); }
  }
  else if (art === 'schneeball') mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), toon(farben[art]));
  else if (art === 'stachel' || art === 'ministachel') {   // 🐝 Stachel-Rakete (fliegt nach -Z, wird beim Fliegen ausgerichtet)
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, r * 3, 10), toon(0xffc61a)); k.rotation.x = Math.PI / 2; mesh.add(k);
    for (const z of [-0.5, 0.5]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, r * 0.5, 10), toon(0x2b2218)); st.rotation.x = Math.PI / 2; st.position.z = z * r; mesh.add(st); }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.6, r * 1.6, 10), toon(0x2b2218)); sp.rotation.x = -Math.PI / 2; sp.position.z = -r * 2.2; mesh.add(sp);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.7, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.8 })); fl.position.z = r * 1.8; mesh.add(fl);
  }
  else if (art === 'dose') { mesh = new THREE.Group(); const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 2.2, 12), toon(0xb8c0cc)); mesh.add(k); const b = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, r, 12), toon(0xd8343a)); mesh.add(b); const z2 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.3, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe066 })); z2.position.y = r * 1.3; mesh.add(z2); }
  else if (art === 'tonne') {
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, r * 2, 16), toon(0x6a7480)); k.rotation.z = Math.PI / 2; mesh.add(k);
    for (const x of [-0.7, 0, 0.7]) { const ri = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, 0.05, 6, 20), toon(0x4a525c)); ri.rotation.y = Math.PI / 2; ri.position.x = x * r; mesh.add(ri); }
    const de = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.1, 16), toon(0x8a949e)); de.rotation.z = Math.PI / 2; de.position.x = r * 1.05; mesh.add(de);
    const li = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); li.position.set(0, r + 0.05, 0); mesh.add(li); mesh.userData.licht = li;
    const lunte = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe066 })); lunte.position.set(r * 1.2, 0.2, 0); mesh.add(lunte);
  }
  else if (art === 'pfeil' || art === 'spaeh' || art === 'eukapfeil' || art === 'schlaf') {
    mesh = new THREE.Group();
    const farbe = { pfeil: 0x8a5a32, spaeh: 0x46e6ff, eukapfeil: 0x7ed957, schlaf: 0x9fb8ff }[art];
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), toon(art === 'pfeil' ? 0x8a5a32 : 0xdddddd)); st.rotation.x = Math.PI / 2; mesh.add(st);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), new THREE.MeshBasicMaterial({ color: art === 'pfeil' ? 0xd9e2ec : farbe })); sp.rotation.x = -Math.PI / 2; sp.position.z = -0.5; mesh.add(sp);
    const fe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.16), toon(art === 'pfeil' ? 0xff8a2a : farbe)); fe.position.z = 0.4; mesh.add(fe);
    if (art !== 'pfeil') { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.35 })); gl.position.z = -0.45; mesh.add(gl); }
  }
  else if (art === 'geistfuchs') {
    mesh = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.7, depthWrite: false });
    for (const x of [-1.1, 1.1]) {
      const f = new THREE.Group(); f.position.x = x; mesh.add(f);
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat); k.scale.set(0.8, 0.7, 1.6); f.add(k);
      const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mat); kopf.position.set(0, 0.4, -1.1); f.add(kopf);
      const sn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), mat); sn.rotation.x = -Math.PI / 2; sn.position.set(0, 0.32, -1.6); f.add(sn);
      for (const ox of [-0.2, 0.2]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 6), mat); o.position.set(ox, 0.85, -1.05); f.add(o); }
      const sw = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 8), mat); sw.rotation.x = Math.PI / 2 - 0.3; sw.position.set(0, 0.3, 1.5); f.add(sw);
    }
    const glanz = new THREE.Mesh(new THREE.SphereGeometry(2.4, 14, 10), new THREE.MeshBasicMaterial({ color: 0x46c8ff, transparent: true, opacity: 0.12, depthWrite: false })); mesh.add(glanz);
  }
  else if (art === 'mondwelle' || art === 'schutzwelle') {   // 🌙 Sichel-Welle
    mesh = new THREE.Group();
    const farbe = art === 'mondwelle' ? 0xdfe8ff : 0x7ad4ff;
    const b = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.85 })); b.scale.y = 0.45; b.rotation.z = 0; mesh.add(b);
    const g = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.3, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.25, depthWrite: false })); g.scale.y = 0.45; mesh.add(g);
  }
  else if (art === 'flutwelle') {   // 🌊 riesige Welle
    mesh = new THREE.Group();
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 7.5, 24, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ color: 0x46b4ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
    wand.rotation.z = Math.PI / 2; wand.scale.set(0.6, 1, 0.5); mesh.add(wand);
    const kamm = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 7.5, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); kamm.rotation.z = Math.PI / 2; kamm.position.set(0, 1.9, -0.3); mesh.add(kamm);
  }
  else if (art === 'wasserkugel') {   // 💧 Wasserkugel mit hellem Kern
    mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: 0x46c8e0, transparent: true, opacity: 0.6 })));
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.45, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff8ff })));
  }
  else if (art === 'huepf') {   // 💣 Hüpfgranate
    mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), toon(0x3a6a3a)));
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.03, 6, 20), new THREE.MeshBasicMaterial({ color: 0x9aff7a })); band.rotation.x = Math.PI / 2; mesh.add(band);
    const kap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), toon(0x2a2a30)); kap.position.y = r; mesh.add(kap);
  }
  else if (art === 'dynamit') {   // 🧨 drei rote Stangen mit Lunte
    mesh = new THREE.Group();
    for (const x of [-0.07, 0, 0.07]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.35, 10), toon(0xd8343a)); st.position.x = x; mesh.add(st); }
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.1), toon(0x5a3d22)); mesh.add(b);
    const fu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe066 })); fu.position.y = 0.24; mesh.add(fu);
  }
  else if (art === 'moehre') {   // 🥕 Möhrenrakete
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.ConeGeometry(r * 0.7, r * 3.2, 10), toon(0xff8a1a)); k.rotation.x = -Math.PI / 2; mesh.add(k);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(r * 0.25, r * 1.4, 5), toon(0x5ac83a)); b.rotation.x = Math.PI / 2 + (i - 1) * 0.4; b.position.z = r * 1.9; mesh.add(b); }
  }
  else if (art === 'nuss') {   // 🌰 Eichel
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), toon(0xb8763a)); k.scale.set(1, 1, 1.3); mesh.add(k);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x6a4422)); h.rotation.x = Math.PI / 2; h.position.z = 0.04; mesh.add(h);
  }
  else if (art === 'blatt') {   // 🍃 leuchtendes Heilblatt
    mesh = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), new THREE.MeshBasicMaterial({ color: 0x9be36b })); b.scale.set(0.6, 0.12, 1.2); mesh.add(b);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe0ff9a, transparent: true, opacity: 0.3, depthWrite: false })); mesh.add(gl);
  }
  else if (art === 'muschel') {   // 🐚 Spiral-Muschel
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 14), toon(0xffd9c0)); k.rotation.z = Math.PI / 2; mesh.add(k);
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.2 - i * 0.05, 0.035, 6, 16), toon(0xff9a8a)); t.rotation.y = Math.PI / 2; t.position.x = -0.12 + i * 0.12; mesh.add(t); }
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0x46b4ff, transparent: true, opacity: 0.18, depthWrite: false })); mesh.add(gl);
  }
  else if (art === 'gloeckchen') {   // 🔔 goldenes Glöckchen
    mesh = new THREE.Group();
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color: 0xffd23f, side: THREE.DoubleSide })); mesh.add(g);
    const kl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), toon(0xb8860b)); kl.position.y = -0.08; mesh.add(kl);
    const ba = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), new THREE.MeshBasicMaterial({ color: 0xff4a5a })); ba.position.y = 0.17; mesh.add(ba);
  }
  else if (art === 'roller') {   // 🛴 geworfener Turbo-Roller
    mesh = new THREE.Group();
    const brett = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.8), toon(0x2a2a38)); mesh.add(brett);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), toon(0xaaaaaa)); st.position.set(0, 0.4, -0.38); mesh.add(st);
    const lenk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 6), toon(0x2a2a38)); lenk.rotation.z = Math.PI / 2; lenk.position.set(0, 0.8, -0.38); mesh.add(lenk);
    for (const z of [-0.36, 0.36]) { const rad = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.035, 6, 14), toon(0x111111)); rad.rotation.y = Math.PI / 2; rad.position.set(0, -0.08, z); mesh.add(rad); }
    const licht = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.02, 0.7), new THREE.MeshBasicMaterial({ color: 0xf2b83a })); licht.position.y = -0.035; mesh.add(licht);
  }
  else if (art === 'mech') {   // 💥 leerer Hasi-Anzug, blinkt rot
    mesh = new THREE.Group();
    const k = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.0), toon(0xffb8d8)); mesh.add(k);
    const brust2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.1), toon(0xff5a9a)); brust2.position.set(0, 0.1, -0.52); mesh.add(brust2);
    for (const x of [-0.4, 0.4]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.6, 0.45), toon(0xe0a0c0)); b.position.set(x, -0.75, 0); mesh.add(b); }
    for (const x of [-0.75, 0.75]) { const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), toon(0xffb8d8)); s2.position.set(x, 0.35, 0); mesh.add(s2); }
    const glas = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.4 })); glas.position.y = 0.55; mesh.add(glas);
    const li = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); li.position.set(0, 0.25, -0.58); mesh.add(li); mesh.userData.licht = li;
  }
  else if (art === 'strudelkugel') {
    mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff6ad5 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.6, 0.06, 6, 24), new THREE.MeshBasicMaterial({ color: 0xffffff })); mesh.add(ring);
  }
  else if (art === 'feuerball' || art === 'meteor') {
    mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe07a }));
    const glut = new THREE.Mesh(new THREE.SphereGeometry(r * 1.5, 14, 10), new THREE.MeshBasicMaterial({ color: farben[art], transparent: true, opacity: 0.5, depthWrite: false })); mesh.add(glut);
  }
  else mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: farben[art] }));
  return mesh;
}
function projektilDrehen(p, dt) {
  if ((p.art === 'stachel' || p.art === 'ministachel' || p.art === 'moehre' || p.art === 'pfeil' || p.art === 'spaeh' || p.art === 'eukapfeil' || p.art === 'schlaf' || p.art === 'geistfuchs') && p.vel.lengthSq() > 0.01) p.mesh.lookAt(p.mesh.position.clone().sub(p.vel));
  if ((p.art === 'stachel' || p.art === 'ministachel' || p.art === 'moehre') && Math.random() < 0.5) { fxStumm++; funke(p.pos.clone(), 0xffa040, 1); fxStumm--; }
  if (p.art === 'geistfuchs' && Math.random() < 0.6) { fxStumm++; funke(p.pos.clone().add(new THREE.Vector3(rnd(-1.5, 1.5), rnd(-0.5, 0.8), rnd(-0.5, 0.5))), 0x9fe8ff, 1); fxStumm--; }
  if (p.art === 'dose') { p.mesh.rotation.x += dt * 9; p.mesh.rotation.z += dt * 4; }
  if (p.art === 'tonne') { const v = Math.hypot(p.vel.x, p.vel.z); if (v > 0.2) p.mesh.rotation.y = Math.atan2(p.vel.x, p.vel.z) + Math.PI / 2; p.mesh.children[0].rotation.x += v * dt / 0.6; if (p.mesh.userData.licht) p.mesh.userData.licht.visible = Math.sin(p.t * 14) > 0; }
  if (p.art === 'strudelkugel') p.mesh.rotation.y += dt * 8;
  if (p.art === 'muschel') p.mesh.rotation.y += dt * 25;
  if ((p.art === 'mondwelle' || p.art === 'schutzwelle' || p.art === 'flutwelle') && p.vel.lengthSq() > 0.01) p.mesh.lookAt(p.mesh.position.clone().sub(p.vel));
  if (p.art === 'wasserkugel') p.mesh.children[1].position.set(Math.sin(p.t * 9) * 0.06, Math.cos(p.t * 7) * 0.06, 0);
  if (p.art === 'blatt' || p.art === 'nuss') { p.mesh.rotation.y += dt * 12; p.mesh.rotation.z += dt * 7; }
  if (p.art === 'dynamit' || p.art === 'roller' || p.art === 'huepf') { p.mesh.rotation.x += dt * 8; p.mesh.rotation.z += dt * 3; }
  if (p.art === 'gloeckchen') p.mesh.rotation.z = Math.sin(p.t * 20) * 0.5;
  if (p.art === 'mech') { if (p.vel.lengthSq() > 0.1) p.mesh.rotation.y = Math.atan2(-p.vel.x, -p.vel.z); p.mesh.userData.licht.visible = Math.sin(p.t * (8 + p.t * 10)) > 0; p.mesh.scale.setScalar(1 + Math.max(0, p.t - 2.3) * 0.4); }
  if (p.art === 'stern') p.mesh.rotation.y += dt * 25;
  if (p.art === 'lasso') { p.mesh.rotation.x = Math.PI / 2; p.mesh.rotation.z += dt * 14; }
  if (p.art === 'keks') { p.mesh.rotation.y += dt * 6; p.mesh.rotation.z += dt * 3; }
  if (p.art === 'pfote') p.mesh.rotation.y += dt * 10;
  if (p.art === 'zepter' || p.art === 'zepterGross') { p.mesh.rotation.y += dt * 12; p.mesh.rotation.x += dt * 5; }
  if (p.art === 'beben') { p.mesh.rotation.x += dt * 8; }
  if (p.art === 'anker' && p.vel.lengthSq() > 0.01) p.mesh.lookAt(p.mesh.position.clone().add(p.vel));
  if (p.art === 'frosch') p.mesh.rotation.x += dt * 5;
  if (p.art === 'stein') { p.mesh.rotation.x += dt * 8; p.mesh.rotation.z += dt * 5; }
  if (p.art === 'qualle') { p.mesh.rotation.y += dt * 2; p.mesh.scale.set(1 + Math.sin(p.t * 6) * 0.12, 1 - Math.sin(p.t * 6) * 0.12, 1 + Math.sin(p.t * 6) * 0.12); }
  if ((p.art === 'feuerball' || p.art === 'meteor') && Math.random() < 0.5) { fxStumm++; funke(p.pos.clone(), 0xff9a3a, 1); fxStumm--; }
}
// Gast: Geschosse fliegen nur so weiter, wie der Gastgeber gesagt hat (treffen tut der Gastgeber)
function projektileGast(dt) {
  for (const p of spiel.projektile) {
    p.t += dt;
    if (p.fest) { p.mesh.scale.setScalar(1 + Math.sin(p.t * 30) * 0.3); }
    else { p.vel.y -= p.g * dt; p.pos.addScaledVector(p.vel, dt); }
    if (p.t > 6) p.weg = true;
    p.mesh.position.copy(p.pos);
    projektilDrehen(p, dt);
  }
  for (const p of spiel.projektile) if (p.weg) scene.remove(p.mesh);
  spiel.projektile = spiel.projektile.filter(p => !p.weg);
}
// 🪼 Quallenkugel: prallt von Wänden ab, heilt Freunde und zwickt Gegner in der Nähe
function quallenFlug(p, dt) {
  if (p.t > 5) { p.weg = true; funke(p.pos.clone(), 0xff8de0, 10); return; }
  const nx = p.pos.x + p.vel.x * dt, nz = p.pos.z + p.vel.z * dt;
  if (frei(nx, p.pos.z, p.pos.y - 0.4, p.r)) p.pos.x = nx; else p.vel.x *= -1;
  if (frei(p.pos.x, nz, p.pos.y - 0.4, p.r)) p.pos.z = nz; else p.vel.z *= -1;
  p.tick = (p.tick || 0) - dt;
  if (p.tick <= 0) {
    p.tick = 0.25;
    for (const h of spiel.helden) {
      if (!h.lebt || brust(h).distanceTo(p.pos) > 4.5 || !sicht(p.pos, brust(h))) continue;
      if (h.team === p.q.team) { if (h.hp < h.def.hp) { heilen(h, 18, p.q); funke(brust(h), 0xffe066, 2); } }
      else { schaden(h, 9, p.q); funke(brust(h), 0xff8de0, 2); }
    }
  }
  p.mesh.position.copy(p.pos);
  projektilDrehen(p, dt);
}
function projektileUpdate(dt) {
  for (const p of spiel.projektile) {
    p.t += dt;
    if (p.weg) continue;
    if (p.art === 'qualle') { quallenFlug(p, dt); continue; }
    if (p.art === 'pfote') { pfoteFlug(p, dt); continue; }
    if (p.art === 'keks') { keksFlug(p, dt); continue; }
    if (p.art === 'lasso') { lassoFlug(p, dt); continue; }
    if (p.art === 'zepter' || p.art === 'zepterGross') { zepterFlug(p, dt); continue; }
    if (p.art === 'zielpfeil') { zielpfeilFlug(p, dt); continue; }
    if (p.art === 'anker') { ankerFlug(p, dt); continue; }
    if (p.art === 'beben') { bebenFlug(p, dt); continue; }
    if (p.art === 'bomber') { bomberFlug(p, dt); continue; }
    if (p.art === 'bombchen') { bombchenFlug(p, dt); continue; }
    if (p.art === 'speer') { speerFlug(p, dt); continue; }
    if (p.art === 'muschel') { muschelFlug(p, dt); continue; }
    if (p.art === 'mondwelle' || p.art === 'schutzwelle' || p.art === 'flutwelle') { welleFlug(p, dt); continue; }
    if (p.art === 'wasserkugel') { kugelFlug(p, dt); continue; }
    if (p.art === 'blatt') { blattFlug(p, dt); continue; }
    if (p.art === 'mech') { mechFlug(p, dt); continue; }
    if (p.art === 'dynamit' && p.t > 2) { dynamitKnall(p, p.pos.clone()); continue; }
    if (p.art === 'tonne') { tonneFahrt(p, dt); continue; }
    if (p.art === 'geistfuchs') { geistFlug(p, dt); continue; }
    if ((p.art === 'dose' || p.art === 'huepf') && p.t > 1.6) { doseKnall(p, p.pos.clone()); continue; }
    if (p.art === 'haft') {
      if (p.klebt) { p.pos.copy(p.klebt.pos).add(p.klebOff); if (!p.klebt.lebt) p.klebt = null; }
      if (p.t > 1.4) { explosion(p.pos.clone(), 3.2, 115, 40, p.q, 0xff8c2a); p.weg = true; }
      if (p.klebt || p.liegt) { p.mesh.position.copy(p.pos); p.mesh.scale.setScalar(1 + Math.sin(p.t * 30) * 0.3); continue; }
    }
    if (p.t > 4) { p.weg = true; continue; }
    p.vel.y -= p.g * dt;
    const schritt = p.vel.length() * dt, d = p.vel.clone().normalize();
    const t = strahl(p.pos, d, schritt + p.r, p.q.team);
    // 🐨 Heilpfeil trifft auch Freunde
    if (p.art === 'gloeckchen') {
      for (const h of freunde(p.q)) if (h !== p.q && strahlZylinder(p.pos, d, h) !== null && strahlZylinder(p.pos, d, h) < schritt + p.r) { glockenEffekt(brust(h), p.q); p.weg = true; break; }
      if (p.weg) { p.mesh.position.copy(p.pos); continue; }
    }
    if (p.art === 'eukapfeil') {
      let fr = null, fd = t.art ? t.dist : schritt + p.r;
      for (const h of freunde(p.q)) { if (h === p.q) continue; const tz = strahlZylinder(p.pos, d, h); if (tz !== null && tz < fd) { fd = tz; fr = h; } }
      if (fr) { heilen(fr, 70, p.q); funke(brust(fr), 0x7ed957, 8); pers(fr, 'heil'); p.weg = true; p.mesh.position.copy(p.pos); continue; }
    }
    if (t.art) {
      const q = p.q;
      if (p.art === 'gloeckchen') { glockenEffekt(t.punkt.clone().addScaledVector(d, -0.3), q); p.weg = true; }
      else if (p.art === 'dynamit') dynamitKnall(p, t.punkt.clone().addScaledVector(d, -0.2));
      else if (p.art === 'roller') {
        const pos = t.punkt.clone().addScaledVector(d, -0.3); explosion(pos, 3, 90, 30, q, 0xf2b83a);
        for (const h of feinde(q)) if (brust(h).distanceTo(pos) < 3.5) wegstossen(h, pos, 12, 7);
        p.weg = true;
      }
      else if (t.art === 'kuppel' && p.art !== 'dose' && p.art !== 'huepf') { kuppelTreffer(t.zone, p.art === 'stachel' ? 90 : p.art === 'pfeil' ? p.dmg || 60 : 25, q); funke(t.punkt, TEAMFARBE[t.zone.team], 6); p.weg = true; }
      else if (p.art === 'stachel' || p.art === 'ministachel' || p.art === 'moehre') {
        const gross = p.art === 'stachel';
        if (t.art === 'held') schaden(t.held, gross ? 30 : 8, q);
        if (t.art === 'schild') schildTreffer(t.held, gross ? 100 : 30, q);
        else explosion(t.punkt.clone().addScaledVector(d, -0.2), gross ? 2.6 : 2, gross ? 85 : 32, gross ? 30 : 10, q, 0xffc61a);
        p.weg = true;
      } else if (p.art === 'dose' || p.art === 'huepf') {
        if (t.art === 'held' || t.art === 'schild' || t.art === 'turm' || t.art === 'kuppel') doseKnall(p, t.punkt.clone().addScaledVector(d, -0.2));
        else {   // 🥫 hüpft vom Boden und von Wänden ab
          p.pos.copy(t.punkt).addScaledVector(d, -0.05);
          if (t.punkt.y <= bodenUnterPunkt(t.punkt) + 0.2 && p.vel.y < 0) { p.vel.y = -p.vel.y * 0.55; p.vel.x *= 0.75; p.vel.z *= 0.75; }
          else if (!frei(p.pos.x + Math.sign(p.vel.x) * 0.3, p.pos.z, p.pos.y, 0.05)) p.vel.x *= -0.6; else p.vel.z *= -0.6;
          SFX.boing(lautVon(p.pos) * 0.5);
        }
      } else if (p.art === 'pfeil' || p.art === 'xkugel' || p.art === 'nuss') {
        const s = p.dmg || 60;
        if (t.art === 'held') schaden(t.held, s * (t.kopf ? p.kopfMal || q.def.kopfMal : 1), q, t.kopf);
        else if (t.art === 'schild') schildTreffer(t.held, s, q);
        else if (t.art === 'turm') turmTreffer(t.zone, s, q);
        funke(t.punkt, 0xffcf9a, 4); p.weg = true;
      } else if (p.art === 'eukapfeil') {
        if (t.art === 'held') schaden(t.held, q.def.schaden, q, t.kopf);
        else if (t.art === 'schild') schildTreffer(t.held, q.def.schaden, q);
        else if (t.art === 'turm') turmTreffer(t.zone, q.def.schaden, q);
        funke(t.punkt, 0x7ed957, 4); p.weg = true;
      } else if (p.art === 'schlaf') {
        if (t.art === 'held') { const z = t.held; schaden(z, 5, q); if (z.lebt && z.eisblock <= 0) { z.betaeubt = Math.max(z.betaeubt, 3.5); z.schlafT = 3.5; pers(z, 'meldung', '💤 Du bist eingeschlafen …', '#9fb8ff'); SFX.schlaf(lautVon(z.pos)); } }
        funke(t.punkt, 0x9fb8ff, 6); p.weg = true;
      } else if (p.art === 'spaeh') {
        neueZone('spaeh', t.punkt.clone().addScaledVector(d, -0.3), q); p.weg = true;
      } else if (p.art === 'energie') {
        if (t.art === 'schild') schildTreffer(t.held, 60, q); else explosion(t.punkt.clone().addScaledVector(d, -0.2), 3, 55, 20, q, 0xff6ad5);
        p.weg = true;
      } else if (p.art === 'euka') { eukaExplosion(t.punkt.clone().addScaledVector(d, -0.2), q); p.weg = true; }
      else if (p.art === 'strudelkugel') { const pos = t.punkt.clone(); pos.y = bodenUnterPunkt(pos); neueZone('strudel', pos, q); SFX.zauber(lautVon(pos)); p.weg = true; }
      else if (p.art === 'kmine') {
        const pos = t.punkt.clone().addScaledVector(d, -0.15); if (t.art !== 'wand' || pos.y < bodenUnterPunkt(pos) + 0.4) pos.y = bodenUnterPunkt(pos);
        if (q.kmine) q.kmine.t = q.kmine.life;
        q.kmine = neueZone('kmine', pos, q); p.weg = true;
      }
      else if (p.art === 'dorn' || p.art === 'note' || p.art === 'stern' || p.art === 'magie' || p.art === 'schneeball') {
        const s = q.def.schaden;
        if (t.art === 'held') schaden(t.held, s * (t.kopf ? q.def.kopfMal : 1), q, t.kopf);
        else if (t.art === 'schild') schildTreffer(t.held, s, q);
        else if (t.art === 'turm') turmTreffer(t.zone, s, q);
        funke(t.punkt, p.mesh.material.color.getHex(), p.art === 'schneeball' ? 7 : 3); p.weg = true;
      } else if (p.art === 'stein') {
        if (t.art === 'held') schaden(t.held, q.def.schaden * (t.kopf ? q.def.kopfMal : 1), q, t.kopf);
        else if (t.art === 'schild') schildTreffer(t.held, q.def.schaden * 1.3, q);
        else explosion(t.punkt, 2, 22, 8, q, 0xb8a888);
        funke(t.punkt, 0x8a8478, 8); p.weg = true;
      } else if (p.art === 'feuerball') {
        if (t.art === 'schild') schildTreffer(t.held, 90, q); else explosion(t.punkt, 3.5, 80, 25, q, 0xff7a1a);
        p.weg = true;
      } else if (p.art === 'meteor') {
        explosion(t.punkt, 6, 200, 60, q, 0xff5a1a); ringEffekt(t.punkt.clone().setY(t.punkt.y + 0.2), 7, 0xff7a1a);
        for (const h of spiel.helden) if (h.istSpieler && t.punkt.distanceTo(h.pos) < 25) pers(h, 'wackeln', 0.6);
        p.weg = true;
      } else if (p.art === 'blase') {
        if (t.art === 'held') schaden(t.held, q.def.schaden, q, t.kopf);
        if (t.art === 'schild') schildTreffer(t.held, q.def.schaden, q);
        else explosion(t.punkt, 1.6, 14, 6, q, 0x9fe8ff);
        p.weg = true;
      } else if (p.art === 'blitzkugel') {
        if (t.art === 'held') schaden(t.held, 30, q);
        if (t.art === 'schild') schildTreffer(t.held, 55, q); else explosion(t.punkt, 2.4, 40, 15, q, 0xffe066);
        p.weg = true;
      } else if (p.art === 'frosch') {
        explosion(t.punkt, 2.6, 45, 15, q, 0x6cc24a); p.weg = true;
      } else if (p.art === 'haft') {
        p.pos.copy(t.punkt).addScaledVector(d, -0.1);
        if (t.art === 'held') { p.klebt = t.held; p.klebOff = p.pos.clone().sub(t.held.pos); } else p.liegt = true;
      } else {
        const pos = t.punkt.clone(); pos.y = bodenUnterPunkt(pos);
        neueZone({ blume: 'heil', schleim: 'schleim', rauch: 'rauch', mine: 'mine', stink: 'stink', giftnetz: 'giftnetz', badkugel: 'bad' }[p.art] || 'heil', pos, q); p.weg = true;
      }
    } else p.pos.addScaledVector(d, schritt);
    p.mesh.position.copy(p.pos);
    projektilDrehen(p, dt);
  }
  for (const p of spiel.projektile) if (p.weg) { scene.remove(p.mesh); fx('pw', p.id); }
  spiel.projektile = spiel.projektile.filter(p => !p.weg);
}
function neueZone(art, pos, q, id = 0) {
  if (!id) { id = naechsteZonenId++; fx('zn', id, art, v3(pos), q.team); }
  const mesh = new THREE.Group();
  const scheibe = (r, farbe, op) => { const k = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: op, depthWrite: false })); k.rotation.x = -Math.PI / 2; mesh.add(k); };
  let r = 1.1, life = 40;
  if (art === 'heil') {
    r = 4; life = 5; scheibe(4, 0x7ed957, 0.35);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff77b7 })); b.scale.set(1, 0.4, 1); b.position.set(Math.cos(i) * 0.4, 0.15, Math.sin(i) * 0.4); mesh.add(b); }
  } else if (art === 'schleim') {
    r = 3.5; life = 4; scheibe(3.5, 0x8fdc3a, 0.55);
    for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.2, 0.4), 8, 6), new THREE.MeshBasicMaterial({ color: 0x6cc24a, transparent: true, opacity: 0.8 })); b.position.set(rnd(-2.5, 2.5), 0.05, rnd(-2.5, 2.5)); b.scale.y = 0.4; mesh.add(b); }
  } else if (art === 'rauch') {
    r = 4; life = 6;
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(1.2, 2), 10, 8), new THREE.MeshBasicMaterial({ color: 0x8a8a99, transparent: true, opacity: 0.55, depthWrite: false })); b.position.set(rnd(-2.5, 2.5), rnd(0.8, 3), rnd(-2.5, 2.5)); mesh.add(b); }
  } else if (art === 'lava') {
    r = 8; life = 5; scheibe(8, 0xff5a1a, 0.55); scheibe(5, 0xffb040, 0.4);
    for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(0.3, 0.7)), toon(0x3a2a22, { flatShading: true })); b.position.set(rnd(-7, 7), 0.1, rnd(-7, 7)); if (b.position.length() < 7.5) mesh.add(b); }
  } else if (art === 'turm' || art === 'megaturm') {
    const gross = art === 'megaturm';
    const kopf = new THREE.Group();
    const fuss = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 0.25, 12), toon(0x5a5a68)); fuss.position.y = 0.12; mesh.add(fuss);
    for (let i = 0; i < 3; i++) { const bein = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), toon(0x9aa5b4)); bein.position.set(Math.cos(i * 2.09) * 0.3, 0.45, Math.sin(i * 2.09) * 0.3); bein.rotation.set(Math.sin(i * 2.09) * 0.4, 0, -Math.cos(i * 2.09) * 0.4); mesh.add(bein); }
    const korb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.6), toon(0xe08a1e)); kopf.add(korb);
    for (const x of gross ? [-0.14, 0.14] : [0]) { const lauf = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 10), toon(0x3a3a48)); lauf.rotation.x = Math.PI / 2; lauf.position.set(x, 0.02, -0.5); kopf.add(lauf); }
    const auge2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: TEAMFARBE[q.team] })); auge2.position.set(0, 0.1, -0.31); kopf.add(auge2);
    kopf.position.y = 1.0; mesh.add(kopf);
    if (gross) mesh.scale.setScalar(1.9);
    mesh.position.copy(pos).setY(pos.y + 0.05); scene.add(mesh);
    const z = { id, art: 'turm', gross, pos: pos.clone(), q, team: q.team, t: 0, life: gross ? 10 : 30, mesh, kopf, r: 0, hp: gross ? 600 : 150, cd: 0.5, rate: gross ? 0.12 : 0.25, dmg: gross ? 14 : 9, weite: gross ? 30 : 22 };
    spiel.zonen.push(z); return z;
  } else if (art === 'kuppel') {   // 🔵 Bodos Schutzkuppel
    r = 5.5; life = 8;
    const farbe = TEAMFARBE[q.team];
    const k = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); mesh.add(k);
    const netzM = new THREE.Mesh(new THREE.SphereGeometry(r * 1.003, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: farbe, wireframe: true, transparent: true, opacity: 0.35 })); mesh.add(netzM);
    const sender = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.5, 10), toon(0x5a5a68)); sender.position.y = 0.25; mesh.add(sender);
    const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0x46e6ff })); lampe.position.y = 0.6; mesh.add(lampe);
  } else if (art === 'strudel') {   // 🌀 Noras Strudel
    r = 6; life = 3.5;
    scheibe(6, 0xff6ad5, 0.25);
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.5 + i * 1.5, 0.08, 6, 40, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0xff6ad5, transparent: true, opacity: 0.8 })); t.rotation.x = -Math.PI / 2; t.position.y = 0.3 + i * 0.4; mesh.add(t); }
    const kern = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), new THREE.MeshBasicMaterial({ color: 0x2a0a3a })); kern.position.y = 1.4; mesh.add(kern);
  } else if (art === 'stink') {   // 🤢 Willis Stinkwolke
    r = 3.5; life = 4;
    for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.8, 1.4), 10, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x8fae3a : 0x6a7a2a, transparent: true, opacity: 0.45, depthWrite: false })); b.position.set(rnd(-2.3, 2.3), rnd(0.4, 1.8), rnd(-2.3, 2.3)); mesh.add(b); }
  } else if (art === 'kmine') {   // 🧨 Willis Knallmine
    r = 0.5; life = 30;
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.4, 12), toon(0xd8343a)); k.position.y = 0.2; mesh.add(k);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 12), toon(0xffe066)); band.position.y = 0.2; mesh.add(band);
    const funkL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe066 })); funkL.position.y = 0.5; mesh.add(funkL);
  } else if (art === 'spaeh') {   // 👁️ Finas Späh-Pfeil
    r = 12; life = 8;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), toon(0xdddddd)); st.rotation.x = 0.5; mesh.add(st);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0x46e6ff })); mesh.add(gl);
    const welle = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshBasicMaterial({ color: 0x46e6ff, transparent: true, opacity: 0.12, depthWrite: false, wireframe: true })); mesh.add(welle);
    mesh.position.copy(pos); scene.add(mesh);
    const z = { id, art, pos: pos.clone(), q, team: q.team, t: 0, life, mesh, r };
    spiel.zonen.push(z); return z;
  } else if (art === 'marke') {   // 📍 Oktis Rückkehr-Klecks
    r = 0.5; life = 60;
    scheibe(0.8, 0x5a2a9a, 0.8);
    const ri = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 6, 24), new THREE.MeshBasicMaterial({ color: 0xc86bff })); ri.rotation.x = -Math.PI / 2; ri.position.y = 0.05; mesh.add(ri);
    const pf = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 8), new THREE.MeshBasicMaterial({ color: 0xc86bff })); pf.rotation.x = Math.PI; pf.position.y = 1.2; mesh.add(pf);
  } else if (art === 'giftnetz') {   // ☠️ Spinellas Giftnetz
    r = 3; life = 25;
    const mat = new THREE.MeshBasicMaterial({ color: 0xd9c8ff, transparent: true, opacity: 0.8 });
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.02, 0.02), mat); f.rotation.y = i * Math.PI / 6; f.position.y = 0.06; mesh.add(f); }
    for (const rr of [0.25, 0.5, 0.75]) { const ri = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.012, 4, 6), mat); ri.rotation.x = -Math.PI / 2; ri.position.y = 0.06; mesh.add(ri); }
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9a4ad8 })); k.position.y = 0.1; mesh.add(k);
  } else if (art === 'granate') {   // 🎯 Artillerie-Einschlag (Warnkreis + fallende Granate)
    r = 5; life = 1.7;
    scheibe(5, 0xff3a2a, 0.2);
    const ri = new THREE.Mesh(new THREE.RingGeometry(4.7, 5, 40), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); ri.rotation.x = -Math.PI / 2; ri.position.y = 0.05; mesh.add(ri);
    const gr2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.8, 4, 10), toon(0x4a5a3a)); gr2.position.y = 30; mesh.add(gr2);
  } else if (art === 'pfad') {   // 🍂 Herbstwind-Pfad
    r = 3.2; life = 10;
    scheibe(3.2, 0xffb040, 0.22);
    const farben2 = [0xff8a1a, 0xffc61a, 0xd8543a, 0x9be36b];
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 4), new THREE.MeshBasicMaterial({ color: farben2[i % 4] })); b.scale.set(0.6, 0.12, 1.1); b.position.set(rnd(-2.8, 2.8), rnd(0.1, 1.6), rnd(-2.8, 2.8)); mesh.add(b); }
  } else if (art === 'bad') {   // 🛁 Blubberbad
    r = 4.5; life = 5;
    scheibe(4.5, 0x46b4ff, 0.4);
    for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.1, 0.25), 8, 6), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.7 })); b.position.set(rnd(-3.5, 3.5), rnd(0, 1.5), rnd(-3.5, 3.5)); mesh.add(b); }
  } else if (art === 'heiligtum') {   // 🌊 Sturmflut-Heiligtum
    r = 9; life = 8;
    scheibe(9, 0x46b4ff, 0.25);
    const k = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7ad4ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })); mesh.add(k);
    for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(3 + i * 2.5, 0.08, 6, 40), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.6 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.2; mesh.add(w); }
  } else if (art === 'esel') {   // 🫏 Robo-Esel Rumpel (schießt wie ein Geschützturm)
    const blech = toon(0xc8b090), dunkel2 = toon(0x4a4a58), team2 = toon(TEAMFARBE[q.team]);
    const bauch = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.2), blech); bauch.position.y = 0.75; mesh.add(bauch);
    const streif = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 1.22), team2); streif.position.y = 0.75; mesh.add(streif);
    for (const [x, z] of [[-0.25, -0.45], [0.25, -0.45], [-0.25, 0.45], [0.25, 0.45]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 8), dunkel2); b.position.set(x, 0.27, z); mesh.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.2), dunkel2); h.position.set(x, 0.04, z); mesh.add(h); }
    const hals = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.5, 0.25), blech); hals.position.set(0, 1.05, -0.6); hals.rotation.x = 0.4; mesh.add(hals);
    const kopf2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.55), blech); kopf2.position.set(0, 1.3, -0.85); mesh.add(kopf2);
    for (const x of [-0.1, 0.1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.35, 0.1), blech); o.position.set(x, 1.6, -0.75); o.rotation.z = x * 3; mesh.add(o); const au = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0x46e6ff })); au.position.set(x * 1.2, 1.36, -1.12); mesh.add(au); }
    const schw = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.5, 6), dunkel2); schw.position.set(0, 0.85, 0.72); schw.rotation.x = -0.8; mesh.add(schw);
    const kopf = new THREE.Group(); kopf.position.y = 1.0;
    const korb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.5), dunkel2); kopf.add(korb);
    for (const x of [-0.1, 0.1]) { const lauf = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 10), toon(0x2a2a30)); lauf.rotation.x = Math.PI / 2; lauf.position.set(x, 0.02, -0.45); kopf.add(lauf); }
    mesh.add(kopf);
    mesh.position.copy(pos).setY(pos.y + 0.05); scene.add(mesh);
    const z = { id, art: 'turm', esel: true, gross: false, pos: pos.clone(), q, team: q.team, t: 0, life: 10, mesh, kopf, r: 0, hp: 900, cd: 0.6, rate: 0.11, dmg: 11, weite: 28 };
    spiel.zonen.push(z); return z;
  } else if (art === 'mine') {
    r = 2.2; life = 25;
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.18, 14), toon(0x5a5a68)); k.position.y = 0.09; mesh.add(k);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb040 })); l.position.y = 0.22; mesh.add(l);
    const m2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 14, Math.PI), toon(0xd8343a)); m2.position.y = 0.3; mesh.add(m2);
  } else {
    const k = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.08, 6, 20), new THREE.MeshBasicMaterial({ color: TEAMFARBE[q.team] }));
    k.rotation.x = -Math.PI / 2; mesh.add(k);
    for (const x of [-0.2, 0.2]) { const au = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd23f })); au.position.set(x, 0.1, 0); mesh.add(au); }
  }
  mesh.position.copy(pos).setY(pos.y + 0.05); scene.add(mesh);
  const z = { id, art, pos: pos.clone(), q, team: q.team, t: 0, life, mesh, r };
  if (art === 'kuppel') z.hp = 700;
  spiel.zonen.push(z); return z;
}
// Aussehen der neuen Zonen (läuft beim Gastgeber und bei Gästen)
const NEUE_ZONEN = ['kuppel', 'strudel', 'stink', 'kmine', 'spaeh', 'marke', 'giftnetz', 'granate', 'pfad', 'bad', 'heiligtum'];
function zoneOptik(z, dt) {
  const k = z.t / z.life;
  if (z.art === 'kuppel') { z.mesh.children[0].material.opacity = 0.14 + Math.sin(spiel.zeit * 3) * 0.04; z.mesh.children[1].rotation.y += dt * 0.3; if (k > 0.9) z.mesh.scale.setScalar(Math.max(0.01, (1 - k) * 10)); }
  else if (z.art === 'strudel') { z.mesh.children.forEach((c, i) => { if (i > 0 && i < 4) c.rotation.z += dt * (5 + i * 2); }); if (k > 0.85) z.mesh.scale.setScalar(Math.max(0.01, (1 - k) / 0.15)); }
  else if (z.art === 'stink') z.mesh.children.forEach((c, i) => { c.position.y += Math.sin(spiel.zeit * 2 + i) * dt * 0.3; c.material.opacity = 0.45 * (k > 0.8 ? (1 - k) * 5 : 1); });
  else if (z.art === 'kmine') z.mesh.children[2].visible = Math.sin(spiel.zeit * 16) > 0;
  else if (z.art === 'spaeh') { const w = (spiel.zeit * 0.8) % 1; z.mesh.children[2].scale.setScalar(0.5 + w * z.r); z.mesh.children[2].material.opacity = 0.2 * (1 - w); }
  else if (z.art === 'giftnetz') { z.mesh.visible = !ich || z.team === ich.team || Math.hypot(ich.pos.x - z.pos.x, ich.pos.z - z.pos.z) < 6; z.mesh.rotation.y += dt * 0.3; }
  else if (z.art === 'granate') { z.mesh.visible = z.t >= 0; const f = clamp(z.t / 1.5, 0, 1); z.mesh.children[1].scale.setScalar(1 - f * 0.9 + 0.1); z.mesh.children[0].material.opacity = 0.15 + f * 0.3; z.mesh.children[2].position.y = 30 * (1 - f); z.mesh.children[2].visible = f < 1; }
  else if (z.art === 'pfad') z.mesh.children.forEach((c, i) => { if (i) { c.rotation.y += dt * (2 + i % 3); c.position.y = 0.2 + ((spiel.zeit * 0.6 + i * 0.37) % 1.6); } else c.material.opacity = 0.22 * (k > 0.9 ? (1 - k) * 10 : 1); });
  else if (z.art === 'bad') z.mesh.children.forEach((c, i) => { if (i) { c.position.y = (spiel.zeit * 0.8 + i * 0.29) % 1.6; } });
  else if (z.art === 'heiligtum') { z.mesh.children.forEach((c, i) => { if (i >= 2) { const sc = 1 + ((spiel.zeit * 0.5 + i * 0.3) % 1) * 0.4; c.scale.setScalar(sc); } }); z.mesh.children[1].material.opacity = 0.1 + Math.sin(spiel.zeit * 3) * 0.04; if (k > 0.92) z.mesh.scale.setScalar(Math.max(0.01, (1 - k) / 0.08)); }
  else if (z.art === 'marke') { z.mesh.visible = !ich || z.team === ich.team; z.mesh.children[2].position.y = 1.2 + Math.sin(spiel.zeit * 4) * 0.15; }
}
// Gast: Zonen nur hübsch bewegen – was sie tun, rechnet der Gastgeber
function zonenGast(dt) {
  for (const z of spiel.zonen) {
    z.t += dt;
    if (z.art === 'heil') z.mesh.rotation.y += dt;
    else if (z.art === 'lava') { z.mesh.children[0].material.opacity = 0.45 + Math.sin(spiel.zeit * 6) * 0.15; if (z.t > z.life - 0.6) z.mesh.children.forEach(c => { if (c.material.transparent) c.material.opacity *= 0.9; }); }
    else if (z.art === 'turm') { if (z.kopfYaw !== undefined) z.kopf.rotation.y = z.kopfYaw; }
    else if (z.art === 'mine') { z.mesh.children[1].visible = z.t > 1 && Math.sin(spiel.zeit * 10) > 0; z.mesh.visible = !ich || z.team === ich.team || Math.hypot(ich.pos.x - z.pos.x, ich.pos.z - z.pos.z) < 7; }
    else if (z.art === 'rauch') { const k = z.t / z.life; z.mesh.children.forEach((c, i) => { c.material.opacity = 0.55 * (k > 0.8 ? (1 - k) * 5 : 1); c.position.y += Math.sin(spiel.zeit + i) * dt * 0.1; }); }
    else if (z.art === 'falle') z.mesh.visible = !ich || z.team === ich.team || Math.hypot(ich.pos.x - z.pos.x, ich.pos.z - z.pos.z) < 6;
    else if (NEUE_ZONEN.includes(z.art)) zoneOptik(z, dt);
    if (z.t > z.life + 3) { z.weg = true; scene.remove(z.mesh); }
  }
  spiel.zonen = spiel.zonen.filter(z => !z.weg);
}
function zonenUpdate(dt) {
  for (const z of spiel.zonen) {
    z.t += dt;
    const drin = h => Math.hypot(h.pos.x - z.pos.x, h.pos.z - z.pos.z) < z.r && Math.abs(h.pos.y - z.pos.y) < 2.5;
    if (z.art === 'heil') { for (const h of spiel.helden) if (h.lebt && h.team === z.team && drin(h)) heilen(h, 45 * dt, z.q); z.mesh.rotation.y += dt; }
    else if (z.art === 'schleim') { for (const h of spiel.helden) if (h.lebt && h.team !== z.team && drin(h)) { h.verlangsamt = 0.3; schaden(h, 12 * dt, z.q); } }
    else if (z.art === 'lava') {
      for (const h of spiel.helden) if (h.lebt && h.team !== z.team && drin(h)) schaden(h, 45 * dt, z.q);
      z.mesh.children[0].material.opacity = 0.45 + Math.sin(spiel.zeit * 6) * 0.15;
      if (z.t > z.life - 0.6) z.mesh.children.forEach(c => { if (c.material.transparent) c.material.opacity *= 0.9; });
    } else if (z.art === 'turm') {
      z.cd -= dt;
      const kopf = turmKopf(z);
      let ziel = null, best = z.weite;
      for (const h of spiel.helden) {
        if (!h.lebt || h.team === z.team || h.unsichtbar > 0) continue;
        const dd = brust(h).distanceTo(kopf);
        if (dd < best && sicht(kopf, brust(h)) && !durchRauch(kopf, brust(h))) { best = dd; ziel = h; }
      }
      if (ziel) {
        const v = brust(ziel).sub(kopf);
        z.kopf.rotation.y = Math.atan2(-v.x, -v.z);
        if (z.cd <= 0) {
          z.cd = z.rate;
          const dd = streue(v.normalize(), 0.03), t = strahl(kopf, dd, z.weite + 2, z.team);
          if (t.art === 'held') schaden(t.held, z.dmg, z.q, false); else if (t.art === 'schild') schildTreffer(t.held, z.dmg, z.q);
          linie(kopf.clone().addScaledVector(dd, 0.6 * (z.gross ? 1.9 : 1)), t.punkt, 0xffb040, 0.06);
          SFX.turm(lautVon(z.pos));
        }
      } else z.kopf.rotation.y += dt * 0.8;
      if (z.t >= z.life) funke(kopf, 0xffb040, 8);
    } else if (z.art === 'mine') {
      const scharf = z.t > 1;
      z.mesh.children[1].visible = scharf && Math.sin(spiel.zeit * 10) > 0;
      if (scharf) for (const h of spiel.helden) if (h.lebt && h.team !== z.team && Math.hypot(h.pos.x - z.pos.x, h.pos.z - z.pos.z) < z.r && Math.abs(h.pos.y - z.pos.y) < 2) {
        explosion(z.pos.clone().setY(z.pos.y + 0.4), 3, 75, 30, z.q, 0xffb040); z.t = z.life; break;
      }
      z.mesh.visible = !ich || z.team === ich.team || Math.hypot(ich.pos.x - z.pos.x, ich.pos.z - z.pos.z) < 7;
    }
    else if (z.art === 'rauch') { const k = z.t / z.life; z.mesh.children.forEach((c, i) => { c.material.opacity = 0.55 * (k > 0.8 ? (1 - k) * 5 : 1); c.position.y += Math.sin(spiel.zeit + i) * dt * 0.1; }); }
    else if (NEUE_ZONEN.includes(z.art)) {
      zoneOptik(z, dt);
      if (z.art === 'strudel') for (const h of spiel.helden) {
        if (!h.lebt || h.team === z.team || !drin(h)) continue;
        const dx = z.pos.x - h.pos.x, dz = z.pos.z - h.pos.z, l = Math.hypot(dx, dz);
        if (l > 0.6) { h.vel.x = dx / l * 7; h.vel.z = dz / l * 7; }
        h.verlangsamt = 0.3; schaden(h, 15 * dt, z.q);
      }
      if (z.art === 'stink') for (const h of spiel.helden) if (h.lebt && h.team !== z.team && drin(h)) { h.verlangsamt = 0.3; schaden(h, 16 * dt, z.q); }
      if (z.art === 'giftnetz' && z.t > 0.8) for (const h of spiel.helden) if (h.lebt && h.team !== z.team && h.pos.distanceTo(z.pos) < z.r + 0.3) {
        const gz = neueZone('stink', z.pos.clone(), z.q); gz.life = 5; z.t = z.life; pers(z.q, 'meldung', '☠️ Giftnetz ausgelöst!', '#c9a6ff'); break;
      }
      if (z.art === 'granate' && z.t >= 1.5 && !z.knall) {
        z.knall = true; explosion(z.pos.clone().setY(z.pos.y + 0.5), 5, 180, 50, z.q, 0xff5a1a);
        for (const h of spiel.helden) if (h.istSpieler && h.pos.distanceTo(z.pos) < 18) pers(h, 'wackeln', 0.3);
      }
      if (z.art === 'bad') for (const h of spiel.helden) if (h.lebt && h.team === z.team && drin(h)) heilen(h, 35 * dt, z.q);
      if (z.art === 'heiligtum') for (const h of spiel.helden) if (h.lebt && drin(h)) { if (h.team === z.team) heilen(h, 60 * dt, z.q); else h.verlangsamt = 0.3; }
    }
    else {
      for (const h of spiel.helden) if (h.lebt && h.team !== z.team && Math.hypot(h.pos.x - z.pos.x, h.pos.z - z.pos.z) < z.r + h.def.radius && Math.abs(h.pos.y - z.pos.y) < 1) {
        h.gefangen = 2; schaden(h, 50, z.q); funke(z.pos.clone().setY(0.5), TEAMFARBE[z.team], 10); z.t = z.life; SFX.bumm(lautVon(z.pos) * 0.5); break;
      }
      z.mesh.visible = !ich || z.team === ich.team || Math.hypot(ich.pos.x - z.pos.x, ich.pos.z - z.pos.z) < 6;
    }
    if (z.t >= z.life) { z.weg = true; scene.remove(z.mesh); fx('zw', z.id); }
  }
  spiel.zonen = spiel.zonen.filter(z => !z.weg);
}

// =====================================================================
//  EFFEKTE
// =====================================================================
function effekt(obj, life, upd) { scene.add(obj); spiel.effekte.push({ obj, t: 0, life, upd }); }
function linie(a, b, farbe, life, von = null) {
  fx('li', v3(a), v3(b), farbe, life, von ? von.id : 0);
  const g = new THREE.BufferGeometry().setFromPoints([a, b]);
  const m = new THREE.LineBasicMaterial({ color: farbe, transparent: true });
  effekt(new THREE.Line(g, m), life, (e, k) => { m.opacity = 1 - k; });
}
const funkenGeo = new THREE.SphereGeometry(0.06, 5, 4);
function funke(pos, farbe, n) {
  fx('fu', v3(pos), farbe, n);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(funkenGeo, new THREE.MeshBasicMaterial({ color: farbe, transparent: true }));
    m.position.copy(pos); const v = new THREE.Vector3(rnd(-4, 4), rnd(0, 5), rnd(-4, 4));
    effekt(m, 0.35, (e, k, dt) => { m.position.addScaledVector(v, dt); v.y -= 15 * dt; m.material.opacity = 1 - k; });
  }
}
function effektKugel(pos, r, farbe, life) {
  fx('ek', v3(pos), r, farbe, life);
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farbe, transparent: true }));
  m.position.copy(pos);
  effekt(m, life, (e, k) => { m.scale.setScalar(r * (0.3 + k)); m.material.opacity = 0.8 * (1 - k); });
}
function ringEffekt(pos, r, farbe) {
  fx('ri', v3(pos), r, farbe);
  const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.copy(pos);
  effekt(m, 0.7, (e, k) => { m.scale.setScalar(r * k + 0.1); m.material.opacity = 1 - k; });
}
function blaseEffekt(z) {
  fx('bl', z.id);
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.3, depthWrite: false }));
  effekt(m, 3, () => { m.position.copy(brust(z)); m.scale.setScalar(1.1 * gr(z) * z.def.skala); m.material.opacity = z.extra > 0 && z.lebt ? 0.3 : 0; });
}
function fischEffekt(von, zu) {
  fx('fi', von.id, zu.id);
  const m = new THREE.Group();
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), toon(0x7fb4d9)); k.scale.set(1, 0.6, 2); m.add(k);
  const s = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), toon(0x7fb4d9)); s.rotation.x = -Math.PI / 2; s.position.z = 0.35; m.add(s);
  effekt(m, 0.3, (e, k2) => { const a = auge(von), b = brust(zu); m.position.lerpVectors(a, b, k2); m.position.y += Math.sin(k2 * Math.PI) * 0.8; m.lookAt(b); });
}
function eisEffekt(z) {
  fx('ei', z.id);
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshToonMaterial({ color: 0xbfefff, transparent: true, opacity: 0.6, depthWrite: false }));
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffffff })));
  effekt(m, 2.6, () => { const s = z.def.skala * gr(z); m.position.set(z.pos.x, z.pos.y + 0.95 * s, z.pos.z); m.scale.set(1.3 * s, 2 * s, 1.3 * s); m.visible = z.eisblock > 0 && z.lebt && z !== ich; });
}
function sturmEffekt(a) {
  fx('st', a.id);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 8, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  const N = 300, pos = new Float32Array(N * 3), ph = [];
  for (let i = 0; i < N; i++) ph.push([rnd(0, 6.3), rnd(1, 11.5), rnd(0, 8)]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flocken = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25, transparent: true, depthWrite: false }));
  flocken.frustumCulled = false; m.add(flocken);
  effekt(m, 6, (e, k) => {
    m.position.set(a.pos.x, a.pos.y + 4, a.pos.z); m.visible = a.schneesturm > 0;
    for (let i = 0; i < N; i++) { const p = ph[i], w = p[0] + spiel.zeit * (1.5 - p[1] * 0.05); pos[i * 3] = Math.cos(w) * p[1]; pos[i * 3 + 1] = ((p[2] - spiel.zeit * 3) % 8 + 8) % 8 - 4; pos[i * 3 + 2] = Math.sin(w) * p[1]; }
    g.attributes.position.needsUpdate = true;
  });
}
function warnKreis(p, r, dauer) {
  fx('wk', v3(p), r, dauer);
  const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.4, r, 48), new THREE.MeshBasicMaterial({ color: 0xff3a1a, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.copy(p).setY(p.y + 0.06);
  const innen = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: 0xff3a1a, transparent: true, opacity: 0.2, depthWrite: false })); m.add(innen);
  effekt(m, dauer, (e, k) => { m.material.opacity = 0.5 + Math.sin(k * 40) * 0.4; innen.scale.setScalar(k); });
}
function bogenEffekt(a) {
  fx('bo', a.id);
  const m = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.4, 24, 1, -0.9, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.position.copy(brust(a)); m.rotation.set(-Math.PI / 2, 0, a.yaw + Math.PI / 2);
  effekt(m, 0.2, (e, k) => { m.material.opacity = 0.8 * (1 - k); m.rotation.z += 0.1; });
}
function blitzEffekt(pos) {
  fx('bz', v3(pos));
  const pts = []; let x = pos.x, z = pos.z;
  for (let y = 30; y > pos.y; y -= 3) { pts.push(new THREE.Vector3(x, y, z)); x += rnd(-1, 1); z += rnd(-1, 1); }
  pts.push(new THREE.Vector3(pos.x, pos.y + 1, pos.z));
  const m = new THREE.LineBasicMaterial({ color: 0xfff27a, transparent: true });
  effekt(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m), 0.3, (e, k) => { m.opacity = 1 - k; });
  fxStumm++; effektKugel(pos.clone().setY(pos.y + 1), 1.5, 0xfff27a, 0.25); fxStumm--;
}
let heilLinien = new Map(), lichtStrahlen = new Map(), feeStrahlen = new Map(), hasiFelder = new Map();
function effekteUpdate(dt) {
  for (const e of spiel.effekte) {
    e.t += dt; const k = Math.min(1, e.t / e.life); e.upd(e, k, dt);
    if (e.t >= e.life) { scene.remove(e.obj); if (e.obj.geometry && e.obj.geometry !== funkenGeo) e.obj.geometry.dispose(); if (e.obj.material) e.obj.material.dispose(); }
  }
  spiel.effekte = spiel.effekte.filter(e => e.t < e.life);
  // Heilstrahlen & Laser
  for (const a of spiel.helden) {
    let l = heilLinien.get(a);
    const laser = a.held === 'rolli' && a.lebt && a.ein.feuer && a.ladeT <= 0 && a.munition > 0 && a.rollen <= 0;
    const ziel = a.heilZiel && a.lebt ? brust(a.heilZiel) : laser ? strahl(auge(a), richtung(a.yaw, a.pitch), 18, a.team).punkt : null;
    if (ziel) {
      if (!l) { l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x9cff70, transparent: true, opacity: 0.8 })); scene.add(l); heilLinien.set(a, l); }
      l.material.color.setHex(laser ? 0x46e6ff : a.held === 'lumi' || a.held === 'okti' ? 0xc86bff : a.held === 'fee' ? (a.lied === 'heil' ? 0xffe066 : 0xff8a3a) : a.held === 'wasso' ? 0x46c8e0 : 0x9cff70);
      const von = a === ich ? waffenSpitze() : auge(a).add(new THREE.Vector3(0, -0.3, 0));
      const mitte = von.clone().add(ziel).multiplyScalar(0.5), len = von.distanceTo(ziel);
      const dick = laser ? 1.6 : 1;
      l.position.copy(mitte); l.scale.set(dick + Math.sin(spiel.zeit * 30) * 0.3, len, dick + Math.sin(spiel.zeit * 30) * 0.3);
      l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ziel.clone().sub(von).normalize());
      l.visible = true;
    } else if (l) l.visible = false;
    // 🌟 Lumis Leuchtstrahl
    let ls = lichtStrahlen.get(a);
    if (a.lichtstrahl > 0 && a.lebt) {
      if (!ls) {
        ls = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }));
        const innen = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); ls.add(innen);
        const rand = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xff8de0, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); ls.add(rand);
        scene.add(ls); lichtStrahlen.set(a, ls);
      }
      const dir = richtung(a.yaw, a.pitch), o = auge(a), len = strahlWand(o, dir, 32);
      const von = a === ich ? waffenSpitze() : o.clone().add(new THREE.Vector3(0, -0.3, 0));
      const bis = o.clone().addScaledVector(dir, len);
      ls.position.copy(von).add(bis).multiplyScalar(0.5);
      const w = 1 + Math.sin(spiel.zeit * 20) * 0.15;
      ls.scale.set(w, von.distanceTo(bis), w);
      ls.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bis.clone().sub(von).normalize());
      ls.visible = true;
    } else if (ls) ls.visible = false;
    // 🌸 Mehrfachbestäubung: ein Strahl zu jedem Freund
    let fs = feeStrahlen.get(a);
    if (a.bestaeubung > 0 && a.lebt) {
      if (!fs) { fs = []; feeStrahlen.set(a, fs); }
      const ziele = freunde(a).filter(h => h !== a && h.pos.distanceTo(a.pos) < 30 && sicht(auge(a), brust(h)));
      while (fs.length < ziele.length) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.75 })); scene.add(m); fs.push(m); }
      const von = a === ich ? waffenSpitze() : auge(a).add(new THREE.Vector3(0, -0.2, 0));
      fs.forEach((m, i) => {
        const h = ziele[i]; m.visible = !!h; if (!h) return;
        const z = brust(h); m.position.copy(von).add(z).multiplyScalar(0.5);
        m.scale.set(1 + Math.sin(spiel.zeit * 25 + i) * 0.4, von.distanceTo(z), 1 + Math.sin(spiel.zeit * 25 + i) * 0.4);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), z.clone().sub(von).normalize());
      });
      if (Math.random() < dt * 10) { fxStumm++; funke(brust(a), Math.random() < 0.5 ? 0xffe066 : 0xff9ad8, 2); fxStumm--; }
    } else if (fs) fs.forEach(m => { m.visible = false; });
    // 🛡️ Hasis Abwehrfeld
    let hf = hasiFelder.get(a);
    if (a.feldAnT > 0 && a.lebt) {
      if (!hf) { hf = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 10, 0, Math.PI * 2, 0, 0.9), new THREE.MeshBasicMaterial({ color: 0xff8ac0, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); scene.add(hf); hasiFelder.set(a, hf); }
      hf.visible = true; const dd = richtung(a.yaw, a.pitch);
      hf.position.copy(auge(a)).addScaledVector(dd, 2.5); hf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dd);
      hf.material.opacity = 0.2 + Math.sin(spiel.zeit * 20) * 0.06;
    } else if (hf) hf.visible = false;
  }
}

// =====================================================================
//  BOTS
// =====================================================================
function begehbar(cx, cz, team) {
  const c = zelle(cx, cz);
  if (c === '#' || c === 'b' || c === 'h') return false;
  if ((team === 'blau' && c === 'R') || (team === 'rot' && c === 'B')) return false;
  return true;
}
function astar(start, ziel, team) {
  const key = (x, z) => z * BREITE + x;
  if (!begehbar(ziel[0], ziel[1], team)) {
    let best = null, bd = Infinity;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const x = ziel[0] + dx, z = ziel[1] + dz;
      if (begehbar(x, z, team) && dx * dx + dz * dz < bd) { bd = dx * dx + dz * dz; best = [x, z]; }
    }
    if (!best) return null; ziel = best;
  }
  const offen = [{ x: start[0], z: start[1], g: 0, f: 0 }], von = new Map(), gK = new Map([[key(start[0], start[1]), 0]]), zu = new Set();
  while (offen.length) {
    let bi = 0; for (let i = 1; i < offen.length; i++) if (offen[i].f < offen[bi].f) bi = i;
    const n = offen.splice(bi, 1)[0], nk = key(n.x, n.z);
    if (n.x === ziel[0] && n.z === ziel[1]) {
      const pfad = [[n.x, n.z]]; let k = nk;
      while (von.has(k)) { k = von.get(k); pfad.unshift([k % BREITE, Math.floor(k / BREITE)]); }
      return pfad;
    }
    if (zu.has(nk)) continue; zu.add(nk);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const x = n.x + dx, z = n.z + dz;
      if (!begehbar(x, z, team) && !(x === start[0] && z === start[1])) continue;
      if (dx && dz && (!begehbar(n.x + dx, n.z, team) || !begehbar(n.x, n.z + dz, team))) continue;
      const g = n.g + (dx && dz ? 1.414 : 1), k = key(x, z);
      if (g < (gK.has(k) ? gK.get(k) : Infinity)) { gK.set(k, g); von.set(k, nk); offen.push({ x, z, g, f: g + Math.hypot(ziel[0] - x, ziel[1] - z) }); }
    }
  }
  return null;
}
function zufallsFeld(bedingung) {
  for (let i = 0; i < 80; i++) {
    const cx = Math.floor(rnd(1, BREITE - 1)), cz = Math.floor(rnd(1, TIEFE - 1));
    if (zelle(cx, cz) === '.' && bedingung(zellMitte(cx, cz))) return zellMitte(cx, cz);
  }
  return { x: MITTE.x, z: MITTE.z };
}
const istHeiler = a => a.def.rolle === 'Unterstützung';
function navZiel(a) {
  const B = a.bot, P = spiel.punkt, seite = a.team === 'blau' ? -1 : 1;
  const verbuendete = freunde(a).filter(h => h !== a);
  const heilerNah = verbuendete.some(h => istHeiler(h) && h.pos.distanceTo(a.pos) < 20);
  if (a.hp < a.def.hp * 0.35 && a.def.rolle !== 'Tank' && !heilerNah) B.rueckzug = true;
  if (B.rueckzug && (a.hp > a.def.hp * 0.9 || imSpawn(a))) B.rueckzug = a.hp < a.def.hp * 0.9;
  if (B.rueckzug) { const s = SPAWNS[a.team][3] || SPAWNS[a.team][0]; return zellMitte(s[0], s[1]); }
  if (P.offenT > 0) {
    if (!B.platz || B.platzArt !== 'warten') { B.platz = zufallsFeld(p => Math.abs(p.x - (P.x + seite * 14)) < 6); B.platzArt = 'warten'; }
    return B.platz;
  }
  if (spiel.modus !== 'punkt') { const w = modusBotZiel(a, true); if (w) return w; }
  if (a.held === 'nox' && spiel.modus !== 'teamkampf') {
    if (!B.platz || B.platzArt !== 'sniper') { B.platz = zufallsFeld(p => (p.x - P.x) * seite > 12 && (p.x - P.x) * seite < 26); B.platzArt = 'sniper'; }
    return B.platz;
  }
  if (istHeiler(a)) {
    const freund = verbuendete.filter(h => !istHeiler(h)).sort((x, y) => x.pos.distanceTo(P) - y.pos.distanceTo(P))[0];
    if (freund) return { x: freund.pos.x + seite * 3, z: freund.pos.z + rnd(-1, 1) };
  }
  if (spiel.modus !== 'punkt') { const w = modusBotZiel(a, false); if (w) return w; }
  if (!B.platz || B.platzArt !== 'punkt' || Math.hypot(a.pos.x - B.platz.x, a.pos.z - B.platz.z) < 1.2) {
    B.platz = zufallsFeld(p => Math.hypot(p.x - P.x, p.z - P.z) < P.r - 0.5); B.platzArt = 'punkt';
  }
  return B.platz;
}
function botDenken(a, dt) {
  const B = a.bot, e = a.ein, d = a.def, S = SKILL[spiel.schwierigkeit];
  Object.assign(e, { vx: 0, vz: 0, springen: false, feuer: false, rmb: false, shift: false, e: false, q: false, r: false });
  if (!a.lebt) { B.pfad = null; return; }
  // 🗑️ Willi lenkt seine Mülltonne zum nächsten Gegner
  if (a.tonne > 0 && a.tonneP && !a.tonneP.weg) {
    const p = a.tonneP; let best = 99, z = null;
    for (const h of feinde(a)) { const l = h.pos.distanceTo(p.pos); if (l < best) { best = l; z = h; } }
    if (z) { const dx = z.pos.x - p.pos.x, dz = z.pos.z - p.pos.z, l = Math.hypot(dx, dz) || 1; e.vx = dx / l; e.vz = dz / l; e.feuer = best < 3 || (p.t > 7 && best < 8); }
    return;
  }
  B.denkT -= dt; B.pfadT -= dt; B.reaktion -= dt; B.schildT -= dt;
  const zufall = p => Math.random() < dt * p;
  if (B.denkT <= 0) {
    B.denkT = rnd(0.18, 0.3);
    let best = Infinity, ziel = null;
    for (const h of feinde(a)) {
      if (h.unsichtbar > 0) continue;
      const dd = h.pos.distanceTo(a.pos);
      if (dd < Math.min(60, d.reichweite * 1.4 + 10) && dd < best && sicht(auge(a), brust(h)) && !durchRauch(auge(a), brust(h))) { best = dd; ziel = h; }
    }
    // keine Helden zu sehen? Dann Geschütztürme kaputtmachen
    B.turm = null;
    if (!ziel) for (const z of spiel.zonen) if (z.art === 'turm' && z.team !== a.team && turmKopf(z).distanceTo(auge(a)) < 30 && sicht(auge(a), turmKopf(z))) { B.turm = z; break; }
    if (ziel !== B.ziel) { if (ziel && !B.ziel) B.reaktion = S.reaktion * rnd(0.7, 1.3); B.ziel = ziel; B.aufKopf = a.held === 'nox' && Math.random() < 0.35; }
    // Heiler suchen Verletzte
    B.patient = null;
    if (['kiki', 'rolli', 'rocky', 'pia', 'lumi', 'nora', 'fee', 'koko', 'eiko', 'odo', 'schildi', 'wasso', 'mimi', 'dorian'].includes(a.held)) {
      let schlimm = a.held === 'rolli' || a.held === 'nora' ? 0.5 : 0.97;
      for (const h of freunde(a)) {
        if (h === a && a.held !== 'rolli' && a.held !== 'nora' && a.held !== 'schildi') continue;
        const q = h.hp / h.def.hp;
        if (q < schlimm && h.pos.distanceTo(a.pos) < (a.held === 'rocky' ? 10 : 15) && sicht(auge(a), brust(h))) { schlimm = q; B.patient = h; }
      }
    }
    const nz = navZiel(a);
    if (!B.navZiel || Math.hypot(nz.x - B.navZiel.x, nz.z - B.navZiel.z) > 2 || B.pfadT <= 0) {
      B.navZiel = nz; B.pfad = astar(zelleVon(a.pos), zelleVon(nz), a.team); B.pfadI = 1; B.pfadT = 1.5;
    }
    if (a.pos.distanceTo(B.altPos) < 0.3 && B.pfad && B.pfadI < B.pfad.length) { B.steckT += 0.25; if (B.steckT > 1) { e.springen = true; B.pfadT = 0; B.steckT = 0; } } else B.steckT = 0;
    B.altPos.copy(a.pos);
  }
  // Laufen
  let mx = 0, mz = 0;
  if (B.pfad && B.pfadI < B.pfad.length) {
    const wp = B.pfadI === B.pfad.length - 1 ? B.navZiel : zellMitte(...B.pfad[B.pfadI]);
    const dx = wp.x - a.pos.x, dz = wp.z - a.pos.z, l = Math.hypot(dx, dz);
    if (l < (B.pfadI === B.pfad.length - 1 ? 0.6 : 1.2)) B.pfadI++;
    else { mx = dx / l; mz = dz / l; }
  }
  const ziel = B.ziel && B.ziel.lebt ? B.ziel : null;
  let dist = 99;
  if (ziel) {
    const dx = ziel.pos.x - a.pos.x, dz = ziel.pos.z - a.pos.z, l = Math.hypot(dx, dz) || 1; dist = l;
    const s = Math.sin(spiel.zeit * B.strafe + a.id * 1.7);
    if (a.held === 'nox' && l > 12) { mx *= 0.2; mz *= 0.2; }
    mx += -dz / l * s * 0.8; mz += dx / l * s * 0.8;
    const ran = { bruno: 6, rolli: 8, greta: 7, walter: 6, lumi: 12, kai: a.klingen > 0 ? 2 : 9, bodo: 5, nora: 10, graf: 6, okti: 12, willi: 18, hasi: a.mech ? 9 : 14, gepa: 10, odo: 12, spinella: 30, lola: 22, schildi: 18, wanda: 2.5, wasso: 14, ringo: 20, mimi: 15, sira: 24, dorian: 16, zora: 12 }[a.held];
    if (ran && l > ran) { mx += dx / l * 0.7; mz += dz / l * 0.7; }
    if (zufall(0.35)) e.springen = true;
  }
  const ml = Math.hypot(mx, mz); if (ml > 0.01) { e.vx = mx / Math.max(1, ml); e.vz = mz / Math.max(1, ml); }
  // Zielen
  let zielPunkt = null, heilModus = false;
  B.feeZiel = null;
  if (['kiki', 'lumi', 'fee', 'koko', 'eiko', 'mimi', 'dorian'].includes(a.held) && B.patient && B.patient.lebt && (!ziel || B.patient.hp / B.patient.def.hp < 0.75 || a.held === 'fee') && (a.held !== 'lumi' || a.munition > 5)) { zielPunkt = brust(B.patient); heilModus = true; B.feeZiel = B.patient; }
  else if (a.held === 'fee') {   // 🦋 niemand verletzt? Dann einen kämpfenden Freund stärker machen
    const k = freunde(a).filter(h => h !== a && h.bot && h.bot.ziel && h.pos.distanceTo(a.pos) < 16 && sicht(auge(a), brust(h)))[0] || freunde(a).filter(h => h !== a && h.istSpieler && h.pos.distanceTo(a.pos) < 16)[0];
    if (k) { zielPunkt = brust(k); B.feeZiel = k; heilModus = true; }
  }
  else if (ziel) zielPunkt = B.aufKopf ? kopfMitte(ziel) : brust(ziel);
  else if (B.turm && !B.turm.weg && B.turm.t < B.turm.life) { zielPunkt = turmKopf(B.turm); dist = zielPunkt.distanceTo(a.pos); }
  if (zielPunkt) {
    const o = auge(a), v = zielPunkt.clone().sub(o);
    if (['kiki', 'fritzi', 'pia', 'willi'].includes(a.held) && !heilModus) v.y += v.length() * (a.held === 'willi' ? 0.07 : 0.04); // Bogenschuss
    if (a.held === 'fina' && !heilModus) v.y += v.length() * 0.015;
    if (a.held === 'bella' && !heilModus && ziel) v.y -= 0.9;   // auf die Füße zielen (Explosion!)
    if (a.held === 'greta') v.y += v.length() * 0.06;
    const wunschYaw = Math.atan2(-v.x, -v.z), wunschPitch = Math.atan2(v.y, Math.hypot(v.x, v.z));
    let dy = wunschYaw - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    const dreh = S.drehen * dt;
    a.yaw += clamp(dy, -dreh, dreh); a.pitch += clamp(wunschPitch - a.pitch, -dreh, dreh);
    const fehler = Math.abs(dy) + Math.abs(wunschPitch - a.pitch);
    if (heilModus) {
      if (fehler < 0.4) { if (a.held === 'lumi' || a.held === 'koko' || a.held === 'eiko' || a.held === 'mimi' || a.held === 'dorian') e.feuer = true; else if (a.held === 'fee') { if (B.patient && B.feeZiel === B.patient) e.feuer = true; else e.rmb = true; } else e.rmb = true; }
      if (a.held === 'fee' && B.feeZiel && B.feeZiel.pos.distanceTo(a.pos) > 13 && a.cd.shift <= 0) e.shift = true;
    }
    else if (B.reaktion <= 0) {
      if (a.held === 'nox') { if (fehler < 0.05 && zufall(2.5)) e.feuer = true; }
      else if (a.held === 'bruno') { if (fehler < 0.2 && dist < 20) e.feuer = true; }
      else if (a.held === 'rolli') { if (fehler < 0.15 && dist < 18) e.feuer = true; }
      else if (a.held === 'kai' && a.klingen > 0) { if (dist < 3.5) e.feuer = true; }
      else if (a.held === 'walter') { if (fehler < 0.2 && dist < 15) e.feuer = true; }
      else if (a.held === 'lumi') { if (fehler < 0.3 && dist < 18) e.rmb = true; }
      else if (a.held === 'bodo') { if (fehler < 0.5 && dist < (a.wut > 0 ? 4.5 : 9)) e.feuer = true; }
      else if (a.held === 'nora') { if (fehler < 0.2 && dist < 14) e.feuer = true; }
      else if (a.held === 'graf') { if (fehler < 0.25 && dist < 16) e.feuer = true; }
      else if (a.held === 'fina') { if (fehler < 0.1 || a.spannung > 0) e.feuer = a.spannung < 0.72; }
      else if (a.held === 'fee') { /* Fee kämpft nicht */ }
      else if (a.held === 'eiko') { if (fehler < 0.12 && dist < 35) e.rmb = true; }
      else if (a.held === 'wanda') { if (dist < 4.8) e.feuer = true; }
      else if (a.held === 'wasso') { if (fehler < 0.35 && dist < 40) e.feuer = true; }
      else if (a.held === 'spinella') { if (dist > 14) { e.rmb = true; if (a.ladung > 0.8 && fehler < 0.08) e.feuer = true; } else if (fehler < 0.15) e.feuer = true; }
      else if (a.held === 'lola') { if (dist > 15) { e.rmb = true; if (fehler < 0.08) e.feuer = true; } else if (fehler < 0.15) e.feuer = true; }
      else if (a.held === 'odo') { if (fehler < 0.2 && dist < 17) e.feuer = true; }
      else if (a.held === 'hasi') { if (fehler < 0.25 && dist < (a.mech ? 14 : 35)) e.feuer = true; }
      else if (fehler < 0.15) e.feuer = true;
      // Fähigkeiten
      switch (a.held) {
        case 'bea':
          if (dist < 25 && zufall(0.3)) e.rmb = true;
          if (dist < 14 && zufall(0.25)) e.e = true;
          if (dist < 18 && zufall(0.3)) { e.shift = true; const s = Math.random() < 0.5 ? 1 : -1; e.vx = -v.z / v.length() * s; e.vz = v.x / v.length() * s; }
          break;
        case 'bruno':
          if (B.schildT <= 0 && a.hp < d.hp * 0.85 && a.schild.hp > 250 && zufall(0.8)) B.schildT = rnd(1.5, 3);
          if (dist < 9 && zufall(0.4)) e.shift = true;
          if (a.hp < d.hp * 0.6 && zufall(0.5)) e.e = true;
          break;
        case 'rolli':
          if (dist < 6 && zufall(0.6)) e.e = true;
          if (dist < 10 && zufall(0.1)) e.shift = true;
          break;
        case 'fritzi':
          if (dist < 10 && zufall(0.5)) e.rmb = true;
          if (zufall(0.15)) e.shift = true;
          if (dist < 22 && zufall(0.2)) e.e = true;
          break;
        case 'kai':
          if (dist < 10 && zufall(0.35)) e.shift = true;
          if (a.hp < d.hp * 0.5 && zufall(0.6)) e.rmb = true;
          if (a.hp < d.hp * 0.35 && zufall(0.5)) e.e = true;
          break;
        case 'rocky':
          if (dist < 5 && zufall(0.6)) e.e = true;
          break;
        case 'greta':
          if (a.hp < d.hp * 0.75 && zufall(1)) e.rmb = true;
          if (dist < 15 && dist > 4 && zufall(0.3)) e.shift = true;
          if (dist < 11 && zufall(0.5)) e.e = true;
          break;
        case 'zara':
          if (dist < 25 && zufall(0.6)) e.rmb = true;
          if (dist < 30 && zufall(0.3)) e.e = true;
          if (a.hp < d.hp * 0.5 && zufall(0.5)) { e.shift = true; const s = Math.random() < 0.5 ? 1 : -1; e.vx = -v.z / v.length() * s; e.vz = v.x / v.length() * s; }
          break;
        case 'toni':
          if (a.hp < d.hp * 0.4 && zufall(0.4)) e.shift = true;
          break;
        case 'pia':
          if (a.hp < d.hp * 0.4 && zufall(0.6)) e.shift = true;
          break;
        case 'walter':
          if (dist > 5 && dist < 18 && fehler < 0.1 && zufall(0.8)) e.rmb = true;
          if (a.hp < d.hp * 0.5 && zufall(1)) e.shift = true;
          if (dist < 10 && zufall(0.25)) e.e = true;
          break;
        case 'lumi':
          if (a.hp < d.hp * 0.4 && zufall(0.8)) e.shift = true;
          if (dist < 14 && zufall(0.3)) e.e = true;
          break;
        case 'kiki': case 'nox':
          if (a.hp < d.hp * 0.45 && zufall(0.5)) e.shift = true;
          break;
        case 'bodo':
          if (a.hp < d.hp * 0.7 && a.cd.rmb <= 0 && zufall(0.6)) e.rmb = true;
          if (dist > 6 && dist < 18 && zufall(0.4)) e.shift = true;
          if (dist < 7 && zufall(0.5)) e.e = true;
          break;
        case 'nora':
          if (a.hp < d.hp * 0.85 && zufall(1)) e.rmb = true;
          if (dist < 25 && zufall(0.35)) e.e = true;
          break;
        case 'bella':
          if (a.flug > 50 && zufall(0.5)) B.schwebT = rnd(1, 2.5);
          if (dist < 6 && zufall(0.5)) e.e = true;
          if (zufall(0.12)) e.shift = true;
          break;
        case 'willi':
          if (dist < 15 && zufall(0.3)) e.shift = true;
          if (!a.kmine && dist < 16 && a.cd.rmb <= 0 && zufall(0.3)) e.rmb = true;
          break;
        case 'graf':
          if (dist < 3.5 && a.cd.rmb <= 0) e.rmb = true;
          if (a.hp < d.hp * 0.4 && zufall(0.8)) e.shift = true;
          if (dist > 10 && dist < 24 && fehler < 0.15 && zufall(0.3)) e.e = true;
          break;
        case 'fina':
          if (a.cd.rmb <= 0 && zufall(0.25)) e.rmb = true;
          if (dist < 10 && zufall(0.15)) e.shift = true;
          if (dist < 16 && a.spannung <= 0 && zufall(0.3)) e.e = true;
          break;
        case 'okti':
          if (dist < 14 && a.cd.rmb <= 0 && fehler < 0.3 && ziel && ziel.gehackt <= 0) { e.rmb = true; e.feuer = false; }
          if (a.hp < d.hp * 0.4 && zufall(0.8)) { if (a.marke) e.e = true; else e.shift = true; }
          break;
        case 'spinella':
          if (dist < 8 && a.cd.shift <= 0 && zufall(0.4)) { a.pitch = Math.max(a.pitch, 0.5); e.shift = true; }
          break;
        case 'schildi':
          if (a.panzer <= 0 && dist < 28 && a.hp > d.hp * 0.5 && zufall(0.5)) e.shift = true;
          if (dist < 16 && zufall(0.3)) e.e = true;
          if (a.hp < d.hp * 0.4 && a.feld > 30 && a.panzer <= 0) { e.rmb = true; e.feuer = false; }
          break;
        case 'hasi':
          if (a.mech && a.hp < d.hp * 0.8 && a.feld > 20 && zufall(1.5)) { e.rmb = true; e.feuer = false; }
          if (a.mech && dist > 14 && zufall(0.3)) e.shift = true;
          if (a.mech && dist < 22 && zufall(0.3)) e.e = true;
          break;
        case 'lola':
          if (dist < 6 && zufall(0.5)) e.shift = true;
          if (dist > 7 && dist < 20 && zufall(0.3)) e.e = true;
          break;
        case 'gepa':
          if (dist < 18 && fehler < 0.15 && zufall(0.4)) e.rmb = true;
          if (zufall(0.15)) e.shift = true;
          if (a.roller <= 0 && dist > 15 && zufall(0.2)) e.e = true;
          if (a.roller > 0 && dist < 12) e.e = true;
          break;
        case 'wanda':
          if (dist < 6 && a.hp < d.hp * 0.6 && a.cd.rmb <= 0 && zufall(0.8)) e.rmb = true;
          if (dist > 6 && dist < 16 && zufall(0.6)) e.shift = true;
          if (dist < 13 && fehler < 0.2 && zufall(0.3)) e.e = true;
          break;
        case 'ringo':
          if (dist < 7 && a.munition >= 3 && zufall(0.8)) e.rmb = true;
          if ((a.hp < d.hp * 0.5 || a.munition === 0) && zufall(0.5)) e.shift = true;
          if (dist < 16 && fehler < 0.15 && zufall(0.35)) e.e = true;
          break;
        case 'sira':
          if (dist < 35 && fehler < 0.2 && zufall(0.4)) e.rmb = true;
          if (dist > 22 && zufall(0.15)) e.shift = true;
          if (dist < 20 && zufall(0.3)) e.e = true;
          break;
        case 'zora':
          if (dist < 22 && zufall(0.35)) e.rmb = true;
          if ((a.hp < d.hp * 0.5 || ziel && ziel.ult >= ziel.def.ultKosten) && zufall(0.5)) e.shift = true;
          if (dist < 7 && zufall(0.4)) e.e = true;
          break;
        case 'dorian':
          if (a.hp < d.hp * 0.45 && zufall(0.6)) e.shift = true;
          break;
        case 'mimi':
          if (a.hp < d.hp * 0.4 && zufall(0.6)) e.shift = true;
          if (dist < 12 && zufall(0.3)) e.e = true;
          break;
        case 'wasso':
          if (dist < 10 && zufall(0.4)) e.e = true;
          if (a.hp < d.hp * 0.4 && zufall(0.6)) e.shift = true;
          break;
        case 'eiko':
          if (a.hp < d.hp * 0.35 && B.patient && zufall(0.6)) e.shift = true;
          break;
        case 'odo':
          if (dist < 22 && fehler < 0.2 && a.cd.rmb <= 0 && zufall(0.5)) e.rmb = true;
          if (a.hp < d.hp * 0.4 && zufall(0.8)) e.shift = true;
          if (a.otterT > 0 && a.otterT < 2.2) e.shift = true;
          break;
        case 'koko':
          if (dist < 22 && fehler < 0.1 && ziel && ziel.schlafT <= 0 && zufall(0.4)) e.shift = true;
          if (dist < 18 && zufall(0.2)) e.e = true;
          break;
      }
      // Ulti
      if (a.ult >= d.ultKosten && zufall(0.7)) {
        const nah = feinde(a).filter(h => h.pos.distanceTo(a.pos) < ({ bruno: 10, rolli: 15, kai: 12, rocky: 9, greta: 7, pia: 11, toni: 25, zara: 45, walter: 9, lumi: 22, bodo: 9, nora: 25, bella: 22, graf: 8, okti: 15, fina: 40, hasi: 12, gepa: 12, schildi: 40, lola: 22, spinella: 40, wanda: 9, wasso: 20, ringo: 30, mimi: 12, sira: 25, dorian: 14, zora: 9 }[a.held] || 30)).length;
        if (a.held === 'fee' || a.held === 'koko' || a.held === 'eiko' || a.held === 'odo') { /* eigene Regeln weiter unten */ }
        else if (a.held === 'hasi') { if ((a.mech && (nah >= 2 || a.hp < d.hp * 0.3)) || !a.mech) e.q = true; }
        else if (['spinella', 'schildi', 'lola', 'gepa', 'wanda', 'ringo', 'sira'].includes(a.held) && nah >= 1 && Math.random() < 0.3) e.q = true;
        else if (a.held === 'mimi' && nah >= 1 && Math.random() < 0.4) e.q = true;
        else if (a.held === 'wasso' && nah >= 2) e.q = true;
        else if ((a.held === 'bodo' && (nah >= 2 || a.hp < d.hp * 0.4)) || (['bella', 'willi', 'fina', 'okti'].includes(a.held) && nah >= 1 && Math.random() < 0.3)) e.q = true;
        else if (a.held === 'nox' || nah >= 2 || (a.held === 'walter' && nah >= 1 && dist < 7) || (['bea', 'fritzi', 'kai', 'zara', 'toni'].includes(a.held) && nah >= 1 && Math.random() < 0.3) || (a.held === 'greta' && nah >= 1 && a.hp < d.hp * 0.5) || (a.held === 'rolli' && a.hp < d.hp * 0.4)) e.q = true;
      }
    }
  } else {
    if (ml > 0.1) {
      const wunschYaw = Math.atan2(-mx, -mz);
      let dy = wunschYaw - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      a.yaw += clamp(dy, -4 * dt, 4 * dt);
    }
    a.pitch *= 0.95;
    if (a.munition < d.munition * 0.5 && a.held !== 'lumi') e.r = true;
    if (a.held === 'rolli' && B.navZiel && Math.hypot(B.navZiel.x - a.pos.x, B.navZiel.z - a.pos.z) > 15 && zufall(0.3)) e.shift = true;
  }
  if (a.held === 'bruno' && B.schildT > 0 && ziel) e.rmb = true;
  if (a.held === 'kiki') {
    if (B.patient && B.patient.lebt && B.patient.hp < B.patient.def.hp * 0.55 && a.cd.e <= 0 && zufall(1)) e.e = true;
    if (a.ult >= d.ultKosten && freunde(a).filter(h => h.hp < h.def.hp * 0.5 && h.pos.distanceTo(a.pos) < 25).length >= 2) e.q = true;
  }
  if (a.held === 'rolli' && B.patient && a.cd.rmb <= 0 && zufall(1.5)) { B.blaseZiel = B.patient; e.rmb = true; }
  if (a.held === 'rocky') {
    const verletzt = freunde(a).filter(h => h.hp < h.def.hp * 0.85 && h.pos.distanceTo(a.pos) < 12).length;
    const wunsch = verletzt > 0 || ziel ? 'heil' : 'tempo';
    if (a.lied !== wunsch && a.cd.rmb <= 0) e.rmb = true;
    if (verletzt >= 2 && zufall(0.4)) e.shift = true;
    if (a.ult >= d.ultKosten && freunde(a).filter(h => h.hp < h.def.hp * 0.5 && h.pos.distanceTo(a.pos) < 15).length >= 2) e.q = true;
  }
  if (a.held === 'pia') {
    B.eisZiel = null;
    if (B.patient && B.patient.lebt && B.patient.hp < B.patient.def.hp * 0.3) B.eisZiel = B.patient;
    else if (a.hp < d.hp * 0.25) B.eisZiel = a;
    if (B.eisZiel && a.cd.e <= 0 && zufall(2)) e.e = true;
    if (B.patient && B.patient.hp < B.patient.def.hp * 0.85 && a.cd.rmb <= 0) e.rmb = true;
    if (B.rueckzug && zufall(1)) e.shift = true;
    if (a.ult >= d.ultKosten && freunde(a).filter(h => h.hp < h.def.hp * 0.6 && h.pos.distanceTo(a.pos) < 12).length >= 2) e.q = true;
  }
  if (a.held === 'toni') {
    const meinTurm = spiel.zonen.some(z => z.art === 'turm' && z.q === a && !z.gross);
    if (!meinTurm && a.cd.rmb <= 0 && !imSpawn(a) && (ziel || spiel.punkt.offenT <= 0) && zufall(1)) e.rmb = true;
    if (!ziel && a.cd.e <= 0 && spiel.punkt.offenT <= 0 && Math.hypot(a.pos.x - spiel.punkt.x, a.pos.z - spiel.punkt.z) < 7 && zufall(0.3)) e.e = true;
  }
  if (a.held === 'lumi') {
    if (B.patient && B.patient.hp < B.patient.def.hp * 0.7 && a.cd.e <= 0 && zufall(0.6)) e.e = true;
    if (a.ult >= d.ultKosten && freunde(a).filter(h => h.hp < h.def.hp * 0.6 && h.pos.distanceTo(a.pos) < 20).length >= 2) e.q = true;
  }
  if ((a.held === 'nox' || a.held === 'willi') && a.cd.e <= 0 && !ziel && spiel.punkt.offenT <= 0 && zufall(0.2)) { a.pitch = -0.5; e.e = true; }
  // ---- neue Helden: Extra-Regeln ----
  if (a.held === 'bella') { B.schwebT = (B.schwebT || 0) - dt; if (B.schwebT > 0 && ziel) e.rmb = true; }
  if (a.held === 'willi' && a.kmine && !a.kmine.weg && feinde(a).some(h => h.pos.distanceTo(a.kmine.pos) < 3.5) && a.cd.rmb <= 0) e.rmb = !a.rmbAlt;
  if (a.held === 'nora' && B.patient && B.patient !== a && a.cd.shift <= 0 && zufall(1.5)) { B.blaseZiel = B.patient; e.shift = true; }
  if (a.held === 'okti' && !a.marke && a.hp > d.hp * 0.9 && !ziel && a.cd.e <= 0 && zufall(0.3)) e.e = true;
  if (a.held === 'okti' && !ziel && a.unsichtbar <= 0 && a.cd.shift <= 0 && zufall(0.1)) e.shift = true;
  if (a.held === 'fee') {
    if (a.cd.e <= 0 && spiel.helden.some(h => !h.lebt && h.team === a.team && h.pos.distanceTo(a.pos) < 7)) e.e = true;
    if (a.ult >= d.ultKosten && freunde(a).filter(h => h.hp < h.def.hp * 0.6 && h.pos.distanceTo(a.pos) < 25).length >= 2) e.q = true;
    if (a.bestaeubung > 0 && a.pos.y < bodenUnter(a) + 6) e.springen = true;
  }
  if (a.held === 'eiko') {
    if (a.cd.e <= 0 && B.patient && (B.patient.hp < B.patient.def.hp * 0.45 || B.patient.betaeubt > 0) && B.patient.pos.distanceTo(a.pos) < 15 && zufall(1)) e.e = true;
    if (B.patient && B.patient.pos.distanceTo(a.pos) > 18 && a.cd.shift <= 0 && zufall(0.5)) e.shift = true;
    if (a.ult >= d.ultKosten && freunde(a).filter(h => h.bot && h.bot.ziel && h.pos.distanceTo(a.pos) < 15).length >= 2) e.q = true;
  }
  if (a.held === 'dorian') {   // 🦡 aufladen, Drohnen schicken, Erlösung
    if (a.ladungen >= 1 && a.aufgeladen <= 0 && zufall(0.3)) e.rmb = true;
    if (B.patient && B.patient.hp < B.patient.def.hp * 0.6 && B.patient.pos.distanceTo(a.pos) < 28 && a.cd.e <= 0 && zufall(0.7)) e.e = true;
    if (a.ult >= d.ultKosten && feinde(a).filter(h => h.pos.distanceTo(a.pos) < 14).length >= 1 && freunde(a).filter(h => h.pos.distanceTo(a.pos) < 14).length >= 2) e.q = true;
  }
  if (a.held === 'mimi') {   // 🐱 in der Luft bleiben + Rettungsleine
    if (a.pos.y - bodenUnterPunkt(a.pos.clone().setY(a.pos.y + 0.5)) < 2.8) e.springen = true;
    if (!a.leine && B.patient && B.patient !== a && B.patient.hp < B.patient.def.hp * 0.4 && B.patient.pos.distanceTo(a.pos) < 20 && a.cd.rmb <= 0 && zufall(0.8)) e.rmb = true;
    if (a.leine && (a.leine.hp > a.leine.def.hp * 0.85 || a.leineT < 1)) e.rmb = true;
    if (B.patient && B.patient.hp < B.patient.def.hp * 0.6 && B.patient.pos.distanceTo(a.pos) < 14 && a.cd.e <= 0 && zufall(0.6)) { a.pitch = Math.min(a.pitch, -0.2); e.e = true; }
    if (a.ult >= d.ultKosten && a.sprintT <= 0 && zufall(0.6)) {   // 😼 auf einen Gegner in der Nähe stürzen
      const opfer = feinde(a).find(h => h.lebt && h.pos.distanceTo(a.pos) < 16 && sicht(auge(a), brust(h)));
      if (opfer) { const v = opfer.pos.clone().sub(auge(a)); a.yaw = Math.atan2(-v.x, -v.z); a.pitch = Math.atan2(v.y, Math.hypot(v.x, v.z)); e.q = true; }
    }
  }
  if (a.held === 'wasso' && B.patient && B.patient !== a && B.patient.strom <= 0 && B.patient.hp < B.patient.def.hp * 0.85 && a.cd.rmb <= 0 && B.patient.pos.distanceTo(a.pos) < 30) e.rmb = true;
  if (a.held === 'odo') {
    const verletzt = freunde(a).filter(h => h.hp < maxHp(h) * 0.6 && h.pos.distanceTo(a.pos) < 12);
    if (verletzt.length && a.cd.e <= 0 && zufall(0.8)) { a.pitch = Math.min(a.pitch, -0.4); e.e = true; }
    if (a.ult >= d.ultKosten && verletzt.length >= 2) e.q = true;
  }
  if (a.held === 'koko') {
    if (B.patient && B.patient.hp < B.patient.def.hp * 0.55 && B.patient.pos.distanceTo(a.pos) < 15 && a.cd.e <= 0 && zufall(1)) { a.pitch = Math.max(a.pitch, 0.1); e.e = true; }
    if (a.ult >= d.ultKosten) {
      B.powerZiel = freunde(a).filter(h => h !== a && h.bot && h.bot.ziel && h.pos.distanceTo(a.pos) < 35 && sicht(auge(a), brust(h)))[0] || null;
      if (B.powerZiel && zufall(0.8)) e.q = true;
    }
  }
  if (a.munition === 0 && a.held !== 'lumi') e.r = true;
}
function auseinander() {
  const hs = spiel.helden.filter(h => h.lebt);
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
    const a = hs[i], b = hs[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = a.def.radius * gr(a) + b.def.radius * gr(b);
    if (d < min && d > 1e-4 && Math.abs(a.pos.y - b.pos.y) < 1.5) {
      const p = (min - d) / 2; a.pos.x -= dx / d * p; a.pos.z -= dz / d * p; b.pos.x += dx / d * p; b.pos.z += dz / d * p;
    }
  }
}

// =====================================================================
//  SPIELER-STEUERUNG
// =====================================================================
const tasten = {}, neu = {};
const maus = { links: false, rechts: false };
let empfindlichkeit = 0.0022, wackeln = 0;
addEventListener('keydown', e => {
  if (!tasten[e.code]) neu[e.code] = true;
  tasten[e.code] = true;
  if (['Tab', 'Space'].includes(e.code) && spiel.zustand === 'spiel') e.preventDefault();
  audioStart();
});
addEventListener('keyup', e => { tasten[e.code] = false; });
addEventListener('mousedown', e => {
  audioStart();
  if (spiel.zustand !== 'spiel' || !gesperrt()) return;
  if (e.button === 0) maus.links = true;
  if (e.button === 2) maus.rechts = true;
});
addEventListener('mouseup', e => { if (e.button === 0) maus.links = false; if (e.button === 2) maus.rechts = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  if (spiel.zustand !== 'spiel' || !gesperrt() || !ich) return;
  const s = empfindlichkeit * (ich.zoom ? 0.35 : 1);
  ich.yaw -= e.movementX * s;
  ich.pitch = clamp(ich.pitch - e.movementY * s, -1.5, 1.5);
});
const gesperrt = () => !!renderer && document.pointerLockElement === renderer.domElement;
function sperren() { if (renderer) { try { const p = renderer.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ } } }
document.addEventListener('pointerlockchange', () => {
  if (!gesperrt() && spiel.zustand === 'spiel' && !$('heldwahl').classList.contains('sichtbar-wahl')) {
    spiel.pause = true; $('pause').classList.remove('versteckt');
    maus.links = maus.rechts = false;
  }
});
function leereEingabe(a) { if (a) Object.assign(a.ein, { vx: 0, vz: 0, springen: false, feuer: false, rmb: false, shift: false, e: false, q: false, r: false }); }
function spielerSteuerung() {
  const a = ich, e = a.ein;
  let f = 0, s = 0;
  if (tasten.KeyW) f += 1; if (tasten.KeyS) f -= 1; if (tasten.KeyD) s += 1; if (tasten.KeyA) s -= 1;
  const v = flachVor(a);
  let vx = v.x * f - v.z * s, vz = v.z * f + v.x * s; const l = Math.hypot(vx, vz);
  if (l > 0) { vx /= l; vz /= l; }
  Object.assign(e, { vx, vz, springen: !!tasten.Space, feuer: maus.links, rmb: maus.rechts, shift: !!neu.ShiftLeft || !!neu.ShiftRight, e: !!neu.KeyE, q: !!neu.KeyQ, r: !!neu.KeyR });
}

// =====================================================================
//  🎮 SPIELMODI (v6): Punkt erobern, Teamkampf, Robo-Schieben, Flaggenjagd
// =====================================================================
const MODI = {
  punkt: { name: 'Punkt erobern', symbol: '🎯', ziel: 'Erobert den Punkt!', warten: 15 },
  teamkampf: { name: 'Teamkampf', symbol: '⚔️', ziel: 'Als Erstes 25 Ausschaltungen!', warten: 8, zeit: 420 },
  schieben: { name: 'Robo-Schieben', symbol: '🤖', ziel: 'Schiebt den Roboter zur gegnerischen Basis!', warten: 12, zeit: 360 },
  flagge: { name: 'Flaggenjagd', symbol: '🚩', ziel: 'Klaut die Flagge der Gegner! 3 Punkte gewinnen.', warten: 10, zeit: 420 },
};
const TK_ZIEL = 25, FLAGGEN_ZIEL = 3, SCHIEBE_TEMPO = 1.25;
const anderesTeam = t => t === 'blau' ? 'rot' : 'blau';
let modusObj = null;   // 3D-Sachen des Modus (Roboter, Flaggen, Weg)

// Weg durch die Karte: von der blauen Basis über die Mitte zur roten Basis (nur flacher Boden)
function bodenWeg() {
  const frei0 = (cx, cz) => { const c = zelle(cx, cz); return c !== '#' && c !== 'b' && c !== 'h' && c !== 'B' && c !== 'R' && zellHoehe(cx, cz) === 0; };
  let start = zelleVon(MITTE);
  if (!frei0(...start)) {
    let best = null, bd = Infinity;
    for (let cz = 0; cz < TIEFE; cz++) for (let cx = 0; cx < BREITE; cx++) if (frei0(cx, cz)) { const d = (cx - start[0]) ** 2 + (cz - start[1]) ** 2; if (d < bd) { bd = d; best = [cx, cz]; } }
    start = best;
  }
  const key = (x, z) => z * BREITE + x, von = new Map([[key(...start), -1]]), schlange = [start];
  while (schlange.length) {
    const [x, z] = schlange.shift();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, k = key(nx, nz);
      if (!von.has(k) && frei0(nx, nz)) { von.set(k, key(x, z)); schlange.push([nx, nz]); }
    }
  }
  const ende = team => {
    const sp = SPAWNS[team], mx = sp.reduce((s, c) => s + c[0], 0) / sp.length, mz = sp.reduce((s, c) => s + c[1], 0) / sp.length;
    let best = null, bd = Infinity;
    for (const k of von.keys()) { const x = k % BREITE, z = Math.floor(k / BREITE), d = (x - mx) ** 2 + (z - mz) ** 2; if (d < bd) { bd = d; best = k; } }
    const weg = []; let k = best;
    while (k !== -1) { weg.push(zellMitte(k % BREITE, Math.floor(k / BREITE))); k = von.get(k); }
    return weg;   // von der Basis zur Mitte
  };
  const blau = ende('blau'), rot = ende('rot').reverse();
  const pfad = [...blau, ...rot.slice(1)];
  const laengen = [0];
  for (let i = 1; i < pfad.length; i++) laengen.push(laengen[i - 1] + Math.hypot(pfad[i].x - pfad[i - 1].x, pfad[i].z - pfad[i - 1].z));
  return { pfad, laengen, L: laengen[laengen.length - 1], mitteS: laengen[blau.length - 1] };
}
function wegPunkt(W, s) {
  s = clamp(s, 0, W.L);
  let i = 1; while (i < W.laengen.length - 1 && W.laengen[i] < s) i++;
  const a = W.pfad[i - 1], b = W.pfad[i], seg = W.laengen[i] - W.laengen[i - 1] || 1, k = (s - W.laengen[i - 1]) / seg;
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, winkel: Math.atan2(-(b.x - a.x), -(b.z - a.z)) };
}

function modusStarten(modus) {
  spiel.modus = MODI[modus] ? modus : 'punkt';
  const M = MODI[spiel.modus];
  spiel.punkt.offenT = M.warten;
  if (modusObj) scene.remove(modusObj);
  modusObj = new THREE.Group(); scene.add(modusObj);
  punktObj.g.visible = spiel.modus === 'punkt';
  const m = spiel.m = { zeit: M.zeit || 0 };
  if (spiel.modus === 'teamkampf') m.kills = { blau: 0, rot: 0 };
  if (spiel.modus === 'schieben' || spiel.modus === 'flagge') {
    m.weg = bodenWeg();
    // Wegmarkierung auf dem Boden
    const W = m.weg;
    for (let s0 = 0; s0 <= W.L; s0 += 2.5) {
      const p = wegPunkt(W, s0), f = s0 < W.mitteS ? TEAMFARBE.blau : TEAMFARBE.rot;
      const d = new THREE.Mesh(new THREE.CircleGeometry(spiel.modus === 'schieben' ? 0.28 : 0.15, 10), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.55, depthWrite: false }));
      d.rotation.x = -Math.PI / 2; d.position.set(p.x, 0.04, p.z); modusObj.add(d);
    }
  }
  if (spiel.modus === 'schieben') {
    m.s = m.weg.mitteS; m.richtung = 0;
    m.robo = baueSchiebeRobo(); modusObj.add(m.robo.g);
    for (const [team, s0] of [['blau', 0], ['rot', m.weg.L]]) {   // Ziel-Ringe
      const p = wegPunkt(m.weg, s0), r = new THREE.Mesh(new THREE.RingGeometry(2.4, 3, 40), new THREE.MeshBasicMaterial({ color: TEAMFARBE[team], side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
      r.rotation.x = -Math.PI / 2; r.position.set(p.x, 0.05, p.z); modusObj.add(r);
    }
  }
  if (spiel.modus === 'flagge') {
    m.punkte = { blau: 0, rot: 0 };
    m.flaggen = {};
    for (const [team, s0] of [['blau', 10], ['rot', m.weg.L - 10]]) {
      const b = wegPunkt(m.weg, s0);
      const F = { team, basis: new THREE.Vector3(b.x, 0, b.z), pos: new THREE.Vector3(b.x, 0, b.z), traeger: null, zuhause: true, liegtT: 0 };
      F.mesh = baueFlagge(TEAMFARBE[team]); modusObj.add(F.mesh.g);
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 40), new THREE.MeshBasicMaterial({ color: TEAMFARBE[team], side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(b.x, 0.05, b.z); modusObj.add(ring);
      m.flaggen[team] = F;
    }
  }
}
function baueSchiebeRobo() {
  const g = new THREE.Group(), drin = new THREE.Group(); g.add(drin);
  const weiss = toon(0xe8ecf2), grau = toon(0x5a6070), dunkel = toon(0x2b2f3a);
  const k = new THREE.Mesh(new THREE.BoxGeometry(2, 1.1, 2.6), weiss); k.position.y = 0.95; k.castShadow = true; drin.add(k);
  const streifen = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 2.65), toon(0xffb13b)); streifen.position.y = 0.75; drin.add(streifen);
  for (const x of [-1.05, 1.05]) for (const z of [-0.85, 0.85]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16), dunkel); r.rotation.z = Math.PI / 2; r.position.set(x, 0.42, z); drin.add(r); }
  const kopf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1), weiss); kopf.position.set(0, 1.95, -0.6); kopf.castShadow = true; drin.add(kopf);
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshBasicMaterial({ color: 0x1a2030 })); schirm.position.set(0, 1.95, -1.11); schirm.rotation.y = Math.PI; drin.add(schirm);
  const augen = [];
  for (const x of [-0.25, 0.25]) { const a = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), new THREE.MeshBasicMaterial({ color: 0xffffff })); a.position.set(x, 2.0, -1.12); a.rotation.y = Math.PI; drin.add(a); augen.push(a); }
  const mund = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.15, 14, 1, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); mund.position.set(0, 1.8, -1.12); drin.add(mund);
  const antenne = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), grau); antenne.position.set(0, 2.7, -0.6); drin.add(antenne);
  const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); lampe.position.set(0, 3.05, -0.6); drin.add(lampe);
  const kreis = new THREE.Mesh(new THREE.RingGeometry(4.7, 5, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false })); kreis.rotation.x = -Math.PI / 2; kreis.position.y = 0.06; g.add(kreis);
  return { g, drin, augen, lampe, kreis };
}
function baueFlagge(farbe) {
  const g = new THREE.Group();
  const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), toon(0xd9d9e0)); stange.position.y = 1.3; g.add(stange);
  const tuch = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7, 8, 1), new THREE.MeshBasicMaterial({ color: farbe, side: THREE.DoubleSide })); tuch.position.set(0.55, 2.2, 0); g.add(tuch);
  const knauf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), toon(0xffd23f)); knauf.position.y = 2.65; g.add(knauf);
  const glanz = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 16, 1, true), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); glanz.position.y = 3; g.add(glanz);
  return { g, tuch, glanz };
}
// Nachricht für alle – aber jeder sieht sie aus Sicht seines Teams
function teamMeldung(team, wir, die, farbe) {
  fx('tm', team, wir, die, farbe);
  if (ich) meldung(team === ich.team ? wir : die, farbe || TEAMCSS[team]);
  SFX.punkt();
}
function modusTod(z) {   // wird beim Ausschalten aufgerufen (nur Gastgeber)
  if (spiel.modus === 'teamkampf' && spiel.m.kills) {
    spiel.m.kills[anderesTeam(z.team)]++;
  }
}
function modusUpdate(dt) {
  const P = spiel.punkt;
  if (spiel.modus === 'punkt') { punktUpdate(dt); return; }
  if (P.offenT > 0) {
    const vorher = Math.ceil(P.offenT);
    P.offenT -= dt;
    if (P.offenT <= 0) allenMelden('LOS GEHT\'S!', '#ffb13b', true);
    else if (Math.ceil(P.offenT) !== vorher && P.offenT < 5.5) allenMelden(String(Math.ceil(P.offenT)), '#fff', false);
    return;
  }
  const m = spiel.m;
  m.zeit -= dt;
  if (spiel.modus === 'teamkampf') for (const t of ['blau', 'rot']) if (m.kills[t] >= TK_ZIEL && spiel.zustand === 'spiel') spielEnde(t);
  if (spiel.modus === 'schieben') schiebenUpdate(dt);
  if (spiel.modus === 'flagge') flaggenUpdate(dt);
  if (spiel.zustand === 'spiel' && m.zeit <= 0) {
    // Zeit um: wer vorne liegt, gewinnt
    let sieger = null;
    if (spiel.modus === 'teamkampf') sieger = m.kills.blau > m.kills.rot ? 'blau' : m.kills.rot > m.kills.blau ? 'rot' : null;
    if (spiel.modus === 'schieben') sieger = m.s > m.weg.mitteS + 0.5 ? 'blau' : m.s < m.weg.mitteS - 0.5 ? 'rot' : null;
    if (spiel.modus === 'flagge') sieger = m.punkte.blau > m.punkte.rot ? 'blau' : m.punkte.rot > m.punkte.blau ? 'rot' : null;
    spielEnde(sieger);
  }
}
function schiebenUpdate(dt) {
  const m = spiel.m, rp = wegPunkt(m.weg, m.s), n = { blau: 0, rot: 0 };
  for (const h of spiel.helden) if (h.lebt && Math.hypot(h.pos.x - rp.x, h.pos.z - rp.z) < 5 && h.pos.y < 3) n[h.team]++;
  const vorher = m.richtung;
  m.richtung = n.blau > 0 && n.rot === 0 ? 1 : n.rot > 0 && n.blau === 0 ? -1 : 0;
  m.umkaempft = n.blau > 0 && n.rot > 0;
  if (m.richtung) {
    const k = Math.min(3, n[m.richtung > 0 ? 'blau' : 'rot']);
    m.s = clamp(m.s + m.richtung * SCHIEBE_TEMPO * (1 + 0.15 * (k - 1)) * dt, 0, m.weg.L);
  }
  if (m.richtung && m.richtung !== vorher) { const t = m.richtung > 0 ? 'blau' : 'rot'; teamMeldung(t, '🤖 WIR SCHIEBEN!', '🤖 DIE GEGNER SCHIEBEN!'); }
  if (m.s >= m.weg.L - 0.01) spielEnde('blau');
  else if (m.s <= 0.01) spielEnde('rot');
}
function flaggenUpdate(dt) {
  const m = spiel.m;
  for (const team of ['blau', 'rot']) {
    const F = m.flaggen[team], gegner = anderesTeam(team);
    if (F.traeger) {
      const t = F.traeger;
      if (!t.lebt || !spiel.helden.includes(t)) { F.traeger = null; F.liegtT = 12; F.pos.y = bodenUnterPunkt(F.pos); teamMeldung(team, '🚩 Unsere Flagge liegt am Boden – schnell zurückholen!', '🚩 Die gegnerische Flagge wurde fallen gelassen!', '#fff'); continue; }
      F.pos.copy(t.pos); t.unsichtbar = Math.min(t.unsichtbar, 0);
      const meine = m.flaggen[gegner];
      if (meine.zuhause && Math.hypot(t.pos.x - meine.basis.x, t.pos.z - meine.basis.z) < 2.6 && Math.abs(t.pos.y - meine.basis.y) < 2.5) {
        m.punkte[gegner]++; F.traeger = null; F.zuhause = true; F.pos.copy(F.basis);
        t.statistik.elims += 0; t.ult = Math.min(t.def.ultKosten, t.ult + 300);
        teamMeldung(gegner, `🚩 PUNKT FÜR UNS! (${m.punkte[gegner]}/${FLAGGEN_ZIEL})`, `🚩 Die Gegner haben gepunktet! (${m.punkte[gegner]}/${FLAGGEN_ZIEL})`);
        if (m.punkte[gegner] >= FLAGGEN_ZIEL) { spielEnde(gegner); return; }
      }
      continue;
    }
    if (!F.zuhause) { F.liegtT -= dt; if (F.liegtT <= 0) { F.zuhause = true; F.pos.copy(F.basis); teamMeldung(team, '🚩 Unsere Flagge ist wieder zu Hause.', '🚩 Die gegnerische Flagge ist zurück.', '#fff'); continue; } }
    for (const h of spiel.helden) {
      if (!h.lebt || Math.hypot(h.pos.x - F.pos.x, h.pos.z - F.pos.z) > 1.6 || Math.abs(h.pos.y - F.pos.y) > 2.2) continue;
      if (h.team === gegner) { F.traeger = h; F.zuhause = false; teamMeldung(team, `🚩 ${h.name} hat UNSERE FLAGGE geklaut!`, `🚩 ${h.name} hat die Flagge! Beschützt ihn!`); break; }
      if (!F.zuhause) { F.zuhause = true; F.pos.copy(F.basis); teamMeldung(team, `🚩 ${h.name} hat unsere Flagge zurückgebracht!`, '🚩 Die Gegner haben ihre Flagge zurückgeholt.', '#fff'); break; }
    }
  }
}
// Sieht hübsch aus – läuft bei allen (auch Gästen)
function modusOptik(dt) {
  const m = spiel.m; if (!m || !modusObj) return;
  if (spiel.modus === 'schieben' && m.robo) {
    const p = wegPunkt(m.weg, m.s), R = m.robo;
    R.g.position.set(p.x, 0, p.z);
    let dw = (m.richtung < 0 ? p.winkel + Math.PI : p.winkel) - R.drin.rotation.y; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
    R.drin.rotation.y += dw * Math.min(1, dt * 3);
    const f = m.richtung > 0 ? TEAMFARBE.blau : m.richtung < 0 ? TEAMFARBE.rot : m.umkaempft ? 0xffb13b : 0xffffff;
    R.lampe.material.color.setHex(f); R.kreis.material.color.setHex(f);
    R.drin.position.y = m.richtung ? Math.abs(Math.sin(spiel.zeit * 8)) * 0.06 : 0;
    const blinzeln = Math.sin(spiel.zeit * 1.3) > 0.97 ? 0.1 : 1;
    for (const a of R.augen) a.scale.y = blinzeln;
  }
  if (spiel.modus === 'flagge' && m.flaggen) for (const team of ['blau', 'rot']) {
    const F = m.flaggen[team], M = F.mesh;
    const t = F.traeger;
    if (t) M.g.position.set(t.pos.x, t.pos.y + t.def.hoehe * gr(t) * 0.55, t.pos.z); else M.g.position.copy(F.pos);
    M.g.rotation.y = t ? t.yaw + Math.PI / 2 : M.g.rotation.y + dt * 0.6;
    M.glanz.visible = !t;
    const pos = M.tuch.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + 0.55; pos.setZ(i, Math.sin(spiel.zeit * 6 + x * 5) * 0.08 * x); }
    pos.needsUpdate = true;
  }
}
// Wohin sollen Bots in den anderen Modi?
function modusBotZiel(a, wichtig) {
  const m = spiel.m, B = a.bot;
  if (!B.versatz) B.versatz = { x: rnd(-3, 3), z: rnd(-3, 3) };
  if (spiel.modus === 'flagge' && m.flaggen) {
    const gegnerF = m.flaggen[anderesTeam(a.team)], meineF = m.flaggen[a.team];
    if (gegnerF.traeger === a) return { x: meineF.basis.x, z: meineF.basis.z };
    if (wichtig) return (!meineF.zuhause && a.id % 3 === 0) ? { x: meineF.pos.x, z: meineF.pos.z } : null;
    if (!meineF.zuhause && a.id % 2 === 0) return { x: meineF.pos.x, z: meineF.pos.z };
    if (gegnerF.traeger) return { x: gegnerF.traeger.pos.x + B.versatz.x, z: gegnerF.traeger.pos.z + B.versatz.z };
    if (a.id % 4 === 1) return { x: meineF.basis.x + B.versatz.x, z: meineF.basis.z + B.versatz.z };   // Verteidiger
    return { x: gegnerF.pos.x, z: gegnerF.pos.z };
  }
  if (wichtig) return null;
  if (spiel.modus === 'schieben' && m.weg) { const p = wegPunkt(m.weg, m.s); return { x: p.x + B.versatz.x, z: p.z + B.versatz.z }; }
  if (spiel.modus === 'teamkampf') {
    const f = feinde(a).sort((x, y) => x.pos.distanceTo(a.pos) - y.pos.distanceTo(a.pos))[0];
    return f ? { x: f.pos.x + B.versatz.x * 0.5, z: f.pos.z + B.versatz.z * 0.5 } : { x: MITTE.x, z: MITTE.z };
  }
  return null;
}
// Für die Gäste: Modus-Zustand in einem kleinen Paket
function modusPaket() {
  const m = spiel.m; if (!m) return null;
  if (spiel.modus === 'teamkampf') return [rd(m.zeit), m.kills.blau, m.kills.rot];
  if (spiel.modus === 'schieben') return [rd(m.zeit), rd(m.s), m.richtung, m.umkaempft ? 1 : 0];
  if (spiel.modus === 'flagge') return [rd(m.zeit), m.punkte.blau, m.punkte.rot, ...['blau', 'rot'].flatMap(t => { const F = m.flaggen[t]; return [...v3(F.pos), F.traeger ? F.traeger.id : 0, F.zuhause ? 1 : 0]; })];
  return null;
}
function modusPaketAnwenden(d) {
  const m = spiel.m; if (!m || !d) return;
  m.zeit = d[0];
  if (spiel.modus === 'teamkampf') m.kills = { blau: d[1], rot: d[2] };
  if (spiel.modus === 'schieben') { m.s = d[1]; m.richtung = d[2]; m.umkaempft = !!d[3]; }
  if (spiel.modus === 'flagge') {
    m.punkte = { blau: d[1], rot: d[2] };
    ['blau', 'rot'].forEach((t, i) => { const o = 3 + i * 5, F = m.flaggen[t]; F.pos.set(d[o], d[o + 1], d[o + 2]); F.traeger = d[o + 3] ? heldNr(d[o + 3]) : null; F.zuhause = !!d[o + 4]; });
  }
}
const uhr = t => { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
// Anzeige oben für die neuen Modi
function modusHud() {
  const m = spiel.m, P = spiel.punkt;
  const warten = P.offenT > 0 ? `Los geht's in ${Math.ceil(P.offenT)} s` : '';
  if (spiel.modus === 'teamkampf') {
    $('pBlau').textContent = m.kills.blau; $('pRot').textContent = m.kills.rot;
    $('punktText').textContent = '⚔️'; $('punktkreis').style.borderColor = '#fff'; $('punktkreis').style.background = 'rgba(0,0,0,.4)';
    $('einnahmeFuell').style.width = '0%';
    $('punktInfo').textContent = warten || `Ziel: ${TK_ZIEL} · ⏱ ${uhr(m.zeit)}`;
  } else if (spiel.modus === 'schieben') {
    const W = m.weg, blauW = Math.max(0, (m.s - W.mitteS) / (W.L - W.mitteS)), rotW = Math.max(0, (W.mitteS - m.s) / W.mitteS);
    $('pBlau').textContent = Math.floor(blauW * 100) + '%'; $('pRot').textContent = Math.floor(rotW * 100) + '%';
    $('punktText').textContent = '🤖';
    const f = m.richtung > 0 ? TEAMCSS.blau : m.richtung < 0 ? TEAMCSS.rot : '#fff';
    $('punktkreis').style.borderColor = f; $('punktkreis').style.background = m.richtung ? f + '88' : 'rgba(0,0,0,.4)';
    $('einnahmeFuell').style.width = (m.s / W.L * 100) + '%'; $('einnahmeFuell').style.background = TEAMCSS.blau;
    $('punktInfo').textContent = warten || (m.umkaempft ? 'UMKÄMPFT!' : m.richtung ? (((m.richtung > 0) === (ich.team === 'blau')) ? 'Wir schieben!' : 'Die Gegner schieben!') : 'Geh zum Roboter!') + ` · ⏱ ${uhr(m.zeit)}`;
  } else if (spiel.modus === 'flagge') {
    $('pBlau').textContent = m.punkte.blau + ' 🚩'; $('pRot').textContent = m.punkte.rot + ' 🚩';
    $('punktText').textContent = '🚩'; $('punktkreis').style.borderColor = '#fff'; $('punktkreis').style.background = 'rgba(0,0,0,.4)';
    $('einnahmeFuell').style.width = '0%';
    const meine = m.flaggen[ich.team], ihre = m.flaggen[anderesTeam(ich.team)];
    let info = ihre.traeger === ich ? '🏃 Du hast die Flagge! Bring sie zu deiner Basis!' : !meine.zuhause ? '⚠️ Unsere Flagge ist weg!' : ihre.traeger ? 'Beschützt euren Flaggenträger!' : 'Hol die gegnerische Flagge!';
    $('punktInfo').textContent = warten || `${info} · ⏱ ${uhr(m.zeit)}`;
  }
}

// =====================================================================
//  KONTROLLPUNKT
// =====================================================================
function punktUpdate(dt) {
  const P = spiel.punkt;
  if (P.offenT > 0) {
    const vorher = Math.ceil(P.offenT);
    P.offenT -= dt;
    if (P.offenT <= 0) allenMelden('DER PUNKT IST OFFEN!', '#ffb13b', true);
    else if (Math.ceil(P.offenT) !== vorher && P.offenT < 5.5) allenMelden(String(Math.ceil(P.offenT)), '#fff', false);
    return;
  }
  const n = { blau: 0, rot: 0 };
  for (const h of spiel.helden) if (h.lebt && Math.hypot(h.pos.x - P.x, h.pos.z - P.z) < P.r && h.pos.y < 3) n[h.team]++;
  P.umkaempft = n.blau > 0 && n.rot > 0;
  if (!P.umkaempft) {
    for (const t of ['blau', 'rot']) {
      const anderer = t === 'blau' ? 'rot' : 'blau';
      if (n[t] > 0 && P.besitzer !== t) {
        P.einnahme[t] += dt / 8 * (1 + 0.4 * (Math.min(n[t], 3) - 1));
        P.einnahme[anderer] = 0;
        if (P.einnahme[t] >= 1) {
          P.besitzer = t; P.einnahme = { blau: 0, rot: 0 };
          punktMeldung(t);
        }
      } else if (n[t] === 0) P.einnahme[t] = Math.max(0, P.einnahme[t] - dt / 16);
    }
  }
  if (P.besitzer) {
    const t = P.besitzer, anderer = t === 'blau' ? 'rot' : 'blau';
    P.prozent[t] = Math.min(n[anderer] > 0 ? 99 : 100, P.prozent[t] + dt * 100 / 90);
    if (P.prozent[t] >= 100) spielEnde(t);
  }
}

// =====================================================================
//  ANZEIGEN (HUD)
// =====================================================================
let meldungT = 0, elimT = 0, trefferT = 0;
function allenMelden(text, farbe, mitTon) { fx('m', text, farbe, mitTon); meldung(text, farbe); if (mitTon) SFX.punkt(); }
function punktMeldung(t) { fx('pk', t); SFX.punkt(); meldung(ich && t === ich.team ? 'WIR HABEN DEN PUNKT!' : 'DIE GEGNER HABEN DEN PUNKT!', TEAMCSS[t]); }
function meldung(text, farbe = '#fff') { const m = $('meldung'); m.textContent = text; m.style.color = farbe; m.style.opacity = 1; meldungT = 2; }
function elimMeldung(t) { $('elimMeldung').textContent = t; elimT = 2; }
function ultiMeldung(a) {
  fx('u', a.id);
  SFX.ult();
  const text = a.def.q.sym + ' ' + a.def.q.name + '!';
  if (a === ich) { meldung(text, '#ffb13b'); FS.rundeUlti(); }
  else if (a.team !== ich.team && a.pos.distanceTo(ich.pos) < 30) meldung('ACHTUNG: ' + a.name + ' – ' + text, '#ff7a6a');
}
function trefferAnzeige(kopf) { const t = $('treffer'); t.style.opacity = 1; t.classList.toggle('kopf', kopf); trefferT = 0.12; SFX.treffer(kopf); }
function blitzRot() { $('rotblitz').style.opacity = 1; setTimeout(() => { $('rotblitz').style.opacity = 0; }, 120); }
function heilBlitz() { $('heilblitz').style.opacity = 1; setTimeout(() => { $('heilblitz').style.opacity = 0; }, 200); }
const zahlen = [];
function schadensZahl(z, menge, kopf) {
  const el = document.createElement('span'); el.textContent = Math.round(menge); if (kopf) el.className = 'kopf';
  $('zahlen').appendChild(el);
  zahlen.push({ el, pos: kopfMitte(z).add(new THREE.Vector3(rnd(-0.3, 0.3), 0.3, rnd(-0.3, 0.3))), t: 0 });
}
function killfeed(q, z) {
  fx('kf', q ? q.id : 0, z.id);
  const el = document.createElement('div');
  el.className = 'kill' + ((q === ich || z === ich) ? ' meins' : '');
  const name = a => `<span class="${a.team}">${a.def.symbol} ${a.name}</span>`;
  el.innerHTML = q && q !== z ? `${name(q)} ➜ ${name(z)}` : `💀 ${name(z)}`;
  $('killfeed').prepend(el);
  setTimeout(() => el.remove(), 6000);
  while ($('killfeed').children.length > 6) $('killfeed').lastChild.remove();
}
function zeigeTod(q) {
  $('tod').classList.remove('versteckt');
  $('todText').textContent = q && q !== ich ? `Ausgeschaltet von ${q.name} (${q.def.name})` : 'Ausgeschaltet!';
}
function baueFaehigkeitenAnzeige() {
  const d = ich.def;
  const f = [['Rechts', d.rmb], ['Shift', d.shift], ['E', d.e]];
  $('faehigkeiten').innerHTML = f.map(([t, x], i) =>
    `<div class="faeh"><div class="t">${t}</div><div class="sym">${x.sym}</div><div class="n">${x.name}</div><div class="cd" id="cd${i}" style="display:none"></div></div>`).join('');
  $('heldName').textContent = d.symbol + ' ' + d.name;
  if (window.Handy && Handy.aktiv && window.heldensturmHandy) window.heldensturmHandy(d);   // 📱 Knöpfe zeigen die Fähigkeiten
}
function hudUpdate(dt) {
  if (!ich) return;
  const d = ich.def;
  $('hpText').innerHTML = `${Math.ceil(ich.hp + ich.extra)} <small>/ ${d.hp}</small>`;
  $('hpFuell').style.width = (100 * ich.hp / d.hp) + '%';
  $('hpFuell').style.background = ich.hp < d.hp * 0.3 ? '#ff5a4a' : '#fff';
  $('hpExtra').style.width = (100 * Math.min(1, ich.extra / d.hp)) + '%';
  const cds = [ich.held === 'bruno' ? Math.max(0, ich.schild.brechT) : ich.cd.rmb, ich.cd.shift, ich.cd.e];
  cds.forEach((c, i) => { const el = $('cd' + i); if (!el) return; el.style.display = c > 0.05 ? 'flex' : 'none'; el.textContent = Math.ceil(c); });
  const u = ich.ult / d.ultKosten;
  $('ultiRing').style.strokeDashoffset = 276.5 * (1 - u);
  $('ultiText').textContent = u >= 1 ? d.q.sym : Math.floor(u * 100) + '%';
  $('ulti').classList.toggle('bereit', u >= 1);
  let mun = `${ich.ladeT > 0 ? '⟳' : ich.munition} <small>/ ${d.munition}</small>`;
  if (ich.held === 'bruno') mun += ` <small>· 🛡️ ${Math.ceil(ich.schild.hp)}</small>`;
  if (ich.held === 'rocky') mun = (ich.lied === 'heil' ? '<small style="color:#7ed957">💚 Heil-Lied</small> ' : '<small style="color:#ffd23f">⚡ Tempo-Lied</small> ') + mun;
  if (ich.steinhaut > 0) mun = `<small style="color:#c8763a">🗿 Steinhaut</small> ` + mun;
  if (ich.eisblock > 0) mun = `<small style="color:#9fe8ff">🧊 Eingefroren</small>`;
  if (ich.held === 'lumi') mun = `<small style="color:#ff8de0">💧 Energie</small> ${Math.floor(ich.munition)}`;
  if (ich.held === 'nora') mun = `<small style="color:#ff6ad5">⚡ Energie ${Math.round(ich.energie)}%</small> ` + mun;
  if (ich.held === 'bella') mun = `<small style="color:#ffc61a">🪽 ${Math.round(ich.flug)}%</small> ` + mun;
  if (ich.held === 'willi' && ich.kmine) mun = `<small style="color:#ff5a3a">🧨 Mine liegt – Rechtsklick zündet!</small> ` + mun;
  if (ich.held === 'fina' && ich.spannung > 0) mun = `<small style="color:#ff8a2a">🏹 ${Math.round(ich.spannung / 0.75 * 100)}%</small> ` + mun;
  if (ich.held === 'okti' && ich.hackT > 0) mun = `<small style="color:#c86bff">💻 Hacken ${Math.round(ich.hackT / 0.8 * 100)}%</small> ` + mun;
  if (ich.held === 'okti' && ich.marke) mun = `<small style="color:#c86bff">📍</small> ` + mun;
  if (ich.held === 'fee') mun = `<small style="color:#ffe066">💚 Links heilen · 💪 Rechts stärken</small>`;
  if (ich.wut > 0) mun = `<small style="color:#ff5a3a">🐻 BÄRENWUT!</small>`;
  if (ich.tonne > 0) mun = `<small style="color:#ffb040">🗑️ Lenken mit WASD + Maus · Linksklick = BUMM!</small>`;
  if (ich.bestaeubung > 0) mun = `<small style="color:#ff9ad8">🌸 Fliegen: Leertaste = hoch, schauen + W = steigen/sinken</small>`;
  if (ich.power > 0) mun = `<small style="color:#7ed957">💚 EUKALYPTUS-POWER</small> ` + mun;
  if (ich.gehackt > 0) mun = `<small style="color:#c86bff">💻 GEHACKT – keine Fähigkeiten!</small> ` + mun;
  if (ich.held === 'spinella' && ich.ladung > 0) mun = `<small style="color:#c9a6ff">🕷️ Ladung ${Math.round(ich.ladung * 100)}%</small> ` + mun;
  if (ich.held === 'schildi') mun = `<small style="color:#7aff7a">🔧 ${Math.round(ich.feld)}%</small> ` + (ich.panzer > 0 ? `<small style="color:#9aff7a">⚙️ PANZERMODUS ${ich.panzer.toFixed(1)}s</small>` : mun);
  if (ich.held === 'hasi') mun = ich.mech ? `<small style="color:#ff8ac0">🛡️ Feld ${Math.round(ich.feld)}%</small> ∞` : `<small style="color:#ff8ac0">🐰 Ohne Anzug! Q = neuer Anzug (${Math.floor(ich.ult / ich.def.ultKosten * 100)}%)</small> ∞`;
  if (ich.held === 'gepa' && ich.roller > 0) mun = `<small style="color:#f2b83a">🛴 E = Roller werfen!</small> ` + mun;
  if (ich.held === 'eiko') mun = `<small style="color:#9be36b">🍃 Blätter fliegen zu Freunden</small> ` + mun;
  if (ich.held === 'odo') mun = `<small style="color:#46b4ff">💧 Heilquelle ${Math.round(9 + ich.quelle * 0.22)}/s</small> 🐚 ${ich.muscheln}` + (ich.otterT > 0 ? ` <small style="color:#46b4ff">🌊 Shift = zurück!</small>` : '');
  if (ich.held === 'wanda') mun = `<small style="color:#dfe8ff">🐺 Jagdfieber ${'●'.repeat(ich.jagd)}${'○'.repeat(5 - ich.jagd)}</small>` + (ich.heulen > 0 ? ` <small style="color:#ffe066">🌕 RUDELHEULEN</small>` : '');
  if (ich.held === 'wasso') mun = `<small style="color:#7ad4ff">💧 Maus halten = Kugel lenken</small> ` + mun;
  if (ich.held === 'mimi') mun = `<small style="color:#ffb13b">🐱 Leertaste = hoch, schauen + W = steigen/sinken</small> ` + (ich.leine ? '<small style="color:#ffb13b">🪢 Leine an</small> ' : '') + mun;
  if (ich.held === 'sira') mun = `<small style="color:#46e6ff">🌀 Genauigkeit ${Math.round(ich.genau * 100)}%</small> ` + (ich.spurT > 0 && ich.spur ? '<small style="color:#46e6ff">🎯 ZIELSPUR</small> ' : '') + mun;
  if (ich.held === 'dorian') mun = `<small style="color:#ff3a5a">⚡ ${'●'.repeat(ich.ladungen)}${'○'.repeat(2 - ich.ladungen)}</small> ` + (ich.aufgeladen > 0 ? '<small style="color:#ff3a5a">AUFGELADEN!</small> ' : '') + (ich.freiflug > 0 ? '<small style="color:#ff3a5a">🦇 Fliegen</small> ' : '') + mun;
  if (ich.bollwerk > 0) mun = `<small style="color:#9ff4ff">🛡️ BOLLWERK</small> ` + mun;
  if (ich.erdstoss > 0) mun = `<small style="color:#9ff4ff">🌍 ERDSTOSS – Klick = loslassen! (${ich.erdstoss.toFixed(1)} s)</small>`;
  if (ich.fluchT > 0) mun = `<small style="color:#ff3a5a">🩸 Verflucht – weniger Leben!</small> ` + mun;
  if (ich.sonne > 0) mun = `<small style="color:#ffd23f">🌅 SONNENUNTERGANG – Klick = FEUER! (${ich.sonne.toFixed(1)} s)</small>`;
  if (ich.gezogen > 0) mun = `<small style="color:#ffb13b">🪢 Du wirst gezogen!</small> ` + mun;
  if (ich.strom > 0) mun = `<small style="color:#7ad4ff">💧 Heilstrom</small> ` + mun;
  if (ich.brennt > 0) mun = `<small style="color:#ff7a1a">🔥 Du brennst!</small> ` + mun;
  if (ich.gefesselt > 0) mun = `<small style="color:#5ac87a">🌿 Gefesselt!</small> ` + mun;
  if (ich.schlafT > 0) mun = `<small style="color:#9fb8ff">💤 Du schläfst …</small>`;
  if (ich.schnaufen > 0) mun = `<small style="color:#fff">😮‍💨 Schnauft …</small>`;
  if (ich.walze > 0) mun = `<small style="color:#9fe8ff">🌊 ${Math.ceil(ich.walze)} s</small>`;
  if (ich.lichtstrahl > 0) mun = `<small style="color:#ffe066">🌟 ${Math.ceil(ich.lichtstrahl)} s</small> ` + mun;
  if (ich.held === 'kai' && ich.klingen > 0) mun = `<small style="color:#ff7a90">⚔️ ${Math.ceil(ich.klingen)} s</small>`;
  $('munition').innerHTML = mun;
  const P = spiel.punkt;
  if (spiel.modus !== 'punkt' && spiel.m) modusHud(); else {
  $('pBlau').textContent = Math.floor(P.prozent.blau) + '%';
  $('pRot').textContent = Math.floor(P.prozent.rot) + '%';
  const pk = $('punktkreis');
  pk.style.borderColor = P.besitzer ? TEAMCSS[P.besitzer] : '#fff';
  pk.style.background = P.besitzer ? TEAMCSS[P.besitzer] + '88' : 'rgba(0,0,0,.4)';
  $('punktText').textContent = P.offenT > 0 ? '🔒' : P.umkaempft ? '⚔️' : 'A';
  const ein = Math.max(P.einnahme.blau, P.einnahme.rot);
  $('einnahmeFuell').style.width = (ein * 100) + '%';
  $('einnahmeFuell').style.background = P.einnahme.blau >= P.einnahme.rot ? TEAMCSS.blau : TEAMCSS.rot;
  $('punktInfo').textContent = P.offenT > 0 ? `Punkt öffnet in ${Math.ceil(P.offenT)} s` : P.umkaempft ? 'UMKÄMPFT!' : ein > 0 ? 'Wird eingenommen …' : '';
  }
  if (meldungT > 0) { meldungT -= dt; if (meldungT <= 0) $('meldung').style.opacity = 0; }
  if (elimT > 0) { elimT -= dt; if (elimT <= 0) $('elimMeldung').textContent = ''; }
  if (trefferT > 0) { trefferT -= dt; if (trefferT <= 0) $('treffer').style.opacity = 0; }
  if (!ich.lebt) $('todZeit').textContent = `Zurück in ${Math.ceil(Math.max(0, ich.respawnT))} …`;
  $('zielfernrohr').style.display = ich.zoom ? 'block' : 'none';
  $('fadenkreuz').style.display = ich.zoom ? 'none' : 'block';
  $('rauchSicht').style.opacity = spiel.zonen.some(z => z.art === 'rauch' && kamera.position.distanceTo(z.pos.clone().setY(z.pos.y + 1.5)) < z.r) ? 0.75 : 0;
  for (const z of zahlen) {
    z.t += dt; z.pos.y += dt * 0.8;
    const p = z.pos.clone().project(kamera);
    if (p.z > 1 || z.t > 0.8) z.el.style.display = 'none';
    else { z.el.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; z.el.style.top = ((1 - p.y) / 2 * innerHeight) + 'px'; z.el.style.opacity = 1 - z.t / 0.8; }
  }
  for (let i = zahlen.length - 1; i >= 0; i--) if (zahlen[i].t > 0.8) { zahlen[i].el.remove(); zahlen.splice(i, 1); }
  const tab = $('tabelle');
  if (tasten.Tab) {
    tab.classList.remove('versteckt');
    const zeile = h => `<tr class="${h.team}${h === ich ? ' ich' : ''}"><td>${h.def.symbol}</td><td>${h.name}</td><td>${h.statistik.elims}</td><td>${h.statistik.tode}</td><td>${Math.round(h.statistik.schaden)}</td><td>${Math.round(h.statistik.heilung)}</td></tr>`;
    tab.innerHTML = `<div style="text-align:center;margin-bottom:6px">${MODI[spiel.modus].symbol} ${MODI[spiel.modus].name} · ${KARTE.symbol} ${KARTE.name}</div><table><tr><th></th><th>Name</th><th>Elims</th><th>Tode</th><th>Schaden</th><th>Heilung</th></tr>`
      + spiel.helden.filter(h => h.team === 'blau').map(zeile).join('') + '<tr><td colspan=6>&nbsp;</td></tr>'
      + spiel.helden.filter(h => h.team === 'rot').map(zeile).join('') + '</table>';
  } else tab.classList.add('versteckt');
}

// =====================================================================
//  ANIMATION DER FIGUREN
// =====================================================================
function ausBounce(x) {   // Hüpf-Kurve: fällt hin und federt zweimal nach
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
}
const vmZust = { yaw: 0, pitch: 0, sx: 0, sy: 0, boden: true, land: 0, vy: 0 };
function modelleUpdate(dt) {
  const xray = ich && (ich.eulenblick > 0 || spiel.helden.some(h => h.team === ich.team && h.netzblick > 0));
  for (const a of spiel.helden) {
    const m = a.modell; if (!m) continue;
    if (m.hut) FS.hutAnimieren(m, spiel.zeit);
    m.gruppe.visible = a !== ich && (a.lebt || a.todesT < 2.5);
    a.silhouette.visible = (xray && a.lebt && a.team !== ich.team) || entdeckt(a) || (ich.sonne > 0 && a.team !== ich.team && sonneSieht(ich, a))
      || (a.lebt && a.team !== ich.team && ((a.spaehVon === ich && a.spaehT > 0 && a.hp < maxHp(a) * 0.5) || (ich.spur === a && ich.spurT > 0)));
    if (a.silhouette.visible) { a.silhouette.position.set(a.pos.x, a.pos.y + (a.def.hoehe / 2 + a.def.radius) * gr(a), a.pos.z); a.silhouette.scale.setScalar(gr(a)); }
    if (a.schild && a.schild.mesh) {
      const sm = a.schild.mesh;
      sm.visible = a.lebt && a.schild.aktiv;
      if (sm.visible) { sm.position.copy(schildMitte(a)); sm.rotation.set(0, a.yaw, 0); sm.material.opacity = 0.2 + 0.25 * a.schild.hp / a.schild.max; }
    }
    if (!m.gruppe.visible) continue;
    m.gruppe.position.copy(a.pos);
    m.gruppe.rotation.y = a.yaw;
    m.gruppe.scale.setScalar(gr(a) * a.def.skala);
    // ---------- 🎬 ANIMATIONEN ----------
    const an = m.an || (m.an = { blinzel: rnd(1, 4), blinzelT: 0, hpAlt: a.hp, lebtAlt: a.lebt, bodenAlt: a.amBoden, vyAlt: 0, landT: 0, treffT: 0, popT: 0, kampfT: 0, kampf: 1, seed: rnd(0, 10), fall: 1, bL: 0, bR: 0, kL: 0, kR: 0 });
    if (a.lebt && !an.lebtAlt) an.popT = 0.4;                                  // erscheint: ploppt auf
    if (!a.lebt && an.lebtAlt) an.fall = Math.random() < 0.6 ? 1 : -1;        // fällt nach hinten oder vorne
    if (a.lebt && a.hp < an.hpAlt - 1) an.treffT = 0.18;                      // getroffen: zuckt zusammen
    if (a.amBoden && !an.bodenAlt && an.vyAlt < -5) an.landT = 0.22;           // hart gelandet: geht in die Knie
    an.hpAlt = a.hp; an.lebtAlt = a.lebt; an.bodenAlt = a.amBoden; an.vyAlt = a.vel.y;
    const zeit = spiel.zeit + an.seed, glatt = Math.min(1, dt * 15);
    if (!a.lebt) {
      a.todesT += dt; const tt = a.todesT;
      const k1 = Math.min(1, tt / 0.22), k2 = clamp((tt - 0.12) / 0.6, 0, 1);
      m.koerper.rotation.set(an.fall * Math.PI / 2 * ausBounce(k2), 0, 0);
      m.koerper.position.y = 0.18 * k2 - 0.2 * k1 * (1 - k2);
      m.beinL.rotation.x = m.beinR.rotation.x = 0.7 * k1 * (1 - k2 * 0.6);
      m.knieL.rotation.x = m.knieR.rotation.x = -1.2 * k1 * (1 - k2 * 0.6);
      m.armL.rotation.set(0.4, 0, 1.3 * k2); m.armR.rotation.set(0.4, 0, -1.3 * k2);
      m.kopf.rotation.set(an.fall * 0.4 * k2, 0, 0.3 * k2);
      for (const e of m.augen) e.scale.y = e.userData.sy * 0.1;
      const weg = clamp((2.5 - tt) / 0.7, 0, 1);
      for (const mat of m.mats) mat.opacity = weg;
      for (const u of m.umrisse) u.visible = weg === 1;
      a.plakette.sprite.visible = false; if (m.extra.ring) m.extra.ring.visible = false; continue;
    }
    // lokale Geschwindigkeit: vor = nach vorne, seit = nach rechts
    const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
    const v = Math.hypot(a.vel.x, a.vel.z), k = Math.min(1, v / 5);
    const lx = a.vel.x * cy - a.vel.z * sy, lz = a.vel.x * sy + a.vel.z * cy;
    const vor = v > 0.3 ? -lz / v : 0, seit = v > 0.3 ? lx / v : 0;
    const ph = a.laufPhase, sinP = Math.sin(ph), cosP = Math.cos(ph);
    const fliegt = a.bestaeubung > 0 || a.schwarm > 0 || a.flatterform > 0 || (a.held === 'bella' && !a.amBoden && a.ein && a.ein.rmb);
    let bL, bR, kL, kR, sz = 0;
    if (fliegt) {   // Beine baumeln in der Luft
      bL = 0.2 + Math.sin(zeit * 3) * 0.15; bR = -0.05 + Math.sin(zeit * 3 + 1.3) * 0.15; kL = -0.5; kR = -0.25;
    } else if (!a.amBoden) {   // springen: Beine anziehen, fallen: Beine strecken
      if (a.vel.y > 0) { bL = 0.75; bR = -0.15; kL = -1.2; kR = -0.45; } else { bL = 0.3; bR = -0.3; kL = -0.35; kR = -0.15; }
    } else {
      const A = 0.85 * k * Math.min(1, Math.abs(vor) + 0.35);
      bL = sinP * A; bR = -sinP * A;
      kL = -(0.08 + 1.1 * Math.max(0, cosP)) * k - 0.05; kR = -(0.08 + 1.1 * Math.max(0, -cosP)) * k - 0.05;
      sz = seit * 0.3 * k;
    }
    an.bL += (bL - an.bL) * glatt; an.bR += (bR - an.bR) * glatt; an.kL += (kL - an.kL) * glatt; an.kR += (kR - an.kR) * glatt;
    let land = 0; if (an.landT > 0) { an.landT -= dt; land = Math.sin(an.landT / 0.22 * Math.PI); }
    m.beinL.rotation.set(an.bL + land * 0.5, 0, sz * sinP); m.beinR.rotation.set(an.bR + land * 0.5, 0, -sz * sinP);
    m.knieL.rotation.x = an.kL - land * 1.0; m.knieR.rotation.x = an.kR - land * 1.0;
    // Körper: nach vorne lehnen, in die Kurve lehnen, wippen, atmen
    if (an.treffT > 0) an.treffT -= dt;
    const treff = Math.max(0, an.treffT / 0.18), schnell = v > 9 ? 1 : 0;
    const wipp = a.amBoden ? (0.035 - Math.abs(sinP) * 0.06) * k : 0;
    m.koerper.rotation.x = a.rutschen > 0 ? -1.3 : -0.1 * k * vor - 0.22 * schnell + treff * 0.3 + a.rueckstoss * 0.06 + land * -0.15;
    m.koerper.position.y = a.rutschen > 0 ? 0.35 : wipp - land * 0.18;
    m.koerper.rotation.z = a.schlafT > 0 ? 1.2 : a.betaeubt > 0 ? Math.sin(spiel.zeit * 12) * 0.15 : -seit * 0.1 * k;
    m.koerper.rotation.y = a.block > 0 ? -0.4 : sinP * 0.07 * k;
    m.koerper.scale.set(1, 1 + Math.sin(zeit * 2.2) * 0.012 * (1 - k), 1);
    // Arme: im Kampf zielen, sonst locker mitschwingen
    if (a.feuerT > 0 || a.rueckstoss > 0.05 || a.heilZiel || a.zoom || (a.ein && (a.ein.feuer || a.ein.rmb)) || a.schwingT > 0 || a.klingen > 0 || a.wut > 0) an.kampfT = 1.5;
    an.kampfT -= dt; an.kampf += ((an.kampfT > 0 ? 1 : 0) - an.kampf) * Math.min(1, dt * 8);
    const kf = an.kampf, zielArm = 1.3 + a.pitch * 0.8 - a.rueckstoss * 0.3 + Math.sin(ph * 2) * 0.04 * k;
    const lockerL = -sinP * 0.75 * k + 0.1 + Math.sin(zeit * 2.2) * 0.03, lockerR = 0.75 + sinP * 0.1 * k;
    m.armR.rotation.x = a.schwingT > 0 ? 1.3 + Math.sin((0.25 - a.schwingT) * 12) * 1.2 : lockerR + (zielArm - lockerR) * kf;
    m.armL.rotation.x = a.held === 'rocky' ? 0.9 : lockerL + (zielArm - lockerL) * kf;
    m.armR.rotation.z = a.schwingT > 0 ? -0.6 : 0.07; m.armL.rotation.z = -0.07 + schnell * 0.15;
    m.ellL.rotation.x = 0.2 + (1 - kf) * Math.max(0, sinP) * 0.5 * k; m.ellR.rotation.x = 0.25;
    m.waffe.rotation.set(-0.45 + (a.pitch * 0.8 + 0.45) * kf, 0, 0);
    if (a.ladeT > 0 && a.def.nachladen) {   // 🔄 Nachladen: Waffe kippen, andere Hand fummelt
      const r = Math.sin(clamp(1 - a.ladeT / a.def.nachladen, 0, 1) * Math.PI);
      m.waffe.rotation.z = r * 0.9; m.waffe.rotation.x -= r * 0.4;
      m.armL.rotation.x = 0.9 + Math.sin(zeit * 14) * 0.25 * r; m.ellL.rotation.x = 1.1 * r + 0.2;
    }
    // Kopf: schaut nach oben/unten, guckt sich um, zuckt bei Treffern
    m.kopf.rotation.set(a.pitch * 0.5 - treff * 0.35, (1 - k) * (1 - kf) * Math.sin(zeit * 0.5) * 0.4, (1 - k) * Math.sin(zeit * 0.7) * 0.06);
    // 👀 Blinzeln (beim Schlafen Augen zu)
    an.blinzel -= dt; if (an.blinzel <= 0) { an.blinzelT = 0.13; an.blinzel = rnd(1.5, 5); }
    if (an.blinzelT > 0) an.blinzelT -= dt;
    const auf = a.schlafT > 0 || an.blinzelT > 0 ? 0.1 : 1;
    for (const e of m.augen) e.scale.y = e.userData.sy * auf;
    // Erscheinen: kurz aufploppen
    if (an.popT > 0) { an.popT -= dt; const f = 1 - Math.max(0, an.popT) / 0.4; m.gruppe.scale.multiplyScalar(Math.max(0.05, 1 - Math.pow(1 - f, 3) * Math.cos(f * 10))); }
    // Helden-Extras
    const x = m.extra;
    if (x.kugel) { const r = a.rollen > 0; x.kugel.visible = r; m.koerper.visible = !r; if (r) x.kugel.rotation.x -= Math.hypot(a.vel.x, a.vel.z) * dt / 0.75; }
    if (x.schwert) { x.schwert.visible = a.klingen > 0; x.scheide.visible = a.klingen <= 0; }
    if (x.fluegel) {   // 🐝🦋 Flügel flattern (in der Luft schneller)
      const fliegt = !a.amBoden || a.bestaeubung > 0 || a.schwarm > 0, tempoF = a.held === 'bella' ? (fliegt ? 60 : 8) : (fliegt ? 14 : 3);
      x.fluegel.forEach((f, i) => { if (f.userData.y0 === undefined) f.userData.y0 = f.rotation.y; const seite = f.position.x >= 0 ? 1 : -1; f.rotation.y = f.userData.y0 + seite * Math.sin(spiel.zeit * tempoF + i * 0.3) * (fliegt ? 0.55 : 0.2); });
    }
    if (x.fledermaeuse) { const an = a.flatterform > 0 || a.wirbel > 0; x.fledermaeuse.visible = an; m.koerper.visible = a.flatterform <= 0; if (an) { x.fledermaeuse.rotation.y += dt * (a.wirbel > 0 ? 14 : 6); x.fledermaeuse.scale.setScalar(a.wirbel > 0 ? 2.2 : 1); } }
    if (x.spitze) x.spitze.scale.setScalar(a.heilZiel || a.bestaeubung > 0 || (a.held === 'eiko' && a.ein && a.ein.feuer) ? 1.4 + Math.sin(spiel.zeit * 20) * 0.2 : 1);
    if (x.minigun) { const pz = a.panzer > 0; x.minigun.visible = pz; x.gewehr.visible = !pz; if (pz && a.ein && a.ein.feuer) x.laeufe.rotation.z += dt * 30; }
    if (x.mechTeile) for (const t of x.mechTeile) t.visible = !!a.mech;
    if (x.roller) { x.roller.visible = a.roller > 0; if (a.roller > 0) { m.beinL.rotation.x = 0.1; m.beinR.rotation.x = -0.15; m.knieL.rotation.x = m.knieR.rotation.x = -0.2; } }
    if (x.muschel) x.muschel.visible = a.muscheln > 0;
    if (x.glanz) x.glanz.visible = a.heulen > 0 || a.mondT > 0;
    if (a.held === 'wanda' && a.mondT > 0) { m.armR.rotation.x = 2.6; m.armL.rotation.x = 2.4; m.waffe.rotation.x = 1.2; }
    if (x.flamme) { const an = !a.amBoden || a.sprintT > 0; x.flamme.visible = an; if (an) x.flamme.scale.set(1, (a.sprintT > 0 ? 1.8 : 1) * (0.8 + Math.random() * 0.4), 1); }
    if (x.schwanz) x.schwanz.rotation.z = Math.sin(spiel.zeit * 3 + a.id) * 0.3;
    if (a.held === 'ringo' && a.sonne > 0) m.armR.rotation.x = 1.5;
    if (x.drohnen) { x.drohnen.rotation.y += dt * (a.erloesung > 0 ? 9 : 2); x.drohnen.scale.setScalar(a.erloesung > 0 ? 4 : 1); }
    if (x.drohne) x.drohne.position.y = 1.32 + Math.sin(spiel.zeit * 4) * 0.02;
    if (x.speer) {
      if (a.speerWirbel > 0) { x.speer.position.set(0, 1.2, -0.75); x.speer.rotation.set(Math.PI / 2, 0, spiel.zeit * 25); }
      else { x.speer.position.set(0, 1.25, 0.3); x.speer.rotation.set(0, 0, 0.5); }
    }
    if (a.held === 'zora' && a.erdstoss > 0) { m.armR.rotation.x = 2.8; m.armL.rotation.x = 2.8; }
    if (x.spinnenbeine) x.spinnenbeine.forEach((b, i) => { if (b.userData.r0 === undefined) b.userData.r0 = b.rotation.x; b.rotation.x = b.userData.r0 + Math.sin(spiel.zeit * (a.hakenT > 0 ? 18 : 2) + i * 1.3) * 0.15; });

    // Zustände sichtbar machen (nur hier am Bildschirm, wird nicht verschickt)
    const fx1 = (farbe, p) => { if (Math.random() < dt * 5) { fxStumm++; funke(p, farbe, 1); fxStumm--; } };
    if (a.gehackt > 0) fx1(0xc86bff, kopfMitte(a).add(new THREE.Vector3(0, 0.4, 0)));
    if (a.schlafT > 0) fx1(0xdfe8ff, kopfMitte(a).add(new THREE.Vector3(0.2, 0.5, 0)));
    if (a.power > 0) fx1(0x7ed957, brust(a));
    if (a.kraftT > 0) fx1(0xff9a3a, brust(a));
    if (a.heilVerbot > 0) fx1(0x4a6a2a, kopfMitte(a));
    if (a.wut > 0) fx1(0xff5a3a, brust(a));
    if (a.brennt > 0) fx1(0xff7a1a, brust(a));
    if (a.gefesselt > 0) fx1(0x3a9a4a, a.pos.clone().setY(a.pos.y + 0.5));
    if (a.netzblick > 0 && a.team === ich.team) fx1(0xc9a6ff, kopfMitte(a));
    if (x.ring) {
      x.ring.visible = a.team === ich.team || a.pos.distanceTo(ich.pos) < 25;
      x.ring.material.color.setHex(a.lied === 'heil' ? 0x7ed957 : 0xffd23f);
      x.ring.material.opacity = (a.verstaerker > 0 ? 0.6 : 0.28) + Math.sin(spiel.zeit * 4) * 0.08;
      x.ring.scale.setScalar(1 / (gr(a) * a.def.skala));
      for (const b of x.boxen) b.scale.setScalar(1 + Math.abs(Math.sin(spiel.zeit * 9)) * 0.4);
    }
    const sichtbar = a.unsichtbar > 0 ? (a.team === ich.team ? 0.35 : 0.06) : 1;
    for (const mat of m.mats) mat.opacity = sichtbar;
    for (const u of m.umrisse) u.visible = sichtbar === 1;
    a.plakette.sprite.visible = a.unsichtbar <= 0 || a.team === ich.team;
    zeichnePlakette(a);
  }
}
function kameraUpdate(dt) {
  if (!ich) return;
  const tonne = ich.lebt && ich.tonne > 0 ? spiel.projektile.filter(p => p.art === 'tonne').sort((x, y) => x.pos.distanceTo(ich.pos) - y.pos.distanceTo(ich.pos))[0] : null;
  if (tonne) {   // 🗑️ Kamera fliegt hinter der Mülltonne her
    const v = flachVor(ich);
    kamera.position.lerp(new THREE.Vector3(tonne.pos.x - v.x * 5, tonne.pos.y + 2.6, tonne.pos.z - v.z * 5), Math.min(1, dt * 10));
    kamera.lookAt(tonne.pos.x + v.x * 3, tonne.pos.y + 0.5, tonne.pos.z + v.z * 3);
  } else if (ich.lebt) {
    kamera.position.copy(auge(ich));
    if (ich.rollen > 0) kamera.position.y = ich.pos.y + 1.6;
    if (ich.rutschen > 0) kamera.position.y = ich.pos.y + 0.7;
    kamera.rotation.set(ich.pitch, ich.yaw, 0);
  } else {
    const p = ich.pos.clone().add(new THREE.Vector3(Math.sin(ich.yaw) * 6, 6, Math.cos(ich.yaw) * 6));
    kamera.position.lerp(p, dt * 3);
    kamera.lookAt(ich.pos);
  }
  if (wackeln > 0) { wackeln -= dt; kamera.position.x += rnd(-0.1, 0.1) * wackeln * 4; kamera.position.y += rnd(-0.1, 0.1) * wackeln * 4; }
  const zielFov = ich.zoom ? (ich.held === 'lola' ? 50 : ich.held === 'spinella' ? 30 : 28) : 78;
  if (Math.abs(kamera.fov - zielFov) > 0.1) { kamera.fov += (zielFov - kamera.fov) * Math.min(1, dt * 14); kamera.updateProjectionMatrix(); }
  kamera.updateMatrixWorld();
  if (vm) {
    const w = vm.gruppe, lauf = Math.hypot(ich.vel.x, ich.vel.z) > 1 && ich.amBoden ? 1 : 0;
    w.visible = ich.lebt && !ich.zoom && ich.rollen <= 0 && ich.rutschen <= 0 && ich.tonne <= 0 && ich.flatterform <= 0;
    // Waffe schwingt hinterher, wenn du dich umschaust
    let dyw = ich.yaw - vmZust.yaw; dyw = Math.atan2(Math.sin(dyw), Math.cos(dyw)); const dpi = ich.pitch - vmZust.pitch;
    vmZust.yaw = ich.yaw; vmZust.pitch = ich.pitch;
    vmZust.sx += (clamp(dyw * 0.5, -0.07, 0.07) - vmZust.sx) * Math.min(1, dt * 10);
    vmZust.sy += (clamp(-dpi * 0.5, -0.06, 0.06) - vmZust.sy) * Math.min(1, dt * 10);
    if (ich.amBoden && !vmZust.boden && vmZust.vy < -4) vmZust.land = 0.25;
    vmZust.boden = ich.amBoden; vmZust.vy = ich.vel.y;
    if (vmZust.land > 0) vmZust.land -= dt;
    const landW = vmZust.land > 0 ? Math.sin(vmZust.land / 0.25 * Math.PI) * 0.06 : 0;
    const luftW = ich.amBoden ? 0 : clamp(-ich.vel.y * 0.004, -0.05, 0.05);
    const laden = ich.ladeT > 0 && ich.def.nachladen ? Math.sin(clamp(1 - ich.ladeT / ich.def.nachladen, 0, 1) * Math.PI) : 0;
    const renn = Math.hypot(ich.vel.x, ich.vel.z) > 9 ? 1 : 0;
    w.position.set(0.32 + Math.sin(ich.laufPhase) * 0.025 * lauf + vmZust.sx,
      -0.3 + Math.abs(Math.cos(ich.laufPhase)) * 0.02 * lauf + Math.sin(spiel.zeit * 2) * 0.004 + vmZust.sy + luftW - landW - laden * 0.15 - renn * 0.05,
      -0.6 + ich.rueckstoss * 0.08);
    w.rotation.set(ich.rueckstoss * 0.15 - laden * 0.7 - renn * 0.25, (ich.block > 0 ? 0.6 : 0) + vmZust.sx * 1.5, (ich.block > 0 ? 0.8 : 0) + laden * 0.6 + renn * 0.3 + Math.sin(ich.laufPhase) * 0.03 * lauf);
    if (ich.schwingT > 0) { w.rotation.y = -1.2 + (0.25 - ich.schwingT) * 10; w.rotation.z = -0.5; }
    if (vm.extra.schwert) { vm.extra.schwert.visible = ich.klingen > 0; vm.extra.stern.visible = ich.klingen <= 0; }
    if (vm.extra.spitze) vm.extra.spitze.scale.setScalar(ich.ein.feuer || (ich.held === 'fee' && (ich.ein.rmb || ich.bestaeubung > 0)) ? 1.5 + Math.sin(spiel.zeit * 40) * 0.4 : 1);
    if (ich.held === 'fina') w.position.z += ich.spannung * 0.2;
    if (vm.extra.minigun) { vm.extra.minigun.visible = ich.panzer > 0; vm.extra.gewehr.visible = ich.panzer <= 0; if (ich.panzer > 0 && ich.ein.feuer) vm.extra.laeufe.rotation.z += dt * 30; }
    if (vm.extra.muschel) vm.extra.muschel.visible = ich.muscheln > 0;
    if (vm.extra.glanz) vm.extra.glanz.visible = ich.heulen > 0 || ich.mondT > 0;
    if (ich.mondT > 0) { w.rotation.x += 0.9; w.position.y += 0.1; }
    if (ich.held === 'eiko' && vm.extra.spitze) vm.extra.spitze.scale.setScalar(ich.ein.feuer ? 1.3 + Math.sin(spiel.zeit * 30) * 0.2 : 1);
  }
}

// =====================================================================
//  SPIEL STARTEN / ENDE
// =====================================================================
function spawnen(a) {
  const s = SPAWNS[a.team][Math.floor(rnd(0, SPAWNS[a.team].length))];
  const m = zellMitte(s[0], s[1]);
  a.pos.set(m.x + rnd(-1, 1), 0, m.z + rnd(-1, 1)); a.vel.set(0, 0, 0);
  a.yaw = a.team === 'blau' ? -Math.PI / 2 : Math.PI / 2; a.pitch = 0;
  a.hp = a.def.hp; a.lebt = true; a.munition = a.def.munition; a.ladeT = 0; a.extra = 0; a.mech = true; a.muscheln = 2; a.feld = 100;
  a.betaeubt = a.gefangen = a.unsichtbar = a.unsterblich = a.verlangsamt = a.block = 0; a.todesT = 0;
  a.bot.pfad = null; a.bot.platz = null; a.bot.rueckzug = false; a.bot.ziel = null;
  if (a.schild) { a.schild.hp = a.schild.max; a.schild.brechT = 0; }
  if (a === ich) $('tod').classList.add('versteckt');
}
function aufstellung() {
  return [wahl(ROLLEN.Tank), ...mischen(ROLLEN.Schaden).slice(0, 2), ...mischen(ROLLEN['Unterstützung']).slice(0, 2)];
}
function spielVorbereiten(karteIndex, modus = 'punkt') {
  for (const h of spiel.helden) entferneModell(h);
  for (const p of spiel.projektile) scene.remove(p.mesh);
  for (const z of spiel.zonen) scene.remove(z.mesh);
  for (const e of spiel.effekte) scene.remove(e.obj);
  for (const l of heilLinien.values()) scene.remove(l);
  for (const l of lichtStrahlen.values()) scene.remove(l);
  heilLinien = new Map(); lichtStrahlen = new Map();
  for (const z of zahlen) z.el.remove();
  zahlen.length = 0;
  spiel.karteIndex = karteIndex;
  ladeKarte(spiel.karteIndex);
  Object.assign(spiel, { helden: [], projektile: [], zonen: [], effekte: [], zeit: 0, pause: false });
  spiel.punkt = { x: MITTE.x, z: MITTE.z, r: 5.8, besitzer: null, einnahme: { blau: 0, rot: 0 }, prozent: { blau: 0, rot: 0 }, offenT: 15, umkaempft: false };
  modusStarten(modus);
}
function neuesSpiel(heldId) {
  const wahlK = $('karteWahl') ? $('karteWahl').value : 'zufall';
  spielVorbereiten(wahlK === 'zufall' ? Math.floor(Math.random() * KARTEN.length) : +wahlK, $('modusWahl') ? $('modusWahl').value : 'punkt');
  const namen = mischen(BOT_NAMEN);
  ich = null;
  ich = neuerHeld(heldId, 'blau', true, 'Du');
  ich.looks = FS.meineLooks();
  spiel.helden.push(ich);
  const blau = aufstellung();
  const rolle = HELDEN[heldId].rolle;
  blau.splice(blau.findIndex(h => HELDEN[h].rolle === rolle), 1);
  for (const h of blau) spiel.helden.push(neuerHeld(h, 'blau', false, namen.pop()));
  for (const h of aufstellung()) spiel.helden.push(neuerHeld(h, 'rot', false, namen.pop()));
  for (const h of spiel.helden) { baueModell(h); spawnen(h); }
  baueWaffe(ich.held);
  baueFaehigkeitenAnzeige();
  $('killfeed').innerHTML = '';
  FS.rundeStart();
  spiel.zustand = 'spiel';
  $('hud').classList.remove('versteckt');
  meldung(`${MODI[spiel.modus].symbol} ${MODI[spiel.modus].ziel}`, '#ffb13b');
}
function spielEnde(sieger) {
  if (netz.host) hostSpielEnde(sieger);
  const warImSpiel = spiel.zustand === 'spiel';
  spiel.zustand = 'ende';
  $('nochmal').textContent = netz.aktiv ? 'ZUR LOBBY' : 'NOCHMAL';
  if (document.exitPointerLock && gesperrt()) document.exitPointerLock();
  const gewonnen = sieger === ich.team;
  $('endeText').textContent = !sieger ? '🤝 UNENTSCHIEDEN' : gewonnen ? '🏆 SIEG! 🏆' : '💥 NIEDERLAGE';
  $('endeText').style.color = !sieger ? '#cfd8ff' : gewonnen ? '#ffb13b' : '#ff7a6a';
  const s = ich.statistik;
  const wert = h => h.statistik.elims * 100 + h.statistik.schaden + h.statistik.heilung;
  const bester = [...spiel.helden].sort((a, b) => wert(b) - wert(a))[0];
  $('endeStats').innerHTML = `${MODI[spiel.modus].symbol} ${MODI[spiel.modus].name} · ${KARTE.symbol} ${KARTE.name}<br>Du hast als <b>${ich.def.symbol} ${ich.def.name}</b> gespielt:<br>
    🎯 ${s.elims} Ausschaltungen · 💀 ${s.tode} Tode<br>💥 ${Math.round(s.schaden)} Schaden · 💚 ${Math.round(s.heilung)} Heilung<br><br>
    ⭐ Bester Spieler: <b style="color:${TEAMCSS[bester.team]}">${bester.name}</b> (${bester.def.symbol} ${bester.def.name})`;
  if (warImSpiel) {
    $('belohnung').innerHTML = '';
    const erg = FS.rundeEnde({ gewonnen, unentschieden: !sieger, stats: s, held: ich.held, karte: KARTE.name, modus: spiel.modus, schwer: spiel.schwierigkeit >= 2, online: netz.aktiv });
    FS.belohnungZeigen($('belohnung'), erg, ich.held, gewonnen);
    portraits = null;
    titelProfil();
  }
  $('ende').classList.remove('versteckt');
  $('hud').classList.add('versteckt');
  $('tod').classList.add('versteckt');
}

// =====================================================================
//  MENÜS (mit 3D-Bildern der Helden)
// =====================================================================
let portraits = null, gesichter = {};
function machePortraits() {
  if (portraits) return portraits;
  portraits = {}; gesichter = {};
  let r2 = null;
  try { r2 = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return portraits; }
  r2.setPixelRatio(1);
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x667788, 1.6));
  const l = new THREE.DirectionalLight(0xffffff, 1.6); l.position.set(-2, 3, -3); sc.add(l);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  const kp = new THREE.Vector3();
  for (const id of Object.keys(HELDEN)) {
    const f = FS.figurMitLook(id, TEAMFARBE.blau, FS.meinLook(id));
    f.armL.rotation.x = f.armR.rotation.x = 1.1; f.ellL.rotation.x = f.ellR.rotation.x = 0.3;   // coole Helden-Pose
    f.beinL.rotation.set(0.12, 0, -0.06); f.beinR.rotation.set(-0.1, 0, 0.08); f.knieL.rotation.x = -0.12;
    f.kopf.rotation.set(-0.05, 0.15, 0.07); f.koerper.rotation.y = 0.08;
    f.gruppe.rotation.y = Math.PI * 0.12;
    f.gruppe.scale.setScalar(HELDEN[id].skala);
    if (f.extra.ring) f.extra.ring.visible = false;
    sc.add(f.gruppe);
    const s = HELDEN[id].skala;
    // ganzer Held
    r2.setSize(300, 330); cam.aspect = 300 / 330; cam.updateProjectionMatrix();
    cam.position.set(0, 1.1 * s, -4.2 * s); cam.lookAt(0, 0.95 * s, 0);
    r2.render(sc, cam);
    portraits[id] = r2.domElement.toDataURL();
    // Gesicht (für die kleinen Kacheln)
    f.gruppe.updateMatrixWorld(true); f.kopf.getWorldPosition(kp);
    r2.setSize(128, 128); cam.aspect = 1; cam.updateProjectionMatrix();
    cam.position.set(kp.x - 0.2 * s, kp.y + 0.08 * s, kp.z - 1.5 * s); cam.lookAt(kp.x, kp.y - 0.06 * s, kp.z);
    r2.render(sc, cam);
    gesichter[id] = r2.domElement.toDataURL();
    sc.remove(f.gruppe);
  }
  r2.dispose(); if (r2.forceContextLoss) r2.forceContextLoss();
  titelHelden();
  return portraits;
}
// 🦸 Ein paar Helden stehen im Titelbild
function titelHelden() {
  const el = $('titelHelden'); if (!el || !portraits) return;
  const ids = mischen(Object.keys(HELDEN)).slice(0, 5);
  el.innerHTML = ids.map((id, i) => portraits[id] ? `<img src="${portraits[id]}" style="animation-delay:${-i * 0.7}s" alt="">` : '').join('');
}
const ROLLEN_INFO = {
  Tank: { sym: '🛡️', farbe: '#5fb0ff', text: 'Viel Leben – beschützt das Team' },
  Schaden: { sym: '⚔️', farbe: '#ff6b5a', text: 'Schaltet die Gegner aus' },
  'Unterstützung': { sym: '💚', farbe: '#5ee08a', text: 'Heilt und hilft dem Team' },
};
let wahlId = null, wahlFilter = 'alle';
function zeigeHeldwahl() {
  machePortraits();
  if (!wahlId || !HELDEN[wahlId]) { try { wahlId = localStorage.getItem('heldensturm-letzter'); } catch (e) { wahlId = null; } }
  if (ich && spiel.zustand === 'spiel') wahlId = ich.held;
  if (!HELDEN[wahlId]) wahlId = Object.keys(HELDEN)[0];
  heldListeZeichnen();
  heldDetail(wahlId);
  $('heldwahl').classList.remove('versteckt');
  $('heldwahl').classList.add('sichtbar-wahl');
}
function heldListeZeichnen() {
  const filter = [['alle', '✨ Alle'], ...Object.entries(ROLLEN_INFO).map(([r, i]) => [r, `${i.sym} ${r}`])];
  $('hwFilter').innerHTML = filter.map(([id, t]) => `<button class="${wahlFilter === id ? 'an' : ''}" data-f="${id}">${t}</button>`).join('') + '<button data-zufall="1">🎲 Zufall</button>';
  for (const b of $('hwFilter').querySelectorAll('[data-f]')) b.onclick = () => { wahlFilter = b.dataset.f; heldListeZeichnen(); };
  $('hwFilter').querySelector('[data-zufall]').onclick = () => {
    const ids = Object.keys(HELDEN).filter(id => wahlFilter === 'alle' || HELDEN[id].rolle === wahlFilter);
    heldDetail(wahl(ids));
  };
  $('hwListe').innerHTML = Object.entries(ROLLEN_INFO).filter(([r]) => wahlFilter === 'alle' || wahlFilter === r).map(([r, info]) => {
    const ids = Object.keys(HELDEN).filter(id => HELDEN[id].rolle === r);
    return `<div class="hwRolle" style="--rf:${info.farbe}">
      <div class="hwRolleKopf"><span>${info.sym} ${r.toUpperCase()}</span><small>${info.text} · ${ids.length} Helden</small></div>
      <div class="hwGitter">${ids.map(id => {
        const h = HELDEN[id], st = FS.heldenStufe(FS.heldDaten(id).xp).lv;
        return `<div class="hwKachel ${id === wahlId ? 'an' : ''}" data-id="${id}" style="--hf:${h.farbe}" title="${h.name}">
          ${gesichter[id] ? `<img src="${gesichter[id]}" alt="">` : `<span class="hwSym">${h.symbol}</span>`}
          <b>${h.name.split(' ')[0]}</b>${st > 1 ? `<i>${st}</i>` : ''}</div>`;
      }).join('')}</div></div>`;
  }).join('');
  for (const k of $('hwListe').querySelectorAll('.hwKachel')) {
    k.onclick = () => heldDetail(k.dataset.id);
    k.ondblclick = () => heldGewaehlt(k.dataset.id);
  }
}
function heldDetail(id) {
  wahlId = id;
  for (const k of document.querySelectorAll('.hwKachel')) k.classList.toggle('an', k.dataset.id === id);
  const h = HELDEN[id], info = ROLLEN_INFO[h.rolle] || ROLLEN_INFO.Schaden;
  const hd = FS.heldDaten(id), st = FS.heldenStufe(hd.xp);
  const skin = FS.SKINS.find(x => x.id === hd.skin), hut = FS.HUETE.find(x => x.id === hd.hut);
  const imSpiel = spiel.zustand === 'spiel' && ich;
  const taste = (k, sym, name) => `<div class="hwFaeh"><kbd>${k}</kbd><span>${sym}</span>${name}</div>`;
  const maxHp = 600;
  $('hwDetail').innerHTML = `
    <div class="hwBild" style="--hf:${h.farbe}">${portraits[id] ? `<img src="${portraits[id]}" alt="">` : `<span class="hwSym gross">${h.symbol}</span>`}
      <div class="hwRolleAbz" style="background:${info.farbe}">${info.sym} ${h.rolle}</div></div>
    <h3>${h.symbol} ${h.name}</h3>
    <div class="hwHp"><span>❤️ ${h.hp}</span><div><div style="width:${Math.min(100, h.hp / maxHp * 100)}%"></div></div></div>
    <p class="hwBeschr">${h.beschr}</p>
    <div class="hwFaehs">
      ${taste('Links', '🔫', h.lmb)}${taste('Rechts', h.rmb.sym, h.rmb.name)}${taste('Shift', h.shift.sym, h.shift.name)}${taste('E', h.e.sym, h.e.name)}
      <div class="hwFaeh ulti"><kbd>Q</kbd><span>${h.q.sym}</span>${h.q.name}</div>
    </div>
    <div class="hwStufe"><b>⭐ Stufe ${st.lv}</b> <small>${skin && skin.id !== 'standard' ? skin.sym + ' ' + skin.name : ''} ${hut && hut.id !== 'keiner' ? hut.sym + ' ' + hut.name : ''}</small>
      <div class="xpBalken"><div style="width:${st.rest / st.brauch * 100}%"></div></div></div>
    <button id="hwLos">${imSpiel ? (id === ich.held ? '✔ BLEIBEN' : '🔄 WECHSELN') : '▶ LOS GEHT\'S!'}</button>
    <small class="hwTipp">Tipp: Doppelklick auf einen Helden = sofort los!</small>`;
  $('hwLos').onclick = () => heldGewaehlt(id);
}
window.addEventListener('keydown', ev => { if (ev.key === 'Enter' && $('heldwahl').classList.contains('sichtbar-wahl') && wahlId) heldGewaehlt(wahlId); });
setTimeout(() => { try { machePortraits(); } catch (e) { /* egal */ } }, 400);
function heldGewaehlt(id) {
  audioStart();
  try { localStorage.setItem('heldensturm-letzter', id); } catch (e) { /* egal */ }
  $('heldwahl').classList.add('versteckt');
  $('heldwahl').classList.remove('sichtbar-wahl');
  if (spiel.zustand === 'spiel' && ich && netz.gast) {
    senden(netz.conn, { t: 'held', h: id });   // Der Gastgeber tauscht den Helden aus
    spiel.pause = false;
  } else if (spiel.zustand === 'spiel' && ich) {
    if (id !== ich.held) { setzeHeld(ich, id); baueFaehigkeitenAnzeige(); fx('held', ich.id, id); }
    spiel.pause = false;
  } else neuesSpiel(id);
  sperren();
}
FS.fortschrittStart({ HELDEN, TEAMFARBE, KARTEN, MODI });
function titelProfil() { const el = $('titelProfil'); if (el) el.innerHTML = FS.profilKurz(); }
titelProfil();
$('spindKnopf').onclick = () => { audioStart(); $('titel').classList.add('versteckt'); FS.spindOeffnen(() => { portraits = null; titelProfil(); $('titel').classList.remove('versteckt'); }); };
$('endeSpind').onclick = () => { $('ende').classList.add('versteckt'); FS.spindOeffnen(() => { portraits = null; $('ende').classList.remove('versteckt'); }, ich && ich.held); };
$('modusWahl').innerHTML = Object.entries(MODI).map(([id, m]) => `<option value="${id}">${m.symbol} ${m.name}</option>`).join('');
$('karteWahl').innerHTML = '<option value="zufall">🎲 Zufall</option>' + KARTEN.map((k, i) => `<option value="${i}">${k.symbol} ${k.name}</option>`).join('');
$('spielen').onclick = () => { spiel.schwierigkeit = +$('schwierigkeit').value; $('titel').classList.add('versteckt'); zeigeHeldwahl(); };
$('weiter').onclick = () => { $('pause').classList.add('versteckt'); spiel.pause = false; sperren(); };
$('zumMenue').onclick = () => { $('pause').classList.add('versteckt'); if (netz.aktiv) onlineVerlassen(''); zumMenue(); };
$('nochmal').onclick = () => { $('ende').classList.add('versteckt'); if (netz.aktiv) { lobbyZeigen(); if (netz.host) lobbySenden(); return; } spiel.zustand = 'wahl'; zeigeHeldwahl(); };
$('menue').onclick = () => { $('ende').classList.add('versteckt'); if (netz.aktiv) onlineVerlassen(''); zumMenue(); };
if (renderer) renderer.domElement.addEventListener('click', () => { if (spiel.zustand === 'spiel' && !gesperrt() && $('heldwahl').classList.contains('versteckt')) { $('pause').classList.add('versteckt'); spiel.pause = false; sperren(); } });
function zumMenue() {
  spiel.zustand = 'titel'; spiel.pause = false;
  $('hud').classList.add('versteckt'); $('tod').classList.add('versteckt');
  $('titel').classList.remove('versteckt');
}

// =====================================================================
//  HAUPTSCHLEIFE
// =====================================================================
function update(dt) {
  spiel.zeit += dt;
  if (spiel.zustand === 'spiel' && ich) FS.rundeTick(dt, ich.held);
  if (spiel.zustand === 'spiel' && !spiel.pause && neu.KeyH) {
    if (!ich.lebt || imSpawn(ich)) {
      spiel.pause = true; maus.links = maus.rechts = false;
      $('heldwahl').classList.add('sichtbar-wahl');
      if (document.exitPointerLock && gesperrt()) document.exitPointerLock();
      zeigeHeldwahl();
    } else meldung('Held wechseln geht nur im Spawn!', '#fff');
  }
  if (spiel.zustand === 'spiel' && netz.gast) {
    // 🌐 Gast: nur eigene Tasten schicken, eigene Bewegung vorausrechnen, den Rest vom Gastgeber anzeigen
    if (ich.lebt && !spiel.pause) spielerSteuerung(); else leereEingabe(ich);
    gastSteuerung(dt);
    vorhersage(ich, dt);
    gastHeldenGlaetten(dt);
    projektileGast(dt);
    zonenGast(dt);
  } else if (spiel.zustand === 'spiel' && (!spiel.pause || netz.host)) {
    // Online läuft das Spiel weiter, auch wenn der Gastgeber gerade im Menü ist
    if (ich.lebt && !spiel.pause) spielerSteuerung(); else leereEingabe(ich);
    if (netz.host) gastEingabenAnwenden();
    for (const a of spiel.helden) if (!a.istSpieler) botDenken(a, dt);
    for (const a of spiel.helden) {
      handeln(a, dt);
      if (!a.lebt) { a.respawnT -= dt; if (a.respawnT <= 0) spawnen(a); }
    }
    if (netz.host) gastKantenLoeschen();
    auseinander();
    projektileUpdate(dt);
    zonenUpdate(dt);
    if (spiel.zustand === 'spiel') modusUpdate(dt);
    if (netz.host && spiel.zustand === 'spiel') hostSenden(dt);
  }
  const P = spiel.punkt;
  const pf = P.besitzer ? TEAMFARBE[P.besitzer] : 0xffffff;
  punktObj.ring.material.color.setHex(P.offenT > 0 ? 0x999999 : pf);
  punktObj.flaeche.material.color.setHex(pf);
  punktObj.holo.material.color.setHex(pf);
  punktObj.lichtsaeule.material.color.setHex(pf);
  punktObj.holo.rotation.y += dt * 1.5; punktObj.holo.position.y = 3.2 + Math.sin(spiel.zeit * 2) * 0.25;
  if (kartenObj) kartenObj.update(dt, spiel.zeit);
  modusOptik(dt);
  effekteUpdate(dt);
  if (spiel.zustand === 'spiel' || spiel.zustand === 'ende') { modelleUpdate(dt); kameraUpdate(dt); hudUpdate(dt); }
  else {
    kamera.position.set(MITTE.x + Math.cos(spiel.zeit * 0.1) * 48, 26, MITTE.z + Math.sin(spiel.zeit * 0.1) * 38);
    kamera.lookAt(MITTE.x, 0, MITTE.z);
    if (vm) vm.gruppe.visible = false;
  }
  for (const k in neu) delete neu[k];
}
function rendern() {
  if (!renderer) return;
  renderer.clear();
  renderer.render(scene, kamera);
  if (spiel.zustand === 'spiel' && vm && vm.gruppe.visible) { renderer.clearDepth(); renderer.render(vmScene, vmKamera); }
}
// Fürs Menü: eine zufällige Karte im Hintergrund zeigen
ladeKarte(Math.floor(Math.random() * KARTEN.length));
let letzte = performance.now();
function schleife(t) {
  const dt = Math.min(0.05, (t - letzte) / 1000); letzte = t;
  update(dt); rendern();
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);

// =====================================================================
//  🌐 ONLINE MIT FREUNDEN (PeerJS mit Raum-Code – wie bei deinen anderen Spielen)
//  Der Gastgeber rechnet alles. Gäste schicken Tasten und bekommen "Bilder" zurück.
// =====================================================================
const PEERJS_URL = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const VORSILBE = 'heldensturm-raum-';   // damit sich die Codes nicht mit anderen Spielen mischen
const MAX_SPIELER = 10, SNAP_RATE = 15, EINGABE_RATE = 40;
const SPIEL_VERSION = new URL(import.meta.url).searchParams.get('v') || '?';
// Diese Werte jedes Helden werden an die Gäste geschickt
const NF_ZAHL = ['yaw', 'pitch', 'hp', 'extra', 'gross', 'munition', 'energie', 'flug', 'spannung', 'ladung', 'feld', 'quelle', 'muscheln', 'mech', 'jagd', 'genau', 'ladungen', 'aufgeladen'];
const NF_UHR = ['riese', 'rollen', 'klingen', 'block', 'schwingT', 'betaeubt', 'unsichtbar', 'eisblock', 'rutschen', 'schneesturm', 'verstaerker',
  'steinhaut', 'rueckstoss', 'sprintT', 'ansturm', 'gefangen', 'gleiten', 'verlangsamt', 'tempoT', 'tempoMult', 'ladeT',
  'schnaufen', 'walze', 'blubbern', 'lichtstrahl',
  'spurT', 'spaehT', 'schattenT', 'freiflug', 'erloesung', 'fluchT', 'bollwerk', 'speerWirbel', 'erdstoss',
  'sonne', 'gezogen', 'wut', 'schwarm', 'flatterform', 'wirbel', 'gehackt', 'kraftT', 'bestaeubung', 'schlafT', 'heilVerbot', 'power', 'tonne', 'hackT',
  'netzblick', 'panzer', 'boostT', 'hakenT', 'feldAnT', 'brennt', 'roller', 'gefesselt', 'otterT', 'heulen', 'welle', 'strom', 'mondT'];
const rd4 = v => Math.round(v * 10000) / 10000;
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const heldNr = id => spiel.helden.find(h => h.id === id) || null;
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ----- Persönliche Rückmeldungen (Treffer-Kreuz, "AU", Tod ...) gehen nur an den, den es betrifft -----
const PERS = {
  treffer: k => trefferAnzeige(k),
  zahl: (id, m, k) => { const z = heldNr(id); if (z) schadensZahl(z, m, k); },
  au: () => { blitzRot(); SFX.au(); },
  kill: n => { SFX.kill(); elimMeldung('AUSGESCHALTET: ' + n); FS.rundeKill(); },
  tod: qid => { SFX.tot(); zeigeTod(heldNr(qid)); FS.rundeTod(); },
  heil: () => heilBlitz(),
  laden: () => SFX.laden(),
  wackeln: x => { wackeln = Math.max(wackeln, x); },
  meldung: (t, f) => meldung(t, f),
  belebt: () => { $('tod').classList.add('versteckt'); meldung('✨ WIEDERBELEBT!', '#ffe066'); },
  block: () => SFX.block(),
};
function pers(h, typ, ...args) {
  if (!h) return;
  if (h === ich) PERS[typ](...args);
  else if (h.peerId && netz.host) { const g = netz.gaeste.get(h.peerId); if (g) g.pevt.push([typ, ...args]); }
}

// ----- Verbindung -----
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
  let c = '';
  for (let k = 0; k < 4; k++) c += z[Math.floor(Math.random() * z.length)];
  return c;
}
function fehlerText(e) {
  if (e && e.type === 'peer-unavailable') return 'Raum nicht gefunden – stimmt der Code?';
  if (e && (e.type === 'network' || e.type === 'server-error')) return 'Keine Verbindung zum Vermittlungs-Server (Internet?)';
  return (e && (e.type || e.message)) || 'unbekannter Fehler';
}
// PeerJS verschickt JSON nur bis ca. 16 KB – größere Nachrichten werden in Stücke geteilt (wie bei Farming)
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
  const n = ($('onName').value || '').trim().slice(0, 12) || 'Held' + Math.floor(rnd(10, 99));
  try { localStorage.setItem('heldensturm-name', n); } catch (e) { /* egal */ }
  return n;
}

// ----- Gastgeber -----
async function raumErstellen(versuch = 0) {
  if (netz.peer && versuch === 0) return;
  netz.name = meinName();
  onStatus('⏳ Raum wird erstellt …');
  try { await ladePeerJS(); } catch (e) { onStatus('❌ Online konnte nicht geladen werden (Internet?)'); return; }
  const code = neuerCode();
  const peer = new window.Peer(VORSILBE + code);
  netz.peer = peer;
  peer.on('open', () => {
    Object.assign(netz, { aktiv: true, host: true, gast: false, code, laeuft: false });
    lobbyZeigen();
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
  if (!d || typeof d !== 'object') return;
  let g = netz.gaeste.get(conn.peer);
  if (d.t === 'hallo') {
    if (g) return;
    if (netz.gaeste.size + 1 >= MAX_SPIELER) { senden(conn, { t: 'voll' }); setTimeout(() => conn.close(), 500); return; }
    g = { pid: conn.peer, conn, name: String(d.n || 'Gast').slice(0, 12), looks: FS.looksPruefen(d.lk), held: null, imSpiel: false, ein: null, seq: 0, kante: {}, pevt: [] };
    netz.gaeste.set(conn.peer, g);
    if (d.v !== SPIEL_VERSION) senden(conn, { t: 'version' });
    lobbySenden();
    if ($('lobby').classList.contains('versteckt')) meldung(`👋 ${g.name} ist im Raum!`, '#9fd4ff'); else lobbyZeigen();
    SFX.punkt();
    return;
  }
  if (!g) return;
  if (d.t === 'tschuess') { gastWeg(conn.peer); return; }
  if (d.t === 'i') {
    g.ein = d; g.seq = d.s;
    if (d.sh) g.kante.sh = 1; if (d.e) g.kante.e = 1; if (d.q) g.kante.q = 1; if (d.r) g.kante.r = 1;
  } else if (d.t === 'held') {
    const a = g.held;
    if (a && HELDEN[d.h] && spiel.zustand === 'spiel' && (!a.lebt || imSpawn(a)) && a.held !== d.h) { setzeHeld(a, d.h); fx('held', a.id, d.h); }
  }
}
function gastWeg(pid) {
  const g = netz.gaeste.get(pid);
  if (!g) return;
  netz.gaeste.delete(pid);
  if (g.held) {   // Sein Held spielt als Bot weiter
    const a = g.held;
    a.istSpieler = false; a.peerId = null; a.name = g.name + ' 🤖'; leereEingabe(a);
    if (a.plakette) a.plakette.letzt = '';
  }
  if (netz.aktiv) meldung(`👋 ${g.name} hat das Spiel verlassen.`, '#9fd4ff');
  lobbySenden();
  if (!$('lobby').classList.contains('versteckt')) lobbyZeigen();
}
// Wer spielt mit? (Gastgeber zuerst)
function lobbyListe() { return [{ pid: 'host', name: netz.name, g: null }, ...[...netz.gaeste.values()].map(g => ({ pid: g.pid, name: g.name, g }))]; }
function teamsVerteilen(n) {
  const t = [];
  for (let i = 0; i < n; i++) t.push(netz.einst.modus === 'gegeneinander' ? (i % 2 ? 'rot' : 'blau') : (i < 5 ? 'blau' : 'rot'));
  return t;
}
function lobbySenden() {
  if (!netz.host) return;
  const liste = lobbyListe(), teams = teamsVerteilen(liste.length);
  const sp = liste.map((s, i) => [s.name, teams[i]]);
  for (const g of netz.gaeste.values()) senden(g.conn, { t: 'lobby', sp, ei: netz.einst, laeuft: netz.laeuft });
}
function onlineStarten() {
  if (!netz.host) return;
  const liste = lobbyListe(), teams = teamsVerteilen(liste.length);
  spiel.schwierigkeit = netz.einst.schw;
  const k = netz.einst.karte === 'zufall' ? Math.floor(Math.random() * KARTEN.length) : +netz.einst.karte;
  spielVorbereiten(k, netz.einst.spielmodus);
  const namen = mischen(BOT_NAMEN), startHeld = () => wahl(Object.keys(HELDEN));
  ich = null;
  ich = neuerHeld(startHeld(), teams[0], true, netz.name);
  ich.looks = FS.meineLooks();
  spiel.helden.push(ich);
  for (const g of netz.gaeste.values()) { g.held = null; g.imSpiel = false; }
  liste.slice(1).forEach((s, i) => {
    const a = neuerHeld(startHeld(), teams[i + 1], true, s.name);
    a.peerId = s.pid; a.looks = s.g.looks || {}; s.g.held = a; s.g.imSpiel = true; s.g.ein = null; s.g.kante = {}; s.g.pevt = []; s.g.seq = 0;
    spiel.helden.push(a);
  });
  for (const t of ['blau', 'rot']) {   // freie Plätze bekommen Bots
    const n = spiel.helden.filter(h => h.team === t).length;
    for (const h of aufstellung().slice(0, Math.max(0, 5 - n))) spiel.helden.push(neuerHeld(h, t, false, namen.pop()));
  }
  for (const h of spiel.helden) { baueModell(h); spawnen(h); }
  baueWaffe(ich.held);
  baueFaehigkeitenAnzeige();
  netz.laeuft = true; netz.evt = []; netz.snapT = 0; netz.statT = 0;
  const h = spiel.helden.map(a => [a.id, a.held, a.team, a.name, a.looks]);
  for (const s of liste.slice(1)) senden(s.g.conn, { t: 'start', k, mo: spiel.modus, schw: spiel.schwierigkeit, h, du: s.g.held.id });
  lobbySenden();
  onlineSpielBeginnt();
}
function onlineSpielBeginnt() {
  for (const id of ['titel', 'online', 'lobby', 'ende', 'pause', 'tod']) $(id).classList.add('versteckt');
  $('killfeed').innerHTML = '';
  FS.rundeStart();
  spiel.zustand = 'spiel';
  $('hud').classList.remove('versteckt');
  meldung(`${MODI[spiel.modus].symbol} ${MODI[spiel.modus].ziel}`, '#ffb13b');
  spiel.pause = true;   // erst Helden wählen
  zeigeHeldwahl();
}
// Tasten der Gäste auf ihre Helden übertragen
function gastEingabenAnwenden() {
  for (const g of netz.gaeste.values()) {
    const a = g.held, d = g.ein;
    if (!a || !g.imSpiel || !a.istSpieler) continue;
    if (!d) { leereEingabe(a); continue; }
    let vx = +d.x || 0, vz = +d.z || 0; const l = Math.hypot(vx, vz); if (l > 1) { vx /= l; vz /= l; }
    Object.assign(a.ein, { vx, vz, springen: !!d.j, feuer: !!d.f, rmb: !!d.m, shift: !!g.kante.sh, e: !!g.kante.e, q: !!g.kante.q, r: !!g.kante.r });
    if (a.lebt && isFinite(d.y) && isFinite(d.p)) { a.yaw = d.y; a.pitch = clamp(d.p, -1.5, 1.5); }
  }
}
function gastKantenLoeschen() { for (const g of netz.gaeste.values()) g.kante = {}; }
function heldZeile(a) {
  const r = [a.id, ...v3(a.pos), ...v3(a.vel), a.lebt ? 1 : 0, a.amBoden ? 1 : 0, a.lied === 'heil' ? 0 : 1, a.ein.feuer ? 1 : 0,
    a.heilZiel ? a.heilZiel.id : 0, a.schild && a.schild.aktiv ? 1 : 0, a.schild ? Math.round(a.schild.hp) : 0];
  for (const f of NF_ZAHL) r.push(f === 'yaw' || f === 'pitch' ? rd4(a[f]) : rd(a[f]));
  for (const f of NF_UHR) r.push(rd(Math.max(0, a[f])));
  return r;
}
const statZeilen = () => spiel.helden.map(a => [a.id, a.statistik.elims, a.statistik.tode, Math.round(a.statistik.schaden), Math.round(a.statistik.heilung)]);
// 15-mal pro Sekunde: allen Gästen ein "Bild" vom Spiel schicken
function hostSenden(dt) {
  netz.snapT -= dt; netz.statT -= dt;
  if (netz.snapT > 0) return;
  netz.snapT = 1 / SNAP_RATE;
  const P = spiel.punkt;
  const basis = {
    t: 's', h: spiel.helden.map(heldZeile), e: netz.evt,
    p: [P.besitzer || '', rd(P.einnahme.blau), rd(P.einnahme.rot), rd(P.prozent.blau), rd(P.prozent.rot), rd(P.offenT), P.umkaempft ? 1 : 0],
    pf: spiel.projektile.filter(p => p.art === 'haft' && (p.klebt || p.liegt)).map(p => [p.id, ...v3(p.pos)]),
    pv: spiel.projektile.filter(p => ['qualle', 'tonne', 'muschel', 'blatt', 'mech', 'wasserkugel', 'keks'].includes(p.art)).map(p => [p.id, ...v3(p.pos), ...v3(p.vel)]),
    tu: spiel.zonen.filter(z => z.art === 'turm').map(z => [z.id, rd(z.kopf.rotation.y)]),
    mo: modusPaket(),
  };
  if (netz.statT <= 0) { netz.statT = 1; basis.st = statZeilen(); }
  for (const g of netz.gaeste.values()) {
    if (!g.imSpiel || !g.held) continue;
    const a = g.held;
    senden(g.conn, { ...basis, pe: g.pevt, ack: g.seq, me: [rd(a.ult), rd(a.respawnT), rd(Math.max(0, a.eulenblick)), rd(a.cd.rmb), rd(a.cd.shift), rd(a.cd.e), a.schild ? rd(Math.max(0, a.schild.brechT)) : 0] });
    g.pevt = [];
  }
  netz.evt = [];
}
function hostSpielEnde(sieger) {
  netz.laeuft = false;
  const st = statZeilen();
  for (const g of netz.gaeste.values()) if (g.imSpiel) senden(g.conn, { t: 'ende', s: sieger, st });
  for (const g of netz.gaeste.values()) { g.imSpiel = false; g.held = null; }
  lobbySenden();
}

// ----- Gast -----
async function beitreten() {
  const code = ($('onCode').value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) { onStatus('Der Code hat 4 Zeichen, z. B. K7PX'); return; }
  if (netz.peer) return;
  netz.name = meinName();
  onStatus('⏳ Verbinde …');
  try { await ladePeerJS(); } catch (e) { onStatus('❌ Online konnte nicht geladen werden (Internet?)'); return; }
  const peer = new window.Peer();
  netz.peer = peer;
  peer.on('open', () => {
    const conn = peer.connect(VORSILBE + code, { serialization: 'json', reliable: true });
    netz.conn = conn;
    conn.on('open', () => {
      Object.assign(netz, { aktiv: true, host: false, gast: true, code, laeuft: false, spieler: [] });
      senden(conn, { t: 'hallo', n: netz.name, v: SPIEL_VERSION, lk: FS.meineLooks() });
      lobbyZeigen();
    });
    conn.on('data', d => {
      if (d && d.t === 'teil') { teilEmpfangen(d, 'host', gastEmpfangen); return; }
      gastEmpfangen(d);
    });
    conn.on('close', () => { if (netz.conn === conn) onlineVerlassen('Die Verbindung zum Gastgeber ist weg.'); });
  });
  peer.on('error', e => { if (netz.peer === peer) onlineVerlassen(fehlerText(e)); });
}
function gastEmpfangen(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'lobby') {
    netz.spieler = d.sp || []; netz.einst = d.ei || netz.einst; netz.laeuft = !!d.laeuft;
    if (!$('lobby').classList.contains('versteckt')) lobbyZeigen();
  } else if (d.t === 'tschuess') onlineVerlassen('Der Gastgeber hat den Raum geschlossen.');
  else if (d.t === 'voll') onlineVerlassen('Der Raum ist voll (10 Spieler).');
  else if (d.t === 'version') meldung('⚠️ Ihr habt verschiedene Spiel-Versionen! Drückt beide Strg + F5.', '#ffb13b');
  else if (d.t === 'start') gastStart(d);
  else if (d.t === 's' && spiel.zustand === 'spiel') bildAnwenden(d);
  else if (d.t === 'ende' && spiel.zustand === 'spiel') {
    statsAnwenden(d.st);
    spielEnde(d.s);
  }
}
function gastStart(d) {
  if (!KARTEN[d.k] || !Array.isArray(d.h)) return;
  spielVorbereiten(d.k, d.mo);
  spiel.schwierigkeit = d.schw;
  ich = null;
  for (const [id, held, team, name, lk] of d.h) {
    if (!HELDEN[held]) continue;
    const a = neuerHeld(held, team, id === d.du, String(name));
    a.looks = FS.looksPruefen(lk);
    a.id = id; a.lebt = false; a.todesT = 9;
    if (id === d.du) ich = a;
    spiel.helden.push(a);
  }
  if (!ich) return;
  for (const h of spiel.helden) baueModell(h);
  baueWaffe(ich.held);
  baueFaehigkeitenAnzeige();
  netz.verlauf = []; netz.seq = 0; netz.kanten = {}; netz.laeuft = true;
  onlineSpielBeginnt();
}
// Eigene Tasten zum Gastgeber schicken (40-mal pro Sekunde)
function gastSteuerung(dt) {
  const e = ich.ein, k = netz.kanten;
  if (e.shift) k.sh = 1; if (e.e) k.e = 1; if (e.q) k.q = 1; if (e.r) k.r = 1;
  ich.zoom = ich.held === 'nox' && e.rmb && ich.lebt && ich.betaeubt <= 0 && ich.eisblock <= 0;
  netz.sendeT -= dt;
  if (netz.sendeT > 0) return;
  netz.sendeT = 1 / EINGABE_RATE;
  const s = ++netz.seq;
  senden(netz.conn, { t: 'i', s, x: rd(e.vx), z: rd(e.vz), j: e.springen ? 1 : 0, f: e.feuer ? 1 : 0, m: e.rmb ? 1 : 0, sh: k.sh || 0, e: k.e || 0, q: k.q || 0, r: k.r || 0, y: rd4(ich.yaw), p: rd4(ich.pitch) });
  netz.kanten = {};
  netz.verlauf.push({ s, pos: ich.pos.clone(), vel: ich.vel.clone() });
  if (netz.verlauf.length > 120) netz.verlauf.shift();
}
// Ereignisse vom Gastgeber nachspielen (Effekte, Töne, neue Geschosse ...)
const EV = {
  sf: (n, p, v) => { if (SFX_ROH[n]) SFX_ROH[n](p ? v * lautVon(V3(p)) : v); },
  li: (a, b, f, l, von) => { const start = von && ich && von === ich.id && ich.lebt ? waffenSpitze() : V3(a); linie(start, V3(b), f, l); },
  fu: (p, f, n) => funke(V3(p), f, Math.min(n, 30)),
  ek: (p, r, f, l) => effektKugel(V3(p), r, f, l),
  ri: (p, r, f) => ringEffekt(V3(p), r, f),
  bl: id => { const h = heldNr(id); if (h) blaseEffekt(h); },
  fi: (a, b) => { const x = heldNr(a), y = heldNr(b); if (x && y) fischEffekt(x, y); },
  ei: id => { const h = heldNr(id); if (h) eisEffekt(h); },
  st: id => { const h = heldNr(id); if (h) sturmEffekt(h); },
  wk: (p, r, d) => warnKreis(V3(p), r, d),
  bo: id => { const h = heldNr(id); if (h) bogenEffekt(h); },
  bz: p => blitzEffekt(V3(p)),
  ne: id => { const h = heldNr(id); if (h) nebelEffekt(h); },
  es: (p, vx, vz, l) => erdspiesseEffekt(V3(p), { x: vx, z: vz }, l),
  u: id => { const h = heldNr(id); if (h) ultiMeldung(h); },
  kf: (q, z) => { const zz = heldNr(z); if (zz) killfeed(heldNr(q), zz); },
  m: (t, f, mitTon) => { meldung(t, f); if (mitTon) SFX.punkt(); },
  pk: t => punktMeldung(t),
  tm: (t, wir, die, f) => teamMeldung(t, wir, die, f),
  pn: (id, art, p, v, g, r) => { const mesh = projektilMesh(art, r); mesh.position.set(p[0], p[1], p[2]); scene.add(mesh); spiel.projektile.push({ id, art, pos: V3(p), vel: V3(v), g, r, t: 0, mesh }); },
  pw: id => { const p = spiel.projektile.find(x => x.id === id); if (p) p.weg = true; },
  zn: (id, art, p, team) => neueZone(art, V3(p), { team }, id),
  zw: id => { const z = spiel.zonen.find(x => x.id === id); if (z) { z.weg = true; scene.remove(z.mesh); } },
  held: (id, h) => { const a = heldNr(id); if (a && HELDEN[h] && a.held !== h) { setzeHeld(a, h); if (a === ich) baueFaehigkeitenAnzeige(); } },
};
function statsAnwenden(st) {
  if (!Array.isArray(st)) return;
  for (const [id, el, to, sc, he] of st) { const a = heldNr(id); if (a) Object.assign(a.statistik, { elims: el, tode: to, schaden: sc, heilung: he }); }
}
function bildAnwenden(d) {
  for (const e of d.e || []) { const f = EV[e[0]]; if (f) try { f(...e.slice(1)); } catch (x) { /* egal */ } }
  for (const e of d.pe || []) { const f = PERS[e[0]]; if (f) try { f(...e.slice(1)); } catch (x) { /* egal */ } }
  const P = spiel.punkt, p = d.p;
  if (p) Object.assign(P, { besitzer: p[0] || null, einnahme: { blau: p[1], rot: p[2] }, prozent: { blau: p[3], rot: p[4] }, offenT: p[5], umkaempft: !!p[6] });
  for (const r of d.h || []) {
    const a = heldNr(r[0]); if (!a) continue;
    const S = new THREE.Vector3(r[1], r[2], r[3]), V = new THREE.Vector3(r[4], r[5], r[6]);
    const warLebt = a.lebt, lebt = !!r[7];
    a.amBoden = !!r[8]; a.lied = r[9] ? 'tempo' : 'heil'; a.ein.feuer = a === ich ? a.ein.feuer : !!r[10];
    a.netzFeuer = !!r[10];
    a.heilZiel = r[11] ? heldNr(r[11]) : null;
    if (a.schild) { a.schild.aktiv = !!r[12]; a.schild.hp = r[13]; }
    let i = 14;
    for (const f of NF_ZAHL) { const v = r[i++]; if (a === ich && (f === 'yaw' || f === 'pitch')) continue; a[f] = v; }
    for (const f of NF_UHR) a[f] = r[i++];
    a.lebt = lebt;
    if (warLebt && !lebt) a.todesT = 0;
    if (a === ich) eigeneKorrektur(a, S, V, warLebt, lebt, d.ack);
    else {
      a.netzPos = S; a.netzVel = V; a.netzT = performance.now();
      if (!lebt || !warLebt) { a.pos.copy(S); a.vel.copy(V); }
      if (!warLebt && lebt) a.yaw = r[14];
      a.netzYaw = r[14];
    }
  }
  if (d.me && ich) { const m = d.me; ich.ult = m[0]; ich.respawnT = m[1]; ich.eulenblick = m[2]; ich.cd.rmb = m[3]; ich.cd.shift = m[4]; ich.cd.e = m[5]; if (ich.schild) ich.schild.brechT = m[6]; }
  for (const [id, x, y, z] of d.pf || []) { const pr = spiel.projektile.find(q => q.id === id); if (pr) { pr.fest = true; pr.pos.set(x, y, z); } }
  modusPaketAnwenden(d.mo);
  for (const [id, x, y, z, vx, vy, vz] of d.pv || []) { const pr = spiel.projektile.find(q => q.id === id); if (pr) { pr.pos.set(x, y, z); pr.vel.set(vx, vy, vz); } }
  for (const [id, w] of d.tu || []) { const z = spiel.zonen.find(q => q.id === id); if (z) z.kopfYaw = w; }
  statsAnwenden(d.st);
}
// Passt meine vorausgerechnete Position zu dem, was der Gastgeber sagt? Wenn nicht: sanft verbessern.
function eigeneKorrektur(a, S, V, warLebt, lebt, ack) {
  if (!lebt) { a.pos.copy(S); a.vel.set(0, 0, 0); netz.verlauf = []; return; }
  if (!warLebt) {   // gerade wiederbelebt
    a.pos.copy(S); a.vel.copy(V); netz.verlauf = []; a.todesT = 0;
    a.yaw = a.team === 'blau' ? -Math.PI / 2 : Math.PI / 2; a.pitch = 0;
    $('tod').classList.add('versteckt');
    return;
  }
  if (a.sprintT > 0 || a.ansturm > 0) { a.pos.copy(S); a.vel.copy(V); netz.verlauf = []; return; }
  const vl = netz.verlauf, k = vl.findIndex(x => x.s === ack);
  if (k < 0) {   // nichts zum Vergleichen: einfach langsam hinziehen
    if (a.pos.distanceTo(S) > 4) a.pos.copy(S); else a.pos.lerp(S, 0.1);
    return;
  }
  const h = vl[k], fehler = S.clone().sub(h.pos);
  const korr = fehler.length() > 3 ? fehler : fehler.multiplyScalar(0.2);   // weit weg (z. B. Teleport) = sofort hin
  a.pos.add(korr);
  for (let j = k + 1; j < vl.length; j++) vl[j].pos.add(korr);
  const dv = V.clone().sub(h.vel);
  if (dv.length() > 5) {   // Wegstoßen, Sprung-Fähigkeit … vom Gastgeber übernehmen
    a.vel.add(dv); for (let j = k + 1; j < vl.length; j++) vl[j].vel.add(dv);
    if (dv.y > 3) a.amBoden = false;
  }
  vl.splice(0, k + 1);
}
// Die anderen Helden weich zwischen den "Bildern" bewegen
function gastHeldenGlaetten(dt) {
  const jetzt = performance.now();
  for (const a of spiel.helden) {
    if (a === ich || !a.netzPos || !a.lebt) continue;
    const alter = Math.min(0.2, (jetzt - a.netzT) / 1000);
    const ziel = a.netzPos.clone().addScaledVector(a.netzVel, alter);
    if (a.amBoden) ziel.y = Math.max(a.netzPos.y, ziel.y);
    if (a.pos.distanceTo(ziel) > 6) a.pos.copy(ziel); else a.pos.lerp(ziel, Math.min(1, dt * 14));
    a.vel.copy(a.netzVel);
    let dw = a.netzYaw - a.yaw; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); a.yaw += dw * Math.min(1, dt * 16);
    if (a.amBoden && Math.hypot(a.vel.x, a.vel.z) > 0.5) a.laufPhase += dt * Math.hypot(a.vel.x, a.vel.z) * 1.6;
  }
}

// ----- Raum verlassen -----
function onlineVerlassen(text) {
  const war = netz.aktiv || netz.peer;
  // Allen "Tschüss" sagen, dann kurz danach die Verbindung schließen
  if (netz.host) for (const g of netz.gaeste.values()) senden(g.conn, { t: 'tschuess' });
  else if (netz.conn) senden(netz.conn, { t: 'tschuess' });
  const altPeer = netz.peer;
  if (altPeer) setTimeout(() => { try { altPeer.destroy(); } catch (e) { /* egal */ } }, 400);
  Object.assign(netz, { aktiv: false, host: false, gast: false, peer: null, conn: null, laeuft: false, evt: [], spieler: [] });
  netz.gaeste.clear();
  if (!war) return;
  for (const h of spiel.helden) h.peerId = null;
  if (text) {
    if (document.exitPointerLock && gesperrt()) document.exitPointerLock();
    for (const id of ['lobby', 'ende', 'pause', 'heldwahl', 'tod', 'hud']) $(id).classList.add('versteckt');
    spiel.zustand = 'titel'; spiel.pause = false;
    $('online').classList.remove('versteckt');
    onStatus('❌ ' + text);
  }
}

// ----- Menüs -----
function onlineMenue() {
  $('titel').classList.add('versteckt');
  $('online').classList.remove('versteckt');
  try { $('onName').value = localStorage.getItem('heldensturm-name') || ''; } catch (e) { /* egal */ }
  onStatus('');
}
function lobbyZeigen() {
  for (const id of ['titel', 'online', 'ende', 'pause', 'heldwahl', 'hud', 'tod']) $(id).classList.add('versteckt');
  spiel.zustand = 'lobby';
  $('lobby').classList.remove('versteckt');
  $('lobCode').textContent = netz.code;
  let liste;
  if (netz.host) { const l = lobbyListe(), t = teamsVerteilen(l.length); liste = l.map((s, i) => [s.name + (i === 0 ? ' 👑' : ''), t[i]]); }
  else liste = netz.spieler;
  $('lobSpieler').innerHTML = liste.map(([n, t]) => `<div class="lobSp ${t === 'rot' ? 'rot' : 'blau'}">${t === 'rot' ? '🔴' : '🔵'} ${esc(n)}</div>`).join('') || '<div class="lobSp">⏳ …</div>';
  const E = netz.einst;
  const karteName = E.karte === 'zufall' ? '🎲 Zufall' : KARTEN[+E.karte] ? KARTEN[+E.karte].symbol + ' ' + KARTEN[+E.karte].name : '?';
  const modusName = (E.modus === 'gegeneinander' ? '⚔️ Gegeneinander' : '🤝 Zusammen gegen Bots') + ' · ' + (MODI[E.spielmodus] ? MODI[E.spielmodus].symbol + ' ' + MODI[E.spielmodus].name : '');
  const schwName = ['😊 Leicht', '😐 Mittel', '😈 Schwer'][E.schw] || '';
  if (netz.host) {
    $('lobEinst').innerHTML = `Spiel: <select id="lobSpielmodus">${Object.entries(MODI).map(([id, m]) => `<option value="${id}">${m.symbol} ${m.name}</option>`).join('')}</select><br><br>
      Teams: <select id="lobModus"><option value="zusammen">🤝 Zusammen gegen Bots</option><option value="gegeneinander">⚔️ Gegeneinander</option></select>
      &nbsp; Karte: <select id="lobKarte"><option value="zufall">🎲 Zufall</option>${KARTEN.map((k, i) => `<option value="${i}">${k.symbol} ${k.name}</option>`).join('')}</select>
      &nbsp; Bots: <select id="lobSchw"><option value="0">😊 Leicht</option><option value="1">😐 Mittel</option><option value="2">😈 Schwer</option></select>`;
    $('lobModus').value = E.modus; $('lobKarte').value = E.karte; $('lobSchw').value = E.schw; $('lobSpielmodus').value = E.spielmodus || 'punkt';
    $('lobSpielmodus').onchange = () => { E.spielmodus = $('lobSpielmodus').value; lobbySenden(); };
    $('lobModus').onchange = () => { E.modus = $('lobModus').value; lobbySenden(); lobbyZeigen(); };
    $('lobKarte').onchange = () => { E.karte = $('lobKarte').value; lobbySenden(); };
    $('lobSchw').onchange = () => { E.schw = +$('lobSchw').value; lobbySenden(); };
    $('lobInfo').textContent = `${liste.length} von ${MAX_SPIELER} Spielern · freie Plätze bekommen Bots`;
  } else {
    $('lobEinst').innerHTML = `${modusName} · ${karteName} · Bots ${schwName}`;
    $('lobInfo').textContent = netz.laeuft ? '⏳ Das Spiel läuft gerade – in der nächsten Runde bist du dabei!' : '⏳ Warte, bis der Gastgeber startet …';
  }
  $('lobStart').style.display = netz.host ? '' : 'none';
}
$('online-knopf').onclick = () => { audioStart(); onlineMenue(); };
$('onErstellen').onclick = () => { audioStart(); raumErstellen(); };
$('onBeitreten').onclick = () => { audioStart(); beitreten(); };
$('onCode').addEventListener('keydown', e => { if (e.code === 'Enter') beitreten(); });
$('onZurueck').onclick = () => { onlineVerlassen(''); $('online').classList.add('versteckt'); zumMenue(); };
$('lobStart').onclick = () => { audioStart(); onlineStarten(); };
$('lobVerlassen').onclick = () => { onlineVerlassen(''); $('lobby').classList.add('versteckt'); zumMenue(); };

window.HS = { spiel, HELDEN, KARTEN, get ich() { return ich; }, neuesSpiel, setzeHeld, update, tasten, maus, neu, netz, hostEmpfangen, gastEmpfangen, onlineStarten, lobbyListe };
