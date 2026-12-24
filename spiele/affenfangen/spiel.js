// =====================================================================
//  🐒 AFFEN-FANGEN – ein eigenes Kletter-Fangspiel von Tobias
//  Man bewegt sich NUR mit den Händen: Hand festhalten, Kopf bewegen,
//  dadurch schiebt man den Körper – loslassen = fliegen!
// =====================================================================
import * as THREE from 'three';
// 🧪 VR-Test ohne Brille: Metas kostenloser WebXR-Emulator (iwer + devui, MIT) tut so, als wäre eine Quest 3 da.
//    Nur mit ?vrtest in der Adresse – sonst wird nichts davon geladen.
const VR_TEST = /[?&]vrtest/.test(location.search);
if (VR_TEST) {
  try {
    const { XRDevice, metaQuest3 } = await import('iwer');
    const { DevUI } = await import('@iwer/devui');
    const geraet = new XRDevice(metaQuest3);
    geraet.installRuntime({ forceInstall: true });   // Edge hat selbst ein (leeres) navigator.xr – trotzdem den Emulator nehmen
    new DevUI(geraet);
    window.vrTestGeraet = geraet;
  } catch (e) { console.warn('VR-Emulator konnte nicht laden', e); }
}
import { weitereKarten } from './karten.js?v=35';
import { fotosFuerKarte, fotoMerken, fotoStand } from './texturen.js?v=2';
import { weiteBauen, WEIT, THEMEN as WEIT_THEMEN } from './weite.js?v=2';   // 🌍 riesige Welt um jede Karte
import * as ANI from './animation.js?v=2';
import { koerperSpiel } from './koerper.js?v=5';
import { meshSchnitt } from './schnitt.js?v=2';
import { speedrunBauen, SR_ZEIT } from './speedrun.js?v=12';
import { basisBauen, basisTyp, MINEN_ZAHL } from './basis.js?v=10';
import { verwandlungBauen, VW_ZEIT } from './verwandlung.js?v=1';
import { kinoGrafik } from './grafik.js?v=4';
import { aufgabenBauen } from './aufgaben.js?v=1';
import { kosmetikAnbauen, koOk, zufallsKo, laden, bananenDazu, ladenZeigen, KOSMETIK, SLOTS, koSichern } from './kosmetik.js?v=8';

const VERSION = 48;
const VORSILBE = 'affenfangen-raum-';
const PEERJS_URL = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const MAX_SPIELER = 10;

// Körper-Maße (1 Einheit = 1 Meter)
const R = 0.4;            // Körper-Radius
const AUGE = 0.3;         // Augen über Körpermitte
const AUGE_MONSTER = 0.7;  // 👹 Hunter sind größer → sie schauen von weiter oben
let augeH = AUGE;         // meine Augenhöhe gerade (gleitet weich um)
const augeVon = e => e === ich ? augeH : e.art !== 'bot' && e.lava && spiel.modus !== 'frei' ? AUGE_MONSTER : AUGE * grVon(e);
const grVon = e => e.gr || 1;   // 📏 Größe (nur in der Sandbox anders als 1)
let rad = R;             // Körper-Radius für die Wand-Prüfung gerade
const REICH = 1.6;        // so weit reicht eine Hand
const SCHWERKRAFT = 14;
const MAX_FLUG = 12.5;    // schnellster Schwung
const RAND = 48;          // Urwald geht von -48 bis 48

const $ = id => document.getElementById(id);
// 🥽 VR-Zustand (früh, weil stimmungSetzen ihn schon beim Laden braucht)
const vr = {
  an: false, sitzung: null, basis: null, yaw: 0,
  kopf: new THREE.Vector3(0, 1.4, 0), kopfQ: new THREE.Quaternion(), kopfAlt: null,
  ctrl: [0, 1].map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), da: false, knopf: {} })),
  handW: [new THREE.Vector3(), new THREE.Vector3()], handQ: [new THREE.Quaternion(), new THREE.Quaternion()],
  handAlt: [null, null], handRoh: [null, null], normale: [new THREE.Vector3(), new THREE.Vector3()],
  stick: {}, drehSperre: false,
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (a, b) => a + Math.random() * (b - a);
const r2 = x => Math.round(x * 100) / 100;

const FARBEN = ['#8a5a32', '#d98a3d', '#f2d16b', '#8d8d8d', '#3b3b3b', '#e86f9a', '#6fb3ff', '#62c46b', '#a67cff', '#ffffff', '#ff5a5a', '#2fd1c4'];
const BOT_NAMEN = ['Kokos', 'Mango', 'Flitzi', 'Wuschel', 'Bambus', 'Kiwi', 'Zappel', 'Pfirsich', 'Brummi', 'Lulu'];
const MODUS_NAME = { lava: '👹 Monster-Seuche', fangen: '🖐️ Klassisch Fangen', raeuber: '👮 Räuber und Gendarm', seeker: '🔎 Seeker', jagd: '🔁 Immer-Wieder-Fangen', verwandlung: '🎭 Verwandlung', speedrun: '⚡ Speedrun', basis: '⛏️ Basis + Mine', sandbox: '🧪 Sandbox', frei: '🌴 Freies Klettern' };
const START_SCHUTZ = 3;   // so viele Sekunden kann am Rundenanfang keiner gefangen werden
const JAGD_ZIEL = 15, JAGD_MONSTER = 2, JAGD_SCHUTZ = 3;   // 🔁 Immer-Wieder-Fangen: so oft müssen die Monster jemanden erwischen
const SEEKER_SPIELER = 5, SEEKER_ZEIT = 120;   // 🔎 Seeker-Modus: fest, kann man nicht bearbeiten
const RUNDEN_ZEIT = { verwandlung: VW_ZEIT, seeker: 120, jagd: 180, speedrun: 300, basis: 99999, sandbox: 99999, raeuber: 180, lava: 150, parasit: 150, fangen: 120, frei: 0 };
const ENDLOS = 99999;   // ♾️ Runde ohne Zeitlimit
const SONAR_ZEIT = 45;
const AUFDECK_ZEIT = 30, AUFDECK_DAUER = 5;   // 📡 alle 30 s sieht jeder jeden für 5 s als Drahtgitter
// 👹 Die Monster – jedes hat seine eigene, feste Waffe (Taste R), keine Spezialkräfte
const MONSTER = {
  grimm: { ab: 0, name: '🪨 Grubengrimm', waffe: 'hacke', kraft: '⛏️ Spitzhacke', abk: 7, arm: 0xb07c2a, reich: 2.4 },   // halb Affe, halb Maulwurf: verschollener Plüsch-Bergmann (Idee: „Pickaxe“ aus GILLA)
  robo: { ab: 3, name: '🤖 Schrotti', waffe: 'bohrer', kraft: '📡 Radar', abk: 18, arm: 0x8a8f96, reich: 2.0 },
  moder: { ab: 6, name: '🍄 Moderbart', waffe: 'saege', kraft: '💨 Stinkwolke', abk: 12, arm: 0x7c838c, reich: 2.0 },
  faul: { ab: 8, name: '🧟 Faulzahn', waffe: 'gebiss', kraft: '🦷 Kopf abbeißen', abk: 1, arm: 0x39452c, reich: 2.5 },   // eigener Zombie-Plüschaffe (Idee: „Rot" aus GILLA): packen, ranziehen, Kopf abbeißen
  cyborg: { ab: 10, name: '🦾 Cyborg', waffe: 'robohand', kraft: '🦾 Robo-Faust', abk: 1, arm: 0x8a8a8e, reich: 2.2 },   // halb Affe, halb Roboter
  verschollen: { ab: 15, name: '🤍 Verschollener', waffe: 'dolch', kraft: '🗡️ Dolch in der Hand', abk: 1, arm: 0xe8e4dc, reich: 2.0 },   // weißer Kuschelaffe, Mund weggerissen
  hammertimer: { ab: 20, name: '🔨 Hammertimer', waffe: 'hammer', kraft: '🔨 Druckwelle + Platthauen', abk: 1, arm: 0xc81e1e, reich: 2.5 },   // knallroter Affe, hohle Augenhöhlen
  knochen: { ab: 25, name: '🦴 Knochenspießer', waffe: 'zinken', kraft: '🦴 Aufspießen', abk: 1, arm: 0x24606e, reich: 2.3 },   // eigenes Monster (Idee: „The Skewer" aus GILLA): Knochen-Spieße fahren aus der Hand
  hunter: { ab: 30, name: '🦍 Hunter', waffe: 'keine', kraft: '✊ Packen & Reißen', abk: 1, arm: 0x3a3a40, reich: 2.6 },   // keine Waffe: kann nur packen und reißen
};
const MONSTER_TYPEN = Object.keys(MONSTER);
// 🔓 Monster freispielen: `ab` = so viele Fänge (als Monster jemanden erwischt) brauchst du insgesamt
function faenge() { try { return Math.max(0, Math.floor((JSON.parse(localStorage.getItem('affenfangen-stat')) || {}).gefangen || 0)); } catch (e) { return 0; } }
const monsterFrei = t => faenge() >= (MONSTER[monsterOk(t)].ab || 0);
const monsterFehlt = t => Math.max(0, (MONSTER[monsterOk(t)].ab || 0) - faenge());
// 🪓 Waffen der Monster (Taste R) – wer getroffen wird, ist gefangen
const WAFFEN = {
  hacke: { name: '⛏️ Spitzhacke', kraft: 'Schlägt Teile ab', abk: 0.9 },
  bohrer: { name: '🌀 Bohr-Arm', kraft: 'Mehrzweckhand: R = Bohrer raus/rein · E = Löcher bohren · F = durch Wände', abk: 7 },
  saege: { name: '🪚 Kettensäge', kraft: 'Mehrzweckhand: R = Säge raus/rein · E = überall durchsägen (Watte!) · F = Turbo', abk: 7 },
  robohand: { name: '🦾 Robo-Faust', kraft: 'Schlägt Kopf, Arme, Beine & Schwanz ab', abk: 0.75 },
  hammer: { name: '🔨 Hammer', kraft: 'Berührung = ZERPLATZT · R = Druckwelle 💫', abk: 1.6 },
  zinken: { name: '🦴 Knochen-Spieße', kraft: 'R = Spieße raus · Q / E = aufspießen · R = auseinanderreißen', abk: 0.7 },
  dolch: { name: '🗡️ Dolch', kraft: 'Sticht schnell zu – schlägt ab, worauf du zielst', abk: 0.5 },
  gebiss: { name: '🦷 Gebiss', kraft: 'Packen, ranziehen, Kopf abbeißen', abk: 1 },
  keine: { name: '✊ Hände', kraft: 'Packen & Reißen', abk: 1 },
};
const WAFFEN_TYPEN = Object.keys(WAFFEN).filter(w => w !== 'keine' && w !== 'gebiss');
const istHunter = e => monsterOk(e.monsterTyp) === 'hunter';
const istBohrer = e => monsterOk(e.monsterTyp) === 'robo';
const istFaul = e => monsterOk(e.monsterTyp) === 'faul';           // 🧟 Faulzahn
const istCyborg = e => monsterOk(e.monsterTyp) === 'cyborg';
const istSchlag = w => w === 'hacke' || w === 'robohand' || w === 'dolch' || w === 'hammer' || w === 'zinken';   // 🦴 Ausfahr-Spieße auch   // 🗡️ Dolch auch   // ⛏️ Spitzhacke + 🦾 Robo-Faust: schlagen Teile ab
const istKnochen = e => monsterOk(e.monsterTyp) === 'knochen';   // 🦴 Knochenspießer
const SPIESS_TEMPO = 0.65;   // 🐢 mit ausgefahrener Waffe (Spieße, Bohrer, Säge) nur 65 % so schnell – außer im Turbo
const spiessBremse = e => (istKnochen(e) || istMz(e)) && istMonster(e) && e.waffeAus && !(e.turboT > 0) ? SPIESS_TEMPO : istFaul(e) && istMonster(e) ? 1.06 : 1;   // 🧟 Faulzahn: ein kleines bisschen schneller
function beideHaende(w) { return w === 'zinken'; }   // 🦴 Knochen-Spieße sitzen an BEIDEN Händen
const waffenHand = e => istMz(e) && e.waffeAus;   // 🦾 Waffe draußen → mit der rechten Hand kann man nicht greifen, klettern oder sich abstoßen
const armWaffe = e => istBohrer(e) || istCyborg(e) || istSaege(e) || istHammer(e);   // rechts sitzt die Waffe direkt am Arm (🤖 Schrotti + 🍄 Moderbart: in der Mehrzweckhand)           // Waffe sitzt direkt am rechten Arm (keine Hand)
const kannPacken = e => istHunter(e) || istBohrer(e) || istCyborg(e) || istFaul(e);
const istSaege = e => monsterOk(e.monsterTyp) === 'moder';         // 🪚 Moderbart
const istMz = e => istBohrer(e) || istSaege(e);                      // 🦾 MEHRZWECKHAND: Roboterhand ↔ Waffe (Taste R)
const waffeBereit = e => !(istMz(e) || istKnochen(e)) || (e.waffeAus && (e.mzA ?? 1) > 0.95);   // Waffe ganz ausgefahren?
const istHammer = e => monsterOk(e.monsterTyp) === 'hammertimer';  // 🔨 Hammertimer
const kannGreifen = e => kannPacken(e) || istSaege(e) || istHammer(e);   // Spieler dürfen damit Affen packen
const nurLinks = e => istCyborg(e) || istHammer(e) || (istMz(e) && e.waffeAus);   // 🦾 Mehrzweckhand eingefahren = Roboterhand: kann auch rechts packen       // rechts steckt die Waffe → packen nur mit LINKS   // 🦍 Hunter reißt, 🤖 Schrotti packt links und bohrt rechts
const waffeOk = t => WAFFEN[t] ? t : 'hacke';
const monsterOk = t => Object.hasOwn(MONSTER, t) ? t : 'grimm';   // auch das alte, gespeicherte 'parasit' wird zum Grubengrimm
const monsterEmoji = t => MONSTER[monsterOk(t)].name.split(' ')[0];

// ---------------------------------------------------------------------
//  Grafik
// ---------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true });   // stencil = für echte Bohrlöcher
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);

const szene = new THREE.Scene();
szene.background = new THREE.Color(0x9fdcff);
szene.fog = new THREE.Fog(0xa8dcc0, 28, 95);
const kamera = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.05, 300);
szene.add(kamera);

szene.add(new THREE.HemisphereLight(0xcff0ff, 0x2d4a1e, 1.0));
const sonne = new THREE.DirectionalLight(0xfff1d0, 2.0);
sonne.position.set(25, 45, 15);
sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 140 });   // wandert mit der Kamera mit
sonne.shadow.bias = -0.0005;
szene.add(sonne); szene.add(sonne.target);
// ☀️ Schatten folgen dir (sonst wären sie auf großen Karten zu unscharf)
function sonneFolgen() {
  const x = Math.round(kamera.position.x / 2) * 2, z = Math.round(kamera.position.z / 2) * 2;
  if (karte.sonneWeg) { const y = Math.round(kamera.position.y / 2) * 2, [a, b, c] = karte.sonneWeg; sonne.position.set(x + a, y + b, z + c); sonne.target.position.set(x, y, z); sonne.target.updateMatrixWorld(); return; }   // ⚡ Speedrun: hoch oben in der Luft
  sonne.position.set(x + 25, 55, z + 15); sonne.target.position.set(x, 0, z); sonne.target.updateMatrixWorld();
}

// 🌙 Nacht für die Parasit-Jagd
const himmel = szene.children.find(o => o.isHemisphereLight);
const kopflampe = new THREE.PointLight(0xfff0c8, 0, 16, 1.4);
kamera.add(kopflampe); kopflampe.position.set(0, 0.1, 0);
const kopfSpot = new THREE.SpotLight(0xfff0c8, 0, 30, 0.55, 0.5, 1.2);
kamera.add(kopfSpot); kamera.add(kopfSpot.target); kopfSpot.target.position.set(0, 0, -1);
let nachtAn = false, sichtWeite = 1;   // 📏 Riesen sehen weiter durch den Nebel
function stimmungSetzen(nacht) {
  nachtAn = nacht;
  const s = karte ? karte.stimmung : { himmel: 0x9fdcff, nebel: 0xa8dcc0, near: 28, far: 95, hemi: 0xcff0ff, boden: 0x2d4a1e, hemiI: 1.0, sonne: 2.0, sonneFarbe: 0xfff1d0 };
  szene.background.set(nacht ? 0x070b14 : s.himmel);
  szene.fog.color.set(nacht ? 0x070b14 : s.nebel);
  szene.fog.near = (nacht ? 4 : s.near) * sichtWeite; szene.fog.far = (nacht ? 34 : s.far) * sichtWeite;
  himmel.color.set(s.hemi); himmel.groundColor.set(s.boden);
  himmel.intensity = nacht ? 0.22 : s.hemiI;
  sonne.intensity = nacht ? (s.sonne ? 0.25 : 0) : s.sonne; sonne.color.set(nacht ? 0x8fa8ff : s.sonneFarbe);
  sonne.castShadow = s.sonne > 0 && !vr.an;   // 🥽 in VR keine Schatten (sonst ruckelt die Brille)
  kopflampe.intensity = nacht ? 1.2 : 0; kopfSpot.intensity = nacht ? 14 : 0;
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
});

// Zufall mit Startwert: Die Karte sieht bei allen gleich aus
function zufall(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------- Texturen selbst malen ----------
function malTextur(gr, malen) {
  const c = document.createElement('canvas'); c.width = c.height = gr;
  const g = c.getContext('2d'); malen(g, gr, zufall(gr * 7 + malen.length));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function flecken(g, gr, z, farben, anzahl, min, max) {
  for (let i = 0; i < anzahl; i++) {
    g.fillStyle = farben[Math.floor(z() * farben.length)];
    g.globalAlpha = 0.25 + z() * 0.5;
    g.beginPath(); g.arc(z() * gr, z() * gr, min + z() * (max - min), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
const TEX = {
  gras: malTextur(256, (g, n, z) => { g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#5fa244', '#3f7a2e', '#6bb04c', '#46823a'], 400, 2, 9);
    for (let i = 0; i < 900; i++) { g.strokeStyle = z() < 0.5 ? '#7cc25a' : '#2f6a26'; g.beginPath(); const x = z() * n, y = z() * n; g.moveTo(x, y); g.lineTo(x + z() * 3 - 1.5, y - 4 - z() * 5); g.stroke(); } }),
  rinde: malTextur(128, (g, n, z) => { g.fillStyle = '#6b4526'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 40; i++) { g.fillStyle = z() < 0.5 ? '#4e321b' : '#8a5d36'; g.fillRect(z() * n, 0, 1 + z() * 4, n); } flecken(g, n, z, ['#3f6b2a', '#4e321b'], 30, 2, 6); }),
  holz: malTextur(128, (g, n, z) => { g.fillStyle = '#a8743f'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 16) { g.fillStyle = '#6e4823'; g.fillRect(0, y, n, 2); for (let i = 0; i < 6; i++) { g.fillStyle = z() < 0.5 ? '#94642f' : '#b98552'; g.fillRect(0, y + 3 + z() * 11, n, 1); } }
    for (let i = 0; i < 10; i++) { g.fillStyle = '#5a3a1c'; g.beginPath(); g.arc(z() * n, z() * n, 1.5, 0, 7); g.fill(); } }),
  stein: malTextur(256, (g, n, z) => { g.fillStyle = '#8e8a7c'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 32) { const v = (y / 32) % 2 ? 32 : 0; for (let x = -32; x < n; x += 64) { g.fillStyle = `hsl(45,${6 + z() * 6}%,${48 + z() * 10}%)`; g.fillRect(x + v + 2, y + 2, 60, 28); } }
    flecken(g, n, z, ['#5f8a3c', '#4b7a30', '#6d9b45'], 70, 3, 14); }),
  fels: malTextur(256, (g, n, z) => { g.fillStyle = '#7a7668'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#625f54', '#918c7c', '#56524a', '#4f7a34'], 300, 3, 18); }),
  blatt: malTextur(128, (g, n, z) => { g.fillStyle = '#2f7a2c'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#3f9a38', '#25622a', '#56b046', '#1d5222'], 260, 3, 10); }),
};
const MAT = {
  rinde: new THREE.MeshStandardMaterial({ map: TEX.rinde, roughness: 1 }),
  holz: new THREE.MeshStandardMaterial({ map: TEX.holz, roughness: 0.9 }),
  stein: new THREE.MeshStandardMaterial({ map: TEX.stein, roughness: 0.95 }),
  fels: new THREE.MeshStandardMaterial({ map: TEX.fels, roughness: 1 }),
  blatt: new THREE.MeshStandardMaterial({ map: TEX.blatt, roughness: 0.9 }),
  blatt2: new THREE.MeshStandardMaterial({ map: TEX.blatt, color: 0x9ad07a, roughness: 0.9 }),
  liane: new THREE.MeshStandardMaterial({ color: 0x3e6b25, roughness: 1 }),
  pilzStiel: new THREE.MeshStandardMaterial({ color: 0xf3ead2, roughness: 0.8 }),
  pilzHut: new THREE.MeshStandardMaterial({ color: 0xe23b3b, roughness: 0.5 }),
  punkt: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
  wasser: new THREE.MeshStandardMaterial({ color: 0x3aa6d8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.78 }),
};

fotoMerken({ rinde: [TEX.rinde], bretter: [TEX.holz], tempel: [TEX.stein], fels: [TEX.fels], wiese: [TEX.gras], laub: [TEX.blatt] });   // 🧱 echte Fotos dazu (texturen.js)

// ---------------------------------------------------------------------
//  🌴 Die Karte: Dschungel-Tempel
// ---------------------------------------------------------------------
const KOLL = [];     // Kollisions-Formen
const FASSBAR = [];  // alles, woran man sich festhalten kann
const kartenGruppe = new THREE.Group(); szene.add(kartenGruppe);   // alles von der aktuellen Karte

function texturMass(geo, maße) {
  // Textur so strecken, dass 1 Bild = 2 Meter (sonst sieht alles verzerrt aus)
  const uv = geo.attributes.uv;
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; uv.setXY(i, uv.getX(i) * maße[f][0] / 2, uv.getY(i) * maße[f][1] / 2);
  }
}
function kiste(x0, y0, z0, x1, y1, z1, mat, art = 'stein', extra = {}) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const geo = new THREE.BoxGeometry(w, h, d);
  texturMass(geo, [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]);
  const m = new THREE.Mesh(geo, mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = m.receiveShadow = true; m.userData.art = art;
  kartenGruppe.add(m); FASSBAR.push(m);
  KOLL.push({ typ: 'box', x0, y0, z0, x1, y1, z1, ...extra });
  return m;
}
function saeule(x, z, r, y0, y1, mat, art = 'holz', extra = {}) {
  const h = y1 - y0;
  const geo = new THREE.CylinderGeometry(r * 0.92, r, h, 18);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * r, uv.getY(i) * h / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; m.userData.art = art;
  kartenGruppe.add(m); FASSBAR.push(m);
  KOLL.push({ typ: 'zyl', x, z, r, y0, y1, ...extra });
  return m;
}
function deko(geo, mat, x, y, z, schatten = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = schatten; m.receiveShadow = true; kartenGruppe.add(m); return m;
}

function boden(mat, art, gr = 200, wdh = 60) {
  const geo = new THREE.PlaneGeometry(gr, gr);
  geo.attributes.uv.array.forEach((v, i, a) => { a[i] = v * wdh; });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.art = art;
  kartenGruppe.add(m); FASSBAR.push(m);
  return m;
}
const GRAS_MAT = new THREE.MeshStandardMaterial({ map: TEX.gras, roughness: 1 });
function bauUrwald() {
  const z = zufall(4242);
  boden(GRAS_MAT, 'gras');

  // Felswände rundherum (man kann daran hochklettern!)
  kiste(-RAND - 3, 0, -RAND - 3, -RAND, 9, RAND + 3, MAT.fels, 'stein');
  kiste(RAND, 0, -RAND - 3, RAND + 3, 9, RAND + 3, MAT.fels, 'stein');
  kiste(-RAND, 0, -RAND - 3, RAND, 9, -RAND, MAT.fels, 'stein');
  kiste(-RAND, 0, RAND, RAND, 9, RAND + 3, MAT.fels, 'stein');

  // 🌳 Urwald-Riese in der Mitte
  saeule(0, 0, 2.2, 0, 16, MAT.rinde, 'holz');
  for (const [y, aussen] of [[4, 4.6], [8, 4.0], [12, 3.4]]) {
    const i = 2.2, d = 0.35;
    kiste(-aussen, y, i, aussen, y + d, aussen, MAT.holz, 'holz');
    kiste(-aussen, y, -aussen, aussen, y + d, -i, MAT.holz, 'holz');
    kiste(i, y, -i, aussen, y + d, i, MAT.holz, 'holz');
    kiste(-aussen, y, -i, -i, y + d, i, MAT.holz, 'holz');
  }
  kiste(-2.6, 16, -2.6, 2.6, 16.35, 2.6, MAT.holz, 'holz');   // Krähennest ganz oben
  for (let k = 0; k < 7; k++) {
    const w = k / 7 * Math.PI * 2;
    deko(new THREE.SphereGeometry(4.2, 14, 10), MAT.blatt, Math.cos(w) * 5.5, 18 + z() * 2, Math.sin(w) * 5.5);
  }
  deko(new THREE.SphereGeometry(4.5, 14, 10), MAT.blatt, 0, 22.5, 0);
  // Lianen
  for (let k = 0; k < 14; k++) {
    const w = z() * Math.PI * 2, rr = 3 + z() * 4, l = 3 + z() * 6;
    deko(new THREE.CylinderGeometry(0.04, 0.04, l, 5), MAT.liane, Math.cos(w) * rr, 15.5 - l / 2, Math.sin(w) * rr, false);
  }

  // 🌲 Kleinere Bäume mit Baumhaus-Plattformen
  const baeume = [[-14, -6], [-14, 8], [14, 10], [24, 10], [-22, -20], [6, -24], [-6, 20], [26, -4]];
  for (const [x, zz] of baeume) {
    saeule(x, zz, 0.7, 0, 9, MAT.rinde, 'holz');
    kiste(x - 1.8, 3.5, zz - 1.8, x + 1.8, 3.85, zz + 1.8, MAT.holz, 'holz');
    for (let k = 0; k < 4; k++) deko(new THREE.SphereGeometry(2.4 + z(), 12, 9), k % 2 ? MAT.blatt : MAT.blatt2, x + rnd(-1.6, 1.6), 9 + z() * 1.6, zz + rnd(-1.6, 1.6));
  }
  kiste(-14.5, 3.5, -4.2, -13.5, 3.8, 6.2, MAT.holz, 'holz');   // Hängebrücke
  kiste(15.8, 3.5, 9.5, 22.2, 3.8, 10.5, MAT.holz, 'holz');

  // 🛕 Tempel
  const tx = 18, tz = -18;
  kiste(tx - 6, 0, tz - 6, tx + 6, 2.5, tz + 6, MAT.stein);
  kiste(tx - 4, 2.5, tz - 4, tx + 4, 5, tz + 4, MAT.stein);
  kiste(tx - 2, 5, tz - 2, tx + 2, 7.5, tz + 2, MAT.stein);
  kiste(tx - 1.5, 0, tz + 6, tx + 1.5, 1.25, tz + 7.2, MAT.stein);
  kiste(tx - 1.5, 2.5, tz + 4, tx + 1.5, 3.75, tz + 5, MAT.stein);
  kiste(tx - 1.5, 5, tz + 2, tx + 1.5, 6.25, tz + 3, MAT.stein);
  for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) saeule(tx + a, tz + b, 0.25, 7.5, 10, MAT.stein, 'stein');
  kiste(tx - 2.4, 10, tz - 2.4, tx + 2.4, 10.5, tz + 2.4, MAT.stein);

  // 🏛️ Ruinen
  saeule(-24, 14, 0.6, 0, 5.5, MAT.stein, 'stein');
  saeule(-24, 20, 0.6, 0, 5.5, MAT.stein, 'stein');
  saeule(-19, 14, 0.6, 0, 3.5, MAT.stein, 'stein');
  saeule(-19, 20, 0.6, 0, 2, MAT.stein, 'stein');
  kiste(-24.6, 5.5, 13.4, -23.4, 6.1, 20.6, MAT.stein);
  kiste(-21, 0, 16.5, -17, 0.9, 17.7, MAT.stein);   // umgefallene Säule

  // 🪨 Felsen und Kisten
  kiste(6.5, 0, 11, 9.5, 1.6, 14, MAT.fels);
  kiste(-9, 0, -9, -7, 1.1, -7, MAT.fels);
  kiste(24, 0, 17, 28, 3, 22, MAT.fels);
  kiste(-28, 0, -6, -25, 2.2, -2, MAT.fels);
  kiste(4.4, 0, -6.6, 5.6, 1.2, -5.4, MAT.holz, 'holz');
  kiste(4.6, 1.2, -6.4, 5.4, 2.0, -5.6, MAT.holz, 'holz');
  kiste(-5.6, 0, 5.4, -4.4, 1.2, 6.6, MAT.holz, 'holz');

  // 🍄 Hüpfpilze
  for (const [x, zz] of [[8, 0], [-7, -14], [-26, 2], [4, 15], [28, 4], [-12, 26]]) {
    saeule(x, zz, 0.35, 0, 1.2, MAT.pilzStiel, 'pilz');
    KOLL.push({ typ: 'zyl', x, z: zz, r: 1.6, y0: 1.2, y1: 1.95, huepf: true });
    const hut = deko(new THREE.SphereGeometry(1.65, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.pilzHut, x, 1.15, zz);
    hut.scale.y = 0.55; hut.userData.art = 'pilz'; FASSBAR.push(hut);
    for (let k = 0; k < 6; k++) {
      const w = k / 6 * Math.PI * 2;
      deko(new THREE.SphereGeometry(0.17, 8, 6), MAT.punkt, x + Math.cos(w) * 0.95, 1.88, zz + Math.sin(w) * 0.95, false);
    }
  }

  // 🌊 Bach mit Baumstamm-Brücke
  const bach = deko(new THREE.PlaneGeometry(RAND * 2, 4), MAT.wasser, 0, 0.04, 27, false);
  bach.rotation.x = -Math.PI / 2;
  kiste(-6, 0, 24.6, -4.8, 0.6, 29.4, MAT.rinde, 'holz');
  kiste(14, 0, 26.4, 15.2, 0.5, 27.6, MAT.fels);

  // Büsche (nur zum Anschauen)
  for (let k = 0; k < 40; k++) {
    const x = rnd(-30, 30), zz = rnd(-30, 30);   // (draußen macht karten.js noch viel mehr Grünzeug)
    if (KOLL.some(c => c.typ === 'box' ? (x > c.x0 - 1 && x < c.x1 + 1 && zz > c.z0 - 1 && zz < c.z1 + 1) : Math.hypot(x - c.x, zz - c.z) < c.r + 1)) continue;
    if (Math.hypot(x, zz) < 12 || (zz > 24 && zz < 30)) continue;
    const b = deko(new THREE.SphereGeometry(0.6 + z() * 0.6, 10, 8), z() < 0.5 ? MAT.blatt : MAT.blatt2, x, 0.3, zz);
    b.scale.y = 0.7;
  }
  // Dschungel hinter den Felsen
  for (let k = 0; k < 46; k++) {
    const w = k / 46 * Math.PI * 2, rr = RAND + 9 + z() * 10;
    const x = Math.cos(w) * rr * 1.05, zz = Math.sin(w) * rr * 1.05, h = 12 + z() * 10;
    deko(new THREE.CylinderGeometry(0.8, 1.1, h, 8), MAT.rinde, x, h / 2, zz, false);
    deko(new THREE.SphereGeometry(5 + z() * 3, 10, 8), z() < 0.5 ? MAT.blatt : MAT.blatt2, x, h + 2, zz, false);
  }
}

// ---------------------------------------------------------------------
//  🗺️ Alle Karten
// ---------------------------------------------------------------------
const WK = weitereKarten({ THREE, kiste, saeule, deko, boden, malTextur, flecken, zufall, gruppe: kartenGruppe, koll: KOLL, fassbar: FASSBAR,
  ich: () => ich, klang: () => (ac ? { ton, rauschen } : null), probe: (n, l) => probe(n, l, 0.5), meldung: (h, f, d) => meldung(h, f, d),
  monsterListe: () => MONSTER_TYPEN.map(t => [t, MONSTER[t].name, monsterFrei(t) ? WAFFEN[MONSTER[t].waffe].name : `🔒 noch ${monsterFehlt(t)} Fänge`]), monsterBauen: t => lobbyMonster(t), kamera, mine: () => ({ bauen: BA.lobbyBauen, karte: BA.karte, navi: BA.karte.navi, patrouille: BA.karte.patrouille }) });
// 👹 Monster für die Lobby-Galerie: mit Waffe und Armen in Pose
function lobbyMonster(typ) {
  const m = baueMonster(typ), u = m.userData;
  const w = baueWaffe(MONSTER[typ].waffe); u.haende[1].add(w); if (w.userData.typ === 'hacke') w.rotation.x = -1.2;   // ⛏️ Spitzhacke hochhalten
  if (beideHaende(MONSTER[typ].waffe)) u.haende[0].add(baueWaffe(MONSTER[typ].waffe));
  const ziel = [new THREE.Vector3(-0.55, -0.05, 0.5), new THREE.Vector3(0.5, 0.2, 0.7)];
  for (let i = 0; i < 2; i++) armSetzen(u.arme[i], u.haende[i], u.schulter[i], ziel[i], u.maxArm || 1.1);
  u.pose = t => ANI.pose(m, t, armSetzen);
  return m;
}
const KARTEN = {
  urwald: {
    id: 'urwald', name: '🌴 Urwald-Tempel', rand: RAND, bauen() { bauUrwald(); WK.urwaldExtra(); },
    stimmung: { himmel: 0x9fdcff, nebel: 0xa8dcc0, near: 35, far: 125, hemi: 0xcff0ff, boden: 0x2d4a1e, hemiI: 1.0, sonne: 2.0, sonneFarbe: 0xfff1d0 },
    spawn(i, n) { const w = i / n * Math.PI * 2 + 0.3; return [Math.cos(w) * 10.5, 1, Math.sin(w) * 10.5]; },
    wasser: p => ((p.z > 25 && p.z < 29) || Math.hypot(p.x, p.z + 37) < 4.6) && p.y < 0.9,   // Bach + Teich unterm Wasserfall
    wander: () => new THREE.Vector3(rnd(-42, 42), 0, rnd(-42, 42)),
    update(dt, zeit, nacht) { WK.urwaldUpdate(dt, zeit, nacht); },
    menuKamera(t, k) { k.position.set(Math.cos(t) * 30, 12, Math.sin(t) * 30); k.lookAt(0, 6, 0); },
    klang() { if (spiel.modus !== 'parasit') SFX.vogel(); },
  },
  ...WK.karten,
};
// ⚡ Speedrun: Zufalls-Strecke, Zisch und die Uhr (speedrun.js)
const SR = speedrunBauen({ THREE, kiste, saeule, deko, malTextur, flecken, zufall, gruppe: kartenGruppe, szene, renderer, kamera, baueAffe: (...a) => baueAffe(...a), get armSetzen() { return armSetzen; }, get schulter() { return SCHULTER; }, get SFX() { return SFX; }, get spiel() { return spiel; }, get affen() { return affen; },
  ich: () => ich, meldung: (...a) => meldung(...a), bananen: (...a) => bananenDazu(...a), chef: () => !netz.aktiv || netz.host,
  blick(g, n) { gier = g; nick = n; if (ich) ich.ry = g; verlauf.length = 0; for (const h of hand) h.fest = false; },
  geschafft(z) { if (netz.aktiv && !netz.host) senden(netz.conn, { t: 'srziel', z }); else ereignis({ k: 'srziel', wer: ich.id, z }); } });
KARTEN.speedrun = SR.karte;
// ⛏️ Basis + Mine: sammeln, verkaufen, Mine öffnen – die Monster steuert der Computer (basis.js)
const BA = basisBauen({ THREE, kiste, deko, malTextur, flecken, zufall, boden, kamera, gruppe: kartenGruppe, koll: KOLL, fassbar: FASSBAR, get spiel() { return spiel; }, get affen() { return affen; }, get SFX() { return SFX; }, get hand() { return hand; },
  ich: () => ich, chef: () => !netz.aktiv || netz.host, senden: d => senden(netz.conn, { t: 'ba', d }), ereignis: ev => ereignis(ev), meldung: (...a) => meldung(...a), laerm: (...a) => laermMachen(...a), probe: (...a) => probe(...a), ton: (...a) => ton(...a), flocke: (...a) => flocke(...a),
  beruehrt: (...a) => beruehrt(...a), festgehalten: e => festgehalten(e), armlos: e => armlos(e), erwischtBild: ev => erwischtBild(ev), rauschen: (...a) => rauschen(...a), welle: p => bildWelle(p), handRichtung: (...a) => handRichtung(...a), vrAn: () => vr.an,
  inLobby: () => !!karte.lobby, spawn: i => karte.spawn(i, 24), inBasis: () => (karte.id === 'basis' || karte.lobby) && spiel.laeuft, verkauft: g => AUFG.tat('schrauben', g), heim: () => lobbyBetreten(),
  netzHin(e, p) { if (e.art === 'fremd') e.netzPos = new THREE.Vector3(...p); },
  beleuchten(h, lampe, spot) { himmel.intensity = h; kopflampe.intensity = lampe; kopfSpot.intensity = spot; } });
KARTEN.basis = BA.karte;
// 📋 Tagesaufgaben: 3 am Tag, für alle gleich (aufgaben.js)
const AUFG = aufgabenBauen({ THREE, gruppe: kartenGruppe, jagdZiel: JAGD_ZIEL, get spiel() { return spiel; }, get SFX() { return SFX; }, ich: () => ich, karte: () => karte, bananen: (...a) => bananenDazu(...a), dingArt: n => (BA.test.dinge.get(n) || {}).art });
// 🎭 Verwandlung: einer ist heimlich das Monster (verwandlung.js)
const VW = verwandlungBauen({ THREE, rnd, clamp, kamera, get spiel() { return spiel; }, get affen() { return affen; }, get SFX() { return SFX; }, get karte() { return karte || {}; }, get netz() { return netz; }, get ich() { return ich; }, get ichPack() { return ichPack; },
  stufe: () => botStufe, inWand: p => inWand(p), festgehalten: e => festgehalten(e), beruehrt: (...a) => beruehrt(...a), erwischen: (...a) => erwischen(...a), lavaSetzen: (...a) => lavaSetzen(...a), knastSetzen: (...a) => knastSetzen(...a), rundeEnde: t => rundeEnde(t),
  ereignis: ev => ereignis(ev), senden: (...a) => senden(...a), meldung: (...a) => meldung(...a), escapen: t => escapen(t), probe: (...a) => probe(...a), flocke: (...a) => flocke(...a), waffeText: () => waffeText(), bananen: (...a) => bananenDazu(...a), statistik: f => statistik(f),
  schildSetzen(e) { if (e.schild.parent) e.schild.parent.remove(e.schild); e.schild = namensSchild(VW.schildText(e, e.lava), e.lava); e.modell.add(e.schild); } });
const geistModus = () => spiel.modus === 'seeker' || VW.an();   // 👻 wer gefangen ist, wird ein Geist
const basisAn = () => spiel.modus === 'basis';   // auch in der Lobby: die Mine ist gleich nebenan
const karteWahl = m => m === 'speedrun' ? srKarte() : m === 'basis' ? 'basis' : $('karte').value;   // diese Modi haben eine eigene Karte
const srAn = () => spiel.modus === 'speedrun' && !karte.lobby;
const srKarte = () => { SR.wuerfeln(); SR.L.stufe = +$('stufe').value; return 'speedrun'; };   // jedes Mal eine neue Strecke
// 🌍 In der Sandbox und beim Freien Klettern ist jede Karte riesig (600 × 600 m). Fang-Spiele behalten die normale Größe, sonst findet man sich nie.
const WW = weiteBauen({ THREE, MAT, gruppe: kartenGruppe, koll: KOLL, fassbar: FASSBAR, kiste, malTextur, zufall });
const weitModus = () => spiel.modus === 'sandbox' || spiel.modus === 'frei';
const nurKoll = [KOLL];
function weiteKarte(k) {   // dieselbe Karte, nur mit neuem Rand – das Original bleibt, wie es ist
  const R0 = k.rand, drin = p => Math.max(Math.abs(p.x), Math.abs(p.z)) < R0 + 1;
  const o = Object.create(k, { rand: { value: WEIT, writable: true }, weit: { value: true } });
  if (k.wasser) o.wasser = p => drin(p) && k.wasser(p);
  if (k.navi) o.navi = (a, b) => drin(a) && drin(b) ? k.navi(a, b) : null;
  if (k.schwer) o.schwer = p => k.schwer(p);
  o.wander = () => Math.random() < 0.6 ? k.wander() : new THREE.Vector3(rnd(-130, 130), 0, rnd(-130, 130));
  return o;
}
const KARTEN_IDS = Object.keys(KARTEN);
let karte = null;
function karteOk(id) { return KARTEN[id] ? id : 'urwald'; }
function karteLaden(id, weit = false) {
  platzKarte = '';   // 🧸 sichere Plätze neu suchen
  id = karteOk(id); weit = weit && WEIT_THEMEN.includes(id);
  if (karte && karte.id === id && !!karte.weit === weit && (!karte.kennung || karte.kennung() === karte.gebaut)) return;
  if (karte && karte.abbauen) karte.abbauen();
  for (const o of [...kartenGruppe.children]) { kartenGruppe.remove(o); o.traverse(x => { if (x.geometry) x.geometry.dispose(); }); }
  KOLL.length = 0; FASSBAR.length = 0; WW.weg();
  karte = weit ? weiteKarte(KARTEN[id]) : KARTEN[id];
  karte.bauen(); if (weit) WW.bauen(id, KARTEN[id].rand, (KARTEN[id].absturz ?? 0) + 26);
  if (karte.kennung) karte.gebaut = karte.kennung();
  fotosFuerKarte(kartenGruppe);   // 🧱 Foto-Texturen laden
  if (karte.monsterMarkieren) karte.monsterMarkieren(meineWahl());
  stimmungSetzen(nachtAn);
}
function zufallsSpawn(v) { const [x, y, z] = karte.spawn(Math.floor(Math.random() * 24), 24); return v.set(x, y + 1, z); }
karteLaden('urwald');

// ---------------------------------------------------------------------
//  Kollision: eine Kugel (der Affe) gegen Kisten und Säulen
// ---------------------------------------------------------------------
const KONTAKT = { boden: false, wand: false, huepf: false, wasser: false, decke: false, wnx: 0, wnz: 0, deckeY: 0 };
// 🎠 Mitfahren: Wer auf einer beweglichen Plattform steht (c.bew = Verschiebung, c.dreh = Drehung), fährt mit – einmal pro Bild
const TRAEGER = new WeakMap();
let bildNr = 0;
function mitfahren(p, c) {
  if (TRAEGER.get(p) === bildNr) return;
  TRAEGER.set(p, bildNr);
  if (c.bew) { p.x += c.bew.x; p.z += c.bew.z; if (c.bew.y < 0) p.y += c.bew.y; }
  if (c.dreh && c.dreh.w) { const dx = p.x - c.dreh.x, dz = p.z - c.dreh.z, co = Math.cos(c.dreh.w), si = Math.sin(c.dreh.w); p.x = c.dreh.x + dx * co - dz * si; p.z = c.dreh.z + dx * si + dz * co; }
}
function aufloesen(p, v) {
  KONTAKT.boden = KONTAKT.wand = KONTAKT.huepf = KONTAKT.decke = false;
  if (p.y < rad) { p.y = rad; if (v.y < 0) v.y = 0; KONTAKT.boden = true; }
  for (const l of WW.stand.an ? WW.nahe(p, rad) : nurKoll) for (const c of l) {
    let qx, qy, qz, innen = false, nx = 0, ny = 0, nz = 0, tief = 0;
    if (c.typ === 'box') {
      if (p.x < c.x0 - rad || p.x > c.x1 + rad || p.y < c.y0 - rad || p.y > c.y1 + rad || p.z < c.z0 - rad || p.z > c.z1 + rad) continue;
      qx = clamp(p.x, c.x0, c.x1); qy = clamp(p.y, c.y0, c.y1); qz = clamp(p.z, c.z0, c.z1);
      const dx = p.x - qx, dy = p.y - qy, dz = p.z - qz, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= rad * rad) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; nz = dz / d; tief = rad - d; }
      else innen = true;
      if (innen) {
        const w = [[p.x - c.x0, -1, 0, 0], [c.x1 - p.x, 1, 0, 0], [p.y - c.y0, 0, -1, 0], [c.y1 - p.y, 0, 1, 0], [p.z - c.z0, 0, 0, -1], [c.z1 - p.z, 0, 0, 1]];
        w.sort((a, b) => a[0] - b[0]);
        [tief, nx, ny, nz] = w[0]; tief += rad;
      }
    } else {
      if (p.y < c.y0 - rad || p.y > c.y1 + rad) continue;
      const dx = p.x - c.x, dz = p.z - c.z, dh = Math.hypot(dx, dz);
      if (dh > c.r + rad) continue;
      qy = clamp(p.y, c.y0, c.y1);
      if (dh > c.r) { qx = c.x + dx / dh * c.r; qz = c.z + dz / dh * c.r; } else { qx = p.x; qz = p.z; }
      const ex = p.x - qx, ey = p.y - qy, ez = p.z - qz, d2 = ex * ex + ey * ey + ez * ez;
      if (d2 >= rad * rad) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = ex / d; ny = ey / d; nz = ez / d; tief = rad - d; }
      else {
        const seite = c.r - dh, oben = c.y1 - p.y, unten = p.y - c.y0;
        if (seite <= oben && seite <= unten && dh > 1e-4) { nx = dx / dh; nz = dz / dh; tief = seite + rad; }
        else if (oben <= unten) { ny = 1; tief = oben + rad; } else { ny = -1; tief = unten + rad; }
      }
    }
    p.x += nx * tief; p.y += ny * tief; p.z += nz * tief;
    const vn = v.x * nx + v.y * ny + v.z * nz;
    if (vn < 0) { v.x -= nx * vn; v.y -= ny * vn; v.z -= nz * vn; }
    if (ny > 0.6) { KONTAKT.boden = true; if (c.huepf) KONTAKT.huepf = true; if (c.bew || c.dreh) mitfahren(p, c); }
    else if (Math.abs(ny) < 0.5) {
      KONTAKT.wand = true;
      const h = Math.hypot(nx, nz) || 1; KONTAKT.wnx = nx / h; KONTAKT.wnz = nz / h;   // Richtung weg von der Wand
    } else if (ny < -0.5) { KONTAKT.decke = true; KONTAKT.deckeY = c.y0; }
  }
  KONTAKT.wasser = karte.wasser ? karte.wasser(p) : false;
  return KONTAKT;
}
// In kleinen Schritten bewegen, damit man nicht durch Wände flutscht
function schieben(p, v, dx, dy, dz, radius = R) {
  rad = radius;
  const l = Math.hypot(dx, dy, dz), n = Math.min(700, Math.max(1, Math.ceil(l / Math.min(0.18, Math.max(0.05, radius * 0.6)))));
  const erg = { boden: false, wand: false, huepf: false, wasser: false, decke: false, wnx: 0, wnz: 0, deckeY: 0 };
  let klemmt = 0;
  for (let i = 0; i < n; i++) {
    const ax = p.x, az = p.z;
    p.x += dx / n; p.y += dy / n; p.z += dz / n;
    const k = aufloesen(p, v);
    if (n > 40 && Math.hypot(p.x - ax, p.z - az) < 0.01) { if (++klemmt > 6) i = n; } else klemmt = 0;   // ⚡ Turbo-Tempo gegen eine Wand: nicht hundertmal weiterdrücken
    erg.boden ||= k.boden; erg.huepf ||= k.huepf; erg.wasser ||= k.wasser;
    if (k.wand) { erg.wand = true; erg.wnx = k.wnx; erg.wnz = k.wnz; }
    if (k.decke) { erg.decke = true; erg.deckeY = k.deckeY; }
  }
  rad = R;
  return erg;
}

// ---------------------------------------------------------------------
//  🔊 Geräusche (selbst gebaut mit Web Audio)
// ---------------------------------------------------------------------
let ac = null, hauptLaut = null;
// 🎵 Musik (von der Musik-KI): Menü-Lied, ein Lied pro Karte, nachts bei der Parasit-Jagd das Monster-Lied
const METAL = 4;   // 🤘 monster_metal_v1 … v4: das Kind wollte alle vier, sie laufen der Reihe nach
const MUSIK = { an: localStorage.getItem('affenfangen-musik') !== 'aus', lied: null, el: null, alt: [], darf: false, metal: 1 + Math.floor(Math.random() * METAL) };
function musikWunsch() {
  if (istSandbox() && sb.lied) return sb.lied;   // 🧪 in der Sandbox selbst ausgesucht
  if (!spiel.laeuft || (karte.lobby && !(ich && ich.pos.z < -8))) return 'menu';
  if (karte.lobby) return 'backrooms';   // in der Mine
  if (karte.id === 'speedrun') return 'seeker_daecher';   // ⚡ schnelle Musik
  if (karte.id === 'basis') return 'backrooms';
  if (spiel.modus === 'seeker') return 'seeker_' + karte.id;   // 🤘 Seeker: jede Karte als harte Metal-Version
  if (spiel.modus === 'parasit' || (ich && istMonster(ich))) return 'monster_metal_v' + MUSIK.metal;   // 👹 wer jagt, hört Metal
  return karte.id === 'spukschloss' ? 'spukschloss_v1' : karte.id;   // 👻 es gibt v1–v4, hier steht der Favorit
}
function musikUpdate(dt) {
  const ziel = MUSIK.an && MUSIK.darf ? musikWunsch() : null;
  if (ziel !== MUSIK.lied) {
    if (MUSIK.el) { MUSIK.el.onended = null; MUSIK.alt.push(MUSIK.el); }   // altes Lied leise ausblenden
    const metal = l => /^monster_metal/.test(l || '');
    if (metal(MUSIK.lied) && !metal(ziel)) MUSIK.metal = MUSIK.metal % METAL + 1;   // nächstes Mal als Monster: das nächste Lied
    MUSIK.el = null; MUSIK.lied = ziel;
    if (ziel) {
      const a = new Audio(`assets/musik/${ziel}.ogg`);
      a.loop = !(metal(ziel) && !(istSandbox() && sb.lied));   // 🤘 Metal zu Ende? Dann kommt das nächste der vier
      a.onended = () => { if (MUSIK.el === a) MUSIK.metal = MUSIK.metal % METAL + 1; };
      a.volume = 0; a.play().catch(() => { /* Browser erlaubt es noch nicht */ });
      MUSIK.el = a;
    }
  }
  const laut = 0.35;
  if (MUSIK.el && MUSIK.el.volume < laut) MUSIK.el.volume = Math.min(laut, MUSIK.el.volume + dt * 0.4);
  for (let i = MUSIK.alt.length - 1; i >= 0; i--) {
    const a = MUSIK.alt[i]; a.volume = Math.max(0, a.volume - dt * 0.6);
    if (a.volume <= 0) { a.pause(); MUSIK.alt.splice(i, 1); }
  }
}
function musikKnopf() { $('musikAn').textContent = MUSIK.an ? '🎵 Musik: an' : '🔇 Musik: aus'; }
function musikUmschalten() {
  MUSIK.an = !MUSIK.an;
  try { localStorage.setItem('affenfangen-musik', MUSIK.an ? 'an' : 'aus'); } catch (e) { /* egal */ }
  musikKnopf();
}
// Browser spielen erst Musik, wenn man einmal geklickt oder eine Taste gedrückt hat
for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, () => { MUSIK.darf = true; }, { capture: true });
function audio() {
  if (!ac) { try { ac = new AudioContext(); hauptLaut = ac.createGain(); hauptLaut.gain.value = 0.5; hauptLaut.connect(ac.destination); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume();
  probenLaden(ac);
  return ac;
}
// 🎧 Echte Sounds von der Sound-KI (die Favoriten aus dem Sound-Editor). Jedes Mal eine zufällige Version.
const PROBEN = {   // ⭐ Favoriten vom Sound-Editor (0 = Datei ohne _vN)
  affenschrei: [2, 3, 4], bohren: [1, 2, 3, 4], boing: [2, 3], greifen_holz: [1, 2, 3, 4], hieb: [1, 2, 3, 4],
  knurren: [2, 3, 4], packen: [1, 2, 3, 4], platsch: [0, 2, 3, 4], plopp: [1, 4], reissen: [1, 4], saege: [1, 3, 4],
  sieg_jubel: [1, 2, 3, 4], knopf: [1, 2, 3, 4], landen: [1, 2, 3, 4], hoehle_wind: [1, 2, 4], portal_weich: [1, 2, 3, 4],
  robofaust: [1, 2, 3, 4], dolch_stich: [1, 2, 3, 4], verschollen_stoehnen: [1, 2, 3, 4], bauch_auf: [1, 2, 3, 4],
  geist_buh: [1, 2, 3], hexe_lachen: [2, 3, 4], kessel_blubbern: [2, 3, 4], moebel_knarren: [1, 2, 3, 4],
  eule2: [1, 2, 4],   // 🦉 Favoriten
  faul_biss: [1, 2, 3, 4], faul_stoehnen: [1, 2, 3, 4],   // 🧟
  mz_ausfahren: [1, 2, 3, 4], mz_einfahren: [1, 2, 3, 4], kettensaege_start: [1, 2, 3, 4], kettensaege_schneiden: [1, 2, 3, 4], zinken_schuss: [1, 2, 3, 4], zinken_treffer: [1, 2, 3, 4],
};
const PROBEN_SOFORT = new Set(['faul_biss', 'mz_ausfahren', 'mz_einfahren', 'kettensaege_start', 'kettensaege_schneiden', 'zinken_schuss', 'zinken_treffer']);   // Stille am Anfang überspringen
function stilleAnfang(p) { const d = p.getChannelData(0); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 0.12) return Math.max(0, i / p.sampleRate - 0.015); return 0; }
const probenPuffer = {}, probenZuletzt = {}, probenAb = new WeakMap();
let probenGeladen = false;
function probenLaden(a) {
  if (probenGeladen) return; probenGeladen = true;
  for (const [name, nr] of Object.entries(PROBEN)) {
    probenPuffer[name] = [];
    for (const n of nr) fetch(`assets/sounds/${name}${n ? '_v' + n : ''}.ogg`).then(r => r.arrayBuffer()).then(b => a.decodeAudioData(b)).then(p => { if (PROBEN_SOFORT.has(name)) probenAb.set(p, stilleAnfang(p)); probenPuffer[name].push(p); }).catch(() => { /* dann eben der alte Ton */ });
  }
}
// Spielt einen KI-Sound. Gibt false zurück, wenn er (noch) nicht geladen ist → dann kommt der alte Ton
let stoehnT = 5;
function probe(name, laut = 1, pause = 0.08) {
  const a = audio(); if (!a) return false;
  probenLaden(a);
  const liste = probenPuffer[name];
  if (!liste || !liste.length || !hauptLaut) return false;
  if (a.currentTime - (probenZuletzt[name] || -9) < pause) return true;   // nicht zu oft gleichzeitig
  probenZuletzt[name] = a.currentTime;
  const s = a.createBufferSource(); s.buffer = liste[Math.floor(Math.random() * liste.length)];
  s.playbackRate.value = 0.94 + Math.random() * 0.12;   // jedes Mal ein kleines bisschen anders
  const g = a.createGain(); g.gain.value = Math.min(1.2, laut);
  s.connect(g); g.connect(hauptLaut); s.start(0, probenAb.get(s.buffer) || 0);
  return true;
}
let rauschPuffer = null;
function rauschen(dauer, frq, q, laut, typ = 'bandpass') {
  const a = audio(); if (!a) return;
  if (!rauschPuffer) { rauschPuffer = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = rauschPuffer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = rauschPuffer;
  const f = a.createBiquadFilter(); f.type = typ; f.frequency.value = frq; f.Q.value = q;
  const g = a.createGain(); const t = a.currentTime;
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  s.connect(f); f.connect(g); g.connect(hauptLaut); s.start(t, Math.random() * 0.5); s.stop(t + dauer + 0.05);
}
function ton(frq, dauer, laut = 0.2, typ = 'sine', zu = null, start = 0) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
  o.type = typ; o.frequency.setValueAtTime(frq, t);
  if (zu) o.frequency.exponentialRampToValueAtTime(zu, t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(hauptLaut); o.start(t); o.stop(t + dauer + 0.05);
}
const SFX = {
  tap(art, staerke = 1) {
    const l = clamp(0.15 + staerke * 0.08, 0.1, 0.6);
    if (art === 'holz') { rauschen(0.08, 900, 3, l); ton(220, 0.08, l * 0.5, 'triangle', 150); }
    else if (art === 'stein') { rauschen(0.06, 2400, 2, l); }
    else if (art === 'pilz') { ton(300, 0.12, l * 0.6, 'sine', 160); }
    else if (art === 'metall') { ton(1300, 0.18, l * 0.35, 'square', 900); ton(1900, 0.12, l * 0.25, 'triangle', 1500); }
    else rauschen(0.1, 500, 1.2, l * 0.9);
  },
  boing() { ton(180, 0.35, 0.35, 'sine', 700); ton(360, 0.3, 0.12, 'triangle', 1100); },
  platsch() { rauschen(0.4, 700, 0.8, 0.5, 'lowpass'); },
  gefangen() { ton(520, 0.12, 0.3, 'square', 260); rauschen(0.3, 1200, 1, 0.3); },
  lava() { ton(140, 0.6, 0.35, 'sawtooth', 60); rauschen(0.7, 400, 0.7, 0.4, 'lowpass'); },
  piep() { ton(660, 0.12, 0.2, 'square'); },
  los() { ton(880, 0.35, 0.25, 'square'); ton(1320, 0.35, 0.12, 'square'); },
  sieg() { [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.25, 0.2, 'triangle', null, i * 0.13)); },
  herz(laut) { ton(55, 0.18, laut, 'sine', 40); ton(55, 0.16, laut * 0.8, 'sine', 40, 0.2); },
  sonar() { ton(1200, 1.2, 0.18, 'sine', 900); ton(1800, 0.8, 0.06, 'sine', 1300, 0.05); },
  schleim() { ton(200, 0.5, 0.3, 'sawtooth', 70); rauschen(0.6, 300, 2, 0.5); },
  zellentuer() { rauschen(0.25, 900, 2, 0.4); ton(180, 0.5, 0.25, 'triangle', 90); ton(2400, 0.08, 0.1, 'square', null, 0.06); ton(1900, 0.06, 0.08, 'square', null, 0.16); },
  sirene() { for (let i = 0; i < 8; i++) ton(i % 2 ? 620 : 880, 0.2, 0.1, 'square', null, i * 0.2); },
  befreit() { [392, 523, 659].forEach((f, i) => ton(f, 0.2, 0.18, 'triangle', null, i * 0.08)); },
  knurren() { ton(70, 0.9, 0.25, 'sawtooth', 50); rauschen(0.9, 180, 3, 0.25); },
  grille() { for (let i = 0; i < 3; i++) ton(4200, 0.04, 0.02, 'square', null, i * 0.07); },
  blitz() { ton(1400, 0.3, 0.18, 'sawtooth', 200); rauschen(0.3, 3000, 1, 0.25); },
  netz() { rauschen(0.25, 3500, 1, 0.35); ton(600, 0.2, 0.1, 'triangle', 1200); },
  wolke() { rauschen(1.2, 220, 0.6, 0.5, 'lowpass'); ton(90, 0.8, 0.15, 'sawtooth', 60); },
  sprung() { ton(160, 0.4, 0.3, 'sawtooth', 420); },
  radar() { [0, 0.25, 0.5].forEach(t => ton(1500, 0.15, 0.12, 'square', 1100, t)); },
  hieb() { rauschen(0.18, 1800, 1, 0.35); ton(300, 0.12, 0.15, 'triangle', 120); },
  stoss() { rauschen(0.15, 2600, 2, 0.3); ton(500, 0.1, 0.12, 'sawtooth', 900); },
  bohren(l = 0.3) { const a = audio(); if (!a) return; for (let k = 0; k < 8; k++) ton(170 + k * 6, 0.12, l, 'sawtooth', 150, k * 0.09); rauschen(0.8, 900, 1, l); },
  saege(l = 0.3) { for (let k = 0; k < 18; k++) ton(105 + (k % 2) * 14, 0.13, l, 'sawtooth', 95, k * 0.11); },
  reissen(l = 1) { rauschen(0.3, 2600, 0.8, 0.4 * l); rauschen(0.2, 900, 1.5, 0.3 * l); ton(700, 0.25, 0.12 * l, 'triangle', 180); },
  packen() { ton(120, 0.25, 0.3, 'sawtooth', 70); rauschen(0.2, 500, 1, 0.3); ton(90, 0.9, 0.12, 'sawtooth', 140, 0.15); },
  plopp(i = 0) { ton(380 + i * 70, 0.09, 0.22, 'sine', 950 + i * 90); },
  vogel() { const f = rnd(1800, 3200); ton(f, 0.12, 0.04, 'sine', f * 1.4); ton(f * 1.1, 0.1, 0.035, 'sine', f * 0.8, 0.16); },
};
// 🎧 KI-Sounds statt der alten Piep-Töne (wenn geladen)
{
  const alt = { ...SFX };
  SFX.tap = (art, st = 1) => { if (art === 'holz' && probe('greifen_holz', clamp(0.25 + st * 0.12, 0.2, 0.9), 0.06)) return; alt.tap(art, st); };
  SFX.boing = () => probe('boing', 0.8) || alt.boing();
  SFX.platsch = () => probe('platsch', 0.9) || alt.platsch();
  SFX.gefangen = () => probe('affenschrei', 0.8, 0.3) || alt.gefangen();
  SFX.knurren = () => probe('knurren', 0.9, 0.5) || alt.knurren();
  SFX.hieb = () => probe('hieb', 0.9) || alt.hieb();
  SFX.bohren = (l = 0.3) => probe('bohren', clamp(l * 2.5, 0.2, 1), 0.7) || alt.bohren(l);
  SFX.saege = (l = 0.3) => probe('saege', clamp(l * 2.5, 0.25, 1), 1.5) || alt.saege(l);
  SFX.saegeStart = (l = 0.3) => probe('kettensaege_start', clamp(l * 2.5, 0.05, 1), 0.6) || SFX.saege(l);
  SFX.saegeSchnitt = (l = 0.3) => probe('kettensaege_schneiden', clamp(l * 2.5, 0.25, 1), 1.2) || SFX.saege(l);
  SFX.zinkenTreffer = (l = 1) => probe('zinken_treffer', l, 0.1) || alt.hieb();
  SFX.reissen = (l = 1) => probe('reissen', clamp(l, 0.3, 1), 0.12) || alt.reissen(l);
  SFX.packen = () => probe('packen', 0.9, 0.3) || alt.packen();
  SFX.plopp = (i = 0) => probe('plopp', 0.6, 0.05) || alt.plopp(i);
  SFX.sieg = () => probe('sieg_jubel', 0.85, 1) || alt.sieg();
  SFX.knopf = () => probe('knopf', 0.9, 0.1) || alt.piep();
  SFX.landen = (l = 0.6) => probe('landen', clamp(l, 0.15, 1), 0.15);
  SFX.hoehle = () => probe('hoehle_wind', 0.32, 3.6);
}

// ---------------------------------------------------------------------
//  🐒 Affen-Figuren
// ---------------------------------------------------------------------
const HAUT = 0xe8c39e;
const LAVA_FARBE = new THREE.Color('#ff5a1a');
function namensSchild(text, lava) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#000a'; g.strokeText(text, 128, 34);
  g.fillStyle = lava ? '#ffb070' : '#fff'; g.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  s.scale.set(1.6, 0.4, 1); s.position.y = 1.15;
  return s;
}
const SCHULTER = [new THREE.Vector3(-0.3, 0.12, 0.03), new THREE.Vector3(0.3, 0.12, 0.03)];
const OBEN = new THREE.Vector3(0, 1, 0);

// 🧶 Fell-Muster (hell, wird mit der Affenfarbe eingefärbt) + leichter Glanz am Rand
const FELL_TEX = malTextur(128, (g, n, z) => {
  g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) {
    const x = z() * n, y = z() * n, l = 3 + z() * 6, w = (z() - 0.5) * 0.8;
    g.strokeStyle = z() < 0.5 ? '#ffffff' : '#bdbdbd'; g.globalAlpha = 0.35 + z() * 0.4; g.lineWidth = 1 + z();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); g.stroke();
  }
  g.globalAlpha = 1;
});
FELL_TEX.repeat.set(3, 3);
function randLicht(mat, farbe = 0xfff0dc, staerke = 0.45) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.randFarbe = { value: new THREE.Color(farbe).multiplyScalar(staerke) };
    sh.fragmentShader = 'uniform vec3 randFarbe;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      'float randF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);\n outgoingLight += randFarbe * randF;\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'rand' + farbe + staerke;
  return mat;
}
const AFFE_GEO = {
  kugel: new THREE.SphereGeometry(1, 18, 14), kugelK: new THREE.SphereGeometry(1, 10, 8),
  finger: new THREE.CapsuleGeometry(0.024, 0.06, 4, 8), zeh: new THREE.SphereGeometry(0.045, 8, 6),
  buschel: new THREE.ConeGeometry(0.045, 0.16, 6), braue: new THREE.CapsuleGeometry(0.014, 0.06, 3, 6),
};
// ✋ Hand mit Handfläche, 4 Fingern und Daumen (zeigt nach −y, also den Arm entlang)
function baueHand(hautM) {
  const h = new THREE.Group();
  const ball = new THREE.Mesh(AFFE_GEO.kugel, hautM); ball.scale.set(0.11, 0.1, 0.075); h.add(ball);
  for (let f = 0; f < 4; f++) { const fi = new THREE.Mesh(AFFE_GEO.finger, hautM); fi.position.set((f - 1.5) * 0.042, -0.1, 0.01); fi.rotation.x = 0.25; h.add(fi); }
  const d = new THREE.Mesh(AFFE_GEO.finger, hautM); d.position.set(0.1, -0.03, 0.04); d.rotation.z = 0.9; h.add(d);
  h.traverse(o => { o.castShadow = true; });
  h.userData.affenHand = true;
  return h;
}
function fellMuster(ko) { const it = ko && ko.fell && KOSMETIK[ko.fell]; return it && it.fell ? it.fell() : {}; }
function baueAffe(farbe, ko, fehlt) {
  const g = new THREE.Group();
  const fm = fellMuster(ko);   // 🐯 Fell-Muster aus dem Laden?
  const eigenFarbe = fm.farbe ?? farbe, leucht = fm.leucht === 'eigen' ? eigenFarbe : (fm.leucht ?? 0);
  const fell = randLicht(new THREE.MeshStandardMaterial({ color: eigenFarbe, map: fm.map || FELL_TEX, roughness: fm.rauh ?? 0.95, metalness: fm.metall ?? 0, emissive: leucht, emissiveIntensity: leucht ? (fm.leuchtStaerke ?? 0.5) : 0, emissiveMap: fm.leuchtMap || null }));
  const hautM = randLicht(new THREE.MeshStandardMaterial({ color: HAUT, roughness: 0.7 }), 0xffe8d8, 0.25);
  const dunkelFell = new THREE.MeshStandardMaterial({ color: new THREE.Color(eigenFarbe).multiplyScalar(0.45), roughness: 0.9 });
  const schwarz = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
  const iris = new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.25 });
  const weiss = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const glanz = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const backe = new THREE.MeshStandardMaterial({ color: 0xff8a9a, roughness: 0.8, transparent: true, opacity: 0.55 });
  const teil = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  const K = AFFE_GEO.kugel, KK = AFFE_GEO.kugelK;
  // t = welches Körperteil (fürs Auseinanderfallen wie ein Kuscheltier)
  const t = (m, name) => { m.userData.t = name; return m; };
  // Körper: schlanker Bauch mit heller Bauchfläche + Brustfell
  t(teil(K, fell, 0, -0.05, 0, 0.42 * 0.74, 0.42 * 1.05, 0.42 * 0.72), 'rumpf');
  t(teil(K, hautM, 0, -0.1, 0.16, 0.21, 0.29, 0.17), 'rumpf');
  t(teil(K, fell, 0, 0.2, 0.06, 0.2, 0.12, 0.17), 'rumpf');   // Schultern/Brust (rund statt Kegel)
  // Kopf
  t(teil(K, fell, 0, 0.52, 0, 0.31, 0.31, 0.31), 'kopf');
  // 💗 Herzförmiges Gesicht: zwei Kreise um die Augen + Schnauze
  for (const sx of [-1, 1]) t(teil(K, hautM, sx * 0.095, 0.585, 0.17, 0.13, 0.135, 0.11), 'kopf');
  t(teil(K, hautM, 0, 0.455, 0.19, 0.19, 0.145, 0.15), 'kopf');
  const lider = [], augen = [], brauen = [];
  const au = (m, art) => { augen.push({ m, art, p: m.position.clone(), s: m.scale.clone() }); return m; };
  for (const sx of [-1, 1]) {
    // 👀 große Augen mit brauner Iris, Pupille und Glanzpunkt
    au(t(teil(K, weiss, sx * 0.1, 0.6, 0.255, 0.07, 0.078, 0.05), 'kopf'), 'weiss');
    au(t(teil(KK, iris, sx * 0.098, 0.597, 0.293, 0.046, 0.05, 0.022), 'kopf'), 'iris');
    au(t(teil(KK, schwarz, sx * 0.097, 0.597, 0.308, 0.026, 0.028, 0.012), 'kopf'), 'pupille');
    au(t(teil(KK, glanz, sx * 0.1 + 0.016, 0.615, 0.317, 0.011, 0.011, 0.006), 'kopf'), 'glanz');
    const lid = t(teil(K, hautM, sx * 0.1, 0.602, 0.262, 0.075, 0.082, 0.052), 'kopf'); lid.visible = false; lider.push(lid);   // zum Blinzeln
    const br = t(teil(AFFE_GEO.braue, dunkelFell, sx * 0.1, 0.695, 0.255, 1, 1, 1), 'kopf'); br.rotation.z = Math.PI / 2 + sx * 0.2; brauen.push({ m: br, sx, y: br.position.y, r: br.rotation.z });
    t(teil(KK, backe, sx * 0.165, 0.475, 0.235, 0.05, 0.035, 0.02), 'kopf');   // rosa Bäckchen
    // Ohren: außen Fell, innen Haut
    t(teil(K, fell, sx * 0.3, 0.56, 0, 0.055, 0.115, 0.11), 'kopf');
    t(teil(KK, hautM, sx * 0.325, 0.56, 0.015, 0.03, 0.08, 0.075), 'kopf');
    // 🦶 Füße mit 3 Zehen
    const fuss = s => s < 0 ? 'fussL' : 'fussR';
    t(teil(K, fell, sx * 0.17, -0.42, 0.06, 0.14, 0.11, 0.17), fuss(sx));
    t(teil(K, hautM, sx * 0.17, -0.48, 0.1, 0.11, 0.04, 0.14), fuss(sx));
    for (let z = 0; z < 3; z++) t(teil(AFFE_GEO.zeh, hautM, sx * 0.17 + (z - 1) * 0.055, -0.46, 0.22, 1, 0.8, 1), fuss(sx));
  }
  // Nase + Lächeln
  t(teil(KK, schwarz, -0.035, 0.49, 0.335, 0.022, 0.016, 0.014), 'kopf');
  t(teil(KK, schwarz, 0.035, 0.49, 0.335, 0.022, 0.016, 0.014), 'kopf');
  const mund = t(teil(new THREE.TorusGeometry(0.065, 0.013, 6, 14, Math.PI), schwarz, 0, 0.43, 0.322), 'kopf'); mund.rotation.z = Math.PI;
  // 🗣️ offener Mund zum Sprechen (Sprachchat): geht auf und zu, je lauter man redet
  const mundAuf = t(teil(KK, new THREE.MeshBasicMaterial({ color: 0x2a0a0c }), 0, 0.405, 0.325, 0.07, 0.05, 0.02), 'kopf'); mundAuf.visible = false;
  const zunge = t(teil(KK, new THREE.MeshStandardMaterial({ color: 0xff6a7a, roughness: 0.6 }), 0, 0.385, 0.333, 0.04, 0.02, 0.014), 'kopf'); zunge.visible = false;
  // 🌿 Haarbüschel oben (nur ohne Hut)
  if (!ko || !ko.hut) for (let k = -1; k <= 1; k++) { const b = t(teil(AFFE_GEO.buschel, fell, k * 0.05, 0.85, 0.02, 1, 1 + (k === 0 ? 0.3 : 0), 1), 'kopf'); b.rotation.z = -k * 0.45; b.rotation.x = 0.15; }
  // Ringelschwanz mit Puschel (wedelt)
  const kurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.25, -0.22), new THREE.Vector3(0, -0.2, -0.6), new THREE.Vector3(0, 0.15, -0.8), new THREE.Vector3(0, 0.3, -0.6), new THREE.Vector3(0, 0.15, -0.5)]);
  const schwanz = new THREE.Group(); schwanz.userData.t = 'schwanz'; g.add(schwanz);
  const sm = new THREE.Mesh(new THREE.TubeGeometry(kurve, 24, 0.055, 8), fell); sm.castShadow = true; schwanz.add(sm);
  const pu = new THREE.Mesh(K, dunkelFell); pu.position.set(0, 0.15, -0.5); pu.scale.setScalar(0.08); pu.castShadow = true; schwanz.add(pu);
  // Arme + Hände
  const armGeo = new THREE.CylinderGeometry(0.075, 0.095, 1, 10); armGeo.translate(0, 0.5, 0);
  const arme = [], haende = [];
  for (let i = 0; i < 2; i++) {
    const a = new THREE.Mesh(armGeo, fell); a.castShadow = true; a.position.copy(SCHULTER[i]); g.add(a); arme.push(a);
    const h = baueHand(hautM); g.add(h); haende.push(h);
  }
  kosmetikAnbauen(g, ko);   // 🎩 Hut, Brille, Schal, Rucksack …
  for (const c of [...g.children]) if (c.userData.t === 'fussL' || c.userData.t === 'fussR') g.remove(c);   // 🦵 Affen haben keine Beine: nur Körper, Kopf, Arme, Schwanz
  if (fehlt && fehlt.size) {
    // Abgerissene Teile fehlen (bis zur nächsten Runde)
    for (const c of [...g.children]) if (fehlt.has(c.userData.t)) g.remove(c);
    if (fehlt.has('armL')) { arme[0].visible = false; haende[0].visible = false; }
    if (fehlt.has('armR')) { arme[1].visible = false; haende[1].visible = false; }
  }
  g.userData = { fell, grundFarbe: new THREE.Color(eigenFarbe), grundLeucht: new THREE.Color(leucht), grundLeuchtI: fell.emissiveIntensity, arme, haende, hautM, lider, augen, brauen, schwanz, mund, mundAuf, zunge, blinzel: 1 + Math.random() * 3 };
  return g;
}
// 🐵 Affen-Züge für die Monster: Schnauze, Nasenlöcher, Stirnwulst, runde Ohren, Ringelschwanz
// add(geo, mat, x, y, z, sx, sy, sz) hängt ein Teil an den Kopf
function affenGesicht(add, o) {
  const r = o.r;
  if (o.schnauze) { const [x, y, z, gr] = o.schnauze; add(new THREE.SphereGeometry(gr, 14, 10), o.haut, x, y, z, 1.3, 0.85, 0.85); }
  if (o.nase) for (const sx of [-1, 1]) add(new THREE.SphereGeometry(r * 0.065, 8, 6), o.dunkel, o.nase[0] + sx * r * 0.13, o.nase[1], o.nase[2], 1.2, 0.7, 0.6);
  if (o.braue) add(new THREE.SphereGeometry(r * 0.5, 12, 8), o.fell, 0, o.braue[0], o.braue[1], 1.75, 0.42, 0.7);
  for (const sx of [-1, 1]) {
    add(new THREE.SphereGeometry(r * 0.32, 10, 8), o.fell, sx * r * (o.ohrX || 1), o.ohrY ?? r * 0.1, o.ohrZ ?? 0, 0.42, 1, 1);
    add(new THREE.SphereGeometry(r * 0.2, 10, 8), o.innen || o.haut, sx * (r * (o.ohrX || 1) + r * 0.06), o.ohrY ?? r * 0.1, (o.ohrZ ?? 0) + r * 0.02, 0.3, 0.85, 0.85);
  }
}
function ringelSchwanz(add, mat, x, y, z, dick = 0.05, gr = 1) {
  const p = (a, b, c) => new THREE.Vector3(x + a * gr, y + b * gr, z + c * gr);
  const kurve = new THREE.CatmullRomCurve3([p(0, 0, 0), p(0, 0.05, -0.3), p(0, 0.4, -0.45), p(0, 0.55, -0.25), p(0, 0.4, -0.15)]);
  return add(new THREE.TubeGeometry(kurve, 24, dick, 6), mat, 0, 0, 0, 1, 1, 1);
}
// 🖌️ Monster-Texturen (einmal malen, dann teilen)
const MON_TEX = {};
const monTex = (name, f) => MON_TEX[name] || (MON_TEX[name] = f());
// Wurm-Linie (für Adern, Risse, Ranken)
function kringel(c, z, x, y, schritte, len, breite) {
  let w = z() * 7; c.lineWidth = breite; c.beginPath(); c.moveTo(x, y);
  for (let k = 0; k < schritte; k++) { w += (z() - 0.5) * 1.3; x += Math.cos(w) * len; y += Math.sin(w) * len; c.lineTo(x, y); }
  c.stroke();
}
// ⚡ Teile, die sich in einer Gruppe nie einzeln bewegen, pro Material zu EINEM Teil verschmelzen (viel weniger Zeichen-Befehle)
function verschmelzen(gruppe) {
  const nach = new Map();
  for (const m of gruppe.children) if (m.isMesh && !m.isInstancedMesh && !m.children.length && !m.userData.beweglich && m.geometry.attributes.uv && !m.geometry.attributes.color) { if (nach.has(m.material)) nach.get(m.material).push(m); else nach.set(m.material, [m]); }
  for (const [mat, liste] of nach) {
    if (liste.length < 2) continue;
    const teile = liste.map(m => { m.updateMatrix(); return (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); }), geo = new THREE.BufferGeometry();
    for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(teile.reduce((x, t) => x + t.attributes[n].array.length, 0)); let p = 0; for (const t of teile) { a.set(t.attributes[n].array, p); p += t.attributes[n].array.length; } geo.setAttribute(n, new THREE.BufferAttribute(a, k)); }
    gruppe.remove(...liste); const neu = new THREE.Mesh(geo, mat); neu.castShadow = true; gruppe.add(neu);
  }
}
// 🪨 Der Grubengrimm: halb Affe, halb Maulwurf – ein verschollener Plüsch-Bergmann auf zwei Beinen.
// Zotteliges Senf-Fell voller Ruß, zerbeulter Helm mit Flacker-Lampe, geflickte Latzhose, Grabeklauen, aus dem Rücken wachsen Kristalle
function baueGrimm() {
  const { g, teil, armeBauen } = monsterGrund();
  const fellT = monTex('grimm', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#b9852c'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 5; i++) { const x = 60 + z() * 136, y = 60 + z() * 136, r = 40 + z() * 20, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(34,26,20,0.42)'); gr.addColorStop(1, 'rgba(34,26,20,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }   // Ruß-Flecken
    for (let i = 0; i < 2600; i++) {
      const x = z() * n, y = z() * n, l = 4 + z() * 9, w = (z() - 0.5) * 0.9;
      c.strokeStyle = ['#dba945', '#8a5d1c', '#c9953a', '#5a3c16'][i & 3]; c.globalAlpha = 0.35 + z() * 0.4; c.lineWidth = 1 + z() * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); c.stroke();
    }
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const jeansT = monTex('grimmHose', () => { const t = malTextur(128, (c, n, z) => {
    c.fillStyle = '#3b557c'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < n; i += 2) { c.globalAlpha = 0.25 + z() * 0.3; c.strokeStyle = z() < 0.5 ? '#5a78a2' : '#26395a'; c.beginPath(); c.moveTo(i, 0); c.lineTo(i, n); c.moveTo(0, i); c.lineTo(n, i); c.stroke(); }   // Webmuster
    for (let i = 0; i < 9; i++) { c.globalAlpha = 0.35; c.fillStyle = z() < 0.6 ? '#1c1a1c' : '#8a7a5c'; c.beginPath(); c.ellipse(z() * n, z() * n, 5 + z() * 14, 3 + z() * 8, z() * 3, 0, 7); c.fill(); }   // Dreck
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const helmT = monTex('grimmHelm', () => malTextur(256, (c, n, z) => {
    c.fillStyle = '#e08a1e'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 26; i++) { c.globalAlpha = 0.25 + z() * 0.3; c.fillStyle = z() < 0.6 ? '#5a3212' : '#f2ae4a'; c.beginPath(); c.ellipse(z() * n, z() * n, 4 + z() * 18, 3 + z() * 9, z() * 3, 0, 7); c.fill(); }
    c.globalAlpha = 0.8; c.strokeStyle = '#f8d9a0'; for (let i = 0; i < 30; i++) { const x = z() * n, y = z() * n; c.lineWidth = 0.6 + z(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (z() - 0.5) * 40, y + (z() - 0.5) * 18); c.stroke(); }
    c.globalAlpha = 1; c.strokeStyle = '#2a1608'; for (let i = 0; i < 4; i++) kringel(c, z, z() * n, z() * n * 0.6, 7, 9, 2.4);   // Risse
  }));
  const fell = randLicht(STD(0xffffff, { map: fellT, roughness: 0.95 }), 0xffd890, 0.35), hose = STD(0xffffff, { map: jeansT, roughness: 0.95 });
  const russ = STD(0x2a221e, { roughness: 1 }), haut = STD(0xd9a583, { roughness: 0.8 }), rosa = STD(0xe0707a, { roughness: 0.45 }), dunkel = STD(0x120c0a, { roughness: 0.9 });
  const kralle = STD(0xcdbb96, { roughness: 0.5 }), leder = STD(0x4a2e1c, { roughness: 0.85 }), sohle = STD(0x1e1814), faden = STD(0xe8d8b0), flicken = STD(0xa8432e, { roughness: 0.95 });
  const helmM = STD(0xffffff, { map: helmT, roughness: 0.5, side: THREE.DoubleSide }), messing = STD(0xd8a63a, { metalness: 0.3, roughness: 0.35 }), eisen = STD(0x4a4d54, { metalness: 0.25, roughness: 0.5 });
  const zahn = STD(0xe6dab4, { roughness: 0.6 }), gold = STD(0xffc832, { emissive: 0x8a5a00, emissiveIntensity: 0.6, roughness: 0.25 }), watte = STD(0xf6f1e6, { roughness: 1, emissive: 0xf6f1e6, emissiveIntensity: 0.18 });
  const augeM = new THREE.MeshStandardMaterial({ color: 0xffd25a, emissive: 0xffa51e, emissiveIntensity: 1.3, roughness: 0.25 });
  const kristall = new THREE.MeshStandardMaterial({ color: 0xb06aff, emissive: 0x7a2af0, emissiveIntensity: 0.75, roughness: 0.15, flatShading: true });
  const lampM = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffe08a, emissiveIntensity: 2.2 });
  const K = AFFE_GEO.kugel, KK = AFFE_GEO.kugelK, zufall2 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4711);
  // 🧶 Zotteln: viele kleine Fell-Büschel auf einer Kugel (ein einziges Zeichen-Objekt, also schnell)
  const zottelGeo = new THREE.ConeGeometry(0.036, 0.11, 5); zottelGeo.translate(0, 0.035, 0);
  const zotteln = (eltern, anzahl, x, y, z, rx, ry, rz, ok, gr = 1) => {
    const im = new THREE.InstancedMesh(zottelGeo, fell, anzahl), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), n = new THREE.Vector3(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0, versuch = 0; i < anzahl; versuch++) {
      const h = zufall2() * 2 - 1, w = zufall2() * Math.PI * 2, r = Math.sqrt(1 - h * h); n.set(r * Math.cos(w), h, r * Math.sin(w));
      if (versuch < 4000 && !ok(n)) continue;
      p.set(x + n.x * rx, y + n.y * ry, z + n.z * rz); n.y -= 1.1; n.x += (zufall2() - 0.5) * 0.5; n.normalize();   // Büschel hängen nach unten
      s.set(1, 0.8 + zufall2() * 0.7, 0.7).multiplyScalar(gr);
      im.setMatrixAt(i, M4.compose(p, q.setFromUnitVectors(OBEN, n), s)); im.setColorAt(i, c.setScalar(0.62 + zufall2() * 0.5)); i++;
    }
    im.castShadow = true; eltern.add(im); return im;
  };
  // Rumpf: krummer Rücken, dicker Bauch, Latzhose
  const rumpf = new THREE.Group(); rumpf.position.set(0, 0.36, 0); rumpf.rotation.x = 0.16; g.add(rumpf);
  const rt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, rumpf);
  rt(K, fell, 0, 0.02, 0, 0.31, 0.36, 0.27);
  rt(K, fell, 0, 0.17, -0.07, 0.33, 0.2, 0.23);   // Buckel
  zotteln(rumpf, 260, 0, 0.1, -0.03, 0.31, 0.25, 0.25, n => n.y > -0.1 && !(n.z > 0.45 && Math.abs(n.x) < 0.6));
  for (const sx of [-1, 1]) { rt(K, fell, sx * 0.3, 0.14, 0.04, 0.125, 0.12, 0.125); zotteln(rumpf, 34, sx * 0.31, 0.14, 0.04, 0.12, 0.11, 0.12, n => n.x * sx > -0.2); }   // zottelige Schultern
  rt(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI * 0.53, Math.PI * 0.47), hose, 0, 0.03, 0, 0.335, 0.39, 0.295);   // Hose
  const bund = rt(new THREE.TorusGeometry(1, 0.07, 6, 28), leder, 0, -0.02, 0, 0.328, 0.288, 0.35); bund.rotation.x = Math.PI / 2;
  rt(new THREE.BoxGeometry(0.075, 0.06, 0.02), messing, 0, -0.02, 0.305);   // Gürtel-Schnalle
  rt(new THREE.BoxGeometry(0.04, 0.03, 0.024), leder, 0, -0.02, 0.306);
  // Latz: gebogenes Stück Stoff vorne auf der Brust, mit Naht und Tasche
  rt(new THREE.SphereGeometry(1, 14, 8, Math.PI * 0.5 - 0.62, 1.24, Math.PI * 0.3, Math.PI * 0.24), hose, 0, 0.02, 0.0, 0.335, 0.385, 0.297);
  for (let k = 0; k < 7; k++) rt(new THREE.BoxGeometry(0.03, 0.007, 0.008), faden, -0.13 + k * 0.043, 0.215, 0.243 - Math.abs(k - 3) * 0.008).rotation.x = -0.5;
  const tasche = rt(new THREE.BoxGeometry(0.13, 0.1, 0.02), hose, 0.02, 0.09, 0.3); tasche.rotation.x = -0.25;
  for (const [x, h, dr] of [[-0.02, 0.1, 0.25], [0.035, 0.08, -0.3]]) { const s = rt(new THREE.CylinderGeometry(0.004, 0.02, h, 5), kristall, 0.02 + x, 0.165, 0.29); s.rotation.z = dr; }   // geklaute Kristalle in der Tasche
  // Träger: rechts heil, links abgerissen (baumelt vorne runter)
  rumpf.add(roehre([[0.15, 0.2, 0.225], [0.19, 0.33, 0.12], [0.18, 0.36, -0.06], [0.13, 0.22, -0.29], [0.1, 0, -0.3]], 0.022, hose));
  rt(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), messing, 0.15, 0.195, 0.25).rotation.x = 1.1;
  rt(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), messing, -0.15, 0.195, 0.25).rotation.x = 1.1;
  const traeger = new THREE.Group(); traeger.position.set(-0.15, 0.19, 0.265); rumpf.add(traeger);
  traeger.add(roehre([[0, 0, 0], [-0.03, -0.09, 0.035], [-0.02, -0.17, 0.02], [-0.045, -0.25, 0.035]], 0.02, hose));
  // Flicken auf dem Bauch mit Stichen
  const fl = new THREE.Group(); fl.position.set(-0.15, -0.14, 0.235); fl.rotation.set(0.42, -0.55, 0.2); rumpf.add(fl);
  teil(new THREE.BoxGeometry(0.12, 0.11, 0.016), flicken, 0, 0, 0, 1, 1, 1, fl);
  for (let k = 0; k < 8; k++) { const w = k < 4, i = (k % 4 - 1.5) * 0.035, st = teil(new THREE.BoxGeometry(0.007, 0.03, 0.006), faden, w ? i : (k & 1 ? 0.06 : -0.06), w ? (k & 1 ? 0.055 : -0.055) : i, 0.01, 1, 1, 1, fl); if (!w) st.rotation.z = Math.PI / 2; }
  // 💎 Kristalle brechen durch die Rücken-Naht, drumherum quillt Watte raus
  for (const [x, y, z, l, r, kx, kz] of [[0, 0.3, -0.2, 0.34, 0.06, -0.75, 0.05], [-0.14, 0.27, -0.18, 0.25, 0.048, -0.7, 0.5], [0.13, 0.24, -0.21, 0.22, 0.045, -0.95, -0.45], [0.02, 0.12, -0.27, 0.24, 0.045, -1.3, -0.1], [-0.13, 0.08, -0.26, 0.17, 0.036, -1.45, 0.35], [-0.24, 0.32, -0.02, 0.17, 0.036, -0.1, 0.75]]) {
    const kg = new THREE.Group(); kg.position.set(x, y, z); kg.rotation.set(kx, 0, kz); rumpf.add(kg);
    teil(new THREE.CylinderGeometry(r, r * 0.75, l, 6), kristall, 0, l * 0.35, 0, 1, 1, 1, kg); teil(new THREE.ConeGeometry(r, r * 1.7, 6), kristall, 0, l * 0.85 + r * 0.85, 0, 1, 1, 1, kg);
    for (let k = 0; k < 7; k++) { const w = k * 0.9 + x * 9, q = 0.024 + zufall2() * 0.014; teil(KK, watte, Math.cos(w) * r * 0.95, 0.035 + zufall2() * 0.02, Math.sin(w) * r * 0.95, q * 1.3, q, q * 1.3, kg); }
  }
  // 🏮 Gruben-Laterne am Gürtel (schaukelt)
  const laterne = new THREE.Group(); laterne.position.set(0.31, -0.03, 0.08); rumpf.add(laterne);
  teil(new THREE.TorusGeometry(0.035, 0.007, 5, 12), eisen, 0, -0.03, 0, 1, 1, 1, laterne);
  teil(new THREE.ConeGeometry(0.05, 0.045, 8), eisen, 0, -0.08, 0, 1, 1, 1, laterne); teil(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 10), lampM, 0, -0.14, 0, 1, 1, 1, laterne); teil(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 8), eisen, 0, -0.19, 0, 1, 1, 1, laterne);
  for (let k = 0; k < 4; k++) teil(new THREE.BoxGeometry(0.007, 0.09, 0.007), eisen, Math.cos(k * 1.57 + 0.8) * 0.043, -0.14, Math.sin(k * 1.57 + 0.8) * 0.043, 1, 1, 1, laterne);
  // 🥾 Zwei Beine mit Hosenbein und schweren Stiefeln (Sohle auf Bodenhöhe −0,31)
  const beine = [];
  for (const sx of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(sx * 0.15, 0.14, 0); g.add(b);
    const knie = new THREE.Group(); knie.position.set(sx * 0.02, -0.19, 0.03); b.add(knie);
    teil(new THREE.CapsuleGeometry(0.105, 0.12, 4, 12), hose, sx * 0.01, -0.08, 0.01, 1, 1, 1, b);
    teil(new THREE.CylinderGeometry(0.1, 0.125, 0.13, 12), hose, 0, -0.045, 0, 1, 1, 1, knie);
    const saum = teil(new THREE.TorusGeometry(0.118, 0.02, 6, 16), hose, 0, -0.105, 0, 1, 1, 1, knie); saum.rotation.x = Math.PI / 2;   // Umschlag
    if (sx > 0) { const f = teil(new THREE.BoxGeometry(0.09, 0.09, 0.015), flicken, 0.0, 0.0, 0.112, 1, 1, 1, knie); f.rotation.z = 0.25; }
    teil(new THREE.CylinderGeometry(0.085, 0.09, 0.12, 12), leder, 0, -0.15, 0, 1, 1, 1, knie);
    teil(K, leder, 0, -0.205, 0.075, 0.1, 0.065, 0.165, knie); teil(K, eisen, 0, -0.205, 0.17, 0.088, 0.055, 0.075, knie);   // Stahlkappe
    teil(new THREE.BoxGeometry(0.18, 0.03, 0.3), sohle, 0, -0.245, 0.07, 1, 1, 1, knie);
    for (let k = 0; k < 2; k++) teil(new THREE.CapsuleGeometry(0.007, 0.08, 2, 5), faden, 0, -0.15 + k * -0.022, 0.09 + k * 0.03, 1, 1, 1, knie).rotation.z = Math.PI / 2;
    beine.push({ b, knie, sx });
  }
  // Kopf: vorgestreckt, rußige Augen-Maske, Maulwurf-Schnauze, Riesen-Unterkiefer
  const kopf = new THREE.Group(); kopf.position.set(0, 0.76, 0.16); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(K, fell, 0, 0, 0, 0.275, 0.265, 0.26);
  zotteln(kopf, 150, 0, 0, 0, 0.265, 0.25, 0.25, n => n.y < 0.25 && n.y > -0.75 && n.z < 0.35, 1);
  for (const sx of [-1, 1]) {
    kt(K, russ, sx * 0.1, 0.045, 0.165, 0.125, 0.12, 0.09);
    for (let k = 0; k < 4; k++) { const b = kt(zottelGeo, fell, sx * (0.215 + (k & 1) * 0.02), -0.02 - k * 0.045, 0.13 - k * 0.01, 1.3, 1.25, 1); b.rotation.set(0.5, 0, sx * -(2.1 + k * 0.18)); }   // Backenbart
  }
  affenGesicht(kt, { r: 0.275, haut, fell, dunkel, innen: haut, ohrX: 1.04, ohrY: 0.0 });
  // Ein Auge riesig, eins zugekniffen
  const augen = [];
  for (const [x, y, r] of [[-0.098, 0.052, 0.082], [0.105, 0.038, 0.056]]) {
    const a = new THREE.Group(); a.position.set(x, y, 0.232); kopf.add(a);
    teil(K, dunkel, 0, 0, -0.012, r * 1.14, r * 1.14, r * 0.6, a); teil(K, augeM, 0, 0, 0, r, r, r * 0.62, a);
    const pu = teil(KK, dunkel, 0, 0, r * 0.58, r * 0.3, r * 0.3, r * 0.14, a); teil(KK, watte, r * 0.35, r * 0.38, r * 0.55, r * 0.13, r * 0.13, r * 0.08, a);
    augen.push({ a, pu, r });
  }
  const lid = kt(new THREE.SphereGeometry(0.064, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), russ, 0.105, 0.042, 0.236, 1, 1, 0.8); lid.rotation.set(0.35, 0, -0.35);   // hängendes Lid
  for (const [x, y, dr] of [[-0.1, 0.128, -0.25], [0.105, 0.088, 0.35]]) for (let k = 0; k < 6; k++) { const u = (k - 2.5) * 0.026, b = kt(zottelGeo, fell, x + u * Math.cos(dr), y + u * Math.sin(dr), 0.262, 0.75, 0.5, 0.8); b.rotation.set(1.3, 0, dr - (x < 0 ? -1 : 1) * 1.2 + (k & 1) * 0.3); }   // buschige Brauen: eine hoch, eine tief
  // Schnauze mit rosa Maulwurf-Nase und Schnurrhaaren
  const schn = kt(new THREE.CapsuleGeometry(0.085, 0.08, 6, 14), haut, 0, -0.065, 0.265, 1.25, 1, 0.9); schn.rotation.x = Math.PI / 2 + 0.1;
  const nase = kt(K, rosa, 0, -0.045, 0.385, 0.056, 0.044, 0.04); nase.userData.beweglich = true;
  for (const sx of [-1, 1]) {
    teil(KK, dunkel, sx * 0.36, -0.1, 0.86, 0.17, 0.24, 0.2, nase);
    for (let k = 0; k < 3; k++) { const h = kt(new THREE.CylinderGeometry(0.0015, 0.004, 0.17, 4), russ, sx * 0.165, -0.06 - k * 0.022, 0.3); h.rotation.set(0, sx * 0.3, sx * (-1.35 - k * 0.22)); }
  }
  // Mundhöhle + klappernder Unterkiefer mit krummen Bruchstein-Zähnen, einer ist aus Gold
  kt(K, dunkel, 0, -0.135, 0.19, 0.155, 0.075, 0.13);
  for (let k = 0; k < 4; k++) { const z = kt(new THREE.BoxGeometry(0.034, 0.045, 0.022), zahn, -0.066 + k * 0.044, -0.148, 0.3 - Math.abs(k - 1.5) * 0.014); z.rotation.z = (k % 2 ? 1 : -1) * 0.09; }
  const kiefer = new THREE.Group(); kiefer.position.set(0, -0.14, 0.05); kopf.add(kiefer);
  const ki = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kiefer);
  ki(K, haut, 0, -0.075, 0.14, 0.175, 0.062, 0.165); ki(K, fell, 0, -0.095, 0.08, 0.185, 0.06, 0.15);
  ki(K, dunkel, 0, -0.045, 0.13, 0.148, 0.04, 0.135); ki(K, rosa, 0, -0.022, 0.15, 0.085, 0.026, 0.1);   // Mund innen + Zunge
  for (let k = 0; k < 6; k++) { const s = Math.abs(k - 2.5), z = ki(new THREE.BoxGeometry(0.04, [0.085, 0.05, 0.062, 0.045, 0.07, 0.095][k], 0.032), k === 4 ? gold : zahn, -0.125 + k * 0.05, -0.02 + (k % 5 ? 0 : 0.014), 0.275 - s * s * 0.014); z.rotation.set(-0.12, (k - 2.5) * 0.18, [0.16, -0.12, 0.07, -0.05, 0.1, -0.18][k]); }
  for (let k = 0; k < 5; k++) { const b = ki(zottelGeo, fell, (k - 2) * 0.05, -0.12, 0.2 - Math.abs(k - 2) * 0.02, 1.1, 0.9 + (k === 2 ? 0.4 : 0), 1); b.rotation.set(Math.PI - 0.35, 0, (k - 2) * -0.12); }   // Kinn-Büschel
  // ⛑️ Zerbeulter Helm (verschwindet, wenn eine andere Mütze draufkommt)
  const helm = new THREE.Group(); helm.position.set(0, 0.07, -0.005); helm.rotation.set(-0.1, 0, 0.09); kopf.add(helm);
  const he = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, helm);
  const schale = new THREE.SphereGeometry(0.3, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), sp = schale.attributes.position;
  for (let i = 0; i < sp.count; i++) { const d = Math.hypot(sp.getX(i) - 0.17, sp.getY(i) - 0.2, sp.getZ(i) - 0.1); if (d < 0.13) { const f = 1 - (1 - d / 0.13) * 0.2; sp.setXYZ(i, sp.getX(i) * f, sp.getY(i) * f, sp.getZ(i) * f); } }   // Beule
  schale.computeVertexNormals(); he(schale, helmM, 0, 0.055, 0, 1, 0.88, 1);
  he(new THREE.CylinderGeometry(0.33, 0.35, 0.028, 28), helmM, 0, 0.055, 0.015, 1, 1, 1.08);   // Krempe
  const kamm = he(new THREE.TorusGeometry(0.29, 0.022, 6, 20, Math.PI), helmM, 0, 0.055, 0, 1, 0.94, 1.6); kamm.rotation.y = Math.PI / 2;
  const band = he(new THREE.TorusGeometry(0.302, 0.013, 5, 28), leder, 0, 0.09, 0); band.rotation.x = Math.PI / 2;
  const lampe = new THREE.Group(); lampe.position.set(0, 0.15, 0.285); lampe.rotation.x = 0.12; helm.add(lampe);
  teil(new THREE.CylinderGeometry(0.07, 0.05, 0.07, 14), eisen, 0, 0, 0, 1, 1, 1, lampe).rotation.x = Math.PI / 2;
  teil(new THREE.TorusGeometry(0.068, 0.012, 6, 18), messing, 0, 0, 0.036, 1, 1, 1, lampe); teil(K, lampM, 0, 0, 0.03, 0.06, 0.06, 0.025, lampe);
  const scheinM = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const scheinGeo = new THREE.CylinderGeometry(0.05, 0.34, 1.1, 18, 1, true); scheinGeo.rotateX(-Math.PI / 2); scheinGeo.translate(0, 0, 0.59);   // Lichtkegel nach vorne
  const farben = new Float32Array(scheinGeo.attributes.position.count * 3); for (let i = 0; i < farben.length / 3; i++) farben.fill(scheinGeo.attributes.position.getZ(i) < 0.5 ? 1 : 0, i * 3, i * 3 + 3);
  scheinGeo.setAttribute('color', new THREE.BufferAttribute(farben, 3)); scheinM.vertexColors = true;   // vorne ausgeblendet
  const schein = new THREE.Mesh(scheinGeo, scheinM); schein.raycast = () => {}; lampe.add(schein);
  // Arme mit Zotteln, Hände = breite Grabe-Pranken mit dicken Klauen
  const { arme, haende } = armeBauen(fell, 0.105, (h, i) => {
    teil(K, russ, 0, 0, 0, 0.125, 0.085, 0.13, h); teil(K, haut, 0, -0.03, 0.03, 0.095, 0.06, 0.1, h);
    for (let k = 0; k < 8; k++) { const w = k / 8 * Math.PI * 2, b = teil(zottelGeo, fell, Math.cos(w) * 0.09, Math.sin(w) * 0.065, -0.05, 1, 0.9, 1, h); b.rotation.set(Math.PI / 2, 0, 0); b.rotation.y = 0; }   // Fell-Manschette
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.06, griff = i === 1;   // rechts hält er die Spitzhacke fest
      const f = teil(new THREE.CapsuleGeometry(0.03, 0.045, 4, 8), russ, x, griff ? 0.035 : 0, griff ? 0.1 : 0.125, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + (griff ? 0.9 : 0.2);
      const kr = teil(new THREE.ConeGeometry(0.028, 0.15, 6), kralle, x, griff ? -0.02 : -0.035, griff ? 0.135 : 0.215, 0.9, griff ? 0.55 : 1, 0.65, h); kr.rotation.x = Math.PI / 2 + (griff ? 2.1 : 0.35);
    }
    const s = i ? -1 : 1, d = teil(new THREE.ConeGeometry(0.027, 0.13, 6), kralle, s * 0.13, -0.02, 0.06, 1, 1, 0.7, h); d.rotation.set(Math.PI / 2, 0, -s * 0.6);
  });
  const gruppen = []; g.traverse(o => { if (o.isGroup && o !== g && !augen.some(a => a.a === o)) gruppen.push(o); }); gruppen.forEach(verschmelzen);
  g.scale.setScalar(1.3);
  let tAlt = null, phase = 0, gang = 0, hoch = 0; const pAlt = new THREE.Vector3();
  g.userData = { fell, arme, haende, maxArm: 1.75, monster: true, schulter: [new THREE.Vector3(-0.33, 0.5, 0.04), new THREE.Vector3(0.33, 0.5, 0.04)], schildY: 1.32, sockel: -0.21,
    wackel(t, rede = 0) {
      // 🥾 Schritte: so schnell, wie er sich wirklich bewegt · in der Luft zieht er die Beine an
      const dt = tAlt === null ? 0 : clamp(t - tAlt, 0, 0.1); tAlt = t;
      if (dt > 0) {
        const v = Math.min(8, Math.hypot(g.position.x - pAlt.x, g.position.z - pAlt.z) / dt), vy = Math.abs(g.position.y - pAlt.y) / dt, q = 1 - Math.exp(-dt * 8);
        gang += (clamp(v / 3, 0, 1) - gang) * q; hoch += (clamp((vy - 0.8) / 2, 0, 1) - hoch) * q; phase += dt * (3 + v * 1.6) * Math.min(1, gang * 3);
      }
      pAlt.copy(g.position);
      for (const { b, knie, sx } of beine) { const s = Math.sin(phase + (sx > 0 ? Math.PI : 0)), c = Math.cos(phase + (sx > 0 ? Math.PI : 0)); b.rotation.x = -s * 0.65 * gang * (1 - hoch) - hoch * (0.7 + sx * 0.2); knie.rotation.x = Math.max(0, c) * 0.8 * gang * (1 - hoch) + hoch * 1.1; }
      const atem = Math.sin(t * 1.7); rumpf.scale.set(1 + atem * 0.015, 1 + atem * 0.02, 1); rumpf.rotation.z = Math.sin(phase) * 0.05 * gang;
      kopf.rotation.z = Math.sin(t * 0.9) * 0.09 + (Math.sin(t * 0.43) > 0.97 ? Math.sin(t * 40) * 0.05 : 0);
      kopf.rotation.y = Math.sin(t * 0.6) * 0.14;
      kiefer.rotation.x = 0.1 + Math.max(0, Math.sin(t * 1.1)) * 0.07 + rede * 0.6; kiefer.position.x = Math.sin(t * 2.2) * 0.008 * (1 - rede);   // 🗣️ mahlt mit den Zähnen
      nase.scale.set(0.056 + Math.sin(t * 7) * 0.003, 0.044, 0.04); nase.position.y = -0.045 + Math.max(0, Math.sin(t * 0.8)) * Math.sin(t * 13) * 0.004;   // schnüffelt
      const gx = Math.sin(t * 0.7) * 0.25, blinzel = Math.sin(t * 0.83) > 0.985 ? 0.12 : 1;
      for (const { a, pu, r } of augen) { pu.position.x = gx * r; a.scale.y = blinzel; }
      const flacker = Math.sin(t * 1.3) > 0.93 ? (Math.sin(t * 47) > 0 ? 1 : 0.15) : 0.92 + Math.sin(t * 9) * 0.08;   // die alte Lampe flackert manchmal
      lampM.emissiveIntensity = 2.2 * flacker; scheinM.opacity = 0.1 * flacker;
      kristall.emissiveIntensity = 0.7 + Math.sin(t * 1.9) * 0.25;
      laterne.rotation.z = Math.sin(t * 2.1) * 0.12 + Math.sin(phase) * 0.35 * gang; laterne.rotation.x = Math.cos(t * 1.7) * 0.1; traeger.rotation.z = Math.sin(t * 2 + 1) * 0.14 + Math.sin(phase) * 0.2 * gang;
      const mu = g.userData.muetze; helm.visible = !(mu && mu.visible);   // 👮 Gendarmen-Mütze statt Helm
    } };
  return g;
}
const STD = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const LEUCHT = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2 });
function monsterGrund() {
  const g = new THREE.Group();
  const teil = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, eltern = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; eltern.add(m); return m; };
  const armeBauen = (mat, dick, handBauen) => {
    const armGeo = new THREE.CylinderGeometry(dick * 0.7, dick, 1, 10); armGeo.translate(0, 0.5, 0);
    const arme = [], haende = [];
    for (let i = 0; i < 2; i++) {
      const a = new THREE.Mesh(armGeo, mat); a.castShadow = true; g.add(a); arme.push(a);
      const h = new THREE.Group(); g.add(h); haende.push(h); handBauen(h, i);
    }
    return { arme, haende };
  };
  return { g, teil, armeBauen };
}
// Röhre entlang Punkten (Kabel, Ranken, Ketten)
const roehre = (pkte, dick, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkte.map(p => new THREE.Vector3(...p))), seg, dick, 6), mat); m.castShadow = true; return m; };
// 🤖 Schrotti: Schrott-Roboter auf einem Rad, ein rotes Auge, Zangen
function baueRobo() {
  const { g, teil, armeBauen } = monsterGrund();
  const blechT = monTex('robo', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#8d9299'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 300; i++) { c.fillStyle = z() < 0.5 ? '#9aa0a8' : '#7f848b'; c.globalAlpha = 0.25; c.fillRect(z() * n, z() * n, 2 + z() * 30, 1 + z() * 2); }
    c.globalAlpha = 1; c.strokeStyle = '#4a4e55'; c.lineWidth = 2;
    for (let p = 0; p <= n; p += 64) { c.beginPath(); c.moveTo(p, 0); c.lineTo(p, n); c.moveTo(0, p); c.lineTo(n, p); c.stroke(); }
    for (let x = 6; x < n; x += 64) for (let y = 6; y < n; y += 64) for (const [a, b] of [[0, 0], [52, 0], [0, 52], [52, 52]]) { c.fillStyle = '#5e636a'; c.beginPath(); c.arc(x + a, y + b, 3, 0, 7); c.fill(); c.fillStyle = '#c4c8ce'; c.beginPath(); c.arc(x + a - 1, y + b - 1, 1.2, 0, 7); c.fill(); }
    // Rost-Streifen und Kratzer
    for (let i = 0; i < 14; i++) { const x = z() * n, y = z() * n, gr = c.createLinearGradient(x, y, x, y + 60); gr.addColorStop(0, 'rgba(140,70,30,0.8)'); gr.addColorStop(1, 'rgba(140,70,30,0)'); c.fillStyle = gr; c.fillRect(x, y, 3 + z() * 8, 60); }
    c.strokeStyle = '#d8dce2'; c.globalAlpha = 0.5; c.lineWidth = 1;
    for (let i = 0; i < 30; i++) { const x = z() * n, y = z() * n; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (z() - 0.5) * 30, y + (z() - 0.5) * 12); c.stroke(); }
    c.globalAlpha = 1;
  }); return t; });
  const warnT = monTex('warn', () => { const t = malTextur(64, (c, n) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, n, n); c.fillStyle = '#1a1a1a'; for (let x = -n; x < n * 2; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 8, 0); c.lineTo(x + 8 + n, n); c.lineTo(x + n, n); c.fill(); } }); t.repeat.set(3, 1); return t; });
  const metall = randLicht(STD(0xffffff, { map: blechT, metalness: 0.7, roughness: 0.45 }), 0xffd0a0, 0.3);
  const rost = STD(0x8a4a22, { roughness: 1 }), dunkel = STD(0x2a2c30, { metalness: 0.5, roughness: 0.5 }), chrom = STD(0xd8dce2, { metalness: 1, roughness: 0.15 });
  const warn = STD(0xffffff, { map: warnT, roughness: 0.6 }), gummi = STD(0x161616, { roughness: 0.95 });
  // Körper
  teil(new THREE.BoxGeometry(0.72, 0.6, 0.55), metall, 0, 0.05, 0);
  teil(new THREE.BoxGeometry(0.74, 0.1, 0.57), warn, 0, -0.22, 0);   // Warnstreifen unten
  for (let k = 0; k < 5; k++) teil(new THREE.BoxGeometry(0.1 + Math.random() * 0.12, 0.08 + Math.random() * 0.1, 0.03), rost, (Math.random() - 0.5) * 0.55, Math.random() * 0.3 - 0.1, 0.28);
  for (const [x, y] of [[-0.33, 0.32], [0.33, 0.32], [-0.33, -0.15], [0.33, -0.15]]) { const b = teil(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 6), chrom, x, y, 0.285); b.rotation.x = Math.PI / 2; }
  // Anzeige-Uhr mit zitternder Nadel
  const uhr = teil(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20), STD(0xf4f0e0), -0.16, 0.14, 0.285); uhr.rotation.x = Math.PI / 2;
  teil(new THREE.TorusGeometry(0.09, 0.015, 6, 20), chrom, -0.16, 0.14, 0.3);
  const nadel = new THREE.Group(); nadel.position.set(-0.16, 0.14, 0.305); g.add(nadel);
  teil(new THREE.BoxGeometry(0.008, 0.075, 0.005), STD(0xd01010), 0, 0.035, 0, 1, 1, 1, nadel);
  // Lüftungsgitter + Lämpchenreihe
  for (let k = 0; k < 5; k++) teil(new THREE.BoxGeometry(0.2, 0.014, 0.02), dunkel, 0.14, 0.22 - k * 0.035, 0.285);
  const lampen = [];
  for (let k = 0; k < 4; k++) lampen.push(teil(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: [0x3aff5a, 0xffd23f, 0xff3a3a, 0x3a9aff][k], emissive: [0x3aff5a, 0xffd23f, 0xff3a3a, 0x3a9aff][k], emissiveIntensity: 1 }), 0.06 + k * 0.05, 0.0, 0.29));
  // Rücken: Batterie mit Ladebalken + Auspuff mit Rauch
  teil(new THREE.BoxGeometry(0.4, 0.36, 0.14), dunkel, 0, 0.1, -0.33);
  const balken = [];
  for (let k = 0; k < 4; k++) balken.push(teil(new THREE.BoxGeometry(0.3, 0.05, 0.02), LEUCHT(0x5aff3a), 0, -0.02 + k * 0.075, -0.405));
  const rohr = teil(new THREE.CylinderGeometry(0.045, 0.05, 0.5, 10), chrom, 0.26, 0.42, -0.3);
  teil(new THREE.TorusGeometry(0.05, 0.012, 6, 12), dunkel, 0.26, 0.67, -0.3).rotation.x = Math.PI / 2;
  const rauch = [], rauchMat = new THREE.MeshStandardMaterial({ color: 0x555555, transparent: true, opacity: 0.5, roughness: 1, depthWrite: false });
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), rauchMat.clone()); g.add(r); rauch.push(r); }
  // Rad mit Speichen, Reifen und Gabel
  const rad = new THREE.Group(); rad.position.set(0, -0.38, 0); g.add(rad);
  const reifen = teil(new THREE.TorusGeometry(0.2, 0.08, 10, 20), gummi, 0, 0, 0, 1, 1, 1, rad); reifen.rotation.y = Math.PI / 2;
  for (let k = 0; k < 10; k++) { const w = k / 10 * Math.PI * 2; teil(new THREE.BoxGeometry(0.17, 0.05, 0.03), gummi, 0, Math.cos(w) * 0.27, Math.sin(w) * 0.27, 1, 1, 1, rad).rotation.x = w; }
  const nabe = teil(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 12), chrom, 0, 0, 0, 1, 1, 1, rad); nabe.rotation.z = Math.PI / 2;
  for (let k = 0; k < 5; k++) { const w = k / 5 * Math.PI * 2; const s = teil(new THREE.BoxGeometry(0.03, 0.22, 0.025), dunkel, 0, Math.cos(w) * 0.1, Math.sin(w) * 0.1, 1, 1, 1, rad); s.rotation.x = -w; }
  for (const s of [-1, 1]) teil(new THREE.BoxGeometry(0.04, 0.3, 0.06), dunkel, s * 0.13, -0.25, 0);
  // Kabel vom Körper zum Kopf
  for (const s of [-1, 1]) g.add(roehre([[s * 0.2, 0.33, -0.15], [s * 0.3, 0.5, -0.2], [s * 0.18, 0.58, -0.12]], 0.018, s < 0 ? STD(0xd02a2a) : STD(0x2a5ad0)));
  // Kopf
  const kopf = new THREE.Group(); kopf.position.set(0, 0.55, 0.05); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.BoxGeometry(0.44, 0.34, 0.38), metall, 0, 0, 0);
  kt(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 12), dunkel, 0, -0.2, 0);   // Hals-Gelenk
  // großes Auge mit Linsenringen + Scan-Licht
  const ar = kt(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 20), dunkel, 0.04, 0.04, 0.19); ar.rotation.x = Math.PI / 2;
  kt(new THREE.TorusGeometry(0.105, 0.015, 6, 24), chrom, 0.04, 0.04, 0.22);
  const augeM = LEUCHT(0xff2a2a);
  const auge = kt(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20), augeM, 0.04, 0.04, 0.215); auge.rotation.x = Math.PI / 2;
  const pupille = kt(new THREE.TorusGeometry(0.035, 0.01, 6, 16), dunkel, 0.04, 0.04, 0.24);
  kt(new THREE.SphereGeometry(0.03, 10, 8), STD(0xff9a9a, { emissive: 0xffffff, emissiveIntensity: 0.6 }), 0.01, 0.07, 0.24, 1, 1, 0.3);
  const kleinAuge = kt(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), LEUCHT(0xffaa00), -0.14, 0.09, 0.19); kleinAuge.rotation.x = Math.PI / 2;
  // Affen-Schnauze aus Blech, Gitter-Mund, Stirnblech, runde Ohr-Scheiben
  kt(new THREE.SphereGeometry(0.12, 14, 10), STD(0x6d7178, { metalness: 0.7, roughness: 0.4 }), 0, -0.12, 0.17, 1.4, 0.6, 0.8);
  for (let k = 0; k < 6; k++) kt(new THREE.BoxGeometry(0.022, 0.05, 0.02), chrom, -0.1 + k * 0.04, -0.145, 0.265);
  const sprechLicht = kt(new THREE.BoxGeometry(0.24, 0.05, 0.012), LEUCHT(0xffa030), 0, -0.145, 0.262); sprechLicht.visible = false;   // 🗣️ leuchtet beim Reden
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.016, 6, 4), dunkel, sx * 0.035, -0.09, 0.265);
  kt(new THREE.BoxGeometry(0.46, 0.07, 0.08), rost, 0, 0.15, 0.17);
  for (const x of [-0.18, -0.06, 0.06, 0.18]) { const b = kt(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 6), chrom, x, 0.15, 0.215); b.rotation.x = Math.PI / 2; }
  kt(new THREE.BoxGeometry(0.12, 0.08, 0.01), STD(0x4a7a3a), 0.16, -0.08, 0.195).rotation.z = 0.2;   // aufgeschweißter Flicken
  for (const sx of [-1, 1]) {
    const o = kt(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 18), metall, sx * 0.245, 0.03, 0); o.rotation.z = Math.PI / 2;
    const i = kt(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), rost, sx * 0.25, 0.03, 0); i.rotation.z = Math.PI / 2;
    const s = kt(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), chrom, sx * 0.29, 0.03, 0); s.rotation.z = Math.PI / 2;
  }
  ringelSchwanz((geo, mat, x, y, z) => teil(geo, mat, x, y, z), dunkel, 0, -0.15, -0.27, 0.035, 1);
  teil(new THREE.SphereGeometry(0.04, 8, 6), chrom, 0, 0.0, -0.43);   // Schwanz-Stecker
  // Antenne mit Feder und Blinklicht
  kt(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), dunkel, 0.12, 0.3, 0);
  for (let k = 0; k < 5; k++) kt(new THREE.TorusGeometry(0.03, 0.006, 4, 10), chrom, 0.12, 0.19 + k * 0.025, 0).rotation.x = Math.PI / 2;
  const birne = kt(new THREE.SphereGeometry(0.05, 10, 8), LEUCHT(0xffaa00), 0.12, 0.47, 0);
  kt(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 5), chrom, -0.12, 0.24, -0.05).rotation.z = 0.4;
  const { arme, haende } = armeBauen(metall, 0.075, (h, i) => {
    if (i === 1) { h.userData.bohrHand = true; return; }   // 🦾 rechts: Mehrzweckhand (kommt mit der Waffe)
    teil(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), dunkel, 0, 0, -0.02, 1, 1, 1, h).rotation.x = Math.PI / 2;
    teil(new THREE.TorusGeometry(0.09, 0.015, 6, 14), warn, 0, 0, -0.06, 1, 1, 1, h);
    teil(new THREE.SphereGeometry(0.07, 10, 8), chrom, 0, 0, 0.03, 1, 1, 1, h);
    for (const s of [-1, 1]) {
      const z1 = teil(new THREE.BoxGeometry(0.035, 0.045, 0.14), metall, s * 0.05, 0, 0.11, 1, 1, 1, h); z1.rotation.y = -s * 0.35;
      const z2 = teil(new THREE.BoxGeometry(0.03, 0.04, 0.12), metall, s * 0.065, 0, 0.21, 1, 1, 1, h); z2.rotation.y = s * 0.35;
      for (let k = 0; k < 3; k++) teil(new THREE.ConeGeometry(0.01, 0.025, 4), chrom, s * 0.045, 0, 0.19 + k * 0.03, 1, 1, 1, h).rotation.z = s * Math.PI / 2;
    }
  });
  g.scale.setScalar(1.25);
  g.userData = { fell: metall, arme, haende, maxArm: 1.4, monster: true, schulter: [new THREE.Vector3(-0.42, 0.2, 0.1), new THREE.Vector3(0.42, 0.2, 0.1)],
    wackel(t, rede = 0) {
      kopf.rotation.y = Math.sin(t * 0.9) * 0.4; birne.visible = Math.sin(t * 8) > 0; rad.rotation.x = t * 6;
      sprechLicht.visible = rede > 0.05; sprechLicht.scale.y = 0.3 + rede * 1.1; sprechLicht.material.emissiveIntensity = 1 + rede * 3;
      nadel.rotation.z = -0.8 + Math.sin(t * 0.7) * 0.5 + Math.sin(t * 23) * 0.06;
      lampen.forEach((l, k) => { l.material.emissiveIntensity = Math.sin(t * 5 + k * 1.7) > 0 ? 1.6 : 0.1; });
      const lad = (t * 0.6) % 1 * 5; balken.forEach((b, k) => { b.visible = k < lad; });
      augeM.emissiveIntensity = 1.8 + Math.sin(t * 3) * 0.6;
      pupille.scale.setScalar(0.8 + Math.sin(t * 1.3) * 0.25);
      kleinAuge.material.emissiveIntensity = Math.sin(t * 2.7) > 0.3 ? 2.2 : 0.2;
      rauch.forEach((r, k) => { const p = (t * 0.7 + k / 4) % 1; r.position.set(0.26 + Math.sin(t + k) * 0.03 * p * 3, 0.7 + p * 0.6, -0.3 - p * 0.15); r.scale.setScalar(0.6 + p * 1.8); r.material.opacity = 0.55 * (1 - p); });
      rohr.position.y = 0.42 + Math.sin(t * 30) * 0.004;
    } };
  return g;
}
// 🍄 Moderbart: moosiger, alter Affe mit Pilzen, Ranken, Sporen und Fliegen
function baueModer() {
  const { g, teil, armeBauen } = monsterGrund();
  // 🤖 Roboter-Look (eigene Version): Plüsch aus Blech-Flicken, zusammengenäht, mit Nieten, Rost und etwas Moos
  const mT = monTex('moder2', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#7c838c'; c.fillRect(0, 0, n, n);
    const platten = [];
    for (let y = 0; y < n; y += 64) for (let x = (y / 64 % 2) * 32 - 32; x < n; x += 64) platten.push([x, y]);
    for (const [x, y] of platten) {
      const g = c.createLinearGradient(x, y, x + 64, y + 64); const h = 120 + z() * 40;
      g.addColorStop(0, `rgb(${h},${h + 6},${h + 14})`); g.addColorStop(1, `rgb(${h - 30},${h - 26},${h - 18})`);
      c.fillStyle = g; c.fillRect(x + 2, y + 2, 60, 60);
      c.strokeStyle = '#3a3e44'; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, 60, 60);
      c.strokeStyle = '#d8d0b8'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.strokeRect(x + 5, y + 5, 54, 54); c.setLineDash([]);   // 🧵 Naht wie beim Kuscheltier
      for (const [a, b] of [[8, 8], [56, 8], [8, 56], [56, 56]]) { c.fillStyle = '#4a4e55'; c.beginPath(); c.arc(x + a, y + b, 2.6, 0, 7); c.fill(); c.fillStyle = '#d0d4da'; c.beginPath(); c.arc(x + a - 0.8, y + b - 0.8, 1, 0, 7); c.fill(); }
    }
    for (let i = 0; i < 16; i++) { const x = z() * n, y = z() * n, g = c.createLinearGradient(x, y, x, y + 50); g.addColorStop(0, 'rgba(150,72,28,0.85)'); g.addColorStop(1, 'rgba(150,72,28,0)'); c.fillStyle = g; c.fillRect(x, y, 3 + z() * 7, 50); }   // Rost-Streifen
    flecken(c, n, z, ['#4a6a2c', '#5a7a34', '#3f5a24'], 14, 4, 14);   // 🌿 ein bisschen Moos ist geblieben
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const fell = randLicht(STD(0xffffff, { map: mT, roughness: 1 }), 0xd8ff9a, 0.3);
  const moos = STD(0x3f7a2a, { map: mT, roughness: 1 }), braun = STD(0x4a3520, { roughness: 1 }), rinde = STD(0x5a3d22, { roughness: 1 });
  const pilz = STD(0xd9822b, { roughness: 0.6 }), rotPilz = STD(0xd0302a, { roughness: 0.5 }), punkt = STD(0xfff4e0), schwarz = STD(0x111111), stiel = STD(0xf3ead2);
  const blauLeucht = new THREE.MeshStandardMaterial({ color: 0x6ad8ff, emissive: 0x2aa8ff, emissiveIntensity: 1.2, roughness: 0.4 });
  const blatt = STD(0x4aa03a, { roughness: 0.7, side: THREE.DoubleSide });
  teil(new THREE.SphereGeometry(0.45, 20, 16), fell, 0, -0.05, -0.05, 1.05, 0.95, 1);
  for (let k = 0; k < 14; k++) teil(new THREE.SphereGeometry(0.07 + Math.random() * 0.08, 8, 6), k % 3 ? moos : braun, (Math.random() - 0.5) * 0.75, Math.random() * 0.6 - 0.3, (Math.random() - 0.5) * 0.6 - 0.1, 1, 0.6, 1);
  // Ranken mit Blättern um den Bauch
  const ranke = roehre(Array.from({ length: 12 }, (_, k) => { const w = k / 11 * Math.PI * 2.2 - 0.4; return [Math.cos(w) * 0.48, -0.25 + k * 0.035, Math.sin(w) * 0.47 - 0.05]; }), 0.022, rinde, 40); g.add(ranke);
  for (let k = 0; k < 9; k++) { const w = k / 9 * Math.PI * 2.2 - 0.3; const b = teil(new THREE.CircleGeometry(0.06, 6), blatt, Math.cos(w) * 0.52, -0.22 + k * 0.042, Math.sin(w) * 0.51 - 0.05, 1, 1.6, 1); b.rotation.set(0.3, -w + Math.PI / 2, 0.5); }
  // Baumschwamm-Regal an der Seite
  for (let k = 0; k < 3; k++) teil(new THREE.CylinderGeometry(0.1 - k * 0.02, 0.12 - k * 0.02, 0.035, 14, 1, false, 0, Math.PI), STD([0xc8a26a, 0xb08a52, 0xd8b87a][k]), -0.43, -0.05 + k * 0.1, -0.05 - k * 0.03).rotation.y = Math.PI / 2;
  // Äste auf dem Rücken
  for (const [x, rz] of [[-0.15, 0.5], [0.12, -0.4], [0.02, 0.1]]) { const a = teil(new THREE.CylinderGeometry(0.012, 0.03, 0.4, 6), rinde, x, 0.3, -0.38); a.rotation.set(-0.7, 0, rz); }
  // Wurzeln, die hinten schleifen
  for (let k = 0; k < 5; k++) { const w = Math.PI + (k - 2) * 0.35; g.add(roehre([[Math.sin(w) * 0.3, -0.35, Math.cos(w) * 0.3], [Math.sin(w) * 0.45, -0.48, Math.cos(w) * 0.5], [Math.sin(w) * 0.55, -0.55, Math.cos(w) * 0.75]], 0.022 - k * 0.002, rinde, 8)); }
  // Kopf
  const kopf = new THREE.Group(); kopf.position.set(0, 0.38, 0.28); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.28, 18, 14), fell, 0, 0, 0, 1, 0.9, 1);
  const haut = STD(0x8a8a5a, { roughness: 1 });
  // ein großes trübes Auge, ein kleines gelbes
  kt(new THREE.SphereGeometry(0.075, 12, 10), STD(0xd8dcc8, { roughness: 0.3 }), -0.1, 0.05, 0.22, 1, 0.8, 1);
  kt(new THREE.SphereGeometry(0.035, 10, 8), STD(0x8a9a8a, { roughness: 0.2, transparent: true, opacity: 0.8 }), -0.1, 0.05, 0.285, 1, 1, 0.5);
  const gelb = kt(new THREE.SphereGeometry(0.055, 10, 8), LEUCHT(0xffd21a), 0.1, 0.06, 0.23, 1, 0.6, 1);
  kt(new THREE.SphereGeometry(0.02, 8, 6), schwarz, 0.1, 0.06, 0.28, 0.5, 1, 0.5);
  affenGesicht(kt, { r: 0.28, haut, fell, dunkel: schwarz, innen: braun, schnauze: [0, -0.09, 0.17, 0.15], nase: [0, -0.04, 0.3], braue: [0.13, 0.19], ohrX: 0.97 });
  const maul = kt(new THREE.SphereGeometry(0.1, 10, 8), schwarz, 0, -0.13, 0.265, 1.2, 0.35, 0.5);
  // schiefe, gelbe Zähne
  for (const [x, l, r] of [[-0.06, 0.07, 0.15], [-0.015, 0.05, -0.1], [0.04, 0.08, 0.2], [0.075, 0.04, -0.2]]) kt(new THREE.ConeGeometry(0.018, l, 4), STD(0xd8c878), x, -0.12, 0.31).rotation.set(Math.PI, 0, r);
  // 🌿 Moos-Bart (hängende Strähnen, wackeln)
  const bart = [], bartM = randLicht(STD(0x8aa85a, { roughness: 1 }), 0xd8ff9a, 0.5), bartM2 = randLicht(STD(0x6a8a3a, { roughness: 1 }), 0xd8ff9a, 0.5);
  for (let k = 0; k < 9; k++) {
    const b = new THREE.Group(); b.position.set((k - 4) * 0.035, -0.18, 0.24 - Math.abs(k - 4) * 0.02); kopf.add(b);
    const l = 0.14 + ((k * 7) % 5) * 0.04;
    teil(new THREE.ConeGeometry(0.025, l, 5), k % 2 ? bartM : bartM2, 0, -l / 2, 0, 1, 1, 1, b).rotation.x = Math.PI;
    bart.push(b);
  }
  ringelSchwanz((geo, mat, x, y, z) => teil(geo, mat, x, y, z), fell, 0, -0.2, -0.42, 0.06, 1.1);
  // 🍄 viele verschiedene Pilze
  const pilze = [[0.1, 0.26, 0, kopf, pilz], [-0.15, 0.22, -0.05, kopf, rotPilz], [0.2, 0.35, -0.3, g, rotPilz], [-0.25, 0.3, -0.25, g, pilz], [0, 0.42, -0.15, g, pilz], [0.35, 0.05, -0.2, g, rotPilz]];
  for (const [x, y, z, el, m] of pilze) {
    teil(new THREE.CylinderGeometry(0.022, 0.03, 0.12, 8), stiel, x, y, z, 1, 1, 1, el);
    teil(new THREE.SphereGeometry(0.08, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, x, y + 0.05, z, 1, 0.7, 1, el);
    if (m === rotPilz) for (let k = 0; k < 4; k++) teil(new THREE.SphereGeometry(0.013, 6, 4), punkt, x + Math.cos(k * 1.7) * 0.045, y + 0.09, z + Math.sin(k * 1.7) * 0.045, 1, 0.5, 1, el);
  }
  // leuchtende Mini-Pilze
  const leuchtPilze = [];
  for (const [x, y, z] of [[-0.3, -0.1, 0.25], [-0.36, 0.0, 0.18], [0.3, -0.2, 0.25], [0.26, 0.25, 0.2], [-0.05, 0.35, -0.3]]) { teil(new THREE.CylinderGeometry(0.008, 0.01, 0.05, 5), stiel, x, y, z); leuchtPilze.push(teil(new THREE.SphereGeometry(0.025, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), blauLeucht, x, y + 0.022, z)); }
  // 🐌 Schnecke auf der Schulter
  const schnecke = new THREE.Group(); schnecke.position.set(0.32, 0.28, 0.05); g.add(schnecke);
  teil(new THREE.CapsuleGeometry(0.025, 0.09, 4, 8), STD(0xc8b08a, { roughness: 0.3 }), 0, 0, 0, 1, 0.7, 1, schnecke).rotation.x = Math.PI / 2;
  teil(new THREE.TorusGeometry(0.035, 0.022, 8, 14), STD(0xa8642a), 0, 0.04, -0.01, 1, 1, 1, schnecke).rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) teil(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4), STD(0xc8b08a), s * 0.012, 0.025, 0.06, 1, 1, 1, schnecke).rotation.x = 0.5;
  // Fliegen mit Flügeln
  const fliegen = new THREE.Group(); fliegen.position.y = 0.6; g.add(fliegen);
  const fluegel = [], flMat = new THREE.MeshBasicMaterial({ color: 0xddeeff, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  for (let k = 0; k < 6; k++) {
    const f = new THREE.Group(); f.position.set(Math.cos(k * 1.1) * 0.45, Math.sin(k) * 0.15, Math.sin(k * 1.1) * 0.45); fliegen.add(f);
    teil(new THREE.SphereGeometry(0.022, 6, 4), schwarz, 0, 0, 0, 1, 1, 1.4, f);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.025), flMat); w.position.set(s * 0.025, 0.01, 0); f.add(w); fluegel.push([w, s]); }
  }
  // ✨ Sporen, die aufsteigen
  const sporen = [], sporMat = new THREE.MeshBasicMaterial({ color: 0xd8ffa0, transparent: true, opacity: 0.8 });
  for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 5, 4), sporMat); g.add(s); sporen.push(s); }
  const { arme, haende } = armeBauen(fell, 0.09, (h, i) => {
    if (i === 1) { h.userData.bohrHand = true; return; }   // 🦾 rechts: Mehrzweckhand (kommt mit der Waffe)
    teil(new THREE.SphereGeometry(0.12, 10, 8), braun, 0, 0, 0, 1.1, 0.75, 1.2, h);
    for (let k = 0; k < 3; k++) { const f = teil(new THREE.CapsuleGeometry(0.03, 0.08, 4, 6), braun, (k - 1) * 0.06, -0.02, 0.13, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.2; teil(new THREE.ConeGeometry(0.02, 0.06, 4), STD(0x2a2010), (k - 1) * 0.06, -0.04, 0.2, 1, 1, 1, h).rotation.x = Math.PI / 2 + 0.4; }
    teil(new THREE.SphereGeometry(0.05, 8, 6), moos, 0, 0.07, -0.03, 1.4, 0.5, 1.2, h);
  });
  g.scale.setScalar(1.25);
  g.userData = { fell, arme, haende, maxArm: 1.3, monster: true, schulter: SCHULTER,
    wackel(t, rede = 0) {
      fliegen.rotation.y = t * 4; fliegen.position.y = 0.6 + Math.sin(t * 5) * 0.08; kopf.rotation.z = Math.sin(t) * 0.12;
      maul.scale.y = 0.35 + rede * 0.6; maul.position.y = -0.13 - rede * 0.035;   // 🗣️
      fluegel.forEach(([w, s]) => { w.rotation.z = s * Math.sin(t * 60) * 0.8; });
      bart.forEach((b, k) => { b.rotation.x = Math.sin(t * 1.8 + k * 0.7) * 0.2; b.rotation.z = Math.sin(t * 1.3 + k) * 0.15; });
      sporen.forEach((s, k) => { const p = (t * 0.25 + k / 10) % 1, w = k * 2.4 + t * 0.5; s.position.set(Math.cos(w) * (0.3 + p * 0.3), 0.1 + p * 1.1, Math.sin(w) * (0.3 + p * 0.3) - 0.1); s.scale.setScalar(1 - p * 0.6); });
      blauLeucht.emissiveIntensity = 0.9 + Math.sin(t * 2) * 0.5;
      gelb.scale.y = Math.sin(t * 0.8) > 0.96 ? 0.1 : 0.6;
      schnecke.position.x = 0.32 + Math.sin(t * 0.2) * 0.03;
    } };
  return g;
}
function baueWaffe(typ) {
  if (typ === 'bohrer' || typ === 'saege') return baueMehrzweck(typ);   // 🦾 Schrotti + Moderbart: Waffe steckt in der Mehrzweckhand
  return baueWaffeNackt(typ);
}
// 🦾 MEHRZWECKHAND (Schrotti + Moderbart): eine Roboterhand an einer Manschette.
// R = die Finger ballen sich zur Faust, die Hand klappt nach hinten in die Manschette, 4 Panzer-Klappen öffnen sich
// wie eine Blüte – und die Waffe fährt raus (Kettensäge: das Schwert klappt aus wie ein Taschenmesser, Bohrer: fährt aus wie ein Teleskop).
function baueMehrzweck(typ) {
  const g = new THREE.Group();
  const innen = baueWaffeNackt(typ), iu = innen.userData;
  const schrotti = typ === 'bohrer';
  const blech = STD(schrotti ? 0x9aa0a8 : 0x7c838c, { metalness: 0.7, roughness: 0.38 });
  const dunkel = STD(0x26282c, { metalness: 0.5, roughness: 0.5 }), chrom = STD(0xe2e6ec, { metalness: 0.9, roughness: 0.18 });
  const akzent = schrotti ? STD(0xf2c230, { roughness: 0.5 }) : STD(0x8a4a24, { metalness: 0.3, roughness: 0.8 });   // gelb-schwarz bzw. Rost
  const m = (geo, mat, x, y, z, el = g) => { const k = new THREE.Mesh(geo, mat); k.position.set(x, y, z); k.castShadow = true; el.add(k); return k; };
  // Manschette
  m(new THREE.CylinderGeometry(0.1, 0.108, 0.17, 16), dunkel, 0, 0, 0.015).rotation.x = Math.PI / 2;
  for (const z of [-0.05, 0.05]) m(new THREE.TorusGeometry(0.104, 0.013, 6, 18), akzent, 0, 0, z);
  for (let k = 0; k < 6; k++) { const w = k / 6 * Math.PI * 2; m(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 6), chrom, Math.cos(w) * 0.105, Math.sin(w) * 0.105, 0.0).rotation.set(Math.PI / 2, 0, w); }
  const lampeM = new THREE.MeshStandardMaterial({ color: 0x6aff7a, emissive: 0x2aff4a, emissiveIntensity: 1.5 });
  m(new THREE.SphereGeometry(0.018, 8, 6), lampeM, 0, 0.105, -0.02);   // Status-Lampe: grün = Hand, rot = Waffe
  if (!schrotti) m(new THREE.SphereGeometry(0.04, 8, 6), STD(0x3f7a2a, { roughness: 1 }), 0.06, -0.08, -0.03).scale.set(1.3, 0.5, 1.2);   // 🌿 Moos
  // 4 Panzer-Klappen (Blüte)
  const klappen = [];
  for (let k = 0; k < 4; k++) {
    const dreh = new THREE.Group(); dreh.position.z = 0.1; dreh.rotation.z = k / 4 * Math.PI * 2 + Math.PI / 4; g.add(dreh);
    const gelenk = new THREE.Group(); gelenk.position.x = 0.112; dreh.add(gelenk);
    const pl = m(new THREE.BoxGeometry(0.014, 0.075, 0.12), blech, 0, 0, 0.06, gelenk);
    m(new THREE.BoxGeometry(0.016, 0.02, 0.1), akzent, 0.002, 0, 0.06, gelenk);
    m(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), chrom, 0, 0, 0, gelenk);   // Scharnier
    const spitze = m(new THREE.ConeGeometry(0.03, 0.04, 4), blech, 0, 0, 0.13, gelenk); spitze.rotation.x = Math.PI / 2; spitze.scale.set(0.45, 1, 1.3);
    void pl; klappen.push(gelenk);
  }
  // Roboterhand: Handfläche + 3 Finger (2 Glieder) + Daumen
  const handG = new THREE.Group(); handG.position.z = 0.12; handG.scale.setScalar(1.3); g.add(handG);
  m(new THREE.BoxGeometry(0.17, 0.065, 0.13), blech, 0, 0, 0.0, handG);
  m(new THREE.BoxGeometry(0.15, 0.02, 0.1), akzent, 0, 0.038, 0.0, handG);
  for (let k = 0; k < 3; k++) m(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 8), chrom, (k - 1) * 0.05, 0.05, 0.02, handG).rotation.x = 0;
  const finger = [];
  const fingerBauen = (x, y, z, lang, el, ry = 0) => {
    const f1 = new THREE.Group(); f1.position.set(x, y, z); f1.rotation.y = ry; el.add(f1);
    m(new THREE.SphereGeometry(0.022, 8, 6), chrom, 0, 0, 0, f1);
    m(new THREE.BoxGeometry(0.036, 0.034, lang), blech, 0, 0, lang / 2, f1);
    const f2 = new THREE.Group(); f2.position.z = lang; f1.add(f2);
    m(new THREE.SphereGeometry(0.019, 8, 6), dunkel, 0, 0, 0, f2);
    m(new THREE.BoxGeometry(0.032, 0.03, lang * 0.8), blech, 0, 0, lang * 0.4, f2);
    const sp = m(new THREE.ConeGeometry(0.017, 0.035, 4), dunkel, 0, 0, lang * 0.8 + 0.015, f2); sp.rotation.x = Math.PI / 2;
    finger.push([f1, f2]);
  };
  for (let k = 0; k < 3; k++) fingerBauen((k - 1) * 0.055, 0, 0.065, 0.07, handG);
  fingerBauen(-0.095, -0.005, 0.0, 0.055, handG, -0.9);   // Daumen
  // Dampf beim Umbauen
  g.add(innen);
  g.userData = { typ, dreh: iu.dreh, lampe: iu.lampe, mz: { innen, handG, finger, klappen, lampeM, a: -1 } };
  mzSetzen(g, 0);
  return g;
}
const glatt = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mzSetzen(w, a) {   // a = 0: Roboterhand · a = 1: Waffe ganz draußen
  const z = w && w.userData.mz; if (!z || Math.abs(z.a - a) < 1e-4) return;
  z.a = a;
  // 1) Finger ballen sich zur Faust und die Hand klappt nach hinten in die Manschette
  const faust = glatt(0, 0.22, a), weg = glatt(0.15, 0.42, a);
  z.finger.forEach(([f1, f2], k) => { const daumen = k === 3; f1.rotation.x = faust * (daumen ? 0.8 : 1.35); f2.rotation.x = faust * (daumen ? 0.6 : 1.5); });
  z.handG.position.set(0, -weg * 0.03, 0.12 - weg * 0.15);
  z.handG.rotation.x = weg * 1.4;
  z.handG.scale.setScalar(1.3 * (1 - weg * 0.7));
  z.handG.visible = weg < 0.98;
  // 2) Klappen öffnen sich wie eine Blüte (von hinten an der Manschette nach vorne-außen)
  const auf = glatt(0.28, 0.62, a);
  for (const k of z.klappen) k.rotation.y = Math.PI - auf * (Math.PI - 0.55);
  // 3) die Waffe fährt raus
  const raus = glatt(0.42, 0.82, a), klapp = glatt(0.68, 1, a);
  z.innen.visible = raus > 0.04;
  z.innen.position.z = -0.12 * (1 - raus);   // kommt aus der Manschette
  z.innen.scale.setScalar(0.3 + raus * 0.7);
  const d = w.userData.dreh;
  if (d && w.userData.typ === 'saege') { d.rotation.x = -(1 - klapp) * 1.45; d.scale.z = 0.2 + klapp * 0.8; }   // 🪚 Schwert klappt von oben nach vorne und fährt dabei lang aus
  if (d && w.userData.typ === 'bohrer') { d.scale.z = 0.12 + klapp * 0.88; }    // 🌀 Bohrer fährt aus wie ein Teleskop
  z.lampeM.color.setHex(a > 0.5 ? 0xff4a3a : 0x6aff7a); z.lampeM.emissive.setHex(a > 0.5 ? 0xff2a1a : 0x2aff4a);
}
function baueWaffeNackt(typ) {
  // Griff im Ursprung, zeigt nach +z (vorne)
  const g = new THREE.Group();
  if (typ === 'keine' || typ === 'gebiss') { g.userData = { typ, dreh: null }; return g; }   // 🦍 Hunter: nur Hände
  if (typ === 'robohand') return baueRobohand(g);
  const teil = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; g.add(m); return m; };
  const holz = STD(0x8a5a2b), metall = STD(0xb8bcc4, { metalness: 0.8, roughness: 0.3 }), dunkel = STD(0x2a2c30, { metalness: 0.4 });
  let dreh = null;
  if (typ === 'hammer') {
    // 🔨 NUR der Hammerkopf, direkt am Arm (kein Stiel, kein Griff, keine Hand): unten flache Schlagseite, oben ein Keil
    const stahl = STD(0x5c616b, { metalness: 0.15, roughness: 0.55 }), kante = STD(0x9aa0aa, { metalness: 0.25, roughness: 0.35 });
    const B = 0.27, T = 0.27, Z = 0.12;   // Breite (x), Tiefe (z), Abstand vom Arm-Ende
    teil(new THREE.CylinderGeometry(0.115, 0.1, 0.1, 16), stahl, 0, 0, -0.04, Math.PI / 2);                    // Hülse: hier steckt der Arm drin
    teil(new THREE.TorusGeometry(0.108, 0.014, 6, 18), kante, 0, 0, -0.08);
    teil(new THREE.BoxGeometry(B, 0.29, T), stahl, 0, 0, Z);                                                   // Mitte
    teil(new THREE.BoxGeometry(B, 0.18, T), stahl, 0, -0.23, Z);                                               // flache Schlagseite
    teil(new THREE.BoxGeometry(B * 0.9, 0.025, T * 0.9), kante, 0, -0.33, Z);                                  // blanke Schlagfläche
    const keilGeo = new THREE.BoxGeometry(B, 0.34, T), kp = keilGeo.attributes.position;                       // Keil-Seite: läuft schmal zu
    for (let i = 0; i < kp.count; i++) if (kp.getY(i) > 0) { kp.setZ(i, kp.getZ(i) * 0.22); kp.setX(i, kp.getX(i) * 0.9); }
    keilGeo.computeVertexNormals();
    teil(keilGeo, stahl, 0, 0.315, Z);
    teil(new THREE.BoxGeometry(B * 0.9, 0.02, T * 0.2), kante, 0, 0.49, Z);                                    // blanke Keil-Kante
  } else if (typ === 'zinken') {
    // 🦴 Knochen-Manschette ums Handgelenk, vorne EIN langer, dünner Knochen-Spieß
    const knochen = STD(0xeee4c8, { roughness: 0.55 }), gelenk = STD(0xc8b890, { roughness: 0.7 }), alt = STD(0x8a7650, { roughness: 0.9 });
    teil(new THREE.CylinderGeometry(0.085, 0.1, 0.16, 12), gelenk, 0, 0, 0.02, Math.PI / 2);
    for (let k = 0; k < 3; k++) teil(new THREE.TorusGeometry(0.098 - k * 0.008, 0.016, 5, 12), knochen, 0, 0, -0.04 + k * 0.05);
    for (let k = 0; k < 5; k++) { const w = k / 5 * Math.PI * 2, d = teil(new THREE.ConeGeometry(0.014, 0.09, 5), knochen, Math.cos(w) * 0.085, Math.sin(w) * 0.085, 0.13, Math.PI / 2); d.rotation.z = 0; }   // kleine Zacken rundherum
    teil(new THREE.SphereGeometry(0.05, 10, 8), gelenk, 0, 0, 0.12);
    const vorher = g.children.length;
    teil(new THREE.CylinderGeometry(0.024, 0.042, 0.62, 7), knochen, 0, 0, 0.42, Math.PI / 2);
    teil(new THREE.CylinderGeometry(0.029, 0.031, 0.03, 7), alt, 0, 0, 0.6, Math.PI / 2);
    teil(new THREE.CylinderGeometry(0.036, 0.038, 0.03, 7), alt, 0, 0, 0.3, Math.PI / 2);
    teil(new THREE.ConeGeometry(0.024, 0.5, 7), knochen, 0, 0, 0.98, Math.PI / 2);   // lange Spitze (bis 1,23 m)
    const aus = new THREE.Group(); aus.add(...g.children.slice(vorher)); g.add(aus); g.userData.aus = aus;
  } else if (typ === 'dolch') {
    // 🗡️ kleiner Dolch, steckt DURCH die Hand: Klinge kommt vorne aus der Faust, Griff hinten raus
    const klinge = STD(0xd8dce4, { metalness: 0.4, roughness: 0.2 }), griff = STD(0x3a2418, { roughness: 0.8 }), rost = STD(0x7a3a1a, { roughness: 1 });
    const kl = teil(new THREE.BoxGeometry(0.07, 0.014, 0.4), klinge, 0, 0, 0.22); 
    const sp = teil(new THREE.ConeGeometry(0.035, 0.12, 4), klinge, 0, 0, 0.48, Math.PI / 2); sp.scale.set(1, 1, 0.25);
    teil(new THREE.BoxGeometry(0.012, 0.016, 0.3), STD(0x9aa0a8, { metalness: 0.4 }), 0, 0.006, 0.19);   // Rille
    teil(new THREE.BoxGeometry(0.03, 0.014, 0.08), rost, 0.008, 0.001, 0.12);   // Rostfleck
    teil(new THREE.BoxGeometry(0.16, 0.03, 0.03), STD(0x8a7a50, { metalness: 0.4, roughness: 0.4 }), 0, 0, 0.02);   // Parierstange
    teil(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), griff, 0, 0, -0.07, Math.PI / 2);
    for (let k = 0; k < 4; k++) teil(new THREE.TorusGeometry(0.024, 0.005, 4, 10), STD(0x1a1210), 0, 0, -0.12 + k * 0.035);
    teil(new THREE.SphereGeometry(0.03, 8, 6), STD(0x8a7a50, { metalness: 0.4, roughness: 0.4 }), 0, 0, -0.16);
  } else if (typ === 'hacke') {
    // ⛏️ Alte Gruben-Hacke: krummer Ast als Stiel, Leder-Griff, geschmiedeter Bogen (−y = lange Spitze, damit wird zugeschlagen · +y = breiter Meißel)
    const eisen = STD(0x70757e, { metalness: 0.2, roughness: 0.5 }), schneide = STD(0xd4d8de, { metalness: 0.2, roughness: 0.25 }), rost = STD(0x8a4a22, { roughness: 1 }), leder = STD(0x4a2e1c, { roughness: 0.9 }), schnur = STD(0xd8c08a, { roughness: 1 });
    const stiel = roehre([[0, 0, -0.14], [0.012, 0.008, 0.1], [-0.01, -0.006, 0.35], [0.008, 0.004, 0.6], [0, 0, 0.84]], 0.032, holz, 24); g.add(stiel);
    teil(new THREE.SphereGeometry(0.045, 10, 8), holz, 0, 0, -0.14); teil(new THREE.SphereGeometry(0.02, 6, 5), STD(0x5a3818), 0.028, 0.012, 0.42);   // Knauf + Astloch
    teil(new THREE.CylinderGeometry(0.041, 0.041, 0.2, 10), leder, 0.004, 0.002, 0.0, Math.PI / 2);
    for (let k = 0; k < 5; k++) teil(new THREE.TorusGeometry(0.042, 0.006, 4, 12), schnur, 0.004, 0.002, -0.08 + k * 0.04).rotation.y = 0.25;
    for (let k = 0; k < 6; k++) teil(new THREE.TorusGeometry(0.037, 0.008, 4, 12), schnur, 0, 0, 0.62 + k * 0.015).rotation.y = k % 2 ? 0.3 : -0.3;   // Wickel unterm Eisen
    const bogen = (pkt, mat, dick, x = 0) => {   // Umriss in der y-z-Ebene, dick nach x
      const s = new THREE.Shape(pkt.map(([y, z]) => new THREE.Vector2(z, y))), geo = new THREE.ExtrudeGeometry(s, { depth: dick, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 1 });
      geo.translate(0, 0, -dick / 2); geo.rotateY(-Math.PI / 2); const m = new THREE.Mesh(geo, mat); m.position.set(x, 0, 0); m.castShadow = true; g.add(m); return m;
    };
    bogen([[-0.4, 0.62], [-0.3, 0.72], [-0.18, 0.79], [-0.06, 0.825], [0.06, 0.825], [0.18, 0.8], [0.32, 0.735], [0.35, 0.69], [0.2, 0.72], [0.06, 0.735], [-0.06, 0.735], [-0.17, 0.715], [-0.29, 0.665]], eisen, 0.034);
    bogen([[-0.455, 0.545], [-0.395, 0.632], [-0.33, 0.7], [-0.31, 0.66]], schneide, 0.014);   // blanke Spitze
    const mei = teil(new THREE.BoxGeometry(0.1, 0.05, 0.022), schneide, 0, 0.355, 0.7); mei.rotation.x = 0.55;   // blanker Meißel
    teil(new THREE.BoxGeometry(0.085, 0.13, 0.12), eisen, 0, 0, 0.785); teil(new THREE.BoxGeometry(0.09, 0.025, 0.125), rost, 0, 0.045, 0.785); teil(new THREE.BoxGeometry(0.09, 0.02, 0.125), rost, 0, -0.05, 0.785);
    for (const sx of [-1, 1]) { teil(new THREE.SphereGeometry(0.014, 6, 5), schneide, sx * 0.045, 0, 0.785); teil(new THREE.SphereGeometry(0.03, 7, 5), rost, sx * 0.018, -0.2 + sx * 0.03, 0.745).scale.set(0.35, 1.2, 0.6); }
    const splitter = teil(new THREE.OctahedronGeometry(0.035), new THREE.MeshStandardMaterial({ color: 0xb06aff, emissive: 0x7a2af0, emissiveIntensity: 0.8, roughness: 0.15, flatShading: true }), 0.02, 0.19, 0.79); splitter.scale.set(0.7, 0.8, 1.5); splitter.rotation.set(0.5, 0.4, 0.3);   // ein Kristall-Splitter steckt noch drin
    for (let k = 0; k < 3; k++) teil(new THREE.SphereGeometry(0.02 - k * 0.003, 7, 5), STD(0xf6f1e6, { roughness: 1 }), (k - 1) * 0.014, -0.36 + k * 0.018, 0.67 + k * 0.014);   // 🧸 ein bisschen Watte hängt an der Spitze
  } else if (typ === 'bohrer') {
    // 🌀 Bohr-Arm: Motor sitzt direkt auf dem Handgelenk, Spitze zeigt nach vorne (kein Griff!)
    const gelb = STD(0xf2c230, { roughness: 0.5 });
    teil(new THREE.CylinderGeometry(0.1, 0.11, 0.2, 14), gelb, 0, 0, 0.06, Math.PI / 2);
    for (let k = 0; k < 3; k++) teil(new THREE.TorusGeometry(0.108, 0.012, 4, 14), dunkel, 0, 0, 0.0 + k * 0.06);
    teil(new THREE.CylinderGeometry(0.06, 0.08, 0.06, 12), metall, 0, 0, 0.19, Math.PI / 2);
    const lampe = teil(new THREE.SphereGeometry(0.02, 8, 6), LEUCHT(0xff3a3a), 0, 0.105, 0.06);
    dreh = new THREE.Group(); dreh.position.set(0, 0, 0.22); g.add(dreh);
    const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.5, 10), metall); spitze.rotation.x = Math.PI / 2; spitze.position.z = 0.25; dreh.add(spitze);
    for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.065 - k * 0.012, 0.012, 4, 10), dunkel); r.position.z = 0.06 + k * 0.085; r.rotation.y = 0.35; dreh.add(r); }
    g.userData.lampe = lampe;
  } else {
    // 🪚 Kettensäge (Moderbart): die Hand hält den hinteren Griff, davor der Motor, oben der Bügelgriff
    // und vorne das LANGE Schwert mit der Kette (wie im Video 2)
    const rot = STD(0xb8321e, { roughness: 0.55 }), rost = STD(0x7a5236, { metalness: 0.35, roughness: 0.75 }), stahl = STD(0x9a9ea6, { metalness: 0.45, roughness: 0.35 });
    teil(new THREE.BoxGeometry(0.05, 0.05, 0.2), dunkel, 0, 0, -0.02);                                    // hinterer Griff (in der Hand)
    teil(new THREE.BoxGeometry(0.03, 0.02, 0.06), STD(0xd8b020), 0, -0.035, 0.02);                        // Gas-Hebel
    const motor = teil(new THREE.BoxGeometry(0.17, 0.2, 0.3), rot, 0, 0.03, 0.22);                         // Motor-Gehäuse
    teil(new THREE.BoxGeometry(0.175, 0.07, 0.2), rost, 0, 0.11, 0.2);                                    // rostiger Deckel
    for (let k = 0; k < 5; k++) teil(new THREE.BoxGeometry(0.18, 0.012, 0.012), dunkel, 0, -0.02 + k * 0.03, 0.08);   // Kühlrippen
    teil(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), dunkel, -0.095, 0.03, 0.22, 0, 0, Math.PI / 2);   // Seilzug
    teil(new THREE.TorusGeometry(0.11, 0.014, 6, 16, Math.PI), dunkel, 0, 0.13, 0.3).rotation.y = Math.PI / 2;   // Bügelgriff oben
    teil(new THREE.BoxGeometry(0.06, 0.045, 0.07), dunkel, 0.07, 0.11, 0.36);                              // Auspuff
    const lampe = teil(new THREE.SphereGeometry(0.018, 8, 6), LEUCHT(0x9dff6a), -0.07, 0.12, 0.34);
    teil(new THREE.SphereGeometry(0.05, 8, 6), STD(0x3f7a2a, { roughness: 1 }), 0.05, 0.13, 0.12, 1.4, 0.4, 1.2);   // 🌿 Moos wächst drauf
    dreh = new THREE.Group(); dreh.position.set(0, 0.02, 0.37); g.add(dreh);
    const SL = 1.0;                                                                                       // Schwert-Länge
    const schwert = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.11, SL), stahl); schwert.position.z = SL / 2; dreh.add(schwert);
    const spitze = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 14, 1, false, 0, Math.PI), stahl); spitze.rotation.z = Math.PI / 2; spitze.rotation.y = 0; spitze.position.z = SL; dreh.add(spitze);
    for (let k = 0; k < 34; k++) { const zz = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.028), metall); zz.position.set(0, k % 2 ? 0.064 : -0.064, 0.02 + Math.floor(k / 2) * (SL / 17)); dreh.add(zz); }   // Ketten-Zähne
    void motor;
    g.userData.lampe = lampe;
  }
  g.userData = { typ, dreh, aus: g.userData.aus };
  return g;
}
// 🦾 Cyborg-Hand: dünne Eisenstäbe, Kabel, spitze Stäbchen aus den Fingerknöcheln (zeigt nach +z)
function baueRobohand(g) {
  const stahl = STD(0xa8aeb6, { metalness: 0.9, roughness: 0.3 }), dunkel = STD(0x2a2c30, { metalness: 0.6, roughness: 0.5 });
  const spitz = STD(0xdfe4ea, { metalness: 1, roughness: 0.12 }), rost = STD(0x7a4a2a, { roughness: 0.9 });
  const stab = (x1, y1, z1, x2, y2, z2, r, mat, eltern = g) => {
    const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(OBEN, d.normalize()); m.castShadow = true; eltern.add(m); return m;
  };
  const kugel = (x, y, z, r, mat, eltern = g) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat); m.position.set(x, y, z); eltern.add(m); return m; };
  // Handgelenk
  const gel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 10), dunkel); gel.rotation.x = Math.PI / 2; g.add(gel);
  kugel(0, 0, 0.035, 0.03, stahl);
  // Handfläche = Gitter aus Eisenstäben
  const xs = [-0.06, -0.02, 0.02, 0.06];
  for (const x of xs) stab(x * 0.5, 0, 0.04, x, 0, 0.15, 0.007, stahl);
  stab(-0.065, 0, 0.15, 0.065, 0, 0.15, 0.009, dunkel);
  stab(-0.035, 0, 0.07, 0.035, 0, 0.07, 0.008, dunkel);
  stab(-0.06, 0, 0.15, 0.03, 0, 0.07, 0.005, rost);   // schräge Strebe
  // Kabel (rot + blau + gelb) vom Arm in die Hand
  g.add(roehre([[0.02, 0.02, -0.12], [0.03, 0.035, 0.0], [0.04, 0.02, 0.09], [0.06, 0.008, 0.15]], 0.006, STD(0xd02a2a), 12));
  g.add(roehre([[-0.02, 0.015, -0.12], [-0.035, 0.03, 0.02], [-0.03, 0.02, 0.1], [-0.02, 0.008, 0.15]], 0.006, STD(0x2a5ad0), 12));
  g.add(roehre([[0, -0.02, -0.12], [0.005, -0.03, 0.03], [0.0, -0.015, 0.12]], 0.005, STD(0xe8c020), 12));
  // Finger: zwei dünne Glieder mit Gelenk-Kugeln, gebogen
  const finger = [];
  for (const x of xs) {
    kugel(x, 0, 0.15, 0.013, dunkel);                                   // Knöchel
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.075, 5), spitz);   // 🔩 spitzes Stäbchen aus dem Knöchel
    sp.position.set(x, 0.028, 0.175); sp.rotation.x = Math.PI / 2 - 0.55; g.add(sp);
    const f = new THREE.Group(); f.position.set(x, 0, 0.15); g.add(f); finger.push(f);
    stab(0, 0, 0, 0, 0, 0.065, 0.006, stahl, f);
    kugel(0, 0, 0.065, 0.01, dunkel, f);
    const f2 = new THREE.Group(); f2.position.set(0, 0, 0.065); f2.rotation.x = 0.5; f.add(f2);
    stab(0, 0, 0, 0, 0, 0.05, 0.005, stahl, f2);
    const k = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.025, 5), spitz); k.position.z = 0.06; k.rotation.x = Math.PI / 2; f2.add(k);
  }
  // Daumen
  const d = new THREE.Group(); d.position.set(0.065, 0, 0.06); d.rotation.y = 0.7; g.add(d);
  stab(0, 0, 0, 0, 0, 0.06, 0.006, stahl, d); kugel(0, 0, 0.06, 0.01, dunkel, d);
  const dk = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.03, 5), spitz); dk.position.z = 0.08; dk.rotation.x = Math.PI / 2; d.add(dk);
  g.scale.setScalar(1.5);
  g.userData = { typ: 'robohand', dreh: null, finger };
  return g;
}
function zinkenSetzen(w, a) {   // 🦴 a = 0: Spieß steckt in der Manschette · a = 1: ganz ausgefahren
  const g = w && w.userData.aus; if (!g) return;
  g.visible = a > 0.02; g.scale.set(1, 1, 0.1 + 0.9 * a);
}
function waffeAnimieren(w, schwungT, turbo, t) {
  if (!w) return;
  const u = w.userData;
  const p = ANI.schlag(schwungT), dtW = clamp(t - (u.zeitAlt ?? t), 0, 0.05); u.zeitAlt = t;
  w.rotation.set(0, 0, 0); w.position.set(0, 0, 0);
  if (u.typ === 'hacke') w.rotation.x = -1.2 + p * 2.2;         // ausholen und zuschlagen
  else if (u.typ === 'hammer') w.rotation.x = -0.25 + p * 0.9;   // 🔨 Hammer-Arm: das Handgelenk knickt beim Draufhauen
  else if (u.typ === 'dolch') { w.position.z = p * 0.3; w.rotation.x = -p * 0.25; }
  // 🗡️ schnell zustechen
  else if (u.typ === 'robohand') { w.position.z = p * 0.4; if (u.finger) for (const f of u.finger) f.rotation.x = 0.35 + p * 0.9; }   // 🦾 Faust vorstoßen
  else if (u.typ === 'saege' && turbo) w.position.y = Math.sin(t * 60) * 0.015;
  if (u.dreh) { u.drehV = (u.drehV ?? 3) + ((schwungT > 0 || turbo ? 54 : 3) - (u.drehV ?? 3)) * (1 - Math.exp(-dtW * 9)); u.dreh.rotation.z += u.drehV * dtW; }   // Motor läuft an und trudelt aus
  if (u.typ === 'saege' && u.dreh) u.dreh.rotation.z = 0, u.dreh.position.x = (turbo || schwungT > 0) ? Math.sin(t * 50) * 0.01 : 0;
}
// 🦍 Hunter: riesiger, dunkler Gorilla mit Pranken – keine Waffe, nur packen und reißen
function baueHunter() {
  const { g, teil, armeBauen } = monsterGrund();
  const fellT = monTex('hunter', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#24202a'; c.fillRect(0, 0, n, n);   // 😁 Grinse-Look: fast schwarz-lila
    for (let i = 0; i < 2600; i++) {
      const x = z() * n, y = z() * n, l = 4 + z() * 9, w = (z() - 0.5) * 0.7;
      c.strokeStyle = ['#3a3442', '#16131a', '#2e2836', '#100e12'][i & 3]; c.globalAlpha = 0.45 + z() * 0.4; c.lineWidth = 1 + z() * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); c.stroke();
    }
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const silberT = monTex('silber', () => { const t = malTextur(128, (c, n, z) => {
    c.fillStyle = '#9a9aa4'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) { const x = z() * n, y = z() * n; c.strokeStyle = z() < 0.5 ? '#c8c8d2' : '#6a6a74'; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (z() - 0.5) * 3, y + 4 + z() * 6); c.stroke(); }
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const fell = randLicht(STD(0xffffff, { map: fellT, roughness: 1 }), 0xbfc8ff, 0.4);
  const silber = randLicht(STD(0xffffff, { map: silberT, roughness: 0.9 }), 0xffffff, 0.3);
  const brust = STD(0x55505c, { roughness: 0.85 }), haut = STD(0x6a6070, { roughness: 0.75 });
  const dunkel = STD(0x111114), kralle = STD(0xe8e0cc, { roughness: 0.35 }), narbe = STD(0x9a4a5a, { roughness: 0.6 });
  const eisen = STD(0x5a5a60, { metalness: 0.85, roughness: 0.4 }), rostE = STD(0x7a4a2a, { metalness: 0.4, roughness: 0.8 });
  const mundM = STD(0x4a1a22, { roughness: 0.6 });
  // massiger Körper mit Silberrücken, Brustmuskeln und Bauch
  const koerper = new THREE.Group(); g.add(koerper);
  const kp = (geo, mat, x, y, z, sx, sy, sz) => teil(geo, mat, x, y, z, sx, sy, sz, koerper);
  kp(new THREE.SphereGeometry(0.5, 22, 18), fell, 0, 0, -0.05, 1.25, 1.05, 1);
  kp(new THREE.SphereGeometry(0.44, 18, 14), silber, 0, 0.12, -0.2, 1.2, 0.85, 0.8);   // Silberrücken
  for (const s of [-1, 1]) kp(new THREE.SphereGeometry(0.2, 14, 10), brust, s * 0.15, 0.14, 0.33, 1.15, 0.85, 0.7);   // Brustmuskeln
  kp(new THREE.SphereGeometry(0.26, 14, 10), brust, 0, -0.17, 0.25, 1.1, 0.95, 0.75);   // Bauch
  for (const s of [-1, 1]) kp(new THREE.SphereGeometry(0.3, 16, 12), fell, s * 0.5, 0.3, 0, 1, 0.9, 1);   // Riesen-Schultern
  // gesträubte Fellspitzen auf Schultern und Rücken
  for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, a = k / 14; const c = kp(new THREE.ConeGeometry(0.05, 0.18, 5), k % 3 ? fell : silber, s * (0.35 + a * 0.3), 0.5 - a * 0.25, -0.1 - (k % 4) * 0.08, 1, 1, 1); c.rotation.set(-0.5, 0, -s * 0.6); }
  // kurze, krumme Beine mit Fußknöcheln
  for (const s of [-1, 1]) { kp(new THREE.SphereGeometry(0.17, 12, 10), fell, s * 0.25, -0.5, 0.1, 1, 0.75, 1.3); kp(new THREE.SphereGeometry(0.1, 10, 8), haut, s * 0.25, -0.6, 0.25, 1.4, 0.5, 1); for (let k = 0; k < 3; k++) kp(new THREE.SphereGeometry(0.035, 8, 6), haut, s * 0.25 + (k - 1) * 0.06, -0.61, 0.33, 1, 0.8, 1); }
  // Narben mit Stichen auf der Brust
  kp(new THREE.BoxGeometry(0.2, 0.02, 0.02), narbe, 0.15, 0.17, 0.47, 1, 1, 1).rotation.z = -0.6;
  for (let k = 0; k < 4; k++) kp(new THREE.BoxGeometry(0.008, 0.05, 0.01), dunkel, 0.09 + k * 0.04, 0.22 - k * 0.032, 0.475, 1, 1, 1).rotation.z = -0.6;
  // 🦷 Kette mit Zähnen und Klauen um den Hals
  const kette = roehre(Array.from({ length: 11 }, (_, k) => { const w = Math.PI * (0.15 + k / 10 * 0.7); return [Math.cos(w) * 0.33, 0.36 - Math.sin(w) * 0.07, Math.sin(w) * 0.27 + 0.1]; }), 0.012, STD(0x6a4a2a), 30); koerper.add(kette);
  for (let k = 0; k < 7; k++) { const w = Math.PI * (0.25 + k / 6 * 0.5); const z = kp(new THREE.ConeGeometry(0.022, 0.09, 5), kralle, Math.cos(w) * 0.33, 0.27 - Math.sin(w) * 0.07, Math.sin(w) * 0.27 + 0.13, 1, 1, 1); z.rotation.set(Math.PI + 0.3, 0, (k - 3) * 0.1); }
  // Kopf
  const kopf = new THREE.Group(); kopf.position.set(0, 0.5, 0.32); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.27, 18, 14), fell, 0, 0.02, 0, 1, 0.95, 1);
  kt(new THREE.SphereGeometry(0.2, 14, 10), fell, 0, 0.2, -0.05, 1, 0.6, 1);              // Scheitel-Kamm
  for (let k = 0; k < 5; k++) kt(new THREE.ConeGeometry(0.035, 0.12, 5), fell, (k - 2) * 0.05, 0.32, -0.08 - Math.abs(k - 2) * 0.02).rotation.x = -0.4;
  // tiefe Augenhöhlen mit glühenden Augen
  const augen = [];
  for (const sx of [-1, 1]) {
    kt(new THREE.SphereGeometry(0.06, 10, 8), dunkel, sx * 0.09, 0.06, 0.215, 1.2, 0.8, 0.6);
    augen.push(kt(new THREE.SphereGeometry(0.04, 10, 8), LEUCHT(0xff2a1a), sx * 0.09, 0.06, 0.245, 1, 0.75, 1));
    kt(new THREE.SphereGeometry(0.012, 6, 4), dunkel, sx * 0.09, 0.06, 0.283, 1, 1.5, 0.5);
  }
  affenGesicht(kt, { r: 0.27, haut, fell, dunkel, innen: haut, schnauze: [0, -0.08, 0.17, 0.15], nase: [0, -0.03, 0.29], braue: [0.12, 0.19], ohrX: 0.95, ohrY: 0.02 });
  // böse zusammengezogene Brauen
  for (const sx of [-1, 1]) kt(new THREE.BoxGeometry(0.12, 0.035, 0.05), STD(0x1a1a1e), sx * 0.08, 0.115, 0.25).rotation.z = sx * -0.35;
  // offenes Maul mit Reißzähnen + Unterkiefer
  kt(new THREE.SphereGeometry(0.09, 12, 8), mundM, 0, -0.15, 0.27, 1.2, 0.5, 0.4);
  const kiefer = new THREE.Group(); kiefer.position.set(0, -0.15, 0.12); kopf.add(kiefer);
  teil(new THREE.SphereGeometry(0.13, 12, 10), haut, 0, -0.05, 0.08, 1.15, 0.5, 0.9, kiefer);
  for (const sx of [-1, 1]) {
    kt(new THREE.ConeGeometry(0.022, 0.09, 5), kralle, sx * 0.06, -0.15, 0.3).rotation.x = Math.PI;
    teil(new THREE.ConeGeometry(0.018, 0.07, 5), kralle, sx * 0.07, 0.0, 0.17, 1, 1, 1, kiefer);
  }
  for (let k = 0; k < 4; k++) kt(new THREE.BoxGeometry(0.018, 0.025, 0.015), kralle, -0.03 + k * 0.02, -0.12, 0.31);
  kt(new THREE.BoxGeometry(0.02, 0.14, 0.02), narbe, -0.13, 0.08, 0.23).rotation.z = 0.4;
  for (let k = 0; k < 3; k++) kt(new THREE.BoxGeometry(0.05, 0.008, 0.01), dunkel, -0.13 + (k - 1) * 0.022, 0.08 + (k - 1) * 0.045, 0.245).rotation.z = 0.4;
  // eingerissenes Ohr
  kt(new THREE.BoxGeometry(0.03, 0.05, 0.06), dunkel, 0.27, 0.07, 0.03);
  // 😁 RIESEN-GRINSEN von Ohr zu Ohr: dunkler Bogen voller Filz-Zähne
  const grinsen = new THREE.Group(); grinsen.position.set(0, -0.06, 0.2); kopf.add(grinsen);
  const bogen = (r, dick, mat, z0) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, dick, 8, 30, Math.PI * 0.86), mat); m.rotation.z = Math.PI + Math.PI * 0.07; m.position.z = z0; m.scale.set(1, 0.55, 0.5); grinsen.add(m); return m; };
  bogen(0.2, 0.05, STD(0x0a0608), 0.0);
  bogen(0.2, 0.06, STD(0x5a1a2a, { roughness: 0.6 }), -0.012);
  for (let k = 0; k <= 18; k++) {
    const w = Math.PI * (1.07 + k / 18 * 0.86), x = Math.cos(w) * 0.2, y = Math.sin(w) * 0.2 * 0.55;
    for (const sg of [-1, 1]) { const zh = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.045, 4), STD(0xf8f4e8, { roughness: 0.4 })); zh.position.set(x, y - sg * 0.018, 0.035); zh.rotation.z = sg > 0 ? Math.PI : 0; grinsen.add(zh); }
  }
  for (const a of augen) { a.material = LEUCHT(0xfff6d0); a.scale.set(1.5, 1.1, 1); }   // große, helle Glotz-Augen
  // Atem-Dampf aus der Nase
  const dampf = [], dMat = new THREE.MeshBasicMaterial({ color: 0xe8eef8, transparent: true, opacity: 0.4, depthWrite: false });
  for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dMat.clone()); kopf.add(d); dampf.push(d); }
  // Pranken mit Fingerknöcheln, Krallen und Eisen-Fesseln mit abgerissener Kette
  const ketten = [];
  const { arme, haende } = armeBauen(fell, 0.12, (h, i) => {
    teil(new THREE.SphereGeometry(0.17, 12, 10), haut, 0, 0, 0, 1.2, 0.8, 1.2, h);
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.075;
      teil(new THREE.SphereGeometry(0.045, 8, 6), STD(0x4a4450, { roughness: 0.9 }), x, 0.05, 0.13, 1, 0.8, 1, h);   // Knöchel
      const f = teil(new THREE.CapsuleGeometry(0.035, 0.07, 4, 8), haut, x, -0.02, 0.19, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.4;
      const kr = teil(new THREE.ConeGeometry(0.03, 0.16, 5), kralle, x, -0.07, 0.26, 1, 1, 1, h); kr.rotation.x = Math.PI / 2 + 0.6;
    }
    const d = teil(new THREE.CapsuleGeometry(0.04, 0.06, 4, 8), haut, 0.16, 0, 0.06, 1, 1, 1, h); d.rotation.z = 1;
    const fessel = teil(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16, 1, true), eisen, 0, 0, -0.14, 1, 1, 1, h); fessel.rotation.x = Math.PI / 2; fessel.material.side = THREE.DoubleSide;
    for (const zz of [-0.1, -0.18]) teil(new THREE.TorusGeometry(0.16, 0.012, 6, 18), rostE, 0, 0, zz, 1, 1, 1, h);
    const kg = new THREE.Group(); kg.position.set(0, -0.16, -0.14); h.add(kg);
    for (let k = 0; k < 4; k++) { const r = teil(new THREE.TorusGeometry(0.035, 0.01, 6, 10), k % 2 ? eisen : rostE, 0, -0.03 - k * 0.055, 0, 1.4, 1, 1, kg); r.rotation.y = k % 2 ? Math.PI / 2 : 0; r.rotation.z = Math.PI / 2; }
    ketten.push(kg);
  });
  g.scale.setScalar(1.4);
  g.userData = { fell, arme, haende, maxArm: 1.9, monster: true, schulter: [new THREE.Vector3(-0.55, 0.35, 0.1), new THREE.Vector3(0.55, 0.35, 0.1)],
    wackel(t, rede = 0) {
      kopf.rotation.y = Math.sin(t * 0.8) * 0.25; kopf.rotation.x = Math.sin(t * 1.6) * 0.06;
      const atem = Math.sin(t * 2.2); koerper.scale.set(1 + atem * 0.025, 1 + atem * 0.035, 1 + atem * 0.03);
      kiefer.rotation.x = 0.15 + Math.max(0, Math.sin(t * 1.1)) * 0.25 * (1 - rede) + rede * 0.7;   // 🗣️
      augen.forEach(a => { a.material.emissiveIntensity = 2 + Math.sin(t * 6) * 0.6; });
      dampf.forEach((d, k) => { const p = (t * 0.9 + k / 4) % 1; d.position.set((k % 2 ? 1 : -1) * (0.035 + p * 0.06), -0.03 - p * 0.1, 0.32 + p * 0.3); d.scale.setScalar(0.5 + p * 1.6); d.material.opacity = 0.45 * (1 - p) * (atem > 0 ? 1 : 0.3); });
      ketten.forEach((k, i) => { k.rotation.x = Math.sin(t * 2 + i) * 0.4; k.rotation.z = Math.cos(t * 1.7 + i) * 0.3; });
    } };
  return g;
}
// 🦾 Cyborg: links Affe mit grauem Fell, rechts mit Stahl überzogen
function baueCyborg() {
  const { g, teil, armeBauen } = monsterGrund();
  const stahlT = monTex('cyborg', () => { const t = malTextur(256, (c, n, z) => {
    const gr = c.createLinearGradient(0, 0, n, n); gr.addColorStop(0, '#b4bac2'); gr.addColorStop(1, '#878d96'); c.fillStyle = gr; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 200; i++) { c.strokeStyle = z() < 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(40,40,50,0.2)'; c.beginPath(); const x = z() * n, y = z() * n; c.moveTo(x, y); c.lineTo(x + 20 + z() * 40, y); c.stroke(); }
    c.strokeStyle = '#4a4e56'; c.lineWidth = 3;
    for (let y = 0; y <= n; y += 85) { c.beginPath(); c.moveTo(0, y); c.lineTo(n, y); c.stroke(); }
    for (let x = 0; x <= n; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, n); c.stroke(); }
    for (let y = 10; y < n; y += 85) for (let x = 10; x < n; x += 30) { c.fillStyle = '#5a5e66'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); c.fillStyle = '#e8ecf0'; c.beginPath(); c.arc(x - 1, y - 1, 1.1, 0, 7); c.fill(); }
    for (let i = 0; i < 6; i++) { const x = z() * n, y = z() * n, r = c.createRadialGradient(x, y, 0, x, y, 18); r.addColorStop(0, 'rgba(130,70,30,0.55)'); r.addColorStop(1, 'rgba(130,70,30,0)'); c.fillStyle = r; c.fillRect(x - 18, y - 18, 36, 36); }
  }); t.repeat.set(2, 1); return t; });
  const fell = randLicht(STD(0x8e8e94, { map: FELL_TEX, roughness: 1 }), 0xe0e8ff, 0.35);
  const stahl = randLicht(STD(0xffffff, { map: stahlT, metalness: 0.85, roughness: 0.32 }), 0xffd8c0, 0.3);
  const haut = STD(0x9a8a84, { roughness: 0.8 }), dunkel = STD(0x1a1a1e, { roughness: 0.7 }), chrom = STD(0xdfe4ea, { metalness: 1, roughness: 0.12 });
  const loch = new THREE.MeshBasicMaterial({ color: 0x050405 }), naht = STD(0x3a3c42, { metalness: 0.7, roughness: 0.5 });
  const HALB = [Math.PI / 2, Math.PI];   // Halbkugel nur auf der rechten Seite (+x)
  // Körper: Fell, rechts Stahlpanzer drüber
  const koerper = new THREE.Group(); g.add(koerper);
  const DUENN = [0.5, 1.05, 0.6];   // Körper schmal + flach
  const kp = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, koerper);
  kp(new THREE.SphereGeometry(0.4, 22, 18), fell, 0, 0, 0, 1, 1.1, 0.85);
  kp(new THREE.SphereGeometry(0.2, 14, 10, Math.PI * 1.5, Math.PI), haut, -0.005, -0.06, 0.2, 1, 1.3, 0.75);   // heller Bauch (nur links)
  kp(new THREE.SphereGeometry(0.41, 22, 18, ...HALB), stahl, 0.005, 0, 0, 1, 1.1, 0.86);
  for (let k = 0; k < 9; k++) { const w = -1.2 + k * 0.3; kp(new THREE.SphereGeometry(0.016, 6, 4), chrom, 0.012, Math.sin(w) * 0.44, Math.cos(w) * 0.35); }   // Nieten-Naht vorne
  // Brust-Kern (glüht rot) + Lüftungsschlitze
  const kern = kp(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), LEUCHT(0xff2a2a), 0.17, 0.12, 0.33); kern.rotation.x = Math.PI / 2 - 0.35; kern.rotation.z = -0.4;
  kp(new THREE.TorusGeometry(0.065, 0.014, 6, 16), chrom, 0.17, 0.12, 0.335).rotation.set(-0.35, 0.4, 0);
  for (let k = 0; k < 4; k++) kp(new THREE.BoxGeometry(0.12, 0.012, 0.02), dunkel, 0.2, -0.08 - k * 0.04, 0.31, 1, 1, 1).rotation.y = 0.5;
  // Schultern: links Fell, rechts Stahl-Schulterplatte
  kp(new THREE.SphereGeometry(0.17, 14, 10), fell, -0.36, 0.28, 0);
  kp(new THREE.SphereGeometry(0.19, 14, 10, ...HALB), stahl, 0.36, 0.28, 0, 1.1, 0.9, 1);
  for (let k = 0; k < 3; k++) kp(new THREE.TorusGeometry(0.12 - k * 0.025, 0.012, 6, 14), naht, 0.4 + k * 0.03, 0.3, 0).rotation.y = Math.PI / 2;
  // Beine: links Fell mit Fuß, rechts Stahlbein
  kp(new THREE.SphereGeometry(0.15, 12, 10), fell, -0.2, -0.45, 0.05, 1, 0.9, 1.1);
  kp(new THREE.SphereGeometry(0.09, 10, 8), haut, -0.2, -0.56, 0.17, 1.3, 0.5, 1.3);
  kp(new THREE.CylinderGeometry(0.08, 0.06, 0.24, 10), stahl, 0.2, -0.47, 0.05);
  kp(new THREE.SphereGeometry(0.06, 10, 8), chrom, 0.2, -0.36, 0.05);
  kp(new THREE.BoxGeometry(0.16, 0.06, 0.24), naht, 0.2, -0.6, 0.1);
  // Schwanz: Fell, Spitze aus Stahl
  ringelSchwanz((geo, mat, x, y, z) => kp(geo, mat, x, y, z), fell, 0, -0.2, -0.3, 0.04, 1);
  kp(new THREE.SphereGeometry(0.05, 8, 6), stahl, 0, 0.2, -0.45);
  koerper.scale.set(...DUENN);   // 🦴 sehr dünn!
  // Kopf
  const kopf = new THREE.Group(); kopf.position.set(0, 0.64, 0.03); kopf.scale.set(0.78, 1, 0.85); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.27, 20, 16), fell, 0, 0, 0);
  kt(new THREE.SphereGeometry(0.276, 20, 16, ...HALB), stahl, 0.004, 0, 0);
  for (let k = 0; k < 7; k++) { const w = -0.4 + k * 0.35; kt(new THREE.SphereGeometry(0.013, 6, 4), chrom, 0.01, Math.cos(w) * 0.278, Math.sin(w) * 0.278); }   // Naht über den Kopf
  // Schnauze: links Haut, rechts Stahlkiefer mit Gitter
  kt(new THREE.SphereGeometry(0.14, 14, 10), haut, 0, -0.1, 0.17, 1.3, 0.8, 0.85);
  kt(new THREE.SphereGeometry(0.143, 14, 10, ...HALB), stahl, 0.003, -0.1, 0.17, 1.3, 0.8, 0.86);
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.018, 8, 6), dunkel, sx * 0.035, -0.06, 0.29, 1.2, 0.7, 0.6);
  const cyMund = kt(new THREE.BoxGeometry(0.2, 0.035, 0.03), dunkel, 0, -0.15, 0.275);   // Mund
  for (let k = 0; k < 3; k++) kt(new THREE.BoxGeometry(0.018, 0.022, 0.012), STD(0xf0ead8), -0.075 + k * 0.025, -0.14, 0.29);   // Zähne links
  for (let k = 0; k < 4; k++) kt(new THREE.BoxGeometry(0.008, 0.045, 0.012), chrom, 0.015 + k * 0.025, -0.15, 0.292);   // Gitter rechts
  // 🕳️ Links: leere Augenhöhle
  kt(new THREE.SphereGeometry(0.075, 14, 10), dunkel, -0.1, 0.05, 0.2, 1, 0.9, 0.6);
  kt(new THREE.SphereGeometry(0.06, 14, 10), loch, -0.1, 0.05, 0.225, 1, 0.9, 0.5);
  kt(new THREE.TorusGeometry(0.068, 0.016, 6, 16), fell, -0.1, 0.05, 0.225);
  for (let k = 0; k < 3; k++) kt(new THREE.BoxGeometry(0.05, 0.007, 0.01), dunkel, -0.17 + k * 0.01, -0.03 - k * 0.02, 0.23).rotation.z = 0.6;   // Kratzer
  // 🔴 Rechts: rotes Roboterauge
  const ar = kt(new THREE.CylinderGeometry(0.075, 0.08, 0.06, 18), dunkel, 0.1, 0.05, 0.235); ar.rotation.x = Math.PI / 2;
  kt(new THREE.TorusGeometry(0.072, 0.014, 6, 20), chrom, 0.1, 0.05, 0.266);
  const augeM = LEUCHT(0xff1a1a);
  const auge = kt(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 18), augeM, 0.1, 0.05, 0.262); auge.rotation.x = Math.PI / 2;
  const pupille = kt(new THREE.TorusGeometry(0.022, 0.007, 6, 14), dunkel, 0.1, 0.05, 0.275);
  kt(new THREE.SphereGeometry(0.012, 6, 4), STD(0xffc0c0, { emissive: 0xffffff, emissiveIntensity: 0.7 }), 0.085, 0.065, 0.276);
  const strahlM = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.25, depthWrite: false });
  const scan = kt(new THREE.ConeGeometry(0.05, 0.5, 12, 1, true), strahlM, 0.1, 0.05, 0.52); scan.rotation.x = -Math.PI / 2;
  // Brauen: links Fell, rechts Stahlplatte
  kt(new THREE.SphereGeometry(0.06, 10, 8), fell, -0.1, 0.14, 0.2, 1.6, 0.45, 0.7);
  kt(new THREE.BoxGeometry(0.13, 0.03, 0.05), stahl, 0.1, 0.14, 0.22).rotation.z = -0.25;
  // Ohren: links Affenohr, rechts Metall-Scheibe mit Antenne
  kt(new THREE.SphereGeometry(0.09, 10, 8), fell, -0.27, 0.03, 0, 0.42, 1, 1);
  kt(new THREE.SphereGeometry(0.055, 10, 8), haut, -0.285, 0.03, 0.01, 0.3, 0.85, 0.85);
  const ohr = kt(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), naht, 0.28, 0.03, 0); ohr.rotation.z = Math.PI / 2;
  const ohr2 = kt(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), chrom, 0.29, 0.03, 0); ohr2.rotation.z = Math.PI / 2;
  kt(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), dunkel, 0.3, 0.16, -0.02).rotation.z = -0.2;
  const birne = kt(new THREE.SphereGeometry(0.022, 8, 6), LEUCHT(0xff3030), 0.325, 0.27, -0.02);
  // Haar-Büschel nur links
  for (let k = 0; k < 4; k++) kt(new THREE.ConeGeometry(0.03, 0.1, 5), fell, -0.05 - k * 0.04, 0.27 - k * 0.015, -0.02).rotation.z = 0.3 + k * 0.15;
  // Kabel vom Kopf in den Körper (rechts)
  for (const [x, c] of [[0.07, 0xd02a2a], [0.1, 0x2a5ad0]]) g.add(roehre([[x, 0.5, -0.1], [x + 0.03, 0.38, -0.16], [x + 0.02, 0.25, -0.2]], 0.012, STD(c), 12));
  // Arme: links Fellarm mit Affenhand, rechts dünner Eisenstab-Arm
  const { arme, haende } = armeBauen(fell, 0.045, (h, i) => {
    if (i === 1) {   // Hand kommt als Waffe (baueRobohand) – hier nur der Gelenk-Sockel
      h.userData.bohrHand = true;
      teil(new THREE.SphereGeometry(0.04, 10, 8), naht, 0, 0, -0.02, 1, 1, 1, h);
      return;
    }
    teil(new THREE.SphereGeometry(0.11, 12, 10), haut, 0, 0, 0, 1.1, 0.8, 1.2, h);
    for (let k = 0; k < 4; k++) { const f = teil(new THREE.CapsuleGeometry(0.025, 0.07, 4, 8), haut, (k - 1.5) * 0.045, -0.01, 0.12, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.3; }
    const d = teil(new THREE.CapsuleGeometry(0.028, 0.05, 4, 8), haut, -0.1, 0, 0.04, 1, 1, 1, h); d.rotation.z = -1;
  });
  const stabGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 6); stabGeo.translate(0, 0.5, 0);
  arme[1].geometry = stabGeo; arme[1].material = naht;   // dünner Kern…
  for (const x of [-0.03, 0.03]) { const r = new THREE.Mesh(stabGeo, STD(0xa8aeb6, { metalness: 0.9, roughness: 0.3 })); r.position.x = x; r.castShadow = true; arme[1].add(r); }   // …und zwei Eisenstäbe
  const helix = Array.from({ length: 13 }, (_, k) => [Math.cos(k * 1.3) * 0.035, k / 12, Math.sin(k * 1.3) * 0.035]);
  arme[1].add(roehre(helix, 0.007, STD(0xd02a2a), 40));   // rotes Kabel windet sich um den Arm
  for (const y of [0.2, 0.5, 0.8]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 5, 12), chrom); ring.position.y = y; ring.rotation.x = Math.PI / 2; arme[1].add(ring); }
  g.scale.setScalar(1.25);
  g.userData = { fell, arme, haende, maxArm: 1.5, monster: true, schulter: [new THREE.Vector3(-0.23, 0.3, 0.03), new THREE.Vector3(0.24, 0.3, 0.03)],
    wackel(t, rede = 0) {
      kopf.rotation.y = Math.sin(t * 0.7) * 0.35 + (Math.sin(t * 9) > 0.97 ? 0.08 : 0);   // ruckelt manchmal wie ein Roboter
      cyMund.scale.y = 1 + rede * 2.6; cyMund.position.y = -0.15 - rede * 0.035;   // 🗣️
      augeM.emissiveIntensity = 2 + Math.sin(t * 4) * 0.8 + (Math.random() < 0.03 ? -1.5 : 0);
      pupille.scale.setScalar(0.8 + Math.sin(t * 1.1) * 0.3);
      scan.material.opacity = 0.12 + Math.max(0, Math.sin(t * 2.5)) * 0.2;
      birne.visible = Math.sin(t * 6) > -0.3;
      kern.material.emissiveIntensity = 1.6 + Math.sin(t * 3) * 0.9;
      const atem = Math.sin(t * 2); koerper.scale.set(DUENN[0] * (1 + atem * 0.015), DUENN[1] * (1 + atem * 0.02), DUENN[2] * (1 + atem * 0.015));
    } };
  return g;
}
// 🔨 Hammertimer: knallroter Affe mit hohlen, leeren Augenhöhlen. In der rechten Hand steckt ein Hammer.
function baueHammertimer() {
  const { g, teil, armeBauen } = monsterGrund();
  const fellT = monTex('hammertimer', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#c21a1a'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      const x = z() * n, y = z() * n, l = 3 + z() * 8, w = (z() - 0.5) * 0.9;
      c.strokeStyle = ['#e2382a', '#9a1212', '#ff5a40', '#7e0c0c'][i & 3]; c.globalAlpha = 0.4 + z() * 0.4; c.lineWidth = 1 + z();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); c.stroke();
    }
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const fell = randLicht(STD(0xffffff, { map: fellT, roughness: 0.95 }), 0xffb8a0, 0.45);
  const haut = STD(0x6e1612, { roughness: 0.8 }), dunkel = STD(0x140607, { roughness: 0.9 }), zahn = STD(0xf2ead2, { roughness: 0.5 });
  const loch = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const gold = STD(0xd8b040, { metalness: 0.4, roughness: 0.35 }), eisen = STD(0x3a3d44, { metalness: 0.4, roughness: 0.4 });
  // Körper: breite Brust, kräftig
  const koerper = new THREE.Group(); koerper.rotation.x = 0.08; g.add(koerper);
  const kp = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, koerper);
  kp(new THREE.SphereGeometry(0.4, 20, 16), fell, 0, 0, 0, 0.9, 1.08, 0.76);
  kp(new THREE.SphereGeometry(0.22, 14, 10), haut, 0, -0.06, 0.19, 1.0, 1.2, 0.65);   // Bauch
  for (const s of [-1, 1]) kp(new THREE.SphereGeometry(0.15, 12, 10), fell, s * 0.25, 0.26, 0.02, 1, 0.8, 0.9);   // Schultern
  for (const s of [-1, 1]) {   // kurze, kräftige Beine
    kp(new THREE.CapsuleGeometry(0.09, 0.16, 4, 10), fell, s * 0.17, -0.44, 0.03);
    kp(new THREE.SphereGeometry(0.1, 10, 8), haut, s * 0.17, -0.6, 0.1, 1.15, 0.5, 1.5);
  }
  ringelSchwanz((geo, mat, x, y, z) => kp(geo, mat, x, y, z), fell, 0, -0.2, -0.27, 0.045, 1.1);
  // Kopf
  const kopf = new THREE.Group(); kopf.position.set(0, 0.58, 0.06); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.28, 20, 16), fell, 0, 0, 0);
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.115, 14, 10), haut, sx * 0.095, 0.05, 0.175, 1.05, 1.1, 0.75);   // Gesichts-Herz
  affenGesicht(kt, { r: 0.28, haut, fell, dunkel, innen: haut, braue: [0.15, 0.17], schnauze: [0, -0.1, 0.2, 0.125], nase: [0, -0.045, 0.3], ohrX: 0.98, ohrY: 0.05 });
  for (let k = 0; k < 5; k++) { const s = kt(new THREE.ConeGeometry(0.03, 0.13 - Math.abs(k - 2) * 0.02, 5), fell, (k - 2) * 0.045, 0.3 - Math.abs(k - 2) * 0.012, -0.02); s.rotation.z = -(k - 2) * 0.22; }   // Stachel-Frisur
  // 🕳️ hohle Augenhöhlen: groß, tief und ganz leer
  for (const sx of [-1, 1]) {
    kt(new THREE.SphereGeometry(0.082, 16, 12), dunkel, sx * 0.1, 0.055, 0.2, 1, 1.12, 0.6);
    kt(new THREE.SphereGeometry(0.07, 16, 12), loch, sx * 0.1, 0.055, 0.226, 1, 1.12, 0.5);
    const rand = kt(new THREE.TorusGeometry(0.078, 0.014, 6, 18), haut, sx * 0.1, 0.055, 0.226, 1, 1.12, 1); rand.rotation.y = sx * 0.25;
    const br = kt(new THREE.BoxGeometry(0.15, 0.035, 0.05), fell, sx * 0.1, 0.15, 0.225); br.rotation.z = -sx * 0.38; br.rotation.y = sx * 0.25;   // böse Braue
  }
  // grimmiger Mund mit Zähnen
  const htMund = kt(new THREE.BoxGeometry(0.17, 0.045, 0.02), dunkel, 0, -0.14, 0.292);
  for (let k = 0; k < 6; k++) kt(new THREE.BoxGeometry(0.022, 0.028 + (k % 2) * 0.008, 0.012), zahn, -0.065 + k * 0.026, -0.135, 0.3);
  // links eine dunkelrote Hand – rechts ist der Arm selbst der Hammer (der Hammerkopf kommt als Waffe)
  const { arme, haende } = armeBauen(fell, 0.085, (h, i) => {
    if (i === 1) { h.userData.bohrHand = true; return; }
    teil(new THREE.SphereGeometry(0.11, 12, 10), haut, 0, 0, 0, 1.1, 0.78, 1.2, h);
    for (let k = 0; k < 3; k++) { const f = teil(new THREE.CapsuleGeometry(0.03, 0.06, 4, 8), haut, (k - 1) * 0.055, -0.01, 0.12, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.35; }
  });
  g.scale.setScalar(1.3);
  g.userData = { fell, arme, haende, maxArm: 1.65, monster: true, schulter: [new THREE.Vector3(-0.3, 0.27, 0.03), new THREE.Vector3(0.3, 0.27, 0.03)],
    wackel(t, rede = 0) {
      kopf.rotation.y = Math.sin(t * 0.7) * 0.22; kopf.rotation.z = Math.sin(t * 0.5) * 0.06;
      htMund.scale.y = 1 + rede * 2.4; htMund.position.y = -0.14 - rede * 0.045;   // 🗣️
      const atem = Math.sin(t * 1.6); koerper.scale.set(1 + atem * 0.025, 1 + atem * 0.03, 1);
    } };
  return g;
}
// 🦴 Knochenspießer: dunkel-türkiser, dünner Affe mit Knochen-Stacheln auf Rücken, Schultern und Kopf,
// leuchtend gelbe Augen, breites Zahngrinsen. In beiden Händen Knochen-Krallen – rechts die Ausfahr-Spieße.
function baueKnochen() {
  const { g, teil, armeBauen } = monsterGrund();
  const fellT = monTex('knochen', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#24606e'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 2400; i++) {
      const x = z() * n, y = z() * n, l = 3 + z() * 8, w = (z() - 0.5) * 0.9;
      c.strokeStyle = ['#2f7484', '#1a4a56', '#3a8a9a', '#143a44'][i & 3]; c.globalAlpha = 0.4 + z() * 0.4; c.lineWidth = 1 + z();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); c.stroke();
    }
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const fell = randLicht(STD(0xffffff, { map: fellT, roughness: 0.95 }), 0x9af0ff, 0.45);
  const haut = STD(0x1a3a42, { roughness: 0.8 }), dunkel = STD(0x081418, { roughness: 0.9 });
  const knochen = STD(0xeee4c8, { roughness: 0.6 }), zahn = STD(0xf6f0dc, { roughness: 0.4 });
  const auge = STD(0xffe23a, { emissive: 0xffc800, emissiveIntensity: 1.6 });
  const koerper = new THREE.Group(); koerper.rotation.x = 0.12; g.add(koerper);
  const kp = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, koerper);
  kp(new THREE.SphereGeometry(0.36, 20, 16), fell, 0, 0, 0, 0.78, 1.15, 0.7);
  kp(new THREE.SphereGeometry(0.19, 14, 10), haut, 0, -0.04, 0.17, 1.0, 1.25, 0.6);   // Bauch
  for (let k = 0; k < 4; k++) kp(new THREE.TorusGeometry(0.12, 0.012, 4, 12, Math.PI), haut, 0, 0.12 - k * 0.07, 0.2, 1, 0.7, 1).rotation.z = Math.PI;   // Rippen-Streifen
  for (const s of [-1, 1]) kp(new THREE.SphereGeometry(0.13, 12, 10), fell, s * 0.22, 0.28, 0.0, 1, 0.8, 0.9);   // Schultern
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const st = kp(new THREE.ConeGeometry(0.035, 0.22 - k * 0.06, 6), knochen, s * (0.24 + k * 0.05), 0.38 - k * 0.04, -0.04); st.rotation.z = -s * (0.5 + k * 0.4); }   // Schulter-Knochen
  for (let k = 0; k < 6; k++) { const st = kp(new THREE.ConeGeometry(0.035, 0.2 - Math.abs(k - 2.5) * 0.02, 6), knochen, 0, 0.32 - k * 0.11, -0.25 + Math.abs(k - 2.5) * 0.005); st.rotation.x = -1.2; }   // Rücken-Stacheln
  for (const s of [-1, 1]) {   // dünne Beine mit Knochen-Knien
    kp(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), fell, s * 0.15, -0.46, 0.03);
    kp(new THREE.SphereGeometry(0.045, 8, 6), knochen, s * 0.15, -0.44, 0.1);
    kp(new THREE.SphereGeometry(0.09, 10, 8), haut, s * 0.15, -0.64, 0.1, 1.1, 0.5, 1.5);
  }
  ringelSchwanz((geo, mat, x, y, z) => kp(geo, mat, x, y, z), fell, 0, -0.2, -0.25, 0.04, 1.1);
  const kopf = new THREE.Group(); kopf.position.set(0, 0.6, 0.08); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.26, 20, 16), fell, 0, 0, 0, 1, 1.05, 1);
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.105, 14, 10), haut, sx * 0.09, 0.04, 0.165, 1.05, 1.1, 0.75);
  affenGesicht(kt, { r: 0.26, haut, fell, dunkel, innen: haut, braue: [0.14, 0.16], schnauze: [0, -0.1, 0.19, 0.115], nase: [0, -0.045, 0.28], ohrX: 0.98, ohrY: 0.05 });
  for (const sx of [-1, 1]) {   // leuchtende Schlitz-Augen
    kt(new THREE.SphereGeometry(0.06, 14, 10), dunkel, sx * 0.09, 0.05, 0.2, 1.2, 0.8, 0.6);
    kt(new THREE.SphereGeometry(0.04, 12, 8), auge, sx * 0.09, 0.05, 0.225, 1.4, 0.55, 0.6);
    const br = kt(new THREE.BoxGeometry(0.13, 0.03, 0.04), dunkel, sx * 0.09, 0.13, 0.215); br.rotation.z = -sx * 0.45;
  }
  // 🦴 Knochen-Krone: 5 gebogene Hörner
  for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.42; const h = kt(new THREE.ConeGeometry(0.035, 0.26 - Math.abs(k - 2) * 0.04, 6), knochen, Math.sin(a) * 0.2, 0.22 + Math.cos(a) * 0.04, -0.05 - Math.abs(k - 2) * 0.02); h.rotation.set(-0.4, 0, -a * 0.9); }
  // breites Grinsen mit spitzen Zähnen
  const mund = kt(new THREE.BoxGeometry(0.2, 0.05, 0.02), dunkel, 0, -0.13, 0.272);
  for (let k = 0; k < 7; k++) { const zh = kt(new THREE.ConeGeometry(0.012, 0.035, 4), zahn, -0.075 + k * 0.025, k % 2 ? -0.12 : -0.14, 0.282); zh.rotation.z = k % 2 ? Math.PI : 0; }
  const { arme, haende } = armeBauen(fell, 0.07, (h, i) => {
    teil(new THREE.SphereGeometry(0.1, 12, 10), haut, 0, 0, 0, 1.0, 0.75, 1.15, h);
    for (let k = 0; k < 3; k++) { const f = teil(new THREE.ConeGeometry(0.022, 0.16, 5), knochen, (k - 1) * 0.05, -0.01, 0.16, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.25; }   // Knochen-Krallen
  });
  g.scale.setScalar(1.3);
  g.userData = { fell, arme, haende, maxArm: 1.45, monster: true, schulter: [new THREE.Vector3(-0.27, 0.28, 0.02), new THREE.Vector3(0.27, 0.28, 0.02)],
    wackel(t, rede = 0) {
      kopf.rotation.y = Math.sin(t * 0.9) * 0.25; kopf.rotation.z = Math.sin(t * 0.6) * 0.08;
      mund.scale.y = 1 + rede * 2.4; mund.position.y = -0.13 - rede * 0.04;   // 🗣️
      const atem = Math.sin(t * 1.8); koerper.scale.set(1 + atem * 0.02, 1 + atem * 0.03, 1);
    } };
  return g;
}
// 🤍 Der Verschollene: ein alter, weißer Kuschel-Affe. Ausgehöhlte Augen mit winzigem rotem Punkt,
// der Mund wurde weggerissen – da quillt nur noch Watte raus. In der rechten Hand steckt ein kleiner Dolch.
function baueVerschollener() {
  const { g, teil, armeBauen } = monsterGrund();
  const fellT = monTex('verschollen', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#e8e4dc'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 2400; i++) {
      const x = z() * n, y = z() * n, l = 3 + z() * 7, w = (z() - 0.5) * 0.9;
      c.strokeStyle = ['#f6f4ee', '#d4cec2', '#ffffff', '#c8c0b2'][i & 3]; c.globalAlpha = 0.4 + z() * 0.4; c.lineWidth = 1 + z();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); c.stroke();
    }
    // Schmutz-Flecken (er war lange verschollen …)
    for (let i = 0; i < 14; i++) { const x = z() * n, y = z() * n, r = c.createRadialGradient(x, y, 0, x, y, 10 + z() * 22); r.addColorStop(0, 'rgba(110,95,70,0.45)'); r.addColorStop(1, 'rgba(110,95,70,0)'); c.globalAlpha = 1; c.fillStyle = r; c.fillRect(x - 40, y - 40, 80, 80); }
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const fell = randLicht(STD(0xffffff, { map: fellT, roughness: 1 }), 0xd8e4ff, 0.4);
  const haut = STD(0xd8ccc0, { roughness: 0.85 }), dunkel = STD(0x161214, { roughness: 0.9 });
  const loch = new THREE.MeshBasicMaterial({ color: 0x020102 }), faden = STD(0x2a2226, { roughness: 1 });
  const watte = STD(0xfbfaf6, { roughness: 1 }), wattAlt = STD(0xe6e0d2, { roughness: 1 });
  const rotM = new THREE.MeshBasicMaterial({ color: 0xff1a10 });
  // Körper: schlaff, etwas krumm, mit Flicken und Naht
  const koerper = new THREE.Group(); koerper.rotation.x = 0.12; g.add(koerper);
  const kp = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, koerper);
  kp(new THREE.SphereGeometry(0.38, 20, 16), fell, 0, 0, 0, 0.8, 1.1, 0.72);
  kp(new THREE.SphereGeometry(0.2, 14, 10), haut, 0, -0.08, 0.17, 0.95, 1.2, 0.7);   // Bauch
  const flick = kp(new THREE.BoxGeometry(0.13, 0.13, 0.02), STD(0x8a9aa8, { roughness: 1 }), -0.12, 0.1, 0.25); flick.rotation.set(-0.3, -0.35, 0.3);
  for (let k = 0; k < 4; k++) kp(new THREE.BoxGeometry(0.008, 0.04, 0.008), faden, -0.185 + k * 0.04, 0.165 - k * 0.025, 0.27, 1, 1, 1).rotation.z = 0.3;
  // Naht am Bauch, aus der Watte rausguckt
  for (let k = 0; k < 6; k++) kp(new THREE.BoxGeometry(0.05, 0.008, 0.008), faden, 0.06, 0.08 - k * 0.045, 0.235 - Math.abs(k - 2.5) * 0.01);
  for (let k = 0; k < 3; k++) kp(new THREE.SphereGeometry(0.035 + k * 0.008, 8, 6), k % 2 ? wattAlt : watte, 0.07 + (k - 1) * 0.015, -0.05 + k * 0.03, 0.24);
  // dünne, lange Beine (schleifen fast am Boden)
  for (const s of [-1, 1]) {
    kp(new THREE.CapsuleGeometry(0.07, 0.25, 4, 10), fell, s * 0.15, -0.45, 0.03);
    kp(new THREE.SphereGeometry(0.09, 10, 8), haut, s * 0.15, -0.64, 0.1, 1.1, 0.5, 1.4);
  }
  ringelSchwanz((geo, mat, x, y, z) => kp(geo, mat, x, y, z), fell, 0, -0.2, -0.25, 0.035, 1.1);
  // Kopf – hängt schief
  const kopf = new THREE.Group(); kopf.position.set(0, 0.56, 0.05); kopf.rotation.z = 0.22; g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.27, 20, 16), fell, 0, 0, 0);
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.11, 14, 10), haut, sx * 0.09, 0.05, 0.17, 1.05, 1.1, 0.75);   // Gesichts-Herz
  affenGesicht(kt, { r: 0.27, haut, fell, dunkel, innen: haut, braue: null, ohrX: 0.98, ohrY: 0.06 });
  // ein Ohr hängt an einem Faden runter
  const ohr = kt(new THREE.SphereGeometry(0.08, 10, 8), fell, 0.3, -0.1, -0.02, 0.4, 1, 1); ohr.rotation.z = 0.6;
  kt(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), faden, 0.29, -0.02, -0.02);
  // 🕳️ ausgehöhlte Augen mit winzigem roten Punkt ganz tief drin
  const punkte = [];
  for (const sx of [-1, 1]) {
    kt(new THREE.SphereGeometry(0.07, 14, 10), dunkel, sx * 0.09, 0.06, 0.21, 1, 1.05, 0.55);
    kt(new THREE.SphereGeometry(0.058, 14, 10), loch, sx * 0.09, 0.06, 0.232, 1, 1.05, 0.45);
    kt(new THREE.TorusGeometry(0.066, 0.012, 6, 16), STD(0xb8ae9e, { roughness: 1 }), sx * 0.09, 0.06, 0.232, 1, 1.05, 1);   // ausgefranster Rand
    for (let k = 0; k < 5; k++) { const w = k / 5 * Math.PI * 2 + sx; kt(new THREE.BoxGeometry(0.004, 0.022, 0.004), faden, sx * 0.09 + Math.cos(w) * 0.07, 0.06 + Math.sin(w) * 0.072, 0.235).rotation.z = w; }   // lose Fäden
    punkte.push(kt(new THREE.SphereGeometry(0.011, 8, 6), rotM, sx * 0.09, 0.055, 0.262));   // 🔴 ganz kleiner roter Punkt
  }
  // 🤍 Mund weggerissen: zerfetztes Loch, aus dem Watte quillt
  const vsLoch = kt(new THREE.SphereGeometry(0.1, 14, 10), loch, 0, -0.12, 0.21, 1.15, 0.8, 0.5);
  for (let k = 0; k < 9; k++) {   // zerrissene Ränder
    const w = k / 9 * Math.PI * 2, r = 0.105 + (k % 3) * 0.01;
    const f = kt(new THREE.BoxGeometry(0.035, 0.02 + (k % 2) * 0.015, 0.008), haut, Math.cos(w) * r * 1.12, -0.12 + Math.sin(w) * r * 0.78, 0.232); f.rotation.z = w + (k % 2 ? 0.5 : -0.4);   // zerfetzte Stoffränder
  }
  const watteBausch = [];
  for (let k = 0; k < 9; k++) {
    const x = (Math.random() - 0.5) * 0.15, y = -0.12 + (Math.random() - 0.5) * 0.1;
    watteBausch.push(kt(new THREE.SphereGeometry(0.03 + Math.random() * 0.02, 8, 6), k % 3 ? watte : wattAlt, x, y, 0.23 + Math.random() * 0.04));
  }
  for (let k = 0; k < 3; k++) kt(new THREE.SphereGeometry(0.028 - k * 0.005, 8, 6), k % 2 ? wattAlt : watte, 0.02 + k * 0.012, -0.2 - k * 0.035, 0.235 - k * 0.012);   // Watte hängt raus
  kt(new THREE.SphereGeometry(0.12, 12, 8), haut, 0, -0.05, 0.2, 1.1, 0.45, 0.6).position.y = -0.0;   // Rest Oberlippe/Nase
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.016, 8, 6), dunkel, sx * 0.03, -0.02, 0.275, 1.2, 0.7, 0.6);
  // Hände: weiße Kuschelhände – rechts steckt der Dolch DURCH die Hand
  const { arme, haende } = armeBauen(fell, 0.07, (h, i) => {
    teil(new THREE.SphereGeometry(0.1, 12, 10), haut, 0, 0, 0, 1.1, 0.75, 1.2, h);
    for (let k = 0; k < 3; k++) { const f = teil(new THREE.CapsuleGeometry(0.026, 0.06, 4, 8), haut, (k - 1) * 0.05, -0.01, 0.11, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.35; }
    if (i === 1) for (let k = 0; k < 4; k++) teil(new THREE.SphereGeometry(0.02 + k * 0.004, 6, 4), k % 2 ? wattAlt : watte, 0.03 * (k - 1.5), 0.07, -0.02 + k * 0.02, 1, 1, 1, h);   // Watte quillt aus dem Stichloch
  });
  g.scale.setScalar(1.3);
  g.userData = { fell, arme, haende, maxArm: 1.4, monster: true, schulter: [new THREE.Vector3(-0.27, 0.27, 0.03), new THREE.Vector3(0.27, 0.27, 0.03)],
    wackel(t, rede = 0) {
      kopf.rotation.z = 0.22 + Math.sin(t * 0.6) * 0.08 + (Math.sin(t * 7) > 0.985 ? 0.25 : 0);   // zuckt manchmal
      kopf.rotation.y = Math.sin(t * 0.45) * 0.3;
      const glimm = 0.7 + Math.sin(t * 3) * 0.3; punkte.forEach(p => p.scale.setScalar(glimm));
      watteBausch.forEach((w, k) => { w.position.z = 0.23 + Math.sin(t * 2 + k) * 0.008 + rede * (0.02 + Math.sin(t * 19 + k * 2) * 0.02); });   // 🗣️ die Watte wackelt beim Reden
      vsLoch.scale.y = 0.8 + rede * 0.45;
      const atem = Math.sin(t * 1.4); koerper.scale.set(1 + atem * 0.02, 1 + atem * 0.03, 1);
      ohr.rotation.z = 0.6 + Math.sin(t * 1.8) * 0.25;
    } };
  return g;
}
// 🧟 Faulzahn: ein vergammelter Zombie-Plüschaffe. Moosgrüner Stoff mit Flicken, aufgestickte Rippen, unten ausgefranst
// (da hängt Watte raus), ein Knopfauge baumelt am Faden – und ein RIESIGES Gebiss mit schiefen Holzzähnen.
function baueFaul() {
  const { g, teil, armeBauen } = monsterGrund();
  const fellT = monTex('faul', () => { const t = malTextur(256, (c, n, z) => {
    c.fillStyle = '#66763f'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 2400; i++) {
      const x = z() * n, y = z() * n, l = 3 + z() * 8, w = (z() - 0.5) * 1.1;
      c.strokeStyle = ['#7d8f4c', '#4d5a30', '#8a9a5a', '#5a6838'][i & 3]; c.globalAlpha = 0.4 + z() * 0.4; c.lineWidth = 1 + z();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y + Math.cos(w) * l); c.stroke();
    }
    for (let i = 0; i < 18; i++) { const x = z() * n, y = z() * n, ra = 8 + z() * 20, f = c.createRadialGradient(x, y, 0, x, y, ra), d = i % 3 ? '40,46,24' : '176,188,120'; f.addColorStop(0, `rgba(${d},0.6)`); f.addColorStop(1, `rgba(${d},0)`); c.globalAlpha = 1; c.fillStyle = f; c.fillRect(x - ra, y - ra, ra * 2, ra * 2); }   // Schimmel
    c.globalAlpha = 1;
  }); t.repeat.set(2, 2); return t; });
  const fell = randLicht(STD(0xffffff, { map: fellT, roughness: 1 }), 0xd8ff9a, 0.35), armM = randLicht(STD(0x39452c, { roughness: 1 }), 0xb8e07a, 0.3);
  const haut = STD(0xa3a878, { roughness: 0.95 }), dunkel = STD(0x1a1c14, { roughness: 0.9 }), rachen = STD(0x30141e, { roughness: 0.8, side: THREE.DoubleSide });
  const faden = STD(0x22241a, { roughness: 1 }), stick = STD(0xd6d2b4, { roughness: 1 }), zahnM = STD(0xd9c47e, { roughness: 0.6 }), zahnF = STD(0x8d6f3a, { roughness: 0.8 });
  const watte = STD(0xe9e6d2, { roughness: 1 }), wattAlt = STD(0xc2c49c, { roughness: 1 }), zunge = STD(0x7d3f5c, { roughness: 0.8 });
  const augM = LEUCHT(0xe6ff4a); augM.emissiveIntensity = 1.6;
  // Körper: krumm nach vorne gebeugt
  const koerper = new THREE.Group(); koerper.rotation.x = 0.24; g.add(koerper);
  const kp = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, koerper);
  kp(new THREE.SphereGeometry(0.38, 20, 16), fell, 0, 0.06, 0, 0.88, 1, 0.74);
  kp(new THREE.SphereGeometry(0.2, 14, 10), fell, 0, 0.27, -0.16, 1.4, 0.8, 0.9);   // Buckel
  kp(new THREE.SphereGeometry(0.2, 14, 10), haut, 0, 0, 0.16, 1.05, 1.25, 0.65);
  for (let k = 0; k < 4; k++) { const ri = kp(new THREE.TorusGeometry(0.15 - k * 0.012, 0.012, 5, 16, Math.PI * 0.8), stick, 0, 0.09 - k * 0.075, 0.275 - Math.abs(k - 1.4) * 0.012, 0.8, 0.4, 0.9); ri.rotation.set(0.35, 0, Math.PI * 0.1); }   // aufgestickte Rippen
  kp(new THREE.BoxGeometry(0.014, 0.3, 0.014), stick, 0, 0.02, 0.295);
  const flick = kp(new THREE.BoxGeometry(0.16, 0.14, 0.02), STD(0x7a4d6a, { roughness: 1 }), 0.21, 0.17, 0.19); flick.rotation.set(-0.3, 0.75, 0.25);
  const flick2 = kp(new THREE.BoxGeometry(0.17, 0.17, 0.02), STD(0x4d6a7a, { roughness: 1 }), -0.1, 0.1, -0.28); flick2.rotation.set(0.1, Math.PI + 0.2, -0.2);
  for (let k = 0; k < 5; k++) kp(new THREE.BoxGeometry(0.01, 0.045, 0.01), faden, 0.14 + k * 0.03, 0.25 - Math.abs(k - 2) * 0.006, 0.25 - k * 0.022).rotation.z = 0.2;
  // unten ausgefranst: Stoff-Fetzen + Watte
  const fetzen = [];
  for (let k = 0; k < 12; k++) { const w = k / 12 * Math.PI * 2, f = kp(new THREE.ConeGeometry(0.06, 0.16 + (k % 3) * 0.05, 4), k % 2 ? fell : armM, Math.cos(w) * 0.23, -0.29, Math.sin(w) * 0.17); f.rotation.x = Math.PI; fetzen.push(f); }
  for (let k = 0; k < 9; k++) kp(new THREE.SphereGeometry(0.06 + (k % 3) * 0.014, 8, 6), k % 3 ? watte : wattAlt, Math.sin(k * 2.4) * 0.12, -0.3 - (k % 4) * 0.055, Math.cos(k * 2.4) * 0.09);
  // ein Bein ist noch da, vom anderen nur ein Stummel mit Watte
  kp(new THREE.CapsuleGeometry(0.07, 0.17, 4, 10), armM, -0.15, -0.42, 0.02);
  kp(new THREE.SphereGeometry(0.09, 10, 8), haut, -0.15, -0.56, 0.08, 1.1, 0.5, 1.4);
  kp(new THREE.CapsuleGeometry(0.07, 0.06, 4, 10), armM, 0.16, -0.36, 0.02);
  for (let k = 0; k < 4; k++) kp(new THREE.SphereGeometry(0.04, 8, 6), k % 2 ? watte : wattAlt, 0.16 + Math.cos(k * 1.6) * 0.03, -0.45, 0.02 + Math.sin(k * 1.6) * 0.03);
  ringelSchwanz((geo, mat, x, y, z) => kp(geo, mat, x, y, z), armM, 0, -0.18, -0.24, 0.035, 0.9);
  // Kopf + Hals aus Watte (dehnt sich beim Zubeißen)
  const hals = teil(new THREE.CylinderGeometry(0.075, 0.1, 1, 8), watte, 0, 0.4, 0.08); 
  const kopf = new THREE.Group(), kopf0 = new THREE.Vector3(0, 0.56, 0.16); kopf.position.copy(kopf0); g.add(kopf); kopf.userData.istKopf = true;
  const kt = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => teil(geo, mat, x, y, z, sx, sy, sz, kopf);
  kt(new THREE.SphereGeometry(0.27, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), fell, 0, 0.02, 0);
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.105, 14, 10), haut, sx * 0.09, 0.08, 0.165, 1.05, 1, 0.7);
  affenGesicht(kt, { r: 0.27, haut, fell, dunkel, innen: haut, braue: null, ohrX: 0.98, ohrY: 0.08 });
  for (let k = 0; k < 6; k++) { const h = kt(new THREE.ConeGeometry(0.02, 0.13, 4), armM, (k - 2.5) * 0.035, 0.29, -0.03 + (k % 2) * 0.04); h.rotation.set(0.3 - (k % 3) * 0.3, 0, (2.5 - k) * 0.16); }
  // linkes Auge glüht, rechtes ist ein Knopf und baumelt am Faden
  kt(new THREE.SphereGeometry(0.075, 14, 10), dunkel, -0.09, 0.085, 0.2, 1, 1, 0.6);
  kt(new THREE.SphereGeometry(0.046, 12, 10), augM, -0.09, 0.085, 0.235, 1, 1, 0.6);
  kt(new THREE.SphereGeometry(0.014, 8, 6), dunkel, -0.09, 0.085, 0.264);
  kt(new THREE.SphereGeometry(0.075, 14, 10), dunkel, 0.09, 0.085, 0.2, 1, 1, 0.6);
  for (let k = 0; k < 3; k++) kt(new THREE.SphereGeometry(0.022, 8, 6), k ? wattAlt : watte, 0.075 + k * 0.016, 0.07 + (k % 2) * 0.02, 0.235);
  const knopf = new THREE.Group(); knopf.position.set(0.1, 0.075, 0.25); kopf.add(knopf);
  teil(new THREE.CylinderGeometry(0.005, 0.005, 0.13, 4), faden, 0, -0.065, 0.02, 1, 1, 1, knopf);
  const kn = teil(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 14), STD(0x26343c, { roughness: 0.35 }), 0, -0.16, 0.03, 1, 1, 1, knopf); kn.rotation.x = Math.PI / 2;
  for (const [x, y] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) teil(new THREE.SphereGeometry(0.008, 6, 4), stick, x * 0.015, -0.16 + y * 0.015, 0.041, 1, 1, 1, knopf);
  // Nase + Oberkiefer
  kt(new THREE.SphereGeometry(0.17, 16, 10), haut, 0, -0.03, 0.17, 1.2, 0.5, 0.95);
  for (const sx of [-1, 1]) kt(new THREE.SphereGeometry(0.018, 8, 6), dunkel, sx * 0.035, 0.01, 0.325, 1.1, 0.8, 0.6);
  kt(new THREE.SphereGeometry(0.17, 14, 10), rachen, 0, -0.09, 0.1, 1.05, 0.7, 0.9);
  const zahnReihe = (eltern, y, oben) => {
    for (let k = 0; k < 9; k++) {
      if (oben ? k === 6 : k === 2) continue;   // Zahnlücke
      const w = Math.PI * (0.1 + k / 8 * 0.8), lang = 0.065 + ((k * 7) % 4) * 0.014 + (k === 1 || k === 7 ? 0.035 : 0);
      const z = teil(new THREE.ConeGeometry(0.026, lang, 5), (k + (oben ? 0 : 1)) % 4 ? zahnM : zahnF, Math.cos(w) * 0.17, y + (oben ? -lang / 2 : lang / 2), 0.13 + Math.sin(w) * 0.16, 1, 1, 0.8, eltern);
      z.rotation.set(oben ? Math.PI : 0, 0, (((k * 5) % 3) - 1) * 0.2);
    }
  };
  zahnReihe(kopf, -0.075, true);
  // Unterkiefer klappt richtig weit auf
  const kiefer = new THREE.Group(); kiefer.position.set(0, -0.09, 0.02); kopf.add(kiefer);
  teil(new THREE.SphereGeometry(0.18, 16, 10), haut, 0, -0.085, 0.14, 1.12, 0.42, 1, kiefer);
  teil(new THREE.SphereGeometry(0.15, 14, 8), rachen, 0, -0.045, 0.14, 1.1, 0.3, 1, kiefer);
  const zu = teil(new THREE.SphereGeometry(0.07, 12, 8), zunge, 0.02, -0.02, 0.17, 0.9, 0.35, 1.7, kiefer);
  zahnReihe(kiefer, -0.05, false);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) kt(new THREE.BoxGeometry(0.01, 0.075, 0.01), faden, sx * (0.215 - k * 0.012), -0.08, 0.06 + k * 0.045);   // Naht hält den Kiefer
  // 🪰 Fliegen
  const fliegen = [];
  for (let k = 0; k < 4; k++) { const f = teil(new THREE.SphereGeometry(0.013, 6, 4), dunkel, 0, 0.8, 0); f.castShadow = false; fliegen.push(f); }
  const { arme, haende } = armeBauen(armM, 0.075, h => {
    teil(new THREE.SphereGeometry(0.1, 12, 10), armM, 0, 0, 0, 1.15, 0.75, 1.2, h);
    for (let k = 0; k < 4; k++) { const f = teil(new THREE.CapsuleGeometry(0.022, 0.1, 4, 8), armM, (k - 1.5) * 0.05, -0.01, 0.13, 1, 1, 1, h); f.rotation.x = Math.PI / 2 + 0.45; const n = teil(new THREE.ConeGeometry(0.02, 0.07, 5), zahnF, (k - 1.5) * 0.05, -0.05, 0.215, 1, 1, 1, h); n.rotation.x = Math.PI / 2 + 0.6; }
    teil(new THREE.TorusGeometry(0.075, 0.014, 5, 12), stick, 0, 0, -0.07, 1, 1, 1, h);
  });
  g.scale.setScalar(1.3);
  g.userData = { fell, arme, haende, maxArm: 1.45, monster: true, schulter: [new THREE.Vector3(-0.3, 0.27, 0.05), new THREE.Vector3(0.3, 0.27, 0.05)],
    wackel(t, rede = 0) {
      const b = g.userData.beiss;   // b: null = kein Biss, 0…1 = Biss-Verlauf, 2 = festgebissen
      const vor = b == null ? 0 : b >= 2 ? 0.2 : Math.sin(Math.min(1, b * 1.5) * Math.PI / 2) * 0.2;
      const auf = b == null ? Math.max(0.1 + Math.sin(t * 1.3) * 0.05, rede * 0.75) : b >= 2 ? 0.16 : b < 0.45 ? b / 0.45 * 1.05 : Math.max(0.16, 1.05 - (b - 0.45) * 7);
      kiefer.rotation.x = auf;
      kopf.position.set(kopf0.x, kopf0.y + vor * 0.08, kopf0.z + vor);
      kopf.rotation.z = (0.16 + Math.sin(t * 0.8) * 0.1 + (Math.sin(t * 5.3) > 0.98 ? 0.3 : 0)) + (b >= 2 ? Math.sin(t * 16) * 0.13 : 0);   // schüttelt die Beute
      const dz = kopf.position.z - 0.06, dy = kopf.position.y - 0.32, l = Math.hypot(dz, dy);
      hals.position.set(0, 0.32 + dy / 2, 0.06 + dz / 2); hals.scale.set(1 / (1 + vor), l, 1 / (1 + vor)); hals.rotation.x = Math.atan2(dz, dy);
      knopf.rotation.set(Math.sin(t * 2.1) * 0.25, 0, Math.sin(t * 1.7) * 0.4);
      zu.position.x = 0.02 + Math.sin(t * 1.1) * 0.02; const atem = Math.sin(t * 1.2); koerper.scale.set(1 + atem * 0.02, 1 + atem * 0.03, 1);
      fetzen.forEach((f, k) => { f.rotation.z = Math.sin(t * 1.8 + k) * 0.14; });
      fliegen.forEach((f, k) => f.position.set(Math.cos(t * (2.2 + k * 0.5) + k * 2) * (0.35 + k * 0.04), 0.7 + Math.sin(t * 3.1 + k * 1.7) * 0.2, Math.sin(t * (2.2 + k * 0.5) + k * 2) * 0.35));
    } };
  return g;
}
function baueMonster(typ) {
  const g = { robo: baueRobo, moder: baueModer, hunter: baueHunter, cyborg: baueCyborg, verschollen: baueVerschollener, hammertimer: baueHammertimer, knochen: baueKnochen, faul: baueFaul }[typ];
  const m = g ? g() : baueGrimm();
  m.userData.typ = monsterOk(typ);
  return m;
}
const NETZ_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.8 });
const KOKON_GEO = new THREE.SphereGeometry(0.62, 16, 12);
const KOKON_MAT = new THREE.MeshStandardMaterial({ color: 0x6cff4a, emissive: 0x1f8a10, emissiveIntensity: 0.6, transparent: true, opacity: 0.55, roughness: 0.15 });

function armSetzen(arm, hand, schulter, ziel, maxL = 1.1) {
  const d = new THREE.Vector3().subVectors(ziel, schulter);
  let l = d.length();
  if (l > maxL) { d.multiplyScalar(maxL / l); l = maxL; }
  hand.position.copy(schulter).add(d);
  arm.position.copy(schulter);
  arm.scale.set(1, Math.max(0.05, l), 1);
  if (l > 1e-4) arm.quaternion.setFromUnitVectors(OBEN, d.normalize());
  const sx = Math.sign(schulter.x) || 1, steif = hand.userData.bohrHand;
  const knick = ANI.biegen(arm, l, maxL, armPol.set(sx * 0.75, -0.6, -0.4), steif ? 0.5 : 1);   // 💪 Ellbogen zeigt nach außen unten
  if (knick > 0.01 && !steif) arm.quaternion.setFromUnitVectors(OBEN, d);
  if (hand.userData.affenHand) hand.quaternion.setFromUnitVectors(OBEN, armPol.multiplyScalar(-knick * 1.6).add(d).normalize()).multiply(HAND_DREH);   // Finger zeigen vom Arm weg
  if (hand.userData.bohrHand && l > 1e-4) hand.quaternion.setFromUnitVectors(VORNE_Z, d);   // 🌀 Bohrer = Verlängerung vom Arm
}
const armPol = new THREE.Vector3();
const VORNE_Z = new THREE.Vector3(0, 0, 1), HINTEN_Z = new THREE.Vector3(0, 0, -1);
const HAND_DREH = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
function lavaAussehen(modell, lava) {
  const u = modell.userData;
  u.fell.color.copy(lava ? LAVA_FARBE : u.grundFarbe);
  if (lava) u.fell.emissive.set(0xff3300); else u.fell.emissive.copy(u.grundLeucht || new THREE.Color(0));
  u.fell.emissiveIntensity = lava ? 0.55 : (u.grundLeuchtI || 0);
}

// ---------------------------------------------------------------------
//  Affen (Spieler, Bots, Online-Freunde)
// ---------------------------------------------------------------------
const affen = new Map();
let ich = null;
const hilfV = new THREE.Vector3();

function neuerAffe(id, name, farbe, art) {
  const e = {
    id, name, farbe, art, ko: {},         // art: 'ich' | 'bot' | 'fremd', ko = Kosmetik
    pos: new THREE.Vector3(0, R, 0), vel: new THREE.Vector3(), ry: 0,
    haende: [new THREE.Vector3(), new THREE.Vector3()],
    lava: false, schutzT: 0, dranZeit: 0, boden: false, schleim: false, knast: false, laerm: 0, monster: null, kokon: null, marker: null,
    monsterTyp: 'grimm', faehigT: 3, netzT: 0, langsamT: 0, radarT: 0, netzMesh: null,
    waffeT: 1, schwungT: 0, turboT: 0, angriff: null, waffeAus: false, mzA: 0,
    ziel: null, kiT: rnd(0, 0.5), sprungT: 0, steckT: 0, letztePos: new THREE.Vector3(), kletterT: 0,
    netzPos: null, netzRy: 0, netzH: null, zerrupft: null, zerrupftT: 0, packT: 0, fehlt: new Set(), loecher: [], ritze: [], ritzN: {}, schaden: {}, gepacktVon: null, packOpfer: null, packHand: 0, zupfTeil: null, packZeit: 0,
  };
  // Die Waffe hängt fest am Monster (kann nicht mehr ausgesucht werden)
  Object.defineProperty(e, 'waffe', { get() { return MONSTER[monsterOk(e.monsterTyp)].waffe; }, set() {}, enumerable: true });
  if (art !== 'ich') {
    e.modell = baueAffe(farbe, e.ko, e.fehlt); szene.add(e.modell);
    e.schild = namensSchild(name, false); e.modell.add(e.schild);
  }
  affen.set(id, e);
  return e;
}
// 🎩 Kosmetik setzen (Modell neu bauen)
// 🦹 Räuber tragen im Räuber-und-Gendarm-Spiel eine Augenmaske (wenn sie nichts anderes im Gesicht haben)
const koVon = e => e.maske && !e.ko.gesicht ? { ...e.ko, gesicht: 'zorro' } : e.ko;
function kosmetikSetzen(e, ko) {
  e.ko = koOk(ko);
  if (!e.modell) return;
  szene.remove(e.modell);
  e.modell = loecherAnbauen(srAn() ? SR.baueZisch(e.farbe, e.fehlt) : baueAffe(e.farbe, koVon(e), e.fehlt), e); szene.add(e.modell);
  if (e === ich) ichArmeFarbe();
}
function affeEntfernen(id) {
  const e = affen.get(id); if (!e) return;
  if (e.modell) szene.remove(e.modell);
  if (e.monster) szene.remove(e.monster);
  if (e.kokon) szene.remove(e.kokon);
  if (e.netzMesh) szene.remove(e.netzMesh);
  if (e.marker) szene.remove(e.marker);
  if (e.draht) { szene.remove(e.draht); e.draht.traverse(o => { if (o.isLine) o.geometry.dispose(); }); e.draht = null; }
  zerrupftWeg(e);
  affen.delete(id);
}
function alleEntfernen() { for (const id of [...affen.keys()]) affeEntfernen(id); ich = null; }
// 👻 Seeker-Modus: wer gefangen ist, wird durchsichtig (das Modell wird manchmal neu gebaut → jedes Bild prüfen)
function geistAussehen(e) {
  const m = e.modell; if (!m) return;
  const geist = !!(e.knast && geistModus());
  if (!!m.userData.geist === geist) return;
  m.userData.geist = geist;
  m.traverse(o => {
    if (!o.material || o.isSprite) return;
    if (geist) {
      if (!o.userData.echtMat) o.userData.echtMat = o.material;
      const neu = (Array.isArray(o.material) ? o.material : [o.material]).map(x => { const c = x.clone(); c.transparent = true; c.opacity = 0.3 * (x.opacity ?? 1); c.depthWrite = false; return c; });
      o.material = Array.isArray(o.material) ? neu : neu[0];
    } else if (o.userData.echtMat) { o.material = o.userData.echtMat; delete o.userData.echtMat; }
  });
}
function ganzMachen(e) {
  if (!e.fehlt.size && !(e.loecher.length || e.ritze.length)) return;
  e.fehlt.clear(); e.loecher = []; e.ritze = []; e.ritzN = {}; e.schaden = {};
  if (e.modell && !e.zerrupft) kosmetikSetzen(e, e.ko);
}
function lavaSetzen(e, lava) {
  if (e.lava === lava) return;
  e.lava = lava;
  if (lava) ganzMachen(e);   // wer zum Monster wird, hat wieder alle Körperteile
  const parasit = spiel.modus === 'parasit';
  if (e.modell) {
    if (e.schild.parent) e.schild.parent.remove(e.schild);
    e.schild = VW.an() ? namensSchild(VW.schildText(e, lava), lava) : namensSchild((lava && spiel.modus !== 'frei' ? (spiel.modus === 'raeuber' ? '👮' : '') + monsterEmoji(e.monsterTyp) + ' ' : '') + e.name, lava); e.modell.add(e.schild);
  }
  if (e === ich) { lavaRand(); ichArmeFarbe(); }
}
function lavaRand() {
  const l = $('lava');
  if (!ich) { l.style.opacity = 0; return; }
  l.style.boxShadow = ich.knast ? 'inset 0 0 170px #101418' : ich.schleim ? 'inset 0 0 160px #3cff2a' : ich.netzT > 0 ? 'inset 0 0 160px #ffffff' : ich.langsamT > 0 ? 'inset 0 0 160px #8a9a2a' : 'inset 0 0 140px #7a0010';
  l.style.opacity = (ich.lava || ich.knast || ich.schleim || ich.netzT > 0 || ich.langsamT > 0) ? 1 : 0;
}
function schleimSetzen(e, an) {
  if (e.schleim === an) return;
  e.schleim = an;
  if (e === ich) { lavaRand(); if (an) for (const h of hand) h.fest = false; }
}
// ---------------------------------------------------------------------
//  👮 Räuber und Gendarm: das Gefängnis
// ---------------------------------------------------------------------
const KNAST_R = 1.5;          // so groß ist der Käfig
let knastMesh = null;
function knastSetzen(e, an) {
  if (e.knast === an) return;
  e.knast = an;
  if (e === ich) { lavaRand(); if (an) for (const h of hand) h.fest = false; }
}
// Wo sitzt die Mütze bei welchem Monster? [x, y, z] vom Körper-Mittelpunkt aus
const MUETZE_ORT = { grimm: [0, 0.96, 0.14], robo: [0, 0.69, 0.04], moder: [0, 0.6, 0.18], cyborg: [0, 0.88, 0], verschollen: [0, 0.84, 0], hammertimer: [0, 0.87, 0.03], knochen: [0, 0.9, 0.03], faul: [0, 0.86, 0.08], hunter: [0, 0.81, 0.24] };
function baueMuetze() {
  const g = new THREE.Group();
  const blau = new THREE.MeshStandardMaterial({ color: 0x1d3a8a, roughness: 0.6 }), schwarz = new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa800, emissiveIntensity: 0.4, roughness: 0.35 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 16), schwarz); band.position.y = 0.045; g.add(band);
  const oben = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.1, 16), blau); oben.position.y = 0.14; g.add(oben);
  const deckel = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.03, 16), blau); deckel.position.y = 0.2; g.add(deckel);
  const schirm = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 14, 1, false, -Math.PI / 2.6, Math.PI / 1.3), schwarz); schirm.position.set(0, 0.02, 0.1); g.add(schirm);
  const stern = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 5), gold); stern.rotation.x = Math.PI / 2; stern.position.set(0, 0.13, 0.235); g.add(stern);
  const licht = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a8aff, emissive: 0x2a6aff, emissiveIntensity: 1.6 })); licht.position.y = 0.215; g.add(licht);
  return g;
}
function brettTextur(b, h, malen) {
  const c = document.createElement('canvas'); c.width = b; c.height = h; malen(c.getContext('2d'), b, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function steckbriefMalen(g, b, h, namen) {
  g.fillStyle = '#e8d6a8'; g.fillRect(0, 0, b, h);
  g.strokeStyle = '#6a4a22'; g.lineWidth = 10; g.strokeRect(5, 5, b - 10, h - 10);
  g.fillStyle = '#5a2a12'; g.textAlign = 'center'; g.font = 'bold 44px system-ui, sans-serif'; g.fillText('GESUCHT!', b / 2, 58);
  g.fillRect(30, 72, b - 60, 4);
  g.font = 'bold 26px system-ui, sans-serif'; g.fillStyle = '#2a1a0a';
  if (!namen.length) { g.fillText('Alle Räuber', b / 2, 150); g.fillText('sitzen ein!', b / 2, 186); }
  namen.slice(0, 7).forEach((n, i) => g.fillText('🦹 ' + n, b / 2, 112 + i * 31));
  if (namen.length > 7) g.fillText(`… und ${namen.length - 7} mehr`, b / 2, 112 + 7 * 31);
}
function knastBauen(kp) {
  const g = new THREE.Group(), u = g.userData;
  const M2 = (c, r = 0.7, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const eisen = M2(0x4a4f58, 0.45, 0.4), dunkel = M2(0x2a2d33, 0.8), stein = M2(0x8a8d92, 0.95), stein2 = M2(0x6f7378, 0.95), holz = M2(0x7a5230, 0.85), stroh = M2(0xd8b84a, 1);
  const gold = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa800, emissiveIntensity: 0.5, roughness: 0.4 });
  const dazu = (geo, mat, x, y, z, eltern = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; eltern.add(m); return m; };
  // Steinsockel mit Mauersteinen rundherum
  dazu(new THREE.CylinderGeometry(KNAST_R + 0.2, KNAST_R + 0.32, 0.08, 28), dunkel, 0, 0.04, 0);
  for (let i = 0; i < 18; i++) {
    const w = (i + 0.5) / 18 * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(w - Math.PI / 2), Math.cos(w - Math.PI / 2))) < 0.42) continue;   // vorne ist die Tür
    const st = dazu(new THREE.BoxGeometry(0.5, 0.2 + (i % 3) * 0.03, 0.2), i % 2 ? stein : stein2, Math.cos(w) * (KNAST_R + 0.02), 0.14, Math.sin(w) * (KNAST_R + 0.02));
    st.rotation.y = -w + Math.PI / 2;
  }
  // Gitterstäbe (vorne bleibt Platz für die Tür)
  const TUER_W = 0.36;   // halbe Tür-Breite als Winkel
  for (let i = 0; i < 20; i++) {
    const w = i / 20 * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(w - Math.PI / 2), Math.cos(w - Math.PI / 2))) < TUER_W) continue;
    dazu(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6), eisen, Math.cos(w) * KNAST_R, 1.3, Math.sin(w) * KNAST_R);
    if (i % 2) dazu(new THREE.ConeGeometry(0.06, 0.16, 6), eisen, Math.cos(w) * KNAST_R, 2.72, Math.sin(w) * KNAST_R);   // Spitzen
  }
  for (const y of [0.3, 1.3, 2.55]) { const r = new THREE.Mesh(new THREE.TorusGeometry(KNAST_R, 0.05, 6, 30, Math.PI * 2 - TUER_W * 2), eisen); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 2 + TUER_W; r.position.y = y; g.add(r); }
  // 🚪 Gittertür mit Scharnier (geht beim Ausbruch auf)
  const b2 = Math.sin(TUER_W) * KNAST_R, tz = Math.cos(TUER_W) * KNAST_R;
  const tuer = new THREE.Group(); tuer.position.set(-b2, 0, tz); g.add(tuer); u.tuer = tuer;
  dazu(new THREE.BoxGeometry(0.08, 2.5, 0.08), eisen, b2 * 2, 1.3, 0, tuer);
  dazu(new THREE.BoxGeometry(0.08, 2.5, 0.08), eisen, b2, 1.3, tz); dazu(new THREE.BoxGeometry(0.08, 2.5, 0.08), eisen, -b2, 1.3, tz);
  for (const y of [0.3, 1.3, 2.4]) dazu(new THREE.BoxGeometry(b2 * 2, 0.07, 0.07), eisen, b2, y, 0, tuer);
  for (let i = 1; i < 4; i++) dazu(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6), eisen, b2 * 2 * i / 4, 1.35, 0, tuer);
  dazu(new THREE.BoxGeometry(0.3, 0.28, 0.12), gold, b2 * 2 - 0.2, 1.2, 0.08, tuer);                    // 🔒 Schloss
  const buegel = dazu(new THREE.TorusGeometry(0.1, 0.028, 6, 12, Math.PI), eisen, b2 * 2 - 0.2, 1.34, 0.08, tuer);
  dazu(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), dunkel, b2 * 2 - 0.2, 1.18, 0.145, tuer).rotation.x = Math.PI / 2;   // Schlüsselloch
  u.buegel = buegel;
  // Dach mit Rand + 🚨 Blaulicht
  dazu(new THREE.CylinderGeometry(KNAST_R + 0.3, KNAST_R + 0.3, 0.1, 24), dunkel, 0, 2.62, 0);
  dazu(new THREE.ConeGeometry(KNAST_R + 0.2, 0.8, 20), M2(0x3a3f4a, 0.7), 0, 3.07, 0);
  dazu(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 12), eisen, 0, 3.5, 0);
  u.lampe = dazu(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a8aff, emissive: 0x2a6aff, emissiveIntensity: 1.5, transparent: true, opacity: 0.9 }), 0, 3.56, 0);
  u.licht = new THREE.PointLight(0x4a8aff, 6, 12, 1.6); u.licht.position.y = 3.7; g.add(u.licht);
  // Schild über der Tür
  const sch = dazu(new THREE.BoxGeometry(1.7, 0.42, 0.06), holz, 0, 2.95, KNAST_R + 0.22);
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.34), new THREE.MeshBasicMaterial({ map: brettTextur(512, 110, (c, b, h) => { c.fillStyle = '#f2e2b8'; c.fillRect(0, 0, b, h); c.fillStyle = '#3a2412'; c.font = 'bold 74px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GEFÄNGNIS', b / 2, h / 2 + 4); }) }));
  tafel.position.z = 0.035; sch.add(tafel);
  // 🏮 zwei Laternen neben der Tür
  for (const sx of [-1, 1]) {
    dazu(new THREE.CylinderGeometry(0.05, 0.07, 2.0, 8), holz, sx * (b2 + 0.55), 1.0, tz + 0.5);
    dazu(new THREE.BoxGeometry(0.22, 0.28, 0.22), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb030, emissiveIntensity: 1.3 }), sx * (b2 + 0.55), 2.14, tz + 0.5);
    dazu(new THREE.ConeGeometry(0.2, 0.16, 4), dunkel, sx * (b2 + 0.55), 2.36, tz + 0.5).rotation.y = Math.PI / 4;
  }
  // Drinnen: Stroh, Napf, Eisenkugel mit Kette
  for (let i = 0; i < 5; i++) { const w = 3.3 + i * 0.5; dazu(new THREE.SphereGeometry(0.28, 8, 6), stroh, Math.cos(w) * 0.95, 0.1, Math.sin(w) * 0.95).scale.y = 0.3; }
  dazu(new THREE.CylinderGeometry(0.16, 0.11, 0.09, 12), M2(0xb8bcc4, 0.3, 0.4), 0.95, 0.13, -0.5);
  dazu(new THREE.SphereGeometry(0.11, 10, 8), M2(0xc8a070, 0.9), 0.95, 0.17, -0.5).scale.y = 0.5;
  dazu(new THREE.SphereGeometry(0.2, 12, 10), M2(0x1c1e22, 0.4, 0.5), 1.0, 0.28, 0.55);
  for (let i = 0; i < 5; i++) { const k = dazu(new THREE.TorusGeometry(0.05, 0.016, 5, 8), eisen, 0.85 - i * 0.1, 0.1, 0.5 - i * 0.03); k.rotation.x = i % 2 ? Math.PI / 2 : 0.3; k.rotation.y = 0.4; }
  // 📜 Steckbrief-Tafel: Wer läuft noch frei herum?
  const pf = new THREE.Group(); pf.position.set(KNAST_R + 1.5, 0, 0.9); pf.rotation.y = -0.45; g.add(pf);
  dazu(new THREE.CylinderGeometry(0.06, 0.08, 2.5, 8), holz, 0, 1.25, 0, pf);
  dazu(new THREE.BoxGeometry(1.1, 1.36, 0.07), holz, 0, 1.75, 0.06, pf);
  const sc = document.createElement('canvas'); sc.width = 320; sc.height = 400;
  u.steckCanvas = sc; u.steckTex = new THREE.CanvasTexture(sc); u.steckTex.colorSpace = THREE.SRGBColorSpace; u.steckText = null;
  const blatt = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: u.steckTex })); blatt.position.set(0, 1.75, 0.1); pf.add(blatt);
  // Lichtsäule: damit man das Gefängnis von weitem findet
  const strahlM = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 70, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  strahlM.position.y = 39; g.add(strahlM); u.strahl = strahlM;
  u.zahl = null; u.zahlText = '';
  u.aufT = 0;
  g.position.set(kp.x, kp.y - R, kp.z);
  g.rotation.y = Math.atan2(kp.x, kp.z);   // Tür zeigt nach außen, weg von der Mitte
  return g;
}
function knastWeg() { if (knastMesh) { szene.remove(knastMesh); knastMesh.traverse(o => { if (o.geometry) o.geometry.dispose(); }); knastMesh = null; } }
function knastUpdate() {
  const kp = spiel.modus === 'raeuber' && !karte.lobby ? spiel.knastPos : null;
  if (knastMesh && (!kp || knastMesh.userData.kp !== kp)) knastWeg();
  if (!kp) return;
  if (!knastMesh) { knastMesh = knastBauen(kp); knastMesh.userData.kp = kp; szene.add(knastMesh); }
  const u = knastMesh.userData, jetzt = performance.now() / 1000, dtK = Math.min(0.05, jetzt - (u.t0 || jetzt)); u.t0 = jetzt;
  u.strahl.material.opacity = 0.13 + Math.sin(jetzt * 2.5) * 0.05;
  u.aufT = Math.max(0, u.aufT - dtK);
  const alarm = u.aufT > 0;
  u.tuer.rotation.y += ((alarm ? -1.9 : 0) - u.tuer.rotation.y) * (1 - Math.exp(-dtK * (alarm ? 9 : 3)));   // 🚪 Tür fliegt auf, fällt wieder zu
  u.buegel.rotation.z = alarm ? 0.7 : 0;
  const rot = alarm && Math.floor(jetzt * 6) % 2 === 0;
  u.lampe.material.emissive.setHex(rot ? 0xff2a1a : 0x2a6aff); u.lampe.material.color.setHex(rot ? 0xff5a4a : 0x3a8aff);
  u.lampe.material.emissiveIntensity = alarm ? 2.6 : 1.0 + Math.sin(jetzt * 3) * 0.5;
  u.licht.color.setHex(rot ? 0xff3a2a : 0x4a8aff); u.licht.intensity = alarm ? 16 : 4 + Math.sin(jetzt * 3) * 2;
  // 📜 Steckbrief + Zähler über dem Dach neu malen, wenn sich etwas ändert
  const freiN = [...affen.values()].filter(e => !e.lava && !e.knast).map(e => e.name), drinN = [...affen.values()].filter(e => e.knast).length;
  const st = freiN.join('|');
  if (st !== u.steckText) { u.steckText = st; steckbriefMalen(u.steckCanvas.getContext('2d'), 320, 400, freiN); u.steckTex.needsUpdate = true; }
  const zt = `🔒 Gefängnis: ${drinN}`;
  if (zt !== u.zahlText) { u.zahlText = zt; if (u.zahl) knastMesh.remove(u.zahl); u.zahl = namensSchild(zt, false); u.zahl.position.y = 4.3; u.zahl.scale.multiplyScalar(1.7); knastMesh.add(u.zahl); }
  const rechner = !netz.aktiv || netz.host;
  for (const e of affen.values()) {
    if (!e.knast || e.zerrupft || e.gepacktVon || e.plattT > 0) continue;
    if (e !== ich && !(rechner && e.art === 'bot')) continue;     // jeder sperrt seinen eigenen Affen ein
    const dx = e.pos.x - kp.x, dz = e.pos.z - kp.z, d = Math.hypot(dx, dz), max = KNAST_R - R - 0.1;
    if (d > 3.5 || Math.abs(e.pos.y - kp.y) > 2.2) {               // weit weg → ab ins Gefängnis
      const w = Math.random() * Math.PI * 2, r = Math.random() * max;
      e.pos.set(kp.x + Math.cos(w) * r, kp.y + 0.05, kp.z + Math.sin(w) * r); e.vel.set(0, 0, 0); e.letztePos.copy(e.pos);
      if (e === ich) { verlauf.length = 0; for (const h of hand) h.fest = false; }
      for (let k = 0; k < 7; k++) flocke(e.pos, true);   // ✨ Plopp – da sitzt er
    } else if (d > max) { e.pos.x = kp.x + dx / d * max; e.pos.z = kp.z + dz / d * max; e.vel.x = e.vel.z = 0; }
  }
}
// Wo kommt das Gefängnis hin? Genau zwischen zwei Start-Plätze (dort ist der Boden sicher frei)
function knastPlatz(n) {
  const k = Math.max(4, n), j = Math.floor(Math.random() * k);
  const [x, y, z] = karte.knastOrt ? karte.knastOrt() : karte.spawn(2 * j + 1, 2 * k);
  return new THREE.Vector3(x, y - 1 + R, z);
}
// 🔁 Immer-Wieder-Fangen: sichere Plätze auf der ganzen Karte. Von den Startplätzen aus „läuft“ die Suche Schritt für Schritt weiter,
//    so sind nur Plätze dabei, die man auch wirklich erreichen kann (nicht in Wänden, nicht im Wasser, nicht auf fahrenden Sachen).
var platzListe = [], platzKarte = '';   // (var: karteLaden setzt es schon beim Start zurück)
function sicherePlaetze() {
  if (platzKarte === karte.id) return platzListe;
  // Alle Wände in 4-m-Felder einsortieren, dann muss man nur die in der Nähe prüfen (viel schneller)
  const F = 4, felder = new Map(), leer = [];
  for (const c of KOLL) {
    const [x0, x1, z0, z1] = c.typ === 'box' ? [c.x0, c.x1, c.z0, c.z1] : [c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r];
    for (let a = Math.floor(Math.max(x0, -120) / F); a <= Math.floor(Math.min(x1, 120) / F); a++) for (let b = Math.floor(Math.max(z0, -120) / F); b <= Math.floor(Math.min(z1, 120) / F); b++) { const n = a * 1000 + b; if (felder.has(n)) felder.get(n).push(c); else felder.set(n, [c]); }
  }
  const wand = q => {
    if (q.y < 0.05) return true;
    for (const c of felder.get(Math.floor(q.x / F) * 1000 + Math.floor(q.z / F)) || leer) {
      if (q.y <= c.y0 || q.y >= c.y1) continue;
      if (c.typ === 'box' ? q.x > c.x0 && q.x < c.x1 && q.z > c.z0 && q.z < c.z1 : Math.hypot(q.x - c.x, q.z - c.z) < c.r) return true;
    }
    return false;
  };
  const S = 2, p = new THREE.Vector3(), innen = (karte.weit ? WW.stand.innen : karte.rand) - 4, da = new Set(), offen = [], gut = [];
  const frei = (x, y, z) => { for (const [a, b, c] of [[0, 0, 0], [0.4, 0, 0], [-0.4, 0, 0], [0, 0, 0.4], [0, 0, -0.4], [0, 0.6, 0]]) if (wand(p.set(x + a, y + b, z + c))) return false; return true; };
  const boden = (x, z, y0) => {   // von y0 nach unten: wo steht man dort?
    if (wand(p.set(x, y0, z))) return null;
    for (let y = y0; y > y0 - 12; y -= 0.15) if (wand(p.set(x, y, z))) { const s = y + 0.15 + R; return frei(x, s, z) ? s : null; }
    return null;
  };
  const beweglich = KOLL.filter(c => c.bew || c.dreh || c.huepf);
  const faehrt = (x, y, z) => beweglich.some(c => y > (c.y0 ?? 0) - 1 && y < (c.y1 ?? 0) + 2 && (c.typ === 'box' ? x > c.x0 - 2 && x < c.x1 + 2 && z > c.z0 - 2 && z < c.z1 + 2 : Math.hypot(x - c.x, z - c.z) < c.r + 2));
  const dazu = (i, k, y) => { const n = `${i},${k},${Math.round(y / 1.5)}`; if (da.has(n)) return; da.add(n); offen.push([i, k, y]); };
  for (let i = 0; i < 24; i++) { const [x, y, z] = karte.spawn(i, 24), a = Math.round(x / S), b = Math.round(z / S), h = boden(a * S, b * S, y + 0.6); if (h !== null) dazu(a, b, h); }
  for (let n = 0; n < offen.length && n < 9000; n++) {
    const [i, k, y] = offen[n], x = i * S, z = k * S;
    if (!(karte.wasser && karte.wasser(p.set(x, y, z))) && !faehrt(x, y, z)) gut.push(new THREE.Vector3(x, y + 0.05, z));
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + a * S, nz = z + b * S; if (Math.abs(nx) > innen || Math.abs(nz) > innen) continue;
      if (wand(p.set(x + a, y + 0.7, z + b))) continue;
      const h = boden(nx, nz, y + 0.9); if (h !== null) dazu(i + a, k + b, h);
    }
  }
  platzListe = gut; platzKarte = karte.id;
  return gut;
}
// Der Platz, der am weitesten von ALLEN Monstern weg ist (ein bisschen Zufall unter den besten, damit keiner dort warten kann)
function weitWeg(wer) {
  const monster = [...affen.values()].filter(e => e !== wer && istMonster(e)), P = sicherePlaetze();
  if (!P.length || !monster.length) return zufallsSpawn(new THREE.Vector3());
  const weit = P.map(q => Math.min(...monster.map(m => m.pos.distanceTo(q)))), best = weit.reduce((a, b) => Math.max(a, b), 0);
  const gute = P.filter((q, i) => weit[i] > best * 0.92);
  return gute[Math.floor(Math.random() * gute.length)].clone();
}
function jagdZurueck(e, start = false) {
  const p = weitWeg(e); e.jagdTot = 0; e.schutzT = JAGD_SCHUTZ;
  ereignis({ k: 'zurueck', wer: e.id, p: r3(p), st: start ? 1 : 0 });
  if (e.art === 'fremd') e.netzPos = p.clone();
}
const jagdMonster = () => +$('hunter').value || JAGD_MONSTER;
// 🤖 Wie viele Bots kommen dazu? (menschen = so viele echte Spieler sind schon da)
function botZahl(menschen, modus = spiel.modus) {
  if (modus === 'speedrun') return 0;   // ⚡ hier läuft Zischs Geist mit
  if (modus === 'basis') return ($('hunter').value === 'auto' ? 2 : +$('hunter').value) + MINEN_ZAHL;   // ⛏️ alle Bots sind Monster (dazu kommen die, die immer in der Mine herumlaufen)
  if (modus === 'seeker') return Math.max(0, SEEKER_SPIELER - menschen);
  if (modus === 'verwandlung') return VW.botZahl(menschen, +$('bots').value);
  if (modus === 'jagd') return Math.max(0, +$('affenZahl').value + jagdMonster() - menschen);
  return +$('bots').value;
}
function istMonster(e) { return spiel.modus !== 'frei' && e.lava; }
// 🧸 Beide Arme ab: Affen haben keine Beine, also kein Laufen, Springen, Klettern und Zappeln mehr
function armlos(e) { return !istMonster(e) && e.fehlt.has('armL') && e.fehlt.has('armR'); }
function festgehalten(e) { return e.schleim || e.netzT > 0 || e.zerrupftT > 0 || e.packT > 0 || !!e.gepacktVon || e.plattT > 0 || e.baFest > 0; }
function rotY(v, w) { const c = Math.cos(w), s = Math.sin(w); return hilfV.set(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }

// 👀 Kopf hoch/runter: p = Blick (+ = hoch). Beim Affen kommen alle Kopf-Teile (auch Hut und Brille) in eine Gruppe, die sich am Hals dreht
const HALS = 0.3;
function kopfKippen(m, p) {
  const u = m.userData; let k = u.kopfGruppe;
  if (!k) {
    if (u.monster) { m.traverse(o => { if (o.userData.istKopf) k = o; }); if (!k) return; }
    else { k = new THREE.Group(); k.position.y = HALS; k.userData.innen = new THREE.Group(); k.userData.innen.position.y = -HALS; k.add(k.userData.innen); m.add(k); }
    u.kopfGruppe = k;
  }
  if (!u.monster && u.kopfZahl !== m.children.length) {   // neu dazugekommen (z. B. ein Loch im Kopf)? Auch mitdrehen
    for (const c of [...m.children]) if (c.userData.t === 'kopf') k.userData.innen.add(c);
    u.kopfZahl = m.children.length;
  }
  if (u.muetze && u.muetze.parent === m) {   // 👮 Mütze sitzt auf dem Kopf
    const alt = k.rotation.clone(); k.rotation.set(0, 0, 0); m.updateMatrixWorld(true); k.attach(u.muetze); k.rotation.copy(alt);
  }
  k.rotation.x = -clamp(p, -1.1, 1.1) * 0.8;
}
const u0 = m => m.userData;
function modellUpdate(e, dt) {
  if (!e.modell) return;
  // Monster? Dann den Monster-Körper statt des Affen zeigen (🥞 solange er platt daliegt, bleibt er noch ein Affe)
  const monster = istMonster(e) && !(e.plattT > 0);
  if (monster && e.monster && e.monster.userData.typ !== monsterOk(e.monsterTyp)) { szene.remove(e.monster); e.monster = null; }
  if (monster && !e.monster) { e.monster = baueMonster(e.monsterTyp); szene.add(e.monster); }
  if (e.monster) {
    e.monster.visible = monster && !e.zerrupft;
    const mu = spiel.modus === 'raeuber', u = e.monster.userData;
    if (mu && !u.muetze) {   // 👮 Gendarmen-Mütze oben auf den Kopf
      u.muetze = baueMuetze(); u.muetze.position.set(...(MUETZE_ORT[u.typ] || [0, 1.0, 0])); e.monster.add(u.muetze);
    }
    if (u.muetze) u.muetze.visible = mu;
  }
  e.modell.visible = !monster && !e.zerrupft && !e.spiessVon;
  const m = monster ? e.monster : e.modell;
  if (e.schild.parent !== m) { if (e.schild.parent) e.schild.parent.remove(e.schild); m.add(e.schild); e.schild.position.y = monster ? m.userData.schildY || 1.2 : 1.15; }
  // Eingeschleimt: grüner Kokon
  if (e.schleim && !e.kokon) { e.kokon = new THREE.Mesh(KOKON_GEO, KOKON_MAT); szene.add(e.kokon); }
  if (e.netzT > 0 && !e.netzMesh) { e.netzMesh = new THREE.Mesh(KOKON_GEO, NETZ_MAT); szene.add(e.netzMesh); }
  if (e.netzMesh) { e.netzMesh.visible = e.netzT > 0 && e !== ich; e.netzMesh.position.copy(e.pos); }
  if (e.kokon) { e.kokon.visible = e.schleim && e !== ich && !e.zerrupft; e.kokon.position.copy(e.pos); e.kokon.scale.setScalar(1 + Math.sin(performance.now() / 300 + e.pos.x) * 0.04); }
  // 🌀 Weich drehen statt schlagartig
  if (e.ryVis === undefined) e.ryVis = e.ry;
  let dw = e.ry - e.ryVis; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
  e.ryVis += dw * (1 - Math.exp(-dt * 12)); const dreh = clamp(dw, -1.2, 1.2);
  // 🏀 Federn: in der Luft etwas gestreckt, beim Landen kurz zusammengedrückt (wie ein Gummiball)
  const vyVis = dt > 0 && e.letztY !== undefined ? (e.pos.y - e.letztY) / dt : 0;
  e.letztY = e.pos.y;
  e.sq = e.sq || 0; e.sqV = e.sqV || 0;
  if ((e.vyAlt || 0) < -2.5 && vyVis > -0.8) e.sqV -= Math.min(5, -(e.vyAlt) * 0.9);   // gerade gelandet → zusammendrücken
  if ((e.vyAlt || 0) < -6 && vyVis > -0.8 && !e.zerrupft) {   // 🔊 dumpfer Aufprall bei harter Landung
    const d = e === ich ? 0 : e.pos.distanceTo(kamera.position);
    if (d < 18) SFX.landen(clamp((-e.vyAlt - 5) / 10, 0.2, 0.9) * (1 - d / 20) * (monster && istFaul(e) ? 0.35 : 1));
  }
  if (Math.abs(e.vyAlt || 0) < 0.8 && vyVis > 2.5 && !e.klettern) e.sqV += Math.min(3, vyVis * 0.45);   // Absprung → strecken
  e.vyAlt = vyVis;
  const sqZiel = Math.abs(vyVis) > 0.8 && !e.klettern ? clamp(Math.abs(vyVis) * 0.012, 0, 0.1) : 0;
  e.sqV += ((sqZiel - e.sq) * 120 - e.sqV * 10) * dt;
  e.sq = clamp(e.sq + e.sqV * dt, -0.28, 0.15);
  m.position.copy(e.pos);
  m.position.y += Math.min(0, e.sq) * 0.35;   // beim Zusammendrücken etwas tiefer
  m.rotation.y = e.ryVis + Math.PI;
  const gehalten = !!e.gepacktVon || e.plattT > 0 || !!e.packOpfer || e.schleim;
  const A = ANI.koerper(e, m, dt, gehalten, dreh), hauP = u0(m).monster && !istKnochen(e) && !e.packOpfer ? ANI.schlag(e.schwungT) : 0;
  if (hauP) m.rotation.y -= hauP * 0.35;   // 🪓 der ganze Körper dreht sich beim Schlag mit
  const leanZ = m.rotation.z;
  if (m.userData.basisScale === undefined) m.userData.basisScale = m.scale.x;
  const b = m.userData.basisScale * grVon(e);
  const luft = e.zerrupft ? 0 : ANI.atem(A, dt), sq = e.sq + luft;   // 🌬️ atmen
  m.scale.set(b * (1 - sq * 0.5), b * (1 + sq), b * (1 - sq * 0.5));
  const plattK = e.plattT > 0 ? clamp((PLATT_ZEIT - e.plattT) / 0.07, 0, 1) * clamp(e.plattT / 0.2, 0, 1) : 0;
  if (plattK > 0) {   // 🥞 platt gehauen: ganz flach und breit, liegt auf dem Boden
    const sy = 1 - plattK * 0.9, sb = 1 + plattK * 0.8;
    m.scale.set(b * sb, b * sy, b * sb);
    m.position.y = e.pos.y + plattK * (-R + 0.49 * sy) * grVon(e) + Math.sin(performance.now() / 60) * 0.004;
  }
  m.updateMatrixWorld();
  const u = m.userData;
  // 💪 Jeder Arm greift nach der Hand auf SEINER Seite – so kreuzen sich die Arme nie
  // (Arm 0 sitzt bei Modell-x < 0, Arm 1 bei x > 0)
  const ziele = [0, 1].map(i => m.worldToLocal(e === ich ? e.haende[i].clone() : ANI.handWeich(e, i, dt, new THREE.Vector3())));
  if (ziele[0].x > ziele[1].x) ziele.reverse();
  if (u.monster && istKnochen(e) && e.schwungT > 0) {   // 🦴 zustechen: Arm nach vorne (Modell-Arm 0 = rechte Hand)
    const z = ziele[e.stichHand ? 0 : 1], q = Math.sin((1 - e.schwungT / 0.35) * Math.PI); z.lerp(zV.set(e.stichHand ? -0.2 : 0.2, 0.15, 1.1), q);
  }
  if (hauP) ANI.schlagArm(hauP, u.maxArm || 1.1, 1, ziele[1]);
  else if (u.monster && e.art === 'bot' && !e.klettern && !e.packOpfer) {   // 🧟 Beute ganz nah: Arme gierig nach vorne strecken
    const z = istMonster(e) && e.ziel2, nah = z && !z.zerrupft ? clamp((4.5 - z.pos.distanceTo(e.pos)) / 2.5, 0, 1) : 0;
    e.gier = (e.gier || 0) + (nah - (e.gier || 0)) * (1 - Math.exp(-dt * 6));
    if (e.gier > 0.02) for (const i of [0, 1]) ziele[i].lerp(zV.set((i ? 1 : -1) * 0.3, 0.25 + Math.sin(A.uhr * 9 + i * 2) * 0.12, 0.95).multiplyScalar(u.maxArm || 1.1), e.gier * 0.75);
  }
  if (plattK > 0.3) { ziele[0].set(-0.72, -0.3, 0.12); ziele[1].set(0.72, -0.3, 0.12); }   // 🥞 Arme liegen platt zur Seite
  for (let i = 0; i < 2; i++) armSetzen(u.arme[i], u.haende[i], u.monster ? u.schulter[i] : SCHULTER[i], ziele[i], u.maxArm || 1.1);
  if (!u.monster) for (let i = 0; i < 2; i++) ANI.finger(u.haende[i], e.klettern || e.packT > 0 ? 0.85 : (e.aHand && e.aHand[i].los > 0.15) ? 0 : e.boden ? 0.08 : 0.4, dt);   // ✋ greifen / öffnen
  // 🗣️ Mund bewegt sich beim Sprechen (e.redeP kommt aus dem Sprachchat, 0 = still … 1 = laut)
  e.redeP = (e.redeP || 0) * Math.exp(-dt * 9);
  {
    const ziel = e.redeP > 0.06 ? clamp(0.25 + e.redeP * (0.75 + Math.sin(performance.now() / 55 + e.pos.x) * 0.35), 0.15, 1) : 0;
    u.mundP = (u.mundP || 0) + (ziel - (u.mundP || 0)) * (1 - Math.exp(-dt * 26));
  }
  if (u.augen) {
    // 😱 Angst: Der Affe redet und ein Hunter steht daneben → die Augen quellen raus, Brauen hoch, er zittert
    let nah = false;
    if (e.redeP > 0.06 && !e.lava && !(e.plattT > 0)) for (const o of affen.values()) if (o.lava && o !== e && o.pos.distanceToSquared(e.pos) < ANGST_R * ANGST_R) { nah = true; break; }
    u.angstT = nah ? 0.6 : (u.angstT || 0) - dt;   // bleibt kurz, auch in Sprechpausen
    const az = u.angstT > 0 ? 1 : 0;
    u.angstV = (u.angstV || 0) + ((az - (u.angstP || 0)) * 260 - (u.angstV || 0) * 14) * dt;   // federt raus (kleines "Boing")
    u.angstP = clamp((u.angstP || 0) + u.angstV * dt, 0, 1.35);
    const a = u.angstP, zit = a > 0.05 ? Math.sin(performance.now() / 22 + e.pos.z) * 0.006 * a : 0;
    for (const g of u.augen) {
      const raus = a * ({ weiss: 0.1, iris: 0.2, pupille: 0.21, glanz: 0.215 })[g.art], gr = g.art === 'weiss' ? 1 + a * 0.45 : g.art === 'pupille' ? 1 - a * 0.45 : g.art === 'iris' ? 1 + a * 0.15 : 1 + a * 0.4;
      const guck = g.art === 'iris' || g.art === 'pupille' ? clamp(A.k || 0, -1, 1) * 0.016 : 0;   // 👀 Pupillen schauen mit
      g.m.position.set(g.p.x * (1 + a * 0.25) + zit + guck, g.p.y + a * 0.03, g.p.z + raus);
      g.m.scale.set(g.s.x * gr, g.s.y * gr, g.s.z * (g.art === 'weiss' ? 1 + a * 1.6 : 1));
    }
    for (const b of u.brauen) { b.m.position.y = b.y + a * 0.085; b.m.rotation.z = b.r - b.sx * a * 0.55; }
    if (a > 0.05) { m.position.x += zit * 2.5; m.rotation.z = leanZ + zit * 4; u.blinzel = Math.max(u.blinzel, 0.5); }
  }
  if (u.mundAuf) {
    const auf = u.mundP > 0.05;
    u.mundAuf.visible = auf; u.zunge.visible = auf && u.mundP > 0.45; u.mund.visible = !auf;
    if (auf) { u.mundAuf.scale.set(0.055 + u.mundP * 0.02, 0.015 + u.mundP * 0.055, 0.02); u.mundAuf.position.y = 0.42 - u.mundP * 0.025; }
    if (u.angstP > 0.3) { u.mundAuf.visible = true; u.mund.visible = false; u.zunge.visible = false; u.mundAuf.scale.set(0.085, 0.03 + Math.abs(Math.sin(performance.now() / 45)) * 0.025, 0.02); u.mundAuf.position.y = 0.4; }   // 😬 zitternder Angst-Mund
  }
  if (u.lider) {   // 😉 blinzeln + 🐒 Schwanz wedeln
    u.blinzel -= dt;
    for (const l of u.lider) { l.visible = u.blinzel < 0; l.userData.sy ??= l.scale.y; if (l.visible) l.scale.y = l.userData.sy * (0.25 + 0.75 * Math.sin(clamp(-u.blinzel / 0.17, 0, 1) * Math.PI)); }
    if (u.blinzel < -0.17) u.blinzel = Math.random() < 0.2 ? 0.09 : 1.8 + Math.random() * 3.5;   // manchmal doppelt blinzeln
    ANI.schwanz(u.schwanz, A, dreh, dt);
  }
  if (u.monster) {
    u.uhr = (u.uhr ?? Math.random() * 30) + dt * (1 + (e.gier || 0) * 1.3);   // aufgeregt = schneller
    if (istFaul(e)) { const o = e.packOpfer && affen.get(e.packOpfer); u.beiss = e.beissT > 0 ? 1 - e.beissT / BISS_ZEIT : (o && o.gebissen) || (e.packT > 0 && e.packT < FAUL_PACK * 0.6) ? 2 : null; }
    u.wackel(u.uhr, Math.max(u.mundP || 0, (e.gier || 0) * (0.55 + Math.sin(u.uhr * 7) * 0.25), Math.max(0, hauP) * 0.8));   // 👹 Maul auf beim Jagen und Zuschlagen
    if (!u.waffe || u.waffe.userData.typ !== waffeOk(e.waffe)) { if (u.waffe) u.haende[1].remove(u.waffe); u.waffe = baueWaffe(waffeOk(e.waffe)); u.haende[1].add(u.waffe);
      if (u.waffeL) { u.haende[0].remove(u.waffeL); u.waffeL = null; }
      if (beideHaende(waffeOk(e.waffe))) { u.waffeL = baueWaffe(waffeOk(e.waffe)); u.haende[0].add(u.waffeL); } }
    if (u.waffeL) { waffeAnimieren(u.waffeL, e.schwungT, false, performance.now() / 1000); if (istKnochen(e)) { zinkenSetzen(u.waffeL, e.mzA ?? 0); zinkenSetzen(u.waffe, e.mzA ?? 0); } }
    if (e.spiess) for (const sp of e.spiess) { const w = sp.h === 1 && u.waffeL ? u.waffeL : u.waffe; if (sp.g.parent !== w) w.add(sp.g); }   // 🍢 aufgespießte Plüschaffen bleiben auf der Säge
    waffeAnimieren(u.waffe, e.schwungT, e.turboT > 0 || (e.zupfTeil && istBohrer(e)), performance.now() / 1000);
    if (u.waffe.userData.mz) mzSetzen(u.waffe, e.mzA ?? 0);
  }
  // Bots schauen zu dem, den sie jagen
  if (e.art === 'bot' && (!netz.aktiv || netz.host)) { const z = istMonster(e) && e.ziel2; e.nick = z ? clamp(Math.atan2(z.pos.y - e.pos.y, Math.max(1, Math.hypot(z.pos.x - e.pos.x, z.pos.z - e.pos.z))), -1, 1) : 0; }
  e.nickVis = (e.nickVis || 0) + ((plattK > 0 ? 0 : e.nick || 0) - (e.nickVis || 0)) * (1 - Math.exp(-dt * 14));
  kopfKippen(m, e.nickVis);
  if (u.kopfGruppe) {   // 👀 Kopf dreht sich mit und gleicht das Neigen vom Körper aus
    const w = ANI.blick(e, m, A, dt, affen.values(), dreh, e.art === 'bot' && !gehalten), k = u.kopfGruppe;
    k.rotation.y = (u.monster ? k.rotation.y * (1 - Math.min(1, Math.abs(w) * 2)) : 0) + w * 0.8;
    if (istSandbox() || k.userData.gr0) { k.userData.gr0 ??= k.scale.x; k.scale.setScalar(k.userData.gr0 * (istSandbox() ? sb.kopf : 1)); }   // 🎈 Kopfgröße
    k.rotation.x -= A.n * 0.7; if (!u.monster) k.rotation.z = -leanZ * 0.6 + Math.sin(A.uhr * 0.9) * 0.05 * A.ruhe;
  }
}

// ---------------------------------------------------------------------
//  🙋 Ich: Kamera, Hände, Bewegung
// ---------------------------------------------------------------------
let gier = 0, nick = -0.2;
const tasten = new Set();
const hand = [0, 1].map(i => ({ seite: i ? 1 : -1, gedrueckt: false, fest: false, anker: new THREE.Vector3(), d: 1, pauseT: 0, art: 'gras' }));
const verlauf = [];   // letzte Positionen → Schwung-Geschwindigkeit
const strahl = new THREE.Raycaster();
strahl.camera = kamera;   // nötig, falls der Strahl ein Namensschild (Sprite) trifft

// Hände in der Ich-Sicht
const ichFell = new THREE.MeshStandardMaterial({ color: '#8a5a32', map: FELL_TEX, roughness: 1 });
const ichHaut = new THREE.MeshStandardMaterial({ color: HAUT, roughness: 0.8 });
const ichArmGeo = new THREE.CylinderGeometry(0.06, 0.08, 1, 10); ichArmGeo.translate(0, 0.5, 0);
const ichArme = [0, 1].map(() => { const m = new THREE.Mesh(ichArmGeo, ichFell); m.frustumCulled = false; szene.add(m); return m; });
const ichHaende = [0, 1].map(() => {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), ichHaut); ball.scale.set(1, 0.8, 1.1); g.add(ball);
  for (let f = 0; f < 3; f++) { const fi = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.07, 4, 6), ichHaut); fi.position.set((f - 1) * 0.045, -0.02, -0.1); fi.rotation.x = Math.PI / 2; g.add(fi); }
  g.userData.faust = [...g.children];
  const krallen = new THREE.Group(); krallen.visible = false; g.add(krallen);
  for (let f = 0; f < 3; f++) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 5), new THREE.MeshStandardMaterial({ color: 0x1c241f })); k.position.set((f - 1) * 0.045, -0.02, -0.19); k.rotation.x = -Math.PI / 2; krallen.add(k); }
  g.userData.krallen = krallen;
  szene.add(g); return g;
});
let ichWaffe = null, ichWaffeL = null;   // L = linke Hand (nur 🦴 Knochen-Spieße)
const ICH_STAHL = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.3 });
function ichArmeFarbe() {
  if (!ich) return;
  const monster = istMonster(ich);
  const farbe = monster ? MONSTER[monsterOk(ich.monsterTyp)].arm : null;
  const fm = fellMuster(ich.ko);
  const zi = !monster && srAn();   // ⚡ Zisch
  ichFell.color.set(monster ? farbe : zi ? '#12c9bd' : (fm.farbe ?? ich.farbe));
  if (ichFell.map !== (monster || zi ? FELL_TEX : fm.map || FELL_TEX)) { ichFell.map = monster || zi ? FELL_TEX : fm.map || FELL_TEX; ichFell.needsUpdate = true; }
  ichHaut.color.set(monster ? new THREE.Color(farbe).multiplyScalar(0.8) : zi ? 0x36425e : HAUT);
  ichHaende.forEach(h => { let b = h.userData.zischBand; if (zi && !b) { b = h.userData.zischBand = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 8, 28), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xff8a1a, emissiveIntensity: 1.4 })); b.position.set(0, 0.01, 0.05); b.frustumCulled = false; h.add(b); } if (b) b.visible = zi; });   // ⚡ Leucht-Armband
  const bohrArm = monster && armWaffe(ich);   // 🌀 Schrotti / 🦾 Cyborg: rechts keine Hand, nur die Waffe
  const cyb = monster && istCyborg(ich);
  ichArme[1].material = cyb ? ICH_STAHL : ichFell;   // 🦾 dünner Eisenstab-Arm
  ichHaende.forEach((h, i) => { h.userData.krallen.visible = monster && !(bohrArm && i === 1); for (const f of h.userData.faust) f.visible = !(bohrArm && i === 1); });
  if (!ichWaffe || ichWaffe.userData.typ !== waffeOk(ich.waffe)) {
    if (ichWaffe) ichHaende[1].remove(ichWaffe);
    ichWaffe = baueWaffe(waffeOk(ich.waffe)); ichWaffe.scale.setScalar(ich.waffe === 'robohand' ? 1.9 : ich.waffe === 'dolch' ? 1.1 : ich.waffe === 'hammer' ? 0.62 : 0.8);
    ichWaffe.traverse(o => { o.frustumCulled = false; });
    ichHaende[1].add(ichWaffe);
    if (ichWaffeL) { ichHaende[0].remove(ichWaffeL); ichWaffeL = null; }
    if (beideHaende(waffeOk(ich.waffe))) { ichWaffeL = baueWaffe(waffeOk(ich.waffe)); ichWaffeL.scale.setScalar(0.8); ichWaffeL.traverse(o => { o.frustumCulled = false; }); ichHaende[0].add(ichWaffeL); }
  }
  ichWaffe.visible = monster; if (ichWaffeL) ichWaffeL.visible = monster;
}
function handRichtung(seite, ziel) {
  if (vr.an) {   // 🥽 in VR zeigt die echte Hand, wohin du greifst
    ziel.subVectors(vr.handW[seite > 0 ? 1 : 0], kamera.position);
    if (ziel.lengthSq() > 0.0004) return ziel.normalize();
  }
  return ziel.set(seite * 0.2, -0.12, -1).normalize().applyQuaternion(kamera.quaternion);
}

// ---------------------------------------------------------------------
//  🥽 VR (WebXR): Klettern mit den echten Händen
// ---------------------------------------------------------------------
// Hand gegen eine Wand / den Boden drücken = festhalten. Hand wegziehen → der Körper rutscht mit.
// Grip-Taste = packen (als Monster), Trigger rechts = Waffe, Stick links = gehen, Stick rechts = drehen.
const VR_ARM = 1.35;   // Affenarme sind länger als deine echten Arme
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
const vrRig = new THREE.Group(); szene.add(vrRig);
const vrKamera = new THREE.PerspectiveCamera(80, 1, 0.05, 300); vrRig.add(vrKamera);
const vrYawQ = new THREE.Quaternion(), vrE = new THREE.Euler(0, 0, 0, 'YXZ'), vrV = new THREE.Vector3(), vrV2 = new THREE.Vector3();

async function vrStarten() {
  if (vr.sitzung) return;
  if (!navigator.xr) { alert('🥽 Dieser Browser kann kein VR. Öffne das Spiel im Browser deiner VR-Brille (z. B. Meta Quest Browser).'); return; }
  let s;
  try { s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor'] }); }
  catch (e) { alert('🥽 VR konnte nicht starten: ' + e.message); return; }
  audio();
  try { renderer.xr.setFoveation(1); } catch (e) { /* egal */ }
  await renderer.xr.setSession(s);
  vr.sitzung = s; vr.basis = renderer.xr.getReferenceSpace(); vr.an = true; vr.kopfAlt = null; vr.yaw = gier;
  vr.handAlt = [null, null]; vr.handRoh = [null, null];
  s.addEventListener('end', vrEnde);
  if (document.pointerLockElement) document.exitPointerLock();
  if (!spiel.laeuft) offlineStarten(true);   // gleich in die 3D-Lobby
  $('pause').hidden = true;
  sonne.castShadow = false;
  vrTafel.m.visible = true;
  meldung('🥽 VR!<br><small>Hände gegen Wand oder Boden drücken und wegschieben = klettern</small>', '#8fe0ff', 4);
}
function vrEnde() {
  vr.an = false; vr.sitzung = null; vr.basis = null;
  for (const h of hand) { h.gedrueckt = false; h.fest = false; }
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyV', 'Space']) tasten.delete(k);
  vrTafel.m.visible = false;
  stimmungSetzen(nachtAn);
  if (spiel.laeuft) $('pause').hidden = false;
}
function vrTaste(code, an) {   // Stick → WASD (nur bei Änderung, damit die Tastatur nicht gestört wird)
  if (vr.stick[code] === an) return;
  vr.stick[code] = an;
  if (an) tasten.add(code); else tasten.delete(code);
}
// Kopf, Controller und Knöpfe aus der Brille lesen (jedes Bild)
function vrLesen() {
  const f = renderer.xr.getFrame();
  if (!f || !vr.basis || !vr.sitzung) return;
  const pose = f.getViewerPose(vr.basis);
  if (pose) { const t = pose.transform; vr.kopf.set(t.position.x, t.position.y, t.position.z); vr.kopfQ.set(t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w); }
  for (const src of vr.sitzung.inputSources) {
    const i = src.handedness === 'left' ? 0 : src.handedness === 'right' ? 1 : -1;
    if (i < 0) continue;
    const c = vr.ctrl[i];
    const gp = src.gripSpace && f.getPose(src.gripSpace, vr.basis);
    if (gp) { const t = gp.transform; c.p.set(t.position.x, t.position.y, t.position.z); c.q.set(t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w); c.da = true; }
    const pad = src.gamepad; if (!pad) continue;
    const b = k => !!(pad.buttons[k] && pad.buttons[k].pressed);
    const neu = { trigger: b(0), grip: b(1), a: b(4), b: b(5), stick: b(3) }, alt = c.knopf;
    hand[i].gedrueckt = neu.grip;   // ✊ Grip = packen (Monster) – geklettert wird durch Berühren
    if (((neu.grip && !alt.grip) || (neu.trigger && !alt.trigger)) && ich && ich.gepacktVon) packWunsch('zappeln');
    if (i === 1 && neu.trigger && !alt.trigger) waffeAusloesen();
    if (i === 0 && neu.trigger && !alt.trigger && ich && istMz(ich) && istMonster(ich)) waffeSpezial();   // 🥽 linker Trigger = F               // 🪓 rechter Trigger = R
    if (i === 1 && neu.a !== !!alt.a) { if (neu.a) tasten.add('Space'); else tasten.delete('Space'); }   // A = hüpfen / Wandsprung
    if (neu.stick && !alt.stick && VW.an()) VW.taste();   // 🎭 Stick reindrücken = T
    if (i === 0 && neu.a && !alt.a) voiceMikroHolen();                          // X halten = sprechen
    if (i === 0 && neu.a !== !!alt.a) vrTaste('KeyV', neu.a);
    if (i === 0 && neu.b && !alt.b) { musikUmschalten(); meldung(MUSIK.an ? '🎵 Musik an' : '🔇 Musik aus', '#fff', 1); }   // Y = Musik
    if (i === 1 && neu.b && !alt.b && spiel.laeuft && !karte.lobby && !(netz.aktiv && !netz.host)) lobbyBetreten();      // B = zur Lobby
    const ax = pad.axes || [], x = ax.length > 2 ? ax[2] : ax[0] || 0, y = ax.length > 3 ? ax[3] : ax[1] || 0;
    if (i === 0) { vrTaste('KeyW', y < -0.5); vrTaste('KeyS', y > 0.5); vrTaste('KeyA', x < -0.5); vrTaste('KeyD', x > 0.5); }
    else if (Math.abs(x) > 0.7) { if (!vr.drehSperre) { vr.yaw -= Math.sign(x) * Math.PI / 6; vr.drehSperre = true; } }   // ↪️ 30° drehen
    else if (Math.abs(x) < 0.3) vr.drehSperre = false;
    c.knopf = neu;
  }
}
// Kamera = mein Affenkopf, die Brille dreht ihn. Echtes Herumlaufen im Zimmer bewegt den Affen mit.
function vrKopf(e) {
  vrYawQ.setFromAxisAngle(OBEN, vr.yaw);
  if (vr.kopfAlt && !festgehalten(e)) {
    const d = vrV.subVectors(vr.kopf, vr.kopfAlt).applyQuaternion(vrYawQ);
    if (Math.hypot(d.x, d.z) < 0.5) schieben(e.pos, e.vel, d.x, 0, d.z);
  }
  (vr.kopfAlt ||= new THREE.Vector3()).copy(vr.kopf);
  vrKameraSetzen(e);
}
function vrKameraSetzen(e) {
  vrYawQ.setFromAxisAngle(OBEN, vr.yaw);
  kamera.position.set(e.pos.x, e.pos.y + augeH, e.pos.z);
  kamera.quaternion.copy(vrYawQ).multiply(vr.kopfQ);
  kamera.updateMatrixWorld();
  vrE.setFromQuaternion(kamera.quaternion, 'YXZ');
  gier = vrE.y; nick = clamp(vrE.x, -1.55, 1.55); e.ry = gier;
  // Die Brille sitzt im Rig: Rig so hinstellen, dass dein echter Kopf genau im Affenkopf ist
  vrRig.quaternion.copy(vrYawQ);
  vrRig.position.copy(kamera.position).sub(vrV.copy(vr.kopf).applyQuaternion(vrYawQ));
  vrRig.updateMatrixWorld(true);
  for (let i = 0; i < 2; i++) {
    const c = vr.ctrl[i];
    if (!c.da) { vr.handW[i].copy(kamera.localToWorld(vrV.set(i ? 0.3 : -0.3, -0.35, -0.4))); vr.handQ[i].copy(kamera.quaternion); continue; }
    vr.handW[i].copy(kamera.position).add(vrV.subVectors(c.p, vr.kopf).multiplyScalar(VR_ARM).applyQuaternion(vrYawQ));
    vr.handQ[i].copy(vrYawQ).multiply(c.q).multiply(VR_HAND_DREH);
  }
  // ↔️ Reißen in VR: kräftig mit der Hand rucken (statt Maus)
  if (ichZupf && !ichZupf.ritz && !ichZupf.loch && vr.handRoh[ichZupf.h]) {
    const d = vrV.subVectors(vr.handW[ichZupf.h], vr.handRoh[ichZupf.h]);
    const r = vrV2.set(1, 0, 0).applyQuaternion(kamera.quaternion);
    ichZupf.zug.x = clamp(ichZupf.zug.x + d.dot(r) * 2.4, -1.2, 1.2);
    r.set(0, 1, 0).applyQuaternion(kamera.quaternion);
    ichZupf.zug.y = clamp(ichZupf.zug.y + d.dot(r) * 2.4, -1.2, 1.2);
  }
  for (let i = 0; i < 2; i++) (vr.handRoh[i] ||= new THREE.Vector3()).copy(vr.handW[i]);
}
const VR_HAND_DREH = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.5);   // Handfläche schaut eher nach vorne/unten
// 🦍 Gorilla-artig klettern: Hand trifft Oberfläche → fest. Gibt die gewünschte Augenposition zurück (oder null).
function vrKlettern(e, i, h, ziel) {
  const p = vr.handW[i], alt = vr.handAlt[i];
  if (!h.fest && alt && h.pauseT <= 0) {
    const d = vrV.subVectors(p, alt), l = d.length();
    let treffer = null;
    if (l > 1e-4) {
      strahl.set(alt, d.multiplyScalar(1 / l)); strahl.far = l + 0.06;   // + Handgröße
      treffer = strahl.intersectObjects(FASSBAR, false)[0];
    }
    if (treffer) {
      h.fest = true; h.anker.copy(treffer.point);
      if (treffer.face) vr.normale[i].copy(treffer.face.normal).transformDirection(treffer.object.matrixWorld); else vr.normale[i].copy(d).negate();
      if (vr.normale[i].dot(d) > 0) vr.normale[i].negate();
      h.art = treffer.object.userData.art || 'gras';
    } else if (inWand(p) && !inWand(alt)) {   // unsichtbare Kollisionskiste / Boden
      h.fest = true; h.anker.copy(alt); vr.normale[i].subVectors(alt, p).normalize(); h.art = 'gras';
    }
    if (h.fest) { SFX.tap(h.art, Math.max(0.6, e.vel.length() / 3 + l * 20)); laermMachen(e, 0.08 + e.vel.length() / 25); }
  }
  if (!h.fest) return false;
  const weg = vrV.subVectors(p, h.anker);
  if (weg.dot(vr.normale[i]) > 0.05 || weg.length() > 0.8) { h.fest = false; h.pauseT = 0.08; return false; }   // Hand von der Wand weggezogen → loslassen
  ziel.add(vrV2.set(e.pos.x - weg.x, e.pos.y + augeH - weg.y, e.pos.z - weg.z));
  return true;
}

// 🥽 Anzeige in der Brille (die HTML-Anzeige sieht man in VR nicht)
const vrTafel = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 384;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.27), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.position.set(0, -0.3, -0.85); m.rotation.x = -0.3; m.visible = false;
  vrKamera.add(m);
  return { c, tex, m, text: '' };
})();
function vrTafelUpdate() {
  if (!vr.an) return;
  const ml = $('meldung'), mt = +ml.style.opacity > 0 ? ml.innerHTML.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&') : '';
  const zeilen = [$('hudModus').textContent + '   ' + $('hudZeit').textContent, $('hudInfo').textContent, $('zielTeil').textContent];
  const text = mt + '|' + zeilen.join('|');
  if (text === vrTafel.text) return;
  vrTafel.text = text;
  const g = vrTafel.c.getContext('2d'), W = vrTafel.c.width, H = vrTafel.c.height;
  g.clearRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'top';
  const umbrechen = (t, font, max) => { g.font = font; if (window.Sprache) t = Sprache.T(t); const out = []; for (const absatz of t.split('\n')) { let z = ''; for (const w of absatz.split(' ')) { const v = z ? z + ' ' + w : w; if (g.measureText(v).width > max && z) { out.push(z); z = w; } else z = v; } if (z) out.push(z); } return out; };
  let y = 8;
  if (mt) {
    const zs = umbrechen(mt, 'bold 40px sans-serif', W - 60);
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(10, y, W - 20, zs.length * 48 + 16);
    g.fillStyle = ml.style.color || '#fff'; zs.forEach((z, k) => g.fillText(z, W / 2, y + 10 + k * 48)); y += zs.length * 48 + 28;
  }
  const hs = zeilen.filter(Boolean).flatMap(z => umbrechen(z, '28px sans-serif', W - 60)).slice(0, Math.max(1, Math.floor((H - y - 10) / 34)));
  if (hs.length) {
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(10, y, W - 20, hs.length * 34 + 12);
    g.font = '28px sans-serif'; g.fillStyle = '#fff'; hs.forEach((z, k) => g.fillText(z, W / 2, y + 8 + k * 34));
  }
  vrTafel.tex.needsUpdate = true;
}
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();

// 🏃 Wall-Run: schnell an einer Wand entlang springen → man läuft an der Wand!
const WR = { MAX: 1.7, MIN_TEMPO: 3.4, an: null, cool: 0, roll: 0, tipp: false, klapsT: 0 };
let wrRollZiel = 0;
function wallRunStart(e, nx, nz) {
  const tx = e.vel.x - nx * (e.vel.x * nx + e.vel.z * nz), tz = e.vel.z - nz * (e.vel.x * nx + e.vel.z * nz);
  const tl = Math.hypot(tx, tz);
  if (tl < WR.MIN_TEMPO || e.geworfenT > 0) return false;   // 🤾 geworfen: kein Wall-Run, sondern KLATSCH an die Wand
  WR.an = { nx, nz, tx: tx / tl, tz: tz / tl, t: 0, weg: 0, tempo: Math.max(tl, 6) };
  e.vel.y = Math.max(e.vel.y, 2.2);
  SFX.tap('holz', 2); if (e === ich) AUFG.tat('wandlauf');
  if (!WR.tipp) { WR.tipp = true; meldung('🏃 WALL-RUN!<br><small>Leertaste = Wandsprung · W = schneller</small>', '#8fe0ff', 2); }
  return true;
}
function wallRunEnde(cool = 0.35) { WR.an = null; WR.cool = cool; }
function ichBewegen(dt) {
  const e = ich, G = grVon(e); e.nick = nick;
  // Kamera kippt beim Wall-Run leicht von der Wand weg
  WR.roll += (wrRollZiel - WR.roll) * (1 - Math.exp(-dt * 8));
  // 👹 Als Hunter sitzt die Kamera höher (im Kopf vom großen Monster) – außer die Decke ist zu niedrig
  let augeZiel = (istMonster(e) ? AUGE_MONSTER : AUGE) * G;
  while (augeZiel > AUGE * G && inWand(tmpC.set(e.pos.x, e.pos.y + augeZiel + 0.12, e.pos.z))) augeZiel -= 0.1;
  augeH += ((e.plattT > 0 ? -0.22 * G : Math.max(AUGE * G, augeZiel)) - augeH) * (1 - Math.exp(-dt * (e.plattT > 0 ? 22 : 10)));   // 🥞 platt: ich schaue vom Boden aus
  if (vr.an) vrKopf(e);
  else {
    kamera.rotation.set(nick, gier, WR.roll, 'YXZ');
    kamera.position.set(e.pos.x, e.pos.y + augeH, e.pos.z);
    kamera.updateMatrixWorld();
    e.ry = gier;
  }

  // 1) Hände greifen?
  let festAnzahl = 0;
  const ziel = tmpC.set(0, 0, 0);
  const monster = istMonster(e);
  const reich = (monster ? MONSTER[monsterOk(e.monsterTyp)].reich : REICH) * G;
  const turbo = monster && e.turboT > 0;
  const langsam = e.langsamT > 0, bremse = spiessBremse(e);
  for (const h of hand) {
    h.pauseT -= dt;
    const hi = h.seite > 0 ? 1 : 0;
    if (e.fehlt.has(hi ? 'armR' : 'armL') && !monster) { h.fest = false; continue; }
    if (vr.an && festgehalten(e)) { h.fest = false; continue; }   // Arm ab → diese Hand kann nicht greifen
    // ✊ Packen und Reißen (nur als Monster)
    if (ichPack && hi === ichPack.h && istFaul(e)) {   // 🧟 loslassen = zu mir ranziehen (er bleibt in der Hand!) · nochmal drücken = Arm nach vorne
      if (!h.gedrueckt) ichPack.zu = true;
      else if (ichPack.zu && !(ichZupf && ichZupf.raus)) {
        h.packVersuch = true;
        if (ichZupf && ichZupf.biss) ichZupf.raus = true;   // Zähne halten den Kopf, der Arm drückt den Körper weg → ab!
        else if (!ichPack.los) { ichPack.los = true; packWunsch('los'); }
      }
      h.fest = false; continue;
    }
    if (ichPack && hi === ichPack.h) { if (!h.gedrueckt) { packWunsch('los'); ichPack = null; ichZupf = null; } h.fest = false; continue; }
    if (ichZupf && hi === ichZupf.h && !ichZupf.biss) { if (!h.gedrueckt) { packWunsch('zupf', { teil: null }); ichZupf = null; } h.fest = false; continue; }
    if (KP.hand(hi, h, monster && !ichPack && !festgehalten(e) && !h.fest && !h.packVersuch && !((kannGreifen(e) || istKnochen(e)) && h.gedrueckt && affeImGriff(handRichtung(h.seite, tmpA), reich)))) { h.fest = false; continue; }   // 🧸 mit Körpern spielen
    if (h.packVersuch) { if (!h.gedrueckt) h.packVersuch = false; else { h.fest = false; continue; } }
    if ((!h.gedrueckt && !vr.an) || festgehalten(e)) { h.fest = false; continue; }
    if (monster && hi === 1 && waffeOk(e.waffe) === 'hammer' && !ichPack) { h.fest = false; continue; }   // 🔨 in der rechten Hand steckt der Hammer → damit kann man nicht klettern (nur ausstrecken)
    const dir = handRichtung(h.seite, tmpA);
    if (monster && istKnochen(e) && waffeBereit(e) && !spiessVoll(e, hi) && h.gedrueckt && !h.fest && spiel.phase === 'laeuft') {   // 🦴 Affe vor der Hand? Zustechen statt festhalten
      const opfer = affeImGriff(dir, 1.5);
      if (opfer) { if (knochenStich(hi, opfer)) h.packVersuch = true; h.fest = false; continue; }   // noch Pause? Taste halten, dann sticht er gleich
    }
    if (monster && kannGreifen(e) && h.gedrueckt && !h.fest && spiel.phase === 'laeuft') {
      if (!ichPack && (!nurLinks(e) || hi === 0)) {   // Schrotti, Cyborg, Moderbart, Hammertimer packen nur mit LINKS
        const opfer = affeImGriff(dir, reich);
        if (opfer) { h.packVersuch = true; packWunsch('packen', { wer: opfer.id, h: hi }); continue; }
      } else if (ichPack && istFaul(e)) {   // 🧟 kann NICHT mit der Hand reißen – mit der freien Hand kann er weiterklettern
      } else if (ichPack && !ichZupf && (istCyborg(e) || istHammer(e))) {   // 🦾 Cyborg / 🔨 Hammertimer: auf den gehaltenen Affen hauen
        h.packVersuch = true; cyborgSchlag(); continue;
      } else if (ichPack && !ichZupf && istMz(e) && waffeBereit(e)) {   // ✏️ Schrotti / Moderbart: frei ritzen + bohren, wo das Fadenkreuz ist
        ichZupf = { h: hi, ritz: true, teil: null, zug: new THREE.Vector2(), gesendet: false, bohr: 0, bleib: 0 }; SFX.tap('holz', 1); continue;
      } else if (ichPack && !ichZupf) {
        const teil = teilImGriff(kamera.getWorldDirection(tmpB));   // was ist im Fadenkreuz?
        if (teil) { ichZupf = { h: hi, teil, zug: new THREE.Vector2(), gesendet: false, bohr: 0 }; packWunsch('zupf', { teil }); SFX.tap('holz', 1); continue; }
      }
    }
    if (monster && hi === 1 && waffenHand(e)) { h.fest = false; continue; }   // 🦾 Säge/Bohrer draußen: nur mit der linken Hand klettern
    if (vr.an) { if (vrKlettern(e, hi, h, ziel)) festAnzahl++; continue; }   // 🥽 mit echten Händen klettern
    if (!h.fest && h.pauseT <= 0) {
      strahl.set(kamera.position, dir); strahl.far = reich + (monster && h.seite > 0 && istSchlag(e.waffe) ? 0.6 : 0);
      const t = strahl.intersectObjects(FASSBAR, false)[0];
      if (t) {
        h.fest = true; h.anker.copy(t.point); h.d = Math.max(0.45 * G, t.distance);
        h.art = t.object.userData.art || 'gras';
        SFX.tap(h.art, e.vel.length() / 3);
        laermMachen(e, 0.08 + e.vel.length() / 25);
      }
    }
    if (h.fest) {
      // Wo müsste mein Kopf sein, damit die Hand am Griff bleibt?
      const auge = tmpB.copy(h.anker).addScaledVector(dir, -h.d);
      if (kamera.position.distanceTo(h.anker) > h.d + 0.6 * Math.max(1, G)) { h.fest = false; h.pauseT = 0.15; continue; }
      ziel.add(auge); festAnzahl++;
    }
  }

  const warFest = e.warFest || false;
  let k;
  if (festAnzahl > 0) {
    ziel.multiplyScalar(1 / festAnzahl);
    ziel.y -= augeH;
    const d = ziel.sub(e.pos);
    if (d.length() > 0.9 * Math.max(1, G)) d.setLength(0.9 * Math.max(1, G));
    if (G > SB_STAMPF) { e.pos.add(d); e.pos.y = Math.max(R * G, e.pos.y); k = { boden: e.pos.y <= R * G }; }   // 🦍 Riese zieht sich durch alles durch
    else k = schieben(e.pos, e.vel, d.x, d.y, d.z, R * G);
    e.vel.copy(schwung());
  } else {
    if (warFest) {
      // Losgelassen → SCHWUNG!
      e.vel.copy(schwung()).multiplyScalar((turbo ? 1.8 : monster ? 1.45 : langsam ? 0.8 : 1.3) * bremse);
      const max = (turbo ? MAX_FLUG * 1.5 : monster ? MAX_FLUG * 1.2 : langsam ? 7.5 : MAX_FLUG) * bremse;
      if (e.vel.length() > max) e.vel.setLength(max);
    }
    WR.cool -= dt;
    const wr = WR.an;
    if (wr && (e.boden || festgehalten(e) || armlos(e))) wallRunEnde();
    if (WR.an) {
      // 🏃 An der Wand entlang: wenig Schwerkraft, Tempo halten, an die Wand drücken
      wr.t += dt;
      if (tasten.has('KeyW')) wr.tempo = Math.min(9, wr.tempo + dt * 4); else wr.tempo = Math.max(4.5, wr.tempo - dt * 1.2);
      e.vel.x = wr.tx * wr.tempo * bremse - wr.nx * 1.5;
      e.vel.z = wr.tz * wr.tempo * bremse - wr.nz * 1.5;
      e.vel.y -= SCHWERKRAFT * (wr.t < 0.5 ? 0.12 : 0.12 + (wr.t - 0.5) * 0.6) * dt;   // am Anfang fast schwebend, dann langsam runter
      wrRollZiel = 0.13 * Math.sign(wr.nx * Math.cos(gier) - wr.nz * Math.sin(gier) || 1);   // von der Wand weg kippen
      WR.klapsT -= dt;
      if (WR.klapsT <= 0) { WR.klapsT = 0.2; SFX.tap('holz', 1.2); laermMachen(e, 0.08); }
      if (tasten.has('Space')) {
        // 🦘 Wandsprung: weg von der Wand und hoch – zur nächsten Wand!
        tasten.delete('Space');
        e.vel.set(wr.nx * 6.5 + wr.tx * wr.tempo * 0.8, 6.8, wr.nz * 6.5 + wr.tz * wr.tempo * 0.8);
        wallRunEnde(0.25); SFX.sprung(); AUFG.tat('wandsprung');
      } else if (wr.t > WR.MAX) wallRunEnde(0.6);
    } else {
      wrRollZiel = 0;
      e.vel.y -= SCHWERKRAFT * dt * (istSandbox() ? sb.schwerkraft : 1) * (karte.schwer ? karte.schwer(e.pos) : 1);   // 🌙 Raumstation: draußen wenig Schwerkraft
    }
    // 🦵 Affen haben keine Füße, können aber trotzdem langsam mit WASD gehen (wie alle).
    const vor = (tasten.has('KeyW') ? 1 : 0) - (tasten.has('KeyS') ? 1 : 0);
    const seit = (tasten.has('KeyD') ? 1 : 0) - (tasten.has('KeyA') ? 1 : 0);
    if (festgehalten(e)) { e.vel.x = e.vel.z = 0; }
    else if (armlos(e)) { if (e.boden) { const r = Math.exp(-dt * 5); e.vel.x *= r; e.vel.z *= r; } }   // 🧸 ohne Arme geht nichts mehr
    else if (e.boden) {
      if (vor || seit) {
        const sx = -Math.sin(gier) * vor + Math.cos(gier) * seit, sz = -Math.cos(gier) * vor - Math.sin(gier) * seit;
        const l = Math.hypot(sx, sz) || 1;
        e.vel.x += (sx / l * 2.6 * bremse - e.vel.x) * Math.min(1, dt * 8);
        e.vel.z += (sz / l * 2.6 * bremse - e.vel.z) * Math.min(1, dt * 8);
      } else {
        const r = Math.exp(-dt * 5); e.vel.x *= r; e.vel.z *= r;
      }
      if (tasten.has('Space')) { e.vel.y = 4.2 * (istSandbox() ? sb.sprung * Math.sqrt(G) : 1);   // Riesen springen höher, Mini-Affen niedriger
      tasten.delete('Space'); }
    }
    if (istSandbox() && sb.fliegen && !festgehalten(e)) {
      // 🕊️ Sandbox-Fliegen: WASD = dahin, wo du hinschaust · Leertaste hoch · Shift runter
      const fv = (tasten.has('KeyW') ? 1 : 0) - (tasten.has('KeyS') ? 1 : 0), fs = (tasten.has('KeyD') ? 1 : 0) - (tasten.has('KeyA') ? 1 : 0);
      kamera.getWorldDirection(tmpB);
      const zx = tmpB.x * fv + Math.cos(gier) * fs, zy = tmpB.y * fv + (tasten.has('Space') ? 1 : 0) - (tasten.has('ShiftLeft') ? 1 : 0), zz = tmpB.z * fv - Math.sin(gier) * fs;
      const f = Math.min(1, dt * 6);
      e.vel.x += (zx * 11 - e.vel.x) * f; e.vel.y += (zy * 9 - e.vel.y) * f; e.vel.z += (zz * 11 - e.vel.z) * f;
    }
    const vy = e.vel.y, vx0 = e.vel.x, vz0 = e.vel.z;
    k = istSandbox() ? sbSchieben(e, dt, sb.tempo, sb.fliegen, sb.geist) : schieben(e.pos, e.vel, e.vel.x * dt, e.vel.y * dt, e.vel.z * dt);
    if (k.boden && vy < -7) { SFX.tap('gras', -vy / 4); laermMachen(e, -vy / 18); }
    // Wall-Run anfangen: in der Luft, schnell, schräg an eine Wand
    if (WR.an) {
      if (k.wand) { WR.an.weg = 0; WR.an.nx = k.wnx; WR.an.nz = k.wnz; }
      else if ((WR.an.weg += dt) > 0.15) wallRunEnde();   // Wand zu Ende
    } else if (k.wand && !k.boden && !e.boden && WR.cool <= 0 && !festgehalten(e) && !armlos(e) && vy > -7 && !k.decke) {
      const rein = -(vx0 * k.wnx + vz0 * k.wnz), entlang = Math.hypot(vx0, vz0);
      if (entlang > WR.MIN_TEMPO + 0.6 && rein < entlang * 0.85) { e.vel.x = vx0; e.vel.z = vz0; wallRunStart(e, k.wnx, k.wnz); }
    }
    if (k.huepf) { e.vel.y = 13.5; SFX.boing(); }
  }
  if (k.wasser && !e.imWasser) SFX.platsch();
  e.imWasser = k.wasser;
  if (k.wasser) { const r = Math.exp(-dt * 2.5); e.vel.x *= r; e.vel.z *= r; }
  e.boden = k.boden;
  e.warFest = festAnzahl > 0;
  if (festAnzahl > 0 && WR.an) wallRunEnde(0.2);   // an der Wand festgehalten → normal klettern
  if (festAnzahl > 0) wrRollZiel = 0;

  // Rausgefallen? Zurück in die Mitte
  if (e.pos.y < (karte.absturz ?? -5) || Math.abs(e.pos.x) > karte.rand + 6 || Math.abs(e.pos.z) > karte.rand + 6) { if (e === ich && karte.absturz) meldung('🌌 Ins All getrieben!<br><small>Zurück zur Station …</small>', '#9fd8ff', 1.8); zufallsSpawn(e.pos); e.vel.set(0, 0, 0); }

  // Verlauf für den Schwung merken
  const jetzt = performance.now() / 1000;
  verlauf.push({ t: jetzt, x: e.pos.x, y: e.pos.y, z: e.pos.z });
  while (verlauf.length > 2 && jetzt - verlauf[0].t > 0.08) verlauf.shift();

  // Kamera folgt
  if (vr.an) vrKameraSetzen(e);
  else {
    kamera.position.set(e.pos.x, e.pos.y + augeH, e.pos.z);
    kamera.updateMatrixWorld();
  }

  // Hände + Arme zeichnen
  ANI.ichTakt(e, gier, nick, dt);
  for (let i = 0; i < 2; i++) {
    const h = hand[i];
    const armWeg = e.fehlt.has(i ? 'armR' : 'armL') && !monster;
    ichArme[i].visible = ichHaende[i].visible = !armWeg && !e.zerrupft && !e.spiessVon;
    let wo;
    if (ichHandZiel[i]) wo = tmpA.copy(ichHandZiel[i]);
    else if (ichPack && i === ichPack.h) { haltGierUpdate(); if (istFaul(e)) faulHalten(dt); wo = haltePunkt(e, tmpA); }   // vor mir, egal wohin ich nach oben/unten schaue
    else if (ichPack && ichZupf && ichZupf.ritz && i === ichZupf.h) wo = ritzUpdate(e, dt, tmpA);   // ✏️ frei ritzen
    else if (ichPack && ichZupf && ichZupf.loch && i === ichZupf.h) {
      // 🌀 Bohrer steckt genau im Lochpunkt – die Spitze geht in den Affen rein
      const L = ichZupf.loch, punkt = L.g.localToWorld(zV.copy(L.lokal));
      const rein = zW.subVectors(punkt, kamera.position).normalize();
      const lz = L.gesicht ? GESICHT_ZEIT : LOCH_ZEIT;
      wo = tmpA.copy(punkt).addScaledVector(rein, -0.5 + Math.min(1, ichZupf.bohr / lz) * (L.gesicht ? 0.3 : 0.12));
      if (L.gesicht) {   // 🦷 Zahnarzt-Check: Zähne und Watte fliegen, der Kopf wackelt
        if (Math.random() < dt * 7) zahnFliegt(zV.copy(punkt), rein);
        if (Math.random() < dt * 18) flocke(zV.copy(punkt).addScaledVector(rein, -0.08), Math.random() < 0.2);
      }
      wo.addScaledVector(tmpB.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5), 0.025);
      ichZupf.bohr += dt; e.turboT = 0.15;
      if (Math.random() < dt * 10) flocke(zV.addScaledVector(rein, -0.05), Math.random() < 0.3);
      if (Math.random() < dt * 4) SFX.bohren(0.12);
      if (!ichZupf.gesendet && ichZupf.bohr >= lz) {
        ichZupf.gesendet = true;
        packWunsch('loch', { teil: L.teil, p: L.p, n: L.n, p2: L.p2, g: L.gesicht ? 1 : 0 });
        ichZupf = null;   // E weiter halten = gleich das nächste Loch, da wo du jetzt hinzielst
      }
    }
    else if (ichPack && ichZupf && ichZupf.biss && i === ichZupf.h && !h.fest && !vr.an) {   // 🧟 freie Hand bleibt locker, gebissen wird mit dem Maul
      wo = kamera.localToWorld(ANI.ichRuhe(h.seite, i, tmpA));
    }
    else if (ichPack && ichZupf && !ichZupf.biss && i === ichZupf.h) {
      wo = teilAnker(ich, ichZupf.teil, tmpA);
      wo.addScaledVector(tmpB.set(1, 0, 0).applyQuaternion(kamera.quaternion), ichZupf.zug.x).addScaledVector(tmpB.set(0, 1, 0).applyQuaternion(kamera.quaternion), ichZupf.zug.y);
      ichZupf.zug.multiplyScalar(Math.exp(-dt * 2.2));   // langsam umschauen reißt nicht – nur ein kräftiger Ruck!
      if (istBohrer(e) || istSaege(e)) {   // 🌀 Schrotti / 🪚 Moderbart: Bohrer bzw. Säge reindrücken und halten
        ichZupf.zug.set(0, 0);
        ichZupf.bohr += dt; e.turboT = 0.15;
        wo.addScaledVector(tmpB.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5), 0.03);
        if (Math.random() < dt * 14) flocke(wo, Math.random() < 0.5);
        if (istSaege(e)) { if (!ichZupf.saegeTon) { ichZupf.saegeTon = true; SFX.saegeSchnitt(0.35); } }
        else if (Math.random() < dt * 4) SFX.bohren(0.12);
        if (ichZupf.teil === 'rumpf') {   // Bohrer steckt im Bauch: Spitze zeigt in den Affen
          wo.addScaledVector(zW.set(Math.sin(ich.ry), 0, Math.cos(ich.ry)), 0.4);
          if (Math.random() < dt * 9) flocke(teilAnker(ich, 'rumpf', zV).addScaledVector(zW.set(Math.sin(ich.ry), 0.2, Math.cos(ich.ry)), 0.25), false);
        }
        if (!ichZupf.gesendet && ichZupf.bohr >= bohrZeit(ichZupf.teil)) { ichZupf.gesendet = true; packWunsch('reissen', { teil: ichZupf.teil }); }
      } else if (!ichZupf.gesendet && ichZupf.zug.length() > 0.62) { ichZupf.gesendet = true; packWunsch('reissen', { teil: ichZupf.teil }); }
    }
    else if (!vr.an && monster && !(e.beideT > 0) && KP.handZiel(i, tmpA)) wo = tmpA;   // 🧸 Hand hält / zersägt ein Körperteil
    else if (monster && istKnochen(e) && e.beideT > 0) { const q = 1 - e.beideT / 0.35; wo = tmpA.set(h.seite * (0.1 + q * 0.6), -0.25 + q * 0.1, -0.6).applyMatrix4(kamera.matrixWorld); if (i) e.beideT -= dt; }   // 🦴 RATSCH: beide Arme auseinander
    else if (monster && istKnochen(e) && e.schwungT > 0 && e.stichHand === i) wo = tmpA.copy(kamera.position).addScaledVector(kamera.getWorldDirection(tmpB), 0.4 + Math.sin((1 - e.schwungT / 0.35) * Math.PI) * 0.8).add(tmpB.set(h.seite * 0.16, -0.2, 0).applyQuaternion(kamera.quaternion));   // 🦴 Arm stößt nach vorne
    else if (h.fest) wo = tmpA.copy(h.anker);
    else if (vr.an) wo = tmpA.copy(vr.handW[i]);   // 🥽 da, wo deine echte Hand ist
    else if (WR.an && !h.gedrueckt) {
      const wr = WR.an, ph = (WR.an.t * 5 + i * 0.5) % 1;
      wo = tmpA.set(e.pos.x - wr.nx * 0.42 + wr.tx * (0.6 - ph * 1.1), e.pos.y + AUGE - 0.35 + Math.sin(ph * Math.PI) * 0.25, e.pos.z - wr.nz * 0.42 + wr.tz * (0.6 - ph * 1.1));
    }
    else if (h.gedrueckt && !festgehalten(e)) wo = tmpA.copy(kamera.position).addScaledVector(handRichtung(h.seite, tmpB), reich * 0.85);
    else if (i === 1 && monster && istCyborg(e) && ichPack && e.schwungT > 0) wo = tmpA.copy(kamera.position).addScaledVector(kamera.getWorldDirection(tmpB), 0.55 + Math.sin((1 - e.schwungT / 0.35) * Math.PI) * 0.45);   // 🦾 Faust schnellt zum Affen
    else if (i === 1 && monster && istHammer(e)) wo = kamera.localToWorld(tmpA.set(0.5, -0.5 + Math.sin(jetzt * 2) * 0.012, -0.8).multiplyScalar(G));   // 🔨 Hammerkopf unten rechts, damit man noch was sieht
    else if (i === 1 && monster && istCyborg(e)) wo = kamera.localToWorld(tmpA.set(0.27, -0.24 + Math.sin(jetzt * 2 + i) * 0.01, -0.42).multiplyScalar(G));   // 🦾 Robo-Hand gut sichtbar
    else wo = kamera.localToWorld(ANI.ichRuhe(h.seite, i, tmpA).multiplyScalar(G));
    e.haende[i].copy(wo);
    if (!vr.an) { if (G === 1) wo = ANI.ichHand(i, wo, kamera, dt, tmpA); ANI.ichFinger(ichHaende[i], h.fest || (ichPack && i === ichPack.h) || ichZupf && i === ichZupf.h ? 1 : h.gedrueckt ? 0 : 0.35, dt); }
    ichHaende[i].position.copy(wo); ichHaende[i].scale.setScalar(G);
    ichHaende[i].quaternion.copy(vr.an ? vr.handQ[i] : kamera.quaternion);
    if (vr.an) (vr.handAlt[i] ||= new THREE.Vector3()).copy(wo);
    const schulter = kamera.localToWorld(tmpB.set(h.seite * 0.26, -0.42, 0.12).multiplyScalar(G));
    const d = tmpC.subVectors(wo, schulter);
    const l = d.length();
    ichArme[i].position.copy(schulter);
    const duenn = i === 1 && monster && istCyborg(e) ? 0.35 * G : G;
    ichArme[i].scale.set(duenn, Math.max(0.05 * G, l - 0.06 * G), duenn);
    ichArme[i].quaternion.setFromUnitVectors(OBEN, d.normalize());
    ANI.biegen(ichArme[i], l, reich * 0.95, armPol.set(h.seite * 0.8, -0.7, 0).applyQuaternion(kamera.quaternion), i === 1 && monster && armWaffe(e) ? 0.2 : 0.55);
    if (i === 1 && monster && armWaffe(e)) ichHaende[1].quaternion.setFromUnitVectors(HINTEN_Z, d);   // 🌀 Bohrer zeigt vom Arm weg
  }
}
// 🦾 Mehrzweckhand umbauen: weich hin und her, mit Klack- und Servo-Geräusch
const MZ_ZEIT = 0.55;
function mzUpdate(e, dt) {
  const ziel = e.waffeAus ? 1 : 0, vorher = e.mzA ?? 0;
  if (vorher === ziel) return;
  e.mzA = vorher < ziel ? Math.min(ziel, vorher + dt / MZ_ZEIT) : Math.max(ziel, vorher - dt / MZ_ZEIT);
  const nah = ich ? clamp(1 - ich.pos.distanceTo(e.pos) / 30, 0, 1) : 0;
  if (nah <= 0) return;
  if (istKnochen(e)) {   // 🦴 Spieße: schnell raus, Knochen klappern
    if (vorher === 0 && e.waffeAus) probe('zinken_schuss', 0.8 * nah, 0.15) || SFX.tap('holz', 1.5);
    if (vorher === 1 && !e.waffeAus) SFX.tap('holz', 1.2);
    return;
  }
  const pkt = [0.03, 0.4, 0.8];   // Klack-Momente: Faust, Klappen, Waffe eingerastet
  for (const p of pkt) if ((vorher < p) !== (e.mzA < p)) { SFX.tap('metall', 0.9 + p * 0.6); }
  if ((vorher < 0.02 && e.mzA >= 0.02) || (vorher > 0.98 && e.mzA <= 0.98)) probe(e.waffeAus ? 'mz_ausfahren' : 'mz_einfahren', 0.8 * nah, 0.15) || ton(e.waffeAus ? 300 : 700, MZ_ZEIT * 0.9, 0.08 * nah, 'sawtooth', e.waffeAus ? 700 : 300);   // Servo: wiiiu
  if (e.mzA === 1 && e.waffeAus) { if (istSaege(e)) SFX.saegeStart(0.32 * nah); else SFX.bohren(0.2 * nah); }   // Waffe springt an
  if (e.monster && Math.random() < dt * 20) { const w = e.monster.userData.waffe; if (w) flocke(w.getWorldPosition(new THREE.Vector3()), false); }   // Dampf-Wölkchen
}
function mzUmschalten(e) {
  if (!e || !istMz(e) || !istMonster(e)) return;
  e.waffeAus = !e.waffeAus;
  if (e === ich) {
    if (!e.waffeAus && ichZupf && ichZupf.ritz) ichZupf = null;
    meldung(e.waffeAus ? (istSaege(e) ? '🪚 Kettensäge AUSGEFAHREN!' : '🌀 Bohrer AUSGEFAHREN!') + '<br><small>Du bist langsamer und kletterst nur mit LINKS · R = wieder Roboterhand · F = ' + (istSaege(e) ? 'Turbo' : 'durch die Wand bohren') + '</small>' : '🦾 Roboterhand – du bist wieder schnell!<br><small>Klettern, packen und reißen mit beiden Händen · R = Waffe raus</small>', '#9fe8ff', 1.4);
  }
}
function ichWaffeUpdate() {
  if (ich && ichWaffe && ichWaffe.userData.mz) mzSetzen(ichWaffe, istMonster(ich) ? ich.mzA : 0);
  if (ichWaffe && ichWaffe.visible) waffeAnimieren(ichWaffe, ich.schwungT, ich.turboT > 0, performance.now() / 1000);
  if (ichWaffe && ichWaffe.userData.typ === 'hammer') ichWaffe.rotation.x = Math.max(-0.2, -ichWaffe.rotation.x);   // 🔨 sonst hält man ihn in der Ich-Sicht verkehrt herum (Kopf unten)
  if (ichWaffe && ichWaffe.userData.typ === 'hacke') { const x = ichWaffe.rotation.x; ichWaffe.rotation.x = x < 0 ? -x * 0.85 : -x * 0.35; }   // ⛏️ genauso: hochgehalten, beim Schlag nach vorne unten
  if (ichWaffeL && ich) { zinkenSetzen(ichWaffe, ich.mzA ?? 0); zinkenSetzen(ichWaffeL, ich.mzA ?? 0); }
  if (ichWaffeL && ichWaffeL.visible) { waffeAnimieren(ichWaffeL, ich.schwungT, false, performance.now() / 1000); ichWaffeL.rotation.y += Math.PI; }
  if (ichWaffe) ichWaffe.rotation.y += Math.PI;   // in der Ich-Sicht zeigt -z nach vorne
}
function schwung() {
  const a = verlauf[0], b = verlauf[verlauf.length - 1];
  if (!a || !b || b.t - a.t < 0.005) return tmpA.set(0, 0, 0);
  return tmpA.set((b.x - a.x) / (b.t - a.t), (b.y - a.y) / (b.t - a.t), (b.z - a.z) / (b.t - a.t));
}

// ---------------------------------------------------------------------
//  🤖 Bots
// ---------------------------------------------------------------------
let botStufe = 1;
// 💀 Albtraum: nur die GEGNER der echten Spieler werden schneller und denken mit – Bots im eigenen Team bleiben normal (sonst würde es ja leichter)
const botSchlau = e => botStufe >= 1.5 && [...affen.values()].some(o => o.art !== 'bot' && istJaeger(o) !== istJaeger(e));
const stufeVon = e => botStufe < 1.5 ? botStufe : botSchlau(e) ? botStufe : 1;
function istJaeger(e) { return spiel.modus !== 'frei' ? e.lava : false; }
// 👂 Lärm: harte Landungen, Festhalten und schnelles Schwingen hört der Parasit
function laermMachen(e, x) { e.laerm = Math.min(1, e.laerm + x); }
function laermUpdate(dt) {
  for (const e of affen.values()) {
    const v = Math.hypot(e.vel.x, e.vel.z);
    if (v > 6.5) e.laerm = Math.min(1, e.laerm + (v - 6.5) * dt * 0.12);
    if (e.turboT > 0) e.laerm = 1;
    e.laerm *= Math.exp(-dt * 0.9);
  }
}
function parasitKenntZiel(p, o) {
  const d = p.pos.distanceTo(o.pos);
  return d < 9 || o.laerm * 32 > d || p.radarT > 0;
}

function botDenken(e) {
  const jaeger = istJaeger(e);
  let zx = 0, zz = 0, hoch = 0, zielPunkt = null;
  if (spiel.phase === 'laeuft' && spiel.modus !== 'frei') {
    if (jaeger) {
      let best = null, bd = 1e9;
      for (const o of affen.values()) {
        if (o === e || o.lava || o.knast || festgehalten(o)) continue;
        if (spiel.modus === 'basis' && !BA.kennt(e, o)) continue;   // ⛏️ nur wen es hört oder sieht
        if (spiel.modus === 'fangen' && o.id === spiel.letzterFaenger && o.schutzT > 0) continue;
        if (spiel.modus === 'parasit' && (o.schutzT > 0 || !parasitKenntZiel(e, o))) continue;
        const d = o.pos.distanceTo(e.pos) - (spiel.modus === 'parasit' ? o.laerm * 8 : 0) + (botSchlau(e) && [...affen.values()].some(m => m !== e && m.lava && m.art === 'bot' && m.ziel2 === o) ? 12 : 0); if (d < bd) { bd = d; best = o; }
      }
      // 👮 Ein Gendarm bleibt als Wächter beim Gefängnis und jagt nur, wer in die Nähe kommt
      const kp = spiel.modus === 'raeuber' ? spiel.knastPos : null;
      if (kp && e.waechter && Math.hypot((best ? best.pos.x : 1e6) - kp.x, (best ? best.pos.z : 1e6) - kp.z) > 15) {
        best = null;
        if (Math.hypot(e.pos.x - kp.x, e.pos.z - kp.z) > 5) { zielPunkt = kp; zx = kp.x - e.pos.x; zz = kp.z - e.pos.z; }
      }
      const bs = spiel.modus === 'basis' && !best ? BA.spur(e) : null;   // ⛏️ dort nachschauen, wo zuletzt jemand war
      if (bs) { zielPunkt = bs; zx = bs.x - e.pos.x; zz = bs.z - e.pos.z; }
      e.ziel2 = best;
      if (best) {
        zielPunkt = best.pos;
        const vor = botSchlau(e) ? Math.min(1.1, best.pos.distanceTo(e.pos) / 8) : 0.35;   // 💀 vorausdenken: dorthin laufen, wo der Affe gleich ist
        zx = best.pos.x + best.vel.x * vor - e.pos.x; zz = best.pos.z + best.vel.z * vor - e.pos.z;
        if (botSchlau(e)) zielPunkt = new THREE.Vector3(e.pos.x + zx, best.pos.y, e.pos.z + zz);
        hoch = best.pos.y - e.pos.y;
      }
    } else {
      const sicht = spiel.modus === 'parasit' ? 12 : botSchlau(e) ? 26 : 16;
      for (const o of affen.values()) {
        if (o === e || !(VW.an() ? VW.gefahr(e, o) : o.lava)) continue;
        const dx = e.pos.x - o.pos.x, dz = e.pos.z - o.pos.z, d2 = dx * dx + dz * dz + 0.5;
        if (d2 < sicht * sicht) { zx += dx / d2; zz += dz / d2; }
      }
      if (zx || zz) { const l = Math.hypot(zx, zz); zx /= l; zz /= l; }
      if ((zx || zz) && karte.fluchtZiel) {   // 🚀 auf Karten mit Türen und Rand: einen richtigen Fluchtweg suchen
        if (!e.fluchtP || (e.fluchtN = (e.fluchtN || 0) - 1) < 0 || Math.hypot(e.pos.x - e.fluchtP.x, e.pos.z - e.fluchtP.z) < 2) { e.fluchtP = karte.fluchtZiel(e.pos, [...affen.values()].filter(o => (VW.an() ? VW.gefahr(e, o) : o.lava) && o !== e && o.pos.distanceTo(e.pos) < sicht).map(o => o.pos)); e.fluchtN = 6; }
        if (e.fluchtP) { zielPunkt = e.fluchtP; zx = e.fluchtP.x - e.pos.x; zz = e.fluchtP.z - e.pos.z; }
      }
      const vz = VW.botZiel(e);   // 🎭 getarnter Bot schleicht sich an
      if (vz) { zielPunkt = vz; zx = vz.x - e.pos.x; zz = vz.z - e.pos.z; hoch = vz.y - e.pos.y; }
      // 🦹 Freunde aus dem Gefängnis holen – wenn gerade kein Gendarm ganz nah ist
      if (spiel.modus === 'raeuber' && spiel.knastPos && !e.knast) {
        let sitzt = false, nah = 1e9;
        for (const o of affen.values()) { if (o.knast) sitzt = true; else if (o.lava) nah = Math.min(nah, o.pos.distanceTo(e.pos)); }
        const kp = spiel.knastPos, dk = Math.hypot(kp.x - e.pos.x, kp.z - e.pos.z);
        if (sitzt && (nah > 16 || (dk < 9 && nah > 4.5))) { zielPunkt = kp; zx = kp.x - e.pos.x; zz = kp.z - e.pos.z; hoch = kp.y - e.pos.y; }
      }
      else if (spiel.modus === 'parasit' && !zx && !zz) {
        // Eingeschleimte Freunde retten!
        let best = null, bd = 1e9;
        for (const o of affen.values()) if (o.schleim && o !== e) { const d = o.pos.distanceTo(e.pos); if (d < bd) { bd = d; best = o; } }
        if (best) { zielPunkt = best.pos; zx = best.pos.x - e.pos.x; zz = best.pos.z - e.pos.z; hoch = best.pos.y - e.pos.y; e.leise = false; }
        else e.leise = true;
      }
    }
  }
  // 🧗 Klettern? Ziel oben = ja, Ziel unten = lieber nicht, sonst manchmal
  e.kletterLust = karte.niedrig ? 0 : hoch > 0.8 ? 1 : hoch < -1.5 ? 0 : 0.55;
  if (!zx && !zz) {
    // Herumspazieren
    if (!e.ziel || Math.hypot(e.pos.x - e.ziel.x, e.pos.z - e.ziel.z) < 2 || Math.random() < 0.03) e.ziel = karte.patrouille ? karte.patrouille(e) : karte.wander();
    zielPunkt = e.ziel;
    zx = e.ziel.x - e.pos.x; zz = e.ziel.z - e.pos.z;
  }
  // 🧭 In verwinkelten Karten (Backrooms) den Weg durch die Türen suchen
  let hopW = 0;
  if (karte.navi && zielPunkt) { const wp = karte.navi(e.pos, zielPunkt); if (karte.hopser) { hopW = wp ? Math.hypot(wp.x - e.pos.x, wp.z - e.pos.z) : Math.hypot(zx, zz); e.kletterLust = !wp && hoch > 0.8 ? 1 : 0; } if (wp) { zx = wp.x - e.pos.x; zz = wp.z - e.pos.z; } }
  // Nicht in die Felswand rennen
  if (Math.abs(e.pos.x) > karte.rand - 5) zx -= Math.sign(e.pos.x) * 1.2;
  if (Math.abs(e.pos.z) > karte.rand - 5) zz -= Math.sign(e.pos.z) * 1.2;
  const l = Math.hypot(zx, zz) || 1;
  let w = Math.atan2(zx / l, zz / l) + (hopW ? rnd(-0.08, 0.08) : botSchlau(e) ? rnd(-0.12, 0.12) : rnd(-0.35, 0.35));
  if (botSchlau(e) && !jaeger && spiel.phase === 'laeuft' && !hopW && [...affen.values()].some(o => (VW.an() ? VW.gefahr(e, o) : o.lava) && o !== e && o.pos.distanceTo(e.pos) < 6)) w += (Math.random() < 0.5 ? -1 : 1) * rnd(0.4, 0.9);   // 💀 Haken schlagen
  if (e.steckT > 1.5) { w += rnd(-2, 2); e.steckT = 0; }
  let tempo = rnd(4.6, 6.4) * stufeVon(e) * (jaeger ? 1.05 : 1) * (spiel.modus === 'frei' ? 0.6 : spiel.modus === 'basis' && !e.ziel2 ? 0.65 : 1);
  if (spiel.modus === 'parasit') tempo *= jaeger ? 1.12 : (e.leise ? 0.55 : 1);
  if (e.langsamT > 0) tempo *= 0.55;
  tempo *= spiessBremse(e);
  if (jaeger && e.turboT > 0) tempo *= 1.4;
  if (!jaeger) tempo *= 1 - 0.12 * e.fehlt.size;   // ohne Arm/Fuß langsamer
  e.vel.x = Math.sin(w) * tempo; e.vel.z = Math.cos(w) * tempo;
  e.vel.y = rnd(3.2, 5.2);
  if (hopW) {   // 🎯 Sprung so lang wie der Weg bis zum nächsten Punkt
    const g = SCHWERKRAFT * (karte.schwer ? karte.schwer(e.pos) : 1), t = Math.max(0.3, Math.min(0.9, hopW / Math.max(1, tempo)));
    e.vel.y = g * t / 2; const v = Math.min(tempo, hopW / t); e.vel.x = Math.sin(w) * v; e.vel.z = Math.cos(w) * v;
  }
  if (hoch > 1.5 && l < 6) e.vel.y = 7.5;
  // Monster-Kräfte der Bots
  const opfer = jaeger && spiel.phase === 'laeuft' ? e.ziel2 : null;
  if (istMz(e) && jaeger) {   // 🦾 Bot fährt die Waffe aus, wenn ein Affe nah ist – und wieder ein, wenn keiner da ist
    const dd = opfer ? opfer.pos.distanceTo(e.pos) : 99;
    const robo = istBohrer(e);   // 🐢 Waffe draußen bremst: Schrotti (ohne Turbo) fährt sie erst nah aus – oder wenn er feststeckt
    if (!e.waffeAus && (dd < (robo ? 5 : 13) || (robo && e.steckT > 0.6))) e.waffeAus = true;
    else if (e.waffeAus && dd > (robo ? 8 : 20) && !(robo && e.steckT > 0.6)) e.waffeAus = false;
  }
  if (opfer && e.waffeT <= 0 && waffeBereit(e)) {
    const d = Math.max(0, opfer.pos.distanceTo(e.pos) - R * grVon(opfer)) / grVon(e) + R, wf = waffeOk(e.waffe);   // 📏 Abstand passend zur Größe
    const dir = new THREE.Vector3().subVectors(opfer.pos, e.pos).normalize();
    if ((istSchlag(wf) && d < (wf === 'hammer' ? 3.6 : wf === 'zinken' ? STICH_WEIT - 0.1 : 2.4)) || (wf === 'saege' && d < 14)) waffeHost(e, dir);
    else if (wf === 'bohrer' && (e.steckT > 0.6 || (opfer.pos.y - e.pos.y > 2.5 && d < 9))) { durchbohren(e, dir); waffeHost(e, dir); }
  }
  e.ry = Math.atan2(-e.vel.x, -e.vel.z);
  e.sprungT = 0;
  e.kiT = rnd(0.12, 0.45) / stufeVon(e);
  if (spiel.modus === 'parasit' && !jaeger && e.leise) e.kiT += rnd(0.3, 1.2);   // leise schleichen
}
// 🧗 Bots klettern Hand über Hand: Hand oben festhalten, Körper hochziehen, andere Hand nachgreifen
function griffSetzen(e, i, weit) {
  const g = e.klettern, s = i ? 1 : -1, tx = -g.nz, tz = g.nx;
  if (g.art === 'wand') e.haende[i].set(e.pos.x - g.nx * (R + 0.03) + tx * s * 0.32, e.pos.y + weit, e.pos.z - g.nz * (R + 0.03) + tz * s * 0.32);
  else e.haende[i].set(e.pos.x + g.nx * weit + tx * s * 0.32, g.deckeY - 0.03, e.pos.z + g.nz * weit + tz * s * 0.32);
}
function kletterStart(e, nx, nz) {
  if (istMz(e)) e.waffeAus = false;   // 🦾 auch Bots brauchen zum Klettern beide Hände
  e.klettern = { art: 'wand', nx, nz, t: 0, phase: 0, los: 0, hand: 0, deckeY: 0 };
  griffSetzen(e, 0, 0.75); griffSetzen(e, 1, 0.3);
  e.ry = Math.atan2(nx, nz);
  laermMachen(e, 0.1);
}
function kletterEnde(e, vx, vy, vz, pause = 0.8) {
  e.klettern = null; e.vel.set(vx, vy, vz); e.boden = false; e.kletterT = pause; e.sprungT = 0;
}
function kletterUpdate(e, dt) {
  const g = e.klettern;
  if (istMz(e)) e.waffeAus = false;   // 🦾 beim Klettern bleibt die Waffe drin
  g.t += dt;
  const takt = 0.22 / Math.sqrt(stufeVon(e));
  const vorher = Math.floor(g.phase);
  g.phase += dt / takt;
  const zug = Math.sin(Math.PI * (g.phase % 1));            // 0 → 1 → 0: ein kräftiger Zug pro Griff
  let tempo = 2.6 * Math.sqrt(stufeVon(e)) * (istJaeger(e) ? 1.1 : 1) * (0.25 + 1.5 * zug);
  if (e.langsamT > 0) tempo *= 0.55;
  tempo *= spiessBremse(e);
  if (istJaeger(e) && e.turboT > 0) tempo *= 1.4;
  if (g.art === 'wand') e.vel.set(-g.nx * 1.5, tempo, -g.nz * 1.5);     // an die Wand drücken und hochziehen
  else e.vel.set(g.nx * tempo * 0.8, 1.5, g.nz * tempo * 0.8);          // unter der Decke nach außen hangeln
  const k = schieben(e.pos, e.vel, e.vel.x * dt, e.vel.y * dt, e.vel.z * dt);
  if (Math.floor(g.phase) !== vorher) { g.hand ^= 1; griffSetzen(e, g.hand, g.art === 'wand' ? 0.8 : 0.7); laermMachen(e, 0.06); }
  if (g.art === 'wand') {
    e.ry = Math.atan2(g.nx, g.nz);
    if (k.decke && g.t > 0.15) {
      // Kopf stößt an (z. B. Plattform am Stamm) → unter der Decke nach außen hangeln
      g.art = 'decke'; g.deckeY = k.deckeY; g.los = 0; griffSetzen(e, 0, 0.3); griffSetzen(e, 1, 0.65);
    } else if ((!k.wand || k.boden) && g.t > 0.25) {
      g.los += dt;
      if (g.los > 0.06 || k.boden) kletterEnde(e, -g.nx * 3.2, 4.8, -g.nz * 3.2);   // oben angekommen: drüberschwingen
    } else g.los = 0;
  } else {
    e.ry = Math.atan2(-g.nx, -g.nz);
    if (!k.decke) {
      g.los += dt;
      if (g.los > 0.06) {
        // Kante erreicht → an der Kante hochziehen
        e.pos.y = Math.max(e.pos.y, g.deckeY + 0.05);
        e.pos.x -= g.nx * 0.15; e.pos.z -= g.nz * 0.15;
        g.art = 'wand'; g.t = 0.1; g.los = 0; griffSetzen(e, 0, 0.5); griffSetzen(e, 1, 0.2);
      }
    } else g.los = 0;
  }
  if (!e.klettern) return;
  // Loslassen: Ziel ist weit unten, zu lange geklettert oder kein Halt mehr
  if ((e.kletterLust === 0 && g.t > 0.6 && Math.random() < dt * 2) || g.t > 14) kletterEnde(e, g.nx * 3, 2, g.nz * 3, 1.2);
}

const tmpHand = new THREE.Vector3();
function botUpdate(e, dt) {
  if (spiel.modus === 'sandbox' && spiel.sbFrost) { e.vel.set(0, 0, 0); e.klettern = null; e.schutzT -= dt; return; }   // ❄️ Sandbox: Bots eingefroren
  e.schutzT -= dt; e.sprungT += dt; e.kletterT -= dt; e.faehigT -= dt; e.radarT -= dt; e.waffeT -= dt;
  if (e.klettern && (festgehalten(e) || armlos(e))) e.klettern = null;
  if (e.klettern) {
    e.kiT -= dt;
    if (e.kiT <= 0) { const v = e.vel.clone(); botDenken(e); e.vel.copy(v); }   // weiter überlegen (Ziel, Waffe), aber nicht abspringen
    kletterUpdate(e, dt);
    e.steckT = 0; e.letztePos.copy(e.pos);
    if (e.klettern) return;
  }
  if (festgehalten(e) || (e.knast && !geistModus())) { e.vel.x = e.vel.z = 0; e.kiT = 0.5; }   // 👻 Seeker-Geister dürfen weiter herumlaufen
  else if (e.boden) {
    const r = Math.exp(-dt * 8); e.vel.x *= r; e.vel.z *= r;
    e.kiT -= dt;
    if (e.kiT <= 0 && !armlos(e)) botDenken(e);   // ohne Arme bleibt er liegen
  }
  e.vel.y -= SCHWERKRAFT * dt * (istSandbox() ? sb.schwerkraft : 1) * (karte.schwer ? karte.schwer(e.pos) : 1);
  const vx = e.vel.x, vz = e.vel.z, vy = e.vel.y;
  const k = istSandbox() ? sbSchieben(e, dt, sb.botTempo) : schieben(e.pos, e.vel, e.vel.x * dt, e.vel.y * dt, e.vel.z * dt);
  if (k.boden && !e.boden && vy < -6) laermMachen(e, -vy / 18);
  if (k.huepf) e.vel.y = 13;
  // 🧗 An Wänden und Stämmen festhalten und hochklettern
  if (k.wand && e.kletterT <= 0 && !festgehalten(e) && !armlos(e) && -(vx * k.wnx + vz * k.wnz) > 0.8) {
    if (Math.random() < (grVon(e) > 1.6 || grVon(e) < 0.5 ? 0 : e.kletterLust ?? 0.55)) kletterStart(e, k.wnx, k.wnz);
    else {
      // lieber außen herum: an der Wand entlang abdrehen
      const s = Math.random() < 0.5 ? 1 : -1, t = rnd(3.5, 5);
      e.vel.x = -k.wnz * s * t + k.wnx * 1.5; e.vel.z = k.wnx * s * t + k.wnz * 1.5;
      e.ry = Math.atan2(-e.vel.x, -e.vel.z); e.kletterT = 0.8;
    }
  }
  if (k.wasser) { e.vel.x *= Math.exp(-dt * 2.5); e.vel.z *= Math.exp(-dt * 2.5); }
  e.boden = k.boden;
  // Steckt fest?
  if (e.pos.distanceTo(e.letztePos) < 1.2 * dt) e.steckT += dt; else e.steckT = Math.max(0, e.steckT - dt);
  e.letztePos.copy(e.pos);
  if (e.pos.y < (karte.absturz ?? -5) || Math.abs(e.pos.x) > karte.rand + 6 || Math.abs(e.pos.z) > karte.rand + 6) { if (e === ich && karte.absturz) meldung('🌌 Ins All getrieben!<br><small>Zurück zur Station …</small>', '#9fd8ff', 1.8); zufallsSpawn(e.pos); e.vel.set(0, 0, 0); }
  // 🐒 Hände: aufstützen, abstoßen, nach vorne schwingen (animation.js)
  if (e.aHop) e.aHop.g = SCHWERKRAFT * (karte.schwer ? karte.schwer(e.pos) : 1);
  const hf = 1 - Math.exp(-dt * 24);
  for (let i = 0; i < 2; i++) {
    ANI.hopsHand(e, i, istMonster(e), R * grVon(e), tmpHand, grVon(e));
    if (e.haende[i].distanceToSquared(tmpHand) > 9 * grVon(e) * grVon(e)) e.haende[i].copy(tmpHand); else e.haende[i].lerp(tmpHand, hf);
  }
}

// ---------------------------------------------------------------------
//  🎮 Spielregeln (rechnet nur der Gastgeber / offline)
// ---------------------------------------------------------------------
const spiel = { laeuft: false, modus: 'lava', phase: 'warten', zeit: 0, letzterFaenger: null, siegText: '', sonarT: SONAR_ZEIT, sonarZeigen: 0, aufT: AUFDECK_ZEIT, aufZeigen: 0 };

function spawnen() {
  const liste = [...affen.values()];
  liste.forEach((e, i) => {
    const [x, y, z] = karte.spawn(i, liste.length);
    e.pos.set(x, y, z);
    e.vel.set(0, 0, 0); e.ry = Math.atan2(e.pos.x, e.pos.z);
    e.dranZeit = 0; e.schutzT = 0;
    e.letztePos.copy(e.pos);
  });
  if (ich && karte.startRy != null) ich.ry = karte.startRy;
  if (ich) { gier = ich.ry; nick = -0.25; verlauf.length = 0; for (const h of hand) h.fest = false; }
  if (srAn()) { for (const e of liste) { e.ry = 0; e.srZeit = null; } SR.neu(); }
}
function rundeVorbereiten() {
  spiel.phase = 'warten'; spiel.zeit = 0.1; spiel.letzterFaenger = null; spiel.knastPos = null; spiel.sbFrost = false; spiel.sbAufdeck = false; sbAllesWeg(); sbNormal(); sbZu();
  for (const e of affen.values()) { lavaSetzen(e, false); schleimSetzen(e, false); knastSetzen(e, false); e.waechter = false; e.jagdTot = 0; e.baFest = 0; e.rgFang = e.rgFrei = 0; e.durchT = 0; if (e.maske) { e.maske = false; if (e.modell) kosmetikSetzen(e, e.ko); } e.laerm = 0; e.netzT = e.langsamT = 0; e.faehigT = 3; e.waffeT = 1; e.turboT = 0; e.angriff = null; }
  VW.neu();
  bilderLeeren();
  spawnen();
  if (spiel.modus === 'jagd') sicherePlaetze();   // schon vor dem Start suchen, damit es nicht ruckelt
  if (netz.aktiv) senden_alle({ t: 'spawn' });
}
function rundeStarten() {
  // ⏱️ Rundenzeit + 👹 Monster am Anfang (aus dem Menü / der Lobby)
  const zw = $('zeit').value, hw = $('hunter').value;
  spiel.phase = 'laeuft'; spiel.zeit = zw === 'auto' ? RUNDEN_ZEIT[spiel.modus] : +zw > 0 ? +zw : ENDLOS; spiel.sonarT = SONAR_ZEIT; spiel.aufT = AUFDECK_ZEIT; spiel.aufZeigen = 0;
  if (spiel.modus === 'jagd' && zw === 'auto' && ['daecher', 'freizeitpark', 'spukschloss'].includes(karte.id)) spiel.zeit = 240;   // 🧸 große Karten: weitere Wege, eine Minute mehr
  const liste = [...affen.values()];
  if (spiel.modus === 'sandbox') spiel.zeit = ENDLOS;
  if (spiel.modus === 'speedrun') spiel.zeit = SR_ZEIT;   // ⚡ immer höchstens 5 Minuten
  if (spiel.modus === 'seeker') spiel.zeit = SEEKER_ZEIT;   // 🔎 fest: 2 Minuten, kann man nicht ändern
  if (spiel.modus !== 'frei' && spiel.modus !== 'sandbox' && spiel.modus !== 'speedrun' && spiel.modus !== 'basis' && spiel.modus !== 'verwandlung') {
    const anzahl = spiel.modus === 'seeker' ? 1 : spiel.modus === 'jagd' ? Math.max(1, Math.min(jagdMonster(), liste.length - 1)) : hw === 'auto' ? (spiel.modus === 'raeuber' ? Math.max(1, Math.min(liste.length - 1, Math.round(liste.length / 4))) : spiel.modus !== 'fangen' && liste.length > 7 ? 2 : 1) : Math.max(1, Math.min(+hw, liste.length - 1));
    const gemischt = liste.sort(() => Math.random() - 0.5);
    for (let i = 0; i < anzahl && i < gemischt.length; i++) lavaSetzen(gemischt[i], true);
  }
  if (spiel.modus === 'basis') { spiel.zeit = ENDLOS; for (const e of liste) if (e.art === 'bot') lavaSetzen(e, true); BA.rundeNeu(liste); }
  let kp = null;
  if (spiel.modus === 'raeuber') {
    const p = knastPlatz(liste.length); kp = [r2(p.x), r2(p.y), r2(p.z)];
    const botG = liste.filter(e => e.lava && e.art === 'bot');
    if (liste.filter(e => e.lava).length > 1 && botG.length) botG[0].waechter = true;   // ein Bot bewacht das Gefängnis
  }
  ereignis({ k: 'los', lava: liste.filter(e => e.lava).map(e => e.id), kp });
  if (VW.an()) VW.start(liste);   // 🎭 heimlich auslosen (nach dem Startsignal)
  if (spiel.modus !== 'sandbox') for (const e of liste) if (!e.lava) e.schutzT = START_SCHUTZ;   // ohne Countdown: kurz weglaufen dürfen
  if (spiel.modus === 'jagd') for (const e of liste) if (!e.lava) jagdZurueck(e, true);   // schon am Anfang weit weg von den Monstern
}
function rundeEnde(text) {
  spiel.phase = 'ende'; spiel.zeit = 7; spiel.siegText = text;
  ereignis({ k: 'ende', text });
}
function inWand(p) {
  if (p.y < 0.05) return true;
  for (const l of WW.stand.an ? WW.nahe(p, 0.01) : nurKoll) for (const c of l) {
    if (c.typ === 'box') { if (p.x > c.x0 && p.x < c.x1 && p.y > c.y0 && p.y < c.y1 && p.z > c.z0 && p.z < c.z1) return true; }
    else if (p.y > c.y0 && p.y < c.y1 && Math.hypot(p.x - c.x, p.z - c.z) < c.r) return true;
  }
  return false;
}
function effekteUpdate(dt) {
  // 🪚 Während des Turbos sägt die Motorsäge alles vor dem Monster
  for (const e of affen.values()) if (e.turboT > 0 && istMonster(e) && waffeOk(e.waffe) === 'saege') {
    const p1 = e.pos.clone(); e.angriff = { t: 0.1, p1, p2: p1.clone().addScaledVector(vorwaerts(e), 1.9), r: 0.75 };
  }
  for (const e of affen.values()) if (e.angriff) { e.angriff.t -= dt; if (e.angriff.t <= 0) e.angriff = null; }
}
// Nur zum Anschauen (bei allen): Wolken + fliegende Netze
const bilder = [];
const WOLKE_MAT = new THREE.MeshStandardMaterial({ color: 0x9ab83a, transparent: true, opacity: 0.35, depthWrite: false, roughness: 1 });
const NETZKUGEL_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true });
function bildWolke(p) {
  const g = new THREE.Group(); g.position.copy(p);
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.8, 1.5), 10, 8), WOLKE_MAT); m.position.set(rnd(-1.6, 1.6), rnd(-0.2, 1.2), rnd(-1.6, 1.6)); g.add(m); }
  szene.add(g); bilder.push({ g, t: 7, wolke: true });
}
function bildNetz(p, v) {
  const g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), NETZKUGEL_MAT); g.position.copy(p);
  szene.add(g); bilder.push({ g, t: 1.4, vel: v.clone() });
}
function bilderUpdate(dt) {
  for (let i = bilder.length - 1; i >= 0; i--) {
    const b = bilder[i]; b.t -= dt;
    if (b.vel) { b.vel.y -= 6 * dt; b.g.position.addScaledVector(b.vel, dt); b.g.rotation.x += dt * 8; if (inWand(b.g.position)) b.t = 0; }
    if (b.welle) { const k = 1 - Math.max(0, b.t) / b.t0; b.g.scale.set(0.3 + k * HAMMER_R, 0.3 + k * HAMMER_R, 1); b.g.material.opacity = 1 - k * k; }
    if (b.wolke) { b.g.rotation.y += dt * 0.3; b.g.scale.setScalar(Math.min(1, (7 - b.t) * 2) * (b.t < 1 ? b.t : 1)); }
    if (b.t <= 0) { szene.remove(b.g); if (b.welle) { b.g.geometry.dispose(); b.g.material.dispose(); } bilder.splice(i, 1); }
  }
}
function bilderLeeren() { for (const b of bilder) szene.remove(b.g); bilder.length = 0; leichenWeg(); }

// ---------- Waffen ----------
// 🔨 Hammer: haut auf den Boden → DRUCKWELLE. Alle Affen im Umkreis fliegen weg und sind 💫 benommen.
// ZERPLATZEN geht nur mit dem echten Hammer in der Hand (siehe hammerUpdate).
const HAMMER_R = 5, BENOMMEN_ZEIT = 3.2;
const ANGST_R = 5;     // 😱 so nah (m) muss ein Hunter sein, damit ein redender Affe Angst-Augen bekommt
const PLATT_ZEIT = 1.8;   // 🥞 so lange liegt ein platt gehauener Affe flach wie ein Pfannkuchen da
// 🔨 Der Hammer ist ein ECHTES Ding in der rechten Hand: Arm ausstrecken (rechte Hand-Taste) = Hammer raushalten.
// 💥 Wer den Hammer auch nur BERÜHRT, ZERPLATZT sofort (Kind-Wunsch) – egal wie schnell und egal wo.
const hamV = new THREE.Vector3(), hamD = new THREE.Vector3(), hamK = new THREE.Vector3();
function hammerKopfOrt(e, ziel) {   // wo ist der Hammerkopf gerade? (null = Arm nicht ausgestreckt)
  hamD.subVectors(e.haende[1], e.pos);
  const l = hamD.length();
  if (l < 1.0) return null;
  return ziel.copy(e.haende[1]).addScaledVector(hamD, 0.12 / l);   // der Hammerkopf sitzt direkt am Arm-Ende
}
function hammerUpdate(dt, liste) {
  if (dt <= 0) return;
  for (const o of liste) o.hammerT = (o.hammerT || 0) - dt;
  for (const e of liste) {
    if (!istMonster(e) || waffeOk(e.waffe) !== 'hammer' || festgehalten(e)) { e.hamAlt = null; continue; }
    const hp = hamK.copy(e.haende[1]).addScaledVector(hamD.subVectors(e.haende[1], e.pos).normalize(), 0.12);   // zählt immer, auch wenn der Arm nicht ausgestreckt ist
    if (!e.hamAlt) { e.hamAlt = hp.clone(); e.hamVel = new THREE.Vector3(); }
    // Tempo vom Hammerkopf (etwas geglättet, damit es online nicht ruckelt)
    hamV.subVectors(hp, e.hamAlt).divideScalar(dt); if (hamV.length() > 30) hamV.setLength(30);
    e.hamVel.lerp(hamV, 0.45); e.hamAlt.copy(hp);
    for (const o of liste) {
      if (o === e || istMonster(o) || o.knast || o.schleim || o.gepacktVon || o.zerrupft || o.schutzT > 0 || o.hammerT > 0) continue;
      const dK = Math.hypot(hp.x - o.pos.x, hp.y - (o.pos.y + 0.5), hp.z - o.pos.z);
      if (hp.distanceTo(o.pos) > 0.8 && dK > 0.6) continue;
      const v = Math.max(5, hamV.subVectors(e.hamVel, o.vel).length());   // (nur noch dafür, wie laut es kracht)
      o.hammerT = 0.7; o.klettern = null;
      ereignis({ k: 'hammerhieb', wer: o.id, von: e.id, v: r2(v), p: [r2(hp.x), r2(hp.y), r2(hp.z)] });
      erwischen(e, o); if (!istMonster(e)) return;
    }
  }
}
function hammerSchlag(e, dir) {
  const h = Math.hypot(dir.x, dir.z) || 1, fx = dir.x / h, fz = dir.z / h;
  const ort = new THREE.Vector3(e.pos.x + fx * 1.3, e.pos.y, e.pos.z + fz * 1.3);
  const wer = [];
  for (const o of affen.values()) {
    if (o === e || istMonster(o) || o.knast || o.schleim || o.gepacktVon || o.zerrupft || o.schutzT > 0) continue;
    const d = o.pos.distanceTo(ort);
    if (d > HAMMER_R || Math.abs(o.pos.y - ort.y) > 3) continue;
    o.benommenT = BENOMMEN_ZEIT; o.langsamT = BENOMMEN_ZEIT; wer.push(o.id);
    if (o.art === 'bot') {   // Bots fliegen gleich hier weg (Spieler machen das bei sich selbst)
      const l = Math.hypot(o.pos.x - ort.x, o.pos.z - ort.z) || 1;
      o.vel.set((o.pos.x - ort.x) / l * 6, 6.5, (o.pos.z - ort.z) / l * 6); o.kiT = 0.9; o.klettern = null;
    }
  }
  laermMachen(e, 1);
  ereignis({ k: 'waffe', wer: e.id, w: 'hammer', p: [r2(e.pos.x), r2(e.pos.y), r2(e.pos.z)] });
  ereignis({ k: 'hammerwelle', p: [r2(ort.x), r2(ort.y), r2(ort.z)], von: e.id, wer });
}
function bildWelle(p) {
  for (const [dick, farbe, t] of [[0.07, 0xffb040, 0.55], [0.04, 0xffffff, 0.75]]) {
    const g = new THREE.Mesh(new THREE.TorusGeometry(1, dick, 6, 44), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, depthWrite: false }));
    g.rotation.x = Math.PI / 2; g.position.set(p.x, Math.max(0.08, p.y - R + 0.1), p.z); g.scale.setScalar(0.3);
    szene.add(g); bilder.push({ g, t, t0: t, welle: true });
  }
  for (let k = 0; k < 14; k++) flocke(tmpA.set(p.x + rnd(-1.2, 1.2), p.y - 0.2, p.z + rnd(-1.2, 1.2)), k % 3 === 0);
}
const STICH_WEIT = 2.3;   // 🦴 Arm + Spieße: so weit reicht ein Stich
function waffeHost(e, dir, stichHand = null) {
  const wf = waffeOk(e.waffe);
  if (wf === 'gebiss') return;   // 🧟 beißt nur, was er gepackt hat
  if ((istMz(e) || istKnochen(e)) && !e.waffeAus) return;   // 🦾 Waffe eingefahren
  e.waffeT = WAFFEN[wf].abk;
  const p1 = e.pos.clone();
  if (wf === 'hammer') { hammerSchlag(e, dir); return; }   // 🔨 ganz eigene Waffe: Druckwelle
  if (istSchlag(wf)) e.angriff = { t: 0.3, p1, p2: p1.clone().addScaledVector(dir, (wf === 'zinken' ? STICH_WEIT : 2.0) * grVon(e)), r: wf === 'zinken' ? 0.6 : 0.8, hacke: wf !== 'zinken', stich: wf === 'zinken', getroffen: new Set(), auge: p1.clone().setY(p1.y + augeVon(e)), dir: dir.clone().normalize() };
  else if (wf === 'saege') e.turboT = 4;
  else if (wf === 'keine') return;
  laermMachen(e, wf === 'saege' || wf === 'bohrer' ? 1 : 0.4);
  if (wf === 'zinken') { e.stichHand = stichHand ?? 1 - (e.stichHand ?? 0); if (spiessVoll(e, e.stichHand)) e.stichHand = 1 - e.stichHand; }   // abwechselnd links und rechts
  ereignis({ k: 'waffe', wer: e.id, w: wf, h: e.stichHand ?? 1, p: [r2(e.pos.x), r2(e.pos.y), r2(e.pos.z)] });
}
const hilfP = new THREE.Vector3(), hilfV0 = new THREE.Vector3();
function kollidiert(p) {
  hilfP.copy(p); hilfV0.set(0, 0, 0);
  aufloesen(hilfP, hilfV0);
  return hilfP.distanceTo(p) > 0.02;
}
// 🌀 Bohrer: durch die nächste Wand durchschlüpfen
function durchbohren(e, dir) {
  const auge = e.pos.clone(); auge.y += AUGE;
  strahl.set(auge, dir); strahl.far = 3;
  const t = strahl.intersectObjects(FASSBAR, false)[0];
  if (!t || t.object.userData.art === 'gras') { e.vel.addScaledVector(dir, 8); return false; }
  for (let d = t.distance + 0.45; d < t.distance + 6; d += 0.2) {
    const p = auge.clone().addScaledVector(dir, d); p.y -= AUGE;
    if (p.y < R) p.y = R;
    if (Math.abs(p.x) > karte.rand - 0.6 || Math.abs(p.z) > karte.rand - 0.6) break;
    if (!kollidiert(p)) { e.pos.copy(p); e.vel.set(0, 0, 0); e.letztePos.copy(p); return true; }
  }
  return false;
}
function abstandStrecke(p, a, b) {
  const ab = hilfV0.subVectors(b, a), l2 = ab.lengthSq();
  const t = l2 ? clamp(hilfP.subVectors(p, a).dot(ab) / l2, 0, 1) : 0;
  return p.distanceTo(hilfP.copy(a).addScaledVector(ab, t));
}
// Meine Waffe (Taste R)
// 🦾 Cyborg hält einen Affen: Faust haut das Teil im Fadenkreuz ab (Kopf = gefangen)
let cyborgSchlagT = 0;
function cyborgSchlag() {
  if (!ichPack || performance.now() < cyborgSchlagT) return;
  const hammer = istHammer(ich);
  cyborgSchlagT = performance.now() + (hammer ? 650 : 450);
  ich.schwungT = 0.35;
  if (hammer) { SFX.hieb(); SFX.tap('holz', 1.4); ton(140, 0.2, 0.3, 'sine', 50); }   // 🔨 BONK
  else if (!probe('robofaust', 0.9)) { SFX.hieb(); SFX.tap('metall', 1.2); }
  const teil = teilImGriff(kamera.getWorldDirection(new THREE.Vector3()));
  if (teil) packWunsch('reissen', { teil });
}
// 🧟 FAULZAHN: 1. packen (Hand-Taste halten) · 2. loslassen = ranziehen · 3. R = Kopf beißen · 4. zurückziehen (Maus-Ruck, R oder Arm nach vorne)
const BISS_ZEIT = 0.45, FAUL_PACK = 1.5;
let faulT = 0;
function faulBeissen() {
  if (!ichPack || performance.now() < faulT) return;
  if (ichZupf && ichZupf.biss) { if (!(ich.beissT > 0)) ichZupf.raus = true; return; }
  if ((ichPack.nah || 0) < 0.7) { meldung('🧟 Zu weit weg!<br><small>Lass die Taste los, dann ziehst du ihn zu dir ran</small>', '#c8e07a', 1.2); return; }
  faulT = performance.now() + 450;
  packWunsch('biss', { teil: 'kopf' });
}
function faulHalten(dt) {   // jedes Bild: ranziehen, wegdrücken, Kopf ab
  const P = ichPack, Z = ichZupf && ichZupf.biss ? ichZupf : null;
  if (Z) { Z.zug.multiplyScalar(Math.exp(-dt * 2.2)); if (Z.zug.length() > 0.62 && !(ich.beissT > 0)) Z.raus = true; }
  P.nah = clamp((P.nah || 0) + dt * (Z && Z.raus ? -6 : P.zu ? 4 : -4), 0, 1);
  if (Z && Z.raus && !Z.gesendet && P.nah <= 0) { Z.gesendet = true; packWunsch('reissen', { teil: 'kopf' }); }
}
const faulMund = (j, ziel) => ziel.copy(j.pos).addScaledVector(zW.set(-Math.sin(j === ich ? haltGier : j.ry), 0, -Math.cos(j === ich ? haltGier : j.ry)), 0.77).setY(j.pos.y + 0.5);   // hier hält er den Kopf fest
function waffeAusloesen() {
  if (basisAn()) { if (ich && spiel.laeuft) BA.hacken(); return; }   // ⛏️ R = Spitzhacke
  if (srAn()) { if (ich && spiel.laeuft && spiel.phase === 'laeuft') SR.neustart(); return; }   // ⚡ R = nochmal von vorne
  if (ich && istMz(ich) && istMonster(ich) && spiel.laeuft) { mzUmschalten(ich); return; }   // 🦾 R = Mehrzweckhand umbauen
  if (ich && (istCyborg(ich) || istHammer(ich)) && ichPack) { cyborgSchlag(); return; }
  if (ich && istFaul(ich) && ichPack) { faulBeissen(); return; }
  if (ich && !ichPack && !(ich.spiess && ich.spiess.length) && !affeImGriff(kamera.getWorldDirection(new THREE.Vector3()), 2) && KP.taste()) return;   // 🧸 R auf einen Körper
  if (ich && istKnochen(ich) && istMonster(ich)) {
    if (ich.spiess && ich.spiess.length) {   // Affe steckt drauf → auseinanderreißen
      if (netz.aktiv && !netz.host) senden(netz.conn, { t: 'spiessab' }); else spiessReissen(ich);
    } else {
      ich.waffeAus = !ich.waffeAus;
      meldung(ich.waffeAus ? '🦴 Spieße RAUS!<br><small>Q = links, E = rechts aufspießen · Du bist jetzt langsamer! R = wieder rein</small>' : '🦴 Spieße drin – du bist wieder schnell!<br><small>R = ausfahren</small>', '#9fe8ff', 1.4);
    }
    return;
  }
  if (ich && istHunter(ich) && ichPack) { packWunsch('werfen', { d: r3(kamera.getWorldDirection(new THREE.Vector3())) }); return; }   // 🤾 Hunter: Affen WERFEN   // 🪚 beim Festhalten: E halten zum Sägen
  waffeSpezial();
}
// 🦴 Lebendig aufgespießt (nur der Host entscheidet): o.spiessVon = wer ihn trägt. Zappeln wie beim Packen (packZeit).
const SPIESS_LEBT = 8;   // so lange hängt man höchstens dran
const spiessVoll = (e, h) => !!e.spiess && e.spiess.some(sp => sp.h === h);
function spiessHost(j, o) {
  const h = j.stichHand ? 1 : 0;
  if (o.schutzT > 0 || istMonster(o) || o.schleim || o.knast || o.gepacktVon || o.zerrupft || o.plattT > 0 || spiessVoll(j, h)) return false;
  o.packZeit = SPIESS_LEBT; o.spiessT = 0;
  ereignis({ k: 'aufgespiesst', wer: o.id, von: j.id, h });
  return true;
}
function spiessReissen(j) {   // RATSCH – erst jetzt ist man gefangen
  for (const o of [...affen.values()]) if (o.spiessVon === j.id && istMonster(j) && spiel.phase === 'laeuft') { o.gepacktVon = null; erwischen(j, o, 'rumpf'); }
}
// 🦴 Bot-Knochenspießer: Spieße bremsen → erst ganz nah ausfahren, zustechen, danach wieder rein
function knochenBots() {
  for (const e of affen.values()) {
    if (e.art !== 'bot' || !istKnochen(e) || !istMonster(e) || festgehalten(e) || (istSandbox() && spiel.sbFrost)) continue;
    let ziel = null, dd = 99;
    for (const o of affen.values()) {
      if (o === e || istMonster(o) || o.knast || o.schleim || o.gepacktVon || o.zerrupft || o.plattT > 0 || o.schutzT > 0) continue;
      const d = o.pos.distanceTo(e.pos); if (d < dd) { dd = d; ziel = o; }
    }
    const traegt = !!(e.spiess && e.spiess.length);
    if (!e.waffeAus && dd < 4.5) e.waffeAus = true;
    else if (e.waffeAus && dd > 7 && !traegt) e.waffeAus = false;
    if (ziel && !traegt && dd < STICH_WEIT - 0.2 && e.waffeT <= 0 && waffeBereit(e)) waffeHost(e, new THREE.Vector3().subVectors(ziel.pos, e.pos).normalize());
  }
}
function spiessLebtUpdate(dt) {
  knochenBots();
  for (const o of [...affen.values()]) {
    if (!o.spiessVon) continue;
    const j = affen.get(o.spiessVon);
    o.spiessT = (o.spiessT || 0) + dt;
    if (!armlos(o)) o.packZeit -= dt * (o.art === 'bot' ? rnd(1, 1.6) : 1);   // Bots zappeln von selbst (ohne Arme kann keiner mehr zappeln)
    if (!j || !istMonster(j) || !istKnochen(j) || istMonster(o) || o.packZeit <= 0) {
      o.schutzT = 1.5; ereignis({ k: 'spiessfrei', wer: o.id, von: o.spiessVon });
    } else if (j.art === 'bot' && o.spiessT > 3.5) spiessReissen(j);
  }
}
// 🦴 Knochenspießer: mit EINER Hand zustechen (h = 0 links, 1 rechts, null = abwechselnd)
function knochenStich(h = null, opfer = null) {
  if (!ich || spiel.phase !== 'laeuft' || ich.waffeT > 0 || festgehalten(ich)) return false;
  const dir = opfer ? new THREE.Vector3().subVectors(opfer.pos, ich.pos).normalize() : kamera.getWorldDirection(new THREE.Vector3());
  h ??= 1 - (ich.stichHand ?? 0);
  if (!netz.aktiv || netz.host) waffeHost(ich, dir, h);
  else { ich.stichHand = h; ich.waffeT = WAFFEN.zinken.abk; senden(netz.conn, { t: 'waffe', h, d: [r2(dir.x), r2(dir.y), r2(dir.z)] }); }
  return true;
}
// F (Schrotti / Moderbart mit ausgefahrener Waffe): durch die Wand bohren bzw. Turbo
function waffeSpezial() {
  if (!ich || !istMonster(ich) || spiel.phase !== 'laeuft' || ich.waffeT > 0 || festgehalten(ich) || istHunter(ich) || istFaul(ich)) return;
  if (istMz(ich) && !waffeBereit(ich)) { meldung('🦾 Erst die Waffe ausfahren: R', '#9fe8ff', 1); return; }
  if (istMz(ich) && ichPack) return;
  const wf = waffeOk(ich.waffe);
  const dir = kamera.getWorldDirection(new THREE.Vector3());
  if (wf === 'bohrer') {
    if (durchbohren(ich, dir)) { for (const h of hand) { h.fest = false; h.pauseT = 0.3; } ich.warFest = false; verlauf.length = 0; }
  }
  if (wf === 'saege') ich.turboT = 4;
  if (!netz.aktiv || netz.host) waffeHost(ich, dir);
  else { ich.waffeT = WAFFEN[wf].abk; senden(netz.conn, { t: 'waffe', d: [r2(dir.x), r2(dir.y), r2(dir.z)] }); }
}

function beruehrt(a, b) {
  const ga = grVon(a), gb = grVon(b);   // 📏 bei Größe 1 kommt überall genau das Alte raus
  if (a.angriff && a.angriff.t > 0 && !b.gepacktVon && abstandStrecke(b.pos, a.angriff.p1, a.angriff.p2) < (a.angriff.r - R) * ga + R * gb) {
    if (a.angriff.stich) { if (spiessHost(a, b)) a.angriff = null; return false; }   // 🦴 aufgespießt – aber er LEBT noch! (ein Affe pro Stich)
    if (!a.angriff.hacke) return true;                     // Motorsäge: gefangen
    return hackenTreffer(a, b);                            // Spitzhacke: ein Teil ab – nur der Kopf fängt
  }
  if (b.gepacktVon) return false;
  if (istMonster(a) && (!kannPacken(a) || istCyborg(a))) return false;   // Monster mit Waffe fangen NUR mit der Waffe
  if (a.art !== 'bot' && istMonster(a)) return false;      // Spieler-Hunter/-Schrotti müssen selbst packen (Kopf ab!)
  if (a.pos.distanceTo(b.pos) < 0.5 * ga + 0.4 * gb) return true;
  for (const h of a.haende) if (h.distanceTo(b.pos) < 0.15 * ga + 0.4 * gb) return true;
  for (const h of b.haende) if (h.distanceTo(a.pos) < 0.15 * gb + 0.4 * ga) return true;
  return false;
}
// ⛏️ Spitzhacke trifft: welches Teil? (Spieler: wohin er zielt, Bots: zufällig)
function hackenTreffer(a, b) {
  const ang = a.angriff;
  if (ang.getroffen.has(b.id)) return false;
  ang.getroffen.add(b.id);
  const teile = ZUPF_TEILE.filter(t => !b.fehlt.has(t));
  let teil;
  if (a.art === 'bot') teil = Math.random() < 0.35 ? 'kopf' : teile[Math.floor(Math.random() * teile.length)];
  else {
    const q = zQ.setFromAxisAngle(OBEN, b.ry + Math.PI);
    // Zuerst echt nachschauen, welches Teil unter dem Fadenkreuz ist
    let ziel = null;
    if (b.modell && b.modell.visible) {
      b.modell.updateMatrixWorld(true);
      strahl.set(ang.auge, ang.dir); strahl.far = 3.5 * grVon(a);
      const hit = strahl.intersectObject(b.modell, true).find(h => !h.object.isSprite);
      if (hit) {
        const u = b.modell.userData;
        for (let o = hit.object; o && !ziel; o = o.parent) {
          if (o.userData.t) ziel = o.userData.t;
          else if (u.arme && (u.arme[0] === o || u.haende[0] === o)) ziel = 'armL';
          else if (u.arme && (u.arme[1] === o || u.haende[1] === o)) ziel = 'armR';
        }
        if (ziel && teile.includes(ziel)) { teil = ziel; }
        else ziel = hit.point.clone();   // Rumpf getroffen: das nächste Teil am Trefferpunkt
      }
    }
    let bd = Infinity;
    if (!teil) for (const t of teile) {
      const p = new THREE.Vector3(...TEIL_MITTE[t]).applyQuaternion(q).add(b.pos);
      if (ziel && ziel.isVector3) { const d = p.distanceTo(ziel); if (d < bd) { bd = d; teil = t; } continue; }
      p.sub(ang.auge);
      const al = Math.max(0, p.dot(ang.dir)), d = p.addScaledVector(ang.dir, -al).length();
      if (d < bd) { bd = d; teil = t; }
    }
  }
  if (!teil || teil === 'kopf' || teile.length <= 1) return true;   // 💀 Kopf ab = gefangen
  b.fehlt.add(teil);
  ereignis({ k: 'abgerissen', wer: b.id, von: a.id, teil });
  return false;
}
// 👹 Erwischt! (je nach Spielmodus) – teil = welches Körperteil abgerissen wurde
function erwischen(a, b, teil) {
  if (spiel.modus === 'basis') { BA.gefangen(a, b, teil); return; }   // ⛏️ Beute fallen lassen, im Startraum wieder aufwachen
  if (spiel.modus === 'jagd') {   // 🧸 zählt – und gleich ploppt er ganz weit weg wieder auf
    if (b.jagdTot || spiel.phase !== 'laeuft') return;
    b.jagdTot = 0.01; b.schutzT = 9; a.rgFang = (a.rgFang || 0) + 1;
    ereignis({ k: 'jagdfang', wer: b.id, von: a.id, teil, n: (spiel.faenge || 0) + 1 });
    return;
  }
  if (spiel.modus === 'lava') { lavaSetzen(b, true); ereignis({ k: 'lava', wer: b.id, von: a.id, teil }); }
  else if (spiel.modus === 'parasit') { b.netzT = 0; schleimSetzen(b, true); b.laerm = 0; ereignis({ k: 'schleim', wer: b.id, von: a.id, teil }); }
  else if (spiel.modus === 'sandbox') { b.schutzT = 7; b.sbHeilT = 4.5; ereignis({ k: 'sbfang', wer: b.id, von: a.id, teil }); }   // 🧪 nach kurzer Zeit wieder ganz
  else if (spiel.modus === 'raeuber') { a.rgFang = (a.rgFang || 0) + 1; knastSetzen(b, true); ereignis({ k: 'knast', wer: b.id, von: a.id, teil }); }
  else if (spiel.modus === 'seeker') { knastSetzen(b, true); ereignis({ k: 'plattgemacht', wer: b.id, von: a.id, teil }); }   // 🔎 gefangen = raus
  else if (spiel.modus === 'verwandlung') VW.fang(a, b, teil);   // 🎭 gefangen = raus
  else if (spiel.modus === 'fangen') {
    lavaSetzen(a, false); lavaSetzen(b, true);
    spiel.letzterFaenger = a.id; a.schutzT = 2.5; b.kiT = 0.8;
    ereignis({ k: 'dran', wer: b.id, von: a.id, teil });
  }
}
// ✊ Packen & Reißen – das rechnet der Gastgeber
const ZUPF_TEILE = ['kopf', 'armL', 'armR', 'schwanz'];
const BOHR_TEILE = [...ZUPF_TEILE, 'rumpf'];   // 🌀 Schrotti kann auch in den BAUCH bohren
const FANG_TEILE = ['kopf', 'rumpf'];          // Kopf ab oder Bauch durchbohrt = gefangen
const teilListe = j => j && (istBohrer(j) || istSaege(j) || istHammer(j)) ? BOHR_TEILE : ZUPF_TEILE;   // Bohrer, Säge, Hammer: auch der Bauch
const PACK_MAX = 5;   // so lange kann ein Monster einen Affen festhalten, dann strampelt er sich los
function packHost(j, art, d = {}) {
  if (!j) return;
  if (art === 'zappeln') { if (j.gepacktVon && !armlos(j)) j.packZeit -= 0.3; return; }
  if (art === 'los') { if (j.packOpfer) loslassen(j); return; }
  if (spiel.phase !== 'laeuft' || !istMonster(j) || !kannGreifen(j)) return;
  if (art === 'packen') {
    const o = affen.get(d.wer);
    if (j.packOpfer || !o || o === j || istMonster(o) || o.schleim || o.knast || o.gepacktVon || o.zerrupft || o.schutzT > 0) return;
    if (spiel.modus === 'fangen' && o.id === spiel.letzterFaenger && o.schutzT > 0) return;
    if (j.pos.distanceTo(o.pos) > 3.6 * Math.max(1, grVon(j), grVon(o) * 0.6)) return;
    j.packOpfer = o.id; o.gepacktVon = j.id; o.packZeit = PACK_MAX;
    ereignis({ k: 'gepackt', wer: o.id, von: j.id, h: d.h ? 1 : 0 });
  } else if (art === 'zupf') {
    if (!j.packOpfer || istFaul(j)) return;   // 🧟 reißt nicht mit den Händen
    ereignis({ k: 'zupf', von: j.id, teil: teilListe(j).includes(d.teil) ? d.teil : null });
  } else if (art === 'loch') {
    const o = affen.get(j.packOpfer);
    if (!o || !istBohrer(j) || !LOCH_TEILE.includes(d.teil) || o.fehlt.has(d.teil) || o.durchT > 0) return;
    const zahlen = (a, max) => Array.isArray(a) && a.length === 3 ? a.map(v => clamp(zahl(v), -max, max)) : null;
    const pp = zahlen(d.p, 1), nn = zahlen(d.n, 1), p2 = zahlen(d.p2, 1.5);
    if (!pp || !nn) return;
    o.packZeit = Math.max(o.packZeit, 2.5);
    ereignis({ k: 'loch', wer: o.id, von: j.id, teil: d.teil, p: pp, n: nn, p2, g: d.g && d.teil === 'kopf' ? 1 : 0 });
    // 🌀 DURCHGEBOHRT! Kopf/Bauch: kurz durchschauen lassen, dann gefangen. Arm/Schwanz: fällt ab.
    if (FANG_TEILE.includes(d.teil)) { o.durchT = DURCH_ZEIT; o.durchTeil = d.teil; o.packZeit = Math.max(o.packZeit, DURCH_ZEIT + 1); }
    else ereignis({ k: 'abgerissen', wer: o.id, von: j.id, teil: d.teil });
  } else if (art === 'werfen') {   // 🤾 Hunter wirft den gepackten Affen
    const o = affen.get(j.packOpfer);
    if (!o || !istHunter(j) || !Array.isArray(d.d) || d.d.length !== 3) return;
    const dir = new THREE.Vector3(...d.d.map(v => clamp(zahl(v), -1, 1)));
    if (dir.lengthSq() < 0.1) return;
    dir.normalize();
    j.packOpfer = null; o.gepacktVon = null; o.durchT = 0;
    const v = dir.clone().multiplyScalar(WURF_KRAFT); v.y = Math.max(v.y, 0) + 3;
    const start = j.pos.clone().addScaledVector(dir, 1.1); start.y = Math.max(start.y, j.pos.y + 0.2);
    if (inWand(start)) start.copy(j.pos).y += 0.3;
    ereignis({ k: 'geworfen', wer: o.id, von: j.id, v: r3(v), p: r3(start) });
  } else if (art === 'ritz') {
    const o = affen.get(j.packOpfer);
    if (!o || !(istBohrer(j) || istSaege(j)) || !j.waffeAus || !RITZ_TEILE.includes(d.teil) || o.fehlt.has(d.teil) || o.durchT > 0) return;
    const zahlen = (a, max) => Array.isArray(a) && a.length === 3 ? a.map(v => clamp(zahl(v), -max, max)) : null;
    const pp = zahlen(d.p, 1.2), nn = zahlen(d.n, 1), dd = zahlen(d.d, 0.3) || [0, 0, 0];
    if (!pp || !nn) return;
    const jetztMs = performance.now(); if (jetztMs - (j.ritzMs || 0) < 65) return; j.ritzMs = jetztMs;   // nicht zu viele auf einmal
    o.packZeit = Math.max(o.packZeit, 2.5);
    if (!istSaege(j)) o.schaden[d.teil] = (o.schaden[d.teil] || 0) + 1;   // 🪚 Säge: fängt nur durch echte SCHNITTE
    ereignis({ k: 'ritz', wer: o.id, von: j.id, teil: d.teil, p: pp, n: nn, d: dd, s: istSaege(j) ? 1 : 0 });
    if (!istSaege(j) && o.schaden[d.teil] >= RITZ_MAX[d.teil]) {   // Teil ganz kaputt geritzt
      if (FANG_TEILE.includes(d.teil)) { o.durchT = 0.5; o.durchTeil = d.teil; }
      else ereignis({ k: 'abgerissen', wer: o.id, von: j.id, teil: d.teil });
    }
  } else if (art === 'schnitt') {   // 🪚 ganz durchgesägt – genau da, wo gesägt wurde
    const o = affen.get(j.packOpfer);
    if (!o || !istSaege(j) || !j.waffeAus || !RITZ_TEILE.includes(d.teil) || o.durchT > 0 || !o.zerrupft) return;
    const zahlen = (a, max) => Array.isArray(a) && a.length === 3 ? a.map(v => clamp(zahl(v), -max, max)) : null;
    const pp = zahlen(d.p, 1.2), nn = zahlen(d.n, 1);
    if (!pp || !nn || Math.hypot(...nn) < 0.5) return;
    const jetztMs = performance.now(); if (jetztMs - (j.schnittMs || 0) < 350) return; j.schnittMs = jetztMs;
    o.packZeit = Math.max(o.packZeit, 3);
    o.schnittFang = false;
    ereignis({ k: 'schnitt', wer: o.id, von: j.id, teil: d.teil, p: pp, n: nn });
    if (o.schnittFang) { o.schnittFang = false; j.packOpfer = null; o.gepacktVon = null; erwischen(j, o, d.teil === 'kopf' ? 'kopf' : 'rumpf'); }
  } else if (art === 'biss') {   // 🧟 Faulzahn beißt sich fest
    const o = affen.get(j.packOpfer);
    if (!o || !istFaul(j) || o.gebissen || d.teil !== 'kopf') return;
    o.packZeit = Math.max(o.packZeit, 3);
    ereignis({ k: 'biss', wer: o.id, von: j.id, teil: d.teil });
  } else if (art === 'reissen') {
    const o = affen.get(j.packOpfer);
    if (!o) return;
    const teil = teilListe(j).includes(d.teil) ? d.teil : 'kopf';
    if (istFaul(j)) { if (o.gebissen !== teil) return; o.gebissen = null; }   // erst beißen, dann reißen
    if (FANG_TEILE.includes(teil)) { j.packOpfer = null; o.gepacktVon = null; erwischen(j, o, teil); }   // 💀 Kopf ab / Bauch durchbohrt = gefangen
    else if (!o.fehlt.has(teil)) { o.packZeit = Math.max(o.packZeit, 2.5); ereignis({ k: 'abgerissen', wer: o.id, von: j.id, teil }); }   // nur ein Teil ab
  }
}
function loslassen(j) {
  const o = affen.get(j.packOpfer);
  j.packOpfer = null;
  if (o) { o.durchT = 0; o.gepacktVon = null; o.schutzT = 1.5; o.vel.set(rnd(-2, 2), 4, rnd(-2, 2)); }
  ereignis({ k: 'losgelassen', wer: o ? o.id : null, von: j.id });
}
function packUpdate(dt) {
  for (const j of affen.values()) {
    if (!j.packOpfer) continue;
    const o = affen.get(j.packOpfer);
    if (!o || !istMonster(j) || istMonster(o) || o.schleim || o.knast || spiel.phase !== 'laeuft') { loslassen(j); continue; }
    if (o.durchT > 0) {   // 🌀 durchgebohrt: gleich ist er gefangen
      o.durchT -= dt;
      if (o.durchT <= 0) { j.packOpfer = null; o.gepacktVon = null; erwischen(j, o, o.durchTeil || 'rumpf'); }
      continue;
    }
    if (!armlos(o)) o.packZeit -= dt * (o.art === 'bot' ? rnd(1, 1.6) : 1);   // Bots zappeln von selbst (ohne Arme kann keiner mehr zappeln)
    if (o.packZeit <= 0) loslassen(j);
  }
}
// Ich möchte packen / zupfen / reißen / loslassen / zappeln
function packWunsch(art, d = {}) {
  if (!netz.aktiv || netz.host) packHost(ich, art, d);
  else if (netz.conn) senden(netz.conn, { t: 'pk', a: art, wer: d.wer, h: d.h, teil: d.teil, p: d.p, n: d.n, p2: d.p2, d: d.d, g: d.g });
}
// Welcher Affe ist vor meiner Hand?
function affeImGriff(dir, reich) {
  let best = null, bt = 1e9;
  for (const o of affen.values()) {
    if (o === ich || istMonster(o) || o.schleim || o.knast || o.gepacktVon || o.zerrupft) continue;
    zV.set(o.pos.x - kamera.position.x, o.pos.y + 0.1 - kamera.position.y, o.pos.z - kamera.position.z);
    const t = zV.dot(dir);
    const go = grVon(o), gi = grVon(ich);
    if (t < 0 || t > reich + 0.5 * go) continue;
    if (zV.addScaledVector(dir, -t).length() < 0.55 * go + 0.2 * Math.max(1, gi) && t < bt) { bt = t; best = o; }
  }
  return best;
}
// Wo sitzt ein Körperteil des Affen, den ich gerade halte?
function teilAnker(j, teil, ziel) {
  const q = zQ.setFromAxisAngle(OBEN, j.ry);
  return ziel.set(...TEIL_MITTE[teil]).applyQuaternion(q).add(j.haende[j.packHand]).add(zW.set(0, 0.05, 0));
}
// Hier hält der Hunter den Affen: vor sich, egal wohin er nach oben/unten schaut
// Der Affe dreht nur träge mit: so kannst du mit dem Fadenkreuz auch auf seine Arme zielen
let haltGier = 0;
const BOHR_ZEIT = 1.1;   // so lange muss Schrotti bohren, bis das Teil ab ist
const LOCH_ZEIT = 0.8, LOCH_MAX = 3;   // 🕳️ so lange dauert ein Loch
const DURCH_ZEIT = 1.4;
const GESICHT_ZEIT = 1.8;
// ✏️ FREI RITZEN & BOHREN: wo der Bohrer / die Säge den Körper berührt, reißt der Stoff auf – überall, keine festen Punkte
const RITZ_TEILE = ['kopf', 'rumpf', 'armL', 'armR', 'schwanz'];
// 🤾 WERFEN: Hunter wirft Affen – wer hart an eine Wand klatscht, fliegt auseinander
const WURF_KRAFT = 19, WURF_ZEIT = 1.6, KLATSCH_FANG = 11, KLATSCH_TEIL = 6;
function wurfPruefen(e, dt, rechner) {   // nur wer diesen Affen bewegt, merkt den Aufprall
  if (!(e.geworfenT > 0)) return;
  e.geworfenT -= dt;
  if (!(e === ich || (rechner && e.art === 'bot'))) return;
  const hv = Math.hypot(e.vel.x, e.vel.z);
  if ((e.wurfVor || 0) > KLATSCH_TEIL && e.wurfVor - hv > KLATSCH_TEIL * 0.8) {   // plötzlich gestoppt = KLATSCH!
    const v = e.wurfVor; e.geworfenT = Math.min(e.geworfenT, 0.25);
    if (!netz.aktiv || netz.host) klatschHost(e, v); else senden(netz.conn, { t: 'klatsch', v: r2(v) });
  }
  e.wurfVor = hv;
}
function klatschHost(e, v) {
  const j = affen.get(e.geworfenVon);
  ereignis({ k: 'klatsch', wer: e.id, v: r2(v), p: r3(e.pos) });
  if (!j || !istMonster(j) || istMonster(e) || spiel.phase !== 'laeuft' || e.knast || e.schleim) return;
  if (v >= KLATSCH_FANG) erwischen(j, e, 'kopf');   // 💥 so hart = auseinander!
  else {
    const teile = ['armL', 'armR', 'schwanz'].filter(t => !e.fehlt.has(t));
    if (teile.length) ereignis({ k: 'abgerissen', wer: e.id, von: j.id, teil: teile[Math.floor(Math.random() * teile.length)] });
    e.langsamT = 2;
  }
}
const RITZ_MAX = { kopf: 45, rumpf: 70, armL: 16, armR: 16, schwanz: 12 };   // so viele Risse, dann ist das Teil kaputt
const RITZ_BLEIB = 0.9;
const SCHNITT_ZEIT = 0.85;   // 🪚 so lange an einer Stelle sägen = ganz durch   // 🌀 so lange an einer Stelle bleiben = ganz durchbohren
const RITZ_GEO = new THREE.CircleGeometry(1, 9);
const RITZ_RAND = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const RITZ_INNEN = new THREE.MeshStandardMaterial({ color: 0xf0e8da, roughness: 1, emissive: 0x2a2620, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const ritzBasis = new THREE.Matrix4(), ritzX = new THREE.Vector3(), ritzY = new THREE.Vector3(), ritzZ = new THREE.Vector3();
function ritzMesh(l) {   // ein Riss: dunkler, ausgefranster Rand, innen Watte
  const g = new THREE.Group(); g.userData.t = l.teil; g.userData.lochTeil = true;
  ritzZ.set(...l.n).normalize();
  ritzX.set(...(l.d || [1, 0, 0])); ritzX.addScaledVector(ritzZ, -ritzX.dot(ritzZ));
  const lang = ritzX.length();
  if (lang < 1e-4) ritzX.set(1, 0, 0).addScaledVector(ritzZ, -ritzZ.x).normalize(); else ritzX.divideScalar(lang);
  if (ritzX.lengthSq() < 0.5) ritzX.set(0, 1, 0).addScaledVector(ritzZ, -ritzZ.y).normalize();
  ritzY.crossVectors(ritzZ, ritzX);
  g.quaternion.setFromRotationMatrix(ritzBasis.makeBasis(ritzX, ritzY, ritzZ));
  g.position.set(...l.p).addScaledVector(ritzZ, 0.004);
  const breit = l.s ? 0.03 : 0.022, sx = Math.max(breit, lang * 0.6 + breit * 0.6);
  const a = new THREE.Mesh(RITZ_GEO, RITZ_RAND); a.scale.set(sx * 1.25, breit * 1.25, 1); a.userData.lochTeil = true; g.add(a);
  const b = new THREE.Mesh(RITZ_GEO, RITZ_INNEN); b.scale.set(sx, breit * 0.7, 1); b.position.z = 0.002; b.userData.lochTeil = true; g.add(b);
  if (Math.random() < 0.35) { const w = new THREE.Mesh(WATTE_GEO, WATTE_MAT); w.scale.setScalar(0.012 + Math.random() * 0.01); w.position.set((Math.random() - 0.5) * sx, 0, 0.008); w.userData.lochTeil = true; g.add(w); }
  for (const m of g.children) m.castShadow = false;
  return g;
}
// 🕳️ KRATER: ein echtes Loch, in das man reinschaut (Stencil wie bei lochMesh) – wird größer, je länger man bohrt
function kraterGroesse(g, gr) { g.scale.set(gr, gr, Math.min(gr, 1.7)); }
function kraterMesh(l) {
  const g = new THREE.Group(); g.userData.t = l.teil; g.userData.lochTeil = true;
  const n = new THREE.Vector3(...l.n).normalize();
  g.position.set(...l.p).addScaledVector(n, 0.01);
  g.quaternion.setFromUnitVectors(VORNE_Z, n);
  kraterGroesse(g, l.gr);
  const stueck = (geo, mat, ro, z = 0) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = ro; m.castShadow = false; m.frustumCulled = false; m.position.z = z; m.userData.lochTeil = true; g.add(m); return m; };
  stueck(LOCH_SCHEIBE, LOCH_MASKE, 20);
  stueck(LOCH_TUNNEL, LOCH_WAND, 21);
  stueck(LOCH_SCHEIBE, LOCH_GRUND, 21, -LOCH_TIEFE);
  for (let k = 0; k < 3; k++) { const w = stueck(WATTE_GEO, LOCH_WATTE, 22, -LOCH_TIEFE * (0.5 + k * 0.15)); const a = k * 2.1; w.position.x = Math.cos(a) * LOCH_R * 0.35; w.position.y = Math.sin(a) * LOCH_R * 0.35; w.scale.setScalar(0.018 + k * 0.004); }
  for (let k = 0; k < 5; k++) {   // zerfetzter Watte-Rand
    const a = k / 5 * Math.PI * 2 + l.p[0] * 40, w = new THREE.Mesh(WATTE_GEO, WATTE_MAT);
    w.position.set(Math.cos(a) * LOCH_R * 1.05, Math.sin(a) * LOCH_R * 1.05, 0.003); w.scale.set(0.014, 0.011, 0.008); w.userData.lochTeil = true; g.add(w);
  }
  (l.m ||= []).push(g);
  return g;
}
// Wo berührt mein Fadenkreuz den Affen, den ich festhalte? (jede Stelle, auch Watte-Bäusche)
function ritzZiel() {
  const o = ichPack && affen.get(ichPack.opfer), z = o && o.zerrupft;
  if (!z) return null;
  const dir = kamera.getWorldDirection(new THREE.Vector3());
  strahl.set(kamera.position, dir); strahl.far = 4;
  const hit = strahl.intersectObjects(z.teile.filter(t => RITZ_TEILE.includes(t.name)).map(t => t.g), true).find(h => h.face && !h.object.isSprite && !h.object.userData.lochTeil);
  strahl.far = Infinity;
  if (!hit) return null;
  let p = null;
  for (let ob = hit.object; ob && !p; ob = ob.parent) p = z.teile.find(t => t.g === ob);
  if (!p) return null;
  const lokal = p.g.worldToLocal(hit.point.clone()), m = TEIL_MITTE[p.name];
  const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).applyQuaternion(p.g.getWorldQuaternion(new THREE.Quaternion()).invert());
  if (n.dot(dir.clone().applyQuaternion(p.g.getWorldQuaternion(new THREE.Quaternion()).invert())) > 0) n.negate();
  return { o, teil: p.name, g: p.g, welt: hit.point.clone(), dir, n, pm: new THREE.Vector3(lokal.x + m[0], lokal.y + m[1], lokal.z + m[2]) };
}
const r3 = v => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
function ritzUpdate(e, dt, wo) {   // E gehalten: Spitze auf den Körper, Risse hinterlassen, an einer Stelle bleiben = durchbohren
  const Z = ichZupf, R = ritzZiel(), sae = istSaege(e);
  Z.t = (Z.t || 0) + dt; e.turboT = 0.15;
  if (!R) { Z.letzt = null; Z.anker = null; return wo.copy(kamera.position).addScaledVector(kamera.getWorldDirection(tmpB), 0.7); }
  wo.copy(R.welt).addScaledVector(R.dir, sae ? -0.3 : -0.42);
  wo.addScaledVector(tmpB.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5), 0.02);
  if (Math.random() < dt * 16) flocke(R.welt, Math.random() < 0.25);
  if (sae) {
    if (!Z.saegeTon || Z.t - Z.saegeTon > 1.4) { Z.saegeTon = Z.t; SFX.saegeSchnitt(0.35); }
    // 🪚 ECHT SÄGEN: an einer Stelle hin und her sägen → genau dort durch!
    const S = Z.schnitt;
    if (!S || S.teil !== R.teil || S.mitte.distanceTo(R.pm) > 0.3) Z.schnitt = { teil: R.teil, mitte: R.pm.clone(), summe: R.pm.clone(), n: 1, t: 0, acc: new THREE.Vector3(), letzt: R.pm.clone() };
    else {
      const d = R.pm.clone().sub(S.letzt); S.letzt.copy(R.pm);
      if (d.dot(S.acc) < 0) d.negate();
      S.acc.add(d); S.summe.add(R.pm); S.n++; S.mitte.copy(S.summe).divideScalar(S.n);
      S.t += dt;
      wo.addScaledVector(R.dir, Math.min(1, S.t / SCHNITT_ZEIT) * 0.22);   // Säge geht immer tiefer rein
      if (Math.random() < dt * 25) flocke(R.welt, false);
      if (S.t >= SCHNITT_ZEIT) {
        const qInv = R.g.getWorldQuaternion(new THREE.Quaternion()).invert();
        const V = R.dir.clone().applyQuaternion(qInv);
        const L = S.acc.lengthSq() > 0.04 * 0.04 ? S.acc.clone().normalize() : new THREE.Vector3(1, 0, 0).applyQuaternion(kamera.quaternion).applyQuaternion(qInv);
        const N = new THREE.Vector3().crossVectors(L, V);
        if (N.lengthSq() < 1e-4) N.set(0, 1, 0);
        N.normalize();
        packWunsch('schnitt', { teil: S.teil, p: r3(S.mitte), n: r3(N) });
        Z.schnitt = null;
      }
    }
  }
  else if (Math.random() < dt * 5) SFX.bohren(0.12);
  const L = Z.letzt;
  const weit = L && L.teil === R.teil ? L.p.distanceTo(R.pm) : Infinity;
  if (weit > 0.03 || Z.t - (Z.letztT || 0) > 0.11) {
    const d = L && L.teil === R.teil && weit < 0.25 ? R.pm.clone().sub(L.p) : new THREE.Vector3();
    packWunsch('ritz', { teil: R.teil, p: r3(R.pm), n: r3(R.n), d: r3(d) });
    Z.letzt = { teil: R.teil, p: R.pm.clone() }; Z.letztT = Z.t;
  }
  if (!sae) {   // 🌀 Bohrer: still halten = ganz durch!
    if (Z.anker && Z.anker.teil === R.teil && Z.anker.p.distanceTo(R.pm) < 0.06) {
      Z.bleib += dt; wo.addScaledVector(R.dir, Math.min(1, Z.bleib / RITZ_BLEIB) * 0.25);
      if (Z.bleib >= RITZ_BLEIB) {
        const L2 = lochZiel();
        if (L2) packWunsch('loch', { teil: L2.teil, p: L2.p, n: L2.n, p2: L2.p2 });
        Z.bleib = -1.5;   // kurz warten bis zum nächsten Durchbohren
      }
    } else { Z.anker = { teil: R.teil, p: R.pm.clone() }; Z.bleib = 0; }
  }
  return wo;
}   // 🦷 ins Gesicht bohren dauert länger
// 🦷 Ein Zahn fliegt raus (Kuscheltier-Zähne aus Filz)
const ZAHN_GEO = new THREE.BoxGeometry(0.035, 0.045, 0.02), ZAHN_MAT = new THREE.MeshStandardMaterial({ color: 0xfaf6e8, roughness: 0.5 });
const zaehne = [];
function zahnFliegt(p, rein) {
  const m = new THREE.Mesh(ZAHN_GEO, ZAHN_MAT); m.position.copy(p); szene.add(m);
  const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.6, Math.random() - 0.5).multiplyScalar(3.5);
  if (rein) v.addScaledVector(rein, -1.5);
  zaehne.push({ m, v, t: 1.6, dreh: new THREE.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12) });
  if (zaehne.length > 40) { const z = zaehne.shift(); szene.remove(z.m); }
}
function zaehneUpdate(dt) {
  for (let i = zaehne.length - 1; i >= 0; i--) {
    const z = zaehne[i]; z.t -= dt; z.v.y -= 9 * dt;
    z.m.position.addScaledVector(z.v, dt);
    if (inWand(z.m.position)) { z.m.position.addScaledVector(z.v, -dt); z.v.multiplyScalar(-0.35); }
    z.m.rotation.x += z.dreh.x * dt; z.m.rotation.y += z.dreh.y * dt;
    if (z.t <= 0) { szene.remove(z.m); zaehne.splice(i, 1); }
  }
}   // 🌀 so lange kann man durch den durchgebohrten Affen durchschauen, dann ist er gefangen
const LOCH_TEILE = ['rumpf', 'kopf', 'schwanz', 'armL', 'armR'];
// Wo trifft mein Fadenkreuz den gepackten Affen? → Teil + Punkt (Modell-Koordinaten) + Richtung
function lochZiel() {
  const o = ichPack && affen.get(ichPack.opfer), z = o && o.zerrupft;
  if (!z) return null;
  const teile = z.teile.filter(p => LOCH_TEILE.includes(p.name));
  const dir = kamera.getWorldDirection(new THREE.Vector3());
  strahl.set(kamera.position, dir); strahl.far = 4;
  const hit = strahl.intersectObjects(teile.map(p => p.g), true).find(h => !h.object.isSprite);
  strahl.far = Infinity;
  if (!hit) return null;
  let p = null;
  for (let ob = hit.object; ob && !p; ob = ob.parent) p = teile.find(t => t.g === ob);
  if (!p) return null;
  const lokal = p.g.worldToLocal(hit.point.clone());
  const n = dir.clone().negate().applyQuaternion(p.g.quaternion.clone().invert());
  const m = TEIL_MITTE[p.name];
  // 🌀 Wo kommt der Bohrer HINTEN wieder raus? Von hinten zurück auf dasselbe Teil zielen
  strahl.set(hit.point.clone().addScaledVector(dir, 1.2), dir.clone().negate()); strahl.far = 1.2;
  const raus = strahl.intersectObject(p.g, true).find(h => !h.object.isSprite && !h.object.userData.lochTeil);
  strahl.far = Infinity;
  const aus = p.g.worldToLocal(raus ? raus.point.clone() : hit.point.clone().addScaledVector(dir, 0.25));
  const gesicht = p.name === 'kopf' && n.z > 0.45 && lokal.y < 0.14 && lokal.y > -0.2;   // 🦷 vorne am Kopf = ins Gesicht bohren (Zahnarzt-Check!)
  return { teil: p.name, gesicht, g: p.g, lokal, p: [lokal.x + m[0], lokal.y + m[1], lokal.z + m[2]].map(v => +v.toFixed(3)), n: [n.x, n.y, n.z].map(v => +v.toFixed(3)), p2: [aus.x + m[0], aus.y + m[1], aus.z + m[2]].map(v => +v.toFixed(3)) };
}
// 🕳️ Ein ECHTES Loch: man schaut hinein! (in Modell-Koordinaten, wandert mit dem Körperteil)
// Trick: Die Lochscheibe malt nichts, markiert aber die Pixel (Stencil). Nur dort wird danach der Tunnel
// gezeichnet – auch wenn er eigentlich im Körper drin steckt. So sieht man in ein tiefes Loch voller Watte.
const LOCH_R = 0.085;
const LOCH_MASKE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
const lochInnen = (extra) => new THREE.MeshStandardMaterial({ depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, roughness: 1, ...extra });
const LOCH_TEX = (() => {   // Tunnelwand: vorne hell (Watte), hinten dunkel
  const c = document.createElement('canvas'); c.width = 16; c.height = 64; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#0c0806'); gr.addColorStop(0.55, '#5a4a3e'); gr.addColorStop(0.85, '#d8d0c4'); gr.addColorStop(1, '#f4f0e8');
  g.fillStyle = gr; g.fillRect(0, 0, 16, 64);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`; g.fillRect(Math.random() * 16, Math.random() * 64, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const LOCH_WAND = lochInnen({ map: LOCH_TEX, side: THREE.BackSide }), LOCH_GRUND = lochInnen({ color: 0x1a120c }), LOCH_WATTE = lochInnen({ color: 0xd8d2c8 });
const LOCH_TIEFE = 0.2;
const LOCH_SCHEIBE = new THREE.CircleGeometry(LOCH_R, 20);
const LOCH_TUNNEL = (() => { const geo = new THREE.CylinderGeometry(LOCH_R * 0.55, LOCH_R, LOCH_TIEFE, 18, 1, true); geo.rotateX(Math.PI / 2); geo.translate(0, 0, -LOCH_TIEFE / 2); return geo; })();
const FRANSE_GEO = new THREE.ConeGeometry(0.018, 0.05, 4);
// 🌀 DURCHGEBOHRT: vorne rein, hinten raus – man kann durchschauen!
// Trick 2: Eine Scheibe, die VOR allem gezeichnet wird (renderOrder -10), markiert die Pixel mit 2.
// Der Körper des Affen (lochSchnitt) wird dort nicht gezeichnet → man sieht, was dahinter ist.
const LOCH_VOR = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: 2, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
const LOCH_DURCH_WAND = (() => {
  const c = document.createElement('canvas'); c.width = 16; c.height = 64; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#f4f0e8'); gr.addColorStop(0.2, '#cfc6b8'); gr.addColorStop(0.5, '#7a6a5c'); gr.addColorStop(0.8, '#cfc6b8'); gr.addColorStop(1, '#f4f0e8');
  g.fillStyle = gr; g.fillRect(0, 0, 16, 64);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`; g.fillRect(Math.random() * 16, Math.random() * 64, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return lochInnen({ map: t, side: THREE.BackSide });
})();
function lochSchnitt(g) {   // dieser Körper bekommt echte Durch-Löcher
  g.traverse(o => {
    if (!o.material || o.isSprite || o.userData.lochTeil || o.userData.geschnitten) return;
    o.userData.geschnitten = true;
    const f = x => { const c = x.clone(); c.stencilWrite = true; c.stencilRef = 2; c.stencilFunc = THREE.NotEqualStencilFunc; c.stencilFail = c.stencilZFail = c.stencilZPass = THREE.KeepStencilOp; return c; };
    o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material);
  });
}
function lochRand(g, z, aussen) {   // ausgefranster Watte-Rand + Stofffetzen an einem Lochende
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + (k % 3) * 0.3, r = LOCH_R * (1.05 + (k % 2) * 0.1);
    const w = new THREE.Mesh(WATTE_GEO, WATTE_MAT); w.position.set(Math.cos(a) * r, Math.sin(a) * r, z + aussen * 0.004); w.scale.set(0.013 + (k % 3) * 0.004, 0.012 + (k % 2) * 0.005, 0.01); w.userData.lochTeil = true; g.add(w);
  }
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * Math.PI * 2 + 0.4, f = new THREE.Mesh(FRANSE_GEO, LOCH_STOFF);
    f.position.set(Math.cos(a) * LOCH_R * 1.12, Math.sin(a) * LOCH_R * 1.12, z + aussen * 0.01); f.rotation.z = a - Math.PI / 2; f.rotation.x = 0.7 * aussen; f.userData.lochTeil = true; g.add(f);
  }
}
function durchLochMesh(l) {
  const g = new THREE.Group(); g.userData.t = l.teil;
  const n = new THREE.Vector3(...l.n).normalize(), gr = l.gr || 1;
  const p1 = new THREE.Vector3(...l.p), p2 = new THREE.Vector3(...l.p2);
  const lang = Math.max(0.05, p1.distanceTo(p2)) / gr + 0.03;
  g.position.copy(p1).addScaledVector(n, 0.012);
  g.quaternion.setFromUnitVectors(VORNE_Z, n);
  g.scale.setScalar(gr);
  const stueck = (geo, mat, ro, z = 0) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = ro; m.castShadow = false; m.frustumCulled = false; m.position.z = z; m.userData.lochTeil = true; g.add(m); return m; };
  stueck(LOCH_SCHEIBE, LOCH_VOR, -10); stueck(LOCH_SCHEIBE, LOCH_VOR, -10, -lang).rotation.y = Math.PI;   // nur die Seite, die zu mir schaut   // Körper hier wegschneiden (vorne + hinten)
  stueck(LOCH_SCHEIBE, LOCH_MASKE, 20); stueck(LOCH_SCHEIBE, LOCH_MASKE, 20, -lang).rotation.y = Math.PI;   // Tunnel markieren
  const tunnel = new THREE.CylinderGeometry(LOCH_R * 0.9, LOCH_R * 0.9, lang, 18, 1, true); tunnel.rotateX(Math.PI / 2); tunnel.translate(0, 0, -lang / 2);
  stueck(tunnel, LOCH_DURCH_WAND, 21);
  lochRand(g, 0, 1); lochRand(g, -lang, -1);
  return g;
}
function lochMesh(l) {
  if (l.p2) return durchLochMesh(l);
  const g = new THREE.Group(); g.userData.t = l.teil;
  const n = new THREE.Vector3(...l.n).normalize(), gr = l.gr || 1;
  g.position.set(...l.p).addScaledVector(n, 0.012);
  g.quaternion.setFromUnitVectors(VORNE_Z, n);
  g.scale.setScalar(gr);
  const stueck = (geo, mat, ro) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = ro; m.castShadow = false; m.frustumCulled = false; g.add(m); return m; };
  stueck(LOCH_SCHEIBE, LOCH_MASKE, 20);                      // 1) Loch markieren
  stueck(LOCH_TUNNEL, LOCH_WAND, 21);                         // 2) Tunnelwand hineinzeichnen
  stueck(LOCH_SCHEIBE, LOCH_GRUND, 21).position.z = -LOCH_TIEFE;   // 3) dunkler Grund
  for (let k = 0; k < 4; k++) {                                // 4) Watte tief drin
    const w = stueck(WATTE_GEO, LOCH_WATTE, 22); const a = k * 1.7;
    w.position.set(Math.cos(a) * LOCH_R * 0.35, Math.sin(a) * LOCH_R * 0.35, -LOCH_TIEFE * (0.55 + (k % 2) * 0.25)); w.scale.setScalar(0.02 + (k % 3) * 0.006);
  }
  // ausgefranster Watte-Rand + zerrissene Stofffetzen, die nach außen stehen
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + (k % 3) * 0.3, r = LOCH_R * (1.05 + (k % 2) * 0.1);
    const w = new THREE.Mesh(WATTE_GEO, WATTE_MAT); w.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.004); w.scale.set(0.013 + (k % 3) * 0.004, 0.012 + (k % 2) * 0.005, 0.01); g.add(w);
  }
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * Math.PI * 2 + 0.4, f = new THREE.Mesh(FRANSE_GEO, l.stoff || LOCH_STOFF);
    f.position.set(Math.cos(a) * LOCH_R * 1.12, Math.sin(a) * LOCH_R * 1.12, 0.01); f.rotation.z = a - Math.PI / 2; f.rotation.x = 0.7; g.add(f);
  }
  if (!l.klein) { const w = new THREE.Mesh(WATTE_GEO, WATTE_MAT); w.scale.setScalar(0.03); w.position.set(LOCH_R * 0.5, -LOCH_R * 0.9, 0.03); g.add(w); }   // Watte quillt raus
  return g;
}
const LOCH_STOFF = new THREE.MeshStandardMaterial({ color: 0x9a7a5a, roughness: 1 });
function loecherAnbauen(modell, e) {
  for (const l of e.ritze || []) if (!l.teil.startsWith('arm') && !(e.fehlt && e.fehlt.has(l.teil))) modell.add(l.krater ? kraterMesh(l) : ritzMesh(l)); for (const l of e.loecher || []) if (!l.teil.startsWith('arm') && !(e.fehlt && e.fehlt.has(l.teil))) modell.add(lochMesh(l)); if ((e.loecher || []).some(l => l.p2)) lochSchnitt(modell); return modell; }
const bohrZeit = teil => teil === 'rumpf' ? 1.6 : BOHR_ZEIT;   // durch den dicken Bauch dauert es länger
function haltGierUpdate() {
  let d = gier - haltGier; d = Math.atan2(Math.sin(d), Math.cos(d));
  const MAX = 0.6;
  if (d > MAX) haltGier = gier - MAX; else if (d < -MAX) haltGier = gier + MAX;
}
const haltePunkt = (e, ziel) => { const n = e === ich && ichPack ? ichPack.nah || 0 : 0, w = (1.25 - n * 0.5) * grVon(e); return ziel.set(e.pos.x - Math.sin(haltGier) * w, e.pos.y + (AUGE - 0.75 + n * 0.4) * grVon(e), e.pos.z - Math.cos(haltGier) * w); };   // nah = 🧟 zu mir rangezogen
const TEIL_NAME = { rumpf: '🎯 BAUCH', kopf: '💀 KOPF', armL: '💪 Arm', armR: '💪 Arm', fussL: '🦶 Fuß', fussR: '🦶 Fuß', schwanz: '🐒 Schwanz' };
function teilImGriff(dir) {
  const halt = haltePunkt(ich, new THREE.Vector3());
  let best = null, bd = 0.45;
  const opfer = ichPack && affen.get(ichPack.opfer);
  for (const t of teilListe(ich)) {
    if (opfer && opfer.fehlt.has(t)) continue;
    const p = new THREE.Vector3(...TEIL_MITTE[t]).applyQuaternion(zQ.setFromAxisAngle(OBEN, ich.ry)).add(halt).sub(kamera.position);   // fester Haltepunkt, nicht die wackelnde Hand
    const along = p.dot(dir); if (along < 0) continue;
    const d = p.addScaledVector(dir, -along).length();
    if (d < bd) { bd = d; best = t; }
  }
  return best;
}
function packAllesWeg() {
  for (const e of affen.values()) {
    e.gepacktVon = null; e.spiessVon = null; e.packOpfer = null; e.zupfTeil = null; if (istKnochen(e)) { e.waffeAus = false; e.mzA = 0; }
    if (e.zerrupft && e.zerrupft.manuell) zerrupftWeg(e);
  }
  ichPack = null; ichZupf = null;
}
let ichPack = null, ichZupf = null;

function regelnUpdate(dt) {
  if (spiel.modus === 'frei') { spiel.phase = 'laeuft'; return; }
  spiel.zeit -= dt;
  if (spiel.phase === 'warten') {
    if (spiel.zeit <= 0) rundeStarten();
    return;
  }
  if (spiel.phase === 'ende') { if (spiel.zeit <= 0) lobbyBetreten(); return; }   // 🏠 nach dem Match zurück in die Lobby
  const liste = [...affen.values()];
  for (const e of liste) e.schutzT -= e.art === 'bot' ? 0 : dt;   // Bots zählen selbst runter
  if (spiel.modus === 'speedrun') {   // ⚡ Wer ist am schnellsten im Ziel?
    const fertig = liste.filter(e => e.srZeit != null).sort((a, b) => a.srZeit - b.srZeit);
    if (liste.length > 1 && fertig.length === liste.length && spiel.zeit > 30) spiel.zeit = 30;   // alle da: noch 30 Sekunden zum Verbessern
    if (spiel.zeit <= 0) rundeEnde(fertig.length ? `⚡ Schnellster: ${fertig[0].name} mit ${SR.zeitText(fertig[0].srZeit)} ${SR.medaille(fertig[0].srZeit)}` : '⏳ Die 5 Minuten sind um – nächstes Mal klappt es!');
    return;
  }
  packUpdate(dt);
  spiessLebtUpdate(dt);   // 🦴
  hammerUpdate(dt, liste);   // 🔨 der Hammer in der Hand trifft, wer reinrennt
  // 📡 Aufdeckung: alle 30 Sekunden sieht jeder jeden
  if (spiel.modus === 'basis') { BA.regeln(dt, liste); return; }
  if (spiel.modus !== 'sandbox' || spiel.sbAufdeck) spiel.aufT -= dt;
  if (spiel.aufT <= 0) { spiel.aufT = AUFDECK_ZEIT; ereignis({ k: 'aufdeckung' }); }
  if (spiel.modus === 'lava') {
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.schutzT > 0 || !beruehrt(a, b)) continue;
        erwischen(a, b);
      }
    }
    const frei = liste.filter(e => !e.lava);
    if (frei.length === 0) rundeEnde('👹 Die Monster haben ALLE erwischt!');
    else if (spiel.zeit <= 0) rundeEnde(`🐒 Überlebt: ${frei.map(e => e.name).join(', ')}!`);
  } else if (spiel.modus === 'parasit') {
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.schleim || b.schutzT > 0 || !beruehrt(a, b)) continue;
        erwischen(a, b);
      }
    }
    // Freunde befreien: einen eingeschleimten Affen berühren
    for (const a of liste) {
      if (a.lava || a.schleim) continue;
      for (const b of liste) {
        if (!b.schleim || !beruehrt(a, b)) continue;
        schleimSetzen(b, false); b.schutzT = 3;
        ereignis({ k: 'befreit', wer: b.id, von: a.id });
      }
    }
    spiel.sonarT -= dt;
    if (spiel.sonarT <= 0) { spiel.sonarT = SONAR_ZEIT; ereignis({ k: 'sonar' }); }
    const frei = liste.filter(e => !e.lava && !e.schleim);
    if (frei.length === 0) rundeEnde('🦠 Der Parasit hat ALLE eingeschleimt!');
    else if (spiel.zeit <= 0) rundeEnde(`🐒 Die Affen haben überlebt: ${frei.map(e => e.name).join(', ')}!`);
  } else if (spiel.modus === 'sandbox') {
    // 🧪 Sandbox: alles ausprobieren, keiner gewinnt. Erwischte Affen sind nach ein paar Sekunden wieder ganz.
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.schutzT > 0 || !beruehrt(a, b)) continue;
        erwischen(a, b);
      }
    }
    for (const o of liste) {
      if (o.sbHeilT > 0) { o.sbHeilT -= dt; if (o.sbHeilT <= 0 && !o.gepacktVon) { o.fehlt.clear(); o.loecher = []; o.ritze = []; o.ritzN = {}; o.schaden = {}; ereignis({ k: 'sbheil', wer: o.id }); } }
      else if ((o.fehlt.size || (o.loecher.length || o.ritze.length)) && !o.gepacktVon && !o.zerrupft) o.sbHeilT = 9;
    }
  } else if (spiel.modus === 'jagd') {
    // 🔁 Immer-Wieder-Fangen: die Monster brauchen 15 Fänge, die Affen kommen immer wieder
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.jagdTot || b.schutzT > 0 || !beruehrt(a, b)) continue;
        erwischen(a, b);
      }
    }
    for (const b of liste) if (b.jagdTot) { b.jagdTot += dt; if (b.jagdTot > 8 || (b.jagdTot > 0.8 && !b.zerrupft && !(b.plattT > 0))) jagdZurueck(b); }
    if (spiel.zeit <= 30 && spiel.zeit + dt > 30) ereignis({ k: 'rgwarn' });
    const top = [...liste].sort((x, y) => (y.rgFang || 0) - (x.rgFang || 0))[0];
    const bester = top && top.rgFang ? ` · ⭐ ${top.name} (${top.rgFang}×)` : '';
    if (spiel.faenge >= JAGD_ZIEL) rundeEnde(`👹 Die Monster gewinnen! ${JAGD_ZIEL} Mal erwischt!${bester}`);
    else if (spiel.zeit <= 0) rundeEnde(`🐒 Die Affen gewinnen! Nur ${spiel.faenge} von ${JAGD_ZIEL} erwischt!${bester}`);
  } else if (spiel.modus === 'seeker') {
    // 🔎 Seeker: 1 Seeker gegen 4 Affen. Wer gefangen ist, ist raus (Geist) bis zum Ende.
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.knast || b.schutzT > 0 || !beruehrt(a, b)) continue;
        erwischen(a, b);
      }
    }
    const frei = liste.filter(e => !e.lava && !e.knast);
    if (spiel.zeit <= 30 && spiel.zeit + dt > 30) ereignis({ k: 'rgwarn' });
    if (frei.length === 0) rundeEnde('🔎 Der Seeker hat ALLE Affen gefangen!');
    else if (spiel.zeit <= 0) rundeEnde(`🐒 Die Affen gewinnen! Nicht gefangen: ${frei.map(e => e.name).join(', ')}`);
  } else if (spiel.modus === 'verwandlung') {
    VW.regeln(dt, liste);   // 🎭
  } else if (spiel.modus === 'raeuber') {
    for (const a of liste) {
      if (!a.lava) continue;
      for (const b of liste) {
        if (b.lava || b.knast || b.schutzT > 0 || !beruehrt(a, b)) continue;
        erwischen(a, b);
      }
    }
    // 🔓 Ausbruch: ein freier Räuber berührt das Gefängnis → ALLE kommen raus
    const kp = spiel.knastPos, drin = liste.filter(e => e.knast && !e.zerrupft && !e.gepacktVon);
    if (kp && drin.length) for (const a of liste) {
      if (a.lava || a.knast || festgehalten(a) || Math.abs(a.pos.y - kp.y) > 3) continue;
      const nah = p => Math.hypot(p.x - kp.x, p.z - kp.z);
      if (nah(a.pos) > KNAST_R + 0.7 && nah(a.haende[0]) > KNAST_R + 0.25 && nah(a.haende[1]) > KNAST_R + 0.25) continue;
      for (const b of drin) { knastSetzen(b, false); b.schutzT = 4; b.fehlt.clear(); b.kiT = 0; }
      a.schutzT = Math.max(a.schutzT, 1.5); a.rgFrei = (a.rgFrei || 0) + drin.length;
      ereignis({ k: 'ausbruch', von: a.id, wer: drin.map(e => e.id) });
      break;
    }
    const frei = liste.filter(e => !e.lava && !e.knast);
    // 🏅 Wer war am besten?
    const bester = (feld, text) => { const b = [...liste].sort((x, y) => (y[feld] || 0) - (x[feld] || 0))[0]; return b && b[feld] > 0 ? ` · ${text}: ${b.name} (${b[feld]}×)` : ''; };
    const orden = () => bester('rgFang', '⭐ Bester Gendarm') + bester('rgFrei', '🦸 Bester Befreier');
    if (spiel.zeit <= 30 && spiel.zeit + dt > 30) ereignis({ k: 'rgwarn' });
    if (frei.length === 0) rundeEnde('👮 Die Gendarmen haben ALLE Räuber eingesperrt!' + orden());
    else if (spiel.zeit <= 0) rundeEnde(`🦹 Die Räuber gewinnen! Noch frei: ${frei.map(e => e.name).join(', ')}` + orden());
  } else if (spiel.modus === 'fangen') {
    const faenger = liste.find(e => e.lava);
    if (faenger) {
      faenger.dranZeit += dt;
      for (const b of liste) {
        if (b === faenger || b.schutzT > 0) continue;
        if (!beruehrt(faenger, b)) continue;
        erwischen(faenger, b);
        break;
      }
    }
    if (spiel.zeit <= 0) {
      const sieger = [...liste].sort((a, b) => a.dranZeit - b.dranZeit)[0];
      rundeEnde(`🏆 ${sieger.name} war am kürzesten dran (${Math.round(sieger.dranZeit)} s)!`);
    }
  }
}

// ---------------------------------------------------------------------
//  🧸 Erwischt! Der Affe fällt auseinander wie ein Kuscheltier
//     (Watte und Sternchen statt Blut) und setzt sich mit Plopp wieder zusammen
// ---------------------------------------------------------------------
const ZERRUPF_ZEIT = 2.4, ZERRUPF_FLIEG = 1.4;
// 🧸 LEICHEN: wer erwischt wird, lässt seinen zerrupften Kuscheltier-Körper liegen (bis zur nächsten Runde)
const leichen = [], LEICHEN_MAX = 14;
// Jedes Stück bekommt einen Namen, der bei allen Spielern gleich ist (wichtig fürs Online-Spielen)
function leicheDazu(teile, e) {
  if (e) { e.leichenNr = (e.leichenNr || 0) + 1; for (const p of teile) { p.id = `${e.id}.${e.leichenNr}.${p.idName || p.name || 's'}`; p.t = 0; p.g.visible = true; } }
  leichen.push({ teile, t: 0 });
  while (leichen.length > LEICHEN_MAX) leicheWeg(leichen.shift());
}
function leicheMachen(e) {
  const z = e.zerrupft; if (!z) return;
  if (z.teile.every(p => !p.g.visible)) { leicheWeg({ teile: z.teile }); z.teile = []; return; }   // 🦴 steckt auf dem Spieß
  leicheDazu(z.teile, e);
  z.teile = [];
}
function leicheWeg(L) { for (const p of L.teile) { szene.remove(p.g); p.g.traverse(o => { if (o.geometry && o.geometry !== WATTE_GEO && o.geometry !== LOCH_SCHEIBE && o.geometry !== LOCH_TUNNEL && o.geometry !== RITZ_GEO) o.geometry.dispose(); }); } }
function leichenWeg() { while (leichen.length) leicheWeg(leichen.pop()); for (const e of affen.values()) e.leichenNr = 0; fetzenWeg(); }
function leichenUpdate(dt) { if (KP) KP.update(dt); }   // fallen, liegen, getragen werden → koerper.js
let KP = null;   // 🧸 Spielen mit den Körpern (wird unten gebaut)
const WATTE_MAT = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
const STERN_MAT = new THREE.MeshBasicMaterial({ color: 0xffe14a });
const WATTE_GEO = new THREE.SphereGeometry(1, 8, 6), STERN_GEO = new THREE.OctahedronGeometry(1);
const flocken = [];
const TEIL_MITTE = { rumpf: [0, -0.05, 0], kopf: [0, 0.5, 0.05], fussL: [-0.17, -0.42, 0.08], fussR: [0.17, -0.42, 0.08], schwanz: [0, 0.02, -0.62], armL: [-0.3, 0.12, 0.03], armR: [0.3, 0.12, 0.03] };
// Hier quillt die Watte heraus (bezogen auf die Mitte des Teils)
const WATTE_AN = { rumpf: [[0, 0.42, 0], [-0.3, 0.17, 0.03], [0.3, 0.17, 0.03]], kopf: [[0, -0.3, 0]], fussL: [[0, 0.1, 0]], fussR: [[0, 0.1, 0]], schwanz: [[0, -0.25, 0.27]], armL: [[0, 0.02, 0]], armR: [[0, 0.02, 0]] };
function watteBausch(eltern, x, y, z, gr) {
  for (let k = 0; k < 4; k++) {
    const w = new THREE.Mesh(WATTE_GEO, WATTE_MAT);
    w.position.set(x + rnd(-0.6, 0.6) * gr, y + rnd(-0.2, 0.6) * gr, z + rnd(-0.6, 0.6) * gr);
    w.scale.setScalar(gr * rnd(0.6, 1.1)); eltern.add(w);
  }
}
function flocke(p, stern) {
  const m = new THREE.Mesh(stern ? STERN_GEO : WATTE_GEO, stern ? STERN_MAT : WATTE_MAT);
  const gr = stern ? rnd(0.06, 0.1) : rnd(0.04, 0.09);
  m.position.copy(p); m.scale.setScalar(gr); szene.add(m);
  flocken.push({ m, v: new THREE.Vector3(rnd(-3, 3), rnd(1.5, 5), rnd(-3, 3)), t: stern ? rnd(0.6, 1) : rnd(1.2, 2), gr, stern });
}
const PACK_ZEIT = 0.95;   // so lange hält das Monster den Affen fest und zieht
const STRANG_GEO = new THREE.CylinderGeometry(0.07, 0.09, 1, 8);
function vorwaerts(e) { return new THREE.Vector3(-Math.sin(e.ry), 0, -Math.cos(e.ry)); }
// Wo hält das Monster den Affen? (vor dem Bauch, bei mir vor der Kamera)
function packPunkt(j) {
  const v = vorwaerts(j);
  if (j === ich) return kamera.position.clone().addScaledVector(v, 1.15).add(new THREE.Vector3(0, -0.2, 0));
  return j.pos.clone().addScaledVector(v, 1.05).add(new THREE.Vector3(0, 0.35, 0));
}
let ichHandZiel = [null, null];   // wenn gesetzt: dorthin greifen meine Ich-Hände
function zerrupfen(e, jaeger, manuell = false) {
  if (!e || e.zerrupft) return;
  if (jaeger && (jaeger === e || jaeger.packT > 0)) jaeger = null;
  const modell = loecherAnbauen(baueAffe(e.farbe, koVon(e), e.fehlt), e), u = modell.userData;
  // Gepackt: der Affe schaut das Monster an. Sonst: so wie er gerade dasteht
  const basisQ = new THREE.Quaternion().setFromAxisAngle(OBEN, jaeger ? jaeger.ry : e.ry + Math.PI);
  const mitte = jaeger ? packPunkt(jaeger) : e.pos.clone();
  const gruppen = {};
  for (const c of [...modell.children]) { const t = c.userData.t; if (t) (gruppen[t] ||= new THREE.Group()).add(c); }
  for (const name of ['armL', 'armR']) {            // Arme (mit Hand) als eigene Teile
    if (e.fehlt.has(name)) continue;
    const g = gruppen[name] = new THREE.Group(), [x, y, z] = TEIL_MITTE[name];
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.5, 10, 1, true), u.fell); a.position.set(x, y - 0.25, z); g.add(a);
    const h = baueHand(u.hautM); h.position.set(x, y - 0.55, z); g.add(h);
  }
  const teile = [];
  for (const [name, g] of Object.entries(gruppen)) {
    const lokal = new THREE.Vector3(...TEIL_MITTE[name]);
    for (const c of g.children) c.position.sub(lokal);
    for (const [x, y, z] of WATTE_AN[name]) watteBausch(g, x, y, z, name === 'rumpf' ? 0.1 : 0.08);
    g.traverse(o => { o.castShadow = true; });
    g.position.copy(mitte).add(lokal.clone().applyQuaternion(basisQ)); g.quaternion.copy(basisQ);
    szene.add(g);
    teile.push({ g, name, lokal, v: new THREE.Vector3(), dreh: new THREE.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), start: new THREE.Vector3(), startQ: new THREE.Quaternion(), da: false });
  }
  const z = e.zerrupft = { teile, t: 0, pack: manuell ? Infinity : jaeger ? (istFaul(jaeger) ? FAUL_PACK : PACK_ZEIT) : 0, jaeger, basisQ, mitte, strang: null, gerissen: false, manuell };
  e.zerrupftT = ZERRUPF_ZEIT + z.pack;
  if (e === ich) { for (const h of hand) h.fest = false; teile.find(p => p.name === 'kopf').g.visible = false; }
  if (manuell) {
    z.strang = new THREE.Mesh(STRANG_GEO, WATTE_MAT); z.strang.visible = false; szene.add(z.strang);
    SFX.packen();
  } else if (jaeger) {
    jaeger.packT = z.pack; jaeger.vel.set(0, 0, 0);
    z.strang = new THREE.Mesh(STRANG_GEO, WATTE_MAT); z.strang.visible = false; szene.add(z.strang);
    SFX.packen();
  } else reissen(e);
}
// RATSCH! Teile fliegen los
function reissen(e, teil = 'kopf') {
  const z = e.zerrupft; z.gerissen = true; z.pack = Math.min(z.pack, z.t);
  let zug = z.jaeger ? new THREE.Vector3(1, 0.5, 0).applyQuaternion(z.basisQ).normalize() : null;   // Richtung, in die gezogen wird
  const gezogen = z.teile.find(p => p.name === teil) || z.teile.find(p => p.name === 'kopf');
  if (z.manuell) {
    const anker = new THREE.Vector3(...TEIL_MITTE[gezogen.name]).applyQuaternion(z.basisQ).add(z.mitte);
    zug = gezogen.g.position.clone().sub(anker); zug.y += 0.3;
    if (zug.lengthSq() < 0.01) zug.set(0, 1, 0);
    zug.normalize();
  }
  const rumpf = z.teile.find(p => p.name === 'rumpf').g.position;
  for (const p of z.teile) {
    const v = p.v.subVectors(p.g.position, rumpf); v.y = 0;
    if (v.lengthSq() < 0.01) v.set(rnd(-1, 1), 0, rnd(-1, 1));
    v.normalize().multiplyScalar(p.name === 'rumpf' ? rnd(0.4, 1) : rnd(2.5, 4.5));
    v.y = p.name === 'kopf' ? rnd(5, 6.5) : p.name === 'rumpf' ? rnd(1.5, 2.5) : rnd(3, 5.5);
    if (zug && p === gezogen) v.addScaledVector(zug, 4);
    if (zug && p.name === 'rumpf') v.addScaledVector(zug, -2.5);
  }
  if (z.strang) { szene.remove(z.strang); z.strang = null; }
  if (teil === 'rumpf') bauchLoch(e, gezogen);
  const wo = gezogen.g.position;
  for (let k = 0; k < 22; k++) flocke(wo, false);
  for (let k = 0; k < 12; k++) flocke(wo, true);
  const d = ich ? ich.pos.distanceTo(wo) : 0;
  SFX.reissen(clamp(1 - d / 40, 0.1, 1));
  if (z.jaeger) { z.jaeger.packT = 0; if (z.jaeger === ich) ichHandZiel = [null, null]; }
}
// 💥 ZERPLATZT (Hammertimer): Stoff-Fetzen fliegen in alle Richtungen, der Kopf mit Hut saust hoch,
//    der Körper sackt flach zusammen und auf dem Boden bleibt ein Watte-Klecks. Nur Stoff und Watte!
const FETZEN_MAX = 130, KLECKS_MAX = 260, FETZEN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, map: FELL_TEX, roughness: 1, side: THREE.DoubleSide });
const fetzen = [], fetzenGeos = new Map(), fzV = new THREE.Vector3(), fzM = new THREE.Matrix4(), fzQ = new THREE.Quaternion(), fzS = new THREE.Vector3();
let klecks = null, klecksNr = 0;
// Gewölbtes Stück Fell mit zackigem Rand: außen Fellfarbe, innen weiße Watte
function fetzenGeo(farbe) {
  if (fetzenGeos.has(farbe)) return fetzenGeos.get(farbe);
  const c = new THREE.Color(farbe), liste = [];
  for (let art = 0; art < 5; art++) {
    const pos = [], col = [], uv = [], idx = [], N = 11, weit = 0.55 + art * 0.09, zack = Array.from({ length: N }, () => rnd(0.55, 1.15));
    for (const innen of [0, 1]) {
      const start = pos.length / 3, rr = innen ? 0.86 : 1;
      for (let ring = 0; ring <= 3; ring++) for (let k = 0; k < N; k++) {
        const w = k / N * Math.PI * 2, a = ring / 3 * weit * (0.4 + 0.6 * zack[k]) * (innen ? 0.97 : 1), q = ring === 3 ? 0.95 : 1;
        const x = Math.sin(a) * Math.cos(w) * rr, z = Math.sin(a) * Math.sin(w) * rr, y = (Math.cos(a) * rr - 0.85) * q;
        pos.push(x, y, z); uv.push(x + 0.5, z + 0.5);
        if (innen) col.push(1, 0.98, 0.94); else col.push(c.r, c.g, c.b);
      }
      for (let ring = 0; ring < 3; ring++) for (let k = 0; k < N; k++) {
        const a = start + ring * N + k, b = start + ring * N + (k + 1) % N, d = a + N, f = b + N;
        if (innen) idx.push(a, d, b, b, d, f); else idx.push(a, b, d, b, f, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); liste.push(g);
  }
  fetzenGeos.set(farbe, liste); return liste;
}
function klecksBauen() {   // flache Watte-Flecken auf dem Boden (alle zusammen nur 1 Zeichen-Aufruf)
  const N = 14, pos = [0, 0, 0], idx = [];
  for (let k = 0; k < N; k++) { const w = k / N * Math.PI * 2, l = k % 2 ? 0.72 : 1; pos.push(Math.cos(w) * l, 0, Math.sin(w) * l); idx.push(0, 1 + (k + 1) % N, 1 + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  klecks = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), KLECKS_MAX);
  klecks.count = 0; klecks.frustumCulled = false; klecks.receiveShadow = true;
}
function bodenUnter(x, y, z) {   // wie hoch ist der Boden hier? (null = kein Boden in der Nähe)
  fzV.set(x, y, z); if (inWand(fzV)) return null;
  for (let k = 0; k < 60; k++) { fzV.y -= 0.05; if (inWand(fzV)) { let y0 = fzV.y; for (let n = 0; n < 5; n++) { fzV.y += 0.01; if (!inWand(fzV)) return fzV.y; } return y0 + 0.05; } }
  return null;
}
function klecksHin(x, y, z, gr, lang, w) {
  const b = bodenUnter(x, y, z); if (b === null) return;
  if (!klecks) klecksBauen();
  if (klecks.parent !== szene) szene.add(klecks);
  fzM.compose(fzV.set(x, Math.max(0, b < 0.07 ? 0 : b) + 0.012 + (klecksNr % 20) * 0.0006, z), fzQ.setFromAxisAngle(OBEN, w), fzS.set(gr * lang, 1, gr));
  klecks.setMatrixAt(klecksNr % KLECKS_MAX, fzM); klecksNr++; klecks.count = Math.min(klecksNr, KLECKS_MAX); klecks.instanceMatrix.needsUpdate = true;
}
function fetzenWeg() { while (fetzen.length) szene.remove(fetzen.pop().m); klecksNr = 0; if (klecks) klecks.count = 0; }
function platzen(o, p, von) {
  if (o.zerrupft) zerrupftWeg(o);
  zerrupfen(o, null);   // Kopf, Arme, Schwanz und Körper einzeln
  const z = o.zerrupft; if (!z) return;
  const weg = new THREE.Vector3(); if (von) { weg.subVectors(o.pos, von.pos).setY(0); if (weg.lengthSq() > 0.01) weg.normalize(); }
  for (const t of z.teile) {
    if (t.name === 'rumpf') {   // Körper: sackt flach zusammen wie eine leere Hülle
      t.platt = true; t.dreh.set(0, 0, 0); t.v.set(weg.x * 0.6, 0, weg.z * 0.6); t.g.scale.set(1.5, 0.22, 1.5);
    } else if (t.name === 'kopf') { t.v.set(weg.x * 1.2, 7.2, weg.z * 1.2); t.dreh.set(rnd(-5, 5), rnd(-2, 2), rnd(-5, 5)); }   // Kopf mit Hut saust hoch
    else { t.v.x = t.v.x * 1.5 + weg.x * 2; t.v.z = t.v.z * 1.5 + weg.z * 2; }
  }
  const geos = fetzenGeo(o.modell?.userData.grundFarbe?.getHex() ?? o.farbe), mitte = o.pos;
  for (let k = 0; k < 26; k++) {
    const watte = k % 4 === 3, gross = k < 7, w = rnd(0, Math.PI * 2), h = rnd(-0.25, 0.7), weit = rnd(1.5, gross ? 4 : 6.5);
    const m = new THREE.Mesh(watte ? WATTE_GEO : geos[k % 5], watte ? WATTE_MAT : FETZEN_MAT), gr = watte ? rnd(0.05, 0.11) : gross ? rnd(0.24, 0.36) : rnd(0.1, 0.2);
    m.position.set(mitte.x + Math.cos(w) * 0.15, mitte.y + h, mitte.z + Math.sin(w) * 0.15); m.scale.set(gr, watte ? gr * 0.7 : gr, gr);
    if (inWand(m.position)) m.position.copy(mitte);
    m.castShadow = gross; szene.add(m);
    fetzen.push({ m, gr, v: new THREE.Vector3(Math.cos(w) * weit + weg.x * 2, rnd(1.5, 6), Math.sin(w) * weit + weg.z * 2), d: new THREE.Vector3(rnd(-12, 12), rnd(-6, 6), rnd(-12, 12)), ruht: false, t: 0 });
  }
  while (fetzen.length > FETZEN_MAX) szene.remove(fetzen.shift().m);
  for (let k = 0; k < 24; k++) flocke(k % 2 ? p : mitte, k % 6 === 0);
  // Watte-Klecks: in der Mitte dick, außen Spritzer, die nach außen zeigen
  const y = mitte.y + 0.1;
  for (let k = 0; k < 7; k++) klecksHin(mitte.x + rnd(-0.3, 0.3), y, mitte.z + rnd(-0.3, 0.3), rnd(0.16, 0.34), 1, rnd(0, 6));
  for (let k = 0; k < 24; k++) { const w = rnd(0, Math.PI * 2), d = 0.5 + rnd(0, 1) * rnd(0.4, 1.7); klecksHin(mitte.x + Math.cos(w) * d + weg.x * 0.3, y, mitte.z + Math.sin(w) * d + weg.z * 0.3, rnd(0.03, 0.1), rnd(1.2, 3), -w); }
}
function fetzenUpdate(dt) {
  for (const f of fetzen) {
    if (f.ruht) continue;
    const q = f.m.position; f.t += dt; f.v.y -= SCHWERKRAFT * dt;
    q.y += f.v.y * dt;
    if (inWand(q)) {
      q.y -= f.v.y * dt;
      if (f.v.y < 0) {   // gelandet: ein kleiner Hüpfer, dann flach liegen bleiben
        if (f.v.y < -3) { f.v.y *= -0.25; f.v.x *= 0.5; f.v.z *= 0.5; }
        else { f.ruht = true; f.m.rotation.set(Math.random() < 0.5 ? 0 : Math.PI, f.m.rotation.y, 0); q.y = (bodenUnter(q.x, q.y + 0.02, q.z) ?? q.y) + f.gr * 0.16; continue; }
      } else f.v.y = 0;
    }
    q.x += f.v.x * dt; q.z += f.v.z * dt;
    if (inWand(q)) { q.x -= f.v.x * dt; q.z -= f.v.z * dt; f.v.x *= -0.3; f.v.z *= -0.3; }
    f.m.rotation.x += f.d.x * dt; f.m.rotation.y += f.d.y * dt; f.m.rotation.z += f.d.z * dt;
    if (f.t > 8) f.ruht = true;
  }
}
// 🌀 Durchgebohrt: ein Loch im Bauch, aus dem Watte quillt (Kuscheltier – kein Blut!)
const LOCH_MAT = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 1, side: THREE.DoubleSide });
function bauchLoch(e, rumpf) {
  // 🌀 BAUCH AUFGEBOHRT: ein riesiges Loch, man sieht tief hinein, und die Watte quillt in Wolken raus
  const g = rumpf.g;
  const auf = lochMesh({ teil: 'rumpf', p: [0, -0.05, 0.31], n: [0, 0, 1], gr: 2.4, klein: true });
  g.add(auf);
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; watteBausch(g, Math.cos(a) * 0.2, -0.05 + Math.sin(a) * 0.2, 0.33, 0.035); }   // dicker Watte-Rand
  watteBausch(g, 0.05, -0.2, 0.36, 0.06);   // hängt unten raus
  for (const p of e.zerrupft.teile) if (p !== rumpf) p.v.multiplyScalar(1.3);   // alles fliegt noch weiter weg
  const wo = () => new THREE.Vector3(0, -0.05, 0.35).applyQuaternion(g.quaternion).add(g.position);
  for (let k = 0; k < 40; k++) flocke(wo(), k < 6);
  const dist = ich ? ich.pos.distanceTo(wo()) : 0; probe('bauch_auf', clamp(1 - dist / 40, 0.1, 1));
  for (let n = 1; n <= 8; n++) setTimeout(() => { if (g.parent) for (let k = 0; k < 6; k++) flocke(wo(), false); }, n * 180);   // quillt noch eine Weile
  SFX.bohren(0.4);
}
function zerrupftWeg(e) {
  if (!e.zerrupft) return;
  const z = e.zerrupft;
  for (const p of z.teile) {
    szene.remove(p.g);
    p.g.traverse(o => { if (o.geometry && o.geometry !== WATTE_GEO) o.geometry.dispose(); });
  }
  if (z.strang) szene.remove(z.strang);
  if (z.jaeger && !z.gerissen && !z.manuell) { z.jaeger.packT = 0; if (z.jaeger === ich) ichHandZiel = [null, null]; }
  e.zerrupft = null; e.zerrupftT = 0;
  if (e === ich) { for (const m of [...ichArme, ...ichHaende]) m.visible = true; ichArmeFarbe(); }
}
// 🧸 Nur ein Teil reißt ab (Arm, Fuß, Schwanz): es fliegt weg, der Rest bleibt in der Hand
const loseTeile = [];
function teilAbreissen(e, teil) {
  const z = e.zerrupft;
  const p = z && z.teile.find(x => x.name === teil);
  SFX.reissen(0.8);
  if (!p) return;
  z.teile.splice(z.teile.indexOf(p), 1);
  if (z.strang) z.strang.visible = false;
  const anker = new THREE.Vector3(...TEIL_MITTE[teil]).applyQuaternion(z.basisQ).add(z.mitte);
  const v = p.g.position.clone().sub(anker); v.y = 0;
  if (v.lengthSq() < 0.01) v.set(rnd(-1, 1), 0, rnd(-1, 1));
  v.normalize().multiplyScalar(rnd(3, 5)); v.y = rnd(3, 5);
  loseTeile.push({ g: p.g, v, dreh: p.dreh, t: 6 });
  for (let k = 0; k < 14; k++) flocke(anker, false);
  for (let k = 0; k < 6; k++) flocke(anker, true);
}
// ⛏️ Von der Spitzhacke abgeschlagen: das Teil fliegt weg, der Affe bekommt ein Modell ohne das Teil
function teilAbfliegen(e, teil) {
  SFX.reissen(0.9); SFX.hieb();
  if (!e.modell) return;
  const ohne = new Set(e.fehlt); ohne.delete(teil);
  const modell = baueAffe(e.farbe, koVon(e), ohne), u = modell.userData;
  const g = new THREE.Group(), lokal = new THREE.Vector3(...TEIL_MITTE[teil]);
  if (teil === 'armL' || teil === 'armR') {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.5, 8), u.fell); a.position.set(0, -0.25, 0); g.add(a);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), u.hautM); h.position.set(0, -0.55, 0); g.add(h);
  } else for (const c of [...modell.children]) if (c.userData.t === teil) { c.position.sub(lokal); g.add(c); }
  for (const [x, y, z] of WATTE_AN[teil]) watteBausch(g, x, y, z, 0.08);
  g.traverse(o => { o.castShadow = true; });
  const q = new THREE.Quaternion().setFromAxisAngle(OBEN, e.ry + Math.PI);
  g.position.copy(e.pos).add(lokal.clone().applyQuaternion(q)); g.quaternion.copy(q);
  szene.add(g);
  const v = lokal.clone().applyQuaternion(q); v.y = 0;
  if (v.lengthSq() < 0.01) v.set(rnd(-1, 1), 0, rnd(-1, 1));
  v.normalize().multiplyScalar(rnd(3, 5)); v.y = rnd(3, 5);
  loseTeile.push({ g, v, dreh: new THREE.Vector3(rnd(-9, 9), 0, rnd(-9, 9)), t: 6 });
  for (let k = 0; k < 12; k++) flocke(g.position, false);
  e.fehlt.add(teil);
  kosmetikSetzen(e, e.ko);   // Modell neu, ohne das Teil
}
function loseTeileUpdate(dt) {
  for (let i = loseTeile.length - 1; i >= 0; i--) {
    const l = loseTeile[i], g = l.g;
    l.t -= dt;
    l.v.y -= SCHWERKRAFT * dt;
    g.position.y += l.v.y * dt;
    if (g.position.y < 0.12 || inWand(g.position)) { g.position.y -= l.v.y * dt; l.v.y = l.v.y < 0 ? -l.v.y * 0.35 : 0; l.v.x *= 0.6; l.v.z *= 0.6; l.dreh.multiplyScalar(0.5); }
    g.position.x += l.v.x * dt; g.position.z += l.v.z * dt;
    if (inWand(g.position)) { g.position.x -= l.v.x * dt; g.position.z -= l.v.z * dt; l.v.x *= -0.4; l.v.z *= -0.4; }
    g.rotateX(l.dreh.x * dt); g.rotateZ(l.dreh.z * dt);
    if (l.t < 0.5) g.scale.setScalar(Math.max(0.01, l.t * 2));
    if (l.t <= 0) { szene.remove(g); loseTeile.splice(i, 1); for (let k = 0; k < 4; k++) flocke(g.position, true); }
  }
}
// ✊ Ein Spieler-Monster hält den Affen in der Hand und zieht mit der anderen an einem Teil
function manuellUpdate(e, z, j, dt) {
  z.basisQ.setFromAxisAngle(OBEN, j.ry);
  z.mitte.copy(j.haende[j.packHand]).add(zW.set(0, 0.05, 0));
  const zappel = armlos(e) ? 0 : Math.sin(z.t * 34) * 0.12;
  let gezogen = null;
  for (const p of z.teile) {
    p.g.position.copy(p.lokal).applyQuaternion(z.basisQ).add(z.mitte);
    p.g.quaternion.copy(z.basisQ);
    if (p.name === j.zupfTeil && p.name === 'rumpf') p.g.position.add(zW.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.03));   // 🌀 Bauch zittert beim Bohren
    else if (p.name === j.zupfTeil) { gezogen = p; if (istFaul(j)) { faulMund(j, p.g.position); p.g.rotateZ(Math.sin(z.t * 16) * 0.06); } else p.g.position.copy(j.haende[1 - j.packHand]); }   // 🧟 Kopf steckt im Maul
    else if (p.name.startsWith('arm') || p.name.startsWith('fuss')) p.g.rotateX(zappel * (p.name.endsWith('L') ? 3 : -3));
    else if (p.name === 'schwanz') p.g.rotateY(zappel * 4);
  }
  if (gezogen) {
    const anker = zV.copy(gezogen.lokal).applyQuaternion(z.basisQ).add(z.mitte);
    const lang = anker.distanceTo(gezogen.g.position);
    z.strang.visible = lang > 0.12;
    z.strang.position.lerpVectors(anker, gezogen.g.position, 0.5);
    const dick = clamp(1 - lang * 0.6, 0.35, 1);
    z.strang.scale.set(dick, lang, dick);
    if (lang > 1e-3) z.strang.quaternion.setFromUnitVectors(OBEN, zW.subVectors(gezogen.g.position, anker).normalize());
    if (Math.random() < dt * lang * 25) flocke(anker, false);
  } else z.strang.visible = false;
  if (e === ich) {
    const kopf = (z.teile.find(p => p.name === 'kopf') || z.teile[0]).g.position;
    kamera.position.copy(kopf); kamera.lookAt(j.pos.x, j.pos.y + 0.7, j.pos.z); kamera.updateMatrixWorld();
    for (const m of [...ichArme, ...ichHaende]) m.visible = false;
  }
}
const zQ = new THREE.Quaternion(), zV = new THREE.Vector3(), zW = new THREE.Vector3();
function zerrupfUpdate(dt) {
  for (const e of affen.values()) {
    const z = e.zerrupft; if (!z) continue;
    z.t += dt; e.zerrupftT = ZERRUPF_ZEIT + z.pack - z.t;
    const j = z.jaeger && affen.has(z.jaeger.id) ? z.jaeger : null;
    if (z.manuell && !z.gerissen) {
      if (!j) { zerrupftWeg(e); continue; }
      manuellUpdate(e, z, j, dt);
      continue;
    }
    if (z.t < z.pack && j) {
      // 1) GEPACKT: Monster hält den Affen am Bauch, die andere Hand zieht am Kopf
      const f = z.t / z.pack, faul = istFaul(j), zieh = faul ? 0 : f * f;
      z.mitte.copy(packPunkt(j));
      const mund = faul ? faulMund(j, new THREE.Vector3()) : null;
      if (faul) {   // 🧟 1. ranziehen · 2. in den Kopf beißen · 3. Körper wegdrücken, der Kopf bleibt im Maul
        const ran = clamp(f / 0.35, 0, 1), weg = clamp((f - 0.72) / 0.28, 0, 1);
        z.mitte.lerp(zV.copy(mund).add(zW.set(0, -0.5, 0)), ran * ran * (3 - 2 * ran)).addScaledVector(vorwaerts(j), weg * weg * 0.6);
        if (f > 0.35 && !z.biss) { z.biss = true; j.beissT = BISS_ZEIT; probe('faul_biss', ich ? clamp(1 - ich.pos.distanceTo(j.pos) / 40, 0.08, 1) : 1); for (let k = 0; k < 10; k++) flocke(mund, k % 4 === 0); }
      }
      const zappel = armlos(e) ? 0 : Math.sin(z.t * 34) * 0.12;
      const rechts = zW.set(1, 0, 0).applyQuaternion(z.basisQ);
      const bohrt = istBohrer(j);   // 🌀 Schrotti-Bot bohrt in den Bauch statt am Kopf zu ziehen
      for (const p of z.teile) {
        p.g.position.copy(p.lokal).applyQuaternion(z.basisQ).add(z.mitte);
        p.g.quaternion.copy(z.basisQ);
        if (bohrt) { if (p.name === 'rumpf') p.g.position.add(zV.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.04 * f)); else if (p.name !== 'kopf') p.g.rotateX(zappel * 3); }
        else if (faul && p.name === 'kopf') { if (f > 0.5) { p.g.position.copy(mund); p.g.rotateZ(Math.sin(z.t * 16) * 0.08); } }
        else if (p.name === 'kopf') { p.g.position.addScaledVector(rechts, zieh * 0.8); p.g.position.y += zieh * 0.45 + Math.sin(z.t * 50) * 0.02 * f; p.g.rotateZ(-zieh * 0.6); }
        else if (p.name.startsWith('arm') || p.name.startsWith('fuss')) p.g.rotateX(zappel * (p.name.endsWith('L') ? 3 : -3));
        else if (p.name === 'schwanz') p.g.rotateY(zappel * 4);
      }
      const kopf = z.teile.find(p => p.name === 'kopf').g.position, rumpf = z.teile.find(p => p.name === 'rumpf').g.position;
      if (bohrt) {
        const vorn = zV.set(0, -0.05, 0.62 - f * 0.2).applyQuaternion(z.basisQ).add(rumpf);   // Bohrer-Hand vor dem Bauch, drückt langsam rein
        j.haende[1].copy(vorn); j.haende[0].copy(kopf).y -= 0.1;
        z.strang.visible = false;
        j.turboT = 0.15;
        if (Math.random() < dt * 18) flocke(zW.set(0, -0.05, 0.36).applyQuaternion(z.basisQ).add(rumpf), false);
        if (Math.random() < dt * 4) SFX.bohren(clamp(0.2 - (ich ? ich.pos.distanceTo(rumpf) : 0) / 200, 0.03, 0.2));
        if (e === ich) { kamera.position.copy(kopf); kamera.lookAt(j.pos.x, j.pos.y + 0.7, j.pos.z); kamera.updateMatrixWorld(); for (const m of [...ichArme, ...ichHaende]) m.visible = false; }
        continue;
      }
      // Watte-Strang zwischen Hals und Kopf
      const hals = zV.copy(rumpf).add(zW.set(0, 0.38, 0));
      const unten = new THREE.Vector3(0, -0.22, 0).applyQuaternion(z.teile.find(p => p.name === 'kopf').g.quaternion).add(kopf);
      const lang = hals.distanceTo(unten);
      z.strang.visible = lang > 0.08;
      z.strang.position.lerpVectors(hals, unten, 0.5);
      z.strang.scale.set(1 - f * 0.5, lang, 1 - f * 0.5);
      z.strang.quaternion.setFromUnitVectors(OBEN, unten.clone().sub(hals).normalize());
      // Monster-Hände: links am Bauch, rechts am Kopf
      if (j === ich) ichHandZiel = [rumpf.clone().add(new THREE.Vector3(0, -0.1, 0)), kopf.clone()];
      else if (faul) for (const i of [0, 1]) j.haende[i].copy(rumpf).addScaledVector(rechts, i ? -0.25 : 0.25);   // beide Hände am Körper
      else { j.haende[0].copy(rumpf); j.haende[1].copy(kopf); }
      if (Math.random() < dt * 12) flocke(unten, false);
      if (e === ich) {
        kamera.position.copy(kopf); kamera.lookAt(j.pos.x, j.pos.y + 0.7, j.pos.z); kamera.updateMatrixWorld();
        for (const m of [...ichArme, ...ichHaende]) m.visible = false;
      }
      continue;
    }
    if (!z.gerissen) reissen(e, z.jaeger && istBohrer(z.jaeger) ? 'rumpf' : 'kopf');
    const t = z.t - z.pack;
    zQ.setFromAxisAngle(OBEN, e.ry + Math.PI);
    z.teile.forEach((p, i) => {
      const g = p.g;
      if (t < ZERRUPF_FLIEG) {
        // 2) Teile fliegen herum und hüpfen auf dem Boden
        p.v.y -= SCHWERKRAFT * dt;
        g.position.y += p.v.y * dt;
        if (g.position.y < 0.12 || inWand(g.position)) { g.position.y -= p.v.y * dt; p.v.y = p.v.y < 0 ? -p.v.y * 0.4 : 0; p.v.x *= 0.75; p.v.z *= 0.75; p.dreh.multiplyScalar(0.6); }
        g.position.x += p.v.x * dt; g.position.z += p.v.z * dt;
        if (inWand(g.position)) { g.position.x -= p.v.x * dt; g.position.z -= p.v.z * dt; p.v.x *= -0.4; p.v.z *= -0.4; }
        g.rotateX(p.dreh.x * dt); g.rotateY(p.dreh.y * dt); g.rotateZ(p.dreh.z * dt);
        p.start.copy(g.position); p.startQ.copy(g.quaternion);
      } else {
        // 3) … und zurück: Plopp, Plopp, Plopp!
        const f = clamp((t - ZERRUPF_FLIEG - i * 0.06) / 0.5, 0, 1), w = f * f * (3 - 2 * f);
        zV.copy(p.lokal).applyQuaternion(zQ).add(e.pos);
        g.position.lerpVectors(p.start, zV, w); g.position.y += Math.sin(Math.PI * w) * 0.9;
        g.quaternion.slerpQuaternions(p.startQ, zQ, w);
        if (f >= 1 && !p.da) { p.da = true; SFX.plopp(i); for (let k = 0; k < 3; k++) flocke(g.position, true); }
      }
    });
    if (e === ich) {
      // Ich sehe alles aus meinem fliegenden Kopf
      const kopf = (z.teile.find(p => p.name === 'kopf') || z.teile[0]).g, rumpf = (z.teile.find(p => p.name === 'rumpf') || z.teile[0]).g;
      kamera.position.copy(kopf.position); kamera.position.y += z.halb ? 0.75 : 0.15;   // 🪚 halbiert: über der oberen Hälfte
      if (kamera.position.distanceTo(rumpf.position) > 0.3) kamera.lookAt(rumpf.position);
      kamera.updateMatrixWorld();
      for (const m of [...ichArme, ...ichHaende]) m.visible = false;
    }
    if (t >= ZERRUPF_FLIEG) {   // 🧸 der Körper bleibt liegen – der Affe selbst ploppt neu auf
      leicheMachen(e);
      zerrupftWeg(e);
      ganzMachen(e);   // 🧸 der neue Affe ist wieder ganz (Arme, Schwanz, Löcher)
      for (let k = 0; k < 8; k++) flocke(e.pos, true);
    }
  }
  fetzenUpdate(dt);
  for (let i = flocken.length - 1; i >= 0; i--) {
    const f = flocken[i];
    f.t -= dt; f.v.y -= dt * (f.stern ? 7 : 2.5); f.v.multiplyScalar(Math.exp(-dt * (f.stern ? 0.5 : 1.8)));
    f.m.position.addScaledVector(f.v, dt); f.ph ??= Math.random() * 6; f.alt = (f.alt || 0) + dt; if (!f.stern) { f.m.position.x += Math.sin(f.alt * 5 + f.ph) * dt * 0.35; f.m.position.z += Math.cos(f.alt * 4 + f.ph) * dt * 0.35; }   // Watte schaukelt wie eine Feder
    f.m.rotation.x += dt * (1 + f.v.length() * 2); f.m.rotation.y += dt * 3;
    f.m.scale.setScalar(f.gr * Math.min(1, f.alt * 14) * clamp(f.t * 2, 0, 1) * (f.stern ? 1 + Math.sin(f.alt * 18) * 0.25 : 1));
    if (f.t <= 0) { szene.remove(f.m); flocken.splice(i, 1); }
  }
}

// Bild beim Erwischen: von Hand gerissen oder automatisch packen & reißen
// 🍢 Knochenspießer: gefangene Affen stecken als Plüsch auf den Knochen-Spießen (nur Watte, kein Blut)
function aufspiessen(j, o, h = 1) {
  if (!j || !o || !istKnochen(j)) return;
  const kopie = () => {
    const m = baueAffe(o.farbe, koVon(o), o.fehlt);
    m.scale.setScalar(0.75);
    const u = m.userData;
    for (const i of [0, 1]) armSetzen(u.arme[i], u.haende[i], SCHULTER[i], new THREE.Vector3(i ? 0.42 : -0.42, -0.4, 0.1));   // Arme baumeln
    m.traverse(c => { c.castShadow = true; c.frustumCulled = false; });
    for (let k = 0; k < 5; k++) watteBausch(m, rnd(-0.15, 0.15), rnd(-0.25, 0.1), rnd(-0.1, 0.2), 0.07);   // Watte quillt raus
    return m;
  };
  j.spiess ||= []; j.spiessIch ||= [];
  const stecken = (liste, waffe) => {
    const g = kopie(); g.position.set(0, -0.2, 1.05); g.rotation.set(rnd(-0.1, 0.1), Math.PI + rnd(-0.25, 0.25), rnd(-0.15, 0.15));   // schaut das Monster an
    if (waffe) waffe.add(g);
    liste.push({ g, h, o: o.id, zielZ: 0.62 });
  };
  stecken(j.spiess, null);
  if (j === ich && ichWaffe) stecken(j.spiessIch, h ? ichWaffe : ichWaffeL);
}
function spiessWeg(sp) { if (sp.g.parent && sp.g.parent !== szene) sp.g.parent.remove(sp.g); }
// Affen vom Spieß holen: ganz (rutscht runter) oder zerteilt (Oberteil links, Unterteil rechts). h = nur diese Hand
function spiessAb(e, h = null, zerteilt = false) {
  const passt = sp => h === null || sp.h === h;
  let n = 0;
  for (const sp of (e === ich ? e.spiessIch : e.spiess) || []) {
    if (!passt(sp) || !sp.g.parent) continue;
    n++;
    sp.g.parent.updateWorldMatrix(true, true); szene.attach(sp.g);
    const quer = new THREE.Vector3(Math.cos(e.ry), 0, -Math.sin(e.ry)), vor = vorwaerts(e).clone();
    const teil = (g, v) => ({ g, name: 'rumpf', lokal: new THREE.Vector3(), v, dreh: new THREE.Vector3(rnd(-2, 2), rnd(-1, 1), rnd(-3, 3)), start: new THREE.Vector3(), startQ: new THREE.Quaternion(), da: false });
    if (!zerteilt) { leicheDazu([teil(sp.g, vor.multiplyScalar(1.2))], affen.get(sp.o)); continue; }
    const u = sp.g.userData, oben = new THREE.Group(), unten = new THREE.Group(), H = 0.35;
    for (const c of [...sp.g.children]) {
      if (c.isSprite) continue;
      if (c.userData.t === 'kopf' || u.arme.includes(c) || u.haende.includes(c)) { c.position.y -= H; oben.add(c); } else unten.add(c);
    }
    for (const [g, y] of [[oben, H], [unten, 0]]) {
      g.position.set(0, y, 0); sp.g.localToWorld(g.position); g.quaternion.copy(sp.g.quaternion); g.scale.copy(sp.g.scale); szene.add(g);
      for (let k = 0; k < 6; k++) watteBausch(g, rnd(-0.12, 0.12), y ? rnd(-0.16, -0.05) : rnd(0.2, 0.3), rnd(-0.1, 0.1), 0.09);   // Watte an der Reiß-Stelle
    }
    const wo = oben.position.clone();
    for (let k = 0; k < 28; k++) flocke(wo, k % 6 === 0);
    szene.remove(sp.g);
    leicheDazu([Object.assign(teil(oben, quer.clone().multiplyScalar(-2.4).add(vor).setY(2.4)), { idName: 'oben' }), Object.assign(teil(unten, quer.multiplyScalar(2).add(vor).setY(0.8)), { idName: 'unten' })], affen.get(sp.o));
  }
  for (const name of ['spiess', 'spiessIch']) e[name] = (e[name] || []).filter(sp => { if (!passt(sp)) return true; spiessWeg(sp); return false; });
  return n;
}
function spiessUpdate(dt) {
  for (const e of affen.values()) {
    if (!e.spiess || !e.spiess.length) continue;
    for (const name of ['spiess', 'spiessIch']) e[name] = (e[name] || []).filter(sp => {   // losgestrampelt oder weg?
      const o = affen.get(sp.o); if (o && o.spiessVon === e.id) return true;
      spiessWeg(sp); return false;
    });
    for (const sp of [...e.spiess, ...e.spiessIch]) {
      const o = affen.get(sp.o), t = performance.now();
      sp.g.position.z += (sp.zielZ - sp.g.position.z) * Math.min(1, dt * 9);   // rutscht auf den Spieß
      const zap = o && armlos(o) ? 0 : 1;
      sp.g.rotation.z = Math.sin(t / 70 + sp.h) * 0.16 * zap; sp.g.rotation.x = Math.sin(t / 95) * 0.08 * zap;   // zappelt – er lebt ja noch!
      const u = sp.g.userData;
      for (const i of [0, 1]) armSetzen(u.arme[i], u.haende[i], SCHULTER[i], zV.set((i ? 1 : -1) * 0.5, -0.15 + Math.sin(t / 60 + i * 2) * 0.35, 0.2));
      if (Math.random() < dt * 2) flocke(sp.g.getWorldPosition(zW), false);
      if (o === ich || (o.art === 'bot' && (!netz.aktiv || netz.host))) { o.pos.copy(e.pos).addScaledVector(vorwaerts(e), 0.6); if (inWand(o.pos)) o.pos.copy(e.pos); o.vel.set(0, 0, 0); }
      if (o === ich) {   // Ich stecke drauf: aus dem Kopf vom Plüsch dem Monster ins Gesicht schauen
        for (const c of sp.g.children) if (c.userData.t === 'kopf') c.visible = false;
        sp.g.localToWorld(kamera.position.set(0, 0.5, 0.2)); kamera.lookAt(e.pos.x, e.pos.y + 0.6, e.pos.z); kamera.updateMatrixWorld();
      }
    }
  }
}
function spiessAllesWeg() { for (const e of affen.values()) { for (const sp of e.spiess || []) spiessWeg(sp); for (const sp of e.spiessIch || []) spiessWeg(sp); e.spiess = []; e.spiessIch = []; } }
// ⚫ Moderbart sieht schwarz-weiß (wie eine alte Kamera) – und beim Fangen spritzen dunkle Moder-Flecken auf den Bildschirm
let moderSicht = false;
function moderSichtUpdate() {
  const an = !!(ich && spiel.laeuft && istMonster(ich) && istSaege(ich) && !karte.lobby);
  if (an === moderSicht) return;
  moderSicht = an;
  leinwand.style.filter = an ? 'grayscale(1) contrast(1.35) brightness(1.05)' : '';
  if (an) meldung('⚫ Moderbart-Sicht!<br><small>Du siehst alles schwarz-weiß</small>', '#ddd', 1.6);
}
function moderFlecken() {
  let f = $('moderFlecken');
  if (!f) { f = document.createElement('div'); f.id = 'moderFlecken'; f.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;transition:opacity 1.6s'; document.body.appendChild(f); }
  const b = [];
  for (let k = 0; k < 26; k++) { const x = rnd(0, 100), y = rnd(0, 100), r = rnd(0.6, 4.5); b.push(`radial-gradient(circle at ${x}% ${y}%, rgba(12,14,8,.92) ${r * 0.7}vmin, rgba(12,14,8,0) ${r}vmin)`); }
  f.style.transition = 'none'; f.style.opacity = 1; f.style.background = b.join(',');
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = 'opacity 2.2s'; f.style.opacity = 0; }));
}
// 🪚 ECHT SÄGEN: Ebene (Punkt P, Richtung N, beides im Affen-Raum) schneidet ein Teil durch.
// Die Seite weg vom Körper fällt runter – an der Schnittfläche nur Watte (Kuscheltier!)
const SCHNITT_ANKER = { kopf: [0, 0.27, 0.03], armL: [-0.3, 0.16, 0.03], armR: [0.3, 0.16, 0.03], schwanz: [0, -0.2, -0.36], rumpf: [0, 0.28, 0.03] };
function schneiden(o, teil, P, N) {
  const z = o.zerrupft; if (!z) return null;
  const tp = z.teile.find(x => x.name === teil); if (!tp) return null;
  const off = new THREE.Vector3(...TEIL_MITTE[teil]);
  const p0 = P.clone().sub(off), n = N.clone().normalize();
  const ank = new THREE.Vector3(...SCHNITT_ANKER[teil]).sub(off);
  const s = Math.sign(ank.clone().sub(p0).dot(n)) || 1;   // diese Seite bleibt am Körper
  const seite = v => (v.clone().sub(p0).dot(n) * s >= 0);
  tp.g.updateMatrixWorld(true);
  const inv = tp.g.matrixWorld.clone().invert();
  const meshes = []; tp.g.traverse(m => { if (m.isMesh) meshes.push(m); });
  const bleib = [], fall = [];
  let flB = 0, flF = 0;
  const randP = new THREE.Vector3(), randPkte = []; let randN = 0, randR = 0;
  for (const m of meshes) {
    const rel = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    if (m.userData.lochTeil || m.geometry === WATTE_GEO || !m.geometry.attributes.position) {   // Kleinkram: ganz auf eine Seite
      const w = new THREE.Vector3().setFromMatrixPosition(rel);
      const k = m.clone(); k.matrixAutoUpdate = true; rel.decompose(k.position, k.quaternion, k.scale);
      (seite(w) ? bleib : fall).push(k); continue;
    }
    const X = meshSchnitt(m, rel, p0, n, SCHNITT_MAT), b = s > 0 ? 0 : 1;   // b = diese Seite bleibt
    bleib.push(...X.teile[b]); fall.push(...X.teile[1 - b]); flB += X.flaeche[b]; flF += X.flaeche[1 - b];
    for (const q of X.rand) { randP.add(q); randN++; randPkte.push(q); }
  }
  if (!fall.length || flF < 1e-5) return { gefangen: false };
  // Teil neu zusammensetzen: nur was bleibt
  for (const c2 of [...tp.g.children]) tp.g.remove(c2);
  for (const k of bleib) tp.g.add(k);
  const fg = new THREE.Group(); tp.g.matrixWorld.decompose(fg.position, fg.quaternion, fg.scale); szene.add(fg);
  for (const k of fall) fg.add(k);
  // Watte-Schnittfläche auf beiden Seiten
  const mitte = randN ? randP.divideScalar(randN) : p0.clone();
  if (randPkte.length) { const ds = randPkte.map(q => q.distanceTo(mitte)).sort((x, y) => x - y); randR = ds[Math.floor(ds.length * 0.6)]; }   // nicht die Ohren mitzählen
  const r = clamp((randN ? randR * 0.92 : 0.08), 0.03, 0.32);
  for (const [h, sg] of [[tp.g, -s], [fg, s]]) {
    for (let k = 0; k < 5; k++) { const w = new THREE.Mesh(WATTE_GEO, WATTE_MAT); w.position.copy(mitte).addScaledVector(n, sg * 0.02).add(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(r * 0.5)); w.scale.setScalar(r * rnd(0.18, 0.32)); w.userData.lochTeil = true; h.add(w); }
  }
  // was am abgeschnittenen Stück dranhängt, fällt mit (Bauch durch → Schwanz/Arme/Kopf mit)
  let kopfWeg = false;
  if (teil === 'rumpf') for (const x of [...z.teile]) {
    if (x === tp || !SCHNITT_ANKER[x.name]) continue;
    if (!seite(new THREE.Vector3(...SCHNITT_ANKER[x.name]).sub(off))) { fg.attach(x.g); z.teile.splice(z.teile.indexOf(x), 1); if (x.name === 'kopf') kopfWeg = true; }
  }
  const anteil = flF / Math.max(1e-6, flF + flB);
  z.geschnitten = true;
  const wegV = n.clone().multiplyScalar(-s).applyQuaternion(fg.quaternion).multiplyScalar(1.8); wegV.y += 0.6;   // weg vom Körper (nach unten = fällt einfach runter)
  leicheDazu([{ g: fg, name: teil, v: wegV, dreh: new THREE.Vector3(rnd(-4, 4), rnd(-2, 2), rnd(-4, 4)) }], o);
  const wo = tp.g.localToWorld(mitte.clone());
  for (let k = 0; k < 20; k++) flocke(wo, k < 5);
  const dist = ich ? ich.pos.distanceTo(wo) : 0;
  SFX.reissen(clamp(1 - dist / 40, 0.1, 1));
  if (o === ich && teil === 'kopf') { for (const k of fall) k.visible = false; }
  const gefangen = kopfWeg || (teil === 'kopf' && anteil >= 0.4) || (teil === 'rumpf' && anteil >= 0.28);
  return { gefangen, anteil };
}
function fallenLassen(e) {   // 🪚 alles, was noch übrig ist, plumpst runter und bleibt liegen
  const z = e.zerrupft; if (!z) return;
  z.gerissen = true; z.pack = Math.min(z.pack, z.t);
  if (z.strang) { szene.remove(z.strang); z.strang = null; }
  for (const p of z.teile) { p.v.set(rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1)); p.dreh.multiplyScalar(0.3); }
  for (let k = 0; k < 12; k++) flocke(z.mitte, k < 4);
}
// 🪚 IN DER MITTE DURCHGESÄGT (Moderbart, Video 2): oben Kopf + Arme + Brust, unten Bauch + Schwanz.
// Kuscheltier – an der Schnittstelle quillt nur Watte raus.
const SCHNITT_MAT = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 1, side: THREE.DoubleSide });
function halbieren(e) {
  const z = e.zerrupft; if (!z || z.halb) return;
  const ru = z.teile.find(p => p.name === 'rumpf'), ko = z.teile.find(p => p.name === 'kopf'); if (!ru || !ko) return;
  z.halb = true; z.gerissen = true; z.pack = Math.min(z.pack, z.t);
  if (z.strang) { szene.remove(z.strang); z.strang = null; }
  if (z.jaeger) { z.jaeger.packT = 0; if (z.jaeger === ich) ichHandZiel = [null, null]; }
  // alte Watte-Bäusche (am Hals, an den Schultern) weg: der Affe bleibt dort ganz
  for (const p of z.teile) for (const c of [...p.g.children]) if (c.geometry === WATTE_GEO) p.g.remove(c);
  const oben = new THREE.Group(), unten = new THREE.Group();
  for (const h of [oben, unten]) { h.position.copy(ru.g.position); h.quaternion.copy(ru.g.quaternion); szene.add(h); }
  const SY = -0.02;   // Schnitt-Höhe: mitten durch den Bauch
  ru.g.updateMatrixWorld(true);
  const inv = ru.g.matrixWorld.clone().invert(), rel = new THREE.Matrix4(), S0 = new THREE.Vector3(0, SY, 0), ms = [];
  ru.g.traverse(m => { if (m.isMesh) ms.push(m); });
  for (const m of ms) {
    rel.multiplyMatrices(inv, m.matrixWorld);
    if (m.userData.lochTeil || m.geometry === WATTE_GEO) { const k = m.clone(); rel.decompose(k.position, k.quaternion, k.scale); (k.position.y >= SY ? oben : unten).add(k); continue; }
    const X = meshSchnitt(m, rel, S0, OBEN, SCHNITT_MAT);
    for (const k of X.teile[0]) oben.add(k); for (const k of X.teile[1]) unten.add(k);
  }
  szene.remove(ru.g);
  oben.updateMatrixWorld(true); unten.updateMatrixWorld(true);
  for (const p of z.teile) if (p !== ru) { p.g.updateMatrixWorld(true); (p.name === 'schwanz' ? unten : oben).attach(p.g); }
  // dicke Watte-Bäusche an der Schnittfläche
  for (const [h, s] of [[oben, -1], [unten, 1]]) {
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; watteBausch(h, Math.cos(a) * 0.2, SY + s * 0.01, Math.sin(a) * 0.19, 0.04); }
    watteBausch(h, 0, SY + s * 0.03, 0, 0.07);
    h.traverse(o => { o.castShadow = true; });
  }
  // Die zwei Hälften fallen auseinander
  const quer = new THREE.Vector3(1, 0, 0).applyQuaternion(ru.g.quaternion);
  const neu = [
    { g: oben, name: 'kopf', lokal: new THREE.Vector3(...TEIL_MITTE.rumpf), v: quer.clone().multiplyScalar(1.6).add(new THREE.Vector3(0, 3.2, 0)), dreh: new THREE.Vector3(rnd(-3, 3), rnd(-2, 2), rnd(2, 4)), start: new THREE.Vector3(), startQ: new THREE.Quaternion(), da: false },
    { g: unten, name: 'rumpf', lokal: new THREE.Vector3(...TEIL_MITTE.rumpf), v: quer.clone().multiplyScalar(-0.8).add(new THREE.Vector3(0, 1, 0)), dreh: new THREE.Vector3(rnd(-2, 2), rnd(-1, 1), rnd(-3, -1)), start: new THREE.Vector3(), startQ: new THREE.Quaternion(), da: false },
  ];
  z.teile = neu;
  const wo = oben.localToWorld(new THREE.Vector3(0, SY, 0));
  for (let k = 0; k < 30; k++) flocke(wo, false);
  for (let k = 0; k < 10; k++) flocke(wo, true);
  const d = ich ? ich.pos.distanceTo(wo) : 0;
  SFX.saegeSchnitt(clamp(0.7 - d / 60, 0.1, 0.7)); SFX.reissen(clamp(1 - d / 40, 0.1, 1));
}
function erwischtBild(ev) {
  const o = affen.get(ev.wer), j = affen.get(ev.von);
  if (j) { j.packOpfer = null; j.zupfTeil = null; }
  if (j === ich) { ichPack = null; ichZupf = null; }
  if (!o) return;
  o.gepacktVon = null;
  if (j && istSaege(j) && istMonster(j) && o.zerrupft && o.zerrupft.geschnitten) { fallenLassen(o); return; }   // 🪚 selbst zersägt: die Stücke fallen runter
  let gerissen = false;
  if (o.spiessVon) {   // 🦴 vom Spieß gerissen: zwei Hälften + Watte
    const t = affen.get(o.spiessVon), sp = t && (t.spiess || []).find(x => x.o === o.id);
    if (sp) {
      const l = ich ? clamp(1 - ich.pos.distanceTo(t.pos) / 40, 0.1, 1) : 1;
      spiessAb(t, sp.h, true); t.schwungT = 0.35; t.beideT = 0.35; SFX.reissen(l); probe('bauch_auf', l * 0.8); gerissen = true;
    }
    o.spiessVon = null;
  }
  if (o.plattT > 0) return;   // 🥞 vom Hammer platt gehauen: nicht zerrupfen, er liegt flach da
  if (o.zerrupft && o.zerrupft.manuell && !o.zerrupft.gerissen) reissen(o, BOHR_TEILE.includes(ev.teil) ? ev.teil : 'kopf');
  else zerrupfen(o, j && kannPacken(j) && !istCyborg(j) && !(o.geworfenT > 0) ? j : null);
  if (gerissen && o.zerrupft) for (const p of o.zerrupft.teile) p.g.visible = false;   // 🦴 die Hälften liegen schon da
  if (j && istSaege(j) && istMonster(j)) halbieren(o);   // 🪚 Moderbart sägt den Affen in der MITTE durch: 2 Hälften   // 🤾 geworfen: sofort auseinander an der Wand   // Waffen-Treffer: sofort auseinander, Hunter: packen + reißen
}

// Ereignisse: Text + Ton, und online an alle schicken
function ereignis(ev) {
  ereignisZeigen(ev);
  if (netz.aktiv && netz.host) senden_alle({ t: 'ev', ev });
}
function ereignisZeigen(ev) {
  const name = id => escapen(affen.has(id) ? VW.name(affen.get(id)) : '?');
  const ichId = ich && ich.id;
  AUFG.ereignis(ev);   // 📋 Tagesaufgaben (muss vor dem Anzeigen kommen)
  if (ev.k === 'ba') { BA.zeigen(ev); return; }   // ⛏️
  if (String(ev.k).startsWith('vw')) { VW.ereignisZeigen(ev); return; }   // 🎭
  if (ev.k === 'srziel') {   // ⚡ jemand ist im Ziel
    const e = affen.get(ev.wer), neu = e && (e.srZeit == null || ev.z < e.srZeit); if (neu) e.srZeit = ev.z;
    if (ev.wer !== ichId && neu) meldung(`🏁 ${name(ev.wer)}: ${SR.zeitText(ev.z)} ${SR.medaille(ev.z)}`, '#9fe8ff', 2);
    return;
  }
  if (ev.k === 'zahl') { meldung(String(ev.n), '#fff', 0.9); SFX.piep(); }
  else if (ev.k === 'los') {
    spiel.faenge = 0;
    packAllesWeg(); spiessAllesWeg();
    for (const e of affen.values()) if (e.fehlt.size || (e.loecher.length || e.ritze.length)) { e.fehlt.clear(); e.loecher = []; e.ritze = []; e.ritzN = {}; e.schaden = {}; if (e.modell) kosmetikSetzen(e, e.ko); }
    if (Array.isArray(ev.lava)) for (const e of affen.values()) lavaSetzen(e, ev.lava.includes(e.id));
    for (const e of affen.values()) { const m = spiel.modus === 'raeuber' && !e.lava; if (m !== !!e.maske) { e.maske = m; if (e.modell) kosmetikSetzen(e, e.ko); } }   // 🦹 Augenmasken
    spiel.knastPos = Array.isArray(ev.kp) ? new THREE.Vector3(zahl(ev.kp[0]), zahl(ev.kp[1]), zahl(ev.kp[2])) : null;
    if (!karte.lobby) SFX.los();
    if (netz.aktiv && !netz.host) VW.neu();   // 🎭 (die Rolle kommt gleich danach, nur zu dem, der es ist)
    if (karte.lobby) { /* 🏠 hier fängt keine Runde an, die Mine nebenan läuft einfach */ }
    else if (spiel.modus === 'sandbox') meldung(sbChef() ? '🧪 SANDBOX!<br><small>Drück <b>B</b> für das Sandbox-Menü: Monster werden, Bots holen, Sachen bauen …</small>' : '🧪 SANDBOX!<br><small>Der Gastgeber kann hier alles bauen und verwandeln</small>', '#b7f5c5', 4);
    else if (VW.an()) VW.losText();
    else if (ich) {   // 👹🐒 groß und klar: Was bin ich?
      const m = spiel.modus, viele = [...affen.values()].filter(e => e.lava).length > 1;
      if (ich.lava) {
        const tipp = { jagd: `Erwischt zusammen ${JAGD_ZIEL} Mal jemanden, bevor die Zeit um ist!`, seeker: 'Fang in 2 Minuten alle 4 Affen!', raeuber: '👮 Gendarm: Fang die Räuber und bewach das 🔒 Gefängnis!', fangen: 'Fang jemanden, dann ist der dran!' }[m] || 'Fang alle!';
        meldung(`${monsterEmoji(ich.monsterTyp)} DU BIST ${viele ? 'EIN' : 'DAS'} MONSTER!<br><small>${tipp} R = ${waffeText()}</small>`, '#ff7a3d', 3.5); SFX.knurren();
      } else {
        const tipp = { jagd: `Die Monster brauchen ${JAGD_ZIEL} Fänge. Wer erwischt wird, kommt weit weg wieder!`, seeker: 'Der Seeker will dich fangen – halte 2 Minuten durch!', raeuber: '🦹 Räuber: Lauf weg! Käfig berühren = Freunde frei 🔓', parasit: 'Sei LEISE und versteck dich!', basis: '✋ Hand auf Beute = einsammeln · Bring sie hierher zum ♻️ Recycler · Sei leise, ein Monster HÖRT dich!' }[m] || 'Lauf weg!';
        meldung(`🐒 DU BIST EIN AFFE!<br><small>${tipp}</small>`, '#b7f5c5', 3.5);
      }
    }
    if (!karte.lobby) statistik(s => s.runden++);
  }
  else if (ev.k === 'lava') {
    erwischtBild(ev);
    if (ev.wer === ichId) { meldung(`👹 Du bist jetzt ein Monster!<br><small>R = ${waffeText()}</small>`, '#ff7a3d', 2); SFX.lava(); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`Erwischt: ${name(ev.wer)}! 👹`, '#ffb070', 1.4); SFX.gefangen(); statistik(s => s.gefangen++); bananenDazu(5, 'Gefangen!'); }
    else SFX.gefangen();
  }
  else if (ev.k === 'jagdfang') {
    erwischtBild(ev); spiel.faenge = zahl(ev.n, 0, 999);
    const st = `${spiel.faenge} / ${JAGD_ZIEL}`;
    if (ev.wer === ichId) { meldung(`🧸 Erwischt! (${st})<br><small>Gleich kommst du weit weg wieder</small>`, '#ff7a3d', 2); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`Erwischt: ${name(ev.wer)}! 👹 ${st}`, '#ffb070', 1.5); statistik(s => s.gefangen++); bananenDazu(5, 'Gefangen!'); }
    else meldung(`👹 ${st}`, '#ffd166', 1);
    SFX.gefangen();
  }
  else if (ev.k === 'zurueck' && Array.isArray(ev.p)) {   // 🧸 weit weg von den Monstern wieder auftauchen
    const o = affen.get(ev.wer); if (!o) return;
    if (o.zerrupft) zerrupftWeg(o);
    ganzMachen(o); o.plattT = o.geworfenT = o.langsamT = o.benommenT = 0; o.gepacktVon = o.spiessVon = null; o.klettern = null; o.kiT = 0.3; o.steckT = 0;
    o.pos.set(zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2])); o.vel.set(0, 0, 0); o.letztePos.copy(o.pos);
    for (const h of o.haende) h.copy(o.pos);
    if (o.netzPos) o.netzPos.copy(o.pos);
    for (let k = 0; k < 8; k++) flocke(o.pos, k % 2 === 0);
    if (o === ich) {
      for (const h of hand) { h.fest = false; h.pauseT = 0.3; } verlauf.length = 0; WR.an = null;
      gier = Math.atan2(o.pos.x, o.pos.z); nick = 0;   // zur Mitte schauen
      if (!ev.st) { meldung(`✨ Wieder da!<br><small>${JAGD_SCHUTZ} Sekunden kann dich keiner fangen</small>`, '#b7f5c5', 1.8); SFX.plopp(1.5); }
    }
  }
  else if (ev.k === 'sbfang') {
    erwischtBild(ev);
    if (ev.wer === ichId) meldung('🧸 Erwischt!<br><small>Sandbox: gleich bist du wieder ganz</small>', '#ffd166', 2);
    else if (ev.von === ichId) meldung(`Erwischt: ${name(ev.wer)}! 🧪`, '#ffb070', 1.2);
    SFX.gefangen();
  }
  else if (ev.k === 'sbheil') {
    const o = affen.get(ev.wer); if (!o) return;
    o.fehlt.clear(); o.loecher = []; o.ritze = []; o.ritzN = {}; o.schaden = {}; if (o.modell) kosmetikSetzen(o, o.ko);
    for (let k = 0; k < 6; k++) flocke(o.pos, true);
    if (o === ich) meldung('✨ Wieder ganz!', '#b7f5c5', 1.2);
    SFX.plopp(1.5);
  }
  else if (ev.k === 'sbobj' && Array.isArray(ev.p)) { sbObjektBauen(String(ev.a), zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2]), !!ev.q, zahl(ev.g ?? 1, 0.3, 20) || 1); SFX.plopp(1); }
  else if (ev.k === 'sbweg') { sbAllesWeg(); SFX.plopp(2); }
  else if (ev.k === 'knast') {
    erwischtBild(ev);
    const o = affen.get(ev.wer); if (o) knastSetzen(o, true);
    SFX.zellentuer();
    if (ev.wer === ichId) { meldung('🔒 ERWISCHT – ab ins Gefängnis!<br><small>Warte, bis ein Räuber den Käfig berührt</small>', '#ffd166', 3); SFX.gefangen(); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`👮 ${name(ev.wer)} eingesperrt!`, '#ffd166', 1.5); SFX.gefangen(); statistik(s => s.gefangen++); bananenDazu(5, 'Eingesperrt!'); }
    else SFX.gefangen();
  }
  else if (ev.k === 'plattgemacht') {
    const o = affen.get(ev.wer), j = affen.get(ev.von);
    if (j) { j.packOpfer = null; j.zupfTeil = null; }
    if (j === ich) { ichPack = null; ichZupf = null; }
    erwischtBild(ev);   // ganz normal fangen (zerrupfen)
    if (o) knastSetzen(o, true);   // 👻 danach ist er raus (Geist)
    SFX.gefangen();
    if (ev.wer === ichId) { meldung('👻 GEFANGEN! Du bist raus.<br><small>Als Geist kannst du zuschauen, ob die anderen es schaffen!</small>', '#ffd166', 3); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`🔎 ${name(ev.wer)} gefangen!`, '#ffb070', 1.5); statistik(s => s.gefangen++); bananenDazu(5, 'Gefangen!'); }
  }
  else if (ev.k === 'ausbruch' && Array.isArray(ev.wer)) {
    for (const id of ev.wer) {
      const o = affen.get(id); if (!o) continue;
      knastSetzen(o, false);
      if (o.fehlt.size || (o.loecher.length || o.ritze.length)) { o.fehlt.clear(); o.loecher = []; o.ritze = []; o.ritzN = {}; o.schaden = {}; if (o.modell) kosmetikSetzen(o, o.ko); }   // wieder ganz!
      for (let k = 0; k < 5; k++) flocke(o.pos, true);
    }
    if (ev.wer.includes(ichId)) meldung(`🔓 AUSBRUCH! ${name(ev.von)} hat dich befreit – LAUF!`, '#b7f5c5', 2.2);
    else if (ev.von === ichId) { meldung(`🦸 Ausbruch! Du hast ${ev.wer.length === 1 ? name(ev.wer[0]) : ev.wer.length + ' Räuber'} befreit!`, '#b7f5c5', 2.2); bananenDazu(5 * ev.wer.length, 'Befreit!'); statistik(s => { s.befreit = (s.befreit || 0) + ev.wer.length; }); }
    else meldung(ich && ich.lava ? '🚨 AUSBRUCH! Die Räuber sind wieder frei!' : `🔓 ${name(ev.von)} hat das Gefängnis geöffnet!`, '#ffd166', 2);
    SFX.befreit(); SFX.sirene(); SFX.zellentuer();
    if (knastMesh) knastMesh.userData.aufT = 2.6;   // 🚪 Tür auf + roter Alarm
  }
  else if (ev.k === 'rgwarn') {
    meldung(ich && ich.lava ? '⏰ Noch 30 Sekunden – schnapp sie dir!' : ich && ich.knast ? (spiel.modus === 'seeker' ? '⏰ Noch 30 Sekunden!' : '⏰ Noch 30 Sekunden – hoffentlich kommt jemand!') : '⏰ Noch 30 Sekunden – halt durch!', '#ffd166', 2); SFX.piep();
  }
  else if (ev.k === 'schleim') {
    erwischtBild(ev);
    if (ev.wer === ichId) { meldung('🟢 EINGESCHLEIMT!<br><small>Warte, bis dich ein Freund befreit</small>', '#6cff4a', 2.5); SFX.schleim(); statistik(s => s.erwischt++); }
    else if (ev.von === ichId) { meldung(`🦠 ${name(ev.wer)} eingeschleimt!`, '#9dff6a', 1.4); SFX.schleim(); statistik(s => s.gefangen++); bananenDazu(5, 'Gefangen!'); }
    else SFX.schleim();
  }
  else if (ev.k === 'befreit') {
    if (ev.wer === ichId) meldung('🎉 Du bist frei!', '#b7f5c5', 1.6);
    else if (ev.von === ichId) { meldung(`🦸 Du hast ${name(ev.wer)} befreit!`, '#b7f5c5', 1.6); bananenDazu(5, 'Befreit!'); }
    SFX.befreit();
  }
  else if (ev.k === 'netz') {
    if (ev.wer === ichId) meldung('🕸️ Im Netz gefangen!', '#ffffff', 1.5);
    else if (ev.von === ichId) meldung(`🕸️ Treffer: ${name(ev.wer)}!`, '#ffffff', 1.2);
    SFX.netz();
  }
  else if (ev.k === 'netzschuss' && Array.isArray(ev.p) && Array.isArray(ev.v)) { bildNetz(new THREE.Vector3(zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2])), new THREE.Vector3(zahl(ev.v[0]), zahl(ev.v[1]), zahl(ev.v[2]))); SFX.netz(); }
  else if (ev.k === 'wolke' && Array.isArray(ev.p)) { bildWolke(new THREE.Vector3(zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2]))); SFX.wolke(); }
  else if (ev.k === 'blitz') SFX.blitz();
  else if (ev.k === 'kp') KP.ereignis(ev);   // 🧸
  else if (ev.k === 'aufgespiesst') {
    const o = affen.get(ev.wer), j = affen.get(ev.von); if (!o || !j) return;
    o.gepacktVon = o.spiessVon = j.id; o.vel.set(0, 0, 0);
    aufspiessen(j, o, ev.h ? 1 : 0);
    SFX.zinkenTreffer(ich ? clamp(1 - ich.pos.distanceTo(j.pos) / 40, 0.1, 1) : 1);
    for (let k = 0; k < 10; k++) flocke(o.pos, false);
    if (o === ich) { for (const h of hand) h.fest = false; meldung('😱 AUFGESPIESST!<br><small>' + (armlos(o) ? 'Ohne Arme kannst du nicht strampeln!' : 'Du lebst noch! Drück ganz schnell Q und E zum Losstrampeln!') + '</small>', '#ff7a3d', 3); }
    else if (j === ich) meldung('🦴 AUFGESPIESST!<br><small>R = auseinanderreißen' + (armlos(o) ? '' : ' – schnell, er strampelt sich los!') + '</small>', '#ffb070', 2.2);
  }
  else if (ev.k === 'spiessfrei') {
    const o = affen.get(ev.wer), j = affen.get(ev.von); if (!o) return;
    o.gepacktVon = o.spiessVon = null;   // der Plüsch auf dem Spieß verschwindet in spiessUpdate
    if (j) o.pos.copy(j.pos);
    o.letztePos.copy(o.pos); o.vel.set(rnd(-2, 2), 5, rnd(-2, 2));
    for (let k = 0; k < 6; k++) flocke(o.pos, true);
    if (o === ich) meldung(armlos(o) ? '🧸 Losgelassen!<br><small>Aber ohne Arme kommst du nicht weg …</small>' : '💨 Losgestrampelt! LAUF!', '#b7f5c5', 1.6);
    else if (j === ich) meldung('💨 Er hat sich losgestrampelt!', '#ffb070', 1.4);
  }
  else if (ev.k === 'waffe') {
    const e = affen.get(ev.wer); if (!e) return;
    e.schwungT = 0.35; if (ev.w === 'zinken') e.stichHand = ev.h ? 1 : 0;
    if (ev.w === 'saege' && e !== ich) e.turboT = 4;
    const d = Array.isArray(ev.p) && ich ? ich.pos.distanceTo(new THREE.Vector3(zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2]))) : 0;
    const laut = clamp(1 - d / 45, 0.05, 1) * 0.35;
    if (istSchlag(ev.w)) { const nah = clamp(1 - d / 45, 0.08, 1); if (ev.w === 'robohand') { if (!probe('robofaust', nah * 0.9)) { SFX.hieb(); SFX.tap('metall', 1.2); } } else if (ev.w === 'dolch') { if (!probe('dolch_stich', nah)) SFX.hieb(); } else if (ev.w === 'hammer') { SFX.hieb(); SFX.tap('metall', 1.4); } else SFX.hieb(); } else if (ev.w === 'bohrer') SFX.bohren(laut); else SFX.saege(laut);
  }
  else if (ev.k === 'gepackt') {
    const o = affen.get(ev.wer), j = affen.get(ev.von); if (!o || !j) return;
    o.gebissen = null; o.gepacktVon = j.id; j.packOpfer = o.id; j.packHand = ev.h ? 1 : 0; j.zupfTeil = null;
    zerrupfen(o, j, true);
    if (j === ich) { ichPack = { opfer: o.id, h: j.packHand }; ichZupf = null; haltGier = gier; meldung(istFaul(j) ? '✊ GEPACKT!<br><small><b>Taste loslassen</b> = zu dir ranziehen (er bleibt in der Hand)</small>' : istHunter(j) ? '✊ GEPACKT!<br><small>Ruck mit der Maus = Teil abreißen · <b>R = WERFEN</b> – am besten gegen eine Wand!</small>' : istHammer(j) ? '✊ GEPACKT!<br><small>Ziel mit dem Fadenkreuz und hau mit E oder R drauf – Kopf oder Bauch = gefangen!</small>' : istSaege(j) ? '✊ GEPACKT!<br><small>Halte E und säg an einer Stelle hin und her – da geht er DURCH! Überall am Körper. Kopf ab oder Bauch durch = gefangen</small>' : istCyborg(j) ? '✊ GEPACKT!<br><small>Ziel mit dem Fadenkreuz und hau mit E oder R zu – KOPF AB = gefangen!</small>' : istBohrer(j) ? '✊ GEPACKT!<br><small>Halte E und fahr mit der Maus über den Affen: überall ritzen! Still halten = durchbohren!</small>' : '✊ GEPACKT!<br><small>Ziel mit dem Fadenkreuz (für einen Arm zur Seite drehen), andere Hand halten – und RUCK mit der Maus!</small>', '#ffb070', 3); }
    else if (o === ich) meldung('😱 GEPACKT!<br><small>' + (armlos(o) ? 'Ohne Arme kannst du nicht zappeln!' : 'Drück ganz schnell Q und E zum Zappeln!') + '</small>', '#ff7a3d', 3);
  }
  else if (ev.k === 'tafel' && Array.isArray(ev.z)) { if (karte.lobby) karte.tafelMalen(ev.z.slice(0, 6).map(x => String(x).slice(0, 40))); }
  else if (ev.k === 'biss') {   // 🧟 HAPPS
    const o = affen.get(ev.wer), j = affen.get(ev.von); if (!o || !j || !ZUPF_TEILE.includes(ev.teil)) return;
    o.gebissen = ev.teil; j.zupfTeil = ev.teil; j.beissT = BISS_ZEIT;
    const l = ich ? clamp(1 - ich.pos.distanceTo(j.pos) / 40, 0.08, 1) : 1;
    if (!probe('faul_biss', l * 1.2)) SFX.hieb();
    for (let k = 0; k < 12; k++) flocke(tmpA.copy(o.pos).setY(o.pos.y + 0.5), k % 4 === 0);
    if (j === ich && ichPack) { ichZupf = { h: 1 - ichPack.h, teil: ev.teil, zug: new THREE.Vector2(), gesendet: false, bohr: 0, biss: true }; meldung('🦷 HAPPS!<br><small>Jetzt <b>zurückziehen</b>: Ruck mit der Maus oder nochmal <b>R</b></small>', '#c8e07a', 1.6); }
    else if (o === ich) meldung('🧟 Er hat dich GEBISSEN!<br><small>Zappeln! Schnell Q + E!</small>', '#ff7a3d', 2);
  }
  else if (ev.k === 'abgerissen') {
    const o = affen.get(ev.wer), j = affen.get(ev.von);
    if (!o || !ZUPF_TEILE.includes(ev.teil) || ev.teil === 'kopf') return;
    o.fehlt.add(ev.teil);
    o.gebissen = null; if (j) j.zupfTeil = null;
    if (j === ich && ichZupf) { hand[ichZupf.h].packVersuch = true; ichZupf = null; }   // erst loslassen, dann neu greifen
    if (j && istMonster(j) && waffeOk(j.waffe) === 'zinken') SFX.zinkenTreffer(ich ? clamp(1 - ich.pos.distanceTo(o.pos) / 40, 0.1, 1) : 1);   // 🦴
    if (o.zerrupft) teilAbreissen(o, ev.teil); else teilAbfliegen(o, ev.teil);
    const namen = { armL: 'linken Arm', armR: 'rechten Arm', fussL: 'linken Fuß', fussR: 'rechten Fuß', schwanz: 'Schwanz' };
    if (o === ich) meldung(`😱 Dein ${namen[ev.teil]} ist ab!<br><small>${armlos(o) ? 'Beide Arme weg: Du kannst nicht mehr laufen und nicht mehr zappeln!' : ev.teil.startsWith('arm') ? 'Mit dieser Hand kannst du nicht mehr greifen!' : 'Zappeln! Q + E!'}</small>`, '#ff7a3d', 2.2);
    else if (j === ich && armlos(o)) meldung('🧸 Beide Arme ab!<br><small>Er kann nicht mehr weglaufen und nicht mehr zappeln</small>', '#ffb070', 2);
    else if (j === ich) meldung(`🧸 ${ev.teil.startsWith('arm') ? 'Arm' : ev.teil === 'schwanz' ? 'Schwanz' : 'Fuß'} ab! Jetzt den KOPF!`, '#ffb070', 1.6);
  }
  else if (ev.k === 'loch') {
    const o = affen.get(ev.wer), j = affen.get(ev.von);
    if (!o || !LOCH_TEILE.includes(ev.teil) || !Array.isArray(ev.p) || !Array.isArray(ev.n)) return;
    const durch = Array.isArray(ev.p2) && ev.p2.length === 3;
    const l = { teil: ev.teil, p: ev.p.map(v => zahl(v)), n: ev.n.map(v => zahl(v)), gr: ev.g ? 2.1 : ev.teil === 'rumpf' ? 1.5 : ev.teil === 'kopf' ? 1.15 : ev.teil.startsWith('arm') ? 0.7 : 0.6 };   // 🦷 Gesicht: riesiges Loch
    if (durch) l.p2 = ev.p2.map(v => zahl(v));
    o.loecher.push(l);
    if (o.modell && !ev.teil.startsWith('arm')) { o.modell.add(lochMesh(l)); if (durch) lochSchnitt(o.modell); }
    const t = o.zerrupft && o.zerrupft.teile.find(x => x.name === l.teil);
    let wo = o.pos;
    if (t) {
      const m = lochMesh(l); m.position.sub(new THREE.Vector3(...TEIL_MITTE[l.teil])); t.g.add(m); wo = t.g.localToWorld(m.position.clone());
      if (durch) for (const x of o.zerrupft.teile) lochSchnitt(x.g);
      // Watte fliegt HINTEN raus
      if (durch) { const hinten = t.g.localToWorld(new THREE.Vector3(...l.p2).sub(new THREE.Vector3(...TEIL_MITTE[l.teil]))), weg = hinten.clone().sub(wo).normalize(); for (let k = 0; k < 14; k++) { flocke(hinten, k < 4); const f = flocken[flocken.length - 1]; if (f) f.v.addScaledVector(weg, 3); } }
    }
    for (let k = 0; k < 10; k++) flocke(wo, k < 3);
    if (ev.g) { for (let k = 0; k < 8; k++) zahnFliegt(wo.clone ? wo.clone() : new THREE.Vector3().copy(wo), null); for (let k = 0; k < 25; k++) flocke(wo, k < 5); }   // 🦷 alle Zähne raus!
    SFX.reissen(0.45);
    const kopfBauch = FANG_TEILE.includes(ev.teil);
    if (ev.g) {
      if (o === ich) meldung('🦷 ZAHNARZT-CHECK!<br><small>Dein ganzes Gesicht ist weg …</small>', '#ff7a3d', 2);
      else if (j === ich) meldung('🦷 ZAHNARZT-CHECK! 😱<br><small>Mitten ins Gesicht!</small>', '#ffb070', 1.6);
      else meldung(`🦷 ${escapen(j ? VW.name(j) : '?')} macht den Zahnarzt-Check bei ${escapen(o.name)}!`, '#ffb070', 1.4);
      return;
    }
    if (o === ich) meldung(kopfBauch ? `😱 DURCHGEBOHRT!<br><small>Man kann durch dich durchschauen …</small>` : '😱 Durchgebohrt – das Teil fällt ab!', '#ff7a3d', 1.6);
    else if (j === ich) meldung(kopfBauch ? `🌀 DURCHGEBOHRT! Schau mal durch! 👀` : '🌀 Durchgebohrt – ab damit!', '#ffb070', 1.4);
  }
  else if (ev.k === 'geworfen') {
    const o = affen.get(ev.wer), j = affen.get(ev.von);
    if (j) { j.packOpfer = null; j.zupfTeil = null; }
    if (j === ich) { ichPack = null; ichZupf = null; meldung('🤾 GEWORFEN! Ab an die Wand!', '#ffb070', 1.2); }
    if (!o || !Array.isArray(ev.v) || !Array.isArray(ev.p)) return;
    o.gepacktVon = null;
    if (o.zerrupft && o.zerrupft.manuell) zerrupftWeg(o);
    o.geworfenT = WURF_ZEIT; o.geworfenVon = ev.von;
    const rechner = !netz.aktiv || netz.host;
    if (o === ich || (rechner && o.art === 'bot')) {
      o.pos.set(...ev.p.map(v => zahl(v))); o.vel.set(...ev.v.map(v => zahl(v, -40, 40))); o.boden = false; o.wurfVor = Math.hypot(o.vel.x, o.vel.z);
      if (o === ich) { for (const h of hand) { h.fest = false; h.pauseT = 0.5; } verlauf.length = 0; WR.an = null; meldung('😱 DU FLIEGST!', '#ff7a3d', 1.2); }
      if (o.art === 'bot') o.kiT = WURF_ZEIT;
    }
    rauschen(0.35, 1400, 2.5, 0.35); SFX.hieb();
  }
  else if (ev.k === 'klatsch') {
    const o = affen.get(ev.wer); if (!o) return;
    const wo = Array.isArray(ev.p) ? new THREE.Vector3(...ev.p.map(v => zahl(v))) : o.pos;
    for (let k = 0; k < 18; k++) flocke(wo, k < 6);
    const nah = ich ? clamp(1 - ich.pos.distanceTo(wo) / 40, 0.1, 1) : 0.5;
    probe('platsch', nah) || SFX.gefangen(); ton(90, 0.25, 0.4 * nah, 'sine', 40);
    if (o === ich) meldung(zahl(ev.v) >= KLATSCH_FANG ? '💥 KLATSCH an die Wand!' : '💥 Autsch! KLATSCH!', '#ff7a3d', 1.4);
  }
  else if (ev.k === 'schnitt') {
    const o = affen.get(ev.wer), j = affen.get(ev.von);
    if (!o || !RITZ_TEILE.includes(ev.teil) || !Array.isArray(ev.p) || !Array.isArray(ev.n)) return;
    const r = schneiden(o, ev.teil, new THREE.Vector3(...ev.p.map(v => zahl(v))), new THREE.Vector3(...ev.n.map(v => zahl(v))));
    if (!r) return;
    if (r.gefangen) o.schnittFang = true;
    if (ev.teil !== 'kopf' && ev.teil !== 'rumpf' && r.anteil >= 0.35) o.fehlt.add(ev.teil);   // Arm / Schwanz abgesägt: bleibt auch nach dem Loslassen ab
    if (o.zerrupft) for (const t of ['armL', 'armR', 'schwanz']) if (!o.zerrupft.teile.some(x => x.name === t)) o.fehlt.add(t);
    if (j === ich && ichZupf) ichZupf.schnitt = null;
    if (!r.gefangen) {
      const was = { kopf: 'ein Stück Kopf', rumpf: 'ein Stück Bauch', armL: 'ein Stück Arm', armR: 'ein Stück Arm', schwanz: 'ein Stück Schwanz' }[ev.teil];
      if (o === ich) meldung(`😱 ${was} ist ab!<br><small>${armlos(o) ? 'Ohne Arme kannst du nicht mehr zappeln!' : 'Zappeln! Q + E!'}</small>`, '#ff7a3d', 1.6);
      else if (j === ich) meldung(`🪚 ${was} ab! Weiter sägen!`, '#ffb070', 1.2);
    }
  }
  else if (ev.k === 'ritz') {
    const o = affen.get(ev.wer);
    if (!o || !RITZ_TEILE.includes(ev.teil) || !Array.isArray(ev.p) || !Array.isArray(ev.n)) return;
    const l = { teil: ev.teil, p: ev.p.map(v => zahl(v)), n: ev.n.map(v => zahl(v)), d: Array.isArray(ev.d) ? ev.d.map(v => zahl(v)) : [0, 0, 0], s: ev.s ? 1 : 0 };
    o.ritzN[l.teil] = (o.ritzN[l.teil] || 0) + 1;
    const t = o.zerrupft && o.zerrupft.teile.find(x => x.name === l.teil);
    if (!l.s) {   // 🌀 Bohrer: großes Loch – bohrt man in der Nähe weiter, wird das Loch GRÖSSER
      l.krater = true; l.gr = 0.7;
      const pv = new THREE.Vector3(...l.p);
      const alt = o.ritze.find(k => k.krater && k.teil === l.teil && pv.distanceTo(new THREE.Vector3(...k.p)) < LOCH_R * Math.max(0.9, k.gr) * 0.9);
      if (alt) {
        alt.gr = Math.min(3.4, alt.gr + 0.14);
        for (const g of alt.m || []) kraterGroesse(g, alt.gr);
        if (t) { const wo = t.g.localToWorld(new THREE.Vector3(...alt.p).sub(new THREE.Vector3(...TEIL_MITTE[l.teil]))); for (let k = 0; k < 2; k++) flocke(wo, false); if (l.teil === 'kopf' && l.n[2] > 0.4 && Math.random() < 0.2) zahnFliegt(wo, null); }
        if (Math.random() < 0.3) SFX.tap('holz', 0.5);
        return;
      }
    }
    o.ritze.push(l); if (o.ritze.length > 300) o.ritze.shift();
    const bau = () => l.krater ? kraterMesh(l) : ritzMesh(l);
    if (o.modell && !l.teil.startsWith('arm')) o.modell.add(bau());
    if (t) {
      const m = bau(); m.position.sub(new THREE.Vector3(...TEIL_MITTE[l.teil])); t.g.add(m);
      const wo = t.g.localToWorld(m.position.clone());
      if (l.teil === 'kopf' && l.n[2] > 0.4 && Math.random() < 0.25) zahnFliegt(wo, null);   // 🦷 im Gesicht fliegt mal ein Zahn raus
    }
    if (Math.random() < 0.3) SFX.tap('holz', 0.5);
  }
  else if (ev.k === 'zupf') { const j = affen.get(ev.von); if (j) j.zupfTeil = teilListe(j).includes(ev.teil) ? ev.teil : null; }
  else if (ev.k === 'losgelassen') {
    const o = affen.get(ev.wer), j = affen.get(ev.von);
    if (j) { j.packOpfer = null; j.zupfTeil = null; }
    if (j === ich) { ichPack = null; ichZupf = null; }
    if (o) {
      o.gepacktVon = null;
      if (o.zerrupft && o.zerrupft.manuell) { const wo = o.zerrupft.mitte.clone(); zerrupftWeg(o); for (let k = 0; k < 6; k++) flocke(wo, true); }
      if (o.modell && o.fehlt.size) kosmetikSetzen(o, o.ko);
      if (o === ich) meldung(armlos(o) ? '🧸 Losgelassen!<br><small>Aber ohne Arme kommst du nicht weg …</small>' : '💨 Losgestrampelt! LAUF!', '#b7f5c5', 1.6);
      else if (j === ich && !armlos(o)) meldung('💨 Entwischt!', '#ccc', 1.2);
    }
    SFX.plopp(2);
  }
  else if (ev.k === 'sonar') { spiel.sonarZeigen = 2.5; SFX.sonar(); }
  else if (ev.k === 'hammerhieb' && Array.isArray(ev.p)) {   // 💥 berührt = ZERPLATZT
    const p = new THREE.Vector3(zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2])), v = zahl(ev.v), o = affen.get(ev.wer);
    for (let k = 0; k < 14; k++) flocke(p, k % 2 === 0);
    const nah = ich ? clamp(1 - ich.pos.distanceTo(p) / 40, 0.08, 1) : 0.3, laut = clamp(v / 9, 0.5, 1) * nah;
    ton(60, 0.3, 0.45 * laut, 'sine', 30); rauschen(0.18, 500, 0.9, 0.45 * laut, 'lowpass'); SFX.tap('metall', 1.5 * laut);
    ton(320, 0.25, 0.25 * nah, 'sawtooth', 60); rauschen(0.3, 900, 1.5, 0.35 * nah);   // PUFF!
    if (o) platzen(o, p, affen.get(ev.von));
    if (o && o === ich) { for (const h of hand) { h.fest = false; h.pauseT = 0.4; } ich.warFest = false; verlauf.length = 0; wallRunEnde(0.5); ich.vel.set(0, 0, 0); meldung('💥 DU BIST ZERPLATZT!', '#ff7a3d', 2); }
    else if (ev.von === ichId) meldung(`💥 ${name(ev.wer)} ist ZERPLATZT!`, '#ffb070', 1.5);
  }
  else if (ev.k === 'hammerwelle' && Array.isArray(ev.p)) {
    const p = new THREE.Vector3(zahl(ev.p[0]), zahl(ev.p[1]), zahl(ev.p[2])), wer = Array.isArray(ev.wer) ? ev.wer : [];
    bildWelle(p); KP.welle(p);
    const nah = ich ? clamp(1 - ich.pos.distanceTo(p) / 40, 0.08, 1) : 0.3;
    ton(70, 0.55, 0.5 * nah, 'sine', 28); ton(140, 0.2, 0.3 * nah, 'triangle', 50); rauschen(0.35, 220, 0.8, 0.5 * nah, 'lowpass'); SFX.tap('metall', 1.6 * nah);
    if (ich && wer.includes(ichId)) {
      // 💫 mich hat die Druckwelle erwischt: loslassen und wegfliegen
      const l = Math.hypot(ich.pos.x - p.x, ich.pos.z - p.z) || 1;
      for (const h of hand) { h.fest = false; h.pauseT = 0.45; } ich.warFest = false; verlauf.length = 0; wallRunEnde(0.5);
      ich.vel.set((ich.pos.x - p.x) / l * 6.5, 6.5, (ich.pos.z - p.z) / l * 6.5);
      meldung('💫 BENOMMEN!<br><small>Weg hier – wenn dich der Hammer berührt, zerplatzt du!</small>', '#ffd166', 2);
    }
    else if (ev.von === ichId && wer.length) meldung(`💫 ${wer.length === 1 ? name(wer[0]) + ' ist' : wer.length + ' Affen sind'} benommen – Hammer ausstrecken (E) und DRAUF!`, '#ffb070', 1.6);
  }
  else if (ev.k === 'aufdeckung') { spiel.aufZeigen = AUFDECK_DAUER; SFX.sonar(); meldung('📡 AUFDECKUNG!<br><small>🔴 Jäger · 🔵 Läufer</small>', '#8fd0ff', 1.6); }
  else if (ev.k === 'dran') {
    erwischtBild(ev);
    if (ev.wer === ichId) { meldung(`👹 DU BIST DRAN!<br><small>R = ${waffeText()}</small>`, '#ff7a3d', 1.8); SFX.lava(); }
    else if (ev.von === ichId) { meldung(`Abgeschlagen: ${name(ev.wer)}! 😎`, '#b7f5c5', 1.4); SFX.gefangen(); statistik(s => s.gefangen++); bananenDazu(3, 'Abgeschlagen!'); }
    else SFX.gefangen();
  }
  else if (ev.k === 'ende') {
    packAllesWeg();
    meldung(escapen(ev.text) + '<br><small>🏠 Gleich geht\'s zurück in die Lobby …</small>', '#ffd166', 5); SFX.sieg();
    if (VW.an()) VW.belohnung();
    else if (spiel.modus === 'seeker' && ich) {
      const frei = [...affen.values()].some(e => !e.lava && !e.knast);
      if (ich.lava ? !frei : !ich.knast) { bananenDazu(20, ich.lava ? 'Alle gefangen!' : 'Überlebt!'); if (!ich.lava) statistik(s => s.ueberlebt++); }
      else bananenDazu(5, 'Runde geschafft');
    }
    else if (spiel.modus === 'jagd' && ich) {
      const mGewinnt = spiel.faenge >= JAGD_ZIEL;
      if (!!ich.lava === mGewinnt) { bananenDazu(20, mGewinnt ? 'Monster gewinnen!' : 'Affen gewinnen!'); if (!ich.lava) statistik(s => s.ueberlebt++); }
      else bananenDazu(5, 'Runde geschafft');
    }
    else if (spiel.modus === 'raeuber' && ich) {
      const frei = [...affen.values()].some(e => !e.lava && !e.knast);
      if (ich.lava ? !frei : frei) { bananenDazu(20, ich.lava ? 'Alle eingesperrt!' : 'Räuber gewinnen!'); if (!ich.lava && !ich.knast) statistik(s => s.ueberlebt++); }
      else bananenDazu(5, 'Runde geschafft');
    }
    else if ((spiel.modus === 'lava' || spiel.modus === 'parasit') && ich && !ich.lava && !ich.schleim) { statistik(s => s.ueberlebt++); bananenDazu(20, 'Überlebt!'); }
    else if (ich) bananenDazu(5, 'Runde geschafft');
  }
}

// ---------------------------------------------------------------------
//  Anzeige
// ---------------------------------------------------------------------
let meldungT = 0;
function meldung(html, farbe, dauer) {
  const m = $('meldung'); m.innerHTML = html; m.style.color = farbe; m.style.opacity = 1; meldungT = dauer;
}
function hudUpdate(dt) {
  const zl = (netz.aktiv && !netz.host) || !!karte.lobby; if ($('zurLobby').hidden !== zl) $('zurLobby').hidden = zl;
  // ✊ Beim Festhalten zeigt das Fadenkreuz, was du gerade reißen würdest
  let zielTeil = '';
  if (ichPack && ichZupf && ichZupf.loch) { const n = Math.min(10, Math.round(ichZupf.bohr / (ichZupf.loch.gesicht ? GESICHT_ZEIT : LOCH_ZEIT) * 10)); zielTeil = '🌀 ' + '▮'.repeat(n) + '▯'.repeat(10 - n); }
  else if (ichPack && (istBohrer(ich) || istSaege(ich)) && (!ichZupf || ichZupf.ritz)) {   // ✏️ wie kaputt ist das Teil, auf das ich ziele?
    const o = affen.get(ichPack.opfer), R = ritzZiel();
    if (o && o.durchT > 0) zielTeil = '👀 durchschauen!';
    else if (R) { const n = istSaege(ich) ? Math.min(10, Math.round((ichZupf && ichZupf.schnitt ? ichZupf.schnitt.t / SCHNITT_ZEIT : 0) * 10)) : Math.min(10, Math.round((o.ritzN[R.teil] || 0) / RITZ_MAX[R.teil] * 10)); zielTeil = `${istSaege(ich) ? '🪚' : '🌀'} ${TEIL_NAME[R.teil] || ''} ${'▮'.repeat(n)}${'▯'.repeat(10 - n)}${ichZupf ? '' : ' (E halten)'}`; }
    else zielTeil = '';
  }
  else if (ichPack && istFaul(ich) && !ichZupf) zielTeil = ichPack.zu ? '🦷 R = beißen' : '';
  else if (ichPack && !ichZupf) zielTeil = TEIL_NAME[teilImGriff(kamera.getWorldDirection(tmpB))] || '';
  else if (ichZupf && istBohrer(ich)) { const n = Math.min(10, Math.round(ichZupf.bohr / bohrZeit(ichZupf.teil) * 10)); zielTeil = '🌀 ' + (TEIL_NAME[ichZupf.teil] || '') + ' ' + '▮'.repeat(n) + '▯'.repeat(10 - n); }
  else if (ichZupf) zielTeil = '↔️ ' + (TEIL_NAME[ichZupf.teil] || '') + ' – RUCK!';
  if (basisAn()) zielTeil = BA.ziel();
  if (!zielTeil && !ichPack) zielTeil = KP.hud();   // 🧸
  if (!zielTeil && VW.an()) zielTeil = VW.zielText();   // 🎭
  const zt = $('zielTeil'); if (zt.textContent !== zielTeil) zt.textContent = zielTeil;
  meldungT -= dt; if (meldungT <= 0) $('meldung').style.opacity = 0;
  $('hudModus').textContent = karte.lobby ? '🏠 Lobby – such aus und drück den roten Knopf!' : MODUS_NAME[spiel.modus];
  let zeit = '';
  if (spiel.modus !== 'frei') {
    if (spiel.phase === 'warten') zeit = '';
    else if (spiel.phase === 'ende') zeit = `🏠 Lobby in ${Math.max(0, Math.ceil(spiel.zeit))}`;
    else if (spiel.zeit > 9000) zeit = '♾️';
    else { const s = Math.max(0, Math.ceil(spiel.zeit)); zeit = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  }
  if (srAn() && spiel.phase === 'laeuft') zeit = SR.hudZeit();
  $('hudZeit').textContent = zeit;
  const liste = [...affen.values()];
  let info = '';
  if (spiel.modus === 'lava') info = `🐒 ${liste.filter(e => !e.lava).length} frei · 👹 ${liste.filter(e => e.lava).length} Monster`;
  if (spiel.modus === 'parasit') info = `🐒 ${liste.filter(e => !e.lava && !e.schleim).length} frei · 🟢 ${liste.filter(e => e.schleim).length} eingeschleimt` + (spiel.phase === 'laeuft' ? ` · 📡 Sonar in ${Math.max(0, Math.ceil(spiel.sonarT))} s` : '');
  if (spiel.modus === 'raeuber') {
    info = `🦹 ${liste.filter(e => !e.lava && !e.knast).length} frei · 🔒 ${liste.filter(e => e.knast).length} im Gefängnis · 👮 ${liste.filter(e => e.lava).length}`;
    const kp = spiel.knastPos;
    if (ich && ich.knast) info += ' · ⛓️ Du sitzt im Gefängnis – warte auf einen Freund!';
    if (kp && ich && !ich.knast) {   // Pfeil zum Gefängnis
      kamera.getWorldDirection(tmpB);
      const tx = kp.x - ich.pos.x, tz = kp.z - ich.pos.z, w = Math.atan2(tx * -tmpB.z + tz * tmpB.x, tx * tmpB.x + tz * tmpB.z);
      info += ` · 🔒 ${['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'][((Math.round(w / (Math.PI / 4)) % 8) + 8) % 8]} ${Math.round(Math.hypot(tx, tz))} m`;
    }
  }
  if (spiel.modus === 'jagd') info = `👹 ${spiel.faenge || 0} / ${JAGD_ZIEL} erwischt · 🐒 ${liste.filter(e => !e.lava).length} Affen · 👹 ${liste.filter(e => e.lava).length} Monster`;
  if (spiel.modus === 'seeker') info = `🐒 ${liste.filter(e => !e.lava && !e.knast).length} frei · 👻 ${liste.filter(e => e.knast).length} gefangen` + (ich && ich.knast ? ' · Du bist ein Geist – schau zu!' : '');
  if (VW.an()) info = VW.hud();
  if (spiel.modus === 'fangen' && ich) info = `Du warst ${Math.round(ich.dranZeit)} s dran`;
  if (spiel.modus === 'sandbox') info = sbChef() ? `🧪 B = Sandbox-Menü${sb.bau ? ` · F = ${SB_BAU[sb.bau]} bauen` : ''}${sb.gross !== 1 ? ` · 📏 ×${sb.gross}` : ''}${sb.tempo !== 1 ? ` · ⚡ ×${sb.tempo}` : ''}${sb.fliegen ? ' · 🕊️ WASD + Leertaste/Shift' : ''}${spiel.sbFrost ? ' · ❄️ Bots eingefroren' : ''}` : '🧪 Sandbox';
  if (basisAn()) info = BA.hud();
  if (srAn()) info = SR.hudInfo(spiel.phase === 'laeuft' ? spiel.zeit : 0);
  if (spiel.modus !== 'frei' && spiel.modus !== 'sandbox' && spiel.modus !== 'speedrun' && spiel.modus !== 'basis' && spiel.phase === 'laeuft') info += `${info ? ' · ' : ''}📡 ${spiel.aufZeigen > 0 ? 'AUFDECKUNG!' : 'Aufdeckung in ' + Math.max(0, Math.ceil(spiel.aufT)) + ' s'}`;
  if (ich && (spiel.modus === 'parasit' || basisAn()) && !ich.lava) info += ` · 👂 ${'▮'.repeat(Math.round(ich.laerm * 5)) || 'leise'}`;
  else if (ich) info += `${info ? ' · ' : ''}💨 ${Math.round(Math.hypot(ich.vel.x, ich.vel.z) * 3.6 * (istSandbox() ? sb.tempo : 1))} km/h`;
  const binMonster = !!(ich && istMonster(ich) && spiel.phase === 'laeuft');
  window.affenHandy.monster = binMonster; window.affenHandy.speedrun = srAn(); window.affenHandy.basis = basisAn(); window.affenHandy.sandbox = sbChef(); window.affenHandy.verwandlung = VW.an() && spiel.phase === 'laeuft' && !!ich && !ich.knast;
  if (binMonster && istFaul(ich)) info += ichPack ? (ichZupf ? ' · 🦷 Ruck mit der Maus oder R = Kopf ab!' : ichPack.zu ? ' · 🦷 R = Kopf beißen · Hand-Taste = Arm nach vorne, loslassen' : ' · Taste loslassen = ranziehen') : ' · Q / E = packen';
  else if (binMonster && istHunter(ich)) info += ' · ✊ Packen & Reißen – Kopf ab = gefangen!';
  else if (binMonster && istMz(ich)) info += ` · R = ${ich.waffeAus ? '🦾 Roboterhand' : WAFFEN[waffeOk(ich.waffe)].name + ' raus'}${ich.waffeAus ? ' · F = ' + (istSaege(ich) ? 'Turbo' : 'durch die Wand') + ' ' + (ich.waffeT > 0 ? Math.ceil(ich.waffeT) + ' s' : '✅') : ''}`;   // 🦾 Mehrzweckhand
  else if (binMonster && istKnochen(ich)) info += ich.spiess && ich.spiess.length ? ' · 🦴 R = auseinanderreißen!' : ich.waffeAus ? ' · 🦴 Q / E = aufspießen · R = Spieße rein' : ' · 🦴 R = Spieße raus';
  else if (binMonster) info += ` · R = ${WAFFEN[waffeOk(ich.waffe)].name.split(' ')[0]} ${WAFFEN[waffeOk(ich.waffe)].kraft} ${ich.waffeT > 0 ? Math.ceil(ich.waffeT) + ' s' : '✅'}`;
  $('hudInfo').textContent = info;
  $('liste').innerHTML = liste.map(e => `${VW.an() ? VW.zeichen(e) : e.lava && spiel.modus !== 'frei' ? (spiel.modus === 'raeuber' ? '👮' : spiel.modus === 'seeker' ? '🔎' : '') + monsterEmoji(e.monsterTyp) : e.knast ? (spiel.modus === 'seeker' ? '👻' : '🔒') : e.schleim ? '🟢' : e.netzT > 0 ? '🕸️' : '🐒'} <span style="color:${e.farbe}">●</span> ${escapen(e.name)}${e === ich ? ' (du)' : ''}${srAn() && e.srZeit != null ? ' ' + SR.medaille(e.srZeit) + ' ' + SR.zeitText(e.srZeit) : ''}`).join('<br>');
}
function escapen(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function statistik(f) {
  let s; try { s = JSON.parse(localStorage.getItem('affenfangen-stat')) || {}; } catch (e) { s = {}; }
  s = { runden: 0, ueberlebt: 0, gefangen: 0, erwischt: 0, ...s };
  const vorher = s.gefangen;
  f(s); try { localStorage.setItem('affenfangen-stat', JSON.stringify(s)); } catch (e) { /* egal */ }
  if (s.gefangen !== vorher) {   // 🔓 neues Monster freigespielt?
    const neu = MONSTER_TYPEN.filter(t => MONSTER[t].ab > vorher && MONSTER[t].ab <= s.gefangen);
    monsterAuswahlNeu();
    if (neu.length) setTimeout(() => { meldung(`🔓 NEU FREIGESPIELT!<br>${neu.map(t => escapen(MONSTER[t].name)).join(' + ')}<br><small>Such es dir im Menü oder in der Lobby aus</small>`, '#ffd23f', 4); SFX.sieg(); bananenDazu(10, 'Monster freigespielt!'); }, 2200);
  }
}

// ---------------------------------------------------------------------
//  ⌨️🖱️ Steuerung
// ---------------------------------------------------------------------
const leinwand = renderer.domElement;
let gesperrt = false;
function sperren() { try { const p = leinwand.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ } }
document.addEventListener('pointerlockchange', () => {
  gesperrt = document.pointerLockElement === leinwand;
  if (gesperrt && sb.offen) sbZu(true);
  if (spiel.laeuft) $('pause').hidden = gesperrt || sb.offen;
  if (!gesperrt) { tasten.clear(); for (const h of hand) h.gedrueckt = false; }
});
addEventListener('mousemove', e => {
  if (!gesperrt) return;
  if (ichZupf) { ichZupf.zug.x = clamp(ichZupf.zug.x + e.movementX * 0.0035, -1.2, 1.2); ichZupf.zug.y = clamp(ichZupf.zug.y - e.movementY * 0.0035, -1.2, 1.2); }   // Ruck mit der Maus = ziehen (umschauen geht trotzdem)
  gier -= e.movementX * 0.0024;
  nick = clamp(nick - e.movementY * 0.0024, -1.55, 1.55);
});
leinwand.addEventListener('mousedown', e => {
  audio();
  if (!gesperrt) { if (spiel.laeuft) sperren(); return; }
  if (e.button === 0) hand[0].gedrueckt = true;
  if (e.button === 2) hand[1].gedrueckt = true;
  if (ich && ich.gepacktVon) packWunsch('zappeln');
});
addEventListener('mouseup', e => {
  if (e.button === 0) hand[0].gedrueckt = false;
  if (e.button === 2) hand[1].gedrueckt = false;
});
addEventListener('contextmenu', e => { if (spiel.laeuft) e.preventDefault(); });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  tasten.add(e.code);
  if (e.code === 'KeyQ') hand[0].gedrueckt = true;
  if (e.code === 'KeyE') hand[1].gedrueckt = true;
  if ((e.code === 'KeyQ' || e.code === 'KeyE') && !e.repeat && ich && ich.gepacktVon) packWunsch('zappeln');
  if (e.code === 'KeyR' && !e.repeat) waffeAusloesen();
  if (basisAn() && spiel.laeuft && !e.repeat) BA.taste(e.code);   // ⛏️ G Dynamit · F Falle · T Tablet
  if (srAn() && spiel.laeuft && !e.repeat && spiel.phase === 'laeuft') {   // ⚡
    if (e.code === 'KeyT') SR.zumTor();
    if (e.code === 'Enter' && (!netz.aktiv || netz.host)) { if (netz.aktiv) hostStarten(); else offlineStarten(); }
  }
  if (e.code === 'KeyF' && !e.repeat && ich && istMz(ich) && istMonster(ich) && spiel.modus !== 'sandbox') waffeSpezial();   // 🦾 Spezial mit ausgefahrener Waffe
  if (e.code === VW.TASTE && !e.repeat && VW.an()) VW.taste();   // 🎭 T = verwandeln / enttarnen
  if (e.code === 'KeyV' && !e.repeat) voiceMikroHolen();   // (beim ersten Mal fragt der Browser nach dem Mikro)
  if (e.code === 'KeyN' && !e.repeat && netz.aktiv) { voice.aus = !voice.aus; meldung(voice.aus ? '🔇 Sprachchat AUS<br><small>Du hörst niemanden, und keiner hört dich</small>' : '🎙️ Sprachchat AN<br><small>V gedrückt halten = sprechen</small>', '#c9c3ff', 1.8); }
  if (e.code === 'KeyM' && !e.repeat) { musikUmschalten(); meldung(MUSIK.an ? '🎵 Musik an' : '🔇 Musik aus', '#fff', 1); }
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => {
  tasten.delete(e.code);
  if (e.code === 'KeyQ') hand[0].gedrueckt = false;
  if (e.code === 'KeyE') hand[1].gedrueckt = false;
});
addEventListener('blur', () => { tasten.clear(); for (const h of hand) h.gedrueckt = false; });

// ---------------------------------------------------------------------
//  Menü
// ---------------------------------------------------------------------
let meineFarbe = FARBEN[0];
try { meineFarbe = localStorage.getItem('affenfangen-farbe') || meineFarbe; $('name').value = localStorage.getItem('affenfangen-name') || ''; } catch (e) { /* egal */ }
for (const f of FARBEN) {
  const s = document.createElement('span'); s.style.background = f; if (f === meineFarbe) s.className = 'an';
  s.onclick = () => { meineFarbe = f; for (const x of $('farben').children) x.className = ''; s.className = 'an'; try { localStorage.setItem('affenfangen-farbe', f); } catch (e) { /* egal */ } };
  $('farben').appendChild(s);
}
let meinMonster = 'grimm';
let monsterZufall = false;   // 🎲 jede Runde ein anderes (freigespieltes) Monster
try { const m = localStorage.getItem('affenfangen-monster'); monsterZufall = m === 'zufall'; meinMonster = monsterOk(m); } catch (e) { /* egal */ }
if (!monsterFrei(meinMonster)) meinMonster = 'grimm';
const meineWahl = () => monsterZufall ? 'zufall' : meinMonster;
function monsterZiehen() {   // 🎲 auslosen – nie zweimal hintereinander dasselbe
  if (monsterZufall) { const l = MONSTER_TYPEN.filter(t => monsterFrei(t)), a = l.length > 1 ? l.filter(t => t !== meinMonster) : l; meinMonster = a[Math.floor(Math.random() * a.length)]; }
  return meinMonster;
}
function monsterMerken(wahl) { monsterZufall = wahl === 'zufall'; if (monsterZufall) monsterZiehen(); else meinMonster = monsterOk(wahl); try { localStorage.setItem('affenfangen-monster', wahl); } catch (e) { /* egal */ } }
monsterZiehen();
function monsterAuswahlNeu() {   // 🔒 gesperrte Monster zeigen, wie viele Fänge noch fehlen
  const sel = $('monster'); sel.innerHTML = '';
  const zu = document.createElement('option'); zu.value = 'zufall'; zu.textContent = '🎲 Zufall – jede Runde ein anderes'; sel.appendChild(zu);
  for (const t of MONSTER_TYPEN) {
    const o = document.createElement('option'), frei = monsterFrei(t); o.value = t; o.disabled = !frei;
    o.textContent = frei ? `${MONSTER[t].name} – ${WAFFEN[MONSTER[t].waffe].name}` : `🔒 ${MONSTER[t].name} – noch ${monsterFehlt(t)} ${monsterFehlt(t) === 1 ? 'Fang' : 'Fänge'}`;
    sel.appendChild(o);
  }
  sel.value = meineWahl();
  const info = $('monsterInfo'); if (info) { const n = MONSTER_TYPEN.filter(monsterFrei).length; info.textContent = n < MONSTER_TYPEN.length ? `🔓 ${n} von ${MONSTER_TYPEN.length} Monstern freigespielt · deine Fänge: ${faenge()}` : `🏆 Alle ${n} Monster freigespielt! (${faenge()} Fänge)`; }
}
monsterAuswahlNeu();
let vorschau = null;
// Die Vorschau im Menü bekommt eine eigene kleine Bühne (damit keine Wand davor steht)
const vorschauSzene = new THREE.Scene();
vorschauSzene.add(new THREE.HemisphereLight(0xffffff, 0x445533, 1.3));
const vorschauSonne = new THREE.DirectionalLight(0xfff1d0, 1.8); vorschauSonne.position.set(2, 4, 3); vorschauSzene.add(vorschauSonne);
const vorschauKamera = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.05, 50);
addEventListener('resize', () => { vorschauKamera.aspect = innerWidth / innerHeight; vorschauKamera.updateProjectionMatrix(); });
function waffeText() { if (ich && istMz(ich)) return (istSaege(ich) ? '🪚 Kettensäge' : '🌀 Bohrer') + ' aus der 🦾 Mehrzweckhand fahren (nochmal R = Roboterhand) · ' + (istSaege(ich) ? 'E halten = an einer Stelle durchsägen · F = Turbo' : 'E halten = Löcher bohren · F = durch die Wand'); if (ich && istFaul(ich)) return '🧟 Q/E halten = packen · loslassen = zu dir ranziehen · R = Kopf beißen · Maus-Ruck = Kopf ab! Hand-Taste nochmal = Affen loslassen'; if (ich && istHunter(ich)) return '✊ Packen & Reißen – nur KOPF AB fängt!'; if (ich && istCyborg(ich)) return '🦾 Robo-Faust (R): schlägt ab, worauf du zielst · Q = packen, dann E/R hauen – Kopf ab = gefangen!'; if (ich && istBohrer(ich)) return '🌀 Links (Q) packen, rechts (E) Löcher bohren – wo du hinzielst! 3 Löcher = gefangen!'; if (ich && waffeOk(ich.waffe) === 'hammer') return '🔨 Hammer: E halten = ausstrecken. Wer ihn berührt, ZERPLATZT! R = Druckwelle (macht 💫 benommen).'; if (ich && waffeOk(ich.waffe) === 'zinken') return '🦴 Spieße raus! Dann Q = links, E = rechts aufspießen. Affe steckt drauf? Nochmal R = auseinanderreißen!'; if (ich && waffeOk(ich.waffe) === 'dolch') return '🗡️ Dolch (R): sticht ganz schnell zu – schlägt ab, worauf du zielst. Kopf ab = gefangen!'; if (ich && waffeOk(ich.waffe) === 'hacke') return '⛏️ Spitzhacke (R): schlägt Teile ab – Kopf ab = gefangen!'; const w = WAFFEN[waffeOk(ich && ich.waffe)]; return `${w.name} (${w.kraft})`; }
let ladenOffen = false;
function vorschauZeigen() {
  if (vorschau) vorschauSzene.remove(vorschau);
  if (ladenOffen) {
    // 🛍️ Im Laden: deinen Affen mit allen Sachen zeigen
    vorschau = baueAffe(meineFarbe, laden.ko);
    const u = vorschau.userData;
    for (let i = 0; i < 2; i++) armSetzen(u.arme[i], u.haende[i], SCHULTER[i], new THREE.Vector3(i ? 0.55 : -0.55, -0.35, 0.15));
    u.wackel = () => {};
    const licht = new THREE.PointLight(0xfff2dd, 4, 8, 1); licht.position.set(0.4, 1, 1.6); vorschau.add(licht);   // Schaufenster-Licht
    vorschau.scale.setScalar(1.7);
    vorschau.position.set(innerWidth > 900 ? 2.6 : 0, innerWidth > 900 ? -0.4 : -1.6, -5);
    vorschauSzene.add(vorschau);
    return;
  }
  if ($('modus').value === 'speedrun') {   // ⚡ hier spielt man Zisch
    vorschau = SR.baueZisch(meineFarbe); const u = vorschau.userData;
    for (let i = 0; i < 2; i++) armSetzen(u.arme[i], u.haende[i], SCHULTER[i], new THREE.Vector3(i ? 0.5 : -0.5, i ? 0.3 : -0.3, 0.35));
    u.wackel = t => u.zisch(t, 8);
    const licht = new THREE.PointLight(0xfff2dd, 5, 9, 1); licht.position.set(0.5, 1, 1.8); vorschau.add(licht);
    vorschau.scale.setScalar(1.5); vorschau.position.set(innerWidth > 900 ? 4.4 : 0, -0.6, -5); vorschauSzene.add(vorschau); return;
  }
  vorschau = baueMonster(meinMonster);
  vorschau.userData.haende[1].add(baueWaffe(MONSTER[monsterOk(meinMonster)].waffe));
  if (meinMonster === 'grimm') vorschau.userData.haende[1].children.at(-1).rotation.x = -1.2;   // ⛏️ Spitzhacke hochhalten
  if (beideHaende(MONSTER[monsterOk(meinMonster)].waffe)) vorschau.userData.haende[0].add(baueWaffe(MONSTER[monsterOk(meinMonster)].waffe));
  vorschau.userData.haende[1].position.set(0.45, 0.1, 0.45); vorschau.userData.haende[0].position.set(-0.45, 0.1, 0.4);
  vorschau.position.set(innerWidth > 900 ? 4.6 : 0, -1.3, -5);
  vorschauSzene.add(vorschau);
}
$('monster').onchange = () => { const v = $('monster').value; if (v !== 'zufall' && !monsterFrei(v)) { $('monster').value = meineWahl(); return; } monsterMerken(v); vorschauZeigen(); };
setInterval(() => {   // 🎲 bei Zufall wechselt das Monster in der Vorschau durch
  if (!monsterZufall || ladenOffen || spiel.laeuft || $('titel').hidden || document.hidden) return;
  const alt = vorschau; monsterZiehen(); vorschauZeigen(); if (alt && alt !== vorschau) alt.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}, 1600);
let meineWaffe = 'hacke';
try { meineWaffe = waffeOk(localStorage.getItem('affenfangen-waffe')); } catch (e) { /* egal */ }
for (const t of WAFFEN_TYPEN) { const o = document.createElement('option'); o.value = t; o.textContent = `${WAFFEN[t].name} – ${WAFFEN[t].kraft}`; $('waffe').appendChild(o); }
$('waffe').value = meineWaffe;
$('waffe').onchange = () => { meineWaffe = waffeOk($('waffe').value); try { localStorage.setItem('affenfangen-waffe', meineWaffe); } catch (e) { /* egal */ } vorschauZeigen(); };
vorschauZeigen();
// 🛍️ Affen-Laden
function ladenAuf() {
  ladenOffen = true; $('titel').hidden = true; $('laden').hidden = false;
  ladenZeigen($('ladenKarte'), zu => {
    if (zu) { ladenOffen = false; $('laden').hidden = true; if (spiel.laeuft) $('pause').hidden = false; else $('titel').hidden = false; ladenKnopf(); }
    if (karte.lobby && ich) { ich.ko = koOk(laden.ko); kosmetikSetzen(ich, ich.ko); ichArmeFarbe(); tabletsMalen(); }   // 📱 gleich am Tablet + Spiegel sehen
    vorschauZeigen();
  });
  vorschauZeigen();
}
function ladenKnopf() { $('ladenAuf').textContent = `🛍️ Affen-Laden (${laden.bananen} 🍌)`; }
$('ladenAuf').onclick = ladenAuf;
$('musikAn').onclick = musikUmschalten; musikKnopf();
// 🗺️ Karte im Menü aussuchen (man sieht sie gleich im Hintergrund)
try { $('karte').value = karteOk(localStorage.getItem('affenfangen-karte')); } catch (e) { /* egal */ }
function seekerSperre() {   // 🔎 Seeker: Zeit, Monster-Zahl und Bots sind fest
  const sk = $('modus').value === 'seeker';
  for (const id of ['zeit', 'hunter', 'bots']) $(id).disabled = sk;
  const srm = $('modus').value === 'speedrun';   // ⚡ Karte wird ausgewürfelt, keine Bots, 5 Minuten
  if (srm) for (const id of ['zeit', 'hunter', 'bots']) $(id).disabled = true;
  const bam = $('modus').value === 'basis';   // ⛏️ eigene Karte, ohne Zeit, alle Bots sind Monster
  if (bam) for (const id of ['zeit', 'bots']) $(id).disabled = true;
  if ($('modus').value === 'verwandlung') $('hunter').disabled = true;   // 🎭 immer genau einer
  $('vwInfo').hidden = $('modus').value !== 'verwandlung';
  $('karte').disabled = srm || bam; $('srInfo').hidden = !srm; $('baInfo').hidden = !bam;
  const jg = $('modus').value === 'jagd';   // 🔁 Immer-Wieder-Fangen: man stellt die Affen ein, die Bots füllen auf
  if (jg) $('bots').disabled = true;
  $('affenZeile').hidden = !jg;
}
$('modus').addEventListener('change', seekerSperre); seekerSperre();
function menuKarte() { if (spiel.laeuft) return; kamera.userData.sr = false; karteLaden(karteWahl($('modus').value)); vorschauZeigen(); }   // im Menü sieht man die Strecke schon
$('modus').addEventListener('change', menuKarte); $('stufe').addEventListener('change', () => { if ($('modus').value === 'speedrun') menuKarte(); });
for (const id of ['zeit', 'hunter', 'affenZahl']) {   // Einstellungen merken
  try { const v = localStorage.getItem('affenfangen-' + id); if (v && [...$(id).options].some(o => o.value === v)) $(id).value = v; } catch (e) { /* egal */ }
  $(id).addEventListener('change', () => { try { localStorage.setItem('affenfangen-' + id, $(id).value); } catch (e) { /* egal */ } });
}
$('karte').onchange = () => { karteLaden($('karte').value); try { localStorage.setItem('affenfangen-karte', karte.id); } catch (e) { /* egal */ } };
karteLaden($('karte').value);
ladenKnopf();
function meinName() {
  const n = ($('name').value || '').trim().slice(0, 12) || 'Affe' + Math.floor(rnd(10, 99));
  try { localStorage.setItem('affenfangen-name', n); } catch (e) { /* egal */ }
  return n;
}
function botsAnlegen(anzahl) {
  const namen = [...BOT_NAMEN].sort(() => Math.random() - 0.5);
  for (let i = 0; i < anzahl; i++) {
    const b = neuerAffe('b' + i, namen[i % namen.length] + ' 🤖', FARBEN[(i * 5 + 3) % FARBEN.length], 'bot');
    b.monsterTyp = spiel.modus === 'basis' ? basisTyp(i, anzahl) : MONSTER_TYPEN[Math.floor(Math.random() * MONSTER_TYPEN.length)];
    kosmetikSetzen(b, zufallsKo());
  }
}
function anzeigenImSpiel(an) {
  for (const id of ['hud', 'liste', 'ziel']) $(id).hidden = !an;
  $('titel').hidden = an; $('lobby').hidden = true; $('pause').hidden = true;
  window.affenHandy.imSpiel = an;
  if (vorschau) vorschau.visible = !an;
  for (const m of [...ichArme, ...ichHaende]) m.visible = an;
}
window.affenHandy = { imSpiel: false };

function offlineStarten(lobby = false) {
  const heim = BA.heimbringen();   // ♻️ Beute, die man noch dabei hat, wird verkauft
  alleEntfernen();
  spiel.modus = lobby ? 'basis' : (MODUS_NAME[$('modus').value] ? $('modus').value : 'lava'); botStufe = +$('stufe').value;
  SR.geistWeg(); karteLaden(lobby ? 'lobby' : karteWahl(spiel.modus), !lobby && weitModus());
  stimmungSetzen(spiel.modus === 'parasit');
  ich = neuerAffe('ich', meinName(), meineFarbe, 'ich');
  ich.monsterTyp = monsterZiehen(); ich.waffe = meineWaffe; ich.ko = koOk(laden.ko);
  ichArmeFarbe();
  botsAnlegen(lobby ? MINEN_ZAHL + 2 : botZahl(1));
  spiel.laeuft = true;
  anzeigenImSpiel(true);
  $('raumcode').hidden = true;
  rundeVorbereiten();
  if (lobby) { lobbyTafel(); if (!heimMeldung(heim)) meldung('🏠 Willkommen in der Lobby!<br><small>📱 Links am Tablet: Monster + Anziehen · Rechts am Tablet: Spielmodus + Einstellungen · ⛏️ Geradeaus = Mine · 🚪 Rechts hinten = Bunker · Tor = Karte · Roter Knopf = LOS!</small>', '#ffd23f', 4); }
  else if (srAn()) meldung('⚡ SPEEDRUN!<br><small>Lauf durch den grünen Ring, dann läuft die Uhr. Fang Zischs Geist!<br>R = von vorne · T = zum letzten Tor · Enter = neue Strecke</small>', '#7ff5e8', 4.5);
  else if (spiel.modus === 'frei') meldung('🌴 Freies Klettern – probier alles aus!', '#b7f5c5', 3);
  if (!ladenOffen) sperren();
  audio();
}
// ---------------------------------------------------------------------
//  🏠 3D-Lobby: Tore und Knöpfe mit dem Körper/den Händen berühren
// ---------------------------------------------------------------------
function heimMeldung(g) { if (g > 0) { meldung(`♻️ Beute verkauft: +${g} 🔩<br><small>Kauf dir etwas im Laden an der Wand!</small>`, '#8dffa8', 3.5); SFX.befreit(); } return g > 0; }
const lobbyBetreten = () => { if (netz.aktiv && netz.host) hostStarten(true); else if (!netz.aktiv) offlineStarten(true); };
function lobbyZeilen() {
  const opt = id => $(id).options[$(id).selectedIndex].textContent;
  const sk = $('modus').value === 'seeker';
  if ($('modus').value === 'basis') return ['Nächste Runde', 'Karte: ⛏️ Basis + Mine', 'Spiel: ⛏️ Basis + Mine', `${botZahl(1, 'basis')} Monster · ${opt('stufe')}`, 'Zeit: ohne Ende', '🔴 Roten Knopf drücken = LOS!'];
  if ($('modus').value === 'speedrun') return ['Nächste Runde', 'Karte: 🎲 Zufalls-Strecke', 'Spiel: ⚡ Speedrun', `Schwierigkeit: ${opt('stufe')}`, 'Zeit: höchstens 5:00', '🔴 Roten Knopf drücken!'];
  if ($('modus').value === 'verwandlung') return ['Nächste Runde', `Karte: ${opt('karte').split(' (')[0]}`, 'Spiel: 🎭 Verwandlung', `Bots: ${botZahl(1, 'verwandlung')} · ${opt('stufe')}`, `Zeit: ${opt('zeit')} · 1 Verwandler`, '🔴 Roten Knopf drücken!'];
  return ['Nächste Runde', `Karte: ${opt('karte').split(' (')[0]}`, `Spiel: ${opt('modus').split(' (')[0]}`, sk ? `1 Seeker + 4 Affen · ${opt('stufe')}` : $('modus').value === 'jagd' ? `${$('affenZahl').value} Affen + ${jagdMonster()} Monster · ${opt('stufe')}` : `Bots: ${$('bots').value} · ${opt('stufe')}`, sk ? 'Zeit: 2:00 (fest)' : `Zeit: ${opt('zeit')} · Start-Monster: ${opt('hunter')}`, '🔴 Roten Knopf drücken!'];
}
function lobbyTafel() {
  if (!karte.lobby) return;
  tabletsMalen();
  const z = lobbyZeilen();
  karte.tafelMalen(z);
  if (netz.aktiv && netz.host) ereignis({ k: 'tafel', z });
}
function selectWeiter(id, schritt, rundum) {
  const el = $(id), n = el.options.length;
  let i = el.selectedIndex + schritt;
  i = rundum ? (i + n) % n : clamp(i, 0, n - 1);
  el.selectedIndex = i;
}
function monsterWaehlen(typ) {
  if (typ !== 'zufall' && !monsterFrei(typ)) { SFX.knopf(); meldung(`🔒 ${escapen(MONSTER[monsterOk(typ)].name)}<br><small>Noch nicht freigespielt – dir fehlen noch ${monsterFehlt(typ)} Fänge als Monster!</small>`, '#ffd166', 2.5); return; }
  monsterMerken(typ);
  $('monster').value = meineWahl();
  if (ich) { ich.monsterTyp = meinMonster; ichArmeFarbe(); }
  if (netz.aktiv && !netz.host && netz.conn) senden(netz.conn, { t: 'mt', mt: meinMonster });
  if (karte.monsterMarkieren) karte.monsterMarkieren(meineWahl());
  SFX.knopf(); SFX.knurren();
  if (monsterZufall) { const n = MONSTER_TYPEN.filter(t => monsterFrei(t)).length; meldung(`🎲 Zufalls-Monster!<br><small>${n > 1 ? `Jede Runde eines von deinen ${n} freigespielten` : 'Du hast erst eins freigespielt – fang mehr Affen!'}</small>`, '#ff9a6a', 2); return; }
  meldung(`${MONSTER[meinMonster].name}<br><small>Dein Monster! Waffe: ${WAFFEN[MONSTER[meinMonster].waffe].name}</small>`, '#ff9a6a', 1.8);
}
function lobbyKnopf(k) {
  const gast = netz.aktiv && !netz.host;
  if (k.art === 'laden' && vr.an) { meldung('🛍️ Den Affen-Laden gibt es nur ohne VR-Brille', '#ffd23f', 2); return; }
  if (k.art === 'laden') { if (document.pointerLockElement) document.exitPointerLock(); ladenAuf(); SFX.knopf(); return; }
  if (k.art === 'monster') { monsterWaehlen(k.wert); return; }   // 👹 jeder sucht sein eigenes Monster aus – auch Gäste
  if (gast) { meldung('🙋 Nur der Gastgeber kann das aussuchen.', '#ccc', 1.5); return; }
  if ((k.art === 'zeit' || k.art === 'hunter' || k.art === 'bots') && $('modus').value === 'seeker') { SFX.knopf(); meldung('🔎 Im Seeker-Modus ist alles fest:<br><small>1 Seeker, 4 Affen, 2 Minuten</small>', '#ffd23f', 1.8); return; }
  if (k.art === 'hunter' && $('modus').value === 'verwandlung') { SFX.knopf(); meldung('🎭 Hier gibt es immer genau einen Verwandler', '#ffd23f', 1.8); return; }
  if (k.art === 'karte') { $('karte').value = k.wert; try { localStorage.setItem('affenfangen-karte', k.wert); } catch (e) { /* egal */ } probe('portal_weich', 0.8, 0.5) || SFX.sonar(); }
  else if (k.art === 'modus') { $('modus').value = k.wert; seekerSperre(); SFX.knopf(); }
  else if (k.art === 'bots') { selectWeiter('bots', k.wert, false); SFX.knopf(); }
  else if (k.art === 'stufe') { selectWeiter('stufe', k.wert || 1, true); SFX.knopf(); }
  else if (k.art === 'zeit' || k.art === 'hunter' || k.art === 'affenZahl') { selectWeiter(k.art, k.wert || 1, k.art !== 'affenZahl'); try { localStorage.setItem('affenfangen-' + k.art, $(k.art).value); } catch (e) { /* egal */ } SFX.knopf(); }
  else if (k.art === 'los') { SFX.los(); if (netz.aktiv) hostStarten(false); else offlineStarten(false); return; }
  lobbyTafel();
  const z = lobbyZeilen();
  meldung(k.art === 'karte' ? `🌀 ${z[1]}` : k.art === 'modus' ? `🎮 ${z[2]}` : k.art === 'zeit' || k.art === 'hunter' ? `⏱️ ${z[4]}` : `🤖 ${z[3]}`, '#ffd23f', 1.3);
}
// ---------------------------------------------------------------------
//  📱 Lobby-Tablets: links 👕 Anziehen + 👹 Monster, rechts 🎮 Spielmodus + ⚙️ Einstellungen
//  Mit der Hand auf den Bildschirm drücken (Q/E draufzielen, in VR einfach antippen).
// ---------------------------------------------------------------------
const KO_IDS = Object.keys(KOSMETIK);
function koOptionen(slot) { return [null, ...KO_IDS.filter(i => KOSMETIK[i].slot === slot && laden.besitz.has(i))]; }
function tabletsMalen() {
  if (!karte.lobby || !karte.tabletMalen) return;
  const gast = netz.aktiv && !netz.host;
  // ---- Tablet 0: Monster (links) + Anziehen (rechts)
  const k0 = [{ nurText: true, text: '👹 Dein Monster', x: 24, y: 76, b: 470, h: 40, farbe: '#ffb070', gr: 30 }];
  MONSTER_TYPEN.forEach((t, i) => {
    const frei = monsterFrei(t), x = 24 + (i % 2) * 238, y = 122 + Math.floor(i / 2) * 82;
    k0.push({ id: 'monster:' + t, text: frei ? MONSTER[t].name : `🔒 ${MONSTER[t].name.split(' ').slice(1).join(' ')} (${monsterFehlt(t)})`, x, y, b: 226, h: 70, an: t === meineWahl(), aus: !frei, farbe: '#ffb070', gr: 26 });
  });
  k0.push({ id: 'monster:zufall', text: '🎲 Zufall – jede Runde neu', x: 24, y: 122 + Math.ceil(MONSTER_TYPEN.length / 2) * 82, b: 464, h: 70, an: monsterZufall, farbe: '#ffb070', gr: 26 });
  k0.push({ nurText: true, text: `👕 Anziehen · ${laden.bananen} 🍌`, x: 520, y: 76, b: 480, h: 40, farbe: '#ffb070', gr: 30 });
  SLOTS.forEach(([slot, name], i) => {
    const y = 122 + i * 82, id = laden.ko[slot], opt = koOptionen(slot);
    k0.push({ nurText: true, text: name, x: 524, y, b: 160, h: 70, links: true, farbe: '#cfe0f5', gr: 24 });
    k0.push({ id: `ko:${slot}:-1`, text: '◀', x: 680, y, b: 64, h: 70, aus: opt.length < 2 });
    k0.push({ nurText: true, text: id ? KOSMETIK[id].name : '– nichts –', x: 748, y, b: 180, h: 70, farbe: id ? '#fff' : '#7a8290', gr: 22 });
    k0.push({ id: `ko:${slot}:1`, text: '▶', x: 932, y, b: 64, h: 70, aus: opt.length < 2 });
  });
  k0.push({ id: 'laden', text: vr.an ? '🛍️ Laden: nur ohne VR-Brille' : '🛍️ Neue Sachen kaufen: Affen-Laden', x: 520, y: 538, b: 476, h: 70, farbe: '#5ac8f0', aus: vr.an });
  karte.tabletMalen(0, '👕 Anziehen & 👹 Monster', k0);
  // ---- Tablet 1: Spielmodus + Einstellungen
  const opt = id => $(id).options[$(id).selectedIndex].textContent.split(' (')[0];
  const modus = $('modus').value, sk = modus === 'seeker';
  const k1 = [{ nurText: true, text: gast ? '🙋 Nur der Gastgeber kann hier etwas ändern' : '🎮 Spielmodus', x: 24, y: 76, b: 976, h: 40, farbe: '#6fd3ff', gr: 30 }];
  const MODI = [['lava', '👹 Monster-Seuche'], ['fangen', '🖐️ Fangen'], ['raeuber', '👮 Räuber & Gendarm'], ['seeker', '🔎 Seeker'], ['jagd', '🔁 Immer-Wieder-Fangen'], ['verwandlung', '🎭 Verwandlung'], ['speedrun', '⚡ Speedrun'], ['basis', '⛏️ Basis + Mine'], ['sandbox', '🧪 Sandbox'], ['frei', '🌴 Freies Klettern']];
  MODI.forEach(([id, name], i) => k1.push({ id: 'modus:' + id, text: name, x: 24 + (i % 5) * 197, y: 122 + Math.floor(i / 5) * 80, b: 188, h: 68, gr: 19, an: modus === id, farbe: '#6fd3ff', aus: gast }));
  const zeile = (y, name, art, wert, fest) => {
    k1.push({ nurText: true, text: name, x: 30, y, b: 300, h: 60, links: true, farbe: '#cfe0f5', gr: 26 });
    k1.push({ id: `${art}:-1`, text: '◀', x: 330, y, b: 80, h: 60, aus: gast || fest });
    k1.push({ nurText: true, text: wert, x: 414, y, b: 340, h: 60, farbe: fest ? '#7a8290' : '#fff', gr: 26 });
    k1.push({ id: `${art}:1`, text: '▶', x: 758, y, b: 80, h: 60, aus: gast || fest });
  };
  const bm = modus === 'basis';   // ⛏️ eigene Karte, ohne Zeitende, alle Bots sind Monster
  zeile(290, '🗺️ Karte', 'karte', bm ? '⛏️ Basis + Mine' : opt('karte'), bm);
  if (modus === 'jagd') zeile(356, '🐒 Affen', 'affenZahl', $('affenZahl').value);
  else zeile(356, '🤖 Bots', 'bots', sk ? '4 (fest)' : bm ? 'nur Monster' : $('bots').value, sk || bm);
  zeile(422, '🧠 Bots sind', 'stufe', opt('stufe'));
  zeile(488, '⏱️ Rundenzeit', 'zeit', sk ? '2:00 (fest)' : bm ? 'ohne Ende' : opt('zeit'), sk || bm);
  zeile(554, '👹 Start-Monster', 'hunter', sk || modus === 'verwandlung' ? '1 (fest)' : modus === 'jagd' ? String(jagdMonster()) : opt('hunter'), sk || modus === 'verwandlung');
  k1.push({ id: 'los', text: '🔴 LOS!', x: 852, y: 290, b: 150, h: 324, farbe: '#ff5a5a', an: !gast, aus: gast, gr: 40 });
  karte.tabletMalen(1, '🎮 Spielmodus & ⚙️ Einstellungen', k1);
  spiegelBauen();
}
// 🪞 Neben dem Anzieh-Tablet steht ein Spiegel-Affe: so siehst du deine Sachen
let spiegelAffe = null, spiegelKo = '';
function spiegelBauen() {
  if (!karte.lobby || !karte.tablets || !karte.tablets[0] || !ich) return;
  const ko = JSON.stringify(koOk(laden.ko)) + ich.farbe;
  if (spiegelAffe && spiegelAffe.parent && ko === spiegelKo) return;
  if (spiegelAffe && spiegelAffe.parent) spiegelAffe.parent.remove(spiegelAffe);
  spiegelKo = ko;
  spiegelAffe = baueAffe(ich.farbe, koOk(laden.ko));
  const T = karte.tablets[0];
  spiegelAffe.position.set(T.mitte.x + 0.4, 1.0, T.mitte.z - 2.2); spiegelAffe.scale.setScalar(1.3);
  spiegelAffe.traverse(o => { o.castShadow = true; });
  kartenGruppe.add(spiegelAffe);
}
function tabletKnopf(id) {
  const [art, a, b] = id.split(':');
  const gast = netz.aktiv && !netz.host;
  if (art === 'monster') { monsterWaehlen(a); tabletsMalen(); return; }
  if (art === 'laden') { if (vr.an) { meldung('🛍️ Den Affen-Laden gibt es nur ohne VR-Brille', '#ffd23f', 2); return; } lobbyKnopf({ art: 'laden' }); return; }
  if (art === 'ko') {
    const opt = koOptionen(a); if (opt.length < 2) { SFX.knopf(); meldung('🛍️ Du hast hier noch nichts – kauf was im Affen-Laden!', '#ffd23f', 1.8); return; }
    let i = opt.indexOf(laden.ko[a] || null); i = (i + +b + opt.length) % opt.length;
    if (opt[i]) laden.ko[a] = opt[i]; else delete laden.ko[a];
    koSichern(); SFX.knopf();
    if (ich) { ich.ko = koOk(laden.ko); kosmetikSetzen(ich, ich.ko); ichArmeFarbe(); }
    if (netz.aktiv && !netz.host && netz.conn) senden(netz.conn, { t: 'ko', ko: ich.ko });
    else if (netz.aktiv && netz.host) senden_alle({ t: 'liste', liste: spielerListe() });
    tabletsMalen(); return;
  }
  if (gast) { meldung('🙋 Nur der Gastgeber kann das aussuchen.', '#ccc', 1.5); return; }
  if (art === 'karte') {
    const el = $('karte'), n = el.options.length; let i = el.selectedIndex;
    do { i = (i + +a + n) % n; } while (el.options[i].disabled && i !== el.selectedIndex);
    lobbyKnopf({ art: 'karte', wert: el.options[i].value }); return;
  }
  if (art === 'modus') { lobbyKnopf({ art: 'modus', wert: a }); return; }
  if (art === 'los') { lobbyKnopf({ art: 'los' }); return; }
  lobbyKnopf({ art, wert: +a });   // bots / stufe / zeit / hunter
}
const tabStrahl = new THREE.Raycaster();
function tabletUpdate(k) {
  const T = karte.tablets && karte.tablets[k.nr]; if (!T || !T.rects) return;
  const knopfBei = (px, py) => { const r = T.rects.find(r => px >= r.x && px <= r.x + r.b && py >= r.y && py <= r.y + r.h && !r.aus); return r ? r.id : null; };
  T.gw ||= [false, false];
  for (let i = 0; i < 2; i++) {
    let treffer = null;
    if (vr.an) {   // 🥽 VR: mit der echten Hand antippen
      const l = T.mesh.worldToLocal(tmpA.copy(ich.haende[i]));
      if (Math.abs(l.z) < 0.2 && Math.abs(l.x) < T.b / 2 && Math.abs(l.y) < T.h / 2) treffer = knopfBei((l.x / T.b + 0.5) * T.px[0], (0.5 - l.y / T.h) * T.px[1]);
    } else {       // 🖱️ PC: Fadenkreuz auf den Knopf + Q/E (oder Maustaste) drücken
      const neu = hand[i].gedrueckt && !T.gw[i];
      T.gw[i] = hand[i].gedrueckt;
      if (neu) {
        tabStrahl.set(kamera.position, kamera.getWorldDirection(tmpB)); tabStrahl.far = 3.5;
        const h = tabStrahl.intersectObject(T.mesh, false)[0];
        if (h && h.uv) treffer = knopfBei(h.uv.x * T.px[0], (1 - h.uv.y) * T.px[1]);
      }
      if (!treffer) { T.war[i] = null; continue; }
      T.war[i] = null;   // jeder Klick zählt
    }
    if (treffer && treffer !== T.war[i] && (T.cool || 0) <= 0) { T.cool = 0.35; tabletKnopf(treffer); if (!karte.lobby) return; }
    T.war[i] = treffer;
  }
}
function lobbyUpdate(dt) {
  if (!karte.lobby || !ich || !karte.knoepfe) return;
  if (karte.tablets) for (const T of karte.tablets) T.cool = (T.cool || 0) - dt;
  if (spiegelAffe) { spiegelAffe.rotation.y += dt * 0.6; kopfKippen(spiegelAffe, nick); }   // der Spiegel-Affe schaut mit dir hoch und runter
  for (const k of karte.knoepfe) {
    if (k.art === 'tablet') { tabletUpdate(k); if (!karte.lobby) return; continue; }
    k.cool = (k.cool || 0) - dt;
    let dran = false;
    if (k.koerper) dran = Math.hypot(ich.pos.x - k.pos.x, ich.pos.z - k.pos.z) < k.r && ich.pos.y < 3;
    else for (const h of ich.haende) if (h.distanceTo(k.pos) < k.r) dran = true;
    if (dran && !k.war && k.cool <= 0) { k.cool = 0.6; lobbyKnopf(k); if (!karte.lobby) return; if (k.mesh && !k.koerper) k.drueckT = 0.25; }   // nach LOS ist die Lobby weg
    k.war = dran;
    if (k.mesh && !k.koerper) { k.drueckT = (k.drueckT || 0) - dt; if (k.y0 === undefined) k.y0 = k.mesh.position.y; k.mesh.position.y = k.y0 - (k.drueckT > 0 ? 0.1 : 0); }
  }
  // Durch ein Tor gelaufen? Ein Stück zurückschubsen, damit man nicht drin stecken bleibt
  for (const k of karte.knoepfe) if (k.koerper && k.war && k.cool > 0.5) { ich.vel.z = Math.max(ich.vel.z, 5); ich.vel.y = Math.max(ich.vel.y, 3); }
}
function zumMenue() {
  moderSicht = false; leinwand.style.filter = '';
  netzBeenden();
  ladenKnopf();
  spiel.laeuft = false;
  alleEntfernen();
  bilderLeeren();
  anzeigenImSpiel(false);
  stimmungSetzen(false);
  $('raumcode').hidden = true; $('lava').style.opacity = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  statusText();
}
function statusText() {
  statistik(s => { $('status').textContent = s.runden ? `📊 ${s.runden} Runden · ${s.ueberlebt}× überlebt · ${s.gefangen} Affen erwischt` : ''; });
}
$('los').onclick = () => offlineStarten(true);   // erst in die Lobby
$('zurLobby').onclick = () => { $('pause').hidden = true; lobbyBetreten(); };
$('weiter').onclick = () => { sperren(); $('pause').hidden = true; };
$('menue').onclick = zumMenue;
addEventListener('keydown', e => { if (e.code === 'Escape' && spiel.laeuft && !gesperrt) { sbZu(true); $('pause').hidden = false; } });
// 🏠 Zur Lobby gibt es nur offline oder für den Gastgeber

statusText();

// ---------------------------------------------------------------------
//  🌐 ONLINE mit Freunden (PeerJS, Raum-Codes). Der Gastgeber rechnet
//  die Regeln + Bots, jeder bewegt seinen eigenen Affen selbst.
// ---------------------------------------------------------------------
const netz = { aktiv: false, host: false, peer: null, conn: null, code: '', gaeste: new Map(), nr: 0, sendeT: 0, gestartet: false };

function ladePeerJS() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, fehler) => {
    const sc = document.createElement('script'); sc.src = PEERJS_URL; sc.onload = ok; sc.onerror = () => fehler(new Error('PeerJS'));
    document.head.appendChild(sc);
  });
}
function neuerCode() { const z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let k = 0; k < 4; k++) c += z[Math.floor(Math.random() * z.length)]; return c; }
function fehlerText(e) {
  if (e && e.type === 'peer-unavailable') return 'Raum nicht gefunden – stimmt der Code?';
  if (e && (e.type === 'network' || e.type === 'server-error')) return 'Keine Verbindung (Internet?)';
  return (e && (e.type || e.message)) || 'unbekannter Fehler';
}
const STUECK = 4000; let teilNr = 0;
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
  const key = von + '-' + d.id; let T = halbeTeile.get(key);
  if (!T) { T = { st: [], da: 0 }; halbeTeile.set(key, T); }
  if (typeof d.s !== 'string' || T.st[d.k] !== undefined) return;
  T.st[d.k] = d.s; T.da++;
  if (T.da < d.n) return;
  halbeTeile.delete(key);
  try { weiter(JSON.parse(T.st.join(''))); } catch (e) { /* kaputt */ }
}
function senden_alle(n) { for (const g of netz.gaeste.values()) senden(g.conn, n); }
const zahl = (x, a = -1e4, b = 1e4) => clamp(Number.isFinite(+x) ? +x : 0, a, b);
const farbeOk = f => FARBEN.includes(f) ? f : FARBEN[0];

function lobbyZeigen() {
  $('titel').hidden = true; $('lobby').hidden = false;
  $('lobCode').textContent = netz.code;
  $('lobHost').hidden = !netz.host; $('lobWarten').hidden = netz.host;
}
function lobbyListe(spieler) {
  $('lobListe').innerHTML = '<b>Im Raum:</b><br>' + spieler.map(s => `🐒 <span style="color:${farbeOk(s.f)}">●</span> ${escapen(s.n)}`).join('<br>') +
    (netz.host ? `<br><small>Dazu kommen ${botZahl(spieler.length, $('modus').value)} Bots · ${MODUS_NAME[$('modus').value]}</small>` : '');
}
function spielerListe() {
  // Liste aller Affen für die Gäste
  return [...affen.values()].map(e => ({ id: e.id, n: e.name, f: e.farbe, b: e.art === 'bot' ? 1 : 0, mt: e.monsterTyp, wf: e.waffe, ko: e.ko, pid: e.pid || '' }));
}

// ---------- Gastgeber ----------
async function raumErstellen(versuch = 0) {
  if (netz.peer && versuch === 0) return;
  $('status').textContent = '⏳ Raum wird erstellt …';
  if (!window.Peer) { try { await ladePeerJS(); } catch (e) { $('status').textContent = '❌ Online konnte nicht geladen werden (Internet?)'; return; } }
  const code = neuerCode();
  const peer = new window.Peer(VORSILBE + code);
  netz.peer = peer; voicePeer(peer);
  peer.on('open', () => {
    Object.assign(netz, { aktiv: true, host: true, code, gestartet: false });
    alleEntfernen();
    ich = neuerAffe('h', meinName(), meineFarbe, 'ich'); ich.pid = peer.id;
    ich.monsterTyp = monsterZiehen(); ich.waffe = meineWaffe; ich.ko = koOk(laden.ko);
    lobbyZeigen(); hostLobbyAktualisieren();
  });
  peer.on('connection', conn => {
    conn.on('data', d => { if (d && d.t === 'teil') teilEmpfangen(d, conn.peer, x => hostEmpfangen(conn, x)); else hostEmpfangen(conn, d); });
    conn.on('close', () => gastWeg(conn.peer));
    conn.on('error', () => gastWeg(conn.peer));
  });
  peer.on('disconnected', () => { try { if (netz.peer === peer) peer.reconnect(); } catch (e) { /* egal */ } });
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && versuch < 3) { peer.destroy(); netz.peer = null; raumErstellen(versuch + 1); return; }
    if (!netz.aktiv) { peer.destroy(); netz.peer = null; $('status').textContent = '❌ ' + fehlerText(e); }
  });
}
function hostLobbyAktualisieren() {
  const s = [{ n: ich.name, f: ich.farbe }, ...[...netz.gaeste.values()].map(g => ({ n: g.name, f: g.farbe }))];
  lobbyListe(s);
  senden_alle({ t: 'lobby', s });
}
function hostEmpfangen(conn, d) {
  if (!d || typeof d !== 'object' || !netz.host) return;
  let g = netz.gaeste.get(conn.peer);
  if (d.t === 'hallo') {
    if (g) return;
    if (netz.gaeste.size + 1 >= MAX_SPIELER) { senden(conn, { t: 'voll' }); setTimeout(() => conn.close(), 500); return; }
    g = { conn, id: 'g' + (++netz.nr), name: String(d.n || 'Gast').slice(0, 12), farbe: farbeOk(d.f), mt: monsterOk(d.mt), wf: waffeOk(d.wf), ko: koOk(d.ko) };
    netz.gaeste.set(conn.peer, g);
    senden(conn, { t: 'willkommen', id: g.id, code: netz.code, v: VERSION });
    if (netz.gestartet) {
      const ne = neuerAffe(g.id, g.name, g.farbe, 'fremd'); ne.pid = g.conn.peer; zufallsSpawn(ne.pos); ne.monsterTyp = g.mt; kosmetikSetzen(ne, g.ko);
      senden(conn, { t: 'start', m: spiel.modus, k: karte.id, sr: [SR.L.saat, SR.L.stufe], ba: basisAn() ? BA.paket() : undefined, liste: spielerListe() });
      senden_alle({ t: 'liste', liste: spielerListe() });
      meldung(`👋 ${escapen(g.name)} ist da!`, '#b7f5c5', 2);
    } else hostLobbyAktualisieren();
    SFX.piep();
    return;
  }
  if (!g) return;
  if (d.t === 'tschuess') { gastWeg(conn.peer); return; }
  if (d.t === 'srziel') { if (srAn() && spiel.phase === 'laeuft') ereignis({ k: 'srziel', wer: g.id, z: zahl(d.z, 3, SR_ZEIT) }); return; }
  if (d.t === 'ba') { const e = affen.get(g.id); if (e && basisAn() && spiel.phase === 'laeuft') BA.wunsch(e, d.d); return; }
  if (d.t === 'vw') { const e = affen.get(g.id); if (e && VW.an()) VW.vomGast(e, d); return; }   // 🎭
  if (d.t === 'kp') { const e = affen.get(g.id); if (e) KP.vomGast(e, d.d); return; }
  if (d.t === 'spiessab') { const e = affen.get(g.id); if (e && istKnochen(e)) spiessReissen(e); return; }
  if (d.t === 'waffe' && Array.isArray(d.d)) {
    const e = affen.get(g.id);
    if (!e || !istMonster(e) || spiel.phase !== 'laeuft' || e.waffeT > 0.5) return;
    const dir = new THREE.Vector3(zahl(d.d[0], -1, 1), zahl(d.d[1], -1, 1), zahl(d.d[2], -1, 1));
    if (dir.lengthSq() < 0.01) return;
    waffeHost(e, dir.normalize(), d.h === 0 || d.h === 1 ? d.h : null);
    return;
  }
  if (d.t === 'klatsch') { const e = affen.get(g.id); if (e && e.geworfenT > 0) { e.geworfenT = Math.min(e.geworfenT, 0.25); klatschHost(e, clamp(zahl(d.v), 0, 30)); } return; }
  if (d.t === 'pk') {
    const e = affen.get(g.id);
    if (e && ['packen', 'zupf', 'reissen', 'los', 'zappeln', 'loch', 'ritz', 'schnitt', 'werfen', 'biss'].includes(d.a)) packHost(e, d.a, { wer: String(d.wer || ''), h: d.h ? 1 : 0, teil: String(d.teil || '') || null, p: d.p, n: d.n, p2: d.p2, d: d.d, g: d.g ? 1 : 0 });
    return;
  }
  if (d.t === 'kraft') return;   // Spezialkräfte gibt es nicht mehr
  if (d.t === 'ko') { const e = affen.get(g.id); g.ko = koOk(d.ko); if (e) kosmetikSetzen(e, g.ko); senden_alle({ t: 'liste', liste: spielerListe() }); return; }   // 👕 Gast hat sich am Tablet umgezogen
  if (d.t === 'mt') { g.mt = monsterOk(d.mt); const e = affen.get(g.id); if (e && !d.n) e.monsterTyp = g.mt; return; }   // n = erst ab der nächsten Runde (🎲)   // 👹 Gast hat in der Lobby ein Monster gewählt
  if (d.t === 'i' && Array.isArray(d.a)) {
    const e = affen.get(g.id); if (!e) return;
    const a = d.a;
    e.netzPos = new THREE.Vector3(zahl(a[0]), zahl(a[1]), zahl(a[2]));
    e.netzRy = zahl(a[3]);
    e.netzH = [new THREE.Vector3(zahl(a[4]), zahl(a[5]), zahl(a[6])), new THREE.Vector3(zahl(a[7]), zahl(a[8]), zahl(a[9]))];
    e.vel.set(zahl(a[10], -30, 30), zahl(a[11], -30, 30), zahl(a[12], -30, 30));
    e.waffeAus = !!a[13];   // 🦾 Mehrzweckhand
    e.nick = zahl(a[14], -1.6, 1.6);   // 👀 Kopf hoch/runter
  }
}
function gastWeg(pid) {
  const g = netz.gaeste.get(pid); if (!g) return;
  netz.gaeste.delete(pid);
  affeEntfernen(g.id);
  if (netz.gestartet) { senden_alle({ t: 'liste', liste: spielerListe() }); meldung(`👋 ${escapen(g.name)} ist gegangen`, '#ccc', 2); }
  else hostLobbyAktualisieren();
}
function hostStarten(lobby = false) {
  const heim = BA.heimbringen();   // ♻️ Beute, die man noch dabei hat, wird verkauft
  spiel.modus = lobby ? 'basis' : (MODUS_NAME[$('modus').value] ? $('modus').value : 'lava'); botStufe = +$('stufe').value;
  SR.geistWeg(); karteLaden(lobby ? 'lobby' : karteWahl(spiel.modus), !lobby && weitModus());
  stimmungSetzen(spiel.modus === 'parasit');
  packAllesWeg();
  for (const id of [...affen.keys()]) if (!ich || id !== ich.id) affeEntfernen(id);   // neue Runde: alle neu
  if (ich && monsterZufall) ich.monsterTyp = monsterZiehen();   // 🎲 neue Runde, neues Monster
  if (ich) { zufallsSpawn(ich.pos); ich.vel.set(0, 0, 0); lavaSetzen(ich, false); schleimSetzen(ich, false); }
  for (const g of netz.gaeste.values()) { const ne = neuerAffe(g.id, g.name, g.farbe, 'fremd'); ne.pid = g.conn.peer; zufallsSpawn(ne.pos); ne.monsterTyp = g.mt; kosmetikSetzen(ne, g.ko); }
  botsAnlegen(lobby ? MINEN_ZAHL + 2 : botZahl(affen.size));
  netz.gestartet = true;
  senden_alle({ t: 'start', m: spiel.modus, k: karte.id, sr: [SR.L.saat, SR.L.stufe], liste: spielerListe() });
  spielAnzeigeOnline();
  rundeVorbereiten();
  if (lobby) { lobbyTafel(); if (!heimMeldung(heim)) meldung('🏠 Lobby! Such aus und drück den roten Knopf.', '#ffd23f', 3); }
}
function spielAnzeigeOnline() {
  spiel.laeuft = true; ichArmeFarbe();
  anzeigenImSpiel(true);
  $('raumcode').hidden = false; $('raumcode').textContent = '🌐 Raum: ' + netz.code;
  sperren(); audio();
}
function zustandPaket() {
  const a = [];
  for (const e of affen.values()) a.push([e.id, r2(e.pos.x), r2(e.pos.y), r2(e.pos.z), r2(e.ry),
    r2(e.haende[0].x), r2(e.haende[0].y), r2(e.haende[0].z), r2(e.haende[1].x), r2(e.haende[1].y), r2(e.haende[1].z), e.lava ? 1 : 0, Math.round(e.dranZeit), e.schleim ? 1 : 0, r2(e.laerm), e.netzT > 0 ? 1 : 0, e.langsamT > 0 ? 1 : 0, e.knast ? 1 : 0, e.waffeAus ? 1 : 0, r2(e.nick || 0), r2(grVon(e))]);
  const kp = spiel.knastPos;
  return { t: 'z', a, m: spiel.modus, ph: spiel.phase, z: r2(spiel.zeit), s: r2(spiel.sonarT), au: r2(spiel.aufT), fg: spiel.faenge || 0, kp: kp ? [r2(kp.x), r2(kp.y), r2(kp.z)] : null };
}

// ---------- Gast ----------
async function raumBeitreten() {
  const code = ($('codeEin').value || '').trim().toUpperCase();
  if (code.length !== 4) { $('status').textContent = 'Der Code hat 4 Zeichen.'; return; }
  if (netz.peer) return;
  $('status').textContent = '⏳ Verbinde …';
  if (!window.Peer) { try { await ladePeerJS(); } catch (e) { $('status').textContent = '❌ Online konnte nicht geladen werden (Internet?)'; return; } }
  const peer = new window.Peer();
  netz.peer = peer; voicePeer(peer);
  peer.on('open', () => {
    const conn = peer.connect(VORSILBE + code, { reliable: true });
    netz.conn = conn;
    conn.on('open', () => senden(conn, { t: 'hallo', n: meinName(), f: meineFarbe, mt: meinMonster, wf: meineWaffe, ko: laden.ko, v: VERSION }));
    conn.on('data', d => { if (d && d.t === 'teil') teilEmpfangen(d, 'host', gastEmpfangen); else gastEmpfangen(d); });
    conn.on('close', () => { if (netz.aktiv) { zumMenue(); $('status').textContent = '😢 Verbindung zum Raum verloren.'; } });
  });
  peer.on('error', e => {
    $('status').textContent = '❌ ' + fehlerText(e);
    if (!netz.aktiv) { peer.destroy(); netz.peer = null; }
  });
}
function gastEmpfangen(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'voll') { $('status').textContent = '😕 Der Raum ist voll.'; netzBeenden(); return; }
  if (d.t === 'willkommen') {
    Object.assign(netz, { aktiv: true, host: false, code: d.code, meineId: d.id });
    if (d.v !== VERSION) $('status').textContent = '⚠️ Der Gastgeber hat eine andere Spiel-Version – lade die Seite neu!';
    lobbyZeigen(); return;
  }
  if (d.t === 'lobby' && Array.isArray(d.s)) { lobbyListe(d.s); return; }
  if (d.t === 'start') {
    const heim = BA.heimbringen();
    alleEntfernen(); sbAllesWeg();
    spiel.modus = MODUS_NAME[d.m] ? d.m : 'lava';
    if (Array.isArray(d.sr)) { SR.L.saat = Math.round(zahl(d.sr[0], 1, 99999)); SR.L.stufe = zahl(d.sr[1], 0.5, 2); }   // ⚡ gleiche Zufalls-Strecke wie beim Gastgeber
    SR.geistWeg(); karteLaden(String(d.k || 'urwald'), weitModus());
    stimmungSetzen(spiel.modus === 'parasit');
    listeAnwenden(d.liste);
    if (monsterZufall && ich) { meinMonster = ich.monsterTyp; senden(netz.conn, { t: 'mt', mt: monsterZiehen(), n: 1 }); }   // 🎲 schon für die nächste Runde auslosen
    spielAnzeigeOnline(); if (srAn()) SR.neu(); if (d.ba && basisAn()) BA.anwenden(d.ba);
    if (karte.lobby) heimMeldung(heim);
    return;
  }
  if (d.t === 'liste') { listeAnwenden(d.liste); return; }
  if (d.t === 'spawn' && ich) { zufallsSpawn(ich.pos); ich.vel.set(0, 0, 0); verlauf.length = 0; for (const h of hand) h.fest = false; if (srAn()) { for (const e of affen.values()) e.srZeit = null; SR.neu(); } return; }
  if (d.t === 'vw') { VW.empfangen(d); return; }   // 🎭 geheime Nachricht nur für mich
  if (d.t === 'ev' && d.ev) { ereignisZeigen(d.ev); return; }
  if (d.t === 'z' && Array.isArray(d.a)) {
    spiel.modus = MODUS_NAME[d.m] ? d.m : spiel.modus; spiel.phase = String(d.ph); spiel.zeit = zahl(d.z); spiel.sonarT = zahl(d.s); spiel.aufT = zahl(d.au); spiel.faenge = zahl(d.fg, 0, 999);
    if (!Array.isArray(d.kp)) spiel.knastPos = null;
    else if (!spiel.knastPos || Math.abs(spiel.knastPos.x - zahl(d.kp[0])) + Math.abs(spiel.knastPos.z - zahl(d.kp[2])) > 0.05) spiel.knastPos = new THREE.Vector3(zahl(d.kp[0]), zahl(d.kp[1]), zahl(d.kp[2]));
    for (const a of d.a) {
      const e = affen.get(a[0]); if (!e) continue;
      lavaSetzen(e, !!a[11]); e.dranZeit = zahl(a[12]); schleimSetzen(e, !!a[13]); e.laerm = zahl(a[14], 0, 1);
      e.netzT = a[15] ? 0.3 : 0; e.langsamT = a[16] ? 0.3 : 0; knastSetzen(e, !!a[17]);
      if (e === ich) continue;
      e.waffeAus = !!a[18];   // 🦾 Mehrzweckhand
      e.nick = zahl(a[19], -1.6, 1.6);
      e.netzGr = zahl(a[20] ?? 1, 0.1, SB_MAX) || 1;   // 📏 Sandbox-Größe
      const ort = i => new THREE.Vector3(zahl(a[i], -1e6, 1e6), zahl(a[i + 1], -1e6, 1e6), zahl(a[i + 2], -1e6, 1e6));   // Riesen sind sehr hoch oben
      e.netzPos = ort(1); e.netzRy = zahl(a[4]); e.netzH = [ort(5), ort(8)];
    }
  }
}
function listeAnwenden(liste) {
  if (!Array.isArray(liste)) return;
  const ids = new Set();
  for (const s of liste) {
    const id = String(s.id); ids.add(id);
    if (affen.has(id)) { const a = affen.get(id); a.pid = String(s.pid || ''); a.monsterTyp = monsterOk(s.mt); if (WAFFEN[s.wf]) a.waffe = s.wf; if (a !== ich && JSON.stringify(koOk(s.ko)) !== JSON.stringify(a.ko)) kosmetikSetzen(a, koOk(s.ko)); continue; }
    const e = neuerAffe(id, String(s.n).slice(0, 16), farbeOk(s.f), id === netz.meineId ? 'ich' : 'fremd');
    e.monsterTyp = monsterOk(s.mt); kosmetikSetzen(e, s.ko); e.pid = String(s.pid || '');
    if (id === netz.meineId) { ich = e; zufallsSpawn(e.pos); }
  }
  for (const id of [...affen.keys()]) if (!ids.has(id)) affeEntfernen(id);
  ichArmeFarbe();
}
function netzBeenden() {
  for (const id of [...voice.anrufe.keys()]) voiceAuflegen(id);   // 🎙️ alle Anrufe beenden
  voice.spricht = false;
  if (!netz.peer) return;
  try { if (!netz.host && netz.conn) senden(netz.conn, { t: 'tschuess' }); } catch (e) { /* egal */ }
  const p = netz.peer;
  Object.assign(netz, { aktiv: false, host: false, peer: null, conn: null, gestartet: false });
  netz.gaeste.clear();
  setTimeout(() => { try { p.destroy(); } catch (e) { /* egal */ } }, 200);
}
function fremdeGlaetten(dt) {
  const f = 1 - Math.exp(-dt * 14);
  for (const e of affen.values()) {
    if (e.art !== 'fremd' && !(e.art === 'bot' && !netz.host && netz.aktiv)) continue;
    if (!e.netzPos) continue;
    if (e.pos.distanceTo(e.netzPos) > 6) e.pos.copy(e.netzPos); else e.pos.lerp(e.netzPos, f);
    let dw = e.netzRy - e.ry; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); e.ry += dw * f;
    if (e.netzH) for (let i = 0; i < 2; i++) e.haende[i].lerp(e.netzH[i], f);
  }
}
// ---------------------------------------------------------------------
//  🎙️ Sprachchat (nur in Online-Räumen mit Code · Mikro aus, solange V nicht gedrückt ist · N = ganz aus)
//  Jeder ruft jeden direkt an (PeerJS-Anrufe). Die Stimme kommt aus dem Affen: nah = laut, weit weg = leise.
// ---------------------------------------------------------------------
const VOICE_WEITE = 25;
const voice = { aus: false, spricht: false, mikro: null, mikroFehler: false, raus: null, mikroLaut: null, anrufe: new Map(), holt: false };
// 👹🐒 Monster hören die Affen höher (piepsig), Affen hören die Monster tiefer, dumpf und dunkel. Im gleichen Team: ganz normal.
const STIMMEN = { normal: { hoehe: 1, tief: 20000, bass: 0, laut: 1, echo: 0 }, piepsig: { hoehe: 1.75, tief: 20000, bass: 0, laut: 1, echo: 0 }, dunkel: { hoehe: 0.58, tief: 700, bass: 6, laut: 0.75, echo: 0.35 } };
const stimmeArt = (hoerer, sprecher) => !hoerer || istMonster(hoerer) === istMonster(sprecher) ? 'normal' : istMonster(hoerer) ? 'piepsig' : 'dunkel';
function stimmeBauen(a, quelle, ziel) {
  const S = { art: '', tief: a.createBiquadFilter(), bass: a.createBiquadFilter(), laut: a.createGain(), ton: null };
  S.tief.type = 'lowpass'; S.tief.frequency.value = 20000; S.tief.Q.value = 0.5; S.bass.type = 'lowshelf'; S.bass.frequency.value = 220; S.bass.gain.value = 0;
  S.tief.connect(S.bass).connect(S.laut).connect(ziel);
  S.echo = a.createGain(); S.echo.gain.value = 0; const spaet = a.createDelay(0.5), wieder = a.createGain(); spaet.delayTime.value = 0.13; wieder.gain.value = 0.4;   // 👻 Höhlen-Echo für die Monster
  S.bass.connect(S.echo).connect(spaet).connect(S.laut); spaet.connect(wieder).connect(spaet);
  if (!a.stimmeDa) a.stimmeDa = a.audioWorklet ? a.audioWorklet.addModule('stimme.js?v=1').then(() => true, () => false) : Promise.resolve(false);
  S.fertig = a.stimmeDa.then(ok => {
    if (S.weg) return;
    if (ok) { S.ton = new AudioWorkletNode(a, 'stimme', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit' }); quelle.connect(S.ton).connect(S.tief); const art = S.art; S.art = ''; stimmeSetzen(a, S, art || 'normal'); }
    else quelle.connect(S.tief);   // alter Browser: nur dumpf, nicht tiefer
  });
  return S;
}
function stimmeSetzen(a, S, art) {
  if (S.art === art) return;
  S.art = art; const w = STIMMEN[art], t = a.currentTime;
  S.tief.frequency.setTargetAtTime(Math.min(w.tief, a.sampleRate / 2 - 100), t, 0.05); S.bass.gain.setTargetAtTime(w.bass, t, 0.05); S.laut.gain.setTargetAtTime(w.laut, t, 0.05); S.echo.gain.setTargetAtTime(w.echo, t, 0.05);
  if (S.ton) S.ton.parameters.get('hoehe').setValueAtTime(w.hoehe, t);
}
function voiceRaus() {   // Das, was wir schicken: ein Strom aus dem Web-Audio (am Anfang still)
  const a = audio();
  if (voice.raus || !a || !a.createMediaStreamDestination) return voice.raus;
  voice.raus = a.createMediaStreamDestination();
  voice.mikroLaut = a.createGain(); voice.mikroLaut.gain.value = 0;
  voice.mikroLaut.connect(voice.raus);
  voice.messer = a.createAnalyser(); voice.messer.fftSize = 256; voice.daten = new Uint8Array(256); voice.mikroLaut.connect(voice.messer);   // 🗣️ mein eigener Pegel (für meinen Mund)
  return voice.raus;
}
async function voiceMikroHolen() {
  if (!netz.aktiv || voice.aus || voice.mikro || voice.mikroFehler || voice.holt) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { voice.mikroFehler = true; return; }
  const a = audio(); voiceRaus(); if (!a) return;
  voice.holt = true;
  try {
    const strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    voice.mikro = a.createMediaStreamSource(strom);
    voice.mikro.connect(voice.mikroLaut);
    meldung('🎙️ Mikro bereit!<br><small>Halte V gedrückt, um zu sprechen</small>', '#c9c3ff', 2.5);
  } catch (e) {
    voice.mikroFehler = true;
    meldung('🎙️ Kein Mikrofon erlaubt<br><small>Du kannst die anderen trotzdem hören</small>', '#ffd166', 3);
  }
  voice.holt = false;
}
function voicePeer(peer) {   // Wenn jemand anruft: annehmen (wir schicken erst mal Stille)
  peer.on('call', call => {
    const raus = voiceRaus();
    if (!raus) { try { call.close(); } catch (e) { /* egal */ } return; }
    call.answer(raus.stream);
    voiceAnrufMerken(call.peer, call);
  });
}
function voiceAnrufMerken(pid, call) {
  const alt = voice.anrufe.get(pid);
  if (alt && alt.call !== call) voiceAuflegen(pid);
  const A = { call, seit: performance.now() / 1000, verbunden: false, pegel: 0 };
  voice.anrufe.set(pid, A);
  call.on('stream', strom => voiceAbspielen(A, strom));
  call.on('close', () => { if (voice.anrufe.get(pid) === A) voiceAuflegen(pid); });
  call.on('error', () => { if (voice.anrufe.get(pid) === A) voiceAuflegen(pid); });
}
function voiceAbspielen(A, strom) {
  const a = audio();
  if (A.verbunden || !a) return;
  A.verbunden = true;
  A.el = new Audio(); A.el.srcObject = strom; A.el.muted = true; A.el.play().catch(() => {});   // (Chrome braucht das, sonst bleibt es stumm)
  A.quelle = a.createMediaStreamSource(strom);
  A.messer = a.createAnalyser(); A.messer.fftSize = 256; A.daten = new Uint8Array(A.messer.fftSize);
  A.raum = a.createPanner(); Object.assign(A.raum, { panningModel: 'HRTF', distanceModel: 'linear', refDistance: 2, maxDistance: VOICE_WEITE, rolloffFactor: 1 });
  A.laut = a.createGain(); A.laut.gain.value = 1;
  A.quelle.connect(A.messer);
  A.stimme = stimmeBauen(a, A.quelle, A.raum); A.raum.connect(A.laut).connect(a.destination);
}
function voiceAuflegen(pid) {
  const A = voice.anrufe.get(pid);
  if (!A) return;
  voice.anrufe.delete(pid); if (A.stimme) { A.stimme.weg = true; if (A.stimme.ton) A.stimme.ton.disconnect(); }
  try { A.call.close(); } catch (e) { /* egal */ }
  try { if (A.laut) A.laut.disconnect(); if (A.quelle) A.quelle.disconnect(); } catch (e) { /* egal */ }
  if (A.el) A.el.srcObject = null;
}
const setzePos = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); };
function voiceUpdate() {
  const hud = $('voiceHud');
  if (!netz.aktiv || !netz.peer || !ac) { voice.spricht = false; if (hud && !hud.hidden) hud.hidden = true; return; }
  const jetzt = performance.now() / 1000;
  voice.spricht = !!(voice.mikro && !voice.aus && tasten.has('KeyV') && spiel.laeuft && !ladenOffen);
  if (voice.mikroLaut) voice.mikroLaut.gain.setTargetAtTime(voice.spricht ? 1 : 0, ac.currentTime, 0.03);
  if (voice.spricht && voice.messer && ich) {
    voice.messer.getByteTimeDomainData(voice.daten);
    let summe = 0; for (const x of voice.daten) summe += (x - 128) * (x - 128);
    ich.redeP = Math.max(ich.redeP || 0, clamp((Math.sqrt(summe / voice.daten.length) - 3) / 18, 0, 1));
  }
  // Anrufen, wen wir noch nicht hören (nur wer die "kleinere" ID hat, ruft an – sonst rufen beide gleichzeitig)
  const raus = voiceRaus(), meins = netz.peer.id, andere = new Map();
  for (const e of affen.values()) if (e.pid && e.pid !== meins && e.art !== 'bot') andere.set(e.pid, e);
  for (const [pid, e] of andere) {
    const A = voice.anrufe.get(pid);
    if (A && !A.verbunden && jetzt - A.seit > 10) voiceAuflegen(pid);   // hat nicht geklappt – nochmal
    if (!voice.anrufe.has(pid) && raus && meins && meins < pid && jetzt - (e.voiceVersuch || -99) > 5) {
      e.voiceVersuch = jetzt;
      try { voiceAnrufMerken(pid, netz.peer.call(pid, raus.stream)); } catch (err) { /* später nochmal */ }
    }
  }
  for (const pid of [...voice.anrufe.keys()]) if (!andere.has(pid)) voiceAuflegen(pid);
  // Hören mit den Ohren der Kamera, die Stimme kommt aus dem Affen
  const L = ac.listener, v = kamera.getWorldDirection(new THREE.Vector3());
  setzePos(L, kamera.position.x, kamera.position.y, kamera.position.z);
  if (L.forwardX) { L.forwardX.value = v.x; L.forwardY.value = v.y; L.forwardZ.value = v.z; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; } else L.setOrientation(v.x, v.y, v.z, 0, 1, 0);
  const sprecher = [];
  for (const [pid, A] of voice.anrufe) {
    if (!A.raum) continue;
    const e = andere.get(pid); if (!e) continue;
    setzePos(A.raum, e.pos.x, e.pos.y + 0.5, e.pos.z);
    stimmeSetzen(ac, A.stimme, stimmeArt(ich, e));
    A.laut.gain.setTargetAtTime(voice.aus || VW.stumm(e) ? 0 : 1, ac.currentTime, 0.05);
    A.messer.getByteTimeDomainData(A.daten);
    let summe = 0; for (const x of A.daten) summe += (x - 128) * (x - 128);
    A.pegel = Math.max(Math.sqrt(summe / A.daten.length), A.pegel * 0.9);
    if (A.pegel > 4 && !voice.aus && !VW.stumm(e)) sprecher.push(VW.name(e));
    if (!voice.aus) e.redeP = Math.max(e.redeP || 0, clamp((A.pegel - 3) / 18, 0, 1));   // 🗣️ Mund bewegen
  }
  if (hud) {
    hud.hidden = false;
    const zeile = voice.aus ? '🔇 Sprachchat aus · N = an' : voice.spricht ? '🔴 🎙️ Du sprichst …' : voice.mikroFehler ? '🎙️ Kein Mikro · N = aus' : '🎙️ V halten = sprechen · N = aus';
    const html = escapen(zeile) + sprecher.map(n => '<br>🔊 ' + escapen(n)).join('');
    if (hud.innerHTML !== html) hud.innerHTML = html;
  }
}
$('erstellen').onclick = () => raumErstellen();
$('beitreten').onclick = () => raumBeitreten();
$('lobStart').onclick = () => hostStarten(true);
$('lobRaus').onclick = () => { zumMenue(); $('titel').hidden = false; };
addEventListener('beforeunload', () => netzBeenden());

// ---------------------------------------------------------------------
//  👻 Grusel: Herzklopfen, Knurren, Sonar + Lärm-Markierungen
// ---------------------------------------------------------------------
function markerBild(farbe) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = farbe; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.stroke();
  g.fillStyle = farbe; g.beginPath(); g.arc(32, 32, 9, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c);
  return new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true });
}
const MARKER_MAT = { sonar: markerBild('#ff4a4a'), laerm: markerBild('#ffd23f') };
let herzT = 0, knurrT = 5, grilleT = 2;
// ---------------------------------------------------------------------
//  📡 Aufdeckung: jeder als leuchtendes Drahtgitter, auch durch Wände (Jäger rot, Läufer blau)
// ---------------------------------------------------------------------
const drahtMat = farbe => new THREE.MeshBasicMaterial({ color: farbe, wireframe: true, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, fog: false });
const DRAHT = {
  rot: drahtMat(0xff2a2a), blau: drahtMat(0x3aa0ff),
  rotL: new THREE.LineBasicMaterial({ color: 0xff2a2a, transparent: true, depthTest: false, fog: false }), blauL: new THREE.LineBasicMaterial({ color: 0x3aa0ff, transparent: true, depthTest: false, fog: false }),
  koerper: new THREE.SphereGeometry(0.42, 10, 8), kopf: new THREE.SphereGeometry(0.27, 9, 7), hand: new THREE.SphereGeometry(0.1, 6, 4),
};
function baueDraht() {
  const g = new THREE.Group(), u = g.userData;
  const dazu = (geo, y, sx = 1, sy = 1) => { const m = new THREE.Mesh(geo, DRAHT.blau); m.position.y = y; m.scale.set(sx, sy, sx); m.renderOrder = 998; g.add(m); return m; };
  u.netze = [dazu(DRAHT.koerper, -0.05, 0.78, 1.05), dazu(DRAHT.kopf, 0.5)];
  u.haende = [dazu(DRAHT.hand, 0), dazu(DRAHT.hand, 0)]; u.netze.push(...u.haende);
  u.arme = [0, 1].map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), DRAHT.blauL); l.renderOrder = 998; l.frustumCulled = false; g.add(l); return l; });
  return g;
}
function aufdeckUpdate(dt) {
  spiel.aufZeigen -= dt;
  const an = spiel.aufZeigen > 0 && spiel.modus !== 'frei' && !karte.lobby;
  const blink = spiel.aufZeigen < 1 ? spiel.aufZeigen : 1;   // letzte Sekunde: ausblenden
  for (const k of ['rot', 'blau']) { DRAHT[k].opacity = 0.9 * Math.max(0, blink); DRAHT[k + 'L'].opacity = Math.max(0, blink); }
  for (const e of affen.values()) {
    if (!an || e === ich || VW.unsichtbar(e)) { if (e.draht) e.draht.visible = false; continue; }
    if (!e.draht) { e.draht = baueDraht(); szene.add(e.draht); }
    const g = e.draht, u = g.userData, jaeger = istMonster(e), gr = jaeger ? 1.3 : 1;
    g.visible = true; g.position.copy(e.pos);
    g.scale.setScalar(ich ? Math.max(1, ich.pos.distanceTo(e.pos) / 11) : 1);   // weit weg = größer zeichnen, damit man es noch sieht
    u.netze[0].scale.set(0.78 * gr, 1.05 * gr, 0.78 * gr); u.netze[1].scale.setScalar(gr); u.netze[1].position.y = 0.5 * gr;
    for (const m of u.netze) m.material = jaeger ? DRAHT.rot : DRAHT.blau;
    for (let i = 0; i < 2; i++) {
      const weg = !jaeger && e.fehlt.has(i ? 'armR' : 'armL');
      u.haende[i].visible = u.arme[i].visible = !weg;
      u.haende[i].position.subVectors(e.haende[i], e.pos);
      const p = u.arme[i].geometry.attributes.position;
      p.setXYZ(0, 0, 0.15 * gr, 0); p.setXYZ(1, u.haende[i].position.x, u.haende[i].position.y, u.haende[i].position.z); p.needsUpdate = true;
      u.arme[i].material = jaeger ? DRAHT.rotL : DRAHT.blauL;
    }
  }
}
function gruselUpdate(dt) {
  spiel.sonarZeigen -= dt;
  const ichMonster = ich && istMonster(ich);
  for (const e of affen.values()) {
    if (e === ich) continue;
    let art = null;
    if ((spiel.sonarZeigen > 0 && !e.lava) || VW.zeigt(e)) art = 'sonar';
    else if (ichMonster && spiel.modus === 'parasit' && !e.lava && !e.schleim && e.laerm > 0.25) art = 'laerm';
    if (art && !e.marker) { e.marker = new THREE.Sprite(MARKER_MAT.sonar); e.marker.renderOrder = 999; szene.add(e.marker); }
    if (e.marker) {
      e.marker.visible = !!art;
      if (art) {
        e.marker.material = MARKER_MAT[art];
        e.marker.position.set(e.pos.x, e.pos.y + 0.9, e.pos.z);
        const gr = art === 'laerm' ? 0.4 + e.laerm * 0.8 : 0.7;
        e.marker.scale.set(gr, gr, 1);
      }
    }
  }
  if (!ich || spiel.phase !== 'laeuft') return;
  // Wo ist der nächste Parasit?
  let nah = 1e9;
  for (const e of affen.values()) if (e !== ich && istMonster(e)) nah = Math.min(nah, e.pos.distanceTo(ich.pos));
  if ((spiel.modus === 'parasit' || spiel.modus === 'basis') && !ichMonster && !ich.schleim && nah < 15) {
    herzT -= dt;
    if (herzT <= 0) { herzT = 0.35 + nah / 15 * 0.9; SFX.herz(0.15 + (1 - nah / 15) * 0.35); }
    knurrT -= dt;
    if (knurrT <= 0 && nah < 10) { knurrT = rnd(3, 7); SFX.knurren(); }
  }
  if (spiel.modus === 'parasit') grilleT -= dt; if (grilleT <= 0) { grilleT = rnd(1, 4); if (ac) SFX.grille(); }
}

// ---------------------------------------------------------------------
//  🧪 SANDBOX: ausprobieren ohne Regeln – verwandeln, Bots holen, bauen, fliegen
// ---------------------------------------------------------------------
const SB_NORMAL = { tempo: 1, botTempo: 1, sprung: 1, schwerkraft: 1, zeit: 1, gross: 1, botGross: 1, kopf: 1, bauGr: 1 };
const sb = { offen: false, bau: null, fliegen: false, geist: false, schild: false, nacht: false, lied: '', aussen: false, objekte: [], nr: 0, ...SB_NORMAL };
const SB_HOCH = 120;   // unsichtbare Decke, damit niemand im Himmel verschwindet
// 🎚️ Regler: [Name, kleinster, größter Wert, Schritt, Knöpfe]
const SB_REGLER = {
  gross: ['📏 Meine Größe', 0.1, 1000, 0.1, [0.1, 0.3, 0.5, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000]],
  botGross: ['🤖 Größe der Bots', 0.1, 1000, 0.1, [0.1, 0.3, 0.5, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000]],
  kopf: ['🎈 Kopfgröße', 0.3, 10, 0.1, [0.3, 0.5, 1, 1.5, 2, 3, 5, 10]],
  tempo: ['⚡ Mein Tempo', -1000, 1000, 1, [-1000, -100, -10, -1, 0, 1, 2, 5, 10, 100, 1000]],
  botTempo: ['🤖 Tempo der Bots', -1000, 1000, 1, [-1000, -100, -10, -1, 0, 1, 2, 5, 10, 100, 1000]],
  sprung: ['🦘 Sprungkraft', 0, 20, 0.5, [0, 1, 2, 3, 5, 10, 20]],
  schwerkraft: ['🪶 Schwerkraft', -3, 10, 0.1, [-1, 0, 0.3, 1, 3, 10]],
  bauGr: ['🧱 Größe beim Bauen', 0.3, 20, 0.1, [0.3, 0.5, 1, 2, 3, 5, 10, 20]],
  zeit: ['⏱️ Zeit', 0.1, 3, 0.1, [0.1, 0.3, 0.5, 1, 2, 3]],
};
const SB_LIEDER = { '': '🎵 Automatisch', monster_metal_v1: '🤘 Metal 1', monster_metal_v2: '🤘 Metal 2', monster_metal_v3: '🤘 Metal 3', monster_metal_v4: '🤘 Metal 4' };
// 📏 Das Maximum für die Größen kann man selbst eintippen (wird gemerkt)
const SB_MAX = 100000, SB_STUFEN = [0.1, 0.3, 0.5, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
let sbMaximum = 1000;
function sbMaxStellen(wert) {
  const w = parseFloat(wert); if (!Number.isFinite(w)) return;
  sbMaximum = Math.round(clamp(w, 1, SB_MAX));
  for (const k of ['gross', 'botGross']) { const g = SB_REGLER[k]; g[2] = sbMaximum; g[4] = SB_STUFEN.filter(x => x < sbMaximum).concat(sbMaximum); if (sb[k] > sbMaximum) sbStellen(k, sbMaximum); }
  for (const e of affen.values()) if (e.sbGr > sbMaximum) e.sbGr = sbMaximum;
  try { localStorage.setItem('affenfangen-maxgroesse', sbMaximum); } catch (e) { /* egal */ }
}
try { sbMaxStellen(localStorage.getItem('affenfangen-maxgroesse') || 1000); } catch (e) { /* egal */ }
function sbStellen(was, wert) {
  const g = SB_REGLER[was], w = parseFloat(wert); if (!g || !Number.isFinite(w)) return;
  sb[was] = Math.round(clamp(w, g[1], g[2]) * 10) / 10;
  if (was === 'botGross') for (const e of affen.values()) e.sbGr = null;
}
function sbMischen() { for (const e of affen.values()) if (e.art === 'bot') e.sbGr = [0.2, 0.4, 0.7, 1.5, 2.5, 4, 6][Math.floor(Math.random() * 7)]; SFX.plopp(1); }   // 🎲 jeder Bot anders groß
// 📏 Jeder wächst oder schrumpft weich zu seiner Größe
function sbGroessen(dt) {
  const an = istSandbox(), chef = sbChef();
  for (const e of affen.values()) {
    const alt = grVon(e), ziel = !an ? 1 : !chef ? (e === ich ? 1 : e.netzGr || 1) : e === ich ? sb.gross : e.art === 'bot' ? e.sbGr || sb.botGross : 1;
    if (alt === ziel) continue;
    e.gr = !an || Math.abs(ziel - alt) < 0.01 ? ziel : alt + (ziel - alt) * (1 - Math.exp(-dt * 5));
    if (an && (e === ich || chef)) { e.pos.y += R * (e.gr - alt); if (e.klettern && (e.gr > 1.6 || e.gr < 0.5)) e.klettern = null; }   // die Füße bleiben am Boden
  }
  const G = ich ? grVon(ich) : 1, nah = 0.05 * (G < 1 ? G : Math.max(1, G / 5)), weit = Math.max(300, G * 16), nebel = Math.max(karte.weit && karte.id !== 'backrooms' ? 1.7 : 1, G / 6);
  if (Math.abs(kamera.near - nah) > 1e-4 || kamera.far !== weit) { kamera.near = nah; kamera.far = weit; kamera.updateProjectionMatrix(); }
  if (nebel !== sichtWeite) { sichtWeite = nebel; stimmungSetzen(nachtAn); }
}
// 🎥 Von außen: nur fürs Bild geht die Kamera nach hinten, gezielt wird weiter aus den Augen
const aussenPos = new THREE.Vector3();
function sbAussenAn(an) {
  if (!ich || an === !!ich.modell) return;
  if (an) { ich.modell = baueAffe(ich.farbe, ich.ko, ich.fehlt); szene.add(ich.modell); ich.schild = namensSchild(ich.name, ich.lava); ich.modell.add(ich.schild); kosmetikSetzen(ich, ich.ko); }
  else { szene.remove(ich.modell); ich.modell = null; ich.schild = null; if (ich.monster) { szene.remove(ich.monster); ich.monster = null; } }
}
function sbAussenBild(malen) {
  const an = istSandbox() && sb.aussen && !vr.an && spiel.laeuft; sbAussenAn(an);
  if (!an) return malen();
  aussenPos.copy(kamera.position); const G = grVon(ich), dir = kamera.getWorldDirection(new THREE.Vector3()).negate();
  strahl.set(kamera.position, dir); strahl.far = 4.5 * G; const t = strahl.intersectObjects(FASSBAR, false)[0];
  kamera.position.addScaledVector(dir, t ? Math.max(0.5 * G, t.distance - 0.3) : 4.5 * G); kamera.position.y += 0.5 * G; if (kamera.position.y < 0.15) kamera.position.y = 0.15; kamera.updateMatrixWorld();
  for (const o of [...ichArme, ...ichHaende]) o.visible = false;
  malen(); kamera.position.copy(aussenPos); kamera.updateMatrixWorld();
}
function sbNormal() { Object.assign(sb, SB_NORMAL); sb.aussen = false; for (const e of affen.values()) e.sbGr = null; sb.geist = sb.schild = false; sb.lied = ''; if (sb.nacht) { sb.nacht = false; stimmungSetzen(false); } }
const SB_STAMPF = 10;   // 🦍 größer als ×10: stapft einfach durch Bäume und Häuser, nur der Boden hält
// ⚡ Bewegen mit Tempo-Regler: der WEG wird malgenommen, nicht der Schwung. Minus = rückwärts. Am Kartenrand ist Schluss.
function sbSchieben(e, dt, tempo, hochAuch = false, geist = false) {
  const p = e.pos, v = e.vel, g = karte.rand - 0.5, r0 = R * grVon(e); tempo *= Math.sqrt(grVon(e));   // Riesen machen größere Schritte
  const rand = (o, d) => Math.abs(o) <= g ? clamp(o + d, -g, g) - o : d;
  const dx = rand(p.x, v.x * dt * tempo), dz = rand(p.z, v.z * dt * tempo);
  const hoch = Math.max(SB_HOCH, r0 * 4);
  let dy = v.y * dt * (hochAuch ? tempo : 1);
  if (p.y + dy > hoch) { dy = Math.min(0, hoch - p.y); if (v.y > 0) v.y = 0; }
  if (!geist && grVon(e) <= SB_STAMPF) return schieben(p, v, dx, Math.max(dy, -SB_HOCH * 2), dz, r0);
  p.x += dx; p.z += dz; p.y += dy;   // 👻 durch Wände: nur der Boden hält
  const boden = p.y <= r0; if (boden) { p.y = r0; if (v.y < 0) v.y = 0; }
  return { boden, wand: false, huepf: false, wasser: false, decke: false, wnx: 0, wnz: 0, deckeY: 0 };
}
const SB_BAU = { kiste: '📦 Kiste', wand: '🧱 Wand', turm: '🗼 Kletterturm', pilz: '🍄 Hüpfpilz', platte: '⬜ Schwebe-Plattform', treppe: '🪜 Treppe', haus: '🏠 Haus', bruecke: '🌉 Brücke', trampolin: '🤸 Trampolin', tunnel: '🚇 Tunnel', riese: '🏰 Riesenturm' };
function istSandbox() { return spiel.modus === 'sandbox' && !karte.lobby; }
function sbChef() { return istSandbox() && (!netz.aktiv || netz.host); }   // online baut nur der Gastgeber
// 🧱 Baut dasselbe Ding g-mal so groß (rund um den Punkt x, y, z)
const gKiste = (x, y, z, g) => (x0, y0, z0, x1, y1, z1, ...rest) => kiste(x + (x0 - x) * g, y + (y0 - y) * g, z + (z0 - z) * g, x + (x1 - x) * g, y + (y1 - y) * g, z + (z1 - z) * g, ...rest);
const gSaeule = (x, y, z, g) => (sx, sz, r, y0, y1, ...rest) => saeule(x + (sx - x) * g, z + (sz - z) * g, r * g, y + (y0 - y) * g, y + (y1 - y) * g, ...rest);
function sbObjektBauen(art, x, y, z, quer, g = 1) {
  const kiste = gKiste(x, y, z, g), saeule = gSaeule(x, y, z, g);
  if (!SB_BAU[art] || sb.objekte.length >= 80) return;
  const k0 = KOLL.length, f0 = FASSBAR.length, c0 = kartenGruppe.children.length;
  if (art === 'kiste') kiste(x - 0.6, y, z - 0.6, x + 0.6, y + 1.2, z + 0.6, MAT.holz, 'holz');
  else if (art === 'wand') { const bx = quer ? 0.25 : 2.2, bz = quer ? 2.2 : 0.25; kiste(x - bx, y, z - bz, x + bx, y + 3.2, z + bz, MAT.stein, 'stein'); }
  else if (art === 'turm') { saeule(x, z, 0.6, y, y + 9, MAT.rinde, 'holz'); kiste(x - 1.4, y + 9, z - 1.4, x + 1.4, y + 9.3, z + 1.4, MAT.holz, 'holz'); }
  else if (art === 'platte') kiste(x - 1.6, y + 3, z - 1.6, x + 1.6, y + 3.3, z + 1.6, MAT.holz, 'holz');
  else if (art === 'treppe') for (let i = 0; i < 6; i++) { const d = (i - 2.5) * 0.9; kiste(x + (quer ? d : 0) - (quer ? 0.45 : 1.1), y, z + (quer ? 0 : d) - (quer ? 1.1 : 0.45), x + (quer ? d : 0) + (quer ? 0.45 : 1.1), y + 0.5 * (i + 1), z + (quer ? 0 : d) + (quer ? 1.1 : 0.45), MAT.stein, 'stein'); }
  else if (art === 'haus') {
    kiste(x - 3, y, z - 3, x - 2.7, y + 3, z + 3, MAT.holz, 'holz'); kiste(x + 2.7, y, z - 3, x + 3, y + 3, z + 3, MAT.holz, 'holz'); kiste(x - 3, y, z - 3, x + 3, y + 3, z - 2.7, MAT.holz, 'holz');
    kiste(x - 3, y, z + 2.7, x - 1, y + 3, z + 3, MAT.holz, 'holz'); kiste(x + 1, y, z + 2.7, x + 3, y + 3, z + 3, MAT.holz, 'holz'); kiste(x - 1, y + 2.3, z + 2.7, x + 1, y + 3, z + 3, MAT.holz, 'holz');
    kiste(x - 3.4, y + 3, z - 3.4, x + 3.4, y + 3.3, z + 3.4, MAT.stein, 'stein');
  } else if (art === 'bruecke') {
    const l = 6, b = 0.9, bx = quer ? l : b, bz = quer ? b : l;
    kiste(x - bx, y + 2.6, z - bz, x + bx, y + 2.9, z + bz, MAT.holz, 'holz');
    for (const s of [-1, 1]) saeule(x + (quer ? s * (l - 0.6) : 0), z + (quer ? 0 : s * (l - 0.6)), 0.35, y, y + 2.6, MAT.rinde, 'holz');
  } else if (art === 'trampolin') { kiste(x - 1.8, y, z - 1.8, x + 1.8, y + 0.4, z + 1.8, MAT.pilzHut, 'pilz'); KOLL[KOLL.length - 1].huepf = true; }
  else if (art === 'tunnel') {
    const l = 4, w = (a0, y0, b0, a1, y1, b1) => quer ? kiste(x + a0, y + y0, z + b0, x + a1, y + y1, z + b1, MAT.stein, 'stein') : kiste(x + b0, y + y0, z + a0, x + b1, y + y1, z + a1, MAT.stein, 'stein');
    w(-l, 0, -1.5, l, 2.2, -1.2); w(-l, 0, 1.2, l, 2.2, 1.5); w(-l, 2.2, -1.5, l, 2.5, 1.5);
  } else if (art === 'riese') { saeule(x, z, 1, y, y + 24, MAT.rinde, 'holz'); for (const [h, b] of [[8, 2.4], [16, 2.2], [24, 3]]) kiste(x - b, y + h, z - b, x + b, y + h + 0.3, z + b, MAT.holz, 'holz'); }
  else if (art === 'pilz') {
    saeule(x, z, 0.35, y, y + 1.2, MAT.pilzStiel, 'pilz');
    KOLL.push({ typ: 'zyl', x, z, r: 1.6 * g, y0: y + 1.2 * g, y1: y + 1.95 * g, huepf: true });
    const hut = deko(new THREE.SphereGeometry(1.65 * g, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.pilzHut, x, y + 1.15 * g, z);
    hut.scale.y = 0.55; hut.userData.art = 'pilz'; FASSBAR.push(hut);
  }
  sb.objekte.push({ koll: KOLL.slice(k0), fass: FASSBAR.slice(f0), mesh: kartenGruppe.children.slice(c0) });
}
function sbAllesWeg() {
  for (const o of sb.objekte) {
    for (const m of o.mesh) { kartenGruppe.remove(m); if (m.geometry) m.geometry.dispose(); }
    for (const c of o.koll) { const i = KOLL.indexOf(c); if (i >= 0) KOLL.splice(i, 1); }
    for (const f of o.fass) { const i = FASSBAR.indexOf(f); if (i >= 0) FASSBAR.splice(i, 1); }
  }
  sb.objekte.length = 0;
}
// F = das ausgesuchte Ding dort hinbauen, wo ich hinschaue
function sbBauen() {
  if (!sbChef() || !sb.bau || !ich) return;
  if (sb.objekte.length >= 80) { meldung('🧱 Mehr geht nicht – erst „Gebautes weg“!', '#ffd166', 1.5); return; }
  const dir = kamera.getWorldDirection(new THREE.Vector3());
  strahl.set(kamera.position, dir); strahl.far = 16 * Math.max(1, grVon(ich));
  const t = strahl.intersectObjects(FASSBAR, false)[0];
  const p = t ? t.point.clone() : kamera.position.clone().addScaledVector(dir, 6 * Math.max(1, sb.bauGr, grVon(ich)));
  let y = Math.max(0, ich.pos.y - R * grVon(ich));
  if (t && t.face && t.face.normal.clone().transformDirection(t.object.matrixWorld).y > 0.5) y = t.point.y;   // auf einer Fläche: genau dort drauf
  else if (t) { p.x -= dir.x * 1.0; p.z -= dir.z * 1.0; }                                                       // an einer Wand: ein Stück davor
  if (Math.hypot(p.x - ich.pos.x, p.z - ich.pos.z) < 1.3 && sb.bau !== 'platte') { p.x += dir.x * 1.5; p.z += dir.z * 1.5; }   // nicht auf mich selbst bauen
  ereignis({ k: 'sbobj', a: sb.bau, p: [r2(p.x), r2(y), r2(p.z)], q: Math.abs(dir.x) > Math.abs(dir.z) ? 1 : 0, g: sb.bauGr });
}
function sbListeSenden() { if (netz.aktiv && netz.host) senden_alle({ t: 'liste', liste: spielerListe() }); }
function sbRolle(typ) {   // null = Affe, sonst Monster-Typ
  if (!sbChef() || !ich) return;
  if (typ && !monsterFrei(typ)) { meldung(`🔒 ${escapen(MONSTER[monsterOk(typ)].name)} ist noch nicht freigespielt<br><small>Dir fehlen noch ${monsterFehlt(typ)} Fänge (in einem richtigen Spiel)</small>`, '#ffd166', 2.5); return; }
  packAllesWeg();
  lavaSetzen(ich, false);
  if (typ && MONSTER[typ]) { ich.monsterTyp = typ; ich.waffe = MONSTER[typ].waffe; ich.waffeT = 0; lavaSetzen(ich, true); }
  ich.fehlt.clear(); ich.loecher = []; ich.ritze = []; ich.ritzN = {}; ich.schaden = {}; kosmetikSetzen(ich, ich.ko);
  ichArmeFarbe(); sbListeSenden();
  meldung(typ ? `${escapen(MONSTER[typ].name)}<br><small>${escapen(waffeText())}</small>` : '🐒 Du bist wieder ein Affe', '#b7f5c5', 2.5);
}
function sbBot(typ) {     // null = Affen-Bot, sonst Monster-Bot
  if (!sbChef() || !ich) return;
  if (affen.size >= 16) { meldung('🤖 Mehr als 16 passen nicht rein!', '#ffd166', 1.5); return; }
  const n = ++sb.nr, namen = BOT_NAMEN;
  const b = neuerAffe('sb' + n, namen[(n * 7) % namen.length] + ' 🤖', FARBEN[(n * 5 + 1) % FARBEN.length], 'bot');
  b.monsterTyp = typ && MONSTER[typ] ? typ : MONSTER_TYPEN[Math.floor(Math.random() * MONSTER_TYPEN.length)];
  b.waffe = MONSTER[b.monsterTyp].waffe;
  kosmetikSetzen(b, zufallsKo());
  const dir = kamera.getWorldDirection(new THREE.Vector3()), l = Math.hypot(dir.x, dir.z) || 1;
  b.pos.set(ich.pos.x + dir.x / l * 3.5, ich.pos.y + 0.6, ich.pos.z + dir.z / l * 3.5); b.letztePos.copy(b.pos);
  if (kollidiert(b.pos)) b.pos.set(ich.pos.x, ich.pos.y + 1.2, ich.pos.z);
  b.schutzT = 2; b.waffeT = 2;
  if (typ) lavaSetzen(b, true);
  sbListeSenden();
}
function sbMagnet() {   // 🧲 alle Bots im Kreis um mich herum
  const b = [...affen.values()].filter(e => e.art === 'bot' && !e.gepacktVon);
  b.forEach((e, i) => { const w = i / b.length * Math.PI * 2, wr = 1.6 + 0.7 * (grVon(ich) + grVon(e)); e.klettern = null; e.vel.set(0, 0, 0); e.pos.set(ich.pos.x + Math.sin(w) * wr, ich.pos.y + 0.3 + R * (grVon(e) - grVon(ich)), ich.pos.z + Math.cos(w) * wr); if (kollidiert(e.pos)) e.pos.copy(ich.pos).y += 1.2; e.letztePos.copy(e.pos); if (istMonster(e)) e.waffeT = 1.5; });
}
function sbRakete() { for (const e of affen.values()) if (e.art === 'bot' && !e.gepacktVon) { e.klettern = null; e.boden = false; e.vel.y = rnd(16, 24); } SFX.boing(); }   // 🚀 alle Bots fliegen hoch
function sbBotsWeg() {
  if (!sbChef()) return;
  packAllesWeg();
  for (const [id, e] of [...affen]) if (e.art === 'bot') affeEntfernen(id);
  sbListeSenden();
}
function sbZeichnen() {
  const el = $('sbInhalt'); if (!el) return;
  const kn = (d, text, an) => `<button class="${an ? '' : 'grau'}" ${d}>${text}</button>`;
  const binTyp = ich && istMonster(ich) ? monsterOk(ich.monsterTyp) : null;
  el.innerHTML =
    `<b>🎭 Ich bin:</b><div class="sbReihe">${kn('data-rolle=""', '🐒 Affe', !binTyp)}${MONSTER_TYPEN.map(t => kn(`data-rolle="${t}"`, (monsterFrei(t) ? '' : '🔒 ') + escapen(MONSTER[t].name), binTyp === t)).join('')}</div>` +
    `<b>🤖 Bots holen:</b><div class="sbReihe">${kn('data-bot=""', '➕ 🐒 Affe')}${MONSTER_TYPEN.map(t => kn(`data-bot="${t}"`, '➕ ' + escapen(MONSTER[t].name))).join('')}</div>` +
    `<div class="sbReihe">${kn('data-tun="frost"', spiel.sbFrost ? '❄️ Bots sind eingefroren' : '❄️ Bots einfrieren', spiel.sbFrost)}${kn('data-tun="botsweg"', '🗑️ Alle Bots weg')}</div>` +
    `<b>🧱 Bauen</b> <small>(aussuchen, dann im Spiel mit <b>F</b> dort hinbauen, wo du hinschaust)</small><div class="sbReihe">${Object.entries(SB_BAU).map(([a, n]) => kn(`data-bau="${a}"`, n, sb.bau === a)).join('')}${kn('data-tun="bauweg"', `🗑️ Gebautes weg (${sb.objekte.length})`)}</div>` +
    `<b>📏 Maximum</b> <small>(so groß kann man höchstens werden – tipp eine Zahl von 1 bis 100000)</small><div class="sbReihe sbMax"><input type="number" id="sbMax" min="1" max="${SB_MAX}" step="1" value="${sbMaximum}"></div>` +
    Object.entries(SB_REGLER).map(([k, [name, min, max, schritt, knoepfe]]) => `<b>${name}</b><div class="sbReihe sbRegler" data-regler="${k}"><input type="range" min="${min}" max="${max}" step="${schritt}" value="${sb[k]}"><input type="number" min="${min}" max="${max}" step="${schritt}" value="${sb[k]}">${knoepfe.map(w => kn(`data-setz="${k}" data-wert="${w}"`, '×' + String(w).replace('-', '−'), sb[k] === w)).join('')}</div>`).join('') +
    `<b>🎵 Musik:</b><div class="sbReihe">${Object.entries(SB_LIEDER).map(([l, n]) => kn(`data-lied="${l}"`, n, sb.lied === l)).join('')}</div>` +
    `<b>✨ Extras:</b><div class="sbReihe">${kn('data-tun="fliegen"', '🕊️ Fliegen', sb.fliegen)}${kn('data-tun="aussen"', '🎥 Von außen (C)', sb.aussen)}${kn('data-tun="mischen"', '🎲 Bots bunt gemischt')}${kn('data-tun="geist"', '👻 Durch Wände', sb.geist)}${kn('data-tun="schild"', '🛡️ Unfangbar', sb.schild)}${kn('data-tun="nacht"', '🌙 Nacht', sb.nacht)}${kn('data-tun="magnet"', '🧲 Bots zu mir')}${kn('data-tun="rakete"', '🚀 Bots hochschießen')}${kn('data-tun="normal"', '↩️ Alles normal')}${kn('data-tun="aufdeck"', '📡 Aufdeckung alle 30 s', spiel.sbAufdeck)}${kn('data-tun="heilen"', '✨ Alle heilen')}</div>`;
}
function sbAuf() {
  if (!sbChef() || sb.offen) return;
  sb.offen = true; sbZeichnen(); $('sandbox').hidden = false; $('pause').hidden = true;
  try { document.exitPointerLock(); } catch (e) { /* egal */ }
}
function sbZu(still = false) {
  if (!sb.offen) return;
  sb.offen = false; $('sandbox').hidden = true;
  if (!still && spiel.laeuft) sperren();
}
if ($('sandbox')) {
  $('sandbox').addEventListener('click', ev => {
    const k = ev.target.closest('button'); if (!k) return;
    const d = k.dataset;
    if (k.id === 'sbZu') { sbZu(); return; }
    if ('rolle' in d) sbRolle(d.rolle || null);
    else if ('bot' in d) sbBot(d.bot || null);
    else if ('bau' in d) sb.bau = sb.bau === d.bau ? null : d.bau;
    else if (d.tun === 'frost') spiel.sbFrost = !spiel.sbFrost;
    else if (d.tun === 'botsweg') sbBotsWeg();
    else if (d.tun === 'bauweg') { if (sb.objekte.length) ereignis({ k: 'sbweg' }); }
    else if ('setz' in d) sbStellen(d.setz, d.wert);
    else if ('lied' in d) { sb.lied = d.lied; if (d.lied && !MUSIK.an) musikUmschalten(); }
    else if (d.tun === 'aussen') sb.aussen = !sb.aussen;
    else if (d.tun === 'mischen') sbMischen();
    else if (d.tun === 'geist') sb.geist = !sb.geist;
    else if (d.tun === 'schild') { sb.schild = !sb.schild; if (!sb.schild) ich.schutzT = 0; }
    else if (d.tun === 'nacht') { sb.nacht = !sb.nacht; stimmungSetzen(sb.nacht); }
    else if (d.tun === 'magnet') sbMagnet();
    else if (d.tun === 'rakete') sbRakete();
    else if (d.tun === 'normal') { sbNormal(); sb.fliegen = false; }
    else if (d.tun === 'fliegen') sb.fliegen = !sb.fliegen;
    else if (d.tun === 'aufdeck') { spiel.sbAufdeck = !spiel.sbAufdeck; spiel.aufT = spiel.sbAufdeck ? 5 : AUFDECK_ZEIT; }
    else if (d.tun === 'heilen') for (const o of affen.values()) if (o.fehlt.size || (o.loecher.length || o.ritze.length)) { o.sbHeilT = 0; o.fehlt.clear(); o.loecher = []; o.ritze = []; o.ritzN = {}; o.schaden = {}; ereignis({ k: 'sbheil', wer: o.id }); }
    sbZeichnen();
  });
  $('sandbox').addEventListener('input', ev => {   // 🎚️ Regler ziehen oder Zahl tippen
    const z = ev.target.closest('.sbRegler'); if (!z) return;
    sbStellen(z.dataset.regler, ev.target.value);
    for (const i of z.querySelectorAll('input')) if (i !== ev.target) i.value = sb[z.dataset.regler];
  });
  $('sandbox').addEventListener('change', ev => { if (ev.target.id === 'sbMax') { sbMaxStellen(ev.target.value); ev.target.blur(); sbZeichnen(); return; } if (ev.target.closest('.sbRegler')) { ev.target.blur(); sbZeichnen(); } });
  addEventListener('keydown', e => {
    if (e.repeat || !spiel.laeuft || (document.activeElement && document.activeElement.tagName === 'INPUT')) return;
    if (e.code === 'KeyB' && sbChef() && !ladenOffen) { if (sb.offen) sbZu(); else sbAuf(); }
    if (e.code === 'KeyC' && sbChef() && !sb.offen) sb.aussen = !sb.aussen;   // 🎥
    if (e.code === 'KeyF' && gesperrt) sbBauen();
  });
}

// ---------------------------------------------------------------------
//  🔁 Hauptschleife
// ---------------------------------------------------------------------
let alt = performance.now(), vogelT = 3, letzterRand = '';
let drinnenT = 2, tempoBild = 0;
const GRAFIK = kinoGrafik(renderer, szene, kamera, sonne);
$('grafik').value = GRAFIK.wahl; $('grafik').onchange = () => GRAFIK.setzen($('grafik').value);
const obenStrahl = new THREE.Raycaster();
function schleife(jetzt) {
  if (vr.an) vrLesen();
  const dt = Math.min(0.05, (jetzt - alt) / 1000) * (sbChef() && spiel.laeuft ? sb.zeit : 1); alt = jetzt;   // ⏱️ Sandbox: Zeitlupe / Zeitraffer
  if (ich && sb.schild && sbChef() && !istMonster(ich)) ich.schutzT = 1;   // 🛡️
  if (!spiel.laeuft || !basisAn()) BA.aus();
  if (spiel.laeuft && ich) {
    sbGroessen(dt);   // 📏
    if (basisAn()) BA.update(dt);   // ⛏️ zuerst nach Beute greifen, dann klettern
    ichBewegen(dt); if (srAn()) SR.update(dt);
    const rechner = !netz.aktiv || netz.host;
    if (rechner) {
      // Bots auf Gast-Seite werden nur angezeigt; beim Gastgeber gesteuert
      for (const e of affen.values()) if (e.art === 'bot') botUpdate(e, dt);
    }
    for (const e of affen.values()) wurfPruefen(e, dt, rechner);   // 🤾 KLATSCH an die Wand?
    fremdeGlaetten(dt);
    if (rechner) { laermUpdate(dt); regelnUpdate(dt); effekteUpdate(dt); }
    for (const e of affen.values()) { if (e.art !== 'bot') { e.faehigT -= dt; e.waffeT -= dt; } e.netzT -= dt; e.langsamT -= dt; e.benommenT = (e.benommenT || 0) - dt;
      geistAussehen(e);   // 👻 Seeker: gefangene Affen sind durchsichtige Geister
      if (e.plattT > 0) { e.plattT -= dt; if (e.plattT <= 0) { SFX.plopp(1.3); for (let k = 0; k < 8; k++) flocke(e.pos, k % 2 === 0); } }   // 🥞 plopp – wieder rund
      e.schwungT -= dt; e.turboT -= dt; e.beissT = (e.beissT || 0) - dt;
      if ((istMz(e) || istKnochen(e)) && istMonster(e)) mzUpdate(e, dt); }
    ichWaffeUpdate();
    bilderUpdate(dt);
    zaehneUpdate(dt); leichenUpdate(dt);
    if (spiel.modus !== 'frei') gruselUpdate(dt);
    aufdeckUpdate(dt);
    for (const e of affen.values()) if (e.langsamT > 0 && !e.zerrupft && !karte.lobby && Math.random() < dt * 5) flocke(tmpA.set(e.pos.x + rnd(-0.3, 0.3), e.pos.y + 0.75, e.pos.z + rnd(-0.3, 0.3)), true);   // 💫 Sternchen über Benommenen
    const randZustand = `${ich.lava}${ich.knast}${ich.schleim}${ich.netzT > 0}${ich.langsamT > 0}`;
    if (randZustand !== letzterRand) { letzterRand = randZustand; lavaRand(); }
    zerrupfUpdate(dt);
    spiessUpdate(dt);
    knastUpdate();
    loseTeileUpdate(dt);
    for (const e of affen.values()) modellUpdate(e, dt);
    VW.bild(dt);   // 🎭
    // Online senden (15× pro Sekunde)
    if (netz.aktiv) {
      netz.sendeT -= dt;
      if (netz.sendeT <= 0) {
        netz.sendeT = 1 / 15;
        if (netz.host) senden_alle(zustandPaket());
        else if (netz.conn) senden(netz.conn, { t: 'i', a: [r2(ich.pos.x), r2(ich.pos.y), r2(ich.pos.z), r2(ich.ry), r2(ich.haende[0].x), r2(ich.haende[0].y), r2(ich.haende[0].z), r2(ich.haende[1].x), r2(ich.haende[1].y), r2(ich.haende[1].z), r2(ich.vel.x), r2(ich.vel.y), r2(ich.vel.z), ich.waffeAus ? 1 : 0, r2(nick)] });
      }
    }
    hudUpdate(dt);
    vrTafelUpdate();
    try { voiceUpdate(); } catch (e) { /* Voice-Chat darf nie das Spiel kaputt machen */ }
    stoehnT -= dt;
    if (stoehnT <= 0 && ich) {   // 🤍 der Verschollene stöhnt, wenn er in der Nähe ist
      stoehnT = rnd(4, 8);
      let nah = 99; for (const e of affen.values()) if (e !== ich && istMonster(e) && monsterOk(e.monsterTyp) === 'verschollen') nah = Math.min(nah, e.pos.distanceTo(ich.pos));
      if (nah < 22) probe('verschollen_stoehnen', clamp(1 - nah / 22, 0.1, 1) * 0.8);
      let nf = 99; for (const e of affen.values()) if (e !== ich && istMonster(e) && istFaul(e)) nf = Math.min(nf, e.pos.distanceTo(ich.pos));   // 🧟 (er ist leise: man hört ihn erst ganz nah)
      if (nf < 11) probe('faul_stoehnen', clamp(1 - nf / 11, 0.1, 1) * 0.5);
    }
    vogelT -= dt; if (vogelT <= 0) { vogelT = rnd(2, 7); if (ac && karte.klang) karte.klang({ ton, rauschen }); }
  } else {
    // Menü: Kamera kreist langsam um den großen Baum
    const t = jetzt / 9000;
    karte.menuKamera(t, kamera);
    if (vorschau) { vorschau.rotation.y = ladenOffen ? Math.sin(jetzt / 1400) * 1.1 : jetzt / 1500; vorschau.userData.wackel(jetzt / 1000); if (!ladenOffen) ANI.pose(vorschau, jetzt / 1000, armSetzen); else if (vorschau.userData.schwanz) { const t = jetzt / 1000, u = vorschau.userData; u.schwanz.rotation.y = Math.sin(t * 3) * 0.3; for (let i = 0; i < 2; i++) armSetzen(u.arme[i], u.haende[i], SCHULTER[i], new THREE.Vector3((i ? 1 : -1) * (0.55 + Math.sin(t * 1.6) * 0.03), i && Math.sin(t * 0.8) > 0.4 ? 0.45 + Math.sin(t * 9) * 0.05 : -0.35 + Math.sin(t * 2) * 0.03, 0.2)); } }
  }
  bildNr++;
  if (spiel.laeuft && ich && !karte.lobby && karte.id !== 'backrooms') {   // 🌬️ drinnen (Höhle, Haus, Parkhaus): leiser Wind
    drinnenT -= Math.min(dt, 0.1);
    if (drinnenT <= 0) {
      drinnenT = 1.2;
      obenStrahl.set(kamera.position, OBEN); obenStrahl.far = 7;
      if (obenStrahl.intersectObjects(FASSBAR, false).length) {
        let seiten = 0;   // auch an den Seiten Wände? (sonst steht man nur unter einem Baum)
        for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { obenStrahl.set(kamera.position, hilfV.set(x, 0, z)); obenStrahl.far = 6; if (obenStrahl.intersectObjects(FASSBAR, false).length) seiten++; }
        if (seiten >= 3) SFX.hoehle();
      }
    }
  }
  if (karte.update) karte.update(dt, jetzt / 1000, nachtAn);
  musikUpdate(Math.min(dt, 0.1));
  if (spiel.laeuft) lobbyUpdate(Math.min(dt, 0.1));
  AUFG.update();
  sonneFolgen();
  const tempo = srAn() && ich && spiel.laeuft ? clamp((ich.vel.length() - 5) / 9, 0, 1) : 0; tempoBild += (tempo - tempoBild) * Math.min(1, dt * 5);
  const sicht = 80 + tempoBild * 10; if (!vr.an && Math.abs(kamera.fov - sicht) > 0.05) { kamera.fov = sicht; kamera.updateProjectionMatrix(); }   // 💨 schnell = weiterer Blick
  if (vr.an) { renderer.shadowMap.autoUpdate = true; renderer.render(szene, vrKamera); } else if (karte.id === 'speedrun') GRAFIK.zeichnen({ tempo: tempoBild, leuchten: 0.42, satt: 1.12 }); else { GRAFIK.aus(); sbAussenBild(() => renderer.render(szene, kamera)); }   // die anderen Karten bleiben, wie sie waren
  if (!vr.an && vorschau && vorschau.visible && (!spiel.laeuft || ladenOffen)) {
    // Vorschau obendrauf zeichnen
    renderer.autoClear = false; renderer.clearDepth();
    renderer.render(vorschauSzene, vorschauKamera);
    renderer.autoClear = true;
  }
}
anzeigenImSpiel(false);
KP = koerperSpiel({ THREE, szene, kamera, leichen, affen, WATTE_GEO, WATTE_MAT, SCHNITT_MAT, SFX, rnd, clamp, flocke, inWand, vorwaerts, kraterMesh, kraterGroesse, probe, istMonster, spiessVoll,
  schwerkraft: SCHWERKRAFT, ich: () => ich, ereignis, bereit: waffeBereit, waffe: e => waffeOk(e.waffe), hammerKopf: e => hammerKopfOrt(e, new THREE.Vector3()),
  darf: e => istMonster(e) && spiel.phase === 'laeuft' && !karte.lobby && !festgehalten(e), zweiHaende: e => !nurLinks(e) && !(istKnochen(e) && e.waffeAus),
  teilWeg: p => { for (const L of leichen) { const i = L.teile.indexOf(p); if (i >= 0) { L.teile.splice(i, 1); leicheWeg({ teile: [p] }); } } },
  senden: d => { if (netz.aktiv && !netz.host) senden(netz.conn, { t: 'kp', d }); else ereignis({ k: 'kp', von: ich.id, ...d }); } });
renderer.setAnimationLoop(schleife);   // (nicht requestAnimationFrame – sonst läuft VR nicht)
// 🥽 VR-Knopf nur zeigen, wenn der Browser VR kann
if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { for (const id of ['vrLos', 'vrPause']) if ($(id)) $(id).hidden = !ok; }).catch(() => {});
for (const id of ['vrLos', 'vrPause']) if ($(id)) $(id).onclick = vrStarten;
if ($('vrTest')) {   // 🧪 Seite mit Emulator neu laden (oder wieder ohne)
  $('vrTest').textContent = VR_TEST ? '🧪 VR-Test beenden' : '🧪 VR testen ohne Brille';
  $('vrTest').onclick = () => { location.search = VR_TEST ? '' : '?vrtest'; };
}

// Für Tests von außen
window.AFFEN = { WW, sbMaxStellen, sbAuf, grVon, sbMischen, sbStellen, sbObjektBauen, AUFG, platzen, fetzen, SR, BA, gastEmpfangen, hostEmpfangen, netz, GRAFIK, KOLL, tasten, ichBewegen, voice, voiceAbspielen, stimmeBauen, stimmeSetzen, stimmeArt, waffeAusloesen, faulBeissen, fotoStand, kopfKippen, zustandPaket, musikWunsch, neuerAffe, sicherePlaetze, weitWeg, karteLaden, erwischen, inWand, get KP() { return KP; }, mzSetzen, mzUmschalten, schneiden, erwischtBild, halbieren, tabletKnopf, tabletsMalen, get karte() { return karte; }, aufspiessen, vr, vrKlettern, vrKameraSetzen, vrTafelUpdate, leichen, ritzZiel, packWunsch, faulMund, haltePunkt, lochSchnitt, monsterFrei, faenge, monsterWaehlen, sb, sbRolle, sbBot, sbBauen, sbAuf, sbZu, KOLL_N: () => KOLL.length, hammerKopfOrt, baueMuetze, MUETZE_ORT, MONSTER_TYPEN, lochMesh, bauchLoch, WR, tasten, MUSIK, spiel, affen, hand, lavaSetzen, get ich() { return ich; }, offlineStarten, KOLL, setzeBlick(g, n) { gier = g; nick = n; }, THREE, baueMonster, baueAffe, zerrupfen, szene, kamera, get ichZupf() { return ichZupf; }, get ichPack() { return ichPack; }, teilImGriff, lochZiel, kosmetikSetzen, baueWaffe, armSetzen, waffeAnimieren };
Object.assign(window.AFFEN, { VW, schleife, hudUpdate, rundeEnde });   // 🎭
